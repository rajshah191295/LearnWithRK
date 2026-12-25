/* Database Internals track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'slow-query-incident': {
    quiz: [
      { q: 'Checkout p95 jumps to 2,400 ms at noon. What is a good first step?', o: ['Restart the database server', 'Add memory to the server', 'Check traces and query statistics to see where the time goes', 'Roll back every deploy of the week'], a: 2,
        why: 'Measure first. Restarting destroys evidence and the problem usually comes back.' },
      { q: 'EXPLAIN ANALYZE shows a Seq Scan reading 8,000,000 rows to return 2. What does that suggest?', o: ['The table needs more rows', 'A useful index is missing or not being used', 'The network is slow', 'The query cache is full'], a: 1,
        why: 'A tiny result from a full scan of a big table is the classic sign of a missing index.' },
      { q: 'Why rebuild the index with CREATE INDEX CONCURRENTLY during business hours?', o: ['It is the only way to create an index', 'It builds faster than a normal CREATE INDEX', 'It also runs ANALYZE', 'It does not block writes, so checkout keeps working'], a: 3,
        why: 'A plain CREATE INDEX blocks writes to the table for the whole build. CONCURRENTLY avoids that at the cost of a slower build.' },
      { q: 'p95 went from 2,400 ms to 35 ms. About how many times faster is that?', o: ['About 69×', 'About 7×', 'About 240×', 'About 2×'], a: 0,
        why: '2,400 ÷ 35 ≈ 68.6.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write three short <b>prevention</b> actions (再発防止策) for the incident report, each with an owner role and a way to check it is done.',
      hint: 'Think about the change that caused it, the alert that would have caught it earlier, and the test that would have found it before the sale.',
      solution: [
        '# Prevention actions (再発防止策)',
        '1. CI check: fail a migration that drops an index',
        '   without creating its replacement.',
        '   Owner: platform team. Done when: check runs on every PR.',
        '2. Alert: Seq Scan on tables over 1 million rows',
        '   in the top-10 queries. Owner: SRE. Done when: alert tested.',
        '3. Load test the checkout before every sale day.',
        '   Owner: QA lead. Done when: report attached to the sale plan.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'vacuum-bloat': {
    quiz: [
      { q: 'Autovacuum runs every few minutes but removes 0 dead rows. What is the most likely cause?', o: ['The table has no primary key', 'An old open transaction holds back the xmin horizon', 'The disk is too fast', 'Autovacuum only works at night'], a: 1,
        why: 'Vacuum cannot remove versions that an open snapshot might still need.' },
      { q: 'Which query finds sessions that opened a transaction and then did nothing?', o: ['SELECT * FROM pg_stat_statements', 'VACUUM VERBOSE job_queue', 'EXPLAIN ANALYZE', 'SELECT pid, xact_start FROM pg_stat_activity WHERE state = \'idle in transaction\''], a: 3,
        why: 'pg_stat_activity shows every session, its state and when its transaction started.' },
      { q: 'After the fix, plain VACUUM has run. Why is the file still 921 MB?', o: ['VACUUM failed', 'The live rows grew', 'VACUUM makes space reusable inside the table but does not shrink the file', 'The disk reports size wrong'], a: 2,
        why: 'To shrink the file, rewrite the table with VACUUM FULL (exclusive lock) or pg_repack (online).' },
      { q: 'Which setting stops this from happening again?', o: ['idle_in_transaction_session_timeout', 'random_page_cost', 'shared_buffers', 'deadlock_timeout'], a: 0,
        why: 'It ends sessions that stay idle inside a transaction longer than the limit, such as 10 minutes.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a monitoring query that lists the 5 oldest open transactions with their age, state and application name, so an alert can fire when one is older than 1 hour.',
      hint: 'Use pg_stat_activity: now() − xact_start gives the age. Skip rows where xact_start is null.',
      solution: [
        'SELECT pid, application_name, state,',
        '       now() - xact_start AS xact_age',
        'FROM pg_stat_activity',
        'WHERE xact_start IS NOT NULL',
        'ORDER BY xact_start',
        'LIMIT 5;',
        '-- alert when the top xact_age > interval \'1 hour\''
      ].join('\n'),
      lang: 'sql'
    }
  },
  'dr-drill': {
    quiz: [
      { q: 'In the drill, the worst Tokyo → Osaka lag was 4.0 s and the RPO target 60 s. What does that tell you?', o: ['The RTO target is met', 'Failover is impossible', 'An unplanned regional failover would lose at most about 4 s of data, inside the target', 'The replica should be synchronous'], a: 2,
        why: 'For an async replica, the lag at the moment of failure is the data lost: the RPO in practice.' },
      { q: 'Writes stopped at 10:02 and smoke tests passed at 10:38. What is the measured RTO?', o: ['38 minutes', '36 minutes', '2 minutes', '60 minutes'], a: 1,
        why: '10:38 − 10:02 = 36 minutes, measured from when service stopped to when it was confirmed back.' },
      { q: 'Why is the Osaka replica asynchronous rather than synchronous?', o: ['A far-away sync replica would add a long round trip to every commit', 'Async replicas never lag', 'Sync replication is not allowed between regions', 'Async replicas can take writes'], a: 0,
        why: 'Sync replicas are kept close (another zone). The distant replica is async and accepts a small, measured lag.' },
      { q: 'A batch job failed because the Tokyo host was hard-coded. How should the drill treat this?', o: ['Ignore it; the database worked', 'Cancel the drill', 'Blame the batch team', 'Record it as a finding with an owner and a fix, and test it in the next drill'], a: 3,
        why: 'Finding such gaps is the main value of a drill. Each finding becomes an action with an owner.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Given lag samples in seconds <code>[0.5, 0.7, 12.0, 0.9, 61.5, 1.1]</code> from a peak day and an RPO of 60 s, write code that reports the worst lag, whether the RPO holds, and how many samples broke it.',
      hint: 'max() for the worst; count the samples above the target.',
      solution: [
        'RPO_S = 60',
        'lag_s = [0.5, 0.7, 12.0, 0.9, 61.5, 1.1]',
        'worst = max(lag_s)',
        'breaks = sum(1 for x in lag_s if x > RPO_S)',
        'print(worst, worst <= RPO_S, breaks)   # 61.5 False 1',
        '# one peak sample broke the RPO: investigate before promising it'
      ].join('\n'),
      lang: 'python'
    }
  }
});
