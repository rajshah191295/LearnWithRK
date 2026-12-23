/* AI Governance & Regulation track — "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ai-inventory': {
    quiz: [
      {
        q: 'Why does an AI inventory list <b>uses</b> rather than tools?',
        o: [
          'Tools are too hard to name',
          'One tool used for two purposes can carry two very different risks',
          'Vendors require it',
          'It makes the list shorter'
        ],
        a: 1,
        why: 'The same model can draft slides (low risk) and rank applicants (high risk). Risk follows the use.'
      },
      {
        q: 'With the lesson’s rule (R and D → high; P or C → medium; else low), how is a customer-facing price-suggestion tool with no personal data and no decisions about people classified?',
        o: [
          'High',
          'Low',
          'Medium',
          'Prohibited'
        ],
        a: 2,
        why: 'It is customer-facing (C), so medium. It does not decide about jobs, money or rights for a person, so not high.'
      },
      {
        q: 'A risk has likelihood 3 and impact 4. What is its score and band in the lesson?',
        o: [
          '7 · amber',
          '12 · red',
          '12 · amber',
          '34 · red'
        ],
        a: 1,
        why: '3 × 4 = 12, and 12 or more is red in the lesson’s bands.'
      },
      {
        q: 'After controls, the CV-screener risk goes from L3×I5 = 15 to L2×I5 = 10. What does this show?',
        o: [
          'Controls usually cut likelihood; the impact of a wrong hiring decision stays high',
          'The controls failed',
          'Impact always falls to 1 after controls',
          'The risk can now be deleted'
        ],
        a: 0,
        why: 'Bias tests and human review make harm less likely, but if it happens it still matters a lot — so the risk stays amber and is still watched.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Marlow Insurance (fictional) lists these AI uses: (1) a model that suggests claim payouts, (2) an AI email-drafting tool for staff, (3) a website chatbot, (4) a fraud-alert model that freezes payments. Write an inventory row header, triage each with P/R/D/C, give a tier, and write one register risk with L × I for the highest one.',
      hint: 'P = personal data, R = jobs/money/rights, D = decides or strongly shapes, C = customer-facing. R and D → high; P or C → medium. Then pick one risk and score likelihood and impact from 1 to 5.',
      solution: '# Model answer\nColumns: use · owner · purpose · vendor · data ·\n  people affected · P R D C · tier · review date\n1. Claim payouts: P✓ R✓ D✓ C✗ → HIGH\n2. Email drafts: P✓ R✗ D✗ C✗ → MEDIUM\n3. Chatbot: P✓ R✗ D✗ C✓ → MEDIUM\n4. Payment freeze: P✓ R✓ D✓ C✓ → HIGH\nRisk: honest customers’ payments frozen\n  L3 × I5 = 15 (red) → control: a person reviews\n  before freezing, 24h target → L2 × I4 = 8\n(General education, not legal advice.)',
      lang: 'notes'
    }
  },
  'impact-assessment': {
    quiz: [
      {
        q: 'When is the best time to do an AI impact assessment?',
        o: [
          'Only after a complaint',
          'Once a year, whatever happens',
          'Before launch, and again when the purpose, data or model changes a lot',
          'Only if a regulator asks'
        ],
        a: 2,
        why: 'Early is cheap: the design can still change. Big changes reopen the assessment.'
      },
      {
        q: 'In the pilot, 120 returns were flagged and 30 were confirmed fraud. What share of flags were right?',
        o: [
          '25%',
          '30%',
          '75%',
          '4%'
        ],
        a: 0,
        why: '30 ÷ 120 = 25%. So 90 of the 120 flagged people were honest customers.'
      },
      {
        q: 'Why was postcode removed from the model?',
        o: [
          'It made the model slower',
          'It was acting as a proxy for area, so some areas were flagged far more often',
          'Postcodes are always illegal to use',
          'Customers asked for it'
        ],
        a: 1,
        why: 'A proxy feature can bring in unfair differences between groups. Removing it (with the other changes) cut the gap ratio from 2.00 to 1.06.'
      },
      {
        q: 'Which statement about related assessments is right (as of 2026)?',
        o: [
          'A DPIA is only needed for AI systems',
          'A FRIA replaces all privacy work',
          'Assessments are optional for every organisation everywhere',
          'A GDPR DPIA covers high-risk processing of personal data; the EU AI Act asks some deployers of high-risk AI for a fundamental-rights impact assessment'
        ],
        a: 3,
        why: 'They have different triggers and scope. Many teams run one joined-up assessment that feeds both. Check details with your legal and privacy teams — general education, not legal advice.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Harbour City Council (fictional) wants an AI tool that ranks applications for social housing to help staff work faster. Outline an impact assessment in six short sections, with one number you would measure and the limit you would set before the pilot.',
      hint: 'Describe (purpose, data, decision role) · People (applicants, staff, groups) · Harms (wrong ranking, unfair gaps, over-trust) · Measure (what metric, which groups) · Mitigate (design changes) · Decide (go/conditions/no-go, who signs, review date). Also: which related assessments might apply?',
      solution: '# Model answer\n1. Describe: ranks applications; staff decide;\n   data: household, need, waiting time\n2. People: applicants, caseworkers; groups by\n   age, disability, language, area\n3. Harms: urgent need ranked low; gaps between\n   groups; staff rubber-stamp the ranking\n4. Measure: on 1,000 past cases, % of urgent\n   cases ranked in top 20% per group; limit:\n   no group below 90%, gap ratio ≤ 1.25\n5. Mitigate: no proxies (postcode), staff see\n   reasons, urgent-need override, appeals\n6. Decide: conditions + review in 3 months\nRelated: DPIA (personal data); likely FRIA as a\npublic body using high-risk AI — check with legal\n(General education, not legal advice.)',
      lang: 'notes'
    }
  },
  'transparency-docs': {
    quiz: [
      {
        q: 'Which document best fits <b>internal reviewers</b> before launch?',
        o: [
          'A model card',
          'A one-line chat notice',
          'A marketing brochure',
          'The terms of service'
        ],
        a: 0,
        why: 'A model card gives reviewers intended use, out-of-scope uses, data, results by group, limitations, owner and version.'
      },
      {
        q: 'Helper scores EN 94.0% (n=500), JA 88.0% (n=200), ES 81.0% (n=100). Overall is 90.9%. What is the main lesson?',
        o: [
          'The model is fine because the overall score is above 90%',
          'Spanish should be removed from the test set',
          'The overall score hides weaker groups; report each group and act on the gaps',
          'Only the Japanese score matters'
        ],
        a: 2,
        why: 'English is most of the test set, so it dominates the average. Disaggregated results show Spanish needs action.'
      },
      {
        q: 'What should a person affected by an AI-assisted decision get?',
        o: [
          'The model’s source code',
          'A plain reason and a way to explain or challenge the decision',
          'Nothing; decisions are final',
          'A link to the model card only'
        ],
        a: 1,
        why: 'People need to understand the main reason and know who decides and how to appeal.'
      },
      {
        q: 'Card v2.2 says “English only” but the bot now answers in Japanese. What is the best fix?',
        o: [
          'Delete the card',
          'Leave it; reviewers will notice',
          'Add a note in the chat instead',
          'Update the card in the same release checklist as the model, with a version and date'
        ],
        a: 3,
        why: 'A stale card misleads. Keep the card versioned with the model and update it on every release.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a half-page model card for “ShelfSense” (fictional), a model that predicts which store shelves will be empty tomorrow so staff can restock. Include all six sections and one result split by group (choose the groups).',
      hint: 'Intended use · out-of-scope · data · evaluation by group (store size? product type? region?) · limitations with an action · owner and version. Keep it short and plain.',
      solution: '# Model card · ShelfSense · v1.0 · 2026-12\nIntended use: daily restock list for store staff\nOut of scope: staff performance reviews,\n  supplier penalties, price changes\nData: 18 months of shelf scans + sales, 40 stores\nEvaluation (empty shelves caught):\n  large stores 91% · small stores 78%\nLimitations: weaker in small stores and on\n  holidays → small stores also get a manual\n  check list; retrain after holiday season\nOwner: Ops analytics lead · next review: Q2\n(General education, not legal advice.)',
      lang: 'notes'
    }
  }
});
