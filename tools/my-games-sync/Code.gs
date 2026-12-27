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
 * - Loro alerts: a push notification when a friend writes, see the end of this file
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
    if (typeof j.a === 'string' && j.a.indexOf('chat.') === 0) return out_(pushFlush_(chat_(j)));
    if (j.a === 'ping') return out_({ ok: 1, acct: 1, chat: 1, push: 1 });
  } catch (err) {
    return out_({ ok: 0, err: 'server', msg: String(err && err.message || err).slice(0, 200) });
  }
  return out_({ ok: 0, err: 'bad' });
}

function doGet() { return out_({ ok: 1, acct: 1, chat: 1, push: 1 }); }

/* Run this once from the editor (select setup, tap Run) so Google asks for
   permission to send the sign-in emails and the Loro alerts. It emails you a test message.
   Do this BEFORE you deploy a new version, or the site can't reach the script until you do. */
function setup() {
  var me = Session.getEffectiveUser().getEmail();
  MailApp.sendEmail(me, 'My Games Sync is ready', 'Accounts and cloud saves are set up. You can close this email.');
  folder_();
  pushKey_();
  UrlFetchApp.fetch('https://waugusta1.github.io/my-games/manifest.json', { muteHttpExceptions: true });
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
  if (act === 'away') { if (uid) cache.remove('cs:' + uid); return { ok: 1 }; }
  if (act === 'pushkey') return { ok: 1, key: pushKey_().pub };
  if (act === 'pushon' || act === 'pushoff' || act === 'pushtest') return pushSet_(act, uid, j);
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
      if (me.rq[hit]) { join_(P, uid, hit); chatWrite_('people', P); bump_([uid, hit]); pushAdd_(hit, { k: 'acc', id: uid, n: me.u }); return { ok: 1, friend: 1 }; }
      if (!P.u[hit].rq[uid]) pushAdd_(hit, { k: 'req', id: uid, n: me.u });
      P.u[hit].rq[uid] = Date.now();
      chatWrite_('people', P); bump_([uid, hit]);
      return { ok: 1, sent: 1 };
    }
    if (act === 'answer') {
      if (!me.rq[id] || !o) return { ok: 0, err: 'gone' };
      if (j.yes) { join_(P, uid, id); pushAdd_(id, { k: 'acc', id: uid, n: me.u }); } else delete me.rq[id];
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
  pushAdd_(id, { k: pic ? 'pic' : st ? 'stk' : 'msg', id: uid, n: P.u[uid].u, x: x.slice(0, 200) });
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

/* ---------- Loro alerts (web push) ----------
 * A device that turns alerts on gives us an address at Apple, Google, Mozilla or Microsoft. When a friend writes, we send
 * a small message there, encrypted so that only that device can read it (RFC 8291 + VAPID). Apps Script has no
 * elliptic curve or AES tools, so they are written out below. Keys are made once and stay in the script's own settings.
 * Devices are kept in the property "ps:<user id>": [{e address, p key, a secret, tok sign-in, x show text, l language}].
 */
var PUSHQ = [], PUSH_MAX = 8, HERE_MS = 12000;
var PUSH_HOSTS = /^https:\/\/([a-z0-9-]+\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)\//;

function pushAdd_(uid, d) { PUSHQ.push({ u: uid, d: d }); }
function pushSubs_(uid) { try { return JSON.parse(props_().getProperty('ps:' + uid) || '[]'); } catch (e) { return []; } }
function pushSave_(uid, l) { if (l.length) props_().setProperty('ps:' + uid, JSON.stringify(l)); else props_().deleteProperty('ps:' + uid); }

function pushSet_(act, uid, j) {
  if (!uid) return { ok: 0, err: 'noname' };
  var e = String(j.e || '');
  if (act === 'pushtest') {
    if (!chatRate_(uid, 'pt', 10)) return { ok: 0, err: 'slow' };
    var mine = pushSubs_(uid).filter(function (s) { return s.e === e; });
    if (!mine.length) return { ok: 0, err: 'nosub' };
    var c = pushSend_([{ u: uid, s: mine[0], d: { k: 'test' } }])[0];
    return { ok: c >= 200 && c < 300 ? 1 : 0, err: 'push', code: c };
  }
  if (e.length > 700 || (act === 'pushon' && !PUSH_HOSTS.test(e))) return { ok: 0, err: 'push' };
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var l = pushSubs_(uid).filter(function (s) { return s.e !== e; });
    if (act === 'pushon') {
      var p = unb64_(j.p), a = unb64_(j.k);
      if (p.length !== 65 || p[0] !== 4 || a.length !== 16 || !onCurve_(point_(p))) return { ok: 0, err: 'push' };
      l.push({ e: e, p: b64_(p), a: b64_(a), tok: String(j.tok), x: j.x ? 1 : 0, l: j.l === 'es' ? 'es' : 'en' });
      while (l.length > PUSH_MAX) l.shift();
    }
    pushSave_(uid, l);
  } finally { lock.releaseLock(); }
  return { ok: 1 };
}

/* runs after the chat lock is released. A problem here must never stop a message from being sent */
function pushFlush_(res) {
  var q = PUSHQ;
  PUSHQ = [];
  if (!q.length || !res || !res.ok) return res;
  try {
    var jobs = [], c = CacheService.getScriptCache(), now = Date.now(), p = props_();
    q.forEach(function (o) {
      if (now - (+(c.get('cs:' + o.u) || 0)) < HERE_MS) return;      /* they have Loro open right now */
      pushSubs_(o.u).forEach(function (s) {
        var em = p.getProperty('t:' + s.tok);
        if (!em || p.getProperty('uid:' + em) !== o.u) return pushDrop_(o.u, s.e);      /* signed out on that device */
        var d = { k: o.d.k, id: o.d.id, n: o.d.n, l: s.l };
        if (s.x && o.d.x) d.x = o.d.x;
        jobs.push({ u: o.u, s: s, d: d });
      });
    });
    if (jobs.length) pushSend_(jobs);
  } catch (e) { try { console.error('push: ' + (e && e.stack || e)); } catch (e2) {} }
  return res;
}
function pushDrop_(uid, e) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return;
  try { pushSave_(uid, pushSubs_(uid).filter(function (s) { return s.e !== e; })); } finally { lock.releaseLock(); }
}
function pushReq_(s, d) {
  var h = { TTL: '86400', Urgency: 'high', Authorization: pushAuth_(s.e) }, r = { url: s.e, method: 'post', headers: h, muteHttpExceptions: true };
  if (d) { h['Content-Encoding'] = 'aes128gcm'; r.contentType = 'application/octet-stream'; r.payload = signed_(seal_(utf8_(JSON.stringify(d)), unb64_(s.p), unb64_(s.a))); }
  return r;
}
function pushSend_(jobs) {
  var codes = UrlFetchApp.fetchAll(jobs.map(function (o) { return pushReq_(o.s, o.d); })).map(function (r) { return r.getResponseCode(); });
  jobs.forEach(function (o, i) {
    if (codes[i] === 404 || codes[i] === 410) pushDrop_(o.u, o.s.e);      /* the device turned alerts off */
    else if (codes[i] >= 400 && codes[i] < 500 && codes[i] !== 429) {
      /* the text was refused: send an empty alert, the device then shows "New message" */
      console.warn('push ' + codes[i]);
      codes[i] = UrlFetchApp.fetch(o.s.e, pushReq_(o.s, null)).getResponseCode();
    }
  });
  return codes;
}
function pushKey_() {
  var p = props_(), v = p.getProperty('vapid');
  if (v) return JSON.parse(v);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    v = p.getProperty('vapid');
    if (v) return JSON.parse(v);
    var k = scalar_(), o = { d: k.toString(16), pub: b64_(bytes_(mul_(G_(), k))) };
    p.setProperty('vapid', JSON.stringify(o));
    return o;
  } finally { lock.releaseLock(); }
}
function pushAuth_(url) {
  var aud = /^https:\/\/[^\/]+/.exec(url)[0], c = CacheService.getScriptCache(), k = pushKey_(), v = c.get('vj:' + aud);
  if (v) return v;
  var t = b64_(utf8_('{"typ":"JWT","alg":"ES256"}')) + '.' + b64_(utf8_(JSON.stringify({ aud: aud, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'https://waugusta1.github.io/my-games/' })));
  v = 'vapid t=' + t + '.' + b64_(sign_(sha_(utf8_(t)), BigInt('0x' + k.d))) + ', k=' + k.pub;
  c.put('vj:' + aud, v, 21600);
  return v;
}

/* bytes */
function signed_(a) { return a.map(function (b) { return b > 127 ? b - 256 : b; }); }
function plain_(a) { return Array.prototype.map.call(a, function (b) { return b & 255; }); }
function utf8_(s) { return plain_(Utilities.newBlob(s).getBytes()); }
function b64_(a) { return Utilities.base64EncodeWebSafe(signed_(a)).replace(/=+$/, ''); }
function unb64_(s) {
  s = String(s || '').replace(/-/g, '+').replace(/_/g, '/').replace(/[^A-Za-z0-9+\/]/g, '');
  if (!s || s.length % 4 === 1) return [];
  while (s.length % 4) s += '=';
  return plain_(Utilities.base64Decode(s));
}
function sha_(a) { return plain_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, signed_(a))); }
function hmac_(key, a) { return plain_(Utilities.computeHmacSha256Signature(signed_(a), signed_(key))); }
function rand_() { var s = ''; for (var i = 0; i < 4; i++) s += Utilities.getUuid(); return sha_(utf8_(s)); }
function toInt_(a) { return BigInt('0x' + a.map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join('')); }
function int32_(n) { var h = ('0000000000000000000000000000000000000000000000000000000000000000' + n.toString(16)).slice(-64), o = []; for (var i = 0; i < 64; i += 2) o.push(parseInt(h.substr(i, 2), 16)); return o; }

/* the P-256 curve. Points are [x, y, z] in Jacobian form, z = 0 is the point at infinity */
var EC_ = null;
function ec_() {
  return EC_ || (EC_ = { p: BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff'), n: BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551'), b: BigInt('0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604b'),
    g: [BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'), BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5'), BigInt(1)], 0: BigInt(0), 1: BigInt(1), 2: BigInt(2), 3: BigInt(3), 4: BigInt(4), 8: BigInt(8) });
}
function G_() { return ec_().g; }
function mod_(a, m) { var r = a % m; return r < ec_()[0] ? r + m : r; }
function inv_(a, m) { var E = ec_(), r0 = m, r1 = mod_(a, m), t0 = E[0], t1 = E[1], q, x; while (r1 > E[0]) { q = r0 / r1; x = r0 - q * r1; r0 = r1; r1 = x; x = t0 - q * t1; t0 = t1; t1 = x; } return mod_(t0, m); }
function dbl_(P) {
  var E = ec_(), p = E.p, X = P[0], Y = P[1], Z = P[2];
  if (Z === E[0]) return P;
  var d = Z * Z % p, g = Y * Y % p, b = X * g % p, a = mod_(E[3] * (X - d) * (X + d), p), x = mod_(a * a - E[8] * b, p);
  return [x, mod_(a * (E[4] * b - x) - E[8] * g * g, p), mod_(E[2] * Y * Z, p)];
}
function add_(P, Q) {
  var E = ec_(), p = E.p;
  if (P[2] === E[0]) return Q;
  if (Q[2] === E[0]) return P;
  var a = P[2] * P[2] % p, b = Q[2] * Q[2] % p, u1 = P[0] * b % p, u2 = Q[0] * a % p, s1 = P[1] * Q[2] % p * b % p, s2 = Q[1] * P[2] % p * a % p, h = mod_(u2 - u1, p), r = mod_(s2 - s1, p);
  if (h === E[0]) return r === E[0] ? dbl_(P) : [E[1], E[1], E[0]];
  var h2 = h * h % p, h3 = h2 * h % p, v = u1 * h2 % p, x = mod_(r * r - h3 - E[2] * v, p);
  return [x, mod_(r * (v - x) - s1 * h3, p), h * P[2] % p * Q[2] % p];
}
function mul_(P, k) {
  var E = ec_(), R = [E[1], E[1], E[0]], s = k.toString(2);
  for (var i = 0; i < s.length; i++) { R = dbl_(R); if (s.charAt(i) === '1') R = add_(R, P); }
  var z = inv_(R[2], E.p), z2 = z * z % E.p;
  return [R[0] * z2 % E.p, R[1] * z2 % E.p * z % E.p, E[1]];
}
function onCurve_(P) { var E = ec_(), p = E.p; return P[0] < p && P[1] < p && mod_(P[1] * P[1] - (P[0] * P[0] * P[0] - E[3] * P[0] + E.b), p) === E[0]; }
function point_(a) { return [toInt_(a.slice(1, 33)), toInt_(a.slice(33, 65)), ec_()[1]]; }
function bytes_(P) { return [4].concat(int32_(P[0]), int32_(P[1])); }
function scalar_() { var E = ec_(); for (;;) { var k = toInt_(rand_()); if (k > E[0] && k < E.n) return k; } }
function sign_(hash, d) {
  var E = ec_(), n = E.n, e = toInt_(hash);
  for (;;) {
    var k = scalar_(), r = mod_(mul_(E.g, k)[0], n);
    if (r === E[0]) continue;
    var s = mod_(inv_(k, n) * (e + r * d), n);
    if (s !== E[0]) return int32_(r).concat(int32_(s));
  }
}

/* the encrypted message (RFC 8188, one record) */
function seal_(text, ua, auth) {
  var k = scalar_(), me = bytes_(mul_(G_(), k)), sh = int32_(mul_(point_(ua), k)[0]), salt = rand_().slice(0, 16);
  var ikm = hmac_(hmac_(auth, sh), utf8_('WebPush: info').concat([0], ua, me, [1])), prk = hmac_(salt, ikm);
  var key = hmac_(prk, utf8_('Content-Encoding: aes128gcm').concat([0, 1])).slice(0, 16), iv = hmac_(prk, utf8_('Content-Encoding: nonce').concat([0, 1])).slice(0, 12);
  return salt.concat([0, 0, 16, 0, 65], me, gcm_(key, iv, text.concat([2])));
}
var SB_ = null;
function sbox_() {
  if (SB_) return SB_;
  var s = [], p = 1, q = 1;
  do {
    p = (p ^ (p << 1) ^ (p & 128 ? 0x11b : 0)) & 255;
    q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 255; if (q & 128) q ^= 9;
    s[p] = (q ^ (q << 1 | q >> 7) ^ (q << 2 | q >> 6) ^ (q << 3 | q >> 5) ^ (q << 4 | q >> 4)) & 255 ^ 99;
  } while (p !== 1);
  s[0] = 99;
  return SB_ = s;
}
function aesKey_(key) {
  var S = sbox_(), w = key.slice(), rc = 1;
  for (var i = 16; i < 176; i += 4) {
    var t = w.slice(i - 4, i);
    if (i % 16 === 0) { t = [S[t[1]] ^ rc, S[t[2]], S[t[3]], S[t[0]]]; rc = (rc << 1 ^ (rc & 128 ? 0x11b : 0)) & 255; }
    for (var j = 0; j < 4; j++) w.push(w[i - 16 + j] ^ t[j]);
  }
  return w;
}
function aes_(w, b) {
  var S = sbox_(), s = b.map(function (v, i) { return v ^ w[i]; }), x2 = function (v) { return (v << 1 ^ (v & 128 ? 0x11b : 0)) & 255; };
  for (var r = 1; r <= 10; r++) {
    var t = [], i;
    for (i = 0; i < 16; i++) t[i] = S[s[(i + 4 * (i % 4)) % 16]];
    if (r < 10) for (i = 0; i < 16; i += 4) {
      var a = t[i], c = t[i + 1], d = t[i + 2], e = t[i + 3], m = a ^ c ^ d ^ e;
      t[i] = a ^ m ^ x2(a ^ c); t[i + 1] = c ^ m ^ x2(c ^ d); t[i + 2] = d ^ m ^ x2(d ^ e); t[i + 3] = e ^ m ^ x2(e ^ a);
    }
    s = t.map(function (v, q) { return v ^ w[r * 16 + q]; });
  }
  return s;
}
function gcm_(key, iv, text) {
  var w = aesKey_(key), E = ec_(), R = BigInt('0xe1000000000000000000000000000000'), H = toInt_(aes_(w, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])), y = E[0], out = [], i;
  var ctr = function (n) { return aes_(w, iv.concat([n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255])); };
  var mix = function (b) {
    while (b.length < 16) b.push(0);
    var x = (y ^ toInt_(b)).toString(2), v = H, z = E[0];
    while (x.length < 128) x = '0' + x;
    for (var q = 0; q < 128; q++) { if (x.charAt(q) === '1') z = z ^ v; v = (v & E[1]) === E[1] ? (v >> E[1]) ^ R : v >> E[1]; }
    y = z;
  };
  for (i = 0; i < text.length; i += 16) {
    var ks = ctr(2 + i / 16), c = text.slice(i, i + 16).map(function (v, q) { return v ^ ks[q]; });
    out = out.concat(c); mix(c);
  }
  var L = text.length * 8;
  mix([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, L >>> 24 & 255, L >>> 16 & 255, L >>> 8 & 255, L & 255]);
  var tag = int32_(y).slice(16), k0 = ctr(1);
  return out.concat(tag.map(function (v, q) { return v ^ k0[q]; }));
}
