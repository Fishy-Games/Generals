#!/usr/bin/env python3
"""Turns the source pictures of a surface (colour, height, roughness) into the sheets the game loads.
Run: python3 tools/surfaces.py [name ...]      needs Pillow and numpy. The pictures are in assets/surfaces/source/

Colour, height and roughness get exactly the same cut and blend, so they keep lining up. Out come, in assets/surfaces/:
  <name>-color.webp   colour as a change from the middle colour: half grey means "leave the game's own colour alone"
  <name>-data.webp    five grey tiles, top to bottom: slope sideways, slope up and down, roughness, hollows, bare metal
  the same two with -low, at half size, for phones"""
import sys, os, numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets/surfaces')
SIZE = 1024
# every file says inside that it was made by AI. Never take this out
MARK = b'''<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"/></rdf:RDF></x:xmpmeta>'''
# slope: how strong the relief is. rough: how much of the roughness picture is used. flat: how much of the large light and dark areas is evened out
SHEETS = {
  'paint':    dict(slope=.05, rough=.8, flat=.9),
  'steel':    dict(slope=.05, rough=.9, flat=.7),
  'concrete': dict(slope=.10, rough=.4, flat=.7),
  'canvas':   dict(slope=.30, rough=.3, flat=.95),
  'clay':     dict(slope=.14, rough=.4, flat=.85),
  'felt':     dict(slope=.28, rough=.2, flat=.85, contrast=.6),
  'armour':   dict(slope=.12, rough=.6, flat=.9),
  'soil':     dict(slope=.30, rough=.3, flat=.8),
}
lin = lambda v: np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)

def cut(ref):
    """width and height of a piece whose far edge looks like its near edge, so threads stay whole"""
    n = ref.shape[0]; g = ref - ref.mean(); size = []
    for axis in (1, 0):
        a = g if axis else g.T; best = (-9, 0)
        for w in range(n - 330, n - 110):
            p, q = a[:, :96], a[:, w:w + 96]; c = float((p * q).mean() / (p.std() * q.std() + 1e-9))
            best = max(best, (c, w))
        size.append(best[1])
    return size

lift = lambda v, k: v.mean((0, 1)) + (v - v.mean((0, 1))) / np.sqrt(k * k + (1 - k) ** 2)

def tile(a, w, h, m=64):
    """fades the strip just past the edge into the start, so the picture repeats without a line.
    Mixing two pictures washes them out, so the strip gets its contrast back"""
    t = np.linspace(0, 1, m); t = t * t * (3 - 2 * t); f = a.shape[2:] and (1,) or ()
    x = a[:, :w].copy(); k = t.reshape((1, m) + f); x[:, :m] = lift(a[:, :m] * k + a[:, w:w + m] * (1 - k), k)
    y = x[:h].copy(); k = t.reshape((m, 1) + f); y[:m] = lift(x[:m] * k + x[h:h + m] * (1 - k), k); return y

def blur(a, s):
    h, w = a.shape; fy, fx = np.fft.fftfreq(h)[:, None], np.fft.rfftfreq(w)[None]
    return np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * (np.pi * s) ** 2 * (fx * fx + fy * fy)), a.shape)

def resize(a, s=SIZE):
    f = lambda c: np.asarray(Image.fromarray(c.astype(np.float32), 'F').resize((s, s), Image.LANCZOS))
    return np.dstack([f(a[..., i]) for i in range(a.shape[2])]) if a.ndim == 3 else f(a)

def make(name, o):
    pic = lambda k, mode: np.asarray(Image.open(f'{OUT}/source/{name}-{k}.webp').convert(mode).resize((2048, 2048), Image.LANCZOS), dtype=np.float64) / 255
    col, hgt, rgh = lin(pic('colour', 'RGB')), pic('height', 'L'), pic('rough', 'L')
    w, h = cut(pic('colour', 'L')); col, hgt, rgh = (tile(a, w, h) for a in (col, hgt, rgh))
    even = lambda a: a - o['flat'] * (blur(a, w / 9) - a.mean())
    lum = col.mean(2); col = col / (1 + o['flat'] * (blur(lum, w / 9) / lum.mean() - 1))[..., None]
    col, hgt, rgh = resize(col), resize(even(hgt)), resize(even(rgh))
    ratio = np.clip(col / np.median(col.reshape(-1, 3), axis=0) * .5, 0, 1)
    ratio = np.clip(.5 + (ratio - .5) * o.get('contrast', 1), 0, 1); ratio = np.clip(ratio * .5 / ratio.mean(), 0, 1)
    dx, dy = [(np.roll(hgt, -1, a) - np.roll(hgt, 1, a)) for a in (1, 0)]; k = o['slope'] / np.sqrt((dx * dx + dy * dy).mean() + 1e-12)
    slope = [np.clip(.5 - d * k * .5, 0, 1) for d in (dx, dy)]
    r = np.clip(.5 + (rgh - np.median(rgh)) * o['rough'], 0, 1)
    d = hgt - blur(hgt, 10); hollow = np.clip(1 + np.minimum(d / (d.std() * 5 + 1e-9), 0), .25, 1)
    step = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
    med = np.median(rgh); metal = np.zeros_like(rgh)
    if name == 'paint': metal = step(.06, .18, med - rgh)           # bare steel in the chips
    if name == 'steel': metal = 1 - step(.05, .20, rgh - med)       # all of it except the rust
    for s, tag in ((SIZE, ''), (SIZE // 2, '-low')):
        put = lambda a: np.uint8(np.clip(resize(a, s) if s != SIZE else a, 0, 1) * 255 + .5)
        Image.fromarray(put(ratio), 'RGB').save(f'{OUT}/{name}-color{tag}.webp', quality=88, method=6, xmp=MARK)
        Image.fromarray(np.vstack([put(a) for a in (*slope, r, hollow, metal)]), 'L').convert('RGB').save(f'{OUT}/{name}-data{tag}.webp', quality=86, method=6, xmp=MARK)
    edge = lambda a: float(np.abs(a[:, 0] - a[:, -1]).mean() / (np.abs(np.diff(a, axis=1)).mean() + 1e-9))
    print(f'{name:9} cut {w} x {h}, step over the join {edge(ratio.mean(2)):.2f} of an ordinary step, bare metal {metal.mean() * 100:.1f}%')

for n in (sys.argv[1:] or SHEETS): make(n, SHEETS[n])
