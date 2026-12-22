/* Learning How to Learn track — "Check yourself" quizzes and "What would you do?" scenarios for the Advanced lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'metacognition': {
    quiz: [
      {
        q: 'You have re-read a chapter three times and it feels easy. What does that feeling tell you?',
        o: [
          'That you will remember it in the exam',
          'Only that the text is familiar — you still need to test recall',
          'That you should re-read it a fourth time',
          'That you can skip this chapter in your review'
        ],
        a: 1,
        why: 'This is the illusion of fluency: familiar text feels learned. A closed-book recall test is the honest check.'
      },
      {
        q: 'You rated an answer 5/5 “sure”, and it was wrong. What is the best next step?',
        o: [
          'Ignore it — everyone makes mistakes',
          'Lower all your future ratings by one point',
          'Treat it as a hidden gap and study that topic first',
          'Stop rating your confidence; it does not help'
        ],
        a: 2,
        why: 'Overconfident errors are the most dangerous gaps because you would never have reviewed them. Put them at the top of the list.'
      },
      {
        q: 'When is a “how well do I know this?” judgment usually most accurate?',
        o: [
          'Right after reading, while it is fresh',
          'While looking at the notes',
          'After a delay, trying to recall it from memory',
          'When a friend says you know it'
        ],
        a: 2,
        why: 'Right after reading, the material is still in short-term memory. A delayed, closed-book check reflects what you will really remember.'
      },
      {
        q: 'Your self-test shows two red topics, one amber and two green. Which plan follows the “evaluate and adjust” idea?',
        o: [
          'Equal time on all five topics, same method',
          'Most time on the red topics, with a different method such as explaining from scratch and new problems',
          'Start with green topics to build confidence, then stop',
          'Re-read all five chapters again'
        ],
        a: 1,
        why: 'Spend time where the gaps are, and change how you study them — more of the same method rarely fixes a red topic.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your certification exam is in two weeks. You have “gone through” all eight chapters once and feel fairly confident. Design a short metacognitive check for this week: how will you find out what you really know, and how will you use the result?',
      hint: 'Plan, monitor, evaluate. Rate confidence before checking, use recall rather than recognition, judge after a delay, and turn the result into a red/amber/green plan.',
      solution: [
        '# Model answer',
        'PLAN',
        '- Goal: know which of the 8 chapters are weak.',
        '- Method: closed-book quiz, 5 questions per chapter.',
        'MONITOR',
        '- Next day (not right after reading): for each question,',
        '  rate confidence 1–5 first, then answer from memory.',
        '- Check answers; mark “sure but wrong” items in red.',
        '- Per chapter: 5/5 green, 3–4 amber, 0–2 red.',
        'EVALUATE',
        '- Red chapters get most of next week’s time,',
        '  with a new method: explain from scratch + practice.',
        '- Amber: practice questions. Green: a quick quiz only.',
        '- Repeat the check at the end of the week.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'language-learning': {
    quiz: [
      {
        q: 'Which text is best for comprehensible input?',
        o: [
          'One where you know about 95% of the words',
          'One where you know about 50% — more new words to learn',
          'Any native text: difficulty doesn’t matter',
          'Only texts where you know every single word'
        ],
        a: 0,
        why: 'If you know most of the words, you can follow the meaning and pick up the few new ones from context. Too many unknown words make reading a lookup exercise.'
      },
      {
        q: 'In spaced repetition, what happens when you get a card right?',
        o: [
          'It is deleted',
          'It comes back tomorrow, as always',
          'The next review is scheduled after a longer gap',
          'It moves to the front of the queue'
        ],
        a: 2,
        why: 'Each correct recall pushes the next review further away (e.g. 1 → 3 → 7 → 16 days). A forgotten card goes back to a short gap.'
      },
      {
        q: 'What is <b>shadowing</b>?',
        o: [
          'Reading a text silently many times',
          'Speaking along with audio, slightly behind it, copying rhythm and pitch',
          'Translating each sentence into your own language',
          'Watching a show without sound'
        ],
        a: 1,
        why: 'Shadowing trains listening and pronunciation together. In Japanese it also helps with pitch, e.g. 箸 (high-low) vs 橋 (low-high).'
      },
      {
        q: 'Why learn a new word inside a short sentence rather than alone?',
        o: [
          'Sentences are shorter to review',
          'The JLPT only tests sentences',
          'Context shows meaning, grammar and usage together and gives more memory cues',
          'Single words cannot go into an SRS'
        ],
        a: 2,
        why: 'A sentence shows how the word is really used, and the extra context makes it easier to remember and to use correctly.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A colleague wants to pass JLPT N4 in six months. They study 3 hours every Sunday from a vocabulary list and nothing on other days. They keep forgetting words. Suggest a better weekly routine.',
      hint: 'Spread the time out. Think SRS (daily, reviews first), comprehensible input at their level, shadowing, and a little output with feedback. Keep the daily load small and realistic.',
      solution: [
        '# Model answer',
        'Same ~5 hours a week, spread over 7 days (~45 min/day):',
        '- SRS 15 min: reviews first, then ~10 new words,',
        '  each card with a short example sentence.',
        '- Input 15 min: graded reader or slow podcast',
        '  where they know ~95% of the words (e.g. commute).',
        '- Shadowing 10 min: one short audio line,',
        '  with the script first, then without.',
        '- Writing 5 min: 3 sentences with new grammar.',
        'Weekly: one tutor or language-partner session',
        '  to get corrections; a practice test every 4 weeks.',
        'Why: daily spaced reviews beat one long cram,',
        '  and input + output make the words usable.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'feynman-technique': {
    quiz: [
      {
        q: 'What is the main purpose of explaining a concept “as if to a 12-year-old”?',
        o: [
          'To make the explanation shorter for an exam',
          'To expose the parts you do not really understand',
          'To avoid using any numbers',
          'Because children learn faster than adults'
        ],
        a: 1,
        why: 'Plain words remove the jargon you can hide behind. Where you get stuck is exactly where your understanding has a gap.'
      },
      {
        q: 'Which of these is a sign of a gap in your explanation?',
        o: [
          'You used a short sentence',
          'You gave an everyday analogy',
          'You wrote “that’s just how it works”',
          'You added an example with real numbers'
        ],
        a: 2,
        why: 'Hand-waving phrases and words you cannot define simply mark the places to go back to the source.'
      },
      {
        q: 'After you find a gap, what should you do?',
        o: [
          'Re-read the whole book from the start',
          'Go back to the source for that specific part, then explain it again',
          'Skip it — it is probably not important',
          'Replace it with a more technical word'
        ],
        a: 1,
        why: 'Targeted study: fix just the missing piece, then try the explanation again until it flows.'
      },
      {
        q: 'Why does explaining help you learn more than re-reading?',
        o: [
          'It takes less time',
          'It is active recall plus elaboration, and making something yourself sticks better (generation effect)',
          'It lets you avoid practice questions',
          'Teachers grade explanations higher'
        ],
        a: 1,
        why: 'You pull the idea from memory, connect it to what you know, and produce it in your own words — all strong learning strategies.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> Pick a concept you use at work or study but have never had to explain (for example: “inflation”, “a database index”, “photosynthesis”). Use the four steps and write your final explanation in 4–5 short sentences.',
      hint: 'Write from memory first. Underline any jargon or “it just does” moments, look up only those, then rewrite with one analogy and one tiny example with numbers.',
      solution: [
        '# Model answer · “a database index”',
        '1. Concept: database index.',
        '2. Draft: “An index is a B-tree structure that',
        '   optimises query performance.” → gaps: B-tree, optimises.',
        '3. Back to the source: an index is a sorted list of one',
        '   column’s values, each pointing to its row.',
        '4. Simple version:',
        '   A table is like a big book. Finding one name means',
        '   reading every page. An index is like the index at the',
        '   back: names in order, each with a page number.',
        '   Example: 1,000,000 rows — without an index we check up',
        '   to 1,000,000; with a sorted index about 20 steps.',
        'Test: explain it to a non-technical friend; ask them',
        '   to explain it back.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
