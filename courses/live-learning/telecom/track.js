/* Telecommunications track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. People, companies and figures are fictional examples; Japan facts are kept structural.
 * General education, not legal advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Carrier / operator', '通信事業者 tsūshin jigyōsha · a company that runs a network and sells connections'],
        ['MNO / MVNO', '移動体通信事業者 / 仮想移動体通信事業者 · owns a radio network / rents one'],
        ['Subscriber (line)', '契約数 keiyakusū · one paying connection: a SIM or a fibre line'],
        ['Churn rate', '解約率 kaiyakuritsu · share of lines that leave in a period'],
        ['Net adds', '純増数 junzōsū · new lines minus lost lines'],
        ['Spectrum', '電波 denpa · radio frequencies, licensed by MIC'],
        ['Base station', '基地局 kichikyoku · radio site that serves one or more cells'],
        ['Service activation', '開通 kaitsū · switching a new line on'],
        ['Bill / price plan', '請求書 seikyūsho / 料金プラン ryōkin puran'],
        ['Outage', '通信障害 tsūshin shōgai · loss of service'],
        ['Secrecy of communications', '通信の秘密 tsūshin no himitsu · content and traffic data are protected'],
        ['Parallel run / migration', '並行稼働 heikō kadō / 移行 ikō']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like, rough guide)',
      rows: [
        ['ARPU', 'Service revenue ÷ average lines · stable or rising; compare only like-for-like definitions'],
        ['Churn rate', 'Lines lost ÷ lines at start · lower is better; about 1% a month is common for mobile'],
        ['Lifetime value (LTV)', 'ARPU × margin ÷ churn · well above SAC'],
        ['SAC payback', 'SAC ÷ monthly margin · shorter is better; under 2 years is a common aim'],
        ['EBITDA margin', 'EBITDA ÷ revenue · read together with capex intensity (capex ÷ revenue)'],
        ['Availability', 'Minutes up ÷ minutes in period · core and emergency services aim for 99.999%'],
        ['Drop rate', 'Dropped calls ÷ calls · lower is better; well under 1%'],
        ['Order to activate · fallout', 'Minutes from sale to working line · share of orders that get stuck; both low'],
        ['Revenue leakage', 'Chargeable usage not billed ÷ all chargeable usage · as close to 0 as possible']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['CRM (BSS)', 'Customers, contracts, care history · the single customer view'],
        ['Product catalogue (BSS)', 'Plans, options, prices, rules · drives orders and rating'],
        ['Order management (BSS)', 'Splits a sale into tasks and tracks them · order status, fallout'],
        ['Charging & billing (BSS)', 'Mediation, rating, invoices · usage records (CDRs), bills'],
        ['Inventory (OSS)', 'Numbers, SIMs, sites, ports, circuits'],
        ['Provisioning (OSS)', 'Switches services on in the network'],
        ['Assurance (OSS)', 'Alarms, faults, performance, tickets'],
        ['Data platform', 'Copies of usage, KPIs, churn and network models · reporting and AI']
      ]
    },
    {
      h: 'Network basics',
      rows: [
        ['Path of your data', 'Phone → cell (RAN) → backhaul → core → internet'],
        ['Cell capacity', 'Shared by active users: 600 Mbps ÷ 120 users = 5 Mbps each'],
        ['Handover', 'Moves an active session to the next cell; failures cause drops'],
        ['Core network', 'Checks the SIM, sets up sessions, routes traffic, counts usage'],
        ['Downtime per year', '99.9% ≈ 526 min · 99.99% ≈ 53 min · 99.999% ≈ 5 min'],
        ['Capex vs opex', 'Building the network (sites, radios, fibre) vs running it (energy, rent, staff)']
      ]
    },
    {
      h: 'Rules & risk (Japan, structure)',
      rows: [
        ['Regulator', 'MIC (総務省), the Ministry of Internal Affairs and Communications'],
        ['Radio Act (電波法)', 'Licences for spectrum and radio stations'],
        ['Telecommunications Business Act (電気通信事業法)', 'Services, secrecy of communications, consumer protection, competition'],
        ['Consumer duties', 'Explain before contract · contract document · initial cancellation within 8 days for many contracts'],
        ['Risk score', 'Likelihood (1–5) × impact (1–5) · recheck after controls'],
        ['Personal data', 'APPI (個人情報保護法) plus secrecy of communications for traffic data']
      ]
    },
    {
      h: 'Japan market',
      rows: [
        ['Players', 'Four MNOs (three established, one full launch in 2020) · many MVNOs'],
        ['Brands', 'Main brand → sub-brand → online-only plan → MVNO budget SIM'],
        ['Price story', '2019 law change (plan and handset prices separated) · 2020 government push · 2021 online plans'],
        ['Loyalty', 'Bundles with home fibre and power; points and payment ecosystems (経済圏)'],
        ['Enterprise', 'Local 5G (ローカル5G) licences since 2019 · carrier private 5G services'],
        ['Working style', '根回し before meetings · 稟議 approvals · detailed specs and test evidence']
      ]
    }
  ],
  project: {
    title: 'A monthly KPI and retention review for an MVNO',
    intro: 'You support Tsubame SIM (fictional), a budget MVNO. Using one month of its figures, build a one-page review for the management meeting: subscriber and value KPIs, billing and order quality, and a verdict on a proposed retention campaign.',
    steps: [
      '<b>Subscriber flow.</b> From the starter, compute churn rate, net adds, lines at month end and the average base.',
      '<b>Value per line.</b> Compute ARPU, the monthly margin per line, lifetime value (LTV) and how many months it takes to pay back the acquisition cost (SAC).',
      '<b>Billing quality.</b> Follow the usage records from network to bill. How many were removed as duplicates, rejected, or lost before billing? Which number is revenue leakage?',
      '<b>Order quality.</b> Compute order fallout and say which systems you would check first.',
      '<b>Retention campaign.</b> Work out precision, lines kept, value, cost and net value of the proposed campaign. Would you run it as it stands? Propose one change.',
      '<b>One page.</b> Headline first, a small KPI table, then three actions with an owner each; English or Japanese.'
    ],
    starter: [
      '# Tsubame SIM (fictional) · one month',
      'Lines at start 800,000 · gross adds 18,000 · lines lost 12,000',
      'Service revenue ¥1,766.6M · margin 30% · SAC ¥12,000 per new line',
      'Usage records from network 10,000,000 · duplicates removed 20,000 · rejected 40,000 · rated and billed 9,900,000',
      'Orders 18,500 · stuck orders 555',
      'Campaign idea: offer ¥1,500 to the riskiest 5% of lines (40,000)',
      'Model: the riskiest 5% holds 35% of next month’s churners · the offer keeps 30% of them'
    ].join('\n'),
    done: [
      'Churn, net adds and the average base computed (check: churn 1.5%, net adds +6,000, average 803,000)',
      'ARPU, LTV and SAC payback computed (check: ARPU ¥2,200, LTV ¥44,000, payback about 18 months)',
      'Usage records reconciled at each step, with leakage identified (check: 40,000 records lost after mediation, about 0.4%)',
      'Order fallout computed with a first place to look (check: 3.0%)',
      'Campaign verdict with numbers (check: kept 1,260, value ¥55.44M, cost ¥60M, net −¥4.56M) and one improvement'
    ],
    stretch: [
      'Find the offer price at which the campaign breaks even, and the precision it would need at ¥1,500.',
      'Add a control group to the campaign design and say how big it should be.',
      'Write the page in Japanese using the glossary terms.'
    ]
  }
};
