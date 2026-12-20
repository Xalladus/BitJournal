import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import {generate} from './generate.mjs';
const here=dirname(fileURLToPath(import.meta.url));
const dist=resolve(process.env.BIT_JOURNAL_DIST||resolve(here,'../dist'));
const backup=JSON.parse(readFileSync(resolve(here,'fictional-year.json'),'utf8'));
const manifest=JSON.parse(readFileSync(resolve(here,'manifest.json'),'utf8'));
test('fixture is deterministic, fictional, one year, and clean of live identifiers',()=>{
 assert.deepEqual(JSON.parse(JSON.stringify(generate(dist).backup)),backup);
 assert.equal(manifest.days,365);assert.deepEqual(manifest.dateRange,['2025-01-01','2025-12-31']);
 assert.equal(manifest.fictional,true);assert.equal(backup.logs.length,3052);
 assert.equal(new Set(backup.logs.map(l=>l.id)).size,backup.logs.length);
 assert.deepEqual([...new Set(backup.logs.map(l=>l.person))].sort(),['companion','me']);
 assert.equal(backup.activities.filter(a=>a.group==='Social').length,6);
 assert(backup.activities.filter(a=>a.group==='Social').every(a=>a.name.endsWith('(Demo)')));
 assert(!JSON.stringify(backup).match(/appgprj_|libfile_|@/i));
});
test('importer accepts every record, preserves portraits and scenes, and is idempotent',async()=>{
 const source=readFileSync(resolve(dist,'app.js'),'utf8');
 const importer=source.split('$("backup-file").onchange=async e=>{')[1]?.split('\n};\nupdateProfiles();')[0];
 assert(importer,'Current application import handler found');
 // Run the actual importer body, with UI/persistence replaced by an isolated in-memory journal.
 const inventory=readFileSync(resolve(dist,'inventory.js'),'utf8'),social=readFileSync(resolve(dist,'social.js'),'utf8'),scenes=readFileSync(resolve(dist,'daily-scenes.js'),'utf8');
 const normalize=source.slice(source.indexOf('function normalizeJournal('),source.indexOf('\ntry{\n const raw='));
 const couples=source.slice(source.indexOf('function coupleKey('),source.indexOf('let couplesRenderStamp='));
 const sandbox=vm.createContext({backup:JSON.parse(JSON.stringify(backup)),assert});
 vm.runInContext(inventory+'\n'+social+'\n'+scenes+`\n
 const fmt=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const parse=s=>new Date(Number(s.slice(0,4)),Number(s.slice(5,7))-1,Number(s.slice(8,10)),12);
 const validDate=s=>typeof s==='string'&&/^\\d{4}-\\d{2}-\\d{2}$/.test(s)&&fmt(parse(s))===s;
 const isContact=a=>!!a&&(a.group==='Social'||String(a.id).startsWith('contact-')||(a.portrait!==null&&typeof a.portrait==='object'));
 const personOf=l=>l.person==='companion'?'companion':'me';
 const activityTitle=s=>s;
 let data={activities:stock,logs:[],avatars:{},sceneOverrides:{}};
 let messages=[];
 const persist=(next,msg)=>{data=next;messages.push(msg)};
 const notice=msg=>messages.push(msg),updateProfiles=()=>{},updateChoices=()=>{};
 `+normalize+couples+`\n globalThis.runImport=async()=>{const e={target:{files:[{size:1000000,text:async()=>JSON.stringify(backup)}],value:'fixture'}};${importer}};
 globalThis.getResult=()=>({data,messages});`,sandbox);
 await sandbox.runImport();let {data,messages}=sandbox.getResult();
 assert(!messages.some(s=>s.includes('Couldn’t import')),messages.join('; '));
 assert.equal(data.logs.length,backup.logs.length);
 assert.equal(data.activities.length,backup.activities.length);
 assert.equal(JSON.stringify(data.sceneOverrides),JSON.stringify(backup.sceneOverrides));
 assert.equal(JSON.stringify(data.avatars),JSON.stringify(backup.avatars));
 await sandbox.runImport();assert.equal(sandbox.getResult().data.logs.length,backup.logs.length);
});
test('manifest scenes cover all 12 supported banner choices',()=>{
 assert.equal(Object.keys(manifest.sceneExamples).length,12);
 assert(Object.values(manifest.sceneExamples).every(Boolean));
 assert.equal(manifest.scenes.length,730);
 assert.equal(manifest.scenes.filter(s=>s.manual).length,1);
});
