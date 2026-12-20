const maxBytes=1_500_000;
const noStore={"cache-control":"private, no-store","x-content-type-options":"nosniff"};
const reply=(value,status=200)=>Response.json(value,{status,headers:noStore});
const idOk=x=>typeof x==="string"&&/^[\w-]{1,100}$/.test(x);
function validState(s){
  if(!s||!Array.isArray(s.activities)||!Array.isArray(s.logs)||!s.avatars||typeof s.avatars!=="object"||Array.isArray(s.avatars))return false;
  if(s.activities.length>5000||s.logs.length>25000)return false;
  if(Object.hasOwn(s,"sceneOverrides")){
    const overrides=s.sceneOverrides;
    if(!overrides||typeof overrides!=="object"||Array.isArray(overrides))return false;
    const entries=Object.entries(overrides);
    if(entries.length>25000||entries.some(([key,id])=>!/^(me|companion):\d{4}-\d{2}-\d{2}$/.test(key)||typeof id!=="string"||!/^[a-z]{1,20}$/.test(id)))return false;
  }
  const activities=new Set();
  for(const a of s.activities){
    if(!a||!idOk(a.id)||activities.has(a.id)||typeof a.name!=="string"||!a.name.trim()||a.name.length>60)return false;
    activities.add(a.id);
  }
  if(Object.hasOwn(s,"couples")){
    const pairs=s.couples;
    if(!pairs||typeof pairs!=="object"||Array.isArray(pairs)||Object.keys(pairs).length>5000)return false;
    const contacts=new Set(s.activities.filter(a=>a.group==="Social"||a.id.startsWith("contact-")||(a.portrait!==null&&typeof a.portrait==="object")).map(a=>a.id));
    for(const [key,value] of Object.entries(pairs)){
      const [a,b,extra]=key.split(":");
      if(value!==true||extra!==undefined||!contacts.has(a)||!contacts.has(b)||a>=b)return false;
    }
  }
  if(Object.hasOwn(s,"profileOptions")){
    const options=s.profileOptions;
    if(!options||typeof options!=="object"||Array.isArray(options)||Object.keys(options).length!==1||typeof options.companion!=="boolean")return false;
  }
  const entries=new Set();
  for(const l of s.logs){
    if(!l||!idOk(l.id)||entries.has(l.id)||!activities.has(l.activity)||typeof l.day!=="string"||!/^\d{4}-\d\d-\d\d$/.test(l.day)||
       ![undefined,"me","companion"].includes(l.person))return false;
    entries.add(l.id);
  }
  return true;
}
async function journal(req,env,url){
  // Sites supplies this stable per-Site ID. Never accept an owner ID from client input.
  const owner=req.headers.get("oai-authenticated-user-id");
  if(!owner)return reply({error:"Sign in to access your journal."},401);
  if(!env.DB)return reply({error:"Journal storage is temporarily unavailable."},503);
  if(req.method==="GET"){
    const result=await env.DB.prepare("SELECT revision, payload FROM journal_sync WHERE owner_id = ?").bind(owner).first();
    return result?reply({revision:result.revision,journal:JSON.parse(result.payload)}):reply({revision:0,journal:null});
  }
  if(req.method!=="PUT")return reply({error:"Method not allowed."},405);
  if(req.headers.get("origin")!==url.origin||!/^application\/json(?:;|$)/i.test(req.headers.get("content-type")||""))
    return reply({error:"Request must come from Bit Journal."},403);
  if(Number(req.headers.get("content-length"))>maxBytes)return reply({error:"Your journal is too large to sync."},413);
  const raw=await req.text();
  if(new TextEncoder().encode(raw).length>maxBytes)return reply({error:"Your journal is too large to sync."},413);
  let body;
  try{body=JSON.parse(raw)}catch{return reply({error:"Invalid journal data."},400)}
  if(!Number.isSafeInteger(body?.revision)||body.revision<0||!validState(body.journal))return reply({error:"Invalid journal data."},400);
  // Older clients can save logs without dropping fields they do not understand.
  const missing=["sceneOverrides","couples","profileOptions"].filter(field=>!Object.hasOwn(body.journal,field));
  if(body.revision>0&&missing.length){
    const prior=await env.DB.prepare("SELECT revision, payload FROM journal_sync WHERE owner_id = ?").bind(owner).first();
    if(prior?.revision===body.revision){
      const previous=JSON.parse(prior.payload);
      for(const field of missing)if(Object.hasOwn(previous,field)){
        body.journal[field]=previous[field];
        if(!validState(body.journal))delete body.journal[field];
      }
    }
  }
  const payload=JSON.stringify(body.journal);
  const r=body.revision===0
    ?await env.DB.prepare("INSERT OR IGNORE INTO journal_sync(owner_id, revision, payload) VALUES (?, 1, ?)").bind(owner,payload).run()
    :await env.DB.prepare("UPDATE journal_sync SET revision = revision + 1, payload = ? WHERE owner_id = ? AND revision = ?")
       .bind(payload,owner,body.revision).run();
  if(r.meta.changes!==1)return reply({error:"Journal changed on another device."},409);
  return reply({revision:body.revision+1});
}
export function createWorker(assets){
  return {async fetch(req,env){
    const url=new URL(req.url);
    if(url.pathname==="/api/journal"){
      try{return await journal(req,env,url)}catch{return reply({error:"Journal storage is temporarily unavailable."},503)}
    }
    if(!["GET","HEAD"].includes(req.method))return new Response("Method not allowed",{status:405});
    const item=assets[url.pathname==="/"?"/index.html":url.pathname];
    if(!Object.hasOwn(assets,url.pathname==="/"?"/index.html":url.pathname))return new Response("Not found",{status:404});
    const [mime,body]=item;
    return new Response(req.method==="HEAD"?null:Uint8Array.from(atob(body),x=>x.charCodeAt(0)),{headers:{...noStore,"content-type":mime}});
  }};
}
