/* Transportation & Railways track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rw-diagram': {
    quiz: [
      { q: 'On a train diagram, what does a flat (horizontal) part of a train’s line mean?',
        o: ['The train is running very fast', 'The train is standing at a station', 'The train has been cancelled', 'The train is running in the other direction'], a: 1,
        why: 'Time moves on while the position stays the same, so the train is stopped. A steep line means fast running.' },
      { q: 'A line has a train every 6 minutes. How many trains an hour is that?',
        o: ['6', '8', '12', '10'], a: 3,
        why: '60 ÷ 6 = 10 trains an hour.' },
      { q: 'Headway 6 minutes, trains must stay 2 minutes apart, and one train is 7 minutes late. How late is the next train?',
        o: ['3 minutes', '7 minutes', '1 minute', '0 minutes'], a: 0,
        why: 'The slack is 6 − 2 = 4 minutes, so the next train is held 7 − 4 = 3 minutes.' },
      { q: 'Why do planners keep some slack in the timetable instead of packing in every possible train?',
        o: ['To save electricity', 'Because drivers ask for longer breaks', 'So small delays are absorbed instead of spreading to the trains behind', 'Because the law forbids full timetables'], a: 2,
        why: 'Slack lets a delayed train recover without holding up the following trains.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> On the Hoshino line, a train is held 10 minutes at Midori in the morning peak (headway 6 min, minimum gap 2 min). Work out the knock-on delays for the next two trains and suggest one control action.',
      hint: 'Apply the slack rule train by train: the delay passed on = delay − slack.',
      solution: 'Slack = 6 − 2 = 4 min. Next train: 10 − 4 = <b>6 min</b> late. The one after: 6 − 4 = <b>2 min</b>. The third: 0. Control action: <b>short-turn</b> one following train before Midori, or hold the trains behind at stations to even out the gaps, so riders do not face one huge gap followed by crowded trains.',
      lang: 'notes'
    }
  },
  'rw-fleet': {
    quiz: [
      { q: 'Cycle time is 48 minutes and the peak headway is 3 minutes. How many trains must be in service?',
        o: ['12', '16', '18', '24'], a: 1,
        why: '48 ÷ 3 = 16 trains running at once.' },
      { q: 'Why does a railway buy more trains than it runs at the peak?',
        o: ['Spares cover faults, inspections and overhauls', 'To run more trains at midday', 'Because trains are cheaper in bulk', 'To store them for the next timetable'], a: 0,
        why: 'Some trains are always in the depot for checks or repairs; around 10% spares is a common planning figure in this example.' },
      { q: 'Turnarounds are cut from 6 to 3 minutes, so the cycle drops from 48 to 42 minutes. At a 3-minute headway, how many trains are saved?',
        o: ['None', '1', '3', '2'], a: 3,
        why: '48 ÷ 3 = 16 and 42 ÷ 3 = 14, so 2 fewer trains for the same service.' },
      { q: '180 train-hours a day, 4.5 hours of driving per shift, and a factor of 1.5 for days off and leave. How many drivers?',
        o: ['40', '45', '60', '270'], a: 2,
        why: '180 ÷ 4.5 = 40 shifts, × 1.5 = 60 drivers.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The city wants Hoshino to run a train every 2.5 minutes at the peak instead of every 3. Out and back takes 18 minutes each way, turnarounds 6 minutes each. How many more trains are needed, and what could reduce that number?',
      hint: 'Cycle time ÷ headway, then add 10% spares. Then see what a shorter cycle does.',
      solution: 'Cycle = 48 min. 48 ÷ 2.5 = 19.2, so <b>20 trains</b> in service (round up), plus 10% spares = 22 (vs 18 today): <b>4 more</b>. To reduce it: shorten turnarounds (with 3-minute turns, cycle 42 → 42 ÷ 2.5 = 16.8 → 17 trains, 19 with spares), cut dwell times at busy stations, or run the extra trains only over the busiest section.',
      lang: 'notes'
    }
  },
  'rw-fare': {
    quiz: [
      { q: 'Why can a Japanese IC-card gate charge the fare even without a network connection?',
        o: ['The gate guesses the fare', 'The balance and the entry station are stored on the card itself', 'The fare is always the same', 'The card phones the bank'], a: 1,
        why: 'Stored value and the entry record live on the card, so the gate computes and deducts the fare locally and uploads records later.' },
      { q: 'A rider pays ¥380 for a through trip: ¥200 on Hoshino and ¥180 on Operator B. Which system makes sure Operator B gets its share?',
        o: ['The ticket machine', 'The OD matrix', 'The clearing system', 'The station display'], a: 2,
        why: 'Clearing settles money between operators for trips that cross company lines.' },
      { q: 'What does an origin–destination (OD) matrix show?',
        o: ['How many trips go from each station to each other station', 'The timetable of each train', 'The balance of each card', 'The maintenance plan of each car'], a: 0,
        why: 'Tap-in and tap-out pairs give the flows between stations, the base of demand planning.' },
      { q: 'Which is the best way to share IC-card data with a city planning office?',
        o: ['Send full trip histories with card IDs', 'Send names and addresses of frequent riders', 'Send nothing, ever', 'Send aggregated counts, such as trips per station pair per hour'], a: 3,
        why: 'Trip histories are personal data. Aggregated counts give planners what they need without identifying anyone.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshino’s OD matrix shows 6,200 daily trips from Sakura to Central, the biggest flow on the line. Suggest two service changes, and name the KPIs you would watch to see if they work.',
      hint: 'Think about express stops, train length and the busiest time of day; then pick measures from the KPI list in the lesson.',
      solution: '(1) Run some <b>express trains</b> from Sakura that skip small stations, cutting travel time for the biggest flow. (2) Lengthen the trains that leave Sakura in the peak, if platforms allow. KPIs: congestion rate at the busiest section, travel time Sakura → Central, on-time rate (expresses must not delay the locals), and trips Sakura → Central in the OD data after the change.',
      lang: 'notes'
    }
  }
});
