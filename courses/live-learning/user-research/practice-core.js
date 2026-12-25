/* User Research track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons' data. People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'why-research': {
    quiz: [
      { q: 'Kumo Kitchen tested five assumptions with five parents. How many turned out <b>wrong</b>?',
        o: ['None: the team knew its users', 'One', 'Two', 'All five'], a: 2,
        why: '“They plan meals a week ahead” and “Price matters more than time” each got only 1 of 5 votes. Two holds, two fails, one unclear.' },
      { q: 'Which assumption should you test <b>first</b>?',
        o: ['The one that would sink the idea if it were wrong', 'The easiest one to test', 'The one the boss likes most', 'The one with the most data already'], a: 0,
        why: 'Test the riskiest assumption first. If it fails, everything built on it is wasted, so checking it early saves the most.' },
      { q: 'In the team’s estimate, fixing a wrong guess took 4 hours on a sketch and 120 hours after launch. What is the lesson?',
        o: ['Never launch anything', 'Sketches are always wrong', 'Changes are cheapest early, so check guesses before building', 'Hire more developers to fix bugs faster'], a: 2,
        why: 'The later a wrong guess is found, the more work it costs (here 30 times more). Research moves the discovery earlier.' },
      { q: 'Which of these <b>is</b> user research?',
        o: ['Asking users to draw the screens they want', 'Watching parents try to order dinner on the app', 'A one-off survey before the project starts, then never again', 'Reading the team’s own opinions in a meeting'], a: 1,
        why: 'Research observes and learns from real users. Users are not designers, and research should continue as you build.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team wants to build a “share a shopping list with family” feature in a grocery app. List three assumptions behind it, mark the riskiest, and write how you would test it this week.',
      hint: 'Ask: who is the user, what problem do they have, and how do they solve it today? The riskiest is the one that would kill the idea if false.',
      solution: 'Assumptions: (1) Families shop for one household together. (2) Today they share lists in a messy way (photos, chat). (3) They would open our app instead of a chat app.\nRiskiest: (3), because if they keep using chat, the feature is unused.\nTest: five 30-minute interviews with parents who shopped this week: “Tell me about the last time you made a shopping list with someone. What did you use? What went wrong?”',
      lang: 'notes'
    }
  },
  'methods-map': {
    quiz: [
      { q: '“Why do people quit our sign-up form?” Which method fits best?',
        o: ['A survey of all customers', 'A usability test: watch a few people try the form', 'An A/B test of two button colours', 'Counting page views'], a: 1,
        why: 'It is a why question about behaviour: watch people try it. Analytics can show where they quit, but not why.' },
      { q: 'Which method sits in the <b>say + how many</b> corner?',
        o: ['Interviews', 'Usability tests', 'Analytics', 'Surveys'], a: 3,
        why: 'Surveys ask many people for their opinions: attitudinal (say) and quantitative (how many).' },
      { q: 'In the trial, 70% said they would cook weekly but 22% did. What does this show?',
        o: ['The survey was too short', 'The say–do gap: stated intentions are a weak forecast', 'Users lie on purpose', 'Weekly cooking is impossible'], a: 1,
        why: 'People sincerely predict their behaviour badly. Prefer what they did over what they say they will do.' },
      { q: '“How many users switched on dark mode last month?” What should you do?',
        o: ['Run 10 interviews', 'Ask in a survey', 'Look it up in product analytics', 'Run a usability test'], a: 2,
        why: 'It is a how-many question about behaviour, and the data already exists. Counting is faster and more accurate than asking.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> For each question, pick a corner (say/do, why/how many) and a method: (1) “Do customers trust our delivery times?” (2) “Which of our 3 home pages gets more orders?” (3) “How do nurses plan a night shift today?”',
      hint: 'First decide: opinion or behaviour? Then: do you need reasons or a number?',
      solution: '(1) Say + why first: interviews to learn what “trust” means to them; then a short survey to measure how many feel it (say + how many).\n(2) Do + how many: an A/B test that measures orders.\n(3) Do + why: watch or interview nurses about the last shift they planned (contextual inquiry).',
      lang: 'notes'
    }
  },
  'good-questions': {
    quiz: [
      { q: 'Which question is <b>leading</b>?',
        o: ['What do you think of this page?', 'Don’t you love the new design?', 'Walk me through your last order.', 'What happened next?'], a: 1,
        why: '“Don’t you love…” tells the person which answer you want. Polite people agree.' },
      { q: 'Why is “Would you pay ¥500 a month?” weak?',
        o: ['The price is too low', 'It asks for a guess about the future, and people tend to say a polite yes', 'It is too open', 'It is about the past'], a: 1,
        why: 'Future guesses are unreliable. Ask what they pay for today and what they did the last time they had the problem.' },
      { q: 'Which is the best <b>open</b> question?',
        o: ['Do you cook on weekdays?', 'Is cooking hard?', 'Walk me through last Wednesday’s dinner.', 'Do you like our app and our prices?'], a: 2,
        why: 'It cannot be answered with yes or no and asks about a real past event. The last option is also double-barrelled.' },
      { q: 'A participant gives a short answer and stops. What is a good next move?',
        o: ['Move quickly to the next question', 'Suggest an answer to help them', 'Wait a few seconds, then ask “Can you show me?”', 'Explain how the feature is meant to work'], a: 2,
        why: 'Silence and a probe invite more detail. Suggesting answers or explaining the design biases what you hear.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rewrite these three questions for an interview about a parking app: (1) “Wouldn’t a reservation feature be useful?” (2) “Would you use the app every day?” (3) “Is finding parking hard and expensive?”',
      hint: 'Make each one neutral, about the past, open, and about one thing.',
      solution: '(1) “Tell me about the last time you needed to park somewhere new. How did you find a spot?”\n(2) “How did you get to work last week? Walk me through one day.”\n(3) Split it: “What was hard about parking last time?” and later “What did you pay, and how did you feel about it?”',
      lang: 'notes'
    }
  }
});
