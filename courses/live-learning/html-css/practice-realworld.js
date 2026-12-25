/* HTML & CSS track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Numbers match the lessons (CLS 0.31 → 0.04, good ≤ 0.1; LCP 4.1 s → 2.3 s, good ≤ 2.5 s; hero 2.4 MB → 180 KB;
 * 37 tickets, 10:12 → 11:30 = 78 minutes; 320px broken, 390px fine). People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'landing-page-audit': {
    quiz: [
      { q: 'The client says the page "jumps" while loading. CLS is 0.31. What is the most likely cause to check first?', o: ['A slow server', 'Images or embeds with no reserved size', 'Too many CSS files', 'Missing alt text'], a: 1,
        why: 'Layout shift happens when content appears and pushes other content. Images without width and height (or aspect-ratio) are the classic cause.' },
      { q: 'After the fix, CLS is 0.04. How does that rate?', o: ['Good: 0.1 or less', 'Needs improvement', 'Poor', 'CLS has no thresholds'], a: 0,
        why: 'Good is 0.1 or less, poor is above 0.25. 0.31 was poor; 0.04 is good.' },
      { q: 'Which change would make LCP worse for the hero image?', o: ['Serving a smaller WebP with srcset', 'fetchpriority="high"', 'loading="lazy" on the hero', 'Giving it width and height'], a: 2,
        why: 'Lazy loading delays images until they are near the viewport. For the main above-the-fold image that means it starts later.' },
      { q: 'All six issues are fixed. What stops them coming back in the next release?', o: ['Telling the agency to be careful', 'Running the audit again next year', 'A bigger server', 'Automated checks in CI, an image budget and a keyboard test before release'], a: 3,
        why: 'Guards that run on every change catch regressions early. A one-time audit does not protect the next deploy.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the HTML for Komorebi Bakery\'s hero image so it does not shift the layout, loads early, serves a small file to phones (800px and 1600px versions exist) and has useful alt text. Then list two checks you would add to CI.',
      hint: 'width and height, srcset with sizes, fetchpriority, and alt. CI: think accessibility and performance.',
      solution: '<img src="hero-800.webp"\n     srcset="hero-800.webp 800w, hero-1600.webp 1600w"\n     sizes="100vw" width="1600" height="900"\n     fetchpriority="high"\n     alt="Fresh morning bread on the shop counter">\n\n<!-- CI checks:\n  1. automated accessibility scan on every pull request\n  2. performance budget: hero image under 200 KB, CLS under 0.1 in a lab test -->',
      lang: 'javascript'
    }
  },
  'japanese-layout': {
    quiz: [
      { q: 'What does lang="ja" on the html element change?', o: ['Nothing visible; it is only for search engines', 'It translates the page', 'Glyph shapes, line-breaking rules and the speech voice', 'It switches the page to vertical text'], a: 2,
        why: 'The browser uses the language to choose Japanese glyph variants and line-breaking, and screen readers pick a Japanese voice.' },
      { q: 'A Japanese paragraph looks cramped at line-height 1.4. What is a common choice for Japanese body text?', o: ['1.0', 'About 1.7 to 2', '1.2', '3'], a: 1,
        why: 'Dense characters read better with more space between lines. Many Japanese sites use about 1.7 to 2.' },
      { q: 'Which property forbids a line break before small kana such as ょ?', o: ['line-break: strict', 'word-break: break-all', 'white-space: nowrap', 'hyphens: auto'], a: 0,
        why: 'line-break: strict applies the strictest kinsoku rules, including no break before small kana.' },
      { q: 'A Japanese sign-up form copied from an English design has one "Full name" field. What do Japanese users usually expect?', o: ['Only a first name', 'Name in romaji only', 'An email instead of a name', 'Family name first, given name, and often a furigana field'], a: 3,
        why: 'Japanese names are written family name first, and a kana reading field helps with kanji names that can be read several ways.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are localising a product page for Japan. Write the CSS for body text and headlines, and the HTML for the name and postal-code fields of the order form.',
      hint: 'lang, a Japanese font stack, line height, line-break and auto-phrase; autocomplete tokens and inputmode for the form.',
      solution: '<html lang="ja">\n\nbody { font-family: "Hiragino Sans", "Noto Sans JP", "Yu Gothic", Meiryo, sans-serif;\n       line-height: 1.8; line-break: strict; }\nh1, h2 { word-break: auto-phrase; }\n\n<label>姓 <input name="sei" autocomplete="family-name"></label>\n<label>名 <input name="mei" autocomplete="given-name"></label>\n<label>フリガナ <input name="kana"></label>\n<label>郵便番号 <input name="zip" autocomplete="postal-code" inputmode="numeric"></label>',
      lang: 'javascript'
    }
  },
  'layout-incident': {
    quiz: [
      { q: 'Why did the long product code push the pay button off the 320px screen?', o: ['The button had position: absolute', 'The phone browser was old', 'A flex item defaults to min-width: auto and will not shrink below its unbreakable content', 'The font was too large'], a: 2,
        why: 'Flex items keep at least their min-content width by default. One long unbreakable word makes that width large.' },
      { q: 'After adding min-width: 0 to the name, the code text runs over the button. What fixes that?', o: ['overflow-wrap: anywhere on the code', 'z-index on the button', 'flex-grow: 1 on the button', 'display: block on the row'], a: 0,
        why: 'The name can now shrink, but the word still needs somewhere to break. overflow-wrap: anywhere allows breaks inside it.' },
      { q: 'The button label is squashed onto two lines. Which declaration keeps it at its natural size?', o: ['.buy { flex-grow: 0 }', '.buy { flex-shrink: 0 }', '.buy { min-width: 0 }', '.buy { overflow: hidden }'], a: 1,
        why: 'flex-shrink: 0 stops the item from shrinking below its basis. flex-grow only controls growing.' },
      { q: 'The first ticket came at 10:12 and the fix went live at 11:30. What is the best lasting action?', o: ['Shorten that one product code', 'Ask support to tell users to rotate their phone', 'Ban long product names', 'Add long-text test data and screenshot tests at small widths'], a: 3,
        why: '78 minutes of a broken checkout is costly. Tests with the worst real content at small widths catch the next case before release.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A cart row shows a product name and a price side by side. Long names must be cut with "…" on one line, the price must never shrink or wrap. Write the CSS for <code>.row</code>, <code>.name</code> and <code>.price</code>.',
      hint: 'The name needs min-width: 0 before ellipsis can work; the price must not shrink.',
      solution: '.row   { display: flex; align-items: center; gap: 8px; }\n.name  { min-width: 0; flex: 1;\n         overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }\n.price { flex-shrink: 0; }',
      lang: 'javascript'
    }
  }
});
