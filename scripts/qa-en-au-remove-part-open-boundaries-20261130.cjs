// Draft-only source probe. Run in an isolated repo containing all exact pinned Git objects.
// node scripts/qa-en-au-remove-part-open-boundaries-20261130.cjs
const {execFileSync}=require("node:child_process");
const pins=[
  {
    "name": "pr173",
    "ref": "a1faefed3542d4e44b37b6fa3e69507e8840a12b",
    "path": "src/content/soundPlay/en-au-remove-part-254-303-20261124-draft.json",
    "sha": "81863ebe8717593436dff9d81203297237712a75"
  },
  {
    "name": "pr179",
    "ref": "182b9ecf3a222a3f44ef8b3b6745510d617e107c",
    "path": "src/content/soundPlay/en-au-remove-part-304-353-20261124-draft.json",
    "sha": "f9413bd9b29779c2c827165eda6044bb051c8b4c"
  },
  {
    "name": "pr188",
    "ref": "aa085b98d14f2abbb578f1da664a693155d35595",
    "path": "src/content/soundPlay/en-au-remove-part-354-403-20261124-draft.json",
    "sha": "7ea707bbadc19776805cdb7b40a4e1bf942ee379"
  },
  {
    "name": "pr197",
    "ref": "01b40930d71359d27d36d243709c1a3eadfdc37c",
    "path": "src/content/soundPlay/en-au-remove-part-404-453-20261124-draft.json",
    "sha": "28749b0652e8b7ab46bfbdfe4666616c11e3066b"
  },
  {
    "name": "pr203",
    "ref": "d6e50d2c2e7b787f4a1cd8514a3459bfee179438",
    "path": "src/content/soundPlay/en-au-remove-part-454-503-20261124-draft.json",
    "sha": "17779aceffa702e5e7b6ae4e54b77230410e4943"
  },
  {
    "name": "prior134-141",
    "ref": "ab092ed79ae13a96d11f7ad133ab1e6562f53321",
    "path": "docs/content-review/sound-play-pending/en-au-remove-part-pr134-141-screen-20261130.json",
    "sha": "57875dc668df931bb0ce6faa0472c8f1e7c01e07"
  },
  {
    "name": "prior156-158",
    "ref": "ab092ed79ae13a96d11f7ad133ab1e6562f53321",
    "path": "docs/content-review/sound-play-pending/en-au-remove-part-pr156-158-screen-20261130.json",
    "sha": "374401cb35b45c0b607e61bcaa9eee1caefd4792"
  },
  {
    "name": "prior161-166",
    "ref": "ab092ed79ae13a96d11f7ad133ab1e6562f53321",
    "path": "docs/content-review/sound-play-pending/en-au-remove-part-pr161-166-screen-20261130.json",
    "sha": "5777ea46a566bf65fbb88b227c300665b3794e21"
  },
  {
    "name": "boundary",
    "ref": "970d8c0a14aab273025c2d3f0bd719d4a5935fb0",
    "path": "src/content/soundPartRemoval.ts",
    "sha": "028482807bd01f122ab19f34144687acc6fff774"
  },
  {
    "name": "registry",
    "ref": "970d8c0a14aab273025c2d3f0bd719d4a5935fb0",
    "path": "src/content/soundPlayBankRegistry.ts",
    "sha": "f3e9b74442e6be16b53038a3432e271bb0268233"
  },
  {
    "name": "validation",
    "ref": "970d8c0a14aab273025c2d3f0bd719d4a5935fb0",
    "path": "src/content/validation.ts",
    "sha": "766e6ab97e6e0341d274328e2589b433237b5749"
  },
  {
    "name": "pictureBank",
    "ref": "970d8c0a14aab273025c2d3f0bd719d4a5935fb0",
    "path": "src/content/englishSoundPlayPictures.json",
    "sha": "658193b306c0b690234961d9b123e5994ac80183"
  },
  {
    "name": "englishSound",
    "ref": "970d8c0a14aab273025c2d3f0bd719d4a5935fb0",
    "path": "src/content/englishSoundPlay.ts",
    "sha": "8152aca1bcae5dd5ea20abdc72858318594afe3d"
  },
  {
    "name": "contrast",
    "ref": "970d8c0a14aab273025c2d3f0bd719d4a5935fb0",
    "path": "src/content/englishPictureContrast.ts",
    "sha": "67775b665d704603aca490134ff0f5199c2e0f7d"
  },
  {
    "name": "base",
    "ref": "d7f2a2ce3703b608311368a235a622dcc59dd7a4",
    "path": "src/content/englishOralChallenges.ts",
    "sha": "ee8c7b4e5efda7c72e8c017131150d03935cee74"
  }
];
function audit(input) {
  let assertions=0; const check=(v,m)=>{if(!v)throw Error(m);assertions++};
  const source=input.boundary;
  const signature="export function hasExactPartRemovalBoundary(compound: string, removed: string, remaining: string): boolean";
  check(source.includes(signature),"actual TS signature");
  const exact=new Function(source.replace(signature,"function hasExactPartRemovalBoundary(compound, removed, remaining)")+"\nreturn hasExactPartRemovalBoundary;")();
  check(input.registry.includes("!hasExactPartRemovalBoundary(compoundWord, removedPart, answer)"),"actual call");
  check(!input.validation.match(/export type ContentLanguage = [^\n]*"en-AU"/),"no en-AU content profile");
  function proposed(locale, compound, removed, remaining) {
    if (exact(compound,removed,remaining)) return true;
    if (locale !== "en-AU" || !removed || !remaining || /\s/u.test(removed) || /\s/u.test(remaining)) return false;
    return compound === removed+" "+remaining || compound === remaining+" "+removed;
  }
  const bank=JSON.parse(input.pictureBank);
  const expr=input.englishSound.match(/export const englishPictures: Record<string, string> = (\{[^\n]+\});/);
  check(!!expr,"actual picture overrides");
  const pictures=new Function("pictureBank","return "+expr[1])(bank);
  const code=input.contrast.replace(/^import[^\n]*\n/m,"").replace("export const englishPictureFamilies: readonly (readonly string[])[]","const englishPictureFamilies").replace(/ as const/g,"").replace("export function englishPictureContrastKey(word:string)","function englishPictureContrastKey(word)").replace("(pictures as Record<string,string>)","pictures");
  const contrast=new Function("pictures",code+"\nreturn englishPictureContrastKey;")(bank);
  const baseMatch=input.base.match(/const removalRows = (\[\[.*?\]\]) as const;/);
  check(!!baseMatch,"actual base removal rows");
  const base=JSON.parse(baseMatch[1]);check(base.length===18,"18 English base rows");
  const norm=s=>s.normalize("NFC").toLowerCase().replace(/\s+/gu," ").trim();
  const compact=s=>norm(s).replace(/\s+/gu,"");
  const prior=Object.keys(input).filter(x=>x.startsWith("prior")).flatMap(x=>JSON.parse(input[x]).rows);
  check(prior.length===235,"prior partition rows");
  const previousIds=new Set(prior.map(x=>x.id)), previousCompounds=new Set(prior.map(x=>compact(x.compound??x.compoundWord)));
  const baseCompounds=new Set(base.map(x=>compact(x[0])));
  const ids=new Set(), comp=new Set(), perPr={}, rows=[];
  const glyph=s=>String(s??"").replace(/\uFE0F/gu,"");
  for(const name of ["pr173","pr179","pr188","pr197","pr203"]){
    const data=JSON.parse(input[name]);check(data.entries.length===50,name+" 50");
    let stats=perPr[name]={rows:0,legacyAccepted:0,legacyRejected:0,proposalAccepted:0,sourceImageMismatchRows:0,missingDirectWordKeyRows:0,ambiguousDirectImageRows:0,overlapRows:0};
    for(const x of data.entries){
      const {id,compoundWord:c,removedPart:r,remainingPart:a}=x;
      check(x.locale==="en-AU"&&x.mode==="removePart"&&x.sourceOnly===true&&x.playable===false,id+" flags");
      check(!ids.has(id)&&!previousIds.has(id),id+" unique");ids.add(id);
      check(x.answer===a&&x.pictureChoices.length===3&&x.pictureChoices[x.correctIndex].word===a,id+" exact answer");
      check(x.spokenPrompt===`Listen to ${c}. Take away ${r}. Which word is left?`,id+" cue");
      check(x.answerExplanation===`Take ${r} away from ${c}. The word left is ${a}.`,id+" explanation");
      const sep=c.includes(" ")?" ":"";
      check(c===(x.removedPosition==="first"?r+sep+a:a+sep+r),id+" direction");
      const legacy=exact(c,r,a), proposal=proposed("en-AU",c,r,a);
      check(legacy===!sep,id+" legacy result");
      check(proposal,id+" proposed exact boundary");
      for(const locale of ["en","en-US","en-CA","sv","fi","ja"])check(proposed(locale,c,r,a)===legacy,id+" locale isolation "+locale);
      check(x.pictureChoices.every(y=>y.pictureApproved===false)&&x.nativeSpeechApproved===false&&x.ttsVerified===false&&x.physicalDeviceVerified===false,id+" no acceptance");
      const options=x.pictureChoices.map(y=>y.word), keyList=x.pictureChoices.map(y=>y.pictureKey);
      check(new Set(options.map(norm)).size===3,id+" distinct words");
      const sourceProblems=x.pictureChoices.filter(y=>!pictures[y.pictureKey]||glyph(pictures[y.pictureKey])!==glyph(y.emoji)).map(y=>({word:y.word,key:y.pictureKey,sourceEmoji:y.emoji,actualEmoji:pictures[y.pictureKey]??null}));
      const missingDirect=x.pictureChoices.filter(y=>!pictures[y.word]).map(y=>({word:y.word,suggestedPictureKey:y.pictureKey,sourceKeyExists:!!pictures[y.pictureKey]}));
      const directImages=options.map(y=>glyph(pictures[y]));
      const ambiguous=missingDirect.length===0&&(new Set(directImages).size!==3||new Set(options.map(contrast)).size!==3);
      const overlaps={prior:previousCompounds.has(compact(c)),base:baseCompounds.has(compact(c)),sameBatch:comp.has(compact(c))};comp.add(compact(c));
      stats.rows++;stats[legacy?"legacyAccepted":"legacyRejected"]++;stats.proposalAccepted++;if(sourceProblems.length)stats.sourceImageMismatchRows++;if(missingDirect.length)stats.missingDirectWordKeyRows++;if(ambiguous)stats.ambiguousDirectImageRows++;if(Object.values(overlaps).some(Boolean))stats.overlapRows++;
      rows.push({id,sourcePR:Number(name.slice(2)),compoundWord:c,removedPart:r,answer:a,options,sourcePictureKeys:keyList,legacyBoundaryAccepted:legacy,proposedBoundaryAccepted:proposal,sourceProblems,missingDirect,ambiguousDirectImages:ambiguous,overlaps,editorialNote:x.editorialNote,technicalStatus:legacy?"regional-profile-still-missing":"open-boundary-and-regional-profile-missing"});
    }
  }
  const regression=[
    ["en-AU","soap dish","dish","soap",true],["en-AU","laundry basket","laundry","basket",true],["en-AU","sheepdog","sheep","dog",true],
    ["en-AU","soap  dish","dish","soap",false],["en-AU","soap\tdish","dish","soap",false],["en-AU","soap\u00a0dish","dish","soap",false],["en-AU","soap-dish","dish","soap",false],["en-AU","soap dish","oa","sp dish",false],["en-AU","soap dish","dish","soup",false],["en-AU"," soap dish","dish","soap",false],["en-AU","soap dish ","dish","soap",false],["en-AU","soap dish","dish","",false],["en-AU","ice cream cone","cone","ice cream",false],["en-AU","soap dish"," dish","soap",true],
    ["en","soap dish","dish","soap",false],["en-US","soap dish","dish","soap",false],["en-CA","soap dish","dish","soap",false],["sv","fotboll","fot","boll",true],["fi","talvikenkä","talvi","kenkä",true],["ja","soap dish","dish","soap",false]
  ];
  const legacyWhitespace=proposed("en-AU","soap dish"," dish","soap");
  check(legacyWhitespace,"legacy malformed constituent observed");
  const guarded=(locale,c,r,a)=>locale==="en-AU"&&(!r||!a||/\s/u.test(r)||/\s/u.test(a))?false:proposed(locale,c,r,a);
  for(const [locale,c,r,a,expected] of regression){const wanted=(locale==="en-AU"&&r===" dish")?false:expected;check(guarded(locale,c,r,a)===wanted,JSON.stringify([locale,c,r,a,wanted]));}
  for(const row of rows)check(guarded("en-AU",row.compoundWord,row.removedPart,row.answer),row.id+" guarded proposal");
  for(const b of base)check(guarded("en",b[0],b[1],b[2])===exact(b[0],b[1],b[2]),b[0]+" unchanged");
  check(rows.length===250,"250 source rows");
  return {assertions,priorRows:prior.length,baseRows:base.length,perPr,rows,regressionCases:regression.length,legacyWhitespaceLoophole:legacyWhitespace,closed:rows.filter(x=>x.legacyBoundaryAccepted)};
}
if(require.main===module){const input={};for(const p of pins){const ref=p.ref+":"+p.path;const sha=execFileSync("git",["rev-parse",ref],{encoding:"utf8"}).trim();if(sha!==p.sha)throw new Error("Pinned blob mismatch: "+p.name);input[p.name]=execFileSync("git",["show",ref],{encoding:"utf8",maxBuffer:12*1024*1024});}const result=audit(input);console.log(JSON.stringify({assertions:result.assertions,perPr:result.perPr,regressionCases:result.regressionCases},null,2));}
module.exports={audit};
