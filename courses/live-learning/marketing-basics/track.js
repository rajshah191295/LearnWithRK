/* Marketing Basics & Digital Marketing track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons: the 4Ps, STP, the funnel, owned/earned/paid, content, SEO, ads math,
 * UTM + attribution, A/B testing, a Japan launch, a campaign rescue and creators in Japan.
 * Laws: general education only (as of 2026); check the official source. Figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Foundations',
      rows: [
        ['Marketing', 'Find a real need, then offer value people choose to pay for'],
        ['4Ps', 'Product · price · place · promotion: set them together around one customer'],
        ['STP', 'Segment by needs and behaviour → target by size and fit → position clearly'],
        ['Market size', 'People × spend in a period (12,000 × ¥1,500 = ¥18.0M a month)'],
        ['Positioning statement', 'For [target] who [need], [brand] is the [category] that [benefit], unlike [alternative]'],
        ['Funnel', 'Aware → interested → considering → buy → loyal; fix the worst step first']
      ]
    },
    {
      h: 'Channels and content',
      rows: [
        ['Owned', 'Website, email list, LINE official account: you control it; slow to grow'],
        ['Earned', 'Reviews, press, shares: most trusted, least control'],
        ['Paid', 'Search, social, sponsored posts: fast and scalable; stops when you stop paying'],
        ['Content marketing', 'Answer real questions → offer a lead magnet → nurture by email'],
        ['Repurpose', 'One pillar piece → short clips + an email; publish on a steady rhythm']
      ]
    },
    {
      h: 'SEO basics',
      rows: [
        ['Crawl · index · rank', 'Bots follow links and sitemaps → pages stored by topic → ordered per search'],
        ['Search intent', 'Learn (informational), go (navigational), compare (commercial), buy (transactional)'],
        ['On the page', 'Answer first; clear title and headings; original, helpful content'],
        ['Technical', 'Fast on phones; internal links; noindex keeps a page out of results'],
        ['Measure', 'Impressions → CTR → clicks → conversions (Google Search Console is free)']
      ]
    },
    {
      h: 'Ads math',
      rows: [
        ['CPC', 'Spend ÷ clicks'],
        ['CVR', 'Orders ÷ visits'],
        ['CPA', 'Spend ÷ orders'],
        ['AOV', 'Revenue ÷ orders'],
        ['ROAS', 'Revenue ÷ spend (often written as %)'],
        ['Break-even ROAS', '1 ÷ gross margin: 40% margin → 250%; below it, each sale loses money']
      ]
    },
    {
      h: 'Measuring and testing',
      rows: [
        ['UTM tags', 'utm_source (where) · utm_medium (what kind) · utm_campaign (which); lowercase, shared list'],
        ['Attribution', 'Last click · first click · linear · position-based (40/20/40) · data-driven'],
        ['Holdout test', 'Hide the marketing from a random group to measure the true extra effect'],
        ['A/B test', 'Hypothesis → random 50/50 split → sample size set first → full weeks'],
        ['Significance', 'Two rates: |z| > 1.96 ≈ 95%; do not stop early when one version leads']
      ]
    },
    {
      h: 'Japan market notes',
      rows: [
        ['Channels', 'LINE official accounts, Instagram, X, marketplaces (Rakuten, Amazon, Yahoo! Shopping)'],
        ['Search', 'Google and Yahoo! JAPAN (powered by Google\u2019s search technology since 2010)'],
        ['Localize', 'Japanese pack and full product details; buyers read ingredients and reviews closely'],
        ['Cosmetics claims', 'Limited by law (e.g. “moisturizes” is fine, “erases wrinkles” is not): check the official source'],
        ['Stealth marketing', 'Since Oct 2023, ads must be clearly shown as ads (広告 / PR); the brand is responsible']
      ]
    }
  ],
  project: {
    title: 'One-Page Marketing Plan for a Small Business',
    intro: 'Write a one-page marketing plan for a real or made-up small business, such as a café, a yoga studio or an online shop. ' +
      'You will use every level of this track: STP, the funnel, channels and content, ads math, tracking and one test.',
    steps: [
      '<b>Pick the business and one customer group.</b> Write their need and their pain in one line each.',
      '<b>Set the 4Ps</b> around that need: product, price, place and promotion.',
      '<b>Write a positioning statement</b> with the pattern from the STP lesson, and name one rival you are different from.',
      '<b>Draw the funnel</b> with numbers for one month (aware → interested → considering → buy → loyal) and a goal rate for each step.',
      '<b>Choose channels:</b> at least one owned, one earned and one paid, with a monthly budget split that adds up to 100%.',
      '<b>Plan four weeks of content</b> from three real customer questions, with one lead magnet.',
      '<b>Check the ads math:</b> CPC, CVR, AOV and gross margin → CPA, ROAS and break-even ROAS.',
      '<b>Tracking and a test:</b> write your UTM naming rule and one A/B test with a hypothesis and a decision rule.'
    ],
    starter: 'Business:\nCustomer group (need · pain):\n4Ps:\nPositioning statement:\nFunnel (numbers + goals):\nChannels + budget split:\nContent plan (4 weeks):\nAds math (CPA, ROAS, break-even):\nUTM rule:\nA/B test (hypothesis · metric · rule):\nKPIs for 90 days:',
    done: [
      'One clear customer group with a need and a pain',
      'The 4Ps all answer that need',
      'Every funnel step has a number and a goal rate; you named the weakest step',
      'Budget split adds up to 100% across owned, earned and paid',
      'Ads math shows CPA, ROAS and break-even ROAS, and says whether ads make a profit',
      'A UTM rule and one A/B test with a decision rule written before it starts'
    ],
    stretch: [
      'Add customer lifetime value: how many repeat orders make a loss-making first order worth it?',
      'Plan a launch of the same business in Japan: localization, LINE, a marketplace and labelled creator posts.',
      'Present the plan in five minutes to a friend and write down their two hardest questions.'
    ]
  }
};
