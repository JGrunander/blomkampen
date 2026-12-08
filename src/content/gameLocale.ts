import type {ContentLanguage} from './validation';
export const gameTitles:Record<ContentLanguage,string>={sv:'BLOMKAMPEN',en:'BLOOMBATTLE',sr:'БЛОМКАМПЕН',de:'BLUMENDUELL',es:'RETO FLORAL','zh-Hans':'花朵挑战',ja:'お花チャレンジ',ko:'꽃 도전',fr:'DUEL FLORAL',fi:'KUKKAKISA',nb:'BLOMSTERKAMPEN',da:'BLOMSTERKAMPEN'};
const rows=`Game settings|Spieleinstellungen|Ajustes del juego|游戏设置|ゲーム設定|게임 설정|Paramètres du jeu
Close|Schließen|Cerrar|关闭|閉じる|닫기|Fermer
Move to the next word level|Wechsle zur nächsten Wortstufe|Pasa al siguiente nivel de palabras|尝试下一个词语难度|言葉の難しさを一段上げる|다음 단어 난이도로 넘어가기|Passe au niveau de mots suivant
Medium|Mittel|Medio|中等|ふつう|보통|Moyen
Turn hints off entirely|Schalte die Hinweise ganz aus|Desactiva todas las pistas|完全关闭提示|ヒントをすべてオフにする|힌트를 완전히 끄기|Désactive tous les indices
Try hints in English|Probiere Hinweise auf Englisch|Prueba las pistas en inglés|试试英语提示|英語のヒントを試す|영어 힌트로 해 보기|Essaie les indices en anglais
Change under Difficulty.|Ändere die Einstellungen unter Schwierigkeit.|Cambia los ajustes en Dificultad.|在“难度”中更改设置。|「難しさ」で設定を変えられるよ。|난이도 설정에서 바꿀 수 있어요.|Modifie les réglages dans Difficulté.
Keep playing|Weiterspielen|Seguir jugando|继续游戏|ゲームを続ける|계속하기|Continuer à jouer
Change game size|Spielgröße ändern|Cambiar tamaño del juego|调整游戏大小|ゲームの大きさ|게임 크기 변경|Modifier la taille du jeu
Do not show this text again|Diesen Text nicht mehr zeigen|No volver a mostrar este texto|不再显示此提示|この説明を次回から表示しない|이 안내 다시 보지 않기|Ne plus afficher ce texte
Unmute|Ton einschalten|Activar sonido|开启声音|音をオンにする|소리 켜기|Activer le son
Mute|Ton ausschalten|Silenciar|关闭声音|音をオフにする|소리 끄기|Couper le son
SOUND ON|TON AN|SONIDO ACTIVADO|声音开启|サウンド オン|소리 켜짐|SON ACTIVÉ
SOUND OFF|TON AUS|SONIDO DESACTIVADO|声音关闭|サウンド オフ|소리 꺼짐|SON COUPÉ
Exit fullscreen|Vollbild beenden|Salir de pantalla completa|退出全屏|全画面を終了|전체 화면 종료|Quitter le plein écran
Fullscreen|Vollbild|Pantalla completa|全屏|全画面|전체 화면|Plein écran
Leave fullscreen?|Vollbild verlassen?|¿Salir de pantalla completa?|退出全屏？|全画面表示を終了しますか？|전체 화면을 종료할까요?|Quitter le plein écran ?
Are you sure you want to leave fullscreen?|Möchtest du den Vollbildmodus wirklich verlassen?|¿Seguro que quieres salir del modo de pantalla completa?|确定要退出全屏模式吗？|全画面表示を終了してもよいですか？|전체 화면 모드를 종료하시겠습니까?|Voulez-vous vraiment quitter le mode plein écran ?
Yes|Ja|Sí|是|はい|예|Oui
No|Nein|No|否|いいえ|아니요|Non
Page|Seite|Página|页面|画面|화면|Page
Rows|Reihen|Filas|行数|行数|줄 수|Rangées
Letters|Zeichen|Letras|字符|文字|글자|Lettres
New|Neu|Nuevo|换一个|次へ|다음|Nouveau
Hide|Ausblenden|Ocultar|隐藏|隠す|숨기기|Masquer
Show flag|Flagge zeigen|Mostrar bandera|显示国旗|旗を表示|국기 보기|Afficher le drapeau
Show map|Karte zeigen|Mostrar mapa|显示地图|地図を表示|지도 보기|Afficher la carte
Choose a mode:|Modus wählen:|Elige un modo:|选择模式：|モードを選ぼう：|방식을 골라요:|Choisis un mode :
Flags|Flaggen|Banderas|国旗|旗|국기|Drapeaux
Maps|Karten|Mapas|地图|地図|지도|Cartes
Keyboard|Tastatur|Teclado|键盘|キーボード|키보드|Clavier
Drag & Drop|Ziehen und ablegen|Arrastrar y soltar|拖放|ドラッグ＆ドロップ|끌어 놓기|Glisser-déposer
Wrong|Fehler|Errores|错误|まちがい|틀린 횟수|Erreurs
Teacher mode|Lehrermodus|Modo docente|教师模式|先生用|교사용|Mode enseignant
3 in a row!|3 in Folge!|¡3 seguidas!|连续答对3次！|3回連続正解！|3번 연속 정답!|3 réussites de suite !
Want more challenge? Try:|Mehr Herausforderung? Probiere:|¿Quieres un reto mayor? Prueba:|想增加挑战？试试：|もっと挑戦したい？|더 도전해 볼까요?|Envie d'un plus grand défi ? Essaie :
Switch to hard words|Schwierige Wörter wählen|Elegir palabras difíciles|选择难词|難しい言葉にする|어려운 단어 고르기|Choisir des mots difficiles
Switch to vague hints|Weniger deutliche Hinweise|Pistas menos directas|使用间接提示|ヒントを難しくする|간접적인 힌트 고르기|Choisir des indices indirects
Remove hints entirely|Hinweise ausschalten|Desactivar pistas|关闭提示|ヒントを隠す|힌트 끄기|Masquer tous les indices
Reduce allowed wrong guesses|Weniger Fehler erlauben|Permitir menos errores|减少允许错误次数|間違えられる回数を減らす|틀릴 수 있는 횟수 줄이기|Réduire le nombre d'erreurs autorisées
Read hints in Swedish|Hinweise auf Schwedisch|Pistas en sueco|使用瑞典语提示|スウェーデン語のヒント|스웨덴어 힌트 보기|Lire les indices en suédois
Change in ⚙️ Difficulty|Unter ⚙️ Schwierigkeit ändern|Cambiar en ⚙️ Dificultad|在⚙️难度中调整|⚙️難しさで変更|⚙️ 난이도에서 변경|Modifier dans ⚙️ Difficulté
Got it!|Verstanden!|¡Entendido!|知道了！|わかった！|알겠어요!|Compris !
GREAT JOB!|GUT GEMACHT!|¡MUY BIEN!|真棒！|よくできたね！|참 잘했어요!|BRAVO !
Back|Zurück|Volver|返回|戻る|뒤로|Retour
Read category and hint aloud|Kategorie und Hinweis vorlesen|Leer categoría y pista|朗读类别和提示|カテゴリーとヒントを読み上げる|분류와 힌트 읽기|Lire la catégorie et l'indice à voix haute
Listen|Anhören|Escuchar|听一听|聞く|듣기|Écouter
The word was: |Das Wort war: |La palabra era: |答案是：|答えは：|정답은: |Le mot était : 
Hold and drag the letter to the box!|Ziehe das Zeichen ins Feld!|¡Arrastra la letra a la casilla!|把字符拖到格子里！|文字をマスに動かそう！|글자를 칸으로 옮겨요!|Fais glisser la lettre dans la case !
Well done!|Gut gemacht!|¡Bien hecho!|做得好！|よくできたね！|잘했어요!|Bien joué !
New word|Neues Wort|Nueva palabra|下一个词|次の言葉|새 단어|Nouveau mot
Play again!|Noch einmal!|¡Jugar otra vez!|再玩一次！|もう一度遊ぶ！|다시 하기!|Rejouer !
Try again!|Versuch es noch einmal!|¡Inténtalo de nuevo!|再试一次！|もう一度やってみよう！|다시 해 봐요!|Réessaie !
Word in:|Wort auf:|Palabra en:|答案语言：|答えの言語：|단어 언어:|Mot en :
Hint in:|Hinweis auf:|Pista en:|提示语言：|ヒントの言語：|힌트 언어:|Indice en :
All|Alle|Todas|全部|すべて|전체|Tout
Categories|Kategorien|Categorías|类别|カテゴリー|분류|Catégories
Word classes|Wortarten|Clases de palabras|词类|品詞|품사|Classes grammaticales
Noun|Nomen|Sustantivo|名词|名詞|명사|Nom
Adjective|Adjektiv|Adjetivo|形容词|形容詞|형용사|Adjectif
Verb|Verb|Verbo|动词|動詞|동사|Verbe
Tense|Zeitform|Tiempo verbal|时态|時制|시제|Temps verbal
Compound word|Zusammengesetztes Wort|Palabra compuesta|复合词|複合語|합성어|Mot composé
Change difficulty:|Schwierigkeit:|Dificultad:|调整难度：|難しさ：|난이도:|Choisir la difficulté :
Change difficulty|Schwierigkeit ändern|Cambiar dificultad|调整难度|難しさを変える|난이도 변경|Modifier la difficulté
Easy words|Einfache Wörter|Palabras fáciles|简单词|簡単な言葉|쉬운 단어|Mots faciles
Hard words|Schwierige Wörter|Palabras difíciles|难词|難しい言葉|어려운 단어|Mots difficiles
Choose number of wrong guesses (1-12)|Erlaubte Fehler wählen (1–12)|Elige errores permitidos (1–12)|选择允许错误次数（1–12）|間違えられる回数（1〜12）|틀릴 수 있는 횟수 (1–12)|Choisir le nombre d'erreurs autorisées (1–12)
Super hard|Superschwer|Muy difícil|极难|とても難しい|아주 어려움|Extrêmement difficile
Very hard|Sehr schwer|Bastante difícil|很难|かなり難しい|매우 어려움|Très difficile
Hard|Schwer|Difícil|难|難しい|어려움|Difficile
Normal|Normal|Normal|普通|普通|보통|Normal
Easy|Leicht|Fácil|简单|簡単|쉬움|Facile
Very easy|Sehr leicht|Muy fácil|很简单|とても簡単|아주 쉬움|Très facile
wrong guesses allowed|Fehler erlaubt|errores permitidos|次允许错误|回まで間違えられる|번까지 틀릴 수 있어요|erreurs autorisées
Show hint|Hinweis zeigen|Mostrar pista|显示提示|ヒントを表示|힌트 보기|Afficher l'indice
Hint difficulty|Hinweisschwierigkeit|Dificultad de las pistas|提示难度|ヒントの難しさ|힌트 난이도|Difficulté des indices
Clear|Deutlich|Directas|直接|わかりやすい|직접적인 힌트|Directs
Vague|Indirekt|Indirectas|间接|間接的|간접적인 힌트|Indirects
Detailed hints and categories|Deutliche Hinweise und Kategorien|Pistas detalladas y categorías|详细提示和类别|詳しいヒントとカテゴリー|자세한 힌트와 분류|Indices détaillés et catégories
Vague hints and general categories|Indirekte Hinweise und allgemeine Kategorien|Pistas indirectas y categorías generales|间接提示和一般类别|間接的なヒントと大まかなカテゴリー|간접적인 힌트와 일반 분류|Indices indirects et catégories générales
Adjust word difficulty|Wortschwierigkeit wählen|Ajustar dificultad de palabras|选择词语难度|言葉の難しさ|단어 난이도 조절|Choisir la difficulté des mots
Help?|Hilfe?|¿Ayuda?|需要帮助吗？|ヒントはいる？|도움이 필요해요?|Besoin d'aide ?
Easier hint|Deutlicherer Hinweis|Pista más clara|更直接的提示|わかりやすいヒント|더 쉬운 힌트|Indice plus facile
Reveal a letter?|Zeichen aufdecken?|¿Mostrar una letra?|显示一个字符？|文字を一つ見せる？|글자 하나 보기?|Révéler une lettre ?
Guess!|Rate!|¡Adivina!|猜一猜！|当ててみよう！|맞혀 보세요!|Devine !
Enter one character|Ein Zeichen eingeben|Escribe un carácter|输入一个汉字|文字を一つ入力|완성된 글자 한 개 입력|Saisis un caractère
Guess|Raten|Adivinar|猜|決定|맞혀 보기|Valider
Finish composing, then guess one character.|Ein Zeichen fertig eingeben, dann raten.|Termina de escribir un carácter y pulsa Adivinar.|先完成汉字输入，再点击“猜”。|文字の変換を確定してから「決定」を押してね。|글자 조합을 완성한 다음 눌러 주세요.|Termine la saisie du caractère, puis valide.
No words for this selection. Change the category or difficulty.|Keine Wörter für diese Auswahl. Ändere Kategorie oder Schwierigkeit.|No hay palabras para esta selección. Cambia la categoría o dificultad.|此选择暂无词语，请更改类别或难度。|この条件の言葉はありません。カテゴリーや難しさを変えてね。|이 조건에 맞는 단어가 없어요. 분류나 난이도를 바꿔 주세요.|Aucun mot pour cette sélection. Change de catégorie ou de difficulté.
No words|Keine Wörter|Sin palabras|暂无词语|言葉なし|단어 없음|Aucun mot
Hint unavailable|Hinweis nicht verfügbar|Pista no disponible|暂无此语言提示|この言語のヒントはありません|이 언어의 힌트가 없어요|Indice indisponible`;
const extra=['de','es','zh-Hans','ja','ko','fr'] as const;
export const translations=Object.fromEntries(rows.split('\n').map(row=>{const [key,...values]=row.split('|');return [key,Object.fromEntries(extra.map((l,i)=>[l,values[i]]))];})) as Record<string,Record<typeof extra[number],string>>;
const finnish: Record<string,string> = {
  "Game settings": "Peliasetukset",
  "Close": "Sulje",
  "Move to the next word level": "Siirry seuraavalle sanatasolle",
  "Medium": "Keskitaso",
  "Turn hints off entirely": "Piilota vihjeet kokonaan",
  "Try hints in English": "Kokeile englanninkielisiä vihjeitä",
  "Change under Difficulty.": "Muuta asetuksia vaikeustason valikossa.",
  "Keep playing": "Jatka peliä",
  "Change game size": "Muuta pelin kokoa",
  "Do not show this text again": "Älä näytä tätä tekstiä uudelleen",
  "Unmute": "Äänet päälle",
  "Mute": "Äänet pois",
  "SOUND ON": "ÄÄNET PÄÄLLÄ",
  "SOUND OFF": "ÄÄNET POIS",
  "Exit fullscreen": "Poistu koko näytöstä",
  "Fullscreen": "Koko näyttö",
  "Leave fullscreen?": "Poistutaanko koko näytöstä?",
  "Are you sure you want to leave fullscreen?": "Haluatko varmasti poistua koko näytön tilasta?",
  "Yes": "Kyllä",
  "No": "Ei",
  "Page": "Koko peli",
  "Rows": "Rivit",
  "Letters": "Kirjaimet",
  "New": "Uusi",
  "Hide": "Piilota",
  "Show flag": "Näytä lippu",
  "Show map": "Näytä kartta",
  "Choose a mode:": "Valitse tapa:",
  "Flags": "Liput",
  "Maps": "Kartat",
  "Keyboard": "Näppäimistö",
  "Drag & Drop": "Vedä ja pudota",
  "Wrong": "Virheet",
  "Teacher mode": "Opettajan tila",
  "3 in a row!": "3 oikein peräkkäin!",
  "Want more challenge? Try:": "Haluatko lisää haastetta? Kokeile:",
  "Switch to hard words": "Valitse vaikeat sanat",
  "Switch to vague hints": "Vaihda epäsuoriin vihjeisiin",
  "Remove hints entirely": "Piilota vihjeet kokonaan",
  "Reduce allowed wrong guesses": "Vähennä sallittujen virheiden määrää",
  "Read hints in Swedish": "Lue vihjeet ruotsiksi",
  "Change in ⚙️ Difficulty": "Muuta asetuksia kohdassa ⚙️ Vaikeustaso",
  "Got it!": "Selvä!",
  "GREAT JOB!": "HIENOA!",
  "Back": "Takaisin",
  "Read category and hint aloud": "Lue luokka ja vihje ääneen",
  "Listen": "Kuuntele",
  "The word was: ": "Sana oli: ",
  "Hold and drag the letter to the box!": "Pidä kirjainta painettuna ja vedä se ruutuun!",
  "Well done!": "Hyvin tehty!",
  "New word": "Uusi sana",
  "Play again!": "Pelaa uudelleen!",
  "Try again!": "Yritä uudelleen!",
  "Word in:": "Sanan kieli:",
  "Hint in:": "Vihjeen kieli:",
  "All": "Kaikki",
  "Categories": "Luokat",
  "Word classes": "Sanaluokat",
  "Noun": "Substantiivi",
  "Adjective": "Adjektiivi",
  "Verb": "Verbi",
  "Tense": "Aikamuoto",
  "Compound word": "Yhdyssana",
  "Change difficulty:": "Vaihda vaikeustasoa:",
  "Change difficulty": "Vaihda vaikeustasoa",
  "Easy words": "Helpot sanat",
  "Hard words": "Vaikeat sanat",
  "Choose number of wrong guesses (1-12)": "Valitse sallittujen virheiden määrä (1–12)",
  "Super hard": "Äärimmäisen vaikea",
  "Very hard": "Erittäin vaikea",
  "Hard": "Vaikea",
  "Normal": "Tavallinen",
  "Easy": "Helppo",
  "Very easy": "Erittäin helppo",
  "wrong guesses allowed": "virhettä sallittu",
  "Show hint": "Näytä vihje",
  "Hint difficulty": "Vihjeen vaikeustaso",
  "Clear": "Suora",
  "Vague": "Epäsuora",
  "Detailed hints and categories": "Selkeät vihjeet ja tarkat luokat",
  "Vague hints and general categories": "Epäsuorat vihjeet ja yleiset luokat",
  "Adjust word difficulty": "Sanan vaikeustaso",
  "Help?": "Tarvitsetko apua?",
  "Easier hint": "Helpompi vihje",
  "Reveal a letter?": "Näytetäänkö kirjain?",
  "Guess!": "Arvaa!",
  "Enter one character": "Kirjoita yksi merkki",
  "Guess": "Arvaa",
  "Finish composing, then guess one character.": "Kirjoita merkki valmiiksi ja arvaa sitten.",
  "No words for this selection. Change the category or difficulty.": "Tällä valinnalla ei ole sanoja. Vaihda luokkaa tai vaikeustasoa.",
  "No words": "Ei sanoja",
  "Hint unavailable": "Vihje puuttuu"
};
const norwegian: Record<string,string> = {
  "Game settings": "Spillinnstillinger",
  "Close": "Lukk",
  "Move to the next word level": "Gå til neste ordnivå",
  "Medium": "Middels",
  "Turn hints off entirely": "Slå av hint helt",
  "Try hints in English": "Prøv hint på engelsk",
  "Change under Difficulty.": "Endre under Vanskelighetsgrad.",
  "Keep playing": "Fortsett å spille",
  "Change game size": "Endre spillstørrelse",
  "Do not show this text again": "Ikke vis denne teksten igjen",
  "Unmute": "Slå på lyd",
  "Mute": "Slå av lyd",
  "SOUND ON": "LYD PÅ",
  "SOUND OFF": "LYD AV",
  "Exit fullscreen": "Avslutt fullskjerm",
  "Fullscreen": "Fullskjerm",
  "Leave fullscreen?": "Avslutte fullskjerm?",
  "Are you sure you want to leave fullscreen?": "Er du sikker på at du vil avslutte fullskjerm?",
  "Yes": "Ja",
  "No": "Nei",
  "Page": "Hele spillet",
  "Rows": "Rader",
  "Letters": "Bokstaver",
  "New": "Ny",
  "Hide": "Skjul",
  "Show flag": "Vis flagg",
  "Show map": "Vis kart",
  "Choose a mode:": "Velg en måte:",
  "Flags": "Flagg",
  "Maps": "Kart",
  "Keyboard": "Tastatur",
  "Drag & Drop": "Dra og slipp",
  "Wrong": "Feil",
  "Teacher mode": "Lærermodus",
  "3 in a row!": "3 på rad!",
  "Want more challenge? Try:": "Vil du ha mer utfordring? Prøv:",
  "Switch to hard words": "Velg vanskelige ord",
  "Switch to vague hints": "Bytt til mindre direkte hint",
  "Remove hints entirely": "Skjul hint helt",
  "Reduce allowed wrong guesses": "Reduser antall tillatte feil",
  "Read hints in Swedish": "Les hint på svensk",
  "Change in ⚙️ Difficulty": "Endre under ⚙️ Vanskelighetsgrad",
  "Got it!": "Skjønner!",
  "GREAT JOB!": "KJEMPEBRA!",
  "Back": "Tilbake",
  "Read category and hint aloud": "Les kategori og hint høyt",
  "Listen": "Lytt",
  "The word was: ": "Ordet var: ",
  "Hold and drag the letter to the box!": "Hold og dra bokstaven til ruta!",
  "Well done!": "Bra jobbet!",
  "New word": "Nytt ord",
  "Play again!": "Spill igjen!",
  "Try again!": "Prøv igjen!",
  "Word in:": "Ord på:",
  "Hint in:": "Hint på:",
  "All": "Alle",
  "Categories": "Kategorier",
  "Word classes": "Ordklasser",
  "Noun": "Substantiv",
  "Adjective": "Adjektiv",
  "Verb": "Verb",
  "Tense": "Tid",
  "Compound word": "Sammensatt ord",
  "Change difficulty:": "Endre vanskelighetsgrad:",
  "Change difficulty": "Endre vanskelighetsgrad",
  "Easy words": "Lette ord",
  "Hard words": "Vanskelige ord",
  "Choose number of wrong guesses (1-12)": "Velg antall tillatte feil (1–12)",
  "Super hard": "Ekstremt vanskelig",
  "Very hard": "Svært vanskelig",
  "Hard": "Vanskelig",
  "Normal": "Normal",
  "Easy": "Lett",
  "Very easy": "Svært lett",
  "wrong guesses allowed": "feil tillatt",
  "Show hint": "Vis hint",
  "Hint difficulty": "Hintnivå",
  "Clear": "Direkte",
  "Vague": "Indirekte",
  "Detailed hints and categories": "Tydelige hint og detaljerte kategorier",
  "Vague hints and general categories": "Indirekte hint og generelle kategorier",
  "Adjust word difficulty": "Velg ordnivå",
  "Help?": "Trenger du hjelp?",
  "Easier hint": "Enklere hint",
  "Reveal a letter?": "Vis en bokstav?",
  "Guess!": "Gjett!",
  "Enter one character": "Skriv inn ett tegn",
  "Guess": "Gjett",
  "Finish composing, then guess one character.": "Skriv ferdig tegnet og gjett etterpå.",
  "No words for this selection. Change the category or difficulty.": "Ingen ord passer til dette valget. Bytt kategori eller vanskelighetsgrad.",
  "No words": "Ingen ord",
  "Hint unavailable": "Hint mangler"
};
const danish:Record<string,string>={
  "Game settings": "Spilindstillinger",
  "Close": "Luk",
  "Word in:": "Ord på:",
  "Hint in:": "Ledetråd på:",
  "New word": "Nyt ord",
  "New": "Nyt",
  "Wrong": "FEJL",
  "Keyboard": "Tastatur",
  "Fullscreen": "Fuld skærm",
  "Exit fullscreen": "Forlad fuld skærm",
  "Leave fullscreen?": "Forlad fuld skærm?",
  "Are you sure you want to leave fullscreen?": "Er du sikker på, at du vil forlade fuldskærmstilstand?",
  "Yes": "Ja",
  "No": "Nej",
  "Unmute": "Slå lyd til",
  "Mute": "Slå lyd fra",
  "SOUND ON": "LYD TIL",
  "SOUND OFF": "LYD FRA",
  "Read category and hint aloud": "Læs kategori og ledetråd højt",
  "Listen": "Lyt",
  "Teacher mode": "Lærertilstand",
  "Change game size": "Ændr spillets størrelse",
  "Do not show this text again": "Vis ikke denne tekst igen",
  "Easy": "Let",
  "Medium": "Middel",
  "Hard": "Svær",
  "All words": "Alle ord",
  "Change difficulty:": "Ændr sværhedsgrad:",
  "Change difficulty": "Ændr sværhedsgrad",
  "Hint difficulty": "Ledetrådens sværhedsgrad",
  "Clear": "Direkte",
  "Vague": "Indirekte",
  "Show hint": "Vis ledetråd",
  "Hide": "Skjul",
  "Help?": "Brug for hjælp?",
  "Reveal a letter?": "Vis et bogstav?",
  "Guess": "Gæt",
  "Guess!": "Gæt!",
  "Enter one character": "Skriv ét tegn",
  "No words": "Ingen ord",
  "No words for this selection. Change the category or difficulty.": "Ingen ord passer til dette valg. Skift kategori eller sværhedsgrad.",
  "Hint unavailable": "Ledetråd mangler",
  "Noun": "Navneord",
  "Adjective": "Tillægsord",
  "Verb": "Udsagnsord",
  "Easy words": "Lette ord",
  "Hard words": "Svære ord",
  "Try again!": "Prøv igen!",
  "Well done!": "Flot klaret!",
  "Back": "Tilbage",
  "The word was: ": "Ordet var: ",
  "Move to the next word level": "Gå til næste ordniveau",
  "Turn hints off entirely": "Slå ledetråde helt fra",
  "Try hints in English": "Prøv ledetråde på engelsk",
  "Change under Difficulty.": "Ændr det under Sværhedsgrad.",
  "Keep playing": "Spil videre",
  "Page": "Hele spillet",
  "Rows": "Rækker",
  "Letters": "Bogstaver",
  "Show flag": "Vis flag",
  "Show map": "Vis kort",
  "Choose a mode:": "Vælg en måde:",
  "Flags": "Flag",
  "Maps": "Kort",
  "Drag & Drop": "Træk og slip",
  "3 in a row!": "3 i træk!",
  "Want more challenge? Try:": "Vil du have en større udfordring? Prøv:",
  "Switch to hard words": "Vælg svære ord",
  "Switch to vague hints": "Vælg indirekte ledetråde",
  "Remove hints entirely": "Skjul ledetråde helt",
  "Reduce allowed wrong guesses": "Tillad færre forkerte gæt",
  "Read hints in Swedish": "Læs ledetråde på svensk",
  "Change in ⚙️ Difficulty": "Ændr det under ⚙️ Sværhedsgrad",
  "Got it!": "Forstået!",
  "GREAT JOB!": "FLOT KLARET!",
  "Hold and drag the letter to the box!": "Hold og træk bogstavet til feltet!",
  "Play again!": "Spil igen!",
  "All": "Alle",
  "Categories": "Kategorier",
  "Word classes": "Ordklasser",
  "Tense": "Tid",
  "Compound word": "Sammensat ord",
  "Choose number of wrong guesses (1-12)": "Vælg antal tilladte forkerte gæt (1–12)",
  "Super hard": "Ekstremt svært",
  "Very hard": "Meget svært",
  "Normal": "Normal",
  "Very easy": "Meget let",
  "wrong guesses allowed": "forkerte gæt tilladt",
  "Detailed hints and categories": "Tydelige ledetråde og detaljerede kategorier",
  "Vague hints and general categories": "Indirekte ledetråde og generelle kategorier",
  "Adjust word difficulty": "Vælg ordenes sværhedsgrad",
  "Easier hint": "Tydeligere ledetråd",
  "Finish composing, then guess one character.": "Skriv tegnet færdigt, og gæt derefter."
};
export function localize(language:ContentLanguage,english:string){if(language==='da')return danish[english]??english;if(language==='fi')return finnish[english]??english;if(language==='nb')return norwegian[english]??english;return language==='sv'||language==='en'||language==='sr'?english:translations[english]?.[language]??english;}
export function gameText(language:ContentLanguage,sv:string,en:string,sr:string){return language==='sv'?sv:language==='en'?en:language==='sr'?sr:localize(language,en);}
export function localizeFields<T extends Record<string,string>>(language:ContentLanguage,fields:T):T{return Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,localize(language,v)])) as T;}
export const isLegacyLanguage=(language:ContentLanguage):language is 'sv'|'en'|'sr'=>['sv','en','sr'].includes(language);
