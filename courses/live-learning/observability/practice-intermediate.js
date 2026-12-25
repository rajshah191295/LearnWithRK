/* Observability track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js).
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'obv-red-use': {
    quiz: [
      { q: 'What do the letters in RED stand for?', o: ['Requests, Errors, Disk', 'Reliability, Efficiency, Delay', 'Rate, Errors, Duration', 'Rate, Events, Data'], a: 2,
        why: 'RED: request Rate, Error rate and Duration (a latency percentile). It describes what users of a service experience.' },
      { q: 'A database host shows CPU 98% and 25 requests waiting for a connection. Which USE letter is the “25 waiting”?', o: ['Saturation', 'Errors', 'Utilization', 'Usage'], a: 0,
        why: 'Saturation is work queued because the resource is full. Utilization (98% CPU) says how busy it is; errors are failures such as timeouts.' },
      { q: 'At minute 5, errors jump from 0.6% to 4.0% and p95 from 220 to 880 ms, while traffic stays about 120 req/s. What does that suggest?', o: ['A traffic spike overloaded the service', 'Users stopped using the site', 'The dashboard is wrong', 'Something inside the system broke; demand did not change'], a: 3,
        why: 'Flat rate with rising errors and latency points to an internal cause, here a saturated database, not more demand.' },
      { q: '7,200 requests in a minute with 36 errors. What are the rate and error rate?', o: ['7,200 req/s, 36%', '120 req/s, 0.5%', '60 req/s, 5%', '120 req/s, 5%'], a: 1,
        why: '7,200 ÷ 60 = 120 requests per second; 36 ÷ 7,200 = 0.005 = 0.5%.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> From per-minute rows <code>(requests, errors, p95_ms, pool_waiting)</code>, print a RED + USE line per minute and flag minutes where the error rate is over 2% <b>and</b> the pool has waiting requests.',
      hint: 'Rate = requests ÷ 60, error % = 100 × errors ÷ requests. Combine the two conditions with and.',
      solution: [
        'ROWS = [(7200, 36, 210, 0), (7200, 43, 220, 1),',
        '        (7320, 293, 880, 12), (7200, 432, 1350, 25)]',
        'for m, (req, err, p95, wait) in enumerate(ROWS, start=1):',
        '    rate = req / 60',
        '    pct = 100 * err / req',
        '    flag = "<-- check the DB" if pct > 2 and wait > 0 else ""',
        '    print(m, round(rate), round(pct, 1), p95, wait, flag)'
      ].join('\n'),
      lang: 'python'
    }
  },
  'obv-percentiles': {
    quiz: [
      { q: 'Twenty latencies: eighteen between 92 and 140 ms, plus 1,900 and 3,200 ms. The mean is 354 ms. Why is the mean misleading?', o: ['No request took about 354 ms; two slow requests pulled the mean up', 'It is calculated wrongly', 'The mean is always lower than p50', 'Twenty is too many samples'], a: 0,
        why: 'Latency data is skewed. The mean lands between the fast majority and the slow few and describes neither group.' },
      { q: 'Using nearest rank on those 20 sorted values, which is p95?', o: ['140 ms', '3,200 ms', '1,900 ms', '354 ms'], a: 2,
        why: 'rank = ceil(0.95 × 20) = 19, and the 19th value is 1,900 ms.' },
      { q: 'A page calls 10 backends, each with a 5% chance of a slow (above-p95) response. Roughly how many page loads hit at least one slow call?', o: ['5%', '40%', '10%', '95%'], a: 1,
        why: '1 − 0.95¹⁰ ≈ 0.40. With fan-out, users meet the tail far more often than a single service’s numbers suggest.' },
      { q: 'Server A has p95 = 200 ms and server B has p95 = 600 ms. What is the p95 of both together?', o: ['400 ms', '600 ms', '800 ms', 'You cannot tell without the raw data or merged histograms'], a: 3,
        why: 'Percentiles do not average. It depends on how many requests each server handled and how they are spread; merge histograms or raw values.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>percentile(values, p)</code> using the nearest-rank method, then show for a list of latencies the mean, p50, p95 and p99, and how many requests are above p95.',
      hint: 'Sort first. Use integer maths for the rank: ceil(p × n ÷ 100). Count values strictly greater than p95.',
      solution: [
        'import math',
        'LAT = [120, 95, 3200, 101, 110, 1900, 98, 105, 140, 112,',
        '       92, 118, 100, 107, 125, 103, 130, 104, 115, 108]',
        'def percentile(values, p):',
        '    s = sorted(values)',
        '    return s[math.ceil(p * len(s) / 100) - 1]',
        'print(round(sum(LAT) / len(LAT)))  # 354',
        'for p in (50, 95, 99):',
        '    print(p, percentile(LAT, p))  # 108, 1900, 3200',
        'p95 = percentile(LAT, 95)',
        'print(sum(1 for v in LAT if v > p95))  # 1'
      ].join('\n'),
      lang: 'python'
    }
  },
  'obv-otel': {
    quiz: [
      { q: 'What are the default OTLP ports on a Collector?', o: ['80 and 443', '5432 and 6379', '9090 and 9100', '4317 for gRPC and 4318 for HTTP'], a: 3,
        why: 'OTLP uses 4317 (gRPC) and 4318 (HTTP) by default.' },
      { q: 'In which order should memory_limiter and batch appear in a pipeline?', o: ['batch first, memory_limiter last', 'memory_limiter first, batch last', 'Order does not matter', 'They cannot be used together'], a: 1,
        why: 'memory_limiter goes first so it can refuse data before memory runs out; batch goes last, just before export.' },
      { q: 'Why delete user.email in the Collector rather than in each service?', o: ['The Collector is faster at string work', 'Services are not allowed to edit attributes', 'One central rule protects every service, so no team can forget', 'Backends cannot store emails'], a: 2,
        why: 'Central processing gives one place to enforce privacy rules, alongside any care taken in the services themselves.' },
      { q: 'You move traces from Vendor A to Vendor B. With apps sending OTLP to a Collector, what has to change?', o: ['The exporter configuration in the Collector', 'The SDK in each language', 'Every service’s code', 'Nothing can change once data is sent'], a: 0,
        why: 'Apps only know the Collector. Swapping or adding a backend is an exporter change; you can even send to both during migration.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a tiny “collector” in Python: a list of processor functions run in order on each record. Add one that drops <code>user.email</code>, one that adds <code>deployment.environment = "prod"</code>, and one that batches records in groups of 3.',
      hint: 'Each processor takes a list of records and returns a new list. Run them in a for loop; the batcher can return a list of lists.',
      solution: [
        'RECORDS = [{"name": "checkout", "user.email": "a@example.com"},',
        '           {"name": "cart"}, {"name": "pay", "user.email": "b@example.com"},',
        '           {"name": "search"}]',
        'def mask(rs):',
        '    return [{k: v for k, v in r.items() if k != "user.email"} for r in rs]',
        'def enrich(rs):',
        '    return [{**r, "deployment.environment": "prod"} for r in rs]',
        'def batch(rs, size=3):',
        '    return [rs[i:i + size] for i in range(0, len(rs), size)]',
        'data = RECORDS',
        'for proc in (mask, enrich):',
        '    data = proc(data)',
        'for b in batch(data):',
        '    print(len(b), b[0])'
      ].join('\n'),
      lang: 'python'
    }
  },
  'obv-correlate': {
    quiz: [
      { q: 'What is an exemplar?', o: ['A sample dashboard', 'A trace id of a real request stored with a metric data point', 'The first log line of the day', 'An example alert rule'], a: 1,
        why: 'Exemplars link an aggregated metric point to one concrete request you can open as a trace.' },
      { q: 'Which order usually finds a cause fastest?', o: ['Logs → metrics → traces', 'Logs only', 'Traces → metrics → logs', 'Metrics → trace → logs'], a: 3,
        why: 'Metrics show that and when something is wrong, a trace shows where, and logs for that trace explain why.' },
      { q: 'Six log lines from the same minute; two have trace_id a3f9c2. What lets you pick out just those two?', o: ['Filtering on the trace_id field that the SDK writes into each log line', 'Matching by timestamp', 'Reading every line by hand', 'Sorting by log level'], a: 0,
        why: 'Timestamps overlap under load. A shared trace_id is exact.' },
      { q: 'The metrics call the service “checkout-svc” and the traces call it “checkout”. What goes wrong?', o: ['Nothing', 'Traces become slower', 'Links between signals break, so jumping from a chart to its traces fails', 'Metrics are dropped'], a: 2,
        why: 'Correlation relies on shared attributes such as service.name. Agree on them once, ideally through semantic conventions and SDK config.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Given a p99 series with exemplars, a dict of traces and a list of logs, write <code>explain(minute)</code> that prints the slowest span of the exemplar trace and every log line for that trace.',
      hint: 'Look up the exemplar for the minute, then the spans for that trace id, then filter the logs by the same id.',
      solution: [
        'EXEMPLARS = {3: "a3f9c2", 4: "b81d07"}',
        'TRACES = {"a3f9c2": [("checkout", 1650), ("inventory.reserve", 1580)],',
        '          "b81d07": [("checkout", 1720), ("inventory.reserve", 1660)]}',
        'LOGS = [("a3f9c2", "ERROR", "lock wait timeout, sku 8812"),',
        '        ("77be01", "INFO", "cart loaded"),',
        '        ("b81d07", "ERROR", "lock wait timeout, sku 8812")]',
        'def explain(minute):',
        '    tid = EXEMPLARS[minute]',
        '    name, ms = max(TRACES[tid][1:], key=lambda s: s[1])',
        '    print(minute, tid, name, ms)',
        '    for t, level, msg in LOGS:',
        '        if t == tid:',
        '            print("  ", level, msg)',
        'explain(3)',
        'explain(4)  # same cause twice: a pattern, not a one-off'
      ].join('\n'),
      lang: 'python'
    }
  }
});
