/* Sports & Fitness Business track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * 4 questions each, the answer index varies, every option is plausible, `why` teaches. Same numbers as the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'stadium-app': {
    quiz: [
      { q: '12,000 fans arrive in the last 60 minutes before kick-off. What rate must the gates handle?', o: ['120 a minute', '200 a minute', '240 a minute', '12,000 a minute'], a: 1,
        why: '12,000 ÷ 60 = 200 fans a minute. Plan for the peak hour, not the whole day.' },
      { q: 'Weak Wi-Fi cuts the gates to 90 a minute while 200 arrive. How many fans queue after 20 minutes?', o: ['1,800', '4,000', '900', '2,200'], a: 3,
        why: '(200 − 90) × 20 = 2,200 fans waiting.' },
      { q: 'What is the main risk of checking tickets offline?', o: ['A copied ticket used at another gate may not be seen at once', 'Scanners become slower', 'Fans need a new app', 'The club loses its licence'], a: 0,
        why: 'Without the server, each scanner sees only its own scans. Rotating QR codes and frequent sync keep this risk small.' },
      { q: 'Which success measure best fits the client’s brief?', o: ['Number of app downloads', 'Lines of code written', 'Gate wait, known-fan rate and food spend per fan', 'Number of meetings held'], a: 2,
        why: 'Success is judged against the goals agreed with the client at the start, each with a number.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the first five lines of a match-day runbook for “gate scanners slow down”.',
      hint: 'Who notices, what threshold triggers action, who decides, what exactly switches, how fans are told.',
      solution: '1) Gate lead watches scans per lane on the dashboard; below 5 a minute for 3 minutes is an alert. 2) Operations manager decides within 2 minutes. 3) Switch all scanners to offline mode from the admin console. 4) Open two staffed manual lanes and announce them on screens and the app. 5) Log times and decisions for the post-mortem.',
      lang: 'notes'
    }
  },
  'japan-market': {
    quiz: [
      { q: 'How is NPB pro baseball organised?', o: ['20 teams in one league', '12 teams in two leagues of six', 'Three divisions with relegation', 'Only university teams'], a: 1,
        why: 'NPB has 12 teams: six in the Central League and six in the Pacific League.' },
      { q: 'Which statement about the J.League is right?', o: ['It started in 2016', 'It has no relegation', 'Clubs belong only to railway companies', 'It started in 1993 and clubs have a hometown'], a: 3,
        why: 'The J.League began in 1993; clubs are tied to a hometown and work with local partners. The B.League started in 2016.' },
      { q: 'Tetsudo Stars gets ¥2,000M of ¥6,000M from its parent. The parent cuts ¥500M. How much revenue does the club lose?', o: ['About 8%', 'About 25%', 'About 3%', 'About 50%'], a: 0,
        why: '500 ÷ 6,000 ≈ 8% of revenue, at once. One big payer is a single point of failure.' },
      { q: 'What does the designated manager system (指定管理者制度) allow?', o: ['Clubs to skip licensing', 'Foreign ownership of leagues', 'A private company or group to run a public facility such as a stadium', 'Ticket resale above face value'], a: 2,
        why: 'Many venues are owned by local governments; this system lets a club or company operate them and add year-round income.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You sell a fan-data platform. Plan your first approach to a company-owned baseball team and to a hometown football club.',
      hint: 'Ask who pays and who decides in each case, and how approval works.',
      solution: 'Baseball team: find the sponsor inside the team and its parent company, prepare a Japanese proposal that shows brand value for the parent, and expect ringi approval to take weeks. Football club: involve the club’s partner team and key local sponsors, show how the data helps sponsor reports and the city, and offer a small paid pilot on a few matches first.',
      lang: 'notes'
    }
  },
  'sponsor-renewal': {
    quiz: [
      { q: '20,400 seconds of clear logo time, priced like 30-second ads at ¥250,000. What is the media value?', o: ['¥51M', '¥170M', '¥250M', '¥5,100M'], a: 1,
        why: '20,400 ÷ 30 = 680 ad slots × ¥250,000 = ¥170M.' },
      { q: 'Measured value is ¥286M and the fee is ¥300M. What is the best next step?', o: ['Hide the gap', 'Ask for ¥500M', 'Show the numbers honestly and add new value the sponsor cares about', 'End the deal at once'], a: 2,
        why: 'The CFO will check the numbers. Honesty builds trust, and new value gives a reason to pay more.' },
      { q: 'Why does the deal add a bonus tied to 5,000 new accounts?', o: ['The new cashless value is only a projection, so extra money follows proof', 'Bonuses are required by law', 'To lower the base fee to zero', 'Because media value fell'], a: 0,
        why: 'A bonus shares the upside: the bank pays more only if the projected value appears.' },
      { q: 'What does a morals clause do?', o: ['Fixes the logo size', 'Sets ticket prices', 'Lists the fan data shared', 'Lets either side end the deal after a serious scandal by the other'], a: 3,
        why: 'It protects both brands from damage caused by the other side.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A sleeve sponsor pays ¥50M. You measured: media ¥28M, social ¥2M, hospitality ¥6M, campaign leads ¥8M. Build the renewal argument in three lines.',
      hint: 'Add the measured value, compare it with the fee, then propose new value and a fair structure.',
      solution: 'Measured value = 28 + 2 + 6 + 8 = ¥44M, below the ¥50M fee (0.88×). Propose new value, for example naming rights to a youth clinic series or app content, projected at about ¥10M. Offer ¥48M base plus a ¥5M bonus if campaign leads double, with quarterly reports.',
      lang: 'notes'
    }
  }
});
