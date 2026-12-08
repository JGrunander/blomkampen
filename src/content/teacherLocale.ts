import type { ContentLanguage } from "./validation";
const languages: ContentLanguage[] = [
  "sv",
  "en",
  "sr",
  "de",
  "es",
  "zh-Hans",
  "ja",
  "ko",
  "fr",
];
const copy = {
  hintDifficulty: ["Ledtrådarnas svårighetsgrad", "Clue difficulty", "Тежина наговештаја", "Schwierigkeit der Hinweise", "Dificultad de las pistas", "提示难度", "ヒントの難しさ", "힌트 난이도", "Difficulté des indices"],
  easyHints: ["Lätta ledtrådar", "Easy clues", "Лаки наговештаји", "Einfache Hinweise", "Pistas fáciles", "简单提示", "やさしいヒント", "쉬운 힌트", "Indices faciles"],
  hardHints: ["Svåra ledtrådar", "Hard clues", "Тешки наговештаји", "Schwierige Hinweise", "Pistas difíciles", "较难提示", "難しいヒント", "어려운 힌트", "Indices difficiles"],
  hintFallback: ["Valet följer med elevlänken. Om en svår ledtråd saknas används den lätta.", "The choice is shared with pupils. If a hard clue is missing, the easy clue is used.", "Избор се преноси ученицима. Ако тежак наговештај недостаје, користи се лак.", "Die Auswahl wird geteilt. Fehlt ein schwieriger Hinweis, wird der einfache verwendet.", "La elección se comparte. Si falta una pista difícil, se usa la fácil.", "选择会随学生链接保存。缺少较难提示时，使用简单提示。", "選択は児童用リンクに保存されます。難しいヒントがない場合は、やさしいヒントを使います。", "선택은 학생 링크에 저장돼요. 어려운 힌트가 없으면 쉬운 힌트를 사용해요.", "Le choix est partagé avec les élèves. Si un indice difficile manque, l’indice facile est utilisé."],
  wrongGuesses: ["Tillåtna felsvar per ord (1–12)", "Wrong guesses per word (1–12)", "Дозвољене грешке по речи (1–12)", "Erlaubte Fehler pro Wort (1–12)", "Errores permitidos por palabra (1–12)", "每个词允许猜错的次数（1–12）", "単語ごとの間違いの上限（1～12）", "낱말마다 허용되는 오답 수 (1–12)", "Erreurs autorisées par mot (1–12)"],
  title: [
    "Lärarläge",
    "Teacher mode",
    "Режим за наставнике",
    "Lehrermodus",
    "Modo docente",
    "教师模式",
    "先生用モード",
    "교사용 모드",
    "Mode enseignant",
  ],
  intro: [
    "Välj glosor, dela en QR-kod och låt eleverna träna direkt.",
    "Choose words, share a QR code and let pupils practise immediately.",
    "Изабери речи, подели QR код и ученици одмах вежбају.",
    "Wörter auswählen, QR-Code teilen und direkt üben lassen.",
    "Elige palabras, comparte un QR y empieza a practicar.",
    "选择词语，分享二维码，学生即可开始练习。",
    "単語を選び、QRコードを共有すると、すぐに練習できます。",
    "낱말을 고르고 QR 코드를 공유하면 바로 연습해요.",
    "Choisissez des mots, partagez un QR code et lancez la pratique.",
  ],
  ui: [
    "Menyspråk",
    "Menu language",
    "Језик менија",
    "Menüsprache",
    "Idioma del menú",
    "菜单语言",
    "メニューの言語",
    "메뉴 언어",
    "Langue du menu",
  ],
  back: [
    "Tillbaka till huvudspelet",
    "Main game",
    "Главна игра",
    "Zum Hauptspiel",
    "Juego principal",
    "返回主游戏",
    "メインゲームへ",
    "기본 게임으로",
    "Jeu principal",
  ],
  lists: [
    "Mina ordlistor",
    "My word lists",
    "Моји спискови речи",
    "Meine Wortlisten",
    "Mis listas",
    "我的词表",
    "自分の単語リスト",
    "내 낱말 목록",
    "Mes listes",
  ],
  new: [
    "Skapa ordlista",
    "Create a word list",
    "Нови списак речи",
    "Wortliste erstellen",
    "Crear lista",
    "创建词表",
    "リストを作成",
    "목록 만들기",
    "Créer une liste",
  ],
  empty: [
    "Inga ordlistor än.",
    "No word lists yet.",
    "Још нема спискова.",
    "Noch keine Wortlisten.",
    "Todavía no hay listas.",
    "还没有词表。",
    "まだリストがありません。",
    "아직 목록이 없어요.",
    "Aucune liste pour le moment.",
  ],
  local: [
    "Mina ordlistor sparas på den här enheten. Exportera en säkerhetskopia om du vill flytta dem.",
    "My lists are saved on this device. Export a backup to move them.",
    "Спискови се чувају на овом уређају. Извези копију за пренос.",
    "Die Listen bleiben auf diesem Gerät. Zum Übertragen eine Sicherung exportieren.",
    "Las listas se guardan en este dispositivo. Exporta una copia para trasladarlas.",
    "词表保存在此设备上。需要转移时，请导出备份。",
    "リストはこの端末に保存されます。移す場合はバックアップを書き出してください。",
    "목록은 이 기기에 저장돼요. 옮기려면 백업을 내보내세요.",
    "Les listes sont enregistrées sur cet appareil. Exportez une copie pour les transférer.",
  ],
  name: [
    "Ordlistans namn",
    "List name",
    "Назив списка",
    "Name der Liste",
    "Nombre de la lista",
    "词表名称",
    "リスト名",
    "목록 이름",
    "Nom de la liste",
  ],
  wordLang: [
    "Ord på",
    "Words in",
    "Речи на",
    "Wörter auf",
    "Palabras en",
    "词语语言",
    "単語の言語",
    "낱말 언어",
    "Langue des mots",
  ],
  hintLang: [
    "Ledtrådar på",
    "Clues in",
    "Наговештаји на",
    "Hinweise auf",
    "Pistas en",
    "提示语言",
    "ヒントの言語",
    "힌트 언어",
    "Langue des indices",
  ],
  search: [
    "Sök färdiga ord och ledtrådar",
    "Find existing words and clues",
    "Потражи готове речи и наговештаје",
    "Vorhandene Wörter und Hinweise suchen",
    "Buscar palabras y pistas existentes",
    "查找已有词语和提示",
    "既存の単語とヒントを探す",
    "기존 낱말과 힌트 찾기",
    "Chercher des mots et indices existants",
  ],
  choose: [
    "Välj rätt betydelse",
    "Choose the intended meaning",
    "Изабери одговарајуће значење",
    "Passende Bedeutung wählen",
    "Elige el significado correcto",
    "选择正确的含义",
    "意味を選ぶ",
    "알맞은 뜻 고르기",
    "Choisir le bon sens",
  ],
  add: [
    "Lägg till",
    "Add",
    "Додај",
    "Hinzufügen",
    "Añadir",
    "添加",
    "追加",
    "추가",
    "Ajouter",
  ],
  paste: [
    "Klistra in glosor",
    "Paste vocabulary",
    "Налепи речи",
    "Wörter einfügen",
    "Pegar vocabulario",
    "粘贴词语",
    "単語を貼り付ける",
    "낱말 붙여넣기",
    "Coller des mots",
  ],
  format: [
    "Ett ord per rad. Egen ledtråd eller översättning kan stå efter =, semikolon eller tabb.",
    "One word per line. Add your clue or translation after =, a semicolon or a tab.",
    "Једна реч по реду. Наговештај или превод додај после =, тачке и запете или табулатора.",
    "Ein Wort pro Zeile. Eigener Hinweis oder Übersetzung nach =, Semikolon oder Tabulator.",
    "Una palabra por línea. Añade una pista o traducción tras =, punto y coma o tabulación.",
    "每行一个词。在等号、分号或制表符后添加提示或翻译。",
    "1行に1語。＝、セミコロン、タブの後にヒントや訳を入力できます。",
    "한 줄에 낱말 하나를 쓰세요. =, 세미콜론, 탭 뒤에 힌트나 번역을 넣으세요.",
    "Un mot par ligne. Ajoutez un indice ou une traduction après =, un point-virgule ou une tabulation.",
  ],
  import: [
    "Lägg in glosorna",
    "Add pasted words",
    "Додај налепљене речи",
    "Eingefügte Wörter übernehmen",
    "Añadir palabras pegadas",
    "添加粘贴的词语",
    "貼り付けた単語を追加",
    "붙인 낱말 추가",
    "Ajouter les mots collés",
  ],
  word: [
    "Ord",
    "Word",
    "Реч",
    "Wort",
    "Palabra",
    "词语",
    "単語",
    "낱말",
    "Mot",
  ],
  hint: [
    "Ledtråd",
    "Clue",
    "Наговештај",
    "Hinweis",
    "Pista",
    "提示",
    "ヒント",
    "힌트",
    "Indice",
  ],
  reading: [
    "Stavning i spelet (kana)",
    "Spelling in the game (kana)",
    "Писање у игри (кана)",
    "Schreibweise im Spiel (Kana)",
    "Escritura en el juego (kana)",
    "游戏中的拼写（假名）",
    "ゲームで答える表記（かな）",
    "게임에서 입력할 표기 (가나)",
    "Écriture dans le jeu (kana)",
  ],
  words: [
    "Glosor ({n})",
    "Words ({n})",
    "Речи ({n})",
    "Wörter ({n})",
    "Palabras ({n})",
    "词语（{n}）",
    "単語（{n}）",
    "낱말 ({n})",
    "Mots ({n})",
  ],
  edit: [
    "Redigera",
    "Edit",
    "Уреди",
    "Bearbeiten",
    "Editar",
    "编辑",
    "編集",
    "수정",
    "Modifier",
  ],
  duplicate: [
    "Duplicera",
    "Duplicate",
    "Направи копију",
    "Duplizieren",
    "Duplicar",
    "复制词表",
    "複製",
    "복제",
    "Dupliquer",
  ],
  delete: [
    "Ta bort",
    "Delete",
    "Обриши",
    "Löschen",
    "Eliminar",
    "删除",
    "削除",
    "삭제",
    "Supprimer",
  ],
  save: [
    "Spara ordlistan",
    "Save word list",
    "Сачувај списак",
    "Wortliste speichern",
    "Guardar lista",
    "保存词表",
    "リストを保存",
    "목록 저장",
    "Enregistrer la liste",
  ],
  cancel: [
    "Tillbaka till ordlistorna",
    "Back to word lists",
    "Назад на спискове",
    "Zurück zu den Wortlisten",
    "Volver a las listas",
    "返回词表",
    "リスト一覧へ",
    "목록으로 돌아가기",
    "Retour aux listes",
  ],
  qr: [
    "QR för särskild ordlista",
    "QR for this word list",
    "QR за овај списак",
    "QR für diese Wortliste",
    "QR para esta lista",
    "此词表的二维码",
    "このリストのQRコード",
    "이 목록의 QR 코드",
    "QR pour cette liste",
  ],
  share: [
    "Dela ordlistan",
    "Share word list",
    "Подели списак",
    "Wortliste teilen",
    "Compartir lista",
    "分享词表",
    "リストを共有",
    "목록 공유",
    "Partager la liste",
  ],
  copy: [
    "Kopiera elevlänk",
    "Copy pupil link",
    "Копирај линк за ученике",
    "Schülerlink kopieren",
    "Copiar enlace para estudiantes",
    "复制学生链接",
    "児童用リンクをコピー",
    "학생 링크 복사",
    "Copier le lien élève",
  ],
  download: [
    "Ladda ner QR-kod",
    "Download QR code",
    "Преузми QR код",
    "QR-Code herunterladen",
    "Descargar QR",
    "下载二维码",
    "QRコードを保存",
    "QR 코드 다운로드",
    "Télécharger le QR code",
  ],
  print: [
    "Skriv ut",
    "Print",
    "Штампај",
    "Drucken",
    "Imprimir",
    "打印",
    "印刷",
    "인쇄",
    "Imprimer",
  ],
  test: [
    "Testa elevläget",
    "Test pupil view",
    "Испробај приказ за ученика",
    "Schüleransicht testen",
    "Probar vista del estudiante",
    "测试学生视图",
    "児童画面を試す",
    "학생 화면 확인",
    "Tester la vue élève",
  ],
  snapshot: [
    "Länken innehåller denna version av glosorna och fungerar utan lärarens enhet. Dela en ny länk efter ändringar.",
    "The link contains this version of the words and works without the teacher’s device. Share a new link after editing.",
    "Линк садржи ову верзију речи и ради без наставниковог уређаја. После измена подели нови линк.",
    "Der Link enthält diese Version und funktioniert ohne das Gerät der Lehrkraft. Nach Änderungen einen neuen Link teilen.",
    "El enlace contiene esta versión y funciona sin el dispositivo del docente. Comparte uno nuevo tras editar.",
    "链接包含此版本的词语，无需教师设备也能打开。修改后请分享新链接。",
    "リンクにはこの版の単語が含まれ、先生の端末なしで使えます。編集後は新しいリンクを共有してください。",
    "링크에는 이 버전의 낱말이 담겨 있어 교사 기기 없이 열려요. 수정 후 새 링크를 공유하세요.",
    "Le lien contient cette version et fonctionne sans l’appareil de l’enseignant. Partagez un nouveau lien après modification.",
  ],
  anonymous: [
    "Träna direkt utan elevkonto eller resultatregistrering.",
    "Practise directly without pupil accounts or recorded results.",
    "Вежбање без ученичких налога и бележења резултата.",
    "Direkt üben, ohne Schülerkonten oder gespeicherte Ergebnisse.",
    "Practica sin cuentas de estudiante ni registro de resultados.",
    "直接练习，无需学生账户，也不记录成绩。",
    "児童アカウントや成績記録なしで練習できます。",
    "학생 계정이나 결과 기록 없이 바로 연습해요.",
    "Pratiquez sans compte élève ni enregistrement des résultats.",
  ],
  export: [
    "Exportera säkerhetskopia",
    "Export backup",
    "Извези резервну копију",
    "Sicherung exportieren",
    "Exportar copia",
    "导出备份",
    "バックアップを書き出す",
    "백업 내보내기",
    "Exporter une copie",
  ],
  restore: [
    "Importera säkerhetskopia",
    "Import backup",
    "Увези резервну копију",
    "Sicherung importieren",
    "Importar copia",
    "导入备份",
    "バックアップを読み込む",
    "백업 가져오기",
    "Importer une copie",
  ],
  saved: [
    "Ordlistan är sparad.",
    "Word list saved.",
    "Списак је сачуван.",
    "Wortliste gespeichert.",
    "Lista guardada.",
    "词表已保存。",
    "リストを保存しました。",
    "목록을 저장했어요.",
    "Liste enregistrée.",
  ],
  copied: [
    "Elevlänken är kopierad.",
    "Pupil link copied.",
    "Линк је копиран.",
    "Schülerlink kopiert.",
    "Enlace copiado.",
    "学生链接已复制。",
    "リンクをコピーしました。",
    "학생 링크를 복사했어요.",
    "Lien élève copié.",
  ],
  storage: [
    "Det gick inte att spara. Exportera en säkerhetskopia innan du lämnar sidan.",
    "Could not save. Export a backup before leaving.",
    "Чување није успело. Извези копију пре затварања.",
    "Speichern fehlgeschlagen. Vor dem Verlassen eine Sicherung exportieren.",
    "No se pudo guardar. Exporta una copia antes de salir.",
    "无法保存。离开前请导出备份。",
    "保存できませんでした。閉じる前にバックアップを書き出してください。",
    "저장하지 못했어요. 나가기 전에 백업을 내보내세요.",
    "Enregistrement impossible. Exportez une copie avant de quitter.",
  ],
  emptyError: [
    "Lägg till minst en glosa.",
    "Add at least one word.",
    "Додај бар једну реч.",
    "Mindestens ein Wort hinzufügen.",
    "Añade al menos una palabra.",
    "请至少添加一个词语。",
    "単語を1つ以上追加してください。",
    "낱말을 하나 이상 추가하세요.",
    "Ajoutez au moins un mot.",
  ],
  wordError: [
    "Kontrollera stavningen. Använd tecken som går att gissa på det valda språket.",
    "Check spelling. Use characters available in the selected language.",
    "Провери писање. Користи знаке изабраног језика.",
    "Schreibweise prüfen. Zeichen der gewählten Sprache verwenden.",
    "Revisa la escritura. Usa caracteres del idioma elegido.",
    "请检查拼写，使用所选语言可以输入的字符。",
    "表記を確認し、選んだ言語で入力できる文字を使ってください。",
    "표기를 확인하고 선택한 언어로 입력할 수 있는 글자를 쓰세요.",
    "Vérifiez l’écriture et utilisez les caractères de la langue choisie.",
  ],
  hintError: [
    "Lägg till en ledtråd eller välj en färdig betydelse.",
    "Add a clue or choose an existing definition.",
    "Додај наговештај или изабери готово значење.",
    "Hinweis ergänzen oder vorhandene Bedeutung wählen.",
    "Añade una pista o elige una definición existente.",
    "请添加提示，或选择已有含义。",
    "ヒントを入力するか、既存の意味を選んでください。",
    "힌트를 넣거나 기존 뜻을 고르세요.",
    "Ajoutez un indice ou choisissez un sens existant.",
  ],
  readingError: [
    "Fyll i japansk stavning med hiragana eller katakana.",
    "Enter the Japanese answer in hiragana or katakana.",
    "Унеси јапански одговор хираганом или катаканом.",
    "Japanische Antwort in Hiragana oder Katakana eingeben.",
    "Escribe la respuesta japonesa en hiragana o katakana.",
    "请用平假名或片假名填写日语答案。",
    "答えをひらがなかカタカナで入力してください。",
    "일본어 답을 히라가나나 가타카나로 쓰세요.",
    "Saisissez la réponse japonaise en hiragana ou katakana.",
  ],
  tooMany: [
    "Högst 100 glosor per ordlista.",
    "Up to 100 words per list.",
    "Највише 100 речи по списку.",
    "Höchstens 100 Wörter pro Liste.",
    "Máximo 100 palabras por lista.",
    "每个词表最多100个词语。",
    "1つのリストは100語までです。",
    "목록 하나에 최대 100개 낱말이에요.",
    "100 mots maximum par liste.",
  ],
  nameError: [
    "Ge ordlistan ett namn.",
    "Give the list a name.",
    "Дај назив списку.",
    "Der Liste einen Namen geben.",
    "Pon un nombre a la lista.",
    "请为词表命名。",
    "リストに名前を付けてください。",
    "목록 이름을 넣으세요.",
    "Donnez un nom à la liste.",
  ],
  qrError: [
    "QR-koden blir för stor. Korta ordlistan eller dela elevlänken.",
    "The QR code is too large. Shorten the list or share the pupil link.",
    "QR код је превелик. Скрати списак или подели линк.",
    "QR-Code zu groß. Liste kürzen oder den Link teilen.",
    "El QR es demasiado grande. Acorta la lista o comparte el enlace.",
    "二维码过大。请缩短词表或分享学生链接。",
    "QRコードが大きすぎます。リストを短くするかリンクを共有してください。",
    "QR 코드가 너무 커요. 목록을 줄이거나 학생 링크를 공유하세요.",
    "QR code trop volumineux. Raccourcissez la liste ou partagez le lien.",
  ],
  invalid: [
    "Länken fungerar inte. Be läraren om en ny länk.",
    "This link does not work. Ask your teacher for a new one.",
    "Линк не ради. Затражи нови од наставника.",
    "Dieser Link funktioniert nicht. Bitte die Lehrkraft um einen neuen.",
    "El enlace no funciona. Pide uno nuevo al docente.",
    "链接无法打开。请向老师索取新链接。",
    "リンクを開けません。先生に新しいリンクをお願いしてください。",
    "링크가 열리지 않아요. 선생님께 새 링크를 요청하세요.",
    "Ce lien ne fonctionne pas. Demandez-en un nouveau.",
  ],
  loading: [
    "Öppnar glosorna…",
    "Opening words…",
    "Отварање речи…",
    "Wörter werden geöffnet…",
    "Abriendo palabras…",
    "正在打开词语…",
    "単語を開いています…",
    "낱말을 여는 중…",
    "Ouverture des mots…",
  ],
  removeConfirm: [
    "Ta bort denna ordlista?",
    "Delete this word list?",
    "Обрисати овај списак?",
    "Diese Wortliste löschen?",
    "¿Eliminar esta lista?",
    "删除此词表？",
    "このリストを削除しますか？",
    "이 목록을 삭제할까요?",
    "Supprimer cette liste ?",
  ],
  imported: [
    "Glosorna har lagts till. Kontrollera betydelse och ledtrådar.",
    "Words added. Check meanings and clues.",
    "Речи су додате. Провери значења и наговештаје.",
    "Wörter hinzugefügt. Bedeutungen und Hinweise prüfen.",
    "Palabras añadidas. Revisa los significados y las pistas.",
    "词语已添加。请检查含义和提示。",
    "単語を追加しました。意味とヒントを確認してください。",
    "낱말을 추가했어요. 뜻과 힌트를 확인하세요.",
    "Mots ajoutés. Vérifiez les sens et les indices.",
  ],
  copyFailed: [
    "Markera och kopiera länken nedan.",
    "Select and copy the link below.",
    "Означи и копирај линк испод.",
    "Den Link unten markieren und kopieren.",
    "Selecciona y copia el enlace de abajo.",
    "请选中并复制下方链接。",
    "下のリンクを選んでコピーしてください。",
    "아래 링크를 선택해 복사하세요.",
    "Sélectionnez et copiez le lien ci-dessous.",
  ],
  changeLanguage: [
    "Byta ordspråk och tömma den påbörjade ordlistan?",
    "Change word language and clear this draft?",
    "Променити језик и испразнити започети списак?",
    "Wortsprache ändern und diesen Entwurf leeren?",
    "¿Cambiar el idioma y vaciar este borrador?",
    "更改词语语言并清空当前草稿？",
    "単語の言語を変えて下書きを空にしますか？",
    "낱말 언어를 바꾸고 작성 중인 목록을 비울까요?",
    "Changer la langue et vider ce brouillon ?",
  ],
  hintChange: [
    "Byta ledtrådsspråk? Egna ledtrådar behöver fyllas i igen.",
    "Change clue language? Custom clues must be entered again.",
    "Променити језик наговештаја? Своје наговештаје треба поново унети.",
    "Hinweissprache ändern? Eigene Hinweise müssen neu eingegeben werden.",
    "¿Cambiar el idioma de las pistas? Debes volver a escribir las pistas propias.",
    "更改提示语言？自定义提示需要重新填写。",
    "ヒントの言語を変えますか？独自のヒントは再入力が必要です。",
    "힌트 언어를 바꿀까요? 직접 쓴 힌트는 다시 입력해야 해요.",
    "Changer la langue des indices ? Les indices personnels devront être ressaisis.",
  ],
  scan: [
    "Skanna och börja träna",
    "Scan and start practising",
    "Скенирај и почни да вежбаш",
    "Scannen und üben",
    "Escanea y empieza a practicar",
    "扫码开始练习",
    "読み取って練習を始めよう",
    "스캔하고 연습 시작",
    "Scannez pour vous entraîner",
  ],
} as const;
export type TeacherText = keyof typeof copy;
// Finnish, Norwegian Bokmål and Danish, ordered consistently with nordicLanguages.
const nordicLanguages = ['fi','nb','da'] as const;
const nordicCopy = {
  "hintDifficulty": [
    "Vihjeiden vaikeusaste",
    "Hintenes vanskelighetsgrad",
    "Ledetrådenes sværhedsgrad"
  ],
  "easyHints": [
    "Helpot vihjeet",
    "Lette hint",
    "Lette ledetråde"
  ],
  "hardHints": [
    "Vaikeat vihjeet",
    "Vanskelige hint",
    "Svære ledetråde"
  ],
  "hintFallback": [
    "Valinta välittyy oppilaille. Jos vaikea vihje puuttuu, käytetään helppoa vihjettä.",
    "Valget følger elevlenken. Hvis et vanskelig hint mangler, brukes det lette.",
    "Valget følger elevlinket. Hvis en svær ledetråd mangler, bruges den lette."
  ],
  "wrongGuesses": [
    "Sallittuja virheitä sanaa kohti (1–12)",
    "Tillatte feil per ord (1–12)",
    "Tilladte fejl pr. ord (1–12)"
  ],
  "title": [
    "Opettajan tila",
    "Lærermodus",
    "Lærertilstand"
  ],
  "intro": [
    "Valitse sanat, jaa QR-koodi ja anna oppilaiden harjoitella heti.",
    "Velg ord, del en QR-kode og la elevene øve med en gang.",
    "Vælg ord, del en QR-kode, og lad eleverne øve med det samme."
  ],
  "ui": [
    "Valikon kieli",
    "Menyspråk",
    "Menusprog"
  ],
  "back": [
    "Takaisin pääpeliin",
    "Tilbake til hovedspillet",
    "Tilbage til hovedspillet"
  ],
  "lists": [
    "Omat sanalistat",
    "Mine ordlister",
    "Mine ordlister"
  ],
  "new": [
    "Luo sanalista",
    "Opprett ordliste",
    "Opret en ordliste"
  ],
  "empty": [
    "Ei vielä sanalistoja.",
    "Ingen ordlister ennå.",
    "Ingen ordlister endnu."
  ],
  "local": [
    "Listani tallennetaan tälle laitteelle. Siirrä ne viemällä varmuuskopio.",
    "Listene lagres på denne enheten. Eksporter en sikkerhetskopi for å flytte dem.",
    "Listerne gemmes på denne enhed. Eksportér en sikkerhedskopi for at flytte dem."
  ],
  "name": [
    "Listan nimi",
    "Listens navn",
    "Listens navn"
  ],
  "wordLang": [
    "Sanojen kieli",
    "Ord på",
    "Ord på"
  ],
  "hintLang": [
    "Vihjeiden kieli",
    "Hint på",
    "Ledetråde på"
  ],
  "search": [
    "Etsi valmiita sanoja ja vihjeitä",
    "Finn eksisterende ord og hint",
    "Find eksisterende ord og ledetråde"
  ],
  "choose": [
    "Valitse tarkoitettu merkitys",
    "Velg riktig betydning",
    "Vælg den tilsigtede betydning"
  ],
  "add": [
    "Lisää",
    "Legg til",
    "Tilføj"
  ],
  "paste": [
    "Liitä sanasto",
    "Lim inn gloser",
    "Indsæt gloser"
  ],
  "format": [
    "Yksi sana riville. Lisää vihje tai käännös yhtäläisyysmerkin (=), puolipisteen tai sarkaimen jälkeen.",
    "Ett ord per linje. Legg til hint eller oversettelse etter =, semikolon eller tabulator.",
    "Ét ord pr. linje. Tilføj ledetråd eller oversættelse efter =, semikolon eller tabulator."
  ],
  "import": [
    "Lisää liitetyt sanat",
    "Legg til innlimte ord",
    "Tilføj indsatte ord"
  ],
  "word": [
    "Sana",
    "Ord",
    "Ord"
  ],
  "hint": [
    "Vihje",
    "Hint",
    "Ledetråd"
  ],
  "reading": [
    "Pelin kirjoitusasu (kana)",
    "Stavemåte i spillet (kana)",
    "Stavemåde i spillet (kana)"
  ],
  "words": [
    "Sanat ({n})",
    "Ord ({n})",
    "Ord ({n})"
  ],
  "edit": [
    "Muokkaa",
    "Rediger",
    "Rediger"
  ],
  "duplicate": [
    "Kopioi lista",
    "Dupliser",
    "Duplikér"
  ],
  "delete": [
    "Poista",
    "Slett",
    "Slet"
  ],
  "save": [
    "Tallenna sanalista",
    "Lagre ordliste",
    "Gem ordliste"
  ],
  "cancel": [
    "Takaisin sanalistoihin",
    "Tilbake til ordlistene",
    "Tilbage til ordlisterne"
  ],
  "qr": [
    "Tämän sanalistan QR-koodi",
    "QR-kode for denne ordlisten",
    "QR-kode til denne ordliste"
  ],
  "share": [
    "Jaa sanalista",
    "Del ordliste",
    "Del ordliste"
  ],
  "copy": [
    "Kopioi oppilaslinkki",
    "Kopier elevlenke",
    "Kopiér elevlink"
  ],
  "download": [
    "Lataa QR-koodi",
    "Last ned QR-kode",
    "Download QR-kode"
  ],
  "print": [
    "Tulosta",
    "Skriv ut",
    "Udskriv"
  ],
  "test": [
    "Kokeile oppilasnäkymää",
    "Test elevvisning",
    "Test elevvisning"
  ],
  "snapshot": [
    "Linkki sisältää tämän sanaversion ja toimii ilman opettajan laitetta. Jaa muokkauksen jälkeen uusi linkki.",
    "Lenken inneholder denne versjonen av ordene og virker uten lærerens enhet. Del en ny lenke etter redigering.",
    "Linket indeholder denne version af ordene og virker uden lærerens enhed. Del et nyt link efter redigering."
  ],
  "anonymous": [
    "Harjoittele ilman oppilastiliä tai tulosten tallentamista.",
    "Øv direkte uten elevkonto eller registrerte resultater.",
    "Øv direkte uden elevkonto eller registrerede resultater."
  ],
  "export": [
    "Vie varmuuskopio",
    "Eksporter sikkerhetskopi",
    "Eksportér sikkerhedskopi"
  ],
  "restore": [
    "Tuo varmuuskopio",
    "Importer sikkerhetskopi",
    "Importér sikkerhedskopi"
  ],
  "saved": [
    "Sanalista tallennettu.",
    "Ordlisten er lagret.",
    "Ordlisten er gemt."
  ],
  "copied": [
    "Oppilaslinkki kopioitu.",
    "Elevlenken er kopiert.",
    "Elevlinket er kopieret."
  ],
  "storage": [
    "Tallennus epäonnistui. Vie varmuuskopio ennen poistumista.",
    "Kunne ikke lagre. Eksporter en sikkerhetskopi før du går ut.",
    "Kunne ikke gemme. Eksportér en sikkerhedskopi, før du forlader siden."
  ],
  "emptyError": [
    "Lisää vähintään yksi sana.",
    "Legg til minst ett ord.",
    "Tilføj mindst ét ord."
  ],
  "wordError": [
    "Tarkista kirjoitusasu. Käytä valitun kielen merkkejä.",
    "Kontroller stavemåten. Bruk tegn som finnes i det valgte språket.",
    "Kontrollér stavningen. Brug tegn, der findes på det valgte sprog."
  ],
  "hintError": [
    "Lisää vihje tai valitse valmis määritelmä.",
    "Legg til et hint eller velg en eksisterende definisjon.",
    "Tilføj en ledetråd, eller vælg en eksisterende definition."
  ],
  "readingError": [
    "Kirjoita japaninkielinen vastaus hiraganalla tai katakanalla.",
    "Skriv det japanske svaret med hiragana eller katakana.",
    "Skriv det japanske svar med hiragana eller katakana."
  ],
  "tooMany": [
    "Enintään 100 sanaa listassa.",
    "Opptil 100 ord per liste.",
    "Op til 100 ord pr. liste."
  ],
  "nameError": [
    "Anna listalle nimi.",
    "Gi listen et navn.",
    "Giv listen et navn."
  ],
  "qrError": [
    "QR-koodi on liian suuri. Lyhennä listaa tai jaa oppilaslinkki.",
    "QR-koden er for stor. Forkort listen eller del elevlenken.",
    "QR-koden er for stor. Forkort listen, eller del elevlinket."
  ],
  "invalid": [
    "Linkki ei toimi. Pyydä opettajaltasi uusi linkki.",
    "Denne lenken virker ikke. Be læreren om en ny.",
    "Dette link virker ikke. Bed din lærer om et nyt."
  ],
  "loading": [
    "Avataan sanoja…",
    "Åpner ord…",
    "Åbner ord…"
  ],
  "removeConfirm": [
    "Poistetaanko tämä sanalista?",
    "Slette denne ordlisten?",
    "Slet denne ordliste?"
  ],
  "imported": [
    "Sanat lisätty. Tarkista merkitykset ja vihjeet.",
    "Ordene er lagt til. Kontroller betydninger og hint.",
    "Ordene er tilføjet. Kontrollér betydninger og ledetråde."
  ],
  "copyFailed": [
    "Valitse ja kopioi alla oleva linkki.",
    "Marker og kopier lenken nedenfor.",
    "Markér og kopiér linket nedenfor."
  ],
  "changeLanguage": [
    "Vaihdetaanko sanojen kieli ja tyhjennetäänkö luonnos?",
    "Endre ordspråk og tømme dette utkastet?",
    "Skift ordsprog, og tøm dette udkast?"
  ],
  "hintChange": [
    "Vaihdetaanko vihjeiden kieli? Omat vihjeet on kirjoitettava uudelleen.",
    "Endre hintspråk? Egne hint må skrives inn på nytt.",
    "Skift ledetrådssprog? Egne ledetråde skal indtastes igen."
  ],
  "scan": [
    "Skannaa ja aloita harjoittelu",
    "Skann og begynn å øve",
    "Scan og begynd at øve"
  ]
} satisfies Record<TeacherText, [string,string,string]>;
export function teacherText(
  language: ContentLanguage,
  key: TeacherText,
  n?: number,
) {
  const nordicIndex = (nordicLanguages as readonly ContentLanguage[]).indexOf(language);
  const text = nordicIndex >= 0 ? nordicCopy[key][nordicIndex] : copy[key][languages.indexOf(language)];
  return text.replace("{n}", String(n ?? ""));
}

