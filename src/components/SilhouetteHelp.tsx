import { silhouetteAssets, type SilhouetteId } from '@/content/silhouettes';
import type { ContentLanguage } from '@/content/validation';
import { ZoomableSignImage } from './HandAlphabetLetter';
import './SilhouetteHelp.css';

export const silhouetteLabels: Record<ContentLanguage, { offer: string; image: string; dismiss: string }> = {
  sv: { offer: 'Visa en siluett av ordet', image: 'Siluett som ledtråd till ordet', dismiss: 'Stäng siluettledtråden' },
  en: { offer: 'Show a silhouette?', image: 'Silhouette clue for the word', dismiss: 'Close the silhouette offer' },
  sr: { offer: 'Прикажи силуету?', image: 'Силуета као наговештај за реч', dismiss: 'Затвори понуду силуете' },
  de: { offer: 'Silhouette zeigen?', image: 'Silhouette als Hinweis auf das Wort', dismiss: 'Silhouetten-Angebot schließen' },
  es: { offer: '¿Ver una silueta?', image: 'Silueta como pista de la palabra', dismiss: 'Cerrar la oferta de silueta' },
  fi: { offer: 'Näytä siluetti?', image: 'Siluetti sanan vihjeenä', dismiss: 'Sulje siluettivihje' },
  da: { offer: 'Vis en silhuet?', image: 'Silhuet som ledetråd til ordet', dismiss: 'Luk silhuettilbuddet' },
  nb: { offer: 'Vis en silhuett?', image: 'Silhuett som hint til ordet', dismiss: 'Lukk silhuettilbudet' },
  fr: { offer: 'Voir une silhouette ?', image: 'Silhouette pour deviner le mot', dismiss: 'Fermer la proposition de silhouette' },
  'zh-Hans': { offer: '显示剪影？', image: '帮助猜词的剪影', dismiss: '关闭剪影提示' },
  ja: { offer: 'シルエットを見る？', image: '言葉のヒントになるシルエット', dismiss: 'シルエットのヒントを閉じる' },
  ko: { offer: '실루엣을 볼까요?', image: '단어를 맞히기 위한 실루엣 힌트', dismiss: '실루엣 힌트 닫기' },
};

interface Props {
  id: SilhouetteId;
  revealed: boolean;
  language: ContentLanguage;
  onAccept: () => void;
  onUnavailable: () => void;
  onDismiss: () => void;
}

export default function SilhouetteHelp({ id, revealed, language, onAccept, onUnavailable, onDismiss }: Props) {
  const labels = silhouetteLabels[language];
  return <div className="silhouette-help" data-testid="silhouette-help">
    {revealed
      ? <div className="silhouette-help__picture" role="status">
          <ZoomableSignImage src={silhouetteAssets[id]} alt={labels.image} title={labels.image} zoomAlt={labels.image}
            silhouetteZoom compactZoom triggerClassName="h-full w-full" width={104} height={104}
            style={id === 's143' ? { transform: 'scale(1.25)' } : id === 's47' ? { transform: 'scale(1.2)' } : undefined}
            draggable={false} onError={onUnavailable} />
        </div>
      : <><button type="button" className="silhouette-help__offer" aria-label={labels.offer} onClick={onAccept}>
          <span className="silhouette-help__icon" aria-hidden="true">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M3 12s3-7 9-7 9 7 9 7-3 7-9 7-9-7-9-7Z" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="12" cy="12" r="3" fill="currentColor" />
          </svg>
          </span>
          <span className="silhouette-help__label">{language === 'sv'
            ? <><span>Visa en</span><span>siluett</span><span className="silhouette-help__detail">av ordet</span></>
            : labels.offer}</span>
        </button>
        <button type="button" className="silhouette-help__dismiss" aria-label={labels.dismiss} onClick={onDismiss}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18" /></svg>
        </button></>}
  </div>;
}
