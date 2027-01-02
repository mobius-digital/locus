/* The photographer's page: drop files, they go up in parts, and a lost connection carries on by itself. The link's token
   sits after the # so it never reaches a server log. No sign-in, and nothing of the library shows here but one picture that
   already ran in an ad (sendCover in the worker's librarywork.js). */
import { workers } from '../v6/config.js';
import { sendParts } from '../v6/uploadparts.js';
import { icon } from './parts.js';
import { small } from './pictures.js';
import { shootName, size } from './model.js';
const TOUCH = matchMedia('(pointer:coarse)').matches;   // a phone cannot drop files

const box = document.getElementById('send'), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const base = `${workers().ah}/library-send/${encodeURIComponent(location.hash.slice(1))}`, num = n => n.toLocaleString('en-US');
const Q = []; let running = 0, info = null;

async function call(path, init) {
  let r; try { r = await fetch(base + path, init); } catch { throw Object.assign(new Error('No connection'), { status: 0 }); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || 'That did not go through.'), { status: r.status, have: j.have, restart: !!j.restart }); return j;
}
const post = (p, b) => call(p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
const put = (p, b, signal) => call(p, { method: 'PUT', headers: { 'Content-Type': 'application/octet-stream' }, body: b, signal });

function page() {
  const n = shootName(info.shoot), named = n.who && n.who !== info.who;   // a shoot named after its photographer says its month

  box.innerHTML = `<header class="shd${info.cover ? ' pic1' : ''}">${info.cover ? `<img class="cov" src="${esc(info.cover)}" alt="">` : ''}<div class="brand"><i class="mark">${info.logo ? `<img src="${esc(info.logo)}" alt="">` : esc((info.brand || 'L')[0])}</i><span>${esc(info.brand)}</span>${mine() ? `<a class="btn sm" href="./#/shoots">${icon.back}Back to the library</a>` : ''}</div><h1>${esc(named ? n.who : n.title)}</h1><p class="lede">${[info.who, info.day ? new Date(`${info.day}T12:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : named ? n.title : ''].filter(Boolean).map(esc).join(', ')}</p></header><div class="go2${info.plan ? '' : ' solo'}">${info.plan ? `<section class="need1"><h2>What we need</h2><ul>${info.plan.split('\n').map(x => x.replace(/^[-*•\s]+/, '').trim()).filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}
    <div class="dz" id="dz">${icon.up}<b>${TOUCH ? 'Add your photos and clips' : 'Drop photos and clips here'}</b><span class="mut">Raws and edits together${TOUCH ? '' : ', folders and all'}.</span><div class="two"><label class="btn pri">Choose files<input class="sr" type="file" id="pick" multiple accept="image/*,video/*,.arw,.cr2,.cr3,.nef,.raf,.dng,.rw2,.pdf,.psd,.ai,.eps"></label><label class="btn" id="fold">Choose a folder<input class="sr" type="file" id="dir" webkitdirectory multiple></label></div><span class="mut">Lost signal? It picks up where it stopped.</span></div></div>
    <div class="tot" id="tot" role="status" hidden><b></b><progress max="1" value="0" aria-label="Sent"></progress><span class="mut"></span></div><div id="list"></div><div id="here"></div>`; here();
  if (!('webkitdirectory' in HTMLInputElement.prototype) || matchMedia('(pointer:coarse)').matches) document.getElementById('fold').remove();
  for (const i of box.querySelectorAll('input')) i.onchange = () => { add([...i.files].map(f => [f, (f.webkitRelativePath || '').split('/').slice(1, -1).join('/') || (f.webkitRelativePath || '').split('/').slice(0, -1).pop() || ''])); i.value = ''; };
  const dz = document.getElementById('dz'); addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('over'); }); addEventListener('dragleave', e => { if (!e.relatedTarget) dz.classList.remove('over'); });
  addEventListener('drop', async e => { e.preventDefault(); dz.classList.remove('over'); const items = [...e.dataTransfer.items].map(i => i.webkitGetAsEntry?.()).filter(Boolean); add(items.length ? (await Promise.all(items.map(x => walk(x, '')))).flat() : [...e.dataTransfer.files].map(f => [f, ''])); });
}
/* The library's own people come here too, to add their own files. */
const mine = () => { try { return !!localStorage.getItem('pf_token'); } catch { return false; } };
/* What already arrived on this link, so nobody has to guess after closing the page. */
function here() {
  const l = info.here || [], el = document.getElementById('here'), half = Q.length ? [] : info.left || [];
  if (half.length) document.getElementById('list').innerHTML = `<div class="half" role="status"><b>${half.length === 1 ? 'One file is not finished' : `${num(half.length)} files are not finished`}</b><span>Choose ${half.length === 1 ? 'it' : 'them'} again and ${half.length === 1 ? 'it goes' : 'they go'} on from where ${half.length === 1 ? 'it' : 'they'} stopped: ${half.slice(0, 12).map(x => esc(x.n + (x.x && !x.n.toLowerCase().endsWith('.' + x.x.toLowerCase()) ? '.' + x.x : ''))).join(', ')}${half.length > 12 ? `, and ${num(half.length - 12)} more` : ''}.</span></div>`;
  if (!l.length) return; const bytes = l.reduce((n, x) => n + (x.z || 0), 0);
  el.innerHTML = `<details class="facts"${Q.length ? '' : ' open'}><summary><span>Already here: ${num(l.length)} file${l.length === 1 ? '' : 's'}, ${size(bytes)}</span>${icon.dn}</summary><div>${l.slice(0, 300).map(x => `<div class="up ok"><i>${esc((x.x || '').toUpperCase().slice(0, 4))}</i><span>${esc(x.n)}${x.x && !x.n.toLowerCase().endsWith('.' + x.x.toLowerCase()) ? '.' + esc(x.x) : ''}<small>${size(x.z || 0)}</small></span><em>Arrived</em></div>`).join('')}</div></details>`;
}
/* The team hears about it once everything that could go has gone. */
let TOLD = 0, UNTOLD = 0;
function tellTeam() { const ok = Q.filter(q => q.st === 'ok').length, bad = Q.filter(q => q.st === 'bad').length; if (!ok || ok + bad < Q.length || ok === TOLD) return; TOLD = ok; post('/done', { n: ok, failed: bad }).catch(() => { TOLD = 0; if (!navigator.onLine) addEventListener('online', tellTeam, { once: true }); else if (UNTOLD++ < 6) setTimeout(tellTeam, 4000 * UNTOLD); }); }
/* A dropped folder, with the folders inside it. */
async function walk(e, at) {
  if (e.isFile) return new Promise(ok => e.file(f => ok([[f, at]]), () => ok([])));
  const r = e.createReader(), all = []; for (;;) { const some = await new Promise(ok => r.readEntries(ok, () => ok([]))); if (!some.length) break; all.push(...some); }
  return (await Promise.all(all.map(x => walk(x, at ? `${at}/${e.name}` : e.name)))).flat();
}
function add(list) {
  document.querySelector('.half')?.remove();
  for (const [file, folder] of list) if (!/^\.|^Thumbs\.db$/i.test(file.name) && !Q.some(q => q.file.name === file.name && q.file.size === file.size && (q.folder === folder || !q.folder || !folder) && q.file.lastModified === file.lastModified)) { const q = { file, folder, st: 'wait', sent: 0 }; Q.push(q); row(q); }
  const bad = Q.filter(q => q.st === 'bad' && q.again); bad.forEach(q => { q.st = 'wait'; }); run(); total();
}
function row(q) { q.el = document.createElement('div'); q.el.className = 'up'; q.el.innerHTML = `<i>${esc((q.file.name.match(/\.(\w+)$/) || ['', ''])[1].toUpperCase().slice(0, 4))}</i><span>${esc(q.file.name)}<small>${q.folder ? esc(q.folder) + ', ' : ''}${size(q.file.size)}</small></span><em>Waiting</em>`; document.getElementById('list').append(q.el); }
const say = (q, t, c = '') => { q.el.className = 'up ' + c; q.el.querySelector('em').textContent = t; };
function total() {
  const t = document.getElementById('tot'); if (!Q.length) return; t.hidden = false;
  const done = Q.filter(q => q.st === 'ok').length, bad = Q.filter(q => q.st === 'bad').length, left = Q.length - done - bad, all = Q.reduce((n, q) => n + q.file.size, 0), sent = Q.reduce((n, q) => n + (q.st === 'ok' ? q.file.size : q.sent), 0);
  t.classList.toggle('ok', !left && !bad); t.querySelector('b').textContent = left ? `${num(done)} of ${num(Q.length)} sent` : bad ? `${num(done)} sent, ${num(bad)} did not go` : Q.every(q => q.was) ? (Q.length === 1 ? 'That one is already here.' : 'Those are all already here.') : done === 1 ? 'Sent. Thank you.' : `All ${num(done)} sent. Thank you.`;
  t.querySelector('progress').value = all ? sent / all : 0; t.querySelector('.mut').innerHTML = left ? `${size(sent)} of ${size(all)}. Keep this page open.` : Q.some(q => q.st === 'bad' && q.again) ? '<button class="lnk" type="button" id="again">Try those again</button>' : bad ? 'The reason is with each one.' : Q.every(q => q.was) ? 'Nothing new to send.' : 'You can close this page, or <button class="lnk" type="button" id="more">add more</button>.'; if (left && !navigator.onLine) t.querySelector('b').textContent = 'No signal. It goes on by itself when you are back.';
  const m = document.getElementById('more'); if (m) m.onclick = () => document.getElementById('pick').click();
  const a = document.getElementById('again'); if (a) a.onclick = () => { Q.filter(q => q.st === 'bad' && q.again).forEach(q => { q.st = 'wait'; }); run(); total(); };
}
/* Two files at a time, four parts of each. A lost connection waits for the network instead of failing. */
function run() { while (running < 2) { const q = Q.find(x => x.st === 'wait'); if (!q) break; q.st = 'going'; running++; one(q).finally(() => { running--; total(); run(); tellTeam(); }); } }
const online = () => (navigator.onLine ? new Promise(r => setTimeout(r, 4000)) : new Promise(r => { const t = setTimeout(r, 30000); addEventListener('online', () => { clearTimeout(t); r(); }, { once: true }); }));
async function one(q) {
  for (let miss = 0, again = 0; ; ) {
    try { await go(q); q.st = 'ok'; q.sent = 0; say(q, q.was ? 'Already here' : 'Sent', 'ok'); return; }
    catch (e) { if (e.status === 409 && /already arrived/.test(e.message)) { q.was = true; q.st = 'ok'; q.sent = 0; say(q, 'Already here', 'ok'); return; } if (e.restart && again++ < 3) { q.sent = 0; continue; } if (e.status === 429 && miss++ < 200) { say(q, 'A lot is coming in. It goes on in a moment.'); await new Promise(ok => setTimeout(ok, 12e3 + Math.random() * 8e3)); continue; } if (!e.status && miss++ < 200) { say(q, 'No signal. Waiting.'); await online(); continue; } q.st = 'bad'; q.sent = 0; q.again = !e.status || e.status >= 500; say(q, e.message, 'bad'); return; }
  }
}
async function go(q) {
  const { file } = q; say(q, 'Starting');
  const s = await post('/start', { name: file.name, size: file.size, folder: q.folder, modified: file.lastModified }); if (s.done) { q.was = !!s.already; return; }
  if (q.pic === undefined) { q.pic = await small(file); if (q.pic) q.el.querySelector('i').style.backgroundImage = `url(${URL.createObjectURL(q.pic.s)})`, q.el.querySelector('i').textContent = ''; }
  if (q.pic && !q.pics) { const d = q.pic.w ? `&w=${q.pic.w}&h=${q.pic.h}` : `&w=${Math.round(q.pic.ar * 1000)}&h=1000`; /* the picture is a nicety: the photo goes up with or without it */
    try { await put(`/pic?file=${s.id}&size=s${d}`, q.pic.s); await put(`/pic?file=${s.id}&size=l`, q.pic.l); } catch (e) { if (!e.status) throw e; }
    q.pics = true; }
  const have = new Set(s.have);
  await sendParts({ size: file.size, part: s.part, atOnce: 3, onProgress: p => { q.sent = p.sent; say(q, `${Math.floor(p.sent / file.size * 100)}%`); total(); },
    send: async (p, signal) => { if (!have.has(p.n)) await put(`/part?file=${s.id}&n=${p.n}`, file.slice(p.start, p.end), signal); return { partNumber: p.n, etag: 'kept' }; } });
  await post('/finish', { file: s.id });
}
addEventListener('offline', () => total()); addEventListener('online', () => total());
/* Another link pasted in the same tab changes only the part after the #: the page has to become that shoot, or files go to the wrong one. */
addEventListener('hashchange', () => location.reload());
addEventListener('beforeunload', e => { if (Q.some(q => q.st === 'wait' || q.st === 'going')) e.preventDefault(); });
const shutPage = (b, s, btn = '') => { box.innerHTML = `<div class="empty" style="margin-top:12vh"><b>${b}</b><span>${s}</span>${btn}</div>`; };
if (location.hash.length < 9) shutPage('This link is not complete', 'Part of it is missing. Ask the person who sent it to send it again.');
else call('').then(j => { info = j; document.title = `Send photos to ${j.brand}`; page(); }).catch(e => { shutPage(e.status ? 'This link is not open' : 'No connection', esc(e.status ? e.message : 'Check your internet, then try again.'), e.status ? '' : '<button class="btn pri" onclick="location.reload()">Try again</button>'); });
