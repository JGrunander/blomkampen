# Bornholmslek – svenska Hitta rim, första 50-etappen (2026-11-18)

38 befintliga avbildade svarsmål + **12 nya** = **50 skilda grundsvar i källbanken**; detta bevisar inte 50 verifierat spelbara produktionsövningar. Samtliga tidigare mål behålls.

- **fisk** (bildsvar) – hör **disk**
- **strand** (bildsvar) – hör **brand**
- **trumma** (bildsvar) – hör **summa**
- **penna** (bildsvar) – hör **känna**
- **lampa** (bildsvar) – hör **trampa**
- **cykel** (bildsvar) – hör **nyckel**
- **gås** (bildsvar) – hör **lås**
- **kanin** (bildsvar) – hör **fin**
- **raket** (bildsvar) – hör **paket**
- **panda** (bildsvar) – hör **landa**
- **tiger** (bildsvar) – hör **stiger**
- **korg** (bildsvar) – hör **torg**

Förebilder: fisk/disk med kort /ɪsk/, penna/känna med /ɛnːa/, cykel/nyckel med /ʏkːɛl/ och raket/paket med slutbetonat /eːt/. Barnet ska höra ledordet och välja bilden, inte se målordet som facit. Detta är en källbaserad fonologisk bedömning, ingen faktisk TTS-avlyssning.

**Utförd fristående källkontroll:** 300 svarsbanksord, 50 unika avbildade rim-mål utan dubbletter, och för varje mål tre olika svarsetiketter/tre olika bildsymboler vid första alternativsvalet; **0 strukturfynd**. Riktat Vitest-test är sparat men inte exekverat. Fullständig projekt-Vitest, TSC, Vite, riktig uppläsning, barn-/webbläsare-/mobil-/iPad-kontroll återstår.

Nya bilder **0**; nya ljudklipp **0**; den separata 1 000-kombinationslogiken har inte ändrats. Kombinationer räknas aldrig mot 500.

Utkastet hör enbart till befintlig PR #57, inte main eller Cloudflare. Ingen status-/historikfil, annan automation eller schema har ändrats. Nästa säkra steg: riktade tester i projektmiljö, kontroller av alla distraktorkombinationer, uttalsprov, därefter integrering endast med verifierat gemensamt lås, färsk main och expected-SHA. PR #56 bevaras. Dörrljudets ersättning är fortsatt öppen.

## Kontrollerade felbilder
I de tolv nya svenska rimuppgifterna används nu uttryckligt valda, välbekanta svarsbilder i stället för indexvalda distraktorer. Till exempel *disk → fisk* med bil/sol, *känna → penna* med sol/hund och *nyckel → cykel* med hus/katt. Varje trio har tre skilda bildsymboler och skiljer rätt svar från två tydligt annorlunda ord. Käll-/bildkontroll utförd för alla tolv par; extra regressionstest är sparat men ännu inte kört i Vitest. Inga nya självständiga grunduppgifter, nya bilder eller ljud. Verklig TTS, barn-, mobil- och iPad-provning återstår. Ingen main-publicering från detta utkast.
