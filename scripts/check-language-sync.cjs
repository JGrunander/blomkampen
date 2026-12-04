// Repeatable content/runtime checks; this does not certify full linguistic review.
const {spawnSync}=require('node:child_process');
const path=require('node:path');
for(const file of ['build-content.cjs','check-subject-vocabulary.cjs','check-school-sync.cjs','check-food-sync.cjs','check-animal-sync.cjs','check-language-practice.cjs','check-topic-sync.cjs','check-grammar-selection.cjs','check-french.cjs','check-french-render.cjs']){
 const result=spawnSync(process.execPath,[path.join(__dirname,file)],{stdio:'inherit'});
 if(result.status!==0)process.exit(result.status??1);
}
