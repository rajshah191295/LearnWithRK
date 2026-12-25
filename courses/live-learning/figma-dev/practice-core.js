/* Figma for Developers track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lessons (core.js). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'fd-frames': {
    quiz: [
      { q: 'In the layers panel, layer A is listed <b>above</b> layer B in the same frame. What does that mean?',
        o: ['A is drawn in front of B', 'A is drawn behind B', 'A was created before B', 'A is the parent of B'], a: 0,
        why: 'Higher in the list means higher in the stack, so A covers B where they overlap. Parent and child are shown by indent, not by order.' },
      { q: 'What does a <b>frame</b> have that a <b>group</b> does not?',
        o: ['A name in the layers panel', 'Children inside it', 'Its own size, fill, clipping and auto layout', 'A place in the layer order'], a: 2,
        why: 'A group is only a wrapper whose size follows its children. A frame is a real box, much like an element with its own styles.' },
      { q: 'The card had 8 layers. Why did the lesson build only <b>5 elements</b>?',
        o: ['Figma hides three layers from developers', 'Five is the limit for one component', 'Three layers were too small to matter',
          'The group and the label need no element, and the hidden badge is skipped'], a: 3,
        why: 'The tree is a guide. A group can vanish, a label becomes the button text, and a hidden leftover layer is not part of the design.' },
      { q: 'A layer is called <b>Ellipse 4</b>. What is the best first move?',
        o: ['Name the CSS class ellipse-4', 'Find out what it is (here an avatar) and use that name', 'Delete it from the file', 'Export it as a PNG to be safe'], a: 1,
        why: 'Default names describe the shape, not the meaning. Name your code by what the thing is, and ask the designer to rename it too.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A "Product tile" frame has these layers: Frame "Tile", Rectangle 9 (image), Group 3 (Title, Price), Frame "Add" with Text "Add to cart", and a hidden "Sale v1" text. Write the HTML outline you would build, and say which layers get no element.',
      hint: 'Go layer by layer: frame, image, the two texts, the button. Then ask which layers are only wrappers or leftovers.',
      solution: '<article class="tile">\n  <img class="tile-img" alt="...">\n  <h3>Title</h3>\n  <p class="price">Price</p>\n  <button>Add to cart</button>\n</article>\n\nNo element: Group 3 (only a wrapper), the "Add to cart" text (it is the button text), the hidden "Sale v1" (leftover). Rename Rectangle 9 to "image" in your notes.',
      lang: 'notes'
    }
  },
  'fd-inspect': {
    quiz: [
      { q: 'How do you see the <b>distance</b> between the selected layer and another one?',
        o: ['Double-click the second layer', 'Hold Alt (Option on Mac) and hover the other layer', 'Press Shift + A', 'Open the export panel'], a: 1,
        why: 'With a layer selected, holding Alt/Option and hovering shows red measurement lines to the layer under the pointer.' },
      { q: 'With a 16 px base, what is <b>24 px</b> in rem?',
        o: ['0.24rem', '2.4rem', '1.5rem', '0.75rem'], a: 2,
        why: '24 ÷ 16 = 1.5. 0.75rem is the 12 px top padding of the same button.' },
      { q: 'Font size 16 px, line height 24 px. Which CSS is best?',
        o: ['line-height: 24px', 'line-height: 1.5', 'line-height: 150px', 'line-height: 0.67'], a: 1,
        why: 'A unitless 1.5 (24 ÷ 16) scales if the font size changes. A fixed 24px does not.' },
      { q: 'The inspect panel shows a button width of <b>175.53 px</b>. What do you build?',
        o: ['A hug width: the text plus the padding', 'width: 175.53px', 'width: 176px, rounded up', 'width: 100%'], a: 0,
        why: 'The decimal came from the text length. The real rule is "text plus 24 px padding each side", so build a fit-content width.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A tag chip shows: height 28, padding 4 · 12, radius 14, font 12/20, gap to the next chip 8. Your base is 16 px and your spacing scale is 4, 8, 12, 16, 24. Write the CSS in rem and say if any value is off the scale.',
      hint: 'Divide each px value by 16. For line height, divide 20 by 12. Check the height: line height plus top and bottom padding.',
      solution: '.chip {\n  padding: 0.25rem 0.75rem;   /* 4 12 */\n  border-radius: 999px;        /* 14 = half of 28: a pill */\n  font-size: 0.75rem;          /* 12 */\n  line-height: 1.667;          /* 20 / 12 */\n}\n.chip + .chip { margin-left: 0.5rem; }  /* 8 */\n\nHeight check: 20 + 4 × 2 = 28. All spacing values are on the scale.',
      lang: 'notes'
    }
  },
  'fd-export': {
    quiz: [
      { q: 'Which layer should you export as <b>SVG</b>?',
        o: ['A team photo', 'A card with a soft shadow', 'A search icon', 'A solid blue button'], a: 2,
        why: 'Icons are vectors: SVG stays sharp at any size and can take its colour from CSS. Photos are raster; the card and button are CSS.' },
      { q: 'The hero is 400 × 240 at 1x. How many times more pixels does the <b>2x</b> file have?',
        o: ['2 times', '4 times', '3 times', '8 times'], a: 1,
        why: '800 × 480 is twice the width and twice the height, so 2 × 2 = 4 times the pixels.' },
      { q: 'Why export the icon\'s whole <b>24 × 24 frame</b> instead of only the glyph?',
        o: ['SVG cannot hold a single path', 'Figma blocks path exports', 'It makes the file smaller',
          'Every icon keeps the same box and padding, so they line up'], a: 3,
        why: 'Glyphs have different shapes. The fixed frame gives every icon the same size and safe area in code.' },
      { q: 'A rounded card with a drop shadow. What is the best way to build it?',
        o: ['CSS border-radius and box-shadow', 'Export it as PNG at 2x', 'Export it as SVG', 'Export it as JPG'], a: 0,
        why: 'CSS draws it in a few lines, stays sharp on every screen and is easy to change. An image would be heavy and fixed.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A landing page has: 12 line icons, a company logo with a text name, a 600 × 400 team photo, a gradient background, and a "New" badge (red pill with white text). For each, say the format (or CSS) and the sizes to export.',
      hint: 'Ask of each: is it a vector, a photo, or something CSS can draw?',
      solution: '- 12 icons: SVG, each as its 24 × 24 frame, one naming pattern (icon-name.svg).\n- Logo: SVG, with text outlined.\n- Team photo: WebP or JPG at 1x (600 × 400) and 2x (1200 × 800).\n- Gradient background: CSS linear-gradient, no file.\n- "New" badge: CSS (background, border-radius, text), no file.',
      lang: 'notes'
    }
  }
});
