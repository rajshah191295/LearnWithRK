/* IT Services & System Integration track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lesson data in advanced.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'its-multilayer': {
    quiz: [
      { q: 'The client pays the prime ¥1,200,000 per engineer-month; the 3rd-tier firm receives ¥720,000. What share reaches the firm doing the work?', o: ['72%', '60%', '40%', '83%'], a: 1,
        why: '720,000 ÷ 1,200,000 = 60%. Three layers kept ¥480,000 between them.' },
      { q: 'Why do subcontracting layers exist at all?', o: ['The law requires at least two layers', 'Clients refuse to contract small firms', 'Primes keep PM and upstream work while partners absorb peaks and add skills', 'Layers make projects cheaper'], a: 2,
        why: 'Demand for engineers peaks in build and test; partners supply people and niche skills. The cost is margins and hand-overs.' },
      { q: 'A prime contractor’s PM gives daily tasks directly to a 3rd-tier engineer. What is the problem?', o: ['It is disguised contracting (偽装請負)', 'Nothing, if the work gets done', 'It breaks the Subcontract Act’s payment rule', 'It is double dispatch only if the engineer is a freelancer'], a: 0,
        why: 'Under 請負 or 準委任, only the engineer’s own firm may direct them. Directing another firm’s staff without a dispatch contract is disguised contracting.' },
      { q: 'What does the Subcontract Act (下請法) mainly protect?', o: ['The client’s intellectual property', 'Engineers’ overtime pay', 'Prime contractors against late delivery', 'Smaller subcontractors, e.g. against late payment and unjust price cuts'], a: 3,
        why: 'It sets duties for the ordering firm towards smaller subcontractors, such as paying on time and not cutting the agreed price afterwards. It was strengthened by an amendment in force from 2026.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sakura (prime) runs a project with three subcontracting layers. Questions take 3–4 days to get answered and defects bounce between firms. Propose three changes to the delivery model.',
      hint: 'Think about the number of layers, who talks to whom, and who owns quality.',
      solution: '(1) Contract the specialist 2nd-tier firm directly and remove one layer. (2) A shared question log where the person who can answer (often at the client or prime) replies within a day, with each firm’s leader assigning work to its own staff. (3) Clear quality ownership per component, with the same test criteria and a joint defect review each week.',
      lang: 'notes'
    }
  },
  'its-offshore': {
    quiz: [
      { q: '40 person-months cost ¥40M onshore and ¥16M offshore. What is the naive saving?', o: ['40%', '24%', '60%', '16%'], a: 2,
        why: '(40 − 16) ÷ 40 = 60%. This ignores bridge SE, translation, rework and travel.' },
      { q: 'With all hidden costs, offshore totals ¥24M. What is the real saving?', o: ['40%', '60%', '24%', '16%'], a: 0,
        why: '(40 − 24) ÷ 40 = 40%: still worth having, but much less than the rate gap suggests.' },
      { q: 'What does a <b>bridge SE</b> do?', o: ['Runs the network between offices', 'Approves the client’s budget', 'Translates the user manual only', 'Carries specs, questions and reviews between the Japan team and the offshore team'], a: 3,
        why: 'A bilingual engineer who turns documents and answers into something the offshore team can build from; often the key person in the project.' },
      { q: 'Which work fits offshore best?', o: ['Requirements definition with daily client meetings', 'Build and unit test from an approved detailed design', 'A fast-changing prototype with the client’s marketing team', 'Contract negotiation'], a: 1,
        why: 'Clear inputs and measurable outputs travel well across language and distance; unclear or fast-changing work does not.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client asks you to cut a 30 person-month build by sending it offshore (onshore ¥1,000,000, offshore ¥400,000 per person-month). Estimate a realistic total with a bridge SE (3 person-months at ¥800,000), translation ¥1.2M, 15% rework and ¥0.6M travel. What saving do you promise?',
      hint: 'Offshore base first, then add the four hidden costs, then compare with the onshore cost.',
      solution: 'Onshore ¥30M. Offshore base ¥12M + bridge ¥2.4M + translation ¥1.2M + rework 15% × 30 × ¥0.4M = ¥1.8M + travel ¥0.6M = ¥18M. Saving ¥12M = 40%, not 60%. Promise “about 35–40% if the detailed design is approved before build”, and keep requirements onshore.',
      lang: 'notes'
    }
  },
  'its-project-risk': {
    quiz: [
      { q: 'At month 5: PV ¥20M, EV ¥16M, AC ¥22M. What is the CPI?', o: ['0.80', '1.38', '0.91', '0.73'], a: 3,
        why: 'CPI = EV ÷ AC = 16 ÷ 22 ≈ 0.73: each yen spent buys about 73 sen of planned work.' },
      { q: 'With the same numbers, what is the SPI, and what does it mean?', o: ['0.80: behind schedule', '1.25: ahead of schedule', '0.73: over budget', '1.10: on track'], a: 0,
        why: 'SPI = EV ÷ PV = 16 ÷ 20 = 0.8. Below 1.0 means less work done than planned.' },
      { q: 'Budget ¥40M, CPI 0.73. What does a simple EAC forecast give, and against a ¥46M price what is the result?', o: ['¥40M, a ¥6M profit', '¥55M, a ¥9M loss', '¥50M, a ¥4M loss', '¥46M, break-even'], a: 1,
        why: 'EAC = 40 ÷ 0.727 ≈ ¥55M; 46 − 55 = −¥9M if efficiency does not improve.' },
      { q: 'The client keeps asking for “small” extras on a fixed-price project. What is the best response?', o: ['Do them quietly to keep the relationship', 'Refuse all changes', 'Run each through change control: impact estimate, client decision, new plan and price', 'Wait until the end and send one big bill'], a: 2,
        why: 'Change control keeps both sides informed and keeps extra scope paid. In the lesson, charging 7 person-months of changes cut the loss from ¥9M to ¥2M.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You take over a fixed-price project at month 4 of 8: budget ¥24M, PV ¥12M, EV ¥9M, AC ¥13M. Calculate CPI, SPI and EAC, and write three lines for the steering committee.',
      hint: 'CPI = EV ÷ AC, SPI = EV ÷ PV, EAC = budget ÷ CPI. Then state the problem, the forecast and the actions.',
      solution: 'CPI = 9 ÷ 13 ≈ 0.69; SPI = 9 ÷ 12 = 0.75; EAC ≈ 24 ÷ 0.69 ≈ ¥34.7M. Lines: (1) The project is 25% behind and about 30% over cost. (2) At current efficiency it costs about ¥35M against a ¥24M budget. (3) Actions: review unpaid scope for change requests, add one senior engineer to integration test, and report EVM every two weeks.',
      lang: 'notes'
    }
  },
  'its-modernisation-dx': {
    quiz: [
      { q: 'What did METI’s 2018 DX report call the risk of not renewing old systems?', o: ['The 2025 digital cliff (2025年の崖)', 'The 2000 problem', 'The person-month trap', 'The legacy tax'], a: 0,
        why: 'The report warned that firms keeping black-boxed legacy systems would face large losses and fall behind from 2025 onwards.' },
      { q: 'Which option moves a system to new infrastructure with almost no code change?', o: ['Refactor', 'Rebuild', 'Rehost', 'Replace with SaaS'], a: 2,
        why: 'Rehost (“lift and shift”) is cheap and low-risk but keeps the old code and design.' },
      { q: 'At Hikari Insurance, 75% of the IT budget is “run”. Why does that matter for DX?', o: ['It means the systems are very modern', 'Run costs are always tax-free', 'It proves the SIer is overcharging', 'Little money is left for new products and data work'], a: 3,
        why: 'Modernisation lowers run cost and frees budget for change: that is the business case, not the technology.' },
      { q: 'AI cuts a feature from 10 to 7 person-months. Under 人月 pricing, what happens to the vendor’s revenue for it?', o: ['It rises 30%', 'It falls 30%', 'It stays the same', 'It doubles'], a: 1,
        why: 'Effort-based revenue follows effort: ¥10M becomes ¥7M for the same value, which pushes vendors toward outcome-based pricing.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client runs a 30-year-old COBOL claims system (stable batch, few changes) and an order screen that changes every month. Recommend a modernisation option for each part and a pricing model for your work.',
      hint: 'Match the option to how often each part changes, and think about how AI changes your effort.',
      solution: 'Batch: rehost or replatform first (low risk, lower run cost), refactor later only if needed. Order screen: rebuild as a modern web app, piece by piece, with the client’s own engineers in the team (内製化 support). Pricing: a fixed price per release for the rebuild, and a monthly fee for operating the rehosted batch, so AI productivity gains improve our margin instead of cutting revenue.',
      lang: 'notes'
    }
  }
});
