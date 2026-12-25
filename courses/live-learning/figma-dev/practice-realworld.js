/* Figma for Developers track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Numbers match the lessons (realworld.js). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'fd-handoff': {
    quiz: [
      { q: 'A checkout screen is marked ready for dev. Which gap is the most likely to blow up your estimate?',
        o: ['The font is Inter, not your default font', 'Loading and error states are not designed', 'The frame is called "Checkout v2"', 'The layer order is not alphabetical'], a: 1,
        why: 'Missing states are hidden work: each one needs UI, logic and tests. In the lesson they moved the estimate from 3 to 5 points.' },
      { q: 'Three colours on the screen are raw hex codes, but matching variables exist. Who decides?',
        o: ['Only the product owner', 'Nobody; build the hex codes', 'You can decide in code: use the existing tokens, and tell the designer', 'Ask the client'], a: 2,
        why: 'The design system already answers it. Use the tokens and mention it so the file gets fixed too.' },
      { q: 'What is the best way to send your open questions?',
        o: ['One batch of comments pinned to the layers, tracked in a list', 'One chat message per question as you find them', 'Wait for the sprint review', 'A phone call with no notes'], a: 0,
        why: 'Pinned comments keep each question next to the layer it is about, and the list shows what is still open.' },
      { q: 'In the lesson, how many of the 6 issues went to the designer?',
        o: ['6', '2', '3', '4'], a: 3,
        why: '4 changed the design (loading, error, long name, empty cart); 2 were answered by the system (tokens, real Button).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You get a "Profile settings" screen marked ready: a form with name, email, avatar upload and a Save button. Write your review log: at least five checks, each marked "ask designer" or "decide in code".',
      hint: 'Walk states, then content, then the system. Think about upload, validation and saving.',
      solution: '1. Save: loading and success feedback? → ask designer\n2. Email invalid / already used: error text and place? → ask designer\n3. Avatar upload: wrong file type, too big, progress? → ask designer\n4. Very long name (40+ characters) and Japanese names → ask designer\n5. Colours and spacing use variables? Two hex values → decide in code (use tokens)\n6. Inputs are detached instances → decide in code (use the Input component)\nThen send one batch of comments and estimate after the answers.',
      lang: 'notes'
    }
  },
  'fd-japanese-ui': {
    quiz: [
      { q: 'A fixed 110 px button with 12 px padding gets the label カートに入れる at 14 px. Why does it overflow?',
        o: ['7 characters × 14 px = 98 px, but only 86 px of room', 'Japanese fonts add extra padding', 'Buttons cannot hold Japanese', 'The label has hidden spaces'], a: 0,
        why: 'Japanese characters are about 1 em wide. 110 − 24 = 86 px of room is less than 98 px of text.' },
      { q: 'What is a good fix in the <b>component</b>?',
        o: ['Shrink the font for Japanese', 'Cut the label to three characters', 'Hug the label, with a min-width', 'Hide the label on small screens'], a: 2,
        why: 'Hugging lets every language fit (98 + 24 = 122 px) while min-width keeps short labels from looking tiny.' },
      { q: 'What does <b>line-break: strict</b> do?',
        o: ['Stops all line breaks', 'Applies stricter rules about which characters may start or end a line', 'Breaks lines between every character', 'Forces English hyphenation'], a: 1,
        why: 'It tightens kinsoku rules, for example keeping small kana and some punctuation off the start of a line.' },
      { q: 'The design font is Inter. What happens to Japanese text if you set only Inter?',
        o: ['Inter draws it in Latin letters', 'The text disappears', 'The page fails to load', 'The browser uses some fallback font, which may differ per device'], a: 3,
        why: 'Inter has no Japanese glyphs. Set a stack with Japanese fonts so every device gets a font you chose.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A tab bar has four fixed 80 px tabs with 8 px side padding, 13 px text: "Home", "Search", "Trips", "Account". The Japanese labels are ホーム, さがす, 旅行, アカウント. Which tabs overflow, and what do you change?',
      hint: 'Room inside a tab = 80 − 2 × 8. Japanese width ≈ characters × 13.',
      solution: 'Room = 80 − 16 = 64 px.\nホーム 3 × 13 = 39 ✓, さがす 39 ✓, 旅行 26 ✓, アカウント 5 × 13 = 65 ✗ (1 px over).\nChange: let tabs share the width (flex: 1) or hug with a min-width, allow a slightly smaller side padding, and ask the designer for a JA mode frame to check it in Figma.',
      lang: 'notes'
    }
  },
  'fd-drift': {
    quiz: [
      { q: 'Why did the build pass even though production broke?',
        o: ['The build was skipped', 'The CSS was minified', 'No step checked that names used in code still existed', 'Figma blocked the export'], a: 2,
        why: 'The pipeline turned whatever JSON it got into CSS. Nothing compared it with the var() names the code uses.' },
      { q: 'What happens to <b>background: var(--missing)</b> with no fallback?',
        o: ['The declaration is invalid, so the background uses its initial value (transparent)', 'The browser picks the last colour used', 'It becomes black', 'The page throws a JavaScript error'], a: 0,
        why: 'An undefined custom property makes the declaration invalid at computed-value time; the property falls back to its initial value.' },
      { q: 'What is the safest <b>hotfix</b>?',
        o: ['Roll back the designer\'s Figma file', 'Edit all 14 files under pressure', 'Turn off the sync job forever', 'Add the old token name back as an alias of the new one'], a: 3,
        why: 'The alias restores every old usage at once. Moving the files to the new name can then happen calmly.' },
      { q: 'Alert at 10:20, recovered at 10:38. What is the time to recover?',
        o: ['36 min', '18 min', '11 min', '7 min'], a: 1,
        why: '10:38 − 10:20 = 18 minutes.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The design team wants to rename space/sm, space/md, space/lg to space/200, space/400, space/600 next month. 60 files use the old names. Write a short rollout plan with the checks you add.',
      hint: 'Think: alias, move, check, delete. And who reviews.',
      solution: '1. Release N: add the new names; keep the old ones as aliases, marked deprecated in the changelog.\n2. CI: fail if a var() in code is missing from the tokens; warn on deprecated names.\n3. Move the 60 files in small PRs (a codemod can help).\n4. Release N+2: delete the old names once the warning count is 0.\n5. Token changes need a developer reviewer, like an API change.',
      lang: 'notes'
    }
  }
});
