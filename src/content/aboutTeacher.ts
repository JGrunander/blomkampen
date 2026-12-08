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
const nordicLanguages: readonly ContentLanguage[] = ['fi','nb','da'];
const nordicCopy = {
  "title": [
    "Tietoa opettajan tilasta",
    "Om lærermodus",
    "Om lærertilstanden"
  ],
  "open": [
    "Avaa opettajan tila",
    "Åpne lærermodus",
    "Åbn lærertilstanden"
  ],
  "intro": [
    "Luo sanalista, jotta oppilaat voivat harjoitella juuri näitä sanoja Blomkampenissa.",
    "Lag en ordliste slik at elevene kan øve på akkurat disse ordene i Blomkampen.",
    "Opret en ordliste, så eleverne kan øve netop disse ord i Blomkampen."
  ],
  "createTitle": [
    "Luo sanalista",
    "Opprett en ordliste",
    "Opret en ordliste"
  ],
  "create": [
    "Nimeä lista ja valitse sanojen ja vihjeiden kielet. Valitse pelin sanoja tai kirjoita omat sanat ja vihjeet. Tarkista sanat ennen jakamista.",
    "Gi listen et navn og velg språk for ord og hint. Velg ord fra spillet eller skriv inn egne ord og hint. Kontroller ordene før deling.",
    "Giv listen et navn, og vælg sprog for ord og ledetråde. Vælg ord fra spillet, eller skriv dine egne ord og ledetråde. Kontrollér ordene før deling."
  ],
  "settingsTitle": [
    "Mukauta harjoitusta",
    "Tilpass øvelsen",
    "Tilpas øvelsen"
  ],
  "settings": [
    "Valitse sallittujen virheiden määrä ja helpot tai vaikeat vihjeet. Asetukset välittyvät jaetun listan mukana. Jos vaikea vihje puuttuu, käytetään helppoa vihjettä.",
    "Velg antall tillatte feil og lette eller vanskelige hint. Innstillingene følger den delte listen. Hvis et vanskelig hint mangler, brukes det lette.",
    "Vælg antallet af tilladte fejl og lette eller svære ledetråde. Indstillingerne følger med den delte liste. Hvis en svær ledetråd mangler, bruges den lette."
  ],
  "shareTitle": [
    "Jaa QR-koodi tai linkki",
    "Del en QR-kode eller lenke",
    "Del via QR-kode eller link"
  ],
  "share": [
    "Oppilaat avaavat QR-koodin tai linkin ja pelaavat ilman oppilastiliä. Linkin voi käyttää uudelleen, ja se sisältää listan jakamishetkellä. Jos muokkaat listaa, jaa uusi linkki tai QR-koodi.",
    "Elevene åpner QR-koden eller lenken og spiller uten elevkonto. Lenken kan brukes igjen og inneholder listen slik den var da den ble delt. Del en ny lenke eller QR-kode etter endringer.",
    "Eleverne åbner QR-koden eller linket og spiller uden elevkonto. Linket kan bruges igen og indeholder listen, som den var ved delingen. Del et nyt link eller en ny QR-kode efter ændringer."
  ],
  "saveTitle": [
    "Tallenna listasi",
    "Lagre listene dine",
    "Gem dine lister"
  ],
  "save": [
    "Listat tallennetaan tämän laitteen selaimeen. Vie ja tuo listoja varmuuskopiointia tai toiseen laitteeseen siirtämistä varten. Opettajan tila ei synkronoi listoja automaattisesti laitteiden välillä.",
    "Listene lagres i nettleseren på denne enheten. Eksporter og importer for sikkerhetskopiering eller for å flytte listene til en annen enhet. Lærermodus synkroniserer ikke listene automatisk mellom enheter.",
    "Listerne gemmes i browseren på denne enhed. Brug eksport og import til sikkerhedskopiering eller til at flytte lister til en anden enhed. Lærertilstanden synkroniserer ikke automatisk lister på tværs af enheder."
  ]
} satisfies Record<keyof typeof rows,[string,string,string]>;
export function teacherInfo(language: ContentLanguage): InfoCopy & { open: string } {
 const index = languages.indexOf(language);
 const nordicIndex = nordicLanguages.indexOf(language);
 const t = (key: keyof typeof rows) => nordicIndex >= 0 ? nordicCopy[key][nordicIndex] : rows[key][index];
 return { title: t('title'), back: (aboutGame[language] ?? aboutGame.en).back, open: t('open'), intro: t('intro'), sections: [
  [t('createTitle'),t('create')], [t('settingsTitle'),t('settings')], [t('shareTitle'),t('share')], [t('saveTitle'),t('save')],
 ] };
}
