# Det automatiska flödet

Samma metod som förut: granskning, ordinarie tester på exakt version och vanlig sammanslagning. Skillnaden är att ingen behöver vänta och trycka på knappen.

1. **ChatGPT** sparar paket på `drafts/…`. De påverkar aldrig spelet.
2. **Claude granskar** på en ny gren från main:
   - Övningar: `node scripts/exercise-intake.cjs --plan /tmp/intag`. Läs hela `granska.txt` som ett barn hör det: rimmar orden, är första eller sista ljudet lika, är orden vanliga och lämpliga? Skriv `underkanda.json` med nummer och skäl, `{}` om allt är bra. Sedan `--apply /tmp/intag --reviewer claude`.
   - Ledtrådar: `node scripts/clue-review.cjs --plan /tmp/ledtradar`, läs, skriv `underkanda.json`, `--apply /tmp/ledtradar --reviewer claude`. Den befintliga mottagaren lägger sedan in dem.
   - Bilder: `node scripts/picture-intake.cjs --plan /tmp/bilder`. Titta på varje bild i `/tmp/bilder/bilder`: rätt motiv, tydlig för ett barn, samma stil som bildbanken, ingen text och inget märke. Skriv `underkanda.json` och `ord.json`, som säger vilket ord bilden hör till: `{"1": {"en": "surfboard"}, "2": {}}`. `{}` betyder att bilden hör till en ljudeffekt med samma namn. Sedan `--apply /tmp/bilder --reviewer claude`. En bild ersätter aldrig en annan.
   - Nya ord: kör `npm run content:build`, sedan `node scripts/word-intake.cjs --plan /tmp/ord`. Läs orden: rätt betydelse, rätt stavning, vanligt ord, ledtrådar som ett barn förstår och som inte avslöjar svaret. Skriv `underkanda.json`, sedan `--apply /tmp/ord --reviewer claude`. Ta inte med de ändrade filerna i `src/content/catalog/` och `src/components/`; de byggs på nytt.
   - Ljudeffekter: bara Joakim godkänner dem, i `docs/content-review/godkanda-ljud.json`. Hämta grenen `audio/spel` i det privata ljudarkivet och kör `node scripts/effect-intake.cjs --list <mapp>`. Ett ljud går in när det har ja, inspelning och bild.
   - Uppläst röst, beställa: läs `azure/ledger.json` på grenen `audio/azure` i det privata ljudarkivet. Månadens utrymme är 1 400 000 tecken (2 900 000 i december 2026) minus månadens siffra. Beställningen tar med både Språklekar och alla ledtrådar i Blomkampen och slutar vid 18 000 inspelningar, eftersom Cloudflare tar emot högst 20 000 filer. Kör `node scripts/voice-intake.cjs --order <utrymme>`. Beställningen går in som ett eget paket och tillverkas sedan av `azure-audio.yml`, som räknar varje tecken och vägrar över taket (högst 300 kr i månaden).
   - Uppläst röst, använda: hämta grenen `audio/azure` på nytt och kör `node scripts/voice-intake.cjs --list <mapp>`. Bara helt färdiga beställningar används.
3. **Lämna in:** grenen heter `innehall-klart/<namn>` och PR:en är inte ett utkast. En rad i `docs/content-review/granskade-paket.json` visar vem som har granskat.
4. **GitHub** kör alla tester. Är allt grönt slår den centrala publiceringen ihop ett paket i taget. Har main flyttats uppdateras paketet och testas om. Rött, konflikt eller annat än innehåll går aldrig in.
5. **Efteråt** kontrolleras det publicerade spelet.

**Ett paket, en sort.** Lägg inte bilder, ord, röst och övningar i samma PR. Då kan ett fel tas tillbaka utan att något annat följer med.

**Går aldrig in automatiskt:** design, spelinställningar, regler, kod, tester och flöden. De testas och gås igenom med Joakim först.

**Pausa ett paket:** gör PR:en till utkast. **Pausa allt:** stäng av `BLOMKAMPEN_CENTRAL_PUBLICATION_ENABLED`.

**Ta tillbaka:** `node scripts/exercise-intake.cjs --undo <paket eller uppgift> --reason "<skäl>"` på en ny `innehall-klart/`-gren. Det borttagna spärras och kommer inte in igen.

Bilder, ord, ljud och röst tas tillbaka genom att deras rader (och bildfilen) tas bort på en ny `innehall-klart/`-gren. En borttagen bildfil kräver en vanlig PR, eftersom flödet aldrig raderar filer.
