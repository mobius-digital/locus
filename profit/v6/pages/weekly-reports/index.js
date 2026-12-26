/* Agency > Weekly reports (the team, the new look only, 2026-12-21). The page's one question: is this brand's report
   ready to go to the client? One report owns the screen; the brands sit beside it, and the next one opens when it is sent.

   The glow panel is the week and THE CALL: every moment a line came from sits on it in time order; press one to land on
   its line. Under it the report reads the way the client will read it, and any words are typed over in place. Beside a
   line, for the team only: what was said and when. A learning nobody could tie to an ad shows the week's ads to pick from.
   Approve and send stays in view.

   Reads  GET /api/report-read/week?start= (account-health reportcall.js weekReports).
   Writes, through write.js only and only on a person's change or tap: read.parts (a changed line, saved when you leave
   it), then read.approve with the parts on the screen (panel.js makeActions approveSend / approveTeam, the same confirm
   and the same send as the Reports page). The client gets named fields only (partsmodel.js); quotes never leave here. */

import { h, ic } from '../../kit/v7-dom.js';
import { btn, stateChip, stateBox, skeleton7, toast7, sheet7, rise, menu } from '../../kit/v7.js';
import { confirm as confirmBox } from '../../kit/overlay.js';
import { numText } from '../../kit/number.js';
import { datesLabel } from '../../fmt.js';
import { isSample } from '../../data.js';
import { load } from '../../reads.js';
import { write, setWriter } from '../../write.js';
import { isV7 } from '../../look.js';
import { session } from '../../session.js';
import { makeActions, previewUrl, channelWords, MAX_READ } from '../reports/panel.js';
import { SAID } from '../reports/partsmodel.js';
import { weekStrip } from '../reports/parts7.js';
import { sampleWeek, sampleWrite } from './sample.js';
import { css } from './style.js';
import * as M from './model.js';

let EL = null, TICKET = 0, DATA = null, OPEN = null, START = null, WANT = null;
const SAVING = new Map();   // act -> the promise of its last save, so an approve never overtakes one
const LATER = new Map();    // act -> { id, fn }: a line just taken out waits for its Undo, so the server keeps its quote
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const calm = act => { const t = LATER.get(act); if (t) { clearTimeout(t.id); LATER.delete(act); } return !!t; };
const flush = act => { const t = LATER.get(act); if (calm(act)) t.fn(); };
const errText = e => (e && (e.message || e.error)) || String(e || '') || 'That did not work. Try again.';
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date());
const params = () => new URLSearchParams(String(location.hash).split('?')[1] || '');
function setParam(k, v) {
  const [path] = String(location.hash || '#/').split('?'), p = params();
  if (v) p.set(k, v); else p.delete(k);
  try { history.replaceState(history.state, '', location.pathname + location.search + path + (p.toString() ? '?' + p : '')); } catch {}
}

async function start() {
  for (const act of [...LATER.keys()]) flush(act);
  const my = ++TICKET;
  EL.replaceChildren(h('div', { class: 'l7 wa7' }, h('div', { class: 'l7-card' }, skeleton7('rows', { n: 5 }))));
  let r;
  try { r = isSample() ? { data: sampleWeek(START) } : await load('/api/report-read/week?start=' + encodeURIComponent(START), 'ah', { maxAge: 0, fresh: true }); } catch (e) { r = { data: null, error: errText(e) }; }
  if (my !== TICKET || !EL || !EL.isConnected) return;
  if (!r.data || !Array.isArray(r.data.reports)) { EL.replaceChildren(h('div', { class: 'l7 wa7' }, top(), stateBox({ kind: 'error', title: 'The reports did not load', text: errText(r.error), action: 'Try again', onAction: start }))); return; }
  DATA = r.data;
  const first = DATA.reports.find(x => x.act === WANT) || DATA.reports.find(x => M.stageOf(x) === 'open') || DATA.reports[0];
  OPEN = first ? first.act : null; WANT = null;
  paint(true);
}

/* ---------- the top: the week and what is left ---------- */
function top() {
  const latest = M.lastWeek(today());
  const step = (n, label, icon, off) => h('button', { type: 'button', class: 'l7-btn wa7-step', 'aria-label': label, disabled: off ? '' : null, onclick: () => { START = M.addDays(START, n * 7); setParam('start', START === latest ? null : START); start(); } }, ic(icon));
  return h('div', { class: 'wa7-top' },
    h('div', { class: 'wa7-week' }, step(-1, 'The week before', 'chevron-left'), h('h2', null, datesLabel(START, M.addDays(START, 6))), step(1, 'The week after', 'chevron-right', START >= latest)),
    DATA ? h('p', { class: 'wa7-count', role: 'status' }, M.countLine(DATA.reports)) : null);
}
const openBrand = () => DATA.reports.find(x => x.act === OPEN) || DATA.reports[0];
function paint(fresh) {
  if (!EL) return;
  const list = DATA.reports;
  const page = h('div', { class: 'l7 wa7' }, top());
  if (!list.length) page.append(stateBox({ kind: 'empty', title: 'No weekly reports for this week', text: 'They are drafted early Monday, after the week ends.' }));
  else { const r = openBrand(), l = letter(r); OPEN = r.act; page.append(h('div', { class: 'wa7-split' }, brands(), h('div', { class: 'wa7-main' }, l))); if (fresh) rise(l); }
  EL.replaceChildren(page);
}
const redraw = () => { const n = EL && EL.querySelector('.wa7-brands'); if (n) n.replaceWith(brands()); const c = EL && EL.querySelector('.wa7-count'); if (c) c.textContent = M.countLine(DATA.reports); const t = EL && EL.querySelector('.wa7-hst'); if (t) t.replaceWith(stateOf(openBrand())); };
/* open one brand: its report rises in, the page goes to its top, and the keyboard goes with it */
function openOne(act) {
  OPEN = act; setParam('act', act); paint(true);
  const l = EL.querySelector('.wa7-letter'), y = EL.querySelector('.wa7-split').getBoundingClientRect().top;
  if (y < 0) l.scrollIntoView({ block: 'start', behavior: still() ? 'auto' : 'smooth' });
  l.querySelector('h2').focus({ preventScroll: true });
  EL.querySelector('.wa7-b[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

/* ---------- the brands: one uniform line each ---------- */
const whole = (v, n) => numText(v, 'money', { cur: n.currency }).replace(/\.\d\d$/, '');
const change = n => (n.sales != null && n.sales_before ? Math.round((n.sales / n.sales_before - 1) * 100) : null);
const stateOf = r => { const s = M.STAGE[M.stageOf(r)]; return h('span', { class: 'wa7-hst' }, stateChip(M.stageOf(r) === 'open' ? null : s.tone, s.text, { arrow: false })); };
function brands() {
  return h('nav', { class: 'wa7-brands', 'aria-label': 'Brands' }, DATA.reports.map(r => {
    const st = M.stageOf(r), n = r.numbers || {}, on = r.act === OPEN, pct = change(n);
    return h('button', { type: 'button', class: 'wa7-b st-' + st, 'aria-current': on ? 'true' : null, onclick: () => { if (r.act !== OPEN) openOne(r.act); } },
      h('i', { class: 'wa7-dot', 'aria-hidden': 'true' }, st === 'sent' || st === 'approved' ? ic('check') : null),
      h('span', { class: 'wa7-b-t' }, h('b', null, r.name), h('small', null, M.STAGE[st].text)),
      h('span', { class: 'wa7-b-n' }, n.sales == null ? '' : whole(n.sales, n), pct == null ? null : h('small', null, (pct >= 0 ? 'Up ' : 'Down ') + Math.abs(pct) + '%')));
  }));
}

/* ---------- the letterhead: the week in one line, and the call it was written from. No glow: DESIGN.md 5i keeps that for a page about one number over time. ---------- */
const lineOf = (box, key) => box.querySelector(`[data-line="${CSS.escape(key)}"]`);
function land(el) {
  if (!el) return;
  el.scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' });
  el.classList.remove('lit'); void el.offsetWidth; el.classList.add('lit');
  setTimeout(() => el.classList.remove('lit'), 1800);
}
function callStrip(r, getBox) {
  const calls = M.moments(r.parts);
  return calls.map(c => { const span = c.at[c.at.length - 1].sec - c.at[0].sec || 1;
    return h('div', { class: 'wa7-call' }, h('p', null, h('b', null, c.call), h('span', null, ' Press a time to see the line it became.')),
      h('div', { class: 'wa7-tape' }, c.at.flatMap((m, i) => [i ? h('span', { class: 'wa7-gap', style: `flex-grow:${Math.max(.04, (m.sec - c.at[i - 1].sec) / span).toFixed(3)}` }) : null,
        h('button', { type: 'button', class: 'wa7-at l7-num', 'data-at': m.key, 'aria-label': `${m.at}: ${m.quote}`, onclick: () => { const el = lineOf(getBox(), m.key); land(el); el?.querySelector('textarea')?.focus({ preventScroll: true }); } }, m.at)]).filter(Boolean))); });
}
function head(r, getBox) {
  const n = r.numbers || {}, pct = change(n), strip = callStrip(r, getBox), from = M.fromLine(r);
  return h('section', { class: 'l7-card wa7-hero', 'aria-label': r.name + ', the week' }, [
    h('div', { class: 'wa7-hh' }, h('h2', { tabindex: '-1' }, r.name), stateOf(r)),
    n.sales == null ? h('p', { class: 'wa7-from' }, 'No numbers for this week yet.') : h('div', { class: 'wa7-hn' }, h('span', { class: 'l7-num wa7-sales' }, whole(n.sales, n)),
      h('span', { class: 'wa7-hs' }, h('span', null, 'Store sales'), pct == null ? null : stateChip(pct >= 0 ? 'good' : 'bad', `${pct >= 0 ? '+' : '-'}${Math.abs(pct)}% on last week`)),
      n.mer == null ? null : h('span', { class: 'wa7-hs mer' }, h('b', { class: 'l7-num' }, numText(n.mer, 'ratio')), h('span', null, 'Store MER'))),
    ...strip, strip.length && from.text.startsWith('Written from') ? null : h('p', { class: 'wa7-from' }, from.text),
  ].filter(Boolean));
}

/* A line you type over: it looks like the client's text and grows with it. */
function edit(value, { label, cls = '', max = 320, off, onInput, place = '' }) {
  const ta = h('textarea', { class: 'wa7-ed ' + cls, rows: '1', 'aria-label': label, maxlength: String(max), placeholder: place, disabled: off ? '' : null });
  ta.value = value || '';
  const grow = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
  ta.addEventListener('input', () => { grow(); onInput(ta.value); });
  if (cls !== 'wa7-sum') ta.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ta.blur(); } });
  requestAnimationFrame(grow);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(grow);
  return ta;
}
/* what was said, beside the line it became. Team only, never on the client's page. */
const said = x => (x.quote ? h('aside', { class: 'wa7-said', 'aria-label': 'From the call' }, x.at ? h('b', { class: 'l7-num' }, x.at) : null, h('q', null, x.quote)) : null);

/* ---------- which ad: the week's ads as pictures ---------- */
const adPic = (a, cls) => (a.thumb ? h('img', { class: cls, src: a.thumb, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer' }) : h('span', { class: cls + ' none' }, a.headline || a.name));
const sold = a => (a.orders != null ? `${Math.round(a.orders)} ${Math.round(a.orders) === 1 ? 'sale' : 'sales'}` : whole(a.spend || 0, {}) + ' spent');
function pickSheet(r, l, done) {
  const now = M.pickValue(l), rest = M.pickOptions(r).filter(o => !o.value.startsWith('ad:'));
  const take = v => { s.close(); done(v); };
  const s = sheet7({ title: 'Which ad is this about?', wide: true, body: h('div', { class: 'wa7-sheet' }, l.quote ? h('p', { class: 'wa7-sq' }, l.at ? h('b', { class: 'l7-num' }, l.at) : null, h('q', null, l.quote)) : null,
    h('div', { class: 'wa7-wall' }, (r.ads || []).map(a => h('button', { type: 'button', class: 'wa7-ad', 'aria-pressed': String(now === 'ad:' + a.ad_id), onclick: () => take('ad:' + a.ad_id) }, adPic(a, 'wa7-ad-p'), h('b', null, a.headline || a.name), h('small', null, `${sold(a)}, ${a.name}`)))),
    h('div', { class: 'wa7-else' }, h('h3', null, 'Or it is not about one ad'), rest.map(o => btn(o.label === 'The whole campaign' ? 'Campaign: ' + o.note : o.value ? o.label : 'No ad, no picture', { onClick: () => take(o.value) })))) });
}

function letter(r) {
  const week = START;   // a save that lands after a step to another week still goes to this one
  const st = M.stageOf(r), off = st === 'sent' || st === 'skipped', P = r.parts;
  const box = h('article', { class: 'wa7-letter', 'data-act': r.act, 'aria-label': r.name + ', the weekly report' });
  const state = h('span', { class: 'wa7-saved', role: 'status' });
  let dirty = false;
  const touch = () => { dirty = true; state.textContent = ''; };
  const save = () => {
    if (!dirty || off) return SAVING.get(r.act) || Promise.resolve();
    dirty = false; state.textContent = 'Saving...';
    calm(r.act);
    const p = (SAVING.get(r.act) || Promise.resolve()).catch(() => {}).then(() => write('read.parts', { act: r.act, period: 'weekly', start: week, text: r.text, parts: M.toSend(P) })).then(j => {
      if (j && j.error) throw new Error(j.error);
      state.textContent = 'Saved'; P.edited_at = P.edited_at || 'now'; r.rough = false;
      if (r.read_status === 'approved') { r.read_status = 'drafted'; redraw(); toast7({ text: `${r.name} needs a new approve: you changed it.` }); }
    });
    SAVING.set(r.act, p);
    p.catch(e => { dirty = true; state.textContent = 'Not saved: ' + errText(e); });
    return p;
  };
  /* saved when you leave a line; a pick, a mark or a removed line saves at once */
  box.addEventListener('focusout', e => { if (e.target.classList && e.target.classList.contains('wa7-ed')) save().catch(() => {}); });
  const again = () => { touch(); save().catch(() => {}); const n = letter(r); box.replaceWith(n); return n; };
  /* what else a line can do sits behind one button, so the words are the only thing on the page */
  const more = (what, items) => { if (off) return null; const b = h('button', { type: 'button', class: 'wa7-x', 'aria-label': 'More for: ' + (what || 'this line'), 'aria-haspopup': 'menu', 'aria-expanded': 'false', onclick: () => menu(b, { items: items.filter(Boolean), end: true }) }, ic('more')); return b; };
  const cut = (k, i) => ({ label: 'Leave this out', note: 'It stays off the client’s report', onPick: () => {
    const [x] = P[k].splice(i, 1);
    calm(r.act);
    LATER.set(r.act, { fn: () => { dirty = true; save().catch(e => toast7({ text: errText(e), tone: 'bad' })); }, id: setTimeout(() => flush(r.act), 7000) });
    box.replaceWith(letter(r));
    toast7({ text: 'Line taken out', undo: () => {
      P[k].splice(Math.min(i, P[k].length), 0, x);
      if (!calm(r.act)) { dirty = true; save().catch(e => toast7({ text: errText(e), tone: 'bad' })); }
      const b = EL && EL.querySelector(`.wa7-letter[data-act="${CSS.escape(r.act)}"]`);
      if (b) b.replaceWith(letter(r));
    } });
  } });
  const plus = (k, id, label, max) => (off || P[k].length >= max ? null : btn(label, { icon: 'plus', kind: 'quiet', onClick: () => { P[k].push({ id: M.newId(P[k], id), title: '', text: '', doing: '', sure: true, fresh: true }); const n = letter(r); box.replaceWith(n); const all = n.querySelectorAll(`[data-k="${k}"] .wa7-t`); all[all.length - 1]?.focus(); } }));

  box.append(head(r, () => box));
  if (r.questions && r.questions.length && st === 'open') box.append(h('div', { class: 'wa7-ask1' }, h('div', null, h('b', null, 'Settle this first'), h('p', null, r.questions.join(' '))), btn('Fix the summary', { onClick: () => { const t = box.querySelector('.wa7-sum'); land(t.closest('section')); t.focus({ preventScroll: true }); } })));

  const sec = (title, k, ...kids) => h('section', { class: 'wa7-sec s-' + k, 'data-k': k, 'aria-label': title }, h('h3', null, title), ...kids);
  box.append(h('div', { class: 'l7-card wa7-paper' },
    sec('Summary', 'summary', off ? null : h('p', { class: 'wa7-tip' }, ic('edit'), 'This is what the client reads. Press any words to change them.'), edit(r.text, { label: 'Summary', cls: 'wa7-sum', max: MAX_READ, off, place: 'What happened this week, in a few lines.', onInput: v => { r.text = v; touch(); } })),
    learned(), plan(), need(), last()));

  /* the picture column is one shape on every row: the ad, the number, or the ads to pick from */
  function learned() {
    if (off && !P.learnings.length) return null;
    const ads = new Map((r.ads || []).map(a => [String(a.ad_id), a]));
    const li = P.learnings.map((l, i) => {
      const a = l.ad_id ? ads.get(String(l.ad_id)) : null, ask = M.pickValue(l) === '?' && !off;
      const pick = v => { M.setPick(l, v); again(); }, openPick = () => pickSheet(r, l, pick);
      const slot = a ? h(off ? 'div' : 'button', { type: off ? null : 'button', class: 'wa7-pic', 'aria-label': off ? null : 'Change the ad. Now: ' + (a.headline || a.name), onclick: off ? null : openPick }, adPic(a, 'wa7-pic-i'), off ? null : h('span', { class: 'wa7-pic-o' }, 'Change'))
        : l.metric ? h('div', { class: 'wa7-pic num' }, h('span', { class: 'l7-num' }, l.metric.value), h('small', null, l.metric.label)) : ask ? null : off ? null : h('button', { type: 'button', class: 'wa7-pic add', onclick: openPick }, ic('plus'), 'Add an ad');
      const top = (r.ads || []).slice(0, 4);
      return h('li', { class: 'wa7-line' + (ask ? ' ask' : '') + (slot ? '' : ' nopic'), 'data-line': 'learnings:' + l.id }, slot,
        h('div', { class: 'wa7-words' }, edit(l.title, { label: 'What we learned', cls: 'wa7-t', max: 120, off, place: 'What we learned', onInput: x => { l.title = x; touch(); } }), edit(l.text, { label: 'The fact behind it', off, place: 'The fact behind it', onInput: x => { l.text = x; touch(); } }),
          a && l.metric ? h('p', { class: 'wa7-metric' }, h('b', { class: 'l7-num' }, l.metric.value), h('span', null, l.metric.label)) : null,
          more(l.title, [l.metric && { label: 'Take the number off', note: l.metric.value + ' ' + l.metric.label, onPick: () => { l.metric = null; again(); } },
            l.metric && !a && !ask && { label: 'Show an ad instead', onPick: openPick }, cut('learnings', i)])),
        said(l),
        ask ? h('div', { class: 'wa7-which', role: 'group', 'aria-label': 'Which ad is this about?' }, h('p', null, h('b', null, 'Which ad is this about?'), ' The call did not make it clear.'),
          h('div', null, top.map(x => h('button', { type: 'button', class: 'wa7-ad', onclick: () => pick('ad:' + x.ad_id) }, adPic(x, 'wa7-ad-p'), h('b', null, x.headline || x.name), h('small', null, sold(x))))),
          h('div', { class: 'wa7-whb' }, btn('See every ad', { onClick: openPick }), btn('Not about one ad', { onClick: () => pick('') }))) : null,
        h('div', { class: 'wa7-do' }, h('b', null, 'What we’re doing'), edit(l.doing, { label: 'What we’re doing', max: 240, off, place: 'What we’re doing about it', onInput: x => { l.doing = x; touch(); } })));
    });
    return sec('What we learned', 'learnings', li.length ? h('ol', { class: 'wa7-ls' }, li) : h('p', { class: 'l7-wn' }, 'Nothing yet. An empty list is left off the client’s report.'), plus('learnings', 'l', 'Add a learning', 3));
  }
  function lines(k, { step, what }) {
    return P[k].map((x, i) => h('li', { class: 'wa7-line two', 'data-line': k + ':' + x.id }, k === 'plan' ? h('i', { class: 'wr7-no', 'aria-hidden': 'true' }, i + 1) : h('i', { class: 'wa7-ring', 'aria-hidden': 'true' }),
      h('div', { class: 'wa7-words' }, edit(x.title, { label: what, cls: 'wa7-t', max: 120, off, place: step, onInput: v => { x.title = v; touch(); if (k === 'plan') redays(); } }), edit(x.text, { label: 'The detail', off, place: 'The detail', onInput: v => { x.text = v; touch(); if (k === 'plan') redays(); } }), more(x.title, [cut(k, i)])), said(x)));
  }
  /* the client sees the plan on its days, so the days follow the words as they are typed */
  function redays() { const w = box.querySelector('.wa7-wk'); if (w) w.replaceChildren(...[weekStrip(P.plan, M.addDays(START, 7))].filter(Boolean)); }
  function plan() {
    if (off && !P.plan.length) return null;
    const w = weekStrip(P.plan, M.addDays(START, 7));
    return sec('Plan for ' + datesLabel(M.addDays(START, 7), M.addDays(START, 13)), 'plan', h('div', { class: 'wa7-wk' }, w), P.plan.length ? h('ol', { class: 'wa7-ls' }, lines('plan', { step: 'One step', what: 'Plan' })) : h('p', { class: 'l7-wn' }, 'No plan yet. An empty plan is left off the client’s report.'), plus('plan', 'p', 'Add a step', 6));
  }
  function need() {
    if (off && !P.need.length) return null;
    return sec('What we need from you', 'need', P.need.length ? h('ul', { class: 'wa7-ls' }, lines('need', { step: 'One thing we need', what: 'What we need from you' })) : h('p', { class: 'l7-wn' }, 'Nothing.'), plus('need', 'n', 'Add something we need', 5));
  }
  function last() {
    return P.last.length ? sec('What we said last Monday', 'last', h('p', { class: 'wa7-tip' }, 'Mark what happened. A line with no mark stays off the client’s report.'),
      h('ul', { class: 'wa7-ls' }, P.last.map(x => h('li', { class: 'wa7-line last' }, h('b', null, x.title),
        h('div', { class: 'wa7-marks', role: 'group', 'aria-label': 'What happened to: ' + x.title }, Object.entries(SAID).map(([k, v]) => h('button', { type: 'button', class: 'wa7-mark', 'aria-pressed': String(x.status === k), disabled: off ? '' : null, onclick: () => { x.status = x.status === k ? null : k; again(); } }, v.text))),
        x.status ? edit(x.note, { label: 'What happened', max: 200, off, place: 'What happened, in a few words', onInput: v => { x.note = v; touch(); } }) : null)))) : null;
  }

  /* a line under the pointer or the keyboard lights its moment on the call */
  const light = (e, on) => { const k = e.target.closest && e.target.closest('[data-line]'); if (k) box.querySelector(`[data-at="${CSS.escape(k.dataset.line)}"]`)?.classList.toggle('on', on); };
  for (const [ev, on] of [['pointerover', true], ['pointerout', false], ['focusin', true], ['focusout', false]]) box.addEventListener(ev, e => light(e, on));
  box.append(foot(r, { st, off, save, state }));
  return box;
}

/* ---------- approve and send: panel.js's own actions, with the parts on the screen ---------- */
function foot(r, { st, off, save, state }) {
  const acts = makeActions({ act: r.act, period: 'weekly', start: START, confirm: o => confirmBox(o), channel: null,
    extra: () => ({ parts: M.toSend(r.parts), generated_at: r.generated_at || undefined }) });
  const err = h('p', { class: 'wa7-err', role: 'alert', hidden: '' });
  const wrap = h('div', { class: 'wa7-foot' });
  const run = fn => async () => {
    err.hidden = true;
    const all = wrap.querySelectorAll('button'); all.forEach(b => { b.disabled = true; });
    try { await fn(); } catch (e) { err.hidden = false; err.textContent = errText(e); if (e && e.answer && e.answer.approved) { r.read_status = 'approved'; } }
    finally { all.forEach(b => { b.disabled = false; }); }
  };
  const next = () => { const list = DATA.reports, i = list.indexOf(r); const n = [...list.slice(i + 1), ...list.slice(0, i)].find(x => M.stageOf(x) === 'open'); openOne(n ? n.act : r.act); };
  const go = run(async () => {
    await save();
    calm(r.act);   // the approve carries the lists as they are on the screen
    const j = r.has_client_channel ? await acts.approveSend(r.text) : await acts.approveTeam(r.text);
    if (j && j.cancelled) return;
    r.read_status = 'approved'; r.status = 'sent'; r.sent_at = new Date().toISOString();
    toast7({ text: r.has_client_channel ? `${r.name} is sent${j && j.sent && j.sent.channel ? ' to ' + channelWords(j.sent.channel) : ''}` : `${r.name} is posted in the team channel`, tone: 'good' });
    next();
  });
  const look = run(async () => { const w = window.open('', '_blank'); if (w) w.opener = null; try { const url = previewUrl(await acts.link(), 'weekly', START, { sample: isSample() }); if (!url) throw new Error('This brand has no client link yet.'); if (w) w.location.href = isSample() ? url + '&parts=1' : url; } catch (e) { if (w) w.close(); throw e; } });
  const picks = M.openPicks(r.parts), say = h('div', { class: 'wa7-f-l' });
  wrap.append(say);
  const see = () => btn('See the client’s page', { icon: 'eye', onClick: look });
  if (st === 'sent') { say.append(h('p', null, 'Sent. A sent report never changes.')); wrap.append(see()); }
  else if (off) say.append(h('p', null, 'Marked Not sending on the Reports page.'));
  else {
    say.append(picks ? h('span', { class: 'wa7-left' }, btn(picks === 1 ? '1 ad to pick' : picks + ' ads to pick', { onClick: () => land(EL.querySelector('.wa7-line.ask')) }), h('small', null, 'Or it goes out with no picture')) : h('p', { class: 'wa7-f-n' }, r.has_client_channel ? 'Goes to the client’s Slack channel' : 'Goes to the team channel'), state);
    if (st === 'approved') wrap.append(see());
    wrap.append(btn(r.has_client_channel ? 'Approve and send' : 'Approve and post to the team', { kind: 'yes', icon: 'send', onClick: go }));
  }
  wrap.append(err);
  return wrap;
}

export default {
  title: 'Weekly reports',
  controls: [],
  render(el, ctx) {
    ctx.setHead && ctx.setHead({ title: 'Weekly reports' });
    if (!isV7()) { el.replaceChildren(h('div', { class: 'plain-body' }, h('p', null, 'Weekly reports open in the new look. Turn it on from the top bar.'))); return; }
    const s = session() || {};
    if (s.role === 'client' || s.asClient) { el.replaceChildren(h('div', { class: 'l7' }, stateBox({ kind: 'noaccess', title: 'This screen is the team’s', text: 'Your own reports are under Reports.' }))); return; }
    css();
    if (isSample()) setWriter(sampleWrite);
    EL = el; DATA = null;
    const p = params(), at = p.get('start');
    START = /^\d{4}-\d{2}-\d{2}$/.test(at || '') ? at : M.lastWeek(today()); WANT = p.get('act');
    start();
  },
  cleanup() { for (const act of [...LATER.keys()]) flush(act); TICKET++; EL = null; if (isSample()) setWriter(null); },
};
