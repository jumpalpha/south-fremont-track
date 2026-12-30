/* mod_guide: how the site works, for coaches (#guide). No PINs or codes in here: anyone with the link can read it, so a new coach can open it before signing in.
   When a button is renamed, change its name here too. */
(()=>{
const T=window.TT,TEAM='Cougar',SITE='Cougar Track';
const b=s=>`<b>${s}</b>`,go=(h,t)=>`<a href="#${h}">${t}</a>`;
/* [title, when you need it, link, steps, good to know] */
const G=[
 ['Sign in','Once on each phone or computer','',[
   `Tap ${b('Coach sign in')} at the top and enter your own PIN. No PIN? Ask Coach Rupp.`,
   `You stay signed in until you choose ${b('Sign out')} in the Coach menu.`,
   `On a phone, open ${b('More')}, then ${b('Get the app')} to put ${SITE} on your home screen.`],
   'Do not share your PIN. It opens roll, paperwork and private notes. On a shared computer, sign out when you finish.'],
 ['Coach home','Start here each day','hq',[
   `Open ${b('Coach')}, then ${b('Coach home')}. It lists what needs you: roll, absence requests, sign-ups, entry deadlines, photos and paperwork.`,
   'Tap any item to go straight to it.']],
 ['Take roll with check-ins','Every practice','roll',[
   `Open ${b('Take roll')}. Show athletes ${b("today's code")}, the 4 big numbers. It changes every day.`,
   `Athletes open ${b('Training')}, then ${b('Check in or ask off')}, pick their name and type the code. They tap ${b('Check out')} when they leave.`,
   `Tap ${b('Mark from check-ins')} to mark everyone who checked in as here and every excused absence as excused.`,
   `Look around, then fix what is wrong. Tap a name for here, or ${b('Late')}, ${b('Exc')} or ${b('Abs')}. ${b('Undo')} takes back your last tap.`],
   'A friend can text the code to someone who is not there, so still look. A note shows when several athletes checked in on one phone. You can also take roll without check-ins.'],
 ['Answer absence requests','When an athlete asks','roll/requests',[
   `Open ${b('Take roll')}, then ${b('Requests')}. You see the days, the reason and any note.`,
   `Tap ${b('Excuse')} or ${b("Don't excuse")}. Tap ${b('Change')} if you change your mind.`,
   'The athlete sees your answer on the phone they asked from.'],
   'The site does not send texts or emails, so check here before practice. If the athlete was already marked absent on those days, Excuse changes it to excused.'],
 ['Post practice','Weekly','practice',[
   `Open ${b('Training')}, then ${b('Practice schedule')}, and tap ${b('Add practice')}.`,
   `Fill in the date, time, place and team plan. ${b('Fill in from the training plan')} adds each group's workout for that day.`,
   `Use ${b('Duplicate')} to reuse a day, then change it.`],
   'Everyone can read this page. Leave out names and private details.'],
 ['Change the workouts','Any time','training',[
   `Open ${b('Training plan')}. Pick your event group, then the week.`,
   `Tap ${b('Edit')} on a workout to change its day, name, drills, sets, reps, distance, effort or rest. Tap ${b('Save')}.`,
   `${b('+ New workout')} adds one. ${b('Copy to week')} puts this week's workouts into next week.`],
   'Copying replaces what that group already had in the next week. Undo copy shows until you move on. Any coach can change any group, so talk before you change someone else\'s.'],
 ['Reuse a workout','Any time','training',[
   `On the ${b('Training plan')}, tap ${b('Save for reuse')} on a workout you like.`,
   `To use it, tap ${b('Saved workouts')}, find it and tap ${b('Use')}.`,
   `Pick the event group, the day and as many weeks as you want. Tap ${b('Add')}.`],
   'It goes in as a copy, so you can edit it in one week without changing the others. It never replaces a workout that is already there. All coaches share the list, and athletes cannot see it.'],
 ['Open a meet for sign-ups','Before each meet','meets',[
   `Open ${b('Meets')} and turn ${b('Sign-ups')} on for the meet.`,
   'Give athletes the team code. They pick their name and up to 4 events, relays included.',
   `Tap the meet, then ${b('Edit meet')}, to add the bus time, what to bring and the day's schedule.`],
   'Turn sign-ups off yourself when you are ready to set the lineup.'],
 ['Approve sign-ups and set the lineup','After athletes sign up','entries',[
   `Open ${b('Meet entries')} and pick the meet. ${b('Sign-ups and send')} lists what athletes asked for.`,
   `Tap ${b('Approve')} or ${b('Decline')}, or ${b('Approve all new')}. The boys and girls lists are separate, so do both.`,
   `Set events under ${b('By event')} or ${b('By athlete')}, and runners under ${b('Relays')}. ${b('Suggest a lineup')} fills a first draft from best marks.`,
   `Open ${b('Checks')}. It finds athletes over 4 events, short relays and close deadlines.`]],
 ['Send entries to athletic.net','Before the entry deadline','entries',[
   `In ${b('Meet entries')}, open ${b('Sign-ups and send')}, type your name and tap ${b('Send to athletic.net')}.`,
   'Then tell Coach Rupp. This puts the lineup in line. It does not enter anyone by itself.',
   'A coach checks the entries and gives the OK before they are saved on athletic.net.'],
   'Always confirm on athletic.net before the deadline. Some meets charge entry fees.'],
 ['Use the stopwatch','Speed days','timer',[
   `Open ${b('Stopwatch')}, pick the drill, then pick ${b('Athletes')}.`,
   'Start, tap each athlete at the line, then save. New bests are called out.',
   `The leaderboard ranks saved times. Only coaches see it, so tap ${b('Copy')} or ${b('Print')} to share it.`],
   'These are hand times. They do not change records or athletic.net marks.'],
 ['Track paperwork and notes','Preseason','roll/paperwork',[
   `Under ${b('Take roll')}, open ${b('Paperwork')}. Tap a box when a fee, questionnaire, waiver or physical is in.`,
   `${b('Copy reminder')} makes a message with no names in it, safe for a group text.`,
   `${b('Notes')} keeps private notes on each athlete.`],
   'Every coach with a PIN can read notes. Athletes and parents cannot.'],
 ['Keep the roster right','When athletes join, leave or change events','roster',[
   `Open ${b('Roster')}. Tap ${b('+ Add athlete')} for one, or bring in a list from ${b('Import and export')} in the Coach menu.`,
   'Give everyone an event group. It sets which roll and workout lists they show up in.',
   'Spell names the way athletic.net does, so marks and rankings match.']],
 ['Post news and approve photos','When you have something to share','news',[
   `On ${b('Home')}, tap ${b('Post news')}.`,
   `Under ${b('Team')}, open ${b('Photos')}. Approve or reject what people send in. Nothing shows until a coach approves it.`],
   'News and approved photos are public.'],
 ['Refresh rankings','About every two weeks in season','rankings',[
   `Open ${b('Idaho rankings')}, type your name and tap ${b('Request a refresh')}.`,
   'Tell Coach Rupp too. He asks Coach Dopp, whose computer runs the refresh, so it is not instant.']]];
const FIX=[
 ['It says "Not saved yet" or "No signal"','Your change is kept on this device and goes out when the connection is back. Keep the page open until it says Saved.'],
 ['Two coaches are working at once','That is fine. Changes are combined. If you both change the same thing, check it afterward.'],
 ['An athlete is not in the name list','Add them on the Roster page. They may need to reload the site.'],
 ['An athlete says the code is wrong','Check-in uses the 4 numbers on today\'s roll page. Sign-ups and absence requests use the team code. After several wrong tries they wait 15 minutes.'],
 ['Something looks old','Reload the page. If it is still wrong, tell Coach Rupp what page you were on.']];
const pub=[['Everyone can see','Roster, meets, practice, workouts, news, records, rankings and approved photos'],['Only coaches can see','Roll, check-ins, absence requests, paperwork, notes, sign-ups, lineups and practice times']];
const card=([t,w,h,s,k],i)=>`<details class="card gd-c" id="gd-${i}"><summary><span><b>${t}</b><small>${w}</small></span></summary><ol>${s.map(x=>`<li>${x}</li>`).join('')}</ol>${k?`<p class="gd-k"><b>Good to know:</b> ${k}</p>`:''}${h?`<p class="gd-go co">${go(h,'Open this page')}</p>`:''}</details>`;
T.addView('guide',()=>`<section class="band gd"><div class="wrap">${T.head('Coach guide','<button type="button" class="btn ghost gd-np" data-gd-print>Print</button>')}
  <p class="gd-lead">How ${SITE} works for ${TEAM} coaches. Tap a job to see the steps.</p>
  <div class="card gd-start"><h3>Your first 10 minutes</h3><ol><li>Sign in with your PIN and put the site on your phone's home screen.</li><li>Open Coach home and look at the list.</li><li>Check that your athletes are in the right event group on the Roster.</li><li>Open the Training plan and read your group's first week.</li><li>Open Take roll and find today's code.</li></ol></div>
  <h3 class="gd-h">Jobs</h3><div class="gd-l">${G.map(card).join('')}</div>
  <h3 class="gd-h">Who sees what</h3><div class="gd-two">${pub.map(([t,x])=>`<div class="card"><b>${t}</b><p>${x}</p></div>`).join('')}</div>
  <h3 class="gd-h">If something goes wrong</h3><dl class="gd-fix">${FIX.map(([q,a])=>`<div><dt>${q}</dt><dd>${a}</dd></div>`).join('')}</dl>
</div></section>`);
const all=o=>document.querySelectorAll('.gd-c').forEach(d=>{if(o){d.dataset.was=d.open?1:'';d.open=true}else d.open=!!d.dataset.was});
addEventListener('beforeprint',()=>all(true));addEventListener('afterprint',()=>all(false));
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-gd-print],[data-gd-link]');if(!t)return;if('gdPrint' in t.dataset)window.print();else{const d=t.closest('dialog');if(d)d.close()}});
})();
