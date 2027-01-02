/* Overlays: sheet, drawer, popover, select, menu button, toast, lightbox, confirm (spec 5.5, 5.6, 5.8).
   Never a native select, confirm or alert. One sheet at a time: opening another replaces its body with a
   back arrow. Popovers enter from scale(.96) at the anchor; sheets slide 16px; toasts rise 8px. */

import { swap, h, put, ic, iconButton, button, nextId, tooltip, sourceBadge } from '../kit.js';
import { enter, leave, reduced } from '../motion.js';
import { sourceLogo } from '../icons.js';
import { svgNode } from '../kit.js';
import { isV7 } from '../look.js';
import { popupMore } from './more.js';
import { sheetTop, dragShut } from './sheettop.js';
import { edgeFade, fadeEnds } from './edgefade.js';

const phone = () => innerWidth < 768;
/* a list, a menu or a month open over a sheet or a question: Escape and Tab are its own there */
const LISTS = '.pop, .l7-fpop, .l7-menu, .l7-calp';
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"]),video[controls]';

/* ---------- focus trap ---------- */
function trap(box, e) {
  if (e.key !== 'Tab') return;
  const on = document.activeElement, stops = el => [...el.querySelectorAll(FOCUSABLE)].filter(n => n.offsetParent !== null || n === on);
  /* a message with Undo stands outside the sheet: it is the stop after the sheet's last one */
  const rings = [box, region].filter(Boolean).map(stops).filter(s => s.length);
  if (!rings.length) { e.preventDefault(); return; }
  const at = rings.findIndex(s => on === (e.shiftKey ? s[0] : s[s.length - 1]));
  if (at < 0) return;
  const to = rings[(at + (e.shiftKey ? -1 : 1) + rings.length) % rings.length];
  e.preventDefault(); (e.shiftKey ? to[to.length - 1] : to[0]).focus();
}
let locks = 0;
function lockScroll(on) {
  locks += on ? 1 : -1;
  document.documentElement.classList.toggle('scroll-lock', locks > 0);
}

/* ---------- sheet and drawer ---------- */
let OPEN = null;   // the one open sheet: { panel, stack, close, ... }

/** sheet({ title, sub, body, side: 'auto'|'right'|'bottom', width, onClose, footer, head, bar, more })
    bar: a row that stays under the title while the body scrolls (the bell's three lists).
    more: true (or { link: false }) puts the new look's ⋯ in the head: only a sheet that shows something to share.
    Returns { el, close, setBody(node), push(opts), back() }. Esc, the close button or the scrim closes;
    focus is trapped and goes back to where it came from. */
/** Close the open sheet or drawer at once (another person signed in: app.js). */
export function closeSheet() { if (OPEN) OPEN.api.close(true); }
export function sheet(opts = {}) { return openPanel(opts, false); }
/** drawer(opts): the same panel with no scrim; the page stays live behind it. On a phone there is no room for a
    page behind it, so it opens as the sheet (scrim, bottom). */
export function drawer(opts = {}) { return openPanel(opts, !phone()); }

function openPanel(opts, isDrawer) {
  if (OPEN && OPEN.isDrawer === isDrawer) { OPEN.push(opts); return OPEN.api; }
  if (OPEN) OPEN.api.close(true);
  const from = document.activeElement;
  const side = opts.side === 'auto' || !opts.side ? (phone() ? 'bottom' : 'right') : opts.side;
  const titleId = nextId('sh');
  const stack = [];
  const head = h('header', { class: 'sheet-h' });
  const grab = side === 'bottom' ? sheetTop({ onClose: () => api.close() })[0] : null;
  const bar = h('div', { class: 'sheet-p', hidden: true });
  const bodyBox = h('div', { class: 'sheet-b' });
  const foot = h('footer', { class: 'sheet-f', hidden: true });
  const panel = h('div', { class: `sheet ${side}${isDrawer ? ' drawer' : ''}`, role: 'dialog', 'aria-modal': isDrawer ? 'false' : 'true', 'aria-labelledby': titleId, style: { '--w': (opts.width || 560) + 'px' } },
    grab, head, bar, bodyBox, foot);
  const scrim = isDrawer ? null : h('div', { class: 'scrim', onClick: () => api.close() });
  const host = h('div', { class: 'sheet-host' + (isDrawer ? ' drawer-host' : '') }, scrim, panel);

  const draw = () => {
    const top = stack[stack.length - 1];
    swap(head, 
      stack.length > 1 && iconButton('back', { label: 'Back', onClick: () => api.back() }),
      h('div', { class: 'sheet-t' }, top.head || null, h('h2', { id: titleId }, top.title || ''), top.sub && h('p', { class: 'sheet-sub' }, top.sub)),
      /* the new look: one quiet ⋯ beside close, only on a sheet that asks for it (more: true or { link }): a sheet that
         shows something to keep. Confirms and forms never get one. Each row only when it applies (kit/more.js). */
      isV7() && top.more ? popupMore({ target: () => bodyBox, title: top.title || '', sub: top.sub || '', link: top.more === true || top.more.link !== false }) : null,
      h('button', { type: 'button', class: 'l7-x', 'aria-label': 'Close', onClick: () => api.close() }, ic('close')));
    bar.hidden = !top.bar; swap(bar, top.bar || '');
    swap(bodyBox, top.bodyNode);
    bodyBox.scrollTop = top.scroll || 0;
    foot.hidden = !top.footer; swap(foot, top.footer || '');
  };
  const frame = o => ({ ...o, bodyNode: typeof o.body === 'function' ? o.body() : (o.body || h('div')), scroll: 0 });
  /* Escape inside a menu, a popover or a question over the sheet (the ⋯, a select, "Who's next?") closes only that, never the
     sheet under it */
  const inPop = e => !!(e.target && e.target.closest && e.target.closest(LISTS + ', .confirm-host'));
  const onKey = e => { if (e.key === 'Escape') { if (inPop(e)) return; e.stopPropagation(); api.close(); } else if (!isDrawer && !inPop(e)) trap(panel, e); };
  let closed = false;
  const api = {
    el: panel,
    get body() { return bodyBox; },
    setBody(node) { stack[stack.length - 1].bodyNode = node; swap(bodyBox, node); },
    setFooter(node) { stack[stack.length - 1].footer = node; foot.hidden = !node; swap(foot, node || ''); },
    push(o) { stack[stack.length - 1].scroll = bodyBox.scrollTop; stack.push(frame(o)); draw(); panel.focus(); },
    back() { if (stack.length < 2) return api.close(); stack.pop(); draw(); },
    async close(now) {
      if (closed) return; closed = true;
      document.removeEventListener('keydown', onKey, true);
      if (OPEN && OPEN.api === api) OPEN = null;
      if (!isDrawer) lockScroll(false);
      const cbs = stack.map(s => s.onClose).filter(Boolean);
      if (!now) await Promise.all([leave(panel, 'sheet'), scrim && leave(scrim, 'fade')]);
      host.remove();
      cbs.forEach(fn => fn());
      if (from && from.focus && document.contains(from)) from.focus({ preventScroll: true });
    },
  };
  stack.push(frame(opts));
  draw();
  panel.tabIndex = -1;
  document.body.append(host);
  if (!isDrawer) lockScroll(true);
  document.addEventListener('keydown', onKey, true);
  enter(panel, 'sheet'); scrim && enter(scrim, 'fade');
  if (grab) dragShut(panel, grab, () => api.close());
  /* nothing to press in it yet (it is still being read): the sheet itself takes the keyboard, so Close does not open with a ring on it */
  requestAnimationFrame(() => { (bar.querySelector(FOCUSABLE) || bodyBox.querySelector(FOCUSABLE) || panel).focus({ preventScroll: true }); });
  OPEN = { panel, isDrawer, push: api.push, api };
  return api;
}

/* ---------- popover ---------- */
/** popover(anchor, body, { placement: 'bottom-start'|'bottom-end'|'top-start', onClose, minWidth, label, sheetOnPhone, title })
    Returns { el, close }. Outside press, Esc or Tab out closes it. Flips to stay on screen. sheetOnPhone: on a phone it is
    the bottom sheet every other one is (kit/sheettop.js), called title (the label when there is none). */
export function popover(anchor, body, { placement = 'bottom-start', onClose, minWidth, role = 'dialog', label, cls = '', sheetOnPhone = false, title } = {}) {
  const asSheet = sheetOnPhone && phone(), top = asSheet ? sheetTop({ title: title || label || anchor.getAttribute('aria-label') || anchor.textContent.trim(), onClose: () => close(true) }) : null;
  const el = h('div', { class: 'pop' + (asSheet ? ' pop-sheet' : '') + (cls ? ' ' + cls : ''), role, 'aria-label': label || null, tabindex: '-1' }, top, body);
  /* the dim closes on the click, never on the press, so the same touch does not land on what is under it */
  const dim = asSheet ? h('div', { class: 'scrim pop-scrim', 'aria-hidden': 'true', onClick: () => close(true) }) : null;
  if (dim) { document.body.append(dim); enter(dim, 'fade'); }
  document.body.append(el);
  const place = () => {
    if (asSheet) return;
    const r = anchor.getBoundingClientRect();
    if (minWidth) el.style.minWidth = Math.max(minWidth === 'anchor' ? r.width : minWidth, 0) + 'px';
    const w = el.offsetWidth, ht = el.offsetHeight;
    const end = placement.endsWith('end');
    let left = end ? r.right - w : r.left;
    /* an end-aligned popover that would run off the left edge opens from the anchor's start instead */
    if (end && left < 8) left = r.left;
    left = Math.max(8, Math.min(innerWidth - w - 8, left));
    let top = placement.startsWith('top') ? r.top - ht - 6 : r.bottom + 6;
    let up = placement.startsWith('top');
    if (!up && top + ht > innerHeight - 8 && r.top - ht - 6 > 8) { top = r.top - ht - 6; up = true; }
    if (up && top < 8) { top = r.bottom + 6; up = false; }
    /* it cannot flip: keep the bottom on screen (the popover scrolls inside its max-height) */
    top = Math.min(top, innerHeight - ht - 8);
    el.style.left = Math.round(left) + 'px'; el.style.top = Math.round(Math.max(8, top)) + 'px';
    el.style.transformOrigin = `${end ? 'right' : 'left'} ${up ? 'bottom' : 'top'}`;
  };
  place();
  let closed = false;
  const outside = e => { if (e.target !== dim && !el.contains(e.target) && !anchor.contains(e.target)) close(); };
  const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(true); } };
  const onScroll = e => { if (!el.contains(e.target)) place(); };
  async function close(refocus) {
    if (closed) return; closed = true;
    document.removeEventListener('pointerdown', outside, true);
    document.removeEventListener('keydown', key, true);
    removeEventListener('scroll', onScroll, true); removeEventListener('resize', place);
    if (dim) leave(dim, 'fade').then(() => dim.remove());
    await leave(el, asSheet ? 'sheet' : 'popover'); el.remove();
    onClose && onClose();
    if (refocus && anchor.focus) anchor.focus({ preventScroll: true });
  }
  setTimeout(() => document.addEventListener('pointerdown', outside, true));
  document.addEventListener('keydown', key, true);
  addEventListener('scroll', onScroll, true); addEventListener('resize', place);
  enter(el, asSheet ? 'sheet' : 'popover'); if (asSheet) dragShut(el, top[0], () => close(true));
  return { el, close, place };
}

/* ---------- select (a button that opens a listbox) ---------- */
const optIcon = o => o.logo ? svgNode(sourceLogo(o.logo, 16)) : o.icon ? (typeof o.icon === 'string' ? ic(o.icon) : o.icon) : o.dot ? h('i', { class: 'opt-dot', style: { background: o.dot }, 'aria-hidden': 'true' }) : null;

/** select({ value, options: [{ value, label, logo, icon, dot, note, group }], onChange, label, placeholder, search, size, help })
    A combobox: Up, Down, Home, End, type to jump, Enter picks, Esc closes, Tab closes and moves on.
    help(option) -> node | null: a panel beside the list that follows the active row (hover or arrow keys), like
    Triple Whale's model picker. Without help nothing changes. */
export function select({ value, options = [], onChange, label = 'Choose', placeholder = 'Choose', search = false, size = 'md', showLabel = false, cls = '', help = null } = {}) {
  let cur = value, pop = null, active = -1, list = [], q = '';
  const listId = nextId('lb');
  const face = h('span', { class: 'sel-face' });
  const btn = h('button', { type: 'button', class: `sel ${size}${cls ? ' ' + cls : ''}`, role: 'combobox', 'aria-haspopup': 'listbox', 'aria-expanded': 'false', 'aria-controls': listId, 'aria-label': label }, face, ic('chevron', 'sel-chev'));
  const drawFace = () => {
    const o = options.find(x => x.value === cur);
    swap(face, showLabel ? h('span', { class: 'sel-lab' }, label + ':') : '', o ? optIcon(o) : '', h('span', { class: 'sel-v' + (o ? '' : ' ph') }, o ? (o.face || o.label) : placeholder));
  };
  const useSearch = search || options.length > 10;
  const close = refocus => { if (pop) { const p = pop; pop = null; p.close(refocus); } btn.setAttribute('aria-expanded', 'false'); btn.removeAttribute('aria-activedescendant'); };
  const pick = v => { cur = v; drawFace(); close(true); onChange && onChange(v); };
  const setActive = i => {
    active = Math.max(0, Math.min(list.length - 1, i));
    list.forEach((n, j) => n.classList.toggle('act', j === active));
    const n = list[active]; if (!n) return;
    if (aside) swap(aside, help(n._o) || null);
    (useSearch ? pop.el.querySelector('input') : btn).setAttribute('aria-activedescendant', n.id);
    n.scrollIntoView({ block: 'nearest' });
  };
  const box = h('div', { class: 'lb', id: listId, role: 'listbox', 'aria-label': label });
  const aside = typeof help === 'function' ? h('div', { class: 'lb-help', 'aria-live': 'polite' }) : null;
  const drawList = () => {
    swap(box); list = [];
    let group = null;
    const shown = options.filter(o => !q || (o.label + ' ' + (o.note || '')).toLowerCase().includes(q));
    if (!shown.length) box.append(h('div', { class: 'lb-none' }, 'Nothing matches'));
    shown.forEach(o => {
      if (o.group && o.group !== group) { group = o.group; box.append(h('div', { class: 'lb-g', role: 'presentation' }, group)); }
      const n = h('div', { class: 'opt' + (o.value === cur ? ' on' : ''), role: 'option', id: nextId('op'), 'aria-selected': String(o.value === cur), 'aria-disabled': o.disabled ? 'true' : null },
        optIcon(o), h('span', { class: 'opt-t' }, h('span', null, o.label), o.note && h('span', { class: 'opt-n' }, o.note)), o.value === cur && ic('check', 'opt-chk'));
      n.addEventListener('pointerdown', e => e.preventDefault());
      n.addEventListener('click', () => !o.disabled && pick(o.value));
      n.addEventListener('pointermove', () => setActive(list.indexOf(n)));
      n._v = o.value; n._o = o; list.push(n); box.append(n);
    });
  };
  const keys = e => {
    if (!pop) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); open(); }
      return;
    }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
    else if (e.key === 'End') { e.preventDefault(); setActive(list.length - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); if (list[active] && list[active].getAttribute('aria-disabled') !== 'true') pick(list[active]._v); }
    else if (e.key === 'Tab') close(false);
    else if (!useSearch && e.key.length === 1 && /\S/.test(e.key)) {
      const i = list.findIndex(n => n.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase()));
      if (i >= 0) setActive(i);
    }
  };
  function open() {
    if (pop) return;
    q = ''; drawList();
    const body = h('div', { class: 'lb-wrap' });
    if (useSearch) {
      const inp = h('input', { class: 'inp sm', type: 'search', placeholder: 'Search', 'aria-label': 'Search ' + label, 'aria-controls': listId, autocomplete: 'off' });
      inp.addEventListener('input', () => { q = inp.value.trim().toLowerCase(); drawList(); setActive(0); });
      inp.addEventListener('keydown', keys);
      body.append(h('div', { class: 'lb-s' }, ic('search'), inp));
    }
    if (aside) { body.classList.add('has-help'); body.append(h('div', { class: 'lb-main' }, box), aside); }
    else body.append(box);
    pop = popover(btn, body, { minWidth: 'anchor', role: 'presentation', title: label, onClose: () => { pop = null; btn.setAttribute('aria-expanded', 'false'); }, sheetOnPhone: true });
    btn.setAttribute('aria-expanded', 'true');
    setActive(Math.max(0, list.findIndex(n => n._v === cur)));
    if (useSearch) pop.el.querySelector('input').focus();
  }
  btn.addEventListener('click', () => pop ? close(true) : open());
  btn.addEventListener('keydown', keys);
  drawFace();
  btn.setValue = v => { cur = v; drawFace(); };
  btn.setOptions = o => { options = o; drawFace(); };
  return btn;
}

/** menuButton('Actions', [{ label, icon, onPick, danger, disabled, title }]): a button that opens a menu of actions. */
export function menuButton(label, items, { icon: ico, kind = 'secondary', size = 'md', iconOnly = false } = {}) {
  /* items may be a function: the rows are worked out each time the menu opens (a row that applies only sometimes) */
  const rows = () => (typeof items === 'function' ? items() : items) || [];
  let pop = null;
  const btn = iconOnly
    ? h('button', { type: 'button', class: `btn icon ghost ${size}`, 'aria-label': label, 'aria-haspopup': 'menu', 'aria-expanded': 'false' }, ic(ico || 'more'))
    : button(label, { kind, size, icon: ico, iconRight: 'chevron' });
  btn.setAttribute('aria-haspopup', 'menu'); btn.setAttribute('aria-expanded', 'false');
  if (iconOnly) tooltip(btn, label);
  const open = () => {
    const menu = h('div', { class: 'menu', role: 'menu', 'aria-label': label });
    rows().forEach(it => {
      const n = h('button', { type: 'button', role: 'menuitem', class: 'mi' + (it.danger ? ' danger' : ''), 'aria-disabled': it.disabled ? 'true' : null, tabindex: '-1' }, it.icon && ic(it.icon), h('span', null, it.label));
      /* focus is back on the button first, and the closing menu leaves it alone: a question this opens keeps the keyboard, and
         gives it back to that button. At once, because a file picker and a copy need the press itself */
      n.addEventListener('click', () => { if (it.disabled) return; btn.focus({ preventScroll: true }); pop.close(false); it.onPick && it.onPick(); });
      if (it.title) tooltip(n, it.title);
      menu.append(n);
    });
    menu.addEventListener('keydown', e => {
      const all = [...menu.querySelectorAll('[role=menuitem]')], i = all.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); all[(i + 1) % all.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); all[(i - 1 + all.length) % all.length].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); all[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); all[all.length - 1].focus(); }
      else if (e.key === 'Tab') pop.close(false);
    });
    pop = popover(btn, menu, { placement: 'bottom-end', role: 'presentation', title: label, onClose: () => { pop = null; btn.setAttribute('aria-expanded', 'false'); }, sheetOnPhone: true });
    btn.setAttribute('aria-expanded', 'true');
    menu.querySelector('[role=menuitem]').focus();
  };
  btn.addEventListener('click', () => pop ? pop.close(true) : open());
  return btn;
}

/* ---------- toast ---------- */
let region = null;
function toastRegion() {
  if (region && document.contains(region)) return region;
  region = h('div', { class: 'toasts', 'aria-live': 'polite' });
  document.body.append(region);
  return region;
}
/** toast('Budget saved', { tone: 'good'|'bad'|null, undo: () => void, ms }): bottom center, three at most.
    undo may answer a promise: it says Undone once that is done, and false = it was not (the caller says why, this one goes).
    Stays 5 seconds (8 with Undo), pauses on hover and focus. A failure (tone 'bad') stays until closed. */
let TAKES = null;
/** A full screen with its own line for messages (the ad review) takes them, so none lies over its words: the newest one standing
    now, then every one until toastsTo(null) gives them back. fn(text, { tone, undo }). */
export function toastsTo(fn) {
  TAKES = fn;
  const standing = fn && region ? [...region.children].filter(x => x._said) : [];
  standing.forEach(x => x.remove());
  if (standing.length) fn(...standing[0]._said);
}
export function toast(text, { tone, undo, ms } = {}) {
  if (TAKES) { TAKES(text, { tone, undo }); return { close() {} }; }
  const box = toastRegion();
  const stay = tone === 'bad';
  const life = ms || (undo ? 8000 : 5000);
  const msg = h('span', { class: 'toast-t' }, text);
  const el = h('div', { class: 'toast' + (tone ? ' ' + tone : ''), role: stay ? 'alert' : 'status' },
    tone === 'bad' ? ic('alert') : tone === 'good' ? ic('check') : null, msg);
  el._said = [text, { tone, undo }];
  let timer = 0, left = life, started = 0, done = false;
  const go = async () => { if (done) return; done = true; clearTimeout(timer); await leave(el, 'toast'); el.remove(); };
  const run = () => { if (stay) return; started = Date.now(); timer = setTimeout(go, left); };
  const pause = () => { if (stay) return; clearTimeout(timer); left -= Date.now() - started; };
  if (undo) {
    let used = false;
    const u = button('Undo', { kind: 'ghost', size: 'sm', icon: 'undo', onClick: () => { if (used) return; used = true; u.remove(); Promise.resolve(undo()).then(ok => { if (ok === false) { go(); return; } msg.textContent = 'Undone'; left = 2000; clearTimeout(timer); run(); }, go); } });
    el.append(u);
  }
  el.append(iconButton('close', { label: 'Dismiss', size: 'sm', onClick: go }));
  el.addEventListener('pointerenter', pause); el.addEventListener('pointerleave', run);
  el.addEventListener('focusin', pause); el.addEventListener('focusout', run);
  box.prepend(el);
  [...box.children].slice(3).forEach(n => n.remove());
  enter(el, 'toast');
  run();
  return { close: go };
}

/* ---------- lightbox ---------- */
/** lightbox([{ kind: 'image'|'video', url, poster, name } or { node, name }], { index, onClose }): media full size.
    Arrows step, Esc closes. A `node` item shows that element as it is (kit/admedia.js's player). */
export function lightbox(media, { index = 0, onClose } = {}) {
  const from = document.activeElement;
  let i = index;
  const stage = h('div', { class: 'lbx-stage' });
  const cap = h('div', { class: 'lbx-cap' });
  const prev = iconButton('chevron-left', { label: 'Previous', onClick: () => step(-1) });
  const next = iconButton('chevron-right', { label: 'Next', onClick: () => step(1) });
  const closeB = iconButton('close', { label: 'Close', onClick: () => close() });
  const box = h('div', { class: 'lbx', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Media viewer', tabindex: '-1' },
    h('div', { class: 'lbx-bar' }, cap, h('span', { class: 'sp' }), media.length > 1 && prev, media.length > 1 && next, closeB), stage);
  box.addEventListener('click', e => { if (e.target === box || e.target === stage) close(); });
  const draw = () => {
    const m = media[i] || {};
    const node = m.node ? m.node : m.kind === 'video'
      ? h('video', { src: m.url, poster: m.poster || null, controls: true, autoplay: true, playsinline: true, 'aria-label': m.name || 'Video' })
      : m.url ? h('img', { src: m.url, alt: m.name || 'Ad image' }) : h('div', { class: 'lbx-none' }, ic(m.kind === 'video' ? 'video' : 'image'), 'No media file for this ad');
    swap(stage, node);
    swap(cap, h('b', null, m.name || ''), media.length > 1 ? h('span', { class: 'muted' }, ` ${i + 1} of ${media.length}`) : '');
  };
  const step = d => { i = (i + d + media.length) % media.length; draw(); };
  const key = e => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    else if (e.key === 'ArrowRight' && media.length > 1) step(1);
    else if (e.key === 'ArrowLeft' && media.length > 1) step(-1);
    else trap(box, e);
  };
  async function close() {
    document.removeEventListener('keydown', key, true);
    lockScroll(false);
    if (onClose) try { onClose(); } catch {}
    await leave(box, 'fade'); box.remove();
    if (from && from.focus) from.focus({ preventScroll: true });
  }
  draw();
  document.body.append(box); lockScroll(true);
  document.addEventListener('keydown', key, true);
  enter(box, 'fade'); closeB.focus();
  return { close };
}

/* ---------- confirm ---------- */
/** confirm({ title, text, yes, tone }): Promise<boolean>. A small in-app dialog, never the browser one.
    A question with its own answers: body(done) gives the node under the words (a press in it may answer with done(v)),
    value() is what Yes answers (undefined = not ready, it stays open), yes: null = the body's presses are the only answers,
    cls = a class on the host. Cancel, Escape and the scrim always answer false.
    lacks() = what is still missing, in a few words ('' = nothing): Yes stays off and the words stand beside it. The body asks
    again on each change (its second argument, check()).
    It has the one sheet top (kit/sheettop.js): a close button by the title, and on a phone it is the bottom sheet every other one is,
    with the grabber to pull it down. */
export function confirm({ title = 'Are you sure?', text, yes = 'Confirm', no = 'Cancel', tone, body, value = () => true, lacks = null, cls = '' } = {}) {
  return new Promise(resolve => {
    const from = document.activeElement;
    const tid = nextId('cf');
    let shut = false;
    const done = async v => {
      if (shut) return;
      shut = true;
      document.removeEventListener('keydown', key, true);
      lockScroll(false);
      const at = dlg.style.transform;   // a finger took it down: it goes on from there
      if (at && dlg.animate && !reduced()) await dlg.animate([{ transform: at }, { transform: 'translateY(105%)' }], { duration: 170, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {});
      else await leave(dlg, kind);
      host.remove();
      if (from && from.focus) from.focus({ preventScroll: true });
      resolve(v);
    };
    const kind = phone() ? 'sheet' : 'popover', out = () => done(false);
    const yesB = yes == null ? null : button(yes, { kind: tone === 'bad' ? 'danger' : 'primary', onClick: () => { if (yesB.disabled) return; const v = value(); if (v !== undefined) done(v); } });
    const noB = button(no, { onClick: out });
    const why = lacks && yesB ? h('span', { class: 'confirm-why', role: 'status', id: tid + 'w' }) : null;
    const check = () => { if (!why) return; const w = lacks() || ''; if (why.textContent !== w) why.textContent = w; yesB.disabled = !!w; yesB.setAttribute('aria-describedby', why.id); };
    const own = body ? body(done, check) : null;
    const top = sheetTop({ title, id: tid, onClose: out });
    const dlg = h('div', { class: 'confirm', role: own ? 'dialog' : 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': tid, tabindex: '-1' });
    dlg.append(...[...top, text && h('p', null, text), own, h('div', { class: 'confirm-a' }, why, noB, yesB)].filter(Boolean));
    dragShut(dlg, top[0], out, { on: phone }); edgeFade(dlg, fadeEnds);
    check();
    const host = h('div', { class: 'confirm-host' + (cls ? ' ' + cls : '') }, h('div', { class: 'scrim', onClick: out }), dlg);
    const inner = e => !!(e.target && e.target.closest && e.target.closest(LISTS));
    const key = e => { if (e.key === 'Escape') { if (inner(e)) return; e.stopPropagation(); done(false); } else if (!inner(e)) trap(dlg, e); };
    document.body.append(host); lockScroll(true);
    document.addEventListener('keydown', key, true);
    /* a destructive confirm starts on the safe choice, so Enter right away never wipes anything; one with its own answers
       starts on none of them */
    enter(dlg, kind);
    /* on a phone the sheet itself takes the focus: a field would bring the keyboard up over the rest of the question */
    if (own) ((kind !== 'sheet' && own.querySelector('input, textarea')) || dlg).focus(); else (tone === 'bad' ? noB : yesB).focus();
  });
}

export { sourceBadge, put };
