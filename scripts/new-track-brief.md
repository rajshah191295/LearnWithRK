# Builder brief: a new Live Learning track

Hand this to whoever builds a track (a person or an AI agent). It assumes [CONTRIBUTING.md](../CONTRIBUTING.md)
(originality, levels, quiz rules) and adds the technical detail.

## 0. Start from the template

```bash
python scripts/new_track.py <slug> "<Title>" --school <school-id> --group "<Group title>" \
    [--lang python|notes] [--needs "English" "日本語"] [--desc "One line"] [--domain]
python scripts/build.py      # adds the site header, so the page and the lesson check can run
sh scripts/llcheck.sh <slug>  # the four starter lessons pass
```

The slug becomes the URL (`courses/live-learning/<slug>/`) and the `ll-` progress key: **never rename it later**.

## 1. Files in a track folder

| File | Holds |
|---|---|
| `index.html` | Page shell; loads the player, the four level files, the practice files and `track.js` |
| `core.js` · `intermediate.js` · `advanced.js` · `realworld.js` | Lessons of each level (`LL_MORE`) + Go deeper (`LL_DEEPER`) |
| `core.css` … `realworld.css` | Styles of that level's lessons; every selector starts with the track prefix |
| `practice-<level>.js` | Quiz + Try-it per lesson (`LL_PRACTICE`, keyed by lesson id) |
| `track.js` | Cheat sheet + mini project (`LL_TRACK`) |
| `*.ja.js` | **Generated** by `build.py` from the dictionaries; never edit by hand |

## 2. A lesson (scene)

```js
S.push({
  level: 'core',                 // core | mid | adv | pro
  id: 'cloud-bill',              // unique in the track, never changes (progress is stored by it)
  title: 'Reading a Cloud Bill', // Title Case
  pillar: 'Visibility',          // short tag shown as a pill
  file: 'bill.py',               // name shown on the code/notes panel
  tag: 'One sentence with the <b>key idea</b>.',
  code: ['line 0', 'line 1'].join('\n'),     // code or notes; steps point at 0-indexed lines
  html: I('px-box', 40, 60, '...', { w: 200, cls: 'card gray hidden' }) + ...,   // 800 x 450 stage
  steps: [
    { line: [0, 1], say: 'Caption with the <b>key idea</b>.', run: function (a) { /* paint the end state */ }, wait: 3200 }
  ]
});
window.LL_MORE = (window.LL_MORE || []).concat(S);
```

- 8–10 steps per lesson; the last step usually shows a `moral` (the takeaway).
- `wait` is the time in ms the step stays before the next (3000–4000 for reading).
- Notes tracks: find lines by their text with a finder (`kbAt('# Kanban', '- Start with')`), so translations stay aligned.

## 3. Stage helpers

Markup (`var I = LL.item, svg = LL.svg, wire = LL.wire;`):
- `I(id, x, y, html, { w, h, cls, style })`: an absolutely placed box
- `svg(inner)` + `wire(id, 'M x y L x y', { cls, marker })`: lines and arrows (add class `drawn` to animate them in)

Shared classes: `card` with a tone (`gray blue green red amber purple`), `hd` (card heading), `field`
(label + value row), `chip`, `pill`, `moral`, `hidden`.

Step API (`run: function (a) {...}`):

| Call | Does |
|---|---|
| `a.show(ids)` / `a.hide(ids)` | Remove / add `hidden` (ids: space-separated string or array) |
| `a.add(ids, cls)` / `a.rm(ids, cls)` | Add / remove classes (tones: `a.rm(id, TONES); a.add(id, 'green')`) |
| `a.text(ids, html)` / `a.set(ids, html)` | Replace content (`set` also flashes it) |
| `a.move(ids, x, y)` | Move to a new position (animated) |
| `a.css(ids, prop, val)` | Set a CSS property or variable |
| `a.draw(ids)` | Draw an SVG wire |
| `a.flash(ids, cls)` | One-off attention pulse (skipped when jumping) |
| `a.later(ms, fn)` | Run after a delay (runs at once when jumping) |
| `a.spawn(id, from)` | Fly an item out of another element to its place |
| `a.send(from, to, label, cls)` | A packet travelling between two items |
| `a.instant` | `true` while jumping: skip pure decoration |

**Rule: paint the full end state in every step** (show what must be visible, hide the rest, set every
value). Then a deep link (`#lesson/5`) or a jump looks exactly like playback. A `paint(a, shown)` helper
that hides everything else is the simplest way (the template has one).

## 4. Data and numbers

- Put the lesson's numbers in fixed arrays at the top of the lesson, compute everything on stage from them,
  and throw if a check fails: `if (TOTAL !== 584) throw new Error('track lesson: data drifted');`
- Quiz questions and Try-it tasks use the same numbers.
- Fictional people, companies and example prices only.

## 5. Go deeper, practice, cheat sheet, project

```js
window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
  'cloud-bill': { facts: [['Term', 'Meaning']], pitfalls: ['...'], uses: ['...'], interview: [{ q: '...', a: '...' }] }
});
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cloud-bill': {
    quiz: [{ q: '...?', o: ['a', 'b', 'c', 'd'], a: 2, why: '...' }],          // 4 questions
    tryit: { task: '<b>What would you do?</b> ...', hint: '...', solution: '...', lang: 'python' }
  }
});
window.LL_TRACK = {
  cheatsheet: [{ h: 'Section', rows: [['Term', 'One-line meaning']] }],
  project: { title, intro, steps: ['<b>Step.</b> ...'], starter: 'code', done: ['checkable item'], stretch: ['...'] }
};
```

## 6. Japanese

1. `python scripts/build.py --extract` lists every new English string in `scripts/i18n/live-learning.ja.json` with value `null`.
2. Fill in natural Japanese (`"="` keeps English: code, names, numbers-only strings).
3. Per-file exceptions go in `scripts/i18n/live-learning.force.json`.
4. `python scripts/build.py` writes the `*.ja.js` files; check with `sh scripts/llcheck.sh <slug> index.html ja`.
5. Leave room on stage: Japanese labels are often wider. The check warns on clipped text.

## 7. Finish

```bash
node scripts/build_catalog.mjs && python scripts/schools.py && python scripts/hub_meta.py && python scripts/library.py \
  && python scripts/build.py && node scripts/build_catalog.mjs
sh scripts/llcheck.sh <slug> && sh scripts/llcheck.sh <slug> index.html ja
python scripts/check_site.py && python scripts/check_links.py
```

Then: add the track to a learning path if it fits (`assets/data/paths.json`), add it to `NEW` in
`scripts/hub_meta.py` for the "New" badge, tick the task in `TASKS.md`, and commit.
