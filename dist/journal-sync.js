"use strict";
const journalFields=["activities","logs","avatars","sceneOverrides","couples","profileOptions"];
const isJournalMap=field=>["avatars","sceneOverrides","couples","profileOptions"].includes(field);
function entriesFor(state,field){
 return new Map(isJournalMap(field)?Object.entries(state[field]||{}):(state[field]||[]).map(value=>[value.id,value]));
}
function journalChanges(before,after){
 const changes={};
 for(const field of journalFields){
  const old=entriesFor(before,field), next=entriesFor(after,field);
  changes[field]=[...new Set([...old.keys(),...next.keys()])]
    .filter(id=>JSON.stringify(old.get(id))!==JSON.stringify(next.get(id)))
    .map(id=>[id,next.get(id)??null]);
 }
 return changes;
}
function applyJournalChanges(state,operations){
 const next={};
 for(const field of journalFields){
  const records=entriesFor(state,field);
  for(const op of operations)for(const [id,value] of (op.changes[field]||[])){
   if(value===null)records.delete(id);else records.set(id,value);
  }
  if(!["sceneOverrides","couples","profileOptions"].includes(field)||records.size||Object.hasOwn(state,field)||operations.some(op=>op.changes[field]?.length))
   next[field]=isJournalMap(field)?Object.fromEntries(records):[...records.values()];
 }
 return next;
}
function createJournalSync({key,normalize,get,load,notice,status,start,retry}){
 const cacheKey=key+"-synced-v1", prefix=key+"-pending-v1-";
 let active=false,busy=false,follow=false,ephemeral=[],lastEdit=0;
 try{active=!!localStorage.getItem(cacheKey)}catch{}
 const say=(text,tone="working",retrying=false)=>{
  status.textContent=text;status.parentElement.dataset.state=tone;
  retry.hidden=!retrying;
 };
 const api=async(method,body)=>{
  const r=await fetch("/api/journal",{method,credentials:"same-origin",cache:"no-store",
    ...(body?{headers:{"content-type":"application/json"},body:JSON.stringify(body)}:{})});
  if(r.status===409)return null;
  if(!r.ok){const e=new Error("Sync request failed.");e.status=r.status;throw e;}
  const payload=await r.json();
  if(!Number.isSafeInteger(payload.revision))throw new Error("Invalid sync response.");
  return payload;
 };
 const pending=()=>{
  const found=new Map(ephemeral.map(op=>[op.id,op]));
  try{
   for(let i=0;i<localStorage.length;i++){
    const k=localStorage.key(i);
    if(k?.startsWith(prefix)){const op=JSON.parse(localStorage.getItem(k));if(op?.id&&op.changes)found.set(op.id,op);}
   }
  }catch{}
  return [...found.values()].sort((a,b)=>a.time-b.time||a.id.localeCompare(b.id));
 };
 const clear=ops=>{
  const ids=new Set(ops.map(op=>op.id));
  ephemeral=ephemeral.filter(op=>!ids.has(op.id));
  for(const id of ids)try{localStorage.removeItem(prefix+id)}catch{}
 };
 const show=state=>{
  active=true;start.hidden=true;
  const current=normalize(applyJournalChanges(state,pending()));
  try{localStorage.setItem(cacheKey,JSON.stringify(current))}catch{}
  load(current);
 };
 const failure=err=>{
  start.hidden=true;
  if(err?.status===413)say("This journal is too large to sync. Export a backup to keep your changes.","problem",true);
  else if(active)say("Sync paused. Changes on this device will retry when you reconnect.","problem",true);
  else say("Sync unavailable. You’re viewing the journal saved on this device.","problem",true);
 };
 async function check(){
  if(busy){follow=true;return}
  busy=true;
  try{
   for(let attempt=0;attempt<5;attempt++){
    const remote=await api("GET");
    if(remote.revision===0&&remote.journal===null){
     if(active){say("No synced journal found. This device’s copy is safe; retry before making changes.","problem",true);return}
     say("Set up sync on the device whose logs, people, and portraits you want to keep.");
     start.hidden=false;return;
    }
    if(remote.revision<1||!remote.journal)throw new Error("Invalid journal response.");
    const ops=pending();
    const latest=normalize(remote.journal);
    if(!ops.length){show(latest);say("Synced to your ChatGPT account","saved");return}
    const next=applyJournalChanges(latest,ops);
    const saved=await api("PUT",{revision:remote.revision,journal:next});
    if(saved){clear(ops);show(next);say("Synced to your ChatGPT account","saved");return}
   }
   say("Another device is saving. Retry in a moment; your changes are kept here.","problem",true);
  }catch(err){failure(err)}
  finally{busy=false;if(follow){follow=false;void check()}}
 }
 start.addEventListener("click",async()=>{
  if(active||busy)return;
  busy=true;start.disabled=true;say("Saving this device’s journal…");
  const initial=get();
  try{
   const saved=await api("PUT",{revision:0,journal:initial});
   if(saved){
    // Keep the old browser-local journal unmodified; adopt the synced cache.
    // Capture any edits made while the initial request was running.
    const now=get();show(initial);
    if(JSON.stringify(now)!==JSON.stringify(initial)){
     const current=normalize(now);
     load(current);change(initial,current,"Saved this device’s journal to your account.");
    }else say("Synced to your ChatGPT account","saved");
   }else follow=true;
  }catch(err){failure(err)}
  finally{start.disabled=false;busy=false;if(follow){follow=false;void check()}}
 });
 const change=(before,after,msg)=>{
  const changes=journalChanges(before,after);
  if(!journalFields.some(field=>changes[field].length))return;
  const op={id:crypto.randomUUID(),time:(lastEdit=Math.max(Date.now(),lastEdit+1)),changes};
  try{localStorage.setItem(prefix+op.id,JSON.stringify(op));localStorage.setItem(cacheKey,JSON.stringify(after))}
  catch{ephemeral.push(op);notice("This change is only held in this tab until sync completes. Keep the tab open.");}
  say("Saving to your account…");if(!ephemeral.length)notice(msg);void check();
 };
 retry.addEventListener("click",check);
 window.addEventListener("online",check);
 window.addEventListener("storage",e=>{if(e.key?.startsWith(prefix)&&e.newValue)void check()});
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)void check()});
 setInterval(()=>{if(!document.hidden&&!busy)void check();},25000);
 return {active:()=>active,change,check};
}
