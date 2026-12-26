// Sends the kept battle records to the team's box by itself, so that nobody has to export them (#208). Only from the
// game's own website. A record that could not be sent is tried again the next time
import { kept } from './telemetry.js';
import { SERVER } from './online.js';

export const BOX = SERVER.replace(/^ws/, 'http') + '/stats';
export const SITE = 'fishy-games.github.io';
const SENT = 'generals-stats-sent';
// a battle that has gone on since it was sent is sent again
const key = r => [r.mode, r.seed, r.side, r.seconds, r.winner].join('|');

export async function send(storage, fetcher = globalThis.fetch) {
  let sent = [];
  try {
    sent = JSON.parse(storage.getItem(SENT)) || [];
  } catch {}
  // the newest first: when the page is closing there may be time for one only
  for (const r of kept(storage).reverse()) {
    if (sent.includes(key(r))) continue;
    const body = JSON.stringify(r);
    try {
      // plain text, so that the browser sends it without asking the server first. keepalive: it outlives the page, but
      // a browser only allows that for a small one
      const answer = await fetcher(BOX, {
        method: 'POST',
        headers: { 'content-type': 'text/plain' },
        body,
        keepalive: body.length < 60000,
      });
      // one that the box will never take is not tried again
      if (!answer.ok && answer.status !== 400 && answer.status !== 413) break;
    } catch {
      break;
    }
    sent.push(key(r));
    try {
      storage.setItem(SENT, JSON.stringify(sent.slice(-200)));
    } catch {}
  }
}
