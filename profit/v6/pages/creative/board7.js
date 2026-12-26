/* Creative > Production in the new look (look.js isV7; production.js calls teamBoard7 only then, so the old look
   never runs a line of this). Cole, Dec 1: "Must feel like Asana / ClickUp: switch views (board, list, calendar),
   drag cards between columns, comments and @mentions on cards, a proper card detail panel, a good New card form."
     Board     the columns with counts. Drag a card to another column (drag7.js: it lifts and follows the pointer, a
               finger picks it up with a long press, the column shows where it lands), or Shift + Left / Right on a
               focused card, or "Move to" from its ⋯ (M). A move shows at once, has Undo in its toast, and goes back
               if the server refuses it.
     List      one group per column: picture, name, status, owner, due, brand.
     Calendar  a month by due date or by launch date; drag a card to another day to change its due date (Undo in the
               toast). Live cards stay put. Drag needs a mouse or pen; a touch screen uses Move to.
     New card  a pop-up form (name, brand, type, owner, due, brief): prod.create then prod.save.
     Mentions  a chip with the unread count: the comments that @mention me, every brand (mentions7.js); a row opens the
               card at that comment. ?view=mentions opens it from a link.
   The card opens in panel7.js. Pure parts: board7-model.js. Styles: board7-css.js (only added in the new look). */

import { h, swap, ic, addStyles, empty, toast, sheet, button, select, popover } from '../../kit.js';
import { settingNow, saveSetting, isSample } from '../../data.js';
import { whoName } from '../../session.js';
import { markAlertSeen } from './sample.js';
import { boardColumns, counts, shown, FILTERS, isLate, isStale, staleWhy, TYPES, SORTS, typeKey, typeInfo, typeCounts, columnOf, needsPlace } from './model.js';
import { send, why, mentionsFor } from './reads.js';
import { query, setParam, said } from './sheet.js';
import { VIEWS, VIEW_KEY, viewFrom, statusOf, canDrop, moveWithRollback, listGroups, monthGrid, shiftMonth, monthLabel, dueChip,
  shortDay, canDragWith, keyStep, undoOf, readyDay, myTasks, resultTone, finishOf } from './board7-model.js';
import { openNewBrief, NEWBRIEF_CSS } from './newbrief7.js';
import { openPasteBriefs, PASTEBRIEFS_CSS } from './pastebriefs7.js';
import { priorityMark } from './review7.js';
import { CARD4_CSS } from './card4-css.js';
import { attachDrag } from './drag7.js';
import { openPanel, thumb, moveMenu } from './panel7.js';
import { aiBadge } from './aipics7.js';
import { BOARD7_CSS } from './board7-css.js';
import { keepFocus, select7, seg, chip as chip7 } from '../../kit/v7.js';
import { drawMentions, mentionCount } from './mentions7.js';

const MINE = 'production.mine';
const CAL_BY = 'production.calBy';
const SORT_KEY = 'production.sort';
/* where a card goes, asked at Ready, in each type's own words (2026-12-19) */
const PLACE_HINT = { meta: 'Campaign and ad set', tiktok: 'TikTok campaign and ad group', google: 'Google campaign', amazon: 'Listing or ASIN', organic: 'Account and post', oneoff: 'Where it is used: an email, a page, a deck' };
const placeMissing = c => !c.goes_to && !c.goes_adset && !c.goes_adset_id;
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const FORMAT_ICON = { Static: 'image', Video: 'video', UGC: 'users', Carousel: 'carousel' };
/** A person on a card: their first name in neutral ink (DESIGN 5g: a person is a name, never an initials avatar).
    full: the whole name (the List view has the room). */
const person = (name, { full = false } = {}) => (name
  ? h('span', { class: 'b7-person', title: name }, full ? name : String(name).trim().split(/\s+/)[0])
  : h('span', { class: 'b7-person none' }, full ? 'Nobody yet' : 'Nobody'));

/** teamBoard7(root, ctx, data, { reread, alive, keep }): reread() -> a fresh board answer; alive() false once the
    page has gone; keep(sheet) hands the open panel to production.js so leaving the page closes it. */
export function teamBoard7(root, ctx, data, { reread: readBoard, alive = () => true, keep = () => {}, canWrite: write = false } = {}) {
  addStyles('b7-css', BOARD7_CSS);
  addStyles('card4', CARD4_CSS);
  addStyles('newbrief7', NEWBRIEF_CSS);
  addStyles('pastebriefs7', PASTEBRIEFS_CSS);
  const s = ctx.session, act = ctx.brand.id;
  /* a teammate's sign-in carries no name, only the email (2026-12-18: Ahsan's Mine and My tasks showed nothing) */
  const me = whoName(s.me);
  let board = data.board || {};
  const today = board.today || new Date().toISOString().slice(0, 10);
  const photos = data.photos || {};
  const asked = query().get('view');
  const st = { view: viewFrom(asked || settingNow(VIEW_KEY, 'board')), filter: null, type: null, sort: SORTS.some(x => x.id === settingNow(SORT_KEY, 'due')) ? settingNow(SORT_KEY, 'due') : 'due', mine: !!settingNow(MINE, false), month: today.slice(0, 7), calBy: settingNow(CAL_BY, 'due') === 'launch' ? 'launch' : 'due', drag: null };
  let panel = null;
  /* Mentions: the answer (null until read, or when it could not be), and whether the list is showing */
  const ment = { data: null, open: asked === 'mentions' };
  /* drag needs a mouse or pen: on a touch screen the cards are not draggable and Move to does the job */
  const fine = (() => { try { return matchMedia('(pointer: fine)').matches; } catch { return true; } })();
  const dragOK = write && canDragWith(fine);
  /* the board's drag works with every pointer (a finger by long press); the calendar keeps the mouse-only drag */
  let detach = () => {};
  /* the filter chips change rows at the phone width */
  try { const mq = matchMedia('(max-width: 767px)'); mq.addEventListener('change', () => { if (wrap.isConnected) drawBar(); }); } catch {}

  const wrap = h('div', { class: 'b7' });
  /* Direction 1 (Cole, Dec 19): the answer under the title, one row of views and New card, one row of types with the
     brand and the sort, then the board. The type chips count the same cards the columns hold. */
  const barEl = h('div', { class: 'b7-bar' }), typeEl = h('div', { class: 'b7-types' }), viewEl = h('div', { class: 'b7-view' });
  const ansEl = h('p', { class: 'b7-ans', role: 'status' });
  const placeEl = h('nav', { class: 'b7-place', 'aria-label': 'Creative' });
  wrap.append(h('div', { class: 'b7-head' }, ansEl, placeEl), barEl, typeEl, viewEl);
  swap(root, wrap);

  const brandName = ctx.brand.name || '';
  /* act 'all' = the Agency board: every brand's cards, with a brand chip row (the address keeps it, ?brand=<act>) */
  const every = act === 'all';
  st.brand = every ? query().get('brand') || null : null;
  const team = () => board.team || [];
  const allCards = () => board.cards || [];
  const cardsAll = () => (every ? allCards().filter(c => !st.brand || c.act_id === st.brand) : allCards().filter(c => !c.act_id || c.act_id === act));
  /* the cards the chips count: every filter but the type, so "All" is the sum of the columns on screen */
  const cardsFiltered = () => shown(cardsAll(), { filter: st.filter, mine: st.mine, me, today });
  const cardsShown = () => shown(cardsAll(), { filter: st.filter, mine: st.mine, me, today, type: st.type });

  async function again() {
    try { const d = await readBoard(); if (!alive()) return; board = d.board || board; draw(); }
    catch (e) { toast('Could not read the board again: ' + why(e), { tone: 'bad' }); }
  }
  /* every move has Undo in its toast (the same write with the column it came from) */
  async function move(id, to, { undo = true } = {}) {
    const label = statusOf({ board: to }).label;
    const c0 = (board.cards || []).find(x => x.id === id);
    /* Ready carries a launch day AND a place (2026-12-11 the day, 2026-12-19 the place, Cole: "log in everything that
       is ready to get scheduled"): a card missing either asks first, the day prefilled with the next free one */
    let launch_on = null, goes_to = null;
    if (to === 'ready' && c0 && c0.board !== 'ready' && write && (!c0.launch_on || placeMissing(c0))) {
      const a = await askReady(c0, { day: c0.launch_on || readyDay(c0, board.cards || [], today), askDay: !c0.launch_on, askPlace: placeMissing(c0), go: 'Move to Ready' });
      if (!a) { st.landing = null; draw(); return { ok: false, cancelled: true }; }
      launch_on = a.launch_on; goes_to = a.goes_to;
    }
    const r = await moveWithRollback({ cards: board.cards || [], id, to, send, launch_on, goes_to, redraw: () => alive() && draw() });
    /* a worker that did not keep the date with the move (it answers launch_on when it did): save it as the card's field */
    if (r.ok && launch_on && !(r.answer && r.answer.launch_on)) {
      try { await send('prod.field', { id, launch_on }); } catch (e) { toast('Moved, but the launch date did not save: ' + why(e), { tone: 'bad' }); }
    }
    if (r.ok) {
      const back = undo ? undoOf(id, r.from) : null;
      toast(said('Moved #' + ((c0 && c0.num) || '') + ' to ' + label + '.'), { tone: 'good', undo: back ? () => move(back.id, back.to, { undo: false }) : null });
      again();
    } else { st.landing = null; toast(r.error, { tone: 'bad' }); }
    return r;
  }
  /* The day and the place for a Ready card: a small dialog, the day prefilled with the next free one; Cancel (or
     Escape) = nothing changes. -> { launch_on, goes_to } (either null when it was not asked) or null. */
  function askReady(c, { day, askDay = true, askPlace = true, go = 'Save' } = {}) {
    return new Promise(resolve => {
      const from = document.activeElement;
      const t = typeKey(c);
      const dayIn = h('input', { type: 'date', value: day || today, min: today, id: 'b7r-day' });
      const placeIn = h('input', { type: 'text', value: c.goes_to || '', maxlength: '160', id: 'b7r-place', placeholder: PLACE_HINT[t] || PLACE_HINT.meta, autocomplete: 'off' });
      const err = h('p', { class: 'b7-askerr', role: 'alert' });
      const done = v => { document.removeEventListener('keydown', key, true); host.remove(); if (from && from.focus) from.focus({ preventScroll: true }); resolve(v); };
      const yes = h('button', { type: 'button', class: 'l7-btn yes' }, go);
      yes.addEventListener('click', () => {
        const d = dayIn.value, p = placeIn.value.trim();
        if (askDay && !(/^\d{4}-\d{2}-\d{2}$/.test(d) && d >= today)) { err.textContent = 'Pick a day from today on.'; dayIn.focus(); return; }
        if (askPlace && !p) { err.textContent = 'Say where it goes.'; placeIn.focus(); return; }
        done({ launch_on: askDay ? d : null, goes_to: askPlace ? p : null });
      });
      const no = h('button', { type: 'button', class: 'l7-btn' }, 'Cancel');
      no.addEventListener('click', () => done(null));
      const what = askDay && askPlace ? 'When and where does #' + (c.num || '') + ' go?' : askDay ? 'When does #' + (c.num || '') + ' go?' : 'Where does #' + (c.num || '') + ' go?';
      const dlg = h('div', { class: 'confirm b7-ask', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'b7r-h' },
        h('h2', { id: 'b7r-h' }, what),
        h('p', null, 'Every Ready card has a day and a place, so nothing waits without a plan. ' + typeInfo(c).label + ', ' + (c.title || '') + '.'),
        askDay ? h('label', { class: 'b7-launch', for: 'b7r-day' }, h('span', null, 'Launch day'), dayIn) : null,
        askPlace ? h('label', { class: 'b7-launch', for: 'b7r-place' }, h('span', null, 'Where it goes'), placeIn) : null,
        err,
        h('div', { class: 'confirm-a' }, no, yes));
      const host = h('div', { class: 'confirm-host' }, h('div', { class: 'scrim', onClick: () => done(null) }), dlg);
      const key = e => { if (e.key === 'Escape') { e.stopPropagation(); done(null); } else if (e.key === 'Enter' && (e.target === dayIn || e.target === placeIn)) { e.preventDefault(); yes.click(); } };
      document.body.append(host);
      document.addEventListener('keydown', key, true);
      (askDay ? dayIn : placeIn).focus();
    });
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
      toast(said('#' + c.num + ' goes ' + shortDay(a.launch_on) + ', ' + a.goes_to + '.'), { tone: 'good' });
      again();
    } catch (e) { Object.assign(c, was); if (alive()) draw(); toast(why(e), { tone: 'bad' }); }
  }
  /* at: a comment to scroll to and mark (a mention). A card of another brand (a mention) opens with its own brand. */
  function open(c, { at = null } = {}) {
    if (panel) { try { panel.close(true); } catch {} panel = null; }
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
    if (!b) { placeEl.hidden = true; return; }
    placeEl.hidden = false;
    const href = path => '#/brand/' + encodeURIComponent(b.slug || b.id) + '/' + path;
    swap(placeEl, h('span', { class: 'b7-quiet' }, b.name + ':'), h('a', { href: href('files/index') }, 'Files'), h('a', { href: href('creative/what-works') }, 'What works'));
  }

  /* ---------- the bar: views, the few filters, New card; then the types, the brand and the sort ---------- */
  function drawBar() {
    drawPlace();
    const cards = cardsAll(), n = counts(cards, today);
    drawAnswer(cards);
    const views = seg({ label: 'View', value: ment.open ? null : st.view,
      items: VIEWS.map(v => ({ id: v.id, label: v.label, icon: v.icon, aria: v.label })),
      onChange: id => { if (st.view === id && !ment.open) return; st.view = id; ment.open = false; saveSetting(VIEW_KEY, id === 'board' ? null : id); draw(); } });
    views.classList.add('b7-seg');
    /* Late and old cards are the two filters the columns cannot show; Mine and Mentions are about you */
    const pick = FILTERS.filter(f => (f.id === 'late' || f.id === 'stale' || f.id === 'revisions') && (!f.hideZero || n[f.id] || st.filter === f.id));
    const chips = h('div', { class: 'b7-chips', role: 'group', 'aria-label': 'Filter the cards' }, pick.map(f => {
      const b = chip7(f.label, { on: st.filter === f.id, count: n[f.id], cls: f.id === 'late' && n.late ? 'b7-bad' : '', onClick: () => { st.filter = st.filter === f.id ? null : f.id; draw(); } });
      return b;
    }), chip7('Mine', { on: st.mine, icon: 'users', onClick: () => { st.mine = !st.mine; saveSetting(MINE, st.mine || null); draw(); } }),
    (() => {
      const k = mentionCount(ment.data);
      return chip7('Mentions', { on: ment.open, count: k || null, aria: 'Mentions' + (k ? ', ' + k + ' new' : ''), onClick: () => { ment.open = !ment.open; draw(); if (ment.open) seen(); } });
    })());
    const back = keepFocus(barEl);
    let add = null;
    let paste = null;
    if (write) {
      add = h('button', { type: 'button', class: 'l7-btn yes b7-new' }, ic('plus'), h('span', null, 'New card')); add.addEventListener('click', () => newCard());
      /* Paste briefs (2026-12-24): a whole brief doc in, one card per concept and person out */
      paste = h('button', { type: 'button', class: 'l7-btn b7-new b7-paste' }, ic('copy'), h('span', null, 'Paste briefs')); paste.addEventListener('click', () => pasteBriefs());
    }
    /* desktop: Late, Mine and Mentions sit beside the views; a phone has no room, so they lead the type row */
    const narrow = (() => { try { return matchMedia('(max-width: 767px)').matches; } catch { return false; } })();
    swap(barEl, views, narrow ? null : chips,
      !every ? h('a', { class: 'l7-chip b7-every', href: '#/agency/all/production/index?brand=' + encodeURIComponent(act) }, ic('grid'), h('span', null, 'Every brand')) : null,
      h('span', { class: 'b7-end' }, paste, add));
    back();
    drawTypes(narrow ? chips : null);
  }

  /* one chip per content type, each in its own hue (the hue belongs to the type on every screen); zero = faded, still there */
  function drawTypes(filters) {
    const tc = typeCounts(cardsFiltered());
    const row = h('div', { class: 'b7-tychips', role: 'group', 'aria-label': 'Content type' },
      chip7('All', { on: !st.type, count: tc.all, cls: 'b7-ty all', onClick: () => { st.type = null; draw(); } }),
      TYPES.map(t => {
        const b = chip7(t.label, { on: st.type === t.id, count: tc[t.id], cls: 'b7-ty ty-' + t.id + (tc[t.id] ? '' : ' zero'), aria: t.label + ', ' + tc[t.id] + (tc[t.id] === 1 ? ' card' : ' cards'),
          onClick: () => { st.type = st.type === t.id ? null : t.id; draw(); } });
        return b;
      }));
    /* the brand is picked with the page's own brand picker; a board opened on one brand (?brand=) shows it as a chip to clear */
    let brandSel = null;
    if (every && st.brand) {
      const nm = ((s.brands || []).find(x => x.id === st.brand) || {}).name || (allCards().find(c => c.act_id === st.brand) || {}).brand || 'One brand';
      brandSel = chip7(nm, { on: true, icon: 'close', aria: 'Showing ' + nm + ' only. Show every brand', onClick: () => { st.brand = null; setParam('brand', null); draw(); } });
    }
    const sortSel = select7({ value: st.sort, label: 'Sort the cards', options: SORTS.map(x => ({ value: x.id, label: 'Sort: ' + x.label.toLowerCase(), note: x.id === 'due' ? 'Ready by launch day' : '' })),
      onChange: v => { st.sort = v; saveSetting(SORT_KEY, v === 'due' ? null : v); draw(); } }).el;
    const back = keepFocus(typeEl);
    /* on a phone the type chips come first, the Late / Mine / Mentions filters after them */
    if (filters) {
      /* a phone: the type is one picker beside the sort, the filters on their own row */
      const tySel = select7({ value: st.type || 'all', label: 'Content type', options: [{ value: 'all', label: 'All types (' + tc.all + ')' }].concat(TYPES.map(t => ({ value: t.id, label: t.label + ' (' + tc[t.id] + ')' }))),
        onChange: v => { st.type = v === 'all' ? null : v; draw(); } }).el;
      tySel.classList.add('b7-tysel');
      swap(typeEl, tySel, h('span', { class: 'b7-end' }, sortSel), filters, brandSel);
    } else swap(typeEl, row, h('span', { class: 'b7-end' }, brandSel, sortSel));
    back();
  }

  /** The answer under the title, in the columns' own numbers: late first, then what waits on a yes, then Ready cards
      missing a day or a place. */
  function drawAnswer(cards) {
    const cols = boardColumns(cards);
    const late = cards.filter(c => isLate(c)).length;
    const of = id => (cols.find(x => x.id === id) || { cards: [] }).cards;
    const review = of('review').length;
    const noPlan = of('ready').filter(c => !c.launch_on || needsPlace(c)).length;
    const b = every && st.brand && (s.brands || []).find(x => x.id === st.brand);
    const who = every ? (b ? b.name : 'Every brand') : brandName || 'This brand';
    /* each part of the answer opens what it names: the late cards, the In review column, the Ready column */
    const go = (cls, text, fn, label) => { const b = h('button', { type: 'button', class: 'b7-ansb ' + cls, 'aria-label': label }, text); b.addEventListener('click', fn); return b; };
    const bits = [late ? go('late', late + ' late', () => { st.filter = 'late'; draw(); }, 'Show the ' + late + ' late cards') : h('span', null, 'Nothing late'), ', ',
      review ? go('', review + ' in review', () => goCol('review'), 'Go to In review') : h('span', null, '0 in review')];
    const rev = cards.reduce((k, c) => k + (Number(c.revisions) || 0), 0);
    if (rev) bits.push(', ', go('', rev + (rev === 1 ? ' ad' : ' ads') + ' in revision', () => { st.filter = 'revisions'; draw(); }, 'Show the cards with ads in revision'));
    if (noPlan) bits.push(', ', go('need', noPlan + ' in Ready ' + (noPlan === 1 ? 'needs' : 'need') + ' a day or a place', () => goCol('ready'), 'Go to Ready'));
    /* the title already says whose board it is; the answer names a brand only when the board is narrowed to one */
    swap(ansEl, b ? h('span', { class: 'b7-who' }, who + '. ') : null, ...bits, '.');
  }

  /* ---------- Board ---------- */
  /* the card's picture, across the top of the card: the newest image or a video's poster (the worker sends a 600-wide
     copy) or a drawn ad. A card with no file has no picture at all (no stand-in tile). */
  function face(c) {
    const video = c.format === 'Video' || c.format === 'UGC' || !!c.thumb_video;
    if (c.thumb || (c.art && c.art.kind === 'ad')) return h('div', { class: 'b7-hero' }, thumb({ src: c.thumb, art: c.thumb ? null : c.art, video }));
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
    /* a Ready card still missing its day or its place: two slots, empty ones dashed, each opens the same day and place sheet */
    let slots = null;
    if (plan2) {
      const slot = (label, val) => h(write ? 'button' : 'span', { type: write ? 'button' : null, class: 'b7-slot' + (val ? ' set' : '') }, ic(val ? 'check' : label === 'Day' ? 'calendar' : 'arrow'), h('span', null, val || label));
      const dayS = slot('Day', c.launch_on ? shortDay(c.launch_on) : ''), placeS = slot('Place', needsPlace(c) ? '' : (c.goes_to || 'Set'));
      dayS.lastChild.textContent = c.launch_on ? shortDay(c.launch_on) : 'Pick a day';
      placeS.lastChild.textContent = needsPlace(c) ? 'Pick where it goes' : (c.goes_to || 'Set');
      if (write) [dayS, placeS].forEach(b => b.addEventListener('click', e => { e.stopPropagation(); plan(c); }));
      slots = h('div', { class: 'b7-slots', role: write ? 'group' : null, 'aria-label': 'Still needs ' + [!c.launch_on && 'a day', needsPlace(c) && 'a place'].filter(Boolean).join(' and ') }, dayS, placeS);
    }
    const pic = face(c);
    const el = h('div', { class: 'b7-card' + (pic ? ' pic' : '') + (c._moving ? ' moving' : '') + (st.landing === c.id ? ' landing' : ''), tabindex: '0', role: 'button', dataset: { card: c.id },
      'aria-label': `Card ${c.num}, ${t.label}, ${c.title}${every && c.brand ? ', ' + c.brand : ''}, ${statusOf(c).label}${c.assignee ? ', ' + c.assignee : ''}${chip ? ', ' + (chip.label || chip.text) : ''}${c.goes_to ? ', goes to ' + c.goes_to : ''}${c.priority ? ', ' + c.priority + ' priority' : ''}${c.outcome ? ', result ' + c.outcome : ''}`,
      'aria-keyshortcuts': write ? 'M Shift+ArrowLeft Shift+ArrowRight' : null },
      pic,
      h('div', { class: 'b7-ctop' },
        h('div', { class: 'b7-cid' },
          h('span', { class: 'b7-tyl ty-' + t.id }, h('i', { class: 'b7-tyd', 'aria-hidden': 'true' }), h('b', null, t.short), h('span', { class: 'num' }, '#' + c.num)),
          sub ? h('span', { class: 'b7-bn', title: sub }, sub) : null,
          h('span', { class: 'b7-cnum', 'aria-hidden': 'true' }, '#' + c.num))),
      h('div', { class: 'b7-title' }, c.title || 'Untitled card'),
      c.outcome || (c.learning && c.board === 'live') ? h('div', { class: 'b7-c4res' }, c.outcome ? h('span', { class: 'c4-res ' + resultTone(c.outcome) }, c.outcome) : null) : null,
      c.learning && (c.board === 'live' || c.board === 'off') ? h('p', { class: 'b7-c4learn' }, c.learning) : null,
      c.needs_client && c.board !== 'live' && c.board !== 'delivered' ? h('span', { class: 'b7-flag quiet' }, ic('clock'), 'With the client') : null,
      isStale(c, today) ? h('span', { class: 'b7-flag', title: staleWhy(c, today) }, ic('clock'), 'Old card, close it?') : null,
      (c.board === 'ready' || c.board === 'scheduled') && c.goes_to && !plan2 ? h('span', { class: 'b7-goes', title: c.goes_to }, ic('arrow'), c.goes_to) : null,
      slots,
      h('div', { class: 'b7-meta' },
        chip && !(plan2 && !c.launch_on) ? h('span', { class: 'b7-due ' + chip.tone, title: chip.label || null }, chip.text) : null,
        c.ai && c.ai.n ? h('span', { class: 'b7-notes', title: aiBadge(c.ai) }, ic('image'), aiBadge(c.ai)) : null,
        c.revisions ? h('span', { class: 'b7-notes b7-rev', title: c.revisions + ' in revision', 'aria-label': c.revisions + (c.revisions === 1 ? ' ad' : ' ads') + ' in revision' }, ic('refresh'), c.revisions + ' in revision') : null,
        c.open_notes ? h('span', { class: 'b7-notes', title: c.open_notes + ' open notes', 'aria-label': c.open_notes + ' open notes' }, ic('edit'), c.open_notes + (c.open_notes === 1 ? ' note' : ' notes')) : null,
        c.priority ? h('span', { class: 'b7-notes', title: c.priority + ' priority', 'aria-label': c.priority + ' priority' }, priorityMark(c.priority), h('span', null, c.priority + ' priority')) : null,
        h('span', { class: 'sp' }), person(c.assignee)),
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
    x.classList.add('b7-lit'); setTimeout(() => x.classList.remove('b7-lit'), 900);
  }
  function subOf(col) {
    if (col.id !== 'ready') return h('p', { class: 'b7-col-s' }, col.sub);
    const k = col.cards.filter(c => !c.launch_on || needsPlace(c)).length;
    return k ? h('p', { class: 'b7-col-s need' }, k + ' of ' + col.cards.length + ' need a day or a place') : h('p', { class: 'b7-col-s' }, 'Every card has a day and a place');
  }
  function columnEl(col) {
    const list = h('div', { class: 'b7-cards' }, col.cards.length ? col.cards.map(cardEl) : h('div', { class: 'b7-none' }, col.id === 'live' ? 'No ads live' : col.id === 'delivered' ? 'Nothing delivered in 14 days' : write ? 'Drag a card here' : 'Nothing here'));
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
    /* a phone shows one column at a time: the stage row says which, and a tap goes to another (the same counts) */
    const stages = h('nav', { class: 'b7-stages', 'aria-label': 'Columns' }, cols.map(k => {
      const b = h('button', { type: 'button', dataset: { col: k.id }, 'aria-label': k.label + ', ' + k.cards.length }, h('span', { class: 'fl' }, k.label), h('span', { class: 'sh', 'aria-hidden': 'true' }, k.id === 'review' ? 'Review' : k.label), h('em', null, String(k.cards.length)));
      b.addEventListener('click', () => { const x = el.querySelector('.b7-col[data-col="' + k.id + '"]'); if (x) el.scrollTo({ left: x.offsetLeft - el.offsetLeft, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
      return b;
    }));
    const here = () => {
      const xs = [...el.querySelectorAll('.b7-col')];
      let best = xs[0], d = Infinity;
      for (const x of xs) { const v = Math.abs(x.offsetLeft - el.offsetLeft - el.scrollLeft); if (v < d) { d = v; best = x; } }
      stages.querySelectorAll('button').forEach(b => b.setAttribute('aria-current', String(!!best && b.dataset.col === best.dataset.col)));
      const on = stages.querySelector('[aria-current="true"]');
      if (on && stages.scrollWidth > stages.clientWidth) stages.scrollLeft = Math.max(0, on.offsetLeft - 16);
    };
    swap(viewEl, stages, el);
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
    /* a phone opens on the first column with a problem in it (a late card, or a Ready card missing its day or place) */
    if (!old && !st.opened) {
      st.opened = true;
      const narrow = (() => { try { return matchMedia('(max-width: 767px)').matches; } catch { return false; } })();
      const ready = cols.find(k => k.id === 'ready' && k.cards.some(c => !c.launch_on || needsPlace(c)));
      const hit = narrow && (ready || cols.find(k => k.cards.some(c => isLate(c))));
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
    const chip = dueChip(c, today), stt = statusOf(c);
    const more = write ? h('button', { type: 'button', class: 'b7-icon', 'aria-label': 'Move card ' + c.num, 'aria-haspopup': 'menu', 'aria-expanded': 'false' }, ic('more')) : h('span');
    const r = h('div', { class: 'b7-row', role: 'row', tabindex: '0', 'aria-label': `Card ${c.num}, ${c.title}` },
      face(c),
      h('div', { class: 't', role: 'cell' }, h('b', null, c.title || 'Untitled card'), h('span', null, '#' + c.num + ' · ' + typeInfo(c).label + (c.format ? ' · ' + c.format : '') + (c.goes_to && (c.board === 'ready' || c.board === 'scheduled') ? ' · goes to ' + c.goes_to : '') + (c.priority ? ' · ' + c.priority + ' priority' : '') + (c.needs_client && c.board !== 'live' ? ' · With the client' : '')),
        c.outcome ? h('span', { class: 'b7-c4res' }, h('span', { class: 'c4-res ' + resultTone(c.outcome) }, c.outcome), c.learning ? h('span', { class: 'b7-c4learn', style: { margin: '0' } }, c.learning) : null) : null),
      h('span', { class: 'b7-status c-status', role: 'cell' }, h('i', { class: 'b7-dot ' + c.board, 'aria-hidden': 'true' }), stt.label),
      h('span', { class: 'b7-who', role: 'cell' }, person(c.assignee, { full: true })),
      h('span', { role: 'cell' }, chip ? h('span', { class: 'b7-due ' + chip.tone }, chip.label || chip.text) : h('span', { class: 'b7-brand' }, 'No date')),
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
    const head = h('div', { class: 'b7-lhead', 'aria-hidden': 'true' }, h('span'), h('span', null, 'Card'), h('span', null, 'Status'), h('span', null, 'Owner'), h('span', null, 'Due'), h('span', null, 'Brand'), h('span'));
    swap(viewEl, h('div', { class: 'b7-list', role: 'table', 'aria-label': 'Cards' }, head, listGroups(list).map(g => h('section', { 'aria-label': g.label },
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
        g.cards.length ? g.cards.map(c => { const r = rowEl(c); if (g.id === 'waiting') r.querySelector('.t span').append(' · ' + (c.board === 'review' ? 'Review it' : c.board === 'brief' ? 'Start it' : 'Make it')); return r; })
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
      toast(said(date ? 'Due ' + shortDay(date) + '.' : 'Due date cleared.'), { tone: 'good', undo: undo ? () => redate(c, was, { undo: false }) : null });
      again();
    } catch (e) { c.due = was; if (alive()) draw(); toast(why(e), { tone: 'bad' }); }
  }
  function evEl(c) {
    const movable = dragOK && st.calBy === 'due' && c.board !== 'live';
    const b = h('button', { type: 'button', class: 'b7-ev' + (isLate(c) ? ' late' : ''), draggable: movable ? 'true' : 'false', title: `#${c.num} ${c.title}` },
      h('i', { class: 'b7-dot ' + c.board, 'aria-hidden': 'true' }), h('span', { class: 'num' }, c.num), h('span', null, c.title || 'Untitled card'));
    b.addEventListener('click', () => open(c));
    if (movable) {
      b.addEventListener('dragstart', e => { st.drag = c.id; try { e.dataTransfer.setData('text/plain', c.id); e.dataTransfer.effectAllowed = 'move'; } catch {} });
      b.addEventListener('dragend', () => { st.drag = null; viewEl.querySelectorAll('.drop').forEach(x => x.classList.remove('drop')); });
    }
    return b;
  }
  function drawCalendar(list) {
    const g = monthGrid(st.month, list, st.calBy);
    const nav = (icon, label, fn) => { const b = h('button', { type: 'button', class: 'b7-icon', 'aria-label': label }, ic(icon)); b.addEventListener('click', fn); return b; };
    const prev = nav('back', 'Previous month', () => { st.month = shiftMonth(st.month, -1); draw(); });
    const next = nav('arrow', 'Next month', () => { st.month = shiftMonth(st.month, 1); draw(); });
    const now = button('Today', { size: 'sm', onClick: () => { st.month = today.slice(0, 7); draw(); } });
    const by = h('div', { class: 'b7-views', role: 'group', 'aria-label': 'Place cards by' }, [['due', 'Due date'], ['launch', 'Launch date']].map(([k, l]) => {
      const b = h('button', { type: 'button', 'aria-pressed': String(st.calBy === k) }, l);
      b.addEventListener('click', () => { st.calBy = k; saveSetting(CAL_BY, k === 'due' ? null : k); draw(); });
      return b;
    }));
    const grid = h('div', { class: 'b7-grid', role: 'grid', 'aria-label': monthLabel(g.month) }, DOW.map(d => h('div', { class: 'b7-dow', role: 'columnheader' }, d)));
    for (const wk of g.weeks) for (const d of wk) {
      const shownN = d.cards.length > 3 ? 2 : 3;
      const cell = h('div', { class: 'b7-day' + (d.inMonth ? '' : ' out') + (d.date === today ? ' today' : ''), role: 'gridcell', 'aria-label': shortDay(d.date) + (d.cards.length ? ', ' + d.cards.length + ' cards' : '') },
        h('span', { class: 'd' }, String(+d.date.slice(8, 10))), d.cards.slice(0, shownN).map(evEl));
      if (d.cards.length > shownN) {
        const m = h('button', { type: 'button', class: 'b7-more-ev' }, `+${d.cards.length - shownN} more`);
        m.addEventListener('click', () => popover(m, h('div', { class: 'b7-menu', style: { gap: '4px' } }, h('div', { class: 'cap' }, shortDay(d.date)), d.cards.map(evEl)), { placement: 'bottom-start', label: 'Cards on ' + shortDay(d.date) }));
        cell.append(m);
      }
      if (dragOK && st.calBy === 'due') {
        cell.addEventListener('dragover', e => { if (!st.drag) return; e.preventDefault(); cell.classList.add('drop'); });
        cell.addEventListener('dragleave', e => { if (!cell.contains(e.relatedTarget)) cell.classList.remove('drop'); });
        cell.addEventListener('drop', e => { e.preventDefault(); cell.classList.remove('drop'); const c = cardsAll().find(x => x.id === st.drag); if (c && c.board !== 'live') redate(c, d.date); });
      }
      grid.append(cell);
    }
    const undated = g.undated.filter(c => st.calBy === 'due' ? c.board !== 'live' : true);
    /* old cards nobody closed (a title that says live on a past day, or no move in a month) get their own row first,
       so they read as "close these", not as work still coming */
    const old = undated.filter(c => isStale(c, today)), rest = undated.filter(c => !isStale(c, today));
    const tray = (title, list, cls = '') => h('div', { class: 'b7-tray' + cls }, h('h4', null, title + ', ' + list.length), h('div', { class: 'evs' }, list.map(evEl)));
    swap(viewEl, h('div', { class: 'b7-cal' },
      h('div', { class: 'b7-cal-h' }, h('h3', null, monthLabel(g.month)), prev, now, next, h('span', { class: 'sp', style: { flex: '1' } }), by),
      grid,
      old.length ? tray('Old cards to close or move (no date, never moved to Live)', old, ' old') : null,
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
    if (st.view === 'list') drawList(list);
    else if (st.view === 'mine') drawMine(cardsAll());
    else if (st.view === 'calendar') drawCalendar(list);
    else drawBoard(list);
  }
  draw();
  readMentions();
  const want = query().get('card');
  const c = want && cardsAll().find(x => x.id === want);
  if (c) open(c); else if (want) setParam('card', null);
  /* ?new=1 opens New card (a link from elsewhere, or a bookmark); ?view= picks the view once */
  if (query().get('new') === '1') { setParam('new', null); if (write) newCard(); }
  if (asked) setParam('view', null);
  return { draw, open };
}
