# Sources

Where every piece of content and data on Learn With RK comes from. Add a row whenever a new data file,
dataset, font or outside source is used (see [CONTRIBUTING.md](CONTRIBUTING.md), "Originality").
Last checked: 2026-12-24.

## Content written for this site

| What | Where | Source |
|---|---|---|
| Live Learning lessons, quizzes, Try-it tasks, cheat sheets, mini projects | `courses/live-learning/<track>/*.js` | Written for this site. People, companies and figures are fictional examples |
| Japanese translations | `scripts/i18n/*.ja.json` → `*.ja.js`, `site.ja.js` | Translated for this site |
| AWS AI Strategist course (AIB-C01 prep) | `courses/aws-ai-strategist/` | Written for this site (source repo `C:\RajLocalWork\AIB`). Follows the public exam guide's domains; questions are original |
| AWS Cloud Practitioner (CLF-C02) course | `courses/aws-clf-c02/` | Written for this site. Follows the public AWS exam guide's domains and weights; every lesson and question is original, and exam facts carry a "check the official page" note |
| AWS Solutions Architect – Associate (SAA-C03) course | `courses/aws-saa-c03/` | Written for this site. Follows the public AWS exam guide's domains and weights; every lesson and question is original, and exam facts carry a "check the official page" note |
| AWS Developer – Associate (DVA-C02) course | `courses/aws-dva-c02/` | Written for this site. Follows the public AWS exam guide's domains and weights; every lesson and question is original, and exam facts carry a "check the official page" note |
| AWS Machine Learning Engineer – Associate (MLA-C01) course | `courses/aws-mla-c01/` | Written for this site. Follows the public AWS exam guide's domains and weights; every lesson and question is original, and exam facts carry a "check the official page" note |
| Microsoft Azure AI Fundamentals (AI-900) course | `courses/azure-ai-900/` | Written for this site. Follows the last public AI-900 skills outline (exam retired 30 June 2026); every lesson and question is original, and exam facts carry a "check the official page" note |
| Google Cloud Generative AI Leader course | `courses/gcp-genai-leader/` | Written for this site. Follows the public Google Cloud exam guide's sections; every lesson and question is original, and exam facts carry a "check the official page" note |
| CKAD course | `courses/ckad/` | Written for this site. Follows the public CNCF curriculum's domains; links to kubernetes.io docs; every lesson and question is original, and exam facts carry a "check the official page" note |
| IT Passport (iパス) course | `courses/it-passport/` | Written for this site. Follows IPA's public syllabus fields; no past exam questions (過去問) used; every lesson and question is original, and exam facts carry a "check the official page" note |
| Fundamental IT Engineer (基本情報) course | `courses/fe-exam/` | Written for this site. Follows IPA's public syllabus areas; our own pseudo-language, no past exam or sample questions used; every lesson and question is original, and exam facts carry a "check the official page" note |
| PMP course | `courses/pmp/` | Written for this site. Follows PMI's public 2021 Examination Content Outline; no PMBOK text or PMI sample questions; every lesson and question is original, and exam facts carry a "check the official page" note |
| Professional Scrum Master I course | `courses/psm-1/` | Written for this site. Follows the Scrum Guide 2020 (CC BY-SA 4.0), explained in our own words and linked; every lesson and question is original, and exam facts carry a "check the official page" note |
| BJT Business Japanese course | `courses/bjt/` | Written for this site. Follows the public test format; all dialogues and emails original, nothing from the JLPT Books course; every lesson and question is original, and exam facts carry a "check the official page" note |
| JLPT Original N5–N1 (5 courses) | `courses/jlpt-original-n5/` … `courses/jlpt-original-n1/` | Written for this site (2026-12-24). Follows the public JLPT section format and timing; every explanation, example sentence, passage, dialogue, quiz and mock-exam question is original, with an original cast (Sakura Systems). Kanji readings and word meanings are general facts written by us (no JMdict/KANJIDIC2 file used yet). Audio is the browser's own Japanese voice (Web Speech API), no recordings. Nothing from the JLPT Books course. Engine extension: `scripts/jlpt_engine_ext.py` |
| Schools, learning paths | `assets/data/schools.json`, `assets/data/paths.json` | Written for this site |
| Home, about, school, paths, progress pages | `*.html`, `schools/` | Written for this site |

## Generated data (built from the files above)

| File | Made by | From |
|---|---|---|
| `assets/data/catalog.json` | `scripts/build_catalog.mjs` | Track pages and lesson files; search, progress and school pages read it |
| `assets/data/lesson-dates.json` | `scripts/build_catalog.mjs` | Git history (first commit date of each lesson), for "New" badges |
| `sitemap.xml` | `scripts/build.py` | The site's pages |
| `schools/*.html`, hub sections | `scripts/schools.py` | `schools.json`, `paths.json`, `catalog.json` |

## JLPT Books Learning (kept separate, unchanged)

| What | Where | Source |
|---|---|---|
| Study notes per book, unit by unit, and quiz data | `courses/japanese-jlpt/` (incl. `assets/data/n1/`) | Study notes based on published JLPT workbooks, written by Raj (source repo `C:\RajLocalWork\Learn JP\LearnJapaneseWithRaj`). The books, scans and audio are never published; `sync.py` skips `book-source/`, PDF and audio files. Kept as its own section and not changed here |

Original Japanese material (Phase 3 in [TASKS.md](TASKS.md)) is written separately and never copied from these notes.

## Planned open data (add a row when first used)

| Dataset | Licence | Use | Credit on |
|---|---|---|---|
| KANJIDIC2 (EDRDG) | CC BY-SA 4.0 | Kanji readings and meanings for JLPT Original | About page + here |
| JMdict / EDICT (EDRDG) | CC BY-SA 4.0 | Word lists for JLPT Original | About page + here |
| KanjiVG | CC BY-SA 3.0 | Kanji stroke order | About page + here |

## Fonts and outside services

| What | Licence | Loaded from |
|---|---|---|
| Inter, JetBrains Mono, Noto Sans JP, Shippori Mincho, IBM Plex Sans/Mono, Bricolage Grotesque | SIL Open Font License 1.1 | Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`) |

No other outside scripts, trackers or analytics are loaded. Progress is kept in the visitor's browser (`localStorage`).

## Research papers (Phase 6)

Each paper page links to the paper and gives its full reference. Explanations and diagrams are our own;
quotes are short and cited. Add each paper to the list below when its page is published.

| Paper | Page | Reference |
|---|---|---|
| (none yet) | | |
