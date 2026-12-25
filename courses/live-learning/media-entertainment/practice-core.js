/* Media & Entertainment track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'me-revenue-models': {
    quiz: [
      { q: 'Kumo Media has 400,000 subscribers paying ¥1,000 a month. What is the yearly subscription revenue?', o: ['¥400m', '¥4,800m', '¥1,200m', '¥48m'], a: 1,
        why: '400,000 × ¥1,000 × 12 = ¥4,800,000,000, or ¥4,800m. Forgetting the × 12 gives ¥400m, one month only.' },
      { q: 'An ad-supported service shows 1,200 million ad views at a ¥1,000 CPM. What does it earn?', o: ['¥1,200m', '¥1,200,000m', '¥120m', '¥12m'], a: 0,
        why: 'CPM is the price per 1,000 views: 1,200m ÷ 1,000 × ¥1,000 = ¥1,200m.' },
      { q: 'Which revenue model gives the rights owner the least contact with the viewer?', o: ['Subscription on its own service', 'Selling rentals in its own app', 'Licensing the series to another platform', 'Its own ad-supported channel'], a: 2,
        why: 'With a licence, the other platform owns the viewer relationship and the viewing data; the rights owner only receives a fee.' },
      { q: 'Toy makers sell ¥10,000m of goods based on the series and pay an 8% royalty. Who carries the stock risk?', o: ['The rights owner', 'The streaming platform', 'The viewers', 'The toy makers (licensees)'], a: 3,
        why: 'Licensees design, make and sell the goods, so unsold stock is their problem. The rights owner earns 8% of sales: ¥800m.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A small studio owns one popular series. It earns ¥300m from subscriptions on its own app and nothing else. Name three other revenue meters it could add, and for each say one risk.',
      hint: 'Go through the five meters in the lesson: subscription, advertising, transactional, licensing, merchandise. Which are missing?',
      solution: '1. Licensing to an overseas platform: a fixed fee for a territory and period. Risk: an exclusive deal can block its own app in that market.\n2. A free ad-supported tier: reaches people who will not pay. Risk: subscribers may downgrade (cannibalisation), and unsold slots earn nothing.\n3. Merchandise licensing: royalties from goods makers. Risk: poor-quality goods hurt the brand, so the studio must approve designs.\n(Transactional sales of a film version are another option, with money peaking at release.)',
      lang: 'notes'
    }
  },
  'me-value-chain': {
    quiz: [
      { q: 'At Lumen Stream, how much of a ¥1,000 monthly fee pays for content?', o: ['¥80', '¥140', '¥520', '¥1,000'], a: 2,
        why: 'Content (licences and originals) takes ¥520, more than half. ¥140 is marketing and ¥80 is operating profit.' },
      { q: 'In the value chain, who usually owns the IP of a new series?', o: ['The party that pays for production and takes the risk', 'The cinema or platform that shows it', 'The writers, always', 'The audience'], a: 0,
        why: 'Risk and ownership usually go together: whoever finances the production normally owns the rights.' },
      { q: 'Lumen Stream\'s content cost rises 10% and nothing else changes. What happens to the ¥80 operating profit?', o: ['It rises to ¥88', 'It stays at ¥80', 'It falls to ¥72', 'It falls to ¥28'], a: 3,
        why: 'Content is ¥520, so 10% more is +¥52. Profit falls from ¥80 to ¥28: a thin margin swings a lot.' },
      { q: 'What does "amortisation" of content mean?', o: ['Paying the studio in instalments', 'Spreading the cost over the period the content is expected to be watched', 'Removing old titles from the catalogue', 'Splitting revenue between partners'], a: 1,
        why: 'A big original is not expensed all at once; its cost is spread over its expected viewing life, which changes when profit shows up.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An animation studio is offered two deals for a new series: (A) a ¥200m fee to make it, rights go to the platform; (B) ¥160m plus 25% of the rights. Explain the trade-off in three short points.',
      hint: 'Think about risk and ownership: who gains if the series becomes a hit, and who loses if it flops?',
      solution: 'A: ¥40m more cash now and no risk, but no share in a hit: licences, goods and sequels all earn for the platform.\nB: less cash (the studio may have to fund part of the cost) but it owns 25% of the IP, so it shares in every future meter for years.\nChoose B if the studio can survive a flop and believes in the series; choose A if cash and certainty matter more.',
      lang: 'notes'
    }
  },
  'me-sub-vs-ads': {
    quiz: [
      { q: 'A Standard viewer watches 20 hours a month, with 8 ad slots an hour, 75% fill and a ¥2,000 CPM. What is the ad revenue per month?', o: ['¥320', '¥240', '¥2,000', '¥24'], a: 1,
        why: '20 × 8 × 75% × ¥2,000 ÷ 1,000 = ¥240. Without the fill rate you would get ¥320.' },
      { q: 'Premium costs ¥1,500 a month with 4% monthly churn. What is the lifetime revenue of one subscriber?', o: ['¥37,500', '¥6,000', '¥1,560', '¥60,000'], a: 0,
        why: 'Lifetime revenue = ARPU ÷ churn = ¥1,500 ÷ 4% = ¥37,500 (an average stay of 25 months).' },
      { q: 'What is "cannibalisation" when a service adds a cheaper ad tier?', o: ['Ads that play too often', 'Pirates copying the ad tier', 'Rival services lowering their prices', 'Existing Premium subscribers moving down to the cheaper tier'], a: 3,
        why: 'Each downgrade from Premium (¥1,500) to Standard (¥1,040 ARPU) loses ¥460 a month, which offsets the new users the tier brings.' },
      { q: 'Why can a free tier still be worth running?', o: ['It has the lowest churn', 'It needs no content', 'It reaches people who would never pay, and some upgrade later', 'Its CPM is always the highest'], a: 2,
        why: 'Free users earn a little each through ads (¥108 a month here), but there are many of them, and they form a funnel towards paid tiers.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Lumen Stream wants to raise ad revenue on the Standard tier from ¥240 to ¥300 a month per user. Give two ways to do it, with the numbers, and one risk for each.',
      hint: 'Ad revenue = hours × slots per hour × fill rate × CPM ÷ 1,000. Change one input at a time.',
      solution: 'Way 1, fill rate: 75% → about 94% gives 20 × 8 × 93.75% × ¥2,000 ÷ 1,000 = ¥300. Needs more advertiser demand; discounting to fill slots can lower CPM.\nWay 2, CPM: ¥2,000 → ¥2,500 gives 20 × 8 × 75% × ¥2,500 ÷ 1,000 = ¥300. Needs better targeting or premium content; prices that are too high lower fill.\n(Adding a 10th slot per hour also reaches ¥300, but more ads can raise churn.)',
      lang: 'notes'
    }
  }
});
