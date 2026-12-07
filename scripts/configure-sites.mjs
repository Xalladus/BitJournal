// Run only AFTER creating a new private ChatGPT Site. This does not deploy it.
import {mkdir,writeFile} from 'node:fs/promises';
const id=process.argv[2];
if(!/^appgprj_[a-zA-Z0-9]+$/.test(id||''))throw new Error('Usage: node scripts/configure-sites.mjs NEW_PRIVATE_SITE_PROJECT_ID');
await mkdir('.openai',{recursive:true});
await writeFile('.openai/hosting.json',JSON.stringify({project_id:id,d1:'DB'},null,2)+'\n');
await writeFile('dist/config.js','// Private ChatGPT Sites deployment; platform sign-in is required.\nwindow.BIT_JOURNAL_SYNC = true;\n');
console.log('Configured this checkout for your fresh private Site. Apply the SQL migration and use the supported Sites workflow to build and deploy.');
