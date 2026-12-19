/* node --test tools/validate.test.mjs   Fake names only, no network. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync, mkdtempSync, rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {validate} from './validate.mjs';
const P = createRequire(import.meta.url)('./pull-marks.js'), here = f => fileURLToPath(new URL(f, import.meta.url));

const marks = () => ({source: 'athletic.net team 2079', pulledAt: '2026-12-18T23:19:31Z', season: 2026, marks: {'10000001': {'100': [[9, '11.81', 11.81], [10, '11.2h', 11.2]], LJ: [[10, '19\' 9"', 237]], '800': [[11, '2:18.11', 138.11]]}}});
const R = (n, mark, name = 'Sam Sample', gr = 11) => [n, name, gr, 'Sample High', 5, mark, '2026-05-01', 'Sample Meet'];
const side = () => [{e: '100 Meters', rows: [R(1, '10.90'), R(2, '11.00w', 'Ty Test'), R(2, '11.00', 'Al Example'), R(4, '10.9h', 'Bo Sample')]}, {e: '4x100 Relay', rows: [R(1, '43.10', 'A One, B Two, C Three, D Four', 0)]}, {e: 'Shot Put', rows: [R(1, '50\' 3.5"'), R(2, "48' 0\"")]}];
const back = () => ({rankings: Object.fromEntries(['state', '4A', 'district'].map(l => [l, {m: side(), f: side()}])),
  gr: {m: {'100m': {9: [['11.5', 'Sam Sample', 2024], ['11.9', 'Ty Test', 2025]]}}, f: {shot: {12: [['35\' 2"', 'Ann Sample', 2020]]}}},
  records: {M: {'100': [{mark: '10.8', name: 'Sam Sample', year: 2020, meet: 'State'}]}, F: {HJ: [{mark: '5\' 4"', name: 'Ann Sample', year: 2019, meet: 'State'}]}}});
const fails = (make, change, re) => { const d = make(); change(d); const e = validate(d).errors; assert.ok(e.some(x => re.test(x)), `${re} not in ${JSON.stringify(e)}`); };

test('good files pass', () => { assert.deepEqual(validate(marks()).errors, []); assert.deepEqual(validate(back()).errors, []); });
test('bad marks files fail', () => {
  const a = d => d.marks['10000001'];
  fails(marks, d => a(d).XX = a(d)['100'], /known event/); fails(marks, d => a(d).constructor = a(d)['100'], /known event/);
  fails(marks, d => a(d)['100'][0][1] = 'DNF', /does not read/); fails(marks, d => a(d)['100'][0][2] = 12, /does not match/);
  fails(marks, d => a(d)['100'][0][0] = 8, /not 9 to 12/); fails(marks, d => a(d)['100'].reverse(), /out of order/);
  fails(marks, d => a(d)['100'][0] = [9, '4.20', 4.2], /believable/); fails(marks, d => d.marks = {}, /no athletes/); fails(marks, d => d.pulledAt = 'today', /date/);
});
test('bad backend exports fail', () => {
  const s = d => d.rankings.state.m;
  fails(back, d => s(d)[0].e = 'Egg Race', /known event/); fails(back, d => s(d)[0].rows[1][0] = 5, /rank 5/); fails(back, d => s(d)[0].rows[3][0] = 1, /rank 1/);
  fails(back, d => s(d)[0].rows[1][5] = '10.50', /better than/); fails(back, d => s(d)[2].rows[1][5] = "51' 0\"", /better than/);
  fails(back, d => s(d)[0].rows[0][1] = ' ', /empty/); fails(back, d => s(d)[0].rows[0][1] = '█████', /blurred/); fails(back, d => s(d)[0].rows[0][2] = 8, /not 9 to 12/);
  fails(back, d => s(d)[1].rows[0][1] = 'A One<BR>B Two', /<BR>/); fails(back, d => d.gr.m['100m'][9][0][0] = 'x', /does not read/); fails(back, d => d.gr.m['100m'][8] = [], /not 9 to 12/);
  fails(back, d => d.records.M['100'][0].name = '', /empty/); fails(back, d => delete d.records, /missing/); fails(back, d => delete d.rankings['4A'], /no events/);
  assert.ok(validate([]).errors.length && validate(null).errors.length && validate({}).errors.length);
});
test('command line exit codes', () => { const t = mkdtempSync(join(tmpdir(), 'rk-')), f = join(t, 'x.json'), run = p => spawnSync(process.execPath, [here('./validate.mjs'), p]).status;
  try { writeFileSync(f, JSON.stringify(marks())); assert.equal(run(f), 0); writeFileSync(f, '{"marks":{}}'); assert.equal(run(f), 1); writeFileSync(f, 'nope'); assert.equal(run(f), 1); } finally { rmSync(t, {recursive: true}); } });

test('serialize matches data/marks.json exactly', () => { const raw = readFileSync(here('../data/marks.json'), 'utf8'); const order = {};
  for (const m of raw.matchAll(/"(\d{5,})":\{(.*?)\}/g)) order[m[1]] = [...m[2].matchAll(/"(\w+)":\[\[/g)].map(x => x[1]);
  assert.equal(P.serialize(JSON.parse(raw), order), raw.trimEnd()); });

const row = (id, ev, display, grade, x = {}) => ({AthleteID: id, AthleteName: 'Sam Sample', GradeID: grade, EventShort: ev, display, SeasonID: 2026, blurred: false, ...x});
const mock = (edit = x => x) => { const calls = []; return {calls, fetchFn: async (url, o) => { calls.push([url, o]); const b = JSON.parse(o.body), g = b.qParams.grades[0];
  return {ok: true, status: 200, json: async () => edit({groupedRankings: [[row(10000001, '100m', '12.00', g), row(10000001, '100m', '11.9h', g), row(10000001, '100m', '11.95', g), row(99999999, '100m', '10.50', g)],
    b.gender == 'm' ? [row(10000001, '110mH', '16.50', g)] : [row(10000002, '100mH', '17.00', g)], [row(10000001, 'Shot', '38\' 5.5"', g), row(10000001, 'HJ', '5\' 0"', g)], [row(10000001, '800m', '2:02.80', g), row(10000001, '4x100m', '45.00', g), row(10000001, '60m', '7.5', g)]]}, b)}; }}; };
const IDS = '10000001 10000002\n10000003';
test('pull builds a valid file and only calls the rankings list', async () => {
  const m = mock(), r = await P.pull(IDS, {fetchFn: m.fetchFn, wait: 0, now: new Date('2027-04-01T10:00:00.123Z')}), a = r.data.marks['10000001'];
  assert.deepEqual(validate(JSON.parse(r.text)).errors, []); assert.equal(r.data.pulledAt, '2027-04-01T10:00:00Z'); assert.equal(r.data.season, 2026);
  assert.deepEqual(a['100'].map(x => x[0]), [9, 10, 11, 12]); assert.deepEqual(a['100'][0], [9, '11.95', 11.95]); assert.deepEqual(a.SP[0], [9, '38\' 5.5"', 461.5]); assert.deepEqual(a['800'][0][2], 122.8);
  assert.deepEqual(r.text.match(/"10000001":\{(.*?)\}/)[1].match(/\w+(?=":\[\[)/g), ['100', '110H', 'SP', 'HJ', '800']); assert.deepEqual(Object.keys(r.data.marks['10000002']), ['100H']); assert.ok(!r.data.marks['99999999']); assert.deepEqual(r.missing, ['10000003']);
  assert.ok(r.text.includes('"HJ":[[9,"5\' 0\\"",60.0]')); assert.deepEqual(r.skipped, {'4x100m': 8, '60m': 8});
  assert.equal(m.calls.length, 8); for (const [u, o] of m.calls) { assert.equal(u, '/api/v1/tfRankings/GetRankings'); assert.equal(o.method, 'POST'); assert.equal(o.credentials, 'include'); }
  assert.deepEqual(JSON.parse(m.calls[0][1].body), {reportType: 'teamRecords', mode: 'list', teamId: 2079, gender: 'm', qParams: {grades: [9], depth: 400}, version: 2});
});
test('pull refuses doubtful data', async () => {
  const go = (edit, ids = IDS) => P.pull(ids, {fetchFn: mock(edit).fetchFn, wait: 0});
  await assert.rejects(go((j, b) => { if (b.gender == 'f' && b.qParams.grades[0] == 12) j.groupedRankings[0][3].blurred = true; return j; }), /Blurred/);
  await assert.rejects(go(() => ({groupedRankings: []})), /No rows/); await assert.rejects(go(() => ({})), /Unexpected/); await assert.rejects(go(j => j, ''), /No roster ids/); await assert.rejects(go(j => j, '55555555'), /None of/);
  await assert.rejects(go(j => { j.groupedRankings[0][0].GradeID = 7; return j; }), /grade 7/);
  await assert.rejects(P.pull(IDS, {fetchFn: async () => ({ok: false, status: 403}), wait: 0}), /403/);
});
