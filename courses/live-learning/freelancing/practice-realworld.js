/* Freelancing & Consulting track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lesson data in realworld.js. People, companies and figures are fictional examples.
 * Japanese tax and law points are general education, not advice: check the official sources. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'japan-invoice': {
    quiz: [
      {
        q: 'A design fee of ¥300,000 plus 10% consumption tax, with 10.21% withholding on the fee. How much does the client pay into your account?',
        o: ['¥330,000', '¥299,370', '¥269,370', '¥300,000'],
        a: 1,
        why: '300,000 + 30,000 = 330,000; withholding 300,000 × 10.21% = 30,630; 330,000 − 30,630 = ¥299,370.'
      },
      {
        q: 'What does the <b>T + 13 digits</b> number on an invoice show?',
        o: [
          'Your bank account number',
          'Your My Number (personal ID)',
          'That you are a registered issuer under the qualified invoice system',
          'The client’s company registration'
        ],
        a: 2,
        why: 'Since 1 October 2023, registered issuers show this number; it affects whether the client can claim back the consumption tax.'
      },
      {
        q: 'Under the Freelance Act, a client receives your work on 10 April. Which payment date fits the 60-day rule?',
        o: ['31 May', '30 June', '31 July', 'Whenever their finance team is ready'],
        a: 0,
        why: '31 May is day 51, inside the 60-day limit. 30 June would be past it.'
      },
      {
        q: 'What happens to the tax a client withheld from your fees?',
        o: [
          'It is lost for good',
          'The client keeps it as a discount',
          'You must pay it a second time',
          'It counts toward your income tax in the final tax return'
        ],
        a: 3,
        why: 'Withholding is a prepayment. In the 確定申告 you settle the difference, and any overpayment is refunded.'
      }
    ],
    tryit: {
      task: '<b>Check an invoice.</b> You write 10 articles for a Tokyo company at ¥30,000 each (writing fees are subject to withholding). Work out the fee, the consumption tax, the withholding and the amount you will receive. Then list three things the invoice must show.',
      hint: 'Fee = 10 × ¥30,000. Tax = 10% of the fee. Withholding = 10.21% of the fee (under ¥1M). Received = fee + tax − withholding.',
      solution: '# Model answer\n- Fee: 10 × 30,000 = ¥300,000\n- Consumption tax 10%: ¥30,000 → total ¥330,000\n- Withholding 10.21% of 300,000: ¥30,630\n- Received: ¥299,370\n- Invoice shows: registration number (if registered), tax shown separately, due date\n- Check the National Tax Agency guidance for current rules',
      lang: 'notes'
    }
  },

  'client-mix': {
    quiz: [
      {
        q: 'Revenue: A ¥500k, B ¥150k, C ¥100k. What share comes from A?',
        o: ['50%', '67%', '75%', '40%'],
        a: 1,
        why: '500 ÷ 750 = 0.67. Two thirds of the income depends on one decision maker.'
      },
      {
        q: 'Costs are ¥450k a month and savings ¥1.2M. A (¥500k) stops. How long do savings last?',
        o: ['2.4 months', '12 months', '6 months', '3 months'],
        a: 2,
        why: 'Revenue drops to ¥250k, so the gap is ¥200k a month; 1,200 ÷ 200 = 6 months.'
      },
      {
        q: 'Why did Aiko turn client A into a <b>retainer</b>?',
        o: [
          'Steady, predictable income at a good rate, with less of her total time tied to one client',
          'Retainers are required by law in Japan',
          'To charge A more for the same hours',
          'So she can stop finding new clients'
        ],
        a: 0,
        why: '¥300k for 30 hours (¥10,000 an hour) is stable income, and it frees time to grow other clients.'
      },
      {
        q: 'Which monthly check best warns you about concentration risk?',
        o: [
          'Number of hours worked',
          'Number of social media followers',
          'Total revenue only',
          'Biggest client’s share of revenue'
        ],
        a: 3,
        why: 'Total revenue can look healthy while depending on one client. The share of the biggest client shows the risk.'
      }
    ],
    tryit: {
      task: '<b>Rebalance a portfolio.</b> Your clients pay ¥600k (X), ¥100k (Y) and ¥100k (Z) a month; your costs are ¥500k. Propose a 6-month plan so that no client is above 45%, and show that you could still cover costs if X stopped.',
      hint: 'Either X gets smaller, others grow, or you add new clients. Check: share = client ÷ total; stress test = total − X ≥ costs.',
      solution: '# Model answer\n- Now: 800k total, X = 75% → if X stops, 200k < 500k costs\n- Plan: X to a 350k retainer; Y to 200k, Z to 150k (follow-on work); add W at 150k via referral\n- New total: 350 + 200 + 150 + 150 = 850k; X = 41% (under 45%)\n- Stress test: 850 − 350 = 500k = costs, just covered\n- Monthly check: biggest share, pipeline, runway',
      lang: 'notes'
    }
  },

  'consulting-engagement': {
    quiz: [
      {
        q: 'Why did Aiko start with a <b>paid</b> discovery instead of a free “quick look”?',
        o: [
          'Free work is illegal in Japan',
          'It defines the problem before the big price, and shows the client is serious',
          'Discovery is always the most expensive phase',
          'So she could skip the diagnosis'
        ],
        a: 1,
        why: 'A priced first phase protects your expertise and turns an unclear problem into a clear scope for the next phases.'
      },
      {
        q: 'What is <b>根回し (nemawashi)</b> in this case?',
        o: [
          'A formal contract signing ceremony',
          'The final invoice',
          'Meeting each leader before the formal decision meeting to share findings and adjust the plan',
          'A training session for store staff'
        ],
        a: 2,
        why: 'Pre-meetings let each leader shape the plan, so the formal meeting confirms rather than debates it.'
      },
      {
        q: 'The four phases cost ¥400k, ¥900k, ¥500k and ¥200k. What is the total?',
        o: ['¥2,000,000', '¥1,800,000', '¥2,200,000', '¥1,500,000'],
        a: 0,
        why: '400 + 900 + 500 + 200 = ¥2,000k over 14 weeks.'
      },
      {
        q: 'How was the result shown to the client?',
        o: [
          'With a testimonial written by Aiko',
          'By counting the hours Aiko worked',
          'By the number of meetings held',
          'By the same weekly stock-out measure used in discovery: 9% → 4%'
        ],
        a: 3,
        why: 'Using the measure agreed at the start makes the before-and-after comparison fair and credible.'
      }
    ],
    tryit: {
      task: '<b>Plan an engagement.</b> A Nagoya factory says: “Our machines stop too often, but we don’t know why.” Outline four phases with length, fee and main output for each, plus how you will measure success.',
      hint: 'Use the lesson’s structure: paid discovery → diagnosis → implementation support → handover. Pick one number to measure from day one.',
      solution: '# Model answer\n1. Paid discovery: 2 weeks, ¥500,000 → interviews, 3 months of stop logs\n2. Diagnosis: 3 weeks, ¥1,000,000 → root causes, options, plan\n   (meet line, maintenance and quality leaders one by one before the decision meeting)\n3. Implementation support: 8 weeks, retainer ¥300,000/month → coaching the team\n4. Handover: 1 week, ¥200,000 → playbook, training\n- Measure: unplanned stop hours per week, before vs after',
      lang: 'notes'
    }
  }
});
