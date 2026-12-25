/* Site Reliability Engineering track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. Figures match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'what-is-sre': {
    quiz: [
      { q: 'What best describes <b>Site Reliability Engineering</b>?',
        o: ['A team that only answers support tickets', 'Applying software engineering to running production, against agreed reliability targets', 'A monitoring tool sold by cloud providers', 'Another name for the QA team'], a: 1,
        why: 'SRE treats operations as a software problem: measure reliability against targets and use code to run and improve the system.' },
      { q: 'Why do SRE teams cap manual operations work at about <b>50%</b> of their time?',
        o: ['Because labour law requires it', 'So operations scale with code, not with the number of people', 'Because manual work is not important', 'To leave time for meetings'], a: 1,
        why: 'The other half goes to engineering that removes future manual work. Without the cap, ops work grows with traffic until it takes all the time.' },
      { q: 'A user reaches your 99.99% service over a 99% mobile network and a 99.9% home ISP. Roughly what do they feel?',
        o: ['99.99%', '99.9%', 'About 98.9%', '100%'], a: 2,
        why: 'Availabilities in a chain multiply: 0.99 × 0.999 × 0.9999 ≈ 0.9889. Your last nine is invisible to that user.' },
      { q: 'How are DevOps and SRE related?',
        o: ['They are competing ideas; pick one', 'SRE replaced DevOps in 2016', 'DevOps is about tools, SRE about people', 'DevOps is a culture of shared ownership; SRE is one concrete way to practise it'], a: 3,
        why: 'SRE gives DevOps ideas concrete form: shared targets (SLOs), error budgets, a cap on toil and blameless learning.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your manager wants to rename the operations team “SRE” next month and change nothing else. Write three changes you would ask for so the new name means something.',
      hint: 'Think about targets, how time is spent, and who owns reliability together.',
      solution: '1) Agree SLOs for the main user journeys with product and developers, so there is one shared target.\n2) Measure the team’s manual work and cap it at about half; use the rest for automation and fixes.\n3) Write an error budget policy and run blameless postmortems, so releases and incidents are decided by data, not blame.',
      lang: 'notes'
    }
  },
  'sli-slo-sla': {
    quiz: [
      { q: 'Kaede Shop had 1,000,000 valid checkout requests; 600 failed and 200 were too slow. What is the SLI?',
        o: ['99.94%', '99.92%', '99.80%', '99.98%'], a: 1,
        why: 'Good = 1,000,000 − 600 − 200 = 999,200, so 999,200 ÷ 1,000,000 = 99.92%. Slow requests are not good.' },
      { q: 'Which of these is an <b>SLO</b>?',
        o: ['99.9% of checkout requests succeed in under 500 ms over a rolling 30 days', 'The share of requests that returned 200 OK today', 'A refund of 10% if availability drops below 99.5%', 'A dashboard that shows CPU use'], a: 0,
        why: 'An SLO is a target for an SLI over a window. The second option is an SLI, the third is an SLA term, the fourth is not user-facing.' },
      { q: 'Why is the SLA usually set <b>looser</b> than the SLO?',
        o: ['Because customers prefer low numbers', 'Because lawyers cannot read percentages', 'So the team is warned and can react before the contract is broken', 'It is not; they should always be equal'], a: 2,
        why: 'SLA < SLO < actual gives two buffers: room to change things, and time to react before money is lost.' },
      { q: 'Where is the <b>best</b> place to measure an availability SLI, if you can?',
        o: ['On the database server', 'Close to the user: the load balancer or the client app', 'In the CI pipeline', 'From the developers’ laptops'], a: 1,
        why: 'Measuring near the user catches failures the server never logs, such as requests that time out on the way.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write an SLI and an SLO for the <b>login</b> page of a fictional bank app. Say what counts as valid, what counts as good, the target and the window.',
      hint: 'Valid: real login attempts. Good: works and is fast. Then pick a target and a window.',
      solution: 'SLI: share of valid login requests that return a correct answer (success, or a proper “wrong password”) in under 1 second, measured at the load balancer.\nValid: real user login requests; exclude health checks, bots blocked by rate limits and internal tests.\nSLO: 99.9% good over a rolling 28 or 30 days.\nNote: a “wrong password” reply is a correct answer, not an error.',
      lang: 'notes'
    }
  },
  'counting-nines': {
    quiz: [
      { q: 'How much downtime does a <b>99.9%</b> target allow in 30 days?',
        o: ['4.32 minutes', '43.2 minutes', '7.2 hours', '8.76 hours'], a: 1,
        why: '0.1% of 43,200 minutes = 43.2 minutes. 8.76 hours is the yearly figure for 99.9%.' },
      { q: 'Your API needs DNS, a database and a payment service, each 99.9%, all hard dependencies. What is the best you can promise?',
        o: ['99.9%', '99.99%', 'About 99.7%', 'About 97%'], a: 2,
        why: '0.999 × 0.999 × 0.999 ≈ 0.997. Each hard dependency lowers your ceiling.' },
      { q: 'Two replicas are each 99% available. When is the pair <b>99.99%</b> available?',
        o: ['Always', 'Only if they fail independently', 'Only if they run in the same zone', 'Never; it stays 99%'], a: 1,
        why: 'Both are down at once only 1% × 1% of the time if failures are independent. A shared zone, config or deploy breaks that.' },
      { q: 'Why does a <b>99.99%</b> target usually need automatic recovery?',
        o: ['It allows only about 4 minutes a month, less than a person needs to react', 'Because automation is cheaper than people', 'Because auditors require it', 'It does not; on-call staff are fast enough'], a: 0,
        why: 'Paging, waking up, logging in and finding the cause take many minutes. 4.32 minutes a month leaves no time for that.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client asks for a 99.99% SLA on a new app that runs in one zone, calls one 99.9% external API and is fixed by hand at night. Write your reply.',
      hint: 'Check the ceiling from the dependency and the time a human needs, then offer options.',
      solution: '99.99% is not reachable as designed: the 99.9% external API alone caps us near 99.9%, one zone is a single point of failure, and 4.32 minutes a month is less than a night-time human response.\nOptions: (a) agree 99.9% now; (b) to go higher, run in two or more zones with automatic failover, cache or make the external API optional, and automate recovery. Each step adds cost, so we can price both.',
      lang: 'notes'
    }
  },
  'error-budgets': {
    quiz: [
      { q: 'A service has a 99.9% SLO and expects 10,000,000 requests in 30 days. What is the error budget?',
        o: ['1,000 failed requests', '10,000 failed requests', '100,000 failed requests', '99,900 failed requests'], a: 1,
        why: '0.1% of 10,000,000 = 10,000.' },
      { q: 'After two incidents, 2,500 of a 10,000 budget is left. A provider outage then fails 3,000 requests. What does a typical policy say?',
        o: ['Nothing, budgets reset every Monday', 'Fire the team that caused it', 'Freeze feature releases and put effort into reliability until the budget recovers', 'Raise the SLO to 99.99%'], a: 2,
        why: 'The budget is now 500 over. The agreed policy moves effort from features to reliability until the rolling window recovers.' },
      { q: 'When should the <b>error budget policy</b> be written?',
        o: ['In advance, agreed by product, developers and SRE', 'During the first big outage', 'After the SLA is signed by customers', 'Only when an auditor asks'], a: 0,
        why: 'Decisions made calmly in advance avoid arguments during a crisis, and everyone has already agreed to them.' },
      { q: 'A team ends every month with 90% of its budget unspent. What does that suggest?',
        o: ['The SLO should be raised at once', 'The monitoring must be broken', 'Nothing; this is ideal', 'The team could release faster or take bolder risks'], a: 3,
        why: 'Users do not reward reliability above the SLO. Unspent budget is room for speed, experiments and upgrades.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Draft a short error budget policy for a fictional food delivery app with a 99.9% SLO. Cover: budget left, budget low (under 25%), budget gone, and exceptions.',
      hint: 'Say who decides, what ships, and when normal rules return.',
      solution: 'Budget above 25%: normal releases; experiments allowed.\nBudget under 25%: risky changes need SRE review; canary every release; top reliability bugs go first in the next sprint.\nBudget gone: feature freeze; only reliability fixes and urgent security patches ship until the rolling 30-day window is back within the SLO.\nExceptions: the product lead and SRE lead can agree in writing to ship a critical business change.\nReview the policy every quarter.',
      lang: 'notes'
    }
  }
});
