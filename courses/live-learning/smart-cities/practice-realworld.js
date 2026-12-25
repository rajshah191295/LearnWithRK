/* Smart Cities track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Numbers match the lessons. Policies described as of 2026; general education, not legal or financial advice.
 * People, towns, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sc-tender': {
    quiz: [
      { q: 'Lowest bid ¥220M. With price score = 30 × lowest ÷ bid, what does a ¥280M bid score?', o: ['about 21.4', 'about 23.6', 'about 26.0', '30'], a: 1,
        why: '30 × 220 ÷ 280 ≈ 23.6.' },
      { q: 'In comprehensive evaluation, why did Sora Cloud lead despite a higher price?', o: ['It was a local firm', 'Its technical score was high enough to outweigh the price points', 'The city ignores price', 'It bid exactly the cap'], a: 1,
        why: 'Sora: 62 + 22.1 = 84.1, ahead of Hoshino\'s 81.6 and Kawabe\'s 76.0.' },
      { q: 'What did Hoshino change to win?', o: ['It cut its price to ¥200M', 'It added open API and export terms, an operations plan and local staff', 'It asked for the criteria to change', 'It dropped operations from the scope'], a: 1,
        why: 'Six technical points at the same price lifted the total to 87.6, ahead of Sora.' },
      { q: 'What is the risk of winning only by cutting the price below cost?', o: ['None, the city pays more later', 'Higher technical scores', 'The project is under-funded, so testing and staff get cut', 'The tender is cancelled automatically'], a: 2,
        why: 'A bid of ¥252M would be ¥28M below Hoshino\'s cost estimate: winning the tender and losing the project.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kawabe Data asks how many technical points it needs to beat Hoshino\'s 87.6 at its ¥220M price. Work it out and suggest where to find them.',
      hint: 'Kawabe already has the full 30 price points.',
      solution: 'Kawabe needs more than 87.6 − 30 = 57.6 technical points, up from 46: about +12. That is a lot. Look at the heaviest criteria: open data and exit terms, an operations plan with response times, local support, and references from similar cities. If those cannot be delivered for ¥220M, raise the price rather than over-promise.',
      lang: 'notes'
    }
  },
  'sc-demand-bus': {
    quiz: [
      { q: 'The fixed bus cost ¥48M for 30,000 rides. What was the cost per ride?', o: ['¥1,200', '¥1,600', '¥625', '¥16,000'], a: 1,
        why: '48,000,000 ÷ 30,000 = ¥1,600 a ride. On-demand: 42,000,000 ÷ 35,000 = ¥1,200.' },
      { q: 'Why did the service keep a phone booking line?', o: ['Phones are cheaper than apps', 'It is required for all buses', 'Most riders are older and many have no smartphone', 'The app was not finished'], a: 2,
        why: '60% of bookings came by phone. An app-only service would fail its main users.' },
      { q: 'Rides rose in the hills and farms after the change. What does that suggest?', o: ['The need was there, but the old routes did not serve it', 'Residents moved', 'The data is wrong', 'Fares went up'], a: 0,
        why: 'Low rides on a route can mean no service, not no need. Ask residents in the low zones.' },
      { q: 'Where do the town, operators and residents agree zones, hours and fares in Japan?', o: ['In the app store', 'At the national Diet', 'In a local transport council', 'Only in the vendor contract'], a: 2,
        why: 'A local transport council brings stakeholders together, including taxi firms who fear lost fares.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The town asks for an end-of-year report on the pilot. List the five numbers and two decisions it should contain.',
      hint: 'Cost, use, quality, fairness, and what next.',
      solution: 'Numbers: cost per ride (¥1,600 → ¥1,200), rides a day (98 → 129), rides by zone, average waiting time, and share of phone bookings (60%), plus a rider survey score. Decisions: extend, change or stop the pilot; and how to fund the running cost next year (town budget, fares, shared with a neighbour town).',
      lang: 'notes'
    }
  },
  'sc-incident': {
    quiz: [
      { q: 'The last reading came at 21:40 and the officer noticed at 22:25. How long did detection take?', o: ['25 minutes', '45 minutes', '65 minutes', '90 minutes'], a: 1,
        why: '22:25 − 21:40 = 45 minutes, against a target of under 10.' },
      { q: 'Why did the dashboard look calm?', o: ['The river was calm', 'It kept showing the last value, with no sign that the data was old', 'The sensors were reading low', 'Someone turned off the alarms'], a: 1,
        why: 'Stale data looks normal unless the screen shows its age. A flat line in a storm should worry you.' },
      { q: 'What was the root cause?', o: ['The duty officer was careless', 'The sensors were broken', 'A power cut at a gateway with no battery: one point of failure for three sensors', 'The river rose too fast'], a: 2,
        why: 'A blameless review looks for system causes: three sensors depended on one unpowered gateway.' },
      { q: 'Which alert would have caught the problem within minutes?', o: ['An alert when the river level is high', 'A daily summary email', 'An alert when a critical sensor sends nothing for 10 minutes', 'An alert when a user logs in'], a: 2,
        why: 'Silence is a signal. Alert on missing data, not only on high values.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the action list from the blameless review, each with an owner and a date.',
      hint: 'Detect, show, prevent, practise.',
      solution: '1) Silence alert for every critical feed (10 minutes): platform team, by next month. 2) Show data age on the dashboard and grey out old readings: app team, by next month. 3) 6-hour battery backup at critical gateways, marked in the asset register: field team, before the next typhoon season. 4) Storm drill that pulls a gateway\'s power and practises the fallback: river team, every spring.',
      lang: 'notes'
    }
  },
  'sc-japan-market': {
    quiz: [
      { q: 'Which pressures drive smart city work in Japan the most?', o: ['Fast population growth', 'Ageing, shrinking towns, fewer workers and disasters', 'Cheap labour', 'A lack of internet access'], a: 1,
        why: 'Japan\'s smart cities start from social problems: ageing, depopulation, labour shortage and natural disasters.' },
      { q: 'What is Society 5.0?', o: ['A 5G network brand', 'A grant for five towns', 'Japan\'s vision of joining cyber and physical space to solve social problems', 'A data standard'], a: 2,
        why: 'Society 5.0 is the national vision in Japan\'s science and technology plans; smart cities are a main stage for it.' },
      { q: 'Why are shared services across towns attractive?', o: ['Each small town cannot afford its own platform and staff', 'They are required by law', 'They remove the need for data models', 'They make grants larger'], a: 0,
        why: 'One platform and team for several towns splits running cost and staff.' },
      { q: 'In the example funnel, 30 towns led to 2 contracts. What is the conversion rate?', o: ['about 2%', 'about 15%', 'about 7%', 'about 40%'], a: 2,
        why: '2 ÷ 30 ≈ 7%, over about two years. Public-sector sales are slow and follow the fiscal year.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are a small firm with a bin-sensor product. Write a one-year plan to win your first two Japanese towns.',
      hint: 'Local problem, local partner, fiscal year, paid pilot, published results, neighbours.',
      solution: 'Q1 (April–June): pick one prefecture, partner with a local SIer, run a seminar on waste-collection costs and driver shortage. Q2: agree a small paid pilot with one or two towns, with KPIs (km, overflows, complaints) and a privacy note. Q3–Q4: run the pilot, report results in Japanese, and help the town budget for next year. Then offer a shared service to neighbouring towns.',
      lang: 'notes'
    }
  }
});
