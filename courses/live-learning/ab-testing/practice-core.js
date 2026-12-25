/* Experimentation & A/B Testing track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'why-experiment': {
    quiz: [
      { q: 'Conversion rose from 4.0% to 4.6% the month a feature launched. What can you conclude?', o: ['The feature added 0.6 points', 'Nothing yet: season, ads and prices changed too', 'The feature added 15%, minus a small margin', 'The feature failed, because 4.6% is still low'], a: 1,
        why: 'A before/after comparison mixes the launch with everything else that changed between the two periods. In the lesson, a control group showed that only 0.1 of the 0.6 points came from the button.' },
      { q: 'Users who tapped a new button convert at 9.0%, others at 3.8%. Why is this not the button’s effect?', o: ['The sample is too small', 'The button was only shown on mobile', 'Users chose to tap it, and keen buyers tap more anyway', 'Conversion should be measured per session'], a: 2,
        why: 'This is self-selection: the people who use a feature already differ from those who do not. Only random assignment makes the two groups alike.' },
      { q: 'What does random assignment guarantee?', o: ['The treatment will win', 'Both groups are identical in every user', 'No user sees both versions', 'Groups are alike on average, in known and unknown ways'], a: 3,
        why: 'Chance decides who gets the change, so loyalty, device, region and everything else balance on average. The only systematic difference left is the change itself.' },
      { q: 'Why must control and treatment run at the same time?', o: ['So both are hit by the same season, sales and news', 'Because the database can only store one version', 'To halve the cost of the test', 'Regulators require it'], a: 0,
        why: 'Running them side by side means outside events (a year-end sale, a TV ad) hit both arms equally, so they cancel out of the comparison.' }
    ],
    tryit: {
      task: '<b>Split the credit.</b> November conversion was 4.0%, December 4.6%. A December control group converted at 4.5% and treatment at 4.6%. Print how many points come from the season and how many from the feature.',
      hint: 'Season = control in December − November. Feature = treatment − control. The two add up to the full before/after change.',
      solution: [
        'NOV = 0.040',
        'CONTROL, TREAT = 0.045, 0.046',
        'season = CONTROL - NOV',
        'feature = TREAT - CONTROL',
        'print(f"season {season * 100:.1f} pts, feature {feature * 100:.1f} pts")',
        '# season 0.5 pts, feature 0.1 pts'
      ].join('\n'),
      lang: 'python'
    }
  },

  'hypothesis-metrics': {
    quiz: [
      { q: 'Which is a testable hypothesis?', o: ['Users will like the new design', 'Lowering free delivery to ¥3,000 raises orders per visitor over 14 days', 'The new design is better', 'We should try free delivery'], a: 1,
        why: 'A good hypothesis names the change, the expected effect and how it is measured, so a result can prove it wrong. The others cannot fail.' },
      { q: 'Why choose exactly one primary metric before the test?', o: ['Dashboards can show only one', 'Secondary metrics are always noisy', 'So nobody can pick a winner from many metrics afterwards', 'Because guardrails need it'], a: 2,
        why: 'With several deciding metrics, one will move by chance and people will pick it. One pre-chosen metric makes the decision honest.' },
      { q: 'Orders per visitor rose 3.2% (rule: ≥ 2%), but profit per visitor fell 1.8% (guardrail: no worse than −0.5%). What does the rule say?', o: ['Do not ship: a guardrail failed', 'Ship: the primary metric passed', 'Ship to half the users', 'Re-run until both pass'], a: 0,
        why: 'Guardrails can veto. The decision rule was written first: the primary must clear its bar and no guardrail may fall more than 0.5%.' },
      { q: 'Which is the best guardrail for a free-delivery test?', o: ['Clicks on the banner', 'Number of page views', 'Time on site', 'Profit per visitor'], a: 3,
        why: 'Free delivery can raise orders while giving away margin. Profit per visitor protects what the business cannot afford to lose.' }
    ],
    tryit: {
      task: '<b>Apply the rule.</b> Control: 0.0500 orders per visitor, ¥600 profit per order. Treatment: 0.0516 orders, ¥571 profit per order. Ship if orders per visitor rise ≥ 2% and profit per visitor falls no more than 0.5%. Print both changes and the decision.',
      hint: 'Profit per visitor = orders per visitor × profit per order. Compare each change with its threshold.',
      solution: [
        'A = {"opv": 0.0500, "profit": 600}',
        'B = {"opv": 0.0516, "profit": 571}',
        'lift = B["opv"] / A["opv"] - 1',
        'guard = (B["opv"] * B["profit"]) / (A["opv"] * A["profit"]) - 1',
        'ship = lift >= 0.02 and guard >= -0.005',
        'print(f"{lift:+.1%} {guard:+.1%} ship={ship}")',
        '# +3.2% -1.8% ship=False'
      ].join('\n'),
      lang: 'python'
    }
  },

  'randomisation-units': {
    quiz: [
      { q: 'Why assign arms with a hash of salt + user id instead of a random number each visit?', o: ['Hashes are more random', 'The same user always lands in the same arm, with no lookup', 'It makes the test finish sooner', 'It hides the arm from the user'], a: 1,
        why: 'A deterministic hash gives a stable bucket, so a returning user sees the same version, and nothing needs to be stored.' },
      { q: 'Why does each experiment get its own salt?', o: ['To make hashes faster', 'Salts are required by privacy law', 'So the same users are not in B for every test', 'So buckets go from 0 to 99'], a: 2,
        why: 'A new salt reshuffles everyone, so tests do not stack on the same group of users.' },
      { q: 'A test randomises users, and the analysis treats 9,000 page views from 1,000 users as independent. What goes wrong?', o: ['Nothing; more data is better', 'The averages are wrong', 'The test runs too long', 'The error bars come out too narrow'], a: 3,
        why: 'Page views from one person are correlated. The independent units are the 1,000 users, so treating views as independent understates the uncertainty.' },
      { q: 'When is randomising by city or area better than by user?', o: ['When users affect each other, e.g. sharing drivers or stock', 'When the site has little traffic', 'When the change is visual', 'Never; user is always better'], a: 0,
        why: 'Cluster randomisation avoids interference between arms, at the cost of having far fewer units.' }
    ],
    tryit: {
      task: '<b>Build the assignment.</b> Write <code>bucket(salt, user)</code> with a stable hash (use <code>hashlib.md5</code>, not the built-in <code>hash()</code>) giving 0–99, and <code>arm()</code> that returns "B" for buckets below 50. Check that a user gets the same arm twice, and count the split for 10,000 users.',
      hint: 'int(hashlib.md5(text.encode()).hexdigest(), 16) % 100 gives a stable bucket. Python’s hash() of a string changes between runs.',
      solution: [
        'import hashlib',
        'def bucket(salt, user):',
        '    h = hashlib.md5(f"{salt}:{user}".encode()).hexdigest()',
        '    return int(h, 16) % 100',
        'def arm(salt, user):',
        '    return "B" if bucket(salt, user) < 50 else "A"',
        'assert arm("reorder-v1", "u103") == arm("reorder-v1", "u103")',
        'b = sum(arm("reorder-v1", f"u{i}") == "B" for i in range(10_000))',
        'print(b, 10_000 - b)   # close to 5,000 each'
      ].join('\n'),
      lang: 'python'
    }
  }
});
