# RK Innovation · Learn With RK

Free study website with three courses, one shared look, and English / 日本語 switching.
Live at https://rajshah191295.github.io/LearnWithRK/

## Folders

```
index.html, about.html, 404.html   home, about RK, and "page not found"
search.html, paths.html             site search, learning paths
progress.html, whats-new.html       progress dashboard (export/import), recently added lessons
manifest.webmanifest, sw.js         installable app + offline cache
assets/
  css/rk.css                  shared theme tokens (one palette per course, light/dark), RK header/footer
  css/hub.css                 home, about and 404 layout
  css/courses/<course>.css    each course's restyle on top of its own CSS (linked by build.py)
  js/rk.js                    language, theme, header menu, loads Japanese copies of scripts
  js/site.ja.js               Japanese text for the home page (generated)
  js/site-pages.js            the search, paths, progress and what's-new pages (+ the home "New" badge)
  css/features.css            their layout
  data/catalog.json           every track, lesson, cheat-sheet row and course page (generated)
  data/lesson-dates.json      first-seen date of each lesson (generated, kept between runs)
  data/paths.json             the learning paths (edit by hand)
courses/
  live-learning/              animated lessons (42 tracks, 669 lessons)
  aws-ai-strategist/          AWS AIB-C01 exam prep
  japanese-jlpt/              JLPT N5–N1 study pages (not translated: only the header switches)
scripts/
  build_catalog.mjs           write assets/data/catalog.json + lesson-dates.json, check paths.json
  sync.py                     copy AWS and JLPT in again from their source folders, then build
  llcheck.sh                  play every Live Learning lesson headlessly and report errors
  build.py                    add the shared header/footer/theme and the Japanese layer to every page
  i18n-strings.mjs            finds text in JavaScript files and writes their .ja.js copies
  i18n-check.mjs              checks translated text keeps the same HTML, code and spacing
  i18n/*.ja.json              translation dictionaries: { "English": "日本語" }
```

## Language

The dropdown on the right of the header switches between English and 日本語. The choice is saved in the
visitor's browser and used on every page; a first visit shows English. A link can force a language with
`?lang=ja` or `?lang=en`.

Live Learning and AWS AI Strategist are fully translated. Their Japanese comes from the dictionaries in
`scripts/i18n/`: `build.py` tags each block of page text and writes a Japanese copy (`*.ja.js`) of each script.
A string with no Japanese yet shows in English.

The dictionary is shared by every track: one English string has one Japanese value. When a lesson needs a
different word (or must keep English), add a per-file entry to `scripts/i18n/live-learning.force.json`:
`{"rag/advanced.js": {"Region": "="}}`. It also covers short pieces the extractor skips (`" of "`, `" days"`).
Never translate a string that builds an id, is compared, is counted, or is a notes-line lookup unless its
line still contains it. `.join(' and ')` arguments are skipped: put the joiner in a variable instead.

## Themes

Each course has its own palette, set by `data-rk-course` on `<html>`: Home and About use Sage Ivory,
Live Learning Neon Rose, AWS Cerulean Blue and JLPT Washi & Shu. Every palette has light and dark;
with no saved choice the site follows the device setting.

## Live Learning tracks

Live Learning is edited here (this repo is the main copy). A track can go deeper in four levels:
Foundations (`core`), Intermediate (`mid`), Advanced (`adv`) and Real world (`pro`).

- `LL_MORE` scenes add lessons at any level; the sidebar groups lessons by level.
- `practice.js` (`LL_PRACTICE`) adds a 4-question quiz and a Try-it task to a lesson; a full score marks it mastered (★).
- `track.js` (`LL_TRACK`) adds the track's cheat sheet (`#cheatsheet`) and mini project (`#project`).

Tracks with all four levels include LLM, AI Agents, Applied/Physical/Emotional AI, RAG, AI Coding
Assistants, Japanese Culture, the ten Mind & People tracks (communication, decision-making,
emotional-intelligence, negotiation, cross-cultural, productivity, learning-to-learn, wellbeing, leadership,
coaching) and Software Development Methodologies (`methodologies`). Notes tracks (`lang: 'notes'`) show
plain-language notes instead of code; their steps find a notes line by its text.

Check a track after editing:

```bash
sh scripts/llcheck.sh llm               # every lesson: ok / warn / FAIL
```

## Updating content

Edit the files here (Live Learning) or in the source folders (AWS, JLPT), then rebuild:

```bash
cd scripts && npm install && cd ..      # first time only (installs the JavaScript parser)
python scripts/sync.py                   # copy AWS + JLPT in again + build
python scripts/sync.py --only japanese-jlpt   # just one course
python scripts/build.py --extract        # list new English text in scripts/i18n/*.ja.json (value null)
```

Translate the new `null` entries in `scripts/i18n/*.ja.json` (or `"="` to keep English), run
`python scripts/build.py`, then commit and push. GitHub Pages republishes in a minute or two.

Sources: `C:\RajLocalWork\AIB`, `C:\RajLocalWork\Learn JP\LearnJapaneseWithRaj`. Live Learning first came from
`C:\RajLocalWork\Live Learning`; `sync.py --only live-learning` would copy it again and overwrite the edits made here.
Short words the text finder skips (such as `" of "`) can be translated per file in `scripts/i18n/live-learning.force.json`.
`sync.py` never copies the JLPT `book-source/` (scanned books and audio), `tools/`, or PDF/MP3 files from it,
and removes the JLPT sign-in page.

## Site features

- **Search**: a box in the title bar on every page (press `/`; on phones the magnifier button) and
  `search.html?q=…` with all results and filters. It searches `assets/data/catalog.json` in the browser
  (English and Japanese titles, lesson summaries, cheat-sheet terms, AWS lessons, JLPT pages); the file loads
  only when the search box is first used.
- **Learning paths** (`paths.html`): routes defined in `assets/data/paths.json`. A step is a whole track
  (`"track"`), a few of its lessons (`"lessons": [ids]`) or another page (`"url"`). Each has English and
  Japanese text (`t`/`tj`, `why`/`wj`). `build_catalog.mjs` reports steps that point at missing tracks or lessons.
- **My progress** (`progress.html`): watched / mastered / quiz scores / reviews due per track, AWS profiles and
  JLPT flashcards, plus export, import and reset. Export is one JSON file of every `ll-`, `rk-`, `aib-c01-` and
  `ljwr-` key in localStorage (`{ "app": "learn-with-rk", "v": 1, "data": { key: value } }`).
- **What's new** (`whats-new.html`): lessons whose first-seen date is in the last 60 days, by date and track;
  the home page shows a "New" count since the visitor last opened it.
- **Offline**: `sw.js` caches what the visitor opens (pages network-first, scripts/styles/data/images
  stale-while-revalidate) and precaches only the shell. Change `VERSION` in `sw.js` to drop old caches.
- Footer links to these pages are added by `rk.js` on every page.

After adding or renaming lessons, rebuild the catalog (it runs every track's scripts in a sandbox, so it
never needs a browser):

```bash
node scripts/build_catalog.mjs    # prints counts, missing Japanese titles and any script errors
```

New lesson ids get today's date in `lesson-dates.json`; existing dates are never changed.

## Run locally

```bash
python -m http.server 8000
```

Open http://localhost:8000/.
