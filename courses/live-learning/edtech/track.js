/* Education & EdTech track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. People, companies and figures are fictional examples; Japan facts are structural, as of 2026.
 * General education, not legal advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Board of education', '教育委員会 kyouiku iinkai · buys and runs systems for public schools'],
        ['Cram school', '学習塾 gakushuu juku · private after-school classes, often for entrance exams'],
        ['Course of Study', '学習指導要領 gakushuu shidou youryou · national curriculum standard'],
        ['Fiscal year', '年度 nendo · April to March, for schools and public budgets'],
        ['Tender', '入札 nyuusatsu · formal, rule-based public purchase'],
        ['Digital textbook', 'デジタル教科書 dejitaru kyoukasho · textbook delivered on a device'],
        ['Formative / summative assessment', '形成的評価 / 総括的評価 · during learning / at the end'],
        ['Personal information', '個人情報 kojin jouhou · data that identifies a person']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like, rough guide)',
      rows: [
        ['Activation rate', 'Logged in at least once ÷ licensed · high in the first month; low means set-up problems'],
        ['Weekly active rate', 'Did real learning this week ÷ licensed · steady across the term, per class'],
        ['Teacher adoption', 'Teachers assigning work weekly ÷ licensed teachers · the earliest signal in schools'],
        ['Completion', 'Assigned units finished ÷ assigned · tracked per class, not only on average'],
        ['Learning gain', '(post − pre) − (comparison post − pre) · positive against a similar group'],
        ['MRR / ARR', 'Recurring revenue a month / a year · ARR = MRR × 12'],
        ['Churn and LTV', 'LTV ≈ price × (1 ÷ monthly churn) · LTV ÷ CAC of 3× or more is a common target'],
        ['Net revenue retention', '(start ARR − lost + expansion) ÷ start ARR · above 100% means customers grow']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['SIS (校務支援システム)', 'Record of enrolment, classes, attendance, guardians · the source of rosters'],
        ['LMS', 'Courses, assignments, submissions, gradebook · the hub other tools plug into'],
        ['Identity / SSO', 'One account per person (SAML, OpenID Connect) · switch off in one place'],
        ['OneRoster', 'Standard for sending rosters and grades between systems'],
        ['LTI', 'Launch a tool inside the LMS, user already known; grade passback with LTI Advantage'],
        ['xAPI / Caliper', 'Standard shapes for learning events: who did what, when, with what result'],
        ['Data warehouse', 'Joins SIS, LMS and tool data by one student ID · feeds dashboards']
      ]
    },
    {
      h: 'Assessment and learning design',
      rows: [
        ['Difficulty p', 'Correct ÷ test-takers · most useful between about 0.3 and 0.8'],
        ['Discrimination D', 'Top-group share correct − bottom-group share · 0.3+ good, negative: check the key'],
        ['Mastery rule', 'For example 4 of the last 5 correct · then schedule spaced reviews'],
        ['Spaced review', 'Reviews at growing gaps (1, 3, 7, 14 days) to slow forgetting'],
        ['Adaptive path', 'When stuck, check the prerequisite, fix the gap, return to the goal']
      ]
    },
    {
      h: 'Risk, privacy and AI (structure, as of 2026)',
      rows: [
        ['Japan', 'Act on the Protection of Personal Information; ministry guidelines for school information security'],
        ['US', 'FERPA: student education records · COPPA: parental consent for children under 13 online'],
        ['EU', 'GDPR: parental consent for online services below 16, or a national age not under 13'],
        ['Controls', 'Collect the minimum · role-based access · no ads · delete on time · breach plan'],
        ['Generative AI', 'Strip personal data · hints not answers · output checks · teacher review · evaluation set']
      ]
    },
    {
      h: 'Japan market rhythm',
      rows: [
        ['Spring (Apr–Jun)', 'New school year; pilots and demos with boards of education'],
        ['Summer–autumn', 'Budget requests: the vendor\'s quote must be in them'],
        ['Winter (Dec–Feb)', 'Budget vote, tenders; entrance exams in January–February: avoid changes'],
        ['March', 'Spring break: accounts, rosters, training before April'],
        ['GIGA School', 'One device per student (mostly 2020–21); replacement from the mid-2020s']
      ]
    }
  ],
  project: {
    title: 'A pilot proposal for a city board of education',
    intro: 'Sakuragawa City (fictional) is choosing a maths practice platform for its 18 public junior high schools. You are the vendor\'s education consultant. Write a 2–3 page proposal for a one-term pilot that the board could put into its budget request: who it serves, how it fits the school systems, how student data is protected, and how success will be measured.',
    steps: [
      '<b>Map the buyers.</b> List who pays, who decides and who uses (board, principals, maths teachers, students, parents) and what each needs to see.',
      '<b>Place the product.</b> Show where it sits on the education value chain and how it maps to the Course of Study for each grade.',
      '<b>Draw the systems.</b> Sketch SIS → identity → LMS → your tool → data warehouse, naming the standard on each arrow (OneRoster, SSO, LTI, xAPI or Caliper).',
      '<b>Protect the data.</b> Write a one-page data inventory by tier, with access by role, retention, deletion at contract end and a breach plan.',
      '<b>Price it.</b> Pilot: 3 schools × 300 students; propose a per-student yearly price and show the full-city ARR if all 18 schools join.',
      '<b>Define success.</b> Pick 5 KPIs in chain order with targets (teacher adoption, weekly active, completion, learning gain against comparison classes, and a go / no-go gate).',
      '<b>Plan the calendar.</b> Work backwards from April: pilot term, results, budget request, tender, spring-break set-up.'
    ],
    starter: [
      '# Pilot proposal: Sakuragawa City junior high maths',
      '## 1. Who pays, decides, uses',
      '## 2. Fit with the curriculum and value chain',
      '## 3. Systems and standards (diagram)',
      '## 4. Student data protection',
      '## 5. Price and ARR',
      '## 6. KPIs, targets and the gate',
      '## 7. Calendar to April'
    ].join('\n'),
    done: [
      'Payer, decider and user are named, with one message for each decider.',
      'The systems diagram names a standard (or a manual step) on every arrow.',
      'The data section covers tiers, role-based access, deletion at contract end and a breach plan.',
      'The ARR maths is shown: schools × students × price, for the pilot and the full city.',
      'Every KPI has a formula, a target and a reason; learning gain uses a comparison group.',
      'The calendar puts the quote in the budget request and set-up in the spring break.'
    ],
    stretch: [
      'Add an item-analysis plan: how you will report p and D for the city test items after the pilot.',
      'Add a generative-AI hint tutor to the proposal with its guardrails and an evaluation set.',
      'Write the exam-day runbook for the city\'s online end-of-term test, with peak logins and capacity.'
    ]
  }
};
