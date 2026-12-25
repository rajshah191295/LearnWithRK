/* Search & Ranking track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js).
 * Numbers match the lessons. All products and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'inverted-index': {
    quiz: [
      { q: 'In the lesson’s index, the posting list for <b>running</b> is [d1, d2, d4]. What is its document frequency?', o: ['1', '2', '3', '4'], a: 2,
        why: 'Document frequency is the length of the posting list: running appears in 3 of the 4 titles.' },
      { q: 'Why is an AND query over two terms fast, even with millions of documents?', o: ['The engine caches every possible query', 'It walks two sorted posting lists and only touches documents that contain the terms', 'It reads every document but in parallel', 'It only searches the first 1,000 documents'], a: 1,
        why: 'Sorted posting lists can be intersected with two pointers. The work depends on the lists touched, not on the size of the collection.' },
      { q: 'd3 is “red rain jacket”. Why does the phrase query “red jacket” not match it?', o: ['d3 does not contain the word jacket', 'Phrase queries ignore positions', 'red is at position 0 and jacket at position 2, so they are not neighbours', 'The index has no entry for red'], a: 2,
        why: 'A phrase needs the second term at position p + 1 of the first. rain sits between them.' },
      { q: 'The OR query <b>red shoes</b> returns d1, d3 and d4. What does the inverted index alone not tell you?', o: ['Which documents contain red', 'Which documents contain shoes', 'How many documents matched', 'Which of the three should be shown first'], a: 3,
        why: 'Matching and ranking are separate steps. Ordering the matches needs a scoring function such as TF-IDF or BM25.' }
    ],
    tryit: {
      task: 'Build a tiny inverted index for these titles: <code>"wool socks"</code>, <code>"wool hat"</code>, <code>"cotton socks"</code>, <code>"wool cotton scarf"</code>. Print the posting list of every term, then the AND of <b>wool</b> and <b>socks</b>.',
      hint: 'Use a dict that maps each term to a list of doc ids. For AND, keep the ids that are in both lists (a set intersection is fine here).',
      solution: [
        'DOCS = {1: "wool socks", 2: "wool hat", 3: "cotton socks", 4: "wool cotton scarf"}',
        'index = {}',
        'for d, text in DOCS.items():',
        '    for term in text.split():',
        '        index.setdefault(term, []).append(d)',
        'for term, ids in sorted(index.items()):',
        '    print(term, ids)',
        '# cotton [3, 4]  hat [2]  scarf [4]  socks [1, 3]  wool [1, 2, 4]',
        'print(sorted(set(index["wool"]) & set(index["socks"])))   # [1]'
      ].join('\n'),
      lang: 'python'
    }
  },
  'tokenise-ja': {
    quiz: [
      { q: 'A shopper types <b>Ｒｕｎｎｉｎｇ</b> with full-width letters. Which step makes it match “running”?', o: ['Stemming', 'Unicode normalisation (NFKC) followed by lowercasing', 'Removing stop words', 'Character bigrams'], a: 1,
        why: 'NFKC folds full-width letters into normal ones; lowercasing then makes Running and running the same term.' },
      { q: 'What goes wrong if documents are stemmed at index time but queries are not?', o: ['Nothing, stemming only matters for documents', 'Queries like “running shoes” stop matching the stored terms run and shoe', 'The index becomes smaller', 'Japanese queries get faster'], a: 1,
        why: 'Index and query must go through the same analyser, or their terms never line up.' },
      { q: 'With character bigrams, the query 京都 (Kyoto) matches 東京都の古着屋. Why?', o: ['The bigram 京都 appears inside 東京都', 'The analyser translated the text', '京都 is a stop word', 'Bigrams ignore the query'], a: 0,
        why: 'Bigrams cut across word boundaries: 東京都 yields 東京 and 京都. That is a false match.' },
      { q: 'Which setup do many Japanese search systems use to balance recall and precision?', o: ['Bigrams only', 'A dictionary-based analyser only', 'Both a word field and a bigram field, with the word field weighted higher', 'No analysis at all'], a: 2,
        why: 'The word field gives precise matches, the bigram field catches parts of compounds and unknown words; weighting favours precision.' }
    ],
    tryit: {
      task: 'Write <code>analyse(text)</code> that applies NFKC, lowercases, and splits on anything that is not a letter or digit. Check that <code>"ＴＲＡＩＬ Shoes!"</code> and <code>"trail shoes"</code> give the same tokens. Then print the character bigrams of <code>"古着屋"</code>.',
      hint: 'unicodedata.normalize("NFKC", s), then .lower(), then re.findall(r"[a-z0-9]+", s). Bigrams: s[i:i+2] for i in range(len(s) - 1).',
      solution: [
        'import re, unicodedata',
        'def analyse(text):',
        '    text = unicodedata.normalize("NFKC", text).lower()',
        '    return re.findall(r"[a-z0-9]+", text)',
        'print(analyse("ＴＲＡＩＬ Shoes!"))   # [\'trail\', \'shoes\']',
        'print(analyse("trail shoes") == analyse("ＴＲＡＩＬ Shoes!"))   # True',
        's = "古着屋"',
        'print([s[i:i + 2] for i in range(len(s) - 1)])   # [\'古着\', \'着屋\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'tf-idf': {
    quiz: [
      { q: 'With 5 titles, <b>red</b> appears in 2. What is its idf with idf = ln(N / df)?', o: ['ln(2/5) ≈ −0.916', 'ln(5/2) ≈ 0.916', '5 ÷ 2 = 2.5', '2 ÷ 5 = 0.4'], a: 1,
        why: 'idf = ln(5 / 2) = ln 2.5 ≈ 0.916. Rarer words get bigger weights.' },
      { q: 'A word appears in every document of the collection. What is its idf?', o: ['0', '1', 'It is undefined', 'Very large'], a: 0,
        why: 'ln(N / N) = ln 1 = 0. A word in every document cannot tell them apart.' },
      { q: 'Why did “shoes shoes shoes sale” beat “red running shoes” for the query red shoes?', o: ['It is the newest document', 'Raw tf grows without limit, so three copies of shoes outweigh one red plus one shoes', 'It is the shortest title', 'shoes has the highest idf'], a: 1,
        why: '3 × 0.511 = 1.532 > 0.916 + 0.511 = 1.427. Repetition buys rank: keyword stuffing.' },
      { q: 'Which two fixes does BM25 add to TF-IDF?', o: ['Synonyms and spelling correction', 'Saturating term frequency and normalising by document length', 'Click data and popularity', 'Stemming and stop words'], a: 1,
        why: 'k1 makes repeats count less and less; b scales the score by how long the document is compared with the average.' }
    ],
    tryit: {
      task: 'Compute TF-IDF scores for the query <b>wool socks</b> over <code>"wool socks"</code>, <code>"wool hat"</code>, <code>"cotton socks"</code>, <code>"socks socks socks"</code>. Which title wins, and why is that a problem?',
      hint: 'df(wool) = 2, df(socks) = 3, N = 4. Score = Σ tf × ln(N / df).',
      solution: [
        'import math',
        'DOCS = ["wool socks", "wool hat", "cotton socks", "socks socks socks"]',
        'Q, N = ["wool", "socks"], 4',
        'df = {t: sum(t in d.split() for d in DOCS) for t in Q}',
        'idf = {t: math.log(N / df[t]) for t in Q}   # wool 0.693, socks 0.288',
        'for d in DOCS:',
        '    s = sum(d.split().count(t) * idf[t] for t in Q)',
        '    print(round(s, 3), d)',
        '# 0.981 wool socks   0.863 socks socks socks   0.693 wool hat   0.288 cotton socks',
        '# The stuffed title nearly beats the real match: raw tf has no ceiling.'
      ].join('\n'),
      lang: 'python'
    }
  },
  'bm25': {
    quiz: [
      { q: 'What does the BM25 parameter <b>k1</b> control?', o: ['How fast extra repeats of a term stop adding score', 'How much document length matters', 'How many results are returned', 'The idf smoothing'], a: 0,
        why: 'k1 sets tf saturation. With k1 = 1.2 the tf part can never exceed k1 + 1 = 2.2.' },
      { q: 'With b = 0, what happens to length normalisation?', o: ['It is at full strength', 'It is switched off: length no longer changes the score', 'Long documents score zero', 'Short documents score zero'], a: 1,
        why: 'The length term is (1 − b + b · |D| / avgdl). With b = 0 it equals 1 for every document.' },
      { q: 'In the lesson, d1 scored 1.4516 and d5 0.8039. Why did d5 drop?', o: ['Its idf became negative', 'Three repeats only gave a tf part of 1.4915, and it scored for one query word only', 'BM25 ignores the word shoes', 'd5 was removed from the index'], a: 1,
        why: 'Saturation and length shrink the stuffed title, and d1 earns from both red and shoes.' },
      { q: 'A colleague says “query A scored 14 and query B scored 7, so A’s results are twice as good.” What is wrong?', o: ['Nothing, BM25 scores are absolute', 'BM25 scores depend on each query’s terms and idf, so they only rank results within one query', 'Scores above 10 are invalid', 'They should compare idf instead'], a: 1,
        why: 'BM25 has no fixed scale across queries. Use it to order documents for one query, and use judged metrics to compare quality.' }
    ],
    tryit: {
      task: 'Implement <code>bm25(doc)</code> for the lesson’s five titles with k1 = 1.2 and b = 0.75, and check that d1 scores 1.452 for <b>red shoes</b>. Then try b = 0 and see whether d5 moves.',
      hint: 'idf = ln(1 + (N − n + 0.5) / (n + 0.5)); tf part = tf · (k1 + 1) / (tf + k1 · (1 − b + b · len / avgdl)). avgdl is 3.2.',
      solution: [
        'import math',
        'DOCS = ["red running shoes", "blue running jacket", "red rain jacket",',
        '        "trail running shoes", "shoes shoes shoes sale"]',
        'toks = [d.split() for d in DOCS]',
        'N, avgdl, Q = len(toks), sum(map(len, toks)) / len(toks), ["red", "shoes"]',
        'def idf(t):',
        '    n = sum(t in d for d in toks)',
        '    return math.log(1 + (N - n + 0.5) / (n + 0.5))',
        'def bm25(d, k1=1.2, b=0.75):',
        '    t = toks[d]',
        '    return sum(idf(q) * t.count(q) * (k1 + 1) /',
        '               (t.count(q) + k1 * (1 - b + b * len(t) / avgdl)) for q in Q)',
        'print(round(bm25(0), 3))                      # 1.452',
        'print([round(bm25(d, b=0), 3) for d in range(N)])'
      ].join('\n'),
      lang: 'python'
    }
  }
});
