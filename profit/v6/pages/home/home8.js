/* The new Home (Cole approved the look 2026-12-31, "okay to build the new homepage"). Built from the approved picture
   (the page audit of 2026-12-29, round 2, home-desktop.png) on the design system (profit/DESIGN.md). What the owner opens;
   newhome.js holds the switch, and everyone else keeps Home7 (v7.js).
   Top to bottom: the answer (MER against the goal, the week standing on the goal line, sales less product costs less ad
   spend is profit), what needs you, your four numbers, where the ad money went, the month so far.
   Numbers: metrics.js, goals.js and pages/plan/reads.js only, the reads the other pages make, so nothing here can
   disagree with them. Words and shapes: home8data.js (pure). Read only: the two budget buttons save a decision as a
   task (actions.add) and never touch an ad account; the Draft buttons open Ask with the words filled in. */

import { h, ic, svgNode, tooltip, addStyles } from '../../kit.js';
import { AI_NAME } from '../../config.js';
import { settingNow, saveSetting } from '../../data.js';
import { modelOf } from '../../sources.js';
import { windowFor, compareWindow, addDays } from '../../window.js';
import { goalFor } from '../../goals.js';
import { session, can } from '../../session.js';
import { btn, sheet7, tile, table7, stackBar, stateBox, select7, pickOne7, channelCell, channelColor, noVal, unitize } from '../../kit/v7.js';
import { menuItem } from '../../topbar7.js';
import { popover, confirm } from '../../kit/overlay.js';
import { chartHover } from '../../kit/hovertip.js';
import * as M from '../../metrics.js';
import { loadPace, profitFor, readCalendar } from '../plan/reads.js';
import { paceHref } from '../plan/model.js';
import { actionsAll, requestsFor } from '../my-day/reads.js';
import { newTaskBody, firstName } from '../my-day/model.js';
import { write } from '../../write.js';
import * as D from './home8data.js';
import { mayPickHome, backToOld } from './newhome.js';
import { pageSettings } from './pagesettings.js';
import { HOME8_CSS } from './home8css.js';

const WEB = { noInclude: true, webOnly: true };
const okN = v => v != null && v !== '' && isFinite(+v);
const quiet = p => Promise.resolve(p).catch(e => ({ value: null, state: 'error', stateNote: String((e && e.message) || e) }));
/** Profit and break-even as this page and the new All brands read them: both come from the same costs, so without product
    costs there is neither (home8data.js withCogs). */
export async function profitOf(brand, win, compare) {
  const x = await profitFor(brand, win, compare), fix = s => (s ? { ...s, statement: D.withCogs(s.statement) } : s);
  return { ...x, now: fix(x.now), then: fix(x.then) };
}
export async function breakEvenOf(brand, win) {
  const [be, p] = await Promise.all([quiet(M.breakEven(brand, 'store_mer', { win })), quiet(profitOf(brand, win, 'none'))]);
  return p.now && p.now.statement && p.now.statement.state === 'no_costs' ? { ...be, value: null, state: 'no_costs', stateNote: p.now.statement.stateNote } : be;
}
const parts = list => list.map(p => (p.b ? h('b', null, p.t) : p.t));
let UID = 0;

/** Where the owner's answer to the ad budget call is kept, one a month for a brand (All brands reads it too). */
export const budgetKey = (id, today) => 'home8_budget:' + id + ':' + today.slice(0, 7);
/** Which set of four this person starts from. The owner may look at each role's Home; that pick never leaves this browser. */
export function roleOf(s = session()) {
  if (s.role === 'client' || s.asClient || s.preview) return 'client';
  const saved = settingNow('home_role', null);
  if (saved && D.ROLES[saved] && saved !== 'client') return saved;
  if (saved === 'client' && s.role === 'owner') return 'client';
  return s.role === 'owner' ? 'owner' : 'strategist';
}
/** "7 days before", for the compare in the top bar. null = Compare is off. */
export function beforeWords(kind, win) {
  if (!kind || kind === 'none' || !win) return null;
  if (kind === 'previous') return win.preset === 'today' ? 'same hours yesterday' : win.days === 1 ? 'the day before' : win.days + ' days before';
  return kind === 'week' ? 'a week before' : kind === 'month' ? 'a month before' : kind === 'year' ? 'a year before' : 'the period before';
}
const datesOf = w => (w.from === w.to ? D.md(w.from) : D.md(w.from) + ' to ' + (w.from.slice(0, 7) === w.to.slice(0, 7) ? +w.to.slice(8, 10) : D.md(w.to)));

export class NewHome {
  constructor(root, ctx, data) {
    this.root = root; this.ctx = ctx; this.b = data.brand; this.today = data.today; this.win = ctx.win;
    this.role = roleOf(); this.client = this.role === 'client';
    this.model = modelOf(ctx.attribution);
    this.cw = ctx.compare && ctx.compare !== 'none' && this.win.preset !== 'today' ? compareWindow(this.win, ctx.compare) : null;
    this.before = this.cw ? beforeWords(ctx.compare, this.win) : null;
    this.reads = new Map(); this.sources = new Map();
  }
  at(page) { return '#/brand/' + encodeURIComponent(this.b.slug) + '/' + page; }
  /* each read once per page, whoever asks first */
  once(k, fn) { if (!this.reads.has(k)) this.reads.set(k, Promise.resolve().then(fn)); return this.reads.get(k); }

  /* ---------- reads ---------- */
  mer() { return this.once('mer', () => M.storeMer(this.b, this.win, { ...WEB, compare: this.ctx.compare, breakdown: false, series: true })); }
  goal() { return this.once('goal', () => goalFor(this.b, 'store_mer', { date: this.win.to, from: this.win.from, preset: this.win.preset })); }
  /* this month's goal, whatever dates are picked: the month card and the budget call are about this month */
  monthGoal() { return this.once('mgoal', () => goalFor(this.b, 'store_mer', { date: this.today, from: this.today.slice(0, 7) + '-01', preset: 'mtd' })); }
  breakEven() { return this.once('be', () => breakEvenOf(this.b, this.beWin())); }
  /* costs of one day are too few to read a break-even from: a short window uses the last 30 days */
  beWin() { return this.win.days >= 7 ? this.win : windowFor(this.b, { preset: '30d' }); }
  /* the break-even of the days compared with; the same line when there are too few of them to read costs from */
  breakEvenThen() { return this.once('be2', async () => (this.cw && this.cw.days >= 7 ? (await breakEvenOf(this.b, this.cw)).value : null)); }
  profit() { return this.once('profit', () => profitOf(this.b, this.win, this.ctx.compare)); }
  pace() { return this.once('pace', () => loadPace(this.b, this.today.slice(0, 7))); }
  days(win) {
    return this.once('days' + win.from + win.to, async () => {
      const O = { ...WEB, compare: 'none', goal: false, breakdown: false, series: true };
      const [s, a] = await Promise.all([M.storeSales(this.b, win, O), M.adSpend(this.b, win, O)]);
      /* the days must add up to the window's own ad spend: with one platform's days missing, a day would divide by too
         little and stand far too tall, so the days are left out instead */
      const sum = (a.series || []).reduce((t, p) => t + (+p.value || 0), 0), whole = okN(a.value) && +a.value > 0 && Math.abs(sum - a.value) <= Math.max(5, a.value * 0.03);
      return D.barsOf(s.series || [], whole ? a.series : [], win);
    });
  }
  spend() { return this.once('spend', () => M.adSpend(this.b, this.win, { compare: this.ctx.compare, breakdown: true, series: false, allSpend: true })); }
  webSpend() { return this.once('wspend', () => M.adSpend(this.b, this.win, { compare: this.ctx.compare, breakdown: false, series: false, webOnly: true })); }
  store(key) { return this.once('st' + key, () => M.metric(key, this.b, this.win, { ...WEB, compare: this.ctx.compare, breakdown: false, series: false, goal: false })); }
  funnel(win) { return this.once('fn' + win.from + win.to, () => M.storeFunnel(this.b, win, { web: true })); }
  metaTotal(win) { return this.once('mt' + win.from + win.to, async () => (await M.adsTable(this.b, 'meta', win, { model: this.ctx.attribution, compare: 'none' })).total); }
  ads(win) { return this.once('ads' + win.from + win.to, () => M.ads(this.b, win, { model: this.ctx.attribution })); }
  wearing() {
    return this.once('wear', async () => {
      const to = addDays(this.today, -1), win = windowFor(this.b, { preset: '14d' });
      const list = await this.ads(win);
      if (list.state === 'error') return { state: 'error', rows: [] };
      const { watchFor } = await import('../creative/ww/reads.js');
      const rows = await watchFor(this.b, list, { to });
      return { state: 'ok', rows, failed: rows.filter(r => r.failed).length };
    });
  }

  /* ---------- the page ---------- */
  draw() {
    addStyles('home8', HOME8_CSS);
    this.setHead();
    const slot = (cls, fn, tall) => this.slot(cls, fn, tall);
    this.sum = h('section', { class: 'l7-card h8-card h8-sum a-sum', hidden: true, 'aria-labelledby': 'h8s' }, h('div', { class: 'l7-card-h' }, h('h2', { id: 'h8s' }, 'How the profit adds up')));
    this.root.replaceChildren(h('div', { class: 'l7 h8' + (this.client ? ' is-client' : ''), 'data-home': 'new' }, h('div', { class: 'h8-grid' },
      slot('a-hero', () => this.hero(), 'dark'), slot('a-do', () => this.needs()), this.sum, slot('a-four', () => this.four()), slot('a-money', () => this.money()), slot('a-month', () => this.month()))));
  }
  setHead() { this.ctx.setHead({ title: 'Home', hideTitle: true, sources: [...this.sources.values()], actions: [], more: anchor => this.pageMenu(anchor), phoneAction: null }); }
  src(m) { if (m && m.source && m.source.name && !this.sources.has(m.source.name)) { this.sources.set(m.source.name, { ...m.source, asOf: m.asOf || null }); this.setHead(); } return m; }
  slot(cls, fn, tone) {
    const box = h('div', { class: 'h8-slot ' + cls, 'aria-busy': 'true' });
    const run = async () => {
      box.setAttribute('aria-busy', 'true');
      box.replaceChildren(h('div', { class: (tone ? '' : 'l7-card ') + 'h8-wait' + (tone ? ' ' + tone : ''), 'aria-hidden': 'true' }, h('i'), h('i'), h('i')));
      try { const n = await fn(); if (n) box.replaceChildren(n); else box.remove(); }
      catch (e) {
        this.reads.clear();
        box.replaceChildren(h('section', { class: 'l7-card h8-card' }, stateBox({ kind: 'error', title: 'This part did not load.', text: String((e && e.message) || e).slice(0, 140), action: 'Try again', onAction: run })));
      }
      box.removeAttribute('aria-busy');
    };
    run();
    return box;
  }

  /* ---------- 1. the answer ---------- */
  async hero() {
    const one = this.win.days === 1, chartWin = one ? windowFor(this.b, { preset: 'custom', from: addDays(this.win.to, -6), to: this.win.to }) : this.win;
    const [mer, goal, be, be2, pf, cur, prev, pace] = await Promise.all([this.mer(), this.goal(), this.breakEven(), one ? null : this.breakEvenThen().catch(() => null), quiet(this.profit()), this.days(chartWin), !one && this.cw ? this.days(this.cw).catch(() => []) : [], this.pace().catch(() => null)]);
    this.src(mer);
    const v = mer.value, g = goal.value, b = be.value, T0 = pf && pf.then && pf.then.statement && pf.then.statement.totals;
    /* what MER was: the days before's own sales over their own spend, the two numbers the sum under the chart shows */
    const was = !mer.compare ? null : T0 && okN(T0.sales) && T0.spend > 0 ? T0.sales / T0.spend : mer.compare.value;
    const V = D.verdict({ mer: v, goal: g, breakEven: b }), as = mayPickHome() && this.role !== 'owner' ? D.ROLES[this.role].label.toLowerCase() : null;
    const st = pf && pf.now && pf.now.statement, then = pf && pf.then && pf.then.statement;
    const month = D.monthOf(this.today);
    const sub = v == null ? [{ t: D.sentence(D.plainNote(mer.stateNote)) || 'The store or an ad platform has not answered for these dates.' }]
      : D.subline({ days: one ? [] : cur, goal: g, mer: v, breakEven: b, month, monthMer: pace && pace.mer && pace.mer.value, profit: st && st.state === 'ok' && st.totals ? st.totals.cm : null, presetDays: /^\d+d$/.test(this.win.preset || '') });
    /* what moved it, in the same two numbers the sum under the chart shows */
    const why = st && st.totals && T0 && this.before ? D.whyLine({ mer: v, was, sales: st.totals.sales, salesWas: T0.sales, spend: st.totals.spend, spendWas: T0.spend }) : '';
    if (why) sub.push({ t: ' ' + why });
    if (g == null && !this.client) sub.push({ t: V.word || v == null ? ' There is no MER goal. ' : ' ' }, { link: paceHref(this.b), t: 'Set one in Plan' });
    /* a goal under break-even can be met while losing money, so the page says it */
    if (v != null && okN(g) && okN(b) && +D.rat(g) < +D.rat(b) && !this.client) sub.push({ t: ` The ${D.rat(g)} goal is under break-even. ` }, { link: paceHref(this.b), t: 'Raise it in Plan' });
    return h('section', { class: 'h8-hero tone-' + V.tone, 'aria-labelledby': 'h8h' },
      h('h2', { id: 'h8h' }, V.word ? h('em', null, V.word) : null, V.rest),
      h('p', { class: 'sub' }, ...sub.map(p => (p.link ? h('a', { href: p.link }, p.t) : p.b ? h('b', p.on ? { class: 'on-' + p.on } : null, p.t) : p.on ? h('span', { class: 'on-' + p.on }, p.t) : p.t))),
      as ? h('p', { class: 'seen' }, `You are looking at the ${as}’s Home.`) : null,
      this.weekChart({ v, was, goal: g, be: b, be2, cur, prev, one }),
      this.foot = (kids => (kids.length ? h('div', { class: 'h8-foot' }, kids) : null))([this.equation(st, then, mer), this.scopeLine(mer)].filter(Boolean)));
  }
  /* on a phone what needs you comes right after the answer; the sum moves into its own card under it. Where the four parts
     do not fit side by side each is a line of its own */
  placeFoot(phone) {
    if (!this.foot || !this.sum) return;
    const eq = this.foot.querySelector('.h8-eq'); this.foot.classList.remove('rows');
    if (eq) for (const n of eq.children) if (!n.classList.contains('op')) n.classList.toggle('l7-tile', phone);
    if (!phone && eq && eq.scrollWidth > eq.clientWidth + 1) this.foot.classList.add('rows');
    if (phone === (this.foot.parentNode === this.sum)) return;
    if (phone) this.sum.append(this.foot); else this.root.querySelector('.h8-hero')?.append(this.foot);
    this.sum.hidden = !phone;
  }
  weekChart({ v, was, goal, be, be2, cur, prev, one }) {
    const id = 'h8c' + ++UID, box = h('div', { class: 'h8-chart', tabindex: '0', role: 'group', 'aria-label': 'MER by day. Use the arrow keys to read each day.' });
    const list = () => (box._g ? [...box._g.prev, ...box._g.cur] : []);
    const paint = (w, h) => {
      const compact = (this.root.querySelector('.h8') || box).clientWidth <= 640, vw = innerWidth, left = Math.max(190, numberSize(v, false, vw).w + 28), right = 112;
      const G = D.weekGeometry({ cur, prev, goal, breakEven: be, prevBreakEven: be2, w, h: compact ? (box.clientHeight || 284) : Math.max(272, Math.min(640, h)), compact, left, right, legend: compact || w - left - right < 296 });
      box._g = G;
      this.placeFoot(compact);
      box.querySelector('svg')?.remove();
      box.prepend(svgNode(chartSvg(G, { id, v, was, goal, be, one, before: this.before, today: this.today, name: shortName(this.b.name), vw })));
      const svg = box.querySelector('svg');
      chartHover(box, svg, {
        n: () => list().length, dotKind: 'none', plotPx: () => [G.head - 20, G.yb],
        xPx: (i, r) => (list()[i].cx / G.w) * r.width,
        pick: e => { const r = svg.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * G.w; let k = 0, m = 1e9; list().forEach((d, i) => { const q = Math.abs(d.cx - x); if (q < m) { m = q; k = i; } }); return k; },
        content: i => { const d = list()[i]; return d ? { title: d.to && d.to !== d.date ? D.md(d.date) + ' to ' + D.md(d.to) : dayTitle(d.date), rows: d.missing ? [{ name: 'MER', value: 'No data yet' }] : [{ name: 'MER', value: D.rat(d.value), sw: box._g.line && !d.under ? '#CDBBAD' : d.under ? '#DC3A2E' : d.over ? '#F26411' : '#CDBBAD' }, ...(box._g.before[i] && box._g.before[i].y != null ? [{ name: this.before.charAt(0).toUpperCase() + this.before.slice(1), value: D.rat(box._g.before[i].value), sw: '#9A8779' }] : []), { name: 'Sales', value: D.usd(d.sales) }, { name: 'Ad spend', value: D.usd(d.spend) }], notes: d.missing ? [] : [d.under ? 'Under break-even' : okN(goal) ? (d.over ? 'At or over the goal' : 'Under the goal') : ''].filter(Boolean) } : null; },
        onMove: i => { svg.classList.toggle('pick', i >= 0); svg.querySelectorAll('[data-i]').forEach(n => n.classList.toggle('on', +n.dataset.i === i)); },
      });
    };
    let last = '';
    const fit = () => { const w = Math.round(box.clientWidth), h = Math.round(box.clientHeight / 4) * 4; if (w > 40 && w + 'x' + h !== last) { last = w + 'x' + h; paint(w, h); } };
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(fit).observe(box);
    requestAnimationFrame(fit);
    return box;
  }
  /** Sales less product costs less ad spend is profit after ads. The online store, both windows. */
  equation(st, then, mer) {
    /* nothing has come in for these dates: no sum of zeros. A platform that did not load: its part is never shown as the whole */
    if (mer.value == null && !(st && st.totals && st.totals.sales > 0)) return null;
    const part = mer.value == null && (mer.partial || (mer.missing || []).length > 0), t = part ? { ...st.totals, spend: null, cm: null } : (st && st.totals) || {}, p = (then && then.state === 'ok' && then.totals) || {}, pAny = (then && then.totals) || {};
    const held = !st || st.state !== 'ok', cost = held || t.gross == null || t.sales == null ? null : t.sales - t.gross, shown = cost != null && t.cm != null && t.spend != null ? Math.round(t.sales) - Math.round(t.spend) - Math.round(t.cm) : cost, costWas = p.gross == null || p.sales == null ? null : p.sales - p.gross;
    const gone = !held ? null : st && st.state === 'no_costs' ? 'none in yet' : st && st.state === 'held' ? 'failed the cost check' : 'did not load';
    const cell = (label, v, was, res, why) => h('div', { class: res ? 'res' + (v < 0 ? ' neg' : '') : '' }, h('dt', null, label), h('dd', { class: 'l7-num' + (v == null ? ' none' : '') }, v == null ? 'No data' : unitize(D.usd(v))), h('dd', { class: 'c' }, ...(v == null && why ? [why] : this.wasLine(v, was))));
    const op = s => h('div', { class: 'op', 'aria-hidden': 'true' }, s);
    const why = held ? (st && st.stateNote) || 'Product costs did not load' : part ? mer.stateNote || 'An ad platform did not load' : null;
    return h('div', { class: 'h8-eqw' }, h('dl', { class: 'h8-eq', 'aria-label': 'Sales less product costs less ad spend is profit after ads' },
      cell('Sales', t.sales, pAny.sales), op('−'), cell('Product costs', cost != null && Math.abs(shown - cost) < 2 ? shown : cost /* whole dollars must add up on screen */, costWas, false, gone), op('−'), cell('Ad spend', t.spend, pAny.spend, false, 'did not load'), op('='), cell('Profit after ads', held ? null : t.cm, p.cm, true, held ? 'needs the costs' : 'needs the ad spend')),
      why ? h('p', { class: 'why' }, D.sentence('No profit here: ' + (held ? why.charAt(0).toLowerCase() + why.slice(1) : why)), held && !this.client ? [' ', h('a', { href: this.at('settings/index?s=costs') }, 'Check the costs')] : null) : null);
  }
  wasLine(v, was) {
    if (v == null) return ['not read yet'];
    if (!this.before) return [''];
    if (was == null) return ['no earlier number'];
    const d = was !== 0 ? (v - was) / Math.abs(was) : null, same = Math.round(v) === Math.round(was);
    if (same) return ['same as ' + this.before];
    const flip = was < 0 || v < 0;
    if (!flip && d != null && Math.abs(d) < .005) return [h('span', { class: 'wide' }, 'about the same · '), 'was ' + D.usd(was)];
    return [flip || d == null ? null : h('b', null, svgNode(`<svg class="ar" viewBox="0 0 8 7" aria-hidden="true"><path d="${d > 0 ? 'M4 0l4 7H0z' : 'M0 0h8L4 7z'}"/></svg>`), h('span', { class: 'sr' }, d > 0 ? 'up ' : 'down '), Math.round(Math.abs(d) * 100).toLocaleString('en-US') + '%'), (flip || d == null ? '' : ' · ') + 'was ' + D.usd(was)];
  }
  /* what counts, in one small line: only when it is not simply "the online store" */
  scopeLine(mer) {
    const inc = M.includeChannels(this.b) || [], name = { amazon: 'Amazon', tiktok_shop: 'TikTok Shop' };
    const line = h('p', { class: 'scope' });
    if (mer.value == null) return null;
    if (mer.scope && !/^web/.test(mer.scope)) { line.textContent = 'Every sales channel counts here: this store’s online sales are not split out yet.'; return line; }
    /* the one place on Home that says what is left out; the cards under it do not repeat it */
    line.textContent = 'Online store only.';
    if (!inc.length) { this.spend().then(s => { if (((s.breakdown && s.breakdown.rows) || []).some(r => r.id === 'amazon' && r.value > 0)) line.textContent = 'Online store only. Amazon sales and Amazon ads are left out.'; }).catch(() => {}); return line; }
    const words = inc.map(c => name[c] || c).join(' and ');
    quiet(M.storeMer(this.b, this.win, { compare: 'none', goal: false, breakdown: false, series: false })).then(m => { if (m.value != null) line.textContent = `Online store only. Total MER, with ${words}, is ${D.rat(m.value)}.`; });
    return line;
  }

  /* ---------- 2. needs you ---------- */
  /** What could need someone, as data: this card draws it, and All brands reads the same list for the brand it names.
      only: the needs to look for ('budget', 'offer', 'wear', 'asks', 'plan'); the rest are not read. null = all. */
  async findNeeds(only = null) {
    const team = !this.client, want = (...k) => !only || k.some(x => only.includes(x));
    const [pace, cal, wear, req, mer, goal, be] = await Promise.all([
      want('budget', 'plan') ? this.pace().catch(e => ({ error: e })) : { error: 'not asked' }, want('offer') ? readCalendar(this.b, this.today, { full: false }).catch(e => ({ error: String(e) })) : { error: 'not asked' }, team && want('wear') ? this.wearing().catch(() => ({ state: 'error', rows: [] })) : { rows: [] },
      want('asks') ? requestsFor(this.b.id).catch(() => ({ data: null })) : { data: null }, this.week7(), this.monthGoal().catch(() => ({})), this.weekBreakEven(),
    ]);
    const ends = pace.error ? null : D.monthEnds(pace);
    /* the week lost money: which platform did it decides what the advice says to stop */
    const losing = team && okN(mer) && okN(be.value) && mer < be.value, plats = losing ? await this.platforms(this.week()).then(x => x.C.rows).catch(() => null) : null;
    return { pace, cal, wear, found: {
      budget: pace.error ? null : D.budgetNeed({ P: pace, ends, weekMer: mer, goal: goal.value, breakEven: be.value, today: this.today, platforms: plats }),
      offer: cal.error ? null : D.offerNeed({ items: cal.items, today: this.today, brand: this.b.name }),
      wear: D.wearNeed(wear.rows), asks: D.asksNeed(req.data, this.client), plan: pace.error ? null : D.planNeed(pace, this.today),
    } };
  }
  async needs() {
    const team = !this.client;
    const [{ found, pace, cal, wear }, tasks] = await Promise.all([this.findNeeds(), team ? actionsAll().catch(() => ({ data: null })) : { data: null }]);
    const { list, rest } = D.needsFor(this.role, found);
    const need = D.ROLES[this.role].needs;
    const blind = [need.includes('budget') && (pace.error || pace.planError || (D.lostSpend(pace.spend).length && pace.spend.state !== 'pending')) ? 'the ad budget' : null, need.includes('offer') && cal.error ? 'the calendar' : null, need.includes('wear') && wear.state === 'error' ? 'the ads' : null].filter(Boolean);
    const open = tasks.data && Array.isArray(tasks.data.items) ? tasks.data.items.filter(t => t && (t.act_id || t.act) === this.b.id).length : null;
    /* a brand on its first day: nothing was checked, so nothing is called fine */
    const fresh = !pace.error && !okN(pace.spend && pace.spend.value) && !okN(pace.sales && pace.sales.value), long = this.b.name.length > 30;
    const more = (open || 0) > 0 || rest > 0;
    const card = h('section', { class: 'l7-card h8-card h8-do' + (list.length + blind.length < 3 ? ' few' : '') + (list.length + (blind.length ? 1 : 0) < 2 ? ' lone' : ''), 'aria-labelledby': 'h8n' },
      h('div', { class: 'l7-card-h' }, h('h2', { id: 'h8n' }, 'Needs you'), list.length ? h('span', { class: 'l7-win l7-cnt' }, list.length + (list.length === 1 ? ' thing' : ' things')) : null),
      list.length ? list.map(n => this.need(n)) : h('div', { class: 'calm' }, h('h3', null, blind.length ? 'Not everything could be checked.' : 'Nothing needs you here.'), h('p', null, blind.length ? 'Nothing came up in the rest.' : this.client ? 'No approvals or offers are waiting on you.' : fresh ? 'No sales or ad spend have come in yet, so there is nothing to check.' : 'The ad budget, the next offer and the ads are all fine today.')),
      blind.length ? h('p', { class: 'blind' }, 'Did not load: ' + D.listOf(blind) + '.') : null,
      team && more ? h('a', { class: 'more', href: '#/agency/all/tasks/index' }, open > 0 ? `${open} open ${open === 1 ? 'task' : 'tasks'}${long ? '' : ' for ' + this.b.name}` : `${rest} more`, ic('chevron-right')) : null);
    return card;
  }
  /* the last 7 days' MER, whatever dates are picked: the budget call never leans on the date button */
  week() { return windowFor(this.b, { preset: '7d' }); }
  /* and its break-even, so the advice reads the same whatever dates are picked */
  weekBreakEven() { const w = this.week(); return w.from === this.win.from && w.to === this.win.to ? this.breakEven() : breakEvenOf(this.b, w); }
  async week7() {
    const w = this.week();
    if (w.from === this.win.from && w.to === this.win.to) return (await this.mer()).value;
    return (await quiet(M.storeMer(this.b, w, { ...WEB, compare: 'none', goal: false, breakdown: false, series: false }))).value;
  }
  need(n) {
    const act = (...b) => h('div', { class: 'two' }, ...b), say = t => (t ? h('p', null, t) : null);
    if (n.id === 'budget') {
      const key = budgetKey(this.b.id, this.today), done = settingNow(key, null), wrap = h('section', { class: 'nd' });
      const paint = saved => wrap.replaceChildren(...[h('h3', null, n.title), say(n.text), saved ? h('p', { class: 'pick' }, saved.keep ? 'You chose to keep the ads on. Nothing was changed.' : 'You chose to stop the ads. It is in Tasks.') : n.pick ? h('p', { class: 'pick' }, n.pick) : null,
        saved ? act(btn('Change it', { onClick: () => { saveSetting(key, null); paint(null); } })) : this.canWrite() ? act(...this.budgetButtons(n, c => { saveSetting(key, c); paint(c); })) : null,
].filter(Boolean));
      paint(done);
      return wrap;
    }
    if (n.id === 'offer') {
      const text = `Write a short message to ${this.b.name} asking which offer runs next. ${n.text} Ask for the offer, the products and the dates. Plain words, under 60 words, no em dashes. Do not send it, just show it to me.`;
      return h('section', { class: 'nd' }, h('h3', null, n.title), say(n.text), this.client ? act(h('a', { class: 'l7-btn', href: this.at('calendar/index') }, 'Open the calendar')) : act(this.askBtn('Draft a note to ask ' + (shortName(this.b.name) || 'the client'), text)));
    }
    if (n.id === 'wear') {
      const pic = this.adPic(n.ad);
      const text = `Draft a brief for a new ${n.ad.mediaType === 'video' ? 'video' : 'ad'} to take over from "${n.ad.name}" for ${this.b.name}. ${n.text} Keep what works in it, change the opening, and give 3 different first lines.`;
      return h('section', { class: 'nd jes' }, pic, h('div', null, h('h3', { title: n.ad.name }, n.title), say(n.text)), act(this.askBtn('Draft the brief for a new one', text)));
    }
    if (n.id === 'asks') return h('section', { class: 'nd' }, h('h3', null, n.title), say(n.text), act(h('a', { class: 'l7-btn', href: this.at('requests/index') }, this.client ? 'Look and approve' : 'Open requests')));
    return h('section', { class: 'nd' }, h('h3', null, n.title), say(n.text), act(h('a', { class: 'l7-btn', href: paceHref(this.b) }, 'Set it in Plan')));
  }
  /* an ad's own picture: a name alone does not say which ad it is */
  adPic(ad) {
    const pic = h('span', { class: 'pic', 'aria-hidden': 'true' }, ic(ad.mediaType === 'video' ? 'video' : 'image'));
    M.adCreatives([ad.id]).then(m => { const c = m.get(String(ad.id)); if (c && c.thumb) { const im = h('img', { src: c.thumb, alt: '', loading: 'lazy' }); im.addEventListener('error', () => im.remove()); pic.append(im); } }).catch(() => {});
    return pic;
  }
  canWrite() { try { return can(session(), 'write') && !this.client; } catch { return false; } }
  askBtn(label, text) { return btn(label, { onClick: () => this.ctx.ask(text) }); }
  budgetButtons(n, saved) {
    /* the bright button is always the one the advice names, and it comes first. Keeping them on changes nothing: it is only
       written down here. Stopping is work for a person: it adds a task */
    const run = btn(n.last || n.done || n.over == null || n.far ? 'OK, keep ads on' : `Run ${D.about(n.over)} over`, { kind: n.keep && n.pick ? 'yes' : '', onClick: () => saved({ keep: true, at: this.today }) });
    const stop = btn('Add task: ' + (n.last ? `stop ${n.stop || 'all'} ads` : n.done ? `stop ${n.stop || 'all'} ads until ${n.next}` : n.stop ? `stop ${n.stop} ads` : `stop at ${D.usd(n.plan)}`), { kind: !n.keep && n.pick ? 'yes' : '', onClick: () => this.decide(n, saved) });
    return n.pick && !n.keep ? [stop, run] : [run, stop];
  }
  async decide(n, saved) {
    const text = `Turn ${this.b.name}'s ${n.stop ? n.stop + ' ' : ''}ads off for the rest of ${n.month}: the ${D.usd(n.plan)} budget is ${n.done ? 'spent' : 'the limit'}`;
    const ok = await confirm({ title: 'Add this task?', text: `“${text}”. It goes in Tasks for you. No ad is switched on or off, and nobody gets a message.`, yes: 'Add task', no: 'Not now' });
    if (!ok) return;
    const { toast } = await import('../../kit/overlay.js');
    try { await write('actions.add', newTaskBody({ text, owner: firstName(((session().me || {}).name) || 'Cole'), due: '', act: this.b.id })); saved({ keep: false, at: this.today }); toast('Added to Tasks.'); }
    catch (e) { toast('Not saved: ' + ((e && e.message) || 'try again'), { tone: 'bad' }); }
  }

  /* ---------- 3. your four numbers ---------- */
  async number(key) {
    const cw = this.cw, val = m => (m && okN(m.value) ? +m.value : null), prev = m => (m && m.compare && okN(m.compare.value) ? +m.compare.value : null);
    const noteOf = m => (m && m.value == null ? D.plainNote(m.stateNote) || null : null);
    if (key === 'cpa' || key === 'cac') {
      const [s, o] = await Promise.all([this.webSpend(), this.store(key === 'cpa' ? 'orders' : 'new_customers')]), dv = (a, b) => (okN(a) && okN(b) && b > 0 ? a / b : null);
      const g = key === 'cpa' ? await goalFor(this.b, 'cpa', {}).catch(() => null) : null;
      return { value: dv(val(s), val(o)), was: dv(prev(s), prev(o)), goal: g && g.value, note: noteOf(s) || noteOf(o), sub: key === 'cpa' ? 'all orders' : null };
    }
    if (key === 'new_customers' || key === 'orders' || key === 'aov') { const m = this.src(await this.store(key)); return { value: val(m), was: prev(m), note: noteOf(m) }; }
    if (key === 'conversion') {
      const [a, b] = await Promise.all([this.funnel(this.win), cw ? this.funnel(cw).catch(() => null) : null]);
      return { value: a.state === 'ok' ? a.conversion : null, was: b && b.state === 'ok' ? b.conversion : null, note: a.state === 'ok' ? null : D.plainNote(a.note) || 'No visits read for these dates' };
    }
    if (key === 'meta_roas' || key === 'meta_cpa') { const m = await (key === 'meta_roas' ? M.roas : M.cpa)(this.b, 'meta', this.win, { model: this.ctx.attribution, compare: this.ctx.compare, breakdown: false, series: false }); return { value: val(m), was: prev(m), goal: m.goal && m.goal.value, note: noteOf(m) }; }
    if (key === 'meta_cpm' || key === 'meta_ctr') { const f = key === 'meta_cpm' ? 'cpm' : 'ctr', [a, b] = await Promise.all([this.metaTotal(this.win), cw ? this.metaTotal(cw).catch(() => null) : null]); return { value: a && a[f], was: b && b[f], note: a ? null : 'Meta did not answer' }; }
    if (key === 'best_ad' || key === 'top4') {
      const read = async w => { const l = await this.ads(w); if (l.state === 'error') return null; const s = l.filter(a => okN(a.purchases)).sort((x, y) => y.purchases - x.purchases), all = s.reduce((t, a) => t + +a.purchases, 0); return { best: s[0] || null, top: all > 0 ? s.slice(0, 4).reduce((t, a) => t + +a.purchases, 0) / all : null }; };
      const [a, b] = await Promise.all([read(this.win), cw ? read(cw).catch(() => null) : null]);
      if (!a) return { value: null, note: 'The ads did not load' };
      return key === 'best_ad' ? { value: a.best && a.best.purchases, was: b && b.best && b.best.purchases, sub: a.best ? D.adSay(a.best.name) : null, ad: a.best && a.best.id } : { value: a.top, was: b && b.top };
    }
    if (key === 'wearing') { const w = await this.wearing(); return { value: w.state === 'ok' ? w.rows.filter(r => r.state === 'fading').length : null, sub: w.state === 'ok' ? `of ${w.rows.length - w.failed} checked` : null, note: w.state === 'ok' ? null : 'The ads did not load' }; }
    return { value: null };
  }
  async four() {
    const keys = D.fourFor(this.role, settingNow('home_four', null));
    const rows = await Promise.all(keys.map(k => this.number(k).then(r => ({ ...D.numberRow(k, r), ad: r.ad || null })).catch(e => D.numberRow(k, { value: null, note: String((e && e.message) || e).slice(0, 90) }))));
    const pf = await quiet(this.profit()), now = (pf.now && pf.now.statement && pf.now.statement.state === 'ok' && pf.now.statement.totals) || {}, was = (pf.then && pf.then.statement && pf.then.statement.state === 'ok' && pf.then.statement.totals) || {};
    const say = this.before && okN((await quiet(this.mer())).value) ? D.fourSentence(rows, { spend: now.spend, spendWas: was.spend, profit: now.cm, profitWas: was.cm }) : '';
    const fixed = !!D.ROLES[this.role].fixed, any = rows.some(r => r.pct != null);
    const dl = h('dl', { class: 'rows' + (any ? '' : ' flat') }, any ? h('i', { class: 'ax', 'aria-hidden': 'true' }) : null,
      any ? h('div', { class: 'rh' }, h('em', null, 'A longer bar is a bigger % change' + (rows.some(r => r.good != null && Math.abs(r.pct || 0) > 100) ? ', cut at 100%' : '')), h('span', null, h('i', null, 'worse'), h('i', null, this.before), h('i', null, 'better'))) : null,
      rows.map(r => this.numRow(r)));
    this.fitTracks(dl, rows);
    return h('section', { class: 'l7-card h8-card h8-four', 'aria-labelledby': 'h8f' },
      h('div', { class: 'l7-card-h' }, h('h2', { id: 'h8f' }, this.client ? 'The four numbers' : 'Your four numbers'), fixed ? null : btn(h('span', null, 'Change', h('span', { class: 'wide' }, ' these four')), { icon: 'edit', aria: 'Change these four', onClick: () => this.pickFour(keys) })),
      dl, say ? h('p', null, say) : null);
  }
  /* the bars take the room the tile really has: beside the numbers on a desk, under them on a phone. 34 is the tile's own two sides */
  fitTracks(dl, rows) {
    const cells = [...dl.querySelectorAll('.r')].map(n => n.querySelector('.t'));
    let last = 0;
    const paint = () => {
      const W = Math.round(dl.clientWidth) - 34, wide = (this.root.querySelector('.h8') || {}).clientWidth || 1200;
      if (W < 40 || W === last) return;
      last = W;
      const w = wide <= 540 ? Math.min(280, W) : Math.max(232, Math.min(660, W - (wide <= 1040 ? 328 : wide <= 1120 ? 386 : 424))), S = D.trackScale(rows, w);
      dl.style.setProperty('--c', S.c + 'px'); dl.style.setProperty('--w', S.w + 'px'); dl.style.setProperty('--r', S.w - S.c + 'px');
      /* better wears ember, worse is ink: red stays for money lost, taupe for the days before */
      rows.forEach((r, i) => { const b = this.before && barAt(r, S); if (b) cells[i].replaceChildren(h('i', { class: 'tb' + (b.good ? ' up' : '') + (b.open ? ' cut' : ''), style: `left:${b.left.toFixed(1)}px;width:${b.width.toFixed(1)}px`, 'aria-hidden': 'true' }), h('span', { class: 'tl', style: b.words }, b.text)); });
    };
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(paint).observe(dl); else requestAnimationFrame(paint);
  }
  numRow(r) {
    const dt = h('dt', null, h('span', { class: 'lb l7-lbl', tabindex: '0' }, r.label), r.sub ? h('small', null, r.sub) : null);
    tooltip(dt.firstChild, r.hint);
    if (r.ad) { dt.classList.add('seen-ad'); dt.prepend(this.adPic({ id: r.ad })); }
    if (r.value == null) return h('div', { class: 'r l7-tile none' }, dt, h('dd', { class: 'l7-num' }, 'No data'), h('dd', { class: 'w' }, r.note), h('dd', { class: 't' }));
    /* where the bar would be: a change with no better side in words, or why there is no bar */
    const flat = (...a) => h('p', { class: 'flat' }, ...a), track = !this.before ? null : !r.was ? flat(r.note || 'nothing to compare yet') : r.pct === 0 ? flat(r.by) : r.by && r.good == null ? flat(h('b', null, r.by), h('span', null, 'neither good nor bad')) : null;
    const off = r.miss && h('b', { class: 'miss' }, svgNode(`<svg class="ar" viewBox="0 0 8 7" aria-hidden="true"><path d="${/over$/.test(r.miss) ? 'M4 0l4 7H0z' : 'M0 0h8L4 7z'}"/></svg>`), r.miss);
    return h('div', { class: 'r l7-tile' }, dt, h('dd', { class: 'l7-num' }, unitize(r.text)), h('dd', { class: 'w' }, this.before && r.was ? h('i', null, r.was) : null, r.goal ? h('i', null, r.goal) : null, off ? h('i', null, off) : null), h('dd', { class: 't' }, track));
  }
  pickFour(cur) {
    let four = cur.slice();
    const can4 = D.pickable(this.role), list = h('ol', { class: 'h8-pick' }), say = h('p', { class: 'h8-pick-say', role: 'status' });
    const save = next => { four = next; saveSetting('home_four', next); say.textContent = 'Saved.'; paint(); this.redrawFour(); };
    const paint = () => list.replaceChildren(...four.map((k, i) => {
      const sel = select7({ value: k, label: 'Number ' + (i + 1), options: can4.filter(o => o === k || !four.includes(o)).map(o => ({ value: o, label: D.NUMBERS[o].label })), onChange: v => save(four.map((x, j) => (j === i ? v : x))) }).el;
      const mv = (d, name, label) => { const b = btn(null, { kind: 'ico', icon: name, aria: label, disabled: i + d < 0 || i + d > 3, onClick: () => { const n = four.slice(); [n[i], n[i + d]] = [n[i + d], n[i]]; save(n); } }); return b; };
      return h('li', null, h('span', { class: 'no' }, String(i + 1)), sel, mv(-1, 'arrow-up', 'Move ' + D.NUMBERS[k].label + ' up'), mv(1, 'arrow-down', 'Move ' + D.NUMBERS[k].label + ' down'));
    }));
    paint();
    sheet7({ title: 'Change these four', body: h('div', { class: 'h8-sheet' }, h('p', null, 'Only you see your pick. The top of Home stays the same for everyone.'), list, say,
      btn('Back to the ' + D.ROLES[this.role].label.toLowerCase() + ' set', { icon: 'undo', onClick: () => { saveSetting('home_four', null); four = D.ROLES[this.role].four.slice(); say.textContent = 'Back to the starting set.'; paint(); this.redrawFour(); } })) });
  }
  redrawFour() { const old = this.root.querySelector('.a-four'); if (old) old.replaceWith(this.slot('a-four', () => this.four())); }

  /* ---------- 4. where the ad money went ---------- */
  /** Every platform's spend and credited sales for some dates. The table and the budget advice read the same numbers. */
  platforms(win) {
    return this.once('pl:' + win.from + win.to, async () => {
      const same = win.from === this.win.from && win.to === this.win.to;
      const sp = same ? this.src(await this.spend()) : await M.adSpend(this.b, win, { compare: 'none', breakdown: true, series: false, allSpend: true });
      const rows = (sp.breakdown && sp.breakdown.rows) || [];
      const paid = rows.filter(r => okN(r.value) && r.value > 0 && r.id !== 'amazon'), total = paid.reduce((t, r) => t + +r.value, 0);
      const ask = paid.filter(r => ['meta', 'google', 'tiktok', 'pinterest', 'snapchat'].includes(r.id) && r.value / (total || 1) >= D.SMALL_SHARE);
      /* the ad call rule: nothing is judged before it spent twice the goal cost of a sale */
      const gc = await goalFor(this.b, 'cpa', {}).catch(() => null), floor = gc && okN(gc.value) && gc.value > 0 ? 2 * gc.value : 50;
      const O = { model: this.ctx.attribution, compare: 'none', breakdown: false, series: true, goal: false };
      const res = new Map(await Promise.all(ask.map(async r => {
        const [ro, cp] = await Promise.all([quiet(M.roas(this.b, r.id, win, O)), quiet(M.cpa(this.b, r.id, win, O))]);
        return [r.id, { roas: ro.value, cpa: cp.value, note: ro.value == null ? ro.stateNote || 'no credited sales read' : gapNote(ro) }];
      })));
      const lost = D.lostSpend(sp);
      return { sp, lost, C: D.channelRows(rows, res, lost, floor) };
    });
  }
  async money() {
    const [{ sp, lost, C }, P] = await Promise.all([this.platforms(this.win), this.pace().catch(() => null)]), away = P ? D.amazonShare(P) : 0, link = h('a', { class: 'go foot', href: this.at('ads/channels') }, 'Every campaign, in Ads', ic('chevron-right'));
    const shell = (...kids) => h('section', { class: 'l7-card h8-card h8-money', 'aria-labelledby': 'h8m' }, h('div', { class: 'l7-card-h' }, h('h2', { id: 'h8m' }, 'Where the ad money went')), ...kids, link);
    if (!C.rows.length) return shell(h('p', null, sp.value == null ? (D.plainNote(sp.stateNote) === 'No numbers for these dates yet' ? 'No ad spend has come in for these dates yet.' : D.sentence(D.plainNote(sp.stateNote))) || 'Ad spend did not load for these dates.' : 'No ad spend in these dates.'));
    const judged = C.rows.filter(r => !r.small && r.roas != null), top = judged.slice().sort((a, b) => b.roas - a.roas)[0], notes = C.rows.filter(r => r.note), idOf = r => (r.id === 'small' ? 'other' : r.id);
    return shell(
      lost.length ? null : stackBar({ label: 'Ad spend by platform', fmt: D.usd, parts: C.rows.map(r => ({ label: r.label, value: r.spend, color: channelColor(idOf(r)) })) }),
      table7({ caption: 'Ad spend, ROAS and CPA by platform', rows: C.rows, cols: [
        { key: 'label', label: 'Platform', sort: false, fmt: (v, r) => channelCell({ id: idOf(r), label: v }) },
        { key: 'spend', label: 'Spend', num: true, keep: true, sort: false, fmt: (v, r) => (r.lost ? noVal('', 'Did not load') : D.usd(v)) },
        { key: 'roas', label: 'ROAS', num: true, keep: true, sort: false, fmt: (v, r) => (r.lost ? noVal('Its spend did not load') : r.small ? noVal('', 'Too small') : v == null ? noVal('', 'Not read') : D.rat(v)) },
        { key: 'cpa', label: 'CPA', num: true, keep: true, sort: false, fmt: (v, r) => (v == null ? noVal(r.lost ? 'Its spend did not load' : r.small ? 'It spent too little to judge' : r.roas == null ? 'No credited sales were read' : 'No sale was credited to it') : D.usd(v)) }] }),
      h('p', null, [judged.length > 1 ? `${top.label} has the best ROAS, ${D.rat(top.roas)}. Triple Whale can credit one sale to ${judged.length > 2 ? 'more than one platform' : 'both'}, so they can add up to more than sales.` : 'ROAS and CPA count only the sales Triple Whale credits to the platform.', ...notes.map(r => ` ${r.label}: ${D.sentence(D.plainNote(r.note))}`), lost.length ? ` ${D.listOf(lost)} spend did not load, so shares are left out.` : null, away > 25 ? ` Amazon ads, ${D.about(away)} so far in ${D.monthOf(this.today)}, are not in this list.` : null].filter(Boolean).join('')));
  }

  /* ---------- 5. the month ---------- */
  async month() {
    const [P, G, top, be] = await Promise.all([this.pace(), this.monthGoal().catch(() => ({})), this.goal().catch(() => ({})), this.weekBreakEven()]), goal = G.value, name = D.monthOf(this.today), ends = D.monthEnds(P), B = D.monthBars(P, ends);
    const shell = (cls, ...kids) => h('section', { class: 'l7-card h8-card h8-mo' + cls, 'aria-labelledby': 'h8mo' }, h('div', { class: 'l7-card-h' }, h('h2', { id: 'h8mo' }, name + ' so far'), h('a', { class: 'go', href: paceHref(this.b) }, 'Open Plan', ic('chevron-right'))), ...kids);
    const plan = P.plan || {}, has = !!(B.sales || B.spend), spent = D.wholeSpend(P.spend), m = P.mer && P.mer.value;
    /* no plan saved: no bar to fill, so the three numbers are the card */
    if (!has && !P.planError) {
      const one = (label, v, win) => tile({ label, text: v == null ? 'No data' : v, win });
      return shell(' nobars', h('div', { class: 'l7-tiles m3' },
        one('Sales', P.sales && P.sales.value != null ? D.usd(P.sales.value) : null, plan.sales > 0 ? 'goal ' + D.usd(plan.sales) : 'No goal saved'), one('Ad spend', spent != null ? D.usd(spent) : null, plan.spend > 0 ? 'budget ' + D.usd(plan.spend) : 'No budget saved'),
        one('MER', okN(m) ? D.rat(m) : null, okN(goal) ? 'goal ' + D.rat(goal) : 'No goal saved')));
    }
    const pc = v => (v / B.max * 100).toFixed(2) + '%', part = (tag, cls, left, w) => h(tag, { class: cls || null, style: `left:${pc(left)};--w:${pc(w)}` });
    const line = () => h('div', { class: 'gl' + (B.line < .5 ? ' flip' : ''), style: 'left:' + (B.line * 100).toFixed(2) + '%' }, h('span', null, name + '’s plan'));
    const bar = b => h('div', { class: 'bar' }, h('s'), !b ? null : [part('i', '', 0, b.spentOver || b.won ? 1 : b.done), b.won ? part('u', 'won', 1, b.won) : null, b.spentOver ? part('u', 'past', 1, b.spentOver) : null,
      b.rest / B.max > 0.012 ? part('u', '', b.done, b.rest) : null, b.over / B.max > (b.spentOver ? 0.012 : 0) ? part('u', 'over', Math.max(1, b.done), b.over) : null], line());
    /* what is over is said at the end of its own bar, in words, so nobody has to tell one color from another */
    const row = (k, label, v, word, aim, b, bad) => h('div', { class: 'mrow l7-tile ' + k }, h('span', { class: 'l l7-lbl' }, label), h('span', { class: 'l7-num' + (v == null ? ' none' : '') }, v == null ? 'No data' : unitize(D.usd(v))),
      h('span', { class: 'of' }, aim > 0 ? [word + ' ', h('b', null, D.usd(aim))] : P.planError ? word + ' did not load' : 'no ' + word + ' saved'), has ? bar(b) : null,
      has && v != null && aim > 0 && v - aim > aim * 0.005 ? h('span', { class: 'en' }, h('b', { class: bad ? 'miss' : null }, D.about(v - aim), ' over ' + word)) : null);
    const over = B.spend && (B.spend.over > 0 || B.spend.spentOver > 0), rest = [B.sales, B.spend].some(b => b && b.rest / B.max > 0.012), solid = B.spend && B.spend.spentOver > 0, won = B.sales && B.sales.won / B.max > 0.012;
    const key = (cls, words, phone) => h('span', { class: phone ? 'ov' : null }, h('i', { class: cls, 'aria-hidden': 'true' }), words);
    return shell(has ? '' : ' nobars',
      h('div', { class: 'mrows', role: 'group', 'aria-label': has ? barWords(P, ends, name) : null }, row('a', 'Sales', P.sales && P.sales.value != null ? P.sales.value : null, 'goal', plan.sales, B.sales), row('b', 'Ad spend', spent, 'budget', plan.spend, B.spend, true)),
      has ? h('div', { class: 'l7-key' + (rest || over || won ? '' : ' ov') }, key('pl', name + '’s plan', true), rest ? key('est', ends && ends.daysLeft === 0 ? 'still to come today' : 'the rest of ' + name + ', if nothing changes') : null, won ? key('won', 'over goal', true) : null, over ? key(solid ? 'past' : 'over', 'over budget', solid) : null) : null,
      h('p', null, ...parts(D.monthSentence(P, ends, name, goal, G.rung, this.client || (top && top.value) === goal ? null : be.value)), P.planError ? ' The plan did not load, so there is no goal line.' : null));
  }

  /* ---------- this page's lines in the bar's one ⋯ menu ---------- */
  pageMenu(anchor) {
    return [mayPickHome() ? menuItem('See Home as', D.ROLES[this.role].label + '. Only for you', { onPick: () => {
      anchor.click();   // ⋯ closes first, then its button holds the choice
      popover(anchor, h('div', { class: 'h8-menu' }, h('h3', null, 'See Home as'),
        pickOne7({ label: 'See Home as', value: this.role, items: Object.entries(D.ROLES).map(([id, r]) => ({ id, label: r.label })), onChange: k => { saveSetting('home_role', k); saveSetting('home_four', null); try { location.reload(); } catch {} } }),
        h('p', null, 'Each role starts from its own four numbers and its own asks. Only you see this switch.')), { placement: 'bottom-end', label: 'See Home as', sheetOnPhone: true });
    } }) : null, pageSettings(anchor, this.b), backToOld()];
  }
}

/* ---------- small helpers ---------- */
/* the brand in a button or over the big number; '' when it is too long to stand there */
const shortName = n => { const s = String(n || '').replace(/\s+(golf|dolfer|sports|labs|co\.?|inc\.?)$/i, '') || String(n || ''); return s.length > 22 ? '' : s; };
const dayTitle = d => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(d + 'T12:00:00Z').getUTCDay()] + ', ' + D.md(d);
/** Days with ad spend and no credited sales at all, three or more in a row: Triple Whale's credit is missing there, so
    the ROAS reads low. Said beside the number, never hidden. */
export function gapNote(m) {
  const p = m && m.parts, num = p && p.num, den = p && p.den;
  if (!num || !den || num.length < 7) return null;
  const S = new Map(num.map(x => [x.date, x.value]));
  if (![...S.values()].some(v => +v > 0)) return null; /* no day carries credit: the days cannot say which are missing */
  let run = [], best = [];
  for (const d of den) { if (d.value > 20 && !(S.get(d.date) > 0)) { run.push(d.date); if (run.length > best.length) best = run.slice(); } else run = []; }
  return best.length >= 3 ? `No sales credited ${D.md(best[0])} to ${D.md(best[best.length - 1])}, so this reads low.` : null;
}
const barWords = (P, ends, name) => {
  const p = P.plan || {}, k = ends && ends.keep;
  return `Sales are ${D.usd(P.sales && P.sales.value) || 'not read'}${p.sales ? ' of a ' + D.usd(p.sales) + ' goal' : ''}. Ad spend is ${D.usd(P.spend && P.spend.value) || 'not read'}${p.spend ? ' of a ' + D.usd(p.spend) + ' budget' : ''}.` + (k && k.sales ? ` At the last 7 days’ pace ${name} ends with about ${D.about(k.sales)} in sales on ${D.about(k.spend)} of ads.` : '');
};

/** One bar of "Your four numbers". Right is better, left is worse; a number with no good side gets no bar. */
export function barAt(r, S) {
  if (r.pct == null || r.pct === 0 || r.good == null) return null; /* no better or worse side: the change is said in words */
  const ln = Math.max(4, S.len(r.pct));
  return { good: r.good, left: r.good ? S.c : S.c - ln, width: ln, open: S.open(r.pct), text: r.pctText, words: r.good ? `left:${(S.c + ln + 9).toFixed(1)}px` : `right:${(S.w - S.c + ln + 9).toFixed(1)}px` };
}

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], dow = d => DOW[new Date(d + 'T12:00:00Z').getUTCDay()];
/** How wide the big number is, so the bars start right after it. Its size is the scale's own --t6 for this screen. */
export function numberSize(v, compact, vw = 1440) {
  const t = v == null ? 'No data' : D.rat(v), em = v == null ? 3.7 : [...t].reduce((n, c) => n + (c === '.' ? 0.3 : 0.62), 0);
  const fs = v == null ? (compact ? 44 : 54) : compact ? Math.min(72, Math.max(52, vw * 0.15)) : Math.min(104, Math.max(64, vw * 0.07));
  return { t, fs, w: em * fs };
}

/** Up to 14 days: bars on zero, one a day. Longer: a line, because the question is "better or worse", not "which day"
    (DESIGN.md 5g, the reader test of Dec 31). Both carry the goal and break-even as two named lines. */
export function chartSvg(G, { id, v, was, one, before, today, name = '', vw }) {
  const { w, yb, compact, goal, be } = G, n = G.cur.length, H = G.h, L = 48, R = compact ? 48 : 480, f = x => (+x).toFixed(1), size = numberSize(v, compact, vw);
  const T = (x, y, t, cls, a) => `<text x="${f(x)}" y="${f(y)}" class="${cls}"${a ? ` text-anchor="${a}"` : ''}>${t}</text>`;
  /* the light on the floor: ember at or over goal, red when the whole window lost money, plain in between */
  const lit = okN(v) && okN(be) && D.rat(v) !== D.rat(be) && +v < +be ? '#E0402F' : okN(v) && okN(goal) && +D.rat(v) < +D.rat(goal) ? '#B89A86' : '#F26411', glow = compact ? 120 : 190;
  const o = [`<svg class="wk${G.line ? ' ln' : ''}" viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" aria-hidden="true"><defs><linearGradient id="${id}g" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${lit}" stop-opacity=".34"/><stop offset=".5" stop-color="${lit}" stop-opacity=".08"/><stop offset="1" stop-color="${lit}" stop-opacity="0"/></linearGradient><linearGradient id="${id}u" gradientUnits="userSpaceOnUse" x1="0" y1="${f(yb)}" x2="0" y2="${f(G.head)}"><stop offset="0" stop-color="#F26411"/><stop offset="1" stop-color="#FFC08F"/></linearGradient></defs>`];
  o.push(`<rect x="${-L}" y="${f(yb - glow)}" width="${w + L + R}" height="${glow}" fill="url(#${id}g)"/>`);
  const shape = (d, i) => {
    if (d.missing) return `<g data-i="${i}"><path d="M${f(d.x)} ${f(yb - 6)}h${f(d.w)}" class="gap"/></g>`;
    const r = Math.min(4, d.h, d.w / 2), b = d.x + d.w, fill = d.prev ? '#8D7B6E' : d.under ? '#FF5A4A' : d.over ? `url(#${id}u)` : '#F3E2D6';
    return `<g data-i="${i}"><path d="M${f(d.x)} ${f(yb)}V${f(d.y + r)}Q${f(d.x)} ${f(d.y)} ${f(d.x + r)} ${f(d.y)}H${f(b - r)}Q${f(b)} ${f(d.y)} ${f(b)} ${f(d.y + r)}V${f(yb)}Z" fill="${fill}"/>${d.clipped ? `<path d="M${f(d.x - 3)} ${f(d.y + 18)}l${f(d.w + 6)} -7" class="snip"/>` : ''}</g>`;
  };
  if (G.line) {
    /* one plain line; the two named lines say what is above and under. The days before are the dashed one */
    const path = list => { let p = '', on = false; list.forEach(d => { if (d.y == null || d.missing) { on = false; return; } p += `${on ? 'L' : 'M'}${f(d.cx)} ${f(d.y)}`; on = true; }); return p; };
    if (G.before.length && before) {
      const ky = compact ? 104 : 12, kx = compact ? 0 : G.left;
      o.push(`<path d="${path(G.before)}" class="was"/>`, `<path d="M${f(kx)} ${ky - 4}h18" class="was"/>`, T(kx + 26, ky, before, 'day'));
    }
    o.push(`<path d="${path(G.cur)}" class="run"/>`);
    /* the days that lost money: the same line, red under break-even, with the gap up to break-even filled */
    if (G.ybe != null && G.cur.some(d => d.under)) {
      const area = path(G.cur).split('M').filter(Boolean).map(p => { const xs = p.split('L').map(q => q.split(' ')[0]); return `M${p}L${xs[xs.length - 1]} ${f(G.ybe)}L${xs[0]} ${f(G.ybe)}Z`; }).join('');
      o.push(`<clipPath id="${id}c"><rect x="0" y="${f(G.ybe)}" width="${w}" height="${f(Math.max(0, yb - G.ybe))}"/></clipPath><g clip-path="url(#${id}c)"><path d="${area}" class="lost"/><path d="${path(G.cur)}" class="run low"/></g>`);
    }
    G.cur.forEach((d, i) => { if (!d.missing) o.push(`<circle data-i="${i}" class="pt${d.under ? ' low' : ''}" cx="${f(d.cx)}" cy="${f(d.y)}" r="5"/>`); });
  } else [...G.prev, ...G.cur].forEach((d, i) => o.push(shape(d, i)));
  o.push(`<path d="M${-L} ${f(yb)}H${w + R}" class="floor"/>`);
  /* the two lines, named at their own end: the higher one over its line, the lower one under it (a break-even can sit over the goal) */
  const x0 = (G.cur[0] || {}).x - 8 || 0, xg = G.showPrev ? G.prev[0].x - 4 : x0;
  const line = (y, from, cls) => o.push(`<path d="M${f(from)} ${f(y)}H${w}" class="case${cls === 'be' ? ' be-c' : ''}"/><path d="M${f(from)} ${f(y)}H${w}" class="${cls}"/>`);
  const nameY = (y, other, first) => { if (other == null ? first : y < other || (y === other && first)) return y - 7; const u = Math.min(yb - 5, y + 17); return other != null && u - other < 14 ? other + 17 : u; };
  if (G.ybe != null) { line(G.ybe, xg, 'be'); if (!G.legend) o.push(T(w, nameY(G.ybe, G.yg, false), 'break-even ' + D.rat(be), 'lab', 'end')); }
  if (G.yg != null) { line(G.yg, xg, 'goal'); if (!G.legend) o.push(T(w, nameY(G.yg, G.ybe, true), 'goal ' + D.rat(goal), 'lab g', 'end')); }
  /* the number, on the same floor as the days */
  const numY = compact ? 26 + size.fs * 0.76 : yb - 12, capY = compact ? 14 : numY - size.fs * 0.74 - 18;
  const moved = v != null && okN(was) && before ? (D.rat(v) === D.rat(was) ? 'same as ' + before : (v > was ? 'up from ' : 'down from ') + D.rat(was)) : null;
  /* on a phone the name and the change share one line: what MER is gives way first */
  const roomy = !compact || (`${name} MER · sales ÷ ad spend`.length + (moved || '').length) * 7.1 + 12 < w;
  o.push(`<text x="0" y="${f(capY)}" class="cap">${compact && name ? name.replace(/&/g, '&amp;').replace(/</g, '&lt;') + ' ' : ''}MER <tspan class="d">${roomy ? '· sales ÷ ad spend' : ''}</tspan></text>`);
  o.push(`<text x="${f(-size.fs * 0.012)}" y="${f(numY)}" class="big" font-size="${f(size.fs)}" letter-spacing="${f(-size.fs * 0.022)}">${size.t}</text>`);
  if (moved) o.push(compact ? T(w, capY, moved, 'cap', 'end') : T(0, H - 8, moved, 'cap'));
  /* no room at the end of the lines: their names stand by the number, each with a piece of its line */
  const lx = compact ? w - 138 : 0;
  if (G.legend) [[G.yg != null && 'goal ' + D.rat(goal), 'goal', 'lab g'], [G.ybe != null && 'break-even ' + D.rat(be), 'be', 'lab']].filter(k => k[0]).forEach(([t, c, k], i, all) => { const y = (compact ? numY - 1 : capY - 30) - (all.length - 1 - i) * 21; o.push(`<path d="M${f(lx)} ${f(y - 5)}h18" class="${c}"/>`, T(lx + 26, y, t, k)); });
  /* the best day and the lowest one always carry their number, always over the bar */
  const known = G.cur.filter(d => !d.missing), sorted = known.slice().sort((a, b) => b.value - a.value), best = sorted[0], worst = sorted.length > 1 && D.rat(sorted[sorted.length - 1].value) !== D.rat(best.value) ? sorted[sorted.length - 1] : null;
  /* bars too thin for a number over the lowest one (its taller neighbors would sit under it): hovering says it */
  const thin = !G.line && G.pitch < 25, tail = d => D.rat(d.value) + (d.clipped ? '<tspan class="d"> off the chart</tspan>' : ''), half = d => (d.clipped ? 62 : 16);
  const inX = d => Math.min(w - half(d), Math.max(half(d), d.cx));
  /* the number stands over its bar; when a line runs there it moves closer, or inside the bar, to the first clear spot */
  const rules = [G.yg, G.ybe].filter(y => y != null), free = (y, up, to = y + 4) => rules.every(l => l < y - up - 1 || l > to);
  const over = d => {
    if (free(d.y - 8, 11, d.y)) return [d.y - 8, ''];
    if (free(d.y - 4, 9, d.y)) return [d.y - 4, ' sm'];
    if (d.w >= 23 && !G.line) for (let y = d.y + 14; y <= yb - 6; y += 2) if (free(y, 9)) return [y, ' sm in'];
    return [d.y - 8, ''];
  };
  const put = (d, bad) => { const [y, c] = over(d); o.push(T(inX(d), y, tail(d), 'val' + c + (bad && !/in/.test(c) ? ' bad' : ''), 'middle')); };
  if (n > 1 && best) put(best, false);
  /* on a line the lowest number stands under its point; over it, it would lie on the line. No room under it: hovering says it */
  const drop = G.line && worst ? (worst.y + 22 < yb ? 20 : worst.y + 16 < yb ? 14 : 0) : 0;
  if (n > 1 && worst && !G.line && !thin) put(worst, worst.under);
  else if (n > 1 && worst && drop) o.push(T(inX(worst), worst.y + drop, tail(worst), 'val' + (drop < 20 ? ' sm' : '') + (worst.under ? ' bad' : ''), 'middle'));
  if (G.showPrev && before) { const a = G.prev[0], z = G.prev[G.prev.length - 1]; o.push(T((a.x + z.x + z.w) / 2, H - 8, before, 'day', 'middle')); }
  if (n <= 10) G.cur.forEach(d => { const now = one && d.date === today, t = now ? 'Now' : G.pitch >= 31 ? dow(d.date) : G.pitch >= 19 ? dow(d.date).slice(0, 2) : dow(d.date)[0]; o.push(T(d.cx, H - 8, t, 'day' + (d.under ? ' bad' : d.over ? ' hit' : ''), 'middle')); });
  else {
    const a = G.cur[0], z = G.cur[n - 1];
    o.push(T(a.x, H - 8, D.md(a.date), 'day', 'start'));
    o.push(T(z.x + z.w, H - 8, D.md(z.to), 'day', 'end'));
    if (G.line && w - G.left > 300) for (const k of [1 / 3, 2 / 3]) { const d = G.cur[Math.round((n - 1) * k)]; o.push(T(d.cx, H - 8, D.md(d.date), 'day', 'middle')); }
  }
  o.push('</svg>');
  return o.join('');
}
export { AI_NAME };
