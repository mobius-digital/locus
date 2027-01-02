/* Cards in one row end together (DESIGN.md 5). The shorter one stretches and its content stays at the top. A card that would
   then hold a hole (over 100px of nothing at its foot) cannot stand beside that neighbor: the two take the whole width, one
   under the other, and a stack of cards lays its cards side by side. It reads what is really on screen, so it is right for
   any brand's numbers and not only for the sample's. Started once by app.js; measured by tools/neat.mjs. */
const GRIDS = '[class*="7-grid"]:not(.l7-grid), .l7-pair, .md7-cols, .ag8-grid, .rq7-panes, .ci7-pair, .ci7-foot, .l7-even';
export const HOLE = 100;

/** The space under the last thing drawn inside el, its own padding included. */
export function footOf(el) {
  const r = el.getBoundingClientRect(); let low = r.top;
  for (const n of el.querySelectorAll('*')) { if (n.firstElementChild) continue; const b = n.getBoundingClientRect(); if (b.width && b.height && b.bottom > low && b.bottom <= r.bottom + 1) low = b.bottom; }
  return r.bottom - low;
}
const lastOf = k => (k.classList.contains('l7-card') ? null : k.lastElementChild && k.querySelector('.l7-card') ? k.lastElementChild : null);
/** One grid: every card fills its row, then a pair that would hold a hole is taken apart. */
export function evenRow(grid) {
  const kids = [...grid.children].filter(k => k.offsetWidth && k.offsetHeight);
  if (kids.length < 2) return;
  for (const k of kids) if (k.classList.contains('l7-whole')) { k.classList.remove('l7-whole'); [...k.children].forEach(c => { c.style.alignSelf = ''; c.classList.remove('l7-whole'); }); }
  kids.forEach(k => { k.style.alignSelf = 'stretch'; const l = lastOf(k); if (l) l.style.flexGrow = '1'; });
  const box = kids.map(k => k.getBoundingClientRect()), holes = kids.map(k => footOf(lastOf(k) || k)), whole = new Set();
  kids.forEach((k, i) => {
    if (holes[i] <= HOLE) return;
    const row = kids.filter((x, j) => Math.abs(box[j].top - box[i].top) < 4);
    if (row.length === 2) row.forEach(x => whole.add(x));
    else { const l = lastOf(k); if (l) l.style.flexGrow = '0'; else if (row.length > 1) k.style.alignSelf = 'start'; }
  });
  whole.forEach(k => { k.classList.add('l7-whole'); if (lastOf(k)) evenRow(k); });
}

let on = false;
export function watchRows(root) {
  if (on || !root || typeof MutationObserver !== 'function' || typeof ResizeObserver !== 'function') return; on = true;
  let due = 0; const seen = new WeakSet();
  const ro = new ResizeObserver(() => ask());
  const fit = () => { due = 0; for (const g of root.querySelectorAll(GRIDS)) { evenRow(g); if (!seen.has(g)) { seen.add(g); ro.observe(g); } } };
  const ask = () => { if (!due) due = setTimeout(() => requestAnimationFrame(fit), 60); };
  new MutationObserver(ask).observe(root, { childList: true, subtree: true });
  ask();
}
