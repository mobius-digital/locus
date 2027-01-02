/* Creator Hub: the creator link for the brands in extras.js (/angles/<slug>/). See README.md in this folder.
 * Same data as the older hub one folder up (GET /api/angles/<slug>). data.js shapes it, extras.js fills the gaps.
 * Screens are strings; one click handler; hash routes: #/<brand>/<screen>/<id>/<step>. */
(function () {
'use strict';
const HOST = location.hostname;
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(HOST);
const API = (LOCAL && new URLSearchParams(location.search).get('api')) || 'https://mobius-profit.mobius-digital.workers.dev';
const X = window.HUB_EXTRAS;
/* The address picks the brand, and a creator's link only ever opens that brand. /angles/next/ (laptop and test copies) opens any of them. */
const HERE = (/\/angles\/([a-z0-9-]+)\/?(?:index\.html)?$/i.exec(location.pathname) || [])[1], ONE = Object.hasOwn(X, HERE || '') ? HERE : '';
const BRANDS = ONE ? [ONE] : Object.keys(X), HOME = `#/${BRANDS[0]}/week`;
/* Links already out there: #ideas, #winners, #a=<idea> and ?idea=<idea> from the older hub. */
const OLD = { week: 'week', home: 'week', start: 'week', rules: 'week', ideas: 'ideas/week', winners: 'winners' };
const oldLink = h => { const id = /^#a=([a-f0-9]{16})$/.exec(h), t = h.slice(1); return id ? `#/${BRANDS[0]}/idea/${id[1]}` : Object.hasOwn(OLD, t) ? `#/${BRANDS[0]}/${OLD[t]}` : ''; };

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), popEl = $('.pop'), M = f => '/angles/next/m/' + f;
const calm = matchMedia('(prefers-reduced-motion:reduce)');
/* Three layouts, one set of parts. Same two lines as hub.css. The height keeps a phone held sideways on the phone layout.
 * wide = tablet and up (side rail, video beside the words). desk = laptop (full side menu, preview beside the ideas). */
const wide = matchMedia('(min-width:768px) and (min-height:500px)'), desk = matchMedia('(min-width:1200px) and (min-height:500px)'), mouse = matchMedia('(hover:hover) and (pointer:fine)');
const device = () => (!wide.matches ? 'phone' : mouse.matches ? 'computer' : 'tablet'), tap = () => (mouse.matches ? 'Click' : 'Tap');
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"([^"]*)"/g, '“$1”').replace(/"/g, '&quot;').replace(/'/g, '’');
const q = t => (/^["“]/.test(t) ? esc(t) : `“${esc(String(t).replace(/"([^"]*)"/g, "'$1'"))}”`);
const T = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const I = (d, s = 22, x = '') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${d}</svg>`;
const ic = {
  chat: '<path d="M4 5.5h16v11H10.5L6 20v-3.5H4z"/>',
  belt: '<path d="M2.5 8.5h4M2.5 15.5h4M17.5 8.5h4M17.5 15.5h4"/><rect class="f" x="6.5" y="6" width="11" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.3"/>',
  patch: '<rect class="f" x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.6v6.8M8.6 12h6.8"/>',
  gem: '<path d="M4.5 4c.6 6 3.4 9.4 7.5 9.4S18.9 10 19.5 4"/><circle class="f" cx="12" cy="17" r="3.4"/>',
  cam: '<rect x="3" y="6.5" width="12.5" height="11" rx="2.5"/><path d="M15.5 11l5.5-3v8l-5.5-3"/>',
  week: '<rect class="f" x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M8 2.8v4M16 2.8v4"/>',
  ideas: '<rect class="f" x="3.5" y="3.5" width="7" height="9.5" rx="2"/><rect class="f" x="13.5" y="3.5" width="7" height="5.5" rx="2"/><rect class="f" x="3.5" y="16" width="7" height="4.5" rx="2"/><rect class="f" x="13.5" y="12" width="7" height="8.5" rx="2"/>',
  prod: '<rect class="f" x="5" y="7" width="14" height="14" rx="3"/><path d="M8 3.5h8"/>',
  win: '<path class="f" d="M7 3.5h10v6a5 5 0 0 1-10 0z"/><path d="M7 5.5H3.5C3.5 9 5 10.5 7 10.5M17 5.5h3.5c0 3.5-1.5 5-3.5 5M12 14.5v3M8.5 20.5h7"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', go: '<path d="M9 5l7 7-7 7"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>', pause: '<path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="3.4"/>',
  check: '<path d="M5 12.5l4.7 4.7L19.5 7.5"/>', swap: '<path d="M4 9h13l-3.5-3.5M20 15H7l3.5 3.5"/>',
  up: '<path d="M12 16V4.5M7 9l5-5 5 5M4.5 15.5v3a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3"/>', phone: '<rect x="6.5" y="2.8" width="11" height="18.4" rx="2.8"/><path d="M11 18.2h2"/>',
  open: '<path d="M13.5 4.5h6v6M19.5 4.5l-7 7M10.5 19.5h-6v-6M4.5 19.5l7-7"/>', next: '<path d="M9 5l7 7-7 7"/>',
  deal: '<rect class="f" x="4" y="4" width="16" height="16" rx="4"/><path d="M8.7 8.7h.01M15.3 15.3h.01M12 12h.01" stroke-width="2.6"/>',
  mute: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>',
  snd: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',
};
const TICK = s => I(ic.check, s, 'style="stroke-width:3"');

/* ---------- what this phone remembers (there is no creator login yet) ---------- */
const mem = {};
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('hub2:' + k)) ?? mem[k]; } catch { return mem[k]; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem('hub2:' + k, JSON.stringify(v)); } catch {} },
};
let B = null, slug = '', last = '', at = 0, line = 0;
const filter = {}, cache = {}, scrollAt = {};
const saved = () => (store.get(slug + ':saved') || []).filter(i => B.ideas[i]);
/** This week's sent videos, {slot: idea}. Keyed by the week, so a new Week Card starts at zero. */
/** The line this creator picked for an idea. The phone may reload the page while they are in the camera. */
const keepLine = (id, n) => store.set(`${slug}:line`, { ...(store.get(`${slug}:line`) || {}), [id]: n });
const lineOf = id => ((store.get(`${slug}:line`) || {})[id] || 0) % B.ideas[id].c.length;
/** What was here last time, so a card can say New. Nothing is new on the first visit. */
function visit() {
  const k = slug + ':visit', v = store.get(k), ids = Object.keys(B.ideas);
  if (!v) store.set(k, { week: B.weekOf, ids, first: B.weekOf }); else if (v.week !== B.weekOf) store.set(k, { ...v, week: B.weekOf, ids, prev: v.ids });
}
const isNew = id => { const v = store.get(slug + ':visit'); return !!(v && v.prev && !v.prev.includes(id)); };
/** Cole's yes, Dec 30: commission and ad money may be named, never an amount. Two in week one is an ask, not a rule.
 * Nobody logs in, so a first visit can be an old hand on a new phone: the words speak to "new" creators, not to everybody. */
const HEAR = 'New creators hear back within 2 business days.';
const firstWeek = () => (store.get(slug + ':visit') || {}).first === B.weekOf;
/** Every video sent from here, kept as a small copy because ideas come down. */
const made = () => store.get(slug + ':made') || [];
/** A sent video, as the creator's own: a frame of their file when they watched it here, otherwise its name on the brand's color. Never somebody else's face. */
const packOf = x => { const s = x && B.slots[x.k], p = s && B.products[s.p]; return s ? [s.img || (p && p.img), !!(p && p.wide)] : []; };
const own$ = x => (x && /^data:image\//.test(x.img) ? `<img src="${esc(x.img)}" alt="">` : `<span class="ownc"><b>${esc((x && x.t) || 'Your video')}</b>${packOf(x)[0] ? `<img class="${packOf(x)[1] ? 'w' : ''}" src="${M(packOf(x)[0])}" alt="">` : ''}${x && x.d ? `<small>Sent ${esc(x.d)}</small>` : ''}</span>`);
/** Do we have a picture for every shot? If not, leave the strip out: empty gray boxes help nobody. */
const seen = i => i.shots.length > 0 && i.shots.every((x, k) => (i.v && x[2] != null) || still(i, x, k));
const ownAt = k => made().find(x => x.w === B.weekOf && x.k === k) || { k, t: (B.ideas[sent()[k]] || {}).t };
/** One small frame from the file they dropped. It stays in this browser. */
function snap() { const v = $('.mine video'); if (!mine || !v || !v.videoWidth) return ''; try { const c = document.createElement('canvas'), h = 420; c.height = h; c.width = Math.round(h * v.videoWidth / v.videoHeight); c.getContext('2d').drawImage(v, 0, 0, c.width, h); return c.toDataURL('image/jpeg', .72); } catch { return ''; } }
const weekBefore = (w, n = 1) => new Date(Date.parse(w + 'T12:00:00Z') - n * 6048e5).toISOString().slice(0, 10);
/** Weeks in a row with a video sent, up to last week or this one. */
const inRow = () => { if (!/^\d{4}-\d\d-\d\d$/.test(B.weekOf)) return 0; const ws = new Set(made().map(x => x.w)); let n = 0, w = ws.has(B.weekOf) ? B.weekOf : weekBefore(B.weekOf); while (ws.has(w)) { n++; w = weekBefore(w); } return n; };
const sentKey = () => `${slug}:sent:${B.weekOf}`;
const sent = () => Object.fromEntries(Object.entries(store.get(sentKey()) || {}).filter(([k]) => +k < B.count));

/* ---------- the feed ---------- */
async function load(s) {
  if (cache[s]) return cache[s];
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 12000);
  try {
    const r = await fetch(`${API}/api/angles/${s}`, { signal: stop.signal });
    if (!r.ok) throw new Error('feed ' + r.status);
    const d = await r.json();
    const b = d.live && d.brand ? window.HUB_DATA.build(d, X[s]) : { off: true };
    // Winners already opens on last week's best clip, so Ideas opens on a different one.
    const w = (b.winners || [])[0]; if (w && w.idea && b.week[0] === w.idea && b.ideas[w.idea].by === w.n && b.week[1] && !b.ideas[b.week[1]].hold) b.week = [b.week[1], b.week[0], ...b.week.slice(2)];
    return (cache[s] = b);
  } finally { clearTimeout(t); }
}
/** A creator's ad that Meta will play. '' when it will not. */
const adSrc = {};
const adVideo = ad => (adSrc[ad] ||= fetch(`${API}/api/ad-video?ad=${encodeURIComponent(ad)}&angles=${encodeURIComponent(slug)}`)
  .then(r => r.json()).then(v => (/^https:\/\//.test((v && v.src) || '') ? v.src : '')).catch(() => { delete adSrc[ad]; return ''; }));
/** Swap the screen without adding a step to Back. history.state.i counts our own steps, so Back never leaves the hub. */
function go(h) { history.replaceState({ i: at }, '', h); route(); }

/* ---------- parts ---------- */
const L = p => `#/${slug}/${p}`;
const multi = () => Object.keys(B.products).length > 1;
const logo = (w = B.logoW) => `<img src="${M(B.logo)}" width="${Math.round(w)}" alt="${esc(B.name)}">`;
const maker = i => (i.v ? esc(i.by) : !i.ex.length ? 'No example yet' : i.ex[0].theirs ? `From ${esc(i.ex[0].by || 'another brand')}` : esc(i.ex[0].by) || `${esc(B.name)} creator`);
const say = i => (i.spoken ? q(i.c[0]) : esc(i.t));
const tag = (who, not = 'Don’t say this yet') => (who ? `<span class="tag" title="Waiting on ${esc(who)}">${not}</span>` : '');
/** No picture of its own, or its clip is still loading: the pack on its own color. */
const packs = i => { const ps = B.products[i.p] ? [i.p] : Object.keys(B.products).filter(k => !B.products[k].soldOut).slice(0, 2); return `<span class="nopic pkp ${B.products[ps[0]].wide ? 'w' : ''}" style="--t:${B.products[ps[0]].tint}">${ps.map(k => `<img src="${M(B.products[k].img)}" alt="" loading="lazy">`).join('')}</span>`; };
const pic = i => (i.img || i.still ? `<img src="${M(i.still || i.img)}" alt="" loading="lazy">`
  : `${packs(i)}${i.ex.length && i.ex[0].file ? `<video data-lazy="${esc(API + i.ex[0].file)}#t=0.8" muted playsinline preload="metadata" tabindex="-1" aria-hidden="true"></video>` : ''}`);
const shotsOf = i => (i.shots.length ? `${i.shots.length} shot${i.shots.length > 1 ? 's' : ''}` : '');
const card = (id, c = '', only, peek) => { const i = B.ideas[id];
  return `<a class="card ${c} ${i.hold ? 'onhold' : ''}" href="${L('idea/' + id)}" data-shot="${id}" ${peek ? `data-peek ${peek === 2 ? 'aria-current="true"' : ''}` : ''}><div class="pic">${pic(i)}${i.hold ? tag(i.hold, 'Don’t film yet') : isNew(id) ? '<span class="nw">New</span>' : ''}${!i.v && !i.img && !i.still && i.ex.length && i.ex[0].theirs ? `<span class="oth">${i.ex[0].by ? esc(i.ex[0].by) : 'Another brand'}’s ad</span>` : ''}</div><b>${say(i)}</b><small><span>${only || !B.products[i.p] ? maker(i) : esc(B.products[i.p].name)}</span>${shotsOf(i) && !((only || !B.products[i.p]) && i.ex.length && i.ex[0].theirs) ? `<span class="ns">${shotsOf(i)}</span>` : ''}</small></a>`; };
const pack = (p, img) => `<span class="pk ${p && p.wide ? 'w' : ''}">${img || p ? `<img src="${M(img || p.img)}" alt="">` : I(ic.cam)}</span>`;
/** Phone: the bottom bar. Tablet: a rail. Laptop: the side menu. `deep` hides it on a phone, where the bottom belongs to one button. */
function nav(n, s = slug, deep = '') {
  const x = X[s], ks = Object.keys(x.products), k = x.products[filter[s]] ? filter[s] : ks[0], to = p => `#/${s}/${p}`, d = cache[s] && cache[s].discord;
  return `<nav class="tabs ${deep}" aria-label="Hub"><img class="nlogo" src="${M(x.logo)}" alt="">${[['week', 'This week', 'week'], ['ideas', 'Ideas', 'ideas'], ['product/' + k, x.tab, ks.length > 1 ? 'prod' : x.icon || 'belt'], ['winners', 'Winners', 'win']]
    .map((t, i) => `<button type="button" data-go="${to(t[0])}" ${i === n ? 'aria-current="page"' : ''}>${I(ic[t[2]])}<span>${esc(t[1])}</span></button>`).join('')}
    <a class="nsend" href="${to('send')}" ${n === 4 ? 'aria-current="page"' : ''}>${I(ic.up)}<span>Send a video</span></a><span class="nfoot">${d ? `<a href="${esc(d)}" target="_blank" rel="noopener">Discord</a>` : ''}${cache[s] && !cache[s].off ? '<button type="button" data-new>New here?</button>' : ''}</span></nav>`;
}
/** "Mondays at 5:00 pm Central" reads "Today at ..." on a Monday. */
const callWhen = w => { const d = new Date().toLocaleDateString('en-US', { weekday: 'long', timeZone: 'America/Chicago' }); return w.startsWith(d + 's at') ? w.replace(d + 's', 'Today,').replace('Today, at', 'Today at') : w; };
const long = s => (String(s).length > 84 ? ' long' : '');
const still = (i, x, n) => (x[3] ? M(x[3][0] + '.jpg') : x[2] != null && i.v ? M(`t-${i.key}-${n}.jpg`) : '');
const frame = (i, x, n) => { const s = still(i, x, n); return `<span class="fr">${s ? `<img src="${s}" alt="">` : `<span class="num">${n + 1}</span>`}</span>`; };

/** The opening look while filming: the first shot that exists in the clip. */
const firstLook = i => { const k = i.shots.findIndex(x => x[2] != null); return k < 0 ? [i.s] : [i.shots[k][2], k]; };

/** The ideas in one filter, ours with a clip first: they have the shots marked in the video. */
const listOf = p => { const f = B.filters.find(x => x.k === p); const wk = i => (B.week.includes(i) ? 0 : 1); return f ? [...f.ids].sort((a, b) => wk(a) - wk(b) || !B.ideas[a].v - !B.ideas[b].v || !B.ideas[a].shots.length - !B.ideas[b].shots.length) : p === 'saved' ? saved() : B.week; };
const byOf = i => (i.v ? `${esc(i.by)} for ${esc(B.name)}` : !i.ex.length ? 'No example video yet. Yours could be the first.' : i.ex[0].theirs ? `Example from ${esc(i.ex[0].by || 'another brand')}. Make yours with ${esc(B.name)}.` : `${esc(i.ex[0].by) || 'A creator'} for ${esc(B.name)}`);

/* One idea, in three pieces. A phone stacks them, a tablet sets the video beside the words, a laptop also shows them beside the list. */
/* The one video player: tap to play, drag the line, sound in the corner. */
const video$ = (attrs, bar) => `<video ${attrs} playsinline></video><button type="button" class="tapvid" data-toggle aria-label="Pause"></button><span class="mid-play" hidden>${I(ic.play, 28)}</span><p class="vmsg" role="status" hidden>This video will not play right now.</p>`;
const mute$ = () => `<button type="button" class="round" data-mute aria-label="Turn sound on">${I(ic.mute)}</button>`;
const scrub$ = () => `<div class="scrub" role="slider" tabindex="0" aria-label="Video position" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0"><span class="tr"></span><span class="fl"></span><span class="hn"></span></div><div class="now"><span class="m t">0:00</span><span class="m d"></span></div>`;
const player$ = (id, lead) => { const i = B.ideas[id], has = i.v || i.ex.length;
  return `<div class="play dark">${has ? `<div class="big ${i.v ? '' : 'theirs'}">${video$(`data-player="${id}" ${i.top ? `style="object-position:50% ${i.top}"` : ''} ${i.img ? `poster="${M(i.img)}"` : ''} data-start="${i.s}" loop preload="auto"`)}` : `<div class="nobig"${B.products[i.p] ? ` style="--t:${B.products[i.p].tint}"` : ''}><p class="nov">${B.products[i.p] ? `<img src="${M(B.products[i.p].img)}" alt="">` : I(ic.cam, 30)}<span>No example yet. Yours could be the first.</span></p>`}
  <div class="bar">${lead}${has ? mute$() : ''}</div></div>
  ${has ? scrub$() : ''}</div>`; };
/** Some ideas open on a move and say the line in a later shot: then it is "your line", not the first thing. */
const lineLab = i => (!i.spoken ? 'Film this' : i.shots.findIndex(x => /\bsay the line\b/i.test(x[1])) > 0 ? 'Your line' : 'Say this first');
const words$ = (id, h) => { const i = B.ideas[id], p = B.products[i.p]; line = lineOf(id);
  return `<div class="body"><div class="tell"><div class="lab"><span>${lineLab(i)}</span>${i.c.length > 1 ? `<button type="button" data-line="${id}">${I(ic.swap, 17)}Another line</button>` : ''}</div><${h} class="first-line${long(i.c[line])}">${i.spoken ? q(i.c[line]) : esc(i.t)}</${h}><div class="held">${tag(B.hold(i.c[line]))}</div>${i.about ? `<p class="about">${esc(i.about)}</p>` : ''}${i.shots.length && !wide.matches ? `<p class="first1"><b>Shot 1 of ${i.shots.length}:</b> ${esc(i.shots[0][0])}. <span>${esc(i.shots[0][1])}</span></p>` : ''}<p class="by">${byOf(i)}${i.ex.length && i.ex[0].theirs ? ' Copy the shots, not the words on their screen.' : ''}</p>${dealt.has(id) && h === 'h1' ? `<button type="button" class="quiet another" data-another>${I(ic.deal, 19)}Pick another</button>` : ''}</div>
  ${i.shots.length ? `<ol class="shots">${i.shots.map((x, n) => { const c = `${frame(i, x, n)}<span><b>${esc(x[0])}</b><small>${esc(x[1])}${x[4] ? ` Then say: ${q(x[4])}` : ''}</small>${x[2] != null ? `<span class="m">See it at ${T(x[2])}</span>` : ''}</span>`; return `<li>${x[2] != null ? `<button type="button" class="shot" data-at="${x[2]}">${c}</button>` : `<div class="shot">${c}</div>`}</li>`; }).join('')}</ol>` : ''}
  ${p ? `<div class="know"><div class="panel"><a class="row" href="${L('product/' + i.p)}">${pack(p)}<span><b>${esc(p.name)}</b><small>What to say, what to skip</small></span>${I(ic.go, 18)}</a></div>${h === 'h1' && wide.matches && p.instead ? `<dl class="words"><div><dt>Say</dt><dd class="yes">${esc(p.instead)}</dd></div><div><dt>Skip</dt><dd class="no">${neverOf(p)}</dd></div></dl>` : ''}</div>` : ''}</div>`; };
/** Filming is a phone job, so a laptop hands the idea over with a code. A tablet can sit beside the phone and show the shots. */
const neverOf = p => p.never.map(x => esc(x[0].toUpperCase() + x.slice(1)) + (/^results in/i.test(x) ? ', even though it’s on the tin.' : '.')).join(' ');
const act$ = id => { const i = B.ideas[id], s = saved().includes(id);
  return `<div class="act"><button type="button" class="quiet" data-save="${id}" aria-pressed="${s}">${s ? 'Saved' : 'Save'}</button>${i.hold ? `<span class="wait-btn">Don’t film this one yet</span>` : `${wide.matches ? `<a class="quiet" href="${L('send/' + id)}">Send a video</a>` : ''}${desk.matches && mouse.matches ? `<button type="button" class="go" data-phone="${id}">${I(ic.phone, 19)}Film on your phone</button>` : `<a class="go" href="${L('film/' + id + '/0')}">Film this one</a>`}`}</div>`; };
const peekOf = id => `${player$(id, `<a class="round" href="${L('idea/' + id)}" aria-label="Open this idea" title="Open this idea">${I(ic.open, 19)}</a>`)}<div class="read">${words$(id, 'h2')}</div>${act$(id)}`;

/* ---------- a video from this computer: watched here, sent on TRYBE. It never leaves the page. ---------- */
let mine = null;
const dropMine = () => { if (mine) URL.revokeObjectURL(mine.url); mine = null; };
const drop$ = () => { if (mine && mine.slug !== slug) dropMine(); const pick = (c, t) => `<label class="${c}"><input type="file" accept="video/*,.mov,.mp4" class="sr" data-file>${t}</label>`;
  return mine ? `<div class="mine big">${video$('data-player="mine" data-start="0" preload="auto"')}<div class="bar">${mute$()}</div></div>${scrub$()}<p class="fn"><b>${esc(mine.name)}</b><span class="fm" role="status">${esc(mine.note || '')}</span></p>${pick('quiet', 'Choose another')}`
    : pick('dz', `${I(ic.play, 18)}<span>Watch it here first<small>This does not send it.</small></span><b>Choose a file</b>`); };
function take(f) {
  if (!f) return;
  if (!/^video\//.test(f.type) && !/\.(mov|mp4|m4v|webm)$/i.test(f.name)) return toast('That is not a video file.');
  dropMine();
  mine = { slug, url: URL.createObjectURL(f), name: f.name, note: '' };
  const box = $('.drop'); if (box) { box.innerHTML = drop$(); measure(); $$('[data-player]', box).forEach(player); } else { const a = partsOf(location.hash), on = $('[data-peek][aria-current]'), id = a[1] === 'idea' || a[1] === 'film' ? a[2] : on ? on.dataset.shot : ''; location.hash = L('send' + (id && B.ideas[id] && !B.ideas[id].hold ? '/' + id : '')); }
}
/** Length and shape, the two things a creator can fix before they send. */
function measure() {
  const v = $('.mine video'); if (!v) return; const put = t => { mine.note = t; const e = $('.fm'); if (e) e.textContent = t; };
  const cannot = () => put('This browser can’t play it. Watch it on your phone before you send it.');
  v.addEventListener('loadedmetadata', () => { if (!v.videoWidth) return cannot(); v.parentNode.classList.toggle('flat', v.videoWidth > v.videoHeight); const d = v.duration, n = B.len; put(`${isFinite(d) ? T(d) + ' long.' : ''}${n && isFinite(d) && (d < n[0] - 1 || d > n[1] + 1) ? ` Aim for ${n[0]} to ${n[1]} seconds.` : ''}${v.videoWidth > v.videoHeight ? ' This one is sideways. Film it with your phone upright.' : ''}`); });
  v.addEventListener('error', cannot);
}
const faults = new Set(), faultList = () => [...faults].sort((a, b) => a - b).map(k => B.fix[k]).filter(Boolean), redoWord = () => (faults.size ? `${faults.size === 1 ? 'Fixed' : faults.size === 2 ? 'Both fixed' : `All ${faults.size} fixed`}. ${wide.matches ? 'Next' : 'Send it again'}` : 'Pick what the note says');
/** The brand reads the notes on TRYBE to know which idea and line it was. */
const note$ = id => { const i = B.ideas[id]; if (!B.note) return ''; const t = i.own ? 'My own idea' : `${i.t.replace(/[.!]$/, '')}${i.c.length > 1 ? `, line ${lineOf(id) + 1}` : ''}`; return `<div class="nt"><span>Put this in the notes on ${esc(B.platform)}<b>${esc(t)}</b></span><button type="button" class="quiet" data-copy="${esc(t)}">Copy</button></div>`; };
/** One last look: only what a creator can still fix. The shots were just filmed, so nobody is asked about them again. */
const look$ = i => `<ul class="ticks was lookl">${[...(i.draft && i.shots.length ? [`${i.shots[0][0]} in the first 2 seconds`] : i.own ? B.check.slice(0, 2) : B.check.slice(1, 2)), 'Captions on, no music', 'Ends with "Tap the link"', ...(B.len ? [`About ${B.len[0]} to ${B.len[1]} seconds long`] : [])].map(c => `<li><i></i><span>${esc(c)}</span></li>`).join('')}</ul>`;
/** For somebody who has never edited. */
const how$ = i => `<details class="howto"${desk.matches ? " open" : ""}><summary>How to add captions${i.shots.length > 1 ? ' and join shots' : ''}${I('<path d="M6 9l6 6 6-6"/>', 18)}</summary><ol>${['Open a free video app, like Edits or CapCut.', ...(i.shots.length > 1 ? ['Add your video. Filmed in pieces? Add them in order.'] : ['Add your video.']), 'Trim the start, so it opens right on the action.', 'Turn on captions. The app writes them for you.', 'Save it with no watermark.'].map((x, k) => `<li><b class="m">${k + 1}</b>${x}</li>`).join('')}</ol></details>`;
const sendBtn = id => `<a class="go" data-send="${id}" ${B.submit ? `href="${esc(B.submit)}" target="_blank" rel="noopener"` : 'href="#"'}>${wide.matches ? 'Open' : 'Send it on'} ${esc(B.platform)}</a>`;

/* ---------- screens ---------- */
const V = {
  week() {
    const S = sent(), K = wide.matches ? B.clipWide : B.clip, n = Object.keys(S).length, left = B.count - n, w = B.winners[0], c = B.call, WORD = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
    const h = !n ? B.title : left ? `${WORD[left] || left} more ${B.due ? 'due ' + B.due : 'to go'}` : `${B.count === 1 ? 'Sent' : B.count === 2 ? 'Both sent' : `All sent`}. Thank you.`;
    const next = B.slots.find((s, k) => !(k in S));
    const mineAll = made(), old = mineAll.filter(x => x.w !== B.weekOf), row = inRow(), now = mineAll.some(x => x.w === B.weekOf);
    const yours = old.length ? `<section class="yours"><h2>${row > 1 || (now && row) ? `${row} week${row > 1 ? 's' : ''} in a row` : row ? 'Make it 2 in a row' : 'Your videos'}</h2><div class="film3">${mineAll.slice(-(4 - Math.min(1, left))).map(x => `<span class="yv">${own$(x)}</span>`).join('')}${left ? '<span class="yv gap">This week</span>' : ''}</div>${B.submit ? `<a class="do" href="${esc(B.submit)}" target="_blank" rel="noopener">See ${now ? 'your' : 'last week’s'} videos on ${esc(B.platform)}</a>` : ''}</section>` : '';
    const fresh = firstWeek() && !n && B.count > 0 && !old.length, still = left > 0, wi = w && w.idea && B.ideas[w.idea] && !B.ideas[w.idea].hold ? w.idea : '';
    const by = w ? (/^\S+ \S\.$/.test(w.n) ? w.n.split(' ')[0] : w.n) : '';
    const top = !B.count ? h : n ? h : w ? (w.ad ? `${by} won. Your turn.` : `We loved ${by}’s. Your turn.`) : B.title;
    const wv = w && ((!wide.matches && w.phone) || w.v), src = w ? (wv ? `data-clip="${M(wv)}.mp4"` : `data-hero="${esc(w.ad)}"`) : `data-clip="${M(K.v)}.mp4"`, poster = w ? (wv ? `${M(wv)}.jpg` : w.thumb) : '';
    // Two more of this week's ideas play behind the winner. A phone gets the winner alone.
    const side = wide.matches ? [...new Set([...B.week, ...Object.keys(B.ideas)])].filter(x => B.ideas[x] && B.ideas[x].v && !B.ideas[x].hold && !(w && B.ideas[x].v === w.v)).slice(0, 2) : [];
    const word = left < 1 ? 'none' : ['', 'one', 'two', 'three', 'four', 'five', 'six'][left] || String(left), first = L('ideas/' + (multi() && next && B.products[next.p] ? next.p : 'week'));
    const lineup = B.week.filter(x => (n || x !== wi) && !B.ideas[x].hold), picks = [wi, ...lineup.filter(x => x !== wi)].filter(Boolean);
    // An idea on hold leaves a gap in the row. Fill it with another one that is ready to film.
    for (const x of Object.keys(B.ideas)) { if (lineup.length >= Math.min(4, B.week.length)) break; const i = B.ideas[x]; if (!lineup.includes(x) && (n || x !== wi) && !i.hold && i.v) lineup.push(x); }
    if (!n && wi && lineup.length < 4) lineup.push(wi);
    const minis = B.slots.map((s, k) => {
      const p = B.products[s.p], own = !multi() && !(k in S) && picks[k] && B.ideas[picks[k]], name = own ? say(own) : esc(s.n || (p && p.name) || `Video ${k + 1}`), im = (own && (own.still || own.img)) || s.img || (p && p.img), box = `<span class="mb ${own ? 'ph' : ''} ${p && p.wide ? 'w' : ''}">${im ? `<img src="${M(im)}" alt="">` : I(ic.cam, 20)}${k in S ? `<span class="ck">${TICK(12)}</span>` : ''}</span>`;
      return k in S ? `<div class="mini done ${cheer === k ? 'land' : ''}">${box}<span><b>${name}</b><button type="button" class="undo" data-undo="${k}" aria-label="Not sent yet, put ${name} back">Sent. Undo</button></span></div>`
        : `<a class="mini slot" href="${L(own ? 'idea/' + picks[k] : 'ideas/' + (multi() && p ? s.p : 'week'))}">${box}<span><b>${name}</b><small>To film</small></span></a>`;
    }).join('');
    const twist = still && !n && w && w.twist && wi ? w.twist : '', ask = B.ask || 'Pick an idea and film it your way.';
    // A phone gets the first thing to do. The rest is on the idea itself.
    const askHtml = t => { const m = /^(.{40,}?), then (.+)\.$/.exec(t); return m ? `${esc(m[1])}<span class="lt">, then ${esc(m[2])}</span>.` : esc(t); };
    const again = (store.get(slug + ':again') || {}).w === B.weekOf;
    const more = B.winners.slice(1).filter(x => x.why || x.thumb)[0];
    const duo = B.noAds && !n && !again && still ? '' : `<section class="duo ${n || again ? '' : 'bare'}">${n || again ? `<div class="minis">${minis}</div>` : ''}${again ? `<div class="re">${TICK(14)}<span><b>New version sent.</b> The answer comes on ${esc(B.platform)}.</span></div>` : ''}${still ? '' : '<p class="when">New ideas go up every Monday.</p>'}<div class="also"><a class="already snd" ${left ? '' : 'hidden'} href="${L('send')}">${I(ic.up, 20)}<span>Already filmed? <b>Send a video</b></span></a>${B.fix.length && (n || again) ? `<a class="already" href="${L('fix')}">${I(ic.swap, 20)}<span>One sent back? <b>Fix it</b></span></a>` : ''}</div>${B.noAds ? '' : '<div class="pay p3"><span class="s3" aria-hidden="true"><i>1</i><i>2</i><i>3</i></span><p><b>Next goal: get 3 running at once. Then we set aside ad money just for yours.</b> Approved videos can run as our ads on Facebook and Instagram.</p></div>'}</section>`;
    const helps = [B.fix.length && !n && !again && ['swap', 'Got one sent back?', 'See what the note means', L('fix')], c.join && ['cam', 'Creator call', esc(callWhen(c.when)) || 'Every week', c.join, 1], c.rec && ['play', 'Missed the call?', 'Watch the last one', c.rec, 1], B.discord && ['chat', 'Stuck? Ask us', 'We answer on Discord', B.discord, 1]].filter(Boolean);
    return `${nav(0)}<main class="week"><div class="top">${logo()}<span class="tr2"><button type="button" data-new>New here?</button>${B.submit || left ? `<a class="hsend" href="${L('send')}">${I(ic.up, 18)}Send</a>` : ''}</span></div>
  ${B.count ? `<section class="hero dark ${side.length ? '' : 'solo1'}"><div class="fan">${side.map((x, k) => `<a class="hs s${k}" href="${L('idea/' + x)}" aria-label="${esc(B.ideas[x].t)}"><video data-clip="${M(B.ideas[x].v)}.mp4" data-from="${B.ideas[x].s || 0}" data-span="6" poster="${M(B.ideas[x].img)}" muted playsinline preload="auto" tabindex="-1" aria-hidden="true"></video></a>`).join('')}<div class="hv"><video ${src} data-from="${w ? (!wide.matches && w.from) || 0 : K.s}" data-span="${w ? (!wide.matches && w.len) || 999 : 999}" style="--hp:${(w && w.pos) || '50% 58%'}" poster="${esc(poster)}" muted playsinline preload="auto" aria-label="${esc(w ? `${w.n}, ${w.ad ? 'last week’s winner' : 'one of our favorite videos'}` : K.by)}"></video><span class="hby">${w ? `${I(ic.win, 16)}<span class="lt">${esc(w.n)}</span><span class="st">${w.ad ? 'One of last week’s best ads' : 'One of our favorite videos'}</span>` : `Like ${esc(K.by)}`}</span><button type="button" class="round hplay" data-hplay aria-label="Play">${I(ic.play, 26)}</button><button type="button" class="round" data-hsound aria-label="Turn sound on">${I(ic.mute)}</button></div></div>
  <div class="ht"><h1 style="--c1:${top.length};--n:${Math.max(...top.split(/(?<=\.) /).map(x => x.length))}">${top.split(/(?<=\.) /).map(x => `<span>${esc(x)}</span>`).join(' ')}</h1>${w && !n && B.count ? `<p class="wonp">We picked this as one of ${w.ad ? 'last week’s best ads' : 'our favorite videos'}.</p>` : ''}${still ? `<p class="job"><b>${n ? `${word[0].toUpperCase() + word.slice(1)} more to film.` : fresh ? `Aim for ${word} video${left > 1 ? 's' : ''} ${B.due ? `by ${esc(B.due)}` : 'this week'}.` : `${word[0].toUpperCase() + word.slice(1)} video${left > 1 ? 's' : ''} ${B.due ? `by ${esc(B.due)}` : 'this week'}.`}</b> ${twist ? `${esc(twist)} ${esc(ask[0].toLowerCase())}${askHtml(ask.slice(1))}` : askHtml(ask)}</p>` : `<p class="job">We watch every video. ${esc(B.platform)} tells you if it is approved or needs a change.</p>`}
  <p class="pay"><b>${B.pay ? `<span class="lt">You earn commission. </span><span class="lt">Standard rate: ${esc(B.pay)} of each sale.</span><span class="st">You earn ${esc(B.pay)} of each sale (standard rate).</span>` : earn()}</b></p>
  <div class="pickb">${still ? `<a class="go" href="${wi && !n ? L('idea/' + wi) : first}">${wi && !n ? 'Make your version' : n ? 'Pick the next idea' : 'Pick an idea'}</a>${B.week.length ? `<button type="button" class="quiet deal" data-deal>${I(ic.deal, 20)}Another idea</button>` : ''}` : `<a class="go" href="${L('winners')}">See the winners</a>`}</div>
  ${B.noAds ? '' : `<p class="pay p2">${LIVE}</p>`}</div></section>
  ${n ? duo : ''}` : `<header class="lead"><h1>${esc(h)}</h1></header>`}${yours}
  ${lineup.length ? `<section class="sec first-sec" data-beat style="--n:${Math.min(5, lineup.length)}"><div class="hd"><h2>Ideas to film${B.count && !n ? `<small>You’ve sent 0 of ${B.count}</small>` : ''}</h2><a href="${L('ideas/week')}">See all</a></div><div class="rail">${lineup.map(i => card(i, '', !multi()).replaceAll('loading="lazy"', 'fetchpriority="high"')).join('')}</div></section>${B.count && !n ? duo : ''}`
    : `<section class="sec"><h2>Ideas for this week</h2><div class="none"><b>New ideas are on the way</b><p>They go up every Monday.</p></div></section>`}
  <div class="trio ${more && B.trick ? '' : 'one'}">${more ? `<section class="won2 dark"><div class="wv">${more.v ? `<video data-clip="${M(more.v)}.mp4" data-from="0" data-span="999" poster="${M(more.v)}.jpg" muted playsinline preload="none" tabindex="-1" aria-hidden="true"></video>` : more.thumb ? `<img src="${esc(more.thumb)}" alt="" data-drop>` : `<span class="nopic">${I(ic.win, 26)}</span>`}</div><div class="wt"><span class="wl">${I(ic.win, 16)}Also won last week</span><h2>${esc(more.n)}</h2><p>${esc(more.why || '')}</p>${more.idea && B.ideas[more.idea] && !B.ideas[more.idea].hold ? `<a class="quiet" href="${L('idea/' + more.idea)}">Make your version</a>` : `<a class="quiet" href="${L('winners')}">See the winners</a>`}</div></section>` : ''}${B.trick ? `<section class="trick2 ${B.trick.v ? '' : 'plain'}">${B.trick.v ? `<div class="tv"><video data-clip="${M(B.trick.v)}.mp4" data-from="${B.trick.from}" data-span="${B.trick.len}" poster="${M(B.trick.img)}" style="object-position:${B.trick.pos}" muted playsinline preload="none" tabindex="-1" aria-hidden="true"></video>${B.trick.sticker ? `<span class="cmt" aria-hidden="true"><i>${I(ic.chat, 18)}</i><span><small>Example comment</small>${esc(B.trick.sticker)}</span></span>` : ''}</div>` : ''}<div class="tt"><h2>Trick of the week</h2><b>${esc(B.trick.t)}</b><p>${esc(B.trick.how)}</p></div></section>` : ''}</div>
  ${helps.length ? `<section class="helps" aria-label="Get help" style="--c:${helps.length}">${helps.map(x => `<a href="${esc(x[3])}" ${x[4] ? 'target="_blank" rel="noopener"' : ''}>${I(ic[x[0]], 22)}<span><b>${x[1]}</b><small>${x[2]}</small></span>${I(ic.next, 18)}</a>`).join('')}</section>` : ''}</main>`;
  },
  ideas(p = 'week', on) {
    const f = B.filters.find(x => x.k === p);
    if (!f && p !== 'saved') p = 'week';
    filter[slug] = p;
    const list = listOf(p), side = desk.matches && list.length > 0;
    // Room to spare on a bigger screen: more to choose from under this week's. Not the gift ideas, and nothing on hold.
    const more = p === 'week' && wide.matches && list.length ? Object.keys(B.ideas).filter(x => !list.includes(x) && !B.ideas[x].hold && !/gift/i.test(B.ideas[x].sec)).sort((a, b) => !B.ideas[a].v - !B.ideas[b].v || !B.ideas[a].ex.length - !B.ideas[b].ex.length).slice(0, 8) : [];
    if (![...list, ...more].includes(on)) on = list[0];
    const put = (i, n) => card(i, n === 0 && B.ideas[i].v ? 'first' : '', !!f || !multi(), side && (i === on ? 2 : 1));
    const pick = (k, l, n) => `<a href="${L('ideas/' + encodeURIComponent(k))}" data-swap ${k === p ? 'aria-current="true"' : ''}>${esc(l)}<span class="n">${n}</span></a>`;
    const keep = pick('saved', 'Saved', saved().length);      // many filters scroll: on a bigger screen Saved stays in sight
    return `${nav(1)}<main class="ideas ${side ? 'pair' : ''}"><div class="lst"><header class="lead t"><h1>Ideas</h1>${logo(B.logoW * .82)}</header><nav class="filters" aria-label="Filter">${pick('week', 'This week', B.week.length)}${wide.matches ? keep : ''}${B.filters.map(x => pick(x.k, x.name, x.ids.length)).join('')}${wide.matches ? '' : keep}</nav>${list.filter(x => !B.ideas[x].hold).length > 1 ? `<button type="button" class="quiet deal" data-deal>${I(ic.deal, 20)}Pick one for me</button>` : ''}
  ${list.length ? `<div class="grid">${list.map(put).join('')}</div>${more.length ? `<h2 class="mh">More ideas</h2><div class="grid">${more.map(x => put(x, 1)).join('')}</div>` : ''}`
    : p === 'saved' ? `<div class="empty"><h2>Nothing saved yet</h2><p>Open an idea and ${tap().toLowerCase()} Save. It stays on this ${device()}.</p><a class="go" href="${L('ideas/week')}">See this week’s ideas</a></div>`
      : `<div class="empty"><h2>New ideas are on the way</h2><p>They go up every Monday.</p></div>`}</div>${side ? `<aside class="peek" aria-label="Preview">${peekOf(on)}</aside>` : ''}</main>`;
  },
  product(k) {
    const ks = Object.keys(B.products), solo = ks.length < 2; if (!B.products[k]) k = ks[0];
    if (filter[slug] !== 'saved') filter[slug] = k;
    const p = B.products[k], all = solo ? B.week : Object.keys(B.ideas).filter(i => B.ideas[i].p === k).sort((a, b) => !B.ideas[a].v - !B.ideas[b].v);
    const n = all.length, from = /\/idea\//.test(last) ? last : '', to = L('ideas/' + (solo || p.soldOut || !n ? 'week' : k));
    const sayRow = s => `<div class="say ${s.img ? '' : 'nop'} ${B.hold(s.c) ? 'held' : ''}">${s.img ? `<img class="ph" src="${M(s.img)}" alt="" loading="lazy">` : ''}<div><b>${q(s.c)}</b>${tag(B.hold(s.c))}<p>${B.hold(s.c) ? `Waiting on ${esc(B.hold(s.c))}. Don’t film it for now.` : esc(s.do)}</p>${s.src[1] ? `<a class="src" href="${esc(s.src[1])}" target="_blank" rel="noopener">${esc(s.src[0])}</a>` : `<span class="src">From ${esc(s.src[0])}</span>`}</div></div>`;
    const notyet = p.say && !p.soldOut && p.say.some(s => B.hold(s.c)) ? `<section class="sec notyet"><h2>Not yet</h2>${p.say.filter(s => B.hold(s.c)).map(sayRow).join('')}</section>` : '';
    // Ideas with footage to copy lead. A row of the same package shot helps nobody.
    const ready = all.filter(x => !B.ideas[x].hold), seen = ready.filter(x => B.ideas[x].v || B.ideas[x].img || B.ideas[x].still), shown = (seen.length > 3 ? seen : seen.length > 2 ? [...seen, ...ready.filter(x => !seen.includes(x)).slice(0, 1)] : [...ready, ...all.filter(x => B.ideas[x].hold)]).slice(0, 8);
    const words = p.say && !p.soldOut ? `<section class="sec"><h2>Words to use</h2><dl class="words"><div><dt>Say</dt><dd class="yes">${esc(p.instead)}</dd></div><div><dt>Skip</dt><dd class="no">${neverOf(p)}</dd></div></dl></section>` : '';
    return `${nav(2)}<main class="product"><div class="top ${from ? 'hasbk' : ''}">${from ? `<a class="bk" href="${esc(from)}">${I(ic.back)}Back to the idea</a>` : logo()}<button type="button" data-new>New here?</button></div>
  <div class="pl">${solo ? '' : `<div class="seg" role="group" aria-label="Product">${ks.map((x, i) => `<button type="button" data-spin="${i}" aria-pressed="${x === k}">${esc(B.products[x].name)}</button>`).join('')}</div>`}
  <div class="stage ${solo ? (p.wide ? 'solo' : 'solo tall') : ''}" data-k="${k}" style="--t:${p.tint}">${ks.map(x => `<div class="tin"><img src="${M(B.products[x].img)}" alt="${esc(B.products[x].name)}"></div>`).join('')}</div>
  <header class="intro"><h1>${esc(p.name)}</h1><p class="for">${esc(p.who)}</p><p class="what">${esc(p.what)}</p>${p.soldOut ? '<p class="out">Sold out right now. Film the other two first.</p>' : ''}<a class="go wide" href="${to}">${p.soldOut || !n ? 'See this week’s ideas' : n === 1 ? 'See 1 idea' : `See ${n} ideas`}</a></header>${wide.matches ? words : ''}</div>
  <div class="pr">${p.say && !p.soldOut ? `<section class="sec"><h2>What to say</h2>${p.say.filter(s => !B.hold(s.c)).map(sayRow).join('')}</section>
  ${wide.matches ? '' : words}
  <section class="sec"><h2>${p.demo ? esc(p.demo.t) : 'See it done'}</h2>${p.demo ? `<div class="demo dark"><div class="vid"><video src="${M(p.demo.v)}.mp4" poster="${M(p.demo.img)}" playsinline preload="metadata"></video><button type="button" class="round" data-play aria-label="Play">${I(ic.play)}</button></div><div class="moments">${p.demo.m.map(m => `<button type="button" data-at="${m[0]}"><span class="m">${T(m[0])}</span>${esc(m[1])}</button>`).join('')}</div></div>` : `<div class="none"><b>No ${esc(p.name)} video yet</b><p>Yours could be the one we show here.</p></div>`}</section>` : ''}</div>
  ${notyet || ''}
  ${p.say && !p.soldOut && n ? `<section class="sec more" style="--n:${Math.max(4, Math.min(5, shown.length))}"><div class="hd"><h2>Ideas to film</h2>${n > 1 ? `<a href="${to}">All ${n}</a>` : ''}</div><div class="rail">${shown.map(i => card(i, '', 1)).join('')}</div></section>` : ''}</main>`;
  },
  idea(id) {
    const i = B.ideas[id]; if (!i) return V.gone(); if (i.own) return V.send();
    const has = i.v || i.ex.length, home = [filter[slug] || 'week', 'week', ...B.filters.map(f => f.k)].find(k => listOf(k).includes(id)), all = home ? listOf(home) : [], at = all.indexOf(id), step = (k, l, c) => (all[k] && at >= 0 ? `<a class="round" data-step="${c}" href="${L('idea/' + all[k])}" aria-label="${l}" title="${l}">${I(ic[c])}</a>` : `<span class="round off">${I(ic[c])}</span>`);
    return `${nav(1, slug, 'deep')}<main class="idea ${wide.matches ? '' : 'dark'} ${has ? '' : 'novid'}">${player$(id, `<button type="button" class="round" data-back aria-label="Back">${I(ic.back)}</button>`)}
  <div class="read">${wide.matches ? `<div class="ihd"><button type="button" class="bk" data-back>${I(ic.back)}Ideas</button>${at >= 0 && all.length > 1 ? `<span class="m">${at + 1} of ${all.length}</span>${step(at - 1, 'Idea before', 'back')}${step(at + 1, 'Next idea', 'next')}` : ''}</div>` : ''}${words$(id, 'h1')}${wide.matches && !has ? `<section class="alt"><h2>These have an example</h2><div class="rail">${B.week.filter(x => x !== id && B.ideas[x].v && !B.ideas[x].hold).slice(0, 4).map(x => card(x, '', !multi())).join('')}</div></section>` : ''}${act$(id)}</div></main>`;
  },
  /** Laptop and tablet: your file on the left, the check on the right. A phone gets the last filming step instead. */
  send(id) {
    const i = B.ideas[id];
    if (!wide.matches && i) return V.film(id, 99);
    if (i && i.hold) return V.idea(id);
    const ps = [...new Set(B.slots.map(s => s.p).filter(Boolean))], ids = [...new Set([...B.week, ...saved()])].filter(x => !B.ideas[x].hold).concat((ps.length ? ps : Object.keys(B.products).filter(k => !B.products[k].soldOut)).map(k => 'own-' + k)), row = (x, tail) => `${B.ideas[x].still || B.ideas[x].img ? `<span class="pk im"><img src="${M(B.ideas[x].still || B.ideas[x].img)}" alt=""></span>` : pack(B.products[B.ideas[x].p])}<span><b>${esc(B.ideas[x].t)}</b><small>${B.ideas[x].own ? esc(B.products[B.ideas[x].p].name) : say(B.ideas[x])}</small></span>${tail}`;
    const which = `<h2>Which idea is it?</h2><div class="panel">${ids.map(x => `<a class="row" href="${L('send/' + x)}">${row(x, I(ic.go, 18))}</a>`).join('')}</div>`, back = B.fix.length ? `<a class="fixl" href="${L('fix')}">Got one sent back? <b>Find what to fix</b></a>` : '';
    if (!wide.matches) return `${nav(-1)}<main class="sendp"><div class="top hasbk"><a class="bk" href="${L('week')}">${I(ic.back)}This week</a></div><header class="lead"><h1>Send a video</h1></header>${which}${back}</main>`;
    return `${nav(4)}<main class="send"><div class="read"><div class="in"><h1>Send a video</h1>
  ${i ? `<div class="sa"><div class="panel chosen"><div class="row">${row(id, `<a class="undo" href="${L('send')}">Change</a>`)}</div></div></div><div class="sb"><h2>1. One last look</h2>${look$(i)}<div class="drop">${drop$()}</div><h2>2. Add it on ${esc(B.platform)}</h2><p class="two2">It opens in a new tab. Add your finished video there. That sends it.</p>${note$(id)}<div class="act">${sendBtn(id)}</div></div><div class="sc">${seen(i) ? `<ol class="cut" style="--c:${Math.min(6, i.shots.length)}">${i.shots.slice(0, 6).map((x, k) => `<li>${frame(i, x, k)}<small>${esc(x[0])}</small></li>`).join('')}</ol>` : ''}${how$(i)}</div>`
    : `<div class="sa">${which}<div class="drop">${drop$()}</div>${back}</div>`}</div></div></main>`;
  },
  film(id, n) {
    const i = B.ideas[id]; if (!i) return V.gone();
    line = lineOf(id); if (i.hold) return V.idea(id);
    const tot = i.shots.length + 2; n = Math.max(i.shots.length ? 1 : 0, Math.min(tot - 1, Math.floor(+n) || 0));
    const end = n === tot - 1; if (end && wide.matches) return V.send(id);
    const sh = i.shots[n - 1], first = i.c[line] || i.c[0];
    const clip = (f, k) => (i.v ? `<video class="clip" data-clip="${M(i.v)}.mp4" data-from="${f}" ${k != null && i.shots[k][5] ? `data-span="${i.shots[k][5][1]}" style="--pf:${i.shots[k][5][0]}"` : ''} poster="${M(k == null ? i.img : `t-${i.key}-${k}.jpg`)}" muted playsinline preload="auto" aria-label="${esc(i.by)}"></video>` : k != null && still(i, i.shots[k], k) ? `<img class="clip" src="${still(i, i.shots[k], k)}" alt="">` : '');
    const ex = !i.v && i.ex.length && i.ex[0].file ? `<figure class="exf"><video class="clip" data-clip="${esc(API + i.ex[0].file)}" data-from="0" data-all muted playsinline preload="auto" aria-hidden="true"></video><figcaption>${maker(i)}. Copy the shot, not their words.</figcaption></figure>` : '';
    return `<main class="film dark"${i.pos ? ` style="--pf:${i.pos}"` : ''}><div class="top"><a href="${L(i.own ? 'send' : 'idea/' + id)}" data-close-film aria-label="Close">${I(ic.x)}</a><span>${esc(i.t)}</span>${wide.matches ? `<button type="button" data-phone="${id}">${I(ic.phone, 19)}On your phone</button>` : '<span class="sp"></span>'}</div>
  ${i.shots.length && !end ? `<ol class="strip" aria-label="Your shots">${i.shots.map((x, k) => { const s = still(i, x, k); return `<li class="${k + 1 < n ? 'got' : k + 1 === n ? 'cur' : ''}">${s ? `<img src="${s}" alt="">` : `<span class="num">${k + 1}</span>`}${k + 1 < n ? `<span class="ck">${TICK(11)}</span>` : ''}</li>`; }).join('')}</ol>` : ''}
  <div class="mid">${n === 0 ? `${clip(...firstLook(i)) || ex}<div class="tx"><p class="k">${lineLab(i)}</p><h1 class="line${long(first)}">${i.spoken ? q(first) : esc(i.t)}</h1>${i.spoken ? '' : i.about ? `<p class="tip">${esc(i.about)}</p>` : ''}<p class="tip">${wide.matches ? `Film on your phone. Keep this ${device()} next to it for the shots.` : `Film with your phone’s camera, then come back ${i.shots.length ? 'for the next shot' : 'to check it'}.`}</p></div>`
    : end ? `${seen(i) ? `<div class="cut" style="--c:${Math.min(6, i.shots.length)}">${i.shots.slice(0, 6).map((x, k) => frame(i, x, k)).join('')}</div>` : ''}<h1>One last look</h1>${look$(i)}${how$(i)}${note$(id)}`
      : `${sh[2] != null && i.v ? clip(sh[2], n - 1) : still(i, sh, n - 1) ? `<img class="clip" src="${still(i, sh, n - 1)}" alt="">` : ex}<div class="tx"><p class="k">Shot ${n} of ${i.shots.length}</p><h1 class="${long(sh[0])}">${esc(sh[0])}</h1>${i.spoken && (/\bsay the line\b/i.test(sh[1]) || (n === 1 && !/\bsays?(?: \w+)?:/i.test(sh[1]) && !i.shots.some(x => /\bsay the line\b/i.test(x[1])))) ? `<p class="saythis">${q(first)}</p>` : ''}<p class="tip">${esc(sh[1])}</p>${sh[4] ? `<p class="saythis"><small>Say this last</small>${q(sh[4])}</p>` : ''}${n === 1 ? `<p class="camtip">${I(ic.cam, 18)}${wide.matches ? `Film on your phone, held upright. Keep this ${device()} next to it.` : `${i.grab ? `Grab ${esc(i.grab)}. ` : ''}Open your camera app, film this upright, then come back.${B.len ? ` About ${B.len[0]} to ${B.len[1]} seconds in all.` : ''} After that, you join the shots and add captions in a free app.`}</p>` : ''}</div>`}</div>
  ${end ? `<p class="says">Opens ${esc(B.platform)}. Add your video there. That sends it.</p>` : ''}<div class="btns">${n > (i.shots.length ? 1 : 0) && !i.own ? `<a class="quiet" data-step href="${L(`film/${id}/${n - 1}`)}">Back</a>` : ''}${end ? sendBtn(id) : `<a class="go" data-step href="${L(`film/${id}/${n + 1}`)}">${n === 0 ? (tot > 2 ? 'Go to shot 1' : 'Filmed it') : n === tot - 2 ? 'All filmed' : 'Next shot'}</a>`}</div></main>`;
  },
  winners() {
    return `${nav(3)}<main class="winners"><header class="lead t"><div><h1>Winners</h1><p class="wk">Creator videos we picked as ${ran() ? 'last week’s best ads' : 'our favorites'}.</p></div>${logo(B.logoW * .82)}</header>${B.winners.length ? B.winners.filter((w, k) => w.why || !B.winners.some(x => x.why)).map(w => `<article class="win"><div class="vid ${w.v ? '' : 'wait'}"><video data-win="${esc(w.ad)}" ${w.v ? `src="${M(w.v)}.mp4"` : ''} ${w.v ? `poster="${M(w.v)}.jpg"` : w.thumb ? `poster="${esc(w.thumb)}"` : ''} playsinline loop preload="metadata"></video><button type="button" class="round" data-play aria-label="Play">${I(ic.play)}</button></div><div class="who"><h2>${esc(w.n)}</h2><span>${esc(w.product)}</span></div>${w.why ? `<p class="why">Why you keep watching</p><p>${esc(w.why)}</p>` : ''}<a class="quiet wide" href="${w.idea ? L('idea/' + w.idea) : L('ideas/week')}">${w.idea ? esc(w.btn || 'Make your version') : 'See this week’s ideas'}</a></article>`).join('') + `<article class="win open"><a class="vid" href="${L('ideas/week')}"><span class="spot">${B.slots.slice(0, 2).map(s => { const p = B.products[s.p]; return s.img || p ? `<img class="${p && p.wide ? 'w' : ''}" src="${M(s.img || p.img)}" alt="">` : ''; }).join('')}</span><b>This spot is open</b><span>New winners go up every Monday.</span><span class="quiet">Pick an idea</span></a></article>${B.winners.some(x => x.why) && B.winners.some(x => !x.why) ? `<div class="alsow"><h2>Also picked last week</h2>${B.winners.filter(x => !x.why).map(w => `<div class="best"><div class="pic">${w.thumb ? `<img src="${esc(w.thumb)}" alt="" data-drop>` : ''}</div><div><b>${esc(w.n)}</b><span>${esc(w.product)}</span></div></div>`).join('')}</div>` : ''}`
      : `<div class="empty"><h2>No winners yet this week</h2><p>Yours could be the first one up here.</p><a class="go" href="${L('ideas/week')}">See this week’s ideas</a></div>`}</main>`;
  },
  /** The good part. Your frame lands in the week, in the brand's color. */
  sent(id) {
    const i = B.ideas[id], S = sent(), n = Object.keys(S).length, left = B.count - n, redo = id === 'redo'; if (!i && !redo) return V.week();
    const N = ['', 'one', 'two', 'three', 'four', 'five', 'six'], row = inRow(), big = redo ? 'Back in.' : left > 0 ? `That’s ${N[n] || n}.` : B.count === 2 ? 'That’s both.' : B.count === 1 ? 'That’s it.' : `That’s all ${N[n] || n}.`;
    const frames = redo ? `<div class="reel one" style="--c:1"><div class="rf in">${own$({ t: 'New version', d: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), img: (store.get(slug + ':again') || {}).img })}<span class="ck">${TICK(16)}</span></div></div>` : `<div class="reel" style="--c:${Math.min(4, B.count)}">${B.slots.map((s, k) => { const x = B.ideas[S[k]]; return k in S ? `<div class="rf in ${cheer === k ? 'land' : ''}">${own$(ownAt(k))}<span class="ck">${TICK(16)}</span></div>` : `<div class="rf"><span>${esc(s.n || B.products[s.p].name)}</span></div>`; }).join('')}</div>`;
    return `<main class="sentp ${!redo && left <= 0 ? 'all' : ''}"><div class="mid">${frames}<h1>${big}</h1><p>${redo || left <= 0 ? '' : `${N[left] ? N[left][0].toUpperCase() + N[left].slice(1) : left} to go${B.due ? ` by ${esc(B.due)}` : ''}. `}We watch every video. ${esc(B.platform)} tells you if it is approved or needs a change.${firstWeek() ? ` ${HEAR}` : ''}</p>${!redo && made().some(x => x.w !== B.weekOf) ? `<div class="film3 run3">${made().slice(-6).map(x => `<span class="yv">${own$(x)}</span>`).join('')}</div>` : ''}${row > 1 ? `<p class="rowp">${row} weeks in a row</p>` : ''}</div><div class="btns">${redo || left > 0 ? `<a class="quiet" href="${L('week')}">Done</a><a class="go" href="${L(left > 0 ? 'ideas/week' : 'winners')}">${left > 0 ? 'Pick the next one' : 'See the winners'}</a>` : `<a class="quiet" href="${L('winners')}">See the winners</a><a class="go" href="${L('week')}">Done</a>`}</div></main>`;
  },
  /** A video came back. TRYBE has the note; this is what each note means and how to fix it. */
  fix() {
    if (!B.fix.length) return V.week();
    return `${nav(-1)}<main class="fix"><div class="top hasbk"><a class="bk" href="${L('week')}">${I(ic.back)}This week</a></div><header class="lead"><h1>Got one sent back?</h1><p class="after">${tap()} what the note on ${esc(B.platform)} says. Fix it in your video, then come back here.</p></header>
  <div class="fx">${B.fix.map((f, k) => `<div class="fc"><button type="button" data-fault="${k}" aria-pressed="${faults.has(k)}"><b>${esc(f[0])}</b><span class="tick">${TICK(17)}</span></button><div class="how">${f[2] ? `<video data-clip="${M(f[2])}.mp4" data-from="${f[3]}" data-span="${f[5] || ''}" muted playsinline preload="metadata" tabindex="-1" aria-hidden="true"></video>` : ''}<p>${esc(f[1])}</p></div></div>`).join('')}</div>
  <div class="fend"><a class="go" data-redo ${wide.matches || !B.submit ? `href="${L('redo')}"` : `data-send="redo" href="${esc(B.submit)}" target="_blank" rel="noopener"`} aria-disabled="${!faults.size}">${redoWord()}</a>${B.discord ? `<a class="quiet" href="${esc(B.discord)}" target="_blank" rel="noopener">Not here? Ask us</a>` : ''}</div></main>`;
  },
  /** The new version of one that came back: only what was wrong gets checked, and it does not count as one of this week's. */
  redo() {
    if (!faults.size) return V.fix();
    if (!wide.matches) return V.fix();
    const body = `<ul class="ticks was">${faultList().map(f => `<li><span class="tick">${TICK(17)}</span><span>${esc(f[4])}</span></li>`).join('')}</ul>`, back = `<a class="fixl" href="${L('fix')}">Something else in the note? <b>Go back</b></a>`;
    return `${nav(4)}<main class="send"><div class="read"><div class="in"><h1>Send it again</h1><div class="sa"><h2>1. What you fixed</h2>${body}<div class="drop">${drop$()}</div></div><div class="sb"><h2>2. Add it on ${esc(B.platform)}</h2><p class="two2">It opens in a new tab. Add the new video there. That sends it.</p><div class="act"><a class="go" data-send="redo" ${B.submit ? `href="${esc(B.submit)}" target="_blank" rel="noopener"` : 'href="#"'}>Open ${esc(B.platform)}</a></div>${back}</div></div></div></main>`;
  },
  gone: () => `${nav(1)}<main><div class="top">${logo()}</div><div class="empty"><h1>That idea came down</h1><p>We swap ideas every week.</p><a class="go" href="${L('ideas/week')}">See this week’s ideas</a></div></main>`,
};
/* These three draw before there is any data, from extras.js alone. */
const early = s => `<div class="top"><img src="${M(X[s].logo)}" width="${X[s].logoW}" alt=""></div>`;
const loadingView = s => { const k = c => `<div class="sk ${c}"></div>`; return `${nav(0, s, 'deep')}<main aria-busy="true"><p class="sr" role="status">Loading</p>${early(s)}<div class="lead">${k('a')}</div>${k('b')}<div class="sec">${k('c')}<div class="rail">${k('d').repeat(3)}</div></div></main>`; };
const errorView = s => `${nav(-1, s, 'deep')}<main>${early(s)}<div class="empty"><h1>This page did not load</h1><p>Check your connection, then try again.</p><button type="button" class="go" data-retry>Try again</button></div></main>`;
const offView = s => `<main class="solo">${early(s)}<div class="empty"><h1>Being set up</h1><p>This hub is not open yet.</p></div></main>`;

/* ---------- moving between screens ---------- */
const partsOf = h => h.slice(2).split('/').map(x => { try { return decodeURIComponent(x); } catch { return ''; } });
const deep = h => /\/(?:idea|film)\/|\/send\/.|\/redo|\/sent/.test(h);
let run = 0;
function theme(s) {
  const x = X[s], r = document.documentElement.style;
  r.setProperty('--a', x.accent); r.setProperty('--lit', x.lit); r.setProperty('--pb', x.crop[0]); r.setProperty('--pf', x.crop[1]); r.setProperty('--ps', x.crop[2]);
  $('meta[name=theme-color]').content = deep(location.hash) && !wide.matches ? '#0D0F10' : '#F6F7F7';
}
async function route() {
  if (history.state && history.state.i != null) at = history.state.i; else history.replaceState({ i: at = last ? at + 1 : 0 }, '');
  const was = oldLink(location.hash); if (was) return go(was);
  const h = location.hash || HOME, a = partsOf(h), mine = ++run;
  if (!BRANDS.includes(a[0])) return go(HOME);
  if (popEl.classList.contains('on')) pop(false);
  theme(a[0]);
  if (!cache[a[0]]) {
    slug = a[0]; app.innerHTML = loadingView(a[0]); document.title = 'Creator Hub';
    try { await load(a[0]); } catch { if (mine === run) app.innerHTML = errorView(a[0]); return; }
    if (mine !== run) return;
  }
  slug = a[0]; B = cache[slug]; if (!B.off) visit();
  if (last && !last.startsWith(`#/${slug}/`)) faults.clear();
  if (B.off) return void (app.innerHTML = offView(slug));
  const view = Object.hasOwn(V, a[1]) ? a[1] : 'week', prev = last, fresh = !prev;
  // A laptop's preview link opened on a smaller screen is that idea's own page.
  if (fresh && view === 'ideas' && B.ideas[a[3]] && !desk.matches) return go(L('idea/' + a[3]));
  // The code on a laptop carries the line they picked: film/<idea>/0/<line>
  if (view === 'film' && B.ideas[a[2]] && /^\d$/.test(a[4] || '')) { keepLine(a[2], +a[4]); return go(L(`film/${a[2]}/${a[3]}`)); }
  scrollAt[prev] = scrollY;
  const draw = () => {
    const swap = /\/ideas/.test(prev) && view === 'ideas';
    app.innerHTML = V[view](...a.slice(2)); last = h;
    document.title = `${view === 'idea' || view === 'film' ? (B.ideas[a[2]] || {}).t || B.name : { week: 'This week', ideas: 'Ideas', product: B.tab, winners: 'Winners', send: 'Send a video', fix: 'Got one sent back?', sent: 'Sent', redo: 'Send it again', gone: B.name }[view]} · ${B.name}`;
    wire();
    if (!swap) scrollTo(0, !deep(h) && scrollAt[h] || 0);
    if (!fresh) { const m = $('main', app); m.tabIndex = -1; m.focus({ preventScroll: true }); }
  };
  const opens = view === 'idea', id = opens ? a[2] : (/\/idea\/([^/]+)/.exec(prev) || [])[1];
  if (fresh || !document.startViewTransition || calm.matches || view === 'film' || prev.includes('/film/')) return draw();
  const cardOf = () => (id ? $(`[data-shot="${CSS.escape(id)}"] .pic`) : null);
  const from = opens ? tapped || $('.peek .big') || cardOf() : $('.idea .big'); tapped = null;
  if (from) from.style.viewTransitionName = 'shot';
  const vt = document.startViewTransition(() => { if (mine !== run) return; draw(); const to = opens ? $('.big') : $('.peek .big') || cardOf(); if (from && to) to.style.viewTransitionName = 'shot'; });
  vt.finished.catch(() => {}).then(() => $$('[style*="view-transition"]').forEach(e => { e.style.viewTransitionName = ''; }));
}
let tapped = null;

function toast(t) { const e = $('.toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e.t); e.t = setTimeout(() => e.classList.remove('on'), 2600); }
let opener = null;
/** The standard program's rate, set by hand in the brand's hub settings and checked against TRYBE. Anything that is not a plain percentage says nothing. */
const earn = () => B.flat ? 'You get paid for every sale from your video.' : `You earn commission on sales from your video.${B.pay ? ` Standard rate: ${esc(B.pay)} of each sale.` : ''}`;
const LIVE = 'Approved videos can run as our ads on Facebook and Instagram. Get 3 running at once and we set aside ad money just for yours.';
const WON = () => `We picked that video as one of ${ran() ? 'last week’s best ads' : 'our favorite videos'}.`;
/** A winner with no ad behind it is a video we liked, so nothing calls it an ad. */
const ran = () => !B.winners.length || B.winners.some(w => w.ad);
const help = () => `<div class="scr"><h2>How this works</h2><ol><li><span>Pick an idea and watch the example.</span></li><li><span>${desk.matches && mouse.matches ? 'Click <b>Film on your phone</b> and scan the code.' : `${tap()} Film this one.`} It hands you the line, then each shot.</span></li><li><span>Send it on ${esc(B.platform)}. If it needs a fix, it comes back with a note.</span></li></ol><h2>Your first week</h2><p class="hp">Aim for two videos. They’re not required. ${HEAR}</p><h2>What you get</h2><p class="hp">${earn()}${B.noAds ? '' : ` ${LIVE}`}</p><h2>What “${ran() ? 'won' : 'favorite'}” means</h2><p class="hp">${WON()}</p>${B.rules.length ? `<details><summary>What works best</summary><ol>${B.rules.map(r => `<li><span><b>${esc(r.t)}</b>${r.s ? `<small>${esc(r.s)}</small>` : ''}</span></li>`).join('')}</ol></details>` : ''}${B.discord ? `<p class="ask">No ${esc(B.thing)} yet, or stuck? <a href="${esc(B.discord)}" target="_blank" rel="noopener">Ask us on Discord</a></p>` : ''}</div><button type="button" class="go wide" data-close>Got it</button>`;
const handoff = id => { const i = B.ideas[id], url = `${location.origin}${location.pathname}#/${slug}/film/${id}/0/${lineOf(id)}`;
  return `<div class="scr hand">${window.HUB_QR(url)}<div><h2>Film on your phone</h2><p>Point your phone’s camera at the code. It opens this idea, one shot at a time.</p><p class="hl">${i.spoken ? q(i.c[lineOf(id)]) : esc(i.t)}</p><button type="button" class="quiet" data-copy="${esc(url)}">Copy the link</button>${LOCAL ? '<p class="note">Test copy on this computer: the code opens only here.</p>' : ''}</div></div><button type="button" class="go wide" data-close>Done</button>`; };
function pop(on, by, html, name) {
  if (on) {
    opener = by;      // Safari does not focus a tapped button, so activeElement would be the page
    popEl.setAttribute('aria-label', name); popEl.innerHTML = `<div class="grab"></div>${html}`;
    const v = $('.big video'); if (v) v.pause();
  }
  popEl.classList.toggle('on', on); $('.scrim').classList.toggle('on', on); app.inert = on;
  if (on) $('[data-close]', popEl).focus({ preventScroll: true }); else if (opener && opener.isConnected) opener.focus({ preventScroll: true });
}

/* ---------- video ---------- */
const lazy = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { lazy.unobserve(e.target); e.target.src = e.target.dataset.lazy; } }), { rootMargin: '300px' }) : null;
/** A clip far down the page waits until it is near. */
const soon = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { soon.unobserve(e.target); clip(e.target); } }), { rootMargin: '200px' }) : null;
const play = v => v.play().then(() => { const h = v.closest('.hv'); if (h) h.classList.remove('off'); }).catch(e => { if (e.name === 'NotAllowedError' && v.isConnected && v.muted) asleep(v); });
/** A phone saving its battery will not start a video by itself. Show a play button, and let the first touch anywhere start them all. */
function asleep(v) {
  const h = v.closest('.hv'); if (h) h.classList.add('off'); if (asleep.on) return; asleep.on = true;
  document.addEventListener('click', () => { asleep.on = false; if (!calm.matches) $$('[data-clip]').filter(x => x.paused && x.src).forEach(play); }, { capture: true, once: true });
}
/** A looping, silent look at one moment. With reduced motion it holds still on that moment. */
function clip(v) {
  const from = +v.dataset.from;
  v.addEventListener('loadedmetadata', () => { v.currentTime = Math.min(from + .05, Math.max(0, v.duration - .1)); if (!v.isConnected) return; if (!calm.matches) play(v); else { const h = v.closest('.hv'); if (h) h.classList.add('off'); } });
  if (!('all' in v.dataset)) v.addEventListener('timeupdate', () => { if (v.muted && v.currentTime > from + (+v.dataset.span || 2.6)) v.currentTime = from; });
  v.addEventListener('ended', () => { v.currentTime = from; if (v.isConnected && !calm.matches) play(v); });
  v.src = v.dataset.clip;
}
/** Home: this week's ideas take turns playing, one at a time, only while they are on screen. */
function beat(sec) {
  if (calm.matches || (navigator.connection && navigator.connection.saveData)) return;
  const cs = $$('.card', sec).filter(c => { const i = B.ideas[c.dataset.shot]; return i && i.v && !i.hold; }); let k = -1, cur = null;
  const seen = c => { const r = c.getBoundingClientRect(); return r.top < innerHeight * .92 && r.bottom > 90 && r.left > -40 && r.right < innerWidth + 40; };
  const next = () => {
    if (!sec.isConnected) return; setTimeout(next, 2600); const on = cs.filter(seen); if (cur) { const o = cur; cur = null; o.classList.remove('on'); setTimeout(() => o.remove(), 400); } if (!on.length || document.hidden) return;
    const c = on[++k % on.length], i = B.ideas[c.dataset.shot], v = document.createElement('video'), at = (i.shots.find(x => x[2] != null) || [])[2] || 0;
    v.muted = true; v.playsInline = true; v.tabIndex = -1; v.setAttribute('aria-hidden', 'true'); v.className = 'bt'; if (i.pos) v.style.objectPosition = i.pos;
    v.onloadedmetadata = () => { v.currentTime = Math.min(at, Math.max(0, v.duration - 3)); }; v.onseeked = () => { play(v); v.classList.add('on'); }; v.src = M(i.v) + '.mp4'; $('.pic', c).append(v); cur = v;
  };
  setTimeout(next, 900);
}
async function player(v) {
  const own = v.dataset.player === 'mine', i = own ? { ex: [] } : B.ideas[v.dataset.player], big = v.closest('.big'), s = $('.scrub'), fl = $('.fl', s), hn = $('.hn', s), t = $('.now .t'), rows = $$('.shot[data-at]').sort((a, b) => a.dataset.at - b.dataset.at);
  let D = 0, drag = false, was = false;
  const fail = () => { if (!v.isConnected) return; $('.vmsg', big).hidden = false; $('.mid-play', big).hidden = true; $('.tapvid', big).hidden = true; s.hidden = true; $('.now').hidden = true; $('[data-mute]', big).hidden = true; };
  const put = () => {
    if (!D) return;
    const x = Math.min(1, v.currentTime / D), cur = rows.filter(b => v.currentTime >= +b.dataset.at - .05).pop();
    fl.style.width = hn.style.left = x * 100 + '%'; t.textContent = T(v.currentTime); s.setAttribute('aria-valuenow', v.currentTime.toFixed(1)); s.setAttribute('aria-valuetext', T(v.currentTime));
    rows.forEach(b => b.classList.toggle('on', b === cur));
  };
  const state = () => { const p = v.paused && !drag; $('.mid-play', big).hidden = !p; $('.tapvid', big).setAttribute('aria-label', p ? 'Play' : 'Pause'); };
  v.addEventListener('loadedmetadata', () => {
    D = v.duration; if (!isFinite(D) || !D) { D = 0; return; }
    s.setAttribute('aria-valuemax', D.toFixed(1)); $('.now .d').textContent = T(D);
    rows.forEach(b => { if (+b.dataset.at > .3) { const m = document.createElement('i'); m.style.left = +b.dataset.at / D * 100 + '%'; s.append(m); } });
    v.currentTime = Math.min(+v.dataset.start, D - .1) || 0; put();
  });
  v.addEventListener('play', state); v.addEventListener('pause', state); v.addEventListener('seeked', put); v.addEventListener('timeupdate', put);
  (function tick() { if (!v.isConnected) return; if (!v.paused) put(); requestAnimationFrame(tick); })();
  const to = e => { if (!D) return; const r = s.getBoundingClientRect(); v.currentTime = Math.max(0, Math.min(.995, (e.clientX - r.left) / r.width)) * D; put(); };
  s.onpointerdown = e => { if (!D) return; s.setPointerCapture(e.pointerId); was = !v.paused; drag = true; v.pause(); s.classList.add('drag'); to(e); };
  s.onpointermove = e => drag && to(e);
  s.onpointerup = s.onpointercancel = () => { if (!drag) return; drag = false; s.classList.remove('drag'); if (was) play(v); else state(); };
  s.onkeydown = e => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, Home: -1e4, End: 1e4 }[e.key]; if (k && D) { e.preventDefault(); v.currentTime = Math.max(0, Math.min(D - .1, v.currentTime + k)); } };
  v.muted = true; muteIcon(v);
  // Our own clip, or the hub's examples in order until one plays.
  const tries = own ? [() => mine && mine.url] : i.v ? [() => M(i.v) + '.mp4'] : i.ex.map(x => () => (x.file ? API + x.file : adVideo(x.ad)));
  const next = async () => {
    const f = tries.shift(); if (!f) return fail();
    const src = await f(); if (!v.isConnected) return;
    if (!src) return next();
    v.src = src;
    if (calm.matches || own) return state();
    // iPhone in Low Power Mode refuses to autoplay: show the play button instead.
    v.play().catch(state);
  };
  v.addEventListener('error', () => { if (v.getAttribute('src')) next(); });
  next();
}
function muteIcon(v) { const b = $('[data-mute]'); if (b) { b.innerHTML = I(v.muted ? ic.mute : ic.snd); b.setAttribute('aria-label', v.muted ? 'Turn sound on' : 'Turn sound off'); } }
function wire() {
  const f = $('.filters [aria-current]'); if (f) { const n = f.parentNode; n.scrollLeft = f.offsetLeft - n.clientWidth / 2 + f.offsetWidth / 2; }
  $$('[data-drop]').forEach(e => e.addEventListener('error', () => { e.outerHTML = `<span class="nopic">${I(ic.win, 26)}</span>`; }));
  $$('[data-lazy]').forEach(v => (lazy ? lazy.observe(v) : (v.src = v.dataset.lazy)));
  $$('[data-hero]').forEach(v => adVideo(v.dataset.hero).then(src => { if (src && v.isConnected) { v.dataset.clip = src; clip(v); } else if (v.isConnected) $$('[data-hsound]').forEach(b => { b.hidden = true; }); }));
  $$('[data-clip]').forEach(v => (v.preload === 'none' && soon ? soon.observe(v) : clip(v))); $$('[data-beat]').forEach(beat);
  $$('[data-player]').forEach(player); measure();
  const st = $('.stage:not(.solo)'); if (st) turntable(st);
  $$('.demo').forEach(d => { const v = $('video', d), bs = $$('[data-at]', d); v.addEventListener('timeupdate', () => { const on = v.paused ? null : bs.filter(b => v.currentTime >= +b.dataset.at - .05).pop(); bs.forEach(b => b.classList.toggle('on', b === on)); }); });
  $$('div.vid').forEach(d => {
    const v = $('video', d), b = $('[data-play]', d), set = p => { b.innerHTML = I(p ? ic.pause : ic.play); b.setAttribute('aria-label', p ? 'Pause' : 'Play'); };
    v.addEventListener('play', () => set(true)); v.addEventListener('pause', () => set(false));
    const dead = () => { b.hidden = true; d.classList.add('still'); };
    v.addEventListener('error', () => { if (v.getAttribute('src')) dead(); });
    if (v.dataset.win && !v.getAttribute('src')) adVideo(v.dataset.win).then(src => { d.classList.remove('wait'); if (src) v.src = src; else dead(); });
  });
}
/* Swipe the pack or tap the switch. The pack follows the finger, then springs to the nearest one. */
function turntable(st) {
  const ks = Object.keys(B.products), tins = $$('.tin', st), W = () => (st.clientWidth > 480 ? st.clientWidth / 2 + 130 : st.clientWidth * .69), end = ks.length - 1, hold = g => Math.max(0, Math.min(end, g));
  let t = ks.indexOf(st.dataset.k), x0 = null, t0, raf, vx = 0, lx, lt, moved = false;
  const put = () => tins.forEach((e, i) => { const d = i - t, a = Math.min(1, Math.abs(d)); e.style.transform = `translateX(-50%) translateX(${d * W()}px) scale(${1 - a * .3}) rotate(${d * 4}deg)`; e.style.zIndex = 9 - Math.round(Math.abs(d) * 2); e.style.opacity = 1 - a * .35; });
  const land = g => { t = g; put(); if (!location.hash.startsWith(L('product'))) return; if (ks[g] !== st.dataset.k) { last = ''; history.replaceState({ i: at }, '', L('product/' + ks[g])); app.innerHTML = V.product(ks[g]); last = location.hash; wire(); $(`[data-spin="${g}"]`).focus({ preventScroll: true }); } };
  const settle = g => {
    cancelAnimationFrame(raf); if (calm.matches) return land(g);
    let v = vx, p = performance.now();
    const f = n => { if (!st.isConnected) return; const dt = Math.min(.032, (n - p) / 1000); p = n; v += (-210 * (t - g) - 22 * v) * dt; t += v * dt; put(); if (Math.abs(t - g) < .002 && Math.abs(v) < .02) land(g); else raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
  };
  put();
  st.onpointerdown = e => { cancelAnimationFrame(raf); x0 = lx = e.clientX; lt = e.timeStamp; t0 = t; moved = false; vx = 0; };
  st.onpointermove = e => {
    if (x0 == null) return; const dx = e.clientX - x0;
    if (!moved && Math.abs(dx) > 6) { moved = true; st.setPointerCapture(e.pointerId); } if (!moved) return;
    t = t0 - dx / W(); if (t < 0) t *= .35; if (t > end) t = end + (t - end) * .35;
    vx = -(e.clientX - lx) / W() / Math.max(.008, (e.timeStamp - lt) / 1000); lx = e.clientX; lt = e.timeStamp; put();
  };
  st.onpointercancel = () => { if (x0 == null) return; x0 = null; vx = 0; settle(hold(Math.round(t))); };      // the page took over to scroll
  st.onpointerup = e => {
    if (x0 == null) return; x0 = null;
    if (!moved) { const r = st.getBoundingClientRect(), c = e.clientX - (r.left + r.width / 2); return settle(hold(Math.round(t) + (Math.abs(c) > W() * .42 ? Math.sign(c) : 0))); }
    settle(hold(Math.round(t + vx * .14)));
  };
  st.spin = settle;
}

/* ---------- taps ---------- */
document.addEventListener('click', e => {
  const c = s => e.target.closest(s); let b;
  if ((b = c('a[data-peek]')) && !(e.metaKey || e.ctrlKey || e.shiftKey) && b.getAttribute('aria-current') !== 'true') { e.preventDefault(); return select(b); }
  if ((b = c('a[data-shot]'))) tapped = $('.pic', b);
  if ((b = c('a[data-swap],a[data-step]'))) { e.preventDefault(); return go(new URL(b.href).hash); }
  if ((b = c('[data-close-film]'))) { e.preventDefault(); return at ? history.back() : go(new URL(b.href).hash); }
  if ((b = c('a.bk')) && at) { e.preventDefault(); return history.back(); }
  if ((b = c('[data-go]'))) { if (location.hash === b.dataset.go) return scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); scrollAt[b.dataset.go] = 0; location.hash = b.dataset.go; return; }
  if (c('[data-another]')) return another();
  if (c('[data-deal]')) return deal(c('[data-deal]'));
  if ((b = c('[data-spin]'))) { $$('[data-spin]').forEach(x => x.setAttribute('aria-pressed', x === b)); return $('.stage').spin(+b.dataset.spin); }
  if (c('[data-back]')) return at ? history.back() : go(L('ideas/week'));
  if (c('[data-retry]')) return route();
  if ((b = c('[data-new]'))) return pop(true, b, help(), 'How this works');
  if ((b = c('[data-phone]'))) return pop(true, b, handoff(b.dataset.phone), 'Film on your phone');
  if ((b = c('[data-copy]'))) return void navigator.clipboard.writeText(b.dataset.copy).then(() => { b.textContent = 'Copied'; toast('Copied'); }, () => toast('Copy did not work here.'));
  if (c('[data-close]') || c('.scrim')) return pop(false);
  if ((b = c('[data-fault]'))) { const k = +b.dataset.fault; if (!faults.delete(k)) faults.add(k); b.setAttribute('aria-pressed', faults.has(k)); const r = $('[data-redo]'); r.textContent = redoWord(); r.setAttribute('aria-disabled', !faults.size); return; }
  if ((b = c('[data-redo]')) && b.getAttribute('aria-disabled') === 'true') return e.preventDefault();
  if ((b = c('[data-line]'))) {
    const i = B.ideas[b.dataset.line]; line = (line + 1) % i.c.length; keepLine(i.id, line);
    const f = $('.first-line'); f.innerHTML = q(i.c[line]); f.className = 'first-line' + long(i.c[line]); $('.held').innerHTML = tag(B.hold(i.c[line])); void f.offsetWidth; f.classList.add('sw'); return;
  }
  if ((b = c('[data-save]'))) {
    const s = saved(), id = b.dataset.save, on = s.includes(id); store.set(slug + ':saved', on ? s.filter(x => x !== id) : [...s, id]);
    b.textContent = on ? 'Save' : 'Saved'; b.setAttribute('aria-pressed', !on);
    const c = $('.filters a[href$="/saved"] .n'); if (c) c.textContent = saved().length;
    if ($('.peek') && filter[slug] === 'saved') { last = ''; route(); }
    return toast(on ? 'Removed from Saved' : 'Saved. Find it in Ideas.');
  }
  if ((b = c('[data-send]'))) {
    if (b.getAttribute('aria-disabled') === 'true' || !B.submit) e.preventDefault();
    if (b.getAttribute('aria-disabled') === 'true') return;
    if (!B.submit) return toast(`Send it on ${B.platform}`);
    setTimeout(() => b.setAttribute('aria-disabled', true));                       // one tap, one video
    if (b.dataset.send === 'redo') { store.set(slug + ':again', { w: B.weekOf, img: snap() }); faults.clear(); return void setTimeout(() => { dropMine(); go(L('sent/redo')); }, 60); }
    const S = sent(), p = B.ideas[b.dataset.send].p, free = B.slots.map((s, k) => k).filter(k => !(k in S)), k = free.find(n => B.slots[n].p === p) ?? free.find(n => multi() ? !B.slots[n].p : true);
    if (k != null) store.set(sentKey(), { ...S, [k]: b.dataset.send });
    store.set(slug + ':made', [...made(), { w: B.weekOf, k, t: B.ideas[b.dataset.send].t, img: snap(), d: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) }].slice(-40).map((x, n, a) => (n < a.length - 8 ? { ...x, img: '' } : x)));
    cheer = k ?? -1; scrollAt[L('week')] = 0;
    return void setTimeout(() => { dropMine(); go(L('sent/' + b.dataset.send)); cheer = -1; }, 60);          // after the link has opened TRYBE
  }
  if ((b = c('[data-undo]'))) { const S = sent(); store.set(slug + ':made', made().filter(x => !(x.w === B.weekOf && x.k === +b.dataset.undo))); delete S[b.dataset.undo]; store.set(sentKey(), S); app.innerHTML = V.week(); wire(); const m = $('main', app); m.tabIndex = -1; m.focus({ preventScroll: true }); return toast(`Back on your list. If you sent it, ${B.platform} still has it.`); }
  if (c('[data-hplay]')) { play($('.hv video')); return; }
  if ((b = c('[data-hsound]'))) { const v = $('.hv video'); v.muted = !v.muted; if (!v.muted) { v.currentTime = 0; play(v); } b.innerHTML = I(v.muted ? ic.mute : ic.snd); b.setAttribute('aria-label', v.muted ? 'Turn sound on' : 'Turn sound off'); return; }
  if (c('[data-mute]')) { const v = $('.big video'); v.muted = !v.muted; muteIcon(v); if (!v.muted) play(v); return; }
  if (c('[data-toggle]')) { const v = $('.big video'); return v.paused ? play(v) : v.pause(); }
  if ((b = c('[data-play]'))) { const v = $('video', b.parentNode); $$('video').forEach(o => o !== v && o.pause()); return v.paused ? play(v) : v.pause(); }
  if ((b = c('[data-at]'))) { const big = $('.big video'), v = big || $('.demo video'); v.currentTime = +b.dataset.at; if (!big || !calm.matches) play(v); if (big && !wide.matches) scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); }
});

/* Can't decide? A light runs over the cards, slows down, and opens the one it stops on. Never one on hold or already sent. */
let cheer = -1, dealing = 0; const dealt = new Set();
/** Would this one fill a spot that is still open this week? */
const owed = i => { const S = sent(); return B.slots.some((s, k) => !(k in S) && (!s.p || s.p === B.ideas[i].p)); };
/** From the idea it picked: straight to another one. */
function another() {
  const ok = i => !B.ideas[i].hold && !Object.values(sent()).includes(i), all = [...new Set([...listOf(filter[slug] || 'week'), ...B.week])].filter(ok); let p = all.filter(i => !dealt.has(i)); if (!p.length) { dealt.clear(); p = all.filter(i => !location.hash.endsWith(i)); }
  p.sort((a, b) => !owed(a) - !owed(b) || !B.ideas[a].draft - !B.ideas[b].draft); if (p.length) { dealt.add(p[0]); go(L('idea/' + p[0])); }
}
function deal(btn) {
  if (dealing) return;
  const done = new Set(Object.values(sent())), cs = $$('.card', $('.first-sec') || $('.lst .grid')).filter(c => { const i = B.ideas[c.dataset.shot]; return !i.hold && c.offsetWidth; });
  // What is still owed first, then ours: those have the shots worked out.
  if (!cs.some(c => owed(c.dataset.shot) && !done.has(c.dataset.shot)) && B.slots.some((s, k) => !(k in sent()))) { const p = Object.keys(B.ideas).filter(i => owed(i) && !done.has(i) && !B.ideas[i].hold).sort((a, b) => dealt.has(a) - dealt.has(b) || !B.ideas[a].draft - !B.ideas[b].draft); if (p.length) { dealt.add(p[0]); return go(L('idea/' + p[0])); } }
  let pool = cs.filter(c => !done.has(c.dataset.shot) && !dealt.has(c.dataset.shot)); if (!pool.length) pool = cs; if (pool.some(c => owed(c.dataset.shot))) pool = pool.filter(c => owed(c.dataset.shot)); pool = pool.some(c => B.ideas[c.dataset.shot].draft) ? pool.filter(c => B.ideas[c.dataset.shot].draft) : pool; if (!pool.length) return;
  const pick = pool[Math.floor(Math.random() * pool.length)], open = () => { dealt.add(pick.dataset.shot); dealing = 0; cs.forEach(c => c.classList.remove('hit')); if (!pick.isConnected) return; if (pick.matches('[data-peek]')) { select(pick); pick.scrollIntoView({ block: 'nearest' }); } else { tapped = $('.pic', pick); location.hash = L('idea/' + pick.dataset.shot); } };
  if (calm.matches || cs.length < 2) return open();
  dealing = 1; const near = cs.slice(0, 8), n = near.includes(pick) ? near.length + near.indexOf(pick) : near.length, path = Array.from({ length: n }, (_, k) => near[k % near.length]).concat(pick);
  let k = 0; (function hop() {
    if (!pick.isConnected) return void (dealing = 0);
    cs.forEach(c => c.classList.toggle('hit', c === path[k])); path[k].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' });
    if (++k < path.length) setTimeout(hop, 60 + 190 * (k / path.length) ** 2.4); else setTimeout(open, 420);
  })();
}

/* ---------- laptop: the list drives the preview, keys, hover, files ---------- */
let later;
function select(c, wait) {
  $$('[data-peek][aria-current]').forEach(x => x.removeAttribute('aria-current')); c.setAttribute('aria-current', 'true');
  const id = c.dataset.shot; history.replaceState({ i: at }, '', L(`ideas/${encodeURIComponent(filter[slug])}/${id}`)); last = location.hash;
  clearTimeout(later); later = setTimeout(() => { const p = $('.peek'); if (!p || !c.isConnected) return; p.innerHTML = peekOf(id); $$('[data-player]', p).forEach(player); }, wait || 0);
}
/** The card one step away: same row for left and right, the nearest one in the next row for up and down. */
function near(cards, c, key) {
  const k = cards.indexOf(c); if (key === 'ArrowRight') return cards[k + 1]; if (key === 'ArrowLeft') return cards[k - 1];
  const down = key === 'ArrowDown', tops = [...new Set(cards.map(x => x.offsetTop))], row = tops[tops.indexOf(c.offsetTop) + (down ? 1 : -1)];
  return cards.filter(x => x.offsetTop === row).sort((a, b) => Math.abs(a.offsetLeft - c.offsetLeft) - Math.abs(b.offsetLeft - c.offsetLeft))[0];
}
addEventListener('keydown', e => {
  if (popEl.classList.contains('on')) { if (e.key === 'Escape') pop(false); return; }
  if (!wide.matches || e.metaKey || e.ctrlKey || e.altKey || !$('main') || !B) return;
  const t = e.target, on = t.closest && t.closest('[data-peek]'), free = t === document.body || t.matches('main') || on, v = $('.big video'), idea = $('main.idea');
  if (t.matches('input,textarea,video')) return;
  if (/^Arrow/.test(e.key) && free && $('.peek')) { const cs = $$('[data-peek]'), n = near(cs, on || $('[data-peek][aria-current]'), e.key); e.preventDefault(); if (n) { n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); select(n, 140); } }
  else if (/^Arrow(Left|Right)$/.test(e.key) && free && idea) { const n = $(`.ihd [data-step=${e.key === 'ArrowLeft' ? 'back' : 'next'}]`); if (n) n.click(); }
  else if (e.key === ' ' && free && v) { e.preventDefault(); if (v.paused) play(v); else v.pause(); }
  else if (e.key.toLowerCase() === 'm' && v) $('[data-mute]').click();
  else if (e.key === 'Enter' && on) { e.preventDefault(); location.hash = L('idea/' + on.dataset.shot); }
  else if (e.key === 'Escape' && idea) $('.ihd [data-back]').click();
});
/* With a mouse, a card plays its own clip while you point at it. Not beside the preview, which already plays. */
document.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse' || calm.matches || !mouse.matches) return;
  const c = e.target.closest('.card:not([data-peek])'), i = c && B && B.ideas[c.dataset.shot]; if (!i || !i.v || $('.hov', c)) return;
  const v = document.createElement('video'); v.className = 'hov'; v.muted = v.playsInline = v.loop = true; v.src = `${M(i.v)}.mp4#t=${i.s}`; v.onplaying = () => v.classList.add('in'); $('.pic', c).append(v); play(v);
  c.addEventListener('pointerleave', () => v.remove(), { once: true });
});
const files = e => wide.matches && B && !B.off && [...(e.dataTransfer ? e.dataTransfer.types : [])].includes('Files');
let away;
addEventListener('dragover', e => { if (!files(e)) return; e.preventDefault(); document.body.classList.add('dragging'); clearTimeout(away); away = setTimeout(() => document.body.classList.remove('dragging'), 200); });
addEventListener('drop', e => { if (!files(e)) return; e.preventDefault(); document.body.classList.remove('dragging'); take(e.dataTransfer.files[0]); });
document.addEventListener('change', e => { if (e.target.matches('[data-file]')) take(e.target.files[0]); });
/* Turning a tablet or resizing a window can cross into another layout. */
for (const m of [wide, desk]) m.addEventListener('change', () => {
  if (!last) return;
  const a = partsOf(location.hash), y = scrollY, on = a[1] === 'ideas' && a[3];
  if (on && !desk.matches) history.replaceState({ i: at }, '', L('ideas/' + encodeURIComponent(a[2])));      // stay on the list
  last = ''; route();
  const c = on && $(`[data-shot="${CSS.escape(on)}"]`); if (c) c.scrollIntoView({ block: 'center' }); else scrollTo(0, y);
});
document.addEventListener('visibilitychange', () => { if (document.hidden) $$('video').forEach(v => { v.was = !v.paused; v.pause(); }); else $$('video').forEach(v => v.was && play(v)); });
addEventListener('hashchange', route);
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
{ const u = new URL(location.href), id = u.searchParams.get('idea');
  if (id && /^[a-f0-9]{16}$/.test(id)) { u.searchParams.delete('idea'); u.hash = `#/${BRANDS[0]}/idea/${id}`; history.replaceState({ i: 0 }, '', u); } }
if (!location.hash) history.replaceState({ i: 0 }, '', HOME);
route();
})();
