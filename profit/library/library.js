/* The library page (stage 1, 2026-12-31): one brand's shoots, photos and clips. It loads the whole list once
   (GET /api/library) and does folders, search and filters here. Only people the worker lets in see anything; the menu
   line sits behind the lab `library`. Every tag change goes to the worker with who did it, and has an Undo.
   The address says where you are: #/shoot/<name>, #/product/<name>, #/find?q=..., and ?f=<file> opens one file.
   ?look=<token> is the same page for someone with no sign-in (a look-only link): the worker sends only what the link
   covers, and the team's doors are not drawn. */
import { workers, token, APP_NAME } from '../v6/config.js';
import { KINDS, KIND, NONE, READY, RAW as CAMRAW, SORTS, BEST, build, apply, plus, minus, swap, inOrder, monthOf, twins, plain, caption, lines, shootName, shortMonth, needsProduct, asks, piles, search, alike, size, unseen, inLook, asLook, lookFiles, whyOut, photographer, person, MOST, weigh, fits, SIEVE, filterGroups, isReady, held, isNew as isFresh, NEW, markAds, sellers, NO_AD, WINNER } from './model.js';
import { IPHONE, canSave, fetchAll, getUrl, noted, saveAs, start as begin, zip } from './get.js';
import { tour, toured, isNew } from './tour.js';
import { icon, Zoom } from './parts.js';
import { sheetTop, dragShut } from '../v6/kit/sheettop.js';

const ACT = 'brand_lucky_golf', BRAND = 'Lucky Golf';
/* LOOK = the link's token. It is in this page's own address, so our own site and our worker see it; the pictures' host and the fonts' host do not. MINE = the owner checking a link. */
const QS = new URLSearchParams(location.search), LOOK = QS.has('look') ? QS.get('look') || '-' : '';
const tab = { get(k) { try { return JSON.parse(sessionStorage.getItem('lib_' + k)); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem('lib_' + k, JSON.stringify(v)); } catch { /* private window */ } } };
const MINE = !LOOK ? '' : QS.get('mine') || (tab.get('mine')?.[0] === LOOK ? tab.get('mine')[1] : '');   // a reload is still the owner
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = n => (+n || 0).toLocaleString('en-US'), pl = (n, w) => `${num(n)} ${w}${n === 1 ? '' : 's'}`, enc = encodeURIComponent;
const day = s => { const d = new Date(s); return isNaN(d) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(Math.abs(d - Date.now()) > 300 * 864e5 ? { year: 'numeric' } : {}) }); };
const when = s => { const d = new Date(s); return isNaN(d) ? '' : `${day(s)}, ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`; };
const howMany = (l, of = '') => (kindWord(l) === 'file' ? `${num(l.length)} ${of}photos and clips` : pl(l.length, of + kindWord(l)));
const kindWord = list => (list.every(f => f.t === 'photo') ? 'photo' : list.every(f => f.t === 'video') ? 'clip' : 'file');
/* A picture at the size it is shown. Air's own server resizes; an uploaded file has two sizes ready. */
const onDark = f => f.areas.has('brand') && /white/i.test(f.n) && /^(png|svg|pdf)$/i.test(f.x) && !!f.orig;   // a white logo needs a dark ground, and its see-through original
const pic = (f, w = 480) => (f.sent ? (w > 640 ? f.l || f.s : f.s) || '' : onDark(f) ? `${f.orig}?w=${w}&fm=png` : f.img ? `${f.img}?w=${w}&fm=jpg&q=${w > 1000 ? 80 : 65}&auto=compress` : '');

/* A picture in a small box. One taken on white gets the same soft ground everywhere, so it never looks like three things. */
/* Every studio photo stands on the same light gray, whatever white it was shot on. The CSS only changes what is almost white. */
const onGray = f => f.t === 'photo' && (f.tags.place.includes('White background') || f.tags.place.includes('Studio'));
/* one = its width on a plain screen, for a small box: a big picture squeezed into it looks jagged there. */
/* An upload nobody has tagged yet may be on white too. The same treatment leaves every other picture as it is. */
const soft = f => onGray(f) || (f.t === 'photo' && !f.tags.place.length);
/* A white product on white, or a photo nobody has described yet, keeps its own white: blended into the gray tile its edge goes. */
const pale = f => soft(f) && (!f.tags.place.length || f.tags.color.includes('White'));
const im = (f, w = 320, lazy, one) => `<picture class="pc${soft(f) ? ' wt' : ''}${pale(f) ? ' pale' : ''}${f.t === 'video' ? ' vid' : ''}"><img src="${esc(pic(f, w))}"${one && f.img && !f.sent ? ` srcset="${esc(pic(f, one))} 1x, ${esc(pic(f, w))} 2x"` : ''} alt=""${lazy ? ' loading="lazy"' : ''}></picture>`;

const RAW = /^(arw|cr[23]|nef|dng|raf|rw2)$/i;   // an uploaded raw keeps the shape of its picture, not its real size
let HOLD = null, SEEN = new Set();   // the files behind the open photo; big questions someone has looked through
const keep = { get(k, d) { try { return localStorage.getItem('lib_' + k) || d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('lib_' + k, v); } catch { /* private window */ } } };
let CHOSE = '';   // the page whose tab someone pressed
let SORT = SORTS.some(x => x[0] === keep.get('sort')) ? keep.get('sort') : 'new';
let L = null, FILTER = {}, SHOW = 'ready', WAS = 'ready', PICK = new Set(), LIST = [], SURE = [], AT = '', NOTES = 0;

async function api(path, body, how) {
  let r; try { r = await fetch(workers().ah + path, { method: how || (body ? 'POST' : 'GET'), headers: { Authorization: 'Bearer ' + token(), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify({ act: ACT, ...body }) : undefined }); }
  catch { throw Object.assign(new Error('No connection. Nothing was saved. Try again.'), { status: 0 }); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || 'That did not work. Try again.'), { status: r.status });
  return j;
}
async function peek() {
  let r; try { r = await fetch(`${workers().ah}/library-look/${enc(LOOK)}${MINE ? '?mine=' + enc(MINE) : ''}`, { cache: 'no-store', referrerPolicy: 'no-referrer' }); } catch { throw Object.assign(new Error('Check your internet, then try again.'), { status: 0 }); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || 'Try again in a minute.'), { status: r.status }); return j;
}
const hush = () => $('#toast').replaceChildren();
function toast(text, act, bad) {
  const el = document.createElement('div'); el.className = 'ts' + (bad ? ' bad' : ''); el.innerHTML = `<span>${esc(text)}</span>${act ? `<button type="button">${esc(act[0])}</button><button class="ib" type="button" aria-label="Close">${icon.x}</button>` : ''}`;
  $('#toast').replaceChildren(el);
  let t = setTimeout(() => el.remove(), act ? 9000 : 5000); el.onmouseenter = () => clearTimeout(t); el.onmouseleave = () => { t = setTimeout(() => el.remove(), 3000); };
  if (act) { const [a, z] = el.querySelectorAll('button'); a.onclick = () => { el.remove(); act[1](); }; z.onclick = () => el.remove(); }
}

/* ================= where you are ================= */
const parts = () => { const [p, q] = location.hash.replace(/^#\/?/, '').split('?'); return { path: p.split('/').map(x => { try { return decodeURIComponent(x); } catch { return x; } }), q: new URLSearchParams(q || '') }; };
const go = h => { history.state?.sheet ? location.replace(h) : (location.hash = h); };   // from a sheet: its step in the history becomes the new page
const link = { shoot: s => `#/shoot/${enc(s)}`, product: p => `#/product/${enc(p)}`, group: g => `#/group/${enc(g)}`, tag: (k, v) => `#/find?${k}=${enc(v)}` };
const withFile = id => { const { q } = parts(), base = location.hash.split('?')[0] || '#/'; id ? q.set('f', id) : q.delete('f'); const s = q.toString(); return base + (s ? '?' + s : ''); };
const live = () => L.files.filter(f => f.state !== 'archive');
const inArea = a => L.files.filter(f => f.areas.has(a));
/* New = it came in on an upload link and nobody has looked yet. Ready = good to use. What someone turned down shows only under All. */
const fresh1 = f => isFresh(f) && f.state === 'ready' && f.pick !== 'No';
const ready = list => list.filter(f => isReady(f) && !fresh1(f));
const STAGE = { new: fresh1, ready: f => isReady(f) && !fresh1(f), original: f => f.state === 'original' && !held(f), all: () => true };
/* The tabs a list has, and the one that is open: the chosen one, or the first that holds anything. */
function stages(every) { const t = ['new', 'ready', 'original'].map(k => [k, every.filter(STAGE[k]).length]).filter(x => x[1]), split = t.length > 1 || (!!t.length && (t[0][1] < every.length || t[0][0] === 'new')); return { split, tabs: t, show: !split ? 'all' : SHOW === 'all' || t.some(x => x[0] === SHOW) ? SHOW : (t.find(x => x[0] === 'ready') || t[0])[0] }; }
/* The picture that stands for a folder: on the course for clubs, else the whole product on white, not a corner of it. The
   picture read's words only help pick a cover here; they are never shown as a tag. */
const PART = /close-?up|detail|texture|fabric|collar|sleeve|logo|stitch|zipper|interior|lining|hem\b|back\b|corner/i;
const CLOSE = /close-?up|\btexture\b(?! pattern)|swatch|fabric|\bcuff|folded|\b(back|rear|top|overhead|top-down|interior) (view|panel|strap)|from (above|behind|the back)|on the back|overhead|internal|logo with|closure|neckline|back neck/i;   // surely not the whole thing from the front
const nr = f => +(/(\d+)$/.exec(f.n) || [0, 0])[1];
/* A whole product outside: one we edited ourselves first, and never one the read calls a close-up while there is another. */
const outside = r => { const l = r.filter(f => f.tags.place.includes('On the course') && f.tags.people.includes('No people') && f.w > f.h), far = l.filter(f => !/close-?up|detail/i.test(f.r?.words || '')); return [far, l].flatMap(x => [x.find(f => /_On-Course_/.test(f.n)), x[0]]).find(Boolean); };
const inColor = l => l.filter(f => !(f.tags.color.length === 1 && f.tags.color[0] === 'White'));   // white on white can hardly be seen
const face = list => {
  const p = list.filter(f => f.t === 'photo' && pic(f)), r = ready(p), plainBg = r.filter(f => f.tags.place.includes('White background')), sq = plainBg.filter(f => f.w <= f.h * 1.1), white = (sq.length ? sq : plainBg).filter(f => !CLOSE.test(f.r?.words || 'back view')), one = l => l.find(f => /(^|[ _-])0*1$/.test(f.n));
  /* our clothes are numbered from the details to the whole piece: a shirt ends with its front and then its back, a hoodie with its front */
  const worn = white.filter(f => /_Square_/.test(f.n)).sort((a, b) => nr(b) - nr(a)), clear = white.filter(f => !PART.test(f.r?.words || 'back'));
  /* one a person starred is the cover */
  return r.find(f => f.pick === 'Best') || outside(r) || worn.slice(0, 3).find(f => /on (the )?chest/i.test(f.r?.words || '')) || (/hoodie/i.test(worn[0]?.n) ? worn[0] : worn[1]) || worn[0] || one(inColor(clear)) || one(clear) || one(white) || clear[0] || white[0] || one(r) || r[0] || p[0] || list.find(f => pic(f));
};

const NAV = [['', 'Home', 'home'], ['all', 'All files', 'pics'], ['shoots', 'Shoots', 'cam']], TAGS = ['tags', 'Tags', 'tag'];
const NAV2 = [['sells', 'What sells', 'sell'], ['creators', 'Creator clips', 'vid'], ['campaigns', 'Campaigns', 'ad'], ['brand', 'Brand kit', 'logo']];
/* Links in both directions are one line in the menu with two tabs on the page. Only the owner can send photos out. */
const SHARE = () => (L.owner ? ['links', 'Shared links', 'link'] : ['sent', 'Upload links', 'link']);
/* The menu line that stays lit on a page that has no line of its own. */
const UNDER = { shoot: 'shoots', archive: 'all', tags: 'all', activity: 'settings', guide: 'settings', out: 'settings' };
/* What a visitor can open: every page of files, or for one product or shoot, that page and its search. */
const OPEN = new Set(['', 'all', 'shoots', 'shoot', 'products', 'group', 'product', 'brand', 'campaigns', 'tags', 'more', 'find']);
const open1 = p => !LOOK || (L.one ? p === '' || p === 'find' : OPEN.has(p));
const nav2 = () => NAV2.filter(([a]) => !LOOK || inArea(a).length);   // no file's folder is called "sells", so a visitor never gets that line
function chrome() {
  if (L.one) return;
  const { path } = parts(), asked = path[0] === 'shoot' && path[2] === 'filed' && !L.look && !!L.shoots.find(x => x.key === path[1])?.files.some(needsProduct), here = asked ? 'sort' : path[0] || '', cur = on => (on ? ' aria-current="page"' : ''), sort = L.look ? 0 : live().filter(needsProduct).length;
  const g = here === 'group' ? path[1] : here === 'product' ? L.groupOf.get(path[1]) : '', lit = here === 'sent' ? SHARE()[0] : UNDER[here] || here;
  if (!LOOK && !$('#top .mark')) $('#top .brand')?.replaceWith(Object.assign(document.createElement('template'), { innerHTML: home() }).content);   // the clover comes with the files
  const nv = ([id, name, ic], n) => `<a class="nv" href="#/${id}" title="${name}"${cur(lit === id)}>${icon[ic]}<span>${name}</span>${n ? `<em>${num(n)}</em>` : ''}</a>`;
  $('#side').classList.toggle('open', ['products', 'group', 'product'].includes(here));
  const sec = (name, rows) => (rows ? `<section><h2>${name}</h2>${rows}</section>` : '');
  const prods = `<a class="nv" href="#/products" title="Products"${cur(here === 'products')}>${icon.bag}<span>Products</span></a><div class="subs">${L.groups.map(x => `<a class="nv sub" href="${link.group(x.name)}"${cur(x.name === g)}><span>${esc(gn(x.name))}</span></a>`).join('')}</div>`;
  $('#side').innerHTML = `<div class="top"><a class="brand" href="#/"><span class="mark">${mark()}</span><span><b>${BRAND}</b><small>Photo library</small></span></a><button class="ib slimmer" type="button" data-do="slim" aria-label="${document.body.classList.contains('slim') ? 'Open the menu' : 'Make the menu small'}" title="${document.body.classList.contains('slim') ? 'Open the menu' : 'Make the menu small'} ([)">${icon.side}</button></div>
    <section>${NAV.map(x => nv(x)).join('')}${L.look ? '' : nv(['sort', TODO, 'todo'], sort)}</section>
    ${sec('Collections', prods + nav2().map(x => nv(x)).join(''))}
    ${L.look ? '' : sec('Sharing', nv(SHARE()))}
    ${LOOK ? '' : `<div class="end">${nv(['settings', SET, 'gear'])}<a class="nv" href="../v6/" title="Back to ${APP_NAME}">${icon.back}<span>Back to ${APP_NAME}</span></a></div>`}`;
  $('#tabs').innerHTML = [['', 'Home', 'home'], ['shoots', 'Shoots', 'cam'], ['more', 'Browse', 'fold']].map(([id, n, ic]) => `<a href="#/${id}"${cur(here === id || (id === 'more' && ['products', 'all', 'group', 'product', 'tags', 'archive', 'sells', 'creators', 'brand', 'campaigns', 'sort', 'sent', 'links'].includes(here)) || (id === 'shoots' && here === 'shoot'))}>${icon[ic]}<span>${n}</span></a>`).join('') + (L.look ? '' : `<button type="button" data-do="add">${icon.up}<span>Upload</span></button>`); if (LOOK) return; $('#top .add').hidden = !!L.look; if (['settings', 'activity', 'guide', 'out'].includes(here)) $('#top .gear').setAttribute('aria-current', 'page'); else $('#top .gear').removeAttribute('aria-current');
}
const TODO = 'Needs tags', SET = 'Settings';
/* A shoot is named after the photographer, or after what it was. Only a person's name gets "Photos by". */
const byWho = (w, l) => (person(w) && !l?.some(f => f.from && f.from !== w) ? `Photos by ${w}` : w);
const mark = () => { const f = L && (L.mark ? { img: L.mark, areas: new Set() } : L.files.find(x => x.areas.has('brand') && /clover/i.test(x.n) && x.img)); return f ? `<img src="${esc(pic(f, 96))}" alt="">` : BRAND[0]; };
const home = () => `<a class="brand" href="#/" aria-label="${BRAND}, home">${L ? `<span class="mark">${mark()}</span>` : ''}<span>${BRAND}</span></a>`;
function topbar() {
  if (L?.kind === 'set') { $('#top').innerHTML = `${home()}<i class="sp"></i><span class="again" hidden></span>`; return; }
  $('#top').innerHTML = `${home()}<form class="search" role="search">${icon.find}<input type="search" name="q" aria-label="Search the library" placeholder="${L?.one ? 'Search these photos' : innerWidth < 350 ? 'Search photos' : innerWidth < 1200 ? 'Say what is in the picture' : 'Say what is in the picture, or type a product'}" autocomplete="off" enterkeyhint="search"><kbd aria-hidden="true">/</kbd><button class="ib" type="button" data-do="noq" aria-label="Clear the search" hidden>${icon.x}</button></form>${LOOK ? '' : `<i class="sp"></i><button class="btn pri add" type="button" data-do="add">${icon.up}Upload files</button><a class="ib gear" href="#/settings" aria-label="Settings">${icon.gear}</a>`}`;
  const i = $('#top input'); let t; $('#top form').onsubmit = e => { e.preventDefault(); clearTimeout(t); const on = parts().path[0] === 'find', said = i.value.trim(); find(said); i.blur(); if (on && said) head1(); };
  i.oninput = () => { clearTimeout(t); t = setTimeout(() => find(i.value), 220); };
}
let FROM = '';   // the page a search started on: clearing the words goes back there
function find(v) { v = v.trim(); if (v) { const h = '#/find?q=' + enc(v); parts().path[0] === 'find' ? (history.replaceState(null, '', h), draw()) : (FROM = location.hash, go(h)); } else if (parts().path[0] === 'find') go(FROM || '#/'); }

/* ================= pages ================= */
/* Files that came in since the link was made are looked at before a visitor sees them. */
/* On a phone the way back is one arrow in front of the name. */
const backTo = c => (c.length > 1 ? c[c.length - 2][1] : c.length && c[0][1] !== '#/shoots' ? '#/more' : '');
/* One heading for every page: the name, a gray count beside it, what you can do on the right. The way up shows only on a page inside another one. */
const head = (title, sub = '', crumbs = [], right = '') => `${crumbs.length > 1 ? `<nav class="crumb" aria-label="Where you are">${crumbs.slice(0, -1).map(([n, h], i) => `${i ? icon.r : ''}<a href="${h}">${esc(n)}</a>`).join('')}</nav>` : ''}<div class="hd">${backTo(crumbs) ? `<a class="bk ib" href="${backTo(crumbs)}" aria-label="Back">${icon.l}</a>` : ''}<h1>${esc(title)}</h1><span class="mut num">${sub}</span>${right ? `<span class="r">${right}</span>` : ''}</div>`;
/* Two or three views of one subject: tabs under the heading. */
const views = (rows, now) => `<nav class="views" aria-label="Views">${rows.map(([h, n, c]) => `<a href="${h}"${h === now ? ' aria-current="page"' : ''}>${n}${c ? `<em class="num">${num(c)}</em>` : ''}</a>`).join('')}</nav>`;
const tile = (href, name, list, small = '') => { const f = face(list); return `<a class="tile" href="${href}"><span class="ph${f && onGray(f) ? ' wh' : ''}${f && onGray(f) && pale(f) ? ' pale' : ''}">${f ? `<img src="${esc(pic(f))}" alt="" loading="lazy">` : ''}</span><span class="nm"><span>${esc(name)}</span><em>${num(list.length)}</em></span>${small ? `<small>${small}</small>` : ''}</a>`; };
/* Three photos in one tile: a shoot is a set, not one picture. */
const mosaic = l => { const p = l.filter(f => pic(f)), at = [0, .5, .99].map(x => p[Math.floor(x * p.length)]).filter((f, i, z) => f && z.indexOf(f) === i); return `<span class="ph n${at.length}">${at.map(f => im(f, 420, 1)).join('')}</span>`; };
const shootTile = x => { const g = ready(x.files), f = face(x.files), rest = (g.length > 3 ? g : x.files).filter(y => y !== f); return `<a class="tile" href="${link.shoot(x.key)}">${mosaic([f, ...rest.filter((_, i) => i % Math.max(1, Math.floor(rest.length / 2)) === 0)].filter(Boolean).slice(0, 3))}<span class="nm"><span>${esc(shootHead(x)[0])}</span><em>${num(x.files.length)}</em></span><small>${shootSub(x)}</small></a>`; };
/* Two shoots can share a month: one with its own name leads with that. A visitor's "Shoot 2" is a number, not a name. */
/* A shoot someone named on its link is called that. One from Air is often called after its photographer, so its month leads. */
const shootHead = s => (s.who && !/^Shoot \d+$/.test(s.who) && (byWho(s.who) === s.who || s.files?.some(f => f.up) || L.links.some(l => l.shoot === s.key)) ? [s.who, s.title] : [s.title, s.who]);
/* The same two lines for a shoot that may have no files yet, from its name alone. */
const headOf = k => shootHead(L.shoots.find(x => x.key === k) || { key: k, ...shootName(k) });
const shootSub = s => { if (LOOK && !L.raw) return s.title ? esc(shootHead(s)[1]) : ''; const r = ready(s.files).length, nw = s.files.filter(fresh1).length; if (nw && !L.look) return `${s.title && shootHead(s)[1] ? esc(shootHead(s)[1]) + ', ' : ''}${num(nw)} new to check`; const raw = s.files.length - r; const by = s.title ? shootHead(s)[1] : ''; return `${by ? esc(by) + ', ' : ''}${!raw ? (by ? 'all' : 'All') + ' ready to use' : r ? `${num(r)} ready, ${num(raw)} raw` : (by ? 'all' : 'All') + ' raw'}`; };

/* Home shows what the search can do: real questions, each with the pictures it finds right now. One that finds under three is left out. */
const ASKS = ['gold wedge in the leaves', 'golfer in a bunker', 'club in a shopping cart', 'hands holding a club', 'golfer swinging', 'hat on white'];
/* These covers are wider than tall, so the wide pictures come first: a tall one loses the golfer's head. */
const wide1 = l => [...l].sort((a, b) => (b.w > b.h) - (a.w > a.h));
const askRow = () => { const l = ready(live()).filter(f => f.t === 'photo' && pic(f)), got = []; for (const q of ASKS) { const x = search(l, q), p = x.hit.length ? x.hit : x.maybe; if (p.length > 2 && !(x.loose || []).length) got.push([q, wide1(p)]); if (got.length === 3) break; }
  return got.length < 2 ? '' : `<div class="sec ask0"><h2>Ask for a photo in your own words</h2></div><div class="asks">${got.map(([q, p]) => `<a class="ask1" href="#/find?q=${enc(q)}"><span class="a3">${p.slice(0, 3).map(f => im(f, 480, 1)).join('')}</span><span class="a1">${icon.find}<b>${esc(q)}</b><em>${num(p.length)}</em></span></a>`).join('')}</div>`; };
/* A photo beside the ad that was made from it, and what that did. The ad shown is the one that sold the most. */
const usd = n => `$${num(Math.round(n))}`, unspent = s => !s.spend && !s.sales, roasOf = s => { if (unspent(s)) return 'No numbers'; if (s.sales == null) return 'No sales data'; if (!s.sales) return 'No sales'; if (s.roas == null) return 'No spend'; const goal = L.sells?.goal, just = goal && s.roas < goal && +s.roas.toFixed(1) >= goal; return `${s.roas.toFixed(just ? 2 : 1)} ROAS`; };   // 2.46 never reads as a goal of 2.5. unspent: an ad from before our numbers begin, so nothing is said about its sales
const didSell = s => unspent(s) ? `No spend${L.sells?.since ? ` since ${day(L.sells.since + 'T12:00')}` : ''}` : `${s.sales ? `${pl(s.sales, 'sale')}, ` : ''}${usd(s.spend)} spent`;
const topAd = s => [...s.ads].filter(a => a.picture).sort((a, b) => (b.sales || 0) - (a.sales || 0) || b.spend - a.spend)[0];
/* An ad is shown whole. Where it is not as tall as the frame, a soft copy of itself fills the rest. */
const adPic = a => `<span class="adp">${a ? `<img class="soft" src="${esc(a.picture)}" alt="" loading="lazy"><img src="${esc(a.picture)}" alt="${esc(a.name || '')}" loading="lazy">` : ''}</span>`;
/* The product and its color: half of these photos have a camera's name. */
const whatIs = f => { const p = f.tags.product.filter(x => x !== NONE); return p.length ? [p.slice(0, 2).join(' and '), f.tags.color.length === 1 ? f.tags.color[0].toLowerCase() : ''].filter(Boolean).join(', ') : caption(f); };
const sell = f => { const s = f.sold, a = topAd(s), others = s.n - 1; return `<button class="sell" type="button" data-sell="${f.id}" aria-label="${esc(`${whatIs(f)}: ${roasOf(s)}, ${didSell(s)}, ${pl(s.n, 'ad')}${s.on ? ', on now' : ''}`)}"><span class="duo">${im(f, 720, 1)}${adPic(a)}${others > 0 ? `<em>+${num(others)}</em>` : ''}</span><b class="ro num${s.won ? ' yes' : s.sales ? '' : ' no0'}">${roasOf(s)}${s.on ? '<i class="on2">On now</i>' : ''}</b><span class="num">${didSell(s)}</span><small>${esc(whatIs(f))}</small></button>`; };
const sellRow = () => { const w = L.sells ? sellers(L).won : []; return w.length < 2 ? '' : `<div class="sec sell0"><h2>Photos that sell</h2><a class="lnk r" href="#/sells">See what sells</a></div><div class="sells">${w.slice(0, 3).map(sell).join('')}</div>`; };
/* The best wide picture of what the link is for, taken out on the course. Photos on white make no cover. */
const topPic = () => { if (!L.one || L.kind === 'set') return ''; const l = ready(live()).filter(f => f.t === 'photo' && pic(f) && f.w > f.h * 1.2 && f.tags.place.includes('On the course')), f = outside(l) || l[0]; return f ? `<div class="top2"><img src="${esc(pic(f, 1600))}" alt=""></div>` : ''; };

const PAGES = {
  ''() {
    if (LOOK && (L.one || !L.shoots.length)) return L.files.length ? topPic() + head(L.one?.[0] || 'All files', L.one?.[0].startsWith(howMany(L.files)) ? `From ${BRAND}` : [L.one?.[1], `${howMany(L.files)} from ${BRAND}`].filter(Boolean).join('. ')) + files(live(), { set: L.kind === 'set' }) : head(...(L.one || ['All files'])) + '<div class="empty"><b>Nothing here right now</b><span>Ask the person who sent you the link.</span></div>';
    const s = L.shoots.find(x => ready(x.files).some(f => f.t === 'photo' && f.tags.place.includes('On the course'))) || L.shoots[0], need = [];
    if (!s) return `<div class="empty"><b>Nothing here yet</b><span>${L.owner ? `Read ${BRAND}'s folders from Air. It only looks. Nothing in Air changes.` : 'The owner has not read the folders from Air yet.'}</span>${L.owner ? `<button class="btn pri" type="button" data-do="sync">Read the folders</button>` : ''}</div>`;
    for (const x of L.shoots) { const nw = L.look ? [] : x.files.filter(f => fresh1(f) && f.pick !== 'No'); if (nw.length) { need.push([link.shoot(x.key), shootHead(x)[0], `${num(nw.length)} new to check`, face(nw)]); continue; } const n = x.files.filter(f => f.state !== 'archive' && needsProduct(f)); if (n.length) { const p = piles(n); need.push([`#/shoot/${enc(x.key)}/filed`, shootHead(x)[0], `${pl(n.length, kindWord(n))} ${it(n.length, 'needs', 'need')} a product`, p[0][Math.floor(p[0].length / 2)]]); } }
    for (const [k, t, w] of [['doing', KIND.doing.ask, 'with a person']]) { const n = live().filter(f => asks(f, k)); if (n.length) need.push([`#/sort/${k}`, t, `${pl(n.length, 'photo')} ${w}`, n[Math.floor(n.length / 2)]]); }
    const all5 = s.files.length, r = ready(s.files), shots = r.filter(f => f.t === 'photo' && f.tags.people.includes('No people') && f.tags.place.includes('On the course')), use = shots.length > 4 ? shots : r, big = use.find(f => f.w > f.h) || use[0], step = Math.max(1, Math.floor(use.length / 6)), few = use.filter((f, i) => f !== big && i % step === 0).slice(0, 5), end1 = few[4] || few[few.length - 1] || big;
    return `<div class="home"><h1 class="sr">${BRAND} library</h1>${!LOOK && isNew() ? `<div class="new"><span>New here?<i> See how it works in a minute.</i></span><button class="btn sm" type="button" data-do="tour">Show me around</button><button class="ib" type="button" data-do="notour" aria-label="No thanks">${icon.x}</button></div>` : ''}<div class="lead${L.look ? ' solo' : ''}"><div class="heroes"><a class="hero" href="${link.shoot(s.key)}"><img src="${esc(pic(big, 1600))}" alt=""><span><span>${s === L.shoots[0] ? 'Newest photo shoot' : 'Latest on the course'}</span><b>${esc(shootHead(s)[0])}</b>${shootHead(s)[1] ? `<span>${esc(byWho(shootHead(s)[1], s.files))}</span>` : ''}<span>${shootSub({ files: s.files })}</span></span></a>
      <div class="strip">${few.slice(0, 4).map(f => `<a href="${link.shoot(s.key)}?f=${f.id}"><img src="${esc(pic(f, 320))}" alt="${esc(caption(f))}"></a>`).join('')}<a class="all" href="${link.shoot(s.key)}" aria-label="See all ${num(all5)}"><img src="${esc(pic(end1, 320))}" alt=""><b class="num"><i>+${num(all5 - few.slice(0, 4).length - 1)}</i><i>+${num(all5 - few.slice(0, 3).length - 1)}</i></b></a></div></div>
      ${L.look ? '' : `<section class="need${need.some(x => / new to check$/.test(x[2])) ? ' now' : ''}"><h2>To do</h2>${need.length ? need.slice(0, 4).map(([h, b, sm, f]) => `<a href="${h}">${f ? im(f, 160) : '<i></i>'}<span><b>${esc(b)}</b><small>${esc(sm)}</small></span>${icon.r}</a>`).join('') + `<a class="lnk" href="#/sort">See the whole list</a>` : '<p>Nothing right now. Every photo has a product.</p>'}</section>`}</div>
      ${sellRow()}${askRow()}<div class="sec o1"><h2>Products</h2><a class="lnk r" href="#/products">All products</a></div><div class="tiles six">${L.groups.map(g => tile(link.group(g.name), gn(g.name), live().filter(f => f.group.includes(g.name)))).join('')}</div>
      <div class="sec"><h2>Shoots</h2><a class="lnk r" href="#/shoots">All shoots</a></div><div class="tiles four">${L.shoots.slice(0, 4).map(shootTile).join('')}</div></div>`;
  },
  all: () => head('All files', '', [['All files', '#/all']], `<a class="btn sm qt wide1" href="#/tags">${icon.tag}Tags</a>${inArea('archive').length || L.files.some(f => f.state === 'archive') ? `<a class="btn sm qt wide1" href="#/archive">${icon.box}Archive</a>` : ''}`) + files(live()),
  shoots() {
    const now = new Date().toISOString(), [s, ...rest] = L.shoots, wait = L.look ? [] : L.links.filter(l => !l.n && !l.closed_at && l.ends_at > now && l.token), y = x => (x.when || '').slice(0, 4), years = [...new Set(rest.map(y))];
    const good = s ? ready(s.files).filter(f => f.t === 'photo') : [], p = s ? [face(s.files), ...(good.length > 4 ? good : s.files).filter(f => f.t === 'photo' && pic(f) && f !== face(s.files))] : [], step = Math.max(1, Math.floor((p.length - 1) / 4)), five = p.filter((f, i) => f && (!i || (i - 1) % step === 0)).slice(0, 5);
    return head('Shoots', '', [['Shoots', '#/shoots']], L.look ? '' : `<button class="btn" type="button" data-do="newshoot">${icon.plus}New shoot</button>`)
      + (wait.length ? `<div class="waits">${wait.slice(0, 6).map(l => { const t = headOf(l.shoot); return `<div class="wait1"><i>${icon.cal}</i><button class="w1" type="button" data-plan="${esc(l.id)}" aria-label="Change ${esc(t[0])}"><b>${esc(t[0])}</b><small>${[l.day ? `Shoot day ${day(l.day + 'T12:00')}` : 'No files yet', l.who ? esc(l.who) : ''].filter(Boolean).join(', ')}</small></button><button class="btn sm" type="button" data-copy="${esc(sendUrl(l))}">${icon.copy}Copy link</button></div>`; }).join('')}</div>` : '')
      + (!s ? `<div class="empty">${icon.cam}<b>No shoots yet</b><span>Each shoot gets its own page here, with the photographer's files in it.</span></div>` : `<a class="cover n${five.length}" href="${link.shoot(s.key)}"><span class="cv">${five.map((f, i) => im(f, i ? 720 : 1600)).join('')}</span><span class="ct"><b>${esc(shootHead(s)[0])}</b><small>${shootSub(s)}</small></span></a>`)
      + years.map(v => `<div class="sec"><h2>${years.length > 1 || (s && v !== y(s)) ? v || 'No date' : 'Earlier'}</h2></div><div class="tiles ask">${rest.filter(x => y(x) === v).map(shootTile).join('')}</div>`).join('');
  },
  shoot(key, tab) {
    const s = L.shoots.find(x => x.key === key); if (!s) return rereads() || missing('That shoot is not here any more.', '#/shoots', 'All shoots');
    if (tab === 'filed' && !LOOK) return filed(s);
    const one = parts().q.get('product'); if (one && !FILTER.product) FILTER.product = [one];   // before the product tiles, so the right one is pressed
    const got = s.files.filter(f => f.state !== 'archive'), no = got.filter(needsProduct), fresh = L.look ? [] : got.filter(f => fresh1(f) && f.pick !== 'No'), by = counts(got, 'product').filter(x => x[0] !== NONE), t = shootHead(s), sentBy = [...new Set(got.map(f => f.from).filter(Boolean))];
    if (AT !== keyOf() && fresh.some(f => !one || f.tags.product.includes(one))) { WAS = SHOW; SHOW = 'new'; }   // a shoot with files nobody has looked at opens on those
    const cells = [...(no.length && !L.look ? [{ t: 'No product yet', n: no.length, f: no.find(f => pic(f)), href: `${link.shoot(key)}/filed`, warn: 1 }] : []), ...by.map(([p]) => ({ t: p, k: 'product', v: [p], l: got.filter(f => f.tags.product.includes(p)) }))];
    return head(t[0], [t[1] === s.who ? esc(byWho(s.who, s.files)) : esc(t[1]), !L.look && sentBy.length === 1 && sentBy[0] !== s.who ? `photos by ${esc(sentBy[0])}` : ''].filter(Boolean).join(', '), [['Shoots', '#/shoots'], [t[0], link.shoot(key)]], LOOK ? '' : `${fresh.length ? `<button class="btn" type="button" data-do="allready">${icon.ok}Mark ${num(fresh.length)} ready</button>` : ''}${got.some(f => !unseen(f)) ? shareBtn('shoot', key) : ''}`) + (s.plan ? `<p class="plan"><b>What to shoot</b>${esc(s.plan)}</p>` : '') + (cells.length > 1 || no.length ? has(cells, got) : '') + files(s.files, { part: true, has: cells.length > 1 || no.length ? cells : [] });
  },
  products: () => head('Products', '', [['Products', '#/products']]) + L.groups.map(g => `<div class="sec"><h2><a href="${link.group(g.name)}">${esc(gn(g.name))}</a></h2><a class="lnk r" href="${link.group(g.name)}">All ${num(live().filter(f => f.group.includes(g.name)).length)}</a></div><div class="tiles">${g.products.map(p => tile(link.product(p), p, live().filter(f => f.tags.product.includes(p)))).join('')}</div>`).join(''),
  group(g) {
    const x = L.groups.find(y => y.name === g); if (!x) return missing('That folder is not here any more.', '#/products', 'All products');
    return head(gn(g), '', [['Products', '#/products'], [gn(g), link.group(g)]]) + `<div class="tiles${x.products.length === 6 ? ' six' : ''}">${x.products.map(p => tile(link.product(p), p, live().filter(f => f.tags.product.includes(p)))).join('')}</div><div class="sec"><h2>Everything in ${esc(gn(g))}</h2></div>` + files(live().filter(f => f.group.includes(g)), { product: true, names: true });
  },
  product(p) {
    const g = L.groupOf.get(p), l = live().filter(f => f.tags.product.includes(p)), cells = PARTS.map(([t, k, v]) => ({ t, k, v, l: l.filter(f => SIEVE.find(x => x.id === k).of(f).some(x => v.includes(x))) }));
    if (!l.length) return g ? head(p, '', [['Products', '#/products'], [gn(g), link.group(g)], [p, link.product(p)]]) + `<div class="empty">${icon.pics}<b>No photos of this yet</b><span>Open a photo and add the product, or plan a shoot for it.</span>${L.look ? '' : `<button class="btn" type="button" data-do="newshoot">${icon.plus}New shoot</button>`}</div>` : rereads() || missing('That product is not here.', '#/products', 'All products');
    return head(p, '', [['Products', '#/products'], ...(g ? [[gn(g), link.group(g)]] : []), [p, link.product(p)]], shareBtn('product', p)) + (l.length > 1 ? has(LOOK ? cells.filter(x => x.l.length) : cells, l) : '') + files(l, { names: true, has: cells });
  },
  sells(tab) {
    const d = L.sells, h = head('What sells', '', [['What sells', '#/sells']]); if (L.look && !d && LOOK) return missing('That page is not here.', '#/', 'Home');
    if (!d) return h + (SELLS?.error ? `<p class="mut">${esc(SELLS.error)}</p><p><button class="btn" type="button" data-do="sells">Try again</button></p>` : '<p class="mut" role="status">Loading the ads.</p>');
    if (!d.at) return h + `<div class="empty">${icon.sell}<b>The ads are not compared yet</b><span>Once they are, every photo shows which ads it is in and how they sold.</span></div>`;
    const { won, rest } = sellers(L), none = live().filter(f => STAGE.ready(f) && f.inads.includes(NO_AD)), top = h + views([['#/sells', 'In our ads', won.length + rest.length], ['#/sells/new', NO_AD, none.length]], tab === 'new' ? '#/sells/new' : '#/sells');
    if (tab === 'new') return top + `<p class="says">Ready to use, and we found no picture ad with them${d.since ? ` since ${day(d.since + 'T12:00')}` : ''}. Clips are not checked.</p>` + files(none, { all: true, names: true });
    const goal = d.goal ? `3 or more sales at ${d.goal} ROAS or better` : '', old = rest.filter(f => unspent(f.sold)), some = rest.filter(f => !unspent(f.sold) && f.sold.sales !== 0), zero = rest.filter(f => !unspent(f.sold) && f.sold.sales === 0);
    const fold = (t, l, what, open) => (l.length ? `<div class="sec"><h2>${t}</h2><span class="mut num">${pl(l.length, 'photo')}</span><button class="lnk r" type="button" data-do="${what}" aria-expanded="${!!open}">${open ? 'Hide' : 'Show'} them</button></div>${open ? `<div class="sells sm">${l.map(sell).join('')}</div>` : ''}` : '');
    return top + (won.length ? `<div class="sec first"><h2>Winners</h2><span class="mut">${goal}</span></div><div class="sells">${won.map(sell).join('')}</div>` : '') + (some.length ? `<div class="sec"><h2>${won.length ? 'Also in our ads' : 'In our ads'}</h2><span class="mut">Most sales first</span></div><div class="sells sm">${some.map(sell).join('')}</div>` : '')
      + fold('No sales', zero, 'nosales', ZERO) + fold(didSell({}), old, 'nospend', IDLE)
      + `<p class="mut foot1">We compared ${d.looked >= d.of ? `all ${num(d.of)}` : `${num(d.looked)} of the ${num(d.of)}`} picture ads that ran${d.since ? ` since ${day(d.since + 'T12:00')}` : ''} with the library, last on ${day(d.at)}. Sales are Triple Whale's and spend is Meta's, from that day on. An ad with two photos counts for both.</p>`;
  },
  creators: () => area('Creator clips', 'creators'), brand: () => area('Brand kit', 'brand'), campaigns() {
    if (L.look) return area('Campaigns', 'campaigns'); const l = inArea('campaigns').filter(f => f.state !== 'archive');
    if (!ADS) used().then(u => { ADS = u.ads; if (parts().path[0] === 'campaigns') draw(true); });
    const ads = (ADS || []).filter(a => a.picture), many = MOREADS ? ads : ads.slice(0, innerWidth <= 560 ? 4 : Math.max(3, Math.floor((($('#main')?.clientWidth || 1200) - 56 + 14) / 164)));
    return head('Campaigns', '', [['Campaigns', '#/campaigns']]) + (ads.length ? `<div class="sec first"><h2>Finished ads</h2>${ads.length > many.length ? `<button class="lnk r" type="button" data-do="moreads">All ${num(ads.length)}</button>` : `<span class="mut num">${pl(ads.length, 'ad')}</span>`}</div><div class="tiles adsg">${many.map(a => `<a class="tile" href="${esc(a.card.url)}" target="_blank" rel="noopener"><span class="ph"><img src="${esc(a.picture)}" alt="" loading="lazy">${a.video ? `<b class="bg">${icon.play}Clip</b>` : ''}</span><span class="nm"><span>${esc(a.card.title || a.name)}</span></span><small class="${a.state === 'on' ? 'on1' : ''}">${esc(a.name)}${a.state === 'none' ? '' : `. ${esc(a.says)}`}</small></a>`).join('')}</div>` : ADS ? '' : '<p class="mut" role="status">Loading the finished ads.</p>') + (l.length ? `<div class="sec with"><h2>Campaign files</h2><span class="mut num">${pl(l.length, 'file')}</span></div>` + files(l, { all: true, names: true, said: true }) : '');
  },
  archive: () => head('Archive', pl(L.files.filter(f => f.state === 'archive').length, 'file'), [['All files', '#/all'], ['Archive', '#/archive']]) + files(L.files.filter(f => f.state === 'archive'), { all: true, names: true, said: true }),
  more: () => {
    const wait = L.look ? 0 : live().filter(needsProduct).length, box = (name, rows) => (rows.length ? `<section>${name ? `<h2>${name}</h2>` : ''}<div>${rows.map(([id, n, ic, em]) => `<a href="${/^[.#]/.test(id) ? id : `#/${id}`}"><i>${icon[ic]}</i><span>${n}</span>${em ? `<em>${em}</em>` : ''}${icon.r}</a>`).join('')}</div></section>` : '');
    return head('Browse') + `<div class="tiles six three">${L.groups.map(g => tile(link.group(g.name), gn(g.name), live().filter(f => f.group.includes(g.name)))).join('')}</div><div class="menu">${box('Files', [['all', 'All files', 'pics'], ...(L.look ? [] : [['sort', TODO, 'todo', wait ? num(wait) : '']]), ...nav2(), TAGS, ...(L.files.some(f => f.state === 'archive') ? [['archive', 'Archive', 'box']] : [])])}${L.look ? '' : box('Sharing', L.owner ? [['links', 'Photos you send', 'give'], ['sent', 'Photos you ask for', 'ask']] : [SHARE()])}${LOOK ? '' : box('Library', [['settings', SET, 'gear'], ['guide', 'How a photo shoot works', 'book'], ['../v6/', `Back to ${APP_NAME}`, 'back']])}</div>`;
  },
  find() {
    const { q } = parts(), text = q.get('q') || '', set = KINDS.filter(k => q.get(k.id)).map(k => [k.id, q.get(k.id)]);
    const r = text ? search(live(), text, { look: L.look }) : null, keep1 = l => l.filter(f => set.every(([k, v]) => f.tags[k].includes(v)));
    let base = keep1(r ? r.hit : live()), maybe = keep1(r ? r.maybe : []), note = ''; const next = r?.next ? keep1(r.next.files) : [], n = [...base, ...maybe];
    if (r) note = [r.said && `Showing "${r.said}".`, ...r.notes, r.left.length && `No file says "${r.left.join('", "')}", so that was left out.`, r.loose?.length && `Nothing has all of that. These leave out "${r.loose.join('", "')}".`, next.length && n.length && `Only ${pl(n.length, (n.every(f => f.state === 'original') ? 'raw ' : '') + kindWord(n))} ${it(n.length, 'has', 'have')} all of that${n.some(STAGE.ready) && !n.every(STAGE.ready) ? `, ${num(n.filter(STAGE.ready).length)} ready to use` : ''}.`, r.ads && n.length && n.every(f => f.areas.has('campaigns')) && 'These are the campaign files.'].filter(Boolean).join(' ');
    /* No tag says it, but the pictures do: then those are the answer, and the line above them says where it comes from. */
    if (text && !base.length && maybe.length) { base = maybe; maybe = []; note = `${note} Found by what is in the picture, not by a tag.`.trim(); }
    const title = set.map(x => x[1]).join(', ') || 'Search', back = L.one ? `<nav class="crumb keep"><a href="#/">${icon.l}Back to all ${num(L.files.length)}</a></nav>` : '';
    const top = said => (text ? head(said).replace('</h1>', () => `<span class="sr"> for ${esc(text)}</span></h1>`) : head(title, said));   // the words are in the search box right above, so the heading says what came back
    if (!base.length && !maybe.length) return back + top(text ? 'No matches' : 'No files') + `<div class="empty">${text ? r.notes.map(x => `<b>${esc(x)}</b>`).join('') : '<b>Nothing matches that</b>'}<span>Try fewer words${L.one ? '.' : ', or one of these.'}</span>${L.one ? '<a class="btn" href="#/">See everything</a>' : `<span class="go">${counts(live(), 'product').filter(x => x[0] !== NONE).slice(0, 4).map(([v]) => `<a class="btn sm" href="${link.product(v)}">${esc(v)}</a>`).join('')}</span><a class="lnk" href="#/tags">See every tag${icon.r}</a>`}</div>`;
    const list = files(base, { also: maybe, next, out: r?.next?.out, by: text && (BY[0] === text ? BY[1] : r.sort || BEST[0]), said: true });   // first, so the heading counts what the page shows
    return back + top(base.length ? howMany(SURE.length || CHOSE === keyOf() || Object.values(FILTER).some(l => l.length) ? SURE : base) : 'No file is tagged with that') + (note || (r?.ads && !LOOK) ? `<p class="says" role="status">${esc(note)}${r?.ads && !LOOK ? ` <a class="lnk" href="#/campaigns">Open Campaigns${icon.r}</a>` : ''}</p>` : '') + list;
  },
  tags() {
    const row = k => { const c = counts(live(), k.id); if (!c.length && !(k.own && !LOOK)) return ''; return `<section><h2>${k.own ? 'Your own tags' : k.label}</h2><div>${c.map(([v, n]) => `<a class="v" href="${link.tag(k.id, v)}">${k.id === 'color' ? dot(v) : ''}${esc(v)}<em class="num">${num(n)}</em></a>`).join('') || '<span class="mut">None yet. Open a photo and press Add next to "Your own".</span>'}</div></section>`; };
    return head('Tags', '', [['All files', '#/all'], ['Tags', '#/tags']], L.look ? '' : `<button class="btn" type="button" data-do="maketag">${icon.plus}Make a tag</button>`) + `<div class="kinds">${[KIND.tag, ...KINDS.slice(1).filter(k => !k.own), KINDS[0]].map(row).join('')}</div>`;
  },
  sort(kind) {
    if (kind && KIND[kind]) { const n = live().filter(f => asks(f, kind)); return head(KIND[kind].ask, 'Pick the ones that match, then tag them together', [[TODO, '#/sort'], [KIND[kind].label, `#/sort/${kind}`]]) + (n.length ? files(n, { all: true, tag: kind }) : done()); }
    const rows = L.shoots.map(s => [s, s.files.filter(needsProduct)]).filter(x => x[1].length), ask = ['doing'].map(k => [k, live().filter(f => asks(f, k))]).filter(x => x[1].length);
    if (!rows.length && !ask.length) return head(TODO, '', [[TODO, '#/sort']]) + done();
    const sum = rows.reduce((n, x) => n + x[1].length, 0), box = x => `<div class="tiles ask">${x}</div>`, li = (h, l, b, sm) => { return `<a class="tile" href="${h}">${mosaic(l)}<span class="nm"><span>${esc(b)}</span></span><small>${esc(sm)}</small></a>`; };
    return head(TODO, '', [[TODO, '#/sort']]) + `${rows.length ? `<div class="sec first"><h2>No product yet</h2><span class="mut num">${pl(sum, 'file')}</span></div>${box(rows.map(([s, l]) => li(`#/shoot/${enc(s.key)}/filed`, l, shootHead(s)[0], `${pl(piles(l).length, 'question')}, ${pl(l.length, kindWord(l))}`)).join(''))}` : ''}${ask.length ? `<div class="sec"><h2>Nice to have</h2><span class="mut">Only a person can tell. Skip these if you are busy.</span></div>${box(ask.map(([k, l]) => li(`#/sort/${k}`, l, KIND[k].ask, `${pl(l.length, 'photo')}. Swinging, putting or posing`)).join(''))}` : ''}`;
  },
  sent() {
    if (L.look) return missing('That page is not here.', '#/', 'Home');
    const now = new Date().toISOString(), add = `<button class="btn" type="button" data-do="newshoot">${icon.plus}<span>New<i> upload</i> link</span></button>`;
    const shut1 = l => !!l.closed_at || l.ends_at < now, rows1 = [...L.links].sort((a, b) => shut1(a) - shut1(b));   // the open ones first, each part newest first
    const row = l => { const off = shut1(l), got = l.n ? L.shoots.find(x => x.key === l.shoot) : null, shot = got && face(got.files), t = headOf(l.shoot), to = l.who || (person(t[1] || '') ? t[1] : ''); return `<div class="li up1${off ? ' off' : ''}">${shot ? im(shot, 160, 1, 72) : `<i class="ic">${icon.ask}</i>`}<span><b>${esc(t[0])}</b><small>${[to ? `For ${esc(to)}` : '', l.closed_at ? 'Closed' : off ? 'Ran out' : `Open until ${day(l.ends_at)}`].filter(Boolean).join('. ')}</small></span>${l.n ? `<a class="st in1" href="${link.shoot(l.shoot)}"><b class="num">${pl(l.n, 'file')}</b><small>${l.stuck ? `${num(l.stuck)} did not finish` : l.last ? `Last one ${when(l.last)}` : ''}</small></a>` : `<span class="st">${l.day && l.day > now.slice(0, 10) ? `Shoot day ${day(l.day + 'T12:00')}` : off ? 'No files came' : 'No files yet'}</span>`}<div class="la">${off || !l.token ? '' : `<button class="btn sm" type="button" data-copy="${esc(sendUrl(l))}">${icon.copy}<span>Copy<i> link</i></span></button>`}${l.ends_at < now || !l.token ? '' : `<button class="ib" type="button" data-more2="sent" data-id="${esc(l.id)}" aria-haspopup="dialog" aria-label="More for ${esc(t[0])}">${icon.dots}</button>`}</div></div>`; };
    return head(L.owner ? 'Shared links' : 'Upload links', '', [[L.owner ? 'Shared links' : 'Upload links', '#/sent']], L.links.length ? add : '') + both('#/sent') + (L.links.length ? `<div class="list wide">${rows1.map(row).join('')}</div>` : `<div class="empty">${icon.ask}<b>Ask someone for their photos</b><span>Make a link, send it to the photographer, and their files land here by shoot. They need no sign-in.</span>${add}</div>`);
  },
  links() {
    if (!L.owner) return missing('That page is not here.', '#/', 'Home'); if (Date.now() - LOOKSAT > 4e3) getLooks();
    const add = `<button class="btn" type="button" data-do="makelook">${icon.give}Send photos</button>`, some = Array.isArray(LOOKS) && LOOKS.length;
    return head('Shared links', '', [['Shared links', '#/links']], some ? add : '') + both('#/links') + (!LOOKS ? '<p class="mut" role="status">Loading the list.</p>' : LOOKS.error ? `<p class="mut">${esc(LOOKS.error)}</p>` : some ? looks() : `<div class="empty">${icon.give}<b>Send someone photos</b><span>They open a link, see only what you picked, and download it. They need no sign-in.</span>${add}</div>`);
  },
  settings() {
    const t = L.files.reduce((n, f) => n + (f.b || 0), 0);
    if (L.owner && !TEAM) getTeam();
    return head(SET, '', [[SET, '#/settings']]) + views(SETS(), '#/settings') + `<div class="set"><section><div class="sec first"><h2>People</h2>${L.owner && TEAM && !TEAM.error ? `<button class="btn sm r" type="button" data-do="invite">${icon.plus}Add a person</button>` : ''}</div>${!L.owner ? '<p class="mut">Only the owner can add or remove people.</p>' : !TEAM ? '<p class="mut" role="status">Loading the list.</p>' : TEAM.error ? `<p class="mut">${esc(TEAM.error)}</p>` : people()}</section>
      <section><h2>Files</h2><div class="list"><div class="li"><i class="ic">${icon.fold}</i><span><b>Folders in Air</b><small>${L.synced ? `Checked ${when(L.synced)}` : 'Not checked yet'}. It only looks. Nothing in Air is changed.</small></span>${L.owner ? '<button class="btn sm" type="button" data-do="sync">Check now</button>' : ''}</div><div class="li"><i class="ic">${icon.pics}</i><span><b>In the library</b><small>${pl(L.files.length, 'file')}, ${size(t)}</small></span></div></div></section>
      <section><h2>Help</h2><div class="list"><a class="li" href="#/guide"><i class="ic">${icon.book}</i><span><b>How a photo shoot works</b><small>From the first link to the finished ad</small></span>${icon.r}</a><div class="li"><i class="ic">${icon.play}</i><span><b>Show me around</b><small>Six stops, about a minute</small></span><button class="btn sm" type="button" data-do="tour">Start</button></div></div></section></div>`;
  },
  activity() {
    const pics = c => (Array.isArray(c.ids) ? c.ids : []).map(id => L.byId.get(id)).filter(f => f && pic(f)).slice(0, 1)[0];
    return head(SET, '', [[SET, '#/settings']]) + views(SETS(), '#/activity') + `<div class="list hist">${L.changes.map(c => { const f = pics(c); return `<div class="li${c.undone_at ? ' off' : ''}">${f ? im(f, 160, 1, 72) : `<i class="ic">${icon[c.kind === 'pick' ? (c.value === 'Best' ? 'star' : 'ban') : c.kind === 'state' ? 'ok' : c.kind === 'ads' ? 'ad' : c.kind === 'out' ? (c.value ? 'fout' : 'fin') : c.kind === 'card' ? 'card' : c.kind === 'name' ? 'cam' : 'tag']}</i>`}<span><b>${esc(did(c))}</b><small>${esc(c.by_name)}, ${when(c.at)}${c.undone_at ? `. Undone by ${esc(c.undone_by)}` : ''}</small></span>${c.undone_at || L.look || c.kind === 'card' || c.kind === 'name' ? '' : c.kind === 'out' ? (L.owner && c.value ? '<a class="btn sm qt" href="#/out">See ' + it(c.n, 'it', 'them') + '</a>' : '') : `<button class="btn sm qt" type="button" data-undo="${esc(c.id)}">Undo</button>`}</div>`; }).join('') || ''}</div>${L.changes.length ? '' : `<div class="empty">${icon.tag}<b>Nothing here yet</b><span>Every tag, star and change shows up here, with who did it and an Undo.</span></div>`}`;
  },
  out() {
    if (!L.owner) return missing('That page is not here.', '#/', 'Home'); if (!OUTS || Date.now() - OUTSAT > 4e3) getOuts();
    return head(SET, '', [[SET, '#/settings']]) + views(SETS(), '#/out') + (!OUTS ? '<p class="mut" role="status">Loading the list.</p>' : OUTS.error ? `<p class="mut">${esc(OUTS.error)}</p>` : !OUTS.length ? `<div class="empty">${icon.fout}<b>Nothing is taken out</b><span>A file you take out of the library waits here until you put it back.</span></div>` : `<div class="set"><section><div class="sec first"><h2>${pl(OUTS.length, 'file')}</h2>${OUTS.length > 1 ? '<button class="btn sm r" type="button" data-back1="">Put them all back</button>' : ''}</div><div class="list">${OUTS.slice(0, 300).map(f => `<div class="li">${f.s ? `<picture class="pc wt"><img src="${esc(f.s)}" alt="" loading="lazy"></picture>` : `<i class="ic">${icon.fout}</i>`}<span><b>${esc(f.n)}.${esc(f.x)}</b><small>${[f.sh ? `From ${esc(headOf(f.sh)[0])}` : '', `taken out ${when(f.when)}`].filter(Boolean).join(', ')}</small></span><button class="btn sm" type="button" data-back1="${esc(f.id)}">Put back</button></div>`).join('')}</div>${OUTS.length > 300 ? `<p class="mut">And ${num(OUTS.length - 300)} more.</p>` : ''}</section></div>`);
  },
  guide: () => head('How a photo shoot works', '', [[SET, '#/settings'], ['How a photo shoot works', '#/guide']]) + GUIDE(),
};
const SETS = () => [['#/settings', 'General'], ['#/activity', 'History'], ...(L.owner ? [['#/out', 'Taken out']] : [])];
/* What the owner took out, until it is put back. */
let OUTS = null, OUTSAT = 0;
async function getOuts() { OUTSAT = Date.now(); try { OUTS = (await api('/api/library/out?act=' + ACT)).files; } catch (e) { if (!OUTS?.length) OUTS = Object.assign([], { error: 'The list did not load. Check your connection and open this page again.' }); } OUTSAT = Date.now(); if (parts().path[0] === 'out') draw(true); }
async function putBack(ids) { try { await api('/api/library/out', { ids, back: true }); OUTS = null; await load(); toast(`${pl(ids.length, 'file')} back in the library`); } catch (e) { toast(e.message, null, true); draw(true); } }
const both = now => (L.owner ? views([['#/links', 'Photos you send'], ['#/sent', 'Photos you ask for']], now) : '');
/* A color tag shows its color. */
const DOT = { Gold: '#c9a04a', Black: '#15181d', White: '#ffffff', Green: '#1f7a45', Navy: '#1d2c50', Silver: '#b9bfc8', Tan: '#c8a882', Cream: '#f1e6cf', Pink: '#eda0b4', Teal: '#1f8a8a', Gray: '#8b929c', Red: '#c0342b', Blue: '#3b6fd4', 'Baby blue': '#a8cdea', 'Deep teal': '#0f4f55' };
const dot = v => `<i class="dot" style="background:${DOT[v] || 'conic-gradient(#c0342b,#c9a04a,#1f7a45,#3b6fd4,#c0342b)'}"></i>`;
/* How a shoot goes, from the plan to the ad: what to do, and the button that does it. */
const GUIDE = () => `<ol class="guide">${[
  ['Plan it', 'Press New shoot. Give it a name, the day, who is shooting, and a short list of what you need. You get one link for the photographer.', L.look ? '' : `<button class="btn" type="button" data-do="newshoot">${icon.plus}New shoot</button>`],
  ['The photographer uploads', 'They open the link on a phone or a computer, see your list, and drop in photos, clips and raws. No sign-in. If the internet drops, it goes on where it stopped. You get a note in Locus when the files are in.', ''],
  ['Go through them', `Everything lands under New. Open a photo: the star marks one of the best, the circle with a line turns it down. Then press Mark ready for the rest. New files stay off every link you send.`, `<a class="btn" href="#/shoots">${icon.cam}Open Shoots</a>`],
  ['Name the products', 'Photos of one thing come in groups, so one answer names them all. A new product takes two presses. This is how people find them later.', L.look ? '' : `<a class="btn" href="#/sort">${icon.todo}Open ${TODO}</a>`],
  ['Put them to work', 'Pick photos on any page. Send makes a link for someone outside. The three dots, then Add to a card, hands them to our designer or editor. Download is for you.', L.owner ? `<button class="btn" type="button" data-do="makelook">${icon.give}Send photos</button>` : ''],
].map(([t, s, b], i) => `<li><i>${i + 1}</i><div><h2>${t}</h2><p>${s}</p>${b}</div>${guidePic(i)}</li>`).join('')}</ol>`;
/* Beside each step, the real thing it is about. */
const guidePic = i => { const s = L.shoots.find(x => ready(x.files).filter(f => f.t === 'photo').length > 8), l = s ? ready(s.files).filter(f => f.t === 'photo' && pic(f) && f.w > f.h) : [], g = L.groups.map(x => face(live().filter(f => f.group.includes(x.name)))).filter(Boolean), some = [l.slice(0, 1), l.slice(1, 5), l.slice(5, 9), g.slice(0, 4), [l[9] || l[0]]][i].filter(Boolean); return some.length ? `<span class="gp n${some.length}" aria-hidden="true">${some.map(f => im(f, 480, 1)).join('')}</span>` : ''; };
/* People: the library's own list, beside who already has a sign-in. Adding someone from outside also makes their sign-in,
   for this brand only; both routes are the owner's. */
let ADS = null, MOREADS = 0, ZERO = 0, IDLE = 0;   // the finished ads on our cards
let TEAM = null;
async function getTeam() { TEAM = null; try { const [p, t] = await Promise.all([api('/api/library/people?act=' + ACT), api('/api/team')]); TEAM = { in: p.people, all: t.members.filter(m => !m.removed), domain: t.domain, you: t.you }; } catch (e) { TEAM = { error: e.message }; } if (parts().path[0] === 'settings') draw(true); }
const mayDo = m => (m?.role === 'viewer' ? 'Can look and download' : 'Can change tags and add files');
function people() {
  const row = (e, sub, btn) => `<div class="li"><i class="ic me">${esc(e[0].toUpperCase())}</i><span><b>${esc(e)}</b><small>${sub}</small></span>${btn}</div>`, of = e => TEAM.all.find(m => m.email === e);
  return `<div class="list">${row(TEAM.you || 'You', 'Owner', '')}${TEAM.in.filter(e => e !== TEAM.you).map(e => row(e, mayDo(of(e)), `<button class="btn sm qt" type="button" data-person="${esc(e)}">Remove</button>`)).join('')}</div>`;
}
/* Photo links (look-only). The worker keeps no address: it works each one out again for the owner. */
let LOOKS = null, LOOKSAT = 0;   // read again each time the list is opened: someone may have opened or downloaded one since
async function getLooks() { LOOKSAT = Date.now(); try { LOOKS = (await api('/api/library/looks?act=' + ACT)).looks; } catch (e) { if (!Array.isArray(LOOKS)) LOOKS = { error: e.message }; } LOOKSAT = Date.now(); if (parts().path[0] === 'links') draw(true); }
const shareBtn = (kind, v) => (L.owner ? `<button class="btn" type="button" data-do="makelook" data-kind="${kind}" data-v="${esc(v)}">${icon.give}Send all</button>` : '');
const shootLabel = k => headOf(k).filter(Boolean).join(', ');
const lookSays = l => l.kind === 'set' ? `${howMany(lookFiles(L.files, l))}, picked by hand` : `${l.kind === 'all' ? 'The whole library' : l.kind === 'product' ? l.value : shootLabel(l.value)}, ${howMany(lookFiles(L.files, l))}${l.raw ? ', raw files too' : ''}${l.off_at ? '' : '. Stays up to date'}`;
const looks = () => `<div class="list wide">${LOOKS.map(l => { const k = asLook(l), over1 = !l.off_at && !!l.ends_at && l.ends_at < new Date().toISOString(), soon = !l.off_at && !over1 && !!l.ends_at && Date.parse(l.ends_at) - Date.now() < 14 * 864e5, f = (l.kind === 'set' ? lookFiles(L.files, l) : L.files).find(x => x.t === 'photo' && pic(x) && inLook(x, k)); return `<div class="li look${l.off_at ? ' off' : ''}">${f ? im(f, 160, 1, 72) : `<i class="ic">${icon.give}</i>`}<span><b>${esc(l.who)}</b><small>${esc(lookSays(l))}${LOOKS.some(x => x !== l && x.who === l.who) ? `. Made ${day(l.at)}` : ''}${soon ? `. Ends ${day(l.ends_at)}` : ''}</small></span><span class="st${l.opens && !l.off_at && !over1 ? ' yes' : ''}">${l.off_at ? 'Off' : over1 ? `Ended ${day(l.ends_at)}` : l.got_at ? `Downloaded ${when(l.got_at)}` : l.opens ? `Opened ${when(l.opened_at)}` : 'Not opened yet'}</span><div class="la">${l.off_at || !l.token || over1 ? `<button class="btn sm" type="button" data-look="${esc(l.id)}" data-on="1">Turn on</button>` : `<button class="btn sm" type="button" data-copy="${esc(lookUrl(l.token))}">${icon.copy}<span>Copy<i> link</i></span></button>`}<button class="ib" type="button" data-more2="look" data-id="${esc(l.id)}" aria-haspopup="dialog" aria-label="More for ${esc(l.who)}"${l.off_at || !l.token ? ' disabled' : ''}>${icon.dots}</button></div></div>`; }).join('')}</div>`;
/* What else a link can do sits behind its three dots, so a row stays one line. */
function more2(at) {
  const look = at.dataset.more2 === 'look', l = (look ? LOOKS : L.links).find(x => x.id === at.dataset.id); if (!l) return;
  const opt = (k, ic, t, s = '') => `<button class="opt" type="button" data-k="${k}">${icon[ic]}<span>${t}${s ? `<small>${s}</small>` : ''}</span></button>`;
  pop(at, `<h2>${esc(look ? l.who : headOf(l.shoot)[0])}</h2>${look ? `<a class="opt" href="${esc(lookUrl(l.token))}&mine=${esc(l.mine || '')}" target="_blank" rel="noreferrer">${icon.eye}<span>See what they see</span></a>${l.kind === 'set' ? opt('edit', 'pics', 'Change the photos') : ''}${l.ends_at ? opt('longer', 'cal', 'Keep it longer', `It ends ${day(l.ends_at)}`) : ''}${opt('off', 'ban', 'Turn the link off', `Made ${when(l.at)}`)}` : `<a class="opt" href="${esc(sendUrl(l))}" target="_blank" rel="noopener">${icon.up}<span>Add files yourself</span></a>${l.ends_at > new Date().toISOString() && !l.closed_at ? opt('plan', 'cal', 'Change the shoot', 'The name, the day, what to shoot') : ''}${opt('shut', 'ban', l.closed_at ? 'Open it again' : 'Close the link', `Made by ${esc(l.made_by)}, ${day(l.at)}`)}`}`, p => { p.onclick = e => {
    const k = e.target.closest('[data-k]')?.dataset.k; if (e.target.closest('a.opt')) return closePop(); if (!k) return; e.stopPropagation(); closePop(true);
    if (k === 'edit') return editLook(l); if (k === 'plan') return askFiles(l); if (k === 'longer') return api('/api/library/looks/longer', { id: l.id }).then(r => { l.ends_at = r.ends_at; draw(true); toast(`The link for ${l.who} now works until ${day(r.ends_at)}`); }).catch(er => toast(er.message, null, true)); if (k === 'off') return turnLook(l.id, false);
    if (k === 'shut') { const open = !!l.closed_at; api('/api/library/links/close', { id: l.id, open }).then(() => { l.closed_at = open ? null : new Date().toISOString(); draw(true); toast(open ? 'The link is open again' : 'The link is closed. Nobody can add files with it'); }).catch(er => toast(er.message, null, true)); }
  }; });
}
function editLook(l) { if (EDIT || NEWTAG) over(); KEPT = [...PICK]; const was = lookFiles(L.files, l).map(f => f.id); EDIT = { id: l.id, who: l.who, was }; PICK = new Set(was); NOTES = 1; draw(true); return DO.picked(); }
async function turnLook(id, on) {
  const l = LOOKS.find(x => x.id === id);
  const ended = () => !!l.ends_at && l.ends_at < new Date().toISOString();   // an ended link that is turned on gets its days back, or it would stay dead
  try { if (!on || l.off_at) await api('/api/library/looks/off', { id, on }); l.off_at = on ? null : new Date().toISOString(); if (on && ended()) l.ends_at = (await api('/api/library/looks/longer', { id })).ends_at; redraw(); toast(`The link for ${l.who} is ${on ? `on again${l.ends_at ? ` until ${day(l.ends_at)}` : ''}` : 'off. Photos they already opened or saved stay with them'}`, on ? null : ['Undo', () => turnLook(id, true)]); } catch (e) { redraw(); toast(e.message, null, true); }
}
/* A shoot that came in after this tab was opened is not in its list yet: read the library once more before saying it is not here. */
const rereads = () => { if (Date.now() - READAT < 5e3) return ''; LINE = LINE.then(load).catch(() => { READAT = Date.now(); draw(true); }); return '<p class="mut" role="status">Looking for it.</p>'; };
/* A group's name on the page, in the same case as every other name here. */
const gn = g => String(g || '').replace(/ [A-Z](?=[a-z])/g, x => x.toLowerCase());
const missing = (t, h, n) => `<div class="empty"><b>${t}</b><a class="btn" href="${h}">${n}</a></div>`;
/* What a page holds, at a glance: a small picture for each part, and a press shows only that part. A part with nothing in it says so,
   because that is the next thing to shoot. */
const PARTS = [['In the studio', 'place', ['White background', 'Studio']], ['Outside', 'place', ['On the course', 'Outdoors']], ['With a person', 'people', ['One person', 'Two or more']], ['Clips', 'type', ['Clips']], ['Tall', 'shape', ['Tall']]];
const same2 = (a, b) => !!a && a.length === b.length && a.every(x => b.includes(x));
const isOn = x => !!x.k && same2(FILTER[x.k], x.v);
const has = (cells, every) => { const show = stages(every).show; const used = new Set(); return `<div class="has" role="group" aria-label="What is here">${cells.map(x => {
  const l = x.l || [], n = x.n ?? l.filter(STAGE[show]).length, f = x.f || (x.k === 'product' ? face(l) : l.find(y => pic(y) && STAGE.ready(y) && !used.has(y.id)) || l.find(y => pic(y))), say = n ? num(n) : !l.length ? 'None yet' : show !== 'all' && l.every(STAGE.original) ? `${num(l.length)} raw` : 'None here'; if (f) used.add(f.id);
  const in1 = `${f ? im(f, 160, 1, 80) : `<i class="ic">${icon[x.k === 'type' ? 'vid' : 'pics']}</i>`}<span><b>${esc(x.t)}</b><small class="num">${say}</small></span>`;
  return x.href ? `<a class="h1b${x.warn ? ' warn1' : ''}" href="${x.href}">${in1}</a>` : n ? `<button class="h1b" type="button" data-sift="${x.k}" data-v="${esc(x.v.join('|'))}" aria-pressed="${isOn(x)}">${in1}</button>` : `<span class="h1b no">${in1}</span>`; }).join('')}</div>`; };
const done = () => '<div class="empty"><b>All tagged</b><span>Nothing is waiting for an answer.</span></div>';
const area = (t, a) => { const l = inArea(a).filter(f => f.state !== 'archive'); const has = l.length > ready(l).length && a === 'creators'; return head(t, has ? '' : pl(l.length, l.every(f => f.t === 'video') ? 'clip' : 'file'), [[t, `#/${a}`]]) + files(l, { all: a !== 'creators', names: true, said: !has }); };
const counts = (list, k) => { const c = new Map(); for (const f of list) for (const v of f.tags[k]) c.set(v, (c.get(v) || 0) + 1); return [...c].sort((a, b) => b[1] - a[1]); };

/* A shoot by product: the question that files the rest, where the others went, and what came in. */
const LATER = new Set();   // questions someone skipped, until they ask to see them again
function filed(s) {
  const got = s.files.filter(f => f.state !== 'archive'), wait = got.filter(needsProduct), open = piles(wait), p = open.filter(x => !LATER.has(x[0].id)), all = p[0] || [], keep = all.filter(f => !OUT.has(f.id)), q = all.length ? (keep.length ? keep : all) : null, by = counts(got, 'product'), none = by.find(x => x[0] === NONE)?.[1] || 0;
  /* One answer files a lot of photos here, so they are looked through first. */
  const big = !!q && all.length > 30, look = big && !SEEN.has(all[0].id);
  const every = Math.max(1, Math.floor(got.length / 9)), nine = got.filter((f, i) => pic(f) && i % every === 0).slice(0, 9), said = by.filter(x => x[0] !== NONE);
  const row = (h, l, b, sm, n, c = '') => `<a class="${c}" href="${h}">${l ? `<img src="${esc(pic(l, 160))}" alt="">` : '<i></i>'}<span><b>${esc(b)}</b><small>${esc(sm)}</small></span><em>${num(n)}</em></a>`;
  /* What the shoot, its files and the pictures talk about comes first: hats for "Winter hats". */
  const talk = q ? `${shootHead(s)[0]} ${q.map(f => `${f.n} ${f.r?.words || ''}`).join(' ')}`.toLowerCase().replace(/[_-]/g, ' ') : '', kin = x => { const g = String(L.groupOf.get(x) || '').toLowerCase().replace(/s$/, ''); return !!g && new RegExp(`\\b${g}s?\\b`).test(talk); };
  const rest = L.products.filter(x => !said.some(y => y[0] === x)), order = [...said.map(x => x[0]), ...rest.filter(kin), ...rest.filter(x => !kin(x))];
  const nm = shootHead(s)[0]; return head(nm, q && !L.look ? '' : `${pl(got.length, kindWord(got))}, by product`, q && !L.look ? [[TODO, '#/sort'], [nm, `${link.shoot(s.key)}/filed`]] : [['Shoots', '#/shoots'], [nm, link.shoot(s.key)], ['By product', `${link.shoot(s.key)}/filed`]]) + `<div class="flow${L.look ? ' two' : ''}">${L.look ? '' : `<section class="askit">` + (q ? `<h2>${p.length > 1 ? `${num(p.length)} questions left` : 'One question left'}${open.length > p.length ? `<small class="mut" role="status">${num(open.length - p.length)} skipped</small>` : ''}</h2>${q[0].part ? `<p class="mut">From the folder ${esc(q[0].part)}.</p>` : ''}<div class="q" data-pile="${q.map(f => f.id).join(',')}" data-all="${all.map(f => f.id).join(',')}"><div class="two">${(f => `<button type="button" data-open="${f.id}" data-main aria-label="Look closer" class="${(f.w || 3) >= (f.h || 2) ? 'land' : ''}${soft(f) ? ' wt' : ''}" style="aspect-ratio:${f.w && f.h ? (f.w / f.h).toFixed(3) : 1.5}"><img src="${esc(pic(f, 1200))}" alt=""></button>`)(q.find(f => pic(f)) || q[0])}${all.length > 1 ? `<div class="picks in1" role="group" aria-label="The photos your answer tags">${(all.length > IN1 ? [...Array(IN1 - 1)].map((_, i) => all[Math.floor(i * all.length / (IN1 - 1))]) : all).map(f => `<button type="button" data-in1="${f.id}" class="${soft(f) ? 'wt' : ''}" aria-pressed="${!OUT.has(f.id)}" aria-label="${esc(caption(f))}"><img src="${esc(pic(f, 240))}" alt=""><i>${icon.ok}</i></button>`).join('')}${all.length > IN1 ? `<button class="plus" type="button" data-do="pile">See all ${num(all.length)}</button>` : ''}</div>` : ''}</div><div class="ans"><h3>Which product is this?</h3><p class="mut" data-say role="status">${tellPile(q, all)}</p>${look ? `<button class="btn pri wide" type="button" data-do="pile">Look through all ${num(all.length)} first</button><p class="mut">Leave out any that differ. Then one answer files the rest.</p>` : `<input class="inp" type="search" placeholder="Find a product" aria-label="Find a product" data-narrow><div class="ops">${order.map(n => prod(n)).join('')}<button class="opt new" type="button" data-newp hidden>${icon.plus}<span></span></button>${order.length > 8 ? `<button class="btn allp" type="button" data-do="allops">Show all ${num(order.length)} products</button>` : ''}</div>`}<div class="skipq">${look ? '' : `<button class="opt" type="button" data-file="${NONE}">${icon.x}<span>${NONE} in it</span></button>`}<button class="opt" type="button" data-do="later">${icon.r}<span>Not sure, skip it</span></button></div></div></div>` : open.length ? `<h2>That is the end</h2><p class="mut">You skipped ${pl(open.length, 'question')}. Someone who knows the product can answer ${open.length === 1 ? 'it' : 'them'}.</p><button class="btn" type="button" data-do="again">Show ${open.length === 1 ? 'it' : 'them'} again</button>` : `<h2>All tagged</h2><p class="mut">Every ${kindWord(got)} here has an answer.</p>`) + `</section>`}
    <section><h2>Filed by product</h2><div class="where">${wait.length ? row(`${link.shoot(s.key)}/filed`, (q || wait).find(f => f.t === 'photo') || wait[0], 'No product yet', open.length === 1 ? 'Waits for one answer' : `Waits for ${num(open.length)} answers`, wait.length, 'wait') : ''}${said.map(([n, c]) => row(`${link.shoot(s.key)}?product=${enc(n)}`, face(got.filter(f => f.tags.product.includes(n))), n, gn(L.groupOf.get(n)) || 'Product', c)).join('')}${none ? row(`${link.shoot(s.key)}?product=${enc(NONE)}`, got.find(f => f.tags.product.includes(NONE)), NONE, 'You said so', none) : ''}</div></section>
    <section><h2>${esc(s.who && s.who !== nm ? byWho(s.who, s.files) : 'What came in')}</h2><a class="lnk" href="${link.shoot(s.key)}">See all ${pl(got.length, kindWord(got))}</a><div class="nine">${nine.map(f => `<img src="${esc(pic(f, 240))}" alt="" loading="lazy">`).join('')}</div></section></div>`;
}
const prodPic = n => { const f = face(live().filter(x => x.tags.product.includes(n) && x.areas.has('products'))); return f ? `<img src="${esc(pic(f, 96))}" alt="" loading="lazy">` : ''; };
const prod = n => `<button class="opt" type="button" data-file="${esc(n)}">${prodPic(n)}<span>${esc(n)}</span><em>${esc(gn(L.groupOf.get(n)))}</em></button>`;

/* ================= a list of files ================= */
/* o: all = no Ready or Raw switch, part = the photographer's folders, tag = the kind this page asks, also = files that may fit, next = files that miss one thing, out = what they miss, by = the order of a search */
let OPT = {}, EVERY = [], BASE = [], BY = [];   // BY = the order someone picked for the words they searched. The next search starts with the best match again.
/* Two answers of one kind mean either of them; two kinds mean both. */
/* Which photos our ads used is asked over every tab: a winner is often a raw file, and a count that left it out would be wrong. */
const sifts = () => { const g = filterGroups(BASE), ours = filterGroups(EVERY).find(k => k.id === 'inads'); return SIEVE.map(k => (k.id === 'inads' ? ours : g.find(x => x.id === k.id))).filter(Boolean); };
const pass = (f, skip) => SIEVE.every(k => k.id === skip || !FILTER[k.id]?.length || k.of(f).some(v => FILTER[k.id].includes(v)));
const tally = (list, k) => { const c = new Map(); for (const f of list) for (const v of k.of(f)) c.set(v, (c.get(v) || 0) + 1); return [...c].sort((a, b) => b[1] - a[1]); };
const SAYS = { original: 'Straight from the camera, not edited yet.', new: 'Not checked yet, so they stay off photo links.' }, STAGES = { new: 'New', ready: READY, original: CAMRAW };
function files(list, o = {}) {
  const { q } = parts(); if (LOOK) o.names = true;   /* someone outside has to be able to say which one they want */ OPT = o;
  const every = [...list, ...(o.also || []), ...(o.next || [])], st = o.all || !list.length ? { split: false, tabs: [], show: 'all' } : stages(every), split = st.split;
  /* A search that only found raw files shows them, not an empty Ready tab. A tab someone pressed stays pressed. */
  /* The same for a product that only has raw files here: its page never opens on an empty Ready tab. */
  const narrow = Object.values(FILTER).some(l => l?.length), fits0 = f => !narrow || pass(f);
  const show = FILTER.inads?.length && CHOSE !== keyOf() ? 'all' : (o.said || narrow) && st.show !== 'all' && CHOSE !== keyOf() && list.some(fits0) && !list.some(f => STAGE[st.show](f) && fits0(f)) ? 'all' : st.show;
  BASE = list.filter(STAGE[show]); EVERY = list;
  if (o.set) { LIST = SURE = BASE = list; return grid(list, 0, `${list.length < 25 ? ' set1' : ''}${o.names ? ' names' : ''}`); }
  const nm = o.names ? ' names' : '';
  const how = o.by || SORT, order = l => inOrder(l.filter(f => pass(f) && STAGE[show](f)), how, f => under(f).join(' ')), fit = order(BASE), miss = order(o.next || []), also = [...order(o.also || []), ...miss]; LIST = [...fit, ...also]; SURE = fit;
  const on = Object.entries(FILTER).flatMap(([k, l]) => l.map(v => [k, v])), chips = on.filter(([k]) => !(o.has || []).some(x => x.k === k && isOn(x))), fits = l => (on.length ? l.filter(f => pass(f)).length : l.length), tabs = [...st.tabs.map(([k]) => [k, STAGES[k], fits(list.filter(STAGE[k]))]), ['all', 'All', fits(list)]];
  return `<div class="tools">${split ? `<div class="seg" role="group" aria-label="Which files">${tabs.map(([k, n, c]) => `<button type="button" data-show="${k}" aria-pressed="${show === k}">${n.replace(' to use', '<i> to use</i>')}<em>${num(c)}</em></button>`).join('')}</div>` : (LOOK || o.said) && !on.length ? '' : `<span class="mut num">${pl(fit.length, kindWord(fit))}</span>`}<b class="pg" aria-hidden="true"></b><i class="sp"></i><button class="btn sm" type="button" data-do="sort" aria-haspopup="dialog">${icon.sort}<span>${[BEST, ...SORTS].find(x => x[0] === how)[1]}</span></button><button class="btn sm${on.length ? ' on' : ''}" type="button" data-do="filter" aria-haspopup="dialog">${icon.filt}<span>Filter<i> by tag</i></span>${on.length ? `<b>${on.length}</b>` : ''}</button>${LOOK ? '' : `<button class="btn sm" type="button" data-do="all" hidden><span>Pick all ${num(fit.length)}</span></button><button class="btn sm" type="button" data-do="pick">${icon.round}Pick</button>`}</div>
    ${split && SAYS[show] ? `<p class="says">${SAYS[show]}</p>` : ''}
    ${chips.length ? `<div class="chips">${split ? `<span class="mut num">${pl(fit.length, 'file')} with</span>` : ''}${chips.map(([k, v]) => `<button class="chip" type="button" data-off="${k}" data-v="${esc(v)}" aria-label="Remove ${esc(v)}">${esc(v)}${icon.x}</button>`).join('')}${chips.length > 1 ? '<button class="lnk" type="button" data-do="nofilter">Clear all</button>' : ''}</div>` : ''}
    ${fit.length ? grid(fit, 0, nm) : also.length ? '' : `<div class="empty"><b>No files here</b>${on.length ? '<button class="btn" type="button" data-do="nofilter">Clear the filters</button>' : show !== 'all' ? '<button class="btn" type="button" data-show="all">Show all</button>' : ''}</div>`}${also.length ? `<div class="sec"><h2>${it(also.length, 'This may fit too', 'These may fit too')}</h2><span class="mut num">${num(also.length)}${!miss.length ? ', found by what is in the picture, not by a tag.' : miss.length === also.length ? ` more that ${it(miss.length, 'matches', 'match')} the rest, but not "${esc(o.out.join('", "'))}".` : `. The last ${num(miss.length)} ${it(miss.length, 'matches', 'match')} the rest, but not "${esc(o.out.join('", "'))}".`}</span></div>${grid(also, fit.length, nm, 1)}` : ''}`;
}
const STEP = 80; let GRIDS = [];
const grid = (list, from, big = '', flat) => { const i = GRIDS.push({ list, from, n: 0, by: !from && !flat && !OPT.set && /new|old/.test(OPT.by || SORT) && new Set(list.map(monthOf)).size > 1 }) - 1; return `<div class="row${big}${NOTES ? ' pick' : ''}" data-grid="${i}" role="group" aria-label="Photos. Arrow keys move, Enter opens, Space picks."></div><div data-more="${i}" style="height:1px"></div>`; };
/* The pictures are one stop for the Tab key, so the bar below them is the next one. ROVE = the one the arrow keys are on. */
let ROVE = '';
function rove(c) { if (c) ROVE = c.dataset.id; const all = $$('.row .op'), to = all.find(x => x.dataset.open === ROVE) || all[0]; for (const x of all) if (x.tabIndex === 0 && x !== to) x.tabIndex = -1; if (to) to.tabIndex = 0; }
function step2(c, key) {
  const l = $$('.row .f'), i = l.indexOf(c), up = key === 'ArrowUp'; let to = { ArrowLeft: l[i - 1], ArrowRight: l[i + 1], Home: l[0], End: l[l.length - 1] }[key];
  if (up || key === 'ArrowDown') {   // the picture above or below that sits nearest
    const at = e => e.getBoundingClientRect(), r = at(c), x = r.left + r.width / 2, line = []; let top = null;
    for (let k = i + (up ? -1 : 1); l[k]; k += up ? -1 : 1) { const q = at(l[k]); if (Math.abs(q.top - r.top) < 8) continue; if (top === null) top = q.top; if (Math.abs(q.top - top) > 8) break; line.push([Math.abs(q.left + q.width / 2 - x), l[k]]); }
    to = line.sort((a, b) => a[0] - b[0])[0]?.[1];
  }
  to?.querySelector('.op').focus();
}
$('#main').addEventListener('focusin', e => { const c = e.target.closest('.row .f'); if (c) rove(c); });
/* Under a picture: what it is. A clip or a brand file has a second, gray line, so the words that tell two apart are never cut. */
const under = f => (OPT.names ? lines(f, size(f.b)) : [parts().path[0] === 'shoot' && f.up ? f.n : caption(f)]);
const capOf = f => { const [a, b] = under(f); return `<span class="cap">${b ? `<span>${esc(a)}</span><small>${esc(b)}</small>` : esc(a)}</span>`; };
const EVEN = [.5625, .6667, .75, .8, 1, 1.25, 1.3333, 1.5, 1.7778];
const cell = (f, i) => { const own = (f.w || 4) / (f.h || 3), ar = Math.min(3.4, Math.max(.5, EVEN.find(x => Math.abs(own / x - 1) < .035) || own)), src = pic(f), on = PICK.has(f.id); return `<div class="f${on ? ' sel' : ''}" style="--ar:${ar.toFixed(3)}" data-id="${f.id}"><button class="op" type="button" tabindex="${f.id === ROVE ? 0 : -1}" data-open="${f.id}" title="${esc(f.n)}.${esc(f.x)}"><span class="im${f.areas.has('brand') ? ' lg' : soft(f) ? ' wh' + (pale(f) ? ' pale' : '') : ''}${onDark(f) ? ' dk' : ''}">${src ? `<img src="${esc(src)}"${f.img && !f.sent && !onDark(f) ? ` srcset="${[480, 720, 1080].map(w => `${esc(pic(f, w))} ${w}w`).join(', ')}" sizes="(max-width:560px) 50vw, ${Math.round(210 * ar)}px"` : ''} alt="" loading="lazy" decoding="async">` : esc((f.x || '').toUpperCase())}${f.t === 'video' ? `<b class="bg">${icon.play}${f.du ? `${Math.floor(f.du / 60)}:${String(Math.floor(f.du % 60)).padStart(2, '0')}` : 'Clip'}</b>` : f.state === 'original' ? '<b class="bg">Raw</b>' : ''}${LOOK || !f.pick ? '' : `<b class="bg lf" title="${f.pick === 'Best' ? 'One of the best' : 'Not this one'}">${icon[f.pick === 'Best' ? 'star' : 'ban']}</b>`}</span>${capOf(f)}</button><button class="ck" type="button" tabindex="-1" data-ck="${f.id}" data-i="${i}" aria-pressed="${on}" aria-label="Pick ${esc(caption(f))}"><i>${icon.ok}</i></button><button class="big" type="button" tabindex="-1" data-big="${f.id}" aria-label="Look closer at ${esc(caption(f))}">${icon.zoom}</button></div>`; };
/* Sorted by date, the months say so. */
const months = (g, list, at) => { let out = ''; list.forEach((f, k) => { const m = g.by && monthOf(f); if (m && m !== g.m) { g.m = m; out += `${at + k ? '<i class="fil"></i>' : ''}<h3 class="mo">${m}</h3>`; } out += cell(f, at + k); }); return out; };
/* The last line of a month keeps the height of the lines above it, so the pictures stay one size. */
function even(el) {
  if (!el) return; const all = [...el.querySelectorAll('.f')]; if (innerWidth <= 560) return pairs(el, all); all.forEach(c => { c.style.removeProperty('--h'); c.style.removeProperty('--at'); c.style.flex = ''; }); const lines = [];
  for (const c of [...el.children]) { if (c.matches('.mo')) lines.push(null); if (!c.matches('.f')) continue; const top = c.offsetTop, last = lines[lines.length - 1]; if (last && last.top === top) last.cells.push(c); else lines.push({ top, cells: [c] }); }
  lines.forEach((ln, i) => { const up = lines[i - 1]; if (!ln || !up || lines[i + 1]) return; const ar = c => +c.style.getPropertyValue('--ar'), h = up.cells[0].offsetWidth / ar(up.cells[0]), gap = parseFloat(getComputedStyle(el).columnGap) || 0; if (ln.cells.reduce((n, c) => n + ar(c) * h + gap, 0) < el.clientWidth) ln.set = [ln.cells, h]; });
  if (lines.length === 1 && lines[0]) { const nx = $$('.row'), f = nx[nx.indexOf(el) + 1]?.querySelector('.f'), ar = c => +c.style.getPropertyValue('--ar'), h = f && f.offsetWidth / ar(f), ln = lines[0]; if (h && ln.cells.length < 3 && ln.cells.reduce((n, c) => n + ar(c) * h, 0) < el.clientWidth * .9 && ln.cells[0].offsetWidth / ar(ln.cells[0]) < h) ln.set = [ln.cells, h]; }
  for (const ln of lines) if (ln?.set) ln.set[0].forEach(c => c.style.setProperty('--h', `${ln.set[1].toFixed(1)}px`));
}
/* On a phone a row is two pictures or three, of one height, right to both edges. One left over keeps the width of half a row. */
const SLIM = 108;   // a tick and a magnifier, side by side, with room between them
function pairs(el, all) {
  const W = el.clientWidth, gap = parseFloat(getComputedStyle(el).columnGap) || 0, ar = c => +c.style.getPropertyValue('--ar'), only = all.length === 1 && $$('.row').length === 1; let run = [], sum = 0;   // only = the one picture on the page
  const set = () => {
    if (!run.length) return; const n = run.length, room = n === 1 ? (only ? W : (W - gap) / 2) : W - gap * (n - 1), h = Math.min(room / sum, n === 1 ? Infinity : W * .62), at = room / (sum * h), w = run.map(c => ar(c) * h * at);
    /* a tall clip keeps room for its two buttons, and the widest picture gives it */
    if (n > 1) { const big = w.indexOf(Math.max(...w)); w.forEach((x, i) => { if (x < SLIM && i !== big) { w[big] -= SLIM - x; w[i] = SLIM; } }); }
    const px = w.map(Math.floor); if (n > 1) px[w.indexOf(Math.max(...w))] += room - px.reduce((a, b) => a + b);   // whole points each way, so every row ends on the same edge and its pictures on the same line
    const tall = Math.floor(h); if (n === 1 && only) { const i = run[0].querySelector('img[sizes]'); if (i) i.sizes = '100vw'; }
    run.forEach((c, i) => { c.style.flex = `0 0 ${px[i]}px`; c.style.setProperty('--at', (px[i] / tall).toFixed(6)); }); run = []; sum = 0;
  };
  for (const c of el.children) { if (c.matches('.mo')) set(); if (!c.matches('.f')) continue; if (run.length === 2 && Math.min(...run.map(ar), ar(c)) * (W - 2 * gap) / (sum + ar(c)) < SLIM) set(); run.push(c); sum += ar(c); if (run.length > 2 || (run.length > 1 && sum >= 1.9)) set(); } set();   // never four across: tall clips would be stamps
}
let evenAt = 0; addEventListener('resize', () => { cancelAnimationFrame(evenAt); evenAt = requestAnimationFrame(() => $$('.row').forEach(even)); });
function fill(i) { const g = GRIDS[i], el = $(`[data-grid="${i}"]`); if (!g || !el || g.n >= g.list.length) return; const next = g.list.slice(g.n, g.n + STEP); el.insertAdjacentHTML('beforeend', months(g, next, g.from + g.n)); g.n += next.length; (even(el), i && g.n <= STEP && even($(`[data-grid="${i - 1}"]`))); }
const eye = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const i = +e.target.dataset.more; fill(i); if (GRIDS[i] && GRIDS[i].n < GRIDS[i].list.length) { eye.unobserve(e.target); eye.observe(e.target); } } }, { root: $('#main'), rootMargin: '900px' });

const keyOf = () => location.hash.replace(/([?&])f=[^&]*&?/, '$1').replace(/[?&]$/, '');
/* A visitor's download: what is on the page, in one press, with its size said first. */
const shown = () => (SURE.length ? SURE : LIST).filter(f => f.orig);
function getBtns() {
  const l = shown(); if (!l.length) return '';
  if (l.length === 1) return `<button class="btn pri" type="button" data-do="getall">${icon.down}Download<em>${size(l[0].b || 0)}</em></button>`;
  const pickSome = (t, pri) => `<button class="btn${pri ? ' pri' : ''}" type="button" data-do="pick">${t}</button>`;
  if (picking()) return `<button class="btn" type="button" data-do="all"${SURE.some(f => !PICK.has(f.id)) ? '' : ' disabled'}>Pick all ${num(SURE.length)}</button>`;
  if (!fits(l)) return pickSome('Pick what to download', true);
  /* The number is in the heading or the line below. It is said here only when these are not all of them. */
  const some = parts().path[0] === 'find' || Object.keys(FILTER).length, big = innerWidth <= 900 && weigh(l) > 5e8, all = `<button class="btn${big ? '' : ' pri'}" type="button" data-do="getall">${icon.down}Download ${some ? `these ${num(l.length)}` : 'all'}<em>${size(weigh(l))}</em></button>`;
  return big ? pickSome('Pick some', true) + all : all + pickSome('Pick some');
}
const picking = () => !!(NOTES || PICK.size);
function draw(stay) {
  if (!L) return;
  const { path, q } = parts(), key = keyOf(), main = $('#main'), top = main.scrollTop;
  /* Picks stay while you walk from page to page. Only an empty pick mode ends with its page. */
  if (AT !== key) { if (SHOW === 'new') SHOW = WAS; FILTER = {}; LAST = -1; if (!stay && !NEWTAG && !EDIT && !WHO && !KEEPON && !PICK.size) NOTES = 0; KEEPON = 0; }
  LIST = []; SURE = [];
  const had = main.contains(document.activeElement) && spot(document.activeElement); GRIDS = []; const same = AT === key; closePop();
  main.innerHTML = (Object.hasOwn(PAGES, path[0]) && open1(path[0]) ? PAGES[path[0]] : () => missing('That page is not here.', '#/', 'Home'))(path[1], path[2]);
  if (LOOK && LIST.length) $('.hd').insertAdjacentHTML('beforeend', `<span class="r get">${getBtns()}</span>`);
  if (SAY) main.insertAdjacentHTML('afterbegin', `<div class="new"><span role="status">${esc(SAY)}</span><button class="ib" type="button" data-do="heard" aria-label="Close this message">${icon.x}</button></div>`);
  if (BACK.length && !picking()) main.insertAdjacentHTML('afterbegin', `<div class="new"><span>Last time you had ${pl(BACK.length, 'file')} picked.</span><button class="btn sm" type="button" data-do="putback">Put back</button><button class="ib" type="button" data-do="noback" aria-label="No thanks">${icon.x}</button></div>`);
  GRIDS.forEach((_, i) => fill(i)); const tl = $('.tools'); if (tl) { tl.querySelector('.pg').textContent = $('#main h1').firstChild.textContent; tl.classList.toggle('inl', !tl.previousElementSibling?.matches('.sec.with') && (innerWidth <= 560 || ((!!LOOK || innerWidth > 900) && !tl.querySelector('.seg'))) && !tl.querySelector('.mut') && !!tl.nextElementSibling?.querySelector(':scope>.mo')); } eye.disconnect(); $$('[data-more]').forEach(x => eye.observe(x));
  rove(); chrome(); bar(); AT = key;
  if (same) { while (main.scrollHeight < top + main.clientHeight && GRIDS.some(g => g.n < g.list.length)) GRIDS.forEach((_, i) => fill(i)); main.scrollTop = top; } else main.scrollTop = 0; stuck();
  if (had && same) (find1(main, had) || main).focus({ preventScroll: true });
  const i = $('#top input'); if (i) { i.dataset.p ||= i.placeholder; i.placeholder = EDIT ? 'Find the photos to add' : i.dataset.p; if (SEEK) { SEEK = 0; i.focus({ preventScroll: true }); } if (document.activeElement !== i) i.value = path[0] === 'find' ? q.get('q') || '' : ''; $('#top [data-do=noq]').hidden = !i.value; }
  document.title = `${$('#main h1')?.textContent || 'Library'} | ${BRAND}`;
}
/* Pictures the browser could not load show the file type, not a broken icon. */
document.addEventListener('error', e => { const i = e.target; if (i.tagName === 'IMG') { if (i.matches('.pic')) return smaller(i); const b = i.closest('.im'); if (b && !b.dataset.x) { b.dataset.x = 1; b.append(document.createTextNode((L?.byId.get(i.closest('.f')?.dataset.id)?.x || 'File').toUpperCase())); } i.style.visibility = 'hidden'; } }, true);

/* The big picture did not come: show the small one, which is already here, and try again when there is a connection. */
let SMALL = false;
function smaller(i) { const f = L?.byId.get(parts().q.get('f')); if (!f || i.dataset.small) { i.style.visibility = 'hidden'; return; } i.dataset.small = 1; SMALL = true; i.src = pic(f); i.insertAdjacentHTML('afterend', `<p class="off1" role="status">${navigator.onLine === false ? 'No connection.' : 'The full picture did not load.'} This is the small version.</p>`); }
addEventListener('online', () => { if (SMALL && !$('#view').hidden) view(); });

/* ================= one file ================= */
/* The page is drawn again after a change; the keyboard goes back to the same control. */
const spot = a => { const n = ['data-step', 'data-do', 'data-tag', 'data-ck', 'data-show', 'data-off', 'data-undo', 'data-more2', 'data-sell', 'data-ad', 'data-id', 'data-look', 'data-file', 'data-zoom', 'data-open', 'href'].find(x => a.hasAttribute?.(x)); return n && (a.closest('.film') ? '.film [aria-current]' : `[${n}="${CSS.escape(a.getAttribute(n))}"]`); };
const find1 = (root, s) => { const e = root.querySelector(s); return e && !e.disabled && e.getClientRects().length ? e : null; };
/* A new page starts at its title, so the next Tab is its first button and not the side menu again. */
const head1 = () => { const h = $('#main h1') || $('#main'); h.tabIndex = -1; h.focus({ preventScroll: true }); };
const lost = () => { const a = document.activeElement; if (a && a !== document.body && !a.closest('[hidden]')) return; const v = $('#view'); (v.hidden ? $('#main') : v.querySelector('[data-do=shut]'))?.focus({ preventScroll: true }); };
/* Under an open panel or an open photo nothing else can be reached, the skip link included. */
const still = () => { const d = !!$('#dlg').innerHTML, v = !$('#view').hidden; $('#view').inert = d; for (const s of ['.skip', '#app', '#tabs', '#bar']) $(s).inert = d || v; };
let BACKTO = null, THRU = null;   // THRU = the files to walk through when they are not the page's own list
function view() {
  if (!L) return; const id = parts().q.get('f'), v = $('#view'), f = id && L.byId.get(id);
  if (!f) { if (!v.hidden) { v.hidden = true; v.innerHTML = ''; still(); ((BACKTO && ($(`[data-id="${CSS.escape(BACKTO)}"] .op`) || $(`[data-sell="${CSS.escape(BACKTO)}"]`))) || $('[data-main]'))?.focus({ preventScroll: true }); } return; }
  if (!THRU && f.sold && L.sells && ['', 'sells'].includes(parts().path[0] || '') && !LIST.includes(f)) { const s = sellers(L); THRU = [...s.won, ...s.rest]; }   // came back to it with Forward, or opened its address
  const fresh = v.hidden; if (fresh || !HOLD?.includes(f)) HOLD = THRU?.includes(f) ? THRU : LIST.includes(f) ? [...LIST] : [f]; THRU = null;   // a tag change may take a file out of the page's list, not out from under you
  const list = HOLD, i = list.indexOf(f), had = v.contains(document.activeElement) && spot(document.activeElement), around = list.slice(Math.max(0, i - 14), i + 30);
  BACKTO = f.id; SMALL = false; Zoom.reset(); const inf = v.querySelector('.info')?.scrollTop || 0;
  v.hidden = false; still();
  v.innerHTML = `<div class="stage"><div class="vt"><button class="ib" type="button" data-do="shut" aria-label="Close">${icon.x}</button><span class="num${list.length > 999 ? ' long' : ''}">${num(i + 1)}<i> of ${num(list.length)}</i></span><i class="sp"></i>${f.orig ? `<a class="ib dl1" data-get href="${esc(getUrl(f))}" target="_blank" rel="noopener" download aria-label="Download">${icon.down}</a>` : ''}${L.look || f.t === 'document' ? '' : `<button class="ib tx star" type="button" data-do="best" aria-pressed="${f.pick === 'Best'}" aria-label="One of the best" title="One of the best (B)">${icon.star}<span>Best</span></button><button class="ib tx nope" type="button" data-do="nope" aria-pressed="${f.pick === 'No'}" aria-label="Turn down" title="Turn down (N)">${icon.ban}<span>Turn down</span></button>`}${f.t === 'photo' ? `<button class="ib" type="button" data-zoom aria-label="Look closer" aria-pressed="false">${icon.zoom}</button>` : ''}${LOOK && (L.files.length < 2 || !f.orig) ? '' : `<button class="pk" type="button" data-do="pickone" aria-pressed="${PICK.has(f.id)}"><i>${icon.ok}</i><span>${PICK.has(f.id) ? 'Picked' : 'Pick'}</span></button>`}</div>
    <div class="pw">${f.t === 'video' ? `<video class="pic" controls playsinline preload="none" poster="${esc(pic(f, 1200))}" src="${esc(f.orig || '')}"></video>` : pic(f) ? `<img class="pic" src="${esc(pic(f, 2000))}" alt="${esc(caption(f))}" draggable="false">` : `<div class="none"><b>${esc((f.x || '').toUpperCase())} file</b><span>This kind of file has no picture to show. Download it to open it.</span></div>`}${list.length < 2 ? '' : `<button class="nb l" type="button" data-step="-1" aria-label="Previous"${i ? '' : ' disabled'}>${icon.l}</button><button class="nb r" type="button" data-step="1" aria-label="Next"${i < list.length - 1 ? '' : ' disabled'}>${icon.r}</button>`}</div>
    <div class="film">${around.map(x => `<button type="button" data-open="${x.id}" aria-label="${esc(caption(x))}"${x === f ? ' aria-current="true"' : ''}>${pic(x) ? `<img src="${esc(pic(x, 160))}" alt="" loading="lazy">` : ''}</button>`).join('')}</div></div><aside class="info">${info(f)}</aside>`;
  const cur = v.querySelector('.film [aria-current]'), film = v.querySelector('.film'); if (cur) film.scrollLeft = cur.offsetLeft - film.clientWidth / 2 + 28;
  if (!fresh) { v.querySelector('.info').scrollTop = inf; if (had) (find1(v, had) || v.querySelector('.nb:not(:disabled)') || v.querySelector('[data-do=shut]')).focus({ preventScroll: true }); } else v.querySelector('[data-do=shut]').focus({ preventScroll: true });
  const vid = v.querySelector('video'); if (vid) vid.onerror = () => { vid.outerHTML = '<div class="none"><b>This clip does not play in this browser</b><span>Download it to watch it.</span></div>'; };
  if (!L.look) showUsed(f);
  for (const n of [list[i + 1], list[i - 1]]) if (n && n.t === 'photo' && pic(n)) new Image().src = pic(n, 2000);
}
function info(f) {
  const add = (k, t = 'Add') => `<button class="v add" type="button" data-tag="${k.id}" data-v="" aria-haspopup="dialog" aria-label="Add: ${esc(k.label)}">${icon.plus}${t}</button>`;
  const row = k => { const v = f.tags[k.id]; if (L.one) return v.length ? `<div class="tg st"><span>${k.label}</span><div><b>${esc(v.join(', '))}</b></div></div>` : ''; if (L.look) return v.length ? `<div class="tg"><span>${k.label}</span><div>${v.map(x => `<a class="v" href="${link.tag(k.id, x)}">${esc(x)}</a>`).join('')}</div></div>` : ''; return `<div class="tg"><span>${k.label}</span><div>${v.map(x => `<button class="v" type="button" data-tag="${k.id}" data-v="${esc(x)}" aria-haspopup="dialog">${esc(x)}</button>`).join('')}${!v.length || (k.many && !v.includes(NONE)) ? add(k, v.length ? '' : 'Add') : ''}</div></div>`; };
  const golf = f.t !== 'document' && !f.areas.has('brand'), human = f.tags.people.some(p => p !== 'No people') || (f.t === 'video' && !f.tags.people.length);
  const show = k => !k.only || f.tags[k.id].length || (golf && (k.id === 'doing' ? human : !f.tags.product.some(p => L.groupOf.has(p))));
  const pair = twins(L.files, f);
  const by = LOOK ? '' : photographer(f, L.named), made = f.state !== 'archive' && golf, adv = f.ads || (by ? 'Ask first' : '');
  const facts = [['File name', `${(LOOK ? saveAs(f) : `${f.n}.${f.x}`).split('_').map(x => (x.length < 30 ? `<span class="nb1">${esc(x)}</span>` : esc(x))).join('_<wbr>')}`], ['Made', day(f.d)], ...(LOOK ? [] : [['Came in', [f.sent && f.from ? `from ${esc(f.from)}` : '', f.hat || f.ad ? day(f.hat || f.ad) : ''].filter(Boolean).join(', ')], ['Last changed by', esc(f.who.join(' and '))]])].filter(x => x[1]);
  return `<div class="pin">${pic(f) ? im(f, 160) : ''}<h2>${esc(caption(f))}</h2></div><p class="meta">${[esc(f.x?.toUpperCase()), f.w && f.h && !(f.sent && RAW.test(f.x)) ? `${num(f.w)} x ${num(f.h)}` : '', size(f.b)].filter(Boolean).join(', ')}</p>
    ${by ? `<p class="by1">${icon.cam}<span>${person(by) ? `Photo by ${esc(by)}` : `From ${esc(by)}`}. Ask before you share it or use it in an ad.</span></p>` : ''}
    <div class="acts">${f.orig ? `<a data-get href="${esc(getUrl(f))}" target="_blank" rel="noopener" download>${icon.down}Download</a>` : ''}${LOOK && f.web && (Math.max(f.w || 0, f.h || 0) > 2200 || f.b > 2e6) ? `<a href="${esc(f.web)}" target="_blank" rel="noopener" download>${icon.pics}Small, for web</a>` : ''}${L.owner && f.orig && inLook(f, { kind: 'set', ids: new Set([f.id]), raw: true }) ? `<button type="button" data-do="sendone">${icon.give}Send</button>` : ''}${LOOK ? `<button type="button" data-do="copyfile">${icon.link}Copy link</button>` : `<button class="sq" type="button" data-do="more1" aria-haspopup="dialog" aria-label="More">${icon.dots}</button>`}</div>
    ${made && (!LOOK || L.raw) ? L.look ? f.state !== 'original' ? '' : `<div class="tg st"><span>Status</span><div><b>${CAMRAW}</b></div></div>` : `<div class="tg st"><span>Status</span><div class="seg" role="group" aria-label="Ready to use or raw">${[[READY, 'isready', 'ready'], [CAMRAW, 'israw', 'original']].map(([n, d, st]) => `<button type="button" data-do="${d}" aria-pressed="${f.state === st && !unseen(f)}">${n}</button>`).join('')}</div>${f.pick === 'No' ? '<p class="src">Turned down, so it stays off photo links.</p>' : unseen(f) ? `<p class="src">${NEW}. It stays off photo links until you choose.</p>` : ''}</div>` : ''}
    ${made && !L.look ? `<div class="tg ads1"><span>Use in ads</span><div><button class="v${adv === 'Not for ads' ? ' stop' : adv === 'Ask first' ? ' ask' : adv ? ' yes' : ''}" type="button" data-do="inads" aria-haspopup="dialog">${adv || 'Not decided'}${icon.dn}</button></div></div>` : ''}
    ${made && !LOOK ? `<div data-sold>${soldBox(f)}</div>` : ''}<div data-used></div>
    <h3>${L.one ? 'About this photo' : 'Tags'}</h3>${KINDS.filter(k => show(k) && !(LOOK && /^(people|shot)$/.test(k.id))).map(row).join('')}
    ${L.one ? '' : `<h3>Find it in</h3><div class="in">${f.shoot ? `<a href="${link.shoot(f.shoot)}">${icon.cam}<span>${esc(headOf(f.shoot)[0])}${f.part ? `, ${esc(f.part)}` : ''}</span></a>` : ''}${f.tags.product.filter(p => L.groupOf.has(p)).map(p => `<a href="${link.product(p)}">${icon.bag}<span>${esc(p)}</span></a>`).join('')}${(f.at || []).filter(p => !/products|shoots/i.test(p[0])).map(p => `<a href="#/${[...f.areas].find(a => ['creators', 'brand', 'campaigns', 'archive'].includes(a)) || ''}">${icon.fold}<span>${esc(p.map(plain).join(', '))}</span></a>`).join('')}${pair.map(x => `<button type="button" data-open="${x.id}">${icon.pics}<span>${f.state === 'original' ? 'The edited one' : 'The raw'}, ${size(x.b)}</span></button>`).join('')}</div>`}
    <details class="facts"${FACTS ? ' open' : ''}><summary>Details${icon.dn}</summary><dl>${facts.map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join('')}</dl></details>`;
}
/* What the ads made from this photo did. */
const soldBox = f => { const s = f.sold; if (!s) return f.inads?.includes(NO_AD) ? '<p class="src none1">No picture ad found with this photo.</p>' : ''; const l = s.ads.filter(a => a.picture);
  return `<div class="sold"><h3>In our ads</h3><p><b class="num${s.won ? ' yes' : ''}">${roasOf(s)}</b><span class="num">${didSell(s)}. ${pl(s.n, 'ad')}${s.on ? `, ${num(s.on)} on now` : ', none on now'}.</span></p>${l.length ? `<div class="covers">${l.slice(0, 8).map((a, i) => `<button type="button" data-ad="${i}" aria-label="${esc(`Open the ad ${a.name}: ${roasOf(a)}, ${didSell(a)}${a.on ? ', on now' : ''}`)}">${adPic(a)}<span class="num">${a.on ? '<i></i>' : ''}${roasOf(a)}</span><small class="num">${a.sales ? pl(a.sales, 'sale') : unspent(a) ? 'No spend' : `${usd(a.spend)} spent`}</small></button>`).join('')}</div>` : ''}</div>`; };
function openAd(i) { const f = L.byId.get(parts().q.get('f')), a = f?.sold?.ads.filter(x => x.picture)[i]; if (!a) return; sheet(`${sheetHead(a.sales == null ? 'The ad' : roasOf(a))}<p class="mut num">${didSell(a)}. ${a.on ? 'On now' : 'Not on now'}.</p><img class="ad1" src="${esc(a.picture)}" alt="The ad"><p class="mut adn">${esc(a.name)}</p>`, true); }
let FACTS = 0;   // the details stay open from photo to photo, once opened
document.addEventListener('toggle', e => { if (e.target.matches?.('.facts')) FACTS = e.target.open ? 1 : 0; }, true);
function step(n) { const f = parts().q.get('f'), i = HOLD.findIndex(x => x.id === f) + n; if (HOLD[i]) history.replaceState(history.state, '', withFile(HOLD[i].id)), view(); }
function openFile(id) { const open = !!parts().q.get('f'); if (open) { history.replaceState(history.state, '', withFile(id)); view(); } else { history[history.state?.sheet ? 'replaceState' : 'pushState']({ lib: 1 }, '', withFile(id)); view(); } }   // from a panel, its step becomes the photo's
function shut() { if (history.state?.lib) history.back(); else { history.replaceState(null, '', withFile('')); view(); } }

/* ================= pop-ups ================= */
const OUT = new Set();   // files left out of the question on screen
/* An answer that could not be saved asks again with the same ones left out. */
const answer = (l, v) => { const out = [...OUT]; OUT.clear(); setTag(l, 'product', v, undefined, () => out.forEach(id => OUT.add(id))); toQ(); };
const IN1 = 12;   // the question shows this many of its photos, each with a check to take off
const tellPile = (q, all) => (all.length === 1 ? `Your answer tags this ${kindWord(all)}. You can undo.` : q.length === all.length ? `Tags all ${pl(all.length, kindWord(all))}. Uncheck any that differ.` : `Tags the ${num(q.length)} with a check. The other ${num(all.length - q.length)} ${it(all.length - q.length, 'waits', 'wait')} for ${it(all.length - q.length, 'its', 'their')} own answer.`);
function inOne(x) {
  const q = x.closest('.q'), all = q.dataset.all.split(',').map(i => L.byId.get(i)), on = x.getAttribute('aria-pressed') !== 'true', id = x.dataset.in1; if (!on && all.filter(f => !OUT.has(f.id)).length < 2) return toast('Keep at least one');
  on ? OUT.delete(id) : OUT.add(id); const keep = all.filter(f => !OUT.has(f.id)), m = q.querySelector('[data-main]'); x.setAttribute('aria-pressed', on); q.dataset.pile = keep.map(f => f.id).join(','); q.querySelector('[data-say]').textContent = tellPile(keep, all);
  if (!keep.some(f => f.id === m.dataset.open)) { const f = keep.find(f => pic(f)) || keep[0], i = m.querySelector('img'); m.dataset.open = f.id; m.classList.toggle('wt', soft(f)); i.style.visibility = ''; i.src = pic(f, 1200); }   // the large one is always one the answer tags
}
let POPAT = null;
/* On a phone a sheet and a list have the app's one grabber: a press closes, a pull takes it down with the finger. */
function grip(s, shut) {
  if (s.querySelector(':scope > .l7-grab')) return;
  const g = sheetTop({ onClose: shut })[0], on = () => innerWidth <= 900; s.prepend(g);
  dragShut(s, g, () => { const at = s.style.transform; if (!at || matchMedia('(prefers-reduced-motion:reduce)').matches) return shut(); s.animate([{ transform: at }, { transform: 'translateY(105%)' }], { duration: 170, easing: 'ease-out' }).finished.then(() => g.isConnected && shut()); }, { on });
}
function pop(at, html, wire) {
  const p = $('#pop'), r = at.getBoundingClientRect(); POPAT = at; p.innerHTML = `<button class="ib px" type="button" data-do="nopop" aria-label="Close">${icon.x}</button>${html}`; p.hidden = false; at.setAttribute('aria-expanded', 'true'); if (!history.state?.sheet) history.pushState({ ...history.state, sheet: 1 }, '');
  const h = p.offsetHeight, w = p.offsetWidth, below = innerHeight - r.bottom - 12, top = below > h || below > r.top ? Math.min(r.bottom + 6, innerHeight - h - 10) : Math.max(10, r.top - h - 6);
  const bar = at.closest('#bar')?.getBoundingClientRect(); p.style.left = Math.max(10, Math.min(bar ? bar.right - w : r.left, innerWidth - w - 10)) + 'px'; p.style.top = Math.max(10, bar ? bar.top - h - 8 : top) + 'px'; wire?.(p); grip(p, () => closePop(true)); (p.querySelector('[data-first]') || p.querySelector('.opt,.inp'))?.focus({ preventScroll: true });
}
function closePop(back) { const p = $('#pop'); if (p.hidden) return false; p.hidden = true; p.innerHTML = ''; p.style.transform = ''; p.classList.remove('snap'); POPAT?.removeAttribute('aria-expanded'); if (back) POPAT?.focus({ preventScroll: true }); tidy(); return true; }
let SHEETAT = null, SHEETBY = null;
function sheet(html, small) { closeSheet(); hush(); SHEETAT = document.activeElement; SHEETBY = spot(SHEETAT); $('#dlg').innerHTML = `<div class="back"><div class="sheet${small ? ' sml' : ''}" role="dialog" aria-modal="true" aria-labelledby="sh">${html}</div></div>`; still(); ($('#dlg input') || $('#dlg button'))?.focus();
  if (!history.state?.sheet) history.pushState({ ...history.state, sheet: 1 }, '');
  const s = $('#dlg .sheet'), more = () => { grip(s, closeSheet); s.classList.toggle('more', s.scrollHeight - s.scrollTop - s.clientHeight > 6); s.classList.toggle('down', s.scrollTop > 2); }; s.onscroll = more; new ResizeObserver(more).observe(s); new MutationObserver(more).observe(s, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); more(); return $('#dlg'); }
let ONSHUT = null;   // what the page behind a sheet does when it closes, whichever way it is closed
function closeSheet() { const d = $('#dlg'); if (!d.innerHTML) return false; d.innerHTML = ''; still(); (SHEETAT?.isConnected ? SHEETAT : SHEETBY && find1($('#main'), SHEETBY))?.focus?.({ preventScroll: true }); if (document.activeElement === document.body && $('#view').hidden) find1(document, '.tools [data-do=pick]')?.focus({ preventScroll: true }); lost(); tidy(); const then = ONSHUT; ONSHUT = null; then?.(); return true; }
/* An open sheet or menu is a step of its own in the browser's history, so Back closes it and nothing else. Closed any other way, the step goes too. */
let BACKING = '', TIDY = 0;
const tidy = () => { clearTimeout(TIDY); TIDY = setTimeout(unsheet); };
function unsheet() { if (BACKING || !history.state?.sheet || $('#dlg').innerHTML || !$('#pop').hidden) return; BACKING = location.hash || '#/'; history.back(); }
addEventListener('popstate', () => {
  clearTimeout(TIDY);   // a step back is under way already: a second one would leave the page
  if (BACKING) { const h = BACKING; BACKING = ''; if ((location.hash || '#/') !== h) history.replaceState(history.state, '', h); return; }   // a filter taken off in the sheet stays off
  if (history.state?.sheet) { if (!$('#dlg').innerHTML && $('#pop').hidden) history.back(); return; }   // left behind by a sheet that went on to another page
  closePop(true); closeSheet(); view();
});
const sheetHead = (t, who = '') => `<header><h2 id="sh">${esc(t)}${who ? ` <span>${esc(who)}</span>` : ''}</h2><button class="ib" type="button" data-do="nosheet" aria-label="Close">${icon.x}</button></header>`;

/** The answers for one kind: the usual ones, then the words already in use, then your own. `has` = already on the file,
 *  `many` = the picks it is for, said in the title. */
function choose(at, kind, now, done, has = [], many = null) {
  const k = KIND[kind], used = kind === 'state' ? [] : counts(live(), kind).map(x => x[0]), own = !['state', 'people'].includes(kind), newp = kind === 'product';
  const all = (kind === 'product' ? [...L.products, ...(has.length ? [] : [NONE])] : [...new Set([...(k.start || []), ...used])]).filter(v => v === now || !has.includes(v));
  const title = many ? (k.own ? `Tag ${howMany(many)}` : `${k.label} for ${howMany(many)}`) : now ? `Change ${k.label.toLowerCase()} to` : has.length ? `Add another ${k.label.toLowerCase()}` : k.ask, line = { [READY]: 'Edited, or fine as it is', [CAMRAW]: 'Straight from the camera' };
  pop(at, `<h2>${title}</h2>${kind === 'product' || own ? `<input class="inp" ${k.start ? '' : 'data-first '}placeholder="${kind === 'product' ? 'Find a product' : k.own ? "Type a tag, like Father's Day" : 'Find one, or type your own'}" aria-label="${kind === 'product' ? 'Find a product' : 'Find or type a tag'}" maxlength="40">` : ''}${now && kind !== 'state' ? `<button class="opt off" type="button" data-val="">${icon.x}<span>Take ${esc(now)} off</span></button><div class="sepr"></div>` : ''}<button class="opt new" type="button" data-new hidden>${icon.plus}<span></span></button><div data-ops>${all.map(v => `<button class="opt" type="button" data-val="${esc(v)}">${kind === 'product' && v !== NONE ? prodPic(v) : ''}<span>${esc(v)}${line[v] ? `<small>${line[v]}</small>` : ''}</span>${v === now ? icon.ok : ''}</button>`).join('')}</div>${k.own && !all.length ? '<p class="mut note">No tags of your own yet. Type the first one.</p>' : ''}`, p => {
    const inp = p.querySelector('.inp'), fresh = p.querySelector('[data-new]'), say = () => cap(inp.value.replace(/\s+/g, ' ').trim());
    const narrow = () => { const t = inp.value.trim().toLowerCase(); let same = false; p.querySelectorAll('[data-ops] .opt').forEach(o => { const v = o.dataset.val.toLowerCase(); o.hidden = !!t && !v.includes(t); same ||= v === t; }); p.querySelector('.note')?.toggleAttribute('hidden', !!t); fresh.hidden = !t || same || !own || has.some(v => v.toLowerCase() === t); if (!fresh.hidden) fresh.querySelector('span').textContent = newp ? `New product: ${say()}` : `Add "${say()}"`; const go1 = t ? takes(t) : null; p.querySelectorAll('.opt').forEach(o => o.classList.toggle('hit', o === go1)); p.querySelectorAll('.off, .off + .sepr').forEach(o => { o.hidden = !!t; }); };
    const takes = t => { const l = [...p.querySelectorAll('[data-ops] .opt:not([hidden])')]; return l.find(x => x.dataset.val.toLowerCase() === t) || (fresh.hidden || !own ? l[0] : fresh) || null; };
    if (inp) { inp.oninput = narrow; inp.onkeydown = e => { if (e.key !== 'Enter' || !inp.value.trim()) return; e.preventDefault(); takes(inp.value.trim().toLowerCase())?.click(); }; }
    p.onclick = e => { const o = e.target.closest('[data-val]'); if (o) { closePop(true); if (o.dataset.val !== now) done(o.dataset.val); } else if (e.target.closest('[data-new]')) { const v = say(); closePop(true); newp ? newProduct(v, done) : done(v); } };
  });
}
/* A product the library does not know yet: its name, and the group it goes in. Then the tag goes on. */
function newProduct(name, then) {
  const d = sheet(`${sheetHead('New product')}<form><label>What is it called?<input class="inp" name="name" required maxlength="60" value="${esc(name)}" autocomplete="off"></label><fieldset><legend>Where does it go?</legend>${L.groups.map((g, i) => `<label class="rd"><input type="radio" name="group" value="${esc(g.name)}"${i ? '' : ' required'}><span><b>${esc(g.name)}</b></span></label>`).join('')}</fieldset><div class="foot"><button class="btn pri">Add the product</button></div></form>`, true), form = d.querySelector('form'), b = form.querySelector('.pri');
  form.onsubmit = async e => { e.preventDefault(); const v = form.name.value.replace(/\s+/g, ' ').trim(); b.disabled = true; try { await api('/api/library/product', { name: v, group: form.group.value }); closeSheet(); const g = L.groups.find(x => x.name === form.group.value); if (g && !g.products.includes(v)) { g.products = [...g.products, v].sort(); L.groupOf.set(v, g.name); L.products = [...L.products, v].sort(); } then(v); } catch (x) { b.disabled = false; toast(x.message, null, true); } };
}
/** One of several on a file: take it off, or see every file with it. */
function one(at, f, kind, v) {
  pop(at, `<h2>${esc(v)}</h2><button class="opt" type="button" data-see>${icon.find}<span>See every file with it</span></button><button class="opt" type="button" data-cut>${icon.x}<span>Take it off this ${kindWord([f])}</span></button>`, p => { p.onclick = e => { if (e.target.closest('[data-see]')) { closePop(); go(link.tag(kind, v)); } else if (e.target.closest('[data-cut]')) { closePop(true); save([f], minus(f, kind, v), `${v} taken off`); } }; });
}
const cap = s => s[0].toUpperCase() + s.slice(1);

/* ================= tags: change, undo ================= */
let LINE = Promise.resolve();   // one change at a time, in the order they were made
const RECENT = [];   // changes still on their way: a list of files read before one of them landed does not know it yet
const KNOWN = new Map();   // while changes are on their way: what the server last said of those files
const wear = (f, ops) => { for (const [k, v] of ops) f.m = { ...(f.m || {}), [k]: f.m?.[k]?.[0] === v ? f.m[k] : [v, 'You'] }; apply(f, L.groupOf); };
/** Save one or more [kind, value] pairs on the same files. It shows at once; if the save fails it goes back. */
function save(list, ops, said, then, fail) {
  list = list.map(f => L.byId.get(f.id) || f); const done = [], mine = { ids: list.map(f => f.id), ops, got: [] }, now = () => list.map(f => L.byId.get(f.id) || f);   // the list may be read again at any moment
  for (const f of list) { if (!KNOWN.has(f.id)) KNOWN.set(f.id, f.m && { ...f.m }); wear(f, ops); }
  RECENT.push(mine); redraw();
  LINE = LINE.then(async () => {
    let shows = 0;
    for (const [kind, value] of ops) {
      const r = await api('/api/library/tags', { ids: list.map(f => f.id), kind, value }); done.unshift(r.id); mine.got.push([kind, [value, r.by]]);
      L.changes.unshift({ id: r.id, kind, value, n: r.n, by_name: r.by, at: r.at }); for (const f of now()) { KNOWN.set(f.id, { ...(KNOWN.get(f.id) || {}), [kind]: [value, r.by] }); if (f.m?.[kind]?.[1] === 'You' && f.m[kind][0] === value) { f.m[kind][1] = r.by; apply(f, L.groupOf); } } if (r.on && value && /^(state|product)/.test(kind)) shows = Math.max(shows, r.on);
    }
    mine.at = Date.now(); if (RECENT.every(r => r.at)) KNOWN.clear();
    toast(shows ? `${said}. ${pl(shows, 'open photo link')} ${it(shows, 'shows', 'show')} ${it(list.length, 'it', 'some of them')} now` : said, ['Undo', () => undo(done, said)]); then?.();
  }).catch(async e => {
    /* Back to what the server last said, with the changes still on their way on top: one that did not save never takes another along. */
    RECENT.splice(RECENT.indexOf(mine), 1); for (const f of now()) { f.m = KNOWN.get(f.id) && { ...KNOWN.get(f.id) }; apply(f, L.groupOf); for (const r of RECENT) if (!r.at && r.ids.includes(f.id)) wear(f, r.ops); } fail?.();
    if (RECENT.every(r => r.at)) KNOWN.clear();
    if (done.length) { for (const id of done) await api('/api/library/undo', { id }).catch(() => {}); await load().catch(() => {}); } redraw(); toast(e.message, null, true);
  });
}
const told = (list, v) => `${list.length === 1 ? 'Tagged' : `${pl(list.length, kindWord(list))} tagged`} ${v}`;
const setTag = (list, kind, value, then, fail) => save(list, [[kind, value]], kind === 'state' ? `${list.length === 1 ? 'Marked' : `${pl(list.length, kindWord(list))} marked`} ${value.toLowerCase()}` : value ? told(list, value) : `${KIND[kind].label} taken off`, then, fail);
const word = kind => KIND[String(kind).split('+')[0]]?.label || 'Tag';
/** What a change did, in words, for Activity and the notices. */
const did = c => { const extra = String(c.kind).split('+')[1], n = pl(c.n, 'file'); if (c.kind === 'out') return c.value ? `${n} taken out of the library` : `${n} put back in the library`; if (c.kind === 'card') return `${n} added to card ${c.value}`; if (c.kind === 'name') return `Shoot renamed ${headOf(c.value)[0]}, ${n}`; if (c.kind === 'pick') return c.value === 'Best' ? `${n} marked best` : c.value ? `${n} turned down` : `Mark taken off ${n}`; if (c.kind === 'ads') return c.value ? `${n} marked ${c.value.toLowerCase().replace('ok', 'OK')}` : `Ads mark taken off ${n}`; return c.kind === 'state' ? `${n} marked ${String(c.value).toLowerCase()}` : c.value ? `${n} tagged ${c.value}` : `${extra || word(c.kind)} taken off ${n}`; };
function undo(ids, said) {
  LINE = LINE.then(async () => { let r = { n: 0, kept: 0 }; for (const id of [].concat(ids)) { const x = await api('/api/library/undo', { id }); r = { n: Math.max(r.n, x.n), kept: Math.max(r.kept, x.kept) }; } return r; }).then(async r => { await load(); const c = L.changes.find(x => x.id === [].concat(ids)[0]), what = said ? `Undone: ${said}` : c ? `Undone: ${did(c)}` : 'Undone'; toast(r.kept ? `${what}. ${pl(r.kept, 'file')} changed since, so left alone.` : what); }).catch(e => toast(e.message, null, true));
}
const redraw = () => { const at = parts().q.get('f'); draw(true); if (at) view(); lost(); };

function fixAlike(f, kind, was, now) {
  const l = was ? alike(L.files, f, kind, was) : []; if (!l.length || !now) return;
  const d = sheet(`${sheetHead(`${pl(l.length, kindWord(l))} like it`)}<p class="mut">${l.length === 1 ? 'It also says' : 'They also say'} ${esc(was)}. Pick the ones that are wrong too.</p><button class="lnk" type="button" data-all>Pick all ${num(l.length)}</button><div class="picks">${l.map(x => `<button type="button" data-p="${x.id}" aria-pressed="false" aria-label="${esc(caption(x))}"><img src="${esc(pic(x))}" alt="" loading="lazy"><i>${icon.ok}</i></button>`).join('')}</div><div class="foot"><button class="btn pri" type="button" data-go disabled>Pick some first</button><button class="btn" type="button" data-do="nosheet">Leave them</button></div>`);
  const on = () => [...d.querySelectorAll('[data-p][aria-pressed=true]')], say = () => { const n = on().length, b = d.querySelector('[data-go]'); b.disabled = !n; b.textContent = n ? `Change ${num(n)} to ${now}` : 'Pick some first'; };
  d.querySelector('.sheet').addEventListener('click', e => { const p = e.target.closest('[data-p]'); if (p) p.setAttribute('aria-pressed', p.getAttribute('aria-pressed') !== 'true'); if (e.target.closest('[data-all]')) { const every = on().length < l.length; d.querySelectorAll('[data-p]').forEach(x => x.setAttribute('aria-pressed', every)); } if (e.target.closest('[data-go]')) { const ids = on().map(x => L.byId.get(x.dataset.p)); closeSheet(); return setTag(ids, kind, now); } say(); });
}

const picks = () => [...PICK].map(id => L.byId.get(id)).filter(Boolean);
let LAST = -1, NEWTAG = '', KEEPON = 0, WHO = '', SEEK = 0;   // pick mode goes along to the next page once; who the picks are for, when that was said first
let EDIT = null;   // the sent link whose photos are being changed: { id, who, was: what is on it now }. Its photos are the picks until that is saved or dropped
let KEPT = [], HADP = 0;   // the picks from before "Make a tag" or a change to a link; whether this page has had picks
/* Picks live in this tab, and for three days in this browser in case the tab is closed. */
const PICKS = { get: () => tab.get('picks') || {}, set() { const p = NEWTAG || EDIT ? KEPT : [...PICK]; tab.set('picks', { p: [...PICK], n: NOTES, t: NEWTAG, e: EDIT, w: WHO, k: KEPT }); if (p.length || HADP) keep.set('picks', p.length ? JSON.stringify({ p, at: Date.now() }) : ''); HADP = p.length; },
  /* what was picked when the tab closed waits, on every page, until it is put back or turned down */
  late(fresh) { if (fresh && keep.get('picks', '')) { keep.set('last', keep.get('picks', '')); keep.set('picks', ''); } try { const o = JSON.parse(keep.get('last', '')); BACK = Date.now() - o.at < 2592e5 ? o.p.filter(id => L.byId.has(id)) : []; } catch { BACK = []; } } };
let BACK = [];
const noBack = () => { BACK = []; keep.set('last', ''); };
const list1 = x => (Array.isArray(x) ? x : []);
/* A visitor's picks stay in this browser for two weeks, or until they are downloaded. */
const THEIRS = { key: 'v' + LOOK.slice(0, 8), was: '', set() { const s = [...PICK].join(); if (s !== this.was) { this.was = s; keep.set(this.key, s && JSON.stringify({ p: [...PICK], at: Date.now() })); } },
  get() { try { const o = JSON.parse(keep.get(this.key, '')); return Date.now() - o.at < 1.21e9 ? list1(o.p) : []; } catch { return []; } }, got(l) { if (LOOK && PICK.size && [...PICK].every(id => l.some(f => f.id === id))) keep.set(this.key, ''); } };
/* While someone picks, the page's own Pick button makes room: the bar says what is picked and has the one way out. */
function sync() {
  const on = picking(), t = $('.tools [data-do=pick]'), all = $('.tools [data-do=all]'), g = $('.hd .get'); $$('.row').forEach(r => r.classList.toggle('pick', on));
  if (t) t.hidden = on; if (all) all.hidden = !on || !SURE.some(f => !PICK.has(f.id));
  if (g) { const h = getBtns(); if (g.dataset.h !== h) { g.innerHTML = h; g.dataset.h = h; } }
}
function bar() {
  const b = $('#bar'), n = PICK.size, had = b.contains(document.activeElement) && (document.activeElement.dataset.do || '-'); LOOK ? THEIRS.set() : PICKS.set();
  const hd = $('#main .hd'), tall = !picking() || document.body.classList.contains('picking') ? 0 : hd?.offsetHeight;
  document.body.classList.toggle('picking', !!(n || NOTES)); b.hidden = !n && !NOTES; sync();
  if (hd) hd.style.minHeight = !picking() ? '' : tall ? `${tall}px` : hd.style.minHeight;   // some buttons up there go away while picking, and the photos stay where they are
  if (!b.hidden) bar1(b, n); if (had) ((!b.hidden && (find1(b, `[data-do="${had}"]`) || b.querySelector('button:not(:disabled)'))) || $('.tools [data-do=pick]') || $('#main')).focus({ preventScroll: true });
}
/* The last few picks, seen in the bar itself. */
const stack = () => { const l = picks().filter(f => pic(f)).slice(-3); return l.length ? `<span class="stk" aria-hidden="true">${l.map(f => im(f, 160, 0, 72)).join('')}</span>` : ''; };
function bar1(b, n) {
  if (NEWTAG) { b.innerHTML = `<b class="num" aria-live="polite">${n ? `${num(n)} picked` : 'Pick the photos'}</b><button class="btn pri" type="button" data-do="tagnew"${n ? '' : ' disabled'}>${icon.tag}<span>Tag ${esc(NEWTAG)}</span></button><button class="btn" type="button" data-do="none">Cancel</button>`; return; }
  if (EDIT) { const new1 = n !== EDIT.was.length || EDIT.was.some(id => !PICK.has(id)); b.innerHTML = `<button class="n num two1" type="button" data-do="picked" aria-haspopup="dialog" aria-label="${num(n)} for ${esc(EDIT.who)}${new1 ? ', not saved yet' : ''}. Look at them">${stack()}<span>${esc(EDIT.who)}<small>${num(n)} picked${new1 ? ', not saved yet' : ''}</small></span></button><span class="sr" aria-live="polite">${num(n)} picked</span><button class="btn pri" type="button" data-do="send"${n ? '' : ' disabled'}>${icon.ok}Check and save</button><button class="ib" type="button" data-do="none" aria-label="Leave the link as it was">${icon.x}</button>`; return; }
  if (LOOK && CAME && same1(CAME.l)) { b.classList.add('say'); b.innerHTML = `<b class="num came" role="status">${esc(CAME.text)}${CAME.much ? `<i>, ${CAME.much}</i>` : ''}<small>${esc(CAME.sub)}</small></b><button class="btn" type="button" data-do="getmany">Get ${it(n, 'it', 'them')} again</button><button class="ib" type="button" data-do="none" aria-label="Done">${icon.x}</button>`; return; }
  if (LOOK) { b.classList.add('say'); b.innerHTML = `${stack()}<b class="num${n ? ' sr' : ''}" aria-live="polite">${n ? `${num(n)} picked` : 'Pick the photos'}</b>${n ? `<button class="btn pri" type="button" data-do="getmany">${icon.down}<span>Download ${pl(n, kindWord(picks()))}</span><em>${size(weigh(picks()))}</em></button>` : ''}<button class="ib" type="button" data-do="none" aria-label="Stop picking">${icon.x}</button>`; return; }
  if (!n) { b.innerHTML = `<b class="num" aria-live="polite">Pick the photos${WHO ? ` for ${esc(WHO)}` : ''}</b><button class="ib" type="button" data-do="none" aria-label="Stop picking">${icon.x}</button>`; return; }
  b.innerHTML = `<button class="n num" type="button" data-do="picked" aria-haspopup="dialog" aria-label="${num(n)} picked. Look at them">${stack()}<span>${num(n)}<i> picked</i></span></button><span class="sr" aria-live="polite">${num(n)} picked</span>${L.owner ? `<button class="btn pri" type="button" data-do="send">${icon.give}Send</button>` : ''}${L.look ? '' : `<button class="btn" type="button" data-do="tagmany">${icon.tag}<span>Tag</span></button>`}<button class="btn" type="button" data-do="getmany">${icon.down}<span>Download</span></button>${L.look ? '' : `<button class="ib" type="button" data-do="more3" aria-haspopup="dialog" aria-label="More for these">${icon.dots}</button>`}<button class="ib" type="button" data-do="none" aria-label="Clear the picks">${icon.x}</button>`;
}
function mark1(id, on) { on ? PICK.add(id) : PICK.delete(id); const c = $(`.f[data-id="${CSS.escape(id)}"]`); if (c) { c.classList.toggle('sel', on); c.querySelector('.ck').setAttribute('aria-pressed', on); } }
function pick(id, shift) { const i = LIST.findIndex(f => f.id === id), on = !PICK.has(id); if (shift && LAST >= 0) for (let k = Math.min(i, LAST); k <= Math.max(i, LAST); k++) mark1(LIST[k].id, on); else mark1(id, on); LAST = i; bar(); }

/* ================= links for a photographer ================= */
const sendUrl = l => new URL('send.html', location.href.split('#')[0].split('?')[0]).href + (location.search && /[?&]ah=/.test(location.search) ? location.search : '') + '#' + l.token;
async function copy(t, say) { try { await navigator.clipboard.writeText(t); toast(say || 'Link copied'); } catch { toast('Your browser did not allow the copy. Pick the link and copy it by hand.', null, true); } }
const lookUrl = t => `${new URL('./', location.href.split('#')[0].split('?')[0]).href}?look=${t}${QS.get('ah') ? '&ah=' + enc(QS.get('ah')) : ''}`;
/* Your own files: say which shoot, and the page to drop them on opens. */
function addFiles(at = '') {
  const now = new Date(), months = Array.from({ length: 18 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - i, 1)).map(d => [`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })]);
  const d = sheet(`${sheetHead('Upload files')}<form><label>Which shoot are they from?<select class="inp" name="to"><option value="">A new one</option>${L.shoots.slice(0, 30).map(s => `<option value="${esc(s.key)}"${s.key === at ? ' selected' : ''}>${esc(shootLabel(s.key))}</option>`).join('')}</select></label><div data-new1><label>What is it called?<input class="inp" name="shoot" maxlength="70" placeholder="Winter hats" autocomplete="off"></label><label>When was it shot?<select class="inp" name="month">${months.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></label></div><p class="mut">Someone else has the files? <button class="lnk" type="button" data-do="newshoot">Send them an upload link</button></p><div class="foot"><button class="btn pri">Choose the files</button></div></form>`, true), form = d.querySelector('form');
  const tell = () => { const own = !form.to.value; form.querySelector('[data-new1]').hidden = !own; form.shoot.required = own; }; tell(); form.onchange = tell;
  form.onsubmit = async e => { e.preventDefault(); const b = form.querySelector('.pri'); b.disabled = true; try { const { link: l } = await api('/api/library/links', { shoot: form.to.value || `${form.month.value} ${form.shoot.value.trim().replace(/^\d{4}-\d{2}\s+/, '')}`, who: '' }); location.assign(sendUrl(l)); } catch (x) { b.disabled = false; toast(x.message, null, true); } };
}
/* A shoot someone else uploads, often before it happens: its name, the day, who shoots it and what we need. With a link in hand it changes that one. */
function askFiles(was) {
  const t = was ? shootName(was.shoot) : {}, now = new Date(), today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`, month = was ? (/^\d{4}-\d{2}/.exec(was.shoot) || [''])[0] : '';
  const d = sheet(`${sheetHead(was ? 'Change this shoot' : 'New shoot')}${was ? '' : '<p class="mut">You get a link for the photographer. They drop everything on it, with no sign-in, and it lands here.</p>'}<form><label>What is the shoot called?<input class="inp" name="shoot" required maxlength="70" placeholder="Winter hats" autocomplete="off" value="${esc(was ? was.shoot.replace(/^\d{4}-\d{2}\s+/, '') : '')}"></label><div class="two3"><label>Shoot day<input class="inp" type="date" name="day" value="${esc(was ? was.day || '' : today)}"></label><label>Who is shooting?<input class="inp" name="who" maxlength="60" placeholder="Their name" autocomplete="off" value="${esc(was?.who || '')}"></label></div><label>What do we need?<textarea class="inp" name="plan" maxlength="1000" rows="5" placeholder="One thing on each line. They see this on the link.">${esc(was?.plan || '')}</textarea></label><div class="foot"><button class="btn pri">${was ? 'Save' : 'Make the link'}</button></div></form>`, true), form = d.querySelector('form'), box = d.querySelector('.sheet');
  form.onsubmit = async e => { e.preventDefault(); const b = form.querySelector('.pri'); b.disabled = true; const when1 = form.day.value.slice(0, 7) || month || today.slice(0, 7), body = { shoot: `${when1} ${form.shoot.value.trim().replace(/^\d{4}-\d{2}\s+/, '')}`, who: form.who.value, day: form.day.value, plan: form.plan.value };
    try {
      if (was) { const r = await api('/api/library/links/change', { id: was.id, ...body }); closeSheet(); await load(); return r.left ? toast(`Saved. ${r.joined ? `${r.joined === 1 ? 'A photo link you sent shows' : `${num(r.joined)} photo links you sent show`} these files now, and ` : ''}${r.left === 1 ? `${r.joined ? 'another' : 'A photo link you sent'} no longer shows` : `${num(r.left)} ${r.joined ? 'others' : 'photo links you sent'} no longer show`} ${r.joined ? 'them' : 'these files'}, because they left the old shoot`, null, true) : toast(r.joined ? `Saved. ${r.joined === 1 ? 'A photo link you sent shows' : `${num(r.joined)} photo links you sent show`} these files now, because ${it(r.joined, 'it is', 'they are')} for the shoot they moved to` : 'Saved. The link is the same one', null, !!r.joined); }
      const { link: l } = await api('/api/library/links', body); L.links.unshift(l); const u = sendUrl(l), n = headOf(l.shoot)[0]; if (['sent', 'shoots'].includes(parts().path[0])) draw(true);
      if (!box.isConnected) return toast(`The upload link for ${n} is ready`, ['Copy', () => copy(u)]);
      box.innerHTML = `${sheetHead('Link ready for', l.who || n)}<p class="mut">Anyone with this link can add files until ${day(l.ends_at)}. They cannot see the library. You get a note when the files are in.</p><div class="copy"><input class="inp" readonly value="${esc(u)}" aria-label="The link"></div><div class="foot near"><button class="btn pri" type="button" data-copy="${esc(u)}">${icon.copy}Copy the link</button><a class="btn" href="${esc(u)}" target="_blank" rel="noopener">See what they see</a></div>`; box.querySelector('.foot .pri').focus({ preventScroll: true });
    } catch (x) { b.disabled = false; toast(x.message, null, true); } };
}

/* ================= clicks and keys ================= */
$('#view').addEventListener('scroll', e => { const v = $('#view'), h = $('.stage'); v.classList.toggle('low', innerWidth <= 900 && !!h && v.scrollTop > h.offsetHeight - 40); }, { passive: true });
/* A filter that came with the address leaves the address too, or it would come back. */
function dropUrl(k) { delete FILTER[k]; const { q } = parts(); if (parts().path[0] !== 'shoot' || !q.has(k)) return; q.delete(k); history.replaceState(history.state, '', location.hash.split('?')[0] + (q.size ? '?' + q : '')); AT = keyOf(); }
/** One value on many files. If some already say something else, ask whether to keep that too. */
function put(l, k, v, end) {
  const kind = KIND[k]; if (!kind.many) return end([[k, v]], k === 'state' ? `${pl(l.length, kindWord(l))} marked ${v.toLowerCase()}` : told(l, v));
  const add = [[`${k}+${v}`, v]], other = l.filter(f => f.tags[k].some(x => x !== v && x !== NONE));
  if (kind.own || !other.length) return end(kind.own ? add : [[k, v]], told(l, v));
  const swapAll = [[k, v], ...[...new Set(l.flatMap(f => Object.keys(f.m || {}).filter(x => x.startsWith(k + '+') && f.m[x][0])))].map(x => [x, ''])];
  const d = sheet(`${sheetHead(`${num(other.length)} already ${other.length === 1 ? 'has' : 'have'} a ${kind.label.toLowerCase()}`)}<p class="mut">${esc([...new Set(other.flatMap(f => f.tags[k]))].slice(0, 4).join(', '))}. Keep ${other.length === 1 ? 'it' : 'those'} too?</p><div class="foot">${v === NONE ? '' : `<button class="btn pri" type="button" data-add>Keep, and add ${esc(v)}</button>`}<button class="btn" type="button" data-swap>Replace with ${esc(v)}</button></div>`, true);
  d.querySelector('.sheet').onclick = e => { const a = e.target.closest('[data-add]'), b = e.target.closest('[data-swap]'); if (a || b) { closeSheet(); end(a ? add : swapAll, told(l, v)); } };
}
const toQ = () => { const q = $('.q') || $('.askit'); if (q) $('#main').scrollTop += q.getBoundingClientRect().top - 150; };   // the next question's pictures, in view
/* The best one, or not this one. A second press takes the mark off. */
const pick3 = v => { const f = L.byId.get(parts().q.get('f')); if (!f || L.look || f.t === 'document') return; const off = f.pick === v; save([f], [['pick', off ? '' : v]], off ? 'Mark taken off' : v === 'Best' ? 'Marked as one of the best' : 'Turned down. It stays off photo links'); };
/* Photos onto a production card, as pictures to work from. The card gets its own copies. */
let CARDS = null;
async function toCard(l, then) {
  const d = sheet(`${sheetHead('Add to a card', '')}<p class="mut">${l.length > 1 ? 'They go' : 'It goes'} under Inspo and photos on the card.</p><input class="inp top1" type="search" placeholder="Find a card by name or number" aria-label="Find a card"><div class="cards1"><p class="mut" role="status">Loading the cards.</p></div>`, true), box = d.querySelector('.cards1'), inp = d.querySelector('.inp');
  try { CARDS = ((await api(`/api/production?act=${ACT}`)).cards || []).filter(x => !['done', 'live', 'off', 'scheduled'].includes(x.board)); } catch (e) { box.innerHTML = `<p class="mut">${esc(e.message)}</p>`; return; }
  const show = () => { const t = inp.value.trim().toLowerCase(), m = CARDS.filter(x => !t || `${x.num} ${x.title}`.toLowerCase().includes(t)); box.innerHTML = m.slice(0, 40).map(x => `<button class="opt" type="button" data-c="${esc(x.id)}"><em class="num">${esc(x.num || '')}</em><span>${esc(x.title || 'No name')}</span>${icon.r}</button>`).join('') || `<p class="mut">${CARDS.length ? 'No card says that.' : 'There are no open cards.'}</p>`; }; inp.oninput = show; show(); inp.focus({ preventScroll: true });
  box.onclick = async e => { const b = e.target.closest('[data-c]'); if (!b || box.dataset.on) return; box.dataset.on = 1; b.querySelector('span').textContent = 'Adding them'; try { const r = await api('/api/library/card', { ids: l.map(f => f.id), card: b.dataset.c }); closeSheet(); then?.(); USED = null; const n = r.added.length, no = r.skipped || []; toast(`${n ? `${pl(n, kindWord(l))} added to card ${r.card.num}` : 'Nothing was added'}${no.length ? `. ${no.length === 1 ? no[0].why : `${num(no.length)} stayed out: ${no[0].why}`}` : ''}`, r.card.url && n ? ['Open the card', () => window.open(r.card.url, '_blank', 'noopener')] : null); } catch (x) { delete box.dataset.on; show(); toast(x.message, null, true); } };
}
/* Where a photo is at work: the cards it sits on, and what the ads made from them are doing. Asked for once, when it is first needed. */
let USED = null;
async function used() { if (!USED) USED = api(`/api/library/ads?act=${ACT}`).catch(() => { USED = null; return { files: {}, ads: [] }; }); return USED; }
async function showUsed(f) { const u = await used(), b = $('#view [data-used]'), l = u.files[f.id]; if (!b || !l || parts().q.get('f') !== f.id) return; b.innerHTML = `<div class="tg"><span>Used on</span><div class="in">${l.slice(0, 4).map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${icon.card}<span>${x.num ? `Card ${esc(x.num)}, ` : ''}${esc(x.title)}${x.state === 'none' ? '' : `<small>${esc(x.says)}</small>`}</span></a>`).join('')}</div></div>`; }
/* Which photos our ads were made from, and how those ads sold. It comes after the page is up; nothing waits for it. */
let SELLS = null, SELLSAT = 0;
async function getSells() {
  SELLSAT = Date.now(); try { SELLS = await api('/api/library/sells?act=' + ACT); } catch { if (!SELLS?.photos) SELLS = { error: 'The ads did not load. Check your connection and try again.' }; }
  if (SELLS.photos) markAds(L, SELLS); const at = parts().path[0]; if (at === 'sells' || (at === '' && idle() && $('#main').scrollTop < 40)) draw(true);
  const f = L.byId.get(parts().q.get('f')), b = $('#view [data-sold]'); if (!f || !b) return;
  if (f.sold && HOLD?.length === 1 && ['', 'sells'].includes(at || '') && !$('#dlg').innerHTML) { HOLD = null; return view(); }   // opened by its address before the ads were here: now it has the others to walk through
  b.innerHTML = soldBox(f);
}
/* A file someone sent by mistake leaves the library. It waits in the bin, so it can come back. */
async function takeOut(l) { const ids = l.map(f => f.id); try { await api('/api/library/out', { ids }); OUTS = null; await load(); toast(`${pl(l.length, kindWord(l))} taken out of the library`, ['Put back', async () => { try { await api('/api/library/out', { ids, back: true }); OUTS = null; await load(); } catch (e) { toast(e.message, null, true); } }]); } catch (e) { toast(e.message, null, true); } }
const mark2 = (v, st) => { const f = L.byId.get(parts().q.get('f')); if (f && (f.state !== st || unseen(f))) setTag([f], 'state', v); };
/* The picks as small pictures. A press takes one out (the corner turns from x to plus), another puts it back. */
const tiny = (l, look) => l.map(f => `${look ? '<div>' : ''}<button type="button" data-p="${f.id}" aria-pressed="true" aria-label="${esc(caption(f))}">${pic(f) ? (look ? im(f, 640, 1, 320) : im(f, 480, 1, 240)) : `<span>${esc((f.x || 'File').toUpperCase())}</span>`}<i>${icon.x}</i></button>${look ? `<button class="big" type="button" data-thru="${f.id}" aria-label="Look closer at ${esc(caption(f))}">${icon.zoom}</button></div>` : ''}`).join('');
const inOut = (e, then) => { const p = e.target.closest('[data-p]'); if (!p) return; const on = p.getAttribute('aria-pressed') !== 'true'; p.setAttribute('aria-pressed', on); then(p.dataset.p, on); };
const it = (n, one, many) => (n === 1 ? one : many);
/* What stays off a link, why, and what to do about it. One line for each reason, with its own pictures. */
const WHY = {
  new: [n => `Nobody has said ${it(n, 'it is', 'they are')} ready yet.`, n => `Open ${it(n, 'it', 'each one')} and press ${READY}.`],
  no: [n => `${it(n, 'It is', 'They are')} turned down, or marked Not for ads.`, n => `Open ${it(n, 'it', 'each one')} to change that.`],
  team: [n => `${it(n, 'It is', 'They are')} for the team only.`, () => ''],
  doc: [() => 'A link carries photos and clips only.', () => ''],
};
const stays = (l, k) => `${pl(l.length, kindWord(l))} ${it(l.length, 'stays', 'stay')} out. ${WHY[k][0](l.length, l)} ${WHY[k][1](l.length)}`.trim();
/* Small pictures with their names, so a person can find the files again. */
const named = (l, say = f => f.title) => l.map(f => `<figure>${im(f, 480, 1, 240)}<figcaption>${esc(say(f))}</figcaption></figure>`).join('');
/* A long list starts with two rows, one on a phone, and a way to the rest, so what comes after it stays in sight. */
const peekAll = p => `<div class="peek names${p.length > 4 ? ' cut4' : ''}${p.length > 8 ? ' cut' : ''}">${named(p)}${p.length > 4 ? `<button class="plus num" type="button" data-rest1 aria-label="See all ${num(p.length)}">See all<br>${num(p.length)}</button>` : ''}</div>`;
const show1 = 'Show them', shower = (n, w = `Show ${it(n, 'it', 'them')}`) => `<button class="lnk" type="button" data-held="${w}" aria-expanded="false">${w}</button>`;
const byWhy = (out, look) => Object.keys(WHY).map(k => [k, out.filter(f => whyOut(f, look) === k)]).filter(x => x[1].length);
const heldBox = (out, look, lead = '') => { const g = byWhy(out, look); return !g.length ? '' : `<div class="held">${lead ? `<b>${lead}</b>` : ''}${g.map(([k, l]) => { const p = l.filter(f => pic(f)); return `<div><p>${stays(l, k)}${p.length ? ` <span class="go">${shower(l.length)}</span>` : ''}</p>${p.length ? `<div hidden>${peekAll(p)}</div>` : ''}</div>`; }).join('')}</div>`; };
/* Asked before a link leaves the building, when someone's name is on some of the photos. It claims nothing. */
const theirs = l => l.filter(f => photographer(f, L.named));
const whose = l => [...new Set(l.map(f => photographer(f, L.named)))].map(w => (person(w) ? `by ${w}` : `from "${w}"`)).join(' and ');
/* The note about them, with its two links and the photos it means. */
const warnBox = `<div class="warn" data-warn hidden><p><span data-care></span> <span class="two2">${shower(2)}<button class="lnk" type="button" data-theirs></button></span></p><div hidden><div class="peek names" data-whose></div></div></div>`;
const warnOf = (root, l, show, press) => { const b = root.querySelector('[data-whose]'), s = root.querySelector('[data-held]'), h = l.map(f => f.id).join(), w = show1.replace('them', it(l.length, 'it', 'them')); if (b.dataset.h !== h) { b.className = press ? 'picks few' : 'peek names'; b.innerHTML = press ? tiny(l) : named(l.filter(f => pic(f)), caption); b.dataset.h = h; } s.hidden = !show; if (!show) { b.parentNode.hidden = true; s.setAttribute('aria-expanded', false); } s.dataset.held = w; s.textContent = b.parentNode.hidden ? w : 'Hide'; once(root.closest('form')); };
const careful = (l, t = theirs(l)) => { const n = t.length; return n ? `${n === l.length ? it(n, 'It is', `All ${howMany(t)} are`) : `${howMany(t)} ${it(n, 'is', 'are')}`} ${whose(t)}. Make sure it is OK to share ${it(n, 'it', 'them')}.` : ''; };
/* While the note shows its photos, the list below leaves them out, so nothing is there twice. */
const once = root => { const b = root?.querySelector('[data-whose]'); if (!b) return; const on = !b.parentNode.hidden && !root.querySelector('[data-warn]').hidden ? (b.dataset.h || '').split(',') : []; root.querySelectorAll('[data-list] [data-p]').forEach(x => x.classList.toggle('twin', on.includes(x.dataset.p))); };
/* On to all files with pick mode on, or right here when this is that page. */
const pickAt = () => { KEEPON = 1; if (location.hash === '#/all') { KEEPON = 0; draw(true); } else go('#/all'); };
/** The link is made: what they get, the address to copy, and where to turn it off. */
const wait = (b, on) => { b.disabled = !!on; if (on) { b.dataset.t = b.textContent; b.textContent = 'Making the link'; } else if (b.dataset.t) b.textContent = b.dataset.t; };
function madeLook(s, { look: l, token: t, mine }, { out = [], ed, more1 = [], less = 0 } = {}) {
  hush(); const u = lookUrl(t), at = ed && Array.isArray(LOOKS) ? LOOKS.find(x => x.id === l.id) : null; if (at) Object.assign(at, l); else if (Array.isArray(LOOKS)) LOOKS.unshift({ ...l, token: t, mine }); draw(true); if (!$('#view').hidden) view();
  if (!s.isConnected) return toast(ed ? `The link for ${l.who} is changed` : `The link for ${l.who} is ready`, ['Copy', () => copy(u)]);
  const k = asLook(l), their = lookFiles(L.files, l), seen = their.filter(f => pic(f)), room = innerWidth > 900 ? 8 : 4, some = seen.slice(0, their.length > room ? room - 1 : room), new1 = ed && !some.some(f => more1.includes(f.id)) && seen.find(f => more1.includes(f.id)), text = !!navigator.share && innerWidth <= 900;
  if (new1) some[some.length - 1] = new1;   // in the order they see, with something that was just added in view
  s.innerHTML = `${sheetHead(ed ? 'Link changed for' : 'Link ready for', l.who)}<div class="peek">${some.map(f => im(f, 480, 0, 240)).join('')}${their.length > some.length && some.length ? `<span class="num">${num(their.length - some.length)} more</span>` : ''}</div>${ed && (more1.length || less) ? `<p class="did num">${[more1.length && `${num(more1.length)} added`, less && `${num(less)} taken out`].filter(Boolean).join(', ')}</p>` : ''}<p class="mut">${ed ? `They have the same link. It now opens ${howMany(their)}.${less ? ` If they already saved ${it(less, 'the photo', 'the photos')} you took out, they may still have ${it(less, 'it', 'them')}.` : ''}` : `They can see and download ${their.length > 1 ? 'all ' : ''}${howMany(their, l.kind === 'product' ? esc(l.value) + ' ' : '')}. Nothing else.`}</p>${heldBox(out, { ...k, raw: l.kind === 'set' || l.raw })}<div class="copy"><input class="inp" readonly value="${esc(u)}" aria-label="The link"></div><div class="foot near">${ed ? '<button class="btn pri" type="button" data-do="nosheet">Done</button>' : text ? `<button class="btn pri" type="button" data-send="${esc(u)}">${icon.give}Text or email it</button>` : ''}<button class="btn${text || ed ? '' : ' pri'}" type="button" data-copy="${esc(u)}">${icon.copy}Copy${text || ed ? '' : ' the link'}</button></div><p class="mut">To copy it again${l.kind === 'set' ? ', change its photos' : ''} or turn it off, go to <a class="lnk" href="#/links" data-do="shutsheet">Shared links</a>.</p><div class="acts2"><a class="btn" href="${esc(u)}&mine=${esc(mine || '')}" target="_blank" rel="noreferrer">See what they see</a>${l.kind === 'set' && !ed ? '<button class="btn" type="button" data-again>Pick these again</button>' : ''}</div>`; s.scrollTop = 0; [...s.querySelectorAll('[data-send],[data-copy],.foot .pri')].find(x => x.getClientRects().length)?.focus({ preventScroll: true });
  const again = s.querySelector('[data-again]'); if (again) again.onclick = () => { closeSheet(); their.forEach(f => PICK.add(f.id)); NOTES = 1; draw(true); };
}
/* One file, a zip, or on an iPhone straight into Photos. */
let GETTING = 0, SAY = '', CAME = null;   // SAY = one line on top of the page until it is read; CAME = the picks a visitor just downloaded, and what the bar says about them
const same1 = l => PICK.size === l.length && l.every(f => PICK.has(f.id));
/* A visitor sees what happened for as long as the page or the picks stay as they are. A message that leaves by itself made people press twice. */
function came(l, text, much, sub) {
  const all = `${text}, ${much}. ${sub}`;
  if (LOOK && $('#view').hidden && PICK.size && same1(l)) { CAME = { l, text, much, sub }; bar(); } else if (LOOK && l.length > 1) { SAY = all; draw(true); $('#main').scrollTop = 0; } else toast(all);
}
/* The sender took photos off while this page was open: the page catches up, then says so. */
const tookOff = (n, l) => `${BRAND} took ${n === l.length ? it(n, `this ${kindWord(l)}`, `these ${num(n)} ${kindWord(l)}s`) : `${num(n)} of your ${kindWord(l)}s`} off this link.`;
async function taken(l) { try { await load(); } catch (e) { return e.status === 404 ? off() : toast(e.message, null, true); } const n = l.filter(f => !L.byId.has(f.id)).length; if (!n) return toast('This link just changed. Try again.'); hush(); SAY = tookOff(n, l); draw(true); $('#main').scrollTop = 0; }
const WHERE = IPHONE ? 'the Files app' : 'your Downloads';
async function zipNow(l) {
  if (GETTING) return; GETTING = 1; toast('Getting it ready'); const all = l.length === L.files.length;
  try {
    const r = await zip(l, { base: workers().ah, look: LOOK, mine: MINE, all, ask: ids => api('/api/library/zip', { ids }) }); let now = l, why = '';
    if (LOOK && r?.n && r.n !== l.length) { await load(); now = all ? L.files : l.filter(f => L.byId.has(f.id)); why = all ? `${BRAND} changed this link while you had it open. ` : now.length < l.length ? `${tookOff(l.length - now.length, l)} ` : ''; }
    hush(); came(now, `Downloading ${!r?.n || r.n === now.length ? howMany(now) : pl(r.n, 'file')}`, size(r?.size || weigh(now)), `${why}${LOOK ? `One file. Open it from ${WHERE}.` : `One zip file, in ${WHERE}.`}`); THEIRS.got(now);
  } catch (e) { if (LOOK && e.status === 404) await taken(l); else toast(e.message, null, true); } GETTING = 0;
}
/* The pictures have addresses of their own, so the link is asked first: is it on, and are these still on it? only = ask, do not note it. */
async function mayGet(l, only) { if (!LOOK || MINE) return true; const g = await noted(workers().ah, LOOK, l, only); if (!g) off(); else if (g.length) await taken(l); return !!g && !g.length; }
/* The full file, once: a second press right after the first is the same press. */
async function getOne(f) {
  if (GETTING) return; if (navigator.onLine === false) return toast('No connection. Try again.', null, true);
  GETTING = 1; setTimeout(() => { GETTING = 0; }, 1200); if (!(await mayGet([f]))) return; begin(getUrl(f)); came([f], 'Downloading the full file', size(f.b || 0), `Look in ${WHERE}.`); THEIRS.got([f]);
}
function get(l) {
  l = l.filter(f => f.orig); if (!l.length) return; const one1 = l.length === 1;
  if (one1 && !canSave(l)) return getOne(l[0]);
  if (!fits(l)) return toast(l.length > MOST ? `One download holds ${MOST} files. Pick fewer.` : `That is ${size(weigh(l))}. One download holds 4 GB. Pick fewer.`, null, true);
  if (!canSave(l)) return zipNow(l);
  const d = sheet(`${sheetHead(`Save ${howMany(l)}`)}<p class="mut" role="status" data-n>${size(weigh(l))} in all, full size.</p><div class="foot"><button class="btn pri" type="button" data-go>${icon.down}<span>Save to Photos</span></button><button class="btn" type="button" data-zip>${one1 ? 'Download the file' : `Download as one ${LOOK ? '' : 'zip '}file`}</button></div>`, true), b = d.querySelector('[data-go]'), says = t => { d.querySelector('[data-n]').textContent = t; }; let got = null;
  d.querySelector('[data-zip]').onclick = () => { closeSheet(); setTimeout(() => (one1 ? getOne(l[0]) : zipNow(l)), 80); };   // after the sheet's step is out of the history
  /* The share sheet only opens from a tap, so when the photos took a while it asks for one more. */
  const give = () => navigator.share({ files: got }).then(() => { mayGet(l); THEIRS.got(l); if (b.isConnected) closeSheet(); }).catch(e => { if (e.name === 'NotAllowedError') { b.disabled = false; b.lastChild.textContent = one1 ? 'Save it' : `Save all ${num(l.length)}`; says(`Ready. Tap once more, then choose Save ${one1 ? 'Image' : `${num(l.length)} Images`}.`); } else if (e.name !== 'AbortError') { b.disabled = false; b.lastChild.textContent = 'Try again'; says(`Your phone did not take ${one1 ? 'it' : 'them'}. Try again, or ${one1 ? 'download the file' : 'download them as one file'}.`); } else { b.disabled = false; b.lastChild.textContent = 'Save to Photos'; } });
  b.onclick = async () => { b.disabled = true; if (!(await mayGet(l, 1))) return closeSheet(); if (!got) { try { got = await fetchAll(l, n => { b.lastChild.textContent = `${num(n)} of ${num(l.length)}`; }); } catch { b.disabled = false; b.lastChild.textContent = 'Try again'; return says(one1 ? 'It did not arrive. Try again.' : 'Some photos did not arrive. Try again, or download them as one file.'); } } if (d.contains(b)) give(); };
}
/* Tagging, or changing a link, is over: the picks from before it are back. */
const over = () => { NEWTAG = ''; EDIT = null; PICK = new Set(KEPT.filter(id => L.byId.has(id))); KEPT = []; NOTES = PICK.size ? 1 : 0; draw(true); };
const DO = {
  sells: () => { SELLS = null; draw(true); getSells(); },
  allready: () => { const s = L.shoots.find(x => x.key === parts().path[1]), l = s ? s.files.filter(f => fresh1(f) && f.pick !== 'No') : []; if (!l.length) return; SHOW = 'ready'; setTag(l, 'state', READY); },
  more3: at => { const l = picks(), opt = (k, ic, t, s = '') => `<button class="opt" type="button" data-k="${k}">${icon[ic]}<span>${t}${s ? `<small>${s}</small>` : ''}</span></button>`, end = () => { NOTES = 0; WHO = ''; PICK.clear(); draw(true); };
    pop(at, `<h2>${howMany(l)}</h2>${opt('get', 'down', 'Download')}${opt('card', 'card', 'Add to a card', 'For the designer or the editor')}<div class="sepr"></div>${l.some(f => f.state !== 'ready' || unseen(f)) ? opt('ready', 'ok', 'Mark ready') : ''}${opt('best', 'star', 'Mark as the best ones')}${opt('no', 'ban', 'Turn down', 'They stay off photo links')}${L.owner && l.every(f => f.up) ? `<div class="sepr"></div>${opt('out', 'box', 'Take out of the library', 'They wait in Settings, under Taken out')}` : ''}`, p => { p.querySelector('[data-k=get]').classList.add('only1'); p.onclick = e => {
      const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; e.stopPropagation(); closePop(true); if (k === 'get') return get(l); if (k === 'card') return toCard(l, end);
      if (k === 'out') { takeOut(l); return end(); } end(); if (k === 'ready') return setTag(l, 'state', READY); save(l, [['pick', k === 'best' ? 'Best' : 'No']], k === 'best' ? `${howMany(l)} marked best` : `${howMany(l)} turned down`);
    }; }); },
  best: () => pick3('Best'), nope: () => pick3('No'),
  inads: at => { const f = L.byId.get(parts().q.get('f')); pop(at, `<h2>Can this run in ads?</h2>${[['OK for ads', 'good', 'We may use it in ads'], ['Ask first', 'ask', 'Check with the photographer'], ['Not for ads', 'ban', 'It also stays off photo links']].map(([v, ic, s]) => `<button class="opt" type="button" data-val="${v}">${icon[ic]}<span>${v}<small>${s}</small></span>${f.ads === v ? icon.ok : ''}</button>`).join('')}${f.ads ? `<div class="sepr"></div><button class="opt" type="button" data-val="">${icon.x}<span>Not decided</span></button>` : ''}`, p => { p.onclick = e => { const o = e.target.closest('[data-val]'); if (!o) return; closePop(true); if (o.dataset.val !== f.ads) save([f], [['ads', o.dataset.val]], o.dataset.val ? `Marked ${o.dataset.val.toLowerCase()}` : 'Ads mark taken off'); }; }); },
  more1: at => { const f = L.byId.get(parts().q.get('f')); pop(at, `<h2>More</h2><button class="opt" type="button" data-k="copy">${icon.link}<span>Copy the link for the team</span></button>${L.look || f.t === 'document' ? '' : `<button class="opt" type="button" data-k="card">${icon.card}<span>Add to a card<small>For the designer or the editor</small></span></button>`}${f.up && L.owner ? `<button class="opt" type="button" data-k="out">${icon.fout}<span>Take it out of the library<small>It waits in Settings, under Taken out</small></span></button>` : ''}`, p => { p.onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; closePop(true); if (k === 'copy') DO.copyfile(); if (k === 'card') toCard([f]); if (k === 'out') { shut(); takeOut([f]); } }; }); },
  isready: () => mark2(READY, 'ready'), israw: () => mark2(CAMRAW, 'original'),
  later: () => { LATER.add($('[data-pile]').dataset.all.split(',')[0]); OUT.clear(); draw(true); toQ(); },
  allops: () => { const o = $('.q .ops'); o.classList.add('all'); o.children[8]?.focus({ preventScroll: true }); },
  again: () => { LATER.clear(); draw(true); toQ(); },
  slim: () => { const on = document.body.classList.toggle('slim'); keep.set('slim', on ? '1' : ''); chrome(); $('.slimmer').focus({ preventScroll: true }); $$('.row').forEach(even); },
  moreads: () => { MOREADS = 1; draw(true); }, nosales: () => { ZERO = ZERO ? 0 : 1; draw(true); }, nospend: () => { IDLE = IDLE ? 0 : 1; draw(true); },
  add: () => addFiles(parts().path[0] === 'shoot' ? parts().path[1] : ''), newshoot: () => askFiles(), shut, nosheet: closeSheet, noq: () => { $('#top input').value = ''; find(''); $('#top input').focus(); },
  none: () => {
    if (EDIT) { const was = [...PICK], ed = EDIT; over(); return toast(`The link for ${ed.who} stays as it was`, ['Keep changing', () => { KEPT = [...PICK]; EDIT = ed; PICK = new Set(was); NOTES = 1; draw(true); }]); }
    if (NEWTAG) return over();
    const was = [...PICK], who = WHO, done = LOOK && CAME && same1(CAME.l); CAME = null; WHO = ''; NOTES = 0; PICK.clear(); draw(true); if (was.length && !done) toast(`${pl(was.length, 'pick')} cleared`, ['Put back', () => { was.forEach(id => PICK.add(id)); WHO = who; NOTES = 1; draw(true); }]);
  }, all: () => { SURE.forEach(f => PICK.add(f.id)); draw(true); }, nofilter: () => { Object.keys(FILTER).forEach(dropUrl); draw(true); },
  pick: () => { NOTES = 1; draw(true); $('.row .op[tabindex="0"]')?.focus({ preventScroll: true }); }, nopop: () => closePop(true),
  addmore: () => { closeSheet(); SEEK = innerWidth > 900 ? 1 : 0; if ($('.row .f')) draw(true); else go('#/all'); },
  pickone: x => { const id = parts().q.get('f'), on = !PICK.has(id); mark1(id, on); bar(); x.setAttribute('aria-pressed', on); x.lastChild.textContent = on ? 'Picked' : 'Pick'; },
  tagnew: () => { const l = picks(), v = NEWTAG; over(); put(l, 'tag', v, (ops, said) => save(l, ops, said)); },
  maketag: () => {
    const d = sheet(`${sheetHead('Make a tag')}<form><label>What should it say?<input class="inp" name="tag" required maxlength="40" placeholder="Father's Day" autocomplete="off"></label><p class="mut">Next you pick the photos that get it. You can search while you pick.</p><div class="foot"><button class="btn pri">Pick the photos</button></div></form>`, true);
    d.querySelector('form').onsubmit = e => { e.preventDefault(); const v = e.target.tag.value.replace(/\s+/g, ' ').trim(); if (!v) return; const used = counts(live(), 'tag').find(x => x[0].toLowerCase() === v.toLowerCase()); if (EDIT) over(); NEWTAG = used ? used[0] : cap(v); NOTES = 1; KEPT = [...PICK]; PICK.clear(); closeSheet(); pickAt(); if (KEPT.length) toast(`Your ${pl(KEPT.length, 'earlier pick')} ${it(KEPT.length, 'comes', 'come')} back after this`); };
  },
  copyfile: () => copy(location.href, LOOK ? '' : `Link copied. It needs a ${APP_NAME} sign-in.`),
  sendone: () => DO.send(null, [L.byId.get(parts().q.get('f'))]),
  pile: () => {
    const l = $('[data-pile]').dataset.all.split(',').map(i => L.byId.get(i)), d = sheet(`${sheetHead('Leave out the ones that differ')}<p class="mut">Your answer files the ones with a check. The rest stay in ${TODO}.</p><button class="lnk" type="button" data-every></button><div class="picks">${l.map(f => `<button type="button" data-p="${f.id}" aria-pressed="${!OUT.has(f.id)}" aria-label="${esc(caption(f))}"><img src="${esc(pic(f))}" alt="" loading="lazy"><i>${icon.ok}</i></button>`).join('')}</div><div class="foot"><button class="btn pri" type="button" data-go></button></div>`), say = () => { const n = l.length - l.filter(f => OUT.has(f.id)).length, b = d.querySelector('[data-go]'); b.disabled = !n; b.textContent = n ? `Answer for ${pl(n, kindWord(l))}` : 'Keep at least one'; d.querySelector('[data-every]').textContent = n === l.length ? 'Untick all' : 'Tick all'; };
    ONSHUT = () => { if (l.every(f => OUT.has(f.id))) for (const f of l) OUT.delete(f.id); const typed = $('[data-narrow]')?.value, every = $('.q .ops.all'); draw(true); if (every) $('.q .ops')?.classList.add('all'); const box = $('[data-narrow]'); if (typed && box) { box.value = typed; box.dispatchEvent(new Event('input', { bubbles: true })); } lost(); };   // none left is no answer at all, so they are all back. What was typed stays typed
    say(); d.querySelector('.sheet').addEventListener('click', e => { const p = e.target.closest('[data-p]'); if (p) { const on = p.getAttribute('aria-pressed') !== 'true'; p.setAttribute('aria-pressed', on); on ? OUT.delete(p.dataset.p) : OUT.add(p.dataset.p); say(); } if (e.target.closest('[data-every]')) { const all = l.some(f => OUT.has(f.id)); for (const f of l) all ? OUT.delete(f.id) : OUT.add(f.id); d.querySelectorAll('[data-p]').forEach(x => x.setAttribute('aria-pressed', all)); say(); } if (e.target.closest('[data-go]')) { SEEN.add(l[0].id); closeSheet(); } });
  },
  tagmany: at => { const l = picks(), end = (ops, said) => { NOTES = 0; WHO = ''; PICK.clear(); save(l, ops, said); draw(true); }, ask = k => choose(at, k, '', v => put(l, k, v, end), [], l); if (OPT.tag) return ask(OPT.tag);
    pop(at, `<h2>Tag ${howMany(l)}</h2>${[KIND.tag, ...KINDS.filter(k => !k.own), KIND.state].map(k => `<button class="opt" type="button" data-kind="${k.id}"><span>${k.label}</span>${icon.r}</button>`).join('')}`, p => { p.onclick = e => { const k = e.target.closest('[data-kind]'); if (k) { e.stopPropagation(); closePop(); ask(k.dataset.kind); } }; }); },
  getmany: () => get(picks()),
  getall: () => {
    const l = shown(), b = weigh(l); if (innerWidth > 900 || b < 5e8) return get(l);
    const d = sheet(`${sheetHead(`${size(b)} is a lot for a phone`)}<p class="mut">All ${howMany(l)}, full size, as one file. It is best on a computer.</p><div class="foot"><button class="btn pri" type="button" data-few>Pick some</button><button class="btn" type="button" data-go>Download it here</button></div>`, true);
    d.querySelector('[data-few]').onclick = () => { closeSheet(); NOTES = 1; draw(true); }; d.querySelector('[data-go]').onclick = () => { closeSheet(); setTimeout(() => get(l), 80); };
  },
  picked: () => {
    if (EDIT) return DO.send();   // a change to a link has one panel: its photos, its name and Save
    const l = picks(), d = sheet(`${sheetHead('')}<p class="mut" data-says></p><div class="picks mine${l.length < 7 ? ' wide2' : ''}">${tiny(l, true)}</div><div class="foot">${L.owner ? `<button class="btn pri" type="button" data-do="send">${icon.give}Send</button>` : ''}<button class="btn" type="button" data-do="getmany">${icon.down}Download</button></div>`, true);
    const say = () => { const now = picks(), n = now.length; d.querySelector('h2').textContent = n ? `${howMany(now)} picked` : 'Nothing picked'; d.querySelector('[data-says]').textContent = n ? `${size(weigh(now))} in all. Press a photo to take it out.` : 'Press a photo to put it back.'; d.querySelectorAll('.foot .btn').forEach(b => { b.disabled = !n; }); };
    say(); d.querySelector('.picks').onclick = e => { const t = e.target.closest('[data-thru]'); if (!t) return inOut(e, (id, on) => { mark1(id, on); bar(); say(); }); closeSheet(); THRU = l; openFile(t.dataset.thru); };
  },
  /* solo = these files and no others, whatever is picked. With EDIT it changes that link instead of making one. */
  send: (x, solo) => {
    const ed = solo ? null : EDIT, l = solo || picks(), all = new Set(l.map(f => f.id)), look = { kind: 'set', ids: all, raw: true }, can = l.filter(f => inLook(f, look)), out = l.filter(f => !can.includes(f)), on = new Set(can.map(f => f.id));
    if (!can.length) { const g = byWhy(out, look); return toast(g.length ? `${it(l.length, 'That one', 'Those')} cannot go on a link. ${stays(g[0][1], g[0][0])}` : 'Pick some photos first.', null, true); }
    const lead = out.length && l.length > 1 ? `${ed ? 'Keeping' : 'Sending'} ${num(can.length)} of your ${num(l.length)} picks.` : '', cutAt = can.length > 8;
    const d = sheet(`${sheetHead('')}<p class="mut">${ed ? 'The link stays the same, so there is nothing to send again.' : 'You get a link to text or email. No sign-in.'}</p><form>${heldBox(out, look, lead)}<label>Who is it for?<input class="inp" name="who" required maxlength="60" placeholder="A name or a company" autocomplete="off" value="${esc(ed ? ed.who : solo ? '' : WHO)}"><small>They do not see this name.</small></label>${warnBox}<p class="mut tip" data-tip></p><div class="picks few${cutAt ? ' cut' : ''}" data-list>${tiny(can)}${cutAt ? `<button class="plus num" type="button" data-rest aria-label="See all ${num(can.length)}">See all<br>${num(can.length)}</button>` : ''}</div><div class="foot${ed ? ' both' : ''}"><p class="mut" role="status" data-n></p>${ed ? '<button class="btn" type="button" data-do="addmore">Add more photos</button>' : ''}<button class="btn pri" data-save>${ed ? 'Save' : 'Make the link'}</button></div></form>`, true), form = d.querySelector('form'), b = form.querySelector('[data-save]'), s = d.querySelector('.sheet');
    if (!solo && !ed) form.who.oninput = () => { WHO = form.who.value; PICKS.set(); };   // typed once, kept until the link is made
    let took = [];   // a photographer's photos taken out with one press, so one press puts them back
    const now = () => can.filter(f => on.has(f.id)), raws = l1 => l1.filter(f => !inLook(f, { kind: 'set', ids: all }));
    const turn = (id, yes) => { yes ? on.add(id) : on.delete(id); if (!solo) { mark1(id, yes); bar(); } form.querySelectorAll(`[data-p="${CSS.escape(id)}"]`).forEach(t => t.setAttribute('aria-pressed', yes)); };
    const moved = () => { const y = now(); return !!ed && (y.length !== ed.was.length || y.some(f => !ed.was.includes(f.id)) || form.who.value.trim() !== ed.who); };   // is there anything to save?
    const say = () => { const y = now(), n = y.length, r = raws(y).length, over = n > MOST ? `One link holds ${MOST} files. Take ${num(n - MOST)} out.` : n && !fits(y) ? `That is ${size(weigh(y))}. One link holds 4 GB. Take a few out.` : '', by = theirs(y).filter(f => !ed?.was.includes(f.id)), back = took.length && took.every(f => !on.has(f.id)), t = form.querySelector('[data-theirs]');
      d.querySelector('h2').textContent = ed ? 'Change the photos' : n ? `Send ${howMany(y)}` : 'Send photos'; form.querySelector('[data-n]').textContent = over || (n ? `${ed ? `${howMany(y)}, ` : ''}${size(weigh(y))} in all.${r ? ` ${r === n ? it(n, 'It is', 'They are all') : `${num(r)} ${it(r, 'is', 'are')}`} raw, not edited.` : ''}` : 'No photos yet.'); form.querySelector('[data-tip]').textContent = n ? 'Press a photo to take it out.' : 'Press a photo to put it back.'; b.disabled = !n || !!over;
      if (ed) { const m = moved(); b.classList.toggle('pri', m); form.querySelector('[data-do=addmore]').classList.toggle('pri', !m); }
      form.querySelector('[data-warn]').hidden = !by.length && !back; warnOf(form.querySelector('[data-warn]'), by.length ? by : back ? took : [], by.length ? by.length < n : back, 1); form.querySelector('[data-care]').textContent = by.length ? careful(y, by) : back ? `${howMany(took)} ${whose(took)} ${it(took.length, 'stays', 'stay')} out.` : '';
      t.hidden = by.length ? by.length === n : !back; t.textContent = by.length ? it(by.length, 'Leave that one out', `Leave those ${num(by.length)} out`) : it(took.length, 'Put it back', 'Put them back');
      t.onclick = () => { if (by.length) { took = by; by.forEach(f => turn(f.id, false)); } else { took.forEach(f => turn(f.id, true)); took = []; } say(); t.hidden ? form.who.focus({ preventScroll: true }) : t.focus({ preventScroll: true }); }; };
    if (ed) form.who.oninput = say;
    say(); ed ? d.querySelector('header .ib').focus({ preventScroll: true }) : form.who.focus({ preventScroll: true });
    /* a photo can move between the yellow box and the list, so the keyboard goes along with it */
    form.onclick = e => { const r = e.target.closest('[data-rest]'); if (!r) return inOut(e, (id, yes) => { turn(id, yes); say(); if (!document.activeElement?.getClientRects().length || document.activeElement === document.body) [...form.querySelectorAll(`[data-p="${CSS.escape(id)}"],[data-rest]`)].find(x => x.getClientRects().length)?.focus({ preventScroll: true }); }); const p = r.parentNode, next = [...p.children].find(x => !x.classList.contains('twin') && !x.getClientRects().length); p.classList.remove('cut'); next?.focus({ preventScroll: true }); r.remove(); };
    form.onsubmit = async e => { e.preventDefault(); if (ed && !moved()) { closeSheet(); if (EDIT?.id === ed.id) over(); return toast(`Nothing was changed. ${ed.who} still has the same photos.`); } wait(b, 1); const y = now(), body = { who: form.who.value, kind: 'set', ids: y.map(f => f.id), raw: raws(y).length > 0 }; try { const r = await api(`/api/library/looks${ed ? '/change' : ''}`, ed ? { id: ed.id, ...body } : body); const was = new Set(ed?.was); if (ed) { if (EDIT?.id === ed.id) over(); } else if (!solo) { WHO = ''; NOTES = 0; PICK.clear(); } madeLook(s, r, { out, ed, more1: y.filter(f => !was.has(f.id)).map(f => f.id), less: [...was].filter(id => !y.some(f => f.id === id)).length }); } catch (er) { wait(b, 0); toast(er.message, null, true); } };
  },
  sort: at => pop(at, `<h2>Sort by</h2>${(OPT.by ? [BEST, ...SORTS] : SORTS).map(([k, n]) => `<button class="opt" type="button" data-k="${k}"><span>${n}</span>${k === (OPT.by || SORT) ? icon.ok : ''}</button>`).join('')}`, p => { p.onclick = e => { const k = e.target.closest('[data-k]'); if (k) { if (OPT.by) BY = [(parts().q.get('q') || ''), k.dataset.k]; else { SORT = k.dataset.k; keep.set('sort', SORT); } e.stopPropagation(); closePop(true); draw(true); const t = $('.tools'); if (t) $('#main').scrollTop = Math.min($('#main').scrollTop, t.offsetTop - 12); } }; }),
  filter: () => {
    const d = sheet('', true), box = d.querySelector('.sheet'), more = new Set();
    const paint = () => { const top = box.scrollTop, n = SURE.length;
      box.innerHTML = `${sheetHead('Filter by tag')}<p class="mut">Pick as many as you like.</p>${sifts().map(k => { const all = tally((k.id === 'inads' ? EVERY : BASE).filter(f => pass(f, k.id)), k), on = FILTER[k.id] || [], c = [...on.filter(v => !all.some(x => x[0] === v)).map(v => [v, 0]), ...all], shut1 = k.id === 'part' ? 0 : 8, few = (c.length > 9 || !shut1) && !more.has(k.id) ? c.filter((x, i) => i < shut1 || on.includes(x[0])) : c; if (!c.length) return '';
        return `<section class="sv"><h3>${k.label}</h3><div>${few.map(([v, m]) => `<button class="v" type="button" data-k="${k.id}" data-v="${esc(v)}" aria-pressed="${on.includes(v)}">${k.id === 'color' ? dot(v) : ''}${esc(k.id === 'pick' ? { Best: 'Best ones', No: 'Turned down' }[v] : v)}<em class="num">${num(m)}</em></button>`).join('')}${few.length < c.length ? `<button class="lnk" type="button" data-more1="${k.id}">${few.length ? `${num(c.length - few.length)} more` : `Show ${pl(c.length, 'folder')}`}</button>` : ''}</div></section>`; }).join('') || '<p class="mut">These files have nothing that tells them apart yet.</p>'}<div class="foot"><button class="btn pri" type="button" data-do="nosheet">Show ${pl(n, 'file')}</button><button class="btn" type="button" data-clear${Object.keys(FILTER).length ? '' : ' disabled'}>Clear</button></div>`; box.scrollTop = top; };
    paint(); box.querySelector('button').focus();
    box.onclick = e => { const v = e.target.closest('[data-k]'), m = e.target.closest('[data-more1]'); let back;
      if (v) { const k = v.dataset.k, now = FILTER[k] || [], l = now.includes(v.dataset.v) ? now.filter(x => x !== v.dataset.v) : [...now, v.dataset.v]; l.length ? FILTER[k] = l : dropUrl(k); back = `[data-k="${k}"][data-v="${CSS.escape(v.dataset.v)}"]`; } else if (m) { more.add(m.dataset.more1); return paint(); } else if (e.target.closest('[data-clear]')) { Object.keys(FILTER).forEach(dropUrl); back = '[data-do=nosheet]'; } else return;
      draw(true); paint(); (back && box.querySelector(back))?.focus({ preventScroll: true }); };
  },
  invite: () => {
    const rest = TEAM.all.filter(m => !TEAM.in.includes(m.email) && m.email !== TEAM.you && (!m.brands.length || m.brands.includes(ACT)));
    const d = sheet(`${sheetHead('Add a person')}<form><label>Their email<input class="inp" type="email" name="email" required maxlength="200" autocomplete="off" placeholder="The one they use for Google"></label><fieldset><legend>They can</legend><label class="rd"><input type="radio" name="role" value="admin"><span><b>Change tags and add files</b></span></label><label class="rd"><input type="radio" name="role" value="viewer" checked><span><b>Look and download only</b></span></label></fieldset><p class="warn" data-note></p><div class="foot"><button class="btn pri">Add them</button></div></form>${rest.length ? `<h3>Or someone who already has a ${APP_NAME} sign-in</h3><div class="list">${rest.map(m => `<div class="li"><span><b>${esc(m.email)}</b><small>Not added yet. ${mayDo(m).replace('Can', 'Could')}</small></span><button class="btn sm" type="button" data-in="${esc(m.email)}">Add</button></div>`).join('')}</div>` : ''}`, true);
    const form = d.querySelector('form'), note = d.querySelector('[data-note]'), roles = d.querySelector('fieldset');
    const known = e => TEAM.all.find(m => m.email === e) || (e.endsWith('@' + TEAM.domain) ? { role: 'admin', mate: true } : null);
    const tell = () => { const e = form.email.value.trim().toLowerCase(), k = known(e); roles.hidden = !!k; note.textContent = k ? `They already have a ${APP_NAME} sign-in. This opens the library for them too.` : `Heads up: they will also ${form.role.value === 'admin' ? 'see and change' : 'see'} ${BRAND}'s sales and ads in ${APP_NAME}. If they only need photos, make a photo link.`; }; tell(); form.oninput = tell;
    const put1 = async (e, b) => { b.disabled = true; try { const k = known(e); if (!k) await api('/api/team', { email: e, role: form.role.value, brands: [ACT] }, 'PUT'); else if (k.brands?.length && !k.brands.includes(ACT)) await api('/api/team', { email: e, role: k.role, brands: [...k.brands, ACT] }, 'PUT'); await api('/api/library/people', { email: e, on: true }); const s = d.querySelector('.sheet'), u = new URL('./', location.href.split('#')[0].split('?')[0]).href; if (s) s.innerHTML = `${sheetHead('They are in')}<p class="mut">Send ${esc(e)} this link. They sign in with Google. Nothing is emailed for you.</p><div class="copy"><input class="inp" readonly value="${esc(u)}" aria-label="The link"></div><div class="foot"><button class="btn pri" type="button" data-copy="${esc(u)}">${icon.copy}Copy the link</button></div>`; getTeam(); } catch (x) { b.disabled = false; toast(x.message, null, true); } };
    form.onsubmit = e => { e.preventDefault(); put1(form.email.value.trim().toLowerCase(), form.querySelector('.pri')); };
    d.querySelector('.sheet').addEventListener('click', e => { const b = e.target.closest('[data-in]'); if (b) put1(b.dataset.in, b); });
  },
  makelook: x => {
    const at = x?.dataset.kind || 'set', v0 = x?.dataset.v;
    const rd = (v, n) => `<label class="rd"><input type="radio" name="kind" value="${v}"${v === at ? ' checked' : ''}><span><b>${n}</b></span></label>`;
    const d = sheet(`${sheetHead('Send photos')}<form><label>Who is it for?<input class="inp" name="who" required maxlength="60" placeholder="A name or a company" autocomplete="off"><small>They do not see this name.</small></label>
      <fieldset><legend>What do they see?</legend>${rd('set', 'Photos I pick')}${rd('product', 'One product')}${rd('shoot', 'One shoot')}${rd('all', 'The whole library')}</fieldset>
      <label data-for="product" hidden>Which product?<select class="inp" name="product">${L.groups.map(g => `<optgroup label="${esc(g.name)}">${g.products.map(p => `<option${p === v0 ? ' selected' : ''}>${esc(p)}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <label data-for="shoot" hidden>Which shoot?<select class="inp" name="shoot">${L.shoots.map(s => `<option value="${esc(s.key)}"${s.key === v0 ? ' selected' : ''}>${esc(shootLabel(s.key))}</option>`).join('')}</select></label>
      ${warnBox}
      <label class="rd" data-raw hidden><input type="checkbox" name="raw"><span><b>Raw files too</b><small></small></span></label>
      <div data-held1></div><div class="foot"><p class="mut" role="status" data-n></p><button class="btn pri">Make the link</button></div></form>`, true), form = d.querySelector('form'), b = form.querySelector('.pri'), s = d.querySelector('.sheet'), $f = q => form.querySelector(q); let drop = null, out = [];   // drop = the files left when a photographer's are taken out
    const says = () => { const kind = form.kind.value; return { kind, value: form[kind]?.value || '', raw: form.raw.checked }; };
    const tell = () => {
      const s = says(), own = s.kind === 'set'; b.textContent = own ? 'Pick the photos' : 'Make the link'; form.querySelectorAll('[data-for]').forEach(x => { x.hidden = x.dataset.for !== s.kind; });
      if (own) { for (const q of ['[data-raw]', '[data-warn]']) $f(q).hidden = true; $f('[data-held1]').innerHTML = ''; b.disabled = false; $f('[data-n]').textContent = 'Next you pick the photos, on any page. Then press Send.'; return; }
      const there = L.files.filter(f => f.state !== 'archive' && (s.kind === 'product' ? f.tags.product.includes(s.value) : s.kind === 'shoot' ? f.shoot === s.value : true)), every = there.filter(f => inLook(f, s)), by = theirs(every), rest = every.filter(f => !by.includes(f)), in1 = drop || every, n = in1.length, raw = there.filter(f => inLook(f, { ...s, raw: true }) && !inLook(f, { ...s, raw: false })).length, t = $f('[data-theirs]');
      out = there.filter(f => { const w = whyOut(f, s); return w && w !== 'raw' && (s.kind !== 'all' || w === 'new'); });
      $f('[data-raw]').hidden = !raw; $f('[data-raw] small').textContent = `${num(raw)} here, straight from the camera and not edited.`; b.disabled = !n;
      $f('[data-n]').textContent = n ? `They will see ${howMany(in1)}, ${size(weigh(in1))}.${s.kind === 'all' ? ' Creator clips stay out.' : ''} ${drop ? 'New photos do not join this link by themselves.' : 'New ones show up there too.'}` : s.raw ? 'There are no files there.' : 'Nothing there is ready to use yet.';
      const h = heldBox(out, s), box = $f('[data-held1]'); if (box.dataset.h !== h) { box.innerHTML = h; box.dataset.h = h; }
      $f('[data-warn]').hidden = !by.length; warnOf($f('[data-warn]'), by, by.length); $f('[data-care]').textContent = drop ? `${num(by.length)} ${whose(by)} ${it(by.length, 'stays', 'stay')} out.` : careful(every); t.hidden = !by.length || !fits(rest); t.textContent = drop ? it(by.length, 'Put it back', 'Put them back') : it(by.length, 'Leave that one out', `Leave those ${num(by.length)} out`); t.onclick = () => { drop = drop ? null : rest; tell(); };
    };
    tell(); form.onchange = e => { if (e.target.name !== 'who') drop = null; tell(); };
    form.onsubmit = async e => { e.preventDefault(); if (says().kind === 'set') { WHO = form.who.value.trim(); closeSheet(); if (PICK.size) return DO.send(); NOTES = 1; return pickAt(); } wait(b, 1); try { madeLook(s, await api('/api/library/looks', { who: form.who.value, ...(drop ? { kind: 'set', ids: drop.map(f => f.id), raw: says().raw } : says()) }), { out: drop ? [] : out }); } catch (x) { wait(b, 0); toast(x.message, null, true); } };
  },
  shutsheet: () => { closeSheet(); },
  putback: () => { BACK.forEach(id => PICK.add(id)); noBack(); NOTES = 1; draw(true); }, noback: () => { noBack(); draw(true); }, heard: () => { SAY = ''; draw(true); },
  tour: () => tour(),
  notour: () => { toured(); draw(true); },
  sync: async at => { at.disabled = true; at.textContent = 'Checking. About a minute.'; try { const r = await api('/api/library/sync', {}); await load(); toast(r.note || `Checked ${pl(r.folders, 'folder')} in Air. ${pl(r.files, 'file')} in all.`, null, !!r.note); } catch (e) { toast(e.message, null, true); draw(true); } },
};
document.addEventListener('click', e => {
  const t = e.target, hit = s => t.closest(s); let x;
  if (!$('#pop').hidden && !hit('#pop')) { const again = POPAT && POPAT.contains(t); closePop(); if (again) return; if (innerWidth <= 900) return e.preventDefault(); }
  if (t.classList.contains('back')) return closeSheet();
  if ((x = hit('[data-do]'))) return x.dataset.do === 'all' && e.detail > 1 ? 0 : DO[x.dataset.do]?.(x);   // Pick all stands where Pick was: a double press is not "all of them"
  if ((x = hit('[data-copy]'))) return copy(x.dataset.copy);
  if ((x = hit('[data-held]'))) { const p = x.closest('p').nextElementSibling; p.hidden = !p.hidden; x.setAttribute('aria-expanded', !p.hidden); x.textContent = p.hidden ? x.dataset.held : 'Hide'; if (!p.hidden) p.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); return once(x.closest('form')); }
  if ((x = hit('[data-rest1]'))) { const p = x.parentNode; p.classList.remove('cut', 'cut4'); return x.remove(); }
  if ((x = hit('[data-more2]'))) return more2(x);
  /* the phone's own share sheet: the person picks who gets it and sends it themselves */
  if ((x = hit('[data-send]'))) return void navigator.share({ url: x.dataset.send }).catch(() => {});
  if ((x = hit('[data-get]'))) { const f = L.byId.get(parts().q.get('f')); if (e.metaKey || e.ctrlKey || !f) return; e.preventDefault(); return get([f]); }
  if ((x = hit('[data-big]'))) return openFile(x.dataset.big);
  if ((x = hit('[data-ck]'))) return pick(x.dataset.ck, e.shiftKey);
  if ((x = hit('[data-look]'))) { x.disabled = true; return turnLook(x.dataset.look, !!x.dataset.on); }
  if ((x = hit('[data-ad]'))) return openAd(+x.dataset.ad);
  if ((x = hit('[data-sell]'))) { const s = sellers(L); THRU = [...s.won, ...s.rest]; return openFile(x.dataset.sell); }
  if ((x = hit('[data-open]'))) { const id = x.dataset.open; if ((picking() || e.metaKey || e.ctrlKey) && x.classList.contains('op')) return pick(id, e.shiftKey); if (hit('[data-pile]')) LIST = $('[data-pile]')?.dataset.pile.split(',').map(i => L.byId.get(i)) || LIST; closeSheet(); return openFile(id); }
  if ((x = hit('[data-sift]'))) { const k = x.dataset.sift, v = x.dataset.v.split('|'); if (same2(FILTER[k], v)) dropUrl(k); else { for (const y of $$('[data-sift]')) if (same2(FILTER[y.dataset.sift], y.dataset.v.split('|'))) dropUrl(y.dataset.sift); FILTER[k] = v; } return draw(true); }
  if ((x = hit('[data-show]'))) { if (x.dataset.show === 'new' && SHOW !== 'new') WAS = SHOW; SHOW = x.dataset.show; CHOSE = keyOf(); return draw(true); }
  if ((x = hit('[data-off]'))) { const left = (FILTER[x.dataset.off] || []).filter(v => v !== x.dataset.v); if (left.length) { FILTER[x.dataset.off] = left; return draw(true); } if (parts().path[0] === 'shoot') { dropUrl(x.dataset.off); return draw(true); } delete FILTER[x.dataset.off]; const { q } = parts(); if (q.has(x.dataset.off)) { q.delete(x.dataset.off); history.replaceState(null, '', location.hash.split('?')[0] + (q.size ? '?' + q : '')); const kept = FILTER; draw(true); FILTER = kept; } return draw(true); }
  if ((x = hit('[data-person]'))) { const e = x.dataset.person, m = TEAM.all.find(z => z.email === e), only = !!m?.guest && m.brands.length === 1 && m.brands[0] === ACT, d = sheet(`${sheetHead('Take them out?')}<p class="mut">${esc(e)} will not be able to open the library.${only ? '' : ` They keep their ${APP_NAME} sign-in.`}</p>${only ? `<label class="rd"><input type="checkbox" name="all" checked><span><b>End their ${APP_NAME} sign-in too</b></span></label>` : ''}<div class="foot"><button class="btn pri" type="button" data-go>Remove</button><button class="btn" type="button" data-do="nosheet">Keep</button></div>`, true); d.querySelector('[data-go]').onclick = async () => { const all = d.querySelector('[name=all]')?.checked; closeSheet(); try { const out = await api('/api/library/people', { email: e, on: false }); if (all) await api('/api/team', { email: e, remove: true }, 'PUT'); toast(`${e} is out of the library${out.links ? `. ${out.links === 1 ? 'One upload link they made still works' : `${num(out.links)} upload links they made still work`}` : ''}`, out.links ? ['Close', () => api('/api/library/people', { email: e, on: false, closeLinks: true }).then(async r => { await load(); toast(`${pl(r.closed, 'link')} closed`); }).catch(x => toast(x.message, null, true))] : null); getTeam(); } catch (er) { toast(er.message, null, true); } }; return; }
  if ((x = hit('[data-in1]'))) return inOne(x);
  if ((x = hit('[data-plan]'))) return askFiles(L.links.find(l => l.id === x.dataset.plan));
  if ((x = hit('[data-newp]'))) { const l = $('[data-pile]').dataset.pile.split(',').map(i => L.byId.get(i)); return newProduct(x.dataset.newp, v => answer(l, v)); }
  if ((x = hit('[data-back1]'))) { x.disabled = true; return putBack(x.dataset.back1 ? [x.dataset.back1] : OUTS.map(f => f.id)); }
  if ((x = hit('[data-undo]'))) { x.disabled = true; return undo(x.dataset.undo); }
  if ((x = hit('[data-step]'))) return step(+x.dataset.step);
  if ((x = hit('[data-tag]'))) {
    const f = L.byId.get(parts().q.get('f')), k = x.dataset.tag, was = x.dataset.v; if (!f) return;
    const has = f.tags[k].filter(v => v !== NONE), read = was && !f.by[k] && ['place', 'people', 'shot'].includes(k);
    if (!was) return choose(x, k, '', v => save([f], plus(f, k, v), told([f], v)), has);
    if (KIND[k].own || has.length > 1) return one(x, f, k, was);
    return choose(x, k, was, v => save([f], v ? swap(f, k, was, v) : minus(f, k, was), v ? told([f], v) : `${was} taken off`, () => read && fixAlike(f, k, was, v)));
  }
  if ((x = hit('[data-file]'))) { const l = $('[data-pile]').dataset.pile.split(',').map(i => L.byId.get(i)); return answer(l, x.dataset.file); }
  if ((x = hit('.skip'))) { e.preventDefault(); $('#main').focus(); }
});
document.addEventListener('input', e => { if (e.target.matches('[data-narrow]')) { const t = e.target.value.trim().toLowerCase(); $('.q .ops')?.classList.toggle('typed', !!t); const o = $$('.q .ops .opt[data-file]'), add = $('.q [data-newp]'), v = e.target.value.replace(/\s+/g, ' ').trim(); o.forEach(x => { x.hidden = !!t && !x.dataset.file.toLowerCase().includes(t); }); add.hidden = !t || o.some(x => x.dataset.file.toLowerCase() === t); add.dataset.newp = v; add.querySelector('span').textContent = `Add "${v}" as a new product`; } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (closePop(true) || closeSheet()) return; if (!$('#view').hidden) return Zoom.on() ? Zoom.out() : shut(); if (e.target.matches('input')) { e.preventDefault(); return e.target.blur(); } if (NOTES && !PICK.size) DO.none(); return; }   // it never throws picks away
  if (!$('#pop').hidden && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { const o = [...$('#pop').querySelectorAll('.opt:not([hidden])')], i = o.indexOf(document.activeElement); e.preventDefault(); return o[(i + (e.key === 'ArrowDown' ? 1 : -1) + o.length) % o.length]?.focus(); }
  if ((e.metaKey || e.ctrlKey) && e.key === 'a' && picking() && !e.target.matches('input') && $('#view').hidden && !$('#dlg').innerHTML) { e.preventDefault(); return DO.all(); }
  if (e.key === 'Tab' && $('#dlg').innerHTML) { const l = [...$('#dlg').querySelectorAll('a[href],button:not(:disabled),input,select')].filter(x => x.getClientRects().length), a = document.activeElement, to = e.shiftKey ? l[0] : l[l.length - 1]; if (a === to || !$('#dlg').contains(a)) { e.preventDefault(); (e.shiftKey ? l[l.length - 1] : l[0])?.focus(); } return; }   // round and round inside the panel
  if (e.target.matches('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
  const c = e.target.matches('.row .op') && e.target.closest('.f');
  if (c && /^(Arrow(Left|Right|Up|Down)|Home|End)$/.test(e.key)) { e.preventDefault(); return step2(c, e.key); }
  if (c && e.key === ' ') { e.preventDefault(); return !LOOK || shown().length > 1 ? pick(c.dataset.id, e.shiftKey) : undefined; }
  if (c && e.key === 'Enter' && picking()) { e.preventDefault(); return openFile(c.dataset.id); }
  if (!$('#view').hidden && !$('#dlg').innerHTML && $('#pop').hidden && !e.target.closest('video')) { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); if (!L.look && !e.target.matches('input')) { if (e.key === 'b') DO.best(); if (e.key === 'n') DO.nope(); } }
  if (e.key === '/' && $('#view').hidden) { e.preventDefault(); $('#top input')?.focus(); }
  if (e.key === '[' && $('#view').hidden && !$('#dlg').innerHTML && !LOOK && innerWidth > 900) { e.preventDefault(); DO.slim(); }
});
document.addEventListener('keyup', e => { if (e.key === ' ' && e.target.matches?.('.row .op')) e.preventDefault(); });   // some browsers press a button when the key comes up
addEventListener('hashchange', () => { const was = AT; if (keyOf() !== was) SAY = ''; closeSheet(); draw(); view(); if (AT !== was && $('#view').hidden && !document.activeElement?.matches('input')) head1(); if (parts().path[0] === 'sent' && L && Date.now() - READAT > 5e3) LINE = LINE.then(load).catch(() => {}); });
/* The tools get a line under them once pictures slide beneath. */
function stuck() { const t = $('.tools'), m = $('#main'); if (t) t.classList.toggle('stuck', m.scrollTop > 0 && t.getBoundingClientRect().top <= m.getBoundingClientRect().top + parseFloat(getComputedStyle(m).paddingTop) + parseFloat(getComputedStyle(t).top) + 1); $('#top').classList.toggle('line', m.scrollTop > 0 && !t?.classList.contains('stuck')); again(); }
/* The heading's buttons scroll away with it, so they come back in the bar above the photos. */
function again() { const a = $('#top .again'); if (!a) return; const g = $('.hd .get'), b = !picking() && g && g.getBoundingClientRect().bottom < $('#main').getBoundingClientRect().top && g.querySelector('.btn'), h = b ? g.innerHTML : ''; if (a.dataset.h !== h) { a.innerHTML = h; a.dataset.h = h; } a.hidden = !b; }
$('#main').addEventListener('scroll', stuck, { passive: true });

/* ================= start ================= */
let READAT = 0, READ = 0;
const idle = () => $('#pop').hidden && !$('#dlg').innerHTML && $('#view').hidden && !NOTES && !PICK.size && !$('#tour');
document.addEventListener('visibilitychange', () => { if (!document.hidden && L?.owner && parts().path[0] === 'links' && !$('#dlg').innerHTML) getLooks(); if (!document.hidden && L && idle() && Date.now() - READAT > 30e3) LINE = LINE.then(load).catch(e => { if (LOOK && e.status === 404) off(); }); });
/* Safari keeps our styles back until the font's own style file is in, and rows measured before that come out too wide.
   So the first drawing waits until the styles are in use. When that takes very long, the rows are measured again at the end. */
const inUse = () => !!getComputedStyle(document.documentElement).getPropertyValue('--a').trim();
const styled = async () => { for (let i = 0; i < 120 && !inUse(); i++) await new Promise(ok => setTimeout(ok, 25)); };
addEventListener('load', () => $$('.row').forEach(even));
async function load() {
  const asked = READAT = Date.now(), [d] = await Promise.all([LOOK ? peek() : api('/api/library?act=' + ACT), styled()]); L = build(d, BRAND); L.look = !!d.viewer || !!LOOK;
  KNOWN.clear(); for (const r of [...RECENT]) { if (r.at && r.at < asked) { RECENT.splice(RECENT.indexOf(r), 1); continue; } for (const f of r.ids.map(id => L.byId.get(id)).filter(Boolean)) { if (r.at) { wear(f, r.ops); if (KNOWN.has(f.id)) KNOWN.set(f.id, { ...KNOWN.get(f.id), ...Object.fromEntries(r.ops.map(([k]) => [k, f.m[k]])) }); } else { if (!KNOWN.has(f.id)) KNOWN.set(f.id, f.m && { ...f.m }); if (r.got.length) KNOWN.set(f.id, { ...KNOWN.get(f.id), ...Object.fromEntries(r.got) }); wear(f, r.ops); } } }
  if (LOOK) { const { kind, value, raw } = d.look; L.raw = raw; L.kind = kind; if (!READ && raw) SHOW = 'all'; L.mark = d.mark; L.one = kind === 'product' ? [value] : kind === 'shoot' ? (L.shoots[0] ? [shootHead(L.shoots[0])[0], esc(shootHead(L.shoots[0])[1]).replace(/^Shoot \d+$/, '')] : ['Photos']) : kind === 'set' ? [setName()] : null; document.body.classList.toggle('one', !!L.one); if (!$('#top form')) topbar(); }
  for (const id of PICK) if (!L.byId.has(id)) PICK.delete(id);   // it left the library, so it leaves the picks
  const first = !READ; READ = 1; if (!LOOK && SELLS?.photos) markAds(L, SELLS);
  if (first && LOOK) { const l = THEIRS.get(), n = l.filter(id => !L.byId.has(id)).length; l.forEach(id => L.byId.has(id) && PICK.add(id)); NOTES = PICK.size ? 1 : 0; if (n) SAY = `${pl(n, 'photo')} you picked ${it(n, 'is', 'are')} no longer on this link.`; }
  if (first && !LOOK) { const o = PICKS.get(); PICKS.late(!o.p); list1(o.p).forEach(id => L.byId.has(id) && PICK.add(id)); const str = x => (typeof x === 'string' ? x : ''); NEWTAG = str(o.t); WHO = str(o.w); KEPT = list1(o.k); EDIT = L.owner && str(o.e?.id) ? { id: o.e.id, who: str(o.e.who), was: list1(o.e.was) } : null; NOTES = PICK.size || NEWTAG || EDIT || o.n ? 1 : 0; }
  draw(true); view(); if (!LOOK && Date.now() - SELLSAT > 6e5) getSells();
  if (first && !LOOK && L.owner) setTimeout(() => api('/api/library/fresh', {}).then(r => { if (r.ran && (r.added || r.gone) && idle()) load().catch(() => {}); }).catch(() => {}), 4000);
}
/* Picked photos are called after what is in them, when that is one product or two. */
function setName() {
  const n = new Map(); let un = 0; for (const f of L.files) { const t = f.tags.product.filter(x => x !== NONE); if (!t.length) un++; t.forEach(x => n.set(x, (n.get(x) || 0) + 1)); }
  const p = [...n].sort((a, b) => b[1] - a[1]).map(x => (x[0].length < 18 ? x[0].replaceAll(' ', '\u00a0') : x[0])); if (!p.length || un * 2 > L.files.length) return howMany(L.files);   // the products, as long as they say what most of it is
  return p.length < 3 && !un ? p.join(' and ') : `${p.slice(0, 2).join(', ')} and more`;
}
/* A look-only link that was turned off, or never was one: the worker does not say which. When it was open a moment ago, this page knows. */
function off() { const had = !!L; hush(); closeSheet(); GETTING = 0; CAME = null; SAY = ''; L = null; PICK.clear(); NOTES = 0; document.body.classList.remove('picking'); $('#bar').hidden = true; document.body.classList.add('one'); $('#view').hidden = true; $('#top').innerHTML = home(); document.title = BRAND; had ? wall('This link was turned off', 'Ask the person who sent it to turn it on again, or for a new one.') : wall('This link is not working', 'It may have been turned off, or part of it is missing. Ask the person who sent it for a new one.'); }
const wall = (t, s, b = '') => { $('#main').innerHTML = `<div class="empty"><b>${t}</b><span>${s}</span>${b}</div>`; };
async function start() {
  if (!LOOK && keep.get('slim', '')) document.body.classList.add('slim');
  if (LOOK) { document.body.classList.add('one'); $('meta[name=referrer]').content = 'no-referrer'; if (MINE) { tab.set('mine', [LOOK, MINE]); QS.delete('mine'); history.replaceState(null, '', '?' + QS + location.hash); } } else if (token()) topbar();
  $('#main').innerHTML = `<div class="load" aria-label="Loading">${'<i></i>'.repeat(8)}</div><p class="slow">Still loading. If this stays, reload the page.</p>`;
  if (LOOK) return load().catch(e => (e.status === 404 ? off() : wall('The photos did not load', esc(e.message), '<button class="btn pri" type="button" onclick="location.reload()">Try again</button>')));
  if (!token()) return wall('Sign in first', `The library uses your ${APP_NAME} sign-in.`, `<a class="btn pri" href="../v6/">Sign in to ${APP_NAME}</a>`);
  try { await load(); } catch (e) { wall(e.status === 401 ? 'Sign in again' : e.status === 403 ? 'Not open for you yet' : 'The library did not load', esc(e.message), e.status === 403 || e.status === 401 ? `<a class="btn" href="../v6/">Open ${APP_NAME}</a>` : '<button class="btn pri" type="button" onclick="location.reload()">Try again</button>'); }
}
start();
