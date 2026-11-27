# Word pictures (the gallery)

Every word we teach is shown with **its own picture**, and **all pictures share one style**: **Microsoft Fluent Emoji 3D**. Never mix in other emoji fonts, our own drawings or images from the web. The same picture serves every language of the app: the apple is `apple.png`, whether the card says "apple", "Apfel" or "تفاحة".

## Source and license

- Microsoft Fluent Emoji, 3D style, from https://github.com/microsoft/fluentui-emoji. It is under the **MIT license** (checked on 2026-10-22), so commercial use in videos and in the app is allowed. Keep `public/gallery/LICENSE-fluent-emoji.txt` with the pictures, and credit "Emoji: Microsoft Fluent Emoji (MIT)" in the app's about/licenses screen.
- Not in the open set: trademarks (Windows, Xbox, Clippy), game emoji and flags. Don't look for them elsewhere.
- The user rejected Claude-drawn SVGs (2026-10-22). Google Noto Animated has only 881 emoji, few objects, and its license could not be confirmed, so it is not used.

## Where they live

- `curriculum/pictures.csv` (in git): `id,fluent,note`. `id` is the picture name; `fluent` is the Fluent asset folder name (as in the repo's `assets/`).
- `curriculum/compose.csv` (in git): `id,layout,pieces,note`. These are **composed pictures** made only of Fluent pieces, for words with no single emoji. `tools/compose.py` (Pillow) builds them.
- `npm run gallery` does everything:
  - downloads the Fluent files to `.cache/fluent/`;
  - copies the single pictures and composes the others into `public/gallery/<id>.png` (git-ignored, like the voices);
  - writes `public/gallery/index.html`, with all pictures by topic and the words that still have none.
- **The picture name is the word it shows**: the English word, lower case, with `-` instead of spaces. Examples: `apple`, `ice-cream`, `thank-you`, `t-shirt`. When a word has two meanings, add the sense: `second-time` (the unit) vs `second` (2nd).
- The dictionary's `image` column overrides the name when needed, e.g. a German word that shows the same thing (`der Apfel` → `apple`). When it is empty, the name comes from the English term (`imageId` in `tools/curriculum.mjs`).
- People and hands use the default (yellow) skin tone, so every picture looks the same.

## Rules for choosing a picture

- **One clear idea**, recognisable on a phone at card size. When nothing fits well, leave the word without a picture rather than pick a confusing one.
- **No text in the picture** ("SOON", "END", "BACK", "24H"…), so it works in every language. Digits are fine for the numbers topic.
- Two words may share a picture only when they mean the same thing (`hi` / `hello` style synonyms, `bike` / `bicycle`). Avoid it for different words.
- Pictures move in the videos: Remotion animates them (pop, bounce, wobble), so we need no animated source files.
- ✔ `npm run verify` fails if an episode card has no `"image"`, or if `public/gallery/<image>.png` is missing.

## Composed pictures (`curriculum/compose.csv`)

Layouts, so composed pictures always look alike:

| Layout | Use | Example |
|---|---|---|
| `row` | pieces side by side | eleven = 1 1, and = apple ➕ banana, tomorrow = calendar ➡️ |
| `badge` | a picture with small signs at the bottom right | Monday = calendar + 1, who = person + ❓, not = apple + 🚫 |
| `pair` / `trio` | things together | similar = red + green apple, family = man + woman + child |
| `in`, `on`, `under`, `above`, `below`, `behind`, `front`, `between`, `next`, `near`, `far` | where one thing is compared with another | under = cat under a chair |
| `this` / `that` | a hand points at something close or far | |
| `gridN` | N copies | many = 9 apples, few = 2 |
| `freqN` | N ticks of 5 | always = 5, usually = 4, often = 3, sometimes = 2, never = 0 |

- Conventions: days are numbered 1–7 from Monday and months 1–12. In `badge`, the small signs read right to left in the CSV, so `December = Calendar + Keycap 2 + Keycap 1` shows "1 2".
- Look at the result in the gallery. If a composition is unclear (e.g. brother vs son with the same faces), delete it: no picture is better than a misleading one.

## Words without a picture

English A1 has 744 / 902 words with a picture (2026-10-22). The 158 left have no clear picture, for example:
- articles, possessives and pronouns (`a`, `the`, `my`, `he`);
- linking words (`however`, `because`, `if`);
- modal verbs (`would`, `must`);
- relations (`brother`, `aunt`, `cousin`);
- text words (`sentence`, `paragraph`);
- abstract verbs (`be`, `let`, `mean`).

Teach them with **the birds acting them out** in the scene, the word on the card with no picture, or an example sentence. Never fill the gap with another emoji set or a picture from the web.
