import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(`${dir}/${e.name}`):[`${dir}/${e.name}`]);
test('release source has no baked-in Site, Library, or database identity',()=>{
 for(const file of ['dist','worker','drizzle','scripts','tests'].flatMap(walk)){
  if(file.includes('/server/')||! /\.(m?js|html|css|json|sql|py|webmanifest)$/.test(file)||file===import.meta.filename.replace(process.cwd()+'/', ''))continue;
  const text=readFileSync(file,'utf8');
  assert.doesNotMatch(text,/appg(?:prj|dep|ver)_[a-z0-9]{20,}|libfile_[a-z0-9]{20,}|https?:\/\/[^\s/"\x27]+\.chatgpt\.site/,'Unexpected private reference in '+file);
 }
});
test('public download starts local-only without network sync',()=>{
 assert.match(readFileSync('dist/config.js','utf8'),/BIT_JOURNAL_SYNC = false/);
 assert.match(readFileSync('dist/app.js','utf8'),/window\.BIT_JOURNAL_SYNC===true\?createJournalSync/);
});
