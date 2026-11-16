# Blomkampen nybörjare – Bornholmslekens slutläge (2026-11-16)

## Användarens prioritet
Denna övning är **först i Bornholmslekens utvecklingskö** och **sist i övningsmenyn**. Ägs av timkörningen xx:46; xx:16 ändras inte.

- Användaren vill känna igen exakt den vanliga Blomkampen-vyn, inte en ny blå Bornholmslek-layout.
- Originalets alfabetiska ABC-tangentbord används med samma tangentpositioner. För ett tre-bokstävers ord syns endast **tre korrekta bokstäver + två felalternativ**, samtliga med identiskt utseende före gissning; alla övriga knappar är tomma/inaktiva. Vanlig Blomkampen-bokstavsgissning avslöjar en bokstav var den än finns i ordet.
- Ord med exakt tre bokstäver/skrivenheter och en individuell **superlätt ledtråd**. **50 egna granskade ord per språk** – inte varianter/omkastningar som räknas som nya. Första ordbank svenska. För kinesiska, japanska och koreanska: lokala tre-enhetslösningar och eget input-gränssnitt; inga konstlade västerländska bokstavskrav.
- Behåll blomman, ordluckor, ljud, lätt hint, fel och Nästa/Nytt ord så nära originalspel som möjligt.
- Sista steget efter andra Bornholmslek-övningar, före vanlig Blomkampen Lätt. Ingen automatisk åldersfråga utan separat beslut.

## Verkligt arbete denna tur
Isolerad GitHub-gren: `feat/bornholmslek-nyborjare-20261116`.
Draft pull request: #50.
Källor på grenen: `src/content/beginnerWords.ts` med 50 svenska tre-bokstavsord med olika tecken och lätt ledtråd per ord; `src/pages/BeginnerSoundPlay.tsx`; original-Keyboard med extra valfri `visibleLetters`-filtrering; mode-val sist i `SoundPlayModePicker`; conditional routing i `HangmanGame`; `src/test/beginnerWords.test.ts`.

Kontrollerade före sparning: 50 unika svenska ord; alla exakt tre olika bokstäver; ingen ledtråd innehåller facit som obruten delsträng; endast fem tillåtna ABC-knappar per fråga enligt källlogiken. Detta är käll- och datakontroll, **INTE** körda Vitest/TS/produktionsbyggen eller enhetstester.

## Öppet – måste göras före produktion
1. Kör på riktig kodbas: riktad Vitest, full TSC, lint och Vite/content build; granska/fixa endast faktiskt nya fel.
2. Provspela och visuellt jämför med original på mobil, iPad stående/liggande och dator; säkerställ fem alfabetiskt placerade tangenter, rätt/fel och ljud/replay.
3. Granska svenska 50 frågor pedagogiskt med lätt TTS och lägg eventuellt automatiskt stöd enligt senaste ljudbeslut.
4. Integrera som **sista steg i 'Öva stegvis'** utan att ändra andra lägen, samt säkra språkbyte/fallback.
5. Utöka med 50 individuellt korrekta nya tre-enhetsord plus ledtrådar PER språk, ett språk åt gången, utan maskinöversättning/kvotutfyllnad. Uppdatera meny endast när respektive bank är genomgången.
6. Inga osäkra skrivningar direkt till main. Säkerställ exklusivt ägarskap och färsk main/expected SHA före integration; inga force pushes och ingen dubbel Cloudflare-deploy. Håll PR #50 som arbetsutkast tills kvalitetssäkrat. Markera test, sparad main, build och verifierad publicering separat.

Övriga Bornholmslek-prioriteringar återupptas efter denna högst prioriterade uppgift.

## Uppföljning i isolerad PR – 2026-11-17
- Nybörjarläget spelar automatiskt upp varje ny ledtråd, med fortsatt Hör-knapp. Ljudavstängning och sena fel från tidigare uppläsningar hanteras separat, men faktisk svensk TTS har ännu inte provlyssnats.
- Ångra senaste gissning återställer ordlucka eller felmarkering utan att återställa hela frågan. Nästa/Nytt ord återställer historiken.
- I Öva stegvis leder Nästa efter sista övningen till Blomkampen nybörjare **endast** på språk som har en faktisk 50-ordsbank; övriga språk behåller sitt tidigare flöde.
- Riktad källgranskning har kontrollerat svenskans 50 uppgifter och de nya kodvägarna. Den gamla onåbara `mode === "listen"`-jämförelsen efter tidig return är borttagen för att avlägsna TS2367-risk.
- Endast draft-gren. Ingen full Vitest, tsc, lint, app-/innehållsbyggning, verklig TTS, webbläsare eller iPad kan ännu anges som godkänd. Samordning med GUI Version 4 och färsk main krävs före merge/publicering.
