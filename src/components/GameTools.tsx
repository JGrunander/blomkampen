import { useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Link } from "react-router-dom";
import GameToolPanels from "./GameToolPanels";
import { GameInfoDialog, type InfoCopy } from "./GameInfoDialog";
import { overviewGuide } from "@/content/overviewGuide";
import { WordGameDemo, demoMediaStatus, originalDemoMediaStatus } from "./WordGameDemo";
import { findReviewedGameMedia, reviewedGameMediaStatus, type GameMediaSection } from "@/content/gameMedia";
import { ReviewedGameVideoDialog } from "./ReviewedGameVideo";
import { teacherInfo } from "@/content/aboutTeacher";
import { teacherText } from "@/content/teacherLocale";
import { aboutBornholmslek, aboutGame, aboutSwedishWordGame } from "@/content/aboutGame";
import { gameTitles } from "@/content/gameLocale";
import { soundPlayDisplayName } from "@/content/soundPlayDisplayName";
import type { ContentLanguage } from "@/content/validation";

const labels = {
 sv:["Om spelet","Läs","Video","Zooma spelet"],en:["About the game","Read","Video","Zoom game"],
 nb:["Om spillet","Les","Video","Zoom i spillet"],da:["Om spillet","Læs","Video","Zoom i spillet"],
 fi:["Tietoa pelistä","Lue","Video","Pelin zoomaus"],is:["Um leikinn","Lesa","Myndband","Stækka leikinn"],
 de:["Über das Spiel","Lesen","Video","Spiel vergrößern"],fr:["À propos du jeu","Lire","Vidéo","Zoom du jeu"],
 it:["Informazioni sul gioco","Leggi","Video","Zoom del gioco"],es:["Acerca del juego","Leer","Vídeo","Zoom del juego"],
 sr:["О игри","Прочитај","Видео","Увећај игру"],uk:["Про гру","Читати","Відео","Масштаб гри"],
 ja:["ゲームについて","読む","動画","ゲームを拡大"],ko:["게임 소개","읽기","동영상","게임 확대"],
 "zh-Hans":["关于游戏","阅读","视频","缩放游戏"]
} satisfies Record<ContentLanguage | 'it' | 'is' | 'uk',string[]>;

const guides = {
 sv:["Introduktion","Nybörjare","Välj en bokstav eller dra den till rätt ruta för att bilda ordet.","Teckenspråk","Titta på tecknet. Tryck på bilden för att förstora den och välj rätt bokstav eller ord.","Spelinställningar"],
 en:["Introduction","Beginners","Choose a letter or drag it to the correct box to build the word.","Sign language","Look at the sign. Tap the picture to enlarge it and choose the matching letter or word.","Game settings"],
 fi:["Esittely","Aloittelijat","Valitse kirjain tai vedä se oikeaan ruutuun muodostaaksesi sanan.","Viittomakieli","Katso viittomaa. Suurenna kuva napauttamalla ja valitse oikea kirjain tai sana.","Pelin asetukset"],
 nb:["Introduksjon","Nybegynnere","Velg en bokstav eller dra den til riktig rute for å lage ordet.","Tegnspråk","Se på tegnet. Trykk på bildet for å forstørre det og velg riktig bokstav eller ord.","Spillinnstillinger"],
 da:["Introduktion","Begyndere","Vælg et bogstav eller træk det til det rigtige felt for at danne ordet.","Tegnsprog","Se på tegnet. Tryk på billedet for at forstørre det og vælg det rigtige bogstav eller ord.","Spilindstillinger"],
 is:["Kynning","Byrjendur","Veldu staf eða dragðu hann í réttan reit til að mynda orðið.","Táknmál","Skoðaðu táknið. Ýttu á myndina til að stækka hana og veldu réttan staf eða orð.","Leikstillingar"],
 de:["Einführung","Anfänger","Wähle einen Buchstaben oder ziehe ihn in das passende Feld, um das Wort zu bilden.","Gebärdensprache","Sieh dir die Gebärde an. Tippe zum Vergrößern auf das Bild und wähle den richtigen Buchstaben oder das Wort.","Spieleinstellungen"],
 fr:["Présentation","Débutants","Choisis une lettre ou fais-la glisser dans la bonne case pour former le mot.","Langue des signes","Observe le signe. Touche l’image pour l’agrandir et choisis la lettre ou le mot qui correspond.","Paramètres du jeu"],
 it:["Introduzione","Principianti","Scegli una lettera o trascinala nella casella giusta per formare la parola.","Lingua dei segni","Osserva il segno. Tocca l’immagine per ingrandirla e scegli la lettera o la parola giusta.","Impostazioni di gioco"],
 es:["Introducción","Principiantes","Elige una letra o arrástrala a la casilla correcta para formar la palabra.","Lengua de signos","Observa el signo. Toca la imagen para ampliarla y elige la letra o la palabra correcta.","Ajustes del juego"],
 sr:["Увод","Почетници","Изабери слово или га превуци у одговарајуће поље да саставиш реч.","Знаковни језик","Погледај знак. Додирни слику да је увећаш и изабери одговарајуће слово или реч.","Подешавања игре"],
 uk:["Вступ","Початківці","Вибери літеру або перетягни її до потрібної клітинки, щоб скласти слово.","Жестова мова","Подивись на жест. Торкнися зображення, щоб збільшити його, і вибери відповідну літеру або слово.","Налаштування гри"],
 ja:["遊び方","初心者","文字を選ぶか、正しいマスにドラッグして単語を作ります。","手話","手話を見てください。画像をタップして拡大し、正しい文字や単語を選びます。","ゲーム設定"],
 ko:["소개","초보자","글자를 선택하거나 알맞은 칸으로 끌어 단어를 만드세요.","수어","수어를 보세요. 그림을 눌러 확대하고 알맞은 글자나 단어를 선택하세요.","게임 설정"],
 "zh-Hans":["游戏介绍","初学者","选择字母或将其拖到正确的方框中，组成单词。","手语","观察手势。点按图片将其放大，然后选择对应的字母或单词。","游戏设置"]
} satisfies Record<ContentLanguage | 'it' | 'is' | 'uk',string[]>;

// Dedicated mode-specific reading sections. These use the actual selected word
// language, with no generic word-game heading or fallback language.
const modeGuideDetails: Record<ContentLanguage, [[string,string],[string,string],[string,string],[string,string],string]> = {
  "sv": [
    [
      "Bilda ordet",
      "Välj bland bokstäverna eller tecknen som visas. Lägg dem i rutorna i ordning. Om du behöver hjälp, använd ledtråden när den finns."
    ],
    [
      "Öva i din takt",
      "Om ett val inte stämmer kan du försöka igen. När ordet är färdigt går du vidare till nästa ord."
    ],
    [
      "Alfabetet och vanliga tecken",
      "I alfabetet övar du handtecken för bokstäver. Bland vanliga tecken övar du ord. Titta noga på handens form och rörelse."
    ],
    [
      "Bilder med flera steg",
      "Följ pilarna eller siffrorna i ordning om tecknet visas i flera steg. Använd förstoringen för att se detaljerna. Det är svenskt teckenspråk även om texten har ett annat språk."
    ],
    "Välj Läs för en förklaring eller Video när en film finns. Informationen följer språket som valts i Ord på. Zooma spelet ändrar spelvyns storlek."
  ],
  "en": [
    [
      "Build the word",
      "Choose from the letters or characters shown. Put them into the boxes in order. If you need help, use the clue when one is available."
    ],
    [
      "Practise at your own pace",
      "If a choice is wrong, try again. When the word is complete, move on to the next word."
    ],
    [
      "Alphabet and common signs",
      "In the alphabet, practise hand signs for letters. In common signs, practise words. Look carefully at the hand shape and movement."
    ],
    [
      "Pictures with several steps",
      "Follow the arrows or numbers in order when a sign has several steps. Use the picture enlargement to see the details. This is Swedish Sign Language even if the text is in another language."
    ],
    "Choose Read for an explanation or Video when a film is available. Information follows the language selected for the words. Zoom game changes the size of the game view."
  ],
  "fi": [
    [
      "Muodosta sana",
      "Valitse näkyvistä kirjaimista tai merkeistä. Aseta ne ruutuihin oikeassa järjestyksessä. Jos tarvitset apua, käytä vihjettä, kun se on saatavilla."
    ],
    [
      "Harjoittele omaan tahtiisi",
      "Jos valinta ei osu oikeaan, yritä uudelleen. Kun sana on valmis, siirry seuraavaan sanaan."
    ],
    [
      "Sormiaakkoset ja tavalliset viittomat",
      "Sormiaakkosissa harjoittelet kirjaimia vastaavia käsimuotoja. Tavallisissa viittomissa harjoittelet sanoja. Katso tarkasti käden muotoa ja liikettä."
    ],
    [
      "Monivaiheiset kuvat",
      "Jos viittoma näkyy useassa vaiheessa, seuraa nuolia tai numeroita järjestyksessä. Suurenna kuvaa nähdäksesi yksityiskohdat. Viittomat ovat ruotsalaista viittomakieltä myös silloin, kun teksti on muulla kielellä."
    ],
    "Valitse Lue, jos haluat ohjeen, tai Video, kun video on saatavilla. Ohjeiden kieli seuraa sanoille valittua kieltä. Pelin zoomaus muuttaa pelinäkymän kokoa."
  ],
  "nb": [
    [
      "Bygg ordet",
      "Velg blant bokstavene eller tegnene som vises. Plasser dem i rutene i riktig rekkefølge. Bruk hintet når det finnes hvis du trenger hjelp."
    ],
    [
      "Øv i ditt eget tempo",
      "Hvis et valg er feil, kan du prøve igjen. Når ordet er ferdig, går du videre til neste ord."
    ],
    [
      "Alfabetet og vanlige tegn",
      "I alfabetet øver du på håndtegn for bokstaver. Under vanlige tegn øver du på ord. Se nøye på håndens form og bevegelse."
    ],
    [
      "Bilder med flere trinn",
      "Følg pilene eller tallene i rekkefølge når et tegn vises i flere trinn. Forstørr bildet for å se detaljene. Det er svensk tegnspråk selv om teksten er på et annet språk."
    ],
    "Velg Les for en forklaring eller Video når en film finnes. Informasjonen følger språket som er valgt for ordene. Zoom i spillet endrer størrelsen på spillvisningen."
  ],
  "da": [
    [
      "Byg ordet",
      "Vælg blandt de bogstaver eller tegn, der vises. Sæt dem i felterne i den rigtige rækkefølge. Brug ledetråden, når den findes, hvis du har brug for hjælp."
    ],
    [
      "Øv i dit eget tempo",
      "Hvis et valg er forkert, kan du prøve igen. Når ordet er færdigt, går du videre til næste ord."
    ],
    [
      "Alfabetet og almindelige tegn",
      "I alfabetet øver du håndtegn for bogstaver. Under almindelige tegn øver du ord. Se nøje på håndens form og bevægelse."
    ],
    [
      "Billeder med flere trin",
      "Følg pilene eller tallene i rækkefølge, når et tegn vises i flere trin. Forstør billedet for at se detaljerne. Det er svensk tegnsprog, selv om teksten er på et andet sprog."
    ],
    "Vælg Læs for en forklaring eller Video, når en film findes. Informationen følger det sprog, der er valgt for ordene. Zoom i spillet ændrer spilvisningens størrelse."
  ],
  "de": [
    [
      "Bilde das Wort",
      "Wähle aus den angezeigten Buchstaben oder Zeichen. Setze sie in der richtigen Reihenfolge in die Felder. Wenn du Hilfe brauchst, nutze den Hinweis, sofern er verfügbar ist."
    ],
    [
      "Übe in deinem Tempo",
      "Wenn eine Auswahl falsch ist, versuche es noch einmal. Wenn das Wort fertig ist, geht es mit dem nächsten Wort weiter."
    ],
    [
      "Fingeralphabet und häufige Gebärden",
      "Im Fingeralphabet übst du Handzeichen für Buchstaben. Bei häufigen Gebärden übst du Wörter. Achte auf die Handform und die Bewegung."
    ],
    [
      "Bilder mit mehreren Schritten",
      "Wenn eine Gebärde in mehreren Schritten gezeigt wird, folge den Pfeilen oder Zahlen der Reihe nach. Vergrößere das Bild, um Details zu sehen. Es bleibt Schwedische Gebärdensprache, auch wenn der Text in einer anderen Sprache ist."
    ],
    "Wähle Lesen für eine Erklärung oder Video, wenn ein Film verfügbar ist. Die Informationen folgen der für die Wörter gewählten Sprache. Spiel vergrößern ändert die Größe der Spielansicht."
  ],
  "fr": [
    [
      "Forme le mot",
      "Choisis parmi les lettres ou caractères affichés. Place-les dans les cases dans le bon ordre. Si tu as besoin d’aide, utilise l’indice lorsqu’il est disponible."
    ],
    [
      "Entraîne-toi à ton rythme",
      "Si ton choix est incorrect, essaie encore. Quand le mot est terminé, passe au mot suivant."
    ],
    [
      "Alphabet manuel et signes courants",
      "Dans l’alphabet manuel, entraîne-toi à reconnaître les signes des lettres. Dans les signes courants, entraîne-toi avec des mots. Observe la forme et le mouvement de la main."
    ],
    [
      "Images en plusieurs étapes",
      "Si un signe est présenté en plusieurs étapes, suis les flèches ou les numéros dans l’ordre. Agrandis l’image pour voir les détails. Il s’agit toujours de la langue des signes suédoise, même si le texte est dans une autre langue."
    ],
    "Choisis Lire pour une explication ou Vidéo lorsqu’un film est disponible. Les informations suivent la langue choisie pour les mots. Zoom du jeu modifie la taille de l’affichage du jeu."
  ],
  "es": [
    [
      "Forma la palabra",
      "Elige entre las letras o caracteres que aparecen. Colócalos en las casillas en el orden correcto. Si necesitas ayuda, usa la pista cuando esté disponible."
    ],
    [
      "Practica a tu ritmo",
      "Si una elección no es correcta, inténtalo otra vez. Cuando completes la palabra, pasa a la siguiente."
    ],
    [
      "Alfabeto manual y signos habituales",
      "En el alfabeto manual practicas los signos de las letras. En los signos habituales practicas palabras. Fíjate en la forma y el movimiento de la mano."
    ],
    [
      "Imágenes con varios pasos",
      "Si un signo aparece en varios pasos, sigue las flechas o los números en orden. Amplía la imagen para ver los detalles. Sigue siendo lengua de signos sueca aunque el texto esté en otro idioma."
    ],
    "Elige Leer para ver una explicación o Vídeo cuando haya uno disponible. La información sigue el idioma elegido para las palabras. Zoom del juego cambia el tamaño de la vista del juego."
  ],
  "sr": [
    [
      "Састави реч",
      "Изабери међу приказаним словима или знаковима. Постави их у поља правилним редоследом. Ако ти треба помоћ, користи наговештај када је доступан."
    ],
    [
      "Вежбај својим темпом",
      "Ако избор није тачан, покушај поново. Када саставиш реч, пређи на следећу."
    ],
    [
      "Прстна азбука и уобичајени знакови",
      "У прстној азбуци вежбаш ручне знакове за слова. Код уобичајених знакова вежбаш речи. Пажљиво посматрај облик и кретање шаке."
    ],
    [
      "Слике са више корака",
      "Када знак има више корака, прати стрелице или бројеве редом. Увећај слику да видиш детаље. Знакови су из шведског знаковног језика и када је текст на другом језику."
    ],
    "Изабери Прочитај за објашњење или Видео када је снимак доступан. Језик информација прати језик изабран за речи. Увећај игру мења величину приказа игре."
  ],
  "zh-Hans": [
    [
      "组成词语",
      "从屏幕上显示的文字中选择，把它们按顺序放进方框。需要帮助时，可以使用已有的提示。"
    ],
    [
      "按自己的节奏练习",
      "如果选错了，可以再试一次。完成一个词语后，继续练习下一个。"
    ],
    [
      "手指字母和常用手语",
      "在手指字母练习中认识字母对应的手势，在常用手语练习中学习词语对应的手势。仔细看手的形状和动作。"
    ],
    [
      "多步骤图片",
      "如果手势分成几个步骤，请按箭头或数字的顺序观看。放大图片可以看清细节。即使文字换成其他语言，手势仍然属于瑞典手语。"
    ],
    "选择“阅读”查看说明，有视频时也可以选择“视频”。说明的语言随词语语言而变化。“缩放游戏”可以改变游戏画面的大小。"
  ],
  "ja": [
    [
      "ことばを作ろう",
      "画面に出ている文字からえらび、順番にマスに入れよう。わからないときは、ヒントがあれば使ってみよう。"
    ],
    [
      "自分のペースで練習しよう",
      "まちがえたら、もう一度ためしてみよう。ことばが完成したら、次のことばに進もう。"
    ],
    [
      "指文字とよく使う手話",
      "指文字では文字を表す手の形を練習するよ。よく使う手話ではことばを練習するよ。手の形や動きをよく見よう。"
    ],
    [
      "いくつかの動きがある画像",
      "手話がいくつかの段階に分かれているときは、矢印や番号の順に見よう。画像を大きくすると細かいところも見えるよ。文字の言語を変えても、手話はスウェーデンのものだよ。"
    ],
    "「読む」で説明を読めるよ。動画があるときは「動画」で見られるよ。説明はことばの言語に合わせて変わるよ。「ゲームを拡大」でゲーム画面の大きさを変えられるよ。"
  ],
  "ko": [
    [
      "낱말 만들기",
      "화면에 나온 글자 중에서 골라 순서대로 칸에 넣어요. 도움이 필요할 때 힌트가 있으면 사용해요."
    ],
    [
      "내 속도에 맞춰 연습하기",
      "잘못 골랐다면 다시 시도해요. 낱말을 완성하면 다음 낱말로 넘어가요."
    ],
    [
      "지문자와 자주 쓰는 수어",
      "지문자에서는 글자에 대응하는 손 모양을 연습해요. 자주 쓰는 수어에서는 낱말을 연습해요. 손의 모양과 움직임을 잘 살펴봐요."
    ],
    [
      "여러 단계로 된 그림",
      "수어 동작이 여러 단계로 나뉘어 있으면 화살표나 번호 순서대로 봐요. 그림을 확대하면 자세히 볼 수 있어요. 글의 언어가 바뀌어도 스웨덴 수어를 연습해요."
    ],
    "설명을 보려면 읽기를, 영상이 있으면 동영상을 선택해요. 설명은 낱말에 선택한 언어를 따라 바뀌어요. 게임 확대로 게임 화면의 크기를 바꿀 수 있어요."
  ]
};

// Missing films must be visible as a status, never as a disabled or misleading link.
const missingVideoCopy: Record<ContentLanguage,string> = {
  "sv": "Film på valt språk är ännu inte färdig.",
  "en": "A video in the selected language is not ready yet.",
  "fi": "Valitun kielen video ei ole vielä valmis.",
  "nb": "Filmen på valgt språk er ikke ferdig ennå.",
  "da": "Filmen på det valgte sprog er endnu ikke klar.",
  "de": "Das Video in der gewählten Sprache ist noch nicht fertig.",
  "fr": "La vidéo dans la langue choisie n’est pas encore prête.",
  "es": "El vídeo en el idioma seleccionado aún no está listo.",
  "sr": "Видео на изабраном језику још није спреман.",
  "zh-Hans": "所选语言的视频尚未完成。",
  "ja": "選んだ言語の動画はまだ完成していません。",
  "ko": "선택한 언어의 영상은 아직 준비되지 않았어요."
};

type GuideId = GameMediaSection;
type GuideRow = {id: GuideId; name: string; copy: InfoCopy; media?: "word" | "sound" | "teacher"};

export default function GameTools({language, onActiveChange, zoom, canTeach}: {
 language:ContentLanguage; onActiveChange:(active:boolean)=>void; zoom:()=>void; canTeach:boolean;
}) {
 const [about,read,video,size] = labels[language];
 const teacher = teacherInfo(language);
 const title = teacherText(language,"title");
 const opener = useRef<HTMLButtonElement | null>(null);
 const [article,setArticle] = useState<GuideId|null>(null);
 const [intro,beginner,,sign,,settings] = guides[language];
 const [buildWord,tryAgain,alphabet,signSteps,helpAndZoom] = modeGuideDetails[language];
 const game = language==="sv" ? aboutSwedishWordGame : aboutGame[language];
 const [welcome, wordOverview, beginnerOverview, soundOverview, signOverview, settingsOverview, teacherOverview] = overviewGuide[language];
 const beginnerTitle = gameTitles[language]+" · "+beginner;
 const soundTitle = soundPlayDisplayName(language);
 const short = (name:string, body:string):InfoCopy => ({title:name,back:game.back,intro:body,sections:[]});
 const overview:InfoCopy = {
   title:intro, back:game.back, intro:welcome,
   sections:[
     [gameTitles[language],wordOverview],
     [beginnerTitle,beginnerOverview],
     [soundTitle,soundOverview],
     [sign,signOverview],
     [settings,settingsOverview],
     ...(canTeach ? [[title,teacherOverview] as [string,string]] : [])
   ]
 };
 const rows:GuideRow[] = [
   {id:"intro",name:intro,copy:overview},
   {id:"word",name:gameTitles[language],copy:game,media:language==="sv"?"word":undefined},
   {id:"beginner",name:beginnerTitle,copy:{...short(beginnerTitle,beginnerOverview),sections:[buildWord,tryAgain]}},
   {id:"sound",name:soundTitle,copy:aboutBornholmslek[language],media:"sound"},
   {id:"sign",name:sign,copy:{...short(sign,signOverview),sections:[alphabet,signSteps]}},
   ...(canTeach?[{id:"teacher" as const,name:title,copy:teacher,media:language==="sv"?"teacher" as const:undefined}]:[]),
   {id:"settings",name:settings,copy:{...game,title:settings,intro:settingsOverview,sections:[...game.sections.slice(1,3),[about,helpAndZoom]]}}
 ];
 const selectedArticle=rows.find(row=>row.id===article);
 return <GameToolPanels onActiveChange={key=>onActiveChange(key!==null)}
  about={{label:about,content:<Dialog.Root open={!!selectedArticle} onOpenChange={open=>{if(!open)setArticle(null)}}>
   {rows.map(({id,name,copy,media},i)=>{
    const reviewed = findReviewedGameMedia(language,id);
    return <div key={id} data-guide-section={id} className="flex flex-wrap items-center gap-2 border-t px-2 text-sm">
    <strong className="flex-1">{name}</strong>
    {copy && <button type="button" className="min-h-11 underline" aria-label={read+" "+name} data-guide-index={i} onClick={e=>{opener.current=e.currentTarget;setArticle(id)}}>{read}</button>}
    {reviewed && <ReviewedGameVideoDialog media={reviewed} label={video+" "+name} closeLabel={game.back}>
     <button type="button" className="min-h-11 underline" aria-label={video+" "+name+" · "+reviewedGameMediaStatus(language)}>{video}</button>
    </ReviewedGameVideoDialog>}
    {reviewed && <small className="basis-full text-xs">{reviewedGameMediaStatus(language)}</small>}
    {!reviewed && !media && <small className="basis-full text-xs" data-guide-video-unavailable="">{missingVideoCopy[language]}</small>}
    {!reviewed && (media==="sound" || media==="word") && <WordGameDemo language={language} soundPlay={media==="sound"}><button type="button" className="min-h-11 underline" aria-label={video+" "+name+" · "+demoMediaStatus(language,media==="sound")}>{video}</button></WordGameDemo>}
    {!reviewed && (media==="sound" || media==="word") && <small className="basis-full text-xs">{demoMediaStatus(language,media==="sound")}</small>}
    {!reviewed && media==="teacher" && <Dialog.Root>
      <Dialog.Trigger asChild><button type="button" className="min-h-11 underline" aria-label={video+" "+name+" (SV)"}>{video} (SV)</button></Dialog.Trigger>
      <Dialog.Portal><Dialog.Overlay className="game-about-overlay"/><Dialog.Content className="game-about-panel" aria-describedby={undefined}>
       <Dialog.Title>{title} (SV)</Dialog.Title><p>{originalDemoMediaStatus(language)}</p><Dialog.Close className="min-h-11">{teacher.back}</Dialog.Close>
       <video lang="sv" controls autoPlay playsInline className="w-full" src={import.meta.env.BASE_URL+"lararlage-demo.mp4"}/>
      </Dialog.Content></Dialog.Portal>
    </Dialog.Root>}
   </div>})}
   {selectedArticle && <GameInfoDialog onCloseAutoFocus={event=>{event.preventDefault();opener.current?.focus()}} language={language} copy={selectedArticle.copy}/>}
  </Dialog.Root>}}
  teacher={canTeach?{label:title,content:<Link className="block p-3 underline" to={"/larare?lang="+language}>{teacher.open}</Link>}:undefined}
  zoom={{label:size,content:<button className="w-full p-3 underline" type="button" onClick={zoom}>{size}</button>}}/>;
}
