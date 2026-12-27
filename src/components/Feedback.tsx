import * as Dialog from '@radix-ui/react-dialog';
import { useEffect, useState } from 'react';
import { isPlayerHost } from '@/utils/launchEdition';
import './Feedback.css';

const WORKER = 'https://blomkampen.joakimgrunander.workers.dev';
const kinds = ['good', 'idea', 'wrong'] as const;
type Kind = (typeof kinds)[number];
const symbols: Record<Kind, string> = { good: '👍', idea: '💡', wrong: '🛠️' };
const texts = {
  sv: { question: 'Vad är bra? Vad kan bli bättre?', good: 'Bra', idea: 'Förslag', wrong: 'Något är fel', write: 'Skriv här …', privacy: 'Skriv inga namn eller mejladresser.',
    cancel: 'Avbryt', send: 'Skicka', sending: 'Skickar …', failed: 'Det gick inte att skicka. Försök igen.', thanks: 'Tack!', arrived: 'Din feedback har kommit fram.', play: 'Spela vidare' },
  en: { question: 'What is good? What could be better?', good: 'Good', idea: 'Idea', wrong: 'Something is wrong', write: 'Write here …', privacy: 'Do not write names or email addresses.',
    cancel: 'Cancel', send: 'Send', sending: 'Sending …', failed: 'It could not be sent. Please try again.', thanks: 'Thank you!', arrived: 'Your feedback has arrived.', play: 'Keep playing' },
};

/** Where feedback is received, or null in local copies and tests. */
export const feedbackAddress = (hostname: string): string | null =>
  isPlayerHost(hostname) || hostname === new URL(WORKER).hostname ? WORKER + '/api/feedback' : null;

/** The button is shown only when the receiver answers that it is ready, so nobody writes in vain. */
export function useFeedbackReady(address = feedbackAddress(window.location.hostname)): string | null {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!address) return;
    let active = true;
    fetch(address).then(reply => reply.json()).then(value => { if (active) setReady(value?.ready === true); }).catch(() => { /* offline: no button */ });
    return () => { active = false; };
  }, [address]);
  return ready ? address : null;
}

export default function Feedback({ language, game, address, onOpenChange }: {
  language: string; game: 'word' | 'sound'; address: string; onOpenChange?: (open: boolean) => void;
}) {
  const t = language === 'sv' ? texts.sv : texts.en;
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<Kind>('idea');
  const [text, setText] = useState('');
  const [state, setState] = useState<'write' | 'sending' | 'failed' | 'sent'>('write');
  const change = (next: boolean) => {
    setOpen(next); onOpenChange?.(next);
    if (next && state !== 'sending') setState('write');
  };
  const send = async () => {
    setState('sending');
    try {
      const reply = await fetch(address, { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind, text, game, language, screen: `${window.innerWidth}x${window.innerHeight}` }) });
      if (!reply.ok) throw Error();
      setText(''); setState('sent');
    } catch { setState('failed'); }
  };
  return <Dialog.Root open={open} onOpenChange={change}>
    <Dialog.Trigger className="feedback-button" data-game={game}><span aria-hidden="true">💬</span><span className="feedback-word">Feedback</span></Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="feedback-shade" />
      <Dialog.Content className="feedback-box" lang={language === 'sv' ? 'sv' : 'en'} onKeyDown={event => event.stopPropagation()}>
        {state === 'sent' ? <div className="feedback-thanks">
          <span aria-hidden="true">🌸</span>
          <Dialog.Title>{t.thanks}</Dialog.Title>
          <Dialog.Description role="status">{t.arrived}</Dialog.Description>
          <Dialog.Close className="feedback-send">{t.play}</Dialog.Close>
        </div> : <form onSubmit={event => { event.preventDefault(); void send(); }}>
          <Dialog.Title>Feedback</Dialog.Title>
          <Dialog.Description>{t.question}</Dialog.Description>
          <div className="feedback-kinds" role="group" aria-label={t.question}>
            {kinds.map(item => <button key={item} type="button" aria-pressed={kind === item} onClick={() => setKind(item)}><span aria-hidden="true">{symbols[item]}</span>{t[item]}</button>)}
          </div>
          <textarea aria-label={t.write} placeholder={t.write} value={text} maxLength={1000} onChange={event => setText(event.target.value)} />
          <p className="feedback-note">{t.privacy}</p>
          {state === 'failed' && <p role="alert" className="feedback-failed">{t.failed}</p>}
          <div className="feedback-actions">
            <Dialog.Close className="feedback-cancel">{t.cancel}</Dialog.Close>
            <button type="submit" className="feedback-send" disabled={state === 'sending' || text.trim().length < 2}>{state === 'sending' ? t.sending : t.send}</button>
          </div>
        </form>}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
