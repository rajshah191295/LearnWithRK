/* Interview Prep track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lesson data. People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hiring-loop': {
    quiz: [
      { q: 'Hoshi Robotics had 200 applicants and 2 offers. What share reached an offer?',
        o: ['10%', '1%', '2%', '0.1%'], a: 1,
        why: '2 ÷ 200 = 0.01 = 1%. Most people stop at an early stage, so one “no” says little about you.' },
      { q: 'What does a <b>recruiter call</b> usually check?',
        o: ['Your coding speed', 'Your system design depth', 'Motivation, fit, salary range and timing', 'Nothing: it is only small talk'], a: 2,
        why: 'It is a real stage. A poor answer on motivation or salary range can end the process before any technical round.' },
      { q: 'What happens in a typical <b>debrief</b>?',
        o: ['Interviewers share written notes and decide hire / no hire', 'The candidate presents again', 'HR picks the friendliest candidate', 'The first interviewer decides alone'], a: 0,
        why: 'Notes are written first so one strong opinion does not sway the others; then they compare evidence.' },
      { q: 'Which way of preparing fits the lesson best?',
        o: ['Solve as many problems as possible and hope', 'Ask what each round covers and prepare for each one', 'Only prepare for the final interview', 'Skip preparation for the recruiter call'], a: 1,
        why: 'Each stage tests something different, so preparing per stage uses your time where it counts.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A recruiter at a fictional company, Mizuiro Pay, invites you to “the process”. Write the three questions you will ask to plan your preparation.',
      hint: 'Think about the number of rounds, what each one covers, and timing.',
      solution: '1. How many rounds are there, and in what order?\n2. What does each round cover (coding, system design, behavioural), and in what language?\n3. How long is each round, and when can I expect to hear back?',
      lang: 'notes',
      checks: [
        { has: /round|stage|step|回|段階/i, msg: 'Ask about the rounds or stages.' },
        { has: /cover|focus|test|topic|内容|何を見/i, msg: 'Ask what each round covers.' },
        { has: /long|when|time|timeline|hear back|時間|いつ|連絡/i, msg: 'Ask about timing.' }
      ]
    }
  },
  'star-stories': {
    quiz: [
      { q: 'In a 105-second STAR answer, about how long should the <b>Action</b> take?',
        o: ['About 15 seconds', 'About 60 seconds', 'About 90 seconds', 'It does not matter'], a: 1,
        why: 'Action is the core: at least half the time. In the lesson it is 60 of 105 seconds (57%).' },
      { q: 'Why say “I” rather than “we” in the Action part?',
        o: ['It sounds more confident', 'Interviewers dislike teamwork', 'So the interviewer can see and credit your own part', '“We” is grammatically wrong'], a: 2,
        why: 'They hire you, not your team. Give others credit, but make your own decisions and actions clear.' },
      { q: 'Which <b>Result</b> is strongest?',
        o: ['“It went well.”', '“The team was happy.”', '“We finished.”', '“Errors fell under 0.5% within 10 minutes, and we added an alert.”'], a: 3,
        why: 'A number plus a lasting change shows impact and learning.' },
      { q: 'What was wrong with Ren’s first try?',
        o: ['It was too short', 'It spent 70 of 110 seconds on background, so the action never came through', 'It used numbers', 'It used the STAR order'], a: 1,
        why: 'The answer was the right length but the wrong shape: long setup, little action, no result.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a STAR outline (four short lines) for “Tell me about a time you improved something at work.” Use a real or invented example.',
      hint: 'One line each: S, T, A (the longest, with “I”), R (with a number).',
      solution: 'S: Our weekly report took a full day to build by hand.\nT: I owned the report and wanted to cut the time.\nA: I wrote a script to pull the data, checked it against two old reports, and showed the team how to run it.\nR: Build time fell from 8 hours to 30 minutes; the team now uses it every week.',
      lang: 'notes',
      checks: [
        { has: /S:|Situation/i, msg: 'Add the Situation line.' },
        { has: /T:|Task/i, msg: 'Add the Task line.' },
        { has: /A:|Action/i, msg: 'Add the Action line.' },
        { has: /R:|Result/i, msg: 'Add the Result line.' },
        { has: /\d/, msg: 'Put a number in the result.' }
      ]
    }
  },
  'solve-out-loud': {
    quiz: [
      { q: 'What should you do in the first minutes of a coding interview?',
        o: ['Start typing at once to save time', 'Clarify inputs, edge cases and output, then work a small example', 'Ask for the answer', 'Explain your CV again'], a: 1,
        why: 'Clarifying avoids solving the wrong problem, and a small example makes sure you both agree.' },
      { q: 'For [12, 7, 30, 18] and target 25, which positions does the hash-map walk return?',
        o: ['(0, 1)', '(1, 3)', '(2, 3)', '(0, 3)'], a: 1,
        why: '7 is at position 1 and 18 at position 3; at 18 we need 7, which we have already seen at [1].' },
      { q: 'Why mention the brute force first?',
        o: ['It shows you can solve it, and gives a baseline to improve', 'It is always the final answer', 'Interviewers want slow code', 'It avoids talking about Big-O'], a: 0,
        why: 'A correct slow solution earns credit and makes the better idea easier to explain.' },
      { q: 'What is the time cost of the hash-map solution?',
        o: ['O(n²)', 'O(log n)', 'O(n)', 'O(1)'], a: 2,
        why: 'One pass over n items, each lookup about constant time on average: O(n) time, O(n) extra memory.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The problem: “Return the first order ID that appears twice.” Write what you would say in the clarify step and your plan, before any code.',
      hint: 'Ask about empty input and what to return if no ID repeats; then brute force, then a hash set.',
      solution: 'Clarify: Can the list be empty? What should I return if nothing repeats, for example None? Are IDs strings or numbers?\nPlan: Brute force compares every pair, O(n²). Better: walk once and keep a set of seen IDs; the first ID already in the set is the answer. O(n) time, O(n) memory.\nTest: [3, 1, 3] → 3, [] → None, [1, 2] → None.',
      lang: 'notes',
      checks: [
        { has: /empty|no repeat|nothing repeats|None|null|空/i, msg: 'Clarify an edge case (empty list or no repeat).' },
        { has: /set|hash|セット|ハッシュ/i, msg: 'Use a hash set or map in the plan.' },
        { has: /O\(n\)/, msg: 'State the time cost.' }
      ]
    }
  }
});
