/* UI Design & Design Systems track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lesson data in intermediate.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'uids-components': {
    quiz: [
      { q: 'A Button has 4 variants, 3 sizes and 6 states. How many looks does the one component cover?',
        o: ['13', '24', '72', '18'], a: 2,
        why: '4 × 3 × 6 = 72. Adding them (13) is a common slip; combinations multiply. That is why you design the rules, not each copy.' },
      { q: 'Which prop name is the best choice for a button that deletes data?',
        o: ['variant="danger"', 'color="red"', 'red={true}', 'style="warning-red"'], a: 0,
        why: 'Name props by purpose. “danger” still makes sense if the brand changes the colour; “red” describes the look and breaks when the look changes.' },
      { q: 'A designer drew only the default button. Which missing state hurts keyboard users the most?',
        o: ['Hover', 'Loading', 'Pressed', 'Focus'], a: 3,
        why: 'The focus state shows keyboard users where they are. Without a visible focus style they cannot tell which control will act when they press Enter.' },
      { q: 'In atomic design, what is a search field made of a label, an input and a button?',
        o: ['An atom', 'A molecule', 'A template', 'A page'], a: 1,
        why: 'Atoms are the smallest parts (input, button, label). A few atoms working together as one unit form a molecule. Organisms, templates and pages are larger.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team found 9 slightly different “Continue” buttons on 5 screens. Write the API (props and allowed values) for one Button component that replaces them, and name the states you will design.',
      hint: 'Ask what kinds of action exist, how much space buttons need, and what can happen to a button while the user waits or cannot act.',
      solution: 'Button props:\n- variant: primary | secondary | ghost | danger\n- size: sm (32) | md (40, default) | lg (48)\n- icon: none | before | after\n- fullWidth: true | false (mobile forms)\nStates to design: default, hover, focus (visible ring), pressed, disabled, loading (spinner, keeps width).\nRules: one primary per view; label is a verb (“Continue”, “Save”); radius 8, padding from the spacing scale.\nMigration: replace the 9 copies screen by screen and delete the old styles.',
      lang: 'notes'
    }
  },
  'uids-tokens': {
    quiz: [
      { q: 'The brand blue was hard-coded 38 + 52 + 27 + 23 times in four apps. How many edits does a rebrand need without tokens?',
        o: ['4', '52', '1', '140'], a: 3,
        why: '38 + 52 + 27 + 23 = 140 copies, each edited by hand. With a semantic token the change is one edit to one mapping.' },
      { q: 'Which tier should a Button component read its background colour from?',
        o: ['A primitive like blue-600', 'A semantic or component token like color.action.primary', 'A hex value in the component file', 'Whatever the designer picks per screen'], a: 1,
        why: 'Components read purpose (semantic or component tokens). Reading primitives directly means dark mode or a rebrand must touch every component again.' },
      { q: 'What does a build step such as Style Dictionary do with tokens?',
        o: ['Turns one token source file into CSS, iOS and Android outputs', 'Draws the components in the design tool', 'Checks colour contrast in the browser', 'Replaces the need for a semantic tier'], a: 0,
        why: 'The build step reads the token file and writes the formats each platform needs, so every platform gets the same values from one source.' },
      { q: 'Which token name will age best?',
        o: ['blue-button', 'color-2', 'color.action.primary', 'big-blue'], a: 2,
        why: 'It names the purpose. “blue-button” and “big-blue” break when the brand changes, and “color-2” tells nobody what it is for.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a three-tier token set (primitive → semantic → component) for a primary button: background, label colour and hover background. Use names and values from the lesson, then say what changes for a rebrand to blue-700.',
      hint: 'Primitives hold the palette; semantic tokens hold purposes; component tokens point at semantic ones. Only one layer should change in a rebrand.',
      solution: 'Primitive: blue-600 = #2563EB · blue-700 = #1D4ED8 · blue-800 = #1E40AF · white = #FFFFFF\nSemantic: color.action.primary = {blue-600} · color.action.primary-hover = {blue-700} · color.text.on-action = {white}\nComponent: button.primary.bg = {color.action.primary} · button.primary.bg-hover = {color.action.primary-hover} · button.primary.label = {color.text.on-action}\nRebrand: change only the semantic mapping, action.primary → {blue-700} and primary-hover → {blue-800}. Components and code stay as they are; re-run the build and re-check contrast (white on #1D4ED8 = 6.70:1, passes).',
      lang: 'notes'
    }
  },
  'uids-responsive': {
    quiz: [
      { q: 'At 768 px the layout has 2 columns, 24 px margins and a 24 px gutter. How wide is each card?',
        o: ['384 px', '348 px', '360 px', '336 px'], a: 1,
        why: '(768 − 2 × 24 − 24) ÷ 2 = 696 ÷ 2 = 348 px. 384 forgets the margins and gutter.' },
      { q: 'What does “mobile first” mean?',
        o: ['Design the narrowest layout first, then add rules for wider screens', 'Only build a mobile app', 'Hide desktop features on phones', 'Test on phones after launch'], a: 0,
        why: 'Starting small forces you to choose what matters most, then you add columns and space as the screen grows.' },
      { q: 'What minimum pointer target size does WCAG 2.2 set at level AA (criterion 2.5.8)?',
        o: ['44 × 44 pt', '48 × 48 dp', '16 × 16 px', '24 × 24 CSS px'], a: 3,
        why: 'WCAG 2.2 sets 24 × 24 CSS px, with some exceptions. 44 pt and 48 dp come from the Apple and Material platform guidelines, which ask for more.' },
      { q: 'A product card should show the image beside the text in a wide sidebar slot but stacked in a narrow one, on the same page. What fits best?',
        o: ['A media query on the viewport width', 'A container query on the card’s parent', 'Two separate card components', 'A fixed width card'], a: 1,
        why: 'Both slots share one viewport width, so a media query cannot tell them apart. A container query reacts to the space the parent gives the card.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A dashboard shows 6 KPI cards. Define breakpoints, columns, margins and gutters, and calculate the card width at each breakpoint. The largest container is 1200 px.',
      hint: 'Use the formula (width − 2 × margin − (columns − 1) × gutter) ÷ columns. 6 cards fit nicely in 1, 2 or 3 columns.',
      solution: '- 360 px: 1 column, margin 16, gutter 16 → (360 − 32) ÷ 1 = 328 px\n- 768 px: 2 columns, margin 24, gutter 24 → (768 − 48 − 24) ÷ 2 = 348 px\n- 1280 px: 3 columns in a 1200 container, gutter 32 → (1200 − 64) ÷ 3 ≈ 378.7 px (round to 378 and let the last pixels go to the margin)\n- Check: numbers readable at 320 px wide; card links at least 24 × 24 px; content order stays the same at every width.',
      lang: 'notes'
    }
  }
});
