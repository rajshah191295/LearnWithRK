/* Product Management track — "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'product-role': {
    quiz: [
      {
        q: 'Which sentence best describes the core job of a <b>product manager</b>?',
        o: [
          'Assign tasks to engineers and track their hours',
          'Make sure the team solves problems that matter to users and the business, and check the result',
          'Write every screen design before engineering starts',
          'Accept every customer request and put it in the backlog'
        ],
        a: 1,
        why: 'A PM owns the why and the what: which problems are worth solving and what success looks like. The team owns how.'
      },
      {
        q: 'Lena (design) worries that clinic staff will not find the new button. Which of the four product risks is that?',
        o: ['Value', 'Usability', 'Feasibility', 'Viability'],
        a: 1,
        why: 'Usability is about whether people can work out how to use it. Value is whether they want it at all.'
      },
      {
        q: 'Which of these is an <b>outcome</b> rather than an output?',
        o: [
          'Shipped the one-tap reschedule feature',
          'Wrote 14 user stories',
          'No-show rate fell from 18% to 13%',
          'Released version 3.2 on time'
        ],
        a: 2,
        why: 'An outcome is a change in what users do (fewer no-shows). Shipping and releasing are outputs.'
      },
      {
        q: 'How does a PM usually differ from a <b>project manager</b>?',
        o: [
          'They are the same job with different titles',
          'The PM decides what and why; the project manager plans who, when and how much',
          'The PM manages the engineers’ performance reviews',
          'The project manager talks to customers; the PM does not'
        ],
        a: 1,
        why: 'Both roles may exist on one team. The PM focuses on value and direction; the project manager on schedule, budget and coordination.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You join SlotWise as a PM. On day two, the head of sales forwards an email: “Our biggest clinic wants a calendar export button by next month, or they may leave.” The team is mid-way through a no-show project. Write your first three moves.',
      hint: 'Do not say yes or no yet. Find the problem behind the request, size it, and compare it with the current outcome. Keep the head of sales informed.',
      solution: '# Model answer\n1. Call the clinic, with sales:\n   “Tell me about the last time you needed\n   your bookings outside SlotWise.”\n   → the real problem, who has it, its cost\n2. Check how many clinics share the need:\n   tickets, usage data, 3–4 quick calls\n3. Compare it with the no-show outcome,\n   then tell sales the decision AND why:\n   - a quick fix now (printable day sheet)\n   - planned for next quarter, or\n   - not now, and what would change that',
      lang: 'notes'
    }
  },

  'discovery': {
    quiz: [
      {
        q: 'In an <b>opportunity solution tree</b>, what sits at the root?',
        o: ['The favourite solution', 'One outcome the team wants to move', 'A list of all customer requests', 'The release date'],
        a: 1,
        why: 'The tree starts from one desired outcome, then branches into opportunities (needs and pains), solutions and assumption tests.'
      },
      {
        q: 'Which is an <b>opportunity</b>, not a solution?',
        o: ['Add a waitlist button', 'Send SMS reminders', 'Clients find rescheduling a hassle, so they skip', 'Build a client portal'],
        a: 2,
        why: 'Opportunities describe a customer need or pain. The other three are ways to address one.'
      },
      {
        q: 'You have mapped four assumptions. Which do you test first?',
        o: [
          'The one you are most sure about',
          'The cheapest one, whatever its importance',
          'An important one with the least evidence',
          'All four at once in a big study'
        ],
        a: 2,
        why: 'Important but unproven assumptions are where the idea is most likely to fail. Test those first, cheaply.'
      },
      {
        q: 'Why set the <b>pass line</b> before you run a test?',
        o: [
          'It makes the test faster',
          'So you cannot reinterpret any result as a success afterwards',
          'Because the tool requires it',
          'To make the numbers look better'
        ],
        a: 1,
        why: 'Deciding in advance what “good enough” means keeps you honest; otherwise every result tends to look like support for the idea.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your outcome is “more new clinics make their first booking within 2 days of sign-up” (today: 5 days). Sketch a small opportunity solution tree: 3 opportunities, 2–3 solutions for the one you would pick, and one cheap test for the riskiest assumption.',
      hint: 'Opportunities are pains in the customer’s words (“I don’t know how to…”). Pick one by how many people feel it and whether anything serves it today. The test needs a pass line.',
      solution: '# Model answer\nOutcome: first booking within 2 days (now 5)\nOpportunities\n- “Importing my clients is a pain” ← pick\n- “I’m not sure my settings are right”\n- “My staff haven’t got their logins yet”\nSolutions (for import)\n- Upload a spreadsheet with a guided check\n- Free 15-min set-up call\n- Import straight from the old booking tool\nRiskiest assumption: owners can export\n  their client list in under 10 minutes\nTest: 10 new sign-ups try it on a call;\n  pass line = 7 of 10 manage it alone',
      lang: 'notes'
    }
  },

  'user-interviews': {
    quiz: [
      {
        q: 'Which question follows the “The Mom Test” style best?',
        o: [
          'Would you pay for a tool that fills empty slots?',
          'Don’t you hate it when clients don’t show up?',
          'Tell me about the last time a client didn’t show up. What did you do?',
          'Do you like our new reschedule idea?'
        ],
        a: 2,
        why: 'It asks about a specific past event and what the person actually did — facts, not opinions or polite guesses about the future.'
      },
      {
        q: 'An owner says: “That sounds great, I’d definitely use it!” How should you treat it?',
        o: ['Strong evidence to build it', 'A compliment — mostly noise', 'A commitment', 'A must-have requirement'],
        a: 1,
        why: 'Compliments and “I would…” statements cost nothing to say and predict little. Ask about past behaviour or for a real next step instead.'
      },
      {
        q: 'Which of these is the <b>strongest</b> signal?',
        o: [
          'The owner says the idea is clever',
          'The owner books time next month to pilot it',
          'The owner asks for three more features',
          'The owner says “maybe” to a price'
        ],
        a: 1,
        why: 'A commitment of time, money or reputation is the strongest sign the problem matters to them.'
      },
      {
        q: 'You interviewed 6 owners and 5 mention late-night cancellations. How do you report it?',
        o: ['83% of all customers cancel late at night', '5 of 6 owners we spoke to mentioned it', 'Every customer has this problem', 'It is statistically significant'],
        a: 1,
        why: 'With small samples, give counts (“5 of 6”) and treat them as patterns to test, not percentages of the whole market.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rewrite these interview questions so they ask about real past behaviour: (1) “Would you use an app to manage your waitlist?” (2) “Isn’t it annoying when clients cancel late?” (3) “How much would you pay for this?” Then add one closing question that asks for a commitment.',
      hint: 'Start with “Tell me about the last time…”, ask what they did and what it cost, avoid words that hint at the answer, and finish with a concrete next step.',
      solution: '# Model answer\n1. “Tell me about the last time a slot\n   opened at short notice. What did you do?”\n2. “How do late cancellations affect\n   your week?” (neutral, no “annoying”)\n3. “What do you use for this today?\n   What does it cost you — money or time?”\nClosing (commitment):\n“Could we test an early version at your\n clinic for two weeks next month?”',
      lang: 'notes'
    }
  }
});
