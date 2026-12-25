/* AI Infrastructure track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js).
 * Numbers match the lessons. Hardware numbers and prices are example values. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'continuous-batching': {
    quiz: [
      { q: 'With static batching, when does a batch of 4 requests finish?', o: ['When the shortest answer is done', 'When the longest answer in the batch is done', 'After a fixed 8 steps', 'When half the answers are done'], a: 1,
        why: 'A static batch runs as one unit, so every slot waits for the longest member. Short answers leave their slots idle.' },
      { q: 'In the lesson, 26 tokens took 14 steps with static batching on 4 slots. How busy were the slots?', o: ['81.3%', '65.0%', '46.4%', '26.0%'], a: 2,
        why: '14 steps × 4 slots = 56 slot-steps, of which 26 did work: 26 ÷ 56 = 46.4%.' },
      { q: 'What does continuous batching do differently?', o: ['Runs bigger batches with no upper limit', 'Sorts requests by length before they arrive', 'Uses a second GPU for short answers', 'Lets a waiting request take a slot as soon as a sequence ends'], a: 3,
        why: 'The scheduler re-forms the batch after every decode step, so a freed slot is filled at once.' },
      { q: 'Why can continuous batching also lower latency for short requests?', o: ['They no longer wait for someone else’s long answer to end', 'It makes each token faster to compute', 'It skips the prefill phase', 'It shortens the answers automatically'], a: 0,
        why: 'A short request joins as soon as a slot frees and leaves as soon as it is done, instead of being tied to a whole batch.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Six requests need [8, 2, 5, 3, 6, 2] output tokens and the GPU has 3 slots instead of 4. Write a small simulation that returns the number of steps for static and for continuous batching, and the slot use of each.',
      hint: 'Static: add up the longest length of each group of 3. Continuous: keep a list of tokens left per slot, refill empty slots from the queue, then subtract 1 from every busy slot each step.',
      solution: [
        'def static(lens, slots):',
        '    return sum(max(lens[i:i + slots]) for i in range(0, len(lens), slots))',
        '',
        'def continuous(lens, slots):',
        '    queue, left, steps = list(lens), [0] * slots, 0',
        '    while queue or any(left):',
        '        for s in range(slots):',
        '            if left[s] == 0 and queue:',
        '                left[s] = queue.pop(0)',
        '        left = [max(0, x - 1) for x in left]',
        '        steps += 1',
        '    return steps',
        '',
        'L = [8, 2, 5, 3, 6, 2]',
        'for name, n in [("static", static(L, 3)), ("continuous", continuous(L, 3))]:',
        '    print(name, n, round(sum(L) / (n * 3), 3))',
        '# static 14 0.619 · continuous 11 0.788'
      ].join('\n'),
      lang: 'python'
    }
  },
  'quantization': {
    quiz: [
      { q: 'A 70B model is stored in int4 (half a byte per weight). How large are its weights?', o: ['140 GB', '70 GB', '17.5 GB', '35 GB'], a: 3,
        why: '70 billion × 0.5 bytes = 35 GB, a quarter of the 140 GB fp16 size.' },
      { q: 'In int4 quantization with levels −7 to 7, what does the scale of a group do?', o: ['Maps whole-number levels back to real weight values', 'Sets how many layers the model has', 'Chooses which GPU runs the group', 'Compresses the KV cache only'], a: 0,
        why: 'Each weight is stored as a level; level × scale gives back an approximate real value. The largest weight in the group usually sets the scale.' },
      { q: 'Weights may use 70% of an 80 GB GPU. How many GPUs does the 70 GB int8 version need?', o: ['1', '2', '3', '4'], a: 1,
        why: '80 × 0.7 = 56 GB per GPU; 70 ÷ 56 = 1.25, so 2 GPUs. The int4 version (35 GB) fits on one.' },
      { q: 'Your team’s test score drops from 86.0 to 84.1 with int4. What is the right next step?', o: ['Ship it: two points never matter', 'Reject quantization for good', 'Look at which tasks got worse and decide if the cost saving is worth it for this use', 'Retrain the model from scratch'], a: 2,
        why: 'A small average drop can hide large drops on important cases. Check the failures, weigh them against the saving, and roll out with monitoring.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>quantize(weights, levels)</code> that scales a list of weights so the largest absolute value maps to <code>levels</code>, rounds them, and returns the levels, the restored values and the largest error. Try it on [0.82, -0.41, 0.13, -0.97] with 7 (int4) and 127 (int8).',
      hint: 'scale = max(abs(w)) / levels; level = round(w / scale); restored = level × scale; error = |w − restored|.',
      solution: [
        'def quantize(ws, levels):',
        '    scale = max(abs(w) for w in ws) / levels',
        '    q = [round(w / scale) for w in ws]',
        '    back = [v * scale for v in q]',
        '    err = max(abs(w - b) for w, b in zip(ws, back))',
        '    return q, [round(b, 3) for b in back], round(err, 4)',
        '',
        'W = [0.82, -0.41, 0.13, -0.97]',
        'print(quantize(W, 7))    # ([6, -3, 1, -7], [0.831, -0.416, 0.139, -0.97], 0.0114)',
        'print(quantize(W, 127))  # int8: much smaller error'
      ].join('\n'),
      lang: 'python'
    }
  },
  'latency-slo': {
    quiz: [
      { q: 'You have 20 sorted latencies. Using the nearest-rank method, which one is the p95?', o: ['The 10th', 'The 19th', 'The 20th', 'The average of all 20'], a: 1,
        why: 'ceil(0.95 × 20) = 19, so the 19th value. One request in 20 is at or above it.' },
      { q: 'Why is the mean a poor latency target?', o: ['It is always higher than the p99', 'It cannot be computed for TTFT', 'It mixes fast and slow requests and hides the slow tail', 'It needs more data than percentiles'], a: 2,
        why: 'A few very slow requests can move the mean a little while hurting real users a lot. Percentiles show the tail directly.' },
      { q: 'The SLO is “95% within 800 ms” and 18 of 20 requests met it. What happened?', o: ['The SLO was missed: 90% met it', 'The SLO was met: most requests were fast', 'The SLO was met because the p50 is below 800 ms', 'You cannot tell without the mean'], a: 0,
        why: '18 ÷ 20 = 90%, below the 95% target. The error budget allowed 1 slow request in 20; there were 2.' },
      { q: 'p95 is 400 ms at 50% GPU load and 1,500 ms at 90%. What is the main cause?', o: ['The model gets larger under load', 'Requests queue more when the GPU is almost always busy', 'The network is slower at night', 'Percentiles are not reliable above 50% load'], a: 1,
        why: 'Near full load, new requests often have to wait for running ones. Queue time grows much faster than load, so keep headroom.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>slo_report(latencies, slo_ms, target)</code> that returns the p50, the p95, the share of requests within the SLO, and whether the target was met. Test it on the lesson’s 20 values with 800 ms and 95%.',
      hint: 'Sort once. Nearest rank: index = ceil(p / 100 × n) − 1. Share = count of values ≤ slo_ms ÷ n × 100.',
      solution: [
        'import math',
        '',
        'def pctl(xs, p):',
        '    s = sorted(xs)',
        '    return s[math.ceil(p / 100 * len(s)) - 1]',
        '',
        'def slo_report(xs, slo_ms, target):',
        '    ok = sum(x <= slo_ms for x in xs) / len(xs) * 100',
        '    return pctl(xs, 50), pctl(xs, 95), ok, ok >= target',
        '',
        'T = [240, 190, 2400, 270, 220, 300, 180, 350, 900, 260,',
        '     200, 420, 230, 280, 600, 210, 320, 250, 480, 380]',
        'print(slo_report(T, 800, 95))   # (270, 900, 90.0, False)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
