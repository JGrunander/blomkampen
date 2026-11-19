import {finnishPictureOverrides} from "@/content/finnishListeningPath";
import {objectSound, objectSoundCopy} from "@/content/objectSoundPlay";
import { localSoundPlay } from "@/content/localSoundPlay";
import { beginnerWords } from "@/content/beginnerWords";
import { soundChallengeVoiceCopy, soundChallengePictureLabel } from "@/content/soundChallengeVoiceCopy";
import {tapControlsFor} from "@/content/soundTapControlCopy";
import {soundTapReveal} from "@/content/soundTapReveal";
import {questionForSoundRound, replayLabelForSoundRound, helpForSoundRound} from "@/content/soundPlayQuestionCopy";
import type { ContentLanguage } from "@/content/validation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, RotateCcw, Volume2 } from "lucide-react";
import { cancelSpeech, speakText } from "@/utils/speechHelper";
import FlowerDisplay, { type FlowerType, type PotType } from "@/components/FlowerDisplay";
import { SoundPictureLabel } from "@/components/SoundPictureLabel";
import { Button } from "@/components/ui/button";

import { soundPlayPictures as pictures, soundPlayText, type SoundPlayRound } from "@/content/swedishSoundPlayWords";
import type { PracticeMode as SoundPlayMode } from "@/content/swedishListeningPath";
import { soundPracticeLabel } from "@/components/SoundPlayModePicker";
import { createSoundPlayDeck, soundRoundStage } from "@/content/soundRoundQueue";
import {advanceBlendProgress,blendLevelForRound,initialBlendProgress,shortSoundPrompt,type BlendLevel} from "@/content/soundPlayAdaptive";
import { playableSoundRounds } from "@/content/playableSoundRounds";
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
const pictureIndices = new Map(listeningPictures.map(([name], index) => [name, index]));
const sheets = import.meta.glob<string>("/src/assets/bornholmslek/bilder-*.webp", {
  eager: true, import: "default", query: "?url",
});

export function Picture({ word }: { word: string }) {
  const reviewed = swedishPictureOverrides[word];
  if (reviewed) return <img src={reviewed} alt="" aria-hidden="true" className="mx-auto block h-12 w-12 sm:h-16 sm:w-16" />;
  const index = pictureIndices.get(word);
  if (index === undefined) return <span aria-hidden="true" className="block text-4xl">{pictures[word]}</span>;
  const sheet = sheets[`/src/assets/bornholmslek/bilder-${Math.floor(index / 100)}.webp`];
  const tile = index % 100;
  return <span aria-hidden="true" className="mx-auto block h-12 w-12 sm:h-16 sm:w-16" style={{
    backgroundImage: `url("${sheet}")`,
    backgroundSize: "1000% 1000%",
    backgroundPosition: `${(tile % 10) * 100 / 9}% ${Math.floor(tile / 10) * 100 / 9}%`,
  }} />;
}
type Word = string;

export default function SwedishSoundPlay({ language = 'sv', muted, flowerType, potType, trainingMode = "all", onCourseComplete }: { language?: ContentLanguage; muted?: boolean; flowerType?: FlowerType; potType?: PotType; trainingMode?: SoundPlayMode; onCourseComplete?: () => void }) {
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
  const sessionKey=language+":"+trainingMode;
  const adaptiveBlend=language==="sv"&&trainingMode==="compounds";
  const [blendLevel,setBlendLevel]=useState<BlendLevel>("easy");
  const blendProgress=useRef({...initialBlendProgress});
  const attemptedThisRound=useRef(false);
  const introducedCategories=useRef(new Set<string>());
  const bankRounds=useMemo(()=>{
    const bank=playableSoundRounds(language,trainingMode);
    return createSoundPlayDeck(bank,trainingMode);
  },[language,trainingMode,cycle]);
  const rounds=useMemo(()=>adaptiveBlend
    ?bankRounds.filter(item=>blendLevelForRound(item)===blendLevel)
    :bankRounds,[adaptiveBlend,bankRounds,blendLevel]);
  const previousMode = useRef<string | null>(null);
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [solved, setSolved] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [taps, setTaps] = useState(0);
  const [wrongChecks, setWrongChecks] = useState(0);
  const [audioIssue, setAudioIssue] = useState("");
  const playbackGeneration = useRef(0);
  function stopPlayback() {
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
    const url = audioClips[`/src/assets/bornholmslek/ljud/${name}.mp3`]
      ?? stormClips[`/src/assets/bornholmslek/ljud/${name}.wav`];
    if (!url) { setAudioIssue(objectSoundCopy[language].error); return; }
    const clip = new Audio(url);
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

  function playRound(item: SoundPlayRound, replayOnly = false) {
    const oralChallenge = item[3]?.stage === "oddOnset" || item[3]?.stage === "removePart";
    stopPlayback();
    setAudioIssue("");
    if (muted || isAudioMuted()) {
      if (oral) setAudioIssue(oralChallenge ? challengeVoice.muted : item[3]?.clip ? objectSoundCopy[language].muted : danish ? "Slå lyden til, og tryk på Afspil igen." : norwegian ? "Slå på lyden og trykk Spill av igjen." : finnish ? "Laita ääni päälle ja paina Kuuntele uudelleen." : english ? "Turn on sound, then press Listen again." : spanish ? "Activa el sonido y pulsa Reproducir otra vez." : french ? "Active le son et appuie sur Écouter." : german ? "Schalte den Ton ein und drücke erneut auf Abspielen." : serbian ? "Укључи звук и поново притисни Пусти." : chinese ? "请打开声音，然后再按播放。" : korean ? "소리를 켜고 재생을 다시 눌러 주세요." : japanese ? "音をオンにして、もう一度再生してください。" : "Slå på ljudet och tryck på Spela igen.");
      return;
    }
    const activity = item[3];
    const categoryKey=[language,soundRoundStage(item),activity?.unit??"",adaptiveBlend?(activity?.spokenSegments?.length?"syllable-blend":"compound-blend"):""].join(":");
    const firstInstruction=!introducedCategories.current.has(categoryKey);
    if (activity?.clip) {
      const generation = playbackGeneration.current;
      const startClip = () => {
        if (generation !== playbackGeneration.current || muted || isAudioMuted()) return;
        const url = audioClips[`/src/assets/bornholmslek/ljud/${activity.clip}.mp3`]
          ?? stormClips[`/src/assets/bornholmslek/ljud/${activity.clip}.wav`];
        if (!url) { setAudioIssue(objectSoundCopy[language].error); return; }
        const clip = new Audio(url);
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
      // The introduction belongs to the first task even if the child moves on
      // before speech finishes. A stale completion must not schedule it again.
      introducedCategories.current.add(categoryKey);
      void Promise.resolve(speakText(item[0] + (english ? " Listen and choose a picture." : swedish ? " Lyssna och välj en bild." : finnish ? " Kuuntele ja valitse kuva." : danish ? " Lyt og vælg billedet." : german ? " Hör zu und wähle ein Bild." : serbian ? " Слушај и изабери слику." : chinese ? " 请听声音，选择对应的图片。" : korean ? " 소리를 듣고 그림을 골라요." : japanese ? " 音を聞いて、絵を選ぼう。" : ""), language)).then(result => {
        if (generation !== playbackGeneration.current || muted || isAudioMuted()) return;
        if (result === "cancelled") return;
        if(result === "unavailable" || result === "error") introducedCategories.current.delete(categoryKey);
        if (result !== "spoken") setAudioIssue(danish ? "Instruktionen kunne ikke læses højt. Lyden kan stadig afspilles." : norwegian ? "Instruksjonen kunne ikke leses opp. Lyden kan spilles av." : finnish ? "Ohjetta ei voitu lukea. Ääni voidaan silti toistaa." : english ? "The instruction could not be spoken. The sound can still play." : spanish ? "No se pudo leer la instrucción en voz alta. La grabación todavía se puede reproducir." : french ? "La consigne n’a pas pu être lue. Le son peut quand même être joué." : german ? "Die Anweisung konnte nicht vorgelesen werden. Das Geräusch lässt sich trotzdem abspielen." : serbian ? "Упутство није прочитано. Снимак се ипак може пустити." : chinese ? "语音说明暂时无法朗读，但仍可以播放录音。" : korean ? "안내 음성은 사용할 수 없지만 녹음은 재생할 수 있어요." : japanese ? "説明の音声が使えませんが、録音は再生できます。" : "Instruktionen kunde inte läsas upp. Klippet kan spelas ändå.");
        startClip();
      }).catch(() => {
        if (generation !== playbackGeneration.current || muted || isAudioMuted()) return;
        introducedCategories.current.delete(categoryKey);
        setAudioIssue(danish ? "Instruktionen kunne ikke læses højt. Lyden kan stadig afspilles." : norwegian ? "Instruksjonen kunne ikke leses opp. Lyden kan spilles av." : finnish ? "Ohjetta ei voitu lukea. Ääni voidaan silti toistaa." : english ? "The instruction could not be spoken. The sound can still play." : spanish ? "No se pudo leer la instrucción en voz alta. La grabación todavía se puede reproducir." : french ? "La consigne n’a pas pu être lue. Le son peut quand même être joué." : german ? "Die Anweisung konnte nicht vorgelesen werden. Das Geräusch lässt sich trotzdem abspielen." : serbian ? "Упутство није прочитано. Снимак се ипак може пустити." : chinese ? "语音说明暂时无法朗读，但仍可以播放录音。" : korean ? "안내 음성은 사용할 수 없지만 녹음은 재생할 수 있어요." : japanese ? "説明の音声が使えませんが、録音は再生できます。" : "Instruktionen kunde inte läsas upp. Klippet kan spelas ändå.");
        startClip();
      });
    } else {
      const instruction = activity?.taps
        ? (danish ? (activity.unit === "words" ? "Lyt til sætningen efter pausen. Tryk én gang for hvert ord. Tjek derefter svaret. … " : "Lyt til ordet efter pausen. Klap én gang for hver stavelse. Tjek derefter svaret. … ") : norwegian ? (activity.unit === "words" ? "Lytt til setningen etter pausen. Trykk én gang for hvert ord. Sjekk så svaret. … " : "Lytt til ordet etter pausen. Klapp én gang for hver stavelse. Sjekk så svaret. … ") : finnish ? (activity.unit === "words" ? "Kuuntele lause tauon jälkeen. Napauta kerran jokaista kuulemaasi sanaa kohti. Tarkista sitten vastaus. … " : "Kuuntele sana tauon jälkeen. Napauta kerran jokaista kuulemaasi tavua kohti. Tarkista sitten vastaus. … ") : english ? (activity.unit === "words" ? "After the pause, tap once for each word you hear. Then press the tick. … " : "After the pause, tap once for each syllable you hear. Then press the tick. … ")
          : spanish ? (activity.unit === "words" ? "Escucha la frase después de la pausa. Da una palmada por cada palabra. Comprueba tu respuesta. … " : "Escucha la palabra después de la pausa. Da una palmada por cada sílaba. Comprueba tu respuesta. … ")
          : french ? (activity.unit === "words" ? "Écoute la phrase après la pause. Compte chaque mot. Vérifie ta réponse. … " : "Écoute le mot après la pause. Frappe pour chaque syllabe. Vérifie ta réponse. … ")
          : german ? (activity.unit === "words" ? "Hör nach der Pause den Satz. Tippe für jedes gesprochene Wort einmal. Prüfe dann deine Antwort. … " : "Hör nach der Pause das Wort. Klatsche für jede gesprochene Silbe einmal. Prüfe dann deine Antwort. … ")
          : serbian ? (activity.unit === "words" ? "После паузе слушај реченицу. Пљесни једном за сваку изговорену реч. Провери одговор. … " : "После паузе слушај реч. Пљесни једном за сваки изговорени слог. Провери одговор. … ")
          : chinese ? (activity.unit === "words" ? "请听下面的句子，听见一个词就拍一下，然后检查答案。…… " : "请听下面的词语，每听到一个音节就拍一下，然后检查答案。…… ")
          : korean ? (activity.unit === "words" ? "문장을 듣고 어절마다 한 번씩 눌러 보세요. 조사는 앞말과 함께 세요. …… " : "낱말을 듣고, 들리는 음절마다 한 번씩 박수를 쳐 보세요. …… ") : japanese ? "ことばを聞いて、拍（モーラ）の数だけたたこう。…… "
          : activity.unit === "ord" ? "Räkna bara orden i meningen efter pausen. … " : "Räkna bara stavelserna i ordet efter pausen. … ")
        : "";
      const generation = playbackGeneration.current;
      // In every staged compound-synthesis exercise, speak the parts with a pause instead of a literal plus sign.
      const spokenQuestion = (english ? englishChallengeSpokenPrompt(item) : swedish ? swedishChallengeSpokenPrompt(item) : finnish ? finnishChallengeSpokenPrompt(item) : norwegian ? norwegianChallengeSpokenPrompt(item) : danish ? danishChallengeSpokenPrompt(item) : spanish ? spanishChallengeSpokenPrompt(item) : french ? frenchChallengeSpokenPrompt(item) : german ? germanChallengeSpokenPrompt(item) : serbian ? serbianChallengeSpokenPrompt(item) : chinese ? chineseChallengeSpokenPrompt(item) : japanese ? japaneseChallengeSpokenPrompt(item) : korean ? koreanChallengeSpokenPrompt(item) : undefined) ?? (activity?.stage === "compounds"
        ? item[0].replace(/\s+\+\s+/gu, " … ")
        : item[0]);
      const brief=(!firstInstruction||replayOnly)?shortSoundPrompt(item,language):undefined;
      // Never repeat a full rhyme instruction as a supposed word-only replay.
      // If the original spoken template cannot be recognized, keep the exercise
      // unanswered and report the audio issue instead of guessing the cue.
      if ((soundRoundStage(item) === "rhyme" || soundRoundStage(item) === "ending" || activity?.stage === "memory" || activity?.sequence) && (!firstInstruction || replayOnly) && !brief) {
        setAudioIssue(challengeVoice.failed);
        return;
      }
      const syllableParts=activity?.spokenSegments?.join(" … ");
      const firstSyllableIntro=adaptiveBlend&&syllableParts&&firstInstruction?"Sätt ihop stavelserna och välj rätt bild. … ":"";
      const spoken=(firstInstruction&&!replayOnly?instruction+firstSyllableIntro:"")+(syllableParts??brief??spokenQuestion);
      if (firstInstruction && !replayOnly) introducedCategories.current.add(categoryKey);
      void Promise.resolve(speakText(spoken,language)).then(result => {
        if (generation !== playbackGeneration.current || muted || isAudioMuted()) return;
        if (firstInstruction && !replayOnly && (result === "unavailable" || result === "error")) introducedCategories.current.delete(categoryKey);
        if (result === "unavailable" || result === "error") setAudioIssue(oralChallenge ? challengeVoice.failed : danish ? "Spørgsmålet kunne ikke læses højt. Kontrollér dansk stemme, og afspil igen." : norwegian ? "Spørsmålet kunne ikke leses opp. Kontroller norsk stemme og spill av igjen." : finnish ? "Kysymystä ei voitu lukea. Tarkista suomenkielinen ääni ja kuuntele uudelleen." : english ? "The question could not be spoken. Check the English voice and press Listen again." : spanish ? "No se pudo leer la pregunta. Comprueba la voz en español y pulsa Reproducir." : french ? "La question n’a pas pu être lue. Vérifie la voix française." : language === "de" ? "Die Frage konnte nicht vorgelesen werden. Prüfe die deutsche Stimme und höre noch einmal zu." : serbian ? "Питање није могло да се прочита наглас. Проверите српски глас и покушајте поново." : chinese ? "无法朗读问题。请检查普通话语音，然后重新按播放。" : korean ? "한국어 음성을 확인하고 다시 재생해 주세요." : japanese ? "日本語の音声を確認して、もう一度再生してください。" : "Frågan kunde inte läsas upp. Kontrollera rösten och tryck på Spela igen.");
      }).catch(() => {
        if (generation === playbackGeneration.current && !muted && !isAudioMuted() && firstInstruction && !replayOnly) introducedCategories.current.delete(categoryKey);
        if (generation === playbackGeneration.current && !muted && !isAudioMuted()) setAudioIssue(oralChallenge ? challengeVoice.failed : danish ? "Spørgsmålet kunne ikke læses højt. Afspil igen." : norwegian ? "Spørsmålet kunne ikke leses opp. Spill av igjen." : finnish ? "Kysymystä ei voitu lukea. Kuuntele uudelleen." : english ? "The question could not be spoken. Press Listen again." : spanish ? "No se pudo leer la pregunta. Pulsa Reproducir otra vez." : french ? "La question n’a pas pu être lue. Réessaie." : language === "de" ? "Die Frage konnte nicht vorgelesen werden. Versuche es erneut." : serbian ? "Питање није могло да се прочита наглас. Покушајте поново." : chinese ? "无法朗读问题。请再按一次播放。" : korean ? "한국어 음성을 재생할 수 없어요. 다시 시도해 주세요." : japanese ? "音声を再生できませんでした。もう一度ためしてください。" : "Frågan kunde inte läsas upp. Tryck på Spela igen.");
      });
    }
  }
  useEffect(() => {
    if (previousMode.current === sessionKey) return;
    previousMode.current = sessionKey;
    // Stop old clips and invalidate pending errors when a mode/locale changes.
    stopPlayback();
    setAudioIssue("");
    setIndex(0);
    setFeedback("");
    setSolved(false);
    setTaps(0);
    setWrongChecks(0);
    attemptedThisRound.current=false;
    blendProgress.current={...initialBlendProgress};
    setBlendLevel("easy");
  }, [sessionKey]);


  function say(text: string) {
    stopPlayback();
    // In the two oral challenges, picture-by-picture replay needs the same
    // visible voice-error feedback as the main Hör/Listen control.
    if (!challenge) {
      if (!muted && !isAudioMuted()) void speakText(text, language);
      return;
    }
    setAudioIssue("");
    if (muted || isAudioMuted()) {
      setAudioIssue(challengeVoice.muted);
      return;
    }
    const generation = playbackGeneration.current;
    void Promise.resolve(speakText(text, language)).then(result => {
      // A later picture, Hör, mute or Nästa must never revive an old error.
      if (generation !== playbackGeneration.current || muted || isAudioMuted()) return;
      if (result === "unavailable" || result === "error") setAudioIssue(challengeVoice.failed);
    }).catch(() => {
      if (generation === playbackGeneration.current && !muted && !isAudioMuted()) {
        setAudioIssue(challengeVoice.failed);
      }
    });
  }

  function next() {
    // Cancel the previous voice/clip synchronously before navigating.
    stopPlayback();
    setAudioIssue("");
    if(adaptiveBlend&&!attemptedThisRound.current)blendProgress.current=advanceBlendProgress(blendProgress.current,"skip");
    attemptedThisRound.current=false;
    if (trainingMode === "course" && onCourseComplete && beginnerWords[language]?.length === 50 && index === rounds.length - 1) {
      onCourseComplete();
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
    if (nextIndex === 0) setCycle(n => n + 1);
  }

  const round = previousMode.current !== sessionKey ? rounds[0] : rounds[index];
  // Stop previous audio before entering the new learning task.
  useEffect(() => { stopPlayback(); setAudioIssue(""); }, [round, language]);
  // Start each task immediately. Its category introduction is spoken once per
  // language during this mounted play session; later rounds use the short cue.
  useEffect(() => {
    if (muted || isAudioMuted()) return;
    playRound(round);
    // The new cue follows the task rather than unrelated feedback state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, language, muted]);
  useEffect(() => {
    if (muted) {
      stopPlayback();
      setAudioIssue("");
    }
  }, [muted]);
  const activity = round[3];
  const tapControls = activity?.taps ? tapControlsFor(language, activity.unit) : null;
  const revealedAnswer = activity?.taps && (solved || wrongChecks >= 3) ? soundTapReveal(round, language) : null;
  const environmental = activity?.stage === "listen";
  const challenge = activity?.stage === "oddOnset" || activity?.stage === "removePart";
  const concealAnswers=challenge||adaptiveBlend;
  const taskLabel = questionForSoundRound(language, round, trainingMode);
  const replayLabel = replayLabelForSoundRound(language, round, trainingMode);
  const retryLabel = oral && feedback ? (challenge ? challengeVoice.retry : danish ? "Prøv igen" : norwegian ? "Prøv igjen" : finnish ? "Yritä uudelleen" : english ? "Try again" : spanish ? "Inténtalo otra vez" : french ? "Réessaie" : german ? "Versuch es noch einmal" : serbian ? "Покушај поново" : chinese ? "再试一次" : japanese ? "もう一度ためそう" : korean ? "다시 해 보세요" : "Försök igen") : feedback;

  function checkTaps() {
    if (!activity?.taps) return;
    // End the spoken task before checking so the gentle correct tone cannot
    // overlap an unfinished sentence or syllable reading. Taps remain intact.
    stopPlayback();
    setAudioIssue("");
    const correct = taps === activity.taps;
    if (correct && !solved) playBornholmslekSuccessTone({correct, alreadySolved:solved, muted: Boolean(muted)});
    const unit = danish ? (activity.unit === "words" ? "ord" : taps === 1 ? "stavelse" : "stavelser") : norwegian ? (activity.unit === "words" ? "ord" : taps === 1 ? "stavelse" : "stavelser") : finnish ? (activity.unit === "words" ? (taps === 1 ? "sana" : "sanaa") : (taps === 1 ? "tavu" : "tavua")) : english ? (activity.unit === "words" ? (taps === 1 ? "word" : "words") : taps === 1 ? "syllable" : "syllables") : spanish ? (activity.unit === "words" ? (taps === 1 ? "palabra" : "palabras") : (taps === 1 ? "sílaba" : "sílabas")) : french ? (activity.unit === "words" ? (taps === 1 ? "mot" : "mots") : (taps === 1 ? "syllabe" : "syllabes")) : german ? (activity.unit === "words" ? (taps === 1 ? "Wort" : "Wörter") : (taps === 1 ? "Silbe" : "Silben")) : serbian ? (activity.unit === "words" ? (taps === 1 ? "реч" : "речи") : taps === 1 ? "слог" : "слога") : chinese ? (activity.unit === "words" ? "个词" : "个音节") : korean ? (activity.unit === "words" ? "어절" : "음절") : japanese ? "拍" : taps === 1 && activity.unit === "stavelser" ? "stavelse" : activity.unit;
    const reply = correct ? (danish ? `${correctLabel} ${activity.unit === "words" ? "Sætningen" : "Ordet"} har ${taps} ${unit}.` : norwegian ? `${correctLabel} ${activity.unit === "words" ? "Setningen" : "Ordet"} har ${taps} ${unit}.` : finnish ? `${correctLabel} ${activity.unit === "words" ? "Lauseessa" : "Sanassa"} ${round[0].replace(/\.$/, "")} on ${taps} ${unit}.` : spanish ? `${correctLabel} ${activity.unit === "words" ? "La frase" : "La palabra"} tiene ${taps} ${unit}.` : french ? `${correctLabel} ${activity.unit === "words" ? "La phrase" : "Le mot"} contient ${taps} ${unit}.` : german ? `${correctLabel} ${activity.unit === "words" ? "Der Satz" : "Das Wort"} hat ${taps} ${unit}.` : serbian ? `${correctLabel} ${activity.unit === "words" ? "Реченица" : "Реч"} има ${taps} ${unit}.` : chinese ? `${correctLabel} ${activity.unit === "words" ? "这句话" : "这个词"}有${taps}${unit}。` : korean ? `${correctLabel} 「${round[0]}」에는 ${taps}개의 ${unit}이 있어요.` : japanese ? `${correctLabel} 「${round[0]}」は${taps}${unit}です。` : `${correctLabel} ${round[0]} ${taps} ${unit}.`) : danish ? "Lyt, og prøv igen." : norwegian ? "Lytt og prøv igjen." : finnish ? "Kuuntele ja yritä uudelleen." : spanish ? "Escucha y vuelve a intentarlo." : french ? "Écoute et réessaie." : german ? "Hör noch einmal zu und versuche es erneut." : serbian ? "Слушај поново и покушај још једном." : chinese ? "再听一遍，然后重试。" : korean ? "다시 듣고 한 번 더 해 보세요." : japanese ? "もう一度聞いて、ためしてみよう。" : english ? "Listen and try again." : "Lyssna och försök igen.";
    setSolved(correct);
    setFeedback(reply);
    if (!correct) setWrongChecks(n => n + 1);
    // Keep the count after a wrong answer so the child can adjust it or reset manually.
    // Answer feedback never starts speech; new-task cues are handled separately.
  }
  function choose(word: Word) {
    // The child's answer ends the current spoken question or object clip.
    // Stop first, THEN play a success tone; wrong answers remain retryable.
    stopPlayback();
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
  return <section data-sound-play="" data-answer-kind={activity?.taps ? "count" : "pictures"} lang={language} aria-label={local?.name ?? (english ? "Sound Games" : "Bornholmslek")} className="mx-auto w-full max-w-md flex flex-col items-center gap-3 px-2 text-center">
      <div className="flex w-full justify-center sm:-mt-12" data-testid="sound-play-reveal-place">
        {revealedAnswer ? (
          <div data-testid="sound-play-revealed-answer" className="sound-play-answer-reveal flex w-full min-h-[166px] flex-col items-center justify-center gap-3 rounded-[2rem] border-4 border-white bg-gradient-to-br from-purple-100 via-fuchsia-100 to-purple-200 p-4 text-purple-950 shadow-md sm:min-h-[210px] sm:p-5">
            <span className="rounded-full border-2 border-white bg-yellow-100 px-5 py-2 text-base font-black shadow-sm sm:text-lg">
              {solved ? revealedAnswer.correctLabel : revealedAnswer.afterLabel}
            </span>
            <div aria-label={revealedAnswer.spokenText} className="flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-2 rounded-3xl bg-white/85 px-3 py-3 text-lg font-black leading-snug sm:px-5 sm:text-2xl">
              {revealedAnswer.parts.map((part, partIndex) => (
                <span key={partIndex} className="inline-flex max-w-full min-w-0 items-center gap-2">
                  {partIndex > 0 && <span aria-hidden="true" className="font-bold text-purple-800">|</span>}
                  <span className={"min-w-0 max-w-full break-words rounded-xl px-1.5 py-1 " + ["bg-yellow-100 text-purple-950", "bg-sky-100 text-indigo-950", "bg-emerald-100 text-green-950", "bg-rose-100 text-fuchsia-950"][partIndex % 4]}>
                    {part}
                  </span>
                </span>
              ))}
            </div>
            <strong className="rounded-full bg-white/80 px-4 py-1 text-base font-black tabular-nums sm:text-lg">{revealedAnswer.countLabel}</strong>
          </div>
        ) : (
          <div className="sound-play-flower"><div><FlowerDisplay flowerType={flowerType} potType={potType} wrongGuesses={0} maxWrong={6} gameWon={solved} sad={!solved && Boolean(feedback)} scale={0.82} /></div></div>
        )}
      </div>
      {adaptiveBlend&&<p role="status" className="rounded-full border border-purple-200 bg-purple-50 px-4 py-2 text-sm font-bold text-purple-950">Sätt ihop ord · {blendLevel==="easy"?"Lätt":blendLevel==="medium"?"Medel":"Svår"}</p>}
      {trainingMode === "course" && oral && <p role="status" className="rounded-full border border-purple-200 bg-purple-50 px-4 py-2 text-sm font-bold text-purple-950">
        {danish ? "Øv trin for trin" : norwegian ? "Øv trinnvis" : finnish ? "Harjoittele vaiheittain" : english ? "Step by step" : spanish ? "Practica paso a paso" : french ? "Pas à pas" : german ? "Schritt für Schritt" : serbian ? "Корак по корак" : chinese ? "循序练习" : korean ? "차근차근 연습" : japanese ? "じゅんばんにれんしゅう" : "Träna steg för steg"} · {soundPracticeLabel(language, soundRoundStage(round))}
      </p>}
      <>
      <header className="sound-play-signs grid w-full grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)] items-center">
        <div className="sound-play-sign-slot sound-play-feedback-slot w-full">
          <p role="status" aria-live="polite" aria-atomic="true" className={`sound-play-feedback ${feedback ? solved ? "sound-play-correct" : "sound-play-retry" : "invisible"}`}>
            {feedback && <>
              {solved && <Check size={28} strokeWidth={4} aria-hidden="true" />}
              <span>{solved ? correctLabel : retryLabel}</span>
              <span className="sr-only"> {solved ? feedback.slice(correctLabel.length).trim() : feedback}</span>
            </>}
          </p>
        </div>
        <h2 className="sound-play-task min-w-0 break-words text-2xl font-black">{oral ? taskLabel : round[0]}</h2>
        <div className="sound-play-sign-slot w-full">
          <Button onClick={next} className="sound-play-forward h-auto min-h-12 sm:min-h-14 max-w-full whitespace-normal" aria-label={nextLabel}>
            <span className="sound-play-next-label">{nextLabel}</span><span className="sound-play-next-hand" aria-hidden="true">👉</span>
          </Button>
        </div>
      </header>
        <p className="max-w-sm px-2 text-base font-semibold leading-relaxed text-purple-950">{helpForSoundRound(language,round,trainingMode)}</p>
        <button type="button" aria-label={replayLabel} title={replayLabel} onClick={() => playRound(round)}
          className="flex min-h-12 sm:min-h-14 items-center justify-center gap-2 rounded-full border-2 border-white bg-gradient-to-br from-sky-400 to-blue-500 px-5 sm:px-7 py-2.5 sm:py-3 text-white text-base sm:text-lg font-extrabold shadow-md transition-shadow hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
          <Volume2 aria-hidden="true" className="h-6 w-6 shrink-0" />
          <span>{replayLabel}</span>
        </button>
        {audioIssue && <p role="status">{audioIssue}</p>}
        {activity?.taps ? <div className="sound-play-answer-area w-full space-y-3">
          <div className="sound-play-count-row mx-auto grid w-[94%] grid-cols-[minmax(0,1fr)_minmax(0,0.25fr)_minmax(0,1fr)] gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.25fr)_minmax(0,1fr)_minmax(0,1fr)] sm:gap-3">
          <Button type="button" disabled={solved} onClick={() => { setTaps(n => n + 1); setFeedback(""); }} className="sound-play-count-tap flex min-h-[74.8px] min-w-0 flex-col items-center justify-center gap-1 rounded-[20.4px] border-2 border-white bg-gradient-to-b from-yellow-200 to-amber-400 px-2 py-[10.2px] text-[0.85rem] font-black leading-tight text-purple-950 shadow-md hover:from-yellow-100 hover:to-amber-300 sm:min-h-[81.6px] sm:text-[0.95625rem]">
            <span aria-hidden="true" className="text-[1.59375rem]">👏</span>
            <span>{tapControls?.action}</span>
          </Button>
          <Button type="button" variant="outline" aria-label={tapControls?.undo} title={tapControls?.undo} disabled={solved || taps === 0} onClick={() => { setTaps(n => Math.max(0, n - 1)); setFeedback(""); }} className="sound-play-count-undo flex min-h-[74.8px] min-w-0 self-stretch items-center justify-center rounded-[20.4px] border-2 border-purple-100 bg-purple-50 px-0 text-purple-950 shadow-sm hover:border-purple-300 hover:bg-purple-100 sm:min-h-[81.6px]">
            <ArrowLeft aria-hidden="true" className="h-6 w-6 shrink-0" strokeWidth={3} />
          </Button>
          <output aria-live="polite" aria-atomic="true" className="sound-play-count-value flex min-h-[74.8px] min-w-0 flex-col items-center justify-center gap-1 rounded-[20.4px] border-2 border-purple-100 bg-purple-100 px-2 py-[10.2px] text-[0.74375rem] font-bold leading-tight text-purple-950 shadow-sm sm:min-h-[81.6px] sm:text-[0.85rem]">
            <span>{tapControls?.progress}</span>
            <span className="text-[1.275rem] font-black tabular-nums sm:text-[1.59375rem]">{taps} {danish ? (taps === 1 ? "gang" : "gange") : norwegian ? (taps === 1 ? "gang" : "ganger") : finnish ? "kertaa" : english ? (taps === 1 ? "time" : "times") : spanish ? (taps === 1 ? "vez" : "veces") : french ? "fois" : german ? "Mal" : serbian ? "пута" : chinese ? "次" : korean ? "번" : japanese ? "回" : taps === 1 ? "gång" : "gånger"}</span>
          </output>
          <Button type="button" variant="outline" disabled={solved || !taps} onClick={() => { setTaps(0); setFeedback(""); }} className="sound-play-count-reset col-span-3 flex min-h-[64.6px] min-w-0 items-center justify-center gap-2 rounded-[20.4px] border-2 border-purple-100 bg-white px-3 py-[10.2px] text-[0.85rem] font-extrabold text-purple-950 shadow-sm hover:border-purple-200 hover:bg-purple-50 sm:col-span-1 sm:min-h-[81.6px] sm:flex-col sm:text-[0.95625rem]">
            <RotateCcw aria-hidden="true" className="h-[30.8px] w-[30.8px] text-blue-500" />
            <span>{danish ? "Start forfra" : norwegian ? "Start på nytt" : finnish ? "Aloita alusta" : english ? "Start over" : spanish ? "Empezar de nuevo" : french ? "Recommencer" : german ? "Zurücksetzen" : serbian ? "Почни испочетка" : chinese ? "重新开始" : korean ? "다시 시작" : japanese ? "はじめから" : "Börja om"}</span>
          </Button>
          </div>
          <Button type="button" disabled={solved || !taps} onClick={checkTaps} className="sound-play-count-check w-full flex min-h-[76px] items-center justify-center gap-3 rounded-3xl border-2 border-white bg-gradient-to-b from-green-500 to-green-600 px-4 py-3 text-lg font-black text-white shadow-md hover:from-green-400 hover:to-green-600 sm:col-span-3 sm:min-h-20 sm:text-xl">
            <Check aria-hidden="true" className="h-7 w-7 stroke-[3]" />
            <span style={{fontSize:"115%"}}>{danish ? "Tjek svaret" : norwegian ? "Sjekk svaret" : finnish ? "Tarkista vastaus" : english ? "Check answer" : spanish ? "Comprobar respuesta" : french ? "Vérifier" : german ? "Antwort prüfen" : serbian ? "Провери одговор" : chinese ? "检查答案" : korean ? "정답 확인" : japanese ? "こたえあわせ" : "Kolla svaret"}</span>
          </Button>
        </div> : <div className="sound-play-answer-area sound-play-picture-grid grid gap-2 sm:gap-3 w-full">{round[2].map(word =>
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
            <span className="sound-play-picture-art grid aspect-square w-[85%] max-w-36 shrink-0 place-items-center [container-type:inline-size] [&>img]:h-full [&>img]:w-full [&>img]:object-contain [&>span]:h-full [&>span]:w-full [&>span]:text-[85cqw] [&>span]:leading-none">
            {environmental ? <span aria-hidden="true" className="block text-4xl">{objectSound(language, word)?.picture}</span> : finnish && finnishPictureOverrides[word] ? <img src={finnishPictureOverrides[word]} alt="" aria-hidden="true" className="mx-auto block h-12 w-12 sm:h-16 sm:w-16"/> : language !== "sv" ? (pictureFor(word)?.startsWith("/") ? <img src={pictureFor(word)} alt="" aria-hidden="true" className="mx-auto block h-12 w-12 sm:h-16 sm:w-16" /> : <span aria-hidden="true" className="block text-4xl">{pictureFor(word)}</span>) : <Picture word={word} />}
            </span>
            {(!concealAnswers || solved) && <SoundPictureLabel text={soundPlayText(word)} language={language} />}
          </button>
          {(!adaptiveBlend||solved)&&<button type="button" aria-label={challenge && !solved ? soundChallengePictureLabel(language, round[2].indexOf(word), "playPicture") : `${picturePlayLabel[language]}: ${soundPlayText(word)}`} onClick={() => { if (environmental) { const sound = objectSound(language, word); if (sound) playObjectSound(sound.clip); } else say(soundPlayText(word)); }} className="sound-play-picture-replay mx-auto flex min-h-12 sm:min-h-14 max-w-full items-center justify-center gap-1.5 rounded-full border-2 border-purple-100 bg-white/90 px-3 sm:px-4 py-2 text-xs sm:text-sm font-extrabold text-purple-950 shadow-sm hover:border-purple-300 hover:shadow-md">
            <Volume2 aria-hidden="true" size={18} className="shrink-0" /><span className="[overflow-wrap:anywhere]">{picturePlayLabel[language]}</span>
          </button>}
          </div>)}</div>}

      </>
  </section>;
}


