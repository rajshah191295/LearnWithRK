/* Power Generation & Power Plants track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Market shares are approximate; companies and plant figures are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Power plant', '発電所 (hatsudensho) · a site with one or more generating units'],
        ['Thermal power', '火力発電 (karyoku hatsuden) · LNG, coal or oil burned to make steam or drive a gas turbine'],
        ['Nuclear power', '原子力発電 (genshiryoku hatsuden) · fission heat makes steam'],
        ['Hydro power', '水力発電 (suiryoku hatsuden) · falling water spins a turbine'],
        ['Pumped storage', '揚水発電 (yousui hatsuden) · pump water up when power is cheap, release it at the peak'],
        ['Combined cycle', 'コンバインドサイクル · gas turbine + steam turbine on its exhaust heat'],
        ['Load dispatch centre', '中央給電指令所 (chuuou kyuuden shireisho) · sends MW targets to units'],
        ['Periodic inspection', '定期検査 / 定期事業者検査 · statutory inspection during a planned outage'],
        ['Trip', 'トリップ · automatic emergency shutdown by the protection system'],
        ['Blackout', 'ブラックアウト · loss of supply over a whole area']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['Capacity factor', 'MWh made ÷ (rated MW × hours) · shows use; depends on economics as much as health'],
        ['Availability factor', 'hours able to run ÷ hours in period · higher is better; 90%+ is common for well-run units'],
        ['Forced outage rate', 'forced outage h ÷ (running h + forced outage h) · lower is better; a few % or less'],
        ['Heat rate', 'fuel energy in ÷ kWh out (kJ/kWh) · lower is better; a modern CCGT is around 6,000'],
        ['Efficiency', '3,600 ÷ heat rate · about 40% for a good steam unit, about 60% for a modern CCGT'],
        ['Ramp rate', 'MW per minute a unit can change · faster = more flexible and more valuable']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['DCS', 'runs the unit\'s control loops · setpoints, measurements, valve positions'],
        ['Safety system (SIS / protection)', 'trips the unit when a limit is passed · independent sensors and logic'],
        ['SCADA + RTUs', 'watch and control remote dams and substations · status, flows, gate positions'],
        ['Historian', 'stores every tag for years · time-series data for KPIs, trends and AI'],
        ['CMMS', 'maintenance work orders and history · assets, tasks, spare parts, costs'],
        ['Outage planning tool', 'schedules tasks and the critical path · durations, links, resources']
      ]
    },
    {
      h: 'Plant types at a glance',
      rows: [
        ['Coal steam unit', 'steady, cheap fuel, high CO₂ · slow to start'],
        ['LNG combined cycle', 'efficient, flexible, lower CO₂ than coal · fuel price swings'],
        ['Gas or oil peaker', 'starts fast, runs few hours · expensive per kWh'],
        ['Nuclear', 'very low running cost, steady output · long safety reviews and high capital cost'],
        ['Hydro / pumped storage', 'fast starts, balancing · limited by water and sites']
      ]
    },
    {
      h: 'Japan context (check the latest data)',
      rows: [
        ['Grid frequency', 'east 50 Hz, west 60 Hz · converter stations link them'],
        ['After 2011', 'reactors stopped; from Sept 2013 to Aug 2015 none generated; thermal filled the gap'],
        ['Regulators', 'nuclear: NRA (2012) · other plants: Electricity Business Act under METI'],
        ['Market reforms', 'OCCTO 2015 · full retail competition 2016 · grid companies separated 2020'],
        ['FY2040 aim (2025 plan)', 'renewables 40–50% · nuclear about 20% · thermal 30–40%']
      ]
    }
  ],
  project: {
    title: 'Fleet performance and outage brief for a fictional generator',
    intro: 'You are the new performance analyst at the fictional Kinan Power, which runs three units. Turn one year of their numbers into KPIs, spot the unit that needs attention, and plan next spring\'s outage, as a two-page brief in English with a Japanese glossary.',
    steps: [
      '<b>Check the hours.</b> For each unit, confirm running + standby + planned + forced hours = 8,760.',
      '<b>Compute KPIs.</b> Capacity factor, availability factor, forced outage rate, heat rate and efficiency for each unit.',
      '<b>Read them together.</b> Which unit is unreliable, which is just not called on, and which burns too much fuel? One sentence each.',
      '<b>Price the gap.</b> If Unit B\'s heat rate returned to its 6,100 kJ/kWh design value, how much fuel (GJ and ¥ at ¥2,000/GJ) would it save a year?',
      '<b>Plan the outage.</b> Unit C\'s gas-turbine inspection: tasks A 3, B 5, C 10, D 6 (in a chain), E 12 and F 15 in parallel after A, then G 3 after all. Find the critical path, the length and the float.',
      '<b>Shorten it safely.</b> Propose one change that saves at least 2 days, price one outage day (MW × 24 × ¥3,000/MWh), and name one risk and its plan B.',
      '<b>Write the brief.</b> Two pages: KPI table, three findings, outage plan, and a JP/EN glossary of 8 terms.'
    ],
    starter: [
      '# Kinan Power (fictional), last year',
      'unit  type      MW   run_h  standby_h  planned_h  forced_h  MWh        fuel_GJ',
      'A     coal      600  7,100  700        840        120       3,834,000  35,656,200',
      'B     LNG CCGT  450  5,200  2,880      504        176       2,106,000  13,604,760',
      'C     LNG CCGT  450  4,300  3,868      560        32        1,763,000  10,754,300',
      '',
      '# Checks to start from',
      'Unit A capacity factor = 3,834,000 ÷ (600 × 8,760) = 72.9%',
      'Unit B heat rate = 13,604,760 GJ ÷ 2,106,000 MWh = 6,460 kJ/kWh'
    ].join('\n'),
    lang: 'notes',
    done: [
      'Hours add up to 8,760 for every unit',
      'All five KPIs are computed for each unit, with formulas shown',
      'Unit B\'s heat-rate gap is priced in GJ and yen',
      'The outage critical path, length and float are correct',
      'One saving of 2+ days is proposed, priced and paired with a risk and plan B',
      'The brief has a JP/EN glossary of at least 8 terms'
    ],
    stretch: [
      'Plot a monthly capacity-factor chart for each unit and explain the seasons.',
      'Draft the outage report header in Japanese (件名, 目的, 工程, 担当).',
      'Sketch where an anomaly-detection tool would get its data, using Purdue levels.'
    ]
  }
};
