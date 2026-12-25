/* Small & Local Models track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * All prices and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'why-local': {
    quiz: [
      { q: 'A local box costs $3,600 over 36 months plus $20 a month of power. A cloud API costs an example $3 per million tokens. Above what monthly volume is the box cheaper?', o: ['12M tokens', '40M tokens', '90M tokens', '120M tokens'], a: 1,
        why: 'Box per month = 3,600 ÷ 36 + 20 = $120. $120 ÷ $3 per million = 40M tokens. Above that, the fixed box beats pay-per-token.' },
      { q: 'Which reason for going local does NOT depend on how good the small model is?', o: ['Higher accuracy on hard reasoning', 'Better general knowledge', 'Fewer hallucinations', 'Data never leaving the building'], a: 3,
        why: 'Privacy comes from where the model runs. Accuracy, knowledge and hallucinations are usually better on the largest cloud models.' },
      { q: 'Why can a local model show its first word sooner than a cloud model, even on a slower chip?', o: ['There is no network round trip and no queue', 'Local models skip reading the prompt', 'Local models write shorter answers', 'Cloud models are always overloaded'], a: 0,
        why: 'In the lesson the cloud spent 250 ms on network and 150 ms queueing before its 250 ms prefill; the local model only had its 220 ms prefill.' },
      { q: 'A clinic says: “Local means secure, so we can skip access control.” What is the best reply?', o: ['Correct, nothing leaves the building', 'Only cloud models need security', 'Local removes one risk, but the box still needs access control, patching and logging', 'Encrypting the model file is enough'], a: 2,
        why: 'Going local keeps data off third-party servers. People inside the network, unpatched software and missing audit logs are still risks.' }
    ],
    tryit: {
      task: '<b>Cloud or local?</b> Write a function that takes monthly requests, tokens per request, a cloud price per million tokens, a hardware price, its life in months and monthly power, and prints both monthly costs and the break-even volume. Try 20,000 requests × 1,500 tokens at $3.',
      hint: 'Cloud = requests × tokens ÷ 1e6 × price. Local = hardware ÷ months + power. Break-even tokens = local ÷ price × 1e6.',
      solution: [
        'def compare(req, tok, price, hw, months, power):',
        '    tokens = req * tok',
        '    cloud = tokens / 1e6 * price',
        '    local = hw / months + power',
        '    breakeven = local / price * 1e6',
        '    print(f"cloud ${cloud:.0f}  local ${local:.0f}")',
        '    print(f"break-even {breakeven / 1e6:.0f}M tokens")',
        '    return "local" if local < cloud else "cloud"',
        '',
        'print(compare(20_000, 1_500, 3.0, 3_600, 36, 20))',
        '# 30M tokens: cloud $90, local $120 -> cloud'
      ].join('\n'),
      lang: 'python'
    }
  },

  'size-memory': {
    quiz: [
      { q: 'How many GB of weights does a 14B model have at 8-bit (int8)?', o: ['3.5 GB', '7 GB', '14 GB', '28 GB'], a: 2,
        why: 'int8 = 1 byte per parameter, so 14B × 1 = 14 GB of weights, before the ~20% for KV cache and runtime.' },
      { q: 'Using the rule params × bytes × 1.2, how much memory does a 3B model at 4-bit need to run?', o: ['1.5 GB', '1.8 GB', '3.6 GB', '7.2 GB'], a: 1,
        why: '3 × 0.5 = 1.5 GB of weights × 1.2 = 1.8 GB, which is why it fit the phone with 3.5 GB free.' },
      { q: 'An 8B int8 model needs 9.6 GB and the laptop has 10 GB free. What is the most likely experience?', o: ['Plenty of room for long chats', 'It refuses to load', 'It loads, but long contexts or other apps push it into swapping', 'It runs faster than int4'], a: 2,
        why: 'With 0.4 GB to spare, the KV cache of a long chat or a browser tab can push memory over, and the system starts swapping to disk.' },
      { q: 'Which part of the memory grows with the length of the conversation?', o: ['The KV cache', 'The weights', 'The tokenizer', 'The model file on disk'], a: 0,
        why: 'Weights are fixed; the KV cache stores keys and values for every token so far, so it grows with context length and with parallel users.' }
    ],
    tryit: {
      task: '<b>Which file fits?</b> For a device with a given total memory and OS share, list which formats (fp16, int8, int4) of a 7B model fit, using params × bytes × 1.2. Try a 16 GB laptop with 6 GB used.',
      hint: 'free = total − used. For each format, need = 7e9 × bytes ÷ 1e9 × 1.2. Keep those with need ≤ free.',
      solution: [
        'BYTES = {"fp16": 2, "int8": 1, "int4": 0.5}',
        '',
        'def fits(params, total, used):',
        '    free = total - used',
        '    out = []',
        '    for fmt, b in BYTES.items():',
        '        need = round(params * b / 1e9 * 1.2, 1)',
        '        ok = need <= free',
        '        print(fmt, need, "GB", "fits" if ok else "no")',
        '        if ok: out.append(fmt)',
        '    return out',
        '',
        'print(fits(7e9, 16, 6))',
        '# fp16 16.8 no · int8 8.4 fits · int4 4.2 fits'
      ].join('\n'),
      lang: 'python'
    }
  },

  'small-vs-large': {
    quiz: [
      { q: 'A task has a 90% bar. The small model scores 94% and the large 96%. Which should you use?', o: ['The small model: it is the smallest that passes', 'The large model: it scores higher', 'Both, and average them', 'Neither until both reach 99%'], a: 0,
        why: 'Pick the smallest model that passes the bar. The extra 2 points do not change the business result but cost many times more.' },
      { q: 'With example prices of $0.10 and $4.00 per 1,000 requests, what do 70,000 small and 12,000 large requests cost?', o: ['$7', '$48', '$55', '$328'], a: 2,
        why: '70 × $0.10 = $7 and 12 × $4.00 = $48, so $55 in total, against $328 if everything went to the large model.' },
      { q: 'The small model scores 91% where the bar is 95%. What is a sensible next step?', o: ['Give up on small models', 'Lower the bar to 91%', 'Switch to a different leaderboard', 'Try a better prompt, examples or an adapter fine-tune, then re-test on the same set'], a: 3,
        why: 'A near miss often closes with better prompts, a few examples or fine-tuning. Lowering the bar changes the business promise; re-test on the same set to compare fairly.' },
      { q: 'Your test set is 90% English. Why might that be a problem for a Japanese help desk?', o: ['It is not a problem', 'Small models are often weaker in Japanese, so the overall score can hide failures', 'English tests are always harder', 'Japanese cannot be scored automatically'], a: 1,
        why: 'Check each language and category on its own. An average dominated by English can pass while Japanese cases fail.' }
    ],
    tryit: {
      task: '<b>Right-size a workload.</b> Given tasks as (name, volume, bar, small score, large score), pick the smallest model that passes each bar and print the monthly cost of “all large” versus “right-sized” at $0.10 and $4.00 per 1,000 requests.',
      hint: 'pick = "small" if small ≥ bar, else "large" if large ≥ bar, else "neither". Cost = volume ÷ 1000 × price of the pick.',
      solution: [
        'TASKS = [("tag photos", 40_000, 85, 89, 95),',
        '         ("draft replies", 8_000, 90, 84, 93),',
        '         ("legal review", 500, 95, 70, 92)]',
        'PRICE = {"small": 0.10, "large": 4.00}',
        '',
        'def pick(bar, s, l):',
        '    if s >= bar: return "small"',
        '    if l >= bar: return "large"',
        '    return "neither"',
        '',
        'big = mix = 0',
        'for name, vol, bar, s, l in TASKS:',
        '    m = pick(bar, s, l)',
        '    print(name, m)',
        '    big += vol / 1000 * PRICE["large"]',
        '    if m != "neither":',
        '        mix += vol / 1000 * PRICE[m]',
        'print(big, mix)  # 194.0 36.0 (legal review: neither)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
