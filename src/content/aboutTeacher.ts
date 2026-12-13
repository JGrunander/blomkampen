import type { ContentLanguage } from './validation';
import type { InfoCopy } from '@/components/GameInfoDialog';
import { aboutGame } from './aboutGame';

const languages: ContentLanguage[] = ['sv','en','sr','de','es','zh-Hans','ja','ko','fr'];
const rows = {
 title: ['Om lärarläget','About teacher mode','О наставничком режиму','Über den Lehrermodus','Acerca del modo docente','关于教师模式','先生モードについて','교사 모드 안내','À propos du mode enseignant'],
 open: ['Öppna lärarläget','Open teacher mode','Отвори наставнички режим','Lehrermodus öffnen','Abrir el modo docente','打开教师模式','先生モードを開く','교사 모드 열기','Ouvrir le mode enseignant'],
 intro: ['Skapa en ordlista med veckans glosor, stavningsord eller begrepp från lektionen. Dela den så att eleverna kan träna på just de orden i Blomkampen.','Prepare a word list so pupils can practise those words in Blomkampen.','Припреми списак речи које ће ученици вежбати у игри Blomkampen.','Bereite eine Wortliste vor, mit der die Kinder in Blomkampen üben können.','Prepara una lista para que el alumnado practique esas palabras en Blomkampen.','准备词语列表，让学生在 Blomkampen 中练习这些词语。','単語リストを作り、その言葉を Blomkampen で練習できます。','단어 목록을 만들어 학생들이 Blomkampen에서 그 단어들을 연습하게 해 주세요.','Préparez une liste pour que les élèves travaillent ces mots dans Blomkampen.'],
 createTitle: ['Skapa en ordlista','Create a word list','Направи списак речи','Eine Wortliste erstellen','Crear una lista','创建词语列表','単語リストを作る','단어 목록 만들기','Créer une liste'],
 create: ['Ge listan ett namn. Välj språk för orden och ledtrådarna. Välj ord ur spelets ordlista eller skriv egna ord och ledtrådar. Kontrollera orden innan du delar.','Name the list and choose the word and clue languages. Select words from the game or enter your own words and clues. Check the words before sharing.','Дај списку назив и изабери језике речи и наговештаја. Изабери речи из игре или унеси своје речи и наговештаје. Провери речи пре дељења.','Gib der Liste einen Namen und wähle die Sprachen für Wörter und Hinweise. Wähle Spielwörter oder gib eigene Wörter und Hinweise ein. Prüfe die Wörter vor dem Teilen.','Pon un nombre a la lista y elige los idiomas de las palabras y las pistas. Selecciona palabras del juego o escribe las tuyas con sus pistas. Revisa las palabras antes de compartir.','为列表命名，选择词语和提示的语言。从游戏中选词，或输入自己的词语和提示。分享前请检查内容。','リストに名前を付け、言葉とヒントの言語を選びます。ゲームの単語を選ぶか、自分で単語とヒントを入力します。共有する前に内容を確認しましょう。','목록 이름과 단어·힌트 언어를 정하세요. 게임의 단어를 고르거나 직접 단어와 힌트를 입력하세요. 공유하기 전에 내용을 확인하세요.','Nommez la liste et choisissez les langues des mots et des indices. Sélectionnez des mots du jeu ou saisissez vos propres mots et indices. Vérifiez le contenu avant de partager.'],
 settingsTitle: ['Anpassa övningen','Adjust the exercise','Прилагоди вежбу','Übung anpassen','Adaptar el ejercicio','调整练习','練習を調整する','연습 설정하기','Adapter l’exercice'],
 settings: ['Välj antal tillåtna felsvar och om eleverna ska få lätta eller svåra ledtrådar. Inställningarna följer med den delade listan. Saknas en svår ledtråd används den lätta.','Choose the number of allowed mistakes and easy or hard clues. These settings travel with the shared list. If a hard clue is missing, the easy clue is used.','Изабери број дозвољених грешака и лаке или тешке наговештаје. Подешавања се преносе са списком. Ако тежак наговештај недостаје, користи се лак.','Wähle die erlaubte Fehlerzahl und einfache oder schwierige Hinweise. Diese Einstellungen werden mitgeteilt. Fehlt ein schwieriger Hinweis, wird der einfache verwendet.','Elige el número de errores permitidos y pistas fáciles o difíciles. La lista compartida incluye estos ajustes. Si falta una pista difícil, se usa la fácil.','选择允许猜错的次数以及简单或较难的提示。这些设置会随列表一起分享。缺少较难提示时，会使用简单提示。','間違いの上限と、やさしいヒントか難しいヒントかを選びます。設定もリストと一緒に共有されます。難しいヒントがない場合は、やさしいヒントを使います。','허용되는 오답 수와 쉬운 힌트 또는 어려운 힌트를 선택하세요. 설정도 목록과 함께 공유돼요. 어려운 힌트가 없으면 쉬운 힌트를 사용해요.','Choisissez le nombre d’erreurs autorisées et des indices faciles ou difficiles. Ces réglages accompagnent la liste partagée. Si un indice difficile manque, l’indice facile est utilisé.'],
 shareTitle: ['Dela med klassen','Share a QR code or link','Подели QR код или везу','Per QR-Code oder Link teilen','Compartir por QR o enlace','通过二维码或链接分享','QRコードやリンクで共有する','QR 코드나 링크로 공유하기','Partager par QR code ou lien'],
 share: ['Visa QR-koden på storbild, ladda ner den eller skriv ut den. Du kan också kopiera elevlänken och lägga den i klassens digitala klassrum. Eleverna öppnar övningen utan elevkonto och kan använda samma länk igen. Om du ändrar listan delar du en ny länk eller QR-kod.','Pupils open the QR code or link and play without a pupil account. The link can be reused. It contains the list as it was when shared. After editing the list, share a new link or QR code.','Ученици отварају QR код или везу и играју без ученичког налога. Веза може поново да се користи. Она садржи списак какав је био при дељењу. После измена подели нову везу или QR код.','Die Kinder öffnen den QR-Code oder Link und spielen ohne Schülerkonto. Der Link ist wiederverwendbar und enthält die Liste zum Zeitpunkt des Teilens. Teile nach Änderungen einen neuen Link oder QR-Code.','El alumnado abre el QR o enlace y juega sin cuenta de estudiante. El enlace puede reutilizarse y contiene la lista tal como estaba al compartirla. Si la modificas, comparte un enlace o QR nuevo.','学生打开二维码或链接即可游戏，无需学生账号。链接可重复使用，其中保存的是分享时的列表。修改列表后，请分享新的链接或二维码。','児童はQRコードやリンクを開き、児童用アカウントなしで遊べます。リンクは繰り返し使えますが、内容は共有した時点のリストです。編集後は新しいリンクやQRコードを共有してください。','학생들은 학생 계정 없이 QR 코드나 링크를 열어 게임을 해요. 링크는 다시 사용할 수 있으며 공유 당시의 목록이 담겨 있어요. 목록을 수정한 뒤에는 새 링크나 QR 코드를 공유하세요.','Les élèves ouvrent le QR code ou le lien et jouent sans compte élève. Le lien est réutilisable et contient la liste au moment du partage. Après modification, partagez un nouveau lien ou QR code.'],
 saveTitle: ['Spara dina listor','Save your lists','Сачувај своје спискове','Listen speichern','Guardar las listas','保存列表','リストを保存する','목록 저장하기','Conserver vos listes'],
 save: ['Listorna sparas i webbläsaren på den här enheten. Använd export och import för säkerhetskopia eller för att flytta listor till en annan enhet. Lärarläget synkar inte listorna automatiskt mellan enheter.','Lists are saved in the browser on this device. Use export and import for a backup or to move lists to another device. Teacher mode does not automatically sync lists between devices.','Спискови се чувају у прегледачу на овом уређају. Користи извоз и увоз за резервну копију или пренос на други уређај. Нема аутоматске синхронизације између уређаја.','Listen werden im Browser auf diesem Gerät gespeichert. Nutze Export und Import zur Sicherung oder Übertragung auf ein anderes Gerät. Listen werden nicht automatisch zwischen Geräten synchronisiert.','Las listas se guardan en el navegador de este dispositivo. Usa exportar e importar para hacer una copia o trasladarlas a otro dispositivo. No se sincronizan automáticamente entre dispositivos.','列表保存在当前设备的浏览器中。可以导出备份，再导入到其他设备。教师模式不会自动在设备之间同步列表。','リストはこの端末のブラウザーに保存されます。エクスポートとインポートでバックアップや別の端末への移動ができます。端末間で自動的には同期されません。','목록은 이 기기의 브라우저에 저장돼요. 내보내기와 가져오기로 백업하거나 다른 기기로 옮길 수 있어요. 기기 간에 자동으로 동기화되지는 않아요.','Les listes sont enregistrées dans le navigateur de cet appareil. Utilisez l’export et l’import pour les sauvegarder ou les transférer. Elles ne sont pas synchronisées automatiquement entre appareils.'],
} satisfies Record<string, string[]>;
const teacherGuideSections: Record<'sv' | 'en', InfoCopy['sections']> = {
  "sv": [
    [
      "Syfte och rekommenderad ålder",
      "Språklekar tränar fonologisk medvetenhet: att uppmärksamma ordens ljud, stavelser och ordgränser innan eller tillsammans med läsinlärningen. Rekommenderad ingång är ungefär 4–8 år, med en vuxen som stöd för yngre barn. Äldre elever och nybörjare i svenska kan också ha nytta av lekarna. Utgå från elevens språkliga färdighet, inte ålder ensam."
    ],
    [
      "Välj en lagom nivå",
      "Börja med ljudigenkänning och välbekanta ord. Gå vidare till rim, ord- och stavelseuppdelning, första och sista ljud samt ljudsyntes när barnet är redo. I Nybörjare ger Lätt första bokstaven; Medel har tomma rutor och tydliga felval; Svår har ett ljud- eller formnära felval. Välj en tillgänglig nivå. Felval i Nybörjare räknas inte mot blomman. Barnet ska få lyckas utan tidspress."
    ],
    [
      "Ljud och rim",
      "Låt barnen först lyssna utan att se en vuxens svar. Exempel för muntlig övning: hundskall – hund; rim hus–mus; första ljudet i sol och säl är /s/; sista ljudet i sol och bil är /l/. I Börjar annorlunda har sol och säl samma första ljud, medan mus börjar annorlunda. Säg ljudet, inte bokstavens namn. Låt barnet motivera sitt val muntligt."
    ],
    [
      "Ord, stavelser och ljudsyntes",
      "Räkna ord i ”Jag ser en hund” (fyra ord). Klappa ba-nan (två stavelser). Sätt ihop sol + ros till solros; ta bort sol från solros så blir ros kvar. Ljuda /s/ /uː/ /l/ och säg sol. Exemplen är för undervisningen, inte en garanti att just dessa exempel slumpas fram i spelet. Låt eleverna använda ångra vid ett extra tryck och jämföra facit efteråt."
    ],
    [
      "Lyssningsminne",
      "Säg tre välbekanta ord, till exempel boll, katt, hus, och fråga vilket som kom först, i mitten eller sist. Börja med korta sekvenser och upprepa vid behov. Öka en svårighet i taget. Skilj minnesbelastning från okända ord."
    ],
    [
      "Ett lektionspass på 10 minuter",
      "Visa en gemensam uppgift i cirka två minuter. Låt eleverna öva i par eller enskilt i fem minuter. Avsluta med tre minuters muntlig reflektion: vilket ljud lyssnade du efter, hur många delar hörde du, vad hjälpte dig? I par turas eleverna om att styra spelet och förklara svaret."
    ],
    [
      "Anpassning och observation",
      "Kontrollera ljudet på enheten före lektionen, använd lugn miljö och ge tid för omlyssning. Om rösten saknas, läs frågan själv utan att visa facit. Vid språkinlärning: förklara okända bildord först och skilj ordförråd från ljudmedvetenhet. Notera vilka färdigheter eleven klarar själv, med stöd eller behöver öva mer. Använd inte spelet som ensamt underlag för diagnostik eller betyg."
    ],
    [
      "Dela och följ upp",
      "Lärarens QR-kod och elevlänk gäller den ordlista som delas. Kontrollera språk, ledtrådar och inställningar på elevens enhet. Dela en ny länk om du ändrar ordlistan. Använd export för säkerhetskopia. För Språklekar väljer eleven en tillgänglig lek och nivå på spelytan. Elevens delade yta visar inte lärarhandledningen."
    ]
  ],
  "en": [
    [
      "Purpose and suggested age",
      "Language Play develops phonological awareness: noticing sounds, syllables and word boundaries before and alongside learning to read. A suggested starting range is about ages 4–8, with adult support for younger children. Older pupils and learners of English may benefit as well. Choose activities according to language skills rather than age alone."
    ],
    [
      "Choose an appropriate level",
      "Begin with familiar sounds and words. Move on to rhymes, word and syllable counting, initial and final sounds, and blending where available. In Beginner, Easy shows the first letter. Other levels may be available later; select a level offered by the game. Incorrect letter choices do not cost petals in Beginner. Allow time to listen and try again."
    ],
    [
      "Sounds and rhymes",
      "Let pupils listen before giving any answer. Examples for spoken classroom practice: a barking sound – dog; cat–hat rhyme; sun and sock start with /s/; cat and hat end with /t/. In a different-first-sound task, sun and sock start alike, while dog starts differently. Say the speech sound, not the letter name. Ask pupils to explain their choices."
    ],
    [
      "Words, syllables and word parts",
      "Count the words in ‘I see a dog’ (four words). Clap ap-ple (two syllables). Put sun + flower together to make sunflower; remove sun from sunflower to leave flower. Blend /s/ /ʌ/ /n/ to make sun. These are classroom examples, not a promise that those exact questions appear in the game. Use undo if a pupil taps once too often, and compare the revealed answer afterwards."
    ],
    [
      "Listening memory",
      "Say three familiar words, for example ball, cat, house. Ask which came first, in the middle or last. Begin with short sequences and repeat if needed. Increase one difficulty at a time; distinguish unfamiliar vocabulary from memory demands."
    ],
    [
      "A ten-minute lesson",
      "Model an activity together for about two minutes. Let pupils practise in pairs or independently for five minutes. Finish with three minutes of oral reflection: which sound did you notice, how many parts did you hear, and what helped? In pairs, alternate between using the controls and explaining the answer."
    ],
    [
      "Adaptation and observation",
      "Check device audio before class. Use a quiet setting and allow replay. If no suitable voice is available, read the prompt aloud without revealing the answer. For language learners, explain unfamiliar picture words first and distinguish vocabulary knowledge from sound awareness. Note whether pupils respond independently, with support or need more practice. Do not use the game as a sole diagnostic or grading tool."
    ],
    [
      "Sharing and follow-up",
      "The teacher QR code and pupil link refer to the word list being shared. Check the languages, clues and settings on the pupil's device. Share a new link after editing the list. Export a backup. For Language Play, pupils choose an available activity and level on the game screen. The pupil's shared view does not display the teacher guide."
    ]
  ]
};
export function teacherInfo(language: ContentLanguage): InfoCopy & { open: string } {
 const index = languages.indexOf(language);
 const t = (key: keyof typeof rows) => rows[key][index] ?? rows[key][languages.indexOf('en')];
 return { title: t('title'), back: (aboutGame[language] ?? aboutGame.en).back, open: t('open'), intro: t('intro'), sections: [
  [t('createTitle'),t('create')], [t('settingsTitle'),t('settings')], [t('shareTitle'),t('share')], [t('saveTitle'),t('save')],
  ...(language === 'sv' || language === 'en' ? teacherGuideSections[language] : []),
 ] };
}
