/* Clean Code & Refactoring track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Numbers match the lessons (Hoshi Bento, its data and the incident are fictional). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'legacy-module': {
    quiz: [
      { q: 'What was the first commit of the billing.py cleanup?', o: ['Rename the variables', 'Pin 18 recorded orders as characterization tests', 'Remove the globals', 'Rewrite run() from scratch'], a: 1,
        why: 'Without tests, every later step is a guess. Pinning real orders first makes each step checkable.' },
      { q: 'After “Extract functions”, how long was the longest function?', o: ['212 lines', '24 lines', '204 lines', '58 lines'], a: 3,
        why: 'Extracting lines, discount, tax and fee cut it from 204 to 58; splitting I/O later brought it to 24.' },
      { q: 'Why did removing the globals make tests simpler?', o: ['Tests no longer had to reset hidden state between cases', 'Globals are slower', 'Python 3 forbids globals', 'It reduced the number of files'], a: 0,
        why: 'With config passed in, each call depends only on its arguments, so cases cannot leak into each other.' },
      { q: 'What was Mira’s goal for the cleanup?', o: ['Reach 100% test coverage', 'Rewrite billing in a new language', 'Make billing safe to change before the express plan', 'Remove every comment'], a: 2,
        why: 'A concrete goal keeps refactoring focused and easy to justify: the express plan then took one day.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> This legacy function uses a global. Pin its behaviour for orders of ¥1,000 and ¥2,500, then refactor it to take the rate as a parameter with a default.<br><code>RATE = 0.08<br>def tax(x): return int(x * RATE)</code>',
      hint: 'Record outputs first (80 and 200), then change the signature so old callers still work.',
      solution: 'TAX_RATE_TAKEOUT = 0.08\n\ndef tax(amount_yen, rate=TAX_RATE_TAKEOUT):\n    return int(amount_yen * rate)\n\nPINNED = [(1000, 80), (2500, 200)]  # recorded before the change\nfor amount, expected in PINNED:\n    assert tax(amount) == expected\nprint("still green")',
      lang: 'python'
    }
  },
  'refactor-incident': {
    quiz: [
      { q: 'What did PR #212 change?', o: ['The tax rate from 8% to 10%', '<code>int()</code> to <code>round()</code> in the tax function', 'The delivery fee', 'The invoice layout'], a: 1,
        why: 'Truncation became rounding, so any tax with a fraction of .5 or more went up by ¥1.' },
      { q: 'For a ¥2,310 invoice, what tax do the old and new code give?', o: ['¥184 and ¥184', '¥185 and ¥184', '¥184 and ¥185', '¥185 and ¥185'], a: 2,
        why: '2,310 × 0.08 = 184.8: <code>int()</code> gives 184, <code>round()</code> gives 185.' },
      { q: 'Why did the 18 pinned cases not catch it?', o: ['They all had tax fractions below .5, where both versions agree', 'They were not run', 'They were deleted', 'They used a different tax rate'], a: 0,
        why: 'The tests covered real orders but not the edge where the two rules differ. Edge-case tests and a shadow run would have caught it.' },
      { q: 'What is <code>round(2.5)</code> in Python 3?', o: ['3', '2.5', 'An error', '2'], a: 3,
        why: 'Python rounds halves to the even number (banker’s rounding). For money, use <code>Decimal</code> with an explicit rounding mode.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a shadow comparison: for every amount from ¥1 to ¥5,000, compare <code>int(a * 0.08)</code> with <code>round(a * 0.08)</code> and print how many differ.',
      hint: 'Loop over <code>range(1, 5001)</code>, count the mismatches. A real refactor must give 0.',
      solution: 'def old_tax(a):\n    return int(a * 0.08)\n\ndef new_tax(a):\n    return round(a * 0.08)\n\ndiffs = [a for a in range(1, 5001) if old_tax(a) != new_tax(a)]\nprint(len(diffs), "of 5000 amounts differ")\nprint(diffs[:3])  # the first ones, e.g. 7 (0.56 -> 0 vs 1)',
      lang: 'python'
    }
  },
  'code-review': {
    quiz: [
      { q: 'In the team’s data, how many review minutes per 100 lines did a 1,400-line PR get?', o: ['About 1.1', '12.5', '4.0', '15'], a: 0,
        why: '15 minutes ÷ 1,400 lines × 100 ≈ 1.1. Big PRs get skimmed, so keep PRs small.' },
      { q: 'Which comment follows good etiquette?', o: ['“This is wrong.”', '“Why would anyone write it like this?”', '“[blocking] fee_yen() returns None for ‘eco’. Could we add a test per plan?”', '“Use a dict.”'], a: 2,
        why: 'It is about the code, gives the reason, asks rather than orders, and labels the severity.' },
      { q: 'What does a <code>[nit]</code> label tell the author?', o: ['It must be fixed before merge', 'The reviewer is unsure', 'The PR is rejected', 'It is small and optional'], a: 3,
        why: 'Severity labels make priorities explicit: blocking must change, suggestions are discussed, nits are optional.' },
      { q: 'In a team where direct criticism feels harsh, how should a blocking problem be written?', o: ['Leave it out to avoid conflict', 'As a polite question, still labelled <code>[blocking]</code>', 'In capital letters', 'Only in a private chat, never in the PR'], a: 1,
        why: 'A soft tone is fine, but the label keeps the importance clear so it is not mistaken for an optional note.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rewrite these review comments to be specific, kind and labelled: “bad name”, “this is slow”, “why no tests??”. Store them as (label, text) pairs and print them.',
      hint: 'Name the exact thing, give a reason or a question, and choose blocking, suggestion or nit.',
      solution: 'COMMENTS = [\n    ("suggestion", "Could `d` be `order_lines`? I had to read the loop to know what it holds."),\n    ("suggestion", "This loops over all orders for each customer (n*m). Would a dict by customer help?"),\n    ("blocking", "The new fee rule has no test yet. Could we add one for 2,999 and 3,000 yen?"),\n]\nfor label, text in COMMENTS:\n    print(f"[{label}] {text}")',
      lang: 'python'
    }
  },
  'when-not': {
    quiz: [
      { q: 'What is billing.py’s hotspot score (48 commits × complexity 38)?', o: ['86', '1,824', '572', '420'], a: 1,
        why: '48 × 38 = 1,824, the highest of the six files, so it gets the sprint.' },
      { q: 'Why leave legacy_fax.py alone even though it is the most complex file?', o: ['It is too short', 'It has the most commits', 'It changed once in six months and works, so refactoring buys little and adds risk', 'Fax code cannot be refactored'], a: 2,
        why: 'Refactoring pays back on future changes. Code that rarely changes gives little return.' },
      { q: 'Which is <b>not</b> a good reason to postpone a refactor?', o: ['The code is ugly and the team dislikes it', 'The module will be replaced next quarter', 'A release freeze is in place', 'There are no tests and no time to add them'], a: 0,
        why: 'Ugliness alone is not a reason to refactor or to wait; where change happens is what matters.' },
      { q: 'What is the strangler fig pattern?', o: ['Deleting old code in one release', 'Rewriting everything in parallel and switching overnight', 'Freezing all changes to old code', 'Replacing an old system piece by piece behind a stable interface'], a: 3,
        why: 'Old and new run side by side while parts move over, which is far less risky than a big-bang rewrite.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rank these files by churn × complexity and skip any in <code>REPLACED_SOON</code>: <code>{"a.py": (30, 20), "b.py": (2, 50), "c.py": (25, 30)}</code>, <code>REPLACED_SOON = {"c.py"}</code>. Print the file to refactor first.',
      hint: 'Filter, then sort by the product in descending order.',
      solution: 'FILES = {"a.py": (30, 20), "b.py": (2, 50), "c.py": (25, 30)}\nREPLACED_SOON = {"c.py"}\n\ncandidates = {f: c * x for f, (c, x) in FILES.items() if f not in REPLACED_SOON}\nranked = sorted(candidates, key=candidates.get, reverse=True)\nprint(ranked[0], candidates[ranked[0]])  # a.py 600',
      lang: 'python'
    }
  }
});
