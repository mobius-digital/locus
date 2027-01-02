/* My day, the bell panel and Notifications: Ember tokens only (tokens.css), no new colors. The row (.bl-row) is
   the old look's, shared by the three; the new look draws rows7.js .rw7 in all three (the bell and Notifications: turnRow). Parts the kit does not have live here (no kit edit). */
import { addStyles } from '../../kit.js';

const CSS = `
.bl-panel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--sp-2); min-width: 0; }
/* the way to empty the list sits at its foot, quiet, with what it does in words */
.bl-clear { display: flex; align-items: center; justify-content: space-between; gap: var(--sp-3); padding-top: var(--sp-3); border-top: 1px solid var(--line); }
.bl-clear .bl-note { margin: 0; text-wrap: balance; }
.bl-clear :is(.btn, .l7-btn) { flex: none; min-width: 112px; }
.bl-panel .rw7-list { padding: 0; }
/* an empty list: what lands here, then one line that goes somewhere */
.bl-say { margin: 0; padding: 12px 0; font-size: var(--t2); line-height: 20px; color: var(--ink-2); text-wrap: pretty; }
#bell-list > section:first-child > .rw7-h { padding-top: 4px; }
/* more rows past an edge (bell.js edgeFade): they fade under the switch and above the foot, so a row is never cut in half */
.sheet-b[data-fade] { --ft: 0px; --fb: 0px; scroll-padding-block: 24px; -webkit-mask-image: linear-gradient(transparent, #000 var(--ft), #000 calc(100% - var(--fb)), transparent); mask-image: linear-gradient(transparent, #000 var(--ft), #000 calc(100% - var(--fb)), transparent); }
.sheet-b[data-fade~="t"] { --ft: 24px; } .sheet-b[data-fade~="b"] { --fb: 24px; }
.sheet-b:has(> .bl-panel) { padding-top: 4px; }   /* room for the rim of a first row with no word over it */
/* beside the page the bell is a glance: half the dim of a sheet */
.sheet-host:has(.sheet.right .bl-panel) .scrim { background: color-mix(in oklab, var(--scrim) 50%, transparent); }
.bl-tabs .tabs { overflow-x: auto; scrollbar-width: none; }
.bl-panel :focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
.bl-list { display: grid; min-width: 0; }
.bl-foot { display: flex; justify-content: flex-end; }
.bl-foot .btn { flex: none; white-space: nowrap; }
:is(.bl-foot, .bl-clear) .l7-btn { height: var(--ctl-md); font-size: var(--t2); }
.bl-note { margin: var(--sp-2) 0 0; font-size: var(--t1); color: var(--muted); }
.bl-row { display: flex; align-items: center; gap: var(--sp-3); padding: var(--sp-3) 0; border-top: 1px solid var(--line); min-width: 0; }
.bl-row:first-child { border-top: 0; }
.bl-row.urgent .bl-t p { color: var(--bad); }
.bl-row.flash { animation: bl-flash 1.6s var(--ease-out, ease-out) 1; }
@keyframes bl-flash { 0% { background: var(--selected); } 100% { background: transparent; } }
@media (prefers-reduced-motion: reduce) { .bl-row.flash { animation: none; background: var(--selected); } }
.bl-mark { flex: none; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: var(--bg-sunk); color: var(--ink-2); }
.bl-mark.bad { color: var(--bad); }
.bl-mark .ic { width: 16px; height: 16px; }
.bl-t { flex: 1; min-width: 0; }
.bl-t p { margin: 0; font-size: var(--t2); font-weight: 600; line-height: 1.35; overflow-wrap: anywhere; }
.bl-m { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; margin-top: 2px; font-size: var(--t1); color: var(--muted); }
.bl-m b { color: var(--ink-2); font-weight: 600; }
.bl-m i { width: 3px; height: 3px; border-radius: 50%; background: currentColor; opacity: .6; }
.bl-m .late { color: var(--bad); font-weight: 600; }
.bl-go { flex: none; display: flex; gap: var(--sp-2); flex-wrap: wrap; justify-content: flex-end; }
/* the panel is narrow on a computer too: the buttons go under the words, as on a phone, so a card's name keeps its line */
.bl-panel .bl-row { flex-wrap: wrap; }
.bl-panel .bl-go { width: 100%; justify-content: flex-start; padding-left: 44px; }
.bl-sub { display: grid; gap: 0; margin: 0 0 var(--sp-2) 44px; }
.bl-sub .bl-row { padding: var(--sp-2) 0; }
.bl-sub .bl-t p { font-weight: 500; font-size: var(--t2); }

.md-page { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--sp-4); grid-column: 1 / -1; width: 100%; min-width: 0; }
.md-top { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2) var(--sp-4); }
.md-count { display: flex; align-items: baseline; gap: var(--sp-2); }
.md-count b { font-family: var(--display); font-size: var(--t4); line-height: 1; }
.md-count span { color: var(--ink-2); font-size: var(--t2); }
.md-top .sp { flex: 1; }
.md-acts { display: flex; gap: var(--sp-2); flex-wrap: wrap; }
.md-cols { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: var(--sp-4); align-items: start; }
.md-main, .md-side { display: grid; gap: var(--sp-4); min-width: 0; }
.md-none { margin: 0; color: var(--muted); font-size: var(--t2); }
.md-plan ul { margin: var(--sp-2) 0 0; padding-left: 20px; display: grid; gap: 4px; font-size: var(--t2); }
.md-plan-h { display: flex; align-items: center; gap: var(--sp-3); flex-wrap: wrap; }
.md-plan-h .sp { flex: 1; }
.md-form { display: grid; gap: var(--sp-3); }
.md-form textarea { width: 100%; min-height: 160px; padding: 12px 12px; resize: vertical; font: inherit; border-radius: var(--r2); border: 1px solid var(--line-strong); background: var(--surface); color: var(--ink); }
.md-done { display: flex; align-items: flex-start; gap: var(--sp-2); padding: var(--sp-2) 0; border-top: 1px solid var(--line); font-size: var(--t2); }
.md-done:first-child { border-top: 0; }
.md-done .ic { width: 14px; height: 14px; color: var(--ink); margin-top: 3px; flex: none; }
.md-done small { display: block; color: var(--muted); font-size: var(--t1); }

.nf-groups { display: grid; gap: var(--sp-4); min-width: 0; }
.nf-sheet { display: grid; gap: var(--sp-3); }
.nf-sheet .say { margin: 0; font-size: var(--t3); font-weight: 600; overflow-wrap: anywhere; }
.nf-sheet .more { margin: 0; font-size: var(--t2); color: var(--ink-2); white-space: pre-line; overflow-wrap: anywhere; }
.nf-foot { margin: 0; font-size: var(--t1); color: var(--muted); }

@media (max-width: 899px) { .md-cols { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 767px) {
  .bl-row { flex-wrap: wrap; }
  .bl-go { width: 100%; justify-content: flex-start; padding-left: 44px; }
  .bl-sub { margin-left: 0; }
  .bl-foot :is(.btn, .l7-btn) { flex: 1 1 auto; }
}
`;
export const css = () => addStyles('lx6-myday-css', CSS);
