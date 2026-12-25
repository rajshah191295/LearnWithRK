/* Fashion & Apparel track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' fixed data (fictional companies and figures). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'garment-money': {
    quiz: [
      { q: 'A jacket costs ¥2,000 FOB. Freight, insurance, duty and handling add ¥400. What is its landed cost?', o: ['¥2,000', '¥2,200', '¥2,400', '¥4,800'], a: 2,
        why: 'Landed cost = FOB + freight + insurance + import duty + handling = ¥2,000 + ¥400 = ¥2,400. It is the real cost in your warehouse.' },
      { q: 'The store pays ¥4,800 and prices the jacket at ¥12,000. What is its initial markup (IMU)?', o: ['40%', '50%', '60%', '150%'], a: 2,
        why: 'IMU = (ticket − cost) ÷ ticket = (12,000 − 4,800) ÷ 12,000 = 60%. Markup on cost (150%) is a different measure.' },
      { q: 'Of 100 jackets at ¥12,000, 60 sell at full price and 40 at 50% off. What are the sales?', o: ['¥1,200,000', '¥960,000', '¥720,000', '¥480,000'], a: 1,
        why: '60 × ¥12,000 + 40 × ¥6,000 = ¥720,000 + ¥240,000 = ¥960,000, not the planned ¥1,200,000.' },
      { q: 'Why is a fashion ticket price often around six times the factory price?', o: ['Import duty is very high on clothing', 'Factories add a large hidden fee', 'Retailers must charge six times cost by law', 'It pays for the risk of guessing demand early, unsold units and markdowns, plus stores and staff'], a: 3,
        why: 'The multiple pays for samples, design, stores, staff and, above all, the units that sell late at a markdown or not at all.' }
    ],
    tryit: {
      task: '<b>Cost a new style.</b> A knit costs ¥1,500 FOB. Freight, insurance and handling are ¥150 and duty is ¥150. The brand sells at 2× landed cost and the store prices at 2.5× wholesale. Work out landed cost, wholesale, ticket price and the IMU. Then: if 30% of units sell at 40% off, what is the realised margin?',
      hint: 'Landed = FOB + all the extras. IMU = (ticket − wholesale) ÷ ticket. For the realised margin, work per 10 units: 7 at ticket, 3 at 60% of ticket.',
      solution: 'Landed = 1,500 + 150 + 150 = ¥1,800. Wholesale = ¥3,600. Ticket = ¥9,000. IMU = (9,000 − 3,600) ÷ 9,000 = 60%.\nPer 10 units: sales = 7 × 9,000 + 3 × 5,400 = 63,000 + 16,200 = ¥79,200; cost = 10 × 3,600 = ¥36,000; realised margin = (79,200 − 36,000) ÷ 79,200 ≈ 54.5%. Markdowns cost about 5.5 points.',
      lang: 'notes'
    }
  },
  'season-calendar': {
    quiz: [
      { q: 'In the lesson, the AW 2027 buy is placed in March 2027 and full-price selling starts in August. How long is money committed before the first sale?', o: ['2 months', '5 months', '8 months', '11 months'], a: 1,
        why: 'March to August is 5 months. From concept (September 2026) to shelf is 11 months.' },
      { q: 'What does “SS” stand for in a fashion calendar?', o: ['Spring/summer', 'Special sale', 'Store stock', 'Single size'], a: 0,
        why: 'SS is spring/summer and AW is autumn/winter, the two main seasons.' },
      { q: 'What is a chase order?', o: ['A cancelled order for a poor seller', 'The first order of a new season', 'A transfer of stock between stores', 'An in-season re-order of a best-seller, often from fabric booked in advance'], a: 3,
        why: 'Chasing lets a brand react to real demand within weeks instead of living with the first guess.' },
      { q: 'Why do merchandisers juggle three seasons at once in December?', o: ['Because stores open three times a year', 'One season is on sale, the next is shipping, and the one after is being designed', 'Because of accounting rules', 'Because factories only work in winter'], a: 1,
        why: 'Long lead times overlap the seasons: AW26 selling, SS27 shipping, AW27 in design.' }
    ],
    tryit: {
      task: '<b>Shorten the bet.</b> Your brand places 100% of its AW buy in March. Propose two changes to the calendar or the buy that reduce the risk of guessing wrong, and say what each needs from suppliers.',
      hint: 'Think about how much to commit at the first buy, and how to react during the season.',
      solution: '1. Commit only 60–70% at the March buy and hold the rest as open-to-buy for chases. Needs: suppliers who will hold capacity and booked or greige (undyed) fabric.\n2. Split the season into monthly drops so later drops can follow early sales. Needs: shorter production slots and faster sample approval.\nOther good answers: nearer factories for chase styles, dyeing fabric late, weekly 52-week MD planning.',
      lang: 'notes'
    }
  },
  'business-models': {
    quiz: [
      { q: 'Which model owns design, sourcing and its own stores in one company?', o: ['Wholesale brand', 'SPA (specialty retailer of private-label apparel)', 'Department store', 'Jobber'], a: 1,
        why: 'An SPA controls the chain from design to its own stores, so it sees every sale in its own POS.' },
      { q: 'The SPA makes 300 styles × 50,000 units and fast fashion makes 5,000 styles × 3,000. Which is true?', o: ['The SPA sells ten times more units', 'Fast fashion sells ten times more units', 'Both make 15,000,000 units, with opposite strategies', 'They cannot be compared'], a: 2,
        why: '300 × 50,000 = 5,000 × 3,000 = 15,000,000. Deep on few styles, or shallow on many.' },
      { q: 'Why does luxury avoid markdowns more than other models?', o: ['Discounting damages the brand’s value and its full-price customers', 'Luxury stock never goes out of style', 'Markdowns are illegal for luxury goods', 'Luxury factories forbid it'], a: 0,
        why: 'Scarcity and full prices protect the brand, so unsold stock goes to private sales or outlets instead.' },
      { q: 'What makes fast fashion’s speed possible?', o: ['Bigger first orders', 'Selling only online', 'Fewer stores', 'Small first runs, nearby factories and booked fabric, so winners can be re-ordered in weeks'], a: 3,
        why: 'Speed comes from the supply chain: short lead times and quick re-orders, not from a better forecast.' }
    ],
    tryit: {
      task: '<b>Place a client on the map.</b> A new client makes 800 styles a season, about 1,000 units each, sells through department stores and has a 30-week lead time. Which model is it closest to, and what is its biggest risk? Suggest one change.',
      hint: 'Look at width (styles), depth (units per style), channel and lead time.',
      solution: 'It is a wholesale brand: wide-ish and shallow, selling through other retailers with a long lead time. Biggest risk: it commits early with little view of real sell-through, and unsold stock comes back or is marked down. Change: get daily sales data from the stores and hold part of the buy for chases, or test a few styles in its own online store first.',
      lang: 'notes'
    }
  }
});
