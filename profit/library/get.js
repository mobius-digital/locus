/* Downloads. One file comes straight from where it is kept. Several come as one zip the worker makes while it sends it, so
   nothing is copied anywhere. On an iPhone a zip lands in Files, so a few photos can go into Photos instead, through the
   phone's own share sheet. */
import { fits, short, weigh, fileName } from './model.js';

const enc = encodeURIComponent, IMG = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', heic: 'image/heic', webp: 'image/webp' }, mime = f => IMG[String(f.x || '').toLowerCase()];
export const saveAs = f => `${fileName(f)}.${f.x}`;
export const getUrl = f => `${f.orig}${f.orig.includes('?') ? '&' : '?'}dl=${f.sent ? 1 : enc(saveAs(f))}`;
export const IPHONE = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
const shares = () => { try { return !!navigator.canShare?.({ files: [new File(['x'], 'a.jpg', { type: 'image/jpeg' })] }); } catch { return false; } };
/* The phone holds these in memory until they are saved, so it is a few, not a shoot. */
export const canSave = list => IPHONE && list.length > 0 && list.length <= 20 && weigh(list) <= 3e8 && list.every(mime) && shares();

/** The browser's own download, with its own progress. The page stays where it is. */
export function start(url) { const a = document.createElement('a'); a.href = url; a.rel = 'noreferrer'; a.download = ''; a.hidden = true; document.body.append(a); a.click(); a.remove(); }

/** One zip of these files. ask(ids) gets a teammate's ticket; a visitor's link is its own key and is asked first, so a
 *  link that was turned off says so on the page instead of leaving a broken file behind. Answers what is in it. */
export async function zip(list, { base, look, mine, all, ask }) {
  if (!fits(list)) throw new Error('That is too much for one download. Pick fewer.');
  if (!look) { const t = await ask(list.map(f => f.id)); start(t.url); return t; }
  const url = `${base}/library-zip/${enc(look)}?${new URLSearchParams({ ...(all ? {} : { f: list.map(short).join('.') }), ...(mine ? { mine } : {}) })}`;
  let r; try { r = await fetch(`${url}&check=1`, { cache: 'no-store', referrerPolicy: 'no-referrer' }); } catch { throw new Error('No connection. Try again.'); }
  if (!r.ok) throw Object.assign(new Error((await r.json().catch(() => ({}))).error || 'The download could not start. Try again in a minute.'), { status: r.status });
  start(url); return r.json().catch(() => null);
}
/** One photo, or a few into a phone's Photos, come straight from where they are kept, so the page asks the link first and
 *  tells it that one was saved. Answers the ones that are not on the link any more, or null when the link is off.
 *  only = just ask. With no answer at all the save goes on. */
export const noted = (base, look, list, only) => fetch(`${base}/library-look/${enc(look)}/got?${new URLSearchParams({ ...(only ? { check: 1 } : {}), f: list.map(f => f.id).join('.') })}`, { method: 'POST', keepalive: true, referrerPolicy: 'no-referrer' }).then(async r => (r.status === 404 ? null : (await r.json().catch(() => ({}))).gone || []), () => []);

/** The photos themselves, for the phone's share sheet, three at a time. told(n) runs as each one arrives. */
export async function fetchAll(list, told) {
  const out = new Array(list.length); let i = 0, n = 0;
  await Promise.all(Array.from({ length: Math.min(3, list.length) }, async () => {
    while (i < list.length) { const k = i++, f = list[k], r = await fetch(f.orig, { referrerPolicy: 'no-referrer' }); if (!r.ok) throw new Error('One photo did not arrive.'); out[k] = new File([await r.blob()], saveAs(f), { type: mime(f) }); told(++n); }
  }));
  return out;
}
