import { addStyles } from '../../kit.js';

/* Layout only: the cards, the tiles, the chips, the pills and the question line are the kit's. The report's column is a
   container, so a narrow report (a small laptop, a tablet, a phone) lays itself out by its own width. */
const CSS = `
.wa7 { display: flex; flex-direction: column; gap: var(--gap); min-width: 0; padding-top: 8px; }
.wa7-top { display: grid; gap: 16px; justify-items: start; } .wa7-top > .l7-ask { margin: 0; }
.wa7-split { display: grid; grid-template-columns: 272px minmax(0, 1fr); gap: var(--gap); align-items: start; min-width: 0; }
.wa7-main { min-width: 0; container-type: inline-size; } .wa7-letter { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--gap); min-width: 0; scroll-margin-top: 68px; }

/* the brands: the same line for every one; the open one wears the ink ring every picked tile wears */
.l7-card.wa7-brands { position: sticky; top: 68px; }
.wa7-strip { display: grid; gap: 4px; }
.wa7-b { display: grid; grid-template-columns: 24px minmax(0, 1fr) auto; gap: 12px; align-items: center; width: 100%; min-height: 60px; padding: 8px 12px; border: 1px solid transparent; border-radius: var(--r2); background: none; color: var(--ink); font: inherit; text-align: left; cursor: pointer; transition: background var(--d-fast, .18s) ease, transform var(--d-press, .12s) ease; }
.wa7-b:active { transform: scale(.985); }
@media (hover: hover) { .wa7-b:not([aria-current]):hover { background: color-mix(in oklab, var(--ink) 5%, transparent); } }
.wa7-b[aria-current] { background: var(--selected); cursor: default; }
.wa7-dot { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; border: 2px solid var(--line-strong); color: var(--ink); } .wa7-dot .ic { width: 14px; height: 14px; } .wa7-b.st-sent .wa7-dot { border-color: transparent; background: color-mix(in oklab, var(--ink) 7%, transparent); } .wa7-b.st-approved .wa7-dot { border-color: var(--ink); } .wa7-b.st-skipped .wa7-dot { border-style: dashed; }
.wa7-b-t, .wa7-b-n { display: grid; gap: 2px; min-width: 0; font-size: var(--t2); line-height: 1.4; font-weight: 600; } .wa7-b-t b { font-weight: 600; overflow-wrap: anywhere; } .wa7-b small { font-size: var(--t1); font-weight: 400; color: var(--muted); } .wa7-b-n { justify-items: end; }

/* the week: two tiles, then the call it came from */
.wa7-hero h2 { outline: 0; } .wa7-hst { margin-left: auto; } .wa7-nums { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.wa7-from { margin: 16px 0 12px; font-size: var(--t2); line-height: 1.5; color: var(--ink-2); max-width: 72ch; }
.wa7-call { margin: 16px 12px 12px; min-width: 0; } .wa7-call p { margin: 0 0 8px; font-size: var(--t2); line-height: 1.5; color: var(--ink-2); } .wa7-call p b { color: var(--ink); }
.l7 .wa7-at.on { background: var(--ink); color: var(--surface); border-color: transparent; }

.l7-card.wa7-ask1 { flex-flow: row wrap; align-items: center; justify-content: space-between; gap: 12px 20px; padding: 16px 24px; font-size: var(--t2); line-height: 1.5; color: var(--ink-2); } .wa7-ask1 b { color: var(--ink); } .wa7-ask1 p { margin: 0; }

/* one part of the client's report is one card, typed over in place */
.wa7-bd { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; justify-items: start; min-width: 0; padding: 0 12px 12px; } .wa7-bd > * { min-width: 0; } .wa7-bd > :is(ol, ul, textarea), .wa7-wk { width: 100%; }
.wa7-bd > .l7-btn.quiet { margin-left: -13px; } .wa7-bd > .l7-wn { margin: 0; padding: 0; font-size: var(--t2); }
/* v7-system.css styles every field in .l7 with a high specificity, hence the !important on what must differ. A line
   reads as text; its edge shows under the pointer, the keyboard, or when it is empty. */
.wa7 textarea.wa7-ed { display: block; width: calc(100% + 24px); margin: 0 -12px; padding: 4px 11px; border: 1px solid var(--edb, transparent) !important; border-radius: var(--r2) !important; background: var(--edg, transparent) !important; color: var(--edc, var(--ink-2)) !important; font: 400 var(--t2)/1.5 var(--sans); resize: none; overflow: hidden; field-sizing: content; cursor: text; transition: background var(--d-fast, .18s) ease; }
.wa7 textarea.wa7-ed.wa7-t { font-weight: 600; --edc: var(--ink); } .wa7 textarea.wa7-ed.wa7-sum { max-width: 680px; --edc: var(--ink); }
.wa7 textarea.wa7-ed::placeholder { color: var(--muted); opacity: 1; font-weight: 400; } .wa7 textarea.wa7-ed:placeholder-shown { --edb: var(--line-strong); }
@media (hover: hover) { .wa7 textarea.wa7-ed:not(:disabled):hover { --edg: var(--sunk); } }
.wa7 textarea.wa7-ed:focus { --edg: var(--surface); }
.wa7 .lit textarea.wa7-ed { --edb: transparent !important; --edg: transparent !important; box-shadow: none; }
.wa7 textarea.wa7-ed:disabled { opacity: 1; -webkit-text-fill-color: currentColor; cursor: default; }
.wa7-ls { list-style: none; margin: 0; padding: 0; display: grid; }

/* one line: the picture, the words, the voice from the call */
.wa7-line { position: relative; display: grid; grid-template-columns: 148px minmax(0, 1fr) 236px; gap: 12px 24px; align-items: start; padding: 24px 0; scroll-margin: 120px; } .wa7-line + .wa7-line { border-top: 1px solid var(--line); } .wa7-line:first-child { padding-top: 4px; }
.wa7-line.nopic { grid-template-columns: minmax(0, 1fr) 236px; }
.wa7-line.lit::after { content: ''; position: absolute; inset: 4px -12px; border-radius: var(--r2); border: 2px solid var(--ink); pointer-events: none; animation: wa7lit 1.8s var(--ease-out, ease-out) both; } @keyframes wa7lit { 0%, 60% { opacity: 1; } 100% { opacity: 0; } }
.wa7-words { position: relative; display: grid; gap: 0; min-width: 0; padding-right: 60px; } .wa7-line > .wa7-words:first-child { grid-column: 1; }
.wa7-x { position: absolute; top: -4px; right: 0; display: grid; place-items: center; width: var(--ctl-md); height: var(--ctl-md); padding: 0; border: 1px solid transparent; border-radius: 50%; background: none; color: var(--ink-2); cursor: pointer; transition: background var(--d-fast, .18s) ease; } .wa7-x .ic { width: 20px; height: 20px; } .wa7-x[aria-expanded="true"] { background: var(--sunk); color: var(--ink); } @media (hover: hover) { .wa7-x:hover { background: var(--sunk); color: var(--ink); } }
.wa7-pic { position: relative; grid-row: span 2; display: grid; width: 100%; aspect-ratio: 4/5; padding: 0; border: 1px solid transparent; border-radius: var(--r2); overflow: hidden; background: linear-gradient(180deg, var(--tile-a), var(--tile-b)); box-shadow: var(--sh-tile); color: var(--ink); font: 600 var(--t2)/1.35 var(--sans); text-align: left; }
button.wa7-pic, .wa7-ad { cursor: pointer; transition: transform var(--d-press, .12s) ease; } button.wa7-pic:active, .wa7-ad:active { transform: scale(.97); }
.wa7-pic-i { width: 100%; height: 100%; object-fit: cover; display: block; } .wa7-pic-i.none { position: relative; }
.wa7-pic-o { position: absolute; right: 8px; top: 8px; padding: 4px 12px; border-radius: var(--pill); background: rgba(0, 0, 0, .66); color: #fff; font: 600 var(--t1)/1.5 var(--sans); }
.wa7-pic.add { place-content: center; justify-items: center; gap: 8px; background: none; box-shadow: none; border: 1px dashed var(--line-strong); color: var(--ink-2); }
.wa7-fig { grid-row: span 2; } .wa7-fig .l7-lbl > span::first-letter { text-transform: uppercase; }
.wa7-metric { margin: 4px 0 0; font-size: var(--t2); line-height: 1.5; color: var(--ink-2); } .wa7-metric b { color: var(--ink); }
.wa7-do { grid-column: 2; } .nopic .wa7-do { grid-column: 1; } .wa7-do > b { font-size: var(--t2); font-weight: 600; color: var(--ink); }
/* the voice: what was said, its minute on the same pill every label wears */
.wa7-said { display: grid; gap: 8px; justify-items: start; padding: 12px 16px; border-radius: var(--r2); background: var(--sunk); min-width: 0; align-self: start; } .wa7-when { font-size: var(--t1); font-weight: 600; color: var(--ink-2); flex: none; }
.wa7-said q, .wa7-sq q { font-size: var(--t2); line-height: 1.5; color: var(--ink-2); quotes: '\\201C' '\\201D'; overflow-wrap: anywhere; }
.wa7-line:not(.last) > .wa7-said { grid-column: -2 / -1; grid-row: 1 / span 2; }

/* which ad: the pictures, not a list of names */
.wa7-which { grid-column: 1 / -2; display: grid; gap: 12px; padding: 16px; border-radius: var(--r2); background: var(--sunk); min-width: 0; } .wa7-which p { margin: 0; font-size: var(--t2); line-height: 1.5; color: var(--ink-2); } .wa7-which p b { color: var(--ink); }
.wa7-which > div:not(.wa7-whb) { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; } .wa7-whb { display: flex; flex-wrap: wrap; gap: 8px; }
.wa7-ad { display: grid; gap: 4px; align-content: start; min-width: 0; padding: 0; border: 0; background: none; color: var(--ink); font: 600 var(--t2)/1.35 var(--sans); text-align: left; } .wa7-ad b { font-weight: 600; margin-top: 4px; } .wa7-ad small { font-size: var(--t1); font-weight: 400; color: var(--muted); }
.wa7-ad-p { width: 100%; aspect-ratio: 4/5; object-fit: cover; border-radius: var(--r2); display: block; background: linear-gradient(180deg, var(--tile-a), var(--tile-b)); } .wa7-ad-p.none { position: relative; overflow: hidden; }  @media (hover: hover) { .wa7-ad:hover .wa7-ad-p, button.wa7-pic:hover .wa7-pic-i { filter: brightness(1.06); } }
.wa7-sheet { display: grid; gap: 24px; } .wa7-sq { margin: 0; display: flex; gap: 12px; align-items: baseline; } .wa7-wall { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 20px 16px; } .wa7-else { display: flex; flex-wrap: wrap; gap: 8px; } .wa7-else h3 { flex: 0 0 100%; margin: 0 0 4px; font-size: var(--t2); font-weight: 600; color: var(--ink); }

/* the plan, the needs, last Monday */
.wa7-wk:empty { display: none; } .wa7-wk .wr7-week { margin: 0 0 8px; }
.wa7-line.two { grid-template-columns: 24px minmax(0, 1fr) 236px; padding: 16px 0; } .wa7-line.two:first-child { padding-top: 4px; } .wa7-line.two .wr7-no, .wa7-ring { margin-top: 2px; } .wa7-ring { width: 24px; height: 24px; border: 2px solid var(--line-strong); border-radius: 50%; }
.wa7-line.last { grid-template-columns: minmax(0, 1fr) auto; gap: 4px 16px; padding: 12px 0; align-items: center; } .wa7-line.last:first-child { padding-top: 0; } .wa7-line.last b { font-size: var(--t2); font-weight: 600; color: var(--ink); } .wa7-line.last textarea { grid-column: 1 / -1; }
.wa7-marks { display: inline-flex; flex-wrap: wrap; gap: 8px; }

/* Approve and send, always in reach */
.wa7-foot { position: sticky; bottom: 16px; z-index: 5; display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px 16px; padding: 12px 12px 12px 24px; border-radius: var(--r1); background: var(--surface); border: 1px solid color-mix(in oklab, var(--ink) 10%, transparent); box-shadow: 0 8px 24px var(--shade-s); } :root[data-theme="dark"] .wa7-foot { box-shadow: 0 8px 24px rgba(0, 0, 0, .45); }
/* nothing reads through under the bar: the page fades out behind it */
.wa7-foot::before { content: ''; position: absolute; z-index: -1; inset: -20px -2px -24px; background: linear-gradient(180deg, transparent, var(--ground-b) 20px); pointer-events: none; } .wa7-foot::after { content: ''; position: absolute; z-index: -1; inset: 0; border-radius: inherit; background: var(--surface); }
.wa7-foot:has(.wa7-left) { padding-left: 12px; }
.wa7-foot p { margin: 0; font-size: var(--t2); line-height: 1.4; color: var(--ink-2); } .wa7-f-l { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 16px; flex: 1 1 auto; min-width: 0; } .wa7-left { display: flex; align-items: center; gap: 12px; } .wa7-left small { font-size: var(--t2); color: var(--ink-2); } .wa7-saved { font-size: var(--t2); color: var(--muted); } .wa7-saved:empty { display: none; }
.wa7-foot > .wa7-err { flex: 0 0 100%; font-weight: 600; color: var(--bad); } .wa7-err[hidden] { display: none; }

:root:has(.wa7-foot) .l7-toasts { bottom: 100px; }

@container (max-width: 780px) {
  .wa7-line:not(.last), .wa7-line.two { grid-template-columns: 132px minmax(0, 1fr); } .wa7-line.nopic { grid-template-columns: minmax(0, 1fr); } .wa7-line.two { grid-template-columns: 24px minmax(0, 1fr); }
  .wa7-line:not(.last) > .wa7-said, .wa7-do { grid-column: 2; grid-row: auto; } .wa7-line.nopic > .wa7-said, .nopic .wa7-do { grid-column: 1; } .wa7-which { grid-column: 1 / -1; } .wa7-line:not(.last) > .wa7-said { display: flex; gap: 12px; align-items: baseline; } .wa7-said .l7-state { flex: none; }
}
@media (max-width: 1100px) { .wa7-split { grid-template-columns: minmax(0, 1fr); }
  .l7-card.wa7-brands { position: static; } .wa7-strip { display: flex; gap: 8px; margin: -4px; padding: 4px; overflow-x: auto; scrollbar-width: none; } .wa7-strip::-webkit-scrollbar { display: none; } .wa7-b { flex: 0 0 min(86%, 300px); width: auto; } .wa7-b-n { font-size: 0; } }
@media (max-width: 767px) {
  .wa7-call { margin-bottom: 4px; } .wa7-call p span { display: none; } .wa7-at { padding: 0 10px; }
  .wa7 textarea.wa7-ed { font-size: var(--tf); }
  .wa7-line:not(.last):not(.two):not(.nopic) { grid-template-columns: 96px minmax(0, 1fr); gap: 12px 16px; } .wa7-pic, .wa7-fig { grid-row: auto; } .wa7-line:not(.last):not(.two) > :is(.wa7-said, .wa7-do, .wa7-words, .wa7-fig) { grid-column: 1 / -1; } .wa7-line:not(.nopic):not(.two):not(.last) > .wa7-said { grid-column: 2; grid-row: 1; display: grid; align-self: stretch; align-content: start; gap: 8px; }
  .wa7-words { padding-right: 52px; }
  .wa7-which > div:not(.wa7-whb) { grid-template-columns: repeat(2, minmax(0, 1fr)); } .wa7-which .wa7-ad-p { aspect-ratio: 4/3; }
  :root:has(.wa7-foot) .l7-toasts { bottom: calc(170px + env(safe-area-inset-bottom)); }
  .wa7-foot::before { inset: -20px -16px -120px; } .wa7-line.last { grid-template-columns: minmax(0, 1fr); gap: 8px; } .wa7-x { width: var(--hit); height: var(--hit); top: -6px; } .wa7-foot { bottom: calc(86px + env(safe-area-inset-bottom)); padding: 4px; } .wa7-left small { display: none; } .wa7-f-l:not(:has(.wa7-left)) { padding-left: 12px; } .wa7-foot .l7-btn { flex: none; } .wa7-f-n { display: none; }
}
@media (prefers-reduced-motion: reduce) { .wa7-b, .wa7-ad, button.wa7-pic { transition: none; } .wa7-line.lit::after { animation-timing-function: step-end; } }
@media (forced-colors: active) { .wa7 textarea.wa7-ed { --edb: CanvasText; } .wa7-said, .wa7-b[aria-current], .wa7-foot { border: 1px solid CanvasText; } }
`;
export const css = () => addStyles('wa7-css', CSS);
