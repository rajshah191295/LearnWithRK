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
    level: 'core', id: 'why-rag', title: 'なぜ RAG か：検索してから生成', pillar: '基本', file: 'rag.py',
    tag: 'モデルが知っているのは学習データだけです。<b>RAG</b> はまず自分たちの文書から適切な文章を<b>検索（retrieve）</b>し、それをもとにモデルに回答を<b>生成（generate）</b>させます。',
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
      I('rg1-wr-q', 20, 12, '質問：<b>' + WR_Q + '</b>', { cls: 'chip blue big hidden' }) +
      I('rg1-wr-kb', 20, 56, '<span class="region-l">ナレッジベース · ハンドブック</span>', { w: 344, h: 318, cls: 'region hidden' }) +
      I('rg1-wr-sh', 276, 64, '共通の単語', { w: 80, cls: 'label rg1-right hidden' }) +
      WR_DOCS.map(function (d, i) {
        return I('rg1-wr-d' + i, 32, 86 + i * 70, '<b class="rg1-tagn">doc ' + i + '</b><span class="rg1-dt" id="rg1-wr-d' + i + 't">' + d + '</span>' +
          '<b class="rg1-sc" id="rg1-wr-d' + i + 's">–</b>', { w: 320, h: 60, cls: 'rg1-doc gray hidden' });
      }).join('') +
      I('rg1-wr-pr', 384, 56, '<div class="hd">プロンプト</div><div class="rg1-pr"><i>Context:</i>' +
        WR_TOP.map(function (d, r) { return '<div class="rg1-pc" id="rg1-wr-p' + r + '">[doc ' + d + '] ' + WR_DOCS[d] + '</div>'; }).join('') +
        '<i>Question:</i><div>' + WR_Q + '</div></div>', { w: 214, cls: 'card blue hidden' }) +
      node('rg1-wr-m', 616, 56, 164, 58, '🧠', 'モデル', '公開テキストのみ', 'purple') +
      I('rg1-wr-ans', 616, 130, '<div class="hd" id="rg1-wr-ah">回答</div><div class="rg1-ct" id="rg1-wr-at">–</div>' +
        '<div class="rg1-src" id="rg1-wr-as">–</div>', { w: 164, cls: 'card gray hidden' }) +
      I('rg1-wr-note', 384, 306, '<span id="rg1-wr-nt">–</span>', { w: 396, cls: 'rg1-note amber hidden' }) +
      moral('rg1-wr-moral', 398, 'まず事実を検索し、それからモデルに回答を書かせる'),
    steps: [
      { line: 20, say: 'ShopCo の新入社員が質問をします。答えは社内ハンドブック、つまり<b>非公開</b>の文書に書かれています。', run: function (a) {
        a.show('rg1-wr-q rg1-wr-m');
      }, wait: 2600 },
      { line: [6, 7, 8, 21], say: 'モデルだけに聞くと<b>推測</b>で答えます。ShopCo のハンドブックを見たことがないので、自信ありげな答えをでっち上げます。', run: function (a) {
        a.send('rg1-wr-q', 'rg1-wr-m', '質問');
        a.later(600, function () { wrAnswer(a, 'red', '回答 · RAG なし', 'Maybe 15 days?', '✗ でっち上げ'); a.add('rg1-wr-ans', 'shake'); });
        a.show('rg1-wr-note');
        a.text('rg1-wr-nt', 'モデルが知っているのは<b>学習データ</b>、つまりカットオフ日までの公開テキストだけです。非公開の事実、新しい事実、変更された事実は含まれていません。');
      }, wait: 3200 },
      { line: [1, 2, 3, 4, 5], say: 'RAG は<b>ナレッジベース</b>を追加します。自分たちの文書をモデルの<b>外</b>に保存し、質問のたびに検索します。', run: function (a) {
        a.rm('rg1-wr-ans', 'shake'); a.hide('rg1-wr-ans rg1-wr-note');
        a.show('rg1-wr-kb'); a.show(wrDocs);
      }, wait: 2800 },
      { line: [10, 11, 12], say: 'ステップ 1 <b>検索（retrieve）</b>：すべての文書を質問と照らしてスコア付けします。ここでのスコアは単に共通する単語の数で、doc 0 の共通単語数は <b>' + WR_S[0] + '</b>.', run: function (a) {
        wrScores(a, true);
        WR_S.forEach(function (s, i) { a.flash('rg1-wr-d' + i + 's', 'pulse'); });
      }, wait: 3000 },
      { line: [13, 14], say: '上位 <b>2</b> 件を残します：doc ' + WR_TOP[0] + ' と doc ' + WR_TOP[1] + '。モデルに渡すのはこれだけで、ハンドブック全体ではありません。', run: function (a) {
        wrScores(a, true);
        wrDocs.forEach(function (id, i) {
          if (WR_TOP.indexOf(i) !== -1) { tone(a, id, 'green'); a.rm(id, 'dim'); } else { tone(a, id, 'gray'); a.add(id, 'dim'); }
        });
      }, wait: 2800 },
      { line: [15, 16, 17, 18], say: 'ステップ 2 <b>拡張（augment）</b>：検索したテキストを、質問の上に置いてプロンプトに貼り付けます。', run: function (a) {
        a.show('rg1-wr-pr');
        a.send('rg1-wr-d' + WR_TOP[0], 'rg1-wr-p0', 'doc ' + WR_TOP[0], 'ok');
        a.later(300, function () { a.send('rg1-wr-d' + WR_TOP[1], 'rg1-wr-p1', 'doc ' + WR_TOP[1], 'ok'); });
      }, wait: 2800 },
      { line: [9, 19, 22], say: 'ステップ 3 <b>生成（generate）</b>：モデルはプロンプトを読み、コンテキストをもとに回答します。さらに、答えが<b>どこ</b>から来たかも示せます。', run: function (a) {
        a.set('rg1-wr-mv', 'コンテキストを読む');
        a.send('rg1-wr-pr', 'rg1-wr-m', 'プロンプト');
        a.later(600, function () { wrAnswer(a, 'green', '回答 · RAG', '新入社員の休暇は年 <b>20 日</b>です。', '✓ 出典：doc 0'); a.add('rg1-wr-ans', 'glow'); });
      }, wait: 3200 },
      { line: [23, 24], say: '方針が 22 日に変わりました。<b>文書を編集する</b>だけで、次の回答は正しくなります。再学習は不要です。', run: function (a) {
        a.rm('rg1-wr-ans', 'glow');
        a.set('rg1-wr-d0t', WR_NEW);
        a.text('rg1-wr-p0', '[doc 0] ' + WR_NEW);
        wrAnswer(a, 'green', '回答 · RAG', '新入社員の休暇は年 <b>22 日</b>です。', '✓ 出典：doc 0');
        a.show('rg1-wr-note'); tone(a, 'rg1-wr-note', 'green');
        a.text('rg1-wr-nt', '知識はモデルの重みではなく<b>文書</b>の中にあります。文書を更新すれば、回答も更新されます。');
      }, wait: 3400 },
      { line: [11, 15, 19], say: '検索、拡張、生成：モデルは自分の記憶ではなく、あなたの事実をもとに答えます。', run: function (a) {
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
  var CH_STRAT = ['8 語 · オーバーラップ 0', '8 語 · オーバーラップ 2', '文単位'];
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
    level: 'core', id: 'chunking', title: '文書のチャンク分割', pillar: '取り込み', file: 'chunking.py',
    tag: '文書はインデックス化の前に小さな<b>チャンク</b>に分割されます。どこで区切るかによって、事実が<b>まとまったまま</b>残るか、そして検索で見つけられるかが決まります。',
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
      I('rg1-ch-st', 20, 136, 'チャンク分割：<b id="rg1-ch-stt">–</b>', { cls: 'chip amber hidden' }) +
      range(3).map(function (k) {
        return I('rg1-ch-r' + k, 20, 176 + k * 54, '<b class="rg1-tagn">チャンク ' + k + '</b><span class="rg1-ctx" id="rg1-ch-r' + k + 't">–</span>' +
          '<b class="rg1-sc" id="rg1-ch-r' + k + 's">–</b>', { w: 500, h: 48, cls: 'rg1-doc ' + CH_TN[k] + ' hidden' });
      }).join('') +
      I('rg1-ch-sh', 440, 156, '共通の単語', { w: 80, cls: 'label rg1-right hidden' }) +
      I('rg1-ch-q', 540, 136, '<div class="hd">質問</div><div class="rg1-ct">' + CH_Q + '?</div>', { w: 240, cls: 'card blue hidden' }) +
      I('rg1-ch-ans', 540, 228, '<div class="hd" id="rg1-ch-ah">モデルが見るチャンク</div><div class="rg1-ct" id="rg1-ch-at">–</div>',
        { w: 240, cls: 'card gray hidden' }) +
      I('rg1-ch-cmp', 540, 136, '<div class="hd">比較</div>' + range(3).map(function (m) {
        var ok = CH_BEST[m] !== 0;
        return '<div class="rg1-cmp ' + (ok ? 'green' : 'red') + '"><b>' + CH_STRAT[m] + '</b><span>' + CH[m].length + ' チャンク · ' +
          CH_STORED[m] + ' 語を保存 · ' + (ok ? '✓ 事実がまとまっている' : '✗ 事実が分断') + '</span></div>';
      }).join(''), { w: 240, cls: 'card gray hidden' }) +
      I('rg1-ch-note', 20, 342, '<span id="rg1-ch-nt">–</span>', { w: 500, cls: 'rg1-note red hidden' }) +
      moral('rg1-ch-moral', 398, 'N 語ごとではなく、意味の切れ目で区切る'),
    steps: [
      { line: [0, 1, 2, 3], say: 'ハンドブックの 1 ページ：3 文、 ' + CH_W.length + ' 語です。実際の文書はずっと長いので、小さな<b>チャンク</b>に分割し、最適なものだけを検索します。', run: function (a) {
        a.show('rg1-ch-doc');
        chPaint(a, null);
      }, wait: 3000 },
      { line: [5, 6, 7, 8, 9, 10, 11, 12, 13], say: '最も単純な方法は<b>固定サイズ</b>です。8 語ごとに新しいチャンクを始めるので、チャンクは <b>' + CH[0].length + '</b> 個になります。', run: function (a) {
        chPaint(a, 0);
        chRowsSet(a, 0, false);
      }, wait: 3000 },
      { line: [8, 9, 10], say: 'しかし区切りが<b>文の途中</b>に入ります：「Refunds reach | your card in 5 days.」。返金に関する事実が 2 つに分かれてしまいました。', run: function (a) {
        chPaint(a, 0); chRowsSet(a, 0, false);
        a.show('rg1-ch-note'); tone(a, 'rg1-ch-note', 'red');
        a.text('rg1-ch-nt', '✂ 固定サイズの区切りは意味を無視します。「Refunds」はチャンク 0 にありますが、「in 5 days」はチャンク 1 にあります。');
        a.add('rg1-ch-w7 rg1-ch-w15', 'shake');
      }, wait: 3200 },
      { line: [14, 15, 16, 17, 20], say: 'では「How fast do refunds reach my card?」で検索します。チャンク 0 の共通単語数は <b>' + CH_SC[0][0] + '</b> 語で、最多です。', run: function (a) {
        a.rm('rg1-ch-w7 rg1-ch-w15', 'shake'); a.hide('rg1-ch-note');
        chRowsSet(a, 0, true); a.show('rg1-ch-q rg1-ch-sh');
        chPick(a, 0);
      }, wait: 3000 },
      { line: [20, 21, 22], say: 'モデルが見るのはチャンク 0 だけです。そこにある数字は <b>30 日</b>だけで、これは返金ではなく<b>返品</b>の期間です。誤った回答になります。', run: function (a) {
        chRowsSet(a, 0, true); chPick(a, 0);
        a.show('rg1-ch-ans'); tone(a, 'rg1-ch-ans', 'red');
        a.text('rg1-ch-ah', 'モデルが見るのはチャンク 0');
        a.set('rg1-ch-at', '「返金には <b>30 日</b>かかります。」 ✗');
        a.send('rg1-ch-r0', 'rg1-ch-ans', 'チャンク 0', 'bad');
      }, wait: 3200 },
      { line: [6, 18, 19], say: '<b>オーバーラップ（重なり）</b>を追加します。各チャンクは前のチャンクの 6 語後から始まるので、隣同士で 2 語を共有します（破線）。', run: function (a) {
        a.hide('rg1-ch-ans');
        chPaint(a, 1);
        chRowsSet(a, 1, false);
      }, wait: 3000 },
      { line: [20, 21, 23], say: 'これでチャンク 1 に返金の文がまるごと入りました。スコアは <b>' + CH_SC[1][1] + '</b> で 1 位となり、回答も正しく <b>5 日</b>になります。', run: function (a) {
        chPaint(a, 1); chRowsSet(a, 1, true); chPick(a, 1);
        a.show('rg1-ch-ans'); tone(a, 'rg1-ch-ans', 'green');
        a.text('rg1-ch-ah', 'モデルが見るのはチャンク 1');
        a.set('rg1-ch-at', '「返金は <b>5 日</b>でカードに届きます。」 ✓');
        a.send('rg1-ch-r1', 'rg1-ch-ans', 'チャンク 1', 'ok');
      }, wait: 3200 },
      { line: 24, say: 'オーバーラップは容量を使います：保存される語数は <b>' + CH_STORED[1] + '</b> 語（重なりなしでは ' + CH_STORED[0] + '語）。<b>文</b>単位で区切れば、重複なしですべての事実がまとまったまま残ります。', run: function (a) {
        a.hide('rg1-ch-ans rg1-ch-q rg1-ch-sh');
        chPaint(a, 2); chRowsSet(a, 2, false);
        a.show('rg1-ch-cmp');
      }, wait: 3400 },
      { line: [5, 24], say: '良いチャンクは文書の構造（文、段落、見出し）に沿っています。', run: function (a) {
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
    level: 'core', id: 'embeddings-search', title: '埋め込みと類似度', pillar: '検索（リトリーバル）', file: 'similarity.py',
    tag: '<b>埋め込み（エンベディング）</b>は、テキストをその意味を捉えた数値のベクトルに変換します。<b>コサイン類似度</b>を使うと、共通の単語がなくても同じ意味の文書を見つけられます。',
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
      I('rg1-em-q', 20, 12, 'クエリ：<b id="rg1-em-qt">' + EM_Q[0][0] + '</b>', { cls: 'chip amber big hidden' }) +
      I('rg1-em-lg', 400, 18, EM_DIMS.map(function (d) { return '<span class="rg1-lgi"><i class="' + d[1] + '"></i>' + d[0] + '</span>'; }).join(''),
        { w: 350, cls: 'rg1-legend hidden' }) +
      EM_D.map(function (d, i) {
        return I('rg1-em-r' + i, 20, 60 + i * 68, '<div class="rg1-el"><div class="rg1-er1"><b class="rg1-tagn">d' + i + '</b><span class="rg1-et">' + d[0] + '</span></div>' +
          '<div class="rg1-er2"><span class="rg1-vb">' + emBars(d[2]) + '</span><code>' + emVec(d[2]) + '</code></div></div>' +
          '<div class="rg1-es"><span class="rg1-bar"><i id="rg1-em-r' + i + 'b"></i><em></em></span><b id="rg1-em-r' + i + 's">–</b></div>',
          { w: 520, h: 60, cls: 'rg1-erow rg1-novec gray hidden' });
      }).join('') +
      I('rg1-em-sh', 410, 40, 'コサイン類似度', { w: 120, cls: 'label rg1-right hidden' }) +
      I('rg1-em-qc', 560, 60, '<div class="hd">クエリのベクトル</div><div class="rg1-qrow"><span class="rg1-vb rg1-vbig" id="rg1-em-qb">' + emBars(EM_Q[0][1]) +
        '</span><code id="rg1-em-qv">' + emVec(EM_Q[0][1]) + '</code></div>', { w: 220, cls: 'card amber hidden' }) +
      I('rg1-em-res', 560, 164, '<div class="hd" id="rg1-em-rh">–</div><div class="rg1-ct" id="rg1-em-rb">–</div>', { w: 220, cls: 'card gray hidden' }) +
      I('rg1-em-note', 20, 336, 'トイモデル：名前付きの次元が <b>4 つ</b>。実際の埋め込みモデルは名前のない次元を<b>数百</b>使います。',
        { w: 520, cls: 'rg1-note blue hidden' }) +
      moral('rg1-em-moral', 398, '埋め込みは意味で一致させ、最小スコアが弱い一致を止める'),
    steps: [
      { line: [1, 2, 3, 4, 5], say: 'ヘルプデスクに短い文書が 4 つあります。検索では、ユーザーの質問と同じ<b>意味</b>の文書を見つける必要があります。', run: function (a) {
        a.show(emRows);
      }, wait: 2600 },
      { line: [1, 6], say: '<b>埋め込みモデル</b>が各文書をベクトルに変換します。このトイ例では、各数値はテキストが hardware、money、travel、food のそれぞれについてどの程度の内容かを表します。', run: function (a) {
        a.rm(emRows, 'rg1-novec');
        a.show('rg1-em-lg rg1-em-note');
      }, wait: 3200 },
      { line: [12, 13, 14, 15, 22], say: 'クエリ：「My laptop will not turn on」。<b>キーワード</b>検索には同じ単語が必要です。単語を 1 つ共有しているのは「Laptop bags for sale」だけです。誤った文書です。', run: function (a) {
        a.rm(emRows, 'rg1-novec');
        a.hide('rg1-em-note');
        a.show('rg1-em-q'); emQuery(a, 0);
        tone(a, 'rg1-em-r' + EM_KW[0], 'red'); a.add('rg1-em-r' + EM_KW[0], 'shake');
        emRes(a, 'red', 'キーワード検索', '共通の単語：<b>laptop</b> → 「Laptop bags for sale」 ✗');
      }, wait: 3200 },
      { line: [6, 7, 17], say: 'クエリも<b>同じ</b>埋め込みモデルを通します。そのベクトルは主に「hardware」です：<b>' + emVec(EM_Q[0][1]) + '</b>.', run: function (a) {
        a.rm('rg1-em-r' + EM_KW[0], 'shake'); tone(a, 'rg1-em-r' + EM_KW[0], 'gray');
        a.hide('rg1-em-res');
        a.show('rg1-em-qc'); a.add('rg1-em-qc', 'glow');
      }, wait: 2800 },
      { line: [9, 10, 11], say: '<b>コサイン類似度</b>は方向を比較します：内積 ÷ 長さ。d0 の場合： ' + f2(dot(EM_Q[0][1], EM_D[0][2])) + ' / (' +
        f2(len(EM_Q[0][1])) + ' × ' + f2(len(EM_D[0][2])) + ') = <b>' + f2(EM_SC[0][0]) + '</b>.', run: function (a) {
        a.rm('rg1-em-qc', 'glow');
        a.show('rg1-em-sh');
        emRes(a, 'amber', 'cosine(q, d0)', 'q · d0 / (|q| × |d0|)<br>= ' + f2(dot(EM_Q[0][1], EM_D[0][2])) + ' / (' + f2(len(EM_Q[0][1])) + ' × ' +
          f2(len(EM_D[0][2])) + ') = <b>' + f2(EM_SC[0][0]) + '</b>');
        emScores(a, null);
        a.css('rg1-em-r0b', 'width', Math.round(EM_SC[0][0] * 100) + '%'); a.text('rg1-em-r0s', f2(EM_SC[0][0]));
        a.add('rg1-em-r0', 'glow');
      }, wait: 3400 },
      { line: [16, 17, 18, 23], say: 'すべての文書をスコア付けします。「Computer won’t power up?」が <b>' + f2(EM_SC[0][0]) + '</b> で 1 位です。共通の単語は 1 つもありませんが、意味が同じです。', run: function (a) {
        a.rm('rg1-em-r0', 'glow');
        emScores(a, 0);
        tone(a, emRows, 'gray'); tone(a, 'rg1-em-r' + EM_BEST[0], 'green'); a.add('rg1-em-r' + EM_BEST[0], 'glow');
        emRes(a, 'green', '埋め込み検索', '最良：<b>d' + EM_BEST[0] + '</b> 「Computer won’t power up?」 ✓<br>bags の文書は 2 位 (' + f2(EM_SC[0][3]) + ').');
      }, wait: 3200 },
      { line: [8, 24], say: '次は話題外の質問：「Where can I get good pizza?」。そのベクトルは主に「food」ですが、food に関する文書はありません。最高スコアでも <b>' + f2(EM_SC[1][EM_BEST[1]]) + '</b>.', run: function (a) {
        a.rm(emRows, 'glow'); tone(a, emRows, 'gray');
        emQuery(a, 1); a.flash('rg1-em-q rg1-em-qc', 'pulse');
        emScores(a, 1);
        a.hide('rg1-em-res');
      }, wait: 3400 },
      { line: [16, 19, 20, 21], say: '最近傍探索は<b>必ず</b>何かを返します。<b>最小スコア</b> (' + EM_MIN + ') を設けると、旅行の文書から答える代わりに「わかりません」と言えるようになります。', run: function (a) {
        emScores(a, 1);
        a.add(emRows, 'rg1-th');
        tone(a, 'rg1-em-r' + EM_BEST[1], 'red');
        emRes(a, 'red', '最良 ' + f2(EM_SC[1][EM_BEST[1]]) + ' &lt; 最小 ' + EM_MIN, '良い一致なし → <b>None</b>。作り話の回答より「わかりません」のほうが良い。');
      }, wait: 3600 },
      { line: [9, 11, 21], say: '意味が同じなら方向が似て、スコアが高くなります。スコアが低すぎるなら、ここに答えはないということです。', run: function (a) {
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
    ['総当たり', VI_P.length, VI_K],
    ['インデックス · nprobe = 1', VI_R[0].n, VI_R[0].hit],
    ['インデックス · nprobe = 2', VI_R[1].n, VI_R[1].hit]
  ];

  S.push({
    level: 'core', id: 'vector-index', title: 'ベクトルインデックスと最近傍', pillar: 'インデックス作成', file: 'index.py',
    tag: '<b>総当たり（brute force）</b>はクエリをすべてのベクトルと比較します。正確ですが遅いです。<b>近似</b>インデックスは最も有望な部分だけを探索します。<b>再現率（recall）</b>を少し犠牲にして、ずっと高速になります。',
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
      I('rg1-vi-plot', 20, 12, '<span class="region-l">ベクトル空間 · 2 次元のトイ例</span>', { w: 400, h: 370, cls: 'region hidden' }) +
      VI_CEN.map(function (v, c) {
        return I('rg1-vi-c' + c, VX(v[0]) - VI_CR, VY(v[1]) - VI_CR, VI_CL[c], { w: 2 * VI_CR, h: 2 * VI_CR, cls: 'rg1-cen ' + VI_TN[c] + ' hidden' });
      }).join('') +
      VI_P.map(function (p, k) {
        return I('rg1-vi-p' + k, VX(p.v[0]) - VI_PR, VY(p.v[1]) - VI_PR, '<b id="rg1-vi-p' + k + 'r"></b>',
          { w: 2 * VI_PR, h: 2 * VI_PR, cls: 'rg1-pt gray hidden' });
      }).join('') +
      I('rg1-vi-q', VX(VI_Q[0]) - 13, VY(VI_Q[1]) - 13, 'q', { w: 26, h: 26, cls: 'rg1-q amber hidden' }) +
      I('rg1-vi-miss', VX(VI_P[4].v[0]) + 12, VY(VI_P[4].v[1]) + 10, '見逃し！', { cls: 'rg1-tip red hidden' }) +
      I('rg1-vi-cnt', 440, 12, '<div class="hd">距離計算の回数</div><div class="rg1-big"><b id="rg1-vi-n">0</b><span>このクエリで</span></div>',
        { w: 340, cls: 'card amber hidden' }) +
      I('rg1-vi-tab', 440, 110, '<div class="hd">最も近い k = ' + VI_K + ' 件を探す</div>' +
        '<div class="rg1-tr rg1-thd"><span>手法</span><b>計算数</b><b>recall@' + VI_K + '</b></div>' +
        VI_ROWS.map(function (r, k) {
          return '<div class="rg1-tr rg1-off ' + (r[2] === VI_K ? 'green' : 'red') + '" id="rg1-vi-t' + k + '"><span>' + r[0] + '</span><b>' + r[1] +
            '</b><b>' + r[2] + '/' + VI_K + ' · ' + pct(r[2]) + '</b></div>';
        }).join(''), { w: 340, cls: 'card gray hidden' }) +
      I('rg1-vi-big', 440, 278, '<div class="hd">大規模では</div><div class="rg1-ct">' + fmt(VI_BIG.n) + ' ベクトル · ' + fmt(VI_BIG.c) + ' クラスタ · nprobe ' + VI_BIG.np +
        '<br>' + fmt(VI_BIG.c) + ' + ' + fmt(VI_BIG.np * VI_BIG.n / VI_BIG.c) + ' = <b>' + fmt(VI_BIG.calcs) + '</b> 回の計算 / 総当たりは ' + fmt(VI_BIG.n) +
        '<br>≈ <b>' + VI_BIG.x + '× 少ない</b>（再現率の低下はわずか）</div>', { w: 340, cls: 'card purple hidden' }) +
      moral('rg1-vi-moral', 398, '近似探索は、わずかな再現率と引き換えに大きな速度を得る'),
    steps: [
      { line: [1, 2, 3, 4, 5, 6], say: '保存された 16 個のベクトルを、見えるように 2 次元で描いています。実際のインデックスは<b>数百万</b>個を保持し、それぞれが数百次元です。', run: function (a) {
        a.show('rg1-vi-plot rg1-vi-cnt rg1-vi-tab'); a.show(viPts);
        viClusters(a, false); viRow(a, -1); a.text('rg1-vi-n', '0');
      }, wait: 2800 },
      { line: 18, say: 'クエリベクトル <b>q</b> が届きます。目標は、保存されたベクトルのうち<b>最も近い' + VI_K + ' 件</b>を見つけることです。', run: function (a) {
        a.show('rg1-vi-q'); a.add('rg1-vi-q', 'glow');
      }, wait: 2400 },
      { line: [9, 10, 11, 19], say: '<b>総当たり</b>：すべてのベクトルとの距離を測ります。計算は <b>' + VI_P.length + '</b> 回。結果は常に正確です。', run: function (a) {
        a.rm('rg1-vi-q', 'glow');
        viLines(a, VI_ALL, []);
        viCount(a, VI_P.length);
        a.later(700, function () { viRanks(a, VI_EXACT); viRow(a, 0); });
      }, wait: 3200 },
      { line: [7, 8, 9], say: '<b>インデックス</b>は事前に一度だけ作ります。ベクトルを 4 つの<b>クラスタ</b>にまとめ、各クラスタの<b>中心</b>を記録しておきます。', run: function (a) {
        viLines(a, [], []); viRanks(a, []); viRow(a, 0);
        viClusters(a, true);
        a.text('rg1-vi-n', '0');
      }, wait: 3000 },
      { line: [12, 13, 14, 21], say: '近似探索、<b>nprobe = 1</b>：まず q を<b>4 つの中心</b>とだけ比較します。最も近いのはクラスタ ' + VI_CL[VI_CORDER[0]] + ' です。', run: function (a) {
        viLines(a, [], range(4)); viCount(a, 4);
        viActive(a, [VI_CORDER[0]]);
        a.add('rg1-vi-c' + VI_CORDER[0], 'glow');
      }, wait: 3000 },
      { line: [15, 16, 17], say: '次に<b>クラスタ ' + VI_CL[VI_CORDER[0]] + 'の中だけ</b>を探索します。追加の計算は 4 回で、合計 <b>' + VI_R[0].n + '</b> 回。総当たりの半分です。', run: function (a) {
        a.rm(viCens, 'glow'); viActive(a, VI_R[0].near);
        viLines(a, VI_R[0].cand, range(4)); viCount(a, VI_R[0].n);
        a.later(600, function () { viRanks(a, VI_R[0].top); });
      }, wait: 3000 },
      { line: [22, 23], say: 'しかし本当の最近傍ベクトルは、境界のすぐ向こうのクラスタ B にあります。それは<b>一度も調べられていません</b>：recall@3 = ' + VI_R[0].hit + '/' + VI_K + '.', run: function (a) {
        viRanks(a, VI_R[0].top);
        a.show('rg1-vi-miss'); a.rm('rg1-vi-p' + VI_EXACT[0], 'rg1-faint'); a.add('rg1-vi-p' + VI_EXACT[0], 'rg1-miss shake');
        viRow(a, 1);
      }, wait: 3400 },
      { line: [20, 21, 14, 15], say: '代わりに最も近い <b>2</b> つのクラスタを探索します：計算は ' + VI_R[1].n + ' 回で、真の近傍 ' + VI_K + ' 件がすべて見つかります。', run: function (a) {
        a.hide('rg1-vi-miss'); a.rm('rg1-vi-p' + VI_EXACT[0], 'rg1-miss shake');
        viActive(a, VI_R[1].near);
        viLines(a, VI_R[1].cand, range(4)); viCount(a, VI_R[1].n);
        a.later(600, function () { viRanks(a, VI_R[1].top); viRow(a, 2); });
      }, wait: 3200 },
      { line: 24, say: '大規模では削減効果が絶大です：<b>' + fmt(VI_BIG.calcs) + '</b> 回の計算で済みます（総当たりなら ' + fmt(VI_BIG.n) + ' 回）。約 <b>' + VI_BIG.x + '×</b> 少なくなります。nprobe は速度 ↔ 再現率を調整するダイヤルです。', run: function (a) {
        viLines(a, [], []);
        a.show('rg1-vi-big');
      }, wait: 3600 },
      { line: [14, 22], say: '厳密な探索はスケールしません。近似インデックスは高速で、ほぼ常に正確です。再現率を測定しましょう。', run: function (a) {
        a.show('rg1-vi-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-rag': {
      facts: [
        ['RAG', 'Retrieval-Augmented Generation（検索拡張生成）：まず関連する文章を見つけてプロンプトに入れ、それからモデルに答えさせる'],
        ['3 つのステップ', '<b>検索</b>（ナレッジベースを探す）→ <b>拡張</b>（プロンプトを作る）→ <b>生成</b>（モデルが回答を書く）'],
        ['なぜ直接聞くだけではだめなのか？', 'モデルの知識は学習時点で固定されており、あなたの非公開文書は一度も含まれていない'],
        ['なぜファインチューニングではないのか？', 'ファインチューニングは文体やスキルを教えるのは得意だが、更新が遅く高コストで、出典も示せない。RAG は文書の編集で更新できる']
      ],
      pitfalls: [
        'RAG ですべての作り話の回答がなくなると思い込むこと。検索で誤ったテキストが見つかれば、モデルは誤ったテキストをもとに答えます。',
        'ナレッジベース全体をプロンプトに詰め込むこと。遅く、高コストで、肝心の 1 行が埋もれてしまいます。',
        'コンテキストから<b>だけ</b>答えるよう、またコンテキストに答えがないときはそう言うよう、モデルに指示しないこと。'
      ],
      uses: [
        '人事、IT、規程の文書を対象にした社内ヘルプデスク。',
        '製品マニュアルや過去のチケットを対象にしたカスタマーサポート。',
        '契約書、研究論文、議事録の検索（出典へのリンク付き）。'
      ],
      interview: [
        { q: 'RAG はどんな問題を解決しますか？', a: '学習していない事実（非公開、最新、または変化するデータ）を質問時にモデルへ与え、回答の中で各事実の出典を示せるようにします。' },
        { q: '毎月変わる社内ハンドブックには RAG とファインチューニングのどちらを使いますか？', a: 'RAG です。更新は文書の編集と再インデックスだけで済み、回答はページを引用でき、アクセス制御も文書ごとに適用できます。ファインチューニングでは変更のたびに再学習が必要です。' },
        { q: 'RAG の回答が間違っていたら、まずどこを調べますか？', a: '検索です。正しいチャンクが上位 k 件に入っていたかを確認します。RAG のエラーの大半は生成ではなく検索のエラーです。' }
      ]
    },

    'chunking': {
      facts: [
        ['チャンク', '文書の小さな断片。それぞれ単独で埋め込み、インデックス化、検索される'],
        ['固定サイズ', 'N 語または N トークンごとに区切る。単純だが、文や表の途中で切れる'],
        ['重なる時間', '隣り合うチャンクが数語を共有するので、区切りの近くにある事実もどちらかのチャンクにまとまって残る。その分ストレージが余分にかかる'],
        ['構造を考慮した分割', '文、段落、見出しで分割し、小さな断片をサイズ上限まで結合する'],
        ['一般的なサイズ', '1 チャンク数百トークン、オーバーラップ 10–20% がよくある出発点。評価セットで調整する']
      ],
      pitfalls: [
        'チャンクが大きすぎて、1 つのチャンクが多くの話題を含み、何にでも弱く一致してしまうこと。',
        'チャンクが小さすぎて文脈が失われること。例：「It costs $5」だけで、「it」が何か分からない。',
        'タイトルや節の見出しが失われること。コンテキストまたはメタデータとして各チャンクに追加しましょう。'
      ],
      uses: [
        '見出しで分割したハンドブックや Wiki。',
        '関数やクラス単位で分割したコード。',
        'メッセージやスレッド単位で分割したチャットログやチケット。'
      ],
      interview: [
        { q: '文書全体を 1 つのベクトルに埋め込まないのはなぜですか？', a: '多くの話題を 1 つのベクトルで表すとぼやけた平均になり、質問とうまく一致しません。しかも文書全体をプロンプトに入れる必要が出てきます。小さなチャンクなら正確に一致し、プロンプトも短く保てます。' },
        { q: 'チャンクのオーバーラップで何が得られ、何が犠牲になりますか？', a: '境界付近のテキストが 2 つのチャンクに入るので、事実が区切りで分断される可能性が下がります。代わりにストレージが増え、ほぼ重複したチャンクが返されることがあります。' },
        { q: 'チャンクサイズはどう決めますか？', a: '文書の構造と数百トークンを出発点にし、実際の質問のセットで複数のサイズを試して、検索の再現率が最も高いものを採用します。' }
      ]
    },

    'embeddings-search': {
      facts: [
        ['埋め込み', '埋め込みモデルが出力する固定長の数値ベクトル。意味が似たテキストは似たベクトルになる'],
        ['コサイン類似度', '<code>a·b / (|a|×|b|)</code> — 方向だけを比較する。1 = 同じ方向、0 = 無関係'],
        ['同じモデル', 'クエリと文書は同じモデルで埋め込む必要がある。そうでないとスコアに意味がない'],
        ['正規化', 'ベクトルを一度長さ 1 にそろえておけば、コサインは単純な内積になり、計算が速くなる'],
        ['最小スコア', '最近傍探索は必ず何かを返す。しきい値があれば「良い一致なし」と言える']
      ],
      pitfalls: [
        '2 つの埋め込みモデルのベクトルを混ぜること、またはすべての文書を埋め込み直さずにモデルを変更すること。',
        '上位のヒットをすべて信用すること。最高スコアが 0.13 でも「1 位」の結果です。',
        '埋め込みがコード、名前、ID の完全一致に強いと期待すること。それらにはキーワード検索のほうが良い場合が多いです。'
      ],
      uses: [
        'セマンティック検索：文書とは違う言い回しの質問。',
        '重複チケットやほぼ同じ質問の発見。',
        '似た記事や商品のレコメンド。'
      ],
      interview: [
        { q: '共通の単語がない文書を埋め込み検索で見つけられるのはなぜですか？', a: '埋め込みモデルはテキストを意味に対応づけるので、「laptop will not turn on」と「computer won’t power up」は単語が違っても近くに配置されます。' },
        { q: 'コサイン類似度と内積の違いは？', a: 'コサインはベクトルの長さを無視し、方向だけを比較します。内積は長さが大きいほど大きくなります。長さ 1 に正規化したベクトルでは、両者は同じ順位になります。' },
        { q: '最小スコアはどう決めますか？', a: '答えのない質問も含めたラベル付きの質問を実行し、良い一致と悪い一致を最もよく分けるしきい値を選びます。値は埋め込みモデルによって変わります。' }
      ]
    },

    'vector-index': {
      facts: [
        ['k-NN', 'クエリに最も近い k 個の保存済みベクトルを見つける'],
        ['総当たり（flat）', 'すべてのベクトルと比較する。正確だが、コストは N に比例して増える。数万件程度までなら問題ない'],
        ['ANN', '近似最近傍（Approximate Nearest Neighbours）：データの一部だけを探索する。はるかに高速だが、真の近傍をいくつか見逃すことがある'],
        ['クラスタインデックス（IVF）', 'ベクトルを中心の周りにグループ化し、クエリ時には最も近い <code>nprobe</code> 個のクラスタだけを探索する'],
        ['グラフインデックス（HNSW）', '各ベクトルが近傍とリンクし、探索はグラフをたどってクエリへ近づく'],
        ['recall@k', '真の上位 k 件のうち、インデックスが返した割合。速度の代償']
      ],
      pitfalls: [
        '再現率を測らないこと。クエリのサンプルでインデックスと総当たりの結果を比較しましょう。',
        'デモで速く見せるために nprobe（またはグラフの探索幅）を低くしすぎること。',
        '新しいベクトルの追加と古いベクトルの削除が必要なことを忘れること。データの変化に応じて再構築が必要なインデックスもあります。'
      ],
      uses: [
        '数百万チャンクに対するミリ秒単位のセマンティック検索。',
        'レコメンド：「これに似たアイテム」。',
        '画像、商品、文書の重複排除。'
      ],
      interview: [
        { q: '総当たり検索で十分なのはどんなときですか？', a: 'コレクションが小さい（数千〜数万ベクトル）とき、または厳密な結果が必ず必要なときです。ANN インデックスの再現率を測る際の基準にもなります。' },
        { q: 'クラスタインデックスで nprobe は何を制御しますか？', a: '探索する最近傍クラスタの数です。nprobe を上げると計算は増えますが再現率が上がり、下げると速くなりますが見逃す近傍が増えます。' },
        { q: '近似インデックスが最も近いベクトルを見逃すことがあるのはなぜですか？', a: 'そのベクトルが、中心が上位に入らないクラスタにある場合、一度も比較されません。これはクラスタの境界付近で起こります。' }
      ]
    }
  });
})();
