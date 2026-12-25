/* UX Design Basics track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data in intermediate.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ux-heuristics': {
    quiz: [
      { q: 'Users tap “Pay” twice because nothing happens after the first tap. Which heuristic is broken?', o: ['Aesthetic and minimalist design', 'Help and documentation', 'Visibility of system status', 'Consistency and standards'], a: 2,
        why: 'The system should always show what is happening. A spinner or “Processing…” state after the tap would prevent the double order.' },
      { q: 'Which fix best matches “error prevention” for a date typed as YYYYMMDD?', o: ['A date picker or a field that accepts common formats', 'A red error after submitting', 'A help page explaining the format', 'Bold text saying “Be careful”'], a: 0,
        why: 'Prevention removes the chance of the mistake. Error messages and help pages are useful, but they act after the problem.' },
      { q: 'In the review, how many of the 6 findings were rated major (3) or worse?', o: ['2', '6', '3', '4'], a: 3,
        why: 'Two findings were 4 (blockers) and two were 3 (major): 4 in total. The two rated 2 are minor.' },
      { q: 'Why do 3–5 reviewers work alone before merging their lists?', o: ['So each can bill separately', 'Each person finds a different part of the problems, and working alone avoids groupthink', 'Because heuristics only work with an odd number of people', 'So the most senior reviewer can choose which list counts'], a: 1,
        why: 'Single reviewers miss many problems. Independent lists overlap only partly, so merging them finds far more than any one person.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Review the sign-up screen of an app you use (or this one): fields Email, Password, “Confirm password”, a “Submit” button, and an error “Invalid input” that appears at the top after submit. List at least four problems, each with a heuristic number (1–10) and a severity (0–4), then sort them.',
      hint: 'Look at what happens after a mistake (which field? what to do?), at what users must remember, and at whether they can see the rules before they fail.',
      solution: 'Examples: (1) “Invalid input” does not say which field or how to fix it: H9, severity 3. (2) Password rules are shown only after failure: H5, severity 3. (3) “Confirm password” makes users type it twice instead of offering a show-password toggle: H7/H5, severity 2. (4) “Submit” is vague; “Create account” says what happens: H2, severity 1. (5) The error appears at the top, far from the field: H1/H9, severity 2. Sorted: 1, 2, then 3 and 5, then 4.',
      lang: 'notes'
    }
  },
  'ux-wireframes': {
    quiz: [
      { q: 'What is the main purpose of a low-fidelity wireframe?', o: ['To choose the brand colours', 'To hand finished screens to developers', 'To test the final animation timing', 'To agree on layout and content while changes are still cheap'], a: 3,
        why: 'Grey boxes keep the discussion on structure. Colours and polish come later, when the layout is settled.' },
      { q: 'Putting the dates and guests fields close together inside one box uses which principle?', o: ['Proximity', 'Contrast', 'Repetition', 'Alignment only'], a: 0,
        why: 'Items close together are seen as one group (a Gestalt principle). The box reinforces the grouping.' },
      { q: 'A page has “Book now”, “Save for later” and “Share” as three equally bright buttons. What is the best change?', o: ['Make all three bigger', 'Remove “Book now” so the others stand out', 'Make “Book now” the one primary button and make the others quieter', 'Put all three in a menu'], a: 2,
        why: 'One primary action per screen. Secondary actions stay available but look quieter, so they do not compete.' },
      { q: 'What does the squint test check?', o: ['Whether the text is spelled correctly', 'Whether the most important element still stands out when details blur', 'Whether the page loads quickly', 'Whether colours pass contrast rules'], a: 1,
        why: 'Blurring hides details and leaves only the hierarchy. If the main action vanishes into the rest, the layout needs more contrast or size.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sketch a wireframe (paper or text boxes) for a phone screen where a user books a haircut. Content: salon name, photo, rating, stylist choice, date and time, price, “Book” button, “Message salon” link, cancellation policy. Decide the order, the groups and the one primary action.',
      hint: 'Write real content in the boxes (names, ¥ prices). Group what the user chooses together. Ask: what must be visible without scrolling?',
      solution: 'Top: salon name (heading) and photo, with rating and price on one line under it. Group box: “Stylist” and “Date and time” together, since they are the choices. Then a full-width solid “Book for ¥4,500” button as the only primary action. Under it: a text link “Message salon”. At the bottom: “Cancellation policy” as a link that opens details. Squint test: only the Book button and the heading stand out.',
      lang: 'notes'
    }
  },
  'ux-usability-test': {
    quiz: [
      { q: 'Which task card is written well?', o: ['Click the “Reserve” button and choose Friday.', 'Test the booking feature.', 'You are meeting three friends for dinner on Friday at 7 pm. Book a table.', 'Find the menu item called “Tables”.'], a: 2,
        why: 'It gives a realistic situation and goal without naming buttons or menus, so it does not reveal the answer.' },
      { q: 'A participant hesitates for 20 seconds. What should the facilitator do?', o: ['Wait, then ask a neutral question such as “What are you looking for?”', 'Point to the right button to save time', 'End the task and mark it as passed', 'Explain how the feature was designed'], a: 0,
        why: 'Helping hides the problem you came to find. A neutral question keeps the participant talking without leading them.' },
      { q: 'In the test, 14 of 20 task attempts succeeded. What is the success rate?', o: ['14%', '70%', '28%', '86%'], a: 1,
        why: '14 ÷ 20 = 0.70 = 70%. Booking for Friday, with only 2 of 5, was the weakest task.' },
      { q: 'In the model with about 31% of problems found per user, roughly how many problems do five users find?', o: ['31%', '52%', '100%', 'About 84%'], a: 3,
        why: '1 − (1 − 0.31)^5 ≈ 0.84. That is why five users per round is a common rule of thumb, but never 100%, and it assumes one user group.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Plan a 30-minute test of a train ticket app with five people. Write three task cards, the two questions you will ask at the end, and how you will record results.',
      hint: 'Tasks are situations with a goal (“You need to…”), never instructions. Plan a simple grid: tasks × participants, with finished / not finished and notes.',
      solution: 'Task 1: “You need to be in Osaka by 10:00 tomorrow. Find a train and buy a reserved seat.” Task 2: “Your plans changed. Move your trip to the afternoon.” Task 3: “Show the ticket you will use at the gate.” End questions: “What was the hardest part?” and “What, if anything, surprised you?” Recording: a note-taker fills a 3 × 5 grid with ✓/✗, time and quotes; sessions are screen-recorded with consent. Afterwards, list problems by how many people hit them.',
      lang: 'notes'
    }
  }
});
