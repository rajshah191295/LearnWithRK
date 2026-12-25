/* Observability track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples; prices are example prices. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The three signals',
      rows: [
        ['Logs', 'One record per event; write them structured (JSON, named fields) with a trace_id'],
        ['Metrics', 'Cheap numbers over time; counter → rate, gauge → level, histogram → percentiles'],
        ['Traces', 'One request across services; spans with start, duration and parent'],
        ['Monitoring vs observability', 'Known questions on dashboards vs freedom to ask new ones of rich data'],
        ['Profiles', 'A growing fourth signal: where CPU and memory go inside the code']
      ]
    },
    {
      h: 'What to chart',
      rows: [
        ['RED (services)', 'Rate, Errors, Duration (p95/p99) per service and route'],
        ['USE (resources)', 'Utilization, Saturation (queues, waits), Errors per CPU, disk, pool'],
        ['Percentiles', 'p50 = typical user, p95/p99 = tail; never average percentiles'],
        ['Fan-out', 'A page with 10 calls: 1 − 0.95¹⁰ ≈ 40% of pages hit one slow call'],
        ['Deploy markers', 'Draw releases and flag changes on charts so causes line up with effects']
      ]
    },
    {
      h: 'OpenTelemetry',
      rows: [
        ['SDK', 'Creates traces, metrics and logs in the app; auto-instrumentation for common frameworks'],
        ['OTLP', 'The OpenTelemetry protocol; ports 4317 (gRPC) and 4318 (HTTP)'],
        ['Collector', 'Receivers → processors → exporters, one pipeline per signal'],
        ['Processor order', 'memory_limiter first, then attribute changes and sampling, batch last'],
        ['Context', 'W3C traceparent header: 00-&lt;trace id&gt;-&lt;span id&gt;-&lt;flags&gt;'],
        ['service.name', 'The shared attribute that ties all signals of a service together']
      ]
    },
    {
      h: 'SLOs and alerts',
      rows: [
        ['SLI / SLO', 'Measured good ÷ total; the target for it over a window (e.g. 99.9% in 30 days)'],
        ['Error budget', '1 − SLO; 0.1% of 30 days ≈ 43.2 minutes of full outage'],
        ['Burn rate', 'Error rate ÷ budget; 1 = budget lasts exactly the window'],
        ['Common rules', '14.4 over 1 h (page, 2% of budget) · 6 over 6 h (page, 5%) · 1 over 3 d (ticket, 10%)'],
        ['Short window', 'About 1/12 of the long window, so alerts reset soon after the fix'],
        ['Page on symptoms', 'Page on what users feel; keep cause alerts (saturation) few and actionable']
      ]
    },
    {
      h: 'Scale and cost',
      rows: [
        ['Cardinality', 'Series = product of distinct label values; labels multiply'],
        ['Unbounded labels', 'user_id, request_id, raw URLs: put them on traces and logs, not metrics'],
        ['Head sampling', 'Decide at the start; cheap, consistent, blind to the outcome'],
        ['Tail sampling', 'Decide after the trace ends; keep all errors and slow traces; needs memory and trace-id routing'],
        ['Cost levers', 'Drop DEBUG, archive tiers for audit logs, label limits, sampling, shorter hot retention'],
        ['Guardrails', 'Keep errors at 100%, per-team budgets, review new labels in code review']
      ]
    },
    {
      h: 'Incidents and Japan',
      rows: [
        ['Flow', 'Symptom alert → RED → exemplar trace → logs → mitigate → postmortem'],
        ['MTTD / MTTR', 'Time to detect / time to recover, both measured from the start of impact'],
        ['Roles', 'Incident commander, communications, operations; one channel, regular status updates'],
        ['JST', 'UTC+9, no daylight saving time; store UTC, show JST'],
        ['Personal data', 'Mask at the source or in the Collector; for APPI, check the official guidance'],
        ['Runbooks', 'Every page links to a runbook; bilingual (Japanese/English) when the team needs it']
      ]
    }
  ],
  project: {
    title: 'Build a Mini Observability Toolkit',
    intro: 'You will turn a file of structured request logs from a fictional shop into the views an on-call engineer needs: RED per route, latency percentiles, an SLO burn-rate check and a shortlist of traces to look at. Everything uses only the Python standard library, so you see exactly how each number is made.',
    steps: [
      '<b>Generate data.</b> Use the starter to write 2,000 JSON log lines (one request each) with ts, route, status, ms, trace_id and app_version.',
      '<b>Parse.</b> Read the lines back with <code>json.loads</code> and skip any line that is not valid JSON, counting how many you skipped.',
      '<b>RED per route.</b> For each route print requests per minute, error % (status ≥ 500) and p95 latency (nearest rank).',
      '<b>Slice.</b> Write <code>group_by(field)</code> and find which field (route, app_version) explains the slow requests.',
      '<b>Burn rate.</b> For a 99.9% SLO, compute the error rate and burn rate for the last 60 minutes and the last 5 minutes; print “page”, “ticket” or “ok” using the rules from the lesson.',
      '<b>Exemplars.</b> For the slowest route, print the trace_ids of its three slowest requests — the traces you would open first.',
      '<b>Report.</b> Print a short incident note: what is wrong, who is affected, the leading cause, and the next step.'
    ],
    starter: [
      'import json, random',
      'random.seed(42)',
      'ROUTES = ["/cart", "/pay", "/search"]',
      'def fake_request(i):',
      '    route = random.choice(ROUTES)',
      '    version = "v2.3" if i % 4 == 0 else "v2.2"',
      '    slow = route == "/pay" and version == "v2.3"',
      '    ms = random.randint(1500, 3500) if slow else random.randint(40, 250)',
      '    status = 502 if slow and random.random() < 0.3 else 200',
      '    return {"ts": 1_700_000_000 + i * 2, "route": route, "status": status,',
      '            "ms": ms, "trace_id": f"{i:016x}", "app_version": version}',
      'with open("requests.log", "w") as f:',
      '    for i in range(2000):',
      '        f.write(json.dumps(fake_request(i)) + "\\n")',
      '',
      'def load(path):',
      '    events, bad = [], 0',
      '    for line in open(path):',
      '        try:',
      '            events.append(json.loads(line))',
      '        except json.JSONDecodeError:',
      '            bad += 1',
      '    return events, bad',
      '',
      'events, bad = load("requests.log")',
      'print(len(events), "events,", bad, "bad lines")',
      '# next: red(events), group_by(events, field), burn(events, minutes), exemplars(...)'
    ].join('\n'),
    done: [
      'RED output shows rate, error % and p95 for each of the three routes',
      'group_by("app_version") clearly shows v2.3 is slow on /pay, and the report names it',
      'The burn-rate check prints the burn for 60 and 5 minutes and a correct action for a 99.9% SLO',
      'Three trace_ids are printed for the slowest route',
      'Percentiles are computed from sorted values, never by averaging percentiles'
    ],
    stretch: [
      'Store latencies in histogram buckets (le 100, 250, 500, 1000, +Inf) and compare bucket-based p95 with the exact value.',
      'Add a tail-sampling function that keeps all errors and slow requests plus 5% of the rest, and print how much data it keeps.',
      'Mask a fake email field in the logs before writing them, and add a check that no raw email reaches the file.',
      'Print the report timestamps in JST while keeping UTC in the data.'
    ]
  }
};
