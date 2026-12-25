/* English Writing for Engineers track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons (intermediate.js). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ewr-pr-description': {
    quiz: [
      { q: 'Which PR title is best?', o: ['Update', 'Fix stuff in webhook', 'Add retry limit to payment webhook (TCK-3150)', 'PR for the ticket'], a: 2,
        why: 'Verb + what + ticket. It reads well in lists, notifications and release notes.' },
      { q: 'A reviewer asks “How do we undo this if it goes wrong?”. Which section should have answered it?', o: ['Summary', 'Risk · rollback', 'Review guide', 'Why'], a: 1,
        why: 'Risk and rollback says what can break and how to undo it: here, revert the PR, with no data change.' },
      { q: 'Which <b>Testing</b> line is most useful?', o: ['Tested.', 'Works on my machine.', 'Should be fine.', '6 new unit tests; replayed 200 staging events: 0 duplicates, 0 lost.'], a: 3,
        why: 'It says what was run and the result, with numbers. The others make the reviewer ask again.' },
      { q: 'Why add a <b>review guide</b> line such as “Start with webhook/retry.py”?', o: ['It tells the reviewer where to start, saving their time', 'It is required by Git', 'It replaces the summary', 'It lists who should approve'], a: 0,
        why: 'In a large diff, knowing which file holds the core change (and which files are only tests) speeds up the review a lot.' }
    ],
    tryit: {
      task: '<b>Write a PR description.</b> You added rate limiting (100 requests per minute per API key) to the public search API, because one client sent 30,000 requests in a minute last Tuesday (TCK-3302). You added 4 unit tests and ran a load test on staging. Write a title and the five sections: Summary, Why, Testing, Risk · rollback, Review guide.',
      hint: 'Title: verb + what + ticket. Keep each section to one or two lines. In Risk, think about real clients that send many requests. In Review guide, name the main file.',
      solution: [
        'Title: Add per-key rate limit to search API (TCK-3302)',
        '',
        'Summary: Limit each API key to 100 requests per minute; extra requests get HTTP 429.',
        'Why: One client sent 30,000 requests in a minute last Tuesday and slowed search for everyone.',
        'Testing: 4 new unit tests; staging load test at 150 req/min per key: 429s from request 101, other keys unaffected.',
        'Risk · rollback: Heavy but legitimate clients may hit 429; the limit is a config value. Rollback: set the limit to 0 (off) or revert.',
        'Review guide: Start with api/ratelimit.py; the rest is config and tests.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ewr-bug-report': {
    quiz: [
      { q: 'Which bug title follows the formula <b>area: what fails when (condition)</b>?', o: ['Login broken!!!', 'Login: HTTP 500 when the email contains “+”', 'Please fix login ASAP', 'Bug in the system'], a: 1,
        why: 'It names the area, the failure and the exact condition, so the developer can start from the title alone.' },
      { q: 'In the lesson, the vague ticket created <b>3</b> questions. With about one day per round trip across time zones, how long before work starts?', o: ['A few hours', '1 day', '3 days', '1 week'], a: 2,
        why: '3 questions × about 1 day each = about 3 days, just to collect facts the reporter already had.' },
      { q: 'What is the difference between <b>severity</b> and <b>priority</b>?', o: ['They are the same thing', 'Severity is set by the reporter, priority by QA', 'Severity is about the cause, priority about the fix', 'Severity is how bad the impact is; priority is how soon it will be fixed'], a: 3,
        why: 'A typo on the home page is low severity but may be high priority. A rare crash in an old admin tool may be high severity but lower priority.' },
      { q: 'Which line is the best <b>evidence</b>?', o: ['request id req-7f3a91 · screenshot attached · 5 of 5 tries', 'It happens a lot.', 'Users are angry.', 'Same as last time.'], a: 0,
        why: 'A request id lets the developer find the exact log line, and “5 of 5” says it always happens.' }
    ],
    tryit: {
      task: '<b>Rewrite this ticket.</b> “Export is broken again, customers complaining, pls check!!” Facts you know: on production, build 2027.02.01-1, clicking Export CSV on the Orders page with the date filter set to more than 31 days shows “Export failed”. With 31 days or fewer it works. Request id req-55c0de. About 40 support tickets today. Write a title, environment, steps, expected, actual, evidence and severity.',
      hint: 'The condition (more than 31 days) belongs in the title. Steps should include the exact filter value. Keep feelings out; the 40 support tickets show the impact.',
      solution: [
        'Title: Orders export: “Export failed” when the date range is over 31 days',
        'Environment: production · build 2027.02.01-1',
        'Steps: 1. Open Orders  2. Set the date filter to 2027-01-01 – 2027-02-15 (46 days)  3. Click Export CSV',
        'Expected: A CSV file downloads',
        'Actual: “Export failed” message; no file. With 31 days or fewer it works.',
        'Evidence: request id req-55c0de · about 40 support tickets today',
        'Severity: S2: customers cannot export long ranges; workaround: export month by month'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ewr-precise-numbers': {
    quiz: [
      { q: 'p95 latency went from <b>840 ms</b> to <b>210 ms</b>. How much faster is that?', o: ['2×', '3×', '4×', '630×'], a: 2,
        why: '840 ÷ 210 = 4. Reporting both numbers and the ratio lets every reader check the claim.' },
      { q: 'What does <b>p95 latency = 210 ms</b> mean?', o: ['95% of requests finish in 210 ms or less', 'The average request takes 210 ms', '95 requests took 210 ms', 'The fastest 5% take 210 ms'], a: 0,
        why: 'p95 is the 95th percentile: only the slowest 5% of requests take longer than this.' },
      { q: 'A UK colleague reads “deploy on <b>03/04</b>”. Which date will they most likely think of?', o: ['4 March', '3 April', '3 March', 'They will know it is 2027-03-04'], a: 1,
        why: 'The UK writes day/month, so 03/04 is 3 April. The US and Japan read month/day: 4 March. ISO 8601 (2027-03-04) removes the doubt.' },
      { q: 'It is <b>10:00 JST</b>. What time is it in UTC?', o: ['19:00 the day before', '10:00', '07:00', '01:00'], a: 3,
        why: 'JST is UTC+9, so subtract 9 hours: 10:00 − 9:00 = 01:00 UTC. Japan has no daylight saving, so this is true all year.' }
    ],
    tryit: {
      task: '<b>Make it precise.</b> Rewrite: “The new image server is way faster, lots of pages got better. We had a short outage this morning, but it’s fixed. Next release will be early next week, around 02/03.” Facts: median load time 1.6 s → 0.4 s; 120 of 150 pages improved; outage 07:40–07:52 JST; release planned for 2027-02-03 (Wed) 10:00 JST.',
      hint: 'Turn each vague word into a number: a before/after with the ratio, a count and a share, a duration from the two timestamps, an ISO date with the weekday, a time with the zone (and UTC if the team is global).',
      solution: [
        'The new image server cut median page load from 1.6 s to 0.4 s (4× faster); 120 of 150 pages (80%) improved.',
        'This morning we had a 12-minute outage (07:40–07:52 JST); it is fixed.',
        'The next release is planned for 2027-02-03 (Wed) at 10:00 JST (01:00 UTC).'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
