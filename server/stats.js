// The match data box: it holds the records the pages send until GitHub has collected them (tools/match-report.mjs).
// It has no network, so it can be tested. It knows no rules of the game, keeps nothing on disk, and stores no address:
// an address is only counted, to stop one visitor filling the box
export const LIMITS = { body: 300e3, records: 500, total: 40e6, puts: 60, window: 600e3 };

export function makeBox({ now = () => Date.now() } = {}) {
  const kept = new Map(), // one for each battle: a battle that was left and then finished takes its own place
    asked = new Map();
  let size = 0;
  const drop = key => {
    size -= kept.get(key)?.length || 0;
    kept.delete(key);
  };
  return {
    // the answer as an HTTP status
    put(text, from) {
      const t = now(),
        times = (asked.get(from) || []).filter(at => t - at < LIMITS.window);
      if (times.length >= LIMITS.puts) return 429;
      if (asked.size > 10000) asked.clear();
      asked.set(from, [...times, t]);
      if (text.length > LIMITS.body) return 413;
      let r;
      try {
        r = JSON.parse(text);
      } catch {
        return 400;
      }
      if (r?.battle !== 'generals-stats' || r.format !== 1 || typeof r.seed !== 'string') return 400;
      if (!Array.isArray(r.sides) || r.sides.length !== 2) return 400;
      const key = `${r.mode}|${r.seed}|${r.side}`.slice(0, 1100);
      drop(key);
      kept.set(key, JSON.stringify(r));
      size += kept.get(key).length;
      // the oldest go first
      for (const k of kept.keys()) {
        if (kept.size <= LIMITS.records && size <= LIMITS.total) break;
        drop(k);
      }
      return 204;
    },
    // all of them, as the text of a list
    all: () => `[${[...kept.values()].join(',')}]`,
  };
}
