// Shows a pull request as if it were the live website, without putting a copy of it on the website.
// It answers for addresses under preview/<number>-<commit>/ and nothing else, so it can't touch the live game.
// A file that is the same in the change and on the live website comes from the website. The rest comes from GitHub.
// Code from outside the team is only shown once somebody in the team has approved exactly that commit:
// a preview has the same web address as the game, so strange code there could pass itself off as the game.
const REPO = 'Fishy-Games/Generals',
  API = `https://api.github.com/repos/${REPO}/`,
  RAW = `https://raw.githubusercontent.com/${REPO}/`,
  HERE = self.registration.scope,
  LIVE = new URL('../', HERE).href,
  STORE = 'generals-previews',
  TEAM = ['OWNER', 'MEMBER', 'COLLABORATOR'],
  CHECK_AGAIN = 3600e3, // a page opened later than this looks for a newer commit, and whether the request is still open
  TYPES = {
    html: 'text/html; charset=utf-8',
    js: 'text/javascript; charset=utf-8',
    mjs: 'text/javascript; charset=utf-8',
    css: 'text/css; charset=utf-8',
    json: 'application/json; charset=utf-8',
    svg: 'image/svg+xml',
    webp: 'image/webp',
    jpg: 'image/jpeg',
    png: 'image/png',
    ogg: 'audio/ogg',
    glb: 'model/gltf-binary',
  };

class Sorry extends Error {} // a reason for the player to read
const ready = new Map(); // what the store holds, already read

async function api(path) {
  const r = await fetch(API + path).catch(() => {
    throw new Sorry('GitHub does not answer. Are you online?');
  });
  if (r.status === 403 || r.status === 429)
    throw new Sorry('GitHub allows about 30 previews an hour from one network. Try again later.');
  if (r.status === 404) return null;
  if (!r.ok) throw new Sorry(`GitHub answers with error ${r.status}. Try again later.`);
  return r.json();
}

const key = dir => HERE + 'state/' + dir;
async function stateOf(dir) {
  if (!ready.has(dir)) {
    const r = await (await caches.open(STORE)).match(key(dir));
    if (!r) return null;
    ready.set(dir, await r.json());
  }
  return ready.get(dir);
}
async function save(dir, state) {
  await (await caches.open(STORE)).put(key(dir), new Response(JSON.stringify(state)));
  ready.set(dir, state);
}
// drops every preview of a request that is over, and those of other requests after a day
async function tidy(over) {
  const store = await caches.open(STORE);
  for (const q of await store.keys()) {
    const dir = q.url.slice(key('').length),
      s = await stateOf(dir);
    if (dir.startsWith(over + '-') || !s || Date.now() - s.at > 24 * CHECK_AGAIN) {
      await store.delete(q);
      ready.delete(dir);
    }
  }
}

// the last word of each person in the team about this commit: at least one yes, and no "changes needed"
async function approved(n, sha) {
  const all = await api(`pulls/${n}/reviews?per_page=100`),
    word = {};
  if (!all || all.length >= 100) return false; // there may be more on a next page
  for (const r of all)
    if (r.commit_id === sha && TEAM.includes(r.author_association) && r.user && r.state !== 'COMMENTED')
      word[r.user.id] = r.state;
  const words = Object.values(word);
  return words.includes('APPROVED') && !words.includes('CHANGES_REQUESTED');
}

// finds the newest commit of a pull request and keeps the list of its files. Gives the folder to open
async function open(n) {
  if (!/^[1-9]\d{0,6}$/.test(n)) throw new Sorry('This link has no pull request number.');
  const pr = await api(`pulls/${n}`);
  if (!pr) throw new Sorry(`There is no pull request #${n}.`);
  await tidy(pr.state === 'open' ? 'none' : n);
  if (pr.state !== 'open')
    return {
      over: true,
      why: pr.merged_at ? `Change #${n} is in the game now.` : `Change #${n} was closed, so its preview is gone.`,
    };
  const sha = pr.head.sha;
  if (pr.head.repo?.full_name !== REPO && !(await approved(n, sha)))
    throw new Sorry(
      `Change #${n} comes from outside the project. It opens here after somebody in the team has read its newest commit and approved it.`
    );
  const dir = `${n}-${sha.slice(0, 10)}`,
    old = await stateOf(dir);
  let files = old?.files;
  if (!files) {
    const t = await api(`git/trees/${sha}?recursive=1`);
    if (!t || t.truncated) throw new Sorry(`GitHub does not give the list of files of change #${n}.`);
    files = Object.fromEntries(t.tree.filter(f => f.type === 'blob').map(f => [f.path, f.sha]));
  }
  await save(dir, { sha, files, at: Date.now() });
  return { dir };
}

// the name git gives to these bytes: two files with the same name are the same file
async function gitName(bytes) {
  const head = new TextEncoder().encode(`blob ${bytes.byteLength}\0`),
    all = new Uint8Array(head.length + bytes.byteLength);
  all.set(head);
  all.set(new Uint8Array(bytes), head.length);
  return [...new Uint8Array(await crypto.subtle.digest('SHA-1', all))]
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

async function bytesOf(state, path) {
  const address = path.split('/').map(encodeURIComponent).join('/'),
    live = await fetch(LIVE + address).catch(() => null);
  if (live?.ok) {
    const bytes = await live.arrayBuffer();
    if ((await gitName(bytes)) === state.files[path]) return bytes;
  }
  const r = await fetch(RAW + state.sha + '/' + address, { cache: 'force-cache' });
  return r.ok ? r.arrayBuffer() : r.status;
}

// Runs in the page, before anything else. Settings and tuning drafts of a preview are kept apart from the live game's, so a change can't spoil them
function apart(prefix) {
  // word from another tab that a setting changed: only this preview's own, under the name the page knows
  addEventListener('storage', e => {
    if (!e.isTrusted) return;
    e.stopImmediatePropagation();
    if (e.key?.startsWith(prefix))
      dispatchEvent(
        new StorageEvent('storage', { key: e.key.slice(prefix.length), oldValue: e.oldValue, newValue: e.newValue })
      );
  });
  for (const name of ['localStorage', 'sessionStorage'])
    try {
      const s = window[name],
        mine = () => Object.keys(s).filter(k => k.startsWith(prefix));
      Object.defineProperty(window, name, {
        value: {
          getItem: k => s.getItem(prefix + k),
          setItem: (k, v) => s.setItem(prefix + k, v),
          removeItem: k => s.removeItem(prefix + k),
          clear: () => mine().forEach(k => s.removeItem(k)),
          key: i => mine()[i]?.slice(prefix.length) ?? null,
          get length() {
            return mine().length;
          },
        },
      });
    } catch {} // storage is switched off in this browser
}

async function answer(request, n, dir, path) {
  const state = await stateOf(dir),
    page = request.mode === 'navigate';
  if (page && (!state || Date.now() - state.at > CHECK_AGAIN)) {
    const to = new URL(HERE);
    to.searchParams.set('pr', n);
    to.searchParams.set('page', path + new URL(request.url).search);
    return Response.redirect(to.href, 302); // the browser itself carries over what stands behind a #
  }
  if (!path || path.endsWith('/')) path += 'index.html';
  if (!state || !Object.hasOwn(state.files, path)) return new Response('Not in this change', { status: 404 });
  let body = await bytesOf(state, path);
  if (typeof body === 'number') return new Response('GitHub does not give this file', { status: body });
  const type = path.split('.').pop().toLowerCase(),
    headers = { 'content-type': TYPES[type] || 'application/octet-stream', 'cache-control': 'no-store' };
  if (type === 'html')
    body = new TextDecoder()
      .decode(body)
      .replace(/^\s*(<!doctype[^>]*>)?/i, m => `${m}<script>(${apart})('preview-${n}:')</script>`);
  // Safari asks for sound in pieces
  const part = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range') || '');
  if (part && type !== 'html' && +part[1] < body.byteLength) {
    const from = +part[1],
      to = Math.min(part[2] ? +part[2] : Infinity, body.byteLength - 1);
    headers['content-range'] = `bytes ${from}-${to}/${body.byteLength}`;
    return new Response(body.slice(from, to + 1), { status: 206, headers });
  }
  return new Response(body, { headers });
}

addEventListener('install', () => skipWaiting());
addEventListener('message', e =>
  e.waitUntil(
    open(String(e.data?.open)).then(
      r => e.ports[0].postMessage(r),
      x => e.ports[0].postMessage({ why: x instanceof Sorry ? x.message : `The preview does not work here: ${x.message}` })
    )
  )
);
addEventListener('fetch', e => {
  const { origin, pathname } = new URL(e.request.url),
    m = (origin + pathname).startsWith(HERE) && /^((\d+)-[0-9a-f]{10})\/(.*)$/.exec((origin + pathname).slice(HERE.length));
  if (!m || e.request.method !== 'GET') return; // everything else goes its normal way
  let path;
  try {
    path = decodeURIComponent(m[3]);
  } catch {
    return;
  }
  e.respondWith(answer(e.request, m[2], m[1], path));
});
