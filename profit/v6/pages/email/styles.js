/* Email and SMS styles: Ember tokens only (tokens.css), the kit's bar classes for every fill. Phone (under 768px):
   tiles two across then one, the day columns keep their width and the label row thins out. */
export const CSS = `
.em { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--sp-4); grid-column: 1 / -1; width: 100%; min-width: 0; }
.em-top { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2) var(--sp-3); font-size: var(--t2); color: var(--ink-2); }
.em-top .sp { flex: 1; }
.em-tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--sp-3); }
.em-tile { display: grid; gap: 8px; align-content: start; min-width: 0; padding: var(--sp-4); border-radius: var(--r1); background: var(--surface); box-shadow: var(--sh-1); }
.em-tl { display: flex; align-items: center; gap: 8px; font-size: var(--t2); font-weight: 500; color: var(--ink-2); min-width: 0; }
.em-tl span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.em-tv { font-family: var(--display); font-size: var(--t4); font-weight: 600; letter-spacing: -0.02em; color: var(--ink); line-height: 1.15; }
.em-tile.none .em-tv { color: var(--muted); font-size: var(--t3); font-family: var(--sans); font-weight: 500; }
.em-tu { font-size: var(--t1); color: var(--ink-2); display: flex; flex-wrap: wrap; gap: 4px 8px; align-items: center; }
.em-tu b { color: var(--ink); font-weight: 600; }
.em-tf { font-size: var(--t1); color: var(--muted); }
.em-split { margin-top: 2px; }
.em-up-t { color: var(--good); font-weight: 600; } .em-dn-t { color: var(--bad); font-weight: 600; }
.em-two { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--sp-4); }
.em-two > div { display: grid; gap: 2px; min-width: 0; }
.em-two small { font-size: var(--t1); color: var(--muted); display: flex; align-items: center; gap: 8px; }
.em-two b { font-family: var(--display); font-size: var(--t3); font-weight: 600; }
.em-two p { margin: 0; font-size: var(--t1); color: var(--ink-2); }
.em-why { margin: var(--sp-3) 0 0; font-size: var(--t2); color: var(--ink-2); max-width: 72ch; }
.em-cols { position: relative; display: flex; align-items: stretch; justify-content: space-around; gap: 3px; height: 220px; padding: 20px 0 24px; min-width: 0; }
.em-scale { position: absolute; left: 0; top: 0; font-size: var(--t1); color: var(--muted); }
.em-col { position: relative; flex: 1 1 0; min-width: 4px; max-width: 64px; display: flex; flex-direction: column; outline: none; }
.em-stk { position: relative; flex: 1; display: flex; flex-direction: column; justify-content: flex-end; gap: 1px; border-bottom: 1px solid var(--line); }
.em-stk > b { display: block; width: 100%; border-radius: var(--r3) var(--r3) 0 0; min-height: 0; }
.em-stk > b + b { border-radius: 0; }
.em-ghost { position: absolute; left: -1px; right: -1px; height: 0; border-top: 1.6px dashed var(--ch-step); pointer-events: none; }
.em-x { position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); font-size: var(--t1); color: var(--muted); white-space: nowrap; }
.em-mir { display: flex; justify-content: space-around; gap: 3px; height: 200px; padding-bottom: 24px; position: relative; min-width: 0; }
.em-mc { position: relative; flex: 1 1 0; min-width: 4px; max-width: 64px; display: grid; grid-template-rows: 1fr 1fr; outline: none; }
.em-up { display: flex; flex-direction: column; justify-content: flex-end; border-bottom: 1px solid var(--line); }
.em-dn { display: flex; flex-direction: column; justify-content: flex-start; }
.em-up > b { display: block; border-radius: var(--r3) var(--r3) 0 0; }
.em-dn > b { display: block; border-radius: 0 0 var(--r3) var(--r3); }
.em-col .em-x, .em-mc .em-x { bottom: -20px; }
.em-sum { display: flex; flex-wrap: wrap; gap: var(--sp-2) var(--sp-5); margin: 0 0 var(--sp-3); font-size: var(--t2); color: var(--ink-2); }
.em-sum b { color: var(--ink); }
.em-key { display: flex; flex-wrap: wrap; gap: var(--sp-2) var(--sp-4); margin-top: var(--sp-2); font-size: var(--t1); color: var(--ink-2); }
.em-key span { display: inline-flex; align-items: center; gap: 8px; }
.em-key .dash { width: 14px; height: 0; border-top: 1.6px dashed var(--ch-step); }
.em-grid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--sp-4); }
.em-foot { display: grid; gap: 4px; padding: var(--sp-2) 2px 0; font-size: var(--t1); color: var(--muted); }
.em-foot p { margin: 0; max-width: 100ch; }
.em-foot .src-i, .em-foot svg { vertical-align: -2px; }
.em-ch { margin-left: 8px; font-size: var(--t1); font-weight: 600; color: var(--ink-2); border: 1px solid var(--line); border-radius: var(--pill); padding: 0 8px; vertical-align: 1px; }
.em-name { display: grid; min-width: 0; max-width: 42ch; }
.em-name > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.em-name small { font-size: var(--t1); color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.em-tot { display: grid; gap: 4px; margin: var(--sp-3) 0 0; font-size: var(--t2); color: var(--ink-2); }
.em-tot p { margin: 0; }
.em-tot b { color: var(--ink); }
.em-up-list { display: grid; gap: 0; }
.em-up-list > div { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; gap: var(--sp-3); align-items: center; min-height: 44px; border-top: 1px solid var(--line); font-size: var(--t2); }
.em-up-list > div:first-child { border-top: 0; }
.em-up-list .nm { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.em-up-list .wh { color: var(--ink-2); white-space: nowrap; }
.em-up-list a { white-space: nowrap; font-size: var(--t1); }
.em-core { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: var(--sp-3); }
.em-slot { display: grid; gap: 4px; align-content: start; padding: var(--sp-3); border-radius: var(--r2); background: var(--bg-sunk); min-width: 0; }
.em-slot b { font-size: var(--t2); }
.em-slot span { font-size: var(--t1); color: var(--ink-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.em-slot small { font-size: var(--t1); color: var(--muted); }
.em-slot.miss { background: transparent; box-shadow: inset 0 0 0 1px var(--line); }
.em-quiet { margin: 0; font-size: var(--t1); color: var(--muted); }
.em-warn { display: flex; align-items: center; gap: 8px; margin: 0; font-size: var(--t1); color: var(--ink-2); }
.em-warn svg { width: 14px; height: 14px; color: var(--warn); flex: none; }
.em-send { display: grid; gap: var(--sp-4); }
.em-msg { display: grid; gap: 8px; padding: var(--sp-3) var(--sp-4); border: 1px solid var(--line); border-radius: var(--r1); }
.em-msg small { font-size: var(--t1); color: var(--muted); }
.em-msg b { font-size: var(--t3); font-weight: 600; overflow-wrap: anywhere; }
.em-msg p { margin: 0; font-size: var(--t2); color: var(--ink-2); line-height: 1.5; overflow-wrap: anywhere; }
.em-h3 { display: flex; align-items: center; gap: var(--sp-2); margin: 0; font-size: var(--t2); font-weight: 600; }
.em-kv { display: grid; margin: 0; }
.em-kv > div { display: flex; justify-content: space-between; gap: var(--sp-3); min-height: 36px; align-items: center; border-top: 1px solid var(--line); font-size: var(--t2); }
.em-kv dt { color: var(--ink-2); }
.em-kv dd { margin: 0; font-weight: 600; text-align: right; }
@media (max-width: 1100px) { .em-core { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 1023px) { .em-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } .em-grid2 { grid-template-columns: 1fr; } }
@media (max-width: 767px) {
  .em-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--sp-2); }
  .em-tile { padding: var(--sp-3); }
  .em-tv { font-size: var(--t3); }
  .em-two { grid-template-columns: 1fr; gap: var(--sp-2); }
  .em-cols { height: 180px; gap: 2px; }
  .em-mir { height: 160px; gap: 2px; }
  .em-core { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .em-name { max-width: 52vw; }
  .em-up-list > div { grid-template-columns: minmax(0, 1fr) auto; padding: 8px 0; }
  .em-up-list a { grid-column: 1 / -1; }
}
@media (max-width: 420px) { .em-tiles { grid-template-columns: 1fr; } }
`;
