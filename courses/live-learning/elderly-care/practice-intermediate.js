/* Elderly & Nursing Care track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ec-care-plan': {
    quiz: [
      { q: 'How much does a user pay for care planning by a care manager (as of 2026)?', o: ['10% of the plan', 'Nothing: insurance pays in full', 'A fixed ¥1,000', 'The same as day service'], a: 1,
        why: 'Care planning has no copay, so everyone can get a plan and services are chosen for the user.' },
      { q: 'Mrs. Sato’s plan uses 17,080 of her 19,705 units. Why leave 2,625 free?', o: ['The law requires 10% free', 'It lowers the premium', 'Room for extra visits after a fall or illness', 'Providers ask for it'], a: 2,
        why: 'Headroom keeps extra visits within the limit, so they do not become full-price costs for her.' },
      { q: 'Which document tells the federation how many units each provider may claim?', o: ['The service-use table (提供票)', 'The care record', 'The doctor’s opinion', 'The benefit-management form (給付管理票)'], a: 3,
        why: 'The care manager sends the benefit-management form to the federation; providers get the service-use table.' },
      { q: 'Who makes the plan for someone certified Support 1 or 2?', o: ['The community support center', 'The family doctor', 'The day service', 'The prefecture'], a: 0,
        why: 'Support-level plans come from the community support center (地域包括支援センター).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write two goals and a weekly timetable for Mrs. Sato (Care 2), who wants to bathe safely and see friends, and whose daughter works on weekdays.',
      hint: 'Write goals as outcomes, not services. Then choose services that serve each goal and stay under 19,705 units.',
      solution: 'Goals:\n- Long term: keep living at home with her daughter.\n- Short term: bathe safely twice a week; meet friends three times a week.\nWeek:\n- Mon / Wed / Fri: day service (bath, lunch, friends).\n- Tue / Thu: home help for personal care.\n- Weekly home nursing visit for medicine.\n- Bed rental.\nTotal about 17,000 units, leaving room under the limit.',
      lang: 'notes'
    }
  },
  'ec-claims': {
    quiz: [
      { q: 'Hidamari claims 160,000 units at ¥10.27 per unit. What is the yen total?', o: ['¥1,600,000', '¥1,643,200', '¥1,478,880', '¥164,320'], a: 1,
        why: '160,000 × 10.27 = ¥1,643,200 (rounded down). Users pay ¥164,320 in copays; ¥1,478,880 is claimed.' },
      { q: 'By when are last month’s claims sent to the federation?', o: ['The 25th', 'The last day of the month', 'The 10th', 'Any time in the year'], a: 2,
        why: 'Claims go to the prefecture’s federation (国保連) by the 10th; payment comes about two months after the service.' },
      { q: 'Why was User B’s line returned?', o: ['The claim (9 days) did not match the plan (8 days)', 'The copay was too high', 'The unit price was wrong', 'User B moved city'], a: 0,
        why: 'The federation compares home-service claims with the care manager’s form; a mismatch is returned (返戻).' },
      { q: 'How often are care fees normally revised?', o: ['Every year', 'Every five years', 'Only when the law changes', 'Every three years'], a: 3,
        why: 'Normally every three years (2021, 2024, next 2027), together with the cities’ premium plans.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A day service has 5% of claims returned each month. List four likely causes and one fix for each.',
      hint: 'Most returns are mismatches between the record, the plan and the claim.',
      solution: '1. Extra visits not added to the plan → call the care manager the same day and update the service-use table.\n2. Wrong care level or expired certification → check every user’s level and dates before the month starts.\n3. Typing errors → record once on tablets; no copying.\n4. Add-ons without proof → checklist of conditions per add-on, checked before claiming.',
      lang: 'notes'
    }
  },
  'ec-systems': {
    quiz: [
      { q: 'Day service: 30 places, 22 days, 561 user-days used. What is occupancy?', o: ['56.1%', '85.0%', '73.3%', '93.5%'], a: 1,
        why: '561 ÷ (30 × 22) = 561 ÷ 660 = 85.0%.' },
      { q: 'What does the care-plan data link (2023) replace?', o: ['Monthly claims', 'The certification visit', 'Faxing plans and actuals between offices', 'Staff rotas'], a: 2,
        why: 'Care managers and providers exchange plans and actual services as data instead of by fax.' },
      { q: 'What is LIFE?', o: ['A national quality database with feedback', 'A care robot', 'The claims federation', 'An insurance company'], a: 0,
        why: 'Providers submit assessment data to LIFE and receive feedback; some add-ons require it.' },
      { q: 'Why should staff record each service only once?', o: ['To save paper', 'Because the law limits records', 'To hide mistakes', 'Copying causes errors and overtime; one record feeds the claim, plan and quality data'], a: 3,
        why: 'Duplicate typing is where mismatches and overtime come from; one record can feed billing, LIFE and the care manager.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Design a one-page monthly KPI sheet for a care provider that runs home help and a day service. Give 5 KPIs with formulas.',
      hint: 'Cover revenue, people, data quality and safety.',
      solution: '1. Day-service occupancy = used user-days ÷ capacity days.\n2. Visits per helper per day = visits ÷ helper days.\n3. Staff turnover = leavers ÷ average staff.\n4. Returned-claim rate = returned lines ÷ claim lines.\n5. Incident rate = incidents ÷ user-days × 1,000.\nShow each against last month and a target.',
      lang: 'notes'
    }
  }
});
