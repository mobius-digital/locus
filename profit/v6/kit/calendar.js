/* The one calendar you pick a day from (DESIGN 5f, the owner's call of Dec 31: there were two, drawn two ways).
   The top bar's date picker (kit/dates.js datePicker), the compare dates and every date field (kit/v7.js field,
   type 'date') draw this one. Weeks start on Sunday, like the month calendars people plan on (pages/plan/month7.js).
   The chosen days are ink. No imports but the two DOM helpers, so the kit page runs on its own. */
import { h, ic } from './v7-dom.js';

export const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEK = [['Su', 'Sunday'], ['Mo', 'Monday'], ['Tu', 'Tuesday'], ['We', 'Wednesday'], ['Th', 'Thursday'], ['Fr', 'Friday'], ['Sa', 'Saturday']];
const pad = n => String(n).padStart(2, '0');
export const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const parseIso = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
export const addDays = (s, n) => { const d = parseIso(s); d.setDate(d.getDate() + n); return iso(d); };
export const longDate = s => { const d = parseIso(s); return d ? `${MON[d.getMonth()].slice(0, 3)} ${d.getDate()}, ${d.getFullYear()}` : ''; };
let CID = 0;

/** calendar({ from, to, min, max, months, single, onChange, onDone, today }): pick a start, then an end; single picks one
    day and is done. Arrows move a day, PageUp and PageDown a month, Home and End the week's Sunday and Saturday, Enter
    picks. max: the last day that can be picked; left out it is today (a range of past data), null is no limit (a due
    date). min: the first one. onStart(day): the start is picked, the end is not. Returns an element with setRange(from, to) and focusOn() (the chosen day). */
export function calendar({ from, to, min, max, months = 2, single = false, onStart, onChange, onDone, today = iso(new Date()) } = {}) {
  const last = max === undefined ? today : max;
  let a = from, b = single ? from : to, hover = null, picking = false;
  const near = last && last < today ? last : today;
  const monthOf = (s, back = 0) => { const d = parseIso(s || near); return new Date(d.getFullYear(), d.getMonth() - back, 1); };
  let view = monthOf(b, months - 1), focusDay = b || near;
  const live = h('div', { class: 'sr', 'aria-live': 'polite' });
  /* the arrows stand round the month's name, as on every calendar here (two months: one arrow on each) */
  const arrow = (icon, words, by) => h('button', { type: 'button', class: 'l7-stepb', 'aria-label': words, onclick: e => { const b = e.currentTarget; view.setMonth(view.getMonth() + by); draw(); b.focus({ preventScroll: true }); } }, ic(icon));
  const prev = arrow('chevron-left', 'Previous month', -1), next = arrow('chevron-right', 'Next month', 1);
  const body = h('div', { class: 'cal-m' });
  const box = h('div', { class: 'cal' + (single ? ' one' : ''), style: { '--months': months } }, body, live);
  const hi = () => (picking ? hover || a : b);
  const inRange = d => { const z = hi(); if (!a || !z) return d === a; return a <= z ? d >= a && d <= z : d >= z && d <= a; };
  const ends = d => d === a || d === hi();
  const disabled = d => !!((min && d < min) || (last && d > last));
  const month = k => {
    const first = new Date(view.getFullYear(), view.getMonth() + k, 1), y = first.getFullYear(), m = first.getMonth(), gid = 'cg-' + (++CID);
    const grid = h('table', { class: 'cal-g', role: 'grid', 'aria-labelledby': gid }, h('caption', null, h('div', { class: 'cal-h' }, k ? null : prev, h('b', { id: gid }, MON[m] + ' ' + y), k === months - 1 ? next : null)),
      h('thead', null, h('tr', null, WEEK.map(([d, name]) => h('th', { scope: 'col', abbr: name }, d)))));
    const tb = h('tbody'), lead = first.getDay(), n = new Date(y, m + 1, 0).getDate(), lo = a && hi() && hi() < a ? hi() : a, end = lo === a ? hi() : a;
    let row = h('tr', null, Array.from({ length: lead }, () => h('td', { role: 'gridcell' })));
    for (let day = 1; day <= n; day++) {
      const d = iso(new Date(y, m, day)), on = inRange(d), off = disabled(d);
      const cls = ['day', on && 'in', ends(d) && 'end', d === a && 'start', d === today && 'today'].filter(Boolean).join(' ');
      const btn = h('button', { type: 'button', class: cls, tabindex: d === focusDay ? '0' : '-1', 'aria-disabled': off ? 'true' : null, 'aria-pressed': on ? 'true' : 'false', 'aria-label': longDate(d) + (d === today ? ', today' : ''), dataset: { d } }, String(day));
      row.append(h('td', { role: 'gridcell', class: on ? 'in' + (ends(d) ? ' edge' : '') + (d === lo ? ' s' : '') + (d === end ? ' e' : '') : null }, btn));
      if ((lead + day) % 7 === 0) { tb.append(row); row = h('tr'); }
    }
    if (row.children.length) tb.append(row);
    grid.append(tb);
    return grid;
  };
  const draw = () => body.replaceChildren(...Array.from({ length: months }, (_, k) => month(k)));
  const at = d => body.querySelector(`[data-d="${d}"]`);
  const pick = d => {
    if (disabled(d)) return;
    focusDay = d;
    if (single) { a = b = d; draw(); onChange && onChange({ from: d, to: d }); onDone && onDone(); return; }
    if (!picking) { a = d; b = null; picking = true; live.textContent = 'Start ' + longDate(d) + '. Pick the end date.'; onStart && onStart(d); }
    else { picking = false; if (d < a) { b = a; a = d; } else b = d; live.textContent = 'Range ' + longDate(a) + ' to ' + longDate(b); onChange && onChange({ from: a, to: b }); }
    draw(); at(d)?.focus();
  };
  body.addEventListener('click', e => { const t = e.target.closest('.day'); if (t) pick(t.dataset.d); });
  body.addEventListener('pointerover', e => { const t = e.target.closest('.day'); if (t && picking && t.dataset.d !== hover) { hover = t.dataset.d; draw(); } });
  body.addEventListener('keydown', e => {
    const t = e.target.closest('.day'); if (!t) return;
    const d = t.dataset.d, step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], wd = parseIso(d).getDay();
    let next = null;
    if (step) next = addDays(d, step);
    else if (e.key === 'PageUp' || e.key === 'PageDown') { const x = parseIso(d); x.setMonth(x.getMonth() + (e.key === 'PageUp' ? -1 : 1)); next = iso(x); }
    else if (e.key === 'Home') next = addDays(d, -wd);
    else if (e.key === 'End') next = addDays(d, 6 - wd);
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(d); return; }
    if (!next) return;
    e.preventDefault();
    focusDay = next; if (picking) hover = next;
    const nd = parseIso(next);
    if (nd < view) view = monthOf(next);
    else if (nd > new Date(view.getFullYear(), view.getMonth() + months, 0)) view = monthOf(next, months - 1);
    draw(); at(next)?.focus();
  });
  box.setRange = (f, t) => { a = f; b = t; picking = false; focusDay = t || f; view = monthOf(t || f, months - 1); draw(); };
  box.focusOn = () => at(focusDay)?.focus();
  draw();
  return box;
}
