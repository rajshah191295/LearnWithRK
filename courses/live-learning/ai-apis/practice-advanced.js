/* Building with AI APIs track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons (advanced.js).
 * All prices, limits and discounts are fictional example terms; the numbers match the lessons.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'retries-limits': {
    quiz: [
      { q: 'A call returns 400 Bad Request because the JSON body is malformed. What should the retry wrapper do?', o: ['Retry with exponential backoff', 'Retry once immediately', 'Raise the error so the request gets fixed', 'Wait for retry-after, then retry'], a: 2,
        why: 'A 400 means the request itself is wrong; sending it again gives the same answer and wastes quota. Only 429 and 5xx are worth retrying.' },
      { q: 'A 429 response carries <code>retry-after: 2</code>. What should the client do?', o: ['Wait 2 seconds, then retry', 'Wait 2ⁿ⁻¹ seconds and ignore the header', 'Retry at once, since 429 is temporary', 'Give up: the limit is reached for the day'], a: 0,
        why: 'The server knows its own load. Honour retry-after first; use your own backoff formula only when no header is present.' },
      { q: 'With waits of 2ⁿ⁻¹ + jitter, try 3 drew a jitter of 0.7. How long does it wait?', o: ['2.7 s', '4.7 s', '8.7 s', '3.0 s'], a: 1,
        why: 'For n = 3, 2³⁻¹ = 4 seconds, plus 0.7 s jitter = 4.7 s, exactly the last wait on the lesson timeline.' },
      { q: 'Limits are 50 requests and 40,000 tokens per minute; each request uses about 2,000 tokens. How many requests can you send per minute?', o: ['50', '40', '25', '20'], a: 3,
        why: '40,000 ÷ 2,000 = 20, which is tighter than 50. The tokens-per-minute limit binds first, so a limiter should pace to 20.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>plan_waits(statuses, jitters)</code>: given the status code of each failed try (and a list of fixed jitter values), return the wait before each next try, or raise for a status that must not be retried. 429 waits a fixed 2 s (its retry-after); 5xx waits 2ⁿ⁻¹ + jitter. Check it on <code>[429, 503, 503]</code> with jitters <code>[0, 0.3, 0.7]</code>.',
      hint: 'Loop with <code>enumerate(statuses, start=1)</code> so n is the try number. Keep a set of retryable codes and raise <code>ValueError</code> for anything else.',
      solution: [
        'RETRY = {429, 500, 502, 503}',
        'def plan_waits(statuses, jitters, retry_after=2.0):',
        '    waits = []',
        '    for n, s in enumerate(statuses, start=1):',
        '        if s not in RETRY:',
        '            raise ValueError(f"do not retry {s}")',
        '        if s == 429:',
        '            waits.append(retry_after)',
        '        else:',
        '            waits.append(round(2 ** (n - 1) + jitters[n - 1], 1))',
        '    return waits',
        '',
        'waits = plan_waits([429, 503, 503], [0, 0.3, 0.7])',
        'print(waits, round(sum(waits), 1))   # [2.0, 2.3, 4.7] 9.0',
        'try:',
        '    plan_waits([400], [0])',
        'except ValueError as e:',
        '    print(e)                          # do not retry 400'
      ].join('\n'),
      lang: 'python'
    }
  },
  'prompt-caching': {
    quiz: [
      { q: 'Which prompt layout caches best?', o: ['Question first, then the FAQ and the rules', 'Current time first, then the rules, FAQ and question', 'Rules, tool definitions and FAQ first; the question last', 'A random order, so no part is favoured'], a: 2,
        why: 'A cache matches from the first token forward. Stable parts in a fixed order go first; anything that changes goes at the end.' },
      { q: 'In the example terms (input $3 per million, cache reads at 0.10×), what does an 8,000-token cached prefix cost on a hit?', o: ['$0.0024', '$0.024', '$0.0030', '$0.0300'], a: 0,
        why: '8,000 × $3 × 0.10 ÷ 1,000,000 = $0.0024, versus $0.024 at full price. Without the 0.10× factor you would get the tenfold-higher number.' },
      { q: 'The cache hit rate drops from about 97% to 0% right after a deploy. What is the most likely cause?', o: ['The provider raised its prices', 'Output got longer', 'More users arrived at once', 'A value that changes per call was added near the start of the prompt'], a: 3,
        why: 'One changing token at the top makes every later token miss. Diff the first part of two requests from before and after the deploy.' },
      { q: 'Your service gets one request every 20 minutes, and the cache keeps entries for 5 minutes. What happens?', o: ['Every call is a hit after the first', 'Every call pays the write premium and never gets a hit', 'The cache keeps the entry longer for rare callers', 'Caching makes output cheaper instead'], a: 1,
        why: 'Each entry expires before the next call, so every call is a write. Caching pays off with repeated prefixes inside the TTL, as in the 10,000-a-day example.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> PaperKite asks whether caching is worth it for a new internal tool: 2,000 requests a day, an 8,000-token prefix, a 200-token question and 300 output tokens on the medium model. Traffic is office hours only, so assume 96 cache writes a day. Compute the daily cost with and without caching (example terms: write 1.25×, read 0.10×).',
      hint: 'Reuse the lesson’s formulas: plain, hit and write cost per request. Then (N − writes) × hit + writes × write.',
      solution: [
        'P_IN, P_OUT = 3.00, 15.00          # $ per 1M (example)',
        'WRITE, READ = 1.25, 0.10',
        'PREFIX, FRESH, OUT = 8_000, 200, 300',
        'N, WRITES = 2_000, 96',
        'plain = ((PREFIX + FRESH) * P_IN + OUT * P_OUT) / 1e6',
        'hit = (PREFIX * P_IN * READ + FRESH * P_IN + OUT * P_OUT) / 1e6',
        'write = (PREFIX * P_IN * WRITE + FRESH * P_IN + OUT * P_OUT) / 1e6',
        'before = N * plain',
        'after = (N - WRITES) * hit + WRITES * write',
        'print(round(before, 2), round(after, 2))   # 58.2 17.65',
        'print(f"saves {1 - after / before:.0%}")    # saves 70%'
      ].join('\n'),
      lang: 'python'
    }
  },
  'batch-jobs': {
    quiz: [
      { q: 'Which job is the best fit for a batch API?', o: ['Live chat replies to customers', 'Autocomplete while a user types', 'An agent that books a meeting in real time', 'Tagging yesterday’s 20,000 tickets for a morning dashboard'], a: 3,
        why: 'Nobody is waiting for the nightly tags, so a delay of hours is fine and the lower batch price is pure gain. The other three need answers in seconds.' },
      { q: 'Each ticket costs $0.00255 in real time. With an example 50% batch discount, what do 20,000 tickets cost per night?', o: ['$51.00', '$25.50', '$12.75', '$2.55'], a: 1,
        why: '20,000 × $0.00255 = $51.00 in real time; half of that is $25.50. Over 30 nights: $1,530 versus $765.' },
      { q: 'How should you match batch results to the original tickets?', o: ['By each result’s custom_id', 'By line number in the results file', 'By the order the job finished', 'By the text of the answer'], a: 0,
        why: 'Results can come back in any order, as in the lesson (t-103 first). The custom_id you set on each request is the safe join key.' },
      { q: 'The job ended with 19,940 succeeded, 45 errored and 15 expired. What next?', o: ['Nothing: the job status is “ended”', 'Rerun all 20,000 requests', 'Resubmit only the 60 missing custom_ids in a new batch', 'Switch the whole pipeline to real-time'], a: 2,
        why: '“Ended” does not mean “all succeeded”. Collect the 60 ids without a result and send just those again; idempotent writes keep the rerun safe.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You get batch results as JSON lines in random order. Write code that builds <code>tags</code> (custom_id → text) and a sorted <code>retry</code> list of every sent id that has no successful result, including ids that are missing from the file entirely.',
      hint: 'Start from the set of ids you sent. Fill tags from lines that contain "text"; the retry list is sent ids minus the keys of tags.',
      solution: [
        'import json',
        'sent = ["t-101", "t-102", "t-103", "t-104", "t-105", "t-106"]',
        'results = [',
        '    \'{"custom_id": "t-103", "text": "billing"}\',',
        '    \'{"custom_id": "t-101", "text": "billing"}\',',
        '    \'{"custom_id": "t-105", "error": "server"}\',',
        '    \'{"custom_id": "t-102", "text": "account"}\',',
        '    \'{"custom_id": "t-104", "text": "sales"}\',',
        ']',
        'tags = {}',
        'for line in results:',
        '    r = json.loads(line)',
        '    if "text" in r:',
        '        tags[r["custom_id"]] = r["text"]',
        'retry = sorted(set(sent) - set(tags))',
        'print(tags["t-101"], retry)   # billing [\'t-105\', \'t-106\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'model-choice': {
    quiz: [
      { q: 'A request has 2,500 input and 400 output tokens. The medium model costs $3 in / $15 out per million. What does one request cost?', o: ['$0.0075', '$0.0060', '$0.0135', '$0.1350'], a: 2,
        why: '(2,500 × 3 + 400 × 15) ÷ 1,000,000 = (7,500 + 6,000) ÷ 1,000,000 = $0.0135. The other options count only input, only output, or slip a decimal place.' },
      { q: 'The large model has a 1.2 s time to first token and streams 50 tokens a second. About how long does a 400-token answer take?', o: ['9.2 s', '1.6 s', '8.0 s', '20 s'], a: 0,
        why: 'Latency ≈ TTFT + output ÷ speed = 1.2 + 400 ÷ 50 = 1.2 + 8 = 9.2 s.' },
      { q: 'Eval pass rates: small 78%, medium 93%, large 95%; the bar is 90%. Which model should you pick?', o: ['small, because it is cheapest', 'medium: the cheapest model that passes', 'large, because it scores highest', 'Any of them; eval scores do not matter'], a: 1,
        why: 'small fails the bar. medium and large pass, and medium costs a fifth of large ($4,050 versus $20,250 a month) for 2 points less.' },
      { q: 'A router sends 70% of tickets to small and 30% to medium. Why must the router itself be part of the eval?', o: ['Routers make every request slower', 'Routing changes the output token price', 'The provider bills the router separately', 'A hard ticket sent to small can fail without anyone noticing'], a: 3,
        why: 'The mix saves 64% ($1,451.25 versus $4,050) only if routing is right. Misroutes show up as quality drops, so score the full routed pipeline on the eval set.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Given the three example models, write <code>choose(bar)</code> that returns the cheapest model whose eval pass rate is at least <code>bar</code>, with its monthly cost and latency, for 2,500 in / 400 out tokens and 300,000 requests a month. Try bars of 0.90 and 0.94.',
      hint: 'Filter the models by pass rate, then <code>min(..., key=cost)</code>. Return None when nothing passes.',
      solution: [
        'MODELS = {  # in $, out $ per 1M, TTFT s, tok/s, pass (example)',
        '    "small":  (0.25,  1.25, 0.3, 200, 0.78),',
        '    "medium": (3.00, 15.00, 0.6, 100, 0.93),',
        '    "large":  (15.0, 75.00, 1.2,  50, 0.95)}',
        'IN_TOK, OUT_TOK, VOL = 2_500, 400, 300_000',
        'def cost(m):',
        '    p_in, p_out = MODELS[m][:2]',
        '    return (IN_TOK * p_in + OUT_TOK * p_out) / 1e6',
        'def latency(m):',
        '    ttft, tps = MODELS[m][2:4]',
        '    return ttft + OUT_TOK / tps',
        'def choose(bar):',
        '    ok = [m for m in MODELS if MODELS[m][4] >= bar]',
        '    if not ok:',
        '        return None',
        '    m = min(ok, key=cost)',
        '    return m, round(cost(m) * VOL, 2), round(latency(m), 1)',
        'print(choose(0.90))   # (\'medium\', 4050.0, 4.6)',
        'print(choose(0.94))   # (\'large\', 20250.0, 9.2)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
