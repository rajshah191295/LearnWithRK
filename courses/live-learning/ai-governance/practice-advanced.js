/* AI Governance track — "Check yourself" quizzes and "What would you do?" scenarios for the Advanced lessons.
 * General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'japan-approach': {
    quiz: [
      {
        q: 'As of 2026, which description fits Japan’s approach to AI best?',
        o: [
          'One strict AI law with risk tiers and large fines, like the EU AI Act',
          'Mainly soft law: government guidelines, plus a basic law that promotes AI',
          'No rules at all: AI is outside every existing law',
          'A licence is needed before any company can use AI'
        ],
        a: 1,
        why: 'Japan relies mainly on guidance (the AI Guidelines for Business) and, as of 2026, a basic law that promotes AI and sets up a strategy body. Existing laws still apply. General education, not legal advice.'
      },
      {
        q: 'Which three roles do Japan’s AI Guidelines for Business speak to?',
        o: [
          'Buyers, sellers and regulators',
          'Data scientists, lawyers and managers',
          'AI developers, AI providers and AI business users',
          'Startups, large firms and public bodies'
        ],
        a: 2,
        why: 'The guidelines are organised around developers (build models), providers (put AI into services) and business users (use AI at work). One company can hold more than one role.'
      },
      {
        q: 'A Tokyo shop says: “Japan has only guidelines, so privacy law does not apply to our chatbot logs.” What is wrong?',
        o: [
          'Nothing — guidelines replace other laws',
          'Existing laws such as the APPI still apply to personal data in chatbot logs',
          'Only the EU AI Act applies in Japan',
          'Privacy law only applies to banks'
        ],
        a: 1,
        why: 'Soft law sits on top of hard law. The APPI, copyright, consumer and labour rules all still apply when AI is used.'
      },
      {
        q: 'What does “agile governance” mean in this context?',
        o: [
          'Writing rules once and never changing them',
          'Letting each engineer decide alone',
          'A repeating loop: assess, design, operate, evaluate — and update as things change',
          'Using Scrum to build AI products'
        ],
        a: 2,
        why: 'Agile governance treats rules and controls as something to review and update in a cycle, because AI and its uses change quickly.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hikari Retail, a shop in Tokyo, will launch an AI chatbot from a vendor to answer customer questions. You are asked to “make sure we follow Japan’s approach”. List the first five things you would check or set up. (General education, not legal advice.)',
      hint: 'Think: which role Hikari has, what the guidelines expect from that role, which existing laws apply, what customers should be told, and how you will keep records.',
      solution: [
        '# Model answer',
        '1. Role: we are an AI business user;',
        '   the vendor is the provider.',
        '2. Staff use rules from the business-user',
        '   part of the AI Guidelines for Business.',
        '3. APPI: does our purpose of use cover',
        '   chat logs? Where does the vendor store',
        '   them? Any transfer abroad?',
        '4. Tell customers they are chatting with',
        '   AI; offer a route to a person.',
        '5. Records: decision log, vendor answers,',
        '   test results; review once a year and',
        '   when the guidelines are updated.',
        '(Copyright check if it makes images.)'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'privacy-ai': {
    quiz: [
      {
        q: 'Which principle do <b>both</b> GDPR and Japan’s APPI share?',
        o: [
          'Personal data may be used for any purpose once collected',
          'Use personal data for a clear, stated purpose',
          'Data may never leave the country',
          'Only paper records are covered'
        ],
        a: 1,
        why: 'Both expect a clear purpose that people are told about. GDPR also needs a lawful basis for each use; APPI asks you to specify and notify or publish the purpose of use.'
      },
      {
        q: 'Sora Bank wants an AI that summarises support tickets. Which fields should it keep under data minimisation?',
        o: [
          'All fields, in case a future model needs them',
          'Name, email and phone, so summaries are personal',
          'The message text (with names masked) and the product — what the purpose needs',
          'Only the account number'
        ],
        a: 2,
        why: 'Minimisation means only the data the purpose needs. Name, email, account number and phone add risk without helping a summary.'
      },
      {
        q: 'A customer asks to be deleted. Their tickets were used to train the summary model. What is the best response?',
        o: [
          'Ignore it: once data is in a model, rights no longer apply',
          'Delete the ticket only; training data does not count',
          'Delete from stores and logs, remove from the training set before the next run, and consider retraining or output filters',
          'Delete the whole model at once, every time'
        ],
        a: 2,
        why: 'The request must reach every copy, including training data. Models are harder: plan for it with traceable training data, scheduled retraining and output filters. Reply within the time the law sets.'
      },
      {
        q: 'The model writes: “customer may be in money trouble.” Why does this matter for privacy?',
        o: [
          'It does not: it is only a guess',
          'Inferences about a person can be personal data too, and may be sensitive',
          'Only names are personal data',
          'It matters only if the guess is wrong'
        ],
        a: 1,
        why: 'Inferred information about an identifiable person can be personal data. Don’t generate it unless the purpose needs it.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team in Osaka wants to send customer emails from Japan and the EU to a cloud AI vendor abroad to train a reply-suggestion model. Write the privacy checklist you would run before saying yes. (General education, not legal advice.)',
      hint: 'Go stage by stage: purpose and lawful basis, minimisation, security and retention, rights requests, AI-specific risks, cross-border transfer, and the vendor contract. Is a DPIA needed?',
      solution: [
        '# Privacy checklist (model answer)',
        '- Purpose written down; covered by our',
        '  APPI purpose of use + a GDPR lawful',
        '  basis (or we update notices first)',
        '- Minimise: drop names, emails, numbers;',
        '  mask what is left in the text',
        '- Security + a retention period',
        '- Rights: can we find and remove one',
        '  person from the training set?',
        '- Risks: memorised data in suggestions?',
        '  add output filters, test for leaks',
        '- Transfer: where is it stored? APPI',
        '  consent or safeguards; GDPR adequacy',
        '  or contract clauses',
        '- Vendor: no training on our data for',
        '  their own models; deletion on exit',
        '- DPIA: yes, many people + AI'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'ai-management-system': {
    quiz: [
      {
        q: 'What is ISO/IEC 42001?',
        o: [
          'A test that proves one AI model is accurate',
          'A standard for an AI management system: policy, roles, risk, controls, audit and improvement',
          'The EU law on artificial intelligence',
          'A programming standard for neural networks'
        ],
        a: 1,
        why: 'ISO/IEC 42001 (published 2023) sets requirements for how an organisation governs its AI as a management system. It can be certified, but it does not certify a single model.'
      },
      {
        q: 'Why is it easy to run ISO/IEC 42001 next to ISO/IEC 27001?',
        o: [
          'They are the same standard with a new name',
          'They share the same high-level structure (context, leadership, planning, support, operation, evaluation, improvement)',
          '27001 already covers all AI risks',
          'Only one of them can be audited'
        ],
        a: 1,
        why: 'ISO management system standards share one structure, so policy, internal audit and management review can often be combined.'
      },
      {
        q: 'Nimbus’s internal audit finds a model was changed without approval. In plan–do–check–act, what should happen in <b>Act</b>?',
        o: [
          'Write a note that it was fine',
          'Fix the root cause (e.g. the release pipeline blocks unapproved models) and check it works',
          'Wait for the external auditor to find it',
          'Remove the model from the inventory so it is out of scope'
        ],
        a: 1,
        why: 'Act means corrective action on the cause, not just the symptom — then the loop starts again.'
      },
      {
        q: 'A customer says: “You are certified, so all your AI models are safe.” What is the most accurate reply?',
        o: [
          '“Yes, certification guarantees every model is safe.”',
          '“Certification shows we run an audited AI management system for the stated scope; each model is still assessed and monitored.”',
          '“Certification is only about information security.”',
          '“Certification means the government approved our AI.”'
        ],
        a: 1,
        why: 'A certificate covers the management system within a scope. It is evidence of a working process, not a guarantee about every output.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are asked to start an AI management system at a 300-person company with six AI systems and no structure yet. Sketch your first-year plan as plan–do–check–act. (General education, not legal advice.)',
      hint: 'Plan: scope, policy, roles, risk and impact assessments, objectives. Do: controls and training. Check: monitoring, internal audit, management review. Act: corrective actions.',
      solution: [
        '# First-year AIMS plan (model answer)',
        'PLAN (months 1–3)',
        '- Scope: 3 highest-risk AI systems',
        '- AI policy signed by the CEO',
        '- Roles: AIMS manager + owner/system',
        '- Risk + impact assessment per system',
        '- 2–3 measurable objectives',
        'DO (months 3–8)',
        '- Controls: data checks, approval',
        '  before release, vendor checks',
        '- Training for owners and users',
        'CHECK (months 8–10)',
        '- Monitoring reviews, internal audit',
        '- Management review of results',
        'ACT (months 10–12)',
        '- Fix causes of findings',
        '- Widen the scope for next year'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
