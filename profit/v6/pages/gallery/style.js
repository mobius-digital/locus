/* The look of the three drawings in parts.js, for the old look of the Plan pages (plan/pace.js, plan/profit.js). The
   gallery's own look is style7.js. Reads tokens.css only. */
export const GALLERY_CSS = `
.gx-ch svg { display: block; width: 100%; height: auto; overflow: visible; }
.gx-seg { fill: var(--data-track); }
.gx-seg.s0, .gx-seg.neg { fill: url(#lx-bar-grad) var(--data); }
.gx-seg.s1 { fill: var(--data-2); }
.gx-hit { fill: transparent; }
g.gx-on .gx-hit { fill: var(--row-hover); opacity: .5; }
.gx-lab { font-size: var(--t1); fill: var(--ink-2); font-family: var(--sans); }
.gx-lab.b, .gx-val.b { font-weight: 600; fill: var(--ink); }
.gx-val { font-size: var(--t1); fill: var(--ink-2); font-family: var(--sans); }
.gx-meters { display: flex; flex-direction: column; gap: 8px; }
.gx-mt { display: grid; grid-template-columns: 120px minmax(0, 1fr) auto; align-items: center; gap: var(--sp-3); min-height: 36px; padding: 2px 8px; border-radius: var(--r2); outline: none; font-size: var(--t2); }
.gx-mt-l { display: flex; align-items: center; gap: 8px; }
.gx-mt-bar { position: relative; height: 8px; border-radius: var(--r3); background: var(--data-track); }
.gx-mt-bar b { position: absolute; inset: 0 auto 0 0; border-radius: var(--r3); background: linear-gradient(180deg, var(--data-hi), var(--data-lo)); }
.gx-mt-bar i { position: absolute; top: -4px; bottom: -4px; width: 2px; background: var(--ink); }
.gx-mt-v { font-weight: 600; text-align: right; }
.gx-mt-v small { font-weight: 400; color: var(--muted); font-size: var(--t1); }
@media (max-width: 600px) { .gx-mt { grid-template-columns: 80px minmax(0, 1fr); } .gx-mt-v { grid-column: 1 / -1; text-align: left; } }
.gx-cal { display: flex; flex-direction: column; gap: 4px; }
.gx-cal-h, .gx-cal-b { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; }
.gx-cal-h span { font-size: var(--t1); color: var(--muted); text-align: center; }
.gx-cd { position: relative; height: 56px; border-radius: var(--r2); background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); overflow: hidden; outline: none; }
.gx-cd.nil { background: none; box-shadow: none; }
.gx-cd.sale { box-shadow: inset 0 0 0 1.5px var(--ember-500); }
.gx-cd small { position: absolute; top: 4px; left: 6px; font-size: var(--t1); color: var(--muted); z-index: 1; }
.gx-cd i { position: absolute; left: 30%; right: 30%; bottom: 0; border-radius: var(--r3) var(--r3) 0 0; background: linear-gradient(180deg, var(--data-hi), var(--data-lo)); }
.gx-cd em { position: absolute; top: 4px; right: 5px; font-size: var(--t1); font-style: normal; font-weight: 600; color: var(--brand-ink); z-index: 1; }
`;
