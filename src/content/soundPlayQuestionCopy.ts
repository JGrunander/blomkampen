import type { ContentLanguage } from "./validation";
import type { SoundPlayRound } from "./swedishSoundPlayWords";
import { soundRoundStage } from "./soundRoundQueue";
import {soundPlayHelp} from './soundPlayHelpCopy';

// Only display the exercise question; the source prompt remains intact for speech and scoring.
const stages = ["listen","rhyme","sentence","syllables","quantity","compounds","removePart","onset","oddOnset","ending","phonemes","first","middle","last","letter","readWord"] as const;
type Stage = typeof stages[number];
const questions: Record<ContentLanguage, readonly string[]> = {
  "sv": [
    "Vad är det som låter?",
    "Vad rimmar på?",
    "Hur många ord hör du?",
    "Hur många stavelser hör du?",
    "Vilket ord hör du?",
    "Vad blir orden tillsammans?",
    "Vad blir kvar?",
    "Vilket börjar med samma ljud?",
    "Vilket börjar annorlunda?",
    "Vilket slutar med samma ljud?",
    "Vilket ord bildar ljuden?",
    "Vilket ord hörde du först?",
    "Vilket ord hörde du i mitten?",
    "Vilket ord hörde du sist?",
    "Vilken bokstav börjar ordet på?",
    "Läs ordet och välj rätt bild"
  ],
  "en": [
    "What is making that sound?",
    "What rhymes with?",
    "How many words do you hear?",
    "How many syllables do you hear?",
    "Which word do you hear?",
    "What do the words make together?",
    "What is left?",
    "Which starts with the same sound?",
    "Which starts differently?",
    "Which ends with the same sound?",
    "What word do the sounds make?",
    "Which word did you hear first?",
    "Which word did you hear in the middle?",
    "Which word did you hear last?",
    "Which letter does the word start with?",
    "Read the word and choose the picture"
  ],
  "fi": [
    "Mikä pitää ääntä?",
    "Mikä rimmaa kuullun sanan kanssa?",
    "Kuinka monta sanaa kuulet?",
    "Kuinka monta tavua kuulet?",
    "Minkä sanan kuulet?",
    "Mikä sana muodostuu?",
    "Mikä sana jää jäljelle?",
    "Mikä alkaa samalla äänteellä?",
    "Mikä alkaa eri äänteellä?",
    "Mikä päättyy samaan äänteeseen?",
    "Mikä sana muodostuu äänteistä?",
    "Minkä sanan kuulit ensin?",
    "Minkä sanan kuulit keskellä?",
    "Minkä sanan kuulit viimeisenä?"
  ],
  "nb": [
    "Hva lager lyden?",
    "Hva rimer på?",
    "Hvor mange ord hører du?",
    "Hvor mange stavelser hører du?",
    "Hvilket ord hører du?",
    "Hvilket ord blir delene til?",
    "Hva blir igjen?",
    "Hvilket begynner med samme lyd?",
    "Hvilket begynner annerledes?",
    "Hvilket slutter med samme lyd?",
    "Hvilket ord blir lydene til?",
    "Hvilket ord hørte du først?",
    "Hvilket ord hørte du i midten?",
    "Hvilket ord hørte du sist?"
  ],
  "da": [
    "Hvad laver lyden?",
    "Hvad rimer på?",
    "Hvor mange ord hører du?",
    "Hvor mange stavelser hører du?",
    "Hvilket ord hører du?",
    "Hvilket ord bliver delene til?",
    "Hvad bliver tilbage?",
    "Hvilket begynder med samme lyd?",
    "Hvilket begynder anderledes?",
    "Hvilket slutter med samme lyd?",
    "Hvilket ord danner lydene?",
    "Hvilket ord hørte du først?",
    "Hvilket ord hørte du i midten?",
    "Hvilket ord hørte du sidst?"
  ],
  "de": [
    "Was macht dieses Geräusch?",
    "Was reimt sich darauf?",
    "Wie viele Wörter hörst du?",
    "Wie viele Silben hörst du?",
    "Welches Wort hörst du?",
    "Welches Wort entsteht daraus?",
    "Was bleibt übrig?",
    "Was beginnt mit demselben Laut?",
    "Was beginnt anders?",
    "Was endet mit demselben Laut?",
    "Welches Wort bilden die Laute?",
    "Welches Wort hast du zuerst gehört?",
    "Welches Wort hast du in der Mitte gehört?",
    "Welches Wort hast du zuletzt gehört?"
  ],
  "es": [
    "¿Qué produce ese sonido?",
    "¿Qué palabra rima?",
    "¿Cuántas palabras oyes?",
    "¿Cuántas sílabas oyes?",
    "¿Qué palabra oyes?",
    "¿Qué palabra forman juntas?",
    "¿Qué queda?",
    "¿Cuál empieza con el mismo sonido?",
    "¿Cuál empieza diferente?",
    "¿Cuál termina con el mismo sonido?",
    "¿Qué palabra forman los sonidos?",
    "¿Qué palabra oíste primero?",
    "¿Qué palabra oíste en medio?",
    "¿Qué palabra oíste al final?"
  ],
  "fr": [
    "Qu'est-ce qui fait ce bruit ?",
    "Qu'est-ce qui rime ?",
    "Combien de mots entends-tu ?",
    "Combien de syllabes entends-tu ?",
    "Quel mot entends-tu ?",
    "Quel mot forment-ils ensemble ?",
    "Que reste-t-il ?",
    "Lequel commence par le même son ?",
    "Lequel commence différemment ?",
    "Lequel finit par le même son ?",
    "Quel mot forment les sons ?",
    "Quel mot as-tu entendu en premier ?",
    "Quel mot as-tu entendu au milieu ?",
    "Quel mot as-tu entendu en dernier ?"
  ],
  "sr": [
    "Шта производи тај звук?",
    "Која реч се римује?",
    "Колико речи чујеш?",
    "Колико слогова чујеш?",
    "Коју реч чујеш?",
    "Која реч настаје спајањем?",
    "Шта остаје?",
    "Која реч почиње истим гласом?",
    "Која реч почиње другачије?",
    "Која реч се завршава истим гласом?",
    "Коју реч чине ови гласови?",
    "Коју реч си прво чуо?",
    "Коју реч си чуо у средини?",
    "Коју реч си чуо последњу?"
  ],
  "zh-Hans": [
    "是什么在发出声音？",
    "哪个词押韵？",
    "你听到了几个词？",
    "你听到了几个音节？",
    "你听到了哪个词？",
    "合起来是什么词？",
    "去掉一部分后剩什么？",
    "哪个词的开头声音相同？",
    "哪个词的开头声音不同？",
    "哪个词的结尾声音相同？",
    "这些声音组成哪个词？",
    "你第一个听到哪个词？",
    "你中间听到哪个词？",
    "你最后听到哪个词？"
  ],
  "ja": [
    "何の音がする？",
    "おわりの音が似ているのは？",
    "ことばはいくつ聞こえた？",
    "拍（モーラ）はいくつ？",
    "どのことばが聞こえた？",
    "合わせると何のことば？",
    "何が残る？",
    "はじめの音が同じなのは？",
    "はじめの音が違うのは？",
    "おわりの音が同じなのは？",
    "音をつなぐと何のことば？",
    "最初に聞いたことばは？",
    "真ん中に聞いたことばは？",
    "最後に聞いたことばは？"
  ],
  "ko": [
    "무슨 소리가 나나요?",
    "어떤 말이 운이 맞나요?",
    "몇 개의 말을 들었나요?",
    "음절을 몇 개 들었나요?",
    "어떤 말을 들었나요?",
    "합치면 어떤 말이 되나요?",
    "무엇이 남나요?",
    "첫소리가 같은 말은?",
    "첫소리가 다른 말은?",
    "끝소리가 같은 말은?",
    "소리를 합치면 어떤 말이 되나요?",
    "처음 들은 말은?",
    "가운데 들은 말은?",
    "마지막에 들은 말은?"
  ]
};
const replay: Record<ContentLanguage, readonly [string,string,string,string,string]> = {
  "sv": [
    "Hör ljudet",
    "Hör ordet",
    "Hör meningen",
    "Hör orden",
    "Hör ljuden"
  ],
  "en": [
    "Listen to the sound",
    "Listen to the word",
    "Listen to the sentence",
    "Listen to the words",
    "Listen to the sounds"
  ],
  "fi": [
    "Kuuntele ääni",
    "Kuuntele sana",
    "Kuuntele lause",
    "Kuuntele sanat",
    "Kuuntele äänteet"
  ],
  "nb": [
    "Hør lyden",
    "Hør ordet",
    "Hør setningen",
    "Hør ordene",
    "Hør lydene"
  ],
  "da": [
    "Hør lyden",
    "Hør ordet",
    "Hør sætningen",
    "Hør ordene",
    "Hør lydene"
  ],
  "de": [
    "Hör das Geräusch",
    "Hör das Wort",
    "Hör den Satz",
    "Hör die Wörter",
    "Hör die Laute"
  ],
  "es": [
    "Escucha el sonido",
    "Escucha la palabra",
    "Escucha la frase",
    "Escucha las palabras",
    "Escucha los sonidos"
  ],
  "fr": [
    "Écoute le son",
    "Écoute le mot",
    "Écoute la phrase",
    "Écoute les mots",
    "Écoute les sons"
  ],
  "sr": [
    "Слушај звук",
    "Слушај реч",
    "Слушај реченицу",
    "Слушај речи",
    "Слушај гласове"
  ],
  "zh-Hans": [
    "听声音",
    "听词语",
    "听句子",
    "听词语",
    "听语音"
  ],
  "ja": [
    "音を聞く",
    "ことばを聞く",
    "文を聞く",
    "ことばを聞く",
    "音を聞く"
  ],
  "ko": [
    "소리 듣기",
    "낱말 듣기",
    "문장 듣기",
    "낱말들 듣기",
    "소리들 듣기"
  ]
};

function visibleStage(round: SoundPlayRound, trainingMode: string): Stage {
  const stage = soundRoundStage(round);
  if (stage === "memory" || stage === "first" || stage === "middle" || stage === "last") {
    const position = round[3]?.position ?? (trainingMode === "first" ? 0 : trainingMode === "middle" ? 1 : trainingMode === "last" ? 2 : undefined);
    if (position === 0) return "first";
    // The second of two heard words is last, not middle.
    if (position === 1 && round[3]?.sequence?.length === 2) return "last";
    if (position === 1) return "middle";
    if (position === 2) return "last";
    // Legacy tasks lacking position metadata get a neutral question, never the sequence.
    return "first";
  }
  if (stage === "blend") return "compounds";
  if (stages.includes(stage as Stage)) return stage as Stage;
  return "listen";
}

export function questionForSoundRound(language: ContentLanguage, round: SoundPlayRound, trainingMode: string): string {
  return questions[language][stages.indexOf(visibleStage(round, trainingMode))];
}

export function helpForSoundRound(language: ContentLanguage, round: SoundPlayRound, trainingMode: string): string {
  return soundPlayHelp[language][stages.indexOf(visibleStage(round, trainingMode))];
}

export function replayLabelForSoundRound(language: ContentLanguage, round: SoundPlayRound, trainingMode: string): string {
  const stage = visibleStage(round, trainingMode);
  if (stage === "readWord") return language === "sv" ? "Hör frågan" : "Listen to the task";
  const type = stage === "listen" ? 0
    : stage === "sentence" ? 2
    : stage === "compounds" || stage === "removePart" || stage === "oddOnset" || stage === "first" || stage === "middle" || stage === "last" ? 3
    : stage === "phonemes" ? 4
    : 1;
  return replay[language][type];
}
