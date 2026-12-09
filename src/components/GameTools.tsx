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
 const [intro,beginner,first,sign,gesture,settings] = guides[language];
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
   {id:"beginner",name:beginnerTitle,copy:{...short(beginnerTitle,beginnerOverview),sections:[[game.sections[0][0],first]]}},
   {id:"sound",name:soundTitle,copy:aboutBornholmslek[language],media:"sound"},
   {id:"sign",name:sign,copy:{...short(sign,signOverview),sections:[[game.sections[0][0],gesture]]}},
   ...(canTeach?[{id:"teacher" as const,name:title,copy:teacher,media:language==="sv"?"teacher" as const:undefined}]:[]),
   {id:"settings",name:settings,copy:{...game,title:settings,intro:settingsOverview,sections:game.sections.slice(1,3)}}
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
