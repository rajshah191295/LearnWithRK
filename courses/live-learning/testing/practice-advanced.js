/* Software Testing track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'property-based': {
    quiz: [
      { q: 'Which is a property, not an example?', o: ['compress("aaab") == "3a1b"', 'For every string s, decompress(compress(s)) == s', 'compress("") == ""', 'len(compress("ab")) == 4'], a: 1,
        why: 'A property states a rule for all inputs. The others check one chosen input each.' },
      { q: 'The run-length codec fails on "ab12c". After shrinking, Hypothesis reports s="2". Why is that useful?', o: ['It proves the codec works for "2"', 'The smallest failing input makes the cause obvious: digits mix with the counts', 'It means only "2" is broken', 'It makes the test run faster'], a: 1,
        why: 'compress("2") is "12", which decompress reads as a count of 12 with no character. The tiny case points straight at the bug.' },
      { q: 'You test sorted(xs). Which property is strongest?', o: ['The result is a list', 'The result has the same length', 'Each item is ≤ the next, and the result has exactly the same items as xs', 'sorted(xs) does not crash'], a: 2,
        why: 'Ordered alone could be satisfied by returning []; same items alone by returning xs. Together they pin down sorting.' },
      { q: 'How many examples does Hypothesis try per test by default?', o: ['10', '100', '1,000', 'Until it finds a bug'], a: 1,
        why: 'The default max_examples is 100; change it with @settings(max_examples=...). Failing inputs are saved and replayed on the next run.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Without any library, write a mini property test: generate 1,000 random lists of integers and check that <code>my_sort(xs)</code> is ordered and has the same items as <code>xs</code>. Use a fixed seed so failures repeat.',
      hint: 'random.Random(42) gives repeatable inputs. Compare with collections.Counter for “same items”, and all(a <= b for a, b in zip(ys, ys[1:])) for “ordered”.',
      solution: [
        'import random',
        'from collections import Counter',
        '',
        'def my_sort(xs):',
        '    return sorted(xs)',
        '',
        'def test_sort_properties():',
        '    rng = random.Random(42)',
        '    for _ in range(1000):',
        '        xs = [rng.randint(-50, 50)',
        '              for _ in range(rng.randint(0, 20))]',
        '        ys = my_sort(xs)',
        '        assert all(a <= b for a, b in zip(ys, ys[1:])), xs',
        '        assert Counter(ys) == Counter(xs), xs'
      ].join('\n'),
      lang: 'python'
    }
  },

  'contract-tests': {
    quiz: [
      { q: 'In consumer-driven contract testing, who writes the expectations?', o: ['The provider team', 'The consumer team', 'A QA team using the shared staging environment', 'The API gateway'], a: 1,
        why: 'The consumer states what it sends and which parts of the response it relies on. The provider then verifies it can meet those needs.' },
      { q: 'The provider renames total to amount_jpy and its own unit tests pass. What catches the problem?', o: ['The consumer’s unit tests', 'Provider verification of the published pact, before deploy', 'Production monitoring', 'Nothing can catch it'], a: 1,
        why: 'Replaying the pact against the real provider shows total is missing, and can-i-deploy blocks the release.' },
      { q: 'What is the safe way to rename a field that a consumer uses?', o: ['Rename it and tell the consumer team', 'Expand and contract: send both fields, let consumers migrate, then remove the old one', 'Version the whole API for every change', 'Keep the old name forever'], a: 1,
        why: 'Both fields can live side by side. Remove the old one only when no contract still needs it.' },
      { q: 'Which belongs in a contract?', o: ['The provider’s discount calculation rules', 'The request the consumer makes and the response fields it relies on', 'The provider’s database schema', 'UI screenshots'], a: 1,
        why: 'Contracts cover the interaction: request and the parts of the response used. The provider’s internal rules are tested by the provider’s own tests.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a tiny contract checker in plain Python: a consumer contract lists required response fields and their types. Check a provider response against it and print what is missing or of the wrong type.',
      hint: 'Store the contract as a dict of field → type. Loop over it and compare with isinstance on the response dict.',
      solution: [
        'CONTRACT = {"id": int, "total": int, "status": str}',
        '',
        'def verify(response):',
        '    problems = []',
        '    for field, kind in CONTRACT.items():',
        '        if field not in response:',
        '            problems.append(f"missing {field}")',
        '        elif not isinstance(response[field], kind):',
        '            problems.append(f"{field} is not {kind.__name__}")',
        '    return problems',
        '',
        'v2 = {"id": 7, "amount_jpy": 3200, "status": "paid"}',
        'print(verify(v2))   # [\'missing total\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'e2e-flakiness': {
    quiz: [
      { q: 'Eight tests each fail randomly 2% of the time. Roughly how often is the whole suite red with no real bug?', o: ['2%', '8%', 'About 15%', '16%'], a: 2,
        why: '1 − 0.98⁸ ≈ 0.149, about 15%. It is a bit less than 8 × 2% because runs can have more than one flaky failure.' },
      { q: 'Which change most directly removes a timing flake?', o: ['Raise time.sleep(2) to time.sleep(5)', 'Wait for a condition, e.g. expect(locator).to_be_visible()', 'Retry the test three times', 'Run the test at night'], a: 1,
        why: 'Longer sleeps only make it rarer and slower. Waiting for the state you need works on slow and fast runs alike.' },
      { q: 'Why are silent automatic retries dangerous?', o: ['They use more CPU', 'They also hide real intermittent bugs such as race conditions', 'Playwright does not support them', 'They make the suite fail more often'], a: 1,
        why: 'A real bug that shows up 1 time in 50 looks exactly like a flake. Retries turn it green unless every retry is reported and investigated.' },
      { q: 'What does good quarantine look like?', o: ['Delete the flaky test', 'Mark it skip forever', 'Run it in a non-blocking job, with an owner, a deadline and a tracked flake rate', 'Keep it blocking until it passes'], a: 2,
        why: 'Quarantine keeps the main pipeline trustworthy while making sure the test is fixed, not forgotten.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a function that, given the failure chance of each flaky test, returns the chance a run is red, with and without one retry per test. Use it for 8 tests at 2%.',
      hint: 'A run is green only if every test is green: multiply (1 − p). With one retry, a test fails only if both tries fail: p².',
      solution: [
        'import math',
        '',
        'def p_red(ps, retries=0):',
        '    green = math.prod(1 - p ** (retries + 1) for p in ps)',
        '    return 1 - green',
        '',
        'ps = [0.02] * 8',
        'print(round(p_red(ps), 3))      # 0.149',
        'print(round(p_red(ps, 1), 4))   # 0.0032'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tdd-mutation': {
    quiz: [
      { q: 'In TDD, why run the new test before writing the code?', o: ['To make the build slower', 'To see it fail, which proves it can detect the missing behaviour', 'Because pytest requires it', 'To raise coverage'], a: 1,
        why: 'A test that has never failed may be broken (wrong assert, wrong function). Seeing red for the right reason shows it is wired to the behaviour.' },
      { q: 'With tests at ages 6, 30 and 70, which mutant survives?', o: ['return 500 → return 501', 'return 1200 → return 0', 'age < 12 → age <= 12', 'age < 12 → age > 12'], a: 2,
        why: 'No test uses age 12, so changing < to <= changes no result. The other mutants change the price for 6 or 30.' },
      { q: 'Three of five mutants are killed. What is the mutation score?', o: ['3%', '40%', '60%', '100%, because coverage is 100%'], a: 2,
        why: '3 ÷ 5 = 60%. Coverage was 100% at the same time: the two numbers measure different things.' },
      { q: 'Why not run mutation testing on every commit for the whole code base?', o: ['It is inaccurate', 'It runs the test suite once per mutant, so it is slow', 'It changes production code', 'It only works with TDD'], a: 1,
        why: 'Hundreds of mutants mean hundreds of suite runs. Teams run it on changed files, on core modules, or nightly.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Build a tiny mutation tester: take <code>ticket_price</code>, write three mutants by hand as functions, and run a list of (age, price) test cases against each. Print which mutants survive, then add cases until none do.',
      hint: 'A mutant is killed if any case gives a different price than expected. Boundary ages (11, 12, 64, 65) are where < vs <= hides.',
      solution: [
        'def price(a):  return 500 if a < 12 else 800 if a >= 65 else 1200',
        'def m1(a):     return 500 if a <= 12 else 800 if a >= 65 else 1200',
        'def m2(a):     return 500 if a < 12 else 800 if a > 65 else 1200',
        'def m3(a):     return 501 if a < 12 else 800 if a >= 65 else 1200',
        '',
        'cases = [(6, 500), (30, 1200), (70, 800)]',
        'def survivors(cases):',
        '    return [m.__name__ for m in (m1, m2, m3)',
        '            if all(m(a) == p for a, p in cases)]',
        '',
        'print(survivors(cases))   # [\'m1\', \'m2\']',
        'cases += [(12, 1200), (65, 800)]',
        'print(survivors(cases))   # []'
      ].join('\n'),
      lang: 'python'
    }
  }
});
