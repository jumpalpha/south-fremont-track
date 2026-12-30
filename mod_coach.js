/* mod_coach: Coach HQ (#hq), roll call + paperwork + notes (#roll), stopwatch (#timer), practice plans (#practice). See README.md */
(()=>{
const E=TT.esc,$=s=>document.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const today=()=>TT.ds(new Date()),S=()=>TT.S;
const LS={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const ST={P:'Here',L:'Late',E:'Excused',A:'Absent'};
const PK=[['fee','Pay to play'],['quest','Questionnaire'],['waiver','Waivers'],['physical','Physical']];
const GK=Object.keys(TT.GROUPS);
const nm=a=>a.first+' '+a.last,byLast=(p,q)=>String(p.last).localeCompare(String(q.last))||String(p.first).localeCompare(String(q.first));
const ath=id=>S().athletes.find(a=>String(a.id)==String(id));
const roster=()=>S().athletes.slice().sort(byLast);
const days=(a,b)=>Math.round((TT.pd(b)-TT.pd(a))/864e5);
const pl=(n,w,ws)=>n+' '+(n==1?w:ws||w+'s');
const long=d=>TT.fmt(d,{weekday:'long',month:'long',day:'numeric'}),short=d=>TT.fmt(d,{weekday:'short',month:'short',day:'numeric'});
const inDays=n=>n==0?'today':n==1?'tomorrow':`in ${n} days`;
const P={
 check:'<path d="M4 12.5l5 5L20 6.5"/>',roll:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.8h6V4M8.5 12.5l2.3 2.3 4.7-4.8"/>',
 clock:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 2.5h5M12 2.5V6"/>',cal:'<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 hand:'<path d="M4 20c0-4 3-6 8-6s8 2 8 6M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/>',pen:'<path d="M4 20l1-4L16.5 4.5l3 3L8 19z"/>',flag:'<path d="M5 21V4h13l-3 4 3 4H5"/>',photo:'<rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2.5h5L16 6"/>',
 paper:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 2.5-6 6.5-6s6.5 2 6.5 6M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.5c2.2.7 3.5 2.5 3.5 5.5"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',ask:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.01"/>',dots:'<path d="M5 12v.01M12 12v.01M19 12v.01"/>',copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V3H4v13h4"/>',print:'<path d="M7 9V3h10v6M7 18H4V9h16v9h-3M7 14h10v7H7z"/>'};
const ic=(n,s=22)=>`<svg class="hq-i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

/* ---------- toast with undo, copy, dialog: live outside #view so a re-render never closes them ---------- */
let toastT,toastUndo=null;
function toast(msg,undo){let t=$('#hqToast');if(!t){t=document.createElement('div');t.id='hqToast';t.className='hq-toast';t.setAttribute('role','status');document.body.appendChild(t)}
  const host=$('#hqDlg[open]')||document.body;if(t.parentNode!=host)host.appendChild(t);
  toastUndo=undo||null;t.innerHTML=`<span>${E(msg)}</span>${undo?'<button type="button" data-hq-toastundo>Undo</button>':''}`;t.classList.add('on');
  clearTimeout(toastT);toastT=setTimeout(()=>{t.classList.remove('on');toastUndo=null},undo?8000:3200)}
function copy(text,msg){const back=()=>dlg('Copy this text',`<textarea class="hq-copy" rows="10" readonly aria-label="Text to copy">${E(text)}</textarea><p class="meta">Press and hold, or press Ctrl+C or Cmd+C.</p>`,()=>{const t=$('#hqDlg textarea');t.focus();t.select()});
  try{navigator.clipboard.writeText(text).then(()=>toast(msg||'Copied'),back)}catch(e){back()}}
function download(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/csv'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
const csv=rows=>rows.map(r=>r.map(v=>{v=String(v??'');if(/^[=+\-@]/.test(v))v="'"+v;return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(',')).join('\r\n');
let dlgClosed=null;
function dlg(title,html,then,closed){let d=$('#hqDlg');if(!d){d=document.createElement('dialog');d.id='hqDlg';d.className='hq-dlg';d.setAttribute('aria-labelledby','hqDlgT');document.body.appendChild(d);
    d.addEventListener('close',()=>{const t=$('#hqToast');if(t)document.body.appendChild(t);d.innerHTML='';const f=dlgClosed;dlgClosed=null;if(f)f()});
    d.addEventListener('mousedown',e=>{if(e.target==d&&!d.querySelector('form'))d.close()})}
  const t=$('#hqToast');if(t&&d.contains(t))document.body.appendChild(t);
  dlgClosed=closed||null;d.innerHTML=`<div class="hq-dh"><h3 id="hqDlgT">${title}</h3><button type="button" class="hq-dx" data-hq-close aria-label="Close">✕</button></div><div class="hq-db">${html}</div>`;
  if(!d.open)d.showModal();if(then)then(d)}
const closeDlg=()=>{const d=$('#hqDlg');if(d&&d.open)d.close()};

/* ---------- attendance maths ---------- */
const marksOn=d=>S().roll[d]||{};
/* roll days so far this school year, newest first */
const rollDates=(to=today())=>{const y=+to.slice(0,4)-(+to.slice(5,7)<8?1:0),from=y+'-08-01';return Object.keys(S().roll).filter(d=>d>=from&&d<=to&&Object.keys(marksOn(d)).length).sort().reverse()};
function record(id,dates){const c={P:0,L:0,E:0,A:0};dates.forEach(d=>{const v=marksOn(d)[id];if(v in c)c[v]++});const n=c.P+c.L+c.A;return {...c,pct:n?Math.round(100*(c.P+c.L)/n):null}}
/* same rule as before: 2+ absences in a row, or 3+ in the last 10 practices */
function missingLately(to=today()){const dates=rollDates(to);return S().athletes.map(a=>{let streak=0,brk=false,last='';
    dates.forEach(d=>{const v=marksOn(d)[a.id];if(!v)return;if(!brk){if(v=='A')streak++;else brk=true}if(!last&&(v=='P'||v=='L'))last=d});
    return {a,streak,last,recent:dates.slice(0,10).filter(d=>marksOn(d)[a.id]=='A').length}}).filter(x=>x.streak>=2||x.recent>=3).sort((p,q)=>q.streak-p.streak||q.recent-p.recent||byLast(p.a,q.a))}
const why=x=>x.streak>=2?x.streak+' absences in a row':x.recent+' absences in the last 10';
const paper=id=>S().papers[id]||{},owes=a=>PK.filter(([k])=>!paper(a.id)[k]);

/* ---------- coach notes: papers._notes[athleteId] = [{id,date,text}] (lists of ids merge safely when two coaches save) ---------- */
const notes=id=>{const v=(S().papers._notes||{})[id];return typeof v=='string'?(v?[{id:'old',date:'',text:v}]:[]):Array.isArray(v)?v:[]};
const setNotes=(id,l)=>{const N=S().papers._notes||(S().papers._notes={});if(l.length)N[id]=l;else delete N[id];TT.save()};
const times=()=>S().papers._times||[],addTimes=l=>{S().papers._times=[...times(),...l]};

/* ---------- practice helpers ---------- */
const practicesOn=d=>S().practices.filter(p=>p.date==d);
const DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const weekOf=d=>Math.floor((TT.pd(d)-TT.pd(TT.wkStart(1))+72e5)/6048e5)+1;
const trainingOn=d=>S().training.filter(o=>o.wk==weekOf(d)&&o.day==DN[TT.pd(d).getDay()]&&!o.isNew);
const monday=d=>TT.add(d,-((TT.pd(d).getDay()+6)%7));
const inSeason=d=>d>=TT.SEASON.start&&d<=TT.SEASON.stateEnd;

/* ==================== COACH HQ ==================== */
function hqItems(){
  const s=S(),t=today(),it=[],push=(p,icon,title,sub,href,n,extra='')=>it.push({p,icon,title,sub,href,n,extra});
  const N=s.athletes.length;
  if(!N){push(0,'users','Add your athletes','Paste or upload your roster to get started.','#data');return it}
  const prac=practicesOn(t),day=marksOn(t),marked=s.athletes.filter(a=>day[a.id]).length,c=k=>s.athletes.filter(a=>day[a.id]==k).length,meetToday=s.meets.some(m=>m.date==t),wd=TT.pd(t).getDay();
  if(marked&&marked<N)push(0,'roll','Finish roll',`${marked} marked, ${N-marked} left`,'#roll',N-marked);
  else if(marked)push(3,'roll','Roll is done',`${c('P')} here, ${c('L')} late, ${c('E')} excused, ${c('A')} absent`,'#roll');
  else if(prac.length)push(0,'roll','Take roll',`Practice today${prac[0].time?' at '+prac[0].time:''}. Nobody is marked yet.`,'#roll',N);
  else push(3,'roll','No roll needed today','No practice on the calendar.','#roll');
  if(!prac.length&&inSeason(t)&&wd&&wd<6&&!meetToday)push(1,'cal','Post today\'s practice','Athletes can\'t see a plan for today yet.','#practice');
  const ask=TT.checkin.open();if(ask.length)push(ask.some(x=>x.from<=TT.add(t,1))?0:1,'hand','Answer absence requests',ask.slice(0,3).map(x=>nm(ath(x.ath))).join(', ')+(ask.length>3?` and ${ask.length-3} more`:''),'#roll/requests',ask.length,'data-ck-hq');
  const ms=missingLately(),rd=rollDates();
  if(ms.length)push(rd[0]&&days(rd[0],t)<=14?1:2,'ask','Missing practice lately',ms.slice(0,3).map(x=>nm(x.a)).join(', ')+(ms.length>3?` and ${ms.length-3} more`:''),'#roll/attendance',ms.length);
  else if(rd.length)push(3,'ask','Nobody is missing lately','No one has 2 absences in a row.','#roll/attendance');
  const up=s.meets.filter(m=>m.date>=t).sort((a,b)=>a.date<b.date?-1:1);
  s.meets.filter(m=>m.date>=t).forEach(m=>{const l=Object.entries((s.signups||{})[m.id]||{}).filter(([id,x])=>x.st=='new'&&ath(id));
    if(l.length)push(days(t,m.date)<=3?0:1,'hand','Approve new sign-ups',`${m.name}, ${short(m.date)}`,'#entries/'+encodeURIComponent(m.id),l.length,`data-hq-meet="${E(m.id)}" data-hq-g="${ath(l[0][0]).g}"`)});
  let sig=it.some(x=>x.icon=='hand'&&x.href!='#roll/requests');if(!sig)push(3,'hand','No sign-ups waiting',TT.openMeets().length?pl(TT.openMeets().length,'meet')+' open for sign-ups':'No meets are open for sign-ups.','#entries');
  up.forEach((m,i)=>{const n=Object.entries(s.entries[m.id]||{}).filter(([id,e])=>e&&e.length&&ath(id)).length,dm=days(t,m.date),end=m.regEnd?new Date(m.regEnd):null,ok=end&&!isNaN(end),left=ok?days(t,TT.ds(end)):null,closed=ok&&end<new Date();
    if(i&&!(ok&&!closed&&left<=10))return;
    const dl=closed?'Entries are closed':ok?`Entries due ${end.toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}`:'No entry deadline listed',
      p=closed||m.push&&m.push.status=='sent'?3:ok?(left<=2?0:left<=10?1:3):dm<=4?0:dm<=10?1:3;
    push(p,'flag',`${m.name}`,`${short(m.date)} (${inDays(dm)}). ${dl}. ${n?pl(n,'athlete')+' entered':'Nobody entered yet'}.`,'#entries/'+encodeURIComponent(m.id),null,`data-hq-meet="${E(m.id)}"`)});
  if(!up.length)push(3,'flag','No meets coming up','Meets come in from athletic.net, or add one on the Entries page.','#entries');
  const ph=(s.photos||[]).filter(p=>p.st=='pending').length;
  push(ph?1:3,'photo',ph?'Photos to review':'No photos waiting',ph?'They stay hidden until you approve them.':'New photos show up here first.','#photos',ph||null);
  const ow=s.athletes.filter(a=>owes(a).length);
  push(ow.length?(inSeason(t)?1:2):3,'paper',ow.length?'Paperwork still missing':'All paperwork is in',ow.length?PK.map(([k,n])=>[n,s.athletes.filter(a=>!paper(a.id)[k]).length]).filter(x=>x[1]).map(x=>x[0]+' '+x[1]).join(', '):'Every athlete is turned in.','#roll/paperwork',ow.length||null);
  const un=s.athletes.filter(a=>!TT.GROUPS[a.group]),gs=new Set(s.athletes.map(a=>a.group));
  if(un.length)push(2,'users','Sort athletes into event groups',un.length==N?'Nobody has a group yet.':'They only see the whole-team plan until they have a group.','#roster',un.length);
  else if(gs.size==1&&N>1)push(2,'users','Sort athletes into event groups',`Everyone is in ${[...gs][0]} right now. Sort them on the Roster page.`,'#roster',N);
  else push(3,'users','Event groups are sorted',pl(gs.size,'group'),'#roster');
  const at=(s.athnet||{}).pulledAt,rq=(s.athnet||{}).request;
  if(!at)push(2,'chart','No athletic.net data yet','Ask for a refresh on the Rankings page.','#rankings');
  else{const ag=Math.max(0,days(TT.ds(new Date(at)),t)),old=ag>(inSeason(t)?7:45);push(old?2:3,'chart',old?'Rankings are getting old':'Rankings are up to date',`athletic.net was read ${ag==0?'today':ag==1?'yesterday':ag+' days ago'}.${rq&&rq.status=='pending'?' A refresh is already asked for.':''}`,'#rankings')}
  return it.sort((a,b)=>a.p-b.p)}
const hqCard=x=>`<a class="hq-c hq-p${x.p}" href="${x.href}" ${x.extra}><span class="hq-ci">${ic(x.p==3&&x.icon!='flag'?'check':x.icon)}</span><span class="hq-ct"><b>${E(x.title)}</b><small>${E(x.sub)}</small></span>${x.n?`<span class="hq-n">${x.n}</span>`:''}<i class="hq-go" aria-hidden="true">›</i></a>`;
function planCard(){
  const t=today(),pr=practicesOn(t),tr=trainingOn(t),g=k=>`<li><b>${E(k[0])}</b> ${E(k[1])}</li>`;
  if(pr.length)return pr.map(p=>`<div class="hq-plan"><span class="hq-eye">Practice today</span><h3>${E(p.time||'Today')}</h3><p class="hq-place">${E(p.place)}</p><p>${E(p.team)}</p>${Object.entries(p.b||{}).filter(x=>x[1]).length?`<ul>${Object.entries(p.b).filter(x=>x[1]).map(g).join('')}</ul>`:''}<a class="mini hq-a" href="#practice">Open the plan</a></div>`).join('');
  const nx=S().practices.filter(p=>p.date>t).sort((a,b)=>a.date<b.date?-1:1)[0],mt=S().meets.find(m=>m.date==t);
  if(mt)return `<div class="hq-plan"><span class="hq-eye">Meet day</span><h3>${E(mt.name)}</h3><p>${E(mt.loc)}</p><a class="mini hq-a" href="#entries/${encodeURIComponent(mt.id)}" data-hq-meet="${E(mt.id)}">See entries</a></div>`;
  if(tr.length){const by={};tr.forEach(o=>(by[o.title]=by[o.title]||[]).push(o.g));return `<div class="hq-plan"><span class="hq-eye">From the training plan</span><h3>${long(t)}</h3><ul>${Object.entries(by).map(([k,v])=>g([v.length==GK.length?'Everyone':v.join(', '),k])).join('')}</ul><a class="mini hq-a" href="#practice">Post it as a practice</a></div>`}
  const f=days(t,TT.SEASON.start);
  return `<div class="hq-plan"><span class="hq-eye">No practice today</span><h3>${nx?'Next: '+short(nx.date):f>0?f+' days to go':'Nothing planned'}</h3><p>${nx?E((nx.time?nx.time+'. ':'')+nx.team):f>0?'First practice is '+long(TT.SEASON.start)+'.':'Add a practice and it shows up here.'}</p><a class="mini hq-a" href="#practice">${nx?'Open practice plans':'Add a practice'}</a></div>`}
TT.addView('hq',()=>{
  const it=hqItems(),g=p=>it.filter(x=>x.p==p),todo=it.filter(x=>x.p<3).length;
  const sec=(p,t)=>g(p).length?`<h3 class="hq-h hq-h${p}">${t}</h3><div class="hq-list">${g(p).map(hqCard).join('')}</div>`:'';
  return `<section class="band hq"><div class="wrap">
    <div class="sec"><div><h2>Coach HQ</h2><p class="meta hq-date">${long(today())}. ${todo?`${pl(todo,'thing')} to look at.`:'Nothing needs you right now.'}</p></div>
      <div class="hq-quick"><a class="btn" href="#roll">${ic('roll',20)}Take roll</a><a class="btn ghost" href="#timer">${ic('clock',20)}Stopwatch</a><a class="btn ghost" href="#roll/notes">${ic('pen',20)}Notes</a></div></div>
    <div class="hq-grid"><div>${todo?sec(0,'Do now')+sec(1,'Coming up')+sec(2,'When you have time'):`<div class="hq-clear">${ic('check',44)}<b>All clear</b><span>Roll, sign-ups, entries and paperwork are handled. Go coach.</span></div>`}</div>
      <aside>${planCard()}${g(3).length?`<h3 class="hq-h">Nothing to do here</h3><div class="hq-list hq-good">${g(3).map(hqCard).join('')}</div>`:''}</aside></div>
    <p class="note">Only coaches can open this page.</p></div></section>`},{coach:true});

/* ==================== ROLL ==================== */
const R={d:null,f:'All',q:'',show:'',undo:[],last:null,pf:'missing',note:''};
const rd=()=>R.d||today();
const inF=a=>R.f=='All'||(R.f=='M'||R.f=='F'?a.g==R.f:a.group==R.f);
const chipsF=()=>{const l=S().athletes,o=[['All','Everyone',l.length],['M','Boys',l.filter(a=>a.g=='M').length],['F','Girls',l.filter(a=>a.g=='F').length],...GK.map(k=>[k,k,l.filter(a=>a.group==k).length])].filter(x=>x[2]||x[0]=='All'||x[0]==R.f);
  return `<div class="hq-chips" role="group" aria-label="Who to show">${o.map(([k,n,c])=>`<button type="button" class="chip" data-hq-f="${E(k)}" aria-pressed="${R.f==k}">${E(n)} <small>${c}</small></button>`).join('')}</div>`};
const find=ph=>`<input type="search" class="hq-q" data-hq-q placeholder="${ph}" aria-label="${ph}" value="${E(R.q)}" autocomplete="off" enterkeyhint="go">`;
const tabs=p=>`<div class="hq-tabs" role="navigation" aria-label="Roll pages">${[['','Roll call'],['attendance','Attendance'],['paperwork','Paperwork'],['requests','Requests'],['notes','Notes']].map(([k,n])=>`<a href="#roll${k?'/'+k:''}" ${p==k?'aria-current="page"':''}>${n}</a>`).join('')}</div>`;
const rowAttrs=a=>`data-hq-row="${E(a.id)}" data-g="${E(a.g)}" data-group="${E(a.group)}" data-n="${E(nm(a).toLowerCase())}"`;
const none=`<p class="hq-none empty" hidden>No athletes match. Clear the search or pick another group.</p>`;
const nobody=`<div class="empty"><p><b>No athletes yet.</b> Add your roster on the <a href="#data">Import / Export</a> page first.</p></div>`;
function rollView(){const day=marksOn(rd()),t=today();
  return `<div class="hq-tools"><div class="hq-dt"><button type="button" class="mini" data-hq-day="-1" aria-label="Day before">‹</button><input type="date" id="hqDate" value="${rd()}" max="${t}" aria-label="Practice date"><button type="button" class="mini" data-hq-day="1" aria-label="Day after" ${rd()>=t?'disabled':''}>›</button>${rd()!=t?'<button type="button" class="mini" data-hq-day="0">Today</button>':''}</div>${find('Find a name')}</div>
    ${TT.checkin.panel(rd())}${chipsF()}
    <p class="meta hq-tip">Tap a name for <b>Here</b>. Or tap only who is late or gone, then mark the rest here. Tap a mark again to clear it.</p>
    <div class="hq-rows">${roster().map(a=>{const v=day[a.id]||'';return `<div class="hq-r" ${rowAttrs(a)} data-s="${v}"><button type="button" class="hq-m" data-hq-mark="P" aria-pressed="${v=='P'}" aria-label="${E(nm(a))}, here"><i>${ic('check',18)}</i><span><b>${E(a.first)} ${E(a.last)}</b><small>${E(a.group||'No group')} · ${E(a.grade)}</small><em class="ck-b" data-ck-b="${E(a.id)}">${E(TT.checkin.badge(a.id,rd()))}</em></span></button>${['L','E','A'].map(k=>`<button type="button" class="hq-k" data-hq-mark="${k}" aria-pressed="${v==k}" aria-label="${E(nm(a))}, ${ST[k].toLowerCase()}">${k=='E'?'Exc':k=='A'?'Abs':'Late'}</button>`).join('')}<button type="button" class="hq-more" data-hq-open="${E(a.id)}" aria-label="${E(nm(a))}: history and notes">${ic('dots',20)}</button></div>`}).join('')}</div>${none}
    <div class="hq-bar"><div class="hq-tot" role="group" aria-label="Totals. Tap one to see only those athletes">${[...Object.entries(ST),['-','Left']].map(([k,n])=>`<button type="button" data-hq-show="${k}" aria-pressed="${R.show==k}"><b data-hq-c="${k}">0</b>${n}</button>`).join('')}</div>
      <div class="hq-act"><button type="button" class="btn" data-hq-rest></button><button type="button" class="btn ghost" data-hq-undo disabled>Undo</button><button type="button" class="btn ghost" data-hq-abs>${ic('copy',18)}<span>Copy absent</span></button></div>
      <div class="hq-last" aria-live="polite"></div></div>`}
function attView(){const ds=rollDates(),ten=ds.slice(0,10).reverse(),ms=missingLately();
  return `<div class="hq-tools">${find('Find a name')}<button type="button" class="btn ghost" data-hq-csv>Download CSV</button></div>${chipsF()}
    ${ms.length?`<div class="card hq-miss"><h3>Missing practice lately</h3><div class="hq-mrow">${ms.map(x=>`<button type="button" class="hq-mp" data-hq-open="${E(x.a.id)}"><b>${E(nm(x.a))}</b><small>${why(x)}. ${x.last?'Last here '+TT.fmt(x.last):'Not here yet'}</small></button>`).join('')}</div><button type="button" class="mini" data-hq-copymiss>Copy this list</button></div>`:''}
    ${ds.length?`<p class="meta hq-tip">Last ${ten.length==1?'practice':ten.length+' practices'}, oldest on the left. Percent is here or late out of all marks this school year; excused days don't count against anyone. Tap a name for details.</p>
    <div class="hq-rows hq-att">${roster().map(a=>{const r=record(a.id,ds);return `<button type="button" class="hq-r" ${rowAttrs(a)} data-hq-open="${E(a.id)}"><span class="hq-nm"><b>${E(nm(a))}</b><small>${E(a.group||'No group')} · ${E(a.grade)}</small></span>${strip(a.id,ten)}<span class="hq-pct">${r.pct==null?'–':r.pct+'%'}</span></button>`}).join('')}</div>${none}`:`<div class="empty"><p><b>No roll taken yet.</b> Once you <a href="#roll">take roll</a>, everyone's history shows up here.</p></div>`}`}
const strip=(id,ten)=>`<span class="hq-strip" role="img" aria-label="${ten.map(d=>TT.fmt(d)+' '+(ST[marksOn(d)[id]]||'not marked')).join(', ')}">${ten.map(d=>{const v=marksOn(d)[id]||'';return `<i data-s="${v}" title="${TT.fmt(d)}: ${ST[v]||'Not marked'}">${v=='P'?'✓':v||'·'}</i>`}).join('')}</span>`;
function paperView(){const all=S().athletes,cnt=k=>all.filter(a=>!paper(a.id)[k]).length,ow=all.filter(a=>owes(a).length).length;
  const list=roster().filter(a=>R.pf=='all'||(R.pf=='missing'?owes(a).length:!paper(a.id)[R.pf]));
  return `<div class="hq-tools">${find('Find a name')}<button type="button" class="btn" data-hq-remind>${ic('copy',18)}<span>Copy reminder</span></button><button type="button" class="btn ghost" data-hq-names>Copy names</button></div>
    <div class="hq-chips" role="group" aria-label="Paperwork filter">${[['missing','Still missing',ow],...PK.map(([k,n])=>[k,'No '+n.toLowerCase(),cnt(k)]),['all','Everyone',all.length]].map(([k,n,c])=>`<button type="button" class="chip" data-hq-pf="${k}" aria-pressed="${R.pf==k}">${n} <small data-hq-pc="${k}">${c}</small></button>`).join('')}</div>${chipsF()}
    <p class="meta hq-tip">Tap a box when something is turned in. <b>Copy reminder</b> is safe for a group text: it has no names in it.</p>
    ${list.length?`<div class="scroll hq-papers"><table class="pp"><thead><tr><th scope="col">Athlete</th>${PK.map(([,n])=>`<th scope="col">${n}</th>`).join('')}<th scope="col"><span class="hq-sr">Message</span></th></tr></thead><tbody>${list.map(a=>`<tr ${rowAttrs(a)}><td><button type="button" class="hq-link" data-hq-open="${E(a.id)}">${E(nm(a))}</button> <small class="meta">${E(a.grade)}</small></td>${PK.map(([k,n])=>`<td>${ck(a,k,n)}</td>`).join('')}<td><button type="button" class="mini" data-hq-msg="${E(a.id)}" aria-label="Copy a reminder for ${E(nm(a))}">Copy</button></td></tr>`).join('')}</tbody></table></div>${none}`:`<div class="hq-clear">${ic('check',44)}<b>${R.pf=='all'?'No athletes yet':'All turned in'}</b><span>${R.pf=='all'?'Add your roster first.':'Nobody is missing this.'}</span></div>`}`}
const ck=(a,k,n)=>{const on=!!paper(a.id)[k];return `<button type="button" class="ck hq-ck" data-hq-paper="${k}" data-hq-aid="${E(a.id)}" aria-pressed="${on}" aria-label="${E(nm(a))}: ${n}">${on?'✓':''}</button>`};
function notesView(){const l=roster().map(a=>({a,n:notes(a.id)})).sort((x,y)=>!!y.n.length-!!x.n.length);
  return `<div class="hq-tools">${find('Find a name to add a note')}</div>${chipsF()}${priv}
    <div class="hq-rows hq-nt">${l.map(({a,n})=>`<button type="button" class="hq-r" ${rowAttrs(a)} data-hq-open="${E(a.id)}"><span class="hq-nm"><b>${E(nm(a))}</b><small>${E(a.group||'No group')} · ${E(a.grade)}</small>${n.length?`<span class="hq-snip">${E(n[n.length-1].text)}</span>`:''}</span><span class="hq-add">${n.length?pl(n.length,'note'):'+ Add'}</span></button>`).join('')}</div>${none}`}
const priv=`<p class="hq-priv"><b>Coaches only.</b> Athletes and parents never see notes. Every coach with the PIN can.</p>`;
TT.addView('roll',()=>{const p=['attendance','paperwork','requests','notes'].includes(TT.param)?TT.param:'';
  return `<section class="band hq hq-still" data-hq-page="${p||'call'}"><div class="wrap"><div class="sec hq-sec"><h2>${{attendance:'Attendance',paperwork:'Paperwork',requests:'Absence requests',notes:'Coach notes'}[p]||'Roll call'}</h2>${tabs(p)}</div>
    ${S().athletes.length?(p=='attendance'?attView():p=='paperwork'?paperView():p=='notes'?notesView():p=='requests'?TT.checkin.requests():rollView()):nobody}
    ${p=='notes'?'':'<p class="note">Only coaches can open this page.</p>'}</div></section>`},{coach:true});
function applyFilter(){const q=R.q.trim().toLowerCase(),call=$('[data-hq-page=call]');let n=0;
  $$('#view [data-hq-row]').forEach(r=>{const d=r.dataset,ok=(R.f=='All'||(R.f=='M'||R.f=='F'?d.g==R.f:d.group==R.f))&&q.split(/\s+/).every(w=>d.n.includes(w))&&(!call||!R.show||(R.show=='-'?!d.s:d.s==R.show));r.hidden=!ok;if(ok)n++});
  const e=$('#view .hq-none');if(e)e.hidden=n>0;$$('#view [data-hq-f]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hqF==R.f));$$('#view [data-hq-show]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hqShow==R.show));if(call)totals()}
function totals(){const day=marksOn(rd()),l=S().athletes.filter(inF),c={P:0,L:0,E:0,A:0,'-':0};l.forEach(a=>c[day[a.id]||'-']++);
  $$('#view [data-hq-c]').forEach(b=>b.textContent=c[b.dataset.hqC]);
  const r=$('#view [data-hq-rest]');if(r){const left=c['-'];r.disabled=!left;r.textContent=left?(left==l.length?`Mark all ${left} here`:`Mark the other ${left} here`):'✓ Roll complete'}
  const u=$('#view [data-hq-undo]');if(u)u.disabled=!R.undo.length;
  const L=$('#view .hq-last');if(L){const a=R.last&&ath(R.last);L.innerHTML=a?`<b>${E(nm(a))}</b>: ${ST[day[a.id]]||'not marked'} <button type="button" class="hq-link" data-hq-open="${E(a.id)}">History and notes</button>`:''}}
function paintRow(id){const r=$$('#view .hq-r[data-hq-row]').find(x=>x.dataset.hqRow==id);if(!r)return;const v=marksOn(rd())[id]||'';r.dataset.s=v;$$('[data-hq-mark]',r).forEach(b=>b.setAttribute('aria-pressed',b.dataset.hqMark==v))}
let saveT;/* paint first, then save: saving writes the whole site to this device and would make taps feel late */
const softSave=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{saveT=0;TT.save()},60)};
addEventListener('pagehide',()=>{if(saveT){clearTimeout(saveT);saveT=0;TT.save()}});
function setMarks(list,d=rd(),track=true){const day=S().roll[d]||(S().roll[d]={}),done=[];
  list.forEach(([id,v])=>{const was=day[id]||'';if(was==v)return;if(v)day[id]=v;else delete day[id];done.push([id,was,v])});
  if(track&&done.length){R.undo.push({d,done});if(R.undo.length>50)R.undo.shift()}if(d==rd())done.forEach(x=>paintRow(x[0]));totals();softSave();return done.length}
function rollUndo(){const u=R.undo.pop();if(!u)return;if(u.d!=rd()){R.d=u.d==today()?null:u.d;TT.render()}
  const day=marksOn(u.d);setMarks(u.done.filter(([id,,v])=>(day[id]||'')==v).map(([id,was])=>[id,was]),u.d,false);R.last=u.done.length==1?u.done[0][0]:null;totals();toast(u.done.length==1?'Undone':`Undone for ${u.done.length} athletes`)}
function absText(){const d=rd(),day=marksOn(d),o=[`South Fremont Track roll, ${short(d)}${R.f=='All'?'':' ('+({M:'Boys',F:'Girls'}[R.f]||R.f)+')'}`];
  [['A','Absent'],['E','Excused'],['L','Late']].forEach(([k,n])=>{const l=roster().filter(a=>inF(a)&&day[a.id]==k);if(l.length||k=='A')o.push('',`${n} (${l.length})`,...(l.length?l.map(a=>`${nm(a)}, ${a.grade}`):['Nobody']))});
  const un=S().athletes.filter(a=>inF(a)&&!day[a.id]).length;if(un)o.push('',`Not marked yet: ${un}`);return o.join('\n')}
function attCSV(){const ds=rollDates().reverse();return csv([['First Name','Last Name','Gender','Grade','Event Group',...ds,'Here','Late','Excused','Absent','Percent'],...roster().filter(inF).map(a=>{const r=record(a.id,ds);return [a.first,a.last,a.g,a.grade,a.group,...ds.map(d=>ST[marksOn(d)[a.id]]||''),r.P,r.L,r.E,r.A,r.pct==null?'':r.pct+'%']})])}
function setPaper(id,k){const p=S().papers[id]||(S().papers[id]={});p[k]=!p[k];$$(`[data-hq-paper="${k}"]`).filter(b=>b.dataset.hqAid==id).forEach(b=>{b.setAttribute('aria-pressed',p[k]);b.textContent=p[k]?'✓':''});
  const all=S().athletes;$$('#view [data-hq-pc]').forEach(s=>{const f=s.dataset.hqPc;s.textContent=f=='all'?all.length:all.filter(a=>f=='missing'?owes(a).length:!paper(a.id)[f]).length});softSave()}
const andList=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l[l.length-1];
const oneMsg=a=>{const o=owes(a).map(x=>x[1].toLowerCase());return o.length?`Hi ${a.first}, this is South Fremont Track and Field. We still need your ${andList(o)}. Please turn ${o.length>1?'them':'it'} in as soon as you can so you're ready to go. Thanks!`:`Hi ${a.first}, all your track paperwork is in. Thank you!`};

/* ---------- one athlete: history, paperwork, times, notes ---------- */
function sheet(id){const a=ath(id);if(!a||!TT.COACH)return;const ds=rollDates(),r=record(a.id,ds),ten=ds.slice(0,10).reverse(),best={};
  times().filter(t=>String(t.athleteId)==String(a.id)).forEach(t=>{if(!best[t.drill]||t.sec<best[t.drill].sec)best[t.drill]=t});
  dlg(E(nm(a)),`<p class="meta hq-sub">${a.g=='M'?'Boys':'Girls'} · Grade ${E(a.grade)} · ${E(a.group||'No group')}</p>
    <h4>Attendance</h4>${ds.length?`<div class="hq-sa"><b class="hq-big">${r.pct==null?'–':r.pct+'%'}</b><div>${strip(a.id,ten)}<small class="meta">${r.P} here, ${r.L} late, ${r.E} excused, ${r.A} absent this school year</small></div></div>`:'<p class="meta">No roll taken yet.</p>'}
    <h4>Paperwork</h4><div class="hq-sp">${PK.map(([k,n])=>`<span>${ck(a,k,n)}${n}</span>`).join('')}</div><button type="button" class="mini hq-sm1" data-hq-msg="${E(a.id)}">Copy a paperwork message for ${E(a.first)}</button>
    ${Object.keys(best).length?`<h4>Best practice times (hand timed)</h4><p class="hq-bt">${Object.values(best).map(t=>`<span>${E(t.drill)} <b>${clock(cs(t.sec))}</b></span>`).join('')}</p>`:''}
    <h4>Coach notes</h4>${priv}<form class="hq-nf" data-hq-notef="${E(a.id)}"><label for="hqNote" class="hq-sr">New note</label><textarea id="hqNote" maxlength="1000" placeholder="Write a note about ${E(a.first)}"></textarea><button class="btn">Add note</button></form><ul class="hq-notes">${noteList(a.id)}</ul>`,null,()=>{if(TT.route=='roll'&&TT.param=='notes')TT.render()})}
const noteList=id=>notes(id).slice().reverse().map(n=>`<li><div><small class="meta">${n.date?short(n.date):'Earlier'}</small><p>${E(n.text)}</p></div><button type="button" class="hq-dx" data-hq-delnote="${E(n.id)}" data-hq-aid="${E(id)}" aria-label="Delete this note">✕</button></li>`).join('')||'<li class="meta">No notes yet.</li>';

TT.hq={dlg,close:closeDlg,toast};
TT.roll={mark(l){R.last=null;setMarks(l);toast(`Marked ${pl(l.length,'athlete')}`,rollUndo)}};

/* ==================== STOPWATCH ==================== */
/* All times are whole hundredths. The clock is a start timestamp, never a counter, so hidden tabs and re-renders cannot slow it. */
const DR=[{k:'Flying 10 m',m:10,fly:1},{k:'Flying 20 m',m:20,fly:1},{k:'Flying 40 m',m:40,fly:1},{k:'40 m dash',n:1},{k:'60 m',n:1},{k:'100 m',n:1},{k:'150 m',n:1},{k:'200 m',n:1},{k:'300 m',n:1},{k:'400 m',n:1},{k:'800 m',n:2},{k:'1600 m',n:4},{k:'3200 m',n:8},{k:'Custom',n:1,custom:1}];
const TK='sfHqTimer',T={drill:'Flying 10 m',ids:[],up:null,run:null,cuts:{},log:[],end:null,reps:[],saved:false,name:'',n:1,...LS.get(TK,{})};
const LB={drill:null,when:'all',g:'All'};
const keepT=()=>LS.set(TK,T),drl=()=>DR.find(d=>d.k==T.drill)||DR[0];
const need=()=>drl().custom?Math.max(1,Math.min(50,+T.n||1)):drl().n||1,drName=()=>drl().custom?(T.name.trim()||'Custom'):T.drill;
const cs=sec=>Math.round(sec*100),clock=c=>{c=Math.max(0,c);const h=String(c%100).padStart(2,'0'),s=Math.floor(c/100);return s<60?s+'.'+h:Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+'.'+h};
const meters=d=>{const m=/^Flying (\d+) m/.exec(d);return m?+m[1]:0},mph=(m,c)=>c>0?(m/(c/100)*2.2369362921).toFixed(1):'–';
/* when the finger touched the glass, on both clocks */
function at(e){const now=performance.now(),ts=e&&e.timeStamp,p=ts>0&&ts<=now&&now-ts<1000?ts:now;return {p,w:Date.now()-(now-p),o:performance.timeOrigin}}
/* performance.now is exact but can stop while a phone sleeps, and starts over after a reload. Then the wall clock is right. */
function since(a,b){const dw=b.w-a.w,dp=b.p-a.p;return Math.max(0,a.o!=b.o||dw-dp>250?dw:dp)}
const runCs=e=>T.run?Math.ceil(since(T.run,at(e))/10-1e-6):0;
const people=()=>T.ids.filter(ath),running=()=>!!T.run&&T.end==null,fin=id=>(T.cuts[id]||[]).length>=need();
const dirty=()=>running()||(drl().fly?T.reps.length>0:T.end!=null&&!T.saved&&Object.values(T.cuts).some(c=>c.length));
let wl=null,wlWant=false;
async function wake(on){wlWant=on;if(!on){if(wl){wl.release().catch(()=>{});wl=null}return}if(wl||!('wakeLock' in navigator)||document.hidden)return;
  try{const l=await navigator.wakeLock.request('screen');if(!wlWant){l.release();return}wl=l;l.addEventListener('release',()=>{if(wl==l)wl=null})}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&running()){wake(true);tick()}});
let raf=0;function tick(){cancelAnimationFrame(raf);const f=()=>{const el=$('#hqClock');if(!el||!running())return;el.textContent=clock(Math.floor(since(T.run,at())/10));raf=requestAnimationFrame(f)};f()}
const laps=c=>c.map((v,i)=>v-(i?c[i-1]:0));
function tile(a){const c=T.cuts[a.id]||[],d=fin(a.id),n=need(),last=c[c.length-1];
  return `<button type="button" class="hq-tile ${d?'hq-done':''}" data-hq-tap="${E(a.id)}" ${running()&&!d?'':'aria-disabled="true"'}><b>${E(nm(a))}</b><span class="hq-tt">${c.length?clock(last):running()?'Tap to stop':'–'}</span><small>${d?(n>1?'Laps '+laps(c).map(clock).join(' · '):'Done'):c.length?`Lap ${c.length} of ${n} · ${clock(laps(c).pop())}`:n>1?n+' laps':''}</small></button>`}
function padHTML(){const d=drl(),pp=people(),run=running();
  if(!pp.length)return `<div class="empty hq-start"><p><b>Pick who you are timing.</b><br>${d.fly?'They go one at a time, in order.':'One start for everyone, then tap each athlete as they finish.'}</p><button type="button" class="btn big" data-hq-pick>Pick athletes</button></div>`;
  if(d.fly){if(!pp.includes(T.up))T.up=pp[0];const a=ath(T.up),last=T.reps[T.reps.length-1];
    return `<div class="hq-pad ${run?'hq-on':''}"><div class="hq-now"><span>Up now</span><b>${E(nm(a))}</b></div>
      <div class="hq-clock" id="hqClock" aria-live="off">${run?'0.00':last?clock(last.c):'0.00'}</div><p class="hq-cap">${run?'Tap when they leave the zone':last?`${E(nm(ath(last.a)||{first:'',last:''}))}: ${mph(d.m,last.c)} mph`:'Tap when they enter the zone'}</p>
      <button type="button" class="hq-hit" data-hq-fly>${run?'Stop':'Start'}</button>${run?'<button type="button" class="btn ghost" data-hq-cancel>Cancel this run</button>':''}</div>
      <div class="hq-tiles hq-fly">${pp.map(id=>{const l=T.reps.filter(r=>r.a==id),b=l.length?Math.min(...l.map(r=>r.c)):0;return `<button type="button" class="hq-tile" data-hq-up="${E(id)}" aria-pressed="${id==T.up}" ${run?'disabled':''}><b>${E(nm(ath(id)))}</b><span class="hq-tt">${b?clock(b):'–'}</span><small>${b?mph(d.m,b)+' mph, '+pl(l.length,'rep'):'No time yet'}</small></button>`}).join('')}</div>
      ${T.reps.length?`<div class="hq-save"><button type="button" class="btn" data-hq-save ${run?'disabled':''}>Save ${pl(T.reps.length,'time')}</button><button type="button" class="btn ghost" data-hq-clear ${run?'disabled':''}>Clear</button></div><ul class="hq-reps">${T.reps.slice().reverse().map(r=>`<li><span>${E(nm(ath(r.a)||{first:'Removed',last:''}))}</span><b>${clock(r.c)}</b><small>${mph(d.m,r.c)} mph</small><button type="button" class="hq-dx" data-hq-delrep="${r.i}" aria-label="Remove this time">✕</button></li>`).join('')}</ul>`:''}`}
  const over=T.end!=null,got=pp.filter(id=>(T.cuts[id]||[]).length).length;
  return `<div class="hq-pad hq-group ${run?'hq-on':''}"><div class="hq-clock" id="hqClock" aria-live="off">${over?clock(T.end):'0.00'}</div><p class="hq-cap">${run?(need()>1?`Tap each athlete every lap (${need()} laps)`:'Tap each athlete as they finish'):over?(T.saved?'Saved. Ready for the next group.':`Stopped. ${got} of ${pp.length} timed.`):`${pl(pp.length,'athlete')} ready`}</p>
      <div class="hq-save">${run?`<button type="button" class="btn ghost" data-hq-back ${T.log.length?'':'disabled'}>Undo last tap</button><button type="button" class="btn ghost" data-hq-stop>Stop clock</button>`:over&&!T.saved?`${got?`<button type="button" class="btn" data-hq-save>Save ${pl(got,'time')}</button>`:''}<button type="button" class="btn ghost" data-hq-back>${T.auto?'Undo last tap':'Keep going'}</button><button type="button" class="btn ghost" data-hq-clear>Clear</button>`:'<button type="button" class="hq-hit" data-hq-start>Start</button>'}</div></div>
    <div class="hq-tiles">${pp.map(ath).map(tile).join('')}</div>`}
function lbData(){const all=times(),ks=[...new Set(all.map(t=>t.drill))].sort((a,b)=>{const i=k=>{const n=DR.findIndex(d=>d.k==k);return n<0?99:n};return i(a)-i(b)||a.localeCompare(b)});
  const k=ks.includes(LB.drill)?LB.drill:ks.includes(drName())?drName():ks[0],best={},cnt={};
  all.forEach(t=>{const a=ath(t.athleteId);if(t.drill!=k||!a||(LB.g!='All'&&a.g!=LB.g)||(LB.when=='today'&&t.date!=today()))return;cnt[a.id]=(cnt[a.id]||0)+1;if(!best[a.id]||t.sec<best[a.id].sec)best[a.id]={...t,a}});
  const rows=Object.values(best).sort((x,y)=>x.sec-y.sec||byLast(x.a,y.a));rows.forEach((r,i)=>{r.rank=i&&cs(rows[i-1].sec)==cs(r.sec)?rows[i-1].rank:i+1;r.cnt=cnt[r.a.id]});return {ks,k,rows}}
function lbHTML(){const {ks,k,rows}=lbData();if(!ks.length)return `<h3>Leaderboard</h3><p class="meta">Saved times are ranked here. Record, rank, publish.</p>`;const m=meters(k);
  return `<div class="sec hq-sec"><h3>Leaderboard</h3><div class="hq-acts"><button type="button" class="mini" data-hq-lbcopy>Copy</button><button type="button" class="mini" data-hq-print>Print</button></div></div>
    <div class="hq-tools hq-lbt"><select id="hqLb" aria-label="Drill">${ks.map(x=>`<option ${x==k?'selected':''}>${E(x)}</option>`).join('')}</select><div class="hq-chips">${[['All','Everyone'],['M','Boys'],['F','Girls']].map(([g,n])=>`<button type="button" class="chip" data-hq-lbg="${g}" aria-pressed="${LB.g==g}">${n}</button>`).join('')}<button type="button" class="chip" data-hq-lbw aria-pressed="${LB.when=='today'}">Today only</button></div></div>
    <h4 class="hq-pt">${E(k)}</h4>${rows.length?`<div class="scroll"><table class="lb"><thead><tr><th>#</th><th>Athlete</th><th>Best</th>${m?'<th>mph</th>':''}<th>Date</th></tr></thead><tbody>${rows.map(r=>`<tr class="${r.rank<4?'pod p'+r.rank:''}"><td>${r.rank}</td><td><button type="button" class="hq-link" data-hq-times="${E(r.a.id)}" data-hq-drill="${E(k)}">${E(nm(r.a))}</button></td><td><b>${clock(cs(r.sec))}</b></td>${m?`<td>${mph(m,cs(r.sec))}</td>`:''}<td class="meta">${TT.fmt(r.date)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="meta">No times match. Try Everyone, or turn off Today only.</p>'}
    <p class="meta">Hand timed. Best time for each athlete. Tap a name to see or remove times. Only coaches see this page, so copy it to share.</p>`}
TT.addView('timer',()=>{const d=drl(),lock=dirty();
  return `<section class="band hq hq-still"><div class="wrap"><div class="sec hq-sec"><h2>Stopwatch</h2><span class="tag">Hand timed</span></div>
    ${S().athletes.length?`<div class="hq-tg"><div><div class="hq-tools hq-tset"><div><label for="hqDrill">Drill</label><select id="hqDrill" ${lock?'disabled':''}>${DR.map(x=>`<option ${x.k==d.k?'selected':''}>${x.k}</option>`).join('')}</select></div>
      ${d.custom?`<div><label for="hqCn">Name</label><input id="hqCn" maxlength="40" value="${E(T.name)}" placeholder="e.g. 5 hurdles" ${lock?'disabled':''}></div><div class="hq-sm"><label for="hqCl">Laps</label><input id="hqCl" type="number" min="1" max="50" inputmode="numeric" value="${E(T.n)}" ${lock?'disabled':''}></div>`:''}
      ${people().length?`<button type="button" class="btn ghost" data-hq-pick ${running()?'disabled':''}>Athletes (${people().length})</button>`:''}</div>
      ${lock&&!running()?'<p class="meta hq-tip">Save or clear these times to change the drill.</p>':''}<div id="hqPad">${padHTML()}</div></div>
      <div class="card hq-lb">${lbHTML()}</div></div>
      ${'wakeLock' in navigator?'':'<p class="note">Keep your screen on while timing. If it does turn off, the clock still keeps the right time.</p>'}`:nobody}</div></section>`},{coach:true});
const reT=()=>{keepT();if(TT.route=='timer')TT.render()};
const buzz=()=>{try{navigator.vibrate&&navigator.vibrate(25)}catch(e){}};
function startRun(e){T.run=at(e);T.end=null;T.cuts={};T.log=[];T.saved=false;T.auto=false;wake(true);buzz();reT()}
function flyTap(e){if(!running()){const a=at(e);if(lastStop&&a.p-lastStop<400)return;T.run=a;T.end=null;wake(true);buzz();reT();return}
  const c=runCs(e);if(c<30)return;lastStop=at(e).p;const pp=people();T.reps.push({i:TT.uid(),a:T.up,c});T.run=null;T.up=pp[(pp.indexOf(T.up)+1)%pp.length];wake(false);buzz();reT()}
let lastStop=0;const lastTap={};
function tap(id,e){if(!running()||fin(id))return;const p=at(e).p;if(p-(lastTap[id]??-1e9)<400)return;lastTap[id]=p;
  const c=runCs(e);(T.cuts[id]=T.cuts[id]||[]).push(c);T.log.push(id);buzz();
  if(people().every(fin)){T.end=c;T.auto=true;wake(false);reT();return}keepT();
  const el=$$('#view [data-hq-tap]').find(b=>b.dataset.hqTap==id);if(el){const f=document.activeElement==el;el.outerHTML=tile(ath(id));if(f){const n=$$('#view [data-hq-tap]').find(b=>b.dataset.hqTap==id);n&&n.focus()}}
  const u=$('#view [data-hq-back]');if(u)u.disabled=false}
function saveTimes(){const d=drName(),date=today(),A=times(),prev={};A.filter(t=>t.drill==d).forEach(t=>prev[t.athleteId]=Math.min(prev[t.athleteId]??1e9,t.sec));
  const n=need(),add=drl().fly?T.reps.filter(r=>ath(r.a)).map(r=>({id:TT.uid(),date,drill:d,athleteId:r.a,sec:r.c/100})):people().filter(id=>(T.cuts[id]||[]).length).map(id=>{const c=T.cuts[id];return {id:TT.uid(),date,drill:d+(c.length<n?` (${c.length} of ${n} laps)`:''),athleteId:id,sec:c[c.length-1]/100,...(c.length>1?{laps:laps(c).map(x=>x/100)}:{})}});
  if(!add.length)return;const keep=JSON.stringify(T);addTimes(add);const pb=new Set(add.filter(t=>prev[t.athleteId]&&t.sec<prev[t.athleteId]).map(t=>t.athleteId)).size;
  if(drl().fly)T.reps=[];else T.saved=true;T.run=null;LB.drill=d;keepT();TT.redraw();if(pb)TT.confetti();
  const ids=new Set(add.map(t=>t.id));toast(`Saved ${pl(add.length,'time')}${pb?`, ${pl(pb,'new best')}!`:''}`,()=>{S().papers._times=times().filter(t=>!ids.has(t.id));Object.assign(T,JSON.parse(keep));keepT();TT.redraw()})}
function pick(){const chosen=new Set(people().map(String)),day=marksOn(today());let f='All';const here=S().athletes.some(a=>'PL'.includes(day[a.id]||'x'));
  const opts=[['All','Everyone'],...(here?[['here','Here today']]:[]),['M','Boys'],['F','Girls'],...GK.filter(g=>S().athletes.some(a=>a.group==g)).map(g=>[g,g])];
  dlg('Who are you timing?',`<input type="search" id="hqPq" placeholder="Find a name" aria-label="Find a name" autocomplete="off"><div class="hq-chips">${opts.map(([k,n])=>`<button type="button" class="chip" data-pf="${E(k)}" aria-pressed="${k=='All'}">${E(n)}</button>`).join('')}</div>
    <div class="hq-plist">${roster().map(a=>`<button type="button" data-id="${E(a.id)}" aria-pressed="${chosen.has(String(a.id))}"><i>${ic('check',16)}</i><span>${E(nm(a))}</span></button>`).join('')}</div>
    <div class="hq-pfoot"><button type="button" class="btn" data-ok></button><button type="button" class="btn ghost" data-all>Add all shown</button><button type="button" class="btn ghost" data-none>Clear</button></div>`,d=>{
    const q=d.querySelector('#hqPq'),bs=$$('[data-id]',d),upd=()=>{const w=q.value.trim().toLowerCase();bs.forEach(b=>{const a=ath(b.dataset.id);b.hidden=!(a&&nm(a).toLowerCase().includes(w)&&(f=='All'||(f=='here'?'PL'.includes(day[a.id]||'x'):f=='M'||f=='F'?a.g==f:a.group==f)));b.setAttribute('aria-pressed',chosen.has(b.dataset.id))});d.querySelector('[data-ok]').textContent=`Done (${chosen.size})`};
    upd();q.addEventListener('input',upd);
    d.querySelector('.hq-db').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset;
      if(x.id)chosen.has(x.id)?chosen.delete(x.id):chosen.add(x.id);else if(x.pf){f=x.pf;$$('[data-pf]',d).forEach(c=>c.setAttribute('aria-pressed',c==b))}
      else if('all' in x)bs.filter(b=>!b.hidden).forEach(b=>chosen.add(b.dataset.id));else if('none' in x)chosen.clear();else if('ok' in x){d.close();return}upd()}},
    ()=>{/* keep the order athletes were picked in, so the line matches the list */T.ids=[...chosen];if(T.saved){T.cuts={};T.end=null;T.run=null;T.saved=false}reT()})}
function timesSheet(id,drill){const a=ath(id);if(!a)return;const l=times().filter(t=>String(t.athleteId)==String(id)&&t.drill==drill).sort((x,y)=>x.date<y.date?1:x.date>y.date?-1:x.sec-y.sec),m=meters(drill);
  if(!l.length)return closeDlg();dlg(`${E(nm(a))}, ${E(drill)}`,`<ul class="hq-reps">${l.map(t=>`<li><span>${short(t.date)}</span><b>${clock(cs(t.sec))}</b><small>${m?mph(m,cs(t.sec))+' mph':(t.laps||[]).map(x=>clock(cs(x))).join(' · ')}</small><button type="button" class="hq-dx" data-hq-deltime="${E(t.id)}" aria-label="Remove this time">✕</button></li>`).join('')}</ul><p class="meta">Hand timed.</p>`)}
function lbText(){const {k,rows}=lbData(),m=meters(k);return [`Cougar Track leaderboard: ${k}`,`${LB.when=='today'?long(today()):'Season bests through '+TT.fmt(today())}${LB.g=='All'?'':LB.g=='M'?', boys':', girls'} (hand timed)`,'',...rows.map(r=>`${r.rank}. ${nm(r.a)} ${clock(cs(r.sec))}${m?` (${mph(m,cs(r.sec))} mph)`:''}`)].join('\n')}

/* ==================== PRACTICE ==================== */
const PG='sfHqGroup';{const g=LS.get(PG,'All');if(g=='All'||TT.GROUPS[g])TT.ui.pg=g}
function pday(p,big){const g=TT.ui.pg,b=Object.entries(p.b||{}).filter(([k,v])=>v&&(g=='All'||k==g));
  return `<article class="hq-day ${big?'hq-today':''}"><div class="hq-when"><b>${TT.fmt(p.date,{weekday:'short'})}</b><span>${TT.fmt(p.date)}</span></div><div class="hq-body"><p class="hq-time"><b>${E(p.time)}</b>${p.place?' · '+E(p.place):''}</p><p class="hq-team">${E(p.team)}</p>
    ${b.length?`<div class="hq-blks">${b.map(([k,v])=>`<div style="--c:${TT.GROUPS[k]||'var(--red)'}"><b>${E(k)}</b><p>${E(v)}</p></div>`).join('')}</div>`:g!='All'?`<p class="meta">No separate ${E(g)} work. Do the team plan above.</p>`:''}
    ${TT.COACH?`<div class="hq-pe"><button type="button" class="mini" data-hq-pedit="${E(p.id)}">Edit</button><button type="button" class="mini" data-hq-pdup="${E(p.id)}">Duplicate</button><button type="button" class="mini" data-hq-pdel="${E(p.id)}">Delete</button></div>`:''}</div></article>`}
TT.addView('practice',()=>{const t=today(),g=TT.ui.pg,all=S().practices.slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0),up=all.filter(p=>p.date>=t),old=all.filter(p=>p.date<t).reverse(),mon=monday(t);
  const now=up.filter(p=>p.date==t),wk={};up.filter(p=>p.date>t).forEach(p=>(wk[monday(p.date)]=wk[monday(p.date)]||[]).push(p));
  const wn=m=>m==mon?(now.length?'Rest of this week':'This week'):m==TT.add(mon,7)?'Next week':'Week of '+TT.fmt(m);
  const f=days(t,TT.SEASON.start);
  return `<section class="band hq"><div class="wrap"><div class="sec hq-sec"><div><h2>Practice</h2><p class="meta hq-date">${now.length?'Today is '+long(t)+'.':`No practice today.${up[0]?' Next one is '+long(up[0].date)+'.':f>0?' First practice is '+long(TT.SEASON.start)+'.':''}`}</p></div>
      <div class="hq-acts hq-noprint">${TT.COACH?'<button type="button" class="btn" data-hq-padd>Add practice</button>':''}${up.length?`<button type="button" class="btn ghost" data-hq-print>${ic('print',18)}Print</button>`:''}</div></div>
    ${all.length?`<div class="hq-chips hq-noprint" role="group" aria-label="Event group">${['All',...GK].map(k=>`<button type="button" class="chip" data-hq-pg="${E(k)}" aria-pressed="${g==k}">${k=='All'?'All groups':E(k)}</button>`).join('')}</div><p class="hq-ponly">${g=='All'?'All groups':E(g)}</p>`:''}
    ${now.length?`<h3 class="hq-h">Today</h3>${now.map(p=>pday(p,true)).join('')}`:''}
    ${Object.keys(wk).sort().map(m=>`<h3 class="hq-h">${wn(m)}</h3>${wk[m].map(p=>pday(p)).join('')}`).join('')}
    ${up.length?'':`<div class="empty">${ic('cal',40)}<p><b>No practices are posted yet.</b><br>${TT.COACH?'Add one and it shows up here for athletes and parents.':'Your coaches post the plan here.'}</p><a class="btn ghost" href="#training">See the training plan</a></div>`}
    ${old.length?`<details class="hq-old hq-noprint"><summary>Earlier practices (${old.length})</summary>${old.slice(0,60).map(p=>pday(p)).join('')}</details>`:''}
  </div></section>`});
function pform(p,isNew){dlg(isNew?'Add practice':'Edit practice',`<form class="form hq-pf" data-hq-pform="${isNew?'':E(p.id)}">
    <div><label for="hpD">Date</label><input id="hpD" type="date" required value="${E(p.date)}"></div><div><label for="hpT">Start time</label><input id="hpT" value="${E(p.time)}" placeholder="3:30 pm"></div><div><label for="hpP">Place</label><input id="hpP" value="${E(p.place)}"></div>
    <div class="full"><label for="hpA">Whole team plan</label><textarea id="hpA" required rows="2">${E(p.team)}</textarea></div>
    <div class="full hq-fill"><span class="meta">Event groups (optional)</span><button type="button" class="mini" data-hq-fill>Fill in from the training plan</button></div>
    ${GK.map((k,i)=>`<div><label for="hpG${i}">${k}</label><textarea id="hpG${i}" data-k="${E(k)}" rows="2">${E((p.b||{})[k]||'')}</textarea></div>`).join('')}
    <p class="meta full">Everyone can read practice plans, so leave out names and private details.</p>
    <div class="full hq-save"><button class="btn">${isNew?'Add practice':'Save'}</button><button type="button" class="btn ghost" data-hq-close>Cancel</button></div></form>`)}
const nextDay=d=>{do d=TT.add(d,1);while([0,6].includes(TT.pd(d).getDay()));return d};
function newPractice(){const l=S().practices.slice().sort((a,b)=>a.date<b.date?-1:1).pop(),t=today();let d=l&&l.date>=t?nextDay(l.date):t<TT.SEASON.start?TT.SEASON.start:t;return {date:d,time:l?l.time:'3:30 pm',place:l?l.place:'South Fremont track and gym',team:'',b:{}}}

/* ==================== events ==================== */
/* Timing taps fire on touch-down, not on finger-up, and keyboard presses still work through click. */
const HIT='[data-hq-tap],[data-hq-fly],[data-hq-start]';
const hit=(b,e)=>{if('hqTap' in b.dataset)tap(b.dataset.hqTap,e);else if('hqFly' in b.dataset)flyTap(e);else startRun(e)};
document.addEventListener('pointerdown',e=>{if(e.button)return;const b=e.target.closest&&e.target.closest(HIT);if(b&&b.closest('#view'))hit(b,e)},true);
document.addEventListener('click',e=>{
  const c=e.target.closest&&e.target.closest('a,button');if(!c)return;const d=c.dataset;
  if(c.id=='coachOut'){if(TT.COACH)return;/* they chose to stay signed in */closeDlg();try{localStorage.removeItem(TK)}catch(x){}Object.assign(T,{ids:[],up:null,run:null,cuts:{},log:[],end:null,reps:[],saved:false});R.undo=[];R.last=null;wake(false);return}
  if(c.matches(HIT)){if(e.detail===0)hit(c,e);return}
  if(d.hqMeet){TT.ui.meet=d.hqMeet;if(d.hqG)TT.ui.g=d.hqG;return}
  if('hqToastundo' in d){const f=toastUndo;toastUndo=null;$('#hqToast').classList.remove('on');if(f)f();return}
  if('hqClose' in d)return closeDlg();
  if('hqPrint' in d)return window.print();
  if(d.hqPg){TT.ui.pg=d.hqPg;LS.set(PG,d.hqPg);return TT.render()}
  if(!TT.COACH)return;
  if(d.hqMark){const id=c.closest('[data-hq-row]').dataset.hqRow,cur=marksOn(rd())[id];R.last=id;setMarks([[id,cur==d.hqMark?'':d.hqMark]])}
  else if(d.hqOpen)sheet(d.hqOpen);
  else if(d.hqF){R.f=d.hqF;applyFilter()}
  else if(d.hqShow){R.show=R.show==d.hqShow?'':d.hqShow;applyFilter()}
  else if('hqRest' in d){const day=marksOn(rd()),l=S().athletes.filter(a=>inF(a)&&!day[a.id]);R.last=null;setMarks(l.map(a=>[a.id,'P']));toast(`Marked ${l.length} here`,rollUndo)}
  else if('hqUndo' in d)rollUndo();
  else if('hqAbs' in d)copy(absText(),'Absent list copied');
  else if(d.hqDay){const n=+d.hqDay,x=n?TT.add(rd(),n):today();if(x<=today()){R.d=x==today()?null:x;R.last=null;TT.render()}}
  else if('hqCsv' in d)download(`cougar-roll-${today()}.csv`,attCSV());
  else if('hqCopymiss' in d)copy(['Missing practice lately, '+short(today()),...missingLately().map(x=>`${nm(x.a)}: ${why(x)}${x.last?', last here '+TT.fmt(x.last):''}`)].join('\n'),'List copied');
  else if(d.hqPaper)setPaper(d.hqAid,d.hqPaper);
  else if(d.hqPf){R.pf=d.hqPf;TT.render()}
  else if(d.hqMsg)copy(oneMsg(ath(d.hqMsg)),'Message copied');
  else if('hqRemind' in d){const k=PK.filter(([x])=>(R.pf==x||!PK.some(y=>y[0]==R.pf))&&S().athletes.some(a=>!paper(a.id)[x])).map(x=>x[1].toLowerCase());copy(k.length?`Cougars, a quick paperwork check. Some athletes still need to turn in: ${k.join(', ')}. If that is you, please get it in as soon as you can so you're ready to go. Not sure what you owe? Ask a coach. Thank you!`:'Cougars, all of our paperwork is in. Thank you!','Reminder copied')}
  else if('hqNames' in d){const l=roster().filter(a=>inF(a)&&owes(a).length&&(!PK.some(x=>x[0]==R.pf)||!paper(a.id)[R.pf]));copy(['Paperwork still missing (coaches only)',...l.map(a=>`${nm(a)}, ${a.grade}: ${owes(a).map(x=>x[1]).join(', ')}`)].join('\n'),pl(l.length,'name')+' copied')}
  else if(d.hqDelnote){const id=d.hqAid,l=notes(id),n=l.find(x=>x.id==d.hqDelnote);if(!n)return;setNotes(id,l.filter(x=>x!==n));const re=()=>{const u=$('#hqDlg .hq-notes');if(u)u.innerHTML=noteList(id);else if(TT.route=='roll')TT.render()};re();toast('Note deleted',()=>{setNotes(id,[...notes(id),n].sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0));re()})}
  else if('hqPick' in d)pick();
  else if(d.hqUp){T.up=d.hqUp;reT()}
  else if('hqCancel' in d){T.run=null;wake(false);reT()}
  else if('hqStop' in d){T.end=runCs(e);T.auto=false;wake(false);reT()}
  else if('hqBack' in d){if(running()||T.auto){const id=T.log.pop();if(id){T.cuts[id].pop();delete lastTap[id]}}T.end=null;T.auto=false;wake(true);reT()}
  else if('hqSave' in d)saveTimes();
  else if('hqClear' in d){const keep=JSON.stringify(T);T.reps=[];T.cuts={};T.log=[];T.run=null;T.end=null;T.saved=false;reT();toast('Cleared',()=>{Object.assign(T,JSON.parse(keep));reT()})}
  else if(d.hqDelrep){const i=T.reps.findIndex(r=>r.i==d.hqDelrep),r=T.reps[i];if(r){T.reps.splice(i,1);reT();toast('Time removed',()=>{T.reps.splice(i,0,r);reT()})}}
  else if(d.hqLbg){LB.g=d.hqLbg;TT.render()}
  else if('hqLbw' in d){LB.when=LB.when=='today'?'all':'today';TT.render()}
  else if('hqLbcopy' in d)copy(lbText(),'Leaderboard copied');
  else if(d.hqTimes)timesSheet(d.hqTimes,d.hqDrill);
  else if(d.hqDeltime){const t=times().find(x=>x.id==d.hqDeltime);if(!t)return;S().papers._times=times().filter(x=>x!==t);TT.redraw();timesSheet(t.athleteId,t.drill);toast('Time removed',()=>{addTimes([t]);closeDlg();TT.redraw()})}
  else if('hqPadd' in d)pform(newPractice(),true);
  else if(d.hqPedit){const p=S().practices.find(x=>x.id==d.hqPedit);if(p)pform(p,false)}
  else if(d.hqPdup){const p=S().practices.find(x=>x.id==d.hqPdup);if(p)pform({...p,date:nextDay(p.date<today()?TT.add(today(),-1):p.date)},true)}
  else if(d.hqPdel){const p=S().practices.find(x=>x.id==d.hqPdel);if(!p)return;S().practices=S().practices.filter(x=>x!==p);TT.redraw();toast(`Deleted ${short(p.date)}`,()=>{S().practices.push(p);TT.redraw()})}
  else if('hqFill' in d){const dt=$('#hpD').value,l=dt?trainingOn(dt):[];let n=0;$$('#hqDlg [data-k]').forEach(x=>{const o=l.find(o=>o.g==x.dataset.k);if(o&&!x.value.trim()){x.value=o.title+(o.drills&&o.drills.length?': '+o.drills.map(r=>r.name+' '+TT.dtxt(r)).join(', '):'');n++}});toast(n?`Filled in ${pl(n,'group')}`:l.length?'Every group already has a plan':'The training plan has nothing for that day')}
});
document.addEventListener('input',e=>{const t=e.target;if('hqQ' in t.dataset){R.q=t.value;applyFilter()}else if(t.id=='hqCn'){T.name=t.value;keepT()}else if(t.id=='hqCl'){T.n=t.value;keepT()}});
document.addEventListener('change',e=>{const t=e.target;
  if(t.id=='hqDate'){if(t.value&&t.value<=today()){R.d=t.value==today()?null:t.value;R.last=null}TT.render()}
  else if(t.id=='hqDrill'){T.drill=t.value;Object.assign(T,{run:null,cuts:{},log:[],end:null,saved:false});LB.drill=null;reT()}
  else if(t.id=='hqCl')reT();
  else if(t.id=='hqLb'){LB.drill=t.value;TT.render()}});
document.addEventListener('keydown',e=>{if(e.key!='Enter'||!('hqQ' in e.target.dataset)||!$('[data-hq-page=call]')||!TT.COACH)return;
  const l=$$('#view .hq-r[data-hq-row]').filter(r=>!r.hidden);if(R.q.trim()&&l.length==1){const id=l[0].dataset.hqRow;R.last=id;setMarks([[id,'P']]);e.target.select()}});
document.addEventListener('submit',e=>{const f=e.target,d=f.dataset;if(!('hqNotef' in d||'hqPform' in d))return;e.preventDefault();e.stopPropagation();if(!TT.COACH)return;
  if('hqNotef' in d){const x=f.querySelector('textarea'),v=x.value.trim();if(!v)return x.focus();setNotes(d.hqNotef,[...notes(d.hqNotef),{id:TT.uid(),date:today(),text:v}]);x.value='';$('#hqDlg .hq-notes').innerHTML=noteList(d.hqNotef);toast('Note saved');return}
  const v=s=>f.querySelector(s).value.trim(),b={};$$('[data-k]',f).forEach(x=>{if(x.value.trim())b[x.dataset.k]=x.value.trim()});
  const n={date:v('#hpD'),time:v('#hpT'),place:v('#hpP'),team:v('#hpA'),b},i=S().practices.findIndex(p=>p.id==d.hqPform);if(!n.team)return f.querySelector('#hpA').focus();
  if(d.hqPform&&i>=0){const old=S().practices[i];S().practices[i]={...old,...n};closeDlg();TT.redraw();toast('Practice saved',()=>{const j=S().practices.findIndex(p=>p.id==old.id);if(j>=0)S().practices[j]=old;TT.redraw()})}
  else{const p={id:TT.uid(),...n};S().practices.push(p);closeDlg();TT.redraw();toast(`Added ${short(p.date)}`,()=>{S().practices=S().practices.filter(x=>x.id!=p.id);TT.redraw()})}},true);
TT.after(r=>{if(r=='roll')applyFilter();else{R.q='';R.show=''}if(r=='timer'&&running()){tick();wake(true)}
  if(!TT.COACH&&$('#hqDlg[open]'))closeDlg()});
})();
