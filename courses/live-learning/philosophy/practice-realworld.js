/* Human Philosophy track — "Check yourself" quizzes and "Try it" tasks for the Real-world lessons
 * (ph-ethics-at-work, ph-ai-ethics, ph-argument-mapping, ph-meaning-of-work). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ph-ethics-at-work': {
    quiz: [
      {
        q: 'Corvane sold 200,000 K2 kettles and 1 in 10,000 can overheat. How many overheats should they expect?',
        o: ['2', '200', '10', '20'],
        a: 3,
        why: 'Expected cases = number × probability = 200,000 × 1/10,000 = 20.'
      },
      {
        q: 'Option B costs €750k and prevents 5 overheats; option C costs €2.4M and prevents 16. What does the cost per overheat prevented show?',
        o: [
          'Both cost €150k per overheat prevented, but only C prevents most of them',
          'B is three times cheaper per overheat prevented',
          'C is three times cheaper per overheat prevented',
          'The numbers cannot be compared'
        ],
        a: 0,
        why: '€750k ÷ 5 = €150k and €2.4M ÷ 16 = €150k. C is not less efficient; it simply prevents more harm.'
      },
      {
        q: 'Which lens does the <b>newspaper test</b> (“could we explain this openly?”) belong to in the lesson?',
        o: [
          'Consequences: it counts the overheats',
          'Virtue: what would an honest, brave company do in public?',
          'Duties to shareholders only',
          'The law: what the regulator requires'
        ],
        a: 1,
        why: 'It is a quick test of character. A choice you would be ashamed to explain in public is rarely what a person of integrity would do.'
      },
      {
        q: 'What does the lesson recommend when the three lenses <b>disagree</b>?',
        o: [
          'Always follow the consequences lens',
          'Choose the cheapest option',
          'Name the trade-off, choose, and write down the reasons',
          'Wait until all three lenses agree'
        ],
        a: 2,
        why: 'No formula settles a real clash. A recorded, reasoned choice can be explained, checked and learned from.'
      }
    ],
    tryit: {
      task: '<b>Your turn:</b> Pellmart (fictional) finds that 50,000 customer logins leaked. About 1 in 500 accounts is likely to be misused. Options: <b>A</b> say nothing and fix the hole; <b>B</b> warn only accounts with odd activity; <b>C</b> warn everyone and force a password reset. Write a short decision memo using the four steps.',
      hint: 'Step 1: stakeholders. Step 2: options. Step 3: expected cases (50,000 ÷ 500), then consequences, duties and virtue for each option. Step 4: decision and reasons.',
      solution: [
        '# Model answer · Pellmart login leak',
        '1. Affected: customers, support staff, owners, regulator',
        '2. Options: A silent fix · B warn some · C warn all + reset',
        '3. Expected misuse: 50,000 ÷ 500 = 100 accounts',
        '   Consequences: A leaves ~100 at risk; C protects most',
        '   Duties: customers have a right to know; A hides it',
        '   Virtue: newspaper test fails for A; B looks timid',
        '4. Decision: C. Cost: support load and some trust,',
        '   but honest and lowest harm. Reasons recorded;',
        '   review in 30 days (misuse cases, complaints).'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'ph-ai-ethics': {
    quiz: [
      {
        q: '30% of applicants under 40 pass, and 21% of those 40 and over. What is the pass-rate ratio, and what does the rule of thumb say?',
        o: [
          '0.70 — below 0.8, so the tool should be flagged',
          '0.90 — above 0.8, so it is fine',
          '1.43 — above 0.8, so it is fine',
          '0.09 — below 0.8, so it should be flagged'
        ],
        a: 0,
        why: 'Ratio = lower rate ÷ higher rate = 21% ÷ 30% = 0.70. The four-fifths rule of thumb flags anything below 0.8.'
      },
      {
        q: 'The screener never saw applicants’ ages. Why did it still treat older applicants worse?',
        o: [
          'Older applicants sent fewer CVs',
          'It learned from past hires, and “graduation year” acted as a stand-in (proxy) for age',
          'The 0.8 rule is too strict for AI tools',
          'Random noise in a sample of 1,000'
        ],
        a: 1,
        why: 'Removing a sensitive field is not enough when another feature carries the same information. The model copied the pattern in ten years of past decisions.'
      },
      {
        q: 'A manager says “The model decided, not us.” Which idea from the track does the lesson use to answer this?',
        o: [
          'Utilitarian calculus',
          'The Middle Way',
          'Sartre’s bad faith: pretending a human choice was not a choice',
          'Stoic acceptance of what is not up to us'
        ],
        a: 2,
        why: 'People chose the data, the features and where to use the tool. Accountability means a named person answers for it.'
      },
      {
        q: 'After retraining, 108 of 400 older applicants pass (under-40 rate still 30%). What is the new ratio?',
        o: ['0.70', '0.80', '1.00', '0.90'],
        a: 3,
        why: '108 ÷ 400 = 27%, and 27% ÷ 30% = 0.90, which is above the 0.8 rule of thumb.'
      }
    ],
    tryit: {
      task: '<b>Audit it:</b> Fernway Credit (fictional) uses a model to approve small loans. Group X: 300 of 600 approved. Group Y: 140 of 400 approved. Compute both rates and the ratio, then write a short audit plan that covers all five checks from the lesson.',
      hint: 'Rate = approved ÷ applied. Ratio = lower rate ÷ higher rate; compare with 0.8. Then: fairness, transparency, accountability, human oversight, privacy.',
      solution: [
        '# Model answer · Fernway loan model',
        'X: 300 / 600 = 50%   Y: 140 / 400 = 35%',
        'Ratio 35 ÷ 50 = 0.70 → below 0.8: flag it',
        '',
        'Fairness: look for proxies (postcode, job gaps);',
        '  remove or fix them, retrain, measure again',
        'Transparency: tell applicants a model is used',
        '  and the main reasons for a refusal',
        'Accountability: name an owner (e.g. Head of Credit)',
        'Human oversight: a person reviews refusals on appeal',
        'Privacy: drop data the decision does not need',
        'Repeat the audit every quarter'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'ph-argument-mapping': {
    quiz: [
      {
        q: 'In an argument map, what is a <b>hidden assumption</b> (co-premise)?',
        o: [
          'An objection raised by the other side',
          'An unstated claim that a reason needs in order to support the conclusion',
          'A piece of evidence from a pilot',
          'The final decision of the meeting'
        ],
        a: 1,
        why: '“Fewer days, deeper focus” only supports a four-day week if output per hour rises enough. The map makes that assumption visible so it can be tested.'
      },
      {
        q: 'In the 6-week pilot, hours went 40 → 32 and tasks 100 → 96. What happened to tasks per hour?',
        o: ['2.4 → 3.0 (+25%)', '2.5 → 2.4 (−4%)', '2.5 → 3.0 (+20%)', '100 → 96 (−4%)'],
        a: 2,
        why: '100 ÷ 40 = 2.5 and 96 ÷ 32 = 3.0, a 20% rise — enough to cover the 20% cut in hours almost fully.'
      },
      {
        q: 'In the map, the Friday rota (2 of 10 staff) is a <b>rebuttal</b>. What does a rebuttal attack?',
        o: ['The claim', 'A reason', 'The evidence', 'An objection'],
        a: 3,
        why: 'Objections attack the claim; rebuttals attack objections. Here the rota answers “clients phone on Fridays”.'
      },
      {
        q: 'Why does the team end with “a 3-month trial, then review” instead of “move to a four-day week”?',
        o: [
          'The evidence supports a smaller step, so they qualify the claim to match it',
          'Reason 2 (hiring) turned out to be the strongest',
          'The Friday objection could not be answered',
          'Argument maps never allow a yes or no decision'
        ],
        a: 0,
        why: 'R1 is backed by a short pilot, R2 has no evidence, O1 is answered. A time-boxed trial matches that strength and produces more data.'
      }
    ],
    tryit: {
      task: '<b>Map it:</b> At Brightloom (fictional), Sam claims “We should rewrite the app in a new framework.” Facts: pages load in 4.2 s (target 2 s); the team believes a rewrite will make it faster; no one has measured where the time goes; a rewrite would take 6 months; customers want two new features this quarter. Write the map as notes: claim, reasons, hidden assumptions, objections, rebuttals, evidence and a qualified claim.',
      hint: 'Which reason depends on an untested assumption? Which objection is strong? What smaller, testable step would the evidence support?',
      solution: [
        '# Model answer · argument map',
        'Claim: rewrite the app in a new framework',
        'R1: pages are slow (4.2 s vs 2 s target) ✓ measured',
        '- hidden assumption: the framework causes the delay',
        '  → no evidence: nobody profiled the pages',
        'O1: 6 months with no new features',
        'O2: customers want 2 features this quarter',
        '- rebuttal? none yet',
        'Weigh: R1 real problem, cause unknown; O1/O2 strong',
        'Qualified claim: profile the 3 slowest pages first,',
        '  fix the top cause, then decide on a rewrite'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'ph-meaning-of-work': {
    quiz: [
      {
        q: 'Offer A pays ¥9.0M for 55-hour weeks; offer B pays ¥6.6M for 42-hour weeks (48 weeks a year). What does the per-hour view show?',
        o: [
          'A pays 36% more per hour',
          'B pays more per hour',
          'A pays 36% more a year, but only about 4% more per hour (¥3,409 vs ¥3,274)',
          'They pay exactly the same per hour'
        ],
        a: 2,
        why: '9,000,000 ÷ (55 × 48) ≈ ¥3,409 and 6,600,000 ÷ (42 × 48) ≈ ¥3,274. Most of A’s extra pay is paid for with extra hours.'
      },
      {
        q: 'How does the lesson use Epicurus’ question “how much is <b>enough</b>?”',
        o: [
          'Always take the highest salary',
          'Ignore money completely',
          'Ask both employers for a raise',
          'Dana needs ¥5.5M; both offers clear it, so money beyond that gets weight 3, not 5'
        ],
        a: 3,
        why: 'Epicurus taught that once needs are met, more brings less happiness. Money still counts, but less than it would below “enough”.'
      },
      {
        q: 'What did Marx mean by <b>alienation</b> at work?',
        o: [
          'Work cut off from what it makes and whom it serves',
          'Working too many hours a week',
          'Earning less than your colleagues',
          'Working in a foreign country'
        ],
        a: 0,
        why: 'In the 1844 manuscripts, alienated workers are cut off from the product, the process, other people and themselves. Offer B lets Dana see the clinics use the app.'
      },
      {
        q: 'With pay weighted 4 instead of 3, the totals become A 39, B 40. What should Dana conclude?',
        o: [
          'The matrix is broken and should be thrown away',
          'It is a close call that depends on one weight, so Dana must still judge, choose and own the choice',
          'A clearly wins',
          'Keep changing weights until the preferred offer wins'
        ],
        a: 1,
        why: 'A sensitivity test shows how fragile the result is. The score organises reasons; as Sartre would say, the choice is still Dana’s.'
      }
    ],
    tryit: {
      task: '<b>Weigh a choice:</b> Leo (fictional) can stay in a job or start a one-year master’s. Weights: cost 2, growth 4, time 2, people 2. Scores (1–5) — stay: cost 4, growth 2, time 3, people 4; master’s: cost 2, growth 5, time 3, people 3. Compute both totals, then test it with growth 3 and cost 3. Add one line each from Epicurus, Aristotle and Sartre.',
      hint: 'Total = Σ weight × score; the maximum is 10 × 5 = 50. For the test, change only those two weights and recompute.',
      solution: [
        '# Model answer',
        'Stay:     2×4 + 4×2 + 2×3 + 2×4 = 8+8+6+8 = 30',
        'Master’s: 2×2 + 4×5 + 2×3 + 2×3 = 4+20+6+6 = 36',
        'Test (growth 3, cost 3):',
        '  Stay 12+6+6+8 = 32 · Master’s 6+15+6+6 = 33',
        '→ master’s leads, but it is close',
        'Epicurus: can Leo cover needs during the year?',
        'Aristotle: which path grows Leo’s best abilities?',
        'Sartre: the score informs; Leo chooses and owns it',
        'Review after one term: what is in Leo’s control?'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
