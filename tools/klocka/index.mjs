// A clock and nothing else. GitHub starts its own schedules on this repository
// only every five to seven hours, although they say every 15 minutes. Cloudflare
// wakes this Worker on time and it asks GitHub to start the existing workflows.
// It cannot approve, change or publish anything: every gate stays in GitHub.
export const REPOSITORY = 'JGrunander/blomkampen';
export const WORKFLOWS = ['clue-draft-intake.yml', 'central-publication-live.yml'];

export async function wake(token, request = fetch) {
  if (!token) throw new Error('GITHUB_CLOCK_TOKEN is missing');
  const results = await Promise.allSettled(WORKFLOWS.map(async workflow => {
    const response = await request(`https://api.github.com/repos/${REPOSITORY}/actions/workflows/${workflow}/dispatches`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': 'blomkampen-klocka', 'content-type': 'application/json' },
      body: JSON.stringify({ ref: 'main' }),
      signal: AbortSignal.timeout(15000),
    });
    if (response.status < 200 || response.status > 299) throw new Error(`${workflow}: HTTP ${response.status}`);
  }));
  // One failing workflow must not keep the other asleep, but it must be visible.
  const failed = results.filter(result => result.status === 'rejected').map(result => result.reason.message);
  if (failed.length) throw new Error('GitHub was not woken: ' + failed.join('; '));
}

export default {
  async scheduled(_event, env) { await wake(env.GITHUB_CLOCK_TOKEN); },
  // The address does nothing, so a visitor cannot start any work.
  async fetch() { return new Response('Not found', { status: 404 }); },
};
