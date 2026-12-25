/* English for Japanese Speakers track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * All sentences are original; names and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'be-incident': {
    quiz: [
      { q: 'What belongs in the first incident update, even if the cause is unknown?', o: ['A guess at the cause', 'Status, impact, what you are doing, and the next update time', 'A long apology only', 'Nothing until the cause is found'], a: 1,
        why: 'Post early: <b>status, impact, action, next update</b>. The client needs facts to plan.' },
      { q: 'Errors started at 14:05 JST. What do you write for a client who reads UTC?', o: ['14:05 UTC', '23:05 UTC', '05:05 UTC', '09:05 UTC'], a: 2,
        why: 'JST is UTC+9, so 14:05 − 9 hours = <b>05:05 UTC</b>.' },
      { q: 'What does “Checkout <b>has been working</b> normally since 05:45 UTC” tell the reader?', o: ['It was fixed at 05:45 and is still working now.', 'It will work from 05:45.', 'It stopped at 05:45.', 'It worked only at 05:45.'], a: 0,
        why: 'The present perfect with <b>since</b> means it started then and is still true now.' },
      { q: 'In the lesson, errors ran from 14:05 to 14:45 JST. What impact do you report?', o: ['45 minutes', '5 minutes', '1 hour', '40 minutes'], a: 3,
        why: '14:45 − 14:05 = <b>40 minutes</b> (05:05 to 05:45 UTC).' }
    ],
    tryit: {
      task: '<b>Write the first update.</b> At 09:10 JST, about 30% of logins to a client’s app fail. You do not know why yet. The client is in London (GMT in winter). Write an update you could post now, with the next update in 30 minutes.',
      hint: 'Status, impact in numbers, what you are doing, next update time. Convert JST to UTC (minus 9 hours).',
      solution: [
        '# Model answer',
        'Investigating',
        'Since 00:10 UTC, about 30% of logins have been',
        'failing. We are investigating the cause.',
        'Next update by 00:45 UTC.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'be-offshore': {
    quiz: [
      { q: 'Why is “Make the search fast” a weak requirement?', o: ['It is too short.', 'It uses the word “search”.', 'Nobody can test “fast” without a number.', 'It should be in Japanese.'], a: 2,
        why: 'A requirement must be <b>testable</b>: under 0.5 seconds for 95% of requests can be tested; “fast” cannot.' },
      { q: 'In requirement documents, what does <b>SHOULD</b> mean?', o: ['Expected, unless there is a good reason not to', 'Absolutely required', 'Forbidden', 'Not important at all'], a: 0,
        why: 'As defined in RFC 2119: MUST = required, <b>SHOULD = expected unless there is a good reason</b>, MAY = optional.' },
      { q: 'Which is the best rewrite of “ASAP” for an offshore team?', o: ['As soon as you can, please.', 'Very urgent!!', 'Soon.', 'By Friday 15:00 JST (06:00 UTC).'], a: 3,
        why: 'A date, a time and a zone leave no room for guessing.' },
      { q: 'What is the role of “Given … when … then …”?', o: ['A greeting format', 'An acceptance test that says when the work is done', 'A meeting agenda', 'A way to say no'], a: 1,
        why: 'Given / When / Then describes a <b>test</b>: the situation, the action, and the expected result.' }
    ],
    tryit: {
      task: '<b>Rewrite the ticket.</b> “The export should be quick and the file should look nice, like Excel. Please do it ASAP.” Rewrite it as testable requirements with MUST / SHOULD / MAY, a deadline, and one acceptance test.',
      hint: 'Ask: how quick, for how many rows? What does “nice” mean (columns, format)? What does “like Excel” mean? Give a real date.',
      solution: [
        '# Model answer',
        'Export MUST finish in under 10 seconds',
        '  for 50,000 rows.',
        'The file SHOULD be .xlsx with a header row',
        '  and dates as YYYY-MM-DD.',
        'The export MAY keep the column widths.',
        'Deadline: Friday 15:00 JST (06:00 UTC).',
        'Given 50,000 orders, when I click Export,',
        '  then an .xlsx file downloads in under 10 s.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'be-present': {
    quiz: [
      { q: 'Which opening line is best for a global audience?', o: ['Sorry for my poor English.', 'Today I’ll show why we should move to the new API, in three points.', 'Um, so, let me start.', 'This presentation is not very good.'], a: 1,
        why: 'Open with the <b>message and the route</b>. An apology lowers trust before you start.' },
      { q: 'Which slide title says the message?', o: ['Cost', 'Cost overview', 'Some numbers', 'The new API cuts hosting cost by 30%'], a: 3,
        why: 'A <b>message title</b> is a full sentence with the point, so a busy reader gets it from the title alone.' },
      { q: 'Hosting cost falls from ¥1,200,000 to ¥840,000 a month. What is the cut?', o: ['30%', '36%', '70%', '24%'], a: 0,
        why: '(1,200,000 − 840,000) / 1,200,000 = 360,000 / 1,200,000 = <b>30%</b>.' },
      { q: 'You do not know the answer to a question in Q&A. What do you say?', o: ['Guess a number.', 'Say nothing.', 'I don’t have that figure with me. I’ll check and email you by Friday.', 'That’s not my job.'], a: 2,
        why: 'Say you do not know and <b>promise a follow-up with a day</b>. A wrong number is worse than a short wait.' }
    ],
    tryit: {
      task: '<b>Plan a 5-minute update.</b> You will tell overseas managers that the mobile app release moves from 1 March to 15 March because 2 of 10 payment tests fail. Write: an opening line, three signposts, one message title, a closing ask, and one Q&A answer for “Will this delay cost us money?” (you do not know yet).',
      hint: 'Open with the message. Use First / Moving on to / Finally / To sum up. Make the title a full sentence. In Q&A, promise a follow-up with a day.',
      solution: [
        '# Model answer',
        'Open: Today I’ll explain why the app release moves',
        '  to 15 March, in three points.',
        'First, the problem · Moving on to the fix ·',
        '  Finally, the new plan · To sum up, …',
        'Title: 2 of 10 payment tests still fail',
        'Ask: We’re asking you to approve 15 March today.',
        'Q&A: I don’t have that number yet. I’ll check',
        '  with finance and email you by Thursday.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
