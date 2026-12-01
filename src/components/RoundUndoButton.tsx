import { RotateCcw } from "lucide-react";

interface RoundUndoButtonProps {
  available: boolean;
  label: string;
  onClick: () => void;
  variant?: 'word' | 'next';
}

export default function RoundUndoButton({ available, label, onClick, variant = 'word' }: RoundUndoButtonProps) {
  return (
    <button type="button" onClick={onClick} disabled={!available} aria-label={label} title={label}
      aria-hidden={!available} style={{ visibility: available ? undefined : "hidden" }}
      data-undo-glow={available || undefined}
      hidden={!available && variant === "word"}
      className={`${!available && variant === "word" ? "hidden" : "inline-flex"} w-full min-w-0 shrink-0 items-center justify-center gap-1 rounded-full px-2 text-xs font-extrabold ${variant === 'next'
        ? "h-[calc(var(--hear-height)*0.9)] border-2 border-white bg-gradient-to-bl from-[#c9f5ef] to-[#a4e7e0] text-[#422454] shadow-sm hover:from-[#defbf5] hover:to-[#a5eae5]"
        : "min-h-11 bg-teal-700 text-white hover:bg-teal-800"}`}>
      {variant === 'next' ? (
        <span aria-hidden="true" className="inline-flex h-4 w-4 shrink-0 -scale-x-100 items-center justify-center text-base leading-none sm:h-5 sm:w-5 sm:text-xl">👉</span>
      ) : (
        <RotateCcw aria-hidden="true" className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" strokeWidth={2.75} />
      )}
      <span className={variant === "next" ? "min-w-0 truncate" : "whitespace-nowrap"}>{label}</span>
    </button>
  );
}
