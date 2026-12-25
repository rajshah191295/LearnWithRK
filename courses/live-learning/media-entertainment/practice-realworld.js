/* Media & Entertainment track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'me-production-committee': {
    quiz: [
      { q: 'What is a madoguchi (窓口) right in a production committee?', o: ['The right to approve the script', 'A member\'s right to run one channel, such as merchandise, and keep a handling fee', 'A seat on the TV station\'s board', 'A discount on discs'], a: 1,
        why: 'Each member runs a window and keeps a fee for that work. The window can matter more to a member than its stake.' },
      { q: 'Sky Lantern earns ¥350m and window fees are 20%. The budget was ¥240m. What profit is shared by stake?', o: ['¥110m', '¥280m', '¥40m', '¥350m'], a: 2,
        why: 'Fees take ¥70m, leaving a ¥280m pool. The pool recoups the ¥240m budget first, leaving ¥40m profit.' },
      { q: 'The publisher has a 30% stake and runs the overseas window (¥140m). What does it earn in total?', o: ['¥12m', '¥28m', '¥140m', '¥40m'], a: 3,
        why: 'Fee: ¥140m × 20% = ¥28m. Profit share: ¥40m × 30% = ¥12m. Total ¥40m.' },
      { q: 'Why does the studio earn so little from the hit, even though it made the show?', o: ['It was paid the budget as cost, holds only 10%, and runs a small window', 'Studios are not allowed to own rights', 'Its fee is paid after profit', 'Hits always lose money'], a: 0,
        why: 'The ¥240m covered production cost. Its 10% stake gives ¥4m of profit and the disc window a ¥4m fee: ¥8m in total.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The studio behind Sky Lantern is asked to join the committee for season 2. It can invest ¥48m (20%) instead of ¥24m (10%), and it asks to run the overseas window too. If season 2 earns the same as season 1, what would the studio get? What would you advise?',
      hint: 'Use the same pool: ¥40m profit split by stake, plus 20% fees on the windows it runs (overseas ¥140m, discs ¥20m).',
      solution: 'Profit share: ¥40m × 20% = ¥8m. Fees: overseas ¥140m × 20% = ¥28m + discs ¥20m × 20% = ¥4m. Total ¥40m, up from ¥8m, for ¥24m more investment.\nAdvice: the overseas window matters more than the stake. But the publisher held that window, so this needs negotiation (nemawashi) and the studio needs a team that can actually sell licences abroad. The bigger stake also means a bigger loss if season 2 flops.',
      lang: 'notes'
    }
  },
  'me-live-incident': {
    quiz: [
      { q: 'The plan was 250,000 viewers at 5 Mbps on 1,600 Gbps of capacity. What headroom did that leave?', o: ['50%', 'About 22%', '5%', 'None'], a: 1,
        why: 'Demand 1,250 Gbps; (1,600 − 1,250) ÷ 1,600 ≈ 22%. Actual demand of 1,900 Gbps used all of it and more.' },
      { q: 'What was the fastest safe fix during the incident?', o: ['Restart every server', 'Stop the stream and refund everyone', 'Cap the top quality so 380,000 viewers need 1,330 Gbps', 'Sign a contract with a new CDN'], a: 2,
        why: 'Removing the top rung is one config change and brings demand under capacity. A softer picture beats a frozen one.' },
      { q: 'Login errors rose at 19:30, before the show. Which tool spreads that load?', o: ['A bigger ABR ladder', 'A higher floor price', 'A forensic watermark', 'A waiting room that admits viewers at a steady rate'], a: 3,
        why: 'A waiting room queues users so the entitlement service is not hit by everyone at once.' },
      { q: 'What was the root cause in the blameless review?', o: ['The capacity plan used week-old ticket numbers, so late sales were missed', 'The on-call engineer made a mistake', 'The concert started late', 'Viewers had slow internet'], a: 0,
        why: 'Blameless reviews look for the process gap. The fix: feed live ticket sales into capacity planning and test at 2×.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kumo Live plans a festival stream next month. Tickets sold so far: 300,000, and sales are still rising. Write a short pre-event plan: capacity numbers, tests and the levers you will have ready.',
      hint: 'Work out demand at 5 Mbps, then plan for a peak above today\'s sales. Think of login as well as video.',
      solution: 'Capacity: 300,000 × 5 Mbps = 1,500 Gbps today. Plan for 2× (3,000 Gbps) or update daily from live ticket sales; reserve capacity on both CDNs.\nTests: load-test login, entitlement and video together at 2× forecast.\nLevers ready in the runbook: top-quality cap (3.5 Mbps), CDN rebalancing, waiting room, status message templates, replay extension.\nRoles: incident commander, communications lead, CDN contacts on call.',
      lang: 'notes'
    }
  },
  'me-global-launch': {
    quiz: [
      { q: 'Option A pays ¥300m a year and Hoshi spends ¥20m a year on a rights team. What does A bring over three years?', o: ['¥900m', '¥840m', '¥280m', '¥960m'], a: 1,
        why: '(¥300m − ¥20m) × 3 = ¥840m, safe because the fee is fixed in the contract.' },
      { q: 'Why does Option B lose money in year 1?', o: ['Payment fees are 100%', 'The licence fee is paid back', 'Platform and launch marketing costs come before most subscribers arrive', 'Subscribers pay only in year 3'], a: 2,
        why: 'Year 1: ¥720m revenue − ¥500m platform − ¥800m marketing − ¥72m fees = −¥652m. The J-curve: losses first.' },
      { q: 'If subscribers come in at half the plan, B loses ¥1,170m over three years. What is the main reason?', o: ['Fixed costs stay the same while revenue halves', 'Payment fees double', 'The licence fee must be repaid', 'ARPU rises'], a: 0,
        why: 'Platform and marketing costs do not shrink with fewer users, so the downside is far larger than the upside looks.' },
      { q: 'What Japan-specific constraint can delay a direct launch?', o: ['Anime cannot be streamed abroad', 'Subscriptions are illegal in Japan', 'Publishers cannot own IP', 'Committee titles may need all members to agree before overseas rights change'], a: 3,
        why: 'Overseas rights often sit with one committee member\'s window, and changes need consensus (nemawashi) and time.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshi Comics likes the hybrid plan. Write the go / no-go gate for the one-region D2C pilot: three measurable criteria, and what happens if they are missed.',
      hint: 'Use the KPIs from the track: subscribers, churn, CAC or payback. Compare them with the plan behind Option B.',
      solution: 'After 12 months, scale to more regions only if:\n1. Subscribers in the pilot region reach at least 80% of plan.\n2. Monthly churn is at or below the plan (for example 5%).\n3. CAC pays back within the target (for example 12 months of contribution).\nIf missed: keep or extend licensing in that region, close or shrink the pilot, and keep the fan data and lessons learned for the next attempt.',
      lang: 'notes'
    }
  }
});
