/* Mobility & MaaS track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Laws are described as of 2026, by structure only. General education, not legal advice.
 * Numbers match the lessons' fixed data. People, companies, towns and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'maas-town-drt': {
    quiz: [
      { q: 'The fixed bus costs ¥36M a year, carries 30,000 riders and earns ¥120 per rider. What is the subsidy per rider?', o: ['¥1,200', '¥120', '¥1,080', '¥500'], a: 2,
        why: 'Subsidy = ¥36M − 30,000 × ¥120 = ¥32.4M; ÷ 30,000 riders = ¥1,080 per rider.' },
      { q: 'The van plan assumes 36,000 riders over 3 vans × 10 h × 300 days. How many rides per van-hour is that?', o: ['4', '3', '12', '1.2'], a: 0,
        why: '3 × 10 × 300 = 9,000 van-hours; 36,000 ÷ 9,000 = 4 rides per van-hour. That is ambitious, so the pilot must test it.' },
      { q: 'Most riders are over 75. Which booking set-up fits best?', o: ['App only, to keep costs low', 'Walk-up only, no booking', 'Booking by email', 'App plus a phone desk and booking at the clinic counter'], a: 3,
        why: 'Older riders often do not use apps. Phone and counter booking keep the service usable for the people it is meant for.' },
      { q: 'Why propose the local taxi firm as the van operator?', o: ['It has drivers and local knowledge, and would otherwise lose trips to the vans', 'Because the law requires a taxi firm for all vans', 'Because taxi firms never charge for contracts', 'Because it removes the need for a pilot'], a: 0,
        why: 'The vans would compete with the town’s only other operator. Running them gives the taxi firm steady work and brings experienced drivers.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> After three months of the pilot, the vans carry 2.5 rides per van-hour (target ≥ 3) but booking success is 96% and waits are 14 minutes. Write your advice to the town council in four lines.',
      hint: 'Recompute what 2.5 rides per van-hour means for riders a year and the subsidy per rider, then look for a fix before deciding.',
      solution: '1) At 2.5 rides per van-hour we would carry about 22,500 riders a year, so the subsidy per rider is about (¥27M − 22,500 × ¥250) ÷ 22,500 ≈ ¥950, close to the old bus. 2) Service quality is good (96% booking success, 14-minute waits), so riders like it. 3) Test changes for the last three months: cut van hours where demand is low (for example 2 vans after 15:00), add shopping and clinic time slots, promote it at the clinic. 4) Decide at six months on rides per van-hour and subsidy per rider.',
      lang: 'notes'
    }
  },
  'maas-japan': {
    quiz: [
      { q: 'In big Japanese cities, what do ride-hailing apps mainly dispatch?', o: ['Private cars driven by their owners', 'Licensed taxis', 'Rental cars', 'Buses'], a: 1,
        why: 'Carrying paying passengers in a private car without permission is illegal, so apps partner with taxi companies. The 2024 scheme also runs through taxi firms.' },
      { q: 'Which rule change came in 2023?', o: ['Japan-style ride-share', 'The start of regional MaaS pilots', 'Level 4 driverless services with a permit, and a small e-scooter class', 'A ban on taxi apps'], a: 2,
        why: 'April 2023 opened permits for Level 4 driverless services, and July 2023 created the small e-scooter class. Japan-style ride-share came in April 2024.' },
      { q: 'In the entry case, why does “own private-driver ride-hailing” score only 5 of 15?', o: ['The rules do not allow it, and it has weak partners and fit', 'It costs too much to build an app', 'Japanese riders do not use smartphones', 'Taxis are not available in Japan'], a: 0,
        why: 'It scores fit 2, rules 1 and partners 2. The partner options score 13, because they work within today’s rules with operators who own the customer.' },
      { q: 'What is the main constraint shared by both city and regional markets?', o: ['Too many trains', 'Too many taxis', 'No mobile payment', 'A shortage of professional drivers'], a: 3,
        why: 'Many taxi and bus drivers are near retirement and recruiting is hard. This drives route cuts in the regions and the 2024 ride-share scheme.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Velora (fictional) asks for a one-year Japan plan with a budget for only two initiatives. Pick two from the lesson’s options and justify each in two lines, including one risk.',
      hint: 'Use the scores, and think about which partners would say yes quickly and which rules might still change.',
      solution: '1) Dispatch and booking tech for taxi firms (score 13): fits today’s rules, taxi firms need help with driver shortage and ride-share operations. Risk: large taxi groups already have apps; target mid-size regional firms. 2) On-demand vans with two towns (score 13): strong fit as buses shrink and older residents give up driving. Risk: depends on town budgets; agree pilot KPIs and the taxi firm as operator. Watch ride-share and Level 4 rules for year 2.',
      lang: 'notes'
    }
  },
  'maas-incident': {
    quiz: [
      { q: 'Why was the incident declared Severity 1?', o: ['Because 70 is a large number', 'Because it blocked a wheelchair route and the city complained', 'Because the app crashed', 'Because it happened on a Monday'], a: 1,
        why: 'Safety and accessibility issues and a public complaint from the city rank highest: the operator’s licence to operate depends on the city.' },
      { q: 'What was the first action, and why?', o: ['Write the post-incident report', 'Find who moved the port', 'A no-parking zone in the app, so the pile stops growing', 'Send a discount to all riders'], a: 2,
        why: 'Contain first: block new parking at the exit, then clear the scooters. Clearing without containing lets the pile build up again.' },
      { q: 'Two vans carry 15 scooters a load. How many loads move 70 scooters?', o: ['5', '4', '7', '14'], a: 0,
        why: '70 ÷ 15 = 4.7, so 5 loads are needed (rounded up).' },
      { q: 'Why report complaints per 1,000 rides rather than the raw count?', o: ['Because it looks smaller', 'Because the city asked for percentages', 'Because raw counts are secret', 'Because ride volume changes, and a normalised rate shows the real trend'], a: 3,
        why: '100 complaints in 25,000 rides is 4.0 per 1,000; 15 is 0.6. If rides grew, raw counts could rise even while the rate improved.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the first update to the city, sent at 08:30, in five short lines.',
      hint: 'Say what happened, what you have done, what you are doing next, when you will update again, and who to contact. No guessing about cause yet.',
      solution: '1) At 08:10 we were told about 70 of our scooters blocking the north exit, including the wheelchair route. 2) At 08:25 we closed the area to parking in our app; no new scooters can be left there. 3) Two vans arrive by 08:40 to move all scooters; we expect the exit clear by 10:30. 4) We will send the next update at 11:00 and a full review within a week. 5) Contact: our on-call lead, by phone, at any time.',
      lang: 'notes'
    }
  }
});
