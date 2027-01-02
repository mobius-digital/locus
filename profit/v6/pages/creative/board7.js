/* Creative > Production in the new look (look.js isV7; production.js calls teamBoard7 only then, so the old look
   never runs a line of this). Cole, Dec 1: "Must feel like Asana / ClickUp: switch views (board, list, calendar),
   drag cards between columns, comments and @mentions on cards, a proper card detail panel, a good New card form."
     Board     the columns with counts. Drag a card to another column (drag7.js: it lifts and follows the pointer, a
               finger picks it up with a long press, the column shows where it lands), or Shift + Left / Right on a
               focused card, or "Move to" from its ⋯ (M). A move to a column somebody works in asks "Who's next?" first
               (whosnext.js). It shows at once, has Undo in its toast, and goes back if the server refuses it.
     Stuck     the page's question is "What is stuck, and who has it?" and its answer is worked out from the cards (waits.js).
               Its number shows exactly those cards; a phone, which has room for one column, lists them from every column
               together. Each card says what it waits for and since when, in one line.
     List      one group per column: picture, name, status, owner, due, brand.
     Calendar  a month by due date or by launch date; drag a card to another day to change its due date (Undo in the
               toast). Live cards stay put. Drag needs a mouse or pen; a touch screen uses Move to.
     New card  a pop-up form (name, brand, type, owner, due, brief): prod.create then prod.save.
     Mentions  a chip with the unread count: the comments that @mention me, every brand (mentions7.js); a row opens the
               card at that comment. ?view=mentions opens it from a link.
   The card opens in panel7.js. Pure parts: board7-model.js. Styles: board7-css.js (only added in the new look). */

import { h, swap, ic, addStyles, empty, toast, sheet, button, select, popover, confirm, svgNode } from '../../kit.js';
import { sourceLogo } from '../../icons.js';
import { settingNow, saveSetting, isSample } from '../../data.js';
import { whoName } from '../../session.js';
import { markAlertSeen } from './sample.js';
import { waitLine, boardLine, isStuck, stuckSay, fixSay, withClient } from './waits.js';
import { boardColumns, counts, shown, FILTERS, isLate, isStale, staleWhy, TYPES, SORTS, typeKey, typeInfo, typeCounts, columnOf, needsPlace } from './model.js';
import { send, why, mentionsFor, cardFor } from './reads.js';
import { query, setParam } from './sheet.js';
import { VIEWS, VIEW_KEY, viewFrom, statusOf, canDrop, moveWithRollback, listGroups, monthGrid, shiftMonth, monthLabel, dueChip,
  shortDay, canDragWith, keyStep, undoOf, readyDay, myTasks, nextUp, finishOf } from './board7-model.js';
import { openNewBrief, NEWBRIEF_CSS } from './newbrief7.js';
import { openPasteBriefs, PASTEBRIEFS_CSS } from './pastebriefs7.js';
import { priorityMark } from './review7.js';
import { CARD4_CSS } from './card4-css.js';
import { attachDrag } from './drag7.js';
import { openPanel, thumb, moveMenu, resultChip } from './panel7.js';
import { aiBadge } from './aipics7.js';
import { BOARD7_CSS } from './board7-css.js';
import { keepFocus, pageAsk, select7, filter7, seg, stateChip, chip as chip7, field } from '../../kit/v7.js';
import { monthCard7, monthGrid7, monthItem7, rowItem7, dayList7 } from '../plan/month7.js';
import { drawMentions, mentionCount } from './mentions7.js';
import { menuItem } from '../../topbar7.js';
import { whoNext, askBack, goesBack, asksNext, nextChoices, picker, movedWords, noOne, ASK, STEPS, WHOSNEXT_CSS } from './whosnext.js';

const MINE = 'production.mine';
const CAL_BY = 'production.calBy';
const SORT_KEY = 'production.sort';
/* where a card goes, asked at Ready, in each type's own words (2026-12-19) */
/* a card's kind: the platform's own logo, or a dot for work with no platform */
const PLAT = new Set(['meta', 'tiktok', 'google', 'amazon']);
const tyMark = id => { if (!PLAT.has(id)) return h('i', { class: 'b7-tyd', 'aria-hidden': 'true' }); const s = svgNode(sourceLogo(id, 16)); s.classList.add('b7-tym'); return s; };
const PLACE_HINT = { meta: 'Campaign and ad set', tiktok: 'TikTok campaign and ad group', google: 'Google campaign', amazon: 'Listing or ASIN', organic: 'Account and post', oneoff: 'Where it is used: an email, a page, a deck' };
/* the filters in the menu: In review and Ready are columns already */
const IN_MENU = ['stuck', 'late', 'stale', 'revisions'];
const placeMissing = c => !c.goes_to && !c.goes_adset && !c.goes_adset_id;
/* when a card is due or went live: a date is plain words, never a pill (a pill is a state, DESIGN 5e). Late is a state,
   so it is the red pill; today and tomorrow are bold ink */
const duePill = (chip, words = chip.text) => { const p = chip.tone === 'bad' ? stateChip('bad', words, { arrow: false }) : h('span', { class: 'b7-due' + (chip.tone === 'warn' ? ' now' : '') }, words); if (words !== chip.label && chip.label) p.title = chip.label; return p; };
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FORMAT_ICON = { Static: 'image', Video: 'video', UGC: 'users', Carousel: 'carousel' };
/** A person on a card: their first name in neutral ink (DESIGN 5g: a person is a name, never an initials avatar).
    full: the whole name (the List view has the room). A card somebody should be working on, with no name, says so the same
    way in every column (whosnext.js noOne). */
const unpicked = c => !c.assignee && STEPS.includes(c.board) && !c.needs_client;
const person = (c, { full = false } = {}) => (c.assignee
  ? h('span', { class: 'b7-person', title: c.assignee }, full ? c.assignee : String(c.assignee).trim().split(/\s+/)[0])
  : unpicked(c) ? noOne('No one picked', 'b7-person') : h('span', { class: 'b7-person none' }, 'Nobody'));

let OFF = () => {};   // stops the last board listening for a card link
/** teamBoard7(root, ctx, data, { reread, alive, keep }): reread() -> a fresh board answer; alive() false once the
    page has gone; keep(sheet) hands the open panel to production.js so leaving the page closes it. */
export function teamBoard7(root, ctx, data, { reread: readBoard, alive = () => true, keep = () => {}, canWrite: write = false } = {}) {
  addStyles('b7-css', BOARD7_CSS);
  addStyles('card4', CARD4_CSS);
  addStyles('newbrief7', NEWBRIEF_CSS);
  addStyles('pastebriefs7', PASTEBRIEFS_CSS);
  addStyles('whosnext', WHOSNEXT_CSS);
  const s = ctx.session, act = ctx.brand.id;
  /* a teammate's sign-in carries no name, only the email (2026-12-18: Ahsan's Mine and My tasks showed nothing) */
  const me = whoName(s.me);
  let board = data.board || {};
  const today = board.today || new Date().toISOString().slice(0, 10);
  const photos = data.photos || {};
  const asked = query().get('view');
  const st = { view: viewFrom(asked || settingNow(VIEW_KEY, 'board')), filter: null, type: null, sort: SORTS.some(x => x.id === settingNow(SORT_KEY, 'due')) ? settingNow(SORT_KEY, 'due') : 'due', mine: !!settingNow(MINE, false), month: today.slice(0, 7), calBy: settingNow(CAL_BY, 'due') === 'launch' ? 'launch' : 'due', drag: null };
  let panel = null, panelId = null;
  /* Mentions: the answer (null until read, or when it could not be), and whether the list is showing */
  const ment = { data: null, open: asked === 'mentions' };
  /* drag needs a mouse or pen: on a touch screen the cards are not draggable and Move to does the job */
  const fine = (() => { try { return matchMedia('(pointer: fine)').matches; } catch { return true; } })();
  const dragOK = write && canDragWith(fine);
  /* the board's drag works with every pointer (a finger by long press); the calendar keeps the mouse-only drag */
  let detach = () => {};

  const wrap = h('div', { class: 'b7' });
  /* the page's question with its answer under it, one row of controls, then the board. The type picker counts the same cards the columns hold. */
  const barEl = h('div', { class: 'b7-bar' }), viewEl = h('div', { class: 'b7-view' });
  const ansEl = h('p', { class: 'l7-ask-a b7-ans', role: 'status' });
  const placeEl = h('nav', { class: 'b7-place', 'aria-label': 'Creative' });
  wrap.append(h('div', { class: 'b7-head' }, h('div', null, pageAsk({ q: 'What is stuck, and who has it?' }), ansEl), placeEl), barEl, viewEl);
  swap(root, wrap);

  const brandName = ctx.brand.name || '';
  const narrow = () => { try { return matchMedia('(max-width: 767px)').matches; } catch { return false; } };
  /* the view on screen. A phone shows one column at a time, so the stuck cards of every column come as one list there,
     until Board is pressed (st.cols). The view somebody picked stays as it was */
  const viewNow = () => (st.view === 'board' && st.filter === 'stuck' && !st.cols && narrow() ? 'list' : st.view);
  const filterBy = (f, who = '') => { st.filter = f; st.who = who; st.cols = false; };
  /* one person's stuck cards (a name pressed in the sentence): the ones it counted for them; with none left, everybody's again */
  const ofWho = list => {
    const ids = st.filter === 'stuck' && st.who && stuckSay(cardsAll(), today, me).who[st.who];
    if (!ids) { st.who = ''; return list; }
    return list.filter(c => ids.includes(c.id));
  };
  /* act 'all' = the Agency board: every brand's cards, with a brand chip row (the address keeps it, ?brand=<act>) */
  const every = act === 'all';
  st.brand = every ? query().get('brand') || null : null;
  const team = () => board.team || [];
  const allCards = () => board.cards || [];
  const cardsAll = () => (every ? allCards().filter(c => !st.brand || c.act_id === st.brand) : allCards().filter(c => !c.act_id || c.act_id === act));
  /* the cards the chips count: every filter but the type, so "All" is the sum of the columns on screen */
  const cardsFiltered = () => ofWho(shown(cardsAll(), { filter: st.filter, mine: st.mine, me, today }));
  const cardsShown = () => ofWho(shown(cardsAll(), { filter: st.filter, mine: st.mine, me, today, type: st.type }));

  async function again() {
    try { const d = await readBoard(); if (!alive()) return; board = d.board || board; draw(); }
    catch (e) { toast('Could not read the board again: ' + why(e), { tone: 'bad' }); }
  }
  /* every move has Undo in its toast: the column it came from and the name it had, in one write (back = that write). undone:
     the open card reads itself again after an Undo, so it never shows the column and the name that were taken back */
  async function move(id, to, { back = null, undone = null } = {}) {
    const c0 = (board.cards || []).find(x => x.id === id);
    const stay = () => {
      const was = document.activeElement?.classList?.contains('b7-more');
      st.landing = null; draw();
      if (was) viewEl.querySelector('.b7-card[data-card="' + CSS.escape(id) + '"] .b7-more')?.focus({ preventScroll: true });   // Cancel: back on the button it came from
      return { ok: false, cancelled: true };
    };
    /* Ready carries a launch day AND a place (2026-12-11 the day, 2026-12-19 the place, Cole: "log in everything that
       is ready to get scheduled"): a card missing either asks first, the day prefilled with the next free one, and who is
       next on the same dialog. Every other hand off asks only who is next (whosnext.js). */
    let launch_on = null, goes_to = null, line = '', next = back ? back.next : undefined;
    const info = c0 && (board.next || {})[c0.act_id || act];
    if (!back && write && to === 'ready' && c0 && c0.board !== 'ready' && (!c0.launch_on || placeMissing(c0))) {
      const a = await askReady(c0, { day: c0.launch_on || readyDay(c0, board.cards || [], today), askDay: !c0.launch_on, askPlace: placeMissing(c0), go: 'Move to Ready',
        people: asksNext(c0, to, me) ? nextChoices(info, to, team(), { now: c0.assignee }) : null });
      if (!a) return stay();
      ({ launch_on, goes_to, next } = a);
    } else if (!back && write && goesBack(c0, to)) {
      /* back to be made again: the same question, with a line on what to change that can be skipped */
      const a = await askBack({ card: c0, to, info, team: team(), me });
      if (!a) return stay();
      ({ next, why: line } = a);
    } else if (!back && write) {
      next = await whoNext({ card: c0, to, info, team: team(), me });
      if (next === null) return stay();
    }
    const r = await moveWithRollback({ cards: board.cards || [], id, to, send, launch_on, goes_to, next, why: line, undo: !!back, redraw: () => alive() && draw() });
    /* a worker that did not keep the date with the move (it answers launch_on when it did): save it as the card's field */
    if (r.ok && launch_on && !(r.answer && r.answer.launch_on)) {
      try { await send('prod.field', { id, launch_on }); } catch (e) { toast('Moved, but the launch date did not save: ' + why(e), { tone: 'bad' }); }
    }
    if (r.ok) {
      const u = undoOf(id, r.from);
      if (!back) toast(movedWords(c0, to, next, me, r.answer), { tone: 'good', undo: u ? () => move(u.id, u.to, { back: { next: r.had }, undone }).then(x => x.ok) : null });
      again();
      if (back && undone) undone();
    } else { st.landing = null; toast(r.error, { tone: 'bad' }); if (r.status === 409) { again(); if (undone) undone(); } }   // somebody moved it: show where it is now
    return r;
  }
  /* The day and the place for a Ready card, and who is next when the move hands it on (people: the list, nobody filled
     in): a small dialog, the day prefilled with the next free one. Its button stays off until all of it is there, and says
     beside itself the one thing that is missing; Cancel (or Escape) = nothing changes.
     -> { launch_on, goes_to, next } (null or undefined for what was not asked) or null. */
  async function askReady(c, { day, askDay = true, askPlace = true, go = 'Save', people = null } = {}) {
    const t = typeKey(c), num = '#' + (c.num || '');
    let check = () => {};
    const again = () => check();
    /* the month opens over the dialog on a desktop, and inside it on a phone (kit field) */
    const dayIn = askDay ? field({ label: 'Launch day', type: 'date', value: day && day >= today ? day : today, min: today, today, future: true, inline: innerWidth < 768, onInput: again }) : null;
    const placeIn = askPlace ? field({ label: 'Where it goes', value: c.goes_to || '', placeholder: PLACE_HINT[t] || PLACE_HINT.meta, onInput: again }) : null;
    if (placeIn) placeIn.input.setAttribute('maxlength', '160');
    const who = people && picker(people, { onChange: again });
    const place = () => placeIn.value().trim();
    const lacks = () => (dayIn && !(dayIn.value() >= today) ? 'Pick a day from today on.' : placeIn && !place() ? 'Say where it goes.' : who && who.value() === undefined ? "Pick who's next, or No one yet." : '');
    const value = () => (lacks() ? undefined : { launch_on: dayIn ? dayIn.value() : null, goes_to: placeIn ? place() : null, next: who ? who.value() : undefined });
    const a = await confirm({ title: askDay && askPlace ? 'When and where does ' + num + ' go?' : askDay ? 'When does ' + num + ' go?' : 'Where does ' + num + ' go?',
      text: 'Every Ready card has a day and a place, so nothing waits without a plan. ' + typeInfo(c).label + ', ' + (c.title || '') + '.', yes: go, cls: 'wn-host', value, lacks,
      body: (done, look) => {
        check = look;
        const el = h('div', { class: 'b7-ask l7' }, dayIn && dayIn.el, placeIn && placeIn.el, who ? h('div', { class: 'l7-field' }, h('b', { class: 'b7-askl' }, ASK), who.el) : null);
        if (placeIn) placeIn.input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); el.closest('.confirm').querySelector('.confirm-a button:last-child').click(); } });
        return el;
      } });
    return a || null;
  }
  /* "Give it a day" / "Add the place" on a Ready card: the same dialog, saved as the card's fields */
  async function plan(c) {
    const a = await askReady(c, { day: c.launch_on || readyDay(c, board.cards || [], today), askDay: true, askPlace: true, go: 'Save' });
    if (!a) return;
    const was = { launch_on: c.launch_on, goes_to: c.goes_to, needs_place: c.needs_place };
    c.launch_on = a.launch_on; c.goes_to = a.goes_to; c.needs_place = false; draw();
    try {
      await send('prod.field', { id: c.id, launch_on: a.launch_on });
      await send('prod.field', { id: c.id, goes_to: a.goes_to });
      toast('#' + c.num + ' goes ' + shortDay(a.launch_on) + ', ' + a.goes_to + '.', { tone: 'good' });
      again();
    } catch (e) { Object.assign(c, was); if (alive()) draw(); toast(why(e), { tone: 'bad' }); }
  }
  /* at: a comment to scroll to and mark (a mention). A card of another brand (a mention) opens with its own brand. */
  function open(c, { at = null } = {}) {
    if (panel) { try { panel.close(true); } catch {} panel = null; }
    panelId = c.id;
    const other = c.act_id && c.act_id !== act;
    /* the sample world: opening a card clears its alerts in the bell (for real the server answers the notice) */
    if (isSample()) { markAlertSeen(c.id); import('../../bell.js').then(b => b.refreshCount()).catch(() => {}); }
    panel = openPanel(ctx, c, { act: other ? c.act_id : act, today, team: team(), photos, canWrite: write, brandName: other ? c.brand || '' : brandName, onChange: again, onMove: move, at,
      onGone: cid => { board.cards = (board.cards || []).filter(x => x.id !== cid); if (alive()) draw(); } });
    keep(panel);
  }
  async function readMentions() {
    const m = await mentionsFor();
    if (!alive()) return;
    ment.data = m;
    if (ment.open) { draw(); seen(); } else drawBar();
  }
  /* opening the list marks everything read on the server; the rows keep their marks until the next read */
  function seen() {
    if (!ment.data || !(ment.data.unread > 0)) return;
    ment.data.unread = 0;
    send('prod.mentionsseen', {}).catch(() => {});
    drawBar();
  }

  /* a brand's page has its Files and What works as tabs already; the every-brand board links them once a brand is picked */
  function drawPlace() {
    const b = every && st.brand && (s.brands || []).find(x => x.id === st.brand);
    /* a brand's own board links the board of every brand, at the end of the line that answers the page */
    if (!every) return swap(placeEl, h('a', { class: 'l7-btn b7-every', href: '#/agency/all/production/index?brand=' + encodeURIComponent(act) }, 'Every brand'));
    if (!b) { placeEl.hidden = true; return; }
    placeEl.hidden = false;
    const href = path => '#/brand/' + encodeURIComponent(b.slug || b.id) + '/' + path;
    swap(placeEl, h('span', { class: 'b7-quiet' }, b.name + ':'), h('a', { class: 'l7-btn', href: href('files/index') }, 'Files'), h('a', { class: 'l7-btn', href: href('creative/what-works') }, 'What works'));
  }

  /* ---------- the bar, one row: the views, the three dropdowns, the two ways to add a card ---------- */
  function drawBar() {
    drawPlace();
    const cards = cardsAll(), n = counts(cards, today);
    drawAnswer(cards);
    /* Mentions is a place like the others: it opens the list of comments about you, and carries what is unread */
    const views = seg({ label: 'View', fill: true, value: ment.open ? 'mentions' : viewNow(),
      items: VIEWS.map(v => ({ id: v.id, label: v.label, short: v.short, aria: v.label })).concat((k => ({ id: 'mentions', label: 'Mentions', count: k, aria: 'Mentions' + (k ? ', ' + k + ' new' : '') }))(mentionCount(ment.data))),
      onChange: id => {
        if (id === 'mentions') { if (ment.open) return; ment.open = true; draw(); return seen(); }
        if (viewNow() === id && !ment.open) return;
        st.cols = id === 'board'; st.view = id; ment.open = false; saveSetting(VIEW_KEY, id === 'board' ? null : id); draw();
        const col = st.cols && st.filter === 'stuck' && narrow() && boardColumns(cardsShown(), st.sort).find(k => k.cards.length);   // a phone opens on the first column that has one
        if (col) goCol(col.id); } });
    /* three dropdowns, one shape: the type, the filters (late and old cards, the ones sent back, and yours) and the sort */
    const tc = typeCounts(cardsFiltered()), cardsOf = k => k + (k === 1 ? ' card' : ' cards');
    const typeSel = select7({ value: st.type || 'all', label: 'Content type', options: [{ value: 'all', label: 'All types', note: cardsOf(tc.all) }].concat(TYPES.map(t => ({ value: t.id, label: t.label, note: cardsOf(tc[t.id]) }))),
      onChange: v => { st.type = v === 'all' ? null : v; draw(); } }).el;
    const filter = filter7({ label: 'Filter',
      items: FILTERS.filter(f => IN_MENU.includes(f.id) && (!f.hideZero || n[f.id] || st.filter === f.id)).map(f => ({ id: f.id, label: f.label, count: n[f.id], on: st.filter === f.id })).concat({ id: 'mine', label: 'Mine', on: st.mine }),
      onPick: id => { if (id === 'mine') { st.mine = !st.mine; saveSetting(MINE, st.mine || null); } else filterBy(st.filter === id ? null : id); draw(); } });
    const sortSel = select7({ value: st.sort, label: 'Sort the cards', options: SORTS.map(x => ({ value: x.id, label: 'Sort: ' + x.label.toLowerCase(), note: x.id === 'due' ? 'Ready by launch day' : '' })),
      onChange: v => { st.sort = v; saveSetting(SORT_KEY, v === 'due' ? null : v); draw(); } }).el;
    /* the brand is picked with the page's own brand picker; a board opened on one brand (?brand=) shows it as a chip to clear */
    let brandSel = null;
    if (every && st.brand) {
      const nm = ((s.brands || []).find(x => x.id === st.brand) || {}).name || (allCards().find(c => c.act_id === st.brand) || {}).brand || 'One brand';
      brandSel = chip7(nm, { on: true, icon: 'close', aria: 'Showing ' + nm + ' only. Show every brand', onClick: () => { st.brand = null; setParam('brand', null); draw(); } });
    }
    const back = keepFocus(barEl);
    let add = null;
    let paste = null;
    if (write) {
      add = h('button', { type: 'button', class: 'l7-btn yes' }, ic('plus'), h('span', null, 'New card')); add.addEventListener('click', () => newCard());
      /* Paste briefs (2026-12-24): a whole brief doc in, one card per concept and person out */
      paste = h('button', { type: 'button', class: 'l7-btn b7-paste' }, ic('copy'), h('span', null, 'Paste briefs')); paste.addEventListener('click', () => pasteBriefs());
    }
    /* A phone has two rows of controls: the views, then one row with the column on screen, one Filter that holds the
       type, the filters and the sort, and New card. Paste briefs is in the bar's ⋯ there. Which set shows is the style
       sheet's call, so a turned phone needs no redraw. */
    const one = (head, rows) => [{ head }, ...rows];
    const all = filter7({ label: 'Filter', brief: true, items: [
      ...one('Show', [...FILTERS.filter(f => IN_MENU.includes(f.id) && (!f.hideZero || n[f.id] || st.filter === f.id)).map(f => ({ id: 'f:' + f.id, label: f.label, count: n[f.id], on: st.filter === f.id })), { id: 'f:mine', label: 'Mine', on: st.mine }]),
      ...one('Type', [{ id: 't:', label: 'All types', count: tc.all, on: !st.type, rest: true, one: true }, ...TYPES.map(t => ({ id: 't:' + t.id, label: t.label, count: tc[t.id], on: st.type === t.id, one: true }))]),
      ...one('Sort by', SORTS.map(x => ({ id: 's:' + x.id, label: x.label, on: st.sort === x.id, rest: true, one: true })))],
      onPick: id => { const k = id[0], v = id.slice(2);
        if (k === 't') st.type = v || null; else if (k === 's') { st.sort = v; saveSetting(SORT_KEY, v === 'due' ? null : v); }
        else if (v === 'mine') { st.mine = !st.mine; saveSetting(MINE, st.mine || null); } else filterBy(st.filter === v ? null : v);
        draw(); } });
    all.classList.add('b7-all');
    const cols = !ment.open && viewNow() === 'board' ? boardColumns(cardsShown(), st.sort) : null;
    if (cols && !cols.some(k => k.id === st.col)) st.col = cols[0].id;
    st.stage = cols ? select7({ value: st.col, label: 'Column', options: cols.map(k => ({ value: k.id, label: k.label + ' ' + k.cards.length })), onChange: goCol }) : null;
    if (st.stage) st.stage.el.classList.add('b7-stage');
    if (add && cols && (st.filter || st.mine || st.type)) { add.classList.add('b7-mini'); add.setAttribute('aria-label', 'New card'); }   // a phone: the column and what the filter says need the room
    if (write && ctx.setHead) ctx.setHead({ more: anchor => (matchMedia('(max-width: 767px)').matches ? menuItem('Paste briefs', 'One doc in, many cards out', { onPick: () => { anchor.click(); pasteBriefs(); } }) : null) });
    views.classList.add('b7-views');
    swap(barEl, views, h('div', { class: 'b7-picks' }, st.stage && st.stage.el, all, typeSel, filter, sortSel, brandSel), h('span', { class: 'b7-end' }, paste, add));
    back();
  }

  /** The answer under the question, worked out from the cards (waits.js): how many are stuck, what they wait for and who has
      them. The number opens those cards, a name that person's; once they are all you see, the way back to every card stands at
      its end. */
  function drawAnswer(cards) {
    const say = stuckSay(cards, today, me), on = st.filter === 'stuck';
    /* k: which one it is, so the keyboard stays on the one that was pressed */
    const go = (text, label, fn, k = '', o = {}) => { const x = h('button', { type: 'button', class: 'b7-ansb', 'aria-label': label, ...o, dataset: { k } }, text);
      x.addEventListener('click', () => { fn(); const n = [...ansEl.querySelectorAll('.b7-ansb')].find(y => y.dataset.k === k) || ansEl.querySelector('.b7-ansb'); if (n) n.focus({ preventScroll: true }); }); return x; };
    const cardsOf = n => (n === 1 ? 'the stuck card' : 'the ' + n + ' stuck cards');
    const b = every && st.brand && (s.brands || []).find(x => x.id === st.brand);
    /* the title already says whose board it is; the answer names a brand only when the board is narrowed to one */
    swap(ansEl, b ? h('span', { class: 'b7-who' }, b.name + '. ') : null,
      say.n && (!on || st.who) ? go(say.head, say.head + ': show ' + (say.n === 1 ? 'it' : 'them'), () => showStuck(), 'all') : say.head,
      say.parts.map((p, i) => (p.key ? go(p.text, p.text + ': show ' + cardsOf(say.who[p.key].length), () => showStuck(st.who === p.key ? '' : p.key), 'p' + i, { class: 'b7-ansb b7-ansn', 'aria-pressed': String(on && st.who === p.key) })
        : p.text.replace(/(\d+) (waits?|is|are|has|have|days?)\b/g, '$1\u00a0$2').replace(/ (\d+)(?=[,.]| and )/g, '\u00a0$1'))),   // a number never stands alone at the end of a line
      on ? [' ', go('Show every card', 'Show every card', () => { filterBy(null); draw(); })] : null);
  }
  /* exactly the cards the sentence counted, all of them or one person's: no type, not only mine, on a view that holds them */
  function showStuck(who = '') {
    filterBy('stuck', who); st.type = null; st.mine = false; ment.open = false;
    if (st.view === 'mine') st.view = 'board';
    draw();
  }

  /* ---------- Board ---------- */
  /* the card's picture, across the top of the card: the newest image or a video's poster (the worker sends a 600-wide
     copy) or a drawn ad. A card with no file has no picture at all (no stand-in tile). */
  function face(c, big = true) {
    const video = c.format === 'Video' || c.format === 'UGC' || !!c.thumb_video;
    if (c.thumb || (c.art && c.art.kind === 'ad')) return h('div', { class: 'b7-hero' }, thumb({ src: c.thumb, art: c.thumb ? null : c.art, video, big }));
    return null;
  }
  function cardEl(c) {
    const chip = dueChip(c, today), t = typeInfo(c), fin = write ? finishOf(c) : null;
    const more = h('button', { type: 'button', class: 'b7-icon b7-more', 'aria-label': 'Move card ' + c.num, 'aria-haspopup': 'menu', 'aria-expanded': 'false' }, ic('more'));
    let doBtn = null;
    const plan2 = (c.board === 'ready' || c.board === 'scheduled') && (!c.launch_on || needsPlace(c));
    if (fin && !(plan2 && fin.kind === 'day')) {
      doBtn = h('button', { type: 'button', class: 'l7-btn sm b7-do' }, fin.kind === 'day' ? ic('calendar') : ic('check'), h('span', null, fin.label));
      doBtn.addEventListener('click', e => { e.stopPropagation(); if (fin.kind === 'day') plan(c); else move(c.id, fin.to); });
    }
    const sub = every && !st.brand && c.brand ? c.brand : c.format || '';
    /* a Ready card still missing its day or its place: two buttons, one line each, each opens the same day and place sheet */
    let slots = null;
    if (plan2) {
      const slot = (label, val) => h(write ? 'button' : 'span', { type: write ? 'button' : null, class: 'l7-btn sm b7-slot' + (val ? ' set' : ''), title: val || null }, ic(val ? 'check' : label === 'Day' ? 'calendar' : 'arrow'), h('span', null, val || label));
      const dayS = slot('Day', c.launch_on ? shortDay(c.launch_on) : ''), placeS = slot('Place', needsPlace(c) ? '' : (c.goes_to || 'Set'));
      dayS.lastChild.textContent = c.launch_on ? shortDay(c.launch_on) : 'Pick a day';
      placeS.lastChild.textContent = needsPlace(c) ? 'Pick a place' : (c.goes_to || 'Set');
      if (write) [dayS, placeS].forEach(b => b.addEventListener('click', e => { e.stopPropagation(); plan(c); }));
      slots = h('div', { class: 'b7-slots', role: write ? 'group' : null, 'aria-label': 'Still needs ' + [!c.launch_on && 'a day', needsPlace(c) && 'a place'].filter(Boolean).join(' and ') }, dayS, placeS);
    }
    const pic = face(c), wait = waitLine(c, today), stuck = !!wait && isStuck(c, today);
    /* the line says these in words, so the card does not say them twice */
    const theirs = c.needs_client && c.board !== 'live' && c.board !== 'delivered' && !(c.at_step && c.at_step.step === 'client'), revs = c.revisions && !(c.at_step && c.at_step.step === 'fix') && !/to fix/.test(boardLine(c, today));
    const el = h('div', { class: 'b7-card' + (pic ? ' pic' : '') + (c._moving ? ' moving' : '') + (st.landing === c.id ? ' landing' : ''), tabindex: '0', role: 'button', dataset: { card: c.id },
      'aria-label': `Card ${c.num}, ${t.label}, ${c.title}${every && c.brand ? ', ' + c.brand : ''}, ${statusOf(c).label}${c.assignee ? ', ' + c.assignee : unpicked(c) ? ', no one picked' : ''}${wait ? ', ' + wait + (stuck ? ', stuck' : '') : ''}${chip ? ', ' + (chip.label || chip.text) : ''}${c.goes_to ? ', goes to ' + c.goes_to : ''}${c.priority ? ', ' + c.priority + ' priority' : ''}${c.outcome ? ', result ' + c.outcome : ''}`,
      'aria-keyshortcuts': write ? 'M Shift+ArrowLeft Shift+ArrowRight' : null },
      pic,
      h('div', { class: 'b7-ctop' },
        h('div', { class: 'b7-cid' },
          h('span', { class: 'b7-tyl ty-' + t.id }, tyMark(t.id), h('b', null, t.short), h('span', { class: 'num' }, '#' + c.num)),
          sub ? h('span', { class: 'b7-bn', title: sub }, sub) : null,
          h('span', { class: 'b7-cnum', 'aria-hidden': 'true' }, '#' + c.num))),
      h('div', { class: 'b7-title' }, c.title || 'Untitled card'),
      wait ? h('p', { class: 'b7-wait' + (stuck ? ' stuck' : '') }, boardLine(c, today)) : null,   // one row; the whole sentence is on the card itself
      c.outcome || (c.learning && c.board === 'live') ? h('div', { class: 'b7-c4res' }, c.outcome ? resultChip(c.outcome) : null) : null,
      c.learning && (c.board === 'live' || c.board === 'off') ? h('p', { class: 'b7-c4learn' }, c.learning) : null,
      theirs ? h('span', { class: 'b7-flag quiet' }, ic('clock'), withClient(c.client_sent_at, today)) : null,
      isStale(c, today) ? h('span', { class: 'b7-flag', title: staleWhy(c, today) }, ic('clock'), 'Old card, close it?') : null,
      (c.board === 'ready' || c.board === 'scheduled') && c.goes_to && !plan2 ? h('span', { class: 'b7-goes', title: c.goes_to }, ic('arrow'), c.goes_to) : null,
      slots,
      h('div', { class: 'b7-meta' },
        chip && !(plan2 && (!c.launch_on || (chip.tone === 'quiet' && chip.text === shortDay(c.launch_on)))) ? duePill(chip) : null,  /* the day button above already says the day: once per card, unless it is late or today */
        c.ai && c.ai.n ? h('span', { class: 'b7-notes', title: aiBadge(c.ai) }, ic('image'), aiBadge(c.ai)) : null,
        revs ? h('span', { class: 'b7-notes b7-rev' }, ic('refresh'), fixSay(c)) : null,
        c.open_notes && !(c.revisions && c.fix_notes) ? h('span', { class: 'b7-notes', title: c.open_notes + ' open notes', 'aria-label': c.open_notes + ' open notes' }, ic('edit'), c.open_notes + (c.open_notes === 1 ? ' note' : ' notes')) : null,
        c.priority ? h('span', { class: 'b7-notes', title: c.priority + ' priority', 'aria-label': c.priority + ' priority' }, priorityMark(c.priority), h('span', null, c.priority + ' priority')) : null,
        h('span', { class: 'sp' }), person(c)),
      doBtn,
      write ? more : null);
    el.addEventListener('click', e => { if (e.target.closest('.b7-more')) return; open(c); });
    el.addEventListener('keydown', e => {
      if (e.target !== el) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(c); }
      else if (write && (e.key === 'm' || e.key === 'M' || e.key === '.')) { e.preventDefault(); menuFor(el, c); }
      else if (write && e.shiftKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        /* the keyboard move: no animation (it is a keyboard action), focus stays on the card in its new column */
        e.preventDefault();
        const to = keyStep(c, e.key);
        if (!to) { toast(c.board === 'live' || c.board === 'scheduled' ? statusOf(c).label + ' follows Meta by itself.' : e.key === 'ArrowRight' ? 'That is the last column you move it to by hand.' : 'Brief is the first column.'); return; }
        st.refocus = c.id;
        move(c.id, to);
      }
    });
    more.addEventListener('click', e => { e.stopPropagation(); menuFor(more, c); });
    return el;
  }
  function menuFor(anchor, c) {
    moveMenu(anchor, c, to => move(c.id, to), { extra: [{ label: 'Open card', onPick: () => open(c) }] });
  }
  /* bring a column into view: a phone scrolls the board sideways to it, a desktop brings it into view and lights it */
  function goCol(id) {
    const board = viewEl.querySelector('.b7-board'); const x = board && board.querySelector('.b7-col[data-col="' + id + '"]');
    if (!x) { if (st.view !== 'board') { st.view = 'board'; draw(); requestAnimationFrame(() => goCol(id)); } return; }
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (board.scrollWidth > board.clientWidth + 2) board.scrollTo({ left: x.offsetLeft - board.offsetLeft, behavior: calm ? 'auto' : 'smooth' });
    else x.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  }
  function subOf(col) {
    if (col.id !== 'ready' || !col.cards.length) return h('p', { class: 'b7-col-s' }, col.sub);
    const k = col.cards.filter(c => !c.launch_on || needsPlace(c)).length;
    return k ? h('p', { class: 'b7-col-s' }, k + ' of ' + col.cards.length + (k === 1 ? ' needs' : ' need') + ' a day or a place') : h('p', { class: 'b7-col-s' }, 'Each has a day and a place');
  }
  function columnEl(col) {
    const list = h('div', { class: 'b7-cards' }, col.cards.length ? col.cards.map(cardEl) : h('div', { class: 'b7-none' }, st.filter === 'stuck' ? 'Nothing stuck here' : col.id === 'live' ? 'No ads live' : col.id === 'delivered' ? 'Nothing delivered in 14 days' : write ? 'Drag a card here' : 'Nothing here'));
    const add = write && col.id === 'brief' ? h('button', { type: 'button', class: 'b7-icon b7-add', 'aria-label': 'New card in Brief' }, ic('plus')) : null;
    if (add) add.addEventListener('click', () => newCard());
    const el = h('section', { class: 'b7-col', 'aria-label': `${col.label}, ${col.cards.length} cards`, dataset: { col: col.id } },
      h('div', { class: 'b7-col-h' }, h('div', { class: 'b7-col-t' }, h('h3', null, col.label), h('span', { class: 'n' }, String(col.cards.length)), add), subOf(col)), list);
    return el;
  }
  function drawBoard(list) {
    /* never under a held card: a redraw (an answer, a reread) waits until the drag is over and the card has landed,
       then draws the newest state (review of PR 559: a second card picked up right after a drop flew home) */
    if (detach.active && detach.active()) { st.redraw = true; return; }
    const old = viewEl.querySelector('.b7-board');
    const keepX = old ? old.scrollLeft : 0;
    const keepY = old ? Object.fromEntries([...old.querySelectorAll('.b7-col')].map(x => [x.dataset.col, x.querySelector('.b7-cards').scrollTop])) : {};
    /* a redraw keeps the focused card focused (a keyboard move redraws twice: at once, then on the answer) */
    const had = document.activeElement && viewEl.contains(document.activeElement) && document.activeElement.dataset ? document.activeElement.dataset.card : null;
    const cols = boardColumns(list, st.sort);
    const el = h('div', { class: 'b7-board' + (write ? ' can-drag' : '') }, cols.map(columnEl));
    /* a phone shows one column at a time: the column dropdown in the bar says which, and picking another goes to it */
    const here = () => {
      const xs = [...el.querySelectorAll('.b7-col')];
      let best = xs[0], d = Infinity;
      for (const x of xs) { const v = Math.abs(x.offsetLeft - el.offsetLeft - el.scrollLeft); if (v < d) { d = v; best = x; } }
      if (!best || best.dataset.col === st.col) return;
      st.col = best.dataset.col; if (st.stage) st.stage.set(st.col);
    };
    swap(viewEl, el);
    el.addEventListener('scroll', () => requestAnimationFrame(here), { passive: true });
    requestAnimationFrame(here);
    detach();
    detach = write ? attachDrag(el, {
      cardOf: id => cardsAll().find(x => x.id === id),
      colCards: id => (cols.find(k => k.id === id) || { cards: [] }).cards,
      onDrop: (c, to) => { st.landing = c.id; move(c.id, to); },
      onSettle: id => { if (st.landing === id) st.landing = null; const n = viewEl.querySelector('.b7-card.landing[data-card="' + CSS.escape(id) + '"]'); if (n) n.classList.remove('landing'); },
      onIdle: () => { if (st.redraw) { st.redraw = false; draw(); } },
      sortOf: () => st.sort,
    }) : () => {};
    const back = st.refocus || had;
    if (back) { const n = el.querySelector('.b7-card[data-card="' + CSS.escape(back) + '"]'); if (n) { n.focus({ preventScroll: true }); if (st.refocus) n.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } st.refocus = null; }
    el.scrollLeft = keepX;
    /* a phone opens on the first column with a problem in it: a stuck card, then a Ready card missing its day or place, then a late one */
    if (!old && !st.opened) {
      st.opened = true;
      const ready = cols.find(k => k.id === 'ready' && k.cards.some(c => !c.launch_on || needsPlace(c)));
      const hit = narrow() && (cols.find(k => k.cards.some(c => isStuck(c, today))) || ready || cols.find(k => k.cards.some(c => isLate(c))));
      const x = hit && el.querySelector('.b7-col[data-col="' + hit.id + '"]');
      if (x) el.scrollLeft = x.offsetLeft - el.offsetLeft;
    }
    el.querySelectorAll('.b7-col').forEach(x => { const y = keepY[x.dataset.col]; if (y) x.querySelector('.b7-cards').scrollTop = y; });
    /* columns that do not fit scroll sideways; the fade on an edge says more is there */
    const edges = () => { const more = el.scrollWidth - el.clientWidth > 2; el.classList.toggle('fade-l', more && el.scrollLeft > 2); el.classList.toggle('fade-r', more && el.scrollLeft < el.scrollWidth - el.clientWidth - 2); };
    el.addEventListener('scroll', edges, { passive: true });
    requestAnimationFrame(edges);
    if (typeof ResizeObserver === 'function') new ResizeObserver(edges).observe(el);
  }

  /* ---------- List ---------- */
  function rowEl(c) {
    const chip = dueChip(c, today), stt = statusOf(c), wait = waitLine(c, today);
    /* "In use since Dec 23, clears Jan 6": the state is the pill, the rest a line under it */
    const [due, dueMore] = chip ? (chip.label || chip.text).split(', ') : [];
    const more = write ? h('button', { type: 'button', class: 'b7-icon', 'aria-label': 'Move card ' + c.num, 'aria-haspopup': 'menu', 'aria-expanded': 'false' }, ic('more')) : h('span');
    const pic = face(c, false);
    const facts = [every && !st.brand && c.brand && h('b', { class: 'b7-fb' }, c.brand), '#' + c.num, typeInfo(c).label, c.format, c.goes_to && (c.board === 'ready' || c.board === 'scheduled') && 'goes to ' + c.goes_to, c.priority && c.priority + ' priority',
      c.needs_client && c.board !== 'live' && !(c.at_step && c.at_step.step === 'client') && withClient(c.client_sent_at, today)].filter(Boolean);
    const r = h('div', { class: 'b7-row' + (pic ? ' pic' : ''), role: 'row', tabindex: '0', 'aria-label': `Card ${c.num}, ${c.title}${wait ? ', ' + wait : ''}` },
      h('div', { class: 't', role: 'cell' }, h('b', null, c.title || 'Untitled card'),
        wait ? h('span', { class: 'b7-wait' + (isStuck(c, today) ? ' stuck' : '') }, wait) : null,
        h('span', { class: 'b7-facts' }, facts.map(x => h('span', { class: x.nodeType ? 'b7-fbw' : null }, x))),
        c.outcome ? h('span', { class: 'b7-c4res' }, resultChip(c.outcome), c.learning ? h('span', { class: 'b7-c4learn', style: { margin: '0' } }, c.learning) : null) : null),
      pic ? h('span', { class: 'c-pic', role: 'cell' }, pic) : null,   // after the words, so every name starts on one line and a card with no file leaves no hole
      h('span', { class: 'b7-status c-status', role: 'cell' }, h('i', { class: 'b7-dot ' + c.board, 'aria-hidden': 'true' }), stt.label),
      h('span', { class: 'b7-who', role: 'cell' }, person(c, { full: true })),
      h('span', { class: 'c-due', role: 'cell' }, chip ? [duePill(chip, due), dueMore ? h('small', null, dueMore.charAt(0).toUpperCase() + dueMore.slice(1)) : null] : h('span', { class: 'b7-brand' }, 'No date')),
      h('span', { class: 'b7-brand c-brand', role: 'cell' }, c.brand || brandName),
      h('span', { class: 'c-more', role: 'cell' }, more));
    r.addEventListener('click', e => { if (e.target.closest('.b7-icon')) return; open(c); });
    r.addEventListener('keydown', e => {
      if (e.target !== r) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(c); }
      else if (write && (e.key === 'm' || e.key === 'M')) { e.preventDefault(); menuFor(r, c); }
    });
    if (write) more.addEventListener('click', e => { e.stopPropagation(); menuFor(more, c); });
    return r;
  }
  function drawList(list) {
    const head = h('div', { class: 'b7-lhead', 'aria-hidden': 'true' }, h('span', null, 'Card'), h('span', null, 'Status'), h('span', null, 'Owner'), h('span', null, 'Due'), h('span', null, 'Brand'), h('span'));
    swap(viewEl, h('div', { class: 'b7-list', role: 'table', 'aria-label': 'Cards' }, head, listGroups(list).filter(g => g.cards.length || st.filter !== 'stuck').map(g => h('section', { 'aria-label': g.label },
      h('div', { class: 'b7-group-h' }, h('i', { class: 'b7-dot ' + g.id, 'aria-hidden': 'true' }), g.label, h('span', { class: 'n' }, String(g.cards.length))),
      h('div', { class: 'b7-rows', role: 'rowgroup' }, g.cards.length ? g.cards.map(rowEl) : h('div', { class: 'b7-empty-row' }, 'Nothing here'))))));
  }

  /* ---------- My tasks (card v4): waiting on me, then mine; uses the List rows ---------- */
  function drawMine(list) {
    if (!me) { swap(viewEl, empty({ title: 'Sign in to see your tasks', text: 'My tasks shows the cards waiting on you.', icon: 'users' })); return; }
    const groups = myTasks(list, me);
    swap(viewEl, h('div', { class: 'c4-mine' }, groups.map(g => h('section', { 'aria-label': g.label },
      h('h3', null, g.label, h('span', null, String(g.cards.length))),
      h('div', { class: 'b7-list', role: 'table', 'aria-label': g.label }, h('div', { class: 'b7-rows', role: 'rowgroup' },
        g.cards.length ? g.cards.map(c => { const r = rowEl(c); if (g.id === 'waiting' && c.at_step === undefined) r.querySelector('.b7-facts').append(h('span', null, nextUp(c))); return r; })
          : h('div', { class: 'b7-empty-row' }, g.id === 'waiting' ? 'Nothing waits on you.' : 'Nothing else is yours.')))))));
  }

  /* ---------- Calendar ---------- */
  /* A calendar drop writes the due date (and Asana's), shown at once and put back on a refusal. The toast's Undo writes
     the old date back through the same route. */
  async function redate(c, date, { undo = true } = {}) {
    const was = c.due || '';
    if (was === (date || '')) return;
    c.due = date; draw();
    try {
      await send('prod.field', { id: c.id, due: date });
      toast(date ? 'Due ' + shortDay(date) + '.' : 'Due date cleared.', { tone: 'good', undo: undo ? () => redate(c, was, { undo: false }) : null });
      again();
    } catch (e) { c.due = was; if (alive()) draw(); toast(why(e), { tone: 'bad' }); }
  }
  /* one card on the month, drawn by month7.js like Plan and Email: the icon is its format, the color its type (the same
     hues as the type chips above). Late = red. Not live yet = a dashed outline. */
  const calKind = c => ({ icon: FORMAT_ICON[c.format] || 'image', color: `var(--ty-${typeKey(c)})` });
  const calLate = c => st.calBy === 'due' && isLate(c);
  const calStage = c => typeInfo(c).label + ', ' + statusOf(c).label.toLowerCase();
  function calItem(c) {
    const movable = dragOK && st.calBy === 'due' && c.board !== 'live';
    const title = '#' + c.num + ' ' + (c.title || 'Untitled card');
    const b = monthItem7({ kind: calKind(c), title, planned: c.board !== 'live' && c.board !== 'delivered', bad: calLate(c),
      tip: title + ' \u00b7 ' + calStage(c), label: title + ', ' + calStage(c) + (calLate(c) ? ', late' : ''), onClick: () => open(c) });
    if (movable) {
      b.setAttribute('draggable', 'true');
      b.addEventListener('dragstart', e => { st.drag = c.id; b.classList.add('dragging'); try { e.dataTransfer.setData('text/plain', c.id); e.dataTransfer.effectAllowed = 'move'; } catch {} });
      b.addEventListener('dragend', () => { st.drag = null; b.classList.remove('dragging'); viewEl.querySelectorAll('.drop').forEach(x => x.classList.remove('drop')); });
    }
    return b;
  }
  const calRow = (c, date) => rowItem7({ kind: calKind(c), day: date === today ? 'Today' : shortDay(date), sub: DOW[new Date(date + 'T12:00:00Z').getUTCDay()], title: '#' + c.num + ' ' + (c.title || 'Untitled card'),
    line: typeInfo(c).label, end: calLate(c) ? h('span', { class: 'l7-state bad' }, ic('alert'), 'Late') : stateChip(null, statusOf(c).label), onClick: () => open(c) });
  function drawCalendar(list) {
    const g = monthGrid(st.month, list, st.calBy);
    const go = n => () => { st.month = shiftMonth(st.month, n); draw(); };
    const by = seg({ label: 'Place cards by', value: st.calBy, items: [{ id: 'due', label: 'Due date' }, { id: 'launch', label: 'Launch date' }],
      onChange: k => { if (k === st.calBy) return; st.calBy = k; saveSetting(CAL_BY, k === 'due' ? null : k); draw(); } });
    const fill = (d, cell) => {
      const on = d.cards, shownN = on.length > 3 ? 2 : 3;
      cell.setAttribute('aria-label', shortDay(d.date) + (on.length ? ', ' + on.length + ' cards' : ''));
      cell.append(...on.slice(0, shownN).map(calItem));
      if (on.length > shownN) {
        const m = h('button', { type: 'button', class: 'mo7-more' }, `+${on.length - shownN} more`);
        m.addEventListener('click', () => popover(m, h('div', { class: 'b7-daypop' }, h('div', { class: 'cap' }, shortDay(d.date)), on.map(calItem)), { placement: 'bottom-start', label: 'Cards on ' + shortDay(d.date) }));
        cell.append(m);
      }
      if (dragOK && st.calBy === 'due') {
        cell.addEventListener('dragover', e => { if (!st.drag) return; e.preventDefault(); cell.classList.add('drop'); });
        cell.addEventListener('dragleave', e => { if (!cell.contains(e.relatedTarget)) cell.classList.remove('drop'); });
        cell.addEventListener('drop', e => { e.preventDefault(); cell.classList.remove('drop'); const c = cardsAll().find(x => x.id === st.drag); if (c && c.board !== 'live') redate(c, d.date); });
      }
    };
    const month = monthCard7({ text: monthLabel(g.month), prev: { label: 'Previous month', onClick: go(-1) }, next: { label: 'Next month', onClick: go(1) },
      onNow: st.month === today.slice(0, 7) ? null : () => { st.month = today.slice(0, 7); draw(); }, actions: [h('span', { class: 'mo7-dash' }, h('i', { 'aria-hidden': 'true' }), 'Not live yet'), by] });
    /* under 1024px the month is a list of its days */
    const days = g.weeks.flat(), rows = days.flatMap(d => d.cards.map(c => calRow(c, d.date)));
    const grid = monthGrid7({ label: monthLabel(g.month), weeks: g.weeks, today, fill, quiet: wk => !wk.some(d => d.cards.length) });
    /* work does not stop at the end of a month: the days around it hold their cards too, and take a drop */
    grid.querySelectorAll('.mo7-day').forEach((cell, i) => { if (!days[i].inMonth) { cell.removeAttribute('aria-hidden'); fill(days[i], cell); } });
    month.append(grid,
      dayList7(rows.length ? rows : [rowItem7({ day: '', title: st.calBy === 'due' ? 'No card is due this month' : 'No card launches this month' })], { label: monthLabel(g.month) + ', day by day' }));
    const undated = g.undated.filter(c => st.calBy === 'due' ? c.board !== 'live' : true);
    /* old cards nobody closed (a title that says live on a past day, or no move in a month) get their own row first,
       so they read as "close these", not as work still coming */
    const old = undated.filter(c => isStale(c, today)), rest = undated.filter(c => !isStale(c, today));
    const tray = (title, list) => h('section', { class: 'b7-tray' }, h('h3', null, title + ', ' + list.length), h('div', { class: 'evs' }, list.map(calItem)));
    swap(viewEl, h('div', { class: 'l7 b7-cal' }, month,
      old.length ? tray('Old cards to close or move (no date, never moved to Live)', old) : null,
      rest.length ? tray(st.calBy === 'due' ? 'No due date' : 'No launch date', rest) : null));
  }

  /* ---------- New brief (card v4): a template or a past card to start from, one block per ad ---------- */
  function pasteBriefs() {
    openPasteBriefs({ brands: (s.brands || []).map(b => ({ value: b.id, label: b.name })), act: every ? st.brand || '' : act, every, team: team(),
      onDone: async () => { await again(); } });
  }
  function newCard() {
    openNewBrief({ brands: (s.brands || []).map(b => ({ value: b.id, label: b.name })), act: every ? st.brand || '' : act, every, brandName, team: team(), cards: cardsAll(), me,
      onMade: async (made, f) => {
        await again();
        const c = (f.act === act || every) && cardsAll().find(x => x.id === made.id);
        if (c) open(c);
      } });
  }

  /* ---------- draw ---------- */
  function draw() {
    if (!alive()) return;
    drawBar();
    if (ment.open) {
      if (!ment.data) { swap(viewEl, h('div', { class: 'b7m' }, h('p', { class: 'b7p-quiet' }, 'Reading your mentions...'))); return; }
      drawMentions(viewEl, ment.data, { photos, brandId: act, onBack: () => { ment.open = false; draw(); },
        onOpen: m => open({ id: m.card_id, num: m.num, title: m.title, act_id: m.act_id, brand: m.brand, board: 'brief' }, { at: m.id }) });
      return;
    }
    const all = cardsAll();
    if (!all.length && st.view !== 'calendar') {
      swap(viewEl, empty({ title: 'No cards on this board yet', text: write ? 'Make the first one with New card.' : 'A card appears here when a brief is written for this brand.', icon: 'board' }));
      return;
    }
    const list = cardsShown();
    if (viewNow() === 'list') drawList(list);
    else if (st.view === 'mine') drawMine(cardsAll());
    else if (st.view === 'calendar') drawCalendar(list);
    else drawBoard(list);
  }
  draw();
  readMentions();
  /* ?card=<id>: a link opens that card, also when the board is already open (the router says lx:query), and also a card
     the board does not hold (archived, or older than the Live and Off it shows): that one is read by its id */
  async function openWanted() {
    const id = query().get('card');
    if (!id || (panelId === id && panel && panel.el && panel.el.isConnected)) return;
    const here = allCards().find(x => x.id === id);
    if (here) { open(here); return; }
    const still = () => alive() && query().get('card') === id;
    try {
      const sh = await cardFor(id);
      if (!sh || !sh.card) throw new Error('It is not there any more.');
      if (still()) open({ ...sh.card, id });
    } catch (e) {
      if (still()) { setParam('card', null); toast('That card could not be opened. ' + why(e), { tone: 'bad' }); }
    }
  }
  OFF();
  if (typeof window !== 'undefined') {
    /* Back to an address without the card closes it */
    const onQuery = () => { if (!alive()) return; if (query().get('card')) openWanted(); else if (panel && panel.el && panel.el.isConnected) panel.close(); };
    /* a card got its name from the bell (pickwho.js): the board under it reads itself again */
    const onCards = () => { if (alive()) again(); };
    window.addEventListener('lx:query', onQuery); window.addEventListener('lx:cards', onCards);
    OFF = () => { window.removeEventListener('lx:query', onQuery); window.removeEventListener('lx:cards', onCards); };
  }
  openWanted();
  /* ?new=1 opens New card (a link from elsewhere, or a bookmark); ?view= picks the view once */
  if (query().get('new') === '1') { setParam('new', null); if (write) newCard(); }
  if (asked) setParam('view', null);
  return { draw, open };
}
