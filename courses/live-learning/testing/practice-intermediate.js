/* Software Testing track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'fixtures': {
    quiz: [
      { q: 'How does a pytest test get the account fixture?', o: ['It calls account() itself', 'It imports it from conftest.py', 'It names account as a function argument', 'It decorates itself with @account'], a: 2,
        why: 'pytest matches argument names to fixtures, builds them and passes them in. conftest.py fixtures need no import.' },
      { q: 'Forty tests each need a rates table that takes 2 s to load. How long does loading take with function scope versus session scope?', o: ['80 s vs 2 s', '40 s vs 2 s', '2 s vs 80 s', '80 s vs 40 s'], a: 0,
        why: 'Function scope rebuilds it for every test: 40 × 2 = 80 s. Session scope builds it once: 2 s.' },
      { q: 'Where does teardown code go in a yield fixture?', o: ['Before the yield', 'After the yield', 'In a separate test', 'In conftest.py only'], a: 1,
        why: 'Code before yield is setup; after yield is teardown, which runs when the test ends, pass or fail.' },
      { q: 'A test passes alone but fails when the whole suite runs. A session-scoped fixture is involved. Most likely cause?', o: ['pytest is broken', 'Another test changed the shared object, so the result depends on order', 'Session fixtures run after the tests', 'The fixture is too fast'], a: 1,
        why: 'Shared fixtures must be read-only. If one test mutates them, later tests see the change. Make it function-scoped or copy it per test.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a fixture <code>notes_file</code> that creates <code>notes.txt</code> in a fresh folder with one line “hello”, hands its path to the test, and checks after the test that the file still exists. Then write a test that appends a line and reads both lines back.',
      hint: 'Use the built-in tmp_path fixture inside your fixture, and yield the path. Code after yield runs as teardown.',
      solution: [
        'import pytest',
        '',
        '@pytest.fixture',
        'def notes_file(tmp_path):',
        '    p = tmp_path / "notes.txt"',
        '    p.write_text("hello\\n")',
        '    yield p',
        '    assert p.exists()   # teardown check',
        '',
        'def test_append_keeps_old_lines(notes_file):',
        '    with open(notes_file, "a") as f:',
        '        f.write("world\\n")',
        '    lines = notes_file.read_text().splitlines()',
        '    assert lines == ["hello", "world"]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'test-doubles': {
    quiz: [
      { q: 'The clock in the order test always returns "2026-04-01". Which kind of double is it?', o: ['Mock', 'Fake', 'Stub', 'Spy'], a: 2,
        why: 'A stub gives canned answers to calls. A mock is used to verify calls; a fake is a working simplified implementation.' },
      { q: 'FakeRepo keeps orders in a dict and really saves and loads them. What is it?', o: ['A dummy', 'A fake', 'A stub', 'A mock'], a: 1,
        why: 'A fake works, just in a lighter way than the real thing (memory instead of a database server).' },
      { q: 'shop/orders.py does `from shop.payments import charge`. What should you patch?', o: ['"shop.payments.charge"', '"charge"', '"shop.orders.charge"', '"payments.charge"'], a: 2,
        why: 'from-import copies the name into shop.orders. Patch it where the code under test looks it up: shop.orders.charge.' },
      { q: 'The mail library changed: send() now needs three arguments. Tests with a plain Mock() still pass. What helps most?', o: ['More mocks', 'autospec=True plus a small integration test with the real library', 'Deleting the test', 'Running the tests twice'], a: 1,
        why: 'autospec makes the mock reject calls the real signature would reject, and an integration test checks the real thing still works.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> <code>greet(user_id, repo, clock)</code> returns “Good morning, Aoi” before 12:00 and “Good afternoon, Aoi” after. Test both cases with a <b>fake</b> repo and a <b>stub</b> clock, no real time.',
      hint: 'The fake can be a dict-backed class with get(). The stub clock can be a lambda that returns a fixed hour.',
      solution: [
        'def greet(user_id, repo, clock):',
        '    name = repo.get(user_id)',
        '    part = "morning" if clock() < 12 else "afternoon"',
        '    return f"Good {part}, {name}"',
        '',
        'class FakeUsers:',
        '    def __init__(self, rows): self.rows = rows',
        '    def get(self, i): return self.rows[i]',
        '',
        'def test_morning_greeting():',
        '    repo = FakeUsers({1: "Aoi"})',
        '    assert greet(1, repo, lambda: 9) == "Good morning, Aoi"',
        '',
        'def test_afternoon_greeting():',
        '    repo = FakeUsers({1: "Aoi"})',
        '    assert greet(1, repo, lambda: 15) == "Good afternoon, Aoi"'
      ].join('\n'),
      lang: 'python'
    }
  },

  'pyramid-integration': {
    quiz: [
      { q: 'A suite has 1,200 unit tests at 0.005 s, 150 integration tests at 0.2 s and 20 end-to-end tests at 9 s. Total time?', o: ['36 s', '216 s', '180 s', '1,370 s'], a: 1,
        why: '6 s + 30 s + 180 s = 216 s, about 3.6 minutes. Note that 20 end-to-end tests take most of it.' },
      { q: 'What is the “ice-cream cone”?', o: ['A suite with mostly end-to-end and manual tests and few unit tests', 'A pyramid with extra integration tests', 'A test that runs in a container', 'A way to cache test results'], a: 0,
        why: 'It is the pyramid upside down: slow, flaky, and feedback comes far too late.' },
      { q: 'Why give each database test a fresh database or a rolled-back transaction?', o: ['To make tests slower', 'So no test sees rows left by another and order does not matter', 'Because SQLite requires it', 'To raise coverage'], a: 1,
        why: 'Isolation makes results repeatable. Leftover rows cause tests that pass alone and fail together.' },
      { q: 'Integration tests pass on SQLite but a query fails on production PostgreSQL. Best fix?', o: ['Stop testing SQL', 'Mock the database', 'Also run the integration tests against PostgreSQL in a container in CI', 'Use more end-to-end tests'], a: 2,
        why: 'Engines differ in types, functions and locking. Testing on the real engine gives parity; a container keeps it cheap.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write an integration test for <code>OrderRepo</code> using <code>sqlite3</code> in memory: a fixture builds the <code>orders</code> table, the test saves orders 7 (¥3,200) and 8 (¥1,500) and checks <code>total_sales()</code> is 4,700.',
      hint: 'Create the connection in a yield fixture, run CREATE TABLE, yield it, close it after. The repo runs INSERT and SELECT SUM(total).',
      solution: [
        'import sqlite3, pytest',
        '',
        'class OrderRepo:',
        '    def __init__(self, con): self.con = con',
        '    def save(self, i, total):',
        '        self.con.execute(',
        '            "INSERT INTO orders VALUES (?, ?)", (i, total))',
        '    def total_sales(self):',
        '        row = self.con.execute(',
        '            "SELECT COALESCE(SUM(total), 0) FROM orders").fetchone()',
        '        return row[0]',
        '',
        '@pytest.fixture',
        'def db():',
        '    con = sqlite3.connect(":memory:")',
        '    con.execute("CREATE TABLE orders (id INTEGER PRIMARY KEY, total INTEGER)")',
        '    yield con',
        '    con.close()',
        '',
        'def test_total_sales(db):',
        '    repo = OrderRepo(db)',
        '    repo.save(7, 3200)',
        '    repo.save(8, 1500)',
        '    assert repo.total_sales() == 4700'
      ].join('\n'),
      lang: 'python'
    }
  },

  'coverage': {
    quiz: [
      { q: 'One test calls shipping(6000, False) and every line runs. What is the branch coverage of the if?', o: ['100%', '50%', '0%', 'It cannot be measured'], a: 1,
        why: 'Only the true outcome of the if was taken. Branch coverage counts both outcomes, so 1 of 2 = 50%.' },
      { q: 'A test calls shipping(1000, False) but has no assert. What does it add?', o: ['Coverage, but no checking', 'Nothing at all', 'A full check of the small-order fee', 'A failing test'], a: 0,
        why: 'The code runs, so coverage rises, but a wrong result would still pass. Coverage measures execution, not verification.' },
      { q: 'With 100% line and branch coverage, which bug can still pass?', o: ['A syntax error', 'Using > instead of >= at the ¥5,000 boundary', 'A missing import', 'An infinite loop in every call'], a: 1,
        why: 'No test uses exactly ¥5,000, so the boundary bug changes no test result. Coverage cannot see which values were tried.' },
      { q: 'Which use of coverage is most helpful?', o: ['A hard 100% gate on all legacy code', 'Ranking developers by coverage', 'Finding code no test runs, and checking diff coverage on new changes', 'Replacing code review'], a: 2,
        why: 'Uncovered code is surely untested, so coverage is a good gap finder. As a target it invites tests with no real checks.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The shipping tests reach 100% coverage but miss bugs. Add tests that would catch a <code>&gt;</code> vs <code>&gt;=</code> boundary bug and a broken <code>member</code> rule, and fix the test with no assert.',
      hint: 'Test exactly at ¥5,000 and just below it (¥4,999), and a small order with member=True. Every test needs an assert.',
      solution: [
        'def shipping(total, member):',
        '    return 0 if total >= 5000 or member else 500',
        '',
        'def test_small_order_pays():',
        '    assert shipping(1000, False) == 500',
        '',
        'def test_free_at_exactly_5000():',
        '    assert shipping(5000, False) == 0',
        '',
        'def test_just_below_threshold_pays():',
        '    assert shipping(4999, False) == 500',
        '',
        'def test_member_ships_free():',
        '    assert shipping(100, True) == 0'
      ].join('\n'),
      lang: 'python'
    }
  }
});
