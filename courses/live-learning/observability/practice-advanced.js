/* Observability track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons (advanced.js).
 * Numbers match the lesson data; prices are example prices. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'obv-burn-rate': {
    quiz: [
      { q: 'An SLO of 99.9% over 30 days allows how much full outage time?', o: ['4.3 minutes', '7.2 hours', '43.2 minutes', '3 days'], a: 2,
        why: '0.1% of 30 × 24 × 60 = 43,200 minutes is 43.2 minutes.' },
      { q: 'With a 99.9% SLO, the error rate is 1.8%. What is the burn rate, and how long until the 30-day budget is gone?', o: ['18, about 40 hours', '1.8, about 17 days', '180, about 4 hours', '0.18, never'], a: 0,
        why: 'Burn rate = 0.018 ÷ 0.001 = 18. The budget lasts 720 h ÷ 18 = 40 h.' },
      { q: 'A burn rate of 14.4 sustained for 1 hour uses what share of a 30-day budget?', o: ['0.5%', '1%', '14.4%', '2%'], a: 3,
        why: '14.4 × 1 h ÷ 720 h = 0.02 = 2%. That is why 14.4 over 1 h is a common fast-burn paging threshold.' },
      { q: 'Why does each burn-rate rule also check a short window (e.g. 5 minutes for a 1-hour rule)?', o: ['To page twice as often', 'So the alert stops soon after the problem is fixed, and short spikes alone do not fire it', 'Because long windows are inaccurate', 'To save storage'], a: 1,
        why: 'Requiring both windows to exceed the threshold keeps precision and lets the alert reset quickly once the error rate drops.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>check(error_rate_1h, error_rate_5m)</code> for a 99.9% SLO that returns <code>"page"</code> only when <b>both</b> windows burn at 14.4 or more, otherwise <code>"ok"</code>. Test it on a real incident, a short spike and a recovery.',
      hint: 'Burn = error rate ÷ 0.001. Page only if burn(1h) ≥ 14.4 and burn(5m) ≥ 14.4.',
      solution: [
        'BUDGET = 1 - 0.999',
        'def burn(rate):',
        '    return rate / BUDGET',
        'def check(rate_1h, rate_5m, threshold=14.4):',
        '    if burn(rate_1h) >= threshold and burn(rate_5m) >= threshold:',
        '        return "page"',
        '    return "ok"',
        'print(check(0.018, 0.020))  # page: real incident',
        'print(check(0.004, 0.050))  # ok: short spike, 1 h burn only 4',
        'print(check(0.016, 0.0005)) # ok: fixed, 5 m window recovered'
      ].join('\n'),
      lang: 'python'
    }
  },
  'obv-cardinality': {
    quiz: [
      { q: 'A metric has labels route (12 values), status (5) and region (3). How many time series can it have?', o: ['180', '60', '20', '1,800'], a: 0,
        why: 'Labels multiply: 12 × 5 × 3 = 180 combinations, each its own series.' },
      { q: 'Adding a pod label with 40 values to those 180 series gives how many?', o: ['220', '1,800', '7,200', '72,000'], a: 2,
        why: '180 × 40 = 7,200 series.' },
      { q: 'Where should a user_id with 50,000 values go?', o: ['As a metric label', 'As an attribute on traces and in structured logs', 'In the metric name', 'Nowhere; never record it'], a: 1,
        why: 'Unbounded ids explode metric series. Traces and logs store each event once, so per-user detail belongs there (with care for personal data).' },
      { q: 'Why does a pod label cause extra cost even with only 40 pods?', o: ['Pods are expensive', 'It does not', 'Pods send more data', 'Pod names change on every deploy, so old series end and new ones start (churn)'], a: 3,
        why: 'Short-lived label values keep creating new series; for a while you store and pay for both old and new.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a “label review” function: given a dict of label → distinct values and a series limit, print the total series, and if over the limit, suggest the label whose removal saves the most.',
      hint: 'Total = product of all values. Removing a label divides the total by its count, so the label with the most values saves the most.',
      solution: [
        'from math import prod',
        'def review(labels, limit=10_000):',
        '    total = prod(labels.values())',
        '    print("series:", total)',
        '    if total > limit:',
        '        worst = max(labels, key=labels.get)',
        '        print("remove", worst, "->", total // labels[worst])',
        'review({"route": 12, "status": 5, "region": 3})',
        'review({"route": 12, "status": 5, "region": 3, "user_id": 50_000})',
        '# series: 180 · series: 9000000, remove user_id -> 180'
      ].join('\n'),
      lang: 'python'
    }
  },
  'obv-sampling': {
    quiz: [
      { q: 'Head sampling keeps 10% of 10,000 traces. About how many of the 100 error traces survive?', o: ['100', '50', '0', '10'], a: 3,
        why: 'The decision is made before the outcome is known, so errors are kept at the same 10% rate: about 10.' },
      { q: 'Tail sampling keeps all 100 errors, all 200 slow traces and 5% of the other 9,700. How many traces are kept?', o: ['300', '785', '1,000', '9,700'], a: 1,
        why: '100 + 200 + 0.05 × 9,700 = 100 + 200 + 485 = 785.' },
      { q: 'Why must all spans of one trace reach the same Collector for tail sampling?', o: ['To compress them better', 'Collectors cannot talk to backends otherwise', 'The decision needs the whole trace; split spans cannot be judged together', 'It is only needed for head sampling'], a: 2,
        why: 'A tail decision looks at the complete trace. Route by trace id (for example with a load-balancing exporter) so one Collector sees it all.' },
      { q: 'What carries the head-sampling decision to downstream services?', o: ['The sampled flag in the traceparent header', 'A separate API call', 'A shared database row', 'The log level'], a: 0,
        why: 'The last field of traceparent (01 = sampled) travels with the request, so every service makes the same choice.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Simulate tail sampling: given traces as <code>(id, status, duration_ms)</code>, keep all errors, all traces over 2,000 ms, and a deterministic 5% of the rest (use <code>hash(id) % 100 &lt; 5</code> with a stable hash). Print how many of each kind you keep.',
      hint: 'Python’s built-in hash() of strings changes between runs; use zlib.crc32 on the id for a stable value.',
      solution: [
        'import zlib',
        'def keep(trace):',
        '    tid, status, ms = trace',
        '    if status == "ERROR" or ms > 2000:',
        '        return True',
        '    return zlib.crc32(tid.encode()) % 100 < 5',
        'TRACES = [(f"t{i}", "ERROR" if i % 100 == 0 else "OK",',
        '           2500 if i % 50 == 1 else 120) for i in range(10_000)]',
        'kept = [t for t in TRACES if keep(t)]',
        'print(len(kept))',
        'print(sum(1 for t in kept if t[1] == "ERROR"))  # all 100 errors',
        'print(sum(1 for t in kept if t[2] > 2000))      # all 200 slow'
      ].join('\n'),
      lang: 'python'
    }
  }
});
