# Jarvis control panel API

`jarvis.html` is one file with two modes:

- **Demo**: on `*.github.io`, as a `file://`, or with `?demo` in the address. Made-up data, no requests to the Pi.
- **Live**: any other address. It calls the API below **on the same address the page came from**.

The panel is tested against a stand-in server that follows this document. All data here is made up. This repo is public: never commit real chats, codes, keys, certificates or the address of the Pi.

The demo does not know where the real Jarvis is. It asks for the address the first time and keeps it only in that browser. The address always opens with `https`.

## Rules for every call

- The Pi serves `jarvis.html` at `/` (and `/jarvis.html`) as `text/html; charset=utf-8`, over **https only**. Loading the page needs no login. Every `/api/` call except login does.
- The Pi also serves `jarvis-icon.png` (from this repo) as `image/png` at `/jarvis-icon.png` **and** `/apple-touch-icon.png`, without login. That is the picture for the Home Screen icon. If it is missing or behind the login, the iPad makes a plain letter J instead.
- Requests with a body use `Content-Type: application/json`. This includes `DELETE /api/chats`. Refuse other content types (415) so another website cannot send forms to the Pi.
- Do not add CORS headers. The page and the API share one address.
- Answers are always a JSON **object**, also for deletes (`{"ok": true}`), never a bare list or an empty body.
- Times: `"07:00"` is 24 hour local time. Dates are `"YYYY-MM-DD"`, local. Moments are ISO 8601 **with the offset**, such as `"2026-12-30T19:41:00-06:00"`.
- Days: `0` = Monday to `6` = Sunday.
- Volume: whole number, 0 to 100.
- Ids: text or numbers. The page sends them back unchanged (in an address they are URL-encoded).
- `PATCH` sends only what changes. Fields that are missing stay as they are.
- Text is shown as plain text, so send it as it is. Do not escape it as HTML.

### Errors

Any status that is not 2xx, with this body:

```json
{ "error": "short_code", "message": "A sentence for the person. Optional, up to 200 letters." }
```

| Status | What the page shows |
|---|---|
| 400, 500 and others | `message`, or "Jarvis had a problem (error 500)." |
| 401 | The code screen. After login it goes back to the same screen |
| 404, 501 | `message`, or "This version of Jarvis cannot do that yet." Good for parts that are not built yet |
| 429 | `message`, or "Too many tries. Wait a minute and try again." For login: "Too many wrong codes. Wait 10 minutes and try again." |
| 502, 503, 504 | "The Raspberry Pi is on, but Jarvis is not running." |
| No answer in 12 s (status: 5 s, ask: 60 s) | "Can't reach Jarvis. The Raspberry Pi looks off, or this device is on a different Wi-Fi." It keeps trying by itself |

## Login

### POST /api/login

```json
{ "code": "000000" }
```

`200`, and the session goes in a cookie. The page never sees or stores it.

```
Set-Cookie: jarvis_session=<long random value>; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=2592000
```
```json
{ "ok": true }
```

The code is made when someone says "Hey Jarvis, give me a login code". He says 6 digits out loud. Each code works once and lasts 2 minutes. The device then stays logged in for 30 days.

Wrong, used or old code: `401 {"error": "wrong_code"}`. After 5 wrong codes, answer `429` for 10 minutes. The page shows your `message` on the lock screen for any of these, so it can say how long is left:

```json
{ "error": "locked", "message": "Too many wrong codes. Try again in 9 minutes." }
```

Keep the code only in memory, never in a log or in the saved chats, and compare it with a constant-time function (`hmac.compare_digest`).

### HTTPS

- Do not answer the page or the API over plain `http`: the code and the chats would be readable on the Wi-Fi.
- The certificate must list the exact name in the address (as a subject alternative name) and be trusted on every device that opens the panel. On an iPad, a certificate authority you made yourself is installed as a profile and then switched on in Settings > General > About > Certificate Trust Settings.
- Private keys stay on the Pi, readable only by the user that runs Jarvis.
- Do not open the port to the internet.

## Status

### GET /api/status

Asked every 1.5 s on Home and every 8 s on other screens, so answer from memory, not by checking the devices each time.

```json
{
  "state": "asleep",
  "version": "1.0",
  "next_alarm": { "id": 1, "time": "06:30", "at": "2026-12-31T06:30:00-06:00", "label": "School" },
  "questions": { "left": 312, "limit": 400 },
  "money": { "used": 0.44, "limit": 2.00, "currency": "USD" },
  "pi_temp_c": 52.1,
  "devices": {
    "mic":     { "connected": true,  "name": "Clip-on mic" },
    "speaker": { "connected": true,  "name": "Bluetooth speaker" },
    "lights":  { "connected": true,  "name": "Bedroom lights" },
    "laptop":  { "connected": false, "name": "Laptop" }
  }
}
```

- `state` is one of these. A state the page does not know is shown as `asleep`.

  | `state` | Meaning | What the page shows |
  |---|---|---|
  | `asleep` | Only waiting for his name | "Waiting for you", with: Say "Hey Jarvis" |
  | `resting` | He was told "go to sleep" and ignores everything until "Hey Jarvis, wake up" | "Resting", with: Say "Hey Jarvis, wake up" |
  | `listening` | Hearing a question | "Listening" |
  | `thinking` | Working on the answer | "Thinking" |
  | `talking` | Saying the answer | "Talking" |

- `next_alarm`: `null` if no alarm is on.
- `questions` and `money` are for this month. `left` is an estimate from the money that is left. The bars turn red under 10% of questions and over 85% of the money.
- `pi_temp_c`: warm from 70, hot from 80.
- A value that is missing shows as `--`, a missing device as "Not known".

## Chats

A chat message: `{"id": 841, "time": "2026-12-30T07:02:09-06:00", "who": "me", "text": "Good morning"}`. `who` is `me` or `jarvis`.

A message from `jarvis` can also have a `photo` (see [Photos](#photos)), in the day list and in search results:

```json
{ "id": 843, "time": "2026-12-30T17:49:09-06:00", "who": "jarvis", "text": "Here is the front of the house.", "photo": "/api/photos/0123456789abcdef01234567" }
```

### GET /api/chats?day=2026-12-30

Without `day`: the newest day that has chats. `days` lists **every** day that has chats, newest first. `chats` is that day only, oldest first.

```json
{
  "day": "2026-12-30",
  "days": [ { "day": "2026-12-30", "count": 2 }, { "day": "2026-12-29", "count": 8 } ],
  "chats": [
    { "id": 841, "time": "2026-12-30T07:02:02-06:00", "who": "me", "text": "Hey Jarvis, good morning" },
    { "id": 842, "time": "2026-12-30T07:02:09-06:00", "who": "jarvis", "text": "Good morning. It is 24 degrees and clear." }
  ]
}
```

No chats at all: `{"day": null, "days": [], "chats": []}`.

### GET /api/chats?search=moon

Every day, capital letters do not matter, newest first, up to 200.

```json
{ "chats": [ { "id": 702, "time": "2026-12-29T13:15:02-06:00", "who": "me", "text": "How far away is the Moon?" } ] }
```

### DELETE /api/chats

One of these three:

```json
{ "id": 841 }
{ "day": "2026-12-30" }
{ "all": true }
```

```json
{ "ok": true, "deleted": 1 }
```

Deleting is for good. Remove the matching summaries too when a day or everything is deleted. If the body has none of the three, answer 400 and delete nothing.

## Type to Jarvis

### POST /api/ask

The "Type to Jarvis" box at the bottom of Chats. Same brain as the voice, but he answers in writing. `text` is 1 to 500 characters.

```json
{ "text": "how far away is the moon?" }
```
```json
{ "ok": true, "answer": "About 384,000 kilometers.", "saved": true, "time": "2026-01-01T09:26:17-06:00" }
```

- It can take up to 55 seconds (web searches). The page waits 60, shows the question with "Thinking...", and sends one question at a time.
- `saved: true`: both messages are already in `/api/chats`, and the page loads today's chats again. `saved: false`: the page shows both, marked "not saved", until it is closed.
- `answer` is plain text.
- `photo`: only when he took one. It can be there when `saved` is `false` too.
- The "Take a picture outside" button sends exactly `{"text": "Take a picture outside"}`. The page first asks: "Take a photo? It also goes to Discord, where others can see it." It can take 30 seconds. If it fails, the page shows `message` and leaves the box as it was.

Errors use the usual body. The page shows `message` above the box and puts the question back in it.

| Status | `error` | When |
|---|---|---|
| 400 | | `text` is empty or too long |
| 409 | `busy` | He is doing something else |
| 409 | `resting` | He was told "go to sleep" and only accepts "wake up" |
| 409 | `interrupted` | He was stopped before he finished |
| 500 | `slow` | It took too long |
| 500 | `problem` | Something else went wrong |
| 503 | | Jarvis is off |

```json
{ "error": "resting", "message": "I'm resting. Type \"wake up\" first." }
```

## Photos

### GET /api/photos/0123456789abcdef01234567

The JPEG from the outside camera, as `image/jpeg`. It needs the login cookie like every other call. The page loads it with a normal `<img>` on the same address.

- The page only loads a `photo` that matches `^/api/photos/[0-9a-f]{24}$` and ignores anything else, such as a full address.
- `404`: the photo is gone. The page shows "This photo is gone". A photo that was not saved lasts one hour.
- Any other error: "The photo did not load. Tap to try again."
- When a picture fails, the page asks for the same address once more to see the status, so `GET` must give the same answer both times.
- The chat shows the photo cut to 4:3, and the whole photo when it is tapped.

## Summary

### GET /api/summary

The newest 30 days, newest first.

```json
{
  "days": [
    { "day": "2026-12-30", "lines": ["You started the day with music.", "Set one reminder."], "questions": 5, "cost": 0.03 }
  ]
}
```

### GET /api/summary?day=2026-12-20

```json
{ "day": "2026-12-20", "lines": [], "questions": 0, "cost": 0 }
```

`lines`: 0 to 6 short sentences. `cost` is in dollars. An empty day is still a `200`.
Write each summary once, when the day ends, so opening the screen does not use up questions.

## Alarms

```json
{
  "id": 1,
  "time": "06:30",
  "days": [0, 1, 2, 3, 4],
  "date": null,
  "enabled": true,
  "volume": 55,
  "fade": true,
  "label": "School",
  "sound": { "type": "spotify_playlist", "id": "p1", "name": "Morning Boost" }
}
```

- Repeats: `days` has the days and `date` is `null`. Once: `days` is `[]` and `date` is the date. After a one-time alarm rings, set `enabled` to `false`.
- `fade`: get louder slowly, from quiet up to `volume`.
- `sound.type`: `bell`, `file`, `spotify_track` (one song) or `spotify_playlist` (a random song from it each time). `name` is only for showing.
- If Spotify or the internet fails when it is time, ring a bell instead. An alarm must never be silent.

| Call | Body | Answer |
|---|---|---|
| `GET /api/alarms` | | `{"alarms": [alarm, ...]}` |
| `POST /api/alarms` | an alarm without `id` | `201`, the alarm with its `id` |
| `PATCH /api/alarms/1` | `{"enabled": false}` or any fields | the whole alarm |
| `DELETE /api/alarms/1` | | `{"ok": true}` |

## Reminders

```json
{ "id": 1, "text": "Charge the robot batteries", "time": "20:00", "days": [], "date": "2026-12-31", "enabled": true }
```

`days` and `date` work like in alarms. Jarvis says the `text` out loud.

| Call | Body | Answer |
|---|---|---|
| `GET /api/reminders` | | `{"reminders": [reminder, ...]}` |
| `POST /api/reminders` | a reminder without `id` | `201`, the reminder with its `id` |
| `PATCH /api/reminders/1` | any fields | the whole reminder |
| `DELETE /api/reminders/1` | | `{"ok": true}` |

## Sounds

### GET /api/sounds

```json
{
  "bells": [ { "id": "sunrise", "name": "Sunrise" }, { "id": "glass", "name": "Glass bell" } ],
  "files": [ { "id": "rooster.mp3", "name": "Rooster", "seconds": 7 } ]
}
```

`files` are the sound files in one folder on the Pi. Only accept ids that are in this list. Never join an id from the page into a file path.

### POST /api/sounds/test

Plays up to 10 seconds on Jarvis's speaker, at that volume, without the slow start. A new test stops the one before. Answer right away, do not wait for the sound to end.

```json
{ "sound": { "type": "bell", "id": "glass", "name": "Glass bell" }, "volume": 60 }
```
```json
{ "ok": true, "seconds": 3 }
```

## Spotify

### GET /api/spotify/playlists

```json
{ "connected": true, "playlists": [ { "id": "p1", "name": "Morning Boost", "tracks": 48 } ] }
```

Not connected is still a `200`: `{"connected": false, "playlists": []}`. The two Spotify sounds then show "Connect Spotify first".

### GET /api/spotify/search?q=sunrise

Up to 30 songs.

```json
{ "connected": true, "tracks": [ { "id": "t1", "name": "Second Sunrise", "artist": "Mila Forte" } ] }
```

Spotify keys and tokens stay on the Pi and are never part of an answer.

## Music

What is playing on Jarvis through Spotify Connect, and simple controls. No voice control, playlists or search here.

### GET /api/music

Asked about every 2 s, only while the Music screen is open and visible. In between, the page moves the progress bar by itself.

```json
{
  "connected": true,
  "playing": true,
  "waiting": false,
  "track": {
    "title": "Toaster on the Moon",
    "artists": ["The Loose Cables"],
    "album": "Breakfast in Orbit",
    "url": "https://open.spotify.com/track/0000000000000000000000",
    "cover": "/api/music/cover/0123456789abcdef0123456789abcdef01234567",
    "duration_ms": 201000
  },
  "position_ms": 41000,
  "volume": 45,
  "can": ["pause", "next", "previous"]
}
```

- `connected: false` or `track: null`: the page shows: Open Spotify and choose "Jarvis" as the speaker.
- `waiting: true`: the page shows "Paused while you talk to Jarvis", and the bar stands still.
- `can`: which of `play`, `pause`, `next` and `previous` work now. The page turns off the others.
- `volume`: 0 to 100, or `null` when it is not known (the slider is off).
- `title`, `artists` and `album` are plain text, exactly as Spotify gives them.
- `url` is only used if it matches `^https://open\.spotify\.com/(track|episode)/[A-Za-z0-9]+$`.
- `cover` is only used if it matches `^/api/music/cover/[0-9a-f]{20,64}$`, or it is `null`.

### POST /api/music

One of these:

```json
{ "do": "play" }
{ "do": "pause" }
{ "do": "next" }
{ "do": "previous" }
{ "do": "volume", "volume": 60 }
```

It answers like `GET /api/music`, after up to about 1.5 s. The page sends one at a time, and sends the volume when the slider is let go.

| Status | When |
|---|---|
| 400 | Wrong button or volume |
| 401 | Not logged in |
| 409 | Nothing is playing on Jarvis. The page shows `message` |
| 503 | Jarvis is off |

### GET /api/music/cover/0123456789abcdef0123456789abcdef01234567

The cover as `image/jpeg`, with login. `404` if the song has changed. The page then shows a plain music icon.

### Spotify's display rules

The page follows them, so keep them when changing it: Spotify's logo unaltered (icon at least 21 px, one color because the background is not pure black), a link to the song with the text "Open Spotify", artwork never cropped or covered, whole titles, and a progress bar that cannot be moved.

## Settings

### GET /api/settings

```json
{ "follow_up": true, "got_it": true, "volume": 60, "save_chats": true }
```

- `follow_up`: after an answer he keeps listening for a moment, without his name.
- `got_it`: a short sound when a question goes to his brain.
- `volume`: Jarvis's own volume. Alarms have theirs.
- `save_chats`: when `false`, new talks are not written down anywhere, also not in summaries or logs. Old chats stay until they are deleted.

### PATCH /api/settings

```json
{ "volume": 70 }
```

Answers with all four settings.
