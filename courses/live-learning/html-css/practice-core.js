/* HTML & CSS track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (box 200 / 20 / 4 / 16 → 248 or 152; margins 24 + 16 → 24; specificity tuples).
 * Solutions are HTML/CSS; the highlighter has no HTML mode, so lang is 'javascript'. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'semantic-html': {
    quiz: [
      { q: 'Which element should wrap the one main content area of a page?', o: ['&lt;section&gt;', '&lt;div id="main"&gt;', '&lt;main&gt;', '&lt;article&gt;'], a: 2,
        why: '&lt;main&gt; creates the main landmark, so screen reader users can jump straight to it. A div with an id means nothing to assistive tech.' },
      { q: 'A card heading looks too big as an h2. What is the right fix?', o: ['Keep the h2 that fits the outline and make it smaller with CSS', 'Change it to an h5 because h5 is smaller', 'Use a bold span instead of a heading', 'Use a paragraph with a large font'], a: 0,
        why: 'Heading levels describe the outline, not the size. Choose the level by structure and set the size in CSS.' },
      { q: 'Why is &lt;div onclick="add()"&gt; a poor button?', o: ['It cannot run JavaScript', 'It is slower to render', 'Search engines ignore it', 'It cannot get keyboard focus or be pressed with Enter, and has no button role'], a: 3,
        why: 'A native &lt;button&gt; is focusable, works with Enter and Space and is announced as a button. A div needs tabindex, a role and key handlers to come close.' },
      { q: 'A page has two nav elements: main menu and footer links. What helps screen reader users most?', o: ['Removing one of them', 'Giving each one an aria-label, such as "Main" and "Footer"', 'Changing the second one to a div', 'Adding role="navigation" to both'], a: 1,
        why: 'Both are navigation landmarks. Distinct labels let users tell them apart in the landmark list. The role is already implied by &lt;nav&gt;.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A teammate wrote a blog page as <code>&lt;div class="top"&gt;</code>, <code>&lt;div class="links"&gt;</code>, <code>&lt;div class="post"&gt;</code> with a <code>&lt;div class="title"&gt;</code> inside, and <code>&lt;div class="bottom"&gt;</code>. Rewrite the skeleton with semantic elements and a correct heading.',
      hint: 'Think landmarks first: banner, navigation, main, contentinfo. The post makes sense on its own.',
      solution: '<header>\n  <a href="/">Sakura Notes</a>\n</header>\n<nav aria-label="Main">\n  <a href="/posts">Posts</a> <a href="/about">About</a>\n</nav>\n<main>\n  <article>\n    <h1>Hanami Season Tips</h1>\n    <p>…</p>\n  </article>\n</main>\n<footer>© 2026 Sakura Notes</footer>',
      lang: 'javascript'
    }
  },
  'box-model': {
    quiz: [
      { q: 'width: 200px, padding: 20px, border: 4px, default box-sizing. How wide is the visible box?', o: ['200px', '224px', '248px', '280px'], a: 2,
        why: 'content-box adds padding and border on both sides: 200 + 2 × 20 + 2 × 4 = 248px. Margin is outside the box and not counted.' },
      { q: 'Same box with box-sizing: border-box. How wide is the content area?', o: ['152px', '160px', '176px', '200px'], a: 0,
        why: 'With border-box the whole box is 200px, so the content gets 200 − 40 − 8 = 152px.' },
      { q: 'Block A has margin-bottom: 24px, block B below it has margin-top: 16px. What is the gap between them?', o: ['40px', '24px', '16px', '20px'], a: 1,
        why: 'Adjacent vertical margins collapse into the larger one: 24px. This does not happen inside flex or grid containers.' },
      { q: 'You want space between a box\'s border and its text, inside the coloured background. Which property?', o: ['margin', 'outline-offset', 'gap', 'padding'], a: 3,
        why: 'Padding is inside the border and takes the background colour. Margin is outside, between boxes.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Two cards with <code>width: 50%; padding: 16px; border: 2px solid</code> should sit side by side, but the second one drops to a new line. Fix it without changing the 50%.',
      hint: 'Under content-box, 50% + padding + border is more than half. Change what width means.',
      solution: '*, *::before, *::after {\n  box-sizing: border-box;\n}\n.card {\n  width: 50%;          /* now includes padding and border */\n  padding: 16px;\n  border: 2px solid #c9ced8;\n}',
      lang: 'javascript'
    }
  },
  'selectors-cascade': {
    quiz: [
      { q: 'What is the specificity of .card .btn?', o: ['(0,0,2)', '(1,0,0)', '(0,1,1)', '(0,2,0)'], a: 3,
        why: 'Two class selectors, no ids, no types: (0,2,0).' },
      { q: 'Rules: #buy { background: red } and .card .btn { background: green }. Both match. Which colour?', o: ['Red: an id beats any number of classes', 'Green: it has more selectors', 'Green: it comes later', 'Whichever the browser loads first'], a: 0,
        why: 'Specificity is compared column by column from the left. (1,0,0) beats (0,2,0) before order is even looked at.' },
      { q: 'Two rules have exactly the same specificity. Which one applies?', o: ['The first one', 'The later one in the stylesheet', 'Neither: the browser default applies', 'The shorter selector'], a: 1,
        why: 'After specificity comes source order: the declaration that appears later wins.' },
      { q: 'What is the specificity of :where(.card) .btn?', o: ['(0,2,0)', '(0,0,0)', '(0,1,0)', '(1,1,0)'], a: 2,
        why: ':where() always contributes zero, so only .btn counts: (0,1,0). That keeps base styles easy to override.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A theme has <code>#sidebar .menu a { color: gray; }</code>. Your new <code>.link-active { color: teal; }</code> does not show. Make the active link teal without !important and without adding an id.',
      hint: 'Either lower the old selector\'s specificity, or put the old rules in an earlier cascade layer.',
      solution: '/* option 1: lower the theme selector */\n:where(#sidebar) .menu a { color: gray; }   /* (0,1,1) */\n.menu a.link-active { color: teal; }        /* (0,2,1) wins */\n\n/* option 2: layers */\n@layer theme, components;\n@layer theme { #sidebar .menu a { color: gray; } }\n@layer components { .link-active { color: teal; } }',
      lang: 'javascript'
    }
  }
});
