/* AI Use Cases by Industry track — "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'value-feasibility-risk': {
    quiz: [
      { q: 'Kaze’s claim fraud scoring has value <b>5</b> and feasibility <b>3</b>. What is its score?',
        o: ['8', '2', '15', '53'], a: 2,
        why: 'Score = value × feasibility = 5 × 3 = 15, the same as call summaries (3 × 5); fraud scoring wins the tie on value.' },
      { q: 'An idea has high value but low feasibility. Which corner of the 2 × 2 is it in?',
        o: ['Big bets', 'Quick wins', 'Fill-ins', 'Drop'], a: 0,
        why: 'High value, hard to do: a big bet. Plan it and fix its data, but do not make it the first pilot.' },
      { q: 'Why does the lesson treat risk as a <b>gate</b> instead of multiplying it into the score?',
        o: ['Because risk cannot be estimated', 'Because a huge value could hide an unacceptable risk inside one number', 'Because risk is always low for AI', 'Because regulators require a 2 × 2'], a: 1,
        why: 'A gate forces high-risk ideas to be redesigned (for example with human review) before they compete on value.' },
      { q: 'How did Kaze lower the risk of automatic underwriting?',
        o: ['By using a bigger model', 'By dropping the idea forever', 'By testing it on more customers at once', 'By letting the AI only suggest and an underwriter decide'], a: 3,
        why: 'Keeping a person in the decision lowered the risk from high to medium, so the idea can enter the roadmap later.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A hotel group has four ideas: room-price forecasting (V4, F4), a guest-review reply writer (V2, F5), an AI that cancels suspicious bookings automatically (V4, F3, high risk), and a fully personalised website (V3, F1). Rank them, place each in the 2 × 2, and say how you would treat the high-risk idea.',
      hint: 'Compute value × feasibility, hold back high-risk ideas, then think of a redesign.',
      solution: 'Scores: pricing 16 (quick win, start here), review replies 10 (fill-in: cheap, low value), website 3 (big bet only if value were higher; drop for now). Cancelling bookings scores 12 but is high risk: redesign so the AI flags suspicious bookings and staff decide, which lowers risk and keeps most of the value.',
      lang: 'notes'
    }
  },
  'data-readiness': {
    quiz: [
      { q: 'Kaze’s checks were 100, 60, 40, 70, 90 and 80%. What is its readiness?',
        o: ['73%', '40%', '100%', '60%'], a: 1,
        why: 'Readiness is the weakest link, not the average: labels at 40% limit everything.' },
      { q: 'Which check asks whether the <b>right answers</b> are known for past cases?',
        o: ['Labelled', 'Accessible', 'History', 'Exists'], a: 0,
        why: 'Labels (fraud or not) are needed to train the model and to test it.' },
      { q: 'After the fix plan, what became the weakest check?',
        o: ['Labelled', 'Accessible', 'Quality (70%)', 'Right to use'], a: 2,
        why: 'Labels rose to 75% and access to 85%, so quality at 70% became the new limit.' },
      { q: 'Why does “right to use” belong in a data check in Japan?',
        o: ['It does not; only data size matters', 'Because the APPI limits using personal data beyond the purpose it was collected for', 'Because all data must be stored abroad', 'Because labels are illegal'], a: 1,
        why: 'Personal data is used for specified purposes; using it for a new purpose generally needs consent. Checking early avoids a late stop.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A logistics firm wants to predict late deliveries. It has 3 years of delivery records (in one system, daily feed), but 25% of rows lack the real delivery time, and drivers’ GPS data is stored by a vendor who may not share it. Score the six checks (0–100%), find the weakest link, and write a two-line fix plan.',
      hint: 'Missing outcome values are a labelling problem as much as a quality problem.',
      solution: 'Exists 90, Accessible 85, Labelled 60 (25% missing delivery times), Quality 65, History 90, Right to use 50 (GPS contract unclear). Weakest: right to use at 50%. Fix: agree data-sharing terms with the vendor first; meanwhile recover missing delivery times from proof-of-delivery scans and fix the field so it is always filled.',
      lang: 'notes'
    }
  },
  'build-vs-buy': {
    quiz: [
      { q: 'The platform option costs ¥30M to set up and ¥15M a year. What is its 3-year TCO?',
        o: ['¥45M', '¥60M', '¥90M', '¥75M'], a: 3,
        why: '¥30M + 3 × ¥15M = ¥75M, slightly below buying (¥77M) and about half of building (¥155M).' },
      { q: 'What does <b>RAG</b> add to a foundation model?',
        o: ['Relevant documents from your own sources, given to the model with the question', 'A new model trained from scratch', 'A faster GPU', 'A fixed set of rules'], a: 0,
        why: 'Retrieval-augmented generation finds your documents and passes them to the model, so answers can use your data without retraining.' },
      { q: 'Which use case should Kaze <b>build</b>, by the rule of thumb?',
        o: ['Call summaries', 'Email spam filtering', 'Claim fraud scoring on its own claims data', 'Meeting transcription'], a: 2,
        why: 'Fraud scoring on Kaze’s own claims is a source of advantage; the others are common needs that products already serve.' },
      { q: 'Which is a <b>hidden cost</b> that buyers often forget?',
        o: ['The licence fee', 'Integration with core systems and training staff', 'The vendor’s marketing', 'The model’s parameter count'], a: 1,
        why: 'Integration, change management and the cost of leaving a vendor can exceed the licence itself.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A bank wants (1) a tool that summarises internal meetings and (2) a model that predicts which small businesses will need a loan next quarter, using its own account data. Recommend buy, platform or build for each, with two reasons and one risk.',
      hint: 'Ask whether the use case is a common need or depends on the bank’s own data.',
      solution: '(1) Buy: a common need, many products, fast to start; risk: where meeting data is stored, so check security and data location. (2) Platform or build: the value comes from the bank’s own account data and is a competitive edge; it needs control over the model and explanations. Risk: skills and MLOps, so plan a team or a partner with knowledge transfer.',
      lang: 'notes'
    }
  },
  'measuring-roi': {
    quiz: [
      { q: 'Pilot stores cut waste by <b>1.4</b> points; control stores by <b>0.3</b>. What is the net effect?',
        o: ['1.7 points', '1.4 points', '1.1 points', '0.3 points'], a: 2,
        why: 'Net effect = pilot change − control change = 1.4 − 0.3 = 1.1 points.' },
      { q: 'Value is ¥22M a year; cost is ¥12M to build plus ¥5M a year. What is the 3-year ROI?',
        o: ['144%', '83%', '244%', '22%'], a: 0,
        why: 'Gain ¥66M, cost ¥12M + ¥15M = ¥27M; (66 − 27) ÷ 27 ≈ 144%.' },
      { q: 'Why is a before / after comparison alone not enough?',
        o: ['It is too expensive', 'It ignores the model’s accuracy', 'Season, promotions and other changes also move the numbers', 'It needs more stores'], a: 2,
        why: 'In the lesson cooler weather alone cut waste by 0.3 points. A control group removes such effects.' },
      { q: 'Which is a <b>leading</b> indicator for the forecasting pilot?',
        o: ['Yearly profit', 'Share of store orders that follow the forecast', 'Annual waste report', 'Share price'], a: 1,
        why: 'Adoption shows early whether the AI is used. If people ignore it, the waste figures will not move.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A call centre pilots an AI that drafts replies. Average handling time fell from 8.0 to 6.5 minutes in the pilot team; a control team fell from 8.0 to 7.6 minutes after a new FAQ. The centre handles 600,000 contacts a year at ¥40 a minute. Build cost ¥20M, running cost ¥8M a year. Compute the net effect, yearly value, 3-year ROI and payback.',
      hint: 'Net effect first, then value = minutes saved × contacts × cost per minute.',
      solution: 'Net effect = 1.5 − 0.4 = 1.1 min. Value = 1.1 × 600,000 × ¥40 = ¥26.4M a year. 3-year gain ¥79.2M; cost ¥20M + ¥24M = ¥44M; ROI = (79.2 − 44) ÷ 44 = 80%. Net value ¥18.4M a year → payback ≈ 20 ÷ 18.4 × 12 ≈ 13 months.',
      lang: 'notes'
    }
  }
});
