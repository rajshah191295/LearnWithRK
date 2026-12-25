/* Business Analysis & Requirements track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'prioritization': {
    quiz: [
      { q: 'Capacity is 40 person-days and the Musts add up to 34. What share of capacity is that?',
        o: ['34%', '60%', '85%', '118%'], a: 2,
        why: '34 ÷ 40 = 0.85, so 85%: far above the roughly 60% DSDM suggests, leaving almost no room for surprises.' },
      { q: 'Which question best tests whether an item is really a Must?',
        o: ['“Would we delay the launch without it?”', '“Does a senior person want it?”', '“Is it cheap to build?”', '“Was it in the first list?”'], a: 0,
        why: 'A Must is something the release cannot go without. If there is a workaround or the launch could go ahead without it, it is a Should or lower.' },
      { q: 'Why write down every Won’t item with a reason?',
        o: ['To blame the stakeholder later', 'Because Won’t items are cancelled forever', 'So the item is not argued again every week, and can return in a later release', 'Because DSDM bans unwritten items'], a: 2,
        why: 'Won’t means “not this time”. A recorded reason stops repeated debates and keeps the idea for later planning.' },
      { q: 'Musts are 22 days and run 20% late. Should items are 12 days, capacity 40. What happens?',
        o: ['The date is lost', 'Drop the Should items first', 'Add the Coulds to compensate', '26.4 + 12 = 38.4 days still fits: drop the Coulds first'], a: 3,
        why: '22 × 1.2 = 26.4; with 12 days of Shoulds the total is 38.4, within 40. The Coulds are the contingency and go first.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A team has 30 person-days. Items: login 3, booking 8, payment 6, reminders 4, reviews 5, loyalty points 7, admin reports 4, dark mode 2. Sort them with MoSCoW so Musts stay at or under 60% and the plan fits 30 days. Say which items are Won’t and why.',
      hint: '60% of 30 is 18. Start with what the product cannot launch without, then fill Should and Could up to 30.',
      solution: [
        '# Capacity 30 person-days · Must limit 18',
        'Must: login 3 + booking 8 + payment 6 = 17 (57%)',
        'Should: reminders 4 + admin reports 4 = 8',
        'Could: dark mode 2',
        'Planned: 17 + 8 + 2 = 27 ≤ 30 (3 days spare)',
        'Won’t (this time): reviews 5, loyalty points 7',
        '  reason: no launch value yet; revisit after',
        '  the first month of bookings'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'traceability': {
    quiz: [
      { q: 'Four requirements, but only three trace to at least one test. What is the test coverage?',
        o: ['25%', '75%', '100%', '133%'], a: 1,
        why: '3 ÷ 4 = 75%. The untested requirement (the accounting export) is exactly the kind of gap a trace matrix should reveal.' },
      { q: 'CR-07 changes the approval limit. How do you find what it affects?',
        o: ['Ask the developers to guess', 'Retest everything', 'Follow the trace links from R3 to its design items and tests', 'Read the whole specification again'], a: 2,
        why: 'Forward links go from R3 to S4 and from S4 to T4 and T5: four items to change and retest, found in minutes.' },
      { q: 'A requirement has no backward link to any business goal. What does that suggest?',
        o: ['It may not be needed: ask who wants it and why', 'It is the most important requirement', 'It must be tested twice', 'The matrix is always wrong'], a: 0,
        why: 'Every requirement should serve a goal. One without a goal may be gold-plating, or a goal is missing from the list.' },
      { q: 'What is a <b>baseline</b>?',
        o: ['The first draft of the requirements', 'The test environment', 'The cheapest option', 'An approved, versioned set of requirements that changes only through change control'], a: 3,
        why: 'Once approved, v1.0 is the reference for design, estimates and tests. Changes create a new version, such as v1.1.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Build a small trace table for a library app: goal G1 “members renew without visiting”, requirements R1 renew online, R2 block renewal if reserved, R3 send due-date reminders. Add design items and tests, then show the impact of the change “renewal period from 14 to 21 days”.',
      hint: 'One row per link: goal → requirement → design item → test. Then follow the links from the requirement the change touches.',
      solution: [
        '# Goal → requirement → design → test',
        'G1 → R1 renew online → D1 renew button → T1 renew ok',
        'G1 → R1 → D2 due-date calculation → T2 +14 days',
        'G1 → R2 block if reserved → D3 reservation check → T3',
        'G1 → R3 reminders → D4 reminder job → T4 3 days before',
        'Coverage: 3 of 3 requirements tested = 100%',
        '',
        '# Change: renewal 14 → 21 days',
        'Touches R1 → D2 → T2 (and the help text)',
        'Check D4: reminder timing uses the due date, no change',
        'Impact: 1 requirement, 1 design item, 1 test, 1 doc'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'business-rules': {
    quiz: [
      { q: 'A rule has three yes/no conditions. How many columns does the full decision table have?',
        o: ['3', '6', '8', '9'], a: 2,
        why: 'Each condition doubles the combinations: 2 × 2 × 2 = 8.' },
      { q: 'What does “–” mean in a simplified decision table?',
        o: ['The answer is unknown', 'The condition does not matter for this rule', 'The rule is switched off', 'The condition is always no'], a: 1,
        why: '“–” means either value gives the same action. A rule with two “–” cells covers 2 × 2 = 4 cases.' },
      { q: 'A ¥80,000 claim has a receipt and is within policy. Which actions apply?',
        o: ['Return to employee', 'Finance review', 'Manager approves only', 'Manager approves and director approves too'], a: 3,
        why: 'It matches rule 4: receipt yes, within policy yes, over ¥50,000 yes, so both the manager and the director approve.' },
      { q: 'The table shows a case the policy text does not answer. What should the analyst do?',
        o: ['Ask the rule owner and record the answer', 'Pick the most likely answer', 'Let the developers decide', 'Leave the case out of the system'], a: 0,
        why: 'Business rules belong to the business. Guessing hides a decision inside code where nobody will review it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A shop’s rule: “Members get 10% off. Orders over ¥10,000 get free delivery. Sale items get no member discount.” Build the decision table (conditions: member? over ¥10,000? sale item?), simplify it, and list one question for the rule owner.',
      hint: 'Three conditions give 8 columns. Discount and delivery are separate actions. Look for a column where the text is silent or unclear.',
      solution: [
        '# Conditions: member? · over ¥10,000? · sale item?',
        '# Actions: 10% off · free delivery',
        'Rule 1: member Y, sale N, amount – → 10% off',
        'Rule 2: member Y, sale Y, amount – → no discount',
        'Rule 3: member N, sale –, amount – → no discount',
        'Delivery: over ¥10,000 Y → free; N → charged',
        '(8 columns → 3 discount rules + 1 delivery rule)',
        '',
        '# Question for the owner',
        'Is “over ¥10,000” before or after the 10% discount?',
        'Mixed basket: discount only the non-sale items?'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
