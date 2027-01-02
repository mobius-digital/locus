/* Notifications on v7 (?v7=1). One question: what is my turn? The first line answers it, and each count in it goes to its
   group. One job: answer a notice in place (notices.done through bell.js bellWrite, then the count again everywhere) or
   open the page where the rest is handled. The rows, the words and the counts are the bell's own.
   The bell's own three lists, for a client too, behind the bell's own switch (bell.js listSwitch). Needs you is two cards:
   Your turn, under the words that say whose turn it is (bell-model.js turnGroups, as in the bell), then Anyone can take these,
   two rows across. No card has a number: the line at the top does all the counting, for the open list, and no card says the
   name of the list again. An empty list is its sentence at the top and a card with one line in it, and the way back at its end. load() is index.js's; this file only draws the bell, and a second
   draw (after a write) changes what is on screen in place. */

import { h, ic } from '../../kit/v7-dom.js';
import { card, btn, rise, warn7 } from '../../kit/v7.js';
import { addStyles, toast } from '../../kit.js';
import { BUILT } from '../../router.js';
import { bellArgs, bellWrite, listSwitch, listSays, openNeeds, takeOff, pickNext, redraw, TABS, EMPTY } from '../../bell.js';
import { noticeAnswers, quickOf, pickCard, cardOf, turnGroups, turnWords, myTurn, backWords, nextDated, snoozeKey } from '../../bell-model.js';
import { can, session } from '../../session.js';
import { rowsCss, linkBtn, rowId, turnRow, answer } from '../my-day/rows7.js';

/* a notice that only tells something: the bell's own row, and a press on it opens the whole message here */
const tells = r => !!r.notice && r.notice.kind === 'tell' && !cardOf(r.notice);
function answers(r, brands, openRow, lead) {
  const list = r.notice && !cardOf(r.notice) && !tells(r) ? noticeAnswers(r.notice, brands, BUILT) : [];
  if (!list.length) return null;
  const out = list.map(a => (a.href ? linkBtn(a.label, a.href, { kind: lead ? 'yes' : '' })
    : btn(a.label, { kind: lead && a.primary ? 'yes' : '', onClick: e => send(e.currentTarget, a) })));
  if (r.detail) out.push(btn('Details', { onClick: () => openRow(r, brands) }));
  return out;
}
async function send(b, a) {
  b.disabled = true;
  try { await bellWrite('notices.done', a.body); toast(a.said, { tone: 'good' }); }
  catch (err) { b.disabled = false; toast('Not saved: ' + ((err && err.message) || 'try again'), { tone: 'bad' }); }
}

let LIVE = null;   // the page on screen: { el, set }
/** renderNotify7(el, ctx, bell, { openRow, rowWanted }) */
export function renderNotify7(el, ctx, bell, o) {
  if (!LIVE || LIVE.el !== el || !el.querySelector('.l7.nf7')) LIVE = { el, set: page(el, o) };
  LIVE.set(bell);
}

function page(el, o) {
  rowsCss(); css();
  const s = bellArgs(), client = s.role === 'client';
  let tab = '', full = null, drawn = '', asked = '';
  const now = () => ({ ...full, needs: openNeeds(full) });
  const body = h('div', { class: 'nf7-body' }), pick = h('div', { class: 'nf7-pick' });
  /* a count goes to its group: into view, lit for a moment, with the keyboard on its first row. "1 due today" can sit inside
     a late row ("2 tasks late, 1 due today"), which then is the row it goes to */
  const jump = id => {
    const at = body.querySelector('#nf7-' + id) || body.querySelector('.rw7.late');
    if (!at) return;
    const rows = at.classList.contains('rw7') ? [at] : [...at.querySelectorAll('.rw7')], go = at.querySelector('a, button');
    at.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    rows.forEach(r => { r.classList.remove('flash'); void r.offsetWidth; r.classList.add('flash'); });
    if (go) go.focus({ preventScroll: true });
  };
  const line = answer(jump), top = h('p', { class: 'nf7-say' }, line.el);
  const show = { say: () => { const w = turnWords(now(), tab); top.hidden = !w.length; line.say(w, tab); }, list: () => draw(), open: () => el.isConnected && LIVE && LIVE.el === el };

  /* a notice that asks something (a yes, a no, a send) is answered here, with the whole message under Details; every other
     row is the bell's own */
  const rowOf = (r, lead, under) => {
    const at = { lead, under, id: rowId(r) || snoozeKey(r) }, actions = answers(r, s.brands, o.openRow, lead);
    if (actions) return turnRow(r, null, { ...at, actions });
    const q = tab === 'needs' ? quickOf(r, { canTick: can(session()) }) : null;
    return turnRow(r, q, { ...at, onOpen: tells(r) ? e => { e.preventDefault(); o.openRow(r, s.brands); } : null, onTick: t => takeOff([{ row: r, q }], [t.closest('[data-row]')], show),
      onPick: q && can(session()) && pickCard(r) ? li => pickNext(r, li, show) : null });
  };
  const list = (g, lead) => h('ul', { class: 'rw7-list' }, g.rows.map(r => rowOf(r, r === lead, g.id)));
  /* an empty list: the same card, one line in it, and at its end the way to what is next or back to what is waiting */
  const none = bell => {
    const next = tab === 'needs' ? nextDated(bell) : null, back = tab === 'needs' ? '' : backWords(bell), to = next && next.row.btn;
    const c = card({ cls: 'nf7-none' });
    c.append(h('div', { class: 'nf7-line' }, h('p', null, next ? next.say : EMPTY[tab][1]), to ? linkBtn(to.label || 'Open', to.href, { out: to.out }) : back ? btn(back, { onClick: () => open('needs') }) : null));
    return c;
  };
  const draw = () => {
    const bell = now(), says = listSays(bell, tab), first = !drawn, same = !first && JSON.parse(drawn)[0] === tab;
    if (says === drawn) return;
    drawn = says;
    const rows = bell[tab] || [], parts = [], up = (c, d) => (first ? rise(c, d) : c);
    /* a client has no due dates and no team: one plain list */
    const groups = !rows.length ? [] : tab === 'needs' && !client ? turnGroups(rows, bell.today || '') : [{ id: '', rows }];
    const mine = groups.filter(g => g.id !== 'team'), team = groups.find(g => g.id === 'team'), lead = tab === 'needs' && mine.length ? rows[0] : null;
    if (!client && tab === 'needs' && bell.failed && bell.failed.length) parts.push(warn7('Could not read: ' + bell.failed.join(', ') + '. The rest is complete.'));
    if (bell.error) parts.push(warn7(bell.error));
    if (mine.length) {
      const c = card({ cls: 'nf7-mine', title: tab !== 'needs' || client ? null : 'Your turn' });
      c.append(...mine.map(g => h('section', { id: 'nf7-' + (g.id || 'all') }, g.label ? h('h3', { class: 'rw7-h' + (g.id === 'late' || g.id === 'alert' ? ' late' : ''), dataset: { at: g.id } }, g.label) : null, list(g, lead))));
      parts.push(up(c, 0));
    } else if (!bell.error && (tab !== 'needs' || !team || nextDated(bell))) parts.push(up(none(bell), 0));
    if (team) { const c = card({ id: 'nf7-team', cls: 'nf7-team', title: team.label }); c.dataset.at = 'team'; c.append(list(team, null)); parts.push(up(c, 40)); }
    if (same) redraw(body, () => body.replaceChildren(...parts)); else body.replaceChildren(...parts);
  };
  const go = id => { tab = id; show.say(); draw(); };
  const open = id => { pick.replaceChildren(listSwitch(id, go)); go(id); };
  /* each visit opens on Needs you, unless a ?row= link names a row of another list; a draw after a write keeps the open list */
  return bell => {
    full = bell;
    const want = o.rowWanted(), jumpTo = want && want !== asked, hit = jumpTo && TABS.map(t => t.id).find(id => (bell[id] || []).some(r => rowId(r) === want));
    asked = want;
    if (!tab) el.replaceChildren(h('div', { class: 'l7 nf7' }, h('div', { class: 'nf7-top' }, top, pick), body));
    if (!tab || (hit && hit !== tab)) open(hit || 'needs'); else { show.say(); draw(); }
    const node = jumpTo && el.querySelector('[data-row="' + CSS.escape(want) + '"]');
    if (node) { node.classList.add('flash'); requestAnimationFrame(() => node.scrollIntoView({ block: 'center' })); }
  };
}

function css() {
  addStyles('notify7', `
.l7.nf7 { display: flex; flex-direction: column; gap: var(--gap); min-width: 0; padding-top: 8px; }
.nf7-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; }
.nf7-say { margin: 0; }
.nf7-pick { min-width: 0; max-width: 100%; }
@media (max-width: 767px) { .nf7-pick { width: 100%; } }
.nf7-body { display: flex; flex-direction: column; gap: var(--gap); }
.nf7 :is(section, .rw7) { scroll-margin: 96px 0 24px; }
.nf7 .rw7-h { padding-left: 12px; }
.nf7-mine .l7-card-h + section > .rw7-h { padding-top: 0; }
/* the team's rows are short: two across on a wide screen */
@media (min-width: 1101px) {
  .nf7-team .rw7-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 48px; }
  .nf7-team .rw7.turn:nth-child(2)::before { display: none; }
}
/* an empty list: one line, as tall as a row, and where to go from here at its end */
.nf7-line { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 24px; min-height: var(--hit); padding: 0 12px; }
.nf7-line .l7-btn { height: var(--ctl-md); font-size: var(--t2); font-weight: 600; }
.nf7-line p { margin: 0; font-size: var(--t2); line-height: 20px; color: var(--ink-2); text-wrap: pretty; }
`);
}
