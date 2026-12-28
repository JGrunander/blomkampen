import { isPlayerHost } from './launchEdition';

/**
 * Lets the owner close the game, also for everybody who already has the link or a saved copy
 * (owner decision 27 December 2026). public/oppet.json says { "open": true } or { "open": false }.
 * It is never saved by the service worker, so a saved copy also has to ask.
 * "until" is the moment when the game closes by itself (the test ends on 31 March 2027).
 * Move the date there to keep the game open longer.
 */
const FILE = '/oppet.json', SEEN = 'blomkampen.open.v1', DAY = 24 * 60 * 60 * 1000;
export const DAYS_WITHOUT_ANSWER = 7;
export type OpenState = 'open' | 'closed' | 'unknown';

/** Local copies and tests are always open. */
export const asksIfOpen = (hostname: string) => isPlayerHost(hostname) || hostname.endsWith('.workers.dev');

type Seen = { closed?: boolean; at?: number; until?: number };
const read = (): Seen => {
  try { const value = JSON.parse(localStorage.getItem(SEEN) ?? '{}'); return value && typeof value === 'object' ? value : {}; } catch { return {}; }
};
const save = (value: Seen) => { try { localStorage.setItem(SEEN, JSON.stringify(value)); } catch { /* A blocked store must not stop the game. */ } };

const isOver = (until: unknown, now: number) => typeof until === 'number' && now >= until;

/** What can be shown before the answer comes: a game that was closed stays closed. */
export const lastKnown = (now = Date.now()): OpenState => {
  const seen = read();
  return seen.closed || isOver(seen.until, now) ? 'closed' : 'open';
};

export async function askIfOpen(now = Date.now(), fetcher: typeof fetch = fetch): Promise<OpenState> {
  let open: unknown, until: number | undefined, time = now;
  // AbortSignal.timeout is missing on older tablets, which would then never get an answer.
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 10000);
  try {
    const reply = await fetcher(FILE + '?' + now, { cache: 'no-store', signal: stop.signal });
    if (reply.ok) {
      const value = await reply.json(), end = Date.parse(value?.until), server = Date.parse(reply.headers?.get('date') ?? '');
      open = value?.open;
      if (!Number.isNaN(end)) until = end;
      // The clock of the tablet may be wrong, so the date is taken from the answer.
      if (!Number.isNaN(server)) time = server;
    }
  } catch { /* No internet, or a login page of a network: not an answer. */ }
  finally { clearTimeout(timer); }
  if (open === true && !isOver(until, time)) { save({ at: now, until }); return 'open'; }
  if (typeof open === 'boolean') { save({ closed: true }); return 'closed'; }
  const seen = read();
  if (seen.closed || isOver(seen.until, now)) return 'closed';
  if (typeof seen.at !== 'number') { save({ ...seen, at: now }); return 'open'; }
  return Math.abs(now - seen.at) > DAYS_WITHOUT_ANSWER * DAY ? 'unknown' : 'open';
}

/** Removes the saved copy of the game. The teacher's own word lists are left alone. */
export async function forgetSavedGame() {
  try {
    if ('caches' in window) await Promise.all((await caches.keys()).map(name => caches.delete(name)));
    if ('serviceWorker' in navigator) await Promise.all((await navigator.serviceWorker.getRegistrations()).map(item => item.unregister()));
  } catch { /* The game stays closed anyway. */ }
}
