{
const pad=n=>String(n).padStart(2,'0');
const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const TODAY=ds(new Date());
const add=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ds(d)};
const fmt=(s,o)=>{const d=pd(String(s??''));return isNaN(d)?'':d.toLocaleDateString('en-US',o||{month:'short',day:'numeric'})};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const $=s=>document.querySelector(s);

const GROUPS={Sprints:'#ff4d5f','400m':'#b5122f',Hurdles:'#ff9aa6',Distance:'#c9ced6',Jumps:'#8b9098',Throws:'#6b7280','Pole Vault':'#e6e8ec'};
const LEVELS={V:'Varsity',JV:'JV',FS:'Frosh-Soph'};
const SEASON={start:'2027-02-26',first:'2027-03-10',district:'2027-05-13',state:'2027-05-21',stateEnd:'2027-05-22'};
const run=[['100','100 m'],['200','200 m'],['400','400 m'],['800','800 m'],['1600','1600 m'],['3200','3200 m']].map(e=>[...e,'Running']);
const relay=m=>[['4x100','4x100 relay'],['4x200','4x200 relay'],['4x400','4x400 relay'],['MED',m]].map(e=>[...e,'Relays']);
const field=[['SP','Shot put'],['DT','Discus'],['JT','Javelin'],['HJ','High jump'],['LJ','Long jump'],['TJ','Triple jump'],['PV','Pole vault']].map(e=>[...e,'Field']);
const EVENTS={M:[['110H','110 m hurdles','Running'],['300H','300 m hurdles','Running'],...run,...relay('1600 sprint medley relay'),...field],F:[['100H','100 m hurdles','Running'],['300H','300 m hurdles','Running'],...run,...relay('800 sprint medley relay'),...field]};
const LIMIT=4;

function sample(){
  const bf=['Tanner','Brigham','Kaden','Easton','Jace','Ammon','Colton','Rhett','Tyson','Bridger','Ryker','Hayden','Landon','Gage'];
  const gf=['Kenzie','Brielle','Addy','Hallie','Jocelyn','Sadie','Reese','Maci','Kyla','Avery','Lainey','Brynn','Tessa','Emery'];
  const ln=['Larsen','Hansen','Bowman','Jensen','Taylor','Reed','Walker','Nielsen','Porter','Fisher','Morgan','Carter','Brooks','Lund'];
  const gk=Object.keys(GROUPS),gr=[12,11,12,10,9,11,10,9,12,11,10,9,9,10];
  const lv=g=>g>=11?'V':g==10?'JV':'FS';
  const athletes=[];
  bf.forEach((f,i)=>athletes.push({id:'b'+i,first:f,last:ln[i],g:'M',grade:gr[i],level:lv(gr[i]),group:gk[i%gk.length]}));
  gf.forEach((f,i)=>athletes.push({id:'g'+i,first:f,last:ln[(i+5)%14],g:'F',grade:gr[(i+3)%14],level:lv(gr[(i+3)%14]),group:gk[(i+2)%gk.length]}));
  const meets=[{id:'m1',name:'Season opener (sample)',date:'2027-03-10',loc:'St. Anthony'},{id:'m2',name:'Spring invitational (sample)',date:'2027-03-24',loc:'Rexburg'},{id:'m3',name:'Cougar invitational (sample)',date:'2027-04-09',loc:'St. Anthony'},{id:'m4',name:'Rivals dual (sample)',date:'2027-04-23',loc:'Away'},{id:'m5',name:'District championship',date:'2027-05-13',loc:'TBA'},{id:'m6',name:'IHSAA State championship',date:'2027-05-21',loc:'TBA (4A/5A)'}];
  const entries={m1:{b0:['100','200','4x100','4x400'],b1:['SP','DT','JT'],b2:['1600','3200','4x400'],b3:['110H','300H','HJ','4x100','LJ'],b4:['PV','4x100'],b5:['800','4x400'],g0:['100H','300H','4x100'],g1:['JT','SP'],g2:['3200','1600','800','4x400'],g3:['LJ','TJ','4x100'],g4:['100','200','4x100','4x200']}};
  const p=(n,tag,title,body)=>({id:uid(),date:add(TODAY,-n),tag,title,body});
  const posts=[
    p(1,'Announcement','Preseason meeting for athletes and parents','All athletes planning to compete this spring and a parent should come to the commons at 7:00 pm. Bring a current physical and the signed athletic code.'),
    p(3,'Highlight','Winter lifting: 31 athletes logged every session','Strong turnout in the weight room this week. Throwers and sprinters each set new team lifting marks.'),
    p(8,'Article','What first-year athletes should know','How meets work, how events are chosen, and why everyone gets a chance to try hurdles, jumps and throws before the first meet.'),
    p(10,'Highlight','Distance crew finishes winter base miles','The distance group hit its 6-week mileage goal ahead of schedule.')];
  const pr=(date,time,team,b)=>({id:uid(),date,time,place:'South Fremont track and gym',team,b});
  const practices=[
    pr('2027-02-26','3:30 pm','First day. Physicals checked, event tryouts for all new athletes.',{Sprints:'Form drills, 6×60 m build-ups',Hurdles:'Hurdle walkovers, trail-leg drills',Distance:'Easy 3–5 mi, strides',Jumps:'Approach marks, pop-ups',Throws:'Standing throws, rotation drills','Pole Vault':'Plant drills on the runway'}),
    pr('2027-03-01','3:30 pm','Team warm-up together, then split by group.',{Sprints:'Block starts, 4×150 m',Hurdles:'3-step rhythm over 5 hurdles',Distance:'Tempo 3 mi',Jumps:'Short-approach long jump',Throws:'Shot: glide drills · Javelin: crossover steps',
    'Pole Vault':'Pole carry and short runs'}),
    pr('2027-03-02','3:30 pm','Lift day after group work.',{Sprints:'Acceleration 6×30 m',Hurdles:'Hurdle mobility, 300H spacing',Distance:'Intervals 6×800 m',Jumps:'High jump curve runs',Throws:'Discus: full turns',
    'Pole Vault':'Gymnastics and core'}),
    pr('2027-03-03','3:30 pm','Relay exchange zones for 4x100 and 4x200.',{Sprints:'Handoffs, flying 30s',Hurdles:'Full flight ×4',Distance:'Recovery run',Jumps:'Triple jump bounding',Throws:'Javelin: full approach, 8 throws','Pole Vault':'Full approach, low bar'}),
    pr('2027-03-04','3:30 pm','Light day before the time trial.',{Sprints:'Strides, starts',Hurdles:'Starts to H2',Distance:'Easy 3 mi',Jumps:'Run-throughs',Throws:'Light technique only','Pole Vault':'Short runs'}),
    pr('2027-03-05','3:30 pm','Intrasquad time trial. Results posted under News.',{})];
  const coaches=[
    {id:uid(),name:'Head coach (to be named)',role:'Head coach',groups:'Whole team',bio:'South Fremont Cougars Track and Field.'},
    {id:uid(),name:'Casey Moore (sample)',role:'Throws coach',groups:'Shot, discus, javelin',bio:'Sample assistant. Replace with your real staff.'},
    {id:uid(),name:'Riley Grant (sample)',role:'Distance coach',groups:'800 through 3200',bio:'Sample assistant. Replace with your real staff.'},
    {id:uid(),name:'Morgan Price (sample)',role:'Jumps and vault coach',groups:'HJ, LJ, TJ, pole vault',bio:'Sample assistant. Replace with your real staff.'}];
  const spotlight={quote:'Show up, do the small things right, and cheer louder for your teammates than you do for yourself.',by:'Coaching staff (sample message)',week:'This week'};
  meets[0].signupOpen=true;meets[1].signupOpen=true;const signups={m1:{b2:{ev:['100','200','LJ'],relay:true,note:'',at:'2027-03-01',st:'new'},b5:{ev:['SP','DT'],relay:false,note:'Sore wrist, will throw anyway',at:'2027-03-01',st:'new'}}};
  return {signups,athletes,meets,entries,posts,practices,coaches,spotlight,training:genTraining(meets),records:JSON.parse(JSON.stringify(RECORDS)),roll:sampleRoll(athletes),papers:samplePapers(athletes),photos:[]};
}

/* ---------- season training plan: Feed the Cats style (S speed, X X-factor, L lactate, M meet, R recovery) ---------- */
const WK0='2027-02-22',NWK=13;
const PHASES=[[1,3,'Build','#4b4f57'],[4,7,'Develop','#5f646d'],[8,11,'Compete','#d4142f'],[12,13,'Peak','#7a0a1c']];
const phaseOf=n=>PHASES.find(p=>n>=p[0]&&n<=p[1]);
const wkStart=n=>add(WK0,7*(n-1));
const UNITS=['m','throws','jumps','reps','min'];
const DAYS=['Mon','Tue','Wed','Thu','Fri','Sat'];
const TYPES={S:['Speed','#d4142f','▲'],X:['X-Factor','#6b7280','✦'],L:['Lactate','#8a0f22','🔥'],M:['Meet','#2a2a2e','🏁'],R:['Recovery','#4b4f57','☁']};
const D=(name,sets,reps,dist,unit,note='')=>({name,sets,reps,dist,unit,note});
const WU=()=>D('Warm-up + speed drills',1,1,12,'min','Fast march, A-skips, high knees, 5-box jumps, bounds, starts');
const FLY=(n='100% · full rest · record, rank, publish')=>D('Timed 10 m fly',1,3,10,'m',n);
function dayTypes(w,meets){
  if(w==1)return {Fri:'S'};
  const t={Mon:'S',Tue:'X',Wed:'S',Thu:'X',Fri:'L'};
  meets.filter(m=>m.date>=wkStart(w)&&m.date<add(wkStart(w),5)).forEach(m=>{const i=(pd(m.date).getDay()+6)%7;if(i>4)return;t[DAYS[i]]='M';if(i>0&&t[DAYS[i-1]]!='M')t[DAYS[i-1]]='X'});
  if(w<=3&&t.Fri=='L')delete t.Fri;
  if(w>=12)Object.keys(t).forEach(d=>{if(t[d]=='L')t[d]='R'});
  return t;
}
/* distance progressions from Coach Dopp's 800-1600 and 3200 workout sheets, mapped onto the 2027 weeks */
const MAP=[0,0,1,2,3,4,5,6,1,2,6,7,8];
const D8={S0:[[2,3,150],[4,2,100],[2,3,150],[2,3,150,'evaluation'],['fartlek'],[2,3,150],[2,3,150],[2,2,200],[2,2,200]],
 S1:[[1,4,600],[1,3,800],[1,2,1000],['kosmin',800],['vvo2'],[1,3,800],['vvo2'],['coach'],['coach']],
 L:[[1,4,200],[1,3,300],[1,2,400],['6min'],[1,8,100],[1,4,200],[1,3,300],[1,2,200],[1,2,200]]};
const D32={S0:[[4,2,200],[4,2,200],[2,3,300],[2,3,300,'evaluation'],['fartlek'],[2,3,300],[2,3,300],[2,2,400],[2,2,400]],
 S1:[[1,4,1200],[1,3,1600],[1,2,2000],['kosmin',1500],['vvo2'],[1,3,1600],['vvo2'],['coach'],['coach']],
 L:[[1,4,400],[1,3,600],[1,2,800],['6min'],[1,8,200],[1,4,400],[1,3,600],[1,2,400],[1,2,400]]};
function distDrill(sp,lab,eff,rest){
  if(sp[0]=='fartlek')return D(lab+' fartlek',1,1,60,'min','Steady with surges by feel');
  if(sp[0]=='kosmin')return D(lab+' Kosmin test',1,1,sp[1],'m','100% test effort');
  if(sp[0]=='6min')return D(lab+' 6-minute run (vVO2max test)',1,1,6,'min','100%, record the distance');
  if(sp[0]=='vvo2')return D(lab+' vVO2max session',1,1,20,'min','Reps at test pace, 3 min rest');
  if(sp[0]=='coach')return D(lab+' race sharpening, see coach',1,1,'','reps','');
  return D(lab+' '+sp[2]+'s',sp[0],sp[1],sp[2],'m',eff+(sp[3]?' · '+sp[3]:'')+' · '+rest);
}
const SX=()=>[WU(),D('Mobility + hurdle walkovers',1,1,10,'min'),D('Plyos: pogos, bounds, skips',3,1,20,'m','Low dose, high quality'),D('Weight room: complex training',1,1,25,'min')];
function session(g,ty,w,k){
  const rot=w%3,alt=w%2,i=MAP[w-1],rest=i>=4?'90 s rest, 5 min between sets':'3 min rest, 5 min between sets';
  if(ty=='M')return ['Meet day',[D('Meet warm-up',1,1,20,'min','Same routine every meet')],'Compete. Record every mark so it can go on the board.'];
  if(ty=='R')return ['Recovery',[WU(),D('Strides',1,4,80,'m','Relaxed, about 75%'),D('Mobility',1,1,10,'min')],'Peak week: stay fresh.'];
  const G={
   Sprints:{S:k?['Speed: max velocity',[WU(),[D('Timed 20 m fly',1,3,20,'m','100% · full rest · record, rank, publish'),D('Timed 10 m fly',1,3,10,'m','100% · full rest · record, rank, publish'),D('Timed 40 yd dash',1,3,37,'m','100% · full rest · record, rank, publish')][rot],D('Relay handoffs',1,6,'','reps','4x100 / 4x200 zones')]]
              :['Speed: acceleration',[WU(),[D('Timed 30 m drive from blocks',1,3,30,'m','100% · 3-5 min rest · record, rank, publish'),D('Timed 25 yd start into 10 yd fly',1,3,32,'m','100% · full rest'),D('Timed wickets',1,3,40,'m','100% · full rest')][rot],D('Relay handoffs',1,6,'','reps','Full speed in the zone')]],
            X:['X-Factor',SX()],
            L:['Lactate',[WU(),[D('4x4 predictor 150s',1,3,150,'m','Goal 400 pace or faster · never allow failure'),D('Critical zone 200s',1,2,200,'m','200/100 option · enough rest to repeat'),D('23-second drill',1,2,'','reps','23 s run / 23 s rest · log distance')][rot]]]},
   '400m':{S:k?['Speed: max velocity',[WU(),D('Timed 20 m fly',1,3,20,'m','100% · full rest · record, rank, publish'),D('4x400 handoffs',1,4,'','reps')]]
              :['Speed: 400 pace',[WU(),FLY(),D('50s',2,2,50,'m','TRP −5% · full rest (Coach Dopp 400 sheet, trimmed for Feed the Cats)')]],
          X:['X-Factor',SX()],
          L:['Lactate',[WU(),alt?D('4x4 predictor 200s',1,3,200,'m','Goal 400 pace or faster · 400–800 m total'):D('Critical zone 200 + 100',2,1,300,'m','Incomplete rest · never allow failure')]]},
   Hurdles:{S:k?['Speed: hurdle rhythm',[WU(),D('Hurdle warm-up routine',1,1,10,'min'),D('Starts over 3 hurdles',1,6,'','reps','Race rhythm'),D('Flying 20s',1,3,20,'m','Timed')]]
              :['Speed: hurdle starts',[WU(),D('Hurdle warm-up routine',1,1,10,'min'),D('Starts over 2 hurdles, 1-foot jam',1,5,'','reps','100%'),FLY()]],
            X:['X-Factor: hurdle drills',[WU(),D('Low-impact hurdle drills',1,1,10,'min','Daily, after practice'),D('Walking trail / lead leg',1,2,50,'m'),D('Jogging trail / lead leg',1,2,50,'m'),D('9-5-3 step drill',1,3,'','reps','100H / 110H'),D('Weight room: complex training',1,1,25,'min')]],
            L:['Lactate',[WU(),D('300H stride counting between hurdles',1,3,'','reps','Goal pace'),D('Low-impact hurdle drills',1,1,10,'min','Daily, after practice')]]},
   Distance:{S:k?['Endurance: TRP +5%',[WU(),distDrill(D8.S1[i],'800/1600:','TRP +5%','3 min rest'),distDrill(D32.S1[i],'3200:','TRP +5%','3 min rest')]]
              :['Speed: TRP −5%',[WU(),distDrill(D8.S0[i],'800/1600:','TRP −5%',rest),distDrill(D32.S0[i],'3200:','TRP −5%',rest)]],
             X:['Easy + strength',[D('Easy run',1,1,30,'min','Conversational'),D('Strides',1,6,100,'m'),D('Core + hips',1,1,20,'min')]],
             L:['Race pace',[WU(),distDrill(D8.L[i],'800/1600:','TRP',i>=4?'90 s rest':'3 min rest'),distDrill(D32.L[i],'3200:','TRP',i>=4?'90 s rest':'3 min rest')]]},
   Jumps:{S:k?['Speed + high jump',[WU(),D('Timed 20 m fly',1,3,20,'m','100% · record, rank, publish'),D('High jump: curve run-throughs',1,4,'','reps'),D('High jump: short-approach jumps',1,6,'','jumps')]]
              :['Speed + long jump',[WU(),FLY(),D('Long jump: approach jumps from a 3-step',1,5,'','jumps','Full effort, measure')]],
          X:k?['X-Factor: plyos',[WU(),D('Measured bounds',3,3,30,'m'),D('Pogo + depth jumps',3,5,'','jumps','Low dose'),D('Weight room: complex training',1,1,25,'min')]]
             :['X-Factor + triple jump',[WU(),D('Triple jump: short-approach jumps',1,6,'','jumps'),D('Box jumps',3,5,'','jumps')]],
          L:['Lactate',[WU(),D('4x4 predictor 150s',1,3,150,'m','Goal 400 pace · never allow failure')]]},
   Throws:{S:['Speed: throwers sprint too',[WU(),FLY('Throwers sprint too · record, rank, publish'),D('Standing throws',1,10,'','throws','Technique, all implements')]],
           X:k?['Discus + javelin',[WU(),D('Discus full throws for distance',1,10,'','throws'),D('Javelin approach from a 3-step',1,5,'','reps'),D('Javelin full throws for distance',1,10,'','throws')]]
              :['Shot put',[WU(),D('Overhead throws',1,3,'','throws'),D('Reverse throws',1,5,'','throws'),D('Back throws',1,12,'','throws')]],
           L:['Power (no lactate for throwers)',[WU(),D('Med ball throws',3,8,'','throws'),D('Mobility',1,1,15,'min')]]},
   'Pole Vault':{S:['Speed + vault',[WU(),FLY(),D('Pole runs',1,4,40,'m'),D('Short-run vaults',1,6,'','jumps')]],
           X:['X-Factor: gymnastics',[WU(),D('Plant drills',1,10,'','reps'),D('Bar inversions',3,5,'','reps'),D('Weight room: complex training',1,1,25,'min')]],
           L:['Full approach',[WU(),D('Full-approach vaults',1,6,'','jumps'),D('150s',1,3,150,'m','3 min rest')]]}};
  const r=G[g][ty];return [r[0],r[1],''];
}
function genTraining(meets){
  const out=[];
  for(let w=1;w<=NWK;w++){
    const t=dayTypes(w,meets),c={S:0,X:0};
    DAYS.forEach(day=>{const ty=t[day];if(!ty)return;const k=c[ty]||0;if(ty in c)c[ty]++;
      Object.keys(GROUPS).forEach(g=>{let [title,drills,note]=session(g,ty,w,k%2);
        if(w==1){title='First practice + event tryouts';note='Physicals checked. Everyone tries sprints, hurdles, jumps and throws.'}
        out.push({id:uid(),wk:w,g,day,type:ty,title,note,drills})})});
  }
  return out;
}
const dtxt=d=>{const s=+d.sets||1,r=+d.reps||1,a=+d.dist||0,p=[];if(s>1)p.push(s);if(r>1||!a)p.push(r);let t=p.join(' × ');return a?(t?t+' × ':'')+a+' '+d.unit:t+' '+d.unit};
const dtot=d=>(+d.sets||1)*(+d.reps||1)*((+d.dist)||1);
const totals=dr=>{const m={};dr.forEach(d=>{m[d.unit]=(m[d.unit]||0)+dtot(d)});return Object.entries(m).filter(([u])=>u!='reps').map(([u,v])=>v.toLocaleString()+' '+u).join(' · ')};

/* ---------- roll + paperwork sample ---------- */
function sampleRoll(athletes){
  const roll={};let d=TODAY,n=0,s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647;
  while(n<10){d=add(d,-1);const wd=pd(d).getDay();if(wd==0||wd==6)continue;n++;const day={};
    athletes.forEach(a=>{let v='P';const x=rnd();if(x<.06)v='A';else if(x<.09)v='E';else if(x<.13)v='L';
      if(a.id=='b4'&&n<=4)v='A';if(a.id=='g5'&&(n==1||n==3))v='A';if(a.id=='b9'&&n<=2)v='A';day[a.id]=v});roll[d]=day}
  return roll;
}
function samplePapers(athletes){const p={};athletes.forEach((a,i)=>{p[a.id]={fee:i%5!=1,quest:i%4!=2,waiver:i%6!=3,physical:i%7!=4}});return p}

/* ---------- school records + grade lists: loaded from athletic.net through the backend ---------- */
const R=(mark,name,year,meet)=>({mark,name,year,meet});
const RECORDS={M:{},F:{}};
/* All-time top 20 by grade: filled from athletic.net through the backend (S.gr). */

const KEY='sfTrack.v1';
let S;
/* PUBLIC_VIEW: online before the team sheet is connected. Everyone sees the public pages; nobody gets coach tools. */
const VIEW=!!(window.SF_CONFIG||{}).PUBLIC_VIEW&&!((window.SF_CONFIG||{}).API_URL||'').trim();
if(!VIEW)try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
const API=((window.SF_CONFIG||{}).API_URL||'').trim(),LIVE=KEY+'.live',PEND=KEY+'.pending';
/* this device's copy. Photos and rankings are left out: they are big enough to fill the phone's storage and block saving */
function keepLive(){const t=JSON.stringify({...S,photos:[],rankings:null,gr:{},anetAt:''}),put=()=>localStorage.setItem(LIVE,t);
  try{put()}catch(e){try{localStorage.removeItem('sfAthnet3');put()}catch(x){}}}
const COACH_ONLY=['entries','roll','papers','signups'];
/* athletic.net sends relay names joined with <BR> */
/* ranking lists send jumps and throws in meters; Idaho uses feet and inches, to the quarter inch, rounded down */
const feet=m=>{const q=Math.floor(+m/.0254*4+.02)/4,f=Math.floor(q/12);return f+"' "+(q-f*12)+'\\"'};
const clean=o=>o==null?o:JSON.parse(JSON.stringify(o).replace(/\s*<br\s*\/?>\s*/gi,', ').replace(/"(\d{1,2}\.\d\d)m"/g,(x,m)=>'"'+feet(m)+'"'));
const SYNC=['athletes','meets','posts','practices','coaches','spotlight','training','records','entries','roll','papers','signups'];
let PIN='';try{PIN=localStorage.getItem('sfCoachPin')||''}catch(e){}
let COACH=!API&&!VIEW,synced={};
function blank(){return {athletes:[],meets:[],entries:{},posts:[],practices:[],coaches:[{id:'c1',name:'Mike Rupp',role:'Head coach',groups:'Whole team',bio:''},{id:'c2',name:'Ashley Abegglen',role:'High jump coach',groups:'High jump',bio:''},{id:'c3',name:'Raiden Whitmore',role:'Coach',groups:'',bio:''}],spotlight:{quote:'Welcome to the season. Show up, work hard, cheer loud.',by:'Cougars coaching staff',week:'This week'},training:genTraining([]),records:JSON.parse(JSON.stringify(RECORDS)),roll:{},papers:{},signups:{},photos:[],gr:{},rankings:null,athnet:{}}}
if(API){const c=(()=>{try{return JSON.parse(localStorage.getItem(LIVE))}catch(e){return null}})();S=c||blank();
  /* a signed-in coach can keep working from the saved copy with no signal; unsent edits are merged once the server answers */
  if(c&&c.coachCopy&&PIN){COACH=true;const p=readPend()||{};SYNC.forEach(k=>{if(k in p)S[k]=p[k].mine;synced[k]=JSON.stringify(k in p?p[k].base:S[k])})}
  else COACH_ONLY.forEach(k=>{S[k]=blank()[k]})}
else if(VIEW)S=blank();else if(!S||!S.athletes)S=sample();
const setSync=t=>{const el=$('#sync');if(el){el.textContent=t;if(/✓/.test(t))setTimeout(()=>{if(el.textContent==t)el.textContent=''},2000)}};
const limit=ms=>window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(ms):undefined; /* a dead connection must not hang saving forever */
let DEV='';try{DEV=localStorage.getItem('sfDev')||'';if(!DEV){DEV=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem('sfDev',DEV)}}catch(e){}
const post=b=>fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({dev:DEV,...b}),signal:limit(b.action=='photo'?120000:60000)}).then(r=>r.json());
function applyLive(j){j.records=clean(j.records);if(j.gr)j.gr=clean(j.gr);if(j.rankings)j.rankings=clean(j.rankings);const b=blank();SYNC.forEach(k=>{S[k]=k in j?j[k]:(S[k]||b[k])});if(!j.training&&!S.training.length)S.training=genTraining(S.meets);
  if(!j.coach)COACH_ONLY.forEach(k=>{S[k]=b[k]}); /* logging out must clear coach-only data from this device */S.practice=j.coach?j.practice||S.practice||null:null;S.photos=j.photos||[];S.athnet=j.athnet||{};if((S.athnet.pulledAt||'')!=(S.anetAt||'')){S.gr=j.gr||{};S.rankings=j.rankings||null;S.anetAt=''}S.teamCode=j.teamCode||'';SYNC.forEach(k=>synced[k]=JSON.stringify(S[k]));S.coachCopy=!!j.coach}
let pulledAt=0;
async function pull(){if(!API)return;setSync('Loading…');const pin=PIN,was=COACH;
  try{const j=pin?await post({action:'load',pin}):await fetch(API,{signal:limit(60000)}).then(r=>r.json());
    if(PIN!==pin)return; /* signed in or out while this was loading: that pull has the right data */
    if(pin&&!j.ok){const c=await post({action:'check',pin});if(PIN!==pin)return;if(c.ok||c.wait||!('ok' in c))throw Error(j.error||'server busy');
      if(COACH)keepPend();const left=!!readPend();PIN='';COACH=false;try{localStorage.removeItem('sfCoachPin')}catch(e){}hideCoachData();roleUI();render();await pull();
      setSync('Coach PIN is no longer right. Sign in again.'+(left?' Your unsent changes are kept.':''));return}
    if(COACH&&j.coach){j.records=clean(j.records);reconcile(j)}watch={};if(COACH)keepPend();COACH=!!j.coach;const pend=COACH?readPend():null;applyLive(j);pulledAt=Date.now();
    if(pend){Object.entries(pend).forEach(([k,p])=>{if(SYNC.includes(k))S[k]=merge3(p.base,p.mine,j[k])});keepPend();push()}keepLive();setSync('');roleUI();was==COACH?softRender():render();drawTrack()}
  catch(e){setSync('Offline: showing the last saved copy')}}
/* signing out must leave nothing coach-only on this device */
function hideCoachData(){const b=blank();COACH_ONLY.forEach(k=>{S[k]=b[k];synced[k]=JSON.stringify(b[k])});S.teamCode='';S.practice=null;S.coachCopy=false;S.photos=(S.photos||[]).filter(p=>p.st=='ok');keepLive()}
/* new data arrived by itself: redraw, but never under someone's fingers, and keep anything typed but not sent */
let softT;
const busy=()=>{const a=document.activeElement;return !!(a&&view.contains(a)&&(/^(TEXTAREA|SELECT)$/.test(a.tagName)||a.tagName=='INPUT'&&!/^(checkbox|radio|button|submit|file)$/.test(a.type)))};
function softRender(){clearTimeout(softT);if(busy()){softT=setTimeout(softRender,400);return}
  readDraft();const f=document.activeElement,fid=f&&view.contains(f)&&f.id,sum=d=>(d.querySelector('summary')||{}).textContent,open=[...view.querySelectorAll('details[open]')].map(sum);
  const kept=[...view.querySelectorAll('input[id],textarea[id],select[id]')].filter(e=>e.type=='file'?e.files.length:/^(checkbox|radio)$/.test(e.type)?e.checked!=e.defaultChecked:e.tagName=='SELECT'?[...e.options].some(o=>o.selected!=o.defaultSelected)&&e.form:e.value!=e.defaultValue);
  render();
  view.querySelectorAll('details').forEach(d=>{if(open.includes(sum(d)))d.open=true});
  kept.forEach(o=>{const n=document.getElementById(o.id);if(!n||!view.contains(n)||n.tagName!=o.tagName)return;if(o.type=='file')n.files=o.files;else if(/^(checkbox|radio)$/.test(o.type))n.checked=o.checked;else if(!n.readOnly)n.value=o.value});
  if(fid&&document.activeElement==document.body){const n=document.getElementById(fid);if(n)n.focus({preventScroll:true})}}
/* ---------- saving: merge with what other coaches saved, and keep unsent edits through bad signal ---------- */
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const isObj=v=>v&&typeof v=='object'&&!Array.isArray(v);
const EVK=new Set([...EVENTS.M,...EVENTS.F].map(e=>e[0])),evList=v=>Array.isArray(v)&&v.length>0&&v.every(x=>EVK.has(x));
const idList=v=>Array.isArray(v)&&v.every(x=>isObj(x)&&'id' in x);
/* three-way merge: base = last copy both sides agreed on, mine = this device, theirs = the Sheet now */
function merge3(base,mine,theirs){
  if(theirs===undefined||same(theirs,base)||same(mine,theirs))return mine;
  if(same(mine,base))return theirs;
  /* an athlete sent a sign-up again while a coach was reviewing the old one: the newer one wins whole, so it gets reviewed */
  if(isObj(mine)&&isObj(theirs)&&mine.at&&theirs.at&&'ev' in mine&&'ev' in theirs&&mine.at!=theirs.at)return mine.at>theirs.at?mine:theirs;
  /* two coaches changed one athlete's events: keep both sets of adds and removes */
  if(evList(mine)&&evList(theirs)&&(base==null||evList(base))){const b=base||[];return [...theirs.filter(k=>!b.includes(k)||mine.includes(k)),...mine.filter(k=>!b.includes(k)&&!theirs.includes(k))]}
  if(idList(mine)&&idList(theirs)&&(idList(base)||base==null)){
    const m=l=>new Map((l||[]).map(x=>[String(x.id),x])),B=m(base),M=m(mine),T=m(theirs),out=[];
    mine.forEach(x=>{const k=String(x.id);if(T.has(k))out.push(merge3(B.get(k),x,T.get(k)));else if(!B.has(k)||!same(B.get(k),x))out.push(x)});
    theirs.forEach(x=>{const k=String(x.id);if(!M.has(k)&&(!B.has(k)||!same(B.get(k),x)))out.push(x)});
    return out}
  if(isObj(mine)&&isObj(theirs)){const b=isObj(base)?base:{},o={};
    new Set([...Object.keys(theirs),...Object.keys(mine)]).forEach(k=>{const im=k in mine,it=k in theirs,ib=k in b;let v;
      if(im&&it)v=merge3(b[k],mine[k],theirs[k]);else if(im)v=ib&&same(b[k],mine[k])?undefined:mine[k];else v=ib&&same(b[k],theirs[k])?undefined:theirs[k];
      if(v!==undefined)o[k]=v});return o}
  return mine}
const changed=()=>SYNC.filter(k=>JSON.stringify(S[k])!==synced[k]);
function readPend(){try{return JSON.parse(localStorage.getItem(PEND)||'null')}catch(e){return null}}
function keepPend(){if(!API||!COACH)return;const p={};changed().forEach(k=>p[k]={base:synced[k]?JSON.parse(synced[k]):null,mine:S[k]});
  const t=JSON.stringify(p),put=()=>Object.keys(p).length?localStorage.setItem(PEND,t):localStorage.removeItem(PEND);
  try{put()}catch(e){try{localStorage.removeItem('sfAthnet3');localStorage.removeItem(LIVE);put()}catch(x){setSync('This device is out of storage. Keep this page open until it says Saved.')}}}
/* two coaches saving in the same few seconds can overwrite each other, because the server keeps whichever arrives last.
   So every save is looked at again a moment later, and anything of ours that went missing is put back (on a true conflict, theirs stays). */
let watch={},checkT,tries=0;
function reconcile(now){Object.entries(watch).forEach(([k,w])=>{if(!(k in now)||tries>2)return;const want=merge3(w.base,now[k],w.mine);if(same(want,now[k]))return;
    S[k]=merge3(JSON.parse(synced[k]),S[k],want);synced[k]=JSON.stringify(now[k])});watch={}}
async function verify(){if(!COACH||pushing||!Object.keys(watch).length||changed().length)return;const pin=PIN;
  try{const now=await post({action:'load',pin});if(!now.ok||PIN!==pin||pushing||changed().length)return;now.records=clean(now.records);reconcile(now);if(changed().length){tries++;keepPend();keepLive();softRender();push()}}catch(e){}}
let pushT,pushing=null;
const typing=()=>{const a=document.activeElement;return !!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))};
function push(){if(!API||!COACH)return;clearTimeout(pushT);pushT=setTimeout(flush,700)}
async function flush(){if(!API||!COACH)return;if(pushing){await pushing;return flush()}clearTimeout(pushT);
  if(!changed().length){keepPend();return}setSync('Saving…');let merged=false,ok=false;const pin=PIN;
  pushing=(async()=>{try{
    const now=await post({action:'load',pin});if(PIN!==pin)return;if(!now.ok)throw Error(now.error||'Coach login expired');now.records=clean(now.records);reconcile(now);
    const data={};changed().forEach(k=>{const m=merge3(synced[k]?JSON.parse(synced[k]):null,S[k],now[k]);if(!same(m,S[k])){S[k]=m;merged=true}data[k]=m});
    const sent={};Object.keys(data).forEach(k=>sent[k]=JSON.stringify(data[k]));
    const r=await post({action:'save',pin,data:JSON.parse(JSON.stringify(data))});if(!r.ok)throw Error(r.error);if(PIN!==pin)return;Object.assign(synced,sent);Object.keys(data).forEach(k=>{watch[k]={base:now[k]??null,mine:JSON.parse(sent[k])}});clearTimeout(checkT);checkT=setTimeout(verify,3000+Math.random()*2000);ok=true;keepPend();keepLive();setSync('Saved ✓')}
  catch(e){if(PIN!==pin)return;keepPend();if(/pin|login/i.test(e.message)){pushing=null;return pull()}
    clearTimeout(pushT);pushT=setTimeout(flush,20000);setSync(navigator.onLine===false?'No signal: saved on this device, will send later':'Not saved yet: '+e.message+'. Kept on this device.')}})();
  await pushing;pushing=null;if(merged&&COACH)softRender();if(ok&&changed().length)push()}
addEventListener('online',()=>{if(COACH)pulledAt?push():pull()});
/* an app left open overnight still thinks it is yesterday, so start fresh; after a long break, get the latest */
document.addEventListener('visibilitychange',()=>{if(document.hidden||!API||busy())return;const typed=[...view.querySelectorAll('form input,form textarea')].some(e=>!/^(checkbox|radio|file)$/.test(e.type)&&e.value!=e.defaultValue);if(ds(new Date())!=TODAY&&!typed&&!document.querySelector('dialog[open]')){if(COACH)keepPend();leaving=true;location.reload()}else if(pulledAt&&Date.now()-pulledAt>6e5&&!pushing)pull()});
let leaving=false;
addEventListener('beforeunload',e=>{if(!leaving&&API&&COACH&&changed().length&&navigator.onLine!==false){keepPend();e.preventDefault()}});
const save=()=>{if(VIEW)return;if(API)keepLive();else try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}tries=0;keepPend();push()};
/* rankings + grade lists are large, so they load separately, only when a page needs them, and are cached by pull time */
let anetBusy=false;
async function loadAthnet(){const at=(S.athnet||{}).pulledAt;if(!API||!at||S.anetAt==at||anetBusy)return;
  try{const c=JSON.parse(localStorage.getItem('sfAthnet3')||'null');if(c&&c.pulledAt==at){S.rankings=c.rankings;S.gr=c.gr;S.anetAt=at;softRender();return}}catch(e){}
  anetBusy=true;setSync('Loading rankings…');
  try{const j=await fetch(API+'?part=athnet').then(r=>r.json());if(!j.rankings)throw Error();S.rankings=clean(j.rankings);S.gr=clean(j.gr)||{};S.anetAt=j.pulledAt||at;S.athnet.pulledAt=S.anetAt; /* keep both dates equal or this would load forever */try{localStorage.setItem('sfAthnet3',JSON.stringify({pulledAt:S.anetAt,rankings:S.rankings,gr:S.gr}))}catch(e){}setSync('');softRender()}
  catch(e){setSync('Rankings did not load. Try again.')}finally{anetBusy=false}}
function roleUI(){document.body.classList.toggle('coach',COACH);const d=$('#demoNote'),r=$('#reset');if(d){d.hidden=!!API;if(VIEW)d.textContent=' Coach sign-in, meet sign-ups and photo uploads open when the coaches turn them on.'}if(r)r.hidden=!!API||VIEW;
  const box=$('#coachBox');if(!box||!API)return;
  box.innerHTML=COACH?'<button class="mini" id="coachOut">Coach log out</button>':'<form id="coachForm"><input id="coachPin" type="password" inputmode="numeric" placeholder="Coach PIN" aria-label="Coach PIN" autocomplete="off"><button class="mini">Coach login</button><span id="coachMsg" class="meta"></span></form>'}
let ui={su:{code:(()=>{try{return localStorage.getItem('sfTeamCode')||''}catch(e){return ''}})()},g:'M',meet:'m1',rg:'all',pg:'All',tg:'Sprints',wk:Math.min(NWK,Math.max(1,Math.floor((pd(TODAY)-pd(WK0))/6048e5)+1)),rec:'M',rmode:'school',rev:'100',rgr:12,rd:TODAY,rf:'All',pf:'missing',edit:null,draft:null,undo:null};

/* ---------- season straightaway ---------- */
const trackEl=$('#track');
function drawTrack(){
  const W=trackEl.clientWidth,H=trackEl.clientHeight,L=8,top=34,bot=30,lh=(H-top-bot)/L;if(H<80||W<120)return;
  const x0=48,x1=W-48,t0=pd(SEASON.start),t1=pd(SEASON.stateEnd);
  const X=s=>x0+(x1-x0)*Math.max(0,Math.min(1,(pd(s)-t0)/(t1-t0)));
  let o=`<rect width="${W}" height="${H}" style="fill:var(--trk)"/>`;
  for(let i=0;i<=L;i++)o+=`<line x1="0" x2="${W}" y1="${top+i*lh}" y2="${top+i*lh}" stroke="#fff" stroke-opacity=".55" stroke-width="${i==0||i==L?3:1.5}"/>`;
  for(let i=0;i<L;i++)o+=`<text x="${x0-24}" y="${top+i*lh+lh/2+5}" fill="#fff" fill-opacity=".5" font-size="14" font-weight="700" text-anchor="middle">${i+1}</text>`;
  o+=`<rect x="${x0-4}" y="${top}" width="6" height="${H-top-bot}" fill="#fff"/>`;
  for(let r=0;r<L;r++)for(let c=0;c<2;c++)o+=`<rect x="${x1+c*7}" y="${top+r*lh}" width="7" height="${lh/2}" fill="${(r+c)%2?'#111':'#fff'}"/><rect x="${x1+c*7}" y="${top+r*lh+lh/2}" width="7" height="${lh/2}" fill="${(r+c)%2?'#fff':'#111'}"/>`;
  const narrow=W<520;
  S.meets.slice().sort((a,b)=>a.date<b.date?-1:1).forEach((m,i)=>{
    const x=X(m.date),lane=1+(i%3)*2,y=top+lane*lh;
    o+=`<g><rect x="${x-9}" y="${y-2}" width="18" height="4" fill="#fff"/><rect x="${x-9}" y="${y}" width="3" height="${lh*.7}" fill="#fff"/><rect x="${x+6}" y="${y}" width="3" height="${lh*.7}" fill="#fff"/></g>`;
    const lab=narrow?fmt(m.date):fmt(m.date)+' · '+m.name.replace(' (sample)','').replace('IHSAA ','');
    const anc=x>W*.72?'end':x<W*.25?'start':'middle';
    o+=`<text x="${anc=='end'?x+9:anc=='start'?x-9:x}" y="${y-8}" fill="#fff" font-size="13" font-weight="600" text-anchor="${anc}" style="paint-order:stroke;stroke:var(--trk);stroke-width:4px">${esc(lab)}</text>`;
  });
  o+=`<text x="${x0-4}" y="22" fill="#fff" font-size="14" font-weight="700">${narrow?'Start':'Start · first practice'} ${fmt(SEASON.start)}</text>`;
  o+=`<text x="${x1+14}" y="22" fill="#fff" font-size="14" font-weight="700" text-anchor="end">State ${fmt(SEASON.state)}–22</text>`;
  const tx=pd(TODAY)<t0?null:X(TODAY);
  if(tx!==null&&pd(TODAY)<=t1)o+=`<line x1="${tx}" x2="${tx}" y1="${top}" y2="${H-bot}" stroke="#e6e8ec" stroke-width="3"/><text x="${tx}" y="${H-10}" fill="#e6e8ec" font-size="13" font-weight="700" text-anchor="middle">Today</text>`;
  else o+=`<text x="${x0-4}" y="${H-10}" style="fill:var(--trk-ink)" font-size="13">Preseason · ${Math.max(0,Math.round((t0-pd(TODAY))/864e5))} days to the start line</text>`;
  trackEl.innerHTML=`<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${o}</svg>`;
}
const ro=new ResizeObserver(drawTrack);ro.observe(trackEl);

function drawNext(){
  const n=S.meets.filter(m=>m.date>=TODAY).sort((a,b)=>a.date<b.date?-1:1)[0];
  const days=n?Math.round((pd(n.date)-pd(TODAY))/864e5):0;
  $('#next').innerHTML=n?`<b>${days}</b><div><span>days to the next meet</span><strong>${esc(n.name)}</strong><span>${fmt(n.date,{weekday:'short',month:'short',day:'numeric'})} · ${esc(n.loc)}</span></div>`:`<div><strong>${S.meets.length?'Season complete':'Meet schedule coming soon'}</strong></div>`;
}

/* ---------- views ---------- */
const V={};
const head=(t,right='')=>`<div class="sec"><h2>${t}</h2>${right}</div>`;

V.news=()=>{
  const d=pd(TODAY),wk=add(TODAY,-((d.getDay()+6)%7)),lw=add(wk,-7);
  const ps=S.posts.slice().sort((a,b)=>a.date<b.date?1:-1);
  const card=p=>`<article class="card post"><span class="tag ${p.tag=='Highlight'?'hl':''}">${esc(p.tag)}</span> <span class="meta">${fmt(p.date,{weekday:'short',month:'short',day:'numeric'})}</span><h3>${esc(p.title)}</h3><p>${esc(p.body)}</p><button class="x" data-delpost="${esc(p.id)}" title="Delete post" aria-label="Delete post">×</button></article>`;
  const list=a=>a.length?`<div class="grid3">${a.map(card).join('')}</div>`:'<p class="meta">Nothing posted yet.</p>';
  const ART={
   HJ:'<path d="M8 70h104" stroke-width="3"/><path d="M70 34h40M72 34v36M108 34v36" stroke="#fff" stroke-width="3"/><g transform="translate(42,-4)"><circle cx="52" cy="14" r="6" fill="#fff" stroke="none"/><path d="M48 20c-6 4-14 6-22 4M48 20c8 6 16 8 26 6M46 21l-10 14M58 24l12 10"/></g>',
   '110H':'<path d="M8 70h104" stroke-width="3"/><path d="M64 46h22M66 46v24M84 46v24" stroke="#fff" stroke-width="3"/><circle cx="50" cy="18" r="6" fill="#fff" stroke="none"/><path d="M48 25l-4 18M46 33l16-2M46 33l-14 6M44 43l30-2M44 43l-12 14 -8 2"/>',
   JT:'<path d="M8 70h104" stroke-width="3"/><path d="M14 52L104 10" stroke="#fff" stroke-width="2.5"/><circle cx="46" cy="22" r="6" fill="#fff" stroke="none"/><path d="M44 29l2 18M45 35l-16 8M45 35l20-14M46 47l-10 22M46 47l14 22"/>',
   '1600':'<path d="M8 70h104" stroke-width="3"/><path d="M8 62h104" stroke-width="1.5" stroke-dasharray="6 6"/><circle cx="60" cy="16" r="6" fill="#fff" stroke="none"/><path d="M58 23l-4 20M57 30l12 8M57 30l-12 6M54 43l14 10 2 14M54 43l-12 10-10-4"/>'};
  const FUN=funNext().map(funCard).join('');
  return `<section class="band funband"><div class="wrap"><div class="funrow">${FUN}</div></div></section><section class="band"><div class="wrap">
    ${head('This week',`<span class="meta">Week of ${fmt(wk)}</span>`)}${list(ps.filter(p=>p.date>=wk))}
    <div style="height:28px"></div>${head('Last week')}${list(ps.filter(p=>p.date>=lw&&p.date<wk))}
    ${ps.some(p=>p.date<lw)?`<div style="height:28px"></div>${head('Earlier')}${list(ps.filter(p=>p.date<lw))}`:''}
    <details class="add"><summary>Coaches: post an announcement, highlight or article</summary><div class="card"><form class="form" id="postForm">
      <div><label for="pTag">Type</label><select id="pTag"><option>Announcement</option><option>Highlight</option><option>Article</option></select></div>
      <div><label for="pDate">Date</label><input id="pDate" type="date" value="${TODAY}" required></div>
      <div class="full"><label for="pTitle">Headline</label><input id="pTitle" required></div>
      <div class="full"><label for="pBody">Text</label><textarea id="pBody" required></textarea></div>
      <div><button class="btn">Post it</button></div></form></div></details>
  </div></section>`;
};

/* ---------- record-card scenes: night stadium, Cougar red light, silver rim-lit athletes ---------- */
const FUNT={SPRINT:'Explode out of the blocks',DIST:'Go the distance',HURD:'Fly over hurdles',RELAY:'Pass the stick',SHOT:'Put it out there',DISC:'Let it fly',JAV:'Launch it',HJ:'Clear the bar',JUMP:'Hit the sand',PV:'Sky high'};
const SKEY=k=>/H$/.test(k)?'HURD':/^4x|^MED/.test(k)?'RELAY':['100','200','400'].includes(k)?'SPRINT':['800','1600','3200'].includes(k)?'DIST':({SP:'SHOT',DT:'DISC',JT:'JAV',HJ:'HJ',LJ:'JUMP',TJ:'JUMP',PV:'PV'})[k];
let funQ=null,funN=0;
const funNext=()=>{
  if(!funQ||!funQ.length){const sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
    const L=g=>sh(EVENTS[g].filter(e=>((S.records[g]||{})[e[0]]||[])[0]).map(e=>[g,e[0]]));const b=L('M'),f=L('F');funQ=[];
    const st=Math.random()<.5;while(b.length||f.length){const x=st?[b,f]:[f,b];x.forEach(a=>a.length&&funQ.push(a.shift()))}}
  const page=[],used=new Set();
  for(let i=0;i<funQ.length&&page.length<4;){const it=funQ[i],t=SKEY(it[1]);if(!used.has(t)){used.add(t);page.push(it);funQ.splice(i,1);funQ.push(it)}else i++;}
  return page;
};
const funCard=([g,k])=>{const r=S.records[g][k][0],e=EVENTS[g].find(x=>x[0]==k),t=SKEY(k);
  return `<a class="fun art" href="#records">${SCN(t,g,'n'+(funN++))}<b>${FUNT[t]}</b><span>${g=='M'?'Boys':'Girls'} ${esc(e[1])} record: <strong>${esc(r.mark)}</strong><br>${esc(r.name)}, ${esc(r.year)}</span></a>`};
setInterval(()=>{const el=document.querySelector('.funrow');if(!el||document.hidden)return;el.classList.add('fade');setTimeout(()=>{el.innerHTML=funNext().map(funCard).join('');el.classList.remove('fade')},450)},20000);
const SCN=(()=>{
  let PT=false;
  const L=(a,b,w,c,o)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${o?` opacity="${o}"`:''}/>`;
  // athlete from joints; back limbs darker, silver rim behind every part
  const fig=(j,id)=>{
    const parts=[[j.hip,j.kB,13,'b'],[j.kB,j.fB,9.5,'b'],[j.neck,j.eB,9,'b'],[j.eB,j.hB,7.5,'b'],[j.neck,j.hip,19,'t'],[j.hip,j.kF,14.5,'f'],[j.kF,j.fF,10,'f'],[j.neck,j.eF,9.5,'f'],[j.eF,j.hF,8,'f']];
    const rim=parts.map(p=>L(p[0],p[1],p[2]+3.2,'#fbdbdf',p[3]=='b'?.25:.55)).join('')+`<circle cx="${j.head[0]}" cy="${j.head[1]}" r="11" fill="#fbdbdf" opacity=".55"/>`;
    const body=parts.map(p=>L(p[0],p[1],p[2],p[3]=='b'?'#190407':`url(#sk${id})`)).join('')+`<circle cx="${j.head[0]}" cy="${j.head[1]}" r="9.4" fill="url(#sk${id})"/>`;
    const shoes=[j.fF,j.fB].map(f=>`<ellipse cx="${f[0]+3}" cy="${f[1]+1}" rx="6.5" ry="3" fill="#e4cfd2"/>`).join('');
    const kit=L(j.neck,[j.neck[0]+(j.hip[0]-j.neck[0])*.66,j.neck[1]+(j.hip[1]-j.neck[1])*.66],15,'#d4142f',.95)+L([j.neck[0]+(j.hip[0]-j.neck[0])*.7,j.neck[1]+(j.hip[1]-j.neck[1])*.7],j.hip,17,'#36070d');
    let pt='';if(PT){const d=j.head[0]>=j.hip[0]?-1:1,[x,y]=j.head,pp=`M${x+d*5} ${y-6} Q${x+d*17} ${y-9} ${x+d*23} ${y+3}`;pt=`<path d="${pp}" fill="none" stroke="#fbdbdf" stroke-width="9" stroke-linecap="round" opacity=".5"/><path d="${pp}" fill="none" stroke="#350f14" stroke-width="6" stroke-linecap="round"/><circle cx="${x+d*6}" cy="${y-6}" r="2.6" fill="#d4142f"/>`;}
    return `<g class="ath" filter="url(#gl${id})">${pt}${rim}${body}${kit}${shoes}</g>`;
  };
  const base=(id,ground)=>`<defs>
    <linearGradient id="sy${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#190205"/><stop offset=".6" stop-color="#4f0710"/><stop offset="1" stop-color="#790e1c"/></linearGradient>
    <radialGradient id="fl${id}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#ffcfd5" stop-opacity=".8"/><stop offset="1" stop-color="#f7435b" stop-opacity="0"/></radialGradient>
    <linearGradient id="bm${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcfd5" stop-opacity=".28"/><stop offset="1" stop-color="#ffcfd5" stop-opacity="0"/></linearGradient>
    <linearGradient id="sk${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#502a2f"/><stop offset="1" stop-color="#21080b"/></linearGradient>
    <linearGradient id="gd${id}" x1="0" y1="0" x2="0" y2="1">${ground}</linearGradient>
    <filter id="gl${id}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="0" stdDeviation="3" flood-color="#ff5a70" flood-opacity=".75"/></filter>
    <filter id="bl${id}"><feGaussianBlur stdDeviation="2.2"/></filter></defs>
    <rect width="360" height="160" fill="url(#sy${id})"/>
    ${[[18,8],[52,30],[96,14],[140,26],[262,12],[300,30],[338,18],[230,6]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".9" fill="#fff" opacity=".7"/>`).join('')}
    <path d="M24 6 L-30 160 H120 Z" fill="url(#bm${id})"/><path d="M336 6 L240 160 H390 Z" fill="url(#bm${id})"/>
    <circle cx="24" cy="8" r="18" fill="url(#fl${id})"/><circle cx="336" cy="8" r="18" fill="url(#fl${id})"/>
    <rect x="8" y="3" width="32" height="7" rx="2" fill="#fff4f5"/><rect x="320" y="3" width="32" height="7" rx="2" fill="#fff4f5"/>
    <path d="M0 112 Q90 100 180 104 T360 100 V112 H0Z" fill="#3a030a" opacity=".9"/>
    ${Array.from({length:22},(_,i)=>`<rect x="${i*17}" y="${103+((i*7)%5)}" width="12" height="${4+((i*5)%4)}" rx="2" fill="#73101d" opacity=".9"/>`).join('')}`;
  const track=id=>`<rect y="118" width="360" height="42" fill="url(#gd${id})"/>${[124,133,144,158].map((y,i)=>`<path d="M0 ${y} L360 ${y-2}" stroke="#f5d1d6" stroke-width="${1+i*.3}" opacity="${.35+i*.12}"/>`).join('')}`;
  const TRK='<stop offset="0" stop-color="#891524"/><stop offset="1" stop-color="#480810"/>';
  const GRASS='<stop offset="0" stop-color="#530d16"/><stop offset="1" stop-color="#2b050a"/>';
  const speed=(x,y,n,len)=>Array.from({length:n},(_,i)=>`<path d="M${x-len-i*6} ${y+i*9} H${x-i*4}" stroke="#ec5c70" stroke-width="${2.4-i*.3}" stroke-linecap="round" opacity="${.75-i*.12}"/>`).join('');
  const S={
    HJ:id=>base(id,TRK)+track(id)+
      `<path d="M150 150 L168 118 H312 L330 150 Z" fill="#c7132b"/><path d="M168 118 H312 L330 150 H150 Z" fill="none" stroke="#ec5c70" stroke-width="1.2"/><path d="M150 150 H330 V158 H150Z" fill="#880a1a"/>`+
      `<rect x="150" y="56" width="4" height="64" fill="#c9ced6"/><rect x="306" y="56" width="4" height="64" fill="#c9ced6"/><line x1="152" y1="80" x2="308" y2="80" stroke="#fae5e8" stroke-width="3"/><line x1="152" y1="80" x2="308" y2="80" stroke="#ff7f90" stroke-width="7" opacity=".25" filter="url(#bl${id})"/>`+
      `<path d="M120 136 Q170 40 236 46" fill="none" stroke="#ec5c70" stroke-width="2" stroke-dasharray="3 6" opacity=".7"/>`+
      fig({head:[170,78],neck:[184,64],hip:[220,56],kF:[246,62],fF:[256,86],kB:[242,70],fB:[250,94],eF:[176,84],hF:[166,96],eB:[194,78],hB:[190,92]},id),
    HURD:id=>base(id,TRK)+track(id)+
      [[110,.55],[200,1],[300,.75]].map(([x,s])=>`<g transform="translate(${x} 140) scale(${s})"><rect x="-26" y="-36" width="52" height="8" fill="#fcecee"/><rect x="-26" y="-32" width="52" height="3" fill="#d4142f"/><rect x="-24" y="-30" width="3" height="30" fill="#c9ced6"/><rect x="21" y="-30" width="3" height="30" fill="#c9ced6"/><rect x="-30" y="-2" width="20" height="3" fill="#c9ced6"/><rect x="10" y="-2" width="20" height="3" fill="#c9ced6"/></g>`).join('')+
      speed(170,58,4,46)+
      fig({head:[220,40],neck:[212,54],hip:[196,86],kF:[224,90],fF:[252,94],kB:[178,100],fB:[156,90],eF:[234,62],hF:[252,70],eB:[196,68],hB:[180,80]},id),
    JAV:id=>base(id,GRASS)+`<rect y="118" width="360" height="42" fill="url(#gd${id})"/>${[0,1,2].map(i=>`<path d="M${40+i*120} 160 L${120+i*90} 118" stroke="#f5d1d6" stroke-width="1.4" opacity=".35"/>`).join('')}<path d="M0 132 H360" stroke="#fae5e8" stroke-width="2" opacity=".55"/>`+
      `<path d="M118 66 L330 8" stroke="#d4142f" stroke-width="10" stroke-linecap="round" opacity=".35" filter="url(#bl${id})"/><path d="M60 82 L200 44" stroke="#ec5c70" stroke-width="2" stroke-dasharray="2 7" opacity=".7"/>`+
      `<line x1="146" y1="58" x2="320" y2="11" stroke="#fcecee" stroke-width="3" stroke-linecap="round"/><path d="M320 11 L332 8 L321 14Z" fill="#fff"/><line x1="196" y1="44.5" x2="210" y2="40.7" stroke="#d4142f" stroke-width="4"/>`+
      fig({head:[150,48],neck:[156,60],hip:[170,94],kF:[192,112],fF:[206,138],kB:[152,116],fB:[132,138],eF:[184,44],hF:[202,42],eB:[176,76],hB:[194,80]},id),
    DIST:id=>base(id,TRK)+track(id)+
      `<rect x="300" y="118" width="6" height="42" fill="#fff" opacity=".85"/><rect x="306" y="118" width="6" height="42" fill="#410a11"/><rect x="312" y="118" width="6" height="42" fill="#fff" opacity=".85"/>`+
      speed(150,52,5,60)+
      `<g opacity=".45" transform="translate(-70 6) scale(.85)">${fig({head:[200,38],neck:[197,50],hip:[188,86],kF:[212,98],fF:[204,124],kB:[176,110],fB:[158,124],eF:[212,66],hF:[220,56],eB:[182,72],hB:[172,62]},id+'b')}</g>`+
      fig({head:[212,30],neck:[208,43],hip:[198,82],kF:[224,96],fF:[214,124],kB:[184,108],fB:[164,122],eF:[226,62],hF:[236,50],eB:[190,64],hB:[178,52]},id)
  };
  const field=id=>`<rect y="118" width="360" height="42" fill="url(#gd${id})"/>${[0,1,2].map(i=>`<path d="M${40+i*120} 160 L${120+i*90} 118" stroke="#f5d1d6" stroke-width="1.4" opacity=".35"/>`).join('')}`;
  Object.assign(S,{
    SPRINT:id=>base(id,TRK)+track(id)+
      `<g fill="#c9ced6"><path d="M128 140 l10 -10 h4 l-8 10z"/><path d="M146 146 l10 -10 h4 l-8 10z"/><rect x="124" y="139" width="40" height="3" rx="1"/></g>`+
      `<text x="300" y="152" fill="#fae5e8" opacity=".55" font-size="20" font-weight="800" font-family="system-ui" transform="skewX(-18)">4</text>`+
      speed(160,58,5,56)+
      fig({head:[226,54],neck:[214,64],hip:[186,94],kF:[214,104],fF:[206,132],kB:[168,114],fB:[146,134],eF:[236,80],hF:[248,66],eB:[192,80],hB:[178,68]},id),
    RELAY:id=>base(id,TRK)+track(id)+
      `<path d="M150 134 l8 -8 l8 8z M250 134 l8 -8 l8 8z" fill="#d4142f" opacity=".9"/>`+speed(84,52,4,40)+
      `<g opacity=".95" transform="translate(10 6) scale(.92)">${fig({head:[120,44],neck:[118,56],hip:[108,92],kF:[130,104],fF:[122,130],kB:[94,114],fB:[78,128],eF:[140,62],hF:[160,66],eB:[104,72],hB:[96,60]},id+'a')}</g>`+
      fig({head:[238,46],neck:[230,58],hip:[216,94],kF:[240,104],fF:[232,132],kB:[202,116],fB:[186,130],eF:[248,74],hF:[258,62],eB:[204,70],hB:[184,72]},id)+
      `<line x1="158" y1="68" x2="182" y2="71" stroke="#ff7f90" stroke-width="10" stroke-linecap="round" opacity=".45" filter="url(#bl${id})"/><line x1="158" y1="68" x2="182" y2="71" stroke="#fcecee" stroke-width="5" stroke-linecap="round"/>`,
    SHOT:id=>base(id,GRASS)+field(id)+
      `<ellipse cx="160" cy="138" rx="56" ry="12" fill="#4e131b" stroke="#fae5e8" stroke-width="2.4" opacity=".9"/><path d="M206 128 Q222 138 206 148" fill="none" stroke="#fff4f5" stroke-width="5"/>`+
      `<path d="M206 32 Q222 18 236 22" fill="none" stroke="#ec5c70" stroke-width="2" stroke-dasharray="2 6" opacity=".8"/><circle cx="246" cy="22" r="14" fill="#ff7f90" opacity=".35" filter="url(#bl${id})"/>`+
      fig({head:[170,46],neck:[168,58],hip:[160,94],kF:[182,108],fF:[192,132],kB:[146,112],fB:[128,130],eF:[188,44],hF:[204,32],eB:[150,66],hB:[138,76]},id)+
      `<circle cx="246" cy="22" r="8" fill="#c9ced6"/><circle cx="243" cy="19" r="3" fill="#fff" opacity=".8"/>`,
    DISC:id=>base(id,GRASS)+field(id)+
      `${[0,1,2,3,4,5].map(i=>`<path d="M${40+i*8} ${30+i*2} Q${30+i*6} 90 ${46+i*8} 150" stroke="#c9ced6" stroke-width="1" opacity=".22" fill="none"/>`).join('')}`+
      `<ellipse cx="166" cy="78" rx="64" ry="20" fill="none" stroke="#ec5c70" stroke-width="3" opacity=".35" filter="url(#bl${id})"/><path d="M110 90 Q166 110 226 74" fill="none" stroke="#fe919f" stroke-width="2.2" stroke-dasharray="4 5" opacity=".7"/>`+
      fig({head:[176,46],neck:[172,58],hip:[164,96],kF:[186,112],fF:[196,134],kB:[148,114],fB:[130,132],eF:[196,66],hF:[222,70],eB:[152,70],hB:[134,80]},id)+
      `<path d="M234 64 Q262 44 292 38" fill="none" stroke="#ec5c70" stroke-width="2" stroke-dasharray="2 6" opacity=".8"/><g transform="translate(304 36) rotate(-18)"><ellipse rx="16" ry="8" fill="#ff7f90" opacity=".35" filter="url(#bl${id})"/><ellipse rx="10" ry="4.5" fill="#c9ced6"/><ellipse rx="4" ry="2" fill="#d4142f"/></g>`,
    JUMP:id=>base(id,TRK)+track(id)+
      `<path d="M196 126 H344 L356 152 H188 Z" fill="#8a7650"/><path d="M196 126 H344" stroke="#b49c6c" stroke-width="2"/><rect x="128" y="124" width="12" height="28" fill="#fff4f5" opacity=".9" transform="skewX(-16)"/>`+
      `<path d="M150 118 Q190 20 262 86" fill="none" stroke="#ec5c70" stroke-width="2" stroke-dasharray="3 6" opacity=".7"/>`+
      `${[[262,120],[272,114],[282,118],[254,116],[290,124]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="#d8c08e" opacity=".8"/>`).join('')}`+
      fig({head:[188,36],neck:[188,48],hip:[194,82],kF:[220,80],fF:[246,92],kB:[218,88],fB:[242,102],eF:[204,58],hF:[222,66],eB:[174,40],hB:[164,26]},id),
    PV:id=>base(id,TRK)+track(id)+
      `<path d="M230 112 H352 L360 152 H222Z" fill="#c7132b"/><path d="M222 152 H360 V158 H222Z" fill="#880a1a"/>`+
      `<rect x="236" y="40" width="4" height="74" fill="#c9ced6"/><rect x="336" y="40" width="4" height="74" fill="#c9ced6"/><line x1="238" y1="62" x2="338" y2="62" stroke="#fae5e8" stroke-width="3"/><line x1="238" y1="62" x2="338" y2="62" stroke="#ff7f90" stroke-width="7" opacity=".25" filter="url(#bl${id})"/>`+
      `<path d="M150 140 Q166 88 210 52" fill="none" stroke="#c9ced6" stroke-width="4" stroke-linecap="round" opacity=".8"/>`+
      fig({head:[254,48],neck:[264,40],hip:[290,36],kF:[308,44],fF:[322,60],kB:[304,50],fB:[316,68],eF:[252,28],hF:[240,18],eB:[260,26],hB:[250,12]},id)
  });
  return (t,g,u)=>{PT=g=='F';const out=S[t]?`<svg class="scene" viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${S[t](t+(u||''))}</svg>`:'';PT=false;return out;};
})();

V.roster=()=>{
  const f=ui.rg;
  const col=g=>{
    const a=S.athletes.filter(x=>x.g==g&&(f=='all'||x.level==f));
    const lv=Object.keys(LEVELS).map(k=>{const r=a.filter(x=>x.level==k).sort((p,q)=>q.grade-p.grade||p.last.localeCompare(q.last));
      return r.length?`<div class="lvl">${LEVELS[k]} · ${r.length}</div>`+r.map(x=>`<div class="ath"><div>${esc(x.first)} ${esc(x.last)}<br><small>${esc(x.group)}</small></div><small>Grade ${esc(x.grade)}</small><button class="x" data-delath="${esc(x.id)}" aria-label="Remove ${esc(x.first)} ${esc(x.last)}" title="Remove">×</button></div>`).join(''):''}).join('');
    return `<div class="roster"><h3>${g=='M'?'Boys':'Girls'}<span class="meta">${a.length} athletes</span></h3>${lv||'<p class="meta">No athletes in this division.</p>'}</div>`;
  };
  const chips=[['all','All divisions'],...Object.entries(LEVELS)].map(([k,n])=>`<button class="chip" data-rg="${k}" aria-pressed="${f==k}">${n}</button>`).join('');
  return `<section class="band"><div class="wrap">${head('Roster',`<div class="chips">${chips}</div>`)}
    <div class="grid2">${col('M')}${col('F')}</div>
    <details class="add"><summary>Add an athlete</summary><div class="card"><form class="form" id="athForm">
      <div><label for="aF">First name</label><input id="aF" required></div><div><label for="aL">Last name</label><input id="aL" required></div>
      <div><label for="aG">Team</label><select id="aG"><option value="M">Boys</option><option value="F">Girls</option></select></div>
      <div><label for="aGr">Grade</label><select id="aGr"><option>9</option><option>10</option><option>11</option><option>12</option></select></div>
      <div><label for="aLv">Division</label><select id="aLv">${Object.entries(LEVELS).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></div>
      <div><label for="aGp">Event group</label><select id="aGp">${Object.keys(GROUPS).map(g=>`<option>${g}</option>`).join('')}</select></div>
      <div><button class="btn">Add athlete</button></div></form></div></details>
  </div></section>`;
};

const status=n=>n==0?['none','0']:n<LIMIT?['ok',n+' of 4']:n==LIMIT?['full','4 of 4']:['over',n+' · over'];
V.entries=()=>{
  const ev=EVENTS[ui.g],m=S.meets.find(x=>x.id==ui.meet)||S.meets[0];
  if(!m)return `<section class="band"><div class="wrap">${head('Meet entries')}<p class="meta">No meets yet. Add the first one.</p><details class="add" open><summary>Add a meet</summary><div class="card"><form class="form" id="meetForm"><div><label for="mN">Meet name</label><input id="mN" required></div><div><label for="mD">Date</label><input id="mD" type="date" required></div><div><label for="mL">Location</label><input id="mL"></div><div><button class="btn">Add meet</button></div></form></div></details></div></section>`;
  ui.meet=m.id;
  const E=S.entries[m.id]||(S.entries[m.id]={});
  const ath=S.athletes.filter(a=>a.g==ui.g).sort((p,q)=>Object.keys(LEVELS).indexOf(p.level)-Object.keys(LEVELS).indexOf(q.level)||p.last.localeCompare(q.last));
  const groups=['Running','Relays','Field'].map(g=>[g,ev.filter(e=>e[2]==g).length]);
  const over=ath.filter(a=>(E[a.id]||[]).length>LIMIT).length;
  const rows=ath.map(a=>{const mine=E[a.id]||[],[c,t]=status(mine.length);
    return `<tr><td class="nm">${esc(a.first)} ${esc(a.last)} <small class="meta">${a.level} · ${a.grade}</small></td><td><span class="cnt ${c}">${t}</span></td>${ev.map(e=>`<td><button data-ent="${esc(a.id)}|${e[0]}" aria-pressed="${mine.includes(e[0])}" title="${esc(a.first)}: ${e[1]}" aria-label="${esc(a.first)} ${esc(a.last)}, ${e[1]}">${mine.includes(e[0])?'✓':''}</button></td>`).join('')}</tr>`}).join('');
  const foot=ev.map(e=>{const n=ath.filter(a=>(E[a.id]||[]).includes(e[0])).length;return `<td title="${e[1]}">${e[2]=='Relays'?`<span style="color:${n<4&&n>0?'var(--bad)':'inherit'}">${n}/4</span>`:n}</td>`}).join('');
  return `<section class="band"><div class="wrap">
    ${head('Meet entries',`<div class="chips"><button class="chip" data-eg="M" aria-pressed="${ui.g=='M'}">Boys</button><button class="chip" data-eg="F" aria-pressed="${ui.g=='F'}">Girls</button></div>`)}
    <div class="form" style="max-width:560px"><div><label for="meetSel">Meet</label><select id="meetSel">${S.meets.map(x=>`<option value="${x.id}" ${x.id==m.id?'selected':''}>${fmt(x.date)} · ${esc(x.name)}</option>`).join('')}</select></div></div>
    <div class="legend"><span><span class="cnt ok">1–3</span> room left</span><span><span class="cnt full">4</span> full</span><span><span class="cnt over">5+</span> over the Idaho limit</span>${over?`<strong style="color:var(--bad)">${over} athlete${over>1?'s are':' is'} over the limit</strong>`:'<span class="ok-msg">All entries legal</span>'}</div>
    <div class="scroll"><table class="ent"><thead>
      <tr><th class="nm"></th><th></th>${groups.map(([g,n])=>`<th class="grp" colspan="${n}">${g}</th>`).join('')}</tr>
      <tr><th class="nm">Athlete</th><th>Events</th>${ev.map(e=>`<th title="${e[1]}">${e[0]}</th>`).join('')}</tr></thead>
      <tbody>${rows}</tbody><tfoot><tr><td class="nm">Entered</td><td></td>${foot}</tr></tfoot></table></div>
    <details class="add"><summary>Add a meet</summary><div class="card"><form class="form" id="meetForm">
      <div><label for="mN">Meet name</label><input id="mN" required></div><div><label for="mD">Date</label><input id="mD" type="date" required></div><div><label for="mL">Location</label><input id="mL"></div>
      <div><button class="btn">Add meet</button></div></form></div></details>
    ${signupPanel(m)}
    <p class="note">Idaho rule: an athlete may compete in no more than four events in a meet, relays included, so four relays only if they enter nothing else. Relay columns turn red until four runners are entered. The sprint medley relay is run in 5A and below.</p>
  </div></section>`;
};

V.practice=()=>{
  const g=ui.pg,ps=S.practices.slice().sort((a,b)=>a.date<b.date?-1:1);
  const up=ps.filter(p=>p.date>=TODAY),list=up.length?up:ps;
  const chips=['All',...Object.keys(GROUPS)].map(k=>`<button class="chip" data-pg="${k}" aria-pressed="${g==k}">${k}</button>`).join('');
  const day=p=>{const b=Object.entries(p.b||{}).filter(([k,v])=>v&&(g=='All'||k==g));
    return `<div class="day"><div class="when"><b>${fmt(p.date,{weekday:'short'})} ${fmt(p.date)}</b><span>${esc(p.time)} · ${esc(p.place)}</span></div><div class="blocks"><div class="team">${esc(p.team)}</div>${b.map(([k,v])=>`<div class="blk" style="--c:${GROUPS[k]||'var(--red)'}"><b>${esc(k)}</b><p>${esc(v)}</p></div>`).join('')}${!b.length&&g!='All'?`<p class="meta">No separate ${esc(g)} work. Full team plan above.</p>`:''}</div></div>`};
  return `<section class="band"><div class="wrap">
    ${head('Upcoming practice',`<div class="chips">${chips}</div>`)}
    <p class="meta" style="margin-top:-6px">First practice ${fmt(SEASON.start,{weekday:'long',month:'long',day:'numeric'})}. Pick your event group to see only your work.</p>
    ${list.map(day).join('')}
    <details class="add"><summary>Coaches: add a practice day</summary><div class="card"><form class="form" id="prForm">
      <div><label for="rD">Date</label><input id="rD" type="date" value="${TODAY}" required></div>
      <div><label for="rT">Start time</label><input id="rT" value="3:30 pm"></div>
      <div><label for="rP">Place</label><input id="rP" value="South Fremont track and gym"></div>
      <div class="full"><label for="rTeam">Whole-team plan</label><input id="rTeam" required></div>
      ${Object.keys(GROUPS).map((k,i)=>`<div><label for="rg${i}">${k}</label><input id="rg${i}" data-g="${k}"></div>`).join('')}
      <div><button class="btn">Add practice</button></div></form></div></details>
  </div></section>`;
};

V.coaches=()=>{
  const s=S.spotlight,ed=COACH&&ui.ce?(S.coaches.find(c=>c.id==ui.ce)||{id:'new',name:'',role:'',groups:'',bio:''}):null;
  return `<section class="band"><div class="wrap">${head('Coaches')}
    <div class="quote"><span class="tag" style="background:var(--red);color:#fff">Coach highlight · ${esc(s.week)}</span><p style="margin-top:12px">“${esc(s.quote)}”</p><span class="by">${esc(s.by)}</span></div>
    <div style="height:22px"></div>
    <div class="grid3">${S.coaches.map(c=>`<article class="card coach"><header><div class="pic">${esc(c.name.split(' ').map(w=>w[0]).join('').slice(0,3))}</div><div><h3>${esc(c.name)}</h3><span class="meta">${esc([c.role,c.groups].filter(Boolean).join(' · '))}</span></div></header>${c.bio?`<p style="margin:0">${esc(c.bio)}</p>`:''}${COACH?`<button class="mini" data-ce="${esc(c.id)}" style="margin-top:10px">Edit</button>`:''}</article>`).join('')}</div>
    ${COACH?(ed?`<div class="card" style="margin-top:16px"><h3>${ed.id=='new'?'Add a coach':'Edit '+esc(ed.name)}</h3><form class="form" id="coForm" style="margin-top:10px">
      <div><label for="cN">Name</label><input id="cN" required value="${esc(ed.name)}"></div><div><label for="cR">Role</label><input id="cR" value="${esc(ed.role)}" placeholder="Throws coach"></div><div><label for="cG">Works with</label><input id="cG" value="${esc(ed.groups)}" placeholder="Shot, discus, javelin"></div>
      <div class="full"><label for="cB">About (everyone can see this)</label><textarea id="cB">${esc(ed.bio)}</textarea></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn">Save</button><button type="button" class="btn ghost" data-ce="">Cancel</button>${ed.id!='new'?`<button type="button" class="btn ghost" data-cdel="${esc(ed.id)}">Remove</button>`:''}</div></form></div>`:'<button class="btn" data-ce="new" style="margin-top:16px">Add a coach</button>'):''}
    <details class="add"><summary>Change the coach highlight</summary><div class="card"><form class="form" id="spForm">
      <div class="full"><label for="sQ">Highlight or message</label><textarea id="sQ" required>${esc(s.quote)}</textarea></div>
      <div><label for="sB">From</label><input id="sB" value="${esc(s.by)}"></div><div><label for="sW">Label</label><input id="sW" value="${esc(s.week)}"></div>
      <div><button class="btn">Save highlight</button></div></form></div></details>
  </div></section>`;
};

const ICON={
 run:'<path d="M14 4a2 2 0 1 1 0 .01M9 21l3-6 3 2v5M7 11l3-3 4 1 3 4M12 15l-2-4"/>',
 hurdle:'<path d="M4 20V9h16v11M4 13h16M2 20h4M18 20h4"/>',
 jump:'<path d="M3 20h18M5 20c3-9 9-13 15-13M17 4a2 2 0 1 1 0 .01"/>',
 throw:'<circle cx="8" cy="15" r="4"/><path d="M12 11l8-7M16 4h4v4"/>',
 jav:'<path d="M3 21L21 3M17 3h4v4M3 21l3-1-2-2z"/>',
 pole:'<path d="M4 21L18 3M10 9h11M21 7v4"/>',
 dist:'<path d="M3 12c0-5 4-8 9-8s9 3 9 8-4 8-9 8-9-3-9-8zM7 12c0-3 2-4 5-4s5 1 5 4-2 4-5 4-5-1-5-4z"/>'};
const GICON={Sprints:'run','400m':'run',Hurdles:'hurdle',Distance:'dist',Jumps:'jump',Throws:'throw','Pole Vault':'pole'};
const EVICON=k=>/H$/.test(k)?'hurdle':['SP','DT'].includes(k)?'throw':k=='JT'?'jav':k=='PV'?'pole':['HJ','LJ','TJ'].includes(k)?'jump':['800','1600','3200'].includes(k)?'dist':'run';
const ico=(n,c='currentColor',s=22)=>`<svg class="ico" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

V.training=()=>{
  const w=ui.wk,g=ui.tg,ph=phaseOf(w),gs=g=='All'?Object.keys(GROUPS):[g];
  const strip=Array.from({length:NWK},(_,i)=>{const n=i+1,p=phaseOf(n);return `<button class="wk" style="--p:${p[3]}" data-wk="${n}" aria-pressed="${n==w}" title="${p[2]}"><b>W${n}</b>${fmt(wkStart(n))}</button>`}).join('');
  const meets=S.meets.filter(m=>m.date>=wkStart(w)&&m.date<add(wkStart(w),7));
  const dayIx=d=>DAYS.indexOf(d);
  const badge=t=>{const x=TYPES[t]||TYPES.X;return `<span class="tbadge" style="--c:${x[1]}">${x[2]} ${x[0]}</span>`};
  const card=o=>{
    if(ui.edit==o.id){const d=ui.draft;return `<form class="card wo" id="woForm">
      <div class="form"><div><label for="wDay">Day</label><select id="wDay">${DAYS.map(x=>`<option ${x==d.day?'selected':''}>${x}</option>`).join('')}</select></div>
      <div><label for="wType">Day type</label><select id="wType">${Object.entries(TYPES).map(([k,v])=>`<option value="${k}" ${k==d.type?'selected':''}>${v[0]}</option>`).join('')}</select></div>
      <div><label for="wG">Group</label><select id="wG">${Object.keys(GROUPS).map(x=>`<option ${x==d.g?'selected':''}>${x}</option>`).join('')}</select></div>
      <div class="full"><label for="wTitle">Workout name</label><input id="wTitle" value="${esc(d.title)}" required></div></div>
      <div style="margin-top:12px">${d.drills.map((r,i)=>`<div class="drow"><div class="nm"><label>Drill</label><input data-f="name" value="${esc(r.name)}" placeholder="e.g. 50 m sprints"></div>
        <div><label>Sets</label><input data-f="sets" type="number" min="1" value="${esc(r.sets)}"></div><div><label>Reps</label><input data-f="reps" type="number" min="1" value="${esc(r.reps)}"></div>
        <div><label>Distance</label><input data-f="dist" type="number" min="0" value="${esc(r.dist)}" placeholder="—"></div>
        <div><label>Unit</label><select data-f="unit">${UNITS.map(u=>`<option ${u==r.unit?'selected':''}>${u}</option>`).join('')}</select></div>
        <button type="button" class="x" data-rmrow="${i}" aria-label="Remove drill">×</button>
        <div class="nt"><label>Effort / rest</label><input data-f="note" value="${esc(r.note)}" placeholder="e.g. 100% · 3 min / 5 min"></div></div>`).join('')}
      <button type="button" class="mini" data-addrow>+ Add drill</button></div>
      <div style="margin-top:10px"><label for="wNote">Coach note</label><input id="wNote" value="${esc(d.note)}"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn">Save</button><button type="button" class="btn ghost" data-cancel>Cancel</button><button type="button" class="btn ghost" data-delwo="${esc(o.id)}" style="margin-left:auto;color:var(--bad)">Delete workout</button></div></form>`}
    return `<article class="card wo"><header><div>${badge(o.type)}<b>${esc(o.day)} · ${esc(o.title)}</b></div><button class="mini" data-edit="${esc(o.id)}">Edit</button></header>
      ${g=='All'?`<span class="tag">${esc(o.g)}</span>`:''}
      <table class="drills">${o.drills.map(d=>`<tr><td>${esc(d.name)}${d.note?`<small>${esc(d.note)}</small>`:''}</td><td>${esc(dtxt(d))}</td><td>${d.unit=='reps'||!dtxt(d).includes('×')?'':esc('= '+dtot(d).toLocaleString()+' '+d.unit)}</td></tr>`).join('')}</table>
      ${o.note?`<p class="meta" style="margin:6px 0 0">${esc(o.note)}</p>`:''}<div class="tot">${esc(totals(o.drills))}</div></article>`};
  const list=S.training.filter(o=>o.wk==w&&gs.includes(o.g)&&(!o.isNew||o.id==ui.edit)).sort((a,b)=>dayIx(a.day)-dayIx(b.day)||a.g.localeCompare(b.g));
  const chips=[...Object.keys(GROUPS),'All'].map(k=>`<button class="chip" data-tg="${k}" aria-pressed="${g==k}">${k!='All'?ico(GICON[k],'currentColor',16):''}${k}</button>`).join('');
  return `<section class="band"><div class="wrap">
    ${head('Season training plan',`<div class="chips">${chips}</div>`)}
    <div class="ftc"><b>Feed the Cats.</b> Sprint fast, rest fully, time it, post it. ${Object.entries(TYPES).map(([k,v])=>`<span class="tbadge" style="--c:${v[1]}">${v[2]} ${v[0]}</span>`).join(' ')}
      <span class="meta">Speed = drills + three timed sprints, with relay exchanges. X-Factor = low-dose mobility, plyos, strength, with field event work. Lactate = 20–25 s efforts, incomplete rest.</span></div>
    <div class="wks">${strip}</div>
    <div class="phases">${PHASES.map(p=>`<span><i style="background:${p[3]}"></i>${p[2]} · weeks ${p[0]}–${p[1]}</span>`).join('')}</div>
    <div class="sec"><h3 style="font-size:28px">Week ${w} · ${fmt(wkStart(w))}–${fmt(add(wkStart(w),5))} · ${ph[2]}</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${ui.undo?`<button class="mini" data-undo>Undo copy</button>`:''}${w<NWK?`<button class="mini" data-copywk>Copy ${g=='All'?'all groups':esc(g)} to week ${w+1}</button>`:''}<button class="btn" data-newwo>+ New workout</button></div></div>
    ${meets.length?`<p class="tag hl" style="margin:0 0 12px">🏁 Meet this week: ${meets.map(m=>esc(m.name)+' · '+fmt(m.date,{weekday:'short',month:'short',day:'numeric'})).join(', ')}</p>`:''}
    <div class="grid3">${list.map(card).join('')||'<p class="meta">No workouts this week yet. Add one.</p>'}</div>
    <p class="note">Drills read sets × reps × distance: “10 × 3 × 50 m” is ten sets of three 50 m sprints. TRP is target race pace: for a 60-second 400, TRP −5% is 57 s, or about 7.1 s per 50 m. Built from the Feed the Cats PDF and 2024 workload calendar plus the 100, 400, 800–1600 and 3200 workout sheets. Feed the Cats rules kept: three timed sprints on Speed days, lactate only 400–800 m at goal 400 pace or faster and never to failure, no lactate in preseason, each jump once a week, hurdlers do low-impact drills daily, distance and throwers run their own plans. Edit anything to fit this year's team.</p>
  </div></section>`;
};

const SLUG={'100':'100m','200':'200m','400':'400m','800':'800m','1600':'1600m','3200':'3200m','110H':'110mh','100H':'100mh','300H':'300mh','SP':'shot','DT':'discus','JT':'javelin','HJ':'hj','PV':'pv','LJ':'lj','TJ':'tj'};
const GRN={9:'Freshmen',10:'Sophomores',11:'Juniors',12:'Seniors'};
V.records=()=>{
  const g=ui.rec,ev=EVENTS[g],src='https://www.athletic.net/team/2079/track-and-field-outdoor/2026/team-records/'+(g=='M'?'m':'f');
  const top=`${head('Records',`<div class="chips"><button class="chip" data-rec="M" aria-pressed="${g=='M'}">Boys</button><button class="chip" data-rec="F" aria-pressed="${g=='F'}">Girls</button></div>`)}
    <div class="chips" style="margin:-4px 0 14px"><button class="chip" data-rmode="school" aria-pressed="${ui.rmode!='grade'}">School records</button><button class="chip" data-rmode="grade" aria-pressed="${ui.rmode=='grade'}">All-time top 20 by grade</button></div>`;
  if(ui.rmode=='grade'){
    const ind=ev.filter(e=>SLUG[e[0]]);if(!SLUG[ui.rev]||!ind.find(e=>e[0]==ui.rev))ui.rev='100';
    const rows=(((S.gr||{})[g=='M'?'m':'f']||{})[SLUG[ui.rev]]||{})[ui.rgr]||[];
    return `<section class="band"><div class="wrap">${top}
      <div class="form" style="max-width:720px"><div><label for="revSel">Event</label><select id="revSel">${ind.map(e=>`<option value="${e[0]}" ${e[0]==ui.rev?'selected':''}>${e[1]}</option>`).join('')}</select></div>
      <div><label>Grade</label><div class="chips">${[12,11,10,9].map(n=>`<button class="chip" data-rgr="${n}" aria-pressed="${ui.rgr==n}">${GRN[n]}</button>`).join('')}</div></div></div>
      <h3 style="margin:18px 0 8px;font-size:26px">${ico(EVICON(ui.rev),'var(--redk)',26)} Top ${rows.length} ${GRN[ui.rgr].toLowerCase()} all time · ${ev.find(e=>e[0]==ui.rev)[1]}</h3>
      <div class="scroll"><table class="lb"><thead><tr><th>#</th><th>Mark</th><th>Athlete</th><th>Year</th></tr></thead><tbody>
      ${rows.map((r,i)=>`<tr class="${i<3?'pod p'+(i+1):''}"><td>${i+1}</td><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')||'<tr><td colspan="4" class="meta">No marks listed.</td></tr>'}</tbody></table></div>
      <p class="note">Each athlete's best mark while in that grade, as listed on <a href="${src}">athletic.net</a>${pulledTxt()}. Marks athletic.net has without a grade can't appear here, so some school records only show on the School records view. “h” = hand-timed.</p>
    </div></section>`;
  }
  const cards=ev.map(e=>{const r=S.records[g][e[0]]||[];if(!r.length)return '';const[a,...rest]=r;
    return `<div class="rec"><h3>${ico(EVICON(e[0]),'var(--redk)',18)} ${e[1]}</h3><div class="mk">${esc(a.mark)}</div><div class="who">${esc(a.name)}</div><div class="meta">${esc(a.year)} · ${esc(a.meet)}</div>${a.flag?`<div class="flag">Check: ${esc(a.flag)}</div>`:''}
      <ol start="2">${rest.slice(0,2).map(x=>`<li><b>${esc(x.mark)}</b> ${esc(x.name)}, ${esc(x.year)}</li>`).join('')}</ol></div>`}).join('');
  return `<section class="band"><div class="wrap">${top}
    <p class="meta" style="margin-top:-6px">Outdoor, every Idaho event, top three as listed on <a href="${src}">athletic.net</a>${pulledTxt()}. “h” means hand-timed; “w” means wind-aided.</p>${Object.keys(S.records[g]||{}).length?'':'<p class="note">Records load from athletic.net the first time a coach refreshes the data (see Rankings).</p>'}
    <div class="recs">${cards}</div>
    <details class="add"><summary>Coaches: enter a new school record</summary><div class="card"><form class="form" id="recForm">
      <div><label for="nrE">Event</label><select id="nrE">${ev.map(e=>`<option value="${e[0]}">${e[1]}</option>`).join('')}</select></div>
      <div><label for="nrM">Mark</label><input id="nrM" required placeholder="e.g. 11.02 or 45' 3&quot;"></div>
      <div><label for="nrN">Athlete or relay</label><input id="nrN" required></div>
      <div><label for="nrY">Year</label><input id="nrY" type="number" value="${pd(TODAY).getFullYear()}"></div>
      <div class="full"><label for="nrMt">Meet</label><input id="nrMt"></div>
      <div><button class="btn">Set as new record 🎉</button></div></form>
      <p class="meta" style="margin:8px 0 0">Puts the mark at number 1 and moves the others down. It does not change athletic.net.</p></div></details>
  </div></section>`;
};

/* ---------- meet sign-ups (athletes) + push to athletic.net (coaches) ---------- */
const evName=(g,k)=>((EVENTS[g]||[]).find(e=>e[0]==k)||[k,k])[1];
const ANET_EV={'100':'100 Meters','200':'200 Meters','400':'400 Meters','800':'800 Meters','1600':'1600 Meters','3200':'3200 Meters','110H':'110m Hurdles','100H':'100m Hurdles','300H':'300m Hurdles','4x100':'4x100 Relay','4x200':'4x200 Relay','4x400':'4x400 Relay','SP':'Shot Put','DT':'Discus','JT':'Javelin','HJ':'High Jump','PV':'Pole Vault','LJ':'Long Jump','TJ':'Triple Jump'};
/* athletic.net names the medley by its total distance, which is not the same for boys and girls */
const anetEv=(g,k)=>k=='MED'?(g=='F'?'SMR 800m':'SMR 1600m'):ANET_EV[k];
const PUSH={queued:'Queued for athletic.net',filled:'Filled in on athletic.net, waiting for a coach OK',sent:'Saved on athletic.net'};
const openMeets=()=>S.meets.filter(m=>m.signupOpen&&m.date>=TODAY).sort((a,b)=>a.date<b.date?-1:1);
V.signup=()=>{
  const ms=openMeets(),su=ui.su||{};
  if(!ms.length)return `<section class="band"><div class="wrap">${head('Meet sign-ups')}<div class="card"><p style="margin:0"><b>No meets are open for sign-ups right now.</b> Your coaches open each meet when they're ready. Check back here or on the team announcements.</p></div></div></section>`;
  const m=ms.find(x=>x.id==su.meet)||ms[0],g=su.g||'M',ath=S.athletes.filter(a=>a.g==g).sort((p,q)=>p.last.localeCompare(q.last));
  const picked=su.ev||[],n=picked.length;
  const box=e=>`<label class="pick"><input type="checkbox" name="suEv" value="${e[0]}" ${picked.includes(e[0])?'checked':''} ${!picked.includes(e[0])&&n>=LIMIT?'disabled':''}> ${e[1]}</label>`;
  const grp=k=>EVENTS[g].filter(e=>e[2]==k);
  return `<section class="band"><div class="wrap">${head('Meet sign-ups',`<span class="meta">${ms.length} meet${ms.length>1?'s':''} open</span>`)}
    <p class="meta" style="margin-top:-6px;max-width:68ch">Pick the meet, find your name and choose up to <b>4 events</b>, relays included (Idaho rule). Your coaches make the final entries; this tells them what you want to run.</p>
    <form class="form card" id="suForm" style="max-width:760px">
      <div class="full"><label for="suMeet">Meet</label><select id="suMeet">${ms.map(x=>`<option value="${esc(x.id)}" ${x.id==m.id?'selected':''}>${fmt(x.date,{weekday:'short',month:'short',day:'numeric'})} · ${esc(x.name)}</option>`).join('')}</select></div>
      <div><label>Team</label><div class="chips"><button type="button" class="chip" data-sug="M" aria-pressed="${g=='M'}">Boys</button><button type="button" class="chip" data-sug="F" aria-pressed="${g=='F'}">Girls</button></div></div>
      <div><label for="suAth">Your name</label><select id="suAth" required><option value="">Choose your name</option>${ath.map(a=>`<option value="${esc(a.id)}" ${a.id==su.ath?'selected':''}>${esc(a.last)}, ${esc(a.first)}</option>`).join('')}</select></div>
      ${['Running','Relays','Field'].map(k=>`<fieldset class="full evs"><legend>${k}${k=='Relays'?' (counts toward your 4)':''}</legend>${grp(k).map(box).join('')}</fieldset>`).join('')}
      <div class="full"><label class="pick"><input type="checkbox" id="suRelay" ${su.relay?'checked':''}> I can also run on a relay if a coach needs me</label></div>
      <div class="full"><label for="suNote">Note for coaches (optional)</label><input id="suNote" maxlength="140" value="${esc(su.note||'')}" placeholder="e.g. leaving early, sore hamstring"></div>
      <div><label for="suCode">Team code</label><input id="suCode" required autocomplete="off" value="${esc(su.code||'')}" placeholder="From your coach"></div>
      <div><button class="btn">Send my sign-up (${n} of 4)</button></div>
      <p class="meta full" id="suMsg" style="margin:0">${API?'':'Demo mode: sign-ups save in this browser only.'}</p>
    </form></div></section>`;
};
function signupPanel(m){
  const L=(S.signups||{})[m.id]||{},rows=Object.entries(L).map(([aid,x])=>({a:S.athletes.find(a=>a.id==aid),x,aid})).filter(r=>r.a&&r.a.g==ui.g).sort((p,q)=>p.a.last.localeCompare(q.a.last));
  const nNew=Object.values(L).filter(x=>x.st=='new').length,E=S.entries[m.id]||{};
  const pr=m.push||null,anet=m.anetId?`https://www.athletic.net/TrackAndField/meet/${encodeURIComponent(m.anetId)}/register`:'';
  const sheet=EVENTS[ui.g].map(e=>{const who=S.athletes.filter(a=>a.g==ui.g&&(E[a.id]||[]).includes(e[0]));return who.length?`<tr><td><b>${esc(anetEv(ui.g,e[0])||e[1])}</b></td><td>${who.map(a=>esc(a.first+' '+a.last)+(a.anetId?'':' <small class="meta">(not matched on athletic.net)</small>')).join(', ')}</td></tr>`:''}).join('');
  return `<div class="card" style="margin-top:22px"><div class="sec" style="margin:0"><h3 style="margin:0">Athlete sign-ups · ${esc(m.name)}</h3>
      <label class="pick"><input type="checkbox" id="suOpen" ${m.signupOpen?'checked':''}> Sign-ups open</label></div>
    <p class="meta" style="margin:6px 0 10px">${m.signupOpen?'Athletes can sign up on the Sign up page now.':'Closed: athletes can\'t sign up for this meet.'} Team code: <b>${esc(S.teamCode||(API?'see Apps Script settings':'demo'))}</b>. ${nNew?`<b>${nNew} new</b> to review.`:''}</p>
    ${rows.length?`<div class="scroll"><table class="lb"><thead><tr><th>Athlete</th><th>Wants</th><th>Relay pool</th><th>Note</th><th></th></tr></thead><tbody>
      ${rows.map(({a,x,aid})=>`<tr><td><b>${esc(a.first)} ${esc(a.last)}</b> <small class="meta">${esc(a.grade||'')}</small></td><td>${evOf(x).map(k=>esc(evName(a.g,k))).join(', ')||'—'}</td><td>${x.relay?'Yes':''}</td><td class="meta">${esc(x.note||'')}</td>
      <td>${x.st=='new'?`<button class="mini" data-suok="${esc(aid)}">Approve</button> <button class="mini" data-suno="${esc(aid)}">Decline</button>`:`<span class="meta">${x.st=='ok'?'Approved':'Declined'}</span>`}</td></tr>`).join('')}</tbody></table></div>
      ${nNew?`<button class="btn" data-suall="1" style="margin-top:10px">Approve all new (${ui.g=='M'?'boys':'girls'})</button>`:''}`:'<p class="meta">No sign-ups for this meet yet.</p>'}
    <p class="meta" style="margin:8px 0 0">Approving adds their events to the lineup, up to 4. You can still change anything there.</p>
    <h3 style="margin:22px 0 6px">Send entries to athletic.net</h3>
    ${pr?`<p style="margin:0 0 8px"><b>${esc(PUSH[pr.status]||pr.status)}</b> · ${esc(pr.by||'')} · ${esc(new Date(pr.at).toLocaleString())}</p>`:''}
    <p class="meta" style="margin:0 0 10px">Sends this meet's lineup (boys and girls) to the meet's <b>Manage Athlete Entries</b> page${m.regEnd?`, deadline <b>${esc(new Date(m.regEnd).toLocaleString())}</b>`:''}. A browser signed in to athletic.net with a coach login fills them in. A coach then checks them and gives the OK before anything is saved, since meets can charge entry fees.</p>
    <form class="form" id="pushForm" style="max-width:560px"><div><label for="pushBy">Your name</label><input id="pushBy" required placeholder="Coach name"></div><div><button class="btn" ${m.anetId?'':'disabled'}>${pr&&pr.status!='sent'?'Send again':'Send to athletic.net'}</button></div></form>
    <p class="meta" id="pushMsg" style="margin:8px 0 0">${m.anetId?`Linked to <a href="${anet}" target="_blank" rel="noopener">this meet on athletic.net</a>.`:'This meet isn\'t linked to athletic.net yet. Meets come in with each athletic.net refresh (Rankings page).'}</p>
    <details style="margin-top:12px"><summary>Entry sheet (${ui.g=='M'?'boys':'girls'}), as it will go to athletic.net</summary>
      ${sheet?`<table class="lb" style="margin-top:8px"><tbody>${sheet}</tbody></table>`:'<p class="meta">Nothing entered yet.</p>'}</details>
  </div>`;
}
function approveSignup(mid,aid){const x=((S.signups||{})[mid]||{})[aid];if(!x)return;x.st='ok';const a=S.athletes.find(a=>a.id==aid),E=S.entries[mid]||(S.entries[mid]={}),l=E[aid]||(E[aid]=[]);evOf(x).forEach(k=>{if(a&&EVENTS[a.g].some(e=>e[0]==k)&&!l.includes(k)&&l.length<LIMIT)l.push(k)});if(!l.length)delete E[aid]}
function evOf(x){return Array.isArray(x.ev)?x.ev:[]}

/* ---------- rankings: athletic.net state, 4A and district top 25 ---------- */
const TEAM_ID=2079,PTS=[10,8,6,5,4,3,2,1];
const LVL=[['4A','4A'],['state','Idaho'],['district','District VI · Mountain River']];
const pulledTxt=()=>{const p=(S.athnet||{}).pulledAt;return p?` (pulled ${fmt(p.slice(0,10),{month:'short',day:'numeric',year:'numeric'})})`:''};
const isUs=r=>r[4]==TEAM_ID||r[3]=='South Fremont';
function teamTable(evs){const t={};evs.forEach(e=>{e.rows.slice(0,8).forEach((r,i)=>{const k=r[3];(t[k]=t[k]||{n:k,us:isUs(r),pts:0,firsts:0,top25:0}).pts+=PTS[i];if(i==0)t[k].firsts++})});
  evs.forEach(e=>e.rows.forEach(r=>{const k=r[3];(t[k]=t[k]||{n:k,us:isUs(r),pts:0,firsts:0,top25:0}).top25++}));
  return Object.values(t).sort((a,b)=>b.pts-a.pts||b.top25-a.top25)}
V.rankings=()=>{
  const RK=S.rankings,a=S.athnet||{},lv=ui.rk||'4A',g=ui.rkg||'m',mode=ui.rkv||'events';
  const req=a.request&&a.request.status=='pending'?a.request:null;
  const coachBox=`<div class="card co" style="margin-top:22px"><h3 style="margin:0 0 6px">Coaches: athletic.net data</h3>
    <p class="meta" style="margin:0 0 10px">Last pulled: <b>${a.pulledAt?esc(new Date(a.pulledAt).toLocaleString()):'not yet'}</b>${a.season?' · '+esc(a.season)+' outdoor season':''}.
    ${req?`<br><b>Refresh requested</b> by ${esc(req.by||'a coach')} at ${esc(new Date(req.at).toLocaleString())}. It runs in the next Chrome that's open and signed in to athletic.net.`:''}</p>
    <form class="form" id="rkReq" style="max-width:560px"><div><label for="rkBy">Your name</label><input id="rkBy" required placeholder="Coach name"></div><div><button class="btn" ${API?'':'disabled'}>${req?'Request again':'Request a refresh'}</button></div></form>
    <p class="meta" id="rkMsg" style="margin:8px 0 0">${API?'Updates rankings, school records and grade lists from athletic.net.':'Works once the site is connected to its Google Sheet.'}</p>
    <h4 style="margin:16px 0 6px">Coach-only on athletic.net (opens with your coach login)</h4>
    <ul class="meta" style="margin:0;padding-left:18px">
      <li>Reports: Event Progress, Summary Points and Meet Points are under <a href="https://www.athletic.net/team/2079/track-and-field-outdoor" target="_blank" rel="noopener">Reports on the team page</a></li>
    </ul></div>`;
  const chips=`<div class="chips">${LVL.map(([k,n])=>`<button class="chip" data-rk="${k}" aria-pressed="${lv==k}">${n}</button>`).join('')}</div>
    <div class="chips" style="margin:8px 0 14px"><button class="chip" data-rkg="m" aria-pressed="${g=='m'}">Boys</button><button class="chip" data-rkg="f" aria-pressed="${g=='f'}">Girls</button>
    <span style="width:12px"></span><button class="chip" data-rkv="events" aria-pressed="${mode=='events'}">By event</button><button class="chip" data-rkv="cougars" aria-pressed="${mode=='cougars'}">Cougars only</button><button class="chip" data-rkv="team" aria-pressed="${mode=='team'}">Team rankings</button></div>`;
  if(!RK)return `<section class="band"><div class="wrap">${head('Rankings')}<div class="card"><p style="margin:0">${a.pulledAt?'<b>Loading the latest rankings…</b>':'<b>No rankings loaded yet.</b>'} A coach can request a refresh below; it pulls the Idaho, 4A and district top 25 from athletic.net.</p></div>${coachBox}</div></section>`;
  const evs=((RK[lv]||{})[g])||[];
  const all=evs.reduce((n,e)=>n+e.rows.filter(isUs).length,0);
  const sumCards=`<div class="rsum" style="display:flex;flex-wrap:wrap;gap:10px;margin:0 0 16px">${LVL.map(([k,n])=>{const c=(((RK[k]||{})[g])||[]).reduce((s,e)=>s+e.rows.filter(isUs).length,0);return `<span style="--c:${k==lv?'var(--red)':'#8b9098'};padding:6px 12px;background:var(--panel)"><b style="font-size:22px">${c}</b> Cougars in ${n.split(' ·')[0]} top 25</span>`}).join('')}</div>`;
  let body='';
  if(mode=='team'){const tt=teamTable(evs);
    body=`<p class="meta" style="margin-top:-4px">Projected team score if everyone ran their best mark: top 8 per event score 10-8-6-5-4-3-2-1. Calculated here from the top 25 lists, not an official athletic.net score.</p>
    <div class="scroll"><table class="lb"><thead><tr><th>#</th><th>Team</th><th>Points</th><th>Event wins</th><th>In top 25</th></tr></thead><tbody>
    ${tt.map((t,i)=>`<tr class="${t.us?'pod p1':''}"><td>${i+1}</td><td><b>${esc(t.n)}</b></td><td>${t.pts}</td><td>${t.firsts}</td><td>${t.top25}</td></tr>`).join('')}</tbody></table></div>`}
  else{const list=evs.map(e=>({e:e.e,rows:mode=='cougars'?e.rows.filter(isUs):e.rows})).filter(e=>e.rows.length);
    if(!ui.rke||!list.find(e=>e.e==ui.rke))ui.rke=(list[0]||{}).e;
    const one=mode=='cougars'?list:list.filter(e=>e.e==ui.rke);
    body=(mode=='events'?`<div class="form" style="max-width:420px;margin-bottom:12px"><div><label for="rkEv">Event</label><select id="rkEv">${list.map(e=>`<option ${e.e==ui.rke?'selected':''}>${esc(e.e)}</option>`).join('')}</select></div></div>`:'')+
    (one.map(e=>`<h3 style="margin:14px 0 8px;font-size:22px">${esc(e.e)}</h3><div class="scroll"><table class="lb"><thead><tr><th>#</th><th>Mark</th><th>Athlete</th><th>Gr</th><th>Team</th><th>Meet</th></tr></thead><tbody>
      ${e.rows.map(r=>`<tr class="${isUs(r)?'pod p1':''}"><td>${r[0]}</td><td><b>${esc(r[5])}</b></td><td>${esc(r[1])}</td><td>${r[2]&&r[2]<20?r[2]:''}</td><td>${esc(r[3])}</td><td class="meta">${esc(r[7]||'')}${r[6]?' · '+fmt(r[6]):''}</td></tr>`).join('')}</tbody></table></div>`).join('')||'<p class="meta">No Cougars in this top 25 yet.</p>');}
  return `<section class="band"><div class="wrap">${head('Rankings',`<span class="meta">${all} Cougar marks in this list</span>`)}
    ${chips}${sumCards}${body}
    <p class="note">Top 25 per event from <a href="https://www.athletic.net/team/2079/track-and-field-outdoor" target="_blank" rel="noopener">athletic.net</a>${pulledTxt()}, ${esc(a.season||'')} outdoor season. Cougars rows are highlighted. Mountain River and District VI are the same list on athletic.net, so they show once.</p>
    ${coachBox}</div></section>`;
};

/* ---------- roll + paperwork ---------- */
const RC={P:['Here','#e6e8ec'],L:['Late','#8b9098'],E:['Excused','#4b4f57'],A:['Absent','#d4142f']};
function missing(){
  const dates=Object.keys(S.roll).filter(d=>d<=ui.rd).sort().reverse();
  return S.athletes.map(a=>{let streak=0,brk=false,last='';
    dates.forEach(d=>{const v=(S.roll[d]||{})[a.id];if(!v)return;if(!brk){if(v=='A')streak++;else brk=true}if(!last&&(v=='P'||v=='L'))last=d});
    const recent=dates.slice(0,10).filter(d=>(S.roll[d]||{})[a.id]=='A').length;return {a,streak,recent,last}}).filter(x=>x.streak>=2||x.recent>=3).sort((p,q)=>q.streak-p.streak||q.recent-p.recent);
}
V.roll=()=>{
  const day=S.roll[ui.rd]||{},f=ui.rf;
  const ath=S.athletes.filter(a=>f=='All'||(f=='M'||f=='F'?a.g==f:a.group==f)).sort((p,q)=>p.last.localeCompare(q.last));
  const cnt=k=>ath.filter(a=>day[a.id]==k).length,un=ath.filter(a=>!day[a.id]).length;
  const abs=S.athletes.filter(a=>day[a.id]=='A'),miss=missing();
  const P=S.papers;const pk=[['fee','Pay to play'],['quest','Questionnaire'],['waiver','Waivers'],['physical','Physical']];
  const done=a=>pk.every(([k])=>(P[a.id]||{})[k]);
  const pf=ui.pf;const plist=S.athletes.filter(a=>pf=='all'||!done(a)).sort((p,q)=>p.last.localeCompare(q.last));
  return `<section class="band"><div class="wrap">
    ${head('Daily roll',`<div class="form" style="grid-template-columns:auto auto;gap:8px"><input type="date" id="rollDate" value="${ui.rd}" aria-label="Practice date"><select id="rollF" aria-label="Who to show"><option value="All">Everyone</option><option value="M" ${f=='M'?'selected':''}>Boys</option><option value="F" ${f=='F'?'selected':''}>Girls</option>${Object.keys(GROUPS).map(x=>`<option ${f==x?'selected':''}>${x}</option>`).join('')}</select></div>`)}
    <div class="rsum">${Object.entries(RC).map(([k,v])=>`<span style="--c:${v[1]}"><b>${cnt(k)}</b>${v[0]}</span>`).join('')}<span style="--c:var(--mute)"><b>${un}</b>Not marked</span>
      ${un?`<button class="btn" data-allhere>Mark the rest here</button>`:'<span class="ok-msg">✓ Roll complete</span>'}</div>
    <div class="grid2 rollwrap">
      <div class="rl">${ath.map(a=>`<div class="rrow"><div><b>${esc(a.first)} ${esc(a.last)}</b><small>${a.g=='M'?'Boys':'Girls'} · ${esc(a.group)} · ${a.grade}</small></div>
        <div class="seg">${Object.entries(RC).map(([k,v])=>`<button data-roll="${esc(a.id)}|${k}" aria-pressed="${day[a.id]==k}" style="--c:${v[1]}" aria-label="${esc(a.first)} ${v[0]}">${k}</button>`).join('')}</div></div>`).join('')}</div>
      <div>
        <div class="card"><h3>Absent ${fmt(ui.rd,{weekday:'short',month:'short',day:'numeric'})}</h3>
          ${abs.length?`<ul class="plain">${abs.map(a=>`<li>${esc(a.first)} ${esc(a.last)} <small class="meta">${esc(a.group)}</small></li>`).join('')}</ul>`:'<p class="meta">Nobody absent.</p>'}</div>
        <div class="card" style="margin-top:14px"><h3>Missing practice lately</h3>
          ${miss.length?`<ul class="plain">${miss.map(x=>`<li><b>${esc(x.a.first)} ${esc(x.a.last)}</b> <span class="pill">${x.streak>=2?x.streak+' in a row':x.recent+' of last 10'}</span><br><small class="meta">${x.last?'Last here '+fmt(x.last):'No practice marked present'}</small></li>`).join('')}</ul>`:'<p class="meta">Nobody flagged.</p>'}
          <p class="meta" style="margin:8px 0 0">Flags 2+ unexcused absences in a row, or 3+ in the last 10 practices.</p></div>
      </div>
    </div>
    <div style="height:30px"></div>
    ${head('Paperwork',`<div class="chips"><button class="chip" data-pf="missing" aria-pressed="${pf!='all'}">Still missing (${S.athletes.filter(a=>!done(a)).length})</button><button class="chip" data-pf="all" aria-pressed="${pf=='all'}">Everyone</button></div>`)}
    <div class="scroll"><table class="pp"><thead><tr><th>Athlete</th>${pk.map(([,n])=>`<th>${n}</th>`).join('')}</tr></thead><tbody>
      ${plist.map(a=>`<tr><td>${esc(a.first)} ${esc(a.last)} <small class="meta">${a.grade}</small></td>${pk.map(([k,n])=>{const on=(P[a.id]||{})[k];return `<td><button class="ck" data-paper="${esc(a.id)}|${k}" aria-pressed="${!!on}" aria-label="${esc(a.first)} ${n}">${on?'✓':''}</button></td>`}).join('')}</tr>`).join('')||`<tr><td colspan="5" class="ok-msg">Everyone is turned in. 🎉</td></tr>`}</tbody></table></div>
    <p class="note">Roll, absences and paperwork are coach-only once logins are in. Athletes and parents will never see this page.</p>
  </div></section>`;
};

/* ---------- photos ---------- */
V.games=()=>`<section class="band"><div class="wrap">${head('Games')}
  <a class="gamecard" href="field_day.html"><svg viewBox="0 0 120 80" aria-hidden="true" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 70h104" stroke-width="3"/><path d="M64 46h22M66 46v24M84 46v24" stroke-width="3"/><circle cx="50" cy="18" r="6" fill="#fff" stroke="none"/><path d="M48 25l-4 18M46 33l16-2M46 33l-14 6M44 43l30-2M44 43l-12 14 -8 2"/></svg>
    <div><b>Field Day</b><span>A five-event meet: your cartoon Cougar against three rival Cougars: 100 m dash, hurdles, long jump, javelin and high jump. Score 3,000+ all-around to be champion.</span><em>Play now →</em></div></a>
  <p class="note">From Dopp's Arcade on doppsclass.com. Best scores save on your device. Mash ◀ ▶ to run, tap to jump and throw.</p>
</div></section>`;

V.photos=()=>{
  const ok=S.photos.filter(p=>p.st=='ok'),pend=S.photos.filter(p=>p.st=='pending');
  return `<section class="band"><div class="wrap">
    ${head('Team photos')}
    <div class="grid2">
      <div class="card"><h3>📸 Send in a photo</h3><p class="meta" style="margin:4px 0 10px">Took a great shot at a meet? Upload it. A coach checks every photo before it shows up here.</p>
        ${VIEW?'<p>Photo uploads open when the coaches turn them on.</p>':`<form id="phForm" class="form"><div class="full"><label for="phFile">Photo</label><input type="file" id="phFile" accept="image/*" required></div>
        <div><label for="phBy">Your name</label><input id="phBy" required></div><div><label for="phCap">Caption</label><input id="phCap" placeholder="Where and who"></div>
        <div><button class="btn">Send to coach</button></div></form>`}<p id="phMsg" class="ok-msg"></p></div>
      <div class="card co"><h3>Coach review ${pend.length?`<span class="pill">${pend.length} waiting</span>`:''}</h3>
        ${pend.length?pend.map(p=>`<div class="pend"><img src="${esc(p.src)}" alt="${esc(p.cap||'Submitted photo')}"><div><b>${esc(p.cap||'No caption')}</b><small class="meta">From ${esc(p.by)} · ${fmt(p.date)}</small>
          <div style="display:flex;gap:6px;margin-top:6px"><button class="mini" data-phok="${esc(p.id)}">Approve</button><button class="mini" data-phno="${esc(p.id)}" style="color:var(--bad)">Reject</button></div></div></div>`).join(''):'<p class="meta">Nothing waiting for review.</p>'}</div>
    </div>
    <div style="height:24px"></div>
    <div class="gallery">${ok.map(p=>`<figure><img src="${esc(p.src)}" alt="${esc(p.cap||'Team photo')}"><figcaption>${esc(p.cap)}<small>📷 ${esc(p.by)}</small></figcaption></figure>`).join('')||`<div class="empty">${ico('run','var(--redk)',40)}<p>No approved photos yet. Be the first to send one in.</p></div>`}</div>
  </div></section>`;
};

function readDraft(){const f=$('#woForm');if(!f||!ui.draft)return;const d=ui.draft,q=s=>f.querySelector(s).value;
  d.day=q('#wDay');d.type=q('#wType');d.g=q('#wG');d.title=q('#wTitle');d.note=q('#wNote');
  d.drills=[...f.querySelectorAll('.drow')].map(r=>{const v=k=>r.querySelector(`[data-f=${k}]`).value;return {name:v('name'),sets:+v('sets')||1,reps:+v('reps')||1,dist:v('dist')===''?'':+v('dist'),unit:v('unit'),note:v('note')}})}

function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const c=document.createElement('div');c.className='confetti';
  for(let i=0;i<60;i++){const s=document.createElement('i');s.style.left=Math.random()*100+'vw';s.style.background=["#d4142f","#111","#fff","#c9ced6"][i%4];s.style.animationDelay=Math.random()*.4+'s';s.style.transform=`rotate(${Math.random()*360}deg)`;c.appendChild(s)}
  document.body.appendChild(c);setTimeout(()=>c.remove(),2600)}

const csvq=v=>/[",\n]/.test(v)?'"'+String(v).replace(/"/g,'""')+'"':String(v);
function rosterCSV(){return ['First Name,Last Name,Gender,Grade,Division,Event Group',...S.athletes.map(a=>[a.first,a.last,a.g,a.grade,LEVELS[a.level],a.group].map(csvq).join(','))].join('\n')}
function entriesCSV(){const m=S.meets.find(x=>x.id==ui.meet)||S.meets[0];if(!m)return 'No meets yet';const E=S.entries[m.id]||{};const rows=['First Name,Last Name,Gender,Grade,Event'];
  S.athletes.forEach(a=>(E[a.id]||[]).forEach(k=>{const e=EVENTS[a.g].find(x=>x[0]==k);rows.push([a.first,a.last,a.g,a.grade,e?e[1]:k].map(csvq).join(','))}));return rows.join('\n')}
V.data=()=>`<section class="band"><div class="wrap">${head('Import and export')}
  <div class="grid2">
    <div class="card"><h3>Send the roster to athletic.net</h3>
      <ol class="steps"><li>Copy the roster below.</li><li>On athletic.net, open your team, then Roster, then Upload Roster.</li><li>Paste it in or save it as a spreadsheet, click Process, and check the preview.</li></ol>
      <textarea id="outR" readonly style="min-height:170px;font-size:14px">${esc(rosterCSV())}</textarea>
      <button class="btn" data-copy="outR" style="margin-top:8px">Copy roster</button> <span class="meta" id="cpR"></span>
      <h3 style="margin-top:22px">Meet entry list</h3>
      <p class="meta" style="margin:4px 0 8px">For the meet picked on the Entries page. Use it to double-check athletic.net registration.</p>
      <textarea id="outE" readonly style="min-height:120px;font-size:14px">${esc(entriesCSV())}</textarea>
      <button class="btn" data-copy="outE" style="margin-top:8px">Copy entries</button> <span class="meta" id="cpE"></span>
    </div>
    <div class="card"><h3>Bring a roster in</h3>
      <p class="meta" style="margin:4px 0 8px">Paste rows copied from athletic.net or a spreadsheet, or open a .csv file. Needs first name, last name, gender and grade columns. Athletes already listed are skipped.</p>
      <label for="inFile">CSV file</label><input type="file" id="inFile" accept=".csv,.txt">
      <label for="inText" style="margin-top:10px">Or paste here</label><textarea id="inText" style="min-height:150px;font-size:14px" placeholder="First Name,Last Name,Gender,Grade"></textarea>
      <button class="btn" id="doImport" style="margin-top:8px">Import athletes</button>
      <p id="impMsg" class="meta"></p>
    </div>
  </div>
  <p class="note">Athletic.net has no public connection for other sites, so live syncing isn't possible. Rosters move by copy-and-paste or spreadsheet, and results stay on athletic.net.</p>
</div></section>`;

function parse(txt){
  const lines=txt.trim().split(/\r?\n/).filter(Boolean);if(lines.length<2)return[];
  const sep=lines[0].includes('\t')?'\t':',';
  const split=l=>{const out=[];let cur='',q=false;for(const ch of l){if(ch=='"')q=!q;else if(ch==sep&&!q){out.push(cur);cur=''}else cur+=ch}out.push(cur);return out.map(s=>s.trim())};
  const h=split(lines[0]).map(s=>s.toLowerCase());
  const ix=re=>h.findIndex(s=>re.test(s));
  const fi=ix(/first/),li=ix(/last/),gi=ix(/gender|sex/),gr=ix(/grade|yr|year/);
  if(fi<0||li<0||gi<0)return null;
  const GR={f:9,so:10,j:11,s:12},Y=+SEASON.start.slice(0,4),toGrade=t=>{t=String(t||'').trim().toLowerCase();let n=parseInt(t);if(n>2000)n=12-(n-Y);return n>=9&&n<=12?n:GR[t.slice(0,2)=='so'?'so':t[0]]||9},seen=new Set();
  return lines.slice(1).map(split).map(r=>{const g=/^[fgw]/i.test(r[gi]||'')?'F':'M',grade=toGrade(r[gr]);
    return {id:uid(),first:r[fi],last:r[li],g,grade,level:grade>=11?'V':grade==10?'JV':'FS',group:'Sprints'}}).filter(a=>{const k=(a.first+'|'+a.last).toLowerCase();return a.first&&a.last&&!seen.has(k)&&seen.add(k)});
}

/* ---------- router & events ---------- */
const view=$('#view');
let lastPage=null;
const COACH_VIEWS=new Set(['roll','entries','data']),NEEDS_ANET=new Set(['rankings','records']),AFTER=[],BOOT=[];
function render(){
  const [r,...rest]=(location.hash||'#news').slice(1).split('/'),k0=V[r]?r:'news',k=(!COACH&&COACH_VIEWS.has(k0))?'news':k0;
  const same0=lastPage==location.hash;lastPage=location.hash;view.classList.toggle('still',same0);TT.route=k;TT.param=rest.map(x=>{try{return decodeURIComponent(x)}catch(e){return x}}).join('/');document.body.dataset.view=k;
  document.querySelectorAll('#tabs a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')=='#'+k));
  view.innerHTML=V[k]();drawNext();if(NEEDS_ANET.has(k))loadAthnet();
  const hero=$('.hero'),was=hero.hidden;hero.hidden=k!='news';if(was&&!hero.hidden)requestAnimationFrame(drawTrack);
  AFTER.forEach(f=>{try{f(k,TT.param)}catch(e){console.error(e)}});
}
window.addEventListener('hashchange',()=>{render();scrollTo(0,0)});
const redraw=()=>{save();render();drawTrack()};

view.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;
  const d=t.dataset;
  if(d.ent){const[a,k]=d.ent.split('|'),E=S.entries[ui.meet]||(S.entries[ui.meet]={}),l=E[a]||(E[a]=[]);const i=l.indexOf(k);i<0?l.push(k):l.splice(i,1);redraw()}
  else if(d.eg){ui.g=d.eg;render()}
  else if(d.ce!==undefined){ui.ce=d.ce;render();const f=$('#cN');if(f)f.focus()}
  else if(d.cdel){S.coaches=S.coaches.filter(c=>c.id!=d.cdel);ui.ce='';redraw()}
  else if(d.rg){ui.rg=d.rg;render()}
  else if(d.pg){ui.pg=d.pg;render()}
  else if(d.rmode){ui.rmode=d.rmode;render()}
  else if(d.rgr){ui.rgr=+d.rgr;render()}
  else if(d.roll){const[a,k]=d.roll.split('|'),day=S.roll[ui.rd]||(S.roll[ui.rd]={});day[a]=day[a]==k?undefined:k;if(!day[a])delete day[a];redraw()}
  else if(d.allhere!==undefined){const day=S.roll[ui.rd]||(S.roll[ui.rd]={});S.athletes.filter(a=>ui.rf=='All'||(ui.rf=='M'||ui.rf=='F'?a.g==ui.rf:a.group==ui.rf)).forEach(a=>{if(!day[a.id])day[a.id]='P'});redraw()}
  else if(d.paper){const[a,k]=d.paper.split('|'),p=S.papers[a]||(S.papers[a]={});p[k]=!p[k];redraw()}
  else if(d.pf){ui.pf=d.pf;render()}
  else if(d.phok||d.phno){const id=d.phok||d.phno;if(API){setSync('Saving…');post({action:'photoStatus',pin:PIN,id,status:d.phok?'ok':'no'}).then(r=>{if(!r.ok)throw Error();return pull()}).catch(()=>setSync('That did not go through. Check your connection and try again.'));return}
    if(d.phok){const p=S.photos.find(x=>x.id==id);if(p)p.st='ok'}else S.photos=S.photos.filter(x=>x.id!=id);redraw()}
  else if(d.wk){ui.wk=+d.wk;ui.edit=null;ui.undo=null;render()}
  else if(d.tg){ui.tg=d.tg;ui.edit=null;render()}
  else if(d.rec){ui.rec=d.rec;render()}
  else if(d.sug){ui.su={...(ui.su||{}),g:d.sug,ath:'',ev:[]};render()}
  else if(d.suok){approveSignup(ui.meet,d.suok);redraw()}
  else if(d.suno){const x=((S.signups||{})[ui.meet]||{})[d.suno];if(x){x.st='no';redraw()}}
  else if(d.suall){const L=(S.signups||{})[ui.meet]||{};Object.entries(L).forEach(([aid,x])=>{const a=S.athletes.find(a=>a.id==aid);if(x.st=='new'&&a&&a.g==ui.g)approveSignup(ui.meet,aid)});redraw()}
  else if(d.rk){ui.rk=d.rk;render()}
  else if(d.rkg){ui.rkg=d.rkg;render()}
  else if(d.rkv){ui.rkv=d.rkv;render()}
  else if(d.edit!==undefined&&d.edit){const o=S.training.find(x=>x.id==d.edit);ui.edit=o.id;ui.draft=JSON.parse(JSON.stringify(o));render()}
  else if(d.addrow!==undefined){readDraft();ui.draft.drills.push({name:'',sets:1,reps:1,dist:'',unit:'m'});render()}
  else if(d.rmrow!==undefined){readDraft();ui.draft.drills.splice(+d.rmrow,1);render()}
  else if(d.cancel!==undefined){const o=S.training.find(x=>x.id==ui.edit);if(o&&o.isNew)S.training=S.training.filter(x=>x!==o);ui.edit=null;ui.draft=null;redraw()}
  else if(d.delwo){S.training=S.training.filter(x=>x.id!=d.delwo);ui.edit=null;redraw()}
  else if(d.newwo!==undefined){const o={id:uid(),wk:ui.wk,g:ui.tg=='All'?'Sprints':ui.tg,day:'Mon',title:'New workout',note:'',isNew:true,drills:[{name:'',sets:1,reps:1,dist:'',unit:'m'}]};S.training.push(o);ui.edit=o.id;ui.draft=JSON.parse(JSON.stringify(o));render()}
  else if(d.copywk!==undefined){const gs=ui.tg=='All'?Object.keys(GROUPS):[ui.tg],nx=ui.wk+1;ui.undo=JSON.stringify(S.training);
    S.training=S.training.filter(o=>!(o.wk==nx&&gs.includes(o.g))).concat(S.training.filter(o=>o.wk==ui.wk&&gs.includes(o.g)).map(o=>({...JSON.parse(JSON.stringify(o)),id:uid(),wk:nx})));ui.wk=nx;redraw()}
  else if(d.undo!==undefined){S.training=JSON.parse(ui.undo);ui.undo=null;redraw()}
  else if(d.delpost){S.posts=S.posts.filter(p=>p.id!=d.delpost);redraw()}
  else if(d.delath){S.athletes=S.athletes.filter(a=>a.id!=d.delath);Object.values(S.entries).forEach(E=>delete E[d.delath]);redraw()}
  else if(d.copy){const ta=$('#'+d.copy),msg=$(d.copy=='outR'?'#cpR':'#cpE');ta.select();
    (navigator.clipboard?navigator.clipboard.writeText(ta.value):Promise.reject()).then(()=>msg.textContent='Copied',()=>msg.textContent='Selected. Press Ctrl+C or Cmd+C to copy.')}
  else if(t.id=='doImport'){const r=parse($('#inText').value),m=$('#impMsg');
    if(r===null){m.textContent='Could not find the first name, last name and gender columns. Check the header row.';return}
    const have=new Set(S.athletes.map(a=>(a.first+'|'+a.last).toLowerCase())),n=r.filter(a=>!have.has((a.first+'|'+a.last).toLowerCase()));
    S.athletes.push(...n);save();m.className='ok-msg';m.textContent=`Added ${n.length} athlete${n.length==1?'':'s'}${r.length-n.length?`, skipped ${r.length-n.length} already listed`:''}. Divisions were set from grade; change them on the Roster page.`}
});
view.addEventListener('change',e=>{
  if(e.target.id=='meetSel'){ui.meet=e.target.value;render()}
  if(e.target.id=='revSel'){ui.rev=e.target.value;render()}
  if(e.target.id=='rkEv'){ui.rke=e.target.value;render()}
  if(e.target.id=='suMeet'||e.target.id=='suAth'||e.target.name=='suEv'||e.target.id=='suRelay'){const su=ui.su=ui.su||{};su.meet=$('#suMeet').value;su.ath=$('#suAth').value;su.ev=[...document.querySelectorAll('[name=suEv]:checked')].map(x=>x.value);su.relay=$('#suRelay').checked;su.note=$('#suNote').value;su.code=$('#suCode').value;render()}
  if(e.target.id=='suOpen'){const m=S.meets.find(x=>x.id==ui.meet);if(m){m.signupOpen=e.target.checked;redraw()}}
  if(e.target.id=='rollDate'&&e.target.value){ui.rd=e.target.value;render()}
  if(e.target.id=='rollF'){ui.rf=e.target.value;render()}
  if(e.target.id=='inFile'){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$('#inText').value=r.result};r.readAsText(f)}
});
view.addEventListener('submit',e=>{
  const id=e.target.id,v=s=>$(s).value.trim();
  if(!['phForm','recForm','postForm','athForm','prForm','meetForm','coForm','spForm','woForm'].includes(id))return; /* other forms have their own handlers below */
  e.preventDefault();
  if(id=='phForm'){const say=t=>{const m=$('#phMsg');if(m)m.textContent=t},f=$('#phFile').files[0];if(!f)return;const by=v('#phBy'),cap=v('#phCap'),img=new Image(),url=URL.createObjectURL(f);
    img.onload=()=>{const k=Math.min(1,900/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
      const src=c.toDataURL('image/jpeg',.8);
      if(API){$('#phMsg').textContent='Sending…';post({action:'photo',data:src,by,cap,date:TODAY}).then(r=>{const here=TT.route=='photos';if(r.ok&&here)render();say(r.ok?'Sent! A coach will review it.':'Not sent: '+(r.error||'try again'));if(r.ok&&COACH)pull()}).catch(()=>say('Not sent. Check your connection.'));return}
      S.photos.push({id:uid(),src,by,cap,date:TODAY,st:'pending'});save();render();$('#phMsg').textContent='Sent! A coach will review it.'};
    img.onerror=()=>{$('#phMsg').textContent='That file could not be read as a photo.'};img.src=url;return}
  if(id=='recForm')setTimeout(confetti,50);
  if(id=='postForm')S.posts.push({id:uid(),tag:v('#pTag'),date:v('#pDate')||TODAY,title:v('#pTitle'),body:v('#pBody')});
  if(id=='athForm')S.athletes.push({id:uid(),first:v('#aF'),last:v('#aL'),g:v('#aG'),grade:+v('#aGr'),level:v('#aLv'),group:v('#aGp')});
  if(id=='prForm'){const b={};e.target.querySelectorAll('[data-g]').forEach(i=>{if(i.value.trim())b[i.dataset.g]=i.value.trim()});S.practices.push({id:uid(),date:v('#rD'),time:v('#rT'),place:v('#rP'),team:v('#rTeam'),b})}
  if(id=='meetForm'){const m={id:uid(),name:v('#mN'),date:v('#mD'),loc:v('#mL')};S.meets.push(m);ui.meet=m.id}
  if(id=='coForm'){const c={name:v('#cN'),role:v('#cR'),groups:v('#cG'),bio:v('#cB')},x=S.coaches.find(x=>x.id==ui.ce);x?Object.assign(x,c):S.coaches.push({id:uid(),...c});ui.ce=''}
  if(id=='spForm')S.spotlight={quote:v('#sQ'),by:v('#sB'),week:v('#sW')};
  if(id=='woForm'){readDraft();const i=S.training.findIndex(x=>x.id==ui.edit),o={...ui.draft,drills:ui.draft.drills.filter(r=>r.name.trim())};delete o.isNew;i>=0?S.training[i]=o:S.training.push(o);ui.edit=null;ui.draft=null}
  if(id=='recForm'){const k=v('#nrE'),G=S.records[ui.rec]||(S.records[ui.rec]={}),l=G[k]||(G[k]=[]);l.unshift({mark:v('#nrM'),name:v('#nrN'),year:v('#nrY'),meet:v('#nrMt'),manual:true})}
  redraw();
});
{const claw='<svg width="26" height="26" viewBox="0 0 24 24" fill="#c9ced6"><path d="M68 42C62 59 52 75 36 90C59 79 69 61 68 42z" transform="translate(-9 -9) scale(.28)"/><path d="M90 48C84 65 74 81 58 96C81 85 91 67 90 48z" transform="translate(-9 -9) scale(.28)"/><path d="M112 54C106 71 96 87 80 102C103 91 113 73 112 54z" transform="translate(-9 -9) scale(.28)"/></svg>';$('.paws').innerHTML=claw.repeat(4)+'<b style="align-self:center;font:800 20px Bricolage Grotesque,sans-serif;color:#ff7585">Go Cougars!</b>'}
$('#reset').addEventListener('click',()=>{if(!confirm('Erase the changes on this device and load the team list again?'))return;try{localStorage.removeItem(KEY)}catch(e){}location.reload()});
document.addEventListener('submit',async e=>{if(e.target.id!='suForm')return;e.preventDefault();const m=$('#suMsg');
  const su={meet:$('#suMeet').value,ath:$('#suAth').value,ev:[...document.querySelectorAll('[name=suEv]:checked')].map(x=>x.value),relay:$('#suRelay').checked,note:$('#suNote').value.trim(),code:$('#suCode').value.trim()};
  if(!su.ath){m.textContent='Choose your name first.';return}if(!su.ev.length&&!su.relay){m.textContent='Pick at least one event, or check the relay box.';return}
  try{localStorage.setItem('sfTeamCode',su.code)}catch(err){}
  if(!API){const L=S.signups[su.meet]||(S.signups[su.meet]={});L[su.ath]={ev:su.ev,relay:su.relay,note:su.note,at:new Date().toISOString(),st:'new'};save();ui.su={g:ui.su&&ui.su.g,code:su.code};render();$('#suMsg').textContent='Signed up ✓ Your coaches will see it.';return}
  m.textContent='Sending…';try{const r=await post({action:'signup',...su});if(!r.ok)throw Error(r.error||'failed');ui.su={g:ui.su&&ui.su.g,code:su.code};render();$('#suMsg').textContent='Signed up ✓ Your coaches will see it. Sending again replaces it.'}catch(err){m.textContent='Not sent: '+err.message}});
document.addEventListener('submit',async e=>{if(e.target.id!='pushForm')return;e.preventDefault();const m=S.meets.find(x=>x.id==ui.meet),msg=$('#pushMsg'),by=$('#pushBy').value.trim();if(!m)return;
  const p={status:'queued',by,at:new Date().toISOString()};
  if(!API){m.push=p;redraw();return}
  if(!COACH){msg.textContent='Log in as a coach first.';return}
  msg.textContent='Sending…';try{await flush();if(changed().length)throw Error('the latest lineup is not saved yet. Check your connection and try again.');
    const r=await post({action:'pushEntries',pin:PIN,meet:m.id,by});if(!r.ok)throw Error(r.error||'failed');const now=S.meets.find(x=>x.id==m.id);if(now)now.push=r.push||p;if(!$('#pushMsg'))return;render();$('#pushMsg').textContent='Queued ✓ Entries get filled in on athletic.net, then a coach gives the OK before they are saved.'}catch(err){const x=$('#pushMsg');if(x)x.textContent='Not sent: '+err.message}});
document.addEventListener('submit',async e=>{if(e.target.id!='rkReq')return;e.preventDefault();const m=$('#rkMsg'),by=$('#rkBy').value.trim();
  if(!API||!COACH){m.textContent='Log in as a coach first.';return}
  m.textContent='Sending…';try{const r=await post({action:'requestRefresh',pin:PIN,by});if(!r.ok)throw Error(r.error||'failed');S.athnet=r.athnet||S.athnet;if(!$('#rkMsg'))return;render();$('#rkMsg').textContent='Requested ✓ It runs in the next Chrome that is open and signed in to athletic.net.'}catch(err){m.textContent='Not sent: '+err.message}});
document.addEventListener('submit',async e=>{if(e.target.id!='coachForm')return;e.preventDefault();const p=$('#coachPin').value.trim(),m=$('#coachMsg');if(!p)return;m.textContent='Checking…';
  try{const r=await post({action:'check',pin:p});if(!r.ok){m.textContent=r.error||'Wrong PIN';return}PIN=p;try{localStorage.setItem('sfCoachPin',p)}catch(e){}pull()}catch(err){m.textContent='Could not reach the server'}});
document.addEventListener('click',e=>{if(e.target.id=='coachOut'){if(API&&changed().length&&!confirm('Some changes have not been sent yet. Log out anyway?'))return;try{localStorage.removeItem(PEND)}catch(e){}PIN='';COACH=false;clearTimeout(pushT);try{localStorage.removeItem('sfCoachPin')}catch(e){}ui.edit=ui.draft=ui.undo=null;ui.ce='';hideCoachData();roleUI();render();pull()}});
/* ---------- themes: config only; the look lives in the CSS blocks keyed by data-skin ---------- */
const THEMES=[
  {id:'classic',name:'Cougars Classic',blurb:'The original: black, Cougar red and silver, with a soft glow.',pv:{bg:'#0b0b0c',panel:'#17181c',ink:'#f3f4f6',a:'#d4142f',b:'#c9ced6',font:'"Bricolage Grotesque",sans-serif'}},
  {id:'legend',name:'Cougar Legend',blurb:'Fantasy and adventure: night sky, silver trim, a red glow and quest-style lettering.',pv:{bg:'#110305',panel:'#5a0b15',ink:'#f6eeef',a:'#d4142f',b:'#decfd1',font:'Cinzel,serif'}},
  {id:'modern',name:'Cougars Pro',blurb:'Modern and premium: clean white, quiet type, crisp cards.',pv:{bg:'#f7f7f5',panel:'#ffffff',ink:'#111318',a:'#111318',b:'#d4142f',font:'Manrope,sans-serif'}}
];
const SKIN_KEY='sfSkin',DEFAULT_SKIN='classic';
const curSkin=()=>document.documentElement.dataset.skin||DEFAULT_SKIN;
function applySkin(id){
  if(!THEMES.some(t=>t.id==id))id=DEFAULT_SKIN;
  const go=()=>{document.documentElement.dataset.skin=id;try{localStorage.setItem(SKIN_KEY,id)}catch(e){};requestAnimationFrame(()=>{drawTrack();paintSkins()})};
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(document.startViewTransition&&!calm)document.startViewTransition(go);else go();
}
function paintSkins(){const box=$('#skinList');if(!box)return;const c=curSkin(),hadFocus=box.contains(document.activeElement);
  box.innerHTML=THEMES.map(t=>{const p=t.pv;return `<button class="skin" role="radio" aria-checked="${t.id==c}" data-skin-id="${t.id}">
    <div class="pv" style="background:${p.bg};color:${p.ink}" aria-hidden="true"><b style="font-family:${p.font}">Cougars</b><span class="bar" style="background:linear-gradient(90deg,${p.a},${p.b})"></span>
    <div class="row"><span style="background:${p.panel};border:1px solid ${p.b}44"></span><span style="background:${p.panel};border:1px solid ${p.b}44"></span><span style="background:${p.panel};border:1px solid ${p.b}44"></span></div><span class="bt" style="background:${p.a};box-shadow:0 0 0 1px ${p.b}"></span></div>
    <div class="tx"><strong>${t.name}${t.id==c?' · in use':''}</strong><small>${t.blurb}</small></div></button>`}).join('');if(hadFocus){const f=box.querySelector('[aria-checked=true]');if(f)f.focus()}}
function openSkins(){if($('#skinPanel'))return;const d=document.createElement('div');d.id='skinPanel';
  d.innerHTML=`<div class="box" role="dialog" aria-modal="true" aria-labelledby="skinH"><div class="sec" style="margin:0"><h2 id="skinH">Choose a look</h2><button class="mini" id="skinClose">Done</button></div>
  <p class="meta" style="margin:0">Same site, same features. Only the look changes, and this device remembers your choice.</p><div class="skins" id="skinList" role="radiogroup" aria-label="Site theme"></div></div>`;
  document.body.appendChild(d);paintSkins();(d.querySelector('[aria-checked=true]')||d.querySelector('.skin')).focus();
  d.addEventListener('click',e=>{const b=e.target.closest('[data-skin-id]');if(b){applySkin(b.dataset.skinId);return}if(e.target.id=='skinClose'||e.target==d)closeSkins()});
  d.addEventListener('keydown',e=>{if(e.key=='Escape'){e.stopPropagation();closeSkins()}
    if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){const l=[...d.querySelectorAll('.skin')],i=l.indexOf(document.activeElement);if(i<0)return;e.preventDefault();const n=l[(i+(e.key=='ArrowRight'||e.key=='ArrowDown'?1:l.length-1))%l.length];n.focus();applySkin(n.dataset.skinId)}})}
function closeSkins(){const d=$('#skinPanel');if(d){d.remove();$('#skinBtn').focus()}}
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&$('#skinPanel'))closeSkins()});
$('#skinBtn').addEventListener('click',openSkins);
/* browsers leave dark backgrounds off paper, which would print pale text on white: print every page in the white look */
{let was=null;addEventListener('beforeprint',()=>{if(was===null){was=curSkin();document.documentElement.dataset.skin='modern'}});addEventListener('afterprint',()=>{if(was!==null){document.documentElement.dataset.skin=was;was=null}})}
{let tk=0;addEventListener('scroll',()=>{if(tk||curSkin()!='legend'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;tk=requestAnimationFrame(()=>{document.documentElement.style.setProperty('--sy',scrollY);tk=0})},{passive:true})}

/* ---------- athlete marks: best mark per grade year for the current roster, from athletic.net (data/marks.json) ---------- */
const FIELD=new Set(['SP','DT','JT','HJ','PV','LJ','TJ']);
let MARKS={},MARKS_INFO=null;
const marksOf=a=>MARKS[(a||{}).anetId]||{};
/* a = athlete, k = event key like '100' or 'SP'. Returns {mark,val,grade} (val: seconds, or inches for field) or null */
const pr=(a,k,grade)=>{const l=(marksOf(a)[k]||[]).filter(r=>!grade||r[0]==grade);if(!l.length)return null;const r=l.reduce((b,x)=>(FIELD.has(k)?x[2]>b[2]:x[2]<b[2])?x:b);return {mark:r[1],val:r[2],grade:r[0]}};
async function loadMarks(){try{const j=window.TT_MARKS||await fetch('data/marks.json').then(r=>r.json());MARKS=j.marks||{};MARKS_INFO={pulledAt:j.pulledAt,season:j.season};if(TT.route!='news')softRender()}catch(e){}}

/* ---------- module API: mod_*.js files add or replace pages through window.TT (see README.md) ---------- */
window.TT={
  get S(){return S},set S(v){S=v},get ui(){return ui},get COACH(){return COACH},get API(){return API},get PIN(){return PIN},
  V,$,esc,uid,fmt,pd,ds,add,TODAY,SEASON,EVENTS,GROUPS,LEVELS,LIMIT,TYPES,PHASES,DAYS,NWK,wkStart,dtxt,SLUG,GRN,TEAM_ID,PTS,LVL,ANET_EV,anetEv,THEMES,
  head,ico,ICON,GICON,EVICON,evName,isUs,teamTable,pulledTxt,missing,openMeets,approveSignup,signupPanel,genTraining,rosterCSV,entriesCSV,parse,confetti,
  save,flush,redraw,render,pull,post,setSync,loadAthnet,merge3,changed,drawTrack,drawNext,openSkins,SCN,SKEY,FUNT,
  FIELD,marksOf,pr,get MARKS(){return MARKS},get marksInfo(){return MARKS_INFO},typing,
  route:'news',param:'',
  addView(name,fn,o={}){V[name]=fn;if(o.coach)COACH_VIEWS.add(name);if(o.anet)NEEDS_ANET.add(name)},
  needsAnet(n){NEEDS_ANET.add(n)},after(f){AFTER.push(f)},onBoot(f){BOOT.push(f)},go(h){location.hash=h},
  async seed(){const u=(window.SF_CONFIG||{}).DEMO_DATA;if(API||!u||(!VIEW&&localStorage.getItem(KEY)))return;try{const j=window.TT_DATA||await fetch(u).then(r=>r.json()),b=blank();S={...b,...clean(j)};S.training=genTraining(S.meets);S.anetAt=(S.athnet||{}).pulledAt}catch(e){console.error(e)}},
  async boot(){await TT.seed();BOOT.forEach(f=>{try{f()}catch(e){console.error(e)}});roleUI();render();drawTrack();pull();loadMarks()}
};
}
