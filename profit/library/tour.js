/* Show me around: six real things on the page, one plain line each. Nothing is changed by it, and it can be closed at any step. */
const STEPS = [
  ['.search', 'Search', 'Type what you want to see, like "gold putter" or "polo on the course".'],
  ['#side [href="#/products"], .six', 'Products', 'Every photo and clip of one product, in one place. Raw means straight from the camera, not edited.'],
  ['#side [href="#/shoots"], #tabs [href="#/shoots"]', 'Shoots', 'Every shoot has its own page. Press New shoot to plan the next one and get a link for the photographer.'],
  ['#side [href="#/sort"], .need', 'Needs tags', 'Photos nobody has named yet. You look at one and say which product it is.'],
  ['#top .add, #tabs [data-do=add]', 'Upload files', 'For files you have yourself. Pick the shoot they belong to, then drop them in.'],
  ['#side [href="#/settings"], #top .gear', 'Settings', 'Let people in, check Air for new files, and see every change.'],
];
const seen = () => { try { return !!localStorage.getItem('lib_tour'); } catch { return true; } };
export const isNew = () => !seen();
export function toured() { try { localStorage.setItem('lib_tour', '1'); } catch { /* private window */ } }
export function tour() {
  document.querySelector('#tour')?.remove(); if (location.hash && location.hash !== '#/') location.hash = '#/';
  const back = document.activeElement, el = document.createElement('div'); let i = 0; el.id = 'tour'; el.innerHTML = '<i></i><div role="dialog" aria-modal="true" aria-labelledby="tt"></div>'; document.body.append(el);
  const spot = el.firstChild, box = el.lastChild, app = document.querySelectorAll('#app,#tabs'); app.forEach(x => { x.inert = true; });
  const end = () => { app.forEach(x => { x.inert = false; }); el.remove(); removeEventListener('resize', show); toured(); document.querySelector('.new')?.remove(); (back?.isConnected ? back : document.querySelector('#main'))?.focus?.({ preventScroll: true }); };
  function show() {
    const [sel, title, text] = STEPS[i], at = [...document.querySelectorAll(sel)].find(x => x.offsetWidth); if (!at) return i < STEPS.length - 1 ? (i++, show()) : end();
    const bar = document.querySelector('#tabs'), low = !at.closest('#tabs') && bar?.offsetHeight ? bar.getBoundingClientRect().top - 6 : innerHeight - 4; at.scrollIntoView({ block: at.matches('.six') ? 'end' : 'nearest' }); const b = at.getBoundingClientRect(), hd = at.matches('.six') ? at.previousElementSibling.getBoundingClientRect().top + 8 : b.top, r = { left: b.left, right: b.right, bottom: b.bottom, width: b.width, top: hd }, g = 6, x = Math.max(4, r.left - g), y = Math.max(4, r.top - g);
    Object.assign(spot.style, { left: x + 'px', top: y + 'px', width: Math.min(innerWidth - 4, r.right + g) - x + 'px', height: Math.min(low, r.bottom + g) - y + 'px' });
    box.innerHTML = `<h2 id="tt">${title}</h2><p>${text}</p><div><span class="num">${i + 1} of ${STEPS.length}</span>${i < STEPS.length - 1 ? '<button class="lnk" type="button" data-e>Skip</button>' : ''}${i ? '<button class="btn" type="button" data-b>Back</button>' : ''}<button class="btn pri" type="button" data-n>${i < STEPS.length - 1 ? 'Next' : 'Done'}</button></div>`;
    const w = box.offsetWidth, h = box.offsetHeight, side = r.right + w + 30 < innerWidth && r.width < 300, top = side ? Math.min(Math.max(12, r.top - 8), innerHeight - h - 12) : r.bottom + h + 24 < innerHeight ? r.bottom + 16 : Math.max(12, r.top - h - 16);
    Object.assign(box.style, { left: innerWidth < 600 ? '12px' : side ? r.right + 18 + 'px' : Math.max(12, Math.min(r.left, innerWidth - w - 12)) + 'px', top: top + 'px' }); box.querySelector('[data-n]').focus();
  }
  el.onclick = e => { if (e.target.closest('[data-n]')) i < STEPS.length - 1 ? (i++, show()) : end(); else if (e.target.closest('[data-b]')) { i--; show(); } else if (e.target.closest('[data-e]')) end(); };
  el.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') end(); if (e.key === 'ArrowRight') el.querySelector('[data-n]').click(); if (e.key === 'ArrowLeft') el.querySelector('[data-b]')?.click(); if (e.key === 'Tab') { const b = [...box.querySelectorAll('button')], k = b.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1); e.preventDefault(); b[(k + b.length) % b.length].focus(); } };
  addEventListener('resize', show); setTimeout(show, 60);
}
