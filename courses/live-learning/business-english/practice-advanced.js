/* English for Japanese Speakers track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * All sentences are original; names and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'be-review': {
    quiz: [
      { q: 'Which comment is clear and kind?', o: ['Wrong. Why did you do this?', 'This is bad code.', 'issue: this loop skips the last item. Could we use <code>for item in items:</code>?', 'Fix it.'], a: 2,
        why: 'A label, <b>what is wrong</b>, and a <b>suggestion as a question</b>. It talks about the code, not the person.' },
      { q: 'What does <b>nit</b> mean in a review?', o: ['A small, optional point', 'A serious bug', 'A security problem', 'Approval'], a: 0,
        why: 'A nit is a small point, like a name or a typo. It does not block the merge.' },
      { q: 'A review has 1 blocking issue, 1 nit, 1 question and 1 praise. What is the verdict?', o: ['Approve', 'Comment only', 'Close the PR', 'Request changes'], a: 3,
        why: 'Any <b>blocking</b> issue means request changes. The nit and the question alone would not block.' },
      { q: 'What does <b>PTAL</b> mean?', o: ['Pull the actual log', 'Please take a look', 'Passed the automated linter', 'Pending tests and logs'], a: 1,
        why: 'PTAL = <b>please take a look</b>, often written after you update a PR. LGTM = looks good to me.' }
    ],
    tryit: {
      task: '<b>Rewrite the review.</b> Your draft comments on a teammate’s PR: (1) “Why no error handling?” (2) “Bad name.” (3) “This is slow.” (the function reads the whole table for each user). Rewrite each with a label, what and why, and a suggestion.',
      hint: 'Use labels like issue, suggestion, nit or question. Say what could go wrong. Turn your idea into “Could we …?”.',
      solution: [
        '# Model answer',
        '1. question: what happens if the API times out?',
        '   Could we catch the error and show a message?',
        '2. nit: maybe user_count instead of n?',
        '   Not blocking.',
        '3. issue (blocking): this reads the whole table',
        '   for each user, so it gets slow as users grow.',
        '   Could we load the table once before the loop?'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'be-no': {
    quiz: [
      { q: 'A US client hears “That might be a little difficult.” What do they often understand?', o: ['A clear no', 'Hard, but possible: they will try', 'They are angry', 'They need more money'], a: 1,
        why: 'In Japanese it is a soft no, but many English speakers hear <b>“hard, but possible”</b>.' },
      { q: 'What are the four parts of a clear, kind no?', o: ['Sorry, sorry, sorry, maybe', 'Yes, but, maybe, later', 'No, reason, options, question', 'Reason, reason, reason, no'], a: 2,
        why: '<b>No</b> + a short <b>reason</b> + <b>options</b> + a <b>question</b> lets the other person decide.' },
      { q: 'The March release has 38 of 40 points planned. Dark mode is 8 points. If you swap out the 8-point export feature, what is the new total?', o: ['38', '46', '30', '40'], a: 0,
        why: '38 − 8 + 8 = <b>38</b>, so March still fits in 40.' },
      { q: 'Which sentence is a polite but clear no?', o: ['We will consider it.', 'It is a little difficult.', 'Maybe we can try.', 'I’m afraid we can’t add it to the March release.'], a: 3,
        why: '<b>I’m afraid</b> makes it polite, and the message is still clearly no.' }
    ],
    tryit: {
      task: '<b>Say no clearly.</b> A client asks: “Can you translate the whole app into French by the end of this month?” Your team can do the menus this month (about 200 strings) but not the help pages (about 2,000 strings). Write your reply.',
      hint: 'No, reason (with the numbers), options, question. Keep it short and friendly.',
      solution: [
        '# Model answer',
        'I’m afraid we can’t translate the whole app by the',
        'end of this month. The help pages alone have about',
        '2,000 strings.',
        'We can do the menus (about 200 strings) this month,',
        'and the help pages next month. Or we can start with',
        'the five most-used help pages.',
        'Which option works better for you?'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'be-clarify': {
    quiz: [
      { q: 'A UK partner writes 03/04/2027. Which date do they most likely mean?', o: ['4 March 2027', '3 April 2027', '2027 March 4', 'It is not a date'], a: 1,
        why: 'The UK and most of Europe write the <b>day first</b>: 3 April. In the US, 03/04 is March 4.' },
      { q: 'A call is at 10:00 JST on Tuesday 12 January. What time is it in New York (EST, UTC−5)?', o: ['20:00 on Tuesday', '01:00 on Tuesday', '20:00 on Monday', '10:00 on Monday'], a: 2,
        why: '10:00 JST = 01:00 UTC on Tuesday; minus 5 hours = <b>20:00 on Monday</b>.' },
      { q: 'How do you say 3,500万円 in English?', o: ['35 million yen', '3,500 man yen', '35 thousand yen', '350 million yen'], a: 0,
        why: '3,500 × 10,000 = 35,000,000 = <b>35 million</b> yen. Japanese groups by four digits, English by three.' },
      { q: 'Which way of writing a date can nobody misread?', o: ['03/04/27', '3.4.27', '4/3', '4 March 2027'], a: 3,
        why: 'Write the month as a word (<b>4 March 2027</b>) or use ISO 8601 (2027-03-04).' }
    ],
    tryit: {
      task: '<b>Fix the invite.</b> Rewrite this message for a team in Tokyo, London and New York so nobody can misread it: “Kick-off on 02/03 at 9:00. Budget is 1億2千万円.” The kick-off is 9:00 in Tokyo on Wednesday, 3 February 2027.',
      hint: 'Name the month, write the time with its zone and UTC, and convert 1億2千万 using 1億 = 100 million.',
      solution: [
        '# Model answer',
        'Kick-off: Wednesday, 3 February 2027,',
        '09:00 JST (00:00 UTC).',
        'London: 00:00 Wed 3 Feb (GMT).',
        'New York: 19:00 Tue 2 Feb (EST).',
        'Budget: 120 million yen (1億2千万円).',
        'Just to confirm: does this time work for everyone?'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
