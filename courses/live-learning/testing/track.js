/* Software Testing track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Test shape and names',
      rows: [
        ['Arrange · Act · Assert', 'Set up, do one thing, check the outcome (Given · When · Then).'],
        ['One behaviour per test', 'A failure should point at exactly one broken behaviour.'],
        ['Good name', 'unit + condition + expected: test_total_is_zero_for_empty_cart'],
        ['Unit test', 'Small, fast, isolated, deterministic: no network, database or clock.'],
        ['Boundaries', 'Test just below, on and just above every limit (4,999 · 5,000 · 5,001).']
      ]
    },
    {
      h: 'pytest essentials',
      rows: [
        ['pytest -q / -v', 'Quiet dots or one line per test with its node id.'],
        ['assert a == b', 'Plain assert; pytest shows both values on failure.'],
        ['pytest.approx(x, abs=0.01)', 'Compare floats with a tolerance.'],
        ['with pytest.raises(ValueError):', 'Passes only if the error is raised; match= checks the message.'],
        ['@pytest.mark.parametrize(..., ids=[...])', 'One test, many cases, each with a readable id.'],
        ['pytest -k name / -m marker / -x', 'Select by name, select by marker, stop at first failure.']
      ]
    },
    {
      h: 'Fixtures and test doubles',
      rows: [
        ['@pytest.fixture', 'Setup a test receives by argument name; yield for teardown.'],
        ['scope=', 'function (default) · module · session; share only read-only things.'],
        ['conftest.py', 'Fixtures visible to every test in the folder, no import.'],
        ['tmp_path · monkeypatch · capsys', 'Built-in fixtures: temp folder, patch env/attributes, read output.'],
        ['Stub · Fake · Mock · Spy · Dummy', 'Canned answer · light working version · verify calls · record real calls · filler.'],
        ['patch("where.it.is.used")', 'Patch the name the code under test looks up; add autospec=True.']
      ]
    },
    {
      h: 'Suite strategy',
      rows: [
        ['Test pyramid', 'Many unit, fewer integration, few end-to-end tests.'],
        ['Integration with a database', 'Real SQL, clean state per test, real engine in a CI container.'],
        ['Coverage', 'Finds code that never ran; does not prove it was checked.'],
        ['Contract tests', 'Consumer states needs; provider verifies in its own CI before deploy.'],
        ['Property-based tests', 'A rule for all inputs; the tool generates and shrinks counterexamples.'],
        ['Mutation testing', 'Plant small bugs; surviving mutants show weak tests.']
      ]
    },
    {
      h: 'Flakiness and CI speed',
      rows: [
        ['Flaky test', 'Passes and fails on the same code; treat it as a bug signal.'],
        ['P(suite red)', '1 − (1 − p)^n for n tests that each flake with chance p.'],
        ['Wait for conditions', 'expect(locator).to_be_visible(), never time.sleep().'],
        ['Quarantine', 'Non-blocking job, owner, deadline, tracked flake rate.'],
        ['pytest --durations=10', 'Shows the slowest tests.'],
        ['pytest -n auto', 'Parallel run with pytest-xdist; tests must be independent.']
      ]
    },
    {
      h: 'Japanese client projects (common practice)',
      rows: [
        ['単体テスト · 結合テスト', 'Unit testing · integration testing.'],
        ['総合テスト · 受入テスト', 'System testing · client acceptance testing (UAT).'],
        ['テスト仕様書', 'Test specification: cases with steps, expected result, result.'],
        ['エビデンス', 'Evidence: screenshots, logs or reports that prove the result.'],
        ['障害票 · バグ収束曲線', 'Bug ticket · bug convergence curve (cumulative bugs per week).']
      ]
    }
  ],
  project: {
    title: 'Test a Small Checkout Module',
    intro: 'You get a small, slightly buggy checkout module for a fictional shop: cart totals, a discount code and shipping fees. Write a pytest suite that finds its bugs, proves your tests are strong, and runs fast enough for CI.',
    steps: [
      '<b>Set up.</b> Save the starter as <code>checkout.py</code>, create <code>tests/test_checkout.py</code>, install pytest and run <code>pytest -q</code>.',
      '<b>Unit tests.</b> Write Arrange-Act-Assert tests with behaviour names for <code>total</code>, <code>discount</code> and <code>shipping</code>. Include the boundaries ¥4,999, ¥5,000 and the ¥1,000 discount cap.',
      '<b>Find the bugs.</b> The starter has two bugs. Let your tests find them, then fix the code until everything is green.',
      '<b>Fixtures and parametrize.</b> Move cart setup into a fixture in <code>conftest.py</code> and turn repeated cases into one parametrized test with readable ids.',
      '<b>A test double.</b> <code>place_order</code> sends a receipt with a mailer. Test it with a <code>Mock</code> and check it was called once with the right order id.',
      '<b>Measure.</b> Run <code>pytest --cov=checkout --cov-branch</code>. Then hand-make two mutants (for example <code>&gt;=</code> → <code>&gt;</code>) and check your tests kill them.',
      '<b>Make it CI-ready.</b> Add a <code>smoke</code> marker to the three most important tests, register it in <code>pytest.ini</code>, and check <code>pytest -m smoke</code> runs in under a second.'
    ],
    starter: [
      '# checkout.py · Hanabi Retail (fictional) · has 2 bugs',
      'class Cart:',
      '    def __init__(self):',
      '        self.lines = []',
      '',
      '    def add(self, name, price, qty=1):',
      '        if qty < 0:',
      '            raise ValueError("qty must be positive")',
      '        self.lines.append((name, price, qty))',
      '',
      '    def total(self):',
      '        return sum(p * q for _, p, q in self.lines)',
      '',
      '',
      'def discount(total, code=None):',
      '    """SAKURA10: 10% off, at most 1,000 yen off."""',
      '    if code == "SAKURA10":',
      '        return min(total // 10, 1000)',
      '    return 0',
      '',
      '',
      'def shipping(total, member=False):',
      '    """Free from 5,000 yen or for members, else 500 yen."""',
      '    if total > 5000 or member:',
      '        return 0',
      '    return 500',
      '',
      '',
      'def place_order(cart, code, mailer, order_id):',
      '    t = cart.total()',
      '    to_pay = t - discount(t, code) + shipping(t)',
      '    mailer.send(f"order-{order_id}", to_pay)',
      '    return to_pay'
    ].join('\n'),
    done: [
      'pytest -q is green after your fixes, and every test name states a behaviour.',
      'Both bugs are fixed: shipping at exactly ¥5,000 is free, and a quantity of 0 is rejected.',
      'At least one fixture in conftest.py and one parametrized test with ids.',
      'place_order is tested with a Mock and assert_called_once_with.',
      'Branch coverage of checkout.py is 100%, and both of your hand-made mutants are killed.',
      'pytest -m smoke selects exactly three tests.'
    ],
    stretch: [
      'Add a Hypothesis property: for any cart, the amount to pay is never negative.',
      'Pass the member flag through place_order and test members with a fake customer repository.',
      'Run the suite with pytest -n auto (pytest-xdist) and confirm the result is the same in random order (for example with the pytest-randomly plugin).'
    ]
  }
};
