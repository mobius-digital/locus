/* Small pictures made in the browser before a file is sent, so nobody waits on a server and no paid tool is used.
   A JPEG, PNG or WebP is drawn smaller. A camera raw carries its own JPEG inside: embedded() finds it. A clip gives one
   frame. When none of that works the file still goes up; the library then shows its type instead of a picture. */

/** The biggest JPEG inside a TIFF-shaped raw (Sony ARW, Nikon NEF, Canon CR2, DNG): [offset, length] or null. */
export function embedded(buf, total = buf.byteLength) {
  const v = new DataView(buf); if (v.byteLength < 16) return null;
  const le = v.getUint16(0) === 0x4949; if (!le && v.getUint16(0) !== 0x4d4d) return null;
  const u16 = o => v.getUint16(o, le), u32 = o => v.getUint32(o, le), todo = [u32(4)], seen = new Set(); let best = null;
  const offer = (o, n) => { if (o > 0 && n > 4000 && o + n <= total && (!best || n > best[1])) best = [o, n]; };
  while (todo.length && seen.size < 40) {
    const at = todo.shift(); if (!at || seen.has(at) || at + 2 > v.byteLength) continue; seen.add(at);
    const n = u16(at), t = {}; if (at + 2 + n * 12 + 4 > v.byteLength) continue;
    for (let i = 0; i < n; i++) {
      const e = at + 2 + i * 12, tag = u16(e), type = u16(e + 2), count = u32(e + 4);
      if (tag === 0x14a) { if (count === 1) todo.push(u32(e + 8)); else { const p = u32(e + 8); for (let k = 0; k < Math.min(count, 8) && p + k * 4 + 4 <= v.byteLength; k++) todo.push(u32(p + k * 4)); } }
      else if ([0x103, 0x111, 0x117, 0x201, 0x202].includes(tag) && count === 1) t[tag] = type === 3 ? u16(e + 8) : u32(e + 8);
    }
    offer(t[0x201], t[0x202]); if (t[0x103] === 6 || t[0x103] === 7) offer(t[0x111], t[0x117]);
    todo.push(u32(at + 2 + n * 12));
  }
  return best;
}
const RAW = /\.(arw|cr2|nef|dng|rw2)$/i;
async function source(file) {
  if (RAW.test(file.name)) {
    const hit = embedded(await file.slice(0, 1024 * 1024).arrayBuffer(), file.size); if (!hit) return null;
    const blob = file.slice(hit[0], hit[0] + hit[1], 'image/jpeg'), top = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
    return top[0] === 0xff && top[1] === 0xd8 ? createImageBitmap(blob) : null;
  }
  if (/^video\//.test(file.type) || /\.(mp4|mov|m4v)$/i.test(file.name)) return frame(file);
  return /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name) ? createImageBitmap(file) : null;
}
function frame(file) {
  return new Promise(ok => {
    const v = document.createElement('video'), url = URL.createObjectURL(file), end = x => { clearTimeout(t); URL.revokeObjectURL(url); ok(x); }, t = setTimeout(() => end(null), 8000);
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.onerror = () => end(null); v.onloadeddata = () => { v.currentTime = Math.min(1, (v.duration || 2) / 2); };
    v.onseeked = () => createImageBitmap(v).then(end, () => end(null)); v.src = url;
  });
}
const shrink = async (img, max) => { const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, 'image/jpeg', .82)); };
/** { s, l, w, h } or null. w and h are left out for a raw: its inside picture is smaller than the photo. */
export async function small(file) {
  let img = null; try { img = await source(file); } catch { /* the browser cannot open it */ }
  if (!img) return null;
  const [s, l] = [await shrink(img, 640), await shrink(img, 2000)], raw = RAW.test(file.name), out = { s, l, w: raw ? null : img.width, h: raw ? null : img.height, ar: img.width / img.height }; img.close?.();
  return s && l ? out : null;
}
