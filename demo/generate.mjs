/** Entirely fictional, deterministic demonstration data. Never reads journal storage. */
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
const here=dirname(fileURLToPath(import.meta.url));
export function loadModel(dist){
 return vm.runInNewContext(['inventory.js','social.js','daily-scenes.js'].map(f=>readFileSync(resolve(dist,f),'utf8')).join('\n')+'\n;({stock,cleanPortrait,cleanAvatars,cleanSceneOverrides,chooseDailyScene,dailyScenes,groupOf})');
}
export function generate(dist,year=2025){
 if(new Date(Date.UTC(year+1,0,1))-new Date(Date.UTC(year,0,1))!==365*86400000)throw Error('Choose a non-leap year: this demo is exactly 365 days.');
 const m=loadModel(dist);let state=7312025;const rnd=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 const contacts=['Rowan','Mira','Kai','Sage','Alex','Robin'].map((name,i)=>({id:'contact-demo-'+i,name:name+' (Demo)',group:'Social',portrait:m.cleanPortrait({shape:['round','oval','square','heart'][i%4],skin:['sand','honey','bronze','deep','peach','umber'][i],hair:['curls','bob','fade','bun','bald','locs'][i],shirt:['hoodie','plaid','jacket','blouse','stripes','sweater'][i],shirtColor:['teal','navy','rust','ochre','moss','plum'][i]})}));
 const activities=JSON.parse(JSON.stringify([...m.stock,...contacts]));
 const avatars={me:m.cleanPortrait({shape:'square',skin:'deep',hair:'fade',beard:'boxed',shirt:'jacket',shirtColor:'navy',glasses:'round',frameColor:'gold'}),companion:m.cleanPortrait({shape:'oval',skin:'honey',hair:'curls',shirt:'hoodie',shirtColor:'moss',hat:'beanie',hatColor:'rust'})};
 const logs=[],sceneOverrides={},days=[];
 const add=(day,person,activity,mode)=>{if(!logs.some(l=>l.day===day&&l.person===person&&l.activity===activity&&l.mode===mode))logs.push({id:`demo-${day}-${person}-${activity}${mode?'-'+mode:''}`,activity,day,person,...(mode?{mode}:{})});};
 const themes=[['stock-my-site','stock-servers'],['stock-live','stock-trade-code'],['stock-lift','stock-focus-arms','stock-focus-chest'],['stock-reading'],['stock-games'],['stock-grocery','stock-gas'],['stock-cleaned-counters','stock-made-bed','starter-1'],['stock-hike'],['stock-restaurant'],['stock-dance'],['stock-run','stock-focus-endurance'],['stock-yoga','stock-focus-flexibility'],['starter-3','stock-focus-mobility']];
 for(let n=0;n<365;n++){
  const date=new Date(Date.UTC(year,0,n+1)),day=date.toISOString().slice(0,10);days.push(day);
  for(const [i,person] of ['me','companion'].entries()){
   // Entirely blank days plus individual gaps demonstrate realistic imperfect logging.
   if(n%47===0||rnd()<.13)continue;
   if(rnd()<.86)add(day,person,'stock-floss');if(rnd()<.7)add(day,person,'stock-made-bed');
   for(const a of themes[(n+i*5)%themes.length])if(rnd()<.92)add(day,person,a);
   if(rnd()<.35)add(day,person,'starter-2');if(n%7===i)add(day,person,'stock-trash');
   if(n%27===i)add(day,person,'stock-haircut');if(n%31===i)add(day,person,'stock-bills');
   if(rnd()<.8)add(day,person,'mood-'+['happy','productive','tired','jovial','melancholy','sad','mad'][Math.floor(rnd()*7)]);
   if(rnd()<.32)add(day,person,contacts[Math.floor(rnd()*contacts.length)].id,['person','phone','game'][Math.floor(rnd()*3)]);
   if(n%29===i){add(day,person,contacts[0].id,'person');add(day,person,contacts[1].id,'person');}
  }
 }
 // Deliberate screenshot fixtures: full contribution, quiet default, and manual override.
 const showcase=`${year}-11-16`;
 for(const group of ['Home','Work','Movement','Body focus','Errands','Personal'])for(const a of activities.filter(a=>a.group===group).slice(0,2))add(showcase,'me',a.id);
 add(`${year}-11-17`,'me','mood-happy');
 sceneOverrides[`me:${year}-11-18`]='dance';
 const backup={version:1,activities,logs,avatars,sceneOverrides};
 const labels=new Map(activities.map(a=>[a.id,a]));const opts={isContact:a=>a.group==='Social',isArchivedActivity:()=>false,groupOf:m.groupOf};
 const scenes=days.flatMap(day=>['me','companion'].map(person=>({day,person,scene:sceneOverrides[person+':'+day]||m.chooseDailyScene(logs.filter(l=>l.day===day&&l.person===person),labels,opts).id,manual:Boolean(sceneOverrides[person+':'+day])})));
 const sceneExamples=Object.fromEntries(Object.keys(m.dailyScenes).map(id=>[id,scenes.find(s=>s.scene===id)]));
 return {backup,manifest:{fictional:true,seed:7312025,year,days:365,dateRange:[days[0],days.at(-1)],profiles:{me:'Player One (Demo)',companion:'Player Two (Demo)'},notes:'Legacy profile keys are retained for importer compatibility. These are invented people, not the owner or any real household member.',entries:logs.length,activeDates:new Set(logs.map(l=>l.day)).size,contacts:contacts.length,activities:activities.length,profileEntries:Object.fromEntries(['me','companion'].map(p=>[p,logs.filter(l=>l.person===p).length])),sceneExamples,scenes}};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const dist=resolve(process.argv[2]||resolve(here,'../dist')),year=Number(process.argv[3]||2025);
 const {backup,manifest}=generate(dist,year);mkdirSync(here,{recursive:true});
 writeFileSync(resolve(here,'fictional-year.json'),JSON.stringify(backup,null,2)+'\n');
 writeFileSync(resolve(here,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 console.log(JSON.stringify({year,days:365,entries:manifest.entries,activeDates:manifest.activeDates,contacts:manifest.contacts,activities:manifest.activities}));
}
