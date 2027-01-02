/* Notes styles: tokens only (tokens.css), no new colors. The note button, the sheet and the Agency > Notes inbox. */
export const CSS = `
.note-fab { position: fixed; right: var(--sp-4); bottom: var(--sp-4); z-index: 40; height: var(--ctl-md); padding: 0 var(--sp-3) 0 12px; border: 0; border-radius: var(--r2);
  display: inline-flex; align-items: center; gap: 8px; background: var(--surface); color: var(--ink); font: inherit; font-size: var(--t2); font-weight: 600;
  box-shadow: var(--sh-2), inset 0 0 0 1px var(--line); cursor: pointer; }
.note-fab:hover { background: var(--row-hover); }
.note-fab .ic { width: 16px; height: 16px; }
@media (max-width: 767px) { .note-fab { bottom: calc(var(--tabbar-h, 56px) + env(safe-area-inset-bottom) + var(--sp-3)); right: var(--sp-3); } .note-fab span { display: none; } .note-fab { width: var(--hit); height: var(--hit); padding: 0; justify-content: center; border-radius: var(--r2); } }
body.mt-present .note-fab { display: none; }
@media print { .note-fab { display: none; } }

.nt-form { display: grid; gap: var(--sp-3); }
.nt-about { font-size: var(--t1); color: var(--muted); }
.nt-form label.nt-l { font-size: var(--t2); font-weight: 600; color: var(--ink); }
.nt-pic { display: flex; align-items: center; gap: var(--sp-3); font-size: var(--t2); color: var(--ink-2); }
.nt-pic input { width: 16px; height: 16px; accent-color: var(--ink); }
.nt-pic img { width: 96px; height: 60px; object-fit: cover; object-position: top; border-radius: var(--r3); box-shadow: inset 0 0 0 1px var(--line); background: var(--bg-sunk); }
.nt-pic .nt-ph { width: 96px; height: 60px; border-radius: var(--r3); background: var(--bg-sunk); display: grid; place-items: center; font-size: var(--t1); color: var(--muted); text-align: center; padding: 4px; box-sizing: border-box; }
.nt-when { font-size: var(--t1); color: var(--muted); }
.nt-err { font-size: var(--t1); color: var(--bad); min-height: 16px; }
.nt-mine { display: grid; gap: var(--sp-2); margin-top: var(--sp-5); }
.nt-mine h3 { font-size: var(--t2); font-weight: 600; margin: 0; }
.nt-list { list-style: none; margin: 0; padding: 0; display: grid; }
.nt-item { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 2px var(--sp-3); padding: var(--sp-2) 0; border-bottom: 1px solid var(--line); }
.nt-item:last-child { border-bottom: 0; }
.nt-item p { margin: 0; font-size: var(--t2); color: var(--ink); overflow-wrap: anywhere; }
.nt-item small { font-size: var(--t1); color: var(--muted); grid-column: 1; }
.nt-item .pill { grid-row: 1; grid-column: 2; align-self: start; }
.nt-reply { grid-column: 1 / -1; font-size: var(--t1); color: var(--ink-2); background: var(--bg-sunk); border-radius: var(--r3); padding: 8px 8px; }

.ni { display: grid; gap: var(--gap); grid-column: 1 / -1; width: 100%; min-width: 0; }
.ni-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; }
.ni-counts { display: flex; flex-wrap: wrap; gap: 8px; }
.ni-night { font-size: var(--t2); color: var(--ink-2); }
.ni-row { display: grid; grid-template-columns: 112px minmax(0, 1fr) 160px; gap: 16px; padding: 16px 12px; align-items: start; }
.ni-row + .ni-row { border-top: 1px solid var(--line); }
.ni-shot { position: relative; width: 112px; height: 72px; border: 0; padding: 0; border-radius: var(--r2); background: var(--sunk); color: var(--muted); font: inherit; font-size: var(--t1); cursor: pointer; overflow: hidden; box-shadow: inset 0 0 0 1px var(--line); }
.ni-shot img { width: 100%; height: 100%; object-fit: cover; object-position: top; display: block; }
.ni-shot[disabled] { cursor: default; }
.ni-body { display: grid; gap: 4px; min-width: 0; }
.ni-body p { margin: 0; font-size: var(--t2); line-height: 1.45; color: var(--ink); overflow-wrap: anywhere; white-space: pre-line; }
.ni-meta { font-size: var(--t1); color: var(--muted); }
.ni-meta a { color: inherit; }
.ni-reply { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-top: 8px; }
.ni-reply .l7-in { flex: 1 1 240px; width: auto; }
.ni-reply .l7-btn { flex: none; }
@media (max-width: 767px) { .ni-row { grid-template-columns: minmax(0, 1fr); gap: 12px; } .ni-shot { width: 100%; height: 140px; } .ni-shot[disabled] { display: none; } }
`;
