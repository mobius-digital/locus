/* A small QR code maker, so "Continue on your phone" needs no outside service (the link would leave this page).
 * Byte mode, low error correction, versions 1 to 10 (271 characters). window.HUB_QR(text) -> an <svg> string. */
(function (G) {
'use strict';
const ECC = [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18], BLOCKS = [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4];
const ALIGN = [0, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
const rawBits = v => { let r = (16 * v + 128) * v + 64; if (v > 1) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v > 6) r -= 36; } return r; };
const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
function generator(n) { const g = Array(n - 1).fill(0).concat(1); let root = 1; for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { g[j] = mul(g[j], root); if (j + 1 < n) g[j] ^= g[j + 1]; } root = mul(root, 2); } return g; }
function remainder(data, g) { const r = g.map(() => 0); for (const b of data) { const f = b ^ r.shift(); r.push(0); g.forEach((c, i) => { r[i] ^= mul(c, f); }); } return r; }

function modules(text) {
  const bytes = [...new TextEncoder().encode(text)];
  let v = 1; const cap = v => Math.floor(rawBits(v) / 8) - ECC[v] * BLOCKS[v], len = v => (v < 10 ? 8 : 16);
  while (v <= 10 && 4 + len(v) + bytes.length * 8 > cap(v) * 8) v++;
  if (v > 10) return null;
  const bits = [], push = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1); };
  push(4, 4); push(bytes.length, len(v)); bytes.forEach(b => push(b, 8)); push(0, Math.min(4, cap(v) * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let p = 0xEC; data.length < cap(v); p ^= 0xEC ^ 0x11) data.push(p);
  // split into blocks, add error correction, interleave
  const nb = BLOCKS[v], raw = Math.floor(rawBits(v) / 8), short = nb - raw % nb, sl = Math.floor(raw / nb), g = generator(ECC[v]), blocks = []; let k = 0;
  for (let i = 0; i < nb; i++) { const d = data.slice(k, k += sl - ECC[v] + (i < short ? 0 : 1)), e = remainder(d, g); if (i < short) d.push(null); blocks.push(d.concat(e)); }
  const all = []; for (let i = 0; i < blocks[0].length; i++) for (const b of blocks) if (b[i] != null) all.push(b[i]);
  // draw
  const n = v * 4 + 17, m = Array.from({ length: n }, () => Array(n).fill(false)), fn = Array.from({ length: n }, () => Array(n).fill(false));
  const set = (x, y, d) => { if (x < 0 || y < 0 || x >= n || y >= n) return; m[y][x] = !!d; fn[y][x] = true; };
  for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, d !== 2 && d !== 4); }
  const A = ALIGN[v], z = A.length - 1;
  A.forEach((a, i) => A.forEach((b, j) => { if ((i === 0 && j === 0) || (i === 0 && j === z) || (i === z && j === 0)) return; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(a + x, b + y, Math.max(Math.abs(x), Math.abs(y)) !== 1); }));
  const format = mask => { const d = (1 << 3) | mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((d << 10) | r) ^ 0x5412, bit = i => (b >>> i) & 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i)); set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(n - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) set(8, n - 15 + i, bit(i)); set(8, n - 8, 1); };
  format(0);
  if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = (v << 12) | r; for (let i = 0; i < 18; i++) { const x = n - 11 + i % 3, y = Math.floor(i / 3), d = (b >>> i) & 1; set(x, y, d); set(y, x, d); } }
  let i = 0; for (let r = n - 1; r >= 1; r -= 2) { if (r === 6) r = 5; for (let t = 0; t < n; t++) for (let j = 0; j < 2; j++) { const x = r - j, y = ((r + 1) & 2) === 0 ? n - 1 - t : t; if (!fn[y][x] && i < all.length * 8) { m[y][x] = !!((all[i >>> 3] >>> (7 - (i & 7))) & 1); i++; } } }
  const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const flip = k => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fn[y][x] && MASK[k](x, y) === 0) m[y][x] = !m[y][x]; };
  // the mask with the fewest long runs, solid squares and lopsided light and dark
  const cost = () => { let c = 0, dark = 0; for (let y = 0; y < n; y++) { let a = 0, b = 0; for (let x = 0; x < n; x++) { dark += m[y][x]; a = x && m[y][x] === m[y][x - 1] ? a + 1 : 1; b = x && m[x][y] === m[x - 1][y] ? b + 1 : 1; c += (a === 5 ? 3 : a > 5 ? 1 : 0) + (b === 5 ? 3 : b > 5 ? 1 : 0); if (x && y && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x] && m[y][x] === m[y - 1][x - 1]) c += 3; } } return c + Math.abs(dark / n / n - .5) * 200; };
  let best = 0, low = Infinity; for (let k = 0; k < 8; k++) { flip(k); format(k); const c = cost(); if (c < low) { low = c; best = k; } flip(k); }
  flip(best); format(best); return m;
}
G.HUB_QR = text => {
  const m = modules(text); if (!m) return '';
  let d = ''; m.forEach((r, y) => r.forEach((on, x) => { if (on) d += `M${x} ${y}h1v1h-1z`; }));
  return `<svg class="qr" viewBox="-4 -4 ${m.length + 8} ${m.length + 8}" role="img" aria-label="Code to scan with your phone" shape-rendering="crispEdges"><path fill="#fff" d="M-4-4h${m.length + 8}v${m.length + 8}h-${m.length + 8}z"/><path fill="#111415" d="${d}"/></svg>`;
};
})(typeof window !== 'undefined' ? window : globalThis);
