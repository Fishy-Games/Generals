// How much of the battlefield is in, in words and as a bar. It counts what has really come over the line, so it never runs
// ahead of the truth. tools/first.mjs measures NEED and fails when it is wrong
const $ = i => document.getElementById(i);

// megabytes of pictures and shapes that have to be in before a battle can start, on a computer and on a phone
export const NEED = { high: 30, low: 14.3 };
// what a battle waits for. A wreck or ruin close to the camera also gets its finer shape and pictures (mid.glb, prop.glb).
// Those may come before or after the start, whichever is quicker, so they don't count
const WAITED = /\/assets\/(map\/|props\/(?!.*\/(mid|prop)\.glb))/;
// how much of the bar is for the download. The rest is for making the first units
const LINE = 0.9;

export function loading(low) {
  const need = NEED[low ? 'low' : 'high'];
  let got = 0,
    made = 0,
    over = false;
  const show = () => {
    const part = over ? 1 : Math.min(0.99, LINE * Math.min(1, got / need) + (1 - LINE) * made);
    for (const b of document.querySelectorAll('[data-loaded]')) b.style.width = part * 100 + '%';
    const words = over ? 'The battlefield is ready.' : `Loading the battlefield: ${Math.floor(part * 100)}%`;
    $('soon').textContent = over ? words : `${words}. You can choose, and start, while it loads.`;
    $('how-far').textContent = words;
  };
  // the browser tells of each file when it is in, also when it comes from its own store
  const watch = new PerformanceObserver(list => {
    for (const e of list.getEntries()) if (WAITED.test(e.name)) got += e.encodedBodySize / 1e6;
    show();
  });
  watch.observe({ type: 'resource', buffered: true });
  show();
  return {
    // megabytes so far, for tools/first.mjs
    came: () => got,
    // part: how many of the first units are made, from 0 to 1
    units(part) {
      made = part;
      show();
    },
    done() {
      over = true;
      watch.disconnect();
      show();
    },
    failed(words) {
      watch.disconnect();
      $('soon').textContent = $('how-far').textContent = words;
    },
  };
}
