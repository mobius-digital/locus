/* #/design: the brand board. One page that says how the app looks: color, type, corners, buttons, spacing, a chart,
   a number, the three surfaces, motion and the icons. Every sample is a real part (kit/v7.js) or a live token, so the
   board cannot drift from the app. The rules are in profit/DESIGN.md. Every part is on #/kit, every chart on #/gallery.
   No API and no metrics.js: the numbers are one made-up week.
   In the address, for pictures: theme=dark, w=1024 or w=390 (drawn in a frame that wide), motion=reduced, and
   promo=1, the marketing render of sales by hour (promo.js). */

import { h, swap, addStyles } from '../../kit.js';
import { svgNode, ic } from '../../kit/v7-dom.js';
import * as K from '../../kit/v7.js';
import { ICON_NAMES, SOURCE_IDS, sourceLogo, sourceName, TILE_MARK } from '../../icons.js';
import { APP_NAME, AI_NAME } from '../../config.js';
import { numText } from '../../kit/number.js';
import { fmtValue } from '../../fmt.js';
import { promoView } from './promo.js';
import { DESIGN_CSS } from './style.js';
import { newLookOnly } from '../kit/newlook.js';

const qs = () => { const p = new URLSearchParams(location.search); const hq = location.hash.split('?')[1]; if (hq) new URLSearchParams(hq).forEach((v, k) => p.set(k, v)); return p; };
const usd = v => numText(v, 'money').replace(/\.00$/, ''), cents = v => numText(v, 'money_precise'), times = v => numText(v, 'ratio');

/* ---------- the settings row ---------- */
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  const meta = document.querySelector('meta[name="theme-color"]:not([media])') || document.head.appendChild(h('meta', { name: 'theme-color' }));
  meta.content = getComputedStyle(document.body).backgroundColor;
}
function applyMotion(on) { if (on) document.documentElement.dataset.motion = 'reduced'; else delete document.documentElement.dataset.motion; }
/* theme= and w= stay in the address, so a reload or a shared link opens the same board */
function keepInUrl(key, val, dflt) {
  try { const p = new URLSearchParams(location.search); if (val == null || val === dflt) p.delete(key); else p.set(key, val); const q = p.toString(); history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '') + location.hash); } catch {}
}
function settings(st, redraw) {
  return h('div', { class: 'ds7-bar', role: 'toolbar', 'aria-label': 'Design sheet settings' },
    K.seg({ label: 'Theme', value: st.theme, items: [{ id: 'light', label: 'Light' }, { id: 'dark', label: 'Dark' }], onChange: t => { st.theme = t; applyTheme(t); keepInUrl('theme', t); redraw(); } }),
    qs().get('frame') === '1' ? null : K.seg({ label: 'Width', value: st.w, items: [{ id: '1440', label: 'Desktop' }, { id: '1024', label: 'Laptop' }, { id: '390', label: 'Phone' }], onChange: w => { st.w = w; keepInUrl('w', w, '1440'); redraw(); } }),
    h('span', { class: 'ds7-sw1' }, K.switch7({ label: 'Reduced motion', on: st.reduced, onChange: v => { st.reduced = v; applyMotion(v); } }), 'Reduced motion'),
    h('nav', { class: 'ds7-more', 'aria-label': 'More' }, h('a', { class: 'l7-btn', href: '#/kit' }, 'Every part'), h('a', { class: 'l7-btn', href: '#/gallery' }, 'Every chart')));
}

/* ---------- color ---------- */
/** The color a token lands as, over the card it sits on, as a hex. A canvas reads any color the browser can. */
function hexOf(token, host) {
  const probe = h('i', { style: { display: 'none' } }); host.append(probe);
  const read = v => { probe.style.color = v; return getComputedStyle(probe).color; };
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  c.canvas.width = c.canvas.height = 1;
  for (const v of ['var(--surface)', token]) { c.fillStyle = read(v); c.fillRect(0, 0, 1, 1); }
  probe.remove();
  return '#' + [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
}
const COLORS = [
  ['Ember', `The main button, ${AI_NAME}, the hero glow and the best bar. Nothing else.`, [['--ember-hi', 'Light end'], ['--ember', 'Ember'], ['--ember-lo', 'Dark end'], ['--on-ember', 'Words on it']]],
  ['Surfaces', 'Warm white by day, charcoal by night.', [['--ground-b', 'Page'], ['--surface', 'Card'], ['--tile-b', 'Tile'], ['--sunk', 'Well']]],
  ['Ink', 'Every number, every line, every picked chip.', [['--ink', 'Ink'], ['--ink-2', 'Reading'], ['--muted', 'Labels'], ['--before', 'Days before']]],
  ['Goals', 'A goal met or missed, money lost, or something broken. Always with a word.', [['--good', 'Good'], ['--good-bg', 'Behind good'], ['--bad', 'Bad'], ['--bad-bg', 'Behind bad']]],
  ['Platforms', 'Money split by platform, and only that.', [[K.PLATFORM.meta, 'Meta'], [K.PLATFORM.google, 'Google'], [K.PLATFORM.email, 'Email and SMS'], [K.PLATFORM.direct, 'Direct'], [K.PLATFORM.amazon, 'Amazon'], ['--tts', 'TikTok Shop'], [K.PLATFORM.tiktok, 'TikTok ads']]],
];
function swatch([token, name]) {
  const color = token.startsWith('--') ? `var(${token})` : token, hex = h('small', null, '');
  const el = h('li', null, h('i', { style: { background: color } }), h('b', null, name), hex);
  requestAnimationFrame(() => { hex.textContent = hexOf(color, el); });
  return el;
}
function colorCard() {
  const c = K.card({ title: 'Color', sub: 'Orange marks one thing in a card: the button to press or the win. Everything else is ink on a quiet ground.', cls: 'ds7-color' });
  c.append(h('div', { class: 'ds7-colors' }, COLORS.map(([name, job, list]) => h('section', { class: 'ds7-cset', style: { '--n': String(list.length) } }, h('h3', null, name), h('ul', null, list.map(swatch)), h('p', null, job)))));
  return c;
}

/* ---------- the mark and the two faces ---------- */
function markCard() {
  const c = K.card({ title: 'The mark and the two faces', sub: 'Bricolage Grotesque for titles and numbers. Onest for everything you read.', cls: 'ds7-mark' });
  c.append(h('div', { class: 'ds7-logo' }, h('span', { class: 'ds7-tile' }, svgNode(TILE_MARK)), h('b', null, APP_NAME)),
    ...[['d', 'Bricolage Grotesque'], ['', 'Onest']].map(([cls, name]) => h('div', { class: 'ds7-face ' + cls }, h('span', { class: 'l7-lbl' }, name), h('b', null, 'Aa Bb Cc'), h('p', null, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'), h('p', null, '$0123456789 x % +'))));
  return c;
}

/* ---------- type: six sizes ---------- */
const TYPE = [
  ['--t6', '64 to 104', '52 to 72', 'The one big number, once a page', '$90,500', 'd'],
  ['--t5', '44', '34', 'One number in a card', '3.62x', 'd'],
  ['--t4', '28', '24', 'The page title, a number in a tile', 'Store sales', 'd'],
  ['--t3', '18', '18', 'A card’s title', 'Sales by day', 'd'],
  ['--t2', '14', '14', 'Reading, tables, buttons', 'Saturday was the best day of the week.', ''],
  ['--t1', '12', '12', 'Labels, axis, a pill', 'Nov 21 to 27', ''],
];
function typeCard() {
  const c = K.card({ title: 'Type', sub: 'Six sizes and no others. A field on a phone is 16, so the page does not zoom.' });
  c.append(h('ol', { class: 'ds7-type' }, TYPE.map(([t, d, p, job, say, face]) => h('li', null,
    h('span', { class: 'say ' + face, style: { fontSize: `var(${t})` } }, say),
    h('span', { class: 'of' }, h('b', null, d + (p !== d ? ', phone ' + p : '')), job)))));
  return c;
}

/* ---------- corners: three and a pill ---------- */
function cornersCard() {
  const c = K.card({ title: 'Corners', sub: 'Three corners and a pill. The smaller the thing, the smaller its corner.' });
  c.append(h('ul', { class: 'ds7-cor' }, [['--r1', '12', 'What stands on the page', 'Card, sheet, menu, pop-up'], ['--r2', '8', 'What sits inside one', 'Tile, field, picture, menu row'],
    ['--r3', '4', 'A mark', 'Bar, checkbox, swatch, table cell'], ['--pill', 'Pill', 'What you press or read as a label', 'Button, chip, switch, state']].map(([t, n, what, list]) => h('li', null,
      h('i', { 'aria-hidden': 'true', style: { borderRadius: `var(${t})` } }), h('b', { class: 'l7-num' }, n), h('span', null, what, h('small', null, list))))));
  return c;
}

/* ---------- buttons and controls ---------- */
const line = (label, ...kids) => h('div', { class: 'ds7-line' }, h('span', { class: 'l7-lbl' }, label), h('div', null, ...kids));
function buttonsCard() {
  const c = K.card({ title: 'Buttons and controls', sub: 'One ember button in a card, the rest white. What is picked is ink, never orange. 36px tall, 44px on a phone.' });
  const chips = ['All', 'Meta', 'Google'].map((t, i) => K.chip(t, { on: i === 0, count: [12, 8, 4][i], onClick: b => { chips.forEach(x => x.setAttribute('aria-pressed', String(x === b))); } }));
  c.append(
    line('Buttons', K.btn('Raise budget', { kind: 'yes' }), K.btn('See the ads'), K.btn('Not now', { kind: 'quiet' }), K.btn('', { kind: 'ico', icon: 'more', aria: 'More' }), K.btn('Saved', { disabled: true })),
    line('Chips', ...chips),
    line('Switches', K.seg({ items: ['Day', 'Week', 'Month'], value: 'Day', label: 'Group by' }), K.switch7({ on: true, label: 'Show the days before' })),
    line('Fields', h('div', { class: 'ds7-fields' }, K.field({ label: 'Daily budget', value: '$250' }).el, K.field({ label: 'Compare to', type: 'select', value: 'before', options: [{ value: 'before', label: 'The days before' }, { value: 'year', label: 'Last year' }] }).el)),
    line('States', K.stateChip('good', 'Above goal'), K.stateChip('bad', 'Below goal'), K.stateChip('good', 'Under goal'), K.stateChip('bad', 'Over goal'), K.stateChip(null, 'Learning')));
  return c;
}

/* ---------- spacing ---------- */
function spacingCard() {
  const c = K.card({ title: 'Spacing', sub: 'Steps of 4, nothing in between.' });
  c.append(h('ul', { class: 'ds7-sp' }, [[1, 4], [2, 8], [3, 12], [4, 16], [5, 20], [6, 24], [8, 32], [10, 40]].map(([k, n]) => h('li', null, h('i', { style: { width: `var(--sp-${k})`, height: `var(--sp-${k})` } }), h('b', null, String(n))))),
    h('ul', { class: 'ds7-facts' }, [['Inside a card', 24], ['Between cards', '24px, phone 16'], ['Inside a tile', 16], ['Between two buttons', 8], ['Between a label and its number', 8]].map(([a, b]) => h('li', null, h('span', null, a), h('b', null, typeof b === 'number' ? b + 'px' : b)))));
  return c;
}

/* ---------- a chart and a number (one made-up week) ---------- */
const DAYS = ['Nov 21', 'Nov 22', 'Nov 23', 'Nov 24', 'Nov 25', 'Nov 26', 'Nov 27'], SALES = [10200, 11450, 9800, 12650, 13100, 14900, 18400], BEFORE = [9152, 10273, 8793, 11350, 11754, 13369, 16509];
function chartCard() {
  const c = K.card({ title: 'A chart', win: 'Nov 21 to 27', sub: 'Gray bars, and ember on the one best day. The days before are a dashed line. Every chart can be a table.' });
  c.append(K.withTable(K.barChart({
    points: DAYS.map((d, i) => ({ label: d, value: SALES[i], prev: BEFORE[i], tip: { t: d, v: usd(SALES[i]), s: 'Store sales. ' + usd(BEFORE[i]) + ' a week before' } })),
    axis: v => fmtValue(v, 'money', { compact: true }), height: 240,
    legend: [h('span', null, h('i', { class: 'sw' }), 'Store sales'), h('span', null, h('i', { class: 'sb' }), 'Best day'), h('span', null, h('i', { class: 'ds' }), 'The week before')],
  }), { cols: [{ key: 'day', label: 'Day' }, { key: 'sales', label: 'Store sales', num: true, fmt: usd }, { key: 'prev', label: 'The week before', num: true, fmt: usd }], rows: DAYS.map((day, i) => ({ day, sales: SALES[i], prev: BEFORE[i] })) }));
  return c;
}
function numberCard() {
  const c = K.card({ title: 'A number', win: 'Nov 21 to 27', sub: 'Numbers are ink. Against a goal they turn green or red, with an arrow and the word.' });
  const rows = [['Store MER', 3.62, 2.6, times, false], ['Cost per new customer', 39.81, 45, cents, true], ['TikTok ROAS', 1.86, 2.5, times, false], ['TikTok cost per sale', 41.2, 32, cents, true]];
  c.append(h('div', { class: 'ds7-one' }, h('span', { class: 'l7-lbl' }, 'Store sales'), K.fig(90500, usd), K.vsLine(90500, 81200, { fmt: usd, word: 'the week before' })),
    K.table7({ caption: 'Four numbers against their goal', cols: [{ key: 'name', label: 'Number' }, { key: 'now', label: 'Now', num: true, keep: true, fmt: v => v }, { key: 'goal', label: 'Goal', num: true, keep: true }],
      rows: rows.map(([name, v, goal, f, low]) => ({ name, now: K.goalCell(f(v), (low ? v <= goal : v >= goal) ? 'good' : 'bad', low), goal: f(goal) })) }));
  return c;
}

/* ---------- three surfaces ---------- */
function surfaceCard() {
  const c = K.card({ title: 'Three surfaces', sub: 'A card stands on the page. A tile and a well sit inside it. A card never holds a card.' });
  c.append(h('div', { class: 'l7-tiles ds7-surf' },
    K.tile({ label: 'A tile is raised', value: 25000, fmt: usd, win: 'It holds one number' }), K.tile({ label: 'Orders', value: 1039, fmt: v => numText(v, 'count'), win: 'Tiles in a row are one size' }),
    h('div', { class: 'ds7-wellbox' }, h('span', { class: 'l7-lbl' }, 'A well is sunk: it holds a chart, a picture or a list'),
      K.stackBar({ label: 'Ad spend by platform', fmt: usd, parts: [{ label: 'Meta', value: 19800, color: K.channelColor('meta') }, { label: 'Google', value: 4800, color: K.channelColor('google') }, { label: 'Other ads', value: 400, color: K.channelColor('other') }] }))));
  return c;
}

/* ---------- motion ---------- */
function motionCard() {
  const c = K.card({ title: 'Motion', sub: 'Short, and it starts where your finger is. Press one to see it.' });
  c.append(h('ul', { class: 'ds7-mo' }, [['press', 'Press', '100', 'A button gives under your finger'], ['fast', 'Menu', '180', 'Opens from its button, closes in 126'], ['sheet', 'Sheet', '260', 'Slides in from the edge, closes in 182'], ['grow', 'Bars', '900', 'Grow from zero the first time you see them']].map(([id, name, ms, say]) => {
    const b = h('button', { type: 'button', class: 'ds7-mob m-' + id, 'aria-label': 'Play ' + name + ', ' + ms + ' milliseconds', onClick: () => { b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); } }, h('b', null, name), h('span', null, say), h('em', null, ms + ' ms'), h('i', { 'aria-hidden': 'true' }, h('u')));
    return h('li', null, b);
  })));
  return c;
}

/* ---------- icons ---------- */
function iconsCard() {
  const c = K.card({ title: 'Icons and logos', win: ICON_NAMES.length + ' icons, ' + SOURCE_IDS.length + ' logos', sub: 'Icons are thin lines in ink. A platform is always its own logo beside its name.' });
  c.append(h('ul', { class: 'ds7-ico' }, ICON_NAMES.map(n => h('li', null, ic(n), h('span', null, n)))), h('ul', { class: 'ds7-ico logos' }, SOURCE_IDS.map(id => h('li', null, svgNode(sourceLogo(id, 20)), h('span', null, sourceName(id))))));
  return c;
}

const board = () => h('div', { class: 'ds7-grid' }, markCard(), colorCard(), typeCard(), cornersCard(), buttonsCard(), spacingCard(), chartCard(), numberCard(), surfaceCard(), motionCard(), iconsCard());

export default {
  title: 'Design sheet',
  controls: [],
  async load() { return null; },
  render(el) {
    addStyles('design-css', DESIGN_CSS);
    const q = qs();
    if (q.get('promo') === '1') { if (q.get('theme')) applyTheme(q.get('theme')); swap(el, promoView()); return; }
    const old = newLookOnly();
    if (old) { el.append(old); return; }
    const root = document.documentElement;
    const st = { theme: q.get('theme') || root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'), w: q.get('frame') !== '1' && ['1024', '390'].includes(q.get('w')) ? q.get('w') : '1440', reduced: q.get('motion') === 'reduced' || root.dataset.motion === 'reduced' };
    applyTheme(st.theme); applyMotion(st.reduced);
    const host = h('div');
    const draw = () => {
      if (st.w === '1440') return swap(host, board());
      const p = new URLSearchParams(location.search); p.set('frame', '1'); p.set('theme', st.theme); p.delete('w'); if (st.reduced) p.set('motion', 'reduced');
      swap(host, h('div', { class: 'ds7-frame' }, h('iframe', { title: 'Design sheet at ' + st.w + ' wide', src: location.pathname + '?' + p + location.hash, style: { width: st.w + 'px' } })));
    };
    swap(el, h('div', { class: 'l7 ds7' }, settings(st, draw), host));
    draw();
  },
};
