/* Media & Entertainment track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'me-windows': {
    quiz: [
      { q: 'Harbor Lights takes ¥1,200m at the box office, and about 50% returns to the distributor. How much does the cinema window bring the rights owner?', o: ['¥1,200m', '¥240m', '¥2,400m', '¥600m'], a: 3,
        why: 'Cinemas keep part of each ticket: ¥1,200m × 50% = ¥600m returns up the chain.' },
      { q: 'Why does the order of windows usually go cinema → rent/buy → subscription → free TV?', o: ['Each window charges the audience willing to pay most first, then reaches cheaper, wider audiences', 'Because files take months to convert', 'Because the law requires that order', 'Because free TV pays the most'], a: 0,
        why: 'Windows are price discrimination over time: premium prices first, then lower prices for larger audiences.' },
      { q: 'In Asia, free TV is marked "holdback". What does that mean?', o: ['Somebody bought the free TV right', 'The right may not be used yet, to protect another window', 'The film is banned there', 'The free TV channel holds back payment'], a: 1,
        why: 'A holdback keeps a right closed for a time, here until the exclusive streaming year in Asia ends, even though nobody has bought it.' },
      { q: 'A buyer asks for Asia · SVOD · exclusive, but that right is already sold. What should the rights system do?', o: ['Accept it and let legal sort it out later', 'Split the money between both buyers', 'Flag a conflict so sales can offer an open right instead', 'Delete the older deal'], a: 2,
        why: 'Selling the same exclusive right twice breaches a contract. The system flags the conflict; sales offered North America SVOD, which was open.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A streaming platform wants Harbor Lights in Japan from week 12, exclusive for a year, and offers ¥700m (more than the ¥500m SVOD deal). What would you check and what would you answer?',
      hint: 'Look at the windows that would overlap, and at what the earlier windows earn.',
      solution: 'Check: (1) the avails: Japan SVOD is already sold from week 26, so an exclusive from week 12 overlaps that deal; (2) the rent/buy window from week 12 (¥240m) would lose value if the film is also on subscription.\nAnswer: we cannot give exclusivity that overlaps the signed deal. Options: a later start or a different territory where SVOD is open, or a non-exclusive offer after the existing exclusive year ends. Price it against the ¥240m TVOD money it would cut into.',
      lang: 'notes'
    }
  },
  'me-streaming-stack': {
    quiz: [
      { q: 'What is an ABR ladder?', o: ['The list of countries where a title may be shown', 'The set of copies of a video at different bitrates, so the player can switch', 'The steps of a subscription upgrade', 'The order of ads in a break'], a: 1,
        why: 'ABR = adaptive bitrate. The player picks the rung the network can carry and switches as conditions change.' },
      { q: 'At peak, 200,000 viewers watch at 4 Mbps on average and the CDN cache hit ratio is 95%. How much does the origin serve?', o: ['40 Gbps', '800 Gbps', '760 Gbps', '4 Gbps'], a: 0,
        why: 'Edge traffic is 200,000 × 4 Mbps = 800 Gbps. Only the 5% of misses go back to the origin: 800 × 5% = 40 Gbps.' },
      { q: 'Before the DRM licence server gives a player the key, which system does it ask?', o: ['The recommendation model', 'The data warehouse', 'The CDN', 'Billing (subscription management), for the entitlement'], a: 3,
        why: 'Billing knows the plan of each account and whether it may watch this title, so it grants the entitlement.' },
      { q: 'Players send a heartbeat every 10 seconds. With 200,000 viewers, how many events per second arrive?', o: ['2,000', '200,000', '20,000', '2,000,000'], a: 2,
        why: '200,000 ÷ 10 s = 20,000 heartbeat events per second, plus play, pause and stop events.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Delivery costs are too high. CDN traffic is billed by volume and the cache hit ratio is 90%. List three changes that would lower the bill, and what each costs you.',
      hint: 'Look at three places: how much data each viewer pulls, how often the CDN misses, and how traffic is bought.',
      solution: '1. Better encoding (more efficient codec or per-title ladders) so each hour needs fewer bits. Costs encoding work and device support checks.\n2. Raise the cache hit ratio (longer cache times, fewer unique URLs): fewer requests back to the origin. Costs some engineering and care with live content.\n3. Cap the top bitrate on small screens, or negotiate committed volume across two CDNs. Costs a little picture quality on phones, or a contract commitment.',
      lang: 'notes'
    }
  },
  'me-kpi-funnel': {
    quiz: [
      { q: 'Lumen Stream starts with 500,000 subscribers, gains 60,000 and loses 30,000. What is the monthly churn rate?', o: ['12%', '5.7%', '6%', '3%'], a: 2,
        why: 'Churn rate = churned ÷ start = 30,000 ÷ 500,000 = 6%.' },
      { q: 'Marketing costs ¥540m and brings 60,000 sign-ups. Each subscriber leaves ¥600 a month after costs. What is the payback period?', o: ['15 months', '9 months', '6 months', '90 months'], a: 0,
        why: 'CAC = ¥540m ÷ 60,000 = ¥9,000. Payback = ¥9,000 ÷ ¥600 = 15 months.' },
      { q: 'With ¥600 contribution a month and 6% churn, LTV is ¥10,000 against a ¥9,000 CAC. What does that tell you?', o: ['Growth is very profitable', 'Churn does not matter', 'CAC is too low', 'Growth barely pays for itself; cutting churn or CAC is urgent'], a: 3,
        why: 'LTV ÷ CAC ≈ 1.1×. Many teams aim for about 3×. At 4% churn, LTV rises to ¥15,000 (1.7×).' },
      { q: 'Net adds are positive every month. Why can that still hide a problem?', o: ['Net adds include ad revenue', 'Big launches can bring many sign-ups while churn keeps rising', 'Net adds are always negative', 'Net adds ignore new countries'], a: 1,
        why: 'Net adds = gross adds − churned. Strong gross adds can cover a growing leak, so report both.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Next month Lumen Stream expects 500,000 subscribers at the start, 50,000 gross adds and 4% churn. Work out churned, end subscribers and net adds, then say which KPI you would watch most closely and why.',
      hint: 'Churned = start × churn rate. End = start + gross adds − churned.',
      solution: 'Churned = 500,000 × 4% = 20,000. End = 500,000 + 50,000 − 20,000 = 530,000. Net adds = 30,000, the same as this month with 10,000 fewer sign-ups.\nWatch churn (and engagement of light viewers): it is the lever that raises LTV from ¥10,000 to ¥15,000 and makes growth pay.',
      lang: 'notes'
    }
  }
});
