/* Figma for Developers track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons (intermediate.js). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'fd-auto-layout': {
    quiz: [
      { q: 'An auto layout frame has a gap of 8. What is the cleanest CSS?',
        o: ['margin-right: 8px on every child', 'gap: 8px on the flex container', 'padding: 8px on every child', 'letter-spacing: 8px'], a: 1,
        why: 'Gap puts space only between items, exactly like Figma\'s gap. Margins on children add space after the last item too.' },
      { q: 'Items 24, 64 and 28 wide, padding 16 left and right, gap 8. How wide is the hugging frame?',
        o: ['148', '156', '180', '164'], a: 3,
        why: '16 + 24 + 64 + 28 + 8 + 8 + 16 = 164. Two gaps for three items, and padding on both sides.' },
      { q: 'Spacing mode is set to <b>Auto</b>. Which CSS matches?',
        o: ['justify-content: space-between', 'align-items: stretch', 'flex-wrap: wrap', 'gap: auto'], a: 0,
        why: 'Auto spacing pushes the items to the edges with equal space between them, which is space-between.' },
      { q: 'The designer switches the toolbar from horizontal to vertical. What changes in your CSS?',
        o: ['display: block instead of flex', 'Every child gets width: 100%', 'flex-direction: column', 'The gap must become a margin'], a: 2,
        why: 'It is still flexbox with the same gap and padding; only the direction changes from row to column.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A "Chip row" frame: horizontal auto layout, gap 6, padding 4 · 8, alignment center, spacing mode Packed, hug width. It holds an icon (16 wide), a label (48 wide) and a close button (16 wide). Write the CSS and the frame width.',
      hint: 'Map each panel setting to one flexbox line. For the width, add both paddings, the items and two gaps.',
      solution: '.chip-row {\n  display: flex;\n  flex-direction: row;\n  gap: 6px;\n  padding: 4px 8px;\n  align-items: center;\n  width: fit-content;   /* hug */\n}\n\nWidth = 8 + 16 + 48 + 16 + 6 + 6 + 8 = 108 px.',
      lang: 'notes'
    }
  },
  'fd-resizing': {
    quiz: [
      { q: 'A child is set to <b>Fill container</b>. Which CSS fits best?',
        o: ['width: 100%', 'flex: 1; min-width: 0', 'width: auto', 'position: absolute'], a: 1,
        why: 'Fill shares the free space after the other children, which is flex: 1. width: 100% would push the others out.' },
      { q: 'Frame 360, padding 8 each side, icon 24, button 72, two gaps of 8. How wide is the fill input?',
        o: ['232', '256', '264', '288'], a: 0,
        why: '360 − (16 + 24 + 72 + 16) = 360 − 128 = 232.' },
      { q: 'The frame grows to 520 and the input has max width 320. What happens to the extra space?',
        o: ['The button grows instead', 'The icon grows instead', '72 px stays empty at the end', 'The input ignores its max width'], a: 2,
        why: 'Fill would give 392, but the cap is 320. The other two children are fixed or hug, so 72 px is left over.' },
      { q: 'Why add <b>min-width: 0</b> to a fill child?',
        o: ['To hide it on small screens', 'To make it fixed', 'To turn off the gap', 'So long text can shrink instead of widening the row'], a: 3,
        why: 'Flex items default to min-width: auto, so they never shrink below their content. min-width: 0 lets text truncate.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A table header row (frame 600, padding 12 each side, gap 16) has: a checkbox (Fixed 20), a name column (Fill), a status pill (Hug, 80 now) and a menu icon (Fixed 24). Write the CSS for each child and the name width at 600 and at 900.',
      hint: 'Add up everything that is not the fill child, then subtract it from the frame width.',
      solution: '.row { display: flex; gap: 16px; padding: 0 12px; }\n.check { width: 20px; flex: none; }\n.name { flex: 1; min-width: 0; }\n.status { /* hug: natural width */ }\n.menu { width: 24px; flex: none; }\n\nOthers = 24 + 20 + 80 + 24 + 3 × 16 = 196.\nName at 600 = 404; at 900 = 704.',
      lang: 'notes'
    }
  },
  'fd-components': {
    quiz: [
      { q: 'The designer edits the <b>main component</b>. What happens to an instance with a text override?',
        o: ['It updates and loses its text', 'It updates and keeps its text', 'It does not update', 'It turns into a new variant'], a: 1,
        why: 'Instances take the main\'s changes, and overrides such as the label are kept.' },
      { q: 'A button set has Type (2) × Size (2) × State (3). How many variants?',
        o: ['7', '6', '12', '4'], a: 2,
        why: 'Options multiply: 2 × 2 × 3 = 12. That is why states are often left to code.' },
      { q: 'Which Figma property best maps to a <b>children</b> or <b>label</b> prop?',
        o: ['Text property', 'Boolean property', 'Instance swap', 'Variant property'], a: 0,
        why: 'A text property is the editable label string. Boolean shows or hides a layer; instance swap picks a nested component.' },
      { q: 'One "button" on the screen is a <b>detached</b> instance. What does that mean for you?',
        o: ['It is the newest version', 'It is linked twice', 'It is a variant you missed',
          'It no longer follows the main, so its look may be out of date'], a: 3,
        why: 'Detaching turns it into a plain frame. Check with the designer before building it as a special case.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An "Alert" component set has Type: info | success | error, a boolean "Show close", a text "Message" and an instance swap "Icon". Write the props of your code component (name and allowed values), and say which one could be left out of Figma variants.',
      hint: 'Each Figma property becomes one prop with the same name. Think about what code decides by itself.',
      solution: 'type Props = {\n  type: "info" | "success" | "error";  // variant\n  showClose?: boolean;                    // boolean property\n  message: string;                        // text property\n  icon?: IconName;                        // instance swap\n};\n\nThe icon could default from the type in code, so the designer may not need to swap it by hand.',
      lang: 'notes'
    }
  }
});
