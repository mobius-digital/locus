/* Creator desk: layout only. Cards, buttons, tiles, chips, switches and states are the kit's; colors are its tokens. */
import { addStyles } from '../../kit.js';

const CSS = `
.cd7{padding-bottom:40px}
.cd7-top{margin-bottom:var(--gap)}
.cd7-hero{margin:0;font-family:var(--display);font-size:var(--t3);line-height:1.3;font-weight:700}
.cd7-tally{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}
.cd7-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.cd7-only{flex:none}
.cd7-brand{display:flex;flex-direction:column;gap:var(--gap)}
/* every line in a card starts under its title */
.cd7-c>:not(.l7-card-h,.l7-csub,.l7-sbox,p){margin-left:12px;margin-right:12px;padding-left:0;padding-right:0}
.cd7 .cd7-c>textarea{width:calc(100% - 24px);padding:12px 12px}
.l7.cd7 .cd7-c>:last-child{margin-bottom:12px}
.cd7-h3{margin:16px 0 8px;font-size:var(--t2);font-weight:600}
.cd7-q+.cd7-q,.cd7-p+.cd7-p,.cd7-post+.cd7-post{margin-top:16px;padding-top:16px;border-top:1px solid var(--line)}
.cd7-q>p{margin:8px 0;font-size:var(--t2);line-height:1.45;color:var(--ink)}
.cd7-who{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.cd7-meta{font-size:var(--t1);line-height:1.5;color:var(--muted)}
.cd7-who .cd7-meta{font-size:var(--t2)}
.cd7-c>p.cd7-meta{margin-top:12px}
.cd7-meta+textarea,.cd7-meta+.cd7-next{margin-top:8px}
.cd7{min-width:0;max-width:100%}
.cd7 textarea{width:100%;min-height:64px;box-sizing:border-box;font:inherit;font-size:var(--t2);line-height:1.45;padding:12px 12px;resize:vertical;field-sizing:content}
.cd7-lbl{display:flex;align-items:center;gap:8px;font-size:var(--t1);font-weight:500;color:var(--ink-2);margin:12px 0 4px}
.cd7-ai{display:inline-flex;align-items:center;font-size:var(--t1);font-weight:500;color:var(--muted)}
.cd7-acts{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px}
.cd7-acts>.l7-btn.quiet:first-child{margin-left:-12px}
.cd7-done{opacity:.55}
.cd7-discord i{background:#5865F2}
.cd7-trybe i{background:var(--direct)}
.cd7-race{margin:8px 0;padding-left:20px;font-size:var(--t2)}
.cd7-race li{padding:2px 0}
.cd7-needs{list-style:none;margin:8px 0 0;padding:0}
.cd7-needs li{padding:8px 0;font-size:var(--t2)}
.cd7-needs li+li{border-top:1px solid var(--line)}
.cd7-needs a{color:var(--ink);font-weight:600}
.cd7-vids{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr));gap:24px}
.cd7-vid{display:grid;grid-template-columns:132px minmax(0,1fr);gap:16px;align-items:start}
.cd7-play{position:relative;aspect-ratio:9/16;border-radius:var(--r2);overflow:hidden;background:var(--sunk)}
.cd7-play img,.cd7-play video{width:100%;height:100%;object-fit:cover;display:block}
.cd7-play video{background:#000}
/* an empty picture is near black in dark: a thin light edge keeps the kit's play mark a circle there */
.cd7-play.is-load .l7-play{opacity:.4}
.cd7-line{margin:8px 0;font-size:var(--t2);line-height:1.45;color:var(--ink)}
.cd7-why{margin:4px 0}
.cd7-why summary .cd7-ai{font-size:var(--t2);font-weight:600;color:var(--ink)}
.cd7-why p{margin:4px 0 0;font-size:var(--t2)}
.cd7-more{position:relative}
.cd7-more summary{list-style:none;cursor:pointer;width:var(--ctl-md);height:var(--ctl-md);display:grid;place-items:center;border-radius:var(--pill);color:var(--ink-2)}
.cd7-more summary .ic{width:18px;height:18px}
.cd7-more summary::-webkit-details-marker{display:none}
.cd7-menu{position:absolute;right:0;bottom:calc(100% + 4px);z-index:5;padding:8px;border-radius:var(--r1);background:var(--surface);border:1px solid var(--line);box-shadow:var(--sh-tile);white-space:nowrap}
.cd7-menu .l7-btn.no{color:var(--bad)}
.cd7-goal{margin-bottom:8px}
.cd7-gtop strong{font-size:var(--t2);font-weight:600}
.cd7-bar{margin:8px 0}
.cd7 .cd7-num{width:96px;height:var(--ctl-md);box-sizing:border-box;padding:0 12px;font:inherit;font-size:var(--t2)}
.cd7-mails{overflow-x:auto;scrollbar-width:none}
.cd7-mails.none .l7-segc-t{display:none}
@media (max-width:767px){
  .cd7-mails .l7-segc{display:flex;flex-direction:column;align-items:stretch;border-radius:var(--r2);width:100%}
  .cd7-mails .l7-segc-t{display:none}
  .cd7-mails .l7-segc button{height:var(--hit);justify-content:flex-start}
  .cd7-mails .l7-segc button[aria-pressed="true"],.cd7-mails .l7-segc button[aria-selected="true"],.cd7-mails .l7-segc button[aria-checked="true"]{background:var(--surface);border-radius:var(--r2)}
  .cd7-vid{grid-template-columns:96px minmax(0,1fr);gap:12px}
  .cd7-head{align-items:flex-start;flex-direction:column}
  .cd7 textarea,.cd7 .cd7-num{font-size:var(--tf)}
  .cd7 .cd7-num{height:var(--hit)}
  .cd7-more summary{width:var(--hit);height:var(--hit)}
}
`;
export const css = () => addStyles('creatorday', CSS);
