/* Prospects: the pure parts (no DOM; tests/prospects-v7.mjs). Words for a prospect's stage, the list order, the
   report's sentences and the inputs the team types (store address, margin). The numbers come from profit
   worker prospects.js (GET /api/prospects, GET /api/prospects/report). Team only. */

export const STAGE = {
  link: { tone: 'quiet', text: 'Waiting on install' },
  reading: { tone: 'warn', text: 'Reading orders' },
  ready: { tone: 'good', text: 'Report ready' },
  removed: { tone: 'bad', text: 'Uninstalled' },
  client: { tone: 'quiet', text: 'Client now' },
};
const RANK = { ready: 0, reading: 1, link: 2, removed: 3, client: 4 };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const ok = v => v != null && v !== '' && Number.isFinite(+v);
/** $96.80, $1,204, or a dash */
export function money(v, { cents = true } = {}) {
  if (!ok(v)) return 'Not yet';
  const n = +v, whole = Math.abs(n) >= 1000 || !cents;
  return (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 });
}
export const pct = v => (ok(v) ? Math.round(+v) + '%' : 'Not yet');
export const count = v => (ok(v) ? Math.round(+v).toLocaleString('en-US') : '0');
/** 'Dec 21' (with the year when it is not this year's) */
export function day(iso, today = '') {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
  if (!m) return '';
  return MONTHS[+m[2] - 1] + ' ' + +m[3] + (today && today.slice(0, 4) !== m[1] ? ', ' + m[1] : '');
}
export const monthYear = iso => { const m = /^(\d{4})-(\d{2})/.exec(String(iso || '')); return m ? MONTHS[+m[2] - 1] + ' ' + m[1] : ''; };

/** What the team typed as a store: a handle, a myshopify address or an admin link -> handle.myshopify.com, else ''. */
export function shopOf(text) {
  let s = String(text || '').trim().toLowerCase();
  const adm = /admin\.shopify\.com\/store\/([a-z0-9][a-z0-9-]*)/.exec(s);
  if (adm) return adm[1] + '.myshopify.com';
  s = s.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  if (/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(s)) return s;
  if (/^[a-z0-9][a-z0-9-]*$/.test(s)) return s + '.myshopify.com';
  return '';
}
/** A margin as typed (36, 36%, 0.36) -> 0.36, '' -> null, anything outside 1 to 95% -> NaN */
export function marginOf(text) {
  const t = String(text == null ? '' : text).replace(/[%\s]/g, '');
  if (!t) return null;
  const n = Number(t);
  if (!Number.isFinite(n)) return NaN;
  const m = n >= 1 ? n / 100 : n;
  return m >= 0.01 && m <= 0.95 ? Math.round(m * 1000) / 1000 : NaN;
}
export const marginText = m => (ok(m) ? Math.round(+m * 1000) / 10 + '%' : '');

/** One row's second line: the store, then when the link was made or the store installed */
export function rowSub(p, today) {
  const when = p.installed_at ? 'installed ' + day(p.installed_at, today) : 'link made ' + day(p.created_at, today);
  return p.shop + ', ' + when;
}
/** Reading progress as words ("Reading orders, 62%" when Shopify gave the total) */
export function stageText(p) {
  const st = STAGE[p.stage] || STAGE.link;
  if (p.stage === 'reading' && p.read) {
    if (p.read.error) return 'Reading stopped';
    if (ok(p.read.total) && p.read.total > 0) return 'Reading orders, ' + Math.min(99, Math.round((p.read.rows / p.read.total) * 100)) + '%';
  }
  return st.text;
}
export const stageTone = p => (p.stage === 'reading' && p.read && p.read.error ? 'bad' : (STAGE[p.stage] || STAGE.link).tone);

/** The list: ready first, then reading, waiting, uninstalled, clients; newest first inside each */
export function listModel(prospects = []) {
  const rows = (prospects || []).filter(p => p && p.status !== 'dropped').slice()
    .sort((a, b) => (RANK[a.stage] ?? 9) - (RANK[b.stage] ?? 9) || String(b.created_at).localeCompare(String(a.created_at)));
  const n = s => rows.filter(r => r.stage === s).length;
  return { rows, ready: n('ready'), reading: n('reading'), waiting: n('link'), clients: n('client') };
}
const many = (n, one, more) => n + ' ' + (n === 1 ? one : more);
export function listAnswer(m) {
  if (!m.rows.length) return 'No prospects yet. Add one below and send them the install link after the call.';
  const bits = [m.ready ? many(m.ready, 'report is', 'reports are') + ' ready to send' : null,
    m.reading ? many(m.reading, 'store is', 'stores are') + ' being read' : null,
    m.waiting ? many(m.waiting, 'prospect has', 'prospects have') + ' the link, not installed yet' : null].filter(Boolean);
  const s = bits.length ? bits.join(', ') + '.' : 'Every prospect is a client now.';
  return s.charAt(0).toUpperCase() + s.slice(1) + (m.waiting && !m.ready && !m.reading ? ' Once a store installs, its order history loads and the report is ready within a few hours.' : '');
}

/** Where most second orders land: the busiest gap bucket as words ('8 to 30 days') */
export function busiestGap(buckets = []) {
  const b = (buckets || []).filter(x => x && x.customers > 0).sort((a, c) => c.customers - a.customers)[0];
  if (!b) return null;
  return b.to == null ? 'after a year' : b.from + ' to ' + b.to + ' days';
}
export const gapLabel = b => (b.to == null ? 'Over 365' : b.from + ' to ' + b.to);
/** the bar's own label, short enough for seven bars in half a card (the tooltip carries the range) */
export const gapShort = b => (b.to == null ? 'Later' : b.from + '-' + b.to);

/** The one line under the name: worth, coming back, subscriptions */
export function reportAnswer(r) {
  if (!r || !r.have) return (r && r.reason) || 'No paying orders yet.';
  const worth = ok(r.ltv_365) ? 'A new customer is worth ' + money(r.ltv_365) + ' in their first year.'
    : ok(r.ltv_90) ? 'A new customer is worth ' + money(r.ltv_90) + ' in their first 90 days (no customer is a year in yet).'
      : 'A new customer spends ' + money(r.first_aov) + ' on their first order.';
  const back = ok(r.repeat_rate_365) ? r.repeat_rate_365 : r.repeat_rate_ever;
  const soon = ok(r.days_to_second) ? (r.days_to_second <= 35 ? ', most within a month' : ', half within ' + Math.round(r.days_to_second) + ' days') : '';
  const comeBack = ok(back) ? ' ' + pct(back) + ' come back for a second order' + soon : '';
  const subs = r.subscription && ok(r.subscription.share) ? (comeBack ? ', and' : ' ') + ' subscribers carry ' + pct(r.subscription.share) + ' of orders.' : comeBack ? '.' : '';
  return worth + comeBack + subs;
}
/** The small print under the big number: who was counted and why some were not */
export function historyLine(r) {
  if (!r || !r.have) return '';
  const h = r.history || {};
  const base = count(r.counted_customers) + ' customers since ' + monthYear(h.reliable_from || h.from) + ', from ' + count(r.orders) + ' paying orders.';
  if (h.everyone_counted) return base + ' The store is new, so every customer counts.';
  if (!h.all_orders) return base + ' Shopify gave us 60 days of history before that, so customers from those days are left out: they may have bought before.';
  return base;
}
/** Break-even, in a sentence (null with no margin) */
export function breakEvenLine(r, { said } = {}) {
  if (!r || !r.have || !ok(r.margin)) return null;
  const be = r.break_even || {};
  const year = ok(be.d365) ? be.d365 : be.d90;
  if (!ok(year)) return null;
  const when = ok(be.d365) ? 'in a year' : 'in 90 days';
  return 'At a ' + marginText(r.margin) + ' margin' + (said ? ' (' + said + ')' : '') + ', a new customer pays back ' + money(year) + ' ' + when + '. Spend under that to win a customer and the first year is profit.';
}

/** New client in the old app, with the name and store filled in */
export function newClientHref(p, base = '../v5/#/agency/all/a-clients/new') {
  const q = new URLSearchParams();
  if (p && p.name) q.set('name', p.name);
  if (p && p.shop) q.set('website', p.shop);
  return base + '?' + q.toString();
}

/* Our read: typed by us, never written by the app; at most 8 lines (the worker keeps the same rule) */
export const READ_MAX = 1200;
export const readLines = t => String(t || '').split('\n').map(l => l.trim()).filter(Boolean);
