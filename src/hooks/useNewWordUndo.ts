import { useCallback, useEffect, useRef, useState } from "react";

export const NEW_WORD_UNDO_MS = 2000;

/** One short-lived round snapshot, scoped to the current game settings. */
export function useNewWordUndo<T>(context: string) {
  const pending = useRef<{ value: T; context: string; until: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [available, setAvailable] = useState(false);
  const clear = useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    pending.current = null;
    setAvailable(false);
  }, []);
  useEffect(() => {
    clear();
    return () => {
      if (timer.current !== null) clearTimeout(timer.current);
      pending.current = null;
    };
  }, [context, clear]);
  const remember = useCallback((value: T) => {
    clear();
    pending.current = { value, context, until: Date.now() + NEW_WORD_UNDO_MS };
    setAvailable(true);
    timer.current = setTimeout(clear, NEW_WORD_UNDO_MS);
  }, [context, clear]);
  const take = useCallback((): T | null => {
    const saved = pending.current;
    clear();
    return saved && saved.context === context && Date.now() < saved.until ? saved.value : null;
  }, [context, clear]);
  return { canUndo: available && pending.current?.context === context, remember, take, clear };
}
