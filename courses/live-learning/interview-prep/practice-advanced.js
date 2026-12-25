/* Interview Prep track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lesson data. People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'scaling-design': {
    quiz: [
      { q: 'TinyHop sends 3,858 reads/s and the cache answers 80%. How many reads/s reach the database?',
        o: ['About 3,086', 'About 772', 'About 386', 'About 2,000'], a: 1,
        why: '20% miss the cache: 3,858 × 0.2 ≈ 772 reads per second.' },
      { q: 'Why can you simply add more app servers?',
        o: ['They are free', 'They are stateless, so any copy can serve any request', 'The database copies them', 'Load balancers store the data'], a: 1,
        why: 'Stateless servers keep no user data between requests, so you scale them out behind a load balancer.' },
      { q: 'At 3× peak, the database gets about 2,315 reads/s against 2,000 capacity. What did the lesson add?',
        o: ['A second cache', 'Sharding', 'A read replica, doubling read capacity to 4,000', 'A bigger browser'], a: 2,
        why: 'A replica serves reads; writes are only about 39/s, so sharding is not needed yet.' },
      { q: 'What is a real cost of the cache?',
        o: ['A deleted link may still be served until the entry expires', 'It makes writes slower than the database', 'It cannot store strings', 'None: caches are free'], a: 0,
        why: 'Caches need an expiry or invalidation rule; say this trade-off out loud.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A fictional news site serves 6,000 reads/s; one database node handles 2,500. Propose the next two moves, with the numbers that justify them and one cost of each.',
      hint: 'Try a cache hit ratio first and compute what still reaches the database.',
      solution: 'Move 1: a cache with about 70% hits → 6,000 × 0.3 = 1,800 reads/s reach the DB, under 2,500. Cost: stale articles after an edit, so set a short expiry and clear the key on edit.\nMove 2 (for peaks, e.g. 2× = 3,600 to the DB): add a read replica → 5,000 capacity. Cost: replica lag of a moment after an edit.',
      lang: 'notes',
      checks: [
        { has: /cache|キャッシュ/i, msg: 'Propose a cache.' },
        { has: /replica|レプリカ/i, msg: 'Propose a read replica (or explain why not).' },
        { has: /\d+\s*(reads|\/s)/i, msg: 'Back each move with a number.' },
        { has: /stale|lag|cost|コスト/i, msg: 'Name a cost.' }
      ]
    }
  },
  'hard-questions': {
    quiz: [
      { q: 'Which answer to “What is your biggest weakness?” is strongest?',
        o: ['“I am a perfectionist.”', '“I have no weaknesses.”', '“I used to over-explain in meetings; I now prepare a 3-point summary, and my manager says updates are clearer.”', '“I cannot write code.” (for a developer role)'], a: 2,
        why: 'Real, not central to the job, with concrete steps and visible progress.' },
      { q: 'How should a conflict story be framed?',
        o: ['As a disagreement about the work, with listening and data', 'As proof the other person was wrong', 'As something you avoided', 'As a story about a friend'], a: 0,
        why: 'They test whether you can disagree and still work well together.' },
      { q: 'Why might the same story sound “senior” in one telling and “junior” in another?',
        o: ['The length changes', 'The scope changes: fixing one script vs changing how 3 teams release', 'Senior people use more jargon', 'It cannot: stories have one level'], a: 1,
        why: 'Interviewers judge level by the width of your impact and decisions.' },
      { q: 'Asked “Why are you leaving?”, what is the best direction?',
        o: ['Explain what you dislike about your boss', 'Talk about what you want to learn or build next', 'Refuse to answer', 'Say the salary is the only reason'], a: 1,
        why: 'Move toward something; never criticise your current employer.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a 4-line answer to “Tell me about a failure”, ending with what you changed afterwards.',
      hint: 'Own the miss in one line; spend most of it on the fix; end with the lasting change.',
      solution: 'Miss: I estimated a data migration at one week; it took three, and a report was late for the sales team.\nOwn it: I had not tested with full-size data.\nFix: I told the team early, split the work, and ran the migration in batches over two weekends.\nChange: I now run a test on a full-size copy before any estimate, and my last two estimates were within 10%.',
      lang: 'notes',
      checks: [
        { has: /\bI\b|私/, msg: 'Use “I” to own your part.' },
        { has: /now|changed|since then|learned|今は|変え|学/i, msg: 'End with what you changed or learned.' }
      ]
    }
  },
  'when-stuck': {
    quiz: [
      { q: 'Kenji scored 3, 3, 4, 3. With the example rubric (average 3 or more = hire), what is the verdict?',
        o: ['No hire: he got stuck', 'Hire: average 3.25', 'Hire: average 4', 'No hire: average 2'], a: 1,
        why: '(3 + 3 + 4 + 3) ÷ 4 = 3.25, above the bar, even though he got stuck.' },
      { q: 'Which is the best <b>specific question</b> when stuck?',
        o: ['“What should I do?”', '“Is this right?”', '“Can I assume the list fits in memory?”', '“Can we skip this?”'], a: 2,
        why: 'A narrow question shows what you understood and invites a useful nudge.' },
      { q: 'Why did Mai score low on communication?',
        o: ['She talked too much', 'She was silent for 17 minutes, so her thinking was invisible', 'She asked a question', 'She used a brute force'], a: 1,
        why: 'Silence gives the interviewer nothing to score and no chance to help.' },
      { q: 'The interviewer offers a hint. What is the best response?',
        o: ['Refuse, to look independent', 'Accept, say it back in your own words, and build on it', 'Ignore it and continue', 'Ask for the full answer'], a: 1,
        why: 'Taking a hint well is a positive signal; it shows you can work with others.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are 20 minutes into a problem and your idea fails on a test case. Write what you would say out loud in the next minute.',
      hint: 'Say where you are stuck, go back to a small example or the brute force, and ask one narrow question.',
      solution: '“My idea fails when the list has duplicates, because I overwrite the earlier position. Let me go back to a small example, [5, 5] with target 10, to see what I need. If that takes too long I will write the O(n²) version first so we have a working answer. Quick question: should duplicates count as two different orders?”',
      lang: 'notes',
      checks: [
        { has: /stuck|fails|because|失敗|行き詰|ので/i, msg: 'Say where and why you are stuck.' },
        { has: /example|brute|O\(n²\)|O\(n\^2\)|例|総当たり/i, msg: 'Use a recovery move: a small example or the brute force.' },
        { has: /\?/, msg: 'Ask one specific question.' }
      ]
    }
  }
});
