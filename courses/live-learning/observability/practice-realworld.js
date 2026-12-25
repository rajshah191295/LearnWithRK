/* Observability track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons (realworld.js).
 * Numbers match the lesson data; prices are example prices. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'obv-incident': {
    quiz: [
      { q: 'The sale starts at 21:00, the alert fires at 21:03 and errors are back to normal at 21:22. What are time to detect and time to recover?', o: ['3 and 19 minutes', '3 and 22 minutes', '22 and 3 minutes', '5 and 22 minutes'], a: 1,
        why: 'Both are measured from the start of impact (21:00): detect at 21:03 = 3 minutes, recover at 21:22 = 22 minutes.' },
      { q: 'Half of checkouts use a coupon. Coupon checkouts fail at 18%, the others at 0.4%. What is the overall error rate?', o: ['4.6%', '18.4%', '0.4%', '9.2%'], a: 3,
        why: '0.5 × 18% + 0.5 × 0.4% = 9% + 0.2% = 9.2%. Against a 0.1% budget that is a burn rate of 92.' },
      { q: 'The cause is a full coupon-DB connection pool. What should happen first?', o: ['Mitigate: turn off coupon stacking to cut the load', 'Find who changed the pool size', 'Write the postmortem', 'Wait for traffic to drop after the sale'], a: 0,
        why: 'Stop user impact first (flag off, roll back, scale). Root cause and lessons come after users are safe.' },
      { q: 'What makes a postmortem “blameless”?', o: ['Nobody writes it down', 'Only managers attend', 'It focuses on systems and conditions, not on punishing people', 'It skips action items'], a: 2,
        why: 'People share facts openly when they are not blamed, which leads to better fixes: tests, alerts, limits and runbooks.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write an incident timeline helper: given events <code>(minute, text)</code> after the start, print each as a JST clock time (start 21:00), then print time to detect (first alert event) and time to recover (last event).',
      hint: 'Use datetime and timedelta(minutes=m). Mark the alert event with a word you can search for, like "alert".',
      solution: [
        'from datetime import datetime, timedelta',
        'START = datetime(2026, 11, 27, 21, 0)  # JST',
        'EVENTS = [(0, "sale starts"), (3, "alert: fast burn"),',
        '          (11, "trace: coupon.validate timeout"),',
        '          (18, "flag off"), (22, "recovered")]',
        'for m, text in EVENTS:',
        '    print((START + timedelta(minutes=m)).strftime("%H:%M"), text)',
        'detect = next(m for m, t in EVENTS if t.startswith("alert"))',
        'recover = EVENTS[-1][0]',
        'print("detect", detect, "min, recover", recover, "min")'
      ].join('\n'),
      lang: 'python'
    }
  },
  'obv-rollout': {
    quiz: [
      { q: 'What is the best first step for the client with logs on 12 servers and 300 alert emails a day?', o: ['Buy the most popular observability tool', 'Instrument all 40 services at once', 'Pick the few user journeys that matter most and start there', 'Delete all alerts'], a: 2,
        why: 'Journeys give priorities and SLO targets. Tools and full coverage follow; starting with everything spreads effort thin.' },
      { q: 'A log has the UTC time 12:00:05Z. What is that in Japan Standard Time?', o: ['21:00:05', '12:00:05', '03:00:05', '20:00:05'], a: 0,
        why: 'JST is UTC+9 all year (Japan has no daylight saving time): 12:00 + 9 h = 21:00.' },
      { q: 'Alerts go from 300 a day to 18 a day. By what percentage did noise drop?', o: ['18%', '82%', '6%', '94%'], a: 3,
        why: '1 − 18 ÷ 300 = 0.94, so 94% fewer alerts.' },
      { q: 'Which statement about personal data in the client’s logs is sound?', o: ['Log everything; storage is cheap', 'Mask or drop personal data such as phone numbers, and check APPI guidance and the client’s policy', 'Personal data rules only apply to databases', 'Encrypting the disk means anything can be logged'], a: 1,
        why: 'Minimise and mask at the source or in the Collector, and confirm requirements with official guidance and the client. This is general education, not legal advice.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a phase plan checker: given phases <code>(name, start_week, end_week)</code>, confirm there are no gaps or overlaps, print the total weeks, and print which phase is active in a given week.',
      hint: 'Each phase must start where the previous one ended. For the active phase, find start ≤ week &lt; end.',
      solution: [
        'PHASES = [("assess", 0, 2), ("instrument 3 journeys", 2, 8),',
        '          ("SLOs + burn alerts", 8, 12), ("runbooks + on-call", 12, 16)]',
        'for prev, cur in zip(PHASES, PHASES[1:]):',
        '    assert cur[1] == prev[2], f"gap or overlap before {cur[0]}"',
        'print("total weeks:", PHASES[-1][2] - PHASES[0][1])  # 16',
        'def active(week):',
        '    return next(n for n, s, e in PHASES if s <= week < e)',
        'print(active(5), "|", active(10))'
      ].join('\n'),
      lang: 'python'
    }
  },
  'obv-cost': {
    quiz: [
      { q: 'Logs cost $6,000 of an $8,100 monthly bill. Roughly what share is that?', o: ['74%', '50%', '26%', '90%'], a: 0,
        why: '6,000 ÷ 8,100 ≈ 0.74. Start with the biggest line.' },
      { q: 'DEBUG lines are 40% of 12,000 GB of logs at an example $0.50 per GB. What does turning them off save?', o: ['$600', '$4,800', '$2,400', '$6,000'], a: 2,
        why: '40% × 12,000 GB = 4,800 GB; × $0.50 = $2,400 a month.' },
      { q: 'Which cut is the riskiest?', o: ['Dropping DEBUG logs in production', 'Sampling away error traces', 'Moving access logs to an archive tier', 'Removing a pod label from metrics'], a: 1,
        why: 'Error traces are exactly what you need during an incident. Keep errors at 100% and cut the boring volume instead.' },
      { q: 'The bill falls from $8,100 to $2,730. What is the reduction?', o: ['about 34%', 'about 50%', 'about 73%', 'about 66%'], a: 3,
        why: '1 − 2,730 ÷ 8,100 ≈ 0.66, so about two thirds less.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Build a small “what if” calculator: a <code>bill()</code> function with example prices, then a list of actions (each a function that changes the inputs). Apply them one by one and print the saving of each.',
      hint: 'Keep the inputs in a dict. Each action returns a new dict; compute the bill before and after each one.',
      solution: [
        'PRICES = {"log_gb": 0.50, "archive_gb": 0.03, "series": 0.003, "span_gb": 0.30}',
        'def bill(x):',
        '    return round(sum(x[k] * PRICES[k] for k in PRICES))',
        'state = {"log_gb": 12_000, "archive_gb": 0, "series": 400_000, "span_gb": 3_000}',
        'ACTIONS = [("drop DEBUG", lambda x: {**x, "log_gb": x["log_gb"] * 0.6}),',
        '           ("archive access logs", lambda x: {**x, "log_gb": x["log_gb"] - 3000, "archive_gb": 3000}),',
        '           ("remove pod label", lambda x: {**x, "series": 150_000}),',
        '           ("tail sampling", lambda x: {**x, "span_gb": x["span_gb"] * 0.1})]',
        'print("before", bill(state))  # 8100',
        'for name, act in ACTIONS:',
        '    new = act(state)',
        '    print(name, bill(state) - bill(new))',
        '    state = new',
        'print("after", bill(state))  # 2730'
      ].join('\n'),
      lang: 'python'
    }
  }
});
