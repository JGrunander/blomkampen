# Delning av kategorier och teman

Kategorimenyn har Dela valda kategorier för det markerade urvalet, inklusive flera teman/ordklasser. Enhetens delningsdialog används när den finns; annars visas en kopierbar länk. Urvalet kan delas utan att starta om avsändarens omgång. Gränssnitt och delningsmeddelande finns på nio språk.

Länken innehåller endast meny-ID:n, ordspråk och ledtrådsspråk. Den innehåller inga läraruppgifter, ordlistor, resultat eller elevdata. Mottagaren startar via samma filterhantering som ett vanligt menyval, inklusive reservnivå om kategorin saknar lätta ord. Ogiltiga/borttagna kategorier visar ett fel och en återgång i stället för att starta orelaterade ord. Svårighetsinställningar låses inte som i lärarläget.

Standardmetadata för Open Graph och Twitter beskriver nu ordgissning, stavning, språk, kategorier/teman och lärarglosor. Generell Lovable-bild och @Lovable ersätts av Blomkampens befintliga appikon och eget namn. Sociala robotar får denna gemensamma beskrivning; kategorinamnen finns i delningsmeddelandet och länken, inte i serverspecifik dynamisk metadata.

Kontroller: fyra riktade Vitest-fall för kombinerade urval, språk, specialkategorier, dubbletter och ogiltiga länkar; syntaxkontroll för de ändrade TS/TSX-modulerna. Appens typer kontrolleras i en isolerad befintlig arbetskopia med aktuella berörda beroenden. Fullt produktionsbygge, webbläsartest och sociala plattformars faktiska förhandsvisningar är inte verifierade. Ingen Lovable-publicering.
