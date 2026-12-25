/* UI Design & Design Systems track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lesson data in core.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'uids-hierarchy': {
    quiz: [
      { q: 'A product card shows the title, price, text and two buttons all at 14 px, the same weight and grey. What is the main problem?',
        o: ['The font is too small for mobile', 'Nothing stands out, so the eye has no place to start', 'There are too many colours', 'The buttons are in the wrong order'], a: 1,
        why: 'When every element looks the same there is no hierarchy. Size, weight, colour and space are needed to show what to read first.' },
      { q: 'In the lesson the title is 24 px and body text is 14 px. About how many times larger is the title?',
        o: ['1.17×', '1.5×', '1.71×', '2.4×'], a: 2,
        why: '24 ÷ 14 ≈ 1.71. A clear step like this is easy to notice; a step from 14 to 15 px is not.' },
      { q: 'Two filled buttons, “Subscribe” and “Send as a gift”, sit side by side. What is the usual fix?',
        o: ['Make both buttons bigger', 'Give the gift button a different bright colour', 'Remove the gift option completely', 'Keep one filled primary button and make the other a quieter outline or link'], a: 3,
        why: 'Keep one primary action per view. The second action stays available, but in a quieter style, so the choice is clear.' },
      { q: 'You blur a screen design and only see a uniform grey block. What does the squint test tell you?',
        o: ['The hierarchy is too weak: nothing stands out', 'The design is calm and well balanced', 'The colours fail contrast checks', 'The layout breaks on small screens'], a: 0,
        why: 'After blurring, the heading and the main action should still stand out. A uniform grey means the elements are too similar.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A settings page has a heading, six form fields, “Save”, “Cancel” and “Delete account”, all as identical grey buttons. List the changes you would make to the hierarchy and say why.',
      hint: 'Decide which single action most people need, which one is dangerous, and which ones are quiet. Then think about size, weight, colour and space.',
      solution: '- Heading larger and bolder than field labels, with more space below it.\n- Group related fields; more space between groups than inside them.\n- “Save” = the one filled primary button.\n- “Cancel” = outline or text link next to it.\n- “Delete account” = moved away into its own “Danger zone” section, red text or outline, with a confirm step.\n- Check with the squint test: heading and Save should still stand out.',
      lang: 'notes'
    }
  },
  'uids-spacing-grid': {
    quiz: [
      { q: 'A container is 1200 px wide with 12 columns and 24 px gutters. How wide is one column?',
        o: ['78 px', '100 px', '76 px', '96 px'], a: 0,
        why: '11 gutters × 24 = 264 px. (1200 − 264) ÷ 12 = 78 px. A common mistake is to forget the gutters and divide 1200 by 12.' },
      { q: 'In the same grid, how wide is a block that spans 3 columns?',
        o: ['234 px', '258 px', '282 px', '300 px'], a: 2,
        why: 'Span = 3 × 78 + 2 × 24 = 234 + 48 = 282 px. A span includes the gutters inside it, not the ones at its edges.' },
      { q: 'Which gap pattern follows the proximity rule for a form?',
        o: ['24 px between label and field, 8 px between fields', '8 px between label and field, 24 px between fields', '16 px everywhere', 'Any gap, as long as it is on the scale'], a: 1,
        why: 'The gap inside a group (label → its field) must be smaller than the gap between groups, or labels float between fields. Being on the scale is necessary but not enough.' },
      { q: 'Why is a 12-column grid so common?',
        o: ['Browsers require 12 columns', 'It is the only grid that works with 8 px spacing', 'It was set by a W3C standard', 'It divides evenly into 1, 2, 3, 4, 6 or 12 parts'], a: 3,
        why: '12 has many divisors, so halves, thirds, quarters and sixths all line up. No standard requires it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A sign-up form uses gaps of 5, 10, 14, 18, 20 and 30 px. Propose a spacing scale and map each gap to a scale value, using the proximity rule.',
      hint: 'Start from a 4 or 8 px base. Decide which gaps are “inside a group” and which are “between groups” before you round.',
      solution: 'Scale: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64.\n- Label → field (inside a group): 5 and 10 → 8.\n- Hint text under a field: 14 → 12 (still inside the group, but a little more room).\n- Between fields: 18 and 20 → 24.\n- Before the submit button / between sections: 30 → 32.\nRule check: inside (8–12) is clearly smaller than between (24–32).',
      lang: 'notes'
    }
  },
  'uids-type-colour': {
    quiz: [
      { q: 'A type scale starts at 16 px with a ratio of 1.25. What is the third size (two steps up), rounded?',
        o: ['20 px', '25 px', '24 px', '32 px'], a: 1,
        why: '16 × 1.25 = 20, then 20 × 1.25 = 25. Each step multiplies by the ratio; it does not add a fixed number.' },
      { q: 'Grey #999 on white has a contrast ratio of about 2.85:1. Is that enough for normal body text under WCAG AA?',
        o: ['Yes, anything above 2:1 passes', 'Yes, but only on mobile', 'No, normal text needs at least 4.5:1', 'No, it needs 7:1'], a: 2,
        why: 'AA needs 4.5:1 for normal text (3:1 for large text). 7:1 is the stricter AAA level, not the AA minimum.' },
      { q: 'White text on #2563EB measures 5.17:1. White text on #60A5FA measures 2.54:1. Which is true for a button label at normal size?',
        o: ['Both fail', 'Both pass because buttons only need 3:1', 'Only #60A5FA passes, because it is brighter', 'Only #2563EB passes AA'], a: 3,
        why: 'Button text is text, so it needs 4.5:1 at normal size. 5.17 passes; 2.54 fails. The 3:1 rule is for large text and for non-text parts like borders and icons.' },
      { q: 'An input shows an error only by turning its border red. What should you add?',
        o: ['An icon and a text message that says what is wrong', 'A brighter red', 'A thicker border', 'An animation'], a: 0,
        why: 'Colour alone does not reach people who cannot tell red apart. Words (and an icon) carry the meaning for everyone and also tell the user how to fix it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A brand team wants light grey #999999 for all helper text and white labels on a light blue #60A5FA button. Using the numbers from the lesson, write a short reply with a fix.',
      hint: 'Compare each ratio with the AA minimum for normal text. Suggest the nearest colour from the lesson that passes.',
      solution: '- Helper text #999 on white = 2.85:1, below the 4.5:1 AA minimum. Use #767676 (4.54:1) or darker.\n- White on #60A5FA = 2.54:1, fails for button text. Use #2563EB (5.17:1) for the button, and keep the light blue for large decorative areas only.\n- Add both pairs to the palette as checked tokens so nobody re-picks them by eye.',
      lang: 'notes'
    }
  }
});
