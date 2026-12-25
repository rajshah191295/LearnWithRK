/* Interview Prep track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lesson data. People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'problem-patterns': {
    quiz: [
      { q: '“Find the fewest train changes between two stations.” Which pattern fits?',
        o: ['Sliding window', 'Heap', 'BFS on a graph', 'Two pointers'], a: 2,
        why: 'Stations are nodes and lines are edges; BFS explores level by level, so it finds the fewest steps.' },
      { q: 'With n = 100,000, about how long would 10,000,000,000 simple steps take at roughly 10^8 steps per second?',
        o: ['About 0.1 s', 'About 1 s', 'About 100 s', 'About 10,000 s'], a: 2,
        why: '10^10 ÷ 10^8 = 100 seconds: far too slow, so an O(n²) idea needs improving.' },
      { q: 'Which clue points most clearly to a <b>heap</b>?',
        o: ['“The 10 most active users out of millions”', '“Has this ID appeared before?”', '“The list is sorted”', '“The longest run of days”'], a: 0,
        why: 'Top-k: keep a small heap of size k, O(n log k), instead of sorting everything.' },
      { q: 'Prices are sorted and you need two that add up to a target. Why might two pointers beat a hash map?',
        o: ['It is always faster in Big-O', 'Same O(n) time, but O(1) extra memory', 'Hash maps cannot store numbers', 'Two pointers work on unsorted data too'], a: 1,
        why: 'Both are O(n) time here, but two pointers use the sorted order and need no extra memory.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Name the pattern for each clue and say why in one line: (1) “Is there a group of anagrams?”, (2) “Longest substring with no repeated letter”, (3) “Smallest 5 delivery times”.',
      hint: 'Grouping and “seen”, a moving range, and top-k.',
      solution: '1. Hash map: key = the sorted letters, value = the words; same key means same group.\n2. Sliding window: grow the right edge, move the left edge when a letter repeats.\n3. Heap: keep a heap of size 5, O(n log 5).',
      lang: 'notes',
      checks: [
        { has: /hash|ハッシュ/i, msg: 'Clue 1 is a hash map (grouping).' },
        { has: /window|ウィンドウ/i, msg: 'Clue 2 is a sliding window.' },
        { has: /heap|ヒープ/i, msg: 'Clue 3 is a heap (top-k).' }
      ]
    }
  },
  'system-design-frame': {
    quiz: [
      { q: 'TinyHop gets 100M new links a month. About how many writes per second is that?',
        o: ['About 4', 'About 39', 'About 390', 'About 3,858'], a: 1,
        why: '100,000,000 ÷ 2,592,000 seconds in 30 days ≈ 38.6, so about 39 writes per second.' },
      { q: 'What should come <b>first</b> in a system design round?',
        o: ['Choosing a database brand', 'Drawing the full architecture', 'Requirements: features, scale and limits', 'The deep dive'], a: 2,
        why: 'Without requirements and scale you cannot judge any later choice.' },
      { q: 'With 100 reads per write, what does that tell you about the design?',
        o: ['Reads drive it: a cache in front makes sense', 'Writes drive it: add a queue first', 'Nothing useful', 'Use a relational database with many joins'], a: 0,
        why: 'About 3,858 reads/s vs 39 writes/s: spend the effort on the read path.' },
      { q: 'Why is a 7-character code from 62 symbols enough for TinyHop?',
        o: ['62^7 ≈ 3.5 trillion, far more than 6 billion links in 5 years', 'It is exactly 6 billion', 'Codes can be reused every day', 'Seven is the maximum URL length'], a: 0,
        why: '62^7 = 3,521,614,606,208, hundreds of times the 6 billion links needed.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> “Design a photo-sharing feed for 10M daily users.” Write your requirements questions and one rough estimate before drawing any boxes.',
      hint: 'Ask what users do, how often, and what matters most; then estimate requests per second (a day has 86,400 s).',
      solution: 'Requirements: Upload and view photos? Follow other users? How fast must the feed load? Out of scope: comments, ads.\nEstimate: if each user opens the feed 10 times a day, 10M × 10 = 100M reads a day ÷ 86,400 ≈ 1,160 reads/s on average, more at peak.\nSo reads dominate: plan a cache and a CDN for images.',
      lang: 'notes',
      checks: [
        { has: /\?/, msg: 'Write at least one requirements question.' },
        { has: /86,?400|per second|\/s/i, msg: 'Turn a daily number into a per-second estimate.' },
        { has: /cache|CDN/i, msg: 'Say what the numbers mean for the design.' }
      ]
    }
  },
  'story-bank': {
    quiz: [
      { q: 'Ren’s first five stories gave column counts 2, 2, 2, 1, 4. Which theme was the gap?',
        o: ['Conflict', 'Failure', 'Unclear goals', 'Impact'], a: 2,
        why: '“Unclear” had only one story, below the goal of two per theme.' },
      { q: 'Why aim for at least <b>two stories per theme</b>?',
        o: ['So you can avoid repeating a story when two questions look alike', 'Because interviewers count them', 'Two is the legal minimum', 'So answers can be shorter'], a: 0,
        why: 'Loops often ask related questions; a second story keeps answers fresh and believable.' },
      { q: 'What makes a good story <b>headline</b>?',
        o: ['A long description of the project', 'One line with the result and a number', 'The company name only', 'A quote from your manager'], a: 1,
        why: 'Say the headline first so the listener knows where the story goes, then tell it with STAR.' },
      { q: 'One story covers failure, unclear goals and impact. Is that a problem?',
        o: ['Yes: one story, one theme', 'No: one rich story can answer several questions', 'Yes: it must be split into three stories', 'Only for senior roles'], a: 1,
        why: 'Rich stories are reusable; stress a different part depending on the question.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> List four of your own work stories (or invented ones) and mark which of the five themes each covers: conflict, failure, leading, unclear goals, impact. Name your biggest gap.',
      hint: 'A simple table or one line per story is enough; then count each theme.',
      solution: '1. Release rollback: failure, impact\n2. Debate on API design: conflict, leading\n3. New dashboard with no clear owner: unclear goals, leading\n4. Cut cloud costs: impact\nCounts: conflict 1, failure 1, leading 2, unclear 1, impact 2. Gap: conflict, failure and unclear goals; next I will add a second conflict story.',
      lang: 'notes',
      checks: [
        { has: /conflict|対立/i, msg: 'Map at least one story to conflict.' },
        { has: /impact|成果/i, msg: 'Include the impact theme.' },
        { has: /gap|不足/i, msg: 'Name your biggest gap.' }
      ]
    }
  }
});
