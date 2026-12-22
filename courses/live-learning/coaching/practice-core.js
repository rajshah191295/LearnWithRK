/* Coaching & Mentoring track — "Check yourself" quizzes and "What would you do?" scenarios for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'coaching-vs-mentoring': {
    quiz: [
      {
        q: 'Which reply is <b>coaching</b>?',
        o: [
          '“Cut it to 10 slides by Friday.”',
          '“When I had this problem, I timed each section.”',
          '“What do you think is making it run long?”',
          '“Talk to Priya, she is great at demos.”'
        ],
        a: 2,
        why: 'A coach asks an open question so the person finds their own answer. The others are telling (manager) or sharing experience and contacts (mentor).'
      },
      {
        q: 'What does a <b>mentor</b> mainly bring?',
        o: [
          'Formal authority to set goals and targets',
          'Their own experience, advice and contacts, often over a long time',
          'Only questions, never advice',
          'A performance rating'
        ],
        a: 1,
        why: 'Mentoring is usually a longer relationship in which someone more experienced shares what they have learned.'
      },
      {
        q: 'The production server is down and the client is waiting. A junior engineer asks you what to do. Which hat fits best?',
        o: ['Coach: ask what they think', 'Mentor: tell a story about a past outage', 'Tell: give clear instructions now', 'Say nothing and let them learn'],
        a: 2,
        why: 'In an urgent situation, clear direction is kinder and safer. You can coach in the review afterwards.'
      },
      {
        q: 'You are coaching, but you want to share an idea of your own. What is the best move?',
        o: [
          'Ask a leading question until they say your idea',
          'Say you are switching hats and ask if they want to hear it',
          'Never share ideas while coaching',
          'Send the idea later by email without mentioning it'
        ],
        a: 1,
        why: 'Name the switch (“Can I put on my mentor hat for a moment?”) and ask first. Then the person can treat it as one option, not an order.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Three teammates come to you this week. (1) A new hire does not know how to deploy to the test server. (2) A strong developer cannot decide whether to apply for a team lead role. (3) A colleague asks how you built your network in the company. Which hat would you wear for each, and what is your first sentence?',
      hint: 'New to the task → tell or show. Capable but undecided → coach with a question. Wants your path → mentor and share.',
      solution: '# Model answer\n1. New hire, deploy: tell / show\n   “Let me show you the three steps, then you try.”\n2. Team lead decision: coach\n   “What matters most to you in the next two years?”\n3. Building a network: mentor\n   “Here is what worked for me, and two people to meet.”',
      lang: 'notes'
    }
  },
  'grow-model': {
    quiz: [
      {
        q: 'What do the letters <b>GROW</b> stand for?',
        o: ['Goal, Results, Objectives, Work', 'Goal, Reality, Options, Will', 'Growth, Review, Ownership, Wins', 'Guide, Reflect, Offer, Wrap up'],
        a: 1,
        why: 'Goal (what do you want?), Reality (where are you now?), Options (what could you do?), Will (what will you do, by when?).'
      },
      {
        q: 'Which is a good <b>Reality</b> question?',
        o: ['“Why are you so bad at meetings?”', '“What have you tried so far?”', '“Shouldn’t you use a shorter agenda?”', '“Will you do it by Monday?”'],
        a: 1,
        why: 'Reality is about facts: what is happening now and what has been tried. The others judge, lead, or jump ahead to Will.'
      },
      {
        q: 'In the <b>Options</b> stage, what should the coach do first?',
        o: [
          'Pick the best option for them',
          'Collect many ideas and ask “what else?”, without judging yet',
          'Say which options are unrealistic',
          'Skip it if the goal is clear'
        ],
        a: 1,
        why: 'Generate first, judge later. Judging too early stops people from offering ideas.'
      },
      {
        q: 'The person rates their commitment to the plan at <b>4 out of 10</b>. What next?',
        o: [
          'Accept it and end the session',
          'Tell them to try harder',
          'Ask what would make it higher, or make the step smaller',
          'Choose a different goal for them'
        ],
        a: 2,
        why: 'A low score shows the step is too big or not really wanted. Adjust it until they can honestly give 7 or more.'
      }
    ],
    tryit: {
      task: '<b>Your turn.</b> A teammate says: “I want to get better at giving estimates. Mine are always too optimistic.” Write one question for each GROW stage, plus a commitment question.',
      hint: 'G: what do they want? R: what happens now, with a number if you can. O: what could they do, what else? W: what, when, and how committed?',
      solution: '# Model answer\n- G: “What would good estimates look like for you\n  by the end of next quarter?”\n- R: “Last sprint, how far off were you? What did you try?”\n- O: “What could you do differently? What else?”\n- W: “Which one will you try first, and when?”\n- Commitment: “How committed are you, 0 to 10?”',
      lang: 'notes'
    }
  },
  'powerful-questions': {
    quiz: [
      {
        q: 'Which is an <b>open</b> question?',
        o: ['“Did you finish the tests?”', '“Is the client happy?”', '“What would success look like for you?”', '“Can you do it by Friday?”'],
        a: 2,
        why: 'Open questions usually start with “what” or “how” and cannot be answered with yes or no.'
      },
      {
        q: '“Shouldn’t you just ask your manager for more time?” What kind of question is this?',
        o: ['Open', 'Leading: it hides your own advice', 'A scaling question', 'A good “what else?” question'],
        a: 1,
        why: 'It suggests the answer. If you have an idea, offer it openly as an option, or ask “What options do you see?”.'
      },
      {
        q: 'Why do many coaches avoid “<b>Why</b> did you…?”',
        o: [
          'It is too short',
          'It can sound like blame, so people defend instead of think',
          'It always gets a yes/no answer',
          'It is a stacked question'
        ],
        a: 1,
        why: '“What got in the way?” asks for the same facts but keeps the focus on the situation, not on the person.'
      },
      {
        q: 'You ask a good question and the person goes quiet. What should you do?',
        o: [
          'Ask another question right away',
          'Answer it for them to save time',
          'Wait. Count to five and let them think',
          'Change the subject'
        ],
        a: 2,
        why: 'Silence often means thinking. Filling it takes the thinking back from them.'
      }
    ],
    tryit: {
      task: '<b>Upgrade these questions.</b> Rewrite each as one short, open question: (1) “Did the meeting go well?” (2) “Why didn’t you tell me earlier?” (3) “Have you thought about using a checklist?” (4) “What went wrong, who was involved, and what will you change?”',
      hint: 'Start with “what” or “how”. Remove your own idea. Replace “why” with “what got in the way”. Ask one thing at a time.',
      solution: '# Model answer\n1. “How did the meeting go for you?”\n2. “What made it hard to raise it earlier?”\n3. “What options do you see?”\n   (then, if you want: “Can I offer one idea?”)\n4. “What matters most to look at first?”',
      lang: 'notes'
    }
  }
});
