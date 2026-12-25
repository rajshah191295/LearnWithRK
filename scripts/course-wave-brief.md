# Wave brief: building one exam-prep course in parallel with other builders

You build **one** exam-prep course of the Learn With RK site (`c:\RajLocalWork\LearnWithRK`). The folder
`courses/<slug>/` was made by `scripts/new_course.py`. It holds the course engine (`app.js`, never edit it),
`index.html`, and starter data in `data/` full of `FILL-IN` markers. About 50 other agents are building other
courses and tracks at the same time, so follow the file rules exactly.

## Read first
1. `scripts/templates/course/README.md`: data format, content blocks, question rules, roadmap `auto` codes.
2. `CONTRIBUTING.md`: originality. **Every question, scenario and explanation is our own writing.** Never
   copy exam dumps, past papers, official sample questions, other courses or books. You may name official
   services, terms and exam domains.
3. The finished model course: `courses/aws-ai-strategist/data/` (domain1.js, exam1.js) for depth and style.
   Its `reference.js` holds `examInfo`; its roadmap is in its app.js, but yours goes in `reference.js`.
4. Your folder's starter files.

## What to build
- **Domains:** one `data/domainN.js` per official exam domain (or syllabus area), with the official weights,
  which must add up to 100. Each domain has tasks → lessons:
  - **total lessons:** 16–30 across the course;
  - **each lesson:** 4–8 content blocks, keyTerms, examTips, and 1–3 `sources` (official docs, real https URLs);
  - **each domain quiz:** 10–15 questions, mixing single and multi.
- **Practice exams:** 2 timed exams (`data/exam1.js`, `data/exam2.js`), 40–65 questions each, with the domain
  mix following the weights. The duration is the official one, or as close as practical.
  - **If the real exam is hands-on or essay based** (CKAD, FE afternoon): write scenario multiple-choice that
    tests the same skills, and say so in `examsIntro`.
- **Questions:** scenario-based. Vary the right answer's position. Explanations say why the right answer is
  right and the tempting one wrong. `skill` = the id of the lesson it tests.
- **`reference.js`:**
  - **examInfo facts:** question count, time, pass mark, price, languages. If unsure, write "check the
    official page" and put the official URL in `sources`. Set `status` to "(checked 2026-12)".
  - **disclaimer:** add a note in `examInfo.notes` that this is an independent study guide, not affiliated
    with or endorsed by the exam provider.
  - **content:** a 4–8 week roadmap with `auto` ticks, resources (official links only), a services or topics
    cheat sheet, and a glossary of 30+ terms.
- **`index.html`:** list every data file (`<script src="data/….js"></script>`, before `app.js`). Keep the
  existing form of the script tags. The starter page lists domain1, exam1 and reference; add the others the
  same way.
- **Colours:** change the course palette in `assets/css/courses/<slug>.css` to its own colours. This file is
  yours. Keep the variable names; just change the values for light and dark.

## File rules (parallel work)
- **Edit only:**
  - `courses/<slug>/index.html` and `courses/<slug>/data/*`;
  - `assets/css/courses/<slug>.css`;
  - your dictionary `scripts/i18n/<slug>.ja.json` (and `scripts/i18n/<slug>.force.json` if needed).
- **Never:**
  - edit `app.js` or any other shared file;
  - run `scripts/build.py`, `schools.py`, `hub_meta.py`, `library.py` or `build_catalog.mjs`;
  - touch git;
  - edit another course or track.
- **Temporary files** (translation chunks, generators, screenshots) go only in a scratchpad subfolder named
  after your slug, e.g. `<scratchpad>/<slug>/`. Never write to the scratchpad's top folder: other builders run
  at the same time and files there get overwritten. Before you merge a helper's output, check every key comes
  from your own files.

## Check (as often as you like)
```bash
node scripts/check_course.mjs <slug>          # must end with "ok"
```

## Japanese
The engine's own words come from the AWS course dictionary, so start from a copy of it:
```bash
[ -f scripts/i18n/<slug>.ja.json ] || cp scripts/i18n/aws-ai-strategist.ja.json scripts/i18n/<slug>.ja.json
F="courses/<slug>/app.js $(ls courses/<slug>/data/*.js | grep -v '\.ja\.js$')"
node scripts/i18n-strings.mjs extract scripts/i18n/<slug>.ja.json $F    # adds your strings, value null
#   … fill every null with natural Japanese (です/ます; "=" keeps English for codes, service names, numbers)
node scripts/i18n-strings.mjs apply scripts/i18n/<slug>.ja.json $F      # writes the *.ja.js copies
node scripts/check_course.mjs <slug> --ja    # must end with "ok"
```
- **Keep the markup:** a translation keeps the same `**bold**`, numbers, codes and HTML as its English.
- **Fill every null:** after the final `extract`, no `null` may remain in your dictionary. For BJT and the IPA
  exams, Japanese terms already in the English text stay as they are.

## Done when
`node scripts/check_course.mjs <slug>` and `node scripts/check_course.mjs <slug> --ja` both say `ok`.

## Report
Reply in 3–6 lines:
- domains, lessons and questions;
- the exam facts you were unsure of, and how you phrased them;
- anything shared that needs changing.
