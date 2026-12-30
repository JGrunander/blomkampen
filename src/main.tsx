import { applyDesign, defaultDesign } from "@/content/design";
import { createRoot } from "react-dom/client";
import OpenGate from "@/components/OpenGate";
import { loadWholeBank, needsWholeBank } from "@/content/wholeBank";
import { installChunkErrorRecovery } from "@/utils/lazyWithReload";
import "./index.css";


installChunkErrorRecovery();
applyDesign(document.documentElement, defaultDesign);

/** The languages must be in place before the game reads the word bank. */
async function start() {
  if (needsWholeBank(window.location)) await loadWholeBank();
  const { default: App } = await import("./App.tsx");
  createRoot(document.getElementById("root")!).render(<OpenGate><App /></OpenGate>);
}
void start();


/** Each open tab refreshes after 23:45 Stockholm time, including after sleep. */
function installDailyRefresh() {
  if (!import.meta.env.PROD || window.self !== window.top || location.pathname.startsWith('/dev')) return;
  const formatter = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Stockholm', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const dueDay = () => {
    const parts = Object.fromEntries(formatter.formatToParts(new Date()).map(p => [p.type, p.value]));
    const day = parts.year + '-' + parts.month + '-' + parts.day;
    if (parts.hour + ':' + parts.minute >= '23:45') return day;
    const previous = new Date(day + 'T12:00:00Z');
    previous.setUTCDate(previous.getUTCDate() - 1);
    return previous.toISOString().slice(0, 10);
  };
  // A newly loaded document has already refreshed; every tab keeps its own deadline.
  let completed = dueDay();
  let busy = false;
  const check = async () => {
    if (busy || document.visibilityState !== 'visible' || dueDay() === completed) return;
    busy = true;
    try {
      const response = await fetch('/?daily-refresh=' + Date.now(), {
        cache: 'no-store', signal: AbortSignal.timeout(15000),
      });
      if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) return;
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration) {
          await registration.update();
          const worker = registration.installing || registration.waiting;
          if (worker && worker.state !== 'activated') {
            await new Promise<void>((resolve, reject) => {
              const timer = setTimeout(() => { cleanup(); reject(new Error('Update timed out')); }, 120000);
              const changed = () => {
                if (worker.state === 'activated') { cleanup(); resolve(); }
                else if (worker.state === 'redundant') { cleanup(); reject(new Error('Update failed')); }
              };
              const cleanup = () => { clearTimeout(timer); worker.removeEventListener('statechange', changed); };
              worker.addEventListener('statechange', changed);
              worker.postMessage({ type: 'SKIP_WAITING' });
              changed();
            });
          }
        }
      }
      completed = dueDay();
      window.location.reload();
    } catch {
      // Keep the working game during outages; retry after a minute or on return.
    } finally { busy = false; }
  };
  window.setInterval(() => void check(), 60000);
  document.addEventListener('visibilitychange', () => void check());
  window.addEventListener('pageshow', () => void check());
  window.addEventListener('online', () => void check());
}
installDailyRefresh();
