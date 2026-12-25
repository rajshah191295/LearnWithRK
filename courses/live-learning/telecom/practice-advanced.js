/* Telecommunications track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tcm-rules': {
    quiz: [
      { q: 'Which law governs licences to use radio spectrum in Japan?',
        o: ['The Telecommunications Business Act', 'The Radio Act (電波法)', 'The Companies Act', 'The Consumer Contract Act'], a: 1,
        why: 'The Radio Act covers spectrum and radio stations such as base stations; the Telecommunications Business Act covers services.' },
      { q: 'A plan wants to target ads using the websites customers visit, seen by the network. What is the main issue?',
        o: ['Radio interference', 'Handset discount limits', 'Number portability', 'Secrecy of communications: it needs clear consent or should be dropped'], a: 3,
        why: 'Communication content and traffic data are protected; using them without clear consent is not acceptable.' },
      { q: 'Within how many days can many telecom contracts be cancelled under initial contract cancellation?',
        o: ['8 days', '3 days', '30 days', '1 year'], a: 0,
        why: 'Initial contract cancellation (初期契約解除) allows cancellation within 8 days of receiving the contract document for many contracts.' },
      { q: 'In the launch review, 4 checks pass and 2 need a fix. What happens?',
        o: ['Launch anyway and fix later', 'Cancel the plan', 'The launch waits until both fixes are done and checked', 'Only the regulator can decide'], a: 2,
        why: 'A launch gate means every “fix” item is closed and re-checked before launch.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your client wants to launch a family plan next month. Write a six-line launch checklist based on the lesson.',
      hint: 'Cover spectrum, data use, explanation, contract document and cancellation, discounts and outages.',
      solution: '1) Service runs only on licensed bands (own or host network). 2) No use of communication content or traffic data without clear consent. 3) Sales scripts and web pages explain price, data cap and speed after the cap in every channel. 4) Contract document issued; the 8-day initial cancellation is explained. 5) Any handset discount stays within the legal limit; number portability works. 6) The incident runbook covers reporting serious outages to MIC. Review with legal before launch.',
      lang: 'notes'
    }
  },
  'tcm-risk-resilience': {
    quiz: [
      { q: 'About how many minutes a year is a service down at 99.99% availability?',
        o: ['526', '5.3', '53', '0.5'], a: 2,
        why: '525,600 × 0.0001 ≈ 52.6 minutes. 99.9% allows about 526, 99.999% about 5.3.' },
      { q: 'A risk has likelihood 3 and impact 4. What is its score?',
        o: ['7', '12', '1', '34'], a: 1,
        why: 'Score = likelihood × impact = 3 × 4 = 12.' },
      { q: 'Which control best lowers the likelihood of a core software bug causing an outage?',
        o: ['Staged rollouts with a fast, rehearsed rollback', 'Buying more handsets', 'Lowering prices', 'Adding more shops'], a: 0,
        why: 'Rolling out to a small part of the network first, watching KPIs and rolling back fast keeps a bad change from hitting everyone.' },
      { q: 'What is SIM-swap fraud?',
        o: ['Swapping SIMs between two of your own phones', 'A discount for switching carrier', 'A network outage', 'Moving a victim’s number to the attacker’s SIM to receive their codes'], a: 3,
        why: 'The attacker poses as the customer to move the number, then receives one-time codes sent by SMS.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add a sixth risk to the register: “a fibre cut isolates a city’s backhaul”. Give likelihood, impact, score, one control and the score after the control.',
      hint: 'Fibre cuts from construction work are fairly common; think about route diversity.',
      solution: 'Likelihood 3 (construction cuts happen several times a year), impact 4 (a whole city loses service) → score 12. Control: a second fibre route on a different path (route diversity) plus microwave backup for key sites. After the control the impact falls to 2 → score 6.',
      lang: 'notes'
    }
  },
  'tcm-ai-churn': {
    quiz: [
      { q: 'The target list has 50,000 lines and 4,800 of them would leave. What is the precision?',
        o: ['4.8%', '1.2%', '40%', '9.6%'], a: 3,
        why: '4,800 ÷ 50,000 = 9.6%, which is 8× the 1.2% base churn rate (the lift).' },
      { q: 'Why does offering the discount to everyone lose money?',
        o: ['Most customers would have stayed anyway, so the cost far exceeds the value saved', 'Because AI is expensive', 'Because offers are illegal', 'Because churn goes up'], a: 0,
        why: 'Everyone: cost ¥3,000M, value ¥504M. Targeting the riskiest 5%: cost ¥150M, value ¥201.6M.' },
      { q: 'What is the control group for?',
        o: ['To train the model faster', 'To measure the real effect of the offer against similar customers who got none', 'To save money on offers', 'To test the network'], a: 1,
        why: 'Without a control group you cannot separate the offer’s effect from normal month-to-month changes.' },
      { q: 'Which data should a churn model NOT use without clear consent?',
        o: ['Contract end date', 'Number of complaints', 'The content of customers’ communications and the sites they visit', 'Monthly data usage totals'], a: 2,
        why: 'Communication content and traffic data are protected by the secrecy of communications; personal data also falls under APPI.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The model improves: the top 5% now holds 50% of churners. With the same offer (¥3,000 per targeted line, 30% saved, ¥140,000 per kept line), what is the new net value?',
      hint: 'Churners in the list = 12,000 × 50%. Then kept, value, cost.',
      solution: 'Churners in the list: 6,000. Kept: 6,000 × 30% = 1,800. Value: 1,800 × ¥140,000 = ¥252M. Cost: 50,000 × ¥3,000 = ¥150M. Net: +¥102M, about double the +¥51.6M before. Better targeting matters more than a bigger campaign.',
      lang: 'notes'
    }
  }
});
