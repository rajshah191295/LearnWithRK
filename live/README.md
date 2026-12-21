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

## Viewer features

Progress (✓ per lesson, watched counts on the home page) and "Continue watching" are stored in the
viewer's browser (`localStorage`), so they are per device. Home page search: press `/`.
Player keys: `Space`, `←` `→`, `R`, `F` (fullscreen).

## Mobile

Layout is responsive (single column, lesson list becomes a swipeable row, code panel moves under the animation).
On phones the 800×450 stage is small, so: tap ⛶ for a full-screen landscape view (real Fullscreen API with a
landscape lock where supported; on iPhone Safari a CSS overlay rotates the lesson sideways instead), and swipe
left/right on the animation to step.
