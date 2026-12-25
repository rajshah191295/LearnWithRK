/* Startup Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sb-problem-first': {
    quiz: [
      { q: 'Problem A happens once a month with pain 2. Problem B happens 20 times a month with pain 4. Using frequency × pain, how much stronger is B?',
        o: ['2 times', '10 times', '40 times', '80 times'], a: 2,
        why: 'A scores 1 × 2 = 2 and B scores 20 × 4 = 80. 80 ÷ 2 = 40. Taking 80 as the answer forgets to divide by A’s score.' },
      { q: 'Which is the best <b>proof</b> that a problem is real?',
        o: ['Friends say the idea is clever', 'People already spend time or money on a workaround', 'A big company has a similar product', 'The technology is new'], a: 1,
        why: 'A workaround (extra staff, spreadsheets) shows people already pay for the pain. Praise and trends are not proof.' },
      { q: 'Aya starts with “an AI hobby planner”. What is the main risk?',
        o: ['AI is too expensive to use', 'Hobbies are not a legal business', 'Nobody may have a strong, frequent problem it solves', 'The app will be too small'], a: 2,
        why: 'Starting from a solution skips the question of who has the problem and how often. That is why she lists problems first.' },
      { q: 'Which is a complete <b>problem statement</b>?',
        o: ['Clinic front-desk staff struggle to enter paper intake forms because their system cannot read paper, which costs 40 h a month',
          'We build an AI form reader for clinics',
          'Clinics are old-fashioned',
          'Our app saves time for everybody'], a: 0,
        why: 'It names who, what, why and the cost. The others describe a solution, an opinion or no one in particular.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> List three problems you see at work or in daily life. Score each one: times a month × pain (1–5), and write the workaround people use today. Which one would you test first?',
      hint: 'Count how often it really happens in a month, not how annoying it feels today. A workaround that costs hours or money is a strong sign.',
      solution: 'Example: (1) Re-typing meeting notes into a task tool: 12 a month × 3 = 36, workaround copy-paste. (2) Finding a meeting room: 8 × 2 = 16, workaround asking in chat. (3) Monthly expense report: 1 × 4 = 4, workaround a spreadsheet. Test (1) first: highest score, and people already spend time on it every week.',
      lang: 'notes'
    }
  },
  'sb-customer-segments': {
    quiz: [
      { q: 'Why is “every small business” a weak customer segment?',
        o: ['It is too small a market', 'They share no single pain, message or channel', 'Small businesses never buy software', 'It is illegal to target them'], a: 1,
        why: 'A segment needs the same job, the same pain and one way to reach them. “Everyone” has none of these in common.' },
      { q: 'Which clinic is most likely an <b>early adopter</b>?',
        o: ['One that has no forms', 'One that likes new gadgets but has no problem', 'One that tried an Excel macro to stop re-typing forms', 'One that just signed a 5-year contract with a rival'], a: 2,
        why: 'Early adopters have the problem, know it and have already tried to fix it. The Excel macro is that proof.' },
      { q: 'In a clinic, the director approves the purchase. Which role is that?',
        o: ['User', 'Payer', 'Champion', 'Buyer (decision maker)'], a: 3,
        why: 'The buyer decides. The front-desk staff are users, and the payer is the budget the money comes from.' },
      { q: 'Aya narrowed 48 → 16 → 9 → 4. What is the 4 called in her plan?',
        o: ['The beachhead she wins first', 'Her TAM', 'Her competitors', 'Her investors'], a: 0,
        why: 'She wins the 4 early adopters first, then the 9 on paper, then all 16 clinics: a beachhead strategy.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Pick a product idea. Narrow the customer in three steps (industry → same pain → already tried a fix) and name the user, buyer and payer.',
      hint: 'Each step should remove people who do not feel the pain or cannot be reached through one channel.',
      solution: 'Idea: shift-swap app. All restaurants → chain restaurants with 10+ part-timers → managers who already run swaps in a group chat. User: part-time staff. Buyer: store manager or area manager. Payer: the store’s operating budget. Beachhead: 5 stores of one chain that already complain about chat chaos.',
      lang: 'notes'
    }
  },
  'sb-market-size': {
    quiz: [
      { q: 'SAM is 12,000 clinics. Aya expects to win 5% in 3 years at ¥120,000 a year each. What is the SOM in revenue?',
        o: ['¥7.2M', '¥72M', '¥720M', '¥1.44B'], a: 1,
        why: '5% of 12,000 = 600 clinics; 600 × ¥120,000 = ¥72M a year. ¥1.44B is the whole SAM.' },
      { q: 'What does SAM mean?',
        o: ['Everyone who might have the problem', 'The part of the market your product and channels can serve today', 'Your sales for next month', 'The market share of your biggest rival'], a: 1,
        why: 'SAM is the serviceable part of TAM: the region, systems and channels you can actually reach now.' },
      { q: 'Why is “the market is ¥10 trillion, we only need 1%” weak?',
        o: ['1% is too small to matter', 'Trillions are hard to write', 'Nobody can check where the 1% comes from', 'Investors only like small markets'], a: 2,
        why: 'Top-down shares are guesses. Bottom-up sizing (customers × price × share) can be checked number by number.' },
      { q: '600 clinics must be won in 36 months. About how many new clinics a month is that?',
        o: ['6', '12', '36', '17'], a: 3,
        why: '600 ÷ 36 ≈ 16.7, so about 17 a month. This sanity check asks if the sales team can really do it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Size a market bottom-up for an idea of your own. Write TAM, SAM and SOM as customers × price, and one sanity check.',
      hint: 'Use a yearly price for all three. Then divide the SOM customers by the months you have to win them.',
      solution: 'Example (fictional figures): language-school booking tool. TAM: 8,000 schools × ¥60,000 = ¥480M. SAM: 2,000 schools in big cities with online booking = ¥120M. SOM: 10% in 3 years = 200 schools = ¥12M a year. Check: 200 ÷ 36 ≈ 6 schools a month, which one salesperson can try.',
      lang: 'notes'
    }
  },
  'sb-mvp': {
    quiz: [
      { q: 'What is an MVP?',
        o: ['A cheaper version of the final product', 'The smallest experiment that tests the riskiest assumption', 'The most valuable feature list', 'A product with no bugs'], a: 1,
        why: 'An MVP is about learning. It can be a page, a manual service or a fake front end, as long as it tests the key assumption.' },
      { q: 'Aya types the forms herself for three clinics. Which MVP type is this?',
        o: ['Landing page', 'Wizard of Oz', 'Concierge', 'Beta app'], a: 2,
        why: 'In a concierge MVP you openly do the service by hand. In Wizard of Oz the customer believes it is automatic.' },
      { q: 'A full build takes 26 weeks and an MVP test takes 2 weeks. How many tests fit in the same time?',
        o: ['13', '2', '24', '52'], a: 0,
        why: '26 ÷ 2 = 13 build–measure–learn loops instead of one big bet.' },
      { q: 'Which result best supports “clinics will pay”?',
        o: ['300 page views', '20 people say “great idea”', '2 of 3 clinics paid ¥10,000 for the month', 'A competitor raised money'], a: 2,
        why: 'Payment is behaviour that costs the customer something. Views and praise are cheap signals.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> For an idea of your own, write the riskiest assumption and design an MVP you could run in two weeks. Say what you will measure and what result means “go on”.',
      hint: 'Ask: if this belief is wrong, does the rest matter? Then pick the cheapest test of only that belief.',
      solution: 'Idea: meal kits for night-shift nurses. Riskiest assumption: nurses will pay ¥1,500 a meal. MVP: concierge, cook and deliver 20 meals to one hospital for 2 weeks with payment by app. Measure: share who pay for a second order. Go on if 30% or more reorder.',
      lang: 'notes'
    }
  }
});
