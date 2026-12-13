import type { ContentLanguage } from './validation';

type AboutGameCopy = { title: string; back: string; intro: string; sections: [string, string][] };
export const aboutGame: Record<ContentLanguage, AboutGameCopy> = {
 fi: {
  title: "Tietoa Kukkakisasta", back: "Takaisin peliin",
  intro: "Kukkakisa on sanapeli, jossa harjoitellaan sanoja, oikeinkirjoitusta ja kieliä vihjeiden avulla.",
  sections: [
   ["Näin pelaat", "Valitse aihe tai sanaluokka. Lue vihje ja valitse kirjaimia tai merkkejä ratkaistaksesi sanan. Oikeat arvaukset täydentävät vastauksen. Väärät arvaukset vaikuttavat kukkaan. Jatka kierroksen jälkeen seuraavaan sanaan."],
   ["Kielet ja vihjeet", "Sanan ja vihjeen kielen voi valita erikseen. Kuuntele luokka ja vihje kaiutinpainikkeella. Käytettävissä olevat äänet riippuvat laitteesta."],
   ["Mukauta harjoittelua", "Sanan vaikeustaso ja suoran tai epäsuoran vihjeen valinta ovat eri asetuksia. Voit valita yhden tai useamman kategorian. Sanaluokat ja kielioppitehtävät vaihtelevat kielittäin."],
   ["Erityiset tehtävät", "Babblarna- ja sormiaakkostehtävissä voi vetää ja pudottaa kirjaimia. Viittomakieliosiossa näkyy ruotsalaisia viittomia myös silloin, kun tekstin kieli vaihtuu. Lastenlauluissa etsitään laulun riviltä puuttuva sana."],
   ["Opettajalle", "Avaa opettajan tila opettajan valikosta. Voit valmistella sanalistoja ja jakaa ne linkillä tai QR-koodilla. Listat tallentuvat tälle laitteelle. Jaetun listan voi avata uudelleen samalla linkillä."],
   ["Lue ja jatka", "Sulje ohje alla olevalla painikkeella tai Escape-näppäimellä. Keskeneräinen kierros säilyy."],
  ],
 },
 da: {
  title: "Om Blomsterkampen", back: "Tilbage til spillet",
  intro: "Blomsterkampen er et ordspil, hvor du øver ord, stavning og sprog med ledetråde.",
  sections: [
   ["Sådan spiller du", "Vælg et tema eller en ordklasse. Læs ledetråden, og vælg bogstaver eller tegn for at finde ordet. Rigtige gæt udfylder svaret, og forkerte gæt påvirker blomsten. Fortsæt med et nyt ord, når runden er slut."],
   ["Sprog og ledetråde", "Vælg ordets og ledetrådens sprog hver for sig. Højttalerknappen læser kategori og ledetråd højt. Tilgængelige stemmer afhænger af enheden. En dansk stemme er ikke garanteret på alle enheder."],
   ["Tilpas træningen", "Ordets sværhedsgrad og valget mellem en direkte og en indirekte ledetråd er separate indstillinger. Vælg en eller flere kategorier. Ordklasser og grammatikopgaver varierer mellem sprogene. Den danske ordbank er under udbygning, så kun tilgængelige kategorier og niveauer kan vælges."],
   ["Særlige kategorier", "I Babblarna og håndalfabetet kan du trække og slippe bogstaver. Tegnsprogsdelen viser svenske tegn, også når tekstens sprog ændres. I børnesange finder du et manglende ord i en sanglinje."],
   ["For lærere", "Åbn lærertilstanden via lærermenuen. Forbered ordlister, og del dem med et link eller en QR-kode. Lister gemmes på denne enhed. En delt liste kan åbnes igen med det samme link."],
   ["Læs og fortsæt", "Luk med knappen nedenfor eller Escape. Din igangværende runde bevares."],
  ],
 },
 sv: {
  title: 'Om Blomkampen', back: 'Tillbaka till spelet',
  intro: 'Blomkampen är ett ordspel där du tränar ord, stavning och språk med hjälp av ledtrådar.',
  sections: [
   ['Så spelar du', 'Välj ett tema eller en ordklass. Läs ledtråden och välj bokstäver eller tecken för att hitta ordet. Rätt gissningar fyller i svaret. Felgissningar påverkar blomman. När omgången är klar kan du gå vidare till nästa ord.'],
   ['Språk och ledtrådar', 'Du kan välja språk för orden och för ledtrådarna var för sig. Använd högtalarknappen när du vill lyssna. Vilka röster som finns beror på din enhet.'],
   ['Anpassa träningen', 'Ordens svårighetsgrad och ledtrådarnas svårighetsgrad är separata val. Du kan välja en eller flera kategorier. Ordklasser och grammatikövningar varierar mellan språken.'],
   ['Särskilda kategorier', 'Babblarna och handalfabetet har drag och släpp. Teckenspråksdelen visar svenska tecken även när du byter textspråk. I Barnvisor hittar du ett saknat ord i en sångrad.'],
   ['För lärare', 'Öppna lärarläget i spelinställningarna. Där kan du förbereda ordlistor och dela dem med en länk eller QR-kod. Ordlistorna sparas på den här enheten. En delad lista kan öppnas igen med samma länk.'],
   ['Läs och fortsätt', 'Stäng med knappen nedan eller Escape. Din pågående omgång finns kvar.'],
  ],
 },
 en: { title: 'About Blomkampen', back: 'Back to the game', intro: 'Blomkampen is a word game for practising vocabulary, spelling and languages with clues.', sections: [
  ['How to play', 'Choose a theme or word class. Read the clue and select letters or characters to find the word. Correct guesses fill in the answer. Wrong guesses affect the flower. Continue to the next word when the round ends.'],
  ['Languages and clues', 'Choose the word language and clue language separately. Use the speaker button to listen. Available voices depend on your device.'],
  ['Adjust your practice', 'Word difficulty and clue difficulty are separate settings. Choose one or more categories. Word classes and grammar exercises vary by language.'],
  ['Special categories', 'Babblarna and the fingerspelling alphabet use drag and drop. The sign language section shows Swedish signs even when the text language changes. In Nursery rhymes, find a missing word in a song line.'],
  ['For teachers', 'Open teacher mode in game settings. Prepare word lists and share them with a link or QR code. Word lists are saved on this device. A shared list can be opened again using the same link.'],
  ['Read and continue', 'Close with the button below or Escape. Your current round is preserved.'],
 ]},
 de: { title: 'Über Blomkampen', back: 'Zurück zum Spiel', intro: 'Blomkampen ist ein Wortspiel zum Üben von Wortschatz, Rechtschreibung und Sprachen mithilfe von Hinweisen.', sections: [
  ['So spielst du', 'Wähle ein Thema oder eine Wortart. Lies den Hinweis und wähle Buchstaben oder Zeichen, um das Wort zu finden. Richtige Versuche ergänzen die Antwort. Falsche Versuche verändern die Blume. Nach der Runde geht es mit dem nächsten Wort weiter.'],
  ['Sprachen und Hinweise', 'Wähle die Sprache der Wörter und der Hinweise getrennt. Mit der Lautsprechertaste kannst du zuhören. Die verfügbaren Stimmen hängen von deinem Gerät ab.'],
  ['Übung anpassen', 'Die Schwierigkeit der Wörter und der Hinweise wird getrennt eingestellt. Du kannst eine oder mehrere Kategorien wählen. Wortarten und Grammatikübungen unterscheiden sich je nach Sprache.'],
  ['Besondere Kategorien', 'Babblarna und das Fingeralphabet verwenden Drag-and-drop. Der Gebärdensprachbereich zeigt schwedische Gebärden, auch bei einer anderen Textsprache. Bei Kinderliedern ergänzt du ein fehlendes Wort in einer Liedzeile.'],
  ['Für Lehrkräfte', 'Öffne den Lehrermodus in den Spieleinstellungen. Dort kannst du Wortlisten vorbereiten und per Link oder QR-Code teilen. Wortlisten werden auf diesem Gerät gespeichert. Derselbe Link öffnet die Liste auch später wieder.'],
  ['Lesen und weiterspielen', 'Schließe sie mit der Taste unten oder Escape. Deine laufende Runde bleibt erhalten.'],
 ]},
 es: { title: 'Acerca de Blomkampen', back: 'Volver al juego', intro: 'Blomkampen es un juego de palabras para practicar vocabulario, ortografía e idiomas con pistas.', sections: [
  ['Cómo jugar', 'Elige un tema o una clase de palabras. Lee la pista y selecciona letras o caracteres para encontrar la palabra. Los aciertos completan la respuesta. Los errores afectan a la flor. Al terminar la ronda, continúa con otra palabra.'],
  ['Idiomas y pistas', 'Elige por separado el idioma de las palabras y el de las pistas. Usa el botón del altavoz para escuchar. Las voces disponibles dependen de tu dispositivo.'],
  ['Adapta la práctica', 'La dificultad de las palabras y la de las pistas se ajustan por separado. Puedes elegir una o varias categorías. Las clases de palabras y los ejercicios gramaticales varían según el idioma.'],
  ['Categorías especiales', 'Babblarna y el alfabeto manual utilizan arrastrar y soltar. La sección de lengua de signos muestra signos suecos aunque cambies el idioma del texto. En Canciones infantiles, completa una palabra que falta en un verso.'],
  ['Para docentes', 'Abre el modo docente en los ajustes del juego. Prepara listas de palabras y compártelas mediante un enlace o código QR. Las listas se guardan en este dispositivo. El mismo enlace permite volver a abrir la lista.'],
  ['Lee y continúa', 'Ciérrala con el botón inferior o Escape. Tu ronda actual se conserva.'],
 ]},
 fr: { title: 'À propos de Blomkampen', back: 'Retour au jeu', intro: 'Blomkampen est un jeu de mots pour travailler le vocabulaire, l’orthographe et les langues à l’aide d’indices.', sections: [
  ['Comment jouer', 'Choisis un thème ou une classe grammaticale. Lis l’indice et sélectionne des lettres ou des caractères pour trouver le mot. Les bonnes réponses complètent le mot. Les erreurs modifient la fleur. À la fin de la manche, passe au mot suivant.'],
  ['Langues et indices', 'Choisis séparément la langue des mots et celle des indices. Utilise le bouton du haut-parleur pour écouter. Les voix disponibles dépendent de ton appareil.'],
  ['Adapter les exercices', 'La difficulté des mots et celle des indices se règlent séparément. Tu peux choisir une ou plusieurs catégories. Les classes grammaticales et les exercices varient selon la langue.'],
  ['Catégories particulières', 'Babblarna et l’alphabet manuel utilisent le glisser-déposer. La partie langue des signes montre des signes suédois, même si tu changes la langue du texte. Dans Comptines, retrouve un mot manquant dans un vers.'],
  ['Pour les enseignants', 'Ouvre le mode enseignant dans les paramètres du jeu. Prépare des listes de mots et partage-les par lien ou code QR. Les listes sont enregistrées sur cet appareil. Le même lien permet de rouvrir la liste.'],
  ['Lire et continuer', 'Ferme-les avec le bouton ci-dessous ou Échap. Ta manche en cours est conservée.'],
 ]},
 sr: { title: 'О игри Blomkampen', back: 'Назад на игру', intro: 'Blomkampen је игра речи за вежбање речника, правописа и језика уз помоћ наговештаја.', sections: [
  ['Како се игра', 'Изабери тему или врсту речи. Прочитај наговештај и бирај слова или знакове да откријеш реч. Тачни покушаји попуњавају одговор. Погрешни покушаји утичу на цвет. Када се круг заврши, пређи на следећу реч.'],
  ['Језици и наговештаји', 'Језик речи и језик наговештаја бираш засебно. Притисни дугме са звучником да слушаш. Доступни гласови зависе од твог уређаја.'],
  ['Прилагоди вежбање', 'Тежина речи и тежина наговештаја подешавају се засебно. Можеш изабрати једну или више категорија. Врсте речи и граматичке вежбе разликују се од језика до језика.'],
  ['Посебне категорије', 'Бабларна и ручна азбука користе превлачење и испуштање. Део са знаковним језиком приказује шведске знакове и када промениш језик текста. У Дечјим песмама пронађи реч која недостаје у стиху.'],
  ['За наставнике', 'Отвори наставнички режим у подешавањима игре. Припреми спискове речи и подели их путем везе или QR кода. Спискови се чувају на овом уређају. Иста веза може поново да отвори списак.'],
  ['Читај и настави', 'Затвори их дугметом испод или тастером Escape. Твој започети круг остаје сачуван.'],
 ]},
 'zh-Hans': { title: '关于 Blomkampen', back: '返回游戏', intro: 'Blomkampen 是一款通过提示练习词汇、拼写和语言的文字游戏。', sections: [
  ['怎么玩', '选择主题或词类。阅读提示，选择字母或文字来找出答案。猜对的部分会显示出来，猜错会影响花朵。一轮结束后，可以继续练习下一个词。'],
  ['语言和提示', '词语语言和提示语言可以分别选择。点击扬声器按钮即可收听。可用的语音取决于你的设备。'],
  ['调整练习', '词语难度和提示难度分别设置。可以选择一个或多个类别。词类和语法练习因语言而异。'],
  ['特别类别', 'Babblarna 和手指字母表使用拖放操作。即使更改文字语言，手语部分仍然展示瑞典手语。在儿歌类别中，找出歌词里缺少的一个词。'],
  ['教师使用', '在游戏设置中打开教师模式。可以准备词语列表，并通过链接或二维码分享。列表保存在当前设备上。同一个链接可以再次打开列表。'],
  ['阅读后继续', '使用下方按钮或 Escape 键关闭。当前游戏进度会保留。'],
 ]},
 ja: { title: 'Blomkampen について', back: 'ゲームに戻る', intro: 'Blomkampen は、ヒントを使って語彙やつづり、言語を練習する言葉のゲームです。', sections: [
  ['遊び方', 'テーマや品詞を選びます。ヒントを読み、文字を選んで答えを見つけましょう。正しい文字は答えに表示され、間違えると花の状態が変わります。問題が終わったら、次の言葉に進めます。'],
  ['言語とヒント', '言葉の言語とヒントの言語は別々に選べます。音声を聞くにはスピーカーのボタンを押します。使える音声は端末によって異なります。'],
  ['練習の調整', '言葉の難しさとヒントの難しさは別々に設定します。カテゴリーは1つでも複数でも選べます。品詞や文法練習は言語によって異なります。'],
  ['特別なカテゴリー', 'Babblarna と指文字はドラッグ＆ドロップで遊びます。表示言語を変えても、手話の部分はスウェーデンの手話を示します。子どもの歌では、歌詞の中の抜けた言葉を見つけます。'],
  ['先生へ', 'ゲーム設定から先生モードを開けます。単語リストを作り、リンクやQRコードで共有できます。リストはこの端末に保存されます。同じリンクでリストをもう一度開けます。'],
  ['読んでから続ける', '下のボタンか Escape キーで閉じられます。途中の問題はそのまま続けられます。'],
 ]},
 nb: { title: 'Om Blomsterkampen', back: 'Tilbake til spillet', intro: 'Blomsterkampen er et ordspill der du trener ord, staving og språk ved hjelp av hint.', sections: [
  ['Slik spiller du', 'Velg et tema eller en ordklasse. Les hintet og velg bokstaver eller tegn for å finne ordet. Riktige gjetninger fyller inn svaret. Feil påvirker blomsten. Når runden er ferdig, kan du gå videre til neste ord.'],
  ['Språk og hint', 'Du kan velge språk for ordet og hintet hver for seg. Bruk høyttalerknappen når du vil lytte. Hvilke stemmer som finnes, avhenger av enheten din.'],
  ['Tilpass treningen', 'Ordenes vanskelighetsgrad og hintenes tydelighet er separate valg. Du kan velge én eller flere kategorier. Ordklasser og grammatikkoppgaver varierer mellom språkene.'],
  ['Særlige kategorier', 'Babblarna og håndalfabetet bruker dra og slipp. Tegnspråkdelen viser svenske tegn selv om du bytter tekstspråk. I barnesanger finner du ett ord som mangler i en sanglinje.'],
  ['For lærere', 'Åpne lærermodus i spillinnstillingene. Der kan du lage ordlister og dele dem med lenke eller QR-kode. Ordlistene lagres på denne enheten.'],
  ['Les og fortsett', 'Lukk med knappen nedenfor eller Escape. Runden du holder på med, blir bevart.'],
 ]},
 ko: { title: 'Blomkampen 소개', back: '게임으로 돌아가기', intro: 'Blomkampen은 힌트로 어휘, 철자와 언어를 연습하는 단어 게임이에요.', sections: [
  ['게임 방법', '주제나 품사를 선택해요. 힌트를 읽고 글자를 골라 단어를 찾아요. 맞힌 글자는 정답에 표시되고, 틀리면 꽃의 모습이 바뀌어요. 한 문제가 끝나면 다음 단어로 넘어갈 수 있어요.'],
  ['언어와 힌트', '단어 언어와 힌트 언어는 따로 선택할 수 있어요. 소리를 들으려면 스피커 버튼을 누르세요. 사용할 수 있는 음성은 기기에 따라 달라요.'],
  ['연습 조절', '단어 난이도와 힌트 난이도는 따로 설정해요. 카테고리를 하나 또는 여러 개 선택할 수 있어요. 품사와 문법 연습은 언어마다 달라요.'],
  ['특별한 카테고리', 'Babblarna와 지문자는 끌어다 놓기로 연습해요. 표시 언어를 바꿔도 수어 부분은 스웨덴 수어를 보여 줘요. 동요에서는 노랫말에 빠진 단어를 찾아요.'],
  ['선생님을 위한 안내', '게임 설정에서 교사 모드를 선택하면 교사 모드가 열려요. 단어 목록을 준비하고 링크나 QR 코드로 공유할 수 있어요. 목록은 이 기기에 저장돼요. 같은 링크로 목록을 다시 열 수 있어요.'],
  ['읽고 계속하기', '아래 버튼이나 Escape 키로 닫을 수 있어요. 진행 중인 문제는 그대로 유지돼요.'],
 ]},
};

export const aboutSwedishWordGame: AboutGameCopy = {
 ...aboutGame.sv,
 sections: aboutGame.sv.sections.map(([heading, body]) => {
  if (heading === 'Språk och ledtrådar') {
   return [heading, 'Välj språk för orden och ledtrådarna var för sig. Tryck på Hör om du vill få ledtråden uppläst. Vilka röster som finns beror på din enhet.'];
  }
  if (heading === 'Läs och fortsätt') {
   return ['Vill du leka med språkljud?', 'Välj Språklekar i kategorimenyn. Där kan du lyssna på ord, hitta rim och klappa stavelser.'];
  }
  return [heading, body];
 }),
};

export const aboutBornholmslek: Record<string, AboutGameCopy> = {
  "sv": {
    "title": "Om Språklekar",
    "back": "Tillbaka till Språklekar",
    "intro": "Öppna Spelinställningar och välj träning. Lyssna på frågan. Tryck på Hör om du vill höra igen. Välj en bild eller räkna. Nästa tar dig till en ny fråga. Om du behöver hjälp kan du be en vuxen. I räknelekarna kan du få en ledtråd och se antalet och ordens delar när du svarat rätt.",
    "sections": [
      [
        "Träna steg för steg",
        "Gör lekarna i den ordning spelet visar. Fortsätt med Nästa."
      ],
      [
        "Blanda övningar",
        "Du får olika språklekar. Läs frågan och lyssna innan du svarar."
      ],
      [
        "Lyssna på ljud",
        "Lyssna på ljudet. Vilken bild visar det som låter?"
      ],
      [
        "Hitta rim",
        "Lyssna på ordet. Välj bilden vars ord rimmar på det. Tänk på hur orden låter, inte hur de stavas."
      ],
      [
        "Räkna ord",
        "Lyssna på hela meningen. Tryck en gång för varje ord. Tryck på Kolla svaret när du räknat klart."
      ],
      [
        "Klappa stavelser",
        "Säg ordet långsamt och klappa en gång för varje stavelse. Tryck lika många gånger och kolla svaret."
      ],
      [
        "Sätt ihop ord",
        "Lyssna på två ord. Välj bilden som visar vad orden blir tillsammans."
      ],
      [
        "Ta bort en del",
        "Lyssna på hela ordet. Ta bort den del du får höra och välj bilden av det som blir kvar."
      ],
      [
        "Första ljudet",
        "Lyssna på ordets första ljud. Välj bilden vars ord börjar med samma ljud."
      ],
      [
        "Vilket ord börjar annorlunda?",
        "Två bildord börjar med samma ljud. Välj bilden vars ord börjar med ett annat ljud."
      ],
      [
        "Sista ljudet",
        "Lyssna på det sista ljudet i ordet. Välj bilden vars ord slutar med samma ljud."
      ],
      [
        "Ljuda ihop",
        "Lyssna på de enskilda språkljuden. Sätt ihop dem och välj bilden av ordet du hör."
      ],
      [
        "Lyssningsminne",
        "Lyssna på orden och kom ihåg ordningen. Svara på frågan om vilket ord du hörde på en viss plats."
      ],
      [
        "Blomkampen nybörjare",
        "Lyssna på ledtråden. Hitta de tre bokstäverna bland fem val. På Lätt får du första bokstaven. På Medel och Svår börjar rutorna tomma. Du får försöka igen utan att blomman räknar fel."
      ]
    ]
  },
  "en": {
    "title": "About Language Play",
    "back": "Back to Language Play",
    "intro": "Open Game settings and choose your practice. Listen to the question. Press the audio button to listen again. Choose a picture or count. Use Next game to move on. Ask an adult for help if you need it. In counting activities, a hint may be available; after a correct answer, you can see the count and the word or sentence parts.",
    "sections": [
      [
        "Step by step",
        "Follow the activities in the order shown. Use Next to continue."
      ],
      [
        "Mixed practice",
        "Try different language activities. Read the question and listen before answering."
      ],
      [
        "Recognise sounds",
        "Listen to the sound. Choose the picture of what is making it."
      ],
      [
        "Count words",
        "Listen to the whole sentence. Tap once for each spoken word. Choose Check answer when you finish."
      ],
      [
        "Clap syllables",
        "Say the word slowly. Clap once for each syllable, tap the same number of times, then check your answer."
      ],
      [
        "Put words together",
        "Listen to two words. Choose the picture of the word they make together."
      ],
      [
        "Remove a part",
        "Listen to the whole word. Take away the part you hear and choose the picture of what remains."
      ],
      [
        "Last sounds",
        "Listen to the last sound in the word. Choose the picture whose name ends with the same sound."
      ],
      [
        "Listening memory",
        "Listen to the words and remember their order. Answer the question about a word's position."
      ],
      [
        "Find rhymes",
        "Listen to the word. Choose the picture whose name rhymes with it. Listen to the sounds, not the spelling."
      ],
      [
        "First sounds",
        "Listen to the first sound in the word. Choose the picture whose name starts with the same sound."
      ],
      [
        "Find the different first sound",
        "Two picture words start with the same sound. Choose the picture whose name starts with a different sound."
      ],
      [
        "Listen – first",
        "Listen to the words in order. Choose the picture of the word you heard first."
      ],
      [
        "Listen – middle",
        "Listen to the words in order. Choose the picture of the word you heard in the middle."
      ],
      [
        "Listen – last",
        "Listen to the words in order. Choose the picture of the word you heard last."
      ],
      [
        "Blomkampen beginner",
        "Listen to the clue. Find the three letters among five choices. On Easy, the first letter is already shown. Choose an available level. You can try again without losing petals."
      ]
    ]
  },
  "nb": {
    "title": "Om Språklek",
    "back": "Tilbake til Språklek",
    "intro": "Lek med rim, ord, stavelser og første eller siste lyd i ord.",
    "sections": [
      [
        "Slik spiller du",
        "Åpne spillinnstillingene og velg en øvelse. Trykk på lydknappen og lytt. Velg et bilde eller tell ord og stavelser. Trykk Neste."
      ],
      [
        "Hint og fasit",
        "Vis hint hvis du trenger hjelp. Etter riktig svar vises fasiten direkte på bakgrunnen. Telleoppgaver viser også antallet."
      ],
      [
        "Nybegynner",
        "Lytt til et enkelt hint og gjett et ord med tre bokstaver."
      ],
      [
        "Lek sammen",
        "Bytt på å svare og klappe stavelser."
      ]
    ]
  },
  "da": {
    "title": "Om Sprogleg",
    "back": "Tilbage til Sprogleg",
    "intro": "Leg med rim, ord, stavelser og første eller sidste lyd i ord.",
    "sections": [
      [
        "Sådan spiller du",
        "Åbn spilindstillingerne og vælg en øvelse. Tryk på lydknappen og lyt. Vælg et billede eller tæl ord og stavelser. Tryk på Næste."
      ],
      [
        "Ledetråd og facit",
        "Vis en ledetråd, hvis du har brug for hjælp. Efter et rigtigt svar vises facit direkte på baggrunden. Tælleøvelser viser også antallet."
      ],
      [
        "Begynder",
        "Lyt til en enkel ledetråd og gæt et ord med tre bogstaver."
      ],
      [
        "Leg sammen",
        "Skiftes til at svare og klappe stavelser."
      ]
    ]
  },
  "fi": {
    "title": "Tietoa Kielileikistä",
    "back": "Takaisin Kielileikkiin",
    "intro": "Leiki riimeillä, sanoilla, tavuilla sekä sanojen alku- ja loppuäänteillä.",
    "sections": [
      [
        "Näin pelaat",
        "Avaa peliasetukset ja valitse harjoitus. Paina äänipainiketta ja kuuntele. Valitse kuva tai laske sanoja ja tavuja. Jatka seuraavaan."
      ],
      [
        "Vihje ja vastaus",
        "Näytä vihje tarvittaessa. Oikean vastauksen jälkeen ratkaisu näkyy suoraan taustalla. Laskutehtävissä näkyy myös määrä."
      ],
      [
        "Aloittelija",
        "Kuuntele helppo vihje ja arvaa kolmen kirjaimen sana."
      ],
      [
        "Leiki yhdessä",
        "Vastatkaa vuorotellen ja taputtakaa tavuja."
      ]
    ]
  },
  "is": {
    "title": "Um Málleik",
    "back": "Aftur í Málleik",
    "intro": "Leiktu með rím, orð, atkvæði og fyrsta eða síðasta hljóð orða.",
    "sections": [
      [
        "Svona spilarðu",
        "Opnaðu leikstillingar og veldu æfingu. Ýttu á hljóðhnappinn og hlustaðu. Veldu mynd eða teldu orð og atkvæði. Ýttu á Næsta."
      ],
      [
        "Vísbending og svar",
        "Sýndu vísbendingu ef þú þarft hjálp. Rétt svar birtist beint á bakgrunninum. Talningaræfingar sýna einnig fjöldann."
      ],
      [
        "Byrjendur",
        "Hlustaðu á einfalda vísbendingu og giskaðu á þriggja stafa orð."
      ],
      [
        "Leikið saman",
        "Skiptist á að svara og klappa atkvæði."
      ]
    ]
  },
  "de": {
    "title": "Über Sprachspiel",
    "back": "Zurück zum Sprachspiel",
    "intro": "Spiele mit Reimen, Wörtern, Silben und An- oder Endlauten.",
    "sections": [
      [
        "So spielst du",
        "Öffne die Spieleinstellungen und wähle eine Übung. Drücke die Audiotaste und höre zu. Wähle ein Bild oder zähle Wörter und Silben. Drücke Weiter."
      ],
      [
        "Hinweis und Lösung",
        "Zeige bei Bedarf einen Hinweis an. Nach einer richtigen Antwort erscheint die Lösung direkt auf dem Hintergrund. Zählaufgaben zeigen auch die Anzahl."
      ],
      [
        "Anfänger",
        "Höre einen einfachen Hinweis und errate ein Wort mit drei Buchstaben."
      ],
      [
        "Gemeinsam spielen",
        "Antwortet abwechselnd und klatscht Silben."
      ]
    ]
  },
  "fr": {
    "title": "À propos de Jeux de sons",
    "back": "Retour à Jeux de sons",
    "intro": "Joue avec les rimes, les mots, les syllabes et les sons du début ou de la fin des mots.",
    "sections": [
      [
        "Comment jouer",
        "Ouvre les paramètres et choisis une activité. Appuie sur le bouton audio et écoute. Choisis une image ou compte les mots et les syllabes. Appuie sur Suivant."
      ],
      [
        "Indice et solution",
        "Affiche un indice si nécessaire. Après une bonne réponse, la solution apparaît directement sur le fond. Les exercices de comptage affichent aussi le total."
      ],
      [
        "Débutant",
        "Écoute un indice simple et devine un mot de trois lettres."
      ],
      [
        "Jouer ensemble",
        "Répondez à tour de rôle et frappez les syllabes."
      ]
    ]
  },
  "es": {
    "title": "Acerca de Juegos sonoros",
    "back": "Volver a Juegos sonoros",
    "intro": "Juega con rimas, palabras, sílabas y los sonidos iniciales o finales de las palabras.",
    "sections": [
      [
        "Cómo jugar",
        "Abre los ajustes y elige una actividad. Pulsa el botón de audio y escucha. Elige una imagen o cuenta palabras y sílabas. Pulsa Siguiente."
      ],
      [
        "Pista y solución",
        "Muestra una pista si necesitas ayuda. Tras acertar, la solución aparece directamente sobre el fondo. Los ejercicios de conteo muestran también el total."
      ],
      [
        "Principiante",
        "Escucha una pista sencilla y adivina una palabra de tres letras."
      ],
      [
        "Jugar juntos",
        "Turnaos para responder y dar palmadas por cada sílaba."
      ]
    ]
  },
  "it": {
    "title": "Informazioni su Giocasuoni",
    "back": "Torna a Giocasuoni",
    "intro": "Gioca con rime, parole, sillabe e suoni iniziali o finali.",
    "sections": [
      [
        "Come giocare",
        "Apri le impostazioni e scegli un esercizio. Premi il pulsante audio e ascolta. Scegli un'immagine o conta parole e sillabe. Premi Avanti."
      ],
      [
        "Indizio e soluzione",
        "Mostra un indizio se serve. Dopo una risposta corretta, la soluzione appare direttamente sullo sfondo. Gli esercizi di conteggio mostrano anche il totale."
      ],
      [
        "Principiante",
        "Ascolta un semplice indizio e indovina una parola di tre lettere."
      ],
      [
        "Giocare insieme",
        "Rispondete a turno e battete le mani per ogni sillaba."
      ]
    ]
  },
  "sr": {
    "title": "О Језичким играма",
    "back": "Назад на Језичке игре",
    "intro": "Играј се римама, речима, слоговима и првим или последњим гласом речи.",
    "sections": [
      [
        "Како се игра",
        "Отвори подешавања и изабери вежбу. Притисни дугме за звук и слушај. Изабери слику или броји речи и слогове. Притисни Даље."
      ],
      [
        "Помоћ и решење",
        "Прикажи помоћ ако ти треба. После тачног одговора решење се приказује директно на позадини. Вежбе бројања приказују и укупан број."
      ],
      [
        "Почетник",
        "Послушај једноставан траг и погоди реч од три слова."
      ],
      [
        "Играјте заједно",
        "Наизменично одговарајте и пљескајте слогове."
      ]
    ]
  },
  "uk": {
    "title": "Про Мовні ігри",
    "back": "Назад до Мовних ігор",
    "intro": "Грайся з римами, словами, складами та першими або останніми звуками слів.",
    "sections": [
      [
        "Як грати",
        "Відкрий налаштування та обери вправу. Натисни кнопку звуку й слухай. Обери малюнок або порахуй слова й склади. Натисни Далі."
      ],
      [
        "Підказка й відповідь",
        "Покажи підказку за потреби. Після правильної відповіді розв’язок з’явиться прямо на тлі. У вправах на лічбу також показано кількість."
      ],
      [
        "Початківець",
        "Послухай просту підказку й відгадай слово з трьох літер."
      ],
      [
        "Грайте разом",
        "Відповідайте по черзі й плескайте в долоні на кожен склад."
      ]
    ]
  },
  "zh-Hans": {
    "title": "关于语言游戏",
    "back": "返回语言游戏",
    "intro": "练习押韵、词语、音节以及词语开头或结尾的声音。",
    "sections": [
      [
        "怎么玩",
        "打开游戏设置并选择练习。按声音按钮听一听。选择图片或数词语和音节。点击下一题继续。"
      ],
      [
        "提示和答案",
        "需要帮助时查看提示。答对后，答案直接显示在背景上。计数练习还会显示总数。"
      ],
      [
        "初学者",
        "如果菜单中有初学者练习，请听提示并猜词。"
      ],
      [
        "一起玩",
        "轮流回答，拍手数音节。"
      ]
    ]
  },
  "ja": {
    "title": "ことばあそびについて",
    "back": "ことばあそびに戻る",
    "intro": "韻、ことば、音節、ことばの最初や最後の音で遊びます。",
    "sections": [
      [
        "遊び方",
        "ゲーム設定を開いて練習を選びます。音声ボタンを押して聞き、絵を選んだり、ことばや音節を数えたりします。次へ進みます。"
      ],
      [
        "ヒントと答え",
        "必要ならヒントを表示します。正解すると答えが背景に直接表示されます。数える練習では合計も表示されます。"
      ],
      [
        "初心者",
        "初心者向けの練習があれば、簡単なヒントを聞いてことばを当てます。"
      ],
      [
        "一緒に遊ぼう",
        "交代で答え、音節に合わせて手をたたきます。"
      ]
    ]
  },
  "ko": {
    "title": "언어 놀이 소개",
    "back": "언어 놀이로 돌아가기",
    "intro": "운율, 단어, 음절과 단어의 첫소리 또는 끝소리를 연습해요.",
    "sections": [
      [
        "놀이 방법",
        "게임 설정을 열고 활동을 선택하세요. 소리 버튼을 눌러 듣고 그림을 고르거나 단어와 음절을 세세요. 다음을 누르세요."
      ],
      [
        "힌트와 정답",
        "도움이 필요하면 힌트를 보세요. 정답을 맞히면 답이 배경에 바로 표시돼요. 세기 활동에서는 개수도 보여 줘요."
      ],
      [
        "초보자",
        "초보자 활동이 있다면 쉬운 힌트를 듣고 단어를 맞혀 보세요."
      ],
      [
        "함께 놀기",
        "번갈아 답하고 음절에 맞춰 손뼉을 쳐요."
      ]
    ]
  }
};
