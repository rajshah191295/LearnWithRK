/* Chemicals & Materials track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. People, companies and figures are fictional examples (Asanagi Chemical is not a real company).
 * General education, not legal or safety-engineering advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Feedstock', '原料 genryō · raw material a plant converts: naphtha, gas, salt, minerals'],
        ['Cracker', 'エチレンプラント · furnace plant that breaks feedstock into ethylene and propylene'],
        ['Kombinat', 'コンビナート · coastal complex of plants sharing pipelines and utilities'],
        ['Commodity chemical', '汎用化学品 hanyō kagakuhin · sold on spec; profit is the spread'],
        ['Specialty chemical', '機能性化学品 kinōsei kagakuhin · sold on performance and value-in-use'],
        ['Batch / continuous', 'バッチ生産 / 連続プロセス · repeat a cycle / flow without stopping'],
        ['Turnaround', '定期修理 teiki shūri · planned full shutdown for inspection'],
        ['Yield', '収率 shūritsu · product ÷ feed (= conversion × selectivity)'],
        ['Conversion / selectivity', '転化率 / 選択率 · share that reacted / share of that which became product'],
        ['Safety data sheet', '安全データシート (SDS) · 16-section hazard document under GHS'],
        ['Chemical Substances Control Law', '化審法 kashinhō · Japan’s review of new substances'],
        ['Management of change', '変更管理 henkō kanri · review before any change (MOC)'],
        ['Near miss', 'ヒヤリハット hiyari-hatto · could have caused harm but did not']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like, rough guide)',
      rows: [
        ['Yield', 'Product ÷ feed · higher is better; compare the same product week by week'],
        ['First-time-right', 'Batches in spec at first test ÷ batches started · aim for 95%+ on mature products'],
        ['On-stream factor', 'Running hours ÷ hours in period · continuous plants aim for well above 90%'],
        ['Energy intensity', 'GJ ÷ tonnes of good product · lower is better; drives cost and CO₂'],
        ['Cycle time', 'Batch start to next batch start, cleaning included · shorter means more capacity'],
        ['Spread', 'Product price − feedstock cost per kg · the commodity profit driver; watch the cycle'],
        ['Utilisation', 'Output ÷ capacity · low utilisation spreads fixed costs thin']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['DCS + HMI', 'Runs control loops every second · tags, set points, alarms'],
        ['SIS', 'Independent safety trips · trip limits, demand and test records'],
        ['Historian', 'Time series of every tag, compressed, kept for years · read via the DMZ copy'],
        ['LIMS', 'Samples, tests, specs, certificates of analysis · join by sample time'],
        ['MES / batch system', 'Orders → batches, recipes (ISA-88), electronic batch records'],
        ['ERP', 'Sales orders, stock, cost, product master and SDS versions'],
        ['Regulatory / EHS system', 'Substance inventories, registrations, SDS and label authoring']
      ]
    },
    {
      h: 'Safety & regulation',
      rows: [
        ['HAZOP', 'Guide word + parameter = deviation → causes, consequences, safeguards'],
        ['LOPA', 'Start frequency × failure chance of each independent layer vs a target'],
        ['SIL 2', 'Safety function that fails on demand between 1 in 100 and 1 in 1,000'],
        ['REACH (EU)', 'Register with ECHA from 1 t a year per company; “no data, no market”'],
        ['CSCL (Japan) / TSCA (US)', 'New substances notified and reviewed before they are made or imported'],
        ['GHS', 'Common hazard classes, pictograms, signal words (Danger / Warning), 16-section SDS']
      ]
    },
    {
      h: 'Rules of thumb',
      rows: [
        ['Down the chain', 'Less volume, more value per kg'],
        ['Commodity vs specialty', 'Cost and uptime vs R&D, support and approvals'],
        ['Data first', 'Know which box holds the data before any AI idea'],
        ['Models in plants', 'Advise first; the DCS and SIS still decide; MOC before rollout'],
        ['Every change is a change', 'Materials, suppliers and software too, if they can alter the chemistry']
      ]
    }
  ],
  project: {
    title: 'Plant Data and AI Opportunity Brief for a Resin Site',
    intro: 'You are the consultant for the fictional Asanagi Chemical resin site. Write a short brief that maps its value chain position, its systems and KPIs, and ranks three digital or AI use cases with a value case, a safety check and a plan that fits a Japanese client.',
    steps: [
      '<b>Position the site.</b> Say where it sits on the value chain (feedstock → base → polymers → specialties → customers) and whether it is more commodity or specialty, with one reason.',
      '<b>Draw the system map.</b> Field, DCS, SIS, historian, DMZ copy, LIMS, MES and ERP, with one line on the data each holds.',
      '<b>Compute this week’s KPIs.</b> Use the starter data: yield, first-time-right, on-stream factor and energy intensity.',
      '<b>List five use cases.</b> Soft sensor, predictive maintenance, APC, materials informatics, generative AI for SDS. Score each 1–5 on value and on data readiness.',
      '<b>Size the top one in yen.</b> Show the formula and the numbers, e.g. batches avoided × cost per rework.',
      '<b>Check safety and regulation.</b> Is the model advisory? Which HAZOP node or SIS function could it touch? What does MOC need? Does it change any product, so SDS or registrations must change?',
      '<b>Plan the decision.</b> Discovery, pilot and rollout phases with weeks, plus who to meet for nemawashi before the ringi.'
    ],
    starter: [
      '# Asanagi Chemical, resin line 2 (fictional), last week',
      'Feed used:            240 t',
      'Feed reacted:         216 t',
      'Good product:         180 t',
      'Batches started:      20     met spec first time: 18',
      'Running hours:        156 of 168',
      'Energy used:          540 GJ',
      'Reworked batches:     8 a month, ¥1.6 M each',
      'Lab viscosity test:   every 4 h',
      '',
      '# Hand in',
      '- 1 page: position, system map, KPI table',
      '- 1 page: use-case scores, value case, safety and MOC check, plan'
    ].join('\n'),
    done: [
      'The value chain position and commodity/specialty call are stated with a reason',
      'The system map has every layer and the DMZ, with no direct office path to the DCS',
      'KPIs are right: yield 75%, first-time-right 90%, on-stream 92.9%, energy 3.0 GJ/t',
      'Five use cases are scored on value and readiness, and the top one is sized in yen',
      'The safety check keeps the SIS independent and names the MOC steps',
      'The plan has a pilot before rollout and time for nemawashi and ringi'
    ],
    stretch: [
      'Add a LOPA for one hazard on the line and show whether the target is met.',
      'Write the same brief in Japanese for the plant manager.',
      'Add a carbon view: CO₂ per tonne from the energy data and one reduction idea.'
    ]
  }
};
