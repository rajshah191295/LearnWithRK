/* Environment & ESG Reporting track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'esg-what-why': {
    quiz: [
      { q: 'Which topic belongs under G (governance)?', o: ['Water used by the plants', 'Worker safety', 'How the board checks management', 'Packaging waste'], a: 2,
        why: 'Governance is how the company is run and controlled: the board, ethics, controls and pay. Water and waste are E; safety is S.' },
      { q: 'Why does a lender ask Hoshizora for ESG data?', o: ['To write a marketing story', 'Because ESG issues change credit risk, and green loans need proof', 'Because lenders must publish the company’s report', 'To set the company’s tax rate'], a: 1,
        why: 'Lenders care whether the borrower can repay. Energy prices, rules and disruption change that, and green or sustainability-linked loans need evidence.' },
      { q: 'Hoshizora uses 30 GWh a year and power rises by ¥5 per kWh. What is the extra cost?', o: ['¥15M', '¥1,500M', '¥6M', '¥150M'], a: 3,
        why: '30,000,000 kWh × ¥5 = ¥150,000,000 = ¥150M, which is 12.5% of its ¥1,200M operating profit.' },
      { q: 'Which sentence describes ESG best?', o: ['Decision-useful data on risks to the company and its impacts on others', 'A charity budget for good causes', 'A rating that every company gets from the government', 'A list of marketing claims'], a: 0,
        why: 'ESG is about information people use to make decisions: risks that can reach cash flow, and impacts on people and the planet.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A board member says “ESG is just PR, we make snacks.” Give two concrete ways an E, S or G issue could reach Hoshizora’s profit, with a rough number for one of them.',
      hint: 'Think of energy prices, a supplier scandal, a food safety recall, or a customer who drops you for missing data.',
      solution: '1. Energy (E): 30 GWh a year × ¥5 more per kWh = ¥150M a year, 12.5% of operating profit.\n2. Suppliers (S): forced labour found at a palm-oil supplier → a big retailer pauses orders until it is fixed.\n3. Governance (G): weak controls → a misstated report, fines and a higher cost of capital.\nESG data lets the board see these risks before they hit the accounts.',
      lang: 'notes'
    }
  },
  'esg-reporting-chain': {
    quiz: [
      { q: 'Who is the best “data owner” for a plant’s electricity use?', o: ['The external assurer', 'The plant manager who reads the meters and bills', 'A rating firm', 'The investor relations team'], a: 1,
        why: 'The data owner produces and signs off the number at the source. The assurer checks it later; raters and IR use it.' },
      { q: 'What does the reporting boundary say?', o: ['The deadline for the report', 'The maximum emissions allowed', 'Which entities and sites are included', 'Who may read the report'], a: 2,
        why: 'The boundary defines which companies and sites count. Ideally it matches the financial statements.' },
      { q: 'How do ESG rating firms mainly earn money?', o: ['By selling scores and data to investors', 'By charging fines to companies', 'From government grants only', 'By selling assurance'], a: 0,
        why: 'Raters collect company data, score it and sell the scores to investors. Assurance is done by audit and assurance firms.' },
      { q: 'Hoshizora’s year ends on 31 March. When should its ESG data period end?', o: ['31 December, like the calendar', 'Whenever the data is ready', 'It does not matter', '31 March, the same as the accounts'], a: 3,
        why: 'The ESG reporting period should match the financial year, so readers can relate the two and both fit in the same annual report.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Draw Hoshizora’s ESG reporting chain for one metric, water use, from source to reader. Name the owner at each step and one check that should happen.',
      hint: 'Start at the water meter or the water bill at each plant. Who reads it, who adds it up, who checks it, who uses it?',
      solution: 'Plant water meter / bill → plant manager enters monthly m³ (owner; check: compare with last year) → sustainability team adds up 6 plants (check: all 12 months present, units in m³) → report (check: same boundary as the accounts) → assurer samples bills (check: trace to evidence) → investors, raters, customers.',
      lang: 'notes'
    }
  },
  'esg-materiality': {
    quiz: [
      { q: 'Crop prices scored 5 for financial effect and 2 for impact. Under which lens is the topic material (cut-off 3)?', o: ['Impact only', 'Financial and double', 'Neither', 'Impact and double'], a: 1,
        why: 'Its financial score passes (5 ≥ 3), so it is in under the financial lens, and double materiality keeps anything that passes either test.' },
      { q: 'Which standards use double materiality?', o: ['ISSB and SSBJ', 'GRI only', 'CSRD with ESRS', 'TCFD'], a: 2,
        why: 'The EU’s CSRD and its ESRS standards use double materiality. ISSB and SSBJ use financial materiality; GRI focuses on impact.' },
      { q: 'Of the 6 topics, 3 pass the financial test, 4 pass the impact test and 5 pass either. Why is the double count not 7?', o: ['Two topics pass both tests and are counted once', 'One topic was deleted', 'Double materiality uses a higher cut-off', 'GRI topics are excluded'], a: 0,
        why: 'Climate and food safety pass both tests. A topic that passes both is still only one topic: 3 + 4 − 2 = 5.' },
      { q: 'A packaging levy is announced. What happens to packaging waste in the matrix?', o: ['Its impact score falls to zero', 'It must be removed from the report', 'Nothing, materiality is fixed for five years', 'Its financial score rises, because it now costs money'], a: 3,
        why: 'Materiality is dynamic: an impact can become financial when rules or prices change. Here the score rose from 2 to 3.5.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Score these three topics for a regional bus company on financial effect and impact (1–5), then say which are material under ISSB and under ESRS (cut-off 3): diesel fuel costs, road safety, office paper use.',
      hint: 'Ask both questions for each topic: how could it hit the company’s cash, and how much does the company affect people or the planet through it?',
      solution: 'Diesel costs: financial 5, impact 4 → material under both.\nRoad safety: financial 4 (claims, licence), impact 5 → both.\nOffice paper: financial 1, impact 1 → neither.\nISSB (financial): diesel, road safety. ESRS (double): diesel, road safety. Keep the scores and reasons as evidence.',
      lang: 'notes'
    }
  },
  'esg-frameworks': {
    quiz: [
      { q: 'What happened to TCFD after the ISSB issued IFRS S2?', o: ['It became an EU law', 'Its four pillars were built into IFRS S2 and the task force disbanded in 2023', 'It replaced GRI', 'It now writes Japan’s standards'], a: 1,
        why: 'IFRS S2 incorporates the TCFD recommendations. The task force disbanded in 2023, and the IFRS Foundation took over monitoring.' },
      { q: 'Who is GRI mainly written for?', o: ['All stakeholders affected by the company', 'Only bond investors', 'Only EU regulators', 'Only tax authorities'], a: 0,
        why: 'GRI reports impacts on people and the planet for any reader. ISSB focuses on investors.' },
      { q: 'Does ISSB apply to a company automatically?', o: ['Yes, worldwide since 2023', 'Yes, for all listed companies', 'No, only when a jurisdiction adopts it, as Japan does through SSBJ', 'No, it is only for banks'], a: 2,
        why: 'A standard says what to report; a law says who must. Each country decides whether and when to require ISSB-based standards.' },
      { q: 'A company gets questions in TCFD, ESRS and GRI terms. What is good practice?', o: ['Pick the easiest one and ignore the others', 'Answer each in a separate spreadsheet', 'Ask the customers to agree on one framework', 'Keep one data set with a mapping table to each framework'], a: 3,
        why: 'One controlled data set mapped to each framework keeps numbers consistent and saves work.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshizora sells to an EU retailer, borrows from a Japanese bank and is listed in Tokyo. Which frameworks matter to whom? Write one line per reader.',
      hint: 'Match each reader with the framework that speaks their language: investors and regulators, EU value-chain partners, broad stakeholders.',
      solution: 'Tokyo listing / FSA: SSBJ (ISSB-based) in the annual securities report.\nJapanese bank and investors: ISSB / SSBJ climate data, TCFD-style structure.\nEU retailer: ESRS-style data it needs for its own CSRD report (value-chain data).\nCommunities, staff, NGOs: GRI-style impact report.\nOne data set, mapped to each.',
      lang: 'notes'
    }
  }
});
