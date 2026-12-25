/* Capital Markets & Trading track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (fictional companies and figures). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'fat-finger-incident': {
    quiz: [
      { q: 'In the first minutes of a fat-finger incident, what comes first?', o: ['Writing the root-cause report', 'Finding who to blame', 'Containing it: stop the orders and assess the position', 'Changing every limit in the firm'], a: 2,
        why: 'Contain first, recover next, and analyse later in a calm review.' },
      { q: '123,000 shares were sold when 3,000 were wanted. They are bought back ¥35 higher on average. What is the loss?', o: ['¥4.3 m', '¥105,000', '¥4.2 m', '¥42 m'], a: 2,
        why: '123,000 − 3,000 = 120,000 extra shares; 120,000 × ¥35 = ¥4.2 m.' },
      { q: 'Which is the most useful root cause?', o: ['The dealer was careless', 'Nobody owned or reviewed limit data after the migration', 'The market was busy', 'The keyboard was too sensitive'], a: 1,
        why: 'It points to a fix the firm controls: ownership, review and four-eyes on limit data.' },
      { q: 'Where does the position from a firm\'s own trading error usually go?', o: ['The firm\'s error account', 'The client\'s account', 'The exchange\'s account', 'The CCP\'s default fund'], a: 0,
        why: 'The firm bears its own mistake and keeps it apart from client positions.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a one-page incident summary for the fat-finger order: a timeline, the impact, the root cause and four fixes, each with an owner.',
      hint: 'Use the notes panel. Keep it blameless: describe what the system allowed, not who slipped.',
      solution: 'Timeline: 09:00:05 order 300,000 instead of 3,000; size check passed (limit 1,000,000 instead of 50,000); 09:00:20 price alert; 09:00:41 kill switch, 123,000 filled and 177,000 cancelled; 10:30 120,000 bought back. Impact: loss ¥4.2 m in the error account; no client harmed; exchange informed. Root cause: limit data set wrongly in a migration and never reviewed. Fixes: soft warning above 10× usual size (trading IT), hard limits from daily volume (risk), four-eyes and a daily limit report (risk operations), quarterly kill-switch drill (desk head).',
      lang: 'notes'
    }
  },
  'us-t1-project': {
    quiz: [
      { q: 'When did US share settlement move from T+2 to T+1?', o: ['January 2020', 'May 2024', 'April 2022', 'It has not moved'], a: 1,
        why: 'US shares moved to T+1 settlement in May 2024.' },
      { q: 'SSI mismatches (210) and late allocations (140) are among 500 breaks. What share are they?', o: ['42%', '28%', '35%', '70%'], a: 3,
        why: '(210 + 140) ÷ 500 = 70%: two causes make most of the trouble.' },
      { q: 'A trade at 15:00 in New York in summer happens at what time in Tokyo?', o: ['04:00 the next day', '02:00 the same day', '15:00 the same day', '22:00 the same day'], a: 0,
        why: 'Tokyo is 13 hours ahead of New York in US summer time, so 15:00 becomes 04:00 the next day.' },
      { q: 'Why keep the same KPI definitions before and after the project?', o: ['To make the numbers look better', 'Because the client asked for new ones', 'So the improvement can be trusted and compared', 'Because definitions never matter'], a: 2,
        why: 'If the measure changes, nobody can tell whether the process improved.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> After the project, the remaining breaks are: wrong account 45, other 25, price or fee 32, late allocation 28, SSI 21. Sort them into a Pareto list, give the share of the top two, and propose the next fix.',
      hint: 'Total them first, then sort from largest to smallest.',
      solution: 'Total 151. Sorted: wrong account 45, price or fee 32, late allocation 28, other 25, SSI 21. Top two = 77 ÷ 151 = 51%. Next fix: validate account numbers against the client master at order entry, so wrong accounts are caught before the trade.',
      lang: 'notes'
    }
  },
  'japan-market-map': {
    quiz: [
      { q: 'Which body is the central counterparty for TSE trades?', o: ['JASDEC', 'JSCC', 'JSDA', 'The SESC'], a: 1,
        why: 'Japan Securities Clearing Corporation (JSCC), part of JPX, clears trades. JASDEC handles book-entry settlement of shares.' },
      { q: 'A stock trades at ¥2,000 with a trading unit of 100 shares. What does one unit cost?', o: ['¥2,000', '¥20,000', '¥2 m', '¥200,000'], a: 3,
        why: '¥2,000 × 100 = ¥200,000.' },
      { q: 'What are the TSE trading hours?', o: ['9:00–11:30 and 12:30–15:30', '9:00–15:00 without a break', '8:00–17:00', '9:30–16:00'], a: 0,
        why: 'Two sessions with a lunch break; the close moved to 15:30 in November 2024.' },
      { q: 'A stock closed at ¥1,800 and its daily price band is ¥400. What range can it trade in today?', o: ['¥1,700–¥1,900', '¥1,400–¥2,200', '¥1,800–¥2,200', '¥1,000–¥2,600'], a: 1,
        why: '1,800 − 400 = 1,400 and 1,800 + 400 = 2,200.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A foreign broker is building an order system for Japanese shares. List five Japan-specific checks or settings it needs, with one line on why each matters.',
      hint: 'Think about units, price limits, session times, the calendar and the rule makers.',
      solution: '1. Whole units of 100 shares: other sizes are rejected. 2. Daily price limit per stock: orders outside the band cannot trade. 3. Session times with the lunch break and the 15:30 close: for routing and algos. 4. Japanese holiday calendar: T+2 counts Japanese business days. 5. JSDA and JPX rules plus FIEA duties: reporting, client checks and surveillance.',
      lang: 'notes'
    }
  }
});
