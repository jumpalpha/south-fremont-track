/* Rebuild data/marks.json from athletic.net. Read-only: it only asks for team records and never changes anything there.
 *
 * HOW TO RUN (about a minute)
 *  1. On the Cougar Track site, open the browser console (F12) and run:  copy(TT.S.athletes.map(a=>a.anetId).filter(Boolean).join(' '))
 *  2. Open https://www.athletic.net/team/2079/track-and-field-outdoor, signed in. If names look blurred, you are not signed in.
 *  3. Open the console there, paste this whole file and press Enter. Paste the roster ids in the box that opens.
 *  4. marks.json downloads. Check it:  node tools/validate.mjs ~/Downloads/marks.json
 *     Then put it in cougars-track/data/marks.json.
 *
 * It stops with a message, and gives no file, if any row comes back blurred, a request fails or a list is empty.
 * Every request goes through ask(), which only knows one address: the GetRankings list. */
(() => {
const TEAM = 2079, URL_ = '/api/v1/tfRankings/GetRankings', GRADES = [9, 10, 11, 12], DEPTH = 400;
const EV = {'100m':'100','200m':'200','400m':'400','800m':'800','1600m':'1600','3200m':'3200','110mh':'110H','100mh':'100H','300mh':'300H',
  shot:'SP', discus:'DT', javelin:'JT', hj:'HJ', pv:'PV', lj:'LJ', tj:'TJ'};
const FIELD = new Set(['SP','DT','JT','HJ','PV','LJ','TJ']);

/* seconds, or inches for field events; null when it is not a mark (NH, DNF, FOUL) */
function parseMark(mark, ev) {
  const s = String(mark ?? '').trim().toLowerCase().replace(/[\u2018\u2019\u2032]/g, "'").replace(/[\u201c\u201d\u2033]|''/g, '"').replace(/\(?[hw]+\)?$/, '').trim();
  let m, v = null;
  if (FIELD.has(ev)) {
    if ((m = s.match(/^(\d+)\s*'\s*(?:(\d+(?:\.\d+)?)\s*"?)?$/)) || (m = s.match(/^(\d+)-(\d+(?:\.\d+)?)"?$/))) v = +m[1] * 12 + (+m[2] || 0);
  } else if ((m = s.match(/^(?:(?:(\d+):)?(\d+):)?(\d+(?:\.\d+)?)$/))) v = (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + +m[3];
  return v > 0 ? Math.round(v * 100) / 100 : null;
}
/* hand times (11.2h) count 0.24 s slower when choosing the best mark; the mark and value are kept as listed */
const isHand = mark => /\dh/i.test(String(mark));
const compare = (mark, v, ev) => FIELD.has(ev) ? -v : v + (isHand(mark) ? .24 : 0);

const rosterIds = text => new Set(String(text || '').match(/\d{6,}/g) || []);

/* pages: [{grade, gender, json}] in grade order. Throws instead of returning anything doubtful. */
function transform(pages, ids, now = new Date()) {
  if (!ids.size) throw Error('No roster ids were pasted.');
  const marks = {}, order = {}, skipped = {}, warn = [];
  let season = 0;
  for (const {grade, gender, json} of pages) {
    const where = `${gender == 'm' ? 'boys' : 'girls'} grade ${grade}`;
    if (!json || !Array.isArray(json.groupedRankings)) throw Error(`Unexpected answer for ${where}. athletic.net may have changed.`);
    const rows = json.groupedRankings.flat();
    if (!rows.length) throw Error(`No rows came back for ${where}.`);
    if (rows.some(r => !r || r.blurred)) throw Error(`Blurred rows for ${where}. Sign in to athletic.net and run this again.`);
    for (const g of json.groupedRankings) if (g.length >= DEPTH) warn.push(`${where} ${g[0].EventShort}: list is full at ${DEPTH}, some marks may be cut off`);
    for (const r of rows) {
      const y = +r.SeasonID; if (y > 2000 && y < 2100) season = Math.max(season, y);
      const id = String(r.AthleteID); if (!ids.has(id)) continue;
      const ev = EV[String(r.EventShort || '').toLowerCase()];
      if (!ev) { skipped[r.EventShort] = (skipped[r.EventShort] || 0) + 1; continue; }
      if (r.GradeID != null && +r.GradeID != grade) throw Error(`Asked for grade ${grade} but got grade ${r.GradeID}. athletic.net may have changed.`);
      const mark = String(r.display ?? '').trim(), val = parseMark(mark, ev);
      if (val == null) { warn.push(`${where} ${ev}: could not read "${mark}"`); continue; }
      (order[id] ||= new Set()).add(ev);
      const list = (marks[id] ||= {})[ev] ||= [], at = list.findIndex(x => x[0] == grade);
      if (at < 0) list.push([grade, mark, val]);
      else if (compare(mark, val, ev) < compare(list[at][1], list[at][2], ev)) list[at] = [grade, mark, val];
    }
  }
  if (!Object.keys(marks).length) throw Error('None of the pasted ids have marks. Check the roster ids.');
  if (!season) throw Error('No season came back. athletic.net may have changed.');
  for (const a of Object.values(marks)) for (const l of Object.values(a)) l.sort((p, q) => p[0] - q[0]);
  return {data: {source: 'athletic.net team ' + TEAM, pulledAt: now.toISOString().replace(/\.\d+Z$/, 'Z'), season,
    note: 'Best mark per grade year for current roster, keyed by athletic.net athlete id. [grade, mark, value in seconds or inches]', marks}, order, skipped, warn};
}
/* Same one-line layout as the file in the repo: whole values are written 237.0, and events keep the order they arrived in
 * (order = {id: [events]}; plain objects would move keys like "800" to the front). */
function serialize(d, order = {}) {
  const num = v => Number.isInteger(v) ? v + '.0' : String(v), J = JSON.stringify;
  const marks = Object.entries(d.marks).map(([id, e]) => `${J(id)}:{${[...(order[id] || Object.keys(e))].map(k => [k, e[k]]).map(([k, l]) => `${J(k)}:[${l.map(r => `[${r[0]},${J(r[1])},${num(r[2])}]`).join(',')}]`).join(',')}}`).join(',');
  return `{"source":${J(d.source)},"pulledAt":${J(d.pulledAt)},"season":${d.season},"note":${J(d.note)},"marks":{${marks}}}`;
}
async function ask(fetchFn, gender, grade) {
  const r = await fetchFn(URL_, {method: 'POST', credentials: 'include', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({reportType: 'teamRecords', mode: 'list', teamId: TEAM, gender, qParams: {grades: [grade], depth: DEPTH}, version: 2})});
  if (!r.ok) throw Error(`athletic.net answered ${r.status}. Sign in and try again later.`);
  return r.json();
}
async function pull(idText, {fetchFn = (...a) => fetch(...a), wait = 700, now} = {}) {
  const ids = rosterIds(idText), pages = [];
  if (!ids.size) throw Error('No roster ids were pasted.');
  for (const grade of GRADES) for (const gender of ['m', 'f']) {
    if (pages.length) await new Promise(ok => setTimeout(ok, wait));
    pages.push({grade, gender, json: await ask(fetchFn, gender, grade)});
  }
  const out = transform(pages, ids, now);
  return {...out, text: serialize(out.data, out.order), missing: [...ids].filter(i => !out.data.marks[i])};
}

if (typeof module != 'undefined' && module.exports) { module.exports = {parseMark, isHand, rosterIds, transform, serialize, pull, EV, FIELD, URL_}; return; }
if (!/(^|\.)athletic\.net$/.test(location.hostname)) { console.error('Run this on www.athletic.net, signed in.'); return; }
const pasted = prompt('Paste the roster athlete ids (see step 1 at the top of the script):');
if (!pasted) { console.warn('Stopped: no ids pasted.'); return; }
console.log('Asking athletic.net for 8 lists…');
pull(pasted).then(({text, data, skipped, warn, missing}) => {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type: 'application/json'})); a.download = 'marks.json'; a.click();
  console.log(`Done: ${Object.keys(data.marks).length} athletes, season ${data.season}. Roster ids with no marks: ${missing.join(', ') || 'none'}`);
  if (Object.keys(skipped).length) console.log('Events left out on purpose:', skipped);
  warn.forEach(w => console.warn(w));
}).catch(e => console.error('No file made. ' + e.message));
})();
