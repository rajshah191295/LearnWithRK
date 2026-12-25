/* AI Infrastructure track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons (advanced.js).
 * Numbers match the lessons. Hardware numbers and prices are example values. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'parallelism': {
    quiz: [
      { q: 'A 140 GB model must run on 80 GB GPUs. Why does plain data parallel not help?', o: ['Data parallel only works for training', 'Data parallel needs a full copy on each GPU, and 140 GB does not fit', 'Data parallel needs at least 8 GPUs', 'Data parallel cannot use fp16'], a: 1,
        why: 'Data parallel adds copies for more traffic. Each copy is the whole model, so the model must first fit on one GPU or one group of GPUs.' },
      { q: 'With tensor parallel on 4 GPUs, how much memory is left on each 80 GB GPU for the KV cache?', o: ['10 GB', '35 GB', '45 GB', '80 GB'], a: 2,
        why: '140 ÷ 4 = 35 GB of weights per GPU, so 80 − 35 = 45 GB remain (before runtime overhead).' },
      { q: 'Why is tensor parallel usually kept inside one server?', o: ['GPUs combine partial results after every layer, which needs very fast links', 'Servers cannot hold more than 4 GPUs', 'It only works with int4 weights', 'It uses the CPU for the math'], a: 0,
        why: 'The all-reduce after every layer happens many times per token. Fast GPU-to-GPU links inside a server keep that from becoming the bottleneck.' },
      { q: 'A 4-stage pipeline runs 12 micro-batches. What share of the time are the GPUs idle?', o: ['42.9%', '25.0%', '12.5%', '20.0%'], a: 3,
        why: '(4 − 1) ÷ (12 + 4 − 1) = 3 ÷ 15 = 20%. With only 4 micro-batches it would be 3 ÷ 7 = 42.9%.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>plan(model_gb, gpu_gb, kv_share)</code> that returns the smallest tensor-parallel size (1, 2, 4, 8 …) where each GPU’s slice of weights leaves <code>kv_share</code> of its memory free, plus the GB per GPU and the GB left. Then write <code>bubble(stages, micro)</code>. Try plan(140, 80, 0.4) and bubble(4, 8).',
      hint: 'Double n while model_gb ÷ n is larger than gpu_gb × (1 − kv_share). The bubble is (stages − 1) ÷ (micro + stages − 1).',
      solution: [
        'def plan(model_gb, gpu_gb, kv_share):',
        '    n = 1',
        '    while model_gb / n > gpu_gb * (1 - kv_share):',
        '        n *= 2',
        '    return n, model_gb / n, gpu_gb - model_gb / n',
        '',
        'def bubble(stages, micro):',
        '    return (stages - 1) / (micro + stages - 1)',
        '',
        'print(plan(140, 80, 0.4))        # (4, 35.0, 45.0)',
        'print(round(bubble(4, 8), 3))    # 0.273'
      ].join('\n'),
      lang: 'python'
    }
  },
  'cost-per-token': {
    quiz: [
      { q: 'A $3-per-hour GPU makes 480 tokens/s. What is the cost per million tokens at full use?', o: ['About $1.74', 'About $0.69', 'About $6.25', 'About $20.83'], a: 0,
        why: '480 × 3,600 = 1,728,000 tokens per hour. $3 ÷ 1,728,000 × 1,000,000 ≈ $1.74.' },
      { q: 'Why not always run the largest batch, which gives the lowest cost per token?', o: ['Large batches use more electricity per token', 'Large batches make answers less accurate', 'Each user’s time per token rises with the batch and can break the latency SLO', 'Serving engines cannot run batches above 16'], a: 2,
        why: 'Users share the GPU. At batch 64 each user waits 53 ms per token, above the 40 ms target, so batch 16 is the cheapest allowed setting.' },
      { q: 'The GPU is busy only half of the paid hours. What happens to the real cost per million tokens?', o: ['It stays the same', 'It halves', 'It rises by 50%', 'It doubles'], a: 3,
        why: 'You pay for every hour but only make tokens in half of them: $1.74 ÷ 0.5 = $3.47.' },
      { q: 'Which change lowers cost per token without touching latency?', o: ['Raising the batch above the SLO limit', 'Filling idle hours, for example by moving batch jobs to the night', 'Removing the minimum replica count', 'Reporting the mean instead of the p95'], a: 1,
        why: 'Night-time batch work (summaries, embeddings, evaluations) uses hours you already pay for, raising utilisation.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Measured runs give tokens/s by batch: {1: 40, 8: 280, 16: 480, 32: 760, 64: 1200}. The GPU costs $3 per hour, the SLO is 40 ms per output token and the GPU is busy half the hours. Write <code>best_batch(runs, slo_ms, util)</code> that returns the cheapest allowed batch and its real cost per million tokens.',
      hint: 'Time per token = batch ÷ tokens/s × 1000. Keep the runs within the SLO, pick the lowest cost, then divide by util.',
      solution: [
        'PRICE = 3.00',
        '',
        'def per_million(tps):',
        '    return PRICE / (tps * 3600) * 1_000_000',
        '',
        'def best_batch(runs, slo_ms, util):',
        '    ok = [(per_million(t), b) for b, t in runs.items() if b / t * 1000 <= slo_ms]',
        '    cost, b = min(ok)',
        '    return b, round(cost / util, 2)',
        '',
        'RUNS = {1: 40, 8: 280, 16: 480, 32: 760, 64: 1200}',
        'print(best_batch(RUNS, 40, 0.5))   # (16, 3.47): batch 32 needs 42.1 ms'
      ].join('\n'),
      lang: 'python'
    }
  },
  'autoscaling': {
    quiz: [
      { q: 'Which signal is the best fit for autoscaling an LLM serving fleet?', o: ['CPU use of the servers', 'Free disk space', 'Requests waiting in the queue per replica', 'Number of log lines per minute'], a: 2,
        why: 'Queue depth (or requests in flight, or KV cache use) shows users waiting. CPU use stays low on GPU servers even when they are overloaded.' },
      { q: 'Why keep a minimum of 2 replicas even at night?', o: ['So one failure or a sudden burst does not take the feature down', 'Because GPUs cannot be turned off', 'To keep the model weights from expiring', 'Because autoscalers need an even number'], a: 0,
        why: 'One replica is a single point of failure, and a new one needs minutes to start.' },
      { q: 'In the lesson a new replica needs 232 s. Traffic rises from 10 to 16 requests/s with 10 requests/s of capacity. About how many requests pile up?', o: ['232', '1,392', '3,712', '6'], a: 1,
        why: '6 extra requests per second × 232 s ≈ 1,392 requests waiting until the new replica is ready.' },
      { q: 'Traffic always jumps at the same time each day. What is the simplest fix for slow scale-up?', o: ['Scale to zero more often', 'Lower the latency target', 'Use CPU use as the signal', 'Schedule extra replicas a little before that time'], a: 3,
        why: 'Scheduled scaling starts the cold start before users arrive, so capacity is ready at the peak.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Traffic per 3-hour block is [6, 3, 4, 12, 22, 19, 25, 11] requests/s. A replica handles 6 requests/s and you keep at least 2. Write <code>plan_day(rps, per, floor)</code> that returns the replicas per block, GPU-hours for a fixed peak-sized fleet, GPU-hours when autoscaled, and the saving in percent.',
      hint: 'Replicas = max(floor, ceil(rps ÷ per)). Fixed = peak replicas × 24. Autoscaled = sum of replicas × 3 hours.',
      solution: [
        'import math',
        '',
        'def plan_day(rps, per, floor, block=3):',
        '    need = [max(floor, math.ceil(r / per)) for r in rps]',
        '    fixed = max(math.ceil(r / per) for r in rps) * 24',
        '    auto = sum(need) * block',
        '    return need, fixed, auto, round((fixed - auto) / fixed * 100, 1)',
        '',
        'print(plan_day([6, 3, 4, 12, 22, 19, 25, 11], 6, 2))',
        '# ([2, 2, 2, 2, 4, 4, 5, 2], 120, 69, 42.5)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
