/* Software Testing track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'flaky-incident': {
    quiz: [
      { q: 'All 3 failures of the “flaky” test started before 09:00 JST. Why does that matter?', o: ['It shows the CI servers are slow in the morning', 'Before 09:00 JST the UTC date is still the previous day, so a UTC-based date gives the wrong business day', 'Tests should not run in the morning', 'It is a coincidence'], a: 1,
        why: 'JST is UTC+9. At 07:30 JST it is 22:30 UTC the day before, so date.today() on a UTC server returns yesterday.' },
      { q: 'What was the main mistake in how the team handled the failures?', o: ['Running CI too often', 'Adding silent reruns that made a real signal invisible', 'Writing the test in pytest', 'Using JST at all'], a: 1,
        why: 'The test was right. Reruns turned its warnings green, and the bug reached production a month later.' },
      { q: 'Which code change makes the date logic testable?', o: ['Call datetime.now() in more places', 'Pass now (or a clock) as an argument and convert to Asia/Tokyo explicitly', 'Set the CI server time zone to JST', 'Add sleep() before the test'], a: 1,
        why: 'With time as an input, tests can fix exact instants such as 00:30 or 08:59 JST. Changing the CI time zone would only hide the bug again.' },
      { q: 'What makes a postmortem “blameless”?', o: ['Nobody writes it down', 'It looks for system causes and actions with owners, not for a person to blame', 'Only managers attend', 'It is written by the person who caused the bug'], a: 1,
        why: 'People share facts openly when they are not afraid of blame, so the real causes (here: silent reruns, an untestable clock) get fixed.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>business_date(now)</code> for a Japanese payments company, plus tests at 23:59 and 00:30 JST and at 22:30 UTC, so the midnight cut-off is pinned down.',
      hint: 'Use zoneinfo.ZoneInfo("Asia/Tokyo") and now.astimezone(JST).date(). Build test instants with tzinfo set.',
      solution: [
        'from datetime import datetime, date',
        'from zoneinfo import ZoneInfo',
        'JST, UTC = ZoneInfo("Asia/Tokyo"), ZoneInfo("UTC")',
        '',
        'def business_date(now):',
        '    return now.astimezone(JST).date()',
        '',
        'def test_2359_jst_is_same_day():',
        '    t = datetime(2026, 4, 1, 23, 59, tzinfo=JST)',
        '    assert business_date(t) == date(2026, 4, 1)',
        '',
        'def test_0030_jst_is_next_day():',
        '    t = datetime(2026, 4, 2, 0, 30, tzinfo=JST)',
        '    assert business_date(t) == date(2026, 4, 2)',
        '',
        'def test_utc_evening_is_next_jst_day():',
        '    t = datetime(2026, 4, 1, 22, 30, tzinfo=UTC)',
        '    assert business_date(t) == date(2026, 4, 2)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'client-test-strategy': {
    quiz: [
      { q: 'In the V-model, which test level usually checks against the basic design (基本設計)?', o: ['単体テスト (unit)', '結合テスト (integration)', '受入テスト (acceptance)', 'None of them'], a: 1,
        why: 'Unit tests match the detailed design, integration tests the basic design, and system and acceptance tests the requirements.' },
      { q: 'What is エビデンス in a Japanese test specification?', o: ['The bug ticket', 'Proof that the test ran and its result, such as screenshots, logs or reports', 'The expected result', 'The test plan'], a: 1,
        why: 'Clients often want evidence per test case. Generating it automatically (reports, screenshots from Playwright) saves days.' },
      { q: 'Integration testing has 420 cases on 25 KLOC and found 58 bugs. What are test density and bug density?', o: ['16.8 cases/KLOC and 2.32 bugs/KLOC', '25 and 58', '420 and 58', '0.06 and 0.43'], a: 0,
        why: '420 ÷ 25 = 16.8 and 58 ÷ 25 = 2.32. Compare them with similar past projects, not with a universal number.' },
      { q: 'Weekly new bugs were 12, 18, 14, 8, 4, 2. What does the cumulative curve show?', o: ['Quality is getting worse', 'It is flattening: fewer new bugs each week, which supports ending the phase if severe bugs are closed', 'Testing should restart', 'Nothing useful'], a: 1,
        why: 'The cumulative totals 12, 30, 44, 52, 56, 58 rise more and more slowly. Check that testing effort did not simply drop at the same time.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have automated tests tagged with spec IDs and a list of spec rows. Write a script that fills the result column (OK / NG / not run) for each spec row from a dict of test results.',
      hint: 'Map spec ID → list of test outcomes. A row is OK only if all its tests passed, NG if any failed, and “not run” if it has no automated test.',
      solution: [
        'SPEC = ["IT-0141", "IT-0142", "IT-0143"]',
        'RESULTS = {  # from the JUnit report',
        '    ("IT-0142", "test_status_update_to_delivered"): "passed",',
        '    ("IT-0143", "test_status_after_cancel"): "failed",',
        '}',
        '',
        'def row_result(case_id):',
        '    outs = [r for (c, _), r in RESULTS.items() if c == case_id]',
        '    if not outs:',
        '        return "not run"',
        '    return "OK" if all(o == "passed" for o in outs) else "NG"',
        '',
        'for c in SPEC:',
        '    print(c, row_result(c))',
        '# IT-0141 not run · IT-0142 OK · IT-0143 NG'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ci-time-budget': {
    quiz: [
      { q: 'The pipeline stages take 4, 2, 6, 11 and 15 minutes. What is the total, and how far over a 10-minute budget is it?', o: ['38 min, 28 over', '28 min, 18 over', '15 min, 5 over', '38 min, 10 over'], a: 0,
        why: '4 + 2 + 6 + 11 + 15 = 38 minutes, which is 28 minutes over the budget.' },
      { q: 'What should you do first to speed up a slow test suite?', o: ['Buy faster CI machines', 'Measure where the time goes, e.g. with pytest --durations', 'Delete the slowest tests', 'Run tests less often'], a: 1,
        why: 'A few tests or stages usually take most of the time. Measuring tells you where effort pays off.' },
      { q: 'With pytest -n 4, unit tests went from 6 to 1.8 minutes, not 1.5. Why?', o: ['xdist is broken', 'Worker start-up, uneven test lengths and per-worker fixtures add overhead', 'Only two workers were used', 'Unit tests cannot run in parallel'], a: 1,
        why: 'Parallel runs are rarely perfectly linear. They also require independent tests with no shared state.' },
      { q: 'Moving the full e2e suite from pull requests to after merge means…', o: ['Those tests are deleted', 'They still run, but give feedback a little later; PRs run a fast smoke subset', 'Bugs can never be caught', 'Coverage drops to zero'], a: 1,
        why: 'Every test still runs, just at the stage where its feedback is worth the wait. Smoke tests keep the main journeys checked on each PR.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Given stage times and a list of planned improvements, write a small calculator that prints the pipeline time after each improvement and whether it meets a 10-minute budget.',
      hint: 'Keep the stages in a dict, apply each change as (stage, new_minutes), and sum after every step.',
      solution: [
        'stages = {"install": 4, "lint": 2, "unit": 6,',
        '          "integration": 11, "e2e": 15}',
        'changes = [("integration", 7), ("install", 1),',
        '           ("unit", 1.8), ("integration", 2.2),',
        '           ("e2e", 2)]',
        'BUDGET = 10',
        '',
        'print("start", sum(stages.values()))',
        'for stage, minutes in changes:',
        '    stages[stage] = minutes',
        '    total = round(sum(stages.values()), 1)',
        '    print(stage, total, "ok" if total <= BUDGET else "over")',
        '# ... e2e 9.0 ok'
      ].join('\n'),
      lang: 'python'
    }
  }
});
