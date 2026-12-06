import { useEffect, useRef } from 'react';
import { Info, X } from 'lucide-react';
import type { ContentLanguage } from '@/content/validation';

const conjunctions: Record<ContentLanguage, string> = {
  sv: 'och', en: 'and', sr: 'и', de: 'und', es: 'y', 'zh-Hans': '、',
  ja: '、', ko: '、', fr: 'et', fi: 'ja', nb: 'og', da: 'og',
};

const closeLabels: Record<ContentLanguage, string> = {
  sv: 'Stäng meddelandet',
  en: 'Close message',
  sr: 'Затвори поруку',
  de: 'Meldung schließen',
  es: 'Cerrar mensaje',
  'zh-Hans': '关闭提示',
  ja: 'メッセージを閉じる',
  ko: '메시지 닫기',
  fr: 'Fermer le message',
  fi: 'Sulje viesti',
  nb: 'Lukk meldingen',
  da: 'Luk beskeden',
};

function formatList(language: ContentLanguage, values: readonly string[]): string {
  if (values.length < 2) return values[0] ?? '';
  const conjunction = conjunctions[language];
  if (language === 'zh-Hans' || language === 'ja' || language === 'ko') return values.join(conjunction);
  if (values.length === 2) return `${values[0]} ${conjunction} ${values[1]}`;
  return `${values.slice(0, -1).join(', ')} ${conjunction} ${values[values.length - 1]}`;
}

export function automaticWordLevelMessage(
  language: ContentLanguage,
  levels: readonly string[],
  selections: readonly string[],
): string {
  const level = formatList(language, levels);
  const selection = formatList(language, selections);
  const hasSelection = selection.length > 0;
  const plural = levels.length > 1;

  switch (language) {
    case 'sv':
      return hasSelection
        ? `Svårighetsnivå${plural ? 'erna' : ''} ${level} blev aktiverad${plural ? 'e' : ''} genom valet av ${selection}.`
        : `Svårighetsnivå${plural ? 'erna' : ''} ${level} blev aktiverad${plural ? 'e' : ''} för ditt val.`;
    case 'en':
      return hasSelection
        ? `The ${level} difficulty level${plural ? 's were' : ' was'} activated by selecting ${selection}.`
        : `The ${level} difficulty level${plural ? 's were' : ' was'} activated for your selection.`;
    case 'sr':
      return hasSelection
        ? `${plural ? 'Нивои тежине' : 'Ниво тежине'} ${level} ${plural ? 'су укључени' : 'је укључен'} због избора ${selection}.`
        : `${plural ? 'Нивои тежине' : 'Ниво тежине'} ${level} ${plural ? 'су укључени' : 'је укључен'} за твој избор.`;
    case 'de':
      return hasSelection
        ? `Durch die Auswahl ${selection} ${plural ? 'wurden die Schwierigkeitsstufen' : 'wurde die Schwierigkeitsstufe'} ${level} aktiviert.`
        : `${plural ? 'Die Schwierigkeitsstufen' : 'Die Schwierigkeitsstufe'} ${level} ${plural ? 'wurden' : 'wurde'} für deine Auswahl aktiviert.`;
    case 'es':
      return hasSelection
        ? `La selección ${selection} activó ${plural ? 'los niveles de dificultad' : 'el nivel de dificultad'} ${level}.`
        : `Se ${plural ? 'activaron los niveles de dificultad' : 'activó el nivel de dificultad'} ${level} para tu selección.`;
    case 'zh-Hans':
      return hasSelection ? `选择${selection}后，已启用${level}难度。` : `已为你的选择启用${level}难度。`;
    case 'ja':
      return hasSelection ? `${selection}を選んだため、難易度「${level}」が有効になりました。` : `選択内容に合わせて、難易度「${level}」が有効になりました。`;
    case 'ko':
      return hasSelection ? `${selection} 선택으로 ${level} 난이도가 활성화되었습니다.` : `선택한 내용에 맞게 ${level} 난이도가 활성화되었습니다.`;
    case 'fr':
      return hasSelection
        ? `${plural ? 'Les niveaux de difficulté' : 'Le niveau de difficulté'} ${level} ${plural ? 'ont été activés' : 'a été activé'} après la sélection de ${selection}.`
        : `${plural ? 'Les niveaux de difficulté' : 'Le niveau de difficulté'} ${level} ${plural ? 'ont été activés' : 'a été activé'} pour ta sélection.`;
    case 'fi':
      return hasSelection
        ? `${selection} valittiin, joten vaikeustaso ${level} otettiin käyttöön.`
        : `Vaikeustaso ${level} otettiin käyttöön valintasi perusteella.`;
    case 'nb':
      return hasSelection
        ? `Vanskelighetsnivået ${level} ble aktivert fordi ${selection} ble valgt.`
        : `Vanskelighetsnivået ${level} ble aktivert for valget ditt.`;
    case 'da':
      return hasSelection
        ? `Sværhedsgraden ${level} blev aktiveret, fordi ${selection} blev valgt.`
        : `Sværhedsgraden ${level} blev aktiveret for dit valg.`;
  }
}

interface AutomaticWordLevelNoticeProps {
  language: ContentLanguage;
  levels: readonly string[];
  selections: readonly string[];
  onClose: () => void;
  suspended?: boolean;
}

export default function AutomaticWordLevelNotice({
  language,
  levels,
  selections,
  onClose,
  suspended = false,
}: AutomaticWordLevelNoticeProps) {
  const noticeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (suspended) return;
    const timer = window.setTimeout(onClose, 10000);
    const dismissOutside = (event: PointerEvent) => {
      const notice = noticeRef.current;
      if (notice && event.target instanceof Node && !notice.contains(event.target)) onClose();
    };
    document.addEventListener('pointerdown', dismissOutside, true);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('pointerdown', dismissOutside, true);
    };
  }, [onClose, suspended]);

  if (suspended) return null;

  return (
    <div
      ref={noticeRef}
      role="status"
      aria-live="polite"
      className="absolute bottom-[calc(100%+0.25rem)] left-1/2 z-[120] flex w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2 items-start gap-2 rounded-2xl border border-purple-300 bg-purple-100 px-3 py-2.5 text-sm font-semibold leading-snug text-purple-950 shadow-xl sm:text-base"
    >
      <Info aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-purple-800" />
      <p className="min-w-0 flex-1 text-left">
        {automaticWordLevelMessage(language, levels, selections)}
      </p>
      <button
        type="button"
        aria-label={closeLabels[language]}
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-purple-950 hover:bg-purple-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-700"
        onClick={onClose}
      >
        <X aria-hidden="true" size={18} />
      </button>
    </div>
  );
}
