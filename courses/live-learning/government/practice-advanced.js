/* Government & Public Services track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons. People, places and figures are fictional examples; Japan facts are as of 2026.
 * General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gov-privacy-security': {
    quiz: [
      { q: 'What changed for Japanese local governments’ privacy rules in April 2023?',
        o: ['They stopped handling personal data', 'They came under the national personal information act instead of their own ordinances', 'Each had to write a new ordinance', 'Privacy rules were dropped for public bodies'], a: 1,
        why: 'A 2021 amendment brought the public sector under the APPI; local governments joined in April 2023, ending hundreds of different ordinances.' },
      { q: 'A welfare officer asks for 11 fields but the case needs 3. Which gate does this fail?',
        o: ['Minimum data', 'Legal basis', 'Logging', 'None: more data is always safer'], a: 0,
        why: 'Even with a valid basis and purpose, only the data the purpose needs should be released.' },
      { q: 'At Hoshizora City, 6 of 12 incidents were letters or emails sent to the wrong person. What is the best first control?',
        o: ['A stronger firewall', 'Banning USB sticks', 'Turning off email', 'A second-person check at the sending step'], a: 3,
        why: 'Half the incidents happen when sending. A simple check before sending addresses the largest cause; firewalls do not stop a wrong address.' },
      { q: 'In the three-layer model, where do My Number systems sit?',
        o: ['On the internet layer, for speed', 'On the LGWAN layer with email', 'On a closed layer with no internet connection', 'On staff smartphones'], a: 2,
        why: 'My Number systems are isolated from the internet. Daily work runs on LGWAN; internet use goes through a prefecture security cloud.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A staff member wants to export a list of all residents over 75 to a spreadsheet to plan home visits during a heatwave. Walk the request through the gates and say what you would allow.',
      hint: 'Ask: may we (basis and purpose), must we (minimum data), who saw it (access and logs), and how long it is kept.',
      solution: 'May we: check the legal basis and that heatwave welfare checks fit the purpose the data was collected for (or a clear rule for protecting life). Must we: release only name, address, phone and a flag for living alone, not income or health details. Who saw it: put the file in a protected folder for the named team, log access, no email attachments. Retention: delete it when the heatwave plan ends. Record the decision.',
      lang: 'notes'
    }
  },
  'gov-procurement-reform': {
    quiz: [
      { q: 'Price points are 40 × lowest price ÷ this price. The lowest bid is ¥150M. How many price points does a ¥170M bid get?',
        o: ['40', '30', 'About 35.3', 'About 45.3'], a: 2,
        why: '40 × 150 ÷ 170 ≈ 35.3. The cheapest bid gets the full 40.' },
      { q: 'Vendor A: tech 30, price 40. Vendor B: tech 52, price 35.3. Who wins under comprehensive evaluation?',
        o: ['Vendor B, with 87.3 points', 'Vendor A, because it is cheapest', 'Vendor A, with 70 points', 'It is a tie'], a: 0,
        why: '30 + 40 = 70 against 52 + 35.3 = 87.3. Quality points let a better bid win even if it is not the cheapest.' },
      { q: 'One giant contract drew 1 bidder; four lots drew 3, 4, 3 and 3. What is the average per lot?',
        o: ['3', '13', '4', '3.25'], a: 3,
        why: '(3 + 4 + 3 + 3) ÷ 4 = 3.25. Smaller lots let more firms, including smaller ones, compete.' },
      { q: 'Which contract clause most directly reduces vendor lock-in?',
        o: ['A longer maintenance period', 'Full data export in a named standard format, plus handover help', 'A higher price ceiling', 'Penalties for late invoices'], a: 1,
        why: 'If data and knowledge can move to a new vendor, the city can really change suppliers at renewal.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshizora City plans one ¥900M contract for a new welfare platform over four years. Suggest a better buying plan in 4–5 bullet points.',
      hint: 'Use the levers: evaluation, lots, data ownership, exit, small releases.',
      solution: '• Start with a short discovery phase to learn user needs before fixing scope. • Split the work into lots (portal, case system, data platform, operations) with one clear integration owner. • Use comprehensive evaluation so quality counts, not only price. • Require data in a standard format owned by the city, with export and handover duties in every contract. • Deliver in short releases tested with real users, with a decision point after each one.',
      lang: 'notes'
    }
  },
  'gov-ai-use-cases': {
    quiz: [
      { q: '9,000 calls a month, notes take 6 minutes by hand and 2 minutes with an AI draft. How many staff hours a month are saved?',
        o: ['300', '900', '600', '4,000'], a: 2,
        why: '9,000 × 6 ÷ 60 = 900 h before; 9,000 × 2 ÷ 60 = 300 h after; 900 − 300 = 600 h saved.' },
      { q: 'A review of 300 AI summaries finds 9 errors. What is the error rate?',
        o: ['3%', '0.3%', '9%', '30%'], a: 0,
        why: '9 ÷ 300 = 3%. Below the 5% target, but 2 made-up details show why a person must still check each summary.' },
      { q: 'Which use case belongs in “high value, high risk”, where a person must decide?',
        o: ['Drafting meeting notes', 'Translating a notice', 'Searching staff manuals', 'Deciding whether a family gets a benefit'], a: 3,
        why: 'Decisions about people’s rights and money carry high risk if wrong; AI may support, but a person decides and explains.' },
      { q: 'A staff member pastes a resident’s case notes into a free public chatbot. What is the main problem?',
        o: ['The chatbot may be slow', 'Personal data leaves approved, contracted systems', 'The answer will be in English', 'It costs too much'], a: 1,
        why: 'Resident data must stay in approved tools with contracts on storage and no training on the data.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The mayor wants an AI chatbot on the city website “by April” to answer residents’ questions about garbage, taxes and benefits. Write a short pilot plan with scope, guardrails and how you will measure it.',
      hint: 'Start low risk, keep humans for decisions, and measure both value and errors.',
      solution: 'Scope: start with garbage sorting and opening-hours questions (low risk, high volume); for taxes and benefits, only link to official pages and offer a person. Guardrails: an approved service with a data contract; no personal data collected; answers drawn only from official pages; a clear “AI” label and a way to reach staff. Measure: share of questions answered, a weekly review of a sample for wrong answers (target under a set rate), resident satisfaction, and fewer phone calls on those topics. Expand only if the numbers hold.',
      lang: 'notes'
    }
  }
});
