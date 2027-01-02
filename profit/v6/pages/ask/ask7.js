/* The Ask panel in the new look (look.js isV7). panel.js imports this module only then, adds these rules after its own
   and gives the panel the classes ask7 and l7. Same panel, same parts, same reads and writes: this file is the look.
     1280px and wider: a floating card 12px off the right, top and bottom edges; the page narrows to make room.
     768 to 1279px: the same card over the page.
     Under 768px: a bottom sheet, edge to edge like every other sheet on a phone.
   The one ember use is the ring beside the panel's name (the same ring as the top bar's Ask button). Questions are
   ink bubbles, answers are raised tiles, a proposed change is an inner card, the composer is a sunk well with a
   48px send button. Tokens only; every rule sits under .ask7 (or the v7 html for the page's room). */

import { PANEL_W, DOCK_MIN } from './styles.js';

/** How far the floating card sits from the window edges on a desk. */
export const INSET = 12;

export const CSS = `
.ask-panel.ask7 { top: ${INSET}px; right: ${INSET}px; bottom: ${INSET}px; width: ${PANEL_W}px; max-width: calc(100vw - ${INSET * 2}px); border-radius: var(--r1); overflow: hidden;
  background: linear-gradient(180deg, var(--surface), var(--surface-b)); box-shadow: var(--sh-card); font-family: var(--sans); font-weight: var(--w-body);
  animation: l7ask-in var(--d-sheet) var(--ease-slide); }
@keyframes l7ask-in { from { opacity: 0; transform: translateX(24px); } }
@media (min-width: ${DOCK_MIN}px) {
  :root[data-look="v7"] body.lx-ask-on .main { padding-right: ${PANEL_W + INSET}px; }
  .ask-panel.ask7 { box-shadow: var(--sh-card); }
  :root[data-look="v7"] body.lx-ask-on .note-fab { right: calc(${PANEL_W + INSET}px + var(--sp-4)); }
}

@media (min-width: ${DOCK_MIN}px) and (max-width: 1439px) {
  /* four tiles go two by two beside the panel, or their words are cut and a six figure number runs past its tile */
  :root[data-look="v7"] body.lx-ask-on .l7-krow.l7-k4, :root[data-look="v7"] body.lx-ask-on .l7-hstats:has(> :nth-child(4):last-child), :root[data-look="v7"] body.lx-ask-on .l7-krow:has(> .l7-tile:nth-child(4):last-child), :root[data-look="v7"] body.lx-ask-on .l7-quad { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  /* three tiles: two and a wide one, as on a phone */
  :root[data-look="v7"] body.lx-ask-on .l7-krow:has(> .l7-tile:nth-child(3):last-child) { grid-template-columns: repeat(2, minmax(0, 1fr)); } :root[data-look="v7"] body.lx-ask-on .l7-krow > .l7-tile:nth-child(3):last-child { grid-column: 1 / -1; }
}

/* head: the ember ring, the name, the page it is about, a quiet close (the same as every sheet's) */
.ask7 .ask-h { gap: 12px; padding: 16px 12px 8px 20px; box-shadow: none; }
.ask7 .ask-gem { width: 24px; height: 24px; border-radius: var(--pill); background: none; border: 4px solid var(--ember); }
.ask7 .ask-gem .ic { display: none; }
.ask7 .ask-t { gap: 4px; }
.ask7 .ask-t h2 { font-family: var(--display); font-size: var(--t3); line-height: 1.2; font-weight: 700; letter-spacing: -.01em; }
.ask7 .ask-t p { font-size: var(--t1); line-height: 1.3; color: var(--muted); font-weight: 500; }
.ask7 .ask-h .btn.icon { width: var(--ctl-md); height: var(--ctl-md); border-radius: var(--pill); color: var(--ink-2); background: none; box-shadow: none; }
@media (hover: hover) { .ask7 .ask-h .btn.icon:hover { background: color-mix(in oklab, var(--ink) 6%, transparent); } }

/* body: the context chip, the suggestions, the thread */
.ask7 .ask-b { padding: 8px 20px 20px; gap: 16px; }
.ask7 .ask-ctx { justify-self: start; align-items: center; gap: 8px; padding: 7px 12px; border-radius: var(--r2); font-size: var(--t1); line-height: 1.4; font-weight: 500; color: var(--ink-2);
  background: color-mix(in oklab, var(--ink) 6%, transparent); }
.ask7 .ask-ctx .ic { width: 14px; height: 14px; margin: 0; color: var(--muted); }
.ask7 .ask-sug { display: grid; gap: 0; }
.ask7 .ask-sug .lab { font-size: var(--t1); font-weight: 600; color: var(--muted); margin: 4px 0; }
/* a question you can press is a row, like a menu's: flat, a line between two of them, an arrow at its end. No box and no
   shadow, those belong to a tile. A long question takes a second line */
.ask7 .ask-try { min-height: 44px; display: flex; align-items: center; justify-content: space-between; gap: 12px; max-width: none; margin: 0 -12px; padding: 8px 12px; border-radius: var(--r2); font-size: var(--t2); line-height: 1.4; font-weight: 500; text-align: left; color: var(--ink);
  background: none; box-shadow: none; transition: background-color var(--d-fast) ease; }
.ask7 .ask-try + .ask-try { position: relative; }
.ask7 .ask-try + .ask-try::before { content: ''; position: absolute; left: 12px; right: 12px; top: 0; height: 1px; background: var(--line); }
.ask7 .ask-try::after { content: ''; flex: none; width: 6px; height: 6px; margin-right: 4px; border: solid var(--muted); border-width: 1.75px 1.75px 0 0; transform: rotate(45deg); }
@media (hover: hover) { .ask7 .ask-try:not([aria-disabled="true"]):hover { background: color-mix(in oklab, var(--ink) 6%, transparent); color: var(--ink); } }
.ask7 .ask-try:active:not([aria-disabled="true"]) { background: color-mix(in oklab, var(--ink) 10%, transparent); }
.ask7 .ask-try:focus-visible { outline: 2px solid var(--ink); outline-offset: -2px; box-shadow: none; }

.ask7 .ask-list { gap: 24px; }
.ask7 .ask-a { gap: 10px; }
.ask7 .ask-q span { padding: 10px 16px; border-radius: var(--r2) var(--r2) var(--r3) var(--r2); background: var(--act-bg); color: var(--act-ink); font-size: var(--t2); line-height: 1.45; font-weight: 500; }
.ask7 .ask-card { gap: 12px; padding: 16px; border-radius: var(--r2); background: linear-gradient(180deg, var(--tile-a), var(--tile-b)); box-shadow: var(--sh-tile); }
.ask7 .ask-by { font-size: var(--t1); font-weight: 600; letter-spacing: 0; text-transform: none; color: var(--muted); }
.ask7 .ask-w { gap: 10px; font-size: var(--t2); line-height: 1.55; color: var(--ink); text-wrap: pretty; }
.ask7 .ask-a.err .ask-w { color: var(--bad); }
.ask7 .ask-foot { gap: 8px 12px; padding-top: 12px; border-top: 1px solid var(--line); }
.ask7 .ask-src, .ask7 .ask-cost { font-size: var(--t1); color: var(--muted); }
.ask7 .ask-open { display: inline-flex; align-items: center; min-height: 44px; font-size: var(--t2); font-weight: 600; color: var(--ink); text-underline-offset: 3px; }

/* a proposed change: an inner card; Apply is the ink pill (light on dark), No thanks the raised one */
.ask7 .ask-p { gap: 8px; padding: 14px 16px 16px; border-radius: var(--r2); background: var(--surface); box-shadow: var(--sh-inner); }
.ask7 .ask-p-k { font-size: var(--t1); font-weight: 600; letter-spacing: 0; text-transform: none; color: var(--muted); }
.ask7 .ask-p b { font-size: var(--t2); line-height: 1.4; }
.ask7 .ask-p ul, .ask7 .ask-p ol { font-size: var(--t2); line-height: 1.5; }
.ask7 .ask-p ol small { font-size: var(--t1); }
.ask7 .ask-p-act { gap: 8px; padding-top: 4px; }
.ask7 .ask-p-act .btn { flex: 1; }
.ask7 .ask-p-st { font-size: var(--t2); line-height: 1.5; }
.ask7 .ask-p.warn { background: var(--warn-bg); box-shadow: inset 0 0 0 1px var(--warn-dot); }

/* the kit's buttons inside the panel wear the pills */
.ask7 .ask-card .btn, .ask7 .ask-f .btn { height: var(--ctl-md); padding: 0 16px; border-radius: var(--pill); font-size: var(--t2); font-weight: 600; transition: transform var(--d-press) var(--ease-out); }
.ask7 .ask-foot .btn.sm { padding: 0 14px; font-size: var(--t1); }
.ask7 .btn.primary { background: var(--ink); color: var(--surface); box-shadow: none; }
.ask7 .btn.secondary { background: var(--btn-a); color: var(--ink); box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--ink) 13%, transparent); }
.ask7 .btn:active:not([aria-disabled="true"]) { transform: scale(.97); }
.ask7 .btn[aria-disabled="true"] { opacity: .55; }
.ask7 .btn:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }

.ask7 .ask-wait { gap: 10px; font-size: var(--t2); color: var(--ink-2); }
.ask7 .ask-dot { background: var(--ink-2); }

/* the composer: a sunk well and a 48px send */
.ask7 .ask-f { gap: 8px; padding: 12px; box-shadow: 0 -1px 0 var(--line); background: none; }
.ask7 .ask-row { gap: 8px; }
.ask7 .ask-in { min-height: 48px; padding: 13px 18px; border-radius: var(--r1); background: var(--sunk); box-shadow: var(--sh-sunk); font-size: var(--t2); line-height: 1.5; color: var(--ink); }
.ask7 .ask-in::placeholder { color: var(--muted); }
.ask7 .ask-in:focus-visible { box-shadow: var(--sh-sunk), 0 0 0 2px var(--ink); }
/* the row is the text box (every width left) and a 48px round ember send; display and width are set here on purpose,
   so no page's class (My day's old .md root once turned every md button into a full width grid) can squeeze the box */
.ask7 .ask-row { display: flex; align-items: flex-end; }
.ask7 .ask-row .ask-in { flex: 1 1 auto; width: auto; min-width: 0; }
.ask7 .ask-row .btn.ask-send { display: inline-flex; flex: 0 0 48px; width: 48px; min-width: 48px; height: 48px; padding: 0; border-radius: var(--pill); grid-template-columns: none;
  background: linear-gradient(180deg, var(--ember-hi), var(--ember) 60%, var(--ember-lo)); color: var(--on-ember); box-shadow: var(--sh-tile); }
.ask7 .ask-send .ic { width: 20px; height: 20px; margin: 0; }
.ask7 .ask-send .btn-l { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.ask7 .ask-send[aria-disabled="true"] { opacity: .5; }
.ask7 .ask-note { padding: 0 8px; font-size: var(--t1); line-height: 1.4; color: var(--muted); }

@media (max-width: 767px) {
  .ask-panel.ask7 { top: auto; left: 0; right: 0; bottom: 0; width: auto; max-width: none; height: min(86dvh, 720px);
    padding-bottom: env(safe-area-inset-bottom); border-radius: var(--r1) var(--r1) 0 0; animation-name: l7ask-up; }
  @keyframes l7ask-up { from { opacity: 0; transform: translateY(40px); } }
  .ask7 .ask-grab { width: 36px; height: 4px; border-radius: var(--pill); background: var(--muted); opacity: .5; margin: 12px auto 0; }
  .ask7 .ask-h { padding: 8px 12px 8px 16px; }
  .ask7 .ask-h .btn.icon { width: var(--hit); height: var(--hit); }
  .ask7 .ask-card .btn, .ask7 .ask-f .btn { min-height: var(--hit); }
  .ask7 .ask-b { padding: 8px 16px 16px; }
  .ask7 .ask-in { font-size: var(--tf); }
  .ask7 .ask-f { padding: 10px; }
}
@media (prefers-reduced-motion: reduce) { .ask-panel.ask7 { animation: none; } }
html[data-motion="reduced"] .ask-panel.ask7, html.still .ask-panel.ask7 { animation: none; }
`;
