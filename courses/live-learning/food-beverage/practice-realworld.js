/* Food & Beverage track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'self-order-rollout': {
    quiz: [
      { q: 'Why does the pilot have 3 control stores?', o: ['To show what would have changed anyway, without the tablets', 'To train staff for the next wave', 'To test a cheaper tablet', 'Because the vendor asks for it'], a: 0,
        why: 'Control stores face the same season, prices and demand. The project’s effect is pilot minus control.' },
      { q: 'Pilot stores cut staff hours by 6%, control stores by 1%. What gain should the business case use?', o: ['6%', '7%', '5%', '1%'], a: 2,
        why: 'Net of control: 6% − 1% = 5%. The 1% happened without the project.' },
      { q: 'Each store saves ¥234,000 a month in labour and pays a ¥30,000 monthly fee. Upfront cost is ¥2,040,000. What is the payback?', o: ['8.7 months', '12 months', '6 months', '10 months'], a: 3,
        why: 'Net saving = ¥204,000 a month. ¥2,040,000 ÷ ¥204,000 = 10 months. 8.7 months is the trap of forgetting the fee.' },
      { q: 'Why roll out the other 45 stores in waves rather than all at once?', o: ['It is cheaper per tablet', 'Problems found in one wave are fixed before the next', 'The law requires it', 'Guests prefer it'], a: 1,
        why: 'Waves limit the damage of a problem and let the team learn. A big-bang launch spreads every problem to every store at once.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A 30-store ramen chain asks you to bring in a KDS to cut ticket times. Write a one-page plan: baseline KPIs and how you measure them, pilot and control stores, risks with mitigations, a simple payback calculation (make up clear numbers) and the rollout waves.',
      hint: 'Follow the Midori case: goal in numbers, pilot against control, net result, payback, waves.',
      solution: 'Goal: lunch ticket time from 10 to 7 minutes, remakes from 3% to 1%, no extra staff.\nBaseline: 2 weeks of times by stopwatch sample and POS order times; remakes from the waste log.\nPilot: stores 4, 12, 19 for 6 weeks; control: 6, 14, 22 (similar sales and layout).\nRisks: screens in steam and heat (rated hardware), cooks used to paper (training and a store champion), Wi-Fi (wired kitchen link).\nPayback (example): upfront ¥800,000 per store; saving 2 staff hours a day × ¥1,300 × 30 = ¥78,000; fee ¥8,000 → ¥70,000 net → about 11.4 months.\nWaves: 27 stores in 3 waves of 9, the hardest stores in wave 1, with a review after each wave.',
      lang: 'notes'
    }
  },
  'japan-fb-market': {
    quiz: [
      { q: 'A bento is ¥1,000 before tax. What does the guest pay to take it away, and to eat it in?', o: ['¥1,100 and ¥1,080', '¥1,080 and ¥1,100', '¥1,100 for both', '¥1,080 for both'], a: 1,
        why: 'Takeout food has the 8% reduced rate (¥1,080); eating in is 10% (¥1,100).' },
      { q: 'Which item stays at 10% even when taken away?', o: ['Rice balls', 'Bottled tea', 'Beer', 'Bento'], a: 2,
        why: 'Alcohol never gets the reduced rate, so the POS needs the tax rate per item, not per order.' },
      { q: 'A chain charges ¥1,080 including tax for both takeout and eat-in. About how much does it earn before tax on an eat-in meal?', o: ['¥982', '¥1,000', '¥972', '¥1,080'], a: 0,
        why: '¥1,080 ÷ 1.10 ≈ ¥982, so each eat-in meal earns about ¥18 less than a takeout meal before tax.' },
      { q: 'What does a business guest need on the receipt since the invoice system began in October 2023?', o: ['Their own company name only', 'A stamp from the tax office', 'The prices before tax only', 'The restaurant’s registration number and tax by rate'], a: 3,
        why: 'A qualified (or simplified) invoice shows the registration number (T + 13 digits) and the tax for each rate, so the buyer can claim the tax back.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A café near a station sells ¥500 (before tax) sandwiches to eat in and to take away. Half of its 400 daily sandwiches are taken away. The owner asks: should we show two prices, or one tax-included price of ¥540 for both? Work out the daily effect of each option and give your advice.',
      hint: 'Two prices: ¥540 takeout, ¥550 eat-in. One price: eat-in before tax = ¥540 ÷ 1.1.',
      solution: 'Two prices: every sandwich earns ¥500 before tax. Guests see ¥540 and ¥550.\nOne price ¥540: takeout earns ¥500; eat-in earns ¥540 ÷ 1.1 ≈ ¥491, about ¥9 less × 200 = about ¥1,800 a day, roughly ¥54,000 a month.\nAdvice: if the simple price helps speed at a busy station counter and avoids confusion, one price can be worth ¥54,000 a month; otherwise show two prices clearly with tax included. Either way, the menu must show tax-included prices, and the POS must apply 8% or 10% per item.',
      lang: 'notes'
    }
  },
  'food-incident-response': {
    quiz: [
      { q: 'Two guests call to say they were sick after dinner. What is the first thing the manager should do?', o: ['Tell them it cannot be the food', 'Take full details calmly: what, when, who, symptoms', 'Throw away all food in the fridge', 'Close the store for good'], a: 1,
        why: 'Details are the start of the investigation. Denial damages trust, and throwing food away destroys evidence.' },
      { q: 'Who investigates a suspected food-poisoning case in Japan?', o: ['The public health centre (保健所)', 'The police', 'The restaurant’s insurer', 'The delivery app'], a: 0,
        why: 'The local public health centre investigates, inspects and tests, and can order a suspension of business.' },
      { q: 'Four ill tables all ate the salad; two ate karaage, two sashimi. Why is the salad the first suspect?', o: ['It is the cheapest dish', 'It was on special', 'It is common to every case and is eaten without cooking', 'Salads are always the cause'], a: 2,
        why: 'The dish common to all cases points to the source, and raw food is not made safe by heat after handling.' },
      { q: 'What is the best long-term fix after the cause was an ill cook working a shift?', o: ['Fire the cook', 'Ban salad', 'Ask staff to work through illness more carefully', 'Health checks before each shift and paid sick leave with no blame'], a: 3,
        why: 'The system made staying home feel impossible. Fix the system so ill staff report and stay home.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a one-page incident playbook for a 10-store restaurant chain: who does what in the first 2 hours, the first 24 hours and the first week after guests report illness. Include what evidence to keep and a short first message to guests.',
      hint: 'Think in three time boxes. Name roles (store manager, area manager, HQ quality, PR), not people.',
      solution: 'First 2 hours: store manager takes details from each guest, informs the area manager; area manager calls HQ quality; HQ reports to the public health centre; stop serving doubtful items; keep leftovers, temperature and health logs, POS orders.\nFirst 24 hours: support the health centre visit; trace dishes with POS data; check staff health; deep clean as directed; prepare a holding statement.\nFirst week: root cause with the health centre findings; fixes in all stores; follow up with every affected guest.\nFirst message: "Some guests who dined with us on Friday evening have reported feeling unwell. We are very sorry. We have informed the public health centre and are working with them. If you dined with us and feel unwell, please call 0120-000-000."',
      lang: 'notes'
    }
  }
});
