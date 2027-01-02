/* The v7 shared parts (profit/DESIGN.md, locked 2026-12-05). Every page rebuilt on the new look takes its parts
   from here, so a card, a chart tooltip or the AI card looks and moves the same everywhere. Styles: v7-system.css
   (section 3). How to use each part: kit/V7-PARTS.md.
     fig(value, fmt)            a number at display size, printed final from the first paint (lands with a short rise)
     card / tile / well         the three surfaces (card > tile or well; never a card in a card)
     stateChip(tone, text)      Good / Under goal / neutral pill
     heroPanel({...})           the glow panel with grain and the frosted glass (once per page)
     heroLine({...})            this period over the last, scrub for a crosshair and the tooltip
     aiCard({...})              the AI card: ember rim, "Suggested by <AI name>", reason, worth, Yes / Not now / Why
     barChart({...})            bars that brighten and never lift, quiet y-axis, ember best bar, scrub, pin
     stackBars({...})           stacked columns by series (a channel and its parts), same look and scrub as barChart
     showTip / hideTip          the one chart tooltip
     menu(anchor, {...})        one popover pick list
     sheet7({...})              side panel on a desk, bottom sheet on a phone (grabber, rubber band, flick)
     metricPop({...})           the metric pop-up (a sheet with the number, its window and its parts)
     cardLibrary({...})         the "Add a card" library (grouped, searchable, previews)
     rise(el)                   adds .in when it comes into view, which starts the bar and gauge grow-ins
     chip / seg / tabs7         filter chip, segmented control, tabs (all keyboard driven)
     table7({...})              a real <table>: sortable headers, totals row, stacked rows on a phone
     lineChart / stackBar / donut / funnel / heatmap / spark   the other chart types, all on the one tooltip
     stateBox / skeleton7 / loading7 / staleTag / relTime      empty, filtered, loading, error, no access (staleTag prints nothing)
     toast7({...})              a toast from its edge, 4s or more, role=status, Undo, swipe away
     field({...})               a labeled form field: input, select, date; checked when left; disabled says why
                                (a date opens the one calendar, kit/calendar.js; a range of dates is kit/dates.js datePicker)
     withTable(chart, table)    the Chart / Table switch every chart carries
     channelLines({...})        one line per channel (Meta, Google, Amazon, TikTok Shop...), one crosshair
     stateParam / byState       ?state=empty in the address shows that state on a card, for review
   Nothing here reads data or writes anywhere; pages pass what to draw. */

import { edgeFade } from './edgefade.js';
import { sheetTop, dragShut } from './sheettop.js';
import { calendar, iso, longDate } from './calendar.js';
import { h, ic, svgNode } from './v7-dom.js';
import { sourceLogo, SOURCE_IDS } from '../icons.js';
import { AI_NAME } from '../config.js';
import { changeOf, pillOf, ptsPillOf, rankShade, TREND_SPANS, TREND_GRAINS, cleanTrend } from './habits.js';

const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('still'); } catch { return false; } };
const phone = () => { try { return matchMedia('(max-width: 767px)').matches; } catch { return false; } };
const okN = v => v != null && isFinite(+v);
/* a phone's address bar sliding away is a resize too: only a change of width moves things */
function onWide(fn) { let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; fn(); } }); }
/* A floating part (tooltip, menu, sheet) takes the mode of the pane it was opened from, when the page shows a mode
   on one element (.l7-light / .l7-dark, the kit gallery); otherwise it follows the page. */
let LAST_PT = null;
if (typeof addEventListener !== 'undefined') addEventListener('pointerover', e => { LAST_PT = e.target; }, { passive: true, capture: true });
let LAST_PRESS = null;
try { document.addEventListener('pointerdown', e => { LAST_PRESS = e.target; }, true); } catch {}
function modeFrom(node, el) {
  if (!node || node === document.body || !node.closest) node = LAST_PRESS;
  const pane = node && node.closest ? node.closest('.l7-light, .l7-dark') : null;
  el.classList.toggle('l7-light', !!pane && pane.classList.contains('l7-light'));
  el.classList.toggle('l7-dark', !!pane && pane.classList.contains('l7-dark'));
}

/* ---------- arrival ---------- */
let IO = null;
const COUNTED = new Set(); // a figure counts up once per session: a redraw of the same number lands at once
/** Arrival. A chart is drawn at its full size from the first paint (a full-page shot, a print or a slow scroll never
    sees an empty chart, audit 2026-12-05). Only a chart that is on screen when it is first drawn is armed (.arm: bars at
    zero) and grows in as .in lands; one below the fold gets .in at once and is simply there when you reach it. */
export function rise(el, delay = 0) {
  if (!el) return el;
  el.classList.add('l7-rise');
  el.style.setProperty('--d', delay);
  if (reduced() || typeof IntersectionObserver === 'undefined' || typeof requestAnimationFrame === 'undefined') { el.classList.add('in'); return el; }
  let tries = 0;
  const check = () => {
    if (!el.isConnected) { if (++tries < 20) return requestAnimationFrame(check); el.classList.add('in'); return; }
    const r = el.getBoundingClientRect(), vh = innerHeight || 800;
    if (r.height > 0 && r.top < vh * 0.92 && r.bottom > 0 && !document.hidden) {
      el.classList.add('arm');
      if (!IO) IO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); IO.unobserve(e.target); e.target.dispatchEvent(new CustomEvent('l7:in')); } }), { rootMargin: '0px 0px -8% 0px' });
      requestAnimationFrame(() => IO.observe(el));
    } else { el.classList.add('in'); el.dispatchEvent(new CustomEvent('l7:in')); }
  };
  requestAnimationFrame(check);
  return el;
}

/* ---------- figures ---------- */
/** A number at display size. fmt(value) -> text. The final figure is printed from the first paint and never counts up
    from zero (a loading or half-counted state must never read 0 or a wrong number, audit 2026-12-05); it lands with a
    short rise the first time it is drawn. */
export function fig(value, fmt, { cls = '', label } = {}) {
  const final = okN(value) ? fmt(+value) : fmt(null);
  const key = (label || '') + '|' + final;
  const land = okN(value) && !reduced() && !COUNTED.has(key);
  if (land) COUNTED.add(key);
  return h('span', { class: 'l7-num ' + cls + (land ? ' l7-land' : ''), 'aria-label': label || null }, ...unitize(final));
}
/** '$1,234' -> currency mark + digits; '1.86x' / '40%' / '$12.4K' -> digits + unit; anything else stays one string.
    The text reads the same (textContent is unchanged); only the marks are drawn smaller. */
const UNIT_RX = /^([+\u2212-]?)([$\u20ac\u00a3]?)(\d[\d,]*(?:\.\d+)?)(x|%|[KMB])?$/;
/* a number with a word ('64 days', '4 of 6', 'Day 44'): the number leads and the word is a unit like any other */
const WORD_RX = /^([+\u2212-]?[$\u20ac\u00a3]?\d[\d,]*(?:\.\d+)?[xKM%]?)( (?:of \S+|[a-z]+(?: [a-z]+)?))$/, LEAD_RX = /^((?:Day|Week|Month|Year) )(\d+)$/;
export function unitize(s) {
  const w = typeof s === 'string' ? WORD_RX.exec(s) : null, l = typeof s === 'string' ? LEAD_RX.exec(s) : null;
  if (w) return [...unitize(w[1]), h('span', { class: 'u' }, w[2])];
  if (l) return [h('span', { class: 'u' }, l[1]), l[2]];
  const m = typeof s === 'string' ? UNIT_RX.exec(s) : null;
  if (!m || (!m[2] && !m[4])) return [s];
  return [m[1] ? h('span', { class: 'sg' }, m[1]) : null, m[2] ? h('span', { class: 'cur' }, m[2]) : null, m[3], m[4] ? h('span', { class: 'u' }, m[4]) : null].filter(x => x != null);
}

/* ---------- surfaces ---------- */
/** A card: title (t3), the window it covers, an answer line. Returns the element; append parts to it. */
/** A card. sub: the plain sentence under the title, what the card shows (DESIGN 5o: every card has one, or an answer).
    answer: the one-line read of the numbers. how: the "How it's calculated" fold at the foot of the card (a string, a
    list of strings, or { text, limits }); it always sits last, whatever the page appends after. */
/** "14 rows", "4 of 5 on": a count is small gray words, not a pill (a pill is a window or a state). "12 months" is a window. */
export const isCount7 = w => typeof w === 'string' && /^\d+ (of \d+ )?(?!(hour|day|week|month|year)s?\b)[a-z]/.test(w);
/** own: the card keeps its own dates whatever the date picker says (all order history, Klaviyo's last 90 days...). Its
    window pill then carries a lock and says so on hover, the way the top bar's locked pill does for a whole page. */
export function card({ title, win, answer, sub, how, cls = '', ai = false, head = null, id, own = false } = {}) {
  const el = h('section', { class: 'l7-card' + (ai ? ' l7-ai' : '') + (cls ? ' ' + cls : ''), 'aria-label': typeof title === 'string' ? title : null, id: id || null });
  const winEl = !win ? null : own
    ? h('span', { class: 'l7-win l7-own', title: 'Not the dates at the top: this card always reads ' + (typeof win === 'string' ? win.charAt(0).toLowerCase() + win.slice(1) : 'its own dates') + '.' }, ic('lock'), h('span', null, win))
    : h('span', { class: 'l7-win' + (isCount7(win) ? ' l7-cnt' : '') }, win);
  if (title || win || head) el.append(h('div', { class: 'l7-card-h' }, typeof title === 'string' || (title && title.classList && title.classList.contains('l7-ai-mark')) ? h('h2', null, title) : title, head, winEl));
  if (sub) el.append(h('p', { class: 'l7-csub' }, sub));
  if (answer) el.append(h('p', { class: 'l7-ans' }, answer));
  if (how) {
    /* the fold is the last child in the DOM too (reading and tab order), not only by CSS order: whatever the page
       appends later goes in before it */
    const fold = howFold7(how), add = el.append.bind(el);
    add(fold);
    el.append = (...kids) => { fold.remove(); add(...kids, fold); };
  }
  return el;
}

/* ---------- card habits (DESIGN 5o, Hiro game plan step 9): the sentence, the change pill with its vs line, rank
   shading and the How it's calculated fold. The math is kit/habits.js; these draw it. ---------- */
const howBody = how => {
  if (how && how.nodeType) return [how];
  if (Array.isArray(how)) { const l = how.filter(Boolean); return l.length > 1 ? [h('ul', null, l.map(x => h('li', null, x)))] : l.map(x => h('p', null, x)); }
  if (how && typeof how === 'object') return [how.text ? h('p', null, how.text) : null, ...(how.lines ? [h('ul', null, how.lines.filter(Boolean).map(x => h('li', null, x)))] : []),
    how.limits ? h('p', { class: 'l7-how-lim' }, h('b', null, 'Limits. '), [].concat(how.limits).filter(Boolean).join(' ')) : null].filter(Boolean);
  return [h('p', null, String(how))];
};
/** The "How it's calculated" fold: a plain paragraph and the honest limits. Closed until asked. */
export function howFold7(how, { label = 'How it’s calculated' } = {}) {
  return h('details', { class: 'l7-how' }, h('summary', null, label), h('div', { class: 'l7-how-b' }, ...howBody(how)));
}
/** The change pill and the line beside it: "Up 12%  vs $14K the period before". fmt prints the before number. pts:
    a rate, said in points. lowBetter: a cost. neutral: spend, no good or bad. Nothing before: says so, no pill. */
/* change and better: the read's own compare (metrics.js compareOf deltaPct and better: true, false or null). When given,
   they win: the arrow from change, the tone from better, no tone when better is null (spend, or no direction). */
export function vsLine(now, before, { fmt = v => String(v), lowBetter = false, neutral = false, pts = false, word = 'the period before', change, better } = {}) {
  let p = pts ? ptsPillOf(now, before, { lowBetter, neutral }) : pillOf(change !== undefined ? change : changeOf(now, before), { lowBetter, neutral });
  if (p && better !== undefined) p = { words: p.words, tone: p.words === 'Flat' || better == null ? null : better ? 'good' : 'worse' };
  const has = before != null && before !== '' && isFinite(+before);
  if (!p) return h('div', { class: 'l7-vs' }, h('span', null, has ? 'vs ' + fmt(before) + ' ' + word : 'Nothing to compare with ' + word));
  return h('div', { class: 'l7-vs' }, stateChip(p.tone, p.words), h('span', null, 'vs ' + fmt(before) + ' ' + word));
}
/** A change that is already worked out: the pill, and what it is against beside it. d is a whole percent (12 = up 12%). */
export function vsPart(d, against, { good = 'up' } = {}) {
  if (d == null || !isFinite(d)) return null;
  const n = Math.round(d), tone = !n || good === 'none' ? null : (n > 0) === (good === 'up') ? 'good' : 'worse';
  return h('span', { class: 'l7-vs' }, stateChip(tone, n ? (n > 0 ? 'Up ' : 'Down ') + Math.abs(n).toLocaleString('en-US') + '%' : 'Flat'), against ? h('span', null, against) : null);
}
/** A state and the words that explain it, beside it: the pill never holds a sentence (DESIGN 5e). */
export const stateNote = (tone, state, words) => h('span', { class: 'l7-vs' }, stateChip(tone, state), words ? h('span', null, words) : null);
/** A table that stacks on a phone or in a narrow card: the name on its own line, its numbers in n even columns under it. */
export const stackCols = (t, n) => { t.classList.add('l7-stk'); t.style.setProperty('--n', String(n)); return t; };
/** A cell's words on its rank shade, 0 (none) to 4 (best in its column). */
export const shadeCell = (text, level) => h('span', { class: 'l7-rk s' + (level || 0) }, text);
/** The key above a shaded table: what dark means. low: a column where the lowest is best is in the table. more: dark means
    more, not better (people, orders). after: words that finish the line (who wins, what the row is). */
export function shadeKey({ low = false, more = false, within = 'its column', after = '' } = {}) {
  return h('p', { class: 'l7-shkey' }, h('i', { class: 's1', 'aria-hidden': 'true' }), h('i', { class: 's4', 'aria-hidden': 'true' }),
    h('span', null, 'A stronger shade is ' + (more ? 'more' : 'better') + ' within ' + within + (low ? ' (for a cost, the lowest is strongest)' : '') + '.' + (after ? ' ' + after : '')));
}

/** The over time window, a control of its own (Hiro's "Over time charts"): how far back a chart reaches (Match the
    dates, Last 90 days, Last 12 months) and its grain (Auto, Day, Week, Month). value: { span, grain }; onChange(next).
    spans: the span ids this chart can read (the rest are left out, never shown and refused). */
export function trendControl({ value, onChange, spans = TREND_SPANS.map(s => s.id), grains = TREND_GRAINS.map(g => g.id) } = {}) {
  let v = cleanTrend(value);
  const SP = TREND_SPANS.filter(s => spans.includes(s.id)), GR = TREND_GRAINS.filter(g => grains.includes(g.id));
  const box = h('div', { class: 'l7-trend', role: 'group', 'aria-label': 'Over time window' });
  const cur = () => ({ sp: SP.find(s => s.id === v.span) || SP[0], gr: GR.find(g => g.id === v.grain) || GR[0] });
  const grainText = gr => (gr.id === 'auto' ? 'Auto grouping' : 'By ' + gr.label.toLowerCase());
  const set = next => { v = cleanTrend({ ...v, ...next }); paint(); onChange && onChange(v); };
  /* the chips are made once and only their words change, so focus stays on the chip after a pick */
  const a = chip(cur().sp.short, { menu: true, icon: 'calendar', onClick: b => menu(b, { title: 'Over time', note: 'Only this chart. The dates at the top stay as they are.',
    items: SP.map(s => ({ label: s.label, checked: s.id === cur().sp.id, onPick: () => set({ span: s.id }) })) }) });
  const g = GR.length > 1 ? chip(grainText(cur().gr), { menu: true, onClick: b => menu(b, { title: 'Group by',
    items: GR.map(x => ({ label: x.label, note: x.id === 'auto' ? 'Days up to 60 days, then weeks, then months' : null, checked: x.id === cur().gr.id, onPick: () => set({ grain: x.id }) })) }) }) : null;
  const words = (b, t) => { const lab = [...b.children].find(x => x && x.tagName === 'SPAN' && x.textContent !== ''); if (lab) lab.textContent = t; };
  const paint = () => {
    const { sp, gr } = cur();
    words(a, sp.short); a.setAttribute('aria-label', 'Over time: ' + sp.label + '. Change how far back the chart reaches');
    if (g) { words(g, grainText(gr)); g.setAttribute('aria-label', 'Group by: ' + gr.label); }
  };
  paint();
  box.append(a, ...(g ? [g] : []));
  return box;
}
/** A tile: label, number, window. onClick makes it a button (everything with a number is touchable). */
/** Where a number comes from, as a small badge: 'shopify', 'meta', 'google', 'tw' (Triple Whale), 'klaviyo', 'amazon', 'tts'. */
export const SOURCES = { shopify: 'Shopify', meta: 'Meta', google: 'Google', tiktok: 'TikTok', tw: 'Triple Whale', klaviyo: 'Klaviyo', amazon: 'Amazon', tts: 'TikTok Shop' };
/* the short word a phone shows, so the source is never color alone */
export const SOURCE_SHORT = { tw: 'TW', tts: 'TikTok', klaviyo: 'Klaviyo', shopify: 'Shopify', amazon: 'Amazon' };
const LOGO_ID = { tw: 'triple_whale', tts: 'tiktok' };
const srcMark = src => { const id = LOGO_ID[src] || src; const t = document.createElement('template'); t.innerHTML = sourceLogo(id, 14); return t.content.firstChild; };
/** A channel's mark for a 20px box: its logo, the envelope for email, or its color square when it has no logo (direct, other). id or name. */
export const channelMark = c => { const id = String(c || '').toLowerCase().replace(/ ads$/, '').replace(/\s+/g, '_');
  return id === 'email' || id === 'klaviyo' ? h('span', { class: 'l7-nm-e' }, ic('mail')) : PLATFORM[id] !== 'var(--direct)' && SOURCE_IDS.includes(id) ? srcMark(id) : h('span', { class: 'l7-nm-d', style: `background:${channelColor(id)}` }); };
export const srcBadge = src => (src ? h('span', { class: 'l7-src s-' + src, title: 'From ' + (SOURCES[src] || src) }, h('i', { 'aria-hidden': 'true' }), srcMark(src), h('span', { class: 'l7-src-l' }, SOURCES[src] || src), h('span', { class: 'l7-src-s', 'aria-hidden': 'true' }, SOURCE_SHORT[src] || SOURCES[src] || src)) : null);
/* vs: { before, now, fmt, lowBetter, neutral, pts, word } draws the change pill and "vs X the period before" under the
   number (DESIGN 5o); now and fmt default to the tile's own. */
export function tile({ label, value, fmt, text, win, sub, onClick, cls = '', aria, src, vs } = {}) {
  const vsEl = vs ? vsLine(vs.now !== undefined ? vs.now : value, vs.before, { ...vs, fmt: vs.fmt || fmt || (x => String(x)) }) : null;
  const kids = [h('div', { class: 'l7-lbl' }, h('span', null, label), srcBadge(src)), text != null ? h('span', { class: 'l7-num' }, ...unitize(text)) : fig(value, fmt), vsEl, sub || null, win ? h('div', { class: 'l7-wn' }, win) : null];
  return onClick ? h('button', { type: 'button', class: 'l7-tile ' + cls, 'aria-label': aria || null, onclick: onClick }, ...kids) : h('div', { class: 'l7-tile ' + cls }, ...kids);
}
export const well = (cls, ...kids) => h('div', { class: 'l7-well' + (cls ? ' ' + cls : '') }, ...kids);
/** good | bad | worse | done | null, with its words. good (green) = above a goal, or a move the right way, and nothing else; bad (red) = under goal, money lost, broken; worse (ink) = only moved the wrong way; done = a job that is finished or running as it should (Sent, Live, Connected): the neutral pill with a check, never green. Color is never the only signal: the words say it too. A move (Up, Above, Under...)
    carries an arrow the way the words point; a state (Out of stock, Late, Biggest leak) points nowhere, so it has none. */
export function stateChip(tone, text, { arrow = true } = {}) {
  const t = text && typeof text === 'object' ? text.textContent : String(text || ''), dirIc = /^(up|above|over)\b/i.test(t) ? 'arrow-up' : /^(down|under|below)\b/i.test(t) ? 'arrow-down' : null;
  return h('span', { class: 'l7-state' + (tone && tone !== 'done' ? ' ' + tone : '') }, tone === 'done' ? ic('check') : dirIc && arrow ? ic(dirIc) : null, typeof text === 'string' ? h('bdi', null, text) : text);
}
/** The words for a number against its goal, the same four on every page, so each has one color for good (DESIGN 5i):
    a number that should be high is Above goal (green) or Below goal (red); a cost is Under goal (green) or Over goal (red). */
export const goalWord = (ok, low) => (low ? (ok ? 'Under goal' : 'Over goal') : ok ? 'Above goal' : 'Below goal');
/** A table's number against its goal: the arrow, the color and the word for a screen reader. tone: good | bad | null. */
export const goalCell = (text, tone, low) => (tone !== 'good' && tone !== 'bad' ? text : h('span', { class: 'l7-gc l7-t-' + tone, title: goalWord(tone === 'good', low) },
  ic((tone === 'good') !== !!low ? 'arrow-up' : 'arrow-down'), text, h('span', { class: 'l7-sr' }, ', ' + goalWord(tone === 'good', low).toLowerCase())));
/** A cell with no number is a dash, never a hole. Words are left alone, and so is a column that says blank: true. */
const orDash = (c, out) => (c.num && !c.ctl && !c.blank && (out == null || out === '') ? h('span', { class: 'l7-nil' }, '-') : out);
/** The one on / off switch (DESIGN 3): on is ink, never ember. size: '' (44 by 26, a setting) or 'sm' (30 by 18, a table
    row or a bar). onChange(next) may return a promise; the switch moves only when it does not answer false. */
export function switch7({ on, label, onChange, disabled = false, size = '', cls = '' } = {}) {
  const b = h('button', { type: 'button', role: 'switch', class: 'l7-switch' + (size ? ' ' + size : '') + (cls ? ' ' + cls : ''), 'aria-checked': String(!!on), 'aria-label': label, disabled: disabled ? '' : null });
  b.addEventListener('click', async () => { if (b.disabled) return; const next = b.getAttribute('aria-checked') !== 'true'; const ok = onChange ? await onChange(next) : true; if (ok !== false) b.setAttribute('aria-checked', String(next)); });
  return b;
}
/** A platform's color (DESIGN 2), the same on every page. A platform not named here has none: it stays gray. */
export const PLATFORM = { meta: 'var(--meta)', google: 'var(--google)', tiktok: 'var(--tiktok-c)', amazon: 'var(--amz)', klaviyo: 'var(--email)', attentive: 'var(--email)', email: 'var(--email)', sms: 'var(--email)', 
  /* every sale no ad or email was credited with is one color on every page, whatever the read calls it */
  direct: 'var(--direct)', organic: 'var(--direct)', none: 'var(--direct)', own: 'var(--direct)' };
/** Two measures on one chart (sales against spend) are ink and gray: a platform's color is for money split by platform. */
export const MEASURE = { sales: 'var(--ink)', spend: 'var(--muted)' };
export const channelColor = id => PLATFORM[id] || 'var(--muted)';
/** A channel in a table: its logo and its name, the same on Home, Ads and the reports. A channel with no logo (direct,
    other ads) wears its color as a dot. */
export function channelCell({ id, label, sub } = {}) {
  /* email is an envelope in its color: the row holds whichever tool the brand sends with */
  const lg = id === 'email' ? h('span', { class: 'l7-nm-e' }, ic('mail')) : PLATFORM[id] !== 'var(--direct)' && SOURCE_IDS.includes(id) ? srcMark(id) : null;
  return nameCell({ mark: lg, color: lg ? null : channelColor(id), label, sub });
}
/** An empty cell in a channel table: 'Not paid' once, under Ad spend; every other cell that cannot exist is a quiet dash
    that says why when you point at it. */
export const noVal = (why = 'Does not apply', word = '') => (word ? h('span', { class: 'l7-nil' }, word) : h('span', { class: 'l7-dash', title: why, 'aria-label': why }, '-'));
/** The one stepper (DESIGN 3): back, what is on screen, forward. A day, a week and a month all step the same way.
    prev / next: { label (said by a screen reader), href or onClick, off (nothing further that way) }. */
export function dateStep7({ label = 'Dates', text, prev, next, tag = 'b' } = {}) {
  const arrow = (x, icon) => {
    const o = x || { off: true };
    if (o.href && !o.off) return h('a', { class: 'l7-stepb', href: o.href, 'aria-label': o.label, onclick: o.onClick || null }, ic(icon));
    if (o.onClick) return h('button', { type: 'button', class: 'l7-stepb', 'aria-label': o.label, disabled: o.off ? '' : null, onclick: o.onClick }, ic(icon));
    return h('span', { class: 'l7-stepb off', 'aria-hidden': 'true' }, ic(icon));
  };
  return h('span', { class: 'l7-step', role: 'group', 'aria-label': label }, arrow(prev, 'chevron-left'), h(tag, null, text), arrow(next, 'chevron-right'));
}
/** A change inside a table cell: the pill's words and colors with no pill round them (a column of pills is a wall of pills).
    d is a fraction (.14 = up 14%). good: 'up' (default), 'down' (a cost) or 'none' (spend: a fact, never good or bad). */
export function moveCell(d, { good = 'up' } = {}) {
  if (d == null || !isFinite(d)) return '';
  const flat = Math.abs(d) < .005, tone = flat || good === 'none' ? '' : (d > 0) === (good === 'up') ? ' good' : ' worse';
  return h('span', { class: 'l7-mvc' + tone }, flat ? 'Same' : [ic(d > 0 ? 'arrow-up' : 'arrow-down'), h('span', { class: 'vh' }, d > 0 ? 'Up ' : 'Down '), Math.round(Math.abs(d) * 100) + '%']);
}
/* icon leads the words; next: true puts an arrow AFTER them, for a button that goes somewhere else (an arrow before the
   words is a fold that opens in place) */
export const btn = (label, { kind = '', onClick, aria, icon, next, disabled } = {}) => {
  const b = h('button', { type: 'button', class: 'l7-btn' + (kind ? ' ' + kind : ''), 'aria-label': aria || null, disabled: disabled ? '' : null }, icon ? ic(icon) : null, label ? h('span', null, label) : null, next ? ic('chevron-right') : null);
  if (onClick) b.addEventListener('click', onClick);
  return b;
};

/* ---------- the one chart tooltip ---------- */
let TIP = null, TIP_HUSH = false, PT_AT = null;
function tipEl() {
  if (!TIP) {
    TIP = h('div', { class: 'l7-tip', role: 'status', 'aria-live': 'polite' }); document.body.append(TIP);
    /* a tooltip never outlives its page or a scroll (the pointer may not move after a route change) */
    addEventListener('hashchange', hideTip);
    /* after a scroll the browser replays a mouse move at the same spot: only a move to a new spot brings the tip back */
    addEventListener('scroll', () => { TIP_HUSH = PT_AT ? PT_AT.slice() : true; hideTip(); }, { passive: true, capture: true });
    addEventListener('pointermove', e => { PT_AT = [e.clientX, e.clientY]; if (TIP_HUSH && (TIP_HUSH === true || Math.abs(e.clientX - TIP_HUSH[0]) + Math.abs(e.clientY - TIP_HUSH[1]) > 2)) TIP_HUSH = false; }, { passive: true, capture: true });
    addEventListener('keydown', () => { TIP_HUSH = false; }, { capture: true });
    addEventListener('pointerdown', e => { TIP_HUSH = false; if (e.pointerType !== 'mouse') hideTip(); }, { passive: true, capture: true });
    addEventListener('blur', hideTip); document.addEventListener('visibilitychange', hideTip);
  }
  return TIP;
}
/** Show the tooltip beside a point (x, y in viewport px). parts: { t: title, v: value, s: sub, rows: [{ name, value,
    on, cmp }] } (rows: more than one number at this point; on = the one the bar draws, cmp = the days before). */
export function showTip(x, y, { t, v, s, rows } = {}) {
  const el = tipEl();
  if (TIP_HUSH) return;
  el.replaceChildren(t ? h('div', { class: 'tt' }, t) : '', v != null ? h('div', { class: 'tv' }, v) : '',
    rows && rows.length ? h('dl', { class: 'tr' }, rows.map(r => h('div', { class: r.on ? 'on' : r.cmp ? 'cmp' : '' }, h('dt', null, r.name), h('dd', null, r.value == null ? 'No data' : r.value)))) : '', s ? h('div', { class: 'ts' }, s) : '');
  modeFrom(document.activeElement && document.activeElement !== document.body && document.activeElement.closest && document.activeElement.closest('.l7-light, .l7-dark') && !LAST_PT?.closest?.('.l7-light, .l7-dark') ? document.activeElement : LAST_PT, el);
  el.classList.add('on');
  const w = el.offsetWidth, ht = el.offsetHeight, vw = innerWidth;
  let left = x - w / 2, top = y - ht - 14;
  if (top < 8) top = y + 18;
  left = Math.max(8, Math.min(vw - w - 8, left));
  el.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`;
}
const tipOn = () => !!(TIP && TIP.classList.contains('on'));
export function hideTip() { if (TIP) TIP.classList.remove('on'); }

/* ---------- bars ---------- */
/** A niceish top for a y-axis: 1, 2, 2.5 or 5 times a power of ten above the highest value. */
export function niceTop(v) {
  if (!(v > 0)) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}
/** Bars. points: [{ label, sub, value, prev, next, tip: {t, v, s} }]. axis(v) -> short y label ($5K).
    best: ember on the highest real bar with a flag. inWell: drawn in a well. onPick(i, point, anchorEl). */
/** x labels that never run together: shows every Nth label (at least `base`), N grown until the longest label fits its
    share of the width, so the steps between them are even, and the steps are counted from the marked bar, which always has
    its label. The last label joins them only when it stands 24px or more clear of the one before it. */
function fitLabels(xl, points, base = 1, keep = -1) {
  const n = points.length, spans = [...xl.children];
  const longest = Math.max(1, ...points.map(p => Math.max(String(p.label || '').length, String(p.sub || '').length))), wide = longest * 6.6;
  const apply = () => {
    const w = xl.clientWidth || 0;
    const colW = w > 0 ? w / n : 1e9, need = wide + 10;
    const every = Math.max(base, Math.ceil(need / colW));
    const from = keep >= 0 && keep < n ? keep % every : 0;
    let lastShown = -1;
    spans.forEach((sp, i) => { const on = i % every === from; sp.style.visibility = on ? '' : 'hidden'; if (on) lastShown = i; });
    if (n > 1 && (n - 1 - lastShown) * colW - wide >= 24) spans[n - 1].style.visibility = '';
  };
  apply();
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(apply).observe(xl);
}

/** The x labels under a line (one point per label, edge to edge): even steps, as many as fit, each
    centered on its own point; the last shows only when it stands 24px clear of the one before it. */
function lineTicks(labels, most = 7) {
  const n = labels.length, wide = Math.max(1, ...labels.map(l => String(l || '').length)) * 6.6;
  const xl = h('div', { class: 'l7-hsx at', 'aria-hidden': 'true' });
  const draw = () => {
    const w = xl.clientWidth || 640, stepW = n > 1 ? w / (n - 1) : w;
    const every = Math.max(1, Math.ceil((n - 1) / (most - 1)), Math.ceil((wide + 24) / stepW)), at = [];
    for (let i = 0; i < n; i += every) at.push(i);
    const end = at[at.length - 1];
    if (n > 1 && end !== n - 1 && (n - 1 - end) * stepW - wide >= 24) at.push(n - 1);
    xl.replaceChildren(...at.map(i => h('span', { style: `left:${n > 1 ? ((i / (n - 1)) * 100).toFixed(2) : 0}%` }, labels[i] || '')));
  };
  draw();
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(draw).observe(xl);
  return xl;
}
/** twoHours(list, join): on a phone 24 bars by the hour are hairlines, so two hours share one bar. join(a, b) makes the one
    row of two (b is missing when the day stops at an odd hour). A wider screen, or a short day, keeps its hours. */
export const twoHours = (list, join) => (phone() && list.length > 12 ? list.reduce((out, a, i) => { if (i % 2 === 0) out.push(join(a, list[i + 1])); return out; }, []) : list);

/* five bars or fewer: 160px a bar, from the left, the rest of the card stays empty (DESIGN 5g, v7-system.css ".fewb") */
const fewBars = (wrap, n, each = 160) => { if (n > 0 && n <= 5) { wrap.classList.add('fewb'); wrap.style.setProperty('--cap', n * each + 'px'); } return wrap; };

export function barChart({ points = [], axis = v => String(v), legend = null, best = true, bestLabel = 'Best day', bestAt = null, markAt = null, inWell = false, onPick, height, labelEvery, goal = null, values = null } = {}) {
  const n = points.length;
  const vals = points.map(p => (okN(p.value) ? +p.value : 0)), prevs = points.map(p => (okN(p.prev) ? +p.prev : 0));
  const top = niceTop(Math.max(...vals, ...(n <= 14 ? prevs : [0]), goal && okN(goal.value) ? +goal.value * 1.08 : 0, 0));
  /* bestAt: the best bar when it is not simply the tallest (ember). markAt: the bar the page is talking about, day 90 on
     a value curve: a place, not a win, so it is ink (DESIGN 2). */
  const mi = Number.isInteger(markAt) && markAt >= 0 && markAt < n ? markAt : -1;
  const bi = mi >= 0 ? mi : Number.isInteger(bestAt) && bestAt >= 0 && bestAt < n ? bestAt : best ? vals.reduce((bI, v, i) => (!points[i].next && v > (vals[bI] ?? -1) ? i : bI), -1) : -1;
  const wrap = fewBars(h('div', { class: 'l7-bars' + (inWell ? ' in-well' : '') }), n);
  /* the goal line's words stand in the key, where no bar can cross them */
  const goalKey = goal && okN(goal.value) && top > 0 ? h('span', null, h('i', { class: 'gl' }), goal.label || axis(+goal.value)) : null;
  if (legend || goalKey) wrap.append(h('div', { class: 'l7-legend' }, legend, goalKey));
  const plot = h('div', { class: 'l7-plot' });
  if (height) plot.style.height = height + 'px';
  const grid = h('div', { class: 'l7-grid', 'aria-hidden': 'true' },
    [0, .5, 1].map(f => h('div', { class: 'l7-gl' + (f === 0 ? ' base' : ''), style: `bottom:${f * 100}%` }, h('span', null, axis(top * f)))));
  const cols = h('div', { class: 'l7-cols' + (n > 45 ? ' thin' : n > 20 ? ' mid' : ''), role: 'list', style: `grid-template-columns:repeat(${n},minmax(0,1fr))` });
  const colEls = points.map((p, i) => {
    const hpct = top > 0 ? (vals[i] / top) * 100 : 0;
    const ppct = top > 0 && okN(p.prev) && n <= 14 ? (prevs[i] / top) * 100 : null;
    const c = h('button', { type: 'button', role: 'listitem', class: 'l7-col' + (i === mi ? ' mark' : i === bi ? ' best' : '') + (p.next ? ' next' : '') + (ppct != null && ppct < hpct ? ' up' : ''),
      style: `--h:${hpct.toFixed(2)}%;--i:${Math.min(i, 30)}` + (ppct != null ? `;--p:${ppct.toFixed(2)}%` : ''),
      'aria-label': p.tip ? [p.tip.t, p.tip.v, ...(p.tip.rows || []).map(r => r.name + ' ' + (r.value == null ? 'no data' : r.value)), p.tip.s].filter(Boolean).join(', ') : p.label },
      h('span', { class: 'l7-bw' }, h('span', { class: 'l7-bar' })),
      ppct != null ? h('span', { class: 'l7-prev', 'aria-hidden': 'true' }) : null,
      i === bi && bestLabel && n <= 40 ? h('span', { class: 'l7-flag', 'aria-hidden': 'true' }, bestLabel) : null,
      /* values: each bar's number printed on top (a page that is read, not hovered: a sent report); the marked bar
         carries its flag instead */
      values && i !== bi && n <= 12 && okN(p.value) ? h('span', { class: 'l7-val', 'aria-hidden': 'true' }, values(+p.value)) : null);
    return c;
  });
  cols.append(...colEls);
  /* a goal line (cost to win, a target): dashed ink across the plot, named in the key; above it reads as over
     the line. Never color: the bars keep their own look. */
  const goalEl = goal && okN(goal.value) && top > 0 ? h('div', { class: 'l7-goal', style: `bottom:${((+goal.value / top) * 100).toFixed(2)}%`, 'aria-hidden': 'true' }) : null;
  const lvl = h('div', { class: 'l7-lvl', 'aria-hidden': 'true' });
  plot.append(grid, cols, lvl);
  if (goalEl) plot.append(goalEl);
  wrap.append(plot);
  const every = labelEvery || (n <= 10 ? 1 : n <= 16 ? 2 : Math.ceil(n / 8));
  const xl = h('div', { class: 'l7-xl', 'aria-hidden': 'true', style: `grid-template-columns:repeat(${n},minmax(0,1fr))` },
    points.map((p, i) => h('span', null, [i === bi ? h('b', null, p.label) : p.label, p.sub ? h('small', null, p.sub) : null])));
  fitLabels(xl, points, every, bi);
  wrap.append(xl);
  /* hover: brighten the one, dim the rest, tooltip beside it; touch: scrub with the finger */
  let hot = -1;
  const setHot = i => {
    if (i === hot && (i < 0 || tipOn())) return;
    if (hot >= 0) colEls[hot].classList.remove('hot');
    hot = i;
    cols.classList.toggle('hov', i >= 0);
    plot.classList.toggle('lvl-on', i >= 0 && vals[i] > 0);
    if (i < 0) return hideTip();
    plot.style.setProperty('--lvl', (top > 0 ? (vals[i] / top) * 100 : 0).toFixed(2) + '%');
    colEls.forEach((x, j) => x.classList.toggle('over', j !== i && vals[j] > vals[i]));
    const c = colEls[i]; c.classList.add('hot');
    const r = c.querySelector('.l7-bw').getBoundingClientRect(), cr = c.getBoundingClientRect();
    const p = points[i];
    /* the Best flag sits on top of its bar: the tooltip goes above the flag, never over it */
    const fl = c.querySelector('.l7-flag'), ftop = fl ? fl.getBoundingClientRect().top - 4 : Infinity;
    const tp = p.tip || { t: p.label, v: String(p.value) };
    showTip(cr.left + cr.width / 2, Math.min(r.top, ftop, cr.bottom - 8), i === bi && bestLabel && n <= 40 ? { ...tp, t: (tp.t ? tp.t + ', ' : '') + bestLabel.toLowerCase() } : tp);
  };
  const at = x => { const r = cols.getBoundingClientRect(); return Math.max(0, Math.min(n - 1, Math.floor(((x - r.left) / r.width) * n))); };
  cols.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) setHot(at(e.clientX)); });
  cols.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') setHot(at(e.clientX)); });
  cols.addEventListener('pointerleave', () => setHot(-1));
  cols.addEventListener('pointercancel', () => setHot(-1));
  addEventListener('scroll', () => { if (hot >= 0) setHot(-1); }, { passive: true });
  colEls.forEach((c, i) => {
    c.addEventListener('focus', () => setHot(i));
    c.addEventListener('blur', () => setHot(-1));
    c.addEventListener('click', () => {
      colEls.forEach(x => x.classList.remove('sel')); c.classList.add('sel'); hideTip();
      // the pin lasts while its pop-up is open
      document.addEventListener('l7:sheet-closed', () => c.classList.remove('sel'), { once: true });
      onPick && onPick(i, points[i], c);
    });
  });
  return rise(wrap); // the chart grows itself when it comes into view, whatever holds it
}

/** Stacked columns: one column per day (or send), split into parts colored by series (a channel and its parts, never
    by rank). series: [{ id, label, color }] bottom first; points: [{ label, sub, parts: { id: number }, tip: { t, v, s } }].
    Same look and touch as barChart: quiet y-axis, 2px gap between parts, hover brightens one column and dims the rest,
    scrub with a finger, a click calls onPick(i, point, el). No best bar in ember: color here says which part it is. */
export function stackBars({ series = [], points = [], axis = v => String(v), onPick, height, labelEvery, label = 'Stacked bars' } = {}) {
  const n = points.length;
  const tot = points.map(p => series.reduce((a, s) => a + (okN(p.parts && p.parts[s.id]) ? Math.max(0, +p.parts[s.id]) : 0), 0));
  const top = niceTop(Math.max(0, ...tot));
  const wrap = fewBars(h('div', { class: 'l7-bars l7-stkw' }), n);
  wrap.append(h('div', { class: 'l7-key l7-stk-key' }, series.map(s => h('span', null, h('i', { style: `background:${s.color}` }), s.label))));
  const plot = h('div', { class: 'l7-plot' });
  if (height) plot.style.height = height + 'px';
  const grid = h('div', { class: 'l7-grid', 'aria-hidden': 'true' },
    [0, .5, 1].map(f => h('div', { class: 'l7-gl' + (f === 0 ? ' base' : ''), style: `bottom:${f * 100}%` }, h('span', null, axis(top * f)))));
  const cols = h('div', { class: 'l7-cols' + (n > 45 ? ' thin' : n > 20 ? ' mid' : ''), role: 'list', 'aria-label': label, style: `grid-template-columns:repeat(${n},minmax(0,1fr))` });
  const colEls = points.map((p, i) => {
    const hpct = top > 0 ? (tot[i] / top) * 100 : 0;
    const segs = series.map(s => { const v = okN(p.parts && p.parts[s.id]) ? Math.max(0, +p.parts[s.id]) : 0; return v > 0 ? h('span', { class: 'l7-stk', style: `flex:${v} 1 0;background:${s.color}` }) : null; }).filter(Boolean);
    return h('button', { type: 'button', role: 'listitem', class: 'l7-col', style: `--h:${hpct.toFixed(2)}%;--i:${Math.min(i, 30)}`,
      'aria-label': p.tip ? [p.tip.t, p.tip.v, p.tip.s].filter(Boolean).join(', ') : p.label },
      h('span', { class: 'l7-bw' }, h('span', { class: 'l7-bar l7-stkb' }, ...segs)));
  });
  cols.append(...colEls);
  plot.append(grid, cols);
  wrap.append(plot);
  const every = labelEvery || (n <= 10 ? 1 : n <= 16 ? 2 : Math.ceil(n / 8));
  const xl = h('div', { class: 'l7-xl', 'aria-hidden': 'true', style: `grid-template-columns:repeat(${n},minmax(0,1fr))` },
    points.map(p => h('span', null, [p.label, p.sub ? h('small', null, p.sub) : null])));
  fitLabels(xl, points, every, -1);
  wrap.append(xl);
  let hot = -1;
  const setHot = i => {
    if (i === hot && (i < 0 || tipOn())) return;
    if (hot >= 0) colEls[hot].classList.remove('hot');
    hot = i;
    cols.classList.toggle('hov', i >= 0);
    if (i < 0) return hideTip();
    const c = colEls[i]; c.classList.add('hot');
    const r = c.querySelector('.l7-bw').getBoundingClientRect(), cr = c.getBoundingClientRect();
    showTip(cr.left + cr.width / 2, Math.min(r.top, cr.bottom - 8), points[i].tip || { t: points[i].label });
  };
  const at = x => { const r = cols.getBoundingClientRect(); return Math.max(0, Math.min(n - 1, Math.floor(((x - r.left) / r.width) * n))); };
  cols.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) setHot(at(e.clientX)); });
  cols.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') setHot(at(e.clientX)); });
  cols.addEventListener('pointerleave', () => setHot(-1));
  cols.addEventListener('pointercancel', () => setHot(-1));
  addEventListener('scroll', () => { if (hot >= 0) setHot(-1); }, { passive: true });
  colEls.forEach((c, i) => {
    c.addEventListener('focus', () => setHot(i));
    c.addEventListener('blur', () => setHot(-1));
    if (onPick) c.addEventListener('click', () => { hideTip(); onPick(i, points[i], c); });
    else c.classList.add('ro');
  });
  return rise(wrap);
}

/* ---------- the Venn ---------- */
/** Geometry for two or three sets, areas true to the counts: each circle's area is its set's total, each pair sits so
    its lens is the pair's shared count (bisection), the third placed from its two distances. counts: Map(mask -> n),
    bit i = sets[i]. -> [{ x, y, r }] in abstract units, or null when fewer than two sets have anything. Pure. */
export function vennLayout(k, counts) {
  const tot = i => [...counts].filter(([m]) => m & (1 << i)).reduce((t, [, n]) => t + n, 0);
  const pair = (i, j) => [...counts].filter(([m]) => (m & (1 << i)) && (m & (1 << j))).reduce((t, [, n]) => t + n, 0);
  const n = Array.from({ length: k }, (_, i) => tot(i));
  if (n.filter(x => x > 0).length < 2) return null;
  const R = n.map(x => Math.sqrt(Math.max(x, 1e-4) / Math.PI));
  const lens = (r1, r2, d) => {
    if (d >= r1 + r2) return 0;
    if (d <= Math.abs(r1 - r2)) return Math.PI * Math.min(r1, r2) ** 2;
    const a = Math.acos(Math.max(-1, Math.min(1, (d * d + r1 * r1 - r2 * r2) / (2 * d * r1)))), b = Math.acos(Math.max(-1, Math.min(1, (d * d + r2 * r2 - r1 * r1) / (2 * d * r2))));
    return r1 * r1 * a + r2 * r2 * b - 0.5 * Math.sqrt(Math.max(0, (-d + r1 + r2) * (d + r1 - r2) * (d - r1 + r2) * (d + r1 + r2)));
  };
  const dist = (i, j) => {
    const want = pair(i, j);
    let lo = Math.abs(R[i] - R[j]), hi = R[i] + R[j];
    if (want <= 0) return hi * 1.06;
    for (let t = 0; t < 60; t++) { const mid = (lo + hi) / 2; if (lens(R[i], R[j], mid) > want) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  };
  const P = [{ x: 0, y: 0 }, { x: dist(0, 1), y: 0 }];
  if (k === 3) {
    const d02 = dist(0, 2), d12 = dist(1, 2), d01 = P[1].x;
    let cx = (d02 * d02 - d12 * d12 + d01 * d01) / (2 * d01), cy2 = d02 * d02 - cx * cx;
    if (cy2 < 0) { cx = Math.max(-d02, Math.min(d02, cx)); cy2 = Math.max(0, d02 * d02 - cx * cx); }
    P.push({ x: cx, y: Math.sqrt(cy2) });
  }
  return P.map((p, i) => ({ ...p, r: R[i] }));
}

/** A Venn for two or three sets (channel overlap). sets: [{ id, label, color, logo (svg string) }], two or three;
    regions: [{ members: [set ids], value, valueText }] (each item once, by exactly the sets it is in). Areas are true
    to the counts. Every region carries its count: inside when its words fit, else in a callout column on the right
    with a leader line. Drawn at the box's own width in real pixels (never scaled down, so the words stay 13px and up
    at 390), and again when the width changes. Hover or touch a region: the shared tooltip. */
export function venn({ sets = [], regions = [], label = 'Overlap', fmt = v => String(v), name } = {}) {
  const ids = sets.map(s => s.id).slice(0, 3), k = ids.length;
  const maskOf = members => (members || []).reduce((m, id) => (ids.indexOf(id) >= 0 ? m | (1 << ids.indexOf(id)) : m), 0);
  const counts = new Map(), byMask = new Map();
  regions.forEach(r => { const m = maskOf(r.members); if (!m || !(+r.value > 0)) return; counts.set(m, (counts.get(m) || 0) + +r.value); byMask.set(m, { ...r, value: counts.get(m) }); });
  const C0 = k >= 2 ? vennLayout(k, counts) : null;
  const box = h('div', { class: 'l7-venn', role: 'img', 'aria-label': label + ': ' + [...byMask].sort((a, b) => b[1].value - a[1].value).map(([m, r]) => regionName(m) + ' ' + (r.valueText || fmt(r.value))).join(', ') });
  if (!C0) return box;
  function regionName(m) {
    const inn = ids.filter((_, i) => m & (1 << i)).map(id => sets.find(s => s.id === id).label);
    if (name) return name(inn);
    return inn.length === 1 ? inn[0] + ' only' : inn.length === k && k === 3 ? 'All three' : inn.join(' + ');
  }
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  let drawnW = 0;
  const draw = () => {
    const W = Math.max(300, Math.min(720, Math.round(box.clientWidth || 600)));
    if (Math.abs(W - drawnW) < 8 && box.firstChild) return;
    drawnW = W;
    /* a phone draws the circles bigger: the callouts name a part by its logos, not words, so their column is narrow */
    const phone = W < 480, CW = phone ? 96 : 160, Wc = W - CW, pad = 10;
    let H = Math.round(Math.max(220, Math.min(380, Wc * 0.78)));
    const minX = Math.min(...C0.map(c => c.x - c.r)), maxX = Math.max(...C0.map(c => c.x + c.r)), minY = Math.min(...C0.map(c => c.y - c.r)), maxY = Math.max(...C0.map(c => c.y + c.r));
    const sc = Math.min((Wc - 2 * pad) / (maxX - minX), (H - 2 * pad) / (maxY - minY));
    H = Math.round((maxY - minY) * sc + 2 * pad);
    const ox = pad + ((Wc - 2 * pad) - (maxX - minX) * sc) / 2;
    const C = C0.map(c => ({ x: ox + (c.x - minX) * sc, y: pad + (c.y - minY) * sc, r: c.r * sc }));
    const maskAt = (x, y) => C.reduce((m, c, i) => ((x - c.x) ** 2 + (y - c.y) ** 2 <= c.r * c.r ? m | (1 << i) : m), 0);
    /* each region's middle and the room around it, from a 3px grid */
    const acc = new Map();
    for (let x = 0; x < Wc; x += 3) for (let y = 0; y < H; y += 3) { const m = maskAt(x, y); if (!m) continue; const a = acc.get(m) || { x: 0, y: 0, n: 0 }; a.x += x; a.y += y; a.n++; acc.set(m, a); }
    const run = (m, x, y, dx, dy) => { let t = 0; while (t < 400 && maskAt(x + dx * (t + 2), y + dy * (t + 2)) === m) t += 2; return t; };
    let svg = `<svg class="l7-venn-s" viewBox="0 0 ${W} H_" width="${W}" height="H_" aria-hidden="true" focusable="false">`;
    C.forEach((c, i) => { svg += `<circle class="l7-vc" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${c.r.toFixed(1)}" style="--vc:${sets[i].color}"/>`; });
    const outside = [];
    const logoAt = (svgStr, x, y, size) => String(svgStr || '').replace('<svg class="src-logo"', `<svg class="src-logo" x="${(x - size / 2).toFixed(1)}" y="${(y - size / 2).toFixed(1)}"`).replace(/width="\d+" height="\d+"/, `width="${size}" height="${size}"`);
    for (const [m, r] of [...byMask].sort((a, b) => b[1].value - a[1].value)) {
      const a = acc.get(m); if (!a) { outside.push({ m, r, rx: null, ry: null }); continue; }
      const rx = a.x / a.n, ry = a.y / a.n, single = (m & (m - 1)) === 0;
      const v = esc(r.valueText || fmt(r.value)), set = single ? sets[Math.log2(m)] : null;
      const nm = single ? set.label + ' only' : '';
      /* on a phone a one channel part shows its logo over the count (the list under it names the part) */
      const slim = phone && single && !!set.logo;
      const needW = Math.max(v.length * 10, single && !slim ? nm.length * 7.4 + (set.logo ? 22 : 0) : 0, slim ? 24 : 0) + 10, needH = single ? 44 : 24;
      const fw = 2 * Math.min(run(m, rx, ry, -1, 0), run(m, rx, ry, 1, 0)), fh = 2 * Math.min(run(m, rx, ry, 0, -1), run(m, rx, ry, 0, 1));
      if (maskAt(rx, ry) === m && fw >= needW && fh >= needH) {
        if (slim) {
          svg += logoAt(set.logo, rx, ry - 10, 18);
          svg += `<text class="l7-vn" x="${rx.toFixed(1)}" y="${(ry + 16).toFixed(1)}" text-anchor="middle">${v}</text>`;
        } else if (single) {
          const tw = nm.length * 7.4, lx = rx - (tw + (set.logo ? 20 : 0)) / 2;
          if (set.logo) svg += logoAt(set.logo, lx + 8, ry - 9, 16);
          svg += `<text class="l7-vl" x="${(lx + (set.logo ? 20 : 0)).toFixed(1)}" y="${(ry - 4).toFixed(1)}">${esc(nm)}</text>`;
          svg += `<text class="l7-vn" x="${rx.toFixed(1)}" y="${(ry + 16).toFixed(1)}" text-anchor="middle">${v}</text>`;
        } else svg += `<text class="l7-vn" x="${rx.toFixed(1)}" y="${(ry + 6).toFixed(1)}" text-anchor="middle">${v}</text>`;
      } else outside.push({ m, r, rx, ry, v });
    }
    /* the callout column: sorted top to bottom so leader lines never cross, 30px apart */
    if (outside.length) {
      const colX = Math.max(...C.map(c => c.x + c.r)) + 24;
      const items = outside.filter(o => o.rx != null).sort((p, q) => p.ry - q.ry);
      let y = -Infinity;
      items.forEach(o => { o.ly = Math.max(o.ry, y + (phone ? 26 : 30), 12); y = o.ly; });
      if (y + 16 > H) H = Math.ceil(y + 16);
      for (const o of items) {
        svg += `<path class="l7-vlead" d="M${o.rx.toFixed(1)} ${o.ry.toFixed(1)} L${(colX - 6).toFixed(1)} ${o.ly.toFixed(1)}"/><circle class="l7-vdot" cx="${o.rx.toFixed(1)}" cy="${o.ry.toFixed(1)}" r="2.5"/>`;
        const logos = ids.map((_, i) => i).filter(i => o.m & (1 << i)).map(i => sets[i].logo);
        if (phone && logos.length && logos.every(Boolean)) {
          logos.forEach((lg, j) => { svg += logoAt(lg, colX + 7 + j * 16, o.ly, 14); });
          svg += `<text class="l7-vo" x="${(colX + logos.length * 16 + 4).toFixed(1)}" y="${(o.ly + 5).toFixed(1)}"><tspan class="l7-vo-v">${o.v}</tspan></text>`;
        } else svg += `<text class="l7-vo" x="${colX.toFixed(1)}" y="${(o.ly + 5).toFixed(1)}"><tspan class="l7-vo-n">${esc(regionName(o.m))}</tspan><tspan class="l7-vo-v" dx="6">${o.v}</tspan></text>`;
      }
    }
    svg += '</svg>';
    const node = svgNode(svg.replace(/H_/g, String(H)));
    const total = [...counts.values()].reduce((t, n) => t + n, 0);
    const clear = () => { node.classList.remove('hov'); node.querySelectorAll('.l7-vc').forEach(c => c.classList.remove('on')); };
    const hover = e => {
      const b = node.getBoundingClientRect(); const x = (e.clientX - b.left) * (W / (b.width || W)), y = (e.clientY - b.top) * (H / (b.height || H));
      const m = maskAt(x, y), r = m ? byMask.get(m) : null;
      node.querySelectorAll('.l7-vc').forEach((c, i) => c.classList.toggle('on', !!(m & (1 << i))));
      node.classList.toggle('hov', !!m);
      if (!r) { hideTip(); return; }
      showTip(e.clientX, e.clientY - 8, (r.tip && { t: r.tip.t || regionName(m), v: r.tip.v, s: r.tip.s }) || { t: regionName(m), v: r.valueText || fmt(r.value), s: Math.round((r.value / Math.max(1, total)) * 100) + '% of the orders drawn' });
    };
    node.addEventListener('pointermove', hover);
    node.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') hover(e); });
    node.addEventListener('pointerleave', () => { hideTip(); clear(); });
    box.replaceChildren(node);
  };
  draw();
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => draw()).observe(box);
  return box;
}

/** Grouped columns: one group per bucket (a time range), one bar per series side by side (2nd, 3rd, 4th order), so
    the series compare in the same bucket (Wellcopy's repeat timing). series: [{ id, label, color }] in order;
    points: [{ label, sub, values: { id: number }, tip: { t, v, s } }]. Same quiet y-axis, hover and finger scrub as
    barChart; color says which series, so no best bar in ember. */
export function groupBars({ series = [], points = [], axis = v => String(v), onPick, height, label = 'Grouped bars' } = {}) {
  const n = points.length;
  const val = (p, s) => (okN(p.values && p.values[s.id]) ? Math.max(0, +p.values[s.id]) : 0);
  const top = niceTop(Math.max(0, ...points.flatMap(p => series.map(s => val(p, s)))));
  const wrap = fewBars(h('div', { class: 'l7-bars l7-stkw l7-grpw' }), n, Math.max(160, series.length * 56));
  wrap.append(h('div', { class: 'l7-key l7-stk-key' }, series.map(s => h('span', null, h('i', { style: `background:${s.color}` }), s.label))));
  const plot = h('div', { class: 'l7-plot' });
  if (height) plot.style.height = height + 'px';
  const grid = h('div', { class: 'l7-grid', 'aria-hidden': 'true' },
    [0, .5, 1].map(f => h('div', { class: 'l7-gl' + (f === 0 ? ' base' : ''), style: `bottom:${f * 100}%` }, h('span', null, axis(top * f)))));
  const cols = h('div', { class: 'l7-cols l7-grpc', role: 'list', 'aria-label': label, style: `grid-template-columns:repeat(${n},minmax(0,1fr))` });
  const colEls = points.map((p, i) => h('button', { type: 'button', role: 'listitem', class: 'l7-col l7-grp', style: `--i:${Math.min(i, 30)}`,
    'aria-label': p.tip ? [p.tip.t, p.tip.v, p.tip.s].filter(Boolean).join(', ') : p.label },
    h('span', { class: 'l7-grpi' }, series.map(s => { const v = val(p, s); return h('span', { class: 'l7-bw', style: `--h:${(top > 0 ? (v / top) * 100 : 0).toFixed(2)}%` }, h('span', { class: 'l7-bar', style: `background:${s.color}` })); }))));
  cols.append(...colEls);
  plot.append(grid, cols);
  wrap.append(plot);
  const xl = h('div', { class: 'l7-xl', 'aria-hidden': 'true', style: `grid-template-columns:repeat(${n},minmax(0,1fr))` },
    points.map(p => h('span', null, [p.label, p.sub ? h('small', null, p.sub) : null])));
  fitLabels(xl, points, 1);
  wrap.append(xl);
  let hot = -1;
  const setHot = i => {
    if (i === hot && (i < 0 || tipOn())) return;
    if (hot >= 0) colEls[hot].classList.remove('hot');
    hot = i;
    cols.classList.toggle('hov', i >= 0);
    if (i < 0) return hideTip();
    const c = colEls[i]; c.classList.add('hot');
    const tops = [...c.querySelectorAll('.l7-bw')].map(b => b.getBoundingClientRect().top), cr = c.getBoundingClientRect();
    showTip(cr.left + cr.width / 2, Math.min(...tops, cr.bottom - 8), points[i].tip || { t: points[i].label });
  };
  const at = x => { const r = cols.getBoundingClientRect(); return Math.max(0, Math.min(n - 1, Math.floor(((x - r.left) / r.width) * n))); };
  cols.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) setHot(at(e.clientX)); });
  cols.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') setHot(at(e.clientX)); });
  cols.addEventListener('pointerleave', () => setHot(-1));
  cols.addEventListener('pointercancel', () => setHot(-1));
  addEventListener('scroll', () => { if (hot >= 0) setHot(-1); }, { passive: true });
  colEls.forEach((c, i) => {
    c.addEventListener('focus', () => setHot(i));
    c.addEventListener('blur', () => setHot(-1));
    if (onPick) c.addEventListener('click', () => { hideTip(); onPick(i, points[i], c); });
    else c.classList.add('ro');
  });
  return rise(wrap);
}

/* ---------- the hero line ---------- */
/** cur / prev: [{ label, value, tip }] (prev may be shorter or empty). Draws the area, the line, the dashed last
    period and a crosshair that follows the pointer or the finger. */
/* gaps: a point with no value (null) breaks the line there instead of drawing a 0 (Store > Offers' weeks with no orders) */
export function heroLine({ cur = [], prev = [], legend = ['This period', 'Last period'], from = '', to = '', fmt = v => String(v), axis, tight = false, gaps = false } = {}) {
  const n = cur.length;
  const vals = [...cur, ...prev].map(p => +p.value).filter(v => isFinite(v));
  /* tight: a rate that sits in a narrow band (2.4% to 2.7%) draws on its own band, not from zero; the axis says where it starts */
  let lo = 0, top = niceTop(Math.max(...cur.map(p => +p.value || 0), ...prev.map(p => +p.value || 0), 0));
  if (tight && vals.length > 1) { const mn = Math.min(...vals), mx = Math.max(...vals), pad = Math.max((mx - mn) * 0.6, mx * 0.04); lo = Math.max(0, mn - pad); top = mx + pad; } // the data's own top (a 2% rate draws to 2.5%, not 100%); all zero draws to 1 // a round top, so the three axis lines read as round numbers
  const X = i => (n <= 1 ? 50 : (i / (n - 1)) * 100), Y = v => 100 - (((+v || 0) - lo) / ((top - lo) || 1)) * 100;
  const miss = p => gaps && (p == null || p.value == null || !isFinite(+p.value));
  const path = arr => arr.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(2) + ' ' + Y(p.value).toFixed(2)).join(' ');
  /* with gaps: one run per stretch of points that have a value */
  const runs = arr => { const out = []; let r = null; arr.forEach((p, i) => { if (miss(p)) { r = null; return; } if (!r) out.push(r = []); r.push(i); }); return out; };
  const gpath = arr => runs(arr).map(r => r.map((i, j) => (j ? 'L' : 'M') + X(i).toFixed(2) + ' ' + Y(arr[i].value).toFixed(2)).join(' ')).join(' ');
  const garea = arr => runs(arr).filter(r => r.length > 1).map(r => r.map((i, j) => (j ? 'L' : 'M') + X(i).toFixed(2) + ' ' + Y(arr[i].value).toFixed(2)).join(' ') + ` L${X(r[r.length - 1]).toFixed(2)} 100 L${X(r[0]).toFixed(2)} 100 Z`).join(' ');
  const svg = gaps ? `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${n > 1 ? `<path class="sa" d="${garea(cur)}"/>` : ''}${prev.length > 1 ? `<path class="sp" d="${gpath(prev.slice(0, n))}"/>` : ''}${n > 1 ? `<path class="sl" d="${gpath(cur)}"/>` : ''}</svg>`
    : `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${n > 1 ? `<path class="sa" d="${path(cur)} L100 100 L0 100 Z"/>` : ''}${prev.length > 1 ? `<path class="sp" d="${path(prev.slice(0, n))}"/>` : ''}${n > 1 ? `<path class="sl" d="${path(cur)}"/>` : ''}</svg>`;
  const box = h('div', { class: 'l7-hsv', tabindex: '0', role: 'img', 'aria-label': legend[0] + ' by day' });
  box.innerHTML = svg;
  const xl = h('i', { class: 'xl' }), xd = h('i', { class: 'xd' });
  const ax = axis || fmt;
  // quiet y-axis: three lines (0, half, top) with their values, like the bar charts
  const grid = h('div', { class: 'l7-hgrid', 'aria-hidden': 'true' }, [1, 0.5, 0].map(f => h('i', { class: f === 0 ? 'base' : '', style: `top:${(100 - f * 100).toFixed(1)}%` }, h('span', null, ax(lo + (top - lo) * f)))));
  box.prepend(grid);
  box.append(xl, xd);
  let k = -1;
  const show = i => {
    if (i < 0 || !n) { box.classList.remove('on'); hideTip(); k = -1; return; }
    k = i;
    const r = box.getBoundingClientRect(), x = (X(i) / 100) * r.width, y = (Y(cur[i].value) / 100) * r.height;
    xl.style.transform = `translateX(${x}px)`; xd.style.transform = `translate(${x}px, ${y}px)`;
    box.classList.add('on');
    const p = cur[i], q = prev[i];
    showTip(r.left + x, r.top + y, p.tip || { t: p.label, v: miss(p) ? 'No data' : fmt(p.value), s: q ? legend[1] + ' ' + (miss(q) ? 'no data' : fmt(q.value)) : null });
  };
  const at = cx => { const r = box.getBoundingClientRect(); return Math.round(Math.max(0, Math.min(1, (cx - r.left) / r.width)) * (n - 1)); };
  box.addEventListener('pointermove', e => show(at(e.clientX)));
  box.addEventListener('pointerdown', e => show(at(e.clientX)));
  box.addEventListener('pointerleave', () => show(-1));
  box.addEventListener('blur', () => show(-1));
  box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { show(Math.min(n - 1, k + 1)); e.preventDefault(); } else if (e.key === 'ArrowLeft') { show(Math.max(0, k < 0 ? n - 1 : k - 1)); e.preventDefault(); } else if (e.key === 'Escape') show(-1); });
  return h('div', { class: 'l7-hspark' },
    h('div', { class: 'l7-hsl', 'aria-hidden': 'true' }, h('span', null, h('i'), legend[0]), prev.length ? h('span', null, h('i', { class: 'k2' }), legend[1]) : null),
    box, h('div', { class: 'l7-hsx', 'aria-hidden': 'true' }, h('span', null, from), h('span', null, to)));
}

/* ---------- hero glow panel ---------- */
/** The glow panel (once per page): kids go inside; glass is a node (or null) pinned 8px outside the corner;
    chips (or null) replace the glass under 1000px. */
export function heroPanel({ kids = [], glass = null, chips = null, label = 'Overview' } = {}) {
  const glow = h('div', { class: 'l7-glow', 'aria-hidden': 'true' }, h('div', { class: 'l7-mesh' }, ['l5', 'l1', 'l2', 'l4', 'l3'].map(c => h('i', { class: c }))), h('div', { class: 'l7-grain' }));
  const el = h('section', { class: 'l7-hero', 'aria-label': label }, glow, ...kids, glass, chips);
  return el;
}
/** The frosted glass: one metric the person picks. */
export function glass({ switcher, value, ok, goal, be, fill, ticks = [] } = {}) {
  return rise(h('div', { class: 'l7-glass' }, h('div', { class: 'l7-sheen', 'aria-hidden': 'true' }), switcher,
    h('div', { class: 'l7-gn' }, value, ok || null),
    fill != null ? h('div', { class: 'l7-gauge', role: 'img', 'aria-label': [goal, be].filter(Boolean).join(', ') || null },
      h('i', { style: `width:${Math.max(0, Math.min(100, fill)).toFixed(1)}%` }),
      ticks.map(t => h('span', { class: 'l7-tick ' + t.kind + (t.at > 70 ? ' rt' : ''), style: `left:${Math.max(0, Math.min(100, t.at)).toFixed(1)}%` }, h('span', null, t.label)))) : null));
}

/* ---------- menu ---------- */
let MENU = null, MENU_ANCHOR = null, VEIL = null;
/* on a phone a menu is a bottom sheet with the page dimmed behind it. The dim closes on the click, never on the press, so
   the same touch does not land on what is under it */
function veil(close) {
  if (!VEIL) { VEIL = h('div', { class: 'l7-scrim l7-veil', 'aria-hidden': 'true' }); document.body.append(VEIL); }
  VEIL.onclick = close || null; VEIL.classList.toggle('on', !!close);
}
/* starts below the edge (no slide from where a desk menu last stood), then comes up */
function riseLow(el, grab, close) {
  el.style.cssText = 'transition:none'; el.offsetHeight; el.style.cssText = '';
  dragShut(el, grab, close); veil(close); el.classList.add('on'); el.scrollTop = 0;
}
function closeMenu() { if (!MENU) return; MENU.classList.remove('on'); MENU.style.transform = ''; if (MENU_ANCHOR) veil(null); MENU_ANCHOR && MENU_ANCHOR.setAttribute('aria-expanded', 'false'); const a = MENU_ANCHOR; MENU_ANCHOR = null; a && a.focus && a.focus(); }
/** One pick list: under its button on a desk, a bottom sheet on a phone. items: [{ label, note, checked, disabled, soon, onPick }]
    or { head: 'Setting' } for a group's name. name: what the phone's sheet is called when the list itself has no title. */
export function menu(anchor, { title, name, note, items = [], multi = false, end = false } = {}) {
  if (MENU_ANCHOR === anchor) return closeMenu();
  if (!MENU) {
    MENU = h('div', { class: 'l7-menu', role: 'menu' });
    document.body.append(MENU);
    document.addEventListener('pointerdown', e => { if (MENU_ANCHOR && e.target !== VEIL && !MENU.contains(e.target) && !MENU_ANCHOR.contains(e.target)) closeMenu(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && MENU_ANCHOR) { e.stopImmediatePropagation(); closeMenu(); } });
    onWide(closeMenu);
  }
  const rows = items.map(it => {
    if (it.head) return h('h3', { role: 'presentation' }, it.head);
    const many = multi && !it.one;
    const b = h('button', { type: 'button', role: many ? 'menuitemcheckbox' : 'menuitemradio', 'aria-checked': String(!!it.checked), disabled: it.disabled ? '' : null },
      /* pick several: an empty box in front of every row says so before anything is picked; pick one: a check at the end */
      many ? h('i', { class: 'l7-mbox', 'aria-hidden': 'true' }, ic('check')) : null,
      h('span', null, it.label, it.note ? h('small', null, it.note) : null), it.soon ? h('em', { class: 'l7-soon' }, 'Soon') : many ? null : ic('check'));
    b.addEventListener('click', () => { if (it.disabled) return; closeMenu(); it.onPick && it.onPick(); });
    return b;
  });
  const low = phone(), top7 = low ? sheetTop({ title: title || name || anchor.getAttribute('aria-label') || anchor.textContent.trim(), onClose: closeMenu }) : [title ? h('h3', null, title) : ''];
  MENU.replaceChildren(...top7, note ? h('p', null, note) : '', ...rows);
  MENU_ANCHOR = anchor; anchor.setAttribute('aria-expanded', 'true'); modeFrom(anchor, MENU);
  MENU.classList.toggle('low', low);
  const first = () => (MENU.querySelector('[aria-checked="true"]') || MENU.querySelector('[role^="menuitem"]'))?.focus({ preventScroll: true });
  if (low) { riseLow(MENU, top7[0], closeMenu); return first(); }
  const r = anchor.getBoundingClientRect();
  MENU.classList.add('on');
  const w = MENU.offsetWidth, ht = MENU.offsetHeight;
  const vw = document.documentElement.clientWidth || innerWidth;
  let left = Math.max(12, Math.min(vw - w - 12, end ? r.right - w : r.left)), top = r.bottom + 8;
  const up = top + ht > innerHeight - 8;
  if (up) top = Math.max(8, r.top - ht - 8);
  MENU.style.left = left + 'px'; MENU.style.top = top + 'px';
  MENU.style.setProperty('--origin', (r.left + r.width / 2 - left) + 'px ' + (up ? '100%' : '0'));
  first();
}

/* ---------- sheet ---------- */
let SHEET = null, SCRIM = null, LAST_FOCUS = null;
const pathOf = hash => String(hash || '').split('?')[0];
function closeSheet() {
  if (!SHEET || !SHEET.classList.contains('on')) return;
  SHEET.querySelectorAll('video').forEach(v => { try { v.pause(); } catch {} });
  SHEET.classList.remove('on'); document.documentElement.classList.remove('l7-sheets-open');
  SHEET.style.transform = '';
  /* the opener may have been redrawn while the sheet was open: then the page's heading takes focus */
  if (LAST_FOCUS && LAST_FOCUS.isConnected && LAST_FOCUS.focus) LAST_FOCUS.focus();
  else { const t = document.querySelector('main h1, h1, main'); if (t) { if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); } }
  SHEET._onClose && SHEET._onClose();
  document.dispatchEvent(new CustomEvent('l7:sheet-closed'));
}
/** A side panel on a desk, a bottom sheet on a phone. body: a node. Returns { el, close }. */
/* Expand (2026-12-08, Cole: "a small popup I cannot enlarge"): a sheet opened with expand: true carries a button that
   makes it fill the window, and the choice is kept for the next one. */
const FULL_KEY = 'l7.sheet.full';
const fullPref = () => { try { return localStorage.getItem(FULL_KEY) === '1'; } catch { return false; } };
export function sheet7({ title, body, wide = false, onClose, expand = false } = {}) {
  if (!SHEET) {
    SCRIM = h('div', { class: 'l7-scrim', 'aria-hidden': 'true' });
    SHEET = h('div', { class: 'l7-sheet', role: 'dialog', 'aria-modal': 'true', tabindex: '-1' });
    document.body.append(SCRIM, SHEET);
    SCRIM.addEventListener('click', closeSheet);
    /* a list or a month open over it takes the Escape first (whichever of the two was made first) */
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !MENU_ANCHOR && !POP_ANCHOR && SHEET.classList.contains('on')) closeSheet(); });
    /* the page under it changed (the path, not only ?panel=): the sheet belongs to the old page, so it closes */
    addEventListener('hashchange', () => { if (SHEET.classList.contains('on') && pathOf(location.hash) !== SHEET._page) closeSheet(); });
  }
  SHEET._page = pathOf(location.hash);
  /* a toast from before belongs to the page under the sheet: it goes, so it never prints over the sheet */
  if (TOASTS) TOASTS.replaceChildren();
  LAST_FOCUS = document.activeElement;
  SHEET.className = 'l7-sheet l7' + (wide ? ' wide' : '') + (expand && fullPref() ? ' full' : '');
  let grow = null;
  if (expand) {
    grow = h('button', { type: 'button', class: 'l7-x l7-grow' });
    const said = () => { const on = SHEET.classList.contains('full'); grow.replaceChildren(ic(on ? 'shrink' : 'expand')); grow.setAttribute('aria-label', on ? 'Make smaller' : 'Make bigger'); grow.title = on ? 'Make smaller' : 'Make bigger'; grow.setAttribute('aria-pressed', String(on)); };
    grow.addEventListener('click', () => { const on = SHEET.classList.toggle('full'); try { localStorage.setItem(FULL_KEY, on ? '1' : '0'); } catch {} said(); });
    said();
  }
  SHEET.setAttribute('aria-label', title || 'Details');
  SHEET._onClose = onClose || null;
  modeFrom(LAST_FOCUS, SHEET); modeFrom(LAST_FOCUS, SCRIM);
  const top = sheetTop({ title: title || '', onClose: closeSheet, tail: grow });
  SHEET.replaceChildren(...top, h('div', { class: 'l7-sh-b' }, body));
  SHEET.scrollTop = 0;
  dragShut(SHEET, top[0], closeSheet, { on: phone });
  requestAnimationFrame(() => { SHEET.classList.add('on'); document.documentElement.classList.add('l7-sheets-open'); SHEET.focus({ preventScroll: true }); });
  return { el: SHEET, close: closeSheet };
}
/** The metric pop-up: the number big, what window it covers, its parts as rows, a plain read, actions.
    rows: [label, value] or { label, value }. */
export function metricPop({ title, value, win, rows = [], text, actions = [] } = {}) {
  return sheet7({ title, body: h('div', { class: 'l7-mpop' },
    value != null ? h('span', { class: 'l7-num' }, value) : null,
    win ? h('span', { class: 'l7-win' }, win) : null,
    rows.length ? well('l7-kv', rows.map(r => (Array.isArray(r) ? r : [r.label, r.value])).map(([k, v]) => h('div', null, h('span', null, k), h('b', null, v)))) : null,
    text ? h('p', null, text) : null,
    actions.length ? h('div', { class: 'l7-sh-acts' }, actions) : null) });
}

/* ---------- the card library ---------- */
/** groups: [{ name, items: [{ id, label, note, on, preview: [numbers] }] }]. onAdd(id) adds; a card already on the
    page shows "On Home" and takes it off again (onRemove). */
/* a stand-in preview shape that differs per card (seeded by its name), until a card gives its own */
const shapeOf = name => { let x = 7; for (const ch of String(name)) x = (x * 31 + ch.charCodeAt(0)) % 9973; return Array.from({ length: 7 }, (_, i) => 2 + ((x >> i) % 7)); };
export const CARD_SIZES = [{ id: 'tile', label: 'Tile', note: 'A number and a sparkline' }, { id: 'card', label: 'Card', note: 'One chart' }, { id: 'wide', label: 'Wide', note: 'A chart and its table' }];
const sizeArt = id => h('span', { class: 'l7-sz-art z-' + id, 'aria-hidden': 'true' }, id === 'tile' ? [h('b'), h('i')] : id === 'card' ? [h('b'), h('em')] : [h('b'), h('em'), h('u')]);
export function cardLibrary({ groups = [], onAdd, onRemove, title = 'Add a card', size = 'card' } = {}) {
  const q = h('input', { type: 'search', class: 'l7-lib-q', placeholder: 'Search cards', 'aria-label': 'Search cards' });
  const sizes = h('div', { class: 'l7-sz', role: 'radiogroup', 'aria-label': 'Card size' }, CARD_SIZES.map(z => { const b = h('button', { type: 'button', role: 'radio', 'data-id': z.id, class: 'l7-sz-b', 'aria-checked': String(z.id === size), tabindex: z.id === size ? '0' : '-1' }, sizeArt(z.id), h('b', null, z.label), h('small', null, z.note)); b.addEventListener('click', () => { size = z.id; sizes.querySelectorAll('button').forEach(x => { x.setAttribute('aria-checked', String(x.dataset.id === size)); x.tabIndex = x.dataset.id === size ? 0 : -1; }); list.dataset.size = size; }); return b; }));
  radioKeys([...sizes.children], id => sizes.querySelector(`[data-id="${id}"]`).click());
  const list = h('div', { class: 'l7-lib', 'data-size': size });
  const pv = nums => { const m = Math.max(...nums, 1); return h('span', { class: 'pv', 'aria-hidden': 'true' }, h('em'), h('u'), nums.map((v, i) => h('i', { class: i === nums.indexOf(Math.max(...nums)) ? 'hot' : '', style: `height:${Math.max(12, (v / m) * 100)}%` }))); };
  const draw = () => {
    const s = q.value.trim().toLowerCase();
    list.replaceChildren(...groups.map(g => {
      const items = g.items.filter(it => !s || (it.label + ' ' + (it.note || '') + ' ' + g.name).toLowerCase().includes(s));
      if (!items.length) return '';
      return h('div', { class: 'l7-lib-g' }, h('h3', null, g.name), h('div', { class: 'l7-lib-list' }, items.map(it => {
        const b = h('button', { type: 'button', class: 'l7-lib-i', 'aria-pressed': String(!!it.on), disabled: it.soon ? '' : null },
          h('b', null, it.label), h('small', null, it.soon ? 'Soon' : it.note || ''), it.src ? srcBadge(it.src) : null, it.on ? h('span', { class: 'on-tag' }, 'On Home') : null, pv(it.preview || shapeOf(it.label)));
        b.addEventListener('click', () => { if (it.soon) return; it.on = !it.on; it.on ? onAdd && onAdd(it.id, size) : onRemove && onRemove(it.id); draw(); });
        return b;
      })));
    }));
    if (!list.children.length || [...list.children].every(c => !c.tagName)) list.replaceChildren(h('p', { class: 'l7-empty' }, 'No card matches that.'));
  };
  q.addEventListener('input', draw);
  draw();
  const s = sheet7({ title, wide: true, body: h('div', null, h('div', { class: 'l7-lib-lbl' }, 'Size'), sizes, q, list) });
  setTimeout(() => q.focus(), 60);
  return s;
}

/* ---------- the AI card ---------- */
/** moves: [{ id, title, reason, worth, thumb, kind, canAct, onYes, onNo, onWhy }]. worth: one neutral pill.
    With two or more moves open the card's one ember button is "Yes to both" and a move's own Yes is white.
    read: what it read ("Read today's Triple Whale sales and Meta spend"). head: the headline node. */
export function aiCard({ moves = [], read, head, none = 'Nothing to change right now. It checks again with the next read.', onAllDone, pips: showPips = true } = {}) {
  const el = card({ ai: true, cls: 'l7-aic', title: h('span', { class: 'l7-ai-mark' }, h('span', { class: 'l7-ring', 'aria-hidden': 'true' }), AI_NAME) });
  el.append(h('p', { class: 'l7-ai-read' }, 'Suggested by ' + AI_NAME + (read ? '. ' + read : '')));
  if (!moves.length) { el.append(h('p', { class: 'l7-ai-none' }, none)); return el; }
  const pips = h('div', { class: 'l7-pips', 'aria-hidden': 'true' }, moves.map(() => h('i')));
  /* pips: false when no move can be done from here (read-only sources), so the progress row would never fill */
  const aiHead = h('div', { class: 'l7-ai-head' }, head, showPips ? pips : null);
  el.append(aiHead);
  let done = 0;
  const list = h('div', { class: 'l7-moves' });
  /* one ember button a card (DESIGN 5): with two or more moves still open it is "Yes to both" in the head and each move's
     own Yes is white; with one left that move's Yes is the ember one. Each move still asks its own "are you sure" when it
     has one: the next starts when the one before it is done, and a Cancel stops the row there. */
  const todo = [], all = btn('Yes', { kind: 'yes', onClick: () => step() });
  const open = () => todo.filter(t => !t.row.classList.contains('done'));
  const step = () => { const t = open()[0]; if (t) t.say(step); };
  const ember = () => {
    const left = open(), many = left.length > 1;
    all.hidden = !many; all.firstChild.textContent = left.length === 2 ? 'Yes to both' : 'Yes to all ' + left.length;
    todo.forEach(t => t.yes.classList.toggle('yes', !many));
  };
  moves.forEach((m, i) => {
    const after = h('div', { class: 'l7-after', 'aria-live': 'polite' });
    const finish = (word, skip, undo) => {
      row.classList.add('done'); if (skip) row.classList.add('skip');
      after.replaceChildren(ic(skip ? 'close' : 'check'), h('span', null, word), ...(undo ? [btn('Undo', { onClick: () => { row.classList.remove('done', 'skip'); pips.children[i].classList.remove('on', 'skip'); done--; ember(); undo(); } })] : []));
      pips.children[i].classList.add(skip ? 'skip' : 'on');
      ember();
      if (++done === moves.length) onAllDone && onAllDone();
    };
    const say = next => {
      const ok = word => { finish(word, false, null); const go = next; next = null; go && go(); };
      if (!m.onYes) return ok('Done');
      m.onYes(r => r !== false && ok(typeof r === 'string' ? r : 'Done'));
    };
    const yes = btn('Yes', { kind: 'wide', aria: 'Yes: ' + m.title, onClick: () => say() });
    const no = btn('Not now', { kind: 'wide', aria: 'Not now: ' + m.title, onClick: () => (m.onNo ? m.onNo(r => r !== false && finish('Not now', true, null)) : finish('Not now', true, () => {})) });
    const why = btn('Why', { kind: 'quiet', aria: 'Why: ' + m.title, onClick: () => m.onWhy && m.onWhy() });
    const canAct = m.canAct !== false;
    // the ad's own picture when there is one; no empty well inside the tile (never card > tile > well)
    const thumb = m.thumb ? h('div', { class: 'l7-thumb', 'aria-hidden': 'true' }, h('img', { src: m.thumb, alt: '', loading: 'lazy' })) : null;
    const row = h('div', { class: 'l7-tile l7-move' + (thumb ? '' : ' nothumb') }, thumb,
      h('div', { class: 'l7-mm' },
        h('div', { class: 'l7-mbody' },
          h('div', { class: 'l7-mh' }, h('h3', null, m.kind && !m.thumb ? h('span', { class: 'l7-mk' }, m.kind) : null, m.title), m.worth ? h('span', { class: 'l7-worth' }, m.worth) : null),
          m.reason ? h('p', null, m.reason) : null,
          h('div', { class: 'l7-acts' }, canAct ? yes : null, canAct ? no : null, why)),
        after));
    if (canAct) todo.push({ row, yes, say });
    list.append(row);
  });
  if (todo.length > 1) aiHead.append(all);
  ember();
  el.append(list);
  return el;
}

/* ---------- controls ---------- */
/** A filter chip. aria-pressed carries the on state; count shows a small number beside the label. */
export function chip(label, { on = false, icon, count, disabled = false, onClick, aria, cls = '', menu: hasMenu = false } = {}) {
  const b = h('button', { type: 'button', class: 'l7-chip' + (cls ? ' ' + cls : ''), 'aria-pressed': hasMenu ? null : String(!!on), 'aria-haspopup': hasMenu ? 'menu' : null, 'aria-expanded': hasMenu ? 'false' : null, disabled: disabled ? '' : null, 'aria-label': aria || null },
    icon ? ic(icon) : null, h('span', null, label), count != null ? h('em', null, String(count)) : null, hasMenu ? ic('chevron', 'cv') : null);
  b.addEventListener('click', () => { if (b.disabled) return; if (!hasMenu) b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); onClick && onClick(b); });
  return b;
}
/** The one Filter dropdown: looks like the dropdown beside it (.l7-dd), opens the shared menu, and says what is on ("Filter: Late, Mine").
    items: [{ id, label, short, count, on, rest }], with { head: 'Setting' } before a group. short: the word the button says.
    rest: the choice that means everything ("All"), so the button does not name it. one: only one can be on at a time
    (on an item: one choice of its own group, a check at the end instead of a box). brief: the button counts them ("Filter: 2 on").
    onPick(id) turns one on or off. Use it once a row would hold more than three filter chips. */
export function filter7({ items = [], onPick, label = 'Filter', one = false, brief = false } = {}) {
  const on = items.filter(x => x.on && !x.rest).map(x => x.short || x.label);
  const b = h('button', { type: 'button', class: 'l7-dd l7-filter', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'aria-label': label + (on.length ? ': ' + on.join(', ') : '') }, h('span', { class: 'l7-dd-v' }, on.length ? label + ': ' + (brief && on.length > 1 ? on.length + ' on' : on.join(', ')) : label), ic('chevron', 'cv'));
  b.addEventListener('click', () => menu(b, { name: label, multi: !one, items: items.map(x => (x.head ? x : { label: x.label + (x.count != null ? ' (' + x.count + ')' : ''), checked: !!x.on, one: x.one, onPick: () => onPick && onPick(x.id) })) }));
  return b;
}
/** One choice out of a few that changes what the page shows (a platform, a kind): the switch for two to five, the
    dropdown above that, so a row never turns into a wall of pills. items as for seg, with { count }. -> the node */
export function pickOne7({ items = [], value, onChange, label = 'Show' } = {}) {
  return seg({ items, value, onChange, label });
}
/* ---------- day and time words: one format everywhere ("Wed, Dec 16", "12:13 PM") ---------- */
const WD3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2026-12-16" -> "Wed, Dec 16" (the calendar day as written, no time zone shift); anything else as written. */
export function dayShort(v) {
  const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(v || ''));
  if (!m) return String(v || '');
  const t = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return WD3[t.getUTCDay()] + ', ' + MO3[+m[2] - 1] + ' ' + +m[3];
}
/** An ISO time -> "12:13 PM" in this browser's time; '' when missing or unreadable. */
export function clockShort(when) {
  const t = when ? new Date(when) : null;
  return t && !isNaN(t) ? t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '';
}
/** A progress meter: one line of words over a track that fills in the done color. -> { el, set(done, of, words) } */
export function progress7({ done = 0, of = 0, words = '', label = 'Progress' } = {}) {
  const fill = h('i', { class: 'mv' });
  const say = h('p', { class: 'l7-pm-w' });
  const track = h('div', { class: 'l7-track', role: 'progressbar', 'aria-label': label, 'aria-valuemin': '0' }, fill);
  const el = h('div', { class: 'l7-pm' }, say, track);
  const set = (d, o, w) => {
    const f = o ? Math.max(0, Math.min(1, d / o)) : 0;
    fill.style.width = (f * 100).toFixed(1) + '%';
    track.setAttribute('aria-valuemax', String(o)); track.setAttribute('aria-valuenow', String(d));
    track.setAttribute('aria-valuetext', w || d + ' of ' + o);
    say.textContent = w || d + ' of ' + o;
  };
  set(done, of, words);
  return { el, set };
}
/** A tick row (DESIGN 5f, the press taste): a real checkbox under a drawn box; ticking fills the box, draws the tick
    and, with strike, lines through the words. Label, a small line under it (text or a node; a part with class late
    reads in the ember ink), and a tone for the whole line ('late').
    -> { el, input, checked(), set(on) }. Space and click both tick; the whole row is the target. */
export function tickRow({ label, sub, tone = '', checked = false, strike = false, onChange, disabled = false } = {}) {
  const input = h('input', { type: 'checkbox', class: 'l7-tk-in', disabled: disabled ? '' : null });
  input.checked = !!checked;
  const box = h('span', { class: 'l7-tk-b', 'aria-hidden': 'true' }, svgNode('<svg viewBox="0 0 20 20" width="20" height="20"><path d="M5 10.5l3.2 3.2L15 6.8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg>'));
  const el = h('label', { class: 'l7-tk' + (strike ? ' strike' : '') + (disabled ? ' off' : '') }, input, box,
    h('span', { class: 'l7-tk-t' }, h('span', { class: 'l7-tk-l' }, label), sub ? h('small', { class: tone ? 'l7-tk-s ' + tone : 'l7-tk-s' }, sub) : null));
  input.addEventListener('change', () => onChange && onChange(input.checked));
  return { el, input, checked: () => input.checked, set: on => { input.checked = !!on; } };
}
function radioKeys(btns, pick) {
  btns.forEach((b, i) => b.addEventListener('keydown', e => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return; e.preventDefault();
    const n = btns[(i + d + btns.length) % btns.length]; n.focus(); pick(n.dataset.id);
  }));
}
/** The one switch between two to five views: a gray track with a white thumb that slides to the pick, small words (t1), no icons.
    items: ['A', 'B'] or [{ id, label, short, count, aria }]. short: the words a phone shows when the whole label would not
    fit on one row (a switch never wraps); the full label stays as the spoken name. count: a small number after the words.
    fill: on a phone the track runs the full width of its row, each choice as wide as its words need. */
export function seg({ items = [], value, onChange, label = 'Choose', fill = false } = {}) {
  /* more than five choices is the dropdown, whoever asks (DESIGN 3) */
  if (items.length > 5) return select7({ value, label, options: items.map(x => (typeof x === 'string' ? { value: x, label: x } : { value: x.id, label: x.label + (x.count != null ? ' (' + x.count + ')' : '') })), onChange }).el;
  const wrap = h('div', { class: 'l7-segc' + (fill ? ' fill' : ''), role: 'radiogroup', 'aria-label': label });
  const thumb = h('i', { class: 'l7-segc-t', 'aria-hidden': 'true' });
  const btns = items.map(it => { const id = typeof it === 'string' ? it : it.id; return h('button', { type: 'button', role: 'radio', 'data-id': id, 'aria-label': (it && (it.aria || (it.short ? it.label : null))) || null },
    typeof it === 'string' ? it : [it.short ? [h('span', { class: 'l7-segc-f' }, it.label), h('span', { class: 'l7-segc-s', 'aria-hidden': 'true' }, it.short)] : it.label, it.count ? h('em', null, String(it.count)) : null]); });
  const place = (still) => { const b = btns.find(x => x.dataset.id === value) || btns[0]; if (!b) return; if (still) thumb.style.transition = 'none'; thumb.style.width = b.offsetWidth + 'px'; thumb.style.transform = `translateX(${b.offsetLeft - 4}px)`; if (still) requestAnimationFrame(() => (thumb.style.transition = '')); };
  const pick = (id, fire = true) => { value = id; btns.forEach(b => { const on = b.dataset.id === id; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; }); place(false); fire && onChange && onChange(id); };
  btns.forEach(b => b.addEventListener('click', () => pick(b.dataset.id)));
  radioKeys(btns, pick);
  wrap.append(thumb, ...btns);
  pick(value ?? btns[0]?.dataset.id, false);
  /* the short words come in when the full ones do not fit the box, at any screen width */
  const shorts = items.some(it => it && it.short);
  const fit = () => { if (shorts && wrap.parentElement) { wrap.classList.remove('tight'); wrap.classList.toggle('tight', wrap.scrollWidth > wrap.clientWidth + 1 || wrap.offsetWidth > wrap.parentElement.clientWidth); } place(true); };
  let ro = null, up = null;
  if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(() => { if (shorts && wrap.parentElement && up !== wrap.parentElement) { if (up) ro.unobserve(up); ro.observe(up = wrap.parentElement); } fit(); }); ro.observe(wrap); }
  return wrap;
}
/** Tabs: words on the card, a 2px ink line under the open one that slides. items as for seg. */
export function tabs7({ items = [], value, onChange, label = 'Sections' } = {}) {
  const wrap = h('div', { class: 'l7-tabs', role: 'tablist', 'aria-label': label });
  const line = h('i', { class: 'l7-tabs-l', 'aria-hidden': 'true' });
  const btns = items.map(it => { const id = typeof it === 'string' ? it : it.id; return h('button', { type: 'button', role: 'tab', 'data-id': id, title: typeof it === 'string' ? null : it.title || null }, typeof it === 'string' ? it : it.label, it.count != null ? h('em', null, String(it.count)) : null); });
  const place = (still) => { const b = btns.find(x => x.dataset.id === value) || btns[0]; if (!b) return; if (still) line.style.transition = 'none'; line.style.width = b.offsetWidth + 'px'; line.style.transform = `translateX(${b.offsetLeft}px)`; if (still) requestAnimationFrame(() => (line.style.transition = '')); };
  const pick = (id, fire = true) => { value = id; btns.forEach(b => { const on = b.dataset.id === id; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; }); place(false); fire && onChange && onChange(id); };
  btns.forEach(b => b.addEventListener('click', () => pick(b.dataset.id)));
  radioKeys(btns, pick);
  wrap.append(...btns, line);
  pick(value ?? btns[0]?.dataset.id, false);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => place(true)).observe(wrap);
  return edgeFade(wrap);
}

/* ---------- table ---------- */
/** A real table. cols: [{ key, label, num, fmt(v, row), sort: false, hint: the longer words on hover }]. rows: objects. total: an object for the
    totals row (or null). onRow(row) makes rows open something (Enter works too). Density: 'comfy' 44px or 'compact' 32px.
    On a phone, or in any box under 600px (a sheet), each row stacks: the first column, then the columns marked keep (the two that matter).
    Columns marked drop leave when the box is under 860px, so a table never scrolls sideways at tablet width.
    facts: true is for rows of many words (the Data page): stacked, the kept columns stand two across and wrap. */
/* A column with shade: 'high' (or true) or 'low' gets rank shading (DESIGN 5o): each cell darkens with its rank in the
   column, the lowest darkest for 'low' (a cost). shadeKey: false hides the key line above the table. */
/** A column's sort button. The mark goes after the word in a left column and BEFORE it in a number column, so the word's
    last letter always stands on the digits' right edge. dir: 'asc' | 'desc' | null (not sorted by this column). */
const sortHead = (c, dir) => {
  const mark = ic(dir ? (dir === 'asc' ? 'arrow-up' : 'arrow-down') : 'sort', 'si'), word = h('span', null, c.label);
  return h('button', { type: 'button', class: 'l7-th' }, ...(c.num ? [mark, word] : [word, mark]));
};
export function table7({ cols = [], rows = [], total = null, sortKey, sortDir = 'desc', onRow, caption, density = 'comfy', empty = 'Nothing to show.', shadeKey: showKey = true, facts = false } = {}) {
  let key = sortKey || null, dir = sortDir;
  const wrap = h('div', { class: 'l7-tbl' + (density === 'compact' ? ' compact' : '') + (facts ? ' wordy' : '') });
  const table = h('table');
  const thead = h('thead'), tbody = h('tbody'), tfoot = total ? h('tfoot') : null;
  const shades = new Map(cols.filter(c => c.shade).map(c => [c.key, rankShade(rows, c.shadeBy || c.key, { lowBetter: c.shade === 'low', id: r => r })]));
  const plain = (c, r) => { const v = r[c.key], out = c.fmt ? c.fmt(v, r) : v == null ? '' : String(v); return r === total ? out : orDash(c, out); };
  const cell = (c, r) => { const out = plain(c, r); const lv = r !== total && shades.has(c.key) ? shades.get(c.key).get(r) : 0; return lv && out !== '' && out != null ? shadeCell(out, lv) : out; };
  const draw = () => {
    const sorted = key ? [...rows].sort((a, b) => { const x = a[key], y = b[key]; const k = typeof x === 'number' && typeof y === 'number' ? x - y : String(x ?? '').localeCompare(String(y ?? '')); return dir === 'asc' ? k : -k; }) : rows;
    thead.replaceChildren(h('tr', null, cols.map(c => {
      const s = key === c.key ? (dir === 'asc' ? 'ascending' : 'descending') : 'none';
      const inner = c.sort === false ? c.label : sortHead(c, key === c.key ? dir : null);
      const th = h('th', { scope: 'col', title: c.hint || null, class: (c.num ? 'n' : '') + (c.drop ? ' drop' : ''), 'aria-sort': c.sort === false ? null : s }, inner);
      if (c.sort !== false) th.firstChild.addEventListener('click', () => { if (key === c.key) dir = dir === 'asc' ? 'desc' : 'asc'; else { key = c.key; dir = c.num ? 'desc' : 'asc'; } draw(); });
      return th;
    })));
    tbody.replaceChildren(...(sorted.length ? sorted.map(r => {
      const tr = h('tr', { class: onRow ? 'go' : '', tabindex: onRow ? '0' : null }, cols.map((c, i) => i === 0 ? (v0 => h('th', { scope: 'row', title: typeof v0 === 'string' ? v0 : c.title ? c.title(r) : r.name != null ? String(r.name) : null }, h('span', null, v0)))(cell(c, r)) : h('td', { class: (c.num ? 'n' : '') + (c.keep ? ' keep' : '') + (c.drop ? ' drop' : '') + (c.cls ? ' ' + c.cls : ''), 'data-label': c.label }, cell(c, r))));
      if (onRow) { tr.addEventListener('click', () => onRow(r, tr)); tr.addEventListener('keydown', e => { if (e.key === 'Enter') onRow(r, tr); }); }
      return tr;
    }) : [h('tr', null, h('td', { colspan: String(cols.length), class: 'l7-tbl-empty keep' }, empty))]));
    if (tfoot) tfoot.replaceChildren(h('tr', null, cols.map((c, i) => i === 0 ? h('th', { scope: 'row' }, total[c.key] ?? 'Total') : h('td', { class: (c.num ? 'n' : '') + (c.keep ? ' keep' : '') + (c.drop ? ' drop' : '') + (c.cls ? ' ' + c.cls : ''), 'data-label': c.label }, total[c.key] == null ? '' : cell(c, total)))));
  };
  draw();
  if (caption) table.append(h('caption', null, caption));
  table.append(thead, tbody); if (tfoot) table.append(tfoot);
  /* the key only when a cell is really shaded; on a phone only when a shaded column is one a phone shows (the first or keep) */
  const shadedCols = cols.filter((c, i) => shades.has(c.key) && [...shades.get(c.key).values()].some(lv => lv > 0));
  if (showKey && shadedCols.length && rows.length > 1) {
    const k = shadeKey({ low: shadedCols.some(c => c.shade === 'low') });
    if (!shadedCols.some(c => c.keep || c === cols[0])) k.classList.add('wide');
    wrap.append(k);
  }
  wrap.append(table);
  return wrap;
}

/** Two lines in one cell: the figure or the word, and under it the quiet line that goes with it (what the other source
    claims, a note, a second date). One number a line, never two side by side. wrap: the second line may run on. */
export const cell2 = (main, sub, { wrap = false } = {}) => (sub == null || sub === '' ? main : h('span', { class: 'l7-c2' + (wrap ? ' wrap' : '') }, h('span', null, main), h('small', null, sub)));

/* ---------- names, logo rows and paths (Ads pages, 12-05) ---------- */
/** A name cell: the platform's real mark (an svg node) or a channel dot, the name, a quiet line under it. */
export function nameCell({ mark = null, color, label, sub } = {}) {
  const m = mark ? h('span', { class: 'l7-nm-m', 'aria-hidden': 'true' }, mark) : color ? h('span', { class: 'l7-nm-d', 'aria-hidden': 'true', style: `background:${color}` }) : null;
  return h('span', { class: 'l7-nm' }, m, h('span', { class: 'l7-nm-t' }, h('span', { class: 'l7-nm-l', title: label }, label), sub ? h('small', null, sub) : null));
}
/** The channels an order touched, in order, an arrow between; the one that got the credit carries the ink ring
    (a ring and the words in its label, never color alone). items: [{ mark, label, on }]. */
export function logoRow({ items = [], none = 'No touches' } = {}) {
  const box = h('span', { class: 'l7-lr' });
  if (!items.length) { box.append(h('span', { class: 'l7-lr-none' }, none)); return box; }
  items.forEach((it, i) => {
    if (i) box.append(h('i', { class: 'l7-lr-a', 'aria-hidden': 'true' }));
    const el = h('span', { class: 'l7-lr-i' + (it.on ? ' on' : ''), role: 'img', tabindex: '-1', 'aria-label': it.label + (it.on ? ', got the credit' : '') }, it.mark || channelMark(it.id || it.label));
    hoverTip(el, { t: it.label, v: it.on ? 'Got the credit' : 'Touched' });
    box.append(el);
  });
  return box;
}
/** A path in time, oldest first: one step per touch, the last one the result. steps: [{ mark, title, when, flag,
    body: [nodes], end }]. A flagged step (the credited touch) carries an ink ring and its words. */
export function pathList({ steps = [], label = 'Path, oldest first' } = {}) {
  return h('ol', { class: 'l7-path', 'aria-label': label }, steps.map(s => h('li', { class: 'l7-pst' + (s.flag ? ' on' : '') + (s.end ? ' end' : '') },
    h('span', { class: 'l7-pst-m', 'aria-hidden': 'true' }, s.mark || ic(s.end ? 'store' : 'link')),
    h('div', { class: 'l7-pst-b' },
      h('div', { class: 'l7-pst-h' }, h('b', null, s.title), s.when ? h('span', null, s.when) : null, s.flag ? h('span', { class: 'l7-pst-f' }, ic('check'), s.flag) : null),
      ...(s.body || []).filter(Boolean)))));
}

/** The one step line: things in order with a short rule between two of them (the steps of a meeting, the minutes of a call).
    It runs sideways when it does not fit, and the side that has more fades. items = the nodes, usually buttons. */
export const steps7 = (items = [], { label } = {}) => edgeFade(h('ol', { class: 'l7-steps', 'aria-label': label }, items.map(n => h('li', null, n))));

/** A search box: the magnifier, the field (16px on a phone, so it never zooms) and a clear button once there is text.
    onInput(value) runs as the person types, 150ms after the last key. Escape clears. -> { el, input, set(v) } */
export function search7({ value = '', label = 'Search', placeholder = '', onInput } = {}) {
  const input = h('input', { type: 'search', class: 'l7-search-i', value, placeholder, 'aria-label': label, autocomplete: 'off', spellcheck: 'false' });
  const clear = h('button', { type: 'button', class: 'l7-search-x', 'aria-label': 'Clear the search', hidden: value ? null : '' }, ic('close'));
  const el = h('div', { class: 'l7-search' }, ic('search', 'l7-search-m'), input, clear);
  let t = null;
  const fire = () => { clear.hidden = !input.value; clearTimeout(t); t = setTimeout(() => onInput && onInput(input.value), 150); };
  input.addEventListener('input', fire);
  input.addEventListener('keydown', e => { if (e.key === 'Escape' && input.value) { e.preventDefault(); input.value = ''; fire(); } });
  clear.addEventListener('click', () => { input.value = ''; fire(); input.focus(); });
  return { el, input, set: v => { input.value = v || ''; clear.hidden = !input.value; } };
}

/** A tree table: campaigns > ad sets > ads, the way Ads Manager and Triple Whale's Ads view read. One real <table>;
    each row that has children carries a disclosure button (aria-expanded) and opens in place, its children indented
    under it. cols as for table7, plus: name: true (the tree column, a row header with the button), ctl: true (a narrow
    control column: a switch; no header word, never sorted, kept when rows stack). rows: [{ id, children, ...values }].
    open: ids open at first; onToggle(id, isOpen) hears every open and close (the page keeps it in the address).
    onRow(row) runs on a row with no children, and from the open button (info) on a parent; a click elsewhere on a
    parent opens or closes it. Sorting sorts each level inside its parent. kids(row) names the children for the
    button's label ("ad sets"). Same stacking and drop rules as table7. */
export function treeTable7({ cols = [], rows = [], total = null, sortKey, sortDir = 'desc', open = [], onToggle, onRow, kids = () => 'rows', caption, density = 'comfy', empty = 'Nothing to show.', onSort } = {}) {
  let key = sortKey || null, dir = sortDir;
  const opened = new Set((open || []).map(String));
  const wrap = h('div', { class: 'l7-tbl l7-tree' + (density === 'compact' ? ' compact' : '') });
  const table = h('table');
  const thead = h('thead'), tbody = h('tbody'), tfoot = total ? h('tfoot') : null;
  const nameAt = Math.max(0, cols.findIndex(c => c.name));
  const cell = (c, r) => { const v = r[c.key]; return orDash(c, c.fmt ? c.fmt(v, r) : v == null ? '' : String(v)); };
  const sortList = list => (key ? [...list].sort((a, b) => { const x = a[key], y = b[key]; const k = typeof x === 'number' && typeof y === 'number' ? x - y : x == null && y != null ? -1 : y == null && x != null ? 1 : String(x ?? '').localeCompare(String(y ?? '')); return dir === 'asc' ? k : -k; }) : list);
  const cls = c => (c.num ? 'n' : '') + (c.keep || c.ctl ? ' keep' : '') + (c.drop ? ' drop' : '') + (c.ctl ? ' ctl' : '') + (c.cls ? ' ' + c.cls : '');
  const toggle = (r, focus) => { const id = String(r.id); const now = !opened.has(id); if (now) opened.add(id); else opened.delete(id); draw(); onToggle && onToggle(id, now); if (focus) { const b = tbody.querySelector('[data-tid="' + CSS.escape(id) + '"]'); b && b.focus(); } };
  const rowEl = (r, depth) => {
    const has = !!(r.children && r.children.length), isOpen = has && opened.has(String(r.id));
    const tr = h('tr', { class: 'd' + Math.min(depth, 3) + (has ? ' par' : '') + (onRow || has ? ' go' : '') + (isOpen ? ' open' : ''), tabindex: onRow || has ? '0' : null, 'data-depth': String(depth), 'data-rid': String(r.id) },
      cols.map((c, i) => {
        if (i !== nameAt) return h('td', { class: cls(c), 'data-label': c.ctl ? null : c.label }, cell(c, r));
        const word = has ? (isOpen ? 'Hide ' : 'Show ') + kids(r) + ' in ' + (r[c.key] || '') : null;
        const disc = has ? h('button', { type: 'button', class: 'l7-tdisc', 'aria-expanded': String(isOpen), 'aria-label': word, title: word, 'data-tid': String(r.id) }, ic('chevron-right')) : h('span', { class: 'l7-tdisc none', 'aria-hidden': 'true' });
        if (has) disc.addEventListener('click', e => { e.stopPropagation(); toggle(r, true); });
        const go = has && onRow ? h('button', { type: 'button', class: 'l7-topen', 'aria-label': 'Open ' + (r[c.key] || ''), title: 'Open the scorecard' }, ic('info')) : null;
        if (go) go.addEventListener('click', e => { e.stopPropagation(); onRow(r, tr); });
        const label = cell(c, r);
        return h('th', { scope: 'row', title: typeof label === 'string' ? label : String(r[c.key] ?? '') }, h('span', { class: 'l7-tname', style: '--d:' + depth }, disc, h('span', { class: 'l7-tlab' }, label), go));
      }));
    tr.addEventListener('click', e => { if (e.target.closest('button, a, input, [role="switch"]')) return; if (has) toggle(r, false); else if (onRow) onRow(r, tr); });
    tr.addEventListener('keydown', e => {
      if (e.target !== tr) return;
      if (e.key === 'Enter') { e.preventDefault(); if (has) toggle(r, false); else if (onRow) onRow(r, tr); }
      else if (has && e.key === 'ArrowRight' && !isOpen) { e.preventDefault(); toggle(r, false); }
      else if (has && e.key === 'ArrowLeft' && isOpen) { e.preventDefault(); toggle(r, false); }
    });
    return [tr, ...(isOpen ? sortList(r.children).flatMap(k => rowEl(k, depth + 1)) : [])];
  };
  function draw() {
    const keep = document.activeElement && tbody.contains(document.activeElement) ? document.activeElement.closest('tr') : null;
    const keepAt = keep ? [...tbody.children].indexOf(keep) : -1;
    thead.replaceChildren(h('tr', null, cols.map(c => {
      if (c.ctl) return h('th', { scope: 'col', class: cls(c) }, h('span', { class: 'l7-sr' }, c.label || 'On or off'));
      const s = key === c.key ? (dir === 'asc' ? 'ascending' : 'descending') : 'none';
      const inner = c.sort === false ? c.label : sortHead(c, key === c.key ? dir : null);
      const th = h('th', { scope: 'col', class: cls(c), 'aria-sort': c.sort === false ? null : s }, inner);
      if (c.sort !== false) th.firstChild.addEventListener('click', () => { if (key === c.key) dir = dir === 'asc' ? 'desc' : 'asc'; else { key = c.key; dir = c.num ? 'desc' : 'asc'; } draw(); onSort && onSort(key, dir); });
      return th;
    })));
    const list = sortList(rows).flatMap(r => rowEl(r, 0));
    tbody.replaceChildren(...(list.length ? list : [h('tr', null, h('td', { colspan: String(cols.length), class: 'l7-tbl-empty keep' }, empty))]));
    if (tfoot) tfoot.replaceChildren(h('tr', null, cols.map((c, i) => i === nameAt ? h('th', { scope: 'row' }, h('span', { class: 'l7-tname', style: '--d:0' }, h('span', { class: 'l7-tdisc none', 'aria-hidden': 'true' }), h('span', { class: 'l7-tlab' }, total[c.key] ?? 'Total'))) : h('td', { class: cls(c), 'data-label': c.ctl ? null : c.label }, total[c.key] == null || c.ctl ? '' : cell(c, total)))));
    if (keepAt >= 0 && tbody.children[keepAt] && !tbody.contains(document.activeElement)) tbody.children[keepAt].focus({ preventScroll: true });
  }
  draw();
  if (caption) table.append(h('caption', null, caption));
  table.append(thead, tbody); if (tfoot) table.append(tfoot);
  wrap.append(table);
  return { el: wrap, redraw: draw, opened: () => [...opened] };
}

/* ---------- more charts, all on the one tooltip ---------- */
const tipAt = (el, parts) => { const r = el.getBoundingClientRect(); showTip(r.left + r.width / 2, r.top, parts); };
function hoverTip(el, parts) {
  el.addEventListener('pointerenter', () => tipAt(el, typeof parts === 'function' ? parts() : parts));
  el.addEventListener('pointerleave', hideTip);
  el.addEventListener('focus', () => tipAt(el, typeof parts === 'function' ? parts() : parts));
  el.addEventListener('blur', hideTip);
}
/** A line in a card: this period solid, the last one dashed, crosshair and tooltip (the hero line in card ink). */
export function lineChart(opts = {}) { return h('div', { class: 'l7-linec' }, heroLine(opts)); }
/** A split bar: one total split into parts, colored by channel (never by rank). parts: [{ label, value, color, tip }]. */
export function stackBar({ parts = [], fmt = v => String(v), label = 'Split' } = {}) {
  const sum = parts.reduce((a, p) => a + (+p.value || 0), 0) || 1;
  const bar = h('div', { class: 'l7-split', role: 'img', 'aria-label': label + ': ' + parts.map(p => p.label + ' ' + fmt(p.value)).join(', ') });
  /* whole percents that add up to 100 (largest remainder), so a split never reads 99% or 101% */
  const raw = parts.map(p => ((+p.value || 0) / sum) * 100), pc = raw.map(Math.floor);
  let left = parts.some(p => +p.value > 0) ? 100 - pc.reduce((a, v) => a + v, 0) : 0;
  raw.map((v, i) => [v - pc[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { pc[i]++; left--; } });
  parts.forEach((p, i) => { const b = h('button', { type: 'button', class: 'l7-split-s', style: `flex:${(+p.value || 0) / sum};background:${p.color}`, 'aria-label': p.label + ', ' + fmt(p.value) }); hoverTip(b, p.tip || { t: p.label, v: fmt(p.value), s: pc[i] + '% of the total' }); bar.append(b); });
  const key = h('div', { class: 'l7-key' }, parts.map((p, i) => h('span', null, h('i', { style: `background:${p.color}` }), p.label, h('b', null, pc[i] + '%'))));
  return h('div', { class: 'l7-splitw' }, bar, key);
}
/** splitRows([{ title, parts, fmt, label }]): several splits (new vs returning, where it sold...) as rows in ONE card,
    so a card never holds just two numbers (DESIGN 5i). Each row is a titled stackBar. */
export function splitRows(rows = []) {
  return h('div', { class: 'l7-splits' }, rows.filter(Boolean).map(r => h('div', null, r.title ? h('h3', null, r.title) : null, stackBar({ parts: r.parts || [], fmt: r.fmt, label: r.label || r.title || 'Split' }))));
}
/** A donut for a part of a whole (five slices at most; more is a table). parts as for stackBar, center: { v, l }. */
export function donut({ parts = [], fmt = v => String(v), center, label = 'Share' } = {}) {
  const sum = parts.reduce((a, p) => a + (+p.value || 0), 0) || 1;
  const R = 42, C = 2 * Math.PI * R, gap = parts.length > 1 ? 1.6 : 0;
  let at = 0;
  const svg = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="trk" cx="50" cy="50" r="${R}"/>${parts.map((p, i) => { const len = Math.max(0, ((+p.value || 0) / sum) * C - gap); const s = `<circle class="sl" data-i="${i}" cx="50" cy="50" r="${R}" stroke="${p.color}" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-at).toFixed(2)}"/>`; at += ((+p.value || 0) / sum) * C; return s; }).join('')}</svg>`;
  const ring = h('div', { class: 'l7-donut', role: 'img', 'aria-label': label + ': ' + parts.map(p => p.label + ' ' + fmt(p.value)).join(', '), html: svg });
  if (center) ring.append(h('div', { class: 'l7-donut-c' }, h('b', { class: 'l7-num' }, typeof center.v === 'string' ? unitize(center.v) : center.v), h('span', null, center.l)));
  ring.querySelectorAll('.sl').forEach(c => { const p = parts[+c.dataset.i]; c.addEventListener('pointermove', e => { ring.classList.add('hov'); c.classList.add('hot'); showTip(e.clientX, e.clientY - 6, p.tip || { t: p.label, v: fmt(p.value), s: Math.round(((+p.value || 0) / sum) * 100) + '% of the total' }); }); c.addEventListener('pointerleave', () => { ring.classList.remove('hov'); c.classList.remove('hot'); hideTip(); }); });
  const key = h('div', { class: 'l7-key col' }, parts.map(p => { const k = h('button', { type: 'button' }, h('i', { style: `background:${p.color}` }), p.label, h('b', null, fmt(p.value))); hoverTip(k, p.tip || { t: p.label, v: fmt(p.value), s: Math.round(((+p.value || 0) / sum) * 100) + '% of the total' }); return k; }));
  return h('div', { class: 'l7-donutw' }, ring, key);
}
/** track(kids, { cls }): the one bar lying down (DESIGN 5b): an 8px track with a flush fill. fill: an <i> with its width;
    its class says what it is (best, own with --own, quiet, good, bad). tick: a left %, the 2px ink mark of a goal. */
export const track = ({ w = 0, cls = '', style = '', tick = null, tag = 'div', attrs = {} } = {}) => h(tag, { class: 'l7-track', ...attrs },
  w > 0 ? h('i', { class: cls || null, style: `width:${Math.min(100, w).toFixed(2)}%${style ? ';' + style : ''}` }) : null, tick != null ? h('i', { class: 'tk', style: `left:${(+tick).toFixed(1)}%` }) : null);
/** A funnel: steps from the first, each bar as wide as its share of the first, the step rate beside it.
    The biggest drop is named in words (never a fourth color). dropFrom: the first step the biggest drop may land on
    (an ad's funnel names it from the click onward: impressions to clicks always loses most and says nothing).
    A page with more to say gives a step its own line: { note } replaces "x% of the step before", { chip } replaces
    "Biggest drop", and drop names the step itself (-1: none). Every funnel in the app is this one. */
export function funnel({ steps = [], fmt = v => String(v), dropFrom = 1, drop, label = 'The steps, one under another' } = {}) {
  const first = +steps[0]?.value || 1;
  let worst = -1, worstRate = 2;
  steps.forEach((s, i) => { if (i >= Math.max(1, dropFrom)) { const r = (+s.value || 0) / (+steps[i - 1].value || 1); if (r < worstRate) { worstRate = r; worst = i; } } });
  if (drop !== undefined) worst = drop == null ? -1 : drop;
  return h('ol', { class: 'l7-fun', 'aria-label': label }, steps.map((s, i) => {
    const pctOfFirst = ((+s.value || 0) / first) * 100, rate = i ? ((+s.value || 0) / (+steps[i - 1].value || 1)) * 100 : null;
    const note = s.note != null ? s.note : rate == null ? 'Start' : rate.toFixed(1) + '% of the step before';
    const row = h('li', { tabindex: '0', class: i === worst ? 'drop' : null },
      h('div', { class: 'l7-fun-h' }, h('span', null, s.label), h('b', null, fmt(s.value))),
      track({ w: Math.max(1.5, pctOfFirst) }),
      h('div', { class: 'l7-fun-r' }, h('span', null, note), i === worst ? s.chip || h('em', null, 'Biggest drop') : null));
    hoverTip(row, { t: s.label, v: fmt(s.value), s: s.note != null ? s.note : rate == null ? 'Where the funnel starts' : rate.toFixed(1) + '% of ' + steps[i - 1].label.toLowerCase() + ', ' + pctOfFirst.toFixed(1) + '% of the start' });
    return row;
  }));
}
/** Ranked bars: one row per item (a name, a bar, the value), longest first, for names too long to sit under a column
    (products, pages, devices). rows: [{ label, sub, value, valueText, chip, tip: { t, v, s } }]. best: ember on the top
    row. onPick(row, el) makes every row a button. Hover brightens the row, the rest dim a step; never a lift. */
export function rankBars({ rows = [], best = true, onPick, label = 'Ranked' } = {}) {
  const top = Math.max(0, ...rows.map(r => (okN(r.value) ? +r.value : 0))) || 1;
  const list = h('ol', { class: 'l7-rank', 'aria-label': label });
  rows.forEach((r, i) => {
    const w = okN(r.value) && +r.value > 0 ? Math.max(1.5, (+r.value / top) * 100) : 0;
    const inner = [h('span', { class: 'l7-rank-l' }, h('b', null, r.label), r.sub ? h('small', null, r.sub) : null),
      track({ w, cls: r.color ? 'own' : i === 0 && best ? 'best' : '', style: r.color ? `--own:${r.color}` : '' }),
      h('span', { class: 'l7-rank-v' }, r.valueText != null ? r.valueText : String(r.value ?? ''), r.chip || null)];
    const el = onPick ? h('button', { type: 'button', class: 'l7-rank-r go', 'aria-label': [r.label, r.valueText].filter(Boolean).join(', ') }, ...inner) : h('div', { class: 'l7-rank-r', tabindex: '0' }, ...inner);
    if (r.tip) hoverTip(el, r.tip);
    el.addEventListener('pointerenter', () => list.classList.add('hov'));
    el.addEventListener('pointerleave', () => list.classList.remove('hov'));
    if (onPick) el.addEventListener('click', () => { hideTip(); onPick(r, el); });
    list.append(h('li', null, el));
  });
  return list;
}
/** A heatmap: one ink ramp (calm faint, busy firm), the peak in ember. A missing cell is a dashed ring.
    rows / cols: labels; cells[r][c]: a number or null; tip(r, c, v) -> { t, v, s }.
    key: the four legend words, low to high then the gap (default Calm, Busy, Peak, No data); keyTitle names what they
    measure ("Sales per send:"). Say what the steps measure whenever the page can. */
export function heatmap({ rows = [], cols = [], cells = [], fmt = v => String(v), tip, label = 'Heatmap', xTitle, yTitle, colLabel, key: words = ['Calm', 'Busy', 'Peak', 'No data'], keyTitle } = {}) {
  const vals = cells.flat().filter(v => v != null).sort((a, b) => a - b);
  const q = f => vals[Math.min(vals.length - 1, Math.floor(f * vals.length))] ?? 0;
  const busy = q(.6), peak = q(.9);
  const grid = h('div', { class: 'l7-heat', role: 'table', 'aria-label': label, style: `grid-template-columns:auto repeat(${cols.length},minmax(0,1fr))` });
  grid.append(h('span', { role: 'columnheader', class: 'hx' }), ...cols.map((c, i) => h('span', { role: 'columnheader', class: 'hx', 'aria-label': c }, colLabel ? colLabel(c, i) : c)));
  rows.forEach((r, ri) => {
    grid.append(h('span', { role: 'rowheader', class: 'hy' }, r));
    cols.forEach((c, ci) => {
      const v = cells[ri]?.[ci];
      const step = v == null ? 'gap' : v >= peak ? 'peak' : v >= busy ? 'busy' : 'calm';
      const b = h('button', { type: 'button', role: 'cell', class: 'hc ' + step, 'aria-label': r + ' ' + c + ': ' + (v == null ? 'no data' : fmt(v)) });
      hoverTip(b, () => (tip ? tip(ri, ci, v) : { t: r + ' ' + c, v: v == null ? 'No data' : fmt(v) }));
      grid.append(b);
    });
  });
  const key = h('div', { class: 'l7-key' }, keyTitle ? h('b', { class: 'l7-key-t' }, keyTitle) : null, ...['calm', 'busy', 'peak', 'gap'].map((k, i) => h('span', null, h('i', { class: 'hk ' + k }), words[i])));
  return h('div', { class: 'l7-heatw' + (yTitle ? ' has-y' : '') }, yTitle ? h('div', { class: 'l7-ax-y', 'aria-hidden': 'true' }, yTitle) : null, grid, xTitle ? h('div', { class: 'l7-ax-x', 'aria-hidden': 'true' }, xTitle) : null, key);
}
/** Pick any metric from any connected platform for a pinned tile. platforms: [{ id (a SOURCES key), connected,
    metrics: [{ id, label, note }] }]. onPick({ src, id, label }). Not connected platforms show, with the reason. */
export function metricPicker({ platforms = [], value, onPick, title = 'Pick a metric' } = {}) {
  let only = 'all';
  const q = h('input', { type: 'search', class: 'l7-lib-q', placeholder: 'Search metrics', 'aria-label': 'Search metrics' });
  const chipsRow = h('div', { class: 'l7-mp-f' });
  const list = h('div', { class: 'l7-mp' });
  const draw = () => {
    chipsRow.replaceChildren(...[{ id: 'all', label: 'All' }, ...platforms.map(p => ({ id: p.id, label: SOURCES[p.id] || p.id, off: !p.connected }))].map(c => chip(c.label, { on: only === c.id, cls: c.off ? 'off' : '', onClick: () => { only = c.id; draw(); } })));
    const t = q.value.trim().toLowerCase();
    const groups = platforms.filter(p => only === 'all' || p.id === only).map(p => {
      const ms = p.metrics.filter(m => !t || (m.label + ' ' + (m.note || '') + ' ' + (SOURCES[p.id] || '')).toLowerCase().includes(t));
      if (!ms.length) return null;
      return h('div', { class: 'l7-lib-g' }, h('h3', null, SOURCES[p.id] || p.id, p.connected ? null : h('em', { class: 'l7-soon' }, 'Not connected')),
        h('div', { class: 'l7-mp-list' }, ms.map(m => { const on = value && value.src === p.id && value.id === m.id; const b = h('button', { type: 'button', class: 'l7-mp-i', 'aria-pressed': String(!!on), disabled: p.connected ? null : '' }, h('span', null, h('b', null, m.label), h('small', null, p.connected ? m.note || '' : 'Connect ' + (SOURCES[p.id] || p.id) + ' in Settings to use this')), srcBadge(m.src || p.id), ic('check')); b.addEventListener('click', () => { if (!p.connected) return; s.close(); onPick && onPick({ src: p.id, id: m.id, label: m.label }); }); return b; })));
    }).filter(Boolean);
    list.replaceChildren(...(groups.length ? groups : [h('p', { class: 'l7-empty' }, 'No metric matches that.')]));
  };
  q.addEventListener('input', draw);
  draw();
  const s = sheet7({ title, wide: true, body: h('div', null, q, chipsRow, list) });
  setTimeout(() => q.focus(), 60);
  return s;
}

/** A cohort table: customers grouped by the month they first bought, and the share still buying N months later.
    Cells are shaded by value (one hue, never a rainbow) and always carry the number. cohorts: [{ label, size, cells: [0..1] }]. */
export function cohortTable({ cohorts = [], cols = [], label = 'Cohorts', fmtSize = v => String(v), fmt = v => Math.round(v * 100) + '%', shadeFirst = false, tip, short = c => c } = {}) {
  const shaded = c => (shadeFirst ? c.cells : c.cells.slice(1)).filter(v => v != null);
  const max = Math.max(0.0001, ...cohorts.flatMap(shaded));
  const min = shadeFirst ? Math.min(...cohorts.flatMap(shaded)) : 0;
  const t = h('table', { class: 'l7-coh' }, h('caption', { class: 'l7-sr' }, label),
    h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'First order'), h('th', { scope: 'col', class: 'n' }, 'Customers'), cols.map(c => h('th', { scope: 'col', class: 'n' }, c)))),
    h('tbody', null, cohorts.map(c => h('tr', null, h('th', { scope: 'row' }, c.label), h('td', { class: 'n sz', 'data-label': 'Customers' }, fmtSize(c.size)),
      cols.map((col, i) => { const v = c.cells[i]; const dl = short(col); if (v == null) return h('td', { class: 'n nil', 'data-label': dl }, ''); const a = i === 0 && !shadeFirst ? 0 : Math.round(((v - min) / Math.max(1e-9, max - min)) * 70); const td = h('td', { class: 'n', 'data-label': dl, style: `--a:${a}%`, tabindex: tip ? '0' : null }, fmt(v)); if (tip) hoverTip(td, () => tip(c, i, v)); return td; })))));
  return h('div', { class: 'l7-cohw', style: `--n:${Math.min(cols.length, 6)};--n4:${cols.length <= 6 ? cols.length : 4}` }, t);
}
/** Combinations (an UpSet chart): which sets of things happen together, for more than three sets where a Venn stops
    reading. sets: [{ id, label, color }] (the columns of dots, colored by series); rows: [{ members: [id], value,
    valueText, sub, tip }] biggest first. Each row: a dot per set (filled when the row holds it, joined by a line), a bar
    in a well as long as its value, the value. onPick(row, el) makes rows buttons. Hover brightens the row and dims the
    rest; never a lift. On a phone the dots stay on the left and the bar drops under them. */
export function comboBars({ sets = [], rows = [], onPick, label = 'Combinations', best = true } = {}) {
  const top = Math.max(0, ...rows.map(r => (okN(r.value) ? +r.value : 0))) || 1;
  /* logo mode: every set carries a logo (an SVG string, icons.js sourceLogo). Each row then leads with the logos of
     its members joined by "+" and their names, which reads at a glance; no dot matrix, no rotated header. */
  const logos = sets.length > 0 && sets.every(s => s.logo);
  const hasHl = rows.some(r => r.hl != null);
  const head = logos ? null : h('div', { class: 'l7-combo-h', 'aria-hidden': 'true', style: `--k:${sets.length}` },
    h('span', { class: 'l7-combo-dots' }, sets.map(s => h('span', { class: 'l7-combo-sl' }, s.label))), h('span'), h('span'));
  const list = h('ol', { class: 'l7-combo' + (logos ? ' logos' : ''), 'aria-label': label, style: `--k:${sets.length}` });
  const logoOf = s => { const sp = h('span', { class: 'l7-combo-ico', 'aria-hidden': 'true' }); sp.innerHTML = s.logo; return sp; };
  rows.forEach((r, i) => {
    const on = new Set(r.members || []);
    const idx = sets.map((s, k) => (on.has(s.id) ? k : -1)).filter(k => k >= 0);
    const w = okN(r.value) && +r.value > 0 ? Math.max(1.5, (+r.value / top) * 100) : 0;
    const name = sets.filter(s => on.has(s.id)).map(s => s.label).join(' and ');
    const dots = logos
      ? h('span', { class: 'l7-combo-lead' }, h('span', { class: 'l7-combo-icos' }, sets.filter(s => on.has(s.id)).flatMap((s, k) => (k ? [h('i', { 'aria-hidden': 'true' }, '+'), logoOf(s)] : [logoOf(s)]))), h('b', null, r.name || name))
      : h('span', { class: 'l7-combo-dots', 'aria-hidden': 'true' },
        idx.length > 1 ? h('i', { class: 'l7-combo-j', style: `--a:${idx[0]};--b:${idx[idx.length - 1]}` }) : null,
        sets.map(s => h('span', { class: 'l7-combo-d' + (on.has(s.id) ? ' on' : ''), style: on.has(s.id) && s.color ? `--c:${s.color}` : null })));
    const lit = hasHl ? !!r.hl : i === 0 && best;
    const inner = [dots, track({ w, cls: lit ? 'best' : '' }),
      h('span', { class: 'l7-rank-v' }, h('span', null, r.valueText != null ? r.valueText : String(r.value ?? '')), r.sub ? h('small', null, r.sub) : null)];
    const aria = (name || 'None') + ', ' + (r.valueText != null ? r.valueText : r.value) + (r.sub ? ', ' + r.sub : '');
    const el = onPick ? h('button', { type: 'button', class: 'l7-combo-r go', 'aria-label': aria }, ...inner) : h('div', { class: 'l7-combo-r', tabindex: '0', 'aria-label': aria }, ...inner);
    hoverTip(el, r.tip || { t: name, v: r.valueText != null ? r.valueText : String(r.value), s: r.sub || null });
    el.addEventListener('pointerenter', () => list.classList.add('hov'));
    el.addEventListener('pointerleave', () => list.classList.remove('hov'));
    if (onPick) el.addEventListener('click', () => { hideTip(); onPick(r, el); });
    list.append(h('li', null, el));
  });
  return h('div', { class: 'l7-combow' + (logos ? ' logos' : '') }, head, list);
}
/** A step line: a value that changes in jumps and holds (a daily budget, a goal, a price). points: [{ label, value }]. */
export function stepChart({ points = [], fmt = v => String(v), axis, label = 'Steps', from, to } = {}) {
  const n = points.length, ax = axis || fmt;
  const top = niceTop(Math.max(1, ...points.map(p => +p.value || 0)));
  const X = i => (n <= 1 ? 50 : (i / (n - 1)) * 100), Y = v => 100 - ((+v || 0) / top) * 100;
  let d = ''; points.forEach((p, i) => { d += i ? ` L${X(i).toFixed(2)} ${Y(points[i - 1].value).toFixed(2)} L${X(i).toFixed(2)} ${Y(p.value).toFixed(2)}` : `M0 ${Y(p.value).toFixed(2)}`; });
  const box = h('div', { class: 'l7-hsv', tabindex: '0', role: 'img', 'aria-label': label, html: `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="sl" d="${d}"/></svg>` });
  box.prepend(h('div', { class: 'l7-hgrid', 'aria-hidden': 'true' }, [1, 0.5, 0].map(f => h('i', { class: f === 0 ? 'base' : '', style: `top:${(100 - f * 100).toFixed(1)}%` }, h('span', null, ax(top * f))))));
  const xl = h('i', { class: 'xl' }), xd = h('i', { class: 'xd' }); box.append(xl, xd);
  const show = i => { if (i < 0) { box.classList.remove('on'); hideTip(); return; } const r = box.getBoundingClientRect(), x = (X(i) / 100) * r.width, y = (Y(points[i].value) / 100) * r.height; xl.style.transform = `translateX(${x}px)`; xd.style.transform = `translate(${x}px, ${y}px)`; box.classList.add('on'); showTip(r.left + x, r.top + y, points[i].tip || { t: points[i].label, v: fmt(points[i].value) }); };
  const at = cx => { const r = box.getBoundingClientRect(); return Math.round(Math.max(0, Math.min(1, (cx - r.left) / r.width)) * (n - 1)); };
  box.addEventListener('pointermove', e => show(at(e.clientX))); box.addEventListener('pointerleave', () => show(-1));
  return h('div', { class: 'l7-linec l7-stepline', style: 'height:200px' }, h('div', { class: 'l7-hspark' }, box, h('div', { class: 'l7-hsx', 'aria-hidden': 'true' }, h('span', null, from || points[0]?.label || ''), h('span', null, to || points[n - 1]?.label || ''))));
}
/** A histogram: how many fall in each range (order values, days by sales). values: numbers; bins: count or edges. */
export function histogram({ values = [], bins = 8, fmt = v => String(v), unit = 'days', label = 'Spread', height = 200 } = {}) {
  const lo = Math.min(...values), hi = Math.max(...values);
  const edges = Array.isArray(bins) ? bins : Array.from({ length: bins + 1 }, (_, i) => lo + ((hi - lo) * i) / bins);
  const counts = edges.slice(0, -1).map((e, i) => values.filter(v => v >= e && (i === edges.length - 2 ? v <= edges[i + 1] : v < edges[i + 1])).length);
  const pts = counts.map((c, i) => ({ label: fmt(edges[i]), value: c, tip: { t: fmt(edges[i]) + ' to ' + fmt(edges[i + 1]), v: c + ' ' + unit, s: Math.round((c / values.length) * 100) + '% of all ' + unit } }));
  return h('div', { class: 'l7-hist', role: 'img', 'aria-label': label }, barChart({ points: pts, axis: v => String(Math.round(v * 10) / 10), best: false, height, labelEvery: 1 }), h('div', { class: 'l7-ax-x' }, label));
}

/** A sparkline: a small trend with the last point marked; hover any point for the tooltip. points: [{ label, value }]. */
export function spark({ points = [], fmt = v => String(v), label = 'Trend', w = 120, ht = 36 } = {}) {
  const n = points.length, vs = points.map(p => +p.value || 0), lo = Math.min(...vs), hi = Math.max(...vs), span = hi - lo || 1;
  const X = i => (n <= 1 ? w / 2 : (i / (n - 1)) * (w - 4) + 2), Y = v => ht - 3 - ((v - lo) / span) * (ht - 6);
  const d = vs.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' ');
  const el = h('div', { class: 'l7-spark', role: 'img', 'aria-label': label + ', last ' + fmt(vs[n - 1]), html: `<svg viewBox="0 0 ${w} ${ht}" width="${w}" height="${ht}" aria-hidden="true"><path d="${d}"/><circle cx="${X(n - 1)}" cy="${Y(vs[n - 1])}" r="3"/></svg>` });
  el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); const i = Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1)))); showTip(r.left + (X(i) / w) * r.width, r.top + (Y(vs[i]) / ht) * r.height, { t: points[i].label, v: fmt(vs[i]) }); });
  el.addEventListener('pointerleave', hideTip);
  return el;
}

/* ---------- states (DESIGN 5e) ---------- */
/** Relative near now, absolute further back; the exact time goes in title. */
export function relTime(when, now = Date.now()) {
  const t = new Date(when).getTime(), m = Math.round((now - t) / 60000);
  if (!isFinite(m)) return '';
  if (m < 1) return 'just now'; if (m < 60) return m + ' min ago';
  const hr = Math.round(m / 60); if (hr < 24) return hr + (hr === 1 ? ' hour ago' : ' hours ago');
  return new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
/** Prints nothing in v7: the top-bar Refresh is the only freshness control, so no card says "Updated 4 min ago".
   Kept as a no-op so an old call site cannot bring the line back. */
export function staleTag() { return null; }
/** A card's state: kind = empty | filtered | error | noaccess. Says what happened and what to do.
   loud: tinted and standing on the page ground by itself (an error the whole page is about, not a card's state). */
export function stateBox({ kind = 'empty', title, text, action, onAction, compact, loud } = {}) {
  const icons = { empty: 'empty', filtered: 'filter', error: 'alert', noaccess: 'lock' };
  const retry = kind === 'error' && !loud; /* a loud box's action goes somewhere (See the runs), it is not a Retry. A Retry is a plain button: ember is the page's one main action */
  const b = action ? btn(action, { icon: retry ? 'refresh' : null, onClick: onAction }) : null;
  return h('div', { class: 'l7-sbox ' + kind + (compact ? ' compact' : '') + (loud ? ' loud' : ''), role: kind === 'error' ? 'alert' : null }, h('span', { class: 'l7-sbox-i', 'aria-hidden': 'true' }, ic(icons[kind] || 'empty')), h('div', null, h('h3', null, title), text ? h('p', null, text) : null, b));
}
/** Something is wrong or missing, in one look on every page: the red triangle, then ink words on a neutral box. Never a
    pink fill, a red outline or a loose red sentence. note: true is the same box for a fact that is not a problem (the
    info mark, gray). more: a small gray line under the words, end: a button. A single late or under-goal thing in a row
    is not a warning box: it is the red pill with gray words after it. */
export function warn7(text, { title, more, end, note = false } = {}) {
  return h('div', { class: 'l7-warn' + (note ? ' note' : ''), role: note ? 'note' : 'status' }, ic(note ? 'info' : 'alert'),
    h('div', null, title ? h('b', null, title) : null, text ? h('p', null, text) : null, more ? h('small', null, more) : null), end || null);
}
/** A skeleton shaped like the card: 'bars' | 'tiles' | 'rows' | 'switches' (label rows with a switch) | 'line'. Shimmer holds still under reduced motion. */
export function skeleton7(shape = 'bars', { n } = {}) {
  const box = h('div', { class: 'l7-skel ' + shape, 'aria-busy': 'true', 'aria-label': 'Loading' });
  if (shape === 'bars') box.append(...Array.from({ length: n || 14 }, (_, i) => h('i', { style: `height:${30 + ((i * 37) % 60)}%` })));
  else if (shape === 'tiles') box.append(...Array.from({ length: n || 4 }, () => h('i')));
  else if (shape === 'rows') box.append(...Array.from({ length: n || 5 }, () => h('i')));
  else if (shape === 'switches') box.append(...Array.from({ length: n || 3 }, () => h('div', null, h('span', null, h('i'), h('i')), h('i'))), h('i', { class: 'l7-skel-foot' }));
  else box.append(h('i'));
  return box;
}
/** Show a skeleton only if the wait passes 300ms, then swap in what the promise draws. draw(result) -> node. */
export function loading7(host, promise, draw, shape = 'bars') {
  const t = setTimeout(() => host.replaceChildren(skeleton7(shape)), 300);
  return promise.then(r => { clearTimeout(t); host.replaceChildren(draw(r)); }, e => { clearTimeout(t); host.replaceChildren(stateBox({ kind: 'error', title: 'This did not load', text: String(e && e.message || e), action: 'Retry' })); });
}

/* ---------- toast (DESIGN 5f) ---------- */
let TOASTS = null;
/** A toast from its edge: 4s or more (longer for long text, paused while the pointer is on it), role=status, Undo, swipe away. */
export function toast7({ text, undo, ms, tone, icon } = {}) {
  if (!TOASTS) { TOASTS = h('div', { class: 'l7-toasts l7', role: 'status', 'aria-live': 'polite' }); document.body.append(TOASTS); }
  const life = Math.max(4000, ms || 0, 2500 + String(text).length * 60);
  const t = h('div', { class: 'l7-toast' + (tone === 'bad' ? ' bad' : ''), role: tone === 'bad' ? 'alert' : null }, ic(icon || (tone === 'bad' ? 'alert' : 'check')), h('span', null, text));
  let timer, left = life, t0;
  const close = () => { clearTimeout(timer); t.classList.add('out'); setTimeout(() => t.remove(), 182); };
  if (undo) t.append(btn('Undo', { kind: 'quiet', onClick: () => { undo(); close(); } }));
  t.append(h('button', { type: 'button', class: 'l7-toast-x', 'aria-label': 'Dismiss', onclick: close }, ic('close')));
  const run = () => { t0 = Date.now(); timer = setTimeout(close, left); };
  t.addEventListener('pointerenter', () => { clearTimeout(timer); left -= Date.now() - t0; });
  t.addEventListener('pointerleave', run);
  let x0 = null;
  t.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; x0 = e.clientX; t.setPointerCapture(e.pointerId); t.style.transition = 'none'; });
  t.addEventListener('pointermove', e => { if (x0 != null) t.style.transform = `translateX(${e.clientX - x0}px)`; });
  t.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; t.style.transition = ''; if (Math.abs(dx) > 80) close(); else t.style.transform = ''; });
  modeFrom(document.activeElement, t);
  TOASTS.append(t);
  requestAnimationFrame(() => t.classList.add('on'));
  run();
  return { close };
}

/* ---------- floating popover (listbox, calendar): grows from its trigger, closes on outside press and Escape ---------- */
let POP = null, POP_ANCHOR = null, POP_CLOSE = null;
function closePop(focus = true) {
  if (!POP) return;
  POP.classList.remove('on'); POP.style.transform = ''; if (POP_ANCHOR) veil(null); POP_ANCHOR && POP_ANCHOR.setAttribute('aria-expanded', 'false');
  const a = POP_ANCHOR; POP_ANCHOR = null; const f = POP_CLOSE; POP_CLOSE = null;
  f && f(); focus && a && a.focus && a.focus();
}
/* an open inline month (field type date, inline) counts as a popover: only one of them is open at a time */
let INLINE_SHUT = null;
const closeInline = () => { const f = INLINE_SHUT; INLINE_SHUT = null; if (f) f(false); };
/* on a phone it is the same bottom sheet as every other (name: its title) */
function openPop(anchor, el, { onClose, width, name = '' } = {}) {
  if (POP_ANCHOR === anchor) { closePop(); return false; }
  closePop(false); closeMenu(); closeInline();
  if (!POP) {
    POP = h('div', { class: 'l7-fpop' }); document.body.append(POP);
    document.addEventListener('pointerdown', e => { if (POP_ANCHOR && e.target !== VEIL && !POP.contains(e.target) && !POP_ANCHOR.contains(e.target)) closePop(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && POP_ANCHOR) { e.stopImmediatePropagation(); closePop(); } });
    onWide(() => closePop(false));
    addEventListener('scroll', e => { if (POP_ANCHOR && !POP.classList.contains('low') && !(e.target instanceof Node && POP.contains(e.target))) closePop(false); }, true);
  }
  const low = phone(), top7 = low ? sheetTop({ title: name, onClose: () => closePop() }) : [];
  POP.replaceChildren(...top7, el); POP_ANCHOR = anchor; POP_CLOSE = onClose || null;
  anchor.setAttribute('aria-expanded', 'true'); modeFrom(anchor, POP); modeFrom(anchor, el);
  POP.classList.toggle('low', low);
  if (low) { riseLow(POP, top7[0], () => closePop()); return true; }
  POP.style.width = width ? width + 'px' : '';
  const r = anchor.getBoundingClientRect(), vw = document.documentElement.clientWidth || innerWidth;
  POP.classList.add('on');
  const w = POP.offsetWidth, ht = POP.offsetHeight;
  const left = Math.max(12, Math.min(vw - w - 12, r.left)); let top = r.bottom + 6;
  const up = top + ht > innerHeight - 8 && r.top - ht - 6 > 8;
  if (up) top = r.top - ht - 6;
  POP.style.left = left + 'px'; POP.style.top = Math.max(8, top) + 'px';
  POP.style.setProperty('--origin', (r.left + r.width / 2 - left) + 'px ' + (up ? '100%' : '0'));
  return true;
}

/* ---------- our own dropdown ---------- */
let LBID = 0;
/** A dropdown (replaces the native select): a button that opens a listbox growing from it. Keyboard: Enter, Space or
    the arrows open it; arrows move, Home and End jump, a letter jumps to the next option starting with it, Enter picks,
    Escape closes. options: [{ value, label, note }]. Returns { el, button, value(), set(v) }. */
export function select7({ value, options = [], onChange, label = 'Choose', disabled = false, id } = {}) {
  const lid = 'l7lb' + (++LBID);
  const cur = () => options.find(o => o.value === value) || options[0];
  const txt = h('span', { class: 'l7-dd-v' });
  const b = h('button', { type: 'button', id, class: 'l7-dd', role: 'combobox', 'aria-haspopup': 'listbox', 'aria-expanded': 'false', 'aria-controls': lid, 'aria-label': id ? null : label, disabled: disabled ? '' : null }, txt, ic('chevron', 'cv'));
  const paint = () => { const o = cur(); txt.textContent = o ? o.label : ''; };
  paint();
  let act = 0, list = null, opts = [];
  const mark = i => { act = Math.max(0, Math.min(opts.length - 1, i)); opts.forEach((o, j) => o.classList.toggle('act', j === act)); list.setAttribute('aria-activedescendant', opts[act].id); opts[act].scrollIntoView({ block: 'nearest' }); };
  const pick = i => { value = options[i].value; paint(); closePop(); onChange && onChange(value); };
  const open = () => {
    opts = options.map((o, i) => { const el = h('div', { role: 'option', id: lid + '-' + i, class: 'l7-lb-o', 'aria-selected': String(o.value === value) }, h('span', null, o.label, o.note ? h('small', null, o.note) : null), ic('check')); el.addEventListener('pointerenter', () => mark(i)); el.addEventListener('click', () => pick(i)); return el; });
    list = h('div', { class: 'l7-lb', role: 'listbox', id: lid, tabindex: '-1', 'aria-label': label }, opts);
    list.addEventListener('keydown', key);
    if (openPop(b, list, { width: Math.max(b.offsetWidth, 240), name: label })) { mark(Math.max(0, options.findIndex(o => o.value === value))); list.focus({ preventScroll: true }); }
  };
  let typed = '', typedAt = 0;
  function key(e) {
    if (e.key === 'ArrowDown') { mark(act + 1); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { mark(act - 1); e.preventDefault(); }
    else if (e.key === 'Home') { mark(0); e.preventDefault(); }
    else if (e.key === 'End') { mark(opts.length - 1); e.preventDefault(); }
    else if (e.key === 'Enter' || e.key === ' ') { pick(act); e.preventDefault(); }
    else if (e.key === 'Tab') closePop(false);
    else if (e.key.length === 1 && /\S/.test(e.key)) {
      const now = Date.now(); typed = now - typedAt < 600 ? typed + e.key.toLowerCase() : e.key.toLowerCase(); typedAt = now;
      const start = typed.length > 1 ? act : act + 1;
      for (let k = 0; k < options.length; k++) { const i = (start + k) % options.length; if (options[i].label.toLowerCase().startsWith(typed)) { mark(i); break; } }
    }
  }
  b.addEventListener('click', open);
  b.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); } });
  return { el: b, button: b, value: () => value, set: v => { value = v; paint(); } };
}

/* ---------- forms ---------- */
let FID = 0;
/* A field left by pressing something else is checked when that press lands, just before what was pressed hears of it: its error
   line pushes the fields under it down, and a button that moves away mid-press is never pressed. Left by Tab, it is checked at once. */
let PRESS = null, PRESS_ON = false;
function afterPress(fn) { if (PRESS) PRESS.push(fn); else fn(); }
function watchPress() {
  if (PRESS_ON) return; PRESS_ON = true;
  const land = () => { const q = PRESS; PRESS = null; if (q) q.forEach(f => f()); };
  document.addEventListener('mousedown', () => { PRESS = PRESS || []; }, true);
  document.addEventListener('mouseup', () => setTimeout(land), true);   // a press let go somewhere else has no click
  document.addEventListener('click', land, true);
  document.addEventListener('keydown', land, true);
}
/** A labeled field (DESIGN 5f): the label above, never a placeholder as the label, a hint, checked when the field is
    left (validate(value) returns an error sentence or ''). type: text, number (typed, arrow keys step; no wheel, no
    drag), email, select (our dropdown, options) or date (our calendar). Disabled says why. */
export function field({ label, type = 'text', value = '', hint, options = [], disabled = false, why, validate, required = false, min, max, step = 1, placeholder, onInput, today, first, future = false, rows = 4, inline = false } = {}) {
  const id = 'l7f' + (++FID), hid = id + '-h', eid = id + '-e';
  let input, read;
  if (type === 'select') {
    const s = select7({ value, options, label, disabled, id, onChange: v => { onInput && onInput(v); run(); } });
    input = s.button; read = s.value;
  } else if (type === 'date') {
    let v = value;
    const said = x => (future ? dayShort(x) : longDate(x));
    const txt = h('span', { class: 'l7-dd-v' }, v ? said(v) : 'Pick a date');
    input = h('button', { type: 'button', id, class: 'l7-dd', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', disabled: disabled ? '' : null }, ic('calendar', 'lead'), txt);
    read = () => v;
    /* inline: the month opens under the field, inside its sheet or card (a popover would spill past a sheet) */
    let box = null, quiet = null;
    input.addEventListener('click', () => {
      if (inline && box) { box.remove(); box = null; input.setAttribute('aria-expanded', 'false'); if (INLINE_SHUT === quiet) INLINE_SHUT = null; return; }
      /* future: a due date, so today is marked, later days open and nothing before min (or first) can be picked */
      const now = today || iso(new Date());
      const shut = (focus = true) => { if (inline) { if (box) box.remove(); box = null; input.setAttribute('aria-expanded', 'false'); if (INLINE_SHUT === quiet) INLINE_SHUT = null; if (focus) input.focus(); } else closePop(); };
      const cal = calendar({ from: v || null, today: now, max: future ? max || null : max || now, min: min || first, months: 1, single: true,
        onChange: r => { v = r.from; txt.textContent = said(v); onInput && onInput(v); run(); }, onDone: shut });
      const pane = h('div', { class: 'l7-calp' + (inline ? ' inl' : ''), role: 'dialog', 'aria-label': label }, cal);
      if (inline) { closePop(false); closeMenu(); closeInline(); quiet = () => shut(false); INLINE_SHUT = quiet; box = pane; input.after(box); input.setAttribute('aria-expanded', 'true'); box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } }); setTimeout(cal.focusOn, 30); }
      else if (openPop(input, pane, { name: label })) setTimeout(cal.focusOn, 30);
    });
  } else if (type === 'textarea') {
    input = h('textarea', { id, class: 'l7-in l7-ta', rows: String(rows), disabled: disabled ? '' : null, placeholder, required: required ? '' : null });
    input.value = value ?? '';
    read = () => input.value;
  } else {
    const num = type === 'number';
    input = h('input', { id, class: 'l7-in', type: num ? 'text' : type, inputmode: num ? 'decimal' : null, value: value ?? '', disabled: disabled ? '' : null, placeholder, required: required ? '' : null, autocomplete: 'off' });
    read = () => input.value;
    if (num) input.addEventListener('keydown', e => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      const cur = parseFloat(input.value) || 0, dec = Math.max((String(step).split('.')[1] || '').length, (String(input.value).split('.')[1] || '').length);
      let nv = cur + (e.key === 'ArrowUp' ? step : -step) * (e.shiftKey ? 10 : 1);
      if (min != null) nv = Math.max(+min, nv); if (max != null) nv = Math.min(+max, nv);
      input.value = nv.toFixed(dec); onInput && onInput(input.value);
    });
  }
  input.setAttribute('aria-describedby', hid + ' ' + eid);
  const err = h('span', { class: 'l7-err', id: eid, role: 'alert' });
  const el = h('div', { class: 'l7-field' + (disabled ? ' off' : '') }, h('label', { for: id }, label), input,
    h('span', { class: 'l7-hint', id: hid }, disabled && why ? why : hint || ''), err);
  let msg = '';
  const setError = m => { msg = m || ''; err.textContent = msg; el.classList.toggle('bad', !!msg); input.setAttribute('aria-invalid', msg ? 'true' : 'false'); };
  function run() { setError(validate ? validate(read()) : required && !read() ? label + ' is needed.' : ''); }
  if (input.tagName === 'INPUT' || input.tagName === 'TEXTAREA') { watchPress(); input.addEventListener('blur', () => afterPress(run)); input.addEventListener('input', () => { if (msg) run(); onInput && onInput(input.value); }); }
  return { el, input, value: read, setError, error: () => msg, check: () => { run(); return !msg; } };
}

/* ---------- table view ---------- */
/** Every chart has a table view (DESIGN 5g): a Chart / Table switch above it, the table built only when asked for.
    table: { cols, rows, total } for table7 (compact rows). */
export function withTable(chart, table, { label = 'Show as', chartLabel = 'Chart' } = {}) {
  const box = h('div', { class: 'l7-view' });
  let tbl = null;
  const sw = seg({ items: [chartLabel, 'Table'], value: chartLabel, label, onChange: v => {
    if (v === 'Table') { if (!tbl) { const cols = table.cols.some(c => c.keep) ? table.cols : (() => { let k = 0; return table.cols.map(c => (c.num && k++ < 2 ? { ...c, keep: true } : c)); })(); tbl = table7({ density: 'compact', ...table, cols }); } box.replaceChildren(tbl); } else box.replaceChildren(chart);
  } });
  box.append(chart);
  startDock();
  return h('div', { class: 'l7-withtbl' }, h('div', { class: 'l7-view-sw' }, sw), box);
}

/* ---------- the frame pass (audit 2026-12-05) ----------
   One pass, run after anything is drawn, so every page gets it without asking:
   - the Chart / Table switch moves into its card's head row (right side), never a row of its own (on a phone's glow
     panel: the chart's title row, off the light);
   - words and shares under three digits ("17%") in a table's number cells keep their natural figures;
   - a card's window pill hides when it says the same as the date chip in the top bar (the shell writes that chip's
     words on <html data-page-win="label|dates">); a card covering other dates keeps its pill. */
let DOCK = null, DOCK_Q = false;
const pageWins = () => String(document.documentElement.dataset.pageWin || '').split('|').map(t => t.trim().toLowerCase()).filter(Boolean);
function dockPass() {
  DOCK_Q = false;
  document.querySelectorAll('.l7-withtbl:not([data-dock])').forEach(el => {
    el.dataset.dock = '1';
    const sw = el.querySelector(':scope > .l7-view-sw'), card = el.parentElement && el.parentElement.closest('.l7-card, .l7-hero');
    if (!sw || !card || el.closest('.l7-sheet, .mp-root, .l7-withtbl .l7-withtbl')) return;
    if (card.querySelector('.l7-withtbl') !== el) return; // one switch per head: the first chart's
    /* on a phone a glow panel's top right corner is the glow's: its switch stands on the chart's own row, never on the light */
    const onGlow = card.classList.contains('l7-hero') && matchMedia('(max-width: 767px)').matches;
    const head = onGlow ? card.querySelector('.l7-one-ch') : card.querySelector(':scope > .l7-card-h');
    if (!head || head.querySelector('.l7-view-sw')) return;
    head.append(sw); el.classList.add('docked');
  });
  /* sideways scrollers (cohort table, wide tables) fade at the edge that has more, so a cut column reads as "scroll", not "broken" */
  document.querySelectorAll('main :is(.l7-cohw, .l7-tbl, .l7-xs):not([data-fade])').forEach(el => {
    el.dataset.fade = '1';
    const upd = () => { const max = el.scrollWidth - el.clientWidth; el.classList.toggle('fade-r', max > 2 && el.scrollLeft < max - 2); el.classList.toggle('fade-l', max > 2 && el.scrollLeft > 2); el.classList.toggle('tall', el.scrollHeight - el.clientHeight > 2); };
    el.addEventListener('scroll', upd, { passive: true });
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(upd).observe(el);
    upd();
  });
  /* words ("No spend") and a share under three digits in a number cell keep their natural figures (v7-system.css, figures) */
  document.querySelectorAll('td.n, td.num').forEach(c => { const t = c.textContent.trim(); const words = !/\d/.test(t); c.classList.toggle('pw', words); c.classList.toggle('pc', words || /^[+\u2212-]?\d{1,2}(\.\d+)?%$/.test(t)); });
  const wins = pageWins();
  /* tiles in one row: their labels are measured together (the last step gives them one height, so the numbers sit on one line) */
  const rows = new Map();
  document.querySelectorAll('main .l7-tile > .l7-lbl').forEach(l => { l.style.minHeight = ''; });
  document.querySelectorAll('main .l7-tile > .l7-lbl').forEach(l => {
    const t = l.parentElement; if (!t.offsetParent) return;
    const k = t.parentElement; let m = rows.get(k); if (!m) rows.set(k, m = new Map());
    const top = Math.round(t.getBoundingClientRect().top / 4); (m.get(top) || m.set(top, []).get(top)).push(l);
  });
  /* where a row's numbers come from (DESIGN 5g): one source for the whole row is said once, on the card's title line, or
     nowhere when the page's question above already names it. Two sources and every tile keeps its own badge, in the short
     form when the long one would push a label onto a second line. */
  const keep = new Set();
  rows.forEach((m, box) => {
    const ls = [...m.values()].flat(), badge = l => l.querySelector(':scope > .l7-src'), ss = ls.map(l => (badge(l) ? badge(l).className : ''));
    const same = ls.length >= 2 && !!ss[0] && ss.every(s => s === ss[0]), card = box.closest('.l7-card, .l7-hero');
    const ask = [...document.querySelectorAll('main .l7-ask')].filter(a => a.compareDocumentPosition(box) & 4).pop();
    const said = same && !!ask && [...ask.querySelectorAll('.l7-src:not(.one)')].some(b => b.className === ss[0]);
    const title = (card && card.querySelector(':scope > .l7-card-h > :is(h2, h3)')) || (ask && ask.querySelector(':scope > :is(b, h2)'));
    if (same && !said && title) {
      let one = [...title.querySelectorAll(':scope > .l7-src.one')].find(b => b.dataset.src === ss[0]);
      if (!one) { one = badge(ls[0]).cloneNode(true); one.classList.add('one'); one.dataset.src = ss[0]; title.append(one); }
      keep.add(one);
    }
    ls.forEach((l, k) => l.classList.toggle('src-same', same && (said || !!title || k > 0)));
    if (!same) { ls.forEach(l => l.classList.remove('src-short')); if (ls.some(l => badge(l) && l.firstChild.getClientRects().length && l.getBoundingClientRect().height > 30)) ls.forEach(l => l.classList.add('src-short')); }
  });
  document.querySelectorAll('main .l7-src.one').forEach(b => { if (!keep.has(b)) b.remove(); });
  rows.forEach(m => m.forEach(ls => { if (ls.length < 2) return; const hMax = Math.max(...ls.map(l => l.getBoundingClientRect().height)); ls.forEach(l => { l.style.minHeight = hMax + 'px'; }); }));
  /* the same words twice on one page say nothing new: the first card keeps its pill, later ones drop it (not in the
     kit's panes, where each side is its own small page: data-pills="all") */
  const seenW = new Set();
  document.querySelectorAll('main .l7-card-h > .l7-win, main .l7-hero .l7-card-h .l7-win').forEach(w => {
    if (w.closest('[data-pills="all"]')) return;
    const t = w.textContent.trim().toLowerCase();
    w.classList.toggle('l7-same', (!!wins.length && wins.includes(t)) || seenW.has(t));
    seenW.add(t);
  });
}
function queueDock() { if (DOCK_Q) return; DOCK_Q = true; requestAnimationFrame(dockPass); }
export function startDock() {
  if (DOCK || typeof MutationObserver === 'undefined' || typeof document === 'undefined') return;
  DOCK = new MutationObserver(queueDock);
  DOCK.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-page-win'] });
  addEventListener('resize', queueDock, { passive: true });
  queueDock();
}
startDock();

/* ---------- several lines, one per channel ---------- */
/** One line per channel, colored by the channel (never by rank), one y-axis, a legend, one crosshair whose tooltip
    lists every channel at that day. series: [{ label, color, values: [numbers] }]; labels: x labels. */
export function channelLines({ series = [], labels = [], fmt = v => String(v), axis, label = 'Sales by channel', height = 240 } = {}) {
  const n = labels.length, ax = axis || fmt;
  const top = niceTop(Math.max(1, ...series.flatMap(s => s.values.map(v => +v || 0))));
  const X = i => (n <= 1 ? 50 : (i / (n - 1)) * 100), Y = v => 100 - ((+v || 0) / top) * 100;
  /* the main series (the first, or any with area: true) gets a soft fill that fades to the base; every line ends on a
     dot with its last value beside it in the right gutter, nudged apart so two labels never touch (dataviz: direct
     labels beat a legend lookup) */
  const gid = 'mlg' + Math.random().toString(36).slice(2, 8);
  const d = s => s.values.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(2) + ' ' + Y(v).toFixed(2)).join(' ');
  const areas = series.map((s, j) => ((s.area ?? j === 0) && n > 1 ? `<linearGradient id="${gid}${j}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${s.color};stop-opacity:.16"/><stop offset="1" style="stop-color:${s.color};stop-opacity:0"/></linearGradient><path class="ma" fill="url(#${gid}${j})" d="${d(s)} L100 100 L0 100 Z"/>` : '')).join('');
  const svg = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${areas}${series.map(s => `<path class="ml" stroke="${s.color}" d="${d(s)}"/>`).join('')}</svg>`;
  const box = h('div', { class: 'l7-hsv l7-mlv' + (n > 1 ? ' has-end' : ''), tabindex: '0', role: 'img', 'aria-label': label + ': ' + series.map(s => s.label + ' ' + fmt(s.values.reduce((a, v) => a + (+v || 0), 0))).join(', '), html: svg });
  box.prepend(h('div', { class: 'l7-hgrid', 'aria-hidden': 'true' }, [1, 0.5, 0].map(f => h('i', { class: f === 0 ? 'base' : '', style: `top:${(100 - f * 100).toFixed(1)}%` }, h('span', null, ax(top * f))))));
  if (n > 1) {
    const ends = series.map(s => ({ y: Y(s.values[n - 1]), s })).sort((p, q) => p.y - q.y);
    ends.forEach(e => { e.el = h('b', { class: 'mlast', 'aria-hidden': 'true' }, ax(+e.s.values[n - 1] || 0)); box.append(h('i', { class: 'mend', 'aria-hidden': 'true', style: `top:${e.y.toFixed(2)}%;background:${e.s.color}` }), e.el); });
    /* a full line (20px) between two end labels, measured on the plot as drawn. When that would push one more than a line
       off its own dot, the top two keep theirs and the crosshair says the rest */
    const place = () => {
      const gap = (20 / Math.max(60, box.clientHeight || height - 64)) * 100, put = list => {
        list.forEach((e, i) => { e.ly = i ? Math.max(e.y, list[i - 1].ly + gap) : e.y; });
        const over = list.length ? list[list.length - 1].ly - 100 : 0; if (over > 0) for (let i = list.length - 1; i >= 0; i--) list[i].ly = Math.min(list[i].ly, i === list.length - 1 ? 100 : list[i + 1].ly - gap);
        return list.every(e => Math.abs(e.ly - e.y) <= gap && e.ly >= 0);
      };
      const top2 = ends.slice(0, 2), shown = put(ends) ? ends : (put(top2), top2);
      ends.forEach(e => { e.el.hidden = !shown.includes(e); e.el.style.top = e.ly.toFixed(2) + '%'; });
    };
    place();
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(place).observe(box);
  }
  const xl = h('i', { class: 'xl' }); box.append(xl);
  const dots = series.map(s => { const d = h('i', { class: 'xd md', style: `background:${s.color}` }); box.append(d); return d; });
  let k = -1;
  const show = i => {
    if (i < 0) { box.classList.remove('on'); hideTip(); k = -1; return; }
    k = i; const r = box.getBoundingClientRect(), x = (X(i) / 100) * r.width;
    xl.style.transform = `translateX(${x}px)`;
    series.forEach((s, j) => { dots[j].style.transform = `translate(${x}px, ${(Y(s.values[i]) / 100) * r.height}px)`; });
    box.classList.add('on');
    const ys = Math.min(...series.map(s => Y(s.values[i])));
    showTip(r.left + x, r.top + (ys / 100) * r.height, { t: labels[i], v: series.map(s => s.label + ' ' + fmt(s.values[i])).join(', ') });
  };
  const at = cx => { const r = box.getBoundingClientRect(); return Math.round(Math.max(0, Math.min(1, (cx - r.left) / r.width)) * (n - 1)); };
  box.addEventListener('pointermove', e => show(at(e.clientX)));
  box.addEventListener('pointerdown', e => show(at(e.clientX)));
  box.addEventListener('pointerleave', () => show(-1));
  box.addEventListener('blur', () => show(-1));
  box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { show(Math.min(n - 1, k + 1)); e.preventDefault(); } else if (e.key === 'ArrowLeft') { show(Math.max(0, k < 0 ? n - 1 : k - 1)); e.preventDefault(); } else if (e.key === 'Escape') show(-1); });
  const key = h('div', { class: 'l7-key' }, series.map(s => h('span', null, h('i', { style: `background:${s.color}` }), s.label)));
  const wrap = h('div', { class: 'l7-linec l7-mline', style: `height:${height}px` }, key, box, lineTicks(labels));
  return wrap;
}

/* ---------- an ad set and its ads (the ad set first rule) ---------- */
/** One ad set as a tile: its scorecard on the left (name, where it sits, a state chip with words, four numbers), its
    ads on the right as thumbnail cards, each with its own two numbers and its share of the set's spend. Meta runs a set
    as one funnel, so an ad is never read without its set beside it.
    set: { name, sub, state: { tone, text }, stats: [{ label, value, src }], note, onClick }
    ads: [{ id, name, thumb, video, stats: [{ label, value, tone }], share (0..1), tag, call, onClick }]
    more: { text, onClick } for "and 4 more ads". */
export function adSetRow({ set = {}, ads = [], more = null } = {}) {
  const stat = s => h('div', { class: 'l7-ss' }, h('span', { class: 'l7-ss-l' }, s.label, s.src ? srcBadge(s.src) : null), h('b', { class: 'l7-num' + (s.tone ? ' l7-t-' + s.tone : '') }, s.value));
  const head = h('div', { class: 'l7-sr-h' }, h('h3', null, set.name || 'Ad set'), set.sub ? h('p', { class: 'l7-wn' }, set.sub) : null);
  const score = h(set.onClick ? 'button' : 'div', { type: set.onClick ? 'button' : null, class: 'l7-sr-score', onclick: set.onClick || null, 'aria-label': set.onClick ? 'Open ' + (set.name || 'the ad set') : null },
    head, set.state ? stateChip(set.state.tone, set.state.text) : null,
    set.call ? h('p', { class: 'l7-sr-call' }, set.call) : null,
    h('div', { class: 'l7-ss-grid' }, (set.stats || []).map(stat)),
    set.note ? h('p', { class: 'l7-sr-note' }, set.note) : null);
  const adEl = a => {
    const pic = a.thumb ? h('img', { src: a.thumb, alt: '', loading: 'lazy', decoding: 'async' }) : noPic();
    const share = a.share != null && isFinite(a.share) ? Math.max(0, Math.min(1, a.share)) : null;
    return h('li', null, h(a.onClick ? 'button' : 'div', { type: a.onClick ? 'button' : null, class: 'l7-ad', onclick: a.onClick || null, 'aria-label': a.onClick ? 'Open ' + (a.name || 'the ad') : null },
      h('span', { class: 'l7-ad-pic' }, pic, a.video ? playMark() : null, a.tag ? h('span', { class: 'l7-ad-tag' }, a.tag) : null),
      h('span', { class: 'l7-ad-n', title: a.name || '' }, a.name || 'Ad'),
      h('span', { class: 'l7-ad-st' }, (a.stats || []).map(s => h('span', null, h('small', null, s.label), h('b', { class: 'l7-num' + (s.tone ? ' l7-t-' + s.tone : '') }, s.value)))),
      share != null ? h('span', { class: 'l7-ad-share', role: 'img', 'aria-label': Math.round(share * 100) + '% of the set’s spend' }, track({ w: share * 100, tag: 'span' }), h('small', null, Math.round(share * 100) + '% of set spend')) : null,
      a.call ? h('span', { class: 'l7-ad-call' }, a.call) : null));
  };
  const list = h('ul', { class: 'l7-sr-ads', 'aria-label': 'Ads in ' + (set.name || 'this set') }, ads.map(adEl),
    more ? h('li', null, h('button', { type: 'button', class: 'l7-ad l7-ad-more', onclick: more.onClick || null }, h('span', null, more.text))) : null);
  const row = h('article', { class: 'l7-setrow' }, score, ads.length || more ? list : h('p', { class: 'l7-empty' }, 'No ads spent in this set.'));
  /* the set's own move: point at an ad and the scorecard shows how much of the set it carries, its siblings step back */
  const peek = h('p', { class: 'l7-sr-peek', 'aria-hidden': 'true' }, h('span', { class: 'l7-sr-peek-bar' }, h('i')), h('span', { class: 'l7-sr-peek-t' }));
  score.append(peek);
  const on = (li, a) => {
    const sh = a.share != null && isFinite(a.share) ? Math.max(0, Math.min(1, a.share)) : null;
    if (sh == null) return;
    row.classList.add('peek'); [...list.children].forEach(x => x.classList.toggle('on', x === li));
    peek.querySelector('i').style.width = (sh * 100).toFixed(1) + '%';
    peek.querySelector('.l7-sr-peek-t').textContent = (a.name || 'This ad') + ' carries ' + Math.round(sh * 100) + '% of this set';
  };
  const off = () => { row.classList.remove('peek'); [...list.children].forEach(x => x.classList.remove('on')); };
  [...list.children].forEach((li, i) => { const a = ads[i]; if (!a) return; li.addEventListener('pointerenter', () => on(li, a)); li.addEventListener('focusin', () => on(li, a)); li.addEventListener('pointerleave', off); li.addEventListener('focusout', off); });
  return row;
}

/** statGrid([{ label, value, src, sub }]): numbers on a flat grid with hairlines, for inside a sheet or a card, so a
    surface never holds tiles in tiles. value may be a node (a goal cell). src adds the source badge. */
export function statGrid(items = []) {
  return h('dl', { class: 'l7-sgrid' }, items.filter(Boolean).map(s => h('div', null,
    h('dt', null, h('span', null, s.label), s.src ? srcBadge(s.src) : null),
    h('dd', { class: 'l7-num' }, s.value), s.sub ? h('dd', { class: 'l7-sg-sub' }, s.sub) : null)));
}

/* ---------- states by address ---------- */
export const STATES = ['empty', 'filtered', 'loading', 'error', 'noaccess'];
/** The state a card should show for review (?state=empty), or null. */
export function stateParam() { try { const v = new URLSearchParams(location.search).get('state'); return STATES.includes(v) ? v : null; } catch { return null; } }
/** draw(): the card body. states: { empty: node, ... }. With ?state=X in the address the card shows that state instead. */
export function byState(draw, states = {}) { const s = stateParam(); return s && states[s] ? (typeof states[s] === 'function' ? states[s]() : states[s]) : draw(); }

/* ---------- the month pace line (Plan > Pace) ---------- */
/** The whole month on one line: run (the running total, null after the last day read), plan (the even pace to the
    goal, dashed), proj (where the month lands, dotted from the last day read), goal (a level mark at the right). Drawn in
    the hero's ink like heroLine; a crosshair follows the pointer or the finger and names the day.
    days: ['2026-12-01', ...]; tip(i) -> { t, v, s } for the day under the pointer. */
export function paceLine({ days = [], run = [], plan = null, proj = null, goal = null, fmt = v => String(v), axis, legend = [], tip, from = '', to = '' } = {}) {
  const n = days.length;
  const vals = [...run, ...(plan || []), ...(proj || []), goal].filter(v => v != null && isFinite(+v)).map(Number);
  const top = niceTop(Math.max(0, ...vals));
  const X = i => (n <= 1 ? 50 : (i / (n - 1)) * 100), Y = v => 100 - ((+v || 0) / top) * 100;
  const seg = arr => { let d = '', on = false; (arr || []).forEach((v, i) => { if (v == null) { on = false; return; } d += (on ? 'L' : 'M') + X(i).toFixed(2) + ' ' + Y(v).toFixed(2) + ' '; on = true; }); return d.trim(); };
  const last = run.reduce((a, v, i) => (v != null ? i : a), -1);
  const area = last > 0 ? `${seg(run.slice(0, last + 1))} L${X(last).toFixed(2)} 100 L0 100 Z` : '';
  const svg = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${area ? `<path class="sa" d="${area}"/>` : ''}${plan ? `<path class="sp" d="${seg(plan)}"/>` : ''}${proj ? `<path class="sj" d="${seg(proj)}"/>` : ''}${goal != null ? `<path class="sg" d="M0 ${Y(goal).toFixed(2)} L100 ${Y(goal).toFixed(2)}"/>` : ''}${last > 0 ? `<path class="sl" d="${seg(run)}"/>` : ''}</svg>`;
  const box = h('div', { class: 'l7-hsv l7-pace', tabindex: '0', role: 'img', 'aria-label': legend[0] || 'Running total by day' });
  box.innerHTML = svg;
  const ax = axis || fmt;
  box.prepend(h('div', { class: 'l7-hgrid', 'aria-hidden': 'true' }, [1, 0.5, 0].map(f => h('i', { class: f === 0 ? 'base' : '', style: `top:${(100 - f * 100).toFixed(1)}%` }, h('span', null, ax(top * f))))));
  if (last >= 0 && last < n - 1) box.append(h('i', { class: 'l7-today', style: `left:${X(last).toFixed(2)}%`, 'aria-hidden': 'true' }));
  const xl = h('i', { class: 'xl' }), xd = h('i', { class: 'xd' });
  box.append(xl, xd);
  let k = -1;
  const yAt = i => (run[i] != null ? run[i] : proj && proj[i] != null ? proj[i] : plan ? plan[i] : 0);
  const show = i => {
    if (i < 0 || !n) { box.classList.remove('on'); hideTip(); k = -1; return; }
    k = i;
    const r = box.getBoundingClientRect(), x = (X(i) / 100) * r.width, y = (Y(yAt(i)) / 100) * r.height;
    xl.style.transform = `translateX(${x}px)`; xd.style.transform = `translate(${x}px, ${y}px)`;
    box.classList.add('on');
    showTip(r.left + x, r.top + y, tip ? tip(i) : { t: days[i], v: fmt(yAt(i)) });
  };
  const at = cx => { const r = box.getBoundingClientRect(); return Math.round(Math.max(0, Math.min(1, (cx - r.left) / r.width)) * (n - 1)); };
  box.addEventListener('pointermove', e => show(at(e.clientX)));
  box.addEventListener('pointerdown', e => show(at(e.clientX)));
  box.addEventListener('pointerleave', () => show(-1));
  box.addEventListener('blur', () => show(-1));
  box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { show(Math.min(n - 1, k + 1)); e.preventDefault(); } else if (e.key === 'ArrowLeft') { show(Math.max(0, k < 0 ? last : k - 1)); e.preventDefault(); } else if (e.key === 'Escape') show(-1); });
  const keys = ['', 'k2', 'k3', 'k4'];
  return h('div', { class: 'l7-hspark' },
    legend.length ? h('div', { class: 'l7-hsl', 'aria-hidden': 'true' }, legend.map((t, i) => (t ? h('span', null, h('i', { class: keys[i] || '' }), t) : null))) : null,
    box, h('div', { class: 'l7-hsx', 'aria-hidden': 'true' }, h('span', null, from), h('span', null, to)));
}

/* ---------- bars above and below a zero line (profit by day) ---------- */
/** points: [{ label, value, tip: { t, v, s } }]. Gains rise from the zero line in ink, losses hang below it in red;
    the zero line sits where the data puts it. axis(v) -> short y label. */
export function posNegBars({ points = [], axis = v => String(v), height = 240, labelEvery, label = 'By day', legend = null } = {}) {
  const n = points.length;
  const vals = points.map(p => (okN(p.value) ? +p.value : 0));
  const hi = niceTop(Math.max(0, ...vals)), lo = niceTop(Math.max(0, ...vals.map(v => -v)));
  const span = (Math.max(...vals) > 0 ? hi : 0) + (Math.min(...vals) < 0 ? lo : 0) || 1;
  const zero = (Math.max(...vals) > 0 ? hi : 0) / span * 100;   // % from the top
  const plot = h('div', { class: 'l7-pn', role: 'list', 'aria-label': label, style: `height:${height}px;--z:${zero.toFixed(2)}%;grid-template-columns:repeat(${n},minmax(0,1fr))` });
  const grid = h('div', { class: 'l7-pn-g', 'aria-hidden': 'true' },
    h('i', { style: 'top:0' }, h('span', null, axis(Math.max(...vals) > 0 ? hi : 0))),
    h('i', { class: 'z', style: `top:${zero.toFixed(2)}%` }, h('span', null, axis(0))),
    Math.min(...vals) < 0 ? h('i', { style: 'top:100%' }, h('span', null, axis(-lo))) : null);
  const top = Math.max(...vals), bestAt = top > 0 ? vals.indexOf(top) : -1;
  const bars = points.map((p, i) => {
    const v = vals[i], hp = Math.abs(v) / span * 100;
    const b = h('button', { type: 'button', role: 'listitem', class: 'l7-pn-c' + (v < 0 ? ' neg' : i === bestAt ? ' best' : ''), 'aria-label': p.tip ? [p.tip.t, p.tip.v, p.tip.s].filter(Boolean).join(', ') : p.label },
      okN(p.value) ? h('span', { class: 'l7-pn-b', style: v < 0 ? `top:${zero.toFixed(2)}%;height:${hp.toFixed(2)}%` : `bottom:${(100 - zero).toFixed(2)}%;height:${hp.toFixed(2)}%` }) : null);
    const on = () => { const r = b.getBoundingClientRect(); showTip(r.left + r.width / 2, r.top + r.height * zero / 100, p.tip || { t: p.label, v: String(p.value) }); };
    b.addEventListener('pointerenter', on); b.addEventListener('focus', on);
    b.addEventListener('pointerleave', hideTip); b.addEventListener('blur', hideTip);
    return b;
  });
  plot.append(...bars);
  const every = labelEvery || (n <= 10 ? 1 : n <= 16 ? 2 : Math.ceil(n / 8));
  /* legend: [plain bar, best bar, losing bar] words; a swatch only for a kind of bar the chart actually draws */
  const key = legend ? h('div', { class: 'l7-legend l7-pn-key' }, [legend[0] ? h('span', null, h('i', { class: 'pn' }), legend[0]) : null,
    legend[1] && bestAt >= 0 ? h('span', null, h('i', { class: 'sb' }), legend[1]) : null,
    legend[2] && vals.some(v => v < 0) ? h('span', null, h('i', { class: 'ng' }), legend[2]) : null].filter(Boolean)) : null;
  const xl = h('div', { class: 'l7-xl', 'aria-hidden': 'true', style: `grid-template-columns:repeat(${n},minmax(0,1fr))` }, points.map(p => h('span', null, p.label)));
  fitLabels(xl, points, every);
  return fewBars(h('div', { class: 'l7-pnw' }, key, h('div', { class: 'l7-pn-box' }, grid, plot), xl), n);
}

/** keepFocus(box): call before a control row is redrawn; call what it returns after, and keyboard focus goes back to
    the control of the same name (a chip, a sort button, a tick), never to the top of the page. */
export function keepFocus(box) {
  const a = document.activeElement;
  if (!box || !a || !box.contains(a)) return () => {};
  const key = a.getAttribute('aria-label') || a.textContent;
  if (!key) return () => {};
  return () => { const n = [...box.querySelectorAll(a.tagName === 'INPUT' ? 'input' : 'button')].find(b => (b.getAttribute('aria-label') || b.textContent) === key); if (n) n.focus({ preventScroll: true }); };
}

/* ---------- a page's one question (DESIGN 5i) ---------- */
/** pageAsk({ q, a, src }): the line a page opens on: the question it answers in bold, then what it covers in plain words
    (which platforms, which source). Not a card: a page says what it is for before the first card. src: a node (a source
    badge or two) after the words. */
/** end: the control that changes the whole page (days, a filter) stands at the right end of the question's own line, never
    alone on a row of its own. */
export function pageAsk({ q, a, src = null, end = null } = {}) {
  /* the question only: the explainer line under it was the build brief printed on the page (audit 2026-12-05) */
  const el = h('div', { class: 'l7-ask' }, h('b', null, q), src ? h('span', { class: 'l7-ask-src' }, src) : null);
  return end ? h('div', { class: 'l7-askrow' }, el, end) : el;
}

/* ---------- ad tiles and the ad wall (creative is visual: the picture leads) ---------- */
/** playMark({ length, onClick, label }): the one mark that says a picture is a video. 28px, bottom left, 8px in, dark
    under a white triangle, with the length beside it when there is one ("0:23"). onClick makes it the button that plays;
    without it the mark is only a sign. Put it inside the picture's box (position: relative). small: on a picture under
    64px (a table's thumb) the same mark at 16px. */
export function playMark({ length = null, onClick, label, small = false } = {}) {
  const cls = 'l7-play l7-ad-vid' + (small ? ' sm' : ''), kids = [ic('play'), length && !small ? h('span', null, length) : null];
  const words = label || (length ? 'Video, ' + length : 'Video');
  return onClick ? h('button', { type: 'button', class: cls, 'aria-label': words, onclick: onClick }, kids) : h('span', { class: cls, role: 'img', 'aria-label': words }, kids);
}
/** noPic({ words, line }): the one empty picture, in the picture's own box: "No picture yet" in the middle of the well.
    line: the ad's own headline under it, when it has one that is not already printed beside the picture. */
export const noPic = ({ words = 'No picture yet', line = null } = {}) => h('span', { class: 'l7-ad-none l7-nopic' }, h('span', null, words), line ? h('b', null, line) : null);

/** adTile({ ad, over, state, stats, set, tags, onOpen, href, play, best, rank, pic, foot, eager }): one ad as a picture card,
    the same on every page that shows one (All ads, Best ads, a report's Top ads, a sale day, All brands). Top to bottom: the
    picture (the ad's own, 4:5, never stretched), the name, ONE goal pill, the numbers as label over value, the share of its ad
    set, quiet words, a button.
    A video carries the play mark and plays in place when the mark is pressed (play(ad) returns the playing frame and calls
    back when it stops), so the card itself still opens the ad's sheet (onOpen) or its page (href); with neither it is only read.
    over: a quiet line over the name (the brand). state: { tone, text } (words, an icon, never color alone): the goal, or what
    keeps it from one; never a number. stats: [{ label, value (string or node) }], two or four, two to a row: every number an ad
    has goes here, never in a pill. set: { name, share } (ad set first: which set it sits in and how much of that set it
    carries). tags: [{ text, why }], plain gray words ("3 copies, Sale ad"). rank: its place in a ranked row. pic: a node to
    stand where the picture would (an email). foot: a button or two. eager: load the picture with the page (a page that prints). tall: a creator's 9:16 video. mail: the picture is an email. */
export function adTile({ ad = {}, over, state = null, stats = [], set = null, tags = [], onOpen, href, play, best = false, rank = null, pic: own = null, foot = null, eager = false, tall = false, mail = false } = {}) {
  const vid = ad.mediaType === 'video' || ad.video === true;
  /* a picture that will not load becomes the empty picture, never a blank box */
  const none = () => noPic({ line: ad.headline || ad.title || null });
  const pic = own || (ad.thumb ? h('img', { src: ad.thumb, alt: '', loading: eager ? null : 'lazy', decoding: 'async', referrerpolicy: 'no-referrer', onerror: e => e.target.replaceWith(none()) }) : none());
  /* one even grid: every card is the same 4:5 box. A video carries a play mark and its length (when Meta gave one);
     an image carries nothing, so the mark means one thing. */
  const secs = okN(ad.duration) && +ad.duration > 0 ? Math.round(+ad.duration) : null;
  const len = secs != null ? Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0') : null;
  const mark = vid ? (play ? null : playMark({ length: len }))
    : ad.mediaType === 'carousel' ? h('span', { class: 'l7-ad-vid' }, 'Carousel') : null;
  const box = h('span', { class: 'l7-ad-pic' }, pic, mark, best ? h('span', { class: 'l7-ad-tag l7-ad-best' }, ic('flame'), h('span', null, 'Best ad')) : null,
    rank != null ? h('span', { class: 'l7-ad-tag l7-ad-rank' + (rank === 1 ? ' l7-ad-best' : ''), 'aria-hidden': 'true' }, String(rank)) : null);
  const says = 'Open ' + (ad.name || 'the ad');
  const open = href ? h('a', { class: 'l7-at-open', href, 'aria-label': (rank != null ? rank + '. ' : '') + [over, says].filter(Boolean).join(', ') })
    : onOpen ? h('button', { type: 'button', class: 'l7-at-open', 'aria-label': says, onclick: () => onOpen(ad) }) : null;
  let playBtn = null;
  if (vid && play) {
    playBtn = playMark({ length: len, label: 'Play ' + (ad.name || 'the video') + (len ? ', ' + len : ''), onClick: e => {
      e.stopPropagation();
      if (box.classList.contains('playing')) return;
      box.classList.add('playing');
      const frame = play(ad, () => { box.classList.remove('playing'); frame.remove(); try { playBtn.focus({ preventScroll: true }); } catch {} });
      box.append(frame);
    } });
  }
  const share = set && okN(set.share) ? Math.max(0, Math.min(1, +set.share)) : null;
  return h('article', { class: 'l7-at' + (state && state.tone ? ' t-' + state.tone : '') + (tall ? ' tall' : '') + (mail ? ' mail' : '') },
    h('div', { class: 'l7-at-media' }, box, playBtn),
    h('div', { class: 'l7-at-head' }, over ? h('small', { class: 'l7-at-over' }, over) : null, h('h3', { class: 'l7-ad-n', title: ad.name || '' }, ad.name || 'Ad')),
    h('div', { class: 'l7-at-body' },
      state ? stateChip(state.tone, state.text) : null,
      stats.length ? h('div', { class: 'l7-ad-st' }, stats.map(s => h('span', null, h('small', null, s.label), h('b', { class: 'l7-num' }, s.value)))) : null,
      set ? h('p', { class: 'l7-at-set' }, share != null ? track({ w: share * 100, tag: 'span', attrs: { 'aria-hidden': 'true' } }) : null,
        h('span', null, share != null ? Math.round(share * 100) + '% of ' : 'In ', h('b', null, set.name || 'its ad set'))) : null,
      tags.length ? h('p', { class: 'l7-at-tags' }, tags.map((t, i) => [i ? ' · ' : null, h('span', { title: t.why || null }, t.text)])) : null,
      foot ? h('div', { class: 'l7-at-foot' }, foot) : null),
    open);
}
/** adWall(tiles, { label }): picture cards in a grid that fits as many 200px cards as the card holds (two on a phone).
    Up to six ads share one row's whole width (one or two stop at 360px), so a short list never stands beside a hole.
    tiles: adTile nodes. */
export function adWall(tiles = [], { label = 'Ads' } = {}) {
  return h('div', { class: 'l7-adwall' + (tiles.length && tiles.length <= 6 ? ' few n' + tiles.length : ''), role: 'list', 'aria-label': label }, tiles.map(t => { t.setAttribute('role', 'listitem'); return t; }));
}
