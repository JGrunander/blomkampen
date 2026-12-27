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
    <div className="flex w-full min-w-0 flex-col items-stretch gap-1.5 text-slate-900">
      {(["about", "teacher", "zoom"] as const).map(key => {
        const panel = props[key];
        if (!panel) return null;
        const Icon = icons[key];
        const open = active === key;
        const name = id + key;
        return (
          <section key={key} className={`w-full rounded-xl border border-slate-300 ${open ? "bg-sky-50" : "bg-white"}`}>
            <button type="button" id={name} {...(panel.onOpen ? { ...(key === "zoom" ? {} : { "aria-haspopup": "dialog" as const }) } : { "aria-expanded": open, "aria-controls": name + "-body" })}
              className={"game-menu-tool flex w-full items-center gap-3 px-4 py-1.5 text-start font-bold"}
              onClick={() => {
                if (panel.onOpen) { setActive(null); props.onActiveChange(key); panel.onOpen(); return; }
                const next = open ? null : key;
                setActive(next);
                props.onActiveChange(next);
              }}>
              <Icon aria-hidden size={22} className="shrink-0" />
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{panel.label}</span>
              {key !== "zoom" && <ChevronDown aria-hidden size={22} className={panel.onOpen ? "-rotate-90" : open ? "rotate-180" : ""} />}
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
