/* History of Computing & AI track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons.
 * 4 questions per lesson, the answer index varies, every option is plausible, `why` teaches. Numbers match the lessons.
 * Companies are fictional; for laws and official reports, check the official source. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'legacy-modernization': {
    quiz: [
      { q: 'What did METI’s 2018 DX Report call the risk from old, poorly documented systems?', o: ['The 2030 data wall', 'The 2025 digital cliff', 'The Heisei problem', 'The COBOL tax'], a: 1,
        why: 'The report described a “2025 digital cliff” (2025年の崖) and estimated losses of up to ¥12 trillion a year from 2025 if nothing changed. It is an estimate; read the report itself for details.' },
      { q: 'In the strangler pattern, which module do you usually move first?', o: ['The largest one', 'The most important one', 'One with few links to the rest, so it can be cut out cleanly', 'All modules at once'], a: 2,
        why: 'A loosely linked slice (here, branch screens) can move behind a router with little risk. Each success builds skill and trust for the harder slices.' },
      { q: 'The bank migrates 90k, then 190k, then 150k lines of a 1,440k-line system. What share has moved?', o: ['About 30%', 'About 19%', 'About 43%', 'About 6%'], a: 0,
        why: '90 + 190 + 150 = 430k; 430 ÷ 1,440 ≈ 29.9%, about 30%.' },
      { q: 'A parallel run finds 3 mismatches in 10,000 transactions. What should the team do?', o: ['Ignore them; 3 is tiny', 'Switch anyway and fix later', 'Stop the project', 'Find the cause (here a rounding rule only the old code knew), fix it, and compare again before switching'], a: 3,
        why: 'Mismatches often reveal business rules nobody wrote down. In banking even small differences matter, so each one is explained before the cut-over.' }
    ],
    tryit: {
      task: '<b>Write a one-page plan.</b> A fictional insurer runs claims on a 30-year-old system; two experts retire next year. Write five bullet points for a safe modernisation plan, in the order you would do them.',
      hint: 'Knowledge first, then inventory, then the first small slice, then how you prove the new system is right.',
      solution: [
        '# Safe modernisation plan',
        '1. Capture knowledge now: pair the two experts with younger staff;',
        '   record rules, edge cases and batch schedules.',
        '2. Inventory: modules, size, links, users, change frequency.',
        '3. Put a router (facade) in front of the old system.',
        '4. Move the least-linked slice first; run old and new in parallel',
        '   and explain every mismatch before switching.',
        '5. Repeat slice by slice; core claims logic last.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'date-bugs': {
    quiz: [
      { q: 'A 1990s system stores years as two digits. Born “75”, and the year is “00”. What age does it compute?', o: ['25', '−75', '75', '0'], a: 1,
        why: '00 − 75 = −75. With four digits it would be 2000 − 1975 = 25.' },
      { q: 'With a pivot window at 50, how is the two-digit year “49” read?', o: ['1949', '2050', '2049', 'It is rejected'], a: 2,
        why: 'Below the pivot (00–49) means the 2000s; 50–99 means the 1900s. So 49 → 2049 and 50 → 1950. The window only delays the problem.' },
      { q: 'When does a signed 32-bit count of seconds since 1970 run out?', o: ['19 January 2038, 03:14:07 UTC', '1 January 2038, 00:00 UTC', '31 December 2099', '19 January 2036'], a: 0,
        why: 'The largest signed 32-bit value is 2,147,483,647 seconds, which lands on 2038-01-19 03:14:07 UTC. One second later it wraps to a negative number (1901).' },
      { q: 'On which date did the Reiwa era begin?', o: ['1 January 2019', '1 April 2019', '30 April 2019', '1 May 2019'], a: 3,
        why: 'Heisei 31 ended on 30 April 2019 and Reiwa 1 (令和元年) began on 1 May 2019. The name was announced on 1 April, giving systems only a month to update.' }
    ],
    tryit: {
      task: '<b>Audit your dates.</b> List four places in a typical Japanese business system where a date format could “run out” or break, and one fix for each.',
      hint: 'Think: two-digit years, 32-bit timestamps, era names on forms, and time zones.',
      solution: [
        '# Where dates break · fix',
        '- Old files with 2-digit years · expand to 4 digits (ISO 8601)',
        '- 32-bit Unix time in devices or formats · move to 64-bit time',
        '- Era names hard-coded in printed forms · one tested era table,',
        '  updatable without a code release',
        '- Local times stored without a zone · store UTC, show JST'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ai-hype-check': {
    quiz: [
      { q: 'In the pilot, 212 drafts were sent as is and 128 were edited, out of 400. What share was usable?', o: ['53%', '32%', '85%', '90%'], a: 2,
        why: '(212 + 128) ÷ 400 = 340 ÷ 400 = 85%. Useful, but not the vendor’s 90% automation, and every reply still needed a check.' },
      { q: 'Today a ticket takes 12 minutes. With drafts, staff spent 2,312 minutes on 400 tickets. How much time was saved?', o: ['About 52%', 'About 25%', 'About 75%', 'About 90%'], a: 0,
        why: 'Baseline = 400 × 12 = 4,800 minutes. (4,800 − 2,312) ÷ 4,800 ≈ 51.8%, about 52%.' },
      { q: 'Which lesson from expert systems applies most directly to testing an LLM pilot?', o: ['Use as many rules as possible', 'Test only with clean demo inputs', 'Avoid measuring anything', 'Test with real, messy cases, because systems break on situations nobody foresaw'], a: 3,
        why: 'Expert systems looked great on prepared cases and failed on surprises. Real past tickets, with their typos and odd requests, show how a model behaves at work.' },
      { q: '18 of 400 drafts had a wrong fact. What is the best next step?', o: ['Remove human review to save more time', 'Keep human review, connect trusted documents (retrieval), set a target, and re-test', 'Stop all AI work for good', 'Switch to a bigger model and launch'], a: 1,
        why: '4.5% wrong facts is too high to send unchecked. Adjust (review + retrieval + a measurable target), then decide on scale with new numbers.' }
    ],
    tryit: {
      task: '<b>Design your own pilot.</b> Your team wants an LLM to draft weekly sales reports. Write the pilot plan: sample, baseline, what the model does, what people check, three numbers you will measure, and the rule for deciding.',
      hint: 'Copy the support pilot’s shape: real past work, a measured baseline, drafts only, human checks, then scale / adjust / stop.',
      solution: [
        '# Pilot: LLM drafts for weekly sales reports (4 weeks)',
        '- Sample: last 20 weekly reports, with their source data',
        '- Baseline: 90 minutes per report today',
        '- Model: drafts the summary; a person checks every figure',
        '- Measure: minutes per report · wrong numbers · edits needed',
        '- Decide: scale if time drops 30%+ with zero wrong numbers sent;',
        '  adjust if errors remain; stop if no time is saved'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
