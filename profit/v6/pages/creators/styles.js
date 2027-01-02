/* Creators styles: Ember tokens only (tokens.css). The sample pictures' own colors come from the data. Phone (under
   768px): two cards a row, the strip two by two, tables scroll inside their own box, 44px targets. */
export const CSS = `
.cr { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--sp-4); grid-column: 1 / -1; width: 100%; min-width: 0; }
.cr .muted { color: var(--muted); }
.cr-top { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2) var(--sp-3); font-size: var(--t2); color: var(--ink-2); }
.cr-top .sp { flex: 1; }
.cr-src { display: inline-flex; align-items: center; gap: 4px; font-size: var(--t1); color: var(--muted); font-weight: 500; }
.cr-src svg { width: 14px; height: 14px; flex: none; }
.cr-strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--sp-3); }
.cr-tile { display: grid; gap: 4px; align-content: start; padding: var(--sp-3) var(--sp-4); border-radius: var(--r1); background: var(--surface); box-shadow: var(--sh-1); min-width: 0; }
.cr-tile b { font-family: var(--display); font-size: var(--t4); line-height: var(--lh-24); font-weight: 600; color: var(--ink); }
.cr-tile .cr-sub { font-size: var(--t1); color: var(--muted); }
.cr-tile svg.bul { width: 100%; height: auto; max-width: 320px; }
.cr-h { display: flex; align-items: baseline; gap: var(--sp-2); flex-wrap: wrap; font-size: var(--t2); font-weight: 600; margin: 0; }
.cr-h span { font-weight: 500; color: var(--muted); font-size: var(--t2); }
.cr-group { display: grid; gap: var(--sp-2); min-width: 0; }
.cr-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: var(--sp-3); }
.cr-card { display: grid; gap: 8px; align-content: start; width: 100%; min-width: 0; padding: var(--sp-2); border: 0; border-radius: var(--r2); background: var(--surface); box-shadow: var(--sh-1); text-align: left; cursor: pointer; font: inherit; color: var(--ink); }
@media (hover: hover) { .cr-card:hover { background: var(--surface-2); } }
.cr-card .t { font-size: var(--t2); font-weight: 600; line-height: 1.3; overflow-wrap: anywhere; }
.cr-card .s { font-size: var(--t1); color: var(--muted); overflow-wrap: anywhere; }
.cr-pic { position: relative; width: 100%; aspect-ratio: 9 / 16; border-radius: var(--r2); background: var(--surface-3); overflow: hidden; display: grid; place-items: center; color: #fff; }
.cr-pic.wide { aspect-ratio: auto; width: 44px; height: 78px; flex: none; }
.cr-pic img { width: 100%; height: 100%; object-fit: cover; display: block; }
.cr-pic .cr-in { font-family: var(--display); font-size: var(--t4); font-weight: 600; opacity: .9; }
.cr-pic.wide .cr-in { font-size: var(--t2); }
.cr-pic .cr-play { position: absolute; left: 6px; bottom: 6px; width: 24px; height: 24px; border-radius: 50%; background: rgba(22,19,15,.72); color: #fff; display: grid; place-items: center; }
.cr-pic .cr-play .ic { width: 12px; height: 12px; }
.cr-band { display: grid; gap: var(--sp-2); padding: var(--sp-3) var(--sp-4); border-radius: var(--r1); background: var(--bg-sunk); }
.cr-band-row { display: flex; gap: var(--sp-3); align-items: center; min-width: 0; padding: 8px 0; border-top: 1px solid var(--line); }
.cr-band-row:first-of-type { border-top: 0; }
.cr-band-row .b { display: grid; gap: 2px; min-width: 0; flex: 1; font-size: var(--t2); }
.cr-band-row .b span { color: var(--muted); font-size: var(--t1); overflow-wrap: anywhere; }
.cr-wrap { overflow-x: auto; border-radius: var(--r1); background: var(--surface); box-shadow: var(--sh-1); }
.cr-table { width: 100%; border-collapse: collapse; font-size: var(--t2); }
.cr-table th { text-align: right; font-weight: 500; font-size: var(--t1); color: var(--muted); padding: var(--sp-2) var(--sp-3); white-space: nowrap; border-bottom: 1px solid var(--line); vertical-align: bottom; }
.cr-table th .cr-src { display: flex; justify-content: flex-end; }
.cr-table td { text-align: right; padding: var(--sp-2) var(--sp-3); border-bottom: 1px solid var(--line); white-space: nowrap; vertical-align: middle; }
.cr-table th:first-child, .cr-table td:first-child { text-align: left; white-space: normal; min-width: 180px; }
.cr-table tfoot td { font-weight: 600; border-bottom: 0; }
.cr-who { display: flex; gap: var(--sp-2); align-items: center; min-width: 0; }
.cr-who .b { display: grid; gap: 2px; min-width: 0; }
.cr-who .b span { color: var(--muted); font-size: var(--t1); }
.cr-lad { display: inline-flex; gap: 3px; align-items: center; }
.cr-lad i { width: 12px; height: 12px; border-radius: var(--r3); box-shadow: inset 0 0 0 1px var(--line-strong); }
.cr-lad i.on { background: var(--ember-500); box-shadow: none; }
.cr-lad i.ap { box-shadow: inset 0 0 0 2px var(--ember-500); }
.cr-lad .tk { width: 2px; height: 18px; margin: 0 2px; background: var(--ink-2); border-radius: var(--r3); }
.cr-foot { font-size: var(--t1); color: var(--muted); }

/* the video sheet */
.cs { display: grid; gap: var(--sp-4); min-width: 0; }
.cs-stage { position: relative; width: 100%; max-width: 280px; aspect-ratio: 9 / 16; margin: 0 auto; border-radius: var(--r2); overflow: hidden; background: var(--sunk); box-shadow: inset 0 0 0 1px var(--line); display: grid; place-items: center; }
.cs-stage video { width: 100%; height: 100%; object-fit: contain; background: #000; display: block; }
/* the note sits above the play mark in the corner */
.cs-stage .cs-note { position: absolute; left: var(--sp-3); right: var(--sp-3); bottom: 48px; padding: var(--sp-2) var(--sp-3); border-radius: var(--r2); background: rgba(22,19,15,.78); color: #fff; font-size: var(--t1); text-align: center; }
.cs-kick { display: flex; gap: var(--sp-2); flex-wrap: wrap; align-items: center; font-size: var(--t1); color: var(--muted); }
.cs-line { font-size: var(--t2); line-height: 1.45; overflow-wrap: anywhere; }
.cs-acts { display: flex; gap: var(--sp-2); flex-wrap: wrap; align-items: center; }
.cs-ask { display: grid; gap: var(--sp-2); }
.cs-ta { width: 100%; min-height: 72px; padding: var(--sp-2) var(--sp-3); border: 0; border-radius: var(--r2); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line-strong); color: var(--ink); font: inherit; font-size: var(--t2); resize: vertical; }
.cs-quiet { font-size: var(--t1); color: var(--muted); }

@media (max-width: 767px) {
  .cr-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .cr-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .cr-tile b { font-size: var(--t3); }
  .cs-acts .btn { min-height: var(--hit); }
}
`;
