# Progress

Newest at the top.

## 2026-11-21: "Le corps" a1-112 … a1-118 and "Les vêtements" a1-119 … a1-127 (in progress, 5 by 5)

- The user: keep going 5 episodes at a time until A1 is done (render, kits, commit per batch). The Azure key had expired (401); the user renewed it.
- Body story: Wordy draws Nesty, birds have no hands or teeth, the dance, a hurt foot, the doctor, the hospital. Scripts: `out/gen-body-a1.py`. Left for later: fat.
- Clothes story: Wordy's fashion show (wardrobe, Flashy's hamburger T-shirt, winter look, shoes for bird feet, the rain, the colours, the big show). Scripts: `out/gen-clothes-a1.py`. Left for later: blonde.
- Done: a1-112 (body, head, face), a1-113 (eye, ear, nose), a1-114 (mouth, tooth, hair), a1-115 (arm, hand, leg), a1-116 (foot, back, tall), a1-117 (sick, doctor, nurse), a1-118 (hospital, health, healthy), a1-119 (clothes, shirt, trousers), a1-120 (T-shirt, jeans, wear), a1-121 (dress, skirt, style), a1-122 (sweater, coat, hat), a1-123 (jacket, shoe, boot), a1-124 (umbrella, colour, red), a1-125 (blue, green, yellow), a1-126 (black, white, brown), a1-127 (grey, pink, purple).
- Shopping story (a1-128 … a1-135): Mamie's birthday present (piggy bank, supermarket, Flashy's market stall, the gold watch, the café bill in dollars, the free portrait). Scripts: `out/gen-shopping-a1.py`. Left for later: poor. The `city` scene shows Big Ben, so it is not used for shops at home. Done: a1-128 (shopping, money, shop), a1-129 (supermarket, product, price), a1-130 (market, sell, cost), a1-131 (customer, euro, cent), a1-132 (buy, expensive, card), a1-133 (pay, bill, dollar), a1-134 (pound, spend, cheap), a1-135 (free, bag, rich).
- School story (a1-136 … a1-162): Wordy at English school, Nesty is the teacher. Done: a1-136 (school, pen, desk), a1-137 (teacher, student, class), a1-138 (classroom, book, pencil), a1-139 (lesson, paper, page), a1-140 (course, word, dictionary), a1-141 (homework, exercise, write), a1-142 (language, letter, spelling), a1-143 (sentence, writing, read), a1-144 (question, example, answer), a1-145 (test, mistake, correct), a1-146 (exam, easy, wrong), a1-147 (difficult, practise, practice), a1-148 (note, list, title), a1-149 (text, paragraph, reading), a1-150 (topic, subject, idea). Paused at a1-150 (user); a1-151 … a1-231 are scripted, not rendered. In the classroom scene a hook longer than ~21 characters runs off the blackboard: keep them short.
- Written, not rendered yet: school a1-136 … a1-162 (`out/gen-school-a1.py`, left for later: form, situation), work a1-163 … a1-169 and freetime a1-170 … a1-184 (`out/gen-work-a1.py`, left for later: design, swimming, interest, sound).
- Skirt had the Fluent kimono: now composed from the lower half of the Fluent dress (new `lower` layout in tools/compose.py).

## 2026-11-10: Thumbnails for the marketing shorts

- `npm run short-thumbs [id…]` (src/ShortThumb.tsx, compositions `short-thumb` / `short-cover`): YouTube thumbnail 1280×720 and vertical cover 1080×1920 per notif / AI short, next to its MP4. Same look as the episode thumbnails, plus Wordy's phone with the short's notifications or AI screen. Data is in src/ShortThumb.tsx, not in marketing/youtube-fr.json (the episode chat owns that file).

## 2026-11-10: YouTube thumbnails for the store trailers (trailer-thumb)

- The user asked for thumbnails that promise "learn languages", not one language.
- New composition `trailer-thumb` (`src/TrailerThumb.tsx`, 1280×720, prop `lang`: fr / de / ar / en), in the episode thumbnails' style: sunburst, big outlined text ("Apprends les langues !", "Sprachen lernen!", "تعلّم اللغات!", "Learn languages!"), a "with pictures" pill, four flag cards (🇬🇧 🇫🇷 🇩🇪 🇪🇸), Nesty and Wordy, the WordNest badge with "free".
- Render: `npx remotion still trailer-thumb out/trailer-thumb-de.png --props='{"lang":"de"}'`. Copied to `~/Desktop/wordnest-store/<LANG>/WordNest-trailer-thumbnail-<LANG>.png`.

## 2026-11-10: Voiced store trailers in German, Arabic and English (16:9)

- What the user asked: the voiced 16:9 store trailer (`trailer-04-store-fr-16x9`, `~/Desktop/wordnest-store/WordNest-bande-annonce-16x9-AVEC-SON.mp4`) in the same format for three more app languages, with the app on screen in the same language as the voices.
- New app recordings on the emulator (1.3.3), one fresh install per language, in `~/Desktop/wordnest-store/clips-{de,ar,en}/` (scripts in `~/Desktop/wordnest-store/emu/`):
  - DE: German app, English → German decks;
  - AR: Arabic app (right to left), English → Arabic decks;
  - EN: English app, German → English decks (people who learn German).
- Clips cut into `public/store-{de,ar,en}/` (git-ignored, 540×960, last frame held to 25 s). The stats clips start when the Statistics tab opens.
- Scripts `trailer-05-store-de-16x9`, `trailer-06-store-ar-16x9`, `trailer-07-store-en-16x9`: same shots, moods and staging as the FR one; each line talks about the words that are really on screen (die Kleider, flat / apartment, animal, cucumber / AI deck "kitchen", cheese / onion / das Gericht, 89 % / 87 %).
- Voices: DE Klaus / Mia MAI, EN `en-US-Ethan` / `en-US-Olivia` MAI, AR `ar-SA-HamedNeural` / `ar-SA-ZariyahNeural` (Azure has no Arabic MAI voice, so no emotions there).
- Lines checked with speech-to-text one by one. MAI dropped the first words of a line again ("Easy, …", "Das ist leicht: …", "Look! …") and the English voice dropped German words ("die Banane"): those lines were rewritten. The German voice read "clothes" like "Klo", so that word was taken out.
- `src/Explainer.tsx`: titles and lines use `dir="rtl"` when `lang` is `ar`. Before, Arabic words were laid out left to right word by word.
- Official English Google Play badge `public/brand/gp-badge-en.png` (same Google source as the FR one, checked with `cmp`).
- Delivered like the FR one (video stream copied, audio AAC 44.1 kHz 192 kb/s, faststart): `~/Desktop/wordnest-store/WordNest-trailer-16x9-{DE,AR,EN}.mp4`, 75–78 s.

## 2026-11-10: Five picture & sharing shorts

- `photo-01-google-fr`, `photo-02-mots-difficiles-fr` (a picture from Google Images on a card), `share-01-pdf-fr` (Partager en PDF), `share-02-csv-fr` (Exporter en CSV → Importer), `share-03-classe-fr` (one deck for the whole class), 24–33 s, in `wordnest-episodes/marketing-share-shorts/` with their text kits (`<id>.txt`). Waiting for review.
- New app screens in `src/stage/shareScreens.tsx`: picture row, Google Images (redrawn with our own pictures), share, PDF, import, decks, chat.
- MAI shouting a word in CAPS ("UMBRELLA !") gave an 8 s scream: say such words in normal case. The MAI-Voice-2.1 voices (Voky, Chirpy) refuse styles like "sleepy" or "joyful": Voky only `educational`, Chirpy none.

## 2026-11-10: "La maison" a1-102 … a1-111 (done)

- Story: Wordy moves into his own flat (visits, the trumpet neighbour upstairs, furniture, first night, Flashy in the shower, cleaning, Chirpy in a moving box, the party where Mamie gets a key). Scripts: `out/gen-home-a1.py`. Left for later: floor.
- Done: a1-102 (home, address, room), a1-103 (house, garden, door), a1-104 (flat, window, wall), a1-105 (apartment, upstairs, downstairs), a1-106 (kitchen, table, chair), a1-107 (bedroom, sleep, wake), a1-108 (bathroom, shower, toilet), a1-109 (wash, bath, clean), a1-110 (box, dirty, bed), a1-111 (live, light, key).

## 2026-11-10: "La ville et les lieux" a1-90 … a1-101 (done)

- Story: Mamie's treasure hunt through her town, clue after clue; the treasure is up in a tree (an album of the world trip). Scripts: `out/gen-city-a1.py`. Left for later in this topic: bar, away (38 words, 12 episodes).
- Episode ids may have 3 digits from a1-100 on (`tools/curriculum.mjs`).
- Done: a1-90 (city, town, village), a1-91 (capital, centre, building), a1-92 (street, way, bank), a1-93 (place, park, police), a1-94 (road, post, cafe), a1-95 (restaurant, cinema, theatre), a1-96 (museum, library, outside), a1-97 (north, south, east), a1-98 (west, left, right), a1-99 (area, front, there), a1-100 (here, far, near), a1-101 (next to, up, down).

## 2026-11-09: Five AI shorts, text kits for the notification shorts

- Title / description / hashtags / tags / TikTok caption per notification short (`wordnest-episodes/marketing-notif-shorts/<id>.txt`).
- 5 AI shorts (`ai-01` … `ai-05`, 26–34 s) in `wordnest-episodes/marketing-ai-shorts/` with their text kits. New `app` field: redrawn WordNest AI screens (deck, add words, card editor ✨) with typing, words popping in, finger taps and sounds. Waiting for review.

## 2026-11-09: "Voyages et transports" a1-78 … a1-89 (done)

- Story: Wordy's channel wins a trip around the world (passport, plane, train, taxi, bike, boat), then home to Mamie. Scripts: `out/gen-travel-a1.py`. Words sharing a picture (travel/trip, bicycle/bike, airport/leave, arrive/flight) are in different episodes.
- Done: a1-78 (travel, journey, holiday), a1-79 (trip, vacation, tourist), a1-80 (passport, ticket, map), a1-81 (airport, plane, flight), a1-82 (fly, country, visitor), a1-83 (arrive, station, train), a1-84 (bus, taxi, car), a1-85 (traffic, driver, drive), a1-86 (bicycle, ride, fast), a1-87 (hotel, leave, boat), a1-88 (world, kilometre, mile), a1-89 (bike, visit, slow).

## 2026-11-09: "Nourriture et boissons" a1-60 … a1-77 (done)

- Story: Flashy's challenge, one week without hamburgers; everybody helps him try other food, and in a1-77 he invents a vegetable hamburger. Scripts: `out/gen-food-a1.py`. Beer and wine are taught as "pour les grands" (a1-74).
- Done: a1-60 (food, hungry, eat), a1-61 (fruit, apple, banana), a1-62 (water, orange, juice), a1-63 (vegetable, carrot, tomato), a1-64 (onion, salad, potato), a1-65 (breakfast, bread, butter), a1-66 (egg, milk, cheese), a1-67 (lunch, sandwich, soup), a1-68 (meat, chicken, fish), a1-69 (cooking, rice, dish), a1-70 (menu, order, cook), a1-71 (dinner, meal, pizza), a1-72 (drink, bottle, glass), a1-73 (tea, cup, coffee), a1-74 (thirsty, beer, wine), a1-75 (cake, chocolate, sugar), a1-76 (ice cream, cream, diet), a1-77 (salt, pepper, delicious). Back home: no more "city" (Big Ben) scenes.

## 2026-11-09: "Le temps et le calendrier" a1-38 … a1-59 (done)

- The user: keep going batch after batch until A1 is done, a commit per batch. Scripts written with `out/gen-time-a1.py` (scratch; shared helpers in `out/genlib.py`), batches run with `out/batch.py` (render + review of low listen checks, kits, commit of this chat's files only).
- Story: the end of the London trip (Big Ben, the Thames boat, the last Sunday), the flight home, then Wordy's year (months, seasons).
- Left for later: "second (time)" (the checker keys cards by the English word, "Second" is taught in a1-32) and "period".
- Done: a1-38 (day, week, month), a1-39 (year, century, past), a1-40 (morning, afternoon, evening), a1-41 (night, midnight, tonight), a1-42 (yesterday, today, tomorrow), a1-43 (now, soon, later), a1-44 (early, late, ago), a1-45 (always, never, sometimes), a1-46 (usually, often, once), a1-47 (weekend, then, twice), a1-48 (Monday, Tuesday, Wednesday), a1-49 (Thursday, Friday, Saturday), a1-50 (Sunday, last, date), a1-51 (January, February, March), a1-52 (April, May, June), a1-53 (July, August, September), a1-54 (October, November, December), a1-55 (spring, summer, autumn), a1-56 (winter, next, future), a1-57 (beginning, end, final), a1-58 (routine, until, present), a1-59 (before, during, after).
- Airport scene: the runway dashes moved below the subtitles (they crossed the text).

## 2026-11-09: a1-35 … a1-37: numbers done, time begins (third batch of 3)

- a1-35 (pair, piece, metre) closes "Les nombres". The topic "time" starts: a1-36 (time, clock, o'clock: Wordy wakes Nesty at the hotel for the Big Ben bus), a1-37 (hour, minute, moment: waiting for the bus, Flashy misses it for a hamburger). YouTube topic "Le temps".
- "second (time)" can't be taught yet: the checker keys cards by the English word, and "Second" is taught in a1-32. a1-37 teaches "moment" instead.
- `src/Pin.tsx`: picture names drop apostrophes ("o'clock" → `oclock.png`).

## 2026-11-09: Five notification shorts

- The user asked for 5 marketing shorts focused only on word notifications, as Wordy & Nesty dialogues. New: Wordy holds a phone (`holds`), each `notif` buzzes it and opens a big lock-screen close-up with the real WordNest notification style, older words piled under it (`showPhone`, `clock`, `offline`; src/stage/phone.tsx).
- `notif-01` … `notif-05` scripted, voiced and rendered to `wordnest-episodes/marketing-notif-shorts/` (24–34 s). Waiting for review.

## 2026-11-09: a1-32 … a1-34 (second batch of 3)

- a1-32 (first, second, third: the race, filmed for Wordy's channel), a1-33 (fourth, fifth, number: after the race, the hotel lift again), a1-34 (half, quarter, part: a pizza to celebrate the race). Openings rewritten so each episode follows the one before.
- a1-33: Nesty now says "le nombre sur la porte" (the dictionary's translation), not "le numéro".
- Pin headlines must stay short (one line): "1er, 2e, 3e".

## 2026-11-09: Les nombres a1-29 … a1-31 (first batch of 3)

- New way of working (user): episodes in batches of 3 that follow on from each other, each with its YouTube kit and social kit (pin + Instagram post), then stop for the user's check. This chat only does episodes; another chat does marketing.
- a1-29 (forty, fifty, sixty: the tower), a1-30 (seventy, eighty, ninety: Mamie's birthday), a1-31 (hundred, thousand, million: Wordy's channel, Mamie is the first subscriber).
- MAI dropped "Thousand" and "Ninety" at the start of Wordy's / Flashy's lines (the listen check caught it): those lines now start with a French word; the card's "en" voice still reads the English word.
- Hooks get a dark outline (`src/Episode.tsx`): "Quel âge a Mamie ?" was hard to read over the moon.

## 2026-11-08: Pinterest pins and Instagram posts (npm run social)

- `src/Pin.tsx` (compositions `pin` 1000×1500 and `post` 1080×1350): logo, topic headline, the three words with pictures and translations, Wordy or Nesty (odd / even episodes) asking "Tu les connais déjà ?", a yellow call to action.
- `tools/social.mjs`: both images and the texts (pin title, description, Play link with `utm_source=pinterest`, Instagram caption with "lien en bio" and hashtags) for a1-01 … a1-28. Each episode has a `pin` headline in `marketing/youtube-fr.json`.
- The user's rule: every pin comes with an Instagram post.
- Also: `trailer-04-store-fr-16x9`, the voiced store trailer in 16:9 for YouTube / Play (the other session's 16:9 trailer had no audio track).

## 2026-11-08: YouTube (16:9) version of the silent trailer (yt-trailer-fr)

- What the user asked: a normal YouTube video, not a short. The app is in the middle, with Nesty on one side and Wordy on the other.
- `src/ReelTrailer.tsx` has two layouts (`layout: 'reel' | 'wide'`, given through a context):
  - `reel-trailer-fr` stays 1080×1920;
  - `yt-trailer-fr` is 1920×1080: the title on one line, the phone in the center, Nesty on the left facing right, Wordy on the right facing left, and both birds on the side cards.
- Render: `npx remotion render yt-trailer-fr wordnest-episodes/trailers/yt-trailer-fr.mp4` (56 s). Copied to `~/Desktop/wordnest-store/trailer-fr-youtube.mp4`.

## 2026-11-08: Silent reel trailer with the birds beside the phone (reel-trailer-fr)

- What the user asked: the silent store trailer (`~/Desktop/wordnest-store/trailer-fr.mp4`, same 7 clips, same titles), with Nesty and Wordy on the left and the phone on the right.
- New composition: `reel-trailer-fr` (`src/ReelTrailer.tsx`), 56 s, 1080×1920, no voices and no music.
- On every shot:
  - the birds pop in, breathe and blink;
  - they say a short line in a bubble ("Un chat !", "Trop facile !", "Le concombre ?!");
  - Nesty points at the phone.
- Intro and end card show the logo. The end card has the official FR Google Play badge.
- Clips are in `public/trailer/reel/` (git-ignored), copied from `wordnest-store/clips-fr/`.
- Render with `npx remotion render reel-trailer-fr wordnest-episodes/trailers/reel-trailer-fr.mp4`. The video is copied to `~/Desktop/wordnest-store/trailer-fr-birds-reel.mp4`.
- Note: the first render overwrote `wordnest-store/trailer-fr-birds.mp4` (trailer-03). It was restored from `wordnest-episodes/trailer-03-store-fr.mp4`.

## 2026-11-08: Store trailer with Nesty & Wordy (trailer-03-store-fr)

- The user's silent store trailer (`~/Desktop/wordnest-store/trailer-fr.mp4`, same 7 clips) remade in Remotion with the birds explaining every feature in French: 64 s, 1080×1920, MAI voices, music, comic effects. Copied to `~/Desktop/wordnest-store/trailer-fr-birds.mp4`.
- `src/Explainer.tsx` has a portrait layout (`"format": "portrait"`): title at the top, phone in the middle, the spoken line under it, the birds at the bottom, vertical end screen. Clips cut into `public/store/` (git-ignored) from `wordnest-store/clips-fr/`.

## 2026-11-08: Les nombres a1-22 … a1-28, then stop at two weeks of stock

- Seven number episodes (30–39 s) with YouTube kits; scripts a1-29 … a1-35 written but not voiced / rendered: the user wants a two-week stock (28 episodes at 2 a day) and will say when to continue.
- `tools/voices.py`: speech-to-text now gives up after 30 s (a session that never ended blocked a1-28 for 10 minutes).
- Videos are published as "not made for kids".

## 2026-11-08: The app is public

- The user says WordNest is now public on Google Play and scheduled the Shorts (2 a day, 7:00 and 19:00). Advice given: check "made for kids" honestly, keep the episode order and a playlist, watch Analytics for the best hours, keep a stock of episodes (21 episodes last ~10 days).

## 2026-11-08: Les gens et la famille complete (a1-11 … a1-21)

- User's rule: when an episode is done, go straight to the next one, each with its YouTube kit. Eleven episodes made in one batch (32–42 s each) with thumbnails, covers and title / description / tags.
- Text-only cards (parent, brother, sister, son, daughter, aunt, uncle, cousin, teenager, adult) now center the word. Composed grandparent picture.
- All 42 people words are taught (a1-08 … a1-21). Waiting for review.

## 2026-11-08: a1-10-fr-en (boy, girl, child)

- "Wordy à l'école anglaise" (32 s, classroom) + its YouTube kit. The gallery picture of child is now "Children crossing": Fluent "Child" and "Boy" looked the same side by side. Waiting for review.

## 2026-11-08: YouTube upload kit for episodes 1–9

- `marketing/youtube-fr.json` + `src/Thumbnail.tsx` (compositions `thumb` 1280×720 and `cover` 1080×1920: sunburst in the episode color, two-line text, the words' pictures, the birds) + `npm run youtube` → thumbnails, covers and title / description / tags for a1-01 … a1-09 in `wordnest-episodes/youtube/`. Waiting for review.

## 2026-11-08: a1-09-fr-en (mum, dad, baby), text-only cards

- User's decision: words without a gallery picture are taught on text-only cards (no new pictures). `npm run verify` allows a card without `"image"` only when the word has no picture.
- `a1-09-fr-en` "Chirpy dort comme un bébé" (35 s, park). Waiting for review.

## 2026-11-08: Next topic: Les gens et la famille

- The user approved the ads and asked for the topic after greetings. Plan (42 words, ~14 episodes) in docs/CONTEXT.md; 10 words still need a picture.
- `a1-08-fr-en` "Wordy appelle sa famille" (40 s, night): family, mother, father. Waiting for review.

## 2026-11-08: Notification ad fixes

- Ad-01 and the explainer: Nesty names the intervals (2 min, 30 min, 1 h, 2 h) while the settings clip taps them in time; the user's wallpaper on the emulator so every phone screen has the same background; lines follow the words shown (name, nice).
- Privacy fix: the heads-up clip showed the user's notification shade (screen recorder, force-stop list) for a moment; re-cut from the original and checked frame by frame, both videos re-rendered and checked.
- Emulator helpers saved in `tools/emu/`. Waiting for review.

## 2026-11-07: Notifications first, and four YouTube ads

- The user's main point is word notifications outside the app. The explainer now opens on them (~25 s of 57 s): the real heads-up from the user's phone, the emulator lock screen, notification settings, the expanded shade; Leitner and one gag were cut.
- `wordnest-episodes/marketing/`: four ≤ 30 s landscape ads, one feature each, hook in the first 5 s, logo from the first frame (`"logo": true`), Google Play CTA. Ids `ad-…` pass verify without series rules.
- Fixed: screen videos now play from their own start (`screen: { video }`, one padded clip per screen); the long tour clip with `Freeze` showed wrong frames. Waiting for review.

## 2026-11-07: French app screens for the explainer

- The user pointed out that a French video must show a French app. Ran the app on the emulator (no app change): French UI, English → French starter decks with pictures, examples, goal / streak, Leitner, word notifications; recorded with `adb screenrecord` → `public/trailer/tour-fr.mp4`. The explainer now uses only these screens; the streak gag became "un jour ! Record du monde !" → "Wordy… c'est ton premier jour." (66.5 s). Waiting for review.

## 2026-11-07: The app explainer redone (landscape)

- The user gave the old explainer (Nesty alone, flat Piper voice) and asked for the episodes' voices and energy, plus the notifications. New landscape composition `src/Explainer.tsx` (`"format": "landscape"` → 1920×1080), same timeline / voices / moods / comic effects as the episodes.
- `trailer-02-explainer-fr` (68 s) → `wordnest-episodes/trailers/`. Waiting for review.

## 2026-11-07: First app trailer (word notifications)

- The user approved a1-07 (greetings complete) and asked for 3–4 app trailers with the birds. Checked the app repo (read only): store / site screenshots exist for the old features, none for notifications or AI; no APK to run in the emulator.
- New script fields `phone` (app screen in a phone frame) and `notif` (redrawn word notification + `notif` sound, Kenney `confirmation_002`); ids `trailer-…` pass `npm run verify` without series rules.
- `trailer-01-fr` (37 s) → `wordnest-episodes/trailers/trailer-01-fr.mp4`. Waiting for review.

## 2026-11-07: a1-07-fr-en (yeah, introduce, dear): greetings complete

- The user approved a1-06. `a1-07-fr-en` "Wordy écrit à Mamie" (51 s, night): the greetings finale with all five birds. With five birds on the branch, Chirpy leaves after his line and pops back for the final "YEAH !" so nobody hides behind the others.
- All 21 greetings words are now taught in FR → EN (a1-01 … a1-07). Waiting for review.

## 2026-11-07: a1-06-fr-en (fine, thanks, oh)

- The user approved a1-05. `a1-06-fr-en` "Wordy sous la pluie" (42 s, London in the rain): "How are you ? Fine, thanks !", "Oh !" for surprise. Waiting for review.

## 2026-11-07: a1-05-fr-en (name, meet, nice)

- The user approved a1-04. `a1-05-fr-en` "Wordy se fait une amie" (45 s, park): Chirpy's first appearance, "Nice to meet you", Flashy's "My name is HAMBURGER !". Waiting for review.

## 2026-11-07: a1-04-fr-en (yes, no, OK)

- The user approved a1-03. `a1-04-fr-en` "Wordy dit oui à tout" (42 s, London): Wordy says yes to everything Flashy offers, until the broccoli. Ends on "Un hamburger ?" → "YES !" with confetti. Waiting for review.

## 2026-11-07: a1-03-fr-en (please, sorry, welcome)

- The user approved a1-02. New `hotel` scene (lobby, HOTEL sign, swaying lamps, key board, desk with a bell).
- `a1-03-fr-en` "Wordy à l'hôtel" (46 s): Voky at the desk, Wordy learns to ask nicely and to say sorry, Flashy orders "Un HAMBURGER, please !". Waiting for review.

## 2026-11-07: a1-02-fr-en (hi, hey, bye)

- User's decision: the greetings topic is taught completely (21 words, ~7 episodes), FR → EN only, one video at a time. `npm run verify` now allows several episodes per part (a word is still taught once, and cards must be from the episode's topic). Plan in docs/CONTEXT.md → "Greetings".
- `a1-02-fr-en` "Wordy arrive à Londres" (48.7 s, London scene): Voky's first appearance ("Hi!" / "Bye!"), the "Salut = hi and bye" joke, Flashy's "Hey hey HEY!", Nesty faints. Waiting for review.

## 2026-11-07: House style (less robotic, funny, childlike), FR → EN only

- The user said ep01 still sounded robotic, not funny and not childlike. Tried voice samples (`out/voice-tests/`), then rewrote the DE script like a kid talks and switched to MAI voices with an emotion per line, `cartoon`, `tempo`, `maxPause` (new options).
- Found that MAI sometimes skips half a line. New listen check: Azure speech-to-text hears each MAI clip and it is remade when words are missing. Speech-to-text also gives MAI the word timings it lacks.
- Experiments in `wordnest-episodes/experiments/` (`lab-x1-sound`, `lab-x2-sync`, `lab-x3-comic`, `lab-x4-all`): Kenney CC0 sfx (`tools/get-kenney.sh`), marimba kids-show music, comic effects (`src/stage/comic.tsx`), speech-to-text sync. The user chose `lab-x4-all` as the base for every video: all of it is now the default (`"sound": "synth"`, `"music": "plucks"`, `"comic": false` turn things off).
- Also: organic motion (`src/stage/organic.ts`: noise idle, double blinks, mood-change take, lean, wing gestures, eye darts, handheld camera, swaying trees), 48 kHz audio with a small room, compression and -14 LUFS.
- User's decision: only FR → EN for now. `a1-01-fr-en` redone in the house style (54 s); French subtitles use no-break spaces.

## 2026-11-05: Articles and number in the A1 translations

- The user asked for the gender of every noun, and for the same number in the English word and its translation.
- 449 nouns now carry their article:
  - French: `le / la / les`. When the article is `l’`, the gender is added: `l’orange (f)`, `l’œuf (m)`. Days and months have no article: `lundi (m)`.
  - German: `der / die / das`, with `(Pl.)` on plural nouns: `die Leute (Pl.)`.
- Number fixes:
  - DE: `Obst → die Frucht`, `Haare → das Haar`, `Kleidung → die Kleider (Pl.)`.
  - AR (collective → singular): `طماطم → حبة طماطم`, `بطاطس → حبة بطاطس`, `بصل → بصلة`, `خضار → خُضرة`.
- English plural-only words get a note: trousers / jeans / clothes "always plural in English", people "plural of person". In French and German these are naturally singular: le pantalon, die Hose.
- Plural-only words in the other languages stay as they are, because that is how the word is said: les vacances, les toilettes, les cheveux, die Nachrichten (Pl.). The article shows the number.

## 2026-11-05: English A1 translated (DE / FR / AR)

- `curriculum/en/A1.csv`: the 902 A1 words now have German, French and Arabic (Modern Standard Arabic) translations. Before, only the 3 words of ep01 had them.
  - French: no articles, like the app's starter decks.
  - Arabic: verbs in the present tense, 3rd person (يأكل).
  - The existing ep01 translations were kept (goodbye: Tschüss / مع السلامة).
- They feed the app's new A1 starter decks: one deck per topic, with the gallery pictures. They also feed every episode's `tr` card line.

## 2026-10-22: Composed pictures

- `tools/compose.py` (Pillow, new in `.venv`) builds pictures from Fluent 3D pieces with fixed layouts (row, badge, pair/trio, the place layouts, this/that, grid, freq). Specs in `curriculum/compose.csv`.
- 104 composed pictures: numbers 11–90 and 1000, 4th/5th, days 1–7, months 1–12, today/tomorrow/yesterday, frequency words, prepositions, question words, and/or/not/with/without, many/few/some/both. Plus 12 more single mappings (half, next, last, once, repeat…).
- `npm run gallery` now caches Fluent files in `.cache/fluent/`, copies the single pictures and composes the rest. English A1: 744 / 902 words have a picture.
- Removed compositions that looked the same (parent, brother, sister, son, daughter). Fixed `behind` and `far`.

## 2026-10-22: Word pictures from Fluent Emoji 3D

- The user rejected the Claude-drawn SVGs and asked for one consistent style. We chose Microsoft Fluent Emoji 3D (MIT, checked on GitHub, 1595 assets). Google Noto Animated has 881 emoji and lacks most objects, and its license could not be confirmed.
- `curriculum/pictures.csv`: 627 hand-picked word → Fluent asset mappings (wrong automatic matches and pictures with text were removed). `npm run gallery` downloads them to `public/gallery/<id>.png` (git-ignored) and writes the gallery page by topic. English A1: 628 / 902 words have a picture (ep01's three included).
- Cards and `npm run verify` use `.png`; the MIT license is in `public/gallery/LICENSE-fluent-emoji.txt`. docs/IMAGES.md rewritten.

## 2026-10-22: English A1 sorted into topics, word picture gallery

- `curriculum/en/A1.csv`: all 902 official Oxford A1 entries in 20 topics (`topics.csv`, names in DE/FR/AR), 56 parts of up to 20 words. Homonyms are labelled (`second (time)`, `like (similar)`) with `head`. `npm run coverage`: 902 in the dictionary, 0 to add.
- New rule (user): every word is shown with its own picture drawn by Claude, no emoji. `docs/IMAGES.md` (names, style "WordNest sticker"), `public/gallery/<word>.svg`, `npm run gallery` → `public/gallery/index.html` with the missing words per topic.
- Cards take `"image"`; `npm run verify` requires the dictionary's picture on every taught card and checks the file exists. ep01 cards now use `hello`, `thank-you`, `goodbye` (not re-rendered).

## 2026-10-22: Official A1 word lists

- The user chose Oxford 3000/5000 (English) and the Goethe lists (German), starting with A1 only.
- Downloaded the official PDFs and extracted the headwords: `curriculum/en/official-A1.csv` (902 Oxford A1 entries with part of speech) and `curriculum/de/official-A1.csv` (681 Goethe A1 headwords with plural / forms, no example sentences).
- `npm run verify` checks that every dictionary word is official (or has a `head`), has a known topic and is not listed twice; `npm run coverage` shows how much of the official list is in the dictionary.

## 2026-10-22: Series rules (CEFR levels and dictionary)

- `docs/SERIES.md`: one course per target language and CEFR level. The dictionary (`curriculum/<target>/<LEVEL>.csv`, `topics.csv`) is split into parts of 20 words. One episode per part teaches 3 of its words, and the app deck holds all 20. A word is taught once. Each level has its own story arc, and the end screen points to the deck.
- `npm run verify` also checks: ids `<level>-<NN>-<from>-<to>`, `level` / `lang` / `topic` / `part`, exactly 3 dictionary words per episode, card translations equal to the dictionary, no word or part taught twice, the same words in every language version.
- New: `npm run coverage` (parts done, next part) and `npm run deck -- en A1 de` (WordNest import CSV in `out/decks/`).
- ep01 renamed `a1-01-{de,fr,ar}-en` (greetings part 1); the Hamburger card is `"gag": true`. `curriculum/en/A1.csv` is seeded with its 3 words.

## 2026-10-22: ep01 restaged, three versions (step 5)

- ep01 uses the toolkit and sync pass (park → classroom → airport, fly-in, jump, punch zoom, facepalm, drop, faint), same staging in `ep01-de-en`, `ep01-fr-en` and `ep01-ar-en`.
- Card field `de` renamed to `tr`. New episode field `lang`; `"ar"` lays texts out right to left (Noto Sans Arabic), subtitles use inline spans so mixed Arabic/English keeps its order.
- Nesty and Wordy stay full size (470) even when they enter later.
- Official Google Play badges `gp-badge-fr.png` and `gp-badge-ar.png` added (same Google source as the German one, identical file for DE).
- Park flowers moved out from behind the subtitles.
- Deleted the old videos (Piper, Python, lab demo); `episodes/lab-toolkit.json` stays as the feature demo (`npm run render -- lab-toolkit`).

## 2026-10-22: Sync pass (less robotic)

- The user said it still felt robotic and out of sync. Changes:
  - `tools/voices.py` uses the Azure Speech SDK (`azure-cognitiveservices-speech` in `.venv`): word and viseme timings are cached next to each clip; transient Azure errors are retried.
  - Lip sync from visemes (beak shape per sound, closed when quiet), loudness only as a fallback.
  - Listeners react at the cue (after the line, or at the word in `at`), keep their old face until then, and the shot holds a `beat`.
  - `pause`, `interrupt` (cuts the previous line at a word) and a per-line `voice` override.
  - Sound effects moved from mix.wav to Remotion (`src/stage/sound.tsx`): manual `sfx` / `sfxEnd` / `sfxCue`, plus automatic sounds found by running the motion (landings, flaps, whooshes, zip, faint, pops). Files in `public/audio/sfx/`.
  - Subtitles highlight the spoken word; the speaker bounces slightly on each word.
- ep01-de-en is now 44 s (reaction beats), e.g. Nesty is shocked exactly after Wordy's "Hello!".

## 2026-10-22: Azure only

- The user decided: all voices are Azure from now on (docs/CONTEXT.md → Voices).
- `ep01-de-en` and `lab-toolkit` now use the Azure cast; `ep01-de-en-azure` is removed (it was the same script). The Piper render is kept as `wordnest-episodes/ep01-de-en-piper.mp4`.

## 2026-10-22: Staging toolkit (steps 2 and 3)

- Everything is driven from the script; the fields are in docs/SCRIPT-FORMAT.md → "Staging":
  - `scene` + `transition`: 7 animated backgrounds (`src/stage/scenes.tsx`), fade / wipe / iris / flash / cut;
  - `pos`, `enter`, `exit` (`src/stage/stage.ts`): birds hop between spots, fly / drop / pop / slide in and out;
  - `act` (`src/stage/motion.ts`): jump, hop, spin, shake, nod, tilt, shiver, dance, faint, flap, with squash & stretch around the feet;
  - `camera` + `focus`: zoom, close, punch, shake, eased between shots;
  - `react` (emoji over a bird) and `fx` (confetti, hearts, stars, sparkles, rain) in `src/stage/effects.tsx`;
  - `sfx` / `sfxEnd` take a list; new sounds boing, pop, ding, fail, flap, zip (`tools/voices.py`).
- Automatic: breathing, stretch while talking, eyes on the speaker, shadows, flapping wings (`flap` prop on `Bird`).
- `check-episodes.mjs` validates the new fields, reading the allowed names from `src/types.ts`.
- ep01-de-en looks as before (plus shadows). Demo of everything: `episodes/lab-toolkit.json` → `wordnest-episodes/lab-toolkit.mp4` (test only, not for publishing).

## 2026-10-22: Finished videos live in `wordnest-episodes/`

- `npm run render -- <id>` now writes `wordnest-episodes/<id>.mp4` (git-ignored). `out/` stays for stills and `--preview` renders.
- Moved the ep01 videos there from `~/Downloads/screens/wordnest-episodes/`: `ep01-de-en.mp4` (Remotion + Piper), `ep01-de-en-azure.mp4`, `ep01-de-en-python.mp4`.

## 2026-10-22: Step 4 started, Azure voices

- `tools/voices.py`:
  - supports `"engine": "azure"` (Azure neural TTS through REST, with SSML style, rate and pitch), reading `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION` from `.env`;
  - trims Azure's ~1 s of silence padding;
  - retries on 429 (free tier limit);
  - writes the cache atomically: a failed request once left an empty WAV in the cache.
- Added `episodes/ep01-de-en-azure.json`, the same episode with Azure voices (Conrad, Gisela, Killian, Jenny), for the user to compare with the Piper version.

## 2026-10-21: Step 1, studio setup

- Created the project with Remotion 4.0.537, React 19 and TypeScript, from registry.npmjs.org only.
- Bird drawing:
  - `src/characters/Bird.tsx` is a 1:1 SVG port of `reference/python/characters.py`: 5 birds, 7 moods, lip sync, blink, wave, point, nest.
  - `palette.ts` holds the same colors as the Python version.
- `src/Episode.tsx` is the vertical layout of the Python episode: badge, hook, word card with emoji and the speaker icon while the English word is read, birds on a branch, subtitles with the speaker's name, end screen with the logo, Nesty in the nest and the Google Play badge. It adds spring animations for the card pop, the hook and the bird entrance.
- `tools/voices.py` keeps the audio of the Python engine:
  - Piper speech, cached in `.cache/voices/`;
  - cartoon pitch;
  - card pop, "dun" and "whoosh";
  - music ducked under the voices;
  - mouth envelopes per character, written to `timeline.json`.
- Cards use emoji (`"emoji"`) instead of PNG files.
- Results:
  - `npm run render -- ep01-de-en` takes about 24 s for a 35 s video (1080×1920, audio included), against 3–5 min with Python.
  - `npm run verify` is green.
- Voices are copied into `voices/` (git-ignored), and `tools/get-voices.sh` downloads them again.
