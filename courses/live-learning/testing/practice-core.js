/* Software Testing track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'why-test': {
    quiz: [
      { q: 'The new rule should give at most ¥1,000 off, but the code says max(total // 10, 1000). What does a ¥5,000 SAKURA10 order cost?', o: ['¥4,500', '¥4,000', '¥5,000', '¥4,900'], a: 1,
        why: 'max(500, 1000) is 1,000, so ¥1,000 comes off and the order costs ¥4,000. The rule needed min, which gives ¥4,500.' },
      { q: 'Why is a bug cheaper to fix when a test catches it on the laptop?', o: ['Laptops run code faster', 'The change is fresh, no customer or data is affected, and only one person is involved', 'Tests fix the bug automatically', 'Production bugs cannot be fixed'], a: 1,
        why: 'Early on, the developer still remembers the change and nothing has to be repaired. Later, the same bug needs logs, a rollback, refunds and meetings.' },
      { q: 'A teammate says: “I tested it by hand before the release, so we don’t need automated tests.” What is the weak point?', o: ['Manual checks are always wrong', 'Automated tests are only for big companies', 'Manual checks are not repeated on every later change, so regressions slip through', 'Nothing, manual checks are enough'], a: 2,
        why: 'The hand check protected one version. The next change (like the ¥1,000 cap) is not checked unless someone repeats it. A test repeats it every time for free.' },
      { q: 'Which is NOT a benefit of a good automated test suite?', o: ['Fast feedback on mistakes', 'Confidence to refactor', 'Proof that the code has no bugs at all', 'Documentation of expected behaviour'], a: 2,
        why: 'Tests show that the cases you wrote work. They cannot prove the absence of bugs in cases nobody thought of.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write three pytest tests for <code>shipping_fee(total)</code>: orders of ¥5,000 or more ship free, smaller orders pay ¥500. Then find the bug in the version below.',
      hint: 'Test both sides of the line: just below (¥4,999), exactly on it (¥5,000) and well above. Boundary values hide most bugs.',
      solution: [
        'def shipping_fee(total):',
        '    return 0 if total > 5000 else 500  # bug',
        '',
        'def test_small_order_pays_500():',
        '    assert shipping_fee(4999) == 500',
        '',
        'def test_free_at_exactly_5000():',
        '    assert shipping_fee(5000) == 0  # fails',
        '',
        'def test_big_order_is_free():',
        '    assert shipping_fee(12000) == 0',
        '',
        '# fix: total >= 5000'
      ].join('\n'),
      lang: 'python'
    }
  },

  'arrange-act-assert': {
    quiz: [
      { q: 'In the cart test, which line is the Act?', o: ['cart = Cart()', 'cart.add("tea", price=300, qty=2)', 'total = cart.total()', 'assert total == 750'], a: 2,
        why: 'Act is the one call whose behaviour the test is about: asking for the total. Creating the cart and adding lines is Arrange.' },
      { q: 'A cart holds tea ¥300 × 2 and mochi ¥150 × 1. What should the Assert expect?', o: ['450', '600', '750', '900'], a: 2,
        why: '300 × 2 + 150 × 1 = 750.' },
      { q: 'A test adds an item and asserts, removes it and asserts, then applies a coupon and asserts. What is the main problem?', o: ['It is too short', 'It checks three behaviours, so one failure hides which one broke and stops the rest', 'It uses assert', 'It has no Arrange'], a: 1,
        why: 'Split it into three tests, one behaviour each. Then the failing name tells you exactly what broke, and the other two still run.' },
      { q: 'Given / When / Then is…', o: ['A different kind of test from Arrange / Act / Assert', 'A pytest plugin you must install', 'The same three-part shape in behaviour-driven wording', 'Only for UI tests'], a: 2,
        why: 'Given = Arrange, When = Act, Then = Assert. BDD tools use this wording so business people can read scenarios.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> This test mixes everything together. Rewrite it as two clear Arrange-Act-Assert tests with good names.<br><code>def test_cart():<br>&nbsp;&nbsp;c = Cart(); c.add("tea", 300, 2); assert c.total() == 600<br>&nbsp;&nbsp;c.remove("tea"); assert c.total() == 0</code>',
      hint: 'There are two behaviours: adding lines changes the total, and removing a line takes it out of the total. Each needs its own Arrange.',
      solution: [
        'def test_total_counts_quantity():',
        '    cart = Cart()',
        '    cart.add("tea", price=300, qty=2)',
        '',
        '    total = cart.total()',
        '',
        '    assert total == 600',
        '',
        'def test_remove_takes_line_out_of_total():',
        '    cart = Cart()',
        '    cart.add("tea", price=300, qty=2)',
        '',
        '    cart.remove("tea")',
        '',
        '    assert cart.total() == 0'
      ].join('\n'),
      lang: 'python'
    }
  },

  'assertions': {
    quiz: [
      { q: 'Which file will pytest collect by default?', o: ['tax.py', 'test_tax.py', 'tests.txt', 'checks_tax.py'], a: 1,
        why: 'By default pytest collects test_*.py and *_test.py files, and in them functions whose names start with test.' },
      { q: 'split_bill(1000, 3) returns 333.3333333333333. Which assertion is right?', o: ['assert split_bill(1000, 3) == 333.33', 'assert split_bill(1000, 3) == pytest.approx(333.33, abs=0.01)', 'assert split_bill(1000, 3)', 'assert split_bill(1000, 3) is not None'], a: 1,
        why: 'Floats need a tolerance. == fails; the last two pass for almost any value, so they test nothing useful.' },
      { q: 'How do you test that split_bill(1000, 0) raises ValueError?', o: ['with pytest.raises(ValueError): split_bill(1000, 0)', 'assert split_bill(1000, 0) == ValueError', 'try: split_bill(1000, 0) except ValueError: pass', 'assert not split_bill(1000, 0)'], a: 0,
        why: 'pytest.raises fails the test if no ValueError happens. A bare try/except passes even when nothing is raised.' },
      { q: 'Which of these does NOT belong in a unit test?', o: ['A fixed input value', 'A plain assert', 'A call to a real payment API over the network', 'A small helper that builds test data'], a: 2,
        why: 'Unit tests are isolated: no network, real database or real files. Those belong in integration tests, or are replaced by test doubles.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write pytest tests for <code>add_tax(price, rate=0.10)</code> that rounds to whole yen: ¥1,000 at 10%, ¥1,000 at 8%, and a check that a negative price raises <code>ValueError</code>.',
      hint: 'Use a plain assert for the yen values (they are whole numbers) and pytest.raises with match= to check the error message.',
      solution: [
        'import pytest',
        '',
        'def add_tax(price, rate=0.10):',
        '    if price < 0:',
        '        raise ValueError("price must be >= 0")',
        '    return round(price * (1 + rate))',
        '',
        'def test_standard_rate():',
        '    assert add_tax(1000) == 1100',
        '',
        'def test_reduced_rate():',
        '    assert add_tax(1000, 0.08) == 1080',
        '',
        'def test_negative_price_raises():',
        '    with pytest.raises(ValueError, match=">= 0"):',
        '        add_tax(-1)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'test-naming': {
    quiz: [
      { q: 'Which name follows unit + condition + expected result?', o: ['test_2', 'test_cart_total', 'test_total_is_zero_for_empty_cart', 'test_calls_sum_helper'], a: 2,
        why: 'It says what is tested (total), the condition (empty cart) and the expected result (zero). test_calls_sum_helper names the implementation, which may change.' },
      { q: 'CI shows FAILED test_cart.py::test_add_validates_qty[negative]. What does [negative] tell you?', o: ['The test is skipped', 'The id of the parametrized case that failed, here qty = -1', 'The test has a negative score', 'pytest found a syntax error'], a: 1,
        why: 'parametrize ids name each case. The report points at the exact input, so you can re-run just that case.' },
      { q: 'Why are long test names acceptable?', o: ['They make tests run faster', 'They are typed rarely but read on every failure', 'pytest requires at least 30 characters', 'They hide implementation details'], a: 1,
        why: 'Nobody calls a test by hand; it is read in reports and reviews. Clarity beats brevity here.' },
      { q: 'The member discount rule changes from 5% to 10%, and test_member_discount_is_5_percent is updated to expect 10%. What else should change?', o: ['Nothing', 'The test name, so it does not lie', 'The file name', 'The parametrize ids of every other test'], a: 1,
        why: 'A name that disagrees with the body is worse than a vague one: it misleads the next reader.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rename these tests so a failure explains itself, and turn the three near-identical ones into one parametrized test with readable ids:<br><code>test_1</code> (empty cart total 0), <code>test_2</code> / <code>test_3</code> / <code>test_4</code> (qty 1 accepted, qty 0 rejected, qty -1 rejected).',
      hint: 'Use @pytest.mark.parametrize with an ids list. Name the single test after the behaviour, e.g. how quantity is validated.',
      solution: [
        'import pytest',
        '',
        'def test_total_is_zero_for_empty_cart():',
        '    assert Cart().total() == 0',
        '',
        '@pytest.mark.parametrize(',
        '    "qty, ok",',
        '    [(1, True), (0, False), (-1, False)],',
        '    ids=["one", "zero", "negative"])',
        'def test_add_validates_qty(qty, ok):',
        '    assert Cart().can_add(qty) is ok'
      ].join('\n'),
      lang: 'python'
    }
  }
});
