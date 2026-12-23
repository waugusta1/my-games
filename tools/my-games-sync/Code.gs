/*
 * My Games Sync (Google Apps Script web app)
 * - Play reports: POST {v:1,...} with ?who= (unchanged from before)
 * - Accounts: sign in with an email code, then saves sync to Drive
 *   POST {a:'code', email}            -> emails a 6-digit code
 *   POST {a:'verify', email, code}    -> {ok, tok, email}
 *   POST {a:'sync', tok, since, ch}   -> merges ch into the account, returns keys changed since `since`
 *   POST {a:'out', tok}               -> signs this device out
 * Play reports from a signed-in device use ?who=<account report id> and go to the
 *   account's own file (the script owner's email keeps "My Games play report.txt").
 * - Loro (friends chat): POST {a:'chat.*', tok, ...}, see the chat section at the end
 * Saves live in the Drive folder "My Games Accounts", one file per account.
 */
var MAX_ACCOUNTS = 40;
var MAX_ACCOUNT_BYTES = 12 * 1024 * 1024;
var FOLDER = 'My Games Accounts';

function doPost(e) {
  var body = (e && e.postData && e.postData.contents) || '';
  var j;
  try { j = JSON.parse(body); } catch (err) { return out_({ ok: 0, err: 'bad' }); }
  if (j && j.v === 1) return report_(e, body);
  try {
    if (j.a === 'code') return out_(sendCode_(j));
    if (j.a === 'verify') return out_(verify_(j));
    if (j.a === 'sync') return out_(sync_(j));
    if (j.a === 'out') return out_(signOut_(j));
    if (typeof j.a === 'string' && j.a.indexOf('chat.') === 0) return out_(chat_(j));
    if (j.a === 'ping') return out_({ ok: 1, acct: 1, chat: 1 });
  } catch (err) {
    return out_({ ok: 0, err: 'server', msg: String(err && err.message || err).slice(0, 200) });
  }
  return out_({ ok: 0, err: 'bad' });
}

function doGet() { return out_({ ok: 1, acct: 1, chat: 1 }); }

/* Run this once from the editor (select setup, tap Run) so Google asks for
   permission to send the sign-in emails. It emails you a test message. */
function setup() {
  var me = Session.getEffectiveUser().getEmail();
  MailApp.sendEmail(me, 'My Games Sync is ready', 'Accounts and cloud saves are set up. You can close this email.');
  folder_();
}

/* ---------- play report (same as before) ---------- */
function report_(e, body) {
  if (body.length > 200000) return ContentService.createTextOutput('no');
  var who = String((e.parameter && e.parameter.who) || '').replace(/[^a-z0-9-]/gi, '').slice(0, 20);
  var name = 'My Games play report' + (who ? ' - ' + who : '') + '.txt';
  if (/^a-[a-f0-9]{10}$/.test(who)) {
    /* a signed-in account: the owner's own email keeps the main report, everyone else gets one named after their email */
    var em = props_().getProperty('rid:' + who);
    if (!em) return ContentService.createTextOutput('no');
    var owner = String(Session.getEffectiveUser().getEmail() || '').toLowerCase();
    name = em === owner ? 'My Games play report.txt' : 'My Games play report - ' + em + '.txt';
  }
  var files = DriveApp.getFilesByName(name);
  if (files.hasNext()) files.next().setContent(body);
  else DriveApp.createFile(name, body, MimeType.PLAIN_TEXT);
  return ContentService.createTextOutput('ok');
}

/* ---------- helpers ---------- */
function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function cleanEmail_(s) {
  s = String(s || '').trim().toLowerCase();
  if (s.length > 100 || !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(s)) return '';
  return s;
}
function props_() { return PropertiesService.getScriptProperties(); }
function accounts_() {
  try { return JSON.parse(props_().getProperty('accounts') || '[]'); } catch (e) { return []; }
}
function folder_() {
  var it = DriveApp.getFoldersByName(FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER);
}
function fileName_(email) { return 'saves ' + email.replace(/[^a-z0-9@._+-]/g, '_') + '.json'; }
function load_(email) {
  var it = folder_().getFilesByName(fileName_(email));
  if (!it.hasNext()) return { file: null, data: { r: 0, k: {} } };
  var f = it.next();
  var d;
  try { d = JSON.parse(f.getBlob().getDataAsString()); } catch (e) { d = null; }
  if (!d || !d.k) d = { r: 0, k: {} };
  return { file: f, data: d };
}
function save_(email, file, data) {
  var s = JSON.stringify(data);
  if (s.length > MAX_ACCOUNT_BYTES) return -1;
  if (file) file.setContent(s);
  else folder_().createFile(fileName_(email), s, MimeType.PLAIN_TEXT);
  return s.length;
}
function tokEmail_(tok) {
  tok = String(tok || '');
  if (!/^[a-f0-9-]{30,80}$/.test(tok)) return '';
  return props_().getProperty('t:' + tok) || '';
}

/* ---------- sign-in ---------- */
function sendCode_(j) {
  var email = cleanEmail_(j.email);
  if (!email) return { ok: 0, err: 'email' };
  var accts = accounts_();
  if (accts.indexOf(email) < 0 && accts.length >= MAX_ACCOUNTS) return { ok: 0, err: 'full' };
  var cache = CacheService.getScriptCache();
  var n = +(cache.get('n:' + email) || 0);
  if (n >= 5) return { ok: 0, err: 'slow' };
  cache.put('n:' + email, String(n + 1), 3600);
  var code = String(Math.floor(100000 + Math.random() * 900000));
  cache.put('k:' + email, JSON.stringify({ c: code, tries: 0 }), 600);
  var html = '<div style="font-family:Arial,sans-serif;font-size:16px;color:#222">' +
    '<p>Your My Games sign-in code is:</p>' +
    '<p style="font-size:34px;font-weight:bold;letter-spacing:6px;margin:10px 0">' + code + '</p>' +
    '<p>Type it in on the device you are signing in on. It works for 10 minutes.</p>' +
    '<p style="color:#777;font-size:13px">If you did not ask for this, you can ignore this email.</p></div>';
  MailApp.sendEmail({ to: email, subject: 'My Games code: ' + code, htmlBody: html, name: 'My Games' });
  return { ok: 1 };
}

function verify_(j) {
  var email = cleanEmail_(j.email);
  var code = String(j.code || '').replace(/\D/g, '');
  if (!email || code.length !== 6) return { ok: 0, err: 'code' };
  var cache = CacheService.getScriptCache();
  var raw = cache.get('k:' + email);
  if (!raw) return { ok: 0, err: 'expired' };
  var k = JSON.parse(raw);
  if (k.c !== code) {
    k.tries++;
    if (k.tries >= 5) cache.remove('k:' + email);
    else cache.put('k:' + email, JSON.stringify(k), 600);
    return { ok: 0, err: k.tries >= 5 ? 'expired' : 'code' };
  }
  cache.remove('k:' + email);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var accts = accounts_();
    if (accts.indexOf(email) < 0) {
      if (accts.length >= MAX_ACCOUNTS) return { ok: 0, err: 'full' };
      accts.push(email);
      props_().setProperty('accounts', JSON.stringify(accts));
    }
    var tok = Utilities.getUuid() + '-' + Utilities.getUuid().replace(/-/g, '').slice(0, 12);
    tok = tok.toLowerCase();
    props_().setProperty('t:' + tok, email);
  } finally { lock.releaseLock(); }
  var d = load_(email).data;
  return { ok: 1, tok: tok, email: email, n: Object.keys(d.k).length, rid: rid_(email) };
}

/* public id used only to pick the play report file */
function rid_(email) {
  var p = props_(), r = p.getProperty('ridOf:' + email);
  if (!r) {
    r = 'a-' + Utilities.getUuid().replace(/-/g, '').slice(0, 10).toLowerCase();
    p.setProperty('ridOf:' + email, r);
    p.setProperty('rid:' + r, email);
  }
  return r;
}

function signOut_(j) {
  var tok = String(j.tok || '');
  if (tokEmail_(tok)) props_().deleteProperty('t:' + tok);
  return { ok: 1 };
}

/* ---------- saves ---------- */
/* Counters only go up, so for these keys both sides are combined:
   objects are joined and numbers keep the bigger one. */
var DEEP = { mg_stats: 1 };
function deepMax_(a, b) {
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    var o = {}, k;
    for (k in a) o[k] = a[k];
    for (k in b) o[k] = (k in a) ? deepMax_(a[k], b[k]) : b[k];
    return o;
  }
  if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  return b;
}
function mergeVal_(key, cur, inc) {
  if (!DEEP[key] || cur == null || inc == null) return inc;
  try { return JSON.stringify(deepMax_(JSON.parse(cur), JSON.parse(inc))); } catch (e) { return inc; }
}

function sync_(j) {
  var email = tokEmail_(j.tok);
  if (!email) return { ok: 0, err: 'signin' };
  var since = +j.since || 0;
  var ch = j.ch || {};
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var L = load_(email), d = L.data, dirty = false, back = {};
    for (var key in ch) {
      var c = ch[key];
      if (!c || typeof c.t !== 'number') continue;
      var cur = d.k[key];
      if (DEEP[key] && cur && cur.v != null && c.v != null) {
        var m = mergeVal_(key, cur.v, c.v);
        if (m !== cur.v) { d.r++; d.k[key] = { v: m, t: Math.max(cur.t, c.t), r: d.r }; dirty = true; }
        if (m !== c.v) back[key] = 1;
      } else if (!cur || c.t > cur.t) {
        d.r++;
        d.k[key] = { v: c.v == null ? null : String(c.v), t: c.t, r: d.r };
        dirty = true;
      } else if (cur.v !== c.v) back[key] = 1;
    }
    if (dirty) {
      if (save_(email, L.file, d) < 0) return { ok: 0, err: 'big' };
    }
    var res = {};
    for (var k2 in d.k) {
      var e2 = d.k[k2];
      if (e2.r > since && !(k2 in ch && !back[k2])) res[k2] = { v: e2.v, t: e2.t };
      else if (back[k2]) res[k2] = { v: e2.v, t: e2.t };
    }
    return { ok: 1, r: d.r, k: res, email: email, n: Object.keys(d.k).length, rid: rid_(email) };
  } finally { lock.releaseLock(); }
}

/* ---------- Loro: chat between friends ----------
 * Only signed-in accounts can use it. People find each other by exact username, and both sides must agree.
 * An email is never sent to another person. Only the script owner's own account can ask for the list
 * (chat.admin), and the server checks that here, not on the page.
 * Drive folder "My Games Chat": people.json, one file per pair of friends, one file per picture.
 */
var CHAT_FOLDER = 'My Games Chat', CHAT_KEEP = 500, CHAT_PIC_MAX = 700000;

function isOwner_(email) { return !!email && email === String(Session.getEffectiveUser().getEmail() || '').toLowerCase(); }
function chatFolder_() {
  var id = props_().getProperty('chatFolder');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var it = DriveApp.getFoldersByName(CHAT_FOLDER), f = it.hasNext() ? it.next() : DriveApp.createFolder(CHAT_FOLDER);
  props_().setProperty('chatFolder', f.getId());
  return f;
}
/* small JSON files, with a copy in the cache so checking for news is fast */
function chatRead_(name, empty) {
  var c = CacheService.getScriptCache().get('cf:' + name);
  if (c) { try { return JSON.parse(c); } catch (e) {} }
  var it = chatFolder_().getFilesByName(name + '.json');
  if (!it.hasNext()) return empty;
  var t = it.next().getBlob().getDataAsString(), d = JSON.parse(t);
  chatCache_(name, t);
  return d;
}
function chatCache_(name, t) {
  var c = CacheService.getScriptCache();
  try { if (t.length < 30000) c.put('cf:' + name, t, 21600); else c.remove('cf:' + name); } catch (e) { c.remove('cf:' + name); }
}
function chatWrite_(name, d) {
  var t = JSON.stringify(d), f = chatFolder_(), it = f.getFilesByName(name + '.json');
  if (it.hasNext()) it.next().setContent(t); else f.createFile(name + '.json', t, MimeType.PLAIN_TEXT);
  chatCache_(name, t);
}
function people_() { return chatRead_('people', { u: {}, c: {} }); }
function pair_(a, b) { return a < b ? a + '_' + b : b + '_' + a; }
function bump_(ids) {
  var c = CacheService.getScriptCache();
  for (var i = 0; i < ids.length; i++) c.put('cv:' + ids[i], Utilities.getUuid().slice(0, 12), 21600);
}
function nameKey_(n) { return String(n || '').trim().toLowerCase(); }
function chatRate_(uid, kind, max) {
  var c = CacheService.getScriptCache(), k = 'cr:' + kind + ':' + uid, n = +(c.get(k) || 0);
  if (n >= max) return false;
  c.put(k, String(n + 1), 3600);
  return true;
}
function pub_(P, id) { var x = P.u[id]; return x ? { id: id, u: x.u, av: x.av, bg: x.bg } : null; }
function friends_(P, a, b) { return !!(P.u[a] && P.u[b] && P.u[a].f[b] && P.u[b].f[a]); }

function chat_(j) {
  var email = tokEmail_(j.tok);
  if (!email) return { ok: 0, err: 'signin' };
  var act = j.a.slice(5), uid = props_().getProperty('uid:' + email) || '';
  var cache = CacheService.getScriptCache();
  if (act === 'poll') {
    var v = uid && cache.get('cv:' + uid);
    if (uid) cache.put('cs:' + uid, String(Date.now()), 21600);
    if (v && v === j.v) return { ok: 1, same: 1, on: online_(j.who) };
    return state_(email, uid, j);
  }
  if (act === 'pic') return chatPic_(uid, j);
  if (act === 'admin') return isOwner_(email) ? chatAdmin_() : { ok: 0, err: 'no' };
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var P = people_();
    if (act === 'name') return chatName_(P, email, uid, j);
    if (act === 'kick') return isOwner_(email) ? chatKick_(P, String(j.id || '')) : { ok: 0, err: 'no' };
    if (!uid || !P.u[uid]) return { ok: 0, err: 'noname' };
    if (P.u[uid].ban) return { ok: 0, err: 'ban' };
    var id = String(j.id || ''), me = P.u[uid], o = P.u[id];
    if (act === 'add') {
      if (!chatRate_(uid, 'add', 20)) return { ok: 0, err: 'slow' };
      var want = nameKey_(j.name), hit = '';
      for (var k in P.u) if (nameKey_(P.u[k].u) === want && !P.u[k].ban) hit = k;
      if (!hit) return { ok: 0, err: 'nobody' };
      if (hit === uid) return { ok: 0, err: 'self' };
      if (friends_(P, uid, hit)) return { ok: 0, err: 'already' };
      delete me.bl[hit];
      if (P.u[hit].bl[uid]) return { ok: 1, sent: 1 };            /* a blocked person is not told */
      if (me.rq[hit]) { join_(P, uid, hit); chatWrite_('people', P); bump_([uid, hit]); return { ok: 1, friend: 1 }; }
      P.u[hit].rq[uid] = Date.now();
      chatWrite_('people', P); bump_([uid, hit]);
      return { ok: 1, sent: 1 };
    }
    if (act === 'answer') {
      if (!me.rq[id] || !o) return { ok: 0, err: 'gone' };
      if (j.yes) join_(P, uid, id); else delete me.rq[id];
      chatWrite_('people', P); bump_([uid, id]);
      return { ok: 1 };
    }
    if (act === 'remove' || act === 'block') {
      delete me.f[id]; delete me.rq[id];
      if (o) { delete o.f[uid]; delete o.rq[uid]; }
      if (act === 'block') me.bl[id] = 1;
      chatWrite_('people', P); bump_([uid, id]);
      return { ok: 1 };
    }
    if (act === 'unblock') { delete me.bl[id]; chatWrite_('people', P); bump_([uid]); return { ok: 1 }; }
    if (act === 'send') return chatSend_(P, uid, id, j);
    if (act === 'del') return chatDel_(P, uid, id, j);
    if (act === 'seen') {
      var C = P.c[pair_(uid, id)];
      if (C && (C.r[uid] || 0) < C.n) { C.r[uid] = C.n; chatWrite_('people', P); bump_([uid, id]); }
      return { ok: 1 };
    }
  } finally { lock.releaseLock(); }
  return { ok: 0, err: 'bad' };
}
function online_(who) {
  var o = {}, c = CacheService.getScriptCache(), now = Date.now();
  (Array.isArray(who) ? who.slice(0, 60) : []).forEach(function (id) { var t = +(c.get('cs:' + String(id).slice(0, 20)) || 0); if (t) o[id] = now - t; });
  return o;
}
function join_(P, a, b) {
  P.u[a].f[b] = P.u[b].f[a] = Date.now();
  delete P.u[a].rq[b]; delete P.u[b].rq[a];
  var k = pair_(a, b);
  if (!P.c[k]) { P.c[k] = { n: 0, t: Date.now(), x: '', s: '', r: {} }; }
}
function chatName_(P, email, uid, j) {
  var n = String(j.name || '').trim();
  if (!/^[A-Za-z0-9\u00c0-\u024f][A-Za-z0-9\u00c0-\u024f._-]{2,17}$/.test(n)) return { ok: 0, err: 'badname' };
  for (var k in P.u) if (k !== uid && nameKey_(P.u[k].u) === nameKey_(n)) return { ok: 0, err: 'taken' };
  if (uid && P.u[uid] && P.u[uid].ban) return { ok: 0, err: 'ban' };
  if (!uid || !P.u[uid]) {
    if (!j.agree) return { ok: 0, err: 'agree' };
    if (!uid) { uid = Utilities.getUuid().replace(/-/g, '').slice(0, 10); props_().setProperty('uid:' + email, uid); }
    P.u[uid] = { u: n, j: Date.now(), f: {}, rq: {}, bl: {} };
  }
  var me = P.u[uid];
  me.u = n; me.av = String(j.av || 'fox').replace(/[^a-z]/g, '').slice(0, 12); me.bg = Math.max(0, Math.min(7, j.bg | 0));
  chatWrite_('people', P);
  bump_([uid].concat(Object.keys(me.f)));
  return { ok: 1, id: uid };
}
function state_(email, uid, j) {
  var P = people_(), me = uid && P.u[uid];
  if (!me) return { ok: 1, noname: 1, email: email, own: isOwner_(email) ? 1 : 0 };
  if (me.ban) return { ok: 0, err: 'ban' };
  var c = CacheService.getScriptCache(), v = c.get('cv:' + uid);
  if (!v) { bump_([uid]); v = c.get('cv:' + uid); }
  var fr = [], rq = [], out = [], bl = [], k, x;
  for (k in me.f) { x = pub_(P, k); if (!x) continue; var C = P.c[pair_(uid, k)] || { n: 0, r: {} }; x.n = C.n; x.r = C.r[uid] || 0; x.or = C.r[k] || 0; x.t = C.t || 0; x.x = C.x || ''; x.s = C.s === uid ? 1 : 0; fr.push(x); }
  for (k in me.rq) { x = pub_(P, k); if (x) rq.push(x); }
  for (k in me.bl) { x = pub_(P, k); if (x) bl.push(x); }
  for (k in P.u) if (P.u[k].rq[uid] && !me.bl[k]) out.push(pub_(P, k));
  var res = { ok: 1, v: v, me: pub_(P, uid), email: email, own: isOwner_(email) ? 1 : 0, fr: fr, rq: rq, out: out, bl: bl, on: online_(Object.keys(me.f)) };
  if (j.open && friends_(P, uid, j.open)) {
    var d = chatRead_('chat ' + pair_(uid, j.open), { n: 0, m: [] }), since = +j.since || 0;
    res.chat = j.open; res.n = d.n;
    res.m = d.m.filter(function (m) { return m.r > since; }).map(function (m) { return { i: m.i, r: m.r, s: m.s === uid ? 1 : 0, t: m.t, x: m.x, p: m.p, k: m.k, d: m.d, w: m.w, h: m.h, c: m.s === uid ? m.c : undefined }; });
  }
  return res;
}
function chatSend_(P, uid, id, j) {
  if (!friends_(P, uid, id)) return { ok: 0, err: 'notfriend' };
  if (!chatRate_(uid, 'msg', 400)) return { ok: 0, err: 'slow' };
  var x = String(j.x || '').slice(0, 1000), st = String(j.k || '').replace(/[^a-z]/g, '').slice(0, 10), pic = String(j.pic || '');
  if (pic && (pic.length > CHAT_PIC_MAX || !/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(pic))) return { ok: 0, err: 'pic' };
  if (!x.trim() && !st && !pic) return { ok: 0, err: 'empty' };
  var key = pair_(uid, id), d = chatRead_('chat ' + key, { n: 0, q: 0, m: [] }), C = P.c[key];
  var cid = String(j.c || '').slice(0, 24);
  if (cid && d.m.some(function (m) { return m.c === cid && m.s === uid; })) return { ok: 1, dup: 1 };
  d.n++; d.q = (d.q || 0) + 1;
  var m = { i: d.q, r: d.n, s: uid, t: Date.now(), x: x, c: cid };
  if (st) m.k = st;
  if (pic) {
    var f = chatFolder_().createFile('pic ' + key + ' ' + d.q + '.txt', pic, MimeType.PLAIN_TEXT);
    m.p = f.getId(); m.w = Math.min(4000, j.w | 0); m.h = Math.min(4000, j.h | 0);
  }
  d.m.push(m);
  while (d.m.length > CHAT_KEEP) { var old = d.m.shift(); if (old.p) trash_(old.p); }
  C.n = d.n; C.t = m.t; C.s = uid; C.x = pic ? 'pic' : st ? 'sticker' : x.slice(0, 60); C.k = pic || st ? 1 : 0; C.r[uid] = d.n;
  if (pic) C.x = '\u0001pic'; else if (st) C.x = '\u0001stk';
  chatWrite_('chat ' + key, d); chatWrite_('people', P); bump_([uid, id]);
  return { ok: 1, i: m.i };
}
function trash_(id) { try { DriveApp.getFileById(id).setTrashed(true); } catch (e) {} }
function chatDel_(P, uid, id, j) {
  var key = pair_(uid, id), d = chatRead_('chat ' + key, { n: 0, m: [] }), hit = null;
  d.m.forEach(function (m) { if (m.i === +j.i && m.s === uid) hit = m; });
  if (!hit) return { ok: 0, err: 'gone' };
  if (hit.p) trash_(hit.p);
  d.n++; hit.r = d.n; hit.x = ''; hit.d = 1; delete hit.p; delete hit.k;
  if (P.c[key]) { var seen = P.c[key].r[id] === P.c[key].n; P.c[key].n = d.n; P.c[key].r[uid] = d.n; if (seen) P.c[key].r[id] = d.n; if (hit === d.m[d.m.length - 1]) P.c[key].x = '\u0001del'; }
  chatWrite_('chat ' + key, d); chatWrite_('people', P); bump_([uid, id]);
  return { ok: 1 };
}
function chatPic_(uid, j) {
  var P = people_(), id = String(j.id || '');
  if (!uid || !friends_(P, uid, id)) return { ok: 0, err: 'notfriend' };
  var d = chatRead_('chat ' + pair_(uid, id), { m: [] }), hit = null;
  d.m.forEach(function (m) { if (m.i === +j.i && m.p) hit = m; });
  if (!hit) return { ok: 0, err: 'gone' };
  return { ok: 1, img: DriveApp.getFileById(hit.p).getBlob().getDataAsString() };
}
/* owner only: who has an account. Chats and pictures are not part of it. */
function chatAdmin_() {
  var P = people_(), p = props_().getProperties(), c = CacheService.getScriptCache();
  return { ok: 1, list: accounts_().map(function (em) {
    var id = p['uid:' + em] || '', x = P.u[id];
    return { id: id, email: em, u: x ? x.u : '', av: x && x.av, bg: x && x.bg, j: x ? x.j : 0, f: x ? Object.keys(x.f).length : 0, ban: x && x.ban ? 1 : 0, seen: +(c.get('cs:' + id) || 0) };
  }) };
}
function chatKick_(P, id) {
  var x = P.u[id];
  if (!x) return { ok: 0, err: 'gone' };
  x.ban = x.ban ? 0 : 1;
  chatWrite_('people', P); bump_([id].concat(Object.keys(x.f)));
  return { ok: 1, ban: x.ban };
}
