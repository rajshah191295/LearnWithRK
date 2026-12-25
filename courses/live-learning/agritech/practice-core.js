/* Agriculture & AgriTech track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ag-farm-pnl': {
    quiz: [
      { q: 'Midori Farm harvests 540 kg per 10a on 100 units of 10a and sells at ¥250 per kg. What is its revenue?', o: ['¥1,350,000', '¥13,500,000', '¥135,000,000', '¥5,400,000'], a: 1,
        why: 'Revenue = yield × area × price = 540 × 100 × ¥250 = ¥13,500,000.' },
      { q: 'Which cost is fixed, paid whatever the harvest?', o: ['Fertiliser', 'Seed and seedlings', 'Fuel for the field work', 'Machinery'], a: 3,
        why: 'Machinery (and land rent, permanent staff) costs the same in a good or bad year. Seed, fertiliser and fuel grow with the area planted.' },
      { q: 'A cool summer cuts the yield by 15%. Costs stay at ¥10,500,000. What happens to Midori Farm\'s profit of ¥3,000,000?', o: ['It falls by about two-thirds, to ¥975,000', 'It stays the same', 'It falls by 15%', 'It turns into a loss'], a: 0,
        why: 'Revenue falls ¥2,025,000 to ¥11,475,000, and all of that comes out of profit: ¥3,000,000 → ¥975,000, a 67.5% fall.' },
      { q: 'Why is family labour usually not a cost line on a family farm?', o: ['Family members are not allowed to be paid', 'It is counted in the land rent', 'The profit is what the family lives on, so it is their pay', 'Japanese law forbids it'], a: 2,
        why: 'On a family farm the profit is the family\'s income. Comparing it with a wage shows whether the farm really pays.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A farmer can rent 2 ha (20 units of 10a) more rice land at ¥12,000 per 10a a year. Variable costs are ¥37,000 per 10a, the yield is 540 kg per 10a and the price ¥250 per kg. Machines and labour can cover it. Is it worth it? Show the numbers.',
      hint: 'Only extra revenue and extra costs matter: the fixed costs of machines are already paid.',
      solution: 'Extra revenue: 540 × 20 × ¥250 = ¥2,700,000.\nExtra costs: variable ¥37,000 × 20 = ¥740,000 + rent ¥12,000 × 20 = ¥240,000 → ¥980,000.\nExtra profit: ¥1,720,000 a year, so yes, if the yield holds.\nCheck the risk: in a 15% bad year, revenue is ¥2,295,000 and the extra profit is still ¥1,315,000.',
      lang: 'notes'
    }
  },
  'ag-seasons-risk': {
    quiz: [
      { q: 'Midori Farm\'s cash balance is lowest in August at −¥7,000,000. What does that number tell you?', o: ['The farm makes a loss for the year', 'The cost of the harvest', 'How much working capital the farm must find before harvest', 'The value of its land'], a: 2,
        why: 'The low point of the cumulative cash curve is the money needed to pay the costs before sales come in. The year still ends ¥3,000,000 up.' },
      { q: 'A heatwave hits while the rice grain is filling. What is the main risk?', o: ['Chalky grains graded lower, so a lower price', 'Empty grains', 'Flattened plants', 'Seedlings dying'], a: 0,
        why: 'Heat in grain filling makes chalky grains. The tonnage may hold, but the grade and the price fall.' },
      { q: 'What does Japan\'s revenue insurance (収入保険) cover that public crop insurance mainly does not?', o: ['Damage to farm buildings', 'Workers\' injuries', 'Machinery breakdowns', 'A fall in sales from a lower price, not only from a smaller harvest'], a: 3,
        why: 'Public crop insurance pays for losses from natural disasters. Revenue insurance, since 2019, covers a fall in the farm\'s sales, from yield or price.' },
      { q: 'Why plant early and late rice varieties on different fields?', o: ['To use more fertiliser', 'So one storm or heatwave cannot hit every field at its weakest stage', 'Because one variety is not allowed on all fields', 'To harvest everything on one day'], a: 1,
        why: 'Different varieties reach heading and harvest at different times, which spreads both weather risk and the harvest workload.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A vegetable farm spends ¥400,000 a month from March to June, ¥200,000 a month from July to October and nothing else. Sales come in only from July: ¥700,000 a month to October. When is its cash at its lowest, and how big a short-term loan should it ask for?',
      hint: 'Add cash in minus cash out month by month and find the lowest running total. Then add a safety margin.',
      solution: 'Mar −400k, Apr −800k, May −1,200k, Jun −1,600k (lowest).\nJul +500k → −1,100k, Aug −600k, Sep −100k, Oct +400k.\nThe low point is −¥1,600,000 at the end of June.\nAsk for about ¥1,800,000–¥2,000,000 (a 10–25% margin for a late harvest or low prices), repaid from August to October.',
      lang: 'notes'
    }
  },
  'ag-food-chain': {
    quiz: [
      { q: 'In the lesson, a ¥400 pack of tomatoes gives the farmer ¥150. What share is that?', o: ['About 38%', 'About 25%', 'About 15%', 'About 60%'], a: 0,
        why: '¥150 ÷ ¥400 = 37.5%, about 38%. The rest pays the co-op, transport, market and retailer for their services.' },
      { q: 'What does an agricultural cooperative (JA in Japan) do for small farms?', o: ['Sets the shelf price in supermarkets', 'Owns all the farmland', 'Collects, grades, packs and ships many farms\' produce together', 'Only lends money'], a: 2,
        why: 'Pooling gives steady, graded volumes that big buyers want, and bargaining power a single small farm lacks.' },
      { q: 'What is the main trade-off of selling on contract to a processor?', o: ['Higher prices every year', 'A stable agreed price, but no gain when market prices jump', 'No need to grade the crop', 'The processor carries the farm\'s weather risk'], a: 1,
        why: 'A contract fixes volume and price before planting: less risk, but the farm gives up the upside of a shortage.' },
      { q: 'What does the "sixth industry" (6次産業化) mean?', o: ['Farms with six crops', 'A tax on food processors', 'The sixth year of a farm loan', 'Farmers adding processing and sales or tourism to farming'], a: 3,
        why: 'Primary (farming) × secondary (processing) × tertiary (sales, services) = 6: farmers move along the chain to keep more value.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A strawberry grower sells to the co-op and receives ¥500 per pack. A roadside stall would let her sell at ¥800 per pack, keeping 85% after the stall fee, but she would pack and deliver herself (about ¥60 a pack in time and fuel) and expects 10% to go unsold. Is the stall better per pack?',
      hint: 'Work out what she keeps per pack produced, not per pack sold: unsold packs earn nothing.',
      solution: 'Stall, per pack sold: ¥800 × 85% = ¥680.\nPer pack produced: ¥680 × 90% sold = ¥612, minus ¥60 packing and delivery = ¥552.\nCo-op: ¥500 per pack, with no unsold risk.\nThe stall is about ¥52 a pack better, but only if she really sells 90%. At 80% sold it would be ¥484, worse than the co-op. A sensible plan: sell part through the stall, the rest through the co-op.',
      lang: 'notes'
    }
  }
});
