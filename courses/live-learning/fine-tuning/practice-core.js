/* Fine-Tuning track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'when-finetune': {
    quiz: [
      { q: 'ShopCo’s prices change every week. Which tool fits “answer with current prices”?', o: ['Fine-tune on last week’s price list', 'RAG: fetch the price list at question time', 'A longer system prompt with no data', 'Raise the temperature'], a: 1,
        why: 'Facts that change belong outside the weights. RAG fetches the current list on every question; a fine-tune would keep old prices.' },
      { q: 'A good prompt already reaches 96% and the target is 90%. What next?', o: ['Fine-tune anyway', 'Collect 10,000 more examples', 'Ship the prompt — the cheapest tool that meets the target wins', 'Switch to RAG'], a: 2,
        why: 'If prompting meets the target, training adds cost and upkeep for no gain.' },
      { q: 'The “legal” task fails the prompt test but has only 60 examples. What does the rule say?', o: ['Fine-tune with 60 examples', 'Collect and check more data first', 'Use RAG', 'Give up'], a: 1,
        why: 'Too few examples make a weak, unstable fine-tune. Gather more clean examples (500 in the lesson’s rule) before training.' },
      { q: 'In the cost example, why is the fine-tuned option cheaper even at 2× the token price?', o: ['Training is free', 'It needs about 10× fewer prompt tokens per call', 'It makes fewer calls', 'Fine-tuned models never need hosting'], a: 1,
        why: '2,000 tokens at $0.50 per million vs 200 tokens at $1.00 per million: $300 vs $60 a month, plus $40 training once.' }
    ],
    tryit: {
      task: 'Extend <code>choose()</code> with a cost check. Add <code>calls</code> (per month) and return <code>"prompt (cost)"</code> when a fine-tune would not pay back its $40 training within the first month. Use 2,000 prompt tokens at $0.50/M vs 200 tokens at $1.00/M. Test with 300,000 and 10,000 calls.',
      hint: 'Monthly prompt cost: <code>calls * 2000 / 1e6 * 0.5</code>. Fine-tune: <code>calls * 200 / 1e6 * 1.0 + 40</code>. Only fine-tune if the second is smaller.',
      solution: [
        'def cost(calls, tokens, price, fixed=0):',
        '    return calls * tokens / 1e6 * price \\',
        '        + fixed',
        '',
        'def choose(fresh, acc, ex, calls,',
        '           target=0.90):',
        '    if fresh:',
        '        return "RAG"',
        '    if acc >= target:',
        '        return "prompt"',
        '    if ex < 500:',
        '        return "collect data first"',
        '    few = cost(calls, 2000, 0.50)',
        '    ft = cost(calls, 200, 1.00, fixed=40)',
        '    if ft >= few:',
        '        return "prompt (cost)"',
        '    return "fine-tune"',
        '',
        'print(choose(False, .71, 2400, 300_000))',
        '# fine-tune   (300.0 vs 100.0)',
        'print(choose(False, .71, 2400, 10_000))',
        '# prompt (cost)   (10.0 vs 42.0)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'training-data': {
    quiz: [
      { q: 'Why was row 2 (“where is my parcel? ”) dropped?', o: ['It had the wrong label', 'After strip + lower it matched row 0 — a duplicate', 'It was too short', 'It held an email address'], a: 1,
        why: 'The normalised key removes case and outer spaces, so both rows become “where is my parcel?”.' },
      { q: 'Why must de-duplication happen before the train/validation split?', o: ['It is faster', 'So no copy of a validation example sits in training — that would inflate scores', 'JSONL needs it', 'To balance the labels'], a: 1,
        why: 'If a twin of a validation row is trained on, the model has effectively seen the answer: a leak.' },
      { q: 'What does the regex <code>\\S+@\\S+</code> do here?', o: ['Finds labels', 'Finds email-like strings so they can be masked', 'Removes spaces', 'Splits the text into tokens'], a: 1,
        why: 'It matches non-space text around an @ and replaces it with <EMAIL>, so the model never sees the real address.' },
      { q: 'In the chat format, which message is the model trained to produce?', o: ['The system message', 'The user message', 'The assistant message', 'All of them equally'], a: 2,
        why: 'The assistant turn holds the ideal answer; the user turn is the input it learns to respond to.' }
    ],
    tryit: {
      task: 'Add a <b>label balance check</b> to the clean-up. After cleaning, count rows per label and print a warning for any label with fewer than 2 rows. Then write both <code>train.jsonl</code> and <code>val.jsonl</code> strings (one JSON object per line).',
      hint: 'Use <code>collections.Counter(label for _, label in rows)</code>. Build each file with <code>"\\n".join(json.dumps(to_chat(*r)) for r in part)</code>.',
      solution: [
        'import json, re',
        'from collections import Counter',
        'RAW = [("Where is my parcel?", "shipping"),',
        '       ("Refund for order 1182", "refund"),',
        '       ("where is my parcel? ", "shipping"),',
        '       ("Mail me: ana@x.test", "account"),',
        '       ("", "refund"),',
        '       ("Refund not received", "refund"),',
        '       ("Package is late", "shipping"),',
        '       ("Change my password", "account")]',
        'seen, rows = set(), []',
        'for t, label in RAW:',
        '    key = t.strip().lower()',
        '    if not key or key in seen:',
        '        continue',
        '    seen.add(key)',
        '    t = re.sub(r"\\S+@\\S+", "<EMAIL>", t)',
        '    rows.append((t.strip(), label))',
        '',
        'counts = Counter(lab for _, lab in rows)',
        'for lab, n in counts.items():',
        '    if n < 2:',
        '        print("WARNING: few rows for", lab)',
        'print(counts)  # shipping 2, refund 2, ...',
        '',
        'def to_chat(text, label):',
        '    return {"messages": [',
        '        {"role": "user", "content": text},',
        '        {"role": "assistant",',
        '         "content": label}]}',
        '',
        'val = rows[::3]',
        'train = [r for r in rows if r not in val]',
        'def jsonl(part):',
        '    return "\\n".join(json.dumps(to_chat(*r))',
        '                     for r in part)',
        'print(jsonl(train).count("\\n") + 1)  # 4',
        'print(jsonl(val).count("\\n") + 1)    # 2'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sft-loop': {
    quiz: [
      { q: 'What does the mask <code>[0,0,0,0,1,1,1]</code> do?', o: ['Hides the answer from the model', 'Counts only the answer tokens in the loss', 'Removes the prompt from the input', 'Picks the learning rate'], a: 1,
        why: 'The model still reads the prompt, but the loss — and so the gradient — comes only from the answer tokens.' },
      { q: 'Before training, the right token “ship” had p = 0.05. What is its −log p (about)?', o: ['0.05', '0.95', '2.95', '20'], a: 2,
        why: '−ln(0.05) ≈ 3.0. Low probability means a large loss for that token.' },
      { q: 'After 3 epochs, why are the prompt probabilities unchanged?', o: ['The learning rate was 0 for them', 'Their gradient was multiplied by mask 0', 'They were already perfect', 'The model forgot them'], a: 1,
        why: '<code>grad = -(1 - p) * mask</code>: for masked tokens the gradient is 0, so their scores never move.' },
      { q: 'Why is the end token part of the answer?', o: ['It makes the loss smaller', 'So the model learns where to stop writing', 'It is required by JSON', 'It hides the prompt'], a: 1,
        why: 'Without a learned end token, the model may keep generating after the label.' }
    ],
    tryit: {
      task: 'Run the same SFT loop <b>without</b> the mask (all 7 tokens count) and with the mask, for 3 epochs each. Print the answer-only loss for both runs and the probability of the first prompt token. What changes?',
      hint: 'Write <code>train(m)</code> that copies <code>z</code>, runs 3 updates with <code>grad = -(1 - sig(z)) * m</code>, and returns the final <code>z</code>. Measure with the answer mask every time.',
      solution: [
        'import numpy as np',
        'sig = lambda z: 1 / (1 + np.exp(-z))',
        'z0 = np.array([.4, -1., .2, -.5,',
        '               -2.9, -1.4, -.8])',
        'ans = np.array([0] * 4 + [1] * 3)',
        'every = np.ones(7)',
        '',
        'def loss(z, m):',
        '    nll = -np.log(sig(z))',
        '    return (nll * m).sum() / m.sum()',
        '',
        'def train(m, lr=2.0, epochs=3):',
        '    z = z0.copy()',
        '    for _ in range(epochs):',
        '        z = z + lr * (1 - sig(z)) * m',
        '    return z',
        '',
        'for name, m in (("masked", ans),',
        '                ("no mask", every)):',
        '    z = train(m)',
        '    print(name, round(loss(z, ans), 2),',
        '          round(sig(z[0]), 2))',
        '# masked 0.2 0.6   -> prompt untouched',
        '# no mask 0.2 0.88 -> prompt learned too'
      ].join('\n'),
      lang: 'python'
    }
  }
});
