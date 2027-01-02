/* Creators on the new look (?v7=1). One question for the three tabs: "Are creator videos selling, and who gets
   more?" Each tab answers its part in its own shape (DESIGN.md 5i):
     People     who carries the program and who earns their own ad set: tiles, the creator board (one card per
                creator: the ladder, their live videos as real thumbnails, 7 day spend and cost per sale against the
                goal), and what the app suggests beside it. The app only suggests (the creator graduate SOP): a move is
                made in the buying review on a yes, so the card says that instead of a button.
     Videos     which creator videos are selling: approved and waiting to load (3 days is the SOP's limit), then
                every live creator video as a 9:16 card ranked by spend, with a table view.
     To review  which videos get a yes (Trybe only): the waiting videos by creator, oldest first, beside the bar a
                video has to clear. A card opens the review sheet (sheet.js).
   Every brand gets the board: the creator campaign is read through the graduate engine (GET /api/trybe/creator-moves,
   team only), which works with or without Trybe (Lucky runs its own creator app). Trybe adds the review queue and the
   approved videos waiting. A brand with neither says what would turn the page on.
   Reads: reads.js readAll + movesFor; thumbnails: metrics.js adCreatives (filled in after paint). */

import { h, ic } from '../../kit/v7-dom.js';
import { APP_NAME } from '../../config.js';
import { card, tile, stateBox, table7, withTable, rise, skeleton7, srcBadge, playMark, noPic, stateChip, btn, adTile, adWall, goalCell, goalWord } from '../../kit/v7.js';
import { addStyles } from '../../kit.js';
import { playAd } from '../../kit/admedia.js';
import { edgeFade } from '../../kit/edgefade.js';
import { AI_NAME } from '../../config.js';
import { isSample } from '../../data.js';
import { modeFor } from '../../modes.js';
import { setWriter } from '../../write.js';
import { localDate } from '../../window.js';
import { headSource, headAsOf, SHELF } from '../../heads.js';
import { adCreatives, fillCreatives } from '../../metrics.js';
import { readAll, movesFor, reviewState } from './reads.js';
import { sampleWrite } from './sample.js';
import { canWrite as mayWrite, board, boardTotals, boardSentence, movesInOrder, MOVE, byCreator, waitWords, videoRow, totals, safeUrl, LADDER_LINE } from './model.js';
import { openVideo as openSheet, query, setParam } from './sheet.js';
import { SYNC, clearSyncErrorFor, setAlive } from './page.js';

/* ---------- formats ---------- */
const okN = v => v !== null && v !== undefined && v !== '' && isFinite(+v);
const money = v => (okN(v) ? '$' + Math.round(+v).toLocaleString('en-US') : 'No spend');
const money2 = v => (okN(v) ? '$' + (+v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : 'No sales');
const count = v => (okN(v) ? Math.round(+v).toLocaleString('en-US') : '0');
const plural = (n, one, many) => count(n) + ' ' + (+n === 1 ? one : many);
const atDay = v => { const d = v ? new Date(v) : null; return d && !isNaN(d) ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : null; };

/* ---------- the question ---------- */
const PART = {
  people: ['Who is selling, and who earns their own ad set?', 'Three live videos at once earns a creator their own set.'],
  videos: ['Which creator videos sell?', 'Ranked by spend, plus what is approved and waiting to load.'],
  review: ['Which new videos get a yes?', null],
};
const ask = tab => { const [q, sub] = PART[tab] || PART.people; return h('div', { class: 'l7-ask cr7-ask' }, h('b', null, q), sub ? h('span', null, sub) : null); };
/* the page head: the question and its one-line answer as one tight group, a section break under it */
const head = (tab, say) => h('header', { class: 'cr7-head' }, ask(tab), say ? h('p', { class: 'cr7-say' }, say) : null);

/* ---------- the tab row ---------- */
function tabRow(ctx, tab, counts, hasKey) {
  const base = '#/brand/' + encodeURIComponent(ctx.route.brand) + '/creators/';
  const items = [hasKey ? ['review', 'To review', counts.review] : null, ['videos', 'Videos', counts.videos], ['people', 'People', counts.people]].filter(Boolean);
  return edgeFade(h('nav', { class: 'tabs ptabs', 'aria-label': 'Creators' },
    items.map(([id, name, n]) => h('a', { href: base + id, class: 'ptab', 'aria-current': id === tab ? 'page' : null },
      h('span', null, name), n != null ? h('span', { class: 'count quiet' }, String(n)) : null))));
}

/* ---------- pictures ---------- */
/** A 9:16 picture: the real thumbnail when there is one, else the kit's empty picture. A 40px one has no room for its words. */
function pic(thumb, size = 'l') {
  const el = h('span', { class: 'cr7-pic ' + size });
  const t = safeUrl(thumb);
  if (t) { const img = h('img', { src: t, alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' }); img.addEventListener('error', () => img.remove(), { once: true }); el.append(img); }
  if (size !== 's') el.append(noPic());
  return el;
}
/** Swap real covers into every picture that carries data-ad, as they arrive. */
function fillCovers(root, ids, live) {
  if (!ids.length) return;
  const put = m => { for (const [id, c] of m) if (c && c.thumb && safeUrl(c.thumb)) root.querySelectorAll(`[data-ad="${CSS.escape(id)}"]`).forEach(el => { const no = el.querySelector('.l7-nopic'); if (no) no.remove(); if (!el.querySelector('img')) el.prepend(h('img', { src: c.thumb, alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' })); }); };
  adCreatives(ids, { fill: false }).then(m => { if (!live()) return; put(m); return fillCreatives(ids, m, { alive: live, onBatch: put }); }).catch(() => null);
}

/** Wrap a picture in a button that plays the ad over the page. The kit's play mark sits on the picture itself. */
function playable(p, ad) {
  p.append(playMark({ small: p.classList.contains('s') }));
  const b = h('button', { type: 'button', class: 'cr7-pb', 'aria-label': 'Play ' + ad.name }, p);
  b.addEventListener('click', e => { e.stopPropagation(); playAd({ id: ad.id, name: ad.name, mediaType: 'video', thumb: (p.querySelector('img') || {}).src || null }); });
  return b;
}

/* ---------- the ladder: 8 squares, the line after 3 ---------- */
function ladderNode(l) {
  const sq = [];
  for (let i = 0; i < l.cap; i++) {
    sq.push(h('i', { class: i < l.filled ? 'on' : i < l.filled + l.outlined ? 'ap' : null }));
    if (i === l.line - 1) sq.push(h('span', { class: 'tk' }));
  }
  const words = plural(l.live, 'live video', 'live videos') + (l.waiting ? ', ' + l.waiting + ' approved and waiting to load' : '') + (l.own || l.live >= l.line ? '' : ', ' + Math.max(0, l.line - l.live) + ' more live for their own ad set');
  return h('span', { class: 'cr7-lad', role: 'img', 'aria-label': words, title: words }, sq);
}

/* ================================================================ People ================================================================ */
function drawPeople(body, ctx, st) {
  const b = board({ moves: st.moves, view: st.view, goal: st.goal });
  if (!b.rows.length) { body.replaceChildren(noProgram(ctx, st)); return; }
  const t = boardTotals(b.rows);
  const win = 'last ' + b.days + ' days';
  const g = st.goal;
  const cpaChip = g && t.cpa != null ? stateChip(t.cpa <= g ? 'good' : 'bad', (t.cpa <= g ? 'Under' : 'Over') + ' ' + money(g) + ' goal') : null;
  const tiles = h('div', { class: 'cr7-tiles l7-tray' },
    tile({ label: 'Creator spend', text: money(t.spend), src: 'meta', win }),
    tile({ label: 'CPA', text: t.cpa != null ? money2(t.cpa) : 'No sales yet', src: 'tw', sub: cpaChip, win: g ? null : 'No goal set in Brand settings' }),
    tile({ label: 'Sales', text: count(t.sales), src: 'tw', win }),
    tile({ label: 'Own ad sets', text: String(t.own), src: 'meta', sub: h('div', { class: 'l7-wn' }, plural(t.pool, 'creator', 'creators') + ' in the pool') }));

  const boardCard = card({ title: 'Creators', win: win + (b.source === 'campaign' ? ' · creator campaign' : ' · Trybe'), cls: 'cr7-w8',
    answer: 'A set holds eight videos. The line on each ladder is three live.' });
  const grid = h('div', { class: 'cr7-board' });
  const thumbsBy = trybeThumbs(st.view);
  for (const r of b.rows) {
    const tag = r.kind === 'own' ? stateChip(null, 'Own ad set') : r.kind === 'unmatched' ? stateChip(null, 'Name not matched') : r.live >= LADDER_LINE - 1 && r.live < LADDER_LINE ? stateChip(null, 'Close to their own set') : stateChip(null, 'In the pool');
    const shots = r.ads.length ? r.ads.slice(0, 4).map((id, i) => { const p = pic(null, 's'); p.dataset.ad = id; return playable(p, { id, name: r.name + ', video ' + (i + 1) }); })
      : (thumbsBy.get(r.key) || []).slice(0, 4).map(v => pic(v.thumb, 's'));
    const more = Math.max(0, (r.ads.length || (thumbsBy.get(r.key) || []).length) - 4);
    const stat = r.spend > 0 ? [h('span', { class: 'cr7-nw' }, money(r.spend) + ' spent ·'), ' ', h('span', { class: 'cr7-nw' }, plural(r.sales, 'sale', 'sales')), r.cpa != null ? h('span', { class: 'cr7-cpa' + (r.tone ? ' ' + r.tone : '') }, money2(r.cpa) + ' a sale' + (g && r.tone ? (r.tone === 'good' ? ', under goal' : ', over goal') : '')) : null] : ['No spend yet'];
    grid.append(h('article', { class: 'cr7-cc' + (r.kind === 'own' ? ' own' : ''), 'aria-label': r.name },
      h('div', { class: 'cr7-cc-h' }, h('b', null, r.name), tag),
      h('div', { class: 'cr7-cc-l' }, ladderNode(r.ladder), h('small', null, r.live + ' live' + (r.waiting ? ' · ' + r.waiting + ' waiting' : ''))),
      shots.length ? h('div', { class: 'cr7-shots' }, shots, more ? h('span', { class: 'cr7-more' }, '+' + more) : null) : null,
      h('p', { class: 'cr7-stat' }, ...stat),
      r.verdict ? h('p', { class: 'cr7-note' }, cap(r.verdict) + '.') : r.budget ? h('p', { class: 'cr7-note' }, money(r.budget) + ' a day') : null));
  }
  boardCard.append(withTable(grid, { cols: [{ key: 'name', label: 'Creator' }, { key: 'state', label: 'Where' }, { key: 'live', label: 'Live', num: true, fmt: count, keep: true },
    { key: 'spend', label: 'Spend', num: true, fmt: money, keep: true }, { key: 'sales', label: 'Sales', num: true, fmt: count }, { key: 'cpa', label: 'CPA', num: true, fmt: v => (okN(v) ? money2(v) : 'No sales') }],
    rows: b.rows.map(r => ({ name: r.name, state: r.kind === 'own' ? 'Own ad set' : r.kind === 'unmatched' ? 'Name not matched' : 'In the pool', live: r.live, spend: r.spend, sales: r.sales, cpa: r.cpa })), sortKey: 'spend' }, { chartLabel: 'Cards' }));

  const g2 = h('div', { class: 'cr7-grid' });
  const sug = suggestCard(st);
  if (sug) g2.append(sug);
  g2.append(boardCard);
  if (!sug) boardCard.className = boardCard.className.replace('cr7-w8', 'cr7-w12');
  body.replaceChildren(head('people', boardSentence(b, g)), tiles, g2);
  fillCovers(body, b.rows.flatMap(r => r.ads.slice(0, 4)), st.live);
}
const cap = s => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
function trybeThumbs(view) {
  const m = new Map();
  for (const v of (view && view.live) || []) { const k = String(v.creator || '').toLowerCase().replace(/[^a-z0-9]/g, ''); if (!m.has(k)) m.set(k, []); m.get(k).push(v); }
  return m;
}
/** What the app suggests (team only). null when there is nothing to say and no plan was read. */
function suggestCard(st) {
  if (!st.canWrite || !st.moves || modeFor(st.act) === 'data') return null;
  const list = movesInOrder(st.moves.suggestions || []);
  const at = atDay(st.moves.at);
  const c = card({ ai: true, title: h('span', { class: 'l7-ai-mark' }, h('span', { class: 'l7-ring', 'aria-hidden': 'true' }), AI_NAME + ' suggests'), win: at ? 'planned ' + at : null, cls: 'cr7-w4 cr7-sug',
    answer: list.length ? plural(list.length, 'move', 'moves') + ' by the creator rules.' : 'Nothing to move today: every creator is where the rules put them.' });
  c.append(h('p', { class: 'l7-ai-read cr7-read' }, 'Suggested by ' + AI_NAME + '. Read ' + (st.moves.days || 7) + ' days of the creator campaign: Meta spend, Triple Whale sales.'));
  if (list.length) c.append(h('ol', { class: 'cr7-moves' }, list.map(m => {
    const k = MOVE[m.kind] || { word: cap(String(m.kind || 'Move').replace(/_/g, ' ')), tone: null };
    return h('li', null, h('div', { class: 'cr7-mv-h' }, stateChip(k.tone, k.word), h('b', null, m.creator || '')),
      h('p', null, m.reason || ''), m.set_name ? h('small', null, m.set_name) : null);
  })));
  c.append(h('p', { class: 'cr7-foot' }, APP_NAME + ' only suggests. A move is made in the buying review once you say yes.'));
  return c;
}

/* ================================================================ Videos ================================================================ */
function drawVideos(body, ctx, st) {
  const fromTrybe = st.view && st.view.has_key && (st.view.live || []).length;
  const g = st.goal;
  let rows;
  if (fromTrybe) rows = st.view.live.map(v => videoRow(v, g)).map(r => ({ ...r, name: [r.product, r.angle].filter(Boolean).join(', ') || 'Creator video', set: r.adset }));
  else if (st.moves && (st.moves.live_ads || []).length) rows = st.moves.live_ads.map(a => ({ creator: a.creator || 'No creator name', name: a.name, set: a.set_name, ad: a.id, spend: +a.s7 || 0, orders: +a.o7 || 0, revenue: +a.v7 || 0,
    cpa: a.o7 > 0 ? a.s7 / a.o7 : null, roas: a.s7 > 0 ? a.v7 / a.s7 : null, early: !a.past_wait, thumb: null }));
  else rows = [];
  const days = fromTrybe ? (st.view.account && st.view.account.days) || 30 : 7;
  const waiting = ((st.view && st.view.queue) || []).filter(q => !q.state || q.state === 'not_launched').sort((a, b) => (b.days || 0) - (a.days || 0));
  if (!rows.length && !waiting.length) { body.replaceChildren(noProgram(ctx, st)); return; }
  rows.sort((a, b) => b.spend - a.spend);
  const t = totals(rows.map(r => ({ ...r, ads: 0, on: 0 })));
  const lead = rows[0];
  const say = [rows.length ? plural(rows.length, 'creator video', 'creator videos') + ' running.' : 'No creator video is running yet.',
    lead && lead.orders && lead.creator !== 'No creator name' ? lead.creator + "'s " + (lead.name || 'video') + ' leads with ' + plural(lead.orders, 'sale', 'sales') + (lead.cpa != null ? ' at ' + money2(lead.cpa) + ' each.' : '.') : '',
    waiting.length ? plural(waiting.length, 'approved video waits', 'approved videos wait') + ' to load.' : ''].filter(Boolean).join(' ');

  const grid = h('div', { class: 'cr7-grid' });
  if (rows.length) {
    /* the kit's ad tile, 9:16 here: the creator over the video's name, one goal pill, the numbers under their labels */
    const gal = adWall(rows.slice(0, 24).map(r => {
      const tone = !g || r.early ? null : r.orders > 0 && r.cpa <= g ? 'good' : 'bad';
      const t = adTile({ ad: { name: r.name, thumb: safeUrl(r.thumb), mediaType: 'video' }, over: r.creator, tall: true,
        state: r.early ? { tone: null, text: 'Too early to judge' } : r.cpa == null ? { tone, text: g ? 'No sales past ' + money(2 * g) : 'No sales yet' } : tone ? { tone, text: goalWord(tone === 'good', true) } : null,
        stats: [{ label: 'CPA', value: r.cpa != null ? goalCell(money2(r.cpa), tone, true) : 'No sales' }, { label: 'ROAS', value: okN(r.roas) ? (+r.roas).toFixed(2) + 'x' : 'No sales' },
          { label: 'Sales', value: count(r.orders) }, { label: 'Spend', value: money(r.spend) }],
        onOpen: r.ad ? () => { const img = t.querySelector('.l7-ad-pic img'); playAd({ id: r.ad, name: r.creator + ', ' + r.name, mediaType: 'video', thumb: img ? img.src : null }); } : null });
      if (r.ad) t.querySelector('.l7-ad-pic').dataset.ad = r.ad;
      return t;
    }), { label: 'Creator videos running as ads' });
    const tbl = { cols: [{ key: 'creator', label: 'Creator' }, { key: 'name', label: 'Video' }, { key: 'set', label: 'Ad set' },
      { key: 'spend', label: 'Spend', num: true, fmt: money, keep: true }, { key: 'orders', label: 'Sales', num: true, fmt: count, keep: true },
      { key: 'cpa', label: 'CPA', num: true, fmt: v => (okN(v) ? money2(v) : 'No sales') }, { key: 'roas', label: 'ROAS', num: true, fmt: v => (okN(v) ? (+v).toFixed(2) + 'x' : 'No sales') }],
      rows, sortKey: 'spend' };
    const c = card({ title: 'Live as ads', sub: 'Creator videos running as ads, with what each spent and sold.', win: 'last ' + days + ' days · ranked by spend', cls: 'cr7-w12',
      answer: 'Spend is Meta. Sales and CPA are Triple Whale, last platform click.' + (g ? ' A video is too early to judge until it spends twice the ' + money(g) + ' goal.' : '') });
    c.append(withTable(gal, tbl, { chartLabel: 'Cards' }));
    c.append(h('p', { class: 'cr7-foot' }, (rows.length > 24 ? 'Showing 24 of ' + count(rows.length) + ' (the table has all). All ' : 'All ') + count(rows.length) + ': ' + money(t.spend) + ' spent, ' + plural(t.orders, 'sale', 'sales') + (t.cpa != null ? ', ' + money2(t.cpa) + ' a sale.' : '.')));
    grid.append(c);
  }
  if (waiting.length) {
    const c = card({ title: 'Approved, not live', sub: 'Videos with a yes that are not running as ads yet.', win: plural(waiting.length, 'video', 'videos'), cls: 'cr7-w12',
      answer: 'The rule is in Meta within 3 days of a yes.' });
    c.append(h('ul', { class: 'cr7-wait' }, waiting.map(v => h('li', null, pic(v.thumb, 's'),
      h('span', null, h('b', null, v.creator), h('small', null, v.product || v.angle || '')),
      stateChip(null, v.days == null ? 'Approved' : v.days ? plural(v.days, 'day', 'days') + ' waiting' : 'Approved today')))));
    c.append(h('a', { class: 'l7-btn yes cr7-link', href: '#/brand/' + encodeURIComponent(st.slug) + '/creative/production' }, h('span', null, 'Load them from Production')));
    grid.append(c);
  }
  body.replaceChildren(head('videos', say), grid);
  fillCovers(body, rows.filter(r => r.ad).slice(0, 24).map(r => r.ad), st.live);
}

/* ================================================================ To review ================================================================ */
const BAR = ['Captions on screen', 'A hook in the first second', 'A clear call to action', 'Clean sound and picture, no watermark', 'Only the offer that is live now (no sale videos after Black Friday)'];
function drawReview(body, ctx, st) {
  if (!st.view || !st.view.has_key) { drawPeople(body, ctx, st); return; }
  if (!st.review) { body.replaceChildren(head('review'), stateBox({ kind: 'error', title: 'Could not read the videos waiting', text: st.reviewError || 'Trybe did not answer. Press Refresh at the top to try again.' })); return; }
  const items = (st.review.items || []).filter(x => reviewState(x.id, st.act) !== 'done');
  const groups = byCreator(items, st.today);
  const oldest = Math.max(0, ...groups.flatMap(g => g.items.map(i => i.days || 0)));
  const say = items.length ? plural(items.length, 'video waits', 'videos wait') + ' from ' + plural(groups.length, 'creator', 'creators') + (oldest ? '. The oldest has waited ' + plural(oldest, 'day', 'days') + '.' : '.') : 'Nothing is waiting for a review.';
  const grid = h('div', { class: 'cr7-grid' });
  const main = card({ title: 'Waiting for a yes', win: 'oldest first', cls: 'cr7-w12', sub: 'Creator videos sent in that still need an approve or a send back.' });
  if (!items.length) main.append(stateBox({ kind: 'empty', title: 'All caught up', text: 'New creator videos show here as they come in from Trybe.' }));
  else main.append(adWall(groups.flatMap(g => g.items).map(it => adTile({ ad: { name: [it.product || 'No product named', it.angle].filter(Boolean).join(', '), thumb: safeUrl(it.thumb), mediaType: 'video' }, over: it.creator, tall: true,
    state: { tone: null, text: waitWords(it.days) }, onOpen: () => st.openVideo(it), foot: btn('Watch it', { kind: 'sm', aria: 'Watch the video by ' + it.creator, onClick: () => st.openVideo(it) }) })), { label: 'Videos waiting for a yes' }));
  grid.append(main);
  const bar = card({ title: 'Approval rules', cls: 'cr7-w12 cr7-bar', answer: 'Approving pays the creator and puts ad spend behind the video.' });
  bar.append(h('ul', null, BAR.map(x => h('li', null, ic('check'), h('span', null, x)))), h('p', { class: 'cr7-foot' }, 'Missing one? Send it back with a note, never a decline.'));
  grid.append(bar);
  body.replaceChildren(head('review', say), grid);
  const want = query().get('video');
  const it = want && items.find(x => x.id === want);
  if (it) st.openVideo(it); else if (want) setParam('video', null);
}

/* ---------- no program yet ---------- */
function noProgram(ctx, st) {
  const why = st.movesNote && /campaign id/i.test(st.movesNote) ? 'Set the creator campaign in Ads > Trybe > Creator sets and every creator shows here, with or without Trybe.'
    : 'Creators show here once the brand runs a creator campaign in Meta ("[MD] ABO | Creator Campaign") or a Trybe program with its key in Brand settings.';
  return h('div', { class: 'l7 cr7' }, head(st.tab === 'review' && !(st.view && st.view.has_key) ? 'people' : st.tab), stateBox({ kind: 'empty', title: ctx.brand.name + ' has no creator program in ' + APP_NAME + ' yet', text: why }));
}

/* ================================================================ mount ================================================================ */
let TICKET = 0, SHEET = null, ALIVE = false;
const DRAW = { people: drawPeople, videos: drawVideos, review: drawReview };
export function renderCreatorsV7(el, ctx, tab) {
  addStyles('cr7-css', CSS7);
  const my = ++TICKET; ALIVE = true; setAlive(true);
  if (isSample()) setWriter(sampleWrite);
  const live = () => my === TICKET && ALIVE;
  const root = h('div', { class: 'l7 cr7' }, skeleton7('bars', { n: 4 }));
  el.replaceChildren(root);
  if (!ctx.brand) { root.replaceChildren(stateBox({ kind: 'empty', title: 'Pick a brand', text: "Creators shows one brand's creator program. Pick a brand at the top." })); return; }
  const act = ctx.brand.id;
  clearSyncErrorFor(act);
  const st = { act, tab, slug: ctx.route.brand, canWrite: mayWrite(ctx.session), goal: +ctx.brand.target_cpa > 0 ? +ctx.brand.target_cpa : null, today: localDate(ctx.brand.tz), live };
  const draw = (all, mv) => {
    if (!live()) return;
    st.view = all.view; st.review = all.review; st.reviewError = all.reviewError || null;
    st.moves = mv && mv.data; st.movesNote = mv && mv.stateNote;
    if (!(+ctx.brand.target_cpa > 0) && st.moves && +st.moves.goal > 0) st.goal = +st.moves.goal;
    const hasKey = !!(st.view && st.view.has_key);
    const b = board({ moves: st.moves, view: st.view, goal: st.goal });
    const vids = hasKey && (st.view.live || []).length ? st.view.live.length : st.moves ? (st.moves.live_ads || []).length : null;
    const counts = { review: hasKey && st.review ? (st.review.items || []).filter(x => reviewState(x.id, act) !== 'done').length : null, videos: vids, people: b.rows.filter(r => r.kind !== 'unmatched').length || null };
    const shown = !hasKey && tab === 'review' ? 'people' : tab;
    const src = hasKey ? [headSource({ id: 'trybe', name: SYNC.error ? 'Trybe, the new read did not go through: ' + SYNC.error : 'Trybe', asOf: st.view.synced_at, error: SYNC.error, shelf: SHELF.hourly })] : null;
    ctx.setHead({ tabs: tabRow(ctx, shown, counts, hasKey), ...(src ? { asOf: headAsOf(src), sources: src } : {}) });
    const body = h('div', { class: 'l7 cr7' });
    root.replaceChildren(body);
    st.openVideo = item => {
      const sent = reviewState(item.id, act);
      if (sent === 'done' || sent === 'sending') return;
      if (SHEET) { try { SHEET.close(true); } catch {} SHEET = null; }
      SHEET = openSheet(ctx, item, { act, canWrite: st.canWrite, today: st.today, onDone: next => {
        if (!live()) return;
        if (next && next.view && next.review) { draw(next, mv); return; }
        draw({ view: (next && next.view) || st.view, review: st.review ? { ...st.review, items: (st.review.items || []).filter(x => x.id !== item.id) } : st.review, reviewError: st.reviewError }, mv);
      } });
    };
    (DRAW[shown] || drawPeople)(body, ctx, st);
    const first = body.querySelector('.l7-card'); if (first) rise(first, 0);
  };
  const fail = e => { if (live()) root.replaceChildren(stateBox({ kind: 'error', title: 'Could not load Creators', text: (e && e.message) || 'Check the connection and press Refresh at the top.' })); };
  SYNC.last = { act, canWrite: st.canWrite };
  const sync = SYNC.pending; SYNC.pending = null;
  const viewP = (sync ? sync.then(() => readAll(act, { fresh: true })) : readAll(act, { fresh: true }));
  const movesP = st.canWrite ? movesFor(act, { fresh: !!sync }).catch(() => null) : Promise.resolve(null);
  Promise.all([viewP, movesP]).then(([all, mv]) => {
    if (all.error && !(mv && mv.data)) return fail(new Error(all.error));
    draw(all.error ? { view: null, review: null } : all, mv);
  }, fail);
}
export function cleanupCreatorsV7() {
  ALIVE = false; TICKET++; setAlive(false);
  if (SHEET) { try { SHEET.leave(); } catch {} SHEET = null; }
  if (isSample()) setWriter(null);
}

/* ---------- page CSS (tokens from v7-system.css only) ---------- */
const CSS7 = `
/* rhythm (DESIGN.md 5): sections 24px apart (16px on phones) through .l7's --gap; the head adds 8px for a 32px break;
   tight groups inside a card are 8 to 12px; text inside a card lines up with the card title (12px inset) */
.l7.cr7 { display: flex; flex-direction: column; gap: var(--gap); min-width: 0; padding-top: 8px; }
.cr7 .cr7 { padding-top: 0; }
.cr7 .l7-card { padding-bottom: 20px; }
.cr7-head { display: flex; flex-direction: column; gap: 8px; margin: 0; padding-bottom: 8px; }
.cr7 .l7-card-h { min-height: 52px; }
.cr7-say { margin: 0; max-width: 70ch; font-size: var(--t2); line-height: 1.5; color: var(--ink-2); }
.cr7-tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); }
.cr7-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: var(--gap); align-items: start; min-width: 0; }
.cr7-grid > * { min-width: 0; }
.cr7-w12 { grid-column: span 12; } .cr7-w8 { grid-column: span 8; } .cr7-w4 { grid-column: span 4; }
.cr7-sug { order: 2; position: sticky; top: 16px; }
.cr7 .cr7-read { margin: 0 0 16px; font-size: var(--t1); line-height: 1.5; color: var(--muted); }
.cr7 .cr7-foot { margin: 12px 0 0; font-size: var(--t1); line-height: 1.5; color: var(--muted); }
.l7 .cr7-link { align-self: flex-start; margin: 8px 12px 0; }
/* pictures */
.cr7-pic { position: relative; display: inline-grid; place-items: center; overflow: hidden; border-radius: var(--r2); flex: none; aspect-ratio: 9 / 16; background: var(--sunk); box-shadow: inset 0 0 0 1px var(--line); }
.cr7-pb { all: unset; box-sizing: border-box; position: relative; display: inline-flex; cursor: pointer; border-radius: var(--r2); }
.cr7-pb:active .cr7-pic { transform: scale(.98); }
.cr7-pic img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.cr7-pic img + .l7-nopic { display: none; }
.cr7-pic.s { width: 40px; } .cr7-pic.l { width: 100%; }
/* the ladder */
.cr7-lad { display: inline-flex; align-items: center; gap: 3px; }
.cr7-lad i { width: 12px; height: 12px; border-radius: var(--r3); background: color-mix(in oklab, var(--ink) 9%, transparent); }
.cr7-lad i.on { background: var(--ink); }
.cr7-lad i.ap { background: transparent; box-shadow: inset 0 0 0 2px var(--ink-2); }
.cr7-lad .tk { width: 2px; height: 18px; margin: 0 3px; border-radius: var(--r3); background: var(--ink-2); }
/* the creator board */
.cr7-board { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 32px; padding: 0 12px; }
.cr7-w12 .cr7-board { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.cr7-cc { display: flex; flex-direction: column; gap: 8px; padding: 16px 0; border-top: 1px solid var(--line); min-width: 0; }
.cr7-cc-h { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.cr7-cc-h b { font-size: var(--t2); font-weight: 600; color: var(--ink); min-width: 0; }
.cr7-cc-l { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.cr7-cc-l small, .cr7-note { font-size: var(--t1); color: var(--muted); margin: 0; }
.cr7-cc-l small { white-space: nowrap; }
.cr7-shots { display: flex; gap: 8px; align-items: center; }
.cr7-more { font-size: var(--t1); font-weight: 600; color: var(--muted); padding-left: 4px; }
.cr7 :not(.l7-card-h) > .l7-view-sw { padding-inline: 12px; }
.cr7-cpa { display: block; margin-top: 2px; }
.cr7-stat { margin: 0; font-size: var(--t2); font-weight: 600; color: var(--ink); }
.cr7-cpa, .cr7-nw { white-space: nowrap; } .cr7-cpa.good { color: var(--good); } .cr7-cpa.bad { color: var(--bad); }
/* suggestions */
.cr7-moves { list-style: none; margin: 0; padding: 0 12px; display: grid; }
.cr7-moves li { padding: 12px 0; border-top: 1px solid var(--line); display: grid; gap: 4px; }
.cr7-moves li:first-child { border-top: 0; padding-top: 0; }
.cr7-mv-h { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.cr7-mv-h b { font-size: var(--t2); color: var(--ink); overflow-wrap: anywhere; min-width: 0; }
.cr7-moves p { margin: 0; font-size: var(--t2); line-height: 1.45; color: var(--ink-2); }
.cr7-moves small { font-size: var(--t1); color: var(--muted); }
/* videos */
.cr7-wait { list-style: none; margin: 0; padding: 0 12px; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr)); gap: 16px 24px; }
.cr7-wait li { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 12px; align-content: start; } .cr7-wait .cr7-pic { grid-row: span 2; }
.cr7-wait li > span:nth-child(2) { display: grid; } .cr7-wait b { font-size: var(--t2); color: var(--ink); overflow-wrap: anywhere; min-width: 0; } .cr7-wait small { font-size: var(--t1); color: var(--muted); }
.cr7-wait .l7-state { grid-column: 2; place-self: start; }
/* review */
.cr7-cc-h b { overflow-wrap: anywhere; }
.cr7-bar ul { list-style: none; margin: 0; padding: 0 12px; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 12px 24px; }
.cr7-bar li { display: grid; grid-template-columns: 18px minmax(0, 1fr); gap: 8px; font-size: var(--t2); line-height: 1.4; color: var(--ink); }
.cr7-bar li svg { width: 18px; height: 18px; color: var(--ink-2); }
@media (max-width: 1000px) {
  .cr7-grid > [class*='cr7-w'] { grid-column: span 12; }
  .cr7-sug { position: relative; top: auto; order: 0; }
  .cr7-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .cr7-w12 .cr7-board { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 767px) {
  .cr7-board, .cr7-w12 .cr7-board { grid-template-columns: minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) { .cr7-pb:active .cr7-pic { transform: none; } }
`;
