# Wave brief: building one Live Learning track in parallel with other builders

You build **one** track of the Learn With RK site (`c:\RajLocalWork\LearnWithRK`). The folder
`courses/live-learning/<slug>/` was already made by `scripts/new_track.py`. It holds a working starter
lesson per level, and every `FILL-IN` marks text you must replace. Up to 40 other agents are building other
tracks at the same time, so follow the file rules exactly.

## Read first
1. `scripts/new-track-brief.md`: lesson format, stage helpers, paint-the-end-state rule, practice, cheat sheet, project.
2. `CONTRIBUTING.md`: originality (A1), the four levels, quiz rules and notes vs code panels. For industry
   tracks, also read the "Domain tracks" outline.
3. One finished track of the same kind, as a model for depth and polish:
   - code track (`python`): `courses/live-learning/finops/` or `courses/live-learning/sql/`
   - notes track: `courses/live-learning/methodologies/` or `courses/live-learning/communication/`
4. Your own folder's starter files.

## What to build
- **Lessons:** 12–16 in total, 3–4 per level (`core`, `mid`, `adv`, `pro`). Real world (`pro`) means real work
  situations: incidents, trade-offs, client projects, the Japan market where it fits.
- **Lesson content:**
  - each lesson has 8–10 steps that animate a real idea on the 800×450 stage (not slides of text);
  - each lesson has a `LL_DEEPER` entry, plus a 4-question quiz and a Try-it in the matching `practice-<level>.js`.
- **Track extras:** `track.js` has a full cheat sheet (4–6 sections) and a mini project with starter, steps,
  "done" checks and stretch goals.
- **Ids:** lesson ids are lowercase-hyphen and unique in the track. Keep the starter ids
  `<slug>-core` / `-mid` / `-adv` / `-pro` **only if** you keep those lessons; otherwise replace them. Nothing
  is published yet, so renaming them now is fine.
- **Code language:** for JavaScript/TypeScript tracks, set the language to `javascript` or `typescript` (the
  highlighter supports java, javascript, typescript, python, sql, shell, yaml, hcl, dockerfile, notes, git)
  in the lessons' panel and in practice `lang`.
- **Placeholders:** no `FILL-IN` may remain anywhere in your folder.
- **Facts:** be accurate and current. Use fictional companies, people and figures, and check your numbers in
  code (`throw` if they drift). For laws, standards and Japan specifics, state only what you are sure of.
- **Originality:** write in your own words. Never copy textbooks, tutorials, the JLPT Books course
  (`courses/japanese-jlpt`) or official exam questions.

## File rules (parallel work)
- **Edit only:**
  - files inside `courses/live-learning/<slug>/`;
  - your two dictionary files, `scripts/i18n/new/<slug>.ja.json` and `scripts/i18n/new/<slug>.force.json`
    (create them).
- **Never:**
  - edit shared files: `courses/live-learning/assets/*`, the hub `courses/live-learning/index.html`,
    `assets/`, `scripts/*.py|mjs`, `scripts/i18n/*.ja.json` at the top level, `TASKS.md`;
  - run `scripts/build.py`, `schools.py`, `hub_meta.py`, `library.py` or `build_catalog.mjs`;
  - touch git;
  - edit another track.
- **Temporary files** (translation chunks, generators, screenshots) go only in a scratchpad subfolder named
  after your slug, e.g. `<scratchpad>/<slug>/`. Never write to the scratchpad's top folder: other builders run
  at the same time and files there get overwritten. Before you merge a helper's output, check every key comes
  from your own files.
- **Missing feature:** if you need a stage feature the player lacks, do it with your own CSS/JS inside your
  files, and mention it in your report.

## Check in English (as often as you like)
```bash
sh scripts/llcheck.sh <slug>                 # every lesson: ok / warn / FAIL — all must be ok
grep -rn "FILL-IN" courses/live-learning/<slug>/ --include=*.js | grep -v "\.ja\.js" | wc -l   # must be 0
```

## Japanese (your own dictionary, not the shared one)
```bash
F=$(ls courses/live-learning/<slug>/*.js | grep -v '\.ja\.js$')
mkdir -p scripts/i18n/new; [ -f scripts/i18n/new/<slug>.ja.json ] || echo '{}' > scripts/i18n/new/<slug>.ja.json
node scripts/i18n-strings.mjs extract scripts/i18n/new/<slug>.ja.json $F     # adds every string, value null
#   … fill every null with natural Japanese (です/ます in captions; "=" keeps English for code, names, numbers)
node scripts/i18n-strings.mjs apply scripts/i18n/new/<slug>.ja.json $F       # writes the *.ja.js copies
sh scripts/llcheck.sh <slug> index.html ja    # all ok, and no "clipped text" warnings
```
- **Keep the markup:** a translation must keep the same HTML tags, `<b>`, entities, code and numbers as its
  English (`node scripts/i18n-check.mjs` checks this).
- **Short strings:** strings the extractor skips (all-lowercase, very short) can be forced per file in
  `scripts/i18n/new/<slug>.force.json` as `{ "<slug>/core.js": { "english": "日本語" } }`.
- **Room on stage:** Japanese labels are often wider, so leave space. Fix every `clipped text` warning in
  EN and JA, by layout or a shorter wording.
- **Fill every null:** after the final `extract`, no `null` may remain in your `.ja.json`.

## Done when
- `sh scripts/llcheck.sh <slug>` and `sh scripts/llcheck.sh <slug> index.html ja` are all `ok`, with no warnings.
- There are 0 `FILL-IN` and 0 `null` in your dictionary.

## Report
Reply in 3–6 lines:
- the lesson ids per level;
- that llcheck EN and JA are clean;
- anything shared that needs changing (for example a NEEDS line, a better track description, or a player feature).
