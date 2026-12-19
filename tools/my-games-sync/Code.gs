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
 * Saves live in the Drive folder "My Games Accounts", one file per account.
 */
var MAX_ACCOUNTS = 15;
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
    if (j.a === 'ping') return out_({ ok: 1, acct: 1 });
  } catch (err) {
    return out_({ ok: 0, err: 'server', msg: String(err && err.message || err).slice(0, 200) });
  }
  return out_({ ok: 0, err: 'bad' });
}

function doGet() { return out_({ ok: 1, acct: 1 }); }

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
