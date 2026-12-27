# My Games Sync

Google Apps Script web app owned by the player (editor: https://script.google.com/d/1j3Eue5M4MDUsnGucEZvWi9bv3W98m_kxhOg6IQr9DXT7H-3Gcs7j5wmU/edit).
`Code.gs` is the full script: play reports (`{v:1}` + `?who=`) and accounts (email code sign-in, saves in the Drive folder "My Games Accounts").
`hub-account.js` is a copy of the account code that is pasted into index.html (the copy in index.html is the live one).

To update: paste Code.gs into the editor, Save, run `setup` once and tap Allow (emails and Loro alerts; do this BEFORE deploying, a missing permission stops the whole script), then Deploy > Manage deployments > pencil > New version > Deploy. The URL stays the same.

Loro (loro.html, friends chat) uses the `chat.*` actions at the end of Code.gs. Data: Drive folder "My Games Chat". The list of usernames and emails (`chat.admin`) is only given to the script owner's own account, checked in the script. loro.html has no mg-fit on purpose (it works upright on phones).

Loro alerts (v247): the end of Code.gs sends web push itself (VAPID + aes128gcm, P-256 and AES written out in plain JS). The key pair is made by `pushKey_` and kept in script property `vapid`; devices are in `ps:<uid>`. The page side is `loro-sw.js` with scope `loro-alerts/`, separate from sw.js so the update alerts keep their own key.
