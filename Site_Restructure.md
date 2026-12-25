# Site Restructure: Learn With RK

Analysis of the site as it is in this repo on 2026-12-24, and a plan to rebuild it as a faster, cleaner,
easier-to-grow site. Nothing in the site has been changed; this file is the plan only.

---

## 1. What the site is today

A static site on GitHub Pages (`https://rajshah191295.github.io/LearnWithRK/`), no server, no framework,
no bundler. Pages are plain HTML files that Python and Node scripts rewrite in place.

| Measure | Value |
|---|---|
| Tracked files | 5,327, plus large uncommitted work (see [Phase 0 audit](restructure/phase0-audit.md)) |
| HTML pages | 3,925 (3,723 of them in JLPT Books) |
| Courses | 15: Live Learning, JLPT Books and 13 exam-prep courses sharing one engine |
| JavaScript files | 1,212 committed (about half are generated `.ja.js` copies) |
| CSS files | 253 committed (244 inside Live Learning tracks) |
| Live Learning tracks / lessons | 97 tracks, 1,424 lessons, 3,668 cheat-sheet rows |
| Schools / learning paths | 8 schools, 17 paths |
| Projects / research papers | 26 projects, 29 papers |
| Lesson script size | 15.1 MB English + 17.4 MB generated Japanese |
| Search index (`catalog.json`) | 1.3 MB, one file |
| Build and check scripts | 3,417 lines across 15 files |

### 1.1 Folder map

```
/                           index, about, search, paths, progress, whats-new, exams, exam,
                            certificate, practice, 404, sw.js, manifest, sitemap.xml (513 KB)
assets/
  css/   rk.css (theme tokens + header/footer), hub, features, schools, learn, library
  js/    rk.js (language, theme, menu, script loader), site-pages, site-learn, site-schools,
         library, site.ja.js (generated)
  data/  schools.json, paths.json            <- edited by hand
         catalog.json, lesson-dates.json, library.json   <- generated
schools/    one page per school             (written by scripts/schools.py)
projects/   one page per project            (written by scripts/library.py)
research/   one page per paper              (written by scripts/library.py)
courses/
  live-learning/        97 track folders + shared player (player.js 84 KB, style.css 83 KB)
  aws-ai-strategist/    one page app (app.js + data/domain*.js, exam*.js), 3.1 MB
  japanese-jlpt/        3,723 static pages copied in from another repo, n1..n5
scripts/    build.py, schools.py, hub_meta.py, library.py, sync.py, build_catalog.mjs,
            i18n-*.mjs, check_*.py, llcheck.sh, check-all.sh, new_track.py, new_course.py
            i18n/*.ja.json (translation dictionaries), content/ (projects + papers as JSON)
```

### 1.2 How a page is put together

1. **Shell injection.** `scripts/build.py` writes the header, SEO tags and theme link into every HTML file
   between marker comments (`<!--rk:head-->`, `<!--rk:header-->`, `<!--rk:css-->`). The full menu markup is
   repeated in all 3,925 pages.
2. **Runtime.** `assets/js/rk.js` runs first on every page: picks language and theme, wires the menu and
   search box, and loads other scripts through `RK.load()`, which swaps in the `.ja.js` copy for Japanese.
3. **Themes.** `data-rk-course` on `<html>` picks a palette (Sage Ivory, Neon Rose, Cerulean Blue,
   Washi & Shu), each with light and dark.
4. **State.** All learner data is in `localStorage` under `ll-`, `rk-`, `aib-c01-` and `ljwr-` keys
   (progress, quiz scores, exams, flashcards, activity, goal). Export/import is one JSON file.
5. **Offline.** `sw.js` precaches the shell; pages are network-first, assets stale-while-revalidate.

### 1.3 How a Live Learning track is built

Each track folder holds one `index.html` and many scripts that register content on globals:

| File | Global | Content |
|---|---|---|
| `scenes-a.js`, `scenes-b.js`, `deeper.js`, `advanced*.js`, `intermediate-*.js`, `realworld*.js` | `LL` scenes, `LL_MORE` | The animated lessons: code, steps, and imperative drawing on an 800 x 450 stage |
| `practice.js` | `LL_PRACTICE` | 4-question quiz + Try-it task per lesson |
| `track.js` | `LL_TRACK` | Cheat sheet and mini project |
| `labs.js` | | Interactive labs |
| `track-a.css`, `advanced.css`, ... | | Per-file scene styles |

Four levels: Foundations (`core`), Intermediate (`mid`), Advanced (`adv`), Real world (`pro`).

### 1.4 How Japanese works

- HTML text gets a `data-i18n="<hash>"` attribute; Japanese is applied at runtime from `i18n.ja.js`.
- JavaScript text: `i18n-strings.mjs` parses each script and writes a full `.ja.js` copy with strings swapped.
- One shared dictionary per course (`scripts/i18n/*.ja.json`, English string -> Japanese), plus
  `live-learning.force.json` for per-file exceptions.
- JLPT Books is not translated; only its header switches.

### 1.5 The build chain

```
node build_catalog.mjs -> python schools.py -> python hub_meta.py -> python library.py
  -> python build.py -> node build_catalog.mjs          (catalog is built twice)
python sync.py   copies AWS and JLPT in from two other local folders, then builds
```

CI (`.github/workflows/check.yml`) checks links, structure, and plays every lesson in headless Chrome in
English and Japanese.

---

## 2. What is good and must be kept

- **The content.** 1,424 animated lessons with quizzes, cheat sheets and projects, in two languages.
- **The information design.** Schools -> groups -> tracks -> four levels -> lessons, plus paths, projects,
  research. `schools.json` and `paths.json` are already clean, hand-edited sources of truth.
- **The learning loop.** Lesson -> quiz -> spaced review -> flashcards -> exam -> certificate, with streaks,
  goals and badges.
- **No sign-in, works offline, free hosting.** Progress stays on the learner's device.
- **Strong checks.** Every lesson is played headlessly in both languages on every push.
- **Stable URLs.** Track URLs never change, so progress and outside links keep working.

---

## 3. What holds the site back

| # | Problem | Evidence | Effect |
|---|---|---|---|
| 1 | Generated files are committed beside sources | `.ja.js` copies, `catalog.json`, `sitemap.xml`, school/project/paper pages, injected headers | 4,030 modified files in the working tree right now; diffs are unreadable; merge conflicts are certain with a second author |
| 2 | Header markup is copied into every page | 3,925 copies of the menu | One menu change rewrites thousands of files |
| 3 | Translation by string swap | One English string = one Japanese value; `force.json` for exceptions; rules such as "never translate a string that builds an id" | Fragile; a wording change in English silently drops the Japanese; 17 MB of duplicate scripts |
| 4 | Content is code | Lessons are imperative JS with pixel positions | Only a programmer can write or fix a lesson; text cannot be searched, linted or translated as text |
| 5 | Global-variable architecture | `LL`, `LL_MORE`, `LL_PRACTICE`, `LL_TRACK`, `RK` | Load order matters; no types; errors show only at run time |
| 6 | No bundling or minifying | 84 KB player, 83 KB style, 30-60 KB per scene file, all unminified; many requests per track | Slow first load on phones |
| 7 | One 1.3 MB search index | `catalog.json` loaded whole on first search | Slow first search; grows with every lesson |
| 8 | Three different applications under one header | Live Learning (scene player), 13 exam courses (13 copies of one page-app engine), JLPT (3,723 hand-shaped pages at 70-95 KB each) | Three sets of CSS, storage keys and behaviour; JLPT is 71% of the files |
| 9 | Content lives in three places | `sync.py` copies from `C:\RajLocalWork\AIB` and `C:\RajLocalWork\Learn JP\...` | The build only works on one machine; CI cannot rebuild everything |
| 10 | Multi-step build with order rules | Six commands, catalog built twice, Python + Node | Easy to forget a step; stale output gets committed |
| 11 | Progress only in one browser | `localStorage` only | Lost on a new device unless the learner exports by hand; about 5 MB limit |
| 12 | Fixed 800 x 450 stage | Clipped text is a tracked warning (`STRICT_CLIP`) | Japanese text and phone screens are a constant fight |

`player.js`, the exam engine and the JLPT pages were inspected in Phase 0: see
[restructure/phase0-audit.md](restructure/phase0-audit.md). The figures in this section were corrected
then; the first version used a stale `catalog.json`.

---

## 4. Target: the rebuilt site

### 4.1 Principles

1. **One source, one build, one output.** Sources in the repo; everything generated goes to `dist/` and is
   never committed.
2. **Content is data.** Lessons, quizzes, cheat sheets, projects and papers are structured files checked
   against a schema. Only truly custom animation is code.
3. **Each language is a first-class file**, not a string swap.
4. **One shell, one design system, one progress store** for all courses.
5. **Ship little JavaScript.** Pages are static HTML; scripts load only where a page is interactive.
6. **No URL breaks, no lost progress.** Old URLs redirect; old `localStorage` keys are migrated once.

### 4.2 Recommended stack

| Need | Choice | Why |
|---|---|---|
| Site generator | **Astro** + TypeScript | Static HTML output, built-in content collections with schemas, built-in i18n routing, islands so only interactive parts ship JS; still deploys to GitHub Pages |
| Interactive parts | **Preact** or **Svelte** islands | Lesson player, quiz, flashcards, exam, progress dashboard |
| Content | Markdown/MDX + YAML/JSON, validated with **Zod** | Writers edit text, the build rejects a lesson with a missing quiz or translation |
| Search | **Pagefind** | Index is split into small chunks and built from the output; handles Japanese; replaces the 1.3 MB file |
| Styles | CSS custom properties (keep the current tokens from `rk.css`) + scoped component styles | Keeps the four palettes; removes 244 loose CSS files |
| Progress | **IndexedDB** (via a small wrapper) behind one `progress` module | No 5 MB limit; one API for all courses |
| Optional sync | Supabase or Firebase, sign-in optional | Cross-device progress without forcing accounts; add last |
| Tests | Vitest (logic), Playwright (lessons, both languages), schema checks at build | Replaces `llcheck.sh` and `check_site.py` with one `npm test` |
| Deploy | GitHub Actions builds and publishes `dist/` to Pages | Nothing generated in git |

A plain rewrite in the current style (hand HTML + scripts) is not recommended: it keeps problems 1, 2, 3
and 10. A full app framework with a server (Next.js with a backend) is more than the site needs and gives
up free static hosting.

### 4.3 Target repository layout

```
src/
  content/
    schools/            ai-data.yaml, software.yaml, ...        (from schools.json)
    paths/              one file per learning path               (from paths.json)
    tracks/
      llm/
        track.yaml      title, school, group, needs, time, language (code | notes)
        cheatsheet.en.yaml / cheatsheet.ja.yaml
        project.en.md   / project.ja.md
        lessons/
          tokenization/
            lesson.en.yaml   title, summary, level, code, steps[]
            lesson.ja.yaml
            quiz.en.yaml / quiz.ja.yaml
            scene.ts         only when the lesson needs custom drawing
    projects/           <slug>.en.md, <slug>.ja.md               (from scripts/content)
    papers/             <slug>.en.md, <slug>.ja.md
    courses/
      aws-ai-strategist/   domains, questions, exams as JSON
      jlpt-books/          n1..n5 / skill / book / unit as JSON or MD
  components/           Header, Footer, LessonPlayer, Quiz, Flashcards, Exam, TrackCard, ...
  layouts/              Base, Track, Lesson, School, Course
  pages/                [lang]/index, schools/[id], tracks/[track]/[lesson], paths, projects,
                        research, practice, exams, progress, search, whats-new
  lib/                  progress/ (store, migrate, export), srs.ts, i18n.ts, catalog.ts
  styles/               tokens.css (four palettes, light/dark), base.css
public/                 icons, og image, manifest
tests/                  unit + Playwright
astro.config.mjs, package.json
```

### 4.4 Lesson model (the biggest change)

Today a lesson is a function that draws. Target: a lesson is a list of steps, and the player draws them.

```yaml
# lessons/tokenization/lesson.en.yaml
id: tokenization
level: core
title: Tokenization
summary: How text becomes subword tokens.
code: |
  def bpe(pieces, merges): ...
steps:
  - line: 0
    say: Start with single characters.
    show: { type: tokens, data: chars }
  - line: 3
    say: Merge the most common pair.
    show: { type: tokens, data: merged, highlight: [0, 1] }
```

- A small set of reusable visual blocks (tokens, array, matrix/heatmap, graph, tree, timeline, chart, table,
  flow) covers most lessons. Layout is responsive, so the fixed 800 x 450 stage and clipped-text problem go away.
- A lesson that truly needs custom animation keeps a `scene.ts` that uses the same player API. The existing
  1,424 scenes can run through a compatibility adapter first and be converted track by track.
- Text is separate from drawing, so Japanese is a second file with the same keys. The build fails if a key
  is missing in either language.

### 4.5 Language

- Routes: `/` (English) and `/ja/` (Japanese), real pages with correct `lang`, `hreflang` and titles. This is
  better for search engines than the current `?lang=ja` on one URL. The saved choice still redirects.
- Translation dictionaries become a one-time migration input: use them to generate the first `.ja` files,
  then retire `i18n-strings.mjs`, `force.json` and all `.ja.js` copies.

### 4.6 One learning platform for all courses

- **13 exam-prep courses** (AWS AI Strategist, AWS CLF/SAA/DVA/MLA, Azure AI-900, GCP GenAI Leader, CKAD,
  PMP, PSM I, IT Passport, FE, BJT): their content is already data (`COURSE_DATA`); render all 13 with one
  shared Course component built on the Quiz/Exam components. Their 13 key prefixes (`aib-c01-*`, `pmp-*`, …)
  migrate into the shared progress store.
- **JLPT Books**: 3,723 pages become data + about 6 templates (grammar point, vocabulary list, kanji, reading,
  listening, drill). Same header, theme and flashcard engine as the rest of the site. Keep it Japanese-only.
  This single step removes about 70% of the repo's files.
- Both source folders (`AIB`, `LearnJapaneseWithRaj`) move into this repo for good, matching the rule that
  LearnWithRK is the central repo. `sync.py` is retired.

### 4.7 Features that make it stand out

Ordered by value for effort:

1. **Instant search with a command palette** (`/` or Ctrl+K) across lessons, cheat sheets, projects, papers.
2. **One review queue.** Quiz misses, cheat-sheet cards, AWS questions and JLPT vocabulary in one spaced
   review session (move from Leitner boxes to FSRS scheduling).
3. **Skill map.** A visual graph of tracks and prerequisites built from the existing `NEEDS` data, coloured by
   the learner's progress.
4. **Personal plan.** Placement test result + goal + minutes per day gives a dated path.
5. **Deep links to a step** (`/tracks/llm/tokenization#step-4`) and a share card image per lesson.
6. **Optional account sync** so progress follows the learner across devices.
7. **AI tutor** (already Phase 8 in `TASKS.md`): "explain this step", "quiz me on this track", answer checking
   for Try-it tasks. Needs a small server function to hold the API key; keep it optional.
8. **Accessibility pass**: full keyboard control of the player, reduced-motion mode, captions for every step,
   contrast checks on all eight palette variants.
9. **Privacy-friendly analytics** (for example Plausible) to see which lessons people finish and drop.

### 4.8 Performance targets

| Measure | Target |
|---|---|
| Lighthouse (mobile) performance / accessibility / SEO | 95+ each |
| JavaScript on a non-interactive page | under 15 KB |
| JavaScript to start a lesson | under 80 KB gzip (player + one lesson) |
| First search result | under 300 ms after first keystroke |
| Full build | under 3 minutes in CI |

### 4.9 High-tech tier

Sections 4.1 to 4.8 give a modern, fast site. These three additions are what close most of the gap to the
leading learning platforms. The first two come after the rebuild (Phase 8), in this order; the AI tutor is
deferred.

| # | Addition | Runs on GitHub Pages alone? | Running cost | Build effort |
|---|---|---|---|---|
| 1 | Code that runs in the browser, with automatic checking | Yes | None | Medium for the runner; then per-lesson work to write the checks |
| 2 | Adaptive review and next-lesson choice | Yes | None | Medium |
| 3 | AI tutor | No: needs one small server function | Pay per use of an AI API | Medium, plus ongoing cost control |

#### 1. In-browser code execution

Learners write and run code inside the lesson, and Try-it tasks are checked automatically.

- **Python**: Pyodide (Python compiled to WebAssembly). **JavaScript**: a sandboxed iframe or Web Worker.
  **SQL**: SQLite or DuckDB compiled to WebAssembly. All run in the learner's browser, so no server is needed.
- **Checking**: each Try-it task gets a few hidden tests (expected output or assertions). Passing marks the
  task done in the progress store.
- **Editor**: CodeMirror 6, which works on phones.
- **Limits to accept**:
  - Pyodide is a large download (several MB). Load it only when the learner first presses Run, and let the
    service worker cache it for offline use.
  - Not every track can run in a browser: Docker, Kubernetes, Linux shell, cloud and networking tracks cannot.
    Those keep guided or simulated tasks.
  - Code runs with a time limit in a worker so an endless loop cannot freeze the page.
- **Content work**: 1,424 lessons have Try-it tasks; only those in runnable languages need tests. Start with
  the Python and JavaScript tracks and add tests track by track.

#### 2. Adaptive review and next-lesson choice

The site decides what the learner should do next from their own results, with no server.

- **Scheduling**: replace the fixed Leitner boxes (1, 3, 7, 14, 30, 60 days) with FSRS, which sets each
  item's next review from how that learner actually answered it.
- **Skill tags**: every quiz question, cheat-sheet row and Try-it task gets one or more skill tags. A mastery
  score per skill is kept in the progress store.
- **Next step**: the home Today card picks from three sources: reviews due, the weakest skill in a started
  track, and the next lesson whose prerequisites (the existing `NEEDS` data) are met.
- **Placement**: the 8-question placement test becomes adaptive, choosing each question from the last answer.
- **Limit to accept**: this adapts to one learner's history only. Platforms such as Duolingo also learn from
  millions of other learners' data; that needs accounts, a server and scale, and is out of scope.
- **Content work**: tagging existing questions. A first pass can be generated from lesson ids and reviewed.

#### 3. AI tutor (deferred)

**Decided 2026-12-24: the AI tutor is left for later.** It is not part of the rebuild or of Phase 8. The
notes below are kept for when it is picked up.

This extends item 7 of section 4.7 and Phase 8 of `TASKS.md`.

- **What it does**:
  - "Explain this step" in simpler words, in English or Japanese.
  - Hints for a Try-it task without giving the answer, and feedback on a failed check.
  - "Quiz me" with new questions on the learner's weak skills.
  - Answers questions using the lesson's own text, cheat sheet and code as context, so replies stay on topic.
- **How it is built**:
  - The browser cannot hold the API key, so requests go through one small server function (for example
    Cloudflare Workers or Vercel). The site itself stays on GitHub Pages.
  - The function adds the lesson context, calls the AI API, and streams the reply back.
  - Use a small, fast model for hints and explanations and a larger one only where needed; cache the repeated
    lesson context to cut cost. Check current API prices before setting limits.
- **Cost and abuse control** (needed because the site has no sign-in):
  - A daily message limit per visitor and a monthly spending cap on the API account.
  - A bot check (for example Cloudflare Turnstile) before the first message.
  - Or: let learners enter their own API key, which removes the running cost but limits who will use it.
- **Privacy**: tell learners their messages are sent to an AI provider, send no progress history beyond what
  the question needs, and store no conversations on the server.
- **Quality**: a fixed set of test questions per track, re-run when the prompt or model changes.

#### Still out of scope

Video and live classes, instructors, forums and cohorts, recognised certificates, native store apps, and
learning from other learners' data. These need staff, servers and scale rather than better code.

---

## 5. Migration plan

Each phase ends with a working, deployable site. The old site stays live until Phase 6.

| Phase | Work | Done when |
|---|---|---|
| **0. Freeze and audit** | Commit or discard the 4,030 pending changes. Read `player.js`, AWS `app.js` and the JLPT templates. List every public URL (from `sitemap.xml`) and every `localStorage` key. | Clean working tree; URL list and key list written down |
| **1. New skeleton** | Astro project in a `next/` folder or branch. Base layout, header, footer, four palettes, light/dark, language routing. Home, About, 404. | New home page matches the old one in both languages |
| **2. Data and hub pages** | Import `schools.json`, `paths.json`, projects, papers as content collections. Build Schools, Paths, Projects, Research, What's new, Search (Pagefind). | Those pages need no Python script |
| **3. Player and adapter** | Port `player.js` to a typed `LessonPlayer` island. Add the adapter that runs existing scene scripts unchanged. Port quiz, Try-it, cheat sheet, project. Pilot on three tracks (one code, one notes, one with labs). | Three tracks pass the Playwright lesson check in EN and JA |
| **4. Bulk track migration** | Script the move of all 97 tracks: scenes via the adapter, quizzes/cheat sheets/projects to YAML, Japanese from the dictionaries to `.ja` files. | All 1,424 lessons play; no `.ja.js` copies remain |
| **5. Learning features** | Progress store on IndexedDB with one-time import of old keys. Practice, Exams, Certificate, Progress, streaks, badges. | Old export file imports correctly; exam and certificate work |
| **6. AWS and JLPT** | AWS to shared Quiz/Exam components. JLPT to data + templates. Redirects for every old URL. Switch GitHub Pages to the new build. | Old site retired; link check passes on the old URL list |
| **7. Stand-out features** | Section 4.7 in order. Convert adapter-run scenes to declarative steps track by track as lessons are touched. | Ongoing |
| **8. High-tech tier** | Section 4.9 in order: code runner and checks on the Python and JavaScript tracks, then FSRS and skill tags. | A learner can run and pass a Try-it task and gets a next step chosen from their results |
| **Later** | AI tutor (section 4.9, item 3), with the small server function it needs. | Not scheduled |

Risks and how to handle them:

- **Scene conversion is the largest cost.** The adapter in Phase 3 removes it from the critical path; no
  lesson has to be rewritten to launch.
- **Japanese quality could drop** when moving from dictionaries to files. Generate the `.ja` files from the
  current dictionaries, then diff rendered Japanese pages old against new before deleting anything.
- **URL and progress loss.** The Phase 0 lists are the test: every old URL must resolve, every old key must
  be read by the migration.
- **JLPT content is book-based.** `TASKS.md` A1 already sets originality and copyright rules; decide before
  Phase 6 whether JLPT Books is migrated as is or replaced by the planned original JLPT course.

---

## 6. Decisions needed before starting

1. **Stack**: Astro as recommended, or another generator?
2. **URLs**: move to `/ja/` routes (better SEO) or keep one URL with a language switch?
3. **JLPT Books**: migrate all 3,723 pages, or replace with the original JLPT course from `TASKS.md` Phase 3?
4. **Accounts**: stay device-only, or add optional sign-in for sync?
5. **AI tutor**: decided, later. Not in the rebuild.
6. **Where to build**: a `next/` folder in this repo, a branch, or a new repo?
7. **AI tutor cost** (only when the tutor is picked up): site-paid with a daily limit and spending cap, or
   learners bring their own API key?
