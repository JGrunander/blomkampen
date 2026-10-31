import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import HangmanGame from "@/components/HangmanGame";
import {
  decodeSharedWordlist,
  lastSharedWordlist,
  rememberSharedWordlist,
  toWordData,
  type Wordlist,
} from "@/utils/teacherWordlists";
import { teacherText } from "@/content/teacherLocale";
import { isContentLanguage } from "@/content/languages";
import { Button } from "@/components/ui/button";
import { createPortal } from "react-dom";
/** Anonymous list snapshot: no pupil account or result registration. */
export default function Spela() {
  const location = useLocation();
  const [list, setList] = useState<Wordlist | null>(null),
    [loading, setLoading] = useState(true);
  const requested = new URLSearchParams(location.search).get("lang"),
    ui = isContentLanguage(requested) ? requested : "en";
  useEffect(() => {
    let active = true;
    setLoading(true);
    setList(null);
    const query = new URLSearchParams(location.search),
      hash = new URLSearchParams(location.hash.slice(1));
    const payload = hash.get("lista") ?? query.get("lista");
    (payload !== null ? decodeSharedWordlist(payload) : Promise.resolve(lastSharedWordlist())).then(
      (l) => {
        if (active) {
          if (l) rememberSharedWordlist(l);
          setList(l);
          setLoading(false);
        }
      },
    );
    return () => {
      active = false;
    };
  }, [location.search, location.hash]);
  const words = useMemo(() => (list ? toWordData(list) : []), [list]);
  const back = (
    <Button
      asChild
      variant="outline"
      className="fixed z-[9999] max-w-[70vw] rounded-full bg-background/95 shadow"
      style={{
        bottom: "max(0.75rem, env(safe-area-inset-bottom))",
        left: "max(0.75rem, env(safe-area-inset-left))",
      }}
    >
      <Link to={`/?lang=${list?.lang ?? ui}`}>
        {teacherText(list?.lang ?? ui, "back")}
      </Link>
    </Button>
  );
  if (loading || !list)
    return (
      <main
        className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center"
        lang={ui}
      >
        <p role="status">{teacherText(ui, loading ? "loading" : "invalid")}</p>
        {back}
      </main>
    );
  return (
    <>
      <HangmanGame
        key={location.search + location.hash}
        customWords={words}
        initialMaxWrongGuesses={list.maxWrongGuesses}
        forcedLanguage={list.lang}
        forcedHintLanguage={list.hintLang ?? list.lang}
      />
      {createPortal(back, document.body)}
    </>
  );
}

