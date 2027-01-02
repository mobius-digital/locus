/* Changes: the page's own styles (parts the kit does not have: the count strip, the day table, the change sheet). */
import { addStyles } from '../../kit.js';

const CSS = `
.cg{display:grid;gap:20px}
.cg-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.cg-stat{display:grid;gap:4px;padding:16px 16px;border-radius:var(--r1);background:var(--surface,transparent);box-shadow:inset 0 0 0 1px var(--line)}
.cg-stat small{font-size:var(--t1);color:var(--muted)}
.cg-stat b{font-size:var(--t4);font-weight:600;letter-spacing:-.02em;color:var(--ink)}
.cg-stat span{font-size:var(--t1);color:var(--muted)}
.cg-bar{display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px}
.cg-bar .sp{flex:1}
.cg-bar .seg{max-width:100%;flex-wrap:wrap;height:auto}
.cg-bar .seg button{white-space:nowrap}
.cg-note{margin:0;color:var(--muted);font-size:var(--t1)}
.cg-t{width:100%;border-collapse:collapse;font-size:var(--t2)}
.cg-t th{text-align:left;font-weight:500;font-size:var(--t1);color:var(--muted);padding:8px 16px;border-bottom:1px solid var(--line)}
.cg-t td{padding:12px 16px;border-top:1px solid var(--line);vertical-align:top}
.cg-t tr:first-child td{border-top:0}
.cg-t tbody tr{cursor:pointer}
.cg-t tbody tr:hover td{background:var(--surface-2,transparent)}
.cg-t .t{white-space:nowrap;color:var(--muted);width:84px}
.cg-t .b{white-space:nowrap;font-weight:600;width:150px}
.cg-t .w{color:var(--muted);font-size:var(--t1);width:190px}
.cg-t .u{text-align:right;white-space:nowrap;width:110px}
.cg-what{display:grid;gap:3px;min-width:0}
.cg-what b{font-weight:600;overflow-wrap:anywhere}
.cg-on{font-size:var(--t1);color:var(--ink-2,var(--ink));overflow-wrap:anywhere}
.cg-on i{font-style:normal;font-size:var(--t1);color:var(--muted);margin-right:8px}
.cg-why{font-size:var(--t1);color:var(--muted);overflow-wrap:anywhere}
.cg-quiet{font-style:italic}
.cg-app{display:inline-flex;align-items:center;gap:4px;font-size:var(--t1);padding:1px 8px;border-radius:var(--pill);box-shadow:inset 0 0 0 1px var(--line);color:var(--ink-2,var(--ink))}
.cg-undone{font-size:var(--t1);font-weight:600;color:var(--muted)}
.cg-more{display:flex;justify-content:center}
.cg-kv{display:grid;gap:12px}
.cg-kv>div{display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;font-size:var(--t2)}
.cg-kv small{color:var(--muted);font-size:var(--t1);padding-top:2px}
.cg-kv span{overflow-wrap:anywhere}
.cg-sheet{display:grid;gap:20px}
@media (max-width:767px){
  .cg-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
  .cg-t thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
  .cg-t,.cg-t tbody,.cg-t tr,.cg-t td{display:block;width:auto}
  .cg-t tr{padding:12px 16px;border-top:1px solid var(--line);display:grid;grid-template-columns:auto 1fr;gap:4px 12px}
  .cg-t tbody tr:first-child{border-top:0}
  .cg-t td{padding:0;border:0}
  .cg-t td.t{grid-column:1}.cg-t td.b{grid-column:2;width:auto}
  .cg-t td.x{grid-column:1/-1}.cg-t td.w{grid-column:1/-1;width:auto}.cg-t td.u{grid-column:1/-1;text-align:left;width:auto}
}`;
export const changesStyles = () => addStyles('cg-css', CSS);
