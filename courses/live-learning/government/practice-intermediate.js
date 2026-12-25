/* Government & Public Services track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons. People, places and figures are fictional examples; Japan facts are as of 2026. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gov-my-number': {
    quiz: [
      { q: 'What is stored on the chip of a My Number Card?',
        o: ['Tax records and medical history', 'Basic details and two electronic certificates (signing and login)', 'Bank account numbers and balances', 'Every record the city holds about you'], a: 1,
        why: 'The chip holds basic details and certificates. Records stay with each agency; nothing like tax or medical history is on the card.' },
      { q: 'A scammer learns Aiko’s 12-digit number. Can they log in to Mynaportal as her?',
        o: ['Yes, the number is the password', 'Yes, if they also know her address', 'No: login needs the card’s certificate and its PIN', 'Only from a convenience store'], a: 2,
        why: 'The number is an identifier, not a credential. Online login uses the certificate on the card (or phone) plus a PIN.' },
      { q: 'A gym asks new members for their My Number “for ID”. What is right?',
        o: ['This is not allowed: the number may only be used where a law allows it', 'It is fine if the member agrees', 'It is required for all private companies', 'It is fine if the gym deletes it after a year'], a: 0,
        why: 'Use is limited by law to areas such as social security, tax and disaster response. An employer may collect it for tax and social insurance; a gym may not.' },
      { q: 'How long is a My Number Card valid for an adult, and its electronic certificates?',
        o: ['5 years and 10 years', 'For life and 10 years', '3 years and 3 years', '10 years and 5 years'], a: 3,
        why: 'The card lasts 10 years for adults; its certificates last 5 years. Systems and counters must plan for renewal waves.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your company’s HR system must collect staff My Numbers for payroll tax and social insurance. List four rules you would build into the design.',
      hint: 'Think about purpose, who can see it, how long you keep it, and how you check identity.',
      solution: '1) Collect it only for the legal purposes (tax and social insurance) and say so to staff. 2) Check identity and the number together when collecting it (for example with the card). 3) Restrict access to a few named payroll staff, log every view, and encrypt it at rest. 4) Delete it when no longer needed, for example after the legal retention period once someone leaves. Never use it as an employee ID or a login.',
      lang: 'notes'
    }
  },
  'gov-once-only': {
    quiz: [
      { q: 'Aiko’s move needed 41 typed fields before and 6 after. By what percentage did re-typing fall?',
        o: ['About 15%', '35%', 'About 85%', '6%'], a: 2,
        why: '(41 − 6) ÷ 41 ≈ 85%. Measuring re-typed fields shows the real effect of once-only design.' },
      { q: 'Which of these is “once only”?',
        o: ['The new town pre-fills forms with details the government already holds', 'Putting the paper form online as a PDF', 'Opening the counter on Saturdays', 'Asking for the same details again to double-check'], a: 0,
        why: 'Once only means not asking residents again for information the government already has, using lawful data sharing.' },
      { q: 'Why does the city keep paper forms and counter help after going digital?',
        o: ['Because the law forbids online forms', 'Because digital forms are slower', 'Because the vendor charges less for paper', 'Digital by default, never digital only: some residents cannot use online channels'], a: 3,
        why: 'Public services must reach everyone. “Leave no one behind” means assisted and paper routes stay.' },
      { q: 'Aiko still needs one visit to the new town. Why?',
        o: ['To pay a moving fee in cash', 'Her card’s address and chip must be updated in person', 'To collect a paper resident record', 'To meet the mayor'], a: 1,
        why: 'Some steps, like updating the card’s chip and checking identity, still need the counter. Good design makes that one visit short.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshizora City wants to redesign the “having a baby” journey. Name three principles you would apply, one concrete change for each, and one KPI to measure.',
      hint: 'Use digital first, once only and connected one-stop, then pick a number you can count before and after.',
      solution: 'Digital first: parents submit the birth-related child allowance application online with the card. Once only: after the birth notice, the allowance and health insurance forms come pre-filled from the resident register. Connected one-stop: one online flow (or one counter visit) covers the allowance, health insurance and check-up booking. KPI: fields typed again per family (or online completion rate), measured before and after. Keep counter help for parents who need it.',
      lang: 'notes'
    }
  },
  'gov-standard-cloud': {
    quiz: [
      { q: 'How many core business systems must local governments move to national standards under the 2021 law?',
        o: ['5', '20', '47', '1,741'], a: 1,
        why: 'Twenty core businesses, from the resident register to child allowance, each with a standard specification.' },
      { q: 'Why do common data and connection rules matter most for a city?',
        o: ['They make every screen look the same', 'They remove the need for any vendor', 'They let another vendor take over because data is stored the same way', 'They lower electricity bills'], a: 2,
        why: 'Same fields and same interfaces mean data can move. That makes switching vendors realistic and cuts lock-in.' },
      { q: 'Hoshizora City ran the 20 systems for ¥400M a year in FY2018. What is the national 30% goal for it?',
        o: ['¥280M', '¥370M', '¥120M', '¥430M'], a: 0,
        why: '400 × 0.7 = 280. In the example, costs actually rose to ¥430M (+7.5%) in the first year, as many cities reported.' },
      { q: 'Which is a common reason costs rise after moving to the Government Cloud?',
        o: ['Cloud services are banned from discounts', 'Standard systems need more staff at counters', 'The law adds a cloud tax', 'Double running during the move and cloud fees that are not optimised'], a: 3,
        why: 'Running old and new together, plus unoptimised cloud use and new vendor pricing, push costs up. Savings need active cost management.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A town’s welfare team says: “Our old system had a special screen for home visits. Please add it to the standard system.” As the project lead, what do you ask and decide?',
      hint: 'Think fit and gap: change the work, keep it as an add-on, or customise the standard.',
      solution: 'First ask what problem the screen solves and how often it is used. Check whether the standard already covers it in another way. If yes, change the work and train staff. If it is truly needed, build it as a separate add-on that uses the standard data and interfaces, not as a change inside the standard system, so future law changes and vendor switches stay cheap. Record the decision and its owner.',
      lang: 'notes'
    }
  }
});
