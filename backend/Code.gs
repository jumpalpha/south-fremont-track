/**
 * South Fremont Cougars Track and Field: the team's Google Sheet backend.
 * Setup steps are in README.md in this folder.
 *
 * Everyone can read:  roster, meets, news, practice, training, coaches, records, approved photos, rankings.
 * Coaches (PIN) also read and change: meet entries, roll, paperwork, sign-ups, waiting photos.
 * No PIN, code or key is written in this file. setup() makes them and keeps them in Project Settings > Script properties.
 */
const PUBLIC = ['athletes', 'meets', 'posts', 'practices', 'coaches', 'spotlight', 'training', 'records', 'athnet'];
const COACH_ONLY = ['entries', 'roll', 'papers', 'signups'];
const EDITABLE = ['athletes', 'meets', 'posts', 'practices', 'coaches', 'spotlight', 'training', 'records', 'entries', 'roll', 'papers', 'signups'];
const LISTS = ['athletes', 'meets', 'posts', 'practices', 'coaches', 'training'];
/* kept in the Sheet but never sent whole: rankings and gr go out by ?part=athnet, feed is the last schedule read from athletic.net */

const SITE_DATA = 'https://jumpalpha.github.io/south-fremont-track/data/site.json';
const FIRST_COACHES = ['Mike Rupp', 'Ashley Abegglen', 'Raiden Whitmore'];
const ZONE = 'America/Boise', CHUNK = 45000, LIMIT = 4;
const RUN = ['100', '200', '400', '800', '1600', '3200', '300H', '4x100', '4x200', '4x400', 'MED', 'SP', 'DT', 'JT', 'HJ', 'LJ', 'TJ', 'PV'];
const EVENTS = { M: RUN.concat('110H'), F: RUN.concat('100H') };
/* wrong tries allowed before a pause: [from one device, from everyone together], counted over WINDOW seconds */
const TRIES = { pin: [6, 30], code: [10, 80] }, WINDOW = 900, TRUST = 21600;
const FEED = ['name', 'date', 'end', 'loc', 'regEnd'];   // the only meet fields athletic.net may fill in

/* ---------- setup and the coach menu ---------- */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('Data');
  if (!sh) { sh = ss.insertSheet('Data'); sh.appendRow(['key', 'part', 'json']); sh.setFrozenRows(1); }
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('COACH_PINS')) {
    const pins = {}; FIRST_COACHES.forEach(n => { pins[newPin_(pins)] = n + ' - Coach'; });
    p.setProperty('COACH_PINS', JSON.stringify(pins));
  }
  if (!p.getProperty('TEAM_CODE')) p.setProperty('TEAM_CODE', 'cougars' + String(random_(9000) + 1000));
  if (!p.getProperty('INGEST_KEY')) p.setProperty('INGEST_KEY', Utilities.getUuid());
  if (!p.getProperty('PHOTO_FOLDER')) p.setProperty('PHOTO_FOLDER', DriveApp.createFolder('South Fremont Cougars Track Photos').getId());
  loadStartingData();
  showCodes_();
}
/* copies the roster, meets, records and rankings from the website the first time only */
function loadStartingData() {
  if (readAll_().athletes) return;
  try {
    const j = JSON.parse(UrlFetchApp.fetch(SITE_DATA).getContentText()), w = {};
    ['athletes', 'meets', 'coaches', 'records', 'rankings', 'gr', 'athnet'].forEach(k => { if (j[k]) w[k] = j[k]; });
    w.feed = {}; (w.meets || []).forEach(m => { if (m.anetId) w.feed[m.anetId] = pick_(m); });
    write_(w);
  } catch (e) { Logger.log('The starting roster did not load. Run loadStartingData again later. ' + e); }
}
function showCodes_() {
  const pins = pins_();
  Logger.log('Team code for athletes: %s', prop_('TEAM_CODE'));
  Object.keys(pins).forEach(k => Logger.log('PIN %s  %s', k, pins[k]));
}
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Cougar Track').addItem('Show codes and PINs', 'menuCodes')
    .addItem('Add a coach', 'menuAdd').addItem('Remove a coach', 'menuRemove').addToUi();
}
function menuCodes() {
  const pins = pins_();
  SpreadsheetApp.getUi().alert('Team code for athletes: ' + prop_('TEAM_CODE') + '\n\n' + Object.keys(pins).map(k => k + '   ' + pins[k]).join('\n'));
}
function menuAdd() {
  const ui = SpreadsheetApp.getUi(), r = ui.prompt('Add a coach', 'First and last name', ui.ButtonSet.OK_CANCEL), n = r.getResponseText().trim().slice(0, 60);
  if (r.getSelectedButton() != ui.Button.OK || !n) return;
  const pins = pins_(), pin = newPin_(pins); pins[pin] = n + ' - Coach';
  PropertiesService.getScriptProperties().setProperty('COACH_PINS', JSON.stringify(pins)); ui.alert(n + ': PIN ' + pin);
}
function menuRemove() {
  const ui = SpreadsheetApp.getUi(), r = ui.prompt('Remove a coach', 'Type the PIN to turn off', ui.ButtonSet.OK_CANCEL), pins = pins_(), k = r.getResponseText().trim();
  if (r.getSelectedButton() != ui.Button.OK) return;
  if (!has_(pins, k)) { ui.alert('No coach has that PIN.'); return; }
  const n = pins[k]; delete pins[k]; PropertiesService.getScriptProperties().setProperty('COACH_PINS', JSON.stringify(pins)); ui.alert(n + ' is removed.');
}

/* ---------- small helpers ---------- */
const prop_ = k => PropertiesService.getScriptProperties().getProperty(k);
const has_ = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
const isObj_ = v => !!v && typeof v == 'object' && !Array.isArray(v);
const text_ = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
const now_ = () => new Date().toISOString();
const out_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const no_ = (error, more) => Object.assign({ ok: false, error: error }, more || {});
const pick_ = m => { const o = {}; FEED.forEach(k => { if (m[k]) o[k] = m[k]; }); return o; };
function random_(n) { return parseInt(Utilities.getUuid().slice(0, 8), 16) % n; }
function newPin_(taken) { let p; do p = String(random_(900000) + 100000); while (has_(taken, p)); return p; }
function pins_() { try { const j = JSON.parse(prop_('COACH_PINS') || '{}'); return isObj_(j) ? j : {}; } catch (e) { return {}; } }

/* ---------- storage: one value per key, split across rows when long. The leading | keeps Sheets from changing the text ---------- */
function sheet_() { return SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Data'); }
function readAll_() {
  const parts = {}, out = {};
  sheet_().getDataRange().getValues().slice(1).forEach(r => { if (r[0]) (parts[r[0]] = parts[r[0]] || [])[Number(r[1])] = String(r[2]).replace(/^\|/, ''); });
  Object.keys(parts).forEach(k => { out[k] = JSON.parse(parts[k].join('')); });
  return out;
}
function write_(obj) {
  const sh = sheet_(), v = sh.getDataRange().getValues(), keys = Object.keys(obj); if (!keys.length) return;
  const keep = [['key', 'part', 'json']].concat(v.slice(1).filter(r => r[0] && keys.indexOf(String(r[0])) < 0).map(r => [String(r[0]), String(r[1]), String(r[2])]));
  keys.forEach(k => { const s = JSON.stringify(obj[k]); for (let i = 0; i == 0 || i * CHUNK < s.length; i++) keep.push([k, String(i), '|' + s.slice(i * CHUNK, (i + 1) * CHUNK)]); });
  if (sh.getMaxRows() < keep.length) sh.insertRowsAfter(sh.getMaxRows(), keep.length - sh.getMaxRows());
  sh.getRange(1, 1, keep.length, 3).setNumberFormat('@').setValues(keep);
  if (v.length > keep.length) sh.getRange(keep.length + 1, 1, v.length - keep.length, 3).clearContent();
  SpreadsheetApp.flush();
}

/* ---------- who is asking ---------- */
/* Too many wrong tries means a pause. A device that signed in lately keeps working while strangers are paused. */
function locked_(kind, dev) {
  const c = CacheService.getScriptCache(), t = TRIES[kind];
  if (dev && Number(c.get(kind + ':' + dev) || 0) >= t[0]) return true;
  return Number(c.get(kind + ':all') || 0) >= t[1] && !(dev && c.get('ok:' + kind + ':' + dev));
}
function miss_(kind, dev) {
  const c = CacheService.getScriptCache();
  [kind + ':all'].concat(dev ? [kind + ':' + dev] : []).forEach(k => c.put(k, String(Number(c.get(k) || 0) + 1), WINDOW));
}
function hit_(kind, dev) { if (dev) { const c = CacheService.getScriptCache(); c.put('ok:' + kind + ':' + dev, '1', TRUST); c.remove(kind + ':' + dev); } }
const WAIT = () => no_('Too many wrong tries. Wait 15 minutes, then try again', { wait: true });
/* returns {name} for a coach, or {stop: answer to send back} */
function coach_(b, dev) {
  if (locked_('pin', dev)) return { stop: WAIT() };
  const pins = pins_(), pin = text_(b.pin, 20);
  if (pin && has_(pins, pin)) { hit_('pin', dev); return { name: String(pins[pin]) }; }
  miss_('pin', dev); return { stop: no_('Wrong PIN') };
}

/* ---------- reading ---------- */
function view_(all, coach) {
  const o = { ok: true, coach: coach };
  PUBLIC.concat(coach ? COACH_ONLY : []).forEach(k => { if (has_(all, k)) o[k] = all[k]; });
  const ph = all.photos || []; o.photos = coach ? ph : ph.filter(p => p.st == 'ok');
  if (coach) { o.teamCode = prop_('TEAM_CODE'); o.practice = ckView_(); return o; }
  /* the public copy says that something was sent, never who sent it or what is in it */
  if (o.meets) o.meets = o.meets.map(m => { const x = Object.assign({}, m); COACH_ONLY.forEach(k => delete x[k]); if (m.push) x.push = { status: m.push.status, at: m.push.at }; return x; });
  if (o.athnet) { o.athnet = Object.assign({}, o.athnet); if (o.athnet.request) o.athnet.request = { status: o.athnet.request.status, at: o.athnet.request.at }; }
  return o;
}
function doGet(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const q = (e && e.parameter) || {}, all = readAll_(), a = all.athnet || {};
    if (q.action == 'status') return out_({ ok: true, pulledAt: a.pulledAt || null, request: a.request ? { status: a.request.status, at: a.request.at } : null,
      queued: (all.meets || []).filter(m => m.push && m.push.status == 'queued').map(m => ({ meet: m.id, anetId: m.anetId || null, at: m.push.at })) });
    if (q.part == 'athnet') return out_({ ok: true, pulledAt: a.pulledAt || null, rankings: all.rankings || null, gr: all.gr || {} });
    return out_(view_(all, false));
  } catch (err) { return out_(no_('The team sheet is busy. Try again')); } finally { if (lock.hasLock()) lock.releaseLock(); }
}

/* ---------- actions ---------- */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);
    const b = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!isObj_(b) || !has_(DO, b.action)) return out_(no_('Unknown action'));
    const act = DO[b.action], dev = text_(b.dev, 40).replace(/[^\w-]/g, '');
    let who = '';
    if (act.coach) { const c = coach_(b, dev); if (c.stop) return out_(c.stop); who = c.name; }
    if (act.key && (!prop_('INGEST_KEY') || b.key !== prop_('INGEST_KEY'))) return out_(no_('Bad key'));
    return out_(act.run(b, who, dev));
  } catch (err) { console.error(err); return out_(no_('The team sheet had a problem. Try again')); } finally { if (lock.hasLock()) lock.releaseLock(); }
}
const DO = {
  check: { coach: true, run: (b, who) => ({ ok: true, name: who }) },
  load: { coach: true, run: () => view_(readAll_(), true) },
  save: { coach: true, run: save_ },
  signup: { run: signup_ },
  checkin: { run: b => practice_(b, false) }, checkout: { run: b => practice_(b, false) }, absence: { run: b => practice_(b, false) },
  absenceStatus: { run: b => practice_(b, false) }, absenceCancel: { run: b => practice_(b, false) },
  practiceLoad: { coach: true, run: b => practice_(b, true) }, absenceDecide: { coach: true, run: b => practice_(b, true) },
  photo: { run: photo_ },
  photoStatus: { coach: true, run: photoStatus_ },
  requestRefresh: { coach: true, run: (b, who) => {
    const a = readAll_().athnet || {}; a.request = { status: 'pending', by: text_(b.by, 60) || who, at: now_() }; write_({ athnet: a }); return { ok: true, athnet: a }; } },
  pushEntries: { coach: true, run: (b, who) => {
    const meets = readAll_().meets || [], m = meets.find(x => String(x.id) === String(b.meet));
    if (!m) return no_('That meet is not on the schedule'); if (!m.anetId) return no_('That meet is not linked to athletic.net');
    m.push = { status: 'queued', by: text_(b.by, 60) || who, at: now_() }; write_({ meets: meets }); return { ok: true, push: m.push }; } },
  queue: { key: true, run: () => ({ ok: true, meets: queue_(readAll_()) }) },   // for the athletic.net helper only
  ingest: { key: true, run: ingest_ }
};

function save_(b) {
  const d = {}, data = isObj_(b.data) ? b.data : {};
  for (const k of EDITABLE) if (has_(data, k)) {
    if (LISTS.indexOf(k) >= 0 ? !Array.isArray(data[k]) : !isObj_(data[k])) return no_('Could not read ' + k); d[k] = data[k]; }
  if (d.meets) { const old = {}; (readAll_().meets || []).forEach(m => { old[m.id] = m.push; });   // a late save must not undo a newer "sent" note
    d.meets.forEach(m => { const p = has_(old, m.id) && old[m.id]; if (p && (!m.push || String(m.push.at) < String(p.at))) m.push = p; }); }
  write_(d); return { ok: true };
}

function signup_(b, who, dev) {
  if (locked_('code', dev)) return WAIT();
  const code = text_(prop_('TEAM_CODE'), 60).toLowerCase();
  if (!code || text_(b.code, 60).toLowerCase() !== code) { miss_('code', dev); return no_('Wrong team code'); }
  hit_('code', dev);
  const all = readAll_(), m = (all.meets || []).find(x => String(x.id) === String(b.meet)), a = (all.athletes || []).find(x => String(x.id) === String(b.ath));
  if (!m || m.signupOpen !== true || String(m.date) < Utilities.formatDate(new Date(), ZONE, 'yyyy-MM-dd')) return no_('Sign-ups are not open for this meet');
  if (!a) return no_('That athlete is not on the roster');
  const ok = EVENTS[a.g == 'F' ? 'F' : 'M'], ev = (Array.isArray(b.ev) ? b.ev : []).map(String).filter((k, i, l) => l.indexOf(k) == i);
  if (ev.some(k => ok.indexOf(k) < 0)) return no_('One of those events is not on the list');
  if (ev.length > LIMIT) return no_('Pick up to 4 events');
  if (!ev.length && b.relay !== true) return no_('Pick at least one event');
  const s = isObj_(all.signups) ? all.signups : {}; if (!has_(s, m.id)) s[m.id] = {};
  s[m.id][a.id] = { ev: ev, relay: b.relay === true, note: text_(b.note, 140), at: now_(), st: 'new' };
  write_({ signups: s }); return { ok: true };
}

function photo_(b) {
  const c = CacheService.getScriptCache(), n = Number(c.get('photos') || 0); if (n >= 40) return no_('Lots of photos just came in. Try again in an hour');
  const m = String(b.data || '').match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+\/=]+)$/);
  if (!m) return no_('Not a photo'); if (m[2].length > 4000000) return no_('That photo is too big');
  const ph = readAll_().photos || []; if (ph.filter(p => p.st == 'pending').length >= 100) return no_('Coaches have a lot of photos to check. Try again later');
  c.put('photos', String(n + 1), 3600);
  const blob = Utilities.newBlob(Utilities.base64Decode(m[2]), 'image/' + m[1], 'photo-' + Date.now() + '.' + (m[1] == 'jpeg' ? 'jpg' : m[1]));
  const f = DriveApp.getFolderById(prop_('PHOTO_FOLDER')).createFile(blob); f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  ph.push({ id: f.getId(), src: 'https://lh3.googleusercontent.com/d/' + f.getId(), by: text_(b.by, 60), cap: text_(b.cap, 140),
    date: /^\d{4}-\d\d-\d\d$/.test(b.date) ? b.date : Utilities.formatDate(new Date(), ZONE, 'yyyy-MM-dd'), st: 'pending' });
  write_({ photos: ph }); return { ok: true };
}
function photoStatus_(b) {
  const ph = readAll_().photos || [], p = ph.find(x => x.id === b.id); if (!p) return no_('That photo is gone');   // only files from our own list are ever touched
  if (b.status == 'ok') { p.st = 'ok'; write_({ photos: ph }); return { ok: true }; }
  write_({ photos: ph.filter(x => x !== p) }); try { DriveApp.getFileById(p.id).setTrashed(true); } catch (err) {}
  return { ok: true };
}

/* what is waiting to go to athletic.net, read from the lineup as it is now */
function queue_(all) {
  const A = {}; (all.athletes || []).forEach(a => { A[a.id] = a; });
  return (all.meets || []).filter(m => m.push && m.push.status == 'queued').map(m => { const E = (all.entries || {})[m.id] || {};
    return { meet: m.id, anetId: m.anetId, name: m.name, at: m.push.at, relays: E._relays || {}, entries: Object.keys(E).filter(id => has_(A, id) && E[id].length).map(id => ({ id: id, anetId: A[id].anetId || null, first: A[id].first, last: A[id].last, g: A[id].g, ev: E[id] })) }; });
}

/* data from the athletic.net helper: {pulledAt, season, blurred, rankings, gr, records, meets, push}. Every part is optional */
function ingest_(b) {
  const d = isObj_(b.data) ? b.data : {}, all = readAll_(), w = {}, a = all.athnet || {};
  if (Number(d.blurred) > 0) return no_('Pull was not signed in to athletic.net');
  if (!d.rankings && !d.meets && !d.push) return no_('Nothing to save');
  if (d.rankings) {
    if (!['state', '4A', 'district'].every(k => isObj_(d.rankings[k]))) return no_('Rankings need state, 4A and district');
    ['state', '4A', 'district'].forEach(l => ['m', 'f'].forEach(g => (d.rankings[l][g] || []).forEach(e => (e.rows || []).forEach(r => { r[5] = feet_(r[5]); }))));
    w.rankings = d.rankings; if (isObj_(d.gr)) w.gr = d.gr;
    if (isObj_(d.records)) w.records = records_(all.records || {}, d.records);
    a.pulledAt = d.pulledAt || now_(); if (d.season) a.season = d.season;
    if (a.request) { a.request.status = 'done'; a.request.doneAt = now_(); }
    w.athnet = a;
  }
  const meets = all.meets || [];
  if (Array.isArray(d.meets)) w.feed = mergeMeets_(meets, d.meets, all.feed || {});
  if (Array.isArray(d.push)) d.push.forEach(x => { const m = meets.find(y => String(y.id) === String(x.meet)); if (m && m.push && ['queued', 'filled', 'sent'].indexOf(x.status) >= 0) { m.push.status = x.status; m.push.at = now_(); } });
  if (d.meets || d.push) w.meets = meets;
  write_(w); return { ok: true };
}
/* "18.05m" to 59' 2.5", the way Idaho meets list field marks */
function feet_(m) { const x = String(m).match(/^(\d+(?:\.\d+)?)m([wh]?)$/); if (!x) return m; const q = Math.floor(Number(x[1]) / 0.0254 * 4 + 1e-6) / 4; return Math.floor(q / 12) + "' " + (q % 12) + '"' + x[2]; }
/* a record a coach typed in stays. Those events keep the coach's list, the rest take athletic.net's */
function records_(cur, next) {
  const o = {};
  ['M', 'F'].forEach(g => { const c = cur[g] || {}, n = Object.assign({}, next[g] || {}); if (n.SMR) { if (!n.MED) n.MED = n.SMR; delete n.SMR; }
    o[g] = Object.assign({}, c, n); Object.keys(c).forEach(k => { if ((c[k] || []).some(r => r.manual)) o[g][k] = c[k]; }); });
  return o;
}
/* A field is updated only while it still holds what athletic.net said last time, so anything a coach typed stays.
   Sign-ups open, bus, bring, info, results and sent notes are never touched. A meet a coach deleted does not come back. */
function mergeMeets_(meets, list, feed) {
  const next = Object.assign({}, feed);
  list.forEach(n => {
    if (!n || !n.anetId || !n.name || !/^\d{4}-\d\d-\d\d$/.test(n.date || '')) return;
    const id = String(n.anetId), f = pick_(n), seen = has_(feed, id) ? feed[id] : null, m = meets.find(x => String(x.anetId) === id);
    next[id] = f;
    if (!m) { if (!seen) meets.push(Object.assign({ id: 'mt' + id, loc: '', anetId: Number(n.anetId) }, f)); return; }
    FEED.forEach(k => { const mine = m[k] || '', was = (seen && seen[k]) || ''; if (mine !== was || (f[k] || '') === mine) return; if (f[k]) m[k] = f[k]; else if (k == 'loc') m.loc = ''; else if (k == 'end' || k == 'regEnd') delete m[k]; });
  });
  meets.sort((x, y) => x.date < y.date ? -1 : x.date > y.date ? 1 : 0);
  return next;
}

/* ==================== practice check-in ==================== */
/**
 * Practice check-in, check-out and absence requests for Cougar Track.
 * Every tap is one new row on the "Check-ins" tab, so a whole team can check in at once
 * and a coach saving roll can never overwrite it. Only coaches (PIN) can read it back.
 */
const CK_TAB = 'Check-ins', CK_ZONE = 'America/Boise', CK_COLS = 11;
const CK_KINDS = ['absent', 'late', 'early'], CK_REASONS = ['Sick', 'Appointment', 'Family', 'School activity', 'Work', 'Other'];
const ckToday_ = () => Utilities.formatDate(new Date(), CK_ZONE, 'yyyy-MM-dd');
const ckText_ = (v, n) => String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').trim().replace(/^[=+\-@]+/, '').slice(0, n);
const ckNo_ = e => ({ ok: false, error: e });
const ckDay_ = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const ckIsDay_ = s => /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s + 'T12:00:00Z')) && ckDay_(s, 0) === s;

function ckSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(); let sh = ss.getSheetByName(CK_TAB);
  if (!sh) { sh = ss.insertSheet(CK_TAB); sh.getRange(1, 1, 1, CK_COLS).setValues([['time', 'date', 'type', 'athlete id', 'name', 'from', 'to', 'kind', 'reason or note', 'request id', 'device or coach']]); sh.setFrozenRows(1); }
  return sh;
}
function ckAdd_(r) {
  const sh = ckSheet_(), n = sh.getLastRow() + 1; if (sh.getMaxRows() < n) sh.insertRowsAfter(sh.getMaxRows(), 200);
  sh.getRange(n, 1, 1, CK_COLS).setNumberFormat('@').setValues([r.map(x => String(x == null ? '' : x))]);
}
function ckRows_() { const sh = ckSheet_(), n = sh.getLastRow(); return n < 2 ? [] : sh.getRange(2, 1, n - 1, CK_COLS).getDisplayValues(); }

/* today's 4-number code. It changes every day and only signed-in coaches can see it */
function ckCode_(d) {
  const h = Utilities.computeHmacSha256Signature('practice ' + d, String(prop_('INGEST_KEY')) + String(prop_('TEAM_CODE')));
  return String(1000 + (((h[0] & 255) << 16 | (h[1] & 255) << 8 | (h[2] & 255)) % 9000));
}
/* wrong codes: 8 from one device or 200 from everyone in 15 minutes means a pause */
function ckGuard_(kind, dev, right) {
  const c = CacheService.getScriptCache(), one = 'ck:' + kind + ':' + dev, all = 'ck:' + kind + ':all', a = Number(c.get(one) || 0), t = Number(c.get(all) || 0);
  if (a >= 8 || t >= 200) return ckNo_('Too many wrong codes. Wait 15 minutes, or tell a coach');
  if (right) return null;
  c.put(one, String(a + 1), 900); c.put(all, String(t + 1), 900);
  return ckNo_(kind == 'day' ? 'That is not today\'s practice code. Ask a coach' : 'Team code is not right. Ask a coach');
}
/* rows into {days:{date:{athlete:{in,out,sh}}}, asks:[...]} */
function ckState_(rows) {
  const days = {}, asks = {}, phone = {};
  rows.forEach(r => {
    const [at, date, type, id, , from, to, kind, note, req, who] = r;
    if (type == 'in' || type == 'out') {
      const D = days[date] || (days[date] = {}), x = D[id] || (D[id] = {});
      if (type == 'in' && !x.in) { x.in = at; const k = date + '|' + who; (phone[k] = phone[k] || []).push(x); }
      if (type == 'out' && x.in) x.out = at;
    } else if (type == 'ask') { if (!asks[req]) { const i = note.indexOf(' | '); asks[req] = { id: req, ath: id, at: at, from: from, to: to, kind: kind, reason: i < 0 ? note : note.slice(0, i), note: i < 0 ? '' : note.slice(i + 3), st: 'new' }; } }
    else if (asks[req] && ['ok', 'no', 'new', 'cancel'].indexOf(type) >= 0) { asks[req].st = type; asks[req].by = type == 'cancel' ? '' : who; }
  });
  Object.keys(phone).forEach(k => { if (phone[k].length > 1) phone[k].forEach(x => { x.sh = phone[k].length; }); });
  return { days: days, asks: Object.keys(asks).map(k => asks[k]) };
}
/* what coaches see: three weeks of check-ins, and requests from the last four months on */
function ckView_() {
  const t = ckToday_(), s = ckState_(ckRows_()), old = ckDay_(t, -21), ask = ckDay_(t, -120), days = {};
  Object.keys(s.days).forEach(d => { if (d >= old) days[d] = s.days[d]; });
  return { date: t, code: ckCode_(t), days: days, asks: s.asks.filter(a => a.st != 'cancel' && a.to >= ask) };
}

/* called from DO above; doPost already holds the lock and has checked the PIN for coach actions */
function practice_(b, coach) {
  const act = String(b.action || ''), dev = String(b.dev || '').replace(/[^\w-]/g, '').slice(0, 40) || 'none', now = new Date().toISOString(), t = ckToday_();
  if (act == 'practiceLoad' || act == 'absenceDecide') {
    if (!coach) return ckNo_('Wrong PIN');
    if (act == 'practiceLoad') return { ok: true, practice: ckView_() };
    if (['ok', 'no', 'new'].indexOf(b.st) < 0) return ckNo_('Unknown answer');
    const a = ckState_(ckRows_()).asks.filter(x => x.id === String(b.id))[0]; if (!a) return ckNo_('That request is gone');
    if (a.st == 'cancel') return ckNo_('The athlete took this request back');
    if (a.st != b.st) ckAdd_([now, t, b.st, a.ath, '', a.from, a.to, a.kind, '', a.id, ckText_(pins_()[String(b.pin)], 60)]);
    return { ok: true, practice: ckView_() };
  }
  if (act == 'absenceStatus') {   // request ids are long and random, so only the phone that sent one can ask about it
    const ids = (Array.isArray(b.ids) ? b.ids : []).slice(0, 40).map(String), o = {};
    ckState_(ckRows_()).asks.forEach(a => { if (ids.indexOf(a.id) >= 0) o[a.id] = a.st; }); return { ok: true, st: o };
  }
  if (act == 'absenceCancel') {
    const a = ckState_(ckRows_()).asks.filter(x => x.id === String(b.id))[0]; if (!a) return ckNo_('That request is gone');
    if (a.st != 'cancel') ckAdd_([now, t, 'cancel', a.ath, '', a.from, a.to, a.kind, '', a.id, dev]); return { ok: true };
  }
  if (act != 'checkin' && act != 'checkout' && act != 'absence') return null;
  const day = act != 'absence', right = day ? String(b.code || '').trim() === ckCode_(t) : !!prop_('TEAM_CODE') && String(b.code || '').trim().toUpperCase() === String(prop_('TEAM_CODE')).toUpperCase();
  const stop = ckGuard_(day ? 'day' : 'team', dev, right); if (stop) return stop;
  const ath = (readAll_().athletes || []).filter(x => String(x.id) === String(b.ath))[0]; if (!ath) return ckNo_('Name not on the roster. Ask a coach');
  const id = String(ath.id), name = ckText_(ath.first + ' ' + ath.last, 80), s = ckState_(ckRows_());
  if (day) {
    const x = (s.days[t] || {})[id] || {};
    if (act == 'checkin') { if (!x.in) { ckAdd_([now, t, 'in', id, name, '', '', '', '', '', dev]); x.in = now; } }
    else { if (!x.in) return ckNo_('You are not checked in yet today'); if (!x.out) { ckAdd_([now, t, 'out', id, name, '', '', '', '', '', dev]); x.out = now; } }
    return { ok: true, date: t, in: x.in, out: x.out || '' };
  }
  const from = String(b.from || ''), to = String(b.to || b.from || ''), req = String(b.req || '');
  if (!/^[\w-]{20,60}$/.test(req)) return ckNo_('Reload the page and try again');
  if (s.asks.some(a => a.id === req)) return { ok: true, id: req };   // the same request sent twice is one request
  if (!ckIsDay_(from) || !ckIsDay_(to) || to < from) return ckNo_('Check the dates');
  if (from < t) return ckNo_('That day has already passed. Talk to a coach');
  if (to > ckDay_(from, 20)) return ckNo_('Pick three weeks or less. Talk to a coach about longer');
  if (from > ckDay_(t, 200)) return ckNo_('That is too far ahead');
  if (CK_KINDS.indexOf(b.kind) < 0 || CK_REASONS.indexOf(b.reason) < 0) return ckNo_('Pick a reason');
  if (s.asks.filter(a => a.ath === id && a.st == 'new').length >= 8) return ckNo_('Coaches still have 8 of your requests to answer. Talk to one of them');
  const note = ckText_(b.note, 140);
  ckAdd_([now, t, 'ask', id, name, from, to, b.kind, b.reason + (note ? ' | ' + note : ''), req, dev]);
  return { ok: true, id: req };
}
