/* Education & EdTech track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons (Hikari Learn). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'edu-who-pays': {
    quiz: [
      { q: 'In a Japanese public elementary school, who usually decides which learning platform is bought?',
        o: ['Each student\'s parents', 'The board of education', 'The platform vendor', 'Each class teacher alone'], a: 1,
        why: 'Public schools spend public money, so the board of education (often through a tender) makes the purchase. Teachers and students use the product but rarely sign the order.' },
      { q: 'In how many of the lesson\'s five segments is the payer different from the user?',
        o: ['One', 'Two', 'Five', 'Four'], a: 3,
        why: 'Only consumer apps have one person who pays, decides and uses. In public schools, juku, universities and corporate learning, someone else pays for the learner.' },
      { q: 'A juku chain wants a new practice app. Whose opinion of results matters most to keep paying customers?',
        o: ['Parents, who pay and judge by exam results', 'The education ministry', 'The app store', 'Other juku chains'], a: 0,
        why: 'Parents pay the monthly fee and choose the school, and they judge it by test scores and exam passes. The student uses the app, but the parent renews.' },
      { q: 'Why does selling to public schools often take most of a year?',
        o: ['Schools only buy hardware, never software', 'Teachers must each sign a contract', 'Budgets follow a fixed fiscal year and purchases go through procurement rules', 'Students vote on every purchase'], a: 2,
        why: 'Public budgets are set months ahead (April to March in Japan) and purchases follow procurement rules such as tenders, so a vendor that misses the window may wait a year.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are launching an English-speaking practice app. Write the payer, decider and user for two versions: one sold to families, one sold to a city\'s junior high schools. Then write one message you would give each decider.',
      hint: 'For each version, fill the three columns from the lesson. Ask what the decider must prove to someone else.',
      solution: 'Families: payer = parents, decider = parents (sometimes with the child), user = the student. Message: "15 minutes a day, visible progress toward the speaking test." Schools: payer = the city (taxpayers), decider = the board of education, user = students and English teachers. Message: "Fits the Course of Study, works on the students\' existing devices, gives teachers a class report, and stores student data under the city\'s rules."',
      lang: 'notes'
    }
  },
  'edu-value-chain': {
    quiz: [
      { q: 'A teacher gives a short quiz, sees that half the class misunderstood fractions, and re-teaches the topic the next day. What kind of assessment is this?',
        o: ['Summative', 'Standardised', 'Formative', 'Admission'], a: 2,
        why: 'Formative assessment is used during learning to adjust teaching. Summative assessment judges at the end, for a grade or a certificate.' },
      { q: 'Which link of the value chain does an LMS mainly serve?',
        o: ['Delivery', 'Standards', 'Credential', 'Content authorisation'], a: 0,
        why: 'The LMS is where courses are delivered: pages, assignments and the gradebook. Other tools (content, assessment) often plug into it.' },
      { q: 'What is Japan\'s Course of Study (学習指導要領)?',
        o: ['A private juku curriculum', 'A university entrance exam', 'A list of approved learning apps', 'The national curriculum standard for schools, revised about once a decade'], a: 3,
        why: 'The Course of Study sets what schools teach at each grade. Content that maps to it is easier for schools to adopt.' },
      { q: 'A start-up builds excellent practice exercises that do not follow the school curriculum or connect to any LMS. What is the most likely problem?',
        o: ['The exercises will be too easy', 'Teachers will find it hard to fit them into lessons, so schools will not adopt them', 'Exams will be cancelled', 'It cannot charge any money'], a: 1,
        why: 'A product sold into one link must fit the others. Without curriculum mapping and LMS integration, teachers must do extra work to use it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Pick an EdTech product you know (or imagine a vocabulary app). Place it on the six-link chain, then write one sentence for each neighbouring link explaining how it must fit.',
      hint: 'Find its main link first, then look one link left (what it depends on) and one link right (what depends on it).',
      solution: 'Example: a vocabulary app sits in "Practice and support". Left, "Content" and "Standards": its word lists must match the textbook and curriculum of each grade. Right, "Assessment": its practice should prepare for the real test format, and its results should feed back to the teacher (formative use). It should also plug into the school LMS so teachers can assign sets.',
      lang: 'notes'
    }
  },
  'edtech-revenue': {
    quiz: [
      { q: 'Hikari Learn has 20,000 monthly active learners and 5% pay ¥1,200 a month. What is its MRR?',
        o: ['¥24,000,000', '¥1,200,000', '¥14,400,000', '¥120,000'], a: 1,
        why: '20,000 × 5% = 1,000 payers; 1,000 × ¥1,200 = ¥1.2 million a month. ¥14.4 million is the ARR (× 12).' },
      { q: 'Monthly churn is 8%. About how long does an average paying learner stay?',
        o: ['8 months', '92 months', '12.5 months', '1 month'], a: 2,
        why: 'Average life ≈ 1 ÷ churn = 1 ÷ 0.08 = 12.5 months. So lifetime value is ¥1,200 × 12.5 = ¥15,000.' },
      { q: 'LTV is ¥15,000 and CAC is ¥6,000. What does an investor most likely say?',
        o: ['The ratio of 2.5× is below the common 3× target: improve retention or lower acquisition cost', 'It is excellent: anything above 1× is great', 'CAC does not matter for subscriptions', 'LTV should always be lower than CAC'], a: 0,
        why: 'At 2.5× there is little room for other costs. Many investors look for LTV of at least 3× CAC.' },
      { q: 'Why are school licences called "slow but sticky"?',
        o: ['Schools pay monthly and cancel often', 'Schools only buy in December', 'Licences are priced lower than consumer plans', 'Sales take months and must fit the budget year, but schools rarely switch once teachers use the tool'], a: 3,
        why: 'The school edition takes about 9 months to sell, but 92% renew because teachers build their lessons around the tool.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hikari Learn wants LTV ÷ CAC of 3×. Price and CAC stay the same (¥1,200 and ¥6,000). What monthly churn would it need? Then suggest two product changes that could get there.',
      hint: 'Target LTV = 3 × ¥6,000. Average life = LTV ÷ price; churn ≈ 1 ÷ life.',
      solution: 'Target LTV = ¥18,000. Life = ¥18,000 ÷ ¥1,200 = 15 months, so churn must fall to about 1 ÷ 15 ≈ 6.7% a month (from 8%). Ideas: set a goal such as an exam date and show progress toward it; weekly streaks and reminders; an annual plan with a discount so fewer people cancel after a single month; a teacher or parent report that keeps others involved.',
      lang: 'notes'
    }
  }
});
