/* Technical Writing track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'incident-postmortem': {
    quiz: [
      { q: 'Which summary sentence is <b>blameless</b>?', o: [
          'Kenji pushed a bad config and broke checkout.',
          'Someone on the payments team was careless.',
          'A config change cut the payment timeout to 300 ms, and nothing checked the value before deploy.',
          'The outage was caused by human error.'], a: 2,
        why: 'It describes what changed and why the system allowed it, which points to a fix.' },
      { q: 'Errors started at 14:02 and the alert fired at 14:31. What was the time to detect?', o: ['29 minutes', '47 minutes', '13 minutes', '31 minutes'], a: 0,
        why: '14:31 − 14:02 = 29 minutes. The whole incident lasted 47 minutes (to 14:49).' },
      { q: 'Which is the best action item?', o: [
          'Be more careful with config changes',
          'Improve monitoring',
          'Everyone should review configs more',
          'Add a range check for timeout values in CI · owner Ren · due 2027-01-15'], a: 3,
        why: 'Specific, owned, dated and it changes the system.' },
      { q: 'In the lesson, what was the <b>root cause</b>, as opposed to the trigger?', o: [
          'The timeout was set to 300 ms',
          'Config values were not validated',
          'Support tickets spiked',
          'The rollback took 13 minutes'], a: 1,
        why: 'The trigger was the bad value; the root cause was the missing check that let any bad value through.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A nightly job deleted 3 days of test data instead of 3 hours because a setting used days, not hours. Write a blameless summary sentence and two action items.',
      hint: 'Describe the change and the gap in the system, not the person. Action items need an owner and a date.',
      solution: 'Summary: “A retention setting meant as 3 hours was read as 3 days, because the setting has no unit and nothing checked the value.”\nActions:\n1. Add units to the setting name (retention_hours) and reject values without them · owner Aki · 2027-02-10.\n2. Dry-run mode that logs what would be deleted before the first real run · owner Ren · 2027-02-20.',
      lang: 'notes'
    }
  },
  'migration-guide': {
    quiz: [
      { q: 'What should you do <b>first</b> before removing an old API?', o: [
          'Write the press release',
          'Remove it in a test region',
          'Measure who still uses it',
          'Pick the removal date'], a: 2,
        why: 'Usage data tells you whom to contact and how much time they need.' },
      { q: 'What goes at the top of a migration guide?', o: [
          'Who must act, and by when',
          'The history of the old API',
          'A list of all new features',
          'The team’s contact list'], a: 0,
        why: 'Each reader can tell in one line whether it applies to them.' },
      { q: 'What does the HTTP <code>Sunset</code> header (RFC 8594) tell a client?', o: [
          'The server’s time zone',
          'When the server restarts each night',
          'That the response is cached',
          'The date the resource is expected to stop working'], a: 3,
        why: 'It is a machine-readable warning that a client can log or alert on.' },
      { q: '96 of 1,240 active keys still call v1. About what share is that?', o: ['12%', '8%', '1%', '96%'], a: 1,
        why: '96 ÷ 1,240 ≈ 0.077, about 8%.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your SDK renames <code>getUser(id)</code> to <code>users.get(id)</code> and the old name will stop working in 6 months. Outline the migration guide.',
      hint: 'Who and by when, before and after, steps, how to check, and where you will announce it.',
      solution: 'Who: anyone calling getUser(id). By: the removal date (6 months from now, with the exact date).\nBefore → after: getUser(42) → users.get(42).\nSteps: 1. Update the SDK to the new version. 2. Search your code for getUser( and replace it. 3. Run your tests.\nCheck: no deprecation warnings in your logs.\nAnnounce: changelog, email to SDK users, a warning when the old method is called, and reminders at 90, 30 and 7 days.',
      lang: 'notes'
    }
  },
  'docs-for-japan': {
    quiz: [
      { q: 'Which document describes screens, data and interfaces as the client will see them?', o: ['要件定義書 (requirements definition)', '詳細設計書 (detailed design)', '基本設計書 (basic design)', '改訂履歴 (revision history)'], a: 2,
        why: 'The basic design is the external view; the detailed design is the internal one developers build from.' },
      { q: 'What is a 改訂履歴?', o: [
          'A revision history table: version, date, author and change',
          'A list of open bugs',
          'A glossary of terms',
          'The client’s approval stamp'], a: 0,
        why: 'It sits at the front of the document so reviewers see what changed in each version.' },
      { q: 'Of 12 review comments, 9 were fixed and 2 answered. How should the 12th, which needs the client’s decision, be shown in version 1.0?', o: [
          'Closed, to keep the numbers clean',
          'Left out of the document',
          'Fixed silently in the next version',
          'Still open, waiting for the client, and stated in the revision history'], a: 3,
        why: 'Every comment is tracked honestly until it is closed; the history says what is still pending.' },
      { q: 'Which sentence translates most reliably?', o: [
          'We’ll circle back on the retry stuff ASAP.',
          'We will send the retry design by 2027/04/05 17:00 JST.',
          'Retry thing: will ping you soonish.',
          'Let’s touch base re: retries next week-ish.'], a: 1,
        why: 'Short, no idioms, an exact date with the year first and a time zone.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rewrite this message to a Japanese client so it translates well: “FYI the batch thing is kinda flaky, we’re on it and should have a fix early next week, will keep you posted.”',
      hint: 'Name the system exactly, say what is wrong, give a date and time with the time zone, and drop the idioms.',
      solution: 'The nightly order batch failed on 2 of the last 5 nights. We are fixing the cause now. We will release the fix by 2027/04/12 18:00 JST and report the result to you on 2027/04/13.',
      lang: 'notes'
    }
  }
});
