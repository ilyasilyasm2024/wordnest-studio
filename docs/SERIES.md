# Series rules: CEFR levels and the dictionary

The episodes form one complete course per language and level. Every episode covers one part of the dictionary, and the same words are in a WordNest deck, so each video teaches 3 words and sends viewers to the app for the rest of that part. `npm run verify` checks the rules marked ✔.

## 1. Series and levels

- **Main series: English** (`en`), levels **A1 → C2**, in three versions per episode: DE → EN, FR → EN and AR → EN (MSA).
- **Sub-series: German** (`de`) for Arabic speakers (Ausbildung in Germany), A1 → B1, carried by Flashy. It starts after English A1.
- **Now: A1 only** (user's decision, 2026-10-22).
- A level is finished when every part of its dictionary has an episode (`npm run coverage`).

## 2. The dictionary

### Official lists (which words belong to which level)

| Target | Source | Levels | File |
|---|---|---|---|
| English | **Oxford 3000 / 5000 by CEFR level**, Oxford Learner's Dictionaries (oxfordlearnersdictionaries.com, PDFs "The Oxford 3000/5000 by CEFR level") | A1–C1 (no C2 in this list) | `curriculum/en/official-A1.csv` (902 entries: term, part of speech, sense note) |
| German | **Goethe-Zertifikat Wortlisten**, Goethe-Institut (goethe.de: A1 "Start Deutsch 1", A2, B1) | A1–B1 | `curriculum/de/official-A1.csv` (681 headwords: term, plural / forms) |

- Extracted on 2026-10-22 from the official PDFs; only the headwords are kept, without the Goethe example sentences. **We start with A1 only**; other levels are added the same way when A1 is done.
- Both lists are © their publishers. We use them as the **syllabus** (which word at which level). Translations, emoji, examples and stories are ours. Don't publish the lists themselves (the repo stays private).
- ✔ Every dictionary word must be in the official list of its level. A phrase can point to its official headword with `head` (e.g. "thank you" → `thank`).

### Our dictionary (topics, translations, emoji)

- `curriculum/<target>/<LEVEL>.csv`, one file per level, e.g. `curriculum/en/A1.csv`:

  ```csv
  term,head,image,topic,de,fr,ar,notes
  hello,,,greetings,Hallo,Bonjour,مرحبًا,
  thank you,thank,,greetings,Danke,Merci,شكرًا,
  ```

  - `term`: the word or phrase being learned. `head`: the official headword when `term` differs. `image`: the gallery picture (empty = the word itself as file name, docs/IMAGES.md). `topic`: an id from `topics.csv`.
  - `de`, `fr`, `ar`: the translation for each viewer language, exactly as it appears on the card (✔).
  - Optional: `notes`, `example`, `example_de`, `example_fr`, `example_ar`. They go into the app deck.
- `curriculum/<target>/topics.csv` lists the topics **in teaching order**, with their names per language (`id,de,fr,ar`).
- English A1 (done 2026-10-22): all 902 official words in 20 topics → 56 parts: greetings, people, numbers, time, food, travel, city, home, body, clothes (with colours), shopping, school, work, freetime, nature, tech, feelings, describing, actions, smallwords. Translations (`de`, `fr`, `ar`) are still empty except for the ep01 words.
- **Parts**: within a topic, every 20 words (in file order) make one part. **One part = one episode.** For example, 600 A1 words make about 30 A1 episodes.
- When the user adds or changes the dictionary, run `npm run coverage` and `npm run verify`.
- `npm run coverage` also shows how many official words are not in our dictionary yet. The goal is 100% of the official A1 list.

## 3. One episode

- It has an id of the form `<level>-<NN>-<viewer>-<target>`, e.g. `a1-02-fr-en` (✔). `NN` counts episodes inside one level and target. All language versions share the `NN`.
- Fields: `"level": "A1"`, `"topic": "greetings"`, `"part": 1`, `"lang"` (the viewer language) (✔).
- It **teaches exactly 3 words** on cards, all from its own topic (✔); `"part"` names the part most of them come from. Pick the 3 words of the part that are most useful and easiest to draw or act out.
- **Each card shows the word's own picture** from the gallery (`"image"`): Microsoft Fluent Emoji 3D only, one style for everything (✔). See docs/IMAGES.md. A word with no gallery picture is taught on a text-only card (no `"image"`), user's decision 2026-11-08 (✔).
- Joke cards ("Hamburger") are marked `"gag": true` and don't count.
- **A word is taught only once in a series** (✔). Later episodes may reuse it in dialogue, as a callback or a gag, but not on a new card.
- **A part can have several episodes** (user's decision 2026-11-07: the greetings topic is taught completely, 3 new words per episode, ~7 episodes). Whether every topic gets full coverage is decided topic by topic. Parts follow the topic order of `topics.csv`.
- All language versions teach the same words (✔). They also share the shots and staging.
- The badge names the level: "Englisch A1 · Folge 2", "Anglais A1 · Épisode 2", "الإنجليزية A1 · الحلقة 2" (✔).
- Length 30–45 s (Arabic up to 50 s). The hook comes in the first 2 seconds. It ends on the end screen.

## 4. How the level shapes the episode

| Level | Cards | What the birds say in the target language | Story arc (Wordy's dream: travel, study, work abroad) |
|---|---|---|---|
| A1 | single words, set phrases (hello, thank you) | single words and very short phrases | **Trip to London**: airport, hotel, food, directions |
| A2 | everyday words, short phrases | short sentences | **Living abroad**: flat, shopping, doctor, new friends |
| B1 | phrasal verbs, common idioms, with an example | sentences in context | **Studying abroad**: university, exams, roommates |
| B2 | nuances, false friends (DE "become" ≠ "bekommen") | natural dialogue | **Working abroad**: job interview, colleagues, emails |
| C1 | idioms, register (formal vs casual) | fast, idiomatic | **Career and culture**: presentations, small talk, humour |
| C2 | subtle meaning, wordplay | native-like | **Wordy teaches** the new birds: the series comes full circle |

- The viewer's language carries the story; the target language is only what is being taught. From B1 on, a line can be fully in the target language with a subtitle.
- The first episode of a level opens its arc, and the last one closes it with a cliffhanger into the next level.
- Running gags across the whole series:
  - Wordy's "Hamburger";
  - Flashy answers too fast and wrong;
  - Chirpy wakes up at the worst moment;
  - Voky corrects everybody;
  - Nesty facepalms.

## 5. Promoting the app

- Every part is also a WordNest deck section. `npm run deck -- en A1 de` writes `out/decks/en-a1-de.csv` in the app's import format (term, translation, example, example translation, notes, tags), with tags like "Begrüßung, Teil 1".
- The end screen points to the part, for example "Begrüßung · Teil 1: alle Wörter in WordNest". It must be true: **an episode is published only when its deck is in the app** and the app is public on Google Play.
- One TikTok account per viewer language (`@wordnest.de`, `.fr`, `.ar`), and one playlist per level ("Englisch A1").
- Caption template:
  - hook line;
  - the 3 words;
  - "Level A1 · Teil N";
  - link in bio;
  - hashtags in the viewer's language.

## 6. Making the next episode

1. Run `npm run coverage -- en A1`, and take the next part.
2. Write the scenario in the viewer's language: the 3 card words, the gag, the running gag, and the arc beat. **Get it approved.**
3. Write `episodes/<level>-<NN>-{de,fr,ar}-en.json` with the same staging, then add the ids to `src/episodes.ts`.
4. Run `npm run verify`, then render all versions (`npm run render -- <id>`) and review them.
5. Run `npm run deck -- en <LEVEL> <lang>` and check the deck is in the app before anything is published.
