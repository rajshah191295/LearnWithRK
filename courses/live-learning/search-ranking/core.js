/* Search & Ranking track: Foundations lessons (level 'core').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one draw(a, k) that paints the full end state of step k (shows exactly the listed items and
 * resets every class and text it touches), so jumping lands on the same picture as playback.
 * Every class and id starts with tsrk- (CSS: core.css holds the shared pieces).
 * window.TSRK holds small helpers that intermediate.js, advanced.js and realworld.js reuse (core.js loads first).
 * People, companies and figures are fictional examples. Numbers come from the fixed data below; checks throw if they drift. */
(function () {
  'use strict';
  var I = LL.item;
  var K = window.TSRK = {};
  K.TONES = 'gray blue green red amber purple';
  K.tone = function (a, ids, t) { a.rm(ids, K.TONES); if (t) a.add(ids, t); };
  K.range = function (n) { var r = []; for (var i = 0; i < n; i++) r.push(i); return r; };
  K.check = function (ok, name) { if (!ok) throw new Error('search-ranking ' + name + ': data drifted'); };
  K.f = function (v, d) { return v.toFixed(d === undefined ? 3 : d); };
  K.sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  K.pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  K.cell = function (w, html, cls, id) {
    return '<span class="tsrk-c' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + (w ? ' style="width:' + w + 'px"' : '') + '>' + html + '</span>';
  };
  /* A lesson builder: every item it makes is registered, so paint(a, keys) shows exactly those keys. */
  K.builder = function (prefix) {
    var all = [];
    var B = {
      id: function (k) { return prefix + k; },
      ids: function (keys) { return keys.map(function (k) { return prefix + k; }); },
      item: function (k, x, y, html, o) {
        o = o || {}; all.push(prefix + k);
        return I(prefix + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      note: function (k, x, y, w) {
        all.push(prefix + k);
        return I(prefix + k, x, y, '<span id="' + prefix + k + 't"></span>', { w: w, cls: 'tsrk-note hidden' });
      },
      moral: function (k, y, text) {
        all.push(prefix + k);
        return I(prefix + k, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' });
      },
      paint: function (a, keys) {
        var on = B.ids(keys);
        var off = all.filter(function (x) { return on.indexOf(x) < 0; });
        if (off.length) a.hide(off);
        if (on.length) a.show(on);
      },
      say: function (a, k, t, html) { K.tone(a, prefix + k, t); a.text(prefix + k + 't', html); }
    };
    return B;
  };
  /* step factory: run = R(k) calls draw(a, k) */
  K.steps = function (draw) { return function (k) { return function (a) { draw(a, k); }; }; };

  var S = [];

  /* ======================= 1. The inverted index ======================= */
  var II_DOCS = ['red running shoes', 'blue running jacket', 'red rain jacket', 'trail running shoes'];
  var II_W = II_DOCS.map(function (s) { return s.split(' '); });
  var II_T = [], II_P = {};
  II_W.forEach(function (ws, d) {
    ws.forEach(function (w) {
      if (!II_P[w]) { II_P[w] = []; II_T.push(w); }
      if (II_P[w].indexOf(d) < 0) II_P[w].push(d);
    });
  });
  var II_AND = II_P.red.filter(function (d) { return II_P.shoes.indexOf(d) >= 0; });
  var II_OR = II_P.red.concat(II_P.shoes).filter(function (d, i, arr) { return arr.indexOf(d) === i; }).sort();
  var iiPhrase = function (t1, t2) {
    return K.range(II_W.length).filter(function (d) {
      return II_W[d].some(function (w, p) { return w === t1 && II_W[d][p + 1] === t2; });
    });
  };
  var II_TOTAL = K.sum(II_T.map(function (t) { return II_P[t].length; }));
  K.check(II_T.join() === 'red,running,shoes,blue,jacket,rain,trail' && II_AND.join() === '0' && II_OR.join() === '0,2,3' &&
    iiPhrase('red', 'jacket').length === 0 && iiPhrase('running', 'shoes').join() === '0,3' && II_TOTAL === 12 &&
    II_P.running.length === 3 && II_P.trail.length === 1, 'inverted-index');

  var A = K.builder('tsrk-ii-');
  var iiDocs = K.range(4).map(function (d) { return 'd' + d; });
  var iiRows = K.range(II_T.length).map(function (r) { return 'r' + r; });
  var iiWords = [], iiChips = [];
  II_W.forEach(function (ws, d) { ws.forEach(function (w, j) { iiWords.push(A.id('d' + d + 'w' + j)); }); });
  II_T.forEach(function (t, r) { II_P[t].forEach(function (d, k) { iiChips.push(A.id('r' + r + 'c' + k)); }); });
  var iiWord = function (d, w) { return A.id('d' + d + 'w' + II_W[d].indexOf(w)); };
  var iiChip = function (t, d) { return A.id('r' + II_T.indexOf(t) + 'c' + II_P[t].indexOf(d)); };
  var iiNotes = [
    ['gray', 'Scanning reads all 4 titles for every query. With 2,000,000 products, that is 2,000,000 reads per search.'],
    ['blue', 'Tokenise: <code>red running shoes</code> → red · running · shoes'],
    ['blue', '7 distinct terms, 12 postings in total. Built once, then updated as products change.'],
    ['blue', 'df: running 3 · red 2 · shoes 2 · jacket 2 · blue 1 · rain 1 · trail 1'],
    ['blue', 'Query <b>red shoes</b>: look up 2 rows of 7, red [d1, d3] and shoes [d1, d4].'],
    ['green', 'AND result: <b>d1</b>, red running shoes.'],
    ['amber', 'OR result: <b>d1, d3, d4</b>. Three matches, still in no particular order.'],
    ['purple', 'Phrase “red jacket”: no match, because positions 0 and 2 are not neighbours. Phrase “running shoes”: <b>d1, d4</b>.']
  ];
  var iiDraw = function (a, k) {
    var keys = ['lab'].concat(iiDocs);
    if (k >= 1) keys = keys.concat(['hd'], iiRows);
    if (k <= 7) keys.push('note'); else keys = keys.concat(['note', 'moral']);
    A.paint(a, keys);
    var n = iiNotes[Math.min(k, 7)];
    A.say(a, 'note', n[0], n[1]);
    a.rm(iiWords, 'on hit miss');
    a.rm(A.ids(iiDocs), 'tsrk-pos glow'); K.tone(a, A.ids(iiDocs), '');
    a.rm(A.ids(iiRows), 'dim glow'); K.tone(a, A.ids(iiRows), '');
    a.rm(iiChips, 'off hit amb dimx');
    if (k < 2) a.add(iiChips, 'off');
    II_T.forEach(function (t, r) { a.text(A.id('r' + r + 'df'), k >= 3 ? String(II_P[t].length) : ''); });
    if (k === 1) a.add(iiWords, 'on');
    if (k >= 4 && k <= 6) {
      II_T.forEach(function (t, r) {
        if (t === 'red' || t === 'shoes') { K.tone(a, A.id('r' + r), 'blue'); a.add(A.id('r' + r), 'glow'); } else a.add(A.id('r' + r), 'dim');
      });
      [[0, 'red'], [0, 'shoes'], [2, 'red'], [3, 'shoes']].forEach(function (p) { a.add(iiWord(p[0], p[1]), 'on'); });
    }
    if (k === 5) {
      a.add([iiChip('red', 0), iiChip('shoes', 0)], 'hit');
      a.add([iiChip('red', 2), iiChip('shoes', 3)], 'dimx');
      K.tone(a, A.id('d0'), 'green'); a.add(A.id('d0'), 'glow');
    }
    if (k === 6) {
      a.add([iiChip('red', 0), iiChip('red', 2), iiChip('shoes', 0), iiChip('shoes', 3)], 'amb');
      K.tone(a, A.ids(['d0', 'd2', 'd3']), 'amber');
    }
    if (k >= 7) {
      a.add(A.ids(iiDocs), 'tsrk-pos');
      a.add([iiWord(2, 'red'), iiWord(2, 'jacket')], 'miss'); K.tone(a, A.id('d2'), 'red');
      a.add([iiWord(0, 'running'), iiWord(0, 'shoes'), iiWord(3, 'running'), iiWord(3, 'shoes')], 'hit');
      K.tone(a, A.ids(['d0', 'd3']), 'green');
    }
  };
  var iiR = K.steps(iiDraw);

  S.push({
    level: 'core', id: 'inverted-index', title: 'The Inverted Index', pillar: 'Indexing', file: 'index.py',
    tag: 'Search engines do not scan documents. They keep an <b>inverted index</b>, a map from each term to the documents that contain it, and answer a query by looking up a few posting lists.',
    code: [
      'DOCS = {1: "red running shoes", 2: "blue running jacket",',
      '        3: "red rain jacket", 4: "trail running shoes"}',
      'index = {}                      # term -> sorted doc ids',
      'for d, text in DOCS.items():',
      '    for term in text.split():',
      '        index.setdefault(term, []).append(d)',
      'df = {t: len(p) for t, p in index.items()}',
      'def AND(a, b):                  # walk two sorted lists',
      '    i = j = 0; out = []',
      '    while i < len(a) and j < len(b):',
      '        if a[i] == b[j]: out.append(a[i]); i += 1; j += 1',
      '        elif a[i] < b[j]: i += 1',
      '        else: j += 1',
      '    return out',
      'print(AND(index["red"], index["shoes"]))     # [1]',
      'print(sorted(set(index["red"]) | set(index["shoes"])))  # [1, 3, 4]',
      'pos = {}                        # term -> {doc: [positions]}',
      'for d, text in DOCS.items():',
      '    for p, term in enumerate(text.split()):',
      '        pos.setdefault(term, {}).setdefault(d, []).append(p)',
      'def phrase(t1, t2):',
      '    return [d for d in pos[t1] if d in pos[t2]',
      '            and any(p + 1 in pos[t2][d] for p in pos[t1][d])]',
      'print(phrase("red", "jacket"))     # []',
      'print(phrase("running", "shoes"))  # [1, 4]'
    ].join('\n'),
    html:
      A.item('lab', 20, 22, 'Documents', { cls: 'label' }) +
      II_W.map(function (ws, d) {
        return A.item('d' + d, 20, 52 + d * 62, '<span class="tsrk-id">d' + (d + 1) + '</span><span>' +
          ws.map(function (w, j) { return '<span class="tsrk-w" id="' + A.id('d' + d + 'w' + j) + '">' + w + '<sub>' + j + '</sub></span>'; }).join('') +
          '</span>', { w: 270, h: 46, cls: 'tsrk-row tsrk-doc' });
      }).join('') +
      A.item('hd', 320, 22, K.cell(100, 'Term') + K.cell(0, 'Posting list (doc ids)', 'g') + K.cell(40, 'df', 'r'), { w: 460, h: 26, cls: 'tsrk-row tsrk-head' }) +
      II_T.map(function (t, r) {
        return A.item('r' + r, 320, 52 + r * 38, K.cell(100, t, 'b') +
          K.cell(0, II_P[t].map(function (d, k) { return '<span class="tsrk-pc" id="' + A.id('r' + r + 'c' + k) + '">d' + (d + 1) + '</span>'; }).join(''), 'g') +
          K.cell(40, '', 'r b', A.id('r' + r + 'df')), { w: 460, h: 32, cls: 'tsrk-row' });
      }).join('') +
      A.note('note', 20, 330, 760) +
      A.moral('moral', 398, 'Look up terms, don’t scan documents'),
    steps: [
      { line: [0, 1], say: 'A tiny shop with four product titles. Answering a query by <b>scanning</b> means reading every title for every search, and that cannot keep up once there are millions of products.', run: iiR(0), wait: 3400 },
      { line: [3, 4], say: 'So build an index once, ahead of time. First split each title into <b>terms</b>. Here a term is simply a lowercase word.', run: iiR(1), wait: 3000 },
      { line: [2, 5], say: 'For each term keep a <b>posting list</b>: the ids of the documents that contain it, in sorted order. Term → documents is the <b>inverted index</b>.', run: iiR(2), wait: 3400 },
      { line: [6], say: 'The length of a posting list is the term’s <b>document frequency</b> (df). <b>running</b> is in 3 of 4 titles; <b>trail</b> is in only one, so it says much more about a document.', run: iiR(3), wait: 3600 },
      { line: [14], say: 'The query <b>red shoes</b> reads only its own two rows. The work depends on the posting lists it touches, not on how many products the shop has.', run: iiR(4), wait: 3400 },
      { line: [7, 8, 9, 10, 11, 12, 13, 14], say: '<b>AND</b>: walk both sorted lists with two pointers and keep the ids they share. [d1, d3] ∩ [d1, d4] = <b>[d1]</b>.', run: iiR(5), wait: 3400 },
      { line: [15], say: '<b>OR</b>: take the union, d1, d3 and d4. That finds more, but which of the three should come first? That is the ranking question of the next lessons.', run: iiR(6), wait: 3400 },
      { line: [16, 17, 18, 19, 20, 21, 22, 23, 24], say: 'For phrases, also store each term’s <b>position</b>. d3 has both red and jacket, but at positions 0 and 2, so the phrase “red jacket” does not match it.', run: iiR(7), wait: 3800 },
      { line: [2, 5], say: 'Every search engine, from Lucene to a shop’s search box, is built around this one structure.', run: iiR(8), wait: 3400 }
    ]
  });

  /* ======================= 2. Tokenising text, including Japanese ======================= */
  var TK_DOC = '東京都の古着屋';
  var TK_BI = []; for (var bi = 0; bi < TK_DOC.length - 1; bi++) TK_BI.push(TK_DOC.slice(bi, bi + 2));
  var TK_DICT = ['東京', '都', 'の', '古着屋', '京都'];
  var tkLongest = function (s) {
    var out = [], i = 0;
    while (i < s.length) {
      var best = i + 1;
      for (var j = i + 1; j <= s.length; j++) if (TK_DICT.indexOf(s.slice(i, j)) >= 0) best = j;
      out.push(s.slice(i, best)); i = best;
    }
    return out;
  };
  var TK_MO = tkLongest(TK_DOC);
  var TK_EN = ['running', 'shoes', 'red'], TK_ST = ['run', 'shoe', 'red'];
  K.check(TK_BI.join(' ') === '東京 京都 都の の古 古着 着屋' && TK_MO.join(' ') === '東京 都 の 古着屋' &&
    TK_BI.indexOf('京都') >= 0 && TK_MO.indexOf('京都') < 0 && TK_BI.indexOf('古着') >= 0 && TK_MO.indexOf('古着') < 0 &&
    tkLongest('古着').join(' ') === '古 着', 'tokenise-ja');

  var T = K.builder('tsrk-tk-');
  var tkChips = function (list, p, cls) {
    return '<div class="tsrk-tok-row">' + list.map(function (w, i) { return '<span class="tsrk-w ' + (cls || 'on') + '" id="' + T.id(p + i) + '">' + w + '</span>'; }).join('') + '</div>';
  };
  var tkRow = function (k, y, label, body) {
    return T.item(k, 20, y, '<div class="tsrk-lane-l">' + label + '</div>' + body, { w: 370, h: 50, cls: 'tsrk-card blue tsrk-tkrow' });
  };
  var tkNotes = [
    ['gray', 'Ｒ and R look alike but are different characters, so a plain comparison fails.'],
    ['blue', 'NFKC: Ｒｕｎｎｉｎｇ → Running · ｼｭｰｽﾞ → シューズ'],
    ['blue', 'Tokens: running · shoes · red'],
    ['green', 'Index and query use <b>one</b> analyser. If they differ, “run shoe” finds nothing even though the product is there.'],
    ['gray', 'No spaces: 東京都の古着屋 is one unbroken run of characters.'],
    ['blue', '6 bigrams from 7 characters: high recall, no dictionary needed, a bigger index.'],
    ['blue', '4 words: precise, but only as good as its dictionary.'],
    ['red', 'Bigrams: a false match (a Tokyo shop for a Kyoto search). Analyser: correct.'],
    ['amber', 'Bigrams: found. Analyser: missed, because 古着 is hidden inside the single word 古着屋.'],
    ['green', 'Production setups often keep both fields and search them together, with the word field weighted higher.']
  ];
  var tkDraw = function (a, k) {
    var en = ['e0', 'e1', 'e2', 'e3', 'e4'].slice(0, k === 0 ? 1 : k === 1 ? 2 : k === 2 ? 3 : 5);
    var ja = k < 4 ? [] : ['j0', 'j1', 'j2', 'j3'].slice(0, k === 4 ? 1 : k === 5 ? 2 : k === 6 ? 3 : 4);
    var keys = en.concat(ja, ['note']);
    if (k === 9) keys.push('moral');
    T.paint(a, keys);
    var n = tkNotes[k];
    T.say(a, 'note', n[0], n[1]);
    a.rm(T.ids(['e0', 'e1', 'e2', 'e3', 'e4']), 'dim');
    if (k >= 4) a.add(T.ids(['e0', 'e1', 'e2', 'e3', 'e4']), 'dim');
    var bi = K.range(TK_BI.length).map(function (i) { return T.id('b' + i); });
    var mo = K.range(TK_MO.length).map(function (i) { return T.id('m' + i); });
    a.rm(bi.concat(mo), 'hit miss');
    var ch = K.range(TK_DOC.length).map(function (i) { return T.id('c' + i); });
    a.rm(ch, 'on');
    a.text(T.ids(['vb', 'vm']), '');
    K.tone(a, T.ids(['vb', 'vm']), '');
    K.tone(a, T.ids(['j1', 'j2']), 'blue');
    if (k === 7) {
      a.text(T.id('qt'), 'Query: <b>京都</b> (Kyoto)');
      a.add(T.id('b1'), 'miss'); a.add([T.id('c1'), T.id('c2')], 'on');
      a.text(T.id('vb'), 'False match'); K.tone(a, T.id('vb'), 'red'); K.tone(a, T.id('j1'), 'red');
      a.text(T.id('vm'), 'Correct'); K.tone(a, T.id('vm'), 'green'); K.tone(a, T.id('j2'), 'green');
    } else if (k >= 8) {
      a.text(T.id('qt'), 'Query: <b>古着</b> (used clothes)');
      a.add(T.id('b4'), 'hit'); a.add([T.id('c4'), T.id('c5')], 'on'); a.add(T.id('m3'), 'miss');
      a.text(T.id('vb'), 'Found'); K.tone(a, T.id('vb'), 'green'); K.tone(a, T.id('j1'), 'green');
      a.text(T.id('vm'), 'Missed'); K.tone(a, T.id('vm'), 'red'); K.tone(a, T.id('j2'), 'red');
    } else a.text(T.id('qt'), '');
  };
  var tkR = K.steps(tkDraw);

  S.push({
    level: 'core', id: 'tokenise-ja', title: 'Tokenising Text, Including Japanese', pillar: 'Analysis', file: 'analyse.py',
    tag: 'Before indexing, text goes through an <b>analyser</b>: normalise, split, stem. Japanese has no spaces, so you choose between <b>character n-grams</b> and a <b>morphological analyser</b>, and each fails in its own way.',
    code: [
      'import re, unicodedata',
      '',
      'def stem(w):                    # toy stemmer',
      '    for suf in ("ning", "ing", "s"):',
      '        if w.endswith(suf) and len(w) > len(suf) + 2:',
      '            return w[: -len(suf)]',
      '    return w',
      '',
      'def analyse(text):              # same for docs and queries',
      '    text = unicodedata.normalize("NFKC", text)',
      '    words = re.findall(r"[a-z0-9]+", text.lower())',
      '    return [stem(w) for w in words]',
      '',
      'print(analyse("Ｒｕｎｎｉｎｇ Shoes, RED!"))  # [\'run\', \'shoe\', \'red\']',
      'print(analyse("run shoe"))                  # [\'run\', \'shoe\']',
      '',
      'def bigrams(s):',
      '    return [s[i:i + 2] for i in range(len(s) - 1)]',
      '',
      'DICT = {"東京", "都", "の", "古着屋", "京都"}',
      'def longest_match(s):           # toy stand-in for MeCab / Sudachi',
      '    out, i = [], 0',
      '    while i < len(s):',
      '        j = max(j for j in range(i + 1, len(s) + 1)',
      '                if s[i:j] in DICT or j == i + 1)',
      '        out.append(s[i:j]); i = j',
      '    return out',
      '',
      'doc = "東京都の古着屋"',
      'print(bigrams(doc))        # 東京 京都 都の の古 古着 着屋',
      'print(longest_match(doc))  # 東京 都 の 古着屋',
      'for q in ("京都", "古着"):',
      '    print(q, q in bigrams(doc), q in longest_match(doc))',
      '# 京都 True False  <- bigram false match',
      '# 古着 True False  <- the analyser misses a part of a word'
    ].join('\n'),
    html:
      tkRow('e0', 22, 'Raw query', '<span class="tsrk-w">Ｒｕｎｎｉｎｇ Shoes, RED!</span>') +
      tkRow('e1', 80, 'Unicode normalisation (NFKC)', '<span class="tsrk-w">Running Shoes, RED!</span>') +
      tkRow('e2', 138, 'Lowercase and split', tkChips(TK_EN, 'en')) +
      tkRow('e3', 196, 'Stem', tkChips(TK_ST, 'st')) +
      T.item('e4', 20, 256, 'Query “run shoe” → <b>run · shoe</b>: it matches the product.', { w: 370, cls: 'tsrk-card green' }) +
      T.item('j0', 410, 22, '<div class="tsrk-lane-l">Japanese: no spaces between words</div><div class="tsrk-ja">' +
        TK_DOC.split('').map(function (c, i) { return '<span id="' + T.id('c' + i) + '">' + c + '</span>'; }).join('') + '</div>', { w: 370, h: 74, cls: 'tsrk-card gray' }) +
      T.item('j1', 410, 106, '<div class="tsrk-lane-l">Character bigrams (no dictionary) <span class="tsrk-verdict" id="' + T.id('vb') + '"></span></div>' + tkChips(TK_BI, 'b', ' '), { w: 370, h: 72, cls: 'tsrk-card blue' }) +
      T.item('j2', 410, 188, '<div class="tsrk-lane-l">Morphological analysis (dictionary) <span class="tsrk-verdict" id="' + T.id('vm') + '"></span></div>' + tkChips(TK_MO, 'm', ' '), { w: 370, h: 72, cls: 'tsrk-card blue' }) +
      T.item('j3', 410, 270, '<span id="' + T.id('qt') + '"></span>', { w: 370, cls: 'tsrk-card amber' }) +
      T.note('note', 20, 322, 760) +
      T.moral('moral', 398, 'Analyse documents and queries the same way'),
    steps: [
      { line: [13], say: 'Real queries are messy: capitals, punctuation and, from Japanese keyboards, <b>full-width</b> letters such as Ｒｕｎｎｉｎｇ that look normal but are different characters.', run: tkR(0), wait: 3600 },
      { line: [9], say: '<b>Unicode normalisation</b> (NFKC) turns full-width letters into normal ones, and half-width katakana such as ｼｭｰｽﾞ into シューズ.', run: tkR(1), wait: 3400 },
      { line: [10], say: 'Lowercase, then split on anything that is not a letter or a digit. The punctuation disappears and RED becomes <b>red</b>.', run: tkR(2), wait: 3000 },
      { line: [2, 3, 4, 5, 6, 11, 14], say: 'A <b>stemmer</b> cuts word endings: running → run, shoes → shoe. The query goes through the <b>same analyser</b>, so “run shoe” now matches.', run: tkR(3), wait: 3600 },
      { line: [28], say: 'Japanese is written without spaces between words, so “split on spaces” finds nothing. 東京都の古着屋 means “a used-clothing shop in Tokyo”.', run: tkR(4), wait: 3600 },
      { line: [16, 17, 29], say: '<b>Character n-grams</b> need no dictionary: slide a two-character window along the text, and every pair of characters becomes a term.', run: tkR(5), wait: 3400 },
      { line: [19, 20, 21, 22, 23, 24, 25, 26, 30], say: 'A <b>morphological analyser</b> (MeCab, Sudachi or Kuromoji in real systems) uses a dictionary to cut the text into words: 東京 · 都 · の · 古着屋.', run: tkR(6), wait: 3800 },
      { line: [31, 32, 33], say: 'Query 京都 (Kyoto): the bigram 京都 sits inside 東京都, so the bigram index returns a Tokyo shop for a Kyoto search. The analyser gets it right.', run: tkR(7), wait: 3800 },
      { line: [31, 32, 34], say: 'Query 古着 (used clothes): the analyser kept 古着屋 as one word, so it misses. Bigrams find it. The two methods fail in opposite ways.', run: tkR(8), wait: 3800 },
      { line: [8], say: 'A common fix is to index the text twice, as words and as bigrams, and weight the words higher. Analysers also offer finer split modes for long compounds.', run: tkR(9), wait: 3800 }
    ]
  });

  /* ======================= 3. TF-IDF ======================= */
  var TF_DOCS = ['red running shoes', 'blue running jacket', 'red rain jacket', 'trail running shoes', 'shoes shoes shoes sale'];
  var TF_TOK = TF_DOCS.map(function (s) { return s.split(' '); });
  var TF_Q = ['red', 'shoes'], TF_N = TF_DOCS.length;
  var tfOf = function (t, d) { return TF_TOK[d].filter(function (w) { return w === t; }).length; };
  var TF_DF = TF_Q.map(function (t) { return TF_TOK.filter(function (ws) { return ws.indexOf(t) >= 0; }).length; });
  var TF_IDF = TF_DF.map(function (n) { return Math.log(TF_N / n); });
  var TF_S = TF_TOK.map(function (ws, d) { return K.sum(TF_Q.map(function (t, i) { return tfOf(t, d) * TF_IDF[i]; })); });
  var TF_RANK = K.range(TF_N).sort(function (x, y) { return TF_S[y] - TF_S[x]; });
  K.check(TF_DF.join() === '2,3' && K.f(TF_IDF[0]) === '0.916' && K.f(TF_IDF[1]) === '0.511' &&
    TF_S.map(function (s) { return K.f(s); }).join() === '1.427,0.000,0.916,0.511,1.532' && TF_RANK.join() === '4,0,2,3,1', 'tf-idf');

  var F = K.builder('tsrk-tf-');
  var tfRows = K.range(TF_N).map(function (d) { return 'r' + d; });
  var TF_Y = function (pos) { return 58 + pos * 44; };
  var tfNotes = [
    ['gray', 'OR match: d1, d3, d4, d5. d2 has neither word, so it scores nothing.'],
    ['blue', 'tf looks at one document at a time. It says nothing yet about how common a word is.'],
    ['blue', 'N = 5 titles. df(red) = 2, df(shoes) = 3.'],
    ['blue', 'A word found in every title (df = N) would get ln(1) = 0: it cannot tell titles apart.'],
    ['blue', 'd3 = 0.916 (red only) · d4 = 0.511 (shoes only) · d2 = 0'],
    ['red', 'Ranking: d5 1.532 · d1 1.427 · d3 0.916 · d4 0.511 · d2 0'],
    ['red', 'Three copies of “shoes” beat a title that has both query words.'],
    ['amber', 'Fix 1: let tf <b>saturate</b>. Fix 2: <b>normalise by length</b>. Together they make BM25.'],
    ['amber', 'Fix 1: let tf <b>saturate</b>. Fix 2: <b>normalise by length</b>. Together they make BM25.']
  ];
  var tfDraw = function (a, k) {
    var keys = ['q', 'hd'].concat(tfRows, ['note']);
    if (k >= 2) keys.push('idf');
    if (k === 8) keys.push('moral');
    F.paint(a, keys);
    var n = tfNotes[k];
    F.say(a, 'note', n[0], n[1]);
    K.range(TF_N).forEach(function (d) {
      a.text(F.id('r' + d + 't0'), k >= 1 ? String(tfOf('red', d)) : '');
      a.text(F.id('r' + d + 't1'), k >= 1 ? String(tfOf('shoes', d)) : '');
      a.text(F.id('r' + d + 's'), k >= 4 ? K.f(TF_S[d]) : '');
      a.css(F.id('r' + d + 'b'), 'width', k >= 4 ? K.pct(TF_S[d] / TF_S[4]) : '0%');
      a.move(F.id('r' + d), 20, TF_Y(k >= 5 ? TF_RANK.indexOf(d) : d));
      a.rm(F.id('r' + d), 'glow dim');
      K.tone(a, F.id('r' + d), d === 1 && k >= 0 ? 'gray' : 'blue');
    });
    a.rm(F.id('r4t1x'), 'on'); K.tone(a, F.id('r4t1x'), 'amber');
    if (k === 1) a.add(F.id('r4t1x'), 'on');
    a.text(F.id('i0'), k >= 3 ? K.f(TF_IDF[0]) : '?');
    a.text(F.id('i1'), k >= 3 ? K.f(TF_IDF[1]) : '?');
    if (k >= 6) { K.tone(a, F.id('r4'), 'red'); a.add(F.id('r4'), 'glow'); K.tone(a, F.id('r0'), 'green'); }
  };
  var tfR = K.steps(tfDraw);

  S.push({
    level: 'core', id: 'tf-idf', title: 'TF-IDF: Weighting Words', pillar: 'Scoring', file: 'tfidf.py',
    tag: 'Score a document by how often it uses the query words (<b>tf</b>) times how rare those words are (<b>idf</b>). Good idea, but raw counts can be gamed.',
    code: [
      'import math',
      'DOCS = {1: "red running shoes", 2: "blue running jacket",',
      '        3: "red rain jacket", 4: "trail running shoes",',
      '        5: "shoes shoes shoes sale"}',
      'Q = ["red", "shoes"]',
      'def tf(t, d):',
      '    return DOCS[d].split().count(t)',
      'N = len(DOCS)',
      'df = {t: sum(1 for d in DOCS if tf(t, d)) for t in Q}',
      'idf = {t: math.log(N / df[t]) for t in Q}   # red 0.916, shoes 0.511',
      'def score(d):',
      '    return sum(tf(t, d) * idf[t] for t in Q)',
      'ranked = sorted(DOCS, key=score, reverse=True)',
      'for d in ranked:',
      '    print(d, round(score(d), 3))',
      '# 5 1.532  <- "shoes shoes shoes sale" wins',
      '# 1 1.427  <- the real red shoe comes second'
    ].join('\n'),
    html:
      F.item('q', 20, 4, 'Query: <b>red shoes</b>', { cls: 'label' }) +
      F.item('hd', 20, 30, K.cell(44, 'Doc') + K.cell(190, 'Title') + K.cell(56, 'tf red', 'r') + K.cell(66, 'tf shoes', 'r') + K.cell(0, 'TF-IDF score', 'g r'), { w: 520, h: 24, cls: 'tsrk-row tsrk-head' }) +
      TF_DOCS.map(function (t, d) {
        return F.item('r' + d, 20, TF_Y(d), K.cell(44, '<span class="tsrk-id">d' + (d + 1) + '</span>') + K.cell(190, t, 'm') +
          K.cell(56, '', 'r b', F.id('r' + d + 't0')) +
          K.cell(66, '<span id="' + F.id('r' + d + 't1x') + '" class="tsrk-w"><span id="' + F.id('r' + d + 't1') + '"></span></span>', 'r b') +
          '<span class="tsrk-bar"><i id="' + F.id('r' + d + 'b') + '"></i></span><span class="tsrk-val" id="' + F.id('r' + d + 's') + '"></span>',
          { w: 520, h: 36, cls: 'tsrk-row blue' });
      }).join('') +
      F.item('idf', 560, 30, '<div class="hd">IDF = ln(N / df)</div>' +
        '<div class="tsrk-kv"><i>N (titles)</i><b>5</b></div>' +
        '<div class="tsrk-kv"><i>red: df 2</i><b id="' + F.id('i0') + '">?</b></div>' +
        '<div class="tsrk-kv"><i>shoes: df 3</i><b id="' + F.id('i1') + '">?</b></div>', { w: 220, cls: 'tsrk-card purple' }) +
      F.note('note', 20, 300, 760) +
      F.moral('moral', 398, 'Rare words weigh more, but raw counts can be gamed'),
    steps: [
      { line: [1, 2, 3, 4], say: 'Five titles and the query <b>red shoes</b>. Four titles contain at least one of the two words. Which should come first?', run: tfR(0), wait: 3200 },
      { line: [5, 6], say: '<b>Term frequency</b> (tf): how often each query word appears in each title. d5 says <b>shoes</b> three times.', run: tfR(1), wait: 3200 },
      { line: [7, 8], say: '<b>Document frequency</b> (df): in how many titles the word appears. <b>red</b> is in 2 of 5 titles, <b>shoes</b> in 3.', run: tfR(2), wait: 3200 },
      { line: [9], say: '<b>Inverse document frequency</b>: idf = ln(N / df). The rarer word gets the bigger weight: red 0.916, shoes 0.511.', run: tfR(3), wait: 3400 },
      { line: [10, 11], say: 'Score = the sum of tf × idf over the query words. d1 has each word once: 0.916 + 0.511 = <b>1.427</b>.', run: tfR(4), wait: 3400 },
      { line: [12, 13, 14], say: 'Sort by score. d5 comes first with 3 × 0.511 = <b>1.532</b>, ahead of d1, the actual red shoe.', run: tfR(5), wait: 3400 },
      { line: [15, 16], say: 'That is <b>keyword stuffing</b>: raw tf grows without limit, so repeating a word buys rank. Shops see this in seller-written titles.', run: tfR(6), wait: 3600 },
      { line: [6], say: 'Raw tf also ignores <b>length</b>. One mention of red in a 40-word description is weaker evidence than one mention in a 3-word title, yet it scores the same.', run: tfR(7), wait: 3800 },
      { line: [9, 11], say: 'TF-IDF has the right idea with arithmetic that is too simple. BM25, next, keeps the idea and fixes both problems.', run: tfR(8), wait: 3400 }
    ]
  });

  /* ======================= 4. BM25 ======================= */
  var BM_K1 = 1.2, BM_B = 0.75;
  var BM_AVG = K.sum(TF_TOK.map(function (ws) { return ws.length; })) / TF_N;
  var bmIdf = function (n) { return Math.log(1 + (TF_N - n + 0.5) / (n + 0.5)); };
  var bmTf = function (tf, dl) { return tf * (BM_K1 + 1) / (tf + BM_K1 * (1 - BM_B + BM_B * dl / BM_AVG)); };
  var BM_IDF = TF_DF.map(bmIdf);
  var BM_S = TF_TOK.map(function (ws, d) { return K.sum(TF_Q.map(function (t, i) { return BM_IDF[i] * bmTf(tfOf(t, d), ws.length); })); });
  var BM_RANK = K.range(TF_N).sort(function (x, y) { return BM_S[y] - BM_S[x]; });
  var BM_T1 = bmTf(1, 3), BM_T5 = bmTf(3, 4), BM_SAT3 = 3 * (BM_K1 + 1) / (3 + BM_K1);
  K.check(BM_AVG === 3.2 && K.f(BM_IDF[0], 4) === '0.8755' && K.f(BM_IDF[1], 4) === '0.5390' && K.f(BM_T1, 4) === '1.0262' &&
    K.f(BM_T5, 4) === '1.4915' && K.f(BM_IDF[0] + BM_IDF[1], 4) === '1.4145' && K.f(BM_S[0], 4) === '1.4516' && K.f(BM_S[4], 4) === '0.8039' && K.f(BM_S[0]) === '1.452' && K.f(BM_S[4]) === '0.804' && K.f(BM_S[2]) === '0.898' &&
    K.f(BM_S[3]) === '0.553' && BM_RANK.join() === '0,2,4,3,1' && K.f(BM_SAT3) === '1.571', 'bm25');

  var M = K.builder('tsrk-bm-');
  /* chart: tf 0..10 on x (40..330), weight 0..3 on y (200..20) */
  var bmX = function (tf) { return 40 + tf * 29; }, bmY = function (v) { return 200 - v * 60; };
  var bmCurve = function (dl) {
    var pts = []; for (var t = 0; t <= 10.001; t += 0.25) pts.push(bmX(t).toFixed(1) + ',' + bmY(bmTf(t, dl)).toFixed(1));
    return pts.join(' ');
  };
  var bmChart = '<svg width="360" height="236" viewBox="0 0 360 236">' +
    [1, 2, 3].map(function (v) { return '<line class="gl" x1="40" x2="330" y1="' + bmY(v) + '" y2="' + bmY(v) + '"/><text x="30" y="' + (bmY(v) + 4) + '" text-anchor="end">' + v + '</text>'; }).join('') +
    '<path class="ax" d="M40 20 V200 H334"/>' +
    [0, 2, 4, 6, 8, 10].map(function (t) { return '<text x="' + bmX(t) + '" y="216" text-anchor="middle">' + t + '</text>'; }).join('') +
    '<text x="186" y="234" text-anchor="middle">Term frequency (tf)</text>' +
    '<line id="' + M.id('la') + '" class="ln a" x1="' + bmX(0) + '" y1="' + bmY(0) + '" x2="' + bmX(3) + '" y2="' + bmY(3) + '"/>' +
    '<text id="' + M.id('ta') + '" class="k a" x="' + (bmX(3) + 6) + '" y="' + (bmY(3) + 10) + '">Raw tf</text>' +
    '<line id="' + M.id('lz') + '" class="gl" x1="40" x2="330" y1="' + bmY(2.2) + '" y2="' + bmY(2.2) + '"/>' +
    '<text id="' + M.id('tz') + '" x="330" y="' + (bmY(2.2) - 6) + '" text-anchor="end">k1 + 1 = 2.2</text>' +
    '<polyline id="' + M.id('lb') + '" class="ln b" points="' + bmCurve(BM_AVG) + '"/>' +
    '<text id="' + M.id('tb') + '" class="k b" x="330" y="' + (bmY(bmTf(10, BM_AVG)) + 18) + '" text-anchor="end">BM25, average length</text>' +
    '<polyline id="' + M.id('lc') + '" class="ln c" points="' + bmCurve(4) + '"/>' +
    '<text id="' + M.id('tc') + '" class="k c" x="330" y="' + (bmY(bmTf(10, 4)) + 34) + '" text-anchor="end">BM25, length 4</text>' +
    '<circle id="' + M.id('p1') + '" class="dt b" r="5" cx="' + bmX(1) + '" cy="' + bmY(bmTf(1, BM_AVG)) + '"/>' +
    '<circle id="' + M.id('p3') + '" class="dt b" r="5" cx="' + bmX(3) + '" cy="' + bmY(bmTf(3, BM_AVG)) + '"/>' +
    '<circle id="' + M.id('p5') + '" class="dt c" r="5" cx="' + bmX(3) + '" cy="' + bmY(BM_T5) + '"/>' +
    '</svg>';
  var bmChartIds = M.ids(['la', 'ta', 'lz', 'tz', 'lb', 'tb', 'lc', 'tc', 'p1', 'p3', 'p5']);
  var bmRank = function (label, scores, order) {
    return K.cell(56, label, 'b') + order.filter(function (d) { return scores[d] > 0; }).map(function (d) {
      return '<span class="tsrk-pc">d' + (d + 1) + ' ' + K.f(scores[d], 2) + '</span>';
    }).join('');
  };
  var bmKv = function (k, label) { return '<div class="tsrk-kv"><i>' + label + '</i><b id="' + M.id(k) + '"></b></div>'; };
  var bmVals = {
    v0: K.f(BM_IDF[0], 4), v1: K.f(BM_IDF[1], 4),
    v2: K.f(BM_T1, 4) + ' × ' + K.f(BM_IDF[0] + BM_IDF[1], 4) + ' = ' + K.f(BM_S[0], 4),
    v3: K.f(BM_T5, 4) + ' × ' + K.f(BM_IDF[1], 4) + ' = ' + K.f(BM_S[4], 4)
  };
  var bmDraw = function (a, k) {
    var keys = ['fx'];
    if (k >= 1) keys.push('wk');
    if (k >= 2 && k <= 6) keys.push('ch');
    if (k >= 7) keys = keys.concat(['rk0', 'rk1']);
    if (k === 8) keys.push('note');
    if (k === 9) keys.push('moral');
    M.paint(a, keys);
    a.rm(M.ids(['h0', 'h1', 'h2']), 'on');
    if (k === 1) a.add(M.id('h0'), 'on');
    if (k === 2 || k === 3) a.add(M.id('h1'), 'on');
    if (k === 4) a.add(M.id('h2'), 'on');
    a.add(bmChartIds, 'off');
    if (k >= 2) a.rm(M.ids(['la', 'ta', 'lz', 'tz', 'lb', 'tb']), 'off');
    if (k >= 3) a.rm(M.ids(['p1', 'p3']), 'off');
    if (k >= 4) a.rm(M.ids(['lc', 'tc']), 'off');
    if (k >= 6) a.rm(M.id('p5'), 'off');
    ['v0', 'v1', 'v2', 'v3'].forEach(function (v, i) {
      var shown = (i < 2 && k >= 1) || (i === 2 && k >= 5) || (i === 3 && k >= 6);
      a.text(M.id(v), shown ? bmVals[v] : '');
    });
    K.tone(a, M.id('wk'), k >= 7 ? 'green' : 'blue');
    if (k === 8) M.say(a, 'note', 'blue', 'Defaults in Lucene, Elasticsearch and OpenSearch: <b>k1 = 1.2, b = 0.75</b>. Lower b for short fields where length says little; check every change on judged queries.');
  };
  var bmR = K.steps(bmDraw);

  S.push({
    level: 'core', id: 'bm25', title: 'BM25, Worked by Hand', pillar: 'Scoring', file: 'bm25.py',
    tag: '<b>BM25</b> is TF-IDF with two fixes: repeats <b>saturate</b> (controlled by k1) and long documents are <b>normalised</b> (controlled by b). We work one score out by hand and check it in code.',
    code: [
      'import math',
      'DOCS = {1: "red running shoes", 2: "blue running jacket",',
      '        3: "red rain jacket", 4: "trail running shoes",',
      '        5: "shoes shoes shoes sale"}',
      'Q, K1, B = ["red", "shoes"], 1.2, 0.75',
      'toks = {d: t.split() for d, t in DOCS.items()}',
      'N = len(DOCS)',
      'avgdl = sum(len(t) for t in toks.values()) / N      # 3.2',
      'def idf(t):',
      '    n = sum(1 for d in toks if t in toks[d])',
      '    return math.log(1 + (N - n + 0.5) / (n + 0.5))  # red 0.8755',
      'def tf_part(tf, dl):',
      '    norm = K1 * (1 - B + B * dl / avgdl)',
      '    return tf * (K1 + 1) / (tf + norm)',
      'def bm25(d):',
      '    t = toks[d]',
      '    return sum(idf(q) * tf_part(t.count(q), len(t)) for q in Q)',
      'for d in sorted(DOCS, key=bm25, reverse=True):',
      '    print(d, round(bm25(d), 3))',
      '# 1 1.452   3 0.898   5 0.804   4 0.553   2 0.0',
      'assert round(bm25(1), 3) == 1.452'
    ].join('\n'),
    html:
      M.item('fx', 20, 12, 'score = Σ <span class="hl" id="' + M.id('h0') + '">idf(t)</span> · <span class="hl" id="' + M.id('h1') + '">tf · (k1 + 1) / (tf + k1 · </span>' +
        '<span class="hl" id="' + M.id('h2') + '">(1 − b + b · |D| / avgdl)</span>)', { w: 760, cls: 'tsrk-formula' }) +
      M.item('ch', 20, 74, bmChart, { w: 360, h: 236, cls: 'tsrk-chart' }) +
      M.item('wk', 400, 74, '<div class="hd">Worked score (k1 = 1.2, b = 0.75, avgdl = 3.2)</div>' +
        bmKv('v0', 'idf(red), df 2 of 5') + bmKv('v1', 'idf(shoes), df 3 of 5') +
        bmKv('v2', 'd1: each word once, length 3') + bmKv('v3', 'd5: shoes × 3, length 4'), { w: 380, cls: 'tsrk-card blue' }) +
      M.item('rk0', 20, 250, bmRank('TF-IDF', TF_S, TF_RANK), { w: 370, h: 38, cls: 'tsrk-row red' }) +
      M.item('rk1', 20, 296, bmRank('BM25', BM_S, BM_RANK), { w: 370, h: 38, cls: 'tsrk-row green' }) +
      M.note('note', 400, 250, 380) +
      M.moral('moral', 398, 'Rare words count, repeats saturate, length is fair'),
    steps: [
      { line: [12, 13, 16], say: '<b>BM25</b> is the default ranking in Lucene, Elasticsearch and OpenSearch. It is TF-IDF with two fixes: tf <b>saturates</b>, and long documents are <b>normalised</b>.', run: bmR(0), wait: 3600 },
      { line: [8, 9, 10], say: 'Its idf is ln(1 + (N − df + 0.5) / (df + 0.5)), a smoothed form that never goes negative: red <b>0.8755</b>, shoes <b>0.5390</b>.', run: bmR(1), wait: 3600 },
      { line: [11, 13], say: 'The tf part rises fast and then flattens towards <b>k1 + 1 = 2.2</b>. The tenth repeat adds almost nothing.', run: bmR(2), wait: 3400 },
      { line: [13], say: 'With the usual <b>k1 = 1.2</b>, one mention is worth 1.0 and three mentions only 1.571, not 3. Stuffing stops paying.', run: bmR(3), wait: 3400 },
      { line: [7, 12], say: '<b>b = 0.75</b> scales by length. d5 has 4 words against an average of 3.2, so each of its mentions counts a little less.', run: bmR(4), wait: 3600 },
      { line: [14, 15, 16], say: '<b>d1</b>: each word once at length 3 gives a tf part of 1.0262, so 1.0262 × (0.8755 + 0.5390) = <b>1.4516</b>.', run: bmR(5), wait: 3600 },
      { line: [16], say: '<b>d5</b>: shoes three times at length 4 gives a tf part of only 1.4915, times idf 0.5390 = <b>0.8039</b>.', run: bmR(6), wait: 3600 },
      { line: [17, 18, 19], say: 'New ranking: d1 is back on top, d3 second, and the stuffed d5 drops to third. Same documents, fairer arithmetic.', run: bmR(7), wait: 3400 },
      { line: [4], say: 'k1 and b are knobs. Change them only with evidence: a set of judged queries and a metric, which the next level covers.', run: bmR(8), wait: 3600 },
      { line: [20], say: 'BM25 is the baseline every newer method has to beat.', run: bmR(9), wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'inverted-index': {
      facts: [['Posting list', 'The sorted ids (and often positions) of the documents that contain one term'],
        ['Document frequency (df)', 'The length of a term’s posting list: how many documents contain it'],
        ['Positional index', 'Stores where each term occurs, so phrase and proximity queries work'],
        ['Segments', 'Lucene-based engines write the index in immutable segments and merge them in the background']],
      pitfalls: ['Scanning with LIKE \'%shoe%\' in a database instead of using a search index: fine at 1,000 rows, painful at 10 million.',
        'Forgetting that an update is a delete plus a re-insert inside the index, so heavy update traffic causes merge load.',
        'Indexing everything with positions when you never run phrase queries: the index grows for nothing.'],
      uses: ['Product search, site search and log search (Elasticsearch, OpenSearch, Solr) are all built on inverted indexes.',
        'Databases add the same structure for full-text search, e.g. PostgreSQL GIN indexes over tsvector.'],
      interview: [{ q: 'Why is an AND query over two terms fast even on a huge index?', a: 'Each term’s posting list is sorted, so the engine walks the two lists with two pointers (and skip lists) and only touches the documents that contain the terms, not the whole collection.' },
        { q: 'How does a phrase query work?', a: 'The index stores positions. The engine intersects the posting lists, then keeps only documents where the second term appears at position p + 1 of the first.' }]
    },
    'tokenise-ja': {
      facts: [['Analyser', 'The chain of normalise → tokenise → filter (lowercase, stemming, stop words) applied to text'],
        ['NFKC', 'Unicode normalisation that folds full-width letters and half-width katakana into standard forms'],
        ['Character n-gram', 'Every run of n characters is a term; bigrams (n = 2) are the usual choice for Japanese'],
        ['Morphological analyser', 'Splits text into words with a dictionary and costs, e.g. MeCab, Sudachi, Kuromoji']],
      pitfalls: ['Using a different analyser at query time than at index time, so terms never line up.',
        'Bigrams only: a Kyoto query matches 東京都 and recall-heavy noise floods the top results.',
        'Dictionary only: new product names and compounds the dictionary does not know get split badly or missed.',
        'Forgetting NFKC, so ＡＢＣ and ABC are different terms.'],
      uses: ['Japanese e-commerce search usually indexes a morphological field plus an n-gram field and weights them.',
        'Elasticsearch offers a Kuromoji plugin and a CJK bigram filter; Sudachi has short, middle and long split modes.'],
      interview: [{ q: 'Why not just use bigrams for Japanese?', a: 'They give high recall with no dictionary, but they create false matches across word boundaries (京都 inside 東京都) and a larger index. Most systems combine bigrams with a morphological field and weight the word matches higher.' },
        { q: 'What does a stemmer do and what can go wrong?', a: 'It cuts endings so word forms share one term (running → run). Aggressive stemmers merge unrelated words (e.g. university and universe), which hurts precision.' }]
    },
    'tf-idf': {
      facts: [['tf', 'How many times a term occurs in one document'],
        ['idf', 'ln(N / df): high for rare terms, 0 for a term in every document'],
        ['Score', 'The sum over query terms of tf × idf'],
        ['Stop words', 'Very common words (the, of, の) that carry little meaning; idf already gives them low weight']],
      pitfalls: ['Raw tf rewards repetition, so keyword-stuffed titles rise.',
        'No length normalisation: long descriptions win by mentioning everything.',
        'Computing idf on a tiny or skewed sample, so a common word looks rare.'],
      uses: ['Still a quick baseline for text similarity, keyword extraction and document clustering.',
        'scikit-learn’s TfidfVectorizer is a common starting point for text classification.'],
      interview: [{ q: 'Why does a word that appears in every document get no weight?', a: 'idf = ln(N / df) = ln(1) = 0. A word in every document cannot tell documents apart, so it should not change the ranking.' }]
    },
    'bm25': {
      facts: [['k1', 'How fast tf saturates; typical range 1.2–2.0, default 1.2'],
        ['b', 'How much length matters, 0 to 1; default 0.75'],
        ['avgdl', 'Average document (or field) length in the collection'],
        ['BM25F', 'A variant that weights fields (title, body) inside one BM25 score']],
      pitfalls: ['Changing k1 or b by feel without a judged query set to measure the effect.',
        'Comparing raw BM25 scores across different queries: they are not on a fixed scale.',
        'Short fields such as titles with b = 0.75 can over-penalise slightly longer titles.'],
      uses: ['The default similarity in Lucene, Elasticsearch, OpenSearch and Solr.',
        'The first-stage retriever and a strong baseline in hybrid search and re-ranking systems.'],
      interview: [{ q: 'What do k1 and b control in BM25?', a: 'k1 controls term-frequency saturation (how much extra repeats count); b controls length normalisation (0 = ignore length, 1 = full normalisation).' },
        { q: 'Why can BM25 scores not be compared across queries?', a: 'They depend on the query terms’ idf and the number of terms, so a score of 8 for one query says nothing about a score of 8 for another. Use them only to rank within one query.' }]
    }
  });
})();
