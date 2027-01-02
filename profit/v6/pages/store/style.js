/* Store pages: the looks the kit does not have (listed in the PR): the tile row, the sales walk rows, the band
   chips over the products table, the stock word, the quiet foot lines. Tokens only. */
import { addStyles } from '../../kit.js';

const CSS = `
.st { display: grid; gap: var(--sp-5, 20px); min-width: 0; }
.st-tiles { display: grid; grid-template-columns: repeat(var(--tc, 6), minmax(0, 1fr)); gap: 1px; background: var(--line); border-radius: var(--r1); overflow: hidden; box-shadow: var(--sh-1); }
.st-tiles > .ht { background: var(--surface); padding: 16px 16px 12px; align-content: start; }
.st-scope { margin: -8px 0 0; font-size: var(--t1); color: var(--muted); }
.st-foot { margin: 8px 0 0; font-size: var(--t1); color: var(--muted); }
.st-foot b { color: var(--ink); font-weight: 600; }
.st-walk { width: 100%; border-collapse: collapse; font-size: var(--t2); }
.st-walk th, .st-walk td { padding: 8px 12px; text-align: right; border-bottom: 1px solid var(--line); white-space: nowrap; }
.st-walk th:first-child, .st-walk td:first-child { text-align: left; }
.st-walk thead th { font-weight: 500; color: var(--muted); font-size: var(--t1); }
.st-walk td.bar { width: 34%; min-width: 120px; }
.st-walk tr.total td { border-top: 2px solid var(--ink); border-bottom: none; font-weight: 600; }
.st-walk .op { display: inline-block; width: 14px; color: var(--muted); }
.st-walk .st-note { display: block; padding-left: 16px; font-size: var(--t1); color: var(--muted); font-weight: 400; }
.st-check { display: inline-flex; align-items: center; gap: 4px; margin-left: 8px; font-size: var(--t1); font-weight: 500; color: var(--good, var(--ink-2)); }
.st-check.off { color: var(--bad, var(--ink-2)); }
.st-check svg { width: 14px; height: 14px; }
.st-scroll { overflow-x: auto; }
.st-bands { display: flex; flex-wrap: wrap; gap: 8px 8px; margin: 0 0 8px; }
.st-band { display: inline-flex; align-items: center; gap: 8px; padding: 4px 12px; border-radius: var(--r2); background: var(--surface-2); font-size: var(--t1); color: var(--ink-2); }
.st-band b { font-weight: 600; color: var(--ink); }
.st-band.off { color: var(--muted); }
.st-stock { display: inline-flex; align-items: center; gap: 4px; font-size: var(--t1); font-weight: 500; }
.st-stock svg { width: 13px; height: 13px; }
.st-stock.bad { color: var(--bad, var(--ink)); }
.st-stock.warn { color: var(--warn, var(--ink)); }
.st-stock.good { color: var(--muted); }
.st-days { display: grid; gap: 3px; min-width: 90px; }
.st-thumbs { display: inline-flex; gap: 3px; margin-left: 8px; vertical-align: middle; }
.st-thumbs i { width: 20px; height: 20px; border-radius: var(--r3); background: var(--surface-2); display: inline-grid; place-items: center; overflow: hidden; }
.st-thumbs i img { width: 100%; height: 100%; object-fit: cover; }
.st-thumbs i svg { width: 12px; height: 12px; color: var(--muted); }
.st-sheet { display: grid; gap: var(--sp-4, 16px); }
.st-kv { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 8px; }
.st-kv div { display: grid; gap: 2px; }
.st-kv small { color: var(--muted); font-size: var(--t1); }
.st-kv b { font-weight: 600; }
.st-ads { display: grid; min-width: 0; grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr)); gap: 8px; }
.st-h4 { margin: 0; font-size: var(--t2); font-weight: 600; }
.st-seg { display: flex; justify-content: flex-start; }
@media (max-width: 1180px) { .st-tiles { grid-template-columns: repeat(3, minmax(0, 1fr)); } .st-tiles[style*="--tc: 4"], .st-tiles[style*="--tc: 2"] { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 767px) {
  .st-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .st-tiles > .ht { padding: 12px 12px; }
  .st-tiles > .ht:last-child:nth-child(odd) { grid-column: 1 / -1; }
  .st-walk th, .st-walk td { padding: 8px 8px; }
  .st-walk td.bar { display: none; }
}
`;
export const storeStyles = () => addStyles('store-pages', CSS);
