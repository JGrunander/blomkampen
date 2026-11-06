const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const root=path.resolve(__dirname,'..');
function loadTS(file){const exports={};const code=ts.transpileModule(fs.readFileSync(path.join(root,file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;vm.runInNewContext(code,{exports,Intl},{timeout:5000});return exports;}
const validation=loadTS('src/content/validation.ts');
const shards=require('./catalog-shards.cjs');const readBank=shards.readBank;
function readReviewedBank(){
 const raw=readBank();
 const {applyGrammarReview}=loadTS('src/content/grammarReview.ts');
 const review=JSON.parse(fs.readFileSync(path.join(root,'src/content/reviews/grammar-foundation.json'),'utf8'));
 const finnishContinuation=JSON.parse(fs.readFileSync(path.join(root,'src/content/reviews/finnish-continuation-2026-11-06.json'),'utf8'));
 const finnishContinuation02=JSON.parse(fs.readFileSync(path.join(root,'src/content/reviews/finnish-continuation-02-2026-11-06.json'),'utf8'));
 const finnishContinuation03=JSON.parse(fs.readFileSync(path.join(root,'src/content/reviews/finnish-continuation-03-2026-11-06.json'),'utf8'));
 const finnishContinuation04=JSON.parse(fs.readFileSync(path.join(root,'src/content/reviews/finnish-continuation-04-2026-11-06.json'),'utf8'));
 return applyGrammarReview(applyGrammarReview(applyGrammarReview(applyGrammarReview(applyGrammarReview(raw,review),finnishContinuation),finnishContinuation02),finnishContinuation03),finnishContinuation04);
}
function assertValid(bank){const r=validation.validatePackage(bank);if(!r.valid)throw Error(r.issues.slice(0,30).map(i=>`${i.entryId??''}: ${i.field}: ${i.message}`).join('\n'));}
module.exports={root,loadTS,readBank,readReviewedBank,writeBank:shards.writeBank,assertValid,validation};

