/* NLP track — "Go deeper" notes for every lesson (core scenes.js + advanced.js).
 * Format: { sceneId: { facts: [[label, value]], pitfalls: [], uses: [], interview: [{ q, a }] } } */
window.LL_DEEPER = {
  'text-preprocessing': {
    facts: [
      ['Typical pipeline', 'lowercase → strip punctuation → tokenize → drop stop-words → stem or lemmatize'],
      ['Stemming', 'Rule-based suffix stripping (Porter, 1980): fast, but can output non-words like <code>studi</code>'],
      ['Lemmatization', 'Dictionary lookup using part of speech: <code>studies</code> → <code>study</code>, <code>better</code> (adj) → <code>good</code>'],
      ['Transformers', 'Use subword tokenizers (BPE, WordPiece) on almost raw text; stemming and stop-word removal are usually skipped']
    ],
    pitfalls: [
      'Removing stop-words such as <code>not</code> or <code>no</code> can flip the meaning for sentiment tasks.',
      'Lowercasing loses information: <code>US</code> vs <code>us</code>, <code>Apple</code> vs <code>apple</code> matters for NER.',
      'WordNet’s lemmatizer assumes a noun unless told otherwise, so <code>lemmatize("running")</code> stays <code>running</code> without <code>pos="v"</code>.',
      'A blanket punctuation regex also breaks emails, URLs, prices and contractions like <code>don’t</code>.'
    ],
    uses: [
      'Search-engine analyzers (e.g. Elasticsearch / Lucene stemming) so “running” matches “run”.',
      'Classical pipelines: TF-IDF + linear classifiers, topic models, keyword extraction.',
      'Normalising noisy user text (tweets, chat logs) before counting or matching.'
    ],
    interview: [
      { q: 'Stemming vs lemmatization?', a: 'Stemming chops suffixes by fixed rules and is fast but crude; lemmatization uses a vocabulary and part of speech to return a real dictionary word, at a higher cost.' },
      { q: 'Should you remove stop-words before fine-tuning BERT?', a: 'Usually no: the model was pre-trained on full text, uses function words for syntax and negation, and its own tokenizer must see the input in the same form.' },
      { q: 'How do modern models handle words never seen in training?', a: 'Subword tokenization (BPE, WordPiece, SentencePiece) splits rare words into known pieces, so there is no true out-of-vocabulary token.' }
    ]
  },

  'tf-idf': {
    facts: [
      ['Weight', '<code>tf × idf</code>: frequent in this doc, rare across the corpus = high weight'],
      ['scikit-learn idf', '<code>ln((1 + n) / (1 + df)) + 1</code> with the default <code>smooth_idf=True</code>'],
      ['Normalisation', '<code>TfidfVectorizer</code> L2-normalises rows by default (<code>norm="l2"</code>), so dot product = cosine similarity'],
      ['Storage', 'Output is a sparse matrix: most of the vocabulary is absent from any one document']
    ],
    pitfalls: [
      'Fitting the vectorizer on test data leaks vocabulary and idf statistics; fit on the training split only.',
      'Bag of words ignores order and meaning: “dog bites man” = “man bites dog”, and synonyms share nothing.',
      'Words unseen at fit time are silently dropped by <code>transform()</code>.',
      'Huge vocabularies: trim with <code>min_df</code>, <code>max_df</code> or <code>max_features</code>.'
    ],
    uses: [
      'Classic search ranking (BM25 is a refined tf-idf) and “more like this” document similarity.',
      'Strong, fast baselines for spam, topic and sentiment classification.',
      'Keyword extraction: the highest tf-idf terms of a document summarise it.'
    ],
    interview: [
      { q: 'Why multiply by idf at all?', a: 'Words that appear in every document (<code>the</code>) cannot distinguish documents, so idf shrinks their weight and boosts rare, informative terms.' },
      { q: 'Why L2-normalise the tf-idf vectors?', a: 'So long documents do not dominate just by having more words; with unit vectors, the dot product equals cosine similarity.' },
      { q: 'TF-IDF vs dense embeddings?', a: 'TF-IDF is sparse, interpretable and exact-match only; embeddings are dense and capture synonyms and context but need a trained model.' }
    ]
  },

  'n-grams': {
    facts: [
      ['Markov assumption', 'A bigram model uses <code>P(w<sub>i</sub> | w<sub>i−1</sub>)</code> instead of the whole history'],
      ['Estimate', 'Maximum likelihood: <code>count(w1, w2) / count(w1)</code>'],
      ['Add-one smoothing', '<code>(count + 1) / (count(w1) + V)</code>: no probability is ever zero'],
      ['Evaluation', 'Perplexity = <code>exp(mean negative log-likelihood)</code> on held-out text; lower is better']
    ],
    pitfalls: [
      'Any unseen n-gram gets probability 0, making a whole sentence impossible without smoothing.',
      'Sparsity explodes with n: most 5-grams never occur even in huge corpora.',
      'Laplace smoothing steals too much mass from seen events; Kneser-Ney works far better in practice.',
      'Multiplying many small probabilities underflows; sum log-probabilities instead.'
    ],
    uses: [
      'Phone keyboard suggestions and autocomplete (historically).',
      'Language-model rescoring in speech recognition and OCR (e.g. KenLM).',
      'Spelling correction and n-gram features for text classifiers.'
    ],
    interview: [
      { q: 'What is perplexity?', a: 'The exponential of the average negative log-probability per token on held-out text; roughly, how many equally likely next words the model is choosing between.' },
      { q: 'Why not just use a large n?', a: 'Counts become extremely sparse, so most contexts are unseen; you need back-off or interpolation with lower-order models.' }
    ]
  },

  'sentiment-analysis': {
    facts: [
      ['Model', 'Logistic regression: <code>p = σ(w · x + b)</code>, one learned weight per word or n-gram'],
      ['Interpretable', 'Positive weights push towards “positive”, negative weights towards “negative”'],
      ['Bigrams', '<code>ngram_range=(1, 2)</code> lets <code>"not bad"</code> get its own weight'],
      ['State of the art', 'Fine-tuned transformers (e.g. RoBERTa) on benchmarks like SST-2']
    ],
    pitfalls: [
      'Negation, sarcasm and contrast (“good actors, terrible plot”) defeat bag-of-words models.',
      'Domain shift: “unpredictable” is praise for a film plot but a complaint about a car’s steering.',
      'With imbalanced classes accuracy misleads; report precision, recall and F1.',
      'The 0.5 threshold is arbitrary; tune it for the cost of each error type.'
    ],
    uses: [
      'Monitoring product reviews and app-store ratings.',
      'Brand and campaign tracking on social media.',
      'Routing angry support tickets to humans first.'
    ],
    interview: [
      { q: 'Why start with TF-IDF + logistic regression?', a: 'It trains in seconds, is hard to beat on small data, and its weights explain each prediction, which makes it a solid baseline before a transformer.' },
      { q: 'How would you handle negation?', a: 'Add bigrams or negation-scope features (e.g. marking words after “not”), or use a contextual model that reads word order.' }
    ]
  },

  'ner': {
    facts: [
      ['Task', 'Sequence labelling: one tag per token, then group tags into spans'],
      ['BIO scheme', '<b>B</b> begins an entity, <b>I</b> continues it, <b>O</b> is outside any entity'],
      ['spaCy labels', '<code>PERSON</code>, <code>ORG</code>, <code>GPE</code> (countries, cities), <code>DATE</code>, <code>MONEY</code> …'],
      ['Metric', 'Entity-level precision / recall / F1: a span counts only if boundaries and type match exactly']
    ],
    pitfalls: [
      'With subword tokenizers, labels must be aligned to word pieces (commonly only the first piece is scored).',
      'Taggers can output invalid sequences such as <code>O I-PER</code>; a CRF layer or decoding constraints prevent it.',
      'Flat BIO cannot express nested entities (“Bank of <i>America</i>”).',
      'Off-the-shelf models miss domain entities (drugs, genes, product codes) without fine-tuning.'
    ],
    uses: [
      'Résumé and invoice parsing, contract analysis.',
      'Redacting personal data (PII) before storing or sharing text.',
      'Building knowledge graphs and tagging news articles for search.'
    ],
    interview: [
      { q: 'Why do we need both B and I tags?', a: 'Without B you cannot separate two adjacent entities of the same type, e.g. two consecutive person names.' },
      { q: 'How is NER usually done with BERT?', a: 'As token classification: a linear layer over each token’s final hidden state predicts its BIO tag, with labels aligned to subword tokens.' }
    ]
  },

  'seq2seq': {
    facts: [
      ['Architecture', 'Encoder RNN reads the source; decoder RNN generates the target one token at a time'],
      ['Autoregressive', 'Each predicted token is fed back as the next decoder input until <code>&lt;eos&gt;</code>'],
      ['Teacher forcing', 'During training the decoder is fed the <b>true</b> previous token, not its own guess'],
      ['Attention', 'Bahdanau et al. (2014) let each decoder step weight all encoder states, removing the single-vector bottleneck']
    ],
    pitfalls: [
      'One fixed-size context vector struggles with long sentences; quality drops sharply without attention.',
      'Exposure bias: trained on gold prefixes, tested on its own (possibly wrong) ones.',
      'Greedy decoding can miss better translations; beam search usually helps.',
      'Always cap the output length: a model that never emits <code>&lt;eos&gt;</code> loops forever.'
    ],
    uses: [
      'Neural machine translation (e.g. Google’s 2016 GNMT used LSTM seq2seq with attention).',
      'Summarisation, dialogue and grammar correction.',
      'Speech recognition (listen-attend-spell style models).'
    ],
    interview: [
      { q: 'What is teacher forcing and its downside?', a: 'Feeding the ground-truth previous token during training speeds convergence, but creates exposure bias because at inference the model consumes its own predictions.' },
      { q: 'What problem does attention solve?', a: 'It replaces the single fixed context vector with a weighted mix of all encoder states chosen per decoder step, so long inputs are not squeezed into one vector.' }
    ]
  },

  'beam-search': {
    facts: [
      ['Score', 'Sum of log-probabilities = log of the sequence probability; logs avoid numeric underflow'],
      ['Width k', 'Keep the k best partial sequences each step; <code>k = 1</code> is greedy decoding'],
      ['Cost', 'Each step scores k × V candidates and keeps k, so roughly k times the work of greedy'],
      ['Length penalty', 'Hugging Face divides the score by <code>length ** length_penalty</code> (default 1.0) to compare beams of different lengths'],
      ['Not exact', 'Still a heuristic: the most probable sequence can be pruned early']
    ],
    pitfalls: [
      'Every extra token adds a negative log-prob, so raw scores favour short outputs; use length normalisation.',
      'Very wide beams often produce bland, generic or repetitive text (the “beam search curse”).',
      'For open-ended generation (stories, chat) sampling (top-p, temperature) usually reads better than beam search.',
      'Beams tend to be near-duplicates; diverse beam search (<code>num_beam_groups</code>) spreads them out.'
    ],
    uses: [
      'Machine translation and summarisation (beam widths of about 4–5 are common).',
      'Speech recognition decoders combining acoustic and language model scores.',
      'Constrained decoding, e.g. forcing certain words or valid structured output.'
    ],
    interview: [
      { q: 'Why not search all sequences exactly?', a: 'There are V<sup>T</sup> sequences of length T; with V ≈ 50,000 that is impossible, so beam search keeps only the k best prefixes each step.' },
      { q: 'Why does greedy decoding fail in this lesson?', a: 'It commits to the locally best word (“nice”, 0.5) even though a slightly worse first word (“dog”, 0.4) leads to a much likelier continuation (0.32 vs 0.20 overall).' },
      { q: 'When would you prefer sampling over beam search?', a: 'For creative or conversational text where diversity matters; beam search suits tasks with one roughly correct output, like translation.' }
    ]
  },

  'bert-mlm': {
    facts: [
      ['BERT-base', '12 layers, hidden size 768, 12 attention heads, ~110M parameters (BERT-large: 24 / 1024 / 16, ~340M)'],
      ['Pre-training', 'Masked LM + next-sentence prediction on BooksCorpus and English Wikipedia (Devlin et al., 2018)'],
      ['Masking', '15% of tokens chosen; of those 80% → <code>[MASK]</code>, 10% → random token, 10% unchanged'],
      ['Special tokens', '<code>[CLS]</code> starts every input (its vector feeds classifiers); <code>[SEP]</code> ends / separates segments'],
      ['Limits', 'WordPiece vocabulary of 30,522 tokens (uncased); at most 512 tokens per input']
    ],
    pitfalls: [
      '<code>[MASK]</code> never appears at fine-tuning time; the 80/10/10 rule reduces this pre-train / fine-tune mismatch.',
      'BERT is an encoder, not a text generator: it has no natural left-to-right decoding.',
      'Inputs over 512 tokens must be truncated or chunked.',
      'Use the tokenizer that matches the checkpoint (cased vs uncased, same vocabulary).'
    ],
    uses: [
      'Text classification, NER and extractive question answering (SQuAD) after fine-tuning.',
      'Search: Google began using BERT to understand queries in 2019.',
      'Sentence embeddings for semantic search (Sentence-BERT).'
    ],
    interview: [
      { q: 'Why masked LM instead of next-word prediction?', a: 'Predicting the next word only allows left context; masking lets every layer attend to both sides without the model trivially seeing the answer.' },
      { q: 'Why not replace every chosen token with [MASK]?', a: 'The model would only learn good representations at [MASK] positions, which never occur downstream; random and unchanged tokens force it to model every token.' },
      { q: 'How does BERT do sentence classification?', a: 'The final hidden state of <code>[CLS]</code> (in Hugging Face, passed through a pooler) feeds a small linear layer, and the whole network is fine-tuned on labelled data.' }
    ]
  },

  'topic-modeling': {
    facts: [
      ['Model', 'Latent Dirichlet Allocation (Blei, Ng &amp; Jordan, 2003): a generative, unsupervised model'],
      ['Generative story', 'Each doc draws a topic mix θ ~ Dir(α); each word draws a topic z ~ θ, then a word from that topic’s φ<sub>z</sub>'],
      ['Outputs', '<code>fit_transform</code> → doc × topic θ (rows sum to 1); <code>components_</code> → topic × word weights'],
      ['scikit-learn', 'Variational Bayes; priors <code>doc_topic_prior</code> and <code>topic_word_prior</code> default to <code>1 / n_components</code>'],
      ['Input', 'Raw word counts (<code>CountVectorizer</code>), not TF-IDF']
    ],
    pitfalls: [
      'Choosing K is up to you; check topic coherence and inspect topics by hand.',
      'Without stop-word removal and <code>min_df</code> / <code>max_df</code>, topics fill with filler words.',
      'Very short texts (tweets, titles) have too few words per document for stable mixtures.',
      'Topics change with <code>random_state</code>; fix the seed and check stability.'
    ],
    uses: [
      'Exploring large archives: news, research papers, legal discovery.',
      'Finding themes in customer feedback and survey answers.',
      'Topic mixtures as features for search, recommendation or classification.'
    ],
    interview: [
      { q: 'How does LDA differ from k-means clustering of documents?', a: 'k-means gives each document exactly one cluster; LDA gives mixed membership, a probability distribution over topics per document.' },
      { q: 'What does a small α (doc_topic_prior) do?', a: 'It favours sparse mixtures, so each document is dominated by only a few topics.' },
      { q: 'How do you pick the number of topics?', a: 'Compare candidates using topic coherence (e.g. C_v, UMass) or held-out perplexity, then confirm the topics are interpretable to people.' }
    ]
  }
};
