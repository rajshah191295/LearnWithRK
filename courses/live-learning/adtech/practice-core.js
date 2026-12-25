/* Advertising & Marketing Tech track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lesson data in core.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ad-ecosystem': {
    quiz: [
      { q: 'Hanami Tea pays for the ads. Which role is that?', o: ['Publisher', 'Advertiser', 'Platform', 'Agency'], a: 1,
        why: 'The advertiser is the brand that pays. The agency plans and buys for it, and publishers and platforms sell the space.' },
      { q: 'Of the ¥2,000,000 sent to the open web, ad tech keeps 30%. How much reaches the publishers?', o: ['¥600,000', '¥1,700,000', '¥2,000,000', '¥1,400,000'], a: 3,
        why: '30% of ¥2,000,000 is ¥600,000 in fees, so ¥1,400,000 reaches the publishers: 14% of the whole ¥10,000,000 budget.' },
      { q: 'What makes a platform a “walled garden”?', o: ['It sells ads on its own apps and keeps the user data inside', 'It only sells TV ads', 'It refuses to work with agencies', 'It charges only by CPA'], a: 0,
        why: 'Big search, social and video platforms are seller and publisher at once, and the data and measurement stay inside their system.' },
      { q: 'Which flow goes from the platforms back to the advertiser?', o: ['The media budget', 'The agency fee', 'Reports on views, clicks and sales', 'The publisher’s inventory'], a: 2,
        why: 'Money flows towards the attention; reports flow back so the advertiser can judge what it bought.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A shoe brand spends ¥5,000,000 a month: a 10% agency fee, ¥2,000,000 on social, and the rest on the open web, where ad tech takes 35%. Work out how many yen reach open-web publishers and what share of the budget that is. Then name two questions you would ask the agency.',
      hint: 'Take the fee off first, then the social spend, then the ad tech share of what is left.',
      solution: 'Fee: ¥500,000. Social: ¥2,000,000. Open web: ¥5,000,000 − ¥500,000 − ¥2,000,000 = ¥2,500,000. Ad tech: 35% = ¥875,000, so publishers get ¥1,625,000 = 32.5% of the budget.<br>Questions: (1) Which fees sit inside the open-web 35% (buying platform, data, verification, selling platform) and can any be cut? (2) Do you receive rebates or volume bonuses from media, and are they passed back to us?',
      lang: 'notes'
    }
  },
  'buying-models': {
    quiz: [
      { q: '1,000,000 impressions at a CPM of ¥500. What is the cost?', o: ['¥500', '¥50,000', '¥500,000', '¥5,000,000'], a: 2,
        why: 'CPM is per 1,000 impressions: 1,000,000 ÷ 1,000 = 1,000 lots × ¥500 = ¥500,000.' },
      { q: 'With 100 sales, which deal is cheapest per sale: CPM ¥500 (¥500,000 total), CPC ¥80 (¥400,000) or CPA ¥4,000 (¥400,000)?', o: ['CPM, because ¥500 is the lowest price', 'CPC and CPA tie at ¥4,000 per sale', 'CPA, because it is per sale', 'They are all the same'], a: 1,
        why: 'Divide each total by 100 sales: ¥5,000, ¥4,000 and ¥4,000. The headline price says little until you convert it.' },
      { q: 'CTR halves. Under which model does the advertiser’s cost per sale double?', o: ['CPC', 'CPA', 'None of them', 'CPM'], a: 3,
        why: 'Under CPM the advertiser still pays ¥500,000 but gets 50 sales instead of 100, so each costs ¥10,000. Under CPC and CPA the seller absorbs the drop.' },
      { q: 'Why is a CPA price usually higher than what the same campaign costs per sale on CPM?', o: ['The seller carries the risk that the ad does not convert', 'CPA ads are shown more often', 'Tax is higher on CPA deals', 'Agencies add a bigger fee to CPA'], a: 0,
        why: 'The party carrying the risk wants to be paid for it. Under CPA that is the publisher or platform.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Two offers for a language-school campaign: Site A sells at CPM ¥700 with an expected CTR of 0.8%; Site B sells at CPC ¥120. Your landing page converts 3% of clicks into trial sign-ups. Which offer is cheaper per sign-up, and what would change your choice?',
      hint: 'Turn the CPM into a cost per click first: how many clicks do 1,000 impressions bring?',
      solution: 'Site A: 1,000 impressions cost ¥700 and bring 8 clicks, so ¥87.5 per click; per sign-up ¥87.5 ÷ 0.03 ≈ ¥2,917. Site B: ¥120 ÷ 0.03 = ¥4,000 per sign-up. Site A is cheaper if its CTR really is 0.8%.<br>What would change it: if Site A’s real CTR falls below about 0.58% (¥700 ÷ ¥120 per 1,000), Site B wins; and if one site’s visitors convert better, redo the sums with that rate. Start with a small test on both.',
      lang: 'notes'
    }
  },
  'funnel-kpis': {
    quiz: [
      { q: '1,000,000 impressions reached 250,000 people. What is the frequency?', o: ['0.25', '4', '25', '250'], a: 1,
        why: 'Frequency = impressions ÷ reach = 1,000,000 ÷ 250,000 = 4 times per person on average.' },
      { q: 'Revenue is ¥1,200,000 from ¥400,000 of ads. What is ROAS?', o: ['300%', '33%', '200%', '¥800,000'], a: 0,
        why: 'ROAS = revenue ÷ ad cost = 1,200,000 ÷ 400,000 = 3, often written as 300%.' },
      { q: 'With a 40% gross margin, what ROAS do you need just to break even on first orders?', o: ['100%', '140%', '400%', '250%'], a: 3,
        why: 'Break-even ROAS = 1 ÷ margin = 1 ÷ 0.4 = 2.5 = 250%. At 300% the campaign makes ¥80,000 profit; below 250% it loses money.' },
      { q: 'Which KPI fits a brand-awareness video campaign best?', o: ['CPA', 'Reach and frequency in the target group', 'Revenue per click', 'Landing-page conversion rate'], a: 1,
        why: 'Awareness is about how many of the right people saw the ad and how often. CPA belongs to sales campaigns.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A cosmetics campaign spent ¥800,000, got 2,000,000 impressions, 400,000 reach, 8,000 clicks and 160 sales at an average order of ¥9,000. The margin is 60%. Work out frequency, CTR, CVR, CPA, ROAS and profit after ads. Is it profitable on first orders?',
      hint: 'Go down the funnel in order. Break-even ROAS is 1 ÷ margin.',
      solution: 'Frequency 2,000,000 ÷ 400,000 = 5. CTR 8,000 ÷ 2,000,000 = 0.4%. CVR 160 ÷ 8,000 = 2%. CPA ¥800,000 ÷ 160 = ¥5,000. Revenue 160 × ¥9,000 = ¥1,440,000, ROAS 180%. Gross profit 60% = ¥864,000, minus ¥800,000 ads = ¥64,000 profit. Break-even ROAS = 1 ÷ 0.6 ≈ 167%, so yes, just profitable on first orders.',
      lang: 'notes'
    }
  },
  'ad-auction': {
    quiz: [
      { q: 'Mori Leaf bids ¥80 with quality 9. What is its ad rank in the simple model?', o: ['89', '720', '80', '9'], a: 1,
        why: 'Ad rank = bid × quality = 80 × 9 = 720, the highest of the three, so it wins the top slot despite the lowest bid.' },
      { q: 'How much does Mori Leaf pay per click?', o: ['¥67', '¥80', '¥120', '¥108'], a: 0,
        why: 'It pays just enough to keep its rank: the next rank (600) ÷ its quality (9) = 66.7, rounded up to ¥67.' },
      { q: 'Hanami Tea bids the most but ranks second. What would help it most?', o: ['Bidding even higher every time', 'Running more ads with the same text', 'Improving the ad and landing page to raise quality', 'Moving to CPM pricing'], a: 2,
        why: 'A higher quality score raises rank and lowers the price paid, while a higher bid only raises cost.' },
      { q: 'On most open-web exchanges today, what does the winner pay?', o: ['The second-highest bid plus ¥1', 'Nothing until a sale', 'The floor price', 'Its own bid (first price)'], a: 3,
        why: 'Exchanges moved to first-price auctions, so buyers use bid shading to avoid paying more than needed.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Three ads compete for 2 slots: Shop X bids ¥150 with quality 4, Shop Y bids ¥100 with quality 7, Shop Z bids ¥60 with quality 8. Rank them, say who gets the slots and what each winner pays per click in the simple model. Then give Shop X one piece of advice.',
      hint: 'Rank = bid × quality. Price = next rank ÷ own quality, rounded up.',
      solution: 'Ranks: X 600, Y 700, Z 480. Slot 1: Shop Y pays 600 ÷ 7 = 85.7 → ¥86. Slot 2: Shop X pays 480 ÷ 4 = ¥120. Shop Z gets no slot.<br>Advice for X: it pays ¥120 for the second slot because its quality is low. Making the ad match the search better and speeding up the landing page would raise quality, lift its rank and cut its price per click.',
      lang: 'notes'
    }
  }
});
