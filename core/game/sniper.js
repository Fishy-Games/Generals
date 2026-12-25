// Snipers: hard to spot, and they hold their fire at what they can't hurt. A unit with a `spot` number in data.js hides.
// Only numbers, no drawing. match.js runs it
import { spec } from './rules.js';
import { skin } from './zones.js';
// hidden: standing still, outside a vehicle, and no shot for the last `shown` seconds
export const hidden = (m, u) =>
  spec(u).spot > 0 && u.health > 0 && u.speed < 0.2 && !u.in && !u.boarding && !(m.t - u.fired < spec(u).shown);
// too far for u to make t out, d metres away. A spy drone looks straight down, and finds him like anyone else
export const unseen = (m, u, t, d) => d >= spec(t).spot && !spec(u).spy && hidden(m, t);
// by himself he fires only at soldiers. Anything else he can barely scratch, and the shot gives him away
export const holds = (u, t) => spec(u).spot > 0 && skin(t) !== 'foot';
