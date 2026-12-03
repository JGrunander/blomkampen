import { RotateCcw } from "lucide-react";

interface RoundUndoButtonProps {
  available: boolean;
  label: string;
  onClick: () => void;
  variant?: "word" | "next" | "alphabet";
}

export default function RoundUndoButton({ available, label, onClick, variant = "word" }: RoundUndoButtonProps) {
  return (
    <button type="button" onClick={onClick} disabled={!available} aria-label={label} title={label}
      aria-hidden={!available} style={{ visibility: available ? undefined : "hidden" }}
      data-undo-glow={available || undefined}
      hidden={!available && variant === "word"}
      className={`${!available && variant === "word" ? "hidden" : "inline-flex"} w-full min-w-0 shrink-0 items-center justify-center gap-1 self-stretch rounded-full px-2 text-xs font-extrabold ${variant !== "alphabet" ? "[contain:inline-size]" : ""} ${variant !== "word"
        ? "h-[calc(var(--hear-height)*0.9)] border-2 border-white bg-gradient-to-bl from-[#e7fbf9]/85 to-[#a4e7e0]/55 text-[#422454] shadow-sm hover:from-[#defbf5] hover:to-[#a5eae5]"
        : "min-h-11 border border-teal-300/70 bg-gradient-to-bl from-teal-600/90 to-teal-800/75 text-white hover:from-teal-600 hover:to-teal-800"}`}>
      <RotateCcw aria-hidden="true" className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" strokeWidth={2.75} />
      <span className={variant === "next" ? "min-w-0 truncate" : "whitespace-nowrap"}>{label}</span>
    </button>
  );
}
