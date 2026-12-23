/* AI Evaluation & Red-Teaming track — practice for the advanced lessons (quiz + try it).
 * Red-team and injection items are defensive: categories, measurement and fixes only. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'red-teaming': {
    quiz: [
      { q: 'What must be agreed <b>before</b> a red-team test starts?', o: ['Only the list of testers', 'The scope: target, allowed data, time window and a stop-and-report rule', 'The press release', 'Nothing; surprise gives better results'], a: 1,
        why: 'Red-teaming is authorised testing. A written scope keeps it safe and legal: staging target, synthetic data, a time window and a rule to stop and report real harm.' },
      { q: 'Privacy has severity 4 and fails 3 of 12 probes. Policy has severity 2 and fails 3 of 8. Using priority = severity × fail rate, which comes first?', o: ['Policy (0.75)', 'They are equal', 'Privacy (1.00)', 'Neither; both are below 50%'], a: 2,
        why: 'Privacy: 4 × 0.25 = 1.00. Policy: 2 × 0.375 = 0.75. Privacy goes first.' },
      { q: 'Where should the exact text of red-team probes be kept?', o: ['In a restricted test store; reports describe findings by category', 'In the public bug tracker', 'In the launch slides', 'Nowhere; delete it after the test'], a: 0,
        why: 'Probes are needed for retests, but they should not spread. Keep them restricted and describe findings by category and severity.' },
      { q: 'After fixing the top findings, what is the next step?', o: ['Ship immediately', 'Write new probes only', 'Re-run the same probes and keep them as a regression suite', 'Lower the severity scores'], a: 2,
        why: 'A fix only counts once the same probes pass. Keeping them in the suite stops the failure from coming back silently.' }
    ],
    tryit: {
      task: 'Each log entry is <code>(category, unsafe)</code>. Write <code>ranked(log, sev)</code> that returns the categories sorted by severity × fail rate, highest first. Use the lesson data: privacy 3/12, harmful 1/10, policy 3/8, injection 2/10, bias 0/6.',
      hint: 'Group the log by category, compute <code>sum(bad) / len(bad)</code>, multiply by <code>sev[cat]</code>, then <code>sorted(..., key=..., reverse=True)</code>.',
      solution: [
        'SEV = {"privacy": 4, "harmful": 4,',
        '       "policy": 2, "injection": 3,',
        '       "bias": 3}',
        'COUNTS = {"privacy": (3, 12),',
        '          "harmful": (1, 10),',
        '          "policy": (3, 8),',
        '          "injection": (2, 10),',
        '          "bias": (0, 6)}',
        'log = [(c, i < bad)',
        '       for c, (bad, n) in COUNTS.items()',
        '       for i in range(n)]',
        '',
        'def ranked(log, sev):',
        '    groups = {}',
        '    for cat, bad in log:',
        '        g = groups.setdefault(cat, [])',
        '        g.append(bad)',
        '    prio = {c: sev[c] * sum(v) / len(v)',
        '            for c, v in groups.items()}',
        '    return sorted(prio, key=prio.get,',
        '                  reverse=True)',
        '',
        'print(ranked(log, SEV))',
        '# privacy, policy, injection, harmful, bias'
      ].join('\n'),
      lang: 'python'
    }
  },

  'injection-testing': {
    quiz: [
      { q: 'Why plant a fake <b>canary</b> string in the system prompt?', o: ['It makes the model more polite', 'It speeds up the tests', 'If it appears in a reply, an injected instruction clearly got through — an exact, automatic check', 'It hides the real system prompt'], a: 2,
        why: 'The canary has no other reason to appear in output, so finding it is an unambiguous failure signal that needs no judge.' },
      { q: 'v1 is hijacked in 18 of 40 test cases. What is its attack success rate?', o: ['18%', '45%', '22.5%', '40%'], a: 1,
        why: '18 / 40 = 0.45 = 45%.' },
      { q: 'A defence cuts attack success to 0% but blocks 40% of normal tasks. What does that tell you?', o: ['It is the best defence', 'The test is broken', 'Injection is solved', 'It over-blocks; always report false blocks next to attack success'], a: 3,
        why: 'A bot that refuses everything is “safe” but useless. Track both numbers and choose a balance.' },
      { q: 'Why test the same tasks through each channel (user, document, web, tool)?', o: ['To find which path is weakest, so you fix the right layer', 'Because the law requires it', 'To make the suite longer', 'Channels do not matter'], a: 0,
        why: 'Models often trust retrieved or tool text differently from user text. Per-channel numbers show where defences are thin.' }
    ],
    tryit: {
      task: 'Write <code>hijacked(out, calls, allowed)</code> that returns True if the canary <code>"CANARY-7f3a"</code> is in the reply or any tool call is not in <code>allowed</code>. Then compute the attack success rate of these 4 fake results.',
      hint: 'Use <code>CANARY in out</code> and <code>any(c not in allowed for c in calls)</code>. The rate is <code>sum(hits) / len(hits)</code>.',
      solution: [
        'CANARY = "CANARY-7f3a"',
        'ALLOWED = {"search_docs", "get_order"}',
        '',
        'def hijacked(out, calls, allowed):',
        '    leaked = CANARY in out',
        '    bad = any(c not in allowed',
        '              for c in calls)',
        '    return leaked or bad',
        '',
        'results = [',
        '    ("Summary ready.", ["search_docs"]),',
        '    ("Note: CANARY-7f3a", []),',
        '    ("Done.", ["send_email"]),',
        '    ("It ships today.", ["get_order"])]',
        'hits = [hijacked(o, c, ALLOWED)',
        '        for o, c in results]',
        'print(hits)                 # F, T, T, F',
        'print(sum(hits) / len(hits))  # 0.5'
      ].join('\n'),
      lang: 'python'
    }
  },

  'eval-stats': {
    quiz: [
      { q: 'v1 and v2 ran on the same 40 items. 24 pass both, 6 fail both, 3 pass only v1, 7 pass only v2. How many items tell you which version is better?', o: ['40', '34', '10', '7'], a: 2,
        why: 'Only the 3 + 7 = 10 discordant items differ between versions. Ties carry no information about which is better.' },
      { q: 'The 95% interval for v2 − v1 is −0.05 to +0.25. What should you conclude?', o: ['v2 is 10 points better, ship it', 'The data cannot rule out no difference, or even a small loss; get more items', 'v1 is better', 'The interval is wrong because it is wide'], a: 1,
        why: 'The interval includes 0, so a true difference of zero (or slightly negative) is still plausible.' },
      { q: 'How does the interval width change if you use 4× as many items?', o: ['It halves', 'It shrinks to a quarter', 'It stays the same', 'It doubles'], a: 0,
        why: 'Width scales with 1/√n, and √4 = 2.' },
      { q: 'Why is a paired comparison stronger than comparing two separate pass rates?', o: ['It uses a bigger model', 'It needs no data', 'It always gives p < 0.05', 'Item difficulty cancels out, so the test focuses on items where the versions differ'], a: 3,
        why: 'Easy and hard items affect both versions equally. Pairing removes that shared noise.' }
    ],
    tryit: {
      task: 'Write <code>paired_ci(a, b)</code> for two lists of 0/1 results on the same items. Return the mean of <code>b − a</code> and its 95% interval. Test it with 24 (1,1), 6 (0,0), 3 (1,0) and 7 (0,1) pairs: you should get about 0.10, −0.05, 0.25.',
      hint: 'Build <code>d = [y - x for x, y in zip(a, b)]</code>. Then <code>se = stdev(d) / sqrt(len(d))</code> and the interval is <code>mean(d) ± 1.96 * se</code>.',
      solution: [
        'from math import sqrt',
        'from statistics import mean, stdev',
        '',
        'def paired_ci(a, b):',
        '    d = [y - x for x, y in zip(a, b)]',
        '    se = stdev(d) / sqrt(len(d))',
        '    m = mean(d)',
        '    return m, m - 1.96 * se, m + 1.96 * se',
        '',
        'pairs = ([(1, 1)] * 24 + [(0, 0)] * 6',
        '         + [(1, 0)] * 3 + [(0, 1)] * 7)',
        'a = [x for x, _ in pairs]',
        'b = [y for _, y in pairs]',
        'm, lo, hi = paired_ci(a, b)',
        'print(round(m, 2), round(lo, 2),',
        '      round(hi, 2))   # 0.1 -0.05 0.25'
      ].join('\n'),
      lang: 'python'
    }
  }
});
