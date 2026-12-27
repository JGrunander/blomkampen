// The game itself is plain files. This small part only receives feedback from players
// and saves each message as an issue in the PRIVATE archive, where the owner and Claude read it.
//   FEEDBACK_KEY   secret in Cloudflare: may only write issues in the private archive
// Without the key the button is not shown in the game.
const ARCHIVE = 'JGrunander/blomkampen-audio';
const PLAYERS = 'https://bkse.pages.dev';
const KINDS = { good: 'Bra', idea: 'Förslag', wrong: 'Något är fel' };
const MAX_TEXT = 1000, MAX_BODY = 6000;

const answer = (request, status, value) => {
  const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', vary: 'Origin' };
  if (request.headers.get('origin') === PLAYERS) headers['access-control-allow-origin'] = PLAYERS;
  return new Response(JSON.stringify(value), { status, headers });
};
const word = (value, allowed) => typeof value === 'string' && allowed.test(value) ? value : '';

/** The issue for a message, or null when it is not a message from the box in the game. */
export function toIssue(value) {
  if (!value || typeof value !== 'object' || !Object.hasOwn(KINDS, value.kind) || typeof value.text !== 'string') return null;
  // eslint-disable-next-line no-control-regex
  const text = value.text.normalize('NFC').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim();
  if (text.length < 2 || text.length > MAX_TEXT) return null;
  const facts = [['Spel', word(value.game, /^(word|sound)$/)], ['Språk', word(value.language, /^[a-z]{2}(-[A-Za-z]{4})?$/)],
    ['Skärm', word(value.screen, /^\d{2,5}x\d{2,5}$/)], ['Version', word(value.version, /^[a-f0-9]{7,40}$/)]].filter(([, fact]) => fact);
  // Indented text is shown as it is: no links, no mentions and no formatting from a player.
  return { title: `Feedback: ${KINDS[value.kind]}`, labels: ['feedback'],
    body: text.split('\n').map(line => '    ' + line).join('\n') + '\n\n' + facts.map(([name, fact]) => `- ${name}: ${fact}`).join('\n') };
}

export async function feedback(request, env, fetcher = fetch) {
  const origin = request.headers.get('origin'), own = new URL(request.url).origin;
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: origin === PLAYERS ? { 'access-control-allow-origin': PLAYERS,
    'access-control-allow-methods': 'GET, POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400', vary: 'Origin' } : {} });
  if (request.method === 'GET') return answer(request, 200, { ready: !!env.FEEDBACK_KEY });
  if (request.method !== 'POST') return answer(request, 405, { sent: false });
  if (!env.FEEDBACK_KEY) return answer(request, 503, { sent: false });
  if (origin !== PLAYERS && origin !== own) return answer(request, 403, { sent: false });
  // The address is only counted here for a minute. It is never saved.
  const visitor = request.headers.get('cf-connecting-ip') ?? 'unknown';
  for (const [limit, key] of [[env.FEEDBACK_VISITOR, visitor], [env.FEEDBACK_ALL, 'all']]) {
    if (limit && !(await limit.limit({ key })).success) return answer(request, 429, { sent: false });
  }
  const raw = await request.text();
  let issue = null;
  try { issue = raw.length <= MAX_BODY ? toIssue(JSON.parse(raw)) : null; } catch { /* not from the box */ }
  if (!issue) return answer(request, 400, { sent: false });
  try {
    const saved = await fetcher(`https://api.github.com/repos/${ARCHIVE}/issues`, { method: 'POST', body: JSON.stringify(issue), redirect: 'manual',
      headers: { authorization: 'Bearer ' + env.FEEDBACK_KEY, accept: 'application/vnd.github+json', 'content-type': 'application/json', 'user-agent': 'Blomkampen' } });
    return answer(request, saved.status === 201 ? 200 : 502, { sent: saved.status === 201 });
  } catch { return answer(request, 502, { sent: false }); }
}

export default {
  fetch(request, env) {
    return new URL(request.url).pathname === '/api/feedback' ? feedback(request, env) : env.ASSETS.fetch(request);
  },
};
