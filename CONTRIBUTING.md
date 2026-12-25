# Contributing to Learn With RK

The standard every lesson, track, course, project and paper page follows. The roadmap is in
[TASKS.md](TASKS.md); how to build and publish is in [README.md](README.md); where content comes from is
in [SOURCES.md](SOURCES.md).

## 1. Originality (all content)

- Write every explanation, example, question, passage, dialogue and diagram ourselves. Never copy or lightly
  reword a textbook, past exam, paper or website.
- **Facts are free; wording is not.** Grammar patterns, word lists, kanji readings, standards and industry
  facts can be taught; the explanation and the examples must be ours.
- No book titles, chapter orders or "Day 1–20" structures copied from a book.
- Use original, fictional people, companies and settings (Sakura Systems, PaperKite, RK's office in Tokyo).
  Say so in the file header: *"People, companies and figures are fictional examples."*
- Data only from openly licensed sources (KANJIDIC2, JMdict, KanjiVG: CC BY-SA), credited on the About page
  and listed in [SOURCES.md](SOURCES.md).
- Audio is generated or recorded by us, never taken from book or exam CDs.
- Mock exams follow the official *format* (sections, timing) with all-new questions.
- Research papers: our own words and diagrams, a link to the paper, short quotes only with a citation, the
  full reference on the page.
- Laws, standards and prices change: write "as of <year>", describe structure rather than exact clauses,
  and mark prices as example prices. Add "General education, not legal/medical/financial advice" where it applies.

**JLPT Books Learning** (`courses/japanese-jlpt`) is the existing book-based course. It is kept exactly as
it is, as its own section. Original Japanese material is built separately and never mixed into it.

## 2. Tracks

A track is a set of animated lessons on one topic, in **four levels**:

| Level | Key | File | What it covers |
|---|---|---|---|
| Foundations | `core` | `core.js` | What it is and why; the first mental model |
| Intermediate | `mid` | `intermediate.js` | How it is done in practice; common tools |
| Advanced | `adv` | `advanced.js` | Trade-offs, scale, hard cases |
| Real world | `pro` | `realworld.js` | A client-style case, risks, a plan |

Every track has:
- 3–5 lessons per level (8–10 steps each), with a **Go deeper** panel (facts, pitfalls, real uses, interview questions)
- per lesson, a **4-question quiz** and a **Try-it task** with a hint and a model answer (`practice-<level>.js`)
- a **cheat sheet** and a **mini project** (`track.js`): project = intro, steps, starter, "done when" list, stretch goals
- a school (`assets/data/schools.json`), a NEEDS entry (`scripts/hub_meta.py`); the time estimate is computed

`python scripts/check_site.py` fails when any of this is missing.

**Code or notes.** Technical tracks show a Python code panel (`lang: 'python'`); use a stand-in `llm()` for
model calls and only the standard library, so every snippet runs as shown (exception: `math-ml` uses NumPy,
agreed 2026-12-25). Non-code tracks (business,
mind, domains, Japanese) show a notes panel (`lang: 'notes'`); steps find their notes line by its text.

### Quiz rules
- Four options, one right answer; vary the position of the right answer (`a`) across questions.
- Every wrong option is plausible: a real misconception, not a joke.
- `why` teaches: it says why the right answer is right, and, where useful, why the tempting one is wrong.
- Numbers in questions come from the lesson's data, so they always match the animation.

### Try-it rules
- A short, realistic task ("What would you do?") that uses the lesson, doable in 10–15 minutes.
- The hint points the way without giving the answer; the solution is short and runs (code) or is a model answer (notes).

### Domain tracks (School 8: Industries & Domains)
Same four levels, with a fixed outline:
1. **Foundations**: how the industry makes money, the value chain and its terms
2. **Intermediate**: core processes, IT systems, data and KPIs (plus one sample architecture diagram)
3. **Advanced**: regulations, risks, digital and AI use cases
4. **Real world**: a client project case, the Japan market and a mini project

The cheat sheet has a **JP/EN glossary**, a **KPI table** (formula and what good looks like) and a
**systems & data** table. Start one with `python scripts/new_track.py <slug> "<Title>" --school industries --group "<group>" --lang notes --domain`.

## 3. Build rules (they keep the site working in both languages)

- Start a track with `scripts/new_track.py`; the full builder brief is [scripts/new-track-brief.md](scripts/new-track-brief.md).
- **Unique prefix**: every class and id in a track starts with its own prefix (e.g. `fno-a-`), so tracks never clash.
- **Never build an id from display text.** Japanese replaces the text and the id would break. Use indexes or fixed keys.
- Never translate a string that builds an id, is compared, is counted, or is a notes-line lookup unless its line still contains it.
- **Every step paints its full end state**, so a deep link (`#lesson/4`) or jump lands on the same picture as playback.
- **Every number on stage comes from fixed data** in the file, with a check that throws if it drifts.
- Stage is 800 × 450 px. Leave room for Japanese: labels are often wider. The lesson check warns about clipped text.
- Keep track URLs and `ll-` localStorage keys forever: visitors' progress is stored by them.
- Before pushing:
  ```bash
  sh scripts/llcheck.sh <track>              # English: every lesson ok
  sh scripts/llcheck.sh <track> index.html ja # Japanese
  python scripts/check_site.py               # school, NEEDS, four levels, quizzes, translations, paths
  python scripts/check_links.py              # no broken links
  ```
  CI runs all of these on every push (`.github/workflows/check.yml`).

## 4. Other content types

| Type | Standard |
|---|---|
| **Course** (exam prep) | Its own folder under `courses/`, own palette; domains → lessons → quizzes → timed practice exams with review; see [scripts/templates/course/README.md](scripts/templates/course/README.md) |
| **Project** | One JSON file in `scripts/content/projects/`: brief, level, time, skills, 5–8 steps, a "done when" checklist, pitfalls, stretch goals, how to show it; see [scripts/content/README.md](scripts/content/README.md) |
| **Paper page** | One JSON file in `scripts/content/papers/`: problem → key idea → how it works → results → why it matters → limits → what came next → how to read it → key terms → 3-question quiz; link to the official paper page |
| **Path** | 5–8 steps toward a goal, each with a "why"; in `assets/data/paths.json` with a `school` |

Projects and papers are written in English and Japanese side by side (`["English", "日本語"]`), and
`python scripts/library.py` turns them into `projects/*.html` and `research/*.html` with their dictionaries.
Never edit those pages by hand.

## 5. Language and tone

- Plain, short sentences. Explain a term the first time it appears.
- English first; every visible string gets Japanese (`python scripts/build.py --extract`, then fill the `null` values).
  `"="` keeps the English (code, names). Natural Japanese, not word-for-word.
- Lesson titles in Title Case; captions (`say`) are one or two sentences with the key idea in **bold**.

## 6. Commits

- One topic per commit, a clear message ("Add Retail domain track (4 levels)").
- Run the checks above first; tick the task in [TASKS.md](TASKS.md) with the date.
