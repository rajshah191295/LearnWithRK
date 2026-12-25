/* AI Use Cases by Industry track — "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'use-case-workshop': {
    quiz: [
      { q: 'In Ren’s agenda, what comes <b>before</b> the idea long list?',
        o: ['Scoring', 'Owners', 'Pain points from the frontline', 'A vendor demo'], a: 2,
        why: 'Ideas should answer real pains. Starting with a demo turns every idea into that tool.' },
      { q: 'The workshop agenda had six parts of 30, 45, 45, 30, 45 and 30 minutes. How long is it?',
        o: ['225 minutes', '180 minutes', '240 minutes', '195 minutes'], a: 0,
        why: '30 + 45 + 45 + 30 + 45 + 30 = 225 minutes, just under four hours.' },
      { q: 'How many ideas were left after merging duplicates?',
        o: ['24', '6', '2', '14'], a: 3,
        why: '24 ideas → 14 after merging → 6 scoring 12 or more → 2 pilots.' },
      { q: 'What must each pilot have when the workshop ends?',
        o: ['A chosen model and vendor', 'An owner, a KPI, a data check and a date', 'A finished business case with ROI', 'Approval from every department'], a: 1,
        why: 'Ownership, a measure of success, a quick data check and a date turn an idea into work that will happen.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You will run a half-day AI workshop for a regional hospital. Write the invite list (roles), a six-part agenda with minutes, and the three things every chosen pilot must leave with.',
      hint: 'Mix a sponsor, the frontline, IT and someone who knows the rules on medical data.',
      solution: 'Invite: hospital director (sponsor), a head nurse and a ward doctor (frontline), IT lead, data protection officer, finance. Agenda: goals and KPIs 30, pain points from the wards 45, ideas 40, cluster and type 25, score value × feasibility + risk 40, owners and next steps 30. Each pilot leaves with a business owner, a KPI with baseline, a two-week data and consent check, and a go / no-go date.',
      lang: 'notes'
    }
  },
  'failed-pilot': {
    quiz: [
      { q: 'Of 20,000 parts, 100 were defective. The model caught 70 and raised 597 false alarms. What is its <b>precision</b>?',
        o: ['70%', '96.9%', 'About 10.5%', '3%'], a: 2,
        why: 'Precision = real alerts ÷ all alerts = 70 ÷ 667 ≈ 10.5%. Recall is 70%; accuracy 96.9%.' },
      { q: 'Why did 96.9% accuracy look good but mean little?',
        o: ['Defects are rare, so even a weak model is “right” on most good parts', 'Accuracy is always wrong', 'The camera was broken', 'The test set was too large'], a: 0,
        why: 'With 99.5% good parts, a model that never alerts would score 99.5% accuracy. Look at recall and precision instead.' },
      { q: 'Which root cause is about <b>data drift</b>?',
        o: ['No agreed success metric', 'No line owner', 'Inspectors stopped trusting alerts', 'Training on winter images, then meeting spring light'], a: 3,
        why: 'Production images changed with the season, so they no longer looked like the training data.' },
      { q: 'What is <b>shadow mode</b>?',
        o: ['Running the model only at night', 'Running on live data and logging outputs without acting on them', 'Hiding the model from users', 'Testing on synthetic data only'], a: 1,
        why: 'Shadow mode measures real performance safely before anyone relies on the alerts.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the one-page charter that would have saved Kurenai’s pilot: success metrics with numbers, data to collect, how the pilot runs, who owns it, and what changes in the inspection step if it works.',
      hint: 'Cover metrics, data, mode of running, owner and workflow — the five causes in the lesson.',
      solution: 'Metrics: recall ≥ 90% and precision ≥ 50% on live parts, measured weekly. Data: images from all shifts and at least two seasons, labelled by senior inspectors. Run: 8 weeks in shadow mode, then 4 weeks live on one line. Owner: the line leader, with a weekly review. Workflow: if targets are met, inspectors check only alerted parts plus a 2% random sample, freeing their time for other work.',
      lang: 'notes'
    }
  },
  'japan-poc-fatigue': {
    quiz: [
      { q: 'Yamabuki ran 9 PoCs and 1 reached production. What share is that?',
        o: ['1%', '9%', 'About 11%', 'About 25%'], a: 2,
        why: '1 ÷ 9 ≈ 11%. The next year, 2 of 3 reached production (67%).' },
      { q: 'What was the most common reason Yamabuki’s PoCs stopped?',
        o: ['No business owner', 'The model did not work', 'Data not ready', 'Too expensive GPUs'], a: 0,
        why: 'Three PoCs had no owner; the models mostly worked. Ownership, budget and success criteria were the gaps.' },
      { q: 'What is <b>稟議 (ringi)</b>?',
        o: ['A type of AI model', 'A Japanese approval process where a proposal circulates for consensus and sign-off', 'A labour law', 'A vendor contract'], a: 1,
        why: 'Production usually needs a larger ringi approval; designing the PoC with that approval in mind avoids a stall after the demo.' },
      { q: 'Which change best helps a PoC reach production?',
        o: ['Run more PoCs in parallel', 'Let the vendor keep all know-how', 'Measure only model accuracy', 'Agree go / no-go criteria and a production budget before starting'], a: 3,
        why: 'When success criteria and money for the next step are agreed up front, a good result can move straight to production.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A Japanese manufacturer asks you to run “one more” generative-AI PoC for its sales team. Rewrite the request as a PoC plan built to reach production: owner, KPI, go / no-go criteria, budget for the next step, how 現場 is involved, and how know-how stays in-house.',
      hint: 'Use the five moves of the fix playbook as your outline.',
      solution: 'Owner: the sales director. KPI: hours spent writing proposals per week (baseline 6 h per person). Go / no-go: ≥ 30% time saved with no rise in errors, checked after 6 weeks with 10 sales staff. Budget: production licences and integration for 100 users included in the same 稟議. 現場: two sales staff co-design prompts and templates from week 1. Know-how: an internal engineer pairs with the vendor and owns the prompts and evaluation set.',
      lang: 'notes'
    }
  }
});
