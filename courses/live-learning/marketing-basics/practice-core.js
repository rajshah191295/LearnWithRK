/* Marketing Basics & Digital Marketing track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lesson data in core.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'marketing-value': {
    quiz: [
      {
        q: 'Where does good marketing <b>start</b>?',
        o: ['With a bigger ad budget', 'With a customer need', 'With a lower price than rivals', 'With a new logo'],
        a: 1,
        why: 'Marketing starts by understanding who the customer is and what problem they have. Ads, price and brand come after, shaped by that need.'
      },
      {
        q: 'Kumo delivers beans in a bag that fits the mailbox, so Aya never has to be home. Which of the 4Ps is this?',
        o: ['Product', 'Price', 'Promotion', 'Place'],
        a: 3,
        why: '<b>Place</b> is where and how people buy and receive the product. The mailbox-size bag is mainly about delivery, which answers Aya\u2019s “no time” pain.'
      },
      {
        q: 'A bag costs ¥1,800, or ¥1,600 on the monthly plan. What is the plan for, in marketing terms?',
        o: ['A price choice that rewards staying, so customers come back every month', 'A way to hide the real price', 'A promotion that should run only one week', 'A product change'],
        a: 0,
        why: 'The ¥200 saving is a <b>price</b> decision that makes the regular, repeat customer the easiest path. It fits a need (fresh coffee every month) and builds loyalty.'
      },
      {
        q: 'Which statement best shows the difference between selling and marketing?',
        o: [
          'Selling is online, marketing is offline',
          'Selling is for big companies, marketing is for small ones',
          'Selling pushes what you have; marketing shapes what you offer to fit a need',
          'They are the same thing with different names'
        ],
        a: 2,
        why: 'Selling is one part of marketing. Marketing starts earlier, deciding what to make, for whom, at what price, where, and how people will hear about it.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A friend runs a small bakery near a busy station. Sales are flat and she wants to “do more Instagram”. Write the 4Ps for one customer group you think she should serve.',
      hint: 'Pick one group first (for example commuters in the morning). What do they need, and what gets in their way? Then fill product, price, place and promotion around that.',
      solution: 'Customer: commuters 7–9 am who skip breakfast. Need: a quick, filling breakfast; pain: no time to queue.\n' +
        '- Product: a breakfast set (bread + coffee) ready in a bag\n' +
        '- Price: ¥500 set, a small saving over buying separately\n' +
        '- Place: a pre-order by LINE message, pick up at a station-side window in 30 seconds\n' +
        '- Promotion: a sign facing the station exit + “first set ¥300” card\n' +
        'Only then does Instagram help: show the morning set, not random photos.',
      lang: 'notes'
    }
  },
  'stp-positioning': {
    quiz: [
      {
        q: 'Commuters: 12,000 people spending ¥1,500 a month. What is the monthly market?',
        o: ['¥1.5M', '¥12.0M', '¥15.0M', '¥18.0M'],
        a: 3,
        why: 'Market = people × spend = 12,000 × ¥1,500 = <b>¥18.0M</b> a month. Hobbyists: 5,000 × ¥3,000 = ¥15.0M.'
      },
      {
        q: 'Why did Kumo not simply pick the segment with the biggest market?',
        o: [
          'Because the biggest segment is always wrong',
          'Because it did pick the biggest, and fit did not matter',
          'Size is only half: it also checked fit, whether it could serve that group better than others',
          'Because students spend the most'
        ],
        a: 2,
        why: 'Targeting weighs size <b>and</b> fit. Here the biggest group also fit best (the mailbox plan), but a big segment owned by strong rivals can be a bad choice.'
      },
      {
        q: 'Which is the best way to segment home-coffee buyers?',
        o: ['By shared needs and behaviour, such as busy commuters or hobbyists', 'Only by age', 'Only by the city they live in', 'Alphabetically by name'],
        a: 0,
        why: 'Needs and behaviour explain buying best. Age or place can help describe a segment, but two 30-year-olds can want very different coffee.'
      },
      {
        q: 'On the positioning map, what did the empty top-right corner show?',
        o: [
          'A market that is too small to matter',
          'A gap: nobody offered high quality and high convenience together',
          'An error in the data',
          'Where the cheapest products sit'
        ],
        a: 1,
        why: 'A gap that customers value is a chance to stand out. Always check people really want it; some gaps are empty because nobody does.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a positioning statement for a small gym near an office district that offers 30-minute lunchtime classes.',
      hint: 'Use the pattern: For [target] who [need], [brand] is the [category] that [key benefit], unlike [alternative].',
      solution: 'For office workers who want to stay fit but have no time after work, FitLunch is the gym that gets you in, trained and showered within your lunch hour, unlike big gyms built for long evening sessions.\n' +
        'Check: one clear target, a real need, one key benefit that is true and different, and a named alternative.',
      lang: 'notes'
    }
  },
  'customer-funnel': {
    quiz: [
      {
        q: 'Of 2,000 visitors, 300 added to cart. What is the conversion rate for that step?',
        o: ['15%', '6.7%', '30%', '85%'],
        a: 0,
        why: 'Conversion rate = next stage ÷ this stage = 300 ÷ 2,000 = <b>15%</b>.'
      },
      {
        q: 'Which step was the leak in Kumo\u2019s funnel?',
        o: ['Aware → interested', 'Interested → considering', 'Considering → buy (40% vs a 65% goal)', 'Buy → loyal'],
        a: 2,
        why: 'Every other rate met its goal. Cart to purchase was 40% against 65%, so that is the step to fix first.'
      },
      {
        q: 'After the fix, cart to purchase rose to 60%. How many buyers is that from 300 carts?',
        o: ['120', '150', '180', '240'],
        a: 2,
        why: '300 × 60% = <b>180</b> buyers, up from 120: +60 with no extra ad spend.'
      },
      {
        q: 'Why is fixing a leak often cheaper than buying more reach?',
        o: [
          'Because ads are always free',
          'Because reach never changes sales',
          'Because the top of the funnel does not matter',
          'Because every visitor you already paid for passes through that step, so the gain applies to all of them'
        ],
        a: 3,
        why: 'To win +60 buyers with ads alone, Kumo would need reach of 60,000 instead of 40,000. Fixing checkout gets the same result from traffic it already has.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> An online course site has: 50,000 ad views → 1,500 visits → 600 free sign-ups → 30 paid students. Goals: 3% / 30% / 10%. Find the leak and suggest two ways to find out why.',
      hint: 'Work out each rate (next ÷ this) and compare it with its goal.',
      solution: 'Rates: 1,500 ÷ 50,000 = 3% (goal 3% ✓); 600 ÷ 1,500 = 40% (goal 30% ✓); 30 ÷ 600 = 5% (goal 10% ✗).\n' +
        'Leak: free sign-up → paid (5% vs 10%).\n' +
        'Find out why: 1) a short survey to free users who did not buy; 2) watch where they stop in the free lessons (analytics), and read support questions about price.',
      lang: 'notes'
    }
  }
});
