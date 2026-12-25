/* Clean Code & Refactoring track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lessons (Hoshi Bento is a fictional company). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'safe-refactoring': {
    quiz: [
      { q: 'What do characterization tests describe?', o: ['What the code should do according to the spec', 'What the code does today, recorded from real runs', 'How fast the code runs', 'Which lines are covered'], a: 1,
        why: 'They pin current behaviour, right or wrong, so a refactor can prove it changed nothing.' },
      { q: 'The legacy code charges ¥300 for an empty order. During the refactor, Aiko should…', o: ['fix it quietly in the same commit', 'delete that test case', 'pin it, and raise it as a separate question', 'ignore empty orders'], a: 2,
        why: 'A refactor keeps behaviour. If it is a bug, fixing it is a behaviour change with its own commit and test.' },
      { q: 'A big refactoring step turns a test red and the cause is not obvious. Best move?', o: ['Revert to the last green commit and take smaller steps', 'Debug until it passes, however long it takes', 'Update the test to the new output', 'Skip the test for now'], a: 0,
        why: 'Small steps make failures cheap. Reverting costs minutes; debugging a big change can cost hours.' },
      { q: 'What does “two hats” mean?', o: ['Two people review every change', 'Two test suites, fast and slow', 'Two branches per feature', 'A commit either refactors or changes behaviour, never both'], a: 3,
        why: 'Mixing them hides behaviour changes inside “refactors”. Separate commits keep each one easy to verify.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write characterization tests for <code>def price(q): return q * 680 if q &lt; 5 else q * 650</code> before anyone refactors it. Record today’s answers for 1, 4, 5 and 10 boxes.',
      hint: 'Run it once, write the outputs into a table of cases, then assert each one. Include the edge at 5.',
      solution: 'def price(q):\n    return q * 680 if q < 5 else q * 650\n\nCASES = [(1, 680), (4, 2720), (5, 3250), (10, 6500)]  # recorded from a real run\nfor quantity, expected in CASES:\n    assert price(quantity) == expected, quantity\nprint("pinned", len(CASES), "cases")',
      lang: 'python'
    }
  },
  'polymorphism': {
    quiz: [
      { q: 'Before the refactor, adding the Eco plan meant editing how many functions?', o: ['One', 'Three', 'Two', 'None'], a: 1,
        why: '<code>fee_yen</code>, <code>eta_minutes</code> and <code>label_colour</code> each had a chain on the plan type. Afterwards it is one new class.' },
      { q: 'What happened when the Eco branch was forgotten in <code>eta_minutes</code>?', o: ['Python raised a SyntaxError', 'It returned 0', 'It fell off the end of the chain and returned None', 'It used the standard plan'], a: 2,
        why: 'A Python function without a matching return gives None, silently. The app showed “arrives in None minutes”.' },
      { q: 'Plans differ only in their fee value. What is simplest?', o: ['A dict such as <code>FEE_YEN = {"standard": 300, ...}</code>', 'A class per plan', 'A long if/elif chain', 'A separate module per plan'], a: 0,
        why: 'When only data varies, a lookup table is enough. Classes pay off when behaviour differs.' },
      { q: 'When is replacing a conditional with polymorphism most worth it?', o: ['For any if statement', 'When there are exactly two cases that never change', 'When performance matters most', 'When the same type check repeats in many places and new types keep arriving'], a: 3,
        why: 'Then each type keeps its behaviour together and adding one touches one place.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Replace this chain with one class per payment method, each with <code>fee_yen(amount)</code>: card 3% (rounded down), cash 0, QR ¥50 flat.<br><code>if m == "card": f = int(a * 0.03)<br>elif m == "cash": f = 0<br>elif m == "qr": f = 50</code>',
      hint: 'Three small classes with the same method, and a dict from name to instance.',
      solution: 'class Card:\n    def fee_yen(self, amount):\n        return int(amount * 0.03)\n\nclass Cash:\n    def fee_yen(self, amount):\n        return 0\n\nclass QR:\n    def fee_yen(self, amount):\n        return 50\n\nMETHODS = {"card": Card(), "cash": Cash(), "qr": QR()}\nfor name, method in METHODS.items():\n    print(name, method.fee_yen(2180))  # card 65, cash 0, qr 50',
      lang: 'python'
    }
  },
  'io-logic': {
    quiz: [
      { q: 'What belongs in the functional core?', o: ['Reading orders.csv', 'Sending the email', 'Calling <code>datetime.now()</code>', 'Totalling orders per customer and computing points'], a: 3,
        why: 'The core takes plain data and returns plain data. Files, mail and the clock belong in the shell.' },
      { q: 'After the split, how did testing change?', o: ['3 tests in 7.5 s became 12 tests in 0.04 s', 'Tests were no longer needed', 'The tests became slower but more accurate', 'Only the shell could be tested'], a: 0,
        why: 'Pure functions are tested with plain values, so tests are fast and cheap to add.' },
      { q: 'Ito spent ¥2,180 this month at 1 point per ¥100. What does <code>statement_text</code> say?', o: ['Ito: ¥2,180, 22 points', 'Ito: ¥2,180, 21 points', 'Ito: ¥2,180, 2 points', 'Ito: ¥218, 21 points'], a: 1,
        why: '2,180 // 100 = 21 (integer division rounds down).' },
      { q: 'Why does <code>send_statements</code> take <code>read_file</code> and <code>send_mail</code> as parameters?', o: ['Python requires it', 'To make it faster', 'So even the shell can run with a fake file and a fake mailer', 'To avoid using csv'], a: 2,
        why: 'Passing I/O in is dependency injection: production passes real functions, tests pass fakes.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Split this into a pure function and a thin shell:<br><code>def report():<br>&nbsp;&nbsp;rows = open("sales.txt").read().split()<br>&nbsp;&nbsp;print(sum(int(r) for r in rows))</code>',
      hint: 'The core gets a list of strings and returns a number; the shell reads text and prints. Pass the reader in so you can test with a string.',
      solution: 'def total_sales(rows):\n    return sum(int(r) for r in rows)\n\ndef report(read_text, show=print):\n    show(total_sales(read_text().split()))\n\nassert total_sales(["980", "1200"]) == 2180\nreport(lambda: "980 1200 3260")  # 5440',
      lang: 'python'
    }
  },
  'di-seams': {
    quiz: [
      { q: 'Why was the original Checkout hard to test?', o: ['It had too many methods', 'It created its own clock and payment client inside', 'It used classes', 'It had no docstrings'], a: 1,
        why: 'Hidden dependencies made tests depend on the time of day and on a real payment service.' },
      { q: 'With a clock fixed at 12:00 and a ¥2,180 order, what does FakePay record?', o: ['2180', '2080', '2280', 'Nothing'], a: 2,
        why: '12:00 is inside the 11:00–14:00 rush, so the ¥100 rush fee is added: 2,180 + 100 = 2,280.' },
      { q: 'What is a seam?', o: ['A place where behaviour can be changed without editing the code at that place', 'A merge conflict', 'A comment that marks legacy code', 'A test that always passes'], a: 0,
        why: 'Feathers’ term: for example a parameter with a default, an overridable method, or a patchable module function.' },
      { q: 'Which seam did <code>nightly_report</code> get?', o: ['A new subclass', 'A global flag', 'A rewritten bank client', 'A parameter with a default: <code>send=send_to_bank</code>'], a: 3,
        why: 'Old callers keep working; the test passes <code>sent.append</code> and checks [[2180]].' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Make this testable without changing its normal behaviour: <code>def greeting(): return "おはよう" if datetime.now().hour &lt; 11 else "こんにちは"</code>. Test it at 09:00 and 13:00.',
      hint: 'Add a <code>clock</code> parameter that defaults to <code>datetime.now</code>.',
      solution: 'from datetime import datetime\n\ndef greeting(clock=datetime.now):\n    return "おはよう" if clock().hour < 11 else "こんにちは"\n\nassert greeting(lambda: datetime(2026, 12, 24, 9, 0)) == "おはよう"\nassert greeting(lambda: datetime(2026, 12, 24, 13, 0)) == "こんにちは"\nprint("ok")',
      lang: 'python'
    }
  }
});
