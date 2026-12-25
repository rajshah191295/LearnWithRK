/* Building with AI APIs track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons.
 * Prices are fictional EXAMPLE prices per 1M tokens (small $0.25 / $1.25, medium $3 / $15).
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ai-in-production': {
    quiz: [
      { q: 'A draft uses 1,800 input and 300 output tokens on the medium tier ($3 / $15 per 1M, example prices). What does it cost?', o: ['$0.0054', '$0.0099', '$0.0450', '$0.0990'], a: 1,
        why: '1,800 × $3 / 1M = $0.0054 for input, plus 300 × $15 / 1M = $0.0045 for output: $0.0099. Forgetting the more expensive output tokens is the usual mistake.' },
      { q: 'Average latency is 2,705 ms, but p95 is 4,200 ms. What does the p95 tell you?', o: ['1 in 20 requests takes 4,200 ms or more', 'Most requests take 4,200 ms', 'The service is down 5% of the time', 'The average is wrong'], a: 0,
        why: 'p95 is the value 95% of requests stay under, so the slowest 5% (1 in 20) wait at least that long. Averages hide that tail.' },
      { q: 'What should the per-request log line contain?', o: ['The full prompt and reply, for debugging', 'Only errors', 'The user’s name and email so support can find them', 'Ids, model, tokens, latency, cost and outcome, but not the ticket text'], a: 3,
        why: 'Structured metadata is enough for dashboards, cost and debugging by id. Copying prompts into logs spreads personal data into every log tool.' },
      { q: 'A new prompt passes 171 of 200 eval cases; the gate is 90% and the live prompt passes 184. What happens?', o: ['Ship it, the drop is small', 'Ship it to 25% of tenants to test', 'It is blocked: 85.5% is below the gate and below the live prompt', 'Delete the eval cases it fails'], a: 2,
        why: '171 / 200 = 85.5%, under the 90% gate and worse than the live 92%. Fix the regression first; a flag rollout is for changes that already pass.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have a day of request logs as <code>(latency_ms, ok, cost_usd)</code>. Write a function that prints the request count, error rate, p95 latency (nearest rank) and total cost: the four numbers for the dashboard.',
      hint: 'Sort the latencies; nearest-rank p95 is the value at index <code>ceil(0.95 × n) − 1</code>. Error rate = failed ÷ total.',
      solution: [
        'import math',
        'LOGS = [(1600, True, 0.0099), (2400, True, 0.0099), (4200, True, 0.0099),',
        '        (7900, False, 0.0), (2100, True, 0.0099)]',
        '',
        'def dashboard(logs):',
        '    n = len(logs)',
        '    errors = sum(1 for _, ok, _ in logs if not ok)',
        '    ms = sorted(m for m, _, _ in logs)',
        '    p95 = ms[math.ceil(0.95 * n) - 1]',
        '    cost = sum(c for _, _, c in logs)',
        '    print(f"requests {n}  errors {errors / n:.1%}  p95 {p95} ms  cost ${cost:.4f}")',
        '',
        'dashboard(LOGS)   # requests 5  errors 20.0%  p95 7900 ms  cost $0.0396'
      ].join('\n'),
      lang: 'python'
    }
  },
  'cost-spike': {
    quiz: [
      { q: 'Each agent step resends the conversation: step k sends 2,000 + 400 × k input tokens. Why do 25 steps cost far more than 12.5 × the 2-step path?', o: ['Output tokens are more expensive', 'The context grows each step, so input tokens grow faster than the number of steps', 'The provider charges a loop fee', 'Retries are billed twice'], a: 1,
        why: '2 steps send 5,200 input tokens; 25 steps send 180,000, about 35× more. Each call carries every earlier tool result, so cost grows roughly with the square of the steps.' },
      { q: 'The alert fires and the order agent is the cause. What is the first action?', o: ['Turn the feature flag off to stop the spend, then fix', 'Rewrite the agent loop', 'Wait for the end of the month bill', 'Switch every feature to the large model'], a: 0,
        why: 'Mitigate before you fix. The flag stops the bleeding in seconds; the code fix and the postmortem come after.' },
      { q: 'Why did PaperKite only learn of the spike the next morning?', o: ['The provider hid the usage', 'Logs were deleted', 'The budget alert checked daily totals, once a day', 'The dashboard was in another currency'], a: 2,
        why: 'A daily check means a spike can run for most of a day. An hourly alert against a baseline would have fired within an hour.' },
      { q: 'With a cap of 5 steps, the worst case falls from $0.596 to $0.059 per conversation. Which other change also bounds cost per request?', o: ['A higher temperature', 'A longer system prompt', 'Removing the logs', 'max_tokens on every call'], a: 3,
        why: 'max_tokens limits output per call, and the step cap limits calls per conversation. Together with per-tenant quotas they put a ceiling on spend.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>conv_cost(n)</code> for an agent where step k sends <code>2000 + 400 × k</code> input tokens and 150 output tokens (medium: $3 / $15 per 1M, example prices). Print the cost for 2, 5 and 25 steps and how many times cheaper the cap of 5 is than the loop.',
      hint: 'Sum the input tokens for k = 1..n, multiply by $3 / 1M; add n × 150 × $15 / 1M.',
      solution: [
        'def conv_cost(n, base=2000, grow=400, out=150):',
        '    tin = sum(base + grow * k for k in range(1, n + 1))',
        '    return (tin * 3 + n * out * 15) / 1_000_000',
        '',
        'for n in (2, 5, 25):',
        '    print(n, round(conv_cost(n), 5))   # 0.0201, 0.05925, 0.59625',
        'print(round(conv_cost(25) / conv_cost(5), 1))   # 10.1'
      ].join('\n'),
      lang: 'python'
    }
  },
  'jp-data-privacy': {
    quiz: [
      { q: 'The drafter only needs the latest message. Sending it instead of the full ticket cuts 2,400 tokens to 900. What is the saving?', o: ['37.5%', '62.5%', '73.0%', '90.0%'], a: 1,
        why: '1 − 900 / 2,400 = 0.625. Minimising input lowers privacy risk and cost at the same time.' },
      { q: 'A Tokyo insurer asks: “Does the provider train on our data?” What is the right way to answer?', o: ['“No, providers never do.”', '“Yes, all models train on input.”', 'Check the provider’s current API terms and data processing agreement, and quote them with the date', 'Say it does not matter because data is masked'], a: 2,
        why: 'Policies differ by provider, plan and date. Give the answer from the contract in writing, never from memory.' },
      { q: 'Masking caught 3,366 of 3,400 personal data items in a test set. What does that mean?', o: ['99.0% recall: 34 items slipped through, so masking lowers risk but other controls are still needed', 'Masking is perfect', 'The model will see no personal data', 'Masking should be turned off'], a: 0,
        why: '3,366 / 3,400 = 99.0%. The rest still leave, so contracts, regions, retention and logging rules still matter.' },
      { q: 'Which statement about APPI is safe to make in a proposal?', o: ['APPI does not apply to AI', 'APPI bans all cloud services outside Japan', 'APPI only covers paper records', 'APPI is Japan’s personal information law, and sending personal data abroad needs a legal review of the transfer route'], a: 3,
        why: 'APPI governs personal information in Japan, and cross-border transfers have extra rules. The details are for legal to confirm; this is general education, not legal advice.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>mask(text, known)</code> that replaces emails, phone numbers like 090-1234-5678 and known names with tags such as <code>[EMAIL_1]</code>, returns the masked text and a vault, and <code>unmask</code> that restores the original.',
      hint: 'Use <code>re.findall</code> for each pattern, then <code>str.replace</code> each hit with a numbered tag and remember it in a dict.',
      solution: [
        'import re',
        'PATTERNS = {"EMAIL": r"[\\w.+-]+@[\\w-]+\\.[\\w.]+", "PHONE": r"0\\d{1,4}-\\d{1,4}-\\d{4}"}',
        '',
        'def mask(text, known):',
        '    vault = {}',
        '    found = {k: re.findall(p, text) for k, p in PATTERNS.items()}',
        '    found.update(known)',
        '    for kind, hits in found.items():',
        '        for i, hit in enumerate(sorted(set(hits)), 1):',
        '            tag = f"[{kind}_{i}]"',
        '            vault[tag] = hit',
        '            text = text.replace(hit, tag)',
        '    return text, vault',
        '',
        'def unmask(text, vault):',
        '    for tag, value in vault.items():',
        '        text = text.replace(tag, value)',
        '    return text',
        '',
        'msg = "From Taro Yamada (t.yamada@example.jp, 090-1234-5678): please call me."',
        'safe, vault = mask(msg, {"NAME": ["Taro Yamada"]})',
        'print(safe)   # From [NAME_1] ([EMAIL_1], [PHONE_1]): please call me.',
        'assert unmask(safe, vault) == msg'
      ].join('\n'),
      lang: 'python'
    }
  }
});
