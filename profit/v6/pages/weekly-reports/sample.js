/* Weekly reports, sample world only: four made up brands, one in each state. Nothing here is real and nothing is sent. */
import { sampleAds } from '../reports/sample.js';
import { addDays } from './model.js';

const { ads, ads_attr } = sampleAds();
const ADS = ads.top.map((a, i) => { const t = ads_attr[a.ad_id] || { revenue: 0, orders: 0 }; return { key: 'A' + (i + 1), ad_id: a.ad_id, name: a.name, headline: a.headline, shows: a.headline, format: a.video ? 'video' : 'image', campaign: a.campaign, spend: a.spend, share: Math.round(a.share * 100), orders: t.orders, cpa: t.orders ? a.spend / t.orders : null, roas: t.revenue / a.spend, thumb: a.thumb }; });
const CALL = 'Monday team call';
const base = { ads: ADS, campaigns: [{ key: 'C1', id: 'Winter sale', name: 'Winter sale' }], channels: [{ key: 'meta', id: 'meta', name: 'Meta' }, { key: 'google', id: 'google', name: 'Google' }], generated_at: 'sample', has_client_channel: true, points: [], questions: [] };
const nums = (sales, before, spend, mer, was) => ({ sales, sales_before: before, spend, mer, mer_before: was, currency: 'USD' });
const blank = { v: 1, learnings: [], plan: [], need: [], last: [], talked: null, calls: [], written_at: null, edited_at: null };
let WEEK = null;

function make(start) {
  return { start, end: addDays(start, 6), from_call: true, reports: [
    { ...base, act: 'brand_northlake_golf', name: 'Northlake Golf', status: 'draft', read_status: 'drafted', numbers: nums(18420, 16210, 5630, 3.27, 2.98), end: addDays(start, 6),
      text: 'Sales grew 14% and each ad dollar brought back more. The gift ad did most of the work: late buyers wanted one easy pick, and it gave them one.\n\nThe two for one deal sold, but those orders were smaller. We keep it for past buyers and go back to full price for new people.',
      parts: { ...blank, talked: true, written_at: 'x', calls: [{ id: 'm1', title: CALL, date: addDays(start, 7) }],
        learnings: [
          { id: 'l1', title: 'Late gift buyers want one easy pick.', text: 'The gift ad made 58 sales at $25.52 each, the most of any ad this week.', doing: 'Four more ads built on one clear gift, live Thursday.', metric: { value: '58', label: 'sales from this one ad' }, ad_id: '9001', about: { type: 'ad', id: '9001', name: 'Batch 14 | A' }, sure: true, quote: 'the gift one just kept going, people wanted something they did not have to think about', at: '6:42', call: CALL },
          { id: 'l2', title: 'One of the videos stopped working.', text: 'It sold early in the week and then went quiet.', doing: 'A new cut with a different first three seconds.', metric: null, ad_id: null, about: null, sure: false, quote: 'that video, the older one, it just died around Thursday', at: '8:15', call: CALL },
          { id: 'l3', title: 'Sunday was the best day to spend.', text: 'Every ad dollar brought back the most on Sunday, two weeks in a row.', doing: 'More of the week’s budget moves to the weekend.', metric: { value: '3.9x', label: 'store MER on Sunday' }, ad_id: null, about: null, sure: true, quote: null, at: null, call: null }],
        plan: [{ id: 'p1', title: 'New gift ads go live Thursday', text: 'Four new pictures, each showing one gift.', quote: 'we will have the four gift ones up by Thursday', at: '9:30', call: CALL }, { id: 'p2', title: 'More budget on the gift ad', text: 'From $210 to $280 a day while it holds.', quote: 'let us take the gift one to two eighty', at: '9:58', call: CALL }],
        need: [{ id: 'n1', title: 'The holiday shipping cutoff date', text: 'By Friday, so the ads can say it.', quote: 'we still do not have the cutoff from them', at: '11:04', call: CALL }],
        last: [{ title: 'Raise the best ad', text: '', status: 'done', note: 'It went from $140 to $210 a day.' }, { title: 'New landing page test', text: '', status: null, note: null }] } },
    { ...base, act: 'brand_harbor_tea', name: 'Harbor Tea', status: 'draft', read_status: 'points', rough: true, numbers: nums(6210, 7040, 1980, 3.14, 3.4), end: addDays(start, 6),
      text: 'Sales were down 12% on the same ad spend. Fewer people came back to buy again this week.', questions: ['Was the email late, or did it sell less?'],
      parts: { ...blank, talked: false, learnings: [{ id: 'l1', title: 'New buyers held steady.', text: 'The drop came from past buyers.', doing: 'Send past buyers the new blend first.', metric: { value: '118', label: 'new customers, 3 fewer than last week' }, ad_id: null, about: null, sure: true, quote: null, at: null, call: null }] } },
    { ...base, act: 'brand_pine_street', name: 'Pine Street Candles', status: 'draft', read_status: 'approved', approved_by: 'team@example.com', has_client_channel: false, numbers: nums(9120, 8800, 2410, 3.78, 3.6), end: addDays(start, 6), text: 'A steady week. The winter scent sold out on Friday.',
      parts: { ...blank, talked: true, edited_at: 'x', calls: [{ id: 'm1', title: CALL }], plan: [{ id: 'p1', title: 'Restock the winter scent', text: 'Back Tuesday.', quote: 'it is back in on Tuesday', at: '14:20', call: CALL }] } },
    { ...base, act: 'brand_oak_ridge', name: 'Oak Ridge Coffee', status: 'sent', read_status: 'approved', sent_at: addDays(start, 7) + 'T16:10:00Z', numbers: nums(12880, 11900, 3300, 3.9, 3.7), end: addDays(start, 6), text: 'The best week since October.',
      parts: { ...blank, talked: true, edited_at: 'x', calls: [{ id: 'm1', title: CALL }], plan: [{ id: 'p1', title: 'Keep the new roast in front', text: 'Three new ads on Wednesday.' }] } },
  ] };
}
export function sampleWeek(start) { if (!WEEK || WEEK.start !== start) WEEK = make(start); return structuredClone(WEEK); }
export async function sampleWrite(name, b) {
  const r = WEEK && WEEK.reports.find(x => x.act === b.act);
  if (r && b.text) r.text = b.text;
  if (r && b.parts) r.parts = { ...r.parts, ...b.parts, edited_at: 'x', ...Object.fromEntries(['learnings', 'plan', 'need'].map(k => [k, b.parts[k].map(x => ({ ...((r.parts[k] || []).find(y => y.id === x.id) || {}), ...x }))])) };
  if (r && name === 'read.approve') { r.read_status = 'approved'; if (b.send) { r.status = 'sent'; r.sent_at = new Date().toISOString(); } }
  if (r && name === 'read.parts' && r.read_status === 'approved') r.read_status = 'drafted';
  if (r && name === 'report.send') { r.status = 'sent'; r.sent_at = new Date().toISOString(); }
  return { ok: true, sample: true, sent: b.send ? { ok: true, channel: '#client' } : undefined };
}
