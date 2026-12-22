/* Learning How to Learn track — "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'interleaving': {
    quiz: [
      {
        q: 'What is <b>interleaved</b> practice?',
        o: [
          'Doing all problems of one kind, then moving to the next kind',
          'Mixing different kinds of problems in one session',
          'Practising only right before a test',
          'Reading the textbook twice'
        ],
        a: 1,
        why: 'Interleaving mixes kinds (A B C B A…). Blocked practice does one kind at a time (AAA BBB CCC).'
      },
      {
        q: 'During practice, interleaved scores are often <b>lower</b> than blocked scores. Why is that not a bad sign?',
        o: [
          'Practice scores do not matter at all',
          'Lower scores mean the problems were easier',
          'The extra effort of choosing the method builds skill that shows up on later tests',
          'Interleaving only works for sport, not study'
        ],
        a: 2,
        why: 'Spotting the kind and choosing a method is effortful (a “desirable difficulty”), and that is exactly the skill a later, mixed test needs.'
      },
      {
        q: 'What is the main skill interleaving trains that blocked practice skips?',
        o: [
          'Typing speed',
          'Telling problem types apart and picking the right method',
          'Memorising answers word for word',
          'Working without breaks'
        ],
        a: 1,
        why: 'In a block you already know the method before you read the problem. Mixed practice makes you decide each time.'
      },
      {
        q: 'You meet a brand-new type of problem today. What is a sensible plan?',
        o: [
          'Never practise it in a block',
          'Only block it, forever',
          'A short block to learn the steps, then mix it with older topics',
          'Skip it until the exam'
        ],
        a: 2,
        why: 'A little blocked practice helps with a new skill; after that, mix it in with older material, especially kinds that look alike.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are studying for JLPT N3 grammar. Your book has 5 chapters, each with 20 practice sentences on one grammar point. Today you plan to do chapter 3’s 20 sentences in a row. How could you redesign this week’s practice using interleaving and variety?',
      hint: 'Which grammar points are easy to confuse? How could you shuffle them, and how could you change the way the questions look?',
      solution: '# Model answer\n- Start chapter 3 with a short block (5–6 sentences)\n- Then build a mixed set: sentences from chapters 1–3\n  shuffled, so you must spot the point first\n- Put look-alike points side by side\n  (e.g. ために vs ように)\n- Add variety: fill-in, translate, make your own sentence,\n  read it in a short article\n- Expect lower scores; check again in a week',
      lang: 'notes'
    }
  },

  'deliberate-practice': {
    quiz: [
      {
        q: 'Which is the best example of <b>deliberate practice</b>?',
        o: [
          'Playing your favourite song from start to finish ten times',
          'Practising for 3 hours while watching TV',
          'Slowing down the 4 bars you keep missing, with a metronome and a recording, until they are clean 3 times in a row',
          'Reading about famous pianists'
        ],
        a: 2,
        why: 'It targets a weak spot, has a specific goal, uses fast feedback and stays in the stretch zone.'
      },
      {
        q: 'Kai’s mistakes stay at about 14 per run after many full run-throughs. What is this called?',
        o: ['A plateau', 'A breakthrough', 'Interleaving', 'Chunking'],
        a: 0,
        why: 'Repeating what you can already do, without targeting the weak parts, often leads to a plateau.'
      },
      {
        q: 'What is the <b>stretch zone</b>?',
        o: [
          'Work so easy that you never make mistakes',
          'Work that is hard but doable with focus',
          'Work so hard that you cannot learn from it',
          'Physical warm-up before practice'
        ],
        a: 1,
        why: 'Comfort teaches little and panic overwhelms; growth happens in between.'
      },
      {
        q: 'What does research say about the “10,000-hour rule”?',
        o: [
          'Anyone becomes an expert after exactly 10,000 hours',
          'Hours do not matter at all',
          'It is a simplification: hours vary by field and person, and the quality of practice matters most',
          'It only applies to chess'
        ],
        a: 2,
        why: 'Ericsson’s work stresses how you practise (goals, focus, feedback), not just the number of hours.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You give short presentations at work every month. People say they are “OK”, but you feel stuck. Design one week of deliberate practice (20 minutes a day) to improve.',
      hint: 'Measure first: where is the weak spot? Then set a specific goal, find a source of fast feedback, and stay in the stretch zone.',
      solution: '# Model answer\n- Day 1: record a 3-minute run-through;\n  note the weakest part (e.g. a messy opening, filler words)\n- Goal: “Opening in 30 seconds, bottom line first,\n  no filler words, 3 times in a row”\n- Days 2–5: practise only the opening;\n  record each try and count filler words\n- Ask one colleague for 2 lines of feedback\n- Day 6: full run-through, compare with day 1\n- Short sessions, full focus, then stop',
      lang: 'notes'
    }
  },

  'chunking': {
    quiz: [
      {
        q: 'About how many chunks can most adults hold in working memory at once?',
        o: ['About 1', 'About 4', 'About 40', 'There is no limit'],
        a: 1,
        why: 'Modern estimates (Cowan, 2001) say about 4 chunks. Miller’s famous “7 ± 2” (1956) was an earlier estimate.'
      },
      {
        q: 'Why are the letters SUN CAT DOG RED easier to remember than S U N C A T D O G R E D?',
        o: [
          'They are shorter',
          'They are in capitals',
          'The same 12 letters become 4 meaningful chunks',
          'Words are always stored in a different part of the brain'
        ],
        a: 2,
        why: 'Meaning binds the letters into units, so 12 items become 4, which fits in working memory.'
      },
      {
        q: 'Chess masters remember real game positions much better than beginners. On <b>random</b> boards, what happens?',
        o: [
          'Masters are still far better',
          'Their advantage mostly disappears',
          'Beginners do much better than masters',
          'Nobody can remember any pieces'
        ],
        a: 1,
        why: 'Masters have stored chunks of real game patterns. Random boards have no familiar patterns, so their edge almost vanishes (Chase & Simon, 1973).'
      },
      {
        q: 'You know that 氵 means water. You meet a new kanji, 湖. What does your <b>mental model</b> let you do?',
        o: [
          'Nothing: every kanji must be learned from zero',
          'Guess it is about water (it means lake)',
          'Know its exact pronunciation for sure',
          'Skip learning radicals'
        ],
        a: 1,
        why: 'Linked chunks form a model, and a model lets you predict new cases. You still check the reading and meaning.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A friend is learning 20 new kanji this week and is trying to memorise every stroke of each one. They keep forgetting them. How would you help them use chunking?',
      hint: 'What smaller parts appear again and again? How can a story bind the parts? How can they check the chunks have stuck?',
      solution: '# Model answer\n- Find the parts (radicals) first:\n  e.g. 亻 person, 木 tree, 言 speech, 氵 water\n- Learn each kanji as parts + a short story:\n  休 = person by a tree → rest\n- Group kanji that share a part (海 泳 池 湖)\n- Learn a few at a time (3–5), not 20 at once\n- Test with active recall: cover and write from memory\n- Review the chunks on later days',
      lang: 'notes'
    }
  }
});
