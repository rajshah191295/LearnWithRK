/* Telecommunications track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tcm-business-lines': {
    quiz: [
      { q: 'Aozora Telecom earns ¥1,200bn and spends ¥780bn on opex and ¥180bn on capex. How much cash is left after capex?',
        o: ['¥420bn', '¥1,020bn', '¥240bn', '¥600bn'], a: 2,
        why: 'EBITDA = 1,200 − 780 = ¥420bn; after capex of ¥180bn, ¥240bn is left. EBITDA alone overstates the cash a telco keeps.' },
      { q: 'What does an MVNO NOT own?',
        o: ['Its brand', 'Its own radio network', 'Its price plans', 'Its billing and customer care'], a: 1,
        why: 'An MVNO has its own brand, plans, billing and care, but rents radio capacity from a host operator.' },
      { q: 'Why do analysts look at service revenue more than total revenue?',
        o: ['Service revenue repeats every month and has a higher margin than handset sales', 'Handset revenue is not allowed in reports', 'Service revenue includes capex', 'Total revenue is only reported once every five years'], a: 0,
        why: 'Handset sales are large but low-margin and lumpy; recurring service revenue shows the health of the business.' },
      { q: 'Which business line usually brings the fewest customers but the biggest individual contracts?',
        o: ['Mobile', 'Fixed broadband', 'Wholesale', 'Enterprise'], a: 3,
        why: 'Enterprise sells lines, private networks, cloud links and IoT to companies, often on multi-year custom contracts.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new colleague asks why a telco with a 35% EBITDA margin is “not that profitable”. Write three short sentences that explain it with the Aozora numbers.',
      hint: 'Follow the waterfall: revenue, opex, EBITDA, capex, cash left.',
      solution: 'Aozora earns ¥1,200bn, and running the network and the business costs ¥780bn, so EBITDA is ¥420bn (35%). But the network must be rebuilt and upgraded every year: capex takes another ¥180bn (15% of revenue). Only ¥240bn is left for interest, tax, dividends and debt, so the margin looks high but the cash is much thinner.',
      lang: 'notes'
    }
  },
  'tcm-arpu-churn': {
    quiz: [
      { q: 'Kaze Mobile starts the month with 1,000,000 lines and loses 12,000. What is the monthly churn rate?',
        o: ['12%', '0.12%', '1.2%', '2.4%'], a: 2,
        why: '12,000 ÷ 1,000,000 = 1.2% a month, which is about 13.5% a year.' },
      { q: 'Gross adds are 14,000 and 12,000 lines leave. What are the net adds?',
        o: ['+2,000', '+26,000', '+14,000', '−2,000'], a: 0,
        why: 'Net adds = gross adds − churned lines = 14,000 − 12,000 = +2,000.' },
      { q: 'A line earns a ¥1,680 monthly margin and churn is 1.0% a month. What is its approximate lifetime value?',
        o: ['¥16,800', '¥140,000', '¥1,680,000', '¥168,000'], a: 3,
        why: 'LTV ≈ margin ÷ churn = 1,680 ÷ 0.010 = ¥168,000. At 1.2% churn it would be ¥140,000.' },
      { q: 'Why is ARPU divided by the average number of lines, not the starting number?',
        o: ['Because lines join and leave during the month, so revenue is earned by the average base', 'Because the starting number is secret', 'To make ARPU look higher', 'Because handset sales are included'], a: 0,
        why: 'Revenue accrues across the month while the base changes, so the average base is the fair divisor.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Marketing proposes a retention offer that costs ¥20,000 per customer and would cut churn from 1.2% to 1.0%. Using the lesson’s LTV numbers, is the offer worth it per customer? Explain in three lines.',
      hint: 'Compare the LTV at 1.2% churn and at 1.0% churn with the cost of the offer.',
      solution: 'At 1.2% churn LTV is about ¥140,000; at 1.0% it is about ¥168,000, a gain of about ¥28,000 per customer. The offer costs ¥20,000, so it adds roughly ¥8,000 per customer. It is worth it only if churn really falls that much, so test it first on a sample with a control group.',
      lang: 'notes'
    }
  },
  'tcm-value-chain': {
    quiz: [
      { q: 'Who licenses radio spectrum to operators in Japan?',
        o: ['The phone makers', 'The Ministry of Internal Affairs and Communications (MIC)', 'The tower companies', 'The largest operator'], a: 1,
        why: 'Spectrum is a public resource. In Japan MIC assigns it, and operators pay a yearly radio-use fee.' },
      { q: 'What is “backhaul”?',
        o: ['The links from cell sites back to the core network', 'The final link to a customer’s home', 'A refund for a dropped call', 'A type of handset'], a: 0,
        why: 'Backhaul carries traffic from sites to the core, over fibre or microwave. The last mile is the link to the customer.' },
      { q: 'Why do operators worry about becoming a “dumb pipe”?',
        o: ['Their pipes are too old', 'Apps carry no traffic', 'Apps capture the value on top while the operator only carries the traffic', 'Customers cannot use OTT apps on mobile'], a: 2,
        why: 'OTT apps earn from users and advertisers directly while the operator pays for the capacity they use.' },
      { q: 'Several operators rent space on the same mast. Who usually owns it?',
        o: ['The government', 'The handset maker', 'An OTT app company', 'A tower company'], a: 3,
        why: 'Tower companies own masts and rent them to several operators, which cuts costs, especially in rural areas.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You start an IT project at a mobile operator. Draw (in words) its value chain: list two upstream suppliers, the operator’s own jobs, and two parties downstream or on top.',
      hint: 'Upstream: what the operator buys. Middle: plan, build, run, sell. Downstream and on top: who pays and who rides on the network.',
      solution: 'Upstream: the government (spectrum licences), tower and fibre firms (sites, links) and network vendors (radio, transport, core). The operator plans coverage, builds and runs the network, and sells, bills and supports customers. Downstream: consumers and businesses who pay monthly, often via shops and agents; on top: OTT apps and handset makers who shape what customers experience.',
      lang: 'notes'
    }
  }
});
