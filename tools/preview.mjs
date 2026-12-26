// The preview of a pull request (preview/) in a real browser, with a made-up GitHub: requests that open, requests that must
// not, and that the live game stays as it is.
//   npm run play -- preview
import { execFileSync } from 'child_process';
import { createHash } from 'crypto';
import fs from 'fs';

const REPO = 'Fishy-Games/Generals',
  OTHER = 'Somebody/Generals',
  sha = c => c.repeat(40),
  nameOf = b => createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
const TYPED = { contentType: 'text/plain', headers: { 'access-control-allow-origin': '*' } }; // as raw.githubusercontent.com does

export async function preview(p, home) {
  // the change: a new title, one new page, one page gone
  const files = Object.fromEntries(
      execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8', maxBuffer: 1e8 })
        .split('\0')
        .filter(f => f && fs.existsSync(f))
        .map(f => [f, fs.readFileSync(f)])
    ),
    odd = 'the pictures/a new one.html';
  files['play.html'] = Buffer.from(String(files['play.html']).replace(/<title>[^<]*/, '<title>Changed game'));
  files[odd] = Buffer.from('<!doctype html><title>New page</title>');
  files['assets/changed.ogg'] = Buffer.from('0123456789');
  delete files['la.html'];
  const tree = Object.keys(files).map(path => ({ path, type: 'blob', sha: nameOf(files[path]) }));

  const pull = (state, repo, c, merged_at = null) => ({ state, merged_at, head: { sha: sha(c), repo: { full_name: repo } } }),
    word = (state, c, author_association = 'MEMBER', id = 1) => ({ state, commit_id: sha(c), author_association, user: { id } }),
    pulls = {
      1: pull('open', REPO, 'a'),
      2: pull('open', OTHER, 'b'),
      3: pull('open', OTHER, 'c'),
      4: pull('open', OTHER, 'd'),
      5: pull('closed', REPO, 'e', '2026-12-26'),
      6: pull('open', OTHER, 'f'),
    },
    reviews = {
      2: [word('APPROVED', 'b', 'NONE'), word('COMMENTED', 'b')],
      3: [word('APPROVED', 'a')], // an older commit
      4: [word('APPROVED', 'd')],
      6: [word('APPROVED', 'f'), word('CHANGES_REQUESTED', 'f', 'OWNER', 2)],
    },
    raw = [],
    json = (r, body) =>
      body
        ? r.fulfill({ json: body, headers: { 'access-control-allow-origin': '*' } })
        : r.fulfill({ status: 404, ...TYPED, body: '' });
  const c = p.context();
  await c.route(/^https:\/\/api\.github\.com\//, r => {
    const path = new URL(r.request().url()).pathname.replace(`/repos/${REPO}/`, ''),
      [kind, n, more] = path.split('/');
    return json(r, kind === 'pulls' ? (more ? reviews[n] : pulls[n]) : { truncated: false, tree });
  });
  await c.route(/^https:\/\/raw\.githubusercontent\.com\//, r => {
    const path = decodeURIComponent(new URL(r.request().url()).pathname).replace(/^\/[^/]+\/[^/]+\/[0-9a-f]{40}\//, '');
    raw.push(path);
    return r.fulfill(files[path] ? { ...TYPED, body: files[path] } : { status: 404, ...TYPED, body: '' });
  });
  await c.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  await c.route(/cdn\.jsdelivr\.net\/npm\/three@/, r =>
    r.fulfill({
      contentType: 'text/javascript',
      headers: { 'access-control-allow-origin': '*' },
      body: fs.readFileSync('node_modules/three/' + new URL(r.request().url()).pathname.replace(/^.*three@[^/]+\//, '')),
    })
  );

  const start = `${home}preview/`,
    inside = c => `${start}1-${c.repeat(10)}/`,
    says = async (q, want) => {
      await p.goto(start + q);
      await p.waitForFunction(() => !/^Getting/.test(document.querySelector('#say')?.textContent ?? 'Getting'), null, {
        timeout: 30e3,
      });
      const got = await p.textContent('#say');
      return want.test(got) ? '' : `preview/${q} says: ${got}`;
    };
  // what must not open
  for (const [q, want] of [
    ['', /no pull request number/],
    ['?pr=../7', /no pull request number/],
    ['?pr=99', /no pull request #99/],
    ['?pr=2', /outside the project/],
    ['?pr=3', /outside the project/],
    ['?pr=6', /outside the project/],
    ['?pr=5', /in the game now/],
    ['?pr=1&page=https://example.com/', /outside the preview/],
    ['?pr=1&page=../../play.html', /outside the preview/],
  ]) {
    const wrong = await says(q, want);
    if (wrong) return wrong;
  }
  // from outside, and approved
  await p.goto(`${start}?pr=4&page=${encodeURIComponent(odd)}`);
  await p.waitForURL(/\/4-d{10}\//);
  if ((await p.title()) !== 'New page') return `an approved change from outside shows: ${await p.title()}`;

  // the game itself, with the live game's settings beside it
  await p.goto(home + 'news.html');
  await p.evaluate(() => localStorage.setItem('generals', '{"live":1}'));
  await p.goto(`${start}?pr=1&page=${encodeURIComponent('play.html?low&still&only=ground,sites')}#here`);
  await p.waitForURL(u => u.href.startsWith(inside('a')));
  await p.waitForFunction(() => window.ready);
  if (!(await p.title()).startsWith('Changed game')) return `the preview shows the live page: ${await p.title()}`;
  if (new URL(p.url()).hash !== '#here') return 'what stands behind the # is lost';
  const wrong = await p.evaluate(async () => {
    if (localStorage.getItem('generals')?.includes('live')) return 'the preview reads the settings of the live game';
    localStorage.clear();
    localStorage.setItem('generals', '{"preview":1}');
    if (localStorage.length !== 1 || localStorage.key(0) !== 'generals') return 'the settings of the preview are not kept';
    if (window.game.mode !== 'menu') return 'the game does not open in its menu';
    const part = await fetch('assets/changed.ogg', { headers: { range: 'bytes=2-4' } });
    if (part.status !== 206 || (await part.text()) !== '234') return 'a piece of a sound is wrong';
    return '';
  });
  if (wrong) return wrong;
  const again = raw.filter(f => /\.(webp|jpg|glb|bin)$/.test(f));
  if (again.length) return `files that did not change come from GitHub: ${again.slice(0, 3)}`;

  // a new commit: the same link opens it. A page that the change took away is gone
  pulls[1] = pull('open', REPO, '9');
  await p.goto(`${start}?pr=1&page=${encodeURIComponent(odd)}`);
  await p.waitForURL(u => u.href.startsWith(inside('9')));
  const [other] = await Promise.all([c.waitForEvent('page'), p.evaluate(() => void window.open('about:blank'))]), // not watched for errors: this one has to fail
    gone = await other.goto(inside('9') + 'la.html');
  await other.close();
  if (gone.status() !== 404) return `a page that the change took away gives ${gone.status()}`;

  // an address of a preview this browser hasn't opened yet goes through the front door
  await p.goto(`${start}1-0000000000/${encodeURIComponent('the pictures')}/a%20new%20one.html?x=1#there`);
  await p.waitForURL(u => u.href.startsWith(inside('9')) && u.search === '?x=1' && u.hash === '#there');

  // the request is closed: the preview ends, and the live game is as it was
  pulls[1] = pull('closed', REPO, '9');
  const end = await says('?pr=1', /was closed/);
  if (end) return end;
  await p.goto(home + 'news.html');
  return p.evaluate(async () => {
    const left = (await (await caches.open('generals-previews')).keys()).filter(q => /\/1-/.test(q.url));
    return navigator.serviceWorker.controller
      ? 'the preview has a hand in the live pages'
      : localStorage.getItem('generals') !== '{"live":1}'
        ? 'the settings of the live game have changed'
        : left.length || Object.keys(localStorage).some(k => k.startsWith('preview-1:'))
          ? 'a closed preview leaves something behind'
          : '';
  });
}
