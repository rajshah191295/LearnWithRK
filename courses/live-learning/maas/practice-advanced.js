/* Mobility & MaaS track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Laws are described as of 2026, by structure only. General education, not legal advice.
 * Numbers match the lessons' fixed data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'maas-rules': {
    quiz: [
      { q: 'In Japan, a private car owner starts taking paying passengers through an app, with no permission. What is this?', o: ['Japan-style ride-share', 'Public ride-share', 'An unlicensed taxi (白タク), which is illegal', 'Car sharing'], a: 2,
        why: 'Carrying paying passengers in a private car without permission is illegal. The 2024 scheme works only through taxi companies, and public ride-share through towns or non-profits.' },
      { q: 'Under Japan-style ride-share (2024), who is responsible for the private drivers?', o: ['The taxi company that runs them', 'The rider', 'The app store', 'Nobody: drivers are fully independent'], a: 0,
        why: 'The taxi company trains the drivers, checks the cars and manages operations, in set areas and hours with a taxi shortage.' },
      { q: 'Which is true of the small e-scooter class Japan created in July 2023?', o: ['Riders need a car licence', 'Top speed is 40 km/h', 'Anyone of any age may ride', 'Riders aged 16+ need no licence, and top speed is 20 km/h'], a: 3,
        why: 'The class allows riders aged 16 and over without a licence, at up to 20 km/h, with helmets advised. Plates and insurance are still required.' },
      { q: 'Why should trip and location data be treated as personal data?', o: ['Because it always contains the rider’s name', 'Because trips between home and work can identify a person even without a name', 'Because it is stored in the cloud', 'Because operators sell it'], a: 1,
        why: 'Regular start and end points reveal home and workplace. Laws such as Japan’s APPI and the EU’s GDPR require a purpose, consent and limits on use.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A foreign client wants to launch shared e-scooters in a Japanese city next spring. Write a one-page launch checklist with five items, and say which one could stop the launch.',
      hint: 'Use the five checks from the lesson: permission, insurance, data, accessibility, local agreement. Think about where the scooters will be parked.',
      solution: '1) Vehicles meet the small e-scooter class rules (speed limit, plate, lights); app checks age 16+. 2) Insurance for riders and third parties. 3) Data: purpose, consent and deletion schedule for trip data; city gets aggregated data only. 4) Accessibility and support: parking that never blocks footpaths, phone support. 5) Agreements with the city and landowners for parking ports. The parking agreements can stop the launch: without legal ports, scooters cannot be placed. As of 2026; confirm with the authorities. General education, not legal advice.',
      lang: 'notes'
    }
  },
  'maas-pricing': {
    quiz: [
      { q: 'At the station there are 60 open requests and 20 free drivers. With multiplier = 1 + 0.5 × (ratio − 1), capped at 2.0, what is the multiplier?', o: ['3.0', '2.0, the cap', '1.5', '1.0'], a: 1,
        why: 'Ratio = 60 ÷ 20 = 3, so 1 + 0.5 × 2 = 2.0, which is also the cap. The fare goes from ¥2,000 to ¥4,000.' },
      { q: 'Requests fall to 42 and 5 drivers arrive, giving 25. What is the new multiplier?', o: ['1.34', '2.0', '1.68', '1.1'], a: 0,
        why: 'Ratio = 42 ÷ 25 = 1.68, so 1 + 0.5 × 0.68 = 1.34. The price falls to ¥2,680: the feedback loop at work.' },
      { q: 'Why does the suburb start to surge a little after drivers leave?', o: ['Because the suburb has more riders than before', 'Because the cap was removed', 'Because 12 requests now meet only 10 drivers, a ratio of 1.2', 'Because suburb fares are regulated'], a: 2,
        why: 'Five drivers left, so 12 requests ÷ 10 drivers = 1.2, giving a ×1.1 multiplier. Moving supply shifts the imbalance.' },
      { q: 'Which limit on surge pricing is the most important for trust?', o: ['Changing the price every few seconds', 'Hiding the multiplier until the end of the trip', 'Surging most during storms and disasters', 'Showing the full price before booking and not surging in emergencies'], a: 3,
        why: 'A surprise price or a price spike during an emergency loses riders and invites regulation. Upfront prices, caps and an emergency rule keep trust.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A concert ends at 21:30 and 400 people want rides at once from one arena, with 50 drivers nearby. Design a pricing and supply plan that avoids an angry headline.',
      hint: 'Combine price with other levers: telling drivers in advance, spreading demand in time, and a capped multiplier shown up front.',
      solution: 'Before: alert drivers about the event so supply arrives by 21:15 (heat map, no price change needed). During: a capped multiplier (for example at most ×1.5), shown before booking, with smoothing so it does not flicker. Offer a “wait 20 minutes at normal price” option and a shared-ride option at a pickup point a short walk away. After: review wait times, cancellations and complaints, and agree the plan with the arena next time.',
      lang: 'notes'
    }
  },
  'maas-ai': {
    quiz: [
      { q: 'The station forecast is 48 rides and 20 scooters are parked there. What is the gap?', o: ['20 extra', '48 short', '68 short', '28 short'], a: 3,
        why: 'Gap = forecast − parked = 48 − 20 = 28 short. Riverside, with 30 parked and 10 forecast, has 20 extra.' },
      { q: 'Errors per zone are 4/44, 3/33, 1/9 and 2/14. What does MAPE measure here?', o: ['The average percentage error of the forecast, about 10.9%', 'The number of van trips', 'The share of scooters moved', 'The profit of the morning'], a: 0,
        why: 'MAPE is the mean of |forecast − actual| ÷ actual across zones: (9.1% + 9.1% + 11.1% + 14.3%) ÷ 4 ≈ 10.9%.' },
      { q: 'Moving scooters cut lost rides from 32 to 5. At ¥200 a ride and three van trips at ¥1,500, what is the net value?', o: ['¥5,400', '¥900', '¥4,500', '−¥900'], a: 1,
        why: '27 saved rides × ¥200 = ¥5,400, minus 3 × ¥1,500 = ¥4,500 of van cost, leaves ¥900. Accuracy matters only through this number.' },
      { q: 'Which guardrail best protects quieter areas from losing service?', o: ['Raising prices there', 'Removing them from the model', 'Checking service levels in all zones, not only revenue, and reviewing the plan by hand', 'Running the vans only at weekends'], a: 2,
        why: 'A model tuned only for revenue pulls vehicles into busy zones. Service checks per zone and a human review keep coverage fair and city agreements safe.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Next Saturday a festival will bring crowds to Riverside, which the model expects to be quiet. Write how you would adjust the plan and how you would judge it on Monday.',
      hint: 'History cannot see one-off events. Think about overrides, a fallback, and which numbers prove whether it worked.',
      solution: 'Override the Riverside forecast by hand using the organiser’s visitor estimate and last year’s festival data, if any; keep the station supplied too. Add an extra van trip in the evening to collect scooters after the festival. Monday: compare forecast vs actual per zone (MAPE), lost rides, extra fares vs van cost, and parking complaints. Add an “event” input to the model with the organiser’s calendar.',
      lang: 'notes'
    }
  }
});
