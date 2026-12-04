// Server-render the real keyboard/display; motion and browser effects are inert.
// This verifies rendered letters/separators, not browser layout or pointer behavior.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript'),assert=require('node:assert/strict');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const root=path.resolve(__dirname,'..');
function loader(layout){
 const cache=new Map();
 function load(file){
  if(cache.has(file))return cache.get(file);
  if(file.endsWith('.json'))return JSON.parse(fs.readFileSync(file,'utf8'));
  const exports={};cache.set(file,exports);
  const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true,jsx:ts.JsxEmit.ReactJSX}}).outputText;
  vm.runInNewContext(code,{exports,Intl,require:(name)=>{
   if(name.endsWith('.css'))return {};
   if(name==='react')return {...React,useState:(initial)=>[initial==='alphabetical'?layout:initial,()=>{}],useLayoutEffect:()=>{},useRef:()=>({current:null})};
   if(name==='framer-motion')return {motion:new Proxy({},{get:(_,tag)=>(props)=>{const clean={...props};for(const k of ['initial','animate','transition','whileTap','whileHover'])delete clean[k];return React.createElement(tag,clean);}})};
   if(name==='./CharacterInput')return {__esModule:true,default:()=>null};
   if(!name.startsWith('.')&&!name.startsWith('@/'))return require(name);
   let target=name.startsWith('@/')?path.join(root,'src',name.slice(2)):path.resolve(path.dirname(file),name);
   if(!path.extname(target))target+=fs.existsSync(target+'.ts')?'.ts':'.tsx';return load(target);
  }},{timeout:5000});return exports;
 }
 return load;
}
for(const layout of ['alphabetical','qwerty']){
 const load=loader(layout),Keyboard=load(path.join(root,'src/components/Keyboard.tsx')).default;
 const html=renderToStaticMarkup(React.createElement(Keyboard,{language:'fr',guessedLetters:new Set(),correctLetters:new Set(),onGuess:()=>{},disabled:false,letterSize:3,rowCount:4,onRowCountChange:()=>{},userSetRowCount:true}));
 const labels=Array.from(html.matchAll(/<button\b[^>]*aria-label="([^"]+)"/g),m=>m[1]);
 const letters=labels.filter(label=>Array.from(label).length===1);
 const alphabet=Array.from(load(path.join(root,'src/utils/gameLanguageRules.ts')).alphabetFor('fr'));
 const alternatives=labels.filter(label=>label.includes(' · ')).flatMap(label=>Array.from(label.split(' · ')[1]));
 const reachable=new Set([...letters,...alternatives]);
 if(layout==='alphabetical')assert.equal(letters.length,alphabet.length);
 assert.deepEqual(reachable,new Set(alphabet));
 if(layout==='qwerty')assert.equal(letters.slice(0,10).join(''),'AZERTYUIOP');
 assert.ok(html.includes('Clavier'));
 const Display=load(path.join(root,'src/components/WordDisplay.tsx')).default;
 const hidden=renderToStaticMarkup(React.createElement(Display,{word:"L'ŒIL",guessedLetters:new Set(),gameOver:false}));
 assert.ok(hidden.includes('&#x27;')||hidden.includes('&#39;'));assert.ok(!hidden.includes('>Œ<'));
 const revealed=renderToStaticMarkup(React.createElement(Display,{word:"L'ŒIL",guessedLetters:new Set(['L','Œ','I']),gameOver:false}));
 assert.ok(revealed.includes('>Œ<'));
}
console.log('Real French keyboard and word display server-rendered: complete alphabet, AZERTY order, visible apostrophe and hidden/revealed ligature passed.');


