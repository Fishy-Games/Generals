// The banks of a trench. The ground of the map has one height for everybody and nothing can dig into it, so a trench is
// two banks of earth with a floor between them. This is their height, for whoever is drawn climbing over. Only for
// drawing: the match knows nothing of it.
import { FRONT, BACK } from '../base-walls.js';
import { spec } from './rules.js';
const along = (line, d) => {
  if (d <= line[0][0]) return line[0][1];
  for (let i = 1; i < line.length; i++)
    if (d < line[i][0]) {
      const [a, y] = line[i - 1],
        [b, h] = line[i];
      return y + ((h - y) * (d - a)) / (b - a);
    }
  return 0;
};
export function bank(walls, x, z) {
  for (const p of walls) {
    if (!spec(p).dug || p.gone) continue;
    const dx = x - p.x,
      dz = z - p.z;
    if (dx * dx + dz * dz > 16) continue;
    const s = Math.sin(p.turn),
      c = Math.cos(p.turn);
    if (Math.abs(dx * s + dz * c) > p.len / 2) continue;
    const across = dx * c - dz * s;
    return along(across > 0 ? FRONT : BACK, Math.abs(across)) * p.built;
  }
  return 0;
}
