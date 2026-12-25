/* HTML & CSS track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons (flex: 600px, basis 100, gap 20, grow 1/2/1 → 165/230/165; grid 1fr 2fr 1fr → 140/280/140,
 * repeat(4, 1fr) → 135; auto-fit minmax(130px) → 4 at 600px, 2 at 300px; clamp → 24 / 31.36 / 40px). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  flexbox: {
    quiz: [
      { q: 'In a row flex container, which property moves items along the row (left to right)?', o: ['align-items', 'justify-content', 'align-content', 'flex-direction'], a: 1,
        why: 'justify-content works along the main axis, which is the row. align-items works across it.' },
      { q: 'Container 600px, gap 20px, three items with basis 100px and flex-grow 1, 2, 1. How wide is the middle item?', o: ['200px', '165px', '260px', '230px'], a: 3,
        why: 'Free space = 600 − 300 − 40 = 260. Grow shares are 1 + 2 + 1 = 4, so the middle gets 2/4 × 260 = 130: 100 + 130 = 230px.' },
      { q: 'You switch to flex-direction: column. Which property now centres items horizontally?', o: ['align-items: center', 'justify-content: center', 'text-align: center', 'vertical-align: middle'], a: 0,
        why: 'In a column, the main axis runs down, so the cross axis is horizontal. align-items works on the cross axis.' },
      { q: 'Five cards with flex: 0 0 220px, gap 20px, flex-wrap: wrap, in a 600px container. How many on the first line?', o: ['3', '1', '2', '5'], a: 2,
        why: 'Two cards take 220 + 20 + 220 = 460px. A third needs 700px, more than 600, so it wraps.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Build a site header: logo on the left, three links on the right, all vertically centred, 16px between links. Use one flex container and no margins on the links.',
      hint: 'Two children: the logo and a nav. justify-content can push them apart; the nav can be a flex row too.',
      solution: '<header class="bar">\n  <a class="logo" href="/">Komorebi</a>\n  <nav class="links"><a href="/menu">Menu</a><a href="/shops">Shops</a><a href="/jobs">Jobs</a></nav>\n</header>\n\n.bar   { display: flex; justify-content: space-between; align-items: center; }\n.links { display: flex; gap: 16px; }',
      lang: 'javascript'
    }
  },
  'css-grid': {
    quiz: [
      { q: 'grid-template-columns: 1fr 2fr 1fr; gap: 20px; in a 600px container. Column widths?', o: ['150, 300, 150', '140, 280, 140', '200, 200, 200', '133, 267, 133'], a: 1,
        why: 'Gaps come off first: 600 − 40 = 560. Four shares of 140px: 140, 280, 140.' },
      { q: 'An item has grid-column: 1 / 3. How many columns does it span?', o: ['3', '1', '2', 'It depends on the gap'], a: 2,
        why: 'The numbers are grid lines, not columns. Line 1 to line 3 covers columns 1 and 2.' },
      { q: 'repeat(auto-fit, minmax(130px, 1fr)) with gap 20px in a 300px container. How many columns?', o: ['2', '1', '3', '4'], a: 0,
        why: 'Each column needs at least 130px plus a 20px gap: (300 + 20) ÷ 150 = 2.1, so 2 columns of 140px.' },
      { q: 'You reorder the sidebar below main with grid-template-areas on mobile. What should you check?', o: ['That the CSS file is smaller', 'That the HTML source order still makes sense for keyboard and screen reader users', 'That each area has a z-index', 'That the grid uses px, not fr'], a: 1,
        why: 'Visual order can differ from source order, but keyboard focus and screen readers follow the HTML. Keep the source order logical.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Lay out a page with a header across the top, a 240px sidebar and main content in the middle, and a footer across the bottom. On screens under 600px, stack header, main, sidebar, footer.',
      hint: 'Name four areas with grid-template-areas, then redraw them in a media query.',
      solution: '.page {\n  display: grid; gap: 16px;\n  grid-template-columns: 240px 1fr;\n  grid-template-areas: "head head" "side main" "foot foot";\n}\nheader { grid-area: head; } aside { grid-area: side; }\nmain { grid-area: main; } footer { grid-area: foot; }\n@media (max-width: 599px) {\n  .page { grid-template-columns: 1fr;\n          grid-template-areas: "head" "main" "side" "foot"; }\n}',
      lang: 'javascript'
    }
  },
  'responsive-layout': {
    quiz: [
      { q: 'A page looks tiny on phones, as if a desktop page were shrunk. What is most likely missing?', o: ['A media query for 360px', 'box-sizing: border-box', 'The viewport meta tag with width=device-width', 'max-width on images'], a: 2,
        why: 'Without the viewport tag, mobile browsers lay the page out about 980px wide and scale it down.' },
      { q: 'Mobile first: the base CSS has one column. Which query adds two columns from 768px up?', o: ['@media (max-width: 768px)', '@media (min-width: 768px)', '@media (width: 768px)', '@media screen and (orientation: landscape)'], a: 1,
        why: 'min-width applies from that width upwards, adding to the small-screen base. max-width would do the opposite.' },
      { q: 'The root font size is the user\'s 20px. What is 1.125rem?', o: ['18px', '20px', '22.5px', '24px'], a: 2,
        why: 'rem follows the root: 1.125 × 20 = 22.5px. That is why rem respects users who need bigger text.' },
      { q: 'h1 { font-size: clamp(1.5rem, 1rem + 2vw, 2.5rem) } with a 16px root. Size on a 1280px screen?', o: ['41.6px', '40px', '31.36px', '24px'], a: 1,
        why: '1rem + 2vw = 16 + 25.6 = 41.6px, above the 2.5rem (40px) maximum, so clamp gives 40px.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A product gallery should show 1 column on phones, 2 from 640px, 4 from 1100px. Images must never overflow and must not make the page jump while loading. Write the HTML for one image and the CSS.',
      hint: 'Mobile first with min-width queries; images get max-width and their real width and height attributes.',
      solution: '<img src="bread-600.webp" width="600" height="400" alt="Melon pan on a tray">\n\n.gallery { display: grid; gap: 1rem; }\n@media (min-width: 640px)  { .gallery { grid-template-columns: repeat(2, 1fr); } }\n@media (min-width: 1100px) { .gallery { grid-template-columns: repeat(4, 1fr); } }\nimg { max-width: 100%; height: auto; }',
      lang: 'javascript'
    }
  }
});
