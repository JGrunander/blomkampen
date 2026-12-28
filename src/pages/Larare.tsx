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
  importWordlistBackup,
  loadWordlists,
  MAX_WORDS,
  parseWordlistText,
  saveWordlist,
  sharedStudentUrl,
  type Wordlist,
  type WordlistEntry,
} from "@/utils/teacherWordlists";
import {
  catalogWord,
  completeTeacherWord,
  findTeacherWords,
  teacherCatalogEntries,
} from "@/utils/teacherCatalog";
import { isLaunchTeacher, teacherReturnPath } from "@/utils/launchEdition";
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
    [hintDifficulty, setHintDifficulty] = useState<"easy" | "hard">("easy"),
    [maxWrongGuesses, setMaxWrongGuesses] = useState(6),
    [withoutFailure, setWithoutFailure] = useState(false),
    [allowDifficultyChange, setAllowDifficultyChange] = useState(false),
    [created, setCreated] = useState(Date.now());
  const [entries, setEntries] = useState<WordlistEntry[]>([]),
    [pasted, setPasted] = useState(""),
    [query, setQuery] = useState(""),
    [attempted, setAttempted] = useState(false);
  const [qrList, setQrList] = useState<Wordlist | null>(null),
    [link, setLink] = useState(""),
    [qr, setQr] = useState(""),
    [qrError, setQrError] = useState(false),
    [large, setLarge] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const t = (key: TeacherText, n?: number) => teacherText(ui, key, n);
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
        return QRCode.toDataURL(url, {
          width: 1024,
          margin: 2,
          errorCorrectionLevel: "M",
        })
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
      name: name.trim() || t("name"),
      lang,
      hintLang,
      maxWrongGuesses,
      withoutFailure,
      // One lock, as in the share box: who may not change the settings may not change the mistakes.
      mistakeSettingsLocked: !allowDifficultyChange,
      allowDifficultyChange,
      hintDifficulty,
      words: entries,
      createdAt: created,
      updatedAt: Date.now(),
    };
  }
  function persist(): Wordlist | null {
    setAttempted(true);
    if (!name.trim()) {
      toast({ title: t("nameError") });
      return null;
    }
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
  return (
    <main className="min-h-screen bg-muted/30 px-4 py-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold">{t("title")}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{t("intro")}</p>
          </div>
          <Button asChild variant="outline" className="h-auto min-h-12 rounded-2xl border-2 px-5 py-3 text-base font-extrabold shadow-sm">
            <Link to={teacherReturnPath(ui, window.location.search)} className="gap-2.5">
              <ArrowLeft className="h-6 w-6 shrink-0" strokeWidth={3} aria-hidden="true" />
              {t("back")}
            </Link>
          </Button>
        </header>
        <p className="rounded-xl border bg-card p-3 text-sm">
          {t("anonymous")}
        </p>
        {view === "lists" && (
          <section className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => open()}>
                <Plus className="mr-2 h-4 w-4" />
                {t("new")}
              </Button>
              <Button variant="outline" onClick={() => file.current?.click()}>
                {t("restore")}
              </Button>
              <Button
                variant="outline"
                disabled={!lists.length}
                onClick={() => backup({ version: 2, lists })}
              >
                {t("export")}
              </Button>
              <input
                ref={file}
                type="file"
                accept="application/json,.json"
                className="hidden"
                aria-label={t("restore")}
                onChange={(e) => void restore(e.target.files?.[0])}
              />
            </div>
            <div className="rounded-xl border bg-card">
              <h2 className="border-b p-4 font-bold">{t("lists")}</h2>
              {!lists.length ? (
                <p className="p-6">{t("empty")}</p>
              ) : (
                <ul className="divide-y">
                  {lists.map((l) => (
                    <li
                      className="flex flex-wrap items-center gap-2 p-4"
                      key={l.id}
                    >
                      <button
                        className="min-w-40 flex-1 text-left"
                        onClick={() => open(l)}
                      >
                        <strong>{l.name}</strong>
                        <span className="block text-sm text-muted-foreground">
                          {t("words", l.words.length)}
                        </span>
                      </button>
                      <Button variant="secondary" onClick={() => open(l)}>
                        {t("edit")}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() =>
                          open({
                            ...l,
                            id: createId(),
                            name: l.name + " (2)",
                            createdAt: Date.now(),
                          })
                        }
                        aria-label={t("duplicate") + " " + l.name}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button variant="secondary" onClick={() => share(l)}>
                        <QrCode className="mr-2 h-4 w-4" />
                        {t("share")}
                      </Button>
                      <Button
                        variant="ghost"
                        aria-label={t("delete") + " " + l.name}
                        onClick={() => {
                          if (!window.confirm(t("removeConfirm"))) return;
                          try {
                            setLists(deleteWordlist(l.id));
                          } catch {
                            toast({ title: t("storage") });
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{t("local")}</p>
          </section>
        )}
        {view === "edit" && (
          <section className="space-y-4">
            <div className="space-y-4 rounded-xl border bg-card p-4">
              <label className="block space-y-1 font-bold">
                <span>{t("name")}</span>
                <Input
                  value={name}
                  maxLength={120}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={attempted && !name.trim()}
                />
              </label>
              {/* The same two choices as in the share box (owner decision 27 December). */}
              <label className="block space-y-1 font-bold">
                <span>{t("wrongGuesses")}</span>
                <select className="block rounded-md border bg-background p-2" value={withoutFailure ? "none" : maxWrongGuesses}
                  onChange={event => { setWithoutFailure(event.target.value === "none"); if (event.target.value !== "none") setMaxWrongGuesses(Number(event.target.value)); }}>
                  <option value="none">{ui === "sv" ? "Räkna inte fel" : "Do not count"}</option>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={allowDifficultyChange} onChange={event => setAllowDifficultyChange(event.target.checked)} />
                {ui === "sv" ? "Låt eleven ändra inställningarna" : "Let the pupil change the settings"}
              </label>
              <label className="block space-y-1 font-bold">
                <span>{t("hintDifficulty")}</span>
                <select className="block rounded-md border bg-background p-2" value={hintDifficulty} onChange={(e) => {
                  setHintDifficulty(e.target.value as "easy" | "hard");
                  // The choice for the whole list starts over for every word.
                  setEntries((prev) => prev.map((w) => ({ ...w, clue: undefined })));
                }}>
                  <option value="easy">{t("easyHints")}</option>
                  <option value="hard">{t("hardHints")}</option>
                </select>
              </label>
              <p className="text-sm text-muted-foreground">{t("hintFallback")}</p>
              <div className="flex flex-wrap gap-6">
                <LanguageFlagSelector
                  launchEdition={launchEdition}
                  label={t("wordLang")}
                  language={lang}
                  onChange={changeWords}
                />
                <LanguageFlagSelector
                  launchEdition={launchEdition}
                  flagStyle="crayon"
                  label={t("hintLang")}
                  language={hintLang}
                  onChange={changeHints}
                />
              </div>
            </div>
            <div className="space-y-3 rounded-xl border bg-card p-4">
              <label className="block space-y-1 font-bold">
                <span>{t("search")}</span>
                <Input
                  value={query}
                  maxLength={80}
                  onChange={(e) => setQuery(e.target.value)}
                  lang={lang}
                />
              </label>
              {query.trim() && (
                <>
                  <ul className="max-h-64 divide-y overflow-y-auto rounded-lg border">
                    {suggestions.map((e) => {
                      const w = catalogWord(e, hintLang);
                      return (
                        <li
                          key={e.entryId}
                          className="flex items-center gap-3 p-2"
                        >
                          <div className="min-w-0 flex-1">
                            <strong lang={lang}>{e.displayWord}</strong>
                            <p
                              className="text-sm text-muted-foreground"
                              lang={hintLang}
                            >
                              {hintDifficulty === "hard" ? w.vagueHint || w.hint : w.hint}
                            </p>
                          </div>
                          <Button
                            variant="secondary"
                            disabled={!w.hint}
                            onClick={() => add([w])}
                          >
                            {t("add")}
                          </Button>
                        </li>
                      );
                    })}
                  </ul>
                  <Button
                    variant="outline"
                    onClick={() => add([{ word: query.trim() }])}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    {t("add")}: {query}
                  </Button>
                </>
              )}
            </div>
            <div className="space-y-2 rounded-xl border bg-card p-4">
              <label className="block font-bold" htmlFor="paste-words">
                {t("paste")}
              </label>
              <Textarea
                id="paste-words"
                rows={4}
                value={pasted}
                onChange={(e) => setPasted(e.target.value)}
                maxLength={40000}
              />
              <p className="text-sm text-muted-foreground">{t("format")}</p>
              <Button
                variant="secondary"
                disabled={!pasted.trim()}
                onClick={() => {
                  const parsed = parseWordlistText(pasted);
                  if (!parsed.length) return;
                  const next = appendUnique(
                    entries,
                    parsed.map((w) => completeTeacherWord(w, lang, hintLang)),
                  );
                  if (next.length > MAX_WORDS) {
                    toast({ title: t("tooMany") });
                    return;
                  }
                  setEntries(next);
                  setPasted("");
                  toast({ title: t("imported") });
                }}
              >
                {t("import")}
              </Button>
            </div>
            <div className="rounded-xl border bg-card">
              <h2 className="border-b p-4 font-bold">
                {t("words", entries.length)}
              </h2>
              <ol className="divide-y">
                {entries.map((w, i) => {
                  const issue = attempted ? issueText(w) : null;
                  const matches = !w.sourceEntryId
                    ? findTeacherWords(w.word, lang)
                    : [];
                  return (
                    <li key={i} className="space-y-2 p-4">
                      <div className="flex gap-2">
                        <span className="pt-2 text-sm text-muted-foreground">
                          {i + 1}.
                        </span>
                        <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
                          <label className="space-y-1 text-sm">
                            <span>{t("word")}</span>
                            <Input
                              lang={lang}
                              value={w.word}
                              maxLength={80}
                              onChange={(e) =>
                                update(i, {
                                  word: e.target.value,
                                  answer: undefined,
                                  sourceEntryId: undefined,
                                  hint: undefined,
                                  vagueHint: undefined,
                                  clue: undefined,
                                })
                              }
                              onBlur={() =>
                                update(
                                  i,
                                  completeTeacherWord(w, lang, hintLang),
                                )
                              }
                            />
                          </label>
                          {hasTwoClues(w) ? (
                            <fieldset className="space-y-1 text-sm">
                              <legend>{t("hint")}</legend>
                              {(["easy", "hard"] as const).map((level) => (
                                <label key={level} className="flex cursor-pointer items-start gap-2 rounded-lg border p-2 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                                  <input
                                    type="radio"
                                    name={`clue-${i}`}
                                    className="mt-1 shrink-0"
                                    checked={chosenClue(w, { hintDifficulty }) === level}
                                    onChange={() => update(i, { clue: level })}
                                  />
                                  <span>
                                    <strong>{level === "easy" ? (ui === "sv" ? "Lätt" : ui === "en" ? "Easy" : t("easyHints")) : (ui === "sv" ? "Vag" : ui === "en" ? "Vague" : t("hardHints"))}: </strong>
                                    <span lang={hintLang}>{level === "easy" ? w.hint : w.vagueHint}</span>
                                  </span>
                                </label>
                              ))}
                            </fieldset>
                          ) : (
                            <label className="space-y-1 text-sm">
                              <span>{t("hint")}</span>
                              <Input
                                lang={hintLang}
                                value={w.hint ?? ""}
                                maxLength={300}
                                aria-invalid={
                                  attempted && entryIssue(w, lang) === "hint"
                                }
                                onChange={(e) =>
                                  update(i, {
                                    hint: e.target.value,
                                    vagueHint: undefined,
                                    clue: undefined,
                                  })
                                }
                              />
                            </label>
                          )}
                          {lang === "ja" && (
                            <label className="space-y-1 text-sm">
                              <span>{t("reading")}</span>
                              <Input
                                lang="ja"
                                value={w.answer ?? ""}
                                maxLength={80}
                                onChange={(e) =>
                                  update(i, { answer: e.target.value })
                                }
                              />
                            </label>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          aria-label={t("delete") + " " + w.word}
                          onClick={() =>
                            setEntries((prev) => prev.filter((_, n) => n !== i))
                          }
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                      {matches.length > 1 && (
                        <div className="space-y-1 pl-5">
                          <p className="text-sm font-bold">{t("choose")}</p>
                          {matches.map((e) => (
                            <button
                              className="block rounded-lg border p-2 text-left text-sm"
                              key={e.entryId}
                              onClick={() =>
                                update(i, { ...catalogWord(e, hintLang), clue: undefined })
                              }
                            >
                              {catalogWord(e, hintLang).hint}
                            </button>
                          ))}
                        </div>
                      )}
                      {issue && (
                        <p role="alert" className="text-sm text-destructive">
                          {issue}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() => {
                  if (persist()) toast({ title: t("saved") });
                }}
              >
                {t("save")}
              </Button>
              <Button variant="secondary" onClick={() => share()}>
                <QrCode className="mr-2 h-4 w-4" />
                {t("share")}
              </Button>
              <Button
                variant="outline"
                onClick={() => backup({ version: 2, lists: [draft()] })}
              >
                {t("export")}
              </Button>
              <Button variant="ghost" onClick={() => setView("lists")}>
                {t("cancel")}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">{t("local")}</p>
          </section>
        )}
        {view === "qr" && qrList && (
          <section className="space-y-4">
            <div className="flex flex-col items-center gap-4 rounded-xl border bg-card p-5">
              <h2 className="text-center text-2xl font-bold">{qrList.name}</h2>
              <h3>{t("qr")}</h3>
              <p>{t("words", qrList.words.length)}</p>
              {qr ? (
                <img src={qr} alt={t("qr")} className="h-64 w-64" />
              ) : (
                <p role="status">{t(qrError ? "qrError" : "loading")}</p>
              )}
              <div className="flex flex-wrap justify-center gap-2">
                <Button
                  disabled={!link}
                  onClick={() => {
                    Promise.resolve()
                      .then(() => navigator.clipboard.writeText(link))
                      .then(() => toast({ title: t("copied") }))
                      .catch(() => toast({ title: t("copyFailed") }));
                  }}
                >
                  {t("copy")}
                </Button>
                {qr && (
                  <>
                    <Button
                      variant="secondary"
                      onClick={() => setLarge(true)}
                      aria-label={t("qr")}
                    >
                      <Maximize2 className="h-4 w-4" />
                    </Button>
                    <Button asChild variant="secondary">
                      <a href={qr} download="blomkampen-qr.png">
                        {t("download")}
                      </a>
                    </Button>
                    <Button variant="outline" onClick={print}>
                      {t("print")}
                    </Button>
                  </>
                )}
                {link && (
                  <Button asChild variant="outline">
                    <a href={link} target="_blank" rel="noreferrer">
                      {t("test")}
                    </a>
                  </Button>
                )}
              </div>
              <label className="w-full text-sm">
                <span>{t("share")}</span>
                <Textarea
                  readOnly
                  value={link}
                  rows={3}
                  className="mt-1 break-all"
                  onFocus={(e) => e.target.select()}
                />
              </label>
              <p className="max-w-xl text-center text-sm text-muted-foreground">
                {t("snapshot")}
              </p>
            </div>
            <Button variant="ghost" onClick={() => setView("lists")}>
              {t("lists")}
            </Button>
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

