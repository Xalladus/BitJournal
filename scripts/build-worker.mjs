import { mkdir,readFile,readdir,writeFile } from 'node:fs/promises';
const files=await readdir('dist/icons');
const assets=['config.js','index.html','app.js','inventory.js','sprites.js','social.js','calendar-detail.js','journal-sync.js','daily-scenes.js','inventory.css','manifest.webmanifest',...files.filter(f=>/^[\w.-]+\.(png|svg|webp)$/.test(f)).map(f=>'icons/'+f)];
const mime={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',webmanifest:'application/manifest+json',png:'image/png',svg:'image/svg+xml',webp:'image/webp'};
const packed=Object.fromEntries(await Promise.all(assets.map(async f=>['/'+f,[mime[f.split('.').at(-1)],(await readFile('dist/'+f)).toString('base64')]])));
await mkdir('dist/server',{recursive:true});
await writeFile('dist/server/index.js',(await readFile('worker/index.mjs','utf8'))+'\nexport default createWorker('+JSON.stringify(packed)+');\n');
