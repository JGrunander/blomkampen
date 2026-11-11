const modes = {
  mixed: "Blanda båda",
  sounds: "Rim och ordljud",
  order: "Lyssna först och sist",
} as const;

export type SoundPlayMode = keyof typeof modes;

export default function SoundPlayModePicker({ value, onChange }: {
  value: SoundPlayMode;
  onChange: (mode: SoundPlayMode) => void;
}) {
  return <label className="flex flex-wrap items-center justify-center gap-2 py-1 font-semibold">
    Välj lek
    <select className="min-h-11 rounded-xl border border-input bg-background px-3 text-foreground"
      value={value} onChange={event => onChange(event.target.value as SoundPlayMode)}>
      {Object.entries(modes).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select>
  </label>;
}
