/* HTML & CSS track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lessons (#999 on white 2.85:1, #595959 7.00:1, AA 4.5:1; z-index 9999 inside a z-index 1 parent;
 * --space 8px → 12px, calc × 2 → 16px → 24px). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  accessibility: {
    quiz: [
      { q: 'Grey #999999 text on white has a contrast of 2.85:1. Does it pass WCAG AA for normal body text?', o: ['Yes, anything above 2:1 passes', 'Yes, because it is readable on a good screen', 'No, AA needs at least 4.5:1 for normal text', 'No, AA needs at least 7:1'], a: 2,
        why: 'AA asks for 4.5:1 for normal text and 3:1 for large text. 7:1 is the stricter AAA level.' },
      { q: 'An email field shows only a red border when the address is invalid. What is missing?', o: ['A text message tied to the field, for example with aria-describedby', 'A thicker red border', 'An animation', 'A placeholder'], a: 0,
        why: 'Colour alone fails for people who cannot see it, and screen readers say nothing. Write the error in words and connect it to the field.' },
      { q: 'A decorative divider image sits between sections. What alt text should it have?', o: ['alt="divider"', 'No alt attribute at all', 'alt="image"', 'alt="" (empty)'], a: 3,
        why: 'An empty alt tells assistive tech to skip the image. A missing alt may make a screen reader read the file name.' },
      { q: 'A designer asks to remove the blue focus ring because it looks ugly. Best response?', o: ['Remove it with outline: none', 'Restyle it with :focus-visible so it fits the design and stays visible', 'Keep it only on links', 'Show focus only on hover'], a: 1,
        why: 'Keyboard users need to see where focus is. :focus-visible shows a ring for keyboard use and lets you style it to match the brand.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Fix this search form: <code>&lt;input placeholder="Search"&gt;&lt;div class="go" onclick="search()"&gt;🔍&lt;/div&gt;</code>. It must have a name for screen readers, work with the keyboard and show focus.',
      hint: 'A label (it can be visually hidden), a real button with an accessible name, and a :focus-visible style.',
      solution: '<form role="search" action="/search">\n  <label for="q" class="visually-hidden">Search the menu</label>\n  <input id="q" name="q" type="search">\n  <button type="submit" aria-label="Search">🔍</button>\n</form>\n\n:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }\n.visually-hidden { position: absolute; width: 1px; height: 1px;\n  overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
      lang: 'javascript'
    }
  },
  'positioning-stacking': {
    quiz: [
      { q: 'A badge with position: absolute; top: 0; right: 0 appears at the top right of the whole page, not the card. Why?', o: ['The badge needs z-index', 'The card is not positioned, so the badge looks further up for an anchor', 'absolute always uses the page', 'The card has display: flex'], a: 1,
        why: 'Absolute boxes are placed against the nearest positioned ancestor. Add position: relative to the card.' },
      { q: 'position: relative; top: 10px; left: 20px. What happens to the space the element used?', o: ['It stays reserved; only the drawing moves', 'It closes up and siblings move in', 'It grows by 10px and 20px', 'The element is removed from flow like absolute'], a: 0,
        why: 'relative only offsets the painted box. Neighbours still see it in its original place.' },
      { q: 'A child has z-index: 9999 inside a parent with position: relative; z-index: 1. A sibling of the parent has z-index: 2. Which is on top?', o: ['The child, because 9999 is highest', 'They blend', 'Whichever comes first in the HTML', 'The sibling, because the child is trapped in the parent\'s stacking context'], a: 3,
        why: 'The parent forms a stacking context at level 1. Everything inside it, including 9999, is painted with the parent, below level 2.' },
      { q: 'A sticky section title does not stick. What is a common cause?', o: ['It has a top value', 'It is inside a flex container', 'An ancestor has overflow: hidden, or no top value is set', 'It uses position: sticky instead of fixed'], a: 2,
        why: 'Sticky needs a threshold like top: 0, and it sticks within its nearest scrolling ancestor. overflow: hidden on a parent often breaks it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Make a product card with a "SALE" badge pinned 8px from its top-right corner, and a page header that stays visible while scrolling. The card must keep working when its text gets longer.',
      hint: 'Anchor the badge to the card; the header can be sticky or fixed. Do not position the card itself absolutely.',
      solution: '.card  { position: relative; padding: 16px; }\n.badge { position: absolute; top: 8px; right: 8px; }\n\nheader { position: sticky; top: 0; z-index: 10;\n         background: #ffffff; }',
      lang: 'javascript'
    }
  },
  'custom-properties': {
    quiz: [
      { q: ':root { --brand: teal } and .promo { --brand: orange }. A button inside .promo uses var(--brand). Its colour?', o: ['Teal: :root always wins', 'Orange: the nearest ancestor\'s value is inherited', 'Neither: variables do not inherit', 'Blue: the browser default'], a: 1,
        why: 'Custom properties inherit like color. The closest ancestor that sets --brand is .promo, so the button gets orange.' },
      { q: 'What does color: var(--accent, #555555) give when --accent is not set anywhere?', o: ['Black', 'transparent', 'The text colour of the parent', '#555555'], a: 3,
        why: 'The value after the comma is the fallback, used when the property is not set.' },
      { q: '--space is 12px. What is padding: calc(var(--space) * 2)?', o: ['24px', '16px', '14px', '122px'], a: 0,
        why: 'calc multiplies the resolved value: 12px × 2 = 24px. Every rule using --space scales together.' },
      { q: 'Which is a better token name for the main button colour?', o: ['--blue-500', '--brand', '--color1', '--button-1f6feb'], a: 1,
        why: 'Name tokens by their role. If the brand becomes teal, --brand stays true; --blue-500 would become a lie.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add dark mode to a small site whose CSS uses <code>#ffffff</code> for the background and <code>#1d2433</code> for text in 12 places. Follow the system setting, and let a <code>data-theme="light"</code> attribute override it.',
      hint: 'Move both colours into tokens first; then only the tokens change per theme.',
      solution: ':root { --bg: #ffffff; --text: #1d2433; }\n@media (prefers-color-scheme: dark) {\n  :root { --bg: #10141c; --text: #e6e9ef; }\n}\n:root[data-theme="light"] { --bg: #ffffff; --text: #1d2433; }\n\nbody { background: var(--bg); color: var(--text); }',
      lang: 'javascript'
    }
  }
});
