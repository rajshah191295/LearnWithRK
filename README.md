# RK Innovation · Learn With RK

Free study website with three courses, one shared look, and English / 日本語 switching.
Live at https://rajshah191295.github.io/LearnWithRK/

## Folders

```
index.html, 404.html          home page and "page not found"
assets/
  css/rk.css                  shared theme (colours, fonts, light/dark) and the RK header/footer
  css/hub.css                 home page layout
  js/rk.js                    language, theme, header menu, loads Japanese copies of scripts
  js/site.ja.js               Japanese text for the home page (generated)
courses/
  live-learning/              animated lessons (24 tracks)
  aws-ai-strategist/          AWS AIB-C01 exam prep
  japanese-jlpt/              JLPT N5–N1 study pages (not translated: only the header switches)
scripts/
  sync.py                     copy the three source folders in again, then build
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

## Updating content

Edit the source folders, then refresh and rebuild:

```bash
cd scripts && npm install && cd ..      # first time only (installs the JavaScript parser)
python scripts/sync.py                   # copy sources in again + build
python scripts/build.py --extract        # list new English text in scripts/i18n/*.ja.json (value null)
```

Translate the new `null` entries in `scripts/i18n/*.ja.json` (or `"="` to keep English), run
`python scripts/build.py`, then commit and push. GitHub Pages republishes in a minute or two.

Sources: `C:\RajLocalWork\Live Learning`, `C:\RajLocalWork\AIB`, `C:\RajLocalWork\Learn JP\LearnJapaneseWithRaj`.
`sync.py` never copies the JLPT `book-source/` (scanned books and audio), `tools/`, or PDF/MP3 files from it,
and removes the JLPT sign-in page.

## Run locally

```bash
python -m http.server 8000
```

Open http://localhost:8000/.
