import { useId, useState, type ReactNode } from "react";
import { BookOpen, GraduationCap, ZoomIn, ChevronDown } from "lucide-react";

const icons = { about: BookOpen, teacher: GraduationCap, zoom: ZoomIn };
type Key = keyof typeof icons;
type Panel = { label: string; content: ReactNode; /** Opens a dialog of its own instead of unfolding the panel. */ onOpen?: () => void };
type Props = {
  about: Panel;
  teacher?: Panel;
  zoom: Panel;
  onActiveChange: (key: Key | null) => void;
};

// Mount only while settings are open so reopening always starts collapsed.
export default function GameToolPanels(props: Props) {
  const id = useId();
  const [active, setActive] = useState<Key | null>(null);
  return (
    <div className="flex w-full min-w-0 flex-col items-center rounded-xl border border-slate-300 p-0.5 text-slate-900">
      {(["about", "teacher", "zoom"] as const).map(key => {
        const panel = props[key];
        if (!panel) return null;
        const Icon = icons[key];
        const open = active === key;
        const name = id + key;
        return (
          <section key={key} className={`max-w-full rounded-lg border border-slate-200 motion-safe:transition-[width,background-color] duration-200 ${open ? "w-full bg-sky-50" : "w-[65%] min-w-[min(100%,14rem)] bg-white"}`}>
            <button type="button" id={name} {...(panel.onOpen ? { "aria-haspopup": "dialog" as const } : { "aria-expanded": open, "aria-controls": name + "-body" })}
              className={`flex w-full items-center gap-2 px-3 py-1 text-start font-semibold ${open ? "min-h-11 text-[1.1rem]" : "min-h-[1.87rem] text-[0.85rem]"}`}
              onClick={() => {
                if (panel.onOpen) { setActive(null); props.onActiveChange(null); panel.onOpen(); return; }
                const next = open ? null : key;
                setActive(next);
                props.onActiveChange(next);
              }}>
              <Icon aria-hidden size={open ? 24 : 18} className="shrink-0" />
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{panel.label}</span>
              <ChevronDown aria-hidden size={18} className={panel.onOpen ? "-rotate-90" : open ? "rotate-180" : ""} />
            </button>
            {panel.onOpen ? panel.content : <div id={name + "-body"} role="region" aria-labelledby={name} hidden={!open}>
              {open && panel.content}
            </div>}
          </section>
        );
      })}
    </div>
  );
}
