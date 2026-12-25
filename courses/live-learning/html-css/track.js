/* HTML & CSS track: cheat sheet + mini project (rendered by renderResource in player.js).
 * The starter is HTML/CSS; the highlighter has no HTML mode, so lang is 'javascript'.
 * People, companies and figures are fictional examples. */
var HCX_STARTER = { code: [
  '<!doctype html>',
  '<!-- Komorebi Bakery (fictional) · one-page site · fix and finish this -->',
  '<html>                                   <!-- TODO: language -->',
  '<head>',
  '  <meta charset="utf-8">',
  '  <!-- TODO: viewport tag -->',
  '  <title>Komorebi Bakery</title>',
  '  <style>',
  '    .top { background: #c8792a; color: white; }',
  '    .menu-item { width: 33%; padding: 16px; border: 2px solid #ddd; float: left; }',
  '    .hint { color: #aaaaaa; }',
  '    *:focus { outline: none; }',
  '  </style>',
  '</head>',
  '<body>',
  '  <div class="top"><div class="logo">Komorebi Bakery</div></div>',
  '  <div class="menu">',
  '    <div class="menu-item"><img src="anpan.jpg"><div class="t">Sakura Anpan</div>¥280</div>',
  '    <div class="menu-item"><img src="melon.jpg"><div class="t">Melon Pan</div>¥240</div>',
  '    <div class="menu-item"><img src="curry.jpg"><div class="t">Curry Bread</div>¥320</div>',
  '  </div>',
  '  <input placeholder="Email"> <div class="btn" onclick="join()">Join</div>',
  '  <p class="hint">One email a month.</p>',
  '</body>',
  '</html>'
].join('\n') };
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Semantic HTML',
      rows: [
        ['&lt;header&gt; · &lt;nav&gt; · &lt;main&gt; · &lt;aside&gt; · &lt;footer&gt;', 'Page landmarks screen readers can jump between'],
        ['&lt;article&gt; · &lt;section&gt;', 'Self-contained content · a themed group with a heading'],
        ['h1 → h2 → h3', 'One outline, no skipped levels; size comes from CSS'],
        ['&lt;button&gt; vs &lt;a href&gt;', 'Button does an action; a link goes somewhere'],
        ['&lt;label for="id"&gt;', 'Names an input and makes the label clickable'],
        ['alt="…" · alt=""', 'Describe informative images; empty for decoration']
      ]
    },
    {
      h: 'Box model and cascade',
      rows: [
        ['content-box (default)', 'width = content only; padding and border are added'],
        ['box-sizing: border-box', 'width includes padding and border'],
        ['Margin collapse', 'Vertical margins of blocks merge into the larger one'],
        ['Specificity (a,b,c)', 'ids, classes/attributes/pseudo-classes, types'],
        ['Cascade order', 'Origin and !important → inline → @layer → specificity → source order'],
        [':where() · :is()', 'Zero specificity · specificity of the strongest argument']
      ]
    },
    {
      h: 'Flexbox',
      rows: [
        ['display: flex', 'Children in a row; the main axis follows flex-direction'],
        ['justify-content', 'Along the main axis: flex-start, center, space-between'],
        ['align-items', 'Across the main axis: stretch (default), center, flex-start'],
        ['flex: 1 1 100px', 'grow, shrink, basis; free space shared by grow values'],
        ['flex-wrap: wrap', 'Items that do not fit move to the next line'],
        ['min-width: 0', 'Lets a flex item shrink below its content (long words)']
      ]
    },
    {
      h: 'Grid',
      rows: [
        ['grid-template-columns: 1fr 2fr', 'fr = a share of the space left after gaps'],
        ['repeat(4, 1fr)', 'Four equal columns'],
        ['grid-column: 1 / 3', 'From line 1 to line 3 (spans two columns)'],
        ['grid-template-areas', 'Draw the layout as named strings; items use grid-area'],
        ['repeat(auto-fit, minmax(200px, 1fr))', 'As many columns as fit, with no media query'],
        ['gap', 'Space between tracks (also works in flexbox)']
      ]
    },
    {
      h: 'Responsive and accessible',
      rows: [
        ['&lt;meta name="viewport" …&gt;', 'width=device-width, initial-scale=1'],
        ['@media (min-width: 768px)', 'Mobile first: add layout for wider screens'],
        ['rem · vw · clamp()', 'Root-relative size · 1% of viewport width · fluid with limits'],
        ['img { max-width: 100%; height: auto }', 'Images never overflow; width/height attributes stop jumps'],
        ['Contrast (WCAG AA)', '4.5:1 normal text, 3:1 large text'],
        [':focus-visible', 'Style the focus ring; never remove it without a replacement']
      ]
    },
    {
      h: 'Positioning and tokens',
      rows: [
        ['relative', 'Offset visually; anchor for absolute children'],
        ['absolute', 'Placed against the nearest positioned ancestor'],
        ['fixed · sticky', 'Pinned to the viewport · sticks after scrolling to a threshold'],
        ['Stacking context', 'z-index only competes inside its context'],
        ['--brand: #0f8b8d; var(--brand, #333)', 'Custom property and fallback; inherits'],
        ['prefers-color-scheme: dark', 'Swap colour tokens for dark mode']
      ]
    }
  ],
  project: {
    title: 'Rebuild a Bakery Landing Page',
    intro: 'Komorebi Bakery (fictional) has a one-page site built from divs and floats. Rebuild it with semantic HTML and modern CSS so it works on phones, passes basic accessibility checks and is easy to rebrand.',
    steps: [
      '<b>Set the basics.</b> Add lang="ja" or "en", the viewport tag, and box-sizing: border-box for all elements.',
      '<b>Use semantic HTML.</b> Replace the divs with header, nav, main, sections for the menu, and a footer. Use one h1 and h2s for sections.',
      '<b>Lay out the menu with grid.</b> Use repeat(auto-fit, minmax(200px, 1fr)) instead of floats; give each image width, height and alt text.',
      '<b>Build the header with flexbox.</b> Logo left, links right, vertically centred, with gap instead of margins.',
      '<b>Fix the form.</b> Add a label, type="email", a real button, and an error message connected with aria-describedby.',
      '<b>Add tokens.</b> Move colours and spacing into custom properties, add a dark theme with prefers-color-scheme, and check contrast is at least 4.5:1.',
      '<b>Test.</b> Check widths of 320px, 768px and 1280px, use only the keyboard, and zoom to 200%.'
    ],
    starter: HCX_STARTER.code,
    lang: 'javascript',
    done: [
      'The page uses header, nav, main and footer, with one h1 and no skipped heading levels',
      'At 320px there is no horizontal scrolling and the menu shows one column',
      'Every image has width, height and suitable alt text',
      'The email field has a label, and the Join control is a button reachable with Tab',
      'Text contrast is at least 4.5:1 and the focus ring is visible',
      'Changing --brand in one place recolours the whole page'
    ],
    stretch: [
      'Add a sticky header that stays visible while scrolling.',
      'Add a Japanese version of the menu with a Japanese font stack, line-height 1.8 and a vertical-text heading.',
      'Run an automated accessibility check and a lab performance test, and fix what they find.'
    ]
  }
};
