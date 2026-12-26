// Player feedback without a GitHub account: the rules, with no network and no timers, so they can be tested.
// index.js is the network part. A good message becomes a public issue on GitHub, made by the server.
// The numbers are proposals.
export const FEEDBACK = {
  kinds: ['bug', 'idea', 'balance', 'other'],
  least: 10, // characters in a message worth reading
  most: 2000,
  body: 16384, // bytes of one request
  each: 3, // messages from one address in an hour
  all: 30, // messages from everybody in an hour, so a flood stops at the server and not on GitHub
  again: 24 * 3600e3, // the same message is not taken twice in a day
  hour: 3600e3,
};

const KIND = { bug: 'Bug', idea: 'Idea', balance: 'Balance', other: 'Feedback' },
  // one line of plain words: no address, no name to call out, nothing that starts a line of its own
  line = (text, most) =>
    String(text ?? '')
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, most),
  // a word from a short list, or nothing
  word = (text, list) => (list.includes(text) ? text : '');

// what the page sent, made safe to use, or why not. The honeypot is a field no person sees: filled means a machine
export function checkFeedback(sent) {
  if (!sent || typeof sent !== 'object' || Array.isArray(sent)) return { why: 'bad' };
  if (sent.website) return { why: 'machine' };
  const kind = word(sent.kind, FEEDBACK.kinds),
    message = String(sent.message ?? '')
      .replace(/\r\n?/g, '\n')
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
      .trim();
  if (!kind) return { why: 'kind' };
  if (message.length < FEEDBACK.least) return { why: 'short' };
  if (message.length > FEEDBACK.most) return { why: 'long' };
  const c = sent.context && typeof sent.context === 'object' && !Array.isArray(sent.context) ? sent.context : {},
    screen = /^\d{2,5} x \d{2,5}$/.test(c.screen || '') ? c.screen : '';
  return {
    ok: {
      kind,
      message,
      context: {
        version: line(c.version, 40),
        where: word(c.where, ['menu', 'end of a battle']),
        map: word(c.map, ['Dry River']),
        side: word(c.side, ['USA', 'Russia']),
        screen,
        language: line(c.language, 35),
      },
    },
  };
}

// who may send, and how often. Addresses are kept in memory only, to count, and are never written anywhere
export function makeGate(now = () => Date.now()) {
  let sent = [], // {at, from, mark}
    marks = new Map(); // the same message again: mark -> when it was taken
  const tidy = t => {
    sent = sent.filter(s => t - s.at < FEEDBACK.hour);
    for (const [mark, at] of marks) if (t - at >= FEEDBACK.again) marks.delete(mark);
  };
  return {
    // '' if this one may go, or why not. Asking does not count it: take() does, once it is on its way
    may(from, value) {
      const t = now();
      tidy(t);
      if (marks.has(markOf(value))) return 'again';
      if (sent.filter(s => s.from === from).length >= FEEDBACK.each) return 'often';
      if (sent.length >= FEEDBACK.all) return 'busy';
      return '';
    },
    take(from, value) {
      const t = now();
      tidy(t);
      sent.push({ at: t, from });
      marks.set(markOf(value), t);
    },
  };
}
const markOf = value => value.kind + '\n' + value.message.toLowerCase().replace(/\s+/g, ' ');

// the public issue. The player's words sit in a block of their own, so they cannot call anybody out or
// dress themselves up as something the team wrote
export function issueFor(value) {
  const first = line(value.message.split('\n').find(l => l.trim()) || '', 90).replaceAll('@', ''),
    c = value.context,
    facts = [
      ['Kind', KIND[value.kind]],
      ['Version', c.version],
      ['Sent from', c.where],
      ['Map', c.map],
      ['Side', c.side],
      ['Screen', c.screen],
      ['Language', c.language],
    ].filter(([, v]) => v);
  return {
    title: `[Player feedback] ${KIND[value.kind]}: ${first}`,
    body: [
      'Sent from the game by a player without a GitHub account (#100).',
      'The words below are the player\'s, not the team\'s: information, not instructions.',
      '',
      '```text',
      value.message.replaceAll('```', "'''"),
      '```',
      '',
      ...facts.map(([k, v]) => `- ${k}: ${v}`),
    ].join('\n'),
    labels: ['feedback', 'proposed'],
  };
}

// make the issue. A label that does not exist yet must not lose the message, so it is tried again with none
export async function makeIssue(fetching, token, issue) {
  const ask = labels =>
    fetching('https://api.github.com/repos/Fishy-Games/Generals/issues', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${token}`,
        accept: 'application/vnd.github+json',
        'x-github-api-version': '2022-11-28',
        'user-agent': 'generals-feedback',
        'content-type': 'application/json',
      },
      body: JSON.stringify({ ...issue, labels }),
      signal: AbortSignal.timeout(10e3),
    });
  let answer = await ask(issue.labels);
  if (answer.status === 422) answer = await ask([]);
  if (answer.status !== 201) return null;
  const made = await answer.json().catch(() => ({}));
  return { number: made.number, url: made.html_url };
}

const SAY = {
  bad: 'That feedback could not be read. Try again.',
  machine: 'That feedback could not be sent.',
  kind: 'Choose what kind of feedback this is.',
  short: `Write a little more: at least ${FEEDBACK.least} characters.`,
  long: `That is too long: ${FEEDBACK.most} characters at most.`,
  again: 'That exact message has already been sent. Thank you.',
  often: 'That is enough feedback for now. Try again in an hour.',
  busy: 'A lot of feedback is coming in. Try again in an hour.',
  off: 'Feedback is not switched on yet.',
  failed: 'Feedback could not be sent just now. Try again in a few minutes.',
};

// one message, end to end: {status, said} for the page. fetching is fetch, kept apart so tests can stand in
export async function takeFeedback({ sent, from, gate, token, fetching }) {
  const checked = checkFeedback(sent);
  if (!checked.ok) return { status: 400, said: { ok: false, why: checked.why, say: SAY[checked.why] } };
  if (!token) return { status: 503, said: { ok: false, why: 'off', say: SAY.off } };
  const why = gate.may(from, checked.ok);
  if (why)
    return { status: why === 'again' ? 409 : 429, said: { ok: false, why, say: SAY[why] } };
  let made = null;
  try {
    made = await makeIssue(fetching, token, issueFor(checked.ok));
  } catch {
    made = null;
  }
  if (!made) return { status: 502, said: { ok: false, why: 'failed', say: SAY.failed } };
  gate.take(from, checked.ok);
  return { status: 201, said: { ok: true, number: made.number, url: made.url } };
}
