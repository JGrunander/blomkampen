import { soundPlayDisplayName } from '@/content/soundPlayDisplayName';
import { usePortraitTitleFit } from '@/hooks/usePortraitTitleFit';
import { gameTitles } from '@/content/gameLocale';
import type { ContentLanguage } from '@/content/validation';

export function GameAbout({ language, soundPlay = false, expressions = false, beginner = false }: {
 /** Blomkampen för nybörjare keeps the name of the main game. */
 beginner?: boolean;
 expressions?: boolean;
 language: ContentLanguage; soundPlay?: boolean;
 open?: boolean; onOpenChange?: (open: boolean) => void; studentView?: boolean;
}) {
 const title = expressions ? (language === 'sv' ? 'UTTRYCK' : 'PHRASES') : soundPlay && !beginner ? soundPlayDisplayName(language).toLocaleUpperCase() : gameTitles[language];
 const titleRef = usePortraitTitleFit<HTMLHeadingElement>(title, soundPlay);
 return <div className="parklek-title game-about-trigger game-about-title">
  <h1 ref={titleRef} aria-label={title}>
   {Array.from(title).map((ch,i) => <span key={i} aria-hidden="true" className={ch === ' ' ? 'title-space' : undefined}>{ch}</span>)}
  </h1>
 </div>;
}
