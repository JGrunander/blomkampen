# ABC-rader – 2026-10-25

Användarens skärmbild visade svenska ABC-rader som radbröts inom varje redan vald rad (7+3, 7+2, 7+3). Fasta tangentbredder och flex-wrap var orsaken. ABC använder nu flexibla lika breda tangenter och obrutna proportionellt centrerade rader. Svensk ordning och 29 bokstäver bevaras. Kinesiska/koreanska/japanska teckenpalettens rader ryms med grid i samma tillgängliga bredd. Tangentbordslägets språklogik ändras inte.

Kontroller:38 Vitest (nio språk × fyra radantal, ordning/unikhet/tryckbara tecken och svenska E/É-regler), syntaxkontroll av båda komponenterna. Kopierad lokal testmiljö med aktuell komponentkod; ScriptKeyboard mockad då den andra layouten inte ändras. Inte fullappbygge eller faktisk browser-/mobilgeometri. Chromium-installation misslyckades med korrupt nedladdning. Nästa kontroll: svensk ABC vid smal mobil och olika bokstavsstorlekar.
