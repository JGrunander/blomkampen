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
   ['För lärare', 'Öppna lärarläget via blomman till höger om rubriken. Där kan du förbereda ordlistor och dela dem med en länk eller QR-kod. Ordlistorna sparas på den här enheten. En delad lista kan öppnas igen med samma länk.'],
   ['Läs och fortsätt', 'Stäng med knappen nedan eller Escape. Din pågående omgång finns kvar.'],
  ],
 },
 en: { title: 'About Blomkampen', back: 'Back to the game', intro: 'Blomkampen is a word game for practising vocabulary, spelling and languages with clues.', sections: [
  ['How to play', 'Choose a theme or word class. Read the clue and select letters or characters to find the word. Correct guesses fill in the answer. Wrong guesses affect the flower. Continue to the next word when the round ends.'],
  ['Languages and clues', 'Choose the word language and clue language separately. Use the speaker button to listen. Available voices depend on your device.'],
  ['Adjust your practice', 'Word difficulty and clue difficulty are separate settings. Choose one or more categories. Word classes and grammar exercises vary by language.'],
  ['Special categories', 'Babblarna and the fingerspelling alphabet use drag and drop. The sign language section shows Swedish signs even when the text language changes. In Nursery rhymes, find a missing word in a song line.'],
  ['For teachers', 'Open teacher mode using the flower to the right of the title. Prepare word lists and share them with a link or QR code. Word lists are saved on this device. A shared list can be opened again using the same link.'],
  ['Read and continue', 'Close with the button below or Escape. Your current round is preserved.'],
 ]},
 de: { title: 'Über Blomkampen', back: 'Zurück zum Spiel', intro: 'Blomkampen ist ein Wortspiel zum Üben von Wortschatz, Rechtschreibung und Sprachen mithilfe von Hinweisen.', sections: [
  ['So spielst du', 'Wähle ein Thema oder eine Wortart. Lies den Hinweis und wähle Buchstaben oder Zeichen, um das Wort zu finden. Richtige Versuche ergänzen die Antwort. Falsche Versuche verändern die Blume. Nach der Runde geht es mit dem nächsten Wort weiter.'],
  ['Sprachen und Hinweise', 'Wähle die Sprache der Wörter und der Hinweise getrennt. Mit der Lautsprechertaste kannst du zuhören. Die verfügbaren Stimmen hängen von deinem Gerät ab.'],
  ['Übung anpassen', 'Die Schwierigkeit der Wörter und der Hinweise wird getrennt eingestellt. Du kannst eine oder mehrere Kategorien wählen. Wortarten und Grammatikübungen unterscheiden sich je nach Sprache.'],
  ['Besondere Kategorien', 'Babblarna und das Fingeralphabet verwenden Drag-and-drop. Der Gebärdensprachbereich zeigt schwedische Gebärden, auch bei einer anderen Textsprache. Bei Kinderliedern ergänzt du ein fehlendes Wort in einer Liedzeile.'],
  ['Für Lehrkräfte', 'Öffne den Lehrermodus über die Blume rechts neben dem Titel. Dort kannst du Wortlisten vorbereiten und per Link oder QR-Code teilen. Wortlisten werden auf diesem Gerät gespeichert. Derselbe Link öffnet die Liste auch später wieder.'],
  ['Lesen und weiterspielen', 'Schließe sie mit der Taste unten oder Escape. Deine laufende Runde bleibt erhalten.'],
 ]},
 es: { title: 'Acerca de Blomkampen', back: 'Volver al juego', intro: 'Blomkampen es un juego de palabras para practicar vocabulario, ortografía e idiomas con pistas.', sections: [
  ['Cómo jugar', 'Elige un tema o una clase de palabras. Lee la pista y selecciona letras o caracteres para encontrar la palabra. Los aciertos completan la respuesta. Los errores afectan a la flor. Al terminar la ronda, continúa con otra palabra.'],
  ['Idiomas y pistas', 'Elige por separado el idioma de las palabras y el de las pistas. Usa el botón del altavoz para escuchar. Las voces disponibles dependen de tu dispositivo.'],
  ['Adapta la práctica', 'La dificultad de las palabras y la de las pistas se ajustan por separado. Puedes elegir una o varias categorías. Las clases de palabras y los ejercicios gramaticales varían según el idioma.'],
  ['Categorías especiales', 'Babblarna y el alfabeto manual utilizan arrastrar y soltar. La sección de lengua de signos muestra signos suecos aunque cambies el idioma del texto. En Canciones infantiles, completa una palabra que falta en un verso.'],
  ['Para docentes', 'Abre el modo docente con la flor a la derecha del título. Prepara listas de palabras y compártelas mediante un enlace o código QR. Las listas se guardan en este dispositivo. El mismo enlace permite volver a abrir la lista.'],
  ['Lee y continúa', 'Ciérrala con el botón inferior o Escape. Tu ronda actual se conserva.'],
 ]},
 fr: { title: 'À propos de Blomkampen', back: 'Retour au jeu', intro: 'Blomkampen est un jeu de mots pour travailler le vocabulaire, l’orthographe et les langues à l’aide d’indices.', sections: [
  ['Comment jouer', 'Choisis un thème ou une classe grammaticale. Lis l’indice et sélectionne des lettres ou des caractères pour trouver le mot. Les bonnes réponses complètent le mot. Les erreurs modifient la fleur. À la fin de la manche, passe au mot suivant.'],
  ['Langues et indices', 'Choisis séparément la langue des mots et celle des indices. Utilise le bouton du haut-parleur pour écouter. Les voix disponibles dépendent de ton appareil.'],
  ['Adapter les exercices', 'La difficulté des mots et celle des indices se règlent séparément. Tu peux choisir une ou plusieurs catégories. Les classes grammaticales et les exercices varient selon la langue.'],
  ['Catégories particulières', 'Babblarna et l’alphabet manuel utilisent le glisser-déposer. La partie langue des signes montre des signes suédois, même si tu changes la langue du texte. Dans Comptines, retrouve un mot manquant dans un vers.'],
  ['Pour les enseignants', 'Ouvre le mode enseignant avec la fleur à droite du titre. Prépare des listes de mots et partage-les par lien ou code QR. Les listes sont enregistrées sur cet appareil. Le même lien permet de rouvrir la liste.'],
  ['Lire et continuer', 'Ferme-les avec le bouton ci-dessous ou Échap. Ta manche en cours est conservée.'],
 ]},
 sr: { title: 'О игри Blomkampen', back: 'Назад на игру', intro: 'Blomkampen је игра речи за вежбање речника, правописа и језика уз помоћ наговештаја.', sections: [
  ['Како се игра', 'Изабери тему или врсту речи. Прочитај наговештај и бирај слова или знакове да откријеш реч. Тачни покушаји попуњавају одговор. Погрешни покушаји утичу на цвет. Када се круг заврши, пређи на следећу реч.'],
  ['Језици и наговештаји', 'Језик речи и језик наговештаја бираш засебно. Притисни дугме са звучником да слушаш. Доступни гласови зависе од твог уређаја.'],
  ['Прилагоди вежбање', 'Тежина речи и тежина наговештаја подешавају се засебно. Можеш изабрати једну или више категорија. Врсте речи и граматичке вежбе разликују се од језика до језика.'],
  ['Посебне категорије', 'Бабларна и ручна азбука користе превлачење и испуштање. Део са знаковним језиком приказује шведске знакове и када промениш језик текста. У Дечјим песмама пронађи реч која недостаје у стиху.'],
  ['За наставнике', 'Отвори наставнички режим преко цвета десно од наслова. Припреми спискове речи и подели их путем везе или QR кода. Спискови се чувају на овом уређају. Иста веза може поново да отвори списак.'],
  ['Читај и настави', 'Затвори их дугметом испод или тастером Escape. Твој започети круг остаје сачуван.'],
 ]},
 'zh-Hans': { title: '关于 Blomkampen', back: '返回游戏', intro: 'Blomkampen 是一款通过提示练习词汇、拼写和语言的文字游戏。', sections: [
  ['怎么玩', '选择主题或词类。阅读提示，选择字母或文字来找出答案。猜对的部分会显示出来，猜错会影响花朵。一轮结束后，可以继续练习下一个词。'],
  ['语言和提示', '词语语言和提示语言可以分别选择。点击扬声器按钮即可收听。可用的语音取决于你的设备。'],
  ['调整练习', '词语难度和提示难度分别设置。可以选择一个或多个类别。词类和语法练习因语言而异。'],
  ['特别类别', 'Babblarna 和手指字母表使用拖放操作。即使更改文字语言，手语部分仍然展示瑞典手语。在儿歌类别中，找出歌词里缺少的一个词。'],
  ['教师使用', '点击标题右侧的花朵打开教师模式。可以准备词语列表，并通过链接或二维码分享。列表保存在当前设备上。同一个链接可以再次打开列表。'],
  ['阅读后继续', '使用下方按钮或 Escape 键关闭。当前游戏进度会保留。'],
 ]},
 ja: { title: 'Blomkampen について', back: 'ゲームに戻る', intro: 'Blomkampen は、ヒントを使って語彙やつづり、言語を練習する言葉のゲームです。', sections: [
  ['遊び方', 'テーマや品詞を選びます。ヒントを読み、文字を選んで答えを見つけましょう。正しい文字は答えに表示され、間違えると花の状態が変わります。問題が終わったら、次の言葉に進めます。'],
  ['言語とヒント', '言葉の言語とヒントの言語は別々に選べます。音声を聞くにはスピーカーのボタンを押します。使える音声は端末によって異なります。'],
  ['練習の調整', '言葉の難しさとヒントの難しさは別々に設定します。カテゴリーは1つでも複数でも選べます。品詞や文法練習は言語によって異なります。'],
  ['特別なカテゴリー', 'Babblarna と指文字はドラッグ＆ドロップで遊びます。表示言語を変えても、手話の部分はスウェーデンの手話を示します。子どもの歌では、歌詞の中の抜けた言葉を見つけます。'],
  ['先生へ', 'タイトルの右にある花から先生モードを開けます。単語リストを作り、リンクやQRコードで共有できます。リストはこの端末に保存されます。同じリンクでリストをもう一度開けます。'],
  ['読んでから続ける', '下のボタンか Escape キーで閉じられます。途中の問題はそのまま続けられます。'],
 ]},
 nb: { title: 'Om Blomsterkampen', back: 'Tilbake til spillet', intro: 'Blomsterkampen er et ordspill der du trener ord, staving og språk ved hjelp av hint.', sections: [
  ['Slik spiller du', 'Velg et tema eller en ordklasse. Les hintet og velg bokstaver eller tegn for å finne ordet. Riktige gjetninger fyller inn svaret. Feil påvirker blomsten. Når runden er ferdig, kan du gå videre til neste ord.'],
  ['Språk og hint', 'Du kan velge språk for ordet og hintet hver for seg. Bruk høyttalerknappen når du vil lytte. Hvilke stemmer som finnes, avhenger av enheten din.'],
  ['Tilpass treningen', 'Ordenes vanskelighetsgrad og hintenes tydelighet er separate valg. Du kan velge én eller flere kategorier. Ordklasser og grammatikkoppgaver varierer mellom språkene.'],
  ['Særlige kategorier', 'Babblarna og håndalfabetet bruker dra og slipp. Tegnspråkdelen viser svenske tegn selv om du bytter tekstspråk. I barnesanger finner du ett ord som mangler i en sanglinje.'],
  ['For lærere', 'Åpne lærermodus med blomsten til høyre for tittelen. Der kan du lage ordlister og dele dem med lenke eller QR-kode. Ordlistene lagres på denne enheten.'],
  ['Les og fortsett', 'Lukk med knappen nedenfor eller Escape. Runden du holder på med, blir bevart.'],
 ]},
 ko: { title: 'Blomkampen 소개', back: '게임으로 돌아가기', intro: 'Blomkampen은 힌트로 어휘, 철자와 언어를 연습하는 단어 게임이에요.', sections: [
  ['게임 방법', '주제나 품사를 선택해요. 힌트를 읽고 글자를 골라 단어를 찾아요. 맞힌 글자는 정답에 표시되고, 틀리면 꽃의 모습이 바뀌어요. 한 문제가 끝나면 다음 단어로 넘어갈 수 있어요.'],
  ['언어와 힌트', '단어 언어와 힌트 언어는 따로 선택할 수 있어요. 소리를 들으려면 스피커 버튼을 누르세요. 사용할 수 있는 음성은 기기에 따라 달라요.'],
  ['연습 조절', '단어 난이도와 힌트 난이도는 따로 설정해요. 카테고리를 하나 또는 여러 개 선택할 수 있어요. 품사와 문법 연습은 언어마다 달라요.'],
  ['특별한 카테고리', 'Babblarna와 지문자는 끌어다 놓기로 연습해요. 표시 언어를 바꿔도 수어 부분은 스웨덴 수어를 보여 줘요. 동요에서는 노랫말에 빠진 단어를 찾아요.'],
  ['선생님을 위한 안내', '제목 오른쪽의 꽃을 누르면 교사 모드가 열려요. 단어 목록을 준비하고 링크나 QR 코드로 공유할 수 있어요. 목록은 이 기기에 저장돼요. 같은 링크로 목록을 다시 열 수 있어요.'],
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
   return ['Vill du leka med språkljud?', 'Välj Bornholmslek i kategorimenyn. Där kan du lyssna på ord, hitta rim och klappa stavelser.'];
  }
  return [heading, body];
 }),
};

export const aboutBornholmslek: Record<'sv' | 'en', AboutGameCopy> = {
 sv: {
  title: 'Om Bornholmslek',
  back: 'Tillbaka till Bornholmslek',
  intro: 'I Bornholmslek leker du med hur ord låter. Du kan till exempel hitta rim, räkna ord i en mening, klappa stavelser och lyssna efter första eller sista ljudet i ett ord.',
  sections: [
   ['Så leker du', 'Välj en lek i menyn. Tryck på ljudknappen och lyssna. I vissa lekar väljer du en bild. I andra räknar du ord eller stavelser. Tryck på ljudknappen igen om du vill höra en gång till. Tryck på Nästa när du vill gå vidare.'],
   ['Blomkampen nybörjare', 'När nybörjarleken finns i menyn kan du lyssna på en enkel ledtråd och gissa ett ord med tre bokstäver. Välj bland bokstäverna på skärmen. Tryck på Hör om du vill höra ledtråden igen.'],
   ['Lek tillsammans', 'En vuxen och ett barn kan turas om att svara, säga orden högt och klappa stavelserna tillsammans.'],
  ],
 },
 en: {
  title: 'About Bornholmslek',
  back: 'Back to Bornholmslek',
  intro: 'Bornholmslek is about playing with the sounds in words. You can find rhymes, count words in a sentence, clap syllables and listen for the first or last sound in a word.',
  sections: [
   ['How to play', 'Choose an activity from the menu. Press the audio button and listen. In some activities you choose a picture. In others you count words or syllables. Press the audio button to listen again. Press Next to move on.'],
   ['Blomkampen beginner', 'If the beginner activity is available in the menu, listen to a simple clue and guess a three-letter word. Choose from the letters on the screen. Press the clue button to hear it again.'],
   ['Play together', 'A grown-up and a child can take turns answering, saying the words aloud and clapping the syllables together.'],
  ],
 },
};
