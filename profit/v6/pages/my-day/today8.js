/* The owner's Today page (built 2026-12-31 on the new Home's look): "What can only I do today?" The answer, the first
   thing with its one button, then the rest: money first, then late, then the longest wait. What only has the owner's name
   on it, and someone else could do, is one closed card under the list. What other people have is one quiet line per person, and what was set aside is one line that opens the full list. What the owner opens, on the new
   Home's switch (pages/home/newhome.js); everyone else keeps the page before it (myday7.js), one tap away here as "Old list".
   Which thing goes where, the order and the words: today8data.js (pure). The add, plan, edit and wrap up sheets are the
   old page's own (myday7.js daySheets).
   Writes, all through bell.js as before: actions.done, mywork.done and notices.done here; the sheets send their own. */

import { h, ic, addStyles } from '../../kit.js';
import { btn, unitize, sheet7, toast7, dayShort } from '../../kit/v7.js';
import { bellWrite, bellWriteMany, forgetWaiting, refreshCount } from '../../bell.js';
import { countOf } from '../../bell-model.js';
import { APP_NAME } from '../../config.js';
import { session } from '../../session.js';
import { BUILT } from '../../router.js';
import { HOME8_CSS } from '../home/home8css.js';
import { backToOld } from '../home/newhome.js';
import { daySheets, openWanted } from './myday7.js';
import { linkBtn } from './rows7.js';
import { TODAY8_CSS } from './today8css.js';
import * as D from './today8data.js';

const SHOWN = 3, PHONE = 2;   // lines a group shows before "Show more"
const small = () => { try { return matchMedia('(max-width: 600px)').matches; } catch { return false; } };
const WIDE = new Set();       // groups the reader opened, kept while the page redraws
let HELD = null;              // where the keyboard was when a line was finished: { k, i }, so the next line gets it
const path = () => String(location.hash).split('?')[0];
const oldHref = () => path() + '?list=old';
const errText = e => (e && e.message) || 'Something went wrong.';

/** Everything the page says, worked out from the answers. */
export function modelOf(d, brand, now = Date.now()) {
  const s = session(), opts = { bell: d.bell, reads: d.answers, plan: d.board, tasks: d.tasks, today: d.today, brands: s.brands || [], built: BUILT, now };
  const side = keep => { const W = D.worldOf(opts), S = D.splitUp(D.piecesOf(d.bell).filter(keep), W); return { W, S, rows: D.rowsOf(S, W), named: D.namedOf(S, W) }; };
  const pick = brand && brand.id, M = side(p => !pick || p.act === pick), missing = D.missingOf(d.bell, d.answers);
  return { ...M, missing, blind: missing.length === Object.keys(D.READS).length, elsewhere: pick ? side(p => p.act !== pick).rows.length : 0, people: D.peopleOf(M.S, M.W), aside: D.asideOf(M.S), badge: countOf(d.bell) };
}

export function renderToday8(el, ctx, d, o) {
  addStyles('home8', HOME8_CSS); addStyles('today8', TODAY8_CSS);
  const m = modelOf(d, ctx.brand), { rows, named, W } = m, first = rows[0], rest = rows.slice(1), sheets = daySheets(ctx, d, o);
  const done = [...o.TICKED.map(t => ({ text: t.text, sub: t.at })), ...(d.bell.done || []).map(r => ({ text: [].concat(r.text || '').map(p => (p && p.b) || p).join(''), sub: [r.brand, r.by].filter(Boolean).join(', ') }))];
  const again = async b => { if (b) b.setAttribute('aria-busy', 'true'); forgetWaiting(); await refreshCount().catch(() => {}); };

  /* ---------- writes ---------- */
  const save = async (b, writes, { said, tick } = {}) => {
    if (b) { const row = b.closest('.rw'); HELD = document.activeElement === b ? { k: b.dataset.k, i: row ? [...el.querySelectorAll('.t8-list .rw')].indexOf(row) : -1 } : null; b.disabled = true; }
    try {
      if (writes.length === 1) await bellWrite(writes[0].name, writes[0].body);
      else { const r = await bellWriteMany(writes); if (r.failed.length) throw new Error(r.failed[0].error); }
      if (tick) o.TICKED.unshift({ text: tick, at: 'just now' });
      toast7({ text: said || 'Done.' }); return true;
    } catch (e) { if (b) b.disabled = false; toast7({ text: 'Not saved: ' + errText(e), tone: 'bad' }); return false; }
  };

  /* ---------- the lists behind a line ---------- */
  const lineEl = (l, close) => {
    const li = h('li', null, h('div', { class: 't' }, h('b', null, l.text), l.sub ? h('small', null, l.late ? h('em', null, 'Late. ') : null, l.sub) : null, l.say ? h('p', null, l.say) : null));
    const acts = [l.href ? linkBtn(l.label, l.href, { out: l.out }) : null];
    if (l.done && d.writes) { const b = btn('Done', { kind: 'quiet', aria: 'Done: ' + l.text, onClick: async () => { if (await save(b, [l.done], { said: l.done.said, tick: l.text })) { li.remove(); if (!close.ul.children.length) close.s.close(); } } }); acts.push(b); }
    if (l.hand && sheets.writes && sheets.tasks) acts.push(btn('Make it a task', { kind: 'quiet', aria: 'Make it a task: ' + l.text, onClick: () => sheets.add(l.hand) }));
    if (acts.some(Boolean)) li.append(h('div', { class: 'a' }, acts)); return li;
  };
  const listSheet = (title, groups, note) => {
    const at = {}, body = h('div', { class: 't8-sheet' }, note ? h('p', { class: 'note' }, note) : null,
      groups.map(g => { const ul = h('ul', null); at.ul = ul; ul.append(...g.lines.map(l => lineEl(l, at))); return h('section', null, g.title ? h('h3', null, g.title, h('span', null, String(g.n || g.lines.length))) : null, g.why ? h('p', { class: 'note' }, g.why) : null, ul); }));
    at.s = sheet7({ title, body });
  };
  const personSheet = p => listSheet(p.name, [{ lines: p.lines().map(l => (p.who === D.STRATEGISTS ? { ...l, hand: { text: (l.task || l.text).slice(0, 200), act: l.act, owner: W.strategists[0] || undefined } } : l)) }],
    p.who === D.STRATEGISTS ? APP_NAME + ' has told nobody about these. Make one a task and it lands on that person’s list.' : p.who ? null : 'Open a card and put a name on it.');
  const asideSheet = () => listSheet('Set aside', m.aside.map(x => ({ title: x.title, why: x.why, n: x.pieces.length, lines: D.asideLines(x, W) })), 'Nothing was ticked off or deleted. All of it is still on the old list.');

  /* ---------- buttons ---------- */
  const mainBtn = (r, lead) => {
    const b = r.btn, kind = lead ? 'yes' : '', said = b.label + ': ' + r.title, k = (lead ? 'first' : r.key);
    if (b.write && !d.writes) return null;
    const node = b.sheet ? btn(b.label, { kind, aria: said, onClick: () => listSheet(b.sheet, [{ lines: r.lines }]) })
      : b.write ? btn(b.label, { kind, icon: b.icon, aria: said, onClick: () => save(node, [b.write], { said: 'Done. It moved to Done today.', tick: b.tick }) })
      : b.href ? linkBtn(b.label, b.href, { kind, out: b.out }) : null;
    if (node) { node.setAttribute('aria-label', said); node.dataset.k = k; } return node;
  };
  const sideBtn = (r, lead) => {
    const s = r.second; if (!s || !d.writes) return null;
    if (s.item) return sheets.writes && sheets.tasks ? btn(s.label, { kind: 'quiet', aria: s.aria, onClick: () => sheets.edit(s.item) }) : null;
    const b = btn(s.label, { kind: 'quiet', aria: s.aria, onClick: () => save(b, s.writes, { said: s.said, tick: s.tick }) }); return b;
  };
  const link = (label, onClick, k) => h('button', { type: 'button', class: 't8-link', 'data-k': k, onclick: onClick }, label);

  /* ---------- 1. the answer ---------- */
  const H = D.headline(rows, { missing: m.missing, blind: m.blind, brand: ctx.brand ? ctx.brand.name : '' }), sub = D.subline(rows, m.S, m), pile = D.pileOf(m.S), withOthers = m.people.reduce((t, p) => t + p.n, 0);
  /* everything on the list, one mark a line, by where it went: the bright ones are the owner's. Not drawn when a list is missing */
  const picture = m.missing.length || pile.parts.length < 2 ? null : h('div', { class: 't8-pile' },
    h('div', { class: 'marks' + (pile.parts.reduce((t, p) => t + p.marks, 0) <= 30 ? ' one' : ''), role: 'img', 'aria-label': 'Everything on the list: ' + pile.parts.map(p => `${p.n} ${p.label}`).join(', ') + '.' }, pile.parts.flatMap(p => Array.from({ length: p.marks }, () => h('i', { class: 'k-' + p.id })))),
    h('ul', { class: 'l7-key', 'aria-hidden': 'true' }, pile.parts.map(p => h('li', null, h('i', { class: 'k-' + p.id }), h('b', null, String(p.n)), ' ' + p.label))));
  /* nothing to do: the answer says why in one line, and there is no first card */
  const calm = first ? '' : m.blind ? 'Nothing is lost. Try again in a minute, or open the old list.' : m.missing.length ? '' : named.length ? 'Every list was read. What is left has your name on it, but someone else could do it.' : withOthers ? 'Every list was read. What is left is with other people.' : 'Every list was read, and nobody is waiting on you.';
  const hero = h('section', { class: 'h8-hero' + (H.state === 'blind' ? ' tone-bad' : ''), 'aria-labelledby': 't8h' },
    h('p', { class: 'eye' }, dayShort(d.today)),
    h('h2', { id: 't8h', role: 'status', tabindex: '-1' }, H.h[0].t, H.h.length > 1 ? h('span', { class: 'then' }, H.h.slice(1).map(p => (p.on ? h('em', { class: p.on + ' l7-num' }, unitize(p.t)) : p.t))) : null),
    calm || (sub && !m.missing.length) ? h('p', { class: 'sub' + (calm ? ' calm' : '') }, calm || sub) : null,
    m.missing.length ? h('div', { class: 'miss', role: 'alert' }, h('p', null, D.missingText(m.missing)), btn('Try again', { icon: 'refresh', onClick: e => again(e.currentTarget) })) : null,
    m.elsewhere ? h('p', { class: 'out' }, h('a', { href: '#/agency/all/tasks/index' }, `${m.elsewhere} more on your other brands`)) : null,
    picture);

  /* ---------- 2. the first thing ---------- */
  const what = r => [r.brand, r.on].filter(Boolean).join(', ');
  const doCard = (() => {
    const shell = (title, ...kids) => h('section', { class: 'l7-card h8-card h8-do', 'aria-labelledby': 't8d' }, h('div', { class: 'l7-card-h' }, h('h2', { id: 't8d', tabindex: '-1' }, title)), ...kids);
    if (!first) return null;
    const L = D.leadOf(first, W.today), B = first.money && first.money.basis;
    /* the number stands in a tile, with the one bar that explains it */
    const lead = h('div', { class: 'l7-tile' + (L.late ? ' late' : L.soft ? ' soft' : '') }, L.lead ? h('div', { class: 'l7-lbl' }, L.lead) : null, h('b', { class: 'l7-num' }, unitize(L.big)), L.small ? h('small', null, L.small) : null,
      B ? [h('span', { class: 'l7-track split', 'aria-hidden': 'true' }, h('i', { style: `width:${(B.goal / B.spent * 100).toFixed(1)}%` })), h('div', { class: 't8-ends' }, h('span', null, B.fmt(B.goal) + ' at goal'), h('span', null, B.fmt(B.spent) + ' spent'))] : null);
    return shell(rest.length ? 'Do this first' : 'Do this', lead, h('h3', { title: first.title }, first.title), what(first) ? h('p', { class: 'on' }, what(first)) : null,
      first.why ? h('p', { class: 'why' }, first.why) : null, first.then || first.ai ? h('p', { class: 'then' }, [first.ai ? `${APP_NAME}’s AI suggested this, so check the numbers.` : '', first.then].filter(Boolean).join(' ')) : null, h('div', { class: 'two' }, mainBtn(first, true), sideBtn(first, true)));
  })();

  /* ---------- 3. the rest, in order ---------- */
  const cnt = (n, more) => h('span', { class: 'l7-win l7-cnt' }, n + (n === 1 ? ' thing' : ' things'), more);   // a count is words at the right end
  const LONGEST = D.longestWait([...rows, ...named], W.today);
  const rowEl = (r, group) => { const L = D.leadOf(r, W.today), b = D.barOf(r, group, W.today, LONGEST), pct = x => `width:${Math.max(3, x * 100).toFixed(1)}%`;
    return h('li', { class: 'rw' }, h('div', { class: 'lead' + (L.late ? ' late' : L.soft ? ' soft' : '') }, h('b', null, L.lead ? h('span', null, L.lead + ' ') : null, L.big), L.small ? h('small', null, L.small) : null,
        b ? h('span', { class: 'l7-track' + (b.split ? ' split' : ''), 'aria-hidden': 'true' }, h('i', { class: L.late && !b.split ? 'bad' : null, style: pct(b.split || b.part) })) : null),
      h('div', { class: 't' }, h('h4', { title: r.title }, r.title), what(r) ? h('p', { class: 'on' }, what(r)) : null, r.why ? h('p', { title: r.why }, r.why) : null), h('div', { class: 'a' }, mainBtn(r), sideBtn(r))); };
  const groupEl = (g, from, pre = '') => {
    const list = from.filter(g.is), id = pre + g.id; if (!list.length) return null;
    const max = small() ? PHONE : SHOWN, all = WIDE.has(id) || list.length <= max + 1, ul = h('ul', null, (all ? list : list.slice(0, max)).map(r => rowEl(r, list))), note = g.note && g.note(list);
    const more = all ? null : link(`Show ${list.length - max} more`, () => { WIDE.add(id); const li = list.slice(max).map(r => rowEl(r, list)); more.remove(); ul.append(...li); li[0].querySelector('button, a')?.focus({ preventScroll: true }); }, 'more-' + id);
    return h('section', { class: 'grp', 'aria-label': g.title }, h('h3', null, g.title, cnt(list.length)), note ? h('p', { class: 'note' }, note) : null, ul, more);
  };
  const list = rest.length ? h('section', { class: 'l7-card h8-card t8-list', 'aria-labelledby': 't8l' }, h('div', { class: 'l7-card-h' }, h('h2', { id: 't8l' }, 'After that')), D.GROUPS.map(g => groupEl(g, rest))) : null;
  /* your name, but not only you: closed until asked for. Its lines are the same lines, with the same buttons */
  const hand = named.length ? (() => {
    const late = named.filter(r => r.late).length, open = WIDE.has('named'), box = h('div', { id: 't8h2', hidden: !open }), fill = () => box.append(...D.GROUPS.map(g => groupEl(g.id === 'wait' ? { ...g, title: 'Not late' } : g, named, 'hand-')).filter(Boolean)); if (open) fill();
    const word = named.length === 1 ? 'See it' : `See all ${named.length}`;
    const b = h('button', { type: 'button', class: 't8-link', 'data-k': 'named', 'aria-expanded': String(open), 'aria-controls': 't8h2', onclick: () => { const on = b.getAttribute('aria-expanded') !== 'true'; if (on) WIDE.add('named'); else WIDE.delete('named'); if (on && !box.children.length) fill(); box.hidden = !on; b.setAttribute('aria-expanded', String(on)); b.textContent = on ? 'Hide them' : word; } }, open ? 'Hide them' : word);
    return h('section', { class: 'l7-card h8-card t8-list t8-hand', 'aria-labelledby': 't8n' }, h('div', { class: 'l7-card-h' }, h('h2', { id: 't8n' }, 'Could hand off'), cnt(named.length, late ? [', ', h('em', null, `${late} late`)] : null)),
      h('p', null, `Your name is on ${named.length === 1 ? 'this' : 'these'}, but someone else could do ${named.length === 1 ? 'it' : 'them'}: ${D.namedText(m.S)}. Open a card to put another name on it.`), box, b);
  })() : null;

  /* ---------- 4. what the quiet part says ---------- */
  const line = (name, sub, n, onClick, k, cls = '') => h('li', { class: cls }, h('button', { type: 'button', 'data-k': k, 'aria-label': `${name}: ${n}. ${sub || ''} See the list`, onclick: onClick }, h('span', { class: 'who' }, h('b', null, name), sub ? h('small', null, sub) : null), h('span', { class: 'n' }, String(n)), ic('chevron-right')));
  const set = D.asideText(m.aside), badge = ctx.brand ? '' : D.badgeText(m.badge, rows.length);
  /* ---------- 5. your day, small, and everything else ---------- */
  const me = sheets.me, planned = me && me.state === 'plan', out = me && me.state === 'out', wrapped = me && me.wrap && me.wrap.at;
  const tools = [
    d.writes ? btn('Add a task', { icon: 'plus', onClick: () => (sheets.tasks ? sheets.add() : o.addTask(d, ctx.brand)) }) : null,
    d.writes && me && !(d.board || {}).weekend ? btn(planned ? 'Change my plan' : 'Plan my day', { onClick: () => sheets.plan('today') }) : null,
    d.writes && planned && !wrapped && (me.task_ids || []).length ? btn('Wrap up', { onClick: () => sheets.wrap() }) : null,
    d.writes && sheets.next ? btn('Plan ' + dayShort(sheets.nextDay).split(',')[0], { onClick: () => sheets.plan('next') }) : null,
    btn('Done today' + (done.length ? ': ' + done.length : ''), { onClick: () => listSheet('Done today', [{ lines: done.map(x => ({ text: x.text, sub: x.sub })) }], done.length ? null : 'Nothing ticked off yet.') }),
    d.writes && me && !out ? btn("I'm out today", { kind: 'quiet', onClick: o.askOut }) : null].filter(Boolean);
  /* no plan of the owner's on the board: the two buttons sit at the foot of this card, not alone in one of their own */
  const else_ = h('section', { class: 'l7-card h8-card t8-else', 'aria-labelledby': 't8e' }, h('div', { class: 'l7-card-h' }, h('h2', { id: 't8e' }, 'Everything else')),
    m.people.length || m.S.later.size || set ? h('ul', null, m.people.map(p => line(p.name + (p.sub ? ` (${p.sub})` : ''), p.what, p.n, () => personSheet(p), 'who-' + p.who, p.who ? '' : 'nobody')),
      m.S.later.size ? line('You, later', 'Not due yet, or no date', m.S.later.size, () => listSheet('Yours, later', [{ lines: [...m.S.later.values()].map(ps => D.lineOf(ps, W)) }]), 'later') : null,
      set ? line('Set aside', set.text, set.n, asideSheet, 'aside') : null) : h('p', null, m.blind ? 'Not read either.' : m.missing.length ? 'Nothing found with anyone else, in what did load.' : 'Nothing is waiting on anyone else.'),
    h('div', { class: 'set' }, h('p', null, badge || 'The list as it was before.'), h('a', { class: 't8-link', href: oldHref(), 'data-k': 'old' }, 'Old list')),
    me ? null : h('div', { class: 'set tools' }, tools));
  const day = !me ? null : h('section', { class: 'l7-card h8-card t8-day', 'aria-labelledby': 't8y' }, h('div', { class: 'l7-card-h' }, h('h2', { id: 't8y' }, 'Your day')),
    h('p', null, wrapped ? 'Wrapped up.' : planned ? `Planned: ${(me.items || []).length} on it.` : out ? 'The team sees you are out.' : 'Not planned yet.'), h('div', { class: 'tools' }, tools));

  /* ---------- on the page: the reader keeps their place when a write redraws it ---------- */
  ctx.setHead({ title: 'Tasks', sub: null, actions: [], more: () => backToOld() });
  const at = document.activeElement, had = (at && el.contains?.(at)) || (HELD && (!at || at === document.body)), k = HELD ? HELD.k : had ? at.dataset && at.dataset.k : null, spot = HELD ? HELD.i : -1; HELD = null;
  el.replaceChildren(h('div', { class: 'l7 h8 t8', 'data-today': 'new', 'data-ready': '' }, h('div', { class: 'h8-grid' + (first ? '' : ' clear') + (list || hand ? '' : ' short') }, h('div', { class: 'h8-slot a-hero' }, hero), doCard ? h('div', { class: 'h8-slot a-do' }, doCard) : null, list || hand ? h('div', { class: 'h8-slot a-list' }, list, hand) : null, h('div', { class: 'a-side' }, else_, day))));
  const lines = spot >= 0 ? el.querySelectorAll('.t8-list .rw') : [];
  if (had) ((k && el.querySelector(`[data-k="${CSS.escape(k)}"]`)) || lines[Math.min(spot, lines.length - 1)]?.querySelector('a, button') || el.querySelector('#t8d') || el.querySelector('#t8h'))?.focus({ preventScroll: true });
  if (d.writes) openWanted(sheets.edit);
}
