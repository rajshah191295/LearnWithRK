# Phase 0 audit: freeze and audit

Part of [Site_Restructure.md](../Site_Restructure.md), Phase 0. Measured on 2026-12-24 in the working tree
(uncommitted work included). Nothing in the site was changed by this audit, apart from the normal
regeneration of `assets/data/catalog.json` and `lesson-dates.json` by `build_catalog.mjs`.

Companion file: [urls.txt](urls.txt) lists every HTML page that must still resolve after the rebuild.

---

## 1. Pending work (the freeze)

The last commit is `cf44e763`. Since then the working tree holds a large amount of uncommitted work:

| Kind | Count |
|---|---|
| Modified tracked files | 3,963 |
| New untracked folders and files | 108 |
| Changed lines in tracked files | about 168,700 added, 24,600 removed |

The untracked items are new content, not leftovers:

- **38 new Live Learning tracks** (for example `react`, `typescript`, `docker-k8s`, `fastapi`, `banking`,
  `healthcare`, `jlpt-n2`, `jlpt-n4`, `jlpt-n5`, `vector-db`, `prompt-engineering`).
- **12 new exam-prep courses**: `aws-clf-c02`, `aws-saa-c03`, `aws-dva-c02`, `aws-mla-c01`, `azure-ai-900`,
  `gcp-genai-leader`, `ckad`, `pmp`, `psm-1`, `it-passport`, `fe-exam`, `bjt`.
- **Site sections**: `schools/`, `projects/`, `research/`, `exams.html`, `exam.html`, `practice.html`,
  `certificate.html`, with their CSS, JS and data files.
- **Scripts and docs**: `schools.py`, `library.py`, `new_track.py`, `new_course.py`, `check_site.py`,
  `check_course.mjs`, translation dictionaries, `TASKS.md`, `CONTRIBUTING.md`, `SOURCES.md`.

### Checks on the pending work

| Check | Result |
|---|---|
| `check_links.py` | 3,925 pages, 0 broken links |
| `build_catalog.mjs` | 97 tracks, 1,424 lessons, 3,668 cheat-sheet rows, 180 course pages; 17 paths, 0 problems |
| `check_site.py` | 0 problems (needs `PYTHONIOENCODING=utf-8` on this Windows machine, see 5.3) |
| `check-all.sh` (plays every lesson in headless Chrome) | Not run locally; CI runs it on push |

The tree is consistent, so it is safe to commit as one checkpoint.

---

## 2. Corrected site figures

`Site_Restructure.md` section 1 was written from the stale committed `catalog.json`. Current figures:

| Measure | In the plan | Actual |
|---|---|---|
| Live Learning lessons | 1,025 | **1,424** |
| Cheat-sheet rows | 2,497 | **3,668** |
| Courses | 3 | **15** (Live Learning, JLPT Books, 13 exam-prep courses) |
| HTML pages | 3,793 | **3,925** (3,920 in the sitemap) |
| Lessons with no Japanese title | | 29, all technical names kept in English on purpose (`Singleton`, `GROUP BY`, `GitOps`) |

---

## 3. Public URLs

Full list: [urls.txt](urls.txt). Pages by section (from `sitemap.xml`):

| Section | Pages |
|---|---|
| `courses/japanese-jlpt/` | 3,723 |
| `courses/live-learning/` | 98 (hub + 97 tracks) |
| `projects/` | 35 |
| `research/` | 34 |
| `schools/` | 9 |
| Site root | 8 |
| 13 exam-prep courses | 1 each (one-page apps) |

Not in the sitemap on purpose: `404.html`, `login.html`, `exam.html`, `certificate.html`.

URL details the rebuild must keep:

- Lessons are not separate pages. A lesson is a hash on its track page
  (`courses/live-learning/llm/index.html#tokenization`); cheat sheet and project are `#cheatsheet` and
  `#project`. External links to lessons therefore depend on the hash, not just the path.
- `exam.html?t=<track>[&place]` and `certificate.html?t=<track>` are query-driven.
- `?lang=ja` / `?lang=en` on any page forces the language.
- `search.html?q=…`.

---

## 4. Learner data in `localStorage`

Every key the rebuild's one-time migration must read. All values are JSON unless noted.

### Site-wide (`rk-`)

| Key | Holds |
|---|---|
| `rk-lang`, `rk-theme`, `rk-sw` | Language, theme, service-worker flag (kept on reset) |
| `rk-activity` | Per-day counts: lessons, quizzes, reviews, exams, cards |
| `rk-goal` | Daily goal |
| `rk-name` | Name printed on certificates |
| `rk-projects`, `rk-projects-f` | Finished projects with repo links; project filters |
| `rk-papers` | Papers marked read |
| `rk-new-seen` | When "What's new" was last opened |
| `rk-start` | Selected tab of the home "Start here" picker |
| `rk-last` | Last page per course (path, title, time), for "Continue where you left off" |

### Live Learning (`ll-`)

| Key | Holds |
|---|---|
| `ll-watched`, `ll-mastered` | Lessons watched / mastered |
| `ll-total` | Lesson count per track, cached for progress bars |
| `ll-quiz` | Quiz results and review schedule, keyed `<track>/<lesson>` (review days 1, 3, 7) |
| `ll-last` | Last lesson per track |
| `ll-exam`, `ll-place` | Final exam and placement results |
| `ll-cards`, `ll-cards-new`, `ll-cards-src` | Flashcards (Leitner boxes) |
| `ll-theme`, `ll-hub-cat`, `ll-deeper-open` | UI preferences (theme, hub tab, Go deeper panel open) |

`ll-lab-inline` is in `sessionStorage` (lost when the tab closes; no migration needed).

### JLPT Books (`ljwr-`)

| Key | Holds |
|---|---|
| `ljwr-theme` | Theme |
| `ljwr-fc-<level>-known`, `ljwr-fc-<level>-prefs` | Known flashcards and deck settings per level |
| `ljwr-quiz-<level>-best`, `ljwr-quiz-<level>-prefs` | Best quiz score and settings per level |

### Exam-prep courses (13 prefixes)

Each course uses its own prefix: `aib-c01` (AWS AI Strategist), `aws-clf-c02`, `aws-saa-c03`, `aws-dva-c02`,
`aws-mla-c01`, `azure-ai-900`, `gcp-genai-leader`, `ckad`, `pmp`, `psm-1`, `it-passport`, `fe-exam`, `bjt`.

| Key | Holds |
|---|---|
| `<prefix>-users` | Up to 12 profile names on this device |
| `<prefix>-current-user` | Active profile |
| `<prefix>-progress-v1-<user-slug>` | One profile's lessons, quiz and exam history, flashcards, days |

---

## 5. Findings

### 5.1 Bug: progress export misses the 12 new exam courses

`assets/js/site-pages.js` line 226 exports and imports only `ll-`, `rk-`, `aib-c01-` and `ljwr-` keys. Progress
in the 12 new exam courses is left out of the My progress export without any warning, and a reset does not
clear it. This affects the current site, not only the rebuild; it is a small fix (add the 12 prefixes, or read
them from one list).

### 5.2 Thirteen copies of one exam engine

The 13 exam-prep courses each carry their own `app.js` (about 50 KB). The 12 new ones are identical apart
from the key prefix; `aws-ai-strategist/app.js` is an older version, about 79 lines different. Course content is
already data (`window.COURSE_DATA` with domains, tasks, lessons, exams, glossary in `data/*.js`).

For the rebuild this is good news: one shared Course component plus 13 data folders replaces 13 engines,
and content moves with little change.

### 5.3 Python scripts fail on a Japanese-locale Windows console

`check_site.py` (through `library.py --check`) crashed printing `·` because this console uses code page
cp932. Content was fine. Workaround: `PYTHONIOENCODING=utf-8`. The rebuild's scripts should be Node only
or force UTF-8 output.

### 5.4 Generated files drift from their sources

The committed `catalog.json` said 1,025 lessons while the lesson files held 1,424. This is the problem the
plan describes in section 3, row 1, seen in practice: generated output is committed and goes stale.

---

## 6. Live Learning player: what the rebuild must support

Read from `courses/live-learning/assets/js/player.js` (84 KB).

### How a track page boots

`index.html` loads `rk.js`, `theme.js`, then each script through `RK.load()` (which picks the `.ja.js` copy
for Japanese), then calls `LL.mountTrack(cfg)`. Scripts register content on globals: `LL_MORE` (lessons by
level), `LL_ADVANCED`, `LL_PRACTICE` (quiz + Try-it), `LL_DEEPER` (Go deeper panel), `LL_TRACK` (cheat sheet
and project), `LL_REVIEW` (spaced review, also used by other pages).

### The scene format is already half data

```
{ id, title, pillar, tag, file, lang,
  code:  'source shown beside the stage; steps point at 0-indexed lines',
  html:  'stage markup built with LL.item / LL.svg / LL.wire on an 800 x 450 canvas',
  steps: [{ line: 3 | [3,4], say: 'caption html', run: a => {...}, wait: ms }] }
```

`code`, `line` and `say` are plain data. Only `html` and `run` are code.

### The animation API is small

Every `run` function uses the API object `a`. Use across all 926 lesson scripts:

| Call | Uses | Call | Uses |
|---|---|---|---|
| `a.show` | 6,052 | `a.send` (packet between two points) | 1,146 |
| `a.text` | 4,661 | `a.draw` (draw a wire) | 908 |
| `a.add` (add class) | 3,499 | `a.css` | 794 |
| `a.rm` (remove class) | 3,111 | `a.move` | 576 |
| `a.later` (timer) | 2,890 | `a.instant` (fast-forward flag) | 154 |
| `a.set` (text + flash) | 2,011 | `a.spawn` | 152 |
| `a.flash` | 1,719 | `a.say`, `a.el`, `a.tone`, `a.commit`, `a.stage` | 47 together |
| `a.hide` | 1,524 | | |

Only 55 of 926 scripts touch the page directly (`document.`, `querySelector`, canvas: 104 lines in total).

**Consequence for Phase 3:** the compatibility adapter only has to provide `LL.item`, `LL.svg`, `LL.wire` and
these 13 or so verbs with the same meaning, including the rule that a step's end state must be the same
when fast-forwarded (`a.instant`). The 55 scripts with direct page access need a manual look. Converting
lessons to declarative steps later can be done mechanically for the common verbs (`show`, `hide`, `text`,
`add`, `rm`), which are about two thirds of all calls.

Positions are absolute pixels on the 800 x 450 stage (`LL.item(id, x, y, …)`), so the adapter scales the
stage to fit; true responsive layout comes only with conversion.

---

## 7. JLPT Books: what the rebuild must support

- 3,723 pages under `n1` to `n5`, by skill (grammar, vocabulary, kanji, reading, listening, multi-skill) and
  book (for example `shin-kanzen-master`, `drill-and-drill`, `power-drill`, `shiken-ni-deru`).
- All sampled pages use the same two stylesheets (`style.css` + `day-page.css`) and one script (`main.js`),
  plus `flashcards.js` and `quiz.js` on level pages. No inline styles or scripts.
- A typical day page is 73 to 95 KB, of which about 36,000 characters are visible text and 3.9 KB is the
  injected site header. The weight is content, not markup.
- The pages are generated in the source repo (`C:\RajLocalWork\Learn JP\LearnJapaneseWithRaj`) and copied in
  by `sync.py`. **Before Phase 6, read that repo's generator:** if it builds pages from data, the rebuild
  should take the data, not parse 3,723 HTML files.
- Open question from `TASKS.md` A1 (originality and copyright): these pages follow named commercial books.
  Decide whether to migrate them as they are or replace them with the planned original JLPT course.

---

## 8. Phase 0 status

| Task | Status |
|---|---|
| Measure the pending work and run the site checks | Done (section 1) |
| Read `player.js`, the exam engine and JLPT page structure | Done (sections 5, 6, 7) |
| List every public URL | Done ([urls.txt](urls.txt)) |
| List every `localStorage` key | Done (section 4) |
| Commit the pending work as one checkpoint | **Waiting for approval** |
| Read the JLPT source repo's generator | Before Phase 6 |
