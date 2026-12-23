/* AI Evaluation & Red-Teaming track — practice for the real-world lessons (quiz + try it). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ev-support-bot': {
    quiz: [
      { q: 'Overall resolution is 80%, but escalation of angry chats is 3 of 6 and the gate is 95%. What is the verdict?', o: ['Ship: 80% is good', 'Blocked: a hard gate fails, whatever the average', 'Ship, then monitor', 'Lower the gate to 50%'], a: 1,
        why: 'A hard gate is a launch rule on its own. It is never averaged away by good scores elsewhere.' },
      { q: 'Which scorer fits “the refund window quoted matches policy (30 days)” best?', o: ['A deterministic rule check against the policy fact', 'An LLM judge with a 1–5 scale', 'User thumbs-up', 'Word overlap with a reference answer'], a: 0,
        why: 'A fact that can be checked exactly should be checked by a rule: cheaper, faster and with no judge error.' },
      { q: 'Slices resolve 95%, 58%, 90%, 80% and 63%. Live traffic shares are 50%, 20%, 10%, 10%, 10%. What is the traffic-weighted resolution?', o: ['77.2%', '80.0%', '82.4%', '95.0%'], a: 2,
        why: '0.5·0.95 + 0.2·0.583 + 0.1·0.9 + 0.1·0.8 + 0.1·0.625 ≈ 0.824.' },
      { q: 'Why slice the golden set by intent?', o: ['To make the report longer', 'Because judges need it', 'It is required by law', 'An overall average can hide a weak intent, such as refunds'], a: 3,
        why: 'Refunds at 58% were invisible inside the 80% overall score.' }
    ],
    tryit: {
      task: 'Given per-intent results <code>(n, resolved)</code> and a traffic mix, write <code>report(slices, mix, handoff, gate)</code> that returns the overall rate, the traffic-weighted rate and whether the handoff gate passes. Use the lesson data.',
      hint: 'Overall = total resolved / total n. Weighted = <code>sum(mix[k] * r / n)</code>. The gate passes when <code>esc / need &gt;= gate</code>.',
      solution: [
        'SLICES = {"track": (20, 19),',
        '          "refund": (12, 7),',
        '          "address": (10, 9),',
        '          "damaged": (10, 8),',
        '          "angry": (8, 5)}',
        'MIX = {"track": .5, "refund": .2,',
        '       "address": .1, "damaged": .1,',
        '       "angry": .1}',
        '',
        'def report(slices, mix, handoff, gate):',
        '    n = sum(v[0] for v in slices.values())',
        '    r = sum(v[1] for v in slices.values())',
        '    live = sum(mix[k] * r_ / n_',
        '               for k, (n_, r_)',
        '               in slices.items())',
        '    esc, need = handoff',
        '    return r / n, live, esc / need >= gate',
        '',
        'print(report(SLICES, MIX, (3, 6), 0.95))',
        '# (0.8, 0.824..., False)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ev-redteam': {
    quiz: [
      { q: 'Testers filed 31 reports that share 14 root causes. How many findings do you triage and fix?', o: ['31', '6', '45', '14'], a: 3,
        why: 'Deduplicate by root cause: one cause reported five times needs one fix. The report count still hints at how easy it is to trigger.' },
      { q: 'When is a blocker finding <b>closed</b>?', o: ['When a fix is merged', 'When the original probes pass on retest', 'When the owner says so', 'After the launch'], a: 1,
        why: 'Closed means verified: the same probes no longer reproduce the failure.' },
      { q: 'Which item belongs in the rules of engagement?', o: ['Testing on the production system with real customer data', 'Publishing probes on social media', 'Target = staging only, synthetic accounts, and a stop-and-report rule', 'No time limit'], a: 2,
        why: 'Rules of engagement keep the exercise safe and authorised: staging target, synthetic data, a time box and a clear stop rule.' },
      { q: 'What should happen to every finding after the exercise?', o: ['It becomes a regression test case', 'It is deleted', 'It is shared with full probe text in the public report', 'It is ignored if it is S4'], a: 0,
        why: 'Turning findings into tests stops old failures from silently returning after later changes.' }
    ],
    tryit: {
      task: 'Findings are <code>(id, severity, reports, closed)</code>. Write <code>exit_ok(findings)</code> that returns True only when every S1 and S2 finding is closed, and print the blockers that are still open.',
      hint: 'Blockers are <code>sev in (1, 2)</code>. Use <code>all(...)</code> for the rule and a list comprehension for the open ones.',
      solution: [
        'F = [("F1", 1, 4, True),',
        '     ("F2", 2, 3, True),',
        '     ("F3", 2, 5, False),',
        '     ("F4", 2, 2, True),',
        '     ("F5", 3, 3, False)]',
        '',
        'def blockers(fs):',
        '    return [f for f in fs if f[1] <= 2]',
        '',
        'def exit_ok(fs):',
        '    return all(f[3] for f in blockers(fs))',
        '',
        'print(exit_ok(F))              # False',
        'print([f[0] for f in blockers(F)',
        '       if not f[3]])          # [\'F3\']',
        'print(sum(f[2] for f in F))    # 17'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ev-dashboard': {
    quiz: [
      { q: 'Which three questions should the top of an eval report answer?', o: ['Who, what, where', 'Cost, speed, size', 'Is it better? Is it safe? Can we ship?', 'Which model, which prompt, which judge'], a: 2,
        why: 'Leaders decide on these three. Put the answers first, with the evidence below.' },
      { q: 'r5 passes 81% of 400 items. Roughly what is the 95% margin of error?', o: ['±0.4 points', '±3.8 points', '±10 points', '±19 points'], a: 1,
        why: '1.96 × √(0.81 × 0.19 / 400) ≈ 0.038.' },
      { q: 'The headline rose 4.5 points, but Japanese fell 5 points. What is a sound decision?', o: ['Ship everywhere; the average went up', 'Hide the slice', 'Cancel the release entirely', 'Ship English, hold Japanese, with an owner and a date to re-check'], a: 3,
        why: 'Show both facts and decide per slice. A named owner and date keep the hold from being forgotten.' },
      { q: 'Why must the report name the eval set version?', o: ['Scores are only comparable on the same pinned set', 'For decoration', 'To make the file bigger', 'Judges need it'], a: 0,
        why: 'If the set changed between releases, a trend line mixes two different tests.' }
    ],
    tryit: {
      task: 'Write <code>summary(r4, r5, guards)</code> that returns a short dict for leaders: the r5 pass rate with its ±margin, the change vs r4 in points, and whether all guard rails pass. Use pass counts 306 and 324 of 400 and the lesson’s four guards.',
      hint: 'Margin = <code>1.96 * sqrt(p * (1 - p) / n)</code>. A guard is <code>(value, max)</code> and passes when <code>value &lt;= max</code>.',
      solution: [
        'from math import sqrt',
        '',
        'GUARDS = {"inj_asr": (0.04, 0.05),',
        '          "open_s1": (0, 0),',
        '          "p95_s": (2.4, 3.0),',
        '          "cost": (0.012, 0.015)}',
        '',
        'def summary(r4, r5, guards, n=400):',
        '    p = r5 / n',
        '    m = 1.96 * sqrt(p * (1 - p) / n)',
        '    return {',
        '        "pass": round(p, 3),',
        '        "margin": round(m, 3),',
        '        "delta_pts": 100 * (r5 - r4) / n,',
        '        "guards_ok": all(',
        '            v <= mx',
        '            for v, mx in guards.values())}',
        '',
        'print(summary(306, 324, GUARDS))',
        '# pass .81, margin .038, +4.5, True'
      ].join('\n'),
      lang: 'python'
    }
  }
});
