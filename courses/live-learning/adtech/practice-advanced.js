/* Advertising & Marketing Tech track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lesson data in advanced.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'privacy-consent': {
    quiz: [
      { q: '100,000 visits, 60% accept tracking, 2% of all visits buy. How many sales can the ad platform see?', o: ['2,000', '1,200', '800', '60,000'], a: 1,
        why: 'Only consented visits are tracked: 60,000 × 2% = 1,200. The shop still records all 2,000 orders.' },
      { q: 'Spend ¥4,000,000, real orders 2,000, platform sees 1,200. What CPA does the platform report?', o: ['¥2,000', '¥1,200', '¥3,333', '¥4,000'], a: 2,
        why: '¥4,000,000 ÷ 1,200 ≈ ¥3,333, while the real CPA is ¥4,000,000 ÷ 2,000 = ¥2,000.' },
      { q: 'What is a good answer to the measurement gap?', o: ['First-party data, server-side events within consent and modeled conversions', 'Firing tags before the banner is answered', 'Ignoring declined visitors', 'Buying more third-party cookies'], a: 0,
        why: 'Measure with your own order data and privacy-safe methods; never track people who declined.' },
      { q: 'Which Japanese rule requires many sites to tell users what their tags send to other companies?', o: ['The Food Labeling Act', 'The PMD Act', 'The Copyright Act', 'The Telecommunications Business Act (external transmission rule)'], a: 3,
        why: 'The external transmission rule of the Telecommunications Business Act, in force since June 2023, covers this notice.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> After a new consent banner, the consent rate is 50%. The platform shows 900 sales for ¥3,600,000 of spend; the order database shows 1,800. The CMO wants to cut the budget because “CPA doubled”. Write your reply in three sentences.',
      hint: 'Work out both CPAs, then say what you will measure from now on.',
      solution: 'Platform CPA: ¥3,600,000 ÷ 900 = ¥4,000; real CPA: ¥3,600,000 ÷ 1,800 = <b>¥2,000</b>, the same as before the banner.<br>The drop is a measurement gap: half the visitors declined tracking, so the platform cannot see their purchases.<br>Before cutting anything, judge spend by our own order data, add server-side events and modeled conversions within consent, and run a holdout test to confirm.',
      lang: 'notes'
    }
  },
  'ad-quality': {
    quiz: [
      { q: 'What is the common viewability standard for a display ad?', o: ['100% of pixels for 5 seconds', '50% of pixels for 1 second', 'Any pixel for any time', '50% of pixels for 10 seconds'], a: 1,
        why: 'The usual industry standard: at least 50% of the pixels in view for 1 continuous second; 2 seconds for video.' },
      { q: 'What do ads.txt and sellers.json help a buyer check?', o: ['Who is allowed to sell a site’s ad space', 'The ad’s viewability', 'The visitor’s consent', 'The CPM floor'], a: 0,
        why: 'They are public files that list authorized sellers, which helps stop domain spoofing.' },
      { q: '1,000,000 impressions at ¥500 CPM; 400,000 are real, viewable and brand-safe. What is the price per 1,000 good impressions?', o: ['¥500', '¥200', '¥2,000', '¥1,250'], a: 3,
        why: '¥500,000 ÷ 400 thousand = ¥1,250, which is 2.5× the CPM on the invoice.' },
      { q: 'What is the risk of a very broad keyword block list?', o: ['It raises viewability', 'It removes all bots', 'It also blocks ordinary news and good publishers', 'It lowers the CPM'], a: 2,
        why: 'Blocking words such as “earthquake” can cut a brand off from normal news content and hurt quality publishers.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Offer A: ¥300 CPM, 30% invalid, 40% of the rest viewable. Offer B: ¥600 CPM, 5% invalid, 80% of the rest viewable. Which costs less per 1,000 viewable, valid impressions?',
      hint: 'For each, multiply the shares that survive, then divide the CPM by that share.',
      solution: 'A: 0.70 × 0.40 = 0.28 good → ¥300 ÷ 0.28 ≈ <b>¥1,071</b> per 1,000 good impressions.<br>B: 0.95 × 0.80 = 0.76 good → ¥600 ÷ 0.76 ≈ <b>¥789</b>.<br>B is cheaper where it counts, even though its CPM is twice as high.',
      lang: 'notes'
    }
  },
  'ai-bidding': {
    quiz: [
      { q: 'Target CPA ¥4,000, predicted chance of a sale 3%. What does a target-CPA bidder bid for the click?', o: ['¥40', '¥4,000', '¥1,333', '¥120'], a: 3,
        why: 'Bid ≈ chance × target CPA = 0.03 × ¥4,000 = ¥120.' },
      { q: 'Bids of ¥40, ¥120 and ¥320 win at chances of 1%, 3% and 8%. What is the expected CPA?', o: ['¥4,000', '¥160', '¥480', '¥12,000'], a: 0,
        why: 'Cost ¥480 ÷ expected sales 0.12 = ¥4,000, the target.' },
      { q: 'A team sets page views as the conversion goal. What is the likely result?', o: ['Better sales', 'The AI buys cheap page views that do not sell', 'Lower page views', 'No change'], a: 1,
        why: 'The model optimizes exactly the goal it gets. Give it real sales, ideally with values.' },
      { q: 'Generative AI wrote a headline: “Cures dry skin in 3 days”. What should happen?', o: ['Publish it, the AI wrote it', 'Add more claims', 'A person checks it; claims like this can break advertising law', 'Translate it first'], a: 2,
        why: 'The advertiser is responsible for every claim. Cure claims for cosmetics, for example, are not allowed in Japan.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An online shop with a ¥6,000 target CPA moves to automated bidding. Write three guardrails you would set before switching it on, and how you would prove it adds sales.',
      hint: 'Think about the goal it optimizes, the money it can spend, where ads appear, and a comparison group.',
      solution: '1. Goal: real purchases with order values (not page views or add-to-cart).<br>2. Money: a daily budget cap and an alert if CPA moves more than ±30% in a day.<br>3. Brand: brand-safety and placement exclusion lists, and human review of AI-written ads.<br>Proof: a holdout (regions or users without the new bidding) compared over 4+ weeks, judged on incremental sales and profit.',
      lang: 'notes'
    }
  }
});
