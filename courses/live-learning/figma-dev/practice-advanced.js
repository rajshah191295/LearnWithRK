/* Figma for Developers track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lessons (advanced.js). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'fd-variables': {
    quiz: [
      { q: 'Which name should a <b>button component</b> use for its fill?',
        o: ['#2563EB', 'blue/600', 'color/bg/brand', 'Button fill 2'], a: 2,
        why: 'The semantic name says what the colour is for. Its value can change per mode or brand without touching the component.' },
      { q: 'color/bg/brand points to blue/600 in Light and blue/300 in Dark. What is this pointing called?',
        o: ['A style override', 'An alias', 'A detached value', 'A variant'], a: 1,
        why: 'A variable whose value is another variable is an alias. It is how semantic tokens sit on top of primitives.' },
      { q: 'How do Figma <b>modes</b> usually map to CSS?',
        o: ['One stylesheet per component', 'A separate class name for every colour', 'Inline styles set by JavaScript',
          'The same custom properties, set again under a mode selector'], a: 3,
        why: 'For example :root holds the light values and [data-theme="dark"] sets the same properties to the dark values.' },
      { q: 'radius/md = 8 is which variable type?',
        o: ['Number', 'Color', 'String', 'Boolean'], a: 0,
        why: 'Sizes, spacing and radii are number variables. Strings hold text; booleans hold true or false.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A Figma file has primitives green/500 #16A34A and green/300 #86EFAC, and a semantic variable color/text/success with Light → green/500 and Dark → green/300. The code syntax is set to --color-text-success. Write the CSS for both modes and one rule that uses it.',
      hint: 'One custom property per primitive, the semantic one aliases them, and the dark selector only changes the semantic value.',
      solution: ':root {\n  --green-500: #16A34A;\n  --green-300: #86EFAC;\n  --color-text-success: var(--green-500);\n}\n[data-theme="dark"] {\n  --color-text-success: var(--green-300);\n}\n.status-ok { color: var(--color-text-success); }',
      lang: 'notes'
    }
  },
  'fd-responsive': {
    quiz: [
      { q: 'The file has only a 375 frame and a 1440 frame. What is the best first step?',
        o: ['Build two fixed layouts and switch at 1000 px', 'Find the rules behind them, such as minimum card size and max width', 'Scale the desktop down with CSS transform', 'Ask for a frame at every 50 px'], a: 1,
        why: 'Frames are samples. A rule (minimum size, gap, max width) gives a layout that works at every width.' },
      { q: 'Card min 280, gap 24, side padding 24, max content 1200. How many columns at <b>768</b>?',
        o: ['1', '3', '2', '4'], a: 2,
        why: 'Content = 768 − 48 = 720. (720 + 24) ÷ 304 = 2.45, rounded down to 2.' },
      { q: 'Which CSS builds that grid in one rule?',
        o: ['grid-template-columns: repeat(auto-fill, minmax(280px, 1fr))', 'grid-template-columns: 282px 282px 282px 282px', 'display: inline-block; width: 25%', 'columns: 4'], a: 0,
        why: 'auto-fill makes as many columns as fit, each at least 280 px, sharing the free space. Fixed widths break between frames.' },
      { q: 'What does horizontal auto layout <b>wrap</b> match in CSS?',
        o: ['white-space: nowrap', 'overflow: hidden', 'word-break: break-all', 'flex-wrap: wrap'], a: 3,
        why: 'Wrap moves items that do not fit onto a new line, the same as a wrapping flex container.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A photo gallery: the desktop frame (1280) shows 5 tiles about 234 wide, gap 16, side padding 24. The mobile frame (375) shows 2 tiles. The designer says a tile is never narrower than 224. Write the CSS, give the columns at 1024, and find the question you must ask.',
      hint: 'Use auto-fill with the minimum tile size. For a width, take away both side paddings, add one gap, and divide by (min + gap). Then try 375.',
      solution: '.gallery {\n  display: grid;\n  gap: 16px;\n  padding: 0 24px;\n  grid-template-columns: repeat(auto-fill, minmax(224px, 1fr));\n}\n\nAt 1280: (1232 + 16) ÷ 240 = 5.2 → 5 columns of 233.6 (matches the design).\nAt 1024: (976 + 16) ÷ 240 = 4.1 → 4 columns.\nAt 375: (327 + 16) ÷ 240 = 1.4 → 1 column, but the design shows 2.\nAsk: on phones, is the minimum smaller (about 155), or is 1 column right?',
      lang: 'notes'
    }
  },
  'fd-dev-mode': {
    quiz: [
      { q: 'Which parts of a file should go into the sprint?',
        o: ['Everything on the page', 'Only the frames marked Ready for dev', 'The newest exploration', 'Whatever the code panel can export'], a: 1,
        why: 'Ready for dev is the designer\'s signal that a part is done. Explorations may still change.' },
      { q: 'A screen marked ready was edited later. What is the fastest way to see what changed?',
        o: ['Compare the screen by eye with yesterday\'s screenshot', 'Ask for a new file', 'Re-inspect every layer', 'Use Compare changes in Dev Mode'], a: 3,
        why: 'Compare changes lists the differences since the frame was marked ready, such as padding 16 → 20.' },
      { q: 'The code panel shows <b>width: 343px</b> for a button. Why not paste it?',
        o: ['The value comes from this frame size, not from a layout rule', 'Pixels are not allowed in CSS', 'Figma always rounds widths wrongly', 'Snippets are only for iOS'], a: 0,
        why: 'Snippets describe one layer in one frame. On a 768 screen the button would be the wrong size.' },
      { q: 'What does <b>Code Connect</b> add to Dev Mode?',
        o: ['A Git client inside Figma', 'Automatic deployment of the design', 'Your real code components and props instead of generated CSS', 'Live data from your API'], a: 2,
        why: 'The design system team maps Figma components to code components, so developers see and copy real usage.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Compare changes on the "Login" frame shows: input height 44 → 48, link text "Forgot?" → "Forgot password?", a new annotation "Show the error under the field". Write the ticket update you would post, with what changes in code.',
      hint: 'One line per change, say what you will edit in code, and link the exact layer.',
      solution: 'Login: design updated since "ready" (link: figma.com/design/…?node-id=…)\n- Input height 44 → 48: change the size token on the Input component, not one-off CSS.\n- Link text: "Forgot password?" (check it still fits on 375).\n- New rule: show the error message under the field; add an error state to the form.\nEstimate +0.5 day; no API change.',
      lang: 'notes'
    }
  }
});
