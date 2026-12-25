/* Sports & Fitness Business track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * 4 questions each, the answer index varies, every option is plausible, `why` teaches. Same numbers as the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ticket-pricing': {
    quiz: [
      { q: 'A club sells 61,000 tickets for 75,000 seats. What is its sell-through?', o: ['61%', '75%', '81%', '123%'], a: 2,
        why: 'Sell-through = tickets sold ÷ seats available = 61,000 ÷ 75,000 ≈ 81%.' },
      { q: 'With one price of ¥2,800, what happens at the derby with demand of 18,000 for 15,000 seats?', o: ['3,000 fans are turned away and seats are priced too low', 'The stadium is half empty', 'Revenue is the same as with dynamic pricing', 'Season-ticket holders pay more'], a: 0,
        why: 'Demand is above capacity, so 3,000 fans cannot buy, and the club could have charged more for the scarce seats.' },
      { q: 'Ticket revenue rises from ¥170.8M to ¥190.0M over 75,000 seats. What is the new revenue per seat?', o: ['¥2,277', '¥2,800', '¥3,600', '¥2,533'], a: 3,
        why: 'Revenue per seat = ticket revenue ÷ seats available = 190,000,000 ÷ 75,000 ≈ ¥2,533.' },
      { q: 'Which guardrail keeps dynamic pricing fair to loyal fans?', o: ['Changing prices every hour', 'Protecting season-ticket prices and publishing price bands', 'Hiding the price until checkout', 'Allowing unlimited resale'], a: 1,
        why: 'Loyal fans keep their price, everyone sees the bands in advance, and resale goes through the official platform.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A weeknight match is forecast at 8,000 fans for 15,000 seats at ¥2,800. Propose a price and estimate the effect if a ¥2,300 price brings 10,000 fans.',
      hint: 'Compare ticket revenue at both prices, then add food at about ¥900 per extra fan.',
      solution: 'At ¥2,800: 8,000 × 2,800 = ¥22.4M. At ¥2,300: 10,000 × 2,300 = ¥23.0M, plus 2,000 extra fans × ¥900 food ≈ ¥1.8M. So ¥2,300 earns about ¥2.4M more and brings 2,000 new fans who may come back. I would keep season-ticket prices unchanged and announce the band in advance.',
      lang: 'notes'
    }
  },
  'fan-data': {
    quiz: [
      { q: 'What does a customer data platform (CDP) mainly do?', o: ['Prints tickets', 'Joins records from many systems into one profile per fan', 'Sets ticket prices', 'Replaces the stadium POS'], a: 1,
        why: 'A CDP collects records from ticketing, shop, app and other systems and matches them into one profile per person.' },
      { q: '240,000 records match to 150,000 unique fans. How many records per fan on average?', o: ['1.6', '0.6', '2.4', '1.0'], a: 0,
        why: '240,000 ÷ 150,000 = 1.6 records per fan. Counting records as fans would overstate the fan base by 60%.' },
      { q: 'Which key is the weakest for automatic ID matching?', o: ['Email address', 'Member number', 'Phone number', 'Name alone'], a: 3,
        why: 'Two fans can share a name and one fan can spell it two ways. Exact keys such as email or member number are safer.' },
      { q: 'What may a sponsor report contain?', o: ['The names and emails of fans reached', 'Fans’ purchase histories', 'Totals such as fans reached and campaign results', 'The full fan database'], a: 2,
        why: 'Sponsor reports use totals. Giving personal data to a third party needs its own consent under Japan’s APPI.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Marketing wants to email all 150,000 fans about a new shirt. Write the three checks you would run before the campaign goes out.',
      hint: 'Think about consent, duplicates and how to measure the result.',
      solution: '1) Send only to fans with marketing consent (96,000 here), and honour opt-outs. 2) Use matched profiles so nobody gets the email three times. 3) Agree how to measure success, for example shirt sales from the email link within two weeks, and compare with a small group who did not get the email.',
      lang: 'notes'
    }
  },
  'member-churn': {
    quiz: [
      { q: '60 of 1,500 members leave this month. What is monthly churn?', o: ['6%', '4%', '2.5%', '40%'], a: 1,
        why: 'Churn = members who left ÷ members at the start = 60 ÷ 1,500 = 4%.' },
      { q: 'With 4% monthly churn, what is the average member lifetime?', o: ['4 months', '12 months', '25 months', '40 months'], a: 2,
        why: 'Average lifetime ≈ 1 ÷ churn = 1 ÷ 0.04 = 25 months.' },
      { q: 'Contribution is ¥8,500 a month and lifetime 25 months. CAC is ¥30,000. What is LTV ÷ CAC?', o: ['About 7×', 'About 3×', 'About 0.3×', 'About 25×'], a: 0,
        why: 'LTV = 8,500 × 25 = ¥212,500; 212,500 ÷ 30,000 ≈ 7.1×.' },
      { q: 'Which early signal best predicts that a new member will stay?', o: ['The joining fee they paid', 'Their age', 'The day of the week they joined', 'How often they visit in the first month'], a: 3,
        why: 'In the cohort, members with 4+ visits in month 1 kept 90% to month 6, those with fewer only 30%.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A gym’s churn rose from 3% to 5% after a price rise. Contribution is ¥8,500 a month. Show the change in LTV and suggest one action.',
      hint: 'Lifetime = 1 ÷ churn; LTV = contribution × lifetime.',
      solution: 'At 3%: lifetime ≈ 33.3 months, LTV ≈ ¥283,000. At 5%: lifetime 20 months, LTV ¥170,000, about 40% less. Unless the new price raised contribution a lot, the rise destroyed value. Action: look at which cohort left (new or long-term members) and offer the old price to long-term members, or a cheaper off-peak plan.',
      lang: 'notes'
    }
  }
});
