const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const cache=new Map();
function load(file){
 if(cache.has(file))return cache.get(file);
 if(file.endsWith('.json'))return JSON.parse(fs.readFileSync(file,'utf8'));
 const exports={};cache.set(file,exports);
 const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true,jsx:ts.JsxEmit.ReactJSX}}).outputText;
 const localRequire = (name) => {
  if(!name.startsWith('.')&&!name.startsWith('@/'))return require(name);
  let target=name.startsWith('@/')?path.join(root,'src',name.slice(2)):path.resolve(path.dirname(file),name);
  if(!path.extname(target))target+='.ts';return load(target);
 };
 new Function('exports', 'require', code)(exports, localRequire);
 return exports;
}
const moduleTS=(file)=>load(path.join(root,file));
module.exports = moduleTS;
