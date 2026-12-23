/* NLP track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations (scenes.js), Intermediate (intermediate.js),
 * Advanced (advanced.js) and Real world (realworld.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Text basics',
      rows: [
        ['Pipeline', 'lowercase → strip punctuation → tokenize → drop stop-words → stem or lemmatize'],
        ['Stemming', 'Chops suffixes by rule: fast, but can give non-words (<code>studies</code> → <code>studi</code>)'],
        ['Lemmatization', 'Dictionary lookup with part of speech: <code>studies</code> → <code>study</code>'],
        ['Stop-words', 'Common words like “the” and “is”; keep <code>not</code> / <code>no</code> for sentiment'],
        ['Subword tokenizers', 'BPE, WordPiece and SentencePiece split rare words into known pieces, so nothing is out of vocabulary'],
        ['Transformers', 'Take almost raw text with their own tokenizer; skip stemming and stop-word removal']
      ]
    },
    {
      h: 'Representing text',
      rows: [
        ['Bag of words', 'One count per vocabulary word; word order is lost'],
        ['TF-IDF', '<code>tf × idf</code>; scikit-learn idf = <code>ln((1 + n) / (1 + df)) + 1</code>'],
        ['Sparse matrix', 'Most words are absent from any one document, so only non-zeros are stored'],
        ['Fit on train only', 'Fitting the vectorizer on test data leaks vocabulary and idf'],
        ['Embeddings', 'Dense vectors where direction means meaning; compare with cosine <code>a·b / (‖a‖ ‖b‖)</code>'],
        ['Multilingual embeddings', 'One space for many languages, so a Japanese query can find an English page']
      ]
    },
    {
      h: 'Language models & generation',
      rows: [
        ['Bigram model', '<code>P(w2 | w1) = count(w1, w2) / count(w1)</code>'],
        ['Add-one smoothing', '<code>(count + 1) / (count(w1) + V)</code>: no probability is zero'],
        ['Perplexity', '<code>exp(mean negative log-likelihood)</code> on held-out text; lower is better'],
        ['Seq2seq', 'Encoder reads the source, decoder writes the target one token at a time until <code>&lt;eos&gt;</code>'],
        ['Teacher forcing', 'In training the decoder gets the true previous token, not its own guess'],
        ['Beam search', 'Keep the k best partial sequences by summed log-probability; <code>k = 1</code> is greedy'],
        ['BERT (MLM)', 'Mask 15% of tokens (80% [MASK], 10% random, 10% same) and predict them from both sides']
      ]
    },
    {
      h: 'Classification & labelling',
      rows: [
        ['Logistic regression', '<code>p = σ(w · x + b)</code>; one readable weight per word or n-gram'],
        ['Naive Bayes', 'Pick the class with the highest <code>log P(class) + Σ log P(word | class)</code>, with Laplace smoothing'],
        ['Bigrams', '<code>ngram_range=(1, 2)</code> lets “not bad” get its own weight'],
        ['NER', 'One tag per token, grouped into spans: <code>PERSON</code>, <code>ORG</code>, <code>GPE</code>, <code>DATE</code> …'],
        ['BIO tags', '<b>B</b> begins an entity, <b>I</b> continues it, <b>O</b> is outside'],
        ['Viterbi', 'Dynamic programming that finds the best whole tag sequence, not the best tag per word'],
        ['Fine-tuning', 'A small Linear head on the [CLS] vector of a pre-trained encoder']
      ]
    },
    {
      h: 'Unsupervised',
      rows: [
        ['LDA', 'Each document is a mix of topics θ; each topic is a mix of words φ'],
        ['Input', 'Raw word counts, not TF-IDF; choose the number of topics K'],
        ['Outputs', '<code>fit_transform</code> → doc × topic (rows sum to 1); <code>components_</code> → topic × word'],
        ['Naming', 'Topics are numbered; a person reads the top words and names them']
      ]
    },
    {
      h: 'Measuring',
      rows: [
        ['Precision', 'Of the items you flagged, the share that were right: <code>TP / (TP + FP)</code>'],
        ['Recall', 'Of the items that exist, the share you found: <code>TP / (TP + FN)</code>'],
        ['F1', 'Harmonic mean <code>2PR / (P + R)</code>; for NER, a span counts only if type and boundaries match'],
        ['BLEU', 'n-gram overlap with reference translations, with a brevity penalty'],
        ['hit@k', 'Share of queries whose right document is in the top k results'],
        ['Read errors', 'Totals hide rule bugs: always read a sample of what the system got wrong']
      ]
    },
    {
      h: 'At work',
      rows: [
        ['Confidence threshold', 'Automate items above t, send the rest to people; pick t by total cost'],
        ['Cost of errors', 'Put a price on each mistake and each manual check, then minimise the sum'],
        ['Aspect sentiment', 'Score each part of a product (lid, delivery …), not just the star average'],
        ['Alert rules', 'Need a minimum count (e.g. 3 complaints) before raising an alert'],
        ['PII redaction', 'Regex for fixed formats + NER for names and places; tune for recall'],
        ['Typed placeholders', 'Replace with <code>[NAME]</code>, <code>[EMAIL]</code> so text stays useful'],
        ['Monitoring', 'Re-check on fresh labelled data: products, campaigns and slang change the text']
      ]
    }
  ],
  project: {
    title: 'Build a support-ticket triage tool',
    intro: 'Use the whole track in one small tool. It reads support tickets, routes the ones it is sure about, sends the rest to a person, and masks personal data before anything is saved. The starter code uses only the Python standard library, so it runs anywhere.',
    steps: [
      '<b>Collect tickets.</b> Write or gather 30–60 short tickets, each with a team label (billing, shipping, tech). Keep 10 aside as a test set and never train on them.',
      '<b>Preprocess.</b> Lower-case, strip punctuation and split into tokens. Keep negation words such as “not”.',
      '<b>Train a classifier.</b> Count words per team and score new tickets with Naive Bayes: log prior plus the sum of smoothed log word probabilities.',
      '<b>Get a confidence.</b> Turn the log scores into probabilities with a softmax, and use the top probability as the confidence.',
      '<b>Measure.</b> On the test set, print accuracy and the precision, recall and F1 of each team. Read every wrong ticket.',
      '<b>Pick a threshold.</b> For t in 0.5, 0.6, … 0.9, count automatic tickets and misroutes. Give each misroute 12 minutes and each human check 1 minute, and pick the cheapest t.',
      '<b>Redact.</b> Before saving, replace emails and phone numbers with <code>[EMAIL]</code> and <code>[PHONE]</code>. Check that nothing personal is left in the output file.',
      '<b>Report.</b> Print how many tickets went to each team automatically, how many went to the human queue, and the estimated staff minutes.'
    ],
    starter: [
      'import math, re',
      'from collections import Counter',
      '',
      'TRAIN = [("charged twice for my order",',
      '          "billing"),',
      '         ("parcel stuck at the depot",',
      '          "shipping"),',
      '         ("app crashes at checkout",',
      '          "tech")]  # TODO: 30+ tickets',
      'TEST = [("refund has not arrived",',
      '         "billing")]  # TODO: 10 tickets',
      'EMAIL = re.compile(r"[\\w.+-]+@[\\w-]+\\.\\w+")',
      'PHONE = re.compile(r"\\d{3}-\\d{4}-\\d{4}")',
      '',
      'def tokens(text):',
      '    return re.findall(r"[a-z]+",',
      '                      text.lower())',
      '',
      'def train(data):',
      '    words, docs = {}, Counter()',
      '    for text, team in data:',
      '        docs[team] += 1',
      '        c = words.setdefault(team,',
      '                             Counter())',
      '        c.update(tokens(text))',
      '    return words, docs',
      '',
      'def predict(model, text):',
      '    words, docs = model',
      '    vocab = set().union(*words.values())',
      '    logp = {}',
      '    for team, c in words.items():',
      '        lp = math.log(docs[team] /',
      '                      sum(docs.values()))',
      '        # TODO: add log((count + 1) /',
      '        #   (total + len(vocab))) per word',
      '        logp[team] = lp',
      '    # TODO: softmax -> (team, confidence)',
      '    best = max(logp, key=logp.get)',
      '    return best, 1.0',
      '',
      'def redact(text):',
      '    text = EMAIL.sub("[EMAIL]", text)',
      '    return PHONE.sub("[PHONE]", text)',
      '',
      'model = train(TRAIN)',
      'for text, team in TEST:',
      '    pred, conf = predict(model, text)',
      '    print(redact(text), pred, team, conf)',
      '# TODO: accuracy, per-team F1, threshold'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Class imbalance:</b> make one team rare (5% of tickets). Compare overall accuracy with that team’s recall, then try class weights or more examples.',
      '<b>Aspect report:</b> tag each billing ticket by aspect (refund, invoice, promo) with a keyword list and count complaints per aspect each week.',
      '<b>Name masking:</b> add a list of first names as a simple entity detector, label 20 tickets by hand and measure the recall of your redactor.',
      '<b>Drift check:</b> add 10 tickets about a new product. Watch how confidence and accuracy change, and decide when to retrain.'
    ]
  }
};
