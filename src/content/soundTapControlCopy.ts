import type {ContentLanguage} from "./validation";
import type {SoundPlayRound} from "./swedishSoundPlayWords";

type Unit = NonNullable<SoundPlayRound[3]>["unit"];
type ControlPhrase = readonly [action: string, progress: string];
type LocalePhrases = {words: ControlPhrase; syllables: ControlPhrase; mora?: ControlPhrase};

/**
 * Localized, CHILD-facing counting controls shared by Räkna ord and
 * Klappa stavelser, including their appearances in All and Course.
 * No word/answer is shown by the counter.
 */
export const tapControlPhrases: Record<ContentLanguage, LocalePhrases> = {
  sv: {words: ["Tryck här", "Du har tryckt"], syllables: ["Klappa här", "Du har klappat"]},
  en: {words: ["Tap here", "You tapped"], syllables: ["Clap here", "You clapped"]},
  fi: {words: ["Napauta tästä", "Napautit"], syllables: ["Taputa tästä", "Taputit"]},
  nb: {words: ["Trykk her", "Du har trykket"], syllables: ["Klapp her", "Du har klappet"]},
  da: {words: ["Tryk her", "Du har trykket"], syllables: ["Klap her", "Du har klappet"]},
  es: {words: ["Pulsa aquí", "Has pulsado"], syllables: ["Da una palmada", "Has dado palmadas"]},
  fr: {words: ["Appuie ici", "Tu as appuyé"], syllables: ["Frappe ici", "Tu as frappé"]},
  de: {words: ["Hier tippen", "Du hast getippt"], syllables: ["Hier klatschen", "Du hast geklatscht"]},
  sr: {words: ["Притисни овде", "Притиснуто"], syllables: ["Пљесни овде", "Пљеснуто"]},
  "zh-Hans": {words: ["点这里", "已点击"], syllables: ["拍一下", "已拍手"]},
  ja: {words: ["ここを押す", "押した回数"], syllables: ["たたく", "たたいた回数"], mora: ["拍をたたく", "たたいた回数"]},
  ko: {words: ["여기를 눌러요", "누른 횟수"], syllables: ["박수 치기", "박수 친 횟수"]},
};

const undoPhrases: Record<ContentLanguage, readonly [words: string, syllables: string]> = {
 sv:["Ångra ett tryck","Ångra en klappning"],
 en:["Undo one tap","Undo one clap"],
 fi:["Peru yksi napautus","Peru yksi taputus"],
 nb:["Angre ett trykk","Angre ett klapp"],
 da:["Fortryd ét tryk","Fortryd ét klap"],
 de:["Ein Tippen rückgängig machen","Ein Klatschen rückgängig machen"],
 es:["Deshacer una pulsación","Deshacer una palmada"],
 fr:["Annuler un appui","Annuler un claquement de mains"],
 sr:["Поништи један притисак","Поништи један пљесак"],
 "zh-Hans":["撤销一次点击","撤销一次拍手"],
 ja:["1回分のタップを戻す","1回分の拍手を戻す"],
 ko:["누르기 한 번 취소","박수 한 번 취소"],
};

export function tapControlsFor(language: ContentLanguage, unit: Unit): {action: string; progress: string; undo: string} {
  const copy = tapControlPhrases[language];
  const wording = unit === "ord" || unit === "words" ? copy.words
    : unit === "mora" ? (copy.mora ?? copy.syllables)
    : copy.syllables;
  return {action: wording[0], progress: wording[1], undo: undoPhrases[language][unit === "ord" || unit === "words" ? 0 : 1]};
}
