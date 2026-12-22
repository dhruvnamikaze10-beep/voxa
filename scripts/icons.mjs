// Rasterises the Voxa logo (same geometry as public/favicon.svg, 64-unit grid)
// into PNG buffers at any size, and packs PNGs into a Windows .ico.
import zlib from 'node:zlib';

const BRAND = [0x1e, 0x7b, 0xf2];
const ACCENT = [0xff, 0xb0, 0x20];
const WHITE = [255, 255, 255];

function sdRoundRect(x, y, half, r) {
  const qx = Math.abs(x - half) - (half - r);
  const qy = Math.abs(y - half) - (half - r);
  const ox = Math.max(qx, 0);
  const oy = Math.max(qy, 0);
  return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
}

function sdSegment(px, py, ax, ay, bx, by) {
  const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
  const h = Math.max(0, Math.min(1, (pax * bax + pay * bay) / (bax * bax + bay * bay)));
  return Math.hypot(pax - bax * h, pay - bay * h);
}

/**
 * RGBA pixels of the logo. `full` = square edge-to-edge background (Android adaptive
 * layers get cropped by the launcher); otherwise rounded square with transparent corners.
 */
export function drawLogo(size, { full = false, padding = 0 } = {}) {
  const px = new Uint8ClampedArray(size * size * 4);
  const inner = size - padding * 2;
  const s = inner / 64; // units → pixels
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      // sample at pixel centre, in 64-unit logo space
      const x = (i + 0.5 - padding) / s;
      const y = (j + 0.5 - padding) / s;
      const aa = 0.75 / s; // ~0.75px antialias band in logo units
      const cover = (d) => Math.max(0, Math.min(1, 0.5 - d / (2 * aa)));

      const bg = full ? 1 : cover(sdRoundRect(x, y, 32, 16));
      const v = Math.min(sdSegment(x, y, 18, 20, 32, 46), sdSegment(x, y, 32, 46, 46, 20)) - 3.5;
      const dot = Math.hypot(x - 50, y - 14) - 5;
      const cv = cover(v) * (full ? 1 : bg);
      const cd = cover(dot) * (full ? 1 : bg);

      let r = BRAND[0], g = BRAND[1], b = BRAND[2];
      const mix = (col, a) => {
        r = r + (col[0] - r) * a;
        g = g + (col[1] - g) * a;
        b = b + (col[2] - b) * a;
      };
      mix(WHITE, cv);
      mix(ACCENT, cd);
      const o = (j * size + i) * 4;
      px[o] = r;
      px[o + 1] = g;
      px[o + 2] = b;
      px[o + 3] = Math.round(255 * Math.max(bg, full ? 1 : 0));
    }
  }
  return px;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(zlib.crc32(td) >>> 0);
  return Buffer.concat([len, td, crc]);
}

export function encodePng(size, rgba) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0; // filter: none
    Buffer.from(rgba.buffer, y * size * 4, size * 4).copy(raw, y * (size * 4 + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

export function logoPng(size, opts) {
  return encodePng(size, drawLogo(size, opts));
}

/** Windows .ico containing PNG images (supported since Windows Vista). */
export function buildIco(sizes = [16, 24, 32, 48, 64, 128, 256]) {
  const pngs = sizes.map((s) => logoPng(s));
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2); // icon
  header.writeUInt16LE(sizes.length, 4);
  let offset = header.length;
  sizes.forEach((s, i) => {
    const e = 6 + i * 16;
    header[e] = s >= 256 ? 0 : s;
    header[e + 1] = s >= 256 ? 0 : s;
    header[e + 2] = 0;
    header[e + 3] = 0;
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(pngs[i].length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += pngs[i].length;
  });
  return Buffer.concat([header, ...pngs]);
}
