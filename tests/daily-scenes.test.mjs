import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const images=[];
const sandbox=vm.createContext({Image:class {constructor(){images.push(this)}}});
const {chooseDailyScene,dailyScenes,updateDailyBanner,resolveDailyScene,cleanSceneOverrides,stock}=vm.runInContext(
 ["inventory.js","daily-scenes.js"].map(file=>readFileSync("dist/"+file,"utf8")).join("\n")+
 "\n;({chooseDailyScene,dailyScenes,updateDailyBanner,resolveDailyScene,cleanSceneOverrides,stock})",sandbox);
const labels=new Map(stock.map(a=>[a.id,a]));
labels.set("contact-1",{id:"contact-1",group:"Social",name:"Friend"});
labels.set("contact-2",{id:"contact-2",group:"Social",name:"Other friend"});
labels.set("stock-web-code",{id:"stock-web-code",group:"Work",name:"Code Websites"});
labels.set("custom-board",{id:"custom-board",group:"Personal",name:"Board Games"});
const opts={isContact:a=>a.group==="Social",isArchivedActivity:a=>a.id==="stock-web-code",groupOf:a=>a.group};
const pick=(...items)=>chooseDailyScene(items.map(i=>typeof i==="string"?{activity:i}:i),labels,opts).id;
test("specific activity signals cover all 11 variants; unclassified days use the oak",()=>{
 const pairs=[["custom-board","feast"],["stock-my-site","craft"],["stock-live","market"],["stock-games","game"],
 ["stock-grocery","town"],["stock-dance","dance"],["stock-hike","walk"],["stock-restaurant","dinner"],
 ["stock-cleaned-counters","house"],["stock-lift","training"],["stock-reading","reading"]];
 for(const [id,scene] of pairs)assert.equal(pick(id),scene);
 assert.equal(pick(),"oak");
 assert.equal(pick("mood-happy","stock-floss","stock-web-code","stock-bills"),"oak");
});
test("stronger themes win, without duplicate weight or dependence on recording order",()=>{
 assert.equal(pick("stock-restaurant","stock-cleaned-counters","stock-games"),"dinner");
 assert.equal(pick("stock-cleaned-counters","stock-made-bed","starter-1","stock-restaurant"),"house");
 assert.equal(pick("stock-games","stock-games","stock-games","stock-dance"),"dance");
 assert.equal(pick("stock-cleaned-counters","stock-restaurant","stock-games"),"dinner");
 assert.equal(pick("stock-hike","stock-lift"),pick("stock-lift","stock-hike"));
});
test("online and phone do not imply Video Games, and a single contact is not a party",()=>{
 assert.equal(pick({activity:"contact-1",mode:"game"},{activity:"contact-2",mode:"phone"}),"oak");
 assert.equal(pick({activity:"contact-1",mode:"person"}),"oak");
 assert.equal(pick({activity:"contact-1",mode:"person"},{activity:"contact-1",mode:"person"}),"oak");
 assert.equal(pick({activity:"contact-1",mode:"person"},{activity:"contact-2",mode:"person"}),"feast");
});
test("older image loads cannot override a newer scene and missing images fall back",()=>{
 const art={src:dailyScenes.oak.src,style:{setProperty(){}}};
 const banner={querySelector:()=>art,dataset:{scene:"oak"}};
 updateDailyBanner(banner,dailyScenes.game);
 updateDailyBanner(banner,dailyScenes.training);
 images[1].onload();images[0].onload();
 assert.equal(art.src,dailyScenes.training.src);
 updateDailyBanner(banner,dailyScenes.reading);
 images[2].onerror();
 assert.equal(art.src,dailyScenes.oak.src);
 updateDailyBanner(banner,dailyScenes.game);
 updateDailyBanner(banner,dailyScenes.oak);
 images[3].onload();
 assert.equal(art.src,dailyScenes.oak.src);
});
test("every scene points to a packaged WebP",()=>{
 for(const scene of Object.values(dailyScenes)){
  const bytes=readFileSync("dist"+scene.src);
  assert.equal(bytes.toString("ascii",8,12),"WEBP",scene.id);
 }
});

test("a valid manual scene never calls scoring, even when activities are changed",()=>{
 const raw={"me:2026-12-07":"oak","companion:2026-12-07":"market","me:2026-12-06":"unknown","other:2026-12-07":"training"};
 const overrides=cleanSceneOverrides(raw,date=>date==="2026-12-07");
 const fail=()=>{throw Error("Auto selection ran for a locked day")};
 assert.equal(resolveDailyScene(overrides,"2026-12-07","me",fail).id,"oak");
 assert.equal(resolveDailyScene(overrides,"2026-12-07","companion",fail).id,"market");
 assert.equal(resolveDailyScene(overrides,"2026-12-06","me",()=>dailyScenes.training).id,"training");
 delete overrides["me:2026-12-07"];
 assert.equal(resolveDailyScene(overrides,"2026-12-07","me",()=>dailyScenes.reading).id,"reading");
});
