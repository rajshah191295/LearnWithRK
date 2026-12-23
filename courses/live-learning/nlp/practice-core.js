/* NLP track — "Check yourself" quizzes and "Try it" tasks for the core (Foundations) lessons in scenes.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'text-preprocessing': {
    quiz: [
      { q: 'Why does the pipeline call <code>s.lower()</code> first?', o: ['To remove punctuation', 'So “Cats”, “cats” and “CATS” count as the same word', 'To split the text into tokens', 'To find the dictionary form of each word'], a: 1,
        why: 'Lowercasing merges case variants into one token. It can also lose information, such as “US” vs “us”.' },
      { q: 'PorterStemmer turns “studies” into what?', o: ['study', 'studies', 'stud', 'studi'], a: 3,
        why: 'Stemming chops suffixes by fixed rules, so it can produce non-words like “studi”. The lemmatizer gives “study”.' },
      { q: 'Why does the code pass <code>pos="v"</code> to the WordNet lemmatizer?', o: ['Without it the lemmatizer treats words as nouns, so “running” would stay “running”', 'It makes the lemmatizer faster', 'It removes stop-words', 'It keeps the punctuation'], a: 0,
        why: 'Lemmatization depends on the part of speech. As a verb, “running” → “run”; as a noun it is left alone.' },
      { q: 'For a sentiment model, which stop-word removal is risky?', o: ['Removing “the”', 'Removing “a”', 'Removing “not”', 'Removing “of”'], a: 2,
        why: 'Many stop-word lists include “not” and “no”. Dropping them turns “not good” into “good” and flips the meaning.' }
    ],
    tryit: {
      task: 'Write <code>clean(s)</code> without NLTK: lowercase, remove punctuation with a regex, split on spaces and drop the stop-words <code>{"the", "were", "she", "a", "is"}</code>. Run it on <code>"The Cats were RUNNING, she studies NLP!!"</code>, then try <code>"This film is NOT good."</code> and see why removing “not” would be a bad idea.',
      hint: '<code>re.sub(r"[^\\w\\s]", "", s)</code> removes every character that is not a letter, digit, underscore or space. Then use a list comprehension with <code>not in stop</code>.',
      solution: [
        'import re',
        '',
        'STOP = {"the", "were", "she", "a", "is"}',
        '',
        'def clean(s):',
        '    s = s.lower()',
        '    s = re.sub(r"[^\\w\\s]", "", s)',
        '    return [t for t in s.split() if t not in STOP]',
        '',
        'print(clean("The Cats were RUNNING, she studies NLP!!"))',
        "# ['cats', 'running', 'studies', 'nlp']",
        'print(clean("This film is NOT good."))',
        "# ['this', 'film', 'not', 'good']  keep 'not'!"
      ].join('\n'),
      lang: 'python'
    }
  },

  'tf-idf': {
    quiz: [
      { q: 'The vocabulary is <code>[cat, dog, ran, sat, the]</code>. What is the bag-of-words row for “the dog sat”?', o: ['[1, 1, 0, 1, 0]', '[0, 1, 1, 0, 1]', '[0, 1, 0, 1, 1]', '[1, 0, 0, 1, 1]'], a: 2,
        why: 'One count per vocabulary word in order: cat 0, dog 1, ran 0, sat 1, the 1. Word order in the sentence is lost.' },
      { q: 'With n = 3 documents and the lesson’s formula idf = ln((1 + n) / (1 + df)) + 1, what is the idf of “the” (in all 3)?', o: ['1.00', '0.00', '1.29', '1.69'], a: 0,
        why: 'ln(4/4) + 1 = 0 + 1 = 1.00, the lowest possible value. The +1 keeps common words from vanishing completely.' },
      { q: 'Which word gets the highest TF-IDF weight in “the dog sat”?', o: ['the', 'sat', 'They are all equal', 'dog'], a: 3,
        why: '“dog” appears in only one document (df = 1), so its idf is 1.69, higher than “sat” (1.29) and “the” (1.00).' },
      { q: 'What does TF-IDF still miss?', o: ['How often a word appears in a document', 'Word order and meaning: “dog bites man” and “man bites dog” get the same vector', 'Which words are rare', 'Documents of different lengths'], a: 1,
        why: 'TF-IDF is still a bag of words. It weights words well but ignores order, synonyms and context.' }
    ],
    tryit: {
      task: 'Compute TF-IDF by hand (no scikit-learn) for the lesson’s three documents with the formula <code>idf = ln((1 + n) / (1 + df)) + 1</code>. Print the idf of every vocabulary word and the weights for “the dog sat”.',
      hint: 'Build the sorted vocabulary first. df = how many documents contain the word. Weight = count in the document × idf.',
      solution: [
        'import math',
        '',
        'docs = ["the cat sat", "the dog sat", "the cat ran"]',
        'toks = [d.split() for d in docs]',
        'vocab = sorted({w for t in toks for w in t})',
        'n = len(docs)',
        'idf = {}',
        'for w in vocab:',
        '    df = sum(w in t for t in toks)',
        '    idf[w] = math.log((1 + n) / (1 + df)) + 1',
        '',
        'print({w: round(v, 2) for w, v in idf.items()})',
        "# {'cat': 1.29, 'dog': 1.69, 'ran': 1.69,",
        "#  'sat': 1.29, 'the': 1.0}",
        'row = [toks[1].count(w) * idf[w] for w in vocab]',
        'print([round(x, 2) for x in row])',
        '# [0.0, 1.69, 0.0, 1.29, 1.0]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'n-grams': {
    quiz: [
      { q: 'In the corpus, “the” appears 4 times and “the cat” appears 2 times. What is P(cat | the)?', o: ['0.50', '0.25', '0.17', '2.00'], a: 0,
        why: 'P(w2 | w1) = count(w1 w2) / count(w1) = 2 / 4 = 0.50.' },
      { q: 'Why does an unsmoothed bigram model give the sentence “… dog sat …” a probability of 0?', o: ['“dog” is not in the vocabulary', '“sat” is a stop-word', 'The pair “dog sat” never appears in training, and one zero factor makes the whole product zero', 'Bigram models cannot score sentences'], a: 2,
        why: 'Sentence probability is a product of bigram probabilities, so one unseen pair zeroes everything. This is the sparsity problem.' },
      { q: 'With add-one smoothing and V = 8, what is P(sat | dog) if “dog” appears once and “dog sat” never?', o: ['0', '1/9', '1/8', '2/9'], a: 1,
        why: '(0 + 1) / (1 + 8) = 1/9 ≈ 0.11. Every pair gets a small share of probability.' },
      { q: 'In <code>next_word</code>, why is <code>random.choices(opts, ws)</code> used instead of always taking the most likely word?', o: ['It is faster', 'It removes unseen bigrams', 'It makes the output always grammatical', 'Sampling by weight gives varied text; always taking the top word repeats the same loop'], a: 3,
        why: 'Greedy choice from “the” would always pick “cat”, producing the same sentence every time. Weighted sampling follows the learned odds.' }
    ],
    tryit: {
      task: 'Build the lesson’s bigram model on <code>"the cat sat on the mat the cat ran to the dog"</code>. Print every P(next | "the"), then write <code>sentence_p(words)</code> that multiplies the bigram probabilities, with and without add-one smoothing, for <code>"the dog sat"</code>.',
      hint: 'Use <code>Counter(zip(toks, toks[1:]))</code> for bigrams and <code>Counter(toks)</code> for unigrams. Smoothed: (count + 1) / (count(w1) + V).',
      solution: [
        'from collections import Counter',
        '',
        'toks = ("the cat sat on the mat "',
        '        "the cat ran to the dog").split()',
        'bi = Counter(zip(toks, toks[1:]))',
        'uni = Counter(toks)',
        'V = len(uni)                       # 8',
        '',
        'for (a, b), c in bi.items():',
        '    if a == "the":',
        '        print(b, c / uni["the"])   # cat .5, mat .25, dog .25',
        '',
        'def sentence_p(words, smooth=False):',
        '    p = 1.0',
        '    for w1, w2 in zip(words, words[1:]):',
        '        if smooth:',
        '            p *= (bi[w1, w2] + 1) / (uni[w1] + V)',
        '        else:',
        '            p *= bi[w1, w2] / uni[w1]',
        '    return p',
        '',
        's = "the dog sat".split()',
        'print(sentence_p(s))               # 0.0',
        'print(round(sentence_p(s, True), 4))  # 2/12 * 1/9 = 0.0185'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sentiment-analysis': {
    quiz: [
      { q: 'For “great film, I love it”, the weights are great +2.1, love +1.6 and the intercept −0.2. What is z?', o: ['3.7', '−3.5', '1.9', '3.5'], a: 3,
        why: 'z = 2.1 + 1.6 − 0.2 = 3.5. The other words have weights near 0.' },
      { q: 'What does the sigmoid 1 / (1 + e<sup>−z</sup>) do here?', o: ['It counts the words', 'It turns the score z into a probability between 0 and 1', 'It removes negative weights', 'It picks the most important word'], a: 1,
        why: 'z = 3.5 becomes 0.97 (positive) and z = −4.1 becomes 0.02 (negative). z = 0 maps to exactly 0.5.' },
      { q: 'Why did “not bad at all” come out <b>negative</b> with single words only?', o: ['“at” and “all” have big negative weights', 'The intercept is too large', 'Single words see “not” −0.4 and “bad” −1.8 but not the phrase, so z = −2.4', 'The sigmoid is broken for short texts'], a: 2,
        why: 'Single-word features cannot see that “not” flips “bad”. The bigram feature “not bad” (+3.1) fixes it: z = 0.7 → 0.67.' },
      { q: 'What does <code>ngram_range=(1, 2)</code> add to the features?', o: ['Pairs of neighbouring words (bigrams) as well as single words', 'Only two-letter words', 'Two copies of every word', 'Sentences of at most two words'], a: 0,
        why: 'It adds every bigram such as “not bad” as its own feature, so the model can learn a weight for the phrase.' }
    ],
    tryit: {
      task: 'Use the lesson’s learned weights to write <code>score(text)</code> by hand: sum the weights of the words (and the bigram “not bad”), add the intercept and apply the sigmoid. Score the three lesson reviews, then try <code>"not great"</code> and explain the result.',
      hint: 'Split into words, then also build bigrams with <code>zip(ws, ws[1:])</code>. Look each feature up in a dict with <code>.get(f, 0)</code>.',
      solution: [
        'import math',
        '',
        'W = {"great": 2.1, "love": 1.6, "boring": -1.5,',
        '     "terrible": -2.4, "bad": -1.8, "not": -0.4,',
        '     "not bad": 3.1}',
        'B = -0.2',
        '',
        'def score(text):',
        '    ws = text.lower().replace(",", "").split()',
        '    feats = ws + [a + " " + b for a, b in zip(ws, ws[1:])]',
        '    z = B + sum(W.get(f, 0) for f in feats)',
        '    return round(1 / (1 + math.exp(-z)), 2)',
        '',
        'print(score("great film, I love it"))    # 0.97',
        'print(score("terrible, boring plot"))    # 0.02',
        'print(score("not bad at all"))           # 0.67',
        'print(score("not great"))                # 0.82',
        '# "not great" was never learned as a bigram,',
        '# so the model still reads it as positive.'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ner': {
    quiz: [
      { q: 'In BIO tagging, what does the tag <b>I-PERSON</b> mean?', o: ['The token is a pronoun such as “I”', 'The token continues a PERSON entity that started on an earlier token', 'The token is not part of any entity', 'The token is an important person'], a: 1,
        why: 'B- begins an entity, I- is inside (continues) it, and O is outside any entity.' },
      { q: 'How are “May” and “2024” tagged in the lesson?', o: ['B-DATE, I-DATE', 'B-DATE, B-DATE', 'O, B-DATE', 'I-DATE, I-DATE'], a: 0,
        why: 'They form one date, so the first token begins it and the second continues it.' },
      { q: 'What does the spaCy label <b>GPE</b> stand for, as used for “Mumbai”?', o: ['General Personal Entity', 'Grammar Part of Expression', 'Global Price Estimate', 'Geo-political entity: a country, city or state'], a: 3,
        why: 'GPE covers places with a government: countries, cities and states. Other places like rivers use LOC.' },
      { q: 'What does <code>doc.ents</code> return?', o: ['Every token with its BIO tag', 'The sentence split into words', 'Whole entity spans with their labels, built from each B plus the I tags after it', 'Only the PERSON entities'], a: 2,
        why: 'The loop over tokens shows the raw BIO tags; <code>doc.ents</code> groups them into spans such as (“May 2024”, DATE).' }
    ],
    tryit: {
      task: 'Write <code>spans(tokens, tags)</code> that turns BIO tags into <code>(text, label)</code> pairs without spaCy. Test it on <code>["Mira", "Sato", "visited", "Kyoto", "in", "May", "2025"]</code> with tags <code>["B-PERSON", "I-PERSON", "O", "B-GPE", "O", "B-DATE", "I-DATE"]</code>.',
      hint: 'Walk the tokens. A <code>B-</code> tag starts a new span; an <code>I-</code> tag of the same label extends the current one; anything else closes it.',
      solution: [
        'def spans(tokens, tags):',
        '    out, cur, lab = [], [], None',
        '    for tok, tag in zip(tokens, tags):',
        '        if tag.startswith("I-") and lab == tag[2:]:',
        '            cur.append(tok)',
        '            continue',
        '        if cur:',
        '            out.append((" ".join(cur), lab))',
        '        cur, lab = [], None',
        '        if tag.startswith("B-"):',
        '            cur, lab = [tok], tag[2:]',
        '    if cur:',
        '        out.append((" ".join(cur), lab))',
        '    return out',
        '',
        'toks = ["Mira", "Sato", "visited", "Kyoto",',
        '        "in", "May", "2025"]',
        'tags = ["B-PERSON", "I-PERSON", "O", "B-GPE",',
        '        "O", "B-DATE", "I-DATE"]',
        'print(spans(toks, tags))',
        "# [('Mira Sato', 'PERSON'), ('Kyoto', 'GPE'),",
        "#  ('May 2025', 'DATE')]"
      ].join('\n'),
      lang: 'python'
    }
  },

  'seq2seq': {
    quiz: [
      { q: 'What is the <b>context</b> vector in this encoder–decoder?', o: ['The first word of the output', 'A list of every input token', 'The encoder’s last hidden state h: the whole sentence squeezed into one vector', 'The vocabulary of the target language'], a: 2,
        why: 'The encoder GRU reads one token at a time and passes h along; its final h becomes the decoder’s starting state.' },
      { q: 'What does the decoder use as its next input after predicting “je”?', o: ['The next English word', 'The context vector again, with no word', 'A random word', 'The word it just predicted, “je”'], a: 3,
        why: 'Each output is fed back as the next input (<code>out.append(y)</code> and the loop uses <code>y</code>), until it predicts &lt;eos&gt;.' },
      { q: 'Why does the loop stop after “étudiant”?', o: ['The decoder predicted the end token &lt;eos&gt;', 'The output reached 4 words, the input length', 'The context vector ran out', 'The GRU has only three steps'], a: 0,
        why: '<code>while y != "&lt;eos&gt;"</code> keeps going until the model itself predicts &lt;eos&gt;. Output length need not match input length (4 words → 3).' },
      { q: 'What problem does <b>attention</b> solve?', o: ['It makes the vocabulary smaller', 'One fixed context vector is a bottleneck for long sentences; attention lets each decoder step look at every encoder state', 'It removes the need for a decoder', 'It sorts the output words'], a: 1,
        why: 'Instead of relying only on the last h, each decoder step takes a weighted mix of h1..h4. This idea grew into the Transformer.' }
    ],
    tryit: {
      task: 'Simulate greedy decoding without a neural net. Given a table <code>NEXT</code> that maps the previous output word to the predicted next word, write <code>decode(table, max_len)</code> that starts from <code>"&lt;sos&gt;"</code>, feeds each prediction back in, and stops at <code>"&lt;eos&gt;"</code> or <code>max_len</code>. Then break the table so it loops and check that <code>max_len</code> saves you.',
      hint: 'Keep <code>y = "&lt;sos&gt;"</code> and an <code>out</code> list; loop <code>while y != "&lt;eos&gt;" and len(out) &lt; max_len</code>.',
      solution: [
        'NEXT = {"<sos>": "je", "je": "suis",',
        '        "suis": "étudiant", "étudiant": "<eos>"}',
        '',
        'def decode(table, max_len=10):',
        '    y, out = "<sos>", []',
        '    while y != "<eos>" and len(out) < max_len:',
        '        y = table[y]          # "predict" the next word',
        '        out.append(y)         # fed back as input',
        '    return out',
        '',
        'print(decode(NEXT))',
        "# ['je', 'suis', 'étudiant', '<eos>']",
        '',
        'LOOP = dict(NEXT, étudiant="je")',
        'print(decode(LOOP, max_len=6))',
        "# ['je', 'suis', 'étudiant', 'je', 'suis', 'étudiant']"
      ].join('\n'),
      lang: 'python'
    }
  }
});
