/* AI Governance & Regulation track — "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'why-governance': {
    quiz: [
      {
        q: 'Brightwell’s survey found 3 AI tools; a real search found 11. What does this mostly show?',
        o: [
          'The survey was a lie',
          'AI often arrives inside other tools, plug-ins and expense claims, so you must look for it',
          'Only bought tools count as AI',
          'The company uses too much AI and should ban it'
        ],
        a: 1,
        why: 'Much AI comes bundled in office tools or bought on a card. An inventory needs several sources — purchases, expenses, app lists and a survey.'
      },
      {
        q: 'Which three questions does AI governance answer?',
        o: [
          'Which model is biggest, fastest and cheapest?',
          'Who builds, who tests, who sells?',
          'Who decides, by which rules, and how do we know it works?',
          'When, where and how much?'
        ],
        a: 2,
        why: 'Governance is people (who decides), rules (policy, risk levels) and checks (tests, logs, audits).'
      },
      {
        q: 'Why should governance be <b>proportionate</b>?',
        o: [
          'So that deep reviews go to high-risk uses and low-risk tools get a fast path',
          'So every tool gets exactly the same review',
          'Because laws only apply to large companies',
          'To avoid writing anything down'
        ],
        a: 0,
        why: 'One heavy process for everything makes people route around it. Effort should follow risk.'
      },
      {
        q: 'Which is a <b>binding law</b> rather than a guideline or a voluntary standard (as of 2026)?',
        o: [
          'NIST AI RMF',
          'ISO/IEC 42001',
          'Japan’s AI Guidelines for Business',
          'The EU AI Act'
        ],
        a: 3,
        why: 'The EU AI Act is a regulation. The NIST AI RMF is voluntary, ISO/IEC 42001 is a certifiable standard, and Japan’s business guidelines are non-binding guidance. (General education, not legal advice.)'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You join Pelham Travel (fictional, 300 staff) as its first AI governance lead. Nobody knows which AI tools are in use, and the sales team has just started using an AI tool to write customer emails. Write your first 30 days in 5 bullet points.',
      hint: 'Think starter kit: find the AI (which sources?), give each use an owner, sort by risk, write a short policy, set up an incident route. What do you do about the sales tool right now?',
      solution: '# First 30 days · model answer\n1. Find the AI: purchase records, expense claims,\n   app/plug-in lists, a 5-question team survey\n2. Inventory: one row per use with a named owner\n3. Quick triage: high / medium / low risk;\n   deep review only for the high ones\n4. One-page AI policy: allowed tools, no customer\n   data in public tools, human checks customer emails\n5. Incident route: one channel to report AI problems\nSales tool now: keep it, but no personal data in\nprompts and a person reviews every email\n(General education, not legal advice.)',
      lang: 'notes'
    }
  },
  'risk-tiers': {
    quiz: [
      {
        q: 'In a risk-based law such as the EU AI Act, what is classified into a risk level?',
        o: [
          'The size of the model',
          'The programming language used',
          'The use the AI is put to',
          'The company’s revenue'
        ],
        a: 2,
        why: 'Rules follow the use: the same model can be minimal risk as a spam filter and high risk when it screens job applicants.'
      },
      {
        q: 'Which of these is a typical <b>high-risk</b> use?',
        o: [
          'Ranking job applicants',
          'A spam filter',
          'An AI opponent in a video game',
          'Suggesting slide layouts'
        ],
        a: 0,
        why: 'Employment decisions are a listed high-risk area. Spam filters, game AI and slide layouts are usually minimal risk.'
      },
      {
        q: 'What is the main duty for <b>limited-risk</b> uses such as a customer chatbot?',
        o: [
          'A full conformity assessment',
          'Being transparent: tell people they are talking to AI and label AI-made media',
          'Nothing at all',
          'A government licence for each chatbot'
        ],
        a: 1,
        why: 'The limited-risk level is mainly about transparency. Heavier duties (documentation, oversight, conformity checks) are for high-risk systems.'
      },
      {
        q: 'Brightwell buys a CV-screening tool and uses it as the vendor instructs. What is Brightwell’s role?',
        o: [
          'Provider',
          'Notified body',
          'Regulator',
          'Deployer'
        ],
        a: 3,
        why: 'The deployer uses a system in its own work; the vendor that built it is the provider. Changing it a lot or selling it under your own name can make you a provider. (General education, not legal advice.)'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sort these five uses at Quarry Lane Bank (fictional) into prohibited / high / limited / minimal, as of 2026, with one reason each: (1) an AI that scores loan applicants, (2) a website chatbot, (3) a spam filter for staff email, (4) AI-generated video ads with a synthetic presenter, (5) a system that gives citizens a general “trust score” used to restrict services.',
      hint: 'Ask: does it shape an important decision about a person? Is it about talking to people or making media? Is it on the short banned list? Classify the use, not the model.',
      solution: '# Model answer (structure, as of 2026)\n1. Loan scoring → HIGH: access to credit is a\n   listed high-risk area\n2. Website chatbot → LIMITED: tell users it is AI\n3. Spam filter → MINIMAL: no new duties\n4. Synthetic presenter ads → LIMITED: label the\n   content as AI-generated\n5. General “trust score” → PROHIBITED: social\n   scoring that leads to unfair treatment\nCheck details with legal counsel.\n(General education, not legal advice.)',
      lang: 'notes'
    }
  },
  'principles-practice': {
    quiz: [
      {
        q: 'Which is <b>not</b> one of the OECD AI value principles?',
        o: [
          'Transparency and explainability',
          'Accountability',
          'Maximise model size',
          'Robustness, security and safety'
        ],
        a: 2,
        why: 'The five OECD value principles: inclusive growth and well-being; human rights, fairness and privacy; transparency and explainability; robustness, security and safety; accountability.'
      },
      {
        q: 'What are the four functions of the NIST AI RMF?',
        o: [
          'Plan, Do, Check, Act',
          'Govern, Map, Measure, Manage',
          'Identify, Protect, Detect, Respond',
          'Design, Build, Test, Deploy'
        ],
        a: 1,
        why: 'Govern runs through everything; Map understands context and risks; Measure tests them; Manage acts and responds.'
      },
      {
        q: 'Brightwell’s chatbot gave 40 wrong refund promises in 500 test chats. The tolerance is under 2%. What next?',
        o: [
          'Launch: 8% is close enough',
          'Change the tolerance to 10%',
          'Stop measuring',
          'Fix it (e.g. answer from policy text, hand off hard cases) and retest before launch'
        ],
        a: 3,
        why: '40 / 500 = 8.0%, four times the tolerance. Manage means fixing and retesting — the tolerance was set first so the evidence decides.'
      },
      {
        q: 'Why set the risk tolerance <b>before</b> testing?',
        o: [
          'So the pass mark is not bent to fit the result',
          'Because NIST makes it a legal requirement',
          'To make testing faster',
          'Tolerances are not needed'
        ],
        a: 0,
        why: 'Deciding “good enough” first keeps the test honest. The NIST AI RMF is voluntary; this is good practice, not a legal duty.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Fenwick Clinics (fictional) wants an AI tool that drafts replies to patient messages; a nurse sends each reply. Use Govern, Map, Measure, Manage to write a one-page plan: one or two lines per function, with a number for the tolerance.',
      hint: 'Govern: owner and a tolerance. Map: who is affected and what could go wrong (wrong medical advice, privacy, tone). Measure: a test set and the metric. Manage: fixes, sign-off, live monitoring, what happens if it goes red.',
      solution: '# Model answer\nGOVERN: owner = Head of Nursing; tolerance:\n  unsafe advice in drafts < 0.5%, nurse sends all\nMAP: patients and nurses affected; risks: unsafe\n  advice, private data, cold tone, over-trust\nMEASURE: 400 past messages reviewed by 2 nurses;\n  unsafe-advice rate, privacy slips, tone score\nMANAGE: urgent topics never drafted (go to a\n  nurse), weekly sample of 100, pause if > 0.5%\n(General education, not legal or medical advice.)',
      lang: 'notes'
    }
  }
});
