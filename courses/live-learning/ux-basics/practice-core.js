/* UX Design Basics track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data in core.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ux-what': {
    quiz: [
      { q: 'Which statement best describes the difference between UX and UI?', o: ['UX is for mobile apps and UI is for websites', 'UI is the screens and controls; UX is the whole experience of reaching a goal', 'UX is the visual style; UI is the code behind it', 'They are two names for the same thing'], a: 1,
        why: 'UI is what you see and touch. UX covers the whole journey, including flow, content and what happens outside a screen. A beautiful UI can still give a bad UX.' },
      { q: 'Kenta gave up because the free times were only in a PDF and the form cleared after an error. Which fix helps most?', o: ['A new colour scheme for the clinic site', 'A bigger logo so people trust the clinic', 'Show free times live and keep what he typed when a field is wrong', 'Add an animation to the Confirm button'], a: 2,
        why: 'Both problems were in the flow and the rules, not the look. Fixing them removes the reasons he left.' },
      { q: 'In Garrett’s five planes, which plane holds the user and business goals?', o: ['Strategy', 'Surface', 'Skeleton', 'Structure'], a: 0,
        why: 'Strategy is the bottom plane: why the product exists. Scope, structure, skeleton and surface build on it, ending with what you see.' },
      { q: 'After the redesign, 9 of 10 test patients finished the booking instead of 6 of 10. What is the task success rate now?', o: ['60%', '30%', '15%', '90%'], a: 3,
        why: '9 ÷ 10 = 90%. The rise from 60% is 30 percentage points; quoting “30%” alone would be confusing.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Pick an app or website you used this week to reach a goal (order food, pay a bill). Write the goal in one line, list the steps you took, and mark the one step that annoyed you most. Is the cause in the UI (looks, labels) or in the wider UX (flow, rules, waiting)?',
      hint: 'Start from the goal, not the screens. Then ask, for the bad step: would a nicer design of that one screen fix it, or does the step itself need to change?',
      solution: 'Example: Goal: pay my electricity bill. Steps: open app → log in → find “Bills” → choose bill → enter card → confirm. Worst step: log in, because the app logs me out every time and the one-time code arrives slowly. The cause is UX (session rules and code delivery), not UI: a prettier login screen would not help. A better design keeps me logged in on a trusted phone and offers fingerprint login.',
      lang: 'notes'
    }
  },
  'ux-users-tasks': {
    quiz: [
      { q: 'Which interview question gives the most reliable information?', o: ['Would you use a feature that renews loans automatically?', 'Tell me about the last time you renewed a book.', 'What features do you want in the new app?', 'Do you like our current app?'], a: 1,
        why: 'Questions about real past behaviour give facts. People are poor at predicting what they would use, and “what do you want” produces wish lists.' },
      { q: 'What makes a persona trustworthy?', o: ['A realistic photo and a name', 'It describes the team’s ideal customer', 'It is built from patterns in real research data', 'It lists every possible feature the user might want'], a: 2,
        why: 'A persona summarises evidence (Haruka came from four of six interviews). Without research, it is just the team’s assumptions with a face.' },
      { q: 'In the survey the top three tasks got 350 of 460 votes. What share is that?', o: ['76%', '35%', '46%', '65%'], a: 0,
        why: '350 ÷ 460 = 0.76, so about 76%. A few tasks take most of the votes, which is why they deserve the most space.' },
      { q: 'What should happen to rare tasks like “Donate books” on the home screen?', o: ['Delete them from the app', 'Give them the same size as the top tasks to be fair', 'Hide them so nobody can find them', 'Keep them reachable, for example under “More…”'], a: 3,
        why: 'The long tail still matters to some users, so it stays one tap away. Equal space would bury the top tasks; deleting would fail the users who need it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A food delivery app lists these tasks: track my order, reorder a past meal, apply a coupon, change address, rate the rider, read the blog, browse new restaurants. Ten users each picked their top 3. Votes: track 9, reorder 7, browse 6, coupon 4, address 2, rate 1, blog 1. Find the top 3 share and sketch what the home screen should show first. Then write one job story for the top task.',
      hint: 'First check the total: 10 users × 3 picks. Then add the top three votes and divide.',
      solution: 'Total votes = 30. Top 3 = track 9 + reorder 7 + browse 6 = 22, so 22 ÷ 30 ≈ 73%. Home screen: a big “Track order” card when an order is active, then “Order again” with past meals, then the restaurant list. Coupon and address sit in checkout and settings; rating appears after delivery; the blog goes under a menu. Job story: “When I am waiting for my food, I want to see exactly where it is, so I can plan when to go to the door.”',
      lang: 'notes'
    }
  },
  'ux-flows': {
    quiz: [
      { q: 'In a user flow diagram, what does a diamond usually mean?', o: ['The start point', 'A decision with two or more outcomes', 'An error message', 'The goal'], a: 1,
        why: 'Boxes are steps, diamonds are decisions (for example “right answer?”), and rounded ends mark the entry and the goal.' },
      { q: 'Why was the security question removed from the password reset flow?', o: ['The email code already proves who the user is, and a wrong answer created a dead end', 'Security questions are illegal', 'It made the flow look too long on paper', 'Developers found it hard to build'], a: 0,
        why: 'It added a step and a lock-out dead end without adding needed proof: the code sent to the user’s email already does that job.' },
      { q: 'The old flow had 7 steps and the new one has 4. How many steps were removed?', o: ['4', '11', '3', '2'], a: 2,
        why: '7 − 4 = 3 steps: the extra login screen at the start, the security question and the second login at the end.' },
      { q: 'Which change prevents the “password not strong enough → start again” loop?', o: ['A longer error message after submitting', 'A help page about passwords', 'Sending the user back to the login screen', 'Showing the password rules ticking green as the user types'], a: 3,
        why: 'Inline validation catches the problem before submit, so the error branch never happens. That is error prevention, better than a good error message.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Draw (on paper or in text) today’s flow for cancelling a gym membership: Log in → Account → Membership → Cancel → “Why are you leaving?” form (required) → “Call us to confirm” → phone call during office hours → email confirmation. Count the steps, decisions and dead ends, then design a fairer flow.',
      hint: 'Ask which steps help the user and which only help the business keep them. Is a phone call really needed to prove who they are, when they are already logged in?',
      solution: 'Today: 8 steps; the phone call is a likely dead end outside office hours, and the required survey blocks people who do not want to answer. Fair flow: Log in → Membership → “Cancel membership” → confirm screen showing the end date (optional one-tap reason, can be skipped) → email confirmation. That is 4 steps, no dead ends, and you can still offer one clear “pause instead” option on the confirm screen.',
      lang: 'notes'
    }
  }
});
