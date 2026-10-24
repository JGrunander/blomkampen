import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { englishWords } from "@/data/englishWords";
import { serbianWords } from "@/data/serbianWords";
import { swedishWords, type WordData } from "@/data/swedishWords";
import { getVagueHint, getVagueCategory } from "@/utils/hintTransformer";

import { toast } from "sonner";
import { ArrowLeft, Copy, Download, Share2 } from "lucide-react";

type Lang = "sv" | "en" | "sr";

type CategoryGroup = {
  category: string;
  easy: WordData[];
  hard: WordData[];
};

const groupByCategory = (words: WordData[]): CategoryGroup[] => {
  const map = new Map<string, Record<"easy" | "hard", WordData[]>>();

  for (const w of words) {
    const entry = map.get(w.category) ?? { easy: [], hard: [] };
    entry[w.difficulty].push(w);
    map.set(w.category, entry);
  }

  return Array.from(map.entries()).map(([category, groups]) => ({
    category,
    easy: groups.easy,
    hard: groups.hard,
  }));
};

const generateMarkdown = (words: WordData[], title: string) => {
  const grouped = groupByCategory(words);

  const header = `# ${title}\n`;
  const sections = grouped
    .map((g) => {
      const renderTable = (label: string, rows: WordData[]) => {
        if (rows.length === 0) return "";
        const lines = [
          `## ${g.category} - ${label}`,
          "",
          "| Word | Hint | Vague hint |",
          "|------|------|------|",
          ...rows.map((r) => `| ${r.word.replace(/\|/g, "\\|")} | ${r.hint.replace(/\|/g, "\\|")} | ${(r.vagueHint ?? "").replace(/\|/g, "\\|")} |`),
          "",
        ];
        return lines.join("\n");
      };

      return [renderTable("EASY", g.easy), renderTable("HARD", g.hard)].filter(Boolean).join("\n---\n\n");
    })
    .filter(Boolean)
    .join("\n---\n\n");

  return `${header}\n${sections}\n`;
};

const copyText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Link copied");
  } catch {
    toast.error("Could not copy link");
  }
};

const downloadText = (filename: string, content: string) => {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

const Docs = () => {
  const location = useLocation();

  const initialLang: Lang = useMemo(() => {
    const p = location.pathname.toLowerCase();
    if (p.includes("ordlista") || p.includes("svenska")) return "sv";
    if (p.includes("wordlist") || p.includes("english")) return "en";
    if (p.includes("recnik") || p.includes("srpski")) return "sr";
    return "sv";
  }, [location.pathname]);

  const [lang, setLang] = useState<Lang>(initialLang);

  useEffect(() => {
    setLang(initialLang);
  }, [initialLang]);

  const meta = useMemo(
    () =>
      ({
        sv: { label: "Svenska", file: "ORDLISTA_SVENSKA.md", title: "🇸🇪 Svenska ord och ledtrådar - Blomkampen", words: swedishWords },
        en: { label: "English", file: "WORDLIST_ENGLISH.md", title: "🇬🇧 English words and hints - Blomkampen", words: englishWords },
        sr: { label: "БЛОМКАМПЕН", file: "RECNIK_SRPSKI.md", title: "🇷🇸 Српске речи и ледтроди - Blomkampen", words: serbianWords },
      }) satisfies Record<Lang, { label: string; file: string; title: string; words: WordData[] }>,
    []
  );

  const shareUrl = useMemo(() => {
    const origin = window.location.origin;
    const route = lang === "sv" ? "ordlista" : lang === "en" ? "wordlist" : "recnik";
    return `${origin}/docs/${route}`;
  }, [lang, meta]);

  const onShare = async () => {
    if (!("share" in navigator)) {
      toast("Sharing is not supported on this device");
      return;
    }

    try {
      await (navigator as Navigator & { share: (data: { title?: string; url?: string }) => Promise<void> }).share({
        title: "Blomkampen word lists",
        url: shareUrl,
      });
    } catch {
      // user cancelled
    }
  };

  const renderLang = (l: Lang) => {
    const groups = groupByCategory(meta[l].words);

    return (
      <div className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-semibold">Share this link</p>
            <p className="text-sm text-muted-foreground break-all">{`${window.location.origin}/docs/${meta[l].file}`}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" className="btn-bounce" onClick={() => copyText(`${window.location.origin}/docs/${meta[l].file}`)}>
              <Copy className="mr-2 h-4 w-4" />
              Copy link
            </Button>
            {"share" in navigator && (
              <Button variant="secondary" className="btn-bounce" onClick={onShare}>
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
            )}
            <Button
              variant="secondary"
              className="btn-bounce"
              onClick={() => downloadText(meta[l].file, generateMarkdown(meta[l].words, meta[l].title))}
            >
              <Download className="mr-2 h-4 w-4" />
              Download .md
            </Button>
          </div>
        </div>

        <Separator />

        <Accordion type="multiple" className="w-full">
          {groups.map((g) => (
            <AccordionItem key={g.category} value={g.category}>
              <AccordionTrigger className="text-left">{g.category}</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-6">
                  {g.easy.length > 0 && (
                    <section className="space-y-2">
                      <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Easy</h3>
                      <div className="overflow-x-auto rounded-lg border border-border bg-card">
                        <table className="w-full text-sm">
                          <thead className="bg-muted">
                            <tr>
                              <th className="px-3 py-2 text-left font-semibold">Word</th>
                              <th className="px-3 py-2 text-left font-semibold">Hint</th>
                              <th className="px-3 py-2 text-left font-semibold text-info-foreground">Vague hint</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {g.easy.map((row) => (
                              <tr key={`${row.word}-${row.hint}`} className="bg-card">
                                <td className="px-3 py-2 font-semibold">{row.word}</td>
                                <td className="px-3 py-2 text-muted-foreground">{row.hint}</td>
                                <td className="px-3 py-2 text-info-foreground italic">{row.vagueHint ?? getVagueHint(row.hint, row.category, row.word, l)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  )}

                  {g.hard.length > 0 && (
                    <section className="space-y-2">
                      <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Hard</h3>
                      <div className="overflow-x-auto rounded-lg border border-border bg-card">
                        <table className="w-full text-sm">
                          <thead className="bg-muted">
                            <tr>
                              <th className="px-3 py-2 text-left font-semibold">Word</th>
                              <th className="px-3 py-2 text-left font-semibold">Hint</th>
                              <th className="px-3 py-2 text-left font-semibold text-info-foreground">Vague hint</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {g.hard.map((row) => (
                              <tr key={`${row.word}-${row.hint}`} className="bg-card">
                                <td className="px-3 py-2 font-semibold">{row.word}</td>
                                <td className="px-3 py-2 text-muted-foreground">{row.hint}</td>
                                <td className="px-3 py-2 text-info-foreground italic">{row.vagueHint ?? getVagueHint(row.hint, row.category, row.word, l)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    );
  };

  return (
    <main className="min-h-screen">
      <div className="container py-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" className="btn-bounce">
              <Link to="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to game
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-extrabold text-gradient">Word lists</h1>
              <p className="text-sm text-muted-foreground">Open any shared link under /docs/… and it will show up here.</p>
            </div>
          </div>
        </div>

        <Card className="card-playful p-4 sm:p-6">
          <Tabs value={lang} onValueChange={(v) => setLang(v as Lang)}>
            <TabsList className="w-full justify-start">
              <TabsTrigger value="sv">Svenska</TabsTrigger>
              <TabsTrigger value="en">English</TabsTrigger>
              <TabsTrigger value="sr">БЛОМКАМПЕН</TabsTrigger>
            </TabsList>

            <div className="mt-6">
              <TabsContent value="sv">{renderLang("sv")}</TabsContent>
              <TabsContent value="en">{renderLang("en")}</TabsContent>
              <TabsContent value="sr">{renderLang("sr")}</TabsContent>
            </div>
          </Tabs>
        </Card>
      </div>
    </main>
  );
};

export default Docs;

