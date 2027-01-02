/* Brand settings on v7 (pages/settings/v7.js): only the page-level rules the kit does not carry. Every rule sits under
   .l7.st7 (the page) or .st7-ask7 / .st7-form (its sheets, which also carry .l7); tokens from v7-system.css only.
   Ember goes on the primary actions (save, add a cost, install), the active tab and the measure the calls judge on.
   Type: six sizes only (12 / 14 / 16 phone inputs / 18 / 20 rule words / 24 tile numbers / the question at 28), weights 500 against 700. */

import { addStyles } from '../../kit.js';

export const ST7_CSS = `
.l7.st7 { display: flex; flex-direction: column; gap: var(--gap); min-width: 0; padding-top: 8px; }
.st7 > * { min-width: 0; }
.st7-ask { display: grid; gap: 4px; }
.st7-say { margin: 0; max-width: 72ch; min-height: 1.5em; font-size: var(--t2); font-weight: 500; line-height: 1.5; color: var(--ink-2); text-wrap: pretty; }

/* the kit parts on this page join the same scale: 12 / 14 / 18 / 28, weight 500 for reading text, 700 for names and values */
.l7.st7 .l7-ans { font-size: var(--t2); font-weight: 500; }
.l7.st7 .l7-hint, .st7-tsub, .st7-count { font-weight: 500; }
.l7.st7 .l7-field > label, .st7-pl { font-weight: 700; }
/* one row of tiles that fit their words; each opens its section */
.st7-krow { display: grid; grid-template-columns: repeat(auto-fit, minmax(176px, 1fr)); }
.st7-krow .l7-skel { grid-column: 1 / -1; }
/* five tiles: always one row (five columns, or the scroll strip under 600px) */
.st7-krow[data-n="5"] { grid-template-columns: repeat(5, minmax(0, 1fr)); }
/* the browser's own surfaces carry the page color */
.l7.st7 ::selection, .l7-sheet .st7-form ::selection { background: color-mix(in oklab, var(--ember) 26%, transparent); color: var(--ink); }
.l7.st7 input, .l7-sheet .st7-form input, .l7-sheet .st7-form textarea { caret-color: var(--ember); }
.st7 .st7-krow .l7-tile { text-align: left; gap: 8px; min-height: 0; }
/* a long label (or a longer language) wraps inside its tile, never past the screen */
.st7 .st7-krow .l7-lbl { min-width: 0; }
.st7 .st7-krow .l7-lbl span, .st7 .st7-krow .l7-num, .st7-tsub { white-space: normal; overflow-wrap: anywhere; }
.st7-tsub { font-size: var(--t1); color: var(--muted); }
.st7-tabs { min-width: 0; }
.st7-tabs .l7-tabs::-webkit-scrollbar { display: none; }
/* a strip wider than the screen fades at the edge that has more tabs past it */
.st7-tabs.fr .l7-tabs { -webkit-mask-image: linear-gradient(90deg, black calc(100% - 40px), transparent); mask-image: linear-gradient(90deg, black calc(100% - 40px), transparent); }
.st7-tabs.fl .l7-tabs { -webkit-mask-image: linear-gradient(90deg, transparent, black 40px); mask-image: linear-gradient(90deg, transparent, black 40px); }
.st7-tabs.fl.fr .l7-tabs { -webkit-mask-image: linear-gradient(90deg, transparent, black 40px, black calc(100% - 40px), transparent); mask-image: linear-gradient(90deg, transparent, black 40px, black calc(100% - 40px), transparent); }

/* the section grid: 12 columns, full width under 1000px */
.st7-sec { display: flex; flex-direction: column; gap: var(--gap); min-width: 0; }
.st7-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: var(--gap); align-items: start; min-width: 0; }
.st7-grid > * { min-width: 0; }
.st7-w12 { grid-column: span 12; } .st7-w7 { grid-column: span 7; } .st7-w6 { grid-column: span 6; } .st7-w5 { grid-column: span 5; }
.st7-grid.fill { align-items: stretch; }
.st7-fill { display: flex; flex-direction: column; }
.st7 .st7-grid.fill > .st7-fill { align-self: start; }
@media (max-width: 1000px) { .st7-grid.fill { align-items: start; } }
.st7-grid.fill > .st7-col > :last-child { flex: 1 0 auto; }
@media (max-width: 1180px) and (min-width: 1001px) { .st7-fields.three { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 1000px) { .st7-grid > [class*='st7-w'] { grid-column: span 12; } }
/* the goal form beside what reads it: a side column as wide as its rows need, so the two columns end together */
@media (min-width: 1240px) { .st7-grid.fill:has(> .st7-col ~ .st7-col) { grid-template-columns: minmax(0, 1fr) 352px; } .st7-grid.fill > .st7-col:is(:first-child, .st7-col ~ .st7-col) { grid-column: auto; } }

/* inside a card: the 12px card padding plus 12px, so text lines up with the card title */
.st7-in { padding: 0 12px 12px; display: flex; flex-direction: column; gap: 16px; }
.st7-meas { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; }
/* a segmented control wider than a phone scrolls inside its own row, never the page */
.st7-segw { max-width: 100%; overflow-x: auto; scrollbar-width: none; padding: 2px; margin: -2px; }
.st7-segw::-webkit-scrollbar { display: none; }
.st7-lbl { font-size: var(--t1); font-weight: 500; color: var(--ink-2); }
.st7-ro { font-size: var(--t2); font-weight: 700; color: var(--ink); }
.st7-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px 20px; margin-bottom: -12px; }
/* two fields in a row share their lines, so the boxes stand level when one label takes two */
.st7-fields > .l7-field { display: grid; grid-row: span 4; grid-template-rows: subgrid; margin-bottom: 10px; } .st7-fields > .l7-field > label { align-self: end; }
.st7-fields.three { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.st7-in > div:empty { display: none; }
.st7-fields .l7-field > label { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 8px; min-height: 24px; }
.st7-pl { display: inline-flex; align-items: center; gap: 8px; }
.st7-pl svg { width: 16px; height: 16px; flex: none; }
.st7-h3 { margin: 8px 0 0; font-size: var(--t2); line-height: 1.5; font-weight: 600; color: var(--ink); }
.st7-sub { margin: 0; font-size: var(--t2); font-weight: 500; line-height: 1.5; color: var(--ink-2); max-width: 64ch; }
.st7-h3 + .st7-sub { margin-top: -12px; }
.st7-note { display: flex; gap: 8px; align-items: flex-start; margin: 4px 12px 8px; font-size: var(--t1); line-height: 1.5; color: var(--muted); max-width: 72ch; }
.st7-in .st7-note { margin: 0; }
.st7-note .ic { width: 14px; height: 14px; flex: none; margin-top: 2px; }
.st7-lock { display: flex; gap: 8px; align-items: center; margin: 4px 12px 8px; font-size: var(--t1); color: var(--muted); }
.st7-lock .ic { width: 14px; height: 14px; flex: none; }
.st7-err { margin: 8px 12px 0; font-size: var(--t2); color: var(--bad); }
.st7-err[hidden] { display: none; }

/* the ad rules as sentences, number boxes inline */
/* rule sentences in two columns with a line between them, each led by its word (never a card inside a card); the same in Ad call rules and Buying calls */
.st7-rules { padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 32px; }
.st7-rule { margin: 0; max-width: none; padding: 16px 0; font-size: var(--t2); font-weight: 500; line-height: 1.6; color: var(--ink-2); border-top: 1px solid var(--line); text-wrap: pretty; }
.st7-rules > :last-child:nth-child(odd) { grid-column: 1 / -1; }
.st7-rule > b { display: block; margin-bottom: 4px; font-size: var(--t2); line-height: 1.4; color: var(--ink); font-weight: 600; }
.st7-nw { white-space: nowrap; }
.st7-rr { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 52px; color: var(--ink-2); } .st7-rr > .st7-nb.l7-in { flex: none; margin: 0; min-width: 104px; } .st7-rule > .st7-sub { margin: 0; }
@media (max-width: 1000px) { .st7-rules { grid-template-columns: minmax(0, 1fr); } }
.st7-nb.l7-in { display: inline-flex; align-items: center; gap: 4px; width: auto; margin: 4px 2px; vertical-align: middle; cursor: text; }
.st7-nb i { font-style: normal; font-size: var(--t1); color: var(--muted); }
/* the number in it is bare: the box around it is the field. Four :not()s outweigh the kit's own rule for a bare input */
.l7.st7 .st7-nb input.st7-ni:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]) { width: 4ch; padding: 0; border: 0; border-radius: 0; outline: none; box-shadow: none; background: none; }
@supports (field-sizing: content) { .l7.st7 .st7-nb input.st7-ni:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]) { field-sizing: content; width: auto; min-width: 1ch; max-width: 12ch; } }
.st7-ni::placeholder { color: var(--muted); opacity: 1; }
.st7-nb:focus-within { outline: 2px solid var(--ink); outline-offset: 2px; }  /* the box wears the one ring, not the number in it too */
.st7-nb.off { background: var(--sunk); }

/* a list of label / value rows inside a card (no card inside a card) */
.st7-list { list-style: none; margin: 0; padding: 0 12px 8px; display: grid; }
.st7-list li { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 56px; padding: 8px 0; border-top: 1px solid var(--line); }
.st7-list li:first-child { border-top: 0; }
.st7-lt { display: grid; gap: 2px; min-width: 0; }
.st7-lt b { font-size: var(--t2); font-weight: 700; color: var(--ink); overflow-wrap: break-word; }
.st7-lt small { font-size: var(--t1); font-weight: 500; color: var(--muted); overflow-wrap: anywhere; }
.st7-lv { font-size: var(--t2); font-weight: 600; color: var(--ink); text-align: right; }
.st7-in .st7-list { padding: 0; }
.st7-lv.word { max-width: 28ch; text-wrap: balance; }
.l7.st7 .l7-tbl .st7-lt { display: grid; white-space: normal; }
.st7-lv.none { font-weight: 500; color: var(--muted); }
.st7 .st7-pill { flex: none; font-size: var(--t1); padding: 4px 12px 4px 8px; }
.st7 .st7-pill .ic { width: 14px; height: 14px; }
.st7-links { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 12px 12px; }
.st7-links a, .st7-cx a { text-decoration: none; }

/* the one save bar (savebar.js), under the cards it saves */
.st7-save { position: sticky; bottom: 16px; z-index: 3; display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px; padding: 12px 12px 12px 24px; border-radius: var(--r1);
  background: linear-gradient(180deg, var(--surface), var(--surface-b)); box-shadow: var(--sh-card); }
.st7-save { transition: box-shadow var(--d-fast) var(--ease-out); }
/* only unsaved changes float over the page; a clean sheet's bar rests at the end, out of the way.
   It floats above the app's Send a note pill (fixed, bottom right) */
.st7-save:not(.dirty) { position: static; }
.st7-save.dirty { bottom: 76px; }
.st7-save.dirty { box-shadow: var(--sh-card), 0 0 0 1px color-mix(in oklab, var(--ember) 45%, transparent); }
.st7-save.dirty .st7-count { color: var(--ink); font-weight: 700; }
.st7-save .sp { flex: 1; }
.st7-count { font-size: var(--t2); color: var(--ink-2); }
.st7-save .st7-err { margin: 0; flex-basis: 100%; order: 9; }


/* fixed cost rows: the table sits inside the card's text edges (dividers no wider than the words), 12px above and
   below every row's words */
.l7.st7 #st7-fixed .l7-tbl { margin: 0 12px 8px; width: auto; }
.l7.st7 #st7-fixed .l7-tbl thead th, .l7.st7 #st7-fixed .l7-tbl tbody th, .l7.st7 #st7-fixed .l7-tbl tbody td { height: auto; padding-top: 12px; padding-bottom: 12px; }
.l7.st7 #st7-fixed .l7-tbl thead th:first-child, .l7.st7 #st7-fixed .l7-tbl tbody tr > :first-child { padding-left: 0; }
.l7.st7 #st7-fixed .l7-tbl thead th:last-child, .l7.st7 #st7-fixed .l7-tbl tbody tr > :last-child { padding-right: 0; }
.l7.st7 #st7-fixed .l7-tbl tbody tr:last-child > * { border-bottom: 0; }
.l7.st7 #st7-fixed .st7-ra { width: 100%; }
/* fixed cost rows */
.st7-ra { display: inline-flex; gap: 8px; justify-content: flex-end; }
.st7-ra .l7-btn { padding: 0 12px; }
/* fixed costs in a narrow card: the name gets the whole first line, the amount and Edit / Remove share the second */
@container (max-width: 600px) {
  .l7.st7 #st7-fixed .l7-tbl tr { grid-template-columns: minmax(0, 1fr) auto; gap: 8px 12px; padding: 12px 0; }
  .l7.st7 #st7-fixed .l7-tbl tbody tr:last-child { border-bottom: 0; }
  .l7.st7 #st7-fixed .l7-tbl tbody th, .l7.st7 #st7-fixed .l7-tbl tbody td { padding: 0; }
  .l7.st7 #st7-fixed .l7-tbl tbody th { grid-column: 1 / -1; max-width: none; }
  .l7.st7 #st7-fixed .l7-tbl td.keep { align-items: flex-start; }
  .l7.st7 #st7-fixed .l7-tbl td.keep::before { content: none; }
  .l7.st7 #st7-fixed .l7-tbl td.keep:last-child { align-items: flex-end; }
}

/* connections */
.st7-cons { list-style: none; margin: 0; padding: 0 12px 8px; display: grid; }
.st7-cons li { display: grid; grid-template-columns: minmax(180px, 1fr) 232px minmax(0, 1.5fr) 184px; align-items: center; gap: 12px 20px; min-height: 64px; padding: 12px 0; border-top: 1px solid var(--line); }
.st7-cons li:first-child { border-top: 0; }
.st7-cn { display: flex; align-items: center; gap: 12px; min-width: 0; }
.st7-logo { display: grid; place-items: center; width: 40px; height: 40px; flex: none; border-radius: var(--r2); background: var(--tile-a); box-shadow: var(--sh-tile); }
.st7-cd { display: flex; flex-direction: column; gap: 2px; font-size: var(--t1); color: var(--muted); min-width: 0; overflow-wrap: anywhere; }
.st7-cd b { color: var(--ink); font-weight: 700; }
.st7-cd .bad { display: inline-flex; gap: 8px; align-items: flex-start; color: var(--bad); }
.st7-cd .bad .ic { width: 14px; height: 14px; flex: none; margin-top: 1px; }
.st7-cx { justify-self: end; }
@media (max-width: 900px) { .st7-cons li { grid-template-columns: minmax(0, 1fr) auto; } .st7-cd { grid-column: 1 / -1; } .st7-cx { grid-column: 1 / -1; justify-self: start; } .st7-cx:empty { display: none; } }

@media (max-width: 600px) { .st7-cons li { grid-template-columns: minmax(0, 1fr); gap: 8px; } .st7-cs { justify-self: start; padding-left: 52px; } .st7-cd { padding-left: 52px; } .st7-cx { padding-left: 52px; } }

/* hands off */
.st7-ho { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px 24px; padding: 4px 12px 16px; }

/* the switch (role=switch): flat track, a knob that slides; ember when on */
.st7-swl { display: flex; align-items: center; justify-content: space-between; gap: 16px; cursor: pointer; min-height: 44px; }
.st7-ph { display: none; }
@media (max-width: 600px) {
  .st7-ho .st7-swl { flex: 1 1 100%; }
  .l7.st7 #st7-fixed .l7-win { display: none; }
  .st7-ph { display: inline; }
}
.st7-swl > span { display: grid; gap: 2px; }
/* Client posts: the weekly's day stands under its switch, its dropdown under its words */
.st7-posts-wk { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; min-width: 0; }
.st7-dayrow { display: grid; justify-content: stretch; gap: 8px; cursor: default; }
.st7-posts-sum { display: grid; gap: 4px; padding-top: 12px; border-top: 1px solid var(--line); }
.st7-posts-err[hidden] { display: none; }
.st7-posts-err { scroll-margin: 24px 0 96px; }
.st7-posts-say { margin: 0; font-size: var(--t2); color: var(--ink); text-wrap: pretty; font-variant-numeric: proportional-nums; }
.st7-swl small, .st7-dayrow small { font-variant-numeric: proportional-nums; }
.st7-swl b { font-size: var(--t2); font-weight: 700; color: var(--ink); }
.st7-swl small, .st7-dayrow small { font-size: var(--t1); color: var(--muted); }
/* a 44px target around the sort headers on a touch screen */
@media (max-width: 767px) { .l7.st7 .l7-tbl thead th { height: 44px; } .l7.st7 .l7-tbl thead th button { min-height: 44px; } }

/* the before and after review, and the cost sheet */
/* a destructive yes (Remove it) is the filled primary in the bad color */
.st7-ask7 .l7-sh-acts .l7-btn.no { color: white; background: var(--bad); border-color: var(--bad); }
.st7-ask7 .l7-sh-acts .l7-btn.no:active { background: color-mix(in oklab, var(--bad) 85%, black); }
/* an example in an empty box reads as an example, never as typed text */
.l7-sheet .st7-form .l7-in::placeholder { color: var(--muted); font-weight: 400; font-style: italic; opacity: 1; }
.st7-ask7 { display: grid; gap: 16px; }
.st7-diff { list-style: none; margin: 0; padding: 4px 16px; border-radius: var(--r2); background: var(--tile-a); box-shadow: var(--sh-tile); }
.st7-diff li { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; padding: 12px 0; border-top: 1px solid var(--line); font-size: var(--t2); }
.st7-diff li:first-child { border-top: 0; }
.st7-diff li > span { flex-basis: 100%; font-size: var(--t1); font-weight: 700; color: var(--ink-2); }
.st7-diff s { color: var(--muted); text-decoration-thickness: 1px; }
.st7-diff b { color: var(--ink); font-weight: 700; }
.st7-diff .ic { width: 14px; height: 14px; color: var(--muted); }
.st7-diff small { flex-basis: 100%; font-size: var(--t1); color: var(--muted); }
.st7-form { display: grid; gap: 16px; }
.st7-two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; align-items: start; }
.st7-two > div { display: grid; gap: 4px; justify-items: start; }
.st7-two > div > .l7-field { width: 100%; }
.st7-form .st7-err { margin: 0; }

/* the phone bar sits at the bottom edge: the save bar stays above it */
@media (max-width: 767px) { .st7-save.dirty { bottom: calc(88px + env(safe-area-inset-bottom, 0px)); } }
/* tiles: five across from 600px; under 600px one compact row that scrolls sideways, so settings show on the first screen */
@media (max-width: 900px) and (min-width: 600px) {
  .st7-krow[data-n="5"] { grid-template-columns: repeat(5, minmax(0, 1fr)); }
  .st7-krow[data-n="4"] { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .st7-krow > .l7-tile { padding: 12px; }
}
@media (max-width: 599px) {
  .st7-krow, .st7-krow[data-n] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .st7-krow > .l7-tile:last-child:nth-child(odd) { grid-column: 1 / -1; }
  .st7 .st7-krow .l7-num { margin-top: 4px; }
}
@media (max-width: 600px) {
  .st7-segw { overflow: visible; width: 100%; }
  .st7-meas { flex-direction: column; align-items: stretch; }
  .st7-fields, .st7-fields.three, .st7-two { grid-template-columns: minmax(0, 1fr); }
  .st7-save { padding: 12px; }
  .st7-save .sp { display: none; }
  .st7-count { flex-basis: 100%; padding: 0 12px; }
  .st7-save .l7-btn.yes { flex: 1; }
}
.st7-why { padding-left: 4px; }
.st7-drops { display: flex; flex-direction: column; gap: 8px; }
.st7-add { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.st7-add .l7-dd { width: auto; }
`;
export function addSt7Css() { addStyles('st7-css', ST7_CSS); }
