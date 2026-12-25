/* Banking track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'credit-risk-expected-loss': {
    quiz: [
      { q: 'A loan has EAD ¥12,000,000, PD 3% and LGD 45%. What is its expected loss?',
        o: ['¥360,000', '¥5,400,000', '¥162,000', '¥16,200'], a: 2,
        why: '12,000,000 × 0.03 × 0.45 = 162,000. ¥360,000 forgets LGD (it assumes everything is lost on default).' },
      { q: 'SME loans are 31% of Kaede Bank\'s book but 60% of its expected loss. What risk does this show?',
        o: ['Liquidity risk', 'Concentration risk', 'Interest rate risk', 'Operational risk'], a: 1,
        why: 'A large share of the risk sits in one segment, so one downturn among local businesses would hit hard.' },
      { q: 'What should cover losses that are bigger than the expected loss?',
        o: ['Capital', 'Higher deposit rates', 'Provisions only', 'Fee income from the next year'], a: 0,
        why: 'Provisions cover the expected loss; capital is the buffer for unexpected losses in bad years.' },
      { q: 'Total RWA is 500 and capital is 52.5 (¥ bn). What is the capital ratio?',
        o: ['5.25%', '52.5%', '9.5%', '10.5%'], a: 3,
        why: '52.5 ÷ 500 = 10.5%. The ratio uses risk-weighted assets, not total assets.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kaede Bank\'s board asks for a second stress scenario: PDs stay the same, but falling property prices raise mortgage LGD from 20% to 35%. Work out the new mortgage EL and the new total EL (¥ million), and say whether provisions of 4,600 still cover it.',
      hint: 'Only the mortgage line changes: EAD 300 (¥ bn) × PD 0.5% × the new LGD, in ¥ million.',
      solution: 'Mortgage EL = 300,000 × 0.005 × 0.35 = 525 (was 300). New total EL = 4,530 − 300 + 525 = 4,755. That is above the 4,600 of provisions, a shortfall of 155. A combined scenario (higher PDs and LGDs together) would be much worse, so the bank should run both.',
      lang: 'notes'
    }
  },
  'kyc-aml': {
    quiz: [
      { q: 'Who is the beneficial owner of a company?',
        o: ['The bank officer who opened the account', 'The natural person who ultimately owns or controls it', 'The company\'s auditor', 'Whoever signs the account form'], a: 1,
        why: 'Banks must identify the real people behind a company, because criminals hide behind company structures and nominee signatories.' },
      { q: '4,000 alerts, 120 escalated after review. What share of alerts were false positives?',
        o: ['3%', '30%', '97%', '0.75%'], a: 2,
        why: '(4,000 − 120) ÷ 4,000 = 97%. 0.75% is the share of alerts that became reports (30 ÷ 4,000).' },
      { q: 'An analyst decides to file a suspicious transaction report. What must the bank NOT do?',
        o: ['Keep records of the investigation', 'Tell the customer that a report was filed', 'Continue monitoring the account', 'Raise the customer\'s risk rating'], a: 1,
        why: 'Tipping off the customer is prohibited. Record keeping, further monitoring and re-rating are normal next steps.' },
      { q: 'How should a model be used in AML alert triage?',
        o: ['To rank alerts so analysts see the riskiest first, with people deciding', 'To close all low-score alerts with no review', 'To file reports automatically', 'To replace KYC at onboarding'], a: 0,
        why: 'The model orders the work and explains its scores; reporting decisions stay with people, and low scores still get a lighter check.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kojima Trading (rated medium-high risk) usually receives ¥3–4 million a month from shops. This month it received ¥28 million from 15 new individual senders and sent it all abroad within two days. Write the next steps an analyst should take.',
      hint: 'Compare with the purpose recorded at onboarding, then think about what to gather before deciding on a report.',
      solution: 'This breaks the expected pattern (purpose: sales from shops) and matches the rapid in-and-out rule. Steps: review the KYC file and past activity; look at the senders and the overseas receivers (screening, links to other customers); ask the customer for an explanation and documents if appropriate, without tipping off; record findings. If it is not satisfactorily explained, escalate and file a suspicious transaction report, raise the risk rating and apply enhanced monitoring.',
      lang: 'notes'
    }
  },
  'digital-and-ai': {
    quiz: [
      { q: 'With open banking APIs, what does a fintech app receive to read a customer\'s balance?',
        o: ['The customer\'s internet banking password', 'A copy of the core banking database', 'A token the customer approved, with limited scope', 'The bank\'s API source code'], a: 2,
        why: 'Consent produces a scoped, revocable token. Sharing passwords (screen scraping) is what APIs were meant to replace.' },
      { q: 'At threshold 0.9 the model flags 150 transfers and 30 are fraud. What is the precision?',
        o: ['60%', '30%', '0.15%', '20%'], a: 3,
        why: 'Precision = fraud among flags = 30 ÷ 150 = 20%. 60% is the recall (30 of all 50 frauds).' },
      { q: 'Lowering the threshold from 0.9 to 0.7 catches 90% of fraud instead of 60%. What is the cost?',
        o: ['More good customers are stopped (555 instead of 120)', 'The model becomes less explainable', 'Fewer transfers are scored', 'Fraud losses go up'], a: 0,
        why: 'More flags means more false alarms: 600 − 45 = 555 good customers stopped versus 150 − 30 = 120.' },
      { q: 'Which is a model risk control?',
        o: ['Turning off monitoring once the model is live', 'Independent validation and drift monitoring', 'Letting the vendor decide thresholds alone', 'Using only accuracy as the metric'], a: 1,
        why: 'Models are validated independently and monitored for drift; accuracy alone misleads when fraud is rare.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kaede Bank wants a generative AI chatbot on its public website to answer customer questions. Propose a safer first step and three guardrails for the eventual customer version.',
      hint: 'Think about who can catch a wrong answer, what data the model sees, and how answers are tied to sources.',
      solution: 'Start with an internal staff assistant grounded in the bank\'s manuals, so staff catch mistakes and the bank learns where it fails. For the customer version: (1) answer only from approved content, with links to the source, and say "I don\'t know" otherwise; (2) never give personalised financial advice or handle account data without authentication, and send personal information only to approved systems (APPI); (3) clear hand-off to a human, logging, regular testing of answers, and sign-off by compliance before launch.',
      lang: 'notes'
    }
  }
});
