/* Customers pages on v7 (value7.js, overlap7.js): the few page-level layout rules the kit does not carry. The page
   grid is 12 columns and cards span by what their data holds (DESIGN.md 5i). Tokens from v7-system.css only. */
import { addStyles } from '../../kit.js';
import { h } from '../../kit/v7-dom.js';

const CSS = `
.l7.cu7 { display: flex; flex-direction: column; gap: var(--gap); min-width: 0; padding-top: 8px; }
.cu7-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: var(--gap); align-items: start; min-width: 0; }
.cu7-grid > * { min-width: 0; }
.cu7-w12 { grid-column: span 12; } .cu7-w7 { grid-column: span 7; } .cu7-w5 { grid-column: span 5; } .cu7-w6 { grid-column: span 6; }
.cu7-grid.stretch { align-items: stretch; }
.cu7-venn { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 32px; align-items: center; }
.cu7-venn:has(> :only-child) { grid-template-columns: minmax(0, 1fr); }
@media (max-width: 1000px) { .cu7-venn { grid-template-columns: minmax(0, 1fr); gap: 20px; } }
.cu7-tiles { grid-template-columns: repeat(var(--n, 4), minmax(0, 1fr)); }
.cu7-say { margin: 0 0 16px; max-width: 64ch; font-size: var(--t2); line-height: 1.5; color: var(--ink-2); }
.cu7-note { margin: 12px 0 0; max-width: 72ch; font-size: var(--t1); line-height: 1.5; color: var(--muted); }
/* worth vs cost: the answer figure and its two parts beside the chart */
.cu7-worth, .cu7-ctl, .cu7-pick, .cu7-ideas, .cu7-acts { padding-left: 12px; padding-right: 12px; }
.cu7-worth { display: grid; grid-template-columns: minmax(220px, 4fr) minmax(0, 8fr); gap: 24px; align-items: start; }
.cu7-fig { align-self: center; }
.cu7-under { display: grid; gap: 8px; }
.cu7-pay { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; font-size: var(--t1); color: var(--muted); }
.cu7-parts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 8px; }
.cu7-parts > div { display: flex; flex-direction: column; gap: 2px; }
.cu7-parts span { font-size: var(--t1); color: var(--muted); }
.cu7-parts b { font-size: var(--t2); font-weight: 600; color: var(--ink); }
/* the controls row above a chart: a switch and chips, wrapping */
.cu7-ctl { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin: 0 0 12px; }
.cu7-ctl .cu7-lbl { font-size: var(--t1); color: var(--muted); }
@media (max-width: 360px) { .cu7-ctl .l7-segc button { padding: 0 8px; font-size: var(--t1); } }  /* "The order before / The first order" ran off a 320 phone */
.cu7-note.cu7-axis { text-align: center; margin: 4px auto 0; max-width: none; }
.cu7-pick { display: flex; flex-wrap: wrap; gap: 8px 12px; margin: 0 0 12px; }
.cu7-pick { align-items: flex-end; }
.cu7-field { display: flex; flex-direction: column; gap: 8px; }
.cu7-pick label { font-size: var(--t1); font-weight: 600; color: var(--muted); }
/* what to offer next */
.cu7-ideas { list-style: none; margin: 0; padding: 0 12px; display: grid; }
.cu7-ideas { gap: 0; }
.cu7-ideas li { padding: 12px 0; border-top: 1px solid var(--line); }
.cu7-ideas li:first-child { border-top: 0; padding-top: 4px; }
.cu7-ideas b { display: block; font-size: var(--t2); font-weight: 600; line-height: 1.4; color: var(--ink); }
.cu7-ideas small { display: block; margin-top: 4px; font-size: var(--t1); line-height: 1.45; color: var(--ink-2); }
.cu7-ideas em { display: inline-block; margin-bottom: 4px; font-style: normal; font-size: var(--t1); font-weight: 600; letter-spacing: .02em; color: var(--muted); }
.cu7-acts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
/* path names are the answer: let them wrap, never cut */
.cu7 .l7-rank-l b { white-space: normal; overflow: visible; text-overflow: clip; }
@media (max-width: 1000px) {
  .cu7-grid > [class*='cu7-w'] { grid-column: span 12; }
  .cu7-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .cu7-worth { grid-template-columns: minmax(0, 1fr); gap: 16px; } .cu7-worth .l7-bars { padding-inline: 0; }
}
@media (max-width: 767px) {
  .cu7-tiles > :last-child:nth-child(odd) { grid-column: 1 / -1; }
}
`;
export const addCu7Css = () => addStyles('customers-pages-v7', CSS);

/** The page's one question and this tab's part of it (DESIGN.md 5i: every page names its question). */
const PART = {
  value: 'Do new customers pay back what it costs to win them, and when do they buy again?',
  overlap: 'Which ad channels share the same buyers, and how much do they double count?',
};
export const cuAsk = tab => h('div', { class: 'l7-ask cu7-ask' }, h('b', null, PART[tab] || ''));
