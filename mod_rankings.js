/* mod_rankings: #rankings, #chasing, #records. See README.md. All classes and data attributes start with rk-. */
(()=>{
const {esc,EVENTS,FIELD,SLUG,GRN,PTS,LVL,SEASON}=TT,ui=TT.ui;
const LVS=LVL.map(([k,n])=>[k,n.split(' ')[0]]);               /* 4A, Idaho, District */
const GN={m:'Boys',f:'Girls'},HAND=.24,SCORE=8,WATCH=5,STALE=14;
const CODE={SP:'Shot',DT:'Discus',JT:'Javelin',HJ:'High J',PV:'Vault',LJ:'Long J',TJ:'Triple J',MED:'Medley'};
const SEC=[['Running','Running'],['Field','Field'],['Relays','Relays']];
const ORDER=['100','200','400','800','1600','3200','110H','100H','300H','SP','DT','JT','HJ','PV','LJ','TJ','4x100','4x200','4x400','4x800','MED'];

/* ---------- marks ---------- */
/* "1:02.80", "11.2h", "10.95w", "45' 3.5\"", "45-03.5", "13.80m" -> {v: seconds or inches, cmp: value used to compare} or null */
function parse(m,k){
  let s=String(m??'').trim().toLowerCase().replace(/[\u2018\u2019\u2032]/g,"'").replace(/[\u201c\u201d\u2033]|''/g,'"'),x;
  const wind=/w/.test(s),hand=/\dh/.test(s);s=s.replace(/\(?[hw]+\)?/g,'').trim();
  const out=(v,field)=>v>0&&isFinite(v)?{v,wind,hand:hand&&!field,field,cmp:hand&&!field?v+HAND:v}:null;
  if(x=s.match(/^(\d+)\s*'\s*(?:(\d+(?:\.\d+)?)\s*"?)?$/))return out(+x[1]*12+(+x[2]||0),true);
  if(FIELD.has(k)){
    if(x=s.match(/^(\d+)-(\d+(?:\.\d+)?)"?$/))return out(+x[1]*12+ +x[2],true);
    if(x=s.match(/^(\d+(?:\.\d+)?)\s*m$/))return out(+x[1]/.0254,true);
    return null}
  if(x=s.match(/^(?:(?:(\d+):)?(\d+):)?(\d+(?:\.\d+)?)$/))return out((+x[1]||0)*3600+(+x[2]||0)*60+ +x[3],false);
  return null}
const beats=(a,b,k)=>FIELD.has(k)?a>b+1e-6:a<b-1e-6;
const trim=n=>String(+n.toFixed(2));
const feet=n=>{n=Math.round(n*100)/100;const f=Math.floor(n/12+1e-9);return `${f}' ${trim(n-f*12)}"`};
function gapTxt(d,k){d=Math.abs(d);if(FIELD.has(k))return d<12?trim(d)+'"':feet(d);
  d=Math.round(d*100)/100;return d<60?d.toFixed(2)+' s':Math.floor(d/60)+':'+(d%60).toFixed(2).padStart(5,'0')}
const pct=(a,b)=>Math.abs(a-b)/b*100;
const nth=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');

/* ---------- events, names, schools ---------- */
function evKey(n){const s=String(n||'').toLowerCase();let x;
  if(/smr|medley/.test(s))return 'MED';
  if(x=s.match(/4\s*x\s*(\d+)/))return '4x'+x[1];
  if(x=s.match(/(\d+)\s*m?\s*(?:h\b|hurd)/))return x[1]+'H';
  const f=[['SP',/shot/],['DT',/discus/],['JT',/jav/],['HJ',/high/],['PV',/vault/],['LJ',/long/],['TJ',/triple/]].find(f=>f[1].test(s));if(f)return f[0];
  return (x=s.match(/^(\d+)/))?x[1]:n}
const isRel=k=>/^4x|^MED/.test(k);
const code=k=>CODE[k]||k;
const evFull=(g,k,n)=>{const e=(EVENTS[g=='f'||g=='F'?'F':'M']||[]).find(e=>e[0]==k);return e?e[1]:k=='MED'?'Sprint medley relay':n||k};
const icon=(k,s=20)=>TT.ico(TT.EVICON(k),'currentColor',s);
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z ]/g,'').replace(/\s+/g,' ').trim();
let rosterOf=null,rosterKey='';
function roster(){const a=TT.S.athletes||[],key=a.map(x=>x.id+x.first+x.last+x.g).join('|');if(rosterOf&&key==rosterKey)return rosterOf;
  const m=new Map();a.forEach(x=>{const n=x.g+'|'+norm(x.first+' '+x.last);m.set(n,m.has(n)?null:x)});rosterKey=key;return rosterOf=m}
const who=(name,g)=>roster().get((g=='f'||g=='F'?'F':'M')+'|'+norm(name))||null;
const link=(name,g)=>{const a=who(name,g);return a?`<a class="rk-nm" href="#athlete/${encodeURIComponent(a.id)}">${esc(name)}</a>`:`<span class="rk-nm">${esc(name)}</span>`};
const relayNames=n=>String(n||'').split(/\s*(?:<br\s*\/?>|[,;\/\n])\s*/i).filter(Boolean);
const names=(n,k,g,ours=true)=>isRel(k)?`<span class="rk-nm">${relayNames(n).map(esc).join(', ')||'Relay team'}</span>`:ours?link(n,g):`<span class="rk-nm">${esc(n)}</span>`;
const grade=n=>n>=6&&n<=12?n:0;
const lists=(lv,g)=>(((TT.S.rankings||{})[lv]||{})[g]||[]).map(e=>({n:e.e,k:evKey(e.e),rows:e.rows||[]})).filter(e=>e.rows.length&&e.k!='4x800') /* 4A runs the sprint medley, not the 4x800 */
  .sort((a,b)=>(ORDER.indexOf(a.k)+99)%99-(ORDER.indexOf(b.k)+99)%99);
const cougars=(lv,g)=>lists(lv,g).reduce((n,e)=>n+e.rows.filter(TT.isUs).length,0);
const listYear=()=>+(TT.S.athnet||{}).season||0,thisYear=()=>+SEASON.start.slice(0,4);
/* a senior on last season's list has graduated */
const gone=r=>r[2]==12&&listYear()&&listYear()<thisYear();
const anetURL='https://www.athletic.net/team/2079/track-and-field-outdoor';

/* ---------- shared bits ---------- */
const chip=(attr,v,label,on,cls='')=>`<button class="chip ${cls}" data-${attr}="${v}" aria-pressed="${!!on}">${label}</button>`;
const lvChips=(lv,g)=>`<div class="chips" role="group" aria-label="Which list">${LVS.map(([k,n])=>chip('rk',k,`${n} <span class="rk-ct">${cougars(k,g)}</span>`,lv==k)).join('')}</div>`;
const gChips=g=>`<div class="chips" role="group" aria-label="Boys or girls">${chip('rkg','m','Boys',g=='m')}${chip('rkg','f','Girls',g=='f')}</div>`;
const tabs=on=>`<div class="chips rk-tabs" role="group" aria-label="Rankings view">${[['events','By event'],['cougars','Cougars only'],['team','Teams']].map(([k,n])=>on=='chasing'?`<a class="chip" href="#rankings" data-rk-go="${k}">${n}</a>`:chip('rkv',k,n,on==k)).join('')}<a class="chip" href="#chasing" ${on=='chasing'?'aria-current="page"':''}>Chasing</a></div>`;
const tiles=(evs,cur,attr,count)=>`<div class="rk-tiles" role="group" aria-label="Pick an event">${evs.map(e=>{const c=count?count(e):0;
  return `<button class="rk-tile" data-${attr}="${esc(e.k)}" aria-pressed="${e.k==cur}" aria-label="${esc(e.full)}${count?`, ${c} Cougar${c==1?'':'s'}`:''}" title="${esc(e.full)}"><b>${esc(code(e.k))}</b>${count?`<i class="${c?'':'rk-0'}">${c||'·'}</i>`:''}</button>`}).join('')}</div>`;

/* distance from one row to the places that matter */
function gaps(rows,i,k){const me=parse(rows[i][5],k);if(!me)return '';
  const at=j=>{const p=rows[j]&&parse(rows[j][5],k);return p?p.cmp:null},out=[];
  const g=(j,t)=>`<span><b>${gapTxt(at(j)-me.cmp,k)}</b> to ${t}</span>`;
  let n=i-1;while(n>=0&&(at(n)==null||!beats(at(n),me.cmp,k)))n--;
  if(n<0){const j=rows.findIndex((r,j)=>j>i&&at(j)!=null);const d=j<0?0:Math.abs(at(j)-me.cmp);
    out.push(`<span class="rk-hi">${d>1e-6?`Leads by <b>${gapTxt(d,k)}</b>`:'Tied for the lead'}</span>`)}
  else{out.push(g(n,nth(rows[n][0])));
    if(i>=SCORE&&n!=SCORE-1&&at(SCORE-1)!=null&&beats(at(SCORE-1),me.cmp,k))out.push(g(SCORE-1,'8th'));
    if(rows[n][0]!=1&&at(0)!=null)out.push(g(0,'1st'))}
  if(rows[i][0]<=SCORE)out.push('<span class="rk-hi">Scoring spot</span>');
  return `<div class="rk-gaps">${out.join('')}</div>`}
const when=r=>[r[7]&&esc(r[7]),/^\d{4}-\d\d-\d\d$/.test(r[6]||'')&&TT.fmt(r[6])].filter(Boolean).join(', ');
const sub=r=>[grade(r[2])?'Grade '+r[2]:'',esc(r[3])].filter(Boolean).join(' · ');
const row=(e,i,g)=>{const r=e.rows[i],t=TT.isUs(r);return `<li class="rk-row${t?' rk-t':''}"><span class="rk-n">${esc(r[0])}</span><div class="rk-w">${names(r[1],e.k,g,t)}<small>${sub(r)}<span class="rk-mt">${when(r)}</span></small></div><b class="rk-m">${esc(r[5])}</b>${t?gaps(e.rows,i,e.k):''}</li>`};
const podium=(e,g)=>`<ol class="rk-pod">${e.rows.slice(0,3).map((r,i)=>{const t=TT.isUs(r);return `<li class="rk-p${i+1}${t?' rk-t':''}"><span class="rk-medal">${esc(r[0])}</span><b class="rk-m">${esc(r[5])}</b>${names(r[1],e.k,g,t)}<small>${sub(r)}</small>${t?gaps(e.rows,i,e.k):''}</li>`}).join('')}</ol>`;

/* ---------- team rankings ---------- */
function teams(lv,g){const evs=lists(lv,g),tt=TT.teamTable(evs),me=tt.findIndex(t=>t.us),top=(tt[0]||{}).pts||1;
  const up=me>0?tt[me-1]:null;
  return `${me<0?'':`<p class="rk-lead">${tt[me].pts?`Cougars are <b>${nth(me+1)}</b> with <b>${tt[me].pts}</b> points${up?`, ${up.pts-tt[me].pts||'tied, 0'} behind ${esc(up.n)}`:''}.`:'Cougars have no top 8 marks in this list yet.'}</p>`}
    <ol class="rk-list">${tt.map((t,i)=>`<li class="rk-row rk-team${t.us?' rk-t':''}"><span class="rk-n">${i+1}</span><div class="rk-w"><span class="rk-nm">${esc(t.n)}</span><small>${t.firsts} event win${t.firsts==1?'':'s'} · ${t.top25} in the top 25</small><i class="rk-bar"><i style="width:${t.pts/top*100}%"></i></i></div><b class="rk-m">${t.pts}<small> pts</small></b></li>`).join('')}</ol>
    <p class="note">Score if everyone matched their best mark: top 8 in each event score ${PTS.join('-')}. Figured here from the top 25 lists. It is not an official score.</p>`}

/* ---------- coach: data health ---------- */
const daysOld=t=>t?Math.floor((Date.now()-new Date(t))/864e5):null;
function health(){const S=TT.S,a=S.athnet||{},R=S.rankings||{},season=TT.TODAY>=SEASON.start&&TT.TODAY<=SEASON.stateEnd;
  const h={season,age:daysOld(a.pulledAt),marksAge:daysOld((TT.marksInfo||{}).pulledAt),lists:0,rows:0,cougars:0,missing:[],names:[],noId:[],noMarks:[],bad:0};
  const seen=new Set();
  LVS.forEach(([lv,ln])=>['m','f'].forEach(g=>{const L=lists(lv,g),have=new Set(L.map(e=>e.k));
    const gap=EVENTS[g=='m'?'M':'F'].filter(e=>!have.has(e[0])).map(e=>e[1]);if(gap.length)h.missing.push(`${ln} ${GN[g].toLowerCase()}: ${gap.length==EVENTS.M.length?'every event':gap.join(', ')}`);
    L.forEach(e=>{h.lists++;h.rows+=e.rows.length;e.rows.forEach(r=>{if(!parse(r[5],e.k))h.bad++;if(!TT.isUs(r))return;h.cougars++;
      if(isRel(e.k)||gone(r)||who(r[1],g)||seen.has(g+r[1]))return;seen.add(g+r[1]);
      const last=norm(r[1]).split(' ').pop(),f=norm(r[1])[0],c=S.athletes.filter(x=>(x.g=='F')==(g=='f')&&norm(x.last).split(' ').pop()==last);
      const b=c.length==1?c[0]:c.find(x=>norm(x.first)[0]==f);h.names.push([r[1],b?b.first+' '+b.last:''])})})}));
  S.athletes.forEach(x=>{const n=x.first+' '+x.last;if(!x.anetId)h.noId.push(n);else if(TT.marksInfo&&!Object.keys(TT.marksOf(x)).length)h.noMarks.push(n)});
  return h}
function healthCard(){if(!TT.COACH)return '';
  const a=TT.S.athnet||{},h=health(),req=a.request&&a.request.status=='pending'?a.request:null,ago=n=>n==null?'never':n<1?'today':n==1?'yesterday':n+' days ago';
  const late=h.season&&(h.age==null||h.age>STALE);
  const more=(n,label,ok,list)=>n?`<details class="rk-chk rk-warn"><summary><b>${n}</b> ${label}</summary><p>${list}</p></details>`:`<div class="rk-chk"><b>✓</b> ${ok}</div>`;
  return `<section class="card co rk-health" aria-labelledby="rkHh"><h3 id="rkHh">Coaches: athletic.net data</h3>
    ${late?`<p class="rk-alert" role="status"><b>${h.age==null?'Rankings have not been pulled yet.':`Rankings are ${h.age} days old.`}</b> During the season, refresh at least every two weeks.</p>`:''}
    <div class="rk-kpis"><span><b>${ago(h.age)}</b>rankings pulled</span><span><b>${ago(h.marksAge)}</b>athlete marks pulled</span><span><b>${h.lists}</b>event lists</span><span><b>${h.rows.toLocaleString()}</b>ranked marks</span><span><b>${h.cougars}</b>Cougar marks</span></div>
    <p class="meta">${a.pulledAt?'Last pull '+esc(new Date(a.pulledAt).toLocaleString())+'. ':''}${a.season?esc(a.season)+' outdoor season.':''}${req?` <b>Refresh requested</b> by ${esc(req.by||'a coach')}, ${esc(new Date(req.at).toLocaleString())}. It runs in the next Chrome that is open and signed in to athletic.net.`:''}</p>
    <div class="rk-chks">
    ${TT.S.rankings?more(h.names.length,`ranked Cougar${h.names.length==1?' is':'s are'} not matched to the roster`,'Every ranked Cougar matches the roster',h.names.map(([n,b])=>esc(n)+(b?` <em>(roster has ${esc(b)})</em>`:'')).join('<br>')+'<br><span class="meta">Fix the spelling on the Roster page so it matches athletic.net.</span>'):''}
    ${more(h.noId.length,`roster athlete${h.noId.length==1?' has':'s have'} no athletic.net match`,'Every roster athlete is linked to athletic.net',h.noId.map(esc).join(', '))}
    ${TT.marksInfo?more(h.noMarks.length,`linked athlete${h.noMarks.length==1?' has':'s have'} no marks yet`,'Every linked athlete has marks',h.noMarks.map(esc).join(', ')+'<br><span class="meta">Normal for new athletes.</span>'):''}
    ${TT.S.rankings?more(h.missing.length,`list${h.missing.length==1?' is':'s are'} missing events`,'No events are missing',h.missing.map(esc).join('<br>')):''}
    ${h.bad?more(h.bad,`mark${h.bad==1?'':'s'} could not be read`,'','These stay on the list, but gaps are not figured for them.'):''}</div>
    <form class="form" id="rkReq"><div><label for="rkBy">Your name</label><input id="rkBy" required autocomplete="name" placeholder="Coach name"></div><div><button class="btn" ${TT.API?'':'disabled'}>${req?'Request again':'Request a refresh'}</button></div></form>
    <p class="meta" id="rkMsg" role="status">${TT.API?'Updates rankings, school records and grade lists from athletic.net.':'Works once the site is connected to its Google Sheet.'}</p>
    <details class="rk-more"><summary>Coach-only pages on athletic.net</summary><ul class="meta">
      <li><a href="${anetURL}" target="_blank" rel="noopener">Team page</a>: Event Progress, Summary Points and Meet Points are under Reports</li></ul></details></section>`}

/* ---------- #rankings ---------- */
const wrap=h=>`<section class="band rk"><div class="wrap">${h}</div></section>`;
const empty=t=>wrap(`${TT.head(t)}<div class="card"><p style="margin:0">${(TT.S.athnet||{}).pulledAt?'<b>Loading the latest rankings…</b>':`<b>No rankings loaded yet.</b> ${TT.COACH?'Request a refresh below to bring in the 4A, Idaho and district top 25.':'They show up here after a coach refreshes them.'}`}</p></div>${healthCard()}`);
TT.addView('rankings',()=>{
  if(!TT.S.rankings)return empty('Rankings');
  const lv=ui.rk||'4A',g=ui.rkg||'m',mode=ui.rkv||'events',evs=lists(lv,g).map(e=>({...e,full:evFull(g,e.k,e.n)}));
  let cur=evs.find(e=>e.k==evKey(ui.rke))||evs[0],body;
  const label=`${LVL.find(l=>l[0]==lv)[1]} · ${GN[g]}`;
  if(!evs.length)body='<div class="empty">No marks in this list yet. Try another list.</div>';
  else if(mode=='team')body=`<h3 class="rk-h">Team rankings<small>${label}</small></h3>${teams(lv,g)}`;
  else if(mode=='cougars'){const L=evs.filter(e=>e.rows.some(TT.isUs));
    body=`<h3 class="rk-h">Cougars in the top 25<small>${label}</small></h3>`+(L.length?`<div class="rk-cols">${L.map(e=>`<section class="rk-ev"><h4>${icon(e.k)} ${esc(e.full)}</h4><ol class="rk-list">${e.rows.map((r,i)=>TT.isUs(r)?row(e,i,g):'').join('')}</ol></section>`).join('')}</div>`:`<div class="empty">No Cougars in this top 25 yet. See who is close on <a href="#chasing">Chasing</a>.</div>`)}
  else body=`<div class="rk-split"><div class="rk-side">${tiles(evs,cur.k,'rk-ev',e=>e.rows.filter(TT.isUs).length)}<p class="rk-key"><i>2</i> Cougars in that top 25</p></div>
    <div class="rk-main" data-rk-key="${lv}${g}${esc(cur.k)}"><h3 class="rk-h">${icon(cur.k,24)} ${esc(cur.full)}<small>${label}</small></h3>${podium(cur,g)}<ol class="rk-list" start="4">${cur.rows.map((r,i)=>i>2?row(cur,i,g):'').join('')}</ol></div></div>`;
  return wrap(`<div class="rk-top">${TT.head('Rankings')}<div class="rk-find"><label for="rkQ">Find an athlete or school</label><input id="rkQ" type="search" autocomplete="off" placeholder="Name or school" value="${esc(ui.rkq||'')}"></div></div>
    <div class="rk-bar1">${lvChips(lv,g)}${gChips(g)}${tabs(mode)}</div>
    <div id="rkRes" aria-live="polite" hidden></div><div id="rkBody">${body}</div>
    <p class="note">Top 25 in each event from <a href="${anetURL}" target="_blank" rel="noopener">athletic.net</a>${TT.pulledTxt()}, ${esc((TT.S.athnet||{}).season||'')} outdoor season. Numbers on the 4A, Idaho and District buttons count Cougars. “h” is hand-timed and counts 0.24 s slower when gaps are figured; “w” is wind-aided. Mountain River and District VI are the same list.</p>${healthCard()}`)},{anet:true});

function search(){const box=TT.$('#rkRes'),q=norm(ui.rkq),b=TT.$('#rkBody');if(!box)return;const on=q.length>1;box.hidden=!on;b.hidden=on;if(!on){box.innerHTML='';return}
  const lv=ui.rk||'4A',hit=[];
  ['m','f'].forEach(g=>lists(lv,g).forEach(e=>e.rows.forEach((r,i)=>{if(norm(r[1].replace(/,/g,' ')).includes(q)||norm(r[3]).includes(q))hit.push([r[0],g,e,i])})));
  hit.sort((a,b)=>a[0]-b[0]);const n=hit.length,ln=LVS.find(l=>l[0]==lv)[1];
  box.innerHTML=`<h3 class="rk-h">${n} result${n==1?'':'s'}<small>${ln} top 25, boys and girls</small></h3>`+(n?`<ol class="rk-list">${hit.slice(0,60).map(([,g,e,i])=>row(e,i,g).replace('<small>',`<small class="rk-evn">${GN[g]} ${esc(evFull(g,e.k,e.n))}</small><small>`)).join('')}</ol>${n>60?'<p class="meta">Showing the best 60. Type more to narrow it down.</p>':''}`:`<div class="empty">Nobody by that name in the ${ln} top 25. Check the spelling or try another list.</div>`)}

/* ---------- #chasing ---------- */
function chase(lv,g){const top8=[],top25=[],ready=[];let grads=0;const ros=(TT.S.athletes||[]).filter(a=>(a.g=='F')==(g=='f'));
  lists(lv,g).forEach(e=>{const k=e.k,P=e.rows.map(r=>parse(r[5],k)),t8=P[SCORE-1],t25=e.rows.length>=25?P[24]:null,inList=new Set(e.rows.filter(TT.isUs).map(r=>norm(r[1])));
    e.rows.forEach((r,i)=>{if(!TT.isUs(r)||i<SCORE||!P[i]||!t8||!beats(t8.cmp,P[i].cmp,k))return;if(gone(r)){grads++;return}
      top8.push({k,g,name:r[1],mark:r[5],rank:r[0],gr:grade(r[2]),need:e.rows[SCORE-1][5],d:t8.cmp-P[i].cmp,p:pct(P[i].cmp,t8.cmp)})});
    if(!isRel(k)&&t25)ros.forEach(a=>{if(inList.has(norm(a.first+' '+a.last)))return;const b=TT.pr(a,k),m=b&&parse(b.mark,k);if(!m)return;
      const o={k,g,name:a.first+' '+a.last,id:a.id,mark:b.mark,gr:b.grade,pr:1,need:e.rows[24][5],d:t25.cmp-m.cmp,p:pct(m.cmp,t25.cmp)};
      if(beats(t25.cmp,m.cmp,k))top25.push(o);else{o.at=P.findIndex(x=>x&&!beats(x.cmp,m.cmp,k))+1||25;ready.push(o)}})});
  const by=(a,b)=>a.p-b.p;top8.sort(by);top25.sort(by);ready.sort((a,b)=>a.at-b.at);return {top8,top25,ready,grads}}
const chRow=(o,goal)=>`<li class="rk-ch"><div class="rk-w"><span class="rk-evn">${icon(o.k,16)} ${esc(evFull(o.g,o.k))}</span>${names(o.name,o.k,o.g)}<small>${o.pr?`Best mark${o.gr?`, grade ${o.gr}`:''}`:`${nth(o.rank)} now${o.gr?` · Grade ${o.gr}`:''}`}</small></div>
  <div class="rk-need"><b>${gapTxt(o.d,o.k)}</b><small>${o.p<.1?'under 0.1':o.p.toFixed(1)}% to go</small></div>
  <div class="rk-path"><span>${esc(o.mark)}</span><i class="rk-bar"><i style="width:${Math.max(4,100-o.p*6)}%"></i></i><span><small>${goal}</small> ${esc(o.need)}</span></div></li>`;
TT.addView('chasing',()=>{
  if(!TT.S.rankings)return empty('Chasing');
  const lv=ui.rk||'4A',g=ui.rkg||'m',c=chase(lv,g),goal=ui.rkgoal||(c.top8.length||!c.top25.length?'8':'25'),L=goal=='8'?c.top8:c.top25,n=ui.rkall?L.length:12;
  const list=L.length?`<ol class="rk-chs">${L.slice(0,n).map(o=>chRow(o,goal=='8'?'8th':'25th')).join('')}</ol>${L.length>n?`<button class="btn ghost rk-all" data-rk-all>Show all ${L.length}</button>`:''}`
    :`<div class="empty">${goal=='8'?'No Cougars sit between 9th and 25th here. Try the top 25 or another list.':TT.marksInfo?'No Cougars are waiting outside this list. Try another list.':'Loading athlete marks…'}</div>`;
  return wrap(`${TT.head('Chasing',`<span class="meta">Closest first</span>`)}
    <div class="rk-bar1">${lvChips(lv,g)}${gChips(g)}${tabs('chasing')}</div>
    <div class="rk-goal" role="group" aria-label="Goal">${[['8','Top 8','score points',c.top8],['25','Top 25','make the list',c.top25]].map(([k,t,s,l])=>`<button data-rk-goal="${k}" aria-pressed="${goal==k}"><b>${t}</b><span>${l.length} Cougar mark${l.length==1?'':'s'} chasing, to ${s}</span></button>`).join('')}</div>
    ${list}
    ${goal=='25'&&c.ready.length?`<h3 class="rk-h">Already good enough<small>Best mark beats 25th, but it is not on this season's list. Do it again and you are in.</small></h3><ol class="rk-list rk-two">${c.ready.map(o=>`<li class="rk-row rk-t"><span class="rk-n" title="Would rank">${o.at}</span><div class="rk-w">${link(o.name,g)}<small>${esc(evFull(g,o.k))}${o.gr?` · set in grade ${o.gr}`:''} · would be ${nth(o.at)}</small></div><b class="rk-m">${esc(o.mark)}</b></li>`).join('')}</ol>`:''}
    <p class="note">Compared with the ${esc(listYear()||'latest')} top 25 from athletic.net${TT.pulledTxt()}.${c.grads?` ${c.grads} mark${c.grads==1?'':'s'} from graduated seniors left out.`:''} Percent makes events fair to compare: 1% is about 0.11 s in a 100 and 5" in a 40' throw. Hand times count 0.24 s slower.</p>`)},{anet:true});

/* ---------- #records ---------- */
const sorted=l=>[...l].sort((a,b)=>ORDER.indexOf(a[0])-ORDER.indexOf(b[0]));
const recOf=(g,k)=>((TT.S.records||{})[g]||{})[k]||[];
const tagline=n=>isFinite(n)&&+n?esc(n):'';
function wall(g){const evs=recOf(g,'4x800').length?[...EVENTS[g],['4x800','4x800 relay','Relays']]:EVENTS[g],yr=Math.max(listYear(),thisYear());
  const card=e=>{const r=recOf(g,e[0]);if(!r.length)return `<article class="rk-rec rk-none"><h4>${icon(e[0],18)} ${esc(e[1])}</h4><p class="meta">No record listed yet.</p></article>`;
    const a=r[0],rel=isRel(e[0]),nm=n=>rel?`<ul class="rk-relay">${relayNames(n).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:`<div class="rk-who">${names(n,e[0],g,+a.year>=thisYear()-4)}</div>`;
    return `<article class="rk-rec"><h4>${icon(e[0],18)} ${esc(e[1])}${+a.year>=yr-1&&+a.year?`<span class="tag">New in ${esc(a.year)}</span>`:''}</h4><div class="rk-big">${esc(a.mark)}</div>${nm(a.name)}<div class="meta">${[tagline(a.year),esc(a.meet||'')].filter(Boolean).join(' · ')}</div>${a.flag?`<div class="flag">Check: ${esc(a.flag)}</div>`:''}
      ${r.length>1?`<ol start="2">${r.slice(1,3).map(x=>`<li><b>${esc(x.mark)}</b> <span>${rel?relayNames(x.name).map(esc).join(', '):esc(x.name)}${x.year?`, ${esc(x.year)}`:''}</span></li>`).join('')}</ol>`:''}</article>`};
  return SEC.map(([s,t])=>`<h3 class="rk-h">${t}</h3><div class="rk-wall">${sorted(evs).filter(e=>e[2]==s).map(card).join('')}</div>`).join('')}
function watch(g){const out=[];EVENTS[g].forEach(e=>{const k=e[0],r=recOf(g,k)[0],t=r&&!isRel(k)&&parse(r.mark,k);if(!t)return;
    (TT.S.athletes||[]).forEach(a=>{if(a.g!=g||norm(a.first+' '+a.last)==norm(r.name))return;const b=TT.pr(a,k),m=b&&parse(b.mark,k);if(!m)return;
      const there=!beats(t.cmp,m.cmp,k),p=there?0:pct(m.cmp,t.cmp);if(p<=WATCH)out.push({k,g,name:a.first+' '+a.last,mark:b.mark,gr:b.grade,pr:1,need:r.mark,d:t.cmp-m.cmp,p,there})})});
  return out.sort((a,b)=>a.p-b.p)}
TT.addView('records',()=>{
  const g=ui.rec||'M',mode=['grade','watch'].includes(ui.rmode)?ui.rmode:'school',ev=EVENTS[g],src=`${anetURL}/${listYear()||thisYear()}/team-records/${g=='M'?'m':'f'}`,A=`<a href="${src}" target="_blank" rel="noopener">athletic.net</a>${TT.pulledTxt()}`;
  const have=Object.values((TT.S.records||{})[g]||{}).some(l=>l&&l.length);let body;
  if(mode=='grade'){const ind=sorted(ev).filter(e=>SLUG[e[0]]).map(e=>({k:e[0],full:e[1]})),k=(ind.find(e=>e.k==ui.rev)||ind[0]).k,gr=ui.rgr||12,full=evFull(g,k),rows=(((TT.S.gr||{})[g=='M'?'m':'f']||{})[SLUG[k]]||{})[gr]||[];
    body=`<div class="rk-split"><div class="rk-side">${tiles(ind,k,'rk-rev')}</div><div class="rk-main" data-rk-key="g${g}${k}${gr}"><div class="chips rk-grs" role="group" aria-label="Grade">${[9,10,11,12].map(n=>chip('rgr',n,GRN[n],gr==n)).join('')}</div>
      <h3 class="rk-h">${icon(k,24)} ${esc(full)}<small>Best ever as ${GRN[gr].toLowerCase()}, ${g=='M'?'boys':'girls'}</small></h3>
      ${rows.length?`<ol class="rk-list rk-two">${rows.map((r,i)=>{const w=who(r[1],g),a=w&&Math.abs(thisYear()-(w.grade-gr)-r[2])<2?w:null; /* same name, wrong years = someone else */return `<li class="rk-row${a?' rk-t':''}${i<3?' rk-r'+(i+1):''}"><span class="rk-n">${i+1}</span><div class="rk-w">${names(r[1],k,g,a)}<small>${esc(r[2])}${a?' · on the team now':''}</small></div><b class="rk-m">${esc(r[0])}</b></li>`}).join('')}</ol>`:`<div class="empty">No marks listed for ${GRN[gr].toLowerCase()} in this event.</div>`}
      <p class="note">Each athlete's best mark while in that grade, from ${A}. Marks listed there without a grade can't appear here, so some school records only show on the School records page. “h” is hand-timed.</p></div></div>`}
  else if(mode=='watch'){const L=watch(g);
    body=`<p class="rk-lead">Cougars on the team now whose best mark is within ${WATCH}% of a school record.</p>${L.length?`<ol class="rk-chs">${L.map(o=>o.there?chRow(o,'Record').replace(/<div class="rk-need">[\s\S]*?<\/div>/,'<div class="rk-need"><b>There!</b><small>Matches or beats it</small></div>'):chRow(o,'Record')).join('')}</ol>`:`<div class="empty">${!have||!TT.marksInfo?'Record watch fills in once records and athlete marks load.':`Nobody is within ${WATCH}% right now. Records are made to be broken.`}</div>`}
      <p class="note">Athletes who already hold the record are not listed. Percent makes events fair to compare.</p>`}
  else body=`${have?'':`<div class="card"><b>No records loaded yet.</b> ${TT.COACH?'Request a refresh on <a href="#rankings">Rankings</a>, or add one below.':'They show up here after a coach refreshes them.'}</div>`}${have?wall(g):''}
    <p class="note">Outdoor records for every event we run, top three as listed on ${A}. “h” is hand-timed; “w” is wind-aided.</p>`;
  return wrap(`${TT.head('Records',`<div class="chips" role="group" aria-label="Boys or girls">${chip('rec','M','Boys',g=='M')}${chip('rec','F','Girls',g=='F')}</div>`)}
    <div class="rk-bar1"><div class="chips rk-tabs" role="group" aria-label="Records view">${chip('rmode','school','School records',mode=='school')}${chip('rmode','grade','Top 20 by grade',mode=='grade')}${chip('rmode','watch','Record watch',mode=='watch')}</div></div>${body}
    ${TT.COACH?`<details class="add"><summary>Coaches: enter a new school record</summary><div class="card"><form class="form" id="recForm">
      <div><label for="nrE">Event (${g=='M'?'boys':'girls'})</label><select id="nrE">${ev.map(e=>`<option value="${e[0]}">${e[1]}</option>`).join('')}</select></div>
      <div><label for="nrM">Mark</label><input id="nrM" required autocomplete="off" placeholder="e.g. 11.02 or 45' 3&quot;"></div>
      <div><label for="nrN">Athlete or relay</label><input id="nrN" required autocomplete="off" placeholder="Relay: names with commas"></div>
      <div><label for="nrY">Year</label><input id="nrY" type="number" min="1980" max="2100" value="${TT.TODAY.slice(0,4)}"></div>
      <div class="full"><label for="nrMt">Meet</label><input id="nrMt" autocomplete="off"></div>
      <div><button class="btn">Set as new record 🎉</button></div></form>
      <p class="meta" id="rkRecMsg" role="status" style="margin:8px 0 0">Puts the mark at number 1 and moves the others down. It does not change athletic.net.</p></div></details>`:''}`)},{anet:true});

/* ---------- events (delegated once; pages re-render) ---------- */
const view=TT.$('#view'),MINE=new Set(['rankings','chasing','records']);let refocus='',lastKey='';
view.addEventListener('click',e=>{ /* capture: remember what was pressed so keyboard focus survives the re-render */
  if(!MINE.has(TT.route))return;const b=e.target.closest('button[data-rk],button[data-rkg],button[data-rkv],button[data-rec],button[data-rmode],button[data-rgr],button[data-rk-ev],button[data-rk-rev],button[data-rk-goal]');
  if(b){const a=[...b.attributes].find(a=>a.name.startsWith('data-'));refocus=`button[${a.name}="${CSS.escape(a.value)}"]`;ui.rkall=false}},true);
view.addEventListener('click',e=>{const go=e.target.closest('[data-rk-go]');if(go){ui.rkv=go.dataset.rkGo;return}
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.rkEv){ui.rke=d.rkEv;TT.render()}else if(d.rkRev){ui.rev=d.rkRev;TT.render()}else if(d.rkGoal){ui.rkgoal=d.rkGoal;TT.render()}else if(d.rkAll!==undefined){ui.rkall=true;TT.render()}});
view.addEventListener('input',e=>{if(e.target.id=='rkQ'){ui.rkq=e.target.value;search()}
  if(e.target.id=='nrM'||e.target.id=='nrE'){const m=TT.$('#nrM'),k=TT.$('#nrE').value,msg=TT.$('#rkRecMsg'),p=parse(m.value,k),r=recOf(ui.rec||'M',k)[0],t=r&&parse(r.mark,k);
    if(m.value.trim())msg.textContent=!p?`Check the mark. ${FIELD.has(k)?"Use feet and inches, like 45' 3.5\"":'Use a time, like 11.02 or 1:58.40'}.`:t&&!beats(p.cmp,t.cmp,k)?`This does not beat the listed record of ${r.mark}. It would still go in at number 1.`:'Goes in at number 1 and moves the others down. It does not change athletic.net.'}});
TT.after(route=>{if(!MINE.has(route)){lastKey='';return}
  if(refocus){const el=TT.$('#view '+refocus);refocus='';if(el&&(document.activeElement==document.body||!document.activeElement))el.focus({preventScroll:true})}
  if(route=='rankings'&&ui.rkq)search();
  const m=TT.$('#view [data-rk-key]'),k=m?m.dataset.rkKey:'';if(m&&k!=lastKey)m.classList.add('rk-in');lastKey=k});
TT.rk={parse,evKey,gapTxt,chase,watch,health}; /* handy for other modules and tests */
})();
