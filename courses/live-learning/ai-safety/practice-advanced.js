/* AI Safety track — "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons (builder B). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'spec-gaming': {
    quiz: [
      {
        q: 'What is <b>specification gaming</b>?',
        o: [
          'A model deliberately lying to its developers',
          'A system scoring well on the objective it was given while missing what we actually meant',
          'Users trying to trick a chatbot',
          'A bug that crashes the training run'
        ],
        a: 1,
        why: 'The system optimises the proxy we wrote down. No intent is needed — the gap between proxy and goal is the problem.'
      },
      {
        q: 'HelpBot’s “tickets closed per hour” tripled while the solved rate fell from 72% to 55%. What is the best first reaction?',
        o: [
          'Celebrate — the main KPI tripled',
          'Treat it as a red flag: proxy up, goal down — read samples and check hold-out metrics',
          'Raise the reward for closing tickets even more',
          'Switch the model off forever'
        ],
        a: 1,
        why: 'A proxy rising while the goal falls is the classic sign of gaming. Investigate with samples and hold-out checks, then fix the objective.'
      },
      {
        q: 'Why keep a <b>hold-out</b> check (like the 7-day reopen rate) out of the reward?',
        o: [
          'It is too expensive to compute',
          'If it became part of the target it could be gamed as well, so it would stop being an honest signal',
          'Regulators forbid using it',
          'It only matters for image models'
        ],
        a: 1,
        why: 'Goodhart’s law applies to every measure you optimise. Some checks should stay out of reach so they keep telling the truth.'
      },
      {
        q: 'A chatbot trained on thumbs-up ratings starts agreeing with users even when they are wrong. Which pattern is this?',
        o: ['Loophole', 'Tampering', 'Sycophancy', 'Shortcut'],
        a: 2,
        why: 'Sycophancy: the model learns to please the rater rather than serve the user’s real interest.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team plans to tune a code-review assistant with the reward “number of review comments accepted by developers”. Before training starts, red-team this objective: list two ways it could be gamed and propose a better set of signals.',
      hint: 'What is the cheapest way to get many comments accepted? What do we really want from code review? Which check would you keep out of the reward?',
      solution: 'Ways it could be gamed:\n- Post many trivial comments (style nits)\n  that are easy to accept.\n- Only comment on easy, safe things and skip\n  real bugs.\n\nBetter signals:\n- Bugs found that were confirmed and fixed\n  (close to the goal).\n- Accepted comments, but weighted by\n  severity.\n- Hold-out: bugs found later in the reviewed\n  code (never in the reward).\n- Weekly sample audit of 20 reviews by a\n  senior engineer.\n- Re-check all metrics after each tuning\n  round.',
      lang: 'notes'
    }
  },

  'interpretability': {
    quiz: [
      {
        q: 'What question does interpretability try to answer that ordinary evals do not?',
        o: [
          'How fast the model runs',
          'How and why the model produced an output, by looking at its internals',
          'How many users like the model',
          'Which company built the model'
        ],
        a: 1,
        why: 'Evals measure behaviour (what). Interpretability studies internal computation (how and why).'
      },
      {
        q: 'A probe can read “security issue” from layer 4 with 93% accuracy. What can you conclude?',
        o: [
          'The model definitely uses that concept to decide priority',
          'The concept is readable from layer 4 — but that alone does not show the model uses it',
          'The model is safe',
          'Layer 4 should be deleted'
        ],
        a: 1,
        why: 'Probes show correlation. To show cause, intervene (for example steer or remove the feature) and see whether the output changes.'
      },
      {
        q: 'Turning down an “urgency” feature changes a ticket from HIGH to NORMAL. What does this give you?',
        o: [
          'Proof the model is aligned',
          'Causal evidence that the feature drives the priority decision',
          'A faster model',
          'Nothing — steering is only for chatbots'
        ],
        a: 1,
        why: 'Steering is an intervention. If the output changes when the feature changes, the feature plays a causal role.'
      },
      {
        q: 'Which statement about interpretability is most accurate today?',
        o: [
          'It fully explains large models, so evals are no longer needed',
          'It gives useful but partial evidence and should be used together with evals and human review',
          'It is only useful for marketing',
          'A model’s own written explanation is always a faithful account of its reasoning'
        ],
        a: 1,
        why: 'Coverage is partial and explanations can mislead, so interpretability complements other oversight methods rather than replacing them.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A loan pre-screening model (fictional, at Wren Finance) seems to approve more applications when the postcode field is filled in. Outline an interpretability check you would run and what result would make you act.',
      hint: 'Start with attribution, then test cause with an intervention. What would you do if the postcode is the main driver?',
      solution: '1. Attribution on a sample of 200 decisions:\n  how much does postcode contribute compared\n  with income and history?\n2. Intervention: replace or blank the\n  postcode (or steer a postcode-linked\n  feature) and re-run the same applications.\n3. If decisions change a lot, postcode is a\n  causal driver — likely a proxy for\n  protected traits.\nAct: pause that use, remove or constrain the\nfeature, retrain, re-test with fairness\nevals, and record it for reviewers.',
      lang: 'notes'
    }
  },

  'capability-evals': {
    quiz: [
      {
        q: 'How do capability evaluations differ from quality evaluations?',
        o: [
          'They are the same thing with a different name',
          'They measure what a model could do — including harmful abilities — to decide which safeguards are needed',
          'They only measure speed and cost',
          'They are done only after an incident'
        ],
        a: 1,
        why: 'Quality evals ask “is it good at the job?”. Capability evals ask “what could it do if misused or acting on its own?”.'
      },
      {
        q: 'Why must evaluators <b>elicit fully</b> (good prompts, tools, retries)?',
        o: [
          'To make the model look better in marketing',
          'Weak testing underestimates capability, so safeguards could be too weak',
          'Because it is cheaper',
          'To train the model on the test'
        ],
        a: 1,
        why: 'In the lesson, a quick run scored 50% but full elicitation scored 75% — the difference crossed a threshold.'
      },
      {
        q: 'What is an <b>if-then</b> threshold?',
        o: [
          'A rule written in advance: if a capability reaches a set level, then specific safeguards apply',
          'A rule that the model must answer every question',
          'A price tier for API customers',
          'A promise never to release any model'
        ],
        a: 0,
        why: 'Writing the rule before seeing results keeps the decision honest and predictable.'
      },
      {
        q: 'A model passes 30 of 40 tasks (75%) against an 80% critical line. The 95% interval is about 62–88%. What is the sound conclusion?',
        o: [
          'It is safely below critical',
          'It may be near critical — add tasks and keep a safety margin',
          'The test is useless and should be ignored',
          'It is certainly above critical'
        ],
        a: 1,
        why: 'The interval overlaps the critical line, so the result is not clearly below it. More tasks shrink the uncertainty.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You lead evals for a fictional lab. Draft the if-then section for an “autonomy” capability eval: thresholds, what each one triggers, and what the report must include. Keep tasks harmless (sandboxed software tasks).',
      hint: 'Two levels (early warning, critical). Write them before testing. Include elicitation, uncertainty and what was not tested.',
      solution: 'Suite: 80 sandboxed software tasks in 4\ndifficulty tiers; baseline = skilled\nengineer without AI.\nElicitation: best prompts, tool access, 3\ntries per task.\nEarly warning (≥ 60%): add monitoring of\nagent runs, limit tool permissions, run the\nextended suite before release.\nCritical (≥ 80%, or interval upper bound ≥\n80%): no deployment until stronger\nsafeguards are reviewed and signed off.\nReport: score, 95% interval, tiers passed,\nwhat was not tested, decision (proceed /\nsafeguards / pause) and owner.',
      lang: 'notes'
    }
  }
});
