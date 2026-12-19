/* mod_lineup: coach meet lineup tool, page #entries (see README.md).
   Entries: TT.S.entries[meetId][athleteId]=[eventKeys]. Relay order: TT.S.entries[meetId]._relays[M|F][eventKey]={legs:[id|null x4],alt:[ids]}.
   Keys starting with "_" are never athletes. A leg always has its relay in the athlete's event list; an alternate does not. */
(()=>{
const {esc,fmt,EVENTS,LIMIT,LEVELS,GROUPS,FIELD}=TT;
const RELAYS=['4x100','4x200','4x400','MED'],isRelay=k=>RELAYS.includes(k);
/* open event for each relay, how to convert a nearby event when that is missing, and seconds saved per running start */
const RB={'4x100':{ev:'100',alt:['200',v=>v/2.05],gain:.7},'4x200':{ev:'200',alt:['100',v=>v*2.07],gain:.8},'4x400':{ev:'400',gain:.6},'800':{ev:'800',gain:.5}};
/* the sprint medley has a different distance on each leg */
const MED={M:['200','200','400','800'],F:['100','100','200','400']},BY={'100':RB['4x100'],'200':RB['4x200'],'400':RB['4x400'],'800':RB['800']};
const legRB=(g,k,i)=>k=='MED'?BY[MED[g][i??2]]:RB[k];           /* no leg given = an alternate, ranked by leg 3 */
const rname=k=>k=='MED'?'sprint medley':k,legM=(g,k,i)=>k=='MED'?MED[g][i]+' m':'';
const title=(g,k)=>k=='MED'?esc(label(g,k)):k;
const TABS=[['event','By event'],['athlete','By athlete'],['grid','Grid'],['relay','Relays'],['checks','Checks'],['score','Score'],['signups','Sign-ups and send']];
const st={tab:'event',q:'',grp:'',lvl:'',only:false,sel:null,lv:'4A',x:0,y:0,hist:[],param:'',dlg:null,opt:{maxE:3,maxA:4,relays:true,keep:true,lvl:'',abs:true}};
const $=s=>document.querySelector(s),clone=o=>o===undefined?undefined:JSON.parse(JSON.stringify(o));
const plural=(n,w,p)=>n+' '+(n==1?w:(p||w+'s'));
const ord=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');

/* ---------- data ---------- */
const meets=()=>TT.S.meets.slice().sort((a,b)=>a.date<b.date?-1:1);
function meet(){const l=meets();return l.find(m=>m.id==TT.ui.meet)||l.find(m=>m.date>=TT.TODAY)||l[l.length-1]}
const ath=id=>TT.S.athletes.find(a=>a.id==id);
const team=g=>TT.S.athletes.filter(a=>a.g==g).sort((p,q)=>p.last.localeCompare(q.last)||p.first.localeCompare(q.first));
const nm=a=>a.first+' '+a.last;
const EN=mid=>TT.S.entries[mid]||{};
const evs=(m,a)=>EN(m.id)[a.id]||[];
const label=(g,k)=>TT.evName(g,k);
const better=(k,a,b)=>FIELD.has(k)?a>b:a<b;
const byMark=k=>(p,q)=>!p.p!=!q.p?(p.p?-1:1):p.p&&p.p.val!=q.p.val?(better(k,p.p.val,q.p.val)?-1:1):p.a.last.localeCompare(q.a.last);
/* athletes in an event, best mark first */
const seeded=(m,g,k)=>TT.S.athletes.filter(a=>a.g==g&&evs(m,a).includes(k)).map(a=>({a,p:isRelay(k)?null:TT.pr(a,k)})).sort(byMark(k));
/* marks from two or more school years ago get a note, since they may not show current form */
const old=(a,p)=>p&&p.grade&&p.grade<a.grade-1?`<small class="ln-old">from ${ord(p.grade)} grade</small>`:'';
const absent=()=>new Map(TT.missing().map(x=>[x.a.id,x.streak>=2?`missed the last ${x.streak} practices`:`missed ${x.recent} of the last 10 practices`]));
const asked=(m,a,k)=>{const x=((TT.S.signups||{})[m.id]||{})[a.id];return !!(x&&x.st!='no'&&(x.ev||[]).includes(k))};
function relay(m,g,k){
  const r=((EN(m.id)._relays||{})[g]||{})[k]||{},ok=id=>{const a=id&&ath(id);return a&&a.g==g};
  const legs=[0,1,2,3].map(i=>{const id=(r.legs||[])[i];return ok(id)&&(EN(m.id)[id]||[]).includes(k)?id:null});
  const pool=TT.S.athletes.filter(a=>a.g==g&&evs(m,a).includes(k)&&!legs.includes(a.id)).map(a=>a.id);
  return {legs,alt:(r.alt||[]).filter(id=>ok(id)&&!legs.includes(id)&&!pool.includes(id)),pool}}
function legTime(a,k,i){const b=legRB(a.g,k,i);let p=TT.pr(a,b.ev);if(p)return {val:p.val,txt:`${p.mark} in the ${b.ev}`};
  if(b.alt&&(p=TT.pr(a,b.alt[0])))return {val:b.alt[1](p.val),txt:`${p.mark} in the ${b.alt[0]}`,conv:true};return null}
const clock=(s,d=1)=>{const t=Math.round(s*10**d)/10**d,m=Math.floor(t/60);return m?m+':'+(t-m*60).toFixed(d).padStart(d?3+d:2,'0'):t.toFixed(d)};
function estimate(k,legs){const t=legs.map((id,i)=>id&&ath(id)?legTime(ath(id),k,i):null),miss=t.filter(x=>!x).length;
  return miss?{miss}:{val:t.reduce((s,x,i)=>s+x.val-(i?legRB(ath(legs[i]).g,k,i).gain:0),0),conv:t.some(x=>x.conv)}}
/* "45' 3\"" to inches, "2:01.33" to seconds */
function parseMark(k,s){s=String(s||'');if(FIELD.has(k)){const f=s.match(/(\d+)\s*'\s*([\d.]+)?/);return f?+f[1]*12+(+f[2]||0):NaN}
  const t=s.match(/(?:(\d+):)?(\d+(?:\.\d+)?)/);return t?(+t[1]||0)*60+ +t[2]:NaN}
function listRows(lv,g,k){const L=(((TT.S.rankings||{})[lv]||{})[g=='M'?'m':'f'])||[],e=L.find(x=>x.e==TT.anetEv(g,k));
  return e?e.rows.map(r=>({team:r[3],us:TT.isUs(r),val:parseMark(k,r[5])})).filter(r=>r.val>0):[]}
const rivals=(lv,g,k)=>listRows(lv,g,k).filter(r=>!r.us);

/* ---------- saving with undo ---------- */
function commit(m,text,fn){
  const S=TT.S,E=S.entries[m.id]||(S.entries[m.id]={}),before=clone(E);fn(E);
  Object.keys(E).forEach(k=>{if(Array.isArray(E[k])&&!E[k].length)delete E[k]});
  const diff=[...new Set([...Object.keys(before),...Object.keys(E)])].filter(k=>JSON.stringify(before[k])!=JSON.stringify(E[k])).map(k=>[k,before[k]]);
  if(!diff.length)return false;
  st.hist.push({mid:m.id,text,diff});if(st.hist.length>30)st.hist.shift();
  TT.save();if(text)toast(text,true);return true}
function undo(){const h=st.hist.pop();if(!h)return;const E=TT.S.entries[h.mid]||(TT.S.entries[h.mid]={});
  h.diff.forEach(([k,v])=>{if(v===undefined)delete E[k];else E[k]=clone(v)});TT.save();TT.ui.meet=h.mid;toast('Undone: '+h.text);if(st.dlg)drawDlg();paint()}
const rel=(E,g,k)=>{const R=E._relays||(E._relays={}),G=R[g]||(R[g]={});return G[k]||(G[k]={legs:[null,null,null,null],alt:[]})};
/* write cleaned-up relay order into E so stale ids never come back */
function setRelay(E,m,g,k,fn){const c=relay(m,g,k),r=rel(E,g,k);r.legs=c.legs.slice();r.alt=c.alt.slice();fn(r,c.pool)}
const drop=(E,id,k)=>{if(E[id])E[id]=E[id].filter(x=>x!=k)};
const put=(E,id,k)=>{const l=E[id]||(E[id]=[]);if(!l.includes(k))l.push(k)};
function toggle(m,a,k){const mine=evs(m,a),on=mine.includes(k);
  if(!on&&mine.length>=LIMIT){toast(`${nm(a)} is already in ${mine.length} events. Take one out first.`);return false}
  commit(m,`${nm(a)} ${on?'out of':'added to'} ${label(a.g,k)}`,E=>{
    if(isRelay(k))setRelay(E,m,a.g,k,r=>{if(on)r.legs=r.legs.map(x=>x==a.id?null:x);else{const i=openLeg(a,k,r.legs);r.alt=r.alt.filter(x=>x!=a.id);if(i>=0)r.legs[i]=a.id}});
    on?drop(E,a.id,k):put(E,a.id,k)});return true}
function setLeg(m,g,k,i,id){const a=ath(id),has=evs(m,a).includes(k);
  if(!has&&evs(m,a).length>=LIMIT){toast(`${nm(a)} is already in ${evs(m,a).length} events. Take one out first.`);return false}
  commit(m,`${nm(a)} runs leg ${i+1} of the ${rname(k)}`,E=>setRelay(E,m,g,k,r=>{const j=r.legs.indexOf(id),was=r.legs[i];
    if(j>=0)r.legs[j]=was;else if(was)drop(E,was,k);r.legs[i]=id;r.alt=r.alt.filter(x=>x!=id);put(E,id,k)}));return true}

/* ---------- relay suggestion ---------- */
const relCount=(list,k)=>list.filter(x=>isRelay(x)&&x!=k).length;
/* order from fastest to slowest: second fastest starts, fastest finishes */
const runOrder=l=>[l[1],l[2],l[3],l[0]];
function pickLegs(g,k,get,o={}){const ab=o.abs===false?new Map():absent();
  return team(g).filter(a=>(!o.lvl||a.level==o.lvl)&&!ab.has(a.id)).map(a=>({a,t:legTime(a,k),l:get(a.id)||[]}))
    .filter(x=>x.t&&(x.l.includes(k)||(x.l.length<(o.maxA||LIMIT)&&relCount(x.l,k)<2))).sort((p,q)=>p.t.val-q.t.val)}
const LONG=['800','1600','3200'],longN=l=>l.filter(x=>LONG.includes(x)).length;
/* open leg for this runner: the one where fewest teammates are faster */
function openLeg(a,k,legs){const o=[0,1,2,3].filter(i=>!legs[i]);if(k!='MED'||o.length<2)return o.length?o[0]:-1;
  const rank=i=>{const t=legTime(a,k,i);return t?team(a.g).filter(b=>{const u=legTime(b,k,i);return u&&u.val<t.val}).length:999};
  return o.reduce((p,i)=>rank(i)<rank(p)?i:p)}
/* medley: the four free runners with the lowest total, each at the distance of their leg. r keeps legs and runners already entered */
function medTeam(g,get,o={},r={legs:[null,null,null,null],pool:[]}){const ab=o.abs===false?new Map():absent();
  const C=team(g).filter(a=>{if(r.legs.includes(a.id))return false;if(r.pool.includes(a.id))return true;const l=get(a.id)||[];
    return (!o.lvl||a.level==o.lvl)&&!ab.has(a.id)&&(l.includes('MED')||(l.length<(o.maxA||LIMIT)&&relCount(l,'MED')<2))});
  const open=[0,1,2,3].filter(i=>!r.legs[i]),opts=open.map(i=>C.map(a=>({a,i,t:legTime(a,'MED',i),inn:r.pool.includes(a.id)}))
    .filter(x=>x.inn||(x.t&&!(MED[g][i]=='800'&&longN(get(x.a.id)||[])>=2))).map(x=>({...x,c:(x.t?x.t.val:900)-(x.inn?5000:0)})).sort((p,q)=>p.c-q.c).slice(0,4));
  let best=null;(function go(n,cost,sel){if(n==open.length){if(!best||cost<best.cost)best={cost,sel};return}
    opts[n].forEach(x=>{if(!sel.some(y=>y.a==x.a))go(n+1,cost+x.c,[...sel,x])})})(0,0,[]);
  if(!best)return null;const s=best.sel,x=s.find(x=>x.i==0),y=s.find(x=>x.i==1);
  if(x&&y&&x.t&&y.t&&x.t.val<y.t.val){x.i=1;y.i=0} /* two legs of the same distance: second fastest starts */
  const used=s.map(x=>x.a);return {sel:s,alt:C.filter(a=>!used.includes(a)).map(a=>({a,t:legTime(a,'MED')})).filter(x=>x.t).sort((p,q)=>p.t.val-q.t.val).slice(0,2).map(x=>x.a.id)}}
function suggestRelay(m,g,k){
  if(k=='MED'){const s=medTeam(g,id=>EN(m.id)[id]);
    if(!s){toast(`Not enough free runners with a ${[...new Set(MED[g])].join(', ').replace(/, (\d+)$/,' or $1')} time. Add legs by hand.`);return}
    commit(m,'Suggested four for the sprint medley',E=>setRelay(E,m,g,k,(r,pool)=>{[...r.legs,...pool].forEach(id=>id&&drop(E,id,k));
      s.sel.forEach(x=>{r.legs[x.i]=x.a.id;put(E,x.a.id,k)});r.alt=s.alt}));paint();return}const l=pickLegs(g,k,id=>EN(m.id)[id]);
  if(l.length<4){toast(`Only ${plural(l.length,'runner')} free with a time for this relay. Add legs by hand.`);return}
  commit(m,`Suggested four for the ${k}`,E=>setRelay(E,m,g,k,(r,pool)=>{[...r.legs,...pool].forEach(id=>id&&drop(E,id,k));
    r.legs=runOrder(l.slice(0,4).map(x=>x.a.id));r.legs.forEach(id=>put(E,id,k));r.alt=l.slice(4,6).map(x=>x.a.id)}));paint()}

/* ---------- suggest a lineup ---------- */
/* strength = how close a mark is to 8th place (the last scoring place) on the 4A list. Throws and jumps spread out more than
   running times, so their gap counts for less. Without rankings, the best mark on the team is the yardstick. */
const WT=k=>['SP','DT','JT'].includes(k)?.3:['LJ','TJ','PV','HJ'].includes(k)?.5:/H$/.test(k)?.7:1;
function plan(m,g,o){
  const cur=EN(m.id),L={},items=[],T=team(g),ab=o.abs?absent():new Map();
  T.forEach(a=>L[a.id]=o.keep?(cur[a.id]||[]).slice():[]);
  const pool=T.filter(a=>(!o.lvl||a.level==o.lvl)&&!ab.has(a.id)),noMarks=[],short=[];
  let far=o.keep&&g=='M'?relay(m,g,'MED').legs[3]:null; /* the boys' medley ends with an 800, which counts as a long race */
  if(o.relays)['4x100','4x400','MED','4x200'].forEach(k=>{
    const r=o.keep?relay(m,g,k):{legs:[null,null,null,null],pool:[]},have=[...r.legs.filter(Boolean),...r.pool];if(have.length>=4)return;
    if(k=='MED'){const s=medTeam(g,id=>L[id],o,r);if(!s){short.push(label(g,k));return}
      s.sel.forEach(x=>{const id=x.a.id;if(!L[id].includes(k))L[id].push(k);if(MED[g][x.i]=='800')far=id;const n=x.t?team(g).filter(b=>{const u=legTime(b,k,x.i);return u&&u.val<x.t.val}).length+1:0;
        items.push({id,k,leg:x.i,mark:x.t?x.t.txt:'No time',why:`Leg ${x.i+1}, ${legM(g,k,x.i)}. ${x.inn?'Already entered, this gives them a leg.':`${n==1?'Fastest':ord(n)+' fastest'} on the team at that distance.`}`})});return}
    const l=pickLegs(g,k,id=>L[id],{lvl:o.lvl,abs:o.abs,maxA:o.maxA}).filter(x=>!have.includes(x.a.id)).slice(0,4-have.length);
    if(l.length+have.length<4){short.push(label(g,k));return}
    const order=have.length?l.map(x=>x.a.id):runOrder(l.map(x=>x.a.id));let n=0;
    const legs=r.legs.map(id=>id||(r.pool[0]?r.pool.shift():order[n++]));
    order.forEach(id=>{const x=l.find(y=>y.a.id==id);L[id].push(k);items.push({id,k,leg:legs.indexOf(id),mark:x.t.txt,why:`Leg ${legs.indexOf(id)+1}. ${ord(l.indexOf(x)+1+have.length)} fastest runner free for it.`})})});
  const cand=[],n={};
  EVENTS[g].filter(e=>e[2]!='Relays').forEach(([k])=>{n[k]=T.filter(a=>L[a.id].includes(k)).length;
    const all=T.map(a=>({a,p:TT.pr(a,k)})).filter(x=>x.p).sort(byMark(k));if(!all.length){noMarks.push(label(g,k));return}
    const riv=rivals('4A',g,k).sort((x,y)=>better(k,x.val,y.val)?-1:1),ref=riv.length?riv[Math.min(7,riv.length-1)].val:all[0].p.val;
    all.forEach((x,i)=>{const ratio=FIELD.has(k)?x.p.val/ref:ref/x.p.val,place=riv.filter(r=>!better(k,x.p.val,r.val)).length+1;
      const gap=Math.abs(1-x.p.val/ref)*100;
      cand.push({id:x.a.id,a:x.a,k,s:1-(1-ratio)*WT(k),mark:x.p.mark,why:`${i?ord(i+1)+' best':'Best'} mark on the team. `+(!riv.length?'':place<=8?`About ${ord(place)} on the 4A list.`:`${gap.toFixed(gap<10?1:0)}% off 8th in 4A.`)})})});
  cand.sort((p,q)=>q.s-p.s).forEach(c=>{const l=L[c.id];
    if(!pool.includes(c.a)||l.includes(c.k)||l.length>=Math.min(LIMIT,o.maxA)||n[c.k]>=o.maxE||(LONG.includes(c.k)&&longN(l)+(far==c.id)>=2))return;
    l.push(c.k);n[c.k]++;items.push(c)});
  return {items,noMarks,short,out:T.filter(a=>ab.has(a.id)).length}}
function applyPlan(m,g,o,p,skip){const go=p.items.filter(x=>!skip.has(x.id+'|'+x.k));if(!go.length&&o.keep)return;
  commit(m,`Suggested lineup applied, ${plural(go.length,'entry','entries')}`,E=>{
    if(!o.keep){team(g).forEach(a=>delete E[a.id]);if(E._relays)delete E._relays[g]}
    RELAYS.forEach(k=>{const l=go.filter(x=>x.k==k);if(!l.length)return;setRelay(E,m,g,k,(r,pool)=>{l.forEach(x=>{if(!r.legs[x.leg])r.legs[x.leg]=x.id;put(E,x.id,k)});pool.forEach(id=>{const i=r.legs.indexOf(null);if(i>=0&&!r.legs.includes(id))r.legs[i]=id})})});
    go.forEach(x=>put(E,x.id,x.k))})}

/* ---------- checks ---------- */
function checks(m){
  const ab=absent(),A=TT.S.athletes,inn=A.filter(a=>evs(m,a).length),out=[],gl=g=>g=='M'?'Boys':'Girls';
  const add=(sev,t,help,items,ok)=>out.push({sev:items.length?sev:'ok',t,help:items.length?help:ok,items});
  const who=(a,x)=>({cmd:'openath|'+a.id,t:nm(a),x});
  add('bad','Over 4 events','Idaho allows four events each, relays included. Tap a name to take one out.',inn.filter(a=>evs(m,a).length>LIMIT).map(a=>who(a,evs(m,a).length+' events')),'Everyone is at 4 events or fewer.');
  const rl=[];['M','F'].forEach(g=>RELAYS.forEach(k=>{const r=relay(m,g,k),n=r.legs.filter(Boolean).length+r.pool.length;if(!n)return;const c={cmd:'openrelay|'+g+'|'+k,t:gl(g)+' '+rname(k)};
    if(n!=4)rl.push({...c,x:n<4?`${n} of 4`:`${n} entered`});else if(r.legs.includes(null))rl.push({...c,x:'legs not set'})}));
  add('bad','Relay teams','Each relay needs exactly four runners with a leg. Tap one to fix it.',rl,'Every relay you started has four runners.');
  const nomark=[];inn.forEach(a=>evs(m,a).forEach(k=>{if(!isRelay(k)&&!TT.pr(a,k))nomark.push(who(a,label(a.g,k)))}));
  add('warn','No mark in the event','Fine for a first try. Meets may seed them last.',nomark,'Every entered athlete has a mark in their events.');
  add('warn','Not matched on athletic.net','These athletes have to be found by hand when entries are sent.',inn.filter(a=>!a.anetId).map(a=>who(a,plural(evs(m,a).length,'event'))),'Everyone entered is matched.');
  const al=inn.filter(a=>ab.has(a.id)).map(a=>who(a,ab.get(a.id)));
  ['M','F'].forEach(g=>RELAYS.forEach(k=>relay(m,g,k).alt.forEach(id=>{if(ab.has(id)&&!inn.some(a=>a.id==id))al.push({...who(ath(id),'alternate, '+ab.get(id))})})));
  add('warn','Absent lately','From the daily roll. Check with them before you enter them.',al,'Nobody entered has been missing practice.');
  const sent=m.push&&m.push.status=='sent',d=m.regEnd?new Date(m.regEnd):null,due=d&&d.toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}),left=d?(d-Date.now())/864e5:0;
  const go=[{cmd:'tab|signups',t:'Open send to athletic.net',x:''}];
  if(sent)add('bad','Entry deadline','',[],'Entries are saved on athletic.net. If you changed anything since, send them again.');
  else if(!d)add('warn','Entry deadline','No deadline is listed for this meet. Look it up on the meet page, then send your entries.',go);
  else if(left<0)add('bad','Entry deadline',`Entries closed ${due} and these are not saved on athletic.net yet.`,go);
  else add(left<3?'bad':'warn','Entry deadline',`Due ${due}, ${left<1?'less than a day':plural(Math.floor(left),'day')} left. Not saved on athletic.net yet.`,go);
  return {list:out,entered:inn.length,n:out.slice(0,-1).reduce((s,c)=>s+(c.sev=='ok'?0:1),0)+(out[out.length-1].sev=='bad'?1:0)}}

/* ---------- score projection ---------- */
function project(m,g,lv){
  const teams={},add=(t,p,us)=>{const x=teams[t]||(teams[t]={n:t,pts:0,us});x.pts+=p},rows=[];add('South Fremont',0,true);
  EVENTS[g].forEach(([k,n])=>{let ours;
    if(isRelay(k)){const r=relay(m,g,k),e=r.legs.includes(null)?null:estimate(k,r.legs);ours=e&&e.val?[{us:true,val:e.val,who:'Relay',mark:'about '+clock(e.val)}]:[]}
    else ours=seeded(m,g,k).filter(x=>x.p).map(x=>({us:true,val:x.p.val,who:nm(x.a),mark:x.p.mark}));
    const riv=rivals(lv,g,k);if(!riv.length)return;
    const all=[...riv,...ours].sort((a,b)=>a.val==b.val?(a.us?1:-1):better(k,a.val,b.val)?-1:1);
    all.slice(0,8).forEach((x,i)=>add(x.us?'South Fremont':x.team,TT.PTS[i],x.us));
    if(ours.length)rows.push({n,k,pts:ours.reduce((s,x)=>s+(TT.PTS[all.indexOf(x)]||0),0),who:ours.map(x=>({...x,place:all.indexOf(x)+1}))})});
  return {teams:Object.values(teams).sort((a,b)=>b.pts-a.pts),rows}}

/* ---------- page ---------- */
const btn=(cmd,t,c='mini',x='')=>`<button type="button" class="${c}" data-ln="${esc(cmd)}" ${x}>${t}</button>`;
const pips=n=>`<span class="ln-pips${n>LIMIT?' over':n==LIMIT?' full':''}" role="img" aria-label="${n} of ${LIMIT} events">${[0,1,2,3].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}<b>${n>LIMIT?n+' of 4, over':n+' of 4'}</b></span>`;
const meta=a=>`${esc(LEVELS[a.level]||a.level||'')} · ${esc(a.grade||'')}`;
const addMeet=o=>`<details class="add" ${o?'open':''}><summary>Add a meet</summary><div class="card"><form class="form" id="meetForm"><div><label for="mN">Meet name</label><input id="mN" required></div><div><label for="mD">Date</label><input id="mD" type="date" required></div><div><label for="mL">Location</label><input id="mL"></div><div><button class="btn">Add meet</button></div></form></div></details>`;
function tabsHtml(m){const c=checks(m),nw=Object.values((TT.S.signups||{})[m.id]||{}).filter(x=>x.st=='new').length;
  return TABS.map(([k,n])=>{const b=k=='checks'&&c.entered?c.n:k=='signups'?nw:0;return `<button type="button" role="tab" id="lnT-${k}" aria-controls="lnBody" aria-selected="${st.tab==k}" tabindex="${st.tab==k?0:-1}" data-ln="tab|${k}">${n}${b?`<span class="ln-badge">${b}<span class="ln-sr"> ${k=='checks'?'to look at':'new'}</span></span>`:''}</button>`}).join('')}
function barHtml(m){const g=TT.ui.g,T=team(g),inn=T.filter(a=>evs(m,a).length),n=inn.reduce((s,a)=>s+evs(m,a).length,0),over=inn.filter(a=>evs(m,a).length>LIMIT).length;
  return `<span><b>${n}</b> ${n==1?'entry':'entries'}</span><span><b>${inn.length}</b> of ${T.length} ${g=='M'?'boys':'girls'} entered</span>${over?`<span class="ln-bad"><b>${over}</b> over 4 events</span>`:n?'<span class="ln-good">All within 4 events</span>':''}`}
function filters(){return `<div class="ln-filter"><input type="search" id="lnQ" data-lnq placeholder="Find an athlete" aria-label="Find an athlete" value="${esc(st.q)}" autocomplete="off">
  <select data-lnf="grp" aria-label="Event group"><option value="">All groups</option>${Object.keys(GROUPS).map(x=>`<option ${st.grp==x?'selected':''}>${x}</option>`).join('')}</select>
  <select data-lnf="lvl" aria-label="Level"><option value="">All levels</option>${Object.entries(LEVELS).map(([k,n])=>`<option value="${k}" ${st.lvl==k?'selected':''}>${n}</option>`).join('')}</select>
  ${btn('only','Only entered','chip',`aria-pressed="${st.only}"`)}</div>`}
const rowAttr=a=>`data-lnr="${esc(a.id)}" data-n="${esc(nm(a).toLowerCase())}" data-g="${esc(a.group)}" data-l="${esc(a.level)}"`;
function filter(){const m=meet(),q=st.q.trim().toLowerCase();let n=0;
  document.querySelectorAll('#lnBody [data-lnr]').forEach(r=>{const a=r.dataset,ok=(!q||a.n.includes(q))&&(!st.grp||a.g==st.grp)&&(!st.lvl||a.l==st.lvl)&&(!st.only||(EN(m.id)[a.lnr]||[]).length>0);r.hidden=!ok;n+=ok});
  const e=$('#lnNone');if(e)e.hidden=n>0}
const none='<p id="lnNone" class="ln-empty" hidden>Nobody matches. Clear the search or the filters.</p>';
const B={
  event(m,g){const E=EN(m.id);
    const any=team(g).some(a=>evs(m,a).length);
    return (any?'':`<div class="card ln-start"><div><h3>No ${g=='M'?'boys':'girls'} entered yet</h3><p class="meta">Let the site fill a first draft from everyone's best marks, then change what you like. Or tap Add on any event.</p></div>${btn('suggest','Suggest a lineup','btn')}</div>`)+
    ['Running','Relays','Field'].map(h=>`<h3 class="ln-h">${h}</h3><div class="ln-cards">${EVENTS[g].filter(e=>e[2]==h).map(([k,n])=>{
      if(h=='Relays'){const r=relay(m,g,k),c=r.legs.filter(Boolean).length+r.pool.length;
        return `<section class="card ln-ev"><header><h4>${esc(n)}</h4><span class="ln-n${c&&c!=4?' bad':''}">${c} of 4</span>${btn('openrelay|'+g+'|'+k,c?'Edit':'Build','mini',`aria-label="${c?'Edit':'Build'} ${esc(n)}"`)}</header>
          <ol>${c?r.legs.map((id,i)=>`<li><i>${i+1}</i><span>${id?esc(nm(ath(id))):'<em>Open leg</em>'}</span>${k=='MED'?`<span class="ln-dist">${legM(g,k,i)}</span>`:''}</li>`).join('')+r.pool.map(id=>`<li><i>?</i><span>${esc(nm(ath(id)))} <small class="meta">no leg yet</small></span></li>`).join(''):'<li class="ln-nobody">No team yet</li>'}</ol></section>`}
      const l=seeded(m,g,k);
      return `<section class="card ln-ev"><header><h4>${esc(n)}</h4><span class="ln-n">${l.length}</span>${btn('pick|'+k,'Add','mini',`aria-label="Add to ${esc(n)}"`)}</header>
        <ol>${l.map(({a,p},i)=>`<li><i>${i+1}</i><button type="button" class="ln-name" data-ln="openath|${esc(a.id)}">${esc(nm(a))}<small>${esc(a.level)} · ${esc(a.grade)} · ${(E[a.id]||[]).length} of 4</small></button><span class="ln-mk">${p?esc(p.mark):'<em>No mark</em>'}${old(a,p)}</span>${btn('tog|'+a.id+'|'+k,'×','x',`aria-label="Take ${esc(nm(a))} out of ${esc(n)}"`)}</li>`).join('')||'<li class="ln-nobody">No one yet</li>'}</ol></section>`}).join('')}</div>`).join('')},
  athlete(m,g){return filters()+`<div class="ln-people">${team(g).map(a=>{const l=evs(m,a);return `<button type="button" class="card ln-person" ${rowAttr(a)} data-ln="openath|${esc(a.id)}"><span class="ln-pn"><b>${esc(nm(a))}</b><small>${meta(a)} · ${esc(a.group)}</small></span>${pips(l.length)}<span class="ln-tags">${l.map(k=>`<span class="tag">${esc(label(g,k))}</span>`).join('')||'<small class="meta">Tap to pick events</small>'}</span></button>`}).join('')}</div>${none}`},
  grid(m,g){const ev=EVENTS[g],T=team(g);
    return filters()+`<div class="scroll ln-scroll" id="lnScroll" tabindex="0" aria-label="Entry grid, scrolls both ways"><table class="ln-grid"><thead><tr><th class="nm" scope="col">Athlete</th><th scope="col">Events</th>${ev.map((e,i)=>`<th scope="col" class="${i&&ev[i-1][2]!=e[2]?'sep':''}" title="${esc(e[1])}">${e[0]}</th>`).join('')}</tr></thead>
    <tbody>${T.map(a=>{const l=evs(m,a);return `<tr ${rowAttr(a)}><th class="nm" scope="row"><button type="button" class="ln-name" data-ln="openath|${esc(a.id)}">${esc(nm(a))}<small>${esc(a.level)} · ${esc(a.grade)}</small></button></th><td data-lnc>${cnt(l.length)}</td>${ev.map((e,i)=>{const p=isRelay(e[0])?null:TT.pr(a,e[0]),on=l.includes(e[0]);return `<td class="${i&&ev[i-1][2]!=e[2]?'sep':''}"><button type="button" class="ln-cell" data-ln="cell|${esc(a.id)}|${e[0]}" aria-pressed="${on}" aria-label="${esc(nm(a))}, ${esc(e[1])}${p?', best '+esc(p.mark):''}"><b>✓</b><small>${p?esc(p.mark):''}</small></button></td>`}).join('')}</tr>`}).join('')}</tbody>
    <tfoot><tr>${foot(m,g)}</tr></tfoot></table></div>${none}<p class="note">Small numbers are best marks. Tap a box to enter or take out. Nobody can go past 4 events, relays included. MED is the sprint medley relay, run in 5A and below.</p>`},
  relay(m,g){const ab=absent();
    return `<p class="meta ln-lead">Tap a leg, then tap another to swap them, or drag the handle. Suggested teams put the second fastest first and the fastest last. In the sprint medley each runner gets the distance that makes the team fastest.</p><div class="ln-relays">${RELAYS.map(k=>{
      const r=relay(m,g,k),n=r.legs.filter(Boolean).length,e=estimate(k,r.legs),w=[];
      const all=[...r.legs.filter(Boolean),...r.pool];all.forEach(id=>{const a=ath(id),l=evs(m,a),o=l.filter(x=>isRelay(x)&&x!=k);
        if(l.length>LIMIT)w.push(`${nm(a)} is in ${l.length} events, over the limit of 4.`);if(o.length)w.push(`${nm(a)} also runs the ${o.map(rname).join(' and ')}.`);if(ab.has(id))w.push(`${nm(a)} ${ab.get(id)}.`)});
      r.alt.forEach(id=>{const a=ath(id);if(evs(m,a).length>=LIMIT)w.push(`${nm(a)} is an alternate but already has 4 events.`)});
      if(all.length>4)w.unshift(`${all.length} are entered. Only four can run.`);
      return `<section class="card ln-relay" data-lnk="${k}"><header><h3>${title(g,k)}</h3>${n==4?`<span class="ln-est">${e.val?`<b>${clock(e.val)}</b> estimate`:`No estimate, ${plural(e.miss,'runner')} without a time`}</span>`:`<span class="ln-n${all.length?' bad':''}">${n} of 4</span>`}</header>
      <ol class="ln-legs">${r.legs.map((id,i)=>{const a=id&&ath(id),t=a&&legTime(a,k,i),s=st.sel&&st.sel.k==k&&st.sel.i==i;
        return `<li data-lni="${i}" class="${s?'sel':''}"><button type="button" class="ln-grip" data-lndrag="${k}|${i}" aria-label="Move leg ${i+1}. Use the up and down arrow keys." ${a?'':'disabled'}><svg width="14" height="20" viewBox="0 0 14 20" aria-hidden="true" fill="currentColor"><circle cx="4" cy="4" r="1.8"/><circle cx="10" cy="4" r="1.8"/><circle cx="4" cy="10" r="1.8"/><circle cx="10" cy="10" r="1.8"/><circle cx="4" cy="16" r="1.8"/><circle cx="10" cy="16" r="1.8"/></svg></button>
        <button type="button" class="ln-leg${a?'':' ln-open'}" data-ln="leg|${k}|${i}" ${a?`aria-pressed="${!!s}"`:''}><i>${i+1}</i><span>${a?esc(nm(a)):'Choose a runner'}<small>${k=='MED'?`<b class="ln-dist">${legM(g,k,i)}</b> `:''}${a?(t?esc(t.txt):(k=='MED'?`No ${legM(g,k,i)} time`:'No open time')):i==3?'Runs last':i?'':'Starts'}</small></span></button>
        ${s?`<span class="ln-legact">${btn(`pickleg|${k}|${i}`,'Change')}${btn(`legout|${k}|${i}`,'Take out')}</span>`:''}</li>`}).join('')}</ol>
      ${r.pool.length?`<div class="ln-pool"><b>Entered, no leg yet</b>${r.pool.map(id=>btn(`poolin|${k}|${id}`,esc(nm(ath(id))),'mini',`title="Give a leg"`)).join('')}</div>`:''}
      <div class="ln-pool"><b>Alternates</b>${r.alt.map(id=>btn(`altout|${k}|${id}`,esc(nm(ath(id)))+' ×','mini',`aria-label="Remove alternate ${esc(nm(ath(id)))}"`)).join('')}${btn(`pickalt|${k}`,'Add')}</div>
      ${w.length?`<ul class="ln-warn">${w.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
      <footer>${btn(`relsug|${k}`,all.length?'Suggest again':'Suggest four','btn')}${all.length?btn(`relclr|${k}`,'Clear','mini'):''}</footer></section>`}).join('')}</div>
    <p class="note">Times are estimates, not results: the four open times added up, minus a little for each running start (0.5 to 0.8 seconds). The sprint medley adds each leg at its own distance, and Idaho runs it in 5A and below. Alternates do not count toward 4 events until they run.</p>`},
  checks(m){const c=checks(m);
    return (c.entered?`<p class="ln-lead ${c.n?'':'ln-good'}">${c.n?`<b>${plural(c.n,'thing')} to look at</b> for boys and girls.`:'<b>Ready to go.</b> Nothing to fix for boys or girls.'}</p>`:'<p class="ln-lead meta">No one is entered yet. Checks fill in as you build the lineup.</p>')+
    `<div class="ln-checks">${c.list.map(x=>`<section class="card ln-check ${x.sev}"><h3><i aria-hidden="true">${x.sev=='ok'?'✓':'!'}</i>${x.t}${x.sev!='ok'&&x.items.length&&!x.items[0].cmd.startsWith('tab')?` <span class="ln-n">${x.items.length}</span>`:''}</h3><p class="meta">${esc(x.help)}</p>${x.items.length?`<div class="ln-tags">${x.items.map(i=>btn(i.cmd,esc(i.t)+(i.x?` <small>${esc(i.x)}</small>`:''))).join('')}</div>`:''}</section>`).join('')}</div>`},
  score(m,g){
    if(!TT.S.rankings)return `<div class="card"><h3>${(TT.S.athnet||{}).pulledAt?'Loading the latest rankings':'No rankings yet'}</h3><p class="meta" style="margin:6px 0 0">The projection compares your lineup with the athletic.net lists. ${(TT.S.athnet||{}).pulledAt?'One moment.':'Ask for a refresh on the <a href="#rankings">Rankings page</a>.'}</p></div>`;
    const p=project(m,g,st.lv),i=p.teams.findIndex(t=>t.us),us=p.teams[i],top=p.teams.slice(0,8);if(i>7)top.push(us);const max=Math.max(1,p.teams[0].pts),lv=TT.LVL.map(([k,n])=>[k,n.split(' ·')[0]]),ln=lv.find(x=>x[0]==st.lv)[1];
    return `<div class="chips ln-lead" role="group" aria-label="Compare with">${lv.map(([k,n])=>btn('lv|'+k,esc(n),'chip',`aria-pressed="${st.lv==k}"`)).join('')}</div>
    <div class="ln-score"><section class="card"><div class="ln-big"><b>${us.pts}</b><span><strong>projected points</strong><small>${us.pts?`${ord(i+1)} of ${p.teams.length} teams on the ${esc(ln)} list`:'No one in the lineup would score in the top 8 yet'}</small></span></div>
      <ol class="ln-bars">${top.map(t=>`<li class="${t.us?'us':''}"><span>${p.teams.indexOf(t)+1}. ${esc(t.n)}</span><i><u style="width:${(t.pts/max*100).toFixed(1)}%"></u></i><b>${t.pts}</b></li>`).join('')}</ol></section>
    <section class="card"><h3>Where the points come from</h3>${p.rows.length?`<table class="ln-tbl"><thead><tr><th scope="col">Event</th><th scope="col">Place if everyone hits their best</th><th scope="col">Pts</th></tr></thead><tbody>${p.rows.map(r=>`<tr><th scope="row">${esc(r.n)}</th><td>${r.who.map(w=>`<span class="${w.place<=8?'in':''}">${ord(w.place)} ${esc(w.who)} <small>${esc(w.mark)}</small></span>`).join('')}</td><td><b>${r.pts}</b></td></tr>`).join('')}</tbody></table>`:'<p class="meta">Enter athletes to see their places here.</p>'}</section></div>
    <p class="note"><b>This is a projection, not a result.</b> It puts your entered athletes' best marks against the ${esc(ln)} top 25 from athletic.net${esc(TT.pulledTxt())}, scored 10-8-6-5-4-3-2-1. The teams at this meet will differ, other teams are not held to four events, and relay times are estimates.</p>`},
  signups(m){return TT.signupPanel(m).replace('into the grid above','into the lineup').replace('margin-top:22px','margin-top:0')}
};
const cnt=n=>`<span class="cnt ${n>LIMIT?'over':n==LIMIT?'full':n?'ok':'none'}">${n} of 4</span>`;
const foot=(m,g)=>`<th class="nm" scope="row">Entered</th><td></td>${EVENTS[g].map((e,i,ev)=>{const n=team(g).filter(a=>evs(m,a).includes(e[0])).length;return `<td class="${i&&ev[i-1][2]!=e[2]?'sep':''} ${e[2]=='Relays'&&n&&n!=4?'ln-bad':''}">${e[2]=='Relays'?n+'/4':n}</td>`}).join('')}`;
const shell=m=>`<div class="ln-bar"><div class="ln-stat" id="lnStat">${barHtml(m)}</div><div class="ln-acts">${btn('undo','Undo','mini',st.hist.length?'':'disabled')}${btn('share','Print or copy')}${btn('suggest','Suggest a lineup','btn')}</div></div>
  <div class="ln-tabs" role="tablist" aria-label="Lineup views" id="lnTabs">${tabsHtml(m)}</div><div id="lnBody" role="tabpanel" aria-labelledby="lnT-${st.tab}">${B[st.tab](m,TT.ui.g)}</div>`;

TT.addView('entries',()=>{
  if(TT.param&&TT.param!=st.param&&TT.S.meets.some(x=>x.id==TT.param)){TT.ui.meet=TT.param;st.param=TT.param} /* #entries/meetId opens that meet */
  if(!TT.param)st.param='';
  const m=meet(),g=TT.ui.g;
  if(!m)return `<section class="band ln"><div class="wrap">${TT.head('Meet lineup')}<p class="meta">No meets yet. Add the first one, then pick who runs what.</p>${addMeet(true)}</div></section>`;
  TT.ui.meet=m.id;st.sel=null;
  return `<section class="band ln"><div class="wrap">
    <div class="ln-top"><h2>Meet lineup</h2><div class="ln-pick"><label for="meetSel" class="ln-sr">Meet</label><select id="meetSel">${meets().map(x=>`<option value="${esc(x.id)}" ${x.id==m.id?'selected':''}>${fmt(x.date)} · ${esc(x.name)}</option>`).join('')}</select>
      <div class="chips"><button class="chip" data-eg="M" aria-pressed="${g=='M'}">Boys</button><button class="chip" data-eg="F" aria-pressed="${g=='F'}">Girls</button></div></div></div>
    <div id="lnApp">${shell(m)}</div>${addMeet(false)}</div></section>`},{coach:true,anet:true});

/* redraw only this tool, keeping scroll spots and keyboard focus */
function paint(){const el=$('#lnApp'),m=meet();if(!el||!m)return;const f=document.activeElement,k=f&&el.contains(f)?f.dataset.ln||f.dataset.lndrag:null,ts=$('#lnTabs').scrollLeft;
  el.innerHTML=shell(m);settle();$('#lnTabs').scrollLeft=ts;
  if(k){const t=[...el.querySelectorAll('button')].find(b=>b.dataset.ln==k||b.dataset.lndrag==k);if(t&&!t.disabled)t.focus({preventScroll:true})}}
function settle(){const s=$('#lnScroll');if($('#lnQ'))filter();if(s){s.scrollLeft=st.x;s.scrollTop=st.y;s.addEventListener('scroll',()=>{st.x=s.scrollLeft;st.y=s.scrollTop},{passive:true})}}
const refreshTop=m=>{$('#lnStat').innerHTML=barHtml(m);const t=$('#lnTabs'),x=t.scrollLeft;t.innerHTML=tabsHtml(m);t.scrollLeft=x;const u=$('[data-ln=undo]');if(u)u.disabled=!st.hist.length};
TT.after(r=>{if(r=='entries')settle();else if(st.dlg)closeDlg();if(!TT.COACH){closeDlg();st.hist=[]}});

/* ---------- toast ---------- */
let toastT;
function toast(t,un){let el=$('#lnToast');if(!el){el=document.createElement('div');el.id='lnToast';el.className='ln-toast';el.setAttribute('role','status')}
  (D.open?D:document.body).appendChild(el);el.innerHTML=`<span>${esc(t)}</span>${un?btn('undo','Undo'):''}`;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>el.hidden=true,un?8000:4500)}

/* ---------- pop-up panels ---------- */
const D=document.createElement('dialog');D.className='ln ln-dlg';D.setAttribute('aria-labelledby','lnDH');document.body.appendChild(D);
function openDlg(o){st.dlg=o;D.innerHTML='<div class="ln-box"></div>';drawDlg();if(!D.open){D.showModal();document.documentElement.classList.add('ln-lock')}const h=D.querySelector('#lnDH');if(h)h.focus()}
function closeDlg(){if(D.open)D.close()}
D.addEventListener('close',()=>{st.dlg=null;document.documentElement.classList.remove('ln-lock');const t=$('#lnToast');if(t&&D.contains(t))document.body.appendChild(t);D.innerHTML='';paint()});
let downOn=null;D.addEventListener('pointerdown',e=>downOn=e.target);D.addEventListener('click',e=>{if(e.target==D&&downOn==D)closeDlg()});
const dHead=(t,sub,x='Done')=>`<header class="ln-dh"><div><h3 id="lnDH" tabindex="-1">${t}</h3>${sub?`<p class="meta">${sub}</p>`:''}</div>${btn('close',x)}</header>`;
function drawDlg(){const d=st.dlg;if(!d)return;const box=D.querySelector('.ln-box'),sc=box.querySelector('.ln-db'),y=sc?sc.scrollTop:0,f=document.activeElement,k=f&&D.contains(f)?f.dataset.ln||f.id:null;
  box.innerHTML=DLG[d.t](meet(),d);const s2=box.querySelector('.ln-db');if(s2)s2.scrollTop=y;if(d.q)dlgFilter();
  if(k){const t=[...box.querySelectorAll('button,input,select')].find(b=>b.dataset.ln==k||b.id==k);if(t)t.focus({preventScroll:true})}}
function dlgFilter(){const q=(st.dlg.q||'').trim().toLowerCase();D.querySelectorAll('[data-n]').forEach(r=>r.hidden=q&&!r.dataset.n.includes(q))}
const DLG={
  /* choose athletes for one event */
  pick(m,d){const g=TT.ui.g,k=d.k,l=team(g).map(a=>({a,p:TT.pr(a,k)})).sort(byMark(k)),n=l.filter(x=>x.p).length,ab=absent();
    const row=({a,p},i)=>{const e=evs(m,a),on=e.includes(k),full=!on&&e.length>=LIMIT;return `<li data-n="${esc(nm(a).toLowerCase())}"><button type="button" class="ln-opt" data-ln="tog|${esc(a.id)}|${k}" aria-pressed="${on}" ${full?'aria-disabled="true"':''}><i>${p?i+1:'–'}</i><span>${esc(nm(a))}<small>${esc(a.level)} · ${esc(a.grade)} · ${e.length} of 4${full?', full':''}${asked(m,a,k)?' · <b>Signed up for this</b>':''}${ab.has(a.id)?' · '+esc(ab.get(a.id)):''}</small></span><span class="ln-mk">${p?esc(p.mark):'<em>No mark</em>'}${old(a,p)}</span><b class="ln-tick" aria-hidden="true">${on?'✓':'+'}</b></button></li>`};
    return dHead(esc(label(g,k)),'Ranked by best mark. Tap to add or take out.')+`<div class="ln-dq"><input type="search" id="lnDQ" data-lndq placeholder="Find an athlete" aria-label="Find an athlete" value="${esc(d.q||'')}" autocomplete="off"></div><div class="ln-db">${n?`<ol class="ln-opts">${l.slice(0,n).map(row).join('')}</ol>`:''}${n<l.length?`<h4>${n?'No mark yet':'Nobody has a mark in this event yet'}</h4><ol class="ln-opts">${l.slice(n).map(row).join('')}</ol>`:''}</div>`},
  /* all events for one athlete */
  ath(m,d){const a=ath(d.id);if(!a)return dHead('Athlete removed');const l=evs(m,a),ab=absent();
    return dHead(esc(nm(a)),`${meta(a)} · ${esc(a.group)}`)+`<div class="ln-db"><div class="ln-limit">${pips(l.length)}<span class="meta">${l.length>LIMIT?'Over the Idaho limit. Take '+(l.length-LIMIT)+' out.':l.length==LIMIT?'Full. Take one out to add another.':'Room for '+(LIMIT-l.length)+' more.'}</span></div>${ab.has(a.id)?`<p class="ln-warn1">Heads up: ${esc(ab.get(a.id))}.</p>`:''}${a.anetId?'':'<p class="ln-warn1">Not matched on athletic.net yet.</p>'}
    ${['Running','Relays','Field'].map(h=>`<h4>${h}</h4><div class="ln-evs">${EVENTS[a.g].filter(e=>e[2]==h).map(([k,n])=>{const p=h=='Relays'?null:TT.pr(a,k),on=l.includes(k),r=h=='Relays'?relay(m,a.g,k):null;
      return `<button type="button" class="ln-evb" data-ln="tog|${esc(a.id)}|${k}" aria-pressed="${on}" ${!on&&l.length>=LIMIT?'aria-disabled="true"':''}><b>${esc(n)}</b><small>${p?esc(p.mark):r?(r.legs.includes(a.id)?'Leg '+(r.legs.indexOf(a.id)+1)+(k=='MED'?', '+legM(a.g,k,r.legs.indexOf(a.id)):''):r.alt.includes(a.id)?'Alternate':r.legs.filter(Boolean).length+r.pool.length+' of 4 in'):'No mark'}${asked(m,a,k)?' · signed up':''}</small></button>`}).join('')}</div>`).join('')}</div>`},
  /* choose a runner for a leg, or an alternate */
  leg(m,d){const g=TT.ui.g,k=d.k,r=relay(m,g,k),ab=absent(),l=team(g).map(a=>({a,t:legTime(a,k,d.i)})).sort((p,q)=>!p.t!=!q.t?(p.t?-1:1):p.t&&p.t.val!=q.t.val?p.t.val-q.t.val:p.a.last.localeCompare(q.a.last));
    return dHead(d.alt?`Alternates, ${rname(k)}`:`Leg ${d.i+1}${k=='MED'?', '+legM(g,k,d.i):''}, ${rname(k)}`,`Ranked by ${legRB(g,k,d.i).ev} m time.${d.alt&&k=='MED'?' Pick people who can cover more than one leg.':''}`)+`<div class="ln-dq"><input type="search" id="lnDQ" data-lndq placeholder="Find an athlete" aria-label="Find an athlete" value="${esc(d.q||'')}" autocomplete="off"></div><div class="ln-db"><ol class="ln-opts">${l.filter(({a})=>!d.alt||!(r.legs.includes(a.id)||r.pool.includes(a.id))).map(({a,t},i)=>{const e=evs(m,a),j=r.legs.indexOf(a.id),on=d.alt?r.alt.includes(a.id):j==d.i,o=e.filter(x=>isRelay(x)&&x!=k),full=!e.includes(k)&&e.length>=LIMIT,w=[];
      if(j>=0&&j!=d.i)w.push('runs leg '+(j+1)+', will swap');if(full)w.push('already in '+e.length+' events');if(o.length)w.push('also in '+o.map(rname).join(', '));if(ab.has(a.id))w.push(ab.get(a.id));
      return `<li data-n="${esc(nm(a).toLowerCase())}"><button type="button" class="ln-opt" data-ln="${d.alt?'setalt':'setleg'}|${k}|${d.alt?0:d.i}|${esc(a.id)}" aria-pressed="${on}" ${full&&!d.alt?'aria-disabled="true"':''}><i>${t?i+1:'–'}</i><span>${esc(nm(a))}<small>${esc(a.level)} · ${esc(a.grade)} · ${e.length} of 4${w.length?' · <b>'+esc(w.join(', '))+'</b>':''}</small></span><span class="ln-mk">${t?esc(t.txt):'<em>No time</em>'}</span><b class="ln-tick" aria-hidden="true">${on?'✓':'+'}</b></button></li>`}).join('')}</ol></div>`},
  suggest(m,d){const g=TT.ui.g,o=st.opt,p=d.p=plan(m,g,o),go=p.items.filter(x=>!d.skip.has(x.id+'|'+x.k)),cur=team(g).reduce((s,a)=>s+evs(m,a).length,0);
    const sel=(k,t,l)=>`<div><label for="lnO-${k}">${t}</label><select id="lnO-${k}" data-lno="${k}">${l.map(([v,n])=>`<option value="${v}" ${String(o[k])==String(v)?'selected':''}>${n}</option>`).join('')}</select></div>`,ck=(k,t)=>`<label class="ln-ck"><input type="checkbox" id="lnO-${k}" data-lno="${k}" ${o[k]?'checked':''}> ${t}</label>`;
    return dHead(`Suggest a ${g=='M'?'boys':'girls'} lineup`,`${esc(m.name)}, ${fmt(m.date)}. Nothing changes until you press the button below.`,'Close')+`<div class="ln-db"><div class="ln-opt4">${sel('maxE','Most per event',[1,2,3,4,5,6,8].map(n=>[n,n]))}${sel('maxA','Most events each',[1,2,3,4].map(n=>[n,n]))}${sel('lvl','Who',[['','Everyone'],...Object.entries(LEVELS)])}</div>
      <div class="ln-cks">${ck('relays','Build relays')}${ck('keep','Keep what is already entered')}${ck('abs','Skip athletes absent lately')}</div>
      <details class="ln-how"><summary>How it picks</summary><p class="meta">Relays fill first from open times. Then the strongest marks go in first, measured against ${TT.S.rankings?'8th place on the 4A list':'the best mark on the team'}. Nobody gets more than two relays, or more than two races of 800 m or longer.</p></details>
      ${!o.keep&&cur?`<p class="ln-warn1">This replaces all ${cur} ${g=='M'?'boys':'girls'} entries now in this meet. You can undo it.</p>`:''}${p.out?`<p class="meta">${plural(p.out,'athlete')} skipped for missing practice.</p>`:''}
      ${EVENTS[g].map(([k,n])=>{const l=p.items.filter(x=>x.k==k).sort((x,y)=>isRelay(k)?x.leg-y.leg:0);if(!l.length)return '';const kept=o.keep?team(g).filter(a=>evs(m,a).includes(k)).length:0;
        return `<h4>${esc(n)}${kept?` <small class="meta">${kept} already in</small>`:''}</h4><ul class="ln-sug">${l.map(x=>{const id=x.id+'|'+x.k;return `<li><label><input type="checkbox" data-lnskip="${esc(id)}" ${d.skip.has(id)?'':'checked'}><span><b>${esc(nm(ath(x.id)))}</b> <span class="ln-mk">${esc(x.mark)}</span><small>${esc(x.why)}</small></span></label></li>`}).join('')}</ul>`}).join('')||'<p class="ln-empty">Nothing to add with these settings. Raise the limits, or clear "Keep what is already entered".</p>'}
      ${p.noMarks.length?`<p class="note">No marks on the team yet, so add these by hand: ${esc(p.noMarks.join(', '))}.</p>`:''}${p.short.length?`<p class="note">Not enough free runners with times: ${esc(p.short.join(', '))}.</p>`:''}</div>
      <footer class="ln-df">${btn('close','Cancel','btn ghost')}${btn('apply',go.length?`${o.keep?'Add':'Use these'} ${plural(go.length,'entry','entries')}`:'Nothing to add','btn',go.length?'':'disabled')}</footer>`},
  share(m,d){return dHead('Print or copy',`${esc(m.name)}, ${fmt(m.date)}`,'Close')+`<div class="ln-db"><div class="chips" role="group" aria-label="Who">${[['MF','Boys and girls'],['M','Boys'],['F','Girls']].map(([k,n])=>btn('who|'+k,n,'chip',`aria-pressed="${d.who==k}"`)).join('')}</div>
      <div class="ln-two">${btn('print|sheet','Print meet sheet','btn')}${btn('print|cards','Print athlete cards','btn')}</div><p class="meta">The meet sheet lists every event with entries and best marks. The cards give each athlete their own events to cut apart.</p>
      <label for="lnTxt">Message for the team</label><textarea id="lnTxt" readonly rows="10">${esc(message(m,d.who))}</textarea><div class="ln-two">${btn('copytxt','Copy message','btn')}<span id="lnCp" class="ln-good" role="status"></span></div></div>`}
};

/* ---------- print and copy ---------- */
const when=m=>fmt(m.date,{weekday:'long',month:'long',day:'numeric',year:'numeric'})+(m.loc?', '+m.loc:'');
function message(m,who){const o=[m.name,when(m)];
  [...who].forEach(g=>{const l=EVENTS[g].map(([k,n])=>{if(isRelay(k)){const r=relay(m,g,k),x=[...r.legs.map((id,i)=>id&&nm(ath(id))+(k=='MED'?` (${MED[g][i]})`:'')).filter(Boolean),...r.pool.map(id=>nm(ath(id)))];return x.length?`${n}: ${x.join(', ')}${r.alt.length?` (alternates: ${r.alt.map(id=>nm(ath(id))).join(', ')})`:''}`:''}
      const s=seeded(m,g,k);return s.length?`${n}: ${s.map(x=>nm(x.a)).join(', ')}`:''}).filter(Boolean);
    if(l.length)o.push('',g=='M'?'BOYS':'GIRLS',...l)});
  return o.length>2?o.join('\n'):o.join('\n')+'\n\nNo entries yet.'}
function printIt(m,kind,who){
  let p=$('#lnPrint');if(!p){p=document.createElement('div');p.id='lnPrint';document.body.appendChild(p)}
  const top=t=>`<div class="lp-top"><b>South Fremont Cougars</b><span>${t}</span></div><div class="lp-meet">${esc(m.name)}</div><div class="lp-when">${esc(when(m))}</div>`;
  if(kind=='sheet')p.innerHTML=[...who].map(g=>{const blocks=EVENTS[g].map(([k,n])=>{let rows;
      if(isRelay(k)){const r=relay(m,g,k);if(!r.legs.some(Boolean)&&!r.pool.length)return '';const e=estimate(k,r.legs);
        rows=r.legs.map((id,i)=>`<tr><td>${i+1}</td><td>${id?esc(nm(ath(id))):'________________'}</td><td>${legM(g,k,i)}</td></tr>`).join('')+r.pool.map(id=>`<tr><td></td><td>${esc(nm(ath(id)))}</td><td></td></tr>`).join('')+(r.alt.length?`<tr><td></td><td colspan="2">Alternates: ${r.alt.map(id=>esc(nm(ath(id)))).join(', ')}</td></tr>`:'')+(e.val?`<tr><td></td><td colspan="2">Estimate about ${clock(e.val)}</td></tr>`:'')}
      else{const s=seeded(m,g,k);if(!s.length)return '';rows=s.map(({a,p},i)=>`<tr><td>${i+1}</td><td>${esc(nm(a))} <small>${esc(a.grade)}</small></td><td>${p?esc(p.mark):'No mark'}</td></tr>`).join('')}
      return `<section><div class="lp-ev">${esc(n)}</div><table>${rows}</table></section>`}).join('');
    return `<article>${top(g=='M'?'Boys meet sheet':'Girls meet sheet')}<div class="lp-cols">${blocks||'<p>No entries yet.</p>'}</div></article>`}).join('');
  else p.innerHTML=`<article>${top('Athlete cards')}<div class="lp-cards">${[...who].flatMap(g=>team(g).filter(a=>evs(m,a).length).map(a=>`<section><div class="lp-ev">${esc(nm(a))}</div><small>${esc(m.name)}, ${fmt(m.date)}</small><table>${EVENTS[g].filter(e=>evs(m,a).includes(e[0])).map(([k,n])=>{const q=TT.pr(a,k),i=isRelay(k)?relay(m,g,k).legs.indexOf(a.id):-1;return `<tr><td>${esc(n)}</td><td>${isRelay(k)?(i>=0?'Leg '+(i+1)+(k=='MED'?', '+legM(g,k,i):''):'Leg to be set'):q?'Best '+esc(q.mark):'First mark'}</td></tr>`}).join('')}</table></section>`)).join('')||'<p>No entries yet.</p>'}</div></article>`;
  closeDlg();document.documentElement.classList.add('ln-printing');
  const done=()=>{document.documentElement.classList.remove('ln-printing');p.innerHTML='';removeEventListener('afterprint',done)};addEventListener('afterprint',done);
  setTimeout(()=>window.print(),60)}

/* ---------- events ---------- */
const CMD={
  tab(k){st.tab=k;st.sel=null;paint();const t=$('#lnT-'+k);if(t)t.scrollIntoView({block:'nearest',inline:'center'})},
  undo,only(){st.only=!st.only;const b=$('[data-ln=only]');b.setAttribute('aria-pressed',st.only);filter()},
  close:closeDlg,lv(k){st.lv=k;paint()},
  suggest(){openDlg({t:'suggest',skip:new Set()})},
  apply(){const d=st.dlg,m=meet(),g=TT.ui.g;closeDlg();applyPlan(m,g,st.opt,d.p,d.skip);paint()},
  share(){openDlg({t:'share',who:'MF'})},who(w){st.dlg.who=w;drawDlg()},print(k){printIt(meet(),k,st.dlg.who)},
  copytxt(){const t=$('#lnTxt'),c=$('#lnCp'),no=()=>{t.select();c.textContent='Selected. Press Ctrl+C or Cmd+C to copy.'};(navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).then(()=>c.textContent='Copied ✓',no)},
  pick(k){openDlg({t:'pick',k})},openath(id){const a=ath(id);if(!a)return;openDlg({t:'ath',id})},
  openrelay(g,k){const flip=TT.ui.g!=g;TT.ui.g=g;st.tab='relay';st.sel=null;flip?TT.render():paint();const c=$(`[data-lnk="${k}"]`);if(c){c.scrollIntoView({block:'center'});c.classList.add('ln-hi');setTimeout(()=>c.classList.remove('ln-hi'),1600)}},
  tog(id,k){const a=ath(id);if(a&&toggle(meet(),a,k)){if(st.dlg)drawDlg();else paint()}},
  cell(id,k){const m=meet(),a=ath(id);if(!a||!toggle(m,a,k))return;const l=evs(m,a),b=$(`#lnBody [data-ln="cell|${CSS.escape(id)}|${k}"]`);if(!b)return;
    b.setAttribute('aria-pressed',l.includes(k));b.closest('tr').querySelector('[data-lnc]').innerHTML=cnt(l.length);$('.ln-grid tfoot tr').innerHTML=foot(m,TT.ui.g);refreshTop(m)},
  leg(k,i){i=+i;const m=meet(),g=TT.ui.g,r=relay(m,g,k),s=st.sel;
    if(s&&s.k==k&&s.i!=i){st.sel=null;swap(k,s.i,i);return}
    if(!r.legs[i]){openDlg({t:'leg',k,i});return}st.sel=s&&s.k==k?null:{k,i};paint()},
  pickleg(k,i){openDlg({t:'leg',k,i:+i})},pickalt(k){openDlg({t:'leg',k,alt:true})},
  setleg(k,i,id){if(setLeg(meet(),TT.ui.g,k,+i,id)){st.sel=null;closeDlg()}},
  setalt(k,_,id){const m=meet(),g=TT.ui.g,on=relay(m,g,k).alt.includes(id);commit(m,`${nm(ath(id))} ${on?'is no longer':'is now'} a ${rname(k)} alternate`,E=>setRelay(E,m,g,k,r=>{r.alt=on?r.alt.filter(x=>x!=id):[...r.alt,id]}));drawDlg()},
  altout(k,id){CMD.setalt(k,0,id);paint()},
  legout(k,i){const m=meet(),id=relay(m,TT.ui.g,k).legs[+i];st.sel=null;if(id)toggle(m,ath(id),k);paint()},
  poolin(k,id){const m=meet(),g=TT.ui.g,i=openLeg(ath(id),k,relay(m,g,k).legs);if(i<0){toggle(m,ath(id),k)}else setLeg(m,g,k,i,id);paint()},
  relsug(k){st.sel=null;suggestRelay(meet(),TT.ui.g,k)},
  relclr(k){const m=meet(),g=TT.ui.g;st.sel=null;commit(m,`Cleared the ${rname(k)}`,E=>setRelay(E,m,g,k,(r,pool)=>{[...r.legs,...pool].forEach(id=>id&&drop(E,id,k));r.legs=[null,null,null,null];r.alt=[]}));paint()}
};
function swap(k,i,j){const m=meet(),g=TT.ui.g;commit(m,`Swapped legs ${i+1} and ${j+1} of the ${rname(k)}`,E=>setRelay(E,m,g,k,r=>{[r.legs[i],r.legs[j]]=[r.legs[j],r.legs[i]]}));paint()}
function move(k,i,j){if(i==j)return;const m=meet(),g=TT.ui.g;commit(m,`Moved leg ${i+1} of the ${rname(k)} to leg ${j+1}`,E=>setRelay(E,m,g,k,r=>{r.legs.splice(j,0,r.legs.splice(i,1)[0])}))}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[data-ln]');if(!b||!TT.COACH)return;const[c,...a]=b.dataset.ln.split('|');if(CMD[c])CMD[c](...a)});
document.addEventListener('input',e=>{const d=e.target.dataset||{};if(d.lnq!==undefined){st.q=e.target.value;filter()}else if(d.lndq!==undefined&&st.dlg){st.dlg.q=e.target.value;dlgFilter()}});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset||{};
  if(d.lnf){st[d.lnf]=t.value;filter()}
  else if(d.lno&&st.dlg){st.opt[d.lno]=t.type=='checkbox'?t.checked:d.lno=='lvl'?t.value:+t.value;st.dlg.skip=new Set();drawDlg()}
  else if(d.lnskip&&st.dlg){t.checked?st.dlg.skip.delete(d.lnskip):st.dlg.skip.add(d.lnskip);const n=st.dlg.p.items.length-st.dlg.skip.size,b=D.querySelector('[data-ln=apply]');b.disabled=!n;b.textContent=n?`${st.opt.keep?'Add':'Use these'} ${plural(n,'entry','entries')}`:'Nothing to add'}});
document.addEventListener('keydown',e=>{const t=e.target;if(!t.dataset)return;
  if(t.dataset.lndrag&&(e.key=='ArrowUp'||e.key=='ArrowDown')){e.preventDefault();const[k,i]=t.dataset.lndrag.split('|'),j=+i+(e.key=='ArrowUp'?-1:1);if(j<0||j>3)return;move(k,+i,j);paint();const n=$(`[data-lndrag="${k}|${j}"]`);if(n)n.focus()}
  if(t.getAttribute('role')=='tab'&&t.closest('#lnTabs')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const i=TABS.findIndex(x=>x[0]==st.tab),j=e.key=='Home'?0:e.key=='End'?TABS.length-1:(i+(e.key=='ArrowRight'?1:-1)+TABS.length)%TABS.length;CMD.tab(TABS[j][0]);$('#lnT-'+TABS[j][0]).focus()}});
/* drag a leg by its handle: rows slide to show where it will land */
document.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('[data-lndrag]');if(!h||h.disabled||e.button)return;e.preventDefault();h.focus({preventScroll:true});
  const [k,i0]=h.dataset.lndrag.split('|'),i=+i0,li=h.closest('li'),rows=[...li.parentNode.children],box=rows.map(r=>r.getBoundingClientRect()),y0=e.clientY,step=box[1].top-box[0].top;let j=i;
  li.classList.add('drag');h.setPointerCapture(e.pointerId);
  const mv=v=>{const dy=Math.max(box[0].top-box[i].top,Math.min(box[3].top-box[i].top,v.clientY-y0));li.style.transform=`translateY(${dy}px)`;j=Math.max(0,Math.min(3,Math.round(i+dy/step)));
    rows.forEach((r,n)=>{if(r!=li)r.style.transform=n>i&&n<=j?`translateY(${-step}px)`:n<i&&n>=j?`translateY(${step}px)`:''})};
  const end=ok=>()=>{h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',no);if(!li.isConnected)return;st.sel=null;if(ok)move(k,i,j);paint()};const up=end(true),no=end(false);
  h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',no)});
})();
