/* mod_checkin: athletes check in and out of practice and ask to miss one (#checkin); coaches see it on Roll call and answer on #roll/requests.
   TT.S.practice = {date,code,days:{date:{athleteId:{in,out,sh}}},asks:[…]} is coach-only and lives on its own Sheet tab ("Check-ins").
   It is never part of save(): the server writes it one row at a time, so 100 athletes and a coach taking roll cannot overwrite each other. */
(()=>{
const T=window.TT,{esc,fmt,add}=T,$=T.$,S=()=>T.S;
const LS={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const raw=(k,v)=>{try{return v===undefined?localStorage.getItem(k)||'':localStorage.setItem(k,v)}catch(e){return ''}};
const today=()=>T.ds(new Date()),clock=t=>t?new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):'';
const KIND={absent:'Miss practice',late:'Come late',early:'Leave early'},KSAY={absent:'Missing practice',late:'Coming late',early:'Leaving early'},WHY=['Sick','Appointment','Family','School activity','Work','Other'];
const ST={new:'Waiting for a coach',ok:'Excused',no:'Not excused. Talk to a coach',cancel:'Taken back'};
const span=(a,b)=>{const o={weekday:'short',month:'short',day:'numeric'};return a==b?fmt(a,o):fmt(a,o)+' to '+fmt(b,o)};
const ath=id=>S().athletes.find(a=>String(a.id)==String(id)),nm=a=>a?a.first+' '+a.last:'No longer on the roster';
const newId=()=>{const b=crypto.getRandomValues(new Uint8Array(16));return [...b].map(x=>x.toString(16).padStart(2,'0')).join('')};
const dev=()=>{let d=raw('sfDev');if(!d){d=newId();raw('sfDev',d)}return d};
const cut=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('slow')),ms))]);

/* ---------- talking to the team Sheet; without one (demo) it all stays in this browser ---------- */
const P=()=>S().practice||(S().practice={date:today(),code:'1234',days:{},asks:[]});
function demo(b){const p=P(),t=today(),now=new Date().toISOString(),a=p.asks.find(x=>x.id==b.id);p.date=t;let r={ok:true};
  if(b.action=='checkin'||b.action=='checkout'){if(b.code!=p.code)return {ok:false,error:"That is not today's practice code. Ask a coach"};const D=p.days[t]||(p.days[t]={}),x=D[b.ath]||(D[b.ath]={});
    if(b.action=='checkin')x.in=x.in||now;else if(!x.in)return {ok:false,error:'You are not checked in yet today'};else x.out=x.out||now;r={ok:true,date:t,...x}}
  else if(b.action=='absence')p.asks.push({id:b.req,ath:b.ath,at:now,from:b.from,to:b.to,kind:b.kind,reason:b.reason,note:b.note,st:'new'});
  else if(b.action=='absenceCancel'){if(a)a.st='cancel'}
  else if(b.action=='absenceStatus')r.st=Object.fromEntries(p.asks.filter(x=>b.ids.includes(x.id)).map(x=>[x.id,x.st]));
  else{if(b.action=='absenceDecide'&&a)a.st=b.st;r.practice=p}
  T.save();return r}
const BAD='We could not reach the team server. Check your connection and try again. Trying again is safe.';
async function ask(b){if(!T.API)return demo(b);
  try{const r=await cut(T.post({...b,dev:dev()}),40000);return r&&r.ok?r:{ok:false,error:(r&&r.error)||BAD}}catch(e){return {ok:false,error:BAD}}}

/* ==================== athletes: #checkin ==================== */
let me=LS.get('sfMtAth',''),q='',busy='',msg={},form={kind:'absent',from:'',to:'',reason:'',note:''},asked=0;
const mine=()=>LS.get('sfCkMine',{}),keep=x=>LS.set('sfCkMine',x);      /* today's times for each athlete who used this phone */
const sent=()=>LS.get('sfCkAsks',[]),keepSent=l=>LS.set('sfCkAsks',l.slice(-30));
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function nameList(){const w=norm(q).split(/[\s,]+/).filter(Boolean);if(!w.length)return '<p class="meta">Your name shows up as you type.</p>';
  const l=S().athletes.filter(a=>w.every(x=>norm(nm(a)).split(/[\s-]+/).some(y=>y.startsWith(x)))).sort((a,b)=>a.first.localeCompare(b.first)||a.last.localeCompare(b.last));
  return l.length?l.slice(0,8).map(a=>`<button type="button" class="card ck-who" data-ck-me="${esc(a.id)}"><b>${esc(nm(a))}</b><small>${a.g=='F'?'Girls':'Boys'}${a.grade?', grade '+esc(a.grade):''}</small></button>`).join(''):`<p>No one on the roster matches "${esc(q.trim())}". Check the spelling, or ask a coach to add you.</p>`}
const err=k=>`<p class="ck-err" role="alert">${esc(msg[k]||'')}</p>`;
function checkCard(a){const t=today(),x=mine()[a.id],d=x&&x.date==t?x:{},pr=S().practices.filter(p=>p.date==t);
  const info=pr.length?`<p class="meta">${pr.map(p=>esc([p.time,p.place].filter(Boolean).join(', '))).join('<br>')}</p>`:'';
  const code=`<div><label for="ckCode">Today's practice code</label><input id="ckCode" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="4 numbers" value="${esc(d.code||'')}"><small class="meta">A coach shows it at practice. It changes every day.</small></div>`;
  return `<div class="card ck-card"><h3>${fmt(t,{weekday:'long',month:'long',day:'numeric'})}</h3>${info}
    ${d.in?`<p class="ck-ok"><b>Checked in at ${clock(d.in)}</b>${d.out?`<br><b>Checked out at ${clock(d.out)}</b>`:''}</p>`:''}
    ${d.out?'<p class="meta">You are done for today. Nice work.</p>':`<form data-ck-form="${d.in?'checkout':'checkin'}">${d.in&&d.code?`<input id="ckCode" type="hidden" value="${esc(d.code)}">`:code}${err('day')}<button class="btn big" ${busy?'disabled':''}>${busy=='day'?'Sending…':d.in?'Check out':'Check in'}</button></form>`}</div>`}
function askCard(a){const t=today(),one=form.kind!='absent',l=sent().filter(x=>x.ath==a.id&&x.to>=add(t,-14)).reverse();
  return `<div class="card ck-card"><h3>Can't make it?</h3><p class="meta">Ask before practice. A coach answers and you see it here.</p>
    <form data-ck-form="absence"><div class="ck-seg" role="group" aria-label="What do you need?">${Object.entries(KIND).map(([k,n])=>`<button type="button" class="chip" data-ck-kind="${k}" aria-pressed="${form.kind==k}">${n}</button>`).join('')}</div>
    <div class="form"><div><label for="ckFrom">${one?'Day':'First day'}</label><input id="ckFrom" type="date" required min="${t}" value="${esc(form.from||t)}"></div>
      ${one?'':`<div><label for="ckTo">Last day</label><input id="ckTo" type="date" required min="${t}" value="${esc(form.to||form.from||t)}"></div>`}
      <div><label for="ckWhy">Reason</label><select id="ckWhy" required><option value="">Pick one</option>${WHY.map(w=>`<option ${w==form.reason?'selected':''}>${w}</option>`).join('')}</select></div>
      <div class="full"><label for="ckNote">Note (optional)</label><input id="ckNote" maxlength="140" value="${esc(form.note)}" placeholder="${form.kind=='late'?'Example: there by 4:15':form.kind=='early'?'Example: leaving at 4:30':'Example: back on Thursday'}"><small class="meta">Only coaches see this. Leave out medical details.</small></div>
      <div><label for="ckTeam">Team code</label><input id="ckTeam" required autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(raw('sfTeamCode'))}" placeholder="Ask your coach"></div></div>
    ${err('ask')}<button class="btn" ${busy?'disabled':''}>${busy=='ask'?'Sending…':'Send to coaches'}</button></form>
    <p class="meta">This only tells your track coaches. If you are missing school, the school still needs to hear from home.</p></div>
    ${l.length?`<div class="card ck-card"><h3>Your requests</h3><ul class="ck-mine">${l.map(x=>`<li data-st="${x.st}"><div><b>${KSAY[x.kind]}, ${span(x.from,x.to)}</b><small>${esc(x.reason)}. ${ST[x.st]||ST.new}</small></div>${x.st!='cancel'&&x.to>=t?`<button type="button" class="mini" data-ck-cancel="${esc(x.id)}" ${busy?'disabled':''}>Take back</button>`:''}</li>`).join('')}</ul>${err('mine')}</div>`:''}`}
T.addView('checkin',()=>{const a=ath(me);
  return `<section class="band ckp"><div class="wrap">${T.head('Practice check-in')}
    ${a?`<p class="ck-me"><b>${esc(nm(a))}</b><button type="button" class="mini" data-ck-me="">Not you?</button></p><div class="ck-grid">${checkCard(a)}<div>${askCard(a)}</div></div>`
      :S().athletes.length?`<div class="card ck-card"><label for="ckName">Type your first or last name</label><input id="ckName" type="search" autocomplete="off" spellcheck="false" value="${esc(q)}" placeholder="Start typing"><div id="ckNames" class="ck-names" aria-live="polite">${nameList()}</div></div>`
      :'<p class="meta">Loading the roster…</p>'}</div></section>`});
const here=()=>T.route=='checkin'&&T.render();
function readForm(){const v=(s,d)=>{const e=$(s);return e?e.value:d};if($('#ckFrom'))form={kind:form.kind,from:v('#ckFrom',''),to:v('#ckTo',''),reason:v('#ckWhy',''),note:v('#ckNote','')};const c=$('#ckTeam');if(c)raw('sfTeamCode',c.value.trim())}
async function sendDay(action){const a=ath(me),code=$('#ckCode').value.trim();if(!a||busy)return;readForm();
  const put=o=>{const m=mine();Object.keys(m).forEach(k=>{if(m[k].date!=today())delete m[k]});m[a.id]={...(m[a.id]||{}),date:today(),...o};keep(m)};
  if(!/^\d{4}$/.test(code)){msg={day:'Type the 4 numbers your coach is showing.'};here();const i=$('#ckCode');if(i)i.focus();return}
  put({code});busy='day';msg={};here();const r=await ask({action,ath:a.id,code});busy='';readForm();
  if(r.ok){put({date:r.date,in:r.in,out:r.out||''});if(action=='checkin')T.confetti()}else{msg={day:r.error};if(/code/i.test(r.error))put({code:''})}here()}
async function sendAsk(){const a=ath(me);if(!a||busy)return;readForm();const f={...form};if(f.kind!='absent'||!f.to)f.to=f.from;
  if(f.to<f.from){msg={ask:'The last day is before the first day.'};return here()}
  /* the id stays the same until it goes through, so sending twice never makes two requests */
  const req=LS.get('sfCkTry','')||newId();LS.set('sfCkTry',req);
  busy='ask';msg={};here();const r=await ask({action:'absence',ath:a.id,code:raw('sfTeamCode'),from:f.from,to:f.to,kind:f.kind,reason:f.reason,note:f.note.trim(),req});busy='';
  if(r.ok){LS.set('sfCkTry','');keepSent([...sent(),{id:req,ath:a.id,from:f.from,to:f.to,kind:f.kind,reason:f.reason,st:'new'}]);form={kind:'absent',from:'',to:'',reason:'',note:''}}else msg={ask:r.error};here()}
async function cancel(id){if(busy)return;readForm();busy='mine';msg={};here();const r=await ask({action:'absenceCancel',id});busy='';readForm();if(r.ok)keepSent(sent().map(x=>x.id==id?{...x,st:'cancel'}:x));else msg={mine:r.error};here()}
async function status(){const l=sent().filter(x=>x.st!='cancel'&&x.to>=add(today(),-14));if(!l.length||Date.now()-asked<30000)return;asked=Date.now();
  const r=await ask({action:'absenceStatus',ids:l.map(x=>x.id)});if(!r.ok||!r.st)return;let ch=false;const n=sent().map(x=>r.st[x.id]&&r.st[x.id]!=x.st?(ch=true,{...x,st:r.st[x.id]}):x);
  if(ch){keepSent(n);if(!busy){readForm();if(!T.typing())here()}}}

/* ==================== coaches: Roll call panel and #roll/requests ==================== */
let polling=false,state='',on='';
const D=d=>(P().days||{})[d]||{},open=()=>S().practice?P().asks.filter(a=>a.st=='new'&&a.to>=today()&&ath(a.ath)):[];
const okOn=(id,d,k)=>(S().practice?P().asks:[]).find(a=>String(a.ath)==String(id)&&(!k||a.kind==k)&&a.st!='no'&&a.st!='cancel'&&a.from<=d&&a.to>=d);
/* what one tap would mark: checked in = Here, approved absence = Excused. Marks a coach already made are never changed */
const fill=d=>{const day=S().roll[d]||{};return S().athletes.filter(a=>!day[a.id]).map(a=>D(d)[a.id]&&D(d)[a.id].in?[a.id,'P']:(okOn(a.id,d,'absent')||{}).st=='ok'?[a.id,'E']:null).filter(Boolean)};
const panel=d=>{if(!S().practice)return `<p class="meta">${esc(state||'Loading check-ins…')}</p>`;
  const x=Object.values(D(d)),i=x.filter(v=>v.in).length,o=x.filter(v=>v.out).length,f=fill(d),t=d==P().date;
  return `${t?`<div class="ck-code"><small>Today's code</small><b>${esc(P().code)}</b></div>`:''}<div class="ck-pt"><b>${i} checked in${i?`, ${o} checked out`:''}</b><small>${t?'Show the code at practice. Athletes type it at Training, Check in.':'From athlete check-ins.'}</small></div>
    <div class="ck-pb">${f.length?`<button type="button" class="btn" data-ck-fill>Mark ${f.length} from check-ins</button>`:''}${open().length?`<a class="btn ghost" href="#roll/requests">${open().length} ${open().length==1?'request':'requests'}</a>`:''}</div>${state?`<p class="meta">${esc(state)}</p>`:''}`};
const badge=(id,d)=>{if(!S().practice)return '';const x=D(d)[id]||{},a=okOn(id,d);
  return [x.in&&'In '+clock(x.in)+(x.out?', out '+clock(x.out):d<today()?', never checked out':''),x.sh&&`same phone as ${x.sh-1} other${x.sh>2?'s':''}`,a&&KSAY[a.kind]+(a.st=='ok'?' (excused)':' (asked)')].filter(Boolean).join(' · ')};
function paint(){const p=$('#ckPanel');if(!p||!T.COACH)return;const d=p.dataset.d;p.innerHTML=panel(d);
  document.querySelectorAll('#view [data-ck-b]').forEach(e=>{const t=badge(e.dataset.ckB,d);if(e.textContent!=t)e.textContent=t})}
const row=x=>{const a=ath(x.ath),done=x.st!='new';return `<article class="card ck-ask" data-st="${x.st}"><div><b>${esc(nm(a))}</b><span>${KSAY[x.kind]||''}, ${span(x.from,x.to)}</span><small class="meta">${esc(x.reason)}${x.note?': '+esc(x.note):''}. Asked ${fmt(T.ds(new Date(x.at)))}${done&&x.by?`. ${x.st=='ok'?'Excused':'Not excused'} by ${esc(x.by)}`:''}</small></div>
  <div class="ck-pb">${done?`<span class="tag">${x.st=='ok'?'Excused':'Not excused'}</span><button type="button" class="mini" data-ck-st="new" data-id="${esc(x.id)}">Change</button>`:`<button type="button" class="btn" data-ck-st="ok" data-id="${esc(x.id)}">Excuse</button><button type="button" class="btn ghost" data-ck-st="no" data-id="${esc(x.id)}">Don't excuse</button>`}</div></article>`};
const requests=()=>{if(!S().practice)return `<p class="meta" id="ckWait">${esc(state||'Loading requests…')}</p>`;
  const l=P().asks.filter(a=>a.st!='cancel'&&ath(a.ath)),w=l.filter(a=>a.st=='new').sort((a,b)=>a.from<b.from?-1:1),d=l.filter(a=>a.st!='new').sort((a,b)=>a.from<b.from?1:-1);
  return `${state?`<p class="meta" role="alert">${esc(state)}</p>`:''}${w.length?w.map(row).join(''):'<div class="empty"><p><b>No requests waiting.</b> When an athlete asks to miss practice, it shows up here.</p></div>'}${d.length?`<h3 class="hq-h">Answered</h3>${d.slice(0,60).map(row).join('')}`:''}`};
T.checkin={panel:d=>`<div id="ckPanel" class="card ck-panel" data-d="${esc(d)}">${panel(d)}</div>`,badge,requests,open};
const show=()=>{if(T.route=='roll'&&T.param=='requests')T.render();else paint()};
async function load(){if(polling||!T.COACH||document.hidden)return;polling=true;const pin=T.PIN,r=await ask({action:'practiceLoad',pin});polling=false;if(!T.COACH||T.PIN!==pin)return;
  const was=JSON.stringify([S().practice,state]);if(r.ok){S().practice=r.practice;state=''}else state='Check-ins did not load. '+r.error;if(JSON.stringify([S().practice,state])!=was)show()}
async function decide(id,st){const a=P().asks.find(x=>x.id==id);if(!a)return;const old=a.st;a.st=st;state='';show();
  const pin=T.PIN,r=await ask({action:'absenceDecide',pin,id,st});if(!T.COACH||T.PIN!==pin)return;if(r.ok)S().practice=r.practice;else{const b=P().asks.find(x=>x.id==id);if(b)b.st=old;state='Not saved. '+r.error}
  /* roll was already taken: an excused absence should not keep counting against the athlete */
  if(r.ok&&st=='ok'&&a.kind=='absent'){let n=0;Object.keys(S().roll).forEach(d=>{if(d>=a.from&&d<=a.to&&S().roll[d][a.ath]=='A'){S().roll[d][a.ath]='E';n++}});if(n)T.save()}
  show()}
setInterval(()=>{if(T.route=='roll'&&T.COACH&&(!T.param||T.param=='requests'))load()},20000);

/* ---------- events ---------- */
const view=$('#view');
view.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if('ckMe' in d){me=d.ckMe;q='';msg={};LS.set('sfMtAth',me);T.render();const i=$('#ckName');if(i)i.focus()}
  else if(d.ckKind){readForm();form.kind=d.ckKind;T.render()}
  else if(d.ckCancel)cancel(d.ckCancel);
  else if(!T.COACH)return;
  else if(d.ckSt)decide(d.id,d.ckSt);
  else if('ckFill' in d){T.roll.mark(fill($('#ckPanel').dataset.d));paint()}
  else if(d.hqMark||'hqRest' in d||'hqUndo' in d)setTimeout(paint)});
view.addEventListener('input',e=>{if(e.target.id=='ckName'){q=e.target.value;$('#ckNames').innerHTML=nameList()}});
document.addEventListener('submit',e=>{const f=e.target.dataset&&e.target.dataset.ckForm;if(!f)return;e.preventDefault();e.stopPropagation();f=='absence'?sendAsk():sendDay(f)},true);
T.after((r,p)=>{if(r=='checkin'){me=LS.get('sfMtAth','')||me;status()}else msg={};
  const k=T.COACH&&r=='roll'&&(!p||p=='requests')?p||'call':'';if(k&&k!=on)load();on=k; /* fresh every time a coach opens it */
  if(r=='practice'){const h=$('#view .hq-acts');if(h&&!T.COACH)h.insertAdjacentHTML('afterbegin','<a class="btn" href="#checkin">Check in</a><a class="btn ghost" href="#checkin">Can\'t make it?</a>')}});
})();
