/* Email / SMS on v7 (pages/email/v7.js): only the page-level rules the kit does not carry. Every rule sits under .em7
   or the send and flow sheets' own classes; tokens from v7-system.css only. Email data is the brand's data color
   (--data, ember), set from v7.js (C); the second part of a split is the neutral gray --em7-rest (campaigns against
   flows is the gray pair --em7-ink and --em7-rest). */

export const EM7_CSS = `
.l7.em7 { --em7-rest: color-mix(in oklab, var(--ink) 22%, var(--surface)); --em7-ink: color-mix(in oklab, var(--ink) 58%, var(--surface));
  display: flex; flex-direction: column; gap: var(--gap); min-width: 0; padding-top: 8px; }
.em7 > * { min-width: 0; }
.em7-top { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 420px); gap: var(--gap); align-items: start; }
.em7-ans { display: grid; gap: 12px; min-width: 0; }
.em7-ans .l7-ask { margin: 0; }
.em7-big { display: grid; gap: 4px; justify-items: start; padding: 0; border: 1px solid transparent; background: none; text-align: left; font: inherit; color: inherit; cursor: pointer; border-radius: var(--r2);
  transition: transform var(--d-press) var(--ease-out); }
.em7-big:active { transform: scale(.985); }
.em7-big-l { font-size: var(--t2); color: var(--muted); font-weight: 500; }
.em7-big-n { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
.em7-big-n .l7-num { font-family: var(--display); font-size: var(--t5); font-weight: 800; line-height: 1; color: var(--ink); }
.em7-cmp { font-size: var(--t1); color: var(--muted); }
.em7-say { margin: 0; max-width: 64ch; font-size: var(--t2); line-height: 1.5; color: var(--ink-2); text-wrap: pretty; }
.em7-top .em7-krow { grid-template-columns: repeat(2, minmax(0, 1fr)); }
@media (max-width: 1000px) { .em7-top { grid-template-columns: minmax(0, 1fr); } }
.em7-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: var(--gap); align-items: stretch; min-width: 0; }
.em7-grid > * { min-width: 0; }
.em7-w12 { grid-column: span 12; } .em7-w8 { grid-column: span 8; } .em7-w7 { grid-column: span 7; } .em7-w6 { grid-column: span 6; } .em7-w5 { grid-column: span 5; } .em7-w4 { grid-column: span 4; }
@media (max-width: 1000px) { .em7-grid > [class*='em7-w'] { grid-column: span 12; } }
/* tiles: label, number, sub line top-aligned on one grid */
.em7 .l7-tile { display: grid; grid-template-rows: auto auto 1fr; align-content: start; align-items: start; }
.em7 .l7-tile .l7-lbl { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; min-height: 2.9em; }
/* one left edge per card: stat blocks, lists, footnotes and buttons sit on the card head's 12px inset */
.em7 .l7-card > .l7-sgrid, .em7 .l7-card > .em7-core, .em7 .l7-card > .em7-h3, .em7 .l7-card > .em7-foot, .em7 .l7-card > .em7-quiet, .em7 .l7-card > .em7-note, .em7 .l7-card > .l7-key { margin-left: 12px; margin-right: 12px; }
.em7 .l7-card > .l7-sgrid { margin-top: 16px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.em7-note { display: flex; gap: 8px; align-items: flex-start; margin: 12px 0 0; padding: 0 !important; font-size: var(--t1); line-height: 1.5; color: var(--muted); max-width: 72ch; }
.em7-note .ic { width: 14px; height: 14px; flex: none; margin-top: 2px; }
.em7-quiet { margin: 0; padding: 0 !important; font-size: var(--t2); color: var(--muted); }
.em7-foot { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.em7-ext { text-decoration: none; }
.em7-h3 { margin: 20px 0 8px; font-size: var(--t2); font-weight: 600; color: var(--ink); }
/* the AI card's headline */
.em7-aihead { margin: 0; font-size: var(--t2); font-weight: 600; color: var(--ink) !important; }
/* a flow's sales as an inline bar in the table: the number, then a track; the top seller in ember */
.em7-ib { display: inline-grid; grid-template-columns: 72px minmax(52px, auto); align-items: center; gap: 8px; justify-content: end; }
@media (max-width: 600px) { .em7-ib { grid-template-columns: auto; } .em7-ib-t { display: none; } }
@container (min-width: 601px) and (max-width: 1000px) { .em7-ib { grid-template-columns: 44px minmax(52px, auto); } }  /* a laptop's table: a shorter bar before the table scrolls */
/* what kind of thing it is, in small gray words: a pill is only for a state (DESIGN 5e) */
.em7-tag { margin-left: 8px; font-size: var(--t1); font-weight: 500; color: var(--muted); white-space: nowrap; }
.em7 .l7-rank-l b, .em7 .l7-rank-l small { overflow-wrap: anywhere; }

/* heatmap column words: the long word, or the short one on a phone */
.em7 .em7-hs { display: none; }
@media (max-width: 600px) { .em7 .em7-hl { display: none; } .em7 .em7-hs { display: inline; } .em7 .l7-heat .hx { word-spacing: normal; } }

/* ranked rows sit on the card's 12px inset: the row's own 10px padding is pulled back out (kit follow-up) */
.em7 .l7-rank { padding-left: 12px; padding-right: 12px; }
.em7 .l7-rank-r { margin-left: -10px; margin-right: -10px; width: calc(100% + 20px); }
/* top campaigns, top flows, best times: a long name wraps to two lines; the line under it stays one */
.em7 .em7-rk .l7-rank-l b { white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; line-height: 1.3; }
.em7 .em7-rk .l7-rank-l small { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; overflow-wrap: normal; }
@media (min-width: 601px) { .em7 .em7-rk .l7-rank-r { grid-template-columns: minmax(0, 1.4fr) minmax(64px, 1fr) auto; } }
/* the AI card: its own height (no stretched moves), and Why on the same left edge as the reason */
.em7-grid > .em7-next { align-self: start; }
.em7-next .l7-moves, .em7-next .l7-move { flex: none; }
.em7-next .l7-acts { flex-wrap: wrap; }
.em7-next .l7-acts .em7-ext .ic { width: 14px; height: 14px; }
/* Flows: Core is a mark on the flow's name */
.em7 .em7-fname { display: flex; align-items: center; gap: 8px; overflow: visible; min-width: 0; }
.em7 .em7-fname > span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.em7 .em7-fname .em7-tag { display: inline-flex; flex: none; margin-left: 0; }
@media (max-width: 600px) { .em7 .em7-ftbl .l7-tbl tbody th > span, .em7 .em7-ftbl .em7-fname > span:first-child { white-space: normal; overflow: visible; overflow-wrap: anywhere; } }
/* Flows table: between 600 and 1000 it keeps Flow, Status, Sales and Per person sent; the rest is in the flow's sheet */
@media (min-width: 601px) and (max-width: 1000px) { .em7 .em7-ftbl .l7-tbl tr > :nth-child(4), .em7 .em7-ftbl .l7-tbl tr > :nth-child(5), .em7 .em7-ftbl .l7-tbl tr > :nth-child(6) { display: none; } }
/* phone: 44px targets for this page's tabs (only while Email / SMS is on screen) */
@media (max-width: 767px) { body:has(.em7) .ptabs .ptab { min-height: var(--hit); } }

/* the core flows list */
.em7-open { display: grid; place-items: center; width: var(--hit); height: var(--hit); border-radius: var(--pill); color: var(--ink-2); }
.em7-open:hover { background: var(--row-hover); color: var(--ink); }
.em7-open .ic { width: 16px; height: 16px; }
.em7-core { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 24px; }
.em7-core li { display: grid; grid-template-columns: minmax(0, 1fr) auto 44px; align-items: center; gap: 8px; min-height: 48px; border-top: 1px solid var(--line); font-size: var(--t2); color: var(--ink); }
.em7-core li:nth-child(-n+2) { border-top: 0; }
.em7-cn { display: grid; min-width: 0; }
.em7-core .l7-state { justify-self: end; white-space: nowrap; }
@media (max-width: 600px) { .em7-core { grid-template-columns: minmax(0, 1fr); } .em7-core li:nth-child(2) { border-top: 1px solid var(--line); } }
/* beside the suggestions the flows run down one column, so the two cards end together */
.em7-next + .l7-card .em7-core { grid-template-columns: minmax(0, 1fr); } .em7-next + .l7-card .em7-core li:nth-child(2) { border-top: 1px solid var(--line); }

/* the send sheet: the email beside its numbers */
@media (min-width: 768px) { .l7-sheet:has(.em7-send) { width: min(1040px, calc(100% - 32px)); } }
.em7-send { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 24px; align-items: start; }
.em7-look { display: grid; gap: 12px; min-width: 0; }
.em7-env { display: grid; gap: 4px; font-size: var(--t2); color: var(--ink-2); }
.em7-env .em7-sent, .em7-from { display: inline-flex; align-items: center; gap: 8px; color: var(--muted); font-size: var(--t1); }
.em7-env .ic { width: 14px; height: 14px; }
.em7-subj { font-weight: 600; color: var(--ink); }
.em7-prev { margin: 0; color: var(--muted); }
.em7-bar { display: flex; justify-content: flex-start; }
.em7-stage { min-height: 360px; border-radius: var(--r2); background: var(--bg); box-shadow: inset 0 0 0 1px var(--line); overflow: hidden; display: grid; place-items: start center; }
.em7-stage > .em7-note, .em7-stage > .em7-quiet, .em7-stage > .l7-skel { margin: 16px; place-self: stretch; }
.em7-frame { display: block; width: 100%; height: 72vh; min-height: 480px; border: 0; background: #fff; }
.em7-stage.phone .em7-frame { width: 390px; max-width: 100%; }
.em7-stage.sms { place-items: center; padding: 24px; }
.em7-sms { display: grid; gap: 8px; max-width: 320px; }
.em7-bubble { padding: 12px 16px; border-radius: var(--r2) var(--r2) var(--r2) var(--r3); background: var(--surface); box-shadow: var(--sh-1); font-size: var(--t2); line-height: 1.45; white-space: pre-wrap; overflow-wrap: anywhere; }
.em7-sms-img { max-width: 100%; border-radius: var(--r2); }
.em7-side { display: grid; gap: 12px; position: sticky; top: 0; }
.em7-side .l7-sgrid, .em7-flow .l7-sgrid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
@media (max-width: 767px) {
  .em7-send { grid-template-columns: minmax(0, 1fr); }
  .em7-side { position: static; order: -1; }
  .em7-bar { display: none; }
  .em7-frame { height: 64vh; min-height: 360px; }
}
/* Campaigns: the newest sends as pictures of the email (audit 12-06). The row is always full: up to three sends are a
   picture with its words beside it, more are a picture over its words. Beside the chart (five sends or fewer) they are a
   list: small pictures, their words to the right */
.em7-pics { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 24px; margin: 0 12px 12px; }
.em7-pics.many { grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr)); }
.em7-pics.few { grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); }
/* no box of its own: the picture is the tile (a card, then a picture, never a box between them). The hover wash reaches 8px past it */
.em7-pic { display: grid; grid-template-rows: auto 1fr; gap: 8px; padding: 0; border: 0; border-radius: var(--r2); background: none; text-align: left; font: inherit; color: var(--ink); cursor: pointer; min-width: 0; }
.em7-pics.few .em7-pic { grid-template-rows: none; grid-template-columns: 160px minmax(0, 1fr); gap: 16px; }
@media (max-width: 600px) { .em7-pics.few .em7-pic { grid-template-columns: 120px minmax(0, 1fr); gap: 12px; } }
@media (min-width: 1001px) {
  .l7-pair > .l7-card > .em7-pics, .l7-pair > .l7-card > .em7-pics.few { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .l7-pair .em7-pics .em7-pic { grid-template-rows: none; grid-template-columns: 112px minmax(0, 1fr); gap: 16px; align-items: center; }
  .l7-pair .em7-pics:not(.few) .em7-pic { grid-template-columns: 80px minmax(0, 1fr); }
  .l7-pair .em7-pics .em7-pic:only-child { grid-template-columns: 224px minmax(0, 1fr); }
  .l7-pair .em7-pics .em7-pic-t { padding: 0; gap: 2px; }
  .l7-pair .em7-pics .em7-pic-t small { white-space: nowrap; }
}
@media (hover: hover) and (pointer: fine) { .em7-pic:hover { background: var(--row-hover); box-shadow: 0 0 0 8px var(--row-hover); } }
.em7-pic-t { display: grid; align-content: start; gap: 4px; min-width: 0; }
.em7-pics.few .em7-pic-t { padding: 8px 4px; } .em7-pics.few .em7-pic-t b, .em7-pics.few .em7-pic-t small { white-space: normal; }
.em7-pic-t b { font-size: var(--t2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.em7-pic-t small { font-size: var(--t1); color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.em7-pic-v { font-weight: 600; }
/* Flows: the off and draft flows folded under the live ones */
.em7-fold { margin: 12px 12px 0; }
.em7-to { display: block; } .em7-to b { display: block; font-weight: 500; } .em7-to small { display: block; font-size: var(--t1); color: var(--muted); max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;
