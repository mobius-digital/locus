/* The gallery's own layout, and the three small drawings only it has (draw7.js). Every color, size and corner is a token. */
export const GALLERY7_CSS = `
.gx7 { display: grid; gap: var(--sp-10); grid-template-columns: minmax(0, 1fr); }
.gx7-head { display: grid; gap: 12px; justify-items: start; }
.gx7-head > p { max-width: 72ch; color: var(--ink-2); }
.gx7-head details { color: var(--ink-2); } .gx7-head summary { width: max-content; cursor: pointer; } .gx7-head ul { margin: 8px 0 0; padding-left: 20px; }
.gx7-nav { position: sticky; top: calc(var(--top-h) + 4px); z-index: 4; display: flex; gap: 8px; max-width: 100%; overflow-x: auto; scrollbar-width: none; padding: 4px; margin: 0 -4px; }
.gx7-nav::-webkit-scrollbar { display: none; }
.gx7-nav .l7-chip { flex: none; text-decoration: none; }
.gx7-group { display: grid; gap: 16px; grid-template-columns: minmax(0, 1fr); min-width: 0; scroll-margin-top: calc(var(--top-h) + 64px); }
.gx7-group > h2 { font-family: var(--display); font-size: var(--t3); font-weight: 700; }
.gx7-group > h3 { margin-top: 8px; font-size: var(--t2); font-weight: 600; color: var(--ink-2); }
.gx7-grid { display: grid; gap: var(--gap); grid-template-columns: repeat(2, minmax(0, 1fr)); min-width: 0; }
.gx7-grid > .wide { grid-column: 1 / -1; }
.gx7-jbox { display: grid; gap: 16px; grid-template-columns: minmax(0, 1fr); }
.gx7-cap { margin-top: auto !important; padding: 16px 12px 8px; font-size: var(--t1); color: var(--muted); } .gx7-cap .l7-state { margin-right: 8px; }
.gx7-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 0 12px 16px; }
.gx7-tools > .l7-segc { max-width: 100%; overflow-x: auto; scrollbar-width: none; }
.gx7-all { margin: 12px; }
.gx7 .l7-win.l7-same { display: inline-block; }  /* each chart stands alone here, so a range that repeats stays on its card */
.gx7 .l7-card-h > .l7-win ~ .l7-view-sw { margin-left: 0; }
@media (min-width: 1280px) { .gx7 .l7-card-h { flex-wrap: nowrap; } .gx7 .l7-card-h > :is(.l7-win, .l7-view-sw) { flex: none; } }
.gx7 .l7-sgrid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
@container (max-width: 600px) {
  .gx7 .l7-tbl td.gx7-next { grid-column: 1 / -1; font-weight: 500; }
}
.gx7 .l7-card :is(.gx7-line, .gx7-goal, .gx7-walk, .gx7-ruler, .gx7-month, .gx7-hours, .l7-splitw, .gx7-flow, .gx7-one, .l7-venn, .l7-pnw, .gx7-three, .l7-sgrid) { margin-left: 12px; margin-right: 12px; }
.gx7-line { display: grid; gap: 16px; padding-bottom: 12px; }
.gx7-line .l7-one-lg .sw.gx7-part, .gx7 .v7c-pl.solid { border-top-color: color-mix(in oklab, var(--ink) 36%, var(--surface)); stroke: color-mix(in oklab, var(--ink) 36%, var(--surface)); }
.gx7 .v7c-dot.aft { stroke: color-mix(in oklab, var(--ink) 36%, var(--surface)); }
.gx7-sub { padding: 8px 12px; font-size: var(--t2); font-weight: 600; }
.gx7-one { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px 16px; padding-bottom: 20px; }
.gx7-one > .l7-num { font-size: var(--t5); font-weight: 700; }
.gx7-one .l7-vs { margin: 0 0 4px; }
.gx7-tiles { grid-template-columns: repeat(var(--n), minmax(0, 1fr)); margin: 0 0 8px; }
.gx7-trend { display: grid; gap: 8px; margin-top: 12px; } .gx7-trend small { font-size: var(--t1); color: var(--muted); }
.gx7-goal { display: grid; gap: 20px; list-style: none; margin: 0; padding: 0 0 8px; }
.gx7-goal li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px 16px; align-items: baseline; }
.gx7-goal b { font-weight: 600; }
.gx7-goal .bar { position: relative; grid-column: 1 / -1; }
.gx7-goal .bar > i { position: absolute; top: -4px; bottom: -4px; width: 2px; margin-left: -1px; background: var(--ink); }
.gx7-goal small { grid-column: 1 / -1; font-size: var(--t1); color: var(--muted); }
.gx7-three { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
.gx7-three h3 { padding: 0 0 12px; font-size: var(--t2); font-weight: 600; } .gx7-three h3 small { display: block; font-size: var(--t1); font-weight: 500; color: var(--muted); }
.gx7-panes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--gap); }
.gx7-pane { display: grid; align-content: start; gap: 16px; min-width: 0; padding: 20px; border-radius: var(--r1); }
.gx7-pic { display: inline-flex; align-items: center; gap: 8px; min-width: 0; } .gx7-pic img { width: 24px; height: 24px; flex: none; border-radius: var(--r2); object-fit: cover; }
.gx7 .l7-tbl td.gx7-next { white-space: normal; }

.gx7-ruler { display: grid; gap: 4px; padding-bottom: 12px; }
.gx7-ruler .hd, .gx7-ruler .ln { display: grid; grid-template-columns: 112px minmax(0, 1fr); gap: 12px; align-items: center; }
.gx7-ruler .hd > span:last-child { position: relative; height: 20px; } .gx7-ruler .hd i { position: absolute; font-style: normal; font-size: var(--t1); color: var(--muted); white-space: nowrap; }
.gx7-ruler .ln b { font-size: var(--t2); font-weight: 500; }
.gx7-ruler .ln > div { position: relative; height: 32px; border-radius: var(--r3); background: color-mix(in oklab, var(--ink) 4%, transparent); }
.gx7-ruler .ln span { position: absolute; top: 4px; bottom: 4px; display: flex; align-items: center; padding: 0 8px; border: 1px solid var(--surface); border-radius: var(--r3); background: color-mix(in oklab, var(--ink) 18%, var(--surface)); overflow: hidden; }
.gx7-ruler .ln span:hover { background: color-mix(in oklab, var(--ink) 28%, var(--surface)); }
.gx7-ruler em { position: relative; z-index: 2; background: inherit; font-style: normal; font-size: var(--t1); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.gx7-ruler .ln span.out { overflow: visible; } .gx7-ruler .out em { position: absolute; left: calc(100% + 6px); background: none; overflow: visible; }
.gx7-ruler u { position: absolute; top: -2px; bottom: -2px; z-index: 1; width: 2px; background: var(--ink); pointer-events: none; }
.gx7-ruler p { margin-top: 8px; }

.gx7-month { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; padding-bottom: 12px; }
.gx7-month > b { padding-bottom: 4px; font-size: var(--t1); font-weight: 500; color: var(--muted); text-align: center; }
.gx7-month > span { position: relative; height: 72px; border-radius: var(--r3); background: color-mix(in oklab, var(--ink) 4%, transparent); overflow: hidden; }
.gx7-month > .nil { background: none; }
.gx7-month small { position: absolute; z-index: 1; inset: 4px 6px auto; display: flex; justify-content: space-between; font-size: var(--t1); color: var(--ink-2); } .gx7-month em { font-style: normal; font-weight: 600; color: var(--ink); overflow: hidden; text-overflow: ellipsis; }
.gx7-month i { position: absolute; left: 24%; right: 24%; bottom: 0; height: calc((100% - 24px) * var(--h)); border-radius: var(--r3) var(--r3) 0 0; background: color-mix(in oklab, var(--ink) 20%, var(--surface)); }
.gx7-month .best i { background: linear-gradient(180deg, var(--ember-hi), var(--ember-lo)); }

.gx7-hours { display: grid; gap: 8px; list-style: none; margin: 0; padding: 0 0 12px; }
.gx7-hours li { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr); gap: 16px; align-items: center; } .gx7-hours b { font-weight: 500; }
.gx7-hours span { display: flex; align-items: flex-end; gap: 2px; height: 28px; } .gx7-hours i { flex: 1; border-radius: var(--r3) var(--r3) 0 0; background: color-mix(in oklab, var(--ink) 30%, var(--surface)); } .gx7-hours i:hover { background: var(--ink); }

.gx7-ladder { display: grid; gap: 4px; list-style: none; margin: 0 12px; padding: 0 0 12px; }
.gx7-ladder li { display: grid; grid-template-columns: 96px auto minmax(0, 1fr); gap: 16px; align-items: center; min-height: 36px; }
.gx7-ladder b { font-weight: 500; } .gx7-ladder span.sq { display: inline-flex; gap: 4px; } .gx7-ladder small { font-size: var(--t1); color: var(--muted); }
.gx7-ladder i { width: 16px; height: 16px; border-radius: var(--r3); background: color-mix(in oklab, var(--ink) 7%, transparent); } .gx7-ladder i.on { background: var(--ink); } .gx7-ladder i.wait { background: none; outline: 1.5px dashed var(--muted); outline-offset: -1.5px; } .gx7-ladder i.bar { margin-left: 12px; }

@media (max-width: 1100px) { .gx7-grid, .gx7-panes { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 767px) {
  .gx7-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .gx7-three { grid-template-columns: minmax(0, 1fr); }
  .gx7-pane { padding: 12px; }
  .gx7-ruler .hd, .gx7-ruler .ln { grid-template-columns: 72px minmax(0, 1fr); gap: 8px; }
  .gx7-month > span { height: 56px; } .gx7-month em { display: none; }
  .gx7-ladder li { grid-template-columns: 72px minmax(0, 1fr); gap: 4px 8px; padding: 8px 0; } .gx7-ladder small { grid-column: 2; }
}
`;
