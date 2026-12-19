/* mod_games: the Games page. Field Day itself is a standalone page (field_day.html, code and art in games/). */
(()=>{
const KEY='sf_field_day_v2',EV=[['sprint','100 m dash','s',2],['hurdles','Hurdles','s',2],['long','Long jump','m',2],['shot','Shot put','m',2],['high','High jump','m',2],['jav','Javelin','m',1],['vault','Pole vault','m',2]];
const read=()=>{try{const s=JSON.parse(localStorage.getItem(KEY));return s&&typeof s=='object'?s:{}}catch(e){return {}}};
TT.addView('games',()=>{
  const s=read(),best=s.best||{},med=s.med||{},e=TT.esc,top=k=>Math.max(0,...Object.values(med).map(m=>+((m||{})[k])||0)),
    n=EV.filter(x=>best[x[0]]!=null).length,count=v=>Object.values(med).reduce((t,m)=>t+Object.values(m||{}).filter(x=>+x===v).length,0);
  return `<section class="band"><div class="wrap">${TT.head('Games')}
  <a class="gm-card" href="field_day.html"><img src="games/key.webp" width="1200" height="600" alt="Cartoon cougar athletes racing under stadium lights">
    <span class="gm-in"><b class="gm-t">Field Day</b><span class="gm-d">Seven events under the lights. Run, jump and throw past three rivals at five meets.</span>
    <span class="gm-n"><i>${n?'Next medal':'First goal'}</i><b>${e(n&&s.goal?s.goal:'Run the 100 m under 16.50 s for bronze')}</b></span>
    <em class="gm-go">${n?'Keep playing':'Play now'}</em></span></a>
  <div class="gm-row"><div class="gm-sum"><b>${(+s.all||0).toLocaleString()}</b><span>All-around score of 7,000</span></div>
    ${[[3,'Gold'],[2,'Silver'],[1,'Bronze']].map(([v,t])=>`<div class="gm-sum"><b><i class="gm-dot m${v}"></i>${count(v)}</b><span>${t} medal${count(v)==1?'':'s'}</span></div>`).join('')}</div>
  <h3 class="gm-h">Your best marks</h3>
  <ul class="gm-list">${EV.map(([k,t,u,d])=>{const b=+best[k],m=top(k);return `<li><i class="gm-dot m${m}" title="${['No medal yet','Bronze','Silver','Gold'][m]}"></i><span>${t}</span><b>${best[k]!=null&&isFinite(b)?b.toFixed(d)+' '+u:'No mark yet'}</b></li>`}).join('')}</ul>
  <p class="note">Works with a keyboard or by touch. Scores and medals save on this device only.</p>
  </div></section>`;
});
})();
