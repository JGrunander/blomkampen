'use strict';
// Isolated source-function audit; exact Git blobs, not full project tests.
const {execFileSync}=require('node:child_process');
const pins={
  "bank": {
    "path": "src/content/soundPlay/en-au-beginner-150-20261124-draft.json",
    "commit": "6f97631f43774ab5f95b95a7c23f60801b048b7c",
    "blob": "0b77aa0aa194108032be16f18e76d7550622eb01"
  },
  "audit": {
    "path": "scripts/qa-en-au-beginner-150-20261124.cjs",
    "commit": "6f97631f43774ab5f95b95a7c23f60801b048b7c",
    "blob": "1da0bc1526797835c7276b175c29e9993f22d127"
  },
  "legacy": {
    "path": "src/content/beginnerEnglishDraft.ts",
    "commit": "d7f2a2ce3703b608311368a235a622dcc59dd7a4",
    "blob": "80d0ef0ec7d5f2b93abb5cdf99d7f1ac6bd7b941"
  },
  "live": {
    "path": "src/content/beginnerWords.ts",
    "commit": "d7f2a2ce3703b608311368a235a622dcc59dd7a4",
    "blob": "05d7b4738a781c7eb3187c195be1463a7cf6cb5d"
  },
  "view": {
    "path": "src/pages/BeginnerSoundPlay.tsx",
    "commit": "d7f2a2ce3703b608311368a235a622dcc59dd7a4",
    "blob": "2ac22b9f70740ec02908148421d7f9186c9051ed"
  },
  "policy": {
    "path": "src/content/beginnerThreeLevelPolicy.ts",
    "commit": "039f0ee8e7026d57cb3cda7da9beffafb1a36f49",
    "blob": "775fa271eccdc461b36b0947e5f20b5ac39375f8"
  },
  "session": {
    "path": "src/content/beginnerSession.ts",
    "commit": "039f0ee8e7026d57cb3cda7da9beffafb1a36f49",
    "blob": "1249122f50c7f44d11efe42d4e11908d605a6135"
  },
  "gate": {
    "path": "src/content/beginnerDraftReleaseGate.ts",
    "commit": "039f0ee8e7026d57cb3cda7da9beffafb1a36f49",
    "blob": "1f1c44bd440f5d2508a858c6a2518313a1a2e73c"
  },
  "region": {
    "path": "src/content/validation.ts",
    "commit": "d7f2a2ce3703b608311368a235a622dcc59dd7a4",
    "blob": "766e6ab97e6e0341d274328e2589b433237b5749"
  }
};
const files=Object.fromEntries(Object.entries(pins).map(([k,p])=>{const actual=execFileSync('git',['rev-parse',p.commit+':'+p.path],{encoding:'utf8'}).trim();if(actual!==p.blob)throw Error(k+' blob mismatch');return [k,execFileSync('git',['show',p.commit+':'+p.path],{encoding:'utf8',maxBuffer:10*1024*1024})]}));
const edits={"RAT":"An animal like a large mouse, with a long thin tail.","CUP":"You can drink from it, and it may sit on a saucer.","MUG":"A sturdy drinking container with a handle, often used for hot drinks.","CAP":"A soft head covering with a peak at the front.","GUM":"The pink flesh around your teeth.","COB":"The firm middle of corn that is left after you eat the yellow kernels.","ATE":"Yesterday I did this with my lunch when I was hungry."};
const holds={"APE":"Child vocabulary: distinguish ape from monkey; familiarity check.","COD":"Child familiarity with this fish in Australia.","CAB":"Check local familiarity with cab versus taxi.","CUE":"Abstract word and possible confusion with queue; child understanding.","GEM":"Check child familiarity with gem rather than jewel.","BOW":"Isolated answer TTS must use ribbon sense.","ROW":"Isolated answer TTS must use line sense, not quarrel.","EAR":"Verify regional NEAR vowel and whether I is a plausible competing grapheme.","WAX":"K is only a partial /ks/ replacement; verify meaningful distractor.","AXE":"K is only a partial /ks/ replacement; verify meaningful distractor.","COB":"Revised clue; confirm child familiarity with kernels/corn core.","OAT":"Singular grain is less familiar than oats; verify child recognition."};
function runAudit(f,edited,held){
 const source=JSON.parse(f.bank); const legacy=JSON.parse(f.legacy.match(/=\s*(\[[\s\S]*\]);/)[1]).map(x=>x.word);
 const oldCode=f.audit.slice(f.audit.indexOf("function audit("),f.audit.indexOf("console.log('Source assertions"));
 const old=new Function(oldCode+";return {audit,reject};")();
 const prior=old.audit(source,legacy), negative=old.reject(source,legacy);
 const candidate=JSON.parse(JSON.stringify(source));
 for(const row of Object.values(candidate.banks).flat()){if(edited[row.word])row.clue=edited[row.word];}
 const revised=old.audit(candidate,legacy), negativeRevised=old.reject(candidate,legacy);
 let n=0;const check=(v,m)=>{if(!v)throw Error(m);n++};
 let p=f.policy.slice(f.policy.indexOf("const norm =")).replaceAll("export function ","function ")
 .replace("(word: string)","(word)").replace("candidate: Candidate): void","candidate)")
 .replace("easy: readonly Candidate[], medium: readonly Candidate[], hard: readonly Candidate[],","easy, medium, hard,")
 .replace("): Record<BeginnerLevel, readonly BeginnerRound[]> {",") {")
 .replace("(items:readonly Candidate[],level:BeginnerLevel):readonly BeginnerRound[]","(items,level)")
 .replace("banks: Record<BeginnerLevel, readonly BeginnerRound[]>): number","banks)")
 .replaceAll("round:BeginnerRound):ReadonlySet<string>","round)");
 let s=f.session.slice(f.session.indexOf("const levels:")).replaceAll("export function ","function ")
 .replace("const levels:readonly BeginnerLevel[]","const levels").replace("(word:string)","(word)")
 .replace("length:number,random:()=>number):number[]","length,random)")
 .replace("bag:BeginnerBag,bank:readonly BeginnerRound[],last:string|null,random:()=>number","bag,bank,last,random")
 .replace("(index:number)","(index)").replaceAll(" as BeginnerBag","")
 .replace("banks:BeginnerBanks,random:()=>number=Math.random):BeginnerSession","banks,random=Math.random)")
 .replace("const bags:Record<BeginnerLevel,BeginnerBag>","const bags")
 .replace("session:BeginnerSession,banks:BeginnerBanks):BeginnerRound","session,banks)")
 .replace("session:BeginnerSession,banks:BeginnerBanks,level:BeginnerLevel=session.level,random:()=>number=Math.random):BeginnerSession","session,banks,level=session.level,random=Math.random)")
 .replace(/export type BeginnerEasyDeck = [^\n]+\n/,"")
 .replace("length:number,random:()=>number=Math.random):BeginnerEasyDeck","length,random=Math.random)")
 .replace("deck:BeginnerEasyDeck,random:()=>number=Math.random):BeginnerEasyDeck","deck,random=Math.random)")
 .replace("session:BeginnerSession,banks:BeginnerBanks):ReadonlySet<string>","session,banks)")
 .replace("const norm=(word)=>word.normalize(\"NFC\").toLocaleUpperCase();","");
 let g=f.gate.slice(f.gate.indexOf("export function beginnerDraftReleaseReady"),f.gate.indexOf("/** Not approved")).replace("export function ","function ").replace("medium: readonly BeginnerDraftApproval[],","medium,").replace("hard: readonly BeginnerDraftApproval[],","hard,").replace("review: BeginnerReleaseReview,","review,").replace("): boolean {",") {");
 const {makeBeginnerLevelBanks,countUniqueBeginnerTargets,beginnerVisibleKeys,firstLetterRevealed,newBeginnerSession,beginnerCurrent,beginnerAdvance,beginnerPreFilled,beginnerDraftReleaseReady}=new Function(p+"\n"+s+"\n"+g+";return {makeBeginnerLevelBanks,countUniqueBeginnerTargets,beginnerVisibleKeys,firstLetterRevealed,newBeginnerSession,beginnerCurrent,beginnerAdvance,beginnerPreFilled,beginnerDraftReleaseReady};")();
 const rows=Object.values(candidate.banks).flat(); const projected=Object.fromEntries(Object.entries(candidate.banks).map(([l,a])=>[l,a.map(x=>({...x,playable:false,nativeSpeechApproved:false,reviewState:held[x.word]?"held-specific-review":"pending-regional-review",...(held[x.word]?{holdReason:held[x.word]}:{})}))]));
 const b=makeBeginnerLevelBanks(projected.easy,projected.medium,projected.hard);check(countUniqueBeginnerTargets(b)===150,"unique");
 const flags={approvedForActivation:false,languageReviewPassed:false,projectTestsPassed:false,buildPassed:false};
 check(!beginnerDraftReleaseReady(projected.medium,projected.hard,flags),"inactive release");check(!beginnerDraftReleaseReady(projected.medium,projected.hard,{approvedForActivation:true,languageReviewPassed:true,projectTestsPassed:true,buildPassed:true,reviewedCommitSha:"a".repeat(40)}),"even simulated review cannot release pending rows");
 const original=new Map(Object.values(source.banks).flat().map(x=>[x.id,x]));
 for(const [l,a] of Object.entries(b))for(const x of a){const o=original.get(x.id);check(!!o&&o.word===x.word&&o.level===l,"identity");check(JSON.stringify(o.incorrectKeys)===JSON.stringify(x.incorrectKeys),"authored keys retained");check(x.clue===(edited[x.word]||o.clue),"clue provenance");check(beginnerVisibleKeys(x).size===5&&[...x.word].every(k=>beginnerVisibleKeys(x).has(k)),"five keys");check([...firstLetterRevealed(x)].join("")===(l==="easy"?x.word[0]:""),"prefill");check(!x.playable&&!x.nativeSpeechApproved,"inactive row");}
 let rndState=1234567;const rnd=()=>{rndState=(Math.imul(1664525,rndState)+1013904223)>>>0;return rndState/4294967296};
 for(const l of ["easy","medium","hard"]){let a=newBeginnerSession(b,rnd);if(l!=="easy")a=beginnerAdvance(a,b,l,rnd);let seen=new Set(),prev=null;for(let i=0;i<100;i++){if(i===50){check(seen.size===50,"first full bag");seen.clear()}let x=beginnerCurrent(a,b);check(x.level===l&&!seen.has(x.word)&&x.word!==prev,"bag draw");check([...beginnerPreFilled(a,b)].join("")===(l==="easy"?x.word[0]:""),"session prefill");seen.add(x.word);prev=x.word;a=beginnerAdvance(a,b,l,rnd)}check(seen.size===50,"second full bag")}
 let a=newBeginnerSession(b,rnd),prev=null;const seenBy={easy:new Set(),medium:new Set(),hard:new Set()};for(let i=0;i<150;i++){let l=["easy","medium","hard"][i%3];if(i)a=beginnerAdvance(a,b,l,rnd);let x=beginnerCurrent(a,b);check(x.level===l&&x.word!==prev&&!seenBy[l].has(x.word),"mixed bags");seenBy[l].add(x.word);prev=x.word;}check(Object.values(seenBy).every(x=>x.size===50),"mixed full bags");
 check(/beginnerWords: Partial<Record<ContentLanguage,readonly BeginnerWord\[\]>> = \{sv:beginnerSwedishWords\}/.test(f.live),"live registry sv only");check(f.live.includes("?.length === 50 ? \"beginner\" : \"all\""),"live 50 gate");check(f.view.includes("beginnerChoices(current.word")&&f.view.includes("setGuessedLetters(new Set())"),"live generic choices and empty initial");check(!f.region.split("\n")[0].includes("\"en-AU\""),"locale unavailable");
 const code=f.live.slice(f.live.indexOf("export function beginnerChoices"),f.live.indexOf("/** Route only")).replace("export function ","function ").replace("word:string, alphabet:readonly string[], variant=0):ReadonlySet<string>","word, alphabet, variant=0)");
 const liveChoices=new Function(code+";return beginnerChoices;")();let different=0,all50=0;
 for(const x of rows){let choices=liveChoices(x.word,[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"],0);let authored=x.incorrectKeys.every(k=>choices.has(k));if(!authored)different++; if(x.level==="easy"&&!authored)all50++;check(choices.size===5,"live choices");}
 return {prior,negative,revised,negativeRevised,additional:n,projected,liveGeneratedMismatchAtVariantZero:different,liveEasyMismatchAtVariantZero:all50,held:Object.keys(held).length,pending:150-Object.keys(held).length,edits:Object.keys(edited).length};
}
const {projected,...metrics}=runAudit(files,edits,holds);console.log(JSON.stringify(metrics,null,2));
