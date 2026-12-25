/* Legal & LegalTech track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons (Kitsune Foods). People, companies and figures are fictional examples.
 * General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'clm-workflow': {
    quiz: [
      { q: 'With CLM, a supply agreement goes from 30 days to 9. Which step shrank the least in relative terms?',
        o: ['Sign', 'Approve', 'Negotiate', 'Intake'], a: 2,
        why: 'Negotiation went from 9 to 5 days (−44%); every other step fell by two-thirds or more. Negotiating is real legal work, while the others were mostly waiting.' },
      { q: 'The contract value is ¥18M and the approval matrix sends anything at ¥10M or more to the head of legal. What happens?',
        o: ['It goes to the head of legal automatically', 'The legal manager approves it', 'It needs no approval', 'The business unit decides'], a: 0,
        why: 'The rule routes by value: ¥18M is above the ¥10M limit. Automatic routing is why approval fell from 5 days to 1.' },
      { q: 'A contract ends on 2027-03-31 and renews unless cancelled 90 days before. When should the renewal alert fire at the latest?',
        o: ['2027-03-01', '2027-01-31', '2026-12-31', '2027-03-31'], a: 2,
        why: '90 days before 2027-03-31 is 2026-12-31. Alerts usually fire earlier still, so the business has time to decide.' },
      { q: 'Where should the cycle-time clock start?',
        o: ['When the first draft is sent', 'At the request', 'When the other side replies', 'At signature'], a: 1,
        why: 'Starting at first draft hides the intake waiting time, which is exactly what CLM removes. Measure request to signed and filed.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The sales team complains NDAs take two weeks. Design a one-page CLM flow for NDAs: what the requester fills in, who approves what, and how it is signed and stored.',
      hint: 'NDAs are frequent and low-risk. Which of them could need no lawyer at all, and which should still go to legal?',
      solution: 'Intake: a short form (counterparty from CRM, purpose, one-way or mutual). Draft: the system fills the approved NDA template. Approval: no approval if the template is unchanged (self-service); any edit from the other side goes to a legal manager; edits that hit a red line go to the head of legal. Sign: e-signature, both sides online. Store: auto-filed with parties, dates and expiry, and a reminder 30 days before the end. Measure the median cycle time and the self-service share.',
      lang: 'notes'
    }
  },
  'legal-systems-map': {
    quiz: [
      { q: 'A dispute arrives through the intake portal. Which system should it go to?',
        o: ['E-signature', 'CLM', 'Accounting', 'Matter management'], a: 3,
        why: 'Disputes and advice are tracked as matters, with parties, deadlines, documents and budget. Contract requests go to CLM.' },
      { q: 'Why pull counterparty data from CRM and ERP instead of typing it?',
        o: ['To avoid wrong legal names and keep one counterparty ID', 'Because CLM cannot store names', 'To make e-signature legally valid', 'To reduce the number of law firms'], a: 0,
        why: 'Re-typed names cause errors in signed contracts, and a shared counterparty ID lets reports join contracts, matters and spend.' },
      { q: 'What does e-billing do with a law firm’s invoice?',
        o: ['Signs it electronically', 'Stores it as a contract', 'Checks each line against the matter budget and billing rules before payment', 'Sends it to the court'], a: 2,
        why: 'Invoices, often in the LEDES format, are reviewed line by line, then approved ones go to accounting for payment.' },
      { q: 'What is an “ethical wall” in a legal system?',
        o: ['A firewall between the internet and CLM', 'An access rule so only the matter team sees a sensitive matter', 'A rule that bans AI tools', 'A list of approved law firms'], a: 1,
        why: 'Ethical walls restrict access by matter, for example during an acquisition or an internal investigation.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kitsune Foods wants a dashboard of outside-counsel spend per counterparty, but contracts, matters and invoices live in three systems with no shared IDs. Propose a fix in 3–4 sentences.',
      hint: 'Which keys would let you join the records, and where should they come from?',
      solution: 'Introduce two shared keys: a counterparty ID taken from the CRM/ERP master data, and a matter ID created by matter management. Make CLM and matter management store the counterparty ID, and require law firms to put the matter ID on every e-billing invoice. Load all three into the warehouse nightly and join on these IDs. Clean up the existing records once, then block new records without the keys.',
      lang: 'notes'
    }
  },
  'legal-kpis': {
    quiz: [
      { q: 'Cycle-time bands: 120 requests in 0–5 days, 90 in 6–10, 60 in 11–20, 30 over 20. In which band is the median of the 300?',
        o: ['0–5 days', '6–10 days', '11–20 days', '21+ days'], a: 1,
        why: 'The 150th request falls in the second band (requests 121–210), so the median is between 6 and 10 days, here 9.' },
      { q: 'Outside counsel cost ¥46M against a ¥40M budget. What is spend vs budget?',
        o: ['87%', '106%', '115%', '146%'], a: 2,
        why: '46 ÷ 40 = 115%. 87% is the budget ÷ actual, the ratio the wrong way round.' },
      { q: 'Why report the median cycle time rather than the average?',
        o: ['A few very long deals pull the average up', 'The median is always lower', 'Averages cannot be calculated for days', 'Regulators require the median'], a: 0,
        why: 'The median shows the typical request and is robust against outliers. Still watch the slow tail separately.' },
      { q: 'Which KPI is a poor choice for a legal team?',
        o: ['Self-service share of NDAs', 'Spend vs budget', 'Median cycle time', 'Total hours worked by lawyers'], a: 3,
        why: 'Counting hours rewards slowness and says nothing about results. The other three each lead to a decision.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The CFO asks the head of legal for “a few numbers” each quarter. Pick four KPIs from the lesson, give each a definition, a target and the decision it drives.',
      hint: 'Cover volume, speed, self-service and spend; a KPI without a decision is just a number.',
      solution: 'Volume: requests by type from intake; no target, used to staff and choose templates. Median cycle time: request to signed and filed; target ≤ 10 days; slow tail reviewed monthly. NDA self-service: share of NDAs with no lawyer time; target 60%+; drives new templates. Outside-counsel spend vs budget: actual ÷ budget; target ≤ 100%; over budget triggers a new estimate from the firm and a review of billing guidelines.',
      lang: 'notes'
    }
  }
});
