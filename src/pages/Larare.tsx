import {languageOptions} from '@/content/languages';
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import QRCode from "qrcode";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  Copy,
  Download,
  Maximize2,
  Plus,
  QrCode,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  Wordlist,
  WordlistEntry,
  createId,
  deleteWordlist,
  encodeWordlist,
  loadWordlists,
  parseWordlistText,
  saveWordlist,
  studentUrl,
} from "@/utils/teacherWordlists";

type View = "lists" | "edit" | "qr";

const Larare = () => {
  const [view, setView] = useState<View>("lists");
  const [lists, setLists] = useState<Wordlist[]>(() => loadWordlists());

  // editor state
  const [name, setName] = useState("");
  const [lang, setLang] = useState<Wordlist["lang"]>("sv");
  const [editId, setEditId] = useState<string | null>(null);
  const [pasted, setPasted] = useState("");
  const [entries, setEntries] = useState<WordlistEntry[]>([]);
  const [newWord, setNewWord] = useState("");
  const [newHint, setNewHint] = useState("");

  // qr state
  const [qrList, setQrList] = useState<Wordlist | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [projector, setProjector] = useState(false);

  const link = useMemo(() => (qrList ? studentUrl(qrList) : ""), [qrList]);

  useEffect(() => {
    if (!link) return;
    QRCode.toDataURL(link, { width: 1024, margin: 2, errorCorrectionLevel: "M" })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [link]);

  const startNewList = () => {
    setEditId(null);
    setName("");
    setLang("sv");
    setEntries([]);
    setPasted("");
    setNewWord("");
    setNewHint("");
    setView("edit");
  };

  const openList = (list: Wordlist) => {
    setEditId(list.id);
    setName(list.name);
    setLang(list.lang);
    setEntries(list.words);
    setPasted("");
    setView("edit");
  };

  const importPasted = () => {
    const parsed = parseWordlistText(pasted);
    if (!parsed.length) {
      toast({ title: "Hittade inga ord att lägga in" });
      return;
    }
    setEntries(prev => [...prev, ...parsed]);
    setPasted("");
    toast({ title: `${parsed.length} ord tillagda` });
  };

  const addSingle = () => {
    const w = newWord.trim();
    if (!w) return;
    setEntries(prev => [...prev, newHint.trim() ? { word: w, hint: newHint.trim() } : { word: w }]);
    setNewWord("");
    setNewHint("");
  };

  const persist = (): Wordlist | null => {
    if (!entries.length) {
      toast({ title: "Lägg in minst ett ord först" });
      return null;
    }
    const list: Wordlist = {
      id: editId || createId(),
      name: name.trim() || "Ordlista",
      lang,
      game: "hangman",
      words: entries,
      createdAt: Date.now(),
    };
    setLists(saveWordlist(list));
    setEditId(list.id);
    return list;
  };

  const handleSave = () => {
    const list = persist();
    if (list) toast({ title: `"${list.name}" sparad` });
  };

  const handleMakeQr = (list?: Wordlist) => {
    const target = list || persist();
    if (!target) return;
    setQrList(target);
    setView("qr");
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast({ title: "Elevlänken kopierad" });
    } catch {
      toast({ title: "Kunde inte kopiera – markera länken manuellt" });
    }
  };

  const printQr = () => {
    if (!qrDataUrl || !qrList) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(
      `<html><head><title>${qrList.name}</title></head><body style="font-family:sans-serif;text-align:center;padding:40px">
        <h1>${qrList.name}</h1>
        <p>${qrList.words.length} ord – skanna för att börja</p>
        <img src="${qrDataUrl}" style="width:70vw;max-width:600px" />
      </body></html>`,
    );
    w.document.close();
    setTimeout(() => w.print(), 300);
  };

  /* ------------------------- projector overlay ------------------------- */
  if (projector && qrDataUrl && qrList) {
    return (
      <div className="fixed inset-0 z-[9999] bg-background flex flex-col items-center justify-center gap-6 p-6">
        <h1 className="text-3xl sm:text-5xl font-extrabold text-center">{qrList.name}</h1>
        <img src={qrDataUrl} alt={`QR-kod för ${qrList.name}`} className="w-[70vmin] h-[70vmin]" />
        <p className="text-lg text-muted-foreground">{qrList.words.length} ord – skanna med kameran</p>
        <Button variant="secondary" onClick={() => setProjector(false)} className="gap-2">
          <X className="w-4 h-4" /> Stäng
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 px-4 py-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <header className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">Lärarläge</h1>
            <p className="text-sm text-muted-foreground">
              Ordlista → QR-kod → spel. Eleverna skannar och börjar direkt.
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="gap-1.5">
            <Link to="/">
              <ArrowLeft className="w-4 h-4" /> Till spelet
            </Link>
          </Button>
        </header>

        {/* ------------------------------ MINA ORDLISTOR ------------------------------ */}
        {view === "lists" && (
          <section className="space-y-4">
            <Button onClick={startNewList} className="gap-2 w-full sm:w-auto">
              <Plus className="w-4 h-4" /> Skapa ny ordlista
            </Button>

            <div className="rounded-xl border bg-card">
              <h2 className="px-4 py-3 border-b font-bold text-sm">Mina ordlistor</h2>
              {lists.length === 0 ? (
                <p className="px-4 py-6 text-sm text-muted-foreground">
                  Inga ordlistor än. Skapa din första, t.ex. "Engelska vecka 36".
                </p>
              ) : (
                <ul className="divide-y">
                  {lists.map(l => (
                    <li key={l.id} className="flex items-center gap-2 px-4 py-3">
                      <button onClick={() => openList(l)} className="flex-1 text-left">
                        <span className="font-semibold">{l.name}</span>
                        <span className="text-muted-foreground text-sm"> – {l.words.length} ord</span>
                      </button>
                      <Button size="sm" variant="secondary" className="gap-1.5" onClick={() => handleMakeQr(l)}>
                        <QrCode className="w-4 h-4" /> QR
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        title="Ta bort"
                        onClick={() => setLists(deleteWordlist(l.id))}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}

        {/* --------------------------------- EDITOR --------------------------------- */}
        {view === "edit" && (
          <section className="space-y-4">
            <div className="rounded-xl border bg-card p-4 space-y-3">
              <label className="block text-sm font-bold">Namn på ordlistan</label>
              <Input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Engelska vecka 36"
              />
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold">Språk i spelet:</span>
                {languageOptions.map(({code,name:languageName}) => (
                  <Button
                    key={code}
                    size="sm"
                    variant={lang === code ? "default" : "outline"}
                    onClick={() => setLang(code)}
                  >
                    {languageName}
                  </Button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border bg-card p-4 space-y-3">
              <label className="block text-sm font-bold">Klistra in hel gloslista</label>
              <Textarea
                rows={6}
                value={pasted}
                onChange={e => setPasted(e.target.value)}
                placeholder={"apple = äpple\nhouse = hus\ndog = hund"}
              />
              <p className="text-xs text-muted-foreground">
                Ett ord per rad. Skriv gärna ledtråd/översättning efter = , ; eller tabb.
              </p>
              <Button onClick={importPasted} variant="secondary" className="gap-2">
                <Plus className="w-4 h-4" /> Lägg in listan
              </Button>
            </div>

            <div className="rounded-xl border bg-card p-4 space-y-3">
              <label className="block text-sm font-bold">Lägg till ett ord</label>
              <div className="flex flex-col sm:flex-row gap-2">
                <Input value={newWord} onChange={e => setNewWord(e.target.value)} placeholder="Ord" />
                <Input value={newHint} onChange={e => setNewHint(e.target.value)} placeholder="Ledtråd (valfritt)" />
                <Button onClick={addSingle} className="gap-1.5">
                  <Plus className="w-4 h-4" /> Lägg till
                </Button>
              </div>
            </div>

            <div className="rounded-xl border bg-card">
              <h2 className="px-4 py-3 border-b font-bold text-sm">
                Glosor ({entries.length})
              </h2>
              {entries.length === 0 ? (
                <p className="px-4 py-6 text-sm text-muted-foreground">Inga ord än.</p>
              ) : (
                <ul className="divide-y max-h-72 overflow-auto">
                  {entries.map((e, i) => (
                    <li key={`${e.word}-${i}`} className="flex items-center gap-2 px-4 py-2 text-sm">
                      <span className="font-semibold uppercase">{e.word}</span>
                      {e.hint && <span className="text-muted-foreground">– {e.hint}</span>}
                      <Button
                        size="icon"
                        variant="ghost"
                        className="ml-auto"
                        title="Ta bort ord"
                        onClick={() => setEntries(prev => prev.filter((_, idx) => idx !== i))}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button onClick={handleSave} className="gap-2">
                <Save className="w-4 h-4" /> Spara ordlistan
              </Button>
              <Button onClick={() => handleMakeQr()} variant="secondary" className="gap-2">
                <QrCode className="w-4 h-4" /> Skapa QR-kod
              </Button>
              <Button onClick={() => setView("lists")} variant="ghost">
                Tillbaka
              </Button>
            </div>
          </section>
        )}

        {/* ----------------------------------- QR ----------------------------------- */}
        {view === "qr" && qrList && (
          <section className="space-y-4">
            <div className="rounded-xl border bg-card p-6 flex flex-col items-center gap-4">
              <h2 className="text-xl font-extrabold text-center">{qrList.name}</h2>
              <p className="text-sm text-muted-foreground">{qrList.words.length} ord – Hänga gubbe</p>
              {qrDataUrl ? (
                <img src={qrDataUrl} alt={`QR-kod för ${qrList.name}`} className="w-64 h-64" />
              ) : (
                <p className="text-sm text-muted-foreground">Skapar QR-kod…</p>
              )}
              <div className="flex flex-wrap justify-center gap-2">
                <Button onClick={() => setProjector(true)} className="gap-2">
                  <Maximize2 className="w-4 h-4" /> Visa stort på projektor
                </Button>
                <Button onClick={copyLink} variant="secondary" className="gap-2">
                  <Copy className="w-4 h-4" /> Kopiera elevlänk
                </Button>
                <Button asChild variant="secondary" className="gap-2">
                  <a href={qrDataUrl} download={`${qrList.name.replace(/[^\w\d-]+/g, "_")}-qr.png`}>
                    <Download className="w-4 h-4" /> Ladda ner
                  </a>
                </Button>
                <Button onClick={printQr} variant="outline">
                  Skriv ut
                </Button>
              </div>
              <p className="text-xs break-all text-center text-muted-foreground">{link}</p>
            </div>

            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setView("lists")}>
                Mina ordlistor
              </Button>
              <Button variant="ghost" asChild>
                <a href={`/spela?lista=${encodeWordlist(qrList)}`} target="_blank" rel="noreferrer">
                  Testa elevläget
                </a>
              </Button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default Larare;
