// Runs many jobs side by side, each in a process of its own. check.mjs and export.mjs use it.
import os from 'os';
import { execFile } from 'node:child_process';
// '2/3' is the second of three shares of a list. Together the shares are always the whole list. Neighbours go to different
// shares, so slow jobs belong next to each other
export function share(list, which) {
  const [, k, n] = (/^(\d+)\/(\d+)$/.exec(which) || []).map(Number);
  if (!(k >= 1 && k <= n && n <= list.length)) throw new Error(`"${which}" is not a share. Ask for one like 2/3`);
  return list.filter((_, i) => i % n === k - 1);
}
// Runs node <file> <name> for every name, as many at a time as there are processors. What a job says is printed in one
// piece when it is done. A job that says FAIL, stops halfway or says nothing has failed. Gives back the names that failed
export async function sideBySide(file, names) {
  const line = [...names],
    failed = [];
  const work = async () => {
    for (let name; (name = line.shift());) {
      const [e, out, err] = await new Promise(yes =>
        execFile(process.execPath, [file, name], { maxBuffer: 1e8 }, (...r) => yes(r)),
      );
      process.stdout.write(out + err);
      if (!e && out && !/^FAIL/m.test(out)) continue;
      failed.push(name);
      if (!/^FAIL/m.test(out)) console.log(`FAIL ${name} stopped before it was finished`);
    }
  };
  await Promise.all(Array.from({ length: os.availableParallelism() }, work));
  console.log(
    failed.length ? `FAIL ${failed.length} of ${names.length}: ${failed.join(', ')}` : `All ${names.length} are fine`,
  );
  return failed;
}
