// Stores the editable word catalog as committed shards under src/content/catalog/
// (each well below the 10 MB repository file limit).
//   node scripts/catalog-shards.cjs split     catalog.json -> shards (then removes catalog.json)
//   node scripts/catalog-shards.cjs assemble  shards -> src/content/catalog.json (ignored working copy for legacy scripts)
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const dir=path.join(root,'src/content/catalog');
const whole=path.join(root,'src/content/catalog.json');
const PER_SHARD=1000;
function readShards(){
 const meta=JSON.parse(fs.readFileSync(path.join(dir,'meta.json'),'utf8'));
 const entries=meta.entryShards.flatMap(f=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8')));
 const {entryShards,...rest}=meta;
 const bank={};for(const k of meta.keyOrder)bank[k]=k==='entries'?entries:rest[k];
 delete bank.keyOrder;return bank;
}
function writeShards(bank){
 fs.mkdirSync(dir,{recursive:true});
 for(const f of fs.readdirSync(dir))if(/^entries-\d+\.json$/.test(f))fs.rmSync(path.join(dir,f));
 const entryShards=[];
 for(let i=0;i*PER_SHARD<bank.entries.length;i++){const f=`entries-${String(i).padStart(2,'0')}.json`;entryShards.push(f);
  fs.writeFileSync(path.join(dir,f),JSON.stringify(bank.entries.slice(i*PER_SHARD,(i+1)*PER_SHARD),null,1)+'\n');}
 const {entries,...rest}=bank;
 fs.writeFileSync(path.join(dir,'meta.json'),JSON.stringify({...rest,keyOrder:Object.keys(bank),entryShards},null,1)+'\n');
}
function readBank(){return fs.existsSync(whole)?JSON.parse(fs.readFileSync(whole,'utf8')):readShards();}
function writeBank(bank){writeShards(bank);if(fs.existsSync(whole))fs.rmSync(whole);}
module.exports={readShards,writeShards,readBank,writeBank};
if(require.main===module){
 const cmd=process.argv[2];
 if(cmd==='split'){const bank=JSON.parse(fs.readFileSync(whole,'utf8'));writeShards(bank);
  const back=readShards();if(JSON.stringify(back)!==JSON.stringify(bank))throw Error('Shard round-trip mismatch');
  fs.rmSync(whole);console.log(`Split ${bank.entries.length} entries (revision ${bank.revision}) losslessly.`);}
 else if(cmd==='assemble'){fs.writeFileSync(whole,JSON.stringify(readShards(),null,2)+'\n');console.log('Wrote working copy src/content/catalog.json (git-ignored). Run split after editing.');}
 else{console.error('Usage: split|assemble');process.exit(1);}
}
