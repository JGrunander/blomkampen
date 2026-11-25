const fs=require("node:fs");
const data=JSON.parse(fs.readFileSync("src/content/soundPlay/en-au-phoneme-source-20261125-1046-b.json","utf8"));
const images=JSON.parse(fs.readFileSync("src/content/englishSoundPlayPictures.json","utf8"));
const code=fs.readFileSync("src/content/englishPictureContrast.ts","utf8");
const fams=JSON.parse(code.match(/englishPictureFamilies[^=]*=\s*(\[[\s\S]*?\]);/)[1]);
function audit(data,images,fams) {
 let n=0;const ok=(b,m)=>{n++;if(!b)throw Error(m)};
 const k=w=>{const i=fams.findIndex(f=>f.includes(w));return i>=0?"family:"+i:images[w]?.replace(/\uFE0F/g,"")};
 const valid=new Set("p b t d k ɡ f v θ ð s z ʃ ʒ h m n ŋ w j l ɹ tʃ dʒ iː ɪ eː e æ ɐː ɐ oː ɔ ʉː ʊ ɜː ə æɪ əʉ ɑe æɔ oɪ ɪə ʊə".split(" "));
 ok(data.locale==="en-AU" && data.mode==="phonemes" && data.activation===false,"scope");
 ok(data.tasks.length===50,"count");
 ok(data.priorSource.manifest.length===50,"prior count");
 const ids=new Set(),targets=new Set(),seqs=new Set(),table=new Map();
 for(const t of data.priorSource.manifest){ok(!ids.has(t.id)&&!targets.has(t.target)&&!seqs.has(t.phonemes.join(" ")),"prior unique");ids.add(t.id);targets.add(t.target);seqs.add(t.phonemes.join(" "));table.set(t.target,t.phonemes.join(" "));}
 for(const t of data.tasks)table.set(t.target,t.phonemes.join(" "));
 for(let i=0;i<data.tasks.length;i++){const t=data.tasks[i];
 ok(t.id===`en-au-phoneme-source-${String(i+51).padStart(3,"0")}`&&!ids.has(t.id),"ID");ids.add(t.id);
 ok(!targets.has(t.target),"target unique");targets.add(t.target);
 const seq=t.phonemes.join(" ");ok(!seqs.has(seq),"phoneme sequence unique");seqs.add(seq);
 ok(t.phonemes.length>=2&&t.phonemes.length<=4&&t.phonemes.every(x=>valid.has(x)),"units");
 ok(["easy","medium","hard"].includes(t.level)&&t.review.length>20,"editorial review");
 ok(t.choices.length===3&&new Set(t.choices.map(x=>x.word)).size===3,"three options");
 ok(t.correctIndex===(i+50)%3&&t.choices[t.correctIndex].word===t.target,"position");
 ok(t.choices.filter(x=>x.phonemes.join(" ")===seq).length===1,"unique phoneme answer");
 ok(new Set(t.choices.map(x=>k(x.word))).size===3,"picture family collision "+t.target);
 ok(new Set(t.choices.map(x=>x.picture?.replace(/\uFE0F/g,""))).size===3,"image collision");
 ok(Object.keys(t.acceptance).length===5&&Object.values(t.acceptance).every(v=>v===false),"acceptance gates");
 for(const choice of t.choices){ok(typeof images[choice.word]==="string"&&choice.picture===images[choice.word],"picture reference "+choice.word);ok(choice.phonemes.join(" ")===table.get(choice.word),"phoneme reference");}
 }
 ok(ids.size===100&&targets.size===100&&seqs.size===100,"union");
 return n;
}
console.log("Passed "+audit(data,images,fams)+" source assertions");
