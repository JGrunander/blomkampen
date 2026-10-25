# Alla språk använder samma spel — 2026-10-25

Detta ersätter tidigare upplägg med separat helordsläge vid språkbyte.

Flaggval startar automatiskt en ny omgång i den befintliga spelmotorn. Svenska, engelska, serbiska, tyska, spanska, mandarin, japanska och koreanska använder samma gissningar, blomma, hjälp och vinst/förlust. Ett saknat motsvarande begrepp stoppar inte spelet. Filter och svårighetsgrad behålls när det finns innehåll, annars återställs de till ett spelbart val.

Rubriker, kontroller och konkreta/indirekta ledtrådar är språkstyrda. Ledtrådsspråket kan bytas utan att ordet eller gissningarna ändras. Tyska/spanska har egna bokstäver; japanska använder hiragana; mandarin och koreanska har teckenknappar samt inmatning med IME-stöd. Ofärdiga koreanska jamo är inga gissningar.

Varje nytt språk har nu tio publicerade startord: fem lätta och fem svåra. Detta är en fungerande startordlista, inte samma omfattning som de äldre språken. Nya översättningar och ledtrådar är assistentförfattade; separat modersmålsgranskning återstår. Utkast och vanliga ordtecken publiceras inte av denna ändring.

Verifiering: 70 enhetstester, TypeScript och produktionsbygge. Webbläsartester täcker start/vinst i alla språk, språkbyte, ledtrådsbyte/uppläsning, IME, specialbokstäver, svårighetsgrad och mobil/surfplatta. Testmiljön saknar CJK-systemtypsnitt, så teckenformernas visuella utseende behöver också kontrolleras på en enhet med dessa typsnitt.
