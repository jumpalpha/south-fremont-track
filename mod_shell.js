/* mod_shell: navigation, coach sign-in, search, home page, installable app. See README.md */
(()=>{
const {$,esc,fmt,pd,add,TODAY,SEASON,EVENTS,GROUPS,LEVELS,FIELD}=TT;
const $$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion: reduce)'),phone=matchMedia('(max-width:1023px)');
const daysTo=d=>Math.round((pd(d)-pd(TODAY))/864e5),nDays=n=>n==0?'today':n==1?'tomorrow':`in ${n} days`;
const has=v=>!!TT.V[v],full={weekday:'short',month:'short',day:'numeric'};
const evn=(g,k)=>((EVENTS[g]||[]).find(e=>e[0]==k)||[k,k])[1];
const byDate=(a,b)=>a.date<b.date?-1:1;

/* ---------- toast ---------- */
let toastT;
function toast(text,label,fn){const t=$('#shToast');clearTimeout(toastT);t.textContent=text;
  if(label){const b=document.createElement('button');b.type='button';b.className='mini';b.textContent=label;b.onclick=()=>{t.textContent='';fn()};t.append(b)}
  toastT=setTimeout(()=>{t.textContent=''},label?9000:4000)}

/* ---------- navigation ---------- */
const nav=$('#shNav'),tabs=$('#tabs'),moreBtn=$('.sh-bar [data-sh=more]');
const openGroup=()=>$('.sh-gb[aria-expanded=true]');
function closeGroup(focus){const b=openGroup();if(b){b.setAttribute('aria-expanded','false');if(focus)b.focus()}}
function setSheet(on,focus){if(nav.classList.contains('sh-open')==on)return;nav.classList.toggle('sh-open',on);document.body.classList.toggle('sh-lock',on);
  moreBtn.setAttribute('aria-expanded',on);['header.hero','#view','footer','.sh-bar','.sh-tools','.brand'].forEach(s=>{$(s).inert=on});
  if(on)$('.sh-grab button').focus();else if(focus)moreBtn.focus()}
tabs.addEventListener('click',e=>{const b=e.target.closest('.sh-gb');
  if(b){const was=b.getAttribute('aria-expanded')=='true';closeGroup();b.setAttribute('aria-expanded',!was);return}
  if(e.target.closest('a')){closeGroup();setSheet(false)}});
document.addEventListener('click',e=>{if(!e.target.closest('.sh-g'))closeGroup()});
tabs.addEventListener('focusout',e=>{const g=e.target.closest('.sh-g');if(g&&e.relatedTarget&&!g.contains(e.relatedTarget)&&!phone.matches)closeGroup()});
tabs.addEventListener('keydown',e=>{if(phone.matches)return;
  const g=e.target.closest('.sh-g'),top=$$('.sh-home,.sh-gb').filter(x=>x.offsetParent),k=e.key;
  if(g&&(k=='ArrowDown'||k=='ArrowUp')){e.preventDefault();const b=g.querySelector('.sh-gb');if(b.getAttribute('aria-expanded')!='true'){closeGroup();b.setAttribute('aria-expanded','true')}
    const l=[...g.querySelectorAll('.sh-m>*')].filter(x=>x.offsetParent),i=l.indexOf(document.activeElement);l[i<0?(k=='ArrowDown'?0:l.length-1):(i+(k=='ArrowDown'?1:l.length-1))%l.length].focus()}
  else if(k=='ArrowRight'||k=='ArrowLeft'){const i=top.indexOf(g?g.querySelector('.sh-gb'):e.target);if(i<0)return;e.preventDefault();closeGroup();top[(i+(k=='ArrowRight'?1:top.length-1))%top.length].focus()}});
phone.addEventListener('change',()=>{setSheet(false);closeGroup()});

const TITLE={roster:'Roster',coaches:'Coaches',photos:'Photos',meets:'Meets',signup:'Sign up for a meet',checkin:'Practice check-in',guide:'Coach guide',practice:'Practice',training:'Training plan',records:'School records',rankings:'Idaho rankings',games:'Games',hq:'Coach home',roll:'Take roll',entries:'Meet entries',timer:'Meet timer',data:'Import and export',compare:'Compare athletes',chasing:'Chasing records'};
const BASE='South Fremont Cougars Track and Field';
function setTitle(r,param){let t=TITLE[r]||'';
  if(param&&r=='athlete'){const a=TT.S.athletes.find(a=>a.id==param);t=a?a.first+' '+a.last:'Athlete'}
  if(param&&r=='meets'){const m=TT.S.meets.find(m=>m.id==param);if(m)t=m.name}
  document.title=t?t+' | Cougar Track':BASE}
let wasCoach=null;
function chrome(r,param){
  const at='#'+({athlete:'roster',compare:'roster',athsort:'roster',chasing:'rankings'}[r]||r);
  $$('#tabs a,.sh-bar a').forEach(a=>a.getAttribute('href')==at?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  $$('.sh-g').forEach(g=>g.classList.toggle('sh-on',!!g.querySelector('[aria-current]')));
  moreBtn.classList.toggle('sh-on',!$('.sh-bar a[aria-current]'));
  $('#shIn').hidden=TT.COACH||!TT.API;$$('[data-sh=out]').forEach(b=>b.hidden=!TT.API);
  const n=TT.COACH?Object.entries(TT.S.signups||{}).reduce((s,[id,L])=>{const m=TT.S.meets.find(m=>m.id==id);return s+(m&&m.date>=TODAY?Object.values(L||{}).filter(x=>x&&x.st=='new').length:0)},0):0;
  const b=$('.sh-n');b.hidden=!n;b.textContent=n?n+' new':'';
  if(wasCoach===false&&TT.COACH&&$('#shCoach').open){$('#shCoach').close();toast('Signed in. The Coach menu is ready.')}
  wasCoach=TT.COACH;setTitle(r,param)}

/* ---------- dialogs ---------- */
function show(id){closeGroup();setSheet(false);const d=$(id);if(!d.open)d.showModal();return d}
$$('.sh-dlg').forEach(d=>d.addEventListener('click',e=>{if(e.target==d)d.close()}));
let pinText='';
document.addEventListener('input',e=>{if(e.target.id=='coachPin')pinText=e.target.value});
/* the core redraws this form when team data arrives: keep a half-typed PIN */
new MutationObserver(()=>{const p=$('#coachPin'),b=$('#coachForm button');if(b)b.textContent='Sign in';if(p&&$('#shCoach').open){p.value=pinText;p.focus()}}).observe($('#coachBox'),{childList:true});
function signIn(){pinText='';show('#shCoach');const p=$('#coachPin');if(p){p.value='';p.focus()}}
let askInstall=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();askInstall=e});
addEventListener('appinstalled',()=>{$('#shInst').hidden=true;toast('Cougar Track is on your home screen.')});
$('#shInst').hidden=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;

const ACT={
  more:()=>setSheet(!nav.classList.contains('sh-open')),'more-close':()=>setSheet(false,true),
  in:signIn,out:()=>{closeGroup();setSheet(false);const b=$('#coachOut');if(b)b.click();if(!TT.COACH){if(location.hash&&!/^#news/.test(location.hash))location.hash='#news';else TT.render();toast('Signed out.')}},
  search:openFind,close:b=>b.closest('dialog').close(),theme:()=>{closeGroup();setSheet(false);TT.openSkins()},
  install:()=>{if(askInstall){closeGroup();setSheet(false);askInstall.prompt();askInstall=null}else show('#shApp')},
  prev:()=>spot(-1,true),next:()=>spot(1,true),pause:()=>{paused=!paused;paintPause()},recs:()=>recs(),post:()=>{const d=$('#shPost');d.open=true;$('#pTitle').focus()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-sh]');if(b&&ACT[b.dataset.sh])ACT[b.dataset.sh](b);
  const s=e.target.closest('[data-sh-su]');if(s)(TT.ui.su=TT.ui.su||{}).meet=s.dataset.shSu;
  const r=e.target.closest('[data-sh-rec]');if(r){TT.ui.rec=r.dataset.shRec;TT.ui.rmode='school'}
  if(e.target.closest('.sh-skip')){e.preventDefault();$('#view').focus();$('#view').scrollIntoView()}});
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()=='k'){if($('#skinPanel'))return;e.preventDefault();$$('dialog[open].sh-dlg').forEach(d=>d.id!='shFind'&&d.close());openFind()}
  else if(e.key=='Escape'){if(openGroup())closeGroup(true);else if(nav.classList.contains('sh-open'))setSheet(false,true)}});
/* after a page change, move keyboard and screen reader users to the new page */
addEventListener('hashchange',()=>{const a=document.activeElement;if(!a||a==document.body||a.closest('#shNav,.sh-bar')||!a.isConnected)$('#view').focus({preventScroll:true});
  if(!calm.matches)$('#view').animate([{opacity:.25},{opacity:1}],{duration:180})});

/* ---------- search ---------- */
let hits=[],sel=0;
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function index(){const S=TT.S,o=[];
  $$('#tabs a').forEach(a=>{if(a.hidden||(a.classList.contains('co')&&!TT.COACH))return;const t=a.firstChild.textContent.trim();o.push({k:'Pages',t,s:'',h:a.getAttribute('href'),w:norm(t+' '+(a.closest('.sh-g')?a.closest('.sh-g').querySelector('.sh-gh').textContent:''))})});
  S.athletes.forEach(a=>o.push({k:'Athletes',t:a.first+' '+a.last,s:`Grade ${a.grade}, ${a.group}`,h:has('athlete')?'#athlete/'+encodeURIComponent(a.id):'#roster',w:norm(`${a.first} ${a.last} ${a.group}`)}));
  S.meets.slice().sort(byDate).forEach(m=>o.push({k:'Meets',t:m.name,s:fmt(m.date,full)+(m.loc?', '+m.loc:''),h:has('meets')?'#meets/'+encodeURIComponent(m.id):'#signup',w:norm(m.name+' '+(m.loc||'')+' meet')}));
  ['M','F'].forEach(g=>EVENTS[g].forEach(e=>{const r=((S.records[g]||{})[e[0]]||[])[0];if(r){const t=(g=='M'?'Boys ':'Girls ')+e[1];o.push({k:'Records',t:t+': '+r.mark,s:r.name+', '+r.year,h:'#records',g,w:norm(t+' '+t.replace(/ m\b/,'m')+' record '+r.name)})}}));
  return o}
let IX=[];
function openFind(){IX=index();show('#shFind');const q=$('#shQ');q.value='';q.focus();findNow()}
function findNow(){const words=norm($('#shQ').value).split(/\s+/).filter(Boolean),cap=words.length?{Athletes:8,Meets:5,Records:6,Pages:5}:{Pages:20};
  const got={};IX.forEach(x=>{if(!cap[x.k]||!words.every(w=>x.w.includes(w)))return;const starts=words.length&&x.w.split(' ').some(p=>p.startsWith(words[0]));(got[x.k]=got[x.k]||[]).push([starts?0:1,x])});
  hits=[];const order=['Athletes','Meets','Records','Pages'].filter(k=>got[k]);
  $('#shRes').innerHTML=order.map(k=>`<div role="group" aria-label="${k}"><b class="sh-rk" aria-hidden="true">${k}</b>${got[k].sort((a,b)=>a[0]-b[0]).slice(0,cap[k]).map(([,x])=>{const i=hits.push(x)-1;
    return `<a role="option" id="sho${i}" tabindex="-1" href="${esc(x.h)}" data-i="${i}"${x.g?` data-sh-rec="${x.g}"`:''}><span>${esc(x.t)}</span><small>${esc(x.s)}</small></a>`}).join('')}</div>`).join('')
    ||`<p class="meta sh-none">Nothing matches. Try a last name, an event like "javelin" or a meet name.</p>`;
  sel=0;mark()}
function mark(){$$('#shRes a').forEach((a,i)=>{a.setAttribute('aria-selected',i==sel);if(i==sel)a.scrollIntoView({block:'nearest'})});const q=$('#shQ');hits.length?q.setAttribute('aria-activedescendant','sho'+sel):q.removeAttribute('aria-activedescendant')}
$('#shQ').addEventListener('input',findNow);
$('#shQ').addEventListener('keydown',e=>{if(!hits.length)return;
  if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();sel=(sel+(e.key=='ArrowDown'?1:hits.length-1))%hits.length;mark()}
  else if(e.key=='Enter'){e.preventDefault();const a=$('#sho'+sel);if(a)a.click()}});
$('#shRes').addEventListener('click',e=>{const a=e.target.closest('a');if(a){$('#shFind').close();if(a.getAttribute('href')==location.hash)TT.render()}});

/* ---------- hero ---------- */
function hero(){
  const S=TT.S,fm=S.meets.filter(m=>m.date>=SEASON.first).sort(byDate)[0];
  const L=[['First practice',SEASON.start],['First meet',fm?fm.date:SEASON.first],['Districts',SEASON.district],['State',SEASON.state]].sort((a,b)=>a[1]<b[1]?-1:1);
  const nx=L.find(x=>x[1]>=TODAY),n=nx?daysTo(nx[1]):0,wk=Math.floor((pd(TODAY)-pd(TT.wkStart(1)))/6048e5)+1;
  $('#shPhase').textContent=TODAY<SEASON.start?'Preseason':TODAY>SEASON.stateEnd?'Season complete':`Week ${wk} of ${TT.NWK}`;
  const num=!nx?'':n==0?'Today':String(n);
  $('#shBoard').innerHTML=(nx?`<div class="sh-clock"><b class="${num.length>3?'sh-word':''}">${num}</b><span>${n==0?'':n==1?'day to ':'days to '}<strong>${nx[0].replace('First','first').replace('Districts','districts')}</strong></span></div>`
      :TODAY<=SEASON.stateEnd?'<div class="sh-clock"><b class="sh-word">State</b><span>is on <strong>right now</strong></span></div>':'<div class="sh-clock"><b class="sh-word">Done</b><span>See you <strong>next season</strong></span></div>')
    +`<ol class="sh-lanes">${L.map((x,i)=>{const d=daysTo(x[1]);return `<li class="${x==nx?'sh-nx':d<0?'sh-past':''}"><i>${i+1}</i><span>${x[0]}</span><b>${fmt(x[1])}</b><em>${d<0?'Done':d==0?'Today':d+(d==1?' day':' days')}</em></li>`}).join('')}</ol>`;
  const m=S.meets.filter(m=>m.date>=TODAY).sort(byDate)[0],op=TT.openMeets()[0];
  $('#shCta').innerHTML=op?`<a class="btn big" href="#signup" data-sh-su="${esc(op.id)}">Sign up for ${esc(op.name)}</a><a class="btn ghost big" href="#meets">All meets</a>`
    :S.meets.length?`<a class="btn big" href="#meets">See all meets</a><a class="btn ghost big" href="#training">Training plan</a><p class="meta">Sign-ups show here as soon as a coach opens a meet.</p>`
    :`<a class="btn big" href="#training">Training plan</a><a class="btn ghost big" href="#practice">Practice schedule</a>`;
  if(!has('meets'))$$('#shCta a[href="#meets"]').forEach(a=>a.setAttribute('href','#signup'))}

/* the season track draws every meet name: shorten or drop labels that would run into each other */
function tidyTrack(){const svg=$('#track svg');if(!svg)return;const pre=TT.S.meets.filter(m=>m.date<SEASON.start).map(m=>fmt(m.date));
  const rows={};svg.querySelectorAll('text[style*=paint-order]').forEach(t=>{const d=t.textContent.split(' · ')[0];
    if(pre.includes(d)){const h=t.previousElementSibling;if(h&&h.tagName=='g')h.remove();t.remove();return}
    (rows[t.getAttribute('y')]=rows[t.getAttribute('y')]||[]).push(t)});
  const hit=l=>{const b=l.map(t=>t.getBBox());return b.some((x,i)=>i&&b[i-1].x+b[i-1].width+8>x.x)};
  Object.values(rows).forEach(l=>{if(hit(l))l.forEach(t=>{t.textContent=t.textContent.split(' · ')[0]});let end=-1e9;l.forEach(t=>{const b=t.getBBox();if(b.x<end+6)t.remove();else end=b.x+b.width})})}
const tidyOnce=()=>{const s=$('#track svg:not([data-sh-ok])');if(s){s.setAttribute('data-sh-ok','');tidyTrack()}};tidyOnce();
new MutationObserver(tidyOnce).observe($('#track'),{childList:true});

/* ---------- this week ---------- */
function calendar(){const S=TT.S,o=[];
  S.meets.forEach(m=>o.push({date:m.date,k:'Meet',t:m.name,s:m.loc||'',h:has('meets')?'#meets/'+encodeURIComponent(m.id):'#signup',su:m.signupOpen&&m.date>=TODAY&&m.id}));
  S.practices.forEach(p=>o.push({date:p.date,k:'Practice',t:p.team||'Practice',s:[p.time,p.place].filter(Boolean).join(', '),h:'#practice'}));
  [[SEASON.start,'First official practice of the season'],[SEASON.district,'District meet'],[SEASON.state,'Idaho State meet']].forEach(([date,t])=>{if(!o.some(x=>x.date==date&&(t!='First official practice of the season'?x.k=='Meet':x.k=='Practice')))o.push({date,k:'Key date',t,s:'',h:'#training'})});
  return o.filter(x=>x.date>=TODAY).sort(byDate)}
const row=x=>`<li class="sh-r${x.date==TODAY?' sh-tod':''}"><time datetime="${esc(x.date)}"><b>${x.date==TODAY?'Today':fmt(x.date,{weekday:'short'})}</b>${fmt(x.date)}</time><a href="${esc(x.h)}"><small>${x.k}</small><strong>${esc(x.t)}</strong>${x.s?`<span>${esc(x.s)}</span>`:''}</a>${x.su?`<a class="btn" href="#signup" data-sh-su="${esc(x.su)}" aria-label="Sign up for ${esc(x.t)}">Sign up</a>`:`${x.date==TODAY?'':`<em>${nDays(daysTo(x.date))}</em>`}`}</li>`;
function week(){const mon=add(TODAY,-((pd(TODAY).getDay()+6)%7)),end=add(mon,7),all=calendar(),now=all.filter(x=>x.date<end),later=all.filter(x=>x.date>=end).slice(0,Math.max(2,4-now.length));
  const wk=TT.ui&&Math.floor((pd(TODAY)-pd(TT.wkStart(1)))/6048e5)+1,on=wk>=1&&wk<=TT.NWK;
  return `${TT.head('This week',`<a class="sh-more" href="#practice">Practice schedule</a>`)}
    ${now.length?`<ul class="sh-ag">${now.map(row).join('')}</ul>`:`<p class="sh-quiet">${on?'No practices or meets are posted for the rest of this week.':TODAY<SEASON.start?'No team events this week. A good time to start the plan.':'No team events this week.'} <a href="#training">${on?`Open the week ${wk} training plan`:'Open the training plan'}</a></p>`}
    ${later.length?`<h3 class="sh-h3">Coming up</h3><ul class="sh-ag">${later.map(row).join('')}</ul>`:''}`}

/* ---------- news ---------- */
const post=(p,i)=>`<article class="card post sh-post${i===0?' sh-lead':''}"><span class="tag ${p.tag=='Highlight'?'hl':''}">${esc(p.tag)}</span> <span class="meta">${p.date?fmt(p.date,full):''}</span><h3>${esc(p.title)}</h3><p>${esc(p.body)}</p>${TT.COACH?`<button class="mini" data-delpost="${esc(p.id)}" aria-label="Delete post: ${esc(p.title)}">Delete</button>`:''}</article>`;
function news(ps){const q=TT.S.spotlight||{};
  return `${TT.head('Latest news',TT.COACH?'<button type="button" class="btn" data-sh="post">Post news</button>':'')}
    ${ps.length?`<div class="sh-posts">${ps.slice(0,3).map(post).join('')}</div>`
    :`${q.quote?`<figure class="quote sh-quote"><blockquote><p>${esc(q.quote)}</p></blockquote><figcaption>${esc(q.by)}</figcaption></figure>`:''}
      <p class="sh-quiet">${TT.COACH?'No news yet. Post the first update and it shows here for athletes and parents.':'News from the coaches will show here. Until then, have a look around.'}</p>
      <div class="sh-go"><a href="#roster"><b>${TT.S.athletes.length||''} Cougars</b>Meet the team</a><a href="#rankings"><b>Idaho rankings</b>See where we stand</a><a href="#games"><b>Field Day</b>Play the track game</a></div>`}`}
const postForm=()=>`<details class="add co" id="shPost"><summary>Post an announcement, highlight or article</summary><div class="card"><form class="form" id="postForm">
  <div><label for="pTag">Type</label><select id="pTag"><option>Announcement</option><option>Highlight</option><option>Article</option></select></div>
  <div><label for="pDate">Date</label><input id="pDate" type="date" value="${TODAY}" required></div>
  <div class="full"><label for="pTitle">Headline</label><input id="pTitle" required></div>
  <div class="full"><label for="pBody">Text</label><textarea id="pBody" required></textarea></div>
  <div><button class="btn">Post it</button></div></form></div></details>`;
/* delete with undo: runs before the core's own delete */
document.addEventListener('click',e=>{const b=e.target.closest('[data-delpost]');if(!b)return;e.preventDefault();e.stopPropagation();
  const p=TT.S.posts.find(p=>p.id==b.dataset.delpost);if(!p)return;TT.S.posts=TT.S.posts.filter(x=>x!==p);TT.redraw();
  toast('Post deleted.','Undo',()=>{if(!TT.S.posts.some(x=>x.id==p.id))TT.S.posts=[...TT.S.posts,p];TT.redraw()})},true);

/* ---------- Cougars spotlight ---------- */
const diffTxt=(k,d)=>{if(!FIELD.has(k)){const m=Math.floor(d/60);return (m?`${m} min ${(d-m*60).toFixed(1)}`:d.toFixed(2))+' s faster'}
  const f=Math.floor(d/12),i=+(d-f*12).toFixed(2);return [f?f+' ft':'',i?i+' in':''].filter(Boolean).join(' ')+(k=='HJ'||k=='PV'?' higher':' farther')};
let memo={};
function people(){const S=TT.S,key=(TT.marksInfo||{}).pulledAt+'|'+S.athletes.length+'|'+S.athletes.map(a=>a.anetId).join();if(memo.key==key)return memo;
  const best={},all=S.athletes.map(a=>{const m=TT.marksOf(a),prs=Object.keys(m).filter(k=>EVENTS[a.g]&&EVENTS[a.g].some(e=>e[0]==k)).map(k=>({k,...TT.pr(a,k)})).filter(x=>x.mark);
    prs.forEach(x=>(best[a.g+x.k]=best[a.g+x.k]||[]).push(x));
    let up=null;prs.forEach(({k})=>{const gs=[...new Set(m[k].map(r=>r[0]))].sort((x,y)=>x-y),g=gs.at(-1),f=gs.at(-2);if(f!=g-1||g<a.grade-1)return;
      const n=TT.pr(a,k,g),o=TT.pr(a,k,f),d=FIELD.has(k)?n.val-o.val:o.val-n.val,w=d/o.val*(FIELD.has(k)?.35:1);if(d>0&&(!up||w>up.w))up={k,d,w,from:o,to:n,f,g}});
    return {a,prs,up}}).filter(x=>x.prs.length);
  Object.values(best).forEach(l=>l.sort((x,y)=>FIELD.has(x.k)?y.val-x.val:x.val-y.val).forEach((x,i)=>{x.n=l.findIndex(y=>y.val==x.val)+1}));
  all.forEach(x=>x.prs.sort((p,q)=>p.n-q.n));
  const deck=all.slice();for(let i=deck.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[deck[i],deck[j]]=[deck[j],deck[i]]}
  return memo={key,deck,ups:all.filter(x=>x.up).sort((p,q)=>q.up.w-p.up.w).slice(0,5)}}
let at=0,paused=calm.matches,hold=false,nId=0;
const ORD=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
const link=a=>has('athlete')?'#athlete/'+encodeURIComponent(a.id):'#roster';
const up1=(a,u)=>`${diffTxt(u.k,u.d)} in the ${esc(evn(a.g,u.k).toLowerCase())}`;
function face({a,prs,up}){return `<div class="sh-art">${TT.SCN(TT.SKEY(prs[0].k),a.g,'sp'+(nId++))}</div><div class="sh-who"><h3><a href="${link(a)}">${esc(a.first)} ${esc(a.last)}</a></h3>
  <p class="meta">Grade ${esc(a.grade)}, ${esc(LEVELS[a.level]||'')} ${esc(a.group)}</p>
  <div class="sh-prs">${prs.slice(0,3).map(p=>`<div><span>${esc(evn(a.g,p.k))}</span><b>${esc(p.mark)}</b><small>${p.n<=10?(p.n==1?'Best':ORD(p.n))+' on the team':'Personal best'}</small></div>`).join('')}</div>
  ${up?`<p class="sh-up"><b>${up1(a,up)}</b> <span>${esc(up.from.mark)} in ${ORD(up.f)} grade, ${esc(up.to.mark)} in ${ORD(up.g)}</span></p>`:`<p class="sh-up sh-up0">${prs.length>3?`Has marks in ${prs.length} events.`:'Ready for a new personal best this season.'}</p>`}</div>`}
function spotlight(){const p=people();if(!p.deck.length){const n={};TT.S.athletes.forEach(a=>n[a.group]=(n[a.group]||0)+1);
    return TT.S.athletes.length?`${TT.head('Meet the Cougars')}<div class="sh-go sh-grp">${Object.keys(GROUPS).filter(g=>n[g]).map(g=>`<a href="#roster"><b>${n[g]}</b>${g}</a>`).join('')}</div>`:''}
  return `${TT.head('Cougars spotlight',`<span class="sh-ctl"><button type="button" class="mini" data-sh="prev" aria-label="Previous athlete">‹</button><button type="button" class="mini" data-sh="pause" id="shPause"></button><button type="button" class="mini" data-sh="next" aria-label="Next athlete">›</button></span>`)}
  <div class="sh-sp"><article class="card sh-face" id="shFace">${face(p.deck[at%p.deck.length])}</article>
  ${p.ups.length?`<div class="card sh-ups"><h3>Biggest improvement</h3><p class="meta">Last season against the season before</p><ol>${p.ups.map(x=>`<li><a href="${link(x.a)}"><b>${esc(x.a.first)} ${esc(x.a.last)}</b><span>${up1(x.a,x.up)}</span></a></li>`).join('')}</ol></div>`:''}</div>`}
function paintPause(){const b=$('#shPause');if(b){b.textContent=paused?'Play':'Pause';b.setAttribute('aria-label',paused?'Play the slideshow':'Pause the slideshow')}}
function swap(el,fn){if(calm.matches)return fn();const a=el.animate([{opacity:1},{opacity:0}],{duration:160});a.onfinish=()=>{if(!el.isConnected)return;fn();el.animate([{opacity:0},{opacity:1}],{duration:260})}}
function spot(d,user){const el=$('#shFace'),p=people();if(!el||!p.deck.length)return;if(user)tick=0;at=(at+d+p.deck.length)%p.deck.length;swap(el,()=>{el.innerHTML=face(p.deck[at])})}

/* ---------- record cards ---------- */
let queue=[];
function pick(){const S=TT.S,seen=new Set(),out=[],has1=x=>((S.records[x[0]]||{})[x[1]]||[])[0];queue=queue.filter(has1);
  if(queue.length<8){const l=['M','F'].flatMap(g=>EVENTS[g].map(e=>[g,e[0]])).filter(x=>has1(x)&&!queue.some(q=>q[0]==x[0]&&q[1]==x[1]));for(let i=l.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}queue.push(...l)}
  for(const g of ['M','F','M','F','M','F'])if(out.length<4){const i=queue.findIndex(x=>x[0]==g&&!seen.has(TT.SKEY(x[1])));if(i>=0){const x=queue.splice(i,1)[0];seen.add(TT.SKEY(x[1]));out.push(x)}}
  return out}
const recCard=([g,k])=>{const r=TT.S.records[g][k][0],t=TT.SKEY(k);return `<a class="fun art" href="#records" data-sh-rec="${g}">${TT.SCN(t,g,'sr'+(nId++))}<b>${TT.FUNT[t]}</b><span>${g=='M'?'Boys':'Girls'} ${esc(evn(g,k).toLowerCase())} record: <strong>${esc(r.mark)}</strong><br>${esc(r.name)}, ${esc(r.year)}</span></a>`};
function recs(){const el=$('#shRecs');if(el)swap(el,()=>{el.innerHTML=pick().map(recCard).join('')})}

/* ---------- home page ---------- */
TT.addView('news',()=>{
  const ps=TT.S.posts.slice().sort((a,b)=>a.date<b.date?1:-1),R=pick(),old=ps.slice(3),sp=spotlight();
  return `<section class="band sh-home1"><div class="wrap"><div class="sh-two"><div>${week()}</div><div>${news(ps)}${postForm()}</div></div></div></section>
  ${sp?`<section class="band sh-tight"><div class="wrap" id="shSpot">${sp}</div></section>`:''}
  ${R.length?`<section class="band sh-tight"><div class="wrap">${TT.head('School records',`<button type="button" class="mini" data-sh="recs">Show four more</button>`)}<div class="sh-recs" id="shRecs">${R.map(recCard).join('')}</div></div></section>`:''}
  ${old.length?`<section class="band sh-tight"><div class="wrap"><details class="sh-old"><summary>Older news (${old.length})</summary><div class="grid3">${old.map(p=>post(p)).join('')}</div></details></div></section>`:''}`});

let tick=0;
setInterval(()=>{if(document.hidden||paused||hold||TT.route!='news'||!$('#shFace')||document.querySelector('dialog[open]'))return;const r=$('#shFace').getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;if(++tick>=8){tick=0;spot(1)}},1000);
['pointerover','focusin'].forEach(t=>$('#view').addEventListener(t,e=>{hold=!!e.target.closest('.sh-sp')&&(t=='focusin'||e.pointerType=='mouse')}));
$('#view').addEventListener('pointerleave',()=>{hold=false});$('#view').addEventListener('focusout',()=>{hold=false});

TT.after((r,param)=>{chrome(r,param);if(r=='news'){hero();paintPause()}
  if(r=='coaches')$$('#view .pic').forEach(p=>{p.textContent=(p.textContent.match(/\p{L}/gu)||['T']).slice(0,2).join('').toUpperCase()})});
TT.onBoot(()=>{
  $$('#tabs a,.sh-bar a').forEach(a=>{if(!has(a.getAttribute('href').slice(1)))a.hidden=true});
  let n=0;const t=setInterval(()=>{if(TT.marksInfo||++n>60){clearInterval(t);const s=$('#shSpot');if(TT.marksInfo&&TT.route=='news'){if(s){s.innerHTML=spotlight();paintPause()}else if(!TT.typing())TT.render()}}},250)});

/* ---------- offline + app ---------- */
function net(){const o=$('#shOff'),off=navigator.onLine===false;o.hidden=!off;o.textContent=off?'No signal. You are seeing the last saved copy.':''}
addEventListener('online',()=>{net();if(!TT.COACH&&!TT.typing())TT.pull()});addEventListener('offline',net);net();
const tint=()=>{$('meta[name=theme-color]').content={modern:'#ffffff',legend:'#1b0306'}[document.documentElement.dataset.skin]||'#0b0b0c'};
new MutationObserver(tint).observe(document.documentElement,{attributes:true,attributeFilter:['data-skin']});tint();
if('serviceWorker' in navigator&&isSecureContext)addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{}));
})();
