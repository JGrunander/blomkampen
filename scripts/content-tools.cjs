const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const root=path.resolve(__dirname,'..');
function loadTS(file){const exports={};const code=ts.transpileModule(fs.readFileSync(path.join(root,file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;vm.runInNewContext(code,{exports,Intl},{timeout:5000});return exports;}
const validation=loadTS('src/content/validation.ts');
function readBank(){return JSON.parse(fs.readFileSync(path.join(root,'src/content/catalog.json'),'utf8'));}
function assertValid(bank){const r=validation.validatePackage(bank);if(!r.valid)throw Error(r.issues.slice(0,30).map(i=>`${i.entryId??''}: ${i.field}: ${i.message}`).join('\n'));}
module.exports={root,loadTS,readBank,assertValid,validation};
