import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  SPEECH_SPEED_MIN, SPEECH_SPEED_NORMAL, SPEECH_SPEED_STEP,
  setKeepSpeechSpeed, setSpeechSpeed, startSpeechSpeedTask, useSpeechSpeed,
} from "@/utils/speechSpeed";

// [speed, keep the speed, back to normal]
const labels: Record<string, readonly [string, string, string]> = {
  sv: ["Hastighet", "Behåll hastigheten", "Normal hastighet"],
  en: ["Speed", "Keep this speed", "Normal speed"],
  da: ["Hastighed", "Behold hastigheden", "Normal hastighed"],
  nb: ["Hastighet", "Behold hastigheten", "Normal hastighet"],
  fi: ["Nopeus", "Säilytä nopeus", "Normaali nopeus"],
  is: ["Hraði", "Halda hraðanum", "Venjulegur hraði"],
  de: ["Tempo", "Tempo beibehalten", "Normales Tempo"],
  es: ["Velocidad", "Mantener la velocidad", "Velocidad normal"],
  fr: ["Vitesse", "Garder la vitesse", "Vitesse normale"],
  sr: ["Брзина", "Задржи брзину", "Нормална брзина"],
  "zh-Hans": ["速度", "保持速度", "正常速度"],
  ja: ["はやさ", "はやさをそのままにする", "ふつうのはやさ"],
  ko: ["속도", "속도 유지", "보통 속도"],
};

interface SpeechSpeedControlProps {
  language: string;
  /** Changes with every new task, so that an unkept speed returns to normal. */
  taskKey: string;
}

/** Small arrow to the right of Hör. The menu floats, so nothing in the game moves. */
const SpeechSpeedControl = ({ language, taskKey }: SpeechSpeedControlProps) => {
  const { percent, keep } = useSpeechSpeed();
  const [speed, keepLabel, normal] = labels[language] ?? labels.en;
  const previousTask = useRef(taskKey);
  useEffect(() => {
    if (previousTask.current === taskKey) return;
    previousTask.current = taskKey;
    startSpeechSpeedTask();
  }, [taskKey]);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" lang={language} className="speech-speed-trigger" aria-label={speed} title={speed}>
          <span aria-hidden="true">{speed}</span>
          <ChevronDown aria-hidden="true" strokeWidth={3} />
        </button>
      </PopoverTrigger>
      <PopoverContent side="bottom" align="center" sideOffset={6} collisionPadding={10} lang={language}
        className="speech-speed-menu" aria-label={speed} onKeyDown={event => { if (event.key !== "Escape") event.stopPropagation(); }}>
        <div className="speech-speed-heading"><span>{speed}</span><output>{percent} %</output></div>
        <div className="speech-speed-row">
          <span aria-hidden="true">🐢</span>
          <input type="range" min={SPEECH_SPEED_MIN} max={SPEECH_SPEED_NORMAL} step={SPEECH_SPEED_STEP} value={percent}
            aria-label={speed} aria-valuetext={`${percent} %`} onChange={event => setSpeechSpeed(Number(event.target.value))} />
          <span aria-hidden="true">🐇</span>
        </div>
        <label className="speech-speed-keep">
          <input type="checkbox" checked={keep} onChange={event => setKeepSpeechSpeed(event.target.checked)} />
          {keepLabel}
        </label>
        <button type="button" className="speech-speed-normal" disabled={percent === SPEECH_SPEED_NORMAL}
          onClick={() => setSpeechSpeed(SPEECH_SPEED_NORMAL)}>{normal}</button>
      </PopoverContent>
    </Popover>
  );
};

export default SpeechSpeedControl;
