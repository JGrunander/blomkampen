import './AboutHub.css';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { aboutLabels, aboutPages, filmPicture, stepPicture, type AboutLanguage, type AboutPage } from '@/content/aboutPages';
import { LocalSoundDemo } from './WordGameDemo';

type View = { kind: 'home' } | { kind: 'whole' } | { kind: 'read' | 'film'; page: AboutPage } | { kind: 'big'; page: AboutPage; step: number };
export type AboutStart = 'game' | 'soundPlay' | 'beginner' | 'sign';
/** The films about the game and about teacher mode are made in both languages. */
const filmFor = (page: AboutPage, language: AboutLanguage) =>
  page === 'game' ? `sa-spelar-du-${language}.mp4` : page === 'teacher' ? `lararfilm-${language}.mp4` : undefined;
const filmLength = (page: AboutPage, language: AboutLanguage) => ({
  game: { sv: '0:22', en: '0:19' }, teacher: { sv: '2:42', en: '2:35' },
} as Partial<Record<AboutPage, Record<AboutLanguage, string>>>)[page]?.[language] ?? '0:30';

/** "Om spelet" in Swedish and English: cards, illustrated steps and one step at a time for a big screen. */
export default function AboutHub({ language, canTeach, teacherLink, onStart, onClose, onCloseAutoFocus }: {
  language: AboutLanguage; canTeach: boolean; teacherLink: string;
  /** Starts the game. A shared exercise only closes the information and goes on. */
  onStart: (game: AboutStart) => void; onClose: () => void; onCloseAutoFocus?: (event: Event) => void;
}) {
  const t = aboutLabels[language];
  const [view, setView] = useState<View>({ kind: 'home' });
  const heading = useRef<HTMLHeadingElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const opener = useRef<string | null>(null);
  const steps = view.kind === 'home' || view.kind === 'whole' ? [] : aboutPages[language][view.page].steps;
  const film = view.kind === 'film' ? filmFor(view.page, language) : undefined;
  const place = view.kind === 'home' || view.kind === 'whole' ? view.kind : `${view.kind}-${view.page}`;

  useEffect(() => {
    if (body.current) body.current.scrollTop = 0;
    const back = place === 'home' && opener.current ? body.current?.querySelector<HTMLElement>(`[data-about="${opener.current}"]`) : null;
    (back ?? heading.current)?.focus();
    back?.scrollIntoView?.({ block: 'center' });
  }, [place]);

  const open = (kind: 'read' | 'film', page: AboutPage) => { opener.current = `${kind}-${page}`; setView({ kind, page }); };
  const back = () => setView(view.kind === 'big' ? { kind: 'read', page: view.page } : { kind: 'home' });
  const go = (change: number) => setView(now => now.kind === 'big'
    ? { ...now, step: Math.min(steps.length - 1, Math.max(0, now.step + change)) } : now);

  const card = (page: AboutPage) => {
    const [name, note] = t.pages[page];
    return <article className="about-card" key={page}>
      <button type="button" className="about-film" data-film={page} onClick={() => open('film', page)} aria-label={`${t.film}: ${name}`} tabIndex={-1} aria-hidden="true">
        <img src={filmPicture(language, page)} alt="" />
        <span className="about-play" /><span className="about-length">{filmLength(page, language)}</span>
      </button>
      <div className="about-card-text">
        <h4>{name}</h4><p>{note}</p>
        <div className="about-buttons">
          <button type="button" className="about-button about-primary" data-about={`film-${page}`} aria-label={`${t.film}: ${name}`} onClick={() => open('film', page)}>{t.film}</button>
          <button type="button" className="about-button" data-about={`read-${page}`} aria-label={`${t.read}: ${name}`} onClick={() => open('read', page)}>{t.read}</button>
        </div>
      </div>
    </article>;
  };
  const openWhole = () => { opener.current = 'film-whole'; setView({ kind: 'whole' }); };
  /** The first thing in the information: one film about everything. */
  const whole = <article className="about-card about-whole">
    <button type="button" className="about-film" data-film="whole" onClick={openWhole} tabIndex={-1} aria-hidden="true">
      <img src={filmPicture(language, 'whole')} alt="" />
      <span className="about-play" /><span className="about-length">{t.whole[2]}</span>
    </button>
    <div className="about-card-text">
      <h4>{t.whole[0]}</h4><p>{t.whole[1]}</p>
      <div className="about-buttons"><button type="button" className="about-button about-primary" data-about="film-whole" aria-label={`${t.film}: ${t.whole[0]}`} onClick={openWhole}>{t.film}</button></div>
    </div>
  </article>;
  const small = (page: AboutPage, symbol: string) => <button type="button" key={page} className="about-small" data-about={`read-${page}`} onClick={() => open('read', page)}>
    <span aria-hidden="true">{symbol}</span><span><strong>{t.pages[page][0]}</strong><small>{t.pages[page][1]}</small></span>
  </button>;

  const start = (page: AboutPage): ReactNode => page === 'teacher'
    ? <Link className="about-button about-primary" to={teacherLink}>{t.openTeacher}</Link>
    : <button type="button" className="about-button about-primary" onClick={() => {
      if (page === 'settings') onClose(); else onStart(page);
    }}>{page === 'settings' ? t.openSettings : t.play}</button>;

  const title = view.kind === 'home' ? t.title : view.kind === 'whole' ? t.whole[0] : t.pages[view.page][0];
  return <Dialog.Portal>
    <Dialog.Overlay className="about-overlay" />
    <Dialog.Content lang={language} className="about-hub" data-view={view.kind} aria-describedby={undefined} onCloseAutoFocus={onCloseAutoFocus}
      onOpenAutoFocus={event => { event.preventDefault(); heading.current?.focus(); }}
      onEscapeKeyDown={event => { if (view.kind !== 'home') { event.preventDefault(); back(); } }}
      onKeyDown={event => {
        if (view.kind !== 'big' || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault(); go(event.key === 'ArrowRight' ? 1 : -1);
      }}>
      <header className="about-top">
        {view.kind !== 'home' && <button type="button" className="about-round" aria-label={t.back} onClick={back}><ArrowLeft aria-hidden="true" /></button>}
        <Dialog.Title ref={heading} tabIndex={-1}>{title}</Dialog.Title>
        <Dialog.Close className="about-round" aria-label={t.close}><X aria-hidden="true" /></Dialog.Close>
      </header>

      <div className="about-body" ref={body} key={view.kind}
        // The long text can be scrolled with the keyboard.
        {...(view.kind === 'read' ? { role: 'region', 'aria-label': title, tabIndex: 0 } : {})}>
        {view.kind === 'home' && <div className="about-width">
          {whole}
          <h3><span aria-hidden="true">🌼</span> {t.pupils}</h3>
          <div className="about-cards">{card('game')}{card('soundPlay')}</div>
          <div className="about-smalls">{small('beginner', '🌸')}{small('sign', '🤟')}{!canTeach && small('settings', '⚙️')}</div>
          {canTeach && <><h3><span aria-hidden="true">🎓</span> {t.teachers}</h3>
            <div className="about-cards">{card('teacher')}<div className="about-smalls about-stack">{small('settings', '⚙️')}</div></div></>}
        </div>}

        {view.kind === 'read' && <div className="about-width about-reading">
          <p className="about-intro">{aboutPages[language][view.page].intro}</p>
          <ol className="about-steps">{steps.map(([name, text], index) => <li key={name}>
            <span className="about-number" data-step={index + 1} aria-hidden="true">{index + 1}</span>
            <div><strong>{name}</strong><p>{text}</p></div>
            <img src={stepPicture(language, view.page, index)} alt="" loading="lazy" />
          </li>)}</ol>
          <h3>{t.more}</h3>
          <div className="about-sections">{aboutPages[language][view.page].sections.map(([name, text]) => <section key={name}><h4>{name}</h4><p>{text}</p></section>)}</div>
        </div>}

        {view.kind === 'whole' && <div className="about-width about-film-view">
          <video controls autoPlay playsInline preload="metadata" aria-label={title}><source src={`${import.meta.env.BASE_URL}sa-fungerar-spelet-${language}.mp4`} type="video/mp4" /></video>
        </div>}

        {view.kind === 'film' && <div className="about-width about-film-view">
          {film
            ? <video controls autoPlay playsInline preload="metadata" aria-label={title}><source src={import.meta.env.BASE_URL + film} type="video/mp4" /></video>
            : <LocalSoundDemo language={language} />}
        </div>}

        {view.kind === 'big' && <div className="about-big">
          <button type="button" className="about-round about-arrow" aria-label={t.previous} disabled={view.step === 0} onClick={() => go(-1)}><ChevronLeft aria-hidden="true" /></button>
          <div className="about-big-step" aria-live="polite">
            <h3><span className="about-number" data-step={view.step + 1} aria-hidden="true">{view.step + 1}</span>{steps[view.step][0]}</h3>
            <div className="about-big-picture"><img src={stepPicture(language, view.page, view.step)} alt="" /></div>
            <p>{steps[view.step][1]}</p>
          </div>
          <button type="button" className="about-round about-arrow about-next" aria-label={t.next} disabled={view.step === steps.length - 1} onClick={() => go(1)}><ChevronRight aria-hidden="true" /></button>
          <div className="about-dots" role="img" aria-label={`${t.step} ${view.step + 1} ${t.of} ${steps.length}`}>{steps.map(([name], index) => <i key={name} data-active={index === view.step || undefined} />)}</div>
        </div>}
      </div>

      {(view.kind === 'read' || view.kind === 'film') && <footer className="about-foot">
        {view.kind === 'read'
          ? <button type="button" className="about-button" onClick={() => setView({ kind: 'big', page: view.page, step: 0 })}>{t.big}</button>
          : <button type="button" className="about-button" onClick={() => setView({ kind: 'read', page: view.page })}>{t.read}</button>}
        {start(view.page)}
      </footer>}
    </Dialog.Content>
  </Dialog.Portal>;
}
