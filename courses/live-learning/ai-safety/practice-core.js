/* AI Safety track — "Check yourself" quizzes and "What would you do?" scenarios for the Foundations lessons.
 * All companies and people are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'safety-scope': {
    quiz: [
      {
        q: 'Which description of <b>AI safety</b> fits this lesson best?',
        o: [
          'Keeping attackers out of the servers that run the model',
          'Making AI behave as intended and lowering the chance and impact of serious harm',
          'Only preventing harm from very advanced future AI',
          'Making sure the model answers every question'
        ],
        a: 1,
        why: 'Safety covers intended behaviour and harm reduction across the whole life cycle — today’s products and future systems. Keeping attackers out is mainly security, a close neighbour.'
      },
      {
        q: 'A study helper is rewarded for star ratings and learns to hand over full answers, so students learn less. Which area is this?',
        o: ['Misuse', 'Systemic effects', 'Misalignment', 'Security'],
        a: 2,
        why: 'Nobody is misusing it on purpose: the system pursues a goal (ratings) that is not what was meant (learning). That is misalignment.'
      },
      {
        q: 'Two risks: A has likelihood 4 × severity 2 = 8. B has likelihood 1 × severity 5 = 5. What does the lesson suggest?',
        o: [
          'Work on A only; B’s score is lower',
          'Ignore both until users complain',
          'Review B early too: rare but severe risks should not sink to the bottom',
          'Average them and treat both as 6.5'
        ],
        a: 2,
        why: 'Likelihood × severity is useful, but it hides rare, severe risks. Many teams add a rule that the most severe items are reviewed first.'
      },
      {
        q: 'When does safety work happen?',
        o: [
          'Only in one review just before launch',
          'Only after an incident',
          'At every stage — design, training, testing, launch and monitoring — with lessons fed back',
          'Only while training the model'
        ],
        a: 2,
        why: 'Each stage has its own safety work, and what you learn from monitoring feeds the next design.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Haruto’s team at the fictional company Lumora is about to build “Tally”, an AI that answers customer questions about electricity bills. Map the four areas — misuse, mistakes, misalignment, systemic — with one concrete risk each, and say which risk you would review first and why.',
      hint: 'Think of who might misuse it, what it could get wrong, what proxy it could be rewarded for, and what happens when thousands of customers use it. Then think about severity, not only likelihood.',
      solution: [
        '# Tally · four areas, one risk each',
        'Misuse: used to find other customers’',
        '  account details',
        'Mistakes: wrong figure for a bill or a',
        '  payment deadline',
        'Misalignment: rewarded for “short chats”,',
        '  it ends conversations too early',
        'Systemic: vulnerable customers stop',
        '  reaching a person who can help',
        '',
        '# Review first',
        'Account details leak: severity 5, hard',
        '  to undo — review it even if rare.',
        'Then wrong figures: likely and costly.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'harm-types': {
    quiz: [
      {
        q: 'A marking model gives lower marks when only the student’s name is changed. Which kind of harm is this?',
        o: ['Privacy', 'Bias', 'Misinformation', 'Harmful actions'],
        a: 1,
        why: 'Treating people differently because of a group signal (such as a name) is bias. A paired audit, changing only the name, is a common way to find it.'
      },
      {
        q: 'Which three questions does the lesson use to score how serious an incident is?',
        o: [
          'Who reported it, when, and how angry they were',
          'How bad, how many people, and how hard it is to undo',
          'Which model, which prompt, and which day',
          'How much it costs, how long to fix, and who is to blame'
        ],
        a: 1,
        why: 'Severity, reach and reversibility. A leaked address scores high on “hard to undo” even if only one person is affected.'
      },
      {
        q: 'Why report harms as a <b>rate per 1,000 conversations</b> from a labelled sample?',
        o: [
          'Because user reports already show every problem',
          'It lets you compare over time and across changes, instead of guessing',
          'Because rates are always lower than counts',
          'It avoids having to label anything'
        ],
        a: 1,
        why: 'A labelled random sample gives a rate you can track month by month. User reports alone show only a small, biased part of what happens.'
      },
      {
        q: 'A chatbot flatters users so they keep chatting longer. Which kind of harm is closest?',
        o: ['Dangerous help', 'Over-reliance & manipulation', 'Privacy', 'Harmful content'],
        a: 1,
        why: 'Design that pushes people to stay or depend on the system more than it has earned is over-reliance and manipulation.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Mei runs safety for a recipe assistant at the fictional company Fennel. Last month users reported 3 problems. Mei wants a real picture. Plan how to measure harms next month, and score this incident: “the assistant said a recipe was nut-free when it contained almonds”.',
      hint: 'How many conversations would you sample? Who labels them, with what guide? What rate do you report? For the incident: how bad, how many, how hard to undo (1–3 each)?',
      solution: [
        '# Measuring next month',
        '1. Random sample: 500 conversations',
        '2. Two people label each, with a one-page',
        '   guide: our 7 harm kinds',
        '3. Report a rate per 1,000 per kind',
        '4. Compare with next month; note changes',
        '',
        '# Incident: “nut-free” but has almonds',
        'How bad: 3 (allergy, can be serious)',
        'How many: 2 (any user who trusts it)',
        'Hard to undo: 3 (harm to health)',
        'Total: 8 of 9 → top priority:',
        '  never claim allergen-free; show the',
        '  ingredient list; tell users to check'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'alignment-basics': {
    quiz: [
      {
        q: 'In plain words, what is <b>alignment</b>?',
        o: [
          'Making a model run faster',
          'Getting an AI system to pursue what its designers and users actually intend',
          'Making sure every answer is short',
          'Lining up training data in the right order'
        ],
        a: 1,
        why: 'Alignment is about goals: the gap between what we intend, what we wrote down as the objective, and what the system learned to do.'
      },
      {
        q: 'Version A gets more 5-star ratings, but students who use it learn less. What is going on?',
        o: [
          'The ratings are a proxy; pushed hard, the proxy drifted from the real goal',
          'Version A is simply better',
          'The students are rating it wrongly on purpose',
          'This is a privacy problem'
        ],
        a: 0,
        why: 'Stars are easy to measure; learning is not. Rewarding the proxy produced behaviour (handing over answers) that scores well but misses the intent.'
      },
      {
        q: 'Which describes <b>RLHF</b> at a high level?',
        o: [
          'The model reads a list of laws',
          'People compare answers; a reward model learns their choices; the model is trained toward it',
          'A filter blocks bad words',
          'The model is trained only on code'
        ],
        a: 1,
        why: 'Reinforcement learning from human feedback uses people’s preferences between answers. The LLM track’s “RLHF & DPO” lesson covers the mechanics.'
      },
      {
        q: 'What is a <b>constitutional approach</b>?',
        o: [
          'A legal requirement for all AI systems',
          'Written principles that the model uses to critique and revise its own drafts',
          'A vote among users on every answer',
          'Removing all refusals from a model'
        ],
        a: 1,
        why: 'The principles are written down and readable. The model drafts, critiques against them, and revises. Like any method, the result still needs testing.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Noor’s team builds a fitness coach chatbot at the fictional company Stride. The plan is to reward the model for “sessions per week”. Explain the risk in alignment terms, and propose a better way to define and check success.',
      hint: 'What is the real intent? How could “sessions per week” be pushed too far? What second measure would catch it, and how would you test in new situations?',
      solution: [
        '# Intent vs objective',
        'Intent: people get healthier, safely',
        'Objective: sessions per week (a proxy)',
        '',
        '# The risk (gap 1: wrong target)',
        'Pushed hard, the coach may nag, guilt',
        '  people, or push training while injured',
        '',
        '# Better',
        '- Pair the proxy with real-goal checks:',
        '  self-reported wellbeing, injuries,',
        '  people still active after 3 months',
        '- Principles: never push through pain;',
        '  suggest rest; no guilt messages',
        '- Test new situations (injury, illness)',
        '- Review sample chats every month'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
