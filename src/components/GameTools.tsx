import { teacherPath } from '@/utils/launchEdition';
import { lazy, Suspense, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Link } from "react-router-dom";
import GameToolPanels from "./GameToolPanels";
import { GameInfoDialog } from "./GameInfoDialog";
import { WordGameDemo } from "./WordGameDemo";
import { teacherInfo } from "@/content/aboutTeacher";
import { teacherText } from "@/content/teacherLocale";
import { aboutBornholmslek, aboutGame } from "@/content/aboutGame";
import { gameTitles } from "@/content/gameLocale";
import { soundPlayDisplayName } from "@/content/soundPlayDisplayName";
import type { ContentLanguage } from "@/content/validation";
import type { AboutStart } from "./AboutHub";

const AboutHub = lazy(() => import("./AboutHub"));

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

export default function GameTools({language, onActiveChange, zoom, canTeach, launchEdition, onStart}: {
 onStart?: (game:AboutStart)=>void;
 launchEdition?: boolean;
 language:ContentLanguage; onActiveChange:(active:boolean)=>void; zoom:()=>void; canTeach:boolean;
}) {
 const [about,read,video,size] = labels[language];
 const teacher = teacherInfo(language);
 const title = teacherText(language,"title");
 const opener = useRef<HTMLButtonElement | null>(null);
 const [hub,setHub] = useState(false);
 // While Om spelet is open the settings menu must not close itself: that would close the page too.
 const changeHub = (open:boolean) => { setHub(open); onActiveChange(open); };
 const [article,setArticle] = useState<number|null>(null);
 const [intro,beginner,first,sign,gesture,settings] = guides[language] ?? guides.en;
 // Swedish and English open AboutHub; the rows below belong to the other languages.
 const game = aboutGame[language] ?? aboutGame.en;
 const short = (name:string, body:string) => ({name,copy:{title:name,back:game.back,intro:body,sections:[]}});
 const rows = [
   short(intro,game.intro),
   {name:gameTitles[language],copy:game},
   short(gameTitles[language]+" · "+beginner,first),
   {name:soundPlayDisplayName(language),copy:aboutBornholmslek[language] ?? aboutBornholmslek.en},
   short(sign,gesture),
   ...(canTeach?[{name:title,copy:teacher}]:[]),
   {name:settings,copy:{...game,title:settings,sections:game.sections.slice(1,3)}}
 ];
 return <GameToolPanels onActiveChange={key=>onActiveChange(key!==null)}
  about={language==="sv" || language==="en" ? {label:about,onOpen:()=>{opener.current=document.activeElement as HTMLButtonElement;setHub(true)},
   content:<Dialog.Root open={hub} onOpenChange={changeHub}>{hub && <Suspense fallback={null}>
    <AboutHub language={language} canTeach={canTeach} teacherLink={teacherPath(language,launchEdition)} onStart={onStart ?? (()=>changeHub(false))}
     onClose={()=>changeHub(false)} onCloseAutoFocus={event=>{event.preventDefault();opener.current?.focus()}}/>
   </Suspense>}</Dialog.Root>} : {label:about,content:<Dialog.Root open={article!==null} onOpenChange={open=>{if(!open)setArticle(null)}}>
   {rows.map(({name,copy},i)=><div key={i} className="flex flex-wrap items-center gap-2 border-t px-2 text-sm">
    <strong className="flex-1">{name}</strong>
    {copy && <button type="button" className="min-h-11 underline" aria-label={read+" "+name} data-guide-index={i} onClick={e=>{opener.current=e.currentTarget;setArticle(i)}}>{read}</button>}
    {(i===0 || i===3) && <WordGameDemo language={language} soundPlay={i===3}><button type="button" className="min-h-11 underline" aria-label={video+" "+name}>{video}{i===0 ? " (SV)" : ""}</button></WordGameDemo>}
    {copy===teacher && <Dialog.Root>
      <Dialog.Trigger asChild><button type="button" className="min-h-11 underline" aria-label={video+" "+name+" (SV)"}>{video} (SV)</button></Dialog.Trigger>
      <Dialog.Portal><Dialog.Overlay className="game-about-overlay"/><Dialog.Content className="game-about-panel" aria-describedby={undefined}>
       <Dialog.Title>{title} (SV)</Dialog.Title><Dialog.Close className="min-h-11">{teacher.back}</Dialog.Close>
       <video controls autoPlay playsInline className="w-full" src={import.meta.env.BASE_URL+"lararlage-demo.mp4"}/>
      </Dialog.Content></Dialog.Portal>
    </Dialog.Root>}
   </div>)}
   {article!==null && rows[article]?.copy && <GameInfoDialog onCloseAutoFocus={event=>{event.preventDefault();opener.current?.focus()}} language={language} copy={rows[article].copy!}/>}
  </Dialog.Root>}}
  teacher={canTeach?{label:title,content:<Link className="block p-3 underline" to={teacherPath(language,launchEdition)}>{teacher.open}</Link>}:undefined}
  zoom={{label:size,content:<button className="w-full p-3 underline" type="button" onClick={zoom}>{size}</button>}}/>;
}
