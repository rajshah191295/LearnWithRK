/* Shipping & Ports track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples; prices are example prices. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['TEU', 'TEU（20フィート換算） · one 20-foot container; a 40-foot box is 2 TEU'],
        ['Liner / tramp', '定期船 / 不定期船 · fixed route and timetable / goes where the cargo is'],
        ['Shipping line', '船社 · runs the ships and sells space per box'],
        ['Terminal operator', 'ターミナルオペレーター · runs cranes, yard and gate under a lease'],
        ['Port management body', '港湾管理者 · in Japan usually the prefecture or city'],
        ['Forwarder', 'フォワーダー / 海貨業者 · arranges transport and port work for the cargo owner'],
        ['Customs broker', '通関業者 · files declarations for the importer or exporter'],
        ['Bill of lading (B/L)', '船荷証券 · receipt, evidence of contract, document of title'],
        ['Delivery order (D/O)', '荷渡指図書 · the line\'s release of an import box'],
        ['Free time · demurrage · detention', 'フリータイム · デマレージ · ディテンション · days before box charges start, in and out of the terminal']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['Utilisation (ship)', 'TEU booked ÷ TEU capacity · lines aim for 85%+ on main legs'],
        ['Crane productivity', 'moves ÷ crane hours · about 25–35 per hour at busy terminals'],
        ['Berth productivity', 'moves ÷ hours at berth · higher means shorter port stays'],
        ['Berth occupancy', 'hours occupied ÷ hours available · waiting grows fast above about 75–80%'],
        ['Yard utilisation', 'TEU in yard ÷ yard capacity · above about 75% means rehandles'],
        ['Import dwell time', 'gate-out − discharge · shorter frees the yard'],
        ['Truck turn time', 'gate-out − gate-in per truck · under 45–60 min is a common target'],
        ['Schedule reliability', 'arrivals within 1 day ÷ all arrivals · higher is better']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['TOS', 'terminal operating system · berth, yard, crane and gate plans; every box move'],
        ['Line booking & documentation', 'bookings, B/L, delivery orders, freight invoices'],
        ['Port community system (PCS)', 'shared hub between parties · messages, releases, status'],
        ['Customs system (Japan: NACCS)', 'declarations, duty, release decisions'],
        ['Gate OCR', 'cameras read box and truck numbers · gate-in/out events'],
        ['AIS', 'ship identity, position and speed broadcasts · input for ETA models'],
        ['EDI messages', 'BAPLIE (bay plan) · COPRAR (load/discharge list) · COARRI (done report) · CODECO (gate report)'],
        ['Data platform', 'copy of all events · KPI dashboards, forecasts, AI']
      ]
    },
    {
      h: 'Trade rules in one line',
      rows: [
        ['FOB', 'buyer pays sea freight; risk passes on board at the load port'],
        ['CIF', 'seller pays freight and insurance; risk still passes on board at the load port'],
        ['DAP', 'seller carries cost and risk to the named place; buyer pays import duty and tax'],
        ['Customs value (Japan)', 'CIF basis: goods + freight + insurance'],
        ['HS code', '6 digits worldwide, more nationally · sets the duty rate']
      ]
    },
    {
      h: 'Rules of thumb',
      rows: [
        ['Ships for a weekly loop', 'round-trip days ÷ 7'],
        ['Fuel and speed', 'fuel per day ≈ speed³; per voyage ≈ speed²'],
        ['CO₂ from fuel', 'about 3.114 t CO₂ per tonne of heavy fuel oil'],
        ['Point-to-point links', 'n × (n − 1) ÷ 2; through a hub: n'],
        ['Queue per hour', 'queue + arrivals − capacity (never below zero)']
      ]
    }
  ],
  project: {
    title: 'Terminal performance brief for Minato Container Terminal',
    intro: 'You are a consultant for Minato Container Terminal (fictional). Using one week of sample event data, build a short brief that measures the berth, yard and gate, finds the main bottleneck, and recommends one change with a pilot plan.',
    steps: [
      '<b>Map the process.</b> Draw the nine milestones of an import box and mark which system records each event.',
      '<b>Compute the KPIs.</b> From the starter data, work out crane productivity, berth productivity, berth occupancy, yard utilisation, import dwell and average truck turn time. Show each formula.',
      '<b>Build the scorecard.</b> One table: KPI, formula, this week, target, red/amber/green.',
      '<b>Find the bottleneck.</b> Pick the worst KPI and explain its cause in three lines, using the hourly truck arrivals.',
      '<b>Compare options.</b> At least three options with cost, time to deliver and expected effect.',
      '<b>Recommend and plan a pilot.</b> Who joins, how long, which KPIs prove success, and who must be told (lines, forwarders, truckers, the port management body).',
      '<b>Add risks.</b> One cyber or disruption risk to the plan, with a fallback.'
    ],
    starter: [
      '# Week 12 sample data · Minato Container Terminal (fictional)',
      'Berths: 2 · week = 168 h per berth',
      'Calls: 8 · hours at berth: 30, 26, 34, 30, 28, 36, 30, 38',
      'One call: 2,400 moves · 3 cranes × 25 h working · 30 h at berth',
      'Yard: capacity 12,000 TEU · average in yard 9,600 TEU',
      'Import boxes: average discharge → gate-out 75 h',
      'Trucks per hour 07:00–17:00: 20, 90, 110, 95, 60, 40, 45, 50, 40, 30, 20',
      'Gate capacity: 70 trucks per hour',
      'Truck turn times sample (min): 38, 45, 71, 49, 58, 51',
      'Targets: crane 30+/h · berth occupancy under 75% · yard under 75% · turn time under 45 min'
    ].join('\n'),
    done: [
      'Every KPI shows its formula and matches the data (for example berth occupancy 75%, yard 80%, turn time 52 min).',
      'The scorecard marks each KPI against its target.',
      'The bottleneck is backed by the hourly truck data, including the peak queue.',
      'Three options are compared on cost, time and effect, and one is recommended.',
      'The pilot names participants, duration, success KPIs and the people to inform.',
      'At least one disruption or cyber risk has a fallback.'
    ],
    stretch: [
      'Model the queue hour by hour with appointments (60 booked + 10 walk-in) and show the new peak.',
      'Write the brief\'s summary in Japanese for the terminal\'s general manager, using 港湾管理者, 海貨業者 and ドレージ correctly.',
      'Estimate how many driver hours a month the change saves for one trucking firm, against the 960-hour yearly overtime cap.'
    ]
  }
};
