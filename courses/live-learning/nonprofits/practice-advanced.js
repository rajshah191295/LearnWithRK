/* Non-profits & NGOs track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons. People, organisations and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'governance-overhead': {
    quiz: [
      { q: 'A trustee’s own company bids for a catering contract. What should the trustee do?',
        o: ['Vote for the cheaper bid to show good faith', 'Declare the conflict and leave the room for that item', 'Stay silent if the bid is fair', 'Resign from the board at once'], a: 1,
        why: 'Declare, step out, and have it minuted. The other trustees decide without them; resignation is not needed for a single conflict.' },
      { q: 'Which task belongs to the board rather than the staff?',
        o: ['Planning this week’s tutoring roster', 'Answering donor emails', 'Approving the yearly budget and setting the director’s goals', 'Buying stationery'], a: 2,
        why: 'The board steers and checks: strategy, budget, risks and the director. Staff run the daily work.' },
      { q: 'Charity A and B both spend ¥48M. A helps 120 children, B helps 240. What is B’s cost per child helped?',
        o: ['¥200,000', '¥400,000', '¥120,000', '¥48,000'], a: 0,
        why: '¥48M ÷ 240 = ¥200,000, half of A’s ¥400,000, even though B’s core costs are higher.' },
      { q: 'What is the “overhead myth”?',
        o: ['That charities have no overhead', 'That overhead is illegal above 10%', 'That auditors set overhead limits', 'That the lowest overhead means the best charity'], a: 3,
        why: 'Very low core spending can mean untrained staff, weak data and poor results. Judge by outcomes and cost per result.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A ranking website scores charities only by programme ratio. Komorebi spends 20% on core costs. Write 3–4 sentences for Komorebi’s website explaining its costs to donors.',
      hint: 'Explain what the core pays for and show a result per yen.',
      solution: 'About 20% of our spending pays for the things that make our programmes work: trained staff, safeguarding, finance and the data that tells us whether children improve. Because of this, more of the children we serve make real progress. Last year it cost about ¥200,000 to help one child improve, and we publish how we measure it. We judge ourselves by results, and we invite you to do the same.',
      lang: 'notes'
    }
  },
  'risk-register': {
    quiz: [
      { q: 'A risk has likelihood 3 and impact 4. What is its score?',
        o: ['7', '12', '1', '34'], a: 1,
        why: 'Likelihood × impact = 3 × 4 = 12, in the red band (10 and up): act now.' },
      { q: 'One person set up a new supplier and approved a ¥380,000 payment to it. Which control was missing?',
        o: ['Encrypted laptops', 'Volunteer screening', 'A reserves policy', 'Segregation of duties: a second approver'], a: 3,
        why: 'No single person should both set up a supplier and approve payments to it. Komorebi’s rule: two approvers above ¥100,000.' },
      { q: 'After controls, safeguarding moves from 2 × 5 to 1 × 5. Why does impact stay at 5?',
        o: ['Controls lower likelihood more easily than impact; harm to a child is always severe', 'The register is wrong', 'Impact is fixed by law at 5', 'Because nobody owns the risk'], a: 0,
        why: 'Screening and training make harm less likely, but if it happens the impact is still the worst possible. That is why it is never removed.' },
      { q: 'Which makes a risk register useful?',
        o: ['A long list written once for a grant form', 'Only financial risks', 'An owner, a control and a review date for each top risk', 'Keeping it secret from the board'], a: 2,
        why: 'A risk with no owner is nobody’s job. Regular reviews keep scores and controls current.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add one new risk to Komorebi’s register: “a key volunteer coordinator leaves suddenly”. Give likelihood, impact, score, an owner and two controls.',
      hint: 'Think about what stops working if this person leaves, and what makes the gap smaller.',
      solution: 'Likelihood 3 (staff turnover is common), impact 3 (rosters and volunteer support suffer for weeks): score 9, amber. Owner: operations director. Controls: keep rosters, contacts and procedures in the volunteer app, not in one person’s head; train a second person as a backup coordinator. After controls: likelihood 3, impact 2, score 6. Review every six months.',
      lang: 'notes'
    }
  },
  'ai-use-cases': {
    quiz: [
      { q: 'The model flags 200 donors and 120 of them really were leaving. What is the precision?',
        o: ['40%', '60%', '120%', '15%'], a: 1,
        why: '120 ÷ 200 = 60%. Precision asks: of the people flagged, how many were right?' },
      { q: '300 donors will leave and the model found 120 of them. What is the recall?',
        o: ['40%', '60%', '30%', '12%'], a: 0,
        why: '120 ÷ 300 = 40%. The model missed 180 leavers, so thanking everyone still matters.' },
      { q: 'A caseworker wants a public chatbot to summarise a child’s case notes. What is the right answer?',
        o: ['Fine if the summary is short', 'Fine if done at home', 'Fine if the child’s first name is removed', 'No: case notes never go into a public AI tool'], a: 3,
        why: 'Case notes are sensitive personal data about children. Use only approved tools that the organisation has checked, and never public ones for this data.' },
      { q: 'Which AI use is the safest first step for a small charity?',
        o: ['Deciding which families receive emergency grants', 'Drafting thank-you letters that a person checks', 'Automatically refusing volunteers', 'Publishing reports without review'], a: 1,
        why: 'Drafting saves time, uses no beneficiary data, and a person checks every fact before sending. Decisions about people stay with people.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a five-line AI use policy for Komorebi’s staff.',
      hint: 'Cover allowed tools, banned data, human checks, telling people, and who approves new uses.',
      solution: '1) Use only the AI tools on the approved list. 2) Never enter names, case notes or other data about the people we serve into AI tools that are not approved for it. 3) A person checks every AI output for facts, numbers and tone before it is used. 4) No decision that affects a beneficiary or volunteer is made by AI alone. 5) New uses are approved by the operations director, and our privacy notice explains how supporter data is analysed.',
      lang: 'notes'
    }
  }
});
