/* User Research track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Numbers match the lessons' data. People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'japan-research': {
    quiz: [
      { q: 'Which screener question is best for a grocery-delivery study?',
        o: ['Are you a manager?', 'Do you like shopping?', 'Have you ordered groceries online in the last 30 days?', 'Would you try a new app?'], a: 2,
        why: 'It screens by recent behaviour. Job titles and opinions do not tell you whether someone has the habit you are studying.' },
      { q: 'P5 says “大丈夫です” but needed 3 retries and a hint. What is the finding?',
        o: ['The task is fine: the participant said so', 'The task caused real trouble; the comment is politeness', 'The participant was not paying attention', 'The test is invalid'], a: 1,
        why: 'Observed behaviour is the evidence. Politeness often softens criticism, so report the struggle.' },
      { q: 'Why can a group session find fewer issues in Japan?',
        o: ['Groups are always shorter', 'People often follow the most senior voice and avoid disagreeing', 'Recording is not allowed in groups', 'Groups cost less'], a: 1,
        why: 'Status and harmony shape what people say in a group. One-to-one sessions found 4 issues here, the group only 1.' },
      { q: 'Which question makes criticism easier for a polite participant?',
        o: ['Don’t you think this is hard?', 'Is this good?', 'Where would a friend get stuck here?', 'Do you like it, yes or no?'], a: 2,
        why: 'Asking about a third person lets people point out problems without seeming rude to the team.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A European travel app wants to test its booking flow with Japanese users in Tokyo next month. Give five changes you would make to their usual research plan.',
      hint: 'Think about recruiting, payment, script language, session format, devices and how you read the answers.',
      solution: '1. Recruit through a local agency or panel; screen by recent travel bookings on a phone.\n2. State the 謝礼 (thank-you payment) and the session length in the invitation.\n3. Write the moderator script in polite Japanese (丁寧語), not a word-for-word translation.\n4. Run one-to-one sessions, not groups; test on phones first.\n5. Judge by behaviour (retries, pauses, task success) and ask indirect questions (“Where would a friend get stuck?”).',
      lang: 'notes'
    }
  },
  'research-plan': {
    quiz: [
      { q: 'What should you clarify <b>first</b> with the client?',
        o: ['The colour of the report', 'The decision the research must support', 'How many slides they want', 'Which tool to record with'], a: 1,
        why: 'Fix or rebuild? The decision decides the research questions, the method and the timeline.' },
      { q: 'Why does recruiting start on day 1?',
        o: ['Because it is the easiest task', 'Because participants need notice before sessions on day 4', 'Because analytics needs participants', 'It should start after synthesis'], a: 1,
        why: 'Recruiting takes time. Starting it in parallel with the analytics review keeps sessions on days 4–6.' },
      { q: 'You need 6 sessions. How many people do you book in this plan?',
        o: ['6', '7', '8', '12'], a: 2,
        why: 'Book 8: two cancel, and you still have 6 sessions.' },
      { q: 'What is the buffer day for?',
        o: ['Extra sessions just for fun', 'Cancellations, delays and surprises', 'Writing the screener', 'A team holiday'], a: 1,
        why: 'Something always slips. One spare day protects the readout date.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A city bank asks why older customers stop using its new app, and wants an answer in three weeks (15 working days). Write the one-page plan: decision, three research questions, method, participants and a day plan.',
      hint: 'Decision first. Then analytics → recruiting in parallel → sessions → synthesis → readout, with a buffer.',
      solution: 'Decision: simplify the current app for older customers, or offer a separate “easy mode”?\nQuestions: where do older customers stop? why there? which changes would keep them?\nMethod: analytics (days 1–2), 6–8 one-to-one sessions at branches or by video (days 5–9), synthesis (10–12), readout (13), buffer (14–15).\nParticipants: customers aged 65+ who used the app and stopped in the last 3 months; book 10 for 8 seats; recruiting days 1–4.\nRisks: no-shows, accessibility needs; sign-off on day 1.',
      lang: 'notes'
    }
  },
  'findings-decisions': {
    quiz: [
      { q: 'F2 has severity 2 and reach 70%. What is its score?',
        o: ['72', '90', '140', '35'], a: 2,
        why: 'Score = severity × reach = 2 × 70 = 140, the highest of the five findings.' },
      { q: 'F1 scores 120 but needs a lot of work. Where does it go?',
        o: ['Fix now', 'Plan it', 'Backlog', 'Ignore it'], a: 1,
        why: 'It is above the 70 cut-off but high effort, so it is planned rather than squeezed into this sprint.' },
      { q: 'What makes a good readout?',
        o: ['Every note from every session', 'The top findings, each with one clip or quote and a clear recommendation', 'Only charts, no recommendations', 'A long methods section first'], a: 1,
        why: 'Short, evidence-backed and actionable. Detail can live in the repository.' },
      { q: 'After the release, why measure abandoned claims again?',
        o: ['To fill the dashboard', 'To learn whether the change worked (here 31% → 22%)', 'Because the client asked for a chart', 'It is not needed'], a: 1,
        why: 'Closing the loop shows the impact of the research and tells you whether to keep going.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Score and sort these findings with severity × reach and a cut-off of 70: A “Cannot reset password on Android” (3, 15%), B “Search results feel slow” (2, 60%), C “Logo too big” (1, 90%), D “Checkout button below the fold on small phones” (3, 35%, low effort). Then say what you fix now.',
      hint: 'Multiply, sort, apply the cut-off, then look at effort.',
      solution: 'A = 45, B = 120, C = 90, D = 105. Sorted: B 120, D 105, C 90, A 45.\nAbove 70: B, D, C. Fix now: D (low effort, blocker for some users). Plan B (performance work). C is cheap, so it can go in too, but check that the reach really hurts users. A is below the cut-off, but it is a blocker; watch it and fix it if support tickets grow.',
      lang: 'notes'
    }
  }
});
