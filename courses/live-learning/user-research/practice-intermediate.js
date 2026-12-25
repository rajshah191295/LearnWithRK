/* User Research track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons' data. People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'interviews': {
    quiz: [
      { q: 'In the 45-minute plan, which part gets the most time?',
        o: ['Welcome and consent', 'The main story of the last time it happened', 'Warm-up', 'Wrap-up'], a: 1,
        why: 'The main story gets 20 of the 45 minutes: a real, recent event told step by step is where the evidence is.' },
      { q: 'Roughly how much of the time should the participant talk?',
        o: ['About 20%', 'About 50%', 'About 80%', '100%: the moderator never speaks'], a: 2,
        why: 'Around 80/20. The moderator asks short open questions and probes; if you talk more, you are pitching.' },
      { q: 'Which is a good <b>note</b>?',
        o: ['She hates our prices', 'He is not a tech person', 'Scrolled past the price twice, then asked “Is delivery extra?”', 'The design is confusing for old people'], a: 2,
        why: 'Notes record what people did and said. The others are interpretations that can be wrong.' },
      { q: 'What belongs in <b>consent</b> at the start?',
        o: ['What is recorded, who sees it, and that they can stop at any time', 'A promise that the feature will be built', 'The product roadmap', 'The answers you hope to hear'], a: 0,
        why: 'Informed consent: the purpose, what is recorded, how the data is used and kept, and the right to stop.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Draft a 30-minute discussion guide for interviewing office workers about how they book meeting rooms. Give the five parts with minutes, and two prompts for the main story.',
      hint: 'Keep the five parts and scale the minutes. The main story should be the biggest block and about a real, recent booking.',
      solution: '1. Welcome and consent (3 min)\n2. Warm-up: role, a normal workday (3 min)\n3. Main story (14 min): “Tell me about the last meeting room you booked.” “What happened next? What went wrong?”\n4. Deep dive (7 min): “Can you show me how you did it on your laptop?”\n5. Wrap-up (3 min): “Anything we didn’t ask that we should have?” Total: 30 min.',
      lang: 'notes'
    }
  },
  'usability-test': {
    quiz: [
      { q: 'Which is the best usability <b>task</b>?',
        o: ['Click Settings, then Pause plan', 'Do you like the Settings page?', 'You are away next week. Stop next week’s delivery.', 'Find the Pause button in the menu'], a: 2,
        why: 'It is a realistic goal in the user’s words and does not name the UI path. The others give the answer away or ask for opinions.' },
      { q: 'Task 3 was finished alone by 1 of 5 participants. What is its success rate?',
        o: ['5%', '20%', '50%', '80%'], a: 1,
        why: '1 ÷ 5 = 20%. In the lesson, T1 was 100% and T2 60%, so T3 is where to look first.' },
      { q: 'With about 31% of issues found per user, roughly what share do 5 users find?',
        o: ['About 31%', 'About 50%', 'About 84%', '100%'], a: 2,
        why: '1 − (1 − 0.31)<sup>5</sup> ≈ 0.84. It is an average for one user group, which is why small repeated rounds work well.' },
      { q: 'A participant is stuck and asks “Where is it?”. What do you say?',
        o: ['“Under Settings.”', '“What would you do if I were not here?”', '“Let’s skip this one, it’s hard.”', '“Most people find it quickly.”'], a: 1,
        why: 'Hand it back neutrally to keep the evidence. Giving hints too early hides the problem; comparing them to others adds pressure.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have one week to test a new train-ticket app checkout. Plan the round: who, how many, three tasks, and what you measure.',
      hint: 'Five people from one user group, goals not clicks, and decide in advance what counts as success.',
      solution: 'Who: 5 people who bought a train ticket on a phone in the last month.\nTasks: (1) Buy a one-way ticket to Osaka for tomorrow morning. (2) Change it to the afternoon. (3) Find the receipt for your expense report.\nMeasure: success alone / with help / gave up, time on task, issues with severity.\nThen fix the top issues and run a second round of 5.',
      lang: 'notes'
    }
  },
  'surveys': {
    quiz: [
      { q: 'What is wrong with “Is the app fast and easy to use?”',
        o: ['It is too short', 'It asks two things, so the answer cannot be read', 'It should use a 10-point scale', 'Nothing'], a: 1,
        why: 'It is double-barrelled. Split it into one question about speed and one about ease.' },
      { q: '2,000 people were invited and 400 replied. What is the response rate?',
        o: ['2%', '5%', '20%', '40%'], a: 2,
        why: '400 ÷ 2,000 = 20%.' },
      { q: 'With 400 random replies, the 95% margin of error (worst case) is about ±4.9 points. How many replies halve it?',
        o: ['800', '1,200', '1,600', '4,000'], a: 2,
        why: 'The margin shrinks with √n, so halving it needs 4 times the sample: 1,600 gives about ±2.5.' },
      { q: 'Which risk does the margin of error <b>not</b> cover?',
        o: ['Random sampling error', 'Non-response bias: the people who replied differ from those who did not', 'The 95% confidence level', 'The sample size'], a: 1,
        why: 'The margin only describes random sampling error. If mostly very happy and very angry people reply, the result is biased whatever n is.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Fix this survey question for a gym app: “How much do you love our new classes and trainers?” (options: Love it / Like it / OK). Then say how you would check who replied.',
      hint: 'Remove the leading word, split the two topics, balance the scale, and compare the repliers with all members.',
      solution: 'Q1: “How satisfied are you with the new classes?” Q2: “How satisfied are you with the trainers?” Scale: very dissatisfied, dissatisfied, neutral, satisfied, very satisfied.\nWho replied: compare repliers with all members by visit frequency and membership length; if heavy users dominate, report that or weight the results.',
      lang: 'notes'
    }
  }
});
