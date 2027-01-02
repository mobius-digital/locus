/* The date picker, the calendar and the compare control (spec 5.3).
   window.js owns the clock. These parts draw a choice and hand it back; to show each preset's dates they take a
   resolve(presetId) from the caller (the shell passes window.js). Without one they fall back to plain local
   dates so the design sheet can draw them. */

import { swap, h, ic, button } from '../kit.js';
import { popover, select } from './overlay.js';
import { datesLabel } from '../fmt.js';
import { calendar, MON, iso, parseIso, addDays, longDate } from './calendar.js';

export { calendar, iso, parseIso, addDays };
const dayCount = (a, b) => Math.round((parseIso(b) - parseIso(a)) / 864e5) + 1;
/* Last week is a report week, Monday to Sunday (client weekly reports read Mon to Sun): 0 = Monday ... 6 = Sunday.
   The calendar itself starts its weeks on Sunday, like every month in the app (kit/calendar.js). */
const monFirst = d => (d.getDay() + 6) % 7;

/** Read 'Nov 21, 2026', 'November 21 2026' or '2026-11-21'. Returns 'YYYY-MM-DD' or null. */
export function readDate(text) {
  const t = String(text || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return parseIso(t) ? t : null;
  const m = /^([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})$/.exec(t);
  if (!m) return null;
  const mi = MON.findIndex(x => x.toLowerCase().startsWith(m[1].toLowerCase().slice(0, 3)));
  if (mi < 0) return null;
  const d = new Date(+m[3], mi, +m[2]);
  return d.getMonth() === mi ? iso(d) : null;
}

export const PRESET_LIST = [
  { id: 'today', label: 'Today' }, { id: 'yesterday', label: 'Yesterday' }, { id: '7d', label: 'Last 7 days' }, { id: 'last-week', label: 'Last week' }, { id: '14d', label: 'Last 14 days' },
  { id: '30d', label: 'Last 30 days' }, { id: '90d', label: 'Last 90 days' }, { id: 'mtd', label: 'Month to date' }, { id: 'last-month', label: 'Last month' }, { id: 'custom', label: 'Custom' }];

/* Display fallback only (window.js is the real clock): "Last N days" ends yesterday. Last week is the last full
   Monday to Sunday week before this week. */
export function presetRange(id, today = iso(new Date())) {
  const y = addDays(today, -1), t = parseIso(today);
  const n = { '7d': 7, '14d': 14, '30d': 30, '90d': 90 }[id];
  let from, to;
  if (id === 'today') from = to = today;
  else if (id === 'yesterday') from = to = y;
  else if (n) { to = y; from = addDays(y, -(n - 1)); }
  else if (id === 'mtd') { from = iso(new Date(t.getFullYear(), t.getMonth(), 1)); to = today; }
  else if (id === 'last-week') { const back = monFirst(t); from = addDays(today, -back - 7); to = addDays(today, -back - 1); }
  else if (id === 'last-month') { from = iso(new Date(t.getFullYear(), t.getMonth() - 1, 1)); to = iso(new Date(t.getFullYear(), t.getMonth(), 0)); }
  else return null;
  const label = (PRESET_LIST.find(p => p.id === id) || {}).label;
  return { preset: id, from, to, label, dates: datesLabel(from, to), days: dayCount(from, to), partial: to === today };
}
function compareRange(win, kind) {
  if (!win || kind === 'none') return null;
  if (kind === 'previous') { const n = dayCount(win.from, win.to); const to = addDays(win.from, -1), from = addDays(to, -(n - 1)); return { from, to, dates: datesLabel(from, to) }; }
  const a = parseIso(win.from), b = parseIso(win.to); a.setFullYear(a.getFullYear() - 1); b.setFullYear(b.getFullYear() - 1);
  return { from: iso(a), to: iso(b), dates: datesLabel(iso(a), iso(b)) + (/\d{4}/.test(datesLabel(iso(a), iso(b))) ? '' : ', ' + iso(a).slice(0, 4)) };
}

/** datePicker({ value, presets, compare, onApply, onCancel, resolve, today, sale }): the popover body.
    Presets on the left (picking one applies at once), two months on the right, typed fields, Apply and Cancel. */
export function datePicker({ value = {}, presets = PRESET_LIST, onApply, onCancel, resolve, today = iso(new Date()), sale, months } = {}) {
  const res = id => (resolve ? resolve(id) : presetRange(id, today));
  let from = value.from, to = value.to;
  const phone = innerWidth < 768;
  const list = sale ? [...presets.slice(0, -1), { id: 'sale', label: sale.label }, presets[presets.length - 1]] : presets;
  const pre = h('div', { class: 'dp-pre', role: 'listbox', 'aria-label': 'Presets' }, list.map(p => {
    const r = p.id === 'sale' ? sale : p.id === 'custom' ? null : res(p.id);
    const b = h('button', { type: 'button', class: 'dp-p' + (value.preset === p.id ? ' on' : ''), role: 'option', 'aria-selected': String(value.preset === p.id) }, h('span', null, p.label), r && h('span', { class: 'dp-d' }, r.dates));
    b.addEventListener('click', () => {
      if (p.id === 'custom') { fromIn.focus(); return; }
      onApply && onApply({ preset: p.id, from: r.from, to: r.to });
    });
    return b;
  }));
  const err = h('div', { class: 'field-h dp-err', 'aria-live': 'polite' });
  const fromIn = h('input', { class: 'inp', type: 'text', inputmode: 'text', autocomplete: 'off', 'aria-label': 'Start date', value: longDate(from), placeholder: 'Nov 21, 2026' });
  const toIn = h('input', { class: 'inp', type: 'text', inputmode: 'text', autocomplete: 'off', 'aria-label': 'End date', value: longDate(to), placeholder: 'Nov 27, 2026' });
  const long = h('span', { class: 'muted' });
  const count = () => { const n = from && to ? dayCount(from, to) : 0; long.textContent = n ? n + (n === 1 ? ' day' : ' days') : from ? 'Now pick the end day' : 'Pick a start and an end day'; };
  count();
  const show = (f, t) => { from = f; to = t; fromIn.value = longDate(f); toIn.value = longDate(t); err.textContent = ''; count(); };
  const cal = calendar({ from, to, months: months || (phone ? 1 : 2), today, onStart: d => show(d, null), onChange: r => show(r.from, r.to) });
  const typed = () => {
    const f = readDate(fromIn.value), t = readDate(toIn.value);
    if (!f || !t) { err.textContent = 'Type a date like Nov 21, 2026 or 2026-11-21.'; return false; }
    if (t > today) { err.textContent = 'The end date cannot be in the future.'; return false; }
    [from, to] = f <= t ? [f, t] : [t, f]; err.textContent = ''; cal.setRange(from, to); count(); return true;
  };
  [fromIn, toIn].forEach(i => { i.addEventListener('change', typed); i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (typed()) apply(); } }); });
  const apply = () => { if (from && to) onApply && onApply({ preset: 'custom', from, to }); };
  /* an empty preset list (the v7 top bar's "Pick dates…", topbar7.js) draws the calendar alone */
  return h('div', { class: 'dp' + (list.length ? '' : ' dp-solo') }, list.length ? pre : null,
    h('div', { class: 'dp-main' },
      h('div', { class: 'dp-in' }, h('label', null, h('span', null, 'Start'), fromIn), h('span', { class: 'muted', 'aria-hidden': 'true' }, 'to'), h('label', null, h('span', null, 'End'), toIn)),
      err, cal,
      h('div', { class: 'dp-f' }, long, h('span', { class: 'sp' }),
        button('Cancel', { onClick: () => onCancel && onCancel() }), button('Apply dates', { kind: 'primary', onClick: apply }))));
}

/** dateButton({ value, onChange, resolve, today }): the head control, "Last 7 days · Nov 21 to 27". Opens datePicker. */
export function dateButton({ value = {}, onChange, resolve, today, sale } = {}) {
  let cur = value, pop = null;
  const face = h('span', { class: 'db-face' });
  const btn = h('button', { type: 'button', class: 'sel md db', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-label': 'Date range' }, ic('calendar'), face, ic('chevron', 'sel-chev'));
  /* a custom range names its dates once (the label already is the dates) */
  const draw = () => swap(face, h('b', null, cur.label || 'Custom'), cur.dates && cur.dates !== cur.label && h('span', { class: 'muted db-dates' }, cur.dates));
  btn.addEventListener('click', () => {
    if (pop) return pop.close(true);
    const body = datePicker({ value: cur, resolve, today, sale,
      onApply: c => { const r = c.preset === 'custom' ? { ...c, label: 'Custom', dates: datesLabel(c.from, c.to) } : c.preset === 'sale' ? { ...c, ...sale } : { ...(resolve ? resolve(c.preset) : presetRange(c.preset, today)), preset: c.preset }; cur = r; draw(); pop && pop.close(true); onChange && onChange(r); },
      onCancel: () => pop && pop.close(true) });
    pop = popover(btn, body, { label: 'Pick dates', placement: 'bottom-start', cls: 'pop-dates', sheetOnPhone: true, onClose: () => { pop = null; btn.setAttribute('aria-expanded', 'false'); } });
    btn.setAttribute('aria-expanded', 'true');
    (pop.el.querySelector('.dp-p.on') || pop.el.querySelector('.dp-p')).focus();
  });
  draw();
  btn.setValue = v => { cur = v; draw(); };
  return btn;
}

/** compareButton({ value: 'none'|'previous'|'year', window, onChange }): each option prints the real dates
    it would use. A window of today offers 'Same hours yesterday' in place of Previous period. */
export function compareButton({ value = 'none', window: win, onChange, resolveCompare } = {}) {
  const today = win && win.preset === 'today';
  const r = k => resolveCompare ? resolveCompare(win, k) : today && k === 'previous' ? { dates: 'Same hours yesterday' } : compareRange(win, k);
  const opts = [
    { value: 'none', label: 'No compare', note: 'Numbers only' },
    { value: 'previous', label: today ? 'Same hours yesterday' : 'The period before', face: today ? 'vs yesterday' : 'vs the period before', note: win && (r('previous') || {}).dates },
    { value: 'week', label: (win && (r('week') || {}).label) || 'A week back', note: win && (r('week') || {}).dates },
    { value: 'year', label: 'Previous year', face: 'vs last year', note: win && (r('year') || {}).dates }]
    /* two options that land on the same dates (Previous period and A week back on 7 days) show once */
    .filter((o, i, all) => o.value !== 'week' || value === 'week' || !o.note || o.note !== (all.find(x => x.value === 'previous') || {}).note);
  /* no "Compare:" prefix on the button (the top bar ran out of room at 1440); the name stays for screen readers */
  return select({ value, options: opts, label: 'Compare', showLabel: false, onChange });
}
