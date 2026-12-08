import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Link } from "react-router-dom";
import GameToolPanels from "./GameToolPanels";
import { GameInfoDialog } from "./GameInfoDialog";
import { WordGameDemo } from "./WordGameDemo";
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
} satisfies Record<ContentLanguage,string[]>;

export default function GameTools({language, onActiveChange, zoom, canTeach}: {
 language:ContentLanguage; onActiveChange:(active:boolean)=>void; zoom:()=>void; canTeach:boolean;
}) {
 const [about,read,video,size] = labels[language];
 const teacher = teacherInfo(language);
 const title = teacherText(language,"title");
 const [article,setArticle] = useState<number|null>(null);
 const rows = [
   {name:gameTitles[language],copy:language==="sv"?aboutSwedishWordGame:aboutGame[language]},
   {name:soundPlayDisplayName(language),copy:aboutBornholmslek[language]},
   ...(canTeach?[{name:title,copy:teacher}]:[])
 ];
 return <GameToolPanels onActiveChange={key=>onActiveChange(key!==null)}
  about={{label:about,content:<Dialog.Root open={article!==null} onOpenChange={open=>{if(!open)setArticle(null)}}>
   {rows.map(({name,copy},i)=><div key={i} className="flex flex-wrap items-center gap-2 border-t px-2 text-sm">
    <strong className="flex-1">{name}</strong>
    {copy && <button type="button" className="min-h-11 underline" aria-label={read+" "+name} onClick={()=>setArticle(i)}>{read}</button>}
    {i<2 && <WordGameDemo language={language} soundPlay={i===1}><button type="button" className="min-h-11 underline" aria-label={video+" "+name}>{video}</button></WordGameDemo>}
   </div>)}
   {article!==null && rows[article]?.copy && <GameInfoDialog language={language} copy={rows[article].copy!}/>}
  </Dialog.Root>}}
  teacher={canTeach?{label:title,content:<Link className="block p-3 underline" to={"/larare?lang="+language}>{teacher.open}</Link>}:undefined}
  zoom={{label:size,content:<button className="w-full p-3 underline" type="button" onClick={zoom}>{size}</button>}}/>;
}
