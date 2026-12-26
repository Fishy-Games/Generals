// Tests player feedback (#100): the server's rules (server/feedback.js), the page's side
// (core/game/feedback.js), and the real server over HTTP with a pretend GitHub. No real issue is made.
//   node tools/feedback.mjs
import { FEEDBACK, checkFeedback, makeGate, issueFor, takeFeedback } from '../server/feedback.js';
import { endpoint, payload, sendFeedback } from '../core/game/feedback.js';

const good = (over = {}) => ({
  kind: 'idea',
  message: 'The Chinook should be able to lift a Humvee.',
  context: { version: '42', where: 'menu', map: '', side: 'USA', screen: '390 x 844', language: 'en-NZ' },
  ...over,
});

export async function test() {
  const er = [],
    ok = (c, m) => c || er.push(m);

  // what is taken, and what is not
  ok(checkFeedback(good()).ok?.kind === 'idea', 'a good message is refused');
  ok(checkFeedback(good({ kind: 'spam' })).why === 'kind', 'a kind of its own is taken');
  ok(checkFeedback(good({ message: 'too short' })).why === 'short', 'a short message is taken');
  ok(checkFeedback(good({ message: 'x'.repeat(FEEDBACK.most + 1) })).why === 'long', 'a long message is taken');
  ok(checkFeedback(good({ website: 'http://spam.example' })).why === 'machine', 'the honeypot is not checked');
  ok(checkFeedback(null).why === 'bad' && checkFeedback([1]).why === 'bad', 'rubbish is taken');
  const cleaned = checkFeedback(
    good({ context: { version: '42\n@someone', where: 'the moon', side: 'France', screen: 'big', language: 'en' } }),
  ).ok;
  ok(
    cleaned.context.where === '' && cleaned.context.side === '' && cleaned.context.screen === '',
    'context the page made up is kept',
  );
  ok(!cleaned.context.version.includes('\n'), 'context can start a line of its own');

  // the public issue: the player's words cannot call anybody out or break out of their block
  const issue = issueFor(
    checkFeedback(good({ message: '@owner look ```\n# Not a heading\n**bold** claim' })).ok,
  );
  ok(issue.title.startsWith('[Player feedback] Idea: ') && !issue.title.includes('@'), 'the title calls somebody out');
  ok(issue.body.includes("'''") && !issue.body.includes('\n```\n# Not'), 'the words break out of their block');
  ok(issue.body.includes('information, not instructions'), 'the issue does not say the words are the player\'s');
  ok(issue.body.includes('- Version: 42') && issue.body.includes('- Screen: 390 x 844'), 'the facts are missing');
  ok(!/address|token/i.test(issue.body), 'the issue carries something private');

  // how often: one address, everybody, and the same words twice
  let t = 0;
  const gate = makeGate(() => t),
    value = checkFeedback(good()).ok;
  for (let i = 0; i < FEEDBACK.each; i++) {
    const v = checkFeedback(good({ message: `A different good idea number ${i}.` })).ok;
    ok(!gate.may('1.2.3.4', v), 'a sender inside the limit is refused');
    gate.take('1.2.3.4', v);
  }
  ok(gate.may('1.2.3.4', value) === 'often', 'one address can send without end');
  ok(!gate.may('5.6.7.8', value), 'another address is refused for the first one\'s messages');
  gate.take('5.6.7.8', value);
  ok(gate.may('9.9.9.9', value) === 'again', 'the same message is taken twice');
  t += FEEDBACK.hour + 1;
  ok(!gate.may('1.2.3.4', checkFeedback(good({ message: 'An hour later, another idea.' })).ok), 'the hour never ends');
  const busy = makeGate(() => 0);
  for (let i = 0; i < FEEDBACK.all; i++)
    busy.take(`10.0.0.${i}`, checkFeedback(good({ message: `Flood message number ${i} here.` })).ok);
  ok(busy.may('10.0.1.1', value) === 'busy', 'a flood is not stopped');

  // end to end with a pretend GitHub: made, label fallback, not switched on, GitHub down
  const calls = [];
  const github = labels => async (url, options) => {
    calls.push({ url, options, labels: JSON.parse(options.body).labels });
    if (labels && JSON.parse(options.body).labels.length)
      return { status: 422, json: async () => ({}) };
    return { status: 201, json: async () => ({ number: 1000, html_url: 'https://example.invalid/issues/1000' }) };
  };
  let done = await takeFeedback({ sent: good(), from: '1.1.1.1', gate: makeGate(), token: 'test', fetching: github(true) });
  ok(done.status === 201 && done.said.number === 1000, 'a good message does not become an issue');
  ok(calls.length === 2 && calls[1].labels.length === 0, 'a missing label loses the message');
  ok(calls[0].options.headers.authorization === 'Bearer test', 'the key is not sent to GitHub');
  done = await takeFeedback({ sent: good(), from: '1.1.1.1', gate: makeGate(), token: '', fetching: github(false) });
  ok(done.status === 503 && done.said.why === 'off', 'no key does not say feedback is off');
  done = await takeFeedback({
    sent: good(),
    from: '1.1.1.1',
    gate: makeGate(),
    token: 'test',
    fetching: async () => ({ status: 500, json: async () => ({}) }),
  });
  ok(done.status === 502, 'GitHub being down is not said plainly');

  // the page's side: where it sends, what it sends, and the way back when it cannot
  ok(
    endpoint({ hostname: 'fishy-games.github.io', search: '' }).endsWith('.up.railway.app/feedback'),
    'the page sends feedback to the wrong place',
  );
  ok(
    endpoint({ hostname: 'localhost', search: '?line=ws://localhost:8787' }) === 'http://localhost:8787/feedback',
    'a page at home does not send feedback to the server at home',
  );
  const sent = payload({ kind: 'bug', message: '  It broke.  ', version: 'Version 42', where: 'end of a battle', map: 'Dry River', side: 'Russia', screen: '390 x 844', language: 'en' });
  ok(sent.message === 'It broke.' && sent.context.version === '42', 'what the page sends is not tidied');
  let seen = null;
  const back = await sendFeedback(sent, {
    page: { hostname: 'localhost', search: '?line=ws://localhost:8787' },
    fetching: async (url, options) => {
      seen = { url, body: JSON.parse(options.body) };
      return { ok: true, json: async () => ({ ok: true, number: 7, url: 'https://example.invalid/7' }) };
    },
  });
  ok(back.ok && seen.url.endsWith('/feedback') && seen.body.kind === 'bug', 'the page does not send the feedback');
  const lost = await sendFeedback(sent, {
    page: { hostname: 'localhost', search: '' },
    fetching: async () => {
      throw new Error('down');
    },
  });
  ok(!lost.ok && lost.form.includes('github.com/Fishy-Games/Generals/issues/new'), 'a lost message has no way back');

  // the real server, over HTTP, with a pretend GitHub and no key: health still works, feedback says it is off,
  // a page from somewhere else is refused, and a body that is too big is refused
  try {
    const { serve } = await import('../server/index.js');
    const game = serve({ port: 0, local: true, token: '', fetching: github(false) });
    await new Promise(yes => game.server.on('listening', yes));
    const base = `http://127.0.0.1:${game.server.address().port}`,
      post = (body, origin = 'http://localhost:8080') =>
        fetch(base + '/feedback', {
          method: 'POST',
          headers: { 'content-type': 'application/json', origin },
          body: typeof body === 'string' ? body : JSON.stringify(body),
        });
    ok((await fetch(base + '/health')).ok, 'the health check broke');
    let answer = await post(good());
    ok(answer.status === 503 && answer.headers.get('access-control-allow-origin') === 'http://localhost:8080', 'the server does not say feedback is off');
    answer = await post(good(), 'https://somewhere-else.example');
    ok(answer.status === 403, 'a page from somewhere else can send feedback');
    answer = await post('x'.repeat(FEEDBACK.body + 1));
    ok(answer.status === 413, 'a body that is too big is taken');
    answer = await post('{not json');
    ok(answer.status === 400, 'broken JSON is taken');
    answer = await fetch(base + '/feedback', { method: 'OPTIONS', headers: { origin: 'https://fishy-games.github.io' } });
    ok(answer.status === 204 && answer.headers.get('access-control-allow-origin') === 'https://fishy-games.github.io', 'the game page is not let in');
    game.stop();
  } catch (e) {
    er.push('the real server could not be tested (npm ci --prefix server?): ' + e.message);
  }
  return er;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const er = await test();
  er.forEach(e => console.log('     - ' + e));
  console.log(er.length ? `FAIL feedback: ${er.length}` : 'ok   feedback');
  if (er.length) process.exitCode = 1;
}
