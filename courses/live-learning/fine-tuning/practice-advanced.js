/* Fine-Tuning track — practice for the advanced lessons (quiz + try it). Builder B. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'qlora-memory': {
    quiz: [
      { q: 'Full fine-tuning with Adam in mixed precision needs about how many bytes per parameter (before activations)?', o: ['2', '4', '16', '64'], a: 2,
        why: 'Weight (2) + gradient (2) + fp32 master copy (4) + Adam’s two moments (8) = 16 bytes per parameter.' },
      { q: 'In LoRA, which parameters get gradients and optimizer states?', o: ['All of them', 'Only the small adapter matrices', 'Only the embedding layer', 'None — LoRA does not train'], a: 1,
        why: 'The base is frozen. Only the low-rank adapters are trained, so only they need gradients and Adam states.' },
      { q: 'What does QLoRA store in 4 bits?', o: ['The adapters', 'The gradients', 'The frozen base weights', 'The activations'], a: 2,
        why: 'The frozen base is quantised to 4 bits and de-quantised layer by layer. Adapters and their gradients stay in 16-bit.' },
      { q: 'Training runs out of memory only on long documents. What is the most likely cause?', o: ['The adapter rank', 'Activations, which grow with sequence length', 'The tokenizer', 'The learning rate'], a: 1,
        why: 'Activations saved for the backward pass grow with batch × sequence length. Gradient checkpointing or shorter sequences help.' }
    ],
    tryit: {
      task: 'Write <code>train_gb(params, base_bytes, adapters=0)</code> that returns training memory in GB: <code>params × base_bytes</code> + 16 bytes per adapter parameter + 4 GB of activations. Use 0 adapters and 16 base bytes for full fine-tuning. Print the result for a 3B model: full, LoRA (2 B base) and QLoRA (0.5 B base), both with 10M adapter parameters.',
      hint: 'Work in bytes and divide by <code>1e9</code> at the end. Full: 3e9 × 16 + 4e9. LoRA: 3e9 × 2 + 1e7 × 16 + 4e9.',
      solution: [
        'GB = 1e9',
        '',
        'def train_gb(params, base_bytes,',
        '             adapters=0):',
        '    b = params * base_bytes',
        '    b += adapters * 16 + 4 * GB',
        '    return round(b / GB, 1)',
        '',
        'P, A = 3e9, 10_000_000',
        'print(train_gb(P, 16))      # 52.0',
        'print(train_gb(P, 2, A))    # 10.2',
        'print(train_gb(P, 0.5, A))  # 5.7'
      ].join('\n'),
      lang: 'python'
    }
  },

  'eval-finetune': {
    quiz: [
      { q: 'What should a fine-tune be compared against?', o: ['The raw base model with no instructions', 'The base model with your best prompt (and RAG if you use it)', 'The training loss', 'Last year’s model'], a: 1,
        why: 'The fine-tune must beat the cheapest serious alternative: a well-prompted base model. The raw base makes any fine-tune look good.' },
      { q: '30 of 200 eval questions also appear in the training data. What do you do?', o: ['Nothing, they are only 15%', 'Score only the clean 170 and report that number', 'Add more of them', 'Train for fewer steps'], a: 1,
        why: 'Leaked items measure memory, not skill. Remove them (or report them apart) so the score shows real generalisation.' },
      { q: 'On the same items, the fine-tune wins 32 and loses 6. Why read the 6 losses?', o: ['They are noise', 'They show what the fine-tune broke', 'To delete them from the eval set', 'To raise the score'], a: 1,
        why: 'Losses are cases the base got right and the fine-tune now gets wrong — the clearest sign of a side effect.' },
      { q: 'A regression suite shows “safe refusals” dropped 14 points. What is the right call?', o: ['Ship: the task got better', 'Block the release; add general and safety data and re-train', 'Remove the safety tests', 'Raise MAX_DROP to 0.15'], a: 1,
        why: 'Losing safety behaviour is a blocking regression. Fix the training mix or settings and run the same gate again.' }
    ],
    tryit: {
      task: 'Given <code>train = ["Reset  PASSWORD", "track my parcel"]</code> and <code>evals = [("reset password", "acct"), ("refund please", "bill")]</code>, write <code>norm(t)</code> and keep only eval items whose normalised text is not in the training set. Print how many are clean.',
      hint: '<code>" ".join(t.lower().split())</code> lower-cases and collapses spaces. Build a set of normalised training texts first.',
      solution: [
        'def norm(t):',
        '    return " ".join(t.lower().split())',
        '',
        'train = ["Reset  PASSWORD",',
        '         "track my parcel"]',
        'evals = [("reset password", "acct"),',
        '         ("refund please", "bill")]',
        '',
        'seen = {norm(t) for t in train}',
        'clean = [(x, y) for x, y in evals',
        '         if norm(x) not in seen]',
        'print(len(clean), clean)',
        '# 1 [(\'refund please\', \'bill\')]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'synthetic-data': {
    quiz: [
      { q: 'Why remove near-duplicates from synthetic data?', o: ['They are too long', 'The teacher repeats itself; duplicates make the model over-learn a few patterns', 'They break JSON', 'They are always wrong'], a: 1,
        why: 'Teacher models often produce the same idea with small changes. Keeping all of them skews training toward a few patterns.' },
      { q: 'A second labelling pass gives a different label for an item. What is the safest action?', o: ['Keep the first label', 'Drop the item', 'Keep both copies', 'Change the label set'], a: 1,
        why: 'Disagreement means the text is unclear or the label is wrong. Dropping it is cheap when you have many candidates.' },
      { q: 'Where should synthetic examples never go?', o: ['The training set', 'The eval set', 'The review sample', 'The data log'], a: 1,
        why: 'A model graded on synthetic data is graded by its own teacher. Keep the eval set made of real examples.' },
      { q: '44% of the kept items have the label “billing”. What helps most?', o: ['Train longer', 'Cap labels and write more seeds for rare labels', 'Delete the rare labels', 'Lower the learning rate'], a: 1,
        why: 'Teachers drift to easy, common cases. Capping and adding seeds for rare labels gives a balanced training set.' }
    ],
    tryit: {
      task: 'Filter these candidates: keep a dict only if its label is in <code>{"bill", "ship"}</code>, it has 3–20 words, and its word-set key has not been seen before. Print the kept texts. <code>cands = [{"text": "where is my parcel", "label": "ship"}, {"text": "my parcel is where", "label": "ship"}, {"text": "refund", "label": "bill"}, {"text": "charged twice this month", "label": "bill"}, {"text": "hello there friend", "label": "chat"}]</code>',
      hint: 'Key: <code>" ".join(sorted(set(t.lower().split())))</code>. Check the label, then the length, then the key.',
      solution: [
        'LABELS = {"bill", "ship"}',
        '',
        'def key(t):',
        '    w = sorted(set(t.lower().split()))',
        '    return " ".join(w)',
        '',
        'keep, seen = [], set()',
        'for c in cands:',
        '    n = len(c["text"].split())',
        '    if c["label"] not in LABELS:',
        '        continue',
        '    if not 3 <= n <= 20:',
        '        continue',
        '    k = key(c["text"])',
        '    if k not in seen:',
        '        seen.add(k)',
        '        keep.append(c["text"])',
        'print(keep)',
        '# [\'where is my parcel\',',
        '#  \'charged twice this month\']'
      ].join('\n'),
      lang: 'python'
    }
  }
});
