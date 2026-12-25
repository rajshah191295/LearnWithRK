/* Smart Cities track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Laws and programmes as of 2026, described by structure. People, towns, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Smart city', 'スマートシティ · data and connected tech used to improve services, judged by outcomes'],
        ['Urban data platform', '都市OS · the shared hub that collects, stores and serves city data through APIs'],
        ['Public-private partnership', '官民連携 (PPP) · a company invests and earns over a long contract'],
        ['Digital twin', 'デジタルツイン · a city model kept up to date with live data'],
        ['Open data', 'オープンデータ · data published for anyone to reuse'],
        ['Personal information', '個人情報 · data that can identify a person (APPI)'],
        ['On-demand transport', 'オンデマンド交通 · shared vehicles that run when booked'],
        ['Evacuation instruction', '避難指示 · issued by the mayor of the municipality']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['Cost per outcome', 'total cost ÷ outcomes (rides, crashes avoided) · falls over time, compared across projects'],
        ['Simple payback', 'cost ÷ yearly savings · a few years for lighting retrofits'],
        ['Effect vs comparison', 'pilot change − comparison change · set the comparison area before results'],
        ['Device health', 'devices offline ÷ all devices · low, and every silent device known'],
        ['Detection time', 'time from failure to alert · minutes, not hours, for safety feeds'],
        ['Recall / precision', 'hits ÷ real events / hits ÷ alerts · chosen with the cost of a miss in mind']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['Sensors and gateways', 'measure and relay · readings, battery, status'],
        ['Networks (LPWA, mobile, fibre)', 'carry data · small messages, video, fixed sites'],
        ['Data hub', 'ingest, store, catalog, APIs · time series, asset register, access rules'],
        ['Edge AI box', 'analyses on the device · counts only, no images leave'],
        ['Digital twin', 'model + live data + simulation · 3D city model, signal timings, counts'],
        ['Open data portal', 'publishes datasets · counts with small cells suppressed']
      ]
    },
    {
      h: 'Questions to ask first',
      rows: [
        ['Whose problem?', 'a resident need and a department that owns the service'],
        ['Who pays to run it?', 'a 10-year cost by year and by payer, before any grant'],
        ['Who owns the data?', 'the city: open APIs, export rights, an exit plan'],
        ['What could go wrong?', 'privacy, security, silent sensors, a single point of failure'],
        ['How will we know?', 'an outcome KPI, a baseline and a comparison area']
      ]
    },
    {
      h: 'Japan notes (as of 2026)',
      rows: [
        ['Society 5.0', 'the national vision: technology for social problems'],
        ['APPI', 'Act on the Protection of Personal Information; local governments follow the same rules since 2023'],
        ['Project PLATEAU', 'open 3D city models led by the land ministry (MLIT)'],
        ['Fiscal year', 'April to March: budgets, pilots and contracts follow it'],
        ['Buyers', 'about 1,700 municipalities, most of them small']
      ]
    }
  ],
  project: {
    title: 'A One-Page Smart City Plan for a Small Town',
    intro: 'Pick one real problem in a small town (real or fictional) and write a one-page plan a mayor could approve. It brings together the whole track: problem-first design, money, data, privacy, risk and outcomes.',
    steps: [
      '<b>Pick the problem.</b> One resident problem and the department that would own the service (for example late buses, full bins, dark streets, flood warnings).',
      '<b>Read it down.</b> Write the four layers: problem → service → data → devices. Keep data to the minimum.',
      '<b>Cost it.</b> A 10-year table: build cost, yearly running cost, and who pays each line (grant, partner, town).',
      '<b>Design the data.</b> Which datasets, which catalog tier (open, shared, restricted), and the open API and export terms for suppliers.',
      '<b>Check privacy and security.</b> If people could be identified, how you avoid it (edge processing, counts only); list the top 3 security risks with likelihood × impact.',
      '<b>Plan for failure.</b> What happens when a sensor goes silent: the alert, the fallback and who acts.',
      '<b>Define success.</b> One outcome KPI with a baseline, a comparison area chosen now, and a leading KPI.'
    ],
    starter: [
      '# Plan: <town> · <problem>',
      'Owner: <department>',
      '',
      '## Four layers',
      'Problem: ...',
      'Service: ...',
      'Data: ...',
      'Devices: ...',
      '',
      '## 10-year cost (¥ million)',
      'Year | Build | Run | Grant | Partner | Town',
      '',
      '## Data and suppliers',
      'Datasets and tier: ...',
      'Open API / export / exit: ...',
      '',
      '## Privacy and security',
      'Personal data? How avoided: ...',
      'Risk | Likelihood | Impact | Score | Control',
      '',
      '## Failure plan',
      'Silence alert after ... minutes; fallback: ...',
      '',
      '## Success',
      'Outcome KPI, baseline, comparison area, leading KPI: ...'
    ].join('\n'),
    done: [
      'The problem names residents and an owning department, not a technology.',
      'The 10-year table shows running costs after any grant and who pays them.',
      'Every dataset has a tier, and supplier terms include open API and data export.',
      'Privacy is handled by design (no faces, counts only, small cells suppressed) where people are involved.',
      'At least three security risks are scored, with a control for each.',
      'There is a silence alert and a fallback for each critical feed.',
      'One outcome KPI has a baseline and a comparison area chosen in advance.'
    ],
    stretch: [
      'Turn it into a shared service for three neighbouring towns and split the running cost.',
      'Write the scoring criteria a town would use to tender it (technical and price points).',
      'Prepare a Japanese version of the one-page plan for a town meeting.'
    ]
  }
};
