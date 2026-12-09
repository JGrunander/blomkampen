import { RotateCcw } from "lucide-react";
import RoundUndoButton from "./RoundUndoButton";

interface RoundWordActionsProps {
  label: string;
  alphabetButton?: boolean;
  undoLabel: string;
  onNewWord: () => void;
  canUndo: boolean;
  onUndo: () => void;
}

export default function RoundWordActions({ label, alphabetButton = false, undoLabel, onNewWord, canUndo, onUndo }: RoundWordActionsProps) {
  // Both active controls have equal-width tracks, including sign-alphabet rounds.
  const columns = canUndo ? "grid-cols-2" : "grid-cols-1";

  return (
    <div className={`round-word-actions grid min-w-0 items-stretch ${alphabetButton ? "gap-1" : ""} ${columns}`}>
      {alphabetButton ? (
        <button data-round-primary="" type="button" onClick={onNewWord} aria-label={label} title={label}
          className="inline-flex min-h-11 w-full min-w-0 items-center justify-center rounded-full border-2 border-transparent bg-[#a4e7e0] px-2 text-xs font-black leading-tight text-[#422454] shadow-sm hover:bg-[#b8eee9] sm:text-sm">
          <span>{label}</span>
        </button>
      ) : <button data-round-primary="" type="button" onClick={onNewWord} aria-label={label} title={label}
        className="inline-flex w-full min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-full round-graphite px-2 text-sm font-bold text-white sm:px-3">
        <span aria-hidden="true" className="new-word-icon flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-400 shadow-sm sm:h-8 sm:w-8">
          <RotateCcw className="h-4 w-4 text-white" strokeWidth={3} />
        </span>
        <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
      </button>}
      {(!alphabetButton || canUndo) && (
        <RoundUndoButton variant={alphabetButton ? "alphabet" : "word"} available={canUndo} label={undoLabel} onClick={onUndo} />
      )}
    </div>
  );
}
