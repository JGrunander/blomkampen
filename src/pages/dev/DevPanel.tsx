import { useCallback, useEffect, useState } from "react";
import { Lock, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import TitelPreview from "../TitelPreview";
import PreviewFrame from "./PreviewFrame";
import { previewUrl, PREVIEW_LANGS, isTrustedPreviewMessage, type PreviewLang } from "./previewUrl";
import { devSettingsCatalog, searchCatalog, changeInstruction, type CatalogEntry, type CatalogSection } from "./devSettingsCatalog";
import { toast } from "@/hooks/use-toast";

type Tab = "oversikt" | CatalogSection | "hjalp";
const tabs: { id: Tab; label: string }[] = [
  { id: "oversikt", label: "Översikt" },
  { id: "design", label: "Design" },
  { id: "sprak", label: "Språk" },
  { id: "spelregler", label: "Spelregler" },
  { id: "test", label: "Test" },
  { id: "hjalp", label: "Hjälp" },
];
const devices = [
  { label: "iPad liggande", w: 1024, h: 768 },
  { label: "iPad Air liggande", w: 1180, h: 820 },
  { label: "iPad Pro liggande", w: 1366, h: 1024 },
  { label: "iPad stående", w: 768, h: 1024 },
  { label: "Mobil", w: 390, h: 844 },
];
const langNames: Record<PreviewLang, string> = { sv: "🇸🇪 Svenska", en: "🇬🇧 English", sr: "🇷🇸 Српски" };

const copyInstruction = async (e: CatalogEntry) => {
  const text = changeInstruction(e);
  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
    await navigator.clipboard.writeText(text);
    toast({ title: "Kopierat", description: `Ändringsinstruktion för "${e.label.sv}" finns i urklipp.` });
  } catch (error) {
    console.warn("Could not copy instruction", error);
    toast({ title: "Kunde inte kopiera", description: "Urklipp stöds inte här – markera och kopiera texten manuellt:\n\n" + text });
  }
};

const DevPanel = () => {
  const [tab, setTab] = useState<Tab>("oversikt");
  const [query, setQuery] = useState("");
  const [lang, setLang] = useState<PreviewLang>("sv");
  const [device, setDevice] = useState(devices[0]);
  const [locked, setLocked] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const backToOverview = useCallback(() => {
    setFullscreen(false);
    setLocked(false);
    setQuery("");
    setTab("oversikt");
  }, []);

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      const frames = Array.from(document.querySelectorAll("iframe")).map((f) => f.contentWindow);
      if (!isTrustedPreviewMessage(e, window.location.origin, frames)) return;
      if (e.data.type === "preview-back") backToOverview();
      if (e.data.type === "toggle-lock") setLocked((l) => !l);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setFullscreen(false); };
    window.addEventListener("message", onMsg);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("message", onMsg); window.removeEventListener("keydown", onKey); };
  }, [backToOverview]);

  const entries = query
    ? searchCatalog(query)
    : devSettingsCatalog.filter((e) => e.section === tab);

  const langButtons = (
    <div className="flex flex-wrap gap-2">
      {PREVIEW_LANGS.map((l) => (
        <Button key={l} size="sm" variant={l === lang ? "default" : "outline"} onClick={() => setLang(l)}>
          {langNames[l]}
        </Button>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {locked && tab !== "oversikt" && (
        <div className="sticky top-0 z-30 flex items-center justify-center gap-3 bg-destructive px-3 py-2 text-sm font-bold text-destructive-foreground" role="status">
          <Lock className="h-4 w-4" /> Låst – menyer dolda
          <Button size="sm" variant="secondary" className="h-7 gap-1" onClick={() => setLocked(false)}>
            <Unlock className="h-3.5 w-3.5" /> Lås upp
          </Button>
        </div>
      )}
      {!locked && <nav className="sticky top-0 z-20 flex flex-wrap items-center gap-2 border-b border-border bg-card/95 px-3 py-2 backdrop-blur">
        <span className="mr-2 font-extrabold">Blomkampen · Utveckling</span>
        {tabs.map((t) => (
          <Button key={t.id} size="sm" variant={tab === t.id ? "default" : "ghost"} onClick={() => { setTab(t.id); setQuery(""); }}>
            {t.label}
          </Button>
        ))}
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Sök inställning…"
          aria-label="Sök inställning"
          className="ml-auto h-8 w-56 caret-foreground"
        />
      </nav>}

      {tab === "oversikt" && !query ? (
        <TitelPreview locked={locked} onToggleLock={() => setLocked((l) => !l)} fullscreen={fullscreen} onFullscreenChange={setFullscreen} />
      ) : (
        <main className="mx-auto max-w-[1600px] space-y-4 p-4">
          {tab === "hjalp" && !query && (
            <div className="space-y-2 rounded-2xl border-2 border-border bg-card p-4 text-sm">
              <p>Panelen är endast för läsning och syns bara i editorn – aldrig i det publicerade spelet.</p>
              <p>Förhandsvisningarna delar sparade val (t.ex. ljud av/på) med din egen enhet.</p>
              <p>Under Test ritas spelet i riktig enhetsstorlek och skalas ner, så iPad-layouten blir korrekt.</p>
            </div>
          )}

          {!locked && (tab !== "hjalp" || query) && entries.length > 0 && (
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {entries.map((e) => (
                <li key={e.id} className="rounded-2xl border-2 border-border bg-card p-3 text-sm">
                  <div className="font-bold">{e.label.sv}</div>
                  <div className="text-xs text-muted-foreground">{e.label.en} · {e.label.sr}</div>
                  <code className="mt-1 block break-all text-xs">{e.kind}: {e.key}</code>
                  <code className="mt-1 block break-all text-xs text-muted-foreground">{e.source}</code>
                  <p className="mt-1">{e.description}</p>
                  <Button size="sm" variant="outline" className="mt-2 h-auto w-full whitespace-normal py-1.5 text-xs" onClick={() => copyInstruction(e)}>
                    Kopiera ändringsinstruktion
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {query && entries.length === 0 && <p className="text-sm text-muted-foreground">Inga träffar.</p>}

          {tab === "sprak" && !query && (
            <>
              {!locked && langButtons}
              <PreviewFrame src={previewUrl(lang)} width={1280} height={800} title={`Förhandsvisning ${lang}`} />
            </>
          )}

          {tab === "test" && !query && (
            <>
              {!locked && <div className="flex flex-wrap gap-2">
                {devices.map((d) => (
                  <Button key={d.label} size="sm" variant={d === device ? "default" : "outline"} onClick={() => setDevice(d)}>
                    {d.label} {d.w}×{d.h}
                  </Button>
                ))}
              </div>}
              {!locked && langButtons}
              <PreviewFrame src={previewUrl(lang)} width={device.w} height={device.h} title={`Test ${device.label}`} />
            </>
          )}
        </main>
      )}
    </div>
  );
};

export default DevPanel;
