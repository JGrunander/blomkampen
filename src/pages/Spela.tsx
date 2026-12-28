import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import HangmanGame from "@/components/HangmanGame";
import {
  decodeSharedWordlist,
  toWordData,
  type Wordlist,
} from "@/utils/teacherWordlists";
import { silhouetteForWord } from "@/utils/teacherCatalog";
import { teacherText } from "@/content/teacherLocale";
import { isContentLanguage } from "@/content/languages";
import { Button } from "@/components/ui/button";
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
    (payload !== null ? decodeSharedWordlist(payload) : Promise.resolve(null)).then(
      (l) => {
        if (active) {
          setList(l);
          setLoading(false);
        }
      },
    );
    return () => {
      active = false;
    };
  }, [location.search, location.hash]);
  const words = useMemo(() => (list ? toWordData(list).map((word, index) => list.silhouetteHelp && list.words[index].silhouette !== false ? { ...word, silhouetteId: silhouetteForWord(word.word, list.lang) } : word) : []), [list]);
  const back = (
    <Button
      asChild
      variant="outline"
      className="rounded-full bg-background/95 shadow"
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
        initialWithoutFailure={list.withoutFailure}
        initialMistakeSettingsLocked={list.mistakeSettingsLocked}
        initialAllowDifficultyChange={list.allowDifficultyChange}
        initialHintDifficulty={list.hintDifficulty === "hard" ? "hard" : "easy"}
        mixedClues={list.mixedClues}
        initialLetterHelp={!!list.letterHelp}
        initialSilhouetteHelp={!!list.silhouetteHelp}
        forcedLanguage={list.lang}
        forcedHintLanguage={list.hintLang ?? list.lang}
        teacherBackLabel={teacherText(list.lang, "back")}
      />
    </>
  );
}

