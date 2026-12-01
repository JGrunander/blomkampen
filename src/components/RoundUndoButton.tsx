import { RotateCcw } from "lucide-react";

interface RoundUndoButtonProps {
  available: boolean;
  label: string;
  onClick: () => void;
}

export default function RoundUndoButton({ available, label, onClick }: RoundUndoButtonProps) {
  return (
    <button type="button" onClick={onClick} disabled={!available} aria-label={label} title={label}
      aria-hidden={!available} style={{ visibility: available ? undefined : "hidden" }}
      data-undo-glow={available || undefined}
      className="inline-flex min-h-11 w-max shrink-0 items-center justify-center gap-1 rounded-full border-2 border-white bg-teal-800 px-1.5 text-xs font-extrabold text-white">
      <RotateCcw aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={2.75} />
      <span className="whitespace-nowrap">{label}</span>
    </button>
  );
}
