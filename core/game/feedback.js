// "Tell us what you think" in the menu: a player without a GitHub account writes here, and the game
// server turns it into a public issue. No page and no drawing here, so Node can run it (tools/feedback.mjs).
import { address } from './online.js';
import { FORM } from './report.js';

export const KINDS = [
  ['bug', 'Something is wrong'],
  ['idea', 'An idea'],
  ['balance', 'Balance'],
  ['other', 'Something else'],
];

// the server that runs online battles also takes feedback, over the same address
export const endpoint = (page = globalThis.location) =>
  address(page).replace(/^ws/, 'http').replace(/\/?$/, '/feedback');

// what is sent: the player's words, and a few facts about the game. Nothing about the player
export function payload({
  kind,
  message,
  website = '',
  version = '',
  where = 'menu',
  map = '',
  side = '',
  screen = '',
  language = '',
}) {
  return {
    kind,
    message: String(message ?? '').trim(),
    website,
    context: {
      version: String(version).replace(/^Version /, ''),
      where,
      map,
      side,
      screen,
      language,
    },
  };
}

// {ok:true,url} or {ok:false,say,form}: form is where a player with a GitHub account can write instead,
// so a message is never lost without the player being told
export async function sendFeedback(sent, { fetching = globalThis.fetch, page = globalThis.location } = {}) {
  try {
    const answer = await fetching(endpoint(page), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(sent),
    });
    const said = await answer.json().catch(() => ({}));
    if (answer.ok && said.ok) return { ok: true, url: said.url || '', number: said.number };
    return { ok: false, say: said.say || 'Feedback could not be sent just now.', form: FORM };
  } catch {
    return { ok: false, say: 'Feedback could not be sent: the game server could not be reached.', form: FORM };
  }
}
