/* Transportation & Railways track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rw-incident': {
    quiz: [
      { q: 'A signal cable breaks. Why do the signals show red instead of green?',
        o: ['The driver turned them red', 'Signalling is fail-safe: a fault leads to the safe state', 'Red is the default colour at night', 'The control centre forgot to reset them'], a: 1,
        why: 'Fail-safe design makes a broken circuit look like an occupied section, so trains are stopped.' },
      { q: 'What is 振替輸送 (alternative transport)?',
        o: ['Buses bought by the railway', 'A refund of the fare in cash', 'Other railways accept your ticket on another route during a disruption', 'A faster train on the same line'], a: 2,
        why: 'Railways agree in advance to carry each other’s riders when a line is blocked.' },
      { q: 'What should come first after a signal failure?',
        o: ['Protect: stop trains near the section and tell drivers', 'Post on social media', 'Start the after-action review', 'Issue delay certificates'], a: 0,
        why: 'Safety comes first; information, short-turn service and recovery follow.' },
      { q: 'The review finds riders waited 25 minutes for a restart estimate. Which action fits best?',
        o: ['Stop giving estimates', 'Blame the controller on duty', 'Add more trains to the timetable', 'Set a rule to give an estimate (or the next update time) within 10 minutes'], a: 3,
        why: 'A blame-free review turns the gap into a rule and a drill, so the next disruption goes better.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> At 17:50 on a Friday, a train breaks down between Kita and Midori and will take about an hour to move. Write the first rider message and list your next three actions as controller.',
      hint: 'Protect, inform (with a time for the next update), run what you can, offer other routes.',
      solution: 'Message: “Trains are stopped between Kita and Midori because of a broken-down train. We expect to restart around 19:00. Next update by 18:10. You can use the Asahi line with your ticket.” Actions: (1) protect the area and assist the riders on the stuck train; (2) start <b>short-turn</b> shuttles Central–Kita and Midori–Hoshino-mori; (3) request <b>振替輸送</b> from neighbouring railways and post delay certificates online.',
      lang: 'notes'
    }
  },
  'rw-local': {
    quiz: [
      { q: 'The Mikan line carries 800 riders a day, average trip 15 km, on 30 km of line. What is its transport density?',
        o: ['400', '800', '12,000', '27'], a: 0,
        why: '800 × 15 = 12,000 passenger-km ÷ 30 km = 400 riders per km per day.' },
      { q: 'What does upper–lower separation mainly change?',
        o: ['It doubles the number of trains', 'It removes all costs', 'Who owns and pays for the track; the total cost barely moves', 'It turns the line into a bus route'], a: 2,
        why: 'Public bodies take on the infrastructure cost, which makes the subsidy clear; savings need other changes.' },
      { q: 'Why can BRT on the old track bed be better than ordinary buses?',
        o: ['It uses the same rails', 'It runs on a dedicated road, so it stays fast and reliable in traffic', 'It needs no drivers', 'It is always free to ride'], a: 1,
        why: 'A dedicated road keeps buses out of traffic, closer to rail reliability at lower cost.' },
      { q: 'Why fix the scoring weights before scoring the options?',
        o: ['Because weights do not matter', 'To make the work faster', 'So the client cannot see them', 'So nobody can tune the weights to get a preferred answer'], a: 3,
        why: 'Agreeing weights first keeps the comparison honest and easy to defend in public.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The towns along the Mikan line say tourism matters more than cost and want the weights changed to cost 20, service 30, resilience 15, acceptance 35. Recalculate the scores (keep 1 / 3 / 2 / 5, 2 / 4 / 2 / 5, 4 / 4 / 4 / 3, 5 / 2 / 3 / 1) and say how you would handle the request.',
      hint: 'Score = Σ score × weight. Do it for all four options.',
      solution: 'Keep as is: 20 + 90 + 30 + 175 = 315. Separation: 40 + 120 + 30 + 175 = <b>365</b>. BRT: 80 + 120 + 60 + 105 = 365. Bus: 100 + 60 + 45 + 35 = 240. Separation and BRT now tie. Show both weightings openly, explain that the result depends on how much the towns value keeping rail, and propose a decision workshop with the prefecture before changing the recommendation.',
      lang: 'notes'
    }
  },
  'rw-tap': {
    quiz: [
      { q: 'Set-up costs ¥50m and the yearly net benefit is ¥26m. What is the payback period?',
        o: ['About 1 year', 'About 5 years', 'About 26 years', 'About 2 years'], a: 3,
        why: '50 ÷ 26 ≈ 1.9 years.' },
      { q: 'How does bank-card tap differ from a Japanese IC card at the gate?',
        o: ['The value is not on the card; the reader checks online and fares are priced later', 'It stores more money on the card', 'It works without any network', 'It only works for commuter passes'], a: 0,
        why: 'Open-loop payment relies on online checks and back-office pricing, so reliability of the network matters.' },
      { q: 'Pilot data show tap gates pass 30 people a minute and IC gates 45. What is the best response?',
        o: ['Remove all IC gates', 'Keep IC-only fast lanes for commuters and add tap where visitors enter', 'Cancel the project', 'Ask riders to walk faster'], a: 1,
        why: 'Mixing lanes keeps the commuter peak fast while still serving visitors.' },
      { q: 'Why agree pilot KPIs before the pilot starts?',
        o: ['So the vendor can choose them later', 'Because KPIs are required by law', 'So success is judged on agreed facts, not on opinions after the event', 'To make the pilot longer'], a: 2,
        why: 'Fixed KPIs make the go / no-go decision honest and quick.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The vendor offers a cheaper reader that takes 1 second longer per tap. Sakuragawa’s busiest visitor gate handles 30 taps a minute today. Explain the risk and how you would decide.',
      hint: 'If each tap takes about 2 seconds now, what does 1 more second do to people per minute?',
      solution: 'At about 2 s per tap a gate passes ~30 people a minute; at 3 s it passes ~20, a third less. At the visitor peak that could bring the queue back. Decide with data: test both readers at one gate for two weeks, measure people per minute and queue time, and compare the saving with the cost of extra gates or staff. Only buy the cheaper reader if the queue target (≤ 6 min) still holds.',
      lang: 'notes'
    }
  }
});
