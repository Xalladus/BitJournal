import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";
import {runInNewContext} from "node:vm";
import {createWorker} from "../worker/index.mjs";

const sql=new DatabaseSync(":memory:");
sql.exec(readFileSync("drizzle/0000_private_journal.sql","utf8"));
const DB={prepare(query){return {bind(...args){const statement=sql.prepare(query);return {
 first:()=>statement.get(...args),run:()=>({meta:{changes:statement.run(...args).changes}})
}}}}};
const app=createWorker({"/index.html":["text/html",Buffer.from("Bit Journal").toString("base64")]});
const origin="https://life-squares-tracker.test";
const state={activities:[{id:"stock-run",name:"Run"},{id:"contact-test",name:"Demo person",group:"Social",portrait:{beard:"pencilSoul"}}],logs:[],avatars:{}};
function call(method,owner,body,originHeader=origin){
 const headers={...(owner?{"oai-authenticated-user-id":owner}:{}),...(body?{"content-type":"application/json",origin:originHeader}:{})};
 return app.fetch(new Request(origin+"/api/journal",{method,headers,body:body&&JSON.stringify(body)}),{DB});
}
assert.equal((await call("GET")).status,401);
assert.equal((await call("PUT","owner",{revision:0,journal:state},"https://other.test")).status,403);
assert.deepEqual(await (await call("GET","owner")).json(),{revision:0,journal:null});
assert.equal((await call("PUT","owner",{revision:0,journal:state})).status,200);
assert.equal((await call("PUT","owner",{revision:0,journal:{...state,activities:[]}})).status,409);
assert.deepEqual(await (await call("GET","someone-else")).json(),{revision:0,journal:null});
assert.deepEqual(await (await call("GET","owner")).json(),{revision:1,journal:state});
const {changes,apply}=runInNewContext(readFileSync("dist/journal-sync.js","utf8")+"\n({changes:journalChanges,apply:applyJournalChanges})");
const log=(id,person)=>({id,person,activity:"stock-run",day:"2026-12-07"});
const fromPhone={...state,logs:[log("p","companion")]};
const fromMac={...state,logs:[log("m","me")],avatars:{me:{beard:"pencilSoul"}}};
assert.equal((await call("PUT","owner",{revision:1,journal:fromMac})).status,200);
assert.equal((await call("PUT","owner",{revision:1,journal:fromPhone})).status,409);
const current=await (await call("GET","owner")).json();
const next=apply(current.journal,[{changes:changes(state,fromPhone)}]);
assert.deepEqual(JSON.parse(JSON.stringify(next)),{...state,logs:[log("m","me"),log("p","companion")],avatars:fromMac.avatars});
assert.equal((await call("PUT","owner",{revision:current.revision,journal:next})).status,200);
const del=apply(next,[{changes:changes(fromPhone,state)}]);
assert.deepEqual(JSON.parse(JSON.stringify(del.logs)),fromMac.logs);
assert.equal((await app.fetch(new Request(origin+"/"),{DB})).status,200);
const combos=runInNewContext(readFileSync("dist/social.js","utf8")+"\nObject.keys(portraitFields.beard.items)");
assert(combos.includes("pencilSoul"));
console.log("Verified sign-in and owner isolation, same-origin writes, one-time import, revision conflicts, cross-device merge, deletion, and beard options.");
const additions=runInNewContext(readFileSync("dist/inventory.js","utf8")+`
  ["stock-restaurant","stock-fasted","stock-cleaned-counters","stock-focus-arms","stock-focus-flexibility"]
    .map(id=>{const activity=stock.find(a=>a.id===id);return [activity.group,modern[activity.icon][0]];});
`);
assert.equal(JSON.stringify(additions),JSON.stringify([
 ["Personal","Restaurant cloche"],["Personal","Fasting hourglass"],["Home","Clean countertop and sponge"],
 ["Body focus","Flexed bicep"],["Body focus","Downward dog pose"]
]));
assert.equal(runInNewContext(readFileSync("dist/social.js","utf8")+"\nencounters.game"),"Online");
const inventorySource=readFileSync("dist/inventory.js","utf8");
const appSource=readFileSync("dist/app.js","utf8");
const helpers=runInNewContext(inventorySource+"\n"+appSource.slice(0,appSource.indexOf("try{"))+
 "\n({stock,normalizeJournal,calendarIncludes,isArchivedActivity})",{cleanAvatars:x=>x});
const originalLogs=[{activity:"stock-web-code"},{activity:"mood-happy"}];
const refreshed=helpers.normalizeJournal({
 activities:[
  {id:"stock-hand-dishes",name:"Wash dishes by hand",group:"Home"},
  {id:"stock-web-code",name:"Code websites",group:"Work"},
  {id:"contact-test",name:"Example name",group:"Social"}
 ],logs:originalLogs,avatars:{}
});
const lookup=id=>refreshed.activities.find(a=>a.id===id);
assert.equal(lookup("stock-hand-dishes").name,"Hand Wash Dishes");
assert.equal(lookup("stock-my-site").name,"Build Website");
assert.equal(lookup("contact-test").name,"Example name");
assert(!helpers.stock.some(a=>helpers.isArchivedActivity(a)));
assert(helpers.isArchivedActivity(lookup("stock-web-code")));
assert.equal(refreshed.logs,originalLogs);
assert(!helpers.calendarIncludes(lookup("stock-web-code"),"stock-web-code","daily","",""));
assert(!helpers.calendarIncludes(lookup("mood-happy"),"mood-happy","daily","",""));
assert(helpers.calendarIncludes(lookup("mood-happy"),"mood-happy","daily","Mood",""));
assert(helpers.calendarIncludes(lookup("mood-happy"),"mood-happy","daily","Mood","mood-happy"));
assert(helpers.calendarIncludes(lookup("stock-hand-dishes"),"stock-hand-dishes","daily","",""));
assert(helpers.calendarIncludes(lookup("contact-test"),"contact-test","social","Social",""));
console.log("Verified concise titles for saved activities and mood exclusion from the contribution calendar without deleting history.");
const {level,groups,catalog}=runInNewContext(inventorySource+"\n"+appSource.slice(0,appSource.indexOf("try{"))+
 "\n({level:contributionLevel,groups:contributionGroups,catalog:stock})",{cleanAvatars:x=>x});
assert.equal(groups.length,6);
const stockLabels=new Map(catalog.map(a=>[a.id,a]));
const full=groups.flatMap(group=>catalog.filter(a=>a.group===group).slice(0,2))
 .map(a=>({activity:a.id}));
assert.equal(level([],stockLabels),0);
assert.equal(level([{activity:"mood-happy"}],stockLabels),0);
assert.equal(level(full.slice(0,1),stockLabels),1);
assert.equal(level(full.slice(0,5),stockLabels),2);
assert.equal(level(full.slice(0,-1),stockLabels),3);
assert.equal(level(full,stockLabels),4);
assert.equal(level([...full.slice(0,-1),full[0],{activity:"mood-happy"}],stockLabels),3);
const onlyHome=catalog.filter(a=>a.group==="Home").map(a=>({activity:a.id}));
assert.equal(level(onlyHome,stockLabels),1);
console.log("Verified the brightest level requires two different activities in all six categories, without mood or repeated-entry credit.");

const dayKey="me:2026-12-07", otherKey="companion:2026-12-06";
const locked={...next,sceneOverrides:{[dayKey]:"reading"}};
const otherLock={...next,sceneOverrides:{[otherKey]:"oak"}};
const cross=apply(locked,[{changes:changes(next,otherLock)},{changes:{activities:[],logs:[],avatars:[]}}]);
assert.deepEqual(JSON.parse(JSON.stringify(cross.sceneOverrides)),{[dayKey]:"reading",[otherKey]:"oak"});
const cleared=apply(cross,[{changes:changes(locked,{...locked,sceneOverrides:{}})}]);
assert.deepEqual(JSON.parse(JSON.stringify(cleared.sceneOverrides)),{[otherKey]:"oak"});
assert.equal((await call("PUT","owner",{revision:3,journal:locked})).status,200);
assert.equal((await call("PUT","owner",{revision:4,journal:next})).status,200,"old tab can save without a scene field");
assert.equal((await (await call("GET","owner")).json()).journal.sceneOverrides[dayKey],"reading");
assert.equal((await call("PUT","owner",{revision:5,journal:{...next,sceneOverrides:[]}})).status,400);
assert.equal((await call("PUT","owner",{revision:5,journal:{...next,sceneOverrides:{}}})).status,200);
assert.deepEqual((await (await call("GET","owner")).json()).journal.sceneOverrides,{});
console.log("Verified scene locks sync by date and profile, old clients cannot wipe locks, and clearing a lock persists.");

const relationSource=appSource.slice(appSource.indexOf("function coupleKey("),appSource.indexOf("let couplesRenderStamp="));
const profileSource=appSource.slice(appSource.indexOf("function companionEnabled("),appSource.indexOf("function updateProfiles("));
const relationship=runInNewContext(relationSource+profileSource+`
 ({cleanCouples,coupleKey,companionEnabled})`,{isContact:a=>a.group==="Social"});
const friends=[{id:"contact-a",name:"Avery",group:"Social"},{id:"contact-b",name:"Blake",group:"Social"}];
const pairKey=relationship.coupleKey("contact-b","contact-a");
assert.equal(pairKey,"contact-a:contact-b");
assert.equal(relationship.coupleKey("contact-a","contact-a"),null);
assert.equal(JSON.stringify(relationship.cleanCouples({[pairKey]:true,"contact-a:missing":true},friends)),JSON.stringify({[pairKey]:true}));
assert.equal(relationship.companionEnabled({logs:[],avatars:{}}),false);
assert.equal(relationship.companionEnabled({logs:[{person:"companion"}],avatars:{}}),true);
assert.equal(relationship.companionEnabled({logs:[{person:"companion"}],avatars:{},profileOptions:{companion:false}}),false);
assert.equal(relationship.companionEnabled({logs:[],avatars:{},profileOptions:{companion:true}}),true);
const publicState={...next,activities:[...next.activities,...friends]};
const paired={...publicState,couples:{[pairKey]:true},profileOptions:{companion:false}};
const syncedPair=apply(publicState,[{changes:changes(publicState,paired)}]);
assert.equal(JSON.stringify(syncedPair.couples),JSON.stringify(paired.couples));
assert.equal(syncedPair.profileOptions.companion,false);
assert.equal((await call("PUT","owner",{revision:6,journal:paired})).status,200);
assert.equal((await call("PUT","owner",{revision:7,journal:publicState})).status,200);
const restoredPair=await (await call("GET","owner")).json();
assert.deepEqual(restoredPair.journal.couples,paired.couples);
assert.deepEqual(restoredPair.journal.profileOptions,paired.profileOptions);
assert.equal((await call("PUT","owner",{revision:8,journal:{...paired,couples:{"contact-a:missing":true}}})).status,400);
assert.equal((await call("PUT","owner",{revision:8,journal:{...paired,profileOptions:{companion:"false"}}})).status,400);
assert.equal((await call("PUT","owner",{revision:8,journal:{...paired,couples:{}}})).status,200);
assert.deepEqual((await (await call("GET","owner")).json()).journal.couples,{});
console.log("Verified single-profile defaults, legacy profiles, couple validation, and old-client sync preservation.");
