# Registrering av design- och funktionspaket

Den befintliga schemalagda centralpubliceringen söker öppna PR:er mot `main`.
Ett paket registreras enbart som `awaiting_qa`; detta godkänner inte QA, flyttar
inte en PR och gör ingen merge. Den gemensamma WIP-gränsen och den
serialiserade publiceringskön gäller fortfarande.

För automatisk registrering måste en PR ha en kommentar från repositoryägaren
med exakt ett JSON-block av typen nedan. `base` ska vara aktuell main, `head`
aktuell PR-head och varje filpost ska ange verkliga Git-blobbar före och efter
ändringen (`before: null` för en ny fil). `contentIds` är stabila sak-ID:n;
`dependsOn` innehåller befintliga paket-ID:n. Rutterna anger vilka produktionsytor
som ska verifieras. Endast TypeScript-, JavaScript- och CSS-filer i `src`
och e2e-specifikationer stöds. Media och andra filer lämnas till sina egna
adaptrar. Ett exempel med platshållare:

```json
{
  "kind": "central-general-package-approval-v1",
  "id": "general-share-copy",
  "owner": ":30",
  "pr": 800,
  "base": "<40 hex characters>",
  "head": "<40 hex characters>",
  "contentIds": ["design:share-copy"],
  "dependsOn": [],
  "integrationManifest": {
    "kind": "general-package",
    "files": [
      {"path": "src/components/ShareCategories.tsx", "before": "<40 hex characters>", "after": "<40 hex characters>"}
    ]
  },
  "productionManifest": {"routes": ["/", "/dela/spraklekar"]}
}
```

Inläsningen jämför kompletta träd och faktisk commit-härstamning, förhindrar
dubblerad PR, paket-ID, sak-ID och överlappande aktiva filer och stannar om
kön, godkännandet, PR:n eller main ändras under kontrollen. Ett borttaget
eller ändrat godkännande måste verifieras igen före planering och merge.
Äldre frihands-handoffer och gröna byggen tolkas inte som ett sådant exakt
godkännande; de får inte automatiskt läggas in utifrån gissad avsikt.
Ingen automatisk befordran av dessa nya poster införs här: befintliga krav på
exakt QA-bevis, P1/P2-spärrar, P3/P4-uppföljning och produktionskvitto kvarstår.

## Typade innehållsadaptrar

Design- och kodpaket kan kompletteras av ett maskinläsbart
`typed-content-delta-v1`-manifest. Det kräver kategorin
`clues`, `ordinary-words`, `exercise`, `sound-play` eller `history`,
ett godkänt språk-ID, `activationApproved: true`, en exakt tillåten
källsökväg, stabila entry-/exercise-ID:n och operationen `add`, `replace`,
`remove` eller `append` med explicita före/efter-fält. Ledtrådar fortsätter
att använda den befintliga `launch-clue-revisions`-kontrollen och dess
svenska Källa/Alla ord/före/efter-kontrakt.

Utkast under `docs/content-review/drafts/sound-play/` kan inte aktiveras av
adaptern. Språkleks-källor måste vara godkända beständiga JSON-källor, inte
utkast. Historikfiler tillåts endast som `overview-runs.json` eller
`current-workstream.json` genom explicit typerad historikpost. Genererade
katalog-/runtime-filer får inte vara primära redigeringskällor. Fri text,
grönt QA eller äldre handoff räknas inte som ägargodkännande.
