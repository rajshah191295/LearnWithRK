/* Site Reliability Engineering track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. Figures match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'incident-response': {
    quiz: [
      { q: 'What is the main job of the <b>Incident Commander</b>?',
        o: ['Find the bug in the code', 'Coordinate: set priorities, assign roles, decide and keep communication going', 'Write the postmortem alone', 'Talk to the press'], a: 1,
        why: 'The IC leads the response and keeps the big picture. If the IC is busy debugging, nobody is leading.' },
      { q: 'Payments started failing 4 minutes after a deploy. What should happen first?',
        o: ['Find the exact line of code that broke', 'Wait to see if it fixes itself', 'Write a status report for managers', 'Roll back the deploy to stop the failures'], a: 3,
        why: 'Mitigate first. The rollback stops user pain in minutes; the root cause can be found in the postmortem.' },
      { q: 'Why declare an incident <b>early</b>, even if you are not sure?',
        o: ['Declaring is cheap and can be downgraded; late declaring wastes minutes while users fail', 'It makes the team look busy', 'It is needed to get paid overtime', 'It automatically fixes the problem'], a: 0,
        why: 'A false alarm costs a few minutes; a late declaration costs users, money and error budget.' },
      { q: 'The alert fired at 19:04 for a problem that started at 19:00. Errors were normal at 19:24. What are the time to detect and the time to mitigate?',
        o: ['24 min and 4 min', '4 min and 20 min', '4 min and 24 min', '20 min and 24 min'], a: 2,
        why: 'Detect: 19:00 → 19:04 = 4 min. Mitigate: 19:00 → 19:24 = 24 min, both from the start of impact.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are paged at 02:10: search results are empty for 30% of users in one region. Write your first five actions as Incident Commander, in order.',
      hint: 'Declare, roles, one channel, communicate, mitigate. Do not start by reading code.',
      solution: '1) Acknowledge and declare an incident (SEV2: a major feature for many users).\n2) Open one channel and an incident doc; ask the secondary to be ops lead and someone to be comms lead / scribe.\n3) Ask “what changed?”: recent deploys, config, traffic, the region’s health.\n4) Choose a mitigation: roll back the last change or shift traffic away from the bad region.\n5) Comms posts a status update with the time of the next update; keep watching until the SLI recovers, then book the postmortem.',
      lang: 'notes'
    }
  },
  'blameless-postmortems': {
    quiz: [
      { q: 'Which question fits a <b>blameless</b> postmortem?',
        o: ['Who pushed the bad config?', 'How did a wrong timeout reach production without being caught?', 'Why was Ravi so careless?', 'Who should be warned in writing?'], a: 1,
        why: 'Blameless questions look at the system: tools, checks and processes that let the failure through.' },
      { q: 'An outage failed 6,000 payments. The monthly error budget is 10,000. What share did it use?',
        o: ['6%', '40%', '16%', '60%'], a: 3,
        why: '6,000 ÷ 10,000 = 60%. Showing impact as budget used helps decide how much follow-up is worth.' },
      { q: 'Why is “human error” a poor final cause?',
        o: ['It explains nothing and leads to no system fix', 'It is always untrue', 'It is illegal to write', 'It makes the document too long'], a: 0,
        why: 'People will always make mistakes. The useful question is which safety nets were missing.' },
      { q: 'Which is a well-written action item?',
        o: ['Be more careful next time', 'Improve testing', 'Add canary analysis to payments deploys · owner Ravi · P1 · due 30 June', 'Discuss in a future meeting'], a: 2,
        why: 'A good action is specific, has an owner, a priority and a date, and can be checked when done.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A database ran out of disk at night and the shop was down 40 minutes. The disk alert went to an email list nobody reads. Write the contributing factors and three action items (prevent / detect / mitigate).',
      hint: 'Look for the trigger and the missing safety nets; give each action an owner and a priority.',
      solution: 'Trigger: log tables grew after a new feature.\nFactors: no retention policy on logs; disk alert routed to an unread email list; no runbook for “disk full”.\nActions:\n• Prevent: add log retention and a capacity forecast (owner: DB team, P1).\n• Detect: route disk-saturation alerts as tickets at 80% and pages at 95% via the paging tool (owner: SRE, P1).\n• Mitigate: write a runbook to free space or add disk quickly (owner: on-call lead, P2).',
      lang: 'notes'
    }
  },
  'safe-releases': {
    quiz: [
      { q: 'A bad release fails 5% of requests. Traffic is 5,000 requests a minute. How many failures in 20 minutes at 100% traffic?',
        o: ['500', '5,000', '25', '100,000'], a: 1,
        why: '5,000 × 20 × 0.05 = 5,000 failed requests.' },
      { q: 'The same bad release goes to a 1% canary and is rolled back after 10 minutes. How many failures?',
        o: ['25', '250', '50', '5,000'], a: 0,
        why: '5,000 × 0.01 × 10 × 0.05 = 25. Same bug, 200× smaller blast radius.' },
      { q: 'What should a canary be compared with?',
        o: ['Last month’s average', 'A fixed number chosen once', 'The old version, running at the same time on similar traffic', 'Nothing; just watch for crashes'], a: 2,
        why: 'Comparing at the same time removes effects of time of day and traffic mix.' },
      { q: 'Why change a database in <b>expand, migrate, contract</b> steps?',
        o: ['It is faster to write', 'Databases require it', 'It saves disk space', 'Old and new code both work at every step, so rollback stays safe'], a: 3,
        why: 'If a release drops a column the old code needs, rolling back breaks. Backward-compatible steps keep rollback possible.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team deploys a big checkout change to all users every Friday evening. Write a safer release plan.',
      hint: 'Think: timing, slices, automatic checks, flags and rollback.',
      solution: '1) Release on weekday mornings, when the team is around.\n2) Put the change behind a feature flag; deploy dark.\n3) Canary 1% with automatic comparison of error rate and p99 latency against the old version; auto-rollback if worse.\n4) Progressive steps 1% → 10% → 50% → 100% with 30–60 min bake time.\n5) Keep a kill switch and a tested rollback; use expand / contract for any database change.',
      lang: 'notes'
    }
  }
});
