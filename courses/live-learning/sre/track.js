/* Site Reliability Engineering track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 14 lessons. Companies are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Targets: SLI, SLO, SLA',
      rows: [
        ['SRE', 'Software engineering applied to running production, against agreed reliability targets'],
        ['SLI', 'Good events ÷ valid events × 100, measured close to the user'],
        ['SLO', 'Internal target for an SLI over a window, e.g. 99.9% over 30 days'],
        ['SLA', 'Contract with credits or refunds; looser than the SLO (SLA < SLO < actual)'],
        ['Good SLI types', 'Availability · latency · correctness · freshness'],
        ['Not 100%', 'Users cannot tell; each extra nine costs far more and blocks change']
      ]
    },
    {
      h: 'Nines and error budgets',
      rows: [
        ['Allowed downtime', '(1 − target) × window; 30 days = 43,200 min'],
        ['99% / 99.9% / 99.99%', '432 min / 43.2 min / 4.32 min per 30 days'],
        ['Serial dependencies', 'Multiply: 0.999 × 0.999 × 0.999 ≈ 0.997'],
        ['Parallel replicas', '1 − (1 − A)(1 − B), only if failures are independent'],
        ['Error budget', '1 − SLO; 99.9% of 10,000,000 requests → 10,000 may fail'],
        ['Budget policy', 'Agreed in advance: budget left → ship; budget gone → freeze features, fix reliability']
      ]
    },
    {
      h: 'Monitoring and alerting',
      rows: [
        ['Golden signals', 'Latency · traffic · errors · saturation'],
        ['Percentiles', 'Use p50 / p95 / p99; the average hides the slow tail'],
        ['Symptoms vs causes', 'Page on what users feel; keep CPU, disk on dashboards'],
        ['Burn rate', 'Error rate ÷ (1 − SLO); 1× spends the budget exactly over the window'],
        ['Example rules (30 days)', '14.4× / 1 h (2%) page · 6× / 6 h (5%) page · 1× / 3 days (10%) ticket'],
        ['Good page', 'Urgent · user-facing · actionable, with a runbook link']
      ]
    },
    {
      h: 'Toil and on-call',
      rows: [
        ['Toil', 'Manual, repetitive, automatable, no lasting value, grows with the service'],
        ['50% cap', 'Keep toil to about half of the team’s time or less'],
        ['Payback', 'Hours to automate ÷ hours saved per week; shortest first, root-cause fix if possible'],
        ['Rotation', 'Primary + secondary; escalation if no ack (e.g. 5 min → secondary)'],
        ['Load', 'Guideline: about 2 incidents per shift at most; more → fix alerts and systems'],
        ['Care', 'Handoff notes, runbooks, pay or time off; in Japan check 就業規則 and official guidance']
      ]
    },
    {
      h: 'Incidents, postmortems and releases',
      rows: [
        ['Roles', 'Incident Commander · ops lead · comms lead · scribe'],
        ['Mitigate first', 'Roll back, fail over, flag off; root cause later'],
        ['Blameless postmortem', 'Summary · impact · timeline · contributing factors · what went well · actions'],
        ['Action items', 'Prevent / detect / mitigate, each with owner, priority and date'],
        ['Canary', '1% of traffic vs the old version at the same time; auto-rollback if worse'],
        ['Progressive rollout', '1% → 10% → 50% → 100% with bake time; flags separate deploy from release']
      ]
    },
    {
      h: 'Real-world practice',
      rows: [
        ['Peak capacity', 'Peak ÷ safe load per instance; with 3 zones run 1.5× to survive losing one'],
        ['Degrade, then shed', 'Agree feature priority in advance; fast 503s beat slow pages for all'],
        ['Retries', 'Backoff + jitter + retry budgets, or retries multiply load'],
        ['SRE adoption (Japan)', 'One journey, one SLO; move vendor KPIs from 障害件数 to SLO met and toil reduced'],
        ['Reports', 'Blameless postmortem inside; formal 障害報告書 built from it'],
        ['PRR', 'Red items (untested rollback, unrestored backups) block launch; soft launch first']
      ]
    }
  ],
  project: {
    title: 'Reliability Plan for a Fictional Food Delivery App',
    intro: 'You are the first SRE at “Hashi Eats”, a fictional food delivery app in Osaka. Write a one-document reliability plan that sets targets, alerts and on-call, and prepares the team for its first incident and its first big peak.',
    steps: [
      '<b>Pick journeys.</b> Choose two user journeys that matter most (for example: place an order, track a delivery).',
      '<b>Write SLIs and SLOs.</b> For each journey: valid events, good events, target and window. Compute the error budget in requests or minutes.',
      '<b>Check the ceiling.</b> List hard dependencies (payments, maps) with assumed availabilities and multiply them. Adjust the SLO or soften a dependency.',
      '<b>Write the error budget policy.</b> What happens when the budget is above 25%, under 25% and gone; who can make exceptions.',
      '<b>Design alerts.</b> Two burn-rate pages and one ticket rule with windows; list three old-style alerts you would delete.',
      '<b>Set up on-call.</b> Rotation size, primary / secondary, escalation times, handoff template and one runbook.',
      '<b>Plan a peak.</b> Lunch peak on a rainy Friday is 3× normal: size capacity for losing one zone and rank features to degrade.',
      '<b>Prepare for learning.</b> Write a postmortem template and fill it in for a made-up 20-minute outage.'
    ],
    starter: '# Hashi Eats reliability plan\n\n## Journeys\n1. Place an order:\n2. Track a delivery:\n\n## SLIs and SLOs\n| Journey | Valid events | Good events | SLO | Window | Error budget |\n|---|---|---|---|---|---|\n\n## Dependencies and ceiling\n\n## Error budget policy\n\n## Alerts (page / ticket)\n\n## On-call\n\n## Peak plan\n\n## Postmortem template + example\n',
    done: [
      'Two SLOs with valid / good definitions, target, window and a computed error budget',
      'A dependency ceiling calculation that matches the chosen SLO',
      'An error budget policy with three budget states and an exception rule',
      'At least two burn-rate page rules and one ticket rule, each with numbers',
      'An on-call design with escalation times and one runbook',
      'A peak capacity number that survives losing one zone, and a ranked degradation list',
      'A filled-in blameless postmortem with owned action items'
    ],
    stretch: [
      'Add a Japanese version of the postmortem as a formal 障害報告書.',
      'Write a production readiness checklist for a new “group order” feature.',
      'Compute how many minutes of downtime your SLO allows per year and per week.'
    ]
  }
};
