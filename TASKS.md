# Learn With RK: Task List

The roadmap for Learn With RK: content, site structure, features and AI. Last restructured on 2026-12-23.
**Site now:** 3 courses · 59 Live Learning tracks · 873 lessons · 11 learning paths · English + 日本語 (see [Done](#done)).

**How to use this file**
- Work through the phases in order. Each phase lists what it depends on and when it counts as done.
- After Phase 2, content phases (3, 5, 6, 7, 10) can run in parallel with feature phases (4, 8, 9).
- Tick a box (`- [x]`) when a task is done and add the date, e.g. `- [x] Fix Kanban names (2026-12-24)`. When a whole group is done, move it to [Done](#done).
- Every new track must follow the [content standards](#a2-content-standards) and belong to one of the [8 schools](#b2-schools).

---

## Roadmap at a glance

| # | Phase | Why this order | Depends on |
|---|---|---|---|
| 0 | [Quick fixes](#phase-0-quick-fixes) | Known bugs on the live site | none |
| 1 | [Foundations: checks, standards, templates](#phase-1-foundations-checks-standards-templates) | Stops broken lessons going live; every later phase reuses the templates | 0 |
| 2 | [Site restructure: Schools](#phase-2-site-restructure-schools) | Do it before the big content push, so new tracks land in the right place | 1 |
| 3 | [Japanese: original JLPT N5–N1](#phase-3-japanese-original-jlpt-n5n1) | Our own JLPT material, next to the unchanged JLPT Books Learning | 2 |
| 4 | [Learning features](#phase-4-learning-features) | Exams, certificates, review and motivation for all tracks | 2 |
| 5 | [Content wave 1: work stack & AI-era skills](#phase-5-content-wave-1-work-stack--ai-era-skills) | Most useful for the user's daily work | 2 |
| 6 | [Projects & Research launch](#phase-6-projects--research-launch) | New content types: project catalogue and paper pages | 2, 5 |
| 7 | [Domain knowledge (industries)](#phase-7-domain-knowledge-industries) | New school: Industries & Domains | 2 |
| 8 | [Smart features (static)](#phase-8-smart-features-static-github-pages-only) | Runs in the browser, no backend; builds on Phases 4 and 6 | 4, 6 |
| 9 | [Exam-prep courses](#phase-9-exam-prep-courses) | Long courses reuse the course template and exam engine | 1, 4 |
| 10 | [Content backlog by school](#phase-10-content-backlog-by-school) | Everything else, picked up school by school | 2 |

---

## Part A: Ground rules

### A1. Originality & copyright (all content)
- Write every explanation, example, question, passage, dialogue and diagram ourselves. Never copy or lightly reword a textbook, past exam, paper or website.
- **Facts are free; wording is not.** Grammar patterns, word lists, kanji readings, standards and industry facts can be taught; the explanation and examples must be ours.
- No book titles, chapter orders or "Day 1–20" structures copied from a book.
- Use original characters and settings (e.g. RK's office in Tokyo, a team building an app, a trip to Kyoto).
- Data only from openly licensed sources (e.g. KANJIDIC2 / JMdict, CC BY-SA), credited on the About page. Record the source of every data file in `SOURCES.md`.
- Audio: generated or recorded by us. Never book or exam CDs.
- Mock exams: follow the official *format* (sections, timing) with all-new questions.
- Research papers: explain in our own words with our own diagrams, link to the paper, short quotes only with citation, full reference on every page.

### A2. Content standards
- **Tracks:** 4 levels (Foundations / Intermediate / Advanced / Real world), a quiz and Try-it task per lesson, a cheat sheet and a mini project. Python code panels with a stand-in `llm()`, or notes panels for non-code tracks.
- **Domain tracks:** same 4 levels with a fixed outline: (1) how the industry makes money, the value chain and its terms; (2) core processes, IT systems, data and KPIs; (3) regulations, risks, digital and AI use cases; (4) a client project case, the Japan market and a mini project. Plus a JP/EN glossary and one sample architecture diagram.
- **Paper pages:** problem → key idea (animation) → how it works → results → limits → what came after → code demo → quiz.
- **Projects:** brief, level, time, skills, milestones, starter code, a "done when" checklist, stretch goals.
- **Build rules:** unique class prefix per track; never build ids from display text (Japanese breaks it); pass `sh scripts/llcheck.sh <track>` in EN and JA; every new track needs a school, a NEEDS entry, a level and a time estimate.

---

## Part B: Target site structure

Today every track sits on one Live Learning hub (8 sections). With 300+ tracks, exam courses, projects and papers,
the site is split into **Schools**, with one shared template per content type.

### B1. Top navigation
```
Learn With RK   [ Schools ▾ ]  Paths  Projects  Research  Exams  Practice  My progress  [ Search / ]  [ Ask tutor ]  EN/日本語
```

### B2. Schools
| School | Today's sections that move here | New content (Phase) |
|---|---|---|
| 1. AI & Data | AI & Data, Data & Analytics | AI-era skills (5), Data & AI deeper (10) |
| 2. Software Engineering | Programming Fundamentals | Work stack (5), languages, CS, web & mobile (10) |
| 3. Cloud, DevOps & Security | Networking & Security, Cloud & DevOps | Cloud & ops, security deeper (10) |
| 4. Product, Design & Delivery | Projects & Delivery | Design & product (10) |
| 5. Business & Career | none | Business, management, career (10) |
| 6. Japanese & Languages | Language & Culture, JLPT course (as **JLPT Books Learning**, unchanged) | Original JLPT N5–N1 (3), more Japanese, English (10) |
| 7. Mind & Life | Mind & People | Life skills, science & general knowledge (10) |
| 8. Industries & Domains | none | Domain knowledge (7) |

### B3. Content types
| Type | What it is | Example |
|---|---|---|
| Track | Animated lessons in 4 levels + quiz, cheat sheet, mini project | LLM, React, Retail |
| Course | Long exam-prep course with its own look | AWS AI Strategist, JLPT, SAA-C03 |
| Path | Ordered route across tracks, courses, projects and papers toward a goal | "AI Engineer", "Pass N3" |
| Exam | Track final exam or timed mock test, gives a certificate | Track exam, JLPT mock |
| Practice | Daily review: flashcards, spaced repetition, Try-it tasks | Review due today |
| Project | Standalone build in the catalogue, or the Real world level's mini project | RAG chatbot |
| Paper | A research paper explained in our own words | Attention Is All You Need |

### B4. Pages
```
/                                Home = dashboard (goal, continue, reviews due, new, ask tutor) + school tiles
/schools/<school>.html           School hub: tracks, courses, paths, projects, with filters (level, time, language)
/courses/live-learning/<track>/  Track (current URLs kept: progress is stored by them)
/courses/<course>/               Full courses (AWS, JLPT, exam-prep courses)
/paths.html                      All paths, grouped by school
/projects.html                   Project catalogue; /projects/<project>.html per project
/research.html                   Paper timeline + reading paths; /research/<paper>.html per paper
/exams.html                      Track exams, mock exams, certificates earned
/practice.html                   Today's review across everything
/progress.html                   Progress, streaks, badges, portfolio, export/import
/search.html, /whats-new.html, /about.html
```

### B5. Structure rules
- **Keep current track URLs and `ll-` localStorage keys** so visitors' progress and old links keep working. School pages group tracks; they don't move them.
- One data file decides each track's school (read by `hub_meta.py` and `build_catalog.mjs`), so home, school pages, search and paths all use the same list.
- Each school gets one accent colour within the shared theme; courses keep their own palettes.
- **JLPT Books Learning** is the existing book-based JLPT course (`courses/japanese-jlpt`). Its content is kept exactly as it is and shown as its own separate section. Original Japanese material (Phase 3, School 6 tracks) is built separately and never mixed into it.

---

## Phase 0: Quick fixes

**Done when:** the known bugs are fixed.

- [x] 0.1 Fix Kanban card names cut off in Japanese (2026-12-24)
- [x] 0.2 Commit the AIB quiz fix in `C:\RajLocalWork\AIB`, then copy it in with `python scripts/sync.py --only aws-ai-strategist` (2026-12-24) — committed on AIB branch `fix/quiz-summary-kept` (317dd9c); merge it into AIB `main` later

### Follow-ups found on 2026-12-24
- [ ] F1 Merge AIB branch `fix/quiz-summary-kept` into AIB `main`
- [ ] F2 AWS course loads every exam up front (407K gzip): load each exam's data only when it is opened. Fix in the AIB repo, then `sync.py --only aws-ai-strategist`
- [ ] F3 Light theme: accent on background is 4.3–4.5:1; if accent is ever used for small text, use `--rk-accent-strong` instead
- [ ] F4 Fact check before promoting: exam facts the course builders wrote from memory (price, retake, validity, languages) in DVA-C02, MLA-C01, CKAD, BJT, PSM I; each already says "check the official page" Also (2026-12-25): check paper links the writers were unsure of, e.g. AlexNet (NeurIPS proceedings URL; safe fallback https://doi.org/10.1145/3065386).
- [ ] F5 Fact check Japan-specific content dated "as of 2026": BOJ rates (banking), 2024 driver overtime cap (logistics), 下請法 2026 amendment and 2020 Civil Code (it-services), FIT/FIP (renewables), east–west converter capacity (power-grid), EC rules (ecommerce)
- [ ] F6 Expert read of 基本情報 legal points: 請負/偽装請負, 委託 vs third-party provision, J-SOX "ITへの対応", interrupt classification (d2-q11)
- [ ] F7 Proofread machine-assisted Japanese where builders only spot-checked: PMP (part 2), renewables, and other wave tracks
- [ ] F8 Course engine: cheat-sheet row labels are AWS wording ("Business use", "Pricing", "Choose when"); make them course data. Add a per-field minimum score (IT Passport 300/field, 基本情報) and a custom score scale with no pass/fail (BJT 0–800)
- [ ] F9 Course engine: a code block type (基本情報 pseudo-code uses one table row per line); pill/stripe colours for d5+ live in each course's CSS, move them to the shared CSS
- [ ] F10 `scripts/i18n-strings.mjs` skips all-lowercase multi-word text inside HTML (e.g. `<i>safety buffer</i>`) and treats ids with `-a-`/`-in-` as prose; builders worked around it with force entries
- [ ] F11 Live Learning player: quiz text and Try-it task/hint are inserted as HTML, so `Partial<T>` vanishes unless written `&lt;T&gt;`; check the JS/TS tracks or escape in the player
- [ ] F12 Small leftovers: retail map labels show Japanese twice (駅 / 駅); regulations "72 h" axis label stays English; MLA-C01 has 4 lessons with 9 blocks (brief says 4–8)
- [x] F13 Course briefs: tell writers to use "Select TWO." (the engine adds the count otherwise) and to keep temp files in a per-course scratch subfolder (2026-12-24)

---

## Phase 1: Foundations: checks, standards, templates

**Done when:** every push is checked automatically, and each content type has a written standard and a working template.

### Automatic checks
- [x] 1.1 GitHub Actions: run `llcheck.sh` on every track, EN + JA, on every push (2026-12-24) — `check.yml` lessons job, EN + JA, with Japanese fonts; also flags clipped text
- [x] 1.2 GitHub Actions: run `i18n-check.mjs` and `build_catalog.mjs`; fail on errors or `null` translations (2026-12-24)
- [x] 1.3 Build check: fail if a track has no school, NEEDS entry, level or time estimate (2026-12-24) — `scripts/check_site.py` (school, NEEDS, 4 levels, quiz + Try-it per lesson, cheat sheet, project, no FILL-IN, no `null`, paths)

### Standards & templates
- [x] 1.4 Content style guide: write up Part A as `CONTRIBUTING.md` (levels, quiz rules, notes vs code panels, naming, originality) (2026-12-24)
- [x] 1.5 `SOURCES.md` listing the source of every data file (2026-12-24)
- [x] 1.6 Domain track template (the fixed 4-level outline, glossary, KPI cheat sheet, architecture diagram) (2026-12-24) — `python scripts/new_track.py <slug> --domain`
- [x] 1.7 Course template for exam-prep courses (reuse the AWS course structure) (2026-12-24) — `python scripts/new_course.py` + `scripts/templates/course/`
- [x] 1.8 Builder brief for new tracks saved in the repo (`scripts/new-track-brief.md`), so it no longer lives only in a scratchpad (2026-12-24)

---

## Phase 2: Site restructure: Schools

**Done when:** the site matches [Part B](#part-b-target-site-structure), and all old links and saved progress still work.

### Data
- [x] 2.1 School for every track: `assets/data/schools.json`, used by `scripts/schools.py`, `hub_meta.py` and the header (2026-12-23)
- [x] 2.2 All 59 tracks mapped into 7 schools with sub-groups; Industries & Domains shows as coming soon (2026-12-23)

### Pages & navigation
- [x] 2.3 New top navigation: Home · Schools ▾ · Paths · My progress · JLPT Books (separate) · About (2026-12-23). Projects, Research, Exams and Practice get added when those pages exist (Phases 4 and 6)
- [x] 2.4 8 school pages (`schools/<id>.html`) + `schools/index.html`, with a text filter and All / No prerequisites / Started / New (2026-12-23)
- [x] 2.5 Home page: site numbers, continue where you left off, school tiles, courses, tools (2026-12-23)
- [x] 2.5b Home dashboard extras: personal goal and reviews due (after Phase 4) (2026-12-24) — Today card (goal ring, streak, reviews and flashcards due)
- [x] 2.6 "Start here if you're new to…" picker on the home page (2026-12-24)
- [x] 2.7 Paths page grouped by school; search and progress show the school (catalog sections = schools) (2026-12-23)
- [x] 2.8 One accent colour per school, light and dark (`.s-<id>` in `rk.css`) (2026-12-23)
- [ ] 2.9 `projects.html`, `research.html`, `exams.html`, `practice.html`: built with their content in Phases 4 and 6 (no empty pages)
  - Done so far (2026-12-24): `exams.html` and `practice.html` are live and in the top navigation; Projects and Research come with Phase 6

### Quality
- [x] 2.10 Track URLs unchanged, 0 broken links in 3,802 pages, lesson checks pass; JLPT Books pages changed only in the shared header (2026-12-23)
- [x] 2.11 Accessibility pass (keyboard navigation, contrast, reduced-motion mode for animations) (2026-12-24) — headings fixed, skip link, focus styles, reduced motion; light-theme accent used only for borders
- [x] 2.12 Phone performance check (page weight, first load). Layout at 390 px checked visually on 2026-12-23 (2026-12-24) — gzip: home 38K, track pages 142–209K; AWS course 407K (see follow-up F2)
- [x] 2.13 `README.md` updated with the Schools structure and rebuild order (2026-12-23)

---

## Phase 3: Japanese: original JLPT N5–N1

**Done when:** every JLPT level has original Live Learning lessons and an original JLPT course, all written by us.
School: **6. Japanese & Languages**. Follow [A1](#a1-originality--copyright-all-content) strictly.

**JLPT Books Learning stays as it is.** The existing book-based course (`courses/japanese-jlpt`) is not changed.
Everything in this phase is new, original material that lives beside it as a separate offering.

### Live Learning tracks (4 levels each)
Each level gets grammar animations, kanji stroke animations, vocabulary in context, reading with tap-to-see furigana,
listening with original audio, quizzes, a cheat sheet and a mini project.
- [x] 3.1 JLPT N5: hiragana, katakana, basic grammar, 100 kanji, self-introduction (2026-12-24)
- [x] 3.2 JLPT N4: verb forms, giving and receiving, 300 kanji, daily conversations (2026-12-24)
- [x] 3.3 JLPT N3: deepen the current track (12 lessons) to 4 levels (2026-12-24) — done in 5324e90b
- [x] 3.4 JLPT N2: formal grammar, newspaper-style reading, workplace topics (2026-12-24)
- [x] 3.5 JLPT N1: deepen the current track (12 lessons) to 4 levels (2026-12-24) — done in 5324e90b

### New course: JLPT Original (per level, N5–N1, all our own material)
- [x] 3.6 Course set-up: its own folder (e.g. `courses/jlpt-original`), on the course template (1.7) (2026-12-24) — five courses `courses/jlpt-original-n5` … `-n1`; `scripts/jlpt_engine_ext.py` adds furigana, example/listening blocks, reading passages and audio questions; brief in `scripts/jlpt-original-brief.md`
- [x] 3.7 Grammar: our own explanations, example sentences and quizzes (2026-12-24) — 8–10 lessons per level + a 29–32 pattern cheat sheet
- [x] 3.8 Vocabulary: level word lists (from JMdict) with our own example sentences (2026-12-24) — themed lessons with our own lists and sentences; no JMdict file imported yet (full level lists still open)
- [x] 3.9 Kanji: KANJIDIC2 data + our own example words and sentences + stroke order (2026-12-24) — kanji tables (on/kun/meaning/our words) in the Vocabulary & kanji domain; stroke order stays in the Live Learning tracks; KANJIDIC2 import still open
- [x] 3.10 Reading: our own short and long passages (emails, notices, essays, articles) (2026-12-24)
- [x] 3.11 Listening: our own scripts + generated audio (2026-12-24) — browser ja-JP speech; 4 printed options where the real test has 3 (checker needs 4+)
- [x] 3.12 Mock tests: one full original mock exam per level, timed, in the official format (2026-12-24) — two per level, 52–64 questions, official total time
- [x] 3.13 Flashcards built from the original data (2026-12-24) — from each lesson's key terms + glossary (66–82 terms per level)

### Linking
- [x] 3.14 School 6 page shows three clear choices per level: Live Learning (animated) · JLPT Original · JLPT Books Learning
  - Done so far (2026-12-23): the Japanese & Languages school page shows the animated JLPT tracks and JLPT Books Learning separately; JLPT Original is added when it exists
  - 2026-12-24: the five JLPT Original courses are on the school page as course cards
  - 2026-12-25: a "three ways to study each level" block (N5–N1 rows: Live Learning · JLPT Original + mock exams · JLPT Books Learning) heads the school page, EN + JA
- [x] 3.15 Cross-link each JLPT Live Learning track ↔ its JLPT Original level ↔ its mock exam (JLPT Books Learning keeps its current links) (2026-12-25) — each track sidebar links to its JLPT Original level and its mock exams; each course's resources link back to its track. Japanese of the sidebar link shows after the next full build
- [x] 3.16 "Pass JLPT N5 → N1" learning path using the original material (2026-12-24)

---

## Phase 4: Learning features

**Done when:** every track has an exam and a certificate, and learners have daily review and motivation tools.

### Exams & certificates
- [x] 4.1 Exam engine: timed, question bank, scoring, review of mistakes (shared by track exams and mock exams) (2026-12-24) — `assets/js/site-learn.js`
- [x] 4.2 Final exam per track (2026-12-24) — `exam.html?t=<track>`, 24 questions from all four levels
- [x] 4.3 Printable completion certificate per track (2026-12-24) — `certificate.html?t=<track>`
- [x] 4.4 Placement test: suggests a starting level and a learning path (2026-12-24) — `exam.html?t=<track>&place`
- [x] 4.5 Fill in `exams.html` (exams available, certificates earned) (2026-12-24)

### Practice
- [x] 4.6 Cross-track flashcard review from cheat-sheet terms (spaced repetition) (2026-12-24) — Leitner boxes 1/3/7/14/30/60 days
- [x] 4.7 Fill in `practice.html` (today's reviews across everything) (2026-12-24)
- [x] 4.8 Printable cheat sheets (print / PDF view) (2026-12-24) — already existed

### Motivation
- [x] 4.9 Daily goals and streaks on the progress page (2026-12-24)
- [x] 4.10 Weekly summary (2026-12-24)
- [x] 4.11 Badges for finished levels and paths (2026-12-24) — 17 badges

---

## Phase 5: Content wave 1: work stack & AI-era skills

**Done when:** these tracks are live with 4 levels each, translated, and added to learning paths.

### Finish started topics (School 1)
- [x] 5.1 Recommender Systems (2026-12-24)
- [x] 5.2 Time Series (2026-12-24)
- [x] 5.3 Vector Databases (2026-12-24)

### Work-stack tracks (School 2 unless noted)
- [x] 5.4 TypeScript (2026-12-24)
- [x] 5.5 React (2026-12-24)
- [x] 5.6 Node.js & Express APIs (2026-12-24)
- [x] 5.7 MongoDB (2026-12-24)
- [x] 5.8 Python & FastAPI (2026-12-24)
- [x] 5.9 HTTP & Web Basics (2026-12-24)
- [x] 5.10 API Design (2026-12-24)
- [x] 5.11 Software Testing (2026-12-24)
- [x] 5.12 Clean Code & Refactoring (2026-12-24)
- [x] 5.13 Linux & Shell (School 3) (2026-12-24)
- [x] 5.14 Docker & Kubernetes (School 3) (2026-12-24)

### AI-era skills (School 1)
- [x] 5.15 Prompt Engineering (2026-12-24)
- [x] 5.16 Building with AI APIs (tool use, streaming, cost and latency) (2026-12-24)
- [x] 5.17 MCP & Agent Tooling (2026-12-24)
- [x] 5.18 AI for Everyday Work (research, writing, analysis) (2026-12-24)
- [x] 5.19 AI Literacy for Non-engineers (2026-12-24)

### Paths
- [x] 5.20 New paths: "Full-stack Developer (React + Node + MongoDB)", "AI App Builder" (2026-12-24)

---

## Phase 6: Projects & Research launch

**Done when:** `projects.html` and `research.html` are live with a first batch, and learners can keep a portfolio.

### Platform
- [x] 6.1 Project page template + `projects.html` catalogue with filters (level, school, time, skills) (2026-12-24)
- [x] 6.2 Portfolio section on the progress page (finished projects + links to the learner's repos) (2026-12-24)
- [x] 6.3 Paper page template + `research.html` with a paper timeline / family tree (2026-12-24)
- [x] 6.4 "Paper of the week" on the home page and What's new (2026-12-24)

### Projects: first batch
Beginner (a weekend)
- [x] 6.5 Personal portfolio website (HTML/CSS) (2026-12-24)
- [x] 6.6 To-do app with local storage (JavaScript) (2026-12-24)
- [x] 6.7 CLI expense tracker (Python) (2026-12-24)
- [x] 6.8 Weather dashboard using a public API (2026-12-24)
- [x] 6.9 Kana flashcard game (Japanese + JavaScript) (2026-12-24)
- [x] 6.10 SQL analysis of a sample sales dataset (2026-12-24)

Intermediate (1–2 weeks)
- [x] 6.11 Full-stack notes app (React + Node/Express + MongoDB, JWT login) (2026-12-24)
- [x] 6.12 REST API with FastAPI + tests + Docker (2026-12-24)
- [x] 6.13 Chat app with WebSocket (2026-12-24)
- [x] 6.14 Data pipeline: ingest → clean → store → dashboard (2026-12-24)
- [x] 6.15 Image classifier with transfer learning (2026-12-24)
- [x] 6.16 CI/CD pipeline for a small app (lint, test, deploy) (2026-12-24)
- [x] 6.17 Serverless URL shortener on AWS (Lambda, API Gateway, DynamoDB) (2026-12-24)

AI
- [x] 6.18 RAG chatbot over your own documents (2026-12-24)
- [x] 6.19 AI agent with tools (search, calculator, calendar) (2026-12-24)
- [x] 6.20 Meeting-minutes generator (transcript → JP/EN minutes) (2026-12-24)
- [x] 6.21 Japanese tutor bot (grammar check + explanations) (2026-12-24)
- [x] 6.22 LLM evaluation harness (test set, scoring, report) (2026-12-24)
- [x] 6.23 Fine-tune a small model with LoRA (2026-12-24)
- [x] 6.24 Voice assistant (speech-to-text → LLM → text-to-speech) (2026-12-24)
- [x] 6.25 Multimodal app: describe an image / read a receipt (2026-12-24)
- [x] 6.26 MCP server that connects an AI to a real data source (2026-12-24)

Japanese
- [x] 6.27 Record a 2-minute self-introduction (自己紹介) for a Japanese interview (2026-12-24)
- [x] 6.28 Translate a small app's UI into Japanese (i18n) (2026-12-24)
- [x] 6.29 Business email set (request, apology, follow-up) (2026-12-24)
- [x] 6.30 Original graded reader story at your JLPT level (2026-12-24)

### Research: first batch
Paper-reading skills
- [x] 6.31 How to Read a Research Paper (three-pass method, reading the maths, checking claims) (2026-12-24)
- [x] 6.32 How to Find Papers (arXiv, Semantic Scholar, citation trails) (2026-12-24)
- [x] 6.33 Reproducing a Paper (from paper to working code) (2026-12-24)
- [x] 6.34 Writing a Research Paper / Technical Report (2026-12-24)
- [x] 6.35 Research Methods & Statistics for Experiments (baselines, ablations, significance) (2026-12-24)

LLM & generative AI papers (match the existing AI tracks)
- [x] 6.36 Attention Is All You Need (Transformer, 2017) (2026-12-24)
- [x] 6.37 BERT (2018), GPT-2 (2019), GPT-3 (2020) (2026-12-24)
- [x] 6.38 Scaling Laws (2020), Chinchilla (2022) (2026-12-24)
- [x] 6.39 InstructGPT / RLHF (2022), Constitutional AI (2022), DPO (2023) (2026-12-24)
- [x] 6.40 Chain-of-Thought (2022), ReAct (2022), Toolformer (2023) (2026-12-24)
- [x] 6.41 RAG (2020), Dense Passage Retrieval (2020) (2026-12-24)
- [x] 6.42 LoRA (2021), QLoRA (2023) (2026-12-24)
- [x] 6.43 Mixture of Experts (2021), FlashAttention (2022) (2026-12-24)
- [x] 6.44 Diffusion: DDPM (2020), Latent Diffusion (2021) (2026-12-24)
- [x] 6.45 CLIP (2021), Vision Transformer (2020) (2026-12-24)
- [x] 6.46 Mechanistic interpretability (induction heads, sparse autoencoders) (2026-12-24)
- [x] 6.47 Reading paths: "Path to Transformers", "Path to Modern LLMs" (2026-12-24)

---

## Phase 7: Domain knowledge (industries)

**Done when:** the Industries & Domains school is live with the cross-domain basics and wave 1 domains.
School: **8. Industries & Domains**. Use the domain template (1.6).

### 7A. Cross-domain basics (first)
- [x] 7.1 How to Learn a New Domain Fast (questions to ask clients, reading a business process) (2026-12-24)
- [x] 7.2 ERP Basics (finance, sales, purchasing, inventory: what SAP-type systems do) (2026-12-24)
- [x] 7.3 CRM & Customer Service (call centres, tickets, customer journey) (2026-12-24)
- [x] 7.4 Industry Regulations Overview (GDPR, APPI 個人情報保護法, HIPAA, PCI DSS, ISO 27001) (2026-12-24)
- [x] 7.5 AI Use Cases by Industry (one map across all domains) (2026-12-24)

### 7B. Wave 1 domains (the biggest client markets)
- [x] 7.6 Retail (store ops, merchandising, POS, inventory, omnichannel, demand forecasting) (2026-12-24)
- [x] 7.7 E-commerce (catalogue, cart, payments, fulfilment, recommendations, marketplaces) (2026-12-24)
- [x] 7.8 Power Generation & Power Plants (thermal, nuclear, hydro; plant ops, SCADA, maintenance, outages) (2026-12-24)
- [x] 7.9 Renewable Energy (solar, wind, storage, forecasting, PPAs) (2026-12-24)
- [x] 7.10 Power Grid & Transmission (grid balancing, smart grid, demand response, Japan 50/60 Hz split) (2026-12-24)
- [x] 7.11 Healthcare & Hospitals (patient flow, EHR/EMR, HL7 / FHIR, departments) (2026-12-24)
- [x] 7.12 Banking (accounts, loans, core banking, payments, KYC / AML) (2026-12-24)
- [x] 7.13 Insurance (life, non-life, underwriting, claims, actuarial basics) (2026-12-24)
- [x] 7.14 Manufacturing (production planning, MES, quality, lean, kaizen, TPS) (2026-12-24)
- [x] 7.15 Logistics & Warehousing (WMS, TMS, last mile, the Japan 2024 logistics problem) (2026-12-24)
- [x] 7.16 IT Services & System Integration (Japan SIer model, 受託開発, offshore) (2026-12-24)

### 7C. Domain projects & research
- [x] 7.17 Retail: demand forecast + inventory reorder dashboard (2026-12-24)
- [x] 7.18 E-commerce: product recommendation engine (2026-12-24)
- [x] 7.19 Energy: power plant sensor anomaly detection (2026-12-24)
- [x] 7.20 Energy: solar output forecasting (2026-12-24)
- [x] 7.21 Healthcare: appointment booking system with FHIR-style data (2026-12-24)
- [x] 7.22 Finance: transaction fraud detection (2026-12-24)
- [x] 7.23 Manufacturing: predictive maintenance from machine data (2026-12-24)
- [x] 7.24 Logistics: delivery route optimisation (2026-12-24)
- [x] 7.25 Domain research pages: AI for healthcare, energy forecasting, recommender systems, predictive maintenance, fraud detection (2026-12-24)
- [x] 7.26 Domain paths: Retail AI Engineer, Energy Data Engineer, Healthcare IT Consultant (2026-12-24)

### 7D. Wave 2 domains
Commerce & consumer
- [x] 7.27 Consumer Goods / FMCG (brands, distribution, trade promotion) (done 2026-12-25)
- [x] 7.28 Food & Beverage / Restaurants (menu engineering, ordering, food safety) (done 2026-12-25)
- [x] 7.29 Fashion & Apparel (seasons, sizing, returns) (done 2026-12-25)
- [x] 7.30 Hospitality & Hotels (PMS, revenue management, booking channels) (done 2026-12-25)
- [x] 7.31 Travel & Airlines (GDS, fares, loyalty, operations) (done 2026-12-25)

Energy & utilities
- [x] 7.32 Electricity Markets & Retail (JEPX, tariffs, smart meters, billing) (done 2026-12-25)
- [x] 7.33 Oil & Gas (upstream, midstream, downstream, refinery ops) (done 2026-12-25)
- [x] 7.34 Water & Utilities (treatment, distribution, leak detection) (done 2026-12-25)
- [x] 7.35 Hydrogen & Decarbonisation (GX, carbon accounting, Scope 1–3) (done 2026-12-25)

Health & life sciences
- [x] 7.36 Health Insurance & Claims (Japan 国民皆保険, claims, レセプト) (done 2026-12-25)
- [x] 7.37 Pharmaceuticals (drug discovery, clinical trials, GxP, pharmacovigilance) (done 2026-12-25)
- [x] 7.38 Medical Devices (regulation, quality systems, IoT devices) (done 2026-12-25)
- [x] 7.39 Digital Health & Telemedicine (done 2026-12-25)
- [x] 7.40 Elderly Care / Nursing Care (介護, Japan's ageing society) (done 2026-12-25)
- [x] 7.41 Healthcare Data & Privacy (de-identification, consent, security) (done 2026-12-25)

Financial services
- [x] 7.42 Payments & Cards (card networks, QR payments, settlement) (done 2026-12-25)
- [x] 7.43 Capital Markets & Trading (orders, exchanges, risk) (done 2026-12-25)
- [x] 7.44 Asset & Wealth Management (done 2026-12-25)
- [x] 7.45 FinTech & Digital Banking (done 2026-12-25)
- [x] 7.46 Accounting, Audit & Tax (for system builders: ledgers, J-SOX, インボイス制度) (done 2026-12-25)

Industry & manufacturing
- [x] 7.47 Automotive (supply chain, EVs, connected cars, software-defined vehicles) (done 2026-12-25)
- [x] 7.48 Semiconductors & Electronics (done 2026-12-25)
- [x] 7.49 Chemicals & Materials (done 2026-12-25)
- [x] 7.50 Industrial IoT & Smart Factory (OT vs IT, PLC, digital twins, predictive maintenance) (done 2026-12-25)
- [x] 7.51 Construction & Real Estate (BIM, project control, property management) (done 2026-12-25)
- [x] 7.52 Aerospace & Defence basics (done 2026-12-25)

Supply chain & mobility
- [x] 7.53 Supply Chain Management (plan, source, make, deliver; S&OP) (done 2026-12-25)
- [x] 7.54 Transportation & Railways (operations, ticketing, IC cards) (done 2026-12-25)
- [x] 7.55 Shipping & Ports (done 2026-12-25)
- [x] 7.56 Mobility & Ride-sharing / MaaS (done 2026-12-25)

Public sector & society
- [x] 7.57 Government & Public Services (My Number, digital government, procurement) (done 2026-12-25)
- [x] 7.58 Education & EdTech (LMS, assessments, school systems) (done 2026-12-25)
- [x] 7.59 Smart Cities (done 2026-12-25)
- [x] 7.60 Agriculture & AgriTech (smart farming, food supply) (done 2026-12-25)
- [x] 7.61 Environment & Sustainability (ESG reporting, carbon data) (done 2026-12-25)
- [x] 7.62 Non-profits & NGOs (done 2026-12-25)

Tech, media & services
- [x] 7.63 Telecommunications (networks, 5G, billing, OSS/BSS) (done 2026-12-25)
- [x] 7.64 Media & Entertainment (streaming, rights, ads, games, anime industry) (done 2026-12-25)
- [x] 7.65 Advertising & Marketing Tech (ad tech, CRM, attribution) (done 2026-12-25)
- [x] 7.66 SaaS Business (subscriptions, churn, MRR / ARR, pricing) (done 2026-12-25)
- [x] 7.67 Human Resources & HR Tech (payroll, attendance, talent) (done 2026-12-25)
- [x] 7.68 Legal & LegalTech (contracts, compliance, e-discovery) (done 2026-12-25)
- [x] 7.69 Sports & Fitness business (done 2026-12-25)

---

## Phase 8: Smart features (static, GitHub Pages only)

**Decided 2026-12-25:** the site stays on GitHub Pages: no backend, no API key in the site, no sign-in server. Every feature below runs in the browser and keeps any personal data in `localStorage`. The old items "choose a backend", "sign-in or daily limit" and "review the tutor pilot" are dropped.

**Done when:** 8.1–8.6 work on their pilot tracks and are rolled out where they fit; 8.7 stays optional.

### Built from content we write
- [x] 8.1 "What changed in 2026" notes and a last-updated date on fast-moving AI lessons (from `assets/data/lesson-dates.json`) (2026-12-25) — "Last updated" pill from lesson-dates.json (over http) + `assets/js/changes.js` notes on 13 AI lessons
- [x] 8.2 "Explain it again, simpler": a simpler explanation written into the lesson data, shown with a toggle (pilot: LLM track) (2026-12-25) — optional `<track>/simpler.js`; written for all 23 llm lessons; rollout to other tracks open
- [x] 8.3 Try-it feedback: per-task answer checks and staged hints written by us, no AI call (pilot: one coding track) (2026-12-25) — practice Try-its take `checks` + 3 staged hints; all 15 typescript Try-its; rollout open

### Built from rules in the browser
- [x] 8.4 Personal learning plan: pick a goal and a date ("pass JLPT N3 by July"); a JS planner spreads lessons over the weeks and moves weak topics forward using quiz scores stored in the browser (2026-12-25) — `plan.html` (path / school / tracks / JLPT goal, date, hours; weak topics first; auto re-plan; print, export/import)
- [x] 8.5 Conversation practice: scripted branching dialogues (business meetings, negotiation, daily-life scenes), spoken with the browser's ja-JP voice; optional speech input where the browser supports it (pilot: JLPT N3) (2026-12-25) — `conversation.html`: 4 N3 scenes + 2 business scenes, ja-JP voice, optional speech input
- [x] 8.6 Project self-review: a checklist and rubric per project, scored in the browser, with a printable summary for the portfolio (2026-12-25) — self-review rubric on every project page (needs `library.py` + `build.py` run to appear)

### Optional
- [x] 8.7 Bring-your-own-key tutor: a learner pastes their own API key, kept only in their browser and sent only to the model provider; answers from the current lesson. Off by default, clearly labelled. Never a site-owned key. (2026-12-25) — `courses/live-learning/assets/js/tutor.js`, off by default, key only in the browser

---

## Phase 9: Exam-prep courses

**Done when:** each course is live on the course template (1.7) with original questions and a mock exam on the exam engine (4.1).

- [x] 9.1 AWS Certified Cloud Practitioner (CLF-C02) (School 3) (2026-12-24)
- [x] 9.2 AWS Solutions Architect Associate (SAA-C03) (School 3) (2026-12-24)
- [x] 9.3 AWS Developer Associate (DVA-C02) (School 3) (2026-12-24)
- [x] 9.4 AWS Machine Learning Engineer Associate (MLA-C01) (School 1) (2026-12-24)
- [x] 9.5 Microsoft Azure AI Fundamentals (AI-900) (School 1) (2026-12-24)
  - Note: AI-900 was retired on 30 June 2026 (now AI-901). The course follows the last AI-900 outline and says so on its card and status line. Consider an AI-901 course.
- [x] 9.6 Google Cloud Generative AI Leader (School 1) (2026-12-24)
- [x] 9.7 Kubernetes CKAD (School 3) (2026-12-24)
- [x] 9.8 Japan IT Passport (ITパスポート) (School 2) (2026-12-24)
  - Note: IPA has announced a new exam system from April 2027; recheck the syllabus when the details are published.
- [x] 9.9 Japan Fundamental Information Technology Engineer (基本情報技術者) (School 2) (2026-12-24)
- [x] 9.10 PMP / Project Management exam prep (School 4) (2026-12-24)
  - Note: built on PMI's 2021 Examination Content Outline; PMI has announced a 2026 update. Recheck when the new outline is in force.
- [x] 9.11 Scrum PSM I exam prep (School 4) (2026-12-24)
- [x] 9.12 Business Japanese Test (BJT) prep (School 6) (2026-12-24)

---

## Phase 10: Content backlog by school

Pick up school by school once Phase 2 is done. Each item is a 4-level track unless noted.

### School 1: AI & Data
- [x] 10.1 Math for ML (linear algebra, calculus, probability) (done 2026-12-25)
- [x] 10.2 Data Visualization (done 2026-12-25)
- [x] 10.3 Analytics Engineering (dbt, data modelling, warehouses) (done 2026-12-25)
- [x] 10.4 Spark & Big Data (done 2026-12-25)
- [x] 10.5 Experimentation & A/B Testing (done 2026-12-25)
- [x] 10.6 Graph ML & Knowledge Graphs (done 2026-12-25)
- [x] 10.7 Search & Ranking (done 2026-12-25)
- [x] 10.8 Small & Local Models (quantization, on-device AI) (done 2026-12-25)
- [x] 10.9 AI Infrastructure (GPUs, serving, batching, caching) (done 2026-12-25)
- [x] 10.10 Papers: foundational AI: Backpropagation (1986), LeNet (1998), AlexNet / VGG / ResNet, Word2Vec / GloVe, Seq2Seq & Attention (2014), Dropout / BatchNorm / Adam, GANs / VAEs, DQN / AlphaGo (done 2026-12-25)

### School 2: Software Engineering
Languages
- [x] 10.11 JavaScript (modern ES, async, the DOM) (done 2026-12-25)
- [x] 10.12 Python Deep Dive (typing, packaging, async, performance) (done 2026-12-25)
- [x] 10.13 Go (done 2026-12-25)
- [x] 10.14 Java & Spring Boot (done 2026-12-25)
- [x] 10.15 C# & .NET (done 2026-12-25)
- [x] 10.16 Rust Basics (done 2026-12-25)
- [x] 10.17 Regular Expressions (done 2026-12-25)

Computer science
- [x] 10.18 Operating Systems (processes, memory, files, concurrency) (done 2026-12-25)
- [x] 10.19 Databases Internals (indexes, transactions, replication) (done 2026-12-25)
- [x] 10.20 Distributed Systems (consensus, queues, eventual consistency) (done 2026-12-25)
- [x] 10.21 Compilers & How Code Runs (done 2026-12-25)
- [x] 10.22 Coding Interview Patterns (two pointers, sliding window, DP…) (done 2026-12-25)
- [x] 10.23 Papers: classic CS: Turing (1950), Shannon (1948), Codd (1970), Lamport (1978), MapReduce / GFS / Bigtable, Dynamo, Paxos / Raft, Bitcoin, PageRank + "Distributed Systems Classics" reading path (done 2026-12-25)

Web & mobile
- [x] 10.24 HTML & CSS (layout, responsive, accessibility) (done 2026-12-25)
- [x] 10.25 Next.js (done 2026-12-25)
- [x] 10.26 GraphQL (done 2026-12-25)
- [x] 10.27 Mobile Apps (React Native / Flutter) (done 2026-12-25)
- [x] 10.28 Web Performance (done 2026-12-25)

### School 3: Cloud, DevOps & Security
- [x] 10.29 Computer Networks Deep Dive (TCP/IP, DNS, TLS) (done 2026-12-25)
- [x] 10.30 Microservices & Event-driven Architecture (done 2026-12-25)
- [x] 10.31 Serverless on AWS (Lambda, API Gateway, Step Functions, DynamoDB) (done 2026-12-25)
- [x] 10.32 Infrastructure as Code (Terraform / CDK) (done 2026-12-25)
- [x] 10.33 Observability (logs, metrics, tracing, alerting) (done 2026-12-25)
- [x] 10.34 Site Reliability Engineering (SLOs, incidents, postmortems) (done 2026-12-25)
- [x] 10.35 OWASP Top 10 hands-on (done 2026-12-25)
- [x] 10.36 Cloud Security on AWS (done 2026-12-25)
- [x] 10.37 Identity & Auth (OAuth 2.0, OIDC, SSO) (done 2026-12-25)
- [x] 10.38 Secure Coding for AI Apps (prompt injection, data leaks) (done 2026-12-25)

### School 4: Product, Design & Delivery
- [x] 10.39 UX Design Basics (done 2026-12-25)
- [x] 10.40 UI Design & Design Systems (done 2026-12-25)
- [x] 10.41 User Research (done 2026-12-25)
- [x] 10.42 Figma for Developers (done 2026-12-25)
- [x] 10.43 Growth & Product Analytics (done 2026-12-25)
- [x] 10.44 Business Analysis & Requirements (done 2026-12-25)
- [x] 10.45 Agile Coaching & Scrum Master (done 2026-12-25)

### School 5: Business & Career
Business
- [x] 10.46 Startup Basics (idea, MVP, fundraising) (done 2026-12-25)
- [x] 10.47 Sales & Pre-sales for Engineers (done 2026-12-25)
- [x] 10.48 Marketing Basics & Digital Marketing (done 2026-12-25)
- [x] 10.49 Accounting & Finance for Non-finance People (done 2026-12-25)
- [x] 10.50 Contracts & IT Law Basics (Japan + global) (done 2026-12-25)
- [x] 10.51 Strategy & Business Models (done 2026-12-25)

Career
- [x] 10.52 Technical Writing (done 2026-12-25)
- [x] 10.53 Presentation Skills (done 2026-12-25)
- [x] 10.54 Interview Prep (coding, system design, behavioural) (done 2026-12-25)
- [x] 10.55 Freelancing & Consulting (done 2026-12-25)
- [x] 10.56 Working in Japan as an Engineer (done 2026-12-25)

### School 6: Japanese & Languages
- [x] 10.57 Hiragana & Katakana in 7 Days (animated stroke order + games) (done 2026-12-25)
- [x] 10.58 Kanji Builder (radicals, components, mnemonics we write ourselves) (done 2026-12-25)
- [x] 10.59 Japanese Grammar Visualized (particles, verb forms, conditionals as animations) (done 2026-12-25)
- [x] 10.60 Keigo Deep Dive: more real situations (extends `business-japanese`) (done 2026-12-25)
- [x] 10.61 Japanese Pronunciation & Pitch Accent (done 2026-12-25)
- [x] 10.62 Listening Practice (original dialogues, slow / natural speed) (done 2026-12-25)
- [x] 10.63 Conversation Scenes (shopping, station, doctor, city office, restaurant) (done 2026-12-25)
- [x] 10.64 Japanese for Daily Life in Japan (residence card, bank, rent, garbage rules) (done 2026-12-25)
- [x] 10.65 Japanese Email & Chat Writing (Slack/Teams, business email templates) (done 2026-12-25)
- [x] 10.66 Meetings in Japanese (報連相, 根回し, presenting, asking questions) (done 2026-12-25)
- [x] 10.67 Japanese Job Hunting (履歴書, 職務経歴書, interviews) (done 2026-12-25)
- [x] 10.68 Onomatopoeia (擬音語・擬態語) (done 2026-12-25)
- [x] 10.69 Japanese Idioms & Yojijukugo (四字熟語) with our own examples (done 2026-12-25)
- [x] 10.70 Japanese Through Stories (original graded readers N5 → N1) (done 2026-12-25)
- [x] 10.71 Japanese Through Tech (reading docs, specs and error messages) (done 2026-12-25)
- [x] 10.72 English for Japanese Speakers (business English, IT English) (done 2026-12-25)
- [x] 10.73 English Writing for Engineers (done 2026-12-25)

### School 7: Mind & Life
- [x] 10.74 Time & Energy Management (done 2026-12-25)
- [x] 10.75 Public Speaking (done 2026-12-25)
- [x] 10.76 Health & Fitness Basics (done 2026-12-25)
- [x] 10.77 Personal Finance Basics (done 2026-12-25)
- [x] 10.78 Financial Investing Basics (done 2026-12-25)
- [x] 10.79 Physics for Programmers (done 2026-12-25)
- [x] 10.80 Economics Basics (done 2026-12-25)
- [x] 10.81 History of Computing & AI (done 2026-12-25)
- [x] 10.82 Psychology Basics (done 2026-12-25)

### Capstone projects (all schools)
- [x] 10.83 End-to-end SaaS app (auth, billing stub, admin, CI/CD, monitoring) (done 2026-12-25)
- [x] 10.84 Production RAG system (evaluation, guardrails, cost tracking) (done 2026-12-25)
- [x] 10.85 Data platform (warehouse, dbt models, dashboards, data quality checks) (done 2026-12-25)
- [x] 10.86 Industry solution of your choice: requirements → design → build → test → demo (following a real SDLC) (done 2026-12-25)
- [x] 10.87 Research reproduction: rebuild one paper's main result and write a report (done 2026-12-25)

### Already covered (no new track needed)
- [x] Data Structures: exists as `ds`
- [x] Critical Thinking: covered by `decision-making`
- [x] Mindfulness & Focus: covered by `wellbeing`
- [x] Keigo basics: covered by `business-japanese` (deep dive is 10.60)
- [x] JLPT mock exams: moved into Phase 3 (3.12)
- [x] Home page filters and dashboard: merged into Phase 2 (2.4, 2.5)
- [x] "Continue where you left off" card: merged into the dashboard (2.5)

---

## Done

Finished phases and groups move here, with the date.

### Already on the site (as of 2026-12-23, commit cf44e763)

**Totals:** 3 courses · 59 Live Learning tracks · 873 lessons · 2,377 cheat-sheet terms · 11 learning paths · English + 日本語

#### Site & platform
- [x] Hub site "RK Innovation · Learn With RK" joining three sites, live on GitHub Pages (2026-12-22, `ed0f7e09`, `4e180d39`)
- [x] English / 日本語 switch on every page, saved per visitor, `?lang=` links (2026-12-22)
- [x] One shared title bar, header menu and footer on every page (2026-12-22, `aed22638`)
- [x] Per-course themes with light/dark: Home Sage Ivory, Live Neon Rose, AWS Cerulean, JLPT Washi & Shu (2026-12-22)
- [x] JLPT sign-in page removed (2026-12-22, `a67b978b`)
- [x] Site search: `/` in the title bar + `search.html` with filters, EN + JA (2026-12-23, `5324e90b`)
- [x] Learning paths page, 11 paths covering all 59 tracks (2026-12-23)
- [x] My progress page: watched, mastered, quiz scores, reviews due, export / import / reset (2026-12-23)
- [x] What's new page + "New" badge on the home page (2026-12-23)
- [x] Installable app + offline cache (`manifest.webmanifest`, `sw.js`) (2026-12-23)
- [x] Live Learning hub: category tabs, compact live cards, "Live now" stage, Start-here box, "Needs · about N h" lines (2026-12-23, `fac65c8f`, `cf44e763`)
- [x] JLPT course ↔ JLPT Live Learning tracks cross-linked (2026-12-23)

#### Tooling
- [x] `build.py`: shared header/footer/theme + Japanese layer for every page (chunked for the Windows command-line limit)
- [x] `sync.py`: copy AWS + JLPT in from their source folders (skips book scans, audio, PDFs, sign-in page)
- [x] `build_catalog.mjs`: catalogue + lesson first-seen dates, checks paths.json
- [x] `hub_meta.py`: section order, Start-here box, NEEDS lines, real counts, NEW list
- [x] `llcheck.sh` / check-all: play every lesson headlessly, fail on errors and uncaught console errors
- [x] `i18n-strings.mjs` + `i18n-check.mjs` + dictionaries + per-file `force.json`: Japanese dictionary fully filled (0 untranslated)

#### Live Learning content
- [x] All 59 tracks in 4 levels (Foundations / Intermediate / Advanced / Real world) with quizzes, Try-it tasks, cheat sheet and mini project
- [x] Labs ported (`labs.js` in 24 tracks)
- [x] Philosophy core lessons restored (2026-12-23, `3d3ecea6`)
- [x] AWS AI Strategist PDF removed
- [x] JLPT N3 and N1 Live Learning tracks with original content

**Programming Fundamentals** (6)

- [x] Algorithms (`algorithms`, 17 lessons)
- [x] Data Structures (`ds`, 17 lessons)
- [x] Git (`git`, 17 lessons)
- [x] Object-Oriented Programming (`oops`, 19 lessons)
- [x] Design Patterns (`patterns`, 17 lessons)
- [x] Databases & SQL (`sql`, 17 lessons)

**AI & Data** (21)

- [x] AI Agents (`agents`, 16 lessons)
- [x] AI & Machine Learning (`ai`, 27 lessons)
- [x] AI Evaluation & Red-Teaming (`ai-evaluation`, 12 lessons)
- [x] AI Governance & Regulation (`ai-governance`, 12 lessons)
- [x] AI Product Management (`ai-product`, 12 lessons)
- [x] AI Safety (`ai-safety`, 12 lessons)
- [x] Applied AI (`applied-ai`, 12 lessons)
- [x] AI Coding Assistants (`coding-ai`, 16 lessons)
- [x] Computer Vision (`cv`, 17 lessons)
- [x] Emotional AI (`emotional-ai`, 12 lessons)
- [x] Fine-Tuning (`fine-tuning`, 12 lessons)
- [x] Generative Media (`generative-media`, 12 lessons)
- [x] Transformers & LLMs (`llm`, 23 lessons)
- [x] MLOps (`mlops`, 17 lessons)
- [x] Multimodal AI (`multimodal-ai`, 12 lessons)
- [x] Neural Networks: Brain to AI (`neural`, 23 lessons)
- [x] Natural Language Processing (`nlp`, 17 lessons)
- [x] Physical AI (`physical-ai`, 12 lessons)
- [x] RAG & Knowledge Systems (`rag`, 16 lessons)
- [x] Reinforcement Learning (`rl`, 17 lessons)
- [x] Voice AI (`voice-ai`, 12 lessons)

**Data & Analytics** (3)

- [x] Anomaly Detection (`anomaly`, 18 lessons)
- [x] Data Science (`datasci`, 17 lessons)
- [x] Statistics (`stats`, 17 lessons)

**Networking & Security** (2)

- [x] Networking (`networking`, 17 lessons)
- [x] Cybersecurity (`security`, 17 lessons)

**Cloud & DevOps** (2)

- [x] Cloud Computing (`cloud`, 17 lessons)
- [x] DevOps (`devops`, 17 lessons)

**Projects & Delivery** (6)

- [x] Data Engineering (`data-engineering`, 12 lessons)
- [x] Cloud Cost & FinOps (`finops`, 12 lessons)
- [x] Software Development Methodologies (`methodologies`, 16 lessons)
- [x] Product Management (`product-management`, 12 lessons)
- [x] Project Management (`project-management`, 12 lessons)
- [x] System Design (`system-design`, 12 lessons)

**Mind & People** (14)

- [x] How Human Behaviour Works (`behavior`, 17 lessons)
- [x] Coaching & Mentoring (`coaching`, 12 lessons)
- [x] Communication & Influence (`communication`, 12 lessons)
- [x] Cross-Cultural Collaboration (`cross-cultural`, 12 lessons)
- [x] Decision Making & Critical Thinking (`decision-making`, 12 lessons)
- [x] Emotional Intelligence (`emotional-intelligence`, 12 lessons)
- [x] Leadership & Strategy (`leadership`, 12 lessons)
- [x] Learning How to Learn (`learning-to-learn`, 12 lessons)
- [x] Negotiation (`negotiation`, 12 lessons)
- [x] Managing People (`people`, 17 lessons)
- [x] Human Philosophy (`philosophy`, 17 lessons)
- [x] Productivity & Habits (`productivity`, 12 lessons)
- [x] Managing Teams (`teams`, 17 lessons)
- [x] Mindfulness & Wellbeing (`wellbeing`, 12 lessons)

**Language & Culture** (5)

- [x] Business Japanese & Keigo (`business-japanese`, 12 lessons)
- [x] Japanese Culture (`japanese-culture`, 16 lessons)
- [x] Japanese for IT Work (`japanese-it`, 12 lessons)
- [x] JLPT N1 (original practice) (`jlpt-n1`, 12 lessons)
- [x] JLPT N3 (original practice) (`jlpt-n3`, 12 lessons)

#### Courses
- [x] AWS AI Strategist (AIB-C01 exam prep), fully translated
- [x] JLPT Books Learning: JLPT N5–N1 study pages based on books (`courses/japanese-jlpt`), kept unchanged as a separate section
