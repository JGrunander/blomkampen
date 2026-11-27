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
      className="inline-flex min-h-11 min-w-0 max-w-full items-center justify-center gap-1 rounded-full border-2 border-white bg-teal-800 px-1.5 text-xs font-extrabold text-white">
      <RotateCcw aria-hidden="true" className="h-3.5 w-3.5 shrink-0" strokeWidth={2.75} />
      <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
    </button>
  );
}
