# Det automatiska flödet

Samma metod som förut: granskning, ordinarie tester på exakt version och vanlig sammanslagning. Skillnaden är att ingen behöver vänta och trycka på knappen.

1. **ChatGPT** sparar paket på `drafts/…`. De påverkar aldrig spelet.
2. **Claude granskar** på en ny gren från main:
   - Övningar: `node scripts/exercise-intake.cjs --plan /tmp/intag`. Läs hela `granska.txt` som ett barn hör det: rimmar orden, är första eller sista ljudet lika, är orden vanliga och lämpliga? Skriv `underkanda.json` med nummer och skäl, `{}` om allt är bra. Sedan `--apply /tmp/intag --reviewer claude`.
   - Ledtrådar: `node scripts/clue-review.cjs --plan /tmp/ledtradar`, läs, skriv `underkanda.json`, `--apply /tmp/ledtradar --reviewer claude`. Den befintliga mottagaren lägger sedan in dem.
3. **Lämna in:** grenen heter `innehall-klart/<namn>` och PR:en är inte ett utkast. En rad i `docs/content-review/granskade-paket.json` visar vem som har granskat.
4. **GitHub** kör alla tester. Är allt grönt slår den centrala publiceringen ihop ett paket i taget. Har main flyttats uppdateras paketet och testas om. Rött, konflikt eller annat än innehåll går aldrig in.
5. **Efteråt** kontrolleras det publicerade spelet.

**Går aldrig in automatiskt:** design, regler, kod, tester och flöden. Där behövs Joakims ja till exakt version.

**Pausa ett paket:** gör PR:en till utkast. **Pausa allt:** stäng av `BLOMKAMPEN_CENTRAL_PUBLICATION_ENABLED`.

**Ta tillbaka:** `node scripts/exercise-intake.cjs --undo <paket eller uppgift> --reason "<skäl>"` på en ny `innehall-klart/`-gren. Det borttagna spärras och kommer inte in igen.
