/* Natural Language Processing track — preprocessing, TF-IDF, n-grams, sentiment, NER, seq2seq.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the same fixed data the code describes, and every
 * step's end state is derived from static per-step data, so fast-forward (a.instant) lands on
 * exactly the same picture as live playback. CSS classes live in track.css (nlp-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (list, p) { return list.map(function (k) { return p + k; }).join(' '); };
  /* number → display text with a real minus sign */
  var num = function (v, d) {
    var s = d === undefined ? String(v) : v.toFixed(d);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  var sgn = function (v, d) { return (v > 0 ? '+' : '') + num(v, d); };
  /* SVG shapes are toggled with nlp-off (the shared .hidden scales, which misplaces SVG) */
  var on = function (a, list) { a.rm(list, 'nlp-off'); };
  var off = function (a, list) { a.add(list, 'nlp-off'); };
  /* a path whose geometry lives in CSS `d`, so it can transition */
  var pth = function (id, d, cls) {
    return '<path id="' + id + '" class="' + cls + '" d="' + d + '" style=\'d: path("' + d + '")\'/>';
  };
  var setD = function (a, id, d) { a.css(id, 'd', 'path("' + d + '")'); };
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  /* monospace token chip width (15px mono) */
  var tw = function (s) { return Math.round(s.length * 9.4 + 26); };

  var S = [];

  /* ======================= 1. Text Preprocessing ======================= */
  var PT = ['the', 'cats', 'were', 'running', 'she', 'studies', 'nlp'];
  var PSTOP = [true, false, true, false, true, false, false];   /* NLTK English stop-words */
  var PKEEP = [1, 3, 5, 6];
  var PSTEM = { 1: 'cat', 3: 'run', 5: 'studi', 6: 'nlp' };      /* PorterStemmer */
  var PLEM = { 1: 'cat', 3: 'run', 5: 'study', 6: 'nlp' };       /* WordNetLemmatizer, pos="v" */
  var PSTEM_T = { 1: 'blue', 3: 'blue', 5: 'red', 6: 'gray' };
  var PLEM_T = { 1: 'blue', 3: 'blue', 5: 'green', 6: 'gray' };
  var PX = (function () {
    var tot = PT.reduce(function (s, t) { return s + tw(t); }, 0) + 12 * (PT.length - 1);
    var x = Math.round((800 - tot) / 2), r = [];
    PT.forEach(function (t) { r.push(x); x += tw(t) + 12; });
    return r;
  })();
  var pcx = function (k) { return PX[k] + tw(PT[k]) / 2; };
  var PSTAGE = ['lowercase', 'strip punct', 'tokenize', 'stop-words', 'stem · lemma'];
  var mk = function (s, c) { return '<span class="' + c + '">' + s + '</span>'; };
  var PTX = [
    mk('T', 'nlp-up') + 'he ' + mk('C', 'nlp-up') + 'ats were ' + mk('RUNNING', 'nlp-up') + ', she studies ' + mk('NLP', 'nlp-up') + '!!',
    'the cats were running, she studies nlp!!',
    'the cats were running' + mk(',', 'nlp-pn') + ' she studies nlp' + mk('!!', 'nlp-pn'),
    'the cats were running she studies nlp'
  ];
  var pAct = function (a, i) {
    range(5).forEach(function (k) {
      a.rm('pp-p' + k, 'nlp-act nlp-done');
      if (k < i) a.add('pp-p' + k, 'nlp-done');
      if (k === i) a.add('pp-p' + k, 'nlp-act');
    });
  };
  var ppRow = function (pre, map, y) {
    return PKEEP.map(function (k) {
      var w = tw(map[k]);
      return I(pre + k, Math.round(pcx(k) - w / 2), y, map[k], { w: w, h: 36, cls: 'nlp-tok hidden' });
    }).join('');
  };
  S.push({
    id: 'text-preprocessing', title: 'Text Preprocessing', pillar: 'Basics', file: 'preprocess.py',
    tag: 'Before a model sees text, a pipeline <b>cleans</b> it into a short list of normalised tokens.',
    code: [
      'import re',
      'from nltk import word_tokenize',
      'from nltk.corpus import stopwords',
      'from nltk.stem import PorterStemmer',
      'from nltk.stem import WordNetLemmatizer',
      '',
      's = ("The Cats were RUNNING, "',
      '     "she studies NLP!!")',
      's = s.lower()',
      's = re.sub(r"[^\\w\\s]", "", s)',
      'toks = word_tokenize(s)',
      'stop = set(stopwords.words("english"))',
      'toks = [t for t in toks if t not in stop]',
      '',
      'stem = PorterStemmer().stem',
      'lem = WordNetLemmatizer().lemmatize',
      'print([stem(t) for t in toks])',
      "# ['cat', 'run', 'studi', 'nlp']",
      'print([lem(t, pos="v") for t in toks])',
      "# ['cat', 'run', 'study', 'nlp']"
    ].join('\n'),
    html: svg() +
      PSTAGE.map(function (s, k) {
        return I('pp-p' + k, 20 + 132 * k, 14, s, { w: 112, h: 28, cls: 'nlp-stp' }) +
          (k < 4 ? I('pp-pa' + k, 20 + 132 * k + 112, 14, '›', { w: 20, h: 28, cls: 'nlp-sep' }) : '');
      }).join('') +
      I('pp-txt', 40, 62, '<span id="pp-txt-t"></span>', { w: 720, h: 54, cls: 'nlp-text hidden' }) +
      I('pp-tl', 20, 158, 'tokens', { cls: 'label hidden' }) +
      PT.map(function (t, k) { return I('pp-t' + k, PX[k], 148, t, { w: tw(t), h: 38, cls: 'nlp-tok hidden' }); }).join('') +
      I('pp-sl', 20, 230, '<b>PorterStemmer</b>', { cls: 'label hidden' }) +
      I('pp-ll', 20, 290, '<b>WordNet lemma</b>', { cls: 'label hidden' }) +
      ppRow('pp-s', PSTEM, 220) + ppRow('pp-l', PLEM, 280) +
      I('pp-sn', PX[6] + tw('nlp') + 10, 220, 'not a word', { cls: 'nlp-note red hidden' }) +
      I('pp-ln', PX[6] + tw('nlp') + 10, 280, 'dictionary form', { cls: 'nlp-note green hidden' }) +
      I('pp-clean', 170, 334, '<span class="nlp-ck">clean tokens</span><code>[\'cat\', \'run\', \'study\', \'nlp\']</code>',
        { w: 460, h: 42, cls: 'nlp-out green hidden' }) +
      moral(398, 'Preprocessing: normalise, split, drop the noise, reduce words to their roots'),
    steps: [
      { line: [6, 7], say: 'Raw text is messy: <b>mixed case</b>, <b>punctuation</b> and filler words.', run: function (a) {
        a.text('pp-txt-t', PTX[0]); a.show('pp-txt');
      }, wait: 2400 },
      { line: 8, say: '<code>lower()</code> makes “Cats”, “cats” and “CATS” the same word.', run: function (a) {
        pAct(a, 0); a.text('pp-txt-t', PTX[1]); a.flash('pp-txt');
      }, wait: 2200 },
      { line: 9, say: 'A regex deletes every character that is not a letter, digit or space.', run: function (a) {
        pAct(a, 1); a.text('pp-txt-t', PTX[2]);
        a.later(1000, function () { a.text('pp-txt-t', PTX[3]); a.flash('pp-txt'); });
      }, wait: 2600 },
      { line: 10, say: '<code>word_tokenize</code> splits the string into a list of <b>7 tokens</b>.', run: function (a) {
        pAct(a, 2); a.show('pp-tl');
        range(7).forEach(function (k) { a.later(k * 110, function () { a.spawn('pp-t' + k, 'pp-txt'); }); });
      }, wait: 2400 },
      { line: [11, 12], say: '<b>Stop-words</b> like “the”, “were”, “she” carry little meaning and are dropped.', run: function (a) {
        pAct(a, 3); a.add('pp-txt', 'dim');
        range(7).forEach(function (k) {
          if (PSTOP[k]) { tone(a, 'pp-t' + k, 'red'); a.add('pp-t' + k, 'nlp-struck'); } else tone(a, 'pp-t' + k, 'blue');
        });
      }, wait: 2500 },
      { line: [14, 16, 17], say: '<b>Stemming</b> chops suffixes by rule: running → run, but studies → <b>studi</b>.', run: function (a) {
        pAct(a, 4); a.show('pp-sl');
        PKEEP.forEach(function (k, i) {
          tone(a, 'pp-s' + k, PSTEM_T[k]);
          a.later(i * 150, function () { a.spawn('pp-s' + k, 'pp-t' + k); });
        });
        a.later(700, function () { a.show('pp-sn'); });
      }, wait: 2700 },
      { line: [15, 18, 19], say: '<b>Lemmatization</b> looks words up in a dictionary: studies → <b>study</b>.', run: function (a) {
        a.show('pp-ll');
        PKEEP.forEach(function (k, i) {
          tone(a, 'pp-l' + k, PLEM_T[k]);
          a.later(i * 150, function () { a.spawn('pp-l' + k, 'pp-t' + k); });
        });
        a.later(700, function () { a.show('pp-ln'); });
      }, wait: 2700 },
      { line: 18, say: 'Seven noisy words became <b>four clean tokens</b>, ready to count or embed.', run: function (a) {
        pAct(a, 5); a.add(ids(PKEEP, 'pp-s') + ' pp-sl pp-sn', 'dim');
        a.add(ids(PKEEP, 'pp-l'), 'glow'); a.show('pp-clean');
      }, wait: 2600 },
      { say: 'Stemming is fast but crude; lemmatization is slower but gives real words.', run: function (a) {
        a.rm(ids(PKEEP, 'pp-l'), 'glow'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Bag of Words & TF-IDF ======================= */
  var TD = ['the cat sat', 'the dog sat', 'the cat ran'];
  var TV = ['cat', 'dog', 'ran', 'sat', 'the'];                   /* sorted, as CountVectorizer does */
  var TN = TD.length;
  var TC = TD.map(function (d) {
    var w = d.split(' ');
    return TV.map(function (v) { return w.filter(function (x) { return x === v; }).length; });
  });
  var TDF = TV.map(function (_, j) { return TC.filter(function (r) { return r[j] > 0; }).length; });
  var TIDF = TDF.map(function (df) { return Math.log((1 + TN) / (1 + df)) + 1; });   /* 1.29 1.69 1.69 1.29 1.00 */
  var TT = TC.map(function (r) { return r.map(function (c, j) { return c * TIDF[j]; }); });
  var TRY = [106, 152, 198];
  var tcx = function (j) { return 262 + 84 * j; };
  var tCell = function (v) { return v === 0 ? '0' : v.toFixed(2); };
  var tTone = function (j) { return TDF[j] === TN ? 'gray' : TDF[j] === 1 ? 'green' : 'blue'; };
  var tCellId = function (k, j) { return 'tf-c' + k + j; };
  var allCells = [];
  range(TN).forEach(function (k) { range(5).forEach(function (j) { allCells.push(tCellId(k, j)); }); });
  S.push({
    id: 'tf-idf', title: 'Bag of Words & TF-IDF', pillar: 'Representation', file: 'tfidf.py',
    tag: 'Turn documents into number vectors: <b>count</b> the words, then <b>down-weight</b> words that are everywhere.',
    code: [
      'from sklearn.feature_extraction.text \\',
      '    import CountVectorizer, TfidfVectorizer',
      '',
      'docs = ["the cat sat",',
      '        "the dog sat",',
      '        "the cat ran"]',
      '',
      'bow = CountVectorizer()',
      'X = bow.fit_transform(docs)',
      'print(bow.get_feature_names_out())',
      "# ['cat' 'dog' 'ran' 'sat' 'the']",
      'print(X.toarray())          # counts',
      '',
      '# idf = ln((1 + n) / (1 + df)) + 1',
      'tv = TfidfVectorizer(norm=None)',
      'T = tv.fit_transform(docs)  # tf * idf',
      'print(tv.idf_.round(2))',
      '# [1.29 1.69 1.69 1.29 1.  ]',
      'print(T.toarray().round(2))'
    ].join('\n'),
    html: svg() +
      I('tf-ml', 262, 40, '<b id="tf-ml-t">counts (bag of words)</b>', { cls: 'label hidden' }) +
      TD.map(function (d, k) {
        return I('tf-d' + k, 24, TRY[k], '<i>d' + k + '</i>' + d, { w: 210, h: 40, cls: 'nlp-doc hidden' });
      }).join('') +
      TV.map(function (v, j) { return I('tf-h' + j, tcx(j), 64, v, { w: 72, h: 34, cls: 'nlp-hdr hidden' }); }).join('') +
      range(TN).map(function (k) {
        return range(5).map(function (j) {
          return I(tCellId(k, j), tcx(j), TRY[k], '<b id="' + tCellId(k, j) + '-t">' + TC[k][j] + '</b>', { w: 72, h: 40, cls: 'nlp-cell hidden' });
        }).join('');
      }).join('') +
      I('tf-il', 24, 250, '<b>idf</b> = ln((1+n)/(1+df)) + 1<br>n = 3 documents', { cls: 'nlp-mono hidden' }) +
      TV.map(function (v, j) {
        return I('tf-i' + j, tcx(j), 248, '<small>df ' + TDF[j] + '</small><b>' + TIDF[j].toFixed(2) + '</b>', { w: 72, h: 44, cls: 'nlp-cell nlp-idf ' + tTone(j) + ' hidden' });
      }).join('') +
      I('tf-f1', 24, 306, '<div class="hd">dog in d1 · rare (df = 1)</div>' +
        '<div class="field"><i>tf × idf = 1 × (ln(4/2) + 1)</i><b>' + TT[1][1].toFixed(2) + '</b></div>', { w: 368, cls: 'card green hidden' }) +
      I('tf-f2', 408, 306, '<div class="hd">the in d1 · everywhere (df = 3)</div>' +
        '<div class="field"><i>tf × idf = 1 × (ln(4/4) + 1)</i><b>' + TT[1][4].toFixed(2) + '</b></div>', { w: 368, cls: 'card gray hidden' }) +
      moral(398, 'TF-IDF: a word matters when it is frequent here but rare elsewhere'),
    steps: [
      { line: [3, 4, 5], say: 'Three tiny documents. Models need numbers, not strings.', run: function (a) {
        range(TN).forEach(function (k) { a.later(k * 150, function () { a.show('tf-d' + k); }); });
      }, wait: 2100 },
      { line: [7, 9, 10], say: 'The vectorizer collects every distinct word into a sorted <b>vocabulary</b> of 5.', run: function (a) {
        var src = [0, 1, 2, 0, 0];
        TV.forEach(function (_, j) { a.later(j * 140, function () { a.spawn('tf-h' + j, 'tf-d' + src[j]); }); });
      }, wait: 2400 },
      { line: [8, 11], say: '<b>Bag of words</b>: each document becomes a row of word counts; order is lost.', run: function (a) {
        a.show('tf-ml');
        range(TN).forEach(function (k) {
          range(5).forEach(function (j) {
            var id = tCellId(k, j);
            tone(a, id, TC[k][j] ? 'blue' : 'gray');
            if (!TC[k][j]) a.add(id, 'nlp-zero');
            a.later(k * 450 + j * 70, function () { a.show(id); });
          });
        });
      }, wait: 2900 },
      { line: 11, say: '<b>the</b> is in every document, yet counts as much as the rare <b>dog</b>.', run: function (a) {
        a.add('tf-h4 tf-c04 tf-c14 tf-c24', 'glow');
        tone(a, 'tf-h4', 'amber');
        a.add('tf-h1 tf-c11', 'glow'); tone(a, 'tf-h1', 'green');
      }, wait: 2800 },
      { line: [13, 16, 17], say: '<b>idf</b> rewards rarity: “the” (df 3) → 1.00, “dog”, “ran” (df 1) → <b>1.69</b>.', run: function (a) {
        a.rm('tf-h4 tf-h1 tf-c04 tf-c14 tf-c24 tf-c11', 'glow'); tone(a, 'tf-h4 tf-h1', '');
        a.show('tf-il');
        TV.forEach(function (_, j) { a.later(j * 120, function () { a.show('tf-i' + j); }); });
      }, wait: 2900 },
      { line: [14, 15], say: 'One cell: <b>dog</b> in d1 = tf 1 × idf (ln(4/2) + 1) = <b>1.69</b>.', run: function (a) {
        a.text('tf-ml-t', 'tf-idf (norm=None)');
        a.show('tf-f1'); a.add('tf-c11 tf-i1', 'glow'); tone(a, 'tf-c11', 'green');
        a.set('tf-c11-t', TT[1][1].toFixed(2));
      }, wait: 2800 },
      { line: [14, 15], say: '<b>the</b> in d1 = 1 × (ln(4/4) + 1) = <b>1.00</b> — the lowest idf possible.', run: function (a) {
        a.rm('tf-c11 tf-i1', 'glow');
        a.show('tf-f2'); a.add('tf-c14 tf-i4', 'glow'); tone(a, 'tf-c14', 'gray');
        a.set('tf-c14-t', TT[1][4].toFixed(2));
      }, wait: 2800 },
      { line: 18, say: 'Every cell becomes tf × idf: rare words like <b>dog</b> and <b>ran</b> now stand out.', run: function (a) {
        a.rm('tf-c14 tf-i4', 'glow');
        range(TN).forEach(function (k) {
          range(5).forEach(function (j) {
            var id = tCellId(k, j);
            a.text(id + '-t', tCell(TT[k][j]));
            if (TC[k][j]) tone(a, id, tTone(j));
            if (TC[k][j] && TDF[j] === 1) a.add(id, 'glow');
          });
        });
      }, wait: 2900 },
      { say: 'TF-IDF vectors feed search engines, clustering and simple classifiers.', run: function (a) {
        a.rm(allCells, 'glow'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. N-gram Language Model ======================= */
  var NT = 'the cat sat on the mat the cat ran to the dog'.split(' ');
  var NB = [], NBC = {};                                          /* unique bigrams in insertion order */
  var NSEEN = [];                                                 /* running count after window k */
  NT.slice(0, -1).forEach(function (w, k) {
    var key = w + ' ' + NT[k + 1];
    if (!(key in NBC)) { NBC[key] = 0; NB.push(key); }
    NBC[key]++;
    NSEEN.push({ i: NB.indexOf(key), n: NBC[key] });
  });
  var NUNI = {}; NT.forEach(function (w) { NUNI[w] = (NUNI[w] || 0) + 1; });
  var NV = Object.keys(NUNI).length;                             /* 8 */
  var NCNT = NUNI.the;                                            /* 4 */
  var NNEXT = ['cat', 'mat', 'dog'];
  var NMLE = NNEXT.map(function (w) { return NBC['the ' + w] / NCNT; });               /* .50 .25 .25 */
  var NSM = NNEXT.map(function (w) { return (NBC['the ' + w] + 1) / (NCNT + NV); });   /* 3/12 2/12 2/12 */
  var NUNSEEN = NV - NNEXT.length;                                /* 5 words never seen after "the" */
  var NSMU = 1 / (NCNT + NV);                                     /* 1/12 */
  var NPDS = 0 / NUNI.dog, NPDS_S = (0 + 1) / (NUNI.dog + NV);    /* P(sat|dog): 0 → 1/9 */
  var ntx = function (k) { return 67 + 56 * k; };
  var NTRACK = 180;
  var NGEN = ['the', 'cat', 'sat', 'on', 'the', 'mat'];
  var ngx = function (i) { return 120 + 76 * i; };
  var nBar = function (a, r, p, txt) {
    a.css('ng-r' + r + '-b', 'width', Math.round(p * NTRACK) + 'px');
    a.text('ng-r' + r + '-v', txt);
  };
  S.push({
    id: 'n-grams', title: 'N-gram Language Model', pillar: 'Language models', file: 'bigram.py',
    tag: 'Predict the next word from the one before it, using nothing but <b>counts</b> of word pairs.',
    code: [
      'from collections import Counter',
      'import random',
      '',
      'toks = ("the cat sat on the mat "',
      '        "the cat ran to the dog").split()',
      'bi = Counter(zip(toks, toks[1:]))',
      'uni = Counter(toks)',
      '',
      'def p(w2, w1):             # P(w2 | w1)',
      '    return bi[w1, w2] / uni[w1]',
      '',
      'p("cat", "the")   # 2/4 = 0.5',
      '',
      'def next_word(w1):',
      '    opts = [b for (a, b) in bi if a == w1]',
      '    ws = [bi[w1, b] for b in opts]',
      '    return random.choices(opts, ws)[0]',
      '',
      'w, out = "the", ["the"]',
      'for _ in range(5):',
      '    w = next_word(w)',
      '    out.append(w)',
      '# e.g. the cat sat on the mat',
      '',
      'p("sat", "dog")   # 0/1 = 0.0  unseen!',
      '',
      '# add-one (Laplace) smoothing, V = 8',
      'def p_s(w2, w1, V=len(uni)):',
      '    return (bi[w1, w2] + 1) / (uni[w1] + V)',
      '',
      'p_s("sat", "dog")  # 1/9 = 0.11'
    ].join('\n'),
    html: svg() +
      I('ng-win', ntx(0) - 5, 53, '', { w: 116, h: 44, cls: 'nlp-win hidden' }) +
      NT.map(function (t, k) { return I('ng-t' + k, ntx(k), 58, t, { w: 50, h: 34, cls: 'nlp-tok nlp-sm hidden' }); }).join('') +
      I('ng-bc', 24, 116, '<div class="hd">bigram counts</div>', { w: 290, h: 196, cls: 'card blue hidden' }) +
      NB.map(function (b, i) {
        return I('ng-b' + i, 36 + (i < 5 ? 0 : 136), 148 + 31 * (i % 5),
          '<span>' + b + '</span><b id="ng-b' + i + '-n">0</b>', { w: 128, h: 26, cls: 'nlp-bg hidden' });
      }).join('') +
      I('ng-pc', 336, 116, '<div class="hd" id="ng-pc-h">P(next | the) = count(the, next) / count(the)</div>', { w: 440, h: 196, cls: 'card purple hidden' }) +
      NNEXT.concat(['unseen ×' + NUNSEEN]).map(function (w, r) {
        return I('ng-r' + r, 348, 152 + 36 * r, '<span class="nlp-bl">' + w + '</span><span class="nlp-bt"><i id="ng-r' + r + '-b"></i></span><b id="ng-r' + r + '-v"></b>',
          { w: 416, h: 28, cls: 'nlp-brow ' + (r === 3 ? 'gray' : 'purple') + ' hidden' });
      }).join('') +
      I('ng-gl', 24, 340, 'generate', { cls: 'label hidden' }) +
      NGEN.map(function (w, i) {
        return I('ng-g' + i, ngx(i), 330, w, { w: 58, h: 34, cls: 'nlp-tok nlp-sm green hidden' }) +
          (i ? I('ng-ga' + i, ngx(i) - 18, 330, '→', { w: 18, h: 34, cls: 'nlp-sep hidden' }) : '');
      }).join('') +
      I('ng-sp', 24, 322, '<div class="nlp-ln">P(“the dog sat”) = P(dog | the) × P(sat | dog) = ' + (NBC['the dog'] / NCNT).toFixed(2) +
        ' × <b>0/1</b> = <b class="nlp-bad">' + NPDS + '</b> — never seen “dog sat”</div>' +
        '<div class="nlp-ln hidden" id="ng-sp2">add-one: P(sat | dog) = (0 + 1) / (1 + 8) = <b class="nlp-good">' + NPDS_S.toFixed(2) + '</b> — small, but never zero</div>',
        { w: 752, h: 64, cls: 'nlp-out red hidden' }) +
      moral(398, 'N-grams: next-word odds from counts; smoothing keeps unseen pairs possible'),
    steps: [
      { line: [3, 4], say: 'A tiny corpus of <b>12 tokens</b>.', run: function (a) {
        NT.forEach(function (_, k) { a.later(k * 70, function () { a.show('ng-t' + k); }); });
      }, wait: 2000 },
      { line: 5, say: 'Slide a window of two words along the text and <b>count every bigram</b>.', run: function (a) {
        a.show('ng-win ng-bc');
        NSEEN.forEach(function (s, k) {
          a.later(k * 230, function () {
            a.move('ng-win', ntx(k) - 5, 53);
            a.show('ng-b' + s.i); a.set('ng-b' + s.i + '-n', String(s.n));
          });
        });
      }, wait: 3400 },
      { line: 6, say: '“the” occurs <b>4</b> times; it is followed by cat, mat, cat and dog.', run: function (a) {
        a.hide('ng-win');
        NT.forEach(function (w, k) {
          if (w === 'the') { tone(a, 'ng-t' + k, 'amber'); a.add('ng-t' + k, 'glow'); }
          else if (k > 0 && NT[k - 1] === 'the') tone(a, 'ng-t' + k, 'purple');
        });
        NB.forEach(function (b, i) { if (b.indexOf('the ') === 0) a.add('ng-b' + i, 'nlp-hit'); });
      }, wait: 2600 },
      { line: [8, 9, 11], say: 'Divide: P(cat | the) = 2/4 = <b>0.50</b>, P(mat | the) = P(dog | the) = 0.25.', run: function (a) {
        a.rm(ids(range(12), 'ng-t'), 'glow');
        a.show('ng-pc');
        NNEXT.forEach(function (w, r) {
          a.show('ng-r' + r);
          a.later(r * 200, function () { nBar(a, r, NMLE[r], NBC['the ' + w] + '/' + NCNT + ' = ' + NMLE[r].toFixed(2)); });
        });
      }, wait: 2900 },
      { line: [13, 14, 15, 16, 18, 19, 20, 21, 22], say: 'Generate: <b>sample</b> each next word from these odds, then feed it back in.', run: function (a) {
        a.show('ng-gl'); a.show('ng-g0');
        range(5).forEach(function (i) {
          a.later(300 + i * 380, function () { a.show('ng-ga' + (i + 1)); a.spawn('ng-g' + (i + 1), 'ng-g' + i); });
        });
      }, wait: 3200 },
      { line: 24, say: 'Sparsity: “dog sat” was never seen, so the <b>whole sentence</b> gets P = 0.', run: function (a) {
        a.hide(ids(range(6), 'ng-g') + ' ' + 'ng-ga1 ng-ga2 ng-ga3 ng-ga4 ng-ga5' + ' ng-gl');
        tone(a, 'ng-t11', 'red'); a.add('ng-t11', 'glow');
        a.show('ng-sp');
      }, wait: 3000 },
      { line: [26, 27, 28, 30], say: '<b>Add-one smoothing</b> adds 1 to every count, so no pair is impossible.', run: function (a) {
        a.rm('ng-t11', 'glow');
        a.show('ng-sp2'); tone(a, 'ng-sp', 'green');
        a.text('ng-pc-h', 'P(next | the) = (count + 1) / (4 + V=8)');
        a.show('ng-r3');
        NNEXT.forEach(function (w, r) { nBar(a, r, NSM[r], (NBC['the ' + w] + 1) + '/12 = ' + NSM[r].toFixed(2)); });
        nBar(a, 3, NSMU, '1/12 = ' + NSMU.toFixed(2) + ' each');
      }, wait: 3200 },
      { say: 'Real models use longer n-grams, smarter smoothing — or neural nets.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Sentiment Analysis ======================= */
  var SW = [['not bad', 3.1], ['great', 2.1], ['love', 1.6], ['intercept', -0.2],
    ['not', -0.4], ['boring', -1.5], ['bad', -1.8], ['terrible', -2.4]];
  var SWI = {}; SW.forEach(function (w, i) { SWI[w[0]] = i; });
  var SB = -0.2;
  var sig = function (z) { return 1 / (1 + Math.exp(-z)); };
  /* review states: words (with the key that carries a weight, if any), extra bigram chips */
  var SR = [
    { words: [['great', 'great'], ['film,'], ['I'], ['love', 'love'], ['it']], bi: [] },
    { words: [['terrible,', 'terrible'], ['boring', 'boring'], ['plot']], bi: [] },
    { words: [['not', 'not'], ['bad', 'bad'], ['at'], ['all']], bi: [] },
    { words: [['not', 'not'], ['bad', 'bad'], ['at'], ['all']], bi: ['not bad'] }
  ];
  SR.forEach(function (r) {
    r.keys = r.words.filter(function (w) { return w[1]; }).map(function (w) { return w[1]; }).concat(r.bi);
    r.z = Math.round((r.keys.reduce(function (s, k) { return s + SW[SWI[k]][1]; }, 0) + SB) * 10) / 10;
    r.p = sig(r.z);
    r.sum = r.keys.map(function (k, i) {
      var v = SW[SWI[k]][1];
      return i === 0 ? num(v, 1) : (v < 0 ? ' − ' + (-v).toFixed(1) : ' + ' + v.toFixed(1));
    }).join('') + ' − 0.2 = <b>' + num(r.z, 1) + '</b>';
  });
  /* 3.5 → .97, −4.1 → .02, −2.4 → .08, 0.7 → .67 */
  var srHtml = function (r) {
    return r.words.map(function (w) {
      var v = w[1] ? SW[SWI[w[1]]][1] : 0;
      return '<span class="nlp-w' + (w[1] ? (v > 0 ? ' nlp-pos' : ' nlp-neg') : '') + '">' + w[0] +
        '<em>' + (w[1] ? sgn(v, 1) : '0') + '</em></span>';
    }).join('') + r.bi.map(function (b) {
      return '<span class="nlp-w nlp-pos nlp-bichip">“' + b + '”<em>' + sgn(SW[SWI[b]][1], 1) + '</em></span>';
    }).join('');
  };
  var SZX = function (z) { return 594 + (z + 5) * 17.2; };
  var SPY = function (p) { return 330 - p * 150; };
  var sCurve = (function () {
    var d = '';
    for (var z = -5; z <= 5.001; z += 0.25) d += (d ? ' L ' : 'M ') + SZX(z).toFixed(1) + ' ' + SPY(sig(z)).toFixed(1);
    return d;
  })();
  var sState = function (a, r, wrong) {
    var R = SR[r], x = SZX(R.z), y = SPY(R.p), pos = R.p > 0.5;
    a.text('sa-rv-t', srHtml(R));
    a.rm(ids(range(SW.length), 'sa-w'), 'glow');
    a.add(R.keys.map(function (k) { return 'sa-w' + SWI[k]; }).concat(['sa-w3']), 'glow');
    a.text('sa-sum-t', R.sum);
    a.move('sa-dot', x - 7, y - 7);
    setD(a, 'sa-gv', 'M ' + x.toFixed(1) + ' 330 L ' + x.toFixed(1) + ' ' + y.toFixed(1));
    setD(a, 'sa-gh', 'M 594 ' + y.toFixed(1) + ' L ' + x.toFixed(1) + ' ' + y.toFixed(1));
    a.text('sa-res', (pos ? 'positive' : 'negative') + ' · p = ' + R.p.toFixed(2) + (wrong ? ' ✗' : ''));
    tone(a, 'sa-res', wrong ? 'red' : pos ? 'green' : 'red');
    tone(a, 'sa-dot', pos ? 'green' : 'red');
    a.text('sa-calc', 'σ(' + num(R.z, 1) + ') = 1 / (1 + e<sup>' + (R.z > 0 ? '−' : '') + Math.abs(R.z).toFixed(1) + '</sup>) = <b>' + R.p.toFixed(2) + '</b>');
  };
  var STRAIN = [['“a great, fun ride”', '+', 'green'], ['“boring and too long”', '−', 'red'], ['“I love this film”', '+', 'green']];
  S.push({
    id: 'sentiment-analysis', title: 'Sentiment Analysis', pillar: 'Classification', file: 'sentiment.py',
    tag: 'Is a review positive or negative? Add up learned <b>word weights</b> and squash the total into a probability.',
    code: [
      'import numpy as np',
      'from sklearn.feature_extraction.text \\',
      '    import CountVectorizer',
      'from sklearn.linear_model \\',
      '    import LogisticRegression',
      '',
      'vec = CountVectorizer(ngram_range=(1, 2))',
      'X = vec.fit_transform(reviews)',
      'clf = LogisticRegression().fit(X, labels)',
      '',
      '# a few learned weights (others ~ 0):',
      '# great +2.1  love +1.6  boring -1.5',
      '# terrible -2.4  bad -1.8  not -0.4',
      '# "not bad" +3.1   intercept -0.2',
      '',
      'def score(text):',
      '    x = vec.transform([text])',
      '    z = x @ clf.coef_.T + clf.intercept_',
      '    p = 1 / (1 + np.exp(-z))  # sigmoid',
      '    return p   # = predict_proba(x)[:, 1]',
      '',
      'score("great film, I love it")',
      '# z = 2.1 + 1.6 - 0.2 = 3.5 -> 0.97',
      'score("terrible, boring plot")',
      '# z = -2.4 - 1.5 - 0.2 = -4.1 -> 0.02',
      'score("not bad at all")',
      '# -0.4 - 1.8 + 3.1 - 0.2 = 0.7 -> 0.67'
    ].join('\n'),
    html: svg(
      '<path id="sa-ax" class="nlp-axis nlp-off" d="M 594 330 L 772 330 M 594 330 L 594 174"/>' +
      '<path id="sa-half" class="nlp-half nlp-off" d="M 594 255 L 772 255"/>' +
      '<path id="sa-curve" class="nlp-curve nlp-off" d="' + sCurve + '"/>' +
      pth('sa-gv', 'M 680 330 L 680 255', 'nlp-guide nlp-off') +
      pth('sa-gh', 'M 594 255 L 680 255', 'nlp-guide nlp-off')
    ) +
      I('sa-wc', 20, 62, '<div class="hd">learned weights</div>', { w: 264, h: 288, cls: 'card gray hidden' }) +
      SW.map(function (w, i) {
        var v = w[1], bw = Math.round(Math.abs(v) * 17);
        return I('sa-w' + i, 28, 98 + 30 * i, '<span class="nlp-fn">' + w[0] + '</span><span class="nlp-dv"><i style="' +
          (v > 0 ? 'left:50%' : 'right:50%') + ';width:' + bw + 'px"></i></span><b>' + sgn(v, 1) + '</b>',
          { w: 248, h: 24, cls: 'nlp-wrow ' + (i === 3 ? 'gray' : v > 0 ? 'green' : 'red') + ' hidden' });
      }).join('') +
      STRAIN.map(function (t, i) {
        return I('sa-tr' + i, 150, 110 + 58 * i, t[0] + '<b>' + t[1] + '</b>', { w: 236, h: 40, cls: 'nlp-doc nlp-train ' + t[2] + ' hidden' });
      }).join('') +
      I('sa-clf', 500, 158, '<small>train</small><b>Logistic<br>Regression</b>', { w: 150, h: 76, cls: 'nlp-box purple hidden' }) +
      I('sa-rv', 304, 62, '<div class="hd">review</div><div class="nlp-ws" id="sa-rv-t"></div>', { w: 472, h: 84, cls: 'card blue hidden' }) +
      I('sa-sum', 304, 166, '<div class="hd">z = Σ weights + intercept</div><div class="nlp-mono nlp-big" id="sa-sum-t"></div>', { w: 272, h: 72, cls: 'card amber hidden' }) +
      I('sa-res', 304, 262, '', { w: 272, h: 36, cls: 'nlp-res hidden' }) +
      I('sa-calc', 304, 310, '', { w: 272, cls: 'nlp-mono nlp-center hidden' }) +
      I('sa-pl1', 580, 174, '1', { cls: 'nlp-tick hidden' }) +
      I('sa-pl5', 570, 249, '0.5', { cls: 'nlp-tick hidden' }) +
      I('sa-pl0', 580, 323, '0', { cls: 'nlp-tick hidden' }) +
      I('sa-zl', 680, 336, 'z →', { cls: 'nlp-tick hidden' }) +
      I('sa-sl', 610, 166, 'sigmoid', { cls: 'nlp-tick hidden' }) +
      I('sa-dot', SZX(0) - 7, SPY(0.5) - 7, '', { w: 14, h: 14, cls: 'nlp-dot green hidden' }) +
      moral(398, 'Sentiment: weigh the words, add them up, squash with a sigmoid'),
    steps: [
      { line: [6, 7, 8], say: 'Reviews labelled + or − train a <b>logistic regression</b> on word counts.', run: function (a) {
        a.show('sa-clf');
        STRAIN.forEach(function (t, i) {
          a.later(i * 260, function () { a.show('sa-tr' + i); });
          a.later(700 + i * 260, function () { a.send('sa-tr' + i, 'sa-clf', t[1], t[1] === '+' ? 'ok' : 'bad'); });
        });
      }, wait: 2900 },
      { line: [10, 11, 12, 13], say: 'Training gives each word (and the pair “not bad”) a <b>weight</b>, + or −.', run: function (a) {
        a.hide(ids(range(3), 'sa-tr') + ' sa-clf'); a.show('sa-wc');
        SW.forEach(function (_, i) { a.later(i * 110, function () { a.show('sa-w' + i); }); });
      }, wait: 2700 },
      { line: [16, 21], say: 'A new review: <b>great +2.1</b> and <b>love +1.6</b> count; other words ≈ 0.', run: function (a) {
        a.show('sa-rv'); sState(a, 0);
      }, wait: 2700 },
      { line: [17, 22], say: 'Add the weights and the intercept: z = 2.1 + 1.6 − 0.2 = <b>3.5</b>.', run: function (a) {
        a.show('sa-sum'); a.flash('sa-sum-t');
      }, wait: 2500 },
      { line: [18, 19, 22], say: 'The <b>sigmoid</b> turns z into a probability: 1 / (1 + e<sup>−3.5</sup>) = <b>0.97</b> → positive.', run: function (a) {
        on(a, 'sa-ax sa-curve sa-half sa-gv sa-gh');
        a.show('sa-pl1 sa-pl5 sa-pl0 sa-zl sa-sl sa-dot sa-res sa-calc');
      }, wait: 2900 },
      { line: [23, 24], say: '“terrible, boring plot”: z = −2.4 − 1.5 − 0.2 = <b>−4.1</b> → p = 0.02, negative.', run: function (a) {
        sState(a, 1); a.flash('sa-res');
      }, wait: 2800 },
      { line: 25, say: '“not bad at all”: single words give z = <b>−2.4</b> → 0.08 — wrongly negative.', run: function (a) {
        sState(a, 2, true); a.flash('sa-res', 'shake');
      }, wait: 2900 },
      { line: [6, 25, 26], say: 'Bigrams (<code>ngram_range=(1, 2)</code>) add “not bad” +3.1: z = <b>0.7</b> → 0.67, positive.', run: function (a) {
        sState(a, 3); a.flash('sa-res');
      }, wait: 3000 },
      { say: 'Words like “not” flip meaning, so good models read phrases, not lone words.', run: function (a) {
        a.rm(ids(range(SW.length), 'sa-w'), 'glow'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Named Entity Recognition ======================= */
  var ET = ['Sundar', 'Pichai', 'visited', 'Mumbai', 'in', 'May', '2024'];
  var EG = ['B-PERSON', 'I-PERSON', 'O', 'B-GPE', 'O', 'B-DATE', 'I-DATE'];
  var ETONE = { PERSON: 'purple', GPE: 'green', DATE: 'amber' };
  var etone = function (k) { return EG[k] === 'O' ? 'gray' : ETONE[EG[k].slice(2)]; };
  /* entities = a B tag plus the I tags that follow it */
  var EENT = (function () {
    var out = [];
    EG.forEach(function (g, k) {
      if (g.charAt(0) === 'B') out.push({ from: k, to: k, label: g.slice(2) });
      else if (g.charAt(0) === 'I') out[out.length - 1].to = k;
    });
    out.forEach(function (e) { e.text = ET.slice(e.from, e.to + 1).join(' '); });
    return out;
  })();
  var ecx = function (k) { return 100 + 100 * k; };
  var eTag = function (a, k) {
    a.move('ne-scan', ecx(k) - 49, 112);
    tone(a, 'ne-t' + k, etone(k));
    a.show('ne-g' + k);
  };
  S.push({
    id: 'ner', title: 'Named Entity Recognition', pillar: 'Sequence labelling', file: 'ner.py',
    tag: 'Find the <b>names, places and dates</b> in a sentence by giving every token a B / I / O tag.',
    code: [
      'import spacy',
      'nlp = spacy.load("en_core_web_sm")',
      '',
      'doc = nlp("Sundar Pichai visited "',
      '          "Mumbai in May 2024")',
      '',
      'for tok in doc:                # BIO tags',
      '    print(tok.text, tok.ent_iob_,',
      '          tok.ent_type_)',
      '# Sundar B PERSON   Pichai I PERSON',
      '# visited O   Mumbai B GPE   in O',
      '# May B DATE   2024 I DATE',
      '',
      'for ent in doc.ents:',
      '    print(ent.text, ent.label_)',
      '# Sundar Pichai PERSON',
      '# Mumbai GPE      (city / country)',
      '# May 2024 DATE'
    ].join('\n'),
    html: svg() +
      I('ne-leg', 0, 58, '<b>B</b> = begins an entity · <b>I</b> = inside it · <b>O</b> = outside', { w: 800, cls: 'label nlp-center hidden' }) +
      EENT.map(function (e, i) {
        return I('ne-sp' + i, ecx(e.from) - 49, 98, '<b class="nlp-spl">' + e.label + '</b>',
          { w: (e.to - e.from + 1) * 100 - 2, h: 118, cls: 'nlp-span ' + ETONE[e.label] + ' hidden' });
      }).join('') +
      I('ne-scan', ecx(0) - 49, 112, '', { w: 98, h: 100, cls: 'nlp-scan hidden' }) +
      ET.map(function (t, k) {
        return I('ne-t' + k, ecx(k) - 44, 120, t, { w: 88, h: 40, cls: 'nlp-tok hidden' }) +
          I('ne-g' + k, ecx(k) - 44, 176, EG[k], { w: 88, h: 28, cls: 'nlp-tag ' + etone(k) + ' hidden' });
      }).join('') +
      I('ne-out', 220, 240, '<div class="hd">doc.ents → (entity, label)</div>' +
        EENT.map(function (e, i) {
          return '<div class="field nlp-ef hidden" id="ne-o' + i + '"><i>' + e.text + '</i><b class="nlp-lab ' + ETONE[e.label] + '">' + e.label + '</b></div>';
        }).join(''), { w: 360, cls: 'card blue hidden' }) +
      moral(398, 'NER: tag each token B / I / O, then group the tags into entities'),
    steps: [
      { line: [3, 4], say: 'spaCy splits the sentence into <b>7 tokens</b>.', run: function (a) {
        ET.forEach(function (_, k) { a.later(k * 100, function () { a.show('ne-t' + k); }); });
      }, wait: 2100 },
      { line: [6, 7, 8], say: 'The model tags each token in turn: “Sundar” <b>begins</b> a PERSON.', run: function (a) {
        a.show('ne-leg ne-scan'); eTag(a, 0);
      }, wait: 2600 },
      { line: 9, say: '“Pichai” continues the same name, so it is <b>I-PERSON</b>, not a new B.', run: function (a) {
        eTag(a, 1);
      }, wait: 2400 },
      { line: 10, say: '“visited” and “in” are <b>O</b>; “Mumbai” begins a <b>GPE</b> (city or country).', run: function (a) {
        [2, 3, 4].forEach(function (k, i) { a.later(i * 450, function () { eTag(a, k); }); });
      }, wait: 2800 },
      { line: 11, say: '“May 2024” is one date: <b>B-DATE</b> then <b>I-DATE</b>.', run: function (a) {
        [5, 6].forEach(function (k, i) { a.later(i * 450, function () { eTag(a, k); }); });
      }, wait: 2500 },
      { line: 13, say: 'Each B plus the I’s after it forms one <b>entity span</b>.', run: function (a) {
        a.hide('ne-scan');
        EENT.forEach(function (_, i) { a.later(i * 250, function () { a.show('ne-sp' + i); }); });
      }, wait: 2600 },
      { line: [14, 15, 16, 17], say: '<code>doc.ents</code> returns the spans as <b>(entity, label)</b> pairs.', run: function (a) {
        a.show('ne-out');
        EENT.forEach(function (e, i) {
          a.later(200 + i * 380, function () {
            a.send('ne-sp' + i, 'ne-out', e.text, '');
            a.show('ne-o' + i);
          });
        });
      }, wait: 3000 },
      { say: 'Search, résumé parsing and news tagging all start with NER.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Seq2Seq Translation ======================= */
  var QS = ['i', 'am', 'a', 'student'];
  var QI = ['<sos>', 'je', 'suis', 'étudiant'];
  var QO = ['je', 'suis', 'étudiant', '<eos>'];
  var qex = function (k) { return 20 + 84 * k; };
  var qdx = function (k) { return 436 + 84 * k; };
  var QCW = 66;
  /* fixed "hidden state" shading for each GRU step (enc 0..3, dec 4..7) */
  var QH = [[.9, .2, .5, .3, .7], [.4, .8, .3, .6, .5], [.5, .6, .2, .9, .3], [.8, .3, .7, .5, .9],
    [.7, .4, .8, .4, .6], [.3, .9, .5, .2, .7], [.6, .5, .9, .3, .4], [.2, .3, .4, .8, .5]];
  var hv = function (v) {
    return '<span class="nlp-hv">' + v.map(function (o) { return '<i style="opacity:' + o + '"></i>'; }).join('') + '</span>';
  };
  var qcell = function (id, x, h) { return I(id, x, 234, '<b>GRU</b>' + hv(h), { w: QCW, h: 50, cls: 'nlp-cell2 hidden' }); };
  var qBeam = function (k) {
    var x1 = qdx(2) + 33, x2 = qex(k) + 33;
    return 'M ' + x1 + ' 168 Q ' + ((x1 + x2) / 2) + ' 44 ' + x2 + ' 232';
  };
  var qDec = function (a, k) {
    if (k > 0) {
      a.rm('sq-d' + (k - 1), 'nlp-on'); a.add('sq-d' + (k - 1), 'nlp-done');
      a.draw('sq-fb' + (k - 1)); a.show('sq-i' + k);
      a.send('sq-o' + (k - 1), 'sq-i' + k, QO[k - 1], '');
    }
    a.show('sq-d' + k); a.add('sq-d' + k, 'nlp-on');
    a.draw('sq-dh' + k + ' sq-di' + k);
    a.later(500, function () { a.draw('sq-do' + k); a.show('sq-o' + k); });
  };
  S.push({
    id: 'seq2seq', title: 'Seq2Seq Translation', pillar: 'Generation', file: 'translate.py',
    tag: 'An <b>encoder</b> reads the sentence into a vector; a <b>decoder</b> writes the translation one word at a time.',
    code: [
      'import torch',
      '# enc_emb, enc_gru, dec_emb, dec_gru, fc:',
      '# trained nn.Embedding / nn.GRU / nn.Linear',
      'ids = lambda v, w: torch.tensor([[v[w]]])',
      '',
      'h = torch.zeros(1, 1, H)        # encoder',
      'for w in ["i", "am", "a", "student"]:',
      '    _, h = enc_gru(enc_emb(ids(src, w)), h)',
      'context = h     # sentence -> one vector',
      '',
      'y, out = "<sos>", []            # decoder',
      'while y != "<eos>":',
      '    o, h = dec_gru(dec_emb(ids(tgt, y)), h)',
      '    y = itos[fc(o).argmax().item()]',
      '    out.append(y)   # fed back as input',
      'print(out)',
      "# ['je', 'suis', 'étudiant', '<eos>']",
      '',
      '# attention: each decoder step can also',
      '# look back at EVERY encoder state h1..h4'
    ].join('\n'),
    html: svg(
      range(4).map(function (k) { return '<path id="sq-at' + k + '" class="nlp-beam nlp-off" d="' + qBeam(k) + '"/>'; }).join('') +
      range(4).map(function (k) {
        var ex = qex(k) + 33, dx = qdx(k) + 33;
        return wire('sq-ei' + k, 'M ' + ex + ' 322 L ' + ex + ' 287') +
          (k < 3 ? wire('sq-eh' + k, 'M ' + (qex(k) + QCW) + ' 259 L ' + (qex(k + 1) - 2) + ' 259', { cls: 'nlp-hw' }) : '') +
          wire('sq-di' + k, 'M ' + dx + ' 322 L ' + dx + ' 287') +
          wire('sq-dh' + k, 'M ' + (k ? qdx(k - 1) + QCW : 422) + ' 259 L ' + (qdx(k) - 2) + ' 259', { cls: 'nlp-hw' }) +
          wire('sq-do' + k, 'M ' + dx + ' 232 L ' + dx + ' 200') +
          (k < 3 ? wire('sq-fb' + k, 'M ' + (qdx(k) + QCW - 2) + ' 184 C ' + (qdx(k) + 76) + ' 194, ' + (qdx(k) + 74) + ' 324, ' + (qdx(k + 1) - 2) + ' 336', { cls: 'nlp-fb' }) : '');
      }).join('') +
      wire('sq-ec', 'M 338 259 L 350 259', { cls: 'nlp-hw' })
    ) +
      I('sq-er', 10, 200, '<span class="region-l">encoder · English</span>', { w: 338, h: 170, cls: 'region hidden' }) +
      I('sq-dr', 428, 136, '<span class="region-l" style="left:auto;right:13px">decoder · French</span>', { w: 362, h: 234, cls: 'region hidden' }) +
      range(4).map(function (k) {
        return I('sq-s' + k, qex(k), 322, QS[k], { w: QCW, h: 30, cls: 'nlp-tok nlp-xs blue hidden' }) +
          qcell('sq-e' + k, qex(k), QH[k]) +
          I('sq-i' + k, qdx(k), 322, esc(QI[k]), { w: QCW, h: 30, cls: 'nlp-tok nlp-xs ' + (k ? 'green' : 'gray') + ' hidden' }) +
          qcell('sq-d' + k, qdx(k), QH[4 + k]) +
          I('sq-o' + k, qdx(k), 170, esc(QO[k]), { w: QCW, h: 30, cls: 'nlp-tok nlp-xs ' + (k < 3 ? 'green' : 'gray') + ' hidden' });
      }).join('') +
      I('sq-ctx', 352, 234, '<small>context</small>' + hv(QH[3]), { w: 70, h: 50, cls: 'nlp-cell2 nlp-ctx purple hidden' }) +
      I('sq-cn', 150, 156, 'the whole sentence,<br>squeezed into <b>one vector</b>', { cls: 'label nlp-r hidden', w: 266 }) +
      I('sq-res', 436, 374, 'out → <b>je suis étudiant</b>', { w: 318, cls: 'label nlp-center hidden' }) +
      I('sq-an', 20, 40, '<b>attention</b>: the decoder looks back at <b>every</b> encoder state,<br>not just the context (see AI track → Attention)', { cls: 'label nlp-att hidden' }) +
      moral(398, 'Seq2seq: encode the whole input, then decode one token at a time'),
    steps: [
      { line: 6, say: 'Translate <b>“I am a student”</b>: the encoder receives the English tokens.', run: function (a) {
        a.show('sq-er');
        range(4).forEach(function (k) { a.later(k * 120, function () { a.show('sq-s' + k); }); });
      }, wait: 2100 },
      { line: [5, 6, 7], say: 'The encoder GRU reads one token at a time, passing hidden state <b>h</b> on.', run: function (a) {
        range(4).forEach(function (k) {
          a.later(k * 520, function () {
            if (k) { a.rm('sq-e' + (k - 1), 'nlp-on'); a.add('sq-e' + (k - 1), 'nlp-done'); a.draw('sq-eh' + (k - 1)); }
            a.draw('sq-ei' + k); a.show('sq-e' + k); a.add('sq-e' + k, 'nlp-on');
          });
        });
      }, wait: 3000 },
      { line: 8, say: 'The last <b>h</b> is the <b>context</b>: the whole sentence squeezed into one vector.', run: function (a) {
        a.rm('sq-e3', 'nlp-on'); a.add('sq-e3', 'nlp-done');
        a.draw('sq-ec'); a.spawn('sq-ctx', 'sq-e3'); a.add('sq-ctx', 'glow'); a.show('sq-cn');
      }, wait: 2600 },
      { line: [10, 11, 12, 13], say: 'The decoder starts from the context and <b>&lt;sos&gt;</b>, and predicts <b>je</b>.', run: function (a) {
        a.rm('sq-ctx', 'glow'); a.add('sq-cn', 'dim');
        a.show('sq-dr sq-i0'); qDec(a, 0);
      }, wait: 2700 },
      { line: [12, 13, 14], say: 'Each output is <b>fed back</b> as the next input: je → <b>suis</b>.', run: function (a) {
        qDec(a, 1);
      }, wait: 2400 },
      { line: [12, 13, 14], say: 'suis → <b>étudiant</b>. Output length need not match the input (4 words → 3).', run: function (a) {
        qDec(a, 2);
      }, wait: 2600 },
      { line: [11, 15, 16], say: 'It predicts <b>&lt;eos&gt;</b>, so the loop stops: “je suis étudiant”.', run: function (a) {
        qDec(a, 3);
        a.later(700, function () { a.rm('sq-d3', 'nlp-on'); a.add('sq-d3', 'nlp-done'); a.show('sq-res'); });
      }, wait: 2800 },
      { line: [18, 19], say: 'With <b>attention</b>, each decoder step can look back at every encoder state.', run: function (a) {
        a.hide('sq-cn'); a.show('sq-an');
        on(a, ids(range(4), 'sq-at')); a.add('sq-d2 sq-o2', 'glow');
      }, wait: 3200 },
      { say: 'This encoder–decoder idea, plus attention, grew into the Transformer.', run: function (a) {
        a.rm('sq-d2 sq-o2', 'glow'); a.hide('sq-res'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.NLP_SCENES = S;
})();
