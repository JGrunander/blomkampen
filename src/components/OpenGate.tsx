import { useEffect, useState, type ReactNode } from 'react';
import { askIfOpen, asksIfOpen, forgetSavedGame, lastKnown, type OpenState } from '@/utils/gameOpen';

const flower = ['#F48FB1', '#FFD54F', '#CE93D8', '#69DBB0', '#74C0FC', '#FF8A80'];
const texts = {
  closed: [['sv', 'Testet är slut', 'Tack för att du var med!'], ['en', 'The test is over', 'Thank you for taking part!']],
  unknown: [['sv', 'Anslut till internet', 'Spelet behöver internet ibland. Anslut och öppna det igen.'], ['en', 'Connect to the internet', 'The game needs the internet now and then. Connect and open it again.']],
};

export function ClosedPage({ state }: { state: 'closed' | 'unknown' }) {
  return <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-[#fff8e1] p-6 text-center text-purple-950">
    <svg aria-hidden="true" viewBox="0 0 100 100" className="h-32 w-32">
      {flower.map((color, index) => <circle key={color} cx="50" cy="26" r="19" fill={color} transform={`rotate(${index * 60} 50 50)`} />)}
      <circle cx="50" cy="50" r="15" fill="#F9C22E" />
    </svg>
    {texts[state].map(([language, title, text], index) => <div key={language} lang={language}>
      {index === 0 ? <h1 className="text-4xl font-black sm:text-5xl">{title}</h1> : <h2 className="text-2xl font-extrabold text-purple-900">{title}</h2>}
      <p className={index === 0 ? 'mt-3 text-xl font-semibold' : 'mt-1 text-lg'}>{text}</p>
    </div>)}
  </main>;
}

/** Shows the game while it is open. The question is asked at the start, on return and every hour. */
export default function OpenGate({ children, asks = asksIfOpen(window.location.hostname) }: { children: ReactNode; asks?: boolean }) {
  const [state, setState] = useState<OpenState>(() => asks ? lastKnown() : 'open');
  useEffect(() => {
    if (!asks) return;
    let active = true;
    const ask = async () => {
      if (document.visibilityState !== 'visible') return;
      const next = await askIfOpen();
      if (active) setState(next);
    };
    void ask();
    const timer = window.setInterval(ask, 60 * 60 * 1000);
    document.addEventListener('visibilitychange', ask);
    window.addEventListener('online', ask);
    return () => { active = false; window.clearInterval(timer); document.removeEventListener('visibilitychange', ask); window.removeEventListener('online', ask); };
  }, [asks]);
  useEffect(() => { if (state === 'closed') void forgetSavedGame(); }, [state]);
  return state === 'open' ? <>{children}</> : <ClosedPage state={state} />;
}
