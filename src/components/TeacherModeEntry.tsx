import "./TeacherModeEntry.css";
import { useRef, useState, type CSSProperties } from 'react';
import * as Popover from '@radix-ui/react-popover';
import * as Dialog from '@radix-ui/react-dialog';
import { Link } from 'react-router-dom';
import { ChevronRight, LogIn, PlayCircle } from 'lucide-react';
import TitleFlower from './TitleFlower';
import { GameInfoDialog, InfoSymbol } from './GameInfoDialog';
import { teacherInfo } from '@/content/aboutTeacher';
import { teacherText } from '@/content/teacherLocale';
import type { ContentLanguage } from '@/content/validation';

export function TeacherModeEntry({ language, colors, panelScale = 1, onInfoOpenChange }: {
 language: ContentLanguage; colors: string[]; panelScale?: number; onInfoOpenChange: (open: boolean) => void;
}) {
 const [expanded, setExpanded] = useState(false);
 const [help, setHelp] = useState<'text' | 'video' | null>(null);
 const triggerRef = useRef<HTMLButtonElement>(null);
 const openingHelp = useRef(false);
 const label = teacherText(language, 'title');
 const copy = teacherInfo(language);
 const swedish = language === 'sv';
 const videoTitle = swedish ? 'Se video om Lärarläget' : 'Watch the teacher mode video';
 const openHelp = (view: 'text' | 'video') => {
  openingHelp.current = true;
  setExpanded(false);
  setHelp(view);
  onInfoOpenChange(true);
 };
 const closeHelp = (open: boolean) => {
  if (!open) {
   setHelp(null);
   onInfoOpenChange(false);
  }
 };
 return <>
  <Popover.Root open={expanded} onOpenChange={setExpanded}>
   <Popover.Trigger asChild>
    <button ref={triggerRef} type="button" className="teacher-flower-trigger title-size-trigger title-size-trigger-right relative pointer-events-auto" aria-label={label}>
     <TitleFlower colors={colors} />
     <span aria-hidden="true" className="teacher-flower-letter">{Array.from(label)[0]}</span>
    </button>
   </Popover.Trigger>
   <Popover.Portal>
    <Popover.Content className="teacher-entry-choices" side="bottom" align="end" sideOffset={8} collisionPadding={12}
     style={{ '--teacher-panel-scale': panelScale } as CSSProperties}
     onCloseAutoFocus={event => { if (openingHelp.current) { event.preventDefault(); openingHelp.current = false; } }}>
     <button type="button" className="teacher-entry-info" onClick={() => openHelp('text')}><InfoSymbol className="teacher-info-symbol" /><span>{copy.title}</span><ChevronRight aria-hidden="true" className="teacher-entry-chevron" /></button>
     <button type="button" className="teacher-entry-info" onClick={() => openHelp('video')}>
      <PlayCircle aria-hidden="true" className="teacher-info-symbol" /><span>{videoTitle}</span><ChevronRight aria-hidden="true" className="teacher-entry-chevron" />
     </button>
     <Link to={`/larare?lang=${language}`} className="teacher-entry-open"><LogIn aria-hidden="true" /><span>{copy.open}</span><ChevronRight aria-hidden="true" className="teacher-entry-chevron" /></Link>
    </Popover.Content>
   </Popover.Portal>
  </Popover.Root>
  <Dialog.Root open={help !== null} onOpenChange={closeHelp}>
   <GameInfoDialog
    copy={help === 'video' ? {
     title: videoTitle,
     back: swedish ? 'Tillbaka till spelet' : 'Back to the game',
     intro: swedish
      ? 'På 30 sekunder visar filmen hur du skapar en ordlista, lägger till ord och ledtrådar och delar övningen med klassen.'
      : 'This 30-second video shows how to create a word list, add clues and share the exercise with your class. The video text is in Swedish.',
     sections: [],
    } : copy}
    language={help === 'video' && !swedish ? 'en' : language}
    onCloseAutoFocus={event => {
     event.preventDefault(); triggerRef.current?.focus();
    }}>
    {help === 'video' && <video controls autoPlay playsInline preload="metadata" aria-label={videoTitle}
     className="aspect-video w-full rounded-xl bg-[#fff8ed]">
     <source src={`${import.meta.env.BASE_URL}lararlage-demo.mp4`} type="video/mp4" />
    </video>}
   </GameInfoDialog>
  </Dialog.Root>
 </>;
}
