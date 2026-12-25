/* UI Design & Design Systems track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lesson data in advanced.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'uids-a11y': {
    quiz: [
      { q: 'Button, Input and Dialog are used on 120, 85 and 14 screens. A focus bug is fixed inside the three components. How many screens improve?',
        o: ['120', '219', '3', '14'], a: 1,
        why: '120 + 85 + 14 = 219. That reach is the main reason to fix accessibility in shared components instead of screen by screen.' },
      { q: 'What should happen to keyboard focus when a modal dialog closes?',
        o: ['It goes to the top of the page', 'It stays on the last dialog button', 'It returns to the control that opened the dialog', 'It does not matter'], a: 2,
        why: 'Returning focus to the opener lets keyboard and screen reader users carry on where they were. Jumping to the top makes them search again.' },
      { q: 'An icon-only “×” button has no visible text. What gives it an accessible name?',
        o: ['A tooltip that appears on hover', 'A bigger icon', 'A placeholder', 'aria-label="Close" (or visually hidden text)'], a: 3,
        why: 'Screen readers need a name in the markup. A hover tooltip does not reach keyboard or touch users and is often not read out.' },
      { q: 'Why prefer <code>&lt;button&gt;</code> over a <code>&lt;div onclick&gt;</code> styled as a button?',
        o: ['The native button is focusable, works with Enter and Space and is announced as a button', 'Divs cannot be styled', 'Buttons load faster', 'Divs are not allowed in forms'], a: 0,
        why: 'A native element brings keyboard support and the correct role for free. A div needs tabindex, key handlers and a role added by hand, and is easy to get wrong.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You review a new “Toast” notification component. It appears for 3 seconds, has a small × icon button and uses only colour to show success or error. List the accessibility fixes you would ask for.',
      hint: 'Think about people who read slowly, use a keyboard or screen reader, cannot tell colours apart, or use touch.',
      solution: '- Announce it: use a live region (role="status" for success, role="alert" only for urgent errors).\n- Timing: keep it longer, pause on hover and focus, or let errors stay until dismissed.\n- × button: real &lt;button&gt; with aria-label="Close", target at least 24 × 24 px, visible focus ring.\n- Meaning: add an icon and a word (“Saved”, “Error”) besides colour; check 4.5:1 text contrast.\n- Do not steal focus for simple messages; for errors, link to the field.\n- Document all of this in the component’s Accessibility section.',
      lang: 'notes'
    }
  },
  'uids-theming': {
    quiz: [
      { q: 'In the first dark theme the link kept #2563EB on #111827 and measured 3.43:1. Why is that a problem?',
        o: ['Links must be underlined', 'Link text is normal text, so it needs 4.5:1', 'Dark themes need 7:1 everywhere', 'Blue is not allowed in dark mode'], a: 1,
        why: 'Link text is text and needs 4.5:1 at normal size. Remapping the action token to a lighter blue (6.98:1) fixed it.' },
      { q: 'Two brands each have a light and a dark mode, and each theme checks 3 key pairs. How many contrast checks run?',
        o: ['6', '7', '12', '4'], a: 2,
        why: '2 brands × 2 modes = 4 themes; 4 × 3 pairs = 12 checks. Automating them catches problems on every token change.' },
      { q: 'How is elevation usually shown in a dark theme?',
        o: ['Higher layers get lighter surfaces', 'Stronger black shadows', 'Higher layers get darker surfaces', 'Thicker borders only'], a: 0,
        why: 'Shadows barely show on dark backgrounds, so raised layers such as cards and menus use progressively lighter greys.' },
      { q: 'Which change should a brand theme NOT be allowed to make?',
        o: ['Its palette colours', 'Its font family', 'Its corner radius', 'Its focus style and target sizes'], a: 3,
        why: 'Identity can change; usability rules must not. Focus visibility and target size protect every user in every brand.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A white-label banking app must add a third brand with an orange palette (“Kaki”) in light and dark mode. Describe the steps from tokens to release, including what you would check.',
      hint: 'Start from the semantic tokens the components already read. Then think about contrast pairs, button labels and the automatic checks.',
      solution: '1. Add Kaki primitives (an orange scale) to the token source.\n2. Create Kaki light and Kaki dark mappings for every semantic token; no component changes.\n3. Check key pairs: text on surface, link on surface, label on button. Orange often fails with white labels, so use a darker orange or dark label text.\n4. Extend the CI matrix: 3 brands × 2 modes = 6 themes × 3 pairs = 18 checks.\n5. Review screens with images and charts in dark mode.\n6. Release as a minor version (nothing breaks for existing brands) with notes.',
      lang: 'notes'
    }
  },
  'uids-governance': {
    quiz: [
      { q: 'The four teams use 950 system instances out of 1,460 UI instances. What is overall adoption?',
        o: ['65%', '61%', '75%', '89%'], a: 0,
        why: '950 ÷ 1,460 ≈ 0.65, so 65%. Averaging the four team percentages (89, 75, 50, 30 → 61%) gives a different, misleading figure because teams differ in size.' },
      { q: 'You add a new “link” variant to Button and nothing existing changes. Which version bump fits, from 3.4.2?',
        o: ['3.4.3', '4.0.0', '3.5.0', '3.4.2-link'], a: 2,
        why: 'A new backwards-compatible feature is a minor bump: 3.5.0. A patch is for bug fixes; a major is for breaking changes.' },
      { q: 'You want to remove an old Button prop. What is the healthy order?',
        o: ['Remove it in the next patch', 'Deprecate with a warning and migration guide, then remove in the next major', 'Remove it and announce later', 'Keep it forever'], a: 1,
        why: 'Deprecate first, give teams a guide and time, then remove in a major release so the breaking change is clearly signalled.' },
      { q: 'In a federated model, who builds new components?',
        o: ['Only an outside agency', 'Only the central system team', 'Nobody; teams use what exists', 'Product teams contribute, and a small core team reviews and maintains'], a: 3,
        why: 'Federated means contributions come from product teams, with a core group keeping quality and consistency. A central model has one team build everything.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Admin is at 30% adoption and keeps building its own tables and forms. Plan the next quarter to raise it, with at least one measurable goal.',
      hint: 'Find out why first. Then think about missing components, contribution, support and how you will measure progress.',
      solution: '- Interview the Admin team and inspect their custom components: what is missing (likely a data table and dense forms)?\n- Invite them to contribute: co-build a DataTable through the contribution flow (propose → review → build → document → release).\n- Pair a system champion with them for two sprints; migrate their top 5 screens.\n- Goal: Admin adoption 30% → 50% by quarter end (90 → 150 of 300 instances); track detached instances monthly.\n- Share the result in the changelog and at the next review.',
      lang: 'notes'
    }
  }
});
