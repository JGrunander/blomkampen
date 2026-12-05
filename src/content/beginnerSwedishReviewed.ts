import manifest from "./beginnerSwedishReviewed.json";
import { beginnerSwedishWords } from "./beginnerWords";
import { makeBeginnerLevelBanks, type BeginnerLevel, type Candidate } from "./beginnerThreeLevelPolicy";
export const beginnerTaskId = (level: BeginnerLevel, word: string) => "beginner.sv."+level+"."+word.normalize("NFC").toLocaleLowerCase("sv");
export const reviewedSwedishBeginnerIds = manifest.rows.map(row => row.id);
const alphabet = /^[A-ZÅÄÖ]$/u;
function candidates(level: BeginnerLevel): Candidate[] {
 return manifest.rows.filter(row => row.level === level).map(row => {
  if(row.id!==beginnerTaskId(level,row.word)||row.incorrectKeys.length!==2||[...row.word,...row.incorrectKeys].some(letter=>!alphabet.test(letter))||(level==="hard"&&(!row.nearSoundKey||!row.incorrectKeys.includes(row.nearSoundKey)))) throw new Error("Invalid reviewed beginner row: "+row.id);
  return {word:row.word,clue:row.clue,incorrectKeys:[row.incorrectKeys[0],row.incorrectKeys[1]]};
 });
}
const easy=candidates("easy");
if(JSON.stringify(easy.map(({word,clue})=>({word,clue})))!==JSON.stringify(beginnerSwedishWords)) throw new Error("Reviewed Easy source does not match existing 50-word bank");
export const reviewedSwedishBeginnerBanks=makeBeginnerLevelBanks(easy,candidates("medium"),candidates("hard"));
if(new Set(reviewedSwedishBeginnerIds).size!==150||new Set(manifest.rows.map(row=>row.word)).size!==150)throw new Error("Invalid Swedish beginner manifest");
