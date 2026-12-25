/* Site Reliability Engineering track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. Figures match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'peak-sale': {
    quiz: [
      { q: 'Peak forecast 12,000 req/s; one pod safely serves 400. How many pods carry the peak?',
        o: ['12', '30', '45', '400'], a: 1,
        why: '12,000 ÷ 400 = 30 pods.' },
      { q: 'You run in 3 zones and must survive losing one. How many pods in total?',
        o: ['30', '40', '45', '90'], a: 2,
        why: 'The 2 remaining zones must hold 30 pods, so 15 per zone × 3 zones = 45.' },
      { q: 'The database limit is 13,000 req/s and real traffic reaches 13,400. What should happen?',
        o: ['Everything slows down equally', 'Turn off recommendations and shed low-priority requests so checkout stays fast', 'Restart the database', 'Ask users to come back tomorrow'], a: 1,
        why: 'Degrade and shed by priority, as agreed in advance, to protect the most important journey.' },
      { q: 'Each client retries a failed request 3 times at once. What can happen during an overload?',
        o: ['Nothing; retries always help', 'Load drops by 3×', 'The database becomes faster', 'Load can grow up to 4×, making the overload worse'], a: 3,
        why: '1 request + 3 retries = up to 4×. Use exponential backoff, jitter and retry budgets.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A concert ticket site expects 20,000 req/s when sales open. One instance safely serves 500 req/s; you run in 2 zones. Write a capacity number and a degradation plan.',
      hint: 'With 2 zones, one zone alone must carry the peak.',
      solution: 'Need: 20,000 ÷ 500 = 40 instances. Surviving one of 2 zones means each zone must hold 40, so run 80.\nLoad test the whole path (payments, seat database) to at least 1.5–2× peak.\nDegrade: queue page (virtual waiting room) first, turn off seat maps and recommendations, protect payment.\nShed: fast 503 for low-priority calls; clients use backoff + jitter.\nChange freeze for the week, war room and rehearsed switches.',
      lang: 'notes'
    }
  },
  'sre-in-japan': {
    quiz: [
      { q: 'Why is a KPI of “障害件数 0” (zero incidents) harmful?',
        o: ['It is too easy to meet', 'It is a 100% target in disguise: it rewards hiding incidents and avoiding change', 'Japanese law forbids it', 'It counts only large incidents'], a: 1,
        why: 'Zero leaves no room for learning or change. An SLO with an error budget gives an honest, shared target.' },
      { q: 'Where is the best place to <b>start</b> SRE in a large company?',
        o: ['All systems at once', 'With a new tool purchase', 'One important user journey with one agreed SLO', 'By renaming the operations team'], a: 2,
        why: 'A small, visible win builds trust and teaches the practices before you scale them.' },
      { q: 'A 99.5% SLO over 28 days allows roughly how many bad minutes?',
        o: ['20', '202', '2,016', '40,320'], a: 1,
        why: '28 × 24 × 60 = 40,320 minutes; 0.5% of that ≈ 202 minutes.' },
      { q: 'Management expects a formal 障害報告書 after each incident. What should the SRE team do?',
        o: ['Refuse; postmortems replace it', 'Write it separately from scratch', 'Write only the apology', 'Run a blameless postmortem and build the formal report from the same facts and actions'], a: 3,
        why: 'Both needs are met: blameless learning inside, and a clear formal report whose 再発防止策 are the postmortem actions.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You join a Japanese retailer whose SIer runs the website. Releases are monthly and the SIer is measured on incident count. Write a 6-month plan to introduce SRE practices.',
      hint: 'One journey first, then incentives, runbooks and reports.',
      solution: 'Month 1: pick one journey (product search), agree an SLI/SLO with the business side, the SIer and the dev vendor; build a shared dashboard.\nMonth 2: write an error budget policy; the change board checks the budget when approving releases.\nMonth 3: measure toil; automate the top 手順書.\nMonth 4: start blameless postmortems; build the 障害報告書 from them.\nMonth 5–6: propose new SIer KPIs (SLO met, toil reduced, actions closed) for the renewal, with legal review; add a second journey.',
      lang: 'notes'
    }
  },
  'production-readiness': {
    quiz: [
      { q: 'What is a <b>production readiness review</b> for?',
        o: ['Checking a service can be observed, operated, changed and recovered before SRE supports it', 'Approving the budget for a project', 'Testing the user interface', 'Choosing a cloud provider'], a: 0,
        why: 'A PRR finds gaps such as missing alerts, untested rollback or unrestored backups while there is time to fix them.' },
      { q: 'Which result should <b>block</b> a launch?',
        o: ['Two alerts still need runbooks, with an owner and a date', 'Backups have never been restored', 'The on-call rotation has 7 people', 'Capacity was tested to 2× the peak'], a: 1,
        why: 'An untested backup may not work when you need it. Missing runbooks with an owner and date can be amber.' },
      { q: 'A wallet (99.95%) has a hard dependency on a 99.5% KYC API. About what can sign-ups reach?',
        o: ['99.95%', '99.5%', '99.0%', 'About 99.45%'], a: 3,
        why: '0.995 × 0.9995 ≈ 0.9945. Queueing sign-ups when KYC is down makes the dependency soft.' },
      { q: 'When should SRE take the pager for the new service?',
        o: ['On launch day, before any data', 'Never', 'After it meets its SLO for a few weeks with acceptable toil', 'When the product team asks twice'], a: 2,
        why: 'The product team stays on call first; SRE takes over once the service has shown it is ready to run.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a 10-item production readiness checklist for a new internal API that other teams will call. Mark which items block a launch.',
      hint: 'Think: see it, run it, change it, recover it, and protect its callers.',
      solution: '1) SLOs for availability and latency (block).\n2) Golden-signal dashboard.\n3) Burn-rate alerts that page (block).\n4) Runbook for each alert.\n5) On-call rotation and escalation (block).\n6) Load test to 2× expected peak.\n7) Tested rollback (block).\n8) Backups with a timed restore test (block, if it stores data).\n9) Dependency list with fallbacks and timeouts.\n10) Rate limits and clear error responses for callers.',
      lang: 'notes'
    }
  }
});
