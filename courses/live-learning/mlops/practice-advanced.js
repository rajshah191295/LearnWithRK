/* MLOps track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'feature-store': {
    quiz: [
      { q: 'User 42’s <code>txn_7d</code> was 3 on day 1, 5 on day 5 and 8 on day 9. The label was observed on <b>day 6</b>. Which value goes into the training row?', o: ['3', '5', '8', 'The average, 5.3'], a: 1,
        why: 'A point-in-time join takes the latest value at or before the label time: day 5, so 5. Day 9’s 8 did not exist yet on day 6, so using it would leak the future.' },
      { q: 'What does <code>materialize_incremental()</code> do in the lesson?', o: ['Trains the model on the offline store', 'Deletes old feature history', 'Registers the FeatureView', 'Copies the latest feature values into the online store for fast lookups'], a: 3,
        why: 'Materialization moves the newest values (day 9 for user 42) into the low-latency key-value store that serving reads.' },
      { q: 'Which store answers a live prediction request for user 42 in milliseconds?', o: ['The offline store, which keeps the full history', 'The raw events file', 'The online store, which keeps the latest value per key', 'The model registry'], a: 2,
        why: 'The offline store is for training (history, point-in-time joins). The online store holds one fresh row per entity for serving.' },
      { q: 'Why define features <b>once</b> in a FeatureView instead of writing them separately for training and serving?', o: ['Both paths compute the feature the same way, which prevents training/serving skew', 'It makes the model smaller', 'It removes the need for timestamps', 'It makes training run on GPUs'], a: 0,
        why: 'Two hand-written versions of the same feature drift apart. One definition feeding both stores keeps training and serving consistent.' }
    ],
    tryit: {
      task: 'Write <code>as_of(history, label_day, ttl=7)</code>. <code>history</code> is a list of <code>(day, value)</code> sorted by day. Return the latest value with <code>day ≤ label_day</code>, or <code>None</code> if there is none or it is more than <code>ttl</code> days old.',
      hint: 'Loop over the history and keep the last row whose day is not after the label day. Then check <code>label_day - day &lt;= ttl</code>.',
      solution: [
        'def as_of(history, label_day, ttl=7):',
        '    best = None',
        '    for day, value in history:',
        '        if day <= label_day:',
        '            best = (day, value)',
        '    if best is None or label_day - best[0] > ttl:',
        '        return None',
        '    return best[1]',
        '',
        'h = [(1, 3), (5, 5), (9, 8)]   # user 42, txn_7d',
        'print(as_of(h, 6))    # 5   (day 9 would leak)',
        'print(as_of(h, 14))   # 8   (day 9 is 5 days old)',
        'print(as_of(h, 20))   # None (11 days > ttl 7)'
      ].join('\n'),
      lang: 'python'
    }
  },
  'distributed-training': {
    quiz: [
      { q: 'Four GPUs each get a shard of 64 samples per step. What is the global batch size?', o: ['64', '128', '256', '512'], a: 2,
        why: '4 × 64 = 256 samples per optimizer step, so the learning rate and schedule should be set for a batch of 256.' },
      { q: 'The local gradients are 0.8, 0.4, 0.6 and 0.2, w = 1.00 and the learning rate is 0.1. What is w after <code>opt.step()</code>?', o: ['0.92', '0.95', '0.98', 'Each GPU gets a different w'], a: 1,
        why: 'All-reduce averages the gradients: (0.8 + 0.4 + 0.6 + 0.2) / 4 = 0.5. Then w = 1.00 − 0.1 × 0.5 = 0.95 on every GPU.' },
      { q: 'Why must every GPU end the step with the <b>same</b> weights?', o: ['So the copies stay in sync and act as one model trained on the whole batch', 'To save memory', 'Because NCCL requires equal numbers', 'It does not matter in data parallelism'], a: 0,
        why: 'Data parallelism only works if each process holds an identical model. The shared averaged gradient keeps them identical after every step.' },
      { q: 'A model is split over 4 GPUs as a pipeline, and a batch is cut into 4 micro-batches. How many time slots does the forward pass take?', o: ['4', '7', '8', '16'], a: 1,
        why: 'Micro-batches + stages − 1 = 4 + 4 − 1 = 7 slots. The empty slots at the start and end are the pipeline “bubble”.' }
    ],
    tryit: {
      task: 'Write <code>ddp_step(w, grads, lr)</code> that simulates one data-parallel step: average the per-GPU gradients (all-reduce), apply SGD, and return the new weight for every GPU. Also write <code>pipeline_slots(micro, stages)</code>.',
      hint: 'The average is <code>sum(grads) / len(grads)</code>. Every GPU gets the same new weight, so return a list with that value repeated.',
      solution: [
        'def ddp_step(w, grads, lr):',
        '    g = sum(grads) / len(grads)      # all-reduce',
        '    new_w = w - lr * g',
        '    return [round(new_w, 4)] * len(grads)',
        '',
        'def pipeline_slots(micro, stages):',
        '    return micro + stages - 1',
        '',
        'print(ddp_step(1.0, [0.8, 0.4, 0.6, 0.2], 0.1))',
        '# [0.95, 0.95, 0.95, 0.95]',
        'print(pipeline_slots(4, 4))   # 7',
        'print(pipeline_slots(16, 4))  # 19: more micro-batches,',
        '                              # smaller share of bubble'
      ].join('\n'),
      lang: 'python'
    }
  },
  'model-optimization': {
    quiz: [
      { q: 'Weights range from −1.0 to 1.55 and are mapped onto INT8 [−128, 127]. What is the scale?', o: ['0.001', '0.1', '0.01', '2.55'], a: 2,
        why: 'scale = (1.55 − (−1.0)) / 255 = 2.55 / 255 = 0.01. Each INT8 step stands for 0.01 in the original range.' },
      { q: 'With scale 0.01 and zero_point −28, what is q for the weight 0.734?', o: ['73', '45', '101', '−28'], a: 1,
        why: 'q = round(0.734 / 0.01) + (−28) = 73 − 28 = 45. Dequantizing gives (45 + 28) × 0.01 = 0.73.' },
      { q: 'Why does distillation use the teacher’s softmax at <b>T = 4</b> instead of T = 1?', o: ['It makes training faster', 'It removes the need for true labels', 'It makes the teacher smaller', 'It softens the probabilities, so the student also learns which wrong classes are close (dog 28.7%, not 4.7%)'], a: 3,
        why: 'At T = 1 the teacher says “cat, 95%” and little else. A higher temperature reveals how similar the other classes are, which is extra signal for the student.' },
      { q: 'After unstructured pruning zeroes 50% of the weights, why might the model run <b>no faster</b>?', o: ['The zeros are scattered and the layer keeps its shape, so dense kernels still do every multiply', 'Pruning always makes models slower', 'The weights are still FP32', 'The student model was not used'], a: 0,
        why: 'Real speedups need sparse kernels or structured pruning that removes whole channels or heads, leaving a smaller dense layer.' }
    ],
    tryit: {
      task: 'Write <code>params(lo, hi)</code>, <code>quantize(w, scale, zp)</code> and <code>dequantize(q, scale, zp)</code> for affine INT8 quantization. Apply them to the lesson’s weights <code>[0.734, -0.412, 1.208, -0.950]</code> with range [−1.0, 1.55] and check that every error is at most scale / 2.',
      hint: '<code>scale = (hi - lo) / 255</code>, <code>zp = -128 - round(lo / scale)</code>, <code>q = clamp(round(w / scale) + zp, -128, 127)</code>.',
      solution: [
        'def params(lo, hi):',
        '    scale = (hi - lo) / 255',
        '    return scale, -128 - round(lo / scale)',
        '',
        'def quantize(w, scale, zp):',
        '    return max(-128, min(127, round(w / scale) + zp))',
        '',
        'def dequantize(q, scale, zp):',
        '    return (q - zp) * scale',
        '',
        'scale, zp = params(-1.0, 1.55)       # 0.01, -28',
        'for w in [0.734, -0.412, 1.208, -0.950]:',
        '    q = quantize(w, scale, zp)',
        '    x = dequantize(q, scale, zp)',
        '    assert abs(w - x) <= scale / 2 + 1e-9',
        '    print(w, q, round(x, 2))',
        '# 0.734 45 0.73 | -0.412 -69 -0.41',
        '# 1.208 93 1.21 | -0.95 -123 -0.95'
      ].join('\n'),
      lang: 'python'
    }
  }
});
