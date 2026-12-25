/* Sports & Fitness Business track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * 4 questions each, the answer index varies, every option is plausible, `why` teaches. Same numbers as the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'club-licence': {
    quiz: [
      { q: 'Why do leagues license clubs every season?', o: ['To sell more tickets', 'To set player wages', 'So that no club collapses mid-season and breaks the fixture list', 'To choose the champion'], a: 2,
        why: 'Licensing checks each club before the season so fans, sponsors and broadcasters can rely on every fixture.' },
      { q: 'Kawasemi FC has net assets of ¥360M and forecasts a loss of ¥250M. What are net assets after the year?', o: ['¥110M', '¥610M', '−¥250M', '¥360M'], a: 0,
        why: 'Net assets fall by the loss: 360 − 250 = ¥110M.' },
      { q: 'The owner puts in ¥300M of new shares. What does this fix?', o: ['The loss streak', 'Net assets, but not profit', 'The wage ratio', 'Media revenue'], a: 1,
        why: 'New capital adds to net assets. It is not income, so a rule on consecutive losses still needs a profit year.' },
      { q: 'What usually starts a club’s slide toward a licence problem?', o: ['A new stadium name', 'A youth academy', 'Too many home matches', 'Wages rising faster than revenue, for example to chase promotion'], a: 3,
        why: 'In the example, wages rose by ¥460M while revenue barely moved, turning a profit into two losses.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A club has net assets of ¥80M and forecasts a ¥150M loss this year. The league rule: no negative net assets at year-end. Give two ways to pass and their trade-offs.',
      hint: 'Either reduce the loss below ¥80M, or raise net assets before year-end.',
      solution: '1) Cut the loss by at least ¥70M: sell a player or cut costs; quick, but it may weaken the team. 2) Ask the owner or partners for new shares (for example ¥100M) before year-end; it fixes net assets but not profit, so a loss-streak rule still needs a plan. Best: both, with a written plan for the league.',
      lang: 'notes'
    }
  },
  'event-risk': {
    quiz: [
      { q: 'A risk has likelihood 4 and impact 3. What is its score?', o: ['7', '1', '12', '43'], a: 2,
        why: 'Score = likelihood × impact = 4 × 3 = 12, a red cell in this register.' },
      { q: 'Cancellation insurance mainly changes which part of the rain risk?', o: ['The impact on the club', 'The likelihood of rain', 'The owner of the risk', 'Nothing'], a: 0,
        why: 'Rain still happens, but the club loses less money: the impact falls from 3 to 2.' },
      { q: 'Crowd safety scores only 1 × 5 = 5. What should the club do?', o: ['Remove it from the register', 'Wait until it happens', 'Insure it and do nothing else', 'Keep a safety plan, trained stewards and drills because the impact is maximum'], a: 3,
        why: 'Scores rank effort; they do not remove duties. Low-likelihood, high-impact risks still need a plan.' },
      { q: 'What does an official resale platform at face value reduce?', o: ['Rain cancellations', 'The likelihood that fans buy from touts at high prices', 'Player injuries', 'Media rights'], a: 1,
        why: 'Fans get a fair way to pass on tickets, so touting becomes less likely. In Japan a 2019 law also bans reselling designated tickets above face value without consent.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add one new risk to Kawasemi FC’s register: the ticketing vendor’s system goes down on match day. Score it and propose two controls.',
      hint: 'Ask how often vendor outages happen and what a lost hour of gate entry costs.',
      solution: 'Likelihood 2 (rare, but it happens), impact 4 (fans cannot enter, safety and revenue at risk): score 8. Controls: scanners that can check tickets offline, and a contract with the vendor that sets uptime targets and a match-day support line. Owner: head of operations; reviewed every season.',
      lang: 'notes'
    }
  },
  'ai-use-cases': {
    quiz: [
      { q: 'Why is an attendance forecast a good first AI project for a club?', o: ['It uses ticket data the club already has, and its value is easy to measure', 'It needs medical data', 'It replaces all staff', 'It requires no testing'], a: 0,
        why: 'High value, available data, no personal data and clear results: top right of the value × feasibility grid.' },
      { q: 'Why is injury-risk prediction hard?', o: ['Players do not train', 'It has no value', 'Little data per player, and health data is special-care personal information', 'Cameras are not allowed'], a: 2,
        why: 'Small samples make models weak, and health data needs consent and strict access under the APPI.' },
      { q: 'What is a back-test?', o: ['A test of the stadium Wi-Fi', 'Running the model on past matches using only data known then, and comparing with what happened', 'A fitness test for players', 'Asking fans for feedback'], a: 1,
        why: 'It shows how the model would have done in real use before anyone relies on it.' },
      { q: 'The old rule staffed 60 kiosk staff × 5 matches; the forecast plan used 260 shifts. At ¥12,000 a shift, what is saved?', o: ['¥3,120,000', '¥40,000', '¥720,000', '¥480,000'], a: 3,
        why: '300 − 260 = 40 shifts × ¥12,000 = ¥480,000 over five matches.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A vendor offers an AI that sets ticket prices automatically every hour. Write three questions you would ask before a pilot.',
      hint: 'Think about data, control, fairness and how to measure success.',
      solution: '1) What data does it use, and does any of it identify fans? 2) Can we set price caps, protect season tickets and approve changes before they go live? 3) How will we measure it: a back-test on last season and a pilot on a few matches against our current price bands, with revenue per seat and fan complaints as measures.',
      lang: 'notes'
    }
  }
});
