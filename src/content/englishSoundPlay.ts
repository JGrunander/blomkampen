import {englishPictureContrastKey} from "./englishPictureContrast";
import {englishMemoryExcludedWords} from "./englishMemoryPolicy";
import {britishSoundWords} from "./britishSoundWords";
import pictureBank from "./englishSoundPlayPictures.json";
import type { SoundPlayMode, SoundPlayRound } from "./swedishSoundPlayWords";

export const englishModes = [
  { value: "course", label: "Step by step" },
  { value: "all", label: "Mixed practice" },
  { value: "listen", label: "Recognise the sound" },
  { value: "sentence", label: "Count spoken words" },
  { value: "syllables", label: "Clap syllables" },
  { value: "compounds", label: "Put words together" },
  { value: "removePart", label: "Take away a part" },
  { value: "ending", label: "Last sounds" },
  { value: "memory", label: "Separate game · Listening memory" },
  { value: "rhyme", label: "Rhyming words" },
  { value: "onset", label: "First sounds" },
  { value: "oddOnset", label: "Which word begins differently?" },
  { value: "letter", label: "Find the letter" },
  { value: "readWord", label: "Read the word" },
  { value: "first", label: "Listen – first" },
  { value: "middle", label: "Listen – middle" },
  { value: "last", label: "Listen – last" },
] as const;

export const englishMemoryWords = Object.keys(pictureBank).filter(word => !englishMemoryExcludedWords.has(word));
const britishPictures = Object.fromEntries(Object.entries(britishSoundWords).filter(([word])=>word in pictureBank).map(([word,name])=>[name,(pictureBank as Record<string,string>)[word]]));
export const englishPictures: Record<string, string> = {...britishPictures, ...pictureBank, rain: "🌧️", clock: "🕰️", piano: "🎹", cup: "☕", pan: "🍳", snow: "❄️"};

const prompts = {
  rhyme: [["hat", "cat"], ["tree", "bee"], ["goat", "boat"], ["car", "star"], ["chair", "bear"], ["fog", "frog"],
    ["cake","snake"],
    ["stair","pear"],
    ["light","kite"],
    ["clock","sock"],
    ["dish","fish"],
    ["spoon","moon"],
    ["rose","nose"],
    ["coat","goat"],
    ["wig","pig"],
    ["fox","box"],
    ["king","ring"],
    ["truck","duck"],
    ["tail","whale"],
    ["door","four"],
    ["seal","wheel"],
    ["lock","rock"],
    ["feet","seat"],
    ["hook","book"]],
  onset: [["mouse", "moon"], ["feather", "fish"], ["sun", "sock"], ["pen", "pig"], ["duck", "dog"], ["lamp", "leaf"],
    ["shoe","shell"],
    ["cheese","chair"],
    ["thumb","thread"],
    ["water","wheel"],
    ["kite","key"],
    ["grape","goat"],
    ["nut","nose"],
    ["rabbit","ring"],
    ["zoo","zebra"],
    ["yawn","yarn"],
    ["jam","jellyfish"],
    ["van","violin"],
    ["tent","tiger"],
    ["hat","hammer"],
    ["bed","bear"],
    ["ladder","lemon"],
    ["panda","pear"],
    ["seal","sun"]],
  blend: [["snow and man", "snowman"], ["sun and flower", "sunflower"], ["butter and fly", "butterfly"], ["rain and bow", "rainbow"], ["foot and ball", "football"], ["tooth and brush", "toothbrush"],
    ["star and fish","starfish"],
    ["pan and cake","pancake"],
    ["cup and cake","cupcake"],
    ["pop and corn","popcorn"],
    ["water and melon","watermelon"],
    ["pine and apple","pineapple"],
    ["basket and ball","basketball"],
    ["base and ball","baseball"],
    ["snow and flake","snowflake"],
    ["lady and bug","ladybug"],
    ["honey and bee","honeybee"],
    ["rain and coat","raincoat"],
    ["book and mark","bookmark"],
    ["back and pack","backpack"],
    ["motor and cycle","motorcycle"],
    ["hand and bag","handbag"],
    ["flash and light","flashlight"],
    ["door and bell","doorbell"]],
} as const;

function buildSoundRounds(mode: SoundPlayMode): SoundPlayRound[] {
  const rounds: SoundPlayRound[] = [];
  for (let index = 0; index < prompts.rhyme.length; index++) {
    for (const kind of ["rhyme", "onset", "blend"] as const) {
      if (mode !== "all" && mode !== kind) continue;
      const bank = prompts[kind];
      const [cue, answer] = bank[index];
      const options: string[] = [bank[(index + 1) % bank.length][1], bank[(index + 2) % bank.length][1]];
      options.splice((index + ["rhyme", "onset", "blend"].indexOf(kind)) % 3, 0, answer);
      const question = kind === "rhyme" ? `What rhymes with ${cue}?`
        : kind === "onset" ? `Which word starts with the same sound as ${cue}?`
        : `What word do you get when you put ${cue} together?`;
      rounds.push([question, answer, options]);
    }
  }
  return rounds;
}

const positionModes = ["first", "middle", "last"] as const;
const words = englishMemoryWords;
// Each anchor starts with the same spoken sound as the pictured answer.
const initialSoundGroups = [
  ["bear", "baby bag bake baker baking balance balcony balloon bamboo band bandage bang banjo bank banner barber bark barn barrel basket bat bath batter beach bead beak beam bean beard beast beat beetle bell belt bench bend berry best bib bicycle"],
  ["moon", "machine magic magnet mail mailbox make maker mall mallet mammal man mango many map marble march mare mark marker market marsh mask mast mat match mate math maze meal mean measure medal meet melon melt member memory mend menu merry"],
  ["fish", "fabric face fact factory fade fail fair fairy fake fall family famous fan fancy fang farm farmer far fast fasten fat father fault feast feather feed feel feet fence fern fetch few fiddle field fig file fill film fin find"],
  ["leaf", "label lace lack lad lady lake lamb land lane language lap large lark lash lasso late later laugh launch laundry lava lawn lay layer lazy lead leader leak lean leap learn leash leather leave left leg legend lend lens less"],
  ["pig", "pace pack packet pad paddle page pail paint painter pair palace pale palm pan panel panic paper parade parcel park part party pass pasta paste past patch path patter pause pave paw pay pea peach peak peel peer pellet petal"],
  ["ring", "race racket radar radish raft rag rail railway rain raise rake rally ram ramp ranch rang rank rap rapid rare rash rasp rat rate rattle ray reach read ready real reason rebel recall recess red reef reel relax relay rest"],
] as const;
const extraOnsets: SoundPlayRound[] = initialSoundGroups.flatMap(([answer, cues], group) =>
  cues.split(" ").map((cue, index): SoundPlayRound => {
    const options: string[] = [
      initialSoundGroups[(group + 1 + index % 2) % initialSoundGroups.length][0],
      initialSoundGroups[(group + 3 + index % 2) % initialSoundGroups.length][0],
    ];
    options.splice(index % 3, 0, answer);
    return [`Which word starts with the same sound as ${cue}?`, answer, options];
  }),
);
const soundRounds = [...buildSoundRounds("all"), ...extraOnsets];
const listeningCount = 2618 - soundRounds.length;

const listening = Array.from({ length: listeningCount }, (_, index) => {
  const mode = positionModes[index % 3];
  const target = index * 137 % words.length;
  const cycle = Math.floor(index / words.length);
  const answer = words[target];
  let left = (target + 151 + cycle * 23) % words.length;
  while (englishPictureContrastKey(words[left]) === englishPictureContrastKey(answer)) left = (left + 1) % words.length;
  const other = words[left];
  let right = (target + 613 + cycle * 47) % words.length;
  while ([answer, other].some(word => englishPictureContrastKey(word) === englishPictureContrastKey(words[right]))) right = (right + 1) % words.length;
  const third = words[right];
  const sequence = [other, third];
  sequence.splice(index % 3, 0, answer);
  const options = [third, other];
  options.splice(Math.floor(index / 3) % 3, 0, answer);
  const position = mode === "middle" ? "in the middle" : mode;
  const round: SoundPlayRound = [`Which picture is named ${position}? ${sequence.join(". ")}.`, answer, options, {sequence, position: index % 3 as 0 | 1 | 2, stage: "memory"}];
  return { mode, round };
});

export function englishRounds(mode: SoundPlayMode): SoundPlayRound[] {
  if (mode === "all") {
    return soundRounds.flatMap((round, index) => {
      const from = Math.floor(index * listening.length / soundRounds.length);
      const to = Math.floor((index + 1) * listening.length / soundRounds.length);
      return [round, ...listening.slice(from, to).map(item => item.round)];
    });
  }
  if (mode === "first" || mode === "middle" || mode === "last") {
    return listening.filter(item => item.mode === mode).map(item => item.round);
  }
  return mode === "onset" ? [...buildSoundRounds(mode), ...extraOnsets] : buildSoundRounds(mode);
}
