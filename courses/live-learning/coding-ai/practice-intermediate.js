/* AI Coding Assistants track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'coding-agent-loop': {
    quiz: [
      { q: 'What does a coding agent do <b>first</b>, before it edits anything?',
        o: ['Runs the whole test suite twice', 'Reads the files that matter for the task', 'Rewrites the file from scratch', 'Asks for a code review'], a: 1,
        why: 'It needs context: the code it will change and the tests that check it. Reading only the relevant files keeps the context small.' },
      { q: 'In round 1 the tests show <code>expected 90.0, got 100</code> for an order of exactly 100. What happens next in the loop?',
        o: ['The agent reports success because 3 of 4 tests pass', 'The agent deletes the failing test', 'The error goes into the context and the agent writes a small fix', 'The loop restarts from an empty context'], a: 2,
        why: 'The error message is precise feedback. The agent reads it, sees that <code>&gt;</code> should be <code>&gt;=</code>, and edits again.' },
      { q: 'Who decides that the task is <b>done</b>?',
        o: ['The passing checks (tests, build, types)', 'The model, when it feels confident', 'The number of lines changed', 'The first round, always'], a: 0,
        why: 'A model can be confidently wrong. Outside checks are evidence; the loop ends when they pass.' },
      { q: 'Why give the loop a <code>max_rounds</code> cap?',
        o: ['So it runs faster on easy tasks', 'Models can only edit four times', 'Tests stop working after four runs', 'So a task it cannot solve stops and returns to a person instead of looping and costing more'], a: 3,
        why: 'Some tasks are beyond the agent or need a decision. A cap bounds the cost and hands the errors back to you.' }
    ],
    tryit: {
      task: 'Simulate the loop. Write <code>agent_loop(attempts, max_rounds=4)</code> where <code>attempts</code> is a list of candidate functions (what the model writes each round). Each round, run the tests on the next candidate; return <code>("done", round)</code> when all tests pass, or <code>("stuck", max_rounds)</code>. Tests: <code>total(60) == 60</code>, <code>total(150) == 135</code>, <code>total(100) == 90</code>. Use a first candidate with <code>&gt; 100</code> and a second with <code>&gt;= 100</code>: the result should be <code>("done", 2)</code>.',
      hint: 'Keep the tests as a list of <code>(input, expected)</code> pairs. A round passes when <code>all(fn(x) == want for x, want in TESTS)</code>. Use <code>round(t * 0.9, 2)</code> to avoid float surprises.',
      solution: [
        'TESTS = [(60, 60), (150, 135), (100, 90)]',
        '',
        'def try1(t):',
        '    return round(t * 0.9, 2) if t > 100 else t     # bug: > instead of >=',
        '',
        'def try2(t):',
        '    return round(t * 0.9, 2) if t >= 100 else t',
        '',
        'def agent_loop(attempts, max_rounds=4):',
        '    for n in range(min(max_rounds, len(attempts))):',
        '        fn = attempts[n]                              # "edit"',
        '        failed = [x for x, want in TESTS if fn(x) != want]   # "run tests"',
        '        if not failed:',
        '            return ("done", n + 1)',
        '        print("round", n + 1, "failed for", failed)   # "read errors"',
        '    return ("stuck", max_rounds)',
        '',
        'print(agent_loop([try1, try2]))   # round 1 failed for [100] -> (\'done\', 2)',
        'print(agent_loop([try1] * 6))     # (\'stuck\', 4)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'project-instructions': {
    quiz: [
      { q: 'The agent keeps running <code>pytest</code> instead of your <code>make test</code>. What is the best fix?',
        o: ['Repeat “use make test” in every chat', 'Add one line to the project instruction file', 'Rename the Makefile', 'Use a bigger model'], a: 1,
        why: 'The file is loaded into every session, so you write the rule once and the agent follows it every time.' },
      { q: 'You work in <code>payments/refund.py</code>. Rule files exist at the root and in <code>payments/</code>. Which are loaded?',
        o: ['Only the root file', 'Only the payments file', 'Neither: the agent must be told', 'Both: the root file first, then the closer payments file'], a: 3,
        why: 'Layered files let the team share global rules while a folder adds its own local rules.' },
      { q: 'Someone pastes a 5,000-token wiki into the rule file. What is the main problem?',
        o: ['It is paid on every request and pushes the needed code files out of the context budget', 'The agent will refuse to read it', 'Markdown cannot hold that much text', 'It makes the tests slower'], a: 0,
        why: 'With an 8,000-token budget, a 5,000-token rule file leaves too little room for the code the agent must read.' },
      { q: 'Which of these should <b>never</b> go in a project instruction file?',
        o: ['The command to run the tests', 'Folders that must not be edited', 'An API key for the payment service', 'The rule “money is Decimal, never float”'], a: 2,
        why: 'The file lives in git and is copied into every prompt. Secrets belong in a secret store, never in text the model sees.' }
    ],
    tryit: {
      task: 'Write <code>load_rules(path, rules)</code> where <code>rules</code> maps folder paths to rule text (<code>""</code> is the repo root). Return the rule texts for the root and every parent folder of the file, root first. Then write <code>fits(rules_tokens, files_tokens, budget=8000, system=600, task=50)</code> that says whether everything fits. Check: <code>load_rules("payments/refund.py", ...)</code> returns 2 rule texts; <code>fits(450, 3200)</code> is True; <code>fits(5150, 3200)</code> is False.',
      hint: 'Build the folder list step by step: <code>""</code>, then <code>"payments"</code>, then <code>"payments/stripe"</code> for deeper paths. Split the path on <code>"/"</code> and drop the file name with <code>[:-1]</code>.',
      solution: [
        'def load_rules(path, rules):',
        '    folders, cur = [""], ""',
        '    for part in path.split("/")[:-1]:',
        '        cur = f"{cur}/{part}" if cur else part',
        '        folders.append(cur)',
        '    return [rules[f] for f in folders if f in rules]',
        '',
        'def fits(rules_tokens, files_tokens, budget=8000, system=600, task=50):',
        '    return system + rules_tokens + files_tokens + task <= budget',
        '',
        'RULES = {"": "- Run tests with: make test",',
        '         "payments": "- Tests use FakeGateway"}',
        'print(load_rules("payments/refund.py", RULES))   # both, root first',
        'print(load_rules("cart.py", RULES))              # root only',
        'print(fits(450, 3200), fits(5150, 3200))         # True False'
      ].join('\n'),
      lang: 'python'
    }
  },

  'refactoring-with-ai': {
    quiz: [
      { q: 'What must stay the same during a refactor?',
        o: ['The behaviour: same outputs for the same inputs', 'The number of functions', 'The variable names', 'The file length'], a: 0,
        why: 'A refactor changes structure (names, functions, files) but never what the code does.' },
      { q: 'Why record “golden” outputs before changing legacy code?',
        o: ['To make the code run faster', 'So the AI can copy them into the new code', 'So any change in behaviour shows up as a failing comparison', 'Golden files are required by Python'], a: 2,
        why: 'These characterization tests pin today’s behaviour, even odd cases, so a step that changes results is caught at once.' },
      { q: 'An AI rewrite is a 140-line diff and 2 of 6 golden cases fail. What is the best next move?',
        o: ['Hunt through all 140 lines for the bug', 'Update the golden values to match the new code', 'Merge it and fix later', 'Throw it away and redo it as small steps, each checked against the golden cases'], a: 3,
        why: 'Small steps make each failure point at a few lines. Changing the golden values would hide a real behaviour change.' },
      { q: 'A small step fails one golden case. What do you do with that step?',
        o: ['Revert it and ask again with a stricter instruction', 'Commit it anyway, it is small', 'Delete the failing case', 'Run the tests again until they pass'], a: 0,
        why: 'Revert on red keeps every commit green. Then ask for the same step again: “only move the code, change nothing else”.' }
    ],
    tryit: {
      task: 'Write <code>check_step(old_fn, new_fn, inputs)</code> that returns the list of inputs where the two functions disagree. Use it on a <code>price(subtotal)</code> function (5 shipping under 50, 10% off at 100 or more) and a “refactored” version that changed <code>&gt;=</code> to <code>&gt;</code>. With inputs <code>[20, 45, 99, 100, 150, 0]</code> it should report <code>[100]</code>.',
      hint: 'Compare with <code>!=</code> after rounding both results to 2 decimals. Return the inputs, not the outputs, so you know which case to look at.',
      solution: [
        'def price(sub):',
        '    ship = 5 if sub < 50 else 0',
        '    disc = sub * 0.1 if sub >= 100 else 0',
        '    return round(sub + ship - disc, 2)',
        '',
        'def price_refactored(sub):            # the AI "tidied" >= into >',
        '    def shipping(s): return 5 if s < 50 else 0',
        '    def discount(s): return s * 0.1 if s > 100 else 0',
        '    return round(sub + shipping(sub) - discount(sub), 2)',
        '',
        'def check_step(old_fn, new_fn, inputs):',
        '    return [x for x in inputs if old_fn(x) != new_fn(x)]',
        '',
        'print(check_step(price, price_refactored, [20, 45, 99, 100, 150, 0]))  # [100]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'debugging-with-ai': {
    quiz: [
      { q: 'What is the best first step with a vague bug report like “totals are wrong sometimes”?',
        o: ['Ask the AI to fix the checkout bug', 'Write a small failing test that reproduces it', 'Rewrite the checkout module', 'Roll back the last 10 commits'], a: 1,
        why: 'A reproducing test turns a vague report into a precise, repeatable target for you and the AI.' },
      { q: 'Which prompt gives the AI the most useful evidence?',
        o: ['“Checkout is broken, please fix.”', '“Make the code better.”', 'The failing test output, the matching log lines and the relevant code', 'Only the file name'], a: 2,
        why: 'Concrete output and logs let the model reason about causes instead of guessing.' },
      { q: 'c0 is good, c8 is bad, so c1–c7 are suspects. How many test runs does bisect need here?',
        o: ['3', '7', '8', '1'], a: 0,
        why: 'Each run halves the suspects: test c4 (good), c6 (bad), c5 (bad) → c5 is the first bad commit.' },
      { q: 'After the fix passes, what should you do with the reproducing test?',
        o: ['Delete it, the bug is fixed', 'Mark it as skipped', 'Move it to a comment', 'Keep it in the suite as a regression test'], a: 3,
        why: 'If a later change brings the bug back, the test fails at once instead of a customer finding it.' }
    ],
    tryit: {
      task: 'Write <code>bisect(n, is_bad)</code> for commits numbered <code>0 … n-1</code>, where commit 0 is known good and commit <code>n-1</code> known bad. Return <code>(first_bad, runs)</code>, counting calls to <code>is_bad</code>. Test with <code>n = 9</code> and a bug introduced in commit 5: it should return <code>(5, 3)</code>. Then try <code>n = 1025</code> with the bug at 700 and see how few runs it takes.',
      hint: 'Keep <code>lo</code> (good) and <code>hi</code> (bad). While <code>hi - lo &gt; 1</code>, test <code>mid = (lo + hi) // 2</code> and move <code>hi</code> or <code>lo</code> to it.',
      solution: [
        'def bisect(n, is_bad):',
        '    lo, hi, runs = 0, n - 1, 0          # lo good, hi bad',
        '    while hi - lo > 1:',
        '        mid = (lo + hi) // 2',
        '        runs += 1',
        '        if is_bad(mid):',
        '            hi = mid',
        '        else:',
        '            lo = mid',
        '    return hi, runs',
        '',
        'print(bisect(9, lambda c: c >= 5))       # (5, 3)',
        'print(bisect(1025, lambda c: c >= 700))  # (700, 10)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
