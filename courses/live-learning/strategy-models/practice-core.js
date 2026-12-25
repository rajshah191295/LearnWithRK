/* Strategy & Business Models track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'strategy-choices': {
    quiz: [
      { q: 'Komorebi Coffee has ¥30M and eight ideas costing ¥120M. What does the lesson say a strategy does here?',
        o: ['Funds every idea a little, so no option is lost', 'Makes linked choices and says a clear no to the ideas that do not fit', 'Picks the three cheapest ideas', 'Asks for four times the budget'], a: 1,
        why: 'A strategy is a set of linked choices. The three chosen ideas fit the same where-to-play and how-to-win; spreading ¥30M over eight ideas would win nowhere.' },
      { q: 'Which question belongs to “where to play”?',
        o: ['Why will customers pick us?', 'What must we be great at?', 'Which customers and places will we serve?', 'How will we track progress?'], a: 2,
        why: 'Where to play is about the arena: customers, places, channels. “Why pick us?” is how to win; the other two are capabilities and systems.' },
      { q: 'Which statement is a real strategic choice?',
        o: ['We focus on weekday mornings in office districts and do not open evening bars', 'We serve great coffee', 'We put customers first', 'We aim to grow 20%'], a: 0,
        why: 'A sensible rival could choose the opposite (evenings, residential areas). Nobody would choose “bad coffee”, and 20% growth is a goal, not a choice.' },
      { q: 'In the cascade, what comes right after “How to win”?',
        o: ['Aspiration', 'Where to play', 'Systems', 'Capabilities: what we must be great at'], a: 3,
        why: 'The order is aspiration → where to play → how to win → capabilities → management systems. Capabilities make the how-to-win possible.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You run a small English school with ¥5M to invest. Ideas: online lessons, a second classroom, kids’ classes, business English for companies, a summer camp, a price cut. Write a choice cascade (five lines) and say which ideas you would drop.',
      hint: 'Pick one clear group of customers first. Then ask: why would they choose you over a big chain or an app? Keep only the ideas that strengthen that reason.',
      solution: '# Model answer\n- Aspiration: the go-to English school for local working adults\n- Where to play: business English for companies within 30 minutes of the station\n- How to win: lessons built around each company’s real meetings and emails\n- Capabilities: teachers with business experience; a quick needs check per client\n- Systems: monthly report to each client on progress\n- Keep: business English for companies, online lessons for busy staff\n- Drop: kids’ classes, summer camp, second classroom, price cut (they serve other customers or weaken the reason to choose us)',
      lang: 'notes'
    }
  },

  'business-model-canvas': {
    quiz: [
      { q: 'Where does the lesson start filling in the canvas?',
        o: ['Key partners', 'Cost structure', 'Customer segments', 'Key resources'], a: 2,
        why: 'Start with the customer and the value for them. The left side (resources, activities, partners, costs) exists to deliver that value.' },
      { q: 'For Bento Hop, who pays?',
        o: ['The HR team of the client company', 'Each office worker who eats the bento', 'The local farms', 'The van leasing firm'], a: 0,
        why: 'The users are the office workers, but the HR team pays. The canvas should show both when they differ.' },
      { q: 'Bento Hop sells 9,000 bentos a month at ¥900 with ¥540 variable cost each and ¥2.88M fixed costs. What is the monthly profit?',
        o: ['¥8.1M', '¥3.24M', '¥360k', '¥4.86M'], a: 2,
        why: 'Revenue ¥8.1M − (variable ¥4.86M + fixed ¥2.88M = ¥7.74M) = ¥360k. ¥3.24M is the contribution before fixed costs.' },
      { q: 'A van leasing firm that owns Bento Hop’s vans belongs in which block?',
        o: ['Channels', 'Key partners', 'Customer relationships', 'Value propositions'], a: 1,
        why: 'Partners do work or own assets for you, so you do not have to. Channels are how you reach customers.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Fill in a business model canvas for a bicycle repair van that visits office car parks in Yokohama. Write one line per block (nine lines).',
      hint: 'Who is the customer, and is the user the same as the payer? Could the building owner or the employer pay? Then fill the left side to support that.',
      solution: '# Model answer\n- Customers: office workers who cycle to work; building managers who want a perk\n- Value: bike fixed while you work, no trip to a shop\n- Channels: posters in the building, a booking page\n- Relationships: reminder messages, a monthly visit day\n- Revenue: pay per repair; buildings pay a monthly fee for the visit\n- Resources: a fitted van, a trained mechanic, spare parts\n- Activities: repairs, route planning, parts buying\n- Partners: building managers, a parts wholesaler\n- Costs: van lease, wages, parts, parking fees',
      lang: 'notes'
    }
  },

  'unit-economics': {
    quiz: [
      { q: 'A bento sells for ¥900. Food is ¥360, packaging ¥60 and delivery ¥120. What is the contribution margin?',
        o: ['¥540', '¥360 (40%)', '¥900', '¥480'], a: 1,
        why: 'Contribution = price − variable costs = ¥900 − ¥540 = ¥360, which is 40% of the price. ¥540 is the variable cost itself.' },
      { q: 'Fixed costs are ¥2.88M a month and the contribution is ¥360. What is break-even?',
        o: ['3,200 bentos', '5,333 bentos', '9,000 bentos', '8,000 bentos'], a: 3,
        why: 'Break-even = fixed costs ÷ contribution = ¥2,880,000 ÷ ¥360 = 8,000. Dividing by the price (¥900) would give 3,200, a common mistake.' },
      { q: 'The price drops to ¥800 and costs stay the same. What happens to break-even?',
        o: ['It rises to about 11,077 bentos (+38%)', 'It falls, because more people buy', 'It rises by 11%, the same as the price cut', 'It stays at 8,000'], a: 0,
        why: 'Contribution falls from ¥360 to ¥260, so break-even = ¥2,880,000 ÷ ¥260 ≈ 11,077. An 11% price cut needs 38% more volume.' },
      { q: 'Which cost is fixed for Bento Hop in the short term?',
        o: ['Food for each bento', 'Packaging', 'Rent of the central kitchen', 'Delivery cost per bento'], a: 2,
        why: 'Kitchen rent is the same whether they sell 5,000 or 9,000 bentos. The others grow with each bento.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A café sells a latte for ¥550. Milk and coffee cost ¥110, the cup ¥20, card fees ¥20. Rent, wages and machines cost ¥1.2M a month. Find the contribution per latte and the break-even number of lattes. A supplier offers cups at ¥10: how does break-even change?',
      hint: 'Variable cost first, then price minus variable cost. Divide fixed costs by that number, and redo it with the cheaper cup.',
      solution: '# Model answer\n- Variable cost: 110 + 20 + 20 = ¥150\n- Contribution: 550 − 150 = ¥400 (about 73%)\n- Break-even: 1,200,000 ÷ 400 = 3,000 lattes a month\n- Cheaper cup: variable ¥140, contribution ¥410\n- New break-even: 1,200,000 ÷ 410 ≈ 2,927 lattes (about 73 fewer)',
      lang: 'notes'
    }
  },

  'revenue-models': {
    quiz: [
      { q: 'With 5% monthly churn, in which month does PixelNori’s subscription revenue pass the one-time model?',
        o: ['Month 2', 'Month 8', 'Month 12', 'It never passes'], a: 1,
        why: 'The one-time model stays at ¥480k. The subscription adds up month by month and passes ¥480k in month 8, ending the year near ¥689k.' },
      { q: 'What happens when churn rises from 5% to 10%?',
        o: ['Nothing, the price is the same', 'The year ends higher, because new users replace old ones', 'Only advertising revenue falls', 'The year ends at about ¥538k and the pass slips to month 10'], a: 3,
        why: 'Fewer subscribers stay each month, so revenue builds up more slowly: ¥538k instead of ¥689k. Churn is the main enemy of subscriptions.' },
      { q: 'Why does the advertising model need huge scale?',
        o: ['Each user brings only a small amount, ¥30 a month here', 'Ads are illegal for small apps', 'Advertisers pay only once a year', 'Users must pay for the ads'], a: 0,
        why: '1,000 users × ¥30 × 12 = ¥360k. Ads work when millions of users see them; at small scale the income is tiny.' },
      { q: 'A wedding photographer sells albums. Which model fits best?',
        o: ['A monthly subscription', 'Advertising', 'A one-time price, since customers need it once', 'A marketplace commission'], a: 2,
        why: 'Charge the way customers get value. A wedding album is a one-off need, so a subscription would be cancelled at once.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You built a recipe app with 10,000 users. Option A: ¥1,200 once, 5% buy. Option B: ¥200 a month, 8% join, 6% leave each month. Estimate first-year revenue for each and recommend one.',
      hint: 'A is simple: users × share × price. For B, start with the subscribers in month 1 and keep 94% of them each month; add up 12 months (a spreadsheet helps).',
      solution: '# Model answer\n- A: 10,000 × 5% × ¥1,200 = ¥600,000, all in month 1\n- B: 800 subscribers × ¥200 = ¥160,000 in month 1\n- Kept each month: 0.94; sum of 12 months ≈ 8.7 × ¥160,000\n- B ≈ ¥1.4M in year one, and it keeps paying after that\n- Recommend B, if the app adds new recipes each month so people stay; watch churn closely',
      lang: 'notes'
    }
  }
});
