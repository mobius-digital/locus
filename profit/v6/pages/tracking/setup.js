/* Tracking > Setup (2026-12-19, Cole): is every place a sale can come from tracked, per brand. One row per brand
   (Meta, Google, the store pixel, what is left to fix); a row opens the brand's whole list, every platform with its
   state, the number behind it, who sets it, and the steps with the exact string to paste. The buttons are the ones the
   Tags and Pixel tabs already have (google.suffix check then apply, pixel.set), so there is no new write here.
   Reads: the nightly tag snapshot (account-health /api/adtags/check) and the pixel list (profit /api/shopify/pixel). */

import { h, swap, button, empty, ic, svgNode } from '../../kit.js';
import { APP_NAME } from '../../config.js';
import { heroPanel, btn } from '../../kit/v7.js';
import { sourceLogo } from '../../icons.js';
import { sheet, toast, confirm } from '../../kit/overlay.js';
import { numText } from '../../kit/number.js';
import { style as abStyle } from '../all-brands/style.js';
import { style as apStyle } from '../approvals/style.js';
import { overviewRows, pixelRows, googleStager, pixelSet } from './model.js';
import { setupBrands, setupAsk } from './setupmodel.js';
import { loadOverview, loadPixel, loadSources, send } from './reads.js';
import { can } from '../../session.js';

const num = v => numText(v || 0, 'count');
const say = e => toast((e && e.message) || 'Something went wrong.', { tone: 'bad' });
/* Every source gets an 18px mark slot, so names line up whether a platform has a logo or not. */
const GLYPH = { link: 'link', mail: 'mail', klaviyo: 'mail', attentive: 'message' };
const mark = id => h('span', { class: 'ts-mk', 'aria-hidden': 'true' }, GLYPH[id] ? ic(GLYPH[id]) : id ? svgNode(sourceLogo(id, 16)) : h('i'));
const QUIET = ['unseen', 'unchecked', 'none'];
const TOUCH = typeof matchMedia === 'function' && matchMedia('(hover: none)').matches;
const CAP = TOUCH ? 'One mark per brand, in the list\'s order. Tap one for its name, again to open it.' : 'One mark per brand, in the table\'s order. Point at one for its name.';
const dotOf = (t, b) => t.ok.includes(b) ? 'on' : ({ part: 'half', wait: 'wait' })[b.core[t.k].state] || '';
/* the tags as one block; a line may break only after an &, never inside a key */
const paste = text => h('div', { class: 'ts-paste' }, h('code', null, ...text.split('&').flatMap((x, i) => i ? ['&', h('wbr'), x] : [x])),
  button('Copy', { size: 'sm', kind: 'secondary', onClick: () => copy(text) }));
const ours = b => b.fixes.filter(r => r.state !== 'wait').length;
/* the state chip's icon (DESIGN 5g: a word and a mark, never colour alone) */
const ICON = { good: 'check', bad: 'alert' };

let STYLED = false;
function style() {
  if (STYLED) return; STYLED = true;
  const s = document.createElement('style');
  s.textContent = `
.ts-hero{min-height:0;padding:28px 24px}
.ts-board th:first-child,.ts-board td:first-child{padding-left:24px}
/* the Next fix column starts where the hero's Next fix card text starts; the tally starts on the Google column */

.ts-hb{display:grid;grid-template-columns:266px 340px minmax(0,1fr);gap:24px 48px;align-items:center}
.ts-hb .lbl{font-size:var(--t2);font-weight:600;color:var(--hero-ink)}
.ts-hb .big{font:800 clamp(56px,7vw,96px)/.95 var(--display);letter-spacing:-.03em;margin:8px 0 14px;color:var(--hero-ink);font-variant-numeric:tabular-nums}
.ts-hb .big small{font-size:.42em;font-weight:700;letter-spacing:-.01em;color:var(--hero-ink-2);margin-left:.18em}
.ts-hb .facts{display:flex;gap:32px;flex-wrap:wrap;margin:0}
.ts-hb .facts div{font-size:var(--t2);color:var(--hero-ink-2)}
.ts-hb .facts b{display:block;font:700 22px/1.2 var(--display);color:var(--hero-ink);font-variant-numeric:tabular-nums}
.ts-tally{display:grid;gap:10px;margin:0;padding:0 0 0 40px;list-style:none;align-self:center;border-left:1px solid color-mix(in oklab,var(--hero-ink) 14%,transparent)}
.ts-tally li.k{display:block;font-size:var(--t1);font-weight:600;color:var(--hero-ink-2);margin-bottom:2px}
.ts-tally li{display:grid;grid-template-columns:18px minmax(0,1fr) auto 44px;align-items:center;gap:10px;font-size:var(--t2);color:var(--hero-ink);white-space:nowrap}
.ts-tally .dots{display:grid;grid-auto-flow:column;grid-auto-columns:30px;justify-items:center;align-items:center;padding:5px 6px;border-radius:var(--pill);background:color-mix(in oklab,var(--hero-ink) 7%,transparent)}
.ts-tally .dots .no{width:20px;height:20px}
.ts-tally .dots button,.ts-tally .key i{all:unset;box-sizing:border-box;position:relative;cursor:pointer;width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 2px color-mix(in oklab,var(--hero-ink) 62%,transparent);transition:transform .12s ease}
.ts-tally .dots button::before{content:'';position:absolute;inset:-12px -5px}
.ts-tally .dots .on,.ts-tally .key .on{background:var(--hero-ink);box-shadow:none}
.ts-tally .dots .half,.ts-tally .key .half{background:linear-gradient(90deg,var(--hero-ink) 50%,transparent 50%);box-shadow:inset 0 0 0 2px var(--hero-ink)}
.ts-tally .dots .wait,.ts-tally .key .wait{box-shadow:none;outline:2px dashed var(--hero-ink);outline-offset:-2px}
.ts-tally .dots button:hover,.ts-tally .dots button.armed{transform:scale(1.15)}
.ts-tally .dots button.armed{outline:2px solid var(--hero-ink);outline-offset:3px}
.ts-tally .dots button:focus-visible{outline:2px solid var(--ember);outline-offset:2px}
.ts-tally .key{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:var(--t1);color:var(--hero-ink-2);margin-top:8px}
.ts-tally .key span{display:inline-flex;align-items:center;gap:6px}
.ts-tally .key i{width:12px;height:12px;cursor:default;box-shadow:inset 0 0 0 1.5px color-mix(in oklab,var(--hero-ink) 62%,transparent)}
.ts-tally .key .half{box-shadow:inset 0 0 0 1.5px var(--hero-ink)}
.ts-tally .key .wait{outline-width:1.5px;outline-offset:-1.5px}
.ts-tally li.cap{display:block;font-size:var(--t1);color:var(--hero-ink-2);min-height:18px;white-space:normal}
.ts-tally li.cap.on{color:var(--hero-ink);font-weight:600}
.ts-tally .key{min-height:20px}
.ts-tally b{font-weight:600;font-variant-numeric:tabular-nums;text-align:right}
.ts-next{position:relative;display:grid;gap:6px;padding:18px 20px;border-radius:var(--r2);background:color-mix(in oklab,var(--surface) 74%,transparent);-webkit-backdrop-filter:blur(18px) saturate(1.2);backdrop-filter:blur(18px) saturate(1.2);box-shadow:var(--sh-tile),inset 0 0 0 1px color-mix(in oklab,#fff 30%,transparent);color:var(--ink);justify-self:end;width:100%;max-width:360px}
.ts-next .k{font-size:var(--t1);font-weight:600;color:var(--muted)}
.ts-next b{font:700 var(--t3)/1.25 var(--display)}
.ts-next p{margin:0;font-size:var(--t2);color:var(--ink-2)}
.ts-next .l7-btn{margin-top:8px;justify-self:start}
.ts-board th,.ts-board td{text-align:left}
.ts-board th .ts-th{display:inline-flex;align-items:center;gap:6px}
.ts-board tbody tr{cursor:pointer}
.ts-board td.st small{display:block;margin:5px 0 0 2px;color:var(--muted);font-size:var(--t1);font-variant-numeric:tabular-nums;white-space:nowrap}
.ts-board td.nx{color:var(--ink);font-weight:600;white-space:normal;min-width:200px}
.ts-board td.nx small{display:block;color:var(--muted);font-weight:500;font-size:var(--t1)}
.ts-board td.go{width:28px;color:var(--muted)}
.ts-board td.go .ic{width:16px;height:16px}
.ts-mk{display:inline-grid;place-items:center;width:18px;height:18px;flex:none}
.ts-mk .ic{width:16px;height:16px;color:var(--ink-2)}
.ts-mk i{width:6px;height:6px;border-radius:50%;background:var(--muted);opacity:.6}
.ts-item{all:unset;box-sizing:border-box;display:grid;width:100%;cursor:pointer;gap:10px;padding:16px;border-top:1px solid var(--line)}
.ts-item:first-child{border-top:0}
.ts-item .ab-figs b{justify-self:start}
.ts-item .nx{font-size:var(--t2);font-weight:600}
.ts-item .ab-item-h{display:flex;align-items:center;gap:8px}
.ts-item .ab-item-h b{flex:1;min-width:0}
.ts-item .ab-item-h .ic{width:16px;height:16px;color:var(--muted)}
.ts-item:active{background:var(--sunk)}
.ts-item .ab-figs .l7-state{display:inline-flex;flex-direction:row;width:auto}
.ts-item:focus-visible{outline:2px solid var(--ember);outline-offset:-2px;border-radius:12px}
.ts-sum{display:grid;gap:2px;margin:0 0 8px;padding:14px 8px 12px;border-radius:var(--r2);background:var(--sunk)}
.ts-sum>.l7-btn{justify-self:start;margin:8px 8px 0}
.ts-sum .k{font-size:var(--t1);font-weight:600;color:var(--muted);padding:0 8px 6px}
.ts-sum p{margin:0;padding:0 8px 6px;font-size:var(--t2);color:var(--ink-2)}
.ts-fix{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:24px 18px minmax(0,1fr) 16px;align-items:center;gap:10px;min-height:44px;padding:6px 8px;border-radius:12px;font-size:var(--t2);font-weight:600;color:var(--ink)}
.ts-fix .n{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--surface);color:var(--ink);font-size:var(--t1);font-variant-numeric:tabular-nums}
.ts-fix .ic{width:16px;height:16px;color:var(--muted)}
.ts-fix:hover{background:color-mix(in oklab,var(--ink) 6%,transparent)}
.ts-fix:active{transform:scale(.99)}
.ts-fix:focus-visible{outline:2px solid var(--ember);outline-offset:-2px}
.ts-grp{margin-top:10px}
.ts-row:has(>details.ts-more:last-child){padding-bottom:6px}
.ts-note:empty{display:none}
.ts-more:not(details):empty{display:none}
.ts-grp>.ap-lab{margin:0 0 4px}
.ts-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 16px;padding:14px 0;border-top:1px solid var(--line)}
.ts-grp>.ap-lab+.ts-row{border-top:0;padding-top:8px}
.ts-name{display:flex;align-items:center;gap:8px;font-size:16px;font-weight:650;color:var(--ink)}
.ts-proof{grid-column:1/-1;margin:0 0 0 26px;color:var(--ink-2);font-size:var(--t2);line-height:1.45}
.ts-how{color:var(--muted);font-size:var(--t1);font-weight:500}
.ts-side{display:flex;align-items:center;gap:8px;justify-self:end}
.ts-more{grid-column:1/-1;margin-left:26px}
.ts-more summary{cursor:pointer;font-size:var(--t2);font-weight:600;color:var(--ink);list-style:none;display:inline-flex;align-items:center;gap:8px;min-height:30px}
.ts-more summary::-webkit-details-marker{display:none}
.ts-more summary::after{content:'';flex:none;width:12px;height:12px;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") center/contain no-repeat;transition:transform .15s ease}
.ts-more[open]>summary::after{transform:rotate(180deg)}
.ts-more ol{margin:4px 0 8px;padding-left:20px;display:grid;gap:6px;font-size:var(--t2);line-height:1.45}
.ts-paste{position:relative;margin:4px 0 8px}
.ts-paste>:last-child{position:absolute;top:6px;right:6px}
.ts-paste code{display:block;overflow-wrap:break-word;font-size:13px;padding-right:76px!important;line-height:1.5;padding:10px 12px;border-radius:12px;background:var(--sunk);color:var(--ink)}
.ts-note{margin:2px 0 0;color:var(--muted);font-size:var(--t1);line-height:1.45}
.ts-row>.ts-note.ts-more{margin-left:26px}
.ts-quiet{margin-top:12px;border-top:1px solid var(--line);padding-top:8px}
.ts-quiet>summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:6px;min-height:40px;font-size:var(--t2);font-weight:600}
.ts-quiet>summary::-webkit-details-marker{display:none}
.ts-quiet>summary small{font-weight:500;font-size:var(--t1);color:var(--muted)}
.ts-grpq{padding:16px 0 14px;border-top:1px solid var(--line)}
.ts-grpq:first-of-type{border-top:0}
.ts-grpq .ts-name{flex-wrap:wrap;gap:6px 14px;font-size:var(--t2);font-weight:600;color:var(--ink-2)}
.ts-grpq .ts-name>span{display:inline-flex;align-items:center;gap:6px}
.ts-grpq .ts-proof{margin:6px 0 0}
.ts-grpq>.ts-more{margin-left:0}
.ts-grpq>.ts-sub{margin:4px 0 0}
.ts-grpq>.ts-sub>summary{font-weight:500}
.ts-grpq>.ts-sub>summary .ts-mk{margin-right:-2px}
.ts-shared b{color:var(--ink);font-weight:600}
.ts-calc{margin-top:4px;font-size:var(--t2);color:var(--ink-2)}
.ts-calc summary{cursor:pointer;font-weight:600;color:var(--ink);min-height:40px;display:inline-flex;align-items:center;gap:8px;list-style:none}
.ts-calc summary::-webkit-details-marker{display:none}
.ts-calc summary::after,.ts-quiet>summary::after{content:'';flex:none;width:12px;height:12px;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") center/contain no-repeat;transition:transform .15s ease}
.ts-calc[open] summary::after,.ts-quiet[open]>summary::after{transform:rotate(180deg)}
.ts-calc p{margin:0 0 8px;line-height:1.5;max-width:68ch}
.ts-who{display:grid;grid-template-columns:var(--cols,repeat(3,minmax(0,1fr)));gap:0;padding:0}
.ts-who>div{padding:22px 24px;display:grid;align-content:start;gap:6px;border-left:1px solid var(--line)}
.ts-who>div:first-child{border-left:0}
.ts-who h3{margin:0;font:700 var(--t3)/1.25 var(--display);color:var(--ink)}
.ts-who p{margin:0;font-size:var(--t2);color:var(--ink-2);line-height:1.45}
.ts-who ul{list-style:none;margin:10px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:8px}
.ts-who-p{margin:-6px 0 14px;font-size:var(--t2);color:var(--muted);max-width:72ch}
.ts-who li small{color:var(--muted);font-weight:500;font-variant-numeric:tabular-nums;margin-left:2px}
.ts-who li{display:inline-flex;align-items:center;gap:6px;padding:5px 10px 5px 7px;border-radius:var(--pill);background:var(--sunk);font-size:var(--t1);font-weight:600;color:var(--ink)}
.ts-who h3 small{font-weight:600;color:var(--muted);font-variant-numeric:tabular-nums}
.ts-who-h{margin:8px 0 -4px;font:700 var(--t3)/1.25 var(--display);color:var(--ink)}
.ts-hi{animation:ts-hi 1.2s ease}
@keyframes ts-hi{0%{background:color-mix(in oklab,var(--ember) 14%,transparent)}100%{background:transparent}}
@media (prefers-reduced-motion:reduce){.ts-hi{animation:none}.ts-more summary::after,.ts-quiet>summary::after,.ts-calc summary::after{transition:none}}
@media (max-width:759px){
  .ts-hero{padding:20px}
  .ts-hb{grid-template-columns:1fr;gap:16px}
  .ts-hero .l7-mesh{transform:scaleY(-1)}
  .ts-tally{gap:8px;padding:0;border-left:0}
  .ts-tally .dots{grid-auto-columns:minmax(30px,1fr)}
  .ts-tally li{grid-template-columns:18px 96px minmax(0,1fr) 44px}
  .ts-tally .dots button::before{inset:-15px -7px}
  .ts-tally .key{flex-wrap:wrap;gap:6px 10px}
  .ts-hb .big{font-size:56px;margin:4px 0 10px}
  .ts-hb .facts{display:grid;grid-template-columns:auto minmax(0,1fr);gap:16px}
  .ts-hb .facts b{font-size:18px}
  .ts-next{padding:14px 16px;background:var(--surface);-webkit-backdrop-filter:none;backdrop-filter:none}
}
@media (max-width:759px){.ts-who{grid-template-columns:1fr}.ts-who>div{border-left:0;border-top:1px solid var(--line);padding:18px 16px}.ts-who>div:first-child{border-top:0}}
@media (max-width:600px){.ts-row{grid-template-columns:1fr}.ts-side{justify-self:start;margin-left:26px}}
@media (min-width:1200px){
  .ts-board{table-layout:fixed}
  .ts-board th:first-child{width:170px}
  .ts-board th:nth-last-child(2){width:260px}
  .ts-board th:last-child{width:44px}
  .ts-board td.nx{min-width:0}
  /* the tally's marks start on the table's Google column, the Next fix card's text on the Next fix column */
  .ts-hb{grid-template-columns:calc(25% - 15.5px) 340px minmax(0,1fr)}
  .ts-tally{padding-left:20px}
  .ts-hb .facts{gap:24px}
  .ts-next{max-width:none;width:286px}
}`;
  document.head.appendChild(s);
}

/* The state word, never colour alone: the kit's state chip, small. Waiting is dashed (nothing to do but wait). */
const chip = (tone, word, extra = '', mark = true, icon = null) => h('span', { class: `l7-state sm${tone === 'good' || tone === 'bad' ? ' ' + tone : ''}${extra}` },
  !mark || extra ? null : icon || ICON[tone] ? ic(icon || ICON[tone]) : tone === 'warn' ? h('i', { class: 'half', 'aria-hidden': 'true' }) : null, word);
const cell = r => (r.state === 'none' ? h('span', { class: 'ts-how' }, 'Not used') : chip(r.tone, r.word, r.state === 'wait' ? ' dash' : '', true, r.icon));
const boardCell = r => h('td', { class: 'st' }, cell(r), r.short && r.state !== 'none' ? h('small', null, r.short) : null);
/* Per source across brands: how many brands that use it have it tracked (Meta new ads tagged counts: by design). */
const SRC = [['meta', 'Meta', 'meta'], ['google', 'Google', 'google'], ['email', 'Email', 'mail'], ['pixel', 'Store pixel', 'shopify']];
const tally = brands => SRC.map(([k, label, logo]) => {
  const used = brands.filter(b => b.core[k] && b.core[k].state !== 'none');
  const ok = used.filter(b => b.core[k].state === 'yes' || (k === 'meta' && b.core[k].state === 'part'));
  return { k, label, logo, used, ok };
});
const nextText = b => (b.todo ? [b.fixes[0].fix, b.todo > 1 ? h('small', null, `and ${b.todo - 1} more`) : null] : [h('span', { class: 'ts-how' }, 'Nothing to fix')]);

export function setupPage(el, ctx, data) {
  const brands = (data && data.brands) || [];
  const ask = setupAsk(brands);
  if (!brands.length) return swap(el, h('div', { class: 'ab' }, empty({ title: 'No brands to set up', text: 'Brands show here once they have a Meta account or a store with the Mobius Digital app.', icon: 'grid' })));
  const nb = ask.next && brands.find(b => b.act === ask.next.act);
  /* the key line doubles as the caption: pointing at a mark names its brand there, never over other rows */
  const tipOn = e => { const k = e.currentTarget.closest('.ts-tally').querySelector('.cap'); k.textContent = e.currentTarget.dataset.tip; k.classList.add('on'); };
  const tipOff = e => { if (TOUCH) return; const k = e.currentTarget.closest('.ts-tally').querySelector('.cap'); k.textContent = CAP; k.classList.remove('on'); };
  const waiting = brands.reduce((n, b) => n + b.fixes.filter(r => r.state === 'wait').length, 0);
  const hero = heroPanel({ label: 'Tracking setup, all brands', kids: [h('div', { class: 'ts-hb' },
    h('div', null,
      h('div', { class: 'lbl' }, 'Brands fully tracked'),
      h('div', { class: 'big' }, num(ask.ready), h('small', null, `of ${num(ask.total)}`)),
      h('div', { class: 'facts' },
        h('div', null, h('b', null, num(ask.fixes - waiting)), ask.fixes - waiting === 1 ? 'fix for us' : 'fixes for us'),
        h('div', null, h('b', null, num(waiting)), 'waiting on others'))),
    h('ul', { class: 'ts-tally', 'aria-label': 'Brands tracked, by source' }, h('li', { class: 'k' }, 'Tracked, by source'),
      ...tally(brands).map(t => h('li', null, mark(t.logo), t.label,
        h('span', { class: 'dots' }, brands.map(b => !t.used.includes(b) ? h('span', { class: 'no', title: `${b.name}: not used` })
          : h('button', { type: 'button', class: dotOf(t, b), 'data-tip': `${b.name}, ${t.label}: ${b.core[t.k].word}`, onPointerenter: tipOn, onPointerleave: tipOff, onFocus: tipOn, onBlur: tipOff, 'aria-label': `${t.label} for ${b.name}: ${b.core[t.k].word}. Open ${b.name}`, onClick: e => { const m = e.currentTarget; if (TOUCH && !m.classList.contains('armed')) { m.closest('.ts-tally').querySelectorAll('.armed').forEach(x => x.classList.remove('armed')); m.classList.add('armed'); tipOn(e); return; } openBrand(b, ctx); } }))),
        h('b', null, `${t.ok.length} of ${t.used.length}`))),
      h('li', { class: 'key', 'aria-hidden': 'true' }, h('span', null, h('i', { class: 'on' }), 'Tracked'), h('span', null, h('i', { class: 'half' }), 'Partly'), h('span', null, h('i', { class: 'wait' }), 'Waiting'), h('span', null, h('i'), 'Not tracked')),
      h('li', { class: 'cap', 'aria-live': 'polite' }, CAP)),
    nb ? h('div', { class: 'ts-next' },
      h('span', { class: 'k' }, 'Next fix'),
      h('b', null, ask.next.fix),
      h('p', null, ask.next.more ? `${ask.next.brand}: fix 1 of ${ask.next.more + 1}` : ask.next.brand),
      btn('Open ' + ask.next.brand, { kind: 'yes', onClick: () => openBrand(nb, ctx) }))
      : h('div', { class: 'ts-next' }, h('span', { class: 'k' }, 'Next fix'), h('b', null, 'Nothing waiting'), h('p', null, ask.a)))] });
  hero.classList.add('ts-hero');
  const head = (label, id) => h('th', { scope: 'col' }, h('span', { class: 'ts-th' }, id ? mark(id) : null, label));
  const table = h('div', { class: 'ab-card' }, h('div', { class: 'ab-scroll' }, h('table', { class: 'ab-t ts-board' },
    h('thead', null, h('tr', null, head('Brand'), head('Meta', 'meta'), head('Google', 'google'), head('Email', 'mail'), head('Store pixel', 'shopify'), head('Next fix'), h('th', { scope: 'col' }, h('span', { class: 'sr' }, 'Open')))),
    h('tbody', null, brands.map(b => h('tr', { tabindex: '0', onClick: () => openBrand(b, ctx), onKeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBrand(b, ctx); } } },
      h('td', null, h('span', { class: 'ab-name' }, h('span', null, b.name))),
      boardCell(b.core.meta), boardCell(b.core.google), boardCell(b.core.email), boardCell(b.core.pixel),
      h('td', { class: 'nx' }, ...nextText(b)), h('td', { class: 'go' }, ic('chevron-right'))))))));
  /* the phone: the shared all-brands rule hides tables under 760px, so the same rows as cards */
  const list = h('div', { class: 'ab-list' }, brands.map(b => h('button', { type: 'button', class: 'ab-item ts-item', onClick: () => openBrand(b, ctx) },
    h('div', { class: 'ab-item-h' }, h('b', null, b.name), ours(b) ? chip('quiet', `${ours(b)} to fix`, '', false) : b.todo ? chip('quiet', 'Waiting on someone else', ' dash') : chip('good', 'Nothing to fix', '', false), ic('chevron-right')),
    b.todo ? h('span', { class: 'nx' }, 'Next: ' + b.fixes[0].fix) : null,
    h('div', { class: 'ab-figs' }, ...[['Meta', b.core.meta], ['Google', b.core.google], ['Email', b.core.email], ['Store pixel', b.core.pixel]].map(([l, r]) => h('span', null, h('small', null, l), h('b', null, cell(r))))))));
  table.appendChild(list);
  swap(el, h('div', { class: 'ab' }, hero, table, whoSets(brands),
    h('details', { class: 'ts-calc' }, h('summary', null, 'How this is worked out'),
      h('p', null, 'Meta reads the nightly tag check: new ads carry our tags from launch, and older live ads stay as they are, so Meta never counts as a fix. Google reads its one account setting. The store pixel reads visits in the last 24 hours.'),
      h('p', null, 'Email, SMS, creator and bio links and the other ad platforms read the last 14 days of joined orders: a source reads Tracked once an order came through one of its tagged links. Email shows Klaviyo, or Attentive where that is what the brand sends from.'))));
}

/* Who sets each source: the same "how" the brand sheet labels, counted once per source across brands (most common). */
const WHO = [['auto', APP_NAME + ' does this', 'Nothing to press. Every new Meta ad carries our tags from launch.'],
  ['button', APP_NAME + ' does this, one press', APP_NAME + ' makes the change when someone presses the button.'],
  ['hand', 'You do this in that platform', 'A person adds our tags or flips a switch there. The steps are in each brand.']];
function whoSets(brands) {
  const by = new Map();
  for (const b of brands) for (const g of b.groups) for (const r of g.rows) {
    if (!r.how || r.how === 'none' || r.state === 'never' || (r.key === 'creator' && r.state !== 'yes')) continue;
    const m = by.get(r.key) || { r, n: {} }; m.n[r.how] = (m.n[r.how] || 0) + 1; by.set(r.key, m);
  }
  /* per source: brands that show using it, and how many of those have it tracked ("2 of 3" on the chip) */
  for (const m of by.values()) {
    const rs = brands.flatMap(b => b.groups.flatMap(g => g.rows)).filter(r => r.key === m.r.key && !QUIET.includes(r.state));
    m.r = { ...m.r, inUse: rs.length, ok: rs.filter(r => r.state === 'yes' || (r.key === 'meta' && r.state === 'part')).length };
  }
  const of = how => [...by.values()].filter(m => Object.entries(m.n).sort((a, c) => c[1] - a[1])[0][0] === how).map(m => m.r);
  const cols = WHO.map(([how, title, text]) => ({ title, text, rows: of(how) })).filter(c => c.rows.length);
  if (!cols.length) return null;
  return [h('h2', { class: 'ts-who-h' }, 'Who sets each source'), h('p', { class: 'ts-who-p' }, 'Fully tracked means all four columns above, where a brand uses them. Below is every source, and how many of the brands using it are tracked.'), h('section', { class: 'ab-card ts-who', 'aria-label': 'Who sets each source', style: `--cols:${cols.map(c => `minmax(0,${Math.max(1, Math.min(2, c.rows.length / 3)).toFixed(2)}fr)`).join(' ')}` }, cols.map(c => h('div', null,
    h('h3', null, c.title), h('p', null, c.text),
    h('ul', null, c.rows.map(r => h('li', null, mark(r.logo), r.name, h('small', null, r.inUse ? `${r.ok} of ${r.inUse}` : 'no brand yet')))))))];
}

async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('Copied.', { tone: 'good' }); } catch { toast('Could not copy. Select the text and copy it.', { tone: 'bad' }); }
}

function openBrand(b, ctx) {
  const owner = !!(ctx && ctx.session && ctx.session.role === 'owner');
  const may = can(ctx && ctx.session);
  const body = h('div', { class: 'ap-sheet' });
  const all = b.groups.flatMap(g => g.rows);
  const quiet = all.filter(r => QUIET.includes(r.state));
  const jump = key => { const t = body.querySelector(`[data-src="${key}"]`); if (!t) return; t.scrollIntoView({ block: 'center', behavior: 'smooth' }); const d = t.matches('details') ? t : t.querySelector('details'); if (d) d.open = true; t.classList.remove('ts-hi'); void t.offsetWidth; t.classList.add('ts-hi'); };
  const sum = b.todo ? h('div', { class: 'ts-sum', role: 'list', 'aria-label': `${b.todo} to fix` }, h('span', { class: 'k' }, `${b.todo} to fix, in this order`),
    ...b.fixes.map((r, i) => h('button', { type: 'button', role: 'listitem', class: 'ts-fix', onClick: () => jump(r.key) }, h('span', { class: 'n' }, String(i + 1)), mark(r.logo), r.fix, ic('chevron-right'))),
    btn('Start with fix 1', { kind: 'yes', onClick: () => jump(b.fixes[0].key) }))
    : h('div', { class: 'ts-sum' }, h('span', { class: 'k' }, 'Nothing to fix'), h('p', null, 'Every source this brand shows using is tracked.'));
  const groups = b.groups.map(g => ({ ...g, rows: g.rows.filter(r => !QUIET.includes(r.state)) })).filter(g => g.rows.length);
  swap(body, sum,
    ...groups.map(g => h('div', { class: 'ts-grp' }, h('p', { class: 'ap-lab' }, g.label), ...g.rows.map(r => rowView(b, r, { owner, may })))),
    quiet.length ? h('details', { class: 'ts-quiet' },
      h('summary', null, `Not seen or not checked (${quiet.length})`, h('small', null, 'steps inside, if the brand uses them')),
      ...quietRows(b, quiet, { owner, may })) : null);
  return sheet({ title: b.name, sub: [b.todo ? `${b.todo} to fix` : 'Nothing to fix', quiet.length ? `${quiet.length} more not seen on an order` : ''].filter(Boolean).join(', '), body });
}

/* Rows that say the same thing say it once: "Snapchat, Pinterest and Microsoft Ads: <proof>", then each row's steps. */
function quietRows(b, rows, o) {
  const by = new Map();
  for (const r of rows) by.set(r.proof, [...(by.get(r.proof) || []), r]);
  return [...by.values()].flatMap(g => g.length < 2 ? g.map(r => rowView(b, r, o))
    : [h('div', { class: 'ts-grpq' },
      h('div', { class: 'ts-name' }, ...g.map(r => h('span', { 'data-src': r.key }, mark(r.logo), r.name))),
      h('p', { class: 'ts-proof' }, g[0].proof),
      ...g.map(r => h('details', { class: 'ts-more ts-sub' }, h('summary', null, mark(r.logo), `Set up ${r.name}`),
        r.steps ? h('ol', null, r.steps.map(x => h('li', null, x))) : null, r.paste ? paste(r.paste) : null)))]);
}

function rowView(b, r, { owner, may, bare = false }) {
  const side = h('span', { class: 'ts-side' }, r.howWord ? h('span', { class: 'ts-how' }, r.howWord) : null, chip(r.tone, r.word, r.state === 'wait' ? ' dash' : '', true, r.icon));
  const out = h('p', { class: 'ts-note' });
  const act = r.action && may ? actionButton(b, r, owner, out) : null;
  const more = r.steps || r.paste ? h('details', { class: 'ts-more' },
    h('summary', null, r.fix ? 'How to fix it' : r.how === 'hand' ? 'How to set it up' : 'How it works'),
    r.steps ? h('ol', null, r.steps.map(s => h('li', null, s))) : null,
    r.paste ? paste(r.paste) : null,
    r.check ? h('p', { class: 'ts-note' }, r.check) : null) : null;
  return h('div', { class: 'ts-row', 'data-src': r.key },
    h('span', { class: 'ts-name' }, mark(r.logo), r.name), side,
    bare ? null : h('p', { class: 'ts-proof' }, r.proof),
    r.note ? h('p', { class: 'ts-note ts-more' }, r.note) : null,
    act ? h('div', { class: 'ts-more' }, act, out) : null,
    more);
}

/* The app's two buttons, the same writes as the Tags and Pixel tabs. */
function actionButton(b, r, owner, out) {
  if (r.action === 'google') {
    const G = googleStager(b.act, { owner, on: !!b.googleOk, send });
    const holder = h('span');
    const draw = () => swap(holder, button(G.step() === 'apply' ? 'Tag Google links' : 'Check, then add our tags', { size: 'sm', kind: G.step() === 'apply' ? 'primary' : 'secondary', onClick: async () => {
      try {
        if (G.step() === 'apply') {
          if (!(await confirm({ title: 'Add our tags to every Google Ads link?', text: 'Every click on every campaign carries our tracking tags from now on. A campaign with its own tags keeps its own.', yes: 'Tag Google links' }))) return;
          const res = await G.apply(); swap(out, res.summary || 'Done.'); toast('Google links tagged.', { tone: 'good' });
        } else { const res = await G.check(); swap(out, res.summary || 'Checked. Nothing changed yet.'); }
      } catch (e) { say(e); }
      draw();
    } }));
    draw();
    return holder;
  }
  if (r.action === 'pixel') {
    if (!owner) return h('span', { class: 'ts-how' }, 'Only the owner can turn visit tracking on.');
    return button('Turn on visit tracking', { size: 'sm', kind: 'primary', onClick: async () => {
      if (!(await confirm({ title: `Turn on visit tracking for ${b.name}?`, text: 'The pixel starts recording visits on the store right away.', yes: 'Turn on' }))) return;
      try { const j = await pixelSet(b.act, true, { owner, send }); swap(out, j && j.on ? 'Visit tracking is on.' : 'Sent. Read the Pixel tab in a minute.'); toast('Visit tracking on.', { tone: 'good' }); } catch (e) { say(e); }
    } });
  }
  return null;
}

export default {
  title: 'Tracking',
  controls: [],
  async load() {
    const [o, p, s] = await Promise.all([loadOverview().catch(() => ({ brands: [] })), loadPixel().catch(() => ({ brands: [] })), loadSources().catch(() => null)]);
    const ov = overviewRows((o && o.brands) || []);
    const googleOk = new Map(((o && o.brands) || []).map(x => [x.act, !!x.google_ok]));
    const brands = setupBrands(ov, pixelRows((p && p.brands) || []), s);
    for (const b of brands) b.googleOk = googleOk.get(b.act) || false;
    return { brands };
  },
  render(el, ctx, data) {
    abStyle(); apStyle(); style();
    setupPage(el, ctx, data);
  },
};
