# Bornholmslek – australisk engelska: sista språkljudet (22 november 2026)
**:46-arbetsström, isolerat utkast. INTE importerat i speladapter, INTE aktiverat, INTE publicerat.**
Bas main: `d5652f566b2a6f861509e0f0b6055c247cbda8fb`. Ny fil: `src/content/soundPlay/en-AU-final-sounds-20261122-1603-draft.json`.

## Nytt pedagogiskt innehåll
- **51 individuellt valda par** (uppläst ledord, korrekt bildord, två olika felbilder), **13 olika sista språkljud**.
- Fördelning per fonem: /t/: 7; /p/: 3; /k/: 4; /g/: 5; /n/: 4; /m/: 3; /s/: 4; /l/: 5; /f/: 3; /d/: 5; /ŋ/: 3; /z/: 3; /θ/: 2.
- Varje post anger exakt finalt fonem för ledordet, svaret och bildalternativen, med motivering och markerad facitposition. Facitpositioner: 17 / 17 / 17.
- Testad mot **96 befintliga engelska sista-ljud-par**. 5 exakta kollisioner uteslöts. Ingen omflyttning räknas som ny grunduppgift.
- Bildtäckning: samtliga tre befintliga bildnycklar per fråga hittas i `src/content/englishSoundPlayPictures.json`, blob `658193b306c0b690234961d9b123e5994ac80183`; inga nya bilder eller ljud.

## Konkret upptäckt, hanteras separat av :46/integrationen
I den befintliga engelska källbanken anger `finalSounds.shell = "ʃ"` och `ending: wash -> shell, finalSound "ʃ"`. Men **shell slutar på /l/**, inte /ʃ/; /ʃ/ är första ljudet. Därför **ingår inte** det planerade paret `tall -> shell` i nya utkastet. Innan main-ändring: individuell verifiering av hela befintliga förekomsten, rätta mappningen till /l/ och byt ut den felaktiga `wash -> shell`-uppgiften mot ett verkligt /ʃ/-slutord med bild och tester. Ingen källbank eller UI har nu ändrats. Ref: `src/content/englishListeningPath.json`.

## Verkligt utförda kontroller denna gång
- 51 nya uppgifter kontrollerades i körbar V8 för unikt cue/answer-par, dubblett mot main, rätt svar, olika slutljud mellan rätt/felval, bildexistens, skilda emojis, fält och explicit `playable:false`.
- Fem negativa mutationer (fel facitindex, saknad bild, fel fonem, otillåten aktivering, dubblett) upptäcktes.
- Testkoden `scripts/qa-en-au-final-sounds-20261122-1603.cjs` är incheckad, men **Node-testfilen kördes inte i komplett projektcheckout**. Ingen Vitest, TypeScript, content-build, Vite-build, en-AU-röst, riktig webbläsare eller fysisk iPad har verifierats.

## Säker återhämtning och integration
1. Cherry-picka endast de tre nya filerna från denna isolerade PR, utan blindmerge av tidigare PR #69/#87/#88/#90. De tidigare utkasten kan innehålla närliggande språkdata men har separata uppgifts-ID:n.
2. Korrigera/uteslut eventuella en-AU-uttal och uppgifter efter individuell **native-en-AU- och verklig TTS-granskning**, särskilt /θ/, /ŋ/ och skillnaden /s/–/z/. Håll alla underkända poster inaktiva.
3. Kör `node --test scripts/qa-en-au-final-sounds-20261122-1603.cjs`, sedan relevanta Vitest-/TS-/innehålls-/produktionsbyggen och mobil/iPad-acceptans i riktig projektmiljö. Aktivera endast verifierade små delbanker via säker adapter.
4. Innan main-integration: verifierad gemensam värd/exklusivt livstidsbundet OS-lås, färsk main och expected-SHA. Fortsätt med andra innehållsblock vid oförändrat hinder. Befintlig GitHub→Cloudflare-publicering; ingen separat deploy.

## Kort blockerarlista till 23 november
- **Actions `startup_failure` (0 jobb):** hindrar GitHub-verifiering; granska repo Actions permissions/billing och GitHub Support vid behov, se [issue #78](https://github.com/JGrunander/blomkampen/issues/78). Ägaren kan behöva ge tillgång.
- **Projektmiljö/OS-lås ej styrkt:** hindrar säker main-integration; kör tester och låsvakt i verklig delad miljö, därefter expected-SHA.
- **Native en-AU TTS / webbläsare / iPad saknas:** hindrar spelbarhetsintyg; boka mänskliga lyssnings- och enhetstester. Ingen extra blockerande miljödiagnos för nya källutkast.
