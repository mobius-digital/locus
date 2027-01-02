/* The month calendar, drawn once for Plan > Calendar, Email > Campaigns and Production (Dec 31 2026: they were three calendars
   drawn three ways). A page brings its own things and what a press does; the frame, the day, Today, the item, the key and the phone's
   list live here.
     monthCard7   the card: the month stepper is its title, so the month is printed once. Buttons sit at the right end.
     monthKey7    the kinds on the month, each with its icon, color and count. A press shows or hides one.
     monthGrid7   the grid: seven columns from Sunday, Today by its bold date and the word Today, the days of other months on a sunk ground.
     monthItem7   one thing on a day: a quiet tint of its kind's color, the kind's icon, its name. Still to come = a dashed
                  outline and no fill. No side stripe: the icon says the kind, so it reads without color too.
     dayList7     the same things as rows (the phone's month, Coming up, one day's sheet), rowItem7 is one row.
   A kind is { icon, color }. Ember is never a kind: it means the best or the main button (DESIGN 2). */

import { h, ic } from '../../kit/v7-dom.js';
import { addStyles } from '../../kit.js';
import { card, btn, dateStep7 } from '../../kit/v7.js';
import { monthDates, leadDays, dayName, WEEKDAYS } from './model.js';

const CSS = `
.mo7-c > .l7-card-h { padding-bottom: 12px; }
.mo7-c > .l7-csub { margin-top: 0; }
.mo7-act { display: flex; flex-wrap: wrap; gap: 8px; margin-left: auto; }
.mo7-key { align-items: center; margin: 0 12px 12px; }
.mo7-key .l7-keyb .ic { width: 16px; height: 16px; color: var(--kc); }
.mo7-key .l7-keyb[aria-pressed="false"] .ic { color: var(--muted); opacity: .6; }
.mo7-dash { display: inline-flex; align-items: center; gap: 8px; font-size: var(--t2); font-weight: 500; color: var(--muted); }
.mo7-dash i { width: 12px; height: 12px; border-radius: var(--r3); border: 1px dashed var(--muted); }
.mo7 { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); border: 1px solid var(--line); border-radius: var(--r2); overflow: clip; }
.mo7-r { display: contents; }
.mo7-r > * { min-width: 0; border-right: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.mo7-r > :last-child { border-right: 0; } .mo7-r:last-child > * { border-bottom: 0; }
.mo7-hd { padding: 8px; font-size: var(--t1); font-weight: 600; color: var(--muted); }
.mo7-day { position: relative; display: flex; flex-direction: column; gap: 4px; min-height: 116px; padding: 6px; }
.mo7-r.quiet .mo7-day { min-height: 40px; }  /* a week with nothing on it is a thin row */
.mo7-day.out { background: color-mix(in oklab, var(--ink) 2.5%, transparent); }
.mo7-day.drop { background: color-mix(in oklab, var(--ink) 7%, transparent); }
.mo7-dh { display: flex; align-items: center; justify-content: space-between; gap: 4px; min-height: 26px; }
.mo7-n, .mo7-tdy { font-size: var(--t1); font-weight: 600; color: var(--ink); }
.mo7-dh > :first-child { padding: 2px 4px; }
.mo7-day:is(.past, .out) .mo7-n { color: var(--muted); }
.mo7-tdy { margin-left: 6px; }
.mo7-more { all: unset; cursor: pointer; font-size: var(--t1); font-weight: 600; color: var(--muted); padding: 2px 4px; border-radius: var(--r3); }
.mo7-more:hover { color: var(--ink); }
.mo7-more:focus-visible, .mo7-add:focus-visible, .mo7-it:focus-visible { outline: 2px solid var(--ink); outline-offset: 1px; }
.mo7-add { all: unset; box-sizing: border-box; width: 26px; height: 26px; border-radius: var(--r2); display: inline-grid; place-items: center; color: var(--muted); cursor: pointer; opacity: 0; transition: opacity var(--d-fast) var(--ease-out), background var(--d-fast) var(--ease-out); }
.mo7-day:hover .mo7-add, .mo7-add:focus-visible { opacity: 1; }
.mo7-add:hover { background: color-mix(in oklab, var(--ink) 7%, transparent); color: var(--ink); }
.mo7-add svg { width: 16px; height: 16px; }
@media (hover: none) { .mo7-add { opacity: .7; } }
.mo7-ft { margin-top: auto; padding-left: 4px; font-size: var(--t1); color: var(--muted); }
/* one thing on a day */
.mo7-it { all: unset; box-sizing: border-box; display: grid; grid-template-columns: 12px minmax(0, 1fr); gap: 0 4px; min-height: 24px; min-width: 0; padding: 4px; border-radius: var(--r3); font-size: var(--t1); font-weight: 500; line-height: 16px; color: var(--ink); cursor: pointer;
  background: color-mix(in oklab, var(--c) var(--mo-tint, 10%), var(--surface)); transition: transform var(--d-press) var(--ease-out), background var(--d-fast) var(--ease-out); }
/* in dark a tint needs twice the color to be seen on the cell */
:root[data-look="v7"][data-theme="dark"] .mo7-it { --mo-tint: 24%; } @media (prefers-color-scheme: dark) { :root[data-look="v7"]:not([data-theme="light"]) .mo7-it { --mo-tint: 24%; } }
.mo7-it > .ic { width: 12px; height: 12px; margin-top: 2px; color: var(--c); }
.mo7-it > .t { min-width: 0; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow-wrap: anywhere; }  /* a name has two lines */
.mo7-it > .m { grid-column: 2; display: flex; flex-wrap: wrap; gap: 0 8px; font-weight: 400; color: var(--muted); }
.mo7-it > .m b { font-weight: 600; color: var(--ink); }
.mo7-it.planned { padding: 3px; background: transparent; border: 1px dashed var(--c); }
.mo7-it.bad { border-style: solid; }
.mo7-it:hover { background: color-mix(in oklab, var(--c) calc(var(--mo-tint, 10%) + 8%), var(--surface)); }
.mo7-it:active { transform: scale(.985); }
.mo7-it[draggable="true"] { cursor: grab; -webkit-user-drag: element; }  /* all: unset takes away the browser's own rule, and without it nothing drags */
.mo7-it.dragging { opacity: .4; }
/* several days: one band over its days in the week (each day adds its two 6px sides and a line), square where it carries on */
.mo7-it.span { position: relative; z-index: 2; width: calc(var(--span) * 100% + (var(--span) - 1) * 13px); max-width: none; }
.mo7-it.span > .t { -webkit-line-clamp: 1; }
.mo7-it.cont { border-top-left-radius: 0; border-bottom-left-radius: 0; }
.mo7-gap { display: block; min-height: 24px; }
/* the same things as rows */
.mo7-up { list-style: none; margin: 0; padding: 0; }
.mo7-up li + li { border-top: 1px solid var(--line); }
.mo7-row { all: unset; box-sizing: border-box; width: 100%; min-height: 48px; display: grid; grid-template-columns: 4.5rem 16px minmax(0, 1fr) auto; gap: 4px 8px; align-items: center; padding: 12px; border-radius: var(--r2); color: var(--ink); font-size: var(--t2); }
.mo7-row > .ic { width: 16px; height: 16px; color: var(--c); }
.mo7-row .d { font-size: var(--t1); font-weight: 600; }
.mo7-row .t { min-width: 0; }
.mo7-row .t b { display: block; font-weight: 600; overflow-wrap: anywhere; }
.mo7-row small { display: block; font-size: var(--t1); font-weight: 500; color: var(--muted); }
.mo7-row > .v { font-weight: 600; }
a.mo7-row { grid-template-columns: 4.5rem 16px minmax(0, 1fr) auto 16px; } .mo7-row > .x { color: var(--muted); }  /* opens another app */
.mo7-row.none .t b { font-weight: 400; color: var(--muted); }
:is(button, a).mo7-row { cursor: pointer; }
:is(button, a).mo7-row:hover { background: color-mix(in oklab, var(--ink) 4%, transparent); }
.mo7-row:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
.mo7 + .mo7-up { display: none; }
@media (max-width: 1023px) { .mo7:has(+ .mo7-up) { display: none; } .mo7 + .mo7-up { display: block; } }
/* beside Ask a day is 70px wide and a number runs past its chip: the same list a phone gets */
@media (min-width: 1280px) and (max-width: 1599px) { body.lx-ask-on .mo7:has(+ .mo7-up) { display: none; } body.lx-ask-on .mo7 + .mo7-up { display: block; } }
@media (max-width: 767px) { .mo7-act { margin-left: 0; } }
/* a phone: a state drops under the name, so the name keeps the row's width; a number stays at the right end */
@media (max-width: 600px) { .mo7-row { grid-template-columns: 3.5rem 16px minmax(0, 1fr) auto; padding-block: 8px; } a.mo7-row { grid-template-columns: 3.5rem 16px minmax(0, 1fr) 16px; } .mo7-row > .x { grid-area: 1 / 4; } .mo7-row > .l7-state { grid-column: 3; justify-self: start; } .mo7-row:has(> .l7-state) { align-items: start; } .mo7-row:has(> .l7-state) > .ic { margin-top: 2px; } }
`;
export const addMonth7Css = () => addStyles('month-v7', CSS);

/** The weeks of a month, Sunday first, whole weeks: [[{ date, inMonth }]]. Pure. */
export function monthWeeks(month) {
  const dates = monthDates(month), lead = leadDays(dates[0]), start = Date.parse(dates[0] + 'T12:00:00Z') - lead * 864e5, out = [];
  for (let i = 0; i < Math.ceil((lead + dates.length) / 7) * 7; i++) {
    const date = new Date(start + i * 864e5).toISOString().slice(0, 10);
    if (i % 7 === 0) out.push([]);
    out[out.length - 1].push({ date, inMonth: date.startsWith(month) });
  }
  return out;
}

/** The card. text: "December 2026". prev, next: { label, off, onClick }. onNow: shown on another month, goes back to this
    one. actions: the page's own buttons. The rest (answer, sub, cls) is card()'s. */
export function monthCard7({ text, prev, next, onNow = null, actions = [], cls = '', ...rest }) {
  addMonth7Css();
  const acts = [onNow ? btn('This month', { onClick: onNow }) : null, ...actions].filter(Boolean);
  const c = card({ ...rest, cls: 'mo7-c ' + cls, title: dateStep7({ label: 'Month', tag: 'h2', text, prev, next }), head: acts.length ? h('div', { class: 'mo7-act' }, acts) : null });
  c.setAttribute('aria-label', 'Calendar, ' + text);
  return c;
}
/** kinds: [{ id, label, icon, color, n, on }]. dash: the word for what is still to come. */
export const monthKey7 = ({ kinds, onToggle, dash }) => h('div', { class: 'l7-keys mo7-key', role: 'group', 'aria-label': 'Show on the calendar' },
  kinds.map(k => h('button', { type: 'button', class: 'l7-keyb', 'aria-pressed': String(k.on), style: '--kc:' + k.color, onclick: () => onToggle(k.id) }, ic(k.icon), h('span', null, k.label), h('em', null, String(k.n)))),
  h('span', { class: 'mo7-dash' }, h('i', { 'aria-hidden': 'true' }), dash));

/** weeks: [[{ date, inMonth }]]. fill(day, cell, head) puts the day's things in its cell. onDay(date): the number opens the
    day. quiet(week): a thin row. */
export function monthGrid7({ label, weeks, today, fill, onDay = null, quiet = () => false }) {
  return h('div', { class: 'mo7', role: 'grid', 'aria-label': label },
    h('div', { class: 'mo7-r', role: 'row' }, WEEKDAYS.map(w => h('div', { class: 'mo7-hd', role: 'columnheader' }, w))),
    weeks.map(wk => h('div', { class: 'mo7-r' + (quiet(wk) ? ' quiet' : ''), role: 'row' }, wk.map(d => {
      const now = d.date === today && d.inMonth;
      const num = [h('span', { class: 'mo7-n' }, String(+d.date.slice(8, 10))), now ? h('span', { class: 'mo7-tdy' }, 'Today') : null];
      const head = h('div', { class: 'mo7-dh' }, d.inMonth && onDay ? h('button', { type: 'button', class: 'mo7-more', 'aria-label': 'Open ' + dayName(d.date), onclick: () => onDay(d.date) }, num) : h('span', null, num));
      const cell = h('div', { class: 'mo7-day' + (!d.inMonth ? ' out' : now ? ' today' : d.date < today ? ' past' : ''), role: 'gridcell', 'aria-hidden': d.inMonth ? null : 'true' }, head);
      if (d.inMonth) fill(d, cell, head);
      return cell;
    }))));
}
/** kind: { icon, color }. line: a second line (the time, the sales). planned: still to come. bad: something broke. href opens
    another app in a new tab, onClick opens it here. */
export const monthItem7 = ({ kind, title, line = null, planned = false, bad = false, label = null, tip = null, href = null, onClick = null }) =>
  h(href ? 'a' : 'button', { ...(href ? { href, target: '_blank', rel: 'noopener noreferrer' } : { type: 'button' }), class: 'mo7-it' + (planned ? ' planned' : '') + (bad ? ' bad' : ''), style: '--c:' + (bad ? 'var(--bad)' : kind.color), title: tip, 'aria-label': label, onclick: onClick },
    ic(bad ? 'alert' : kind.icon), h('span', { class: 't' }, title), line ? h('span', { class: 'm' }, line) : null);

/** One row: the day and its weekday, the kind's icon, the name, a line under it, then a state or a number (class v). No
    kind: a quiet line ("Nothing goes out today"). href: it opens another app, so it ends in the arrow that says so. */
export const rowItem7 = ({ kind = null, day, sub, title, line = null, end = null, href = null, tip = null, onClick = null }) =>
  h('li', null, h(href ? 'a' : onClick ? 'button' : 'div', { ...(href ? { href, target: '_blank', rel: 'noopener noreferrer', title: tip } : onClick ? { type: 'button', onclick: onClick } : {}), class: 'mo7-row' + (kind ? '' : ' none'), style: kind ? '--c:' + kind.color : null },
    h('span', { class: 'd' }, day, sub ? h('small', null, sub) : null), kind ? ic(kind.icon) : h('i'), h('span', { class: 't' }, h('b', null, title), line ? h('small', null, line) : null), end, href ? ic('external', 'x') : null));
export const dayList7 = (rows, { label = null, cls = '' } = {}) => h('ul', { class: 'mo7-up' + (cls ? ' ' + cls : ''), 'aria-label': label }, rows);
