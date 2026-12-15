import {useEffect, useId, useRef, useState} from 'react';
import QRCode from 'qrcode';
import {Share2, Copy, QrCode} from 'lucide-react';
import type {ContentLanguage} from '@/content/validation';
import {categoryShareUrl, soundShareUrl, type SharedSignSettings, type SharedExerciseSettings} from '@/utils/categorySharing';
import type {SoundCategorySelection} from './SoundPlayModePicker';

const copy = {
 da: ['Del valgte kategorier','Kopiér link','Linket er kopieret!','Kopiér linket i feltet nedenfor.','Gæt ord, øv stavning, og lær sprog med ledetråde. Spil disse kategorier:'],
 sv: ['Dela valda kategorier', 'Kopiera länk', 'Länken är kopierad!', 'Kopiera länken i fältet nedan.', 'Gissa ord, träna stavning och lär dig språk med ledtrådar. Spela med de här kategorierna:'],
 en: ['Share selected categories', 'Copy link', 'Link copied!', 'Copy the link in the field below.', 'Guess words, practise spelling and learn languages with clues. Play these categories:'],
 sr: ['Подели изабране категорије', 'Копирај линк', 'Линк је копиран!', 'Копирај линк из поља испод.', 'Погађај речи, вежбај правопис и учи језике уз наговештаје. Играј ове категорије:'],
 de: ['Gewählte Kategorien teilen', 'Link kopieren', 'Link kopiert!', 'Kopiere den Link im Feld unten.', 'Errate Wörter, übe Rechtschreibung und lerne Sprachen mit Hinweisen. Spiele diese Kategorien:'],
 es: ['Compartir categorías elegidas', 'Copiar enlace', '¡Enlace copiado!', 'Copia el enlace del campo inferior.', 'Adivina palabras, practica la ortografía y aprende idiomas con pistas. Juega estas categorías:'],
 fr: ['Partager les catégories choisies', 'Copier le lien', 'Lien copié !', 'Copie le lien dans le champ ci-dessous.', 'Devine des mots, travaille l’orthographe et apprends des langues avec des indices. Joue avec ces catégories :'],
 'zh-Hans': ['分享所选类别', '复制链接', '链接已复制！', '请复制下方输入框中的链接。', '根据提示猜词、练习拼写并学习语言。来玩这些类别：'],
 ja: ['選んだカテゴリーを共有', 'リンクをコピー', 'コピーしました！', '下の欄のリンクをコピーしてください。', 'ヒントで言葉を当て、つづりや外国語を学ぼう。このカテゴリーで遊ぼう：'],
 ko: ['선택한 카테고리 공유', '링크 복사', '링크가 복사되었어요!', '아래 칸의 링크를 복사해 주세요.', '힌트로 단어를 맞히고 철자와 언어를 배워요. 이 카테고리로 함께 해요:'],
} satisfies Partial<Record<ContentLanguage, string[]>>;

export default function ShareCategories({language, support, ids, label, disabled, destinationPath, signDefaults, soundSelections, exerciseSettings}: {
 language: ContentLanguage; support: ContentLanguage; ids: string[]; label: string; disabled?: boolean; destinationPath?: string; signDefaults?: SharedSignSettings; soundSelections?: readonly SoundCategorySelection[]; exerciseSettings?: SharedExerciseSettings;
}) {
 const [signSettings, setSignSettings] = useState(signDefaults);
 const settings = signDefaults ? signSettings ?? signDefaults : undefined;
 const [allowBeginnerLevels,setAllowBeginnerLevels] = useState(false);
 const [allowLanguageChange,setAllowLanguageChange] = useState(false);
 const shareSettings = {...exerciseSettings, allowLanguageChange};
 const beginner = soundSelections?.length===1 && soundSelections[0].mode==='beginner';
 const url = soundSelections ? (soundSelections.length ? soundShareUrl(window.location.origin,language,support,soundSelections,destinationPath,beginner && allowBeginnerLevels,beginner ? shareSettings : {allowLanguageChange}) : '') : ids.length ? categoryShareUrl(window.location.origin, language, support, ids, destinationPath, settings, shareSettings) : '';
 const sv = language === 'sv';
 return <>
  {beginner && <fieldset className="w-full space-y-2 rounded-xl border p-3 text-sm">
   <legend className="px-1 font-semibold">{sv ? 'Inställningar som följer med vid delning' : 'Settings included when sharing'}</legend>
   <label className="flex items-center gap-2"><input type="checkbox" checked={allowBeginnerLevels} onChange={event=>setAllowBeginnerLevels(event.target.checked)}/>{sv ? 'Tillåt ändring av svårighetsgrad' : 'Allow difficulty changes'}</label>
   <p className="text-muted-foreground">{sv ? 'Om rutan inte är ikryssad är svårighetsgraden låst för den som spelar.' : 'If the box is not checked, the difficulty level is locked for the player.'}</p>
  </fieldset>}
  {!soundSelections && settings && <fieldset className="w-full space-y-2 rounded-xl border p-3 text-sm">
   <legend className="px-1 font-semibold">{sv ? 'Inställningar som följer med vid delning' : 'Settings included when sharing'}</legend>
   <label className="flex items-center gap-2">
    <input type="checkbox" checked={settings.withoutFailure}
      onChange={event => setSignSettings({...settings, withoutFailure: event.target.checked})} />
    {sv ? 'Spela utan att kunna få fel' : 'Play without counting mistakes'}
   </label>
   {settings.withoutFailure ? (
    <p className="text-muted-foreground">{sv ? 'Blomman behåller alla sex blad.' : 'The flower keeps all six petals.'}</p>
   ) : <label className="flex items-center justify-between gap-2">
    {sv ? 'Antal tillåtna fel' : 'Allowed mistakes'}
    <select className="rounded-md border bg-background px-2 py-1" value={settings.maxWrong} disabled={settings.withoutFailure}
      onChange={event => setSignSettings({...settings, maxWrong: Number(event.target.value)})}>
     {Array.from({length: 12}, (_, index) => index + 1).map(count => <option key={count} value={count}>{count}</option>)}
    </select>
   </label>}
   <label className="flex items-center gap-2">
    <input type="checkbox" checked={!!settings.locked} onChange={event => setSignSettings({...settings, locked: event.target.checked})} />
    {sv ? 'Lås felläget för den som spelar' : 'Lock mistake settings for the player'}
   </label>
   <label className="flex items-center gap-2">
    <input type="checkbox" checked={!!settings.allowDifficultyChange}
      onChange={event => setSignSettings({...settings, allowDifficultyChange: event.target.checked})} />
    {sv ? 'Tillåt ändring av svårighetsgrad' : 'Allow difficulty changes'}
   </label>
   <p className="text-muted-foreground">{sv
    ? 'Om rutan inte är ikryssad är svårighetsgraden låst för den som spelar. Övning, språk och de här inställningarna följer med i både länken och QR-koden.'
    : 'If the box is not checked, the difficulty level is locked for the player. The exercise, languages and these settings are included in both the link and QR code.'}</p>
  </fieldset>}
  <fieldset className="w-full space-y-2 rounded-xl border p-3 text-sm">
   <label className="flex items-center gap-2"><input type="checkbox" checked={allowLanguageChange} onChange={event=>setAllowLanguageChange(event.target.checked)}/>{sv ? 'Tillåt ändring av språk' : 'Allow language changes'}</label>
   <p className="text-muted-foreground">{sv ? 'Om rutan inte är ikryssad är språkvalen låsta för den som spelar. Övningen startar alltid med de valda språken.' : 'If the box is not checked, language choices are locked for the player. The exercise always starts with the selected languages.'}</p>
  </fieldset>
  <ShareCategoryLink key={url} language={language} url={url} label={label} disabled={disabled}/>
 </>;
}

function ShareCategoryLink({language, url, label, disabled}: {
 language: ContentLanguage; url: string; label: string; disabled?: boolean;
}) {
 const [qr, setQr] = useState('');
 const [qrError, setQrError] = useState(false);
 const [expanded, setExpanded] = useState(false);
 const [status, setStatus] = useState('');
 const panelId = useId();
 const request = useRef(0);
 useEffect(() => () => { request.current++; }, []);
 const t = copy[language] ?? copy.en;
 const share = async () => {
  const current = ++request.current;
  setExpanded(true); setStatus('');
  if (!navigator.share) return;
  try { await navigator.share({title: `Blomkampen – ${label}`, text: `${t[4]} ${label}`, url}); }
  catch (error) {
   const cancelled = error !== null && typeof error === 'object' && 'name' in error && error.name === 'AbortError';
   if (request.current === current && !cancelled) setStatus(t[3]);
  }
 };
 const qrLabel = language === 'sv' ? 'Visa QR-kod' : 'Show QR code';
 const showQr = async () => {
  setExpanded(true);
  setQrError(false);
  try {
   setQr(await QRCode.toDataURL(url, { width: 360, margin: 4, errorCorrectionLevel: 'M' }));
  } catch {
   setQrError(true);
  }
 };
 const copyLink = async () => {
  const current = ++request.current;
  setStatus('');
  try { await navigator.clipboard.writeText(url); if (request.current === current) setStatus(t[2]); }
  catch { if (request.current === current) setStatus(t[3]); }
 };
 return <div className="w-full min-w-0 space-y-2">
  <button type="button" aria-expanded={expanded && !disabled} aria-controls={expanded && !disabled ? panelId : undefined} className="category-choice w-full justify-center gap-2" disabled={disabled || !url} onClick={share}><Share2 size={18} aria-hidden="true"/>{t[0]}</button>
  <button type="button" className="category-choice w-full justify-center gap-2" disabled={disabled || !url} onClick={showQr}><QrCode size={18} aria-hidden="true"/>{qrLabel}</button>
  {expanded && !disabled && <div id={panelId} className="space-y-2">
   <input aria-label={t[1]} readOnly value={url} onFocus={e => e.target.select()} className="w-full min-w-0 rounded-lg border bg-background p-2 text-sm"/>
   <button type="button" onClick={copyLink} className="category-choice w-full justify-center gap-2"><Copy size={16} aria-hidden="true"/>{t[1]}</button>
   {qr && <figure className="text-center">
    <img src={qr} alt={qrLabel + ' · ' + label} className="mx-auto w-full max-w-[220px]" />
    <a href={qr} download="blomkampen-kategori.png" className="underline">{language === 'sv' ? 'Spara QR-kod' : 'Save QR code'}</a>
   </figure>}
   {qrError && <p role="alert">{language === 'sv' ? 'QR-koden kunde inte skapas. Du kan kopiera länken.' : 'The QR code could not be created. You can copy the link.'}</p>}
   <p role="status" className="text-sm">{status}</p>
  </div>}
 </div>;
}
