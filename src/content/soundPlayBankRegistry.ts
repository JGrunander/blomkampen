import type {ContentLanguage} from "./validation";
import type {PracticeMode} from "./swedishListeningPath";
import type {SoundPlayRound} from "./swedishSoundPlayWords";

// First compatible slice of #375/#391; other mechanics remain in the queue.
type CountLanguage = "sv" | "fi";
type CountMode = "sentence" | "syllables";
export interface RegisteredSoundPlayRound {
  language: CountLanguage;
  mode: CountMode;
  category?: {id:string;label:string};
  round: SoundPlayRound;
}
const normalize = (s:string) => s.normalize("NFC").trim().replace(/\s+/gu," ").replace(/[.!?]+$/u,"").trimEnd();
const object = (v:unknown):v is Record<string,unknown> => v !== null && typeof v === "object" && !Array.isArray(v);
const text = (v:unknown):v is string => typeof v === "string" && normalize(v).length > 0;
const stableId = (v:unknown):v is string => typeof v === "string" && /^[A-Za-z0-9._-]+$/u.test(v);
const key = (s:string,language:CountLanguage) => normalize(s).toLocaleLowerCase(language);
function modeOf(round:SoundPlayRound):CountMode|undefined {
  const unit=round[3]?.unit;
  if (!round[3]?.taps) return undefined;
  if (unit==="ord" || unit==="words") return "sentence";
  if (unit==="stavelser" || unit==="syllables") return "syllables";
}
export function readApprovedSoundPlayBanks(files:Record<string,unknown>):RegisteredSoundPlayRound[] {
  const bankIds=new Set<string>(), taskIds=new Set<string>(), prompts=new Set<string>();
  const categories=new Map<string,{label:string;mode:CountMode}>();
  const result:RegisteredSoundPlayRound[]=[];
  for(const [file,bank] of Object.entries(files).sort(([a],[b])=>a.localeCompare(b))){
    const fail=(why:string):never=>{throw new Error("Approved sound-play bank "+file+": "+why);};
    if(!object(bank))throw fail("Expected an object");
    const {schemaVersion,status,id,language,mode,tasks}=bank;
    if(schemaVersion!==1 || status!=="approved")throw fail("Only reviewed schemaVersion 1 banks may be loaded");
    if(!stableId(id)||bankIds.has(id))throw fail("Missing or duplicate bank ID");
    if(language!=="sv"&&language!=="fi")throw fail("Unsupported language in this adapter slice");
    if(mode!=="sentence"&&mode!=="syllables")throw fail("Unsupported mode in this adapter slice");
    if(!Array.isArray(tasks)||!tasks.length)throw fail("Empty or invalid task bank");
    bankIds.add(id);
    let category:RegisteredSoundPlayRound["category"];
    if(bank.category!==undefined){
      const c=bank.category;
      if(!object(c)||!stableId(c.id)||!text(c.label))throw fail("Invalid localized category");
      category={id:c.id,label:c.label.trim()};
      const categoryKey=JSON.stringify([language,category.id]);
      const prior=categories.get(categoryKey);
      if(prior&&(prior.label!==category.label||prior.mode!==mode))throw fail("Conflicting category label or mode");
      categories.set(categoryKey,{label:category.label,mode});
    }
    for(const task of tasks as unknown[]){
      if(!object(task))throw fail("Expected a task object");
      const {id:taskId,spokenPrompt,answer,answerUnits}=task;
      if(!stableId(taskId)||taskIds.has(taskId))throw fail("Missing or duplicate task ID");
      if(!text(spokenPrompt)||typeof answer!=="number"||!Number.isInteger(answer)||answer<1||
        !Array.isArray(answerUnits)||answerUnits.length!==answer||
        !answerUnits.every((part:unknown)=>text(part)&&!/\s/u.test(part))||
        normalize(answerUnits.join(mode==="sentence"?" ":""))!==normalize(spokenPrompt))
        throw fail("Invalid count facit or boundaries: "+taskId);
      if(Object.keys(task).some(k=>!["id","spokenPrompt","answer","answerUnits"].includes(k)))
        throw fail("Unsupported count task field: "+taskId);
      const promptKey=JSON.stringify([language,mode,key(spokenPrompt,language)]);
      if(prompts.has(promptKey))throw fail("Duplicate exercise: "+taskId);
      taskIds.add(taskId);prompts.add(promptKey);
      const cue=spokenPrompt.trim().normalize("NFC");
      result.push({language,mode,category,round:[
        mode==="sentence"&&!/[.!?]$/u.test(cue)?cue+".":cue,String(answer),[],{
          oralTaskId:taskId,stage:mode,taps:answer,
          unit:language==="sv"?(mode==="sentence"?"ord":"stavelser"):(mode==="sentence"?"words":"syllables"),
          spokenSegments:[...answerUnits],
        },
      ]});
    }
  }
  return result;
}
export function categoriesFor(entries:readonly RegisteredSoundPlayRound[],language:ContentLanguage){
  const result=new Map<string,{id:string;label:string;mode:CountMode}>();
  for(const entry of entries)if(entry.language===language&&entry.category)
    result.set(entry.category.id,{...entry.category,mode:entry.mode});
  return [...result.values()];
}
// Existing explicit banks stay authoritative; do not silently discard overlaps.
export function mergeApprovedCountRounds(existing:SoundPlayRound[],entries:readonly RegisteredSoundPlayRound[],
  language:ContentLanguage,mode:PracticeMode,categoryId?:string):SoundPlayRound[]{
  const selected=entries.filter(e=>e.language===language&&(e.mode===mode||mode==="all"||mode==="course"));
  if(!selected.length)return categoryId===undefined?existing:[];
  const ids=new Set(existing.map(r=>r[3]?.oralTaskId).filter(Boolean));
  const keys=new Set(existing.filter(r=>modeOf(r)).map(r=>JSON.stringify([modeOf(r),key(r[0],selected[0].language)])));
  for(const e of selected){
    const id=e.round[3]!.oralTaskId,prompt=JSON.stringify([e.mode,key(e.round[0],e.language)]);
    if(!id||ids.has(id)||keys.has(prompt))throw new Error("Approved count task overlaps active bank: "+id);
    ids.add(id);keys.add(prompt);
  }
  if(categoryId!==undefined)return selected.filter(e=>e.mode===mode&&e.category?.id===categoryId).map(e=>e.round);
  return [...existing,...selected.map(e=>e.round)];
}
