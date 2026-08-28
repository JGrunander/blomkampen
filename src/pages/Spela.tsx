import { useMemo } from "react";
import HangmanGame from "@/components/HangmanGame";
import { decodeWordlist, toWordData } from "@/utils/teacherWordlists";

/**
 * Pupil view: opened by scanning the teacher's QR code.
 * No login, no start page – the word training starts immediately.
 */
const Spela = () => {
  const list = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const payload = params.get("lista");
    return payload ? decodeWordlist(payload) : null;
  }, []);

  if (!list) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 p-6 text-center">
        <h1 className="text-2xl font-extrabold">Länken fungerar inte</h1>
        <p className="text-muted-foreground">Skanna QR-koden igen eller be din lärare om en ny länk.</p>
      </div>
    );
  }

  return (
    <HangmanGame
      customWords={toWordData(list)}
      customListName={list.name}
      forcedLanguage={list.lang}
    />
  );
};

export default Spela;
