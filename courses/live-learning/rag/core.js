/* RAG & Knowledge Systems track — Foundations: why RAG, chunking, embeddings & similarity, vector indexes.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: core.css (every class and id prefixed rg1-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var f2 = function (v) { return v.toFixed(2); };
  var f1 = function (v) { return v.toFixed(1); };
  /* a set of words, as Python's set(...) would build it */
  var wordSet = function (list) { var s = {}; list.forEach(function (w) { if (w) s[w] = 1; }); return s; };
  var shared = function (a, b) { return Object.keys(a).filter(function (w) { return b[w]; }).length; };

  /* a box with an icon, a title and one value line (id + 'v') */
  var node = function (id, x, y, w, h, icon, title, val, tn) {
    return I(id, x, y, '<div class="rg1-nt"><span class="rg1-ic">' + icon + '</span><b>' + title + '</b></div>' +
      '<div class="rg1-nv" id="' + id + 'v">' + val + '</div>', { w: w, h: h, cls: 'rg1-node ' + tn + ' hidden' });
  };

  var S = [];

  /* ======================= 1. Why RAG ======================= */
  var WR_DOCS = [
    'Vacation: new staff get 20 days a year.',
    'Office: open 9 am to 6 pm on weekdays.',
    'Laptops: ask IT for one on day one.',
    'Vacation days roll over, up to 5 days.'
  ];
  var WR_Q = 'How many vacation days do new staff get?';
  var wrWords = function (t) { return wordSet(t.toLowerCase().match(/\w+/g) || []); };
  var WR_S = WR_DOCS.map(function (d) { return shared(wrWords(WR_Q), wrWords(d)); });
  /* Python: sorted(range(4), key=hits)[::-1][:2] (stable sort reversed) — ties go to the larger index */
  var WR_TOP = range(WR_DOCS.length).sort(function (i, j) { return WR_S[j] - WR_S[i] || j - i; }).slice(0, 2);
  var WR_NEW = WR_DOCS[0].replace('20', '22');
  if (WR_S.join() !== '5,0,0,2' || WR_TOP.join() !== '0,3' || WR_NEW === WR_DOCS[0]) throw new Error('why-rag: data');
  var wrDocs = ids('rg1-wr-d', WR_DOCS.length);
  var wrAnswer = function (a, tn, head, text, src) {
    a.show('rg1-wr-ans'); tone(a, 'rg1-wr-ans', tn);
    a.text('rg1-wr-ah', head); a.set('rg1-wr-at', text); a.text('rg1-wr-as', src);
  };
  var wrScores = function (a, on) {
    WR_S.forEach(function (s, i) { a.text('rg1-wr-d' + i + 's', on ? String(s) : '–'); });
    if (on) a.show('rg1-wr-sh'); else a.hide('rg1-wr-sh');
  };

  S.push({
    level: 'core', id: 'why-rag', title: 'Why RAG: Retrieve, then Generate', pillar: 'Basics', file: 'rag.py',
    tag: 'A model only knows its training data. <b>RAG</b> first <b>retrieves</b> the right passages from your documents, then lets the model <b>generate</b> an answer from them.',
    code: [
      'import re',
      'DOCS = [                        # handbook',
      '    "Vacation: new staff get 20 days a year.",',
      '    "Office: open 9 am to 6 pm on weekdays.",',
      '    "Laptops: ask IT for one on day one.",',
      '    "Vacation days roll over, up to 5 days."]',
      'def llm(prompt):                # stand-in model',
      '    if "Context:" not in prompt:',
      '        return "Maybe 15 days?"     # a guess',
      '    return "Per " + prompt.splitlines()[1]',
      'words = lambda t: set(re.findall(r"\\w+", t.lower()))',
      'def retrieve(q, k=2):           # 1. retrieve',
      '    hits = lambda i: len(words(q) & words(DOCS[i]))',
      '    best = sorted(range(len(DOCS)), key=hits)',
      '    return best[::-1][:k]       # top k',
      'def rag(q):                     # 2. augment',
      '    ctx = [f"[doc {i}] {DOCS[i]}"',
      '           for i in retrieve(q)]',
      '    prompt = "Context:\\n" + "\\n".join(ctx)',
      '    return llm(prompt + "\\nQ: " + q)   # 3. generate',
      'q = "How many vacation days do new staff get?"',
      'print(llm(q))       # no RAG: a guess',
      'print(rag(q))       # grounded in doc 0',
      'DOCS[0] = DOCS[0].replace("20", "22")  # changed',
      'print(rag(q))       # no retraining needed'
    ].join('\n'),
    html: svg() +
      I('rg1-wr-q', 20, 12, 'question: <b>' + WR_Q + '</b>', { cls: 'chip blue big hidden' }) +
      I('rg1-wr-kb', 20, 56, '<span class="region-l">knowledge base · handbook</span>', { w: 344, h: 318, cls: 'region hidden' }) +
      I('rg1-wr-sh', 276, 64, 'shared words', { w: 80, cls: 'label rg1-right hidden' }) +
      WR_DOCS.map(function (d, i) {
        return I('rg1-wr-d' + i, 32, 86 + i * 70, '<b class="rg1-tagn">doc ' + i + '</b><span class="rg1-dt" id="rg1-wr-d' + i + 't">' + d + '</span>' +
          '<b class="rg1-sc" id="rg1-wr-d' + i + 's">–</b>', { w: 320, h: 60, cls: 'rg1-doc gray hidden' });
      }).join('') +
      I('rg1-wr-pr', 384, 56, '<div class="hd">prompt</div><div class="rg1-pr"><i>Context:</i>' +
        WR_TOP.map(function (d, r) { return '<div class="rg1-pc" id="rg1-wr-p' + r + '">[doc ' + d + '] ' + WR_DOCS[d] + '</div>'; }).join('') +
        '<i>Question:</i><div>' + WR_Q + '</div></div>', { w: 214, cls: 'card blue hidden' }) +
      node('rg1-wr-m', 616, 56, 164, 58, '🧠', 'Model', 'public text only', 'purple') +
      I('rg1-wr-ans', 616, 130, '<div class="hd" id="rg1-wr-ah">answer</div><div class="rg1-ct" id="rg1-wr-at">–</div>' +
        '<div class="rg1-src" id="rg1-wr-as">–</div>', { w: 164, cls: 'card gray hidden' }) +
      I('rg1-wr-note', 384, 306, '<span id="rg1-wr-nt">–</span>', { w: 396, cls: 'rg1-note amber hidden' }) +
      moral('rg1-wr-moral', 398, 'Retrieve the facts first, then let the model write the answer'),
    steps: [
      { line: 20, say: 'A new ShopCo employee asks a question. The answer is in the company handbook — a <b>private</b> document.', run: function (a) {
        a.show('rg1-wr-q rg1-wr-m');
      }, wait: 2600 },
      { line: [6, 7, 8, 21], say: 'Ask the model alone and it <b>guesses</b>. It never saw ShopCo’s handbook, so it makes up a confident answer.', run: function (a) {
        a.send('rg1-wr-q', 'rg1-wr-m', 'question');
        a.later(600, function () { wrAnswer(a, 'red', 'answer · no RAG', 'Maybe 15 days?', '✗ made up'); a.add('rg1-wr-ans', 'shake'); });
        a.show('rg1-wr-note');
        a.text('rg1-wr-nt', 'A model only knows its <b>training data</b>: public text up to a cutoff date. Private, new or changed facts are missing.');
      }, wait: 3200 },
      { line: [1, 2, 3, 4, 5], say: 'RAG adds a <b>knowledge base</b>: your own documents, stored <b>outside</b> the model and searched at question time.', run: function (a) {
        a.rm('rg1-wr-ans', 'shake'); a.hide('rg1-wr-ans rg1-wr-note');
        a.show('rg1-wr-kb'); a.show(wrDocs);
      }, wait: 2800 },
      { line: [10, 11, 12], say: 'Step 1, <b>retrieve</b>: score every doc against the question. Here the score is just shared words — doc 0 shares <b>' + WR_S[0] + '</b>.', run: function (a) {
        wrScores(a, true);
        WR_S.forEach(function (s, i) { a.flash('rg1-wr-d' + i + 's', 'pulse'); });
      }, wait: 3000 },
      { line: [13, 14], say: 'Keep the top <b>2</b>: doc ' + WR_TOP[0] + ' and doc ' + WR_TOP[1] + '. Only these go to the model — not the whole handbook.', run: function (a) {
        wrScores(a, true);
        wrDocs.forEach(function (id, i) {
          if (WR_TOP.indexOf(i) !== -1) { tone(a, id, 'green'); a.rm(id, 'dim'); } else { tone(a, id, 'gray'); a.add(id, 'dim'); }
        });
      }, wait: 2800 },
      { line: [15, 16, 17, 18], say: 'Step 2, <b>augment</b>: paste the retrieved text into the prompt, above the question.', run: function (a) {
        a.show('rg1-wr-pr');
        a.send('rg1-wr-d' + WR_TOP[0], 'rg1-wr-p0', 'doc ' + WR_TOP[0], 'ok');
        a.later(300, function () { a.send('rg1-wr-d' + WR_TOP[1], 'rg1-wr-p1', 'doc ' + WR_TOP[1], 'ok'); });
      }, wait: 2800 },
      { line: [9, 19, 22], say: 'Step 3, <b>generate</b>: the model reads the prompt and answers from the context — and can say <b>where</b> the answer came from.', run: function (a) {
        a.set('rg1-wr-mv', 'reads the context');
        a.send('rg1-wr-pr', 'rg1-wr-m', 'prompt');
        a.later(600, function () { wrAnswer(a, 'green', 'answer · RAG', 'New staff get <b>20 days</b> a year.', '✓ source: doc 0'); a.add('rg1-wr-ans', 'glow'); });
      }, wait: 3200 },
      { line: [23, 24], say: 'The policy changes to 22 days. Just <b>edit the document</b> — the next answer is right, with no retraining.', run: function (a) {
        a.rm('rg1-wr-ans', 'glow');
        a.set('rg1-wr-d0t', WR_NEW);
        a.text('rg1-wr-p0', '[doc 0] ' + WR_NEW);
        wrAnswer(a, 'green', 'answer · RAG', 'New staff get <b>22 days</b> a year.', '✓ source: doc 0');
        a.show('rg1-wr-note'); tone(a, 'rg1-wr-note', 'green');
        a.text('rg1-wr-nt', 'Knowledge lives in the <b>documents</b>, not in the model’s weights. Update a doc and answers update too.');
      }, wait: 3400 },
      { line: [11, 15, 19], say: 'Retrieve, augment, generate: the model answers from your facts instead of its memory.', run: function (a) {
        a.hide('rg1-wr-note');
        a.show('rg1-wr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Chunking ======================= */
  var CH_TEXT = 'Returns are free within 30 days. Refunds reach your card in 5 days. Gift cards cannot be refunded.';
  var CH_W = CH_TEXT.split(' ');
  var CH_Q = 'How fast do refunds reach my card';
  var chChunk = function (size, ov) {              /* same as chunk(): [start, end) word ranges */
    var step = size - ov, out = [];
    for (var s = 0; s < CH_W.length; s += step) {
      out.push([s, Math.min(s + size, CH_W.length)]);
      if (s + size >= CH_W.length) break;
    }
    return out;
  };
  var chText = function (c) { return CH_W.slice(c[0], c[1]).join(' '); };
  var chScore = function (c) {
    return shared(wordSet(CH_Q.toLowerCase().split(' ')), wordSet(chText(c).toLowerCase().replace(/\./g, '').split(' ')));
  };
  var CH_SENT = (function () {                     /* split on sentences: word ranges */
    var out = [], s = 0;
    CH_W.forEach(function (w, i) { if (w.charAt(w.length - 1) === '.') { out.push([s, i + 1]); s = i + 1; } });
    return out;
  })();
  var CH = [chChunk(8, 0), chChunk(8, 2), CH_SENT];  /* 0 fixed, 1 overlap, 2 sentences */
  var CH_SC = CH.map(function (cs) { return cs.map(chScore); });
  var argmax = function (arr) { var b = 0; arr.forEach(function (v, i) { if (v > arr[b]) b = i; }); return b; };
  var CH_BEST = CH_SC.map(argmax);
  var CH_STORED = CH.map(function (cs) { return cs.reduce(function (n, c) { return n + c[1] - c[0]; }, 0); });
  if (CH_W.length !== 18 || CH[0].length !== 3 || CH[1].length !== 3 || CH[2].length !== 3 ||
    CH_SC[0].join() !== '2,1,0' || CH_SC[1].join() !== '2,3,0' || CH_BEST.join() !== '0,1,1' ||
    CH_STORED.join() !== '18,22,18' || CH[1][1].join() !== '6,14') throw new Error('chunking: data');
  var CH_TN = ['blue', 'purple', 'green'];
  var chWords = ids('rg1-ch-w', CH_W.length), chRows = ids('rg1-ch-r', 3);
  /* colour every word by its (last) chunk; mark overlap words and chunk ends. mode: 0 | 1 | 2 */
  var chPaint = function (a, mode) {
    var cs = mode === null ? [] : CH[mode];
    a.rm(chWords, 'rg1-ov rg1-end rg1-bad rg1-good');
    chWords.forEach(function (id, i) {
      var hit = cs.map(function (c, k) { return i >= c[0] && i < c[1] ? k : -1; }).filter(function (k) { return k >= 0; });
      tone(a, id, hit.length ? CH_TN[hit[hit.length - 1]] : 'gray');
      if (hit.length > 1) a.add(id, 'rg1-ov');
    });
    if (mode === 0 || mode === 2) cs.slice(0, -1).forEach(function (c) {
      a.add('rg1-ch-w' + (c[1] - 1), 'rg1-end ' + (mode === 0 ? 'rg1-bad' : 'rg1-good'));
    });
  };
  var CH_STRAT = ['8 words · overlap 0', '8 words · overlap 2', 'by sentence'];
  var chRowsSet = function (a, mode, scores) {
    a.show(chRows); a.rm(chRows, 'glow dim');
    CH[mode].forEach(function (c, k) {
      a.text('rg1-ch-r' + k + 't', chText(c));
      a.text('rg1-ch-r' + k + 's', scores ? String(CH_SC[mode][k]) : '–');
    });
    a.show('rg1-ch-st'); a.text('rg1-ch-stt', CH_STRAT[mode]);
  };
  var chPick = function (a, mode) {
    chRows.forEach(function (id, k) { if (k === CH_BEST[mode]) a.add(id, 'glow'); else a.add(id, 'dim'); });
  };

  S.push({
    level: 'core', id: 'chunking', title: 'Chunking Documents', pillar: 'Ingestion', file: 'chunking.py',
    tag: 'Documents are split into small <b>chunks</b> before they are indexed. Where you cut decides whether a fact stays <b>whole</b> — and whether retrieval can find it.',
    code: [
      'text = ("Returns are free within 30 days. "',
      '        "Refunds reach your card in 5 days. "',
      '        "Gift cards cannot be refunded.")',
      'words = text.split()             # 18 words',
      '',
      'def chunk(words, size=8, overlap=0):',
      '    step = size - overlap',
      '    out = []',
      '    for start in range(0, len(words), step):',
      '        piece = words[start:start + size]',
      '        out.append(" ".join(piece))',
      '        if start + size >= len(words):',
      '            break',
      '    return out',
      'def score(q, chunk):             # shared words',
      '    c = chunk.lower().replace(".", "").split()',
      '    return len(set(q.lower().split()) & set(c))',
      'q = "How fast do refunds reach my card"',
      'for overlap in (0, 2):',
      '    chunks = chunk(words, 8, overlap)',
      '    best = max(chunks, key=lambda c: score(q, c))',
      '    print(len(chunks), "chunks ->", best)',
      '# 0: "...30 days. Refunds reach"  wrong fact',
      '# 2: "Refunds reach your card in 5 days. Gift"',
      'sentences = text.replace(". ", ".|").split("|")'
    ].join('\n'),
    html: svg() +
      I('rg1-ch-doc', 20, 12, '<div class="hd">handbook.txt · ' + CH_W.length + ' words</div><div class="rg1-words">' +
        CH_W.map(function (w, i) { return '<span class="rg1-w gray" id="rg1-ch-w' + i + '">' + w + '</span>'; }).join('') + '</div>',
        { w: 760, cls: 'card gray hidden' }) +
      I('rg1-ch-st', 20, 136, 'chunker: <b id="rg1-ch-stt">–</b>', { cls: 'chip amber hidden' }) +
      range(3).map(function (k) {
        return I('rg1-ch-r' + k, 20, 176 + k * 54, '<b class="rg1-tagn">chunk ' + k + '</b><span class="rg1-ctx" id="rg1-ch-r' + k + 't">–</span>' +
          '<b class="rg1-sc" id="rg1-ch-r' + k + 's">–</b>', { w: 500, h: 48, cls: 'rg1-doc ' + CH_TN[k] + ' hidden' });
      }).join('') +
      I('rg1-ch-sh', 440, 156, 'shared words', { w: 80, cls: 'label rg1-right hidden' }) +
      I('rg1-ch-q', 540, 136, '<div class="hd">question</div><div class="rg1-ct">' + CH_Q + '?</div>', { w: 240, cls: 'card blue hidden' }) +
      I('rg1-ch-ans', 540, 228, '<div class="hd" id="rg1-ch-ah">model sees chunk</div><div class="rg1-ct" id="rg1-ch-at">–</div>',
        { w: 240, cls: 'card gray hidden' }) +
      I('rg1-ch-cmp', 540, 136, '<div class="hd">compare</div>' + range(3).map(function (m) {
        var ok = CH_BEST[m] !== 0;
        return '<div class="rg1-cmp ' + (ok ? 'green' : 'red') + '"><b>' + CH_STRAT[m] + '</b><span>' + CH[m].length + ' chunks · ' +
          CH_STORED[m] + ' words stored · ' + (ok ? '✓ fact whole' : '✗ fact split') + '</span></div>';
      }).join(''), { w: 240, cls: 'card gray hidden' }) +
      I('rg1-ch-note', 20, 342, '<span id="rg1-ch-nt">–</span>', { w: 500, cls: 'rg1-note red hidden' }) +
      moral('rg1-ch-moral', 398, 'Cut where the meaning breaks, not every N words'),
    steps: [
      { line: [0, 1, 2, 3], say: 'A handbook page: 3 sentences, ' + CH_W.length + ' words. Real documents are far longer, so we split them into small <b>chunks</b> and retrieve only the best ones.', run: function (a) {
        a.show('rg1-ch-doc');
        chPaint(a, null);
      }, wait: 3000 },
      { line: [5, 6, 7, 8, 9, 10, 11, 12, 13], say: 'The simplest way: <b>fixed size</b>. Every 8 words starts a new chunk, giving <b>' + CH[0].length + '</b> chunks.', run: function (a) {
        chPaint(a, 0);
        chRowsSet(a, 0, false);
      }, wait: 3000 },
      { line: [8, 9, 10], say: 'But the cuts land <b>inside sentences</b>: “Refunds reach | your card in 5 days.” The refund fact is now in two pieces.', run: function (a) {
        chPaint(a, 0); chRowsSet(a, 0, false);
        a.show('rg1-ch-note'); tone(a, 'rg1-ch-note', 'red');
        a.text('rg1-ch-nt', '✂ Fixed-size cuts ignore meaning. “Refunds” is in chunk 0, but “in 5 days” is in chunk 1.');
        a.add('rg1-ch-w7 rg1-ch-w15', 'shake');
      }, wait: 3200 },
      { line: [14, 15, 16, 17, 20], say: 'Now retrieve for “How fast do refunds reach my card?”. Chunk 0 shares <b>' + CH_SC[0][0] + '</b> words — the most.', run: function (a) {
        a.rm('rg1-ch-w7 rg1-ch-w15', 'shake'); a.hide('rg1-ch-note');
        chRowsSet(a, 0, true); a.show('rg1-ch-q rg1-ch-sh');
        chPick(a, 0);
      }, wait: 3000 },
      { line: [20, 21, 22], say: 'The model only sees chunk 0. Its only number is <b>30 days</b> — the <b>returns</b> window, not refunds. A wrong answer.', run: function (a) {
        chRowsSet(a, 0, true); chPick(a, 0);
        a.show('rg1-ch-ans'); tone(a, 'rg1-ch-ans', 'red');
        a.text('rg1-ch-ah', 'model sees chunk 0');
        a.set('rg1-ch-at', '“Refunds take <b>30 days</b>.” ✗');
        a.send('rg1-ch-r0', 'rg1-ch-ans', 'chunk 0', 'bad');
      }, wait: 3200 },
      { line: [6, 18, 19], say: 'Add <b>overlap</b>: each chunk now starts 6 words after the last one, so neighbours share 2 words (dashed).', run: function (a) {
        a.hide('rg1-ch-ans');
        chPaint(a, 1);
        chRowsSet(a, 1, false);
      }, wait: 3000 },
      { line: [20, 21, 23], say: 'Chunk 1 now holds the whole refund sentence. It scores <b>' + CH_SC[1][1] + '</b>, wins, and the answer is right: <b>5 days</b>.', run: function (a) {
        chPaint(a, 1); chRowsSet(a, 1, true); chPick(a, 1);
        a.show('rg1-ch-ans'); tone(a, 'rg1-ch-ans', 'green');
        a.text('rg1-ch-ah', 'model sees chunk 1');
        a.set('rg1-ch-at', '“Refunds reach your card in <b>5 days</b>.” ✓');
        a.send('rg1-ch-r1', 'rg1-ch-ans', 'chunk 1', 'ok');
      }, wait: 3200 },
      { line: 24, say: 'Overlap costs space: <b>' + CH_STORED[1] + '</b> words stored instead of ' + CH_STORED[0] + '. Cutting on <b>sentences</b> keeps every fact whole with no repeats.', run: function (a) {
        a.hide('rg1-ch-ans rg1-ch-q rg1-ch-sh');
        chPaint(a, 2); chRowsSet(a, 2, false);
        a.show('rg1-ch-cmp');
      }, wait: 3400 },
      { line: [5, 24], say: 'Good chunks follow the document’s structure: sentences, paragraphs and headings.', run: function (a) {
        a.show('rg1-ch-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Embeddings & similarity ======================= */
  var EM_DIMS = [['hardware', 'blue'], ['money', 'green'], ['travel', 'purple'], ['food', 'amber']];
  var EM_D = [
    ['Computer won’t power up?', 'Computer won\'t power up?', [0.9, 0.1, 0.0, 0.0]],
    ['Refunds take 5 days', 'Refunds take 5 days', [0.1, 0.9, 0.1, 0.0]],
    ['Book trips in the portal', 'Book trips in the portal', [0.0, 0.2, 0.9, 0.0]],
    ['Laptop bags for sale', 'Laptop bags for sale', [0.5, 0.4, 0.1, 0.0]]
  ];                                                  /* display text, code text, vector */
  var EM_Q = [['My laptop will not turn on', [0.8, 0.1, 0.1, 0.0]], ['Where can I get good pizza', [0.0, 0.1, 0.1, 0.9]]];
  var EM_MIN = 0.5;
  var dot = function (x, y) { return x.reduce(function (s, v, i) { return s + v * y[i]; }, 0); };
  var len = function (x) { return Math.sqrt(dot(x, x)); };
  var cos = function (x, y) { return dot(x, y) / (len(x) * len(y)); };
  var EM_SC = EM_Q.map(function (q) { return EM_D.map(function (d) { return cos(q[1], d[2]); }); });
  var EM_BEST = EM_SC.map(argmax);
  var EM_KW = EM_D.map(function (d, i) {
    return shared(wordSet(EM_Q[0][0].toLowerCase().split(' ')), wordSet(d[1].toLowerCase().split(' '))) ? i : -1;
  }).filter(function (i) { return i >= 0; });
  if (EM_SC[0].map(f2).join() !== '0.99,0.24,0.15,0.85' || EM_SC[1].map(f2).join() !== '0.01,0.12,0.13,0.08' ||
    EM_BEST.join() !== '0,2' || EM_KW.join() !== '3' || !(EM_SC[0][0] >= EM_MIN) || !(EM_SC[1][2] < EM_MIN) ||
    f2(dot(EM_Q[0][1], EM_D[0][2])) !== '0.73' || f2(len(EM_Q[0][1])) !== '0.81' || f2(len(EM_D[0][2])) !== '0.91') throw new Error('embeddings-search: data');
  var emVec = function (v) { return '[' + v.map(f1).join(', ') + ']'; };
  var emBars = function (v) {
    return v.map(function (x, k) { return '<i class="' + EM_DIMS[k][1] + '" style="height:' + Math.max(2, Math.round(x * 100)) + '%"></i>'; }).join('');
  };
  var emRows = ids('rg1-em-r', EM_D.length);
  var emScores = function (a, qi) {                    /* qi: null = clear */
    EM_D.forEach(function (d, i) {
      var v = qi === null ? 0 : EM_SC[qi][i];
      a.css('rg1-em-r' + i + 'b', 'width', Math.round(Math.max(0, v) * 100) + '%');
      a.text('rg1-em-r' + i + 's', qi === null ? '–' : f2(v));
    });
  };
  var emQuery = function (a, qi) {
    a.text('rg1-em-qt', EM_Q[qi][0]);
    a.text('rg1-em-qb', emBars(EM_Q[qi][1]));
    a.text('rg1-em-qv', emVec(EM_Q[qi][1]));
  };
  var emRes = function (a, tn, head, body) {
    a.show('rg1-em-res'); tone(a, 'rg1-em-res', tn);
    a.text('rg1-em-rh', head); a.set('rg1-em-rb', body);
  };

  S.push({
    level: 'core', id: 'embeddings-search', title: 'Embeddings & Similarity', pillar: 'Retrieval', file: 'similarity.py',
    tag: 'An <b>embedding</b> turns text into a vector of numbers that captures its meaning. <b>Cosine similarity</b> finds docs that mean the same thing — even with no words in common.',
    code: [
      'import math',
      'DOCS = {   # toy 4-D: hardware, money, travel, food',
      '    "Computer won\'t power up?": [.9, .1, 0, 0],',
      '    "Refunds take 5 days":      [.1, .9, .1, 0],',
      '    "Book trips in the portal": [0, .2, .9, 0],',
      '    "Laptop bags for sale":     [.5, .4, .1, 0]}',
      'embed = {                       # stand-in model',
      '    "My laptop will not turn on": [.8, .1, .1, 0],',
      '    "Where can I get good pizza": [0, .1, .1, .9]}.get',
      'def cosine(a, b):',
      '    dot = sum(x * y for x, y in zip(a, b))',
      '    return dot / (math.hypot(*a) * math.hypot(*b))',
      'def keyword_hits(query):        # same words only',
      '    q = set(query.lower().split())',
      '    return [d for d in DOCS',
      '            if q & set(d.lower().split())]',
      'def search(query, min_score=0.5):',
      '    q = embed(query)',
      '    best = max(DOCS, key=lambda d: cosine(q, DOCS[d]))',
      '    score = cosine(q, DOCS[best])',
      '    # too weak? say "no good match" instead',
      '    return best if score >= min_score else None',
      'print(keyword_hits("My laptop will not turn on"))',
      'print(search("My laptop will not turn on"))  # d0',
      'print(search("Where can I get good pizza"))  # None'
    ].join('\n'),
    html: svg() +
      I('rg1-em-q', 20, 12, 'query: <b id="rg1-em-qt">' + EM_Q[0][0] + '</b>', { cls: 'chip amber big hidden' }) +
      I('rg1-em-lg', 400, 18, EM_DIMS.map(function (d) { return '<span class="rg1-lgi"><i class="' + d[1] + '"></i>' + d[0] + '</span>'; }).join(''),
        { w: 350, cls: 'rg1-legend hidden' }) +
      EM_D.map(function (d, i) {
        return I('rg1-em-r' + i, 20, 60 + i * 68, '<div class="rg1-el"><div class="rg1-er1"><b class="rg1-tagn">d' + i + '</b><span class="rg1-et">' + d[0] + '</span></div>' +
          '<div class="rg1-er2"><span class="rg1-vb">' + emBars(d[2]) + '</span><code>' + emVec(d[2]) + '</code></div></div>' +
          '<div class="rg1-es"><span class="rg1-bar"><i id="rg1-em-r' + i + 'b"></i><em></em></span><b id="rg1-em-r' + i + 's">–</b></div>',
          { w: 520, h: 60, cls: 'rg1-erow rg1-novec gray hidden' });
      }).join('') +
      I('rg1-em-sh', 410, 40, 'cosine score', { w: 120, cls: 'label rg1-right hidden' }) +
      I('rg1-em-qc', 560, 60, '<div class="hd">query vector</div><div class="rg1-qrow"><span class="rg1-vb rg1-vbig" id="rg1-em-qb">' + emBars(EM_Q[0][1]) +
        '</span><code id="rg1-em-qv">' + emVec(EM_Q[0][1]) + '</code></div>', { w: 220, cls: 'card amber hidden' }) +
      I('rg1-em-res', 560, 164, '<div class="hd" id="rg1-em-rh">–</div><div class="rg1-ct" id="rg1-em-rb">–</div>', { w: 220, cls: 'card gray hidden' }) +
      I('rg1-em-note', 20, 336, 'Toy model: <b>4 named</b> dimensions. Real embedding models use <b>hundreds</b> of dimensions with no names.',
        { w: 520, cls: 'rg1-note blue hidden' }) +
      moral('rg1-em-moral', 398, 'Embeddings match meaning; a minimum score stops weak matches'),
    steps: [
      { line: [1, 2, 3, 4, 5], say: 'A help desk has four short docs. Search must find the one that <b>means</b> the same as the user’s question.', run: function (a) {
        a.show(emRows);
      }, wait: 2600 },
      { line: [1, 6], say: 'An <b>embedding model</b> turns each doc into a vector. In this toy, each number says how much the text is about hardware, money, travel or food.', run: function (a) {
        a.rm(emRows, 'rg1-novec');
        a.show('rg1-em-lg rg1-em-note');
      }, wait: 3200 },
      { line: [12, 13, 14, 15, 22], say: 'Query: “My laptop will not turn on”. <b>Keyword</b> search needs the same words — only “Laptop bags for sale” shares one. Wrong doc.', run: function (a) {
        a.rm(emRows, 'rg1-novec');
        a.hide('rg1-em-note');
        a.show('rg1-em-q'); emQuery(a, 0);
        tone(a, 'rg1-em-r' + EM_KW[0], 'red'); a.add('rg1-em-r' + EM_KW[0], 'shake');
        emRes(a, 'red', 'keyword search', 'Shared word: <b>laptop</b> → “Laptop bags for sale” ✗');
      }, wait: 3200 },
      { line: [6, 7, 17], say: 'The query goes through the <b>same</b> embedding model. Its vector is mostly “hardware”: <b>' + emVec(EM_Q[0][1]) + '</b>.', run: function (a) {
        a.rm('rg1-em-r' + EM_KW[0], 'shake'); tone(a, 'rg1-em-r' + EM_KW[0], 'gray');
        a.hide('rg1-em-res');
        a.show('rg1-em-qc'); a.add('rg1-em-qc', 'glow');
      }, wait: 2800 },
      { line: [9, 10, 11], say: '<b>Cosine similarity</b> compares directions: dot product ÷ lengths. For d0: ' + f2(dot(EM_Q[0][1], EM_D[0][2])) + ' / (' +
        f2(len(EM_Q[0][1])) + ' × ' + f2(len(EM_D[0][2])) + ') = <b>' + f2(EM_SC[0][0]) + '</b>.', run: function (a) {
        a.rm('rg1-em-qc', 'glow');
        a.show('rg1-em-sh');
        emRes(a, 'amber', 'cosine(q, d0)', 'q · d0 / (|q| × |d0|)<br>= ' + f2(dot(EM_Q[0][1], EM_D[0][2])) + ' / (' + f2(len(EM_Q[0][1])) + ' × ' +
          f2(len(EM_D[0][2])) + ') = <b>' + f2(EM_SC[0][0]) + '</b>');
        emScores(a, null);
        a.css('rg1-em-r0b', 'width', Math.round(EM_SC[0][0] * 100) + '%'); a.text('rg1-em-r0s', f2(EM_SC[0][0]));
        a.add('rg1-em-r0', 'glow');
      }, wait: 3400 },
      { line: [16, 17, 18, 23], say: 'Score every doc. “Computer won’t power up?” wins with <b>' + f2(EM_SC[0][0]) + '</b> — not one shared word, but the same meaning.', run: function (a) {
        a.rm('rg1-em-r0', 'glow');
        emScores(a, 0);
        tone(a, emRows, 'gray'); tone(a, 'rg1-em-r' + EM_BEST[0], 'green'); a.add('rg1-em-r' + EM_BEST[0], 'glow');
        emRes(a, 'green', 'embedding search', 'Best: <b>d' + EM_BEST[0] + '</b> “Computer won’t power up?” ✓<br>The bags doc is 2nd (' + f2(EM_SC[0][3]) + ').');
      }, wait: 3200 },
      { line: [8, 24], say: 'Now an off-topic question: “Where can I get good pizza?”. Its vector is mostly “food” — no doc is about food. The best score is only <b>' + f2(EM_SC[1][EM_BEST[1]]) + '</b>.', run: function (a) {
        a.rm(emRows, 'glow'); tone(a, emRows, 'gray');
        emQuery(a, 1); a.flash('rg1-em-q rg1-em-qc', 'pulse');
        emScores(a, 1);
        a.hide('rg1-em-res');
      }, wait: 3400 },
      { line: [16, 19, 20, 21], say: 'Nearest-neighbour search <b>always</b> returns something. A <b>minimum score</b> (' + EM_MIN + ') lets the system say “I don’t know” instead of answering from the travel doc.', run: function (a) {
        emScores(a, 1);
        a.add(emRows, 'rg1-th');
        tone(a, 'rg1-em-r' + EM_BEST[1], 'red');
        emRes(a, 'red', 'best ' + f2(EM_SC[1][EM_BEST[1]]) + ' &lt; min ' + EM_MIN, 'No good match → <b>None</b>. Better: “I don’t know”, not a made-up answer.');
      }, wait: 3600 },
      { line: [9, 11, 21], say: 'Same meaning gives a similar direction, and a high score. Too low a score means: no answer here.', run: function (a) {
        a.show('rg1-em-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Vector indexes & nearest neighbours ======================= */
  var VI_CL = ['A', 'B', 'C', 'D'], VI_TN = ['blue', 'purple', 'green', 'red'];
  var VI_PTS = [
    [[2, 8], [3.6, 6.8], [4, 7.6], [2.4, 6.4]],
    [[5.4, 6.6], [6.6, 8.6], [8, 7], [7.6, 8.6]],
    [[2, 2], [3, 3], [1.6, 3.2], [3.4, 1.8]],
    [[7, 2], [8, 3], [8.4, 1.6], [6.6, 3.2]]
  ];
  var VI_Q = [4.6, 6.0], VI_K = 3;
  var VI_P = [];                                      /* flat list: {c: cluster, v: [x, y]} — index k = 4c + j */
  VI_PTS.forEach(function (pts, c) { pts.forEach(function (v) { VI_P.push({ c: c, v: v }); }); });
  var dist = function (p, q) { return Math.sqrt((p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1])); };
  var VI_CEN = VI_PTS.map(function (pts) {
    return [0, 1].map(function (d) { return pts.reduce(function (s, v) { return s + v[d]; }, 0) / pts.length; });
  });
  var nearestOf = function (list, k, key) { return list.slice().sort(function (i, j) { return key(i) - key(j); }).slice(0, k); };
  var viTop = function (cand) { return nearestOf(cand, VI_K, function (k) { return dist(VI_Q, VI_P[k].v); }); };
  var VI_ALL = range(VI_P.length);
  var VI_EXACT = viTop(VI_ALL);
  var VI_CORDER = nearestOf(range(4), 4, function (c) { return dist(VI_Q, VI_CEN[c]); });
  var viProbe = function (np) {
    var near = VI_CORDER.slice(0, np), cand = VI_ALL.filter(function (k) { return near.indexOf(VI_P[k].c) !== -1; });
    var top = viTop(cand);
    return { near: near, cand: cand, top: top, n: VI_CEN.length + cand.length,
      hit: top.filter(function (k) { return VI_EXACT.indexOf(k) !== -1; }).length };
  };
  var VI_R = [viProbe(1), viProbe(2)];
  /* every point must sit in the cluster of its nearest centre (as k-means would leave it) */
  var viOwn = VI_P.every(function (p) { return nearestOf(range(4), 1, function (c) { return dist(p.v, VI_CEN[c]); })[0] === p.c; });
  var VI_BIG = { n: 1000000, c: 1000, np: 10 };
  VI_BIG.calcs = VI_BIG.c + VI_BIG.np * VI_BIG.n / VI_BIG.c;
  VI_BIG.x = Math.round(VI_BIG.n / VI_BIG.calcs);
  if (!viOwn || VI_EXACT.join() !== '4,1,2' || VI_CORDER.slice(0, 2).join() !== '0,1' ||
    VI_R[0].n !== 8 || VI_R[0].hit !== 2 || VI_R[0].top.join() !== '1,2,3' || VI_R[1].n !== 12 || VI_R[1].hit !== 3 ||
    VI_BIG.calcs !== 11000 || VI_BIG.x !== 91) throw new Error('vector-index: data');
  var pct = function (h) { return Math.round(100 * h / VI_K) + '%'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* plot geometry: 36 px per unit */
  var VX = function (x) { return Math.round(40 + 36 * x); }, VY = function (y) { return Math.round(380 - 36 * y); };
  var VI_PR = 9, VI_CR = 12;
  var viHalo = function (c) {
    var cx = VX(VI_CEN[c][0]), cy = VY(VI_CEN[c][1]);
    var r = Math.round(36 * Math.max.apply(null, VI_PTS[c].map(function (v) { return dist(v, VI_CEN[c]); })) + 18);
    return wire('rg1-vi-h' + c, 'M' + (cx - r) + ',' + cy + ' a' + r + ',' + r + ' 0 1,0 ' + 2 * r + ',0 a' + r + ',' + r + ' 0 1,0 ' + -2 * r + ',0',
      { cls: 'rg1-halo ' + VI_TN[c], marker: 'none' });
  };
  var viLine = function (id, v) { return wire(id, 'M' + VX(VI_Q[0]) + ',' + VY(VI_Q[1]) + ' L' + VX(v[0]) + ',' + VY(v[1]), { cls: 'rg1-ln', marker: 'none' }); };
  var viPts = ids('rg1-vi-p', VI_P.length), viCens = ids('rg1-vi-c', 4);
  var viPL = ids('rg1-vi-l', VI_P.length), viCL = ids('rg1-vi-lc', 4);
  var viLines = function (a, pts, cens) {
    a.rm(viPL.concat(viCL), 'drawn');
    pts.forEach(function (k) { a.add('rg1-vi-l' + k, 'drawn'); });
    cens.forEach(function (c) { a.add('rg1-vi-lc' + c, 'drawn'); });
  };
  var viRanks = function (a, top) {
    a.rm(viPts, 'rg1-top');
    VI_P.forEach(function (p, k) { a.text('rg1-vi-p' + k + 'r', ''); });
    top.forEach(function (k, r) { a.add('rg1-vi-p' + k, 'rg1-top'); a.text('rg1-vi-p' + k + 'r', String(r + 1)); });
  };
  var viClusters = function (a, on) {
    VI_P.forEach(function (p, k) { tone(a, 'rg1-vi-p' + k, on ? VI_TN[p.c] : 'gray'); });
    if (on) { a.draw(ids('rg1-vi-h', 4)); a.show(viCens); } else { a.rm(ids('rg1-vi-h', 4), 'drawn'); a.hide(viCens); }
  };
  var viActive = function (a, cl) {                    /* cl: clusters searched, or null for all */
    a.rm(viPts.concat(ids('rg1-vi-h', 4)), 'rg1-faint');
    if (!cl) return;
    VI_P.forEach(function (p, k) { if (cl.indexOf(p.c) === -1) a.add('rg1-vi-p' + k, 'rg1-faint'); });
    range(4).forEach(function (c) { if (cl.indexOf(c) === -1) a.add('rg1-vi-h' + c, 'rg1-faint'); });
  };
  var viCount = function (a, n) { a.set('rg1-vi-n', String(n)); };
  var viRow = function (a, k) { range(3).forEach(function (r) { if (r <= k) a.rm('rg1-vi-t' + r, 'rg1-off'); else a.add('rg1-vi-t' + r, 'rg1-off'); }); };
  var VI_ROWS = [
    ['brute force', VI_P.length, VI_K],
    ['index · nprobe = 1', VI_R[0].n, VI_R[0].hit],
    ['index · nprobe = 2', VI_R[1].n, VI_R[1].hit]
  ];

  S.push({
    level: 'core', id: 'vector-index', title: 'Vector Indexes & Nearest Neighbours', pillar: 'Indexing', file: 'index.py',
    tag: '<b>Brute force</b> compares the query with every vector: exact but slow. An <b>approximate</b> index searches only the most promising part — much faster, at a small cost in <b>recall</b>.',
    code: [
      'from math import dist',
      'POINTS = {                 # toy 2-D, 4 clusters',
      '    "A": [(2, 8), (3.6, 6.8), (4, 7.6), (2.4, 6.4)],',
      '    "B": [(5.4, 6.6), (6.6, 8.6), (8, 7), (7.6, 8.6)],',
      '    "C": [(2, 2), (3, 3), (1.6, 3.2), (3.4, 1.8)],',
      '    "D": [(7, 2), (8, 3), (8.4, 1.6), (6.6, 3.2)]}',
      'def centre(pts):',
      '    return tuple(sum(c) / len(pts) for c in zip(*pts))',
      'CENTRES = {c: centre(POINTS[c]) for c in POINTS}',
      'def brute_force(q, k=3):       # every vector',
      '    every = [p for c in POINTS for p in POINTS[c]]',
      '    return sorted(every, key=lambda p: dist(q, p))[:k]',
      'def ivf_search(q, k=3, nprobe=1):   # approximate',
      '    by_centre = lambda c: dist(q, CENTRES[c])',
      '    near = sorted(CENTRES, key=by_centre)[:nprobe]',
      '    cand = [p for c in near for p in POINTS[c]]',
      '    cand.sort(key=lambda p: dist(q, p))',
      '    return cand[:k], len(CENTRES) + len(cand)',
      'q = (4.6, 6.0)',
      'exact = brute_force(q)         # 16 distances',
      'for nprobe in (1, 2):',
      '    found, n = ivf_search(q, nprobe=nprobe)',
      '    recall = len(set(found) & set(exact)) / 3',
      '    print(nprobe, n, round(recall, 2))  # 8 0.67 | 12 1.0',
      '# 1M vectors, 1,000 clusters, nprobe=10: ~11,000'
    ].join('\n'),
    html: svg(
      range(4).map(viHalo).join('') +
      VI_P.map(function (p, k) { return viLine('rg1-vi-l' + k, p.v); }).join('') +
      VI_CEN.map(function (v, c) { return viLine('rg1-vi-lc' + c, v); }).join('')
    ) +
      I('rg1-vi-plot', 20, 12, '<span class="region-l">vector space · toy 2-D</span>', { w: 400, h: 370, cls: 'region hidden' }) +
      VI_CEN.map(function (v, c) {
        return I('rg1-vi-c' + c, VX(v[0]) - VI_CR, VY(v[1]) - VI_CR, VI_CL[c], { w: 2 * VI_CR, h: 2 * VI_CR, cls: 'rg1-cen ' + VI_TN[c] + ' hidden' });
      }).join('') +
      VI_P.map(function (p, k) {
        return I('rg1-vi-p' + k, VX(p.v[0]) - VI_PR, VY(p.v[1]) - VI_PR, '<b id="rg1-vi-p' + k + 'r"></b>',
          { w: 2 * VI_PR, h: 2 * VI_PR, cls: 'rg1-pt gray hidden' });
      }).join('') +
      I('rg1-vi-q', VX(VI_Q[0]) - 13, VY(VI_Q[1]) - 13, 'q', { w: 26, h: 26, cls: 'rg1-q amber hidden' }) +
      I('rg1-vi-miss', VX(VI_P[4].v[0]) + 12, VY(VI_P[4].v[1]) + 10, 'missed!', { cls: 'rg1-tip red hidden' }) +
      I('rg1-vi-cnt', 440, 12, '<div class="hd">distance calculations</div><div class="rg1-big"><b id="rg1-vi-n">0</b><span>for this query</span></div>',
        { w: 340, cls: 'card amber hidden' }) +
      I('rg1-vi-tab', 440, 110, '<div class="hd">find the k = ' + VI_K + ' nearest</div>' +
        '<div class="rg1-tr rg1-thd"><span>method</span><b>calcs</b><b>recall@' + VI_K + '</b></div>' +
        VI_ROWS.map(function (r, k) {
          return '<div class="rg1-tr rg1-off ' + (r[2] === VI_K ? 'green' : 'red') + '" id="rg1-vi-t' + k + '"><span>' + r[0] + '</span><b>' + r[1] +
            '</b><b>' + r[2] + '/' + VI_K + ' · ' + pct(r[2]) + '</b></div>';
        }).join(''), { w: 340, cls: 'card gray hidden' }) +
      I('rg1-vi-big', 440, 278, '<div class="hd">at scale</div><div class="rg1-ct">' + fmt(VI_BIG.n) + ' vectors · ' + fmt(VI_BIG.c) + ' clusters · nprobe ' + VI_BIG.np +
        '<br>' + fmt(VI_BIG.c) + ' + ' + fmt(VI_BIG.np * VI_BIG.n / VI_BIG.c) + ' = <b>' + fmt(VI_BIG.calcs) + '</b> calcs instead of ' + fmt(VI_BIG.n) +
        '<br>≈ <b>' + VI_BIG.x + '× fewer</b>, for a little lost recall</div>', { w: 340, cls: 'card purple hidden' }) +
      moral('rg1-vi-moral', 398, 'Approximate search trades a little recall for a lot of speed'),
    steps: [
      { line: [1, 2, 3, 4, 5, 6], say: '16 stored vectors, drawn in 2-D so we can see them. A real index holds <b>millions</b>, each with hundreds of dimensions.', run: function (a) {
        a.show('rg1-vi-plot rg1-vi-cnt rg1-vi-tab'); a.show(viPts);
        viClusters(a, false); viRow(a, -1); a.text('rg1-vi-n', '0');
      }, wait: 2800 },
      { line: 18, say: 'A query vector <b>q</b> arrives. The goal: find the <b>' + VI_K + ' nearest</b> stored vectors.', run: function (a) {
        a.show('rg1-vi-q'); a.add('rg1-vi-q', 'glow');
      }, wait: 2400 },
      { line: [9, 10, 11, 19], say: '<b>Brute force</b>: measure the distance to every vector — <b>' + VI_P.length + '</b> calculations. The result is always exact.', run: function (a) {
        a.rm('rg1-vi-q', 'glow');
        viLines(a, VI_ALL, []);
        viCount(a, VI_P.length);
        a.later(700, function () { viRanks(a, VI_EXACT); viRow(a, 0); });
      }, wait: 3200 },
      { line: [7, 8, 9], say: 'An <b>index</b> is built once, ahead of time: group the vectors into 4 <b>clusters</b> and keep each cluster’s <b>centre</b>.', run: function (a) {
        viLines(a, [], []); viRanks(a, []); viRow(a, 0);
        viClusters(a, true);
        a.text('rg1-vi-n', '0');
      }, wait: 3000 },
      { line: [12, 13, 14, 21], say: 'Approximate search, <b>nprobe = 1</b>: first compare q with the <b>4 centres</b> only. Cluster ' + VI_CL[VI_CORDER[0]] + ' is closest.', run: function (a) {
        viLines(a, [], range(4)); viCount(a, 4);
        viActive(a, [VI_CORDER[0]]);
        a.add('rg1-vi-c' + VI_CORDER[0], 'glow');
      }, wait: 3000 },
      { line: [15, 16, 17], say: 'Then search <b>only inside ' + VI_CL[VI_CORDER[0]] + '</b>: 4 more calculations, <b>' + VI_R[0].n + '</b> in total — half of brute force.', run: function (a) {
        a.rm(viCens, 'glow'); viActive(a, VI_R[0].near);
        viLines(a, VI_R[0].cand, range(4)); viCount(a, VI_R[0].n);
        a.later(600, function () { viRanks(a, VI_R[0].top); });
      }, wait: 3000 },
      { line: [22, 23], say: 'But the true nearest vector sits just across the border, in cluster B. It was <b>never checked</b>: recall@3 = ' + VI_R[0].hit + '/' + VI_K + '.', run: function (a) {
        viRanks(a, VI_R[0].top);
        a.show('rg1-vi-miss'); a.rm('rg1-vi-p' + VI_EXACT[0], 'rg1-faint'); a.add('rg1-vi-p' + VI_EXACT[0], 'rg1-miss shake');
        viRow(a, 1);
      }, wait: 3400 },
      { line: [20, 21, 14, 15], say: 'Probe the <b>2</b> nearest clusters instead: ' + VI_R[1].n + ' calculations, and all ' + VI_K + ' true neighbours are found.', run: function (a) {
        a.hide('rg1-vi-miss'); a.rm('rg1-vi-p' + VI_EXACT[0], 'rg1-miss shake');
        viActive(a, VI_R[1].near);
        viLines(a, VI_R[1].cand, range(4)); viCount(a, VI_R[1].n);
        a.later(600, function () { viRanks(a, VI_R[1].top); viRow(a, 2); });
      }, wait: 3200 },
      { line: 24, say: 'At scale the saving is huge: <b>' + fmt(VI_BIG.calcs) + '</b> calculations instead of ' + fmt(VI_BIG.n) + ' — about <b>' + VI_BIG.x + '×</b> fewer. nprobe is the speed ↔ recall dial.', run: function (a) {
        viLines(a, [], []);
        a.show('rg1-vi-big');
      }, wait: 3600 },
      { line: [14, 22], say: 'Exact search does not scale. An approximate index is fast and almost always right — measure its recall.', run: function (a) {
        a.show('rg1-vi-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-rag': {
      facts: [
        ['RAG', 'Retrieval-Augmented Generation: find relevant passages first, put them in the prompt, then let the model answer'],
        ['Three steps', '<b>Retrieve</b> (search the knowledge base) → <b>augment</b> (build the prompt) → <b>generate</b> (the model writes the answer)'],
        ['Why not just ask?', 'The model’s knowledge is frozen at training time and never included your private documents'],
        ['Why not fine-tune?', 'Fine-tuning teaches style and skills well, but is slow and costly to update and cannot cite a source. RAG updates by editing documents']
      ],
      pitfalls: [
        'Assuming RAG removes all made-up answers: if retrieval finds the wrong text, the model answers from the wrong text.',
        'Stuffing the whole knowledge base into the prompt: slow, costly, and the key line gets lost.',
        'Not telling the model to answer <b>only</b> from the context and to say when the context has no answer.'
      ],
      uses: [
        'Internal help desks over HR, IT and policy documents.',
        'Customer support over product manuals and past tickets.',
        'Search over contracts, research papers or meeting notes, with links to the sources.'
      ],
      interview: [
        { q: 'What problem does RAG solve?', a: 'It gives a model facts it was never trained on — private, recent or changing data — at question time, and lets the answer cite where each fact came from.' },
        { q: 'RAG or fine-tuning for a company handbook that changes every month?', a: 'RAG. Updates only need a document edit and re-index, answers can cite the page, and access rules can be applied per document. Fine-tuning would need retraining for each change.' },
        { q: 'If a RAG answer is wrong, where do you look first?', a: 'At retrieval: did the right chunk come back in the top k? Most RAG errors are retrieval errors, not generation errors.' }
      ]
    },

    'chunking': {
      facts: [
        ['Chunk', 'A small piece of a document that is embedded, indexed and retrieved on its own'],
        ['Fixed size', 'Cut every N words or tokens — simple, but cuts through sentences and tables'],
        ['Overlap', 'Neighbouring chunks share a few words so a fact near a cut still appears whole in one of them; costs extra storage'],
        ['Structure-aware', 'Split on sentences, paragraphs or headings, then merge small pieces up to a size limit'],
        ['Typical sizes', 'A few hundred tokens per chunk with 10–20% overlap is a common starting point; tune it with an evaluation set']
      ],
      pitfalls: [
        'Chunks so big that one chunk covers many topics and matches everything weakly.',
        'Chunks so small that they lose context, e.g. “It costs $5” with no idea what “it” is.',
        'Losing the title or section heading: add it to each chunk as context or metadata.'
      ],
      uses: [
        'Handbooks and wikis split by heading.',
        'Code split by function or class.',
        'Chat logs or tickets split by message or thread.'
      ],
      interview: [
        { q: 'Why not embed a whole document as one vector?', a: 'One vector for many topics is a blurry average, so it matches questions poorly, and the whole document would then have to go into the prompt. Small chunks match precisely and keep prompts short.' },
        { q: 'What does chunk overlap buy you, and what does it cost?', a: 'It lowers the chance that a fact is split by a cut, because text near a boundary appears in two chunks. It costs more storage and can return near-duplicate chunks.' },
        { q: 'How would you choose a chunk size?', a: 'Start from the document structure and a few hundred tokens, then try several sizes on a set of real questions and keep the one with the best retrieval recall.' }
      ]
    },

    'embeddings-search': {
      facts: [
        ['Embedding', 'A fixed-length vector of numbers from an embedding model; texts with similar meaning get similar vectors'],
        ['Cosine similarity', '<code>a·b / (|a|×|b|)</code> — compares direction only; 1 = same direction, 0 = unrelated'],
        ['Same model', 'Queries and documents must be embedded with the same model, or the scores mean nothing'],
        ['Normalising', 'Scale vectors to length 1 once, and cosine becomes a plain dot product — faster to compute'],
        ['Minimum score', 'Nearest-neighbour search always returns something; a threshold lets you say “no good match”']
      ],
      pitfalls: [
        'Mixing vectors from two embedding models, or changing the model without re-embedding every document.',
        'Trusting every top hit: a best score of 0.13 is still the “top” result.',
        'Expecting embeddings to match exact codes, names or IDs well — keyword search is often better for those.'
      ],
      uses: [
        'Semantic search: questions phrased differently from the documents.',
        'Finding duplicate tickets or near-identical questions.',
        'Recommending similar articles or products.'
      ],
      interview: [
        { q: 'Why can embedding search find a document with no shared words?', a: 'The embedding model maps text to meaning, so “laptop will not turn on” and “computer won’t power up” land close together even though the words differ.' },
        { q: 'Cosine similarity vs dot product?', a: 'Cosine ignores vector length and compares direction only. Dot product also grows with length. On vectors normalised to length 1 they give the same ranking.' },
        { q: 'How do you pick the minimum score?', a: 'Run labelled questions, including ones with no answer, and choose the threshold that best separates good matches from bad ones. It depends on the embedding model.' }
      ]
    },

    'vector-index': {
      facts: [
        ['k-NN', 'Find the k stored vectors closest to the query'],
        ['Brute force (flat)', 'Compare with every vector: exact, cost grows with N — fine up to roughly tens of thousands'],
        ['ANN', 'Approximate nearest neighbours: search only part of the data, much faster, may miss a few true neighbours'],
        ['Cluster index (IVF)', 'Group vectors around centres; at query time search only the <code>nprobe</code> nearest clusters'],
        ['Graph index (HNSW)', 'Each vector links to its neighbours; search walks the graph towards the query'],
        ['recall@k', 'Share of the true top-k that the index returned; the price of speed']
      ],
      pitfalls: [
        'Never measuring recall: compare the index with brute force on a sample of queries.',
        'Setting nprobe (or the graph search width) too low to look fast in a demo.',
        'Forgetting that new vectors must be added and old ones deleted; some indexes need rebuilding as data drifts.'
      ],
      uses: [
        'Semantic search over millions of chunks in milliseconds.',
        'Recommendation: “items similar to this one”.',
        'De-duplication of images, products or documents.'
      ],
      interview: [
        { q: 'When is brute-force search good enough?', a: 'When the collection is small — thousands to tens of thousands of vectors — or when you need guaranteed exact results. It is also the reference for measuring an ANN index’s recall.' },
        { q: 'What does nprobe control in a cluster index?', a: 'How many nearest clusters are searched. Higher nprobe means more calculations but higher recall; lower means faster but more missed neighbours.' },
        { q: 'Why can an approximate index miss the very nearest vector?', a: 'If that vector sits in a cluster whose centre is not among the nearest ones, it is never compared. This happens near cluster borders.' }
      ]
    }
  });
})();
