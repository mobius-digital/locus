/* The styles of parts7.js and the approval screen's client view: tokens from v7-system.css only. */
import { addStyles } from '../../kit.js';

const CSS = `
.wr7-big > .l7-card-h h2 { font-size: var(--t4); letter-spacing: -.02em; line-height: 1.15; }
.wr7-ls { list-style: none; margin: 0; padding: 0 12px; }
.wr7-l { display: grid; grid-template-columns: 144px minmax(0, 1.15fr) minmax(0, 1fr); gap: 28px; padding: 24px 0; border-top: 1px solid var(--line); align-items: center; }
.wr7-l.plain, .wr7-l.nodo { grid-template-columns: 144px minmax(0, 1fr); } .wr7-l.plain { grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); }
.wr7-l:first-child { border-top: 0; padding-top: 12px; } .wr7-l:last-child { padding-bottom: 12px; }
.wr7-pic { position: relative; display: grid; width: 100%; aspect-ratio: 4/5; padding: 0; border: 1px solid transparent; border-radius: var(--r2); overflow: hidden; background: linear-gradient(180deg, var(--tile-a), var(--tile-b)); color: var(--ink); font: inherit; text-align: left; box-shadow: var(--sh-tile); }
button.wr7-pic { cursor: pointer; transition: filter var(--d-fast, .18s) ease, transform var(--d-press, .12s) ease; } button.wr7-pic:active { transform: scale(.97); } button.wr7-pic:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }
@media (hover: hover) { button.wr7-pic:hover { filter: brightness(1.06); } }
.wr7-pic img { width: 100%; height: 100%; object-fit: cover; display: block; }
.wr7-pic-t { padding: 14px; font: 600 14px/1.35 var(--sans); overflow: hidden; }
.wr7-pic-o { position: absolute; right: 8px; top: 8px; padding: 3px 10px; border-radius: var(--pill); background: rgba(0, 0, 0, .66); color: #fff; font: 600 12px/1.5 var(--sans); }
.wr7-pic.num { aspect-ratio: auto; min-height: 0; align-self: start; overflow: visible; align-content: center; gap: 6px; padding: 14px; } .wr7-pic.num .l7-num { font: 800 var(--t5)/1 var(--display); letter-spacing: -.03em; overflow-wrap: anywhere; } .wr7-pic.num small { font-size: 14px; line-height: 1.35; color: var(--ink-2); }
.wr7-w { display: grid; gap: 6px; min-width: 0; }
.wr7-l h3 { margin: 0; font: 700 var(--t3)/1.3 var(--display); letter-spacing: -.01em; color: var(--ink); text-wrap: balance; }
.wr7-l p { margin: 0; font-size: 16px; line-height: 1.5; color: var(--ink-2); text-wrap: pretty; }
.wr7-l .wr7-m { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 8px; margin-top: 6px; font-size: 14px; } .wr7-m .l7-num { font: 700 var(--t4)/1.1 var(--display); letter-spacing: -.02em; color: var(--ink); }
.wr7-do { display: grid; gap: 4px; padding: 16px 18px; border-radius: var(--r2); background: linear-gradient(180deg, var(--tile-a), var(--tile-b)); box-shadow: var(--sh-tile); } .wr7-do b { font-size: 14px; font-weight: 600; color: var(--ink); }
/* the plan's week: seven days, a step's number on each day it names */
.wr7-week { list-style: none; margin: 4px 12px 20px; padding: 0; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; }
.wr7-week li { display: grid; justify-items: center; align-content: start; gap: 4px; min-height: 104px; padding: 12px 2px; border-radius: var(--r2); border: 1px dashed var(--line); color: var(--muted); }
.wr7-week small { font-size: 12px; font-weight: 600; } .wr7-week .l7-num { font: 700 var(--t3)/1.2 var(--display); color: inherit; }
.wr7-week li.on { border: 1px solid transparent; background: linear-gradient(180deg, var(--tile-a), var(--tile-b)); box-shadow: var(--sh-tile); color: var(--ink); }
.wr7-big:has(.wr7-plan li:nth-child(1):hover) .wr7-week li[data-n~='1'],
.wr7-big:has(.wr7-plan li:nth-child(2):hover) .wr7-week li[data-n~='2'],
.wr7-big:has(.wr7-plan li:nth-child(3):hover) .wr7-week li[data-n~='3'],
.wr7-big:has(.wr7-plan li:nth-child(4):hover) .wr7-week li[data-n~='4'],
.wr7-big:has(.wr7-plan li:nth-child(5):hover) .wr7-week li[data-n~='5'],
.wr7-big:has(.wr7-plan li:nth-child(6):hover) .wr7-week li[data-n~='6'] { background: var(--chipon-bg, var(--ink)); color: var(--chipon-ink, var(--surface)); } .wr7-week li { transition: background var(--d-fast, .18s) ease, color var(--d-fast, .18s) ease; }
.wr7-dots { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; margin-top: 4px; }
.wr7-no { display: inline-grid; place-items: center; min-width: 24px; height: 24px; padding: 0 6px; border-radius: var(--pill); background: var(--chipon-bg, var(--ink)); color: var(--chipon-ink, var(--surface)); border: 1px solid transparent; font: 600 14px/1 var(--sans); font-variant-numeric: tabular-nums; }
.wr7-plan { margin: 0; padding: 0 12px 8px; list-style: none; display: grid; gap: 16px; }
.wr7-plan li { display: grid; grid-template-columns: 24px minmax(0, 1fr); column-gap: 14px; align-items: start; } .wr7-plan .wr7-no { grid-row: span 2; }
.wr7-plan b { font-size: 16px; font-weight: 600; line-height: 1.5; color: var(--ink); } .wr7-plan span { grid-column: 2; font-size: 14px; line-height: 1.5; color: var(--ink-2); }
/* what we need: the one card in ink, so it is the second thing seen */
.l7 .l7-card.wr7-need { background: var(--act-bg); color: var(--act-ink); } .wr7-need > .l7-card-h h2 { color: var(--act-ink); }
.wr7-asks { list-style: none; margin: 0; padding: 0 12px; display: grid; } .wr7-asks li { display: grid; gap: 4px; padding: 16px 0; border-top: 1px solid color-mix(in oklab, var(--act-ink) 22%, transparent); } .wr7-asks li:first-child { border-top: 0; padding-top: 8px; }
.wr7-asks b { font: 600 var(--t3)/1.35 var(--display); color: var(--act-ink); text-wrap: balance; } .wr7-asks span, .wr7-how { font-size: 16px; line-height: 1.5; color: color-mix(in oklab, var(--act-ink) 82%, transparent); } .l7-card.wr7-need > .wr7-how { margin: auto 0 8px; padding: 14px 12px 0; font-size: 14px; }
.wr7-need { display: flex; flex-direction: column; }
.wr7-said { list-style: none; margin: 0; padding: 0 12px 8px; display: grid; }
.wr7-said li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 12px; align-items: start; padding: 14px 0; border-top: 1px solid var(--line); } .wr7-said li:first-child { border-top: 0; padding-top: 8px; }
.wr7-said b { font-size: 16px; font-weight: 600; line-height: 1.5; color: var(--ink); } .wr7-note { grid-column: 1; font-size: 14px; line-height: 1.5; color: var(--ink-2); }
.wr7-ad { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 24px; align-items: start; } .wr7-ad.no { grid-template-columns: minmax(0, 1fr); }
.wr7-ad-side { display: grid; gap: 14px; min-width: 0; } .wr7-ad-side .l7-shs { margin: 0; } .wr7-ad-side .l7-sgrid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .wr7-ad-side > .l7-wn { padding: 0; } .wr7-src { margin: 12px 0 0; font-size: 12px; line-height: 1.5; color: var(--muted); }
.wr7-ad-pic { position: relative; display: block; } .wr7-ad-pic img { width: 100%; border-radius: var(--r2); display: block; }
.wr7-vid { position: absolute; left: 8px; top: 8px; padding: 2px 8px; border-radius: var(--pill); background: rgba(0, 0, 0, .66); color: #fff; font: 600 12px/1.5 var(--sans); }
.wr7-copy { margin: 0; font-size: 16px; line-height: 1.55; color: var(--ink-2); white-space: pre-line; overflow-wrap: anywhere; }
/* the client link's page (public7.js) */
.wr7-pub { max-width: 1160px; margin: 0 auto; padding: 0 24px 64px; }
.wr7-pub .rp7 { padding-top: 0; }
.wr7-top { display: flex; align-items: center; gap: 10px; padding: 16px 12px; font: 600 18px/1 var(--display); color: var(--ink); } .wr7-top b { font-weight: 600; }
.wr7-pub .pr-preview { margin: 0 0 16px; } .wr7-pub .pr-foot { padding: 24px 12px 0; } .wr7-pub .pr-older { box-shadow: none; margin: 0 12px; }
.wr7-go { margin-left: auto; max-width: 100%; } .wr7-go .l7-btn { background: var(--surface); color: var(--ink); border-color: transparent; height: auto; min-height: 44px; padding-top: 8px; padding-bottom: 8px; white-space: normal; text-align: left; }
.wr7-pub .l7-card > .l7-card-h h2 { font-size: var(--t4); letter-spacing: -.02em; line-height: 1.15; } .wr7-wall { padding: 0 12px; } .wr7-wall .l7-at-body .l7-ad-n { min-height: 2.7em; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; } .wr7-pub .l7-tbl table, .wr7-pub .l7-tbl .num { font-variant-numeric: proportional-nums; } .wr7-h3 { padding: 0 12px; } .wr7-wall .l7-ad-vid { top: 8px; bottom: auto; }
.wr7-pub .rp7-read { max-width: none; } .wr7-pub .rp7-read p { max-width: 62ch; } .wr7-pub .rp7-read .wr7-lead { font: 600 var(--t4)/1.25 var(--display); letter-spacing: -.02em; text-wrap: balance; max-width: 34ch; margin-bottom: 12px; }
.wr7-pub .rp7-grid > .wr7-pair { align-self: stretch; } .wr7-pub .pr-older a, .wr7-pub .pr-older a:visited { color: var(--ink); } .wr7-pub .pr-older a.on { background: var(--sunk); }
@media (max-width: 1000px) { .wr7-l:not(.plain):not(.nodo) { grid-template-columns: 144px minmax(0, 1fr); } .wr7-l:not(.plain) .wr7-do { grid-column: 2; } }
@media (max-width: 767px) {
  .wr7-pub { padding: 0 12px 48px; } .wr7-go, .wr7-go .l7-btn { width: 100%; justify-content: center; }
  .wr7-pub .rp7-tsub .l7-state { white-space: nowrap; font-size: 12px; gap: 3px; } 
  .wr7-ls, .wr7-plan, .wr7-asks, .wr7-said { padding-left: 4px; padding-right: 4px; }
  .wr7-l, .wr7-l:not(.plain):not(.nodo), .wr7-l.nodo { grid-template-columns: 104px minmax(0, 1fr); gap: 14px 16px; align-items: start; } .wr7-l.plain { grid-template-columns: minmax(0, 1fr); } .wr7-l .wr7-do, .wr7-l:not(.plain) .wr7-do { grid-column: 1 / -1; }
  .wr7-pic.num { padding: 10px; min-height: 0; } .wr7-pic.num small { font-size: 12px; } .wr7-pic.num .l7-num { font-size: 32px; }
  .wr7-week { margin: 4px 0 20px; gap: 4px; } .wr7-week li { min-height: 92px; border-radius: 12px; } .wr7-ad { grid-template-columns: minmax(0, 1fr); } .wr7-ad-pic { max-width: 220px; }
}
@media (prefers-reduced-motion: reduce) { button.wr7-pic { transition: none; } }
@media (forced-colors: active) { .wr7-l, .wr7-asks li { border-top: 1px solid CanvasText; } }
`;
export function addPartsCss() { addStyles('wr7-parts', CSS); }
