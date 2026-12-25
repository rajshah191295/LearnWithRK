# Course template (exam-prep courses)

A course is a long, self-contained exam-prep site with its own look, built on the AWS AI Strategist
engine (`courses/aws-ai-strategist/app.js`): roadmap, lessons per domain, domain quizzes, timed practice
exams with review, weak-skills quizzes, flashcards and a reference page. Progress is saved in the browser
per learner name.

## Start a course

```bash
python scripts/new_course.py saa-c03 "Solutions Architect Associate" --code SAA-C03 --provider AWS \
    --school cloud-security --tj "ソリューションアーキテクト アソシエイト"
```

This creates `courses/<slug>/` (page, engine, starter data with `FILL-IN` placeholders), a palette file
`assets/css/courses/<slug>.css` and a course card on the school page. The engine copy reads everything
course-specific from the data, so it never needs editing.

## Data files (`courses/<slug>/data/`)

| File | Holds |
|---|---|
| `domain1.js` … `domainN.js` | One exam domain each: summary, objectives, tasks → lessons, and the domain quiz |
| `exam1.js` … `examN.js` | One timed practice exam each, in the official format with all-new questions |
| `reference.js` | `examInfo` (facts, pass mark, intro texts), `roadmap`, `resources`, `services`, `glossary` |

List every data file in `index.html` (`<script src="data/….js">`), before `app.js`.

### Lesson content blocks
`p` (paragraph), `h` (heading), `ul` / `ol` (`items`), `table` (`headers`, `rows`), `callout`
(`kind`: tip / warning / note, `title`, `text`), `scenario` (`situation`, `question`, `answer`).
`**bold**` works inside text. Each lesson also has `keyTerms`, `examTips` and `sources` (official docs).

### Questions
`type` is `single` (one answer) or `multi` (two or more; write "Select TWO." or "Select THREE." in the stem, or leave it out and the engine adds it); `answer` lists option
indexes; `difficulty` is easy / medium / hard; `skill` is the lesson id it tests (weak-skills quizzes use
it); exam questions also have `domain`. Write every question ourselves: never from a dump, a past paper or
another course. Explanations say why the right answer is right and why the tempting one is wrong.

### examInfo extras
- `passingScore`: the pass mark on the 100–1,000 scale (default 700)
- `examsIntro`: the paragraph above the practice-exam list
- `servicesTitle`: the heading of the services cheat sheet (default "Key services")

### Roadmap
A list of weeks, each with items. `auto` ticks an item by itself: `task:1.1,1.2` (lessons read),
`quiz:d1` (80%+ on that quiz), `exam:exam1`, `examall:exam2,exam3`, `quizany:weak`.

## Finish
1. Choose the course's own palette in `assets/css/courses/<slug>.css`.
2. `python scripts/schools.py && python scripts/build.py --extract`; translate the `null` entries in
   `scripts/i18n/<slug>.ja.json`; `python scripts/build.py`.
3. Add facts' sources and check dates to `examInfo.sources`; add the course to [SOURCES.md](../../../SOURCES.md).
4. `python scripts/check_links.py`, open every view in English and Japanese, commit.
