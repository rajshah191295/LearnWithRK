/* Strategy & Business Models track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'five-forces': {
    quiz: [
      { q: 'Cafés and home working compete with coworking spaces. Which force is that?',
        o: ['Rivalry', 'Threat of new entrants', 'Threat of substitutes', 'Buyer power'], a: 2,
        why: 'A substitute does the same job in a different way. Rivalry is between coworking operators themselves.' },
      { q: 'Why is supplier power strong for central Tokyo coworking?',
        o: ['Landlords in prime areas set the rent, the biggest cost', 'Members can cancel every month', 'Many new operators open each year', 'Cafés offer free Wi-Fi'], a: 0,
        why: 'Suppliers are strong when their input is critical and hard to replace. Prime office floors are scarce, so landlords have the power.' },
      { q: 'The forces score 5, 3, 4, 3 and 4. What is the average pressure?',
        o: ['3.4', '4.0', '3.6', '3.8'], a: 3,
        why: '(5 + 3 + 4 + 3 + 4) ÷ 5 = 19 ÷ 5 = 3.8 of 5: a hard industry for profits.' },
      { q: 'Moving to booths near suburban stations lowers pressure to 2.6. What does this show?',
        o: ['Five forces only work for big companies', 'The same industry can have segments where the forces are weaker', 'Suburbs always earn more', 'The analysis was wrong the first time'], a: 1,
        why: 'Forces differ by segment. Fewer rivals and cheaper rents make the suburban niche more attractive, even inside a hard industry.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A friend wants to open a bubble-tea shop near a busy station in Osaka. Score each of the five forces from 1 to 5 with one reason each, give the average, and suggest one way to face weaker forces.',
      hint: 'How many rivals are within walking distance? Can someone else open next door easily? What else could a thirsty commuter buy? Who owns the shop floor?',
      solution: '# Model answer\n- Rivalry 5: several tea and coffee chains within 200 m\n- New entrants 4: small shops are cheap to open\n- Substitutes 4: convenience-store drinks, cafés, vending machines\n- Buyer power 3: each buyer is small, but switching costs nothing\n- Supplier power 3: station-front landlords are strong; tea suppliers are many\n- Average: 19 ÷ 5 = 3.8, a hard place\n- Idea: sell to offices by delivery or open inside a large office building, where rivals and rent pressure are lower',
      lang: 'notes'
    }
  },

  'generic-strategies': {
    quiz: [
      { q: 'Men-Ya Quick sells ramen for ¥500 and keeps ¥120 a bowl. What must it be best at?',
        o: ['Keeping costs lower than every rival', 'Famous chefs', 'Serving one narrow group', 'Premium ingredients'], a: 0,
        why: 'A cost leader prices low, so it only earns if its costs are the lowest. Otherwise rivals can match the price and squeeze its thin margin.' },
      { q: 'Hana Vegan Ramen serves only vegans, better than anyone. Which strategy is that?',
        o: ['Cost leadership', 'Broad differentiation', 'Differentiation focus', 'Stuck in the middle'], a: 2,
        why: 'It targets a narrow segment (focus) and wins by being different, not by being cheapest.' },
      { q: 'Midway Ramen charges ¥950, costs ¥820 a bowl and sits below the fair-value line. What is its margin?',
        o: ['¥130, about 14%', '¥950', '¥820, about 86%', '¥500, about 36%'], a: 0,
        why: '¥950 − ¥820 = ¥130, or about 14% of the price. ¥500 is Kumo Ramen’s margin.' },
      { q: 'What are Midway’s two ways out in the lesson?',
        o: ['Advertise more or open more shops', 'Raise prices or cut the menu', 'Merge with Kumo or close', 'Add real value and move up, or cut costs and move to a lower price'], a: 3,
        why: 'It needs a clear position: more value customers notice (differentiation) or a cost base that allows a lower price (cost leadership). Focus on a niche is a third option.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A neighbourhood bookshop competes with a big online store (cheaper, faster) and a chain store (wide range). Which generic strategy should it choose, and what three changes would make it real?',
      hint: 'Can it ever beat the online store on cost? If not, which narrow group could it serve better than anyone, and with what difference?',
      solution: '# Model answer\n- Strategy: differentiation focus; cost leadership is impossible against the online store\n- Segment: parents of young children in the neighbourhood\n- Change 1: a strong children’s section chosen by staff, with reading guides\n- Change 2: weekend story hours and school book lists\n- Change 3: a club card with orders held for pickup\n- Drop: trying to stock bestsellers at online prices',
      lang: 'notes'
    }
  },

  'swot-tows': {
    quiz: [
      { q: '“Cheap imported e-bikes” belongs in which SWOT box?',
        o: ['Weaknesses', 'Threats', 'Opportunities', 'Strengths'], a: 1,
        why: 'It comes from outside the company and can hurt it, so it is a threat. Weaknesses are inside the company.' },
      { q: 'What kind of TOWS action uses a strength to block a threat?',
        o: ['SO', 'WO', 'ST', 'WT'], a: 2,
        why: 'S + T = ST. Hikari’s 140 bike shops (strength) offer a 3-year service plan that cheap imports (threat) cannot match.' },
      { q: 'The service plan scores impact 4 × ease 5 and demo days 4 × 4. Which is ranked first?',
        o: ['The service plan, with 20', 'Demo days, with 16', 'They tie', 'Rental fleets, with 15'], a: 0,
        why: '4 × 5 = 20 beats 4 × 4 = 16 and 5 × 3 = 15. Rank first, then check the top ones with real data.' },
      { q: 'What is the main problem with stopping at the SWOT list?',
        o: ['SWOT is out of date', 'It needs at least ten items per box', 'Only consultants can use it', 'It describes the situation but does not decide what to do'], a: 3,
        why: 'A list is not a plan. Pairing the boxes (TOWS) turns it into actions, and ranking chooses among them.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a short SWOT (two items per box) for a family-run ryokan in a hot-spring town, then one TOWS action of each type (SO, ST, WO, WT) and pick the best two.',
      hint: 'Inside: rooms, food, staff, website, debts. Outside: tourism trends, rivals, costs, weather, staff shortage. Pair a box on the left with one on the right.',
      solution: '# Model answer\n- S: famous home cooking; private open-air baths\n- W: old booking website; few staff who speak English\n- O: more overseas visitors to hot-spring towns; demand for quiet stays\n- T: large hotels nearby; rising food and energy costs\n- SO: a private-bath plan for overseas couples (impact 5, ease 4 = 20)\n- ST: a seasonal cooking menu the big hotels cannot copy (4 × 4 = 16)\n- WO: list on booking sites with English pages (4 × 5 = 20)\n- WT: a smaller menu with local suppliers to cut cost (3 × 3 = 9)\n- Best two: SO and WO',
      lang: 'notes'
    }
  }
});
