// Test-only reconstruction of #397's three pinned fixture banks. Never run on a normal checkout.
const {execFileSync}=require("node:child_process");
const {readFileSync,writeFileSync,mkdirSync,copyFileSync}=require("node:fs");
const {resolve,join}=require("node:path");
const git=(...args)=>execFileSync("git",args,{encoding:"utf8"}).trim();
if(resolve(git("rev-parse","--git-dir"))===resolve(git("rev-parse","--git-common-dir")))throw Error("Disposable linked worktree required");
const root=git("rev-parse","--show-toplevel");
const rows=[
 ["sv-rhyme","sv-rhyme-private-playtest-20261127.json","sv-rim-prov-20261127","Rim – provspel","d564de968974e0e5798465e40fa10a6f7ba687c8","d146fb17775467c8b5339e64cb2602a0bf956f07",41],
 ["sv-ending","sv-ending-playtest-20261127.json","sv-sista-ljud-prov-20261127","Sista ljudet – provspel","1b84394badeeb655239f713e703c8e97cc9b5064","b17510afb0e89a6e588b452c68af26b53434e3bd",98],
 ["sv-oddOnset","sv-oddOnset-playtest-20261127.json","sv-forsta-ljud-prov-20261127","Avvikande första ljud – provspel","812f50efaf9fdf6d0c5c40191c36280242a7842b","3c76c7680627e2beb8d5249fa5598bec3d1184c7",97]
];
const dir=join(root,"src/content/soundPlay/approved-banks");mkdirSync(dir,{recursive:true});
const ids=new Set();
for(const [prefix,file,id,label,sourceSha,probeSha,count] of rows){
 const source=join(root,"src/content/soundPlay/pending-review",prefix+"-registry-prep-20261126.json");
 if(git("hash-object",source)!==sourceSha)throw Error("Source blob mismatch: "+prefix);
 const {tasks,...rest}=JSON.parse(readFileSync(source,"utf8"));
 if(rest.status!=="pending-review"||tasks.length!==count)throw Error("Wrong pending bank: "+prefix);
 for(const task of tasks){if(ids.has(task.id))throw Error("Duplicate probe ID");ids.add(task.id)}
 const target=join(dir,file);
 writeFileSync(target,JSON.stringify({...rest,status:"approved",category:{id,label},tasks},null,2)+"\n",{flag:"wx"});
 if(git("hash-object",target)!==probeSha)throw Error("Original #397 fixture blob mismatch: "+prefix);
}
if(ids.size!==236)throw Error("Expected 236 distinct probe IDs");
copyFileSync(join(root,"qa/sound-play/397/soundCategoryActivation.test.tsx.txt"),join(root,"src/test/soundCategoryActivation.test.tsx"));
copyFileSync(join(root,"qa/sound-play/397/soundBankPlaytest.spec.ts.txt"),join(root,"e2e/soundBankPlaytest.spec.ts"));
console.log("236 existing #397 IDs reconstructed byte-identically, only in linked test worktree.");
