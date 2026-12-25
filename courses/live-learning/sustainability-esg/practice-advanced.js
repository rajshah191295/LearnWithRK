/* Environment & ESG Reporting track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'esg-climate-risk': {
    quiz: [
      { q: 'Which is a transition risk?', o: ['A typhoon floods a plant', 'Hotter summers cut crop yields', 'A river rises every spring', 'A new carbon price raises energy costs'], a: 3,
        why: 'Transition risks come from the move to a low-carbon economy: policy, carbon prices, technology and demand. The others are physical.' },
      { q: '24,000 t of Scope 1 + 2 at ¥20,000 per tonne. What is the yearly carbon cost?', o: ['¥480M', '¥48M', '¥4,800M', '¥240M'], a: 0,
        why: '24,000 × ¥20,000 = ¥480,000,000 = ¥480M.' },
      { q: 'A flood would cost ¥3,000M and has a 2% chance each year. What is the expected yearly loss?', o: ['¥6M', '¥600M', '¥60M', '¥3,000M'], a: 2,
        why: 'Expected loss = damage × probability = ¥3,000M × 0.02 = ¥60M a year.' },
      { q: 'The heat pump costs ¥400M and saves ¥50M a year. An internal carbon price adds ¥30M a year. What is the new payback?', o: ['8 years', '5 years', '13 years', '3 years'], a: 1,
        why: '¥400M ÷ (¥50M + ¥30M) = 5 years, inside the 6-year hurdle. Without the carbon price it was 8 years.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A logistics firm emits 40,000 t (Scope 1 + 2). Under an orderly scenario the carbon price is ¥15,000/t; under high warming, ¥2,000/t, but storm losses at its port depot rise from ¥20M to ¥90M a year. Compare the two scenarios.',
      hint: 'Carbon cost = tonnes × price. Add the physical loss for each scenario.',
      solution: 'Orderly: 40,000 × ¥15,000 = ¥600M carbon cost + ¥20M storms = ¥620M a year.\nHigh warming: 40,000 × ¥2,000 = ¥80M + ¥90M storms = ¥170M, and storm losses keep rising after 2030.\nActions: electrify the fleet (cuts orderly cost), protect or move the port depot (cuts physical risk). Disclose both scenarios.',
      lang: 'notes'
    }
  },
  'esg-greenwashing': {
    quiz: [
      { q: 'Why is “eco-friendly bag” a risky claim?', o: ['It is too long', 'It is vague: nobody can check what it means', 'It mentions a bag', 'Only the EU allows it'], a: 1,
        why: 'Generic claims with no specific, measurable meaning are a classic sign of greenwashing, and newer rules target them.' },
      { q: 'A bag weighs 20 g and contains 6 g of recycled plastic. What can Hoshizora claim?', o: ['30% recycled plastic by weight', '100% recyclable', 'Carbon neutral', '6% recycled'], a: 0,
        why: '6 ÷ 20 = 30% by weight. That is specific and provable, with the year and evidence.' },
      { q: 'What does limited assurance conclude?', o: ['That every number is exactly right', 'A positive opinion like a full audit', 'That nothing came to the assurer’s attention suggesting the data is wrong', 'That the company is carbon neutral'], a: 2,
        why: 'Limited assurance is a negative-form conclusion after fewer procedures. Reasonable assurance gives a positive opinion.' },
      { q: 'The assurer traces 25 records and finds 2 errors. What is the error rate and the usual next step?', o: ['2%: ignore it', '25%: stop the report', '12.5%: change assurer', '8%: fix them and test a bigger sample'], a: 3,
        why: '2 ÷ 25 = 8%. Errors lead to corrections and usually more testing until the assurer is satisfied.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rewrite these claims so they can be proven, or say why you would drop them: “Our green delivery”, “Carbon neutral since 2024”, “Plastic-free shop”.',
      hint: 'For each: what exactly changed, by how much, compared with what, for which period, and what evidence?',
      solution: '“Green delivery” → “60% of city deliveries by electric van in FY2025 (by stops)”.\n“Carbon neutral since 2024” → state own emissions, the cuts made, and that the rest is covered by named carbon credits; or drop it.\n“Plastic-free shop” → drop it unless every item and its packaging is checked; instead: “No plastic carrier bags since April 2025”.',
      lang: 'notes'
    }
  },
  'esg-ai-use-cases': {
    quiz: [
      { q: 'Plant 5 used 930 MWh in month 2; other months average about 320 MWh. What should happen?', o: ['Publish it, the model is always right', 'Delete the month', 'Flag it as an anomaly and send it back to the data owner', 'Average it with last year'], a: 2,
        why: 'About 3× normal is likely a unit or meter error. The owner confirms or corrects it before it reaches the report.' },
      { q: '4,000 documents, 3,400 high confidence. How many go to a person?', o: ['600', '340', '3,400', '0'], a: 0,
        why: '4,000 − 3,400 = 600 documents below the threshold go to human review.' },
      { q: 'A spot check finds 4 errors in 200 high-confidence values. What is the rate, and what if it rises?', o: ['20%; switch off AI', '0.5%; do nothing', '4%; publish anyway', '2%; if it rises, raise the threshold or retrain'], a: 3,
        why: '4 ÷ 200 = 2%. Testing every cycle shows when the model drifts, so controls can tighten.' },
      { q: 'Which use of generative AI is NOT acceptable?', o: ['Drafting text from approved, locked numbers', 'Producing the reported emissions figures itself', 'Extracting fields from supplier PDFs with source links', 'Suggesting categories for purchase lines'], a: 1,
        why: 'Reported numbers must come from controlled data. AI can draft, extract and classify, with people reviewing.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team wants to use a language model to answer 30 customer ESG questionnaires a year. Design the workflow in five steps, with the controls.',
      hint: 'Where does the model get its facts, who checks, and what is logged?',
      solution: '1. Load only approved, locked data and past approved answers as the model’s source.\n2. The model drafts each answer with a link to the source value.\n3. A named owner reviews every answer; numbers are checked against the platform.\n4. Low-confidence or new questions go to the expert.\n5. Log model version, sources and approver; spot-check a sample each quarter. No confidential data in unapproved tools.',
      lang: 'notes'
    }
  }
});
