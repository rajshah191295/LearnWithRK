/* Accounting, Audit & Tax for System Builders track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons (Hinata Foods invoice, Kumo Labs). Laws as of December 2026, described at the level of structure.
 * People, companies and figures are fictional examples. General education, not accounting, tax or legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'consumption-tax-invoice': {
    quiz: [
      { q: 'Which item is taxed at the reduced 8% rate?',
        o: ['A lunch box bought to take away', 'The same lunch eaten in the restaurant', 'A bottle of beer', 'A cloud hosting service'], a: 0,
        why: 'The reduced rate covers food and drink (excluding alcohol and eating in) and subscribed newspapers. Eating in, alcohol and services are 10%.' },
      { q: 'The 8% items on one invoice total ¥10,837. Under the qualified invoice rules, rounding down, what is the 8% tax?',
        o: ['¥865, the sum of each line rounded down', '¥866', '¥867', '¥870'], a: 1,
        why: '10,837 × 8% = 866.96, rounded once per rate per invoice → 866. Rounding each line first and adding gave 865, which is not the rule.' },
      { q: 'A supplier sells to Kumo Labs for ¥300,000 + tax; Kumo Labs sells for ¥1,000,000 + tax (all 10%). How much tax does Kumo Labs pay?',
        o: ['¥100,000', '¥30,000', '¥130,000', '¥70,000'], a: 3,
        why: 'Output tax 100,000 minus input tax 30,000 = 70,000. Together with the supplier\'s 30,000, the state receives 100,000, 10% of the final price.' },
      { q: 'In December 2026, Kumo Labs pays tax of ¥100,000 inside a bill from an unregistered supplier. How much can it deduct under the transition rule?',
        o: ['¥100,000', '¥80,000', '¥50,000', 'Nothing'], a: 2,
        why: 'From October 2026 to September 2029 the transition rule allows 50%. It was 80% until September 2026 and will be 0% from October 2029.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Review a billing system for the invoice system. List five checks you would run on its data and logic.',
      hint: 'Think of the six required items, the rates and the rounding.',
      solution: '1) The registration number (T + 13 digits) is printed on every invoice and monthly statement. 2) Each line has a tax code; reduced-rate items are marked. 3) Totals and tax are shown per rate. 4) Tax is rounded once per rate per invoice; replay a month of real invoices and explain any difference. 5) Returns, discounts and rebates produce qualified return invoices. Also: the buyer name and transaction date are present, and supplier registration numbers in purchasing are checked against the public register.',
      lang: 'notes'
    }
  },
  'jsox-internal-control': {
    quiz: [
      { q: 'Under J-SOX, who assesses internal control over financial reporting, and who audits that assessment?',
        o: ['The tax office assesses; the bank audits', 'Management assesses; the external auditor audits the report', 'Internal audit assesses; the board audits', 'The auditor assesses; management signs it'], a: 1,
        why: 'Management assesses and files an internal control report; the external auditor audits it. Internal audit often helps management with testing.' },
      { q: 'Sato can create vendors and release payments. What is the risk?',
        o: ['Payments will be late', 'Reports will not balance', 'One person could create a fake supplier and pay it', 'Tax codes may be wrong'], a: 2,
        why: 'That pair breaks segregation of duties: one person controls the start and end of the money flow.' },
      { q: 'A posting rule was changed in production with no ticket or approval. Why does the auditor care?',
        o: ['Automated controls touched by that change can no longer be relied on', 'Tickets are required by tax law', 'The change will slow the system', 'It does not matter if the change was small'], a: 0,
        why: 'Automated controls are trusted because change management keeps them as tested. An unapproved change breaks that assurance.' },
      { q: 'Which is a detective control?',
        o: ['Blocking unbalanced entries', 'Three-way match before payment', 'Requiring approval before a vendor is created', 'A weekly review of newly created vendors'], a: 3,
        why: 'A detective control finds problems after they happen. The others stop errors before they post (preventive).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A 6-person finance team cannot fully separate duties in its payment process. Design controls that still satisfy an auditor.',
      hint: 'If prevention by roles is impossible, what can detect or compensate?',
      solution: 'Separate the most critical pair at least: whoever changes vendor bank details must not release payments. Where people must combine duties, add compensating controls: a second person reviews and signs every payment run list and every vendor change report, weekly; the system logs who did what; a monthly review of user access by the controller. Keep evidence (signed lists, logs) in one shared place, and document the design in the risk control matrix.',
      lang: 'notes'
    }
  },
  'digital-records-ai': {
    quiz: [
      { q: 'A supplier emails a PDF invoice. Since January 2024, what is required?',
        o: ['Print it and keep the paper; the PDF may be deleted', 'Keep it electronically, unaltered and searchable', 'Forward it to the tax office', 'Nothing, if the amount is small'], a: 1,
        why: 'Data received electronically must be kept electronically, with authenticity and searchability (date, amount, partner). Printing is no longer enough.' },
      { q: 'What is the Peppol four-corner model?',
        o: ['Seller → seller\'s access point → buyer\'s access point → buyer', 'Four signatures on each invoice', 'Four tax rates on one invoice', 'Four copies of each PDF'], a: 0,
        why: 'Each side connects to a certified access point, and structured invoice data moves between them. Japan\'s spec is JP PINT.' },
      { q: 'Of 1,000 invoices, 700 are high, 250 medium and 50 low confidence. At 0.5, 3 and 10 minutes each, how many minutes does review take?',
        o: ['6,000', '1,000', '1,600', '350'], a: 2,
        why: '700 × 0.5 + 250 × 3 + 50 × 10 = 350 + 750 + 500 = 1,600 minutes, against 6,000 when every invoice took 6 minutes.' },
      { q: 'What keeps AI invoice coding under control?',
        o: ['Letting the model post and approve automatically', 'Turning off logging to save space', 'Raising the threshold whenever the backlog grows', 'Human approval, monthly sample checks and a logged model version'], a: 3,
        why: 'The model proposes; people approve. Measured accuracy, logged versions and thresholds treated as controlled settings let auditors rely on it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client keeps emailed invoices in a shared folder named by month. Propose a compliant, searchable setup in 4–5 sentences.',
      hint: 'Think about authenticity, the three search keys and who can change files.',
      solution: 'Move invoices into a document store or AP system that keeps files write-once or keeps every version with a change log, so records cannot be silently altered. Capture the transaction date, amount and partner for each file (by AI extraction with a human check) so it can be searched by those keys, ranges and combinations. Link each file to its journal entry. Restrict delete rights and log access. Document the procedure as internal rules and review it yearly.',
      lang: 'notes'
    }
  }
});
