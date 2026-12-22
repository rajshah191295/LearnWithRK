/* Learning How to Learn track — "Check yourself" quizzes and "What would you do?" scenarios for the Real world lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'study-plan': {
    quiz: [
      {
        q: 'Which is the best <b>goal</b> for a study plan?',
        o: [
          '“Get better at cloud computing”',
          '“Study cloud for 10 hours a week”',
          '“Score 70% on a cloud mock exam by 28 March”',
          '“Read the whole cloud textbook”'
        ],
        a: 2,
        why: 'It is specific (which test), dated (by when) and measurable (what score). Hours and pages measure effort, not results.'
      },
      {
        q: 'Why take a <b>baseline test</b> on day 0?',
        o: [
          'To feel bad and get motivated',
          'To see the size of the gap and which topics are weak',
          'Because the exam rules require it',
          'It is not useful — start with chapter 1'
        ],
        a: 1,
        why: 'The baseline shows how far you are from the goal and where to spend your time.'
      },
      {
        q: 'Three weeks in, you are <b>behind</b> your plan. What is the best move?',
        o: [
          'Skip the review days to cover more new topics',
          'Drop an optional topic, keep the reviews, and adjust next week’s plan',
          'Give up on the date',
          'Study all night before the exam'
        ],
        a: 1,
        why: 'Reviews protect what you already learned. Cutting low-value scope and re-planning keeps the goal reachable.'
      },
      {
        q: 'A topic is learned on day 1. Which review days follow the <b>spacing</b> idea best?',
        o: [
          'Days 1, 1, 1 and 1 (four times on the same day)',
          'Day 28 only, just before the exam',
          'Days 2, 4, 8 and 15 — further apart each time',
          'Every day for four weeks'
        ],
        a: 2,
        why: 'Growing gaps (+1, +3, +7, +14 days, then +30) give each review just enough forgetting to make recall effortful — and the memory stronger.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your friend Leo says: “I want to learn Python this year. I’ll study when I have time.” Help him turn this into the first week of a 4-week plan.',
      hint: 'Make the goal specific, dated and measurable. Then: baseline, weekly milestones, real time slots, a weekly template with reviews, and how he will measure progress.',
      solution: [
        '# Model answer',
        'Goal: “Solve 8 of 10 beginner exercises',
        '       without help by 30 April.”',
        'Baseline (day 0): try 10 exercises → today 3/10.',
        '',
        'Milestones (work backwards):',
        '- W4: two timed exercise sets, fix weak spots',
        '- W3: functions + files, mixed practice',
        '- W2: lists, loops, dictionaries',
        '- W1: variables, if, simple loops',
        '',
        'Time: Mon–Fri 30 min at 7:00 (in the calendar),',
        '      Sat 45 min exercise set, Sun 15 min plan.',
        'Week template: new · new · review · new · review',
        '               · test · plan',
        'Reviews: each topic again after +1, +3, +7 days',
        '         (quiz from memory, not re-reading).',
        'Measure: Saturday score vs a plan line.',
        'Behind? Cut an optional topic, keep the reviews.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'learning-at-work': {
    quiz: [
      {
        q: 'What does the <b>70-20-10</b> rule of thumb say?',
        o: [
          'Spend 70% of the week in courses',
          'Most growth comes from challenging work, then from people, then from formal courses',
          '70% of what you learn is forgotten in 20 days',
          'Only 10% of employees ever learn on the job'
        ],
        a: 1,
        why: 'About 70% from experience, 20% from other people, 10% from courses and reading. The numbers are a rough guide, not a law.'
      },
      {
        q: 'Which question is <b>not</b> part of an after-action review?',
        o: [
          'What did we expect to happen?',
          'What actually happened?',
          'Whose fault was it?',
          'What will we do differently next time?'
        ],
        a: 2,
        why: 'After-action reviews are blame-free: expected, happened, why, next time. Blame stops people sharing what really happened.'
      },
      {
        q: 'Which is the most <b>useful question</b> to ask a senior colleague?',
        o: [
          '“It doesn’t work. Can you fix it?”',
          '“Can you explain everything about the system?”',
          '“I tried X, expected Y, but saw Z. I think it’s the cache — what am I missing?”',
          'Not asking at all, to avoid looking slow'
        ],
        a: 2,
        why: 'Tried / expected / saw plus your best guess saves their time and shows where your thinking breaks — so you learn more.'
      },
      {
        q: 'Your skill is about 3 out of 10. Which task is in your <b>stretch zone</b>?',
        o: [
          'A level-2 task you have done many times',
          'A level-4 or 5 task, with someone to ask',
          'A level-9 redesign, alone, due tomorrow',
          'No tasks until you finish a course'
        ],
        a: 1,
        why: 'A little beyond your current skill, with support, is where you learn most. Far beyond is the panic zone.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You joined a new team two weeks ago. You feel slow, you are scared to ask questions, and yesterday your first release was late. Plan your next two weeks of learning on the job.',
      hint: 'Use the cycle (do, reflect, make sense, try again), an after-action review, people (shadow, pair, good questions), one stretch task, a learning log and a teach-back.',
      solution: [
        '# Model answer',
        '1. After-action review of the late release (15 min,',
        '   with my lead): expected? happened? why? next time?',
        '   → one concrete change, e.g. a release checklist.',
        '2. People: pair with a senior twice a week;',
        '   ask “how did you decide?”, not only “what?”.',
        '3. Questions: try 20 min first, then ask with',
        '   tried X · expected Y · saw Z · my guess.',
        '4. One stretch task: run the next release myself,',
        '   with the senior as backup.',
        '5. Learning log: 3 lines a day (what happened,',
        '   what I learned, what I’ll do next time);',
        '   re-read it on Friday.',
        '6. Teach back: a 10-min demo of the release',
        '   process at the end of week 2.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'learning-with-ai': {
    quiz: [
      {
        q: 'Which prompt helps you <b>learn</b> the most?',
        o: [
          '“Write my assignment on load balancers.”',
          '“Give me the answers to these 10 questions.”',
          '“Quiz me on load balancers, one question at a time, and wait for my answer.”',
          '“Summarise the chapter so I don’t have to read it.”'
        ],
        a: 2,
        why: 'Being quizzed makes you recall from memory (active recall). The others hand the thinking to the tool.'
      },
      {
        q: 'Why can copying AI answers feel productive but teach little?',
        o: [
          'Because AI answers are always wrong',
          'Reading a clear answer feels like understanding, but you never practise recalling it yourself',
          'Because typing is slower than reading',
          'It doesn’t — copying is the fastest way to learn'
        ],
        a: 1,
        why: 'This is the fluency illusion: practice looks good while the tool is open, but little sticks for a test without it.'
      },
      {
        q: 'An AI tool tells you to use <code>my_list.length()</code> in Python. What should you do?',
        o: [
          'Trust it — it sounded confident',
          'Run it or check the official docs — and find that Python uses <code>len(my_list)</code>',
          'Ask the same tool again until it agrees with itself',
          'Avoid lists'
        ],
        a: 1,
        why: 'AI can be confidently wrong. Verify with the code itself or an official source.'
      },
      {
        q: 'What is <b>safe</b> to paste into a public AI chat tool when learning?',
        o: [
          'A customer list from work, to practise data cleaning',
          'Your company’s internal passwords file',
          'A made-up example you wrote to practise the same skill',
          'A colleague’s performance review'
        ],
        a: 2,
        why: 'Use made-up or public examples. Never confidential or personal data — and follow your company and course rules.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have a SQL exam in two weeks. A friend says: “Just ask the AI for the answers to the practice questions — it’s faster.” Write how you will use an AI tool instead, step by step.',
      hint: 'Try first, then ask for explanations or a quiz, close the chat and recall, verify, and keep data and exam rules in mind.',
      solution: [
        '# Model answer',
        '1. Try each practice question on my own first.',
        '2. Stuck? Ask for a hint, not the answer:',
        '   “Give me a hint for this JOIN question.”',
        '3. After a topic: “Quiz me on GROUP BY, one',
        '   question at a time; wait for my answer.”',
        '4. Write my own explanation and ask:',
        '   “What is wrong or missing?”',
        '5. Close the chat; write the key points from',
        '   memory the next day (and +3, +7 days).',
        '6. Run every query on a test database; check',
        '   the official docs if something looks odd.',
        '7. Use made-up tables only — no work data.',
        '8. No AI during the exam, as the rules say.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
