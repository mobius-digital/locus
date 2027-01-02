/* Motion: the durations, curves and hover timing every component uses (spec 4.5).
   UI motion stays under 300ms, enters with ease-out, animates transform and opacity only,
   exits at about 70% of the enter time. Reduced motion drops transforms and keeps a 120ms fade. */

export const DUR = { press: 120, pop: 180, sheet: 240, fast: 120, chart: 400 };
export const EASE = { out: 'cubic-bezier(.23, 1, .32, 1)', inOut: 'cubic-bezier(.77, 0, .175, 1)' };
/* Tooltips open after 350ms, close after 120ms; once one is open the next opens at once for 300ms. */
export const HOVER = { open: 350, close: 120, warm: 300 };

/** Is reduced motion on right now (the system setting, or the design sheet switch)? */
export function reduced() {
  if (typeof document !== 'undefined' && document.documentElement.dataset.motion === 'reduced') return true;
  try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
}

/* From and to for each kind. Sheets slide 16px (right on desktop, up on a phone), popovers scale from .96,
   toasts rise 8px, a row ticked off a list slides 24px to the right. */
function frames(el, kind) {
  const phone = typeof innerWidth === 'number' && innerWidth < 768;
  switch (kind) {
    case 'sheet': return phone ? ['translateY(16px)', 'translateY(0)'] : ['translateX(16px)', 'translateX(0)'];
    case 'popover': return ['scale(.96)', 'scale(1)'];
    case 'toast': return ['translateY(8px)', 'translateY(0)'];
    case 'row': return ['translateX(24px)', 'translateX(0)'];
    default: return [null, null];
  }
}
const durOf = kind => kind === 'sheet' ? DUR.sheet : kind === 'fade' ? DUR.fast : DUR.pop;

/** enter(el, 'sheet' | 'popover' | 'toast' | 'fade'): resolves when done. */
export function enter(el, kind = 'fade') {
  if (!el || !el.animate) return Promise.resolve();
  const [a, b] = frames(el, kind);
  const r = reduced();
  const from = { opacity: 0 }, to = { opacity: 1 };
  if (!r && a) { from.transform = a; to.transform = b; }
  const anim = el.animate([from, to], { duration: r ? DUR.fast : durOf(kind), easing: EASE.out });
  return anim.finished.catch(() => {});
}

/** leave(el, kind): the exit, faster than the entrance. Resolves when done (the caller removes the node). */
export function leave(el, kind = 'fade') {
  if (!el || !el.animate) return Promise.resolve();
  const [a, b] = frames(el, kind);
  const r = reduced();
  const from = { opacity: 1 }, to = { opacity: 0 };
  if (!r && a) { from.transform = b; to.transform = a; }
  const anim = el.animate([from, to], { duration: Math.round((r ? DUR.fast : durOf(kind)) * 0.7), easing: EASE.out, fill: 'forwards' });
  return anim.finished.catch(() => {});
}

/* ---------- what changed in place: a figure, and what stands around a thing that left ---------- */
/** How long a figure takes to count to its new value (the kit's --d-land). */
export const ROLL = 260;
/** No motion here: reduced motion is on, or this page cannot animate (a test). */
export const still = el => reduced() || !el || typeof el.animate !== 'function';

/** roll(el, from): el already says its new whole number; it counts there from what it said before. Only the digits that
    change move (v7-system.css .l7-roll), and after ROLL it is plain words again. */
export function roll(el, from) {
  const to = el ? el.textContent : '', was = String(from).padStart(to.length).slice(-to.length);
  if (to === String(from) || still(el) || !/^\d+$/.test(to)) return;
  const span = (cls, ...kids) => { const n = document.createElement('span'); n.className = cls; n.append(...kids); return n; };
  const line = span('l7-roll', ...[...to].map((c, i) => {
    if (was[i] === c || was[i] === ' ') return span('l7-ch', c);
    const lo = Math.min(+c, +was[i]), strip = span('l7-dg-s', ...Array.from({ length: Math.abs(c - was[i]) + 1 }, (_, k) => span('', String(lo + k))));
    const at = d => ({ transform: `translateY(${lo - d}em)` });
    strip.animate([at(+was[i]), at(+c)], { duration: ROLL, easing: EASE.out, fill: 'both' });
    return span('l7-dg', span('l7-dg-z', c), strip);
  }));
  line.setAttribute('aria-hidden', 'true');
  el.replaceChildren(span('sr', to), line);
  setTimeout(() => { el.textContent = to; }, ROLL);
}

/** glide(root, change): change() redraws what is in root. A part that is there before and after (data-row, data-at) slides
    from its old place to the new one, so nothing jumps when one of them leaves. */
export function glide(root, change) {
  const parts = () => [...root.querySelectorAll('[data-row], [data-at]')].map(n => [n.dataset.row || n.dataset.at, n]).filter(x => x[0]);
  if (still(root)) return change();
  const old = new Map(parts().map(([k, n]) => [k, n.getBoundingClientRect()]));
  change();
  /* a part inside a part that moves rides with it, so it only adds its own way */
  const moved = new Map(), now = parts().filter(([k]) => old.has(k)).map(([k, n]) => [n, old.get(k), n.getBoundingClientRect()]);
  for (const [n, a, b] of now) {
    let up = n.parentNode; while (up && !moved.has(up)) up = up.parentNode;
    const way = { x: a.left - b.left, y: a.top - b.top }, by = up ? moved.get(up) : { x: 0, y: 0 };
    moved.set(n, way);
    const x = way.x - by.x, y = way.y - by.y;
    if (Math.abs(x) >= 1 || Math.abs(y) >= 1) n.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration: 200, easing: EASE.out });
  }
}
