// The news page. Every post comes from news.json, newest first. Its words go in as plain text, never as html
const make = (tag, set, ...inside) => {
  const e = Object.assign(document.createElement(tag), set);
  e.append(...inside);
  return e;
};
const day = d => new Date(d).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
const row = ({ head, text }) => make('div', { className: 'item' }, make('h3', {}, head), make('p', {}, text));
const post = (p, i) => {
  const id = `version-${p.version}`,
    title = make('h2', { id: `${id}-title` }, p.title),
    when = make(
      'p',
      { className: 'when' },
      make('a', { href: `#${id}` }, `Version ${p.version}`),
      make('time', { dateTime: p.date }, day(p.date)),
    ),
    picture = make('img', { loading: i ? 'lazy' : 'eager', src: p.picture, alt: p.alt }),
    more = [
      { head: 'Known problem', text: p.missing },
      { head: 'Coming next', text: p.next },
    ],
    e = make(
      'article',
      { id },
      when,
      make('div', {}, title, picture, ...p.items.map(row), make('div', { className: 'more' }, ...more.map(row))),
    );
  e.setAttribute('aria-labelledby', title.id);
  return e;
};
const box = document.querySelector('#posts');
try {
  const r = await fetch('news/news.json');
  if (!r.ok) throw new Error(`news.json: ${r.status}`);
  box.replaceChildren(...(await r.json()).map(post));
  // the browser looked for #version-1 before the posts were there
  if (location.hash) location.replace(location.hash);
} catch (e) {
  console.warn(e);
  box.replaceChildren(make('p', { role: 'alert' }, 'The news could not be loaded. Try again in a moment.'));
}
