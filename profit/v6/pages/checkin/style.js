/* Buying check-in: layout only. Every button, card, tile, chip, state, table, search and select is a v7 part
   (v7-system.css); this file only places them: the top row, the brand tiles, the MER strip, the account list's
   columns (the header sticks while scrolling; on a phone the columns fold into one line under the name and the pill
   stays on the right), the call strip, the write lines, the funnel tiles, the ad cards and the lower sections.
   Colors are the kit's tokens only (good, bad, muted, ink); no shapes of its own. */
import { addStyles } from '../../kit.js';

const COLS = 'minmax(0,2.4fr) repeat(6,minmax(64px,.8fr)) minmax(156px,1.2fr)';
const CSS = `
.ci7-bbar{display:flex;align-items:center;gap:8px 12px;flex-wrap:wrap;flex:1 1 360px;min-width:0}
.ci7-bbar .l7-dd{width:auto;min-width:240px;flex:0 1 340px}
.ci7-store{padding:12px}
.ci7-stiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.ci7-tsub{margin-top:6px;min-width:0}
.ci7-stiles>*{min-width:0}
.ci7-tsub .l7-state{white-space:normal}
.l7-card.ci7-store > p.ci7-online{margin:12px 0 4px;padding:0 16px;font-variant-numeric:normal}
.ci7-online b{color:var(--ink-2);font-weight:600}
.ci7-nw{white-space:nowrap}
.ci7-other.far .ci7-on{color:var(--ink);font-weight:700}
.ci7-plat{display:grid;gap:12px;min-width:0}
.ci7-plat>*,#ci7-platbody>*{min-width:0}
.ci7-plath{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ci7-sech{margin:0;font-size:var(--t4,24px);font-family:var(--display,inherit)}
.ci7-pad{padding:0 12px 12px;margin:0}
.ci7-crcall{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 12px 12px;flex-wrap:wrap}
.ci7-crs{list-style:none;margin:0;padding:0 12px 8px}
.ci7-cr{display:grid;grid-template-columns:minmax(0,2fr) repeat(4,minmax(72px,auto));gap:8px 16px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}
.ci7-crneed{grid-column:1/-1}
.ci7-week{list-style:none;margin:0 12px 12px;padding:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
.ci7-week li{display:flex;flex-direction:column;gap:2px;padding:8px;min-width:0;font-size:var(--t1)}
.ci7-week li b{font-size:var(--t1)}
.ci7-week li span{overflow-wrap:anywhere}
.ci7-week li.is-today{box-shadow:inset 0 0 0 1.5px var(--ink)}
.ci7-lstage{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ci7-goes{display:flex;align-items:center;gap:6px}
.ci7-goes .ic{width:14px;height:14px}
.ci7-colh{display:flex;justify-content:space-between;align-items:center}
.ci7-colh em{font-style:normal;color:var(--muted)}
.ci7-pcard{display:grid;gap:2px;width:100%;text-decoration:none;color:inherit;padding:10px 12px}
.ci7-pcard b{font-weight:600;overflow-wrap:anywhere}
.ci7-pcard.is-late{box-shadow:inset 3px 0 0 var(--bad)}
.ci7-colnone{margin:4px 0}
@media (max-width:1100px){.ci7-week{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media (max-width:767px){
  .ci7-stiles{grid-template-columns:1fr 1fr}
  .ci7-bbar .l7-dd{min-width:0;flex:1 1 100%}
  .ci7-week{grid-template-columns:1fr 1fr}
  .ci7-cr{grid-template-columns:minmax(0,1fr) auto auto}
  .ci7-cr .ci7-name{grid-column:1/-1}
}
.ci7{padding-bottom:40px;min-width:0}
.ci7-bsub{display:flex;flex-direction:column;gap:4px}
.ci7-bneed{font-size:var(--t1);color:var(--muted)}
.ci7-bneed.is-need{color:var(--ink);font-weight:600}
.ci7-facts{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.ci7-facts li{line-height:1.4}
.ci7-odd{margin:2px 0 0;padding:8px 10px;line-height:1.45}
.ci7-weekl{list-style:none;margin:0 12px 8px;padding:0;display:flex;flex-direction:column;gap:4px}
.ci7-cardlink{font-weight:600;color:inherit;text-decoration:none;overflow-wrap:anywhere}
.ci7-cardlink:hover{text-decoration:underline}
.ci7-top{display:flex;align-items:center;gap:12px 16px;flex-wrap:wrap;margin-bottom:var(--gap)}
.ci7-asof{margin-left:auto}
.ci7-brands{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px;margin-bottom:var(--gap)}
.ci7 .ci7-brands .l7-tile[aria-pressed="true"]{box-shadow:inset 0 0 0 2px var(--ink)}
.ci7-bsub{margin-top:6px}
.ci7-mer{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,2fr);gap:12px 20px;align-items:center;padding:16px}
.ci7-merrow{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:4px 0}
.ci7-big{font-size:var(--t5,40px);line-height:1}
.ci7-mert{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.ci7-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;padding:0 12px 12px}
.ci7-acct{padding-bottom:8px}
.ci7-tools{display:flex;align-items:center;gap:8px 12px;flex-wrap:wrap;padding:0 12px 8px}
.ci7-chead,.ci7-crow{display:grid;grid-template-columns:${COLS};gap:8px;align-items:center;padding:8px 12px}
.ci7-chead{font-size:var(--t1);color:var(--muted);font-weight:600;border-bottom:1px solid var(--line)}
.ci7-chead span:not(:first-child){text-align:right}
.ci7-camp{border-bottom:1px solid var(--line)}
.ci7-crow{width:100%;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;min-height:56px}
@media (hover:hover){.ci7-crow:hover{background:color-mix(in oklab,var(--ink) 4%,transparent)}}
.ci7-name{display:flex;flex-direction:column;gap:2px;min-width:0}
.ci7-name b{overflow-wrap:anywhere;font-weight:600}
.ci7-ph{display:none}
.ci7-n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.ci7-pill{display:flex;justify-content:flex-end}
.ci7-cpa{display:inline-flex;align-items:center;gap:2px}
.ci7-cpa .ic{width:12px;height:12px}
.ci7-cpa.is-good{color:var(--good)}
.ci7-cpa.is-bad{color:var(--bad)}
.ci7-cpa.is-thin{color:var(--muted)}
.ci7-strip{padding:0 12px 12px;display:flex;flex-direction:column;gap:6px}
.ci7-line{margin:0;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ci7-line.is-quiet{color:var(--muted)}
.ci7-line.is-bad{color:var(--bad)}
.ci7-line .ic{width:16px;height:16px}
.ci7-winrow{display:grid!important;grid-template-columns:56px 1fr auto;gap:12px;align-items:center}
.ci7-winth .ad-th{width:56px;aspect-ratio:4/5}
@media (max-width:640px){.ci7-winrow{grid-template-columns:56px 1fr}.ci7-winrow>.ci7-acts{grid-column:1/-1}}
.ci7-money{grid-column:1/-1;width:100%;border-collapse:collapse;margin-top:12px;font-size:var(--t2, 14px)}
.ci7-money th,.ci7-money td{padding:6px 10px;text-align:right}
.ci7-money thead th{font-weight:600}
.ci7-money tbody th{text-align:left;font-weight:500}
.ci7-pick{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:4px}
.ci7-pick label{display:flex;align-items:center;gap:10px;min-height:36px;padding:4px 8px;cursor:pointer}
.ci7-pick input{width:18px;height:18px;flex:none}
.ci7-pn{font-weight:600;flex:1;min-width:0;overflow-wrap:anywhere}
.ci7-changed,.ci7-since{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0}
.ci7-acts{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ci7-why{padding:4px 12px 16px;display:flex;flex-direction:column;gap:12px}
.ci7-call{display:flex;flex-direction:column;gap:8px}
.ci7-call p{margin:0}
.ci7-picker{display:flex;align-items:center;gap:8px 12px;flex-wrap:wrap}
.ci7-pct{width:96px;flex:none}
.ci7-writes{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.ci7-w{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(120px,auto) minmax(0,1.6fr) auto;gap:4px 12px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}
.ci7-wn{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}
.ci7-wv{font-variant-numeric:tabular-nums;white-space:nowrap}
.ci7-w.is-cut .ci7-wv{color:var(--bad)}
.ci7-wb{display:flex;justify-content:flex-end}
.ci7-risk{margin:0}
.ci7-h3{font-size:var(--t2);font-weight:600;margin:0 0 6px}
.ci7 .l7-card > .ci7-h3{padding:12px 12px 0}
.ci7-list{padding:0 12px 4px 30px;margin:0}
.ci7-list li{margin:6px 0;color:var(--ink-2)}
.ci7-list b{color:var(--ink);font-weight:600}
.ci7-chart{display:flex;flex-direction:column;gap:6px}
.ci7-scope{margin-bottom:-6px}
.ci7-steps{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:8px}
.ci7-step{text-align:left;display:flex;flex-direction:column;gap:4px;cursor:pointer;min-height:44px}
.ci7 .ci7-step.is-on{box-shadow:inset 0 0 0 2px var(--ink)}
.ci7-step .l7-state{font-size:var(--t1);padding:2px 8px 2px 4px;align-self:flex-start}
.ci7-win{display:flex;flex-direction:column;gap:2px;font-size:var(--t1);color:var(--muted)}
.ci7-win span{display:flex;justify-content:space-between;gap:6px}
.ci7-win b{color:var(--ink);font-weight:600;font-variant-numeric:tabular-nums}
.ci7-ads{display:flex;flex-direction:column;gap:8px}
.ci7-adsh{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ci7-adg{display:flex;flex-direction:column;gap:6px}
.ci7-adcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px}
.ci7-adc{display:flex;flex-direction:column;gap:0;overflow:hidden}
.ci7-adc .ad-th{aspect-ratio:4/5;max-height:260px}
.ci7-fstep{display:inline-grid;grid-template-columns:auto auto;align-items:baseline;justify-content:end;column-gap:6px;row-gap:3px;white-space:nowrap}.ci7-fstep .ci7-fbar{grid-column:1/-1;grid-row:2;display:block;height:4px;overflow:hidden;background:var(--sunk);box-shadow:var(--sh-sunk)}.ci7-fstep .ci7-fbar i{display:block;height:100%;background:var(--ink-2)}.ci7-fstep.low .ci7-fbar i,.ci7-fbr.low .ci7-bar i,.ci7-fline .ci7-fbar.low i{background:var(--bad)}.ci7-fstep.low small,.ci7-fstep .ci7-flow,.ci7-fbr.low small,.ci7-fline small.low{color:var(--bad);font-weight:600}.ci7-fstep b{font-weight:inherit;min-width:2.6em;text-align:right}.ci7-fstep small{font-size:var(--t1);color:var(--muted);min-width:4.2em;text-align:right}
.ci7-src{max-width:none}
.ci7-fun{display:flex;flex-direction:column;gap:3px;margin-top:4px}.ci7-funh{font-size:var(--t1);font-weight:600}.ci7-funrow{display:grid;grid-template-columns:72px minmax(0,1fr);gap:6px;align-items:baseline;font-size:var(--t1)}.ci7-funrow .ci7-fstep{justify-content:flex-start}.ci7-funrow .ci7-fstep b{text-align:left;min-width:3em;font-variant-numeric:tabular-nums}
.ci7-fline{display:flex;flex-wrap:wrap;column-gap:12px}.ci7-fpair{white-space:nowrap}.ci7-fpair small{font-size:var(--t1);color:var(--muted);margin-left:5px}.ci7-fline .ci7-funh{grid-column:1/-1;color:var(--muted)}
.ci7 .l7-tbl thead th:first-child,.ci7 .l7-tbl tbody th:has(.ci7-tnth){min-width:200px;padding-top:6px;padding-bottom:6px}.ci7 .l7-tbl tbody th .ci7-tnth .ci7-tnt{white-space:normal;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;text-overflow:clip}
.ci7-adb{all:unset;box-sizing:border-box;text-align:left;display:flex;flex-direction:column;gap:6px;cursor:pointer;min-height:44px;padding:10px 12px 12px}
.ci7 .l7-tbl tbody th .ci7-tn.ci7-tnth{display:grid;grid-template-columns:40px 1fr;column-gap:10px;align-items:center}.ci7 .l7-tbl tbody th .ci7-tnth .ci7-tnt{grid-row:1/4;align-self:center}
.ci7 .l7-tbl td:last-child{padding-right:14px}
.ci7-tnth>:not(.ci7-th):not(.ad-pth){grid-column:2}
.ci7-th{grid-row:1/span 3;width:40px;height:50px;overflow:hidden;display:grid;place-items:center;padding:0;border:0;position:relative}
.ci7-th img{width:100%;height:100%;object-fit:cover}
.ci7-noth{opacity:.55;display:grid;place-items:center;width:100%;height:100%}.ci7 .l7-tbl tbody th span.ci7-th,.ci7 .l7-tbl tbody th span.ci7-noth{display:grid;place-items:center}
.ci7-adb .l7-state{align-self:flex-start;font-size:var(--t1);padding:2px 8px 2px 4px}
.ci7-bars{display:flex;flex-direction:column;gap:3px}
.ci7-barrow{display:grid;grid-template-columns:72px minmax(0,1fr) 28px;gap:6px;align-items:center;font-size:var(--t1)}
.ci7-barrow b{text-align:right;font-variant-numeric:tabular-nums}
.ci7-barrow.ci7-fbr{grid-template-columns:72px minmax(0,1fr) 28px;row-gap:1px}.ci7-fbr small{grid-column:2/-1;margin-top:-1px;font-size:var(--t1);color:var(--muted);white-space:nowrap;font-variant-numeric:tabular-nums}
.ci7-bar{display:block;height:6px;background:color-mix(in oklab,var(--ink) 8%,transparent)}
.ci7-bar i{display:block;height:100%;background:var(--ink-2)}
.ci7-adacts{display:inline-flex;align-items:center;gap:4px}
.ci7-am-a{display:inline-grid;place-items:center;width:44px;height:44px;color:var(--ink-2)}
.ci7-am{margin:0}
.ci7-am a{display:inline-flex;align-items:center;gap:6px;min-height:44px;color:var(--ink)}
.ci7-am .ic,.ci7-am-a .ic{width:16px;height:16px}
.ci7-empty{padding:16px 12px}
.ci7-links{display:flex;flex-direction:column;gap:8px}
.ci7-week{list-style:none;margin:0;padding:0 12px 12px;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
.ci7-week li{display:flex;flex-direction:column;gap:2px;padding:8px;background:var(--sunk);min-width:0;overflow-wrap:anywhere}
.ci7 .ci7-week li.is-today{box-shadow:inset 0 0 0 2px var(--ink)}
.ci7-launch,.ci7-clist,.ci7-changes{list-style:none;margin:0;padding:0 12px 8px}
.ci7-lrow{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(170px,auto) minmax(150px,auto) minmax(200px,1fr);gap:8px 12px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}
.ci7-field{display:flex;flex-direction:column;gap:2px;min-width:0}
.ci7-date{height:44px}
.ci7-crow2{display:flex;align-items:center;justify-content:space-between;gap:8px 16px;flex-wrap:wrap;padding:8px 0;border-top:1px solid var(--line)}
.ci7-crow2 .ci7-name{flex:1 1 280px}
.ci7-chans{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;padding:0 12px 12px}
.ci7-chan{display:flex;flex-direction:column;gap:8px}
.ci7-changes li{display:flex;flex-direction:column;gap:2px;padding:8px 0;border-top:1px solid var(--line)}
.ci7-changes .l7-state{margin-left:8px}
textarea.ci7-no{width:100%;height:auto;padding:10px 14px;margin-top:8px}
@media (max-width:1100px){
  .ci7-steps{grid-template-columns:repeat(4,minmax(0,1fr))}
  .ci7-lrow{grid-template-columns:minmax(0,1fr) auto}
}
.ci7 .l7-tbl tbody th .ci7-tn{display:flex;flex-direction:column;gap:4px;min-width:0;white-space:normal;overflow:visible}
.ci7 .l7-tbl tbody th .ci7-ph{display:none}
.ci7 .l7-tbl tbody th .ci7-ph span{display:inline;white-space:normal;overflow:visible}
.ci7 .l7-tbl tbody th .ci7-ph .l7-state{display:inline-flex;white-space:nowrap;align-self:flex-start}
.ci7 .l7-tbl tbody th .ci7-ph .l7-btn{display:inline-flex}
.ci7 .ci7-camp .l7-tbl{max-height:none}
@media (max-width:767px){
  .ci7 .l7-acts .l7-btn{min-height:44px;min-width:44px}
  .ci7-asof{margin-left:0;width:100%}
  .ci7-brands{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ci7-mer{grid-template-columns:minmax(0,1fr)}
  .ci7-chead{display:none}
  .ci7-crow{grid-template-columns:minmax(0,1fr) auto}
  .ci7-crow .ci7-n{display:none}
  .ci7-ph{display:block}
  .ci7-w{grid-template-columns:minmax(0,1fr) auto}
  .ci7-wnote{grid-column:1/-1}
  .ci7-wb{grid-column:1/-1;justify-content:stretch}
  .ci7-wb .l7-btn{flex:1}
  .ci7-steps{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ci7-week{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ci7-lrow{grid-template-columns:minmax(0,1fr) auto}
  .ci7-lrow .ci7-field{grid-column:1/-1}
  .ci7-acts .l7-btn{min-height:44px}
  .ci7 .l7-tbl tbody th .ci7-ph{display:block;white-space:normal;overflow:visible;font-weight:500}
  .ci7 .l7-tbl tbody th:has(.ci7-tn){grid-column:1/-1;max-width:none}
  .ci7 .l7-tbl.compact tbody th,.ci7 .l7-tbl.compact tbody td{height:auto}
  .ci7 .l7-tbl tbody th span.ci7-ph:has(.l7-state),.ci7 .l7-tbl tbody th span.ci7-ph:has(.l7-btn){display:flex;gap:8px;flex-wrap:wrap}
  .ci7 .l7-tbl tbody th span.ci7-ph.ci7-fline{display:grid;grid-template-columns:76px 40px minmax(0,1fr);column-gap:10px;row-gap:2px;align-items:baseline}
  .ci7 .l7-tbl tbody th span.ci7-fline .ci7-fn{text-align:right;font-weight:600;color:var(--ink);font-variant-numeric:tabular-nums}
  .ci7 .l7-tbl tbody th span.ci7-fline small{font-size:var(--t1);color:var(--muted);font-variant-numeric:tabular-nums}
  .ci7 .l7-tbl tbody th span.ci7-fline .ci7-fbar{grid-column:3;display:block;height:3px;max-width:140px;margin:1px 0 3px;background:color-mix(in oklab,var(--ink) 8%,transparent)}.ci7 .l7-tbl tbody th span.ci7-fline .ci7-fbar i{display:block;height:100%;background:var(--ink-2)}
  .ci7 .l7-tbl tbody th .ci7-tn.ci7-tnth{align-items:start}.ci7 .l7-tbl tbody th span.ci7-fline small.low,.ci7 .l7-tbl tbody th span.ci7-fline .ci7-flow{color:var(--bad);font-weight:600;font-style:normal}.ci7 .l7-tbl tbody th span.ci7-fline .ci7-fbar.low i{background:var(--bad)}.ci7 .l7-tbl tbody th .ci7-tnth .ci7-tnt{grid-row:auto;align-self:start}
  .ci7 .l7-tbl tbody th .ci7-tn .l7-btn{min-height:44px}
}
.ci7-nd{margin-left:10px;font-weight:500}
.ci7-goalh{display:flex;gap:12px;justify-content:space-between;align-items:flex-start;flex-wrap:wrap}
.ci7-goalh h2{margin:0 0 4px;font-size:18px}
.ci7-goalf{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;margin-top:12px}
.ci7-goalf .l7-in{width:140px}
.ci7-goalb{display:flex;gap:8px}
.ci7-goalerr:empty{display:none}
.ci7-go-list{display:grid;gap:10px;margin-top:8px}
.ci7-go{padding:12px 14px;min-width:0}
.ci7-go-list>li{min-width:0}
.ci7-goh{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.ci7-goh .ci7-name{flex:1 1 220px;display:grid;gap:2px}
.ci7-gowait{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.ci7-gob{display:grid;gap:12px;margin-top:12px}
.ci7-goads{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:6px;overscroll-behavior-x:contain}
.ci7-goad{flex:none;width:140px;scroll-snap-align:start;display:grid;gap:4px}
.ci7-goad .ad-th{aspect-ratio:4/5;width:140px}
.ci7-goad.is-blocked{opacity:.8;cursor:default}
.ci7-goad{align-content:start}
.ci7-goadl{display:flex;gap:6px;align-items:flex-start;font-size:13px;font-weight:600;line-height:1.3}
.ci7-goadl{cursor:pointer;min-height:44px}
.ci7-goadl input{width:20px;height:20px;flex:none;margin:0}
.ci7-gonote{font-size:12px}
.ci7-gopick{display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start}
.ci7-gowhere{flex:1 1 300px}
.ci7-gopick .ci7-field{display:grid;gap:6px}
.ci7-gofoot{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding-top:4px}
.ci7-gofoot .l7-wn{flex:1 1 240px}
.ci7-gowarn{margin:0}
.ci7-making{margin-top:12px;padding:0 12px}
.ci7-storef{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 16px;padding:0 16px}
.ci7-storef .ci7-making{margin:0;padding:0;min-width:0;max-width:100%;overflow-x:auto}
.ci7-storef .ci7-making[open]{flex:1 1 100%}
.ci7-fold{list-style:none;display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:600}
.ci7-fold::-webkit-details-marker{display:none}
.ci7-fold svg{flex:none;transition:transform .16s ease}
details[open]>.ci7-fold svg{transform:rotate(90deg)}
@media (prefers-reduced-motion:reduce){.ci7-fold svg{transition:none}}
.ci7 input[type=checkbox]{accent-color:var(--brand)}
.ci7-rows>.ci7-camp:last-child{border-bottom:0}
.ci7-plath .l7-tabs{max-width:100%;overflow-x:auto;overscroll-behavior-x:contain}
.ci7 .l7-segc{max-width:100%}
.ci7-gopick>*{min-width:0;max-width:100%}
.ci7-gowhen .l7-segc{flex-wrap:wrap}
.ci7-goh .ci7-name{min-width:0}
.ci7-making>summary{cursor:pointer;font-weight:600;padding:8px 0;min-height:44px;display:flex;align-items:center}
.ci7-team{padding:12px 14px;display:grid;gap:8px;margin-bottom:8px}
.ci7-teamh{display:grid;gap:2px}
.ci7-teamtxt{width:100%;font:inherit;line-height:1.45;resize:vertical;min-height:72px}
.ci7-teamb{display:flex;justify-content:flex-end}
.ci7-board{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-top:10px;padding:0 12px 12px}
@media (max-width:900px){.ci7-board{grid-template-columns:1fr 1fr}}
@media (max-width:520px){.ci7-board{grid-template-columns:1fr}}
.ci7-col{display:grid;gap:6px;align-content:start;min-width:0}
.ci7-colcards{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.ci7-colcards li{display:grid;gap:2px;justify-items:start;min-width:0}
.ci7-colcards .ci7-cardlink{overflow-wrap:anywhere}
.ci7-chan2{padding:12px 14px;display:grid;gap:6px;margin-top:8px}
.ci7-orow{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 12px;align-items:center;padding:8px 0}
.ci7-orow>.l7-wn{grid-column:1/-1}
@media (max-width:520px){.ci7-orow{grid-template-columns:1fr}}
.ci7-score{margin-top:12px}
.ci7-score>summary{cursor:pointer;font-weight:600;padding:8px 0;min-height:44px;display:flex;align-items:center}
@media (max-width:640px){
  .ci7-goads{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));overflow:visible;scroll-snap-type:none}
  .ci7-goad{width:auto}
  .ci7-gowhere{flex:1 1 100%}
  .ci7-goh{flex-wrap:nowrap;align-items:flex-start}
  .ci7-goh .ci7-name{flex:1 1 0}
  .ci7 .ci7-week{display:flex;flex-wrap:wrap}
  .ci7 .ci7-week li{flex:1 1 140px}
  .ci7 .ci7-week li:not(.has):not(.is-today){display:none}
}

/* ---------- 2026-12-22 rebuild to the Dec 18 mock: one brand, its calls as cards, pictures for what goes live ---------- */
.ci7-top{align-items:flex-end;gap:12px 24px}
.ci7-bbar{flex:1 1 420px;display:grid;grid-template-columns:minmax(0,1fr);gap:10px}
.ci7-bhead{display:flex;align-items:baseline;gap:6px 14px;flex-wrap:wrap;min-width:0}
.ci7-bname{margin:0;font-family:var(--display,inherit);font-size:var(--t5,40px);line-height:1.05;letter-spacing:-.01em;overflow-wrap:anywhere}
.ci7-bpick{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ci7-bpick .l7-dd{width:auto;min-width:220px;flex:0 1 300px}
.ci7-topr{display:flex;align-items:center;gap:10px 14px;flex-wrap:wrap}
.ci7-topr .ci7-asof{margin-left:0}
.ci7-callsw{display:grid;gap:12px;min-width:0}
.ci7-calls{display:grid;gap:12px;min-width:0}
.ci7-ahead{display:grid;gap:4px}
.ci7-ahead p{margin:0}
.ci7-rows{display:grid;gap:12px;min-width:0}
.ci7 .ci7-camp{border-bottom:0;padding:16px 18px 14px;display:grid;gap:12px;min-width:0}
.ci7 .ci7-camp.is-quiet{padding:12px 18px;gap:8px}
.ci7-cch{display:flex;align-items:flex-start;gap:12px;min-width:0}
.ci7-cch>.l7-state{flex:none;margin-top:3px}
.ci7-ccn{display:grid;gap:2px;min-width:0}
.ci7-ccn h3{margin:0;font-size:var(--t3,18px);font-weight:650;line-height:1.25;overflow-wrap:anywhere}
.ci7-ccb{display:grid;grid-template-columns:minmax(0,1fr) minmax(260px,340px);gap:12px 28px;align-items:center}
.ci7-ccl{display:grid;gap:6px;min-width:0}
.ci7-amt{margin:0;font-size:var(--t4,24px);font-weight:650;line-height:1.2;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.ci7-amt.is-words{font-size:var(--t3,18px)}
.ci7-amt.is-note{font-size:var(--t2,15px);font-weight:500;color:var(--ink-2);line-height:1.45}
.ci7-reason{margin:0;color:var(--ink-2);line-height:1.45;max-width:62ch}
.ci7 .ci7-camp>.ci7-strip{padding:0}
.ci7 .ci7-camp>.ci7-why{padding:4px 0 0;border-top:1px solid var(--line)}
.ci7-wtiles{list-style:none;margin:0;padding:0 12px 12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,200px));gap:16px}
.ci7-wtile{display:grid;gap:10px;align-content:start;min-width:0}
.ci7-wth .ad-th{width:100%;aspect-ratio:4/5}
.ci7-wbody{display:grid;gap:4px;min-width:0}
.ci7-wbody b{font-weight:650;overflow-wrap:anywhere}
.ci7-wbody .ci7-acts{margin-top:6px;display:grid;grid-template-columns:minmax(0,1fr);gap:4px;justify-items:stretch}
.ci7-wbody .ci7-acts .l7-btn{width:100%;justify-content:center}
.ci7-foot{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--gap,16px);align-items:start}
.ci7-foot>*{min-width:0}
.ci7-stages{list-style:none;margin:0;padding:0 12px 12px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.ci7-stages li{display:grid;gap:2px;padding:10px;min-width:0}
.ci7-stages b{font-size:var(--t4,24px);line-height:1;font-variant-numeric:tabular-nums}
.ci7-stages li.is-late{box-shadow:inset 3px 0 0 var(--bad)}
.ci7-late{font-size:var(--t1);color:var(--bad);font-weight:600}
.ci7-pread{color:var(--ink-2)}
.ci7-foot .ci7-board{grid-template-columns:1fr 1fr;padding:0}
@media (max-width:1100px){.ci7-foot{grid-template-columns:minmax(0,1fr)}}
@media (max-width:767px){
  .ci7-bname{font-size:var(--t4,28px)}
  .ci7-bpick .l7-dd{min-width:0;flex:1 1 100%}
  .ci7-bpick .l7-btn{flex:1 1 100%}
  .ci7 .ci7-camp{padding:14px}
  .ci7-ccb{grid-template-columns:minmax(0,1fr)}
  .ci7-amt{font-size:var(--t3,20px)}
  .ci7-wtiles{grid-template-columns:1fr 1fr;gap:10px}
  .ci7-stages{grid-template-columns:repeat(3,minmax(0,1fr))}
  .ci7-strip .ci7-acts .l7-btn.yes{flex:1 1 100%}
}

/* round 2 (fresh review 12-22): the first call in the first screen, one ember button, no dead space */
.ci7-week{grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}
.ci7-bname{font-size:var(--t5,40px)}
.ci7-bwhere{color:var(--muted);font-size:var(--t2,14px)}
.ci7-bwhere b{color:var(--ink-2);font-weight:600}
.ci7-store{padding:12px}
.ci7-store .ci7-stiles{gap:8px}
.ci7-store .l7-tile{padding:12px 14px;gap:4px}
.ci7-store .l7-tile .l7-num{font-size:var(--t4,26px)}
.ci7-store .ci7-online{margin:8px 4px 0}
.ci7-storef{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-start;gap:4px 16px;margin:6px 0 0}
.ci7-storef>*{margin-left:0;margin-right:0}
.ci7-storef .ci7-peek{margin:0}
.ci7-storef details[open]{flex-basis:100%}
.ci7-amt{font-variant-numeric:normal;letter-spacing:-.005em}
.ci7-amt.is-words{font-size:var(--t4,24px)}
@media (min-width:768px){.ci7-ccb{grid-template-columns:minmax(0,1fr) minmax(300px,440px)}}
.ci7-wtile{display:flex;flex-direction:column;gap:10px}
.ci7-wbody{flex:1;display:flex;flex-direction:column;gap:4px}
.ci7-wbody .ci7-acts{margin-top:auto;padding-top:8px}
.ci7-foot{align-items:stretch}
.ci7-foot>.l7-card{height:100%}
@media (max-width:767px){
  .ci7-bname{font-size:var(--t4,28px)}
  .ci7 .ci7-bpick{flex-wrap:nowrap}
  .ci7 .ci7-bpick .l7-dd{flex:1 1 auto;min-width:0}
  .ci7 .ci7-bpick .l7-btn{flex:none}
  .ci7-nxl{display:none}
  .ci7-topr{gap:8px 12px}
  .ci7-store .l7-tile{padding:10px 12px}
  .ci7-store .l7-lbl{font-size:var(--t1,12px)}
  .ci7-store .l7-tile .l7-num{font-size:var(--t3,22px)}
  .ci7-stages{grid-template-columns:repeat(6,minmax(0,1fr))}
  .ci7-stages li{grid-column:span 2}
  .ci7-stages li:nth-child(n+4){grid-column:span 3}
}

.ci7-foot>*{min-height:100%}
.ci7-foot .l7-card{height:100%;box-sizing:border-box}
.ci7-cgrid{display:grid;gap:8px 24px;min-width:0}
.ci7-cgrid>*{min-width:0}
.ci7-cgrid.is-two{grid-template-columns:auto minmax(0,1fr);align-items:start}
@media (min-width:1101px){.ci7-cgrid.is-two .ci7-wtiles{grid-template-columns:repeat(3,200px)}
.ci7-cgrid.is-two .ci7-wtiles.n1{grid-template-columns:200px}
.ci7-cgrid.is-two .ci7-wtiles.n2{grid-template-columns:repeat(2,200px)}}
.ci7-cgrid.is-two .ci7-cfresh .ci7-crow2{flex-direction:column;align-items:flex-start;gap:6px}
.ci7-cgrid.is-two .ci7-cfresh .ci7-crow2 .ci7-name{flex:none}
.ci7-cgrid.is-two .ci7-cfresh .ci7-crow2 .ci7-acts{justify-content:flex-start}
@media (max-width:1100px){.ci7-cgrid.is-two{grid-template-columns:minmax(0,1fr)}}


/* round 3: the money line is the headline of a card; what it was is quiet, where it goes is ink */
.ci7 .ci7-amt{font-size:38px;line-height:1.08;letter-spacing:-.02em}
.ci7 .ci7-amt .ci7-to{white-space:nowrap}
.ci7 .ci7-amt .ci7-amtx{display:block;margin-top:4px;font-size:var(--t3,18px);letter-spacing:0;font-weight:600}
.ci7 .ci7-amt .ci7-amtx::first-letter{text-transform:uppercase}
.ci7 .ci7-amt .ci7-was{color:var(--muted);font-weight:550}
.ci7 .ci7-amt.is-words{font-size:var(--t3,18px);line-height:1.35;letter-spacing:0}
.ci7 .ci7-amt.is-note{font-size:var(--t2,14px);letter-spacing:0;line-height:1.45}
.ci7 .ci7 .ci7-amt.is-words,.ci7 .ci7-amt.is-words.is-words{line-height:1.35}
.ci7 .ci7-week li.is-today{box-shadow:inset 0 3px 0 var(--ink)}
.ci7-cgrid.is-two{align-items:stretch}
.ci7-cgrid.is-two .ci7-cfresh{display:flex;flex-direction:column}
.ci7-cgrid.is-two .ci7-cfresh .ci7-clist{flex:1;display:flex;flex-direction:column}
.ci7-cgrid.is-two .ci7-cfresh .ci7-crow2{flex:1;justify-content:center}
@media (max-width:767px){
  .ci7 .ci7-amt{font-size:var(--t4,28px);line-height:1.12}
  .ci7 .ci7-topr{flex-wrap:wrap;gap:4px 8px;align-items:center}
  .ci7 .ci7-topr .l7-segc button{padding:8px 12px;min-height:36px}
  .ci7 .ci7-topr [role=tablist] button{padding:8px 10px}
  .ci7 .ci7-bhead{gap:2px}
  .ci7 .ci7-store{padding:10px}
  .ci7 .ci7-stiles{gap:8px}
  .ci7 .ci7-store .l7-tile{padding:8px 10px;gap:2px}
  .ci7 .ci7-store .l7-tile .l7-num{font-size:var(--t3,18px)}
  .ci7 .ci7-store .l7-tile .l7-wn{display:none}
  .ci7 .ci7-store .ci7-tsub .l7-chip{font-size:var(--t1,12px);padding:2px 8px}
  .ci7 .ci7-store .ci7-online{font-size:var(--t1,12px)}
}

.ci7-sline{display:none}
@media (max-width:767px){
  .ci7-sline{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:0;font-size:var(--t2,14px)}
  .ci7-sline b{font-variant-numeric:tabular-nums}
  .ci7 > .l7-rows > #ci7-store{order:1}
  .ci7 > .l7-rows > .ci7-pair,.ci7 > .l7-rows > #ci7-creative,.ci7 > .l7-rows > .ci7-foot{order:2}
}

/* round 4 */
.ci7 .ci7-h3{font-size:var(--t3,18px);font-weight:650}
.ci7 .ci7-week li.is-today{box-shadow:var(--sh-sunk)}
.ci7 .ci7-week li.is-today b{font-weight:750}
.ci7 .ci7-stages li.is-late{box-shadow:var(--sh-sunk)}
.ci7 .ci7-stages li{align-content:start}
/* Make more: the winners as wide cards side by side, the sets that need fresh ads under them, full width */
.ci7 .ci7-cgrid.is-two{grid-template-columns:minmax(0,1fr);gap:16px}
.ci7 .ci7-cgrid.is-two .ci7-wtiles{grid-template-columns:repeat(auto-fit,minmax(380px,1fr))}
.ci7 .ci7-wtile{display:grid;grid-template-columns:160px minmax(0,1fr);gap:16px;align-items:start}
.ci7 .ci7-wtile .ci7-wth{width:160px}
.ci7 .ci7-wtile .ci7-wbody .ci7-acts{grid-template-columns:auto auto;justify-content:start}
.ci7 .ci7-cgrid.is-two .ci7-cfresh .ci7-crow2{flex:none;flex-direction:row;align-items:center;justify-content:space-between}
.ci7 .ci7-cgrid.is-two .ci7-cfresh .ci7-crow2 .ci7-name{flex:1 1 320px}
@media (max-width:767px){
  .ci7 .ci7-bwhere > b{display:none}
  .ci7 .ci7-topr{flex-wrap:nowrap;gap:6px}
  .ci7 .ci7-topr .l7-segc button{padding:6px 10px;min-height:34px;font-size:var(--t2,14px)}
  .ci7 .ci7-topr [role=tablist] button{padding:6px 6px;font-size:var(--t2,14px)}
  .ci7 .ci7-sech{font-size:var(--t4,28px)}
  .ci7 .ci7-store .ci7-tsub{display:none}
  .ci7 .ci7-wtile{grid-template-columns:110px minmax(0,1fr);gap:12px}
  .ci7 .ci7-wtile .ci7-wth{width:110px}
  .ci7 .ci7-cgrid.is-two .ci7-wtiles{grid-template-columns:minmax(0,1fr)}
  .ci7 .ci7-wtile .ci7-wbody .ci7-acts{grid-template-columns:1fr}
  .ci7 .ci7-cgrid.is-two .ci7-cfresh .ci7-crow2{flex-direction:column;align-items:flex-start}
  .ci7 .ci7-cgrid.is-two .ci7-cfresh .ci7-crow2 .ci7-name{flex:none}
}

/* round 5 */
.ci7 .ci7-go-list{padding:0 12px}
.ci7 .l7-card-h{min-height:44px;align-items:center}
.ci7 .ci7-wtile{align-items:stretch}
.ci7 .ci7-wtile .ci7-wbody{display:flex;flex-direction:column;gap:4px}
.ci7 .ci7-wtile .ci7-wbody .ci7-acts{margin-top:auto}
.ci7 .ci7-dlt{font-weight:650;color:var(--ink);white-space:nowrap}
.ci7 .ci7-changes li.has-step{position:relative;padding-right:132px}
.ci7 .ci7-changes .ci7-stepb{position:absolute;right:0;top:50%;width:112px;height:10px;margin-top:-5px}
.ci7 .ci7-changes .ci7-stepb .l7-gbg{top:-3px;bottom:-3px}
:root[data-theme="dark"] .ci7 .ci7-wth img{filter:brightness(.86)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .ci7 .ci7-wth img{filter:brightness(.86)}}
@media (max-width:767px){
  .ci7 .ci7-bhead{flex-wrap:wrap}
  .ci7 .ci7-bwhere{display:block;flex-basis:100%}
  .ci7 .ci7-sep{display:none}
  .ci7 .ci7-camp{display:flex;flex-direction:column}
  .ci7 .ci7-camp > .ci7-ccb{display:contents}
  .ci7 .ci7-camp > .ci7-cch{order:0}
  .ci7 .ci7-camp > .ci7-ccb > .ci7-ccl{order:1}
  .ci7 .ci7-camp > .ci7-strip{order:2}
  .ci7 .ci7-camp > .ci7-ccb > .l7-gbars{order:3;margin-top:4px}
  .ci7 .ci7-camp > :not(.ci7-cch):not(.ci7-ccb):not(.ci7-strip){order:4}
  .ci7 .ci7-stages{grid-template-columns:repeat(3,minmax(0,1fr))}
  .ci7 .ci7-stages li,.ci7 .ci7-stages li:nth-child(n+4){grid-column:auto}
  .ci7 .ci7-changes li.has-step{padding-right:0;padding-bottom:18px}
  .ci7 .ci7-changes .ci7-stepb{top:auto;bottom:4px;left:0;right:auto;margin-top:0}
}

/* round 6 */
.ci7 .ci7-ahead{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px}
.ci7 .ci7-ahead > p{flex:1 1 auto}
.ci7 #ci7-now:empty{display:none}
.ci7 .ci7-store .ci7-storef{margin-top:10px;padding:0 16px}
.ci7 .ci7-store .ci7-storef > .ci7-online{margin:0;padding:0;flex:0 1 auto}
.ci7 .ci7-go{padding:12px 0 4px;border-top:1px solid var(--line)}
.ci7 .ci7-changes .ci7-stepb{width:150px}
.ci7 .ci7-changes li.has-step{padding-right:170px}
.ci7 .ci7-stepkey{margin:4px 0 0}
@media (max-width:767px){
  .ci7 .ci7-stages{grid-template-columns:repeat(6,minmax(0,1fr))}
  .ci7 .ci7-stages li,.ci7 .ci7-stages li:nth-child(n+4){grid-column:span 2}
  .ci7 .ci7-stages li:nth-child(4){grid-column:2/span 2}
  .ci7 .ci7-stages li:nth-child(5){grid-column:4/span 2}
  .ci7 .ci7-changes li.has-step{padding-right:0}
  .ci7 .ci7-store .ci7-storef{padding:0 12px}
  .ci7 .ci7-camp:has(.ci7-amt) .ci7-ccn > .l7-wn{display:none}
}

@media (min-width:1101px){
  .ci7 .ci7-camp{grid-template-columns:minmax(0,1fr) minmax(260px,340px);column-gap:28px}
  .ci7 .ci7-camp > *{grid-column:1/-1}
  .ci7 .ci7-camp > .ci7-ccb{display:contents}
  .ci7 .ci7-camp > .ci7-ccb > .ci7-ccl{grid-column:1;grid-row:2}
  .ci7 .ci7-camp > .ci7-ccb > .l7-gbars{grid-column:2;grid-row:2/span 2;align-self:center}
  .ci7 .ci7-camp > .ci7-strip{grid-column:1;grid-row:3}
}

/* round 7 */
.ci7 .ci7-foot{align-items:start}
.ci7 .ci7-foot .l7-card{height:auto}
.ci7 .ci7-days{list-style:none;margin:4px 0 0;padding:0 16px;display:grid}
.ci7 .ci7-days > li{display:grid;grid-template-columns:88px minmax(0,1fr);gap:12px;padding:10px 0;border-top:1px solid var(--line);align-items:baseline}
.ci7 .ci7-days > li:first-child{border-top:0}
.ci7 .ci7-dday{font-weight:650}
.ci7 .ci7-ditems{display:flex;flex-direction:column;gap:2px;min-width:0}
.ci7 .ci7-freshc .ci7-clist{padding:0 16px}
.ci7 .ci7-cwin .ci7-wtiles{grid-template-columns:repeat(auto-fit,minmax(380px,1fr))}
.ci7 .ci7-freshc .ci7-crow2{flex-direction:row;align-items:center;justify-content:space-between;gap:8px 16px}
.ci7 .ci7-freshc .ci7-crow2 .ci7-name{flex:1 1 320px}
.ci7 .ci7-pbar{list-style:none;margin:4px 0 0;padding:0 16px;display:flex;gap:4px}
.ci7 .ci7-pbar > li{flex-basis:0;min-width:56px;display:flex;flex-direction:column;gap:2px}
.ci7 .ci7-pbar .ci7-pseg{position:relative;display:block;height:12px;margin-bottom:8px;overflow:hidden;background:var(--ink-2);box-shadow:var(--sh-sunk)}
.ci7 .ci7-pbar > li.is-zero .ci7-pseg{background:transparent}
.ci7 .ci7-pbar .ci7-plate{position:absolute;right:0;top:0;bottom:0;background:var(--bad)}
.ci7 .ci7-pbar + .ci7-pread{margin-top:16px}
.ci7 .ci7-pbar b{font-size:var(--t3,18px);font-variant-numeric:proportional-nums;line-height:1.2}
@media (max-width:767px){
  .ci7 .ci7-days{padding:0 12px}
  .ci7 .ci7-days > li{grid-template-columns:64px minmax(0,1fr)}
  .ci7 .ci7-pbar{padding:0 12px}
  .ci7 .ci7-pbar > li{min-width:48px}
  .ci7 .ci7-freshc .ci7-clist{padding:0 12px}
  .ci7 .ci7-cwin .ci7-wtiles{grid-template-columns:minmax(0,1fr)}
  .ci7 .ci7-freshc .ci7-crow2{flex-direction:column;align-items:flex-start}
  .ci7 .ci7-freshc .ci7-crow2 .ci7-name{flex:none}
}

/* round 8 */
.ci7 .ci7-pair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--gap,16px);align-items:start}
.ci7 .ci7-pair > *{min-width:0}
.ci7 .ci7-pair:has(> #ci7-fresh > div:empty){grid-template-columns:minmax(0,1fr)}
.ci7 .ci7-pair:has(> #ci7-fresh > div:empty) > #ci7-fresh{display:none}
.ci7 .ci7-pair .ci7-freshc .ci7-crow2{flex-direction:column;align-items:flex-start;gap:6px}
.ci7 .ci7-pair .ci7-freshc .ci7-crow2 .ci7-name{flex:none}
.ci7 .ci7-footl{gap:var(--gap,16px)}
.ci7 .ci7-store .ci7-stiles .l7-tile{padding:12px 14px}
.ci7 .ci7-scorec .ci7-score{margin:0}
.ci7 .l7-gbl small{font-style:normal;font-size:var(--t1,12px);color:var(--ink-2)}
.ci7 .ci7-scorec .ci7-list{list-style:none;margin:8px 0 0;padding:0 16px;display:grid;gap:10px}
.ci7 .ci7-scorec .ci7-list > li{display:grid;grid-template-columns:96px minmax(0,1fr);column-gap:8px;align-items:baseline;margin:0}
.ci7 .ci7-scorec .ci7-list > li > .l7-state{justify-self:start}
.ci7 .ci7-dday .l7-state{margin:-3px 0 0}
.ci7 .ci7-pbar > li.is-zero .ci7-pseg{background:var(--sunk)}
.ci7 .ci7-nd,.ci7 .l7-gbars em{font-size:var(--t1,12px)}
@media (max-width:1100px){.ci7 .ci7-pair{grid-template-columns:minmax(0,1fr)}}
@media (max-width:767px){
  .ci7 .ci7-store .ci7-stiles{display:none}
  .ci7 .ci7-store .ci7-storef{margin-top:0}
  .ci7 .ci7-camp > .ci7-cch{flex-direction:column;align-items:flex-start;gap:6px}
  .ci7 .ci7-cch > .l7-state{margin-top:0}
  .ci7 .ci7-camp{padding:12px 16px 14px;gap:10px}
  .ci7 .ci7-camp > .ci7-cch{gap:4px}
}
`;
export const css = () => addStyles('ci7-css', CSS);
