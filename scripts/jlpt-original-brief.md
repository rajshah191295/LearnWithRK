# Builder brief: one level of the JLPT Original course (N5, N4, N3, N2 or N1)

You build **one level** of JLPT Original for the Learn With RK site (`c:\RajLocalWork\LearnWithRK`):
`courses/jlpt-original-n<L>/`. Four other builders are doing the other levels at the same time.
This is TASKS.md Phase 3 (3.6–3.13): **every word of teaching material is our own** (CONTRIBUTING.md §1,
TASKS.md A1). It sits beside the book-based course `courses/japanese-jlpt` ("JLPT Books Learning"). Never
open, copy from or link into that folder.

## Read first
1. `scripts/course-wave-brief.md`: the general course rules (data format, file rules, checks, Japanese).
   Everything there applies, except where this brief says otherwise.
2. `scripts/templates/course/README.md`: the data format.
3. `scripts/jlpt_engine_ext.py` (the docstring): the extra Japanese features of this engine.
4. The model for depth: `courses/aws-ai-strategist/data/domain1.js`.
5. Your folder: `courses/jlpt-original-n<L>/` (`index.html`, `data/` with FILL-IN starters). `app.js` is
   already extended: never edit it.

## Japanese features (use them a lot)
- **Furigana:** write `漢字{かんじ}`. One reading per kanji run: `日本語{にほんご}`, `食{た}べる` (okurigana
  outside the braces). Never use `{` `}` for anything else. A "ふりがな" button hides readings.
- **Example sentence block:** `{"type":"ex","ja":"毎朝{まいあさ}コーヒーを飲{の}みます。","en":"I drink coffee every morning.","note":"optional short note"}`
  with a play button (browser Japanese voice).
- **Listening block:** `{"type":"listen","title":"At the station","lines":[{"who":"リナ","ja":"…"},{"who":"駅員","ja":"…"}],"en":"English gist"}`
- **Question `passage`:** reading text shown above the question; a blank line (`\n\n`) starts a paragraph.
- **Question `audio`:** a string or `[{"who":"男","ja":"…"},…]`, played by a button, text hidden. Put the full
  script (and a translation) in the `explanation`, so learners can check after answering.
- Furigana rules: N5/N4: on every kanji except the most basic N5 ones (日, 人, 一–十, 山, 川…); N3: on kanji above
  N4; N2/N1: only on rare or above-level kanji. **Never** put furigana on the word a kanji-reading or
  orthography question is testing.

## Domains (the official test sections, as course domains)
| Domain | Covers | N1–N3 weight | N4–N5 weight |
|---|---|---|---|
| d1 Vocabulary & kanji (文字・語彙) | kanji readings, writing, word meaning in context, paraphrase, usage | 20 | 30 |
| d2 Grammar (文法) | grammar forms, sentence building (★ order), grammar in a text | 20 | 30 |
| d3 Reading (読解) | short / mid / long texts, information retrieval (N1/N2: integrated + opinion texts) | 30 | 15 |
| d4 Listening (聴解) | task-based, point, gist (N1–N3), utterance expression, quick response (N1–N3: integrated at N1/N2) | 30 | 25 |

- **Lessons: 28–36 for the level** (this is the "detailed" course), 6–10 per domain, grouped in tasks.
  Each lesson: **6–12 blocks**, at least **3 `ex` blocks** (Listening lessons: at least 2 `listen` blocks),
  a `table` where it helps (conjugation, kanji, word lists), a `callout` with an exam tip, a `scenario`
  (a short situation, a question, the answer). Plus `keyTerms` (5–12 Japanese words or patterns:
  `{"term":"〜てもいい","def":"may / it's OK to … — 写真{しゃしん}を撮{と}ってもいいですか。"}`; they become the
  flashcards, so make them the level's core vocabulary, kanji and grammar), `examTips`, and 1–3 `sources`.
- **Coverage (the level's scope, taught in our own words):**
  - d1: kanji lessons by theme (each with a table: kanji · on · kun · meaning · our example words), and
    vocabulary lessons by theme (people, time, places, work, feelings, abstract nouns at N2/N1…), counters,
    verb pairs (自動詞/他動詞) from N4, compound verbs and set phrases from N3, onomatopoeia from N3.
    Rough scope: N5 ~100 kanji / 800 words; N4 ~300 / 1,500; N3 ~650 / 3,700; N2 ~1,000 / 6,000; N1 ~2,000 / 10,000
    (cover the most frequent and most tested; you cannot list everything).
  - d2: one lesson per group of related patterns (e.g. N5 は/が, particles, い/な adjectives, て-form,
    ～たい/～ましょう; N1 〜をもって, 〜ならでは, 〜んばかりに, 〜たりとも…). Each pattern: form (table), meaning,
    nuance vs the patterns it is confused with, 2+ `ex` blocks.
  - d3: how to read each question type, with **original passages**: notices, emails, memos, blog posts,
    essays, articles, opinion pieces, timetables/ads for information retrieval (N5/N4: very short).
  - d4: how each listening question type works, with original dialogues in `listen` blocks, key phrases,
    and what to listen for.
- **Domain quizzes: 15–20 questions each**, in the JLPT question styles. Stems: English at N5/N4 (or Japanese
  with English help), Japanese at N3–N1 (e.g. `「…」の読み方として最もよいものはどれですか。`).
- **Mock exams:** `exam1.js` (= **Mock Exam 1, the full official format**) and `exam2.js` (Mock Exam 2):
  **50–70 questions each**, all in Japanese like the real test, section mix following the weights, every
  JLPT question type of the level represented. `durationMinutes` = the official total time for the
  level (all sections). Reading questions use `passage`; listening questions use `audio`. One passage can
  carry 2–3 questions: repeat the same `passage` text in each.
- `skill` = the lesson id it tests; `domain` on exam questions. Vary answer positions; options of similar
  length; explanations say why the right answer is right and why the tempting one is wrong.

## Reference (`data/reference.js`)
- `examInfo` (status "(checked 2026-12)"; source: https://www.jlpt.jp/e/ and its guidelines/scoring pages):
  - Sections and time (since 2020): N1 言語知識(文字・語彙・文法)・読解 110 min + 聴解 55 · N2 105 + 50 ·
    N3 文字・語彙 30 + 文法・読解 70 + 聴解 40 · N4 25 + 55 + 35 · N5 20 + 40 + 30. Question counts vary:
    say "about … questions; the number varies by test".
  - Scoring: 0–180 scaled. Pass marks N1 100 · N2 90 · N3 95 · N4 90 · N5 80, with sectional minimums
    (N1–N3: each of 3 sections ≥19/60; N4/N5: 言語知識・読解 ≥38/120, 聴解 ≥19/60). Twice a year in Japan
    (July, December), many countries once or twice; price depends on the country: "check your local host".
  - `passingScore` (the engine's 100–1,000 scale is 100 + 900 × share correct): **N5 600, N4 620, N3 640,
    N2 660, N1 680** (a safe target, above the real pass share). Explain this in `examsIntro`.
  - `notes`: "Independent study course, not affiliated with or endorsed by the Japan Foundation or JEES."
    and that the real test uses Japanese-only instructions and paper/marksheet answers.
  - `servicesTitle`: "Core grammar patterns" and use `services` as a grammar cheat sheet (one entry per key
    pattern: name = pattern, what = meaning, businessUse = example sentence with furigana, pricing = form
    (how it attaches), chooseWhen = vs similar patterns, examAngle = how it is tested). 25+ entries.
- `roadmap`: N5/N4 8 weeks, N3 10, N2 12, N1 14; `auto` ticks per task and quiz, mock exams at the end.
- `resources`: official only (jlpt.jp pages; the official sample questions page may be **linked**, never
  copied), JMdict/KANJIDIC2 (EDRDG), and the site's own animated track `../live-learning/jlpt-n<L>/index.html`.
- `glossary`: 60+ entries: the level's most important words, kanji and test terms (読解, 聴解, 即時応答…).

## Original characters and settings (shared by all levels)
Sakura Systems, a small app company near RK's office in Tokyo: **リナ** (new engineer from India, learning
Japanese), **田中さん** (team lead), **木村さん** (designer), **マイ** (Rina's share-house friend, student),
**原さん** (the share-house owner). Places: the office, the share house, a café, a station, a trip to Kyoto,
a client meeting (N2/N1). At N2/N1 add essays, columns and articles on our own topics (remote work, city
cycling, ageing towns, AI and jobs, a local festival…). Invent everything; never base a passage on a real
article, book or past test.

## Files you may touch
`courses/jlpt-original-n<L>/index.html` and `data/*` · `assets/css/courses/jlpt-original-n<L>.css`
(palette values only, keep the `jlpt-ext` block at the end) · `scripts/i18n/jlpt-original-n<L>.ja.json`
(+ `.force.json`). Temp files only in `<scratchpad>/jlpt-original-n<L>/`. No git, no shared scripts.

Palettes (light/dark accent, washi-paper backgrounds are fine): N5 sakura pink · N4 matcha green ·
N3 indigo (藍) · N2 persimmon (柿) · N1 sumi ink with vermilion (朱).

## Japanese version
Follow "Japanese" in `scripts/course-wave-brief.md`. Strings with no Latin letters are not extracted, so
pure-Japanese content stays as it is. In mixed strings keep every Japanese part, furigana braces and
`**bold**` exactly; translate only the English. The `en` glosses of `ex` blocks are translated like any
other English (in the Japanese site they read as a plain-Japanese paraphrase).

## Done when
`node scripts/check_course.mjs jlpt-original-n<L>` and `... --ja` both end with `ok`, no `FILL-IN` left,
and `grep -c '"type": *"ex"'` across your domain files is at least 90.

## Report (3–6 lines)
Lessons, quiz and exam question counts; facts you were unsure of; anything shared that needs changing.
