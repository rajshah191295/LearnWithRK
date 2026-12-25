/* Government & Public Services track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Numbers match the lessons. People, places and figures are fictional examples; Japan facts are as of 2026. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gov-japan-market': {
    quiz: [
      { q: 'By when do ministries send their budget requests (概算要求) to the Ministry of Finance?',
        o: ['The end of March', 'The end of August', 'The end of December', 'Any time during the year'], a: 1,
        why: 'Requests go in by the end of August; the Cabinet sets a draft in December and the Diet votes it before the new fiscal year.' },
      { q: 'Kawasemi Systems first talks to the city in June 2026 and signs in May 2027. How long is that lead time?',
        o: ['5 months', '23 months', '11 months', '17 months'], a: 2,
        why: 'June 2026 to May 2027 is 11 months. The project had to enter the autumn budget request before any tender.' },
      { q: 'What do you need to bid in most national government tenders?',
        o: ['The unified qualification (全省庁統一資格)', 'An office in Tokyo', 'A recommendation from a ministry', 'Nothing: anyone may bid'], a: 0,
        why: 'One registration covers all ministries, graded A to D by size and record. Local bodies keep their own bidder lists.' },
      { q: 'A vendor sees a city tender notice in May and starts talking to the city then. What is the main risk?',
        o: ['Tenders in May are illegal', 'The city will refuse to answer forever', 'The budget can no longer be spent', 'The shape of the project, budget and specification is already set'], a: 3,
        why: 'By the time a tender is public, the budget was voted and the specification written. Influence comes much earlier.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You join a small SaaS firm that wants its first municipal clients in Japan. Draft a one-year plan: when to do what, and which buyers to target first.',
      hint: 'Use the calendar: registration, learning needs in spring, budget requests in autumn, tenders from April.',
      solution: 'Spring: register on the bidder lists of target prefectures and cities, and meet departments to learn their problems. Early summer: offer a small free trial or demo, and give clear costs so a department can put the project into its autumn budget request. Autumn: support their request with numbers (time saved, cost). Winter: wait for the assembly vote and prepare bid documents. From April: watch tender notices and bid. Target first: mid-sized cities and groups of small towns buying jointly, perhaps with a package vendor partner.',
      lang: 'notes'
    }
  },
  'gov-case-renewal': {
    quiz: [
      { q: 'Of 140 customisations, 98 are dropped. What share is that?',
        o: ['98%', '30%', '42%', '70%'], a: 3,
        why: '98 ÷ 140 = 70%. Thirty more change the work instead, and only 12 stay as separate add-ons.' },
      { q: 'Who should decide each gap between the city’s work and the standard?',
        o: ['The business owner, such as the head of the tax department', 'The vendor’s developers', 'The cloud provider', 'The Digital Agency, for each city'], a: 0,
        why: 'A gap is a business choice about how staff work or what to pay for; the owner must decide and live with it.' },
      { q: 'Rehearsal 3 fails 12 of 61,500 records. What is the failure rate?',
        o: ['1.2%', 'About 0.02%', '0.6%', '12%'], a: 1,
        why: '12 ÷ 61,500 ≈ 0.02%. Each remaining failure is fixed by hand before the real move.' },
      { q: 'What is the right go/no-go rule before opening the new tax system on Monday?',
        o: ['Go if most screens work', 'Go if the vendor says it is ready', 'Go only if record counts and total tax due match the old system exactly', 'Go if the help desk is staffed'], a: 2,
        why: 'Counts and money totals prove the data moved correctly. Any mismatch means no go until it is explained.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Two weeks before cut-over, rehearsal 3 shows the total tax due differs by ¥1.2 million between old and new systems. The vendor says “it is rounding, go live anyway”. What do you do?',
      hint: 'Think about the go/no-go rule, how to find the cause, and who decides.',
      solution: 'Do not accept “rounding” without proof. Break the total down by tax type, ward and record group to find where the difference sits, and check how the old and new systems round. If it is a real rule difference, the tax department decides which rule is legally right and the data or settings are fixed. Run another rehearsal and only go live when totals match or every remaining difference is explained and signed off by the business owner. Move the date if needed.',
      lang: 'notes'
    }
  },
  'gov-incident-payment': {
    quiz: [
      { q: '3,200 households should get ¥30,000 each. The bank’s file total is ¥97,230,000. How much was overpaid?',
        o: ['¥1,230,000', '¥96,000,000', '¥30,000', '¥3,200,000'], a: 0,
        why: 'Planned: 3,200 × 30,000 = ¥96,000,000. Difference: ¥1,230,000, which is 41 double payments of ¥30,000.' },
      { q: 'What should the city do first when it spots the mismatch?',
        o: ['Fix the data quietly', 'Find who made the mistake', 'Stop the next run and keep files and logs as evidence', 'Wait until all repayments are in'], a: 2,
        why: 'Contain first: stop further damage and keep evidence. Sizing, telling people and fixing come next.' },
      { q: 'After four weeks 37 of 41 households have repaid. What share is that?',
        o: ['About 37%', 'About 90%', 'About 99%', 'About 41%'], a: 1,
        why: '37 ÷ 41 ≈ 90%. Kind letters, a help line and instalments help families who already spent the money.' },
      { q: 'Which single control would have stopped this incident before money left?',
        o: ['A faster bank', 'A new logo on letters', 'More staff at the counter', 'A control total that blocks any file not equal to the approved plan'], a: 3,
        why: 'Comparing the file’s count and amount with the plan would have shown 41 extra lines and blocked the send.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the first public notice (4–5 sentences) Hoshizora City should post on its website on the day it finds the double payments.',
      hint: 'Say what happened, who is affected, what the city is doing, what families should do, and how to get help. Apologise plainly.',
      solution: 'On [date], some households received the one-off support payment twice because of an error in the payment file. 41 households are affected; no household was left unpaid. We sincerely apologise for the trouble this causes. We will contact each affected family by letter and phone, and ask them to return the extra ¥30,000, with options to pay in instalments. Please do not worry if you received only one payment. For questions, call our dedicated help line at [number], weekdays 8:30–17:15. We will report the cause and our prevention measures once our review is complete.',
      lang: 'notes'
    }
  }
});
