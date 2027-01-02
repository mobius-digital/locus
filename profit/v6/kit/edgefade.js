/* The soft fade on a row that scrolls sideways (Hiro game plan, phones, 2026-12-10). On a phone an in-page tab row is
   often wider than the screen; without a cue the tabs past the edge look like they are not there. edgeFade(row) marks
   the row with data-fade="r" while more sits past the right edge, "l" while more sits past the left, "l r" for both,
   and nothing when it all fits, so the fade never shows on a row that does not scroll. The look is one CSS rule on
   [data-fade] (v7-system.css and app.css): a mask that fades the last 24px. edgeFade(list, fadeEnds) does the same for a
   list that scrolls up and down, with "t" and "b". A row opens with its chosen tab in view. No imports, so every kit can use it. */

/** Which sides have more past the edge: '' | 'l' | 'r' | 'l r'. A 1px slack covers rounding on zoomed screens. */
export function fadeSides({ scrollLeft = 0, scrollWidth = 0, clientWidth = 0 } = {}) {
  if (scrollWidth - clientWidth <= 1) return '';
  const left = Math.abs(scrollLeft) > 1, right = Math.abs(scrollLeft) + clientWidth < scrollWidth - 1;
  return [left && 'l', right && 'r'].filter(Boolean).join(' ');
}

/** The same for a list that scrolls up and down (the left rail): '' | 't' | 'b' | 't b'. */
export const fadeEnds = ({ scrollTop, scrollHeight, clientHeight } = {}) =>
  fadeSides({ scrollLeft: scrollTop, scrollWidth: scrollHeight, clientWidth: clientHeight }).replace('l', 't').replace('r', 'b');

/** A row that scrolls opens on its chosen tab (Email > Health sat off the right edge of a phone, so no tab looked open). Only the
    row moves, never the page, and once a person has slid it, it stays where they put it. */
function showOn(row) {
  const on = row.querySelector && row.querySelector('[aria-current="page"], [aria-selected="true"]');
  if (!on || row.scrollWidth - row.clientWidth <= 1) return;
  const r = row.getBoundingClientRect(), t = on.getBoundingClientRect(), room = 40;   // the next tab shows past it, so the row reads as one that goes on
  if (t.right > r.right - room) row.scrollLeft += t.right - r.right + room;
  else if (t.left < r.left + room) row.scrollLeft += t.left - r.left - room;
}

/** Keep row's data-fade current as it scrolls or resizes. Returns row, so it wraps a part in place.
    read: fadeSides (a row, the default) or fadeEnds (a list that scrolls down). */
export function edgeFade(row, read = fadeSides) {
  if (!row || typeof row.addEventListener !== 'function') return row;
  const mark = () => {
    const s = read(row);
    if (s) row.setAttribute('data-fade', s); else row.removeAttribute('data-fade');
  };
  row.addEventListener('scroll', mark, { passive: true });
  /* until somebody slides the row itself: a font that lands a moment later makes the tabs wider */
  let at = null;
  const open = () => { if (read !== fadeSides || !(row.clientWidth > 0) || (at != null && row.scrollLeft !== at)) return; showOn(row); at = row.scrollLeft; };
  /* what is inside too: a list keeps its own height when a line in it opens */
  if (typeof ResizeObserver !== 'undefined') { const ro = new ResizeObserver(() => { open(); mark(); }); ro.observe(row); for (const c of row.children || []) ro.observe(c); }
  else if (typeof requestAnimationFrame !== 'undefined') requestAnimationFrame(mark);
  /* the box keeps its width when the words inside change: a web font landing, a picked tab turning bold, new tabs */
  try { if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) document.fonts.ready.then(mark, () => {}); } catch { /* no font API */ }
  if (typeof MutationObserver !== 'undefined') new MutationObserver(() => (typeof requestAnimationFrame !== 'undefined' ? requestAnimationFrame(mark) : mark()))
    .observe(row, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-selected'] });
  return row;
}
