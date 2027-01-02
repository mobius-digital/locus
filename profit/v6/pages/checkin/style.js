/* Buying check-in: layout only. Every button, card, tile, chip, state, table, search and select is a v7 part
   (v7-system.css); this file only places them: the top row, the brand tiles, the MER strip, the account list's
   columns (the header sticks while scrolling; on a phone the columns fold into one line under the name and the pill
   stays on the right), the call strip, the write lines, the funnel tiles, the ad cards and the lower sections.
   Colors are the kit's tokens only (good, bad, muted, ink); no shapes of its own. */
import { addStyles } from '../../kit.js';

const CSS = `
.ci7-store{padding:12px}
.ci7-stiles{grid-template-columns:repeat(4,minmax(0,1fr))}
.ci7-tsub{margin-top:8px;min-width:0}
.ci7-stiles>*{min-width:0}
.l7-card.ci7-store > p.ci7-online{margin:12px 0 4px;padding:0 16px;}
.ci7-online b{color:var(--ink-2);font-weight:600}
.ci7-nw{white-space:nowrap}
.ci7-other.far .ci7-on{color:var(--ink);font-weight:700}
.ci7-plat{display:grid;gap:var(--gap);min-width:0}
.ci7-plat>*,#ci7-platbody>*{min-width:0}
.ci7-plath{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap}.ci7-plath>#ci7-plattabs{flex:1 1 100%;min-width:0}
.ci7-pad{padding:0 12px 12px;margin:0}
.ci7-crcall{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 12px 12px;padding:12px;flex-wrap:wrap}
.ci7-crs{list-style:none;margin:0;padding:0 12px 8px}
.ci7-cr{display:grid;grid-template-columns:minmax(0,2fr) repeat(4,minmax(72px,auto));gap:8px 16px;align-items:center;padding:12px 0;border-top:1px solid var(--line)}
.ci7-crneed{grid-column:1/-1}

.ci7-lstage{display:flex;align-items:center;gap:8px;flex-wrap:wrap}

.ci7-colh{display:flex;justify-content:space-between;align-items:center}
.ci7-colh em{font-style:normal;color:var(--muted)}
.ci7-pcard{display:grid;grid-template-columns:minmax(0,1fr);justify-items:start;gap:2px;width:100%;text-decoration:none;color:inherit;padding:12px 12px}
.ci7-pcard b{font-weight:600;overflow-wrap:anywhere}
.ci7-colnone{margin:4px 0}
@media (max-width:767px){
  .ci7-stiles{grid-template-columns:1fr 1fr}
  
  .ci7-cr{grid-template-columns:minmax(0,1fr) auto auto}
  .ci7-cr .ci7-name{grid-column:1/-1}
}
.ci7{padding-bottom:40px;min-width:0}

.ci7-facts{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.ci7-facts li{line-height:1.4}
.ci7-odd{margin:2px 0 0;padding:8px 12px;line-height:1.45}

.ci7-cardlink{font-weight:600;color:inherit;text-decoration:none;overflow-wrap:anywhere}
.ci7-cardlink:hover{text-decoration:underline}

.ci7-tiles{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}
@media (min-width:768px) and (max-width:1199px){.ci7-tiles:has(>:nth-child(6)){grid-template-columns:repeat(3,minmax(0,1fr))}.ci7-stiles{grid-template-columns:1fr 1fr}}  /* even rows, no tile left alone */
.ci7-acct{padding-bottom:8px}

.ci7-camp{border-bottom:1px solid var(--line)}

.ci7-name{display:flex;flex-direction:column;gap:2px;min-width:0}
.ci7-name b{overflow-wrap:anywhere;font-weight:600}
.ci7-ph{display:none}
.ci7-n{text-align:right;white-space:nowrap}

.ci7-strip{padding:0 12px 12px;display:flex;flex-direction:column;gap:8px}
.ci7-line{margin:0;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ci7-line.is-quiet{color:var(--muted)}
.ci7-line.is-bad{color:var(--bad)}
.ci7-line .ic{width:16px;height:16px}

.ci7-winth .ad-th{width:56px;aspect-ratio:4/5}
.ci7-money{grid-column:1/-1;width:100%;border-collapse:collapse;margin-top:12px;font-size:var(--t2)}
.ci7-money th,.ci7-money td{padding:8px 12px;text-align:right}
.ci7-money thead th{font-weight:600}
.ci7-money tbody th{text-align:left;font-weight:500}
@media (max-width:767px){.ci7-money th,.ci7-money td{padding:8px 0 8px 8px}.ci7-money tr>:first-child{padding-left:0}}
.ci7-pick{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:4px}
.ci7-pick label{display:flex;align-items:center;gap:12px;min-height:36px;padding:4px 8px;cursor:pointer}
.ci7-pick input{width:18px;height:18px;flex:none}
.ci7-pn{font-weight:600;flex:1;min-width:0;overflow-wrap:anywhere}

.ci7-acts{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
/* "The client will read": the label with Edit beside it, the sentences, then the Yes that sends them. Same order and
   same place on a card, a suggestion, a Google row and a phone. */
.ci7-say{display:grid;gap:8px;justify-items:start;margin:0 0 12px;min-width:0}
.ci7-sayh{display:flex;align-items:center;gap:0 12px;flex-wrap:wrap;min-width:0}
/* Edit keeps its full press area and hangs over the row, so the sentence sits close under its heading */
.ci7-sayh .l7-btn{margin:-8px 0}
.ci7-sayt{min-width:0;max-width:76ch;display:grid;gap:12px}
.ci7-sayt p{margin:0;font-size:var(--t2);color:var(--ink);line-height:1.45;overflow-wrap:anywhere;text-wrap:balance}
/* the heading is a step louder than what a sentence is about, and quote marks (drawn, never sent) hold the client's own words */
.ci7-sayk{font-size:var(--t2);font-weight:600;color:var(--ink-2)}
.ci7-sayt .l7-wn{display:block}
.ci7-sayq::before{content:'\\201C'}.ci7-sayq::after{content:'\\201D'}
.ci7-say>.l7-btn{margin-top:12px}
.ci7-wsay,.ci7-osay{grid-column:1/-1;margin:0 0 8px}
.ci7-saysh{margin:0 0 4px}
@media (max-width:767px){.ci7-say{gap:4px}.ci7-sayh .l7-btn{margin:-12px 0}.ci7-say>.l7-btn{justify-self:stretch;justify-content:center}}
/* the sheets a client sentence is typed in: one left edge (the title's), the label close to its box, room between boxes */
.ci7-sayb .l7-ans{padding:0}
.ci7-sayb .l7-sh-acts{margin-top:24px}
.ci7-sayb .l7-ans+.ci7-sayf,.ci7-sayb .l7-ans+.ci7-saysh{margin-top:20px}
.ci7-sayf{gap:8px}
.ci7-sayf+.ci7-sayf{margin-top:20px}
.ci7-sayf textarea.ci7-no{margin-top:0}
.ci7-sayerr{margin:8px 0 0;color:var(--bad);font-size:var(--t1);font-weight:600}
.ci7-sayerr[hidden]{display:none}
.ci7-sayf~.l7-btn.quiet{margin:8px 0 0 -12px}
.ci7-why{padding:4px 12px 16px;display:flex;flex-direction:column;gap:12px}
.ci7-why .l7-tbl{margin-inline:-12px}  /* a table's own inset, so its names start on the card's text edge */
.ci7-call{display:flex;flex-direction:column;gap:8px}
.ci7-call p{margin:0}
.ci7-picker{display:flex;align-items:center;gap:8px 12px;flex-wrap:wrap}
.ci7-pct{width:96px;flex:none}
.ci7-writes{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.ci7-w{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(120px,auto) minmax(0,1.6fr) auto;gap:4px 12px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}
.ci7-wn{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}
.ci7-wv{white-space:nowrap}
.ci7-w.is-cut .ci7-wv{color:var(--bad)}
.ci7-wb{display:flex;justify-content:flex-end}
.ci7-risk{margin:0}
.ci7-h3{font-size:var(--t2);font-weight:600;margin:0 0 8px}
.ci7 .l7-card > .ci7-h3{padding:12px 12px 0}
.ci7-list{padding:0 12px 4px 32px;margin:0}
.ci7-list li{margin:8px 0;color:var(--ink-2)}
.ci7-list b{color:var(--ink);font-weight:600}
.ci7-chart{display:flex;flex-direction:column;gap:8px}
.ci7-scope{margin-bottom:-8px}
.ci7-steps{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:8px}
.ci7-step{text-align:left;display:flex;flex-direction:column;gap:4px;cursor:pointer;min-height:44px}
.ci7-step .l7-state{ align-self:flex-start; }
.ci7-win{display:flex;flex-direction:column;gap:2px;font-size:var(--t1);color:var(--muted)}
.ci7-win span{display:flex;justify-content:space-between;gap:8px}
.ci7-win b{color:var(--ink);font-weight:600;}
.ci7-ads{display:flex;flex-direction:column;gap:8px}
.ci7-adsh{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ci7-adg{display:flex;flex-direction:column;gap:8px}
.ci7-adcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px}
.ci7-adc{display:flex;flex-direction:column;gap:0;overflow:hidden}
.ci7-adc .ad-th{aspect-ratio:4/5;max-height:260px}
.ci7-fstep{display:inline-grid;grid-template-columns:auto auto;align-items:baseline;justify-content:end;column-gap:8px;row-gap:3px;white-space:nowrap}.ci7-fstep .ci7-fbar{grid-column:1/-1;grid-row:2;display:block;height:4px;overflow:hidden;background:var(--sunk);box-shadow:var(--sh-sunk)}.ci7-fstep .ci7-fbar i{display:block;height:100%;background:var(--ink-2)}.ci7-fstep.low .ci7-fbar i,.ci7-fbr.low .ci7-bar i,.ci7-fline .ci7-fbar.low i{background:var(--bad)}.ci7-fstep.low small,.ci7-fstep .ci7-flow,.ci7-fbr.low small,.ci7-fline small.low{color:var(--bad);font-weight:600}.ci7-fstep b{font-weight:inherit;min-width:2.6em;text-align:right}.ci7-fstep small{font-size:var(--t1);color:var(--muted);min-width:4.2em;text-align:right}
.ci7-src{max-width:none}
.ci7-fun{display:flex;flex-direction:column;gap:3px;margin-top:4px}.ci7-funh{font-size:var(--t1);font-weight:600}
.ci7-fline{display:flex;flex-wrap:wrap;column-gap:12px}.ci7-fline .ci7-funh{grid-column:1/-1;color:var(--muted)}
.ci7 .l7-tbl thead th:first-child,.ci7 .l7-tbl tbody th:has(.ci7-tnth){min-width:200px;padding-top:8px;padding-bottom:8px}.ci7 .l7-tbl tbody th .ci7-tnth .ci7-tnt{white-space:normal;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;text-overflow:clip}
.ci7-adb{all:unset;box-sizing:border-box;text-align:left;display:flex;flex-direction:column;gap:8px;cursor:pointer;min-height:44px;padding:12px 12px 12px}
.ci7 .l7-tbl tbody th .ci7-tn.ci7-tnth{display:grid;grid-template-columns:40px 1fr;column-gap:12px;align-items:center}.ci7 .l7-tbl tbody th .ci7-tnth .ci7-tnt{grid-row:1/4;align-self:center}
.ci7-tnth>:not(.ci7-th):not(.ad-pth){grid-column:2}
.ci7-th{grid-row:1/span 3;width:40px;height:50px;overflow:hidden;display:grid;place-items:center;padding:0;border:0;position:relative}
.ci7-th img{width:100%;height:100%;object-fit:cover}
.ci7-noth{opacity:.55;display:grid;place-items:center;width:100%;height:100%}.ci7 .l7-tbl tbody th span.ci7-th,.ci7 .l7-tbl tbody th span.ci7-noth{display:grid;place-items:center}
.ci7-adb .l7-state{ align-self:flex-start; }
.ci7-bars{display:flex;flex-direction:column;gap:3px}
.ci7-barrow{display:grid;grid-template-columns:72px minmax(0,1fr) 28px;gap:8px;align-items:center;font-size:var(--t1)}
.ci7-barrow b{text-align:right;}
.ci7-barrow.ci7-fbr{grid-template-columns:72px minmax(0,1fr) 28px;row-gap:1px}.ci7-fbr small{grid-column:2/-1;margin-top:-1px;font-size:var(--t1);color:var(--muted);white-space:nowrap;}
.ci7-bar{display:block;height:6px;background:color-mix(in oklab,var(--ink) 8%,transparent)}
.ci7-bar i{display:block;height:100%;background:var(--ink-2)}
.ci7-adacts{display:inline-flex;align-items:center;gap:4px}
.ci7-am-a{display:inline-grid;place-items:center;width:44px;height:44px;color:var(--ink-2)}
.ci7-am{margin:0}
.ci7-am a{display:inline-flex;align-items:center;gap:8px;min-height:44px;color:var(--ink)}
.ci7-am .ic,.ci7-am-a .ic{width:16px;height:16px}
.ci7-empty{padding:16px 12px}
.ci7-links{display:flex;flex-direction:column;gap:8px}

.ci7-launch,.ci7-clist,.ci7-changes{list-style:none;margin:0;padding:0 12px 8px}
/* a card still being made: its name and stage, then its two fields side by side under them (the row stands in half a page) */
.ci7-lrow{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px 12px;align-items:center;padding:12px 0;border-top:1px solid var(--line)}
.ci7-lstage{justify-self:end}
.ci7-lrow .l7-field{align-self:start}
.ci7-field{display:flex;flex-direction:column;gap:2px;min-width:0}
.ci7-crow2{display:flex;align-items:center;justify-content:space-between;gap:8px 16px;flex-wrap:wrap;padding:8px 0;border-top:1px solid var(--line)}
.ci7-crow2 .ci7-name{flex:1 1 280px}

.ci7-changes li{display:flex;flex-direction:column;gap:2px;padding:8px 0;border-top:1px solid var(--line)}
.ci7-changes .l7-state{margin-left:8px}
textarea.ci7-no{width:100%;height:auto;padding:12px 16px;margin-top:8px;resize:none;field-sizing:content;min-height:64px;max-height:40dvh}
@media (max-width:1100px){
  .ci7-steps{grid-template-columns:repeat(4,minmax(0,1fr))}
}
.ci7 .l7-tbl tbody th .ci7-tn{display:flex;flex-direction:column;gap:4px;min-width:0;white-space:normal;overflow:visible}
.ci7 .l7-tbl tbody th .ci7-ph{display:none}
.ci7 .l7-tbl tbody th .ci7-ph span{display:inline;white-space:normal;overflow:visible}
.ci7 .l7-tbl tbody th .ci7-ph .l7-state{display:inline-flex;white-space:nowrap;align-self:flex-start}
.ci7 .l7-tbl tbody th .ci7-ph .l7-btn{display:inline-flex}
.ci7 .ci7-camp .l7-tbl{max-height:none}
@media (max-width:767px){

  .ci7-ph{display:block}
  .ci7-w{grid-template-columns:minmax(0,1fr) auto}
  .ci7-wnote{grid-column:1/-1}
  .ci7-wb{grid-column:1/-1;justify-content:stretch}
  .ci7-wb .l7-btn{flex:1}
  .ci7-steps{grid-template-columns:repeat(2,minmax(0,1fr))}
  
  .ci7-lrow{grid-template-columns:minmax(0,1fr) auto}
  .ci7-lrow .l7-field{grid-column:1/-1}
  .ci7 .l7-tbl tbody th .ci7-ph{display:block;white-space:normal;overflow:visible;font-weight:500}
  .ci7 .l7-tbl tbody th:has(.ci7-tn){grid-column:1/-1;max-width:none}
  .ci7 .l7-tbl tbody th span.ci7-ph:has(.l7-state),.ci7 .l7-tbl tbody th span.ci7-ph:has(.l7-btn){display:flex;gap:8px;flex-wrap:wrap}
  .ci7 .l7-tbl tbody th span.ci7-ph.ci7-fline{display:grid;grid-template-columns:76px 40px minmax(0,1fr);column-gap:12px;row-gap:2px;align-items:baseline}
  .ci7 .l7-tbl tbody th span.ci7-fline .ci7-fn{text-align:right;font-weight:600;color:var(--ink);}
  .ci7 .l7-tbl tbody th span.ci7-fline small{font-size:var(--t1);color:var(--muted);}
  .ci7 .l7-tbl tbody th span.ci7-fline .ci7-fbar{grid-column:3;display:block;height:3px;max-width:140px;margin:1px 0 3px;background:color-mix(in oklab,var(--ink) 8%,transparent)}.ci7 .l7-tbl tbody th span.ci7-fline .ci7-fbar i{display:block;height:100%;background:var(--ink-2)}
  .ci7 .l7-tbl tbody th .ci7-tn.ci7-tnth{align-items:start}.ci7 .l7-tbl tbody th span.ci7-fline small.low,.ci7 .l7-tbl tbody th span.ci7-fline .ci7-flow{color:var(--bad);font-weight:600;font-style:normal}.ci7 .l7-tbl tbody th span.ci7-fline .ci7-fbar.low i{background:var(--bad)}.ci7 .l7-tbl tbody th .ci7-tnth .ci7-tnt{grid-row:auto;align-self:start}
}
.ci7-goalh{display:flex;gap:12px;justify-content:space-between;align-items:flex-start;flex-wrap:wrap}
.ci7-goalh h2{margin:0 0 4px;font-size:var(--t3)}
.ci7-goalf{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;margin-top:12px}
.ci7-goalf .l7-in{width:140px}
.ci7-goalb{display:flex;gap:8px}
.ci7-goalerr:empty{display:none}
.ci7-go-list{display:grid;gap:12px;margin-top:8px}
.ci7-go{padding:12px 16px;min-width:0}
.ci7-go-list>li{min-width:0}
.ci7-goh{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.ci7-goh .ci7-name{flex:1 1 220px;display:grid;gap:2px}
.ci7-gowait{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.ci7-gob{display:grid;gap:12px;margin-top:12px}
.ci7-goads{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px;overscroll-behavior-x:contain}
.ci7-goad{flex:none;width:140px;scroll-snap-align:start;display:grid;gap:4px}
.ci7-goad .ad-th{aspect-ratio:4/5;width:140px}
.ci7-goad.is-blocked{opacity:.8;cursor:default}
.ci7-goad{align-content:start}
.ci7-goadl{display:flex;gap:8px;align-items:flex-start;font-size:var(--t2);font-weight:600;line-height:1.3}
.ci7-goadl{cursor:pointer;min-height:44px}
.ci7-goadl input{width:20px;height:20px;flex:none;margin:0}
.ci7-gonote{font-size:var(--t1)}
.ci7-gopick{display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start}
.ci7-gowhere{flex:1 1 300px}
.ci7-gopick .ci7-field{display:grid;gap:8px}
.ci7-gofoot{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding-top:4px}
.ci7-gofoot .l7-wn{flex:1 1 240px}
.ci7-gowarn{margin:0}
.l7-card>.ci7-making,.l7-card>.ci7-score{margin:12px 12px 0}  /* a fold's rule runs the card's text width */
.ci7-making>.ci7-launch{padding-inline:0}
.ci7-storef{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 16px;padding:0 16px}
.ci7-storef .ci7-making{margin:0;padding:0;min-width:0;max-width:100%;overflow-x:auto}
.ci7-storef .ci7-making{flex:1 1 100%}  /* the fold is its own line, as in every card */
.ci7 input[type=checkbox]{accent-color:var(--ink)}
.ci7-rows>.ci7-camp:last-child{border-bottom:0}
.ci7-plath .l7-tabs{max-width:100%;overflow-x:auto;overscroll-behavior-x:contain}
.ci7 .l7-segc{max-width:100%}
.ci7-gopick>*{min-width:0;max-width:100%}
.ci7-gowhen .l7-segc{flex-wrap:wrap}
.ci7-goh .ci7-name{min-width:0}
.ci7-team{display:grid;grid-template-columns:minmax(0,640px);gap:12px;margin:0 12px 12px}
.ci7-teamh{display:grid;gap:2px}
.ci7-teamtxt{display:block;height:auto;min-height:72px;padding:8px 12px;line-height:1.5;resize:none;overflow:hidden}
@media (max-width:767px){.ci7-teamb .l7-btn{width:100%}}
.ci7-teamb{display:flex;justify-content:flex-end}
.ci7-board{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;padding:0 0 12px}
@media (max-width:900px){.ci7-board{grid-template-columns:1fr 1fr}}
@media (max-width:520px){.ci7-board{grid-template-columns:1fr}}
.ci7-col{display:grid;gap:8px;align-content:start;min-width:0}
.ci7-colcards{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.ci7-colcards li{display:grid;gap:2px;justify-items:start;min-width:0}
.ci7-colcards .ci7-cardlink{overflow-wrap:anywhere}

.ci7-orow{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 12px;align-items:center;padding:8px 0}
.ci7-orow>.l7-wn{grid-column:1/-1}
.ci7-ocall{font-size:var(--t2);font-weight:600;line-height:1.5}
@media (max-width:520px){.ci7-orow{grid-template-columns:1fr}}
@media (max-width:640px){
  .ci7-goads{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));overflow:visible;scroll-snap-type:none}
  .ci7-goad{width:auto}
  .ci7-gowhere{flex:1 1 100%}
  .ci7-goh{flex-wrap:nowrap;align-items:flex-start}
  .ci7-goh .ci7-name{flex:1 1 0}

}

/* ---------- 2026-12-22 rebuild to the Dec 18 mock: one brand, its calls as cards, pictures for what goes live ---------- */
.ci7-top{display:grid;grid-template-columns:minmax(0,1fr);gap:24px;margin-bottom:24px}
.ci7-bpick{display:flex;align-items:center;gap:8px}
.ci7-bpick .l7-dd{flex:0 1 300px;min-width:160px}
/* little room beside the tabs: Next keeps its arrow and drops the brand's name */
@media (max-width:1000px){.ci7-nxl{display:none}}
@media (max-width:767px){
  .ci7-bpick{display:grid;grid-template-columns:minmax(0,1fr) auto}
  .ci7-bpick .l7-dd{width:auto;min-width:0}
  .ci7-bpick .l7-segc{grid-column:1/-1;margin:0}
}

.ci7-callsw,.ci7-rows{display:grid;gap:var(--gap);min-width:0}
.ci7-calls{display:grid;gap:12px;min-width:0}
/* a call card keeps the edges of every other card: the words start 24px in, the name leads and its pill sits beside it */
.ci7 .ci7-camp{border-bottom:0;padding:20px 24px 24px;display:grid;gap:12px;min-width:0}
.ci7 .ci7-camp.is-quiet{gap:8px}
.ci7-cch{display:flex;align-items:center;flex-wrap:wrap;gap:2px 12px;min-width:0}
.ci7-cch>.l7-wn{flex-basis:100%}
.ci7-cch h3{margin:0;font-family:var(--display,inherit);font-size:var(--t3);font-weight:700;line-height:1.25;overflow-wrap:anywhere}
.ci7-ccb{display:grid;grid-template-columns:minmax(0,1fr) minmax(260px,340px);gap:12px 28px;align-items:center}
.ci7-ccl{display:grid;gap:8px;min-width:0}
/* the call in one line, one size on every card: what it was is quiet, where it goes is ink */
.ci7-amt{margin:0;font-size:var(--t2);font-weight:600;line-height:1.5;overflow-wrap:anywhere}
.ci7-amt .ci7-was{color:var(--muted);font-weight:550}
.ci7-amt .ci7-to{white-space:nowrap}
.ci7-amt.is-note{font-weight:500;color:var(--ink-2)}
.ci7-reason{margin:0;color:var(--ink-2);line-height:1.45;max-width:62ch}
.ci7 .ci7-camp>.ci7-strip{padding:0}
/* See why: the card's last line, the kit's fold row; its rule runs the card's text width */
.ci7 .ci7-whyf{margin:4px 0 -12px}
.ci7 .ci7-whyf .ci7-why{padding:4px 0 12px}
.ci7-verb{font-weight:700;margin-right:4px}
.ci7-wtiles{list-style:none;margin:0;padding:0 12px 12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,200px));gap:16px}
.ci7-wtile{display:grid;gap:12px;align-content:start;min-width:0}
.ci7-wth .ad-th{width:100%;aspect-ratio:4/5}
.ci7-wbody{display:grid;gap:4px;min-width:0}
.ci7-wbody b{font-weight:650;overflow-wrap:anywhere}
.ci7-wbody .ci7-acts{margin-top:8px;display:grid;grid-template-columns:minmax(0,1fr);gap:8px;justify-items:stretch}
.ci7-wbody .ci7-acts .l7-btn{width:100%;justify-content:center}
.ci7-foot{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--gap,16px)}
/* kit/rows7.js ends the two columns on one line: the last card of each grows to it */
.ci7-foot>*,.ci7-footl>*{min-width:0;display:flex;flex-direction:column}
.ci7-footl>:last-child>.l7-card{flex:1 1 auto}

.ci7-late{font-size:var(--t1);color:var(--bad);font-weight:600}
.ci7-pread{color:var(--ink-2)}
.ci7-foot .ci7-board{grid-template-columns:1fr 1fr;gap:16px;padding:0}
@media (max-width:1100px){.ci7-foot{grid-template-columns:minmax(0,1fr)}}
@media (max-width:767px){
  .ci7-ccb{grid-template-columns:minmax(0,1fr)}
  .ci7-wtiles{grid-template-columns:1fr 1fr;gap:12px}
  
  .ci7-strip .ci7-acts .l7-btn.yes{flex:1 1 100%}
}

/* round 2 (fresh review 12-22): the first call in the first screen, one ember button, no dead space */

.ci7-store{padding:12px}
.ci7-store .l7-tile{padding:12px 16px;gap:4px}
.ci7-store .ci7-online{margin:8px 4px 0}
.ci7-storef{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-start;gap:4px 16px;margin:8px 0 0}
.ci7-storef>*{margin-left:0;margin-right:0}
.ci7-storef .ci7-peek{margin:0;flex:1 1 100%}
.ci7-storef details[open]{flex-basis:100%}
@media (min-width:768px){.ci7-ccb{grid-template-columns:minmax(0,1fr) minmax(300px,440px)}}
.ci7-wtile{display:flex;flex-direction:column;gap:12px}
.ci7-wbody{flex:1;display:flex;flex-direction:column;gap:4px}
.ci7-wbody .ci7-acts{margin-top:auto;padding-top:8px}
@media (max-width:767px){
  .ci7-store .l7-tile{padding:12px 12px}

}

.ci7-cgrid{display:grid;gap:8px 24px;min-width:0}
.ci7-cgrid>*{min-width:0}
.ci7-cgrid.is-two{grid-template-columns:auto minmax(0,1fr);align-items:start}
@media (min-width:1101px){.ci7-cgrid.is-two .ci7-wtiles{grid-template-columns:repeat(3,200px)}
.ci7-cgrid.is-two .ci7-wtiles.n1{grid-template-columns:200px}
.ci7-cgrid.is-two .ci7-wtiles.n2{grid-template-columns:repeat(2,200px)}}

@media (max-width:1100px){.ci7-cgrid.is-two{grid-template-columns:minmax(0,1fr)}}

/* round 3 */

.ci7-cgrid.is-two{align-items:stretch}

@media (max-width:767px){
  .ci7 .ci7-store .l7-tile{padding:8px 12px;gap:2px}
  .ci7 .ci7-store .l7-tile .l7-wn{display:none}
  .ci7 .ci7-store .ci7-tsub .l7-chip{font-size:var(--t1);padding:2px 8px}
  .ci7 .ci7-store .ci7-online{font-size:var(--t1)}
}

.ci7-sline{display:none}
@media (max-width:767px){
  .ci7-sline{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:0;font-size:var(--t2)}
  .ci7 .ci7-store .ci7-sline{padding:12px 12px 0}
}

/* round 4 */

/* Make more: the winners as wide cards side by side, the sets that need fresh ads under them, full width */
.ci7 .ci7-cgrid.is-two{grid-template-columns:minmax(0,1fr);gap:16px}
.ci7 .ci7-cgrid.is-two .ci7-wtiles{grid-template-columns:repeat(auto-fit,minmax(380px,1fr))}
.ci7 .ci7-wtile{display:grid;grid-template-columns:160px minmax(0,1fr);gap:16px;align-items:start}
.ci7 .ci7-wtile .ci7-wth{width:160px}
.ci7 .ci7-wtile .ci7-wbody .ci7-acts{grid-template-columns:auto auto;justify-content:start}

@media (max-width:767px){
  .ci7 .ci7-store .ci7-tsub{display:none}
  /* the picture beside its words, and the two buttons side by side under both */
  .ci7 .ci7-wtile{grid-template-columns:110px minmax(0,1fr);grid-template-rows:repeat(4,auto) 1fr auto;gap:4px 12px}
  .ci7 .ci7-wtile .ci7-wth{grid-row:1/6}
  .ci7 .ci7-wtile .ci7-wth{width:110px}
  .ci7 .ci7-cgrid.is-two .ci7-wtiles{grid-template-columns:minmax(0,1fr)}
  .ci7 .ci7-wtile .ci7-wbody .ci7-acts{grid-column:1/-1;grid-row:6;grid-template-columns:1fr 1fr;justify-content:stretch}

}

/* round 5 */
.ci7 .ci7-go-list{padding:0 12px}
.ci7 .ci7-wtile{align-items:stretch}
.ci7 .ci7-wtile .ci7-wbody{display:flex;flex-direction:column;gap:4px}
.ci7 .ci7-wtile .ci7-wbody .ci7-acts{margin-top:auto}
@media (max-width:767px){.ci7 .ci7-wtile .ci7-wbody{display:contents}}
.ci7 .ci7-dlt{font-weight:650;color:var(--ink);white-space:nowrap}
.ci7 .ci7-changes li.has-step{position:relative;padding-right:132px}
.ci7 .ci7-changes .ci7-stepb{position:absolute;right:0;top:50%;width:112px;margin-top:-4px}
@media (max-width:767px){
  .ci7 .ci7-camp{display:flex;flex-direction:column}
  .ci7 .ci7-camp > .ci7-ccb{display:contents}
  .ci7 .ci7-camp > .ci7-cch{order:0}
  .ci7 .ci7-camp > .ci7-ccb > .ci7-ccl{order:1}
  .ci7 .ci7-camp > .ci7-strip{order:2}
  .ci7 .ci7-camp > .ci7-ccb > .l7-gbars{order:3;margin-top:4px}
  .ci7 .ci7-camp > :not(.ci7-cch):not(.ci7-ccb):not(.ci7-strip){order:4}

  .ci7 .ci7-changes li.has-step{padding-right:0;padding-bottom:28px}
  .ci7 .ci7-changes .ci7-stepb{top:auto;bottom:12px;left:0;right:auto;margin-top:0}
}

/* round 6 */
.ci7 #ci7-now:empty{display:none}
.ci7 .ci7-store .ci7-storef{margin-top:12px;padding:0 12px}
.ci7 .ci7-store .ci7-storef > .ci7-online{margin:0;padding:0;flex:0 1 auto}
.ci7 .ci7-go{padding:12px 0 4px;border-top:1px solid var(--line)}
.ci7 .ci7-changes .ci7-stepb{width:150px}
.ci7 .ci7-changes li.has-step{padding-right:172px}
.ci7 .ci7-stepkey{margin:4px 0 0}
@media (max-width:767px){

  .ci7 .ci7-changes li.has-step{padding-right:0}
  .ci7 .ci7-camp:has(.ci7-amt) .ci7-cch > .l7-wn{display:none}
}

@media (min-width:1101px){
  .ci7 .ci7-camp{grid-template-columns:minmax(0,1fr) minmax(260px,340px);column-gap:28px}
  .ci7 .ci7-camp > *{grid-column:1/-1}
  .ci7 .ci7-camp > .ci7-ccb{display:contents}
  .ci7 .ci7-camp > .ci7-ccb > .ci7-ccl{grid-column:1;grid-row:2}
  /* level with the money it explains, however long the words under it run */
  .ci7 .ci7-camp > .ci7-ccb > .l7-gbars{grid-column:2;grid-row:2/span 2;align-self:start;margin-top:8px}
  .ci7 .ci7-camp > .ci7-strip{grid-column:1;grid-row:3}
}

/* round 7 */
.ci7 .ci7-days{list-style:none;margin:4px 0 0;padding:0 12px;display:grid}
.ci7 .ci7-days > li{display:grid;grid-template-columns:88px minmax(0,1fr);gap:12px;padding:12px 0;border-top:1px solid var(--line);align-items:baseline}
.ci7 .ci7-days > li:first-child{border-top:0}
.ci7 .ci7-dday{font-weight:650}
.ci7 .ci7-ditems{display:flex;flex-direction:column;gap:2px;min-width:0}
.ci7 .ci7-cwin .ci7-wtiles{grid-template-columns:repeat(auto-fit,minmax(380px,1fr))}
.ci7 .ci7-freshc .ci7-crow2{flex-direction:row;align-items:center;justify-content:space-between;gap:8px 16px}
.ci7 .ci7-freshc .ci7-crow2 .ci7-name{flex:1 1 320px}
/* cards by stage: one flat bar cut into its parts, the kit's .l7-split look with each part's count and name under it */
.ci7 .ci7-pbar{list-style:none;margin:4px 0 0;padding:0 12px;display:flex;gap:2px}
.ci7 .ci7-pbar > li > :not(.ci7-pseg){padding-right:12px}
@media (max-width:359px){.ci7 .ci7-pbar > li > :not(.ci7-pseg){padding-right:4px}}
.ci7 .ci7-pbar > li{flex-basis:0;min-width:max-content;display:flex;flex-direction:column;gap:2px}
.ci7 .ci7-pbar .ci7-pseg{position:relative;display:block;height:12px;margin-bottom:8px;background:var(--ink-2)}
.ci7 .ci7-pbar + .ci7-pread{margin-top:16px}
.ci7 .ci7-pbar b{font-size:var(--t2);font-weight:600;line-height:1.4}
@media (max-width:767px){
  .ci7 .ci7-days > li{grid-template-columns:64px minmax(0,1fr)}
  .ci7 .ci7-cwin .ci7-wtiles{grid-template-columns:minmax(0,1fr)}
  .ci7 .ci7-freshc .ci7-crow2{flex-direction:column;align-items:flex-start}
  .ci7 .ci7-freshc .ci7-crow2 .ci7-name{flex:none}
}

/* round 8 */
.ci7 .ci7-pair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--gap,16px);align-items:start}
.ci7 .ci7-pair > *{min-width:0;display:flex;flex-direction:column}
.ci7 .ci7-pair:has(> #ci7-fresh > div:empty){grid-template-columns:minmax(0,1fr)}
.ci7 .ci7-pair:has(> #ci7-fresh > div:empty) > #ci7-fresh{display:none}
.ci7 .ci7-pair .ci7-freshc .ci7-crow2{flex-direction:column;align-items:flex-start;gap:8px}
.ci7 .ci7-pair .ci7-freshc .ci7-crow2 .ci7-name{flex:none}
.ci7 .ci7-footl{gap:var(--gap,16px)}
.ci7 .ci7-store .ci7-stiles .l7-tile{padding:12px 16px}
.ci7 .ci7-scorec .ci7-score{margin:0 12px;padding:0 0 12px}
.ci7 .ci7-scorec .ci7-list{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:12px}
.ci7 .ci7-scorec .ci7-list > li{display:grid;grid-template-columns:96px minmax(0,1fr);column-gap:8px;align-items:baseline;margin:0}
.ci7 .ci7-scorec .ci7-list > li > .l7-state{justify-self:start}
.ci7 .ci7-pbar > li.is-zero .ci7-pseg{background:var(--sunk)}
.ci7 .l7-gbars em{font-size:var(--t1)}
@media (max-width:1100px){.ci7 .ci7-pair{grid-template-columns:minmax(0,1fr)}}
@media (max-width:767px){
  .ci7 .ci7-store .ci7-stiles{display:none}
  .ci7 .ci7-store .ci7-storef{margin-top:8px}
}
`;
export const css = () => addStyles('ci7-css', CSS);
