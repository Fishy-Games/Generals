// Checks the posts of the news page, news/news.json. npm run check calls this
import fs from 'fs';

const words = s => typeof s === 'string' && s.trim() !== '';
// a real day, written as 2026-12-25
const day = d => /^\d{4}-\d\d-\d\d$/.test(d) && new Date(d + 'T00:00Z').toJSON()?.slice(0, 10) === d;
// what _config.yml leaves out of the website. * stands for anything
const left = fs
  .readFileSync('_config.yml', 'utf8')
  .split('\n')
  .filter(l => l.startsWith('  - '))
  .map(l => l.slice(4).trim().replace(/"/g, ''))
  .map(p => new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '(/.*)?$'));

export function wrong(posts) {
  if (!Array.isArray(posts) || !posts.length) return ['there are no posts'];
  const er = [];
  posts.forEach((p, i) => {
    const no = why => er.push(`post ${i + 1} from the top: ${why}`),
      n = posts.length - i;
    if (p.version !== n)
      no(`version must be ${n}. The first post is 1, each next one is 1 more, and the newest is on top`);
    if (!day(p.date)) no(`date must be a real day, written as 2026-12-25, not ${p.date}`);
    else if (i && p.date > posts[i - 1].date) no('its date is later than that of the newer post above it');
    for (const k of ['title', 'missing', 'next', 'picture', 'alt']) if (!words(p[k])) no(`${k} is empty`);
    if (!(p.items?.length >= 3 && p.items.length <= 5)) no('it needs 3 to 5 items');
    if (Array.isArray(p.items) && !p.items.every(t => words(t?.head) && words(t?.text)))
      no('every item needs a head and a text');
    if (words(p.picture)) {
      if (!fs.existsSync(p.picture)) no(`there is no picture ${p.picture}`);
      else if (left.some(r => r.test(p.picture))) no(`_config.yml leaves ${p.picture} out of the website`);
    }
  });
  return er;
}

// prints the result like the other checks, and returns how many faults there are
export function news() {
  let er, posts;
  try {
    er = wrong((posts = JSON.parse(fs.readFileSync('news/news.json', 'utf8'))));
  } catch (e) {
    er = [e.message];
  }
  console.log(`${er.length ? 'FAIL' : 'ok  '} news: ${posts?.length ?? 0} posts`);
  er.forEach(e => console.log('     - ' + e));
  return er.length;
}
