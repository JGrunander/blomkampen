import { savedMenuLanguage } from "@/utils/menuLanguage";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import QRCode from "qrcode";
import {
  ArrowLeft,
  Copy,
  Plus,
  QrCode,
  Trash2,
  X,
  Maximize2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import "./Larare.css";
import GameCategorySelector from "@/components/GameCategorySelector";
import LanguageFlagSelector from "@/components/LanguageFlagSelector";
import { isContentLanguage } from "@/content/languages";
import type { ContentLanguage } from "@/content/validation";
import { teacherText, type TeacherText } from "@/content/teacherLocale";
import { toast } from "@/hooks/use-toast";
import {
  appendUnique,
  createId,
  deleteWordlist,
  chosenClue,
  entryIssue,
  hasTwoClues,
  pupilCanSwitchClues,
  importWordlistBackup,
  loadWordlists,
  MAX_WORDS,
  parseWordlistText,
  saveWordlist,
  type ClueChoice,
  sharedStudentUrl,
  type Wordlist,
  type WordlistEntry,
} from "@/utils/teacherWordlists";
import {
  catalogWord,
  completeTeacherWord,
  findTeacherWords,
  isReadyMade,
  silhouetteForWord,
  teacherCatalogEntries,
} from "@/utils/teacherCatalog";
import { LAUNCH_PATH, isLaunchTeacher, teacherReturnPath } from "@/utils/launchEdition";
import { silhouetteAssets } from "@/content/silhouettes";
import { normalizeLetter } from "@/utils/letterInput";
/** The menu language is chosen in the menu of the game and comes with the link from there. */
function initialLanguage(): ContentLanguage {
  const saved = savedMenuLanguage();
  if (saved) return saved;
  const q = new URLSearchParams(window.location.search).get("lang");
  if (isContentLanguage(q)) return q;
  const l = navigator.language.split("-")[0];
  return l === "zh" ? "zh-Hans" : isContentLanguage(l) ? l : "en";
}
function backup(value: unknown) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "blomkampen-wordlists.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const titleColors = ["#2f9e4a", "#c99700", "#e0483f", "#2f6fd6", "#9a4fe0", "#d9772b"];
const petals: readonly [string, number, number][] = [["#f28ab2", 50, 22], ["#fbd45c", 76, 38], ["#c79be8", 73, 68], ["#7be0bb", 50, 80], ["#74b9f5", 26, 68], ["#f58a7a", 24, 38]];
const Flower = () => <svg aria-hidden="true" viewBox="0 0 100 100">
  {petals.map(([color, x, y]) => <circle key={color} cx={x} cy={y} r="21" fill={color} />)}<circle cx="50" cy="51" r="16" fill="#f5b91c" />
</svg>;

/** Easy, vague or chance. Native radio buttons, so it works with the keyboard and a screen reader. */
function ClueSwitch({ name, value, onChange, sv, label }: { name: string; value: ClueChoice; onChange: (value: ClueChoice) => void; sv: boolean; label: string }) {
  const names = sv ? { easy: "Lätt", hard: "Vag", random: "Blandat" } : { easy: "Easy", hard: "Vague", random: "Mixed" };
  return <span role="radiogroup" aria-label={label} className="teacher-switch">
    {(["easy", "hard", "random"] as const).map((choice) => <label key={choice}>
      <input type="radio" name={name} checked={value === choice} onChange={() => onChange(choice)} /><span>{names[choice]}</span>
    </label>)}
  </span>;
}

export default function Larare() {
  // Players choose between the two finished languages; the others say that they are coming.
  const [launchEdition] = useState(() => isLaunchTeacher(window.location));
  const [ui] = useState<ContentLanguage>(() => {
      const chosen = initialLanguage();
      return launchEdition && chosen !== "sv" && chosen !== "en" ? "en" : chosen;
    }),
    [lists, setLists] = useState(loadWordlists),
    [view, setView] = useState<"lists" | "edit" | "qr">("lists");
  const [id, setId] = useState<string | null>(null),
    [name, setName] = useState(""),
    [lang, setLang] = useState<ContentLanguage>(ui),
    [hintLang, setHintLang] = useState<ContentLanguage>(ui),
    [hintDifficulty, setHintDifficulty] = useState<ClueChoice>("easy"),
    [maxWrongGuesses, setMaxWrongGuesses] = useState(6),
    [withoutFailure, setWithoutFailure] = useState(false),
    [letterHelp, setLetterHelp] = useState(true),
    [silhouetteHelp, setSilhouetteHelp] = useState(true),
    [allowDifficultyChange, setAllowDifficultyChange] = useState(false),
    [created, setCreated] = useState(Date.now());
  const [entries, setEntries] = useState<WordlistEntry[]>([]),
    [pasted, setPasted] = useState(""),
    [query, setQuery] = useState(""),
    [step, setStep] = useState<1 | 2>(1),
    [panel, setPanel] = useState<"own" | "paste" | null>(null),
    [ownWord, setOwnWord] = useState(""),
    [ownClue, setOwnClue] = useState(""),
    [ownVague, setOwnVague] = useState(""),
    [sharing, setSharing] = useState(false),
    [exerciseLang, setExerciseLang] = useState<ContentLanguage>(ui),
    [attempted, setAttempted] = useState(false);
  const [qrList, setQrList] = useState<Wordlist | null>(null),
    [link, setLink] = useState(""),
    [qr, setQr] = useState(""),
    [qrError, setQrError] = useState(false),
    [large, setLarge] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const t = (key: TeacherText, n?: number) => teacherText(ui, key, n);
  const swedish = ui === "sv";
  const say = (sv: string, en: string) => (swedish ? sv : en);
  useEffect(() => {
    document.documentElement.lang = ui;
  }, [ui]);
  const suggestions = useMemo(() => {
    const q = normalizeLetter(query.trim());
    return q
      ? teacherCatalogEntries(lang)
          .filter(
            (e) =>
              normalizeLetter(e.displayWord).includes(q) ||
              e.acceptedAnswers.some((a) => normalizeLetter(a).includes(q)),
          )
          .slice(0, 12)
      : [];
  }, [lang, query]);
  useEffect(() => {
    let active = true;
    setQr("");
    setLink("");
    setQrError(false);
    if (!qrList) return;
    sharedStudentUrl(qrList)
      .then((url) => {
        if (!active) return;
        setLink(url);
        const draw = (errorCorrectionLevel: "M" | "L", target = url) =>
          QRCode.toDataURL(target, { width: 1024, margin: 2, errorCorrectionLevel });
        // A long list still fits when the code carries less spare information.
        return draw("M")
          .catch(() => draw("L"))
          .catch(async () => draw("L", await sharedStudentUrl(qrList, true)))
          .then((v) => {
            if (active) setQr(v);
          })
          .catch(() => {
            if (active) setQrError(true);
          });
      })
      .catch(() => {
        if (active) setQrError(true);
      });
    return () => {
      active = false;
    };
  }, [qrList]);
  useEffect(() => {
    if (!large) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLarge(false);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [large]);
  function open(l?: Wordlist) {
    setId(l?.id ?? null);
    setName(l?.name ?? "");
    setLang(l?.lang ?? ui);
    setHintLang(l?.hintLang ?? l?.lang ?? ui);
    setMaxWrongGuesses(l?.maxWrongGuesses ?? 6);
    setWithoutFailure(l?.withoutFailure ?? false);
    setLetterHelp(l ? !!l.letterHelp : true);
    setSilhouetteHelp(l ? !!l.silhouetteHelp : true);
    setAllowDifficultyChange(l?.allowDifficultyChange ?? false);
    setHintDifficulty(l?.hintDifficulty ?? "easy");
    setCreated(l?.createdAt ?? Date.now());
    setEntries(
      l?.words.map((w) =>
        completeTeacherWord(w, l.lang, l.hintLang ?? l.lang),
      ) ?? [],
    );
    setPasted("");
    setQuery("");
    setAttempted(false);
    setStep(1);
    setPanel(null);
    setOwnWord("");
    setOwnClue("");
    setView("edit");
  }
  function add(words: WordlistEntry[]) {
    const next = appendUnique(
      entries,
      words.map((w) => completeTeacherWord(w, lang, hintLang)),
    );
    if (next.length > MAX_WORDS) {
      toast({ title: t("tooMany") });
      return;
    }
    setEntries(next);
    setQuery("");
  }
  function draft(): Wordlist {
    return {
      id: id ?? createId(),
      name: name.trim() || say("Veckans glosor", "This week's words"),
      lang,
      hintLang,
      maxWrongGuesses,
      withoutFailure,
      // One lock, as in the share box: who may not change the settings may not change the mistakes.
      mistakeSettingsLocked: !allowDifficultyChange,
      allowDifficultyChange,
      hintDifficulty,
      letterHelp,
      silhouetteHelp,
      words: entries,
      createdAt: created,
      updatedAt: Date.now(),
    };
  }
  function persist(): Wordlist | null {
    setAttempted(true);
    if (entries.length > MAX_WORDS) {
      toast({ title: t("tooMany") });
      return null;
    }
    if (!entries.length) {
      toast({ title: t("emptyError") });
      return null;
    }
    const words = entries.map((w) => completeTeacherWord(w, lang, hintLang));
    setEntries(words);
    const issue = words.map((w) => entryIssue(w, lang)).find(Boolean);
    if (issue) {
      toast({
        title: t(
          issue === "hint"
            ? "hintError"
            : issue === "reading"
              ? "readingError"
              : "wordError",
        ),
      });
      return null;
    }
    const list = { ...draft(), words };
    try {
      setLists(saveWordlist(list));
      setId(list.id);
      setName(list.name);
      return list;
    } catch {
      toast({ title: t("storage") });
      return null;
    }
  }
  function share(l?: Wordlist) {
    const saved = l ?? persist();
    if (!saved) return;
    const completed = {
      ...saved,
      words: saved.words.map((w) =>
        completeTeacherWord(w, saved.lang, saved.hintLang ?? saved.lang),
      ),
    };
    if (
      completed.words.length > MAX_WORDS ||
      completed.words.some((w) => entryIssue(w, completed.lang))
    ) {
      open(saved);
      setAttempted(true);
      toast({
        title: t(completed.words.length > MAX_WORDS ? "tooMany" : "hintError"),
      });
      return;
    }
    setQrList(completed);
    setView("qr");
  }
  /** Nothing that was written disappears without a question. */
  function leaveEditor() {
    if (entries.length) {
      const ready = entries.length <= MAX_WORDS && entries.every((w) => !entryIssue(completeTeacherWord(w, lang, hintLang), lang));
      if (ready ? !persist() : !window.confirm(say("Alla ord är inte klara. Vill du lämna listan utan att spara?", "Some words are not ready. Leave the list without saving?"))) return;
    }
    setView("lists");
  }
  function addOwn() {
    if (!ownWord.trim()) return;
    add([{ word: ownWord.trim(), ...(ownClue.trim() ? { hint: ownClue.trim(), ...(ownVague.trim() ? { vagueHint: ownVague.trim() } : {}) } : {}) }]);
    setOwnWord("");
    setOwnClue("");
    setOwnVague("");
  }
  /** Switching on one word when all are off must not switch on the others. */
  function showSilhouette(i: number, on: boolean) {
    const othersOff = on && !silhouetteHelp;
    if (othersOff) setSilhouetteHelp(true);
    setEntries((prev) => prev.map((w, n) => n === i ? { ...w, silhouette: on ? undefined : false } : othersOff ? { ...w, silhouette: false } : w));
  }
  function update(i: number, change: Partial<WordlistEntry>) {
    setEntries((prev) =>
      prev.map((w, n) => (i === n ? { ...w, ...change } : w)),
    );
  }
  function changeWords(l: ContentLanguage) {
    if (l === lang) return;
    if (entries.length && !window.confirm(t("changeLanguage"))) return;
    setLang(l);
    setEntries([]);
    setPasted("");
    setQuery("");
    setAttempted(false);
  }
  function changeHints(l: ContentLanguage) {
    if (l === hintLang) return;
    if (entries.length && !window.confirm(t("hintChange"))) return;
    setHintLang(l);
    setEntries((prev) =>
      prev.map((w) =>
        completeTeacherWord(
          { ...w, hint: undefined, vagueHint: undefined },
          lang,
          l,
        ),
      ),
    );
  }
  async function restore(f?: File) {
    if (!f) return;
    try {
      if (f.size > 1_000_000) throw Error();
      const imported = importWordlistBackup(JSON.parse(await f.text()));
      if (!imported.length) throw Error();
      const all = [...imported, ...loadWordlists()];
      localStorage.setItem("blomkampen.teacher.wordlists", JSON.stringify(all));
      setLists(all);
      toast({ title: t("imported") });
    } catch {
      toast({ title: t("invalid") });
    }
    if (file.current) file.current.value = "";
  }
  function print() {
    if (!qr || !qrList) return;
    const popup = window.open("", "_blank");
    if (!popup) return;
    popup.document.title = qrList.name;
    const body = popup.document.body;
    body.style.cssText =
      "font-family:sans-serif;text-align:center;padding:32px";
    const h = popup.document.createElement("h1");
    h.textContent = qrList.name;
    const p = popup.document.createElement("p");
    p.textContent = t("scan");
    const image = popup.document.createElement("img");
    image.alt = t("qr");
    image.style.cssText = "width:70vw;max-width:600px";
    image.onload = () => {
      popup.focus();
      popup.print();
    };
    body.append(h, p, image);
    image.src = qr;
  }
  const issueText = (w: WordlistEntry) => {
    const issue = entryIssue(w, lang);
    return issue
      ? t(
          issue === "hint"
            ? "hintError"
            : issue === "reading"
              ? "readingError"
              : "wordError",
        )
      : null;
  };
  const steps = [say("Välj ord", "Choose words"), say("Välj regler", "Choose rules"), say("Dela", "Share")];
  const stepRow = (current: number) => (
    <ol className="teacher-steps">
      {steps.map((label, index) => (
        <li key={label} aria-current={index + 1 === current ? "step" : undefined} data-done={index + 1 < current || undefined}>
          <span aria-hidden="true">{index + 1 < current ? "✓" : index + 1}</span>{label}
        </li>
      ))}
    </ol>
  );
  const withSilhouette = entries.filter((w) => silhouetteForWord(w.word, lang));
  const silhouettesOn = silhouetteHelp && withSilhouette.some((w) => w.silhouette !== false);
  const listed = new Set(entries.map((w) => normalizeLetter(w.word)));
  return (
    <main className="teacher-page">
      <div className="teacher-width">
        <Link to={teacherReturnPath(ui, window.location.search)} className="teacher-button teacher-quiet teacher-small teacher-back">
          <ArrowLeft aria-hidden="true" />{t("back")}
        </Link>
        <h1 aria-label={t("title")} className="teacher-title">
          <Flower /><span aria-hidden="true">{[...t("title").toLocaleUpperCase(ui)].map((letter, index) => <span key={index} style={{ color: titleColors[index % 6] }}>{letter}</span>)}</span><Flower />
        </h1>
        {view === "lists" && (
          <section>
            <p className="teacher-lead">{say("Vad vill du dela med klassen?", "What would you like to share with your class?")}</p>
            <div className="teacher-pair">
              <div className="teacher-card teacher-choice">
                <span aria-hidden="true" className="teacher-symbol">📚</span>
                <h2>{say("Glosor", "Words")}</h2>
                <p>{say("Välj färdiga ord eller skriv egna", "Choose ready-made words or write your own")}</p>
                <button type="button" className="teacher-button" onClick={() => open()}>{t("new")}</button>
              </div>
              <div className="teacher-card teacher-choice">
                <span aria-hidden="true" className="teacher-symbol">👂</span>
                <h2>{say("En språkövning", "A language activity")}</h2>
                <p>{say("Till exempel rim, stavelser eller Alla ord", "For example rhymes, syllables or All words")}</p>
                <LanguageFlagSelector launchEdition={launchEdition} label={t("wordLang")} language={exerciseLang} onChange={setExerciseLang} />
                <button type="button" className="teacher-button" onClick={() => setSharing(true)}>{say("Välj övning", "Choose an activity")}</button>
              </div>
            </div>
            {sharing && <GameCategorySelector reduced={launchEdition} teacherShare={{ onClose: () => setSharing(false) }} language={exerciseLang} uiLanguage={ui}
              sharePath={launchEdition ? LAUNCH_PATH : undefined} wordFilter={{ type: "all" }} onWordFilterChange={() => undefined}
              onSoundPlay={() => undefined} onSoundCategories={() => undefined} />}
            <div className="teacher-card">
              <h2>{t("lists")}</h2>
              {!lists.length ? <p>{t("empty")}</p> : (
                <ul className="teacher-lists">
                  {lists.map((l) => (
                    <li key={l.id}>
                      <button type="button" className="teacher-list-name" onClick={() => open(l)}>
                        <strong>{l.name}</strong><small>{t("words", l.words.length)}</small>
                      </button>
                      <button type="button" className="teacher-button teacher-quiet teacher-small" onClick={() => open(l)}>{t("edit")}</button>
                      <button type="button" className="teacher-button teacher-small" onClick={() => share(l)}>{t("share")}</button>
                      <button type="button" className="teacher-icon" aria-label={t("duplicate") + " " + l.name}
                        onClick={() => open({ ...l, id: createId(), name: l.name + " (2)", createdAt: Date.now() })}><Copy aria-hidden="true" /></button>
                      <button type="button" className="teacher-icon" aria-label={t("delete") + " " + l.name}
                        onClick={() => {
                          if (!window.confirm(t("removeConfirm"))) return;
                          try { setLists(deleteWordlist(l.id)); } catch { toast({ title: t("storage") }); }
                        }}><Trash2 aria-hidden="true" /></button>
                    </li>
                  ))}
                </ul>
              )}
              <details className="teacher-backup">
                <summary>{say("Säkerhetskopia", "Backup")}</summary>
                <p>{t("local")}</p>
                <div className="teacher-row">
                  <button type="button" className="teacher-button teacher-quiet teacher-small" onClick={() => file.current?.click()}>{t("restore")}</button>
                  <button type="button" className="teacher-button teacher-quiet teacher-small" disabled={!lists.length} onClick={() => backup({ version: 2, lists })}>{t("export")}</button>
                </div>
              </details>
              <input ref={file} type="file" accept="application/json,.json" className="hidden" aria-label={t("restore")} onChange={(e) => void restore(e.target.files?.[0])} />
            </div>
            <p className="teacher-note">{t("anonymous")}</p>
          </section>
        )}
        {view === "edit" && step === 1 && (
          <section>
            {stepRow(1)}
            <div className="teacher-top">
              <label className="teacher-name"><span>{t("name")}</span>
                <input value={name} maxLength={120} placeholder={say("Veckans glosor", "This week's words")} onChange={(e) => setName(e.target.value)} />
              </label>
              <LanguageFlagSelector launchEdition={launchEdition} label={t("wordLang")} language={lang} onChange={changeWords} />
              <LanguageFlagSelector launchEdition={launchEdition} flagStyle="crayon" label={t("hintLang")} language={hintLang} onChange={changeHints} />
            </div>
            <div className="teacher-card">
              <h2>{say("Lägg till ord", "Add words")}</h2>
              <label><span>{t("search")}</span>
                <input type="search" value={query} maxLength={80} lang={lang} onChange={(e) => setQuery(e.target.value)} />
              </label>
              {query.trim() && (
                <ul className="teacher-found">
                  {suggestions.map((e) => {
                    const w = catalogWord(e, hintLang), added = listed.has(normalizeLetter(w.word));
                    return (
                      <li key={e.entryId}>
                        <span><strong lang={lang}>{e.displayWord}</strong><small lang={hintLang}>{w.hint}</small></span>
                        <button type="button" className="teacher-button teacher-small" disabled={!w.hint || added} onClick={() => add([w])}>{added ? say("Tillagt", "Added") : t("add")}</button>
                      </li>
                    );
                  })}
                  <li>
                    <span>{say("Hittar du inte ordet?", "Can't find the word?")}</span>
                    <button type="button" className="teacher-button teacher-quiet teacher-small" onClick={() => { setOwnWord(query.trim()); setQuery(""); setPanel("own"); }}>{say("Skriv det själv", "Write it yourself")}</button>
                  </li>
                </ul>
              )}
              <div className="teacher-row">
                <button type="button" className="teacher-button teacher-quiet teacher-small" aria-expanded={panel === "own"} onClick={() => setPanel(panel === "own" ? null : "own")}><span aria-hidden="true">✏️</span>{say("Skriv ett eget ord", "Write your own word")}</button>
                <button type="button" className="teacher-button teacher-quiet teacher-small" aria-expanded={panel === "paste"} onClick={() => setPanel(panel === "paste" ? null : "paste")}><span aria-hidden="true">📋</span>{say("Klistra in en lista", "Paste a list")}</button>
              </div>
              {panel === "own" && (
                <form className="teacher-own" onSubmit={(e) => { e.preventDefault(); addOwn(); }}>
                  <label><span>{t("word")}</span><input autoFocus lang={lang} value={ownWord} maxLength={80} onChange={(e) => setOwnWord(e.target.value)} /></label>
                  <label><span>{say("Din ledtråd", "Your clue")}</span><input lang={hintLang} value={ownClue} maxLength={300} onChange={(e) => setOwnClue(e.target.value)} /></label>
                  <label><span>{say("En vag ledtråd också (valfritt)", "A vague clue too (optional)")}</span><input lang={hintLang} value={ownVague} maxLength={300} disabled={!ownClue.trim()} onChange={(e) => setOwnVague(e.target.value)} /></label>
                  <button type="submit" className="teacher-button teacher-small" disabled={!ownWord.trim()}>{say("Lägg till ordet", "Add the word")}</button>
                </form>
              )}
              {panel === "paste" && (
                <div className="teacher-paste">
                  <label htmlFor="paste-words"><span>{t("paste")}</span></label>
                  <textarea id="paste-words" rows={4} value={pasted} maxLength={40000} onChange={(e) => setPasted(e.target.value)} />
                  <p>{t("format")}</p>
                  <button type="button" className="teacher-button teacher-small" disabled={!pasted.trim()}
                    onClick={() => {
                      const parsed = parseWordlistText(pasted);
                      if (!parsed.length) return;
                      const next = appendUnique(entries, parsed.map((w) => completeTeacherWord(w, lang, hintLang)));
                      if (next.length > MAX_WORDS) { toast({ title: t("tooMany") }); return; }
                      setEntries(next);
                      setPasted("");
                      setPanel(null);
                    }}>{t("import")}</button>
                </div>
              )}
            </div>
            <div className="teacher-card">
              <h2>{t("words", entries.length)}</h2>
              {!entries.length && <p>{say("Orden du lägger till hamnar här.", "The words you add will appear here.")}</p>}
              <ol className="teacher-words">
                {entries.map((w, i) => {
                  const issue = attempted ? issueText(w) : null;
                  const matches = !w.sourceEntryId && !w.hint?.trim() ? findTeacherWords(w.word, lang) : [];
                  const choice = chosenClue(w, { hintDifficulty });
                  const silhouette = silhouetteForWord(w.word, lang), silhouetteOn = silhouetteHelp && w.silhouette !== false;
                  return (
                    <li key={i}>
                      {hasTwoClues(w) && isReadyMade(w, hintLang) ? <>
                        <strong lang={lang}>{w.word}</strong>
                        <div className="teacher-clue">
                          <ClueSwitch sv={swedish} name={`clue-${i}`} label={t("hint") + ": " + w.word} value={choice} onChange={(clue) => update(i, { clue })} />
                          {choice !== "hard" && <p lang={hintLang}>{choice === "random" && <b>{say("Lätt: ", "Easy: ")}</b>}{w.hint}</p>}
                          {choice !== "easy" && <p lang={hintLang}>{choice === "random" && <b>{say("Vag: ", "Vague: ")}</b>}{w.vagueHint}</p>}
                        </div>
                      </> : <>
                        <label><span>{t("word")}</span>
                          <input lang={lang} value={w.word} maxLength={80}
                            onChange={(e) => update(i, { word: e.target.value, answer: undefined, sourceEntryId: undefined })}
                            onBlur={() => update(i, completeTeacherWord(w, lang, hintLang))} />
                        </label>
                        <div className="teacher-clue">
                          {hasTwoClues(w) && <ClueSwitch sv={swedish} name={`clue-${i}`} label={t("hint") + ": " + w.word} value={choice} onChange={(clue) => update(i, { clue })} />}
                          <label><span>{w.vagueHint === undefined ? say("Din ledtråd", "Your clue") : say("Lätt ledtråd", "Easy clue")}</span>
                            <input lang={hintLang} value={w.hint ?? ""} maxLength={300} aria-invalid={attempted && entryIssue(w, lang) === "hint"}
                              onChange={(e) => update(i, { hint: e.target.value })} />
                          </label>
                          {w.vagueHint === undefined
                            ? <button type="button" className="teacher-add-clue" onClick={() => update(i, { vagueHint: "" })}>＋ {say("Lägg till en vag ledtråd", "Add a vague clue")}</button>
                            : <label><span>{say("Vag ledtråd", "Vague clue")}</span>
                              <input lang={hintLang} value={w.vagueHint} maxLength={300} onChange={(e) => update(i, { vagueHint: e.target.value })} />
                            </label>}
                          {lang === "ja" && <label><span>{t("reading")}</span>
                            <input lang="ja" value={w.answer ?? ""} maxLength={80} onChange={(e) => update(i, { answer: e.target.value })} />
                          </label>}
                        </div>
                      </>}
                      <button type="button" className="teacher-icon" aria-label={t("delete") + " " + w.word} onClick={() => setEntries((prev) => prev.filter((_, n) => n !== i))}><X aria-hidden="true" /></button>
                      {silhouette && <label className="teacher-silhouette" data-on={silhouetteOn}>
                        <img src={silhouetteAssets[silhouette]} alt="" />
                        <span>{say("Siluett på sista bladet", "Silhouette on the last petal")}</span>
                        <span className="teacher-onoff"><b aria-hidden="true">{silhouetteOn ? say("På", "On") : say("Av", "Off")}</b>
                          <input type="checkbox" role="switch" aria-label={say("Siluett: ", "Silhouette: ") + w.word} checked={silhouetteOn} onChange={(event) => showSilhouette(i, event.target.checked)} /></span>
                      </label>}
                      {matches.length > 1 && (
                        <div className="teacher-meanings">
                          <p>{t("choose")}</p>
                          {matches.map((e) => <button type="button" key={e.entryId} onClick={() => update(i, { ...catalogWord(e, hintLang), clue: undefined })}>{catalogWord(e, hintLang).hint}</button>)}
                        </div>
                      )}
                      {issue && <p role="alert" className="teacher-issue">{issue}</p>}
                    </li>
                  );
                })}
              </ol>
            </div>
            <div className="teacher-bar">
              <button type="button" className="teacher-button teacher-quiet" onClick={leaveEditor}>‹ {say("Tillbaka", "Back")}</button>
              <button type="button" className="teacher-button" data-testid="teacher-next" onClick={() => { if (persist()) { setStep(2); window.scrollTo(0, 0); } }}>{say("Nästa: Välj regler", "Next: Choose rules")} ›</button>
            </div>
          </section>
        )}
        {view === "edit" && step === 2 && (
          <section>
            {stepRow(2)}
            <div className="teacher-rules">
              {entries.some(hasTwoClues) && <fieldset className="teacher-group">
                <legend><span aria-hidden="true">💡 </span>{say("Ledtrådar", "Clues")}</legend>
                <div className="teacher-rule">
                  <span><strong>{say("För alla ord med två ledtrådar", "For all words with two clues")}</strong>
                    <small>{say({ easy: "Eleven får alltid den lätta ledtråden.", hard: "Eleven får alltid den vaga ledtråden.", random: "Slumpen väljer lätt eller vag varje gång ordet kommer." }[hintDifficulty],
                      { easy: "Pupils always get the easy clue.", hard: "Pupils always get the vague clue.", random: "Chance picks easy or vague each time the word comes up." }[hintDifficulty])}</small>
                    {new Set(entries.filter(hasTwoClues).map((w) => chosenClue(w, { hintDifficulty }))).size > 1 && <small><b>{say("Du har valt olika för olika ord. Ett nytt val här gäller alla.", "You have chosen differently for some words. A new choice here applies to all.")}</b></small>}</span>
                  <ClueSwitch sv={swedish} name="clue-all" label={say("Ledtrådar för alla ord", "Clues for all words")} value={hintDifficulty}
                    onChange={(clue) => { setHintDifficulty(clue); setEntries((prev) => prev.map((w) => ({ ...w, clue: undefined }))); }} />
                </div>
              </fieldset>}
              <fieldset className="teacher-group teacher-help">
                <legend><span aria-hidden="true">🌼 </span>{say("Fel och hjälp", "Mistakes and help")}</legend>
                <label><span>{t("wrongGuesses")}</span>
                  <select value={withoutFailure ? "none" : maxWrongGuesses}
                    onChange={(event) => { setWithoutFailure(event.target.value === "none"); if (event.target.value !== "none") setMaxWrongGuesses(Number(event.target.value)); }}>
                    <option value="none">{say("Räkna inte fel", "Do not count")}</option>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </label>
                {!withoutFailure && ([
                  [say("Visa en bokstav", "Show a letter"), say("När blomman har två blad kvar", "When the flower has two petals left"), letterHelp, setLetterHelp],
                  // Only when at least one word has a silhouette.
                  ...(withSilhouette.length ? [[say("Visa en siluett", "Show a silhouette"),
                    say(`På sista bladet. ${withSilhouette.length} av ${entries.length} ord har en siluett.`, `On the last petal. ${withSilhouette.length} of ${entries.length} words have a silhouette.`), silhouettesOn,
                    (on: boolean) => { setSilhouetteHelp(on); setEntries((prev) => prev.map((w) => ({ ...w, silhouette: undefined }))); }] as const] : []),
                ] as const).map(([label, when, on, set]) => (
                  <label key={label}><span>{label}<small>{when}</small></span>
                    <span className="teacher-onoff"><b aria-hidden="true">{on ? say("På", "On") : say("Av", "Off")}</b>
                      <input type="checkbox" role="switch" checked={on} onChange={(event) => set(event.target.checked)} /></span>
                  </label>
                ))}
              </fieldset>
              {/* One lock for everything, as in the share box (owner decision 27 December). */}
              <fieldset className="teacher-group teacher-lock">
                <legend><span aria-hidden="true">🔒 </span>{say("Vem bestämmer?", "Who decides?")}</legend>
                {([
                  [false, say("Låst", "Locked"), say("Alla elever spelar precis som du har valt.", "Every pupil plays exactly as you have chosen.")],
                  [true, say("Eleven får ändra", "Pupils may change"), say("Eleven kan själv ändra svårigheten.", "Pupils can change the difficulty themselves.")],
                ] as const).map(([value, label, help]) => (
                  <label key={label}><input type="radio" name="lock" checked={allowDifficultyChange === value} onChange={() => setAllowDifficultyChange(value)} /><span><strong>{label}</strong><small>{help}</small></span></label>
                ))}
              </fieldset>
            </div>
            <div className="teacher-bar">
              <button type="button" className="teacher-button teacher-quiet" onClick={() => setStep(1)}>‹ {say("Tillbaka", "Back")}</button>
              <button type="button" className="teacher-button" data-testid="teacher-next" onClick={() => share()}>{say("Nästa: Dela", "Next: Share")} ›</button>
            </div>
          </section>
        )}
        {view === "qr" && qrList && (
          <section>
            {stepRow(3)}
            <div className="teacher-card teacher-share">
              <div className="teacher-qr">{qr ? <img src={qr} alt={t("qr")} /> : <p role="status">{qrError && link && pupilCanSwitchClues(qrList)
                ? say("QR-koden blir för stor, eftersom eleven får med två ledtrådar till varje ord. Dela länken i stället, korta listan eller välj Låst.",
                  "The QR code is too large, because the pupil gets two clues for each word. Share the link instead, shorten the list or choose Locked.")
                : t(qrError ? "qrError" : "loading")}</p>}</div>
              <div>
                <h2>{say(`${qrList.name} är klar!`, `${qrList.name} is ready!`)}</h2>
                <p>{say("Visa koden på tavlan eller skicka länken. Eleverna börjar direkt, utan konto.", "Show the code on the board or send the link. Pupils start straight away, with no account.")}</p>
                <button type="button" className="teacher-button" disabled={!link}
                  onClick={() => {
                    Promise.resolve()
                      .then(() => navigator.clipboard.writeText(link))
                      .then(() => toast({ title: t("copied") }))
                      .catch(() => toast({ title: t("copyFailed") }));
                  }}><span aria-hidden="true">🔗</span>{t("copy")}</button>
                <div className="teacher-row">
                  {qr && <>
                    <button type="button" className="teacher-button teacher-quiet teacher-small" onClick={() => setLarge(true)}>{say("Visa stort", "Show large")}</button>
                    <button type="button" className="teacher-button teacher-quiet teacher-small" onClick={print}>{t("print")}</button>
                    <a className="teacher-button teacher-quiet teacher-small" href={qr} download="blomkampen-qr.png">{t("download")}</a>
                  </>}
                  {link && <a className="teacher-button teacher-quiet teacher-small" href={link} target="_blank" rel="noreferrer">{t("test")}</a>}
                </div>
              </div>
              <label className="teacher-link"><span>{say("Länken", "The link")}</span>
                <textarea readOnly value={link} rows={2} onFocus={(e) => e.target.select()} />
              </label>
              <p className="teacher-note">{t("snapshot")}</p>
              <p className="teacher-note">{say("Skriv inte elevernas namn i listan. Alla som har länken kan se orden.", "Do not write pupils' names in the list. Everyone with the link can see the words.")}</p>
            </div>
            <div className="teacher-bar">
              <button type="button" className="teacher-button teacher-quiet" onClick={() => { open(qrList); setStep(2); }}>‹ {say("Tillbaka", "Back")}</button>
              <button type="button" className="teacher-button teacher-quiet" onClick={() => setView("lists")}>{t("lists")}</button>
            </div>
          </section>
        )}
      </div>
      {large && qr && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("qr")}
          className="fixed inset-0 z-[10000] flex flex-col items-center justify-center gap-4 bg-background p-6"
        >
          <h2 className="text-3xl font-bold">{qrList?.name}</h2>
          <img src={qr} alt={t("qr")} className="h-[65vmin] w-[65vmin]" />
          <p>{t("scan")}</p>
          <Button autoFocus variant="secondary" onClick={() => setLarge(false)}>
            <X className="mr-2 h-4 w-4" />
            {t("cancel")}
          </Button>
        </div>
      )}
    </main>
  );
}

