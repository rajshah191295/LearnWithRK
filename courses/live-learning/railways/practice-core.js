/* Transportation & Railways track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rw-money': {
    quiz: [
      { q: 'Hoshino Railway has revenue of ¥125bn, of which fares are ¥60bn. What share of revenue comes from fares?',
        o: ['About 25%', 'About 48%', 'About 60%', 'About 75%'], a: 1,
        why: '60 ÷ 125 = 48%. The rest comes from real estate, retail and other business.' },
      { q: 'Why do many Japanese private railways build and sell homes along their own lines?',
        o: ['Because the law requires railways to provide housing', 'Because housing is cheaper to run than trains', 'New residents become daily riders, and the land gains value from the line', 'To reduce the number of riders at the peak'], a: 2,
        why: 'The line raises land value and the residents ride every day: the railway captures both sides of the value it creates.' },
      { q: 'Real estate is 20% of Hoshino’s revenue but 35% of its operating profit. What does that tell you?',
        o: ['Real estate earns a higher margin than the group average', 'Real estate is losing money', 'Real estate should be closed', 'Rail earns no profit at all'], a: 0,
        why: 'A bigger share of profit than of revenue means a higher margin. You judge a railway group by segment profit, not only revenue.' },
      { q: 'Morning trains are full into the city and nearly empty going out. Which move fills the outbound trains best?',
        o: ['Raise outbound fares', 'Run fewer outbound trains in the evening', 'Close the outer-end station', 'Put a campus, park or business park near the outer end of the line'], a: 3,
        why: 'A destination at the outer end creates trips in the opposite direction, using trains that run anyway.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshino Railway owns a large empty site next to Sakura station, near the outer end of the line. The board asks: build homes, a shopping centre, or a university campus? Give your choice and two reasons tied to how the railway earns money.',
      hint: 'Think about which direction the new trips would go in the morning peak, and whether trains already run with spare seats that way.',
      solution: 'A campus (or another daytime destination) is the strongest choice. (1) Students travel <b>outbound</b> in the morning, filling trains that today run about 30% full, so the extra fares cost almost nothing to carry. (2) It brings steady all-day footfall that supports station shops, and nearby land gains value. Homes would add riders, but in the already crowded inbound peak, which could force more trains. A shopping centre helps mostly at weekends.',
      lang: 'notes'
    }
  },
  'rw-chain': {
    quiz: [
      { q: 'Which layer of the rail value chain is usually the most expensive and longest-lived?',
        o: ['Sales and service', 'Infrastructure: track, stations, power and signals', 'The timetable', 'Station shops'], a: 1,
        why: 'Infrastructure costs the most to build and lasts for decades; trains also last decades but cost less in total.' },
      { q: 'In the separated model, what does a train operator pay to the infrastructure manager?',
        o: ['A fuel tax', 'A share of station shop rent', 'Nothing; the track is free', 'A track access fee'], a: 3,
        why: 'Operators pay a track access fee to use track maintained by the infrastructure manager, as in the EU model.' },
      { q: 'Hoshino’s rail costs are ¥51bn, of which ¥46bn are fixed. What share is fixed?',
        o: ['About 90%', 'About 50%', 'About 10%', 'About 75%'], a: 0,
        why: '46 ÷ 51 ≈ 90%. Only power grows directly with train-km in this example.' },
      { q: 'Why is one more rider on a running train almost pure profit, but one more train is not?',
        o: ['Riders pay more on busy trains', 'Extra riders are taxed less', 'The extra rider adds almost no cost, while an extra train needs power, a crew and wear on track and cars', 'Trains are free once they are bought'], a: 2,
        why: 'The train runs anyway, so the rider adds revenue with almost no cost. A new train adds real variable and crew cost.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A local government wants to keep a small line open, but the operator says it cannot afford the track and signals any more. Suggest an ownership model and explain who would pay for what.',
      hint: 'Look at the two models in the lesson, and at the Japanese term for splitting the “upper” and “lower” parts of a railway.',
      solution: 'Use <b>upper–lower separation (上下分離)</b>: the local government (or a public body) owns and maintains the track, stations and signals, the most expensive fixed layer. The operator keeps running the trains and selling tickets, and pays a small usage fee or none. The public cost becomes visible and planned, and the operator only carries the costs it can control. Agree service levels (trains per day) in the contract.',
      lang: 'notes'
    }
  },
  'rw-peaks': {
    quiz: [
      { q: 'At the peak, 24 trains an hour run with 10 cars of 140 people each, carrying 50,400 riders. What is the congestion rate?',
        o: ['100%', '120%', '150%', '210%'], a: 2,
        why: 'Capacity = 24 × 10 × 140 = 33,600. 50,400 ÷ 33,600 = 150%.' },
      { q: 'Why does the peak hour set the size of the fleet?',
        o: ['Because trains must cover the busiest hour, and most of them wait for the rest of the day', 'Because the law fixes the number of trains', 'Because midday trains are longer', 'Because fares are higher at midday'], a: 0,
        why: 'You buy trains and hire crews for the busiest hour; at midday two out of three peak trains sit in the depot.' },
      { q: 'Three riders travel 10 km, 25 km and 5 km. How many passenger-km is that?',
        o: ['3 pkm', '13 pkm', '25 pkm', '40 pkm'], a: 3,
        why: 'Passenger-km adds the distance of each trip: 10 + 25 + 5 = 40.' },
      { q: 'Commuter passes make 60% of trips but 40% of fare revenue. Why?',
        o: ['Pass holders travel shorter distances only', 'Passes are a big discount per trip for daily riders', 'Pass revenue is counted as real estate', 'Pass holders ride only at midday'], a: 1,
        why: 'A pass gives many trips for one price, so each trip earns less than an ordinary ticket.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The Hoshino line runs at 150% congestion at 08:00. Buying more trains is not possible for five years. Propose three measures and estimate what moving 10% of peak riders would do.',
      hint: 'Use the congestion formula with fewer riders and the same capacity.',
      solution: '50,400 × 0.9 = 45,360 riders ÷ 33,600 = <b>135%</b>. Measures: (1) an <b>off-peak commuter pass</b> priced lower than the normal pass; (2) points or rewards for riders who travel before 07:30; (3) work with big employers and universities on staggered start times. Also check whether longer trains or a few extra peak trips are possible with the existing fleet.',
      lang: 'notes'
    }
  }
});
