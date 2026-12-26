// The lighter copies of a damaged, destroyed or half-built unit, ready to draw. Making them takes seconds, so
// `npm run looks -- <unit-id>` makes them once and keeps them beside the unit, for example damaged.bin. This file writes
// and reads them.
import * as THREE from 'three';
import { vehicleMat, infantryMat } from '../world.js';
import { surfaceMat } from '../surface.js';
import { coatMat } from '../coat.js';
import { skinMat } from '../skin.js';

// what the material of soldiers is recognised by
const CLOTH = String(infantryMat({ faction: 'usa' }).onBeforeCompile);
export const fileOf = name => name.toLowerCase() + '.bin';
// the copies in each file: close by, close by on a phone, and far away
export const DETAIL = [1, 0.45, 1];
// one corner: place in millimetres, direction, colour, and the four paint numbers. Dark colours need the finest steps, so
// the root is kept
const MM = 1000,
  PAINT = 512,
  PARTS = [
    ['position', 3, Int16Array, v => v * MM, v => v / MM],
    ['normal', 3, Int8Array, v => v * 127, v => v / 127],
    ['color', 3, Uint8Array, v => Math.sqrt(Math.min(1, v)) * 255, v => (v / 255) ** 2],
    ['aP', 4, Uint16Array, v => v * PAINT, v => v / PAINT],
  ];

// about: what is written at the top. shapes: [{geometry, material, ...where it belongs}]
export function pack(about, shapes) {
  const mats = [...new Set(shapes.map(s => s.material))],
    blocks = [],
    list = shapes.map(({ geometry: g, material, ...where }) => {
      const n = g.attributes.position.count,
        Index = n < 65536 ? Uint16Array : Uint32Array;
      for (const [name, , Kind, to] of PARTS) {
        const top = Kind.BYTES_PER_ELEMENT * 8 - (Kind === Int16Array || Kind === Int8Array ? 1 : 0);
        blocks.push(
          Kind.from(g.attributes[name].array, v => {
            const q = Math.round(to(v));
            if (!(Math.abs(q) < 2 ** top)) throw new Error(`${name} is too large to write: ${v}`);
            return q;
          }),
        );
      }
      blocks.push(Index.from(g.index.array));
      return { ...where, mat: mats.indexOf(material), corners: n, index: g.index.count };
    }),
    head = new TextEncoder().encode(
      JSON.stringify({
        ...about,
        mats: mats.map(m => ({
          sheets: !!m.userData.sheets,
          cloth: String(m.onBeforeCompile) === CLOTH || undefined, // the crew of a buggy
          skin: m.userData.skin?.paints, // the skin of an aircraft
          both: m.side === THREE.DoubleSide,
          dust: m.userData.dust,
        })),
        shapes: list,
      }),
    ),
    round = n => Math.ceil(n / 4) * 4,
    out = new Uint8Array(4 + round(head.length) + blocks.reduce((n, b) => n + round(b.byteLength), 0));
  new DataView(out.buffer).setUint32(0, head.length, true);
  out.set(head, 4);
  let at = 4 + round(head.length);
  for (const b of blocks) {
    out.set(new Uint8Array(b.buffer), at);
    at += round(b.byteLength);
  }
  return out;
}

const about = buffer =>
  JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, new DataView(buffer).getUint32(0, true))));
// what is in the file: the same as was given to pack
export function unpack(buffer, meta) {
  const head = about(buffer),
    mats = head.mats.map(({ sheets, cloth, skin, both, dust }) => {
      const paint = cloth
          ? infantryMat
          : skin
            ? () =>
                skinMat(
                  { ...meta, ...(dust !== undefined && { dust }) },
                  skin.map(([r, m, p]) => ({ r, m, p })),
                )
            : !sheets
              ? vehicleMat
              : meta.kind === 'building'
                ? surfaceMat
                : coatMat,
        m = paint(dust === undefined ? meta : { ...meta, dust });
      if (both) m.side = THREE.DoubleSide;
      if (m.userData.edge) m.userData.edge.value = 0; // a lighter copy: coat.js
      // paints that differ only in dust or shelter must not share one shader
      const key = `${m.customProgramCacheKey()} ${dust} ${meta.shelter}${cloth ? ' ' + meta.faction : ''}`;
      m.customProgramCacheKey = () => key;
      return m;
    });
  let at = 4 + Math.ceil(new DataView(buffer).getUint32(0, true) / 4) * 4;
  const take = (Kind, n) => {
    const a = new Kind(buffer, at, n);
    at += Math.ceil(a.byteLength / 4) * 4;
    return a;
  };
  return {
    ...head,
    shapes: head.shapes.map(({ mat, corners, index, ...where }) => {
      const geometry = new THREE.BufferGeometry();
      for (const [name, size, Kind, , from] of PARTS)
        geometry.setAttribute(
          name,
          new THREE.BufferAttribute(Float32Array.from(take(Kind, corners * size), from), size),
        );
      geometry.setIndex(new THREE.BufferAttribute(take(corners < 65536 ? Uint16Array : Uint32Array, index).slice(), 1));
      return { ...where, geometry, material: mats[mat] };
    }),
  };
}
const unzip = data =>
  new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
export const read = async (data, meta) => unpack(await unzip(data), meta);
export const headOf = async data => about(await unzip(data));
export async function load(meta, name) {
  const r = await fetch(new URL(`../../assets/${meta.faction}/${meta.id}/${fileOf(name)}`, import.meta.url));
  if (!r.ok) throw new Error(`${meta.id} ${name}: ${r.status}`);
  return read(await r.arrayBuffer(), meta);
}
