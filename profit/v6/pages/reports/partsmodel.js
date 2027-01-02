/* What we learned, the plan, what we need, what we said last week (2026-12-21): the pure half, no DOM and no reads.
   partsView copies NAMED FIELDS ONLY out of the report's report_parts, so nothing else on it can reach a page. The worker
   writes that object only when a person approves (account-health reportparts.js clientParts). Used by the client link
   (public.js), the Reports page (report7.js) and the approval screen's preview (pages/weekly-reports). */

import { numText } from '../../kit/number.js';

const DASHES = new RegExp('\\s*[' + String.fromCharCode(0x2013, 0x2014) + ']\\s*', 'g');
const clean = (t, n = 400) => String(t == null ? '' : t).replace(DASHES, ', ').trim().slice(0, n);
const ok = v => v != null && v !== '' && isFinite(+v);
const list = v => (Array.isArray(v) ? v : []);
const ATTR = 'lastPlatformClick';
export const SAID = { done: { tone: 'good', text: 'Done' }, not_done: { tone: 'bad', text: 'Not done' }, changed: { tone: null, text: 'Changed' } };

/** One of the week's ads as a client may see it: the picture, the ad's own words and its numbers. Never its name (an
 *  internal code), its campaign or its ad set. a = a row of the frozen data.ads.top. */
export function adView(a, data) {
  if (!a || !ok(a.spend)) return null;
  const cur = (data && data.account && data.account.currency) || 'USD', money = v => numText(v, 'money', { cur });
  const by = data && data.attr && data.attr.ads && data.attr.ads[ATTR] ? data.attr.ads[ATTR] : null;
  const t = by ? by[a.ad_id] || { revenue: 0, orders: 0 } : null;
  const body = clean(a.body, 900), words = clean(a.headline, 120) || clean(body.split('\n')[0], 120);
  const nums = [
    { label: 'Spend', value: money(a.spend), src: 'meta' },
    t && { label: 'Sales', value: money(t.revenue || 0), src: 'tw' },
    t && { label: 'ROAS', value: +a.spend > 0 ? numText((+t.revenue || 0) / +a.spend, 'ratio') : 'No spend', src: 'tw' },
    t && { label: 'CPA', value: +t.orders > 0 ? money(+a.spend / +t.orders) : 'No sales', src: 'tw' },
    t && { label: 'Orders', value: numText(+t.orders || 0, 'count'), src: 'tw' },
    ok(a.share) && { label: 'Share of spend', value: Math.round(+a.share * 100) + '%', src: 'meta' },
    ok(a.ctr) && { label: 'CTR', value: (+a.ctr * 100).toFixed(2) + '%', src: 'meta' },
    ok(a.frequency) && { label: 'Frequency', value: (+a.frequency).toFixed(2), src: 'meta' },
  ].filter(Boolean);
  return { title: words || (a.video ? 'Video ad' : 'Image ad'), body, video: !!a.video, nums,
    thumb: typeof a.thumb === 'string' && /^(https:|data:image\/)/.test(a.thumb) ? a.thumb : null };
}

const line = x => { const title = clean(typeof x === 'string' ? x : x && x.title, 160), text = clean(x && x.text, 400); return title ? { title, text } : null; };

/** report_parts + the frozen data -> { learned, plan, need, last } or null when the report has none (every report made
 *  before this, which then draws exactly as it did). */
export function partsView(p, data) {
  if (!p || typeof p !== 'object') return null;
  const top = list(data && data.ads && data.ads.top);
  const out = {
    learned: list(p.learned).slice(0, 3).map(x => { const l = line(x); if (!l) return null;
      const value = clean(x.metric && x.metric.value, 16), label = clean(x.metric && x.metric.label, 90);
      return { ...l, doing: clean(x.doing, 300), metric: value && label ? { value, label } : null, ad: x.ad_id ? adView(top.find(a => a && String(a.ad_id) === String(x.ad_id)), data) : null }; }).filter(Boolean),
    plan: list(p.plan).slice(0, 6).map(line).filter(Boolean),
    need: list(p.need).slice(0, 5).map(line).filter(Boolean),
    last: list(p.last).slice(0, 6).map(x => { const t = line(x); return t && SAID[x.status] ? { title: t.title, status: x.status, note: clean(x.note, 240) } : null; }).filter(Boolean),
  };
  return out.learned.length || out.plan.length || out.need.length || out.last.length ? out : null;
}
/** The best-selling ads of the week with their numbers, for the client link's wall. */
export const topAds = (data, n = 8) => {
  const by = (data && data.attr && data.attr.ads && data.attr.ads[ATTR]) || {};
  const rows = list(data && data.ads && data.ads.top).filter(a => a && ok(a.spend));
  return rows.sort((a, b) => ((by[b.ad_id] || {}).orders || 0) - ((by[a.ad_id] || {}).orders || 0) || b.spend - a.spend).slice(0, n).map(a => adView(a, data));
};

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
/** The weekdays a plan step names, as 0 (Monday) to 6. Only a day the words say: "since Friday", "last Monday" and
 *  "until Sunday" are not days something happens, so they do not count, and a step that names none gets none. */
export const stepDays = x => [...new Set([...`${x.title || ''}. ${x.text || ''}`.toLowerCase().matchAll(/(?:\b(last|since|until|till|from|than|next)\s+)?\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)s?\b/g)].filter(m => !m[1]).map(m => DAYS.indexOf(m[2])))].sort((a, b) => a - b);
/** The week of the plan: seven days, each with the steps (by number) that name it; null when no step names a day. */
export function planWeek(plan, start) {
  const on = plan.map(stepDays);
  if (!start || !on.some(d => d.length)) return null;
  return DAYS.map((d, i) => { const at = new Date(Date.parse(start + 'T12:00:00Z') + i * 864e5); return { day: d[0].toUpperCase() + d.slice(1, 3), date: at.getUTCDate(), steps: on.flatMap((ds, n) => (ds.includes(i) ? [n + 1] : [])) }; });
}
