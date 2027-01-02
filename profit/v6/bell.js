/* The bell: the reads behind it, the ONE count, and the panel.
     loadBell(args)       -> { needs, watching, done, failed, error? } from the reads (pages/my-day/reads.js) and the
                             pure rows (bell-model.js, a port of v5 bell.js). bellArgs() is the one set of arguments
                             every caller uses, so the badge, the panel, My day and Notifications always agree.
     (team) Production alerts are notices with button kind 'card' (Open card); the sample world adds prodAlertRows
     loadWaiting(o)       what waits on the team across every brand; team only, kept 5 minutes; never throws
     forgetWaiting()      read it again next time (after a write)
     refreshCount()       read the bell and put its counts in the session: counts.bell = what is my own turn (bell-model.js
                          myTurn: it lights the dot), counts.myDay = needs.length, every row; the shell redraws the bell (app.js onSession). Fires lx:bell with the rows. Runs once when
                          this file is first imported in a browser, and after every write made through bellWrite
     setCount(bell)       the same from rows a page already holds (no second read, no lx:bell)
     bellWrite(name, b)   a write through write.js, then forgetWaiting() and refreshCount(); in the sample world the
                          write is also applied to this tab's answers (pages/my-day/sample.js), so the count moves
     takeOff(items, nodes, show)   rows taken off, the same in the panel and on Notifications: the number counts down while
                          the row leaves, the rest close up, then the writes run; a row that was not saved comes back, and the
                          message after it has an Undo
     pickNext(row, node, show)   "Pick who" on a card that waits with no one on it: the same question as a move's, asked here
     openBell(anchor)     the panel: a side panel on a desktop, a bottom sheet on a phone (kit sheet: the page dims, and a
                          press on it closes the panel). Its title is the answer and the only count ("1 late, 2 due today, 3
                          next"; on the other lists "3 to watch", "4 done today"); under it the
                          switch (listSwitch: Needs you, Watching, Done today) stays put while the list scrolls; Needs you stands under
                          the words that say whose turn it is (bell-model.js turnGroups). "Open full page" goes to
                          Notifications. Its rows are rows7.js turnRow, the same row as the full page
     rowNode(r, o)        one row in the old look (the words are sayRow's in both) */

import { session, setSession, can } from './session.js';
import { isSample } from './data.js';
import { write } from './write.js';
import { BUILT } from './router.js';
import { bellFrom, countOf, myTurn, waitingFrom, quickOf, pickCard, clearable, snoozeKey, sayRow, cardOf, turnGroups, turnWords, backWords, nextDated, doneRow, EMPTY } from './bell-model.js';
import * as R from './pages/my-day/reads.js';
import { sampleApply } from './pages/my-day/sample.js';
import { modeFor } from './modes.js';
import { h, avatar, ic, button, sheet, tabs, empty, skeleton, toast } from './kit.js';
import { isV7 } from './look.js';
import { leave, glide } from './motion.js';
import { seg, btn } from './kit/v7.js';
import { edgeFade, fadeEnds } from './kit/edgefade.js';
import { turnRow, goRow, answer, rowsCss, linkBtn } from './pages/my-day/rows7.js';
import { css } from './pages/my-day/style.js';

const WAIT_TTL = 5 * 60e3;
let WAIT = null;              // { at, p }
let LAST = null;              // the last rows read (any caller)
const hasWin = typeof window !== 'undefined';
const fire = (name, detail) => { if (hasWin) { try { window.dispatchEvent(new CustomEvent(name, { detail })); } catch {} } };

/** Read the agency list again on the next call. */
export function forgetWaiting() { WAIT = null; }

/** -> { at, items, failed }. Team only: a client (or See as client) gets an empty list. Never throws. */
export async function loadWaiting({ brands = [], role = 'team', asClient = false } = {}) {
  const none = { at: Date.now(), items: [], failed: [] };
  if (role === 'client' || asClient) return none;
  if (WAIT && Date.now() - WAIT.at < WAIT_TTL) return WAIT.p;
  const p = R.waitingAnswers().then(a => waitingFrom(a, brands, { built: BUILT, modeOf: id => modeFor({ id }) })).catch(() => none);
  WAIT = { at: Date.now(), p };
  return p;
}

/** The arguments every caller passes, from the session. A client's notices are kept to its first brand (v5 app.js:192). */
export function bellArgs(s = session()) {
  return { me: s.me || {}, role: s.role, asClient: !!s.asClient, brand: s.role === 'client' ? (s.brands || [])[0] || null : null, brands: s.brands || [] };
}

/* The tasks marked done in this tab today, by person: the worker's list holds open tasks only, so without this a task that was
   just finished would not be under Done today (My day keeps its own ticks the same way) */
const FINISHED = new Map();
const finished = (email = ((session().me) || {}).email) => { const k = email + ' ' + new Date().toDateString(); return FINISHED.get(k) || FINISHED.set(k, new Map()).get(k); };

/** loadBell({ me, role, asClient, brand, brands }) -> { needs, watching, done, failed, error? }. Never throws. */
export async function loadBell(o = bellArgs()) {
  const { me = {}, role = 'team', asClient = false, brand = null, brands = [] } = o || {};
  const opts = { role, asClient, brand, brands, built: BUILT };
  if (asClient) return bellFrom({}, opts);
  try {
    const client = role === 'client';
    /* this person's Hide for today (prefs nudge); a failed read hides nothing */
    const pp = R.myPrefs().then(r => (r && r.data && r.data.prefs && r.data.prefs.nudge) || null).catch(() => null);
    const n = await R.notices(me.email, { client });
    if (client) {
      const list = brands.length ? brands : brand ? [brand] : [];
      const requests = {};
      for (const b of list) requests[b.id] = (await R.requestsFor(b.id)).data;
      return bellFrom({ notices: n.data, requests, nudge: await pp }, opts);
    }
    /* Production team alerts: for real they are notices (button kind 'card'); the sample world builds its own rows */
    const prod = isSample() ? import('./pages/creative/reads.js').then(m => m.alertsFor()).catch(() => null) : null;
    const [mw, waiting, prodAlerts] = await Promise.all([R.myWork(me.email), loadWaiting({ brands, role }), prod]);
    const b = bellFrom({ mywork: mw.data, myworkError: mw.data ? '' : R.msg(mw.error) || 'no answer', notices: n.data, waiting, prodAlerts, nudge: await pp }, opts);
    const open = new Set([...b.needs, ...b.watching].flatMap(r => r.items || [r.item]).map(i => i && i.ref));
    return { ...b, done: [...[...finished(me.email)].filter(([ref]) => !open.has(ref)).map(x => x[1]), ...b.done] };
  } catch (e) {
    return { needs: [], watching: [], done: [], failed: [], error: 'Notifications could not be read just now.' };
  }
}

/** The last rows any caller read, or null. */
export const lastBell = () => LAST;
/** Put this bell's counts in the session: bell lights the dot (my own turn, never what anyone can take), myDay is every row. */
export function setCount(bell) {
  LAST = bell;
  const n = countOf(bell), mine = myTurn(bell), s = session(), c = s.counts || {};
  if (c.bell !== mine || c.myDay !== n) setSession({ counts: { ...c, bell: mine, myDay: n } });
  return n;
}
/** Read the bell and set the count. Fires lx:bell with the rows (open panels and pages redraw from it). */
export async function refreshCount() {
  const b = await loadBell(bellArgs());
  setCount(b);
  fire('lx:bell', b);
  return b;
}

/** One write from the bell's pages (actions.done, actions.add, actions.edit, mywork.done, mywork.plan, mywork.wrap,
    notices.done; any write.js name is sent), then the count again. */
export async function bellWrite(name, body = {}) {
  let j = await write(name, body);
  if (isSample()) {
    const s = sampleApply(name, body, ((session().me) || {}).email);
    if (!j || j.sample) j = s;
  }
  forgetWaiting();
  await refreshCount();
  return j;
}

/** Several quick answers at once (takeOff, and its Undo): each write in turn, then ONE read of the count. list: [{ name, body, row }].
    -> { done: [i...], failed: [{ i, error }] } by index into the list. Never throws. */
export async function bellWriteMany(list = []) {
  const out = { done: [], failed: [] };
  const email = ((session().me) || {}).email;
  for (let i = 0; i < list.length; i++) {
    const { name, body } = list[i];
    try {
      if (list[i].local === 'alertseen') {
        /* production alerts only come as their own rows in the sample world (for real they are card notices) */
        if (isSample()) (await import('./pages/creative/sample.js')).markAlertSeen(body.card_id, body.done);
        out.done.push(i); continue;
      }
      const j = await write(name, body);
      if (isSample()) { if (name === 'me.prefs') (await import('./pages/profile/sample.js')).sampleApply(name, body); else sampleApply(name, body, email); }
      if (j && j.ok === false) throw new Error(j.error || 'not saved');
      if (name === 'actions.done') { const f = finished(email); if (body.done) f.set(body.id, doneRow(list[i].row)); else f.delete(body.id); }
      out.done.push(i);
    } catch (e) { out.failed.push({ i, error: (e && e.message) || 'not saved' }); }
  }
  forgetWaiting();
  await refreshCount().catch(() => {});
  return out;
}

/* the first import in a browser reads the count once (the shell's first bell draw imports this file); a Suggestions
   mode change rewords the ad suggestion rows (the count stays) */
if (typeof document !== 'undefined') {
  setTimeout(() => { refreshCount().catch(() => {}); }, 0);
  window.addEventListener('lx:mode', () => { forgetWaiting(); refreshCount().catch(() => {}); });
}

/* ---------- drawing (browser only) ---------- */
export { EMPTY };
export const TABS = [{ id: 'needs', label: 'Needs you' }, { id: 'watching', label: 'Watching' }, { id: 'done', label: 'Done today' }];
/** The switch between the three lists, in the panel and on Notifications. It has no numbers: the line over it does the counting. */
export function listSwitch(value, onChange) {
  const s = seg({ label: 'Which list', value, onChange, items: TABS });
  s.classList.add('bl-which');
  return s;
}

/** One row: mark or face, the words, brand · from · when, and the row's button (or the given actions). */
export function rowNode(r, { lead = false, actions = null, onGo = null, id = null } = {}) {
  css();
  const b = r.btn, s = sayRow(r);
  const meta = [s.flag && h('span', { class: 'late' }, s.flag), ...s.parts].filter(Boolean).flatMap((x, i) => (i ? [h('i', { 'aria-hidden': 'true' }), x] : [x]));
  const go = actions || (b && b.href ? button(b.label || 'Open', { kind: lead && b.primary ? 'primary' : 'secondary', size: 'sm', href: b.href, onClick: () => onGo && onGo() }) : null);
  if (go && b && /^https?:/.test(b.href || '') && go.tagName === 'A') { go.target = '_blank'; go.rel = 'noopener'; }
  return h('div', { class: 'bl-row' + (r.urgent ? ' urgent' : ''), dataset: { row: id || (r.notice && r.notice.id) || '' } },
    r.who ? avatar(r.who, { size: 32 }) : h('span', { class: 'bl-mark' + (r.urgent ? ' bad' : ''), 'aria-hidden': 'true' }, ic(r.urgent ? 'alert' : r.agency ? 'grid' : cardOf(r.notice) || (r.item && r.item.source === 'card') ? 'image' : r.notice ? 'bolt' : 'check')),
    h('div', { class: 'bl-t' }, h('p', null, s.name), meta.length ? h('span', { class: 'bl-m' }, meta) : null),
    go ? h('div', { class: 'bl-go' }, go) : null);
}

let OPEN = null;
/* the bell's own key for a row (bell-model.js snoozeKey: one per row, the same key its Hide for today uses) */
const keyOf = r => snoozeKey(r);
/* rows ticked off on this screen: out of the list (and the count) at once, until the read after the write lands */
const GONE = new Set();
/** Needs you as it stands now, without the rows that were just ticked off. */
export const openNeeds = bell => ((bell && bell.needs) || []).filter(r => !GONE.has(keyOf(r)));
/** Everything a list says, as one string. A redraw that would say the same is left out, so a row on its way is not cut short. */
export const listSays = (bell, list) => JSON.stringify([list, turnWords(bell, list), backWords(bell), bell.error, bell.failed, (nextDated(bell) || {}).say,
  (bell[list] || []).map(r => [keyOf(r), r.due, r.detail, sayRow(r), r.btn && r.btn.href])]);
/** Redraw a list in place: what stays slides to its new spot, and the keyboard goes on to the row that took the place of the one
    that left, to the same button (a second Enter ticks off the next one, it never opens it). */
export function redraw(root, change) {
  const rows = () => [...root.querySelectorAll('[data-row]')], on = document.activeElement, at = on ? rows().findIndex(r => r.contains(on)) : -1, tick = at >= 0 && !!on.closest('.rw7-off');
  glide(root, change);
  const now = at < 0 ? [] : rows(), row = now[Math.min(at, now.length - 1)], to = row && ((tick && row.querySelector('.rw7-off')) || row.querySelector('a, button'));
  if (to) to.focus({ preventScroll: true });
}
/** Take rows off ([{ row, q }], their nodes). show: { say, list, open }, how this screen says its count and draws its list.
    The count goes down and the row leaves together, the rest close up, and only then the writes run. The message says what was
    done, in the words of the button, and has the one way back: a line that was read is in no list any more. */
export async function takeOff(items, nodes, show) {
  const off = items.filter(x => !GONE.has(keyOf(x.row))), keys = off.map(x => keyOf(x.row));
  if (!off.length) return;
  keys.forEach(k => GONE.add(k));
  if (LAST) setCount({ ...LAST, needs: openNeeds(LAST) });
  show.say();
  await Promise.all(nodes.filter(Boolean).map(n => leave(n, 'row')));
  show.list();
  const res = await bellWriteMany(off.map(x => ({ ...x.q, row: x.row })));
  keys.forEach(k => GONE.delete(k));
  if (res.failed.length) toast('Not saved: ' + res.failed[0].error + '. ' + (res.failed.length === 1 ? 'That row is back.' : res.failed.length + ' rows are back.'), { tone: 'bad' });
  else {
    const back = off.map(x => x.q.undo).filter(Boolean);
    toast(off.length === 1 ? off[0].q.said : off.length + ' cleared.', { tone: 'good', undo: back.length ? () => putBack(back, off.length - back.length, nodes[0]) : null });
  }
  if (show.open()) { show.say(); show.list(); }
}

/** A card with no one picked: who has it next, asked on this row (pages/creative/pickwho.js). A name closes the line; No one
    yet puts it away until tomorrow, with the one Undo every row has. onOpen: the question's own way to the card was taken. */
export async function pickNext(row, node, show, { onOpen = null } = {}) {
  const { pickFor } = await import('./pages/creative/pickwho.js');
  const got = await pickFor(pickCard(row), { href: (row.btn && row.btn.href) || '', onOpen });
  if (got === 'later') await takeOff([{ row, q: quickOf(row) }], [node], show);
  else if (got === 'picked') { await leave(node, 'row'); forgetWaiting(); await refreshCount().catch(() => {}); }
}

/** Undo: the rows come back wherever the list is open (the count is read again), and the keyboard, which was on Undo, goes to the
    first of them. left: how many could not be undone (an alert stays hidden until tomorrow). */
async function putBack(list, left, node) {
  const res = await bellWriteMany(list), id = node && node.dataset.row;
  if (res.failed.length) toast('Not undone: ' + res.failed[0].error + '.', { tone: 'bad' });
  else if (left) toast(left === 1 ? 'The alert stays hidden until tomorrow.' : left + ' alerts stay hidden until tomorrow.');
  const row = id && [...document.querySelectorAll('[data-row]')].find(n => n.dataset.row === id), to = row && row.querySelector('.rw7-off');
  if (to && (!document.activeElement || document.activeElement === document.body)) to.focus({ preventScroll: true });
}

/** The panel. A side panel on a desktop, a bottom sheet at phone width. The top row is the next turn;
    a row opens what it is about, has a small way off the list (quickOf), and the foot of the list has Clear all. */
export async function openBell(anchor) {
  if (OPEN) { OPEN.close(); return; }
  const v7 = isV7();
  css(); if (v7) rowsCss();
  let tab = 'needs', data = LAST, armed = null, drawn = null;
  const canTick = can(session());
  /* the title is the answer; with nothing to say yet it is the panel's name */
  const title = h('span', null, 'Notifications'), line = answer();
  /* a screen reader hears the answer change here */
  const head = h('p', { class: 'sr', role: 'status' });
  const tabRow = h('div', { class: 'bl-tabs' });
  const list = h('div', { class: 'bl-list', id: 'bell-list' });
  const close = () => api && api.close();
  const now = () => data && { ...data, needs: openNeeds(data) };
  const say = () => {
    const parts = data ? turnWords(now(), tab) : [], words = parts.map(p => (p.n == null ? '' : p.n + ' ') + p.say).join(', ');
    if (head.textContent !== words) head.textContent = words || (data ? '' : 'Reading your list');
    if (!v7) return;
    if (!words) return title.replaceChildren('Notifications');
    line.say(parts, tab);
    if (!title.contains(line.el)) title.replaceChildren(h('span', { class: 'sr' }, 'Notifications: '), line.el);
    if (line.el.offsetHeight) line.el.style.minHeight = line.el.offsetHeight + 'px';   // it never gets shorter while the panel is open, so the switch under it stays where the finger is
  };
  const show = { say, list: () => paint(), open: () => OPEN === api };
  const off = (r, q) => t => takeOff([{ row: r, q }], [t.closest('[data-row]')], show);
  /* Clear all, at the foot: one press asks, the second one does it. It never marks work done (bell-model.js clearable). */
  const clearRow = () => {
    const all = tab === 'needs' ? clearable(now().needs, { canTick }) : [];
    if (all.length < 2) return null;
    const press = () => {
      const word = t => { b.firstChild.textContent = t; };
      if (!armed) { word('Yes, clear ' + all.length); armed = setTimeout(() => { armed = null; word('Clear all'); }, 4000); return; }
      clearTimeout(armed); armed = null;
      takeOff(all, [...list.querySelectorAll('[data-row]')], show);
    };
    const b = v7 ? btn('Clear all', { onClick: press }) : button('Clear all', { size: 'sm', kind: 'ghost', onClick: press });
    return h('div', { class: 'bl-clear' }, h('p', { class: 'bl-note' }, 'Marks notices read and hides the rest until tomorrow.'), b);
  };
  const drawRow = (r, lead, under) => {
    const q = tab === 'needs' ? quickOf(r, { canTick }) : null, id = keyOf(r);
    if (v7) return turnRow(r, q, { id, lead, under, onOpen: close, onTick: q && off(r, q), onPick: q && canTick && pickCard(r) ? li => pickNext(r, li, show, { onOpen: close }) : null });
    const b = r.btn, open = b && b.href ? button(b.label || 'Open', { kind: lead ? 'primary' : 'secondary', size: 'sm', href: b.href, onClick: close }) : null;
    return rowNode(r, { id, onGo: close, actions: q ? [open, button(q.label, { size: 'sm', kind: 'ghost', title: q.tip, onClick: e => off(r, q)(e.currentTarget) })].filter(Boolean) : null });
  };
  const go = id => { tab = id; paint(); };
  const toNeeds = () => { tabRow.replaceChildren(listSwitch('needs', go)); go('needs'); const on = tabRow.querySelector('[aria-checked="true"]'); if (on) on.focus({ preventScroll: true }); };
  /* the lists of the new look: whose turn each row is, and with nothing to do, what is next or the way back to what is waiting */
  const sections = bell => {
    const rows = bell[tab] || [], groups = tab === 'needs' ? turnGroups(rows, bell.today || '') : rows.length ? [{ id: '', rows }] : [];
    const out = groups.map(g => h('section', null, g.label ? h('h3', { class: 'rw7-h' + (g.id === 'late' || g.id === 'alert' ? ' late' : ''), dataset: { at: g.id } }, g.label) : null,
      h('ul', { class: 'rw7-list' }, g.rows.map(r => drawRow(r, tab === 'needs' && r === rows[0] && g.id !== 'team', g.id)))));
    if (bell.error || (tab === 'needs' ? myTurn(bell) : rows.length)) return out;
    const next = tab === 'needs' ? nextDated(bell) : null, back = tab === 'needs' ? '' : backWords(bell);
    const line = next ? goRow(next.say, { href: next.row.btn && next.row.btn.href, onClick: close }) : back ? goRow(back, { onClick: toNeeds }) : null;
    const say = next || out.length ? null : h('p', { class: 'bl-say' }, EMPTY[tab][1]);
    return line || say ? [h('section', null, say, line && h('ul', { class: 'rw7-list' }, line)), ...out] : out;
  };
  const paint = () => {
    const bell = now();
    say();
    if (!v7) {
      const items = TABS.map(t => ({ ...t, count: (bell && bell[t.id] || []).length || null })), was = tabRow.contains(document.activeElement);
      tabRow.replaceChildren(tabs(items, tab, go, { label: 'Notifications' }));
      tabRow.querySelectorAll('[role=tab]').forEach(t => t.setAttribute('aria-controls', 'bell-list'));
      if (was) tabRow.querySelector('[aria-selected="true"]').focus();
    } else if (!tabRow.firstChild) tabRow.append(listSwitch(tab, go));   // one switch, so its thumb slides and it keeps the keyboard
    if (!bell) { list.replaceChildren(skeleton('line', 4)); return; }
    const says = listSays(bell, tab);
    if (says === drawn && !armed) return;
    if (armed) { clearTimeout(armed); armed = null; }
    const same = drawn && JSON.parse(drawn)[0] === tab; drawn = says;
    const nodes = v7 ? sections(bell) : (bell[tab] || []).map(r => drawRow(r, tab === 'needs' && r === bell.needs[0]));
    const notes = [bell.error, tab === 'needs' && bell.failed && bell.failed.length ? 'Could not read: ' + bell.failed.join(', ') : null].filter(Boolean);
    const none = nodes.length || v7 ? [] : [empty({ title: EMPTY[tab][0], text: bell.error || EMPTY[tab][1], icon: 'bell' })];
    const draw = () => list.replaceChildren(...nodes, ...none, ...[clearRow()].filter(Boolean), ...notes.filter(x => !none.length || x !== bell.error).map(t => h('p', { class: nodes.length || !v7 ? 'bl-note' : 'bl-say' }, t)));
    if (same) redraw(list, draw); else draw();
  };
  const PAGE = '#/agency/all/notifications/index', full = v7 ? linkBtn('Open full page', PAGE) : button('Open full page', { kind: 'secondary', iconRight: 'arrow', href: PAGE });
  full.addEventListener('click', close);
  const onBell = e => { data = e.detail; paint(); };
  const api = sheet({ title, width: 464, bar: tabRow, body: h('div', { class: 'bl-panel' }, head, list), footer: h('div', { class: 'bl-foot' }, full),
    onClose: () => { OPEN = null; if (armed) clearTimeout(armed); if (hasWin) window.removeEventListener('lx:bell', onBell); if (anchor) anchor.setAttribute('aria-expanded', 'false'); } });
  OPEN = api;
  edgeFade(api.body, fadeEnds);   // more rows past an edge: they fade under the switch and above the foot, never cut in half
  if (anchor) anchor.setAttribute('aria-expanded', 'true');
  if (hasWin) window.addEventListener('lx:bell', onBell);
  paint();
  data = await loadBell(bellArgs());
  setCount(data);
  if (OPEN === api) paint();
}
