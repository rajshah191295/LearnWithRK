/* How to Learn a New Domain Fast track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 13 lessons: why domain knowledge matters, the five questions, glossary building, reading a process,
 * interviewing, mapping systems and data, KPIs, regulations and risks, where IT and AI help, validating
 * understanding, the first two weeks in Japan, the cases-vs-pieces sprint, the domain map.
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'First week: the five questions',
      rows: [
        ['Who pays?', 'The customers whose money keeps the business alive; list the main types and how many'],
        ['For what?', 'The real product or service they pay for: not just “food”, but next-morning delivery in small lots'],
        ['How does money flow?', 'Who pays whom, when, on what terms: closing dates (締め日), payment terms, margins'],
        ['Key processes?', 'The chain from order to cash; every system touches one of these steps'],
        ['Key numbers?', 'Sales, margin, volumes, headcount, trucks, products: the scale you design for'],
        ['Unknowns', 'Write them as questions with an owner, never as guesses']
      ]
    },
    {
      h: 'Glossary (用語集)',
      rows: [
        ['Columns', 'Term (日本語) · reading · English · meaning · example · owner · version'],
        ['Synonyms', 'Several words for one thing (“PO”, “order”, 受注): choose one preferred term'],
        ['Homonyms', 'One word, two meanings (“delivery” = 出荷 or 納品?): split into two entries'],
        ['Units', 'Every quantity has a unit: ケース (case) / バラ (piece), 入数 = pieces per case'],
        ['Use it everywhere', 'Same words in tickets, screens, tests and minutes'],
        ['Common JP terms', '受注 order received · 出荷 shipment · 納品 delivery · 請求 invoice · 締め日 closing date · 入金 payment received']
      ]
    },
    {
      h: 'Processes, interviews, systems',
      rows: [
        ['Swimlanes', 'One lane per role; boxes = tasks, diamonds = decisions; arrows across lanes = handoffs'],
        ['As-is → to-be', 'Agree today’s real process (現行) with the people who do it, then design the target (新)'],
        ['Count the pain', 'Handoffs, retyping, waiting, exceptions; size with volume × minutes'],
        ['Good interview question', '“Walk me through yesterday’s first order.” Real, recent, open'],
        ['Exceptions and workarounds', '“What went wrong last week?” Side sheets and phone calls show where systems fail'],
        ['Systems map', 'Every system, sheet and paper form; flows with direction, frequency, automatic or manual'],
        ['Source of truth', 'One system owns each kind of master data; the others read it']
      ]
    },
    {
      h: 'KPIs (formula and what good looks like)',
      rows: [
        ['Four questions', 'Numerator · denominator · period · source'],
        ['Line fill rate', 'Lines shipped in full ÷ lines ordered; what the customer feels; higher is better'],
        ['Gross margin', '(Sales − cost of goods) ÷ sales; compare with the industry and with last year'],
        ['Days of stock', 'Average stock ÷ cost of goods × days; low enough to avoid waste, high enough to avoid shortages'],
        ['On-time delivery', 'Drops inside the promised window ÷ all drops; agree what “on time” means first'],
        ['Same name, two numbers', 'Give each formula its own name in the glossary']
      ]
    },
    {
      h: 'Rules, risks, opportunities, validation',
      rows: [
        ['Map rules to steps', 'Hygiene, labels, recalls, invoicing, personal data: which step does each rule touch?'],
        ['Risk score', 'Likelihood × impact (1–5 each); top risks become requirements and tests'],
        ['Size an opportunity', 'Volume × minutes × share saved → hours a day → yen a month'],
        ['IT, AI or process?', 'Rule-based → plain IT · messy input or forecasts → AI · broken handoff → process change first'],
        ['Before promising AI', 'Enough clean data? Who checks the output?'],
        ['Prove understanding', 'Explain it back · trace a real case · reconcile a real month · confidence map']
      ]
    },
    {
      h: 'Japan project habits',
      rows: [
        ['質問票', 'Send the question sheet before the 業務ヒアリング so people can check first'],
        ['持ち帰り', 'Some answers are taken back to confirm internally: log them with an owner and a date'],
        ['議事録', 'Minutes sent the next morning and confirmed in writing'],
        ['業務フロー図', 'Draw early, review with the client (レビュー), version it'],
        ['QA表', 'The list of open questions, owners, answers and dates'],
        ['Domain map', 'One page: actors and money, processes, systems, KPIs, rules and risks, glossary, open questions']
      ]
    }
  ],
  project: {
    title: 'Learn a new domain in one week and deliver a domain map',
    intro: 'Pick a business you do not know well (a dental clinic, a bakery chain, a parking operator, a client of your company) and learn it the way this track teaches. You hand in a one-page domain map and its supporting sheets, ready to review with a real person from that business.',
    steps: [
      '<b>Answer the five questions.</b> Who pays, for what, how money flows, the key processes and the key numbers. Use public sources and one conversation; write unknowns as questions.',
      '<b>Start the glossary.</b> At least 20 terms with meaning, an example and an owner; mark synonyms, homonyms and every unit.',
      '<b>Interview one person.</b> Send 10 open questions in advance, ask for a real recent example and for last week’s exceptions, then send a written summary.',
      '<b>Draw the as-is swimlane.</b> One core process with lanes, decisions and exception paths; count handoffs and manual steps.',
      '<b>Map systems and data.</b> Every system, sheet and paper form; mark manual flows and the source of truth for customers, products and prices.',
      '<b>Define three KPIs.</b> Numerator, denominator, period, source, and what good looks like.',
      '<b>List rules and risks.</b> Map each rule to a process step; score five risks by likelihood × impact.',
      '<b>Find two opportunities.</b> Size them in hours and yen, choose IT, AI or process change, and place them on a value vs effort grid.',
      '<b>Validate.</b> Explain it back to your interviewee, note corrections, and rate your confidence per area.',
      '<b>Deliver the domain map.</b> One page, versioned v1.0, with open questions and owners.'
    ],
    starter: [
      '# Domain map: <business> · v0.1 · <date> · owner: <you>',
      '',
      '## Actors and money',
      '- Who pays:            For what:            Money flow and terms:',
      '',
      '## Key processes (order to cash or equivalent)',
      '- Step 1 → Step 2 → … (link to the swimlane)',
      '',
      '## Systems and data',
      '- System | owner | data | flows in/out | manual? | source of truth for',
      '',
      '## KPIs',
      '- Name | numerator | denominator | period | source | good looks like',
      '',
      '## Rules and risks',
      '- Rule → process step',
      '- Risk | likelihood | impact | score | response',
      '',
      '## Glossary (top 10 of 20+)',
      '- Term | English | meaning | example | owner',
      '',
      '## Opportunities',
      '- Pain | volume × minutes | hours/day | ¥/month | IT / AI / process | effort',
      '',
      '## Open questions',
      '- Question | owner | due date | answer'
    ].join('\n'),
    done: [
      'The five questions are answered, and every unknown is written as a question',
      'The glossary has 20+ terms, with units, synonyms and homonyms marked',
      'The as-is swimlane shows lanes, decisions, exceptions and a handoff count',
      'The systems map names a source of truth for customers, products and prices',
      'Three KPIs have a formula, period, source and target',
      'Five risks are scored, and the top two have a response',
      'Two opportunities are sized in hours and yen and placed on value vs effort',
      'Someone from the business has reviewed the map, and their corrections are in v1.0'
    ],
    stretch: [
      'Draw the to-be swimlane for your best opportunity and count the handoffs saved.',
      'Reconcile one real number (a month’s sales or orders) against your model and explain any gap.',
      'Write the domain map and glossary in both Japanese and English.',
      'Turn the top risk and one glossary unit into acceptance tests (given / when / then).'
    ]
  }
};
