// Validate and stage a ChatGPT content package without calling Lovable AI.
const fs=require('node:fs'),path=require('node:path');
const {root,readBank,assertValid}=require('./content-tools.cjs');
const file=process.argv[2];if(!file)throw Error('Usage: npm run content:import -- path/to/package.json [--apply]');
const incoming=JSON.parse(fs.readFileSync(path.resolve(file),'utf8'));assertValid(incoming);const bank=readBank();
if(incoming.baseRevision!==undefined&&incoming.baseRevision!==(bank.revision??1))throw Error('Exporten bygger på en annan katalogversion. Jämför och för över valda ändringar i kontrollpanelen först.');
const replacements=new Map(incoming.entries.map(e=>[e.entryId,{...e,reviewStatus:'draft'}]));
const categories=new Map([...bank.categories,...incoming.categories].map(c=>[c.id,c]));
const merged={...bank,revision:(bank.revision??1)+1,categories:[...categories.values()],entries:[...bank.entries.map(e=>replacements.get(e.entryId)??e),...incoming.entries.filter(e=>!bank.entries.some(b=>b.entryId===e.entryId)).map(e=>replacements.get(e.entryId))]};assertValid(merged);
console.log(`${incoming.entries.length} imported entries; ${incoming.entries.filter(e=>bank.entries.some(b=>b.entryId===e.entryId)).length} updates; all imported entries become drafts.`);
if(process.argv.includes('--apply')){fs.writeFileSync(path.join(root,'src/content/catalog.json'),JSON.stringify(merged,null,2)+'\n');console.log('Written to src/content/catalog.json. Review, approve and test before publishing.');}else console.log('Dry run only. Pass --apply to stage the import.');
