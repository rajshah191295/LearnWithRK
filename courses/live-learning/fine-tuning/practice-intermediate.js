/* Fine-Tuning track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'lora': {
    quiz: [
      { q: 'With d = 4096 and rank r = 8, how many numbers does one LoRA adapter matrix pair (A + B) hold?', o: ['8', '4,096', '65,536', '16,777,216'], a: 2,
        why: 'A is 8 × 4096 and B is 4096 × 8: 32,768 + 32,768 = 65,536. The full matrix would be 4096 × 4096 ≈ 16.8 million.' },
      { q: 'Why can one GPU serve many customers with LoRA?', o: ['Adapters make the base smaller', 'All customers share one frozen base; each only adds a small adapter file', 'LoRA needs no GPU', 'Each customer gets their own GPU'], a: 1,
        why: 'The 14 GB base is loaded once. Swapping customers means swapping an 8.4 MB adapter, not a whole model.' },
      { q: 'What does merging an adapter (W′ = W + B·A) give you?', o: ['A smaller file', 'The same outputs with no extra adapter work per request, but one fixed model', 'Better accuracy', 'Several customers in one model'], a: 1,
        why: 'In the demo the merged W′ gave [1, 3, 0], the same as shopco’s adapter path — but that copy now serves only shopco.' },
      { q: 'What changes in the base weights W while LoRA trains?', o: ['Everything', 'Only the q and v matrices', 'Nothing — W is frozen', 'Only the last layer'], a: 2,
        why: 'Only A and B are trained. That is why the base can be shared and why training needs much less memory.' }
    ],
    tryit: {
      task: 'Write <code>adapter_size(d, r, layers, targets)</code> and print a table for ranks 4, 8, 16 and 64, with adapters on 2 matrices (q, v) or 4 (q, k, v, o). Show the parameter count, the share of a 7B base and the file size in MB (2 bytes each).',
      hint: 'Each target matrix adds <code>2 * d * r</code> numbers. Multiply by <code>layers * targets</code>.',
      solution: [
        'def adapter_size(d, r, layers, targets):',
        '    # A (r x d) + B (d x r) per matrix',
        '    return layers * targets * 2 * d * r',
        '',
        'BASE = 7_000_000_000',
        'for targets in (2, 4):     # qv or qkvo',
        '    for r in (4, 8, 16, 64):',
        '        n = adapter_size(4096, r, 32,',
        '                         targets)',
        '        mb = n * 2 / 1e6       # fp16',
        '        print(targets, r, f"{n:,}",',
        '              f"{n / BASE:.2%}",',
        '              round(mb, 1))',
        '# 2 8 4,194,304 0.06% 8.4',
        '# 4 64 67,108,864 0.96% 134.2'
      ].join('\n'),
      lang: 'python'
    }
  },

  'forgetting': {
    quiz: [
      { q: 'Training loss keeps falling but validation loss rises after epoch 3. What is happening?', o: ['Underfitting', 'Overfitting — the model memorises the training examples', 'The learning rate is too low', 'The data is too clean'], a: 1,
        why: 'A growing gap between validation and training loss is the classic sign of overfitting.' },
      { q: 'What is catastrophic forgetting?', o: ['Losing the training files', 'The fine-tune getting worse at general skills it had before', 'Forgetting to save checkpoints', 'Validation loss going up'], a: 1,
        why: 'In the lesson the general eval fell from 80% to 57% while the task improved.' },
      { q: 'How many general examples does <code>mix()</code> add to 800 task examples at share 0.2?', o: ['160', '200', '800', '1,000'], a: 1,
        why: '800 × 0.2 / 0.8 = 200, so general data is 200 of the 1,000 examples: 20%.' },
      { q: 'Which is NOT a way to reduce forgetting?', o: ['Mixing in general data', 'Fewer epochs', 'A much higher learning rate', 'Using LoRA'], a: 2,
        why: 'A higher learning rate makes bigger changes to the weights, which usually makes forgetting worse.' }
    ],
    tryit: {
      task: 'Write <code>pick(val, gen, max_drop)</code> that returns <code>(epoch, val loss, general drop)</code> for the best trained epoch (epoch ≥ 1) within the allowed drop, or <code>None</code> if no epoch passes. Try <code>max_drop</code> = 1, 5 and 12 on the plain curves.',
      hint: 'Filter epochs with <code>gen[0] - gen[e] &lt;= max_drop</code> and <code>e &gt; 0</code>, then take <code>min(..., key=lambda e: val[e])</code>.',
      solution: [
        'val = [2.12, 1.30, .92, .88, .97, 1.10]',
        'gen = [80, 78, 74, 69, 63, 57]',
        '',
        'def pick(val, gen, max_drop):',
        '    ok = [e for e in range(1, len(val))',
        '          if gen[0] - gen[e] <= max_drop]',
        '    if not ok:',
        '        return None',
        '    e = min(ok, key=lambda e: val[e])',
        '    return e, val[e], gen[0] - gen[e]',
        '',
        'for d in (1, 5, 12):',
        '    print(d, pick(val, gen, d))',
        '# 1 None',
        '# 5 (1, 1.3, 2)',
        '# 12 (3, 0.88, 11)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ft-hyperparams': {
    quiz: [
      { q: '2,400 examples, batch size 16, 3 epochs. How many update steps?', o: ['150', '450', '2,400', '7,200'], a: 1,
        why: '2400 ÷ 16 = 150 steps per epoch, × 3 epochs = 450 steps.' },
      { q: 'What does warmup do?', o: ['Heats the GPU', 'Ramps the learning rate up from 0 over the first steps', 'Skips the first epoch', 'Doubles the batch size'], a: 1,
        why: 'Small first steps protect the pretrained weights while gradients are still noisy.' },
      { q: 'With lr 1.05 the toy loss went 9 → 41.35. What should you do?', o: ['Train longer', 'Raise the learning rate', 'Lower the learning rate', 'Add more epochs'], a: 2,
        why: 'Each step overshoots the minimum. Rising loss or NaN means the steps are too big.' },
      { q: 'You raise batch size from 16 to 64. How many steps do 3 epochs take now?', o: ['37', '111', '450', '1,800'], a: 1,
        why: '2400 // 64 = 37 steps per epoch, × 3 = 111 steps.' }
    ],
    tryit: {
      task: 'Write <code>schedule(batch)</code> returning <code>(total steps, warmup steps)</code> for batch sizes 8, 16, 32 and 64. Then write <code>lr_cos()</code>: the same warmup, but <b>cosine</b> decay instead of linear. Print the learning rate at steps 0, 45, 247 and 450 for batch 16.',
      hint: 'Cosine decay: <code>peak * 0.5 * (1 + cos(pi * t))</code> with <code>t = (step - warmup) / (total - warmup)</code>.',
      solution: [
        'import math',
        'N, epochs = 2400, 3',
        '',
        'def schedule(batch, warm=0.1):',
        '    total = N // batch * epochs',
        '    return total, int(warm * total)',
        '',
        'def lr_cos(step, total, warmup, peak=2e-4):',
        '    if step < warmup:',
        '        return peak * step / warmup',
        '    t = (step - warmup) / (total - warmup)',
        '    c = 0.5 * (1 + math.cos(math.pi * t))',
        '    return peak * c',
        '',
        'for b in (8, 16, 32, 64):',
        '    print(b, schedule(b))  # 16: (450, 45)',
        'total, warmup = schedule(16)',
        'for s in (0, 45, 247, 450):',
        '    lr = lr_cos(s, total, warmup)',
        '    print(s, f"{lr:.2e}")  # 247: 1.00e-04'
      ].join('\n'),
      lang: 'python'
    }
  }
});
