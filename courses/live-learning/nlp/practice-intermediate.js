/* NLP track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'subword-tokenization': {
    quiz: [
      { q: 'WordPiece splits <code>"tokenizers"</code> into <code>token ##izer ##s</code>. What does <code>##</code> mean?', o: ['The piece continues the word before it, with no space', 'The piece is unknown to the vocabulary', 'The piece was merged twice', 'The piece is a number'], a: 0,
        why: '<code>##</code> marks a piece that sits inside a word. Pieces without it start a new word, so the original text can be rebuilt.' },
      { q: 'How does WordPiece choose each piece when it tokenizes?', o: ['It replays merge rules in the order they were learned', 'It takes the longest piece from the current position that is in the vocabulary', 'It picks the split with the highest total log-probability', 'It splits at every vowel'], a: 1,
        why: 'WordPiece is greedy longest-match-first. Replaying merges is BPE; scoring whole splits is Unigram.' },
      { q: 'A Unigram tokenizer scores three splits: −9.5, −10.0 and −13.5. Which one does it keep?', o: ['−13.5, the most pieces', '−10.0, the middle one', '−9.5, the highest total log-probability', 'It picks one at random every time'], a: 2,
        why: 'Log-probabilities are negative; the value closest to 0 is the most probable split. (Random sampling is only used on purpose in training, as subword regularization.)' },
      { q: 'You raise the vocabulary from 30,522 to 250,002 pieces with hidden size 768. What changes?', o: ['Words split into more tokens', 'The model can no longer read rare words', 'Nothing: vocabulary size does not affect parameters', 'Sequences get shorter, but the embedding table grows from about 23M to about 192M numbers'], a: 3,
        why: 'Embedding parameters = vocabulary × hidden size. Bigger vocabularies give fewer tokens per word but cost memory, and rare pieces get fewer training examples.' }
    ],
    tryit: {
      task: 'Write <code>wordpiece(w, vocab)</code> (greedy longest match, <code>##</code> for pieces inside a word, <code>["[UNK]"]</code> if stuck). With <code>vocab = {"token", "##izer", "##s", "un", "##do"}</code>, tokenize <code>"tokenizers"</code>, <code>"undo"</code> and <code>"redo"</code>.',
      hint: 'Keep an index <code>i</code>. Try the longest slice <code>w[i:j]</code> first and shrink <code>j</code>; add <code>"##"</code> in front when <code>i &gt; 0</code>. If <code>j</code> reaches <code>i</code>, nothing matched.',
      solution: [
        'def wordpiece(w, vocab):',
        '    out, i = [], 0',
        '    while i < len(w):',
        '        j = len(w)',
        '        while j > i:',
        '            p = ("##" if i else "") + w[i:j]',
        '            if p in vocab:',
        '                break',
        '            j -= 1',
        '        if j == i:',
        '            return ["[UNK]"]',
        '        out.append(p)',
        '        i = j',
        '    return out',
        '',
        'vocab = {"token", "##izer", "##s", "un", "##do"}',
        'print(wordpiece("tokenizers", vocab))',
        "# ['token', '##izer', '##s']",
        'print(wordpiece("undo", vocab))  # [\'un\', \'##do\']',
        'print(wordpiece("redo", vocab))  # [\'[UNK]\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'text-classification': {
    quiz: [
      { q: 'In the lesson, billing has n = 7 words and the vocabulary has V = 18. What is P(“app” | billing) if “app” never appeared in billing tickets?', o: ['0', '1/7', '1/18', '1/25'], a: 3,
        why: 'Laplace smoothing: (0 + 1) / (7 + 18) = 1/25. Without the +1 it would be 0 and wipe out the class.' },
      { q: 'Why does the code add <code>math.log</code> values instead of multiplying probabilities?', o: ['Logs make the classifier more accurate', 'Logs remove the need for smoothing', 'Multiplying many small numbers underflows to 0.0; adding logs keeps the same ranking safely', 'Python cannot multiply fractions'], a: 2,
        why: 'log(a × b) = log a + log b, and log is increasing, so the class with the biggest sum is the class with the biggest product.' },
      { q: 'What does “naive” mean in Naive Bayes?', o: ['It ignores the class prior', 'It treats words as independent of each other once the class is known', 'It only works with two classes', 'It never uses smoothing'], a: 1,
        why: 'The model multiplies P(word | class) for each word as if the words did not affect each other. Wrong in reality, but often good enough to rank classes.' },
      { q: 'The scores are billing −9.37, bug −10.18, login −10.76. Which class is predicted?', o: ['billing', 'bug', 'login', 'None: all scores are negative'], a: 0,
        why: 'Log-probabilities are always negative; the largest (closest to 0) wins. Turned back into probabilities, billing has 59%.' }
    ],
    tryit: {
      task: 'Train the lesson’s Naive Bayes on the six tickets and classify <code>"payment crash"</code> and <code>"wrong password"</code>. Then add the training ticket <code>("refund failed", "billing")</code> and check whether the prior and the scores change.',
      hint: 'Count words per class with <code>Counter</code>. The prior is tickets in the class ÷ all tickets. Score = log(prior) + Σ log((count + 1) / (n + V)).',
      solution: [
        'import math',
        'from collections import Counter',
        '',
        'def train(data):',
        '    cnt = {c: Counter() for _, c in data}',
        '    docs = Counter(c for _, c in data)',
        '    for text, c in data:',
        '        cnt[c].update(text.split())',
        '    V = len(set().union(*cnt.values()))',
        '    return cnt, docs, V',
        '',
        'def predict(x, cnt, docs, V):',
        '    total = sum(docs.values())',
        '    def lp(c):',
        '        n = sum(cnt[c].values())',
        '        s = math.log(docs[c] / total)',
        '        for w in x.split():',
        '            s += math.log((cnt[c][w] + 1) / (n + V))',
        '        return s',
        '    return max(cnt, key=lp)',
        '',
        'data = [("refund my payment", "billing"),',
        '        ("charged twice for payment", "billing"),',
        '        ("app crash on save", "bug"),',
        '        ("crash when i upload", "bug"),',
        '        ("reset my password", "login"),',
        '        ("cannot login password wrong", "login")]',
        'm = train(data)',
        'print(predict("payment crash", *m))   # billing',
        'print(predict("wrong password", *m))  # login',
        '',
        'm2 = train(data + [("refund failed", "billing")])',
        'print(m2[1]["billing"], m2[2])  # 3 19'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sequence-labeling': {
    quiz: [
      { q: 'Greedy decoding gave <code>O I-ORG I-ORG O</code>. What is wrong with it?', o: ['Nothing, it is the best sequence', 'I-ORG follows O, so the entity has no beginning (B-ORG)', 'It has too many O tags', 'Two I-ORG tags can never be next to each other'], a: 1,
        why: 'In BIO, an I- tag must follow a B- or I- tag of the same type. Choosing each tag alone ignores that rule.' },
      { q: 'What does each Viterbi cell store?', o: ['The emission score only', 'The number of paths into it', 'The probability of the whole sentence', 'The best total score of any path that ends in this tag at this token, plus where it came from'], a: 3,
        why: 'Keeping only the best way into each cell (and a back-pointer) is what makes Viterbi fast and exact.' },
      { q: 'B-ORG at “Nimbus”: the best previous cell is O with 2.0, the transition O → B-ORG is 0.0 and the emission is 0.8. What is the cell score?', o: ['2.8', '0.8', '3.4', '1.8'], a: 0,
        why: 'Cell = previous best + transition + emission = 2.0 + 0.0 + 0.8 = 2.8.' },
      { q: 'With n tokens and k tags, how much work does Viterbi do?', o: ['kⁿ, one score per possible sequence', 'n + k', 'About n × k², each cell looks at every previous tag', 'n² × k'], a: 2,
        why: 'There are n × k cells and each checks k previous tags. Trying every sequence would be kⁿ: 81 here, but astronomically many for a long sentence.' }
    ],
    tryit: {
      task: 'Write <code>viterbi(E, T, start)</code> in plain Python (lists, no NumPy) that returns the best path and its score. Use the lesson’s numbers and check you get <code>[0, 1, 2, 0]</code> and <code>7.3</code>. Then set both O → I-ORG and B-ORG → I-ORG to 0: which path wins now, and is it valid?',
      hint: 'Keep <code>best</code> (one score per tag) and a list of back-pointer rows. For each tag k at token t, take the max over previous tags j of <code>best[j] + T[j][k] + E[t][k]</code>.',
      solution: [
        'def viterbi(E, T, start):',
        '    K = len(start)',
        '    best = [start[k] + E[0][k] for k in range(K)]',
        '    back = []',
        '    for t in range(1, len(E)):',
        '        row, bp = [], []',
        '        for k in range(K):',
        '            s = [best[j] + T[j][k] + E[t][k]',
        '                 for j in range(K)]',
        '            j = s.index(max(s))',
        '            row.append(s[j]); bp.append(j)',
        '        best = row; back.append(bp)',
        '    path = [best.index(max(best))]',
        '    for bp in reversed(back):',
        '        path.insert(0, bp[path[0]])',
        '    return path, round(max(best), 2)',
        '',
        'E = [[2.0, 0.1, 0.0], [0.9, 0.8, 1.0],',
        '     [0.2, 0.3, 1.5], [2.0, 0.0, 0.2]]',
        'T = [[0.5, 0.0, -9], [0.0, -0.5, 1.0],',
        '     [0.0, -0.5, 0.5]]',
        'print(viterbi(E, T, [0, 0, -9]))',
        '# ([0, 1, 2, 0], 7.3)',
        '',
        'T[0][2] = T[1][2] = 0',
        'print(viterbi(E, T, [0, 0, -9]))',
        '# ([0, 2, 2, 0], 7.0): invalid O I I O again'
      ].join('\n'),
      lang: 'python'
    }
  },

  'nlp-metrics': {
    quiz: [
      { q: 'A tagger predicts 5 entities; 3 match the gold exactly. The gold has 4. What is the precision?', o: ['0.75', '0.67', '0.60', '0.80'], a: 2,
        why: 'Precision = TP / predicted = 3 / 5 = 0.60. Recall = TP / gold = 3 / 4 = 0.75.' },
      { q: 'The gold span is “Vela Corp” (ORG) and the model predicts “Vela” (ORG). How does exact-match entity F1 count it?', o: ['As one false positive and one false negative', 'As a true positive, because the type is right', 'As half a true positive', 'It is ignored'], a: 0,
        why: 'Exact match needs the same text and type. A boundary error is penalised twice: the wrong span is a FP and the missed gold span is a FN.' },
      { q: 'Why does BLEU clip n-gram counts?', o: ['To make BLEU faster', 'To ignore punctuation', 'So BLEU is always between 0.5 and 1', 'So an output like “the the the the” cannot score full unigram precision by repeating a common word'], a: 3,
        why: 'Each n-gram counts at most as many times as it appears in the reference: “the” twice, so 2/4, not 4/4.' },
      { q: 'The reference has 6 words and the output has 5. What does the brevity penalty do?', o: ['Nothing: it only applies to long outputs', 'It multiplies the score by exp(1 − 6/5) ≈ 0.82', 'It adds 0.2 to the score', 'It removes the last word of the reference'], a: 1,
        why: 'Precision alone would reward very short outputs, so BLEU multiplies by exp(1 − ref/out) when the output is shorter than the reference.' }
    ],
    tryit: {
      task: 'Write <code>prf(gold, pred)</code> for sets of <code>"TYPE:text"</code> strings, returning precision, recall and F1. Then write <code>bleu2(out, ref)</code> and score <code>"the cat sat on the mat"</code> and <code>"a cat is on the mat"</code> against the lesson’s reference <code>"the cat is on the mat"</code>.',
      hint: 'TP is <code>len(gold &amp; pred)</code>. For BLEU, count n-grams with <code>Counter</code>; <code>(c &amp; r)</code> keeps the minimum count of each n-gram, which is exactly clipping.',
      solution: [
        'import math',
        'from collections import Counter',
        '',
        'def prf(gold, pred):',
        '    tp = len(gold & pred)',
        '    p, r = tp / len(pred), tp / len(gold)',
        '    f1 = 2 * p * r / (p + r) if tp else 0.0',
        '    return round(p, 2), round(r, 2), round(f1, 2)',
        '',
        'def grams(t, n):',
        '    return Counter(zip(*(t[i:] for i in range(n))))',
        '',
        'def bleu2(out, ref):',
        '    ps = []',
        '    for n in (1, 2):',
        '        c, r = grams(out, n), grams(ref, n)',
        '        ps.append(sum((c & r).values()) / sum(c.values()))',
        '    bp = min(1, math.exp(1 - len(ref) / len(out)))',
        '    return round(bp * math.sqrt(ps[0] * ps[1]), 2)',
        '',
        'ref = "the cat is on the mat".split()',
        'print(bleu2("the cat sat on the mat".split(), ref))',
        '# 0.71: 5/6 unigrams, 3/5 bigrams, no penalty',
        'print(bleu2("a cat is on the mat".split(), ref))',
        '# 0.82: 5/6 unigrams, 4/5 bigrams'
      ].join('\n'),
      lang: 'python'
    }
  }
});
