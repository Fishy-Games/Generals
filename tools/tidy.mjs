// Lays out the code that several people work on: the battle and the wiki. Nobody formats by hand.
//   npm run tidy        formats it, and wraps long comments
//   npm run check       fails while something isn't tidy
// It only changes spaces, line breaks and brackets, never what the code does.
// data.js and grid.js are left alone because tools write them, and the units because each one belongs to one person at a time.
import fs from 'fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as prettier from 'prettier';

const WIDE = 120,
  MOST = 140;
const FOLDERS = ['core/game', 'wiki'],
  ALONE = ['core/game/data.js'];

export const files = () =>
  FOLDERS.flatMap(d => fs.readdirSync(d).map(f => `${d}/${f}`)).filter(f => /\.m?js$/.test(f) && !ALONE.includes(f));

// Breaks a long comment into lines. One that stands behind code moves to the line above it.
// The parser says what is a comment, so text that only looks like one is safe
async function wrap(text, o) {
  const lines = text.split('\n'),
    { ast } = await prettier.__debug.parse(text, { ...o, parser: 'babel' });
  for (const c of ast.comments.reverse()) {
    const at = c.loc.start,
      line = lines[at.line - 1];
    if (c.type !== 'CommentLine' || line.length <= MOST) continue;
    const dent = line.match(/^\s*/)[0],
      code = line.slice(0, at.column).trimEnd(),
      out = [dent + '//'];
    for (const word of c.value.trim().split(' ')) {
      if (out.at(-1).length + word.length + 1 > WIDE) out.push(dent + '//');
      out[out.length - 1] += ' ' + word;
    }
    if (code) out.push(code);
    lines.splice(at.line - 1, 1, ...out);
  }
  return lines.join('\n');
}

export async function tidy(f, text) {
  const o = { ...(await prettier.resolveConfig(path.resolve(f))), filepath: f };
  return prettier.format(await wrap(await prettier.format(text, o), o), o);
}
export async function untidy() {
  const list = [];
  for (const f of files()) {
    const t = fs.readFileSync(f, 'utf8').replace(/\r/g, '');
    if ((await tidy(f, t)) !== t) list.push(f);
  }
  return list;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  for (const f of files()) {
    const t = fs.readFileSync(f, 'utf8').replace(/\r/g, ''),
      n = await tidy(f, t);
    if (n !== t) {
      fs.writeFileSync(f, n);
      console.log('tidied', f);
    }
  }
