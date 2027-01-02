/* Approvals (and the agency pages that share its parts: Clients, Team): the page's own CSS. Missing kit parts
   live here, not in kit/*: the counts strip, the brand group, the waiting row, the post preview. */
import { addStyles } from '../../kit.js';

const CSS = `
.ap{display:grid;gap:var(--sp-6);min-width:0}
.ap>*{min-width:0}
.ap-strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:var(--sp-3)}
.ap-cnt{display:grid;gap:2px;padding:16px 16px;border:0;border-radius:var(--r1);background:var(--surface);box-shadow:var(--sh-1);text-align:left;color:inherit;font:inherit;cursor:pointer;text-decoration:none}
.ap-cnt .l{font-size:var(--t1);font-weight:500;color:var(--muted)}
.ap-cnt .v{font-family:var(--display);font-size:var(--t4);line-height:var(--lh-24);font-weight:600;color:var(--ink)}
.ap-cnt .v.zero{color:var(--muted)}
.ap-cnt[aria-pressed="true"]{box-shadow:var(--sh-1),inset 0 -2px 0 var(--ember-500)}
@media (hover:hover){.ap-cnt:hover{box-shadow:var(--sh-2)}}
.ap-tools{display:flex;flex-wrap:wrap;gap:var(--sp-3);align-items:center}
.ap-chip{display:inline-flex;align-items:center;gap:8px;height:30px;padding:0 8px 0 12px;border-radius:var(--pill);background:var(--selected);color:var(--ink);font-size:var(--t2);font-weight:500}
.ap-chip button{border:0;background:none;color:var(--muted);width:24px;height:24px;border-radius:50%;cursor:pointer;font:inherit}
.ap-note{margin:0;font-size:var(--t2);color:var(--muted)}
.ap-warn{margin:0;padding:12px 16px;border-radius:var(--r2);background:var(--warn-bg);color:var(--warn);font-size:var(--t2)}
.ap-grp{border-radius:var(--r1);background:var(--surface);box-shadow:var(--sh-1);overflow:hidden}
.ap-gh{display:flex;align-items:center;gap:12px;padding:16px 20px;border-bottom:1px solid var(--line)}
.ap-gh b{font-size:var(--t3);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ap-gh .n{font-size:var(--t2);color:var(--muted)}
.ap-gh a{margin-left:auto;font-size:var(--t2);color:var(--muted);text-decoration:none;white-space:nowrap}
.ap-gh a:hover{color:var(--ink);text-decoration:underline}
.ap-sw{width:12px;height:12px;border-radius:var(--r3);background:var(--dot,var(--faint));flex:none}
.ap-row{display:grid;grid-template-columns:132px minmax(0,1fr) 84px auto;gap:8px 16px;align-items:center;padding:12px 20px;border-top:1px solid var(--line)}
.ap-row:first-of-type{border-top:0}
.ap-kind{display:inline-flex;align-items:center;height:24px;padding:0 12px;border-radius:var(--pill);background:var(--bg-sunk);font-size:var(--t1);font-weight:600;color:var(--ink-2);justify-self:start;white-space:nowrap}
.ap-what{display:grid;gap:2px;min-width:0}
.ap-what b{font-size:var(--t2);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ap-what button.t{all:unset;cursor:pointer;font-size:var(--t2);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ap-what button.t:hover{text-decoration:underline}
.ap-what small{font-size:var(--t2);color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ap-what small.hold{color:var(--warn);white-space:normal}
.ap-age{font-size:var(--t2);color:var(--muted);white-space:nowrap}
.ap-age.old{color:var(--bad);font-weight:600}
.ap-acts{display:inline-flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;align-items:center}
.ap-sheet{display:grid;gap:16px}
.ap-where{margin:0;font-size:var(--t2);line-height:1.5;color:var(--ink)}
.ap-hold{margin:0;padding:12px 12px;border-radius:var(--r2);background:var(--warn-bg);color:var(--warn);font-size:var(--t2);line-height:1.5}
.ap-err{margin:0;padding:12px 12px;border-radius:var(--r2);background:var(--bad-bg);color:var(--bad);font-size:var(--t2);line-height:1.5}
.ap-post{margin:0;padding:16px 16px;border-radius:var(--r2);background:var(--bg-sunk);box-shadow:inset 0 0 0 1px var(--line);font-size:var(--t2);line-height:1.55;color:var(--ink);white-space:pre-wrap;word-break:break-word;max-height:46vh;overflow:auto}
.ap-post b{font-weight:600}
.ap-lab{margin:0 0 -8px;font-size:var(--t1);font-weight:600;color:var(--muted)}
.ap-btns{display:flex;gap:12px;flex-wrap:wrap;align-items:center}
.ap-ta{width:100%;min-height:240px;padding:12px;border:0;border-radius:var(--r2);background:var(--surface);box-shadow:inset 0 0 0 1px var(--line-strong);color:var(--ink);font:inherit;font-size:var(--t2);line-height:1.5;resize:vertical}
.ap-empty{padding:28px 20px}
@media (max-width:759px){
  .ap-row{grid-template-columns:minmax(0,1fr) auto;padding:16px 16px}
  .ap-row .ap-kind{grid-column:1}
  .ap-row .ap-age{grid-column:2;grid-row:1;justify-self:end}
  .ap-row .ap-what{grid-column:1/-1}
  .ap-row .ap-acts{grid-column:1/-1;justify-content:flex-start}
  .ap-acts .btn,.ap-btns .btn{min-height:44px}
  .ap-gh{padding:16px 16px}
  .ap-strip{grid-template-columns:repeat(2,minmax(0,1fr))}
}`;
export const style = () => addStyles('ap-css', CSS);
