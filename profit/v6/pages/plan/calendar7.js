/* Plan > Calendar on the v7 design system (DESIGN.md 5i): the content calendar. Drawn by calendar.js render() when
   the new look is on. Cole's Dec 1 walk: "should be a real content calendar (emails, launches, content, ads)".
   The one question: what goes out, and when? The one job: put a date on it, or move it, right on the month.

   Top to bottom:
     month     the work itself, opened first: one month, every day a cell, five layers that switch on and off (Sales and
               offers, Launches, Emails and texts, Social posts, Ads going live), each with its own icon and a quiet
               color; ember is none of them. Planned things are outlined, done ones filled. month7.js draws it, the
               same month as Email > Campaigns. The team adds a date from a day's +, drags a typed date to another day (its end moves with it),
               opens one to edit it or take it off; every write has Undo. On a phone the month is a day-by-day list.
     next      Coming up: what goes out in the next 14 days, today first.
     past      How the last sales did: store sales and Store MER over each one's dates.
   A client and See as client get titles, kinds, dates and status only (model.js whitelist) and no edits.
   Reads: reads.js loadCalendar (the calendar answer, Klaviyo sends, planned sends, Social posts, Production's
   go-live dates, store sales by closed day). Writes: write.js cal.save, cal.move, cal.cancel, cal.restore. */

import { h, ic } from '../../kit/v7-dom.js';
import { APP_NAME } from '../../config.js';
import { card, tile, btn, field, sheet7, toast7, table7, stateBox, stateChip } from '../../kit/v7.js';
import { write } from '../../write.js';
import { refresh } from '../../router.js';
import { okN, money, ratio, short } from '../store/v7parts.js';
import { monthName, monthDates, shiftMonth, dayName, span, CONTENT_LAYERS, contentLayersFrom, contentItems, itemsOn, comingUp, eventBody, movedBy, KIND_LABEL, statusWord, workDue, endOf,
  planSuggestions } from './model.js';
import { dayNumbers } from './reads.js';
import { setParams } from './style.js';
import { addPlan7Css, planAsk, suggestCard } from './style7.js';
import { monthCard7, monthKey7, monthGrid7, monthItem7, monthWeeks, rowItem7, dayList7 } from './month7.js';

/* a sale or launch over several days is one bar across its days in each week, never a pill repeated in every cell */
const multi = it => (it.layer === 'sales' || it.layer === 'launches') && it.end && it.end > it.date;
const dow = d => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(d + 'T12:00:00Z').getUTCDay()];
/* a missing offer is a warning (an alert mark and the word), not a goal arrow; every other status is a quiet chip */
const statusChip = it => (it.tone === 'bad' ? h('span', { class: 'l7-state bad' }, ic('alert'), it.status) : stateChip(null, it.status));
/* each layer's icon and color (the colors: style7.js --ly-*). A text wears its own icon inside Emails and texts. */
const ICON = { sales: 'store', launches: 'empty', sends: 'mail', social: 'image', ads: 'chart' };
const kindOf = (layer, channel) => ({ icon: channel === 'sms' ? 'message' : ICON[layer], color: `var(--ly-${layer})` });
const errText = e => (e && e.message) || 'the server did not answer';

/* ---------- the month stepper ---------- */
function steps(month, today) {
  const cur = today.slice(0, 7), lo = shiftMonth(cur, -2), hi = shiftMonth(cur, 4);
  const go = m => { setParams({ m: m === cur ? null : m }); refresh(); };
  const to = n => () => go(shiftMonth(month, n));
  return { text: monthName(month) + ' ' + month.slice(0, 4), prev: { label: 'Month before', off: month <= lo, onClick: to(-1) }, next: { label: 'Month after', off: month >= hi, onClick: to(1) }, onNow: month === cur ? null : () => go(cur) };
}

/* ---------- one item, on the month or as a row in a list ---------- */
function pill(it, { onOpen, drag }) {
  const b = monthItem7({ kind: kindOf(it.layer, it.channel), title: it.title, planned: it.planned, tip: it.title + ' · ' + it.status, label: [it.title, it.sub, it.status].filter(Boolean).join(', '),
    onClick: e => { e.stopPropagation(); onOpen(it); } });
  if (drag) {
    b.setAttribute('draggable', 'true');
    b.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', it.key); e.dataTransfer.effectAllowed = 'move'; b.classList.add('dragging'); });
    b.addEventListener('dragend', () => b.classList.remove('dragging'));
  }
  return b;
}

/** renderCalendarV7(el, d, { client }) */
export function renderCalendarV7(el, d, { client = false, query = '', mode = 'data' } = {}) {
  addPlan7Css();
  const page = h('div', { class: 'l7 pl7' });
  const layers = contentLayersFrom(query);
  let items = contentItems(d.cal, { social: d.social, cards: d.cards, client });
  const dates = monthDates(d.month);

  /* ---------- writes (the team): optimistic on the page, Undo in the toast ---------- */
  const evOf = key => d.cal.items.find(e => e.key === key);
  const redrawAll = () => { items = contentItems(d.cal, { social: d.social, cards: d.cards, client }); drawMonth(); drawNext(); };
  async function moveTo(key, day) {
    const e = evOf(key);
    if (!e || e.start === day) return;
    const before = { start: e.start, end: e.end }, M = movedBy(e, day);
    Object.assign(e, { start: M.start, end: M.end }); redrawAll();
    try {
      await write('cal.move', { id: e.id, start: M.start });
      toast7({ text: `${e.name} moved to ${dayName(M.start)}.`, undo: async () => {
        try { await write('cal.move', { id: e.id, start: before.start }); Object.assign(e, before); redrawAll(); } catch (er) { toast7({ text: 'Undo did not go through: ' + errText(er) }); }
      } });
    } catch (er) { Object.assign(e, before); redrawAll(); toast7({ text: 'Not moved: ' + errText(er) }); }
  }
  function editSheet(e, startDay) {
    const isNew = !e;
    const f = { name: e ? e.name : '', kind: e ? e.kind : 'sale', start: e ? e.start : startDay, end: e ? e.end || '' : '', status: e ? e.status : 'pen', offer: e ? e.offer || '' : '' };
    const name = field({ label: 'Name', value: f.name, required: true, placeholder: 'Winter sale', onInput: v => { f.name = v; } });
    const kind = field({ label: 'What it is', type: 'select', value: f.kind, options: Object.entries(KIND_LABEL).map(([value, label]) => ({ value, label })), onInput: v => { f.kind = v; } });
    const start = field({ label: 'Goes live', type: 'date', future: true, value: f.start, today: d.today, first: shiftMonth(d.today.slice(0, 7), -2) + '-01', onInput: v => { f.start = v; } });
    const end = field({ label: 'Ends', type: 'date', value: f.end, hint: 'Leave empty for one day', future: true, today: d.today, first: shiftMonth(d.today.slice(0, 7), -2) + '-01', onInput: v => { f.end = v; } });
    const status = field({ label: 'Status', type: 'select', value: f.status, options: [{ value: 'pen', label: 'Penciled in' }, { value: 'conf', label: 'Confirmed' }], onInput: v => { f.status = v; } });
    const offer = field({ label: 'What customers get', value: f.offer, placeholder: '25% off putters', onInput: v => { f.offer = v; } });
    const note = h('p', { class: 'pl7-note', role: 'status' });
    const save = btn(isNew ? 'Add to the calendar' : 'Save', { kind: 'primary', onClick: async () => {
      if (!name.check()) return;
      if (f.end && f.end < f.start) { note.textContent = 'It cannot end before it goes live.'; return; }
      save.disabled = true;
      const body = eventBody(d.brand.id, f, e);
      try {
        const r = await write('cal.save', body);
        const id = (r && r.id) || (e && e.id) || 'new' + Date.now();
        if (isNew) d.cal.items.push({ id, src: 'cal', act: d.brand.id, name: body.name, kind: body.kind, kind_label: KIND_LABEL[body.kind], start: body.start, end: body.end, status: body.status, offer: body.offer, editable: true, steps: [], key: 'n' + id });
        else Object.assign(e, { name: body.name, kind: body.kind, kind_label: KIND_LABEL[body.kind], start: body.start, end: body.end, status: body.status, offer: body.offer });
        S.close(); redrawAll();
        const added = isNew ? d.cal.items[d.cal.items.length - 1] : null;
        toast7({ text: isNew ? `${body.name} is on ${dayName(body.start)}.` : `${body.name} saved.`, undo: added && r && r.id ? async () => {
          try { await write('cal.cancel', { id: added.id }); d.cal.items = d.cal.items.filter(x => x !== added); redrawAll(); } catch (er) { toast7({ text: 'Undo did not go through: ' + errText(er) }); }
        } : null });
      } catch (er) { save.disabled = false; note.textContent = 'Not saved: ' + errText(er) + '.'; }
    } });
    const off = !isNew ? btn('Take it off the calendar', { kind: 'quiet', onClick: async () => {
      off.disabled = true;
      try {
        await write('cal.cancel', { id: e.id });
        d.cal.items = d.cal.items.filter(x => x !== e); S.close(); redrawAll();
        toast7({ text: `${e.name} is off the calendar.`, undo: async () => {
          try { await write('cal.restore', { id: e.id }); d.cal.items.push(e); redrawAll(); } catch (er) { toast7({ text: 'Undo did not go through: ' + errText(er) }); }
        } });
      } catch (er) { off.disabled = false; note.textContent = 'Not taken off: ' + errText(er) + '.'; }
    } }) : null;
    const body = h('div', { class: 'pl7-sh' }, name.el, kind.el, h('div', { class: 'pl7-two' }, start.el, end.el), status.el, offer.el,
      h('div', { class: 'pl7-act' }, save, off), note);
    const S = sheet7({ title: isNew ? 'Add a date' : 'Edit ' + e.name, body });
    setTimeout(() => name.input.focus(), 60);
  }

  /* ---------- the details of one item, or of one day ---------- */
  function openItem(it) {
    if (it.editable) return editSheet(it.ref);
    const rows = [['What', it.sub], ['When', span(it.date, it.end)], ['Status', it.status]];
    const e = it.ref;
    if (!client && e && e.offer) rows.push(['What customers get', e.offer]);
    const w = !client && e && e.steps ? workDue(e) : null;
    if (w) rows.push(['Getting ready', w.text]);
    if (!client && it.layer === 'social' && e && e.caption) rows.push(['Caption', e.caption]);
    const where = it.layer === 'sales' && e && e.src === 'season' ? 'Edited on the Black Friday plan.' : it.layer === 'launches' && e && e.src === 'drop' ? 'Comes from Products > Drops.'
      : it.layer === 'sends' ? 'From Klaviyo.' : it.layer === 'social' ? 'From ' + APP_NAME + ' Social.' : it.layer === 'ads' ? 'From the Production board.' : null;
    sheet7({ title: it.title, body: h('div', { class: 'pl7-sh' }, h('ul', { class: 'pl7-fixed' }, rows.map(([k, v]) => h('li', null, h('span', null, k), h('span', null, v || '')))),
      where && !client ? h('p', { class: 'pl7-note' }, where) : null) });
  }
  /* one thing as a row: its day (Today by name), its icon, its name and kind, its status */
  /* a pill only for what is still to come or went wrong; what happened (Sent, Posted, Confirmed) is a word on its gray line */
  const pilled = it => it.tone === 'bad' || it.status === 'Scheduled' || it.status === 'Ready';
  const row = (it, { line = it.sub, ...o } = {}) => rowItem7({ kind: kindOf(it.layer, it.channel), day: it.date === d.today ? 'Today' : dayName(it.date), sub: 'day' in o ? null : dow(it.date), title: it.title,
    line: pilled(it) ? line : [line, it.status].filter(Boolean).join(' · '), end: pilled(it) ? statusChip(it) : null, onClick: () => openItem(it), ...o });
  function openDay(day) {
    const list = itemsOn(items.filter(i => layers.has(i.layer)), day);
    const figs = h('div', { class: 'l7-tiles pl7-figs' }, ['Store sales', 'Ad spend', 'Store MER'].map(l => tile({ label: l, text: '-', win: day > d.today ? 'Not yet' : 'Reading' })));
    const body = h('div', { class: 'pl7-sh' },
      day <= d.today ? h('section', null, h('h3', null, day === d.today ? 'Today so far' : 'The day'), figs) : null,
      h('section', null, h('h3', null, 'Going out'), list.length ? dayList7(list.map(it => row(it, { day: CONTENT_LAYERS.find(l => l.id === it.layer).label.split(' ')[0] })))
        : h('p', { class: 'pl7-note' }, 'Nothing on this day.')),
      client ? null : h('div', { class: 'pl7-act' }, btn('Add a date on ' + dayName(day), { kind: 'primary', icon: 'plus', onClick: () => editSheet(null, day) })));
    sheet7({ title: dow(day) + ', ' + dayName(day), body });
    if (day <= d.today) {
      const onScreen = day < d.today && d.salesByDay.has(day) ? d.salesByDay.get(day) : null;
      dayNumbers(d.brand, day, { onScreen }).then(n => figs.replaceChildren(...[['Store sales', n.sales, money], ['Ad spend', n.spend, money], ['Store MER', n.mer, ratio]].map(([l, m, f]) => (m && okN(m.value) ? tile({ label: l, text: f(m.value) }) : tile({ label: l, text: '-', win: 'No data' })))))
        .catch(() => figs.replaceChildren(h('p', { class: 'pl7-note' }, 'The day did not load.')));
    }
  }

  /* ---------- the month ---------- */
  const monthBox = h('div');
  const counts = () => Object.fromEntries(CONTENT_LAYERS.map(l => [l.id, items.filter(i => i.layer === l.id && i.date <= dates[dates.length - 1] && (i.end || i.date) >= dates[0]).length]));
  const keyBox = h('div');
  const drawKey = () => { const n = counts(); keyBox.replaceChildren(monthKey7({ dash: 'Planned', kinds: CONTENT_LAYERS.map(l => ({ ...kindOf(l.id), id: l.id, label: l.label, n: n[l.id] || 0, on: layers.has(l.id) })), onToggle: id => {
    if (layers.has(id)) layers.delete(id); else layers.add(id);
    setParams({ show: layers.size === CONTENT_LAYERS.length ? null : [...layers].join(',') || 'none' });
    drawMonth(); drawNext();
  } })); };
  function drawMonth() {
    drawKey();
    const say = monthCard.querySelector('.l7-ans');
    if (say) say.textContent = answer();
    const shown = items.filter(i => layers.has(i.layer));
    const last = dates[dates.length - 1];
    const order = (a, b) => (multi(b) - multi(a)) || a.date.localeCompare(b.date) || String(a.key).localeCompare(String(b.key));
    const weeks = monthWeeks(d.month);
    /* a lane each: in one week a several-day item keeps its line on every day it covers, so two sales that overlap lie
       under each other and never on each other. A lane is free again once its item has ended. */
    const lanes = new Map(weeks.map(wk => {
      const ends = [], at = new Map();
      for (const it of shown.filter(i => multi(i) && i.date <= wk[6].date && i.end >= wk[0].date).sort(order)) {
        const free = ends.findIndex(e => e < it.date), k = free < 0 ? ends.length : free;
        ends[k] = it.end; at.set(it.key, k);
      }
      return [wk[0].date, at];
    }));
    const weekOf = day => lanes.get(weeks.find(wk => wk.some(x => x.date === day))[0].date);
    const fill = ({ date: day }, cell, head) => {
      const list = itemsOn(shown, day).sort(order), lane = weekOf(day);
      const sale = day < d.today ? d.salesByDay.get(day) : null;
      const sunday = new Date(day + 'T12:00:00Z').getUTCDay() === 0;
      /* a several-day item draws once per week row: on its first day, or on Sunday / the 1st when it carries over */
      const gap = () => h('span', { class: 'mo7-gap', 'aria-hidden': 'true' });
      const bar = (it, under) => {
        if (!(it.date === day || sunday || day === dates[0])) return gap();
        const sat = new Date(Date.parse(day + 'T12:00:00Z') + (6 - new Date(day + 'T12:00:00Z').getUTCDay()) * 864e5).toISOString().slice(0, 10);
        const stop = [it.end, sat, last].sort()[0];
        const n = Math.round((Date.parse(stop + 'T12:00:00Z') - Date.parse(day + 'T12:00:00Z')) / 864e5) + 1;
        const p = pill(it, { onOpen: openItem, drag: it.editable && it.date === day });
        if (n > 1 || under) { p.classList.add('span'); p.style.setProperty('--span', String(n)); }  /* one line high when a lane lies under it */
        if (it.date < day) p.classList.add('cont');
        return p;
      };
      cell.setAttribute('aria-label', dayName(day) + ': ' + (list.length ? list.length + ' going out' : 'nothing on'));
      if (!client) head.append(h('button', { type: 'button', class: 'mo7-add', 'aria-label': 'Add a date on ' + dayName(day), onclick: () => editSheet(null, day) }, ic('plus')));
      /* the lanes first (an empty one keeps its line), then the day's own things, three things in all */
      const bars = list.filter(it => multi(it) && lane.get(it.key) < 3), own = list.filter(it => !multi(it)).slice(0, 3 - bars.length);
      const rows = [];
      bars.forEach(it => { rows[lane.get(it.key)] = it; });
      cell.append(...Array.from(rows, (it, k) => (it ? bar(it, k < rows.length - 1) : gap())), ...own.map(it => pill(it, { onOpen: openItem, drag: it.editable })));
      const over = list.length - bars.length - own.length;
      if (over > 0) cell.append(h('button', { type: 'button', class: 'mo7-more', onclick: () => openDay(day) }, '+' + over + ' more'));
      if (okN(sale)) cell.append(h('span', { class: 'mo7-ft' }, short(sale) + ' sold'));
      if (!client) {
        cell.addEventListener('dragover', e => { e.preventDefault(); cell.classList.add('drop'); });
        cell.addEventListener('dragleave', () => cell.classList.remove('drop'));
        cell.addEventListener('drop', e => { e.preventDefault(); cell.classList.remove('drop'); const key = e.dataTransfer.getData('text/plain'); if (key) moveTo(key, day); });
      }
    };
    /* the phone: the month as a list of days that have something on */
    const rows = dates.flatMap(day => itemsOn(shown, day).filter(it => it.date === day)).map(it => row(it, { line: it.sub + (it.end && it.end !== it.date ? ', to ' + dayName(it.end).replace(/ /g, '\u00a0') : '') }));
    monthBox.replaceChildren(monthGrid7({ label: monthName(d.month) + ' calendar', weeks, today: d.today, onDay: openDay, fill }),
      dayList7(rows.length ? rows : [h('li', null, h('p', { class: 'pl7-note' }, 'Nothing on these layers this month.'))], { label: monthName(d.month) + ', day by day' }));
  }
  /* the same counts as the key under it, and written again with it (the planned sends arrive after the first paint) */
  const answer = () => {
    const n = counts();
    return Object.values(n).some(Boolean) ? `${n.sales + n.launches} ${n.sales + n.launches === 1 ? 'sale or launch' : 'sales and launches'}, ${n.sends} ${n.sends === 1 ? 'email or text' : 'emails and texts'}, ${n.social} social ${n.social === 1 ? 'post' : 'posts'} and ${n.ads} ${n.ads === 1 ? 'ad' : 'ads'} going live.` : 'Nothing is dated this month yet.';
  };
  const monthCard = monthCard7({ ...steps(d.month, d.today), cls: 'pl7-w12', actions: client ? [] : [btn('Add a date', { kind: 'primary', icon: 'plus', onClick: () => editSheet(null, d.month === d.today.slice(0, 7) ? d.today : d.month + '-01') })], sub: 'Sales, launches, sends, posts and ads on the days they happen.',
    answer: answer() });
  monthCard.append(keyBox, monthBox);
  if (!client) monthCard.append(h('p', { class: 'pl7-note' }, 'Drag a date you added to move it. Sends, social posts and ads come from Klaviyo, ' + APP_NAME + ' Social and the Production board.'));

  /* ---------- coming up ---------- */
  const nextCard = card({ title: 'Coming up', sub: 'What goes out in the next 14 days.', win: 'Today to ' + dayName(new Date(Date.parse(d.today + 'T12:00:00Z') + 14 * 864e5).toISOString().slice(0, 10)), cls: 'pl7-w12 pl7-next' });
  const nextBox = h('div', { class: 'pl7-end' });
  function drawNext() {
    const list = comingUp(items.filter(i => layers.has(i.layer)), d.today, 14);
    nextBox.style.setProperty('--half', Math.ceil(Math.min(10, list.length) / 2) || 1);
    nextBox.replaceChildren(list.length ? dayList7(list.slice(0, 10).map(it => row(it)))
      : stateBox({ kind: 'empty', title: 'Nothing goes out in the next 14 days', text: client ? '' : 'Add a date on the month above.' }));
  }
  nextCard.append(nextBox);

  /* ---------- how past sales did: only sales that ran (confirmed on the plan); numbers fill in after the first paint ---------- */
  const pastCard = card({ title: 'Past sales', cls: 'pl7-w12', sub: 'How each sale that ran did, read from the store over its dates.' });
  const pastBox = h('div');
  pastCard.append(pastBox);
  const drawPast = offers => {
    if (!offers.length) { pastBox.replaceChildren(stateBox({ kind: 'empty', title: 'No sale has ended yet in the dates read' })); return; }
    const waiting = offers.every(o => !o.result);
    const rows = offers.map(({ event: e, result: r }) => ({ name: e.name, dates: span(e.start, e.end) + (e.overlaps && e.overlaps.length ? ', shares days with ' + e.overlaps.join(' and ') : ''),
      sales: r && r.sales ? r.sales.value : null, mer: r && r.mer ? r.mer.value : null, read: !!r }));
    const best = rows.filter(r => okN(r.mer)).sort((a, b) => b.mer - a.mer)[0];
    const none = r => (r.read ? 'Not read' : 'Reading');
    pastBox.replaceChildren(...[best ? h('p', { class: 'l7-ans' }, `${best.name} ran the best Store MER at ${ratio(best.mer)}.`) : waiting ? h('p', { class: 'l7-ans' }, 'Reading the store numbers for each sale.') : null,
      table7({ cols: [{ key: 'name', label: 'Sale', sort: false, fmt: (v, r) => h('span', null, v, h('small', { style: 'display:block;color:var(--muted);font-size:var(--t1)' }, r.dates)) },
        { key: 'sales', label: 'Store sales', num: true, fmt: (v, r) => (okN(v) ? money(v) : none(r)), keep: true }, { key: 'mer', label: 'MER', num: true, fmt: (v, r) => (okN(v) ? ratio(v) : none(r)), keep: true }], rows }),
      rows.some(r => /shares days/.test(r.dates)) ? h('p', { class: 'pl7-note' }, 'Sales that share days each count those days.') : null].filter(Boolean));
  };
  drawPast(d.offers);

  drawMonth(); drawNext();
  page.append(planAsk('What goes out, and when?', client ? 'Sales, launches, emails, social posts and ads on one month.' : 'Sales, launches, emails, social posts and ads on one month. Add or move a date right here.'));
  const grid = h('div', { class: 'pl7-grid' }, monthCard, nextCard, pastCard);
  page.append(grid);
  /* Suggestions (the top switch): rule lines under the numbers, none in Data only */
  const sug = client ? [] : planSuggestions('calendar', { upcoming: comingUp(items, d.today, 14) }, { mode, money, ratio });
  if (sug.length) page.append(suggestCard(sug));
  const notes = h('div');
  page.append(notes);
  const note = t => notes.append(h('p', { class: 'pl7-note' }, t));
  if (d.cal.sendsError && !client) note('Emails and texts: Klaviyo did not answer (' + d.cal.sendsError + ').');
  if (d.fullError && !client) note('The getting-ready steps did not load (' + d.fullError + '). The dates are shown.');
  if (d.cardsError && !client) note('Ads going live did not load: ' + d.cardsError + '.');
  el.append(page);
  /* after the first paint: the getting-ready steps, the planned sends, the past sales' numbers */
  if (d.later) {
    d.later.full.then(f => {
      if (!page.isConnected) return;
      if (f.error) { if (!client) note('The getting-ready steps did not load (' + f.error + '). The dates are shown.'); return; }
      for (const e of d.cal.items) if (f.steps.has(e.key)) e.steps = f.steps.get(e.key);
      if (f.planned && f.planned.length) d.cal.sends = [...d.cal.sends, ...f.planned];
      redrawAll();
    });
    d.later.offers.then(o => { if (page.isConnected) drawPast(o); }).catch(() => {});
  }
}
