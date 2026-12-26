// The battle's own sine, cosine, arc tangent, arc sine, length and power.
// Each browser works out the whole battle by itself from the same orders, so every sum has to give the same answer to
// the last figure in all of them. The built-in ones don't. These use only + - * / floor and sqrt, which do.
// The rules use these and never the built-in ones (TESTS.sums in tools/check.mjs holds them to it). Drawing may use either
const { floor, sqrt, PI } = Math;

// half pi in two parts, the first short enough that a whole number of quarter turns times it is exact
const A = 1.5707963267341256,
  B = 6.077100506506192e-11;
// the two series, good from -pi/4 to pi/4
const ks = r => {
  const z = r * r;
  return (
    r +
    r *
      z *
      (-1 / 6 +
        z *
          (1 / 120 +
            z *
              (-1 / 5040 +
                z *
                  (1 / 362880 +
                    z * (-1 / 39916800 + z * (1 / 6227020800 + z * (-1 / 1307674368000 + z / 355687428096000)))))))
  );
};
const kc = r => {
  const z = r * r;
  return (
    1 +
    z *
      (-1 / 2 +
        z *
          (1 / 24 +
            z *
              (-1 / 720 +
                z *
                  (1 / 40320 +
                    z *
                      (-1 / 3628800 +
                        z *
                          (1 / 479001600 +
                            z * (-1 / 87178291200 + z * (1 / 20922789888000 - z / 6402373705728000))))))))
  );
};
// the sine of x and `q` quarter turns more
const turned = (x, q) => {
  // a huge angle would lose itself in the sums below. % is exact in every browser
  if (x > 1e5 || x < -1e5) x %= 2 * PI;
  const n = floor(x * (2 / PI) + 0.5),
    r = x - n * A - n * B,
    k = (n + q) & 3;
  return k === 0 ? ks(r) : k === 1 ? kc(r) : k === 2 ? -ks(r) : -kc(r);
};
export const sin = x => turned(x, 0);
export const cos = x => turned(x, 1);

// the arc tangent of 0 to 1: of half the angle first, so that the series is short
const small = t => {
  const h = t / (1 + sqrt(1 + t * t)),
    z = h * h;
  let s = 0;
  for (let n = 47; n > 0; n -= 2) s = 1 / n - z * s;
  return 2 * h * s;
};
// a -0 counts as below nought, as in the built-in one
const below = v => v < 0 || (v === 0 && 1 / v < 0);
export const atan2 = (y, x) => {
  const a = x < 0 ? -x : x,
    b = y < 0 ? -y : y + 0; // -0 + 0 is 0, so that the sign is put on once, below
  if (a === 0 && b === 0) return below(x) ? (below(y) ? -PI : PI) : y;
  let r = b > a ? PI / 2 - small(a / b) : small(b / a);
  if (x < 0) r = PI - r;
  return below(y) ? -r : r;
};
export const asin = x => atan2(x, sqrt((1 - x) * (1 + x)));
// two or three sides
export const hypot = (x, y = 0, z = 0) => sqrt(x * x + y * y + z * z);
// x to the power 1.6, for x from nought up: y to the eighth, where y to the fifth is x
export const pow16 = x => {
  if (x <= 0) return 0;
  let y = 1;
  for (let i = 0; i < 60; i++) {
    const q = y * y;
    y = (4 * y + x / (q * q)) / 5;
  }
  const q = y * y,
    r = q * q;
  return r * r;
};
