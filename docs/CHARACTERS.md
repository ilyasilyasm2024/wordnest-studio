# Characters

All of them are round birds in Nesty's style: a big body, a cream belly, an orange beak, three head feathers, small wings and pink cheeks. They are drawn in `src/characters/Bird.tsx`, in a 600×600 box, and their colors are in `palette.ts`. Images of the approved look: `reference/images/cast.png` and `wordy-moods.png`.

| Bird | Color | Look | Personality | Voice (DE) |
|---|---|---|---|---|
| **Nesty** | blue `#38bdf8` | the app mascot, sits in a nest on end screens | the teacher: patient, dry humour, facepalms at Wordy | thorsten, cartoon 1.3 |
| **Wordy** | pink `#f472b6` | eyelashes, a red bow with white dots | the main student: pretty, enthusiastic, overconfident, mixes things up | kerstin, length 0.9, cartoon 1.5 |
| **Voky** | purple `#a78bfa` | round glasses | the nerd: knows every word and corrects everybody | not used yet |
| **Flashy** | yellow `#facc15` | an orange lightning-bolt tuft | too fast: answers before the question ends, often wrong | thorsten, length 0.8, cartoon 1.75 |
| **Chirpy** | green `#4ade80` | a blue nightcap, sleepy by default | always sleepy, wakes up at the worst moment | not used yet |

## Moods

`neutral`, `happy` (closed smiling eyes), `laugh` (mouth wide open), `shocked` (big eyes, brows up, wing up), `think` (wing at the chin, looks up), `sleepy` (heavy eyelids, "z z"), `sad`.

## Bird props

| Prop | What it does |
|---|---|
| `mouth` | 0..1, lip sync from timeline.json |
| `blink` | 0..1 |
| `wave` | left wing |
| `point` | right wing forward |
| `flap` | 0..1, both wings up (animated for flying, jumping) |
| `bob` | moves the bird up and down |
| `look` | pupils |
| `nest` | draws the nest and the ground shadow |
| `size` | rendered size |
| `flip` | mirrors the bird; Wordy is flipped to face Nesty |

## On the branch (vertical episodes)

- The feet stand on y=1432. Nesty starts at x=290 and Wordy at x=790, both 470 px (the starting `cast`).
- Birds that `enter` later are 400 px, at x=540 unless the script gives a `pos`.
- Body motion (entrances, exits, hops, `act`) is in `src/stage/motion.ts`, around the feet, so squash & stretch keeps them on the branch.
