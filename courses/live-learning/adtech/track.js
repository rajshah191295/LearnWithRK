/* Advertising & Marketing Tech track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Advertiser', '広告主 · the brand that pays for the ads'],
        ['Agency', '広告会社 · plans, buys and reports for the advertiser'],
        ['Publisher / media owner', '媒体社 · owns the content and sells the ad space'],
        ['Impression', 'インプレッション · one showing of an ad'],
        ['Trafficking', '入稿 · setting up ads, tags and tracking links'],
        ['Conversion', 'コンバージョン (CV) · the action you pay for: a sale, sign-up or install'],
        ['Retail media', 'リテールメディア · ads sold by a retailer using its shopper data'],
        ['Stealth marketing', 'ステマ · paid promotion hidden as an honest opinion; banned in Japan since Oct 2023']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['CTR', 'Clicks ÷ impressions · compare within one channel and format'],
        ['CVR', 'Conversions ÷ clicks · tells you about the landing page and offer'],
        ['CPA', 'Ad cost ÷ conversions · good when below the target set from the margin'],
        ['ROAS', 'Revenue ÷ ad cost · good when above break-even ROAS = 1 ÷ gross margin'],
        ['iROAS', 'Incremental revenue ÷ ad cost · from a holdout test; the honest ROAS'],
        ['Pacing', 'Spend to date ÷ planned to date · aim for 90–110%'],
        ['Viewability', 'Viewable ÷ measured impressions · display: 50% of pixels for 1 second']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['DSP', 'Buys impressions for advertisers · bids, audiences, frequency caps'],
        ['SSP / exchange', 'Sells a publisher’s space and runs the auction · floors, bid requests'],
        ['Ad server', 'Stores and serves the creative, counts impressions and clicks'],
        ['CDP', 'Joins customer data into profiles and segments · IDs, events, consent'],
        ['CRM', 'Customer records and contact history · members, service, email'],
        ['CMP', 'Consent banner tool · records each visitor’s choices for the tags'],
        ['BI / analytics', 'Reports from your own data · orders, UTM-tagged visits, spend']
      ]
    },
    {
      h: 'Buying and auctions',
      rows: [
        ['CPM', 'Price per 1,000 impressions · the advertiser carries the risk'],
        ['CPC', 'Price per click · the risk is shared'],
        ['CPA', 'Price per action · the seller carries the risk, so prices are higher'],
        ['Ad rank (search)', 'Bid × quality (simplified) · better ads can win with lower bids'],
        ['First price', 'The winner pays its own bid · buyers shade their bids'],
        ['RTB', 'Each impression auctioned in about 100 ms · late bids are dropped']
      ]
    },
    {
      h: 'Measurement and rules',
      rows: [
        ['Attribution', 'Splits credit between touches · a model, not proof of cause'],
        ['Holdout test', 'Compare with a group that saw no ads · shows the real lift'],
        ['ads.txt / sellers.json', 'Public lists of authorized sellers · fight domain spoofing'],
        ['APPI (個人情報保護法)', 'Personally referable information rules since 2022 · consent before linkable data is shared'],
        ['Telecom Business Act', 'External transmission rule since June 2023 · tell users what tags send out'],
        ['PMD Act (薬機法)', 'Limits claims for medicines and cosmetics · no cure claims']
      ]
    }
  ],
  project: {
    title: 'Audit a Campaign: Where Does the Money Really Go?',
    intro: 'You get one month of data from a fictional campaign for Hanami Tea and write a one-page audit. You will follow the money, check pacing and quality, compare reported with real results and recommend what to change.',
    steps: [
      '<b>Follow the money.</b> From the starter data, split the ¥10,000,000 budget into agency fee, platform media, ad tech fees and the publishers’ share. Show it as one stacked bar.',
      '<b>Check pacing.</b> On day 20 of 30, compare spend to date with the plan for each placement. Flag any outside 90–110% and propose a new daily cap.',
      '<b>Price the good impressions.</b> For the open-web placement, remove invalid, non-viewable and unsafe impressions and work out the cost per 1,000 good impressions.',
      '<b>Compare reported and real.</b> Put platform-reported sales next to orders from the shop system. Work out the match rate and both CPAs.',
      '<b>Read the holdout.</b> Use the test/control numbers to work out lift, iROAS and profit after ads at a 40% margin.',
      '<b>Recommend.</b> Write three changes (budget moves, quality rules, measurement fixes), each with the number that supports it, and one Japan-specific check (ad labels, PMD Act claims, tag notice).'
    ],
    starter: [
      '# Hanami Tea · one month (fictional)',
      'Budget ¥10,000,000 · agency fee 15%',
      'Search ¥4,000,000 · Social ¥2,500,000 · Open web ¥2,000,000 (ad tech keeps 30%)',
      '',
      '# Pacing on day 20 of 30',
      'Search: plan ¥4,000,000 · spent ¥2,900,000',
      'Social: plan ¥2,500,000 · spent ¥1,200,000',
      'Open web: plan ¥2,000,000 · spent ¥1,340,000',
      '',
      '# Open-web quality (2,000,000 impressions bought, ¥1,000 CPM)',
      'Invalid 15% · viewable 60% of valid · brand-safe 90% of viewable',
      '',
      '# Reported vs real (month)',
      'Platform sales 1,050 · shop orders 1,500',
      '',
      '# Brand-search holdout (4 weeks)',
      'Spend ¥800,000 · test sales ¥18,000,000 · control sales ¥17,200,000 (equal before the test)'
    ].join('\n'),
    done: [
      'The money split adds up to ¥10,000,000 and shows the publishers’ share as a percentage.',
      'Pacing is calculated for all three placements, with at least one flagged and a new daily cap.',
      'The cost per 1,000 good impressions is worked out (about ¥2,179) and compared with the ¥1,000 CPM.',
      'Match rate (70%) and both CPAs are shown, with one sentence on why they differ.',
      'Lift, iROAS (100%) and profit after ads (−¥480,000) are correct, and the three recommendations each cite a number.'
    ],
    stretch: [
      'Re-run the credit for the same month under last click and linear attribution and show how the budget story changes.',
      'Design the next holdout test: which channel, which regions, how long, and what result would change your plan.',
      'Write a version of the audit in Japanese for the client’s Tokyo team.'
    ]
  }
};
