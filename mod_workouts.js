/* mod_workouts: saved workouts coaches can put into any week of the training plan (#training).
   Coach-only: TT.S.papers._workouts = [{id,title,type,g,drills,note}] (a list of ids merges safely when two coaches save).
   A saved workout is a copy: changing the plan never changes it, and using it never changes weeks it is already in. */
(()=>{
const T=window.TT,{esc,uid,fmt,GROUPS,DAYS,TYPES,NWK,wkStart,dtxt}=T,S=()=>T.S,copy=o=>JSON.parse(JSON.stringify(o));
const list=()=>S().papers._workouts||[],set=l=>{S().papers._workouts=l;T.save()};
const body=o=>JSON.stringify([o.title.trim(),o.type||'X',o.note||'',o.drills.map(d=>[d.name,+d.sets||1,+d.reps||1,+d.dist||0,d.unit,d.note||''])]);
const same=o=>list().find(x=>body(x)==body(o)),pl=(n,w)=>`${n} ${w}${n==1?'':'s'}`;
const type=k=>TYPES[k]||TYPES.X,sum=o=>o.drills.map(d=>`${d.name} ${dtxt(d)}`).join(', ')||'No drills';
let q='',f='All',use=null;

/* ---------- save one from the plan ---------- */
function keep(id){const o=S().training.find(x=>x.id==id);if(!o)return;if(same(o))return T.hq.toast('Already in Saved workouts');
  const n={id:uid(),title:o.title,type:o.type||'X',g:o.g,drills:copy(o.drills),note:o.note||''};set([...list(),n]);T.render();
  T.hq.toast(`Saved "${o.title}"`,()=>{set(list().filter(x=>x.id!=n.id));T.render()})}

/* ---------- the list ---------- */
const items=()=>{const w=q.toLowerCase().split(/\s+/).filter(Boolean),l=list().filter(o=>(f=='All'||o.g==f)&&w.every(x=>(o.title+' '+o.g+' '+type(o.type)[0]+' '+sum(o)+' '+(o.note||'')).toLowerCase().includes(x))).sort((a,b)=>a.title.localeCompare(b.title));
  if(!list().length)return `<div class="empty"><p><b>Nothing saved yet.</b><br>Close this, find a workout you like in the plan, and tap <b>Save for reuse</b>.</p></div>`;
  if(!l.length)return '<p class="meta">Nothing matches. Try another word or group.</p>';
  return l.map(o=>`<article class="wk-i"><div><b>${esc(o.title)}</b><small>${esc(o.g)}, ${type(o.type)[0]}</small><p>${esc(sum(o))}</p></div><div class="wk-a"><button type="button" class="btn" data-wk-use="${esc(o.id)}">Use</button><button type="button" class="mini" data-wk-del="${esc(o.id)}" aria-label="Delete ${esc(o.title)}">Delete</button></div></article>`).join('')};
const paint=()=>{const e=T.$('#wkList');if(e)e.innerHTML=items()};
function openList(){use=null;const gs=Object.keys(GROUPS);if(f!='All'&&!gs.includes(f))f='All';
  T.hq.dlg('Saved workouts',`<div class="wk-find"><input type="search" id="wkQ" aria-label="Find a saved workout" placeholder="Find a workout or drill" autocomplete="off" value="${esc(q)}"><select id="wkF" aria-label="Event group"><option value="All">All groups</option>${gs.map(g=>`<option ${g==f?'selected':''}>${g}</option>`).join('')}</select></div><div id="wkList">${items()}</div><p class="meta">All coaches share this list. Athletes cannot see it.</p>`)}

/* ---------- put one into the plan ---------- */
const clash=()=>[...use.wks].sort((a,b)=>a-b).filter(w=>S().training.some(o=>o.wk==w&&o.day==use.day&&o.g==use.g&&!o.isNew));
const foot=()=>{const n=use.wks.size,c=clash();return `${c.length?`<p class="wk-warn">${esc(use.g)} already has a workout on ${use.day} in week${c.length>1?'s':''} ${c.join(', ')}. This adds another and keeps the first.</p>`:''}<div class="wk-b"><button type="button" class="btn" data-wk-add ${n?'':'disabled'}>${n?`Add to ${pl(n,'week')}`:'Pick a week'}</button><button type="button" class="btn ghost" data-wk-open>Back</button></div>`};
const refoot=()=>{T.$('#wkFoot').innerHTML=foot()};
function openUse(id){const o=list().find(x=>x.id==id);if(!o)return;const cur=T.ui.tg;
  use={id,g:GROUPS[cur]?cur:GROUPS[o.g]?o.g:Object.keys(GROUPS)[0],day:'Mon',wks:new Set([T.ui.wk])};
  T.hq.dlg('Add to the plan',`<div class="wk-pick"><b>${esc(o.title)}</b><ul>${o.drills.map(d=>`<li>${esc(d.name)} <span class="meta">${esc(dtxt(d))}${d.note?', '+esc(d.note):''}</span></li>`).join('')}</ul></div>
    <div class="form"><div><label for="wkG">Event group</label><select id="wkG">${Object.keys(GROUPS).map(g=>`<option ${g==use.g?'selected':''}>${g}</option>`).join('')}</select></div><div><label for="wkD">Day</label><select id="wkD">${DAYS.map(d=>`<option>${d}</option>`).join('')}</select></div></div>
    <p class="wk-l" id="wkWl">Weeks (tap as many as you want)</p><div class="wk-w" role="group" aria-labelledby="wkWl">${Array.from({length:NWK},(_,i)=>i+1).map(w=>`<button type="button" class="chip" data-wk-w="${w}" aria-pressed="${use.wks.has(w)}"><b>Week ${w}</b><small>${fmt(wkStart(w))}</small></button>`).join('')}</div><div id="wkFoot">${foot()}</div>`)}
function add(){const o=use&&list().find(x=>x.id==use.id);if(!o||!use.wks.size)return;const wks=[...use.wks].sort((a,b)=>a-b),
  made=wks.map(wk=>({id:uid(),wk,g:use.g,day:use.day,type:o.type,title:o.title,note:o.note||'',drills:copy(o.drills)})),ids=new Set(made.map(x=>x.id));
  S().training=[...S().training,...made];T.ui.tg=use.g;if(!use.wks.has(T.ui.wk))T.ui.wk=wks[0];T.ui.undo=null;use=null;T.hq.close();T.redraw();
  T.hq.toast(`Added to ${pl(made.length,'week')}`,()=>{S().training=S().training.filter(x=>!ids.has(x.id));T.redraw()})}

/* ---------- events ---------- */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||!T.COACH)return;const d=b.dataset;
  if(d.wkSave)keep(d.wkSave);
  else if('wkOpen' in d){if(!use){q='';f=GROUPS[T.ui.tg]&&list().some(o=>o.g==T.ui.tg)?T.ui.tg:'All'}openList()}
  else if(d.wkUse)openUse(d.wkUse);
  else if(d.wkW&&use){const w=+d.wkW,on=use.wks.has(w);on?use.wks.delete(w):use.wks.add(w);b.setAttribute('aria-pressed',!on);refoot()}
  else if('wkAdd' in d)add();
  else if(d.wkDel){const o=list().find(x=>x.id==d.wkDel);if(!o)return;set(list().filter(x=>x.id!=o.id));paint();if(T.route=='training')T.render();T.hq.toast(`Deleted "${o.title}"`,()=>{set([...list(),o]);paint();if(T.route=='training')T.render()})}});
document.addEventListener('input',e=>{const t=e.target;if(t.id=='wkQ'){q=t.value;paint()}else if(t.id=='wkF'){f=t.value;paint()}else if(use&&t.id=='wkG'){use.g=t.value;refoot()}else if(use&&t.id=='wkD'){use.day=t.value;refoot()}});
T.after(r=>{if(r!='training'||!T.COACH)return;
  const nw=T.$('#view [data-newwo]');if(nw)nw.insertAdjacentHTML('beforebegin',`<button type="button" class="btn ghost" data-wk-open>Saved workouts${list().length?` (${list().length})`:''}</button>`);
  document.querySelectorAll('#view .wo [data-edit]').forEach(b=>{const o=S().training.find(x=>x.id==b.dataset.edit);if(!o)return;const on=!!same(o);
    b.closest('.wo').insertAdjacentHTML('beforeend',`<div class="wk-s"><button type="button" class="mini" data-wk-save="${esc(o.id)}" ${on?'disabled':''}>${on?'Saved ✓':'Save for reuse'}</button></div>`)})});
})();
