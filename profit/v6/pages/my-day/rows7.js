/* The bell's rows on v7, shared by My day and Notifications (?v7=1): one row part, the area each row belongs to,
   and the page CSS. The rows are the bell's own (bell-model.js bellFrom), so the counts match the badge. Pure
   helpers (areaOf, byBrand) carry no DOM and are tested in tests/rows7.mjs. */

import { h, ic } from '../../kit/v7-dom.js';
import { dayShort, stateChip, btn } from '../../kit/v7.js';
import { addStyles } from '../../kit.js';
import { roll, glide, still, ROLL } from '../../motion.js';
import { cardOf, sayRow } from '../../bell-model.js';

/* the parts of the business a row can come from, in the order a person handles them */
export const AREAS = [
  { id: 'alerts', label: 'Alerts', icon: 'alert' },
  { id: 'ads', label: 'Ads', icon: 'grid' },
  { id: 'creative', label: 'Creative', icon: 'image' },
  { id: 'reports', label: 'Reports and sends', icon: 'report' },
  { id: 'clients', label: 'Clients', icon: 'users' },
  { id: 'meetings', label: 'Calls and check-ins', icon: 'calendar' },
  { id: 'tasks', label: 'Tasks', icon: 'check' },
  { id: 'slack', label: 'Slack', icon: 'send' },
  { id: 'setup', label: 'New clients and connections', icon: 'plug' },
  { id: 'automations', label: 'Automations', icon: 'bolt' },
  { id: 'other', label: 'Other', icon: 'more' },
];
const SRC = r => (r.item && r.item.source) || (r.items ? 'task' : '') || '';
/** The area of one bell row (an AREAS id). */
export function areaOf(r) {
  if (!r) return 'other';
  if (r.urgent && !r.prod) return 'alerts';
  if (r.request) return 'clients';
  const k = r.kind || '', s = SRC(r);
  if (k === 'calls' || k === 'war') return 'ads';
  if (k === 'review' || k === 'load' || k === 'creators' || k === 'comments' || s === 'card' || r.prod || cardOf(r.notice)) return 'creative';
  if (k === 'send') return 'reports';
  if (k === 'requests') return 'clients';
  if (s === 'slack') return 'slack';
  if (s === 'onboard' || k === 'newmeta' || k === 'connect') return 'setup';
  if (s === 'call' || k === 'checkin' || k === 'weekplan') return 'meetings';
  if (s === 'task' || s === 'tasks' || k === 'dates') return 'tasks';
  if (r.notice) return 'automations';
  return 'other';
}
/** [{ brand, rows }]: one group per brand name in the order first seen, rows with no brand last as "Across brands". */
export function byBrand(rows) {
  const m = new Map();
  for (const r of rows || []) { const b = r.brand || ''; (m.get(b) || m.set(b, []).get(b)).push(r); }
  /* first-seen order keeps the bell's own order (alerts first); only the rows with no brand move to the end */
  return [...m].sort((a, b) => (a[0] ? 0 : 1) - (b[0] ? 0 : 1)).map(([brand, rs]) => ({ brand: brand || 'Across brands', none: !brand, rows: rs }));
}

/** "2026-12-08" -> "Tue, Dec 8" (the kit's dayShort); anything else as written. */
export const dueWords = v => dayShort(v);
/** The id a ?row= link names: the notice, else the request or message id. */
export const rowId = r => String((r && ((r.notice && r.notice.id) || (r.request && r.request.id) || r.id)) || '');
/** An action link in the v7 button look. */
export const linkBtn = (label, href, { kind = '', out = false } = {}) => {
  const a = h('a', { class: 'l7-btn' + (kind ? ' ' + kind : ''), href }, h('span', null, label));
  if (out || /^https?:/.test(href || '')) { a.target = '_blank'; a.rel = 'noopener'; }
  return a;
};
const lateChip = s => (s.flag ? ['\u2002', stateChip('bad', s.flag, { arrow: false })] : null);
/* the gray line is one line: a part that does not fit is left out whole, the last one first, and a long brand ends in dots.
   One thing in it is bold: why it is your turn, or when (sayRow bold). The day a late row was due is red in the bell */
const metaLine = (r, s) => (s.parts.length ? h('div', { class: 'rw7-m' }, s.parts.map((x, i) => h(!i && s.bold ? 'b' : 'span', { class: x === r.brand ? 'br' : /^Card \S+$/.test(x) ? 'cn' : s.late && /^was due /.test(x) ? 'late' : null }, x))) : null);
const whyLine = s => (s.why ? h('div', { class: 'rw7-why' }, s.why) : null);
const arrow = () => ic('chevron-right', 'rw7-ch');
/** One row of the bell, the same in the panel and on Notifications: the whole row opens it, and one quiet button takes it off the
    list (q, bell-model.js quickOf): its word is what it does, and it is read out with the row's own name. With a mouse it shows on
    hover and on keyboard focus; where there is no hover it always shows (rowsCss). lead: the next turn stands on a tile with the
    page's one ember button. under: the word it stands under (turnGroups).
    actions: a row that asks for an answer (Send to the client, Do not send) keeps its own buttons and is not a link. */
export function turnRow(r, q, { lead = false, under = '', id = '', actions = null, onOpen = null, onTick, onPick = null } = {}) {
  const s = sayRow(r, { under });
  if (onPick) return pickRow(r, s, { lead, id, onPick });
  const b = !actions && r.btn && r.btn.href ? r.btn : null, label = b && (b.label || 'Open');
  const open = !b ? null : lead ? linkBtn(label, b.href, { kind: 'yes', out: b.out }) : h('a', { class: 'rw7-a', href: b.href, 'aria-label': label + ': ' + s.name }, s.name);
  if (open) { if (b.out) { open.target = '_blank'; open.rel = 'noopener'; } if (onOpen) open.addEventListener('click', onOpen); }
  const off = q ? btn(q.label, { aria: q.label + ': ' + s.name, onClick: e => onTick(e.currentTarget) }) : null;
  if (off) off.classList.add('rw7-off');
  const go = actions || [lead ? open : null, off, b ? arrow() : null].filter(Boolean);
  const li = h('li', { class: 'rw7 nomark turn' + (actions ? ' asks' : '') + (b ? ' tap' : '') + (lead ? ' lead' : '') + (s.late || (r.urgent && !r.prod) ? ' late' : ''), dataset: { row: id || rowId(r) } },
    h('div', { class: 'rw7-t' }, h('p', null, lead || !open ? s.name : open, lateChip(s)), metaLine(r, s), whyLine(s)),
    go.length ? h('div', { class: 'rw7-go' }, ...go) : null);
  /* the tile of the next turn is pressed like any other row; its button stays the one thing a keyboard stops on */
  if (b && lead) li.addEventListener('click', e => { if (!e.target.closest('a, button')) open.click(); });
  return li;
}
/** A card that waits on a name: the whole row, and its one button, ask who is next (bell.js pickNext). Its way off the list is
    in that question: No one yet hides the line until tomorrow. */
function pickRow(r, s, { lead, id, onPick }) {
  const b = btn('Pick who', { kind: lead ? 'yes' : '', aria: 'Pick who: ' + s.name, onClick: () => ask() });
  const li = h('li', { class: 'rw7 nomark turn tap pick' + (lead ? ' lead' : ''), dataset: { row: id || rowId(r) } },
    h('div', { class: 'rw7-t' }, h('p', null, s.name, lateChip(s)), metaLine(r, s), whyLine(s)), h('div', { class: 'rw7-go' }, b));
  const ask = async () => { if (b.disabled) return; b.disabled = true; try { await onPick(li); } finally { b.disabled = false; } };
  li.addEventListener('click', e => { if (!e.target.closest('a, button')) ask(); });
  return li;
}
/** One line that only goes somewhere: to what is next, or back to what is waiting. The same row as the rest. */
export const goRow = (words, { href = '', onClick = null } = {}) => h('li', { class: 'rw7 nomark turn tap to' },
  h('div', { class: 'rw7-t' }, h('p', null, h(href ? 'a' : 'button', { class: 'rw7-a', ...(href ? { href } : { type: 'button' }), onClick }, words))), h('div', { class: 'rw7-go' }, arrow()));
/** The answer in large figures: "1 late, 2 due today, 3 next" (bell-model.js turnWords), and under it, small, what anyone on the
    team can take. What is late or broken is red, the figure and its word. onPick(id): each count is a button that goes to its
    group (Notifications). */
const turnParts = (parts, onPick) => parts.map((p, i) => {
  const say = p.n == null ? p.say : [h('b', null, String(p.n)), ' ' + p.say], next = parts[i + 1], at = { class: p.n == null ? 'w' : p.id === 'late' || p.id === 'alert' ? 'bad' : null };
  return h('span', { class: p.id === 'team' ? 'team' : null, dataset: { at: 'n-' + p.id } },
    onPick && p.n ? h('button', { type: 'button', ...at, onClick: () => onPick(p.id) }, say) : h('span', at, say), next ? h('span', { class: next.id === 'team' ? 'sr' : null }, ', ') : null);
});
export const turnLine = (parts, onPick = null) => h('span', { class: 'rw7-ans' }, turnParts(parts, onPick));
/** The same line, kept on screen: say(parts, list) says it again. A figure that moved on the same list counts to its new value,
    one that reaches zero leaves after it got there, and the others close up. */
export function answer(onPick = null) {
  const el = h('span', { class: 'rw7-ans' });
  let was = [], of = '', said = '', late = 0;
  const say = (parts, list = '') => {
    const words = JSON.stringify([list, parts]); if (words === said) return;
    const old = list === of ? was.filter(p => p.n) : [], zero = still(el) ? [] : old.filter(o => !parts.some(p => p.id === o.id));
    clearTimeout(late); said = words; was = parts; of = list;
    const draw = ps => el.replaceChildren(...turnParts(ps, onPick));
    draw(zero.length ? [...old.map(o => parts.find(p => p.id === o.id) || { ...o, n: 0 }), ...parts.filter(p => p.n && !old.some(o => o.id === p.id))] : parts);
    for (const o of old) { const b = el.querySelector('[data-at="n-' + o.id + '"] b'); if (b) roll(b, o.n); }
    if (zero.length) late = setTimeout(() => glide(el, () => draw(parts)), ROLL);
  };
  return { el, say };
}
/** One row: the name (and Late or Alert in a pill), a gray line, and its actions (or its own Open link). sayRow picks the
    words, so the bell, Notifications and My day say the same thing.
    slot: My day mixes kinds of work in one list, so its rows keep an icon; the same icon on every row says nothing, so the
    bell and Notifications have none (turnRow) and the name gets the width. brief: a row of several tasks does not list them. */
export function row7(r, { actions = null, hideBrand = false, lead = false, slot = false, tight = false, brief = false, id = '' } = {}) {
  const s = sayRow(r, { hideBrand });
  const go = actions || (r.btn && r.btn.href ? [linkBtn(r.btn.label || 'Open', r.btn.href, { kind: lead && r.btn.primary ? 'yes' : '', out: r.btn.out })] : []);
  const red = r.urgent && !r.prod, mark = !slot ? null : red ? 'alert' : s.late ? 'clock' : r.notice && !cardOf(r.notice) ? 'bolt' : (AREAS.find(a => a.id === areaOf(r)) || AREAS[AREAS.length - 1]).icon;
  return h('li', { class: 'rw7' + (tight ? ' tight' : '') + (red ? ' urgent' : '') + (s.late ? ' late' : '') + (mark ? '' : ' nomark'), dataset: { row: id || rowId(r) } },
    mark ? h('span', { class: 'rw7-mark', 'aria-hidden': 'true' }, ic(mark)) : null,
    h('div', { class: 'rw7-t' }, h('p', null, s.name, lateChip(s)), metaLine(r, s), whyLine(s),
      r.items && !brief ? h('ul', { class: 'rw7-sub' }, r.items.map(it => h('li', null, it.text, it.brand ? h('small', null, it.brand) : null))) : null),
    go.length ? h('div', { class: 'rw7-go' }, ...go) : null);
}

export function rowsCss() {
  addStyles('rows7', `
.rw7-list { list-style: none; margin: 0; padding: 0 12px; display: flex; flex-direction: column; container-type: inline-size; }
.rw7 { display: grid; grid-template-columns: 32px minmax(0, 1fr) auto; gap: 12px; align-items: start; padding: 16px 0; border-top: 1px solid var(--line); }
.rw7:first-child { border-top: 0; }
.rw7-mark { display: grid; place-items: center; width: 32px; height: 32px; border-radius: var(--r2); background: var(--surface-2); color: var(--ink-2); }
.rw7-mark .ic { width: 16px; height: 16px; }
.rw7.urgent .rw7-mark { background: color-mix(in oklab, var(--bad) 16%, var(--surface)); color: var(--bad); }
.rw7.late .rw7-mark { background: color-mix(in oklab, var(--bad) 14%, var(--surface)); color: var(--bad); }
.rw7-t { min-width: 0; display: flex; flex-direction: column; gap: 4px; }
/* a row with no button keeps no room for one, so the lines inside it end on the card's line */
.rw7:not(.nomark):not(:has(> .rw7-go)) .rw7-t { grid-column: 2 / -1; }
.rw7-t p { margin: 0; font-size: var(--t2); font-weight: 600; line-height: 20px; color: var(--ink); overflow-wrap: anywhere; }
.rw7-m { display: flex; flex-wrap: wrap; align-items: center; gap: 0 8px; height: 16px; overflow: hidden; font-size: var(--t1); line-height: 16px; color: var(--muted); }
.rw7-m b { color: var(--ink-2); font-weight: 600; }
.rw7-m > * { max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rw7-m > .br { flex: 1 1 48px; max-width: max-content; }
.rw7.nomark { grid-template-columns: minmax(0, 1fr) auto; }
.rw7-t p .l7-state { margin-block: -2px; vertical-align: top; }
.rw7-why { font-size: var(--t1); color: var(--ink-2); display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; }
.rw7-sub { margin: 4px 0 0; padding-left: 16px; display: flex; flex-direction: column; gap: 4px; font-size: var(--t2); color: var(--ink-2); }
.rw7-sub small { margin-left: 8px; color: var(--muted); font-size: var(--t1); }
.rw7-go { display: flex; flex-wrap: nowrap; gap: 8px; justify-content: flex-end; }
.rw7-go :is(.l7-btn, .btn) { height: var(--ctl-md); font-size: var(--t2); }
.rw7-go .btn { border-radius: var(--pill); }
/* ---- the bell's rows (turnRow), in the panel and on Notifications. A row reaches 12px past its words on both sides, so a
   hover, a focus ring and the tile of the next turn stand around the words and every word keeps one left edge */
.rw7.turn { position: relative; align-items: center; gap: 12px; margin: 0 -12px; padding: 8px 12px; border: 0; border-radius: var(--r2); }
.rw7.turn::before { content: ''; position: absolute; left: 12px; right: 12px; top: 0; height: 1px; background: var(--line); }
.rw7.turn:first-child::before, .rw7.lead + .rw7.turn::before { display: none; }
.rw7.turn.asks { padding: 12px; }
.rw7.turn .rw7-t p { text-wrap: balance; }
.rw7.turn .rw7-go { align-items: center; gap: 4px; }
.rw7.asks .rw7-go { gap: 8px; }
/* the way off: its word in the white pill of every quiet button, over the link that covers the row. It is there for the keyboard and a screen reader at all
   times; with a mouse a row at rest shows only its arrow */
.rw7-go .rw7-off { z-index: 1; flex: none; }
@media (min-width: 768px) and (hover: hover) and (not (any-pointer: coarse)) { .rw7.turn:not(:hover, :has(:focus-visible)) .rw7-off { opacity: 0; } }
.rw7-a, .rw7-a:hover { color: inherit; text-decoration: none; }
button.rw7-a { padding: 0; border: 0; background: none; font: inherit; text-align: left; cursor: pointer; }
.rw7.to { min-height: var(--hit); }
.rw7-a::after { content: ''; position: absolute; inset: 0; border-radius: var(--r2); }
.rw7-a:focus-visible { outline: none; }
.rw7-a:focus-visible::after { outline: 2px solid var(--ink); outline-offset: -2px; }
.rw7.turn .rw7-ch { flex: none; width: 16px; height: 16px; color: var(--muted); }
.rw7.tap { cursor: pointer; }
.rw7.tap:active:not(:has(button:active, .l7-btn:active)) { background: color-mix(in oklab, var(--ink) 8%, transparent); }
/* the next turn: one level above the list, the same tile whatever it is. Late is said in red words, never in a red ground */
.rw7.lead { margin-bottom: 4px; padding-top: 12px; padding-bottom: 12px; background: var(--tile-a); box-shadow: var(--sh-inner); }
.rw7.lead .rw7-go { gap: 8px; }
.rw7.lead .rw7-off { order: -1; }
.rw7.turn .rw7-m .late { color: var(--bad); }
/* nothing on the next turn is ever cut: its gray line takes a second line before it drops or shortens a word */
.rw7.lead .rw7-m { height: auto; }
.rw7.lead .rw7-m > * { flex: none; white-space: normal; }
@media (hover: hover) {
  .rw7.tap:hover { background: color-mix(in oklab, var(--ink) 5%, transparent); }
  .rw7.tap.lead:hover { background: color-mix(in oklab, var(--tile-a), var(--ink) 5%); }
  .rw7.tap:hover .rw7-ch { color: var(--ink); }
}
/* the word over a group of rows, and the answer over them all */
.rw7-h { margin: 0; padding: 12px 0 4px; font: 600 var(--t1)/16px var(--sans); color: var(--ink-2); }
.rw7-h.late { color: var(--bad); }
.rw7-h:has(+ .rw7-list > .lead) { padding-bottom: 8px; }
.rw7-ans { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 12px; font: 500 var(--t2)/20px var(--sans); color: var(--ink-2); }
.rw7-ans > span { white-space: nowrap; text-wrap: balance; }
.rw7-ans b { margin-right: 2px; font-family: var(--display); font-size: var(--t5); font-weight: 800; line-height: 1; letter-spacing: -.03em; color: var(--ink); }
.rw7-ans .w { margin-bottom: 4px; font-family: var(--display); font-size: var(--say, var(--t5)); font-weight: 800; line-height: 1.07; letter-spacing: -.03em; color: var(--ink); white-space: normal; }
.rw7-ans .bad, .rw7-ans .bad b { color: var(--bad); }
.rw7-ans .team { flex-basis: 100%; }
.rw7-ans .team b { margin: 0; font: inherit; font-weight: 600; letter-spacing: 0; }
/* where the switch stands under the line (the panel, a phone) the line keeps the height of two, so the switch never moves when it
   is pressed, and the words of an empty list take the largest step that fits */
.sheet-t .rw7-ans { --say: var(--t4); align-content: flex-start; min-height: max(60px, var(--t5) + 20px); }
@media (max-width: 767px) { .rw7-ans { --say: var(--t4); align-content: flex-start; min-height: max(60px, var(--t5) + 20px); } }
/* a figure on its way to the next one: the one that leaves is cut at the foot of the line, never over the words below */
.rw7-ans .l7-dg { clip-path: inset(.06em -.5em .12em); }
.rw7-ans button { margin: -8px 0; padding: 8px 0; border: 0; border-radius: var(--r3); background: none; font: inherit; color: inherit; cursor: pointer; text-decoration: underline transparent 1px; text-underline-offset: 6px; transition: text-decoration-color var(--d-fast) ease; }
@media (hover: hover) { .rw7-ans button:hover { text-decoration-color: currentColor; } }
/* the switch between the three lists (bell.js listSwitch), the same one in the bell and on Notifications. In the
   bell, and on a phone, it fills its row */
.bl-which { max-width: 100%; }
.sheet-p .bl-which { display: flex; }
.sheet-p .bl-which button { flex: 1 1 auto; padding: 0 4px; }
@media (max-width: 767px) { .bl-which { display: flex; } .bl-which button { flex: 1 1 auto; padding: 0 4px; } }
.rw7.flash { animation: rw7flash 1.6s ease 1; border-radius: var(--r2); }
@keyframes rw7flash { 0%, 40% { background: color-mix(in oklab, var(--ink) 9%, transparent); } 100% { background: transparent; } }
.rw7-none { margin: 0; padding: 4px 12px 12px; font-size: var(--t2); color: var(--muted); }
.rw7-count { font: 500 var(--t1)/24px var(--sans); color: var(--muted); }
@media (max-width: 1099px), (pointer: coarse) { .rw7-go :is(.l7-btn, .btn) { height: var(--hit); } }
/* a narrow list (a half card, a phone): word buttons go under the words, so a name keeps its line. A tight row (My day's icon
   buttons) and a row of the bell keep theirs beside */
@container (max-width: 600px) {
  .rw7:not(.tight, .tap) { grid-template-columns: 32px minmax(0, 1fr); row-gap: 8px; }
  .rw7.nomark:not(.tight, .tap) { grid-template-columns: minmax(0, 1fr); }
  .rw7:not(.tight, .tap) .rw7-go { grid-column: -2 / -1; justify-content: flex-start; flex-wrap: wrap; }
}
/* a narrow list (the panel, a phone), one rule for every row: a card is known by its name, so its number is left out (it stays
   when it is all the line has, or the line would be a hole); and the next turn puts its buttons under its words */
@container (max-width: 600px) {
  .rw7-m > * ~ .cn { display: none; }
  .rw7.lead.tap { grid-template-columns: auto auto minmax(0, 1fr) auto; gap: 8px; }
  .rw7.lead.tap .rw7-t { grid-column: 1 / 4; }
  .rw7.lead.tap .rw7-go { display: contents; }
  .rw7.lead.tap .yes { grid-area: 2 / 1; }
  .rw7.lead.tap .rw7-off { grid-area: 2 / 2; }
  .rw7.lead.tap .rw7-ch { grid-area: 1 / 4; }
}
/* a phone: no gray line is cut (a long one takes a second line), and the way off stands beside the words, or under them where the
   name needs the width */
@media (max-width: 767px) {
  .rw7:not(.turn) .rw7-m, .rw7.turn .rw7-m { height: auto; }
  .rw7:not(.turn) .rw7-m > *, .rw7.turn .rw7-m > * { flex: none; white-space: normal; }
  .rw7.tap:not(.lead) { display: flex; flex-wrap: wrap; gap: 4px 12px; }
  .rw7.tap:not(.lead) .rw7-t { flex: 1 1 140px; }
}
/* a finger: the way off always shows, and the arrow gives it the room (the whole row opens it) */
@media (max-width: 767px), (hover: none), (any-pointer: coarse) { .rw7-off ~ .rw7-ch { display: none; } }
@media (max-width: 767px) { .rw7:not(.turn) { padding: 8px 0; } }
`);
}
