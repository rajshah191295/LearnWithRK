# Projects and Research content

The Projects and Research pages are generated from the JSON files in this folder by
`python scripts/library.py`. Do not edit `projects/*.html` or `research/*.html` by hand.

```
scripts/content/projects/<id>.json    one file per project  → projects/<id>.html
scripts/content/papers/<id>.json      one file per paper or paper-reading skill → research/<id>.html
scripts/content/reading-paths.json    ordered reading lists shown on research/index.html
```

`python scripts/library.py --check` validates every file and writes nothing. A plain run writes the pages,
`projects/index.html`, `research/index.html`, `assets/data/library.json` and the Japanese dictionaries
`scripts/i18n/projects.ja.json` and `scripts/i18n/research.ja.json`.

## Text rules

- **Every piece of text is a pair `["English", "日本語"]`.** Both halves are required and must say the same thing.
- **Inline marks:** `` `code` `` becomes code and `**bold**` becomes bold. Use the same marks in both halves.
  No other HTML or Markdown.
- **English:** plain and short. Use simple sentences and active voice, and explain each term the first time it
  appears. Use no hype ("revolutionary", "game-changing").
- **Japanese:** natural です/ます style. Keep technical names in their usual form (`React`, `JWT`, `LoRA`,
  `Transformer`). Write numbers with ASCII digits.
- **Originality (CONTRIBUTING.md, A1):** write everything in your own words. Never copy sentences, figures or
  tables from a paper, book or tutorial. You may quote a paper's title. Keep any other quote to at most
  one short phrase, and give the paper as its source.
- **Facts:** give a number only when you are sure of it, and phrase it carefully ("about 28 BLEU on English→German").
  If you are unsure, describe the result in words instead.

## Project file

```json
{
  "id": "todo-app",                      // = file name; lowercase-hyphen
  "group": "beginner",                   // beginner | intermediate | ai | japanese  (catalogue section)
  "level": "beginner",                   // beginner | intermediate | advanced
  "school": "software",                  // a school id from assets/data/schools.json
  "hours": 10,                           // realistic total hours for a learner at that level
  "stack": ["HTML", "CSS", "JavaScript"],// tool / language names, not translated
  "skills": [["DOM events", "DOM イベント"], ...],              // 3–6, used by the skill filter
  "title": ["To-do app with local storage", "ローカルストレージを使う ToDo アプリ"],
  "summary": ["One sentence for the card.", "カード用の 1 文。"],
  "learn": [[...], ...],                 // 3–5 things the learner will be able to do afterwards
  "build": [[...], ...],                 // 4–7 features the finished project has
  "before": ["git"],                     // 0–4 Live Learning track folder ids worth knowing first
  "steps": [ {"t": ["Milestone", "…"], "d": ["What to do and how to know it works.", "…"]}, ... ],  // 5–8
  "done": [[...], ...],                  // 4–6 checks, each one testable ("Refreshing the page keeps the list")
  "pitfalls": [[...], ...],              // 2–4 common mistakes and how to avoid them
  "stretch": [[...], ...],               // 2–4 optional extras
  "show": ["How to present it: README, screenshots, demo link…", "…"]
}
```

Every project page also gets a **Self-review** rubric (TASKS 8.6): one 0–3 line per `done` check plus four fixed
lines (code quality, README and demo, tests, stretch goals), scored in the browser by `assets/js/library.js`
(`localStorage` `rk-project-review`), with a total, a level and a copyable / printable Markdown summary. Write each
`done` check so it also reads well as a rubric line. The fixed labels live in `L` in `library.py`.

Write steps a learner can follow without a tutorial: say what to build and how to check it, but leave the
code to them. Name real tools and libraries, and use no paid service the learner cannot replace with a free one.

## Paper file (`"kind": "paper"`)

```json
{
  "id": "attention",
  "kind": "paper",
  "year": 2017,
  "authors": "Vaswani et al.",           // first author + et al. (or both names if two)
  "org": "Google Brain, Google Research",
  "venue": "NeurIPS 2017",               // or "arXiv preprint"
  "url": "https://arxiv.org/abs/1706.03762",   // the paper's official arXiv / publisher page only
  "family": "transformer",               // see families below
  "builds": [],                          // ids of papers in this folder it directly builds on
  "tracks": ["llm", "nlp"],              // related Live Learning track ids
  "title": ["Attention Is All You Need", "Attention Is All You Need（Transformer）"],
  "short": ["Transformer", "Transformer"],              // 1–3 words for the timeline
  "one": ["One sentence: what the paper showed.", "…"],
  "problem": ["What was hard or slow before.", "…"],      // 2–4 sentences
  "idea": ["The key idea in plain words.", "…"],         // 2–4 sentences
  "how": [[...], ...],                   // 3–6 steps of how it works
  "results": [[...], ...],               // 2–4 key results (careful with numbers)
  "why": ["Why it matters today.", "…"],
  "limits": [[...], ...],                // 2–3
  "next": [[...], ...],                  // 2–3 what came after (you may name other papers)
  "read": [[...], ...],                  // 3–4 tips: which sections or figures to read first
  "terms": [ {"t": ["Self-attention", "自己注意"], "d": ["…", "…"]}, ... ],   // 3–6
  "quiz": [ {"q": [...], "o": [[...],[...],[...],[...]], "a": 0, "e": [...]}, ... ]  // 3 questions, 4 options, a = index of the right one
}
```

Families: `skills` (reading and research skills), `transformer`, `scaling`, `alignment`, `reasoning`,
`retrieval`, `efficiency`, `generative`, `vision`, `interpretability`, `applied` (AI in an industry: recommenders, forecasting, fraud, healthcare, maintenance).

## Paper-reading skill (`"kind": "skill"`)

Same as a paper, but without `year`, `authors`, `org`, `venue`, `url`, `builds`, `problem`, `idea`, `how`,
`results`, `limits`, `next` or `read`. Add these instead:

```json
  "n": 1,                                // order on the Research page
  "family": "skills",
  "sections": [ {"h": ["Heading", "見出し"], "p": [[...], ...], "list": [[...], ...]}, ... ]   // 4–6 sections; p and list optional
```

## Reading paths (`reading-paths.json`)

```json
[ {"id": "to-transformers", "title": [...], "why": [...],
   "steps": [ {"p": "attention", "note": ["Why read it at this point.", "…"]}, ... ] } ]
```
