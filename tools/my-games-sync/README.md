# My Games Sync

Google Apps Script web app owned by the player (editor: https://script.google.com/d/1j3Eue5M4MDUsnGucEZvWi9bv3W98m_kxhOg6IQr9DXT7H-3Gcs7j5wmU/edit).
`Code.gs` is the full script: play reports (`{v:1}` + `?who=`) and accounts (email code sign-in, saves in the Drive folder "My Games Accounts").
`hub-account.js` is a copy of the account code that is pasted into index.html (the copy in index.html is the live one).

To update: paste Code.gs into the editor, Save, run `setup` once (allows sending emails), then Deploy > Manage deployments > pencil > New version > Deploy. The URL stays the same.
