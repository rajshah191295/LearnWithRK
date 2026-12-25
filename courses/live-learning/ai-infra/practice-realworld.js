/* AI Infrastructure track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons (realworld.js).
 * Numbers match the lessons. Companies are fictional; hardware numbers and prices are example values. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'latency-incident': {
    quiz: [
      { q: 'p95 latency is 15× normal, but GPU compute use is only 55%. What should you check next?', o: ['The CPU temperature', 'KV cache use and the queue in the serving engine', 'The number of model layers', 'The office network'], a: 1,
        why: 'LLM serving often runs out of KV cache memory before compute. A full cache makes new requests wait even when compute is idle.' },
      { q: 'Average chats grew from 2,048 to 16,384 tokens. With 60 GiB of cache and 128 KiB per token, how many chats fit on one GPU now?', o: ['240', '120', '60', '30'], a: 3,
        why: '16,384 × 128 KiB = 2 GiB per chat; 60 GiB ÷ 2 GiB = 30 chats, down from 240.' },
      { q: 'What is the right first move during the incident?', o: ['Turn off the feature flag that caused the long prompts', 'Write the postmortem', 'Buy more GPUs and wait for delivery', 'Find out who made the change'], a: 0,
        why: 'Mitigate first: a rollback or flag change stops user harm in minutes. Root-cause work and the postmortem come after.' },
      { q: 'Which alert would have caught this before users complained?', o: ['Disk space below 10%', 'More than 100 log lines per second', 'KV cache use above 85% for 5 minutes', 'GPU temperature above 80 °C'], a: 2,
        why: 'Cache use climbing towards full is the early warning sign for this failure; it shows saturation before the queue grows.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>waiting(ctx_tokens, gpus, peak)</code> that returns how many chats must queue at the peak, using 128 KiB of KV cache per token and 60 GiB of cache per GPU. Check 16,384 and 8,192 tokens with 4 GPUs and a peak of 300. Which context limit would you ask the feature team for?',
      hint: 'Chats per GPU = floor(60 × 1024 ÷ (ctx × 128 ÷ 1024)). Waiting = max(0, peak − chats per GPU × gpus).',
      solution: [
        'import math',
        '',
        'def chats_per_gpu(ctx, kib=128, free_gib=60):',
        '    mib = ctx * kib / 1024',
        '    return math.floor(free_gib * 1024 / mib)',
        '',
        'def waiting(ctx, gpus, peak):',
        '    return max(0, peak - chats_per_gpu(ctx) * gpus)',
        '',
        'print(waiting(16384, 4, 300))   # 180',
        'print(waiting(8192, 4, 300))    # 60',
        'print(waiting(4096, 4, 300))    # 0: 120 chats per GPU',
        '# ask for at most about 4,000 tokens per chat (summarise history)'
      ].join('\n'),
      lang: 'python'
    }
  },
  'build-vs-buy': {
    quiz: [
      { q: 'An API charges $2 per million input and $8 per million output tokens. A request has 2,000 in and 400 out. What does it cost?', o: ['$0.0040', '$0.0032', '$0.0072', '$0.0100'], a: 2,
        why: '2,000 × $2 ÷ 1M = $0.0040, plus 400 × $8 ÷ 1M = $0.0032, so $0.0072 per request.' },
      { q: 'Self-hosting costs $6,880 a month in total. At $0.0072 per API request, where is the break-even?', o: ['About 95,600 requests', 'About 956,000 requests', 'About 9.56 million requests', 'There is none'], a: 1,
        why: '$6,880 ÷ $0.0072 ≈ 955,556 requests a month. Below that the API is cheaper.' },
      { q: 'Which cost is most often forgotten when comparing self-hosting with an API?', o: ['Engineering and on-call time', 'The API’s input token price', 'The electricity of the office', 'The price of the model’s name'], a: 0,
        why: 'GPUs need people: upgrades, monitoring, incidents. Leaving that out makes self-hosting look cheaper than it is.' },
      { q: 'Volume is far below break-even, but a client contract requires data to stay in Japan. What follows?', o: ['Self-hosting is always required', 'The contract can be ignored for AI features', 'Use any API, since cost decides', 'Check whether an API offers processing in a Japan region; if not, self-hosting may be justified despite the cost'], a: 3,
        why: 'Non-cost requirements can override the break-even result, but check the options first: some providers offer region choices.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>break_even(in_tok, out_tok, p_in, p_out, gpus, price, ops)</code> that returns the API cost per request, the monthly self-hosting cost (730 hours) and the break-even volume. Compare the lesson case with a cheaper API: 1,500 in, 300 out, $1 and $4 per million.',
      hint: 'Per request = in × p_in ÷ 1M + out × p_out ÷ 1M. Fixed = gpus × price × 730 + ops. Break-even = fixed ÷ per request.',
      solution: [
        'def break_even(in_tok, out_tok, p_in, p_out, gpus, price, ops):',
        '    per = in_tok * p_in / 1e6 + out_tok * p_out / 1e6',
        '    fixed = gpus * price * 730 + ops',
        '    return round(per, 4), fixed, round(fixed / per)',
        '',
        'print(break_even(2000, 400, 2, 8, 2, 3, 2500))   # (0.0072, 6880, 955556)',
        'print(break_even(1500, 300, 1, 4, 2, 3, 2500))   # (0.0027, 6880, 2548148)',
        '# a cheaper API pushes the break-even to about 2.5M requests'
      ].join('\n'),
      lang: 'python'
    }
  },
  'capacity-plan': {
    quiz: [
      { q: 'Why plan GPUs from the busiest hour instead of the daily average?', o: ['Averages are harder to compute', 'Users arrive unevenly, and the peak decides whether the SLO holds', 'GPUs are cheaper at peak times', 'The daily average is always zero at night'], a: 1,
        why: 'A fleet sized for the average is overloaded at the peak, exactly when most users are there.' },
      { q: '25 chats arrive per second and each takes 8 s to generate. About how many are in flight at once?', o: ['3', '33', '200', '600'], a: 2,
        why: 'Little’s law: 25 per second × 8 s = 200 requests in the system on average.' },
      { q: 'One GPU keeps 16 streams within the SLO, and 200 are needed. With 20% headroom, how many GPUs do you plan?', o: ['13', '15', '16', '20'], a: 2,
        why: '200 ÷ 16 = 12.5 → 13 GPUs; 13 × 1.2 = 15.6 → 16 GPUs.' },
      { q: 'With 8 GPUs in each of two zones, one zone fails. What should the plan say?', o: ['128 of 200 streams remain; the service is slower but up, and the business has agreed to that', 'Nothing: zone failures cannot happen', 'All 200 streams remain because GPUs move automatically', 'The service must be fully down until the zone returns'], a: 0,
        why: '8 GPUs × 16 = 128 streams. Running at full capacity through a zone failure would need far more GPUs, so it is a business trade-off to write down.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>plan(users, chats, peak_share, seconds, per_gpu, headroom)</code> that returns the peak chats per second, the chats in flight, the GPUs needed and the GPUs planned. Use it for a bigger launch: 500,000 users, 2 chats each, 12% in the peak hour, 10 s per answer, 16 streams per GPU, 20% headroom.',
      hint: 'rate = users × chats × peak_share ÷ 3600; in flight = rate × seconds; needed = ceil(in flight ÷ per_gpu); planned = ceil(needed × headroom).',
      solution: [
        'import math',
        '',
        'def plan(users, chats, peak, secs, per_gpu, head=1.2):',
        '    rate = users * chats * peak / 3600',
        '    flight = rate * secs',
        '    need = math.ceil(flight / per_gpu)',
        '    return round(rate, 1), round(flight), need, math.ceil(need * head)',
        '',
        'print(plan(200_000, 3, 0.15, 8, 16))    # (25.0, 200, 13, 16)',
        'print(plan(500_000, 2, 0.12, 10, 16))   # (33.3, 333, 21, 26)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
