/* Growth & Product Analytics track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ga-cohort-table': {
    quiz: [
      { q: 'In a cohort table, what does reading down one column show?', o: ['One cohort over time', 'Different cohorts at the same age', 'One calendar week', 'The total number of users'], a: 1,
        why: 'A column fixes the age (e.g. week 1) and compares cohorts, which is how you see whether the product improved for newer users.' },
      { q: 'Week-1 retention is 160/400, 225/500 and 216/450. What is the weighted average?', o: ['44.3%', '45.0%', '48.0%', '44.5%'], a: 3,
        why: '(160 + 225 + 216) ÷ (400 + 500 + 450) = 601 ÷ 1,350 = 44.5%. 44.3% is the plain average of the three percentages.' },
      { q: 'An outage hit every user in one calendar week. Where does it show in the table?', o: ['Along a diagonal', 'In one row', 'In week 0 only', 'Nowhere'], a: 0,
        why: 'Each cohort is a different age in that week, so the dip lines up diagonally across rows and columns.' },
      { q: 'W4 shows only week 0 at 100%. What should you conclude?', o: ['W4 has perfect retention', 'W4 is the best cohort', 'Too early to judge W4', 'The table is broken'], a: 2,
        why: 'Week 0 is 100% by definition. A young cohort needs more weeks of data before it says anything.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Build a cohort table from three monthly cohorts: M1 [1000, 380, 300], M2 [1200, 480], M3 [900]. Print each row as percentages, then the weighted month-1 retention.',
      hint: 'Divide every cell by its row\'s first value; for the weighted average, sum counts before dividing.',
      solution: 'COHORTS = {"M1": [1000, 380, 300], "M2": [1200, 480], "M3": [900]}\nfor name, row in COHORTS.items():\n    print(name, [f"{n / row[0]:.0%}" for n in row])\n# M1 100% 38% 30% | M2 100% 40% | M3 100%\nold = [r for r in COHORTS.values() if len(r) > 1]\nprint(f"{sum(r[1] for r in old) / sum(r[0] for r in old):.1%}")   # 39.1%',
      lang: 'python'
    }
  },
  'ga-funnel-sql': {
    quiz: [
      { q: 'The naive query gives 5 → 4 → 2; the ordered 7-day funnel gives 5 → 3 → 1. Why is the naive one higher?', o: ['It counts events, not users', 'It ignores step order and timing', 'It uses a longer window', 'It double-counts sign-ups'], a: 1,
        why: 'The naive version counts anyone who ever did each event. u5 (trip on day 12) and u4 (invite before trip) inflate it.' },
      { q: 'u5 signed up on day 2 and created a trip on day 12. With a 7-day window from sign-up, does the trip count?', o: ['No, the window closed before day 9', 'Yes, any trip counts', 'Yes, because day 12 < 14', 'Only if u5 also invited a friend'], a: 0,
        why: 'The window is [day 2, day 9). Day 12 is outside it, so u5 stops at step 1.' },
      { q: 'Why does the query use COUNT(DISTINCT user_id) rather than COUNT(*) on events?', o: ['It is faster', 'COUNT(*) is not valid SQL', 'Funnels count people, and one person can send an event many times', 'DISTINCT removes nulls'], a: 2,
        why: 'A user who created three trips must count once at the trip step; the funnel is about people moving forward.' },
      { q: 'What is the role of each CTE (s, t, i) in the ordered funnel?', o: ['They sort the events', 'They remove duplicates only', 'They create indexes', 'Each one is a step that keeps only users who passed the step before'], a: 3,
        why: 's finds sign-ups, t joins to s and keeps trips inside the window, i joins to t and keeps invites after the trip.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a query that counts, per sign-up day, how many users signed up and how many of them created a trip within 3 days of signing up. Table: events(user_id, event, ts).',
      hint: 'Start from a CTE of first sign-ups, LEFT JOIN trips inside the window, then GROUP BY the sign-up date.',
      solution: "WITH s AS (\n  SELECT user_id, MIN(ts) AS t1 FROM events\n  WHERE event = 'signed_up' GROUP BY user_id\n), t AS (\n  SELECT DISTINCT s.user_id FROM s\n  JOIN events e ON e.user_id = s.user_id\n  WHERE e.event = 'trip_created'\n    AND e.ts >= s.t1 AND e.ts < s.t1 + INTERVAL '3 days'\n)\nSELECT CAST(s.t1 AS DATE) AS signup_day,\n       COUNT(*) AS signed_up,\n       COUNT(t.user_id) AS trip_in_3_days\nFROM s LEFT JOIN t ON t.user_id = s.user_id\nGROUP BY CAST(s.t1 AS DATE)\nORDER BY signup_day;",
      lang: 'sql'
    }
  },
  'ga-activation': {
    quiz: [
      { q: 'With threshold "1 invite or more", 40% of users reach it. How do their week-4 retention and everyone else\'s compare?', o: ['62% vs 24%', '50% vs 15%', '56% vs 15%', '66% vs 29%'], a: 2,
        why: '449 of 800 users who invited stay (56%), against 180 of 1,200 who did not (15%).' },
      { q: 'Why not choose "3 or more invites" even though those users stay at 66%?', o: ['Only 7.5% reach it and the gap is smaller', '66% is too high to be real', 'It happens too early', 'It is harder to track'], a: 0,
        why: 'A good activation threshold must be reachable by many users and separate stayers clearly; 3+ fails on both.' },
      { q: 'Users who invite a friend stay more. What is the right next step?', o: ['Force every user to invite before using the app', 'Run an experiment that nudges half of new users to invite', 'Report it as proven cause', 'Stop tracking other actions'], a: 1,
        why: 'Inviters may simply be more motivated. Only a randomized test shows whether encouraging invites causes better retention.' },
      { q: 'Which is NOT a property of a good activation metric?', o: ['It happens early in the user\'s life', 'It separates stayers from leavers', 'Many users can reach it', 'It is the action with the highest retention, whatever its reach'], a: 3,
        why: 'Highest retention alone can point to a tiny, already-loyal group. Reach and timing matter as much as separation.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A notes app groups new users by notes created in week 1: 0 notes (3,000 users, 300 retained), 1–2 (1,500, 450), 3–5 (1,000, 450), 6+ (500, 300). For thresholds "1+", "3+" and "6+", print reach, retention of those who reached it, and of those who did not.',
      hint: 'Keep the buckets in order and split them into hit and miss lists at each threshold index.',
      solution: 'B = [(3000, 300), (1500, 450), (1000, 450), (500, 300)]\ntotal = sum(n for n, _ in B)\nfor k, name in [(1, "1+"), (2, "3+"), (3, "6+")]:\n    hit, miss = B[k:], B[:k]\n    reach = sum(n for n, _ in hit) / total\n    rh = sum(r for _, r in hit) / sum(n for n, _ in hit)\n    rm = sum(r for _, r in miss) / sum(n for n, _ in miss)\n    print(name, f"{reach:.0%} {rh:.0%} {rm:.0%}")\n# 1+ 50% 40% 10% | 3+ 25% 50% 17% | 6+ 8% 60% 22%',
      lang: 'python'
    }
  },
  'ga-tracking-plan': {
    quiz: [
      { q: 'An event arrives named "TripCreated" while the plan says trip_created. What should the pipeline do?', o: ['Accept it as a new event', 'Rename it silently forever', 'Reject it and report it to the sending team', 'Merge it into app_opened'], a: 2,
        why: 'Accepting it splits one action across two names. Rejecting and reporting gets the app fixed at the source.' },
      { q: 'The same event id e3 arrives twice after a mobile retry. What happens?', o: ['The second copy is dropped as a duplicate', 'Both copies count', 'Both copies are rejected', 'The event is renamed'], a: 0,
        why: 'Deduplicating on a unique event id stops retries from inflating counts.' },
      { q: 'An event happened at 16:30 UTC on 1 March. Which day is it for a team in Japan?', o: ['28 February', '1 March', '3 March', '2 March'], a: 3,
        why: 'Japan Standard Time is UTC+9 with no daylight saving, so 16:30 UTC is 01:30 the next day, 2 March.' },
      { q: 'Which property should NOT be in an event?', o: ['trip_id', 'The user\'s email address', 'app_version', 'city'], a: 1,
        why: 'Keep personal data out of analytics events and use internal ids. In Japan, the APPI governs personal information.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a validator for a plan where <code>signed_up</code> needs {method} and <code>plan_upgraded</code> needs {plan, price}. Feed it four events (one valid, one unknown name, one missing price, one duplicate id) and print accepted ids and rejection reasons.',
      hint: 'Check the duplicate first, then the name, then missing properties with set difference.',
      solution: 'PLAN = {"signed_up": {"method"}, "plan_upgraded": {"plan", "price"}}\nIN = [("a1", "signed_up", {"method": "email"}),\n      ("a2", "SignUp", {"method": "line"}),\n      ("a3", "plan_upgraded", {"plan": "premium"}),\n      ("a1", "signed_up", {"method": "email"})]\nseen, ok, bad = set(), [], []\nfor eid, name, props in IN:\n    if eid in seen:\n        continue\n    seen.add(eid)\n    if name not in PLAN:\n        bad.append((eid, "unknown"))\n    elif PLAN[name] - props.keys():\n        bad.append((eid, "missing " + ", ".join(sorted(PLAN[name] - props.keys()))))\n    else:\n        ok.append(eid)\nprint(ok, bad)   # [\'a1\'] [(\'a2\', \'unknown\'), (\'a3\', \'missing price\')]',
      lang: 'python'
    }
  }
});
