import * as Dialog from '@radix-ui/react-dialog';
import { useEffect, useRef } from 'react';

const texts = {
  sv: { title: 'Du lämnar nu övningen', text: 'Du behöver länken eller QR-koden för att komma in igen.', stay: 'Stanna kvar', leave: 'Lämna' },
  en: { title: 'You are leaving the exercise', text: 'You need the link or the QR code to get in again.', stay: 'Stay here', leave: 'Leave' },
  sr: { title: 'Излазиш из вежбе', text: 'Поново отвори линк или скенирај QR код ако желиш да се вратиш.', stay: 'Остани', leave: 'Изађи' },
};

/**
 * The question before a pupil leaves an exercise from a link or a QR code (owner's wish 27 December).
 * The back button of the phone asks too. The browser only lets a page do that after the first tap.
 */
export default function LeaveShared({ language, open, onOpenChange, onLeave }: {
  language: string; open: boolean; onOpenChange: (open: boolean) => void; onLeave: () => void;
}) {
  const t = texts[language as keyof typeof texts] ?? texts.en;
  const stay = useRef<HTMLButtonElement>(null), ask = useRef(onOpenChange);
  ask.current = onOpenChange;
  useEffect(() => {
    let guarded = false;
    const guard = () => { if (guarded) return; guarded = true; window.history.pushState(window.history.state, '', window.location.href); };
    const back = () => { if (!guarded) return; guarded = false; ask.current(true); };
    window.addEventListener('pointerup', guard);
    window.addEventListener('keyup', guard);
    window.addEventListener('popstate', back);
    return () => { window.removeEventListener('pointerup', guard); window.removeEventListener('keyup', guard); window.removeEventListener('popstate', back); };
  }, []);
  return <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-[22000] bg-[#3b0764]/70" />
      <Dialog.Content lang={t === texts.en ? 'en' : language} onKeyDown={event => event.stopPropagation()}
        onOpenAutoFocus={event => { event.preventDefault(); stay.current?.focus(); }}
        className="fixed left-1/2 top-1/2 z-[22001] w-[min(92vw,460px)] -translate-x-1/2 -translate-y-1/2 rounded-[28px] bg-[#fffdf5] p-6 text-center text-purple-950 shadow-2xl">
        <span aria-hidden="true" className="text-5xl leading-none">👋</span>
        <Dialog.Title className="mt-2 text-2xl font-black leading-tight sm:text-3xl">{t.title}</Dialog.Title>
        <Dialog.Description className="mt-2 text-base font-semibold leading-relaxed">{t.text}</Dialog.Description>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={onLeave} className="min-h-12 rounded-full border-2 border-purple-300 bg-white px-6 text-lg font-extrabold focus-visible:outline focus-visible:outline-4 focus-visible:outline-purple-400">{t.leave}</button>
          <Dialog.Close ref={stay} className="min-h-12 flex-1 rounded-full bg-purple-800 px-6 text-lg font-extrabold text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-purple-400">{t.stay}</Dialog.Close>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
