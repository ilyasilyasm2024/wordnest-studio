# Episode script format

The file is `episodes/<id>.json`, and the id is `<level>-<NN>-<from>-<to>`, for example `a1-01-de-en`, `a1-01-fr-en` or `a1-01-ar-en` (series rules: docs/SERIES.md). Each language version of an episode is its own file, with the same shots and translated texts.

```jsonc
{
  "title": "Wordy fliegt nach London",
  "lang": "de", "level": "A1", "topic": "greetings", "part": 1,   // see docs/SERIES.md
  "badge": "Englisch A1 · Folge 1",          // pill at the top left
  "cast": ["nesty", "wordy"],                 // birds on the branch from the start
  "voices": {
    "nesty": { "engine": "azure", "voice": "fr-FR-Marc:MAI-Voice-2", "style": "happy", "cartoon": 1.12, "tempo": 1.2, "maxPause": 0.28 },
    "en":    { "engine": "azure", "voice": "en-US-AnaNeural", "rate": "-5%" }   // reads the English word of a card
  },
  "names": { "nesty": "Nesty", "wordy": "Wordy" },                  // shown in subtitles
  "shots": [
    {
      "speaker": "wordy",
      "text": "Nesty! Nesty! Ich fliege nach London!",
      "hook": "Wordy fliegt nach London!",     // big text at the top (usually the first shot)
      "moods": { "wordy": "happy", "nesty": "neutral" },
      "wave": "wordy"                           // or "point": "nesty"
    },
    {
      "speaker": "nesty",
      "text": "Wenn du jemanden triffst, sagst du:",
      "card": { "en": "Hello", "tr": "Hallo", "image": "hello" },  // the word card (pops when it changes); tr = translation, image = public/gallery/hello.svg
      "say_en": "Hello!"                         // read by the "en" voice after the line
    },
    { "speaker": "flashy", "text": "Hamburger!", "enter": "flashy", "sfx": "whoosh" },   // see "Staging" below
    {
      "speaker": "nesty",
      "text": "… WordNest, Link in der Bio!",
      "end": true,                               // end screen
      "endText": { "line": "Englisch lernen mit Bildern", "badge": "gp-badge-de.png", "cta": "Kostenlos · Link in der Bio" }
    }
  ]
}
```

## Staging (scene, camera, birds)

Every field is optional; a script without them looks like the first pilot. `episodes/lab-toolkit.json` uses all of them (a test, never published). `npm run verify` rejects unknown names, and the lists live in `src/types.ts`.

| Field | Where | Values | What it does |
|---|---|---|---|
| `scene` | episode, shot | `studio` `sky` `park` `city` (London) `airport` `night` `classroom` `hotel` (lobby, desk with a bell) | background; on a shot it stays until another shot changes it |
| `transition` | shot with a new `scene` | `fade` (default) `wipe` `iris` `flash` `cut` | how the new background comes in |
| `pos` | episode, shot | `{ "wordy": "far-right" }`: `far-left` 200, `left` 290, `center` 540, `right` 790, `far-right` 880, or an x in px | where a bird stands; on a shot the bird hops over and stays there |
| `enter` | shot | `"flashy"` (slides in), `["voky", "chirpy"]`, or `{ "wordy": "fly" }` with `slide` `fly` `drop` `pop` | a bird comes on stage (at its `pos`, else `center`) |
| `exit` | shot | same forms, styles `slide` `fly` `pop` | the bird leaves after its line and is gone in later shots |
| `act` | shot (listeners: at the cue) | `{ "wordy": "jump" }`: `jump` (excited, during the whole line) `hop` `spin` `shake` (no) `nod` `tilt` (curious) `shiver` (scared) `dance` `faint` `flap` (hovers flapping) | body action for this shot |
| `react` | shot | `{ "nesty": "❗" }`, any emoji | pops above the bird's head for the shot |
| `camera` | shot | `wide` (default) `zoom` `close` `punch` (fast comic zoom) `shake` | eases from the previous shot's camera |
| `focus` | shot | a bird | who `zoom` / `close` / `punch` frame (default: the speaker) |
| `fx` | shot | `confetti` `hearts` `stars` `sparkles` `rain` | particles over the scene |
| `title` / `screen` | shot (app explainer, `"format": "landscape"` or `"portrait"`) | `"title": "Toutes les langues"`, `"screen": { "video": "trailer/fr-flash.mp4" }` or `{ "image": "…" }` | the feature title at the top left and what the phone at the right shows; both stay until a later shot changes them. A video plays from its start when it appears: cut one clip per screen and repeat its last frame (`tpad=stop_mode=clone`) so it holds. In a portrait title, `*word*` is drawn in yellow |
| `logo` | episode (ads) | `true` | the WordNest logo and name at the top left from the first frame |
| `phone` | shot (trailers) | `{ "image": "trailer/notif-settings.png" }` (a file in `public/`) | a screen of the app in a phone frame, where the card goes; move the birds to `far-left` / `far-right` |
| `notif` | shot (trailers) | `{ "title": "Hello", "text": "Bonjour" }` | a WordNest word notification (💡 title · maintenant, text under it) slides down at the top, with the `notif` sound |
| `holds` | episode (notification shorts) | `"holds": "wordy"` | the bird holds a phone in every shot; each `notif` vibrates it and comes out of it as a big lock-screen close-up (src/stage/phone.tsx), the earlier notifs piled under the new one (max 3, count chip), instead of the top banner |
| `showPhone` / `clock` / `offline` | shot (with `holds`) | `"showPhone": true`, `"clock": "8:20"`, `"offline": true` | keep the close-up without a new notif; the lock-screen time and airplane mode (both stay until changed) |
| `app` | shot (with `holds`) | `{ "screen": "deck", "text": "à l'aéroport", "words": [["passport", "le passeport"]], "reveal": true, "tap": "generate" }` | a redrawn WordNest screen in the big phone (AI shorts): `deck` (Créer un paquet avec l'IA), `add` (Ajouter des mots avec l'IA: `deck`, `avoiding`), `card` (Nouvelle carte with the ✨ buttons: `suggestion`, `used`, `translation`, `example`). `typing` types `text`, `reveal` pops the words in, `tap` (+ `tapAt` s) presses a button with a tap sound, `removed` crosses words out, `saved` shows a green toast. Picture & sharing shorts (src/stage/shareScreens.tsx): `picture` (card editor picture row: `picture`, tap `google` / `useImage`), `images` (Google Images redrawn: `grid` of gallery words or `emoji:…`, `picked`, tap `pick`), `share` (tap `pdf` / `csv`), `pdf` (`deck`, `words` as `[en, fr, picture]`), `import` (`file`, `words`, `count`, tap `import`), `decks` (`decks`: `{ name, count, fresh }`), `chat` (`text` = contact, `avatar`, `messages`: `{ from, me, text, file, arrive }`). See `AppState` in src/stage/phone.tsx |
| `sfx` / `sfxEnd` | shot | `dun` `whoosh` `boing` `pop` `ding` `fail` `flap` `zip` `tap`, one or a list | sound at the shot start / at the end of the line (see also `sfxCue` below) |

Automatic, no field needed: birds breathe, stretch while they talk, bounce a little on each word, look at the speaker (or up at a new card), cast a shadow that shrinks when they jump, and face the middle of the branch.

## Timing and sync

The speaker acts with its line. **The other birds react at the cue**: their `act`, `react` and new `moods` wait until the speaker has finished (or until the word given in `at`), and the shot holds a short beat so the reaction is seen. This is what makes a gag land.

| Field | Values | What it does |
|---|---|---|
| `at` | a word of the line (`"Vogel"`), or seconds after the line starts | when the others react, instead of after the line |
| `beat` | seconds, default 0.6 when someone reacts (0 with `at`) | hold after the cue |
| `pause` | seconds | silence before the line (comic timing) |
| `interrupt` | a word of the previous line, or seconds before its end | cuts the previous line right there and jumps in |
| `voice` | `{ "style": "excited", "rate": "+20%", "prosodyPitch": "+15%" }` | voice settings for this line only (styles only on voices that list them) |
| `sfxCue` | like `sfx` | sound at the cue, e.g. `"dun"` exactly when the others are shocked |
| `sound` (episode) | `"synth"` to turn off | default: Kenney CC0 recordings for tap, pop, card, ding, fail, dun (`public/audio/sfx-kenney/`, `tools/get-kenney.sh`) |
| `music` (episode) | `"plucks"` for the old one | default: kids-show loop (marimba, bass, shaker, claps) |
| `comic` (episode) | `false` to turn off | default on: cartoon effects from the staging (focus lines on `punch`, "?!" + sweat drop on a new `shocked`, dizzy stars on `faint`, "HA" on `laugh`, "?" on `think`, sparkles on jumps), `src/stage/comic.tsx` |
| `autoSfx` (episode) | `false` to turn off | sounds made by the motion itself: tap / boing on landings, flap + whoosh for flying, zip for spin, a sad trombone for faint, pop for emoji and cards. They play on the exact frame (`src/stage/sound.tsx`) |

- Subtitles highlight the word being said (word timings from Azure).
- The beak follows Azure visemes (open on "a", closed on "m/b/p").

```jsonc
{ "speaker": "nesty", "text": "Wordy. Du bist ein Vogel.", "at": "Vogel", "sfxCue": "dun", "moods": { "wordy": "shocked" }, "react": { "wordy": "❗" } },
{ "speaker": "flashy", "text": "Hamburger!", "interrupt": "fliegen", "enter": { "flashy": "drop" } }
```

```jsonc
{ "speaker": "wordy", "text": "Ich bin da!", "enter": { "wordy": "fly" }, "sfx": ["whoosh", "flap"] },
{ "speaker": "wordy", "text": "London!", "act": { "wordy": "jump" }, "fx": "confetti", "sfx": "boing" },
{ "speaker": "nesty", "text": "Zum Flughafen!", "scene": "airport", "transition": "wipe" },
{ "speaker": "nesty", "text": "Du bist ein Vogel.", "camera": "punch", "sfx": "dun", "react": { "wordy": "❗" } },
{ "speaker": "flashy", "text": "Tschüss!", "exit": { "flashy": "fly" }, "sfxEnd": "whoosh" }
```

## Voice options

Every voice is Azure (`"engine": "azure"`), see docs/CONTEXT.md → Voices.

| Option | What it does |
|---|---|
| `voice` | Azure voice name, e.g. `de-DE-GiselaNeural` |
| `style` | SSML speaking style, e.g. `cheerful` (only voices that list it) |
| `rate` / `prosodyPitch` | SSML values like `"+10%"` |
| `pitch` | resample: higher and faster |
| `cartoon` | higher pitch at the same speed |
| `tempo` | faster at the same pitch (house style: 1.2) |
| `maxPause` | seconds: longer silences inside a line are cut down to this (house style: 0.28) |
| `model`, `length` | Piper only (no longer used): a file in `voices/`, above 1 is slower |

## Notes

- The card field `tr` is the translation line, in the viewer's language; it must match the dictionary. A joke card that teaches nothing gets `"gag": true`.
- `"lang"` (episode): the language of the texts. `"ar"` lays the hook, subtitles and badge out right to left (Noto Sans Arabic).
- Language versions keep the same shots and staging; only the texts, names, voices, `at` / `interrupt` words and the end screen change.
- Timing is automatic. Each shot lasts as long as its line, plus the English word, plus a short pause (0.75 s with an `exit`, so the bird can leave, and a beat when someone reacts). The end shot holds 1.6 s more.
- Write the text the way it should sound, the way a kid talks (house style: docs/CONTEXT.md → "The house style"). "…" is a pause.
- MAI voices: one emotion per line in `"voice": { "style": … }`. Don't start a line with a stretched word under `excited` ("Neeesty!"): MAI skips half of it.
- MAI clips are listened to (speech-to-text) and remade when words are missing; the script line prints `listen check …: N% heard`. English words in a French line are not understood by the French recognizer, so a low score there is normal.
- French: put a no-break space (U+00A0) before `! ? : ; »` and after `«`. Subtitles and timings split words on normal spaces only.
- `badge` on the end screen must be an official Google Play badge in `public/brand/`, in the episode's language.
