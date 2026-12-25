/* Figma for Developers track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons: frames and layers, inspecting, export, auto layout, resizing, components, variables,
 * responsive rules, Dev Mode, handoff review, Japanese UI, token drift. Companies are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Reading the file',
      rows: [
        ['Page · frame · group', 'Pages hold canvases; frames are real boxes; groups only wrap children'],
        ['Layers panel', 'Indent = nesting; higher in the list = drawn on top'],
        ['Alt / Option + hover', 'Shows the distance from the selected layer to the one under the pointer'],
        ['Shift + D', 'Turns Dev Mode on and off'],
        ['Ready for dev', 'The designer\'s signal that a section or frame can be built'],
        ['Compare changes', 'What changed in a ready frame since it was marked ready']
      ]
    },
    {
      h: 'Auto layout → CSS',
      rows: [
        ['Auto layout (Shift + A)', 'display: flex'],
        ['Direction', 'flex-direction: row / column'],
        ['Gap · padding', 'gap · padding'],
        ['Alignment', 'align-items and justify-content; spacing mode Auto = space-between'],
        ['Wrap', 'flex-wrap: wrap'],
        ['Hug · Fill · Fixed', 'natural width · flex: 1; min-width: 0 · width + flex: none'],
        ['Absolute position', 'position: absolute, pinned with constraints such as top and right']
      ]
    },
    {
      h: 'Values and assets',
      rows: [
        ['px → rem', 'Divide by the root size, usually 16: 24 px = 1.5rem'],
        ['Line height', 'Unitless: 24 / 16 = 1.5'],
        ['Decimals', '175.53 came from text: build hug width, not the number'],
        ['SVG', 'Icons and logos; export the whole icon frame (for example 24 × 24)'],
        ['1x · 2x · 3x', 'Raster photos; 2x = four times the pixels'],
        ['CSS, not images', 'Shadows, borders, rounded boxes and simple gradients']
      ]
    },
    {
      h: 'Components and tokens',
      rows: [
        ['Main ◆ · instance ◇', 'Edit the main, instances update; overrides are kept'],
        ['Detached', 'A plain frame: no longer follows the main'],
        ['Variants · properties', 'Your props: variant, size, boolean, text, instance swap'],
        ['Primitive → semantic', 'blue/600 = #2563EB; color/bg/brand → blue/600'],
        ['Modes', 'One value per mode; in CSS, the same custom property set again under a selector'],
        ['Code syntax', 'The variable name Dev Mode shows, such as var(--color-bg-brand)'],
        ['Code Connect', 'Shows your real code component in Dev Mode']
      ]
    },
    {
      h: 'Handoff and the real world',
      rows: [
        ['Review before estimating', 'States, edge content, system (variables, components, detached parts)'],
        ['Questions', 'One batch of pinned comments plus a 確認事項 (open questions) list'],
        ['Responsive', 'Two frames are samples: find min sizes, gaps and max width'],
        ['Japanese text', '~1 em per character; hug labels; line height ~1.7–1.8; JP font stack'],
        ['Line breaks', 'line-break: strict; word-break: auto-phrase in Chromium'],
        ['Token rename', 'Breaking change: alias, CI check for missing var(), delete later']
      ]
    }
  ],
  project: {
    title: 'A Handoff Kit for One Screen',
    intro: 'Take one screen from a Figma file (your own, or a free community UI kit) and turn it into a handoff kit a teammate could build from. You practise every part of the track: reading the tree, mapping auto layout, naming props and tokens, and finding the gaps.',
    steps: [
      '<b>Pick a screen.</b> Choose a screen with a form or a list, at least one component with variants and one auto layout frame.',
      '<b>Map the tree.</b> Write the HTML outline from the layers panel. Mark which layers get no element and why.',
      '<b>Translate the layout.</b> For three auto layout frames, write the flexbox CSS and check one hug width by adding it up.',
      '<b>Name the props.</b> For one component, list its variant and component properties as code props with allowed values.',
      '<b>List the tokens.</b> Write the semantic variables the screen uses as CSS custom properties, with a dark mode if the file has one.',
      '<b>Plan the widths.</b> Find the rule behind the layout (min sizes, gaps, max width) and say what happens at 768 and 1024.',
      '<b>Review it.</b> Write a review log of states, edge content and system issues; mark each "ask designer" or "decide in code".',
      '<b>Check Japanese.</b> Put the Japanese text for three labels and say which ones need layout changes.'
    ],
    starter: '# Handoff kit: <screen name>\n\n## 1. HTML outline\n<article> ...\n\n## 2. Layout CSS\n.toolbar { display: flex; gap: ; padding: ; }\nHug width check: ... = ...\n\n## 3. Component props\nButton: variant: primary | secondary; size: ...\n\n## 4. Tokens\n:root { --color-bg-brand: ...; }\n\n## 5. Responsive rule\nmin card: ...  gap: ...  max: ...  at 768 → ... columns\n\n## 6. Review log\n| # | Issue | Kind | Ask designer / Decide in code |\n\n## 7. Japanese labels\n| Label | JA | Fits? |',
    done: [
      'The HTML outline covers every visible layer, and the skipped layers have a reason.',
      'At least one hug width is checked by adding padding, items and gaps.',
      'Component props match the Figma property names and values.',
      'Tokens use semantic names, not hex codes, in the component CSS.',
      'The responsive rule gives a column count for 768 and 1024.',
      'The review log has at least five items, each with a decision owner.'
    ],
    stretch: [
      'Build the screen in HTML and CSS from your kit only, without opening Figma again, then compare.',
      'Write a CI script idea that fails when a var() in your CSS is missing from your token list.',
      'Add a JA string mode in Figma and fix any frame that breaks.'
    ]
  }
};
