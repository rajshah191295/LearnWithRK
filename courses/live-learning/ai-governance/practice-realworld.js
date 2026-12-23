/* AI Governance track — "Check yourself" quizzes and "What would you do?" scenarios for the Real world lessons.
 * General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gv-policy': {
    quiz: [
      {
        q: 'Which part of an AI policy do most staff actually read and use?',
        o: [
          'The list of values on the first page',
          'Concrete green / amber / red examples of allowed and forbidden uses',
          'The legal references in the footnotes',
          'The version history'
        ],
        a: 1,
        why: 'Real examples tell people what to do on Monday morning. Principles matter, but examples make them usable.'
      },
      {
        q: 'Under Kumo’s policy, where does “paste a client contract into a public chatbot” belong?',
        o: ['Green: go ahead', 'Amber: ask first', 'Red: not allowed', 'Not covered — contracts are not AI'],
        a: 2,
        why: 'Client secrets in a public, unapproved tool are red. An approved tool with the right contract terms might make a similar task amber instead.'
      },
      {
        q: 'What is the most important principle in Kumo’s policy?',
        o: [
          'AI must never be used for customers',
          'A named person is accountable for every AI use and its output',
          'Only the IT team may use AI',
          'All outputs must be in English'
        ],
        a: 1,
        why: 'Accountability makes every other principle work: someone owns the use, answers for it and keeps it reviewed.'
      },
      {
        q: 'Why does the policy link to the AI inventory and a risk tier?',
        o: [
          'To make the policy longer',
          'So every AI use is registered and the depth of review matches its risk',
          'Because the law requires an inventory in every country',
          'To slow down all AI projects equally'
        ],
        a: 1,
        why: 'Registering first gives visibility; the tier keeps reviews proportionate — light for low risk, deep for high risk.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A 120-person design agency asks you for a first AI policy. Staff use image generators and chat assistants; some client contracts forbid sharing files with third parties. Draft the outline and three examples for each of green, amber and red. (General education, not legal advice.)',
      hint: 'Use the seven sections from the lesson. Think about client confidentiality, copyright and rights in generated images, and who reviews new tools.',
      solution: [
        '# AI policy outline (model answer)',
        '1 Scope: all staff, freelancers, tools',
        '2 Principles: owner per use, client',
        '  confidentiality, honest labelling',
        '3 Green: brainstorm ideas; rewrite our',
        '  own text; summarise public articles',
        '  Amber: client files in an approved',
        '  tool; AI images in client work;',
        '  a new AI plug-in',
        '  Red: client files in public tools;',
        '  copy a named artist’s style on',
        '  request; hide AI use from a client',
        '  who asked to be told',
        '4 Roles: owner per use, review group',
        '5 Process: register → tier → review',
        '6 Incidents in 1 day; exceptions',
        '  written with an end date',
        '7 Training yearly; review yearly'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'gv-vendor': {
    quiz: [
      {
        q: 'ChatNova scores 80, HelpLoop 78. ChatNova trains on customer chats by default, and “data use ≥ 3” is a must-have. What should Sakura Travel do?',
        o: [
          'Choose ChatNova: it has the highest score',
          'Average the two vendors',
          'Rule ChatNova out (or require a binding fix first) and continue with HelpLoop',
          'Remove the data-use criterion so ChatNova passes'
        ],
        a: 2,
        why: 'A must-have is a gate: failing it rules a vendor out, whatever the total. Scores compare; gates protect.'
      },
      {
        q: 'How is the weighted total computed in the lesson?',
        o: [
          'The highest single score',
          'Sum of (score × weight), with scores 0–5 and weights adding to 100, divided by 5',
          'The number of criteria passed',
          'Price divided by quality'
        ],
        a: 1,
        why: 'Each 0–5 score is multiplied by its weight; dividing by 5 gives a total out of 100.'
      },
      {
        q: 'Which question matters for <b>location</b>?',
        o: [
          'Where is the vendor’s head office?',
          'Where is our data stored and processed — and from where can support staff see it?',
          'Which time zone does the sales team use?',
          'Which language is the contract in?'
        ],
        a: 1,
        why: 'Storage region and remote access both affect privacy rules on cross-border transfers and your risk.'
      },
      {
        q: 'Why put vendor answers into the contract?',
        o: [
          'Sales answers are not binding; the contract makes them obligations',
          'Contracts are only for price',
          'Because vendors never change their models',
          'It is never needed for AI tools'
        ],
        a: 0,
        why: 'Clauses on data use, incident notice, evidence rights, exit and model-change notice turn promises into duties.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your HR team wants an AI tool that ranks job applicants. Two vendors have answered your questions. Write the criteria you would use, which ones are must-haves, and three contract clauses you would insist on. (General education, not legal advice.)',
      hint: 'Hiring is high-risk in many frameworks. Think: fairness testing by group, human review, data use, explanations for candidates, transparency documents, logs, exit.',
      solution: [
        '# Vendor criteria (model answer)',
        'MUST-HAVES (fail = no)',
        '- Fairness test results by group,',
        '  on data like ours',
        '- A person reviews every rejection',
        '- No training on our applicants’ data',
        'SCORED',
        '- Model card + known limits',
        '- Explanations we can give candidates',
        '- Logs kept for review',
        '- Security, location, exit, cost',
        'CONTRACT CLAUSES',
        '- Notice + re-test before model changes',
        '- Evidence rights: test reports, logs',
        '- Data returned and deleted on exit'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'gv-audit': {
    quiz: [
      {
        q: 'What should Kai find out <b>first</b> about the audit?',
        o: [
          'The auditor’s favourite questions',
          'Who audits, against which standard, which systems are in scope, and when',
          'How to make the evidence look newer',
          'Which team to blame for gaps'
        ],
        a: 1,
        why: 'Scope, standard and dates decide what evidence you need and how much time you have.'
      },
      {
        q: 'Controls: 7 evidenced, 3 partial, 2 missing (12 total). Counting partial as half, what is readiness?',
        o: ['58%', '71%', '83%', '100%'],
        a: 1,
        why: '(7 + 0.5 × 3) / 12 = 8.5 / 12 ≈ 71%.'
      },
      {
        q: 'The monitoring log has no record that alerts were reviewed. What is the best fix?',
        o: [
          'Write review notes for the past months now',
          'Add a recorded weekly review to the owner’s routine and keep doing it',
          'Delete the monitoring log',
          'Tell the auditor monitoring is out of scope'
        ],
        a: 1,
        why: 'Fix the process so real records keep appearing. Writing or backdating past records is never acceptable.'
      },
      {
        q: 'The auditor raises a minor nonconformity. What happens next?',
        o: [
          'Nothing; minor findings are ignored',
          'Root cause → corrective action with an owner and deadline → evidence → follow-up',
          'Argue until it is withdrawn',
          'Hide the finding from management'
        ],
        a: 1,
        why: 'Corrective action fixes the cause, shows proof it works, and is checked at follow-up.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A large customer will audit your company’s AI chatbot in four weeks. You have a policy and an inventory, but no model card, no test records and no incident log. Write a four-week readiness plan. (General education, not legal advice.)',
      hint: 'Confirm scope; gather what exists; trace the chatbot end to end; list gaps with owners and weeks; fix the processes; brief people; plan audit day.',
      solution: [
        '# 4-week readiness plan (model answer)',
        'Week 1',
        '- Confirm scope, criteria, dates, who',
        '  will be interviewed',
        '- Collect policy + inventory; trace',
        '  the chatbot; list the gaps',
        'Week 2',
        '- Model card (owner: ML lead)',
        '- Run and record tests now; keep them',
        'Week 3',
        '- Start an incident log + route; say',
        '  honestly it starts this month',
        '- Brief staff; one coordinator',
        'Week 4',
        '- Mock audit; fix small gaps',
        'Rule: never backdate a record'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
