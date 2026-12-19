/* mod_athletes: roster, athlete profiles, compare, event-group sorting (see README.md). Classes and data attributes start with at- */
(()=>{
const T=window.TT,{esc,FIELD,EVENTS,GROUPS,LEVELS,SLUG,GRN,GICON,ico}=T;
const GRADE={9:'Freshman',10:'Sophomore',11:'Junior',12:'Senior'};
const EV_GROUP={'100':'Sprints','200':'Sprints','400':'400m','800':'Distance','1600':'Distance','3200':'Distance','110H':'Hurdles','100H':'Hurdles','300H':'Hurdles',HJ:'Jumps',LJ:'Jumps',TJ:'Jumps',PV:'Pole Vault',SP:'Throws',DT:'Throws',JT:'Throws'};
const SHORT={SP:'Shot',DT:'Discus',JT:'Javelin',HJ:'High jump',LJ:'Long jump',TJ:'Triple jump',PV:'Pole vault','110H':'110 H','100H':'100 H','300H':'300 H'};
const short=k=>SHORT[k]||k+' m';
const ord=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
const team=g=>g=='F'?'Girls':'Boys';
const full=a=>`${a.first||''} ${a.last||''}`.trim()||'No name';
const find=id=>T.S.athletes.find(a=>String(a.id)==id);
const href=a=>'#athlete/'+encodeURIComponent(a.id);
const evsOf=g=>(EVENTS[g]||EVENTS.M).map(e=>e[0]).filter(k=>EV_GROUP[k]);
const better=(k,a,b)=>FIELD.has(k)?a>b:a<b;
const round=n=>Math.round(n*100)/100;

/* "11.02h" "1:58.56" 45' 3.5" "45-03.5" -> seconds or inches; anything unclear -> null */
function parseMark(s,k){
  s=String(s??'').replace(/[\u2032\u2019]/g,"'").replace(/[\u2033\u201d]/g,'"').trim();let m;
  if(FIELD.has(k)){m=s.match(/^(\d+)\s*(?:'|-|ft\.?)\s*(\d+(?:\.\d+)?)?/i);return m?+m[1]*12+(+m[2]||0)||null:null}
  m=s.match(/^(?:(\d+):)?(\d+(?:\.\d+)?)(?![\d:'])/);return m?(+m[1]||0)*60+ +m[2]||null:null;
}
/* size of a difference, in words */
function diff(d,k){
  d=round(Math.abs(d));
  if(FIELD.has(k)){const f=Math.floor(d/12),i=round(d-f*12);return (f?f+"' ":'')+(i||!f?i+'"':'').trim()}
  if(d>=60){const m=Math.floor(d/60);return m+':'+(d-m*60).toFixed(2).padStart(5,'0')}
  return d.toFixed(2)+' s';
}

/* every current athlete's best per event, so ranks and strengths are worked out once per page */
function board(){
  const B={M:{},F:{}};
  T.S.athletes.forEach(a=>{const L=B[a.g];if(L)Object.keys(T.marksOf(a)).forEach(k=>{const p=T.pr(a,k);if(p&&isFinite(p.val))(L[k]=L[k]||[]).push(p.val)})});
  return B;
}
const recOf=(a,k)=>{const r=(((T.S.records||{})[a.g]||{})[k]||[])[0],v=r&&parseMark(r.mark,k);return v?{...r,val:v}:null};
/* how strong: half "how many teammates do they beat", half "how close to the school record" (scaled by event type) */
function events(a,B){
  return evsOf(a.g).map(k=>{
    const p=T.pr(a,k);if(!p)return null;
    const l=(B[a.g]||{})[k]||[p.val],rank=1+l.filter(v=>better(k,v,p.val)).length,n=l.length,rec=recOf(a,k);
    const ratio=rec?(FIELD.has(k)?p.val/rec.val:rec.val/p.val):null,floor=['SP','DT','JT'].includes(k)?.35:FIELD.has(k)?.6:.7;
    const pct=(n-rank+1)/(n+1),near=ratio==null?null:Math.max(0,Math.min(1.1,(ratio-floor)/(1-floor)));
    return {k,p,rank,n,rec,ratio,score:near==null?pct:(pct+near)/2};
  }).filter(Boolean).sort((x,y)=>y.score-x.score);
}

/* ---------- roster ---------- */
const F={q:'',g:'all',lv:'all',gp:'all',sort:'last'};
let drawnWith=null,backY=0,lastRoute='';
const SORTS={last:'Last name',first:'First name',grade:'Grade, seniors first',group:'Event group',best:'Strongest marks'};
const empty=(h,p,b='')=>`<div class="empty at-empty"><b>${h}</b><p>${p}</p>${b}</div>`;
const page=(h)=>`<section class="band at-page"><div class="wrap">${h}</div></section>`;
const loading=()=>T.API&&!T.S.athletes.length;
const initials=a=>esc(((a.first||'')[0]||'')+((a.last||'')[0]||'')).toUpperCase();
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const color=g=>GROUPS[g]||'#8b9098';

T.addView('roster',()=>{
  drawnWith=T.MARKS;
  const A=T.S.athletes,B=board(),coach=T.COACH;
  const chip=(k,v,t,n)=>`<button class="chip" data-at-f="${k}|${esc(v)}" aria-pressed="${F[k]==v}">${t}${n==null?'':` <small>${n}</small>`}</button>`;
  const cnt=f=>A.filter(f).length,lump=A.length>9&&Object.keys(GROUPS).find(g=>cnt(a=>a.group==g)>=A.length*.9);
  const rows=A.map(a=>{
    const e=events(a,B)[0];
    return `<li class="at-li" data-g="${esc(a.g)}" data-lv="${esc(a.level)}" data-gp="${esc(a.group)}" data-q="${esc(norm(`${a.first} ${a.last} ${a.first}`))}" data-first="${esc(norm(a.first+' '+a.last))}" data-last="${esc(norm(a.last+' '+a.first))}" data-grade="${esc(a.grade)}" data-best="${e?e.score:-1}">
      <a class="at-row" href="${esc(href(a))}" style="--c:${color(a.group)}"><i class="at-av" aria-hidden="true">${initials(a)}</i>
      <span class="at-nm"><b>${esc(full(a))}</b><small>Grade ${esc(a.grade)} · ${esc(LEVELS[a.level]||a.level)} · ${esc(a.group)}</small></span>
      <span class="at-top">${e?`<b>${esc(e.p.mark)}</b><small>${esc(short(e.k))}</small>`:`<small>${T.marksInfo?'No marks yet':''}</small>`}</span></a></li>`}).join('');
  return page(`${T.head('Roster',`<div class="at-acts"><a class="mini at-lnk" href="#compare">Compare athletes</a>${coach?`${lump?'':'<a class="mini at-lnk" href="#athsort">Sort into event groups</a>'}<button class="btn" data-at-add>+ Add athlete</button>`:''}</div>`)}
    ${coach&&lump?`<div class="at-nudge"><span><b>Almost everyone is listed under ${esc(lump)}.</b> Use their real marks to sort the team into event groups in one tap.</span><a class="btn" href="#athsort">Sort the team</a></div>`:''}
    ${!A.length?(loading()?empty('Loading the roster…','This takes a few seconds the first time.'):empty('No athletes yet',coach?'Add your first athlete, or bring in a whole list from Import / Export.':'Your coaches will post the roster here.',coach?'<button class="btn" data-at-add>+ Add athlete</button>':'')):`
    <div class="at-bar"><label class="at-find"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="atQ" type="search" placeholder="Find an athlete" aria-label="Find an athlete by name" autocomplete="off" spellcheck="false" value="${esc(F.q)}"></label></div>
    <div class="at-filters">
      <div class="chips" role="group" aria-label="Team">${chip('g','all','Everyone')}${chip('g','M','Boys')}${chip('g','F','Girls')}</div>
      <label class="at-sel">Level<select id="atLv"><option value="all">All levels</option>${Object.entries(LEVELS).map(([k,n])=>`<option value="${k}" ${F.lv==k?'selected':''}>${n}</option>`).join('')}</select></label>
      <label class="at-sel">Sort by<select id="atSort">${Object.entries(SORTS).map(([k,n])=>`<option value="${k}" ${F.sort==k?'selected':''}>${n}</option>`).join('')}</select></label>
      <div class="chips at-groups" role="group" aria-label="Event group">${chip('gp','all','All groups')}${Object.keys(GROUPS).map(g=>chip('gp',g,esc(g),cnt(a=>a.group==g))).join('')}</div>
    </div>
    <p class="meta at-count" id="atCount" role="status" aria-live="polite"></p>
    <ul class="at-list" id="atList">${rows}</ul>
    <div id="atNone" hidden>${empty('Nobody matches','Try a shorter name, or clear the filters.','<button class="btn" data-at-clear>Clear search and filters</button>')}</div>
    <p class="note">The mark on each card is the athlete's strongest event: how it stacks up against teammates and the school record. Tap a card for all of their events.</p>`}`);
});
function filter(resort){
  const ul=T.$('#atList');if(!ul)return;
  const li=[...ul.children],q=norm(F.q).split(/\s+/).filter(Boolean);let n=0;
  if(resort){const d=x=>x.dataset,gi=Object.keys(GROUPS),by={last:()=>0,first:(a,b)=>d(a).first.localeCompare(d(b).first),grade:(a,b)=>d(b).grade-d(a).grade,group:(a,b)=>gi.indexOf(d(a).gp)-gi.indexOf(d(b).gp),best:(a,b)=>d(b).best-d(a).best}[F.sort];
    ul.append(...li.sort((a,b)=>by(a,b)||d(a).last.localeCompare(d(b).last)))}
  li.forEach(x=>{const d=x.dataset,ok=(F.g=='all'||d.g==F.g)&&(F.lv=='all'||d.lv==F.lv)&&(F.gp=='all'||d.gp==F.gp)&&q.every(w=>d.q.includes(w));x.hidden=!ok;n+=ok});
  T.$('#atCount').textContent=n==li.length?`${n} athletes`:`Showing ${n} of ${li.length} athletes`;
  T.$('#atNone').hidden=n>0;
  document.querySelectorAll('[data-at-f]').forEach(b=>{const[k,v]=b.dataset.atF.split('|');b.setAttribute('aria-pressed',F[k]==v)});
}

/* ---------- athlete page ---------- */
function chart(a,k){
  const G=[9,10,11,12],pts=G.map(g=>{const p=T.pr(a,k,g);return p&&{g,...p}}).filter(Boolean);
  const W=340,H=158,x=g=>40+(g-9)*(W-80)/3,vs=pts.map(p=>p.val),lo=Math.min(...vs),hi=Math.max(...vs),best=T.pr(a,k).val;
  /* t goes 0 (worst) to 1 (best), so the line always climbs when the athlete gets better */
  const y=v=>{const t=hi==lo?.5:FIELD.has(k)?(v-lo)/(hi-lo):(hi-v)/(hi-lo);return 98-t*60};
  const line=pts.slice(1).map((p,i)=>{const o=pts[i];return `<path class="at-ln" ${p.g-o.g>1?'stroke-dasharray="5 6"':''} d="M${x(o.g)} ${y(o.val)}L${x(p.g)} ${y(p.val)}"/>`}).join('');
  const area=pts.length>1?`<path class="at-area" d="M${pts.map(p=>x(p.g)+' '+y(p.val)).join('L')}L${x(pts.at(-1).g)} 126L${x(pts[0].g)} 126Z"/>`:'';
  return `<svg class="at-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(T.evName(a.g,k)+' best by grade: '+pts.map(p=>`grade ${p.g}, ${p.mark}`).join('; '))}">
    <path class="at-axis" d="M14 126H${W-14}"/>${G.map(g=>`<path class="at-tick" d="M${x(g)} 24V126"/><text class="at-gr${g==a.grade?' at-now':''}" x="${x(g)}" y="146">${['Fr','So','Jr','Sr'][g-9]}${g==a.grade?' (now)':''}</text>`).join('')}
    ${area}${line}${pts.map((p,i)=>{/* the label goes under a point whose line comes down to it, so they never cross */const under=[pts[i-1],pts[i+1]].some(q=>q&&y(q.val)<y(p.val)-2);return `<circle class="at-dot${p.val==best?' at-best':''}" cx="${x(p.g)}" cy="${y(p.val)}" r="${p.val==best?6.5:5}"/><text class="at-val${p.val==best?' at-best':''}" x="${x(p.g)}" y="${y(p.val)+(under?20:-13)}">${esc(p.mark)}</text>`}).join('')}</svg>`;
}
const fact=(h,t,c='')=>`<li class="${c}"><span>${h}</span><b>${t}</b></li>`;
function trend(a,k){
  const g=[12,11,10,9].filter(g=>T.pr(a,k,g));if(g.length<2)return '';
  const n=T.pr(a,k,g[0]),o=T.pr(a,k,g[1]),d=round(n.val-o.val),up=better(k,n.val,o.val),w=FIELD.has(k)?['farther','short']:['faster','slower'];
  if(['HJ','PV'].includes(k))w.splice(0,2,'higher','lower');
  return fact(`${GRADE[g[0]]} vs ${GRADE[g[1]].toLowerCase()} year`,!d?'Same mark':up?`▲ ${diff(d,k)} ${w[0]}`:`${diff(d,k)} ${w[1]=='short'?'shorter':w[1]}`,up&&d?'at-up':'');
}
function gradeFacts(a,k,p){
  const G=((T.S.gr||{})[a.g=='F'?'f':'m']||{})[SLUG[k]];if(!G)return '';
  const place=(g,v)=>{const l=(G[g]||[]).map(r=>parseMark(r[0],k)).filter(v=>v!=null);if(!l.length)return null;const r=1+l.filter(x=>better(k,x,v)).length;return {r,n:l.length,gap:l.at(-1)-v}};
  let out='';const had=[12,11,10,9].find(g=>T.pr(a,k,g)),h=place(had,T.pr(a,k,had).val);
  if(h&&h.r<=20)out+=fact(`All-time ${GRADE[had].toLowerCase()} list`,ord(h.r),'at-up');
  else if(h&&had==a.grade)out+=fact(`All-time ${GRADE[had].toLowerCase()} top 20`,diff(h.gap,k)+' away');
  if(had!=a.grade&&GRADE[a.grade]){const c=place(a.grade,p.val);if(c)out+=fact(`All-time ${GRADE[a.grade].toLowerCase()} top 20`,c.r<=20?`This mark would be ${ord(c.r)}`:diff(c.gap,k)+' away',c.r<=20?'at-up':'')}
  return out;
}
function evCard(a,e,i){
  const {k,p,rank,n,rec,ratio}=e,at=rec&&!better(k,rec.val,p.val);
  return `<article class="card at-ev"><header><h3>${ico(T.EVICON(k),'var(--redk)',20)} ${esc(T.evName(a.g,k))}</h3>${i?'':'<span class="tag">Top event</span>'}</header>
    <div class="at-pr"><b>${esc(p.mark)}</b><span class="meta">Personal best, ${esc((GRADE[p.grade]||'grade '+p.grade).toLowerCase())} year</span></div>
    ${chart(a,k)}
    <ul class="at-facts">${trend(a,k)}${fact('On the team now',n>1?`${ord(rank)} of ${n} ${team(a.g).toLowerCase()}`:`Only ${a.g=='F'?'girl':'boy'} with a mark`,rank==1&&n>1?'at-up':'')}${gradeFacts(a,k,p)}
    ${rec?fact('School record '+esc(rec.mark),at?'At the record!':diff(rec.val-p.val,k)+' away',at?'at-up':''):''}</ul>
    ${rec?`<div class="at-meter" role="img" aria-label="${Math.min(100,Math.floor(ratio*100))} percent of the school record"><i style="width:${Math.min(100,ratio*100).toFixed(1)}%"></i></div>`:''}</article>`;
}
const back='<a class="at-back" href="#roster">← Roster</a>';
T.addView('athlete',()=>{
  const a=find(T.param);
  if(!a)return page(back+(loading()?empty('Loading…','Getting the team list.'):empty(T.param?'We could not find that athlete':'Pick an athlete',T.param?'They may have left the roster, or the link may be old.':'Choose a name on the roster to see their marks.','<a class="btn" href="#roster">Open the roster</a>')));
  const ev=events(a,board()),id=esc(a.id),top=ev[0],ax=/^\d+$/.test(String(a.anetId||''))?`https://www.athletic.net/athlete/${a.anetId}/track-and-field/high-school`:'';
  return page(`${back}
    <div class="at-hero" style="--c:${color(a.group)}"><div class="at-id"><i class="at-av" aria-hidden="true">${initials(a)}</i><div><h2>${esc(full(a))}</h2>
      <p><span class="tag">${esc(GRADE[a.grade]||'Grade '+a.grade)}</span> <span class="tag">${esc(LEVELS[a.level]||a.level)} ${team(a.g).toLowerCase()}</span> <span class="tag">${ico(GICON[a.group]||'run','currentColor',15)}${esc(a.group)}</span></p></div></div>
      ${top?`<div class="at-star"><small>${esc(T.evName(a.g,top.k))}</small><b>${esc(top.p.mark)}</b><small>${ord(top.rank)} of ${top.n} on the team</small></div>`:''}
      <div class="at-acts"><button class="btn" data-at-copy="${id}">Copy link</button><a class="mini at-lnk" href="#compare/${esc(encodeURIComponent(a.id))}">Compare</a>${ax?`<a class="mini at-lnk" href="${ax}" target="_blank" rel="noopener">athletic.net ↗<span class="at-sr"> (opens a new tab)</span></a>`:''}${T.COACH?`<button class="mini" data-at-edit="${id}">Edit</button><button class="mini" data-at-del="${id}">Remove</button>`:''}</div></div>
    ${ev.length?`<div class="at-evs">${ev.map((e,i)=>evCard(a,e,i)).join('')}</div><p class="note">Best mark for each grade year. On every chart, higher is better. Marks come from athletic.net${T.marksInfo&&T.marksInfo.pulledAt?', last updated '+T.fmt(T.marksInfo.pulledAt.slice(0,10),{month:'short',day:'numeric',year:'numeric'}):''}.</p>`
    :!T.marksInfo?empty('Loading marks…','If nothing shows up, check your connection and reload.')
    :empty('No marks yet',`${esc(a.first)}'s first result starts the story. Once there are results on athletic.net, personal bests and progress charts show up here.`,'<a class="btn" href="#records">See the school records to chase</a>')}`);
},{anet:true});

/* ---------- compare ---------- */
T.addView('compare',()=>{
  const ids=[...new Set(T.param.split(',').filter(Boolean))].slice(0,3),A=ids.map(find).filter(Boolean),B=board();
  if(loading())return page(back+empty('Loading…','Getting the team list.'));
  const by=T.S.athletes.slice().sort((p,q)=>String(p.last).localeCompare(q.last)||String(p.first).localeCompare(q.first));
  const slots=A.length<2?2:3;
  const pick=i=>{const a=A[i];return `<div class="at-slot${a?'':' at-open'}" style="--c:${a?color(a.group):'var(--line)'}"><label for="atC${i}">${i==2&&!a?'Add a third':'Athlete '+(i+1)}</label>
    <select id="atC${i}" data-at-slot="${i}"><option value="">${a?'Remove':'Choose a name'}</option>${['M','F'].map(g=>`<optgroup label="${team(g)}">${by.filter(x=>x.g==g&&(x===a||!A.includes(x))).map(x=>`<option value="${esc(x.id)}" ${x===a?'selected':''}>${esc(x.last)}, ${esc(x.first)}</option>`).join('')}</optgroup>`).join('')}</select>
    ${a?`<a class="at-who" href="${esc(href(a))}"><b>${esc(full(a))}</b><small>Grade ${esc(a.grade)} · ${esc(a.group)}</small></a>`:''}</div>`};
  const E=A.map(a=>Object.fromEntries(events(a,B).map(e=>[e.k,e]))),all=[...new Set([...EVENTS.M,...EVENTS.F].map(e=>e[0]))].filter(k=>E.some(e=>e[k]));
  const n=k=>E.filter(e=>e[k]).length;all.sort((a,b)=>n(b)-n(a));
  const oneTeam=A.every(a=>a.g==A[0].g);
  const rows=all.map(k=>{const vals=E.map(e=>e[k]&&e[k].p.val).filter(v=>v!=null),best=vals.reduce((m,v)=>better(k,v,m)?v:m,vals[0]),race=oneTeam&&vals.length>1;
    return `<div class="at-cmp" role="row"><h3 role="rowheader">${ico(T.EVICON(k),'var(--redk)',18)} ${esc(short(k))}</h3>${A.map((a,i)=>{const e=E[i][k];if(!e)return '<div role="cell" class="at-cell at-nil"><span aria-hidden="true">–</span><span class="at-sr">No mark</span></div>';
      const w=race&&e.p.val==best;return `<div role="cell" class="at-cell${w?' at-win':''}"><b>${esc(e.p.mark)}</b><small>${w?'★ Best':race?`${diff(e.p.val-best,k)} back`:`${ord(e.rank)} of ${e.n}`}</small></div>`}).join('')}</div>`}).join('');
  return page(`${back}${T.head('Compare athletes',A.length>1?`<button class="mini" data-at-copy="">Copy link</button>`:'')}
    <div class="at-slots" style="--n:${slots}">${Array.from({length:slots},(_,i)=>pick(i)).join('')}</div>
    ${A.length<2?empty(A.length?'Choose one more athlete':'Choose two athletes','Their best marks line up side by side. You can add a third.')
      :rows?`<div class="at-table" role="table" aria-label="Best marks side by side" style="--n:${A.length}"><div class="at-cmp at-hd" role="row"><span role="columnheader">Event</span>${A.map(a=>`<b role="columnheader">${esc(a.first)} ${esc((a.last||'')[0]||'')}.</b>`).join('')}</div>${rows}</div><p class="note">Personal bests from athletic.net. ${oneTeam?'★ marks the best of this group in events they share.':'Boys and girls are compared with their own team, so each mark shows its team rank.'}</p>`
      :empty('No marks to compare yet','These athletes do not have results yet.')}`);
});

/* ---------- coach: sort into event groups ---------- */
const PICK={};let lastSort=null;
function suggest(a,B){
  const ev=events(a,B);if(!ev.length)return null;
  const e=ev[0],g=EV_GROUP[e.k],alt=ev.find(x=>EV_GROUP[x.k]!=g),close=alt&&e.score-alt.score<.06;
  return {g,close,alt:alt&&EV_GROUP[alt.k],why:`${short(e.k)} ${e.p.mark}: ${e.n>1?`${ord(e.rank)} of ${e.n} ${team(a.g).toLowerCase()}`:'only one with a mark'}${e.ratio?`, ${Math.min(100,Math.floor(e.ratio*100))}% of the school record`:''}`,also:close?`Close call: ${EV_GROUP[alt.k]} also fits (${short(alt.k)} ${alt.p.mark}, ${ord(alt.rank)} of ${alt.n})`:''};
}
/* Sprints is the import default, so any other group was chosen by a coach and is kept unless they change it here */
const choice=(a,s)=>PICK[a.id]||(a.group!='Sprints'||!s?a.group:s.g);
function plan(){const B=board();return T.S.athletes.slice().sort((p,q)=>String(p.last).localeCompare(q.last)).map(a=>{const s=suggest(a,B);return {a,s,to:choice(a,s)}})}
const tallyHTML=P=>Object.keys(GROUPS).map(g=>{const n=P.filter(x=>x.to==g).length;return `<span class="at-tal" style="--c:${color(g)}"><b>${n}</b>${esc(g)}</span>`}).join('');
const applyTxt=n=>n?`Apply ${n} change${n==1?'':'s'}`:'Nothing to change';
T.addView('athsort',()=>{
  const A=T.S.athletes;if(!T.marksInfo||!A.length)return page(back+empty(A.length?'Loading marks…':'No athletes yet',A.length?'Suggestions need the marks. If nothing shows up, check your connection and reload.':'Add athletes first, then come back to sort them.'));
  const P=plan(),n=P.filter(x=>x.to!=x.a.group).length;
  const row=({a,s,to})=>`<div class="at-srow" data-at-row="${esc(a.id)}"><div><b>${esc(full(a))}</b> <small>${team(a.g)}, grade ${esc(a.grade)}</small>${s?`<p>${esc(s.why)}</p>${s.also?`<p class="at-close">${esc(s.also)}</p>`:''}${a.group!='Sprints'&&a.group!=s.g?`<p>Already in ${esc(a.group)}. Marks point to ${esc(s.g)}.</p>`:''}`:''}</div>
    <select data-at-pick="${esc(a.id)}" aria-label="Event group for ${esc(full(a))}">${[...new Set([...Object.keys(GROUPS),to])].map(g=>`<option ${g==to?'selected':''}>${esc(g)}</option>`).join('')}</select></div>`;
  const sec=(t,d,l,open)=>l.length?`<details class="at-sec" ${open?'open':''}><summary><b>${t}</b> <span class="meta">${l.length}</span></summary>${d?`<p class="meta">${d}</p>`:''}<div class="at-sgrid">${l.map(row).join('')}</div></details>`:'';
  const close=P.filter(x=>x.s&&x.s.close),none=P.filter(x=>!x.s),rest=P.filter(x=>x.s&&!x.s.close);
  return page(`${back}${T.head('Sort into event groups')}
    <p class="meta at-lead">Each suggestion is the athlete's strongest event, judged against teammates and the school record. Change any you like. Nothing is saved until you tap Apply.</p>
    <div class="at-apply"><div class="at-tals" id="atTally">${tallyHTML(P)}</div><div class="at-acts"><button class="btn" data-at-apply ${n?'':'disabled'}>${applyTxt(n)}</button>${lastSort?'<button class="mini" data-at-unsort>Undo last sort</button>':''}</div></div>
    ${sec('No marks yet: you choose','These athletes have no results, so there is nothing to go on. They stay where they are until you pick a group.',none,none.length<=40)}
    ${sec('Close calls: worth a look','Two groups fit about equally well. Check these first.',close,true)}
    ${Object.keys(GROUPS).map(g=>sec('Suggested: '+esc(g),'',rest.filter(x=>x.s.g==g),false)).join('')}`);
},{coach:true});

/* ---------- toast with undo, and the add / edit window: both live outside #view so a refresh can't wipe them ---------- */
let toastT;
function toast(msg,undo){
  let t=T.$('#atToast');if(!t){t=document.createElement('div');t.id='atToast';t.setAttribute('role','status');document.body.append(t)}
  clearTimeout(toastT);t.innerHTML=`<span>${esc(msg)}</span>${undo?'<button data-u>Undo</button>':''}<button data-c aria-label="Close">×</button>`;
  t.onclick=e=>{const b=e.target.closest('button');if(!b)return;t.remove();if('u' in b.dataset)undo()};
  toastT=setTimeout(()=>t.remove(),undo?20000:4000);
}
function editor(a){
  const old=T.$('#atDlg');if(old)old.remove();
  const d=document.createElement('dialog');d.id='atDlg';d.setAttribute('aria-labelledby','atDlgH');
  const v=a||{g:F.g=='F'?'F':'M',grade:9,level:'FS',group:F.gp!='all'?F.gp:'Sprints'};
  const sel=(n,o,c)=>`<select id="at_${n}">${o.map(([k,t])=>`<option value="${esc(k)}" ${String(k)==String(c)?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
  d.innerHTML=`<form class="form" novalidate><h2 class="full" id="atDlgH">${a?'Edit athlete':'Add an athlete'}</h2>
    <div><label for="at_first">First name</label><input id="at_first" value="${esc(v.first||'')}" autocomplete="off" maxlength="40"></div><div><label for="at_last">Last name</label><input id="at_last" value="${esc(v.last||'')}" autocomplete="off" maxlength="40"></div>
    <div><label for="at_g">Team</label>${sel('g',[['M','Boys'],['F','Girls']],v.g)}</div><div><label for="at_grade">Grade</label>${sel('grade',[9,10,11,12].map(n=>[n,n]),v.grade)}</div>
    <div><label for="at_level">Level</label>${sel('level',Object.entries(LEVELS),v.level)}</div><div><label for="at_group">Event group</label>${sel('group',[...new Set([...Object.keys(GROUPS),v.group])].map(g=>[g,g]),v.group)}</div>
    ${a?'':'<div class="full"><label for="at_anet">athletic.net page link (optional)</label><input id="at_anet" autocomplete="off" placeholder="Paste the link to their page"></div>'}
    <p class="full at-msg" id="atMsg" role="alert"></p>
    <div class="full at-acts"><button class="btn">${a?'Save changes':'Add athlete'}</button><button type="button" class="mini" data-x>Cancel</button></div></form>`;
  document.body.append(d);
  const q=n=>d.querySelector('#at_'+n),msg=t=>{d.querySelector('#atMsg').textContent=t};let touched=!!a,warned='';
  q('level').onchange=()=>{touched=true};q('grade').onchange=e=>{if(!touched){const g=+e.target.value;q('level').value=g>=11?'V':g==10?'JV':'FS'}};
  d.querySelector('[data-x]').onclick=()=>d.close();d.onclose=()=>d.remove();
  d.querySelector('form').onsubmit=e=>{
    e.preventDefault();e.stopPropagation();
    const n={first:q('first').value.trim(),last:q('last').value.trim(),g:q('g').value,grade:+q('grade').value,level:q('level').value,group:q('group').value};
    if(!n.first||!n.last){msg('Enter a first and last name.');q(n.first?'last':'first').focus();return}
    const key=norm(n.first+' '+n.last);
    if(warned!=key&&T.S.athletes.some(x=>(!a||x.id!=a.id)&&norm(x.first+' '+x.last)==key)){warned=key;msg(`${n.first} ${n.last} is already on the roster. Tap the button again to save anyway.`);return}
    if(a){const x=find(String(a.id));if(!x){msg('Another coach removed this athlete. Close this window and add them again.');return}
      Object.keys(n).forEach(k=>{if(n[k]!=v0[k])x[k]=n[k]})}
    else{const raw=q('anet').value.trim(),m=raw.match(/athlete\/(\d{3,})|^(\d{3,})$/);if(raw&&!m){msg('That does not look like an athlete page link. It has /athlete/ and a number in it. You can also leave it empty.');return}
      const an=m&&+(m[1]||m[2]);if(an&&T.S.athletes.some(x=>x.anetId==an)){msg('An athlete with that athletic.net page is already on the roster.');return}
      T.S.athletes.push({id:T.uid(),...n,...(an?{anetId:an}:{})})}
    d.close();T.redraw();toast(a?`Saved ${n.first} ${n.last}`:`Added ${n.first} ${n.last}`);
  };
  const v0={...v};d.showModal();if(!a)q('first').focus();
}
function remove(id){
  const i=T.S.athletes.findIndex(a=>String(a.id)==id);if(i<0)return;const a=T.S.athletes[i],ent={};
  Object.entries(T.S.entries||{}).forEach(([m,E])=>{if(E[id]){ent[m]=E[id];delete E[id]}});
  T.S.athletes=T.S.athletes.filter(x=>x!==a);T.save();T.go('#roster');if(T.route=='roster')T.render();
  toast(`Removed ${full(a)}`,()=>{if(!find(id))T.S.athletes.splice(i,0,a);Object.entries(ent).forEach(([m,l])=>{const E=T.S.entries[m]||(T.S.entries[m]={});if(!E[id])E[id]=l});T.redraw();toast(`${full(a)} is back`)});
}
function unsort(){
  if(!lastSort)return;T.S.athletes.forEach(a=>{const x=lastSort[a.id];if(x&&a.group==x.to)a.group=x.from});lastSort=null;T.redraw();toast('Groups are back to how they were');
}
function copy(id){
  const url=location.href.split('#')[0]+(id?'#athlete/'+encodeURIComponent(id):location.hash);
  const old=()=>{const t=document.createElement('textarea');t.value=url;t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}t.remove();toast(ok?'Link copied':'Could not copy. Copy the address at the top of your browser.')};
  navigator.clipboard?navigator.clipboard.writeText(url).then(()=>toast('Link copied'),old):old();
}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const t=e.target.closest('a.at-row,a.at-who,button');if(!t)return;const d=t.dataset;
  if(t.matches('a.at-row')){backY=scrollY;return}
  if('atF' in d){const[k,v]=d.atF.split('|');F[k]=v;filter()}
  else if('atClear' in d){Object.assign(F,{q:'',g:'all',lv:'all',gp:'all'});T.$('#atQ').value='';T.$('#atLv').value='all';filter();T.$('#atQ').focus()}
  else if('atCopy' in d)copy(d.atCopy);
  else if(!T.COACH)return;
  else if('atAdd' in d)editor();
  else if('atEdit' in d){const a=find(d.atEdit);if(a)editor(a)}
  else if('atDel' in d)remove(d.atDel);
  else if('atUnsort' in d)unsort();
  else if('atApply' in d){const snap={};plan().forEach(({a,to})=>{if(to!=a.group){snap[a.id]={from:a.group,to};a.group=to}});const n=Object.keys(snap).length;if(!n)return;lastSort=snap;T.redraw();T.confetti();toast(`Done. ${n} athlete${n==1?'':'s'} sorted into groups`,unsort)}
});
document.addEventListener('input',e=>{if(e.target.id!='atQ')return;F.q=e.target.value;if(drawnWith!==T.MARKS)T.render();else filter()});
document.addEventListener('change',e=>{
  const t=e.target,d=t.dataset||{};
  if(t.id=='atLv'){F.lv=t.value;filter()}
  else if(t.id=='atSort'){F.sort=t.value;filter(true)}
  else if('atSlot' in d){const l=T.param.split(',').filter(x=>x&&find(x));t.value?l.splice(+d.atSlot,1,t.value):l.splice(+d.atSlot,1);t.blur();T.go('#compare'+(l.length?'/'+l.map(encodeURIComponent).join(','):''))}
  else if('atPick' in d){PICK[d.atPick]=t.value;const P=plan(),n=P.filter(x=>x.to!=x.a.group).length,b=T.$('[data-at-apply]');T.$('#atTally').innerHTML=tallyHTML(P);b.textContent=applyTxt(n);b.disabled=!n}
});
/* the top menu changes height by screen and theme: sticky bars sit right under it */
const nav=T.$('nav');
function top(){if(nav)document.documentElement.style.setProperty('--at-top',(getComputedStyle(nav).position=='sticky'?nav.offsetHeight:0)+'px')}
addEventListener('resize',top);
/* keep the cursor in the search box when the page redraws under it */
const rosterView=T.V.roster;let held=null;
T.V.roster=()=>{const el=document.activeElement;held=el&&el.id=='atQ'?[el.selectionStart,el.selectionEnd]:null;return rosterView()};
T.after(r=>{
  if(/^(roster|athsort)$/.test(r))top();
  if(r=='roster'){filter(true);const q=T.$('#atQ');if(held&&q){q.focus({preventScroll:true});q.setSelectionRange(...held)}
    if(lastRoute=='athlete'&&backY){const y=backY;requestAnimationFrame(()=>scrollTo(0,y))}}
  else if(r!='athlete')backY=0;
  lastRoute=r;
});
})();
