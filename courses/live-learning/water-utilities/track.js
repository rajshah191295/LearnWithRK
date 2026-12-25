/* Water & Utilities track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. People, companies and figures are fictional examples; Japan facts are structural, as of 2026. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Water supply', '上水道 jousuidou · source, treatment and distribution of drinking water'],
        ['Sewerage', '下水道 gesuidou · collecting and treating wastewater'],
        ['Water treatment plant', '浄水場 jousuijou · turns raw water into drinking water'],
        ['Distribution reservoir', '配水池 haisuichi · stores treated water and keeps pressure'],
        ['Main / service pipe', '配水管 haisuikan / 給水管 kyuusuikan · street pipe / pipe to a building'],
        ['Basic / volumetric charge', '基本料金 kihon ryoukin / 従量料金 juuryou ryoukin'],
        ['Revenue water ratio', '有収率 yuushuuritsu · billed volume ÷ input volume'],
        ['Leakage', '漏水 rousui · water lost from pipes and joints'],
        ['Earthquake-resistant pipe', '耐震管 taishinkan · joints that hold when the ground moves'],
        ['Wider-area cooperation', '広域化 kouikika · towns sharing plants, staff or whole utilities']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like, rough guide)',
      rows: [
        ['Non-revenue water', '(input − billed) ÷ input · lower is better; under 10% is strong, 30%+ is poor'],
        ['Leakage per connection', 'real losses ÷ connections, L a day · compare DMAs and years; falling is good'],
        ['Cost recovery ratio', 'average price ÷ cost per m³ · 100% or more means charges cover the cost'],
        ['Renewal rate', 'km renewed a year ÷ total km · 1% means a 100-year cycle; below that the backlog grows'],
        ['Breaks per 100 km', 'main breaks a year ÷ km × 100 · low and stable or falling'],
        ['Quality compliance', 'tests passed ÷ tests taken · 100%, with every failure investigated'],
        ['Earthquake-resistant share', 'resistant km ÷ total km, trunk mains first · rising every year']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['SCADA + historian', 'Watch and control plants and pumps in real time · flows, pressures, levels, quality'],
        ['GIS', 'Asset register on a map · every pipe, valve and hydrant with an asset ID'],
        ['Billing (CIS)', 'Customers, meters, tariffs and bills · billed volume by customer and DMA'],
        ['AMI head-end + MDM', 'Collect and check smart-meter reads · hourly consumption'],
        ['Work management', 'Repairs and work orders · breaks, causes, repair times by asset ID'],
        ['Data platform', 'Joins everything by asset ID, meter ID and DMA ID · KPIs, models, dashboards']
      ]
    },
    {
      h: 'Water balance and money',
      rows: [
        ['System input', '= authorized consumption + water losses'],
        ['Authorized', '= billed (metered + unmetered) + unbilled (firefighting, flushing)'],
        ['Losses', '= apparent (meters, theft, data) + real (leaks, bursts, overflows)'],
        ['NRW', '= input − billed = unbilled + apparent + real'],
        ['Value of losses', 'real × production cost; apparent × average price'],
        ['Night flow', 'leakage = (MNF − legitimate night use) × night-day factor (hours)']
      ]
    },
    {
      h: 'Risk and incidents',
      rows: [
        ['Pipe risk', 'likelihood (material, age, breaks, soil) × consequence (size, critical users)'],
        ['Water safety plan', 'hazard → barrier → monitor → response, source to tap'],
        ['Burst order', 'confirm → isolate → back-feed → look after people → repair → flush and test → restore slowly'],
        ['Chlorine at the tap (Japan)', 'at least 0.1 mg/L free chlorine'],
        ['OT security', 'SCADA on its own network; data out by one-way copy; offline backups; manual drills']
      ]
    }
  ],
  project: {
    title: 'Mini project: a loss-reduction and renewal plan for a small town',
    intro: 'You are an analyst for the fictional Minato Town Water Bureau. Using its one-page data set, build a water balance, find the worst zones, rank pipes for renewal and present a one-page plan with KPIs and payback.',
    steps: [
      '<b>Water balance.</b> From the data, work out authorized consumption, losses, real losses and NRW (m³ and %). Value real and apparent losses in yen a year.',
      '<b>Find the worst zone.</b> For each DMA, compute leakage from the night flow and litres per connection per day. Rank the zones.',
      '<b>Rank pipes.</b> Score the five pipes as likelihood × consequence. Choose two to renew with the budget and say why.',
      '<b>Pick levers.</b> For the worst zone, propose pressure management, leak survey or repairs, with the expected m³ a day saved.',
      '<b>KPIs and payback.</b> Show NRW %, leakage per connection and renewal rate before and after, and the payback of your plan.',
      '<b>One page.</b> Write it for the town council: the problem, the plan, the cost, the payback and the risks.'
    ],
    starter: [
      '# Minato Town Water Bureau (fictional), m³ a day',
      'System input 20,000 · billed 16,600 (metered 16,400 + unmetered 200)',
      'Unbilled authorized 300 · apparent losses (estimate) 700',
      'Production cost ¥45 per m³ · average price ¥180 per m³',
      '',
      '# DMAs: connections, MNF m³/h, legitimate night use m³/h',
      'Minato-1: 2,500 · 12.0 · 5.0',
      'Minato-2: 3,000 · 9.0 · 6.0',
      'Minato-3: 1,800 · 14.0 · 3.5',
      'Night-day factor: 20 hours',
      '',
      '# Pipes: id, built, likelihood 1-5, consequence 1-5, cost ¥M',
      'M-11, 1966, 4, 2, 60 · M-23, 1975, 3, 5, 90 · M-31, 1970, 5, 2, 50',
      'M-42, 1988, 2, 4, 70 · M-57, 1981, 4, 4, 80',
      'Renewal budget this year: ¥150M · mains 300 km · renewed last year 2 km'
    ].join('\n'),
    done: [
      'NRW is 3,400 m³ a day (17%), and real losses are 2,400 m³ a day.',
      'Leakage per DMA is 140, 60 and 210 m³ a day, so Minato-3 (about 117 L per connection per day) ranks first.',
      'Pipe scores are 8, 15, 10, 8 and 16; the plan renews M-57 and M-31 (¥130M) or explains a different choice within ¥150M.',
      'The plan states a payback in years, using the production cost for real losses and the price for apparent losses.',
      'The council page fits on one page and names at least two risks, for example wrong valve data or crew capacity.'
    ],
    stretch: [
      'Estimate how much the renewal rate (2 km of 300 km) must rise for a 100-year cycle, and what that costs.',
      'Add a smart-meter pilot for 500 homes: what data would you collect and which KPI would show success?',
      'Write the first resident message for a burst main in Minato-3, using the incident lesson as a guide.'
    ]
  }
};
