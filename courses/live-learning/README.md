# Live Learning

Learn concepts by **watching** them, not reading about them. Every lesson is a looping, GIF-like animation
synced line-by-line with real code — but unlike a GIF you can pause, step, rewind and change speed.

No build step, no dependencies. Open `index.html` in a browser (works straight from disk).

## Structure

```
index.html              portal home (all tracks)
oops/                   Object-Oriented Programming  · 8 scenes · Java
ds/                     Data Structures              · 6 scenes · Java
algorithms/             Algorithms                   · 6 scenes · Java
patterns/               Design Patterns              · 6 scenes · Java
sql/                    Databases & SQL              · 6 scenes · SQL
git/                    Git                          · 6 scenes · Shell
ai/                     AI & Machine Learning        · 16 scenes · Python  (scenes-a..d.js, ordered in ai/index.html)
llm/                    Transformers & LLMs          · 8 scenes · Python   (scenes-a/b.js, ordered in llm/index.html)
cv/                     Computer Vision              · 6 scenes · Python
nlp/                    Natural Language Processing  · 6 scenes · Python
rl/                     Reinforcement Learning       · 6 scenes · Python
mlops/                  MLOps                        · 6 scenes · Python
cloud/                  Cloud Computing              · 9 scenes · Shell / YAML / Terraform
devops/                 DevOps                       · 9 scenes · Shell / YAML / Dockerfile / Terraform
neural/                 Neural Networks: Brain to AI · 15 scenes · Python  (scenes-bio.js + scenes-ann.js)
networking/             Networking                   · 9 scenes · Shell / Python
security/               Cybersecurity                · 9 scenes · Python / SQL / Shell
philosophy/             Human Philosophy             · 9 scenes · Notes panel (lang: notes)
behavior/               How Human Behaviour Works    · 9 scenes · Notes panel
people/                 Managing People              · 9 scenes · Notes panel
teams/                  Managing Teams               · 9 scenes · Notes panel
  <track>/index.html      track page
  <track>/scenes.js       the animations
  <track>/track.css       track-specific visuals (optional)
assets/js/player.js     animation engine + track page wiring (shared by every track)
assets/js/theme.js      light / dark toggle
assets/css/style.css    shared styles (portal, player, stage elements)
```

Code highlighting languages: `java`, `python`, `sql`, `git`, `shell`, `yaml`, `hcl`, `dockerfile`, `notes` (plain-language panel for non-code tracks; set with `lang` in `LL.mountTrack` or per scene).

Tip for track CSS: tone classes (`.blue`, `.green` …) set `--c`. In `track.css`, read the colour as
`var(--c, fallback)` instead of declaring `--c`, or you'll override the tone classes.

## Deep links

`oops/index.html#encapsulation` opens a concept. `oops/index.html#encapsulation/4` opens it paused on step 4.

Player keys: `Space` play/pause · `←` `→` step · `R` restart.

## Adding a scene

Push an object into the scenes array (see `oops/scenes.js`):

```js
{
  id: 'my-concept', title: 'My Concept', pillar: 'Label', file: 'Main.java',
  tag: 'One-line idea.',
  code: 'line 0\nline 1',                       // steps reference 0-indexed lines
  html: LL.svg() + LL.item('box', 40, 60, 'Hello', { w: 160, cls: 'card blue hidden' }),
  steps: [
    { line: 0, say: 'Caption', run: a => a.show('box'), wait: 2000 }
  ]
}
```

The stage is a fixed 800×450 canvas that scales to fit. Step API (`a`):
`show / hide / add / rm / css / move / text / set / flash / draw / spawn / send / later`.

## Adding a track

Copy `oops/` to a new folder, replace `scenes.js`, and add a card to `index.html`.
`LL.wire(id, d, { marker: 'none' })` draws a plain line without an arrowhead.

## Advanced lessons and "Go deeper" notes

Every track page also loads two optional files:

- `<track>/advanced.js` — extra lessons: `window.LL_ADVANCED = [scene, ...]`. They are appended after the core
  lessons under an **Advanced** heading in the sidebar (styles go in `<track>/advanced.css`).
- `<track>/deeper.js` — notes shown in the collapsible **Go deeper** panel under the player:

```js
window.LL_DEEPER = {
  'scene-id': {
    facts: [['Time', 'O(n log n)'], ['Space', 'O(n)']],
    pitfalls: ['...'], uses: ['...'],
    interview: [{ q: 'Question?', a: 'Short answer.' }]
  }
};
```

## Smart features (static, no AI call needed)

All optional; a track without them works exactly as before. Personal data stays in `localStorage`.

**Last updated + "What changed" notes (8.1).** Each lesson shows *Last updated &lt;date&gt;* beside its pill
row. The date comes from `assets/data/lesson-dates.json` (`"<track>/<lessonId>": "YYYY-MM-DD"`, kept by
`build_catalog.mjs`; read over http only, so from `file://` only a change note's date shows). Notes for
fast-moving lessons live in one shared file, `assets/js/changes.js`, which the player loads on demand:

```js
window.LL_CHANGES = {
  'llm/context-window': { date: '2026-12-25', en: ['html', ...], ja: ['html', ...] }
};
```

The note appears as a small expandable box under the tag line; its `date` also counts as an update. Write
only facts you are sure of, phrased generally, and bump `date` when you rewrite a note.

**"Explain it again, simpler" (8.2).** An optional `<track>/simpler.js`, loaded with a plain script tag
(not `RK.load`, it carries its own Japanese) after `labs.js` in the track page:

```html
<script src="simpler.js"></script>
```
```js
window.LL_SIMPLER = { 'lesson-id': { en: ['paragraph html', ...], ja: ['段落', ...] } };
```

A toggle under the player shows it; its open / closed state is remembered. Pilot: `llm/`.
`changes.js` and `simpler.js` are listed in `scripts/build.py` `JS_SKIP`, so the i18n extractor leaves them alone.

**Try-it answer checks and staged hints (8.3).** Extra, optional fields on a practice `tryit`:

```js
tryit: {
  task, hint, solution, lang,                      // as before
  hints: ['nudge', 'more specific', 'almost the answer'],      // shown one by one, then "Show solution"
  checks: [
    { has: /\breadonly\s+id\s*:\s*number/, msg: 'Make the id unchangeable: <code>readonly id: number</code>.' },
    { not: /\bany\b/, msg: 'Avoid <code>any</code>.' },              // must NOT appear
    { has: /@ts-check/, raw: true, msg: '…' }                        // raw: also look inside comments
  ],
  starter: 'optional code the answer box starts with'
}
```

With `checks` the card gets an answer box (saved per lesson in `ll-tryit`), a **Check my answer** button
(Ctrl + Enter) and a pass / fail list; the solution unlocks after the last hint or when every check passes.
Checks ignore comments unless `raw: true`, and look for the key parts of a good answer: they never run code.
Use regex literals for code patterns (the i18n extractor skips them; `msg` and `hints` are translated as usual).
`?llcheck` fails a lesson whose own solution misses one of its checks. Without `hints` / `checks` the card is
unchanged. Pilot: `typescript/`.

**AI tutor button (8.7, optional).** Every lesson has a small *AI tutor (your own key)* button (not in
`?llcheck`). The first click loads `assets/js/tutor.js` and calls `window.LLTutor.open(ctx)`; each lesson
change calls `window.LLTutor.update(ctx)` once it is loaded, with
`ctx = { track, sceneId, title, lang: 'en' | 'ja', text }` (`text`: the tag line, every caption, the code /
notes panel and the Go deeper facts, as plain text). Nothing is loaded or sent until the learner opens it.

## Viewer features

Progress (✓ per lesson, watched counts on the home page) and "Continue watching" are stored in the
viewer's browser (`localStorage`), so they are per device. Home page search: press `/`.
Player keys: `Space`, `←` `→`, `R`, `F` (fullscreen).

## Mobile

Layout is responsive (single column, lesson list becomes a swipeable row, code panel moves under the animation).
On phones the 800×450 stage is small, so: tap ⛶ for a full-screen landscape view (real Fullscreen API with a
landscape lock where supported; on iPhone Safari a CSS overlay rotates the lesson sideways instead), and swipe
left/right on the animation to step.
