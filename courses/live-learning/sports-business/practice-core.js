/* Sports & Fitness Business track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * 4 questions each, the answer index varies, every option is plausible, `why` teaches. Same numbers as the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'club-revenue': {
    quiz: [
      { q: 'Kawasemi FC earns ¥4,000M and pays ¥2,400M in wages. What is its wage ratio?', o: ['40%', '60%', '67%', '150%'], a: 1,
        why: 'Wage ratio = wages ÷ revenue = 2,400 ÷ 4,000 = 60%. It is the key cost signal for a club.' },
      { q: 'Which revenue stream does a club usually control least?', o: ['Matchday', 'Merchandise', 'Its own sponsorship sales', 'Media rights sold centrally by the league'], a: 3,
        why: 'The league usually sells media rights for all clubs and shares the money by a formula, so a single club has little control over it.' },
      { q: 'Merchandise brings in ¥400M and the products cost ¥240M. What does it add before other costs?', o: ['¥160M', '¥400M', '¥240M', '¥640M'], a: 0,
        why: 'Revenue is not margin: 400 − 240 = ¥160M is left after product cost.' },
      { q: 'If 10% more fans come, why does most of the extra matchday money reach profit?', o: ['Ticket prices go up automatically', 'Media rights grow too', 'Wages and most stadium costs stay the same', 'Sponsors pay per fan'], a: 2,
        why: 'Wages and many stadium costs are fixed for the season, so extra fans add revenue without much extra cost.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A club has revenue of ¥5,000M: media ¥2,500M, matchday ¥1,000M, sponsorship ¥1,200M, merchandise ¥300M. Wages are ¥3,600M. Give two concerns and one action.',
      hint: 'Look at the share of the biggest stream and at wages ÷ revenue.',
      solution: 'Concern 1: media is 50% of revenue, so a lower next deal or relegation would hurt badly. Concern 2: the wage ratio is 72%, above the risky line of about 70%. Action: grow the streams the club controls (matchday and sponsorship) and hold wages flat until the ratio is back near 60–65%.',
      lang: 'notes'
    }
  },
  'league-money': {
    quiz: [
      { q: 'Why does a league sell media rights centrally?', o: ['A package of all matches is worth more, and small clubs could not sell alone', 'The law requires it in every country', 'Broadcasters refuse to talk to clubs', 'It removes the need for sponsors'], a: 0,
        why: 'One package of every match is more attractive to broadcasters, and central selling lets small clubs share in the value.' },
      { q: 'The Hoshi League pool is ¥8,800M for 10 clubs, and 50% is shared equally. How much does each club get from the equal share?', o: ['¥880M', '¥220M', '¥440M', '¥4,400M'], a: 2,
        why: '50% of 8,800 = 4,400, divided by 10 clubs = ¥440M each.' },
      { q: 'What is the main purpose of the equal share?', o: ['Rewarding the champion', 'Keeping competitive balance', 'Paying referees', 'Lowering ticket prices'], a: 1,
        why: 'Uncertain results keep fans watching. Equal money stops the richest clubs from pulling too far ahead.' },
      { q: 'A big, popular club finishes 9th. Which part of the formula helps it most?', o: ['Merit money', 'The equal share only', 'The league’s running costs', 'The popularity share (TV picks, fan numbers)'], a: 3,
        why: 'Merit follows position, so 9th earns little; the popularity share rewards clubs that bring viewers, even in a bad season.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A league board wants to change its formula from 50% equal / 25% merit / 25% popularity to 30% / 50% / 20%. As adviser, what effect do you expect?',
      hint: 'Think about the gap between the top and bottom clubs, and what that does to competition over several seasons.',
      solution: 'Money would follow results much more, so the gap between top and bottom clubs grows. Rich clubs can buy better players and win more, which can make the league less competitive and less interesting over time. I would model the top/bottom ratio under both formulas and suggest a smaller step, for example 40 / 35 / 25.',
      lang: 'notes'
    }
  },
  'gym-model': {
    quiz: [
      { q: 'Kumo Fit has fixed costs of ¥10.2M a month and earns ¥8,500 per member after variable costs. What is its break-even?', o: ['1,000 members', '1,500 members', '850 members', '1,200 members'], a: 3,
        why: 'Break-even members = fixed costs ÷ contribution per member = 10,200,000 ÷ 8,500 = 1,200.' },
      { q: 'Which cost is variable for a gym?', o: ['Towels and card payment fees per member', 'Rent', 'Machine leases', 'Front-desk staff'], a: 0,
        why: 'Towels and card fees grow with each member. Rent, leases and staff are paid whatever the number of members.' },
      { q: 'Monthly fee ¥8,000 plus ¥1,000 extras per member. What is ARPU?', o: ['¥8,000', '¥9,000', '¥8,500', '¥1,000'], a: 1,
        why: 'ARPU = average revenue per user = fee + extras = ¥9,000. Contribution (after the ¥500 variable cost) is ¥8,500.' },
      { q: 'Why does profit swing fast when members leave a gym?', o: ['Variable costs are high', 'Fees are paid yearly', 'Costs are mostly fixed, so lost revenue is mostly lost profit', 'Members get refunds'], a: 2,
        why: 'This is operating leverage: with mostly fixed costs, each lost member removes almost the full ¥8,500 from profit.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new gym site has rent of ¥4.5M a month; other fixed costs stay at ¥6.6M. Contribution per member is ¥8,500. How many members does it need, and what would you check before signing?',
      hint: 'Add the fixed costs first, then divide by contribution per member.',
      solution: 'Fixed costs = 4.5 + 6.6 = ¥11.1M; break-even = 11,100,000 ÷ 8,500 ≈ 1,306 members. Before signing I would check how many people live or work nearby, how fast similar gyms reached break-even, and whether a lower price plan would change the contribution.',
      lang: 'notes'
    }
  }
});
