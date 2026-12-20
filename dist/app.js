"use strict";
const $ = id => document.getElementById(id);
const key = "bit-journal-v1";
const uid = () => crypto.randomUUID();
const fmt = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
const parse = s => new Date(Number(s.slice(0,4)),Number(s.slice(5,7))-1,Number(s.slice(8,10)),12);
const validDate = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && fmt(parse(s))===s;
const plus = (d,n) => new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12);
const now = () => parse(fmt(new Date()));
const human = (d,opt) => d.toLocaleDateString(undefined,opt || {weekday:"long",month:"long",day:"numeric",year:"numeric"});
const el=(t,s,c)=>{const x=document.createElement(t);if(s)x.textContent=s;if(c)x.className=c;return x};
let data={activities:stock,logs:[],avatars:{}};
let selected=fmt(now()), period=0, filter="", category="", rendered=false, zoom="year", person="me", calendarPerson="both", ledgerView="daily", editingPerson=null, editingProfile=null, socialSelection="";
const personOf=l=>l.person==="companion"?"companion":"me";
const isContact=a=>!!a&&(a.group==="Social"||String(a.id).startsWith("contact-")||(a.portrait!==null&&typeof a.portrait==="object"));
const categoryOf=a=>isContact(a)?"Social":groupOf(a);
const isArchivedActivity=a=>!isContact(a)&&(a?.id==="stock-web-code"||/^code websites?$/i.test(a?.name?.trim()||""));
function calendarIncludes(a,activityId,view,cat,itemFilter){
 return !!a&&!isArchivedActivity(a)&&(view==="social")===isContact(a)&&
  (cat?categoryOf(a)===cat:categoryOf(a)!=="Mood")&&(!itemFilter||activityId===itemFilter);
}
const contributionGroups=categoryOrder.filter(group=>group!=="Mood");
const fullContributionLabel="2 different activities per category";
function contributionLevel(items,labels){
 const perCategory=new Map(contributionGroups.map(group=>[group,new Set()]));
 for(const entry of items){
  const a=labels.get(entry.activity);
  if(!a||isContact(a)||isArchivedActivity(a))continue;
  perCategory.get(groupOf(a))?.add(a.id);
 }
 const max=perCategory.size*2;
 const earned=[...perCategory.values()].reduce((total,ids)=>total+Math.min(2,ids.size),0);
 return earned===max?4:Math.ceil(3*earned/max);
}
function activityTitle(name){
 return name.replace(/\p{L}[\p{L}\p{M}’']*/gu,(word,offset)=>
  offset&&offset+word.length<name.length&&/^(a|an|and|as|at|by|for|in|of|on|or|the|to)$/i.test(word)
   ?word.toLowerCase():word[0].toUpperCase()+word.slice(1));
}
const entrySprite=a=>isContact(a)?personPortrait(a.portrait):sprite24(iconFor(a));
function profileSprite(id){
 const saved=data.avatars?.[id];
 const portrait=saved?personPortrait(saved):sprite24(profiles[id].art);
 portrait.setAttribute("data-profile-portrait",id);
 return portrait;
}
function profileBadge(id){
 const badge=el("span",null,"profile-portrait "+id);
 badge.setAttribute("aria-hidden","true");badge.append(profileSprite(id));return badge;
}
const iconFor=a=>validIcon(a?.icon)?a.icon:inventorySuggestions(a?.name||"")[0];
const svgLabel=(node,icon,label)=>{node.append(sprite24(icon),el("span",label));return node;};
function normalizeJournal(d){
 const merged=new Map(d.activities.map(x=>[x.id,x]));
 const names=new Set(d.activities.map(x=>x.name.toLowerCase()));
 for(const a of stock){
  if(merged.has(a.id))merged.set(a.id,{...a,...merged.get(a.id),...(!isContact(merged.get(a.id))?{name:a.name}:{}),...(a.id==="stock-haircut"?{group:"Personal",icon:"scissors"}:{})});
  else if(!names.has(a.name.toLowerCase()))merged.set(a.id,a);
  else if(a.id==="stock-haircut"){
   const existing=[...merged.values()].find(x=>!isContact(x)&&/^haircuts?$/i.test(x.name));
   if(existing)merged.set(existing.id,{...existing,group:"Personal",icon:"scissors"});
  }
 }
 return {activities:[...merged.values()].map(a=>isContact(a)?a:{...a,name:activityTitle(a.name)}),logs:d.logs,avatars:cleanAvatars(d.avatars),...(d.sceneOverrides?{sceneOverrides:cleanSceneOverrides(d.sceneOverrides,validDate)}:{}),...(d.couples?{couples:cleanCouples(d.couples,[...merged.values()])}:{}),...(typeof d.profileOptions?.companion==="boolean"?{profileOptions:{companion:d.profileOptions.companion}}:{})};
}
try{
 const raw=localStorage.getItem(key+"-synced-v1")||localStorage.getItem(key);
 if(raw){const d=JSON.parse(raw);if(Array.isArray(d?.activities)&&Array.isArray(d?.logs))data=normalizeJournal(d);}
 if(localStorage.getItem(key+"-profile")==="companion")person="companion";
}catch{notice("Browser storage could not be opened. Back up any new entries before leaving.");}
function notice(msg){$("message").textContent=msg}
let journalSync;
function persist(next,msg,refresh=true){
 const previous=data;data=next;
 if(journalSync?.active())journalSync.change(previous,next,msg);
 else try{localStorage.setItem(key,JSON.stringify(next));notice(msg)}catch{notice("Change is visible but could not be saved in this browser. Export a backup before leaving.");}
 if(refresh)render();
}
function button(text,cls,fn){const b=el("button",text,cls);b.type="button";b.onclick=fn;return b}
function range(){const t=now(), sun=plus(t,-t.getDay()-period*371);return [plus(sun,-364),plus(sun,6)]}
function selectDate(d,focus=false){
 if(!validDate(d)||d>fmt(now()))return;
 const t=now(), thisWeek=plus(t,-t.getDay());
 if(d<fmt(range()[0])||d>fmt(range()[1])){
  const target=parse(d), utc=x=>Date.UTC(x.getFullYear(),x.getMonth(),x.getDate())/86400000;
  period=Math.floor(Math.max(0,utc(thisWeek)+6-utc(target))/371);
 }
 selected=d;render();
 if(focus)$("chart").querySelector('[data-date="'+d+'"]')?.focus();
}
function option(value,label){const o=el("option",label);o.value=value;return o;}
const categoryIcons={"":"badge",Home:"bed",Work:"code",Movement:"weight","Body focus":"focus-chest",Errands:"basket",Personal:"book",Mood:"mood-happy",Social:"ranger"};
function optionTile({id,label,art,active,run}){
 const b=button(null,"picker-tile",run);
 b.dataset.choice=id;b.setAttribute("aria-pressed",String(active));b.append(art,el("span",label));return b;
}
function updateChoices(){
 const c=$("calendar-category"), a=$("calendar-activity"), who=$("calendar-person");
 const savedFocus=document.activeElement;
 const inPicker=[c,a,who].find(grid=>grid.contains(savedFocus));
 const focusChoice=inPicker?savedFocus?.dataset?.choice:undefined;
 $("category-section").hidden=ledgerView==="social";
 c.replaceChildren(...["",...categoryOrder].map(id=>optionTile({
  id,label:id||"All categories",art:sprite24(categoryIcons[id]),active:category===id,run:()=>{category=id;filter="";updateChoices();render();}
 })));
 const available=category?data.activities.filter(x=>!isArchivedActivity(x)&&categoryOf(x)===category):[];
 const section=$("activity-section");
 section.hidden=!category;
 $("calendar-item-label").textContent=category==="Social"?"Person":category==="Mood"?"Mood":"Activity";
 if(filter&&!available.some(x=>x.id===filter))filter="";
 a.replaceChildren(...[{id:"",name:category==="Social"?"Everyone":category==="Mood"?"All moods":"All activities"},...available].map(item=>optionTile({
  id:item.id,label:item.name,art:item.id?entrySprite(item):sprite24(categoryIcons[category]),active:filter===item.id,run:()=>{filter=item.id;updateChoices();render();}
 })));
 if(category==="Social"&&!available.length)a.append(el("p","Add someone in Friends to see their calendar.","muted picker-empty"));
 who.replaceChildren(...(companionEnabled(data)?["both","me","companion"]:[]).map(id=>optionTile({
  id,label:id==="both"?"Both":profiles[id].name,art:id==="both"?bothPortraits():profileBadge(id),active:calendarPerson===id,run:()=>{calendarPerson=id;updateChoices();render();}
 })));
 const recap=$("filter-recap");
 const current=available.find(x=>x.id===filter);
 recap.replaceChildren(current?entrySprite(current):sprite24(categoryIcons[category]),el("span",current?.name||category||"All categories"),
 calendarPerson==="both"?bothPortraits():profileBadge(calendarPerson),el("span",calendarPerson==="both"?"Both":profiles[calendarPerson].name));
 if(inPicker&&focusChoice!==undefined)[...inPicker.children].find(x=>x.dataset.choice===focusChoice)?.focus({preventScroll:true});
}
function bothPortraits(){
 const icons=el("span",null,"portrait-pair");icons.setAttribute("aria-hidden","true");icons.append(profileBadge("me"),profileBadge("companion"));return icons;
}

function ledger(view){
 ledgerView=view;category=view==="social"?"Social":"";filter="";socialSelection="";meetupPicker="";
 $("daily-tab").setAttribute("aria-pressed",String(view==="daily"));
 $("social-tab").setAttribute("aria-pressed",String(view==="social"));
 $("friends-tab").setAttribute("aria-pressed",String(view==="friends"));
 for(const pane of ["logger","calendar-filters","contribution-panel","day-log-panel"])$(pane).hidden=view==="friends";
 $("friends-panel").hidden=view!=="friends";
 $("daily-panel").hidden=view!=="daily";$("social-panel").hidden=view!=="social";
 updateChoices();render();
}
$("daily-tab").onclick=()=>ledger("daily");
$("social-tab").onclick=()=>ledger("social");
$("friends-tab").onclick=()=>ledger("friends");
let meetupPicker="";
const encounterIcons={person:"ranger",phone:"radio",game:"pad"};
let portraitDraft=cleanPortrait(), portraitReturn=null;
const portraitGroups=[["Head",["shape","skin"],true],["Face",["beard","beardColor","glasses","frameColor"]],["Hair",["hair","hairColor"]],["Hat",["hat","hatColor"]],["Shirt",["shirt","shirtColor"]]];
const portraitControls={};
for(const [label,keys,open] of portraitGroups){
 const d=el("details",null,"disclosure portrait-disclosure");d.open=!!open;
 d.append(el("summary",label));d.dataset.group=label;
 for(const key of keys){
  const field=el("div",null,"portrait-field"), caption=el("h4",portraitFields[key].label), row=el("div",null,"portrait-options");
  caption.id="portrait-label-"+key;row.setAttribute("role","group");row.setAttribute("aria-labelledby",caption.id);field.append(caption,row);
  d.append(field);portraitControls[key]={field,row};
 }
 $("portrait-fields").append(d);
}
function updatePortrait(refocus){
 $("portrait-preview").replaceChildren(personPortrait(portraitDraft));
 for(const [key,{field,row}] of Object.entries(portraitControls)){
  field.hidden=(key==="hatColor"&&portraitDraft.hat==="none")||(key==="hairColor"&&portraitDraft.hair==="bald")||(key==="beardColor"&&portraitDraft.beard==="none")||(key==="frameColor"&&portraitDraft.glasses==="none");
  if(field.hidden)continue;
  row.replaceChildren(...Object.entries(portraitFields[key].items).map(([value,label])=>{
    const b=button(null,"portrait-option",()=>{portraitDraft[key]=value;updatePortrait({key,value});});
    b.dataset.value=value;b.title=label;b.setAttribute("aria-label",label);b.setAttribute("aria-pressed",String(portraitDraft[key]===value));
    const sample={...portraitDraft,[key]:value};
    if(key==="shape"||key==="skin"){sample.hair="bald";sample.hat="none";}
    if(key==="hair"||key==="hairColor")sample.hat="none";
    if(key==="beard"||key==="beardColor"||key==="glasses"||key==="frameColor"){sample.hair="bald";sample.hat="none";}
    const sprite=personPortrait(sample);
    if(key.startsWith("shirt"))sprite.setAttribute("viewBox","0 32 48 16");
    else if(key==="beard"||key==="beardColor")sprite.setAttribute("viewBox","8 16 32 32");
    else if(key==="glasses"||key==="frameColor")sprite.setAttribute("viewBox","5 11 38 28");
    else if(key==="shape"||key==="skin")sprite.setAttribute("viewBox","4 4 39 36");
    else if(key.startsWith("hat"))sprite.setAttribute("viewBox","0 0 48 34");
    else if(key.startsWith("hair"))sprite.setAttribute("viewBox","0 0 48 47");
    b.append(sprite);return b;
  }));
  if(refocus?.key===key)[...row.children].find(b=>b.dataset.value===refocus.value)?.focus({preventScroll:true});
 }
}
function startPerson(contact,profileId=null,returnTarget=document.activeElement){
 editingPerson=contact?.id||null;editingProfile=profileId;portraitReturn=returnTarget;
 const f=$("person-form");$(profileId?"profile-editor":"contact-editor").append(f);
 $("person-form-title").textContent=profileId?(profileId==="me"?"Edit your avatar":"Edit Companion’s avatar"):contact?"Edit portrait":"Create a person";
 $("save-portrait").textContent=profileId?"Save avatar":"Save person";
 $("person-name").value=contact?.name||"";
 $("person-name-label").hidden=!!profileId;$("person-name").disabled=!!profileId;
 portraitDraft=cleanPortrait(profileId?(data.avatars[profileId]||avatarStarters[profileId]):contact?.portrait);
 for(const group of $("portrait-fields").children)group.open=group.dataset.group==="Head";
 f.hidden=false;updatePortrait();
 if(!profileId)$("contact-editor").showModal();
 // Leave the keyboard closed when the editor is opened on a touch device.
 const showHeading=profileId||matchMedia("(pointer: coarse)").matches;
 (showHeading?$("person-form-title"):$("person-name")).focus({preventScroll:true});
}
function endPortrait(){
 const id=editingProfile;
 editingPerson=null;editingProfile=null;$("person-form").hidden=true;
 if($("contact-editor").open)$("contact-editor").close();
 if(id)$("profile-nav").querySelector('[data-edit-avatar="'+id+'"]')?.focus();
 else if(portraitReturn?.isConnected)portraitReturn.focus();
 else if(socialSelection)$("people-list").querySelector(".person-tile[aria-expanded=true]")?.focus();
 else $("add-person").focus();
 portraitReturn=null;
}
$("add-person").onclick=e=>startPerson(null,null,e.currentTarget);
$("cancel-person").onclick=endPortrait;
$("contact-editor").addEventListener("cancel",e=>{e.preventDefault();endPortrait();});
$("person-form").onsubmit=e=>{
 e.preventDefault();
 if(editingProfile){
  const id=editingProfile;
  persist({...data,avatars:{...data.avatars,[id]:cleanPortrait(portraitDraft)}},id==="me"?"Updated your avatar.":"Updated Companion’s avatar.");
  updateProfiles();updateChoices();render();endPortrait();return;
 }
 const name=$("person-name").value.trim();
 if(!name||name.length>60)return;
 if(data.activities.some(a=>isContact(a)&&a.id!==editingPerson&&a.name.toLocaleLowerCase()===name.toLocaleLowerCase())){notice("A person with that name already exists.");$("person-name").focus();return;}
 const previous=editingPerson;
 const contact={id:previous||"contact-"+uid(),name,group:"Social",portrait:cleanPortrait(portraitDraft)};
 const activities=previous?data.activities.map(a=>a.id===previous?contact:a):[...data.activities,contact];
 socialSelection=contact.id;
 persist({...data,activities},previous?"Updated "+name+"'s portrait.":"Added "+name+" to Friends.");
 updateChoices();endPortrait();
};
function placePersonActions(grid){
 const panel=grid.querySelector("#person-actions");
 if(!panel)return;
 const tiles=[...grid.querySelectorAll(".person-tile")];
 const selectedIndex=tiles.findIndex(tile=>tile.dataset.contact===socialSelection);
 if(selectedIndex<0)return;
 const count=getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length;
 const last=tiles[Math.min(tiles.length-1,Math.ceil((selectedIndex+1)/count)*count-1)];
 if(last?.nextElementSibling!==panel)last?.after(panel);
}
let socialGridWidth=-1;
new ResizeObserver(([entry])=>{
 const width=entry.contentRect.width;
 if(width===socialGridWidth||width===0)return;
 socialGridWidth=width;
 const grid=$("people-list").querySelector(".people-grid");
 if(grid)placePersonActions(grid);
}).observe($("people-list"));
function coupleKey(a,b){
 return typeof a==="string"&&typeof b==="string"&&a!==b&&/^[\w-]{1,100}$/.test(a)&&/^[\w-]{1,100}$/.test(b)?[a,b].sort().join(":"):null;
}
function cleanCouples(raw,activities,remap){
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return {};
 const friends=new Set(activities.filter(isContact).map(a=>a.id));
 const result={};let count=0;
 for(const [key,value] of Object.entries(raw)){
  if(count>=5000)break;
  const [a,b,extra]=key.split(":");
  if(value!==true||extra!==undefined||coupleKey(a,b)!==key)continue;
  const first=remap?remap.get(a):a, second=remap?remap.get(b):b;
  const normalized=coupleKey(first,second);
  if(normalized&&friends.has(first)&&friends.has(second)&&!Object.hasOwn(result,normalized)){result[normalized]=true;count++;}
 }
 return result;
}
let couplesRenderStamp="";
function renderCouples(people){
 const first=$("couple-first"),second=$("couple-second"),list=$("couples-list"),form=$("couples-form"),status=$("couples-status");
 const pairs=cleanCouples(data.couples,people);
 const stamp=JSON.stringify([people.map(p=>[p.id,p.name]),pairs]);
 if(stamp===couplesRenderStamp)return;
 couplesRenderStamp=stamp;
 const names=new Map(people.map(p=>[p.id,p.name]));
 const contacts=new Map(people.map(p=>[p.id,p]));
 const byName=(a,b)=>names.get(a).localeCompare(names.get(b));
 const choices=people.map(p=>[p.id,p.name]);
 for(const picker of [first,second]){
  const old=picker.value;
  picker.replaceChildren(option("","Choose a friend"),...choices.map(([value,label])=>option(value,label)));
  if(names.has(old))picker.value=old;
 }
 const focused=list.contains(document.activeElement);
 list.replaceChildren();
 const rows=Object.keys(pairs).map(key=>({key,ids:key.split(":").sort(byName)})).sort((a,b)=>byName(a.ids[0],b.ids[0])||byName(a.ids[1],b.ids[1]));
 for(const {key,ids} of rows){
  const row=el("div",null,"couple-management-card");
  const label=ids.map(id=>names.get(id)).join(" & ");
  const unlink=button("Unlink","plain",()=>{
   const next=cleanCouples(data.couples,data.activities);delete next[key];
   persist({...data,couples:next},"Unlinked "+label+".");
   status.textContent="Unlinked "+label+". Their histories are unchanged.";
  });
  unlink.setAttribute("aria-label","Unlink "+label);
  row.append(couplePortraits(ids.map(id=>contacts.get(id))),el("span",label,"person-tile-name"),unlink);list.append(row);
 }
 if(!rows.length)list.append(el("p",people.length<2?"Add at least two friends to create a couple.":"No couples linked yet.","muted"));
 form.hidden=people.length<2;
 if(focused&&!form.hidden)first.focus({preventScroll:true});
 form.onsubmit=event=>{
  event.preventDefault();
  const key=coupleKey(first.value,second.value);
  if(!key||!names.has(first.value)||!names.has(second.value)){status.textContent="Choose two different friends.";return;}
  const next=cleanCouples(data.couples,data.activities);
  if(Object.hasOwn(next,key)){status.textContent="These friends are already linked.";return;}
  if(Object.keys(next).length>=5000){status.textContent="The journal has reached its couple limit.";return;}
  const label=[first.value,second.value].map(id=>names.get(id)).join(" & ");
  next[key]=true;
  first.value="";second.value="";
  persist({...data,couples:next},"Linked "+label+".");
  status.textContent="Linked "+label+". Their histories are unchanged.";
 };
}
function couplePortraits(members){
 const portraits=el("span",null,"couple-portraits");portraits.setAttribute("aria-hidden","true");
 portraits.append(...members.map(member=>personPortrait(member.portrait)));
 return portraits;
}
function renderFriends(){
 const people=data.activities.filter(isContact).sort((a,b)=>a.name.localeCompare(b.name));
 const list=$("friends-list");
 const focus=list.contains(document.activeElement)?document.activeElement.dataset.friendEdit:"";
 list.replaceChildren(...people.map(person=>{
  const edit=button(null,"person-tile",e=>startPerson(person,null,e.currentTarget));
  edit.dataset.friendEdit=person.id;edit.setAttribute("aria-label","Edit "+person.name);
  edit.append(personPortrait(person.portrait),el("span",person.name,"person-tile-name"));
  return edit;
 }));
 if(!people.length)list.append(el("p","No friends yet. Add a friend to create their portrait.","muted friends-empty"));
 if(focus)[...list.children].find(tile=>tile.dataset.friendEdit===focus)?.focus({preventScroll:true});
 renderCouples(people);
}
function renderPeople(entries){
 const list=$("people-list");
 const people=data.activities.filter(isContact).sort((a,b)=>a.name.localeCompare(b.name));
 const active=document.activeElement;
 const focused=list.contains(active)?active.dataset.socialFocus:null;
 list.replaceChildren();
 if(!people.length){socialSelection="";list.append(el("p","No friends added yet. Use Friends to create a portrait.","empty"));return;}
 const peopleById=new Map(people.map(p=>[p.id,p]));
 const pairs=Object.keys(cleanCouples(data.couples,people)).map(key=>{
  const members=key.split(":").map(id=>peopleById.get(id)).sort((a,b)=>a.name.localeCompare(b.name));
  return {id:key,members,name:members.map(p=>p.name).join(" & ")};
 });
 const targets=[...people,...pairs];
 const contact=targets.find(p=>p.id===socialSelection);
 if(!contact)socialSelection="";
 const grid=el("div",null,"people-grid");
 grid.setAttribute("role","group");grid.setAttribute("aria-label","Choose a friend or couple");
 const actor=person,mine=entries.filter(x=>personOf(x)===actor);
 for(const p of targets){
  const open=p.id===socialSelection;
  const tile=button(null,"person-tile",()=>{
   socialSelection=open?"":p.id;meetupPicker="";
   renderPeople(entries);
   [...list.querySelectorAll(".person-tile")].find(btn=>btn.dataset.contact===p.id)?.focus({preventScroll:true});
  });
  tile.classList.toggle("couple-tile",Boolean(p.members));
  tile.dataset.contact=p.id;tile.dataset.socialFocus="tile:"+p.id;
  tile.setAttribute("aria-expanded",String(open));
  if(open)tile.setAttribute("aria-controls","person-actions");
  tile.append(p.members?couplePortraits(p.members):personPortrait(p.portrait),el("span",p.name,"person-tile-name"));
  grid.append(tile);
 }
 list.append(grid);
 if(contact){
  const members=contact.members||[contact];
  const memberEntries=mode=>members.map(member=>mine.find(x=>x.activity===member.id&&x.mode===mode));
  const panel=el("section",null,"contact-card person-actions");panel.id="person-actions";
  panel.setAttribute("aria-labelledby","person-actions-title");
  const title=el("h3",contact.name);title.id="person-actions-title";
  const head=el("div",null,"contact-head");
  const calendar=button("Calendar","plain",()=>{filter=contact.id;updateChoices();render();$("calendar-filter-summary").focus();});
  calendar.setAttribute("aria-label","View calendar for "+contact.name);calendar.dataset.socialFocus="calendar:"+contact.id;
  head.append(title);if(!contact.members)head.append(calendar);
  const modes=el("div",null,"encounter-modes");modes.setAttribute("role","group");modes.setAttribute("aria-label","Log time together");
  for(const [mode,label] of Object.entries(encounters)){
   const matched=memberEntries(mode),existing=contact.members?matched.every(Boolean):matched[0];
   const count=mode==="person"&&existing&&!contact.members?meetupTypesFor(existing).length:0;
   const summary=count>1?label+" · "+count+" activities":mode==="person"&&existing&&!contact.members?encounterLabel(existing):label;
   const b=button(null,"encounter",()=>{
    if(mode==="person"){
     meetupPicker=meetupPicker===contact.id?"":contact.id;
     renderPeople(entries);
     return;
    }
    meetupPicker="";
    if(existing&&contact.members)return;
    if(existing)persist({...data,logs:data.logs.filter(x=>!matched.includes(x))},"Undid "+label.toLowerCase()+" with "+contact.name+".");
    else persist({...data,logs:[...data.logs,...members.flatMap((member,i)=>matched[i]?[]:[{id:uid(),activity:member.id,person:actor,day:selected,mode}])]},"Logged "+label.toLowerCase()+" with "+contact.name+".");
   });
   if(contact.members&&existing&&mode!=="person")b.disabled=true;
   b.dataset.socialFocus="mode:"+contact.id+":"+mode;b.setAttribute("aria-pressed",String(!!existing));
   if(mode==="person"){
    b.removeAttribute("aria-pressed");
    b.setAttribute("aria-expanded",String(meetupPicker===contact.id));
    if(meetupPicker===contact.id)b.setAttribute("aria-controls","meetup-options");
    b.classList.toggle("has-meetup",!!existing);
   }
   b.setAttribute("aria-label",(mode==="person"&&existing&&!contact.members?encounterLabel(existing):label)+" with "+contact.name);b.append(sprite24(encounterIcons[mode]),el("span",summary));modes.append(b);
  }
  panel.append(head,modes);
  if(meetupPicker===contact.id){
   const matched=memberEntries("person"),existing=matched.every(Boolean);
   const options=el("div",null,"meetup-options");options.id="meetup-options";options.setAttribute("role","group");options.setAttribute("aria-labelledby","meetup-options-title");
   const heading=el("p","What did you do? Pick as many as you like.");heading.id="meetup-options-title";
   const picked=existing?meetupTypesFor(matched[0]).filter(type=>matched.every(entry=>meetupTypesFor(entry).includes(type))):[];
   const plain=existing&&matched.every(entry=>!meetupTypesFor(entry).length);
   const choices=el("div",null,"encounter-modes");
   for(const [type,label] of [...Object.entries(meetupTypes),["","Just met up"]]){
    const choice=button(label,"encounter",()=>{
     if(!type&&plain)return;
     const replacements=new Map(),additions=[];
     members.forEach((member,i)=>{
      const old=matched[i], previous=old?meetupTypesFor(old):[];
      if(!type&&contact.members&&old)return;
      const types=!type?[]:picked.includes(type)?previous.filter(x=>x!==type):[...new Set([...previous,type])];
      const entry={...(old||{id:uid(),activity:member.id,person:actor,day:selected,mode:"person"})};
      delete entry.meetup;
      if(types.length)entry.meetups=Object.keys(meetupTypes).filter(x=>types.includes(x));else delete entry.meetups;
      if(old)replacements.set(old,entry);else additions.push(entry);
     });
     if(!additions.length&&!replacements.size)return;
     const logs=[...data.logs.map(x=>replacements.get(x)||x),...additions];
     persist({...data,logs},"Saved "+encounterLabel(additions[0]||replacements.values().next().value).toLowerCase()+" with "+contact.name+".");
    });
    choice.dataset.socialFocus="meetup:"+contact.id+":"+type;
    choice.setAttribute("aria-pressed",String(type?picked.includes(type):plain));
    choices.append(choice);
   }
   if(existing&&!contact.members){
    const undo=button("Undo in-person entry","plain meetup-undo",()=>{
     meetupPicker="";
     persist({...data,logs:data.logs.filter(x=>!matched.includes(x))},"Undid in-person entry with "+contact.name+".");
     [...list.querySelectorAll("[data-social-focus]")].find(b=>b.dataset.socialFocus==="mode:"+contact.id+":person")?.focus({preventScroll:true});
    });
    choices.append(undo);
   }
   options.append(heading,choices);panel.append(options);
  }
  grid.append(panel);placePersonActions(grid);
 }
 if(focused)[...list.querySelectorAll("[data-social-focus]")].find(b=>b.dataset.socialFocus===focused)?.focus({preventScroll:true});
}

function companionEnabled(state){
 return state.profileOptions?.companion ?? (Object.hasOwn(state.avatars||{},"companion")
  || state.logs.some(l=>l.person==="companion")
  || Object.keys(state.sceneOverrides||{}).some(key=>key.startsWith("companion:")));
}
function updateProfiles(){
 const enabled=companionEnabled(data);
 $("companion-toggle").checked=enabled;
 $("calendar-profile-section").hidden=!enabled;
 if(!enabled){person="me";calendarPerson="me";}

 $("profile-nav").replaceChildren(...Object.entries(profiles).filter(([id])=>id==="me"||enabled).map(([id,p])=>{
  const card=el("div",null,"profile-control");
  const b=button(null,"profile "+id,()=>{person=id;try{localStorage.setItem(key+"-profile",id)}catch{}updateProfiles();render();$("profile-nav").querySelector("[aria-pressed=true]")?.focus();});
  b.append(profileBadge(id),el("span",p.name));b.setAttribute("aria-pressed",String(person===id));
  const edit=button(null,"edit-avatar",e=>startPerson(null,id,e.currentTarget));
  const name=id==="me"?"Edit your avatar":"Edit Companion’s avatar";
  edit.setAttribute("aria-label",name);edit.title=name;edit.dataset.editAvatar=id;edit.append(sprite24("edit"));
  card.append(b,edit);return card;
 }));
}
$("companion-toggle").onchange=e=>{
 const enabled=e.target.checked;
 if(!enabled&&editingProfile==="companion")endPortrait();
 if(enabled)calendarPerson="both";
 persist({...data,profileOptions:{companion:enabled}},enabled?"Second profile enabled.":"Second profile hidden. Its history is unchanged.",false);
 updateProfiles();updateChoices();render();
};
function personLegend(target,id){
 const info=profiles[id], badge=el("span",null,"person-key "+id);
 badge.append(profileSprite(id),el("span",info.name));target.append(badge);
}
const activityGroups=new Map();
const counterText=n=>n?n+" logged":"";
function activityGroup(group){
 if(activityGroups.has(group))return activityGroups.get(group);
 const details=el("details",null,"disclosure inventory-group"), summary=el("summary");
 const title=el("span",group,"log-group-title"), count=el("span",null,"log-count"), grid=el("div",null,"inventory-grid log-group-body");
 grid.setAttribute("role","group");grid.setAttribute("aria-label",group+" activities");
 summary.append(sprite24(categoryIcons[group]),title,count);details.append(summary,grid);
 $("tasks").append(details);
 const record={details,count,grid};activityGroups.set(group,record);return record;
}
$("mood-title").prepend(sprite24(categoryIcons.Mood));
function updateLogSummary(todays,mine){
 $("log-summary-title").textContent=ledgerView==="social"?"Log time together":"Log activities";
 const count=mine.filter(l=>{
  const a=data.activities.find(a=>a.id===l.activity);
  return a&&!isArchivedActivity(a)&&isContact(a)===(ledgerView==="social");
 }).length;
 const recap=$("log-recap");
 recap.replaceChildren(profileSprite(person),el("span",profiles[person].name),
  el("span",human(parse(selected),{month:"short",day:"numeric"}),"log-summary-date"),
  ...(count?[el("span",counterText(count),"log-count")]:[]));
}
const sceneGallery=$("scene-gallery"), sceneTrigger=$("choose-scene");
sceneTrigger.onclick=()=>{
 const day=selected, profile=person, key=sceneOverrideKey(day,profile);
 const chosen=data.sceneOverrides?.[key];
 $("scene-gallery-context").textContent=human(parse(day))+" · "+profiles[profile].name;
 const save=id=>{
  const sceneOverrides={...data.sceneOverrides};
  const previous=sceneOverrides[key];
  if(id)sceneOverrides[key]=id;else delete sceneOverrides[key];
  sceneGallery.close();
  if(previous!==id)persist({...data,sceneOverrides},id?"Scene set to "+dailyScenes[id].title+".":"Automatic scene restored.");
 };
 const auto=$("scene-auto");
 auto.setAttribute("aria-pressed",String(!chosen));
 auto.onclick=()=>save(undefined);
 $("scene-options").replaceChildren(...Object.values(dailyScenes).map(scene=>{
  const choice=button(null,"scene-tile",()=>save(scene.id));
  choice.setAttribute("aria-pressed",String(chosen===scene.id));
  const img=el("img");img.src=scene.src;img.alt="";img.loading="lazy";img.decoding="async";
  img.width=1281;img.height=427;
  choice.append(img,el("span",scene.title));
  return choice;
 }));
 sceneGallery.showModal();
};
$("scene-close").onclick=()=>sceneGallery.close();

function render(){
 const t=fmt(now()),[start,end]=calendarWindow(zoom,parse(selected),range()), first=fmt(start),last=fmt(end), counts=new Map(), perDay=new Map(), shown=new Map();
 const activity=data.activities.find(a=>a.id===filter);
 const labels=new Map(data.activities.map(a=>[a.id,a]));
 const matches=x=>calendarIncludes(labels.get(x.activity),x.activity,ledgerView,category,filter);
 for(const item of data.logs){
  const whom=personOf(item);
  if((calendarPerson!=="both"&&calendarPerson!==whom)||!matches(item)||item.day<first||item.day>last)continue;
  if(!shown.has(item.day))shown.set(item.day,[]);shown.get(item.day).push(item);
  counts.set(item.day,(counts.get(item.day)||0)+1);
  if(!perDay.has(item.day))perDay.set(item.day,new Set());perDay.get(item.day).add(whom);
 }
 $("calendar-title").textContent=activity?activity.name:category==="Mood"?"Mood calendar":category==="Social"?"Time together":category?category+" calendar":"Contribution calendar";
 const balanced=ledgerView==="daily"&&!category;
 const dayLevel=items=>balanced?contributionLevel(items,labels):Math.min(4,items.length);
 const legend=document.querySelector(".key");legend.replaceChildren();
 legend.setAttribute("aria-label",activity?"Calendar credit":balanced?"Brightest color: "+fullContributionLabel:"Color scale from 0 to 4 or more entries");
 if(activity){
  legend.append(el("span",ledgerView==="social"?"Who connected":"Who did it"));
  if(calendarPerson!=="companion")personLegend(legend,"me");
  if(calendarPerson!=="me")personLegend(legend,"companion");
 }else if(zoom==="week"){legend.append(el("span","Logged by"));if(calendarPerson!=="companion")personLegend(legend,"me");if(calendarPerson!=="me")personLegend(legend,"companion");legend.setAttribute("aria-label",balanced?"Profiles. Brightest color: "+fullContributionLabel:"Profiles");if(balanced)legend.append(el("span",fullContributionLabel));}
 else{legend.append(el("span","Less"));for(let j=0;j<5;j++)legend.append(el("i",null,"lv"+j));legend.append(el("span",balanced?fullContributionLabel:"More"));}
 $("range").textContent=zoom==="month"?human(start,{month:"long",year:"numeric"}):human(start,{month:"short",day:"numeric",year:"numeric"})+" to "+human(parse(last<t?last:t),{month:"short",day:"numeric",year:"numeric"});
 $("newer").disabled=zoom==="year"?period===0:last>=t;
 for(const view of ["year","month","week"])$("zoom-"+view).setAttribute("aria-pressed",String(zoom===view));
 $("older").setAttribute("aria-label","Show earlier "+(zoom==="year"?"weeks":zoom==="month"?"month":"week"));
 $("newer").setAttribute("aria-label","Show later "+(zoom==="year"?"weeks":zoom==="month"?"month":"week"));
 const stat=(n,label)=>{const x=el("span");x.append(el("strong",String(n)),label);return x};$("stats").replaceChildren(stat([...counts.values()].reduce((a,b)=>a+b,0),"entries"),stat(counts.size,"active days"));
 const chart=$("chart"), scroll=$("scroll");const position=scroll.scrollLeft;chart.replaceChildren();
 chart.className=zoom==="year"?"chart":"chart calendar-detail "+zoom+"-view";
 scroll.classList.toggle("detail-scroll",zoom!=="year");
 chart.setAttribute("aria-label",zoom+" view. Use arrow keys to move between dates.");
 if(zoom!=="year"){scroll.scrollLeft=0;renderCalendarDetail({chart,view:zoom,start,end,today:t,selected,shown,labels,dayLevel});}
 else{
 for(const [d,label] of [[1,"Mon"],[3,"Wed"],[5,"Fri"]]){const x=el("span",label,"weekday");x.style.gridArea=(d+2)+"/1";x.setAttribute("aria-hidden","true");chart.append(x)}
 for(let w=0;w<53;w++){
  const date=plus(start,w*7);
  if(w===0||date.getMonth()!==plus(date,-7).getMonth()){
   const m=el("span",human(date,{month:"short"}),"month");m.style.gridArea="1/"+(w+2);m.setAttribute("aria-hidden","true");chart.append(m);
  }
  for(let row=0;row<7;row++){
   const dt=plus(date,row),day=fmt(dt),n=counts.get(day)||0,cls="sq lv"+(activity?0:dayLevel(shown.get(day)||[]));
   let b;
   if(day>t){b=el("span",null,cls+" future");b.setAttribute("aria-hidden","true")}
   else{
    b=button("",cls,()=>selectDate(day,true));b.dataset.date=day;
    const who=[...perDay.get(day)||[]];
    if(activity&&n){
     b.classList.add("is-on",who.length===2?"both":who[0]);b.append(entrySprite(activity));
     const markers=el("span",null,"markers");markers.setAttribute("aria-hidden","true");
     for(const id of ["me","companion"])if(who.includes(id))markers.append(el("i",null,id));
     b.append(markers);
    }
    const credit=who.sort().reverse().map(id=>profiles[id].name).join(" and ");
    const label=human(dt)+": "+(activity?(n?"logged by "+credit:"not logged"):n+(n===1?" entry":" entries"));b.title=label;b.setAttribute("aria-label",label);b.setAttribute("aria-pressed",String(selected===day));b.tabIndex=(selected===day||(selected<first||selected>last)&&day===first)?0:-1;
    b.onkeydown=e=>{const moves={ArrowRight:7,ArrowLeft:-7,ArrowDown:1,ArrowUp:-1};if(e.key in moves){e.preventDefault();selectDate(fmt(plus(dt,moves[e.key])),true)}};
   }
   b.style.gridArea=(row+2)+"/"+(w+2);chart.append(b);
  }
 }
 scroll.scrollLeft=rendered?position:scroll.scrollWidth;rendered=true;
 }
 $("date").value=selected;$("date").max=t;$("social-date").value=selected;$("social-date").max=t;
 const credit=[...perDay.get(selected)||[]].sort().reverse().map(id=>profiles[id].name).join(" and ");
 const total=counts.get(selected)||0;
 $("date-caption").textContent=human(parse(selected),{month:"short",day:"numeric"})+": "+(activity&&total?"logged by "+credit:total+(total===1?" entry":" entries"));
 $("day-label").textContent=human(parse(selected));
 const todays=data.logs.filter(x=>x.day===selected);
 if(ledgerView==="social")renderPeople(todays);
 if(ledgerView==="friends")renderFriends();
 const mine=todays.filter(x=>personOf(x)===person), index=new Map();
 const overridden=Boolean(data.sceneOverrides?.[sceneOverrideKey(selected,person)]);
 sceneTrigger.dataset.locked=String(overridden);
 $("scene-state").textContent=overridden?"Scene locked for this day":"";
 updateDailyBanner($("daily-banner"),resolveDailyScene(data.sceneOverrides,selected,person,()=>chooseDailyScene(mine,labels,{isContact,isArchivedActivity,groupOf})));
 for(const log of mine){if(!index.has(log.activity))index.set(log.activity,[]);index.get(log.activity).push(log);}
 const mood=$("mood-tiles");
 updateLogSummary(todays,mine);
 const taskFocus=document.activeElement?.dataset?.activity;
 const tile=a=>{
   const n=index.get(a.id)?.length||0;
   const b=svgLabel(button("", "item-tile",()=>{
    const existing=index.get(a.id)?.at(-1);
    if(existing)persist({...data,logs:data.logs.filter(x=>x!==existing)},"Undid one "+a.name+" entry for "+profiles[person].name+".");
    else {
     persist({...data,logs:[...data.logs,{id:uid(),activity:a.id,day:selected,person}]},"Logged "+a.name+" for "+profiles[person].name+".");
     Array.from($("logger").querySelectorAll("[data-activity]"))
      .find(tile=>tile.dataset.activity===a.id)?.querySelector(".tile-mark")?.classList.add("stamp-strike");
    }
   }),iconFor(a),a.name);
   b.dataset.activity=a.id;b.setAttribute("aria-label",a.name);b.setAttribute("aria-pressed",String(!!n));
   if(n){const mark=el("i",n>1?String(n):"",n>1?"tile-mark stamp-count":"tile-mark");mark.setAttribute("aria-hidden","true");b.append(mark);}
   return b;
 };
 const moodItems=data.activities.filter(a=>!isContact(a)&&groupOf(a)==="Mood");
 mood.replaceChildren(...moodItems.map(tile));
 $("mood-count").textContent=counterText(moodItems.reduce((n,a)=>n+(index.get(a.id)?.length||0),0));
 for(const group of categoryOrder.filter(x=>x!=="Mood")){
   const items=data.activities.filter(a=>!isContact(a)&&!isArchivedActivity(a)&&groupOf(a)===group);
   const g=activityGroup(group);g.details.hidden=!items.length;
   g.grid.replaceChildren(...items.map(tile));
   g.count.textContent=counterText(items.reduce((n,a)=>n+(index.get(a.id)?.length||0),0));
 }
 if(taskFocus)[...$("logger").querySelectorAll("[data-activity]")].find(x=>x.dataset.activity===taskFocus)?.focus({preventScroll:true});
 const visible=todays.filter(item=>matches(item)&&(calendarPerson==="both"||personOf(item)===calendarPerson));
 $("entries").replaceChildren(...visible.map(item=>{
   const li=el("li",null,"row"),activity=labels.get(item.activity),name=activity?.name||"Activity", id=personOf(item);
   const b=button("Remove","remove plain",()=>persist({...data,logs:data.logs.filter(x=>x!==item)},"Removed one "+name+" entry for "+profiles[id].name+"."));
   b.setAttribute("aria-label","Remove one "+name+" entry for "+profiles[id].name);
   const details=el("span",null,"name entry-name");
   details.append(entrySprite(activity),el("span",isContact(activity)&&Object.hasOwn(encounters,item.mode)?name+" · "+encounterLabel(item):name));
   personLegend(details,id);
   li.append(details,b);return li;
 }));
 $("empty").hidden=!!visible.length;

}
function moveCalendar(direction){
 if(zoom==="year"){
  if(direction>0&&!period)return;
  period-=direction;
  const end=range()[1];selected=fmt(end<now()?end:now());render();return;
 }
 const t=now(),end=calendarWindow(zoom,parse(selected),range())[1];
 if(direction>0&&end>=t)return;
 const target=detailDate(parse(selected),zoom,direction);
 selectDate(fmt(target<t?target:t));
}
$("older").onclick=()=>moveCalendar(-1);
$("newer").onclick=()=>moveCalendar(1);
for(const view of ["year","month","week"]){
 $("zoom-"+view).onclick=()=>{
  if(view===zoom)return;
  zoom=view;rendered=false;render();
 };
}
$("today").onclick=$("social-today").onclick=()=>selectDate(fmt(now()));
$("date").onchange=$("social-date").onchange=e=>{if(validDate(e.target.value)&&e.target.value<=fmt(now()))selectDate(e.target.value);else e.target.value=selected};
$("export").onclick=()=>{
 const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,...data},null,2)],{type:"application/json"}));
 const a=el("a");a.href=url;a.download="bit-journal-"+fmt(now())+".json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);notice("Backup exported.");
};
$("import").onclick=()=>$("backup-file").click();
$("backup-file").onchange=async e=>{
 const f=e.target.files[0];e.target.value="";if(!f)return;
 try{
  if(f.size>20*1024*1024)throw Error();
  const backup=JSON.parse(await f.text());
  const isId=s=>typeof s==="string"&&/^[\w-]{1,100}$/.test(s);
  if(backup.version!==1||!Array.isArray(backup.activities)||!Array.isArray(backup.logs)||
    backup.activities.some(a=>!a||!isId(a.id)||typeof a.name!=="string"||!a.name.trim()||a.name.length>60)||
    backup.logs.some(x=>!x||!isId(x.id)||!isId(x.activity)||!validDate(x.day)||(x.person!==undefined&&!Object.hasOwn(profiles,x.person))))throw Error();
  const activities=new Map(data.activities.map(x=>[x.id,x])), names=new Map(data.activities.map(x=>[(isContact(x)?"contact:":"activity:")+x.name.toLocaleLowerCase(),x.id])), remap=new Map();
  for(const a of backup.activities){
   const label=a.name.trim(), contact=isContact(a), normalized=(contact?"contact:":"activity:")+label.toLocaleLowerCase();
   const id=activities.has(a.id)?a.id:names.get(normalized)||a.id;
   if(!activities.has(id)){activities.set(id,{id,name:label,group:contact?"Social":groupOf(a),...(contact?{portrait:cleanPortrait(a.portrait)}:validIcon(a.icon)?{icon:a.icon}:{})});names.set(normalized,id);}
   remap.set(a.id,id);
  }
  const logs=new Map(data.logs.map(x=>[x.id,x]));
  for(const x of backup.logs){const activity=remap.get(x.activity);if(!activity)throw Error();if(!logs.has(x.id))logs.set(x.id,{id:x.id,activity,day:x.day,person:personOf(x),...(Object.hasOwn(encounters,x.mode)&&isContact(activities.get(activity))?{mode:x.mode,...(meetupTypesFor(x).length?{meetups:meetupTypesFor(x)}:{})}:{})});}
  const n=logs.size-data.logs.length;persist(normalizeJournal({activities:[...activities.values()],logs:[...logs.values()],avatars:{...cleanAvatars(backup.avatars),...data.avatars},sceneOverrides:{...cleanSceneOverrides(backup.sceneOverrides,validDate),...data.sceneOverrides},couples:{...cleanCouples(backup.couples,[...activities.values()],remap),...data.couples},profileOptions:{...backup.profileOptions,...data.profileOptions}}),"Backup merged: "+n+(n===1?" new entry.":" new entries."));updateProfiles();updateChoices();
 }catch{notice("Couldn’t import that file. Choose a Bit Journal JSON backup.");}
};
updateProfiles();updateChoices();render();
journalSync=window.BIT_JOURNAL_SYNC===true?createJournalSync({key,normalize:normalizeJournal,get:()=>data,load:next=>{
 if(JSON.stringify(data)===JSON.stringify(next))return;
 data=next;updateProfiles();updateChoices();render();
},notice,status:$("sync-status"),start:$("sync-start"),retry:$("sync-retry")}):{active:()=>false,check:()=>{$("sync-status").textContent="Saved in this browser only. Export a backup to keep a copy.";$("sync-start").hidden=true;$("sync-retry").hidden=true;}};
journalSync.check();
window.addEventListener("storage",event=>{
 if(journalSync.active()||event.key!==key||!event.newValue)return;
 try{
  const saved=JSON.parse(event.newValue);
  if(!Array.isArray(saved?.activities)||!Array.isArray(saved?.logs))return;
  const next=normalizeJournal(saved);
  if(JSON.stringify(data)===JSON.stringify(next))return;
  data=next;
  updateProfiles();updateChoices();render();
 }catch{}
});
