export type Difficulty = "easy" | "hard";

export interface WordData {
  word: string;
  hint: string;
  category: string;
  difficulty: Difficulty;
}

export const swedishWords: WordData[] = [
  // 🐾 Djur - Enkla (15 ord)
  { word: "KATT", hint: "Den jamar och spinner", category: "🐾 Djur", difficulty: "easy" },
  { word: "HUND", hint: "Människans bästa vän", category: "🐾 Djur", difficulty: "easy" },
  { word: "HÄST", hint: "Man kan rida på den", category: "🐾 Djur", difficulty: "easy" },
  { word: "FISK", hint: "Den simmar i vattnet", category: "🐾 Djur", difficulty: "easy" },
  { word: "ANKA", hint: "Den säger kvack kvack", category: "🐾 Djur", difficulty: "easy" },
  { word: "KO", hint: "Den säger mu och ger mjölk", category: "🐾 Djur", difficulty: "easy" },
  { word: "GRIS", hint: "Rosa djur som nöffar", category: "🐾 Djur", difficulty: "easy" },
  { word: "FÅR", hint: "Ulligt djur på ängen", category: "🐾 Djur", difficulty: "easy" },
  { word: "HÖNA", hint: "Den lägger ägg", category: "🐾 Djur", difficulty: "easy" },
  { word: "TUPP", hint: "Den väcker oss på morgonen", category: "🐾 Djur", difficulty: "easy" },
  { word: "GET", hint: "Den klättrar och bräker", category: "🐾 Djur", difficulty: "easy" },
  { word: "RÅ", hint: "Litet djur som gillar ost", category: "🐾 Djur", difficulty: "easy" },
  { word: "BI", hint: "Det surrar och gör honung", category: "🐾 Djur", difficulty: "easy" },
  { word: "MASK", hint: "Den kryper i jorden", category: "🐾 Djur", difficulty: "easy" },
  { word: "MYRA", hint: "Liten och stark insekt", category: "🐾 Djur", difficulty: "easy" },

  // 🐾 Djur - Svåra (15 ord)
  { word: "BJÖRN", hint: "Lurvig sovare på vintern", category: "🐾 Djur", difficulty: "hard" },
  { word: "KANIN", hint: "Hoppar med långa öron", category: "🐾 Djur", difficulty: "hard" },
  { word: "UGGLA", hint: "Nattens tysta jägare", category: "🐾 Djur", difficulty: "hard" },
  { word: "TIGER", hint: "Randig jägare från Asien", category: "🐾 Djur", difficulty: "hard" },
  { word: "ÄLGEN", hint: "Majestätisk hornprydd skogsinvånare", category: "🐾 Djur", difficulty: "hard" },
  { word: "RÄVEN", hint: "Listig och röd i pälsen", category: "🐾 Djur", difficulty: "hard" },
  { word: "VARGEN", hint: "Ylar mot månen", category: "🐾 Djur", difficulty: "hard" },
  { word: "ORMEN", hint: "Lång och slingrar sig", category: "🐾 Djur", difficulty: "hard" },
  { word: "GRODAN", hint: "Hoppar och kväker vid dammen", category: "🐾 Djur", difficulty: "hard" },
  { word: "SVANEN", hint: "Elegant vit simmare", category: "🐾 Djur", difficulty: "hard" },
  { word: "ÖRNEN", hint: "Kung av himlen", category: "🐾 Djur", difficulty: "hard" },
  { word: "SÄLEN", hint: "Simmar i kallt vatten", category: "🐾 Djur", difficulty: "hard" },
  { word: "VALEN", hint: "Världens största djur", category: "🐾 Djur", difficulty: "hard" },
  { word: "HAJEN", hint: "Havets fruktade jägare", category: "🐾 Djur", difficulty: "hard" },
  { word: "PINGVIN", hint: "Svartvit fågel som inte flyger", category: "🐾 Djur", difficulty: "hard" },

  // 🎨 Färger - Enkla (10 ord)
  { word: "RÖD", hint: "Färgen på tomtens kläder", category: "🎨 Färger", difficulty: "easy" },
  { word: "BLÅ", hint: "Färgen på himlen", category: "🎨 Färger", difficulty: "easy" },
  { word: "GUL", hint: "Färgen på solen", category: "🎨 Färger", difficulty: "easy" },
  { word: "VIT", hint: "Färgen på snö", category: "🎨 Färger", difficulty: "easy" },
  { word: "GRÖN", hint: "Färgen på gräs", category: "🎨 Färger", difficulty: "easy" },
  { word: "SVART", hint: "Färgen på natten", category: "🎨 Färger", difficulty: "easy" },
  { word: "BRUN", hint: "Färgen på choklad", category: "🎨 Färger", difficulty: "easy" },
  { word: "GRÅTT", hint: "Färgen på moln när det regnar", category: "🎨 Färger", difficulty: "easy" },
  { word: "ROSA", hint: "Ljus röd färg", category: "🎨 Färger", difficulty: "easy" },
  { word: "ORANGE", hint: "Färgen på en apelsin", category: "🎨 Färger", difficulty: "easy" },

  // 🎨 Färger - Svåra (8 ord)
  { word: "LILA", hint: "Kunglig nyans mellan röd och blå", category: "🎨 Färger", difficulty: "hard" },
  { word: "TURKOS", hint: "Blågrön som havet", category: "🎨 Färger", difficulty: "hard" },
  { word: "BEIGE", hint: "Ljus sandfärg", category: "🎨 Färger", difficulty: "hard" },
  { word: "GULD", hint: "Glänsande som en skatt", category: "🎨 Färger", difficulty: "hard" },
  { word: "SILVER", hint: "Blank som en spegel", category: "🎨 Färger", difficulty: "hard" },
  { word: "VIOLETT", hint: "Djup lila som en blomma", category: "🎨 Färger", difficulty: "hard" },
  { word: "KORALL", hint: "Rödrosa som i havet", category: "🎨 Färger", difficulty: "hard" },
  { word: "MAGENTA", hint: "Stark rosa-lila färg", category: "🎨 Färger", difficulty: "hard" },

  // 🍎 Mat - Enkla (15 ord)
  { word: "ÄPPLE", hint: "Rund frukt som växer på träd", category: "🍎 Mat", difficulty: "easy" },
  { word: "BANAN", hint: "Gul och böjd frukt", category: "🍎 Mat", difficulty: "easy" },
  { word: "GLASS", hint: "Kall och söt efterrätt", category: "🍎 Mat", difficulty: "easy" },
  { word: "PIZZA", hint: "Rund med ost och tomat", category: "🍎 Mat", difficulty: "easy" },
  { word: "KORV", hint: "Man äter den med bröd", category: "🍎 Mat", difficulty: "easy" },
  { word: "BRÖD", hint: "Bakat av mjöl", category: "🍎 Mat", difficulty: "easy" },
  { word: "OST", hint: "Görs av mjölk, gult och gott", category: "🍎 Mat", difficulty: "easy" },
  { word: "MJÖLK", hint: "Vit dryck från kon", category: "🍎 Mat", difficulty: "easy" },
  { word: "ÄGG", hint: "Hönan lägger dem", category: "🍎 Mat", difficulty: "easy" },
  { word: "GODIS", hint: "Sött som man äter på lördagar", category: "🍎 Mat", difficulty: "easy" },
  { word: "JUICE", hint: "Dryck gjord av frukt", category: "🍎 Mat", difficulty: "easy" },
  { word: "SOPPA", hint: "Varm mat i en skål", category: "🍎 Mat", difficulty: "easy" },
  { word: "RIS", hint: "Vita små korn från Asien", category: "🍎 Mat", difficulty: "easy" },
  { word: "FISK", hint: "Simmar innan den blir mat", category: "🍎 Mat", difficulty: "easy" },
  { word: "KAKA", hint: "Söt på fika", category: "🍎 Mat", difficulty: "easy" },

  // 🍎 Mat - Svåra (12 ord)
  { word: "MOROT", hint: "Orange grönsak under jorden", category: "🍎 Mat", difficulty: "hard" },
  { word: "POTATIS", hint: "Rund rotfrukt som blir pommes", category: "🍎 Mat", difficulty: "hard" },
  { word: "GURKA", hint: "Lång och grön grönsak", category: "🍎 Mat", difficulty: "hard" },
  { word: "TOMAT", hint: "Röd och rund, egentligen en frukt", category: "🍎 Mat", difficulty: "hard" },
  { word: "BROCCOLI", hint: "Grön grönsak som ser ut som ett träd", category: "🍎 Mat", difficulty: "hard" },
  { word: "SALLAD", hint: "Gröna blad man äter", category: "🍎 Mat", difficulty: "hard" },
  { word: "PANNKAKA", hint: "Platt och rund, äts med sylt", category: "🍎 Mat", difficulty: "hard" },
  { word: "KÖTTBULLAR", hint: "Runda och bruna, klassisk svensk mat", category: "🍎 Mat", difficulty: "hard" },
  { word: "SMÖRGÅS", hint: "Bröd med pålägg", category: "🍎 Mat", difficulty: "hard" },
  { word: "JORDGUBBE", hint: "Röd sommarbär", category: "🍎 Mat", difficulty: "hard" },
  { word: "HALLON", hint: "Litet rött bär i skogen", category: "🍎 Mat", difficulty: "hard" },
  { word: "BLÅBÄR", hint: "Litet mörkblått bär", category: "🍎 Mat", difficulty: "hard" },

  // 🌿 Natur - Enkla (12 ord)
  { word: "SOL", hint: "Den lyser på himlen", category: "🌿 Natur", difficulty: "easy" },
  { word: "MÅNE", hint: "Den syns på natten", category: "🌿 Natur", difficulty: "easy" },
  { word: "TRÄD", hint: "Det har löv och grenar", category: "🌿 Natur", difficulty: "easy" },
  { word: "REGN", hint: "Vatten som faller från himlen", category: "🌿 Natur", difficulty: "easy" },
  { word: "SNÖ", hint: "Vitt och kallt på vintern", category: "🌿 Natur", difficulty: "easy" },
  { word: "VIND", hint: "Den blåser och svalkar", category: "🌿 Natur", difficulty: "easy" },
  { word: "MOLN", hint: "Vita puffar på himlen", category: "🌿 Natur", difficulty: "easy" },
  { word: "GRÄS", hint: "Grönt på marken", category: "🌿 Natur", difficulty: "easy" },
  { word: "SAND", hint: "Finns på stranden", category: "🌿 Natur", difficulty: "easy" },
  { word: "STEN", hint: "Hård och rund på marken", category: "🌿 Natur", difficulty: "easy" },
  { word: "LÖV", hint: "Gröna på sommaren, faller på hösten", category: "🌿 Natur", difficulty: "easy" },
  { word: "IS", hint: "Fruset vatten", category: "🌿 Natur", difficulty: "easy" },

  // 🌿 Natur - Svåra (12 ord)
  { word: "BLOMMA", hint: "Doftande trädgårdsskönhet", category: "🌿 Natur", difficulty: "hard" },
  { word: "SKOGEN", hint: "Många träd tillsammans", category: "🌿 Natur", difficulty: "hard" },
  { word: "SJÖN", hint: "Stilla vatten omgiven av land", category: "🌿 Natur", difficulty: "hard" },
  { word: "HAVET", hint: "Stort salt vatten", category: "🌿 Natur", difficulty: "hard" },
  { word: "BERGET", hint: "Högt och stort av sten", category: "🌿 Natur", difficulty: "hard" },
  { word: "ÄLVEN", hint: "Rinnande vatten genom landskapet", category: "🌿 Natur", difficulty: "hard" },
  { word: "ÄNGEN", hint: "Öppen mark med gräs och blommor", category: "🌿 Natur", difficulty: "hard" },
  { word: "DIMMAN", hint: "Grått moln nära marken", category: "🌿 Natur", difficulty: "hard" },
  { word: "ÅSKAN", hint: "Högt ljud vid storm", category: "🌿 Natur", difficulty: "hard" },
  { word: "BLIXTEN", hint: "Ljus från himlen vid storm", category: "🌿 Natur", difficulty: "hard" },
  { word: "REGNBÅGE", hint: "Färgglad båge efter regn", category: "🌿 Natur", difficulty: "hard" },
  { word: "STJÄRNA", hint: "Lyser på nattens himmel", category: "🌿 Natur", difficulty: "hard" },

  // 🎯 Saker - Enkla (15 ord)
  { word: "BOLL", hint: "Rund sak man kan kasta", category: "🎯 Saker", difficulty: "easy" },
  { word: "BOK", hint: "Den kan man läsa", category: "🎯 Saker", difficulty: "easy" },
  { word: "STOL", hint: "Man sitter på den", category: "🎯 Saker", difficulty: "easy" },
  { word: "SÄNG", hint: "Man sover i den", category: "🎯 Saker", difficulty: "easy" },
  { word: "BORD", hint: "Man äter vid det", category: "🎯 Saker", difficulty: "easy" },
  { word: "DÖRR", hint: "Man öppnar den för att gå in", category: "🎯 Saker", difficulty: "easy" },
  { word: "LAMPA", hint: "Den lyser upp rummet", category: "🎯 Saker", difficulty: "easy" },
  { word: "KLOCKA", hint: "Den visar vad tiden är", category: "🎯 Saker", difficulty: "easy" },
  { word: "SPEGEL", hint: "Man ser sig själv i den", category: "🎯 Saker", difficulty: "easy" },
  { word: "DOCKA", hint: "Leksak som ser ut som en människa", category: "🎯 Saker", difficulty: "easy" },
  { word: "BIL", hint: "Fordon med fyra hjul", category: "🎯 Saker", difficulty: "easy" },
  { word: "CYKEL", hint: "Fordon med två hjul man trampar", category: "🎯 Saker", difficulty: "easy" },
  { word: "BÅTEN", hint: "Den flyter på vattnet", category: "🎯 Saker", difficulty: "easy" },
  { word: "TÅGET", hint: "Åker på räls", category: "🎯 Saker", difficulty: "easy" },
  { word: "LEGO", hint: "Byggklossar i plast", category: "🎯 Saker", difficulty: "easy" },

  // 🎯 Saker - Svåra (12 ord)
  { word: "FLYGPLAN", hint: "Flyger högt i luften", category: "🎯 Saker", difficulty: "hard" },
  { word: "HELIKOPTER", hint: "Flyger med snurrande blad", category: "🎯 Saker", difficulty: "hard" },
  { word: "TELEFON", hint: "Man ringer med den", category: "🎯 Saker", difficulty: "hard" },
  { word: "DATOR", hint: "Skärm man kan skriva på", category: "🎯 Saker", difficulty: "hard" },
  { word: "KAMERA", hint: "Tar foton", category: "🎯 Saker", difficulty: "hard" },
  { word: "PARAPLY", hint: "Skyddar mot regn", category: "🎯 Saker", difficulty: "hard" },
  { word: "RYGGSÄCK", hint: "Väska man bär på ryggen", category: "🎯 Saker", difficulty: "hard" },
  { word: "KIKARE", hint: "Gör saker långt borta större", category: "🎯 Saker", difficulty: "hard" },
  { word: "KOMPASS", hint: "Visar väderstreck", category: "🎯 Saker", difficulty: "hard" },
  { word: "FICKLAMPA", hint: "Lyser i mörkret", category: "🎯 Saker", difficulty: "hard" },
  { word: "KUDDE", hint: "Mjuk att lägga huvudet på", category: "🎯 Saker", difficulty: "hard" },
  { word: "FILT", hint: "Håller dig varm", category: "🎯 Saker", difficulty: "hard" },

  // 👋 Kroppen - Enkla (12 ord)
  { word: "HAND", hint: "Den har fem fingrar", category: "👋 Kroppen", difficulty: "easy" },
  { word: "FOT", hint: "Man går med den", category: "👋 Kroppen", difficulty: "easy" },
  { word: "MUN", hint: "Man äter med den", category: "👋 Kroppen", difficulty: "easy" },
  { word: "ÖGA", hint: "Man ser med dem", category: "👋 Kroppen", difficulty: "easy" },
  { word: "ÖRA", hint: "Man hör med dem", category: "👋 Kroppen", difficulty: "easy" },
  { word: "NÄSA", hint: "Man luktar med den", category: "👋 Kroppen", difficulty: "easy" },
  { word: "HÅR", hint: "Växer på huvudet", category: "👋 Kroppen", difficulty: "easy" },
  { word: "ARM", hint: "Mellan axel och hand", category: "👋 Kroppen", difficulty: "easy" },
  { word: "BEN", hint: "Man står på dem", category: "👋 Kroppen", difficulty: "easy" },
  { word: "MAGE", hint: "Där maten hamnar", category: "👋 Kroppen", difficulty: "easy" },
  { word: "HJÄRTA", hint: "Det slår i bröstet", category: "👋 Kroppen", difficulty: "easy" },
  { word: "TAND", hint: "Man tuggar med dem", category: "👋 Kroppen", difficulty: "easy" },

  // 👋 Kroppen - Svåra (10 ord)
  { word: "TUMME", hint: "Det korta fingret", category: "👋 Kroppen", difficulty: "hard" },
  { word: "ARMBÅGE", hint: "Där armen böjer sig", category: "👋 Kroppen", difficulty: "hard" },
  { word: "KNÄET", hint: "Där benet böjer sig", category: "👋 Kroppen", difficulty: "hard" },
  { word: "AXELN", hint: "Överst på armen", category: "👋 Kroppen", difficulty: "hard" },
  { word: "HÄLEN", hint: "Bak på foten", category: "👋 Kroppen", difficulty: "hard" },
  { word: "PANNAN", hint: "Ovanför ögonen", category: "👋 Kroppen", difficulty: "hard" },
  { word: "HAKAN", hint: "Längst ner i ansiktet", category: "👋 Kroppen", difficulty: "hard" },
  { word: "KINDERNA", hint: "På sidorna av ansiktet", category: "👋 Kroppen", difficulty: "hard" },
  { word: "HALSEN", hint: "Mellan huvud och kropp", category: "👋 Kroppen", difficulty: "hard" },
  { word: "RYGGEN", hint: "Baksidan av kroppen", category: "👋 Kroppen", difficulty: "hard" },

  // 🏠 Hemmet - Enkla (12 ord)
  { word: "HUS", hint: "Man bor i det", category: "🏠 Hemmet", difficulty: "easy" },
  { word: "RUM", hint: "Del av ett hus", category: "🏠 Hemmet", difficulty: "easy" },
  { word: "KÖK", hint: "Där man lagar mat", category: "🏠 Hemmet", difficulty: "easy" },
  { word: "TAK", hint: "Överst på huset", category: "🏠 Hemmet", difficulty: "easy" },
  { word: "GOLV", hint: "Man går på det", category: "🏠 Hemmet", difficulty: "easy" },
  { word: "VÄGG", hint: "Den delar rum", category: "🏠 Hemmet", difficulty: "easy" },
  { word: "FÖNSTER", hint: "Man tittar ut genom det", category: "🏠 Hemmet", difficulty: "easy" },
  { word: "SOFFA", hint: "Mjuk att sitta i", category: "🏠 Hemmet", difficulty: "easy" },
  { word: "MATTA", hint: "Mjuk på golvet", category: "🏠 Hemmet", difficulty: "easy" },
  { word: "TRAPPA", hint: "Man går upp och ner", category: "🏠 Hemmet", difficulty: "easy" },
  { word: "BADKAR", hint: "Man badar i det", category: "🏠 Hemmet", difficulty: "easy" },
  { word: "DUSCH", hint: "Vatten uppifrån när man tvättar sig", category: "🏠 Hemmet", difficulty: "easy" },

  // 🏠 Hemmet - Svåra (10 ord)
  { word: "GARDEROB", hint: "Skåp för kläder", category: "🏠 Hemmet", difficulty: "hard" },
  { word: "BOKHYLLA", hint: "Där böcker står", category: "🏠 Hemmet", difficulty: "hard" },
  { word: "KYLSKÅP", hint: "Håller maten kall", category: "🏠 Hemmet", difficulty: "hard" },
  { word: "DISKBÄNK", hint: "Där man diskar", category: "🏠 Hemmet", difficulty: "hard" },
  { word: "TVÄTTMASKIN", hint: "Tvättar kläder", category: "🏠 Hemmet", difficulty: "hard" },
  { word: "DAMMSUGARE", hint: "Suger upp smuts", category: "🏠 Hemmet", difficulty: "hard" },
  { word: "BALKONG", hint: "Utomhus på huset", category: "🏠 Hemmet", difficulty: "hard" },
  { word: "KÄLLARE", hint: "Under huset", category: "🏠 Hemmet", difficulty: "hard" },
  { word: "VINDEN", hint: "Högst upp under taket", category: "🏠 Hemmet", difficulty: "hard" },
  { word: "SKORSTEN", hint: "Röken går ut genom den", category: "🏠 Hemmet", difficulty: "hard" },

  // 👨‍👩‍👧 Familj - Enkla (10 ord)
  { word: "MAMMA", hint: "Hon tar hand om dig", category: "👨‍👩‍👧 Familj", difficulty: "easy" },
  { word: "PAPPA", hint: "Han tar hand om dig", category: "👨‍👩‍👧 Familj", difficulty: "easy" },
  { word: "BROR", hint: "Pojke i samma familj", category: "👨‍👩‍👧 Familj", difficulty: "easy" },
  { word: "SYSTER", hint: "Flicka i samma familj", category: "👨‍👩‍👧 Familj", difficulty: "easy" },
  { word: "BEBIS", hint: "Liten ny i familjen", category: "👨‍👩‍👧 Familj", difficulty: "easy" },
  { word: "MORFAR", hint: "Mammas pappa", category: "👨‍👩‍👧 Familj", difficulty: "easy" },
  { word: "MORMOR", hint: "Mammas mamma", category: "👨‍👩‍👧 Familj", difficulty: "easy" },
  { word: "FARFAR", hint: "Pappas pappa", category: "👨‍👩‍👧 Familj", difficulty: "easy" },
  { word: "FARMOR", hint: "Pappas mamma", category: "👨‍👩‍👧 Familj", difficulty: "easy" },
  { word: "KUSIN", hint: "Barn till moster eller morbror", category: "👨‍👩‍👧 Familj", difficulty: "easy" },

  // 👨‍👩‍👧 Familj - Svåra (8 ord)
  { word: "MOSTER", hint: "Mammas syster", category: "👨‍👩‍👧 Familj", difficulty: "hard" },
  { word: "MORBROR", hint: "Mammas bror", category: "👨‍👩‍👧 Familj", difficulty: "hard" },
  { word: "FASTER", hint: "Pappas syster", category: "👨‍👩‍👧 Familj", difficulty: "hard" },
  { word: "FARBROR", hint: "Pappas bror", category: "👨‍👩‍👧 Familj", difficulty: "hard" },
  { word: "SYSKON", hint: "Bröder och systrar", category: "👨‍👩‍👧 Familj", difficulty: "hard" },
  { word: "TVILLINGAR", hint: "Två som föddes samtidigt", category: "👨‍👩‍👧 Familj", difficulty: "hard" },
  { word: "BARNBARN", hint: "Ditt barns barn", category: "👨‍👩‍👧 Familj", difficulty: "hard" },
  { word: "SLÄKTING", hint: "Någon i din familj", category: "👨‍👩‍👧 Familj", difficulty: "hard" },

  // 🏫 Skolan - Enkla (12 ord)
  { word: "PENNA", hint: "Man skriver med den", category: "🏫 Skolan", difficulty: "easy" },
  { word: "SUDD", hint: "Tar bort blyerts", category: "🏫 Skolan", difficulty: "easy" },
  { word: "LINJAL", hint: "Ritar raka streck", category: "🏫 Skolan", difficulty: "easy" },
  { word: "SAX", hint: "Klipper papper", category: "🏫 Skolan", difficulty: "easy" },
  { word: "LIM", hint: "Klistrar ihop saker", category: "🏫 Skolan", difficulty: "easy" },
  { word: "PAPPER", hint: "Man skriver på det", category: "🏫 Skolan", difficulty: "easy" },
  { word: "KRITA", hint: "Färgad att rita med", category: "🏫 Skolan", difficulty: "easy" },
  { word: "TAVLA", hint: "Läraren skriver på den", category: "🏫 Skolan", difficulty: "easy" },
  { word: "BÄNK", hint: "Man sitter vid den i skolan", category: "🏫 Skolan", difficulty: "easy" },
  { word: "RAST", hint: "Paus för att leka", category: "🏫 Skolan", difficulty: "easy" },
  { word: "LÄXA", hint: "Arbete hemma från skolan", category: "🏫 Skolan", difficulty: "easy" },
  { word: "LEKTION", hint: "Tid att lära sig", category: "🏫 Skolan", difficulty: "easy" },

  // 🏫 Skolan - Svåra (10 ord)
  { word: "PENNVÄSSARE", hint: "Gör pennan vass", category: "🏫 Skolan", difficulty: "hard" },
  { word: "RYGGSÄCK", hint: "Väska för skolsaker", category: "🏫 Skolan", difficulty: "hard" },
  { word: "BIBLIOTEK", hint: "Rum fullt av böcker", category: "🏫 Skolan", difficulty: "hard" },
  { word: "GYMNASTIK", hint: "Sport i skolan", category: "🏫 Skolan", difficulty: "hard" },
  { word: "KLASSRUM", hint: "Rum där man har lektion", category: "🏫 Skolan", difficulty: "hard" },
  { word: "SKOLGÅRD", hint: "Utomhus vid skolan", category: "🏫 Skolan", difficulty: "hard" },
  { word: "MATSALEN", hint: "Där man äter lunch", category: "🏫 Skolan", difficulty: "hard" },
  { word: "REKTOR", hint: "Chef på skolan", category: "🏫 Skolan", difficulty: "hard" },
  { word: "LÄRARE", hint: "Den som undervisar", category: "🏫 Skolan", difficulty: "hard" },
  { word: "ELEV", hint: "Barn som går i skolan", category: "🏫 Skolan", difficulty: "hard" },
];

export const getRandomWord = (difficulty?: Difficulty): WordData => {
  const filteredWords = difficulty 
    ? swedishWords.filter(w => w.difficulty === difficulty)
    : swedishWords;
  const randomIndex = Math.floor(Math.random() * filteredWords.length);
  return filteredWords[randomIndex];
};
