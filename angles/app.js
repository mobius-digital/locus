/* The creator app (v4, 2026-12-20): one brand's page for its Trybe creators. No sign-in: one public link per brand,
 * the same page for every creator. Built from the prototype Cole approved
 * (https://claude.ai/artifact/BSpDCdJTgcJzv564N229s2, proto.html). Data: GET {API}/api/angles/<slug>.
 *
 *   This week   the Week Card the team approved on Monday: the theme, the one ask with its date, then either the week's
 *               script batch (week.scripts, up to 3) or this week's ideas (week.daily), the ideas saved on this phone,
 *               the 4 rules, the weekly call.
 *   Ideas       a 2-up grid of autoplaying example clips (category chips, + saves to this phone). A tile opens a
 *               full-screen swipe feed of the same list: My list / How / Cue card on the rail.
 *   Winners     a full-screen feed on loop: this week's top creator videos (rank, name, why it worked), then the vault.
 *
 * Filming happens in the phone camera. The cue card shows the lines and the shots to tick; "I filmed it" opens a sheet
 * that sends them to TRYBE, where we review it, TRYBE says when it is approved and pays the commission. No status, no
 * counters, nothing per creator (there is no login). Saved ideas live in this phone's localStorage.
 * Old links: #week #ideas #winners; #start/#rules/#home land on This week; ?idea=<id> or #a=<id> opens that idea.
 * Built by angles/build.py (writes app.js and the per-brand shells).
 */
(function () {
'use strict';
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
// Local testing only: ?api=http://127.0.0.1:8799 points the page at a dev worker.
const API = (LOCAL && new URLSearchParams(location.search).get('api')) || 'https://mobius-profit.mobius-digital.workers.dev';
/* A signed-in Mobius team member (same origin as Locus) sees a switched-off page in full, flagged as a preview. */
function staffToken() {
  try {
    const own = localStorage.getItem('pf_token');
    if (own) return own;
    const t = localStorage.getItem('mobius_session');
    const exp = +localStorage.getItem('mobius_session_exp') || 0;
    return t && (exp === 0 || exp > Date.now() + 60e3) ? t : '';
  } catch { return ''; }
}
const TOK = staffToken();
const authed = () => (TOK ? { headers: { Authorization: 'Bearer ' + TOK } } : undefined);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const root = document.getElementById('app');
const $ = id => document.getElementById(id);

function slugFromUrl() {
  const q = new URLSearchParams(location.search).get('b');
  if (q) return q.toLowerCase();
  const m = location.pathname.match(/\/angles\/([a-z0-9-]+)\/?$/i);
  return m ? m[1].toLowerCase() : '';
}
const SLUG = slugFromUrl();
let D = null;

/* ---------- colour: the brand accent, readable on white and on the dark feeds ---------- */
function hexToRgb(h) { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
const mix = (rgb, w, t) => rgb.map((c, i) => Math.round(c * (1 - t) + w[i] * t));
const toHex = rgb => '#' + rgb.map(c => c.toString(16).padStart(2, '0')).join('');
function lum(rgb) { const a = rgb.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; }
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
function toward(rgb, target, bg, ratio) { let c = rgb; for (let i = 0; i < 20 && contrast(c, bg) < ratio; i++) c = mix(c, target, .1); return c; }
function applyAccent(hex) {
  const rgb = hexToRgb(hex) || [15, 127, 115];
  const r = document.documentElement.style;
  const onLight = toward(rgb, [0, 0, 0], [246, 245, 241], 4.5);
  r.setProperty('--brand', toHex(onLight));
  r.setProperty('--brand2', toHex(mix(rgb, [255, 255, 255], .86)));
  r.setProperty('--mint', toHex(toward(mix(rgb, [255, 255, 255], .35), [255, 255, 255], [7, 10, 10], 7)));
}

/* ---------- small words ---------- */
const plat = () => D.brand.submit_platform || 'TRYBE';
const W = () => D.brand.week || {};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** "2026-12-10" -> "Thu, Dec 10". A phrase ("Friday") passes through. */
function dateLabel(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
  if (!m) return String(s || '').trim();
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12));
  return `${DAYS[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}
const TODAY = DAYS[new Date().getDay()];
const SVG = {
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="p" d="M12 5v14M5 12h14"/><path class="c" d="M5 12l5 5 9-10"/></svg>',
  how: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14M5 12h14M5 18h9"/></svg>',
  cue: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  muted: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10zM17 9l5 6M22 9l-5 6"/></svg>',
  sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10zM17 8a5 5 0 0 1 0 8M19.5 5.5a9 9 0 0 1 0 13"/></svg>',
};
const TABICON = {
  week: '<path d="M4 7h16v13H4zM4 11h16M9 4v5M15 4v5"/>',
  ideas: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  winners: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/>',
};
const NAMES = { week: 'This week', ideas: 'Ideas', winners: 'Winners' };

/* Promo talk never reaches a creator from ad copy (the worker screens the rest: amb.js PROMO_RE, isSaleVideo).
   Prices and a running sale are fine in ideas and scripts (Cole, 2026-12-17); this only screens ad copy captions. */
const SALE = /\b(?:use|using|my|our|promo|discount|coupon)\s+code\b|\bcode\s*:?\s*[a-z]+\d+[a-z\d]*\b|\bat\s+checkout\b|\d+\s*%\s*off\b|\bpercent\s+off\b|\$\s?\d+(?:\.\d\d)?\s*off\b|\bfree\s+(?:shipping|gifts?)\b|\bbogo\b|\bbuy\s+one,?\s+get\s+one\b|\b(?:\d+|two|three)\s+for\s+\$|\bon\s+sale\b|\bsale\s+ends\b|\bblack\s*friday\b|\bcyber\s*(?:monday|week)\b|\bbfcm\b|\bhalf\s+off\b|\boff\s+sitewide\b/i;

/* ---------- the ideas ---------- */
const isTheirs = p => p.kind === 'inspo' || (p.kind === 'upload' && /inspiration|another brand/i.test(p.who || ''));
const whoOf = p => String(p.who || '').replace(/\s*\(inspiration\)\s*$/i, '').replace(/^another brand$/i, '').trim();
const playable = p => (p.kind === 'meta' && p.ad_id) || (p.kind === 'upload' && p.file);
const shotLabel = (s, j) => (String(s.label || '').split(/[·Â]/)[0].trim() || ['Open', 'Middle', 'Close', 'Then', 'Then', 'Then'][j]);
let IDEAS = [], BYID = {}, SECS = [], SCRIPTS = [], WIN = [];
function buildIdeas() {
  const seen = new Set(), all = [];
  for (const s of [D.hot, ...D.sections]) for (const a of (s && s.angles) || []) if (!seen.has(a.id)) { seen.add(a.id); all.push(a); }
  const daily = {};
  (W().daily || []).forEach((d, k) => { if (d.angle_id && !daily[d.angle_id]) daily[d.angle_id] = { ...d, k }; });
  const secName = id => (D.sections.find(s => s.id === id) || {}).name || '';
  IDEAS = all.filter(a => a.kind !== 'script').map(a => {
    const d = daily[a.id];
    const ex = (a.proof || []).filter(playable).sort((x, y) => isTheirs(x) - isTheirs(y));
    return {
      id: a.id, a, ex: ex[0] || null, theirs: ex[0] ? isTheirs(ex[0]) : false,
      day: d ? d.day : '', k: d ? d.k : 99, hot: !!a.hot,
      t: (d && d.title) || a.title, o: (d && d.opener) || (a.openers || []).find(Boolean) || '',
      f: a.format || '', sec: secName(a.section_id),
      sh: (a.shots || []).filter(s => s && s.text),
    };
  });
  BYID = Object.fromEntries(IDEAS.map(x => [x.id, x]));
  const names = [...new Set(D.sections.map(s => s.name).filter(n => IDEAS.some(x => x.sec === n)))];
  SECS = ['This week', ...names];
  const scripts = all.filter(a => a.kind === 'script');
  const sb = Object.fromEntries(scripts.map(a => [a.id, a]));
  SCRIPTS = (W().scripts || []).map(id => sb[id]).filter(Boolean).map((a, i) => ({
    n: i + 1, id: a.id, t: a.title, why: a.argument || '',
    beats: (a.shots || []).filter(s => s && s.text).map((s, j) => ({ b: shotLabel(s, j), w: s.note || '', l: s.text, test: !!s.test })),
    keep: String(a.do_text || '').split(/\n|\s·\s/).map(x => x.trim()).filter(Boolean).slice(0, 6),
  })).filter(s => s.beats.length);
}
function thisWeekList() {
  const d = IDEAS.filter(x => x.day).sort((a, b) => a.k - b.k);
  const hot = IDEAS.filter(x => !x.day && x.hot);
  const out = [...d, ...hot];
  return out.length ? out : IDEAS.slice(0, 10);
}
const shownIdeas = sec => (sec === 'This week' ? thisWeekList() : IDEAS.filter(x => x.sec === sec));

function buildWinners() {
  const whyBy = Object.fromEntries((W().winners || []).filter(x => x.ad_id).map(x => [x.ad_id, x.why || '']));
  const top = (D.winners || []).filter(v => v.ad_id).slice(0, 5).map((v, k) => ({
    key: 'w' + k, ad_id: v.ad_id, thumb: v.thumb || '', r: v.rank || k + 1, n: v.name || 'Creator', p: v.product || '',
    why: whyBy[v.ad_id] || '', line: v.line && !SALE.test(v.line) ? v.line : '',
  }));
  // A week winner the team picked that is not in the 7-day list still shows, after the ranked ones.
  for (const x of W().winners || []) if (x.ad_id && !top.some(t => t.ad_id === x.ad_id)) top.push({ key: 'w' + top.length, ad_id: x.ad_id, thumb: x.thumb || '', r: x.rank || top.length + 1, n: x.name || 'Creator', p: x.product || '', why: x.why || '', line: '' });
  const vault = (D.vault || []).filter(v => v.ad_id && !top.some(t => t.ad_id === v.ad_id)).slice(0, 4).map((v, k) => ({ key: 'v' + k, ad_id: v.ad_id, thumb: '', vault: true, r: v.rank || k + 1 }));
  WIN = [...top, ...vault];
}

/* ---------- video sources: uploads play straight from Locus, Meta ads through /api/ad-video (lazy, 3 at a time) ---------- */
const SRC = {};
let running = 0;
const waiting = [];
function pump() {
  while (running < 3 && waiting.length) {
    const [ad, res] = waiting.shift();
    running++;
    const u = D.preview ? `${API}/api/ad-video?ad=${encodeURIComponent(ad)}` : `${API}/api/ad-video?ad=${encodeURIComponent(ad)}&angles=${encodeURIComponent(SLUG)}`;
    fetch(u, D.preview ? authed() : undefined).then(r => r.json()).then(v => res(v && v.src || '')).catch(() => res('')).finally(() => { running--; pump(); });
  }
}
function srcOf(p) {
  if (!p) return Promise.resolve('');
  if (p.kind === 'upload') return Promise.resolve(API + p.file);
  if (!SRC[p.ad_id]) SRC[p.ad_id] = new Promise(res => { waiting.push([p.ad_id, res]); pump(); });
  return SRC[p.ad_id];
}
const P = {};   // data-v key -> proof-like {kind, ad_id, file}
const vidTag = (key, p, loop = true) => { P[key] = p; return `<video data-v="${esc(key)}" muted ${loop ? 'loop' : ''} playsinline preload="none" tabindex="-1" aria-hidden="true"></video>`; };
const coverTag = (p, thumb) => (thumb ? `<img src="${esc(thumb)}" alt="" loading="lazy" onerror="this.remove()">`
  : p && p.kind === 'meta' ? `<span data-cover="${esc(p.ad_id)}" hidden></span>` : '');

/* The video most in view plays; everything hidden pauses. */
const isHidden = el => !!(el.closest('.view.off') || el.closest('.ov:not(.on)'));
async function wake(v) {
  if (!v.getAttribute('src')) {
    const s = await srcOf(P[v.dataset.v]);
    if (!s) return;
    if (!v.getAttribute('src')) v.src = s;
  }
  if (v.closest('.feed')) v.muted = muted;
  // Sound needs a tap first: if the browser refuses, play silent and the next tap turns sound on.
  if (!isHidden(v) && v._vis) v.play().catch(() => { if (!v.muted) { v.muted = true; v.play().catch(() => {}); } });
}
/* The tile or feed card is watched, not the video: a video with no src yet is display:none and never intersects. */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => {
  const v = en.target.querySelector('video[data-v]');
  if (!v) return;
  v._vis = en.intersectionRatio > .55;
  if (v._vis && !isHidden(v)) wake(v); else v.pause();
}), { threshold: [0, .55, 1] }) : null;
function watch(scope) { scope.querySelectorAll('video[data-v]').forEach(v => (io ? io.observe(v.parentElement) : (v._vis = true, wake(v)))); }
function playVisible() {
  // Measure as well as trusting the observer: its first report can land while the tab was still hidden.
  const H = innerHeight;
  const run = () => document.querySelectorAll('video[data-v]').forEach(v => {
    if (isHidden(v)) return v.pause();
    const r = v.parentElement.getBoundingClientRect();
    if (r.height) v._vis = (Math.min(r.bottom, H) - Math.max(r.top, 0)) / r.height > .55;
    if (v._vis) wake(v); else v.pause();
  });
  run(); setTimeout(run, 60);
}

/* ---------- toast, sheets ---------- */
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), 1800); }
function sheet(id, on) { $('scrim').classList.toggle('on', on); $(id).classList.toggle('on', on); if (on) setTimeout(() => $(id).querySelector('button,a')?.focus({ preventScroll: true }), 60); }

/* ---------- saved on this phone ---------- */
const SKEY = () => `hub:${SLUG}:saved`;
let saved = new Set();
function loadSaved() { try { saved = new Set((JSON.parse(localStorage.getItem(SKEY()) || '[]') || []).filter(id => BYID[id])); } catch { saved = new Set(); } }
function storeSaved() { try { localStorage.setItem(SKEY(), JSON.stringify([...saved])); } catch {} }
const liThumb = x => (x.ex && x.ex.kind === 'meta' ? `<span data-cover="${esc(x.ex.ad_id)}" hidden></span>` : x.ex && x.ex.kind === 'upload' ? `<video src="${esc(API + x.ex.file)}#t=0.8" muted playsinline preload="metadata" tabindex="-1" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></video>` : '');
function renderSaved() {
  const items = IDEAS.filter(x => saved.has(x.id));
  $('lcount').textContent = items.length ? `${items.length} saved` : '';
  $('mylist').innerHTML = items.map(x => `<button class="li press" type="button" data-film="${esc(x.id)}" aria-label="Cue card: ${esc(x.t)}">${liThumb(x)}<span>${esc(x.t)}</span></button>`).join('')
    + `<button class="li add press" type="button" data-goto="ideas">+ Save ideas<br>from Ideas</button>`;
  const b = document.querySelector('[data-tab=ideas] .badge');
  if (b) { b.textContent = items.length; b.classList.toggle('on', items.length > 0); }
  document.querySelectorAll('[data-save]').forEach(el => { const on = saved.has(el.dataset.save); el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); });
  loadCovers();
}
function toggleSave(id) {
  const on = !saved.has(id);
  on ? saved.add(id) : saved.delete(id);
  storeSaved();
  toast(on ? '✓ Saved on this phone' : 'Removed from your list');
  renderSaved();
}

/* ---------- the page ---------- */
let cur = 'week', sec = 'This week';
function shell() {
  const b = D.brand, w = W(), c = w.call || {};
  const logo = b.logo_url ? `<img src="${esc(LOGO_TRIM[b.logo_url] || b.logo_url)}" alt="${esc(b.display_name)}" crossorigin="anonymous" data-logo="${esc(b.logo_url)}">` : `<span class="wm">${esc(b.display_name)}</span>`;
  const due = w.ask && w.ask.due ? `Due ${esc(dateLabel(w.ask.due))}. ` : '';
  const send = b.submit_url ? `<a href="${esc(b.submit_url)}" target="_blank" rel="noopener">Send them on ${esc(plat())}</a>.` : `Send them on ${esc(plat())}.`;
  const lead = SCRIPTS.length ? 'Your own words, your own look.' : 'Any idea below, in your own words.';
  const theme = (w.title || '').split(':')[0].trim();
  const ask = (w.ask && w.ask.text) || (SCRIPTS.length ? `Film these ${SCRIPTS.length} scripts` : 'Film one of these ideas');
  const rules = (w.top_rules || []).filter(r => r.title);
  const meet = /meet\.google\.com/i.test(c.join || '');
  const callTime = /^(\w+?)s?\s+at\s+(\d{1,2})(?::(\d\d))?\s*([ap]m)/i.exec(c.when || '');
  const callIc = callTime ? `${callTime[1].slice(0, 3)}<br>${callTime[2]}${callTime[3] && callTime[3] !== '00' ? ':' + callTime[3] : ''}${callTime[4].toUpperCase()}` : 'CALL';
  const rec = (c.recordings || [])[0];
  root.innerHTML = `<div class="app" id="phone">
  ${D.preview ? '<div class="pv-bar" role="status"><b>Preview.</b> This link is switched off; creators see "being set up".</div>' : ''}
  <section class="view" id="v-week" aria-label="This week">
    <div class="hdr"><a href="#week" class="brandlink" aria-label="${esc(b.display_name)}">${logo}</a></div>
    ${theme ? `<div class="kick">${esc(theme)}</div>` : ''}
    <h1 class="disp ask">${esc(ask)}</h1>
    <p class="sub">${esc(lead)} ${due}${send}</p>
    ${SCRIPTS.length ? `<div id="sclist">${SCRIPTS.map(x => `<button class="sc press" type="button" data-script="${x.n}"><span class="n">${x.n}</span><span class="tx"><span class="t">${esc(x.t)}</span><span class="h">“${esc(x.beats[0].l)}”</span></span><span class="chev" aria-hidden="true">›</span></button>`).join('')}</div>`
      : thisWeekDaily()}
    <div class="listhd"><b>Saved on this phone</b><span class="hint" id="lcount"></span></div>
    <div class="mylist" id="mylist"></div>
    ${rules.length ? `<div class="kick" style="margin-top:22px">The ${rules.length} rules</div>
      <div class="card" style="margin-top:8px">${rules.map((r, i) => `<div class="rule"><b>${i + 1}</b><div>${esc(r.title)}${r.text ? `<small>${esc(r.text)}</small>` : ''}</div></div>`).join('')}</div>` : ''}
    ${c.join || c.when ? `<${c.join ? `a href="${esc(c.join)}" target="_blank" rel="noopener"` : 'div'} class="card row press" style="margin-top:14px"><span class="callic">${callIc}</span><span style="flex:1"><span class="s" style="display:block">Weekly call · 30 min${c.when ? ` · ${esc(c.when)}` : ''}</span><span class="t" style="display:block">What sold, what to film next</span></span>${c.join ? `<span class="go-l">${meet ? 'Join' : 'Join'}</span>` : ''}</${c.join ? 'a' : 'div'}>` : ''}
    ${rec ? `<a class="card row press" href="${esc(rec.url)}" target="_blank" rel="noopener" style="margin-top:8px"><span style="flex:1"><span class="s" style="display:block">Missed it?</span><span class="t" style="display:block">Watch the last call</span></span><span class="go-l">Watch</span></a>` : ''}
    <p class="foot">${w.discord ? `Questions? <a href="${esc(w.discord)}" target="_blank" rel="noopener">Ask in the Discord</a>.` : `Questions? Message ${esc(b.display_name)} on ${esc(plat())}.`}</p>
  </section>
  <section class="view off" id="v-ideas" aria-label="Ideas">
    <div class="ihead"><h2 class="disp" style="font-size:34px">Ideas</h2><span class="hint">Tap one to watch</span></div>
    <div class="chips" id="chips" role="group" aria-label="Show">${SECS.map(s => `<button class="chip ${s === sec ? 'on' : ''}" type="button" data-sec="${esc(s)}" aria-pressed="${s === sec}">${esc(s)}</button>`).join('')}</div>
    <div class="grid" id="grid"></div>
  </section>
  <section class="view off" id="v-winners" style="padding:0" aria-label="Winners">
    <div class="feed" id="wfeed">${WIN.length ? WIN.map(winItem).join('') : `<div class="fi"><div class="info" style="bottom:45%"><h3>No winners yet this week</h3><p>Yours could be the first one up here.</p></div></div>`}</div>
    <div class="fhead"><span class="tl">This week's winners</span><button class="snd" type="button" data-snd aria-label="Sound on"></button></div>
    <div class="swipehint" id="whint">Swipe up for the next one</div>
  </section>
  <nav class="tabs" role="tablist" aria-label="Sections">${Object.keys(NAMES).map(k => `<button class="tab ${k === cur ? 'on' : ''}" type="button" role="tab" data-tab="${k}" aria-selected="${k === cur}"><svg viewBox="0 0 24 24" aria-hidden="true">${TABICON[k]}</svg>${NAMES[k]}${k === 'ideas' ? '<span class="badge" aria-hidden="true"></span>' : ''}</button>`).join('')}</nav>
  <div class="ov" id="iov" role="dialog" aria-modal="true" aria-label="Ideas"><div class="feed" id="ifeed"></div><div class="fhead"><button class="x" type="button" id="ix" aria-label="Back">‹</button><span class="tl" id="itl">Ideas</span><button class="snd" type="button" data-snd aria-label="Sound on"></button></div></div>
  <div class="ov sov" id="sov" role="dialog" aria-modal="true" aria-label="Script"><div class="sovs" id="sovs"></div><button class="go press sbtn" type="button" id="sfilm">Film this script</button></div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <div class="scrim" id="scrim"></div>
  <div class="sheet" id="how" role="dialog" aria-modal="true" aria-label="How to film it"></div>
  <div class="sheet" id="addsheet" role="dialog" aria-modal="true" aria-label="Send it on ${esc(plat())}"><div class="grab"></div>
    <div style="font-weight:600;font-size:19px">Send it on ${esc(plat())}</div>
    <p class="hint" style="margin-top:4px;font-size:14px">Upload it on ${esc(plat())} like always. That is where we review it, where ${esc(plat())} tells you when it is approved, and where your commission is tracked.</p>
    ${b.submit_url ? `<a class="go press" id="opentrybe" href="${esc(b.submit_url)}" target="_blank" rel="noopener" style="margin-top:16px">Open ${esc(plat())}</a>` : `<button class="go press" type="button" data-closesheet style="margin-top:16px">Got it</button>`}
  </div>
  <div class="shot" id="shot" role="dialog" aria-modal="true" aria-label="Cue card">
    <button class="x" type="button" id="shotx" aria-label="Close">×</button>
    <div class="kick" id="shotk">Cue card</div>
    <div class="prompt" id="prompt"></div>
    <div id="ssteps"></div>
    <p class="cuehint">Read it twice, then film it in your phone camera. Tick each part you got.</p>
    <button class="fin press" type="button" id="fin">I filmed it</button>
  </div>
</div>`;
}
function thisWeekDaily() {
  const d = IDEAS.filter(x => x.day).sort((a, b) => a.k - b.k);
  const list = d.length ? d : thisWeekList().slice(0, 5);
  if (!list.length) return '';
  return `<div class="listhd"><b>This week's ideas</b><span class="hint">Tap one</span></div>
    <div class="mylist">${list.map(x => `<button class="li press" type="button" data-how="${esc(x.id)}">${liThumb(x)}${x.day ? `<span class="dl ${x.day === TODAY ? 'today' : ''}">${esc(x.day)}${x.day === TODAY ? ' · today' : ''}</span>` : ''}<span>${esc(x.t)}</span></button>`).join('')}</div>`;
}

/* ---------- Ideas grid + feed ---------- */
function tileHtml(x) {
  const today = x.day && x.day === TODAY;
  const fm = [x.f, x.theirs ? 'other brand' : ''].filter(Boolean).join(' · ');
  return `<div class="tile ${x.ex ? '' : 'novid'}" data-open="${esc(x.id)}" role="button" tabindex="0" aria-label="Watch: ${esc(x.t)}">
    ${x.ex ? coverTag(x.ex, '') + vidTag('g' + x.id, x.ex) : ''}
    ${x.day ? `<span class="day ${today ? 'today' : ''}">${esc(x.day)}${today ? ' · today' : ''}</span>` : ''}
    <button class="save" type="button" data-save="${esc(x.id)}" aria-label="Save on this phone" aria-pressed="${saved.has(x.id)}">${SVG.plus}</button>
    <div class="tt">${fm ? `<span class="fm">${esc(fm)}</span>` : ''}${esc(x.t)}</div></div>`;
}
function renderGrid() {
  const xs = shownIdeas(sec);
  $('grid').innerHTML = xs.length ? xs.map(tileHtml).join('') : '<p class="empty">No ideas here yet.</p>';
  watch($('grid'));
  renderSaved();
}
function ideaItem(x) {
  const lab = [x.day, x.f].filter(Boolean).join(' · ');
  return `<div class="fi">
    ${x.ex ? coverTag(x.ex, '') + vidTag('f' + x.id, x.ex) : ''}
    <div class="info">${lab ? `<span class="lab">${esc(lab)}</span>` : ''}<h3>${esc(x.t)}</h3>
      ${x.o ? `<p><b>Say first:</b> “${esc(x.o)}”</p>` : x.a.argument ? `<p>${esc(x.a.argument)}</p>` : ''}
      ${x.theirs ? `<p class="them">Example from ${esc(whoOf(x.ex) || 'another brand')}, not ours. Make your version with ${esc(D.brand.display_name)}.</p>` : ''}</div>
    <div class="rail"><button class="rb" type="button" data-save="${esc(x.id)}" aria-label="Save on this phone" aria-pressed="${saved.has(x.id)}"><i>${SVG.plus}</i>My list</button>
      <button class="rb" type="button" data-how="${esc(x.id)}"><i>${SVG.how}</i>How</button>
      <button class="rb" type="button" data-film="${esc(x.id)}"><i>${SVG.cue}</i>Cue card</button></div>
    ${x.ex ? '<div class="prog"><i></i></div>' : ''}</div>`;
}
function openIdeas(id) {
  let xs = shownIdeas(sec);
  if (!xs.some(x => x.id === id)) xs = [BYID[id], ...xs].filter(Boolean);
  $('itl').textContent = sec;
  $('ifeed').innerHTML = xs.map(ideaItem).join('');
  $('iov').classList.add('on');
  $('phone').classList.add('dark');
  const f = $('ifeed');
  f.scrollTop = Math.max(0, xs.findIndex(x => x.id === id)) * f.clientHeight;
  watch(f); setSnd(); renderSaved(); loadCovers();
  document.querySelectorAll('#grid video').forEach(v => v.pause());
  setTimeout(() => $('ix').focus({ preventScroll: true }), 60);
}
function closeIdeas() {
  if (!$('iov').classList.contains('on')) return;
  $('iov').classList.remove('on');
  $('phone').classList.toggle('dark', cur === 'winners');
  $('ifeed').querySelectorAll('video').forEach(v => v.pause());
  playVisible();
}

/* ---------- Winners feed ---------- */
function winItem(x) {
  const p = { kind: 'meta', ad_id: x.ad_id };
  return `<div class="fi" ${x.vault ? `data-vault="${esc(x.ad_id)}"` : ''}>
    ${coverTag(p, x.thumb)}${vidTag(x.key, p)}
    <div class="info">${x.vault
      ? `<span class="lab gold">From the vault</span><h3>All-time top seller</h3><p data-cap-ad="${esc(x.ad_id)}">Don't copy it. Take the idea and make it yours.</p>`
      : `<span class="lab gold">#${x.r} this week</span><h3>${esc(x.n)}</h3>${x.p ? `<p style="opacity:.75;margin-bottom:6px">${esc(x.p)}</p>` : ''}
         ${x.why ? `<p><b>Why it worked:</b> ${esc(x.why)}</p>` : x.line ? `<p><b>Their first line:</b> “${esc(x.line)}”</p>` : ''}`}</div>
    <div class="rail"><button class="rb" type="button" data-remix="${esc(x.key)}"><i>${SVG.cue}</i>Cue card</button></div>
    <div class="prog"><i></i></div></div>`;
}
let muted = true, userMuted = false;
/* Feeds play with sound once the creator has tapped anything (browsers block sound before that). Grid tiles stay silent. */
addEventListener('pointerdown', function first(e) {
  removeEventListener('pointerdown', first, true);
  if (!userMuted && !e.target.closest('[data-snd]')) { muted = false; setSnd(); playVisible(); }
}, true);
function setSnd() {
  document.querySelectorAll('[data-snd]').forEach(b => { b.innerHTML = muted ? SVG.muted : SVG.sound; b.setAttribute('aria-label', muted ? 'Sound on' : 'Sound off'); });
  document.querySelectorAll('.feed video').forEach(v => { v.muted = muted; });
}

/* ---------- How sheet, script screen, cue card ---------- */
function showHow(id) {
  const x = BYID[id];
  if (!x) return;
  $('how').innerHTML = `<div class="grab"></div><div class="hint">${x.day ? esc(x.day) + ' · ' : ''}${esc(x.t)}</div>
    ${x.o ? `<div class="kick" style="margin-top:12px">Say first</div><div class="say">“${esc(x.o)}”</div>` : x.a.argument ? `<p style="margin:10px 0 12px">${esc(x.a.argument)}</p>` : ''}
    ${x.sh.map((s, j) => `<div class="step"><b>${esc(shotLabel(s, j))}</b><span>${esc(s.text)}</span></div>`).join('')}
    ${x.a.close ? `<div class="step"><b>End</b><span>“${esc(x.a.close)}”</span></div>` : ''}
    ${x.a.dont_text ? `<div class="step"><b>Skip</b><span>${esc(x.a.dont_text)}</span></div>` : ''}
    <button class="go press" type="button" data-film="${esc(x.id)}">Film this one</button>`;
  sheet('how', true);
}
function film(cue) {
  sheet('how', false);
  $('shotk').textContent = cue.kick;
  $('prompt').textContent = cue.quote ? `“${cue.prompt}”` : cue.prompt;
  $('ssteps').innerHTML = cue.steps.map(s => `<button class="sstep" type="button" aria-pressed="false"><span class="ck" aria-hidden="true"></span><span><b>${esc(s.b)}</b><span>${esc(s.l)}</span></span></button>`).join('');
  $('shot').classList.toggle('many', cue.steps.length > 3);
  $('shot').classList.add('on');
  $('shot').scrollTop = 0;
  setTimeout(() => $('shotx').focus({ preventScroll: true }), 60);
}
function filmIdea(id) {
  const x = BYID[id];
  if (!x) return;
  const steps = x.sh.map((s, j) => ({ b: shotLabel(s, j), l: s.text }));
  if (x.a.close) steps.push({ b: 'End', l: `“${x.a.close}”` });
  film({ kick: (x.day ? x.day + ' · ' : '') + x.t, prompt: x.o || x.t, quote: !!x.o, steps: steps.length ? steps : [{ b: 'Film it', l: x.a.argument || 'Your own words.' }] });
}
function filmWinner(key) {
  const x = WIN.find(w => w.key === key);
  if (!x) return;
  const rules = (W().top_rules || []).filter(r => r.title);
  const steps = rules.length ? rules.map((r, i) => ({ b: `Rule ${i + 1}`, l: r.title })) : [{ b: 'Open', l: 'The product on you from the first second.' }, { b: 'Middle', l: 'Show it doing its job.' }, { b: 'Close', l: 'Tell them what to do: tap the link.' }];
  film({ kick: x.vault ? 'Film one like this' : `Film one like #${x.r}`, prompt: x.why || (x.line ? `Open like they did: “${x.line}”` : 'Take the idea. Make it yours.'), quote: false, steps });
}
function closeShot() { $('shot').classList.remove('on'); }
let openScriptN = 0;
function openScript(n) {
  const x = SCRIPTS.find(s => s.n === n);
  if (!x) return;
  openScriptN = n;
  $('sovs').innerHTML = `<div class="sovtop"><button class="bk" type="button" id="sback" aria-label="Back">‹</button><span class="hint">Script ${x.n} of ${SCRIPTS.length}</span><span style="width:44px"></span></div>
    <h2 class="disp" style="font-size:38px">${esc(x.t)}</h2>
    ${x.why ? `<div class="why">${esc(x.why)}</div>` : '<div style="height:16px"></div>'}
    <div class="kick" style="margin-bottom:10px">Say it your way</div>
    ${x.beats.map((b, i) => `<div class="beat ${b.test ? 'test' : ''}"><span class="d">${i + 1}</span><div><b>${esc(b.b)}${b.test ? ' · the test' : ''}</b>${b.w ? `<div class="w">${esc(b.w)}</div>` : ''}<div class="l">“${esc(b.l)}”</div></div></div>`).join('')}
    ${x.keep.length ? `<div class="kick" style="margin:6px 0 8px">Keep it</div><div class="rchips">${x.keep.map(r => `<span>${esc(r)}</span>`).join('')}</div>` : ''}`;
  $('sback').onclick = closeScript;
  $('sovs').scrollTop = 0;
  $('sov').classList.add('on');
  setTimeout(() => $('sback').focus({ preventScroll: true }), 60);
}
function closeScript() { $('sov').classList.remove('on'); openScriptN = 0; }

/* ---------- tabs ---------- */
const OLD_TAB = { start: 'week', rules: 'week', checklist: 'week', how: 'week', home: 'week', sold: 'winners', top: 'winners', videos: 'ideas' };
const tabFrom = h => { const t = OLD_TAB[h] || h; return NAMES[t] ? t : ''; };
function go(k, boot) {
  if (k === cur && !boot) return;
  cur = k;
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('off', v.id !== 'v-' + k));
  document.querySelectorAll('.tab').forEach(t => { const on = t.dataset.tab === k; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
  $('phone').classList.toggle('dark', k === 'winners');
  try { const u = new URL(location.href); u.searchParams.delete('idea'); u.hash = k; history.replaceState(null, '', u); } catch {}
  if (k === 'winners' && WIN.length > 1) { $('whint').classList.add('on'); setTimeout(() => $('whint')?.classList.remove('on'), 4800); }
  playVisible();
}

/* ---------- wiring ---------- */
function wire() {
  root.addEventListener('click', e => {
    const t = e.target.closest('[data-save],[data-how],[data-film],[data-remix],[data-open],[data-tab],[data-goto],[data-script],[data-snd],[data-closesheet],.brandlink');
    if (!t) return;
    if (t.classList.contains('brandlink')) { e.preventDefault(); return go('week'); }
    if (t.dataset.script) return openScript(+t.dataset.script);
    if (t.dataset.save) { e.stopPropagation(); return toggleSave(t.dataset.save); }
    if (t.dataset.how) return showHow(t.dataset.how);
    if (t.dataset.film) return filmIdea(t.dataset.film);
    if (t.dataset.remix) return filmWinner(t.dataset.remix);
    if (t.dataset.open) return openIdeas(t.dataset.open);
    if ('snd' in t.dataset) { muted = !muted; userMuted = muted; setSnd(); toast(muted ? 'Sound off' : 'Sound on'); if (!muted) playVisible(); return; }
    if ('closesheet' in t.dataset) return sheet('addsheet', false);
    if (t.dataset.tab || t.dataset.goto) { closeIdeas(); go(t.dataset.tab || t.dataset.goto); }
  });
  root.addEventListener('keydown', e => {
    const t = e.target.closest('[data-open]');
    if (t && e.target === t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openIdeas(t.dataset.open); }
  });
  $('chips').addEventListener('click', e => {
    const c = e.target.closest('[data-sec]');
    if (!c) return;
    sec = c.dataset.sec;
    document.querySelectorAll('.chip').forEach(x => { x.classList.toggle('on', x === c); x.setAttribute('aria-pressed', x === c); });
    renderGrid();
    const v = $('v-ideas'), ch = $('chips');
    if (v.scrollTop > ch.offsetTop) v.scrollTop = ch.offsetTop;
    loadCovers();
  });
  $('ix').onclick = closeIdeas;
  $('scrim').onclick = () => { sheet('how', false); sheet('addsheet', false); };
  $('ssteps').addEventListener('click', e => { const s = e.target.closest('.sstep'); if (s) { s.classList.toggle('ok'); s.setAttribute('aria-pressed', s.classList.contains('ok')); } });
  $('shotx').onclick = closeShot;
  $('fin').onclick = () => { closeShot(); closeIdeas(); closeScript(); go('week'); setTimeout(() => sheet('addsheet', true), 450); };
  $('sfilm').onclick = () => {
    const x = SCRIPTS.find(s => s.n === openScriptN);
    if (x) film({ kick: `Script ${x.n} · ${x.t}`, prompt: x.beats[0].l, quote: true, steps: x.beats.map(b => ({ b: b.b, l: b.l })) });
  };
  $('opentrybe')?.addEventListener('click', () => setTimeout(() => sheet('addsheet', false), 300));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if ($('shot').classList.contains('on')) return closeShot();
    if ($('how').classList.contains('on') || $('addsheet').classList.contains('on')) { sheet('how', false); sheet('addsheet', false); return; }
    if ($('sov').classList.contains('on')) return closeScript();
    closeIdeas();
  });
  // Feed progress bars.
  const prog = () => { document.querySelectorAll('.fi video').forEach(v => { if (v.paused || !v.duration) return; const p = v.parentNode.querySelector('.prog i'); if (p) p.style.width = (v.currentTime / v.duration * 100) + '%'; }); requestAnimationFrame(prog); };
  prog();
  document.addEventListener('visibilitychange', () => { if (document.hidden) document.querySelectorAll('video').forEach(v => v.pause()); else playVisible(); });
}

/* ---------- logo: trim the clear margins store logos often carry (Shopify's CDN allows the read) ---------- */
const LOGO_TRIM = {};
document.addEventListener('load', e => {
  const im = e.target;
  if (!(im instanceof HTMLImageElement) || !im.dataset.logo || LOGO_TRIM[im.dataset.logo]) return;
  try {
    const w = im.naturalWidth, h = im.naturalHeight;
    if (!w || !h) return;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const px = g.getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (px[(y * w + x) * 4 + 3] > 16) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 < 0 || (x1 - x0 + 1 > w * 0.95 && y1 - y0 + 1 > h * 0.95)) { LOGO_TRIM[im.dataset.logo] = im.dataset.logo; return; }
    const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
    o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
    LOGO_TRIM[im.dataset.logo] = o.toDataURL('image/png');
    document.querySelectorAll('img[data-logo]').forEach(n => { if (n.dataset.logo === im.dataset.logo) n.src = LOGO_TRIM[im.dataset.logo]; });
  } catch { LOGO_TRIM[im.dataset.logo] = im.dataset.logo; }
}, true);

/* ---------- Meta ad covers + vault captions ---------- */
const COVER = {};
async function loadCovers() {
  const marks = [...document.querySelectorAll('[data-cover]')];
  for (const m of marks) if (COVER[m.dataset.cover]) putCover(m, COVER[m.dataset.cover]);
  const ids = [...new Set(marks.map(m => m.dataset.cover).filter(id => id && !(id in COVER)))];
  ids.forEach(id => { COVER[id] = COVER[id] || ''; });
  for (let i = 0; i < ids.length; i += 80) {
    try {
      const q = encodeURIComponent(ids.slice(i, i + 80).join(','));
      const r = await (D.preview ? fetch(`${API}/api/ad-creatives?ads=${q}`, authed())
        : fetch(`${API}/api/ad-creatives?angles=${encodeURIComponent(SLUG)}&ads=${q}`)).then(x => x.json());
      for (const [id, v] of Object.entries(r.assets || {})) {
        // A vault ad whose copy pitches a promotion comes off the feed (its offer is long gone); the rest keep their card.
        const promo = !!v.sale || SALE.test(`${v.body || ''}\n${v.headline || ''}\n${v.description || ''}`) || /\bbuy any\b|\bfree one\b/i.test(v.body || '');
        if (promo) document.querySelectorAll(`[data-vault="${CSS.escape(id)}"]`).forEach(el => el.remove());
        if (v.thumb) { COVER[id] = v.thumb; document.querySelectorAll(`[data-cover="${CSS.escape(id)}"]`).forEach(m => putCover(m, v.thumb)); }
      }
    } catch { /* the gradient stays */ }
  }
}
function putCover(m, src) { if (!src) return; m.insertAdjacentHTML('afterend', `<img src="${esc(src)}" alt="" loading="lazy">`); m.remove(); }

/* ---------- boot ---------- */
async function boot() {
  if (!SLUG) { root.innerHTML = `<div class="center"><div><h1>Creator app</h1><p class="sub">This link is missing the brand. Check the link you were sent.</p></div></div>`; return; }
  root.innerHTML = `<div class="app" style="padding:70px 20px;display:grid;gap:14px;align-content:start"><div class="skel" style="height:44px;width:60%"></div><div class="skel" style="height:90px"></div><div class="skel" style="height:160px"></div></div>`;
  try {
    const res = await fetch(`${API}/api/angles/${encodeURIComponent(SLUG)}`, authed());
    const j = await res.json();
    if (!res.ok) throw new Error(j.error || 'This page could not be loaded.');
    applyAccent(j.brand?.accent);
    if (!j.live) { root.innerHTML = `<div class="center"><div><h1>${esc(j.brand?.display_name || '')} creators</h1><p class="sub">This page is being set up. Check back soon.</p></div></div>`; return; }
    D = j;
    document.title = `${D.brand.display_name} creators`;
    buildIdeas(); buildWinners(); loadSaved();
    shell(); wire();
    renderGrid();
    watch($('wfeed')); setSnd();
    const h = tabFrom(location.hash.slice(1));
    document.body.classList.add('boot');
    go(h || 'week', true);
    requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove('boot')));
    loadCovers();
    // ?idea=<id> (call screen, Discord) or #a=<id> (Locus "See it on the link") opens that idea in the feed.
    const want = new URLSearchParams(location.search).get('idea') || (/^#a=([a-f0-9]{16})$/.exec(location.hash) || [])[1];
    if (want && BYID[want]) { go('ideas'); openIdeas(want); }
    else if (want) { const s = SCRIPTS.find(x => x.id === want); if (s) openScript(s.n); }
  } catch (e) {
    root.innerHTML = `<div class="center"><div><h1>Page not found</h1><p class="sub">${esc(e.message)}</p></div></div>`;
  }
}
boot();
addEventListener('hashchange', () => { const h = tabFrom(location.hash.slice(1)); if (D && h && h !== cur) { closeIdeas(); go(h); } });
})();
