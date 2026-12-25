/* Site Reliability Engineering track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. Figures match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'golden-signals': {
    quiz: [
      { q: 'Which list is the <b>four golden signals</b>?',
        o: ['CPU, memory, disk, network', 'Latency, traffic, errors, saturation', 'Uptime, downtime, MTTR, MTBF', 'Deploys, lead time, failures, restores'], a: 1,
        why: 'Latency, traffic, errors and saturation describe a service from the user’s side. The last option is the DORA metrics.' },
      { q: '18 requests take about 90 ms and 2 take 1,450 and 2,100 ms. Which number best shows what the slowest users feel?',
        o: ['The average, about 263 ms', 'The median (p50), 95 ms', 'The p95, 1,450 ms', 'The fastest request, 82 ms'], a: 2,
        why: 'The average describes nobody and the median hides the tail. High percentiles show the slow experience.' },
      { q: 'An API returns <b>200 OK</b> but with an empty product list because a cache failed. How should you count it?',
        o: ['As a success: the status code is 200', 'As traffic only', 'As saturation', 'As an implicit error'], a: 3,
        why: 'For the user it failed. Good error SLIs check content or behaviour, not only status codes.' },
      { q: 'CPU is at 85% but latency and errors are normal. What should happen?',
        o: ['Show it on a dashboard and plan capacity; no page', 'Page the on-call engineer now', 'Restart all servers', 'Raise the SLO'], a: 0,
        why: 'High CPU is a cause, not a symptom. Page on what users feel; use causes to debug and plan.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Design a one-screen dashboard for a fictional ride-booking API using the four golden signals. Name one chart per signal and what “bad” looks like.',
      hint: 'Use percentiles for latency, and pick the most constrained resource for saturation.',
      solution: 'Latency: p50 / p95 / p99 of booking requests; bad = p99 over 800 ms for 10 min.\nTraffic: bookings per second next to the same time last week; bad = a sudden drop or 3× spike.\nErrors: share of failed bookings, including “no driver data” replies; bad = burning the error budget fast.\nSaturation: DB connection pool and queue length; bad = above 80% and rising.',
      lang: 'notes'
    }
  },
  'burn-rate-alerts': {
    quiz: [
      { q: 'A service has a 99.9% SLO. Its error rate is 0.6%. What is the burn rate?',
        o: ['0.6×', '6×', '60×', '99.4×'], a: 1,
        why: 'Burn rate = 0.6% ÷ 0.1% = 6. The budget would be gone in 30 ÷ 6 = 5 days.' },
      { q: 'At 14.4× for one hour, how much of a 30-day error budget is spent?',
        o: ['2%', '14.4%', '0.5%', '50%'], a: 0,
        why: '14.4 × 1 h ÷ 720 h = 0.02, so 2%.' },
      { q: 'Why does each burn-rate rule also check a <b>short</b> window, such as the last 5 minutes?',
        o: ['To save money on monitoring', 'To page faster for small blips', 'So the alert stops soon after the problem is fixed', 'It is required by law'], a: 2,
        why: 'The long window proves it matters; the short one proves it is still happening, so the alert clears quickly after the fix.' },
      { q: 'A slow burn of 1× for three days is detected. What is the right response?',
        o: ['Page everyone at once', 'Ignore it; 1× is fine forever', 'Freeze all releases for a month', 'Open a ticket for working hours'], a: 3,
        why: 'It spends 10% of the budget in three days: real, but not urgent. A ticket gets it fixed without waking anyone.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A team has 40 alerts, mostly CPU, memory and “error > 0.1% for 1 minute”. Their SLO is 99.5% over 30 days. Propose a new alert set.',
      hint: 'Work out the budget first, then use burn rates with two windows; keep causes on dashboards.',
      solution: 'Budget = 0.5% errors over 30 days.\nPage: burn 14.4× over 1 h (error rate 7.2%) with a 5-min confirm window; burn 6× over 6 h (3%) with a 30-min confirm window.\nTicket: burn 1× over 3 days (0.5%).\nMove CPU, memory and disk to dashboards and capacity reviews. Delete alerts nobody acts on. Review page counts monthly.',
      lang: 'notes'
    }
  },
  'toil': {
    quiz: [
      { q: 'Which task is <b>toil</b>?',
        o: ['Writing the quarterly team plan', 'Copying the same log files by hand every morning for a report', 'Designing a new deploy pipeline', 'A training course on Kubernetes'], a: 1,
        why: 'It is manual, repetitive, automatable and has no lasting value. Planning and training are overhead; the pipeline is engineering.' },
      { q: 'Automating access requests takes 120 hours and saves 24 hours a week. What is the payback?',
        o: ['2 weeks', '24 weeks', '5 weeks', '144 weeks'], a: 2,
        why: '120 ÷ 24 = 5 weeks. After that, every week is time won back.' },
      { q: 'A team of 5 (40 h each) logs 110 hours of toil a week. What does this mean?',
        o: ['55%: over the 50% cap, too little time to improve things', '22%: healthy', '110%: impossible', 'Toil cannot be measured'], a: 0,
        why: '110 ÷ 200 = 55%. Above about half, the team cannot invest in reducing future work.' },
      { q: 'Jobs get stuck every night and someone restarts them. What should you try <b>first</b>?',
        o: ['Write a script that restarts them automatically', 'Hire another person for nights', 'Ignore it; it only takes minutes', 'Find and fix why they get stuck'], a: 3,
        why: 'A root-cause fix removes the task. Automating a symptom can hide a real bug.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> List three tasks your (or a fictional) team does every week. For each, write hours per week, a guess at hours to automate or fix, the payback, and the order you would tackle them.',
      hint: 'Payback = build hours ÷ hours saved per week. Look for a root-cause fix too.',
      solution: 'Example:\n1) Rotating logs by hand: 3 h/week; cron job 3 h → payback 1 week.\n2) Creating test accounts: 6 h/week; self-service form 30 h → 5 weeks.\n3) Re-running failed nightly import: 4 h/week; fix the timeout bug 8 h → 2 weeks.\nOrder: logs, import bug, test accounts.',
      lang: 'notes'
    }
  },
  'on-call': {
    quiz: [
      { q: 'A rotation has 6 people on one-week shifts. How often is each person primary?',
        o: ['Every week', 'One week in 3', 'One week in 6', 'One week a year'], a: 2,
        why: 'Six people share the weeks, so each is primary one week in six.' },
      { q: 'What is an <b>escalation policy</b>?',
        o: ['Who gets paged next if nobody acknowledges in time', 'A rule for raising salaries', 'A list of customers to call', 'A plan to buy more servers'], a: 0,
        why: 'If the primary does not acknowledge, the page moves to the secondary and then a lead, so no page is lost.' },
      { q: 'On-call had 7 incidents in one shift. What is the best long-term response?',
        o: ['Tell people to work harder', 'Fix noisy alerts and top repeat causes, and protect time for follow-up', 'Turn off all alerts', 'Make shifts longer'], a: 1,
        why: 'Above about two per shift, there is no time to fix causes. Treat it as a system problem.' },
      { q: 'What does a good on-call <b>handoff</b> contain?',
        o: ['Only the list of passwords', 'A full copy of all logs', 'Nothing; the tool has everything', 'Open issues, noisy alerts and risky changes coming up'], a: 3,
        why: 'A short note gives the next person context so they are not surprised.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Design on-call for a 5-person team in Tokyo that runs a 24/7 service. Cover rotation, escalation, night pages and how you would keep the load healthy.',
      hint: 'Five people is small. Think about who covers nights and how to reduce night pages.',
      solution: 'Rotation: one-week shifts, primary + secondary (next week’s primary), so 1 week in 5 as primary.\nEscalation: ack in 5 min → secondary; 10 more → lead.\nNights: only burn-rate pages wake people; everything else waits for the morning. Explore a partner team abroad for follow-the-sun later.\nHealth: track incidents per shift (aim ≤ 2), give time off after a night page, fix top noisy alerts each sprint, and check 就業規則 and official guidance on how stand-by is paid.',
      lang: 'notes'
    }
  }
});
