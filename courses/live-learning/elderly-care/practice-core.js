/* Elderly & Nursing Care track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ec-ltci': {
    quiz: [
      { q: 'Who is the insurer in Japan’s long-term care insurance?', o: ['The national government', 'Each municipality', 'The care provider', 'The user’s employer'], a: 1,
        why: 'The state sets the rules, but each city, town or village (or a group of them) runs the insurance, collects premiums and certifies needs.' },
      { q: 'A 52-year-old breaks a leg in a fall. Can they use care insurance services?', o: ['Yes, everyone over 40 can', 'Only after age 60', 'Yes, if the family applies', 'No: Category 2 needs one of 16 specified diseases'], a: 3,
        why: 'People aged 40–64 (Category 2) qualify only when the need comes from a specified age-related disease. An accident goes through other systems.' },
      { q: 'How are care insurance benefits funded?', o: ['50% premiums, 50% taxes', '100% premiums', '90% taxes, 10% copays', 'Only by Category 1 premiums'], a: 0,
        why: 'Half comes from Category 1 and Category 2 premiums and half from national, prefectural and municipal taxes; copays come on top.' },
      { q: 'Mr. Tanaka uses 18,000 units at ¥10 per unit and pays 10%. What is his copay?', o: ['¥1,800', '¥162,000', '¥18,000', '¥54,000'], a: 2,
        why: '18,000 × ¥10 = ¥180,000; 10% of that is ¥18,000. Insurance pays the other ¥162,000. At 30% he would pay ¥54,000.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A colleague, aged 45, asks why “介護保険料” appears on her payslip when she is healthy. Explain in four short points.',
      hint: 'Think about who is insured, why people pay before they need care, and who pays half of a worker’s premium.',
      solution: '1. Everyone aged 40 and over is insured; 40–64 are Category 2 and pay through health insurance.\n2. It is social insurance: people pay while healthy so care is there when needed.\n3. Her employer pays about half of the premium.\n4. Before 65 she could use services only for one of the 16 specified diseases; from 65 for any cause, after certification.',
      lang: 'notes'
    }
  },
  'ec-certify': {
    quiz: [
      { q: 'How many basic items does the home-visit assessor check?', o: ['16', '30', '74', '100'], a: 2,
        why: 'The certification survey checks 74 basic items on moving, daily life, memory and behaviour, and medical care.' },
      { q: 'What does the first judgement produce?', o: ['An estimate of care minutes per day', 'The final care level', 'A care plan', 'The monthly copay'], a: 0,
        why: 'A computer turns the survey and doctor’s opinion into estimated care minutes; the expert committee then decides the level in the second judgement.' },
      { q: 'Mrs. Sato (Care 2, limit 19,705 units) plans 21,000 units. What happens to the extra 1,295 units?', o: ['They are refused', 'Insurance pays them at 90%', 'They move to next month', 'She pays them in full'], a: 3,
        why: 'Units above the monthly limit are not covered: 1,295 × ¥10 = ¥12,950 at full price, on top of her ¥19,705 copay.' },
      { q: 'How many care levels are there (not counting “not eligible”)?', o: ['Five', 'Seven', 'Three', 'Ten'], a: 1,
        why: 'Support 1–2 (要支援) and Care 1–5 (要介護) make seven levels.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A family asks how to prepare for their father’s certification home visit. He says “I can do everything myself”, but he falls often. Give four tips.',
      hint: 'The assessor records what he can actually do. Think about the doctor’s opinion and showing real daily life.',
      solution: '1. Be there during the visit so the assessor hears the family’s view too.\n2. Note real examples beforehand: falls, missed meals, getting lost, help with the bath.\n3. Tell the family doctor about these problems so the doctor’s opinion matches.\n4. Ask the assessor to see how he stands up and walks, not only what he says.',
      lang: 'notes'
    }
  },
  'ec-services': {
    quiz: [
      { q: 'Which facility is mainly for Care 3 and above, as a long-term home?', o: ['Health facility for the elderly (老健)', 'Day service', 'Intensive care home (特養)', 'Short stay'], a: 2,
        why: 'New residents of intensive care homes are mainly Care 3 and above. 老健 focuses on rehab to return home.' },
      { q: 'What does short stay (短期入所) mainly do?', o: ['Gives the family a rest for a few nights', 'Gives hospital treatment', 'Replaces the care plan', 'Moves the person permanently'], a: 0,
        why: 'The person stays a few nights in a facility so the family carer can rest, work or recover, and home care can continue.' },
      { q: 'What do facility residents pay themselves, on top of the care copay?', o: ['Nothing else', 'The staff wages', 'The doctor’s fees only', 'Meals and housing'], a: 3,
        why: 'Insurance pays for care; residents pay meals and rooms (with support for low incomes).' },
      { q: 'Hidamari Care’s home help: 900 visits × 390 units. How many units?', o: ['351,000', '412,500', '763,500', '39,000'], a: 0,
        why: '900 × 390 = 351,000 units. Day service adds 412,500, for 763,500 in total.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Mr. Tanaka (82, Care 2) lives with his working daughter. He is lonely and finds bathing hard; she is tired. Suggest a mix of services and say why.',
      hint: 'Match each problem to a service type: at home, day or short stay. Keep the monthly limit in mind.',
      solution: '1. Day service two or three days a week: a safe bath, lunch, exercise and friends.\n2. Home help on one or two other days for personal care.\n3. Short stay a few nights a month so the daughter can rest.\n4. Rent a handrail or shower chair for the home.\nThe care manager checks the total stays within the Care 2 limit.',
      lang: 'notes'
    }
  }
});
