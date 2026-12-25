/* Small & Local Models track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * All devices and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'quantization': {
    quiz: [
      { q: 'A block of weights has a largest absolute value of 2.1. With int4 values −7 to +7, what is the scale?', o: ['0.15', '0.3', '2.1', '14.7'], a: 1,
        why: 'scale = max |w| ÷ 7 = 2.1 ÷ 7 = 0.3. The largest weight maps to 7; everything else is a multiple of 0.3 after rounding.' },
      { q: 'A format stores blocks of 32 weights at 4 bits each, plus one 16-bit scale per block. How many bits per weight is that?', o: ['4', '4.25', '4.5', '5'], a: 2,
        why: '(32 × 4 + 16) ÷ 32 = 144 ÷ 32 = 4.5 bits. The scale’s share is why “4-bit” files are a little bigger than params × 0.5 bytes.' },
      { q: 'Why does one large outlier weight hurt a block?', o: ['The scale grows, so the integer steps get coarse and small weights round to zero', 'The outlier is deleted', 'The block switches to 16-bit', 'It makes the file larger'], a: 0,
        why: 'In the lesson the scale jumped from 0.2 to 0.857 and four small weights became 0. Smaller blocks or special outlier handling limit the damage.' },
      { q: 'A 4-bit model scores within 1 point of fp16 on a public benchmark. What should you still do before shipping?', o: ['Nothing, the benchmark proves it', 'Convert it to 2-bit to save more', 'Use it only for English', 'Test it on your own tasks and languages, where losses can be larger'], a: 3,
        why: 'Quantization losses are uneven: rare words, other languages, long reasoning or exact numbers can suffer more than a general average shows.' }
    ],
    tryit: {
      task: '<b>Quantize it yourself.</b> Write <code>quant(block)</code> that returns the int4 values, the scale and the mean absolute error. Then compare one scale for all 8 weights with one scale per block of 4 and per block of 2 for <code>[0.3, -0.9, 0.45, 2.8, -0.15, 0.6, -0.3, 0.05]</code>.',
      hint: 'scale = max(abs(x)) / 7, q = round(x / scale), restored = q * scale. Average the block errors for each block size.',
      solution: [
        'def quant(block, levels=7):',
        '    s = max(abs(x) for x in block) / levels',
        '    q = [round(x / s) for x in block]',
        '    back = [v * s for v in q]',
        '    err = sum(abs(a - b) for a, b',
        '              in zip(block, back)) / len(block)',
        '    return q, round(s, 3), round(err, 3)',
        '',
        'w = [0.3, -0.9, 0.45, 2.8, -0.15, 0.6, -0.3, 0.05]',
        'print(quant(w))   # [1,-2,1,7,0,2,-1,0] 0.4 0.094',
        'for size in (8, 4, 2):',
        '    errs = [quant(w[i:i + size])[2]',
        '            for i in range(0, 8, size)]',
        '    print(size, round(sum(errs) / len(errs), 3))',
        '# 8 -> 0.094 · 4 -> 0.044 · 2 -> 0.015'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tokens-per-second': {
    quiz: [
      { q: 'A device has 200 GB/s of memory bandwidth and the model file is 5 GB. What is the ceiling on output speed?', o: ['20 tokens/s', '25 tokens/s', '32 tokens/s', '40 tokens/s'], a: 3,
        why: 'Each token reads all 5 GB, so at most 200 ÷ 5 = 40 tokens per second. Real runs reach a share of that, around 70% in the lesson.' },
      { q: 'Why is the fp16 file of a model about four times slower to decode than its 4-bit file on the same laptop?', o: ['Each token must read four times as many bytes', 'fp16 maths is not supported', 'fp16 files have more layers', 'The prompt is longer'], a: 0,
        why: 'Decoding is limited by memory traffic. 16 GB versus 4 GB per token means a quarter of the tokens per second.' },
      { q: 'A 3,000-token prompt is read at 500 tokens per second. Roughly how long until the first word appears?', o: ['0.6 s', '3 s', '6 s', '15 s'], a: 2,
        why: 'Time to first token ≈ prompt ÷ prefill speed = 3,000 ÷ 500 = 6 s. Long retrieved context is often the reason a local assistant feels slow to start.' },
      { q: 'Which number best predicts how fast a device will write chat answers?', o: ['Number of CPU cores', 'Memory bandwidth in GB/s', 'Disk size', 'Screen resolution'], a: 1,
        why: 'Decode speed ≈ bandwidth ÷ bytes per token. Compute matters more for reading the prompt (prefill).' }
    ],
    tryit: {
      task: '<b>Will it feel fast?</b> Write <code>estimate(bw, gb, prompt, prefill, out)</code> that returns decode tokens/s (at 70% of the ceiling), time to first token and total time. Try the laptop from the lesson and a phone: 50 GB/s, a 1.8 GB model, a 500-token prompt read at 150 tokens/s and a 120-token answer.',
      hint: 'tps = bw ÷ gb × 0.7, ttft = prompt ÷ prefill, total = ttft + out ÷ tps.',
      solution: [
        'def estimate(bw, gb, prompt, prefill, out, eff=0.7):',
        '    tps = bw / gb * eff',
        '    ttft = prompt / prefill',
        '    return (round(tps, 1), round(ttft, 1),',
        '            round(ttft + out / tps, 1))',
        '',
        'print(estimate(120, 4, 2000, 400, 300))  # 21.0 5.0 19.3',
        'print(estimate(50, 1.8, 500, 150, 120))  # 19.4 3.3 9.5'
      ].join('\n'),
      lang: 'python'
    }
  },

  'local-runtime': {
    quiz: [
      { q: 'A model has 48 layers of 250 MB each and the GPU has 9 GB free. How many layers can be offloaded to the GPU?', o: ['24', '30', '36', '48'], a: 2,
        why: '9,000 MB ÷ 250 MB = 36 layers on the GPU; the other 12 run from system RAM, and they will dominate the time per token.' },
      { q: 'What does a GGUF file contain?', o: ['The weights, the tokenizer and metadata in one file', 'Only the tokenizer', 'Python code to train the model', 'A list of download links'], a: 0,
        why: 'GGUF packs everything a runtime such as llama.cpp needs to load and run the model into a single file.' },
      { q: 'Why is an OpenAI-style API on localhost useful?', o: ['It makes the model larger', 'It sends prompts to the cloud for backup', 'It removes the need for a GPU', 'Existing client code works, and you switch local or cloud by changing the base URL'], a: 3,
        why: 'Same request shape, different address: you can compare models and keep data local without rewriting the app.' },
      { q: 'You raise the context length from 8k to 32k on a GPU that was almost full. What is likely to happen?', o: ['Nothing changes', 'The KV cache needs more memory, so fewer layers fit on the GPU and speed drops', 'The model becomes smarter', 'The file on disk grows'], a: 1,
        why: 'Context length sets how much KV cache memory is reserved. That memory competes with the layers for GPU space.' }
    ],
    tryit: {
      task: '<b>How many GPU layers?</b> With 40 layers of 0.2 GB, GPU bandwidth 400 GB/s and CPU bandwidth 60 GB/s, print tokens/s for 0, 10, 20, 30 and 40 GPU layers, then find the fewest GPU layers that reach 15 tokens/s.',
      hint: 'Time per token = gpu × 0.2 ÷ 400 + (40 − gpu) × 0.2 ÷ 60; tokens/s = 1 ÷ time.',
      solution: [
        'def tps(g, layers=40, gb=0.2, gbw=400, cbw=60):',
        '    return 1 / (g * gb / gbw + (layers - g) * gb / cbw)',
        '',
        'for g in range(0, 41, 10):',
        '    print(g, round(tps(g), 1))',
        '# 0 7.5 · 10 9.5 · 20 13.0 · 30 20.7 · 40 50.0',
        'print(next(g for g in range(41) if tps(g) >= 15))',
        '# 24 layers on the GPU'
      ].join('\n'),
      lang: 'python'
    }
  }
});
