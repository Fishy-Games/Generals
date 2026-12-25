// Choices from the soundboard, and what still has to be found.
//   npm run sounds                 lists every sound that needs a better recording, with the reason and suggested pages
//   npm run sounds -- <number>     takes a request that "Send my choices" made on GitHub, by its number
//   npm run sounds -- <file>       the same from a text file
// Only choices about sounds we have are taken. If anything in it is wrong, nothing is written.
import fs from 'fs';
import { apply, slotsOf, WHY } from '../wiki/sounds.js';
const F = 'assets/sound/sources.json',
  list = JSON.parse(fs.readFileSync(F, 'utf8')),
  a = process.argv[2];
if (a) {
  let text;
  if (/^\d+$/.test(a)) {
    const i = await (await fetch(`https://api.github.com/repos/Fishy-Games/Generals/issues/${a}`)).json();
    // the project is public, so anyone can send one
    if (!['OWNER', 'MEMBER', 'COLLABORATOR'].includes(i.author_association)) {
      console.error(`Request ${a} is not from someone in the team. Nothing was changed`);
      process.exit(1);
    }
    text = i.body || '';
  } else text = fs.readFileSync(a, 'utf8');
  const m = text.match(/```json\s*(\{[\s\S]*?\})\s*```/);
  let mine;
  try {
    mine = JSON.parse(m[1]);
  } catch {
    console.error('There are no choices in this text');
    process.exit(1);
  }
  const bad = apply(list, mine, new Date().toISOString().slice(0, 10));
  if (bad.length) {
    console.error('Nothing was changed:\n- ' + bad.join('\n- '));
    process.exit(1);
  }
  fs.writeFileSync(F, JSON.stringify(list, null, 1) + '\n');
  console.log('The choices are in ' + F + '\n');
}
const want = slotsOf(list).filter(s => s.options.some(o => o.flag));
console.log(want.length ? `${want.length} to find:` : 'Every sound suits. Nothing to find');
for (const s of want) {
  console.log(`\n${s.key}   search for: ${s.search}`);
  for (const o of s.options)
    console.log(
      `  ${o.files[0]}: ${o.flag ? [...o.flag.why.map(w => WHY[w]), o.flag.note].filter(Boolean).join('. ') || 'a better one is wanted' : 'suits'}${o.flag?.links ? '\n    try ' + o.flag.links.join('\n    try ') : ''}`,
    );
}
