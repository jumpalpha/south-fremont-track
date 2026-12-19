# Cougar Track
South Fremont Cougars Track & Field site, live at jumpalpha.github.io/south-fremont-track (GitHub Pages, push to main). No build step.

- `index.html` shell, `app.css` base look + three themes, `app.js` core (data, saving, router, base pages).
- `mod_*.js` / `mod_*.css` each own a feature and talk to the core only through `window.TT` (bottom of `app.js`).
  Load order: athletes, meets, lineup, rankings, coach, shell.
- `config.js` backend URL (Google Apps Script on the school account). `data/marks.json` athlete marks from athletic.net.

## Module contract
- `TT.addView('name', ()=>html, {coach:true, anet:true})` adds or replaces page `#name`. `#name/x` gives `TT.param=='x'`.
  Coach views are hidden from everyone else. `anet` loads rankings first; until then `TT.S.rankings` is null.
- `TT.after((route,param)=>…)` runs after every render. Pages re-render by replacing innerHTML, so use delegated listeners.
- Change `TT.S`, then call `TT.redraw()` (save + render) or `TT.save()`.
- `TT.pr(athlete,'100')` gives the best mark. Escape all data with `TT.esc`.
- The backend stores only: athletes, meets, posts, practices, coaches, spotlight, training, records (PUBLIC) and
  entries, roll, papers, signups (COACH-ONLY). New data goes inside these. Never put private information
  (attendance, paperwork, injuries, contact details, coach notes) in a public key: anyone can read those.
  Coach-only extras go under reserved ids: `papers._notes`, `papers._plans`, etc. (code that loops papers uses athlete ids).
