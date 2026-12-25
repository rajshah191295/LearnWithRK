/* English Writing for Engineers track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons (core.js). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ewr-reader-first': {
    quiz: [
      { q: 'What does <b>BLUF</b> ask you to put in the first sentence?', o: ['A friendly greeting and some context', 'The ask or the conclusion', 'The full timeline of what you tried', 'A link to the ticket'], a: 1,
        why: 'Bottom line up front: the reader learns what to do or what you concluded first. Context and links still come, but after.' },
      { q: 'In the lesson, the ask moved from sentence <b>5</b> to sentence <b>1</b>, and the word count went from 49 to 37. What was the main gain?', o: ['The message became more polite', 'It used simpler grammar', 'The reader can act after one sentence', 'It no longer needs a ticket link'], a: 2,
        why: 'Shorter is nice, but the real gain is position: a reader who stops after the first line still knows the ask and the deadline.' },
      { q: 'Which opening line follows the lesson best?', o: ['Hi team, hope you are well!', 'So yesterday I was looking at the logs and…', 'Quick update on a few things.', 'Could you approve the DB upgrade by 16:00 JST today?'], a: 3,
        why: 'It states the ask, the object and the deadline with a time zone. The others make the reader keep reading to find the point.' },
      { q: 'What is the <b>second</b> part of the Ask → Why → Details shape?', o: ['Why it matters, ideally with a number', 'Every step you tried, in order', 'An apology for the trouble', 'A list of everyone involved'], a: 0,
        why: 'After the ask, one line of why (e.g. “2.4% of payments fail”) helps the reader decide. Details and history come last.' }
    ],
    tryit: {
      task: '<b>Rewrite for a busy lead.</b> “Hi Mei, this morning I was testing the new search page and I noticed that on mobile the filters sometimes do not load. I checked with Ken and he thinks it is the CDN cache. We could purge it but that needs your OK. Can you approve a cache purge before the 15:00 JST launch?” Put the ask first, then why, then details, in at most three sentences.',
      hint: 'Your first sentence starts with “Mei, could you approve…” and has the deadline. The second gives the impact. The third gives the evidence.',
      solution: [
        'Mei, could you approve a CDN cache purge before the 15:00 JST launch?',
        'On mobile, the search filters sometimes fail to load, and Ken traced it to stale cached files.',
        'The purge takes a few minutes and has no user impact; notes are in the ticket.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ewr-plain-words': {
    quiz: [
      { q: 'What is the plain version of <b>“due to the fact that”</b>?', o: ['because', 'owing to the reason', 'as a result of the fact', 'in view of'], a: 0,
        why: '“Because” does the same job in one word. The others are just different padding.' },
      { q: 'The lesson’s five swaps saved <b>14</b> words from a <b>37</b>-word sentence. How many words were left before the split?', o: ['21', '22', '23', '27'], a: 2,
        why: '37 − 14 = 23. Splitting at “and” then removed one more word, giving 22 words in two sentences.' },
      { q: 'Which sentence is in the <b>active voice</b>?', o: ['The cache was cleared.', 'The release was delayed by the outage.', 'Mistakes were made.', 'Ken cleared the cache at 09:10 JST.'], a: 3,
        why: 'The subject (Ken) does the action. The others hide or move the actor, so the reader cannot tell who did it.' },
      { q: 'When is the passive voice a fine choice?', o: ['When you want to avoid responsibility', 'When the actor is unknown or does not matter', 'Always in technical writing', 'Never: it is always wrong'], a: 1,
        why: '“Backups are encrypted at rest” is fine: who encrypts does not matter to the reader. Hiding who must act is the problem.' }
    ],
    tryit: {
      task: '<b>Cut the padding.</b> Rewrite: “At this point in time, it is necessary for us to make a decision with regard to the migration, and due to the fact that the vendor is able to support only one version, we should utilize version 3.” Aim for two short sentences.',
      hint: 'Swap: at this point in time → now; it is necessary for us to → we must; make a decision with regard to → decide on; due to the fact that → because; is able to → can; utilize → use.',
      solution: 'We must decide on the migration now. Because the vendor can support only one version, we should use version 3.',
      lang: 'notes'
    }
  },
  'ewr-commit-messages': {
    quiz: [
      { q: 'Which subject line follows the conventions in the lesson?', o: ['Fixed login bug.', 'login', 'Escape special characters in login password check', 'This commit fixes a problem where some users could not log in to the site'], a: 2,
        why: 'Imperative mood, about 50 characters (49 here), says the change, no period. The first is past tense with a period; the last is far too long.' },
      { q: 'What does the <b>“If applied, this commit will …”</b> test check?', o: ['That the subject is in the imperative mood', 'That tests pass', 'That the ticket is linked', 'That the body is wrapped at 72'], a: 0,
        why: 'A good subject completes the sentence: “If applied, this commit will <i>add retry limit</i>.” “Added” or “Adds” do not fit.' },
      { q: 'What belongs in the <b>body</b> of a commit message?', o: ['A list of every file changed', 'Why the change was needed and what it does', 'The author’s name and date', 'The full diff'], a: 1,
        why: 'git already records files, author and date. The body explains what broke, why, and how the fix works.' },
      { q: 'What must separate the subject from the body?', o: ['A dash', 'A period at the end of the subject', 'Nothing', 'A blank line'], a: 3,
        why: 'Git tools treat the first line as the subject and expect a blank line before the body; without it, the lines can run together.' }
    ],
    tryit: {
      task: '<b>Rewrite this commit.</b> Subject: “updated the code so now the export doesnt crash anymore when there are more than 10000 rows (was memory issue)”. Write a subject of about 50 characters or less in the imperative mood, a blank line, and a short body that says why. The ticket is TCK-4021.',
      hint: 'Start with a verb such as “Stream” or “Fix”. Put the cause (loading all rows into memory) and the effect in the body.',
      solution: [
        'Stream CSV export rows instead of loading all',
        '',
        'Exports over 10,000 rows crashed with an out-of-memory',
        'error because every row was loaded before writing.',
        'Write rows in batches of 500 so memory stays flat.',
        '',
        'Fixes: TCK-4021'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
