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
    ['gray', '走査では、クエリのたびに商品名 4 件をすべて読みます。商品が 2,000,000 件なら、検索 1 回で 2,000,000 回の読み取りです。'],
    ['blue', 'トークン化: <code>red running shoes</code> → red · running · shoes'],
    ['blue', '異なる語は 7 つ、ポスティングは合計 12。一度作れば、商品の変更に合わせて更新します。'],
    ['blue', 'df: running 3 · red 2 · shoes 2 · jacket 2 · blue 1 · rain 1 · trail 1'],
    ['blue', 'クエリ <b>red shoes</b>: 7 行のうち 2 行だけを引きます。red [d1, d3] と shoes [d1, d4]。'],
    ['green', 'AND の結果: <b>d1</b>、red running shoes。'],
    ['amber', 'OR の結果: <b>d1, d3, d4</b>。一致は 3 件ですが、まだ順序はありません。'],
    ['purple', 'フレーズ「red jacket」: 一致なし。位置 0 と 2 は隣り合っていないからです。フレーズ「running shoes」: <b>d1, d4</b>。']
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
    level: 'core', id: 'inverted-index', title: '転置インデックス', pillar: 'インデックス', file: 'index.py',
    tag: '検索エンジンは文書を走査しません。各語からその語を含む文書への対応表である<b>転置インデックス</b>を持ち、少数のポスティングリストを引いてクエリに答えます。',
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
      A.item('lab', 20, 22, '文書', { cls: 'label' }) +
      II_W.map(function (ws, d) {
        return A.item('d' + d, 20, 52 + d * 62, '<span class="tsrk-id">d' + (d + 1) + '</span><span>' +
          ws.map(function (w, j) { return '<span class="tsrk-w" id="' + A.id('d' + d + 'w' + j) + '">' + w + '<sub>' + j + '</sub></span>'; }).join('') +
          '</span>', { w: 270, h: 46, cls: 'tsrk-row tsrk-doc' });
      }).join('') +
      A.item('hd', 320, 22, K.cell(100, '語') + K.cell(0, 'ポスティングリスト (文書 ID)', 'g') + K.cell(40, 'df', 'r'), { w: 460, h: 26, cls: 'tsrk-row tsrk-head' }) +
      II_T.map(function (t, r) {
        return A.item('r' + r, 320, 52 + r * 38, K.cell(100, t, 'b') +
          K.cell(0, II_P[t].map(function (d, k) { return '<span class="tsrk-pc" id="' + A.id('r' + r + 'c' + k) + '">d' + (d + 1) + '</span>'; }).join(''), 'g') +
          K.cell(40, '', 'r b', A.id('r' + r + 'df')), { w: 460, h: 32, cls: 'tsrk-row' });
      }).join('') +
      A.note('note', 20, 330, 760) +
      A.moral('moral', 398, '文書を走査せず、語を引く'),
    steps: [
      { line: [0, 1], say: '商品名が 4 件だけの小さなお店です。<b>走査</b>でクエリに答えるとは、検索のたびに全商品名を読むことで、商品が何百万件にもなると追いつきません。', run: iiR(0), wait: 3400 },
      { line: [3, 4], say: 'そこで、前もって一度だけインデックスを作ります。まず各商品名を<b>語</b>に分けます。ここでの語は単に小文字の単語です。', run: iiR(1), wait: 3000 },
      { line: [2, 5], say: '語ごとに<b>ポスティングリスト</b>、つまりその語を含む文書の ID を昇順で持ちます。語 → 文書の対応が<b>転置インデックス</b>です。', run: iiR(2), wait: 3400 },
      { line: [6], say: 'ポスティングリストの長さがその語の<b>文書頻度</b> (df) です。<b>running</b> は 4 件中 3 件にあり、<b>trail</b> は 1 件だけなので、文書についてずっと多くを語ります。', run: iiR(3), wait: 3600 },
      { line: [14], say: 'クエリ <b>red shoes</b> が読むのは自分の 2 行だけです。作業量は触れるポスティングリストで決まり、お店の商品数では決まりません。', run: iiR(4), wait: 3400 },
      { line: [7, 8, 9, 10, 11, 12, 13, 14], say: '<b>AND</b>: 昇順の 2 つのリストを 2 つのポインターでたどり、共通の ID を残します。[d1, d3] ∩ [d1, d4] = <b>[d1]</b>。', run: iiR(5), wait: 3400 },
      { line: [15], say: '<b>OR</b>: 和集合を取ると d1, d3, d4。多く見つかりますが、3 件のどれを先に出すべきでしょう? それが次のレッスンからのランキングの問題です。', run: iiR(6), wait: 3400 },
      { line: [16, 17, 18, 19, 20, 21, 22, 23, 24], say: 'フレーズのために、各語の<b>位置</b>も保存します。d3 には red も jacket もありますが位置は 0 と 2 なので、フレーズ「red jacket」には一致しません。', run: iiR(7), wait: 3800 },
      { line: [2, 5], say: 'Lucene からお店の検索ボックスまで、どの検索エンジンもこの一つの構造を中心に作られています。', run: iiR(8), wait: 3400 }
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
    ['gray', 'Ｒ と R は似ていても別の文字なので、単純な比較では一致しません。'],
    ['blue', 'NFKC: Ｒｕｎｎｉｎｇ → Running · ｼｭｰｽﾞ → シューズ'],
    ['blue', 'トークン: running · shoes · red'],
    ['green', 'インデックスとクエリは<b>同じ</b>アナライザーを使います。違うと、商品があっても「run shoe」で何も見つかりません。'],
    ['gray', '空白なし: 東京都の古着屋 は切れ目のない文字の並びです。'],
    ['blue', '7 文字から 6 つのバイグラム: 再現率が高く辞書は不要ですが、インデックスは大きくなります。'],
    ['blue', '4 語: 正確ですが、辞書の質次第です。'],
    ['red', 'バイグラム: 誤一致 (京都の検索で東京の店)。アナライザー: 正解。'],
    ['amber', 'バイグラム: 見つかる。アナライザー: 取りこぼし。古着 が 1 語の 古着屋 の中に隠れているからです。'],
    ['green', '本番では両方のフィールドを持って一緒に検索し、単語のフィールドに高い重みを付けることがよくあります。']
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
      a.text(T.id('qt'), 'クエリ: <b>京都</b>');
      a.add(T.id('b1'), 'miss'); a.add([T.id('c1'), T.id('c2')], 'on');
      a.text(T.id('vb'), '誤一致'); K.tone(a, T.id('vb'), 'red'); K.tone(a, T.id('j1'), 'red');
      a.text(T.id('vm'), '正解'); K.tone(a, T.id('vm'), 'green'); K.tone(a, T.id('j2'), 'green');
    } else if (k >= 8) {
      a.text(T.id('qt'), 'クエリ: <b>古着</b>');
      a.add(T.id('b4'), 'hit'); a.add([T.id('c4'), T.id('c5')], 'on'); a.add(T.id('m3'), 'miss');
      a.text(T.id('vb'), '一致'); K.tone(a, T.id('vb'), 'green'); K.tone(a, T.id('j1'), 'green');
      a.text(T.id('vm'), '取りこぼし'); K.tone(a, T.id('vm'), 'red'); K.tone(a, T.id('j2'), 'red');
    } else a.text(T.id('qt'), '');
  };
  var tkR = K.steps(tkDraw);

  S.push({
    level: 'core', id: 'tokenise-ja', title: 'テキストのトークン化 (日本語を含む)', pillar: 'テキスト解析', file: 'analyse.py',
    tag: 'インデックスの前に、テキストは<b>アナライザー</b>を通ります。正規化、分割、語幹処理です。日本語には空白がないので、<b>文字 n-gram</b> と<b>形態素解析器</b>のどちらかを選びますが、どちらにも固有の失敗があります。',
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
      tkRow('e0', 22, '入力されたクエリ', '<span class="tsrk-w">Ｒｕｎｎｉｎｇ Shoes, RED!</span>') +
      tkRow('e1', 80, 'Unicode 正規化 (NFKC)', '<span class="tsrk-w">Running Shoes, RED!</span>') +
      tkRow('e2', 138, '小文字化と分割', tkChips(TK_EN, 'en')) +
      tkRow('e3', 196, '語幹処理', tkChips(TK_ST, 'st')) +
      T.item('e4', 20, 256, 'クエリ「run shoe」→ <b>run · shoe</b>: 商品に一致します。', { w: 370, cls: 'tsrk-card green' }) +
      T.item('j0', 410, 22, '<div class="tsrk-lane-l">日本語: 単語の間に空白がない</div><div class="tsrk-ja">' +
        TK_DOC.split('').map(function (c, i) { return '<span id="' + T.id('c' + i) + '">' + c + '</span>'; }).join('') + '</div>', { w: 370, h: 74, cls: 'tsrk-card gray' }) +
      T.item('j1', 410, 106, '<div class="tsrk-lane-l">文字バイグラム (辞書なし) <span class="tsrk-verdict" id="' + T.id('vb') + '"></span></div>' + tkChips(TK_BI, 'b', ' '), { w: 370, h: 72, cls: 'tsrk-card blue' }) +
      T.item('j2', 410, 188, '<div class="tsrk-lane-l">形態素解析 (辞書あり) <span class="tsrk-verdict" id="' + T.id('vm') + '"></span></div>' + tkChips(TK_MO, 'm', ' '), { w: 370, h: 72, cls: 'tsrk-card blue' }) +
      T.item('j3', 410, 270, '<span id="' + T.id('qt') + '"></span>', { w: 370, cls: 'tsrk-card amber' }) +
      T.note('note', 20, 322, 760) +
      T.moral('moral', 398, '文書とクエリを同じ方法で解析する'),
    steps: [
      { line: [13], say: '実際のクエリは雑多です。大文字、句読点、そして日本語キーボードからの <b>全角</b>英字 (Ｒｕｎｎｉｎｇ など) は、普通に見えても別の文字です。', run: tkR(0), wait: 3600 },
      { line: [9], say: '<b>Unicode 正規化</b> (NFKC) は全角英字を通常の文字に、ｼｭｰｽﾞ のような半角カタカナを シューズ に変えます。', run: tkR(1), wait: 3400 },
      { line: [10], say: '小文字にしてから、英字と数字以外のところで分割します。句読点は消え、RED は <b>red</b> になります。', run: tkR(2), wait: 3000 },
      { line: [2, 3, 4, 5, 6, 11, 14], say: '<b>ステマー</b>は語尾を切ります: running → run、shoes → shoe。クエリも<b>同じアナライザー</b>を通るので、「run shoe」が一致するようになります。', run: tkR(3), wait: 3600 },
      { line: [28], say: '日本語は単語の間に空白を入れずに書くので、「空白で分割」では何も得られません。東京都の古着屋 は「東京にある古着の店」という意味です。', run: tkR(4), wait: 3600 },
      { line: [16, 17, 29], say: '<b>文字 n-gram</b> は辞書が不要です。2 文字の窓をテキストに沿ってずらし、隣り合う 2 文字の組をすべて語にします。', run: tkR(5), wait: 3400 },
      { line: [19, 20, 21, 22, 23, 24, 25, 26, 30], say: '<b>形態素解析器</b> (実際のシステムでは MeCab、Sudachi、Kuromoji など) は辞書を使ってテキストを単語に分けます: 東京 · 都 · の · 古着屋。', run: tkR(6), wait: 3800 },
      { line: [31, 32, 33], say: 'クエリ 京都: バイグラム 京都 は 東京都 の中にあるので、バイグラムのインデックスは京都の検索に東京の店を返します。アナライザーは正しく判断します。', run: tkR(7), wait: 3800 },
      { line: [31, 32, 34], say: 'クエリ 古着: アナライザーは 古着屋 を 1 語のままにしたので取りこぼします。バイグラムでは見つかります。2 つの方法は逆向きに失敗します。', run: tkR(8), wait: 3800 },
      { line: [8], say: 'よくある対策は、テキストを単語とバイグラムの 2 通りでインデックスし、単語に高い重みを付けることです。長い複合語向けに、より細かい分割モードを持つアナライザーもあります。', run: tkR(9), wait: 3800 }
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
    ['gray', 'OR で一致: d1, d3, d4, d5。d2 にはどちらの語もないのでスコアは 0 です。'],
    ['blue', 'tf は文書を 1 件ずつ見ます。語がどれだけありふれているかは、まだ何も示しません。'],
    ['blue', 'N = 5 件の商品名。df(red) = 2、df(shoes) = 3。'],
    ['blue', 'すべての商品名にある語 (df = N) は ln(1) = 0 になり、商品名を区別できません。'],
    ['blue', 'd3 = 0.916 (red のみ) · d4 = 0.511 (shoes のみ) · d2 = 0'],
    ['red', '順位: d5 1.532 · d1 1.427 · d3 0.916 · d4 0.511 · d2 0'],
    ['red', '「shoes」を 3 回並べただけの商品名が、クエリの両方の語を含む商品名に勝ちます。'],
    ['amber', '対策 1: tf を<b>飽和</b>させる。対策 2: <b>長さで正規化</b>する。この 2 つを合わせたものが BM25 です。'],
    ['amber', '対策 1: tf を<b>飽和</b>させる。対策 2: <b>長さで正規化</b>する。この 2 つを合わせたものが BM25 です。']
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
    level: 'core', id: 'tf-idf', title: 'TF-IDF: 語に重みを付ける', pillar: 'スコアリング', file: 'tfidf.py',
    tag: 'クエリの語を文書が何回使うか (<b>tf</b>) と、その語がどれだけ珍しいか (<b>idf</b>) を掛けて文書をスコア付けします。良い考えですが、生の回数は操作できてしまいます。',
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
      F.item('q', 20, 4, 'クエリ: <b>red shoes</b>', { cls: 'label' }) +
      F.item('hd', 20, 30, K.cell(44, '文書') + K.cell(190, '商品名') + K.cell(56, 'tf red', 'r') + K.cell(66, 'tf shoes', 'r') + K.cell(0, 'TF-IDF スコア', 'g r'), { w: 520, h: 24, cls: 'tsrk-row tsrk-head' }) +
      TF_DOCS.map(function (t, d) {
        return F.item('r' + d, 20, TF_Y(d), K.cell(44, '<span class="tsrk-id">d' + (d + 1) + '</span>') + K.cell(190, t, 'm') +
          K.cell(56, '', 'r b', F.id('r' + d + 't0')) +
          K.cell(66, '<span id="' + F.id('r' + d + 't1x') + '" class="tsrk-w"><span id="' + F.id('r' + d + 't1') + '"></span></span>', 'r b') +
          '<span class="tsrk-bar"><i id="' + F.id('r' + d + 'b') + '"></i></span><span class="tsrk-val" id="' + F.id('r' + d + 's') + '"></span>',
          { w: 520, h: 36, cls: 'tsrk-row blue' });
      }).join('') +
      F.item('idf', 560, 30, '<div class="hd">IDF = ln(N / df)</div>' +
        '<div class="tsrk-kv"><i>N (商品名の数)</i><b>5</b></div>' +
        '<div class="tsrk-kv"><i>red: df 2</i><b id="' + F.id('i0') + '">?</b></div>' +
        '<div class="tsrk-kv"><i>shoes: df 3</i><b id="' + F.id('i1') + '">?</b></div>', { w: 220, cls: 'tsrk-card purple' }) +
      F.note('note', 20, 300, 760) +
      F.moral('moral', 398, '珍しい語ほど重いが、生の回数は操作できる'),
    steps: [
      { line: [1, 2, 3, 4], say: '商品名 5 件とクエリ <b>red shoes</b>。4 件が 2 語のうち少なくとも 1 つを含みます。どれを先に出すべきでしょう?', run: tfR(0), wait: 3200 },
      { line: [5, 6], say: '<b>単語頻度</b> (tf): クエリの各語が各商品名に何回出るか。d5 は <b>shoes</b> を 3 回言っています。', run: tfR(1), wait: 3200 },
      { line: [7, 8], say: '<b>文書頻度</b> (df): その語がいくつの商品名に出るか。<b>red</b> は 5 件中 2 件、<b>shoes</b> は 3 件です。', run: tfR(2), wait: 3200 },
      { line: [9], say: '<b>逆文書頻度</b>: idf = ln(N / df)。珍しい語ほど大きな重みになります: red 0.916、shoes 0.511。', run: tfR(3), wait: 3400 },
      { line: [10, 11], say: 'スコア = クエリの語ごとの tf × idf の合計。d1 は各語を 1 回ずつ含むので 0.916 + 0.511 = <b>1.427</b>。', run: tfR(4), wait: 3400 },
      { line: [12, 13, 14], say: 'スコアで並べると、d5 が 3 × 0.511 = <b>1.532</b> で先頭になり、本物の赤い靴 d1 より上に来ます。', run: tfR(5), wait: 3400 },
      { line: [15, 16], say: 'これが<b>キーワードの詰め込み</b>です。生の tf は際限なく増えるので、語を繰り返せば順位が買えます。出品者が書く商品名でよく見られます。', run: tfR(6), wait: 3600 },
      { line: [6], say: '生の tf は<b>長さ</b>も無視します。40 語の説明文での red 1 回は、3 語の商品名での 1 回より弱い証拠なのに、同じスコアになります。', run: tfR(7), wait: 3800 },
      { line: [9, 11], say: 'TF-IDF は考え方は正しいものの、計算が単純すぎます。次の BM25 は考え方を保ったまま、両方の問題を直します。', run: tfR(8), wait: 3400 }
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
    '<text x="186" y="234" text-anchor="middle">単語頻度 (tf)</text>' +
    '<line id="' + M.id('la') + '" class="ln a" x1="' + bmX(0) + '" y1="' + bmY(0) + '" x2="' + bmX(3) + '" y2="' + bmY(3) + '"/>' +
    '<text id="' + M.id('ta') + '" class="k a" x="' + (bmX(3) + 6) + '" y="' + (bmY(3) + 10) + '">生の tf</text>' +
    '<line id="' + M.id('lz') + '" class="gl" x1="40" x2="330" y1="' + bmY(2.2) + '" y2="' + bmY(2.2) + '"/>' +
    '<text id="' + M.id('tz') + '" x="330" y="' + (bmY(2.2) - 6) + '" text-anchor="end">k1 + 1 = 2.2</text>' +
    '<polyline id="' + M.id('lb') + '" class="ln b" points="' + bmCurve(BM_AVG) + '"/>' +
    '<text id="' + M.id('tb') + '" class="k b" x="330" y="' + (bmY(bmTf(10, BM_AVG)) + 18) + '" text-anchor="end">BM25、平均の長さ</text>' +
    '<polyline id="' + M.id('lc') + '" class="ln c" points="' + bmCurve(4) + '"/>' +
    '<text id="' + M.id('tc') + '" class="k c" x="330" y="' + (bmY(bmTf(10, 4)) + 34) + '" text-anchor="end">BM25、長さ 4</text>' +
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
    if (k === 8) M.say(a, 'note', 'blue', 'Lucene、Elasticsearch、OpenSearch の既定値は <b>k1 = 1.2, b = 0.75</b>。長さがあまり意味を持たない短いフィールドでは b を下げます。変更はすべて評価済みクエリで確かめましょう。');
  };
  var bmR = K.steps(bmDraw);

  S.push({
    level: 'core', id: 'bm25', title: 'BM25 を手で計算する', pillar: 'スコアリング', file: 'bm25.py',
    tag: '<b>BM25</b> は TF-IDF に 2 つの修正を加えたものです。繰り返しは<b>飽和</b>し (k1 で調整)、長い文書は<b>正規化</b>されます (b で調整)。スコアを 1 つ手で計算し、コードで確かめます。',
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
      M.item('wk', 400, 74, '<div class="hd">計算例 (k1 = 1.2, b = 0.75, avgdl = 3.2)</div>' +
        bmKv('v0', 'idf(red)、df は 5 件中 2') + bmKv('v1', 'idf(shoes)、df は 5 件中 3') +
        bmKv('v2', 'd1: 各語 1 回、長さ 3') + bmKv('v3', 'd5: shoes × 3、長さ 4'), { w: 380, cls: 'tsrk-card blue' }) +
      M.item('rk0', 20, 250, bmRank('TF-IDF', TF_S, TF_RANK), { w: 370, h: 38, cls: 'tsrk-row red' }) +
      M.item('rk1', 20, 296, bmRank('BM25', BM_S, BM_RANK), { w: 370, h: 38, cls: 'tsrk-row green' }) +
      M.note('note', 400, 250, 380) +
      M.moral('moral', 398, '珍しい語は効き、繰り返しは飽和し、長さは公平に'),
    steps: [
      { line: [12, 13, 16], say: '<b>BM25</b> は Lucene、Elasticsearch、OpenSearch の既定のランキングです。TF-IDF に 2 つの修正を加えたもので、tf は<b>飽和</b>し、長い文書は<b>正規化</b>されます。', run: bmR(0), wait: 3600 },
      { line: [8, 9, 10], say: 'その idf は ln(1 + (N − df + 0.5) / (df + 0.5)) という平滑化された形で、負になりません: red <b>0.8755</b>、shoes <b>0.5390</b>。', run: bmR(1), wait: 3600 },
      { line: [11, 13], say: 'tf の部分は急に上がってから <b>k1 + 1 = 2.2</b> に向かって平らになります。10 回目の繰り返しはほとんど何も加えません。', run: bmR(2), wait: 3400 },
      { line: [13], say: '一般的な <b>k1 = 1.2</b> では、1 回の出現は 1.0、3 回でも 3 ではなく 1.571 です。詰め込みは割に合わなくなります。', run: bmR(3), wait: 3400 },
      { line: [7, 12], say: '<b>b = 0.75</b> は長さで調整します。d5 は平均 3.2 語に対して 4 語なので、1 回ごとの出現が少し軽くなります。', run: bmR(4), wait: 3600 },
      { line: [14, 15, 16], say: '<b>d1</b>: 長さ 3 で各語 1 回なので tf の部分は 1.0262、1.0262 × (0.8755 + 0.5390) = <b>1.4516</b>。', run: bmR(5), wait: 3600 },
      { line: [16], say: '<b>d5</b>: 長さ 4 で shoes 3 回でも tf の部分は 1.4915 だけ。idf 0.5390 を掛けて <b>0.8039</b>。', run: bmR(6), wait: 3600 },
      { line: [17, 18, 19], say: '新しい順位: d1 が先頭に戻り、d3 が 2 位、詰め込みの d5 は 3 位に下がります。同じ文書で、より公平な計算です。', run: bmR(7), wait: 3400 },
      { line: [4], say: 'k1 と b は調整つまみです。変えるのは根拠があるときだけ: 評価済みクエリのセットと指標。これは次のレベルで扱います。', run: bmR(8), wait: 3600 },
      { line: [20], say: 'BM25 は、新しい手法がすべて超えなければならない基準です。', run: bmR(9), wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'inverted-index': {
      facts: [['ポスティングリスト', 'ある語を含む文書の ID (多くは位置も) を並べたもの'],
        ['文書頻度 (df)', '語のポスティングリストの長さ。その語を含む文書の数'],
        ['位置付きインデックス', '各語の出現位置を保存し、フレーズや近接のクエリを可能にする'],
        ['セグメント', 'Lucene 系のエンジンは変更不可のセグメントにインデックスを書き、裏でマージする']],
      pitfalls: ['検索インデックスを使わず、データベースで LIKE \'%shoe%\' で走査すること。1,000 行なら問題なくても、1,000 万行ではつらくなります。',
        'インデックス内では更新が削除と再登録であることを忘れること。更新が多いとマージの負荷になります。',
        'フレーズクエリを使わないのに、すべてを位置付きでインデックスすること。インデックスが無駄に大きくなります。'],
      uses: ['商品検索、サイト内検索、ログ検索 (Elasticsearch、OpenSearch、Solr) はすべて転置インデックスの上に作られています。',
        'データベースも全文検索に同じ構造を加えています。例: PostgreSQL の tsvector に対する GIN インデックス。'],
      interview: [{ q: '巨大なインデックスでも、2 語の AND クエリが速いのはなぜですか?', a: '各語のポスティングリストは昇順なので、エンジンは 2 つのリストを 2 つのポインター (とスキップリスト) でたどり、コレクション全体ではなく、その語を含む文書だけに触れます。' },
        { q: 'フレーズクエリはどう動きますか?', a: 'インデックスは位置を保存しています。エンジンはポスティングリストの共通部分を取り、2 番目の語が 1 番目の語の位置 p + 1 にある文書だけを残します。' }]
    },
    'tokenise-ja': {
      facts: [['アナライザー', 'テキストに適用する、正規化 → トークン化 → フィルター (小文字化、語幹処理、ストップワード) の一連の処理'],
        ['NFKC', '全角英字や半角カタカナを標準の形にそろえる Unicode 正規化'],
        ['文字 n-gram', 'n 文字の連なりをすべて語とする。日本語ではバイグラム (n = 2) が一般的'],
        ['形態素解析器', '辞書とコストを使ってテキストを単語に分ける。例: MeCab、Sudachi、Kuromoji']],
      pitfalls: ['クエリ時とインデックス時で別のアナライザーを使うこと。語が決して一致しません。',
        'バイグラムのみ: 京都のクエリが 東京都 に一致し、再現率重視の雑音が上位を埋めます。',
        '辞書のみ: 辞書が知らない新しい商品名や複合語がうまく分割されないか、取りこぼされます。',
        'NFKC を忘れて、ＡＢＣ と ABC が別の語になること。'],
      uses: ['日本語の EC 検索では、形態素のフィールドと n-gram のフィールドを両方インデックスし、重みを付けるのが一般的です。',
        'Elasticsearch には Kuromoji プラグインと CJK バイグラムフィルターがあり、Sudachi には短・中・長の分割モードがあります。'],
      interview: [{ q: '日本語ならバイグラムだけでよいのでは?', a: '辞書なしで高い再現率が得られますが、単語の境界をまたぐ誤一致 (東京都 の中の 京都) が起き、インデックスも大きくなります。多くのシステムはバイグラムと形態素のフィールドを組み合わせ、単語の一致に高い重みを付けます。' },
        { q: 'ステマーは何をし、何がうまくいかないことがありますか?', a: '語尾を切って、語形を一つの語にまとめます (running → run)。強すぎるステマーは無関係な語をまとめてしまい (例: university と universe)、適合率を下げます。' }]
    },
    'tf-idf': {
      facts: [['tf', 'ある語が 1 つの文書に出現する回数'],
        ['idf', 'ln(N / df): 珍しい語ほど高く、すべての文書にある語は 0'],
        ['スコア', 'クエリの語ごとの tf × idf の合計'],
        ['ストップワード', '意味の少ない非常にありふれた語 (the、of、の)。idf がすでに低い重みを与える']],
      pitfalls: ['生の tf は繰り返しを評価するので、キーワードを詰め込んだ商品名が上がります。',
        '長さの正規化なし: 何でも書いた長い説明文が勝ちます。',
        '小さいか偏ったサンプルで idf を計算し、ありふれた語が珍しく見えること。'],
      uses: ['テキストの類似度、キーワード抽出、文書のクラスタリングの手軽な基準として今も使われます。',
        'scikit-learn の TfidfVectorizer は、テキスト分類のよくある出発点です。'],
      interview: [{ q: 'すべての文書に出る語の重みが 0 になるのはなぜですか?', a: 'idf = ln(N / df) = ln(1) = 0。すべての文書にある語は文書を区別できないので、ランキングを変えるべきではありません。' }]
    },
    'bm25': {
      facts: [['k1', 'tf がどれだけ速く飽和するか。典型的な範囲は 1.2〜2.0、既定値は 1.2'],
        ['b', '長さがどれだけ効くか。0〜1、既定値は 0.75'],
        ['avgdl', 'コレクション内の文書 (またはフィールド) の平均の長さ'],
        ['BM25F', '1 つの BM25 スコアの中でフィールド (タイトル、本文) に重みを付ける派生版']],
      pitfalls: ['効果を測る評価済みクエリのセットなしに、k1 や b を感覚で変えること。',
        '異なるクエリ間で BM25 の生スコアを比べること。決まった尺度はありません。',
        '商品名のような短いフィールドに b = 0.75 を使うと、少し長い商品名を罰しすぎることがあります。'],
      uses: ['Lucene、Elasticsearch、OpenSearch、Solr の既定の類似度。',
        'ハイブリッド検索や再ランキングのシステムでの第 1 段の検索と、強力な基準。'],
      interview: [{ q: 'BM25 の k1 と b は何を調整しますか?', a: 'k1 は単語頻度の飽和 (繰り返しがどれだけ追加で効くか) を、b は長さの正規化 (0 = 長さを無視、1 = 完全に正規化) を調整します。' },
        { q: 'BM25 のスコアをクエリ間で比べられないのはなぜですか?', a: 'クエリの語の idf と語の数に左右されるので、あるクエリのスコア 8 は別のクエリのスコア 8 について何も語りません。1 つのクエリ内での順位付けだけに使いましょう。' }]
    }
  });
})();
