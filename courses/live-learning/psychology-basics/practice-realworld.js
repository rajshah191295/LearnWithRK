/* Psychology Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Numbers match the lesson data in realworld.js. People and companies are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ux-design': {
    quiz: [
      { q: 'Kumo Pay’s sign-up showed 9 fields on one screen. Why did splitting it into 3 steps of 3 fields help?',
        o: ['It hid the fields users dislike', 'Each screen asks less of working memory, so people stall less', 'It made the form shorter in total', 'Users enjoy clicking “Next”'], a: 1,
        why: 'The total is the same, but each step fits within the small working memory, and a progress bar shows the end is near.' },
      { q: 'With the lesson’s example constant, Hick’s law gave 0.74 s for 12 plans. What did 3 plans give?',
        o: ['0.18 s', '0.74 s', '0.40 s', '0.25 s'], a: 2,
        why: 'T = 0.2 × log₂(n + 1). For n = 3: 0.2 × log₂4 = 0.2 × 2 = 0.40 s. Fewer options, faster choice.' },
      { q: 'Which default is a <b>dark pattern</b>?',
        o: ['Free email receipts switched on', 'Two-factor login suggested on sign-up', 'Large text on for users who chose it before', 'A paid phone insurance add-on pre-ticked at checkout'], a: 3,
        why: 'A pre-ticked paid extra uses the default effect against the user’s interest. Defaults should serve the user; paid extras need an active choice.' },
      { q: 'Completion went from 38% to 61%. What makes this result trustworthy?',
        o: ['It came from an A/B test comparing old and new flows at the same time', 'The design team liked the new flow', 'Completion went up the month after launch', 'Competitors use similar flows'], a: 0,
        why: 'Running both versions side by side with random users rules out seasonal and other changes. Before-and-after comparisons can mislead.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A Japanese travel site shows 15 room types, each with 4 add-ons pre-selected, and checkout completion is low. Using the lesson, propose three honest changes and how you would test them.',
      hint: 'Think about choice overload, defaults that serve the user, and how to prove the change works.',
      solution: '(1) Group the 15 room types into 3 clear categories, with filters, and mark one “most popular” per category. (2) Remove pre-selected paid add-ons; offer them with a clear price as an opt-in after the room is chosen. (3) Split checkout into short steps with progress shown. Test with an A/B test on completion and on refund or complaint rates, and check consumer rules at the official source.',
      lang: 'notes'
    }
  },
  'psych-safety': {
    quiz: [
      { q: 'What does <b>psychological safety</b> mean in a team?',
        o: ['Everyone is always nice and avoids conflict', 'No one is ever criticised', 'A shared belief that you can speak up without being punished', 'Low targets so no one feels pressure'], a: 2,
        why: 'Amy Edmondson’s definition: a shared belief that the team is safe for interpersonal risk, such as asking questions or raising problems. It works best with high standards.' },
      { q: 'A team has high standards but low safety. Which zone is it in, and what tends to happen?',
        o: ['Anxiety: people hide problems to avoid blame', 'Learning: people raise issues early', 'Comfort: people relax and enjoy the work', 'Apathy: nobody cares about results'], a: 0,
        why: 'High pressure without safety makes speaking up feel risky, so problems surface late, like Haruto’s bug reaching production.' },
      { q: 'Haruto’s bug cost about 3 days in production but about 1 hour in review. What does that show?',
        o: ['Reviews are always slow', 'Speaking up early is far cheaper than finding problems later', 'Production bugs are unavoidable', 'Juniors should not review code'], a: 1,
        why: 'The earlier a problem is raised, the cheaper it is to fix. Silence moves the cost downstream.' },
      { q: 'In a Japanese team with strong seniority, which practice best helps juniors speak up?',
        o: ['Asking “any objections?” at the end of the meeting', 'Letting the most senior person decide quickly', 'Telling juniors to be more confident', 'One-to-ones and written input before the meeting, then juniors speak first'], a: 3,
        why: 'Written and one-to-one channels lower the social cost of disagreeing, and speaking order stops the senior view from anchoring everyone.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are new team lead at a Tokyo office. In retrospectives, only seniors speak and the anonymous survey shows low trust. Write the three things you will say or do in your first retrospective.',
      hint: 'Use the three leader moves, and one change suited to a hierarchical setting.',
      solution: '(1) Frame: “This is a learning review. I will share my own mistake first.” (2) Ask: everyone writes one thing that slowed them down on a sticky note before anyone speaks, then juniors read theirs first. (3) Respond: thank each point, pick one to fix this sprint, and report back next time. Track the anonymous survey and the number of issues raised each sprint.',
      lang: 'notes'
    }
  },
  'fair-hiring': {
    quiz: [
      { q: 'Kenta’s confident speaking made the panel rate him highly on everything. Which bias is this?',
        o: ['Halo effect', 'Similarity bias', 'Loss aversion', 'Availability'], a: 0,
        why: 'One strong positive trait spreads to judgements of unrelated traits. A rubric that scores each criterion separately limits it.' },
      { q: 'With the rubric, the averages were Kenta 3.50, Lina 3.75 and Maya 4.25. Why did the ranking change?',
        o: ['The interviewers changed', 'Scoring each job skill separately exposed Kenta’s weaker problem solving and code', 'Maya answered more questions', 'Averages always favour the last candidate'], a: 1,
        why: 'Kenta scored 3, 3, 3 and 5: strong on talk, weaker on the job skills. The gut score mixed everything into one impression.' },
      { q: 'What is the main reason to score <b>independently</b> before the panel discusses?',
        o: ['It saves time', 'It hides scores from HR', 'It stops the first or most senior speaker from anchoring others', 'It makes the rubric unnecessary'], a: 2,
        why: 'Written scores before discussion capture each person’s own judgement. Then large gaps can be discussed openly.' },
      { q: 'How can a company check whether its interview process works?',
        o: ['Ask interviewers if they feel confident', 'Count how many candidates were interviewed', 'Shorten the interviews', 'Compare interview scores with the hires’ later job performance'], a: 3,
        why: 'If scores do not predict later performance, the questions or rubric need changing. This feedback loop improves hiring over time.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your company runs new-graduate interviews in spring with 20 interviewers. Decisions vary a lot between interviewers. Draft a one-page interview plan using the lesson.',
      hint: 'Cover the questions, the rubric, how scores are recorded and how decisions are made.',
      solution: 'Criteria: 4 job-related criteria agreed before the season. Questions: the same 3 core questions per criterion, in the same order. Rubric: for each criterion, describe what 1, 3 and 5 look like in observable behaviour. Process: each interviewer submits scores and notes alone before any debrief; average the scores; discuss gaps larger than 1.5 points; the most senior person speaks last. Calibrate: a 1-hour session with sample answers before the season, and compare scores with performance after one year.',
      lang: 'notes'
    }
  }
});
