/* Advertising & Marketing Tech track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Numbers match the lesson data in realworld.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'lift-test-case': {
    quiz: [
      { q: 'Test regions sold ¥24,000,000, matched control regions ¥22,800,000. What is the lift?', o: ['¥24,000,000', '¥22,800,000', '¥1,200,000', '¥46,800,000'], a: 2,
        why: 'Lift = test − control (the groups matched before the test): ¥1,200,000.' },
      { q: 'The lift is ¥1,200,000 for ¥1,000,000 of ads. What is the iROAS?', o: ['120%', '800%', '12%', '220%'], a: 0,
        why: 'Incremental revenue ÷ ad spend = 1.2, i.e. 120%. The report’s 800% counted sales that would have happened anyway.' },
      { q: 'At a 40% gross margin, what do the ads earn after their cost?', o: ['+¥480,000', '−¥520,000', '+¥200,000', '¥0'], a: 1,
        why: 'Gross profit on the lift: ¥1,200,000 × 40% = ¥480,000. Minus ¥1,000,000 spend = −¥520,000.' },
      { q: 'Why check sales in both groups in the 4 weeks before the test?', o: ['To pick the winner early', 'To set the CPM', 'To spend the budget', 'To make sure the groups were alike, so the difference comes from the ads'], a: 3,
        why: 'A pre-period check shows the groups behave the same without the change, so the test result can be trusted.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A retargeting campaign reports ROAS 600% on ¥2,000,000 of spend. A user holdout shows extra revenue of ¥3,000,000. The gross margin is 50%. Work out the iROAS and the profit after ads, and write a one-line recommendation.',
      hint: 'iROAS = lift ÷ spend; profit = lift × margin − spend.',
      solution: 'iROAS: ¥3,000,000 ÷ ¥2,000,000 = <b>150%</b>.<br>Profit: ¥3,000,000 × 50% − ¥2,000,000 = <b>−¥500,000</b>.<br>Recommendation: shrink retargeting (shorter windows, frequency caps, exclude recent buyers) and retest, rather than trusting the 600% report.',
      lang: 'notes'
    }
  },
  'japan-launch': {
    quiz: [
      { q: 'Since when has hidden paid promotion (stealth marketing) been treated as a misleading representation in Japan?', o: ['April 2022', 'June 2023', 'October 2023', 'January 2020'], a: 2,
        why: 'From 1 October 2023, stealth marketing is a designated misleading representation under the Premiums and Representations Act.' },
      { q: 'What does the PMD Act (薬機法) mean for a skincare launch?', o: ['Cosmetics may not claim to treat or cure', 'TV ads are banned', 'Only LINE may be used', 'Prices must be shown in dollars'], a: 0,
        why: 'The Act limits claims for medicines, quasi-drugs and cosmetics, so every claim needs a legal check.' },
      { q: 'Lumi Skin puts ¥15M of a ¥50M budget into TV and connected TV. What share is that?', o: ['15%', '30%', '50%', '20%'], a: 1,
        why: '15 ÷ 50 = 30%.' },
      { q: 'Since 2021, Japan’s internet ad spend has been…', o: ['smaller than radio', 'about the same as newspapers', 'shrinking every year', 'larger than TV, newspapers, magazines and radio combined'], a: 3,
        why: 'Dentsu’s yearly report has shown internet ad spend above the four traditional media combined since 2021.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A foreign snack brand has ¥20M for its first year in Japan and wants young adults in big cities. Draft a media mix (channels and shares that add up to 100%) and list three rules to build in.',
      hint: 'Think reach, social and creators, search, and where snacks are bought (convenience stores, supermarkets).',
      solution: 'Example mix: creators on TikTok and Instagram 30% (¥6M), YouTube and connected TV 25% (¥5M), LINE ads and account 15% (¥3M), convenience-store retail media and sampling 20% (¥4M), search 10% (¥2M). Total ¥20M.<br>Rules: (1) every paid creator post clearly marked as an ad (since Oct 2023); (2) food claims and labels checked; (3) site tag notice and consent for any data shared with partners.',
      lang: 'notes'
    }
  },
  'tracking-incident': {
    quiz: [
      { q: 'Platform sales fall from 295 to 183 overnight, spend unchanged. What do you check first?', o: ['Orders in your own shop system', 'The CPM of last month', 'The agency fee', 'The logo'], a: 0,
        why: 'Your own order data answers “business or tracking?”. If orders are normal, the problem is measurement.' },
      { q: 'Orders 305, platform sales 183. What is the match rate?', o: ['97%', '40%', '60%', '166%'], a: 2,
        why: '183 ÷ 305 = 60%, against a normal 97%.' },
      { q: 'Why act quickly even though real sales are fine?', o: ['Because the CPM rises', 'Because automated bidding lowers bids on the false drop, which cuts real sales', 'Because consent expires', 'Because the report is weekly'], a: 1,
        why: 'Bidding systems trust the conversion signal. Broken data steers real money in the wrong direction.' },
      { q: 'Which step best prevents a repeat?', o: ['Raise the budget', 'Turn off automated bidding forever', 'Remove all tags', 'An alert on the match rate and a tracking check in every release'], a: 3,
        why: 'Monitoring plus a release checklist with an owner catches the problem in hours, not days.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a five-line incident note for the client: what happened, impact, fix, clean-up and prevention. Use the lesson’s numbers.',
      hint: 'Keep each line to one fact. Separate real business impact from reporting impact.',
      solution: 'What: a Saturday 23:00 site release moved checkout to a new page without the conversion tag.<br>Impact: real orders were normal (305 on Sunday); platform sales fell to 183 (match rate 60% vs 97%), and automated bidding began lowering bids.<br>Fix: tag restored Monday 11:00 and checked with a test order.<br>Clean-up: broken days excluded from bidding, missing sales uploaded, report annotated.<br>Prevention: alert when match rate < 80%; tracking test in every release, owned by the analytics lead.',
      lang: 'notes'
    }
  }
});
