// Exports a code-built unit to binary glTF (.glb) + meta JSON for the Godot test.
// Run: npm run export -- m1a2-abrams   (default: first unit in assets/index.js)
//      npm run export -- m1a2-abrams Destroyed   (one version. Without a name you get the unit and all its versions)
//      npm run export -- all           (every unit, side by side. all 2/3: the second of three shares of them)
//
// Why pure Node: the unit geometry is already plain arrays (position, normal,
// colour, aP), so no browser or new dependency is needed. The only browser API
// build() touches is the decal canvas in core/parts.js; below is a small
// recording canvas that captures the draw calls decal() makes (filled paths,
// circles, text) and rasterises them to PNG. It is a subset of Canvas2D: if a
// future decal uses more (gradients, images, transforms), extend it here.
//
// Determinism: Math.random is replaced with a seeded generator while build()
// runs, so decal wear (core/parts.js) is identical on every export.
//
// Axes: units are authored +x forward, +y up, +z right. That is already
// right-handed (forward x up = right), so coordinates export unchanged and
// Godot sees the same axes: +x is the tank's forward there too.
//
// Paint data: the aP attribute (edge, roughness, metalness, paint) is packed
// into TEXCOORD_0 = (edge, roughness) and TEXCOORD_1 = (metalness, paint/2)
// (paint exceeds 1 for camouflage shifts in core/parts.js),
// both unsigned-byte normalised. Godot exposes those as UV and UV2 in shaders,
// which is verified by godot/vehicle.gdshader actually using them. Decal
// meshes keep their real UVs in TEXCOORD_0 and a textured material instead.
//
// Surface sheets: a building made with core/surface.js adds 2 to the paint for each sheet. That goes out as TEXCOORD_2 = (sheet, 0),
// whole numbers in unsigned bytes / 255, and the sheets themselves stay in assets/surfaces/, named in the material and the JSON.
//
// Soldiers: a unit whose build() returns skinned meshes and clips also gets a glTF skin (JOINTS_0, WEIGHTS_0,
// inverse bind matrices, standard humanoid bone names) and one glTF animation per clip. Clips are plain bone
// keyframes, so nothing from core/soldier.js is needed in the engine.
import fs from 'fs';
import zlib from 'zlib';
import {UNITS} from '../assets/index.js';
import {PUMP_HOW} from '../core/pump.js';
import {SHEETS, FILES} from '../core/surface.js';
import {SKIN} from '../core/skin.js';
import {share, sideBySide} from './side.mjs';

// ---------- deterministic random ----------
function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- recording canvas (the subset core/parts.js decal() uses) ----------
// 5x7 stencil font, rows top to bottom, for decal text.
const FONT = {
  A: ['01110','10001','10001','11111','10001','10001','10001'],
  B: ['11110','10001','10001','11110','10001','10001','11110'],
  C: ['01110','10001','10000','10000','10000','10001','01110'],
  D: ['11100','10010','10001','10001','10001','10010','11100'],
  E: ['11111','10000','10000','11110','10000','10000','11111'],
  F: ['11111','10000','10000','11110','10000','10000','10000'],
  G: ['01110','10001','10000','10111','10001','10001','01111'],
  H: ['10001','10001','10001','11111','10001','10001','10001'],
  I: ['01110','00100','00100','00100','00100','00100','01110'],
  J: ['00111','00010','00010','00010','00010','10010','01100'],
  K: ['10001','10010','10100','11000','10100','10010','10001'],
  L: ['10000','10000','10000','10000','10000','10000','11111'],
  M: ['10001','11011','10101','10101','10001','10001','10001'],
  N: ['10001','11001','10101','10011','10001','10001','10001'],
  O: ['01110','10001','10001','10001','10001','10001','01110'],
  P: ['11110','10001','10001','11110','10000','10000','10000'],
  Q: ['01110','10001','10001','10001','10101','10010','01101'],
  R: ['11110','10001','10001','11110','10100','10010','10001'],
  S: ['01111','10000','10000','01110','00001','00001','11110'],
  T: ['11111','00100','00100','00100','00100','00100','00100'],
  U: ['10001','10001','10001','10001','10001','10001','01110'],
  V: ['10001','10001','10001','10001','10001','01010','00100'],
  W: ['10001','10001','10001','10101','10101','11011','10001'],
  X: ['10001','01010','00100','00100','00100','01010','10001'],
  Y: ['10001','01010','00100','00100','00100','00100','00100'],
  Z: ['11111','00001','00010','00100','01000','10000','11111'],
  0: ['01110','10001','10011','10101','11001','10001','01110'],
  1: ['00100','01100','00100','00100','00100','00100','01110'],
  2: ['01110','10001','00001','00010','00100','01000','11111'],
  3: ['11111','00010','00100','00010','00001','10001','01110'],
  4: ['00010','00110','01010','10010','11111','00010','00010'],
  5: ['11111','10000','11110','00001','00001','10001','01110'],
  6: ['00110','01000','10000','11110','10001','10001','01110'],
  7: ['11111','00001','00010','00100','01000','01000','01000'],
  8: ['01110','10001','10001','01110','10001','10001','01110'],
  9: ['01110','10001','10001','01111','00001','00010','01100'],
  '-': ['00000','00000','00000','11111','00000','00000','00000'],
  '.': ['00000','00000','00000','00000','00000','01100','01100'],
  '/': ['00001','00010','00010','00100','01000','01000','10000'],
  ' ': ['00000','00000','00000','00000','00000','00000','00000'],
};

class RecContext {
  constructor(canvas) {
    this.canvas = canvas;
    this.fillStyle = '#000000';
    this.font = '10px sans-serif';
    this.textAlign = 'left';
    this.textBaseline = 'alphabetic';
    this.globalAlpha = 1;
    this.globalCompositeOperation = 'source-over';
    this.path = [];
  }
  beginPath() { this.path = []; }
  moveTo(x, y) { this.path.push({t: 'poly', pts: [[x, y]]}); }
  lineTo(x, y) {
    const last = this.path[this.path.length - 1];
    if (last && last.t === 'poly') last.pts.push([x, y]);
    else this.path.push({t: 'poly', pts: [[x, y]]});
  }
  arc(x, y, r) { this.path.push({t: 'circle', x, y, r}); }
  fillRect(x, y, w, h) {
    this.canvas.ops.push({
      shapes: [{t: 'rect', x, y, w, h}], style: this.fillStyle,
      alpha: this.globalAlpha, op: this.globalCompositeOperation,
    });
  }
  fill() {
    this.canvas.ops.push({
      shapes: this.path, style: this.fillStyle,
      alpha: this.globalAlpha, op: this.globalCompositeOperation,
    });
    this.path = [];
  }
  fillText(text, x, y) {
    const size = parseFloat(this.font) || 10;
    this.canvas.ops.push({
      shapes: [{t: 'text', text: String(text).toUpperCase(), x, y, size,
                align: this.textAlign, baseline: this.textBaseline}],
      style: this.fillStyle, alpha: this.globalAlpha, op: this.globalCompositeOperation,
    });
  }
}
class RecCanvas {
  constructor() { this.width = 0; this.height = 0; this.ops = []; }
  getContext() { return new RecContext(this); }
}

function parseColour(style) {
  const m = /^#([0-9a-f]{6})$/i.exec(style || '');
  if (!m) return [0, 0, 0];
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function inPoly(pts, x, y) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function shapeCovers(shape, x, y) {
  if (shape.t === 'poly') return inPoly(shape.pts, x, y);
  if (shape.t === 'circle') return (x - shape.x) ** 2 + (y - shape.y) ** 2 <= shape.r ** 2;
  if (shape.t === 'rect') return x >= shape.x && x < shape.x + shape.w && y >= shape.y && y < shape.y + shape.h;
  if (shape.t === 'text') {
    const cell = shape.size / 7;               // glyph height = font size
    const advance = cell * 6;                  // 5 cells + 1 spacing
    const width = advance * shape.text.length - cell;
    let x0 = shape.x;
    if (shape.align === 'center') x0 -= width / 2;
    else if (shape.align === 'right' || shape.align === 'end') x0 -= width;
    let y0 = shape.y;
    if (shape.baseline === 'middle') y0 -= shape.size / 2;
    else if (shape.baseline === 'bottom') y0 -= shape.size;
    const col = Math.floor((x - x0) / advance);
    if (col < 0 || col >= shape.text.length) return false;
    const glyph = FONT[shape.text[col]] || FONT[' '];
    const gx = Math.floor((x - x0 - col * advance) / cell);
    const gy = Math.floor((y - y0) / cell);
    if (gx < 0 || gx > 4 || gy < 0 || gy > 6) return false;
    return glyph[gy][gx] === '1';
  }
  return false;
}
function rasterise(canvas) {
  const w = Math.max(1, Math.round(canvas.width));
  const h = Math.max(1, Math.round(canvas.height));
  const rgba = new Float32Array(w * h * 4); // premultiplied-ish accumulation
  const SS = 3; // supersamples per axis
  for (const op of canvas.ops) {
    const [r, g, b] = parseColour(op.style);
    // Only scan the op's bounding box; wear circles would otherwise cost a
    // full-canvas pass each.
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (const s of op.shapes) {
      const pts = s.t === 'poly' ? s.pts
        : s.t === 'circle' ? [[s.x - s.r, s.y - s.r], [s.x + s.r, s.y + s.r]]
        : s.t === 'rect' ? [[s.x, s.y], [s.x + s.w, s.y + s.h]]
        : [[0, 0], [w, h]];
      for (const [px, py] of pts) {
        x0 = Math.min(x0, Math.floor(px)); y0 = Math.min(y0, Math.floor(py));
        x1 = Math.max(x1, Math.ceil(px)); y1 = Math.max(y1, Math.ceil(py));
      }
    }
    x0 = Math.max(0, x0); y0 = Math.max(0, y0);
    x1 = Math.min(w, x1); y1 = Math.min(h, y1);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      let cover = 0;
      for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
        const px = x + (sx + 0.5) / SS, py = y + (sy + 0.5) / SS;
        if (op.shapes.some(s => shapeCovers(s, px, py))) cover++;
      }
      if (!cover) continue;
      const a = op.alpha * cover / (SS * SS);
      const i = (y * w + x) * 4;
      if (op.op === 'destination-out') {
        rgba[i + 3] *= (1 - a);
      } else {
        const da = rgba[i + 3], out = a + da * (1 - a);
        if (out > 0) {
          rgba[i] = (r / 255 * a + rgba[i] * da * (1 - a)) / out;
          rgba[i + 1] = (g / 255 * a + rgba[i + 1] * da * (1 - a)) / out;
          rgba[i + 2] = (b / 255 * a + rgba[i + 2] * da * (1 - a)) / out;
        }
        rgba[i + 3] = out;
      }
    }
  }
  const bytes = Buffer.alloc(w * h * 4);
  for (let i = 0; i < rgba.length; i++) bytes[i] = Math.round(Math.min(1, Math.max(0, rgba[i])) * 255);
  return {width: w, height: h, bytes};
}

// ---------- minimal PNG encoder ----------
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 255] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function pngChunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function encodePng({width, height, bytes}) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0; // filter: none
    bytes.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw, {level: 9})),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------- glTF binary writer ----------
class Glb {
  constructor() {
    this.json = {
      asset: {version: '2.0', generator: 'Generals tools/export.mjs'},
      scene: 0, scenes: [{nodes: []}], nodes: [], meshes: [], materials: [],
      accessors: [], bufferViews: [], buffers: [{byteLength: 0}],
      textures: [], images: [], samplers: [{magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071}],
    };
    this.chunks = [];
    this.length = 0;
  }
  addBuffer(buf, target) {
    const pad = (4 - (this.length % 4)) % 4;
    if (pad) { this.chunks.push(Buffer.alloc(pad)); this.length += pad; }
    const view = {buffer: 0, byteOffset: this.length, byteLength: buf.length};
    if (target) view.target = target;
    this.json.bufferViews.push(view);
    this.chunks.push(buf);
    this.length += buf.length;
    return this.json.bufferViews.length - 1;
  }
  addAccessor(buf, componentType, type, count, opts = {}) {
    const view = this.addBuffer(buf, opts.target);
    const acc = {bufferView: view, componentType, type, count};
    if (opts.normalized) acc.normalized = true;
    if (opts.min) acc.min = opts.min;
    if (opts.max) acc.max = opts.max;
    this.json.accessors.push(acc);
    return this.json.accessors.length - 1;
  }
  finish() {
    this.json.buffers[0].byteLength = this.length;
    if (!this.json.textures.length) { delete this.json.textures; delete this.json.images; delete this.json.samplers; }
    let jsonBuf = Buffer.from(JSON.stringify(this.json), 'utf8');
    const jsonPad = (4 - (jsonBuf.length % 4)) % 4;
    if (jsonPad) jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(jsonPad, 0x20)]);
    const bin = Buffer.concat(this.chunks);
    const binPad = (4 - (bin.length % 4)) % 4;
    const binChunk = binPad ? Buffer.concat([bin, Buffer.alloc(binPad)]) : bin;
    const header = Buffer.alloc(12);
    header.writeUInt32LE(0x46546C67, 0); // 'glTF'
    header.writeUInt32LE(2, 4);
    header.writeUInt32LE(12 + 8 + jsonBuf.length + 8 + binChunk.length, 8);
    const jsonHead = Buffer.alloc(8);
    jsonHead.writeUInt32LE(jsonBuf.length, 0); jsonHead.writeUInt32LE(0x4E4F534A, 4); // JSON
    const binHead = Buffer.alloc(8);
    binHead.writeUInt32LE(binChunk.length, 0); binHead.writeUInt32LE(0x004E4942, 4); // BIN\0
    return Buffer.concat([header, jsonHead, jsonBuf, binHead, binChunk]);
  }
}

const clamp01 = v => Math.min(1, Math.max(0, v));
const toByte = v => Math.round(clamp01(v) * 255);

// Weld identical vertices (position+normal+colour+paint, or position+normal+uv
// for decals) and build an index. Returns typed arrays ready for accessors.
function weld(geo, kind) {
  const pos = geo.attributes.position.array;
  const nor = geo.attributes.normal.array;
  const count = geo.attributes.position.count;
  const srcIndex = geo.index ? geo.index.array : null;
  const triCount = (srcIndex ? srcIndex.length : count) / 3;
  const map = new Map();
  const outPos = [], outNor = [], outCol = [], outUv0 = [], outUv1 = [], outUv2 = [], outIndex = [];
  const col = geo.attributes.color?.array;
  const ap = geo.attributes.aP?.array;
  const uv = geo.attributes.uv?.array;
  const si = geo.attributes.skinIndex?.array, sw = geo.attributes.skinWeight?.array;
  const outJoints = [], outWeights = [];
  const mp = geo.morphAttributes.position?.[0].array, mn = geo.morphAttributes.normal?.[0].array;
  const outMorphPos = [], outMorphNor = [];
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  const vertex = i => {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    const nx = nor[i * 3], ny = nor[i * 3 + 1], nz = nor[i * 3 + 2];
    let key, c, u0, u1, u2;
    if (kind === 'vehicle') {
      c = [toByte(col[i * 3]), toByte(col[i * 3 + 1]), toByte(col[i * 3 + 2])];
      u0 = [toByte(ap[i * 4]), toByte(ap[i * 4 + 1])];       // edge, roughness
      const sheet = sheeted ? Math.floor((ap[i * 4 + 3] + .25) / 2) : 0;
      u1 = [toByte(ap[i * 4 + 2]), toByte((ap[i * 4 + 3] - sheet * 2) / 2)]; // metalness, paint/2 (camo shifts paint past 1)
      if (sheeted) u2 = [sheet, 0];
      key = [x, y, z, nx, ny, nz, ...c, ...u0, ...u1, ...(u2 || [])].join(',');
      if (si) for (let a = 0; a < 4; a++) key += `,${si[i * 4 + a]},${sw[i * 4 + a]}`;
      if (mp) for (let a = 0; a < 3; a++) key += `,${mp[i * 3 + a]},${mn[i * 3 + a]}`;
    } else {
      u0 = [uv[i * 2], 1 - uv[i * 2 + 1]]; // glTF UV origin is top-left
      key = [x, y, z, nx, ny, nz, u0[0], u0[1]].join(',');
    }
    let idx = map.get(key);
    if (idx === undefined) {
      idx = outPos.length / 3;
      map.set(key, idx);
      outPos.push(x, y, z); outNor.push(nx, ny, nz);
      if (c) outCol.push(...c);
      outUv0.push(...u0);
      if (u1) outUv1.push(...u1);
      if (u2) outUv2.push(...u2);
      if (si) for (let a = 0; a < 4; a++) { outJoints.push(si[i * 4 + a]); outWeights.push(sw[i * 4 + a]); }
      if (mp) for (let a = 0; a < 3; a++) { outMorphPos.push(mp[i * 3 + a]); outMorphNor.push(mn[i * 3 + a]); }
      for (let a = 0; a < 3; a++) {
        const v = [x, y, z][a];
        if (v < min[a]) min[a] = v;
        if (v > max[a]) max[a] = v;
      }
    }
    return idx;
  };
  for (let t = 0; t < triCount; t++) {
    const a = srcIndex ? srcIndex[t * 3] : t * 3;
    const b = srcIndex ? srcIndex[t * 3 + 1] : t * 3 + 1;
    const c = srcIndex ? srcIndex[t * 3 + 2] : t * 3 + 2;
    outIndex.push(vertex(a), vertex(b), vertex(c));
  }
  return {outPos, outNor, outCol, outUv0, outUv1, outUv2, outJoints, outWeights, outMorphPos, outMorphNor, outIndex, min, max, triCount};
}

function meshPrimitive(glb, geo, kind, material) {
  const w = weld(geo, kind);
  const attrs = {};
  attrs.POSITION = glb.addAccessor(
    Buffer.from(new Float32Array(w.outPos).buffer), 5126, 'VEC3', w.outPos.length / 3,
    {target: 34962, min: w.min, max: w.max});
  attrs.NORMAL = glb.addAccessor(
    Buffer.from(new Float32Array(w.outNor).buffer), 5126, 'VEC3', w.outNor.length / 3,
    {target: 34962});
  if (kind === 'vehicle') {
    attrs.COLOR_0 = glb.addAccessor(Buffer.from(w.outCol), 5121, 'VEC3', w.outCol.length / 3,
      {target: 34962, normalized: true});
    attrs.TEXCOORD_0 = glb.addAccessor(Buffer.from(w.outUv0), 5121, 'VEC2', w.outUv0.length / 2,
      {target: 34962, normalized: true});
    attrs.TEXCOORD_1 = glb.addAccessor(Buffer.from(w.outUv1), 5121, 'VEC2', w.outUv1.length / 2,
      {target: 34962, normalized: true});
    if (sheeted) attrs.TEXCOORD_2 = glb.addAccessor(Buffer.from(w.outUv2), 5121, 'VEC2', w.outUv2.length / 2,
      {target: 34962, normalized: true});
  } else {
    attrs.TEXCOORD_0 = glb.addAccessor(
      Buffer.from(new Float32Array(w.outUv0).buffer), 5126, 'VEC2', w.outUv0.length / 2,
      {target: 34962});
  }
  if (w.outJoints.length) {
    attrs.JOINTS_0 = glb.addAccessor(Buffer.from(new Uint16Array(w.outJoints).buffer), 5123, 'VEC4', w.outJoints.length / 4,
      {target: 34962});
    attrs.WEIGHTS_0 = glb.addAccessor(Buffer.from(new Float32Array(w.outWeights).buffer), 5126, 'VEC4', w.outWeights.length / 4,
      {target: 34962});
  }
  const indices = glb.addAccessor(
    Buffer.from(new Uint32Array(w.outIndex).buffer), 5125, 'SCALAR', w.outIndex.length,
    {target: 34963});
  const primitive = {attributes: attrs, indices, material};
  if (w.outMorphPos.length) {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    w.outMorphPos.forEach((v, i) => { v = Math.fround(v); lo[i % 3] = Math.min(lo[i % 3], v); hi[i % 3] = Math.max(hi[i % 3], v); });
    const add = (a, extra) => glb.addAccessor(Buffer.from(new Float32Array(a).buffer), 5126, 'VEC3', a.length / 3, {target: 34962, ...extra});
    primitive.targets = [{POSITION: add(w.outMorphPos, {min: lo, max: hi}), NORMAL: add(w.outMorphNor)}];
  }
  return {primitive, tris: w.triCount, verts: w.outPos.length / 3};
}

// ---------- main ----------
if (process.argv[2] === 'all') {
  const ids = Object.keys(UNITS), which = process.argv[3];
  process.exit((await sideBySide('tools/export.mjs', which ? share(ids, which) : ids)).length ? 1 : 0);
}
const id = process.argv[2] || Object.keys(UNITS)[0], member = +process.argv[3] || 1, // member: which soldier of a mixed team
  version = Number.isNaN(+process.argv[3]) ? process.argv[3] : ''; // or a damaged, destroyed or half-built version by its name
// a generated prop is already a .glb, so it is copied as it is, with its record and where it stands on the map
if (!UNITS[id] && fs.existsSync(`assets/props/${id}/prop.glb`)) {
  const {PROPS} = await import('../assets/props/index.js'), rec = JSON.parse(fs.readFileSync(`assets/props/${id}/prop.json`, 'utf8'));
  fs.mkdirSync('godot/assets', {recursive: true});
  fs.copyFileSync(`assets/props/${id}/prop.glb`, `godot/assets/${id}.glb`);
  fs.writeFileSync(`godot/assets/${id}.json`, JSON.stringify({...rec, export: {tool: 'tools/export.mjs', map: PROPS.filter(p => p.id === id).map(({along, across, turn}) => ({along, across, turn})), mapHow: 'metres along the track, metres to its right, degrees about +y'}}, null, 2) + '\n');
  console.log(`godot/assets/${id}.glb: copied, with its record`);
  process.exit(0);
}
if (!UNITS[id]) { console.error('Unknown unit ' + id); process.exit(1); }

// build() reaches for document (decals) and Math.random (decal wear).
globalThis.document = {createElement: () => new RecCanvas()};
const realRandom = Math.random;
Math.random = seededRandom(0xF15E1);
let meta, unit, sheeted = false;
try {
  const module = await UNITS[id]();
  ({meta, build: unit} = module);
  if (version && !meta.versions?.includes(version)) throw new Error(`${id} has no version called ${version}`);
  unit = version ? (await module.versions())[version]() : member === 1 ? unit() : unit(member);
  sheeted = !!unit.sheets;
} finally {
  Math.random = realRandom;
}

const glb = new Glb();
// the paints an aircraft's smooth skin goes on: read from the material the unit was built with
let skinPaints = [];
if (unit.skin) unit.root.traverse(o => { if (o.material?.userData?.skin) skinPaints = o.material.userData.skin.paints; });
if (unit.skin && !skinPaints.length) throw Error(id + ': says it has a smooth skin, but no mesh has one');

const vehicleMaterial = glb.json.materials.push({
  name: 'vehicle',
  ...(version ? {doubleSided: true} : {}), // torn sheet is seen from both sides
  pbrMetallicRoughness: {baseColorFactor: [1, 1, 1, 1], metallicFactor: 1, roughnessFactor: 1},
  extras: {generals: 'vertex colour + TEXCOORD_0=(edge,roughness) TEXCOORD_1=(metalness,paint); see godot/vehicle.gdshader',
    ...(unit.skin ? {skin: 'smooth aircraft skin from core/skin.js; see export.skin in the unit JSON'} : {})},
}) - 1;

const roleName = new Map([
  [unit.root, meta.id], [unit.turret, 'turret'], [unit.gun, 'gun'],
  [unit.eye, 'eye'], [unit.muzzle, 'muzzle'], [unit.exit, 'exit'], [unit.spawn, 'spawn'], [unit.body, 'fuselage'], [unit.glazing, 'glazing'],
  ...(unit.rotors || []).map(r => [r.node, r.name]),
]);
let totalTris = 0, totalVerts = 0, meshCount = 0, decalCount = 0;
const decalMaterials = new Map();

function decalMaterial(mesh) {
  const canvas = mesh.material.map.image;
  if (decalMaterials.has(canvas)) return decalMaterials.get(canvas);
  const png = encodePng(rasterise(canvas));
  const view = glb.addBuffer(png);
  const image = glb.json.images.push({bufferView: view, mimeType: 'image/png', name: `decal-${decalCount}`}) - 1;
  const texture = glb.json.textures.push({sampler: 0, source: image}) - 1;
  const material = glb.json.materials.push({
    name: `decal-${decalCount++}`,
    pbrMetallicRoughness: {baseColorTexture: {index: texture}, metallicFactor: 0, roughnessFactor: 0.85},
    alphaMode: 'BLEND',
    doubleSided: true,
  }) - 1;
  decalMaterials.set(canvas, material);
  return material;
}

// Node index of every exported object, and the skinned meshes still waiting for their skin.
const nodeOf = new Map(), skinned = [];
// Meshes that share a shape (road wheels, both tracks) are stored once and referenced by every node.
const shared = new Map();

function convert(obj, fallbackName) {
  const node = {name: roleName.get(obj) || obj.name || fallbackName};
  const p = obj.position, q = obj.quaternion, s = obj.scale;
  if (p.x || p.y || p.z) node.translation = [p.x, p.y, p.z];
  if (q.x || q.y || q.z || q.w !== 1) node.rotation = [q.x, q.y, q.z, q.w];
  if (s.x !== 1 || s.y !== 1 || s.z !== 1) node.scale = [s.x, s.y, s.z];
  if (obj.isSkinnedMesh) skinned.push([node, obj.skeleton]);
  if (obj.isMesh) {
    const kind = obj.geometry.attributes.aP ? 'vehicle' : 'decal';
    const material = kind === 'vehicle' ? vehicleMaterial : decalMaterial(obj);
    const seen = shared.get(obj.geometry);
    const {primitive, tris, verts} = seen || meshPrimitive(glb, obj.geometry, kind, material);
    totalTris += tris; if (!seen) totalVerts += verts; meshCount++;
    if (!roleName.has(obj) && !obj.name) node.name = kind === 'vehicle' ? fallbackName : `decal-${decalCount - 1}`;
    if (seen) node.mesh = seen.mesh;
    else {
      const mesh = {name: node.name, primitives: [primitive]};
      if (primitive.targets) { mesh.weights = [0]; mesh.extras = {targetNames: obj.geometry.morphAttributes.position.map(a => a.name)}; }
      node.mesh = glb.json.meshes.push(mesh) - 1;
      if (kind === 'vehicle') shared.set(obj.geometry, {primitive, tris, verts, mesh: node.mesh});
    }
  }
  const children = obj.children.map((child, i) => {
    let name = `${node.name}-child-${i}`;
    if (child.isMesh && child.geometry.attributes.aP) {
      if (obj === unit.root) name = 'hull';
      else if (obj === unit.turret) name = 'turret_mesh';
      else if (obj === unit.gun) name = 'gun_mesh';
    }
    return convert(child, name);
  });
  if (children.length) node.children = children;
  const index = glb.json.nodes.push(node) - 1;
  nodeOf.set(obj, index);
  return index;
}

// Name the three vehicle meshes by role for the Godot side: the hull mesh is
// the root's direct mesh child, turret/gun meshes sit under their pivots.
const rootIndex = convert(unit.root, meta.id);
glb.json.scenes[0].nodes = [rootIndex];
glb.json.nodes[rootIndex].extras = {generals: {meta}};

// ---------- skeleton and animations ----------
const skins = new Map();
for (const [node, skeleton] of skinned) {
  if (!skins.has(skeleton)) {
    const inverse = new Float32Array(skeleton.bones.length * 16);
    skeleton.boneInverses.forEach((m, i) => m.toArray(inverse, i * 16));
    glb.json.skins ||= [];
    skins.set(skeleton, glb.json.skins.push({
      name: 'soldier',
      joints: skeleton.bones.map(b => nodeOf.get(b)),
      skeleton: nodeOf.get(skeleton.bones[0]),
      inverseBindMatrices: glb.addAccessor(Buffer.from(inverse.buffer), 5126, 'MAT4', skeleton.bones.length),
    }) - 1);
  }
  node.skin = skins.get(skeleton);
}
const PATHS = {position: 'translation', quaternion: 'rotation', scale: 'scale'};
for (const clip of unit.clips || []) {
  const anim = {name: clip.name, samplers: [], channels: []}, times = new Map();
  for (const track of clip.tracks) {
    const dot = track.name.lastIndexOf('.'), target = unit.root.getObjectByName(track.name.slice(0, dot));
    if (!target) throw new Error(`${clip.name}: nothing called ${track.name}`);
    const key = track.times.join();
    if (!times.has(key)) times.set(key, glb.addAccessor(Buffer.from(new Float32Array(track.times).buffer), 5126, 'SCALAR', track.times.length,
      {min: [Math.min(...track.times)], max: [Math.max(...track.times)]}));
    const path = PATHS[track.name.slice(dot + 1)];
    const output = glb.addAccessor(Buffer.from(new Float32Array(track.values).buffer), 5126, path === 'rotation' ? 'VEC4' : 'VEC3', track.times.length);
    const sampler = anim.samplers.push({input: times.get(key), output, interpolation: 'LINEAR'}) - 1;
    anim.channels.push({sampler, target: {node: nodeOf.get(target), path}});
  }
  glb.json.animations ||= [];
  glb.json.animations.push(anim);
}

fs.mkdirSync('godot/assets', {recursive: true});
const role = version ? '-' + version.toLowerCase() : member === 1 ? '' : '-' + meta.roles[member - 1], glbPath = `godot/assets/${id}${role}.glb`;
const data = glb.finish();
fs.writeFileSync(glbPath, data);
const metaOut = {
  ...meta,
  ...(version ? {version} : {}),
  export: {
    tool: 'tools/export.mjs',
    triangles: totalTris, meshes: meshCount, weldedVertices: totalVerts,
    ...(unit.clips ? {bones: skinned[0][1].bones.length, animations: Object.fromEntries(unit.clips.map(c => [c.name, {seconds: +c.duration.toFixed(3), ...c.userData.game}]))} : {}),
    ...(unit.moving ? {moving: unit.moving.map(m => ({node: m.name, axis: m.axis, ...(m.slide ? {slide: true} : {}), limits: m.limits, moves: m.moves})),
      movingHow: 'Turn each node about axis by the right-hand rule, in degrees. moves: for each control, [setting, degrees] pairs with even change between them; add the controls up and stay within limits. gear, bays, canopy, doors, missiles, travel, jacks: 0 to 1. pitch, roll, yaw: -1 to 1. slide: the node slides along axis, and limits and moves are in metres. along, across, hook: a crane, 0 to 1'} : {}),
    ...(unit.job ? {job: unit.job, jobHow: 'The round of the crane. It goes from stop to stop, holds for the seconds given, and starts again. The hook is at carry while the crane travels. speed: how much of the way in a second. over: the hook comes down over the vehicle, so only for low ones'} : {}),
    ...(unit.crew ? {crew: unit.crew, crewHow: unit.crew.how || 'The mechanics, on the plan of the building in metres: x forward, z right. wait: where they stand inside. out: their way round the door. lane: x of the middle of the vehicle, z of the lane, z of the line they walk along. pump and weld: where the hose and the cable start. The people themselves are made in core/mechanics.js and are not in this file'} : {}),
    ...(unit.rotors?.length ? {rotors: unit.rotors.map(r => ({node: r.name, axis: r.axis, diameter: r.diameter, speed: r.speed}))} : {}),
    ...(unit.hold ? {hold: {node: unit.hold.node.name, size: unit.hold.size, how: 'Clear space inside: length, width, height in metres. The node is at the middle of the floor'}} : {}),
    ...(unit.sling ? {sling: {node: unit.sling.name, how: 'The cargo hook. Loads hang below this node'}} : {}),
    ...(unit.spawn ? {spawn: {node: 'spawn', position: (unit.root.updateMatrixWorld(true), unit.spawn.getWorldPosition(unit.spawn.position.clone()).toArray().map(v => +v.toFixed(3))), how: 'Where new units appear. The node faces the way they walk out'}} : {}),
    ...(unit.exit ? {exit: {node: 'exit', position: (unit.root.updateMatrixWorld(true), unit.exit.getWorldPosition(unit.exit.position.clone()).toArray().map(v => +v.toFixed(3))), how: 'Where troops step out. The node faces the way they walk'}} : {}),
    ...(unit.states ? {states: unit.states, statesHow: 'For each state, the nodes to hide. All other nodes are shown. The first state is how the unit starts'} : {}),
    ...(unit.stands ? {stands: unit.stands.map(s => ({...s, node: s.node.name})), standsHow: 'Where aircraft are kept. from: the first state that has it. until: the first state that no longer has it. size: the biggest aircraft it takes'} : {}),
    ...(unit.loads ? {loads: unit.loads, loadsHow: 'Goods, in the order they are used up. Hide each node as it is taken'} : {}),
    ...(unit.pump ? {pump: {...Object.fromEntries(['crank', 'pitman', 'beam', 'rod', 'bridle'].map(k => [k, unit.pump[k].name])), ...Object.fromEntries(['front', 'back', 'arm', 'reach', 'saddle', 'shaft', 'hang', 'start', 'speed'].map(k => [k, unit.pump[k]])), how: PUMP_HOW}} : {}),
    ...(unit.radars?.length ? {radars: unit.radars.map(r => ({node: r.name, axis: r.axis, speed: r.speed}))} : {}),
    ...(unit.running ? {running: {
      wheels: unit.running.wheels.map(w => ({node: w.node.name, side: w.side, radius: w.radius, ...(w.steerNode ? {steerNode: w.steerNode.name, steer: w.steer} : {})})),
      tracks: unit.running.tracks.map(t => ({node: t.node.name, side: t.side, pitch: t.pitch, blendShape: 'roll'})),
      how: 'd = metres that side has moved forward. Wheel: rotate about +z by -d/radius. Track: blend shape = fraction part of d/pitch. steerNode: rotate about +y, up to steer degrees either way; positive is left',
    }} : {}),
    axes: '+x forward, +y up, +z right, unchanged from authoring (right-handed)',
    ...(sheeted ? {sheets: {names: SHEETS.map(([name, metres]) => ({name, metres})), files: FILES.map(f => 'assets/surfaces/' + f), how: 'TEXCOORD_2.x * 255 rounded: 0 is no sheet, 1 the first name, and so on. Lay the sheet on from three sides, one repeat every so many metres. core/surface.js shows how it changes the paint'}} : {}),
    ...(unit.skin ? {skin: {...SKIN, paints: skinPaints, how: 'Panel lines, fasteners and panel shades, drawn by skinSheet() in core/skin.js; no picture file. It goes only where (roughness, metalness, paint) is one of paints, laid from above, side or front, one repeat every `metres`'}} : {}),
    paintData: 'TEXCOORD_0=(edge,roughness) TEXCOORD_1=(metalness,paint/2), ubyte normalised; COLOR_0 linear vertex colour',
  },
};
fs.writeFileSync(`godot/assets/${id}${role}.json`, JSON.stringify(metaOut, null, 2) + '\n');
console.log(`${glbPath}: ${(data.length / 1048576).toFixed(2)} MiB, ${totalTris} triangles, ` +
  `${meshCount} meshes, ${totalVerts} welded vertices, ${decalCount} decal texture(s)` +
  (unit.clips ? `, ${skinned[0][1].bones.length} bones, ${unit.clips.length} animations` : ''));
console.log(`godot/assets/${id}${role}.json: meta + export record`);
// damaged, destroyed and half-built are files of their own
if (!version && meta.versions) {
  const {execFileSync} = await import('child_process');
  for (const v of meta.versions) execFileSync(process.execPath, [process.argv[1], id, v], {stdio: 'inherit'});
}
// a mixed team is one file for each kind of soldier in it
if (member === 1 && meta.roles) {
  const {execFileSync} = await import('child_process');
  meta.roles.forEach((r, i) => { if (meta.roles.indexOf(r) === i && i) execFileSync(process.execPath, [process.argv[1], id, String(i + 1)], {stdio: 'inherit'}); });
}
