#!/usr/bin/env node
/* node tools/validate.mjs FILE
 * Checks data/marks.json, or a backend export {rankings, gr, records}. Prints problems and exits 1 if there are any. */
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {realpathSync} from 'node:fs';
const {parseMark, isHand, FIELD} = createRequire(import.meta.url)('./pull-marks.js');

/* slowest and fastest believable high school marks, seconds or inches */
const RANGE = {'100':[9.8,25],'200':[19.8,50],'400':[44,130],'800':[104,330],'1600':[235,720],'3200':[500,1500],'110H':[12.8,40],'100H':[12.5,40],'300H':[34.5,100],
  '4x100':[39,90],'4x200':[82,180],'4x400':[186,420],'4x800':[440,1000],MED:[85,420],
  SP:[60,960],DT:[180,2880],JT:[180,3120],HJ:[36,92],PV:[48,228],LJ:[60,324],TJ:[180,648]};
const NAMES = {'100 Meters':'100','200 Meters':'200','400 Meters':'400','800 Meters':'800','1600 Meters':'1600','3200 Meters':'3200','110m Hurdles':'110H','100m Hurdles':'100H','300m Hurdles':'300H',
  '4x100 Relay':'4x100','4x200 Relay':'4x200','4x400 Relay':'4x400','4x800 Relay':'4x800','SMR 800m':'MED','SMR 1600m':'MED','Shot Put':'SP',Discus:'DT',Javelin:'JT','High Jump':'HJ','Pole Vault':'PV','Long Jump':'LJ','Triple Jump':'TJ'};
const SLUGS = {'100m':'100','200m':'200','400m':'400','800m':'800','1600m':'1600','3200m':'3200','110mh':'110H','100mh':'100H','300mh':'300H',shot:'SP',discus:'DT',javelin:'JT',hj:'HJ',pv:'PV',lj:'LJ',tj:'TJ'};
const isObj = v => v && typeof v == 'object' && !Array.isArray(v);
const own = (o, k) => Object.hasOwn(o, k) ? o[k] : undefined;
const relay = k => /^4x|^MED/.test(k);
const year = y => Number.isInteger(+y) && +y >= 1950 && +y <= new Date().getFullYear() + 2;

export function validate(d) {
  const errors = [], counts = {marks: 0, lists: 0}, bad = (at, why) => errors.push(`${at}: ${why}`);
  const mark = (m, ev, at) => { counts.marks++;
    const v = typeof m == 'string' ? parseMark(m, ev) : null;
    if (v == null) { bad(at, `mark ${JSON.stringify(m)} does not read as a ${FIELD.has(ev) ? 'distance' : 'time'}`); return null; }
    const [lo, hi] = RANGE[ev]; if (v < lo || v > hi) bad(at, `mark ${m} is not believable for ${ev}`);
    return v; };
  const name = (n, at, what = 'name') => {
    if (typeof n != 'string' || !n.trim()) return bad(at, `${what} is empty`);
    if (/<br/i.test(n)) return;                       /* reported once by the <BR> scan */
    if (/[█▒░▓•*?]{2,}|blur|sign ?in|log ?in|subscribe|hidden|^x{3,}/i.test(n) || !/\p{L}/u.test(n)) bad(at, `${what} ${JSON.stringify(n)} looks blurred`); };
  const order = (rows, ev, at, get, rank) => { let last = null, lr = 0;
    rows.forEach((r, i) => { const m = get(r), v = typeof m == 'string' ? parseMark(m, ev) : null;
      if (rank) { const n = rank(r);
        if (!Number.isInteger(n) || n < 1 || n < lr || n > i + 1 || (i == 0 && n != 1)) bad(`${at} row ${i + 1}`, `rank ${n} is out of order`); lr = n; }
      if (v == null) return;
      const lo = FIELD.has(ev) ? -v : v, hi = lo + (isHand(m) && !FIELD.has(ev) ? .24 : 0);   /* a hand time may be listed raw or converted */
      if (last != null && hi < last - .001) bad(`${at} row ${i + 1}`, `mark ${m} is better than the row above it`);
      last = Math.max(last ?? -Infinity, lo); }); };

  (function scan(v, at) {
    if (typeof v == 'string') { if (/<br\s*\/?>/i.test(v)) bad(at, 'has a <BR> in it'); }
    else if (Array.isArray(v)) v.forEach((x, i) => scan(x, `${at}[${i}]`));
    else if (isObj(v)) { if (v.blurred) bad(at, 'row is blurred (pulled while signed out)'); Object.entries(v).forEach(([k, x]) => scan(x, at ? at + '.' + k : k)); }
  })(d, '');

  if (isObj(d) && 'marks' in d) {
    if (!/^athletic\.net team \d+$/.test(d.source || '')) bad('source', 'should read "athletic.net team 2079"');
    if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?Z$/.test(d.pulledAt || '') || isNaN(Date.parse(d.pulledAt))) bad('pulledAt', 'is not a date like 2026-12-18T23:19:31Z');
    if (!Number.isInteger(d.season) || !year(d.season)) bad('season', 'is not a year');
    if (!isObj(d.marks) || !Object.keys(d.marks).length) bad('marks', 'has no athletes');
    else for (const [id, evs] of Object.entries(d.marks)) {
      if (!/^\d{4,}$/.test(id)) bad(`marks.${id}`, 'is not an athletic.net athlete id');
      if (!isObj(evs) || !Object.keys(evs).length) { bad(`marks.${id}`, 'has no events'); continue; }
      for (const [ev, l] of Object.entries(evs)) { const at = `marks.${id}.${ev}`;
        if (!own(RANGE, ev) || relay(ev)) { bad(at, 'is not a known event'); continue; }
        if (!Array.isArray(l) || !l.length) { bad(at, 'has no marks'); continue; }
        counts.lists++; let pg = 0;
        l.forEach((r, i) => { const a = `${at}[${i}]`;
          if (!Array.isArray(r) || r.length != 3) return bad(a, 'should be [grade, mark, value]');
          if (!Number.isInteger(r[0]) || r[0] < 9 || r[0] > 12) bad(a, `grade ${r[0]} is not 9 to 12`);
          if (r[0] <= pg) bad(a, 'grades repeat or are out of order'); pg = r[0];
          const v = mark(r[1], ev, a); if (v != null && !(Math.abs(v - r[2]) < .011)) bad(a, `value ${r[2]} does not match ${r[1]} (${v})`); }); } }
    return {kind: 'athlete marks', errors, counts};
  }
  if (!isObj(d) || !['rankings', 'gr', 'records'].some(k => k in d)) { bad('file', 'is not a marks file or a backend export (needs marks, or rankings, gr and records)'); return {kind: 'unknown', errors, counts}; }

  for (const k of ['rankings', 'gr', 'records']) if (!isObj(d[k])) bad(k, 'is missing');
  if (isObj(d.rankings)) for (const lv of ['state', '4A', 'district']) for (const g of ['m', 'f']) {
    const L = d.rankings[lv]?.[g], at0 = `rankings.${lv}.${g}`;
    if (!Array.isArray(L) || !L.length) { bad(at0, 'has no events'); continue; }
    const seen = new Set();
    for (const e of L) { const ev = own(NAMES, e?.e), at = `${at0} ${e?.e}`;
      if (!ev) { bad(at, 'is not a known event'); continue; }
      if (seen.has(ev)) bad(at, 'is listed twice'); seen.add(ev);
      if (!Array.isArray(e.rows) || !e.rows.length) { bad(at, 'has no rows'); continue; }
      counts.lists++;
      if (!e.rows.every(Array.isArray)) { bad(at, 'rows should be lists: rank, name, grade, school, school id, mark, date, meet'); continue; }
      e.rows.forEach((r, i) => { const a = `${at} row ${i + 1}`;
        name(r[1], a); name(r[3], a, 'school'); mark(r[5], ev, a);
        /* no grade is fine for relays, and athletic.net uses 0 when it does not know one */
        if (r[2] != null && r[2] !== '' && r[2] !== 0 && !(relay(ev) && r[2] === 99) && !(Number.isInteger(r[2]) && r[2] >= 9 && r[2] <= 12)) bad(a, `grade ${r[2]} is not 9 to 12`);
        if (r[6] && !(/^\d{4}-\d\d-\d\d$/.test(r[6]) && !isNaN(Date.parse(r[6])))) bad(a, `date ${r[6]} is not like 2026-05-01`); });
      order(e.rows, ev, at, r => r[5], r => r[0]); } }
  if (isObj(d.gr)) for (const g of ['m', 'f']) { if (!isObj(d.gr[g]) || !Object.keys(d.gr[g]).length) { bad(`gr.${g}`, 'has no events'); continue; }
    for (const [s, by] of Object.entries(d.gr[g])) { const ev = own(SLUGS, s), at = `gr.${g}.${s}`;
      if (!ev) { bad(at, 'is not a known event'); continue; }
      if (!isObj(by)) { bad(at, 'should be grouped by grade'); continue; }
      for (const [gr, rows] of Object.entries(by)) { const a = `${at}.${gr}`;
        if (!/^(9|10|11|12)$/.test(gr)) bad(a, 'grade is not 9 to 12');
        if (!Array.isArray(rows) || !rows.every(Array.isArray)) { bad(a, 'should be a list of [mark, name, year]'); continue; }
        counts.lists++;
        rows.forEach((r, i) => { const b = `${a} row ${i + 1}`; mark(r[0], ev, b); name(r[1], b); if (!year(r[2])) bad(b, `year ${r[2]} is not a year`); });
        order(rows, ev, a, r => r[0]); } } }
  if (isObj(d.records)) for (const g of ['M', 'F']) { if (!isObj(d.records[g]) || !Object.keys(d.records[g]).length) { bad(`records.${g}`, 'has no events'); continue; }
    for (const [ev, l] of Object.entries(d.records[g])) { const at = `records.${g}.${ev}`;
      if (!own(RANGE, ev)) { bad(at, 'is not a known event'); continue; }
      if (!Array.isArray(l) || !l.every(isObj)) { bad(at, 'should be a list of records'); continue; }
      counts.lists++;
      l.forEach((r, i) => { const a = `${at} #${i + 1}`; mark(r.mark, ev, a); name(r.name, a); if (r.year !== '' && r.year != null && !year(r.year)) bad(a, `year ${r.year} is not a year`); });
      if (!l.some(r => r.manual)) order(l, ev, at, r => r.mark); } }    /* coaches may put a mark at number 1 by hand */
  return {kind: 'backend export', errors, counts};
}

if (process.argv[1] && realpathSync(process.argv[1]) == fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) { console.error('Usage: node tools/validate.mjs FILE'); process.exit(1); }
  let d; try { d = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { console.error(`FAIL ${file}: ${e.message}`); process.exit(1); }
  const {kind, errors, counts} = validate(d);
  errors.slice(0, 40).forEach(e => console.error('  ' + e));
  if (errors.length > 40) console.error(`  and ${errors.length - 40} more`);
  console.log(`${errors.length ? 'FAIL' : 'OK'} ${file}: ${kind}, ${counts.marks} marks in ${counts.lists} lists, ${errors.length} problem${errors.length == 1 ? '' : 's'}`);
  process.exit(errors.length ? 1 : 0);
}
