import { localSoundPlay } from "@/content/localSoundPlay";
import type { ContentLanguage } from "@/content/validation";
import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { swedishPracticeModes, type PracticeMode as SoundPlayMode } from "@/content/swedishListeningPath";

import { englishModes } from "@/content/englishSoundPlay";

const icons: Record<SoundPlayMode, string> = {
  course: "👣", sentence: "💬", phonemes: "👂", listen: "👂", syllables: "👏", compounds: "🧩", ending: "🔊", memory: "🧠", all: "🟨🟦", rhyme: "💬", onset: "🔊", blend: "🧩", first: "👂", middle: "👂", last: "👂",
};
function ModeIcon({ mode }: { mode: SoundPlayMode }) {
  return <span className="bornholm-mode-icon" aria-hidden="true">{icons[mode]}{(mode === "first" || mode === "middle" || mode === "last") && <small>{mode === "first" ? "1" : mode === "middle" ? "2" : "3"}</small>}</span>;
}
export default function SoundPlayModePicker({ language = 'sv', value, onChange }: { language?: ContentLanguage; value: SoundPlayMode; onChange: (mode: SoundPlayMode) => void }) {
  const local = localSoundPlay(language);
  const english = language === 'en';
  return <Select.Root value={value} onValueChange={mode => onChange(mode as SoundPlayMode)}>
    <Select.Trigger className="bornholm-picker-pill bornholm-mode-trigger" aria-label={local?.name ?? (english ? "Practice mode" : "Träningssätt")}>
      <Select.Value />
      <Select.Icon asChild><ChevronDown aria-hidden="true" className="bornholm-picker-chevron" /></Select.Icon>
    </Select.Trigger>
    <Select.Portal>
      <Select.Content position="popper" sideOffset={8} collisionPadding={12} className="bornholm-mode-menu">
        <Select.ScrollUpButton className="bornholm-mode-scroll"><ChevronUp aria-hidden="true" /></Select.ScrollUpButton>
        <Select.Viewport>
          {(local?.modes ?? (english ? englishModes : swedishPracticeModes)).map(mode => <Select.Item value={mode.value} key={mode.value} className="bornholm-mode-item" textValue={mode.label}>
            <Select.ItemText><span className="bornholm-mode-copy"><ModeIcon mode={mode.value}/><span>{mode.label}</span></span></Select.ItemText>
            <Select.ItemIndicator className="bornholm-mode-check"><Check aria-hidden="true" strokeWidth={3}/></Select.ItemIndicator>
          </Select.Item>)}
        </Select.Viewport>
        <Select.ScrollDownButton className="bornholm-mode-scroll"><ChevronDown aria-hidden="true" /></Select.ScrollDownButton>
      </Select.Content>
    </Select.Portal>
  </Select.Root>;
}

