/* Small & Local Models track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * All prices and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'distillation': {
    quiz: [
      { q: 'Why keep the teacher’s probabilities (0.70 / 0.20 / 0.10) instead of only its top answer?', o: ['They make the file smaller', 'They show how sure the teacher was and which classes look alike, so the student learns more per example', 'The student cannot read hard labels', 'They remove the teacher’s mistakes'], a: 1,
        why: 'Soft labels carry extra information: a ticket that is “mostly billing, a bit refund” teaches the student where the boundary is.' },
      { q: 'The student is tested on 1,000 tickets the teacher labelled. Why is that a weak test?', o: ['1,000 is too many', 'Teachers never make mistakes', 'Tickets cannot be tested', 'It measures how well the student copies the teacher, not whether answers are right'], a: 3,
        why: 'Use human-labelled cases that neither model saw. Otherwise teacher errors count as “correct”.' },
      { q: 'Labelling 20,000 tickets with a teacher at an example $4 per 1,000 calls costs what?', o: ['$8', '$20', '$80', '$800'], a: 2,
        why: '20,000 ÷ 1,000 × $4 = $80, paid once, against $200 a month if the teacher handled 50,000 tickets every month.' },
      { q: 'Before distilling from a commercial model, what should you check?', o: ['Its licence or terms, since some limit training other models on its outputs', 'Its logo colours', 'Only its price', 'Nothing: outputs are always free to use'], a: 0,
        why: 'Terms differ between providers and open models. Read them, and keep a record of which teacher produced which data.' }
    ],
    tryit: {
      task: '<b>Which student copies better?</b> The teacher says <code>[0.7, 0.2, 0.1]</code>. Student A says <code>[0.6, 0.3, 0.1]</code>; student B says <code>[0.9, 0.05, 0.05]</code>. Compute the cross-entropy loss of each against the teacher and say which is closer.',
      hint: 'loss = −Σ teacher[i] × log(student[i]). The lowest possible loss is when the student equals the teacher.',
      solution: [
        'from math import log',
        '',
        'def ce(teacher, student):',
        '    return -sum(t * log(s) for t, s',
        '                in zip(teacher, student))',
        '',
        'T = [0.7, 0.2, 0.1]',
        'print(round(ce(T, [0.6, 0.3, 0.1]), 3))   # A 0.829',
        'print(round(ce(T, [0.9, 0.05, 0.05]), 3)) # B 0.972',
        'print(round(ce(T, T), 3))                 # best 0.802',
        '# A is closer: B is over-confident in billing'
      ].join('\n'),
      lang: 'python'
    }
  },

  'lora': {
    quiz: [
      { q: 'A 2048 × 2048 matrix gets a LoRA adapter of rank 8. How many trainable numbers does the adapter add?', o: ['16,384', '32,768', '65,536', '4,194,304'], a: 1,
        why: 'B is 2048 × 8 and A is 8 × 2048: 2 × 2048 × 8 = 32,768, under 1% of the 4,194,304 numbers in the matrix.' },
      { q: 'Why does a full fine-tune of an 8B model need around 128 GB?', o: ['The model file is 128 GB', 'Training data is loaded into GPU memory', 'Weights, gradients and optimizer states take about 16 bytes per parameter', 'The KV cache is huge during training'], a: 2,
        why: '8B × ~16 bytes = 128 GB. LoRA keeps gradients and optimizer states only for the small adapters.' },
      { q: 'What does QLoRA change compared with LoRA?', o: ['It trains every weight in 4-bit', 'It removes the adapters', 'It doubles the rank', 'It stores the frozen base model in 4-bit while training the adapters'], a: 3,
        why: 'The frozen base drops from 16 GB (fp16) to about 4 GB (4-bit) for an 8B model, so training fits on much smaller GPUs.' },
      { q: 'One base model serves five customers, each with its own adapter. Should you merge the adapters into the weights?', o: ['No: keep them separate and pick one per request', 'Yes: merge all five into the base', 'Yes: merging is required to run LoRA', 'No: adapters cannot be merged'], a: 0,
        why: 'Merging bakes one adapter in. With many adapters on one base, keep them separate and load the right one per request.' }
    ],
    tryit: {
      task: '<b>Plan a LoRA run.</b> Write <code>lora_report(d, r, mats, params, base_bytes)</code> that returns trainable numbers, the share of one matrix (%), the adapter file size in MB (2 bytes each) and training memory in GB (base + 16 bytes per trainable number). Compare rank 8 and rank 32 for 64 matrices of 4096 on an 8B base in 4-bit.',
      hint: 'trainable = 2 × d × r × mats; share = 2 × d × r ÷ (d × d); memory = params × base_bytes ÷ 1e9 + trainable × 16 ÷ 1e9.',
      solution: [
        'def lora_report(d, r, mats, params, base_bytes):',
        '    trainable = 2 * d * r * mats',
        '    pct = 2 * d * r / (d * d) * 100',
        '    file_mb = trainable * 2 / 1e6',
        '    mem = params * base_bytes / 1e9 + trainable * 16 / 1e9',
        '    return trainable, round(pct, 2), round(file_mb, 1), round(mem, 2)',
        '',
        'print(lora_report(4096, 8, 64, 8e9, 0.5))',
        '# 4194304 0.39 8.4 4.07',
        'print(lora_report(4096, 32, 64, 8e9, 0.5))',
        '# 16777216 1.56 33.6 4.27'
      ].join('\n'),
      lang: 'python'
    }
  },

  'kv-cache': {
    quiz: [
      { q: 'A model has 40 layers, 8 KV heads of size 128, and an fp16 cache. How many bytes of KV cache per token?', o: ['81,920', '131,072', '163,840', '327,680'], a: 2,
        why: '2 × 40 × 8 × 128 × 2 = 163,840 bytes (160 KiB). Remember the 2 for keys and values, and 2 bytes per fp16 value.' },
      { q: 'A 24 GiB GPU holds 8 GiB of weights and 2 GiB of runtime. Each user needs 1 GiB of cache. How many users fit?', o: ['14', '16', '22', '24'], a: 0,
        why: '24 − 8 − 2 = 14 GiB for caches, so 14 users at 1 GiB each. The weights are shared; the cache is per user.' },
      { q: 'Which change does NOT reduce KV cache memory per user?', o: ['A shorter context limit', 'An 8-bit cache', 'Fewer KV heads (grouped-query attention)', 'A faster disk'], a: 3,
        why: 'Cache size = context × layers × KV heads × head dim × bytes × 2. Disk speed is not in the formula.' },
      { q: 'Why does batching 16 users raise total tokens per second so much?', o: ['Each user gets a smaller model', 'One read of the weights serves every request in the batch', 'The KV cache disappears', 'Batching skips the prompt'], a: 1,
        why: 'Decoding is limited by reading weights. Shared reads mean total throughput rises a lot while each user slows only a little.' }
    ],
    tryit: {
      task: '<b>How many users fit?</b> Write <code>users(gpu, weights, rt, layers, heads, dim, bytes, ctx)</code> that returns GiB per user and the number of users. Try a 48 GiB GPU with a 32B model at 4-bit (16 GiB), 2 GiB runtime, 64 layers, 8 KV heads of 128: at a 4k context in fp16, in 8-bit, and at a 16k context in fp16.',
      hint: 'per_user = 2 × layers × heads × dim × bytes × ctx ÷ 2³⁰; users = (gpu − weights − rt) // per_user.',
      solution: [
        'GiB = 2 ** 30',
        '',
        'def users(gpu, weights, rt, layers, heads, dim, b, ctx):',
        '    per_user = 2 * layers * heads * dim * b * ctx / GiB',
        '    return per_user, int((gpu - weights - rt) // per_user)',
        '',
        'print(users(48, 16, 2, 64, 8, 128, 2, 4096))   # 1.0 30',
        'print(users(48, 16, 2, 64, 8, 128, 1, 4096))   # 0.5 60',
        'print(users(48, 16, 2, 64, 8, 128, 2, 16384))  # 4.0 7'
      ].join('\n'),
      lang: 'python'
    }
  }
});
