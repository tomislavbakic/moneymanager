/**
 * Generates simple PNG app icons without external deps.
 * Usage: node scripts/gen-icons.mjs
 * Output: public/icons/icon-192.png, icon-512.png, icon-maskable-512.png
 */
import zlib from "node:zlib";
import fs from "node:fs";
import path from "node:path";

const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const out = Buffer.alloc(8 + data.length + 4);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function encodePng(w, h, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  const raw = Buffer.alloc(h * (w * 4 + 1));
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function hex(h) {
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
}

const EMERALD = hex("#059669");
const DARK = hex("#047857");
const WHITE = [255, 255, 255];

function inRoundRect(x, y, x0, y0, x1, y1, r) {
  if (x < x0 || x >= x1 || y < y0 || y >= y1) return false;
  const cx = Math.max(x0 + r, Math.min(x, x1 - r - 1));
  const cy = Math.max(y0 + r, Math.min(y, y1 - r - 1));
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r || (x >= x0 + r && x < x1 - r) || (y >= y0 + r && y < y1 - r);
}

function draw(size, { maskable }) {
  const px = Buffer.alloc(size * size * 4);
  const set = (x, y, [r, g, b], a = 255) => {
    const i = (y * size + x) * 4;
    px[i] = r;
    px[i + 1] = g;
    px[i + 2] = b;
    px[i + 3] = a;
  };
  const s = size / 512;
  const radius = maskable ? 0 : Math.round(96 * s);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      set(x, y, EMERALD, radius ? 0 : 255);
      if (radius && inRoundRect(x, y, 0, 0, size, size, radius)) set(x, y, EMERALD);
    }
  }
  // wallet body
  const bx0 = Math.round(110 * s), bx1 = Math.round(402 * s);
  const by0 = Math.round(190 * s), by1 = Math.round(330 * s);
  const br = Math.round(28 * s);
  for (let y = by0; y < by1; y++)
    for (let x = bx0; x < bx1; x++)
      if (inRoundRect(x, y, bx0, by0, bx1, by1, br)) set(x, y, WHITE);
  // wallet flap
  const fy1 = Math.round(238 * s);
  for (let y = by0; y < fy1; y++)
    for (let x = bx0; x < bx1; x++)
      if (inRoundRect(x, y, bx0, by0, bx1, by1, br)) set(x, y, DARK);
  // slot circle
  const cx = Math.round(340 * s), cy = Math.round(284 * s), cr = Math.round(30 * s);
  for (let y = cy - cr; y <= cy + cr; y++)
    for (let x = cx - cr; x <= cx + cr; x++) {
      const dx = x - cx, dy = y - cy;
      if (dx * dx + dy * dy <= cr * cr) set(x, y, EMERALD);
    }
  return encodePng(size, size, px);
}

const outDir = path.resolve("public", "icons");
fs.mkdirSync(outDir, { recursive: true });
for (const [name, size, maskable] of [
  ["icon-192.png", 192, false],
  ["icon-512.png", 512, false],
  ["icon-maskable-512.png", 512, true],
]) {
  fs.writeFileSync(path.join(outDir, name), draw(size, { maskable }));
  console.log("wrote", name);
}
