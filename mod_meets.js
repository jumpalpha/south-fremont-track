/* mod_meets: season schedule (#meets), meet pages (#meets/ID), add to calendar, and the athlete sign-up flow (#signup/MEET/step).
   Public extras live on the meet object: end (last day, inclusive), key, bus, bring, info, results, keep.
   District and State come from TT.SEASON until they are in the saved list. data/schedule.json is the athletic.net calendar coaches compare against. */
(()=>{
const T=window.TT,{esc,fmt,pd,ds,add,TODAY,SEASON,LIMIT}=T;
const S=()=>T.S,view=T.$('#view');
const store=s=>({get(k,d){try{const v=JSON.parse(s().getItem(k));return v??d}catch(e){return d}},set(k,v){try{s().setItem(k,JSON.stringify(v))}catch(e){}}});
const LS=store(()=>localStorage),SS=store(()=>sessionStorage);

/* ---------- dates ---------- */
const TZ='America/Boise',DAY=864e5;
const daysTo=d=>Math.round((pd(d)-pd(TODAY))/DAY);
const last=m=>m.end&&m.end>m.date?m.end:m.date;
const multi=m=>last(m)!=m.date;
const isPast=m=>last(m)<TODAY;
const when=m=>{const n=daysTo(m.date);return isPast(m)?'Finished':n<0?'On now':n==0?'Today':n==1?'Tomorrow':`In ${n} days`};
const LD={weekday:'long',month:'long',day:'numeric'};
const long=m=>fmt(m.date,LD)+(multi(m)?' to '+fmt(last(m),LD):'');
const span=m=>multi(m)?`${fmt(m.date)} to ${m.date.slice(0,7)==last(m).slice(0,7)?pd(last(m)).getDate():fmt(last(m))}`:fmt(m.date,{weekday:'short',month:'short',day:'numeric'});
const wall=t=>{const o={};new Intl.DateTimeFormat('en-US',{timeZone:TZ,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(new Date(t)).forEach(p=>o[p.type]=p.value);return `${o.year}-${o.month}-${o.day}T${o.hour}:${o.minute}`};
const offAt=t=>Math.round((Date.parse(wall(t)+':00Z')-t)/6e4);
/* a clock time typed by a coach is Mountain time, whatever the device is set to */
const toIso=l=>{const t=Date.parse(l+':00Z');let o=offAt(t);o=offAt(t-o*6e4);const a=Math.abs(o),p=n=>String(n).padStart(2,'0');return `${l}:00${o<0?'-':'+'}${p(a/60|0)}:${p(a%60)}`};
const dueAt=m=>{const t=m.regEnd?Date.parse(m.regEnd):NaN;return isNaN(t)?null:t};
const dueTxt=m=>new Date(dueAt(m)).toLocaleString('en-US',{timeZone:TZ,weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const late=m=>{const t=dueAt(m);return t!=null&&t<Date.now()};

/* ---------- the season list ---------- */
const near=(re,k,d)=>S().meets.some(m=>m.key==k||m.id=='season-'+k||(re.test(m.name||'')&&m.date&&Math.abs(pd(m.date)-pd(d))<=4.5*DAY));
function season(){
  const L=S().meets.filter(m=>m&&/^\d{4}-\d\d-\d\d$/.test(m.date||''));
  if(!near(/\bdistricts?\b/i,'district',SEASON.district))L.push({id:'season-district',name:'District championship',date:SEASON.district,loc:'',fixed:true});
  if(!near(/\bstate\b/i,'state',SEASON.state))L.push({id:'season-state',name:'State championship',date:SEASON.state,end:SEASON.stateEnd,loc:'',fixed:true});
  return L.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
}
const find=id=>season().find(m=>m.id==id);
const saved=id=>S().meets.find(m=>m.id==id);
/* District and State become saved meets the first time a coach changes them */
function real(id){let m=saved(id);if(!m){const f=find(id);if(!f)return null;m={...f};delete m.fixed;S().meets.push(m)}return m}
const loading=()=>T.API&&!('teamCode' in S());
const big=m=>/\b(district|state)\b.*champ/i.test(m.name||'');

/* ---------- links ---------- */
const known=l=>l&&!/^\s*(tba|tbd|away|home)\b/i.test(l);
const mapUrl=l=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(/,|\bidaho\b(?! falls)/i.test(l)?l:l+', Idaho');
const anet=(m,p='')=>m.anetId?`https://www.athletic.net/TrackAndField/meet/${encodeURIComponent(m.anetId)}${p}`:'';
const okUrl=u=>/^https?:\/\/[^\s]+$/i.test(u||'')?u:'';
const resUrl=m=>okUrl(m.results)||anet(m,'/results');
const href=(m,x='')=>'#meets/'+encodeURIComponent(m.id)+x;
const suHref=(m,x='')=>'#signup/'+encodeURIComponent(m.id)+x;
const I={
  pin:'<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  cal:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',out:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  bus:'<rect x="4" y="4" width="16" height="13" rx="2.5"/><path d="M4 11h16M8 17v3M16 17v3M8 14h.01M16 14h.01"/>',
  bag:'<path d="M6 8h12l1 12H5L6 8zM9 8V6a3 3 0 0 1 6 0v2"/>',list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  check:'<path d="M5 12l5 5 9-10"/>',warn:'<path d="M12 4 3 20h18L12 4zM12 10v4M12 17h.01"/>',left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="M9 5l7 7-7 7"/>'};
const ic=(n,s=18)=>`<svg class="mt-i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
const place=m=>known(m.loc)?`<a class="mt-loc" href="${esc(mapUrl(m.loc))}" target="_blank" rel="noopener" aria-label="${esc(m.loc)}, open in maps">${ic('pin')}${esc(m.loc)}</a>`:`<span class="mt-loc">${ic('pin')}${m.loc&&!/^\s*tb[ad]/i.test(m.loc)?esc(m.loc):'Place to be posted'}</span>`;

/* ---------- calendar files ---------- */
const enc=new TextEncoder();
const icsEsc=s=>String(s??'').replace(/\r\n?/g,'\n').replace(/[\x00-\x09\x0b-\x1f\x7f]/g,' ').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
/* 75 bytes a line at most, never cutting a letter in half; continued lines start with a space */
const fold=l=>{let out='',n=0;for(const c of l){const b=enc.encode(c).length;if(n+b>75){out+='\r\n ';n=1}out+=c;n+=b}return out};
const pageUrl=m=>location.origin+location.pathname+href(m);
const about=m=>[m.bus&&'Bus: '+m.bus,m.bring&&'Bring: '+m.bring,m.info,dueAt(m)!=null&&'Entries due: '+dueTxt(m),m.anetId&&'athletic.net: '+anet(m),'Details: '+pageUrl(m)].filter(Boolean).join('\n');
const nd=s=>s.replace(/-/g,''),endX=m=>nd(add(last(m),1)); /* calendar end dates are the day after the last day */
function ics(list){
  const now=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//South Fremont Cougars//Track and Field//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Cougars Track and Field'];
  list.forEach(m=>{L.push('BEGIN:VEVENT',`UID:${String(m.id).replace(/[^\w.-]/g,'_')}@south-fremont-track.jumpalpha.github.io`,'DTSTAMP:'+now,'DTSTART;VALUE=DATE:'+nd(m.date),'DTEND;VALUE=DATE:'+endX(m),
    'SUMMARY:'+icsEsc('Cougars track: '+m.name));if(known(m.loc))L.push('LOCATION:'+icsEsc(m.loc));L.push('DESCRIPTION:'+icsEsc(about(m)),'URL:'+pageUrl(m),'TRANSP:TRANSPARENT','END:VEVENT')});
  L.push('END:VCALENDAR');return L.map(fold).join('\r\n')+'\r\n';
}
const gcal=m=>'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('Cougars track: '+m.name)+`&dates=${nd(m.date)}/${endX(m)}`+'&details='+encodeURIComponent(about(m))+(known(m.loc)?'&location='+encodeURIComponent(m.loc):'');
function download(list,name){const u=URL.createObjectURL(new Blob([ics(list)],{type:'text/calendar;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=name+'.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}
const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,50)||'meet';
const calMenu=m=>`<details class="mt-add"><summary class="mini">${ic('cal')}Add to calendar</summary><div class="mt-pop">
  <button type="button" data-mt-ics="${esc(m.id)}"><b>Apple or Outlook</b><small>Downloads a calendar file</small></button>
  <a href="${esc(gcal(m))}" target="_blank" rel="noopener"><b>Google Calendar</b><small>Opens in a new tab</small></a></div></details>`;

/* ---------- shared bits ---------- */
const bib=(m,cls='')=>{const w=multi(m),two=w&&m.date.slice(0,7)==last(m).slice(0,7),wd=d=>fmt(d,{weekday:'short'});
  return `<div class="mt-bib ${cls} ${two?'mt-two':''} ${big(m)?'mt-big':''}" aria-hidden="true"><span>${fmt(m.date,{month:'short'})}</span><b>${pd(m.date).getDate()}${two?'-'+pd(last(m)).getDate():''}</b><em>${wd(m.date)}${w?'-'+wd(last(m)):''}</em></div>`};
const isOpen=m=>!!m.signupOpen&&m.date>=TODAY;
const status=m=>isOpen(m)?'<span class="mt-st mt-open">Sign-ups open</span>':m.date>=TODAY?'<span class="mt-st">Sign-ups closed</span>':'';
const due=m=>{const t=dueAt(m);if(t==null||isPast(m))return '';const l=t<Date.now(),soon=!l&&t-Date.now()<3*DAY;return `<span class="mt-due ${l||soon?'mt-hot':''}">${ic('clock',16)}${l?'Entries closed':'Entries due'} ${esc(dueTxt(m))}</span>`};
const days2=m=>multi(m)?`<span class="mt-due">${ic('cal',16)}${span(m)}</span>`:'';
const lateBox=m=>late(m)?`<p class="mt-warn" role="note">${ic('warn',20)}<span><b>The entry deadline has passed.</b> It was ${esc(dueTxt(m))}. You can still send this, but talk to a coach right away. They may not be able to add you.</span></p>`:'';
const ext=(u,t)=>`<a class="mini" href="${esc(u)}" target="_blank" rel="noopener">${t}${ic('out',15)}</a>`;
const toggle=m=>T.COACH&&m.date>=TODAY?`<button type="button" class="mini mt-sw" role="switch" id="mtsw-${esc(m.id)}" data-mt-open="${esc(m.id)}" aria-checked="${!!m.signupOpen}" aria-label="Sign-ups for ${esc(m.name)}"><i></i>Sign-ups ${m.signupOpen?'on':'off'}</button>`:'';
const wait=t=>`<section class="band mt"><div class="wrap">${T.head(t)}<div class="card mt-wait" role="status"><i></i><div><b>Getting the latest from the team server</b><p class="meta">This can take a few seconds. If nothing shows up, check your connection and refresh.</p></div></div></div></section>`;

/* a re-render replaces the page, so remember what had focus and put it back */
let keep=null,lastKey='';
const hold=()=>{const a=document.activeElement;keep=a&&/^mt/.test(a.id||'')?{id:a.id,s:a.selectionStart,e:a.selectionEnd}:null};
const refocus=()=>{if(!keep)return false;const e=document.getElementById(keep.id);if(!e)return false;e.focus({preventScroll:true});try{if(keep.s!=null)e.setSelectionRange(keep.s,keep.e)}catch(x){}return true};

/* ---------- schedule check (coaches): saved meets against the athletic.net calendar ---------- */
let SCH=null,schBusy=false,schOpen=false;const pick={};
function loadSch(){if(SCH||schBusy||!T.COACH)return;schBusy=true;
  fetch('data/schedule.json').then(r=>r.json()).then(j=>{SCH=(j.meets||[]).filter(m=>m&&m.name&&m.date);if(T.route=='meets'&&!T.param&&!T.typing())T.render()}).catch(()=>{setTimeout(()=>{schBusy=false},15000)})}
const words=s=>[...new Set(String(s).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(w=>w&&!/^(the|and|of|track|field|meet|invite|invitational|classic|championships?|ihsaa|sample)$/.test(w)))];
const alike=(a,b)=>{const x=words(a),y=words(b);if(!x.length||!y.length)return String(a).toLowerCase()==String(b).toLowerCase();const n=x.filter(w=>y.includes(w)).length;return n/Math.min(x.length,y.length)>=.6&&n/Math.max(x.length,y.length)>=.4};
function diff(){
  if(!SCH)return [];
  const ms=S().meets,used=new Set(),hit=new Map(),take=(c,m)=>{if(m){hit.set(c,m);used.add(m.id)}};
  SCH.forEach(c=>take(c,ms.find(m=>!used.has(m.id)&&((c.anetId&&m.anetId==c.anetId)||(c.key&&m.key==c.key)))));
  SCH.forEach(c=>{if(!hit.has(c))take(c,ms.filter(m=>!used.has(m.id)&&m.date&&!(m.anetId&&c.anetId)&&Math.abs(pd(m.date)-pd(c.date))<=10.5*DAY&&alike(m.name,c.name)).sort((a,b)=>Math.abs(pd(a.date)-pd(c.date))-Math.abs(pd(b.date)-pd(c.date)))[0])});
  const out=[];
  SCH.forEach(c=>{const m=hit.get(c);if(!m){out.push({t:'new',id:'n:'+(c.anetId||c.key||c.name),c});return}
    const w=[];if(m.name!=c.name)w.push(['name',`Name was <s>${esc(m.name)}</s>, now <b>${esc(c.name)}</b>`]);
    if(m.date!=c.date||last(m)!=last(c))w.push(['date',`Date was <s>${span(m)}</s>, now <b>${span(c)}</b>`]);
    if(c.loc&&!String(m.loc||'').toLowerCase().includes(c.loc.toLowerCase()))w.push(['loc',m.loc?`Place was <s>${esc(m.loc)}</s>, now <b>${esc(c.loc)}</b>`:`Place is now <b>${esc(c.loc)}</b>`]);
    if(c.anetId&&!m.anetId)w.push(['anetId','Now has a page on athletic.net']);
    if(w.length)out.push({t:'chg',id:'c:'+m.id,c,m,w})});
  ms.forEach(m=>{if(!used.has(m.id)&&(m.anetId||m.key)&&!m.keep&&!isPast(m))out.push({t:'gone',id:'g:'+m.id,m})});
  return out;
}
const on=r=>pick[r.id]??r.t!='gone';
const used=m=>{const s=new Set([...Object.entries(S().entries[m.id]||{}).filter(([,l])=>l&&l.length).map(x=>x[0]),...Object.keys((S().signups||{})[m.id]||{})]).size;return s?`${s} ${s==1?'athlete has':'athletes have'} entries or sign-ups here.`:''};
const applyTxt=R=>{const n=R.filter(on).length;return n?`Apply ${n} ${n==1?'change':'changes'}`:'Nothing checked'};
function schCard(){
  if(!T.COACH||loading())return '';const R=diff();if(!R.length)return '';
  const n=t=>R.filter(r=>r.t==t).length,sum=[n('new')&&n('new')+' new',n('chg')&&n('chg')+' changed',n('gone')&&n('gone')+' no longer listed'].filter(Boolean).join(', ');
  const item=r=>{const x=r.t=='new'?`<b>${esc(r.c.name)}</b><small>${span(r.c)}${r.c.loc?' · '+esc(r.c.loc):''}</small>`:r.t=='chg'?`<b>${esc(r.c.name)}</b>${r.w.map(w=>`<small>${w[1]}</small>`).join('')}`:`<b>${esc(r.m.name)}</b><small>${span(r.m)}. Check this to remove it from our schedule. ${used(r.m)}</small>`;
    return `<li><label><input type="checkbox" id="mtsc-${esc(r.id)}" data-mt-sc="${esc(r.id)}" ${on(r)?'checked':''}><span>${x}</span></label>${r.t=='gone'?`<button type="button" class="mini" data-mt-keep="${esc(r.m.id)}" aria-label="Keep ${esc(r.m.name)} on our schedule">Keep it</button>`:''}</li>`};
  const sec=(t,h)=>n(t)?`<h4>${h}</h4><ul>${R.filter(r=>r.t==t).map(item).join('')}</ul>`:'';
  return `<details class="card mt-sch" ${schOpen?'open':''}><summary>${ic('cal',22)}<span><b>Schedule check</b><small>athletic.net does not match our list: ${sum}</small></span><em class="mini">Review</em></summary>
    ${sec('new','New on athletic.net')}${sec('chg','Changed')}${sec('gone','No longer listed on athletic.net')}
    <div class="mt-acts"><button class="btn" type="button" id="mtApply" data-mt-apply ${R.some(on)?'':'disabled'}>${applyTxt(R)}</button></div><p class="meta">Entries, sign-ups, bus times and notes stay with each meet. You can undo right after.</p></details>`;
}
function applySch(){
  const R=diff().filter(on),B=[],added=[];if(!R.length)return;
  R.forEach(r=>{const c=r.c;
    if(r.t=='gone'){B.push({...r.m});S().meets.splice(S().meets.indexOf(r.m),1);return}
    if(r.t=='new'){let id=/^(district|state)$/.test(c.key||'')?'season-'+c.key:'mt'+(c.anetId||'-'+slug(c.key||c.name));if(saved(id))id=T.uid();
      const m={id,name:c.name,date:c.date,loc:c.loc||''};if(c.end)m.end=c.end;if(c.anetId)m.anetId=c.anetId;if(c.key)m.key=c.key;S().meets.push(m);added.push(id);return}
    const m=r.m;B.push({...m});r.w.forEach(([k])=>{if(k=='date'){m.date=c.date;if(c.end)m.end=c.end;else delete m.end}else m[k]=c[k]});if(c.key)m.key=c.key});
  S().meets.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
  Object.keys(pick).forEach(k=>delete pick[k]);schOpen=false;undo={t:`Schedule updated: ${R.length} ${R.length==1?'change':'changes'}.`,B,added};T.redraw();const u=T.$('#mtUndo');if(u)u.focus();
}
function doUndo(){const u=undo;undo=null;if(!u)return;let L=S().meets.filter(m=>!u.added.includes(m.id));
  u.B.forEach(b=>{const i=L.findIndex(m=>m.id==b.id);if(i<0)L.push(b);else L[i]=b});S().meets=L.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);T.redraw()}

/* ---------- #meets ---------- */
let mode=LS.get('sfMtView','list')=='cal'?'cal':'list',cal={ym:'',day:''},undo=null;
function row(m){
  const past=isPast(m),r=past&&resUrl(m);
  return `<li class="mt-row ${past?'mt-past':''}">${bib(m)}<article class="card mt-card"><div class="mt-top"><h3><a href="${href(m)}">${esc(m.name)}</a></h3><span class="mt-when">${when(m)}</span></div>
    <div class="mt-facts">${days2(m)}${place(m)}${status(m)}${due(m)}</div>
    <div class="mt-acts">${isOpen(m)?`<a class="btn" href="${suHref(m)}">Sign up</a>`:''}${r?ext(r,'Results'):''}${!past?calMenu(m):''}${m.anetId&&!past?ext(anet(m),'athletic.net'):''}${toggle(m)}</div></article></li>`;
}
function nextCard(m){
  const n=daysTo(m.date);
  return `<article class="card mt-next"><div class="mt-count">${n>1?`<b>${n}</b><span>days to go</span>`:`<b class="mt-word">${n==1?'Tomorrow':n==0?'Today':'On now'}</b>`}</div>
    <div class="mt-nb"><span class="tag">Next meet</span><h3><a href="${href(m)}">${esc(m.name)}</a></h3><p class="mt-date">${long(m)}</p><div class="mt-facts">${place(m)}${status(m)}${due(m)}${m.bus?`<span class="mt-due">${ic('bus',16)}Bus: ${esc(m.bus)}</span>`:''}</div>
    <div class="mt-acts">${isOpen(m)?`<a class="btn" href="${suHref(m)}">Sign up for this meet</a><a class="mini" href="${href(m)}">Meet info</a>`:`<a class="btn" href="${href(m)}">Meet info</a>`}${calMenu(m)}${m.anetId?ext(anet(m),'athletic.net'):''}${toggle(m)}</div></div></article>`;
}
const undoBar=()=>undo?`<div class="mt-undo" role="status"><span>${esc(undo.t)}</span><button class="mini" type="button" id="mtUndo" data-mt-undo>Undo</button><button class="mini" type="button" data-mt-undox>Dismiss</button></div>`:'';
function listPage(){
  if(loading()&&!S().meets.length)return wait('Meets');
  const all=season(),up=all.filter(m=>!isPast(m)),past=all.filter(isPast).reverse(),nx=up[0],open=up.filter(isOpen).length;
  return `<section class="band mt"><div class="wrap">
    <div class="sec mt-sec"><h2 class="mt-h" tabindex="-1">Meets</h2><div class="mt-tools"><div class="chips" role="group" aria-label="View"><button class="chip" type="button" id="mtList" data-mt-mode="list" aria-pressed="${mode=='list'}">List</button><button class="chip" type="button" id="mtCal" data-mt-mode="cal" aria-pressed="${mode=='cal'}">Calendar</button></div>
      ${up.length?`<button class="mini" type="button" data-mt-season>${ic('cal')}Add whole season</button>`:''}${T.COACH?'<a class="mini" href="#meets/new">+ Add a meet</a>':''}</div></div>
    ${undoBar()}${schCard()}
    ${mode=='cal'?`<div id="mtCalBox">${calBox()}</div>`:`${nx?nextCard(nx):'<div class="empty">The season is finished. Results are below.</div>'}
    ${up.length>1?`<div class="mt-sub"><h3>Coming up</h3><span class="meta">${up.length-1} more ${up.length==2?'meet':'meets'}${open?` · ${open} open for sign-ups`:''}</span></div><ol class="mt-line">${up.slice(1).map(row).join('')}</ol>`:''}
    ${past.length?`<div class="mt-sub"><h3>Finished</h3></div><ol class="mt-line">${past.map(row).join('')}</ol>`:''}`}
    <p class="note">"Add whole season" saves one calendar file. Open it on your phone or in Outlook. For Google Calendar, use a computer: Settings, then Import. Dates can change, so check back here.</p>
  </div></section>`;
}
/* month view: meets + practices */
const ymOf=d=>d.slice(0,7);
const pracs=()=>S().practices.filter(p=>p&&/^\d{4}-\d\d-\d\d$/.test(p.date||''));
const onDay=d=>({ms:season().filter(m=>m.date<=d&&last(m)>=d),ps:pracs().filter(p=>p.date==d)});
function calBox(){
  const sp=[...season().flatMap(m=>[m.date,last(m)]),...pracs().map(p=>p.date),TODAY].sort(),lo=ymOf(sp[0]),hi=ymOf(sp[sp.length-1]);
  if(!cal.ym){const nx=[...season().filter(m=>!isPast(m)).map(m=>m.date<TODAY?TODAY:m.date),...pracs().map(p=>p.date).filter(d=>d>=TODAY)].sort()[0];cal.ym=ymOf(nx||TODAY);cal.day=nx||TODAY}
  const first=cal.ym+'-01',d0=pd(first),start=add(first,-d0.getDay()),n=new Date(d0.getFullYear(),d0.getMonth()+1,0).getDate(),cells=Math.ceil((d0.getDay()+n)/7)*7;
  let g='';for(let i=0;i<cells;i++){const d=add(start,i);if(ymOf(d)!=cal.ym){g+='<div class="mt-cell mt-out"></div>';continue}
    const o=onDay(d),lab=[fmt(d,LD),...o.ms.map(m=>'Meet: '+m.name),...o.ps.map(p=>'Practice '+(p.time||''))].join('. ');
    g+=`<button type="button" class="mt-cell ${d==TODAY?'mt-today':''}" id="mtd-${d}" data-mt-day="${d}" aria-pressed="${d==cal.day}" aria-label="${esc(lab)}"><b>${pd(d).getDate()}</b>${o.ms.map(m=>`<span class="mt-ev">${esc(m.name)}</span>`).join('')}${o.ps.length?`<span class="mt-ev mt-pr">Practice ${esc(o.ps[0].time||'')}</span>`:''}</button>`}
  return `<div class="mt-calwrap"><div class="card mt-month"><div class="mt-mh"><button type="button" class="mini mt-sq" id="mtPrev" data-mt-mon="-1" aria-label="Month before" ${cal.ym<=lo?'disabled':''}>${ic('left')}</button><h3 aria-live="polite">${fmt(first,{month:'long',year:'numeric'})}</h3><button type="button" class="mini mt-sq" id="mtNext" data-mt-mon="1" aria-label="Month after" ${cal.ym>=hi?'disabled':''}>${ic('right')}</button></div>
    <div class="mt-dow" aria-hidden="true">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(x=>`<span>${x}</span>`).join('')}</div><div class="mt-grid">${g}</div>
    <div class="mt-key"><span><i></i>Meet</span><span><i class="mt-pr"></i>Practice</span></div></div>
    <div class="mt-agenda" aria-live="polite">${agenda()}</div></div>`;
}
function agenda(){const d=cal.day;if(!d||ymOf(d)!=cal.ym)return '<p class="meta">Tap a day to see what is on.</p>';const o=onDay(d);
  return `<h3>${fmt(d,LD)}</h3>${o.ms.map(m=>`<article class="card mt-card"><div class="mt-top"><h3><a href="${href(m)}">${esc(m.name)}</a></h3><span class="mt-when">${when(m)}</span></div><div class="mt-facts">${days2(m)}${place(m)}${status(m)}${due(m)}</div><div class="mt-acts">${isOpen(m)?`<a class="btn" href="${suHref(m)}">Sign up</a>`:''}<a class="mini" href="${href(m)}">Meet info</a></div></article>`).join('')}
  ${o.ps.map(p=>`<article class="card mt-card"><span class="tag">Practice</span><p class="mt-date">${esc(p.time||'')}${p.place?' · '+esc(p.place):''}</p>${p.team?`<p>${esc(p.team)}</p>`:''}<a class="mt-a" href="#practice">See the full practice plan</a></article>`).join('')}
  ${!o.ms.length&&!o.ps.length?'<p class="meta">Nothing scheduled this day.</p>':''}`}
const paintCal=()=>{const b=T.$('#mtCalBox');if(!b)return;hold();b.innerHTML=calBox();refocus()};

/* ---------- #meets/ID ---------- */
const nl=s=>esc(s).replace(/\n/g,'<br>');
function detail(m){
  const past=isPast(m),r=m.date<=TODAY&&resUrl(m),nw=Object.values((S().signups||{})[m.id]||{}).filter(x=>x.st=='new').length,sv=!!saved(m.id);
  const info=[['bus','Bus',m.bus],['bag','What to bring',m.bring],['list','Schedule and notes',m.info]].filter(x=>x[2]);
  return `<section class="band mt"><div class="wrap"><a class="mt-back" href="#meets">${ic('left')}All meets</a>
    <div class="mt-dh">${bib(m,'mt-xl')}<div><h2 class="mt-h" tabindex="-1">${esc(m.name)}</h2><p class="mt-date">${long(m)} · <b>${when(m)}</b></p><div class="mt-facts">${place(m)}${status(m)}${due(m)}</div></div></div>
    <div class="mt-acts mt-main">${isOpen(m)?`<a class="btn big" href="${suHref(m)}">Sign up for this meet</a>`:''}${r?`<a class="btn big" href="${esc(r)}" target="_blank" rel="noopener">See results${ic('out')}</a>`:''}${known(m.loc)?`<a class="mini" href="${esc(mapUrl(m.loc))}" target="_blank" rel="noopener">${ic('pin')}Directions</a>`:''}${!past?calMenu(m):''}${m.anetId?ext(anet(m),'Meet page on athletic.net'):''}</div>
    ${isOpen(m)?lateBox(m):m.date>=TODAY?'<p class="meta">Sign-ups are not open for this meet. Coaches open them before each meet.</p>':''}${past&&!r?'<p class="meta">Results will be linked here when a coach adds them.</p>':''}
    <div class="mt-sub"><h3>What to know</h3>${T.COACH?`<a class="mini" href="${href(m,'/edit')}">${info.length?'Edit':'Add bus time and details'}</a>`:''}</div>
    ${info.length?`<div class="mt-info">${info.map(([i,t,x])=>`<div class="card">${ic(i,24)}<h4>${t}</h4><p>${nl(x)}</p></div>`).join('')}</div>`:`<div class="empty">${past?'No details were posted for this meet.':'Bus time, what to bring and the day schedule will be posted here before the meet.'}</div>`}
    ${T.COACH?`<div class="card mt-coach"><h3>Coach tools</h3><div class="mt-acts">${toggle(m)}${sv?`<a class="mini" href="#entries" data-mt-entries="${esc(m.id)}">Entries and sign-ups${nw?` <span class="pill">${nw} new</span>`:''}</a>`:''}<a class="mini" href="${href(m,'/edit')}">Edit meet</a>${sv?`<button class="mini" type="button" data-mt-del="${esc(m.id)}">Delete meet</button>`:''}</div>
      <p class="meta">${m.date>=TODAY?(m.signupOpen?'Athletes can sign up now.':'Turn sign-ups on when you want athletes to pick events.'):'This meet has started, so sign-ups are off.'}</p></div>`:''}
  </div></section>`;
}

/* ---------- add / edit ---------- */
let draft=null;
const FIELDS=['name','date','end','loc','anetId','due','bus','bring','info','results'];
function startDraft(id){const m=id=='new'?{}:find(id)||{},v={};FIELDS.forEach(k=>v[k]=k=='due'?(dueAt(m)!=null?wall(dueAt(m)):''):String(m[k]??''));draft={id,v,was:{...v},msg:''}}
function editor(id){
  if(!draft||draft.id!=id)startDraft(id);
  const v=draft.v,isNew=id=='new',back=isNew?'#meets':'#meets/'+encodeURIComponent(id);
  const f=(k,l,a='',cls='',hint='')=>`<div class="${cls}"><label for="mtf-${k}">${l}</label><input id="mtf-${k}" data-mt-f="${k}" value="${esc(v[k])}" ${a}>${hint?`<small class="meta">${hint}</small>`:''}</div>`,
    ta=(k,l,ph)=>`<div class="full"><label for="mtf-${k}">${l}</label><textarea id="mtf-${k}" data-mt-f="${k}" maxlength="1500" placeholder="${ph}">${esc(v[k])}</textarea></div>`;
  return `<section class="band mt"><div class="wrap"><a class="mt-back" href="${back}">${ic('left')}Back</a>
    <div class="sec"><h2 class="mt-h" tabindex="-1">${isNew?'Add a meet':'Edit meet'}</h2></div>
    <form class="card mt-edit" data-mt-form="edit" novalidate><div class="form">
      ${f('name','Meet name','required maxlength="120"','full')}${f('date','Date','type="date" required')}${f('end','Last day, if more than one','type="date"')}
      ${f('loc','Place','maxlength="120" placeholder="City or school. Outside Idaho, add the state"')}${f('due','Entry deadline (Mountain time)','type="datetime-local"')}</div>
      <h3>For athletes and families</h3><p class="meta">Everyone on the internet can read this. Keep names, phone numbers and health information out.</p>
      <div class="form">${f('bus','Bus time','maxlength="200" placeholder="Leaves the school at 7:15 am, back about 6 pm"','full')}${ta('bring','What to bring','Uniform, spikes, warm-ups, water, lunch')}${ta('info','Schedule and notes','Field events 10:00 am, running events 11:30 am')}</div>
      <h3>Links</h3><div class="form">${f('anetId','athletic.net meet link or number','autocapitalize="off" placeholder="Paste the meet page link"')}${f('results','Results link (empty uses athletic.net)','inputmode="url" autocapitalize="off" placeholder="https://"')}</div>
      <p class="mt-err" id="mtEditMsg" role="alert">${esc(draft.msg)}</p>
      <div class="mt-acts"><button class="btn">${isNew?'Add meet':'Save changes'}</button><a class="mini" href="${back}">Cancel</a></div></form></div></section>`;
}
function saveEdit(){
  const v={};FIELDS.forEach(k=>v[k]=draft.v[k].trim());
  const bad=(k,t)=>{draft.msg=t;T.$('#mtEditMsg').textContent=t;const i=document.getElementById('mtf-'+k);if(i)i.focus()};
  if(!v.name)return bad('name','Give the meet a name.');
  if(!/^\d{4}-\d\d-\d\d$/.test(v.date))return bad('date','Pick the date.');
  if(v.end&&v.end<v.date)return bad('end','The last day has to be after the first day.');
  if(v.anetId){const x=/meet\/(\d+)/i.exec(v.anetId)||/^(\d+)$/.exec(v.anetId);if(!x)return bad('anetId','That does not look like an athletic.net meet. Paste the link from the meet page.');v.anetId=x[1]}
  if(v.results&&!okUrl(v.results))return bad('results','The results link has to start with https://');
  const isNew=draft.id=='new';let m;
  if(isNew){m={id:T.uid(),loc:''};S().meets.push(m)}else m=real(draft.id);
  if(!m)return bad('name','Another coach deleted this meet. Copy anything you need, then add it again.');
  if(v.end==v.date)v.end='';
  /* write only what this coach changed, so two coaches can edit the same meet */
  FIELDS.forEach(k=>{if(!isNew&&v[k]==draft.was[k].trim())return;const K=k=='due'?'regEnd':k;if(!v[k]){if(k=='loc')m.loc='';else delete m[K]}else m[K]=k=='due'?toIso(v.due.slice(0,16)):k=='anetId'?+v[k]:v[k]});
  draft=null;T.save();T.drawTrack();T.go(href(m));
}
function del(id){const m=saved(id);if(!m)return;undo={t:`Deleted ${m.name}.`,B:[{...m}],added:[]};S().meets.splice(S().meets.indexOf(m),1);T.save();T.drawTrack();T.go('#meets')}

T.addView('meets',()=>{hold();const p=T.param||'';
  if(!p){loadSch();return listPage()}
  if(p=='new'&&T.COACH)return editor('new');
  const ed=/\/edit$/.test(p),id=ed?p.slice(0,-5):p,m=find(id);
  if(!m&&loading())return wait('Meet');
  if(!m&&!(ed&&draft))return `<section class="band mt"><div class="wrap">${T.head('Meet not found')}<div class="empty">This meet is not on the schedule any more. <a class="mt-a" href="#meets">See all meets</a></div></div></section>`;
  return ed&&T.COACH?editor(id):detail(m);
});

/* ================= #signup ================= */
let me=LS.get('sfMtAth','');
const pend=SS.get('sfMtPicks',{}),mine=LS.get('sfMtSent',{});
let code='';try{code=localStorage.getItem('sfTeamCode')||''}catch(e){}
let sending=false,sendMsg='',query='';
const A=()=>S().athletes.find(a=>a.id==me);
const key=m=>m.id+'|'+me;
/* picks for this athlete and meet; starts from what was last sent on this device */
const picks=m=>{const k=key(m);return pend[k]||(pend[k]={ev:((mine[k]||{}).ev||[]).slice(),relay:!!(mine[k]||{}).relay,note:''})};
const keepPicks=()=>SS.set('sfMtPicks',pend);
const route=()=>{const p=(T.param||'').split('/');const st=p.length>1&&/^(name|send|done)$/.test(p[p.length-1])?p.pop():'';return {id:p.join('/'),st}};
const full=a=>esc(a.first)+' '+esc(a.last);
const evN=k=>T.evName(A().g,k);
const steps=(n,m)=>{const a=A(),s=[['Meet','#signup'],['Name',m?suHref(m,'/name'):''],['Events',m&&a?suHref(m):''],['Send','']];
  return `<ol class="mt-steps" aria-label="Step ${n} of 4">${s.map(([t,h],i)=>`<li class="${i+1<n?'mt-did':i+1==n?'mt-cur':''}" ${i+1==n?'aria-current="step"':''}>${i+1<n&&h?`<a href="${h}"><i>${ic('check',14)}</i>${t}</a>`:`<span><i>${i+1}</i>${t}</span>`}</li>`).join('')}</ol>`};
const shell=(n,m,h,body)=>`<section class="band mt mt-su"><div class="wrap">${steps(n,m)}<h2 class="mt-h" tabindex="-1">${h}</h2>${body}</div></section>`;

function stepMeet(gone){
  const ms=T.openMeets(),nx=season().filter(m=>!isPast(m)).slice(0,3),a=A();
  const note=gone?`<p class="mt-warn">${ic('warn',20)}<span>Sign-ups are not open for <b>${esc(gone)}</b>.</span></p>`:'';
  if(!ms.length)return `<section class="band mt"><div class="wrap">${T.head('Meet sign-ups')}${note}<div class="card"><p style="margin:0"><b>No meets are open for sign-ups right now.</b></p><p class="meta" style="margin:4px 0 0">${T.COACH?'Turn sign-ups on for a meet from the <a class="mt-a" href="#meets">Meets page</a>.':'Coaches open sign-ups before each meet. Check back here, or watch the News page.'}</p></div>
    ${nx.length?`<div class="mt-sub"><h3>Next meets</h3><a class="mini" href="#meets">Full schedule</a></div><ol class="mt-line">${nx.map(row).join('')}</ol>`:''}</div></section>`;
  return shell(1,null,'Pick your meet',`${note}${a?`<p class="mt-strip">Signing up <b>${full(a)}</b></p>`:''}<div class="mt-meets">${ms.map(m=>`<a class="card mt-pickm" href="${suHref(m)}">${bib(m)}<span class="mt-pm"><b>${esc(m.name)}</b><small>${when(m)}${m.loc?' · '+esc(m.loc):''}</small>${due(m)}${a&&mine[key(m)]?`<small class="mt-sent">${ic('check',15)}Already sent. Tap to change it.</small>`:''}</span>${ic('right',22)}</a>`).join('')}</div>`);
}
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function names(q){
  const t=norm(q).split(/[\s,]+/).filter(Boolean);if(!t.length)return null;
  return S().athletes.map(a=>{const j=norm(a.first+' '+a.last),w=j.split(/[\s-]+/);return {a,r:t.every(x=>w.some(y=>y.startsWith(x)))?0:t.every(x=>j.includes(x))?1:9}}).filter(x=>x.r<9)
    .sort((x,y)=>x.r-y.r||x.a.first.localeCompare(y.a.first)||x.a.last.localeCompare(y.a.last)).map(x=>x.a);
}
const nameList=()=>{const l=names(query);if(!l)return '<p class="meta">Your name shows up as you type.</p>';
  if(!l.length)return `<div class="empty">No one on the roster matches "${esc(query.trim())}". Check the spelling, or ask a coach to add you.</div>`;
  return l.slice(0,8).map(a=>`<button type="button" class="card mt-who" data-mt-ath="${esc(a.id)}"><i aria-hidden="true">${esc((a.first||'')[0]||'')}${esc((a.last||'')[0]||'')}</i><span><b>${full(a)}</b><small>${a.g=='F'?'Girls':'Boys'}${a.grade?' · Grade '+esc(a.grade):''}${a.group?' · '+esc(a.group):''}</small></span>${ic('right',20)}</button>`).join('')+(l.length>8?`<p class="meta">${l.length-8} more. Keep typing to narrow it down.</p>`:'')};
const stepName=m=>{const a=A();return shell(2,m,'Find your name',`<p class="mt-strip"><b>${esc(m.name)}</b> · ${span(m)}</p>
  <label for="mtName">Type your first or last name</label><input id="mtName" type="search" autocomplete="off" autocapitalize="words" spellcheck="false" value="${esc(query)}" placeholder="Start typing">
  <div id="mtNames" class="mt-names" aria-live="polite">${nameList()}</div>${a?`<a class="mini mt-keep" href="${suHref(m)}">Keep ${full(a)}</a>`:''}`)};

function stepEvents(m){
  const a=A(),p=picks(m),g=T.EVENTS[a.g]||T.EVENTS.M;p.ev=p.ev.filter(k=>g.some(e=>e[0]==k)).slice(0,LIMIT);
  const tile=e=>{const r=T.pr(a,e[0]);return `<button type="button" class="mt-tile" id="mtev-${e[0]}" data-mt-ev="${e[0]}" aria-pressed="${p.ev.includes(e[0])}"><span class="mt-tk" aria-hidden="true">${ic('check',16)}</span>${T.ico(T.EVICON(e[0]),'currentColor',26)}<b>${esc(e[1])}</b>${r?`<small>Your PR <strong>${esc(r.mark)}</strong></small>`:e[2]=='Relays'?'<small>Team of 4</small>':''}</button>`};
  return shell(3,m,'Tap your events',`<p class="mt-strip"><b>${full(a)}</b> · ${esc(m.name)} <a class="mt-a" href="${suHref(m,'/name')}">Not you?</a></p>${lateBox(m)}
   ${['Running','Relays','Field'].map(k=>`<fieldset class="mt-evs"><legend>${k}</legend><div class="mt-tiles">${g.filter(e=>e[2]==k).map(tile).join('')}</div>${k=='Relays'?`<button type="button" class="mt-rel" role="switch" id="mtRel" data-mt-relay aria-checked="${p.relay}"><i></i><span><b>I can fill in on any relay</b><small>Only counts as one of your ${LIMIT} if a coach uses you.</small></span></button>`:''}</fieldset>`).join('')}
   <div class="mt-bar"><div class="mt-cnt" id="mtCnt"></div><a class="btn" id="mtGo" href="${suHref(m,'/send')}">Next</a></div>`);
}
function paintPicks(m,say){const p=picks(m),n=p.ev.length,c=T.$('#mtCnt');if(!c)return;
  view.querySelectorAll('[data-mt-ev]').forEach(b=>{const o=p.ev.includes(b.dataset.mtEv),off=!o&&n>=LIMIT;b.setAttribute('aria-pressed',o);b.classList.toggle('mt-off',off);b.setAttribute('aria-disabled',off)});
  const r=T.$('#mtRel');if(r)r.setAttribute('aria-checked',p.relay);
  c.innerHTML=`<span class="mt-pips" aria-hidden="true">${Array.from({length:LIMIT},(_,i)=>`<i class="${i<n?'mt-on':''}"></i>`).join('')}</span><span role="status"><b>${n} of ${LIMIT}</b><small>${esc(say||(n?p.ev.map(evN).join(', '):p.relay?'Relay fill-in only':'Relays count too'))}</small></span>`;
  const go=T.$('#mtGo'),ok=!!(n||p.relay);go.classList.toggle('mt-no',!ok);go.setAttribute('aria-disabled',!ok);
}
function stepSend(m){
  const a=A(),p=picks(m);
  return shell(4,m,'Check it and send',`<form class="mt-send" data-mt-form="send" novalidate><div class="card mt-recap"><div><b>${full(a)}</b><small>${esc(m.name)} · ${span(m)}</small></div><ul>${p.ev.map(k=>{const r=T.pr(a,k);return `<li>${T.ico(T.EVICON(k),'currentColor',20)}${esc(evN(k))}${r?`<small>PR ${esc(r.mark)}</small>`:''}</li>`}).join('')}${p.relay?`<li>${T.ico('run','currentColor',20)}Any relay, if a coach needs you</li>`:''}</ul><a class="mini" href="${suHref(m)}">Change events</a></div>
   ${lateBox(m)}
   <div><label for="mtNote">Note for coaches (optional)</label><input id="mtNote" maxlength="140" value="${esc(p.note)}" placeholder="Example: I have to leave by 3:00"><small class="meta">Only coaches see this.</small></div>
   <div><label for="mtCode">Team code</label><input id="mtCode" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(code)}" placeholder="Ask your coach"><small class="meta">This device remembers it.</small></div>
   <p class="mt-err" id="mtMsg" role="alert">${esc(sendMsg)}</p>
   <button class="btn big" id="mtSend" ${sending?'disabled':''}>${sending?'Sending…':'Send my sign-up'}</button>${T.API?'':'<p class="meta">Demo mode: sign-ups save in this browser only.</p>'}</form>`);
}
function stepDone(m){
  const a=A(),s=mine[key(m)],more=T.openMeets().filter(x=>x.id!=m.id&&!mine[key(x)]);
  return `<section class="band mt mt-su"><div class="wrap"><div class="card mt-done"><div class="mt-ok">${ic('check',46)}</div><h2 class="mt-h" tabindex="-1">You're signed up, ${esc(a.first)}!</h2><p class="mt-date">${esc(m.name)} · ${long(m)}</p>
    <ul class="mt-got">${s.ev.map(k=>`<li>${esc(evN(k))}</li>`).join('')}${s.relay?'<li>Any relay</li>':''}</ul>
    <p class="meta">Your coaches have it and make the final entries. Changed your mind? Send it again and the new one replaces this one.</p>
    <div class="mt-acts">${more.length?`<a class="btn" href="${suHref(more[0])}">Sign up for ${esc(more[0].name)}</a>`:`<a class="btn" href="${href(m)}">See meet info</a>`}${calMenu(m)}<a class="mini" href="${suHref(m)}">Change my events</a><button type="button" class="mini" data-mt-other="${esc(m.id)}">Sign up someone else</button></div></div></div></section>`;
}
function where(){const {id,st}=route(),m=id&&T.openMeets().find(x=>x.id==id);
  if(!m)return {s:'meet',gone:id?(find(id)||{}).name||'that meet':''};
  const a=A();if(!a||st=='name')return {s:'name',m};const p=picks(m);
  if(st=='done'&&mine[key(m)])return {s:'done',m};
  if(st=='send'&&(p.ev.length||p.relay))return {s:'send',m};
  return {s:'events',m}}
T.addView('signup',()=>{hold();
  /* links elsewhere can preselect a meet through TT.ui.su.meet */
  const su=T.ui.su;if(su&&su.meet&&!T.param){const m=T.openMeets().find(x=>x.id==su.meet);delete su.meet;if(m){T.param=m.id;history.replaceState(null,'',suHref(m))}}
  if(loading()&&!(S().meets.length&&S().athletes.length))return wait('Meet sign-ups');
  const w=where();return w.s=='meet'?stepMeet(w.gone):w.s=='name'?stepName(w.m):w.s=='events'?stepEvents(w.m):w.s=='send'?stepSend(w.m):stepDone(w.m)});

const timed=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Object.assign(Error(),{slow:1})),ms))]);
async function send(m){
  if(sending)return;const a=A(),p=picks(m);code=T.$('#mtCode').value.trim();p.note=T.$('#mtNote').value.trim();keepPicks();
  const show=(t,f)=>{sendMsg=t;const e=T.$('#mtMsg');if(!e)return;e.textContent=t;const i=f&&T.$(f);if(i){i.focus();i.select()}};
  if(!code&&T.API)return show('Type the team code. Your coach has it.','#mtCode');
  try{localStorage.setItem('sfTeamCode',code)}catch(e){}
  const b={meet:m.id,ath:a.id,ev:p.ev.slice(),relay:p.relay,note:p.note,code},k=key(m);
  const busy=v=>{sending=v;const x=T.$('#mtSend');if(x){x.disabled=v;x.textContent=v?'Sending…':'Send my sign-up'}};
  show('');busy(true);let err='';
  if(!T.API){const all=S().signups||(S().signups={}),L=all[b.meet]||(all[b.meet]={});L[b.ath]={ev:b.ev,relay:b.relay,note:b.note,at:new Date().toISOString(),st:'new'};T.save()}
  else try{const r=await timed(T.post({action:'signup',...b}),30000);if(!r||!r.ok)err='Not sent: '+((r&&r.error)||'the team server did not accept it')+'. Your picks are still here.'}
    catch(e){err=e.slow?'No answer from the team server yet. Your picks are still here. Tap Send again: it is safe, a new one replaces the old one.':'Not sent. We could not reach the team server. Your picks are still here. Check your connection, then tap Send again.'}
  busy(false);
  if(err)return show(err,/code/i.test(err)?'#mtCode':'');
  mine[k]={ev:b.ev,relay:b.relay};LS.set('sfMtSent',mine);delete pend[k];keepPicks();
  if(T.route=='signup'&&route().st=='send'&&route().id==b.meet&&me==b.ath){T.go(suHref(m,'/done'));setTimeout(()=>T.confetti(),80)}
}

/* ---------- events ---------- */
T.after((r,p)=>{
  if(r!='meets'&&r!='signup'){lastKey='';draft=null;undo=null;return}
  if(r!='meets'||!draft||p!=(draft.id=='new'?'new':draft.id+'/edit'))draft=null;
  if(r!='meets'||p)undo=null;
  if(r=='signup'){const w=where();if(w.s=='events')paintPicks(w.m);if(w.s!='send')sendMsg=''}
  const k=r+'/'+p,moved=lastKey&&lastKey!=k;lastKey=k;
  if(!refocus()&&moved){const f=T.$('#mtName')||view.querySelector('.mt-h');if(f)f.focus({preventScroll:true})}
});
view.addEventListener('click',e=>{
  const go=e.target.closest('#mtGo');if(go&&go.getAttribute('aria-disabled')=='true'){e.preventDefault();paintPicks(where().m,'Tap at least one event first');return}
  const en=e.target.closest('[data-mt-entries]');if(en){T.ui.meet=en.dataset.mtEntries;return}
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.mtMode){mode=d.mtMode;LS.set('sfMtView',mode);T.render()}
  else if(d.mtMon){const x=pd(cal.ym+'-01');x.setMonth(x.getMonth()+ +d.mtMon);cal.ym=ymOf(ds(x));cal.day='';paintCal()}
  else if(d.mtDay){cal.day=d.mtDay;view.querySelectorAll('[data-mt-day]').forEach(b=>b.setAttribute('aria-pressed',b==t));T.$('.mt-agenda').innerHTML=agenda()}
  else if(d.mtSeason!==undefined)download(season().filter(m=>!isPast(m)),'cougars-track-season');
  else if(d.mtIcs){const m=find(d.mtIcs);if(m)download([m],'cougars-'+slug(m.name));const x=t.closest('details');if(x)x.open=false}
  else if(d.mtOpen&&T.COACH){const m=real(d.mtOpen);if(m){m.signupOpen=!m.signupOpen;T.redraw()}}
  else if(d.mtDel&&T.COACH)del(d.mtDel);
  else if(d.mtApply!==undefined&&T.COACH)applySch();
  else if(d.mtKeep&&T.COACH){const m=saved(d.mtKeep);if(m){m.keep=true;T.redraw()}}
  else if(d.mtUndo!==undefined&&T.COACH)doUndo();
  else if(d.mtUndox!==undefined){undo=null;T.render()}
  else if(d.mtAth){const m=where().m;me=d.mtAth;LS.set('sfMtAth',me);query='';if(m){if(route().st=='name')T.go(suHref(m));else{T.render();scrollTo(0,0)}}}
  else if(d.mtEv){const m=where().m,p=picks(m),i=p.ev.indexOf(d.mtEv);
    if(i>=0)p.ev.splice(i,1);else if(p.ev.length>=LIMIT){paintPicks(m,`${LIMIT} is the limit. Tap one off first`);const c=T.$('#mtCnt');c.classList.remove('mt-shake');void c.offsetWidth;c.classList.add('mt-shake');return}else p.ev.push(d.mtEv);
    keepPicks();paintPicks(m)}
  else if(d.mtRelay!==undefined){const m=where().m,p=picks(m);p.relay=!p.relay;keepPicks();paintPicks(m)}
  else if(d.mtOther){me='';LS.set('sfMtAth','');query='';T.go('#signup/'+encodeURIComponent(d.mtOther)+'/name')}
});
view.addEventListener('input',e=>{const t=e.target;
  if(t.dataset.mtF&&draft)draft.v[t.dataset.mtF]=t.value;
  else if(t.dataset.mtSc){pick[t.dataset.mtSc]=t.checked;const R=diff(),b=T.$('#mtApply');b.textContent=applyTxt(R);b.disabled=!R.some(on)}
  else if(t.id=='mtName'){query=t.value;T.$('#mtNames').innerHTML=nameList()}
  else if(t.id=='mtNote'){const m=where().m;if(m){picks(m).note=t.value;keepPicks()}}
  else if(t.id=='mtCode')code=t.value});
view.addEventListener('toggle',e=>{if(e.target.matches('.mt-sch'))schOpen=e.target.open},true);
view.addEventListener('keydown',e=>{if(e.target.id=='mtName'&&e.key=='Enter'){const b=view.querySelectorAll('[data-mt-ath]');if(b.length==1)b[0].click();else if(b[0])b[0].focus()}});
/* capture phase: the core listens for every submit inside #view and would redraw the page under the athlete */
document.addEventListener('submit',e=>{const f=e.target.dataset&&e.target.dataset.mtForm;if(!f)return;e.preventDefault();e.stopPropagation();
  if(f=='edit'&&draft&&T.COACH)saveEdit();if(f=='send'){const w=where();if(w.s=='send')send(w.m)}},true);
document.addEventListener('click',e=>{document.querySelectorAll('.mt-add[open]').forEach(d=>{if(!d.contains(e.target))d.open=false})});
document.addEventListener('keydown',e=>{if(e.key=='Escape')document.querySelectorAll('.mt-add[open]').forEach(d=>{d.open=false;d.querySelector('summary').focus()})});
})();
