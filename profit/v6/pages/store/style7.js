/* Store pages on v7: the few page-level layout rules the kit does not carry (the page column, the tile row, the
   two-across pairs, the quiet note lines, the page preview in a sheet). Tokens from v7-system.css only. */
import { addStyles } from '../../kit.js';
import { h } from '../../kit/v7-dom.js';

const CSS = `
.l7.st7 { display: flex; flex-direction: column; gap: var(--gap); min-width: 0; padding-top: 8px; }
.st7 .l7-hero-n { padding-right: 12px; }
.st7-say { margin: 0 12px 16px; max-width: 62ch; font-size: var(--t2); line-height: 1.5; color: var(--ink-2); }
.st7 > .st7-say { margin: -16px 0 0; }
.st7-scope { margin: 12px 12px 0; font-size: var(--t1); color: var(--muted); }
.st7-note { margin: 16px 0 0; font-size: var(--t1); line-height: 1.5; color: var(--muted); }
.st7-note.off { color: var(--ink-2); }
.st7-pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--gap); min-width: 0; }
.st7-pair.one { grid-template-columns: minmax(0, 1fr); }
.st7-half { min-width: 0; }
.st7-fig { display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px 12px; margin: 4px 0 12px; }
.st7-figN { font-size: var(--t4); }
.st7-main { min-width: 0; }
.st7-tiles { display: grid; grid-template-columns: repeat(var(--n, 4), minmax(0, 1fr)); }
.st7-h3, .l7-sheet .st7-sheet .st7-h3 { margin: 28px 0 8px; font-size: var(--t2); font-weight: 600; color: var(--ink); }
.st7-link { display: inline-flex; align-items: center; gap: 8px; margin: 12px 0 4px; min-height: var(--ctl-md); font-size: var(--t2); font-weight: 600; color: var(--ink); text-decoration: underline; text-underline-offset: 3px; }
.st7-prev { display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 16px; align-items: start; }
.st7-prev img { width: 100%; aspect-ratio: 1.91 / 1; object-fit: cover; border-radius: var(--r2); border: 1px solid var(--line); background: var(--surface-2, var(--line)); display: block; }
.st7-prev h4 { margin: 0 0 4px; font-size: var(--t2); font-weight: 600; line-height: 1.35; }
.st7-prev p { margin: 0; font-size: var(--t1); color: var(--muted); overflow-wrap: anywhere; }
.st7-goto { margin: 0; font-size: var(--t2); color: var(--ink-2); }
.st7-goto a { color: var(--ink); font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
/* the Store question (every Store page) and the page's own part of it */
/* the page grid: 12 columns, cards span by what their data holds (DESIGN.md 5i) */
.st7-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: var(--gap); align-items: start; min-width: 0; }
.st7-grid > * { min-width: 0; }
.st7-w12 { grid-column: span 12; } .st7-w8 { grid-column: span 8; } .st7-w7 { grid-column: span 7; } .st7-w6 { grid-column: span 6; } .st7-w5 { grid-column: span 5; } .st7-w4 { grid-column: span 4; }
.st7-grid.stretch { align-items: stretch; }
/* Website: the page list and the open page side by side */
/* a laptop has no room for a third of the page: the two halves, or one under the other (kit/rows7.js) */
@media (min-width: 1001px) and (max-width: 1240px) { .st7-web > .st7-w8 { grid-column: span 7; } .st7-web > .st7-w4 { grid-column: span 5; } }
.st7-detail { position: sticky; top: 16px; }
.st7-detail .st7-sheet { padding: 0 12px 4px; }
.st7 .l7-rank-r.on { background: var(--selected); border-radius: var(--r2); }
/* Fix this first: the page's ember moment, its own card */
.st7 .st7-fix > :not(.l7-card-h) { margin-left: 12px; margin-right: 12px; }
.st7 .l7-card.st7-fix > p { margin-left: 12px; margin-right: 12px; padding-left: 0; padding-right: 0; }
.st7 .st7-fix-p { font-size: var(--t2); line-height: 1.5; color: var(--ink); max-width: 46ch; }
.st7 button.st7-link { all: unset; display: inline-flex; align-items: center; min-height: var(--ctl-md); margin-top: 8px; font-size: var(--t2); font-weight: 600; color: var(--ink); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
/* Store line charts: ink, not ember (ember marks the one thing to act on) */
.st7 .l7-hstats { margin-top: 8px; }
/* Conversion by day: the line alone, no filled area on a 0 to 3% axis */
.st7-cday .l7-hsv .sa { display: none; }
@media (min-width: 1001px) { .st7-cday > .l7-withtbl { flex: 1 1 auto; } .st7-cday > .l7-withtbl > .l7-view:has(.l7-linec) { flex: 1 1 auto; display: grid; } .st7-cday .l7-linec { height: auto; min-height: 240px; } }
/* Website: plain signed change under a tile; the list and the open page share one height */
.st7-web { align-items: start; }
/* Products: Turn off the ads of a product with no stock */
.st7-pause { margin: 0 0 16px; padding: 16px; border-radius: var(--r2); background: var(--sunk); box-shadow: var(--sh-sunk); }
.st7-pause p { font-size: var(--t2); line-height: 1.5; color: var(--ink); }
.st7-pause-a { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin-top: 8px; }
.st7-pause-q { font-size: var(--t2); color: var(--ink-2); }
.st7-low li { display: flex; flex-direction: column; align-items: flex-start; }
.st7-low li > .l7-btn { margin: 0 0 8px 12px; }
/* Products: What moved, two lists in one card */
.st7-mv2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; }
.st7-mvh h3 { margin: 0 12px 4px; font-size: var(--t2); font-weight: 600; color: var(--muted); }
.st7-mvbar { grid-column: 1 / -1; margin-top: 8px; }
/* Products: a mover's line */
.st7-mv { list-style: none; margin: 0; padding: 0; }
.st7-mv li + li { border-top: 1px solid var(--line); }
.st7-mv li > button:not(.l7-btn) { all: unset; box-sizing: border-box; width: 100%; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 2px 12px; padding: 8px 12px; min-height: var(--hit); cursor: pointer; border: 0; border-radius: var(--r2); }
.st7-mv li > button:not(.l7-btn):hover { background: color-mix(in oklab, var(--ink) 4%, transparent); }
.st7-mv b { font-size: var(--t2); font-weight: 600; color: var(--ink); }
.st7-mv small { grid-column: 1; font-size: var(--t1); color: var(--muted); }
.st7-mv .l7-state { grid-row: 1 / span 2; grid-column: 2; align-self: center; }
.st7 .st7-who .l7-splits > div + div { margin-top: 16px; }
/* review 12-05: kv well needs air around it in the open-page panel */
.st7-detail .l7-kv { margin: 0 0 4px; } .st7-h3.gap { margin-top: 24px; }
@media (max-width: 1000px) { .st7-grid > [class*='st7-w'] { grid-column: span 12; } .st7-detail { display: none; } .st7-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } .st7 .l7-hstats { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 767px) {
  .st7-pair { grid-template-columns: minmax(0, 1fr); }
  .st7-tiles > :last-child:nth-child(odd) { grid-column: 1 / -1; }
  .st7-prev { grid-template-columns: minmax(0, 1fr); }
  .st7-mv2 { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .st7-say { margin: 0 12px 12px; }
  .st7 > .st7-say { margin: -8px 0 0; }
  .st7 .l7-hstat .l7-state { font-size: var(--t1); align-items: flex-start; padding: 4px 8px 4px 8px; line-height: 1.35; }
  .st7 .l7-hstat .l7-state .ic { width: 14px; height: 14px; margin-top: 1px; flex: none; }
}
`;
export const addStore7Css = () => addStyles('store-pages-v7', CSS);

/** Each Store tab names its own question (DESIGN.md 5i: every page names its question; one line shared by four tabs
    said nothing about the tab you were on, review 2026-12-06). */
const ASK = {
  sales: 'How much is the shop selling, and which way is it going?',
  products: 'What sells, what is rising, and what is running out?',
  website: 'Which pages turn visits into orders?',
  funnel: 'Where do visitors drop before they buy?',
};
export const storeAsk = tab => h('div', { class: 'l7-ask st7-ask' }, h('b', null, ASK[tab] || 'Is the shop selling, and what is selling?'));

