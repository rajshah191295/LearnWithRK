/* User Research track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons' data. People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'synthesis': {
    quiz: [
      { q: 'The price group had 4 notes, but 3 came from P3. How many people raised price?',
        o: ['4 of 8', '3 of 8', '2 of 8', '1 of 8'], a: 2,
        why: 'P3 and P6: 2 of 8 people. Counting notes would have made one talkative person look like a trend.' },
      { q: 'Which is a real <b>insight</b>, not just a fact?',
        o: ['P2 checks the fridge at 6 pm', 'Users mentioned dinner', '6 of 8 choose dinner after 5 pm because plans change daily, so we should help with tonight, not the week', 'Price'], a: 2,
        why: 'An insight says what you saw, why it happens and what it means for the product.' },
      { q: 'In affinity mapping, where do the groups come from?',
        o: ['From the notes themselves, bottom-up', 'From the product roadmap', 'From the manager’s list of topics', 'From last year’s report'], a: 0,
        why: 'Groups emerge from the observations. Fixed categories in advance tend to confirm what you already think.' },
      { q: 'Why link each insight to its notes and quotes?',
        o: ['To make the report longer', 'So anyone can check the evidence and reuse it later', 'Because the law requires it', 'To show how hard the team worked'], a: 1,
        why: 'Traceable evidence builds trust in the finding and lets a research repository be searched later.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> From six interviews about a bike-sharing app you have these notes: “P1: couldn’t find a bike near the station”, “P2: app showed bikes that weren’t there”, “P3: gave up and took a taxi”, “P4: likes the price”, “P5: map was wrong twice”, “P2: reported a missing bike, no reply”. Group them, count people, and write one insight.',
      hint: 'Look for the pattern most people share. Count unique P numbers, then write what + why + so what.',
      solution: 'Group “bike not where the map says”: P1, P2 (two notes), P3, P5 = 4 of 6 people. Group “price”: P4 = 1 of 6.\nInsight: 4 of 6 people could not find a bike the map showed (what), because availability data is out of date (why), so fixing live availability matters more than new features or price changes (so what).',
      lang: 'notes'
    }
  },
  'bias-ethics': {
    quiz: [
      { q: 'All 8 participants were power users. What is the main risk?',
        o: ['Confirmation bias', 'Sampling bias: you miss what confuses new or lapsed users', 'Non-response bias in a survey', 'No risk: power users know the most'], a: 1,
        why: 'The sample differs from the users you care about. Mix new, regular and lapsed users.' },
      { q: 'The lead noted 9 points for the plan and 1 against; a second reader found 6 against. What happened?',
        o: ['The second reader made mistakes', 'Confirmation bias in the first reading', 'Sampling bias', 'The participants changed their minds'], a: 1,
        why: 'People notice evidence that supports what they believe. A second reader and pre-written “what would prove us wrong” help.' },
      { q: 'Which is the best way to store session data?',
        o: ['Real names in the notes, video kept forever', 'P-codes in the notes, only needed details, raw video deleted on a set date', 'Everything posted in an open team chat', 'No notes at all'], a: 1,
        why: 'Data minimisation and pseudonymisation protect participants and reduce risk if data leaks.' },
      { q: 'A participant wants to stop halfway. What do you do?',
        o: ['Ask them to finish so the data is complete', 'Stop, thank them, and still give the thank-you payment', 'Stop, but withhold the payment', 'Continue with shorter questions'], a: 1,
        why: 'Consent includes the right to stop at any time without pressure. Common good practice is to give the payment anyway.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a short consent script (4–5 sentences) for a recorded 45-minute remote interview, and a one-line data plan.',
      hint: 'Cover why, what is recorded, who sees it, the right to stop, and when the recording is deleted.',
      solution: '“Thank you for joining. We want to learn how you plan family dinners so we can improve our app. With your OK, we will record the screen and audio; only our research team will watch it. You can skip any question or stop at any time, and you will still receive the thank-you gift. Is it OK to start recording?”\nData plan: notes use P-codes; recordings in the restricted research folder; raw video deleted after 90 days.',
      lang: 'notes'
    }
  },
  'mixed-methods': {
    quiz: [
      { q: 'At which step is the biggest drop in the funnel 10,000 → 8,200 → 4,100 → 3,690 → 3,410?',
        o: ['Email (−18%)', 'Address (−50%)', 'Payment (−10%)', 'Finish (−8%)'], a: 1,
        why: '4,100 ÷ 8,200 = 0.5, so half of the people who reach the address step leave there.' },
      { q: 'What can analytics alone <b>not</b> tell you here?',
        o: ['Where people leave', 'How many finish', 'Why people leave at the address step', 'The finish rate'], a: 2,
        why: 'Analytics shows where and how many; sessions with real people show why.' },
      { q: 'Why did 4 of 6 people get stuck at the postcode?',
        o: ['The page was slow', 'They typed full-width digits and the form refused them', 'They did not know their postcode', 'The button was hidden'], a: 1,
        why: 'Japanese input often produces full-width digits. The fix: accept both widths and fill in the address from the postcode.' },
      { q: 'What is the role of the A/B test at the end?',
        o: ['To find where people drop', 'To learn why people drop', 'To check that the fix really improves the finish rate', 'To recruit participants'], a: 2,
        why: 'The test measures the effect of the change (34.1% → 41.0%) with enough users to trust the difference.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A food-delivery app’s dashboard shows that reorders fell from 40% to 31% last month. Plan a mixed-methods study: what you check first, what you do next, and how you confirm a fix.',
      hint: 'Where (analytics segments) → why (talk to or watch affected users) → did it work (experiment or before/after).',
      solution: '1. Analytics: split the drop by city, device, app version and restaurant to find where it is concentrated (e.g. the new Android version).\n2. Qualitative: 5–6 short interviews or session reviews with affected customers who stopped reordering; look for a shared cause.\n3. Fix and confirm: A/B test or staged rollout of the fix, measuring reorder rate, with a sample size chosen in advance.',
      lang: 'notes'
    }
  }
});
