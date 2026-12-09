import { RotateCcw } from "lucide-react";

interface RoundUndoButtonProps {
  available: boolean;
  label: string;
  onClick: () => void;
  variant?: "word" | "next" | "alphabet";
}

export default function RoundUndoButton({ available, label, onClick, variant = "word" }: RoundUndoButtonProps) {
  const colorClass = variant === "word"
    ? "round-graphite"
    : "bg-gradient-to-bl from-[#e7fbf9]/85 to-[#a4e7e0]/55 text-[#422454] hover:from-[#defbf5] hover:to-[#a5eae5]";

  return (
    <button type="button" onClick={onClick} disabled={!available} aria-label={label} title={label}
      aria-hidden={!available} style={{ visibility: available ? undefined : "hidden" }}
      data-round-undo=""
      data-undo-glow={available || undefined}
      hidden={!available && variant === "word"}
      className={`${colorClass} ${!available && variant === "word" ? "hidden" : "inline-flex"} w-full min-w-0 shrink-0 items-center justify-center gap-1 self-center rounded-full px-2 text-xs font-extrabold ${variant !== "alphabet" ? "[contain:inline-size]" : ""} ${variant !== "word"
        ? "border-2 border-white shadow-sm"
        : "border border-white/50"}`}>
      <RotateCcw aria-hidden="true" className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" strokeWidth={2.75} />
      <span className={variant === "next" ? "min-w-0 truncate" : variant === "alphabet" ? "min-w-0 [overflow-wrap:anywhere]" : "whitespace-nowrap"}>{label}</span>
    </button>
  );
}
