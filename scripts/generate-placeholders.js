/**
 * Генератор PNG-заглушек для отсутствующей графики.
 * Использует только встроенные модули Node.js.
 */
const fs = require("fs");
const zlib = require("zlib");
const path = require("path");

const OUT_DIR = path.resolve(__dirname, "..", "src", "assets", "sprites", "placeholders");

const PLACEHOLDERS = [
  { name: "missile.png",       w: 16, h: 8,  r: 0xff, g: 0x00, b: 0x00, a: 0xff },
  { name: "missilePRO.png",    w: 12, h: 6,  r: 0x00, g: 0xff, b: 0x00, a: 0xff },
  { name: "helicopter.png",    w: 32, h: 32, r: 0x00, g: 0x00, b: 0xff, a: 0xff },
  { name: "helicopter_fire.png", w: 16, h: 16, r: 0xff, g: 0x66, b: 0x00, a: 0xff },
  { name: "spark.png",         w: 4,  h: 4,  r: 0xff, g: 0xff, b: 0x00, a: 0xff },
  { name: "selection.png",     w: 40, h: 40, r: 0xff, g: 0xff, b: 0x00, a: 0x4d },
];

function crc32(buf) {
  let crc = 0xffffffff;
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c;
  }
  for (let i = 0; i < buf.length; i++) {
    crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeB = Buffer.from(type);
  const crcData = Buffer.concat([typeB, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcData));
  return Buffer.concat([len, typeB, data, crc]);
}

function makePNG(w, h, r, g, b, a) {
  // Строим raw пиксельные данные (с filter byte 0 в начале каждой строки)
  const rowSize = 1 + w * 4; // filter byte + RGBA
  const raw = Buffer.alloc(rowSize * h);
  for (let y = 0; y < h; y++) {
    const off = y * rowSize;
    raw[off] = 0; // filter: None
    for (let x = 0; x < w; x++) {
      const pOff = off + 1 + x * 4;
      raw[pOff] = r;
      raw[pOff + 1] = g;
      raw[pOff + 2] = b;
      raw[pOff + 3] = a;
    }
  }

  const compressed = zlib.deflateSync(raw);

  // IHDR
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 6;  // color type: RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", compressed),
    makeChunk("IEND", Buffer.alloc(0)),
  ]);
}

// Генерация
if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

for (const ph of PLACEHOLDERS) {
  const png = makePNG(ph.w, ph.h, ph.r, ph.g, ph.b, ph.a);
  const filePath = path.join(OUT_DIR, ph.name);
  fs.writeFileSync(filePath, png);
  console.log(`Created ${filePath} (${ph.w}x${ph.h}, ${png.length} bytes)`);
}

console.log("Done.");
