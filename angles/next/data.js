/* Turns the live hub's feed (GET /api/angles/<slug>, the same one angles/app.js reads) plus extras.js into what the
 * screens draw. No DOM in here, so test-data.mjs can run it in node.
 *
 * Creator-facing text rules (Cole): no sales counts, codes, prices, sale talk or medical claims; American spelling; no
 * long dashes. clean() fixes wording, allowed() drops a whole line, and an idea whose title fails is left out. */
(function (G) {
'use strict';
const SALE = /\$\s?\d|\b(?:promo|discount|coupon)s?\b|\b\d+\s+(?:bucks|dollars)\b|\bbuy\s+(?:one|two|\d),?\s+get\b|\b(?:big|biggest|huge|flash|holiday|sitewide)\s+sale\b|\buse\s+code\b|\bcode\s*:|\d+\s*%\s*off\b|\bpercent\s+off\b|\bfree\s+(?:shipping|gifts?|tin)\b|\bbogo\b|\bon\s+sale\b|\bsale\s+ends\b|\bblack\s*friday\b|\bcyber\s*(?:monday|week)\b|\bhalf\s+off\b|\b(?:guess|what's)\s+the\s+price\b|\bhundred[- ]dollars?\b|\bmoney[- ]back\b|\bcommission\b|\b\d[\d,]*\+?\s+(?:sold|sales|orders|reviews)\b/i;
const MEDICAL = /\b(?:cur(?:e|es|ed|ing)|heal(?:s|ed|ing)?|treats?\s+(?:(?:his|her|the|your|their)\s+)?(?:it\b|itch\w*|dry|skin|coat|joint|allerg\w*)|(?:fix|stop|end)(?:e?s|p?ed)?\s+(?:(?:his|her|the|your|their)\s+)?(?:itch\w*|scratch\w*|dry\s+skin|skin|coat|joints?|limp\w*|breath|shedding|licking)|arthritis|allerg\w*|infection\w*|(?:anti-?)?inflammat\w*|disease\w*|pain(?:ful)?|relie(?:f|v\w*)|vet[- ](?:recommended|approved)|clinically)\b|\bcan't stop scratching\b|\bwhat my joints need\b|\bsomething for the inside\b|\bresults? in \d/i;
const SPELL = [[/\bcar park\b/gi, 'parking lot'], [/\bcolour/g, 'color'], [/\bColour/g, 'Color'], [/\bfavourite/g, 'favorite'], [/\brecognise/g, 'recognize'], [/\bturn round\b/g, 'turn around'], [/\bgrey\b/g, 'gray'], [/\bcentre\b/g, 'center']];
const clean = s => { let t = String(s ?? '').replace(/[\u2018\u2019]/g, "'").replace(/(\d)\s*[\u2014\u2013]\s*(\d)/g, '$1 to $2').replace(/\s*[\u2014\u2013]\s*/g, ', ').replace(/\u00c2/g, '').replace(/\s+/g, ' ').trim(); for (const [a, b] of SPELL) t = t.replace(a, b); return t.replace(/\bwhere his marker\b/, 'where your marker'); };
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const https = u => (/^https:\/\/[^\s"'<>]+$/i.test(String(u || '')) ? String(u) : '');
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const NUM = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
/** "Send two short videos" -> 2 */
function howMany(s) { const m = /\b(\d+|one|two|three|four|five|six)\s+(?:[\w-]+\s+){0,3}videos?\b/i.exec(s) || []; return +m[1] || NUM.findIndex(n => n.toLowerCase() === String(m[1]).toLowerCase()) || 1; }
const centralToday = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
/** "2027-01-02" -> "Saturday" inside a week, "Sat, Jan 2" further out, '' once it has passed. A phrase passes through. */
function dueWord(due, today = centralToday()) {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(due || '').trim());
  if (!m) return clean(due);
  const at = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10), 12), d = new Date(at(m[0])), n = Math.round((at(m[0]) - at(today)) / 864e5);
  if (n < 0) return '';
  if (n === 0) return 'today';
  return n < 7 ? DAY[d.getUTCDay()] : `${DAY[d.getUTCDay()].slice(0, 3)}, ${MON[d.getUTCMonth()]} ${d.getUTCDate()}`;
}
/** The hub writes a shot as {label, text}, or as text "Show: ... Say: "..."". -> [what, how, null] */
function hubShot(s, k, n) {
  const m = /^Show:\s*(.+?)\s*Say(?:\s*\(([^)]*)\))?:\s*["\u201c]?(.+?)["\u201d]?\s*$/i.exec(s.text || '');
  if (m) return [clean(m[1]).replace(/\.$/, ''), `${m[2] ? clean(m[2]).replace(/^./, c => c.toUpperCase()) + ' says' : 'Say'}: "${clean(m[3])}"`, null];
  return [k === 0 ? 'Open with this' : k === n - 1 ? 'End on this' : 'Then this', clean(s.text), null];
}
function build(D, X, today) {
  const b = D.brand || {}, w = b.week || {}, dropped = [];
  const ok = s => { const t = clean(s); if (!t) return ''; if (SALE.test(t) || MEDICAL.test(t) || (X.never && X.never.test(t))) { dropped.push(t); return ''; } return t; };
  const P = X.products || {}, pk = Object.keys(P), solo = pk.length < 2;
  const soldRe = X.soldOutWords;
  const inText = s => pk.filter(k => String(s || '').toLowerCase().includes(P[k].name.toLowerCase()));
  const hold = s => (X.hold && X.hold.re.test(s) ? X.hold.who : '');
  const secs = (D.sections || []).filter(Boolean), nm = s => (X.names || {})[clean(s)] || clean(s), secName = Object.fromEntries(secs.map(s => [s.id, nm(s.name)]));
  const all = new Map();
  for (const s of [D.hot, ...secs]) for (const a of (s && s.angles) || []) if (a && a.id && !all.has(a.id) && a.kind !== 'script') all.set(a.id, a);
  const daily = (w.daily || []).filter(d => d && (d.title || d.angle_id));
  const byId = Object.fromEntries(daily.filter(d => d.angle_id).map(d => [d.angle_id, d]));
  const ideas = {};
  // The line every video ends on, from the brand's own top rules. It goes on the last shot, so nobody learns about it after filming.
  const endRule = (w.top_rules || []).find(r => r && /^end\b/i.test(r.title || '')), end = ok(((endRule && /["\u201c]([^"\u201d]+)["\u201d]/.exec(endRule.text || '')) || [])[1]);
  // Christmas is over until November.
  const mo = +String(today || centralToday()).slice(5, 7), dd = +String(today || centralToday()).slice(8, 10), noel = mo < 11 && !(mo === 12) || (mo === 12 && dd > 24);
  const add = (id, a, d) => {
    const x = (X.ideas || {})[id] || (X.ideas || {})[clean(d && d.title)] || null, title = ok((d && d.title) || a.title);
    if (!title || (X.skip || []).includes(id)) return;
    const sec = secName[a.section_id] || '';
    // A mixed idea ("New this month") belongs to the one product it names; ideas that name none stay product-free.
    let p = solo ? pk[0] : pk.find(k => P[k].name === sec) || '';
    if (!p) { const hit = inText(JSON.stringify([a.products, a.openers, a.shots, a.argument])); if (hit.length === 1) p = hit[0]; else if (hit.length && hit.every(k => P[k].soldOut)) p = hit[0]; }
    if (p && P[p] && P[p].soldOut) return;
    const lines = [...new Set([d && d.opener, ...((x && x.also) || []), ...(x && d ? [] : a.openers || [])].map(ok).filter(Boolean))].slice(0, 4);
    const raw = (a.shots || []).filter(s => s && s.text && ok(s.text)).slice(0, 6);
    const shots = x && x.shots ? x.shots : raw.map((s, k) => hubShot(s, k, raw.length));
    // Our own clip first. Otherwise the hub's examples: stored clips (they always play), then our creators' ads, which Meta
    // often refuses to play outside Facebook. Another brand's clip is always labeled.
    const ex = (a.proof || []).filter(p => p && ((p.kind === 'meta' && p.ad_id) || (p.kind === 'upload' && p.file))).map(p => {
      const theirs = p.kind === 'upload' && /inspiration|another brand/i.test(p.who || '');
      return { ad: p.kind === 'meta' ? p.ad_id : '', file: p.kind === 'upload' ? p.file : '', theirs, by: clean(String(p.who || '').replace(/\s*\((?:inspiration|dartee trybe)\)\s*/ig, '').replace(/^another brand$/i, '')) };
    }).sort((m, n) => !m.file - !n.file || m.theirs - n.theirs);
    const mine = [title, a.argument, ...lines, ...shots.map(s => s.slice(0, 2).join(' '))].join(' ');
    if (noel && /christmas|stocking|white elephant|santa|under the tree|wrap(?:ped)? it/i.test(mine)) return;
    if (end && shots.length && !/tap the link/i.test(shots[shots.length - 1][1])) { const l = shots[shots.length - 1] = [...shots[shots.length - 1]]; l[4] = end; }
    if (soldRe && soldRe.test(mine)) return;            // sold out product: never pushed, not even in passing
    const key = slug(id);
    ideas[key] = { id: key, p, sec, t: title, c: lines.length ? lines : [title], spoken: lines.length > 0, about: x || (lines.length && ex.length) ? '' : ok(a.argument),
      v: x && x.v, s: (x && x.s) || 0, pos: x && x.pos, top: x && x.top, still: x && x.still, img: x && x.img, key: x && (x.key || x.v), grab: x && x.grab, by: x ? x.by : '', ex: x && x.v ? [] : ex,
      shots, hold: hold(mine), draft: !!(x && x.shots) };
  };
  for (const [id, a] of all) add(id, a, byId[id]);
  // No idea behind it, or it points at a script: the Week Card's own title and line carry it.
  for (const d of daily) if ((!d.angle_id || !all.has(d.angle_id)) && ((X.ideas || {})[d.angle_id || clean(d.title)] || d.opener)) add(d.angle_id || clean(d.title), { shots: [], openers: [], proof: [] }, d);
  /* A creator's own idea. Not in any list: it only appears when they pick what they are sending. */
  for (const p of pk) if (!P[p].soldOut) Object.defineProperty(ideas, 'own-' + p, { value: { id: 'own-' + p, own: true, p, sec: '', t: 'My own idea', c: [''], spoken: false, about: '', ex: [], shots: [], hold: '' } });
  const idOf = d => d.angle_id || slug(clean(d.title));
  let week = [...new Set(daily.map(idOf))].filter(i => ideas[i]);
  if (!week.length) week = Object.keys(ideas).filter(i => all.get(i) && all.get(i).hot).slice(0, 5);
  if (!week.length) week = Object.keys(ideas).slice(0, 5);
  // Section filters: products where there are several, else the hub's own sections.
  const filters = [];
  for (const s of secs) { const name = nm(s.name), ids = Object.keys(ideas).filter(i => ideas[i].sec === name); if (ids.length) filters.push({ k: pk.find(k => P[k].name === name && !solo) || 's-' + s.id, name, ids }); }
  const askRaw = (w.ask && w.ask.text) || '', ask = ok(askRaw);
  const count = !askRaw && !week.length ? 0 : Math.max(1, Math.min(12, howMany(askRaw)));
  // "Send 2 videos: one X and one Y. Do this." The title and the rows say the first sentence, so the clip says the rest.
  const rest = ask.replace(/^send\s+(?:\d+|one|two|three|four|five|six)\b[^.]*\.\s*/i, '');
  const named = pk.map(k => [k, ask.toLowerCase().indexOf(P[k].name.toLowerCase())]).filter(x => x[1] >= 0 && !P[x[0]].soldOut).sort((m, n) => m[1] - n[1]).map(x => x[0]).slice(0, count);
  const slots = Array.from({ length: count }, (_, k) => (solo || !named[k] ? { p: solo ? pk[0] : '', n: `Video ${k + 1}`, img: (X.slotImgs || [])[k] } : { p: named[k] }));
  const due = dueWord(w.ask && w.ask.due, today);
  // A pick that has not run as an ad has no ad_id: its TRYBE id stands in, and `ad` stays empty so nothing calls it an ad.
  const wid = x => (x && (x.ad_id || x.sub_id)) || '', why = Object.fromEntries((w.winners || []).filter(wid).map(x => [wid(x), x]));
  const seen = new Set(), winners = [];
  for (const x of [...(w.winners || []), ...(D.winners || [])]) {
    const id = wid(x), e = (X.winners || {})[id] || {}, reason = ok((why[id] || {}).why);
    if (!id || seen.has(id) || (!x.ad_id && !e.v)) continue; seen.add(id);
    winners.push({ ad: x.ad_id || '', n: clean(x.name).replace(/^[a-z]/, c => c.toUpperCase()) || 'Creator', product: pk.some(k => P[k].soldOut && clean(x.product).includes(P[k].name)) ? '' : nm(x.product), thumb: https(x.thumb), why: reason, v: e.v || '', pos: e.pos || '', phone: e.phone || '', twist: e.twist || '', from: e.from || 0, len: e.len || 0, sold: !!clean(x.product) && clean(x.product).split(/,\s*/).every(n => pk.some(k => P[k].soldOut && P[k].name === n)), idea: ideas[slug(e.idea || '')] ? slug(e.idea) : '', btn: e.btn || '' });
  }
  winners.sort((m, n) => m.sold - n.sold);              // a sold out product never leads (no ranks are shown)
  const call = w.call || {}, rec = (call.recordings || []).find(r => r && https(r.url));
  const rules = (w.top_rules || []).filter(Boolean).map(r => ({ t: ok(r.title), s: /cures|treats|\bnever\b/i.test(r.text || '') ? clean(r.text) : ok(r.text) })).filter(r => r.t);
  const br = b.brief || {}, len = /(\d+) to (\d+) seconds/.exec((br.final || []).join(' '));
  const tricks = (b.hooks || []).filter(h => h && ok(h.title) && ok(h.how) && !(X.notTricks && X.notTricks.test(h.title + ' ' + h.how))).map(h => ({ t: clean(h.title), how: clean(h.how).replace('(yours, a stranger, him)', '(yours or a friend’s)') })), wk = Math.floor(Date.parse(String(w.week_of || today || centralToday()) + 'T12:00:00Z') / 6048e5) || 0;
  const tk = tricks.length ? tricks[wk % tricks.length] : null, tx = tk && (X.tricks || {})[tk.t];
  return { trick: tk && tx ? { ...tk, ...tx } : tk, flat: !!X.flat, noAds: !!X.noAds, pay: X.flat ? '' : /^\d{1,2}(\.\d)?%$/.test(String(w.pay || '').trim()) ? String(w.pay).trim() : '', note: /notes on trybe/i.test(br.label || ''), len: len ? [+len[1], +len[2]] : null, fix: X.fix || [], thing: X.thing || 'product', name: clean(b.display_name), accent: X.accent, lit: X.lit, logo: X.logo, logoW: X.logoW, tab: X.tab, crop: X.crop, clip: X.clip, clipWide: X.clipWide || X.clip,
    products: P, ideas, week, filters, ask: SALE.test(rest) ? '' : rest, count, slots, due, weekOf: String(w.week_of || ''), winners,
    title: !askRaw && !week.length ? 'Nothing due yet' : due ? `${NUM[count] || count} video${count > 1 ? 's' : ''} due ${due}` : `${NUM[count] || count} video${count > 1 ? 's' : ''} this week`,
    call: { when: ok(call.when), join: https(call.join), rec: rec ? https(rec.url) : '' }, discord: https(w.discord), rules,
    submit: https(b.submit_url), platform: clean(b.submit_platform) || 'TRYBE', check: X.check || [], dropped, hold };
}
const api = { build, clean, slug, dueWord, hubShot, SALE, MEDICAL };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else G.HUB_DATA = api;
})(typeof window !== 'undefined' ? window : globalThis);
