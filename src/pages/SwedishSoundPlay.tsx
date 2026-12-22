import RoundUndoButton from "@/components/RoundUndoButton";
import { NEW_WORD_UNDO_MS, useNewWordUndo } from "@/hooks/useNewWordUndo";
import { soundPlayDisplayName } from '@/content/soundPlayDisplayName';
import {finnishPictureOverrides} from "@/content/finnishListeningPath";
import {objectSound, objectSoundCopy} from "@/content/objectSoundPlay";
import { localSoundPlay } from "@/content/localSoundPlay";
import { beginnerWords } from "@/content/beginnerWords";
import { soundChallengeVoiceCopy, soundChallengePictureLabel } from "@/content/soundChallengeVoiceCopy";
import {tapControlsFor} from "@/content/soundTapControlCopy";
import {soundTapReveal} from "@/content/soundTapReveal";
import {helpForSoundRound, questionForSoundRound, replayLabelForSoundRound} from "@/content/soundPlayQuestionCopy";
import type { ContentLanguage } from "@/content/validation";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, Volume2 } from "lucide-react";
import { cancelSpeech, speakText } from "@/utils/speechHelper";
import FlowerDisplay, { type FlowerType, type PotType } from "@/components/FlowerDisplay";
import HintOffer from "@/components/HintOffer";
import { soundPlayIllustration } from "@/content/soundPlayPictureBank";
import { soundPlayWordPictureIds } from "@/content/soundPlayWordPictureIds";

function wordIllustration(language: "sv" | "en", word: string): string | undefined {
  const conceptId = soundPlayWordPictureIds[language][word];
  return conceptId ? soundPlayIllustration(conceptId) : undefined;
}
import { SoundPictureLabel } from "@/components/SoundPictureLabel";
import { Button } from "@/components/ui/button";

import { soundPlayPictures as pictures, soundPlayText, type SoundPlayRound } from "@/content/swedishSoundPlayWords";
import type { PracticeMode as SoundPlayMode } from "@/content/swedishListeningPath";
import { createSoundPlayDeck, soundRoundIdentity, soundRoundStage } from "@/content/soundRoundQueue";
import {advanceBlendProgress,blendLevelForRound,initialBlendProgress,shortSoundPrompt,type BlendLevel} from "@/content/soundPlayAdaptive";
import { playableSoundRounds } from "@/content/playableSoundRounds";
import { approvedSoundPlayBankEntries } from "@/content/approvedSoundPlayBanks";
import type { SoundCategorySelection } from "@/components/SoundPlayModePicker";
const approvedCategoryByTask = new Map(approvedSoundPlayBankEntries.filter(e=>e.category).map(e=>[e.round[3]?.oralTaskId,e.category!.id] as const));
import { objectSoundRounds } from "@/content/objectSoundPlay";
import {swedishChallengeSpokenPrompt} from "@/content/swedishOralChallenges";
import {englishChallengeSpokenPrompt} from "@/content/englishOralChallenges";
import {finnishChallengeSpokenPrompt} from "@/content/finnishOralChallenges";
import {norwegianChallengeSpokenPrompt} from "@/content/norwegianOralChallenges";
import {danishChallengeSpokenPrompt} from "@/content/danishOralChallenges";
import {spanishChallengeSpokenPrompt,spanishChallengePictureOverrides} from "@/content/spanishOralChallenges";
import {frenchChallengeSpokenPrompt,frenchChallengePictureOverrides} from "@/content/frenchOralChallenges";
import {germanChallengeSpokenPrompt,germanChallengePictureOverrides} from "@/content/germanOralChallenges";
import {serbianChallengeSpokenPrompt,serbianChallengePictureOverrides} from "@/content/serbianOralChallenges";
import {chineseChallengeSpokenPrompt,chineseChallengePictureOverrides} from "@/content/chineseOralChallenges";
import {japaneseChallengeSpokenPrompt,japaneseChallengePictureOverrides} from "@/content/japaneseOralChallenges";
import {koreanChallengeSpokenPrompt,koreanChallengePictureOverrides} from "@/content/koreanOralChallenges";
import listeningPictures from "@/content/swedishListeningPictures.json";

import { isAudioMuted } from "@/utils/audioMute";
import { playBornholmslekSuccessTone, stopBornholmslekSuccessTone } from "@/utils/bornholmslekSuccessTone";
import { englishPictures } from "@/content/englishSoundPlay";
import { swedishPictureOverrides } from "@/content/swedishPictureOverrides";

const audioClips = import.meta.glob<string>("/src/assets/bornholmslek/ljud/*.mp3", {
  eager: true, import: "default", query: "?url",
});
const stormClips = import.meta.glob<string>("/src/assets/bornholmslek/ljud/*.wav", {eager: true, import: "default", query: "?url"});
type ApprovedEffectManifest = {
  schemaVersion: number;
  id: string;
  kind: string;
  scope: string;
  target: string;
  sha256: string;
  producer: string;
  exerciseId: string;
  sourceManifestSha256: string;
};
const approvedEffectManifests = import.meta.glob<ApprovedEffectManifest>(
  "/src/assets/bornholmslek/ljud/*.mp3.manifest.json", {eager: true, import: "default"},
);
const pictureIndices = new Map(listeningPictures.map(([name], index) => [name, index]));
const sheets = import.meta.glob<string>("/src/assets/bornholmslek/bilder-*.webp", {
  eager: true, import: "default", query: "?url",
});

// A fallback can contain several distinct pictograms (e.g. ren = 🦌❄️).
// Treat grapheme clusters, not UTF-16 code units, as visual units. The
// conservative fallback also supports older browsers without Intl.Segmenter.
type PictureSegmenter = { segment(value: string): Iterable<unknown> };
const PictureSegmenterConstructor = (Intl as typeof Intl & {
  Segmenter?: new (locale?: string, options?: { granularity: "grapheme" }) => PictureSegmenter;
}).Segmenter;
const pictureSegmenter = PictureSegmenterConstructor
  ? new PictureSegmenterConstructor(undefined, { granularity: "grapheme" })
  : null;

function objectSoundClip(name: string): HTMLAudioElement | undefined | null {
  const audioPath = `/src/assets/bornholmslek/ljud/${name}.mp3`;
  const url = audioClips[audioPath];
  if (!url) return undefined;
  const manifest = approvedEffectManifests[`${audioPath}.manifest.json`];
  if (manifest && (manifest.schemaVersion !== 1 || manifest.kind !== "effects" ||
      manifest.id !== name || manifest.scope !== "shared" ||
      manifest.target !== `src/assets/bornholmslek/ljud/${name}.mp3` ||
      manifest.producer !== "ElevenLabs" ||
      manifest.exerciseId !== `sound-play:object:${name}` ||
      !/^[a-f0-9]{64}$/.test(manifest.sha256) ||
      !/^[a-f0-9]{64}$/.test(manifest.sourceManifestSha256))) return null;
  const clip = new Audio(url);
  if (clip.dataset) {
    clip.dataset.audioAssetId = name;
    clip.dataset.audioExerciseId = `sound-play:object:${name}`;
    if (manifest) clip.dataset.audioSha256 = manifest.sha256;
  }
  if (manifest) {
    clip.onplaying = () => window.dispatchEvent(new CustomEvent("blomkampen:approved-audio-playing", {
      detail: {assetId: name, exerciseId: manifest.exerciseId, sha256: manifest.sha256, src: clip.currentSrc},
    }));
    clip.onended = () => window.dispatchEvent(new CustomEvent("blomkampen:approved-audio-played", {
      detail: {assetId: name, exerciseId: manifest.exerciseId, sha256: manifest.sha256, src: clip.currentSrc},
    }));
  }
  return clip;
}

function ObjectSoundPicture({ language, word }: { language: ContentLanguage; word: string }) {
  const sound = objectSound(language, word);
  const illustration = sound && soundPlayIllustration(sound.clip);
  return illustration
    ? <img src={illustration} alt="" aria-hidden="true" />
    : <SoundPictureGlyph picture={sound?.picture} />;
}

function SoundPictureGlyph({ picture }: { picture?: string }) {
  const count = Math.max(1, pictureSegmenter
    ? Array.from(pictureSegmenter.segment(picture ?? "")).length
    : Array.from((picture ?? "").replace(/[\p{Mark}\u200d]|[\u{1f3fb}-\u{1f3ff}]/gu, "")).length);
  // Preserve the approved single-glyph size. Multi-glyph motifs must fit on
  // one row in the same square, with a little room for emoji font bearings.
  return <span aria-hidden="true" data-sound-picture-glyph-count={count}
    className={`flex items-center justify-center text-4xl whitespace-nowrap${count > 1 ? " overflow-hidden" : ""}`}
    style={count > 1 ? { fontSize: `${78 / count}cqw` } : undefined}>{picture}</span>;
}

export function Picture({ word }: { word: string }) {
  const illustration = wordIllustration("sv", word);
  if (illustration) return <img src={illustration} alt="" aria-hidden="true" className="mx-auto block h-12 w-12 sm:h-16 sm:w-16" />;
  const reviewed = swedishPictureOverrides[word];
  if (reviewed) return <img src={reviewed} alt="" aria-hidden="true" className="mx-auto block h-12 w-12 sm:h-16 sm:w-16" />;
  const index = pictureIndices.get(word);
  if (index === undefined) return <SoundPictureGlyph picture={pictures[word]} />;
  const sheet = sheets[`/src/assets/bornholmslek/bilder-${Math.floor(index / 100)}.webp`];
  const tile = index % 100;
  return <span aria-hidden="true" className="mx-auto block h-12 w-12 sm:h-16 sm:w-16" style={{
    backgroundImage: `url("${sheet}")`,
    backgroundSize: "1000% 1000%",
    backgroundPosition: `${(tile % 10) * 100 / 9}% ${Math.floor(tile / 10) * 100 / 9}%`,
  }} />;
}
type Word = string;

const sentenceHintPictures: Partial<Record<string, string>> = {
  "Hunden sover": "🐕💤",
  "Solen skiner": "☀️",
  "Fågeln flyger": "🐦🪽",
  "Snön faller": "🌨️",
  "Bollen studsar": "🏀↕️",
  "Isen smälter": "🧊💧",
  "Ekorren klättrar": "🐿️🌳",
  "Löven prasslar": "🍃",
  "Pappa läser": "👨📖",
  "Lampan lyser": "💡",
  "Glassen smälter": "🍦💧",
  "Barnen dansar": "🧒💃",
  "Fisken simmar": "🐟🌊",
  "Klockan ringer": "⏰",
  "Vinden viner": "🌬️",
  "Ankan dyker": "🦆💦",
  "Bussen stannar": "🚌🛑",
  "Soppan kokar": "🍲♨️",
  "Bebisen ler": "👶😊",
  "Nyckeln glittrar": "🔑✨",
};

const countHintButton: Record<ContentLanguage, string> = {
  sv: "Visa ledtråd", en: "Show hint", fi: "Näytä vihje", nb: "Vis hint",
  da: "Vis ledetråd", es: "Mostrar pista", fr: "Afficher l’indice", de: "Hinweis anzeigen",
  sr: "Прикажи наговештај", "zh-Hans": "显示提示", ja: "ヒントを見る", ko: "힌트 보기",
};

export default function SwedishSoundPlay({ language = 'sv', muted, flowerType, potType, trainingMode = "all", categoryId, categorySelections, onCourseComplete }: { language?: ContentLanguage; muted?: boolean; flowerType?: FlowerType; potType?: PotType; trainingMode?: SoundPlayMode; categoryId?: string; categorySelections?: readonly SoundCategorySelection[]; onCourseComplete?: () => void }) {
  const swedish = language === "sv";
  const english = language === "en";
  const finnish = language === "fi";
  const norwegian = language === "nb";
  const danish = language === "da";
  const spanish = language === "es";
  const french = language === "fr";
  const german = language === "de";
  const serbian = language === "sr";
  const chinese = language === "zh-Hans";
  const japanese = language === "ja";
  const korean = language === "ko";
  const oral = swedish || english || finnish || norwegian || danish || spanish || french || german || serbian || chinese || japanese || korean;
  const local = localSoundPlay(language);
  const nextLabel = swedish ? "Nästa" : local?.ui[3] ?? (english ? "Next game" : "Nästa");
  const correctLabel = local?.ui[0] ?? (english ? "Correct!" : "Rätt!");
  const picturePlayLabel: Record<ContentLanguage, string> = {
    sv: "Spela upp", en: "Play", fi: "Kuuntele", nb: "Spill av", da: "Afspil",
    de: "Anhören", es: "Escuchar", fr: "Écouter", sr: "Послушај",
    "zh-Hans": "播放", ja: "再生", ko: "듣기",
  };
  // One short playback command per language, including the accessible button name.
  const challengeVoice = soundChallengeVoiceCopy[language];
  const [cycle,setCycle]=useState(0);
  const sessionKey=categorySelections?.length ? JSON.stringify([language,trainingMode,categorySelections]) : categoryId === undefined ? language+":"+trainingMode : JSON.stringify([language,trainingMode,categoryId]);
  const adaptiveBlend=language==="sv"&&trainingMode==="compounds";
  const [blendLevel,setBlendLevel]=useState<BlendLevel>("easy");
  const blendProgress=useRef({...initialBlendProgress});
  const attemptedThisRound=useRef(false);
  const nextButtonRef = useRef<HTMLButtonElement>(null);
  const nextTextRef = useRef<HTMLSpanElement>(null);
  const [nextIconOnly, setNextIconOnly] = useState(false);
  useEffect(() => {
    const button = nextButtonRef.current;
    const label = nextTextRef.current;
    if (!button || !label) return;
    const measure = () => {
      const style = getComputedStyle(button);
      const icon = label.nextElementSibling as HTMLElement;
      const available = button.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
        - icon.offsetWidth - (parseFloat(style.columnGap) || 0);
      setNextIconOnly(!swedish && label.offsetWidth > available);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(button);
    observer.observe(label);
    return () => observer.disconnect();
  }, [nextLabel, swedish]);

  const introducedCategories=useRef(new Set<string>());
  const activeIntroductionCategory = useRef<string | null>(null);
  // An intentional task transition consumes an interrupted introduction.
  // Mute, replay and genuine voice failures still allow a full retry.
  const pendingIntroduction = useRef<string | null>(null);
  const lastRoundBeforeShuffle=useRef<string | null>(null);
  const lastRhymePosition = useRef<{ session: string; position: number } | null>(null);
  const generatedRounds=useMemo(()=>{
    const bank=categorySelections?.length ? categorySelections.flatMap(selection=>playableSoundRounds(language,selection.mode,selection.categoryId)) : categoryId === undefined ? playableSoundRounds(language,trainingMode) : playableSoundRounds(language,trainingMode,categoryId);
    // Choose the child's actual level before shuffling, otherwise a different
    // level may occupy the full deck's first position and bypass repeat protection
    // for the first *visible* question in the adaptive level.
    const eligible=adaptiveBlend
      ?bank.filter(item=>blendLevelForRound(item)===blendLevel)
      :bank;
    // Generate alternatives once per deck, not on replay or retry.
    const soundVariants = new Map(eligible.some(round => soundRoundStage(round) === "listen" && round[3]?.clip)
      ? objectSoundRounds(language, Math.random).map(round => [round[3]?.clip, round] as const)
      : []);
    const varied = eligible.map((round): SoundPlayRound => {
      if (soundRoundStage(round) !== "listen" || !round[3]?.clip) return round;
      const variant = soundVariants.get(round[3].clip);
      return variant && variant[1] === round[1] ? [round[0], round[1], variant[2], round[3]] : round;
    });
    const deck = createSoundPlayDeck(varied, trainingMode, Math.random, lastRoundBeforeShuffle.current);
    let previousPosition = lastRhymePosition.current?.session === sessionKey
      ? lastRhymePosition.current.position
      : -1;
    return deck.map((round): SoundPlayRound => {
      if (soundRoundStage(round) !== "rhyme") return round;
      const position = round[2].indexOf(round[1]);
      if (position < 0 || round[2].length < 2) return round;
      if (position !== previousPosition) {
        previousPosition = position;
        return round;
      }
      const choices = [...round[2]];
      const offset = 1 + Math.floor(Math.random() * (choices.length - 1));
      const nextPosition = (position + offset) % choices.length;
      [choices[position], choices[nextPosition]] = [choices[nextPosition], choices[position]];
      previousPosition = nextPosition;
      return [round[0], round[1], choices, round[3]];
    });
  },[language,trainingMode,cycle,adaptiveBlend,blendLevel,sessionKey,categoryId,categorySelections]);
  const deckKey = JSON.stringify([sessionKey, cycle, blendLevel]);
  const [restoredDeck, setRestoredDeck] = useState<{key: string; rounds: SoundPlayRound[]} | null>(null);
  const rounds = restoredDeck?.key === deckKey ? restoredDeck.rounds : generatedRounds;
  const deckTaskIds = useMemo(() => rounds.flatMap(item => item[3]?.oralTaskId ? [item[3].oralTaskId] : []).sort().join(" "), [rounds]);
  // Read-only QA metadata: expose actual shuffled positions, never select or alter a round.
  const deckTaskPositions = useMemo(() => JSON.stringify(Object.fromEntries(rounds.flatMap((item, position) => item[3]?.oralTaskId ? [[item[3].oralTaskId, position]] : []))), [rounds]);
  const previousMode = useRef<string | null>(null);
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [solved, setSolved] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [taps, setTaps] = useState(0);
  const [wrongChecks, setWrongChecks] = useState(0);
  const [countHintOpen, setCountHintOpen] = useState<"picture" | "text" | null>(null);
  const countHintRef = useRef<HTMLDivElement>(null);
  const [audioIssue, setAudioIssue] = useState("");
  const playbackGeneration = useRef(0);
  function stopPlayback(rememberIntroduction = false) {
    if (rememberIntroduction && pendingIntroduction.current !== null) {
      introducedCategories.current.add(pendingIntroduction.current);
    }
    pendingIntroduction.current = null;
    stopBornholmslekSuccessTone();
    playbackGeneration.current++;
    if (audio.current) {
      audio.current.onerror = null;
      audio.current.pause();
      audio.current = null;
    }
    cancelSpeech();
  }
  useEffect(() => {
    const handleMute = () => { if (isAudioMuted()) { stopPlayback(); setAudioIssue(""); } };
    window.addEventListener("blomkampen:audio-muted", handleMute);
    return () => {
      window.removeEventListener("blomkampen:audio-muted", handleMute);
      stopPlayback();
    };
  }, []);

  function playObjectSound(name: string) {
    stopPlayback();
    setAudioIssue("");
    if (muted || isAudioMuted()) {
      setAudioIssue(objectSoundCopy[language].muted);
      return;
    }
    const approvedClip = objectSoundClip(name);
    if (approvedClip === null) { setAudioIssue(objectSoundCopy[language].error); return; }
    const clip = approvedClip ?? (() => {
      const url = stormClips[`/src/assets/bornholmslek/ljud/${name}.wav`];
      return url ? new Audio(url) : undefined;
    })();
    if (!clip) { setAudioIssue(objectSoundCopy[language].error); return; }
    audio.current = clip;
    const generation = playbackGeneration.current;
    const failed = () => {
      // A late recording error must not outlive mute, Next or another replay.
      if (generation !== playbackGeneration.current || muted || isAudioMuted() || audio.current !== clip) return;
      setAudioIssue(objectSoundCopy[language].error);
    };
    clip.onerror = failed;
    void clip.play().catch(failed);
  }

  function introductionCategory(item: SoundPlayRound) {
    const activity = item[3];
    return [language,soundRoundStage(item),activity?.unit??"",adaptiveBlend?(activity?.spokenSegments?.length?"syllable-blend":"compound-blend"):"",categoryId??approvedCategoryByTask.get(activity?.oralTaskId)??"",questionForSoundRound(language,item,trainingMode)].join(":");
  }
  function enterIntroductionCategory(item: SoundPlayRound) {
    const key = introductionCategory(item);
    if (activeIntroductionCategory.current !== key) {
      introducedCategories.current.clear();
      activeIntroductionCategory.current = key;
    }
    return key;
  }
  function playRound(item: SoundPlayRound, fullReplay = false) {
    const oralChallenge = item[3]?.stage === "oddOnset" || item[3]?.stage === "removePart";
    stopPlayback();
    setAudioIssue("");
    if (muted || isAudioMuted()) {
      if (oral) setAudioIssue(oralChallenge ? challengeVoice.muted : item[3]?.clip ? objectSoundCopy[language].muted : danish ? "Slå lyden til, og tryk på Afspil igen." : norwegian ? "Slå på lyden og trykk Spill av igjen." : finnish ? "Laita ääni päälle ja paina Kuuntele uudelleen." : english ? "Turn on sound, then press Listen again." : spanish ? "Activa el sonido y pulsa Reproducir otra vez." : french ? "Active le son et appuie sur Écouter." : german ? "Schalte den Ton ein und drücke erneut auf Abspielen." : serbian ? "Укључи звук и поново притисни Пусти." : chinese ? "请打开声音，然后再按播放。" : korean ? "소리를 켜고 재생을 다시 눌러 주세요." : japanese ? "音をオンにして、もう一度再生してください。" : "Slå på ljudet och tryck på Spela igen.");
      return;
    }
    const activity = item[3];
    const categoryKey=enterIntroductionCategory(item);
    const firstInstruction=fullReplay || !introducedCategories.current.has(categoryKey);
    const question = oral ? questionForSoundRound(language, item, trainingMode) : item[0];
    if (activity?.clip) {
      const generation = playbackGeneration.current;
      const startClip = () => {
        if (generation !== playbackGeneration.current || muted || isAudioMuted()) return;
        const approvedClip = objectSoundClip(activity.clip);
        if (approvedClip === null) { setAudioIssue(objectSoundCopy[language].error); return; }
        const clip = approvedClip ?? (() => {
          const url = stormClips[`/src/assets/bornholmslek/ljud/${activity.clip}.wav`];
          return url ? new Audio(url) : undefined;
        })();
        if (!clip) { setAudioIssue(objectSoundCopy[language].error); return; }
        audio.current = clip;
        const onError = () => {
          // Audio.play() may reject after global mute, before its event arrives.
          if (generation !== playbackGeneration.current || muted || isAudioMuted() || audio.current !== clip) return;
          setAudioIssue(objectSoundCopy[language].error);
        };
        clip.onerror = onError;
        void clip.play().catch(onError);
      };
      if(!firstInstruction){startClip();return;}
      pendingIntroduction.current = categoryKey;
      void Promise.resolve(speakText(question, language, {
        exerciseId: `sound-play:${language}:object:${activity.clip}:instruction`,
      })).then(result => {
        if (generation !== playbackGeneration.current || muted || isAudioMuted()) return;
        pendingIntroduction.current = null;
        if (result === "cancelled") return;
        if (result === "spoken") introducedCategories.current.add(categoryKey);
        if (result !== "spoken") setAudioIssue(danish ? "Instruktionen kunne ikke læses højt. Lyden kan stadig afspilles." : norwegian ? "Instruksjonen kunne ikke leses opp. Lyden kan spilles av." : finnish ? "Ohjetta ei voitu lukea. Ääni voidaan silti toistaa." : english ? "The instruction could not be spoken. The sound can still play." : spanish ? "No se pudo leer la instrucción en voz alta. La grabación todavía se puede reproducir." : french ? "La consigne n’a pas pu être lue. Le son peut quand même être joué." : german ? "Die Anweisung konnte nicht vorgelesen werden. Das Geräusch lässt sich trotzdem abspielen." : serbian ? "Упутство није прочитано. Снимак се ипак може пустити." : chinese ? "语音说明暂时无法朗读，但仍可以播放录音。" : korean ? "안내 음성은 사용할 수 없지만 녹음은 재생할 수 있어요." : japanese ? "説明の音声が使えませんが、録音は再生できます。" : "Instruktionen kunde inte läsas upp. Klippet kan spelas ändå.");
        startClip();
      }).catch(() => {
        if (generation !== playbackGeneration.current || muted || isAudioMuted()) return;
        pendingIntroduction.current = null;
        // A failed manual replay must not erase a successful introduction.
        setAudioIssue(danish ? "Instruktionen kunne ikke læses højt. Lyden kan stadig afspilles." : norwegian ? "Instruksjonen kunne ikke leses opp. Lyden kan spilles av." : finnish ? "Ohjetta ei voitu lukea. Ääni voidaan silti toistaa." : english ? "The instruction could not be spoken. The sound can still play." : spanish ? "No se pudo leer la instrucción en voz alta. La grabación todavía se puede reproducir." : french ? "La consigne n’a pas pu être lue. Le son peut quand même être joué." : german ? "Die Anweisung konnte nicht vorgelesen werden. Das Geräusch lässt sich trotzdem abspielen." : serbian ? "Упутство није прочитано. Снимак се ипак може пустити." : chinese ? "语音说明暂时无法朗读，但仍可以播放录音。" : korean ? "안내 음성은 사용할 수 없지만 녹음은 재생할 수 있어요." : japanese ? "説明の音声が使えませんが、録音は再生できます。" : "Instruktionen kunde inte läsas upp. Klippet kan spelas ändå.");
        startClip();
      });
    } else {
      const generation = playbackGeneration.current;
      // In every staged compound-synthesis exercise, speak the parts with a pause instead of a literal plus sign.
      const spokenQuestion = (english ? englishChallengeSpokenPrompt(item) : swedish ? swedishChallengeSpokenPrompt(item) : finnish ? finnishChallengeSpokenPrompt(item) : norwegian ? norwegianChallengeSpokenPrompt(item) : danish ? danishChallengeSpokenPrompt(item) : spanish ? spanishChallengeSpokenPrompt(item) : french ? frenchChallengeSpokenPrompt(item) : german ? germanChallengeSpokenPrompt(item) : serbian ? serbianChallengeSpokenPrompt(item) : chinese ? chineseChallengeSpokenPrompt(item) : japanese ? japaneseChallengeSpokenPrompt(item) : korean ? koreanChallengeSpokenPrompt(item) : undefined) ?? (activity?.stage === "compounds"
        ? item[0].replace(/\s+\+\s+/gu, " … ")
        : item[0]);
      const brief = shortSoundPrompt(item, language);
      // Never repeat a full rhyme instruction as a supposed word-only replay.
      // If the original spoken template cannot be recognized, keep the exercise
      // unanswered and report the audio issue instead of guessing the cue.
      if ((soundRoundStage(item) === "rhyme" || soundRoundStage(item) === "ending" || activity?.stage === "memory" || activity?.sequence) && !firstInstruction && !brief) {
        setAudioIssue(challengeVoice.failed);
        return;
      }
      const syllableParts=activity?.spokenSegments?.join(" … ");
      // Reviewed Swedish/Finnish count segments are facit boundaries, not a synthesis cue.
      // Let the child hear the natural whole sentence/word before counting.
      const reviewedCount = (finnish || swedish) && activity?.oralTaskId && activity?.taps &&
        (activity.stage === "sentence" || activity.stage === "syllables");
      const cue = reviewedCount ? item[0] : syllableParts ?? brief ?? spokenQuestion;
      const spoken = firstInstruction && question !== cue ? question + " … " + cue : cue;
      if (firstInstruction) pendingIntroduction.current = categoryKey;
      void Promise.resolve(speakText(spoken,language, {
        exerciseId: `sound-play:${language}:${activity?.oralTaskId ?? 'general'}:instruction`,
      })).then(result => {
        if (generation !== playbackGeneration.current || muted || isAudioMuted()) return;
        if (firstInstruction) {
          pendingIntroduction.current = null;
          if (result === "spoken") introducedCategories.current.add(categoryKey);
        }
        if (result === "unavailable" || result === "error") setAudioIssue(oralChallenge ? challengeVoice.failed : danish ? "Spørgsmålet kunne ikke læses højt. Kontrollér dansk stemme, og afspil igen." : norwegian ? "Spørsmålet kunne ikke leses opp. Kontroller norsk stemme og spill av igjen." : finnish ? "Kysymystä ei voitu lukea. Tarkista suomenkielinen ääni ja kuuntele uudelleen." : english ? "The question could not be spoken. Check the English voice and press Listen again." : spanish ? "No se pudo leer la pregunta. Comprueba la voz en español y pulsa Reproducir." : french ? "La question n’a pas pu être lue. Vérifie la voix française." : language === "de" ? "Die Frage konnte nicht vorgelesen werden. Prüfe die deutsche Stimme und höre noch einmal zu." : serbian ? "Питање није могло да се прочита наглас. Проверите српски глас и покушајте поново." : chinese ? "无法朗读问题。请检查普通话语音，然后重新按播放。" : korean ? "한국어 음성을 확인하고 다시 재생해 주세요." : japanese ? "日本語の音声を確認して、もう一度再生してください。" : "Frågan kunde inte läsas upp. Kontrollera rösten och tryck på Spela igen.");
      }).catch(() => {
        if (generation === playbackGeneration.current) pendingIntroduction.current = null;
        if (generation === playbackGeneration.current && !muted && !isAudioMuted()) setAudioIssue(oralChallenge ? challengeVoice.failed : danish ? "Spørgsmålet kunne ikke læses højt. Afspil igen." : norwegian ? "Spørsmålet kunne ikke leses opp. Spill av igjen." : finnish ? "Kysymystä ei voitu lukea. Kuuntele uudelleen." : english ? "The question could not be spoken. Press Listen again." : spanish ? "No se pudo leer la pregunta. Pulsa Reproducir otra vez." : french ? "La question n’a pas pu être lue. Réessaie." : language === "de" ? "Die Frage konnte nicht vorgelesen werden. Versuche es erneut." : serbian ? "Питање није могло да се прочита наглас. Покушајте поново." : chinese ? "无法朗读问题。请再按一次播放。" : korean ? "한국어 음성을 재생할 수 없어요. 다시 시도해 주세요." : japanese ? "音声を再生できませんでした。もう一度ためしてください。" : "Frågan kunde inte läsas upp. Tryck på Spela igen.");
      });
    }
  }
  useEffect(() => {
    if (previousMode.current === sessionKey) return;
    previousMode.current = sessionKey;
    lastRhymePosition.current = null;
    // A changed category selection starts a new introduction, including on return.
    stopPlayback(true);
    introducedCategories.current.clear();
    activeIntroductionCategory.current = null;
    setAudioIssue("");
    setIndex(0);
    setFeedback("");
    setSolved(false);
    setTaps(0);
    setWrongChecks(0);
    setCountHintOpen(null);
    attemptedThisRound.current=false;
    blendProgress.current={...initialBlendProgress};
    setBlendLevel("easy");
  }, [sessionKey]);


  function say(text: string, exerciseId = `sound-play:${language}:general:replay`) {
    stopPlayback();
    // In the two oral challenges, picture-by-picture replay needs the same
    // visible voice-error feedback as the main Hör/Listen control.
    if (!challenge) {
      if (!muted && !isAudioMuted()) void speakText(text, language, {exerciseId});
      return;
    }
    setAudioIssue("");
    if (muted || isAudioMuted()) {
      setAudioIssue(challengeVoice.muted);
      return;
    }
    const generation = playbackGeneration.current;
    void Promise.resolve(speakText(text, language, {exerciseId})).then(result => {
      // A later picture, Hör, mute or Nästa must never revive an old error.
      if (generation !== playbackGeneration.current || muted || isAudioMuted()) return;
      if (result === "unavailable" || result === "error") setAudioIssue(challengeVoice.failed);
    }).catch(() => {
      if (generation === playbackGeneration.current && !muted && !isAudioMuted()) {
        setAudioIssue(challengeVoice.failed);
      }
    });
  }

  const captureRound = () => ({
    index, cycle, blendLevel, deckKey, rounds, feedback, solved, taps, wrongChecks, countHintOpen,
    progress: {...blendProgress.current}, attempted: attemptedThisRound.current,
    lastRound: lastRoundBeforeShuffle.current, rhymePosition: lastRhymePosition.current,
  });
  const undo = useNewWordUndo<ReturnType<typeof captureRound>>(sessionKey);
  const completionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (completionTimer.current !== null) clearTimeout(completionTimer.current);
    completionTimer.current = null;
  }, [sessionKey]);
  const undoLabels = { sv:"Ångra", en:"Undo", fi:"Kumoa", nb:"Angre", da:"Fortryd", de:"Rückgängig", es:"Deshacer", fr:"Annuler", sr:"Поништи", "zh-Hans":"撤销", ja:"元に戻す", ko:"되돌리기" };
  function undoNext() {
    const saved = undo.take();
    if (saved) {
      stopPlayback();
      if (completionTimer.current !== null) clearTimeout(completionTimer.current);
      completionTimer.current = null;
      setRestoredDeck({key: saved.deckKey, rounds: saved.rounds});
      setIndex(saved.index);
      setCycle(saved.cycle);
      setBlendLevel(saved.blendLevel);
      blendProgress.current = saved.progress;
      attemptedThisRound.current = saved.attempted;
      lastRoundBeforeShuffle.current = saved.lastRound;
      lastRhymePosition.current = saved.rhymePosition;
      // Undo within a category keeps its introduction; crossing a category boundary reintroduces it.
      setFeedback(saved.feedback);
      setSolved(saved.solved);
      setTaps(saved.taps);
      setWrongChecks(saved.wrongChecks);
      setCountHintOpen(saved.countHintOpen);
      setAudioIssue("");
      return;
    }
  }

  function next() {
    if (completionTimer.current !== null) return;
    undo.remember(captureRound());
    // Cancel the previous voice/clip synchronously before navigating.
    stopPlayback(true);
    setAudioIssue("");
    if(adaptiveBlend&&!attemptedThisRound.current)blendProgress.current=advanceBlendProgress(blendProgress.current,"skip");
    attemptedThisRound.current=false;
    if (trainingMode === "course" && onCourseComplete && beginnerWords[language]?.length === 50 && index === rounds.length - 1) {
      completionTimer.current = setTimeout(() => { completionTimer.current = null; onCourseComplete(); }, NEW_WORD_UNDO_MS);
      return;
    }
    const nextLevel=adaptiveBlend?blendProgress.current.level:blendLevel;
    const levelChanged=nextLevel!==blendLevel;
    const nextIndex=levelChanged?0:(index+1)%rounds.length;
    if(levelChanged)setBlendLevel(nextLevel);
    setIndex(nextIndex);
    setFeedback("");
    setSolved(false);
    setTaps(0);
    setWrongChecks(0);
    setCountHintOpen(null);
    if (soundRoundStage(round) === "rhyme") {
      lastRhymePosition.current = { session: sessionKey, position: round[2].indexOf(round[1]) };
    }
    if (nextIndex === 0) {
      lastRoundBeforeShuffle.current = soundRoundIdentity(round);
      setCycle(n => n + 1);
    }
  }

  const round = previousMode.current !== sessionKey ? rounds[0] : rounds[index];
  // Stop previous audio before entering the new learning task.
  useEffect(() => { stopPlayback(); enterIntroductionCategory(round); setAudioIssue(""); }, [round, language, sessionKey]);
  // Introduce each category on entry, including a return after another category.
  // Subsequent tasks in that category use only the short cue.
  useEffect(() => {
    if (muted || isAudioMuted()) return;
    playRound(round);
    // The new cue follows the task rather than unrelated feedback state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, language, muted, sessionKey]);
  useEffect(() => {
    if (muted) {
      stopPlayback();
      setAudioIssue("");
    }
  }, [muted]);
  const activity = round[3];
  const tapControls = activity?.taps ? tapControlsFor(language, activity.unit) : null;
  const countsWords = activity?.unit === "ord" || activity?.unit === "words";
  const canShowCountHint = Boolean(activity?.taps) && !solved && wrongChecks >= 2;
  const showCountHint = canShowCountHint && countHintOpen !== null;
  useEffect(() => {
    if (showCountHint) countHintRef.current?.focus();
  }, [showCountHint]);
  const countDetails = solved || showCountHint ? soundTapReveal(round, language) : null;
  const revealedAnswer = solved ? countDetails : null;
  const hintPicture = countsWords && swedish && countDetails
    ? sentenceHintPictures[countDetails.spokenText] : undefined;
  const environmental = activity?.stage === "listen";
  const challenge = activity?.stage === "oddOnset" || activity?.stage === "removePart";
  const concealAnswers=challenge||adaptiveBlend;
  const taskLabel = questionForSoundRound(language, round, trainingMode);
  const replayLabel = replayLabelForSoundRound(language, round, trainingMode);
  const retryLabel = oral && feedback ? (challenge ? challengeVoice.retry : danish ? "Prøv igen" : norwegian ? "Prøv igjen" : finnish ? "Yritä uudelleen" : english ? "Try again" : spanish ? "Inténtalo otra vez" : french ? "Réessaie" : german ? "Versuch es noch einmal" : serbian ? "Покушај поново" : chinese ? "再试一次" : japanese ? "もう一度ためそう" : korean ? "다시 해 보세요" : "Försök igen") : feedback;


  const feedbackLabel = solved ? correctLabel : retryLabel === "Försök igen" ? "Försök igen!" : retryLabel;
  const feedbackTextRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const label = feedbackTextRef.current;
    const badge = label?.parentElement;
    if (!label || !badge) return;
    let active = true;
    const fit = () => {
      if (!active) return;
      label.style.removeProperty("font-size");
      const style = getComputedStyle(badge);
      const icon = label.previousElementSibling as HTMLElement | null;
      const iconSpace = icon ? icon.offsetWidth + parseFloat(style.columnGap) : 0;
      const available = badge.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - iconSpace;
      if (available > 0 && label.offsetWidth > available) {
        const fontSize = parseFloat(getComputedStyle(label).fontSize);
        label.style.fontSize = `${fontSize * (available - 1) / label.offsetWidth}px`;
      }
    };
    fit();
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(fit);
    observer?.observe(badge);
    window.addEventListener("resize", fit);
    void document.fonts?.ready.then(fit);
    return () => {
      active = false;
      observer?.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [feedback, feedbackLabel]);

  function checkTaps() {
    if (!activity?.taps) return;
    // End the spoken task before checking so the gentle correct tone cannot
    // overlap an unfinished sentence or syllable reading.
    stopPlayback(true);
    setAudioIssue("");
    const correct = taps === activity.taps;
    if (correct && !solved) playBornholmslekSuccessTone({correct, alreadySolved:solved, muted: Boolean(muted)});
    const unit = danish ? (activity.unit === "words" ? "ord" : taps === 1 ? "stavelse" : "stavelser") : norwegian ? (activity.unit === "words" ? "ord" : taps === 1 ? "stavelse" : "stavelser") : finnish ? (activity.unit === "words" ? (taps === 1 ? "sana" : "sanaa") : (taps === 1 ? "tavu" : "tavua")) : english ? (activity.unit === "words" ? (taps === 1 ? "word" : "words") : taps === 1 ? "syllable" : "syllables") : spanish ? (activity.unit === "words" ? (taps === 1 ? "palabra" : "palabras") : (taps === 1 ? "sílaba" : "sílabas")) : french ? (activity.unit === "words" ? (taps === 1 ? "mot" : "mots") : (taps === 1 ? "syllabe" : "syllabes")) : german ? (activity.unit === "words" ? (taps === 1 ? "Wort" : "Wörter") : (taps === 1 ? "Silbe" : "Silben")) : serbian ? (activity.unit === "words" ? (taps === 1 ? "реч" : "речи") : taps === 1 ? "слог" : "слога") : chinese ? (activity.unit === "words" ? "个词" : "个音节") : korean ? (activity.unit === "words" ? "어절" : "음절") : japanese ? "拍" : taps === 1 && activity.unit === "stavelser" ? "stavelse" : activity.unit;
    const reply = correct ? (danish ? `${correctLabel} ${activity.unit === "words" ? "Sætningen" : "Ordet"} har ${taps} ${unit}.` : norwegian ? `${correctLabel} ${activity.unit === "words" ? "Setningen" : "Ordet"} har ${taps} ${unit}.` : finnish ? `${correctLabel} ${activity.unit === "words" ? "Lauseessa" : "Sanassa"} ${round[0].replace(/\.$/, "")} on ${taps} ${unit}.` : spanish ? `${correctLabel} ${activity.unit === "words" ? "La frase" : "La palabra"} tiene ${taps} ${unit}.` : french ? `${correctLabel} ${activity.unit === "words" ? "La phrase" : "Le mot"} contient ${taps} ${unit}.` : german ? `${correctLabel} ${activity.unit === "words" ? "Der Satz" : "Das Wort"} hat ${taps} ${unit}.` : serbian ? `${correctLabel} ${activity.unit === "words" ? "Реченица" : "Реч"} има ${taps} ${unit}.` : chinese ? `${correctLabel} ${activity.unit === "words" ? "这句话" : "这个词"}有${taps}${unit}。` : korean ? `${correctLabel} 「${round[0]}」에는 ${taps}개의 ${unit}이 있어요.` : japanese ? `${correctLabel} 「${round[0]}」は${taps}${unit}です。` : `${correctLabel} ${round[0]} ${taps} ${unit}.`) : danish ? "Lyt, og prøv igen." : norwegian ? "Lytt og prøv igjen." : finnish ? "Kuuntele ja yritä uudelleen." : spanish ? "Escucha y vuelve a intentarlo." : french ? "Écoute et réessaie." : german ? "Hör noch einmal zu und versuche es erneut." : serbian ? "Слушај поново и покушај још једном." : chinese ? "再听一遍，然后重试。" : korean ? "다시 듣고 한 번 더 해 보세요." : japanese ? "もう一度聞いて、ためしてみよう。" : english ? "Listen and try again." : "Lyssna och försök igen.";
    setSolved(correct);
    setFeedback(reply);
    if (!correct) { setWrongChecks(n => n + 1); setTaps(0); }
    // Answer feedback never starts speech; new-task cues are handled separately.
  }
  function choose(word: Word) {
    // The child's answer ends the current spoken question or object clip.
    // Stop first, THEN play a success tone; wrong answers remain retryable.
    stopPlayback(true);
    setAudioIssue("");
    const correct = word === round[1];
    if (correct && !solved) playBornholmslekSuccessTone({correct, alreadySolved:solved, muted: Boolean(muted)});
    if(adaptiveBlend&&!attemptedThisRound.current){
      attemptedThisRound.current=true;
      blendProgress.current=advanceBlendProgress(blendProgress.current,correct?"right":"wrong");
    }
    const comparison = swedish && correct ? round[0].match(/^(Vad rimmar på|Vilket ord börjar med samma ljud som|Vilket ord slutar med samma ljud som) (.+)\?$/u) : null;
    const compound = swedish && correct ? round[0].match(/^Vilket ord får du av (.+) och (.+)\?$/u) : null;
    const explanation = correct && activity?.answerExplanation ? activity.answerExplanation : compound ? `${compound[1]} och ${compound[2]} blir ${word}.` : comparison ? (comparison[1] === "Vad rimmar på"
      ? `${word} rimmar på ${comparison[2]}.`
      : `${word} och ${comparison[2]} ${comparison[1].includes("börjar") ? "börjar" : "slutar"} med samma ljud.`) : word + ".";
    const englishCompound = english && correct ? round[0].match(/^What word do you get when you put (.+) and (.+) together\?$/) : null;
    const englishComparison = english && correct ? round[0].match(/^Which word (starts|ends) with the same sound as (.+)\?$/) : null;
    const englishExplanation = englishCompound ? `${englishCompound[1]} and ${englishCompound[2]} make ${word}.` : englishComparison ? `${word} and ${englishComparison[2]} ${englishComparison[1] === 'starts' ? 'start' : 'end'} with the same sound.` : word + ".";
    // Norwegian correctness feedback explains the oral relation, not just the answer word.
    const norwegianRhyme = norwegian && correct ? round[0].match(/^Hva rimer på «(.+)»\?$/u) : null;
    const norwegianOnset = norwegian && correct ? round[0].match(/^Hvilket ord begynner med samme lyd som «(.+)»\?$/u) : null;
    const norwegianCompound = norwegian && correct ? round[0].match(/^Hvilket ord får du av disse delene\? (.+) \+ (.+)$/u) : null;
    const norwegianExplanation = norwegianRhyme ? `${word} rimer på ${norwegianRhyme[1]}.`
      : norwegianOnset ? `${word} og ${norwegianOnset[1]} begynner med samme lyd.`
      : norwegianCompound ? `${norwegianCompound[1]} og ${norwegianCompound[2]} blir ${word}.`
      : `${word}.`;
    const danishRhyme = danish && correct ? round[0].match(/^Hvad rimer på »(.+)«\?$/u) : null;
    const danishOnset = danish && correct ? round[0].match(/^Hvilket ord begynder med samme lyd som »(.+)«\?$/u) : null;
    const danishCompound = danish && correct ? round[0].match(/^Hvilket ord får du af disse dele\? (.+) \+ (.+)$/u) : null;
    const danishExplanation = danishRhyme ? `${word} rimer på ${danishRhyme[1]}.`
      : danishOnset ? `${word} og ${danishOnset[1]} begynder med samme lyd.`
      : danishCompound ? `${danishCompound[1]} og ${danishCompound[2]} bliver til ${word}.`
      : `${word}.`;
    const germanRhyme = german && correct ? round[0].match(/^Was reimt sich auf „(.+)“\?$/u) : null;
    const germanOnset = german && correct ? round[0].match(/^Welches Wort beginnt mit demselben Laut wie „(.+)“\?$/u) : null;
    const germanCompound = german && correct ? round[0].match(/^Welches Wort entsteht aus diesen Teilen\? (.+) \+ (.+)$/u) : null;
    const germanExplanation = germanRhyme ? `${word} reimt sich auf ${germanRhyme[1]}.` : germanOnset ? `${word} und ${germanOnset[1]} beginnen mit demselben Laut.` : germanCompound ? `${germanCompound[1]} und ${germanCompound[2]} ergeben ${word}.` : `${word}.`;
    const serbianRhyme = serbian && correct ? round[0].match(/^Која се реч римује са речју „(.+)“\?$/u) : null;
    const serbianOnset = serbian && correct ? round[0].match(/^Која реч почиње истим гласом као „(.+)“\?$/u) : null;
    const serbianExplanation = serbianRhyme ? `${word} се римује са ${serbianRhyme[1]}.` : serbianOnset ? `${word} и ${serbianOnset[1]} почињу истим гласом.` : `${word}.`;
    const reply = soundPlayText(correct ? correctLabel + " " + (activity?.answerExplanation ?? (serbian ? serbianExplanation : german ? germanExplanation : danish ? danishExplanation : norwegian ? norwegianExplanation : english ? englishExplanation : explanation)) : local ? word + ". " + local.ui[1] : english ? "That is " + word + ". Try again." : "Det är " + word + ". Försök igen.");
    setSolved(correct);
    setFeedback(adaptiveBlend&&!correct?"Försök igen.":reply);
    // Feedback is visual only; never start speech automatically after an answer.
  }

  const pictureFor = (word:string) => (spanish && challenge ? spanishChallengePictureOverrides[word] : french && challenge ? frenchChallengePictureOverrides[word] : german && challenge ? germanChallengePictureOverrides[word] : serbian && challenge ? serbianChallengePictureOverrides[word] : chinese && challenge ? chineseChallengePictureOverrides[word] : japanese && challenge ? japaneseChallengePictureOverrides[word] : korean && challenge ? koreanChallengePictureOverrides[word] : undefined) ?? local?.pictures[word] ?? englishPictures[word];
  return <section data-sound-play="" data-object-sound={environmental || undefined} data-round-count={rounds.length} data-oral-task-ids={deckTaskIds} data-oral-task-positions={deckTaskPositions} data-current-oral-task-id={activity?.oralTaskId} data-round-index={previousMode.current !== sessionKey ? 0 : index} data-answer-kind={activity?.taps ? "count" : "pictures"} lang={language} aria-label={soundPlayDisplayName(language)} className="mx-auto w-full max-w-md flex flex-col items-center gap-3 px-2 text-center">
      <div data-testid="sound-play-focus" className="grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center sm:-mt-12">
        {revealedAnswer ? (
          <div data-testid="sound-play-revealed-answer" role="status" aria-live="polite" aria-atomic="true"
            className="sound-play-answer-reveal col-span-3 col-start-1 row-start-1 mx-auto w-full max-w-[22rem] px-3 py-2 text-center text-purple-950 sm:px-4">
            <span className="sr-only">{correctLabel}. {revealedAnswer.countLabel}. {revealedAnswer.exactBreaks ? revealedAnswer.parts.join(", ") : revealedAnswer.spokenText}.</span>
            {!countsWords ? (
              <p aria-hidden="true" className="p-2 text-[1.875rem] font-black leading-snug text-black [overflow-wrap:anywhere] sm:text-[2.34375rem]">
                {revealedAnswer.parts.map((part, index) => <span key={index} className="sound-picture-syllable">{part}</span>)}
              </p>
            ) : <div aria-hidden="true" className={`flex max-w-full ${countsWords && revealedAnswer.parts.length === 2 ? "flex-nowrap" : "flex-wrap"} items-center justify-center gap-x-1.5 gap-y-2 p-2 text-[1.875rem] font-black leading-snug sm:text-[2.34375rem]`}>
              {revealedAnswer.parts.map((part,partIndex) => (
                <span key={partIndex} className="inline-flex max-w-full min-w-0 items-center gap-1.5">
                  {partIndex>0 && <span className="shrink-0 font-black text-purple-950">|</span>}
                  <span className={"min-w-0 max-w-full [overflow-wrap:anywhere] rounded-lg border border-purple-300 px-2 py-1 font-black " + ["bg-yellow-100 text-purple-950", "bg-sky-100 text-indigo-950", "bg-emerald-100 text-green-950", "bg-rose-100 text-fuchsia-950"][partIndex%4]}>
                    {part}
                  </span>
                </span>
              ))}
            </div>}
            <strong aria-hidden="true" className="mt-2 inline-block px-4 py-1 text-[1.875rem] font-black leading-snug tabular-nums [-webkit-text-stroke:0.025em_#3b0764] sm:text-[2.25rem]" style={{backgroundImage:"linear-gradient(90deg,#e53935 0%,#f57c00 18%,#d5a000 33%,#27983e 48%,#008fa8 64%,#385be0 80%,#a33bd0 100%)",backgroundClip:"text",WebkitBackgroundClip:"text",backgroundOrigin:"content-box",color:"transparent"}}>{revealedAnswer.countLabel}</strong>
          </div>
        ) : showCountHint ? (
          <div ref={countHintRef} tabIndex={-1} data-testid="sound-play-count-hint"
            className="col-span-3 col-start-1 row-start-1 mx-auto w-full max-w-[22rem] p-4 font-semibold text-black">
            {hintPicture && countHintOpen === "picture" ? (
              <span role="img" aria-label={countDetails?.spokenText} className="text-5xl">{hintPicture}</span>
            ) : countsWords && countDetails ? (
              <span className="block text-2xl sm:text-3xl font-black leading-snug tracking-wide text-black">
                {countDetails.spokenText.match(/\s+|\S+/gu)?.map((token, index) =>
                  /^\s/u.test(token) ? token : <span key={index} className="even:text-[#087c4e]">{token}</span>
                )}
              </span>
            ) : countDetails ? (
              <span className="text-[1.5625rem] font-black">
                {countDetails.parts.map((part, index) => <span key={index} className="sound-picture-syllable">{part}</span>)}
              </span>
            ) : helpForSoundRound(language, round, trainingMode)}
            {hintPicture && (
              <button type="button" className="mx-auto mt-2 block min-h-11 rounded-lg px-3 text-sm text-purple-950 underline focus-visible:outline focus-visible:outline-2"
                onClick={() => setCountHintOpen(mode => mode === "picture" ? "text" : "picture")}>
                {countHintOpen === "picture" ? "Visa text" : "Visa bild"}
              </button>
            )}
          </div>
        ) : (
          <div className="sound-play-flower col-start-2 row-start-1 justify-self-center">
            <FlowerDisplay flowerType={flowerType} potType={potType} wrongGuesses={0} maxWrong={6} gameWon={solved} sad={!solved && Boolean(feedback)} scale={0.82} />
          </div>
        )}
        <div className="sound-play-count-hint-offer col-start-3 row-start-1 ml-2 min-w-0 max-w-full justify-self-start sm:ml-3">
          <HintOffer show={canShowCountHint && !countHintOpen} type="revealLetter" language={language}
            buttonLabel={countHintButton[language]} onAccept={() => setCountHintOpen("picture")} />
        </div>
      </div>
      <>
        <h2 className="sound-play-task w-full min-w-0 break-words text-2xl font-black">{oral ? taskLabel : round[0]}</h2>
      <div className="sound-play-compact-actions mx-auto grid items-center [--hear-height:3rem] sm:[--hear-height:3.5rem]">
        <div className="min-w-0 w-full flex justify-end">
          <p role="status" aria-live="polite" aria-atomic="true" className={`flex min-h-[calc(var(--hear-height)*0.9)] w-full max-w-[108px] min-w-0 items-center justify-center gap-1 rounded-xl border-2 px-1 text-xs font-extrabold leading-tight [overflow-wrap:anywhere] ${feedback ? solved ? "border-[#68b876] bg-gradient-to-br from-[#ecfccb] to-[#bbf7d0] text-[#14532d]" : "border-[#f59e0b] bg-gradient-to-br from-[#fffbeb] to-[#fef3c7] text-[#92400e]" : "invisible"}`}>
            {feedback && <>
              {solved && <span aria-hidden="true" className="shrink-0"><Check size={16} strokeWidth={4} /></span>}
              <span ref={feedbackTextRef} className="shrink-0 whitespace-nowrap font-black">{feedbackLabel}</span>
              <span className="sr-only"> {solved ? feedback.slice(correctLabel.length).trim() : feedback}</span>
            </>}
          </p>
        </div>
        <button type="button" aria-label={replayLabel} title={replayLabel}
          data-audio-exercise-id={activity?.clip
            ? `sound-play:${language}:object:${activity.clip}:instruction`
            : `sound-play:${language}:${activity?.oralTaskId ?? 'general'}:instruction`}
          onClick={() => playRound(round, true)}
          className="flex min-h-[var(--hear-height)] self-stretch items-center justify-center gap-2 rounded-full border-2 border-white bg-gradient-to-br from-sky-400 to-blue-500 min-w-0 px-5 sm:px-7 py-2.5 sm:py-3 text-white text-base sm:text-lg font-extrabold shadow-md transition-shadow hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
          <Volume2 aria-hidden="true" className="h-6 w-6 shrink-0" />
          <span className="min-w-0 [overflow-wrap:anywhere]">{language === "sv" ? "Hör" : replayLabel}</span>
        </button>
        <div className="sound-play-next-pair grid w-full min-w-0 max-w-[216px] grid-cols-2 items-stretch self-stretch justify-self-start">
          <Button ref={nextButtonRef} onClick={next} title={nextLabel} className="relative mx-auto flex h-full min-h-0 w-full min-w-0 items-center justify-center gap-1 rounded-full border-2 border-white bg-gradient-to-br from-[#c9f5ef] to-[#a4e7e0] px-1 py-1 text-xs font-extrabold leading-tight text-[#422454] shadow-sm whitespace-normal hover:from-[#defbf5] hover:to-[#a5eae5]" aria-label={nextLabel}>
            <span ref={nextTextRef} aria-hidden="true" className="text-xs font-black sm:text-sm" style={{ whiteSpace: "nowrap", flexShrink: 0, ...(nextIconOnly ? { position: "absolute", visibility: "hidden" } as const : {}) }}>{nextLabel}</span>
            <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center text-base leading-none sm:h-5 sm:w-5 sm:text-xl" aria-hidden="true">
              👉
            </span>
          </Button>
          <RoundUndoButton variant="next" available={undo.canUndo} label={undoLabels[language]} onClick={undoNext} />
        </div>
      </div>
        {audioIssue && (
          <p role="status" className="sr-only">
            ({language === "sv" && audioIssue === objectSoundCopy.sv.error ? (
              <>
                Ljudet kunde inte spelas – tryck på{" "}
                <span className="whitespace-nowrap">
                  ”<Volume2 aria-hidden="true" className="inline-block h-[1em] w-[1em] align-[-0.125em]" />{" "}Hör”
                </span>{" "}igen
              </>
            ) : (
              audioIssue.includes(replayLabel) ? audioIssue.replace(replayLabel, label => `"${label}"`) : audioIssue
            )})
          </p>
        )}
        {activity?.taps ? <div className="sound-play-answer-area w-full space-y-3">
          <div className="sound-play-count-row mx-auto grid w-[94%] grid-cols-[minmax(0,1fr)_minmax(0,0.25fr)_minmax(0,1fr)] gap-2 sm:gap-3">
          <Button type="button" disabled={solved} onClick={() => { setTaps(n => n + 1); setFeedback(""); }} className="sound-play-count-tap flex min-h-[74.8px] min-w-0 flex-col items-center justify-center gap-1 rounded-[20.4px] border-2 border-white bg-gradient-to-b from-yellow-200 to-amber-400 px-2 py-[10.2px] text-[0.85rem] font-black leading-tight text-purple-950 shadow-md hover:from-yellow-100 hover:to-amber-300 sm:min-h-[81.6px] sm:text-[0.95625rem]">
            <span aria-hidden="true" className="text-[1.59375rem]">👏</span>
            <span>{tapControls?.action}</span>
          </Button>
          <Button type="button" variant="outline" aria-label={tapControls?.undo} title={tapControls?.undo} disabled={solved || taps === 0} onClick={() => { setTaps(n => Math.max(0, n - 1)); setFeedback(""); }} className="sound-play-count-undo flex min-h-[74.8px] min-w-0 self-stretch items-center justify-center rounded-[20.4px] border-2 border-purple-100 bg-purple-50 px-0 text-purple-950 shadow-sm hover:border-purple-300 hover:bg-purple-100 sm:min-h-[81.6px]">
            <ArrowLeft aria-hidden="true" className="h-6 w-6 shrink-0" strokeWidth={4} />
          </Button>
          <output aria-live="polite" aria-atomic="true" className="sound-play-count-value flex min-h-[74.8px] min-w-0 flex-col items-center justify-center gap-1 rounded-[20.4px] border-2 border-purple-100 bg-purple-100 px-2 py-[10.2px] text-[0.74375rem] font-bold leading-tight text-purple-950 shadow-sm sm:min-h-[81.6px] sm:text-[0.85rem]">
            <span>{tapControls?.progress}</span>
            <span className="text-[1.275rem] font-black tabular-nums sm:text-[1.59375rem]">{taps} {danish ? (taps === 1 ? "gang" : "gange") : norwegian ? (taps === 1 ? "gang" : "ganger") : finnish ? "kertaa" : english ? (taps === 1 ? "time" : "times") : spanish ? (taps === 1 ? "vez" : "veces") : french ? "fois" : german ? "Mal" : serbian ? "пута" : chinese ? "次" : korean ? "번" : japanese ? "回" : taps === 1 ? "gång" : "gånger"}</span>
          </output>
          </div>
          <Button type="button" disabled={solved || !taps} onClick={checkTaps} className="sound-play-count-check w-full flex min-h-[76px] items-center justify-center gap-3 rounded-3xl border-2 border-white bg-gradient-to-b from-green-500 to-green-600 px-4 py-3 text-lg font-black text-white shadow-md hover:from-green-400 hover:to-green-600 sm:col-span-3 sm:min-h-20 sm:text-xl">
            <Check aria-hidden="true" className="h-7 w-7 stroke-[3]" />
            <span style={{fontSize:"115%"}}>{danish ? "Tjek svaret" : norwegian ? "Sjekk svaret" : finnish ? "Tarkista vastaus" : english ? "Check answer" : spanish ? "Comprobar respuesta" : french ? "Vérifier" : german ? "Antwort prüfen" : serbian ? "Провери одговор" : chinese ? "检查答案" : korean ? "정답 확인" : japanese ? "こたえあわせ" : "Kolla svaret"}</span>
          </Button>
        </div> : <div className="sound-play-answer-area sound-play-picture-grid grid gap-x-2 gap-y-1 sm:gap-x-3 sm:gap-y-1.5 w-full">{round[2].map(word =>
          <div key={word} className="sound-play-picture-option min-w-0">
          <button disabled={solved} onClick={() => choose(word)} className="sound-play-picture-card relative flex min-h-32 min-w-0 flex-1 flex-col items-center justify-center rounded-2xl border-2 border-teal-800 bg-white px-1 py-2 shadow-md transition-shadow hover:border-purple-300 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-700 sm:min-h-40 sm:rounded-3xl"
            aria-label={concealAnswers && !solved ? soundChallengePictureLabel(language, round[2].indexOf(word), "picture") : solved && word === round[1] ? soundPlayText(word) + (local ? ", " + correctLabel : english ? ", correct answer" : ", rätt svar") : soundPlayText(word)}
            style={solved && word === round[1] ? {
              color: "#14532d",
              backgroundColor: "#bbf7d0",
              backgroundImage: "linear-gradient(155deg, #ecfccb, #bbf7d0)",
              borderColor: "#68b876",
              boxShadow: "0 3px 0 #68b876, 0 5px 10px #16653422",
            } : undefined}>
            {solved && word === round[1] && <Check aria-hidden="true" className="absolute right-1 top-1 z-10 h-6 w-6 rounded-full bg-green-700 p-1 text-white" />}
            <span className="sound-play-picture-art pointer-events-none grid aspect-square w-[85%] max-w-36 shrink-0 grid-cols-1 grid-rows-1 place-items-center [container-type:inline-size] [&>img]:h-full [&>img]:w-full [&>img]:object-contain [&>img]:object-center [&>span]:min-w-0 [&>span]:min-h-0 [&>span]:h-full [&>span]:w-full [&>span]:text-[85cqw] [&>span]:leading-none">
            {environmental ? <ObjectSoundPicture language={language} word={word} /> : finnish && finnishPictureOverrides[word] ? <img src={finnishPictureOverrides[word]} alt="" aria-hidden="true" className="mx-auto block h-12 w-12 sm:h-16 sm:w-16"/> : language === "en" && wordIllustration("en", word) ? <img src={wordIllustration("en", word)} alt="" aria-hidden="true" className="mx-auto block h-12 w-12 sm:h-16 sm:w-16" /> : language !== "sv" ? (pictureFor(word)?.startsWith("/") ? <img src={pictureFor(word)} alt="" aria-hidden="true" className="mx-auto block h-12 w-12 sm:h-16 sm:w-16" /> : <SoundPictureGlyph picture={pictureFor(word)} />) : <Picture word={word} />}
            </span>
            {(!concealAnswers || solved) && <SoundPictureLabel text={soundPlayText(word)} language={language} />}
          </button>
          {(!adaptiveBlend||solved)&&<button type="button" aria-label={challenge && !solved ? soundChallengePictureLabel(language, round[2].indexOf(word), "playPicture") : `${picturePlayLabel[language]}: ${soundPlayText(word)}`} data-audio-exercise-id={environmental ? `sound-play:object:${objectSound(language, word)?.clip ?? ''}` : `sound-play:${language}:${activity?.oralTaskId ?? 'general'}:answer`}          onClick={() => { if (environmental) { const sound = objectSound(language, word); if (sound) playObjectSound(sound.clip); } else say(soundPlayText(word), `sound-play:${language}:${activity?.oralTaskId ?? 'general'}:answer`); }} className="sound-play-picture-replay mx-auto flex min-h-12 sm:min-h-14 max-w-full items-center justify-center gap-1.5 rounded-full border-2 border-purple-100 bg-white/90 px-3 sm:px-4 py-2 text-xs sm:text-sm font-extrabold text-purple-950 shadow-sm hover:border-purple-300 hover:shadow-md">
            <Volume2 aria-hidden="true" size={18} className="shrink-0" /><span className="[overflow-wrap:anywhere]">{picturePlayLabel[language]}</span>
          </button>}
          </div>)}</div>}

      </>
  </section>;
}


