/* AI Infrastructure track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js).
 * Numbers match the lessons. Hardware numbers and prices are example values. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gpu-why': {
    quiz: [
      { q: 'A 7B model is stored in fp16. How many GB of weights must be read to produce one new token?', o: ['7 GB', '14 GB', '28 GB', '3.5 GB'], a: 1,
        why: '7 billion parameters × 2 bytes = 14 GB. Decode reads every weight once per token, so this is the memory traffic per token.' },
      { q: 'A GPU reads memory at 2,000 GB/s. What is the best possible decode speed for one user of that 14 GB model?', o: ['About 14 tokens/s', 'About 1,400 tokens/s', 'About 143 tokens/s', 'About 2,000 tokens/s'], a: 2,
        why: '14 GB ÷ 2,000 GB/s = 7 ms per token, so at most about 143 tokens/s. Real numbers are a bit lower because of overheads.' },
      { q: 'Why does a matrix × vector job suit a GPU so well?', o: ['Each output row is an independent dot product, so thousands of lanes can work at once', 'GPUs have larger caches than CPUs', 'Matrices must be stored on the GPU by law', 'GPUs run at a higher clock speed than CPUs'], a: 0,
        why: 'The rows do not depend on each other. A GPU’s many simple lanes can compute them in parallel; GPU clocks are actually usually lower than CPU clocks.' },
      { q: 'You batch 8 users on the same GPU during decode. Why can total tokens/s rise almost 8×?', o: ['The model gets smaller', 'Each user gets a different GPU', 'Memory bandwidth doubles with batching', 'One read of the weights is shared by all 8 sequences'], a: 3,
        why: 'Decode is limited by reading weights. A batch reuses each read for every sequence, until compute or KV cache memory becomes the limit.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team must pick between GPU A (1,600 GB/s, 48 GB) and GPU B (3,200 GB/s, 80 GB) for a 13B model in fp16. Write a function that returns the model size in GB and the best-case tokens/s for one user on each GPU, and says whether the model fits.',
      hint: 'Size = params × bytes ÷ 1e9. Best-case tokens/s = bandwidth ÷ size. It fits only if size is below the GPU memory (leave room for the KV cache).',
      solution: [
        'def best_case(params, bytes_per, bw_gbs, mem_gb):',
        '    size = params * bytes_per / 1e9',
        '    return size, round(bw_gbs / size), size < mem_gb',
        '',
        'for name, bw, mem in [("A", 1600, 48), ("B", 3200, 80)]:',
        '    print(name, best_case(13e9, 2, bw, mem))',
        '# A (26.0, 62, True)  B (26.0, 123, True)'
      ].join('\n'),
      lang: 'python'
    }
  },
  'train-vs-serve': {
    quiz: [
      { q: 'About how many bytes per parameter does mixed-precision training with the Adam optimizer keep?', o: ['2', '4', '8', '16'], a: 3,
        why: 'fp16 weights (2) + fp16 gradients (2) + fp32 master copy (4) + two optimizer values in fp32 (8) = 16 bytes, before activations.' },
      { q: 'Which goal matters most for an inference service?', o: ['Latency per request, within a cost limit', 'Finishing as fast as possible and then shutting down', 'Saving checkpoints every hour', 'Keeping every GPU synchronised each step'], a: 0,
        why: 'Users wait for each answer, so latency (with enough throughput and a sane cost) is the main goal. The other options describe training.' },
      { q: 'In the lesson, 8 GPUs train for 72 hours and 4 GPUs serve all month at $3 per GPU-hour. What does serving cost per month?', o: ['$1,728', '$2,920', '$8,760', '$17,280'], a: 2,
        why: '4 × 730 hours = 2,920 GPU-hours × $3 = $8,760 every month. $1,728 is the one-off training run.' },
      { q: 'A serving GPU fails. What keeps users from noticing?', o: ['Restarting from the last checkpoint', 'Several replicas behind a load balancer', 'A bigger optimizer state', 'Turning on mixed precision'], a: 1,
        why: 'Serving keeps more than one replica so traffic moves to healthy ones. Checkpoints are how training recovers.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A manager asks for “the cost of our AI model”. Fine-tuning takes 16 GPUs for 10 hours; serving needs 3 GPUs all month. Write a short script that prints the one-off cost, the monthly cost and the first-year total at an example $2.50 per GPU-hour.',
      hint: 'One-off = GPUs × hours × price. Monthly = replicas × 730 × price. First year = one-off + 12 × monthly.',
      solution: [
        'PRICE = 2.50',
        'one_off = 16 * 10 * PRICE        # 400.0',
        'monthly = 3 * 730 * PRICE        # 5475.0',
        'year = one_off + 12 * monthly    # 66100.0',
        'print(one_off, monthly, year)'
      ].join('\n'),
      lang: 'python'
    }
  },
  'prefill-decode': {
    quiz: [
      { q: 'A prompt has 1,200 tokens and prefill runs at 6,000 tokens/s. What is the TTFT, ignoring queue time?', o: ['0.02 s', '0.2 s', '2 s', '7.5 s'], a: 1,
        why: '1,200 ÷ 6,000 = 0.2 s. TTFT = queue wait + prefill.' },
      { q: 'Why is decode done one token at a time?', o: ['To save electricity', 'Because GPUs cannot run in parallel', 'Each new token depends on the token before it', 'Because the KV cache is too small'], a: 2,
        why: 'The model predicts the next token from all earlier ones, including the one it just wrote, so the steps must run in order.' },
      { q: 'With 25 ms per output token, how long does a 300-token answer take to decode?', o: ['0.75 s', '3 s', '12 s', '7.5 s'], a: 3,
        why: '300 × 0.025 s = 7.5 s. With 0.2 s of prefill, decode is 97% of the total.' },
      { q: 'Users complain the first word appears slowly, but the text then streams fast. What is the most likely cause?', o: ['Very long prompts or a long queue before prefill', 'A slow decode step', 'Too few output tokens', 'The answer is cached'], a: 0,
        why: 'TTFT = queue + prefill. Long prompts (or a backlog) delay the first token; fast streaming afterwards shows decode is fine.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>timing(prompt, output, prefill_tps, tpot_ms)</code> that returns TTFT, decode time and total. Use it to compare a RAG request (6,000 tokens in, 200 out) with a chat request (300 in, 600 out) at 6,000 tokens/s prefill and 25 ms per token.',
      hint: 'TTFT = prompt ÷ prefill_tps. Decode = output × tpot_ms ÷ 1000. Which request has the slower first token, and which takes longer overall?',
      solution: [
        'def timing(prompt, output, prefill_tps, tpot_ms):',
        '    ttft = prompt / prefill_tps',
        '    dec = output * tpot_ms / 1000',
        '    return round(ttft, 2), dec, round(ttft + dec, 2)',
        '',
        'print("rag ", timing(6000, 200, 6000, 25))  # (1.0, 5.0, 6.0)',
        'print("chat", timing(300, 600, 6000, 25))   # (0.05, 15.0, 15.05)'
      ].join('\n'),
      lang: 'python'
    }
  },
  'kv-cache': {
    quiz: [
      { q: 'What does the KV cache store?', o: ['Finished answers for repeated questions', 'The keys and values of earlier tokens, so decode does not recompute them', 'A copy of the model weights in CPU memory', 'The user’s login session'], a: 1,
        why: 'It keeps K and V for every token already processed. A response cache (finished answers) is a different thing.' },
      { q: 'A model has 32 layers, 8 KV heads, head size 128, fp16. How much cache per token?', o: ['32 KiB', '64 KiB', '128 KiB', '512 KiB'], a: 2,
        why: '2 × 32 × 8 × 128 × 2 bytes = 131,072 bytes = 128 KiB.' },
      { q: 'With 60 GiB free for the cache and 1 GiB per 8,192-token user, how many full-length users fit?', o: ['8', '60', '80', '240'], a: 1,
        why: '60 ÷ 1 = 60 users. At 2,048 tokens each user needs only 256 MiB, so 240 fit.' },
      { q: 'The KV cache is full and a new request arrives. What usually happens?', o: ['It waits in a queue, or a running request is paused', 'The GPU adds more memory', 'The model skips attention', 'The request gets a cached answer'], a: 0,
        why: 'Engines queue new work or preempt running sequences when cache pages run out. Latency climbs, which is why you size the cache up front.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>max_users(layers, kv_heads, head_dim, bytes_per, context, free_gib)</code>. Check it on the lesson model (32, 8, 128, 2, 8192, 60 → 60), then find how many 4,096-token users fit if the cache is stored in 8-bit (1 byte).',
      hint: 'Bytes per token = 2 × layers × kv_heads × head_dim × bytes_per. Per user = per token × context. Divide the free memory (in bytes: GiB × 2**30) by the per-user size and round down.',
      solution: [
        'def max_users(layers, kv_heads, head_dim, bytes_per, context, free_gib):',
        '    per_token = 2 * layers * kv_heads * head_dim * bytes_per',
        '    return int(free_gib * 2**30 // (per_token * context))',
        '',
        'assert max_users(32, 8, 128, 2, 8192, 60) == 60',
        'print(max_users(32, 8, 128, 1, 4096, 60))   # 240'
      ].join('\n'),
      lang: 'python'
    }
  }
});
