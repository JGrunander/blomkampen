import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { soundPlayModes, type SoundPlayMode } from "@/content/swedishSoundPlayWords";

const icons: Record<SoundPlayMode, string> = {
  all: "🟨🟦", rhyme: "💬", onset: "🔊", blend: "🧩", first: "👂", last: "👂",
};
function ModeIcon({ mode }: { mode: SoundPlayMode }) {
  return <span className="bornholm-mode-icon" aria-hidden="true">{icons[mode]}{(mode === "first" || mode === "last") && <small>{mode === "first" ? "1" : "3"}</small>}</span>;
}
export default function SoundPlayModePicker({ value, onChange }: { value: SoundPlayMode; onChange: (mode: SoundPlayMode) => void }) {
  return <Select.Root value={value} onValueChange={mode => onChange(mode as SoundPlayMode)}>
    <Select.Trigger className="bornholm-picker-pill bornholm-mode-trigger" aria-label="Träningssätt">
      <Select.Value />
      <Select.Icon asChild><ChevronDown aria-hidden="true" className="bornholm-picker-chevron" /></Select.Icon>
    </Select.Trigger>
    <Select.Portal>
      <Select.Content position="popper" sideOffset={8} collisionPadding={12} className="bornholm-mode-menu">
        <Select.ScrollUpButton className="bornholm-mode-scroll"><ChevronUp aria-hidden="true" /></Select.ScrollUpButton>
        <Select.Viewport>
          {soundPlayModes.map(mode => <Select.Item value={mode.value} key={mode.value} className="bornholm-mode-item" textValue={mode.label}>
            <Select.ItemText><span className="bornholm-mode-copy"><ModeIcon mode={mode.value}/><span>{mode.label}</span></span></Select.ItemText>
            <Select.ItemIndicator className="bornholm-mode-check"><Check aria-hidden="true" strokeWidth={3}/></Select.ItemIndicator>
          </Select.Item>)}
        </Select.Viewport>
        <Select.ScrollDownButton className="bornholm-mode-scroll"><ChevronDown aria-hidden="true" /></Select.ScrollDownButton>
      </Select.Content>
    </Select.Portal>
  </Select.Root>;
}
