import * as Dialog from "@radix-ui/react-dialog";
import { Check, ChevronDown, X } from "lucide-react";
import { commonExpressions, expressionGroups, type ExpressionLanguage } from "@/content/commonExpressions";
import "./SoundPlayModePicker.css";

const copy = {
  sv: { trigger: "Fraser", title: "Välj fraser", help: "Blanda alla eller välj en grupp.", all: "Alla fraser", count: "fraser i blandad ordning", group: "Välj en grupp", close: "Stäng" },
  en: { trigger: "Phrases", title: "Choose phrases", help: "Mix them all or choose a group.", all: "All phrases", count: "phrases in random order", group: "Choose a group", close: "Close" },
} as const;

/** All the phrases or one group of them, in the same dialog as the exercises in Språklekar. */
export default function ExpressionPicker({ language, group, open, onOpenChange, onChange }: {
  language: ExpressionLanguage; group?: string; open: boolean; onOpenChange: (open: boolean) => void; onChange: (group?: string) => void;
}) {
  const t = copy[language], current = expressionGroups.find(item => item.id === group);
  const card = (id: string | undefined, icon: string, label: string, examples: string) => {
    const selected = id === current?.id;
    return <button key={id ?? "all"} type="button" data-expression-group={id ?? "all"} aria-pressed={selected} onClick={() => { onChange(id); onOpenChange(false); }}
      className={`sound-mode-card flex min-h-20 w-full items-start gap-3 rounded-2xl border-2 p-3 text-left text-purple-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700 ${selected ? "border-purple-500 bg-purple-100" : "border-purple-100 bg-white hover:border-purple-300"}`}>
      <span aria-hidden="true" className="shrink-0 text-2xl">{icon}</span>
      <span className="min-w-0 flex-1"><span className="block text-lg font-extrabold leading-snug">{label}</span><span className="mt-1 block text-[15px] font-normal leading-snug">{examples}</span></span>
      <Check aria-hidden="true" className={`h-5 w-5 shrink-0 ${selected ? "" : "invisible"}`} />
    </button>;
  };
  return <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Trigger className="category-picker-trigger menu-choice">
      <span aria-hidden="true" className="menu-choice-icon">{current?.icon ?? "🗂️"}</span>
      <span className="menu-choice-copy"><small>{t.trigger}</small><span>{current?.[language] ?? t.all}</span></span>
      <ChevronDown size={24} aria-hidden="true" />
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-[10000] bg-black/25 backdrop-blur-sm" />
      <Dialog.Content className="sound-mode-dialog fixed left-1/2 top-1/2 z-[10001] flex -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl border-2 border-purple-200 bg-[#fffaf0] shadow-xl">
        <header className="sound-mode-header">
          <div className="flex items-center justify-between gap-3">
            <Dialog.Title className="text-xl font-extrabold text-purple-950">{t.title}</Dialog.Title>
            <Dialog.Close aria-label={t.close} className="grid min-h-11 min-w-11 place-items-center rounded-full border border-purple-200 bg-white text-purple-950"><X aria-hidden="true" /></Dialog.Close>
          </div>
          <Dialog.Description className="mt-1 text-base text-purple-950">{t.help}</Dialog.Description>
        </header>
        <div className="sound-mode-scroll">
          <div className="sound-mode-primary">{card(undefined, "🔀", t.all, `${commonExpressions.length} ${t.count}`)}</div>
          <h3 className="mb-2 mt-5 text-lg font-extrabold text-purple-950">{t.group}</h3>
          <div className="sound-mode-exercises">
            {expressionGroups.map(item => card(item.id, item.icon, item[language], commonExpressions.filter(phrase => phrase.group === item.id).slice(0, 3).map(phrase => phrase[language]).join(" · ")))}
          </div>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
