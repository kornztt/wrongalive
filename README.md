# WrongAlive 🪦↟

**Your wrong answers come back to life — on day 1, 3, 7, 14 and 30.**

Built for **Syntax Hacks 2026** by **ZUO TIANRUI** (solo), entirely during the
hackathon window (Dec 14, 2026 – Jan 17, 2027 EST).

## The problem

Every CET-4 (College English Test Band 4) student in China has a folder of
saved wrong questions. Almost nobody re-opens it. Saving a mistake is not
learning it — the same grammar point quietly takes the same marks again on the
next paper.

## What WrongAlive does

1. **Bury a mistake** in under 30 seconds: question, options A–D, the correct
   answer, what you picked, and *why* you missed it (unknown word / grammar /
   careless / didn't hear it).
2. **It resurrects** on a fixed ladder — **day 1 → 3 → 7 → 14 → 30** — never
   as the identical question. Each resurrection is a **variant**: options are
   shuffled (so you can't memorize "the answer was B") and, when the stem
   allows it, details are swapped by rule templates (numbers, names,
   time words). No LLM, no API key.
3. **Beat it** and it climbs to the next stop. **Lose** and it resets to
   day 1 and returns tomorrow. Beat the day-30 resurrection and the question
   **graduates 🎓** — it never comes back (unless you reactivate it).
4. After every answer you see the **original question side by side** with the
   variant and the one-line point both of them test.
5. **Stats that point somewhere**: buried count, today's wins, streak,
   graduates, 7-day accuracy, and a bar chart of *which mistake cause* is
   actually killing your score.

The app ships with 10 demo questions **newly written for this project**
(not copied from any real CET-4 paper), dated relative to your first visit so
the resurrection queue is alive the moment a judge opens the link.
English/中文 toggle in the top-right.

## Try it

Open the live link — no login, no key, nothing to install. Today's queue is
already waiting. Or run it locally:

```bash
# any static server works; there is no build step
python3 -m http.server 8000
# then open http://localhost:8000
```

Run the logic tests (Node ≥ 18, no dependencies):

```bash
node --test tests/logic.test.js   # 9 tests: ladder, reset, graduation, variants, streaks
```

## How it works

| File | Role |
|---|---|
| `index.html` | Page structure: Today / Bury a mistake / Graveyard / Stats |
| `styles.css` | Hand-written CSS, responsive (phone + desktop) |
| `logic.js` | Pure, DOM-free core: 1/3/7/14/30 scheduling, variant generation (seeded option shuffle + stem templates), streak/accuracy. Unit-tested in Node. |
| `app.js` | UI, demo seed data, localStorage persistence, EN/中文 toggle |
| `tests/logic.test.js` | 9 tests covering the ladder end-to-end |

**Data:** everything lives in the browser's `localStorage`
(`wrongalive.questions.v1`, `wrongalive.logs.v1`). Nothing is uploaded.
Export/import as JSON from the Graveyard tab; one click restores demo data.

**Design choices worth judging:** zero dependencies and no build step, so the
live link cannot rot; rule-template variants instead of an LLM, so it works
offline, free, and deterministically; date-only scheduling (local calendar
day), because "due at 09:37" is how review apps get abandoned.

## Built with / AI disclosure

Per Syntax Hacks rules, naming everything not created by me and what it was
used for:

- **Muse (AI coding assistant)** was used during the hackathon window to help
  draft and debug code (boilerplate, CSS, test scaffolding) and to draft this
  README and the Devpost description. Product concept, the 1/3/7/14/30
  resurrection rules, variant rules, mistake-cause taxonomy, and all final
  decisions were designed and reviewed by me (ZUO TIANRUI).
- **No third-party libraries, frameworks, templates, APIs, images, or fonts**
  are used — plain HTML/CSS/JavaScript written for this project. The only
  "assets" are Unicode emoji rendered by the visitor's own system.
- **Demo questions** were newly written for this app with AI drafting help and
  reviewed by me; no real CET-4 paper text is included.
- No pre-existing code from any earlier project of mine was reused; all code
  was written during Dec 14, 2026 – Jan 17, 2027 EST.

## Roadmap (after judging)

Paste-to-import from a photo of a paper (OCR), listening-question audio
variants, and a shared class graveyard where classmates resurrect each
other's mistakes.
