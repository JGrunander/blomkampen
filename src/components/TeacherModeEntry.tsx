import "./TeacherModeEntry.css";
import { useRef, useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import * as Dialog from '@radix-ui/react-dialog';
import { Link } from 'react-router-dom';
import { ChevronRight, LogIn } from 'lucide-react';
import TitleFlower from './TitleFlower';
import { GameInfoDialog, InfoSymbol } from './GameInfoDialog';
import { teacherInfo } from '@/content/aboutTeacher';
import { teacherText } from '@/content/teacherLocale';
import type { ContentLanguage } from '@/content/validation';

export function TeacherModeEntry({ language, colors, onInfoOpenChange }: {
 language: ContentLanguage; colors: string[]; onInfoOpenChange: (open: boolean) => void;
}) {
 const [expanded, setExpanded] = useState(false);
 const [infoOpen, setInfoOpen] = useState(false);
 const triggerRef = useRef<HTMLButtonElement>(null);
 const openingInfo = useRef(false);
 const label = teacherText(language, 'title');
 const copy = teacherInfo(language);
 const changeInfo = (open: boolean) => { setInfoOpen(open); onInfoOpenChange(open); };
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
     onCloseAutoFocus={event => { if (openingInfo.current) { event.preventDefault(); openingInfo.current = false; } }}>
     <button type="button" className="teacher-entry-info" onClick={() => {
      openingInfo.current = true; setExpanded(false); changeInfo(true);
     }}><InfoSymbol className="teacher-info-symbol" /><span>{copy.title}</span><ChevronRight aria-hidden="true" className="teacher-entry-chevron" /></button>
     <Link to={`/larare?lang=${language}`} className="teacher-entry-open"><LogIn aria-hidden="true" /><span>{copy.open}</span><ChevronRight aria-hidden="true" className="teacher-entry-chevron" /></Link>
    </Popover.Content>
   </Popover.Portal>
  </Popover.Root>
  <Dialog.Root open={infoOpen} onOpenChange={changeInfo}>
   <GameInfoDialog copy={copy} language={language} onCloseAutoFocus={event => {
    event.preventDefault(); triggerRef.current?.focus();
   }} />
  </Dialog.Root>
 </>;
}
