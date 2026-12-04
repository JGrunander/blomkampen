/**
 * Is09 Bornholmslek: isolated preparation of 204 Icelandic oral exercises.
 * This is an AUTHORING INTAKE, not a ContentLanguage registration or playable
 * bank. Do not import it into playableSoundRounds/localSoundPlay before the
 * independently verified is-IS voice, child-readable picture, browser and
 * physical iPad acceptance gates have passed.
 *
 * It preserves explicitly authored oral units. It does not derive syllables
 * from spelling, word counts from whitespace, or phonemes from final letters.
 */
import oral from "./soundPlay/is-source.json";
import onset from "./soundPlay/is-onset-draft.json";
import blend from "./soundPlay/is-blend-draft.json";
import rhyme from "./soundPlay/is-rhyme-draft.json";
import ending from "./soundPlay/is-ending-draft.json";
import oddOnset from "./soundPlay/is-odd-onset-draft.json";
import removePart from "./soundPlay/is-remove-part-draft.json";

export type IcelandicDraftMoment =
  | "sentence" | "syllables" | "onset" | "blend" | "rhyme" | "ending" | "odd-onset" | "remove-part";

export interface IcelandicOralIntakeCandidate {
  id: string;
  locale: "is-IS";
  moment: IcelandicDraftMoment;
  /** A textual reference for the future recorded or reviewed audio cue.
   *  NEVER render this in the active question before audio playback. */
  spokenReference: string;
  answer: string;
  /** Human-authored spoken units; only set where the source supplies them. */
  referenceUnits: string[];
  /** Three semantic picture options for picture-choice moments; empty for taps. */
  pictures: {word: string; picture: string}[];
  count: number | null;
  /** Explicit hold: no voice recording or visual/gameplay acceptance exists. */
  voiceAccepted: false;
  pictureAccepted: false;
  browserAccepted: false;
  ipadAccepted: false;
  playable: false;
}

function requireDraft(source: {language: string; status: string}, moment: string) {
  if (source.language !== "is" || source.status !== "source-draft-not-playable")
    throw new Error(`Icelandic ${moment} requires an unapproved source draft`);
}
function candidate(
  moment: IcelandicDraftMoment, index: number, spokenReference: string,
  answer: string, referenceUnits: string[], pictures: {word:string;picture:string}[],
  count: number | null
): IcelandicOralIntakeCandidate {
  if (!spokenReference || !answer || referenceUnits.some(x=>!x))
    throw new Error(`Invalid Icelandic ${moment} source at ${index}`);
  if (count !== null && (count < 1 || count !== referenceUnits.length))
    throw new Error(`Icelandic ${moment} oral count mismatch at ${index}`);
  if (pictures.length !== 0 && (pictures.length !== 3 ||
      new Set(pictures.map(x=>x.word)).size !== 3 ||
      new Set(pictures.map(x=>x.picture)).size !== 3))
    throw new Error(`Ambiguous Icelandic ${moment} picture choice at ${index}`);
  return {
    id: `is-${moment}-${String(index+1).padStart(3,"0")}`,
    locale: "is-IS", moment, spokenReference, answer,
    referenceUnits, pictures, count,
    voiceAccepted: false, pictureAccepted: false,
    browserAccepted: false, ipadAccepted: false, playable: false
  };
}
type PictureTask = {answer: string; distractors: string[]; cue?:string; parts?: string[]};
type PictureWord = {word:string; picture:string};
function pictureCandidates(
  moment: "onset"|"blend"|"rhyme"|"ending",
  tasks: readonly PictureTask[], words: readonly PictureWord[]
) {
  const pictures = new Map(words.map(row=>[row.word,row.picture]));
  return tasks.map((task,index)=>{
    const options = [task.answer,...task.distractors].map(word=>{
      const picture=pictures.get(word);
      if (!picture) throw new Error(`Unresolved Icelandic picture ${word}`);
      return {word,picture};
    });
    const units=task.parts ? [...task.parts] : [];
    const cue=task.parts ? task.parts.join(" … ") : task.cue;
    if (!cue) throw new Error(`Unreviewed Icelandic audio cue ${moment}/${index}`);
    return candidate(moment,index,cue,task.answer,units,options,null);
  });
}

/** Source-only integration handoff. Not used by any public game route. */
export function icelandicOralIntake(): IcelandicOralIntakeCandidate[] {
  for (const [source,name] of [
    [oral,"oral"],[onset,"onset"],[blend,"blend"],[rhyme,"rhyme"],[ending,"ending"],
    [oddOnset,"odd-onset"],[removePart,"remove-part"]
  ] as const) requireDraft(source,name);
  const sentences=oral.sentences.map((row,i)=>{
    if (row.tokens.join(" ")+ "." !== row.text)
      throw new Error(`Isländsk mening matchar inte talade enheter: ${row.text}`);
    return candidate("sentence",i,row.text,String(row.count),[...row.tokens],[],row.count);
  });
  const syllables=oral.syllables.map((row,i)=>{
    if (row.segments.join("") !== row.word)
      throw new Error(`Isländsk stavelsekälla avviker: ${row.word}`);
    return candidate("syllables",i,row.word,String(row.count),[...row.segments],[],row.count);
  });
  const onsetRows=onset.soundGroups.flatMap(g=>g.words);
  const rhymeRows=rhyme.groups.flatMap(g=>g.items);
  const endingRows=ending.endingGroups.flatMap(g=>g.items);
  const entries=[
    ...sentences,...syllables,
    ...pictureCandidates("onset",onset.tasks,onsetRows),
    ...pictureCandidates("blend",blend.tasks,blend.items),
    ...pictureCandidates("rhyme",rhyme.tasks,rhymeRows),
    ...pictureCandidates("ending",ending.tasks,endingRows),
    ...oddOnset.tasks.map((x,j)=>candidate("odd-onset",j,x.spokenReference,x.answer,
      [...x.spokenWords],x.pictures.map(p=>({word:p.word,picture:p.picture})),null)),
    ...removePart.tasks.map((x,j)=>candidate("remove-part",j,x.spokenReference,x.answer,
      [x.compoundWord,x.removedSpokenPart],x.pictures.map(p=>({word:p.word,picture:p.picture})),null))
  ];
  if (entries.length !== 204 || new Set(entries.map(x=>x.id)).size !== 204 ||
      entries.some(x=>x.playable || x.voiceAccepted || x.browserAccepted || x.ipadAccepted))
    throw new Error("Icelandic intake was mistakenly enabled or lost source exercises");
  return entries;
}
