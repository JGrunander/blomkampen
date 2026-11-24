// Independent source-draft QA; run at repository root with: node scripts/audit-fi-sentence-draft-20261122.cjs
const fs=require("node:fs"),assert=require("node:assert/strict"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const bank=JSON.parse(fs.readFileSync(path.join(root,"src/content/soundPlay/fi-word-count-draft-20261122.json"),"utf8"));
const sourceFiles=["finnishListeningPath.json","finnishListeningExpansion20261112.ts","finnishListeningFollowup20261112.ts","finnishListeningNext20261112.ts","finnishListeningMore20261112.ts","finnishListeningExtra20261112.ts","finnishListeningReview20261112.ts","finnishListeningAudit20261112.ts"];
const previous=sourceFiles.map(file=>fs.readFileSync(path.join(root,"src/content",file),"utf8"));
let checks=0;const test=(ok,message)=>{checks++;assert.ok(ok,message)};
test(bank.tasks.length===77,"77 reconciled candidates");test(bank.status==="unintegrated-source-draft","never mark playable");
const seen=new Set(),sizes={};
for(const t of bank.tasks){
 test(t.language==="fi-FI"&&t.stage==="sentence","locale/stage "+t.id);
 test(t.words.join(" ")===t.phrase,"explicit boundaries "+t.id);
 test(t.words.length===t.answer,"oral word count "+t.id);
 test(t.answer>=2&&t.answer<=5,"progression "+t.id);
 test(t.words.every(w=>/^[A-Za-zÅÄÖåäö]+$/u.test(w)),"written tokens "+t.id);
 test(!/[.!?]/.test(t.phrase),"no misleading punctuation "+t.id);
 const norm=t.phrase.normalize("NFC").toLocaleLowerCase("fi-FI");
 test(!seen.has(norm),"duplicate "+t.id);seen.add(norm);
 test(!previous.some(src=>src.includes('"'+t.phrase+'"')),"collision with existing Finnish source "+t.id);
 test(t.playable===false&&t.audioVerified===false&&t.nativeReviewed===false,"unverified remains draft "+t.id);
 sizes[t.answer]=(sizes[t.answer]||0)+1;
}
for(let n=2;n<=5;n++)test(sizes[n]===(n===2?17:20),"reconciled distribution "+n);
const earlier=JSON.parse(fs.readFileSync(path.join(root,"src/content/soundPlay/fi-oral-draft-20261122.json"),"utf8"));
const earlierPhrases=new Set(earlier.sentences.map(t=>t.spokenText.normalize("NFC").toLocaleLowerCase("fi-FI")));
for(const t of bank.tasks)test(!earlierPhrases.has(t.phrase.normalize("NFC").toLocaleLowerCase("fi-FI")),"duplicate against #85 "+t.id);
console.log(JSON.stringify({status:"source-QA-only",tasks:bank.tasks.length,byWords:sizes,checks,appTests:"NOT RUN",actualTts:"NOT VERIFIED"}));
