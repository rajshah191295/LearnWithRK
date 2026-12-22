/* Learning How to Learn track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons: forgetting curve, active recall, spaced repetition, interleaving, deliberate practice,
 * chunking, metacognition, language learning, Feynman technique, study plan, learning on the job, learning with AI. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'How memory works',
      rows: [
        ['Forgetting curve', 'Ebbinghaus (1885): about 58% left after 20 min, 44% after 1 hour, 34% after 1 day, about 21% after a month — steep at first, then flat'],
        ['Reviews reset it', 'Each review makes the next drop gentler; meaning and sleep slow forgetting too'],
        ['Encode → store → retrieve', 'Understanding helps you store it; practising retrieval is what keeps it usable'],
        ['Normal, not failure', 'Forgetting is normal — plan reviews before you forget, not after']
      ]
    },
    {
      h: 'Recall and spacing',
      rows: [
        ['Active recall', 'Close the book and pull it from memory: flashcards, self-quizzes, past papers (testing effect: Roediger & Karpicke, 2006)'],
        ['Re-reading trap', 'Re-reading and highlighting feel easy and familiar, but test you less than recall does'],
        ['Spaced repetition', 'Review just as you are about to forget, with growing gaps — e.g. +1, +3, +7, +14, +30 days; gap ≈ 10–20% of how long you need it'],
        ['Tools', 'Leitner box: 5 boxes, right → up one box, wrong → back to box 1 · SRS apps show only the cards due today']
      ]
    },
    {
      h: 'Practice that works',
      rows: [
        ['Interleaving', 'Mix problem types (A B C B A C) instead of blocks (AAAA BBBB) — harder now, better a week later (Rohrer & Taylor, 2007)'],
        ['Variety', 'Change numbers, wording, place and format · “desirable difficulties” (Bjork)'],
        ['Deliberate practice', 'Ericsson: find the weak spot → specific goal → stretch zone (not comfort, not panic) → fast feedback → repeat, then put it back together'],
        ['Chunking', 'Working memory holds about 4 chunks (Cowan); experts see big meaningful chunks (Chase & Simon, chess)'],
        ['Mental models', 'Link chunks into a model (氵 water → 海 sea · 泳 swim · 池 pond) to guess new things']
      ]
    },
    {
      h: 'Know what you know',
      rows: [
        ['Metacognition', 'Plan → monitor → evaluate your own learning'],
        ['Fluency illusion', '“It looks familiar” is not “I can do it” — test yourself before you trust the feeling'],
        ['Calibration', 'Rate confidence 1–5 before answering, compare with the result; “sure but wrong” topics come first'],
        ['Feynman technique', '1 pick a concept · 2 explain it as to a 12-year-old · 3 find the gaps, back to the source · 4 simplify with an analogy and a tiny example'],
        ['Desirable difficulty', 'Effort while learning (recall, spacing, mixing) is a good sign, not a bad one']
      ]
    },
    {
      h: 'Learning a language',
      rows: [
        ['Input', 'Comprehensible input (Krashen): material where you know about 95% of the words'],
        ['Vocabulary & kanji', 'SRS cards in context (word + example sentence + audio), a few new cards a day, every day'],
        ['Shadowing', 'Speak along half a step behind the audio, copying rhythm and pitch (箸 hashi vs 橋 hashi)'],
        ['Output', 'Speak and write early; get corrections; use the language for real tasks'],
        ['A JLPT day', 'e.g. 45 min: SRS 15 · input 15 · shadowing 10 · writing 5; practice papers under time']
      ]
    },
    {
      h: 'Building a study plan',
      rows: [
        ['Goal', 'Specific, dated, measurable: “70% on a mock exam by 28 March”'],
        ['Baseline', 'Test on day 0: how big is the gap, which topics are weak?'],
        ['Work backwards', 'Exam date → weekly milestones → daily tasks'],
        ['Time budget', 'Short daily sessions in the calendar beat one long weekend cram'],
        ['Weekly template', 'New material · review days · a practice test · a short weekly review'],
        ['Adjust', 'Track test scores, not hours. Behind? Cut scope, never the reviews']
      ]
    },
    {
      h: 'Learning at work and with AI',
      rows: [
        ['70-20-10', 'Rule of thumb: most growth from challenging work, then people, then courses'],
        ['Kolb’s cycle', 'Do → reflect → make sense → try again'],
        ['After-action review', 'Expected? Happened? Why? Next time? — 15 minutes, no blame'],
        ['Good question', 'Tried X · expected Y · saw Z · my best guess'],
        ['Stretch zone', 'Tasks a little beyond your skill, with support; keep a learning log; teach it back'],
        ['AI as tutor', 'Try first → ask for an explanation or a quiz → close it → recall → practise'],
        ['AI care', 'Verify facts and code; no confidential data; follow course and company rules']
      ]
    }
  ],
  project: {
    title: 'Build a 4-week study plan with spaced reviews for a real goal',
    intro: 'Choose something you really want to learn in the next month — a certification topic, a programming language, JLPT vocabulary, a work tool — and turn it into a plan you can follow. You will set a measurable goal, take a baseline, plan backwards, schedule spaced reviews and active-recall sessions, and decide how you will measure and adjust. The starter below is a fill-in template; replace every <code>[ ]</code>.',
    steps: [
      '<b>Goal.</b> Write one goal that is specific, dated and measurable (“score 70% on a mock exam by [date]”, “read N4 practice passages with 80% correct by [date]”).',
      '<b>Baseline.</b> On day 0, take a short test or try a few real tasks. Write down the score and the three weakest topics.',
      '<b>Work backwards.</b> From the goal date, give each of the 4 weeks one milestone. Put the hardest topics in weeks 2–3 and mixed practice and mocks in week 4.',
      '<b>Time budget.</b> Find real slots (e.g. 30–40 minutes on weekdays) and put them in your calendar. Plan for about 80% of your free time, not 100%.',
      '<b>Weekly template.</b> Decide which days are new material, which are review, and when the weekly practice test and a 15–20 minute weekly review happen.',
      '<b>Spaced reviews.</b> For every topic, schedule reviews at about +1, +3, +7 and +14 days (and +30 if the goal is further away). Every review is active recall (quiz, flashcards, blank-page summary), not re-reading. Mix topics (interleave) in the review sessions.',
      '<b>Measure and adjust.</b> Each week, record the practice-test score against a plan line. In the weekly review, decide one change. If you are behind, cut optional scope and keep the reviews.',
      '<b>Reflect.</b> At the end, compare the final score with the baseline and write three lessons for your next plan.'
    ],
    starter: [
      '# 1. Goal',
      'Goal: [what] by [date], measured by [test/score]',
      '',
      '# 2. Baseline (day 0)',
      'Score: [ ]   Weak topics: [ ], [ ], [ ]',
      '',
      '# 3. Milestones (work backwards)',
      'W4: [mocks + fix gaps]',
      'W3: [hard topics + mixed practice]',
      'W2: [core topics]',
      'W1: [basics + routine]',
      '',
      '# 4. Time budget',
      'Mon–Fri: [ ] min at [time]   Sat: [ ] min   Sun: [ ] min',
      'Total per week: [ ] min',
      '',
      '# 5. Weekly template',
      'Mon [new] · Tue [ ] · Wed [review] · Thu [ ]',
      'Fri [ ] · Sat [practice test] · Sun [weekly review]',
      '',
      '# 6. Spaced reviews (active recall)',
      'Topic [ ] learned day [ ] → review days [+1] [+3] [+7] [+14]',
      'Topic [ ] learned day [ ] → review days [ ] [ ] [ ] [ ]',
      'Method: [flashcards / self-quiz / blank-page summary]',
      '',
      '# 7. Tracking',
      'W1 score [ ] (plan [ ])   W2 [ ] ([ ])',
      'W3 [ ] ([ ])              W4 [ ] ([ ])',
      'Change after the weekly review: [ ]',
      '',
      '# 8. Reflection',
      'Baseline [ ] → final [ ]. Next time I will: [ ]'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Calibrate:</b> before every weekly test, predict your score. Track how close your predictions get.',
      '<b>Feynman check:</b> at the end of each week, explain the week’s main idea in five simple sentences; mark the gaps and fix them.',
      '<b>Deliberate practice:</b> pick your weakest sub-skill and give it one focused 20-minute session a week with immediate feedback.',
      '<b>AI tutor:</b> use an AI chat tool only to quiz you or to check your own explanations — try first, then verify what it says.',
      '<b>Teach back:</b> at the end of the four weeks, give a 10-minute talk or write a one-page guide for someone else.'
    ]
  }
};
