/* The new All brands (built 2026-12-31 on the new Home's look). What the owner opens, on the same switch as the new Home
   (pages/home/newhome.js); everyone else keeps the page before it (index7.js).
   Top to bottom: the answer (how many brands made money after ads and how much, how many lost), the brand that needs
   someone most and why, then every brand as one row: its MER line on its OK zone, MER, ad spend, profit after ads.
   Numbers: all8reads.js, the brand's own new Home. Words and shapes: all8data.js (pure). Brands load three at a time and
   every row shows the moment its brand has answered, so one slow brand never holds the page. No writes. */

import { h, ic, addStyles, tooltip } from '../../kit.js';
import { btn, stateBox, howFold7, unitize } from '../../kit/v7.js';
import { moneyRank, zoneLine } from '../../kit/zone7.js';
import { windowFor } from '../../window.js';
import { HOME8_CSS } from '../home/home8css.js';
import { backToOld } from '../home/newhome.js';
import { rat, usd, about, md } from '../home/home8data.js';
import { approvalsHref } from '../approvals/model.js';
import { paceHref } from '../plan/model.js';
import { changesHref } from './model.js';
import { liveBrands, loadCounts, pool } from './reads.js';
import { homeOf, weekOf, monthOf30, todayOf, whyReads, costsHref } from './all8reads.js';
import * as A from './all8data.js';
import { ALL8_CSS } from './all8css.js';

const AT_ONCE = 3;          // brands read at the same time
const WAIT_FOR = 6000;      // how long the "needs you" card waits for a slow brand before it answers without it
const okN = v => v != null && isFinite(+v), one = n => n === 1;
const dates = w => (w.from === w.to ? md(w.from) : md(w.from) + ' to ' + (w.from.slice(0, 7) === w.to.slice(0, 7) ? +w.to.slice(8, 10) : md(w.to)));
const TONE = { under: 'bad', over: 'up' };
const DO = { costs: 'Check the costs', goal: 'Set a goal' };
const KEY = { up: 'Over goal', plain: 'Made money', bad: 'Lost money' };

export class AllBrands {
  constructor(root, ctx) {
    this.root = root; this.ctx = ctx; this.brands = liveBrands(ctx.session.brands);
    this.rows = new Map(); this.homes = new Map(); this.months = new Map(); this.counts = null; this.why = null; this.late = false;
    this.week = windowFor(null, { preset: '7d' });
  }
  draw() {
    addStyles('home8', HOME8_CSS); addStyles('all8', ALL8_CSS);
    this.ctx.setHead({ title: 'All brands', more: () => backToOld() });
    if (!this.brands.length) { this.root.replaceChildren(h('div', { class: 'l7 h8 ab8' }, stateBox({ kind: 'empty', title: 'No brands yet', text: 'Brands show here once they are connected.' }))); return this; }
    this.hero = h('div', { class: 'h8-slot a-hero' }); this.need = h('div', { class: 'h8-slot a-do' }); this.list = h('div', { class: 'h8-slot a-list' });
    this.page = h('div', { class: 'l7 h8 ab8', 'data-all': 'new' }, h('div', { class: 'h8-grid' }, this.hero, this.need, this.list));
    this.root.replaceChildren(this.page);
    this.paint(); this.done = this.read();
    return this;
  }

  /* ---------- reads: the rows first, then the days behind them, then today ---------- */
  async read() {
    const counts = loadCounts(this.ctx.session.brands, this.week).catch(() => ({ waiting: {}, changes: {}, waitingTotal: null, changesTotal: null, failed: ['waiting counts', 'changes'] })).then(c => { this.counts = c; this.soon(); });
    const slow = setTimeout(() => { this.late = true; this.findWhy(); this.soon(); }, WAIT_FOR); slow.unref?.();
    await pool(this.brands, AT_ONCE, b => this.readRow(b));
    clearTimeout(slow);
    /* the brand that needs someone reads its days first: its card is what the reader waits for */
    const first = A.neediest(this.all()), id = first && first.row.id, order = this.brands.slice().sort((a, b) => (b.id === id) - (a.id === id));
    await Promise.all([counts, this.findWhy(), pool(order, AT_ONCE, b => this.readMore(b))]);
    this.paint(); this.page.setAttribute('data-ready', '');
  }
  async readRow(b) {
    const home = homeOf(b, { attribution: this.ctx.attribution }), row = await weekOf(home).catch(e => ({ id: b.id, name: b.name, slug: b.slug, href: home.at('home/index'), mer: null, goal: null, breakEven: null, sales: null, spend: null, profit: null, broke: true, note: String((e && e.message) || e), win: home.win }));
    this.homes.set(b.id, home); this.rows.set(b.id, row); this.soon();
  }
  async readMore(b) {
    const row = this.rows.get(b.id), home = this.homes.get(b.id);
    const [m, t] = await Promise.all([row.mer == null && row.spend == null ? null : monthOf30(home, row).catch(() => null), todayOf(b).catch(() => ({ value: null, broke: true }))]);
    this.months.set(b.id, m || { days: [], line: [], before: null, breakEven: null }); row.before = m ? m.before : null; row.today = t; this.soon();
  }
  /** Only the brand that needs someone most reads its own days, the week before and Home's list of what needs you. */
  async findWhy() {
    const pick = A.neediest(this.all()); if (!pick || (this.why && this.why.pick.row.id === pick.row.id)) return;
    const why = this.why = { pick, more: null };
    why.more = await whyReads(this.homes.get(pick.row.id)).catch(() => ({ week: [], needs: [] }));
    if (this.why === why) this.soon();
  }
  async again(id) {
    const b = this.brands.find(x => x.id === id); this.rows.delete(id); this.paint();
    await this.readRow(b); await Promise.all([this.findWhy(), this.readMore(b)]); this.soon();
  }
  all() { return this.brands.map(b => this.rows.get(b.id)).filter(Boolean); }
  left() { return this.brands.filter(b => !this.rows.has(b.id)); }
  /* many answers can land together: one draw for all of them */
  soon() { if (this.timer) return; this.timer = setTimeout(() => { this.timer = null; this.paint(); }, 40); }
  paint() {
    const k = document.activeElement && document.activeElement.closest && this.root.contains?.(document.activeElement) ? document.activeElement.closest('[data-k]')?.dataset.k : null;
    this.hero.replaceChildren(this.drawHero()); this.need.replaceChildren(this.drawNeed()); this.list.replaceChildren(this.drawList());
    if (k) this.root.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
  }

  /* ---------- 1. the answer ---------- */
  drawHero() {
    const rows = this.all(), left = this.left(), T = A.totals(rows), paid = rows.filter(r => r.profit != null).sort((a, b) => a.profit - b.profit);
    const bars = paid.map(r => { const g = A.groupOf(r), tone = TONE[g] || 'plain'; return { id: r.slug, label: r.name, value: r.profit, text: usd(r.profit), said: 'profit after ads', tone, href: r.href,
      tip: { title: r.name, rows: [{ name: 'Profit after ads', value: usd(r.profit) }, { name: 'Sales', value: usd(r.sales) }, { name: 'Ad spend', value: usd(r.spend) }, ...(r.mer == null ? [] : [{ name: 'MER', value: rat(r.mer) }])], notes: [A.GROUPS.find(x => x.id === g).title] } }; });
    const tones = ['bad', 'plain', 'up'].filter(t => bars.some(b => b.tone === t));
    const sub = A.together(rows, { reading: this.brands.some(b => !this.months.has(b.id)) }), out = A.leftOut(rows, { left: left.map(b => b.name) });
    return h('section', { class: 'h8-hero' + (T.lost.n && !T.made.n ? ' tone-bad' : ''), 'aria-labelledby': 'ab8h', 'aria-busy': left.length ? 'true' : null },
      h('p', { class: 'eye' }, `Last 7 days, ${dates(this.week)}`),
      h('h2', { id: 'ab8h' }, A.headline(rows, { left: left.length }).map(p => (p.on ? h('em', { class: p.on + ' l7-num' }, unitize(p.t)) : p.t))),
      sub.length ? h('p', { class: 'sub' }, sub.map(p => (p.b ? h('b', null, p.t) : p.t))) : null, out ? h('p', { class: 'out' }, out) : null,
      /* one bar would only draw the number the line above just said */
      bars.length > 1 || left.length ? h('div', { class: 'ab8-bars' },
        h('h3', null, 'Profit after ads'), h('div', { class: 'l7-key' }, tones.map(t => h('span', null, h('i', { class: t, 'aria-hidden': 'true' }), KEY[t]))),
        bars.length ? moneyRank({ rows: bars, label: 'Profit after ads by brand, lowest first' }) : null,
        left.length ? h('div', { class: 'ab8-hold', 'aria-hidden': 'true' }, left.map(() => h('i'))) : null) : null,
      this.facts(rows, 'h8-foot'));
  }
  /* what today's page also carried, small: today's sales, what waits on a yes, what changed. A phone shows it under the
     brands instead, so the brand that needs someone is on the first screen (the one not shown is display: none) */
  facts(rows, cls) {
    const t = A.todayTotal(rows), c = this.counts, reading = rows.some(r => !r.today) || this.left().length;
    const cell = (label, value, note, href, k) => h(href ? 'a' : 'div', { class: 'f', href: href || null, 'data-k': href ? cls + k : null }, h('span', { class: 'l' }, label, href ? ic('chevron-right') : null), h('b', { class: 'l7-num' + (value == null ? ' none' : '') }, value == null ? note : cls === 'low' ? value : unitize(value)), value != null && note ? h('small', null, note) : null);
    const wait = 'Loading', W = c && c.waitingShort, all = !c || c.waitingTotal == null || (W && W.asked && W.missing === W.asked) ? null : c.waitingTotal;
    return h('div', { class: 'ab8-facts ' + cls },
      cell('Sold online today', t.value == null ? null : usd(t.value), t.value == null ? (reading ? wait : 'Did not load') : reading ? 'Still adding up' : t.missing.length ? `From ${rows.length - t.missing.length} of ${this.brands.length} brands` : 'So far'),
      cell('Waiting on a yes', all == null ? null : all.toLocaleString('en-US'), !c ? wait : all == null ? 'Did not load' : A.waitingNote(all, rows.reduce((t, r) => t + (c.waiting[r.id] || 0), 0), W && W.missing), approvalsHref(''), 'f-wait'),
      cell('Changes in 7 days', !c || c.changesTotal == null ? null : c.changesTotal.toLocaleString('en-US'), !c ? wait : c.changesTotal == null ? 'Did not load' : null, changesHref(), 'f-change'));
  }

  /* ---------- 2. the brand that needs someone most ---------- */
  drawNeed() {
    const rows = this.all(), left = this.left(), broke = rows.filter(r => A.groupOf(r) === 'none');
    const blind = [left.length ? `${A.some(left.map(b => b.name))} ${one(left.length) ? 'is' : 'are'} still loading.` : null, broke.length ? `${broke.length > 2 ? broke.length + ' brands' : A.some(broke.map(r => r.name))} could not be checked.` : null].filter(Boolean).join(' ');
    const shell = (title, ...kids) => h('section', { class: 'l7-card h8-card h8-do', 'aria-labelledby': 'ab8n' }, h('div', { class: 'l7-card-h' }, h('h2', { id: 'ab8n' }, title)), ...kids);
    if (left.length && (!this.late || !rows.length)) return h('div', { class: 'l7-card h8-wait', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'));
    const [pick, ...next] = A.queue(rows);
    if (!pick) {
      const read = rows.length - broke.length;
      return shell(read ? 'No brand needs you' : 'Nothing could be checked', h('div', { class: 'calm' },
        h('p', null, !read ? 'None of the brands loaded. Try again in a minute.' : broke.length ? 'Every brand that loaded is at its goal.' : 'Every brand is at its goal.')), read && blind ? h('p', { class: 'blind' }, blind) : null,
        read ? null : h('div', { class: 'two' }, btn('Try again', { onClick: () => new AllBrands(this.root, this.ctx).draw() })));
    }
    const { row } = pick, why = this.why && this.why.pick.row.id === row.id ? this.why.more : null, says = A.reasons(pick, { week: why ? why.week : [], month: this.months.get(row.id) });
    return shell(row.name + ' needs you most',
      h('ul', { class: 'why' }, says.map((t, i) => h('li', { class: i ? '' : pick.why === 'lost' ? 'first bad' : 'first' }, t))),
      h('div', { class: 'two' }, btn(DO[pick.why] || (row.name.length > 22 ? 'Open this brand' : 'Open ' + row.name), { kind: 'yes', onClick: () => { location.hash = pick.why === 'costs' ? costsHref(row.slug) : pick.why === 'goal' ? paceHref(row) : row.href; } })),
      !why ? h('div', { class: 'also', 'aria-hidden': 'true' }, h('span', { class: 'bone' })) : why.needs.length ? h('div', { class: 'also' }, h('p', { class: 'of' }, 'Also on its Home'), why.needs.map(n => h('div', { class: 'nd' }, h('h3', null, n.title), n.text ? h('p', null, n.text) : null, n.pick ? h('p', { class: 'pick' }, n.pick) : null))) : null,
      next.length ? h('div', { class: 'after' }, h('h3', null, 'After that'), h('ul', null, next.slice(0, 3).map(n => h('li', null, h('a', { href: n.row.href, 'data-k': 'next-' + n.row.id }, n.row.name), h('span', null, A.inShort(n)))))) : null, blind ? h('p', { class: 'blind' }, blind) : null);
  }

  /* ---------- 3. every brand ---------- */
  drawList() {
    const rows = this.all(), left = this.left(), T = A.totals(rows), line = [...this.months.values()].map(m => m.line).find(l => l && l.length);
    const x = line ? [md(line[0].date), md(line[line.length - 1].date)] : ['', ''];
    const cells = rows.length ? A.grouped(rows).map(g => h('div', { class: 'grp', role: 'rowgroup', 'aria-label': g.title },
      h('div', { class: 'gh', role: 'row' }, h('span', { role: 'cell' }, h('h3', null, g.title), h('span', { class: 'n' }, String(g.rows.length)), h('small', null, g.say))), g.rows.map(r => this.row(r, g.id)))) : [];
    return h('section', { class: 'l7-card h8-card ab8-list', 'aria-labelledby': 'ab8l' },
      h('div', { class: 'l7-card-h' }, h('h2', { id: 'ab8l' }, 'Every brand')),
      !line && !left.length ? null : h('div', { class: 'l7-key' }, [['run', ['MER, 7 days at a time', x[0] ? h('em', { class: 'when' }, `, ${x[0]} to ${x[1]}`) : null]], ['goal', 'goal'], ['be', 'break-even'], ['zone', 'the OK zone between them']].map(([k, t]) => h('span', null, h('i', { class: k, 'aria-hidden': 'true' }), h('span', { class: 't' }, t)))),
      h('div', { class: 'tb', role: 'table', 'aria-label': 'Every brand, the last 7 days' },
        h('div', { class: 'br cols', role: 'row' }, h('span', { role: 'columnheader' }, 'Brand'), h('span', { role: 'columnheader', class: 'span' }, h('span', { class: 'sr' }, 'MER over the last 30 days, '), h('span', null, x[0]), h('span', null, x[1])), ['MER', 'Ad spend', 'Profit after ads'].map(t => h('span', { role: 'columnheader', class: 'rt' }, t)), h('span', { role: 'columnheader' }, h('span', { class: 'sr' }, 'Open'))),
        cells,
        left.length ? h('div', { class: 'grp', role: 'rowgroup', 'aria-label': 'Still loading' }, left.map(b => h('div', { class: 'br wait', role: 'row' }, h('span', { class: 'who', role: 'cell' }, h('span', { class: 'nm' }, b.name), h('small', null, 'Loading')), h('span', { class: 'bone', role: 'cell' })))) : null,
        T.seen > 1 ? this.totalRow(T) : null),
      this.facts(rows, 'low'),
      howFold7([['MER', 'Online store sales divided by ad spend. Amazon ads are left out. A brand that counts every sales channel says so on its row.'], ['Profit after ads', 'Online store sales less product costs less ad spend. Fixed costs are not taken off.'], ['Break-even', 'The MER where profit after ads is zero, from each brand’s own product costs.'], ['OK zone', 'From break-even up to the goal: the brand makes money, just less than planned.'], ['The line', 'Each point adds up the 7 days ending on that day, so the last point is the MER on that row.']].map(([name, text]) => [h('b', null, name + '. '), text]), { label: 'How it’s worked out' }));
  }
  row(r, group) {
    const lost = group === 'under', m = this.months.get(r.id), open = e => { if (!e.target.closest('a, button, .l7-zl')) location.hash = r.href; };
    const who = h('div', { class: 'who', role: 'cell' }, h('a', { class: 'nm', href: r.href, 'data-k': 'row-' + r.id }, r.name), h('small', null, this.smalls(r)));
    if (group === 'none') return h('div', { class: 'br off', role: 'row', onClick: open }, who, h('div', { class: 'txt' + (r.broke ? ' bad' : ''), role: 'cell' }, A.whyNot(r)), h('div', { class: 'act', role: 'cell' }, r.broke ? btn('Try again', { onClick: () => this.again(r.id) }) : null));
    const pts = m ? m.line : null, has = pts && pts.filter(p => okN(p.value)).length > 1;
    const chart = has ? zoneLine({ points: pts, goal: r.goal, breakEven: r.breakEven, bad: lost, label: `${r.name}: MER is ${rat(r.mer)}${r.goal == null ? '' : ', the goal is ' + rat(r.goal)}${r.breakEven == null ? '' : ', break-even is ' + rat(r.breakEven)}. Use the arrow keys to read each day.`,
      tip: i => { const p = pts[i]; return { title: dates({ from: p.from, to: p.date }), rows: p.value == null ? [{ name: 'MER', value: 'Not read' }] : [{ name: 'MER', value: rat(p.value) }, { name: 'Sales', value: usd(p.sales) }, { name: 'Ad spend', value: usd(p.spend) }], notes: p.value == null ? [] : [A.placeOf(p.value, r), m.loose ? 'Some ad spend has no day on it, so this is close, not exact.' : ''].filter(Boolean) }; } })
      : m ? h('span', { class: 'txt' }, r.spend === 0 ? 'No ads ran.' : 'The days behind this number did not load.') : h('span', { class: 'bone' });
    const cost = r.profit == null ? null : Math.round(r.sales) - Math.round(r.spend) - Math.round(r.profit);
    const merTip = r.mer == null ? null : `${usd(r.sales)} in sales on ${usd(r.spend)} of ad spend.` + (r.goal == null ? '' : ` Goal ${rat(r.goal)}.`) + (r.breakEven == null ? '' : ` Break-even ${rat(r.breakEven)}.`);
    const profitTip = r.profit == null ? null : `${usd(r.sales)} in sales, less ${usd(cost)} product costs, less ${usd(r.spend)} ad spend.` + (r.before && okN(r.before.profit) ? ` About ${about(r.before.profit)} the 7 days before.` : '');
    const num = (cls, label, text, tip) => { const v = h('b', { class: 'l7-colv' }, text); if (tip) tooltip(v, tip); return h('div', { class: 'c ' + cls, role: 'cell' }, h('span', { class: 'lb' }, label), v); };
    return h('div', { class: 'br' + (lost ? ' lost' : ''), role: 'row', onClick: open }, who, h('div', { class: 'ch', role: 'cell' }, chart),
      num('mer', 'MER', r.mer == null ? 'No ads' : rat(r.mer), merTip), num('sp', 'Ad spend', okN(r.spend) ? usd(r.spend) : 'Not read', okN(r.spend) ? `${usd(r.spend)} on ads in the last 7 days.` + (r.before && okN(r.before.spend) ? ` About ${about(r.before.spend)} the 7 days before.` : '') : null),
      r.profit != null ? num('pf', 'Profit after ads', usd(r.profit), profitTip)
        : h('div', { class: 'c pf none' + (r.broke ? ' bad' : ''), role: 'cell' }, r.broke ? 'Costs did not load' : h('a', { href: costsHref(r.slug), 'data-k': 'cost-' + r.id }, r.noCosts ? 'Add costs' : 'Check costs')),
      h('div', { class: 'go', role: 'cell', 'aria-hidden': 'true' }, ic('chevron-right')),
      r.profit == null ? h('div', { class: 'why', role: 'cell' }, (r.broke ? '' : 'No break-even and no profit: ') + (r.broke ? A.whyNot(r) : lower(A.whyNot(r)))) : null);
  }
  /* what sits under a brand's name: today's sales, what waits on a yes, what changed; nothing is said about a zero */
  smalls(r) {
    const c = this.counts, out = [], w = c && c.waiting[r.id], ch = c && c.changes[r.id];
    /* under "No numbers to show" a day that was not read says nothing new */
    const today = A.groupOf(r) === 'none' && !r.broke && !(r.today && okN(r.today.value) && !r.today.unread) ? '' : A.todayText(r); if (today) out.push(h('span', null, today));
    if (w) out.push(h('a', { href: approvalsHref('brand=' + encodeURIComponent(r.slug)), 'data-k': 'wait-' + r.id }, A.waitingText(w)));
    if (ch) out.push(h('a', { href: changesHref(), 'data-k': 'ch-' + r.id }, A.changesText(ch)));
    if (r.goal == null && A.groupOf(r) !== 'none') out.push(h('a', { href: paceHref(r), 'data-k': 'goal-' + r.id }, 'Set a goal'));
    if (A.goalLow(r)) out.push(h('span', null, 'Goal is under break-even'));
    if (r.everyChannel) out.push(h('span', null, 'MER counts every sales channel'));
    return out;
  }
  totalRow(T) {
    /* who has no numbers is on the rows right above; whose profit is missing from this line is not */
    const gone = T.noProfit.length && T.paid ? 'Profit without ' + A.some(T.noProfit) : '';
    return h('div', { class: 'br sum', role: 'row' }, h('div', { class: 'who', role: 'cell' }, h('span', { class: 'nm' }, (T.seen === this.brands.length ? `All ${T.seen} brands` : `${T.seen} of ${this.brands.length} brands`)), gone ? h('small', null, h('span', null, gone)) : null), h('div', { class: 'ch', role: 'cell' }),
      ...[['mer', 'MER', T.mer == null ? '' : rat(T.mer)], ['sp', 'Ad spend', T.spend == null ? '' : usd(T.spend)], ['pf', 'Profit after ads', T.profit == null ? '' : usd(T.profit)]].map(([c, l, t]) => h('div', { class: 'c ' + c, role: 'cell' }, t ? h('span', { class: 'lb' }, l) : null, h('b', { class: 'l7-colv' }, t))), h('div', { class: 'go', role: 'cell' }));
  }
}
const lower = s => s.charAt(0).toLowerCase() + s.slice(1);
