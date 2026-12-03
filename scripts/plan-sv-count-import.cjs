#!/usr/bin/env node
"use strict";
// Dry-run reviewed Swedish source rows into the existing tap bank. No automatic editorial approval.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
function normalizeTarget(s) {return s.normalize("NFC").trim().replace(/[.!?]+$/u,"").trim().replace(/\s+/gu," ").toLocaleLowerCase("sv");}
const reviewedIdPattern=/^soundplay\.sv\.(sentence|syllables)\.[A-Za-z0-9][A-Za-z0-9._-]*$/u;
// #427 used one grouped provenance comment; pin its five already active source identities.
const pilotSentenceRows=[
 ["soundplay.sv.sentence.candidate.001","Mormor vinkar"],
 ["soundplay.sv.sentence.candidate.002","Nallen sover"],
 ["soundplay.sv.sentence.candidate.003","Räven smyger"],
 ["soundplay.sv.sentence.candidate.004","Biet surrar"],
 ["soundplay.sv.sentence.candidate.005","Lejonet ryter"],
];
function readTupleBank(source,name,arity) {
 const header=new RegExp("^export const "+name+":.*?=\\s*\\[","mu").exec(source);
 if(!header)throw Error("Missing bank "+name);
 const start=header.index+header[0].length;
 const tail=/^\];/mu.exec(source.slice(start));
 if(!tail)throw Error("Missing closing bank "+name);
 const end=start+tail.index, body=source.slice(start,end);
 const ws=/(?:\s+|\/\/[^\n]*(?:\n|$))*/y;
 const tuple=/\[\s*("(?:[^"\\]|\\.)*")\s*,\s*(\d+)\s*(?:,\s*("(?:[^"\\]|\\.)*")\s*)?\]/y;
 let pos=0,lastEnd=0,lastComma=false; const rows=[],ids=[];
 const skip=()=>{ws.lastIndex=pos;ws.exec(body);pos=ws.lastIndex;};
 while(true){const leading=pos;skip();if(pos===body.length)break;
  const markers=[...body.slice(leading,pos).matchAll(/^[ \t]*\/\/ Reviewed source ([^\r\n]+)\r?$/gmu)];
  if(markers.length>1)throw Error("Multiple reviewed IDs before tuple "+name+" at "+pos);
  const reviewedId=markers[0]?.[1];
  if(reviewedId&&!reviewedIdPattern.test(reviewedId))throw Error("Invalid active reviewed ID "+reviewedId);
  tuple.lastIndex=pos;const m=tuple.exec(body);
  if(!m || (m[3]===undefined?2:3)!==arity)throw Error("Unsupported bank syntax "+name+" at "+pos);
  const row=[JSON.parse(m[1]),Number(m[2])];if(arity===3)row.push(JSON.parse(m[3]));
  rows.push(row);ids.push(reviewedId??null);pos=tuple.lastIndex;lastEnd=pos;skip();lastComma=body[pos]===",";
  if(lastComma)pos++;else if(pos!==body.length)throw Error("Missing comma "+name+" at "+pos);
 }
 if(!rows.length)throw Error("Empty bank "+name);
 return {rows,ids,end,lastEnd:start+lastEnd,lastComma};
}
function planSwedishCountImport({core,expansion,segments,documents,approvals}){
 const modes=["sentence","syllables"], bankNames={sentence:["swedishSentenceCounts","additionalSwedishSentences"],syllables:["swedishSyllableCounts","additionalSwedishSyllables"]};
 const originals={},extras={},active={},additions={sentence:[],syllables:[]},resultRows=[],rejected=[],activeIds=new Map();
 const registerId=(id,mode,entry)=>{
  if(!id)return;
  if(!reviewedIdPattern.test(id)||!id.startsWith("soundplay.sv."+mode+"."))throw Error("Active ID/mode mismatch "+id);
  if(activeIds.has(id))throw Error("Duplicate active reviewed ID "+id);
  if(entry.id&&entry.id!==id)throw Error("Multiple active IDs for target "+entry.text);
  entry.id=id;activeIds.set(id,{mode,key:normalizeTarget(entry.text)});
 };
 const raw=segments.match(/const originalSvSplits\s*=\s*\[([\s\S]*?)\]\s*as const;/u);
 if(!raw)throw Error("Missing explicit original Swedish syllable splits");
 const splits=JSON.parse("["+raw[1].replace(/,\s*$/u,"")+"]");
 for(const mode of modes){
  originals[mode]=readTupleBank(core,bankNames[mode][0],2);
  extras[mode]=readTupleBank(expansion,bankNames[mode][1],mode==="sentence"?2:3);
  const originalsWithSplits=originals[mode].rows.map((r,i)=>mode==="sentence"?r:[...r,splits[i]]);
  if(mode==="syllables"&&splits.length!==originalsWithSplits.length)throw Error("Original syllable split count mismatch");
  active[mode]=new Map();
  const rows=[...originalsWithSplits,...extras[mode].rows],ids=[...originals[mode].ids,...extras[mode].ids];
  for(let i=0;i<rows.length;i++){
   const [text,count,split]=rows[i];
   const parts=mode==="sentence"?text.split(" "):split?.split("|");
   if(!parts||parts.length!==count||parts.join(mode==="sentence"?" ":"")!==text)throw Error("Invalid existing bank row "+text);
   const key=normalizeTarget(text);
   if(active[mode].has(key))throw Error("Duplicate active target "+mode+" "+text);
   const entry={text,count,parts};active[mode].set(key,entry);registerId(ids[i],mode,entry);
  }
 }
 // Keep the already merged five identities even though their original bank used a grouped comment.
 if(expansion.includes("Five reviewed source candidates 001–005")){
  for(const [id,text] of pilotSentenceRows){
   const entry=active.sentence.get(normalizeTarget(text));
   if(!entry||entry.text!==text||entry.count!==2)throw Error("Pilot provenance mismatch "+id);
   if(entry.id!==id)registerId(id,"sentence",entry);
  }
 }
 if(!Array.isArray(approvals)||!approvals.length)throw Error("Explicit nonempty review manifest required");
 const sourceIndex=new Map();
 let sourceRows=0;
 for(const {path,data} of documents){
  for(const mode of modes){
   if(data[mode]===undefined)continue;
   if(!Array.isArray(data[mode]))throw Error("Malformed source bank "+path+" "+mode);
   for(const row of data[mode]){
    sourceRows++;
    if(!row||typeof row.id!=="string"||!row.id)throw Error("Untraceable source row "+path+" "+mode);
    const matches=sourceIndex.get(row.id)||[];matches.push({path,mode,row});sourceIndex.set(row.id,matches);
   }
  }
 }
 const before={sentence:active.sentence.size,syllables:active.syllables.size};
 const manifestCounts=new Map();for(const a of approvals){if(!a||typeof a.id!=="string"||!a.id)throw Error("Untraceable approval");manifestCounts.set(a.id,(manifestCounts.get(a.id)||0)+1);}
 const sameParts=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
 const selectedTargets=new Set();
 const reject=(id,reason,sources=[])=>rejected.push({id,reason,sources});
 for(const a of [...approvals].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)){
  const id=a.id,matches=sourceIndex.get(id)||[],sources=matches.map(m=>m.path);
  if(manifestCounts.get(id)!==1){if(!rejected.some(r=>r.id===id))reject(id,"duplicate approval ID",sources);continue;}
  if(matches.length!==1){reject(id,matches.length?"duplicate source ID":"source ID missing",sources);continue;}
  const {row,mode,path}=matches[0];
  const parts=row.spokenUnits,text=row.spokenText,count=row.correctCount;
  if(row.language!=="sv"||row.variant!==mode||!reviewedIdPattern.test(id)||!id.startsWith("soundplay.sv."+mode+".")){reject(id,"language/mode/ID mismatch",sources);continue;}
  if(typeof text!=="string"||!text||text!==text.trim()||/[.!?]$/u.test(text)||!Number.isSafeInteger(count)||count<1||!Array.isArray(parts)||parts.length!==count||parts.some(p=>typeof p!=="string"||!p||/\s|\|/u.test(p))||parts.join(mode==="sentence"?" ":"")!==text){reject(id,"invalid explicit spoken units or count",sources);continue;}
  if(row.newAudioClips!==0||row.newPictureAssets!==0){reject(id,"new or unspecified assets require separate review",sources);continue;}
  if(a.spokenText!==text||a.correctCount!==count||!sameParts(a.spokenUnits,parts)){reject(id,"review snapshot does not match source",sources);continue;}
  const key=normalizeTarget(text),existing=active[mode].get(key),existingIdentity=activeIds.get(id);
  if(existingIdentity&&(existingIdentity.mode!==mode||existingIdentity.key!==key)){reject(id,"source ID already assigned to different active target",sources);continue;}
  const selectedKey=mode+":"+key;
  if(selectedTargets.has(selectedKey)){reject(id,"duplicate target within selected block",sources);continue;}
  selectedTargets.add(selectedKey);
  if(existing){
   if(existing.count===count&&existing.text===text&&sameParts(existing.parts,parts)&&!existing.addedId){resultRows.push({id,mode,source:path,status:"already-present",text,count,existingId:existing.id??null});continue;}
   reject(id,existing.addedId?"duplicate target within selected block":"existing target has different source spelling/facit/segments",sources);continue;
  }
  const tuple=mode==="sentence"?[text,count]:[text,count,parts.join("|")];
  additions[mode].push({id,tuple});active[mode].set(key,{text,count,parts,addedId:id});activeIds.set(id,{mode,key});
  resultRows.push({id,mode,source:path,status:"proposed",text,count});
 }
 const edits=[];
 for(const mode of modes){
  if(!additions[mode].length)continue;const bank=extras[mode];
  if(!bank.lastComma)edits.push({at:bank.lastEnd,text:","});
  edits.push({at:bank.end,text:additions[mode].map(({id,tuple})=>"  // Reviewed source "+id+"\n  "+JSON.stringify(tuple)+",\n").join("")});
 }
 let nextExpansion=expansion;for(const e of edits.sort((a,b)=>b.at-a.at))nextExpansion=nextExpansion.slice(0,e.at)+e.text+nextExpansion.slice(e.at);
 for(const mode of modes){
  const next=readTupleBank(nextExpansion,bankNames[mode][1],mode==="sentence"?2:3);
  if(JSON.stringify(next.rows)!==JSON.stringify([...extras[mode].rows,...additions[mode].map(x=>x.tuple)]))throw Error("Output bank integrity failure "+mode);
  if(JSON.stringify(next.ids)!==JSON.stringify([...extras[mode].ids,...additions[mode].map(x=>x.id)]))throw Error("Output ID integrity failure "+mode);
 }
 return {before,after:{sentence:active.sentence.size,syllables:active.syllables.size},sourceRows,unselectedSourceRows:sourceRows-[...manifestCounts.keys()].reduce((n,id)=>n+(sourceIndex.get(id)?.length||0),0),rows:resultRows,rejected,additions,nextExpansion};
}
function cli(args){
 const root=path.resolve(__dirname,".."),target=path.join(root,"src/content/swedishListeningExpansion20261112.ts");
 const read=p=>fs.readFileSync(path.resolve(root,p),"utf8");
 const sourcePaths=[];let manifest,apply=false,expected;
 for(let i=0;i<args.length;i++){const a=args[i];if(a==="--source")sourcePaths.push(args[++i]);else if(a==="--approved")manifest=args[++i];else if(a==="--apply")apply=true;else if(a==="--expected-sha256")expected=args[++i];else throw Error("Unknown option "+a);}
 if(!manifest||!sourcePaths.length||sourcePaths.some(p=>!p))throw Error("Usage: node scripts/plan-sv-count-import.cjs --source <bank.json> [--source <bank.json>] --approved <review-manifest.json> [--apply --expected-sha256 <hash>]");
 const expansion=read(target),hash=crypto.createHash("sha256").update(expansion).digest("hex");
 const plan=planSwedishCountImport({core:read("src/content/swedishListeningPath.ts"),expansion,segments:read("src/content/soundTapSegments.ts"),documents:sourcePaths.map(p=>({path:p,data:JSON.parse(read(p))})),approvals:JSON.parse(read(manifest))});
 const {nextExpansion,...report}=plan;
 if(apply){if(expected!==hash||read(target)!==expansion)throw Error("Target bank changed; repeat dry-run against fresh base");if(report.rejected.length)throw Error("Resolve rejected rows before apply");if(nextExpansion!==expansion)fs.writeFileSync(target,nextExpansion);}
 console.log(JSON.stringify({...report,target:path.relative(root,target),targetSha256:hash,applied:apply,changed:nextExpansion!==expansion},null,2));
 if(report.rejected.length)process.exitCode=1;
}
if(require.main===module){try{cli(process.argv.slice(2));}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={planSwedishCountImport,readTupleBank,normalizeTarget};
