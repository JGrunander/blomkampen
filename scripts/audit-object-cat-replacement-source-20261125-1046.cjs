const fs=require("node:fs");
function audit(s,code) {
let n=0;const a=(x,m)=>{n++;if(!x)throw Error(m)};
const ex=JSON.parse(code.match(/const excludedListeningClips = new Set<string>\((\[[^\n]+\])\)/)[1]);
const ids=[...code.matchAll(/\["([a-z]+)",\s*"([^"]+)"\]/g)].slice(0,13).map(m=>m[1]).filter(id=>!ex.includes(id));
const c=s.replacement;
a(s.activation===false,"activation");a(c.id==="cat"&&c.replaces==="knock","identity");a(!ids.includes(c.id),"not active");a(ids.length===9&&JSON.stringify(ids)===JSON.stringify(s.existingActive),"9 active");
for(const id of ["knock","rain","snowstorm","ticking"]){a(ex.includes(id)&&s.existingExcluded.includes(id),"exclusion");a(!c.distractors.includes(id),"excluded distractor")}
a(c.distractors.length===2&&new Set(c.distractors).size===2,"distinct choices");
for(const id of c.distractors)a(ids.includes(id)&&id!=="dog"&&id!==c.id,"distractor");
for(const lang of ["sv","en","fi","nb","da","de","es","fr","sr","zh-Hans","ja","ko"])a(typeof c.labels[lang]==="string"&&c.labels[lang].length>0,"locale");
for(const lang of ["en-US","en-CA","en-AU"])a(c.regionalLabels[lang]==="Cat","regional label");
a(c.source.license==="CC BY-SA 3.0"&&c.source.licenseUrl==="https://creativecommons.org/licenses/by-sa/3.0/","license");
a(/^[0-9a-f]{40}$/.test(c.source.reportedSha1)&&c.source.reportedBytes>0,"source metadata");
a(c.source.downloaded===false&&c.source.sha1Verified===false&&c.source.actualAudioVerified===false,"honest source status");
a(c.fallbackSource.actualAudioVerified===false&&c.fallbackSource.downloaded===false,"fallback status");
a(Object.keys(c.acceptance).length===7&&Object.values(c.acceptance).every(x=>x===false),"acceptance");
return n;
}
console.log("Passed "+audit(JSON.parse(fs.readFileSync("src/content/soundPlay/object-cat-replacement-source-20261125-1046.json","utf8")),fs.readFileSync("src/content/objectSoundPlay.ts","utf8"))+" source assertions");
