"use strict";
/* Scores reflect how specifically a scene fits the logged activity.
   Small clusters of related activities can outweigh a one-off. */
const dailyScenes=Object.freeze(Object.fromEntries([
 ["oak","Sunny Oak","sunny-oak-header.webp","A sunny oak overlooking a distant castle.",60],
 ["feast","Feast & Game Night","day-feast.webp","Friends play tabletop games around a candlelit feast.",68],
 ["craft","Candlelight & Craft","day-craft.webp","An artisan works on an enchanted slate by candlelight.",77],
 ["market","Market by Candlelight","day-market.webp","A trader studies a chart beside his abacus and coins.",74],
 ["game","Side Quest After Dark","day-game.webp","A player controls a game on an enchanted slate through a violet tether.",72],
 ["town","A Day in Town","day-town.webp","A traveler walks through a sunlit town market.",65],
 ["dance","Aurora Grove","day-dance.webp","Friends dance in a forest under the northern lights.",61],
 ["walk","A Quiet Walk","day-walk.webp","A lone traveler walks away along a sunny forest path.",67],
 ["dinner","Dinner at the Marble Table","day-dinner.webp","Four friends dine at an upscale carved marble table.",63],
 ["house","Putting the House in Order","day-house.webp","An apron-clad man wipes the counter while fresh sheets dry outdoors.",75],
 ["training","Training at Dawn","day-training.webp","A man lifts iron weights in a courtyard at sunrise.",66],
 ["reading","A Chapter by the Window","day-reading.webp","A man reads in an armchair by a rain-streaked window.",60]
].map(([id,title,file,alt,focus])=>[id,Object.freeze({id,title,src:"/icons/"+file,alt,focus})])));

const sceneSignals=[
 ["dinner",7,["stock-restaurant"],["restaurant","dined out","dinner out"]],
 ["dance",7,["stock-dance"],["dance","dancing"]],
 ["feast",7,[],["game night","board games","tabletop games","dinner party"]],
 ["market",7,["stock-live"],["trade live","live trading"]],
 ["market",5,["stock-trade-code"],["trading code","coding for trading"]],
 ["craft",6,["stock-my-site","stock-servers"],["build website","building my website","organize servers"]],
 ["game",6,["stock-games"],["video games","play video games"]],
 ["walk",6,["stock-hike"],["walk","walking","hike","hiking","nature walk"]],
 ["training",6,["stock-lift","starter-3"],["lift weights","weight lifting","workout","hiit"]],
 ["training",4,["stock-run","stock-swim","stock-yoga"],["run","swim","yoga"]],
 ["reading",6,["stock-reading"],["read for fun","reading for fun"]],
 ["town",5,["stock-costco","stock-grocery"],["costco run","groceries","grocery shopping"]],
 ["town",2,["stock-gas","stock-haircut","stock-bills","starter-0"],["gas","haircut","pay bills","oil change"]]
];
const sceneTieOrder=["dinner","dance","feast","market","training","walk","craft","game","reading","house","town"];
const sceneMatchName=value=>String(value||"").toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu," ").trim();

function chooseDailyScene(entries,labels,{isContact,isArchivedActivity,groupOf}){
 const groups=new Map(), seen=new Set(), inPerson=new Set();
 const add=(id,score)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push(score)};
 for(const entry of entries){
  const a=labels.get(entry.activity);
  if(!a||isArchivedActivity(a))continue;
  if(isContact(a)){
   // Online and phone do not imply gaming, a meal, or a party.
   if(entry.mode==="person")inPerson.add(a.id);
   continue;
  }
  const group=groupOf(a);
  if(group==="Mood"||seen.has(a.id))continue;
  seen.add(a.id);
  const name=sceneMatchName(a.name);
  const signal=sceneSignals.find(([, ,ids])=>ids.includes(a.id))||
   sceneSignals.find(([, , ,names])=>names.includes(name));
  if(signal)add(signal[0],signal[1]);
  else if(group==="Home")add("house",5);
 }
 if(inPerson.size>=2)add("feast",6);
 else if(inPerson.size===1)add("feast",3);
 const ranked=sceneTieOrder.flatMap(id=>{
  const scores=groups.get(id);
  if(!scores?.length)return [];
  const best=Math.max(...scores);
  return [{id,score:best+Math.min(4,(scores.length-1)*2),best}];
 }).sort((a,b)=>b.score-a.score||b.best-a.best);
 return dailyScenes[ranked[0]?.score>=4?ranked[0].id:"oak"];
}

function sceneOverrideKey(day,profile){return profile+":"+day}
function cleanSceneOverrides(value,validDay){
 if(!value||typeof value!=="object"||Array.isArray(value))return {};
 return Object.fromEntries(Object.entries(value).filter(([key,id])=>{
  const [profile,day,extra]=key.split(":");
  return extra===undefined&&(profile==="me"||profile==="companion")&&validDay(day)&&
   typeof id==="string"&&Object.hasOwn(dailyScenes,id);
 }));
}
function resolveDailyScene(overrides,day,profile,automatic){
 const id=overrides?.[sceneOverrideKey(day,profile)];
 return typeof id==="string"&&Object.hasOwn(dailyScenes,id)?dailyScenes[id]:automatic();
}

let bannerRequest=0;
function updateDailyBanner(banner,scene){
 if(banner.dataset.requestedScene===scene.id)return;
 banner.dataset.requestedScene=scene.id;
 const ticket=++bannerRequest;
 const art=banner.querySelector(".journal-banner-art");
 const apply=next=>{
  art.src=next.src;
  art.alt=next.alt;
  art.style.setProperty("--scene-focus",next.focus+"%");
  banner.dataset.scene=next.id;
 };
 if(banner.dataset.scene===scene.id)return;
 if(scene.id==="oak"){apply(scene);return}
 const preload=new Image();
 preload.onload=()=>{if(ticket===bannerRequest)apply(scene)};
 preload.onerror=()=>{if(ticket===bannerRequest){apply(dailyScenes.oak);delete banner.dataset.requestedScene}};
 preload.src=scene.src;
}
