/* Marketing Basics & Digital Marketing track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lesson data in advanced.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ad-unit-economics': {
    quiz: [
      {
        q: 'Budget ¥300,000, cost per click ¥120. How many clicks?',
        o: ['250', '25,000', '3,600', '2,500'],
        a: 3,
        why: 'Clicks = budget ÷ CPC = 300,000 ÷ 120 = <b>2,500</b>.'
      },
      {
        q: '75 orders for ¥300,000 of ads. What is the CPA?',
        o: ['¥400', '¥2,250', '¥4,000', '¥9,000'],
        a: 2,
        why: 'CPA = spend ÷ orders = 300,000 ÷ 75 = <b>¥4,000</b> per order.'
      },
      {
        q: 'ROAS is 225% and gross margin is 40%. Does the campaign make money on the first order?',
        o: [
          'Yes: any ROAS above 100% is profit',
          'No: break-even ROAS is 1 ÷ 40% = 250%, so it loses money',
          'Yes: 225% is more than 40%',
          'It cannot be known'
        ],
        a: 1,
        why: 'Only 40% of revenue is gross profit: ¥675,000 × 40% = ¥270,000, less than ¥300,000 of ads. You need ROAS of <b>250%</b> to break even.'
      },
      {
        q: 'Which change raised Mori\u2019s profit without spending more?',
        o: ['A clearer landing page that lifted CVR from 3% to 3.6%', 'A higher CPC', 'Cutting the average order value', 'Doubling the budget'],
        a: 0,
        why: 'Same 2,500 clicks, 90 orders instead of 75: revenue ¥810,000, gross profit ¥324,000, profit +¥24,000.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A shop sells a ¥6,000 item with a 50% gross margin. Ads cost ¥100 per click and 2% of visitors buy. Work out CPA, ROAS and profit per 1,000 clicks. Should they keep the ads?',
      hint: 'Spend = clicks × CPC. Orders = clicks × CVR. Then CPA = spend ÷ orders, ROAS = revenue ÷ spend, profit = gross profit − spend. Compare ROAS with 1 ÷ margin.',
      solution: 'Spend = 1,000 × ¥100 = ¥100,000. Orders = 1,000 × 2% = 20.\n' +
        'CPA = ¥100,000 ÷ 20 = ¥5,000. Revenue = 20 × ¥6,000 = ¥120,000 → ROAS 120%.\n' +
        'Gross profit = ¥120,000 × 50% = ¥60,000 → profit −¥40,000.\n' +
        'Break-even ROAS = 1 ÷ 50% = 200%; 120% is far below. Do not keep them as they are: raise CVR, lower CPC, raise the order value, or only continue if repeat purchases clearly pay back the loss.',
      lang: 'notes'
    }
  },
  'attribution-utm': {
    quiz: [
      {
        q: 'In a UTM-tagged link, what does <b>utm_medium</b> describe?',
        o: ['The exact ad text', 'The price of the product', 'The name of the campaign', 'What kind of channel, such as social, email or cpc'],
        a: 3,
        why: 'Source = where (instagram), medium = what kind (social), campaign = which campaign (spring_sale).'
      },
      {
        q: 'A ¥12,000 sale had four touches. Under <b>linear</b> attribution, how much credit does each get?',
        o: ['¥12,000', '¥4,800', '¥3,000', '¥1,200'],
        a: 2,
        why: 'Linear splits credit equally: ¥12,000 ÷ 4 = <b>¥3,000</b> each.'
      },
      {
        q: 'Under <b>position-based</b> (40/20/40), how much does the first touch get?',
        o: ['¥1,200', '¥3,000', '¥4,800', '¥6,000'],
        a: 2,
        why: '40% of ¥12,000 = <b>¥4,800</b> for the first and the last touch; the two middle touches get 10% (¥1,200) each.'
      },
      {
        q: 'Email sales keep showing up as “direct”. What is the most likely cause?',
        o: ['The email links had no UTM tags', 'Customers typed the address by heart', 'The emails were never opened', 'Analytics does not support email'],
        a: 0,
        why: 'Without tags, many email clients pass no source, so the visit is counted as direct and email looks worthless.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You will post one spring-sale link in three places: the newsletter, an Instagram story and a LINE message. Write the three tagged links and one naming rule for the team.',
      hint: 'Keep the same campaign name, change source and medium. Decide on lowercase and fixed spellings.',
      solution: 'https://shop.example/sale?utm_source=newsletter&utm_medium=email&utm_campaign=spring_sale\n' +
        'https://shop.example/sale?utm_source=instagram&utm_medium=social&utm_campaign=spring_sale\n' +
        'https://shop.example/sale?utm_source=line&utm_medium=messaging&utm_campaign=spring_sale\n' +
        'Rule: lowercase only, words joined with _, sources and mediums chosen from a shared list (no “IG” vs “instagram”).',
      lang: 'notes'
    }
  },
  'ab-testing': {
    quiz: [
      {
        q: 'On day 2, B converts 4.5% and A 3.3% with 600 visitors each (z = 1.04). What should the team do?',
        o: ['Ship B now', 'Change the headline again', 'Stop and ship A', 'Keep running to the planned sample: the gap could be chance'],
        a: 3,
        why: 'z = 1.04 is below 1.96. With so few visitors, a gap this size often appears by chance. Stopping early is a classic way to fool yourself.'
      },
      {
        q: 'Final: A 150 / 5,000 (3.0%), B 190 / 5,000 (3.8%). What is the relative lift?',
        o: ['0.8%', '8%', '26.7%', '38%'],
        a: 2,
        why: 'Lift = 3.8 ÷ 3.0 − 1 = <b>26.7%</b>. The gap in points is 0.8; the relative lift is 26.7%.'
      },
      {
        q: 'Which is a good hypothesis?',
        o: [
          '“Let\u2019s try a new page and see.”',
          '“B will be better.”',
          '“If the headline shows the fast set-up, purchase rate will rise, because new campers worry about set-up.”',
          '“Change the colours, the photo and the price together.”'
        ],
        a: 2,
        why: 'A hypothesis names the change, the metric and the reason. It also keeps the test to one change.'
      },
      {
        q: 'Why run a test for full weeks?',
        o: [
          'Because behaviour differs between weekdays and weekends, so part-weeks can bias the result',
          'Because tests must last exactly 7 days',
          'Because analytics only updates weekly',
          'There is no reason'
        ],
        a: 0,
        why: 'Visitors on Monday and on Saturday can behave very differently. Full weeks give each version the same mix.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your boss wants to test a new checkout page “for two days, then decide”. Write a short test plan you can send back.',
      hint: 'Include the hypothesis, the one metric, the split, the sample size or duration set in advance, and the decision rule.',
      solution: 'Hypothesis: if checkout shows the total with shipping on the first screen, purchase rate will rise, because surprise costs make people leave.\n' +
        'Metric: purchase rate of people who start checkout.\n' +
        'Split: 50/50 at random, same period, one change only.\n' +
        'Sample: about 5,000 starts per version (estimated from our base rate) = about 2 full weeks; no stopping early.\n' +
        'Decision: ship the new page if it wins with z > 1.96; otherwise keep the old one and log the result.',
      lang: 'notes'
    }
  }
});
