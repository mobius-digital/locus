/* The one top of a bottom sheet (DESIGN 5, "On a phone every sheet has one top"): a grabber you can drag, the title, one
   round close button. A phone opens everything over the page as this same sheet: a side sheet (sheet7, overlay.js sheet),
   a question (overlay.js confirm: "Delete card?", "Who's next?"), the brand and date lists (overlay.js popover with sheetOnPhone),
   and the kit's menus and dropdowns (menu, filter7, select7). The look is one block in v7-system.css ("one sheet top"); on a
   desk the grabber is not drawn.
     sheetTop({ title, id, onClose, lead, tail })   -> [grabber, head]   lead: before the title (Back). tail: before close.
     dragShut(sheet, grabber, close)                the one drag: the sheet follows the finger; a flick, or past 40% of it, closes */
import { h, ic } from './v7-dom.js';

export function sheetTop({ title = '', id = null, onClose, lead = null, tail = null } = {}) {
  const grab = h('button', { type: 'button', class: 'l7-grab', 'aria-label': 'Close', onclick: () => onClose && onClose() }, h('i'), h('i'));
  const head = h('div', { class: 'l7-sh-h' }, lead, h('h2', { id }, title), tail, h('button', { type: 'button', class: 'l7-x', 'aria-label': 'Close', onclick: () => onClose && onClose() }, ic('close')));
  return [grab, head];
}

/** Down with the finger, a rubber band upward, and the grabber bends with the pull. */
export function dragShut(sheet, grab, close, { on = () => true } = {}) {
  let y0 = null, t0 = 0, dy = 0;
  grab.addEventListener('click', e => { if (Math.abs(dy) >= 6) { dy = 0; e.stopImmediatePropagation(); } }, true);  /* the end of a pull is not a press */
  grab.onpointerdown = e => { if (!on()) return; y0 = e.clientY; t0 = performance.now(); dy = 0; grab.setPointerCapture(e.pointerId); sheet.classList.remove('snap'); sheet.style.transition = 'none'; };
  grab.onpointermove = e => {
    if (y0 == null) return;
    dy = e.clientY - y0;
    sheet.style.transform = `translateY(${dy < 0 ? -Math.sqrt(-dy) * 2 : dy}px)`;
    grab.style.setProperty('--bend', Math.max(-14, Math.min(14, dy / 6)).toFixed(1));
  };
  grab.onpointerup = grab.onpointercancel = () => {
    if (y0 == null) return;
    const v = dy / Math.max(1, performance.now() - t0);
    sheet.style.transition = ''; sheet.classList.add('snap'); grab.style.setProperty('--bend', 0); y0 = null;
    if (dy > sheet.offsetHeight * 0.4 || v > 0.6) close(); else sheet.style.transform = '';
  };
}
