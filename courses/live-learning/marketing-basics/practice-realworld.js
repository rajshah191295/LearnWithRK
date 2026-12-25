/* Marketing Basics & Digital Marketing track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lesson data in realworld.js. Laws: general education only (as of 2026), check the official source.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'japan-launch': {
    quiz: [
      {
        q: 'Lumen\u2019s first idea was to put a Japanese sticker on the English box. What is the better approach?',
        o: [
          'Keep the sticker; buyers will not mind',
          'Sell only in English to look premium',
          'Only translate the website',
          'A Japanese pack with full ingredients and how to use it, with claims checked locally'
        ],
        a: 3,
        why: 'Research showed buyers read ingredients closely. Localizing means the pack, product information and claims, not only words.'
      },
      {
        q: 'Which claim is the safer one for a cosmetic in Japan?',
        o: ['“Erases wrinkles”', '“Cures dry skin”', '“Moisturizes the skin”', '“Works like a medicine”'],
        a: 2,
        why: 'Japan limits what cosmetics may claim; moisturizing is a typical allowed claim, while medical-style promises are not. Always check the official source and a local expert.'
      },
      {
        q: 'The budget is ¥6.0M and 35% goes to paid social and search. How much is that?',
        o: ['¥0.35M', '¥1.2M', '¥2.1M', '¥3.5M'],
        a: 2,
        why: '¥6,000,000 × 35% = <b>¥2,100,000</b> (¥2.1M).'
      },
      {
        q: 'Why set the KPIs <b>before</b> launch?',
        o: [
          'So the team and client agree what success means and can act early',
          'Because KPIs cannot change',
          'Because the law requires it',
          'So that only revenue is measured'
        ],
        a: 0,
        why: 'Agreed KPIs (LINE friends, CPA, repeat rate) and review dates let you spot problems in week 2, not in month 3.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A European tea brand wants to sell online in Japan. Write a one-paragraph launch plan: research, localization, three channels, and three KPIs.',
      hint: 'Follow the lesson order: research → localize → channels people already use → KPIs agreed before launch.',
      solution: 'Research: 15 interviews with tea drinkers and a review of rival product pages and reviews.\n' +
        'Localize: Japanese pack and product pages with origin, taste, brewing steps and sizes; check labelling rules with a local expert (official source).\n' +
        'Channels: a marketplace store plus own site; a LINE official account for repeat buyers; Instagram with clearly labelled creator posts.\n' +
        'KPIs at day 90: CPA, repeat purchase rate, LINE friends, reviewed every two weeks.',
      lang: 'notes'
    }
  },
  'campaign-rescue': {
    quiz: [
      {
        q: 'The dashboard shows CPA ¥20,000 against a ¥6,000 target. What is the <b>first</b> thing to do?',
        o: ['Pause every ad', 'Change all the creatives', 'Double the budget', 'Check that tracking is right'],
        a: 3,
        why: 'Bad numbers are sometimes bad data. Here 30 email orders had no UTM tags and were counted as “direct”.'
      },
      {
        q: 'With the email orders counted, spend ¥900,000 and 75 orders. What is the real CPA?',
        o: ['¥6,000', '¥9,000', '¥12,000', '¥20,000'],
        a: 2,
        why: '¥900,000 ÷ 75 = <b>¥12,000</b>. Better than ¥20,000, still double the target.'
      },
      {
        q: 'Social ads cost ¥600,000 for 5 orders. Why split by channel at all?',
        o: [
          'One blended average hid a strong channel (search) and a very weak one (social)',
          'Because clients like long tables',
          'Splitting always lowers CPA',
          'Because search ads are free'
        ],
        a: 0,
        why: 'Search was ¥7,500 per order; social was ¥120,000. The average hid where the money was going.'
      },
      {
        q: 'Weeks 4–6: spend ¥600,000 and 95 orders. What is the CPA now?',
        o: ['¥6,000', '¥6,316', '¥7,500', '¥12,000'],
        a: 1,
        why: '¥600,000 ÷ 95 ≈ <b>¥6,316</b>, close to the ¥6,000 target.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the four-line report to the client for this campaign, in the order: what, why, changed, next.',
      hint: 'Keep each line to one sentence with a number where you can.',
      solution: 'What: in week 3, CPA looked like ¥20,000 against a ¥6,000 target.\n' +
        'Why: 30 email orders had no tracking tags (real CPA ¥12,000), and social ads sent a broad audience to the home page.\n' +
        'Changed: social ads now open the sale page and target past visitors, with the budget cut from ¥0.6M to ¥0.3M.\n' +
        'Next: CPA in weeks 4–6 is ¥6,316; we add a UTM checklist before every send.',
      lang: 'notes'
    }
  },
  'creators-japan': {
    quiz: [
      {
        q: 'Five small creators cost ¥400,000 and got 4,000 engagements. What is the cost per engagement?',
        o: ['¥100', '¥10', '¥200', '¥1,000'],
        a: 0,
        why: '¥400,000 ÷ 4,000 = <b>¥100</b>, against ¥1,000,000 ÷ 5,000 = ¥200 for the big creator.'
      },
      {
        q: 'Since October 2023, what does Japan expect from a paid creator post?',
        o: [
          'Nothing, if the creator likes the product',
          'Only a link to the brand',
          'A label hidden at the very end',
          'A clear sign that it is an ad, such as 広告 or PR'
        ],
        a: 3,
        why: 'Ads that hide that they are ads (stealth marketing) are treated as misleading. The brand is responsible. General education: check the Consumer Affairs Agency\u2019s guidance.'
      },
      {
        q: 'How can you tell which creator brought orders?',
        o: ['Ask customers to guess', 'One discount code or tracked link per creator', 'Count likes only', 'Use the same code for everyone'],
        a: 1,
        why: 'Separate codes showed 50 orders (¥20,000 each) for the big creator and 100 orders (¥4,000 each) for the small ones.'
      },
      {
        q: 'Which brief item protects the brand from claims problems?',
        o: ['Posting dates', 'Usage rights', 'Claims checked against the cosmetics rules', 'The creator\u2019s follower count'],
        a: 2,
        why: 'Creators speak for the brand in a paid post. Medical-style claims about a cosmetic can break the rules, so check them in the brief.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A snack brand wants to work with three food creators in Japan. Write the five most important points of the creator brief.',
      hint: 'Goal and message, dates, usage rights, claims, the ad label, and how you will track results.',
      solution: '1. Goal + key message: try our new rice cracker; one honest message (light, not too salty).\n' +
        '2. Dates and format: one Reel + two stories between 1–14 March; usage rights for our ads for 3 months.\n' +
        '3. Claims: no health claims; nutrition facts only from the label.\n' +
        '4. Ad label: “広告” or “PR” clearly at the start of every post (the brand is responsible; check the official guidance).\n' +
        '5. Tracking: one discount code and link per creator; we report orders and cost per order for each.',
      lang: 'notes'
    }
  }
});
