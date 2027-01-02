/* Buying check-in: the sample world (?sample=1). The same shapes as GET /api/buying-checkin (the brand tiles),
   ?act=&slot= (store, goal, account), and the parts camp, launch, channels, changes, score and now
   (docs/handoffs/buying-page-contract.md). All three brands, every name and every number are made up: this file is
   public, so nothing from a real brand goes in it. Brand 1 is the full morning (a raise, a fix, a reset, a campaign
   that could not be read). sampleWrite answers every write in memory: nothing is sent anywhere. */
import { APP_NAME } from '../../config.js';
import { localDate } from '../../window.js';
import { addDays } from '../../kit/calendar.js';
import { dayShort } from '../../kit/v7.js';
import * as M from './model.js';

const TODAY = '2026-12-11';
const IN_APP = APP_NAME;
const DAYS6 = ['2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10'];
const lastDays = (k, end = '2026-12-10') => { const out = [], t = Date.parse(end + 'T12:00:00Z'); for (let i = k - 1; i >= 0; i--) out.push(new Date(t - i * 864e5).toISOString().slice(0, 10)); return out; };
const W = (spend, sales, cpa, thin = false) => ({ spend, sales, cpa, thin });
const pill = (tone, text) => ({ tone, text });
const set = (id, name, budget, y, d3, d7, p, changed = null) => ({ id, name, budget, y, d3, d7, pill: p, changed });

/* ---------- Harbor Lane Candles (brand 1): the full morning ---------- */
const HARBOR = {
  act: 'brand_harbor_lane', name: 'Harbor Lane Candles', slug: 'harbor-lane', meta_act: 'act_1001',
  store: { day: '2026-12-10', label: 'MER with Amazon', channels: ['Online store', 'Amazon'], floor: 2.5, basis: 'channels', says: 'Counts the online store and Amazon',
    y: { mer: 3.45, spend: 1480, revenue: 5106, orders: 68, new_customers: 41, cac: 36 }, d3: { mer: 3.2, spend: 4290, revenue: 13728, orders: 183, new_customers: 113, cac: 38 }, d7: { mer: 3.04, spend: 9870, revenue: 30005, orders: 400, new_customers: 247, cac: 40 }, online: { y: { mer: 2.78 }, d3: { mer: 2.46, spend: 4290, revenue: 10553, orders: 141, new_customers: 113, cac: 38 }, d7: { mer: 2.38, spend: 9870, revenue: 23491, orders: 311, new_customers: 247, cac: 40 } } },
  goal: { measure: 'roas', goal: 2.5, says: 'Goal ROAS 2.50x on Meta, about $30 a sale', cpa_line: 30 },
  campaigns: [
    { id: 'cmp_hl_hol', name: 'Holiday 2026', type: 'ABO', meta: 'ABO, 3 ad sets, 6 days old', age_days: 6, is_new: true, budget: 1000,
      y: W(905, 38, 24), d3: W(2250, 75, 30), d7: W(4140, 122, 34), pill: pill('good', 'Raise 20%'), need: true,
      changed: { who: 'Sam', via: IN_APP, at: '2026-12-10T19:07:00Z', hours_ago: 18, text: 'Video $500 to $600, Stills $250 to $300', since: { text: 'Changed today: no full day to read yet.', thin: true } }, changes_2d: 2,
      sets: [set('as_hl_vid', 'Holiday | Video', 600, W(543, 23, 24), W(1350, 45, 30), W(2490, 74, 34), pill('good', 'Raise')),
        set('as_hl_sti', 'Holiday | Stills', 300, W(276, 11, 25), W(690, 23, 30), W(1300, 38, 34), pill('good', 'Raise')),
        set('as_hl_cut', 'Holiday | Cutoff Dec 16', 100, W(86, 4, 22, true), W(210, 7, 30, true), W(350, 10, 35, true), pill('good', 'Raise'))],
      call: { id: 'call:cmp_hl_hol', kind: 'raise', campaign: { id: 'cmp_hl_hol', name: 'Holiday 2026', type: 'ABO' },
        line: 'Raise 3 ad sets 20%: $1,000 to $1,200', why: 'CPA $24 yesterday and $30 over 3 days, at the $30 goal. It took a 20% raise yesterday and got better.',
        risk: 'One ad, V12 morning pour, takes over 80% of the Video spend. If it tires, the set falls with it.',
        writes: [
          { kind: 'budget', level: 'adset', object: 'as_hl_vid', name: 'Holiday | Video', from: 600, to: 720, big: false, spent_today: 92, note: 'CPA $24 yesterday, $30 over 3 days', suggest: false },
          { kind: 'budget', level: 'adset', object: 'as_hl_sti', name: 'Holiday | Stills', from: 300, to: 360, big: false, spent_today: 48, note: 'CPA $25 yesterday, $30 over 3 days', suggest: false },
          { kind: 'budget', level: 'adset', object: 'as_hl_cut', name: 'Holiday | Cutoff Dec 16', from: 100, to: 120, big: false, spent_today: 15, note: 'Thin: 7 sales in 3 days. Ends Dec 16', suggest: false }],
        yes: true, yes_label: 'Yes, all 3', your_call: false, basis: 'd3', mer: { y: 2.78, floor: 2.5 }, reads: [], cards: [], link: null, held: null, wait: null, nodata: false, thin: false } },
    { id: 'cmp_hl_ced', name: 'Cedar Collection | Drop', type: 'CBO', meta: 'CBO, 1 ad set, new drop', age_days: 9, is_new: true, budget: 80,
      y: W(78, 1, 78, true), d3: W(246, 2, 123, true), d7: W(574, 8, 72), pill: pill('look', 'Change the ads'), need: true,
      changed: { who: 'Priya', via: 'Ads Manager', at: '2026-12-10T22:10:00Z', hours_ago: 15, text: '$60 to $80' }, changes_2d: 3,
      sets: [set('as_hl_ced', 'Cedar | Broad US', null, W(78, 1, 78, true), W(246, 2, 123, true), W(574, 8, 72), pill('look', 'New ads'))],
      call: { id: 'call:cmp_hl_ced', kind: 'fix', campaign: { id: 'cmp_hl_ced', name: 'Cedar Collection | Drop', type: 'CBO' },
        line: 'Keep $80. Change the ads: 2 new batches being made.', why: 'The ads need fixing, not the money: 2 new batches are on the way. CPA $123 over 3 days against the $30 goal is the ads, not the money.',
        risk: null, writes: [], yes: false, yes_label: null, your_call: false, basis: 'd3', mer: null, reads: [], cards: [312, 313],
        link: { text: 'Open the 2 briefs', cards: [{ id: 'card_312', n: 312, name: 'Cedar stills' }, { id: 'card_313', n: 313, name: 'Cedar creator videos' }] }, held: null, wait: null, nodata: false, thin: true } },
    { id: 'cmp_hl_cre', name: 'Creators', type: 'ABO', meta: 'ABO, 6 ad sets', age_days: 40, is_new: false, budget: 100,
      y: W(96, 4, 24), d3: W(282, 6, 47), d7: W(640, 11, 58), pill: pill('look', 'Reset to floors'), need: true, changed: null, changes_2d: 0,
      sets: [set('as_hl_mara', 'Mara', 40, W(41, 0, null), W(124, 1, 124, true), W(282, 4, 71)), set('as_hl_theo', 'Theo', 12, W(13, 3, 4), W(37, 3, 12, true), W(84, 3, 28)),
        set('as_hl_lena', 'Lena', 10, W(11, 1, 11, true), W(32, 1, 32, true), W(72, 3, 24)), set('as_hl_pool', 'Pool', 15, W(16, 0, null), W(46, 1, 46, true), W(104, 1, 104, true)),
        set('as_hl_owen', 'Owen', 10, W(15, 0, null), W(43, 0, null), W(98, 0, null)), set('as_hl_iris', 'Iris', 13, W(0, 0, null), W(0, 0, null), W(0, 0, null))].map(s => ({ ...s, pill: pill('quiet', 'Reset') })),
      call: { id: 'call:cmp_hl_cre', kind: 'restructure', campaign: { id: 'cmp_hl_cre', name: 'Creators', type: 'ABO' },
        line: 'Reset 6 small ad sets: $100 to $125 a day', why: 'Each creator set needs $25 a day and the shared pool $50 to sell enough to judge. Sets under the floor never get enough to read.',
        risk: null,
        writes: [
          { kind: 'budget', level: 'adset', object: 'as_hl_pool', name: 'Pool', from: 15, to: 50, big: true, spent_today: 4, note: 'Takes the ads from Owen and Iris', suggest: false },
          { kind: 'budget', level: 'adset', object: 'as_hl_lena', name: 'Lena', from: 10, to: 25, big: true, spent_today: 3, note: 'CPA $24, 7 days', suggest: false },
          { kind: 'budget', level: 'adset', object: 'as_hl_theo', name: 'Theo', from: 12, to: 25, big: true, spent_today: 2, note: 'CPA $28, 7 days', suggest: false },
          { kind: 'budget', level: 'adset', object: 'as_hl_mara', name: 'Mara', from: 40, to: 25, big: false, spent_today: 11, note: 'CPA $71, 7 days. This one is a cut', suggest: false },
          { kind: 'pause', level: 'adset', object: 'as_hl_owen', name: 'Owen', from: 10, to: null, big: false, spent_today: 3, note: 'No sales on $98 in 7 days. Its ads move to the pool', suggest: false },
          { kind: 'pause', level: 'adset', object: 'as_hl_iris', name: 'Iris', from: 13, to: null, big: false, spent_today: 0, note: '0 sales in 14 days. Its ads move to the pool', suggest: false }],
        yes: true, yes_label: 'Yes, all 6', your_call: false, basis: 'd7', mer: null, reads: [], cards: [], link: null, held: null, wait: null, nodata: false, thin: false } },
    { id: 'cmp_hl_cbo2', name: 'Evergreen | CBO 2', type: 'CBO', meta: 'CBO, 4 ad sets', age_days: 120, is_new: false, budget: 100,
      y: W(null, null, null), d3: W(null, null, null), d7: W(null, null, null), pill: pill('bad', 'No data'), need: false,
      changed: { who: 'Sam', via: IN_APP, at: '2026-12-09T06:00:00Z', hours_ago: 55, text: '$125 to $100', since: { text: 'Since Dec 9: $198 spent, 6 sales, CPA $33.', thin: false } }, changes_2d: 1, pace_read: { text: 'Spent $64 of its $100 budget yesterday.' },
      sets: [], call: { id: 'call:cmp_hl_cbo2', kind: 'none', writes: [], nodata: true }, none: 'No data. This campaign could not be read today, so there is no call. Check it in Ads Manager.' },
  ],
};

/* ---------- Summit Sticks (brand 2): No data, a cut, a suggestion ---------- */
const SUMMIT = {
  act: 'brand_summit_sticks', name: 'Summit Sticks', slug: 'summit-sticks', meta_act: 'act_1002',
  store: { day: '2026-12-10', label: 'MER with Amazon', channels: ['Online store', 'Amazon'], floor: 2.5, basis: 'channels', says: 'Counts the online store and Amazon',
    y: { mer: 2.31, spend: 1840, revenue: 4250, orders: 141, new_customers: 102, cac: 18 }, d3: { mer: 2.44, spend: 5390, revenue: 13152, orders: 428, new_customers: 302, cac: 18 }, d7: { mer: 2.6, spend: 12600, revenue: 32760, orders: 1071, new_customers: 741, cac: 17 },
    online: { y: { mer: 1.98 }, d3: { mer: 2.1, spend: 5390, revenue: 11319, orders: 368, new_customers: 302, cac: 18 }, d7: { mer: 2.2, spend: 12600, revenue: 27720, orders: 906, new_customers: 741, cac: 17 } } },
  goal: { measure: 'cpa', goal: 25, says: 'CPA goal $25', cpa_line: 25 },
  campaigns: [
    { id: 'cmp_ss_broad', name: 'Broad | Stills', type: 'CBO', meta: 'CBO, 2 ad sets', age_days: 60, is_new: false, budget: 600,
      y: W(null, null, null), d3: W(null, null, null), d7: W(null, null, null), pill: pill('bad', 'No data'), need: false, changed: null, changes_2d: 0, sets: [],
      call: { id: 'call:cmp_ss_broad', kind: 'none', writes: [], nodata: true }, none: 'No data. This campaign could not be read today, so there is no call. Check it in Ads Manager.' },
    { id: 'cmp_ss_test', name: 'Testing | ABO', type: 'ABO', meta: 'ABO, 3 ad sets', age_days: 30, is_new: false, budget: 180,
      y: W(171, 2, 86), d3: W(520, 9, 58), d7: W(1210, 25, 48), pill: pill('bad', 'Cut'), need: true,
      changed: { who: 'Sam', via: 'Ads Manager', at: '2026-12-09T19:00:00Z', hours_ago: 42, text: 'Test 409 $40 to $60' }, changes_2d: 3,
      sets: [set('as_ss_412', 'Test 412 | Wedge stills', 60, W(58, 0, null), W(176, 2, 88, true), W(410, 4, 103), pill('bad', 'Cut')),
        set('as_ss_409', 'Test 409 | Putter video', 60, W(62, 0, null), W(190, 1, 190, true), W(380, 3, 127), pill('look', 'Off?')),
        set('as_ss_415', 'Test 415 | Reviews', 60, W(51, 2, 26), W(154, 6, 26), W(420, 18, 23), pill('good', 'Fine'))],
      call: { id: 'call:cmp_ss_test', kind: 'cut', campaign: { id: 'cmp_ss_test', name: 'Testing | ABO', type: 'ABO' },
        line: 'Cut Test 412 33%: $60 to $40', why: 'Test 412: $410 for 4 sales in 7 days, $103 a sale against the $25 goal. First click weak too: 1 opener in 7 days.',
        risk: 'Test 409 is close to its line. It is a suggestion only, not in Yes, all.',
        writes: [
          { kind: 'budget', level: 'adset', object: 'as_ss_412', name: 'Test 412 | Wedge stills', from: 60, to: 40, big: false, spent_today: 18, note: 'CPA $103, 7 days', suggest: false },
          { kind: 'pause', level: 'adset', object: 'as_ss_409', name: 'Test 409 | Putter video', from: 60, to: null, big: false, spent_today: 20, note: 'CPA $127, 7 days. A suggestion: first click is mixed', suggest: true }],
        yes: true, yes_label: 'Yes', your_call: false, basis: 'd7', mer: null, reads: [], cards: [], link: null, held: null, wait: null, nodata: false, thin: false } },
    { id: 'cmp_ss_np', name: 'New people | Broad', type: 'CBO', meta: 'CBO, 1 ad set, New people', age_days: 90, is_new: false, budget: 900,
      y: W(880, 34, 26), d3: W(2610, 98, 27), d7: W(6100, 230, 27), pill: pill('quiet', 'Nothing to do'), need: false, changed: null, changes_2d: 0, sets: [],
      call: { id: 'call:cmp_ss_np', kind: 'none', writes: [] }, none: 'Nothing to do. CPA $27 over 7 days, a hair over the $25 goal. A New people budget is never cut.' },
  ],
};

/* ---------- Copper Kettle Pets (brand 3): 12 campaigns, almost all fine ---------- */
const CK_NAMES = ['Evergreen | Treats', 'Evergreen | Chews', 'Holiday | Gift box', 'Retargeting | 30d', 'Video | UGC', 'Stills | Reviews', 'Creators | Pool',
  'Bundle | 3 for 2', 'Puppy line', 'Senior line', 'Catalog | All', 'Search like | Broad'];
const KETTLE = {
  act: 'brand_copper_kettle_pets', name: 'Copper Kettle Pets', slug: 'copper-kettle-pets', meta_act: 'act_1003',
  store: { day: '2026-12-10', label: 'Store MER', channels: ['Online store'], floor: 2.0, basis: 'online', says: 'Counts the online store only', other: { label: 'Every channel', y: 6.12, d3: 5.88, d7: 5.71 },
    y: { mer: 2.72, spend: 3120, revenue: 8490, orders: 205, new_customers: 120, cac: 26 }, d3: { mer: 2.65, spend: 9280, revenue: 24592, orders: 594, new_customers: 351, cac: 26 }, d7: { mer: 2.58, spend: 21650, revenue: 55857, orders: 1349, new_customers: 812, cac: 27 }, online: null },
  goal: { measure: 'cpa', goal: 30, says: 'CPA goal $30', cpa_line: 30 },
  campaigns: CK_NAMES.map((name, i) => {
    const budget = [400, 320, 300, 150, 280, 220, 50, 260, 180, 160, 500, 300][i];
    const spend = Math.round(budget * 0.95), cpa = [24, 27, 22, 19, 29, 31, 28, 26, 33, 30, 27, 25][i], sales = Math.round(spend / cpa);
    const base = { id: 'cmp_ck_' + i, name, type: i % 3 ? 'CBO' : 'ABO', meta: (i % 3 ? 'CBO' : 'ABO') + ', ' + (i % 3 ? (1 + (i % 3)) + ' ad sets' : '1 ad set'), age_days: 30 + i * 5, is_new: false, budget,
      y: W(spend, sales, cpa, sales < 3), d3: W(spend * 3, sales * 3, cpa), d7: W(spend * 7, sales * 7, cpa), changed: null, changes_2d: 0, sets: [] };
    if (i === 2) return { ...base, need: true, pill: pill('good', 'Raise 20%'), sets: [set('as_ck_gift', 'Gift box | Broad', 300, base.y, base.d3, base.d7, pill('good', 'Raise'))],
      call: { id: 'call:cmp_ck_2', kind: 'raise', campaign: { id: base.id, name, type: 'ABO' }, line: 'Raise Gift box | Broad 20%: $300 to $360',
        why: 'CPA $22 over 3 and 7 days, under the $30 goal, store MER over the floor.', risk: null,
        writes: [{ kind: 'budget', level: 'adset', object: 'as_ck_gift', name: 'Gift box | Broad', from: 300, to: 360, big: false, spent_today: 90, note: 'CPA $22, 3 days', suggest: false }],
        yes: true, yes_label: 'Yes', your_call: false, basis: 'd3', mer: null, reads: [], cards: [], link: null, held: null, wait: null, nodata: false, thin: false } };
    return { ...base, need: false, pill: pill('quiet', 'Nothing to do'), call: { id: 'call:' + base.id, kind: 'none', writes: [] }, none: `Nothing to do. CPA $${cpa} over 7 days against the $30 goal.` };
  }),
};

const WORLD = [HARBOR, SUMMIT, KETTLE];
const byAct = act => WORLD.find(b => b.act === act) || HARBOR;
const FIRST = HARBOR.act, K1 = HARBOR.store.y.spend;
const BUDGET = {};
for (const b of WORLD) for (const c of b.campaigns) { for (const s of c.sets || []) if (s.budget != null) BUDGET[s.id] = s.budget; for (const w of (c.call && c.call.writes) || []) if (w.kind === 'budget') BUDGET[w.object] = w.from; }
const DEC = {}, RULE = {}, LAUNCH = {}, BRIEF = {};
let N = 0;

export function _resetSample() {
  for (const k of Object.keys(DEC)) delete DEC[k];
  for (const k of Object.keys(RULE)) delete RULE[k];
  for (const k of Object.keys(LAUNCH)) delete LAUNCH[k];
  for (const k of Object.keys(BRIEF)) delete BRIEF[k];
  for (const b of WORLD) for (const c of b.campaigns) for (const w of (c.call && c.call.writes) || []) if (w.kind === 'budget') BUDGET[w.object] = w.from;
}
export const SAMPLE_ACTS = WORLD.map(b => b.act);

/* ---------- reads ---------- */
export function sampleChips() {
  return { asOf: TODAY + 'T13:05:00Z', today: TODAY, slot: TODAY + ':am', window: { from: '2026-12-10', to: '2026-12-10' },
    brands: WORLD.map(b => ({ act_id: b.act, name: b.name, slug: b.slug, mer: b.store.d7 ? b.store.d7.mer : b.store.y.mer, store: { y: b.store.y.mer, d3: b.store.d3 && b.store.d3.mer, d7: b.store.d7 && b.store.d7.mer, label: b.store.label }, floor: b.store.floor, mer_label: b.store.label,
      need: b.campaigns.filter(c => c.need).length, nodata: b.campaigns.filter(c => c.call && c.call.nodata).length, goal_cpa: b.goal.cpa_line })) };
}
export function sampleCalls(act, slot) {
  const b = byAct(act);
  const campaigns = b.campaigns.map(c => ({ ...c, meta_act: b.meta_act }));
  const need = campaigns.filter(c => c.need).length;
  const adds = campaigns.reduce((t, c) => t + ((c.call && c.call.writes) || []).filter(w => !w.suggest).reduce((s, w) => s + (w.kind === 'pause' ? -(w.from || 0) : (w.to || 0) - (w.from || 0)), 0), 0);
  const lines = { brand_harbor_lane: 'Raise Holiday, fix the Cedar ads, reset creator budgets.', brand_summit_sticks: 'Cut one test. One campaign could not be read.', brand_copper_kettle_pets: 'Raise the gift box. Everything else holds.' };
  return { act_id: b.act, name: b.name, slot: slot || TODAY + ':am', today: TODAY, store: b.store, goal: b.goal,
    account: { need, total: campaigns.length, line: lines[b.act] || '', adds: Math.round(adds), campaigns },
    decisions: { ...(DEC[b.act] || {}) }, rules: { ...RULE } };
}

const HOL_STEPS = [
  ['spend', 'Spend a day', 'money', 905, 750, 690, 'Raised twice', 'quiet', [520, 760, 610, 705, 640, 905]],
  ['cpm', 'CPM', 'money2', 29.3, 27.9, 28.85, 'Flat', 'quiet', [38.4, 26.1, 24.9, 27.6, 26.8, 29.3]],
  ['freq', 'Frequency', 'num2', 1.16, 1.14, 1.13, 'Flat', 'quiet', [1.09, 1.12, 1.15, 1.14, 1.12, 1.16]],
  ['ctr', 'CTR (link)', 'pct2', 0.0149, 0.0151, 0.0147, 'Flat', 'quiet', [0.0142, 0.0151, 0.0133, 0.0158, 0.0147, 0.0149]],
  ['atc', 'ATC rate', 'pct', 0.21, 0.18, 0.18, 'Holding', 'quiet', [0.17, 0.19, 0.18, 0.16, 0.17, 0.21]],
  ['co', 'Checkout rate', 'pct', 0.63, 0.59, 0.52, 'Climbing', 'good', [0.41, 0.46, 0.5, 0.55, 0.59, 0.63]],
  ['cvr', 'CVR', 'pct', 0.062, 0.046, 0.04, 'Best day yet', 'good', [0.012, 0.039, 0.05, 0.031, 0.044, 0.062]],
  ['cpa', 'CPA', 'money', 24, 30, 34, 'Under goal', 'good', [130, 36, 28, 41, 32, 24]],
];
/* the Meta pixel funnel on each sample ad: link clicks, ATC and checkouts that fit its spend and sales */
function withFunnel(camp) {
  const add = a => { const clicks = Math.round((a.spend || 0) / 1.15), atc = Math.round((a.sales || 0) * 3.4 + clicks * 0.015), co = Math.max(a.sales || 0, Math.round(atc * 0.46));
    return { ...a, impressions: clicks * 90, clicks, atc, checkouts: co, cvr: clicks ? Math.round((a.sales || 0) / clicks * 1e5) / 1e5 : null }; };
  if (camp && camp.ads) { camp.ads.top = (camp.ads.top || []).map(add); camp.ads.all = (camp.ads.all || []).map(add); }
  return camp;
}
function holidayCamp() {
  const days = DAYS6.map((date, i) => { const o = { date }; for (const s of HOL_STEPS) o[{ atc: 'atc_rate', co: 'co_rate' }[s[0]] || s[0]] = s[8][i]; o.sales = Math.round(o.spend / o.cpa); o.revenue = Math.round(o.sales * 75); return o; });
  return { id: 'cmp_hl_hol', name: 'Holiday 2026', type: 'ABO', first_day: DAYS6[0], age_days: 6, goal_cpa: 30, scope: 'Whole campaign', days,
    marks: [{ date: '2026-12-09', who: 'Priya', via: 'Ads Manager', text: 'Video $400 to $500, Stills $200 to $250. Cutoff set added at $100' },
      { date: '2026-12-10', who: 'Sam', via: IN_APP, text: 'Video $500 to $600, Stills $250 to $300' }],
    steps: HOL_STEPS.map(s => ({ key: s[0], label: s[1], unit: s[2], y: s[3], recent: s[4], all: s[5], recent_label: 'Last 3 days', all_label: 'All 6 days', status: { tone: s[7], text: s[6] }, used: s[0] === 'cpa' })),
    proof: [{ text: 'Took a 20% raise yesterday and CPA got better', value: '$32 to $24' }, { text: 'MER with Amazon, 3 days', value: '3.20x' }, { text: 'Frequency on the main video', value: '1.1' }],
    risk: 'One ad, V12 morning pour, takes over 80% of the Video spend.',
    ads: { total: 12, days: 6, line: '6 ads hold 95% of the spend or carry a flag.', rest: '6 more ads share 5% of the spend. 3 of them got under $30 in 6 days.',
      top: [
        { id: 'ad_hl_v12', name: 'V12 morning pour', adset: 'Holiday | Video', adset_id: 'as_hl_vid', flag: 'Most of the spend', spend: 2068, spend_y: 455, sales: 63, cpa: 33, first: 66, last: 63, meta: 78 },
        { id: 'ad_hl_k05', name: 'UGC | Kitchen 05', adset: 'Holiday | Video', adset_id: 'as_hl_vid', flag: 'Mostly last click', spend: 318, spend_y: 62, sales: 10, cpa: 32, first: 3, last: 10, meta: 13 },
        { id: 'ad_hl_s01', name: 'S01 cedar flatlay', adset: 'Holiday | Stills', adset_id: 'as_hl_sti', flag: 'Spend jumped yesterday', spend: 760, spend_y: 168, sales: 23, cpa: 33, first: 11, last: 23, meta: 26 },
        { id: 'ad_hl_s06', name: 'S06 gift checklist', adset: 'Holiday | Stills', adset_id: 'as_hl_sti', flag: 'Mostly last click', spend: 462, spend_y: 96, sales: 14, cpa: 33, first: 5, last: 14, meta: 15 },
        { id: 'ad_hl_k10', name: 'UGC | Kitchen 10', adset: 'Holiday | Video', adset_id: 'as_hl_vid', flag: 'No sales yet', spend: 76, spend_y: 26, sales: 0, cpa: null, first: 0, last: 0, meta: 1 },
        { id: 'ad_hl_cutred', name: 'Cutoff | Red Dec 16', adset: 'Holiday | Cutoff Dec 16', adset_id: 'as_hl_cut', flag: 'Too early', spend: 262, spend_y: 62, sales: 8, cpa: 33, first: 3, last: 8, meta: 9 }],
      all: [['V12 morning pour', 'Holiday | Video', 2068, 63], ['S01 cedar flatlay', 'Holiday | Stills', 760, 23], ['S06 gift checklist', 'Holiday | Stills', 462, 14], ['UGC | Kitchen 05', 'Holiday | Video', 318, 10],
        ['Cutoff | Red Dec 16', 'Holiday | Cutoff Dec 16', 262, 8], ['UGC | Kitchen 10', 'Holiday | Video', 76, 0], ['Cutoff | Black Dec 16', 'Holiday | Cutoff Dec 16', 58, 2], ['S21 mantel gift', 'Holiday | Stills', 44, 1],
        ['Cutoff | Green Dec 16', 'Holiday | Cutoff Dec 16', 30, 0], ['UGC | Kitchen 02', 'Holiday | Video', 28, 1], ['S30 wick close', 'Holiday | Stills', 22, 0], ['S08 holiday trio', 'Holiday | Stills', 12, 0]]
        .map(([name, adset, spend, sales], i) => ({ id: 'ad_hl_all' + i, name, adset, status: 'ACTIVE', spend, sales, cpa: sales ? Math.round(spend / sales) : null })) },
    notes: [], errors: [] };
}
function genericCamp(b, c) {
  const y = c.y || {}, d3 = c.d3 || {}, d7 = c.d7 || {};
  const day7 = d7.spend ? d7.spend / 7 : c.budget || 100, wob = [0.92, 1.06, 0.97, 1.1, 0.9, 1.04];
  const days = lastDays(7).map((date, i) => {
    const last = i === 6, sp = Math.round(last && y.spend != null ? y.spend : day7 * wob[i % 6]), cpa = last ? y.cpa : d7.cpa ? Math.round(d7.cpa * wob[(i + 2) % 6]) : null;
    const sales = last && y.sales != null ? y.sales : cpa ? Math.round(sp / cpa) : 0;
    return { date, spend: sp, sales, revenue: sales * 60, cpa: cpa || null, cpm: 20 + i, freq: 1.2 + i * 0.03, ctr: 0.011 + i * 0.0003, atc_rate: 0.08, co_rate: 0.5, cvr: 0.03 }; });
  const last = days[days.length - 1];
  const own = { spend: [y.spend, d3.spend ? Math.round(d3.spend / 3) : null, Math.round(day7)], cpa: [y.cpa, d3.cpa, d7.cpa] };
  const steps = [['spend', 'Spend a day', 'money'], ['cpm', 'CPM', 'money2'], ['freq', 'Frequency', 'num2'], ['ctr', 'CTR (link)', 'pct2'], ['atc', 'ATC rate', 'pct'], ['co', 'Checkout rate', 'pct'], ['cvr', 'CVR', 'pct'], ['cpa', 'CPA', 'money']]
    .map(([key, label, unit]) => { const k = { atc: 'atc_rate', co: 'co_rate' }[key] || key, o = own[key] || [last[k], last[k], days[0][k]]; return { key, label, unit, y: o[0], recent: o[1], all: o[2], recent_label: 'Last 3 days', all_label: 'Last 7 days', status: { tone: 'quiet', text: 'Flat' }, used: key === 'cpa' }; });
  /* one ad per ad set, carrying that ad set's own 7 day numbers, so the ads agree with the rows above them */
  const sets = c.sets && c.sets.length ? c.sets : [{ id: c.id + '_s', name: c.name + ' | Broad', d7 }];
  const top = sets.slice(0, 6).map((s, i) => { const w = s.d7 || {}, sp = Math.round(w.spend != null ? w.spend : (d7.spend || 0) / sets.length), sl = Math.round(w.sales != null ? w.sales : (d7.sales || 0) / sets.length);
    return { id: 'ad_' + s.id + '_' + i, name: s.name + ' ad 1', adset: s.name, adset_id: s.id, flag: sl ? null : 'No sales yet', spend: sp, spend_y: s.y && s.y.spend != null ? s.y.spend : Math.round(sp / 7), sales: sl, cpa: sl ? Math.round(sp / sl) : null, first: Math.max(0, sl - 1), last: sl, meta: sl + 1 }; })
    .sort((a, b2) => b2.spend - a.spend);
  return { id: c.id, name: c.name, type: c.type, first_day: days[0].date, age_days: c.age_days, goal_cpa: b.goal.cpa_line, scope: 'Whole campaign', days, marks: [], steps,
    proof: [{ text: 'CPA over 7 days', value: d7.cpa ? '$' + d7.cpa : '-' }], risk: null,
    ads: { total: top.length, days: 7, line: 'The ads with the most spend.', rest: null, top, all: top.map(a => ({ id: a.id, name: a.name, adset: a.adset, status: 'ACTIVE', spend: a.spend, sales: a.sales, cpa: a.cpa })) },
    notes: [], errors: [] };
}
export function sampleCamp(act, id) {
  const b = byAct(act), c = b.campaigns.find(x => x.id === id);
  if (!c) return { id, errors: ['No such campaign'] };
  if (c.id === 'cmp_hl_hol') return withFunnel(holidayCamp());
  if (c.call && c.call.nodata) return { part: 'camp', id, error: 'This campaign could not be read today. Check it in Ads Manager.' };
  return withFunnel(genericCamp(b, c));
}

/* what is being made: the same people as Production's sample, and days counted from today as there (pages/creative/sample.js) */
const NOW = localDate('America/Chicago'), d = n => addDays(NOW, n), say = n => M.shortDay(d(n));
const HARBOR_LAUNCH = {
  today: NOW, line: `1 batch is ready and launches ${say(6)}. 2 batches are late. 4 have no launch date.`,
  days: [['312, 314, 315 and 316 due'], ['313 due'], [], [], [], ['Cutoff ads end'], ['Launch Year-end 314 and 315', 'Order-by ads off (317)']]
    .map((items, n) => ({ date: d(n), label: dayShort(d(n)).split(',')[0] + ' ' + +d(n).slice(8), today: !n, items })),
  rows: [
    { id: 'card_307', n: 307, name: 'Christmas videos', sub: '6 ads, Riley', stage: 'Making', due: d(-3), late: true, launch_on: null, goes: { campaign_id: 'cmp_hl_hol', adset_id: 'as_hl_vid', text: 'Holiday 2026 › Holiday | Video' }, can_launch: false },
    { id: 'card_305', n: 305, name: 'Gift table stills', sub: '8 ads, Casey', stage: 'Making', due: d(-3), late: true, launch_on: null, goes: { campaign_id: 'cmp_hl_hol', adset_id: 'as_hl_sti', text: 'Holiday 2026 › Holiday | Stills' }, can_launch: false },
    { id: 'card_312', n: 312, name: 'Cedar stills', sub: 'Casey', stage: 'Brief', due: d(0), late: false, launch_on: d(-1), launch_auto: true, goes: { campaign_id: 'cmp_hl_ced', adset_id: 'as_hl_ced', text: 'Cedar › Broad US' }, can_launch: false },
    { id: 'card_313', n: 313, name: 'Cedar creator videos', sub: 'Jordan', stage: 'Brief', due: d(1), late: false, launch_on: null, goes: null, can_launch: false },
    { id: 'card_314', n: 314, name: 'Year-end 15% stills', sub: 'Casey', stage: 'Brief', due: d(0), late: false, launch_on: d(6), goes: null, can_launch: false },
    { id: 'card_315', n: 315, name: 'Year-end 15% videos', sub: 'Riley', stage: 'Brief', due: d(0), late: false, launch_on: d(6), goes: null, can_launch: false },
    { id: 'card_316', n: 316, name: 'Winter Hearth Collection', sub: 'Casey', stage: 'Review', due: d(0), late: false, launch_on: null, goes: null, can_launch: false },
    { id: 'card_317', n: 317, name: 'Order-by ads off', sub: 'Sam', stage: 'Ready', due: d(6), late: false, launch_on: d(6), goes: { campaign_id: 'cmp_hl_hol', adset_id: 'as_hl_vid', text: 'Holiday 2026 › Holiday | Video' }, can_launch: true }],
  targets: [{ campaign_id: 'cmp_hl_hol', campaign: 'Holiday 2026', adset_id: 'as_hl_vid', adset: 'Holiday | Video', text: 'Holiday 2026 › Holiday | Video' },
    { campaign_id: 'cmp_hl_hol', campaign: 'Holiday 2026', adset_id: 'as_hl_sti', adset: 'Holiday | Stills', text: 'Holiday 2026 › Holiday | Stills' },
    { campaign_id: 'cmp_hl_ced', campaign: 'Cedar Collection | Drop', adset_id: 'as_hl_ced', adset: 'Cedar | Broad US', text: 'Cedar › Broad US' },
    { campaign_id: 'cmp_hl_cre', campaign: 'Creators', adset_id: 'as_hl_pool', adset: 'Pool', text: 'Creators › Pool' }],
  creative: {
    team: ['Sam', 'Casey', 'Riley', 'Jordan'], next: { last: { brief: 'Riley' }, named: {}, off: [] },
    winners: [{ key: 'w:ad_hl_s01', ad_id: 'ad_hl_s01', name: 'S01 cedar flatlay', where: 'Holiday | Stills', line: 'Spend jumped to $168 yesterday. 23 sales in 6 days, CPA $33.', thumb: null, state: null, card: null, makes: 'Casey' },
      { key: 'w:ad_hl_v12', ad_id: 'ad_hl_v12', name: 'V12 morning pour', where: 'Holiday | Video', line: '63 sales in 6 days. It takes over 80% of the Video spend.', thumb: null, state: null, card: null, makes: 'Riley' }],
    fresh: [{ key: 'f:cmp_hl_ced', level: 'campaign', id: 'cmp_hl_ced', name: 'Cedar Collection | Drop', line: 'CPA $123 over 3 days against a $30 goal.', state: `312 and 313 are in brief, due today and ${say(1)}`, cards: [312, 313] },
      { key: 'f:as_hl_vid', level: 'adset', id: 'as_hl_vid', name: 'Holiday | Video', line: 'One ad takes over 80% of the spend.', state: `Card 307, the Christmas videos, is late (due ${say(-3)})`, cards: [307] },
      { key: 'f:as_hl_sti', level: 'adset', id: 'as_hl_sti', name: 'Holiday | Stills', line: 'Frequency 1.3 on the top 2 stills, CTR down 15% in 3 days.', state: null, cards: [], makes: 'Casey' }] },
};
export function sampleLaunch(act) {
  const b = byAct(act);
  const base = b.act === FIRST ? HARBOR_LAUNCH : { today: NOW, line: 'Nothing is waiting to launch.', days: HARBOR_LAUNCH.days.map(d => ({ ...d, items: [] })), rows: [], targets: [], creative: { winners: [], fresh: [] } };
  const rows = base.rows.map(r => ({ ...r, ...(LAUNCH[b.act + ':' + r.id] || {}) }));
  const mine = x => BRIEF[b.act + ':' + x.key], mark = x => (mine(x) && mine(x).state ? { ...x, state: mine(x).state } : x);
  const keep = x => mine(x) !== 'no';
  const made = [...base.creative.winners, ...base.creative.fresh].filter(x => mine(x) && mine(x).state);
  const team_post = made.length ? { n: made.length, keys: made.map(x => x.key), channel: 'C_SAMPLE', text: 'Want more of these, the cards are made:\n' + made.map(x => `• ${mine(x).next || 'Who takes it?'} ${x.name} → card ${mine(x).n}`).join('\n') } : null;
  return { ...base, rows, creative: { ...base.creative, winners: base.creative.winners.filter(keep).map(mark), fresh: base.creative.fresh.filter(keep).map(mark), ...(team_post ? { team_post } : {}) } };
}
export function sampleChannels(act) {
  const b = byAct(act);
  const m = c => ({ label: c[0], value: c[1], unit: c[2] });
  const k = b.store.y.spend / K1, sz = c => m([c[0], c[0] === 'CPA' ? c[1] : Math.round(c[1] * k), c[2]]);
  const meta = b.act === FIRST ? [['Spend', 1143, 'money'], ['Sales', 45, 'count'], ['Revenue', 3375, 'money'], ['CPA', 25, 'money']] : [['Spend', b.store.y.spend - Math.round(236 * k) - (b.store.channels.includes('Amazon') ? Math.round(101 * k) : 0), 'money'], ['Sales', Math.round(b.store.y.orders * 0.4), 'count'], ['Revenue', Math.round(b.store.y.revenue * 0.4), 'money'], ['CPA', 28, 'money']];
  return { day: '2026-12-10', channels: [
    { key: 'meta', name: 'Meta', source: 'Triple Whale last click. Calls and changes happen here.', can: 'write', on: true, cells: meta.map(m) },
    { key: 'google', name: 'Google', source: 'Triple Whale last click. Changes happen in Ads, Google.', can: 'read', on: false, cells: [['Spend', 236, 'money'], ['Sales', 14, 'count'], ['Revenue', 1120, 'money'], ['CPA', 17, 'money']].map(sz) },
    { key: 'amazon', name: 'Amazon ads', source: 'Amazon’s own count. Read only.', can: 'read', on: b.store.channels.includes('Amazon'), cells: [['Spend', 101, 'money'], ['Sales', 7, 'count'], ['Revenue', 385, 'money'], ['CPA', 14, 'money']].map(sz) },
    { key: 'email', name: 'Email', source: 'Klaviyo’s count so far. A campaign went to 9.6K people.', can: 'read', on: true, cells: [['Sales', 9, 'count'], ['Revenue', 702, 'money'], ['Campaigns', 518, 'money'], ['Flows', 184, 'money']].map(sz) }] };
}
export function sampleChanges(act, days = 3) {
  const r = sampleChangesAll(act, days);
  return { ...r, rows: r.rows.filter(x => String(x.at).slice(0, 10) >= r.from), more: days === 1 ? null : r.more };
}
function sampleChangesAll(act, days) {
  const b = byAct(act), from = days === 1 ? '2026-12-10' : days === 7 ? '2026-12-04' : '2026-12-08';
  if (b.act !== FIRST && b.act !== 'brand_summit_sticks') return { from, rows: [], more: null, errors: [] };
  if (b.act !== FIRST) return { from, rows: [{ at: '2026-12-09T19:00:00Z', who: 'Sam', via: 'Ads Manager', object: 'Test 409 | Putter video', level: 'adset', campaign: 'Testing | ABO', what: 'budget', from: 40, to: 60, money: true, after: 'Yesterday: $62 spent, 0 sales', flag: '3 changes in 2 days' }], more: null, errors: [] };
  return { from, rows: [
    { at: '2026-12-10T19:07:00Z', who: 'Sam', via: IN_APP, object: 'Holiday | Video', level: 'adset', campaign: 'Holiday 2026', what: 'budget', from: 500, to: 600, money: true, after: 'Yesterday: $543 spent, 23 sales, CPA $24', flag: null },
    { at: '2026-12-10T19:07:00Z', who: 'Sam', via: IN_APP, object: 'Holiday | Stills', level: 'adset', campaign: 'Holiday 2026', what: 'budget', from: 250, to: 300, money: true, after: 'Yesterday: $276 spent, 11 sales, CPA $25', flag: null },
    { at: '2026-12-10T22:10:00Z', who: 'Priya', via: 'Ads Manager', object: 'Cedar Collection | Drop', level: 'campaign', campaign: 'Cedar Collection | Drop', what: 'budget', from: 60, to: 80, money: true, after: 'Yesterday: $78 spent, 1 sale', flag: '3 changes in 2 days' },
    { at: '2026-12-09T20:02:00Z', who: 'Priya', via: 'Ads Manager', object: 'Holiday | Video', level: 'adset', campaign: 'Holiday 2026', what: 'budget', from: 400, to: 500, money: true, after: null, flag: null },
    { at: '2026-12-09T06:00:00Z', who: 'Sam', via: IN_APP, object: 'Evergreen | CBO 2', level: 'campaign', campaign: 'Evergreen | CBO 2', what: 'budget', from: 125, to: 100, money: true, after: 'Not read today', flag: null }],
    more: '6 smaller changes: 4 Cutoff ads and 2 creator ads launched.', errors: [] };
}
/* steps 4, 6 and 7 (2026-12-17): the pipeline board, Google and TikTok, the creator roster */
export function samplePipeline(act) {
  const L = sampleLaunch(act), rows = L.rows || [];
  const cols = ['Brief', 'Making', 'Review', 'Ready', 'Scheduled'].map(stage => ({ stage, cards: rows.filter(r => (r.waiting && r.waiting.n ? 'Scheduled' : r.stage) === stage) }));
  const late = rows.filter(r => r.late).length;
  return { today: L.today, cols, total: rows.length, late, source: rows.length ? 'ai' : 'rule',
    read: rows.length ? 'Two Christmas batches are 3 days late, the videos from Riley and the stills from Casey; nudge Riley first, the 6 videos feed the best set. 317 is ready and goes into Holiday Video on ' + say(6) + '.' : 'Nothing is late.', errors: [] };
}
export function sampleOther(act) {
  const b = byAct(act);
  if (b.act !== FIRST && b.act !== 'brand_summit_sticks') return { channels: [], errors: [] };
  const google = b.act === FIRST ? { key: 'google', name: 'Google', need: 1, line: '1 campaign needs a look.', rows: [
    { id: 'g1', name: 'Brand Search', type: 'SEARCH', budget: 40, spend: 262, sales: 16, revenue: 1200, cpa: 16, roas: 4.6, call: { kind: 'raise', line: 'Raise $40 to $50 a day', why: '$262 spent, 16 sales, CPA $16, 4.58x over 7 days. Goal $30 a sale.', write: { kind: 'budget', object: 'g1', amount: 50, from: 40 } } },
    { id: 'g2', name: 'PMax | Candles', type: 'PERFORMANCE_MAX', budget: 30, spend: 196, sales: 3, revenue: 225, cpa: 65, roas: 1.1, call: { kind: 'none', line: 'Too few sales to judge. Nothing to do.', why: '$196 spent, 3 sales, CPA $65, 1.15x over 7 days. Goal $30 a sale.' } }] }
    : { key: 'google', name: 'Google', need: 0, line: '2 campaigns, $310 over 7 days. Nothing to do.', rows: [] };
  return { channels: [google, ...(b.act === FIRST ? [{ key: 'tiktok', name: 'TikTok', need: 0, rows: [], line: '1 campaign, $62 over 7 days. No TikTok calls yet.' }] : [])], errors: [] };
}
export function sampleCreators(act) {
  const b = byAct(act);
  if (b.act !== FIRST) return { rows: [], errors: [] };
  return { line: '1 creator set needs more live videos.', errors: [], rows: [
    { adset_id: 'cr1', name: 'Creator | Mara', who: 'Mara', shared: false, live: 4, spend: 282, sales: 4, cpa: 71, need: null },
    { adset_id: 'cr2', name: 'Creator | Lena', who: 'Lena', shared: false, live: 2, spend: 72, sales: 3, cpa: 24, need: '2 live, needs 1 more to keep the set' },
    { adset_id: 'cr3', name: 'Creators | Shared', who: 'Shared', shared: true, live: 9, spend: 104, sales: 1, cpa: 104, need: null }] };
}
export function sampleScore(act) {
  const b = byAct(act);
  if (b.act !== FIRST) return { line: 'No past calls to read yet.', items: [] };
  return { line: 'Last week: 1 of 2 calls worked. 2 could not be read yet.', items: [
    { at: '2026-12-08', result: 'worked', text: 'Dec 8: raised Lena $8 to $10', proof: 'CPA $24 over 7 days, goal $30' },
    { at: '2026-12-09', result: 'did_not', text: 'Dec 9: raised Owen $8 to $10', proof: '$98 spent, 0 sales in 7 days' },
    { at: '2026-12-10', result: 'too_early', text: 'Dec 10: raised Holiday Video and Stills 20%', proof: 'First full day is today' },
    { at: '2026-12-10', result: 'undone', text: 'Dec 10: cut Cedar Collection $80 to $60', proof: 'Raised back 4 hours later, nothing to read' }] };
}
export function sampleNow(act) {
  const b = byAct(act), k = b.store.y.spend / K1, r = v => Math.round(v * k);
  const rev = r(1630), norm = r(2040), usd0 = v => '$' + v.toLocaleString('en-US');
  const pace = [0.62, 0.55, 0.71, 0.48, 0.66];
  return { part: 'now', act_id: b.act, name: b.name, today: TODAY, hour: 14,
    now: { today_so_far: { revenue: rev, orders: r(22), spend: r(760), mer: 2.14 }, normal_by_now: { revenue: norm, orders: r(28), spend: r(785), mer: 2.6 }, normal_day: { revenue: r(3520), orders: r(48), spend: r(1350), mer: 2.61 },
      vs: { revenue: 0.8, orders: 0.79, spend: 0.97, mer: 0.82 }, share_of_day: 0.58, curve: 'the hourly curve of the last 5 days', last3h: { orders: r(5), normal: r(6) }, notes: [],
      site: { sessions: { now: r(1260), normal_by_now: r(1370), normal_day: r(2360), vs: 0.92 }, add_to_carts: { now: r(68), normal_by_now: r(84), normal_day: r(145), vs: 0.81 }, atc_basis: 'visits', note: '' } },
    signs: [{ level: 'med', metric: 'revenue', text: `Revenue is at 80% of a normal day by this hour (${usd0(rev)} vs about ${usd0(norm)}).` }],
    budgets: b.campaigns.filter(c => c.budget && !(c.call && c.call.nodata)).map((c, i) => ({ id: c.id, level: 'campaign', name: c.name, campaign: c.name, type: c.type, budget: c.budget, spend: Math.round(c.budget * pace[i % 5]), pace: pace[i % 5], ctr: 0.012, cpm: 22, atc: 12,
      normal: c.d7 && c.d7.spend ? Math.round(c.d7.spend / 7) : c.budget, flag: null })),
    errors: [] };
}

/* ---------- writes, in memory ---------- */
export function sampleWrite(name, body = {}) {
  const ok = x => Promise.resolve({ ok: true, ...x });
  if (name === 'meta.check') {
    const from = BUDGET[body.object];
    const step = body.kind === 'budget' && from != null ? [{ field: 'daily_budget', from: from * 100, to: Math.round(body.amount * 100) }] : [{ field: 'status', from: 'ACTIVE', to: 'PAUSED' }];
    return ok({ before: body.kind === 'budget' ? { daily_budget: from != null ? from * 100 : null } : { status: 'ACTIVE' }, step, summary: 'Sample check.' });
  }
  if (name === 'meta.write') {
    if (body.kind === 'budget') BUDGET[body.object] = body.amount;
    return ok({ write: 'mw_sample' + (++N), summary: body.kind === 'budget' ? `Sample: budget set to $${body.amount} a day.` : 'Sample: turned off.' });
  }
  if (name === 'meta.undo') return ok({ summary: 'Sample: put back.' });
  if (name === 'checkin.decide') {
    const d = (DEC[body.act] ||= {});
    if (body.decision === 'clear') delete d[body.move_id];
    else d[body.move_id] = { kind: body.kind || null, decision: body.decision, note: body.note || null, write_id: body.write_id || null, by: 'sam@example.com', at: new Date().toISOString() };
    return ok({ decision: d[body.move_id] || null });
  }
  if (name === 'checkin.rule') { if (body.answer === 'clear') delete RULE[body.key]; else RULE[body.key] = { decision: body.answer }; return ok({}); }
  if (name === 'brand.save') return ok({ ok: true });
  /* step 2: the launch prep and the launch itself (nothing is sent in the sample world) */
  if (name === 'launch.prep') return ok({ ok: true, can: true, card: { id: body.card_id, num: '317', title: 'Sample card' }, suggested: 'as_hl_vid', why: 'Where this batch already launched.', warnings: [],
    ads: [1, 2, 3, 4].map(k => ({ file_id: 'f00000000000000' + k, ad: '317-' + k, name: `317-${k} | Still`, format: 'Still', video: false, thumb: null, missing: k === 4 ? ['headline'] : [], launched: [] })) });
  if (name === 'checkin.go') { const n = (body.file_ids || []).length, later = body.when && body.when !== 'now', atText = later ? M.goWhenText(body) : null;
    return ok({ ok: true, made: n, on: later ? 0 : n, waiting: later ? n : 0, at: later ? 'x' : null, at_text: atText, adset: { id: body.adset_id, name: 'Holiday | Video' },
    ads: (body.file_ids || []).map((f, i) => ({ ad_id: 'ad_s' + i, name: 'Sample ' + (i + 1), on: !later, waiting: later, write: later ? null : 'mw_sample' + i })), failed: [] }); }
  if (name === 'checkin.goStop') return ok({ ok: true, stopped: 1 });
  if (name === 'checkin.goRetry') return ok({ ok: true, again: 1, line: '1 ad goes on within 5 minutes.' });
  if (name === 'checkin.goDismiss') return ok({ ok: true, dismissed: 1 });
  if (name === 'google.check') return ok({ ok: true, dry: true, before: { budget: 40 }, after: { budget: body.amount } });
  if (name === 'google.write') return ok({ ok: true, before: { budget: 40 }, after: { budget: body.amount }, write: null });
  if (name === 'checkin.morePost') return ok({ ok: true, posted: 1, channel: 'C_SAMPLE' });
  if (name === 'checkin.launch') {
    const k = body.act + ':' + (String(body.card).startsWith('card_') ? body.card : 'card_' + body.card);
    const cur = LAUNCH[k] || {};
    if ('launch_on' in body) { cur.launch_on = body.launch_on || null; cur.launch_auto = false; }
    if (body.campaign_id) { const t = HARBOR_LAUNCH.targets.find(x => x.campaign_id === body.campaign_id && x.adset_id === (body.adset_id || null)) || HARBOR_LAUNCH.targets.find(x => x.campaign_id === body.campaign_id); cur.goes = t ? { campaign_id: t.campaign_id, adset_id: t.adset_id, text: t.text } : null; }
    LAUNCH[k] = cur;
    return ok({ card: body.card, ...cur });
  }
  if (name === 'checkin.brief') {
    const k = body.act + ':' + body.key, n = 318 + Object.values(BRIEF).filter(x => x && x.state).length, state = `${n} is in brief, ${body.next || 'with no one picked'}`;
    BRIEF[k] = body.answer === 'make' ? { n, next: body.next || '', state } : 'no';
    return ok({ key: body.key, answer: body.answer, ...(body.answer === 'make' ? { state, card: { id: 'card_sample', n, owner: body.next || null } } : { card: null }) });
  }
  return ok({ sample: true });
}
/** 30 days of store MER and spend for the trend chart (sample brands are not in the shared sample world). */
export function sampleTrend(act) {
  const b = byAct(act), seed = b.act === FIRST ? 1 : 2, rows = [];
  const end = new Date(TODAY + 'T12:00:00Z');
  for (let i = 30; i >= 1; i--) {
    const d = new Date(end.getTime() - i * 864e5), k = 30 - i;
    const spend = Math.round(1100 + k * 12 + 180 * Math.sin(k * 0.9 + seed));
    const mer = Math.round((2.6 + 0.45 * Math.sin(k * 0.5 + seed) + (k > 22 ? 0.4 : 0)) * 100) / 100;
    rows.push({ date: d.toISOString().slice(0, 10), spend, mer, sales: Math.round(spend * mer) });
  }
  return { rows };
}
