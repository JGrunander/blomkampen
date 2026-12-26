import { RotateCcw } from "lucide-react";

interface RoundUndoButtonProps {
  available: boolean;
  label: string;
  onClick: () => void;
  variant?: "word" | "next" | "alphabet";
}

/** Only the round arrow, 20 % lower than Nästa, in every game (owner decision 26 December). */
export default function RoundUndoButton({ available, label, onClick, variant = "word" }: RoundUndoButtonProps) {
  const colorClass = variant === "word"
    ? "round-graphite"
    : "bg-gradient-to-bl from-[#e7fbf9]/85 to-[#a4e7e0]/55 text-[#422454] hover:from-[#defbf5] hover:to-[#a5eae5]";

  return (
    <button type="button" onClick={onClick} disabled={!available} aria-label={label} title={label}
      aria-hidden={!available} style={{ visibility: available ? undefined : "hidden" }}
      data-undo-glow={available || undefined}
      hidden={!available && variant === "word"}
      className={`round-undo-button ${colorClass} ${!available && variant === "word" ? "hidden" : "inline-flex"} shrink-0 items-center justify-center self-center rounded-full ${variant !== "word"
        ? "border-2 border-white shadow-sm"
        : "border border-white/50"}`}>
      <RotateCcw aria-hidden="true" className="h-[55%] w-[55%] shrink-0" strokeWidth={3} />
    </button>
  );
}
