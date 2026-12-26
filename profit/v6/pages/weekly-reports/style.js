import { addStyles } from '../../kit.js';

/* The paper is a container, so a narrow report (a small laptop, a tablet, a phone) lays itself out by its own width. */
const CSS = `
.wa7, .wa7-sheet { font-variant-numeric: normal; } .wa7-b-n, .wa7 small { font-variant-numeric: proportional-nums; letter-spacing: 0; }
.wa7 { display: flex; flex-direction: column; gap: var(--gap); min-width: 0; padding-top: 8px; }
.wa7-top { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 20px; }
.wa7-week { display: flex; align-items: center; gap: 10px; } .wa7-week h2 { margin: 0; font: 700 var(--t3)/1.2 var(--display); color: var(--ink); }
.wa7-step { width: 44px; padding: 0; justify-content: center; } .wa7-step[disabled] { opacity: .35; }
.wa7-count { margin: 0; font-size: 16px; color: var(--ink-2); }
.wa7-split { display: grid; grid-template-columns: 272px minmax(0, 1fr); gap: var(--gap); align-items: start; min-width: 0; }
.wa7-main { min-width: 0; container-type: inline-size; } .wa7-letter { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; min-width: 0; scroll-margin-top: 68px; }

/* the brands: the same line for every one; the open one is a card, the rest are quiet */
.wa7-brands { position: sticky; top: 68px; display: grid; gap: 6px; min-width: 0; }
.wa7-b { display: grid; grid-template-columns: 24px minmax(0, 1fr) auto; gap: 12px; align-items: center; width: 100%; min-height: 72px; padding: 12px 16px 12px 14px; border: 1px solid transparent; border-radius: var(--r2); background: none; color: var(--ink); font: inherit; text-align: left; cursor: pointer; transition: background var(--d-fast, .18s) ease, transform var(--d-press, .12s) ease; }
.wa7-b:active { transform: scale(.98); } .wa7-b:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
@media (hover: hover) { .wa7-b:not([aria-current]):hover { background: color-mix(in oklab, var(--ink) 5%, transparent); } }
.wa7-b[aria-current] { background: linear-gradient(180deg, var(--surface), var(--surface-b)); box-shadow: var(--sh-tile); cursor: default; }
.wa7-dot { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; border: 2px solid var(--line-strong); color: var(--good); } .wa7-dot .ic { width: 14px; height: 14px; } .wa7-b.st-sent .wa7-dot { border-color: transparent; background: var(--good-bg); } .wa7-b.st-approved .wa7-dot { border-color: var(--good); } .wa7-b.st-skipped .wa7-dot { border-style: dashed; }
.wa7-b-t, .wa7-b-n { display: grid; gap: 2px; min-width: 0; } .wa7-b-t b { font: 600 16px/1.3 var(--sans); overflow-wrap: anywhere; } .wa7-b small { font-size: 14px; line-height: 1.35; color: var(--muted); }
.wa7-b-n { justify-items: end; font: 600 14px/1.45 var(--sans); } .wa7-b-n small { font-weight: 400; }

/* the letterhead: the week, and the call it came from */
.l7-card.wa7-hero { min-height: 0; padding: 24px 28px 24px; gap: 0; }
.wa7-hh { display: flex; align-items: center; justify-content: space-between; gap: 12px; } .wa7-hh h2 { margin: 0; font: 700 var(--t4)/1.15 var(--display); letter-spacing: -.02em; color: var(--ink); outline: 0; }
.wa7-hn { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px 28px; margin: 16px 0 0; } .wa7-sales { font: 800 clamp(48px, 7.5cqw, 64px)/.95 var(--display); letter-spacing: -.04em; color: var(--ink); }
.wa7-hs { display: grid; gap: 6px; justify-items: start; font-size: 14px; font-weight: 600; color: var(--ink-2); } .wa7-hs > .l7-num { font: 700 var(--t4)/1 var(--display); letter-spacing: -.02em; color: var(--ink); }
.wa7-hs.mer { margin-left: auto; padding: 14px 20px 12px; border-radius: var(--r2); background: linear-gradient(180deg, var(--tile-a), var(--tile-b)); box-shadow: var(--sh-tile); color: var(--ink-2); } .wa7-hs.mer > .l7-num { color: var(--ink); }
.wa7-from { margin: 20px 0 0; font-size: 14px; line-height: 1.5; font-weight: 500; color: var(--ink-2); max-width: 60ch; }
.wa7-call { margin-top: 22px; min-width: 0; } .wa7-call p { margin: 0 0 10px; font-size: 14px; line-height: 1.5; color: var(--ink-2); } .wa7-call p b { color: var(--ink); }
/* the tape: the moments in order, spaced by the minutes between them */
.wa7-tape { position: relative; display: flex; align-items: center; padding: 6px; border-radius: var(--pill); background: var(--sunk); overflow-x: auto; scrollbar-width: none; } .wa7-tape::-webkit-scrollbar { display: none; }
.wa7-gap { flex: 1 1 8px; min-width: 6px; height: 2px; border-radius: 2px; background: color-mix(in oklab, var(--ink) 26%, transparent); }
.wa7-at { flex: none; height: 44px; min-width: 56px; padding: 0 14px; border: 1px solid transparent; border-radius: var(--pill); background: var(--surface); color: var(--ink); font: 700 16px/1 var(--display); cursor: pointer; transition: background var(--d-fast, .18s) ease, color var(--d-fast, .18s) ease, transform var(--d-press, .12s) ease; }
.wa7-at:active { transform: scale(.96); } .wa7-at:focus-visible { outline: 2px solid var(--ink); outline-offset: 1px; } .wa7-at.on { background: var(--chipon-bg, var(--ink)); color: var(--chipon-ink, var(--surface)); } @media (hover: hover) { .wa7-at:hover { background: var(--chipon-bg, var(--ink)); color: var(--chipon-ink, var(--surface)); } }

.wa7-ask1 { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 20px; padding: 16px 20px; border-radius: var(--r2); background: linear-gradient(180deg, var(--surface), var(--surface-b)); box-shadow: var(--sh-tile); font-size: 16px; line-height: 1.5; color: var(--ink-2); } .wa7-ask1 b { color: var(--ink); } .wa7-ask1 p { margin: 2px 0 0; } .wa7-ask1 .l7-btn { font-size: 14px; }

/* the paper: the client's report, typed over in place */
.l7-card.wa7-paper { padding: 12px 28px 28px; display: grid; grid-template-columns: minmax(0, 1fr); }
.wa7-sec { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; min-width: 0; padding: 28px 0; justify-items: start; } .wa7-sec > * { min-width: 0; } .wa7-sec > ol, .wa7-sec > ul, .wa7-sec > textarea, .wa7-wk { width: 100%; }
.wa7-sec > h3 { margin: 0; font: 700 var(--t4)/1.15 var(--display); letter-spacing: -.02em; color: var(--ink); } .wa7-tip { display: flex; gap: 8px; align-items: center; margin: 0 0 4px; font-size: 14px; line-height: 1.5; color: var(--muted); } .wa7-tip .ic { width: 16px; height: 16px; flex: none; align-self: flex-start; margin-top: 3px; }
/* v7-system.css styles every field in .l7 with a high specificity, hence the !important on what must differ. A line
   reads as text; its edge shows under the pointer, the keyboard, or when it is empty. */
.wa7 textarea.wa7-ed { display: block; width: calc(100% + 20px); margin: 0 -10px; padding: 4px 10px; border: 1px solid var(--edb, transparent) !important; border-radius: 12px !important; background: var(--edg, transparent) !important; color: var(--edc, var(--ink-2)) !important; font: 400 16px/1.5 var(--sans); resize: none; overflow: hidden; field-sizing: content; cursor: text; transition: background var(--d-fast, .18s) ease; }
.wa7 textarea.wa7-ed.wa7-t { font: 700 var(--t3)/1.35 var(--display); letter-spacing: -.01em; --edc: var(--ink); } .wa7 textarea.wa7-ed.wa7-sum { max-width: 680px; --edc: var(--ink); font-size: 18px; line-height: 1.6; }
.wa7 textarea.wa7-ed::placeholder { color: var(--muted); opacity: 1; font-weight: 400; } .wa7 textarea.wa7-ed:placeholder-shown { --edb: var(--line-strong); }
@media (hover: hover) { .wa7 textarea.wa7-ed:not(:disabled):hover { --edg: var(--sunk); } }
.wa7 textarea.wa7-ed:focus { outline: 0 !important; --edb: var(--ink); --edg: var(--surface); box-shadow: 0 0 0 1px var(--ink); }
.wa7 .lit textarea.wa7-ed { --edb: transparent !important; --edg: transparent !important; box-shadow: none; }
.wa7 textarea.wa7-ed:disabled { opacity: 1; -webkit-text-fill-color: currentColor; cursor: default; }
.wa7-ls { list-style: none; margin: 0; padding: 0; display: grid; } .s-learnings > .wa7-ls { gap: 36px; padding: 8px 0; }

/* one learning: the picture, the words, the voice from the call */
.wa7-line { position: relative; display: grid; grid-template-columns: 148px minmax(0, 1fr) 236px; gap: 14px 24px; align-items: start; scroll-margin: 120px; border-radius: var(--r2); }
.wa7-line.nopic { grid-template-columns: minmax(0, 1fr) 236px; }
.wa7-line.lit::after { content: ''; position: absolute; inset: -12px -14px; border-radius: 26px; border: 2px solid var(--ink); pointer-events: none; animation: wa7lit 1.8s var(--ease-out, ease-out) both; } .wa7-line.two.lit::after { inset: 3px -12px 3px; } @keyframes wa7lit { 0%, 60% { opacity: 1; } 100% { opacity: 0; } }
.wa7-words { position: relative; display: grid; gap: 2px; min-width: 0; padding-right: 58px; }
.wa7-x { position: absolute; top: -8px; right: 0; display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--ink-2); cursor: pointer; transition: background var(--d-fast, .18s) ease; } .wa7-x .ic { width: 20px; height: 20px; } .wa7-x[aria-expanded="true"] { background: var(--sunk); color: var(--ink); } .wa7-x:focus-visible { outline: 2px solid var(--ink); outline-offset: -2px; } @media (hover: hover) { .wa7-x:hover { background: var(--sunk); color: var(--ink); } } .wa7-line > .wa7-words:first-child { grid-column: 1; }
.wa7-pic { position: relative; grid-row: span 2; display: grid; width: 100%; aspect-ratio: 4/5; padding: 0; border: 1px solid transparent; border-radius: var(--r2); overflow: hidden; background: linear-gradient(180deg, var(--tile-a), var(--tile-b)); box-shadow: var(--sh-tile); color: var(--ink); font: 600 14px/1.35 var(--sans); text-align: left; }
button.wa7-pic, .wa7-ad { cursor: pointer; transition: transform var(--d-press, .12s) ease; } button.wa7-pic:active, .wa7-ad:active { transform: scale(.97); } button.wa7-pic:focus-visible, .wa7-ad:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }
.wa7-pic-i { width: 100%; height: 100%; object-fit: cover; display: block; } .wa7-pic-i.none { padding: 14px; }
.wa7-pic-o { position: absolute; right: 8px; top: 8px; padding: 4px 10px; border-radius: var(--pill); background: rgba(0, 0, 0, .66); color: #fff; font: 600 12px/1.5 var(--sans); }
.wa7-pic.num { aspect-ratio: auto; min-height: 0; align-self: start; overflow: visible; align-content: center; gap: 6px; padding: 14px; } .wa7-pic.num .l7-num { font: 800 var(--t5)/1 var(--display); letter-spacing: -.03em; overflow-wrap: anywhere; } .wa7-pic.num small { font-size: 14px; font-weight: 400; color: var(--ink-2); }
.wa7-pic.add { place-content: center; justify-items: center; gap: 6px; background: none; box-shadow: none; border: 1px dashed var(--line-strong); color: var(--ink-2); }
.wa7-metric { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 8px; margin: 6px 0 0; font-size: 14px; color: var(--ink-2); } .wa7-metric .l7-num { font: 700 var(--t4)/1.1 var(--display); letter-spacing: -.02em; color: var(--ink); }
.wa7-do { grid-column: 2; display: grid; gap: 0; padding: 14px 18px 10px; border-radius: var(--r2); background: linear-gradient(180deg, var(--tile-a), var(--tile-b)); box-shadow: var(--sh-tile); } .nopic .wa7-do { grid-column: 1; } .wa7-do > b { font-size: 14px; font-weight: 600; color: var(--ink); }
/* the voice: a bubble whose corner points at the line it became */
.wa7-said { display: grid; gap: 8px; padding: 14px 16px 16px; border-radius: 6px var(--r2) var(--r2) var(--r2); background: var(--sunk); min-width: 0; align-self: start; } .wa7-said b { justify-self: start; padding: 5px 12px; border-radius: var(--pill); border: 1px solid transparent; background: var(--surface); font: 700 16px/1.2 var(--display); color: var(--ink); transition: background var(--d-fast, .18s) ease, color var(--d-fast, .18s) ease; }
@media (hover: hover) { .wa7-line:hover .wa7-said b { background: var(--chipon-bg, var(--ink)); color: var(--chipon-ink, var(--surface)); } } .wa7-line:focus-within .wa7-said b { background: var(--chipon-bg, var(--ink)); color: var(--chipon-ink, var(--surface)); } .wa7-said q { font-size: 14px; line-height: 1.5; color: var(--ink-2); quotes: '\\201C' '\\201D'; overflow-wrap: anywhere; }
.wa7-line:not(.last) > .wa7-said { grid-column: -2 / -1; grid-row: 1 / span 2; }

/* which ad: the pictures, not a list of names */
.wa7-which { grid-column: 1 / -2; display: grid; gap: 12px; padding: 16px 18px 18px; border-radius: var(--r2); background: var(--sunk); min-width: 0; } .wa7-which p { margin: 0; font-size: 14px; line-height: 1.5; color: var(--ink-2); } .wa7-which p b { color: var(--ink); }
.wa7-which > div:not(.wa7-whb) { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; } .wa7-whb { display: flex; flex-wrap: wrap; gap: 8px; }
.wa7-ad { display: grid; gap: 4px; align-content: start; min-width: 0; padding: 0; border: 0; background: none; color: var(--ink); font: 600 14px/1.35 var(--sans); text-align: left; } .wa7-ad b { font-weight: 600; margin-top: 4px; } .wa7-ad small { font-size: 14px; font-weight: 400; color: var(--ink-2); }
.wa7-ad-p { width: 100%; aspect-ratio: 4/5; object-fit: cover; border-radius: 12px; display: block; background: linear-gradient(180deg, var(--tile-a), var(--tile-b)); } .wa7-ad-p.none { padding: 12px; } .wa7-ad[aria-pressed="true"] .wa7-ad-p { outline: 3px solid var(--ink); outline-offset: 2px; } @media (hover: hover) { .wa7-ad:hover .wa7-ad-p, button.wa7-pic:hover .wa7-pic-i { filter: brightness(1.06); } }
.wa7-sheet { display: grid; gap: 24px; } .wa7-sq { margin: 0; display: flex; gap: 12px; align-items: baseline; font-size: 16px; line-height: 1.5; color: var(--ink-2); } .wa7-sq b { font: 700 var(--t3)/1 var(--display); color: var(--ink); } .wa7-sq q { quotes: '\\201C' '\\201D'; } .wa7-wall { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 20px 16px; } .wa7-else { display: flex; flex-wrap: wrap; gap: 8px; } .wa7-else h3 { flex: 0 0 100%; margin: 0 0 4px; font-size: 14px; font-weight: 600; color: var(--ink); }

/* the plan, the needs, last Monday: each its own shape */
.wa7-wk:empty { display: none; } .wa7-wk .wr7-week { margin: 8px 0 12px; }
.wa7-line.two { grid-template-columns: 24px minmax(0, 1fr) 236px; padding: 14px 0; border-radius: 0; } .wa7-line.two + .two { border-top: 1px solid var(--line); } .wa7-line.two .wr7-no, .wa7-ring { margin-top: 6px; } .wa7-ring { width: 22px; height: 22px; border: 2px solid var(--line-strong); border-radius: 50%; }
.wa7-sec + .wa7-sec { border-top: 1px solid var(--line); } .wa7-paper > .s-need { border-top: 0; }
.wa7-line.last { grid-template-columns: minmax(0, 1fr) auto; gap: 8px 16px; padding: 12px 0; align-items: center; border-radius: 0; } .wa7-line.last + .last { border-top: 1px solid var(--line); } .wa7-line.last b { font-size: 16px; font-weight: 600; color: var(--ink); } .wa7-line.last textarea { grid-column: 1 / -1; }
.wa7-marks { display: inline-flex; flex-wrap: wrap; gap: 6px; } .wa7-mark { min-height: 40px; padding: 0 16px; border: 1px solid color-mix(in oklab, var(--ink) 13%, transparent); border-radius: var(--pill); background: var(--surface); color: var(--ink-2); font: 600 14px/1 var(--sans); cursor: pointer; } .wa7-mark[aria-pressed="true"] { background: var(--chipon-bg, var(--ink)); color: var(--chipon-ink, var(--surface)); } .wa7-mark:active { transform: scale(.97); } .wa7-mark:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; } .wa7-mark:disabled { cursor: default; }

/* Approve and send, always in reach */
.wa7-foot { position: sticky; bottom: 16px; z-index: 5; display: flex; align-items: center; gap: 10px 14px; padding: 10px 10px 10px 24px; border-radius: 32px; background: var(--surface); border: 1px solid color-mix(in oklab, var(--ink) 10%, transparent); box-shadow: 0 8px 24px var(--shade-s); } :root[data-theme="dark"] .wa7-foot { box-shadow: 0 8px 24px rgba(0, 0, 0, .45); }
/* nothing reads through under the bar: the page fades out behind it */
.wa7-foot::before { content: ''; position: absolute; z-index: -1; inset: -20px -2px -24px; background: linear-gradient(180deg, transparent, var(--ground-b) 20px); pointer-events: none; } .wa7-foot::after { content: ''; position: absolute; z-index: -1; inset: 0; border-radius: inherit; background: var(--surface); }
.wa7-foot:has(.wa7-left) { padding-left: 10px; }
.wa7-foot p { margin: 0; font-size: 14px; line-height: 1.4; color: var(--ink-2); } .wa7-f-l { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 14px; margin-right: auto; min-width: 0; } .wa7-left { display: flex; align-items: center; gap: 12px; } .wa7-left small { font-size: 14px; color: var(--ink-2); } .wa7-saved { font-size: 14px; color: var(--muted); } .wa7-saved:empty { display: none; }
.wa7-foot > .wa7-err { flex: 0 0 100%; font-weight: 600; color: var(--bad); } .wa7-foot:has(> .wa7-err:not([hidden])) { flex-wrap: wrap; } .wa7-err[hidden] { display: none; }

:root:has(.wa7-foot) .l7-toasts { bottom: 100px; }

@container (max-width: 780px) {
  .wa7-line:not(.last), .wa7-line.two { grid-template-columns: 132px minmax(0, 1fr); } .wa7-line.nopic { grid-template-columns: minmax(0, 1fr); } .wa7-line.two { grid-template-columns: 24px minmax(0, 1fr); }
  .wa7-line:not(.last) > .wa7-said, .wa7-do { grid-column: 2; grid-row: auto; } .wa7-line.nopic > .wa7-said, .nopic .wa7-do { grid-column: 1; } .wa7-which { grid-column: 1 / -1; } .wa7-line:not(.last) > .wa7-said { display: flex; gap: 12px; align-items: baseline; }
}
@media (max-width: 1100px) { .wa7-split { grid-template-columns: minmax(0, 1fr); }
  .wa7-brands { position: static; display: flex; gap: 8px; margin: 0 calc(var(--pad-page, 16px) * -1); padding: 4px var(--pad-page, 16px); overflow-x: auto; scrollbar-width: none; } .wa7-brands::-webkit-scrollbar { display: none; } .wa7-b { flex: none; width: auto; min-height: 60px; padding-right: 18px; grid-template-columns: 24px auto auto; background: color-mix(in oklab, var(--surface) 60%, transparent); } .wa7-b-n { font-size: 0; } .wa7-b-n small { font-weight: 600; color: var(--ink-2); } }
@media (max-width: 767px) {
  .wa7-top { justify-content: space-between; } .wa7-week { gap: 4px; }
  .l7-card.wa7-hero { padding: 16px 18px 14px; } .wa7-hn { margin-top: 12px; gap: 8px 12px; align-items: center; } .wa7-sales { flex: 0 0 auto; order: 1; font-size: 48px; } .wa7-hs.mer { order: 2; padding: 8px 12px; gap: 2px; border-radius: 14px; } .wa7-hs.mer > .l7-num { font-size: 18px; } .wa7-hs:not(.mer) { order: 3; flex: 0 0 100%; } .wa7-hs:not(.mer) > span:first-child:not(.l7-state) { display: none; } .wa7-call { margin-top: 14px; } .wa7-call p { margin-bottom: 6px; } .wa7-call p span { display: none; } .s-summary .wa7-tip { display: none; } .s-summary { padding-top: 16px; } .wa7-tape { margin: 0 -8px; } .wa7-at { min-width: 52px; padding: 0 8px; }
  .l7-card.wa7-paper { padding: 4px 18px 20px; } .wa7-sec { padding: 22px 0; } .s-learnings > .wa7-ls { gap: 32px; }
  .wa7-line:not(.last):not(.two):not(.nopic) { grid-template-columns: 96px minmax(0, 1fr); gap: 12px 16px; } .wa7-pic { grid-row: auto; } .wa7-line:not(.last):not(.two) > :is(.wa7-said, .wa7-do, .wa7-words) { grid-column: 1 / -1; } .wa7-line:not(.nopic):not(.two):not(.last) > .wa7-said { grid-column: 2; grid-row: 1; display: grid; align-self: stretch; align-content: start; gap: 8px; }
  .wa7-pic.num { padding: 10px; min-height: 0; } .wa7-pic.num .l7-num { font-size: 32px; } .wa7-pic.num small { font-size: 12px; }
  .wa7-which > div:not(.wa7-whb) { grid-template-columns: repeat(2, minmax(0, 1fr)); } .wa7-which .wa7-ad-p { aspect-ratio: 4/3; }
  :root:has(.wa7-foot) .l7-toasts { bottom: calc(170px + env(safe-area-inset-bottom)); }
  .wa7-foot::before { inset: -20px -16px -120px; } .wa7-line.last { grid-template-columns: minmax(0, 1fr); } .wa7-mark { min-height: 44px; } .wa7-foot { bottom: calc(86px + env(safe-area-inset-bottom)); padding: 5px; } .wa7-left small { display: none; } .wa7-f-l:not(:has(.wa7-left)) { padding-left: 13px; } .wa7-b { padding-right: 14px; } .wa7-foot .l7-btn { flex: none; } .wa7-f-n { display: none; }
}
@media (prefers-reduced-motion: reduce) { .wa7-b, .wa7-at, .wa7-ad, button.wa7-pic { transition: none; } .wa7-line.lit::after { animation-timing-function: step-end; } }
@media (forced-colors: active) { .wa7 textarea.wa7-ed { --edb: CanvasText; } .wa7-said, .wa7-b[aria-current], .wa7-foot { border: 1px solid CanvasText; } }
`;
export const css = () => addStyles('wa7-css', CSS);
