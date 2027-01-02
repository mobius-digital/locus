/* Sale day on v7 (pages/sale-day/v7.js): only the page-level rules the kit does not carry (pills, buttons, bars' corners,
   figures, the play mark, the stacked phone table and the focus ring are all the kit's). Every rule sits under
   .l7.sd7; tokens from v7-system.css only. Ember is the primary action (Approve) and the best hour bar; good and bad
   are goal state only (the ladder fills, the gap chips); the break-even, hold and goal ticks are ink. */

export const SD7_CSS = `
/* what this page draws itself starts where the card's title starts; the kit's parts bring their own 12px */
.l7.sd7 .l7-card > :not(.l7-card-h):not(.l7-ans):not(.l7-csub):not(.l7-withtbl):not(.l7-adwall):not(.l7-splitw):not(.l7-tbl):not(.l7-key):not(.l7-krow):not(.l7-sbox):not(.l7-shkey):not(p):not(small) { margin-left: 12px; margin-right: 12px; }
.l7.sd7 { display: flex; flex-direction: column; gap: var(--gap); min-width: 0; padding-top: 8px; }
.l7.sd7 > * { min-width: 0; }
.l7.sd7 .sd7-ask { margin: 0 0 4px; display: grid; gap: 8px; justify-items: start; }
.l7.sd7 .sd7-ask > * { justify-self: stretch; }
.l7.sd7 .sd7-vchip { display: none; justify-self: start; }
@media (max-width: 1000px) { .l7.sd7 .sd7-vchip { display: flex; } }
.l7.sd7 .sd7-say { margin: 0; max-width: 72ch; font-size: var(--t2); line-height: 1.5; color: var(--ink-2); text-wrap: pretty; }
.l7.sd7 .sd7-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: var(--gap); align-items: stretch; min-width: 0; }
.l7.sd7 .sd7-grid > * { min-width: 0; }
.l7.sd7 .sd7-w12 { grid-column: span 12; } .l7.sd7 .sd7-w7 { grid-column: span 7; } .l7.sd7 .sd7-w6 { grid-column: span 6; } .l7.sd7 .sd7-w5 { grid-column: span 5; }
@media (max-width: 1000px) { .l7.sd7 .sd7-grid > [class*='sd7-w'] { grid-column: span 12; } }
.l7.sd7 .l7-tile .l7-lbl { align-items: flex-start; } .l7.sd7 .l7-tile .l7-lbl > span:first-child { white-space: normal; overflow: visible; text-overflow: clip; }
.l7.sd7 .sd7-tsub { display: flex; margin: 8px 0 4px; min-height: 0; min-width: 0; max-width: 100%; } .l7.sd7 .sd7-tsub:has(.sd7-quiet) { margin: 0; }
.l7.sd7 .sd7-sofar { display: inline-grid; justify-items: end; gap: 1px; line-height: 1.2; }
@container (max-width: 600px) { .l7.sd7 .sd7-sofar { justify-items: start; } }
.l7.sd7 .sd7-sofar small { font-size: var(--t1); color: var(--muted); }
.l7.sd7 .sd7-quiet { font-size: var(--t2); color: var(--muted); } .l7.sd7 .l7-tile .sd7-quiet { font-size: var(--t1); font-weight: 500; }
.l7.sd7 .sd7-note { margin: 16px 0 0; font-size: var(--t2); line-height: 1.5; color: var(--muted); max-width: 72ch; }
.l7.sd7 .sd7-note a { color: var(--ink); text-underline-offset: 3px; }
.l7.sd7 .sd7-foot { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 20px; }
.l7.sd7 .sd7-foot a.l7-btn { text-decoration: none; }
.l7.sd7 .sd7-h3 { margin: 24px 0 8px; font-size: var(--t2); font-weight: 600; color: var(--ink); }

/* the sale strip: name, day pips, clock, model */
.l7.sd7 .sd7-strip { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; margin-top: 4px; }
.l7.sd7 .sd7-sale { display: inline-flex; align-items: center; gap: 8px; font-size: var(--t2); color: var(--ink-2); }
.l7.sd7 .sd7-sale b { color: var(--ink); font-weight: 600; }
.l7.sd7 .sd7-sale .ic { width: 16px; height: 16px; color: var(--ink-2); }
.l7.sd7 .sd7-pips { display: flex; gap: 8px; flex-wrap: wrap; }
.l7.sd7 .sd7-pip { width: var(--ctl-md); height: var(--ctl-md); border-radius: var(--pill); border: 1px solid var(--line-strong); background: var(--surface); color: var(--ink-2);
  font: inherit; font-size: var(--t2); font-weight: 600; cursor: pointer; transition: transform var(--d-press) var(--ease-out), background var(--d-fast) var(--ease-out); }
@media (hover: hover) and (pointer: fine) { .l7.sd7 .sd7-pip:hover:not([disabled]) { background: var(--row-hover); color: var(--ink); } }
.l7.sd7 .sd7-pip:active:not([disabled]) { transform: scale(.96); }
.l7.sd7 .sd7-pip.today { border-color: var(--ink); color: var(--ink); }
.l7.sd7 .sd7-pip.on { background: var(--ink); color: var(--bg); border-color: var(--ink); }
.l7.sd7 .sd7-pip.future { border-style: dashed; color: var(--muted); cursor: default; }
.l7.sd7 .sd7-meta { display: inline-flex; align-items: center; gap: 8px; font-size: var(--t2); color: var(--muted); }
.l7.sd7 .sd7-meta b { color: var(--ink); font-weight: 600; }
.l7.sd7 .sd7-meta .ic { width: 14px; height: 14px; }

/* Raise, hold or cut? */
.l7.sd7 .sd7-verdict { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin-top: 4px; }
.l7.sd7 .sd7-reason { margin: 12px 0 0; font-size: var(--t2); line-height: 1.5; color: var(--ink-2); max-width: 62ch; }
.l7.sd7 .sd7-call .l7-sgrid { margin-top: 16px; }
.l7.sd7 .sd7-moves { list-style: none; margin: 0; padding: 0; display: grid; }
.l7.sd7 .sd7-moves li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px 16px; align-items: center; padding: 12px 0; border-top: 1px solid var(--line); }
.l7.sd7 .sd7-moves li:first-child { border-top: 0; }
.l7.sd7 .sd7-mv-n { display: grid; gap: 2px; min-width: 0; }
.l7.sd7 .sd7-mv-n b { font-size: var(--t2); font-weight: 600; color: var(--ink); overflow-wrap: anywhere; }
.l7.sd7 .sd7-mv-n small { font-size: var(--t2); line-height: 1.45; color: var(--muted); }
.l7.sd7 .sd7-mv-n small.sd7-rebased { color: var(--ink-2); }
.l7.sd7 .sd7-mv-a { justify-self: end; display: inline-flex; align-items: center; gap: 8px; font-size: var(--t2); font-weight: 600; color: var(--ink); text-align: right; }
.l7.sd7 .sd7-mv-a .ic { width: 16px; height: 16px; flex: none; }
.l7.sd7 .sd7-mv-a.good .ic { color: var(--good); } .l7.sd7 .sd7-mv-a.bad .ic { color: var(--bad); }
.l7.sd7 .sd7-moves li.hold .sd7-mv-a { font-weight: 500; color: var(--muted); }
.l7.sd7 .sd7-moves li.hold .sd7-mv-n b { color: var(--ink-2); font-weight: 500; }
@media (max-width: 600px) { .l7.sd7 .sd7-moves li { grid-template-columns: minmax(0, 1fr); } .l7.sd7 .sd7-mv-a { justify-self: start; text-align: left; } }

/* the ladder: store MER rows on one scale with break-even, hold and goal */
.l7.sd7 .sd7-marks, .l7.sd7 .sd7-lrow, .l7.sd7 .sd7-axis { display: grid; grid-template-columns: 96px minmax(0, 1fr) 132px; gap: 0 16px; align-items: center; }
.l7.sd7 .sd7-marks { margin-top: 8px; height: 54px; align-items: end; }
.l7.sd7 .sd7-mk-row { position: relative; height: 100%; }
.l7.sd7 .sd7-mk { position: absolute; bottom: calc(var(--row) * 18px); transform: translateX(-50%); font-size: var(--t1); font-weight: 600; color: var(--ink-2); white-space: nowrap; }
.l7.sd7 .sd7-mk.left { transform: translateX(-100%); }
.l7.sd7 .sd7-ladder { display: grid; gap: 16px; margin-top: 8px; }
.l7.sd7 .sd7-live { margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--line); }
.l7.sd7 .sd7-ll { display: grid; gap: 2px; min-width: 0; }
.l7.sd7 .sd7-ll b { font-size: var(--t2); font-weight: 600; color: var(--ink); }
.l7.sd7 .sd7-lsrc { display: block; margin-top: 8px; }
.l7.sd7 .sd7-lsub { grid-column: 1 / -1; margin-top: 8px; font-size: var(--t1); line-height: 1.4; color: var(--muted); }
.l7.sd7 .sd7-lv { display: grid; justify-items: end; gap: 4px; }
.l7.sd7 .sd7-lv .l7-num { font-family: var(--sans); font-size: var(--t2); font-weight: 600; letter-spacing: 0; color: var(--ink); }
.l7.sd7 .sd7-tk { position: absolute; top: -4px; bottom: -4px; width: 2px; margin-left: -1px; border-radius: var(--r3); background: var(--ink); }
.l7.sd7 .sd7-tk.be { background: var(--ink-2); } .l7.sd7 .sd7-tk.hold { background: var(--muted); }
.l7.sd7 .sd7-tk.now { background: var(--ink); }
.l7.sd7 .l7-track.sd7-none { background: none; }
.l7.sd7 .sd7-few { position: absolute; left: 0; top: 50%; transform: translateY(-50%); font-size: var(--t1); color: var(--muted); white-space: nowrap; }
.l7.sd7 .sd7-axis { margin-top: 8px; font-size: var(--t1); color: var(--muted); }
.l7.sd7 .sd7-axis > div { display: flex; justify-content: space-between; }
/* a card under 560px wide gives the bar its own full line: the name and the number stand above it */
.l7.sd7 .sd7-lad { container: sdlad / inline-size; }
@container sdlad (max-width: 560px) {
  .l7.sd7 .sd7-marks, .l7.sd7 .sd7-lrow, .l7.sd7 .sd7-axis { grid-template-columns: minmax(0, 1fr) auto; }
  .l7.sd7 .sd7-marks > span, .l7.sd7 .sd7-axis > span { display: none; }
  .l7.sd7 .sd7-marks .sd7-mk-row, .l7.sd7 .sd7-axis > div { grid-column: 1 / -1; }
  .l7.sd7 .sd7-lt { grid-column: 1 / -1; grid-row: 2; margin-top: 8px; }
  .l7.sd7 .sd7-lv { display: flex; align-items: center; gap: 8px; } .l7.sd7 .sd7-ll { align-self: center; }
}

/* Are we on pace? */
.l7.sd7 .sd7-pb { display: grid; gap: 12px; margin-top: 16px; }
.l7.sd7 .sd7-pb + .sd7-pb { margin-top: 24px; }
.l7.sd7 .sd7-pb-h { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; font-size: var(--t2); color: var(--ink-2); }
.l7.sd7 .sd7-pb-h b { font-weight: 600; color: var(--ink); }
.l7.sd7 .sd7-pb-t { margin: 0; font-size: var(--t2); line-height: 1.45; color: var(--muted); }
.l7.sd7 .sd7-pb-t.sd7-hot-t { margin-top: 12px; color: var(--bad); font-weight: 600; }
.l7.sd7 .l7-tile.sd7-hot { outline: 1px solid color-mix(in oklab, var(--bad) 50%, transparent); outline-offset: -1px; }

/* What changed today */
.l7.sd7 .sd7-chl { list-style: none; margin: 4px 0 0; padding: 0; display: grid; }
.l7.sd7 .sd7-chl li { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 12px; padding: 12px 0; border-top: 1px solid var(--line); }
.l7.sd7 .sd7-chl li:first-child { border-top: 0; }
.l7.sd7 .sd7-chl time { font-size: var(--t1); color: var(--muted); padding-top: 2px; }
.l7.sd7 .sd7-chs { display: grid; gap: 2px; min-width: 0; font-size: var(--t2); line-height: 1.4; color: var(--ink); overflow-wrap: anywhere; }
.l7.sd7 .sd7-chs small { font-size: var(--t1); color: var(--muted); }

/* the hour axis: the page picks the labelled hours (12pm always among them); the kit's fit pass must not hide them */
.l7.sd7 .sd7-hours .l7-xl span.sd7-x { visibility: visible !important; }

/* channels and days */
.l7.sd7 .sd7-ch .l7-splitw { margin: 8px 0 16px; }
.l7.sd7 .sd7-ch .l7-split-s { min-width: 24px; }

.l7.sd7 .sd7-days .sd7-quiet { font-size: var(--t1); }
@media (max-width: 767px) { .l7.sd7 .sd7-pip { width: var(--hit); height: var(--hit); } }

@media (prefers-reduced-motion: reduce) { .l7.sd7 .sd7-pip { transition: background var(--d-fast) linear; } .l7.sd7 .sd7-pip:active:not([disabled]) { transform: none; background: var(--row-hover); } }
`;
