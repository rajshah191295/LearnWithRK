/* RAG & Knowledge Systems track — advanced lessons: metadata filters & freshness, knowledge graphs (GraphRAG),
 * RAG over PDFs / tables / images, long context vs RAG.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below (with checks that throw if they drift),
 * and every step sets its end state explicitly so fast-forward (a.instant) lands on the same picture.
 * CSS: advanced.css (every class and element id is prefixed rg3-). Practice: practice-advanced.js. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, W = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var pad = function (s, n) { s = String(s); while (s.length < n) s += ' '; return s; };
  var f2 = function (v) { return v.toFixed(2); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };

  var S = [];

  /* ======================= 1. Metadata, filters & freshness ======================= */
  /* sim is stored in hundredths (integers); age is months since the chunk was last updated */
  var MF = [
    { id: 'refund-us', tx: '14 日以内に返金', rg: 'US', age: 3, sim: 91 },
    { id: 'refund-us-faq', tx: '14 日で返金、レシートを保管', rg: 'US', age: 8, sim: 90 },
    { id: 'refund-eu-2023', tx: '14 日以内に返金', rg: 'EU', age: 36, sim: 89 },
    { id: 'refund-eu-2026', tx: '30 日以内に返金', rg: 'EU', age: 2, sim: 86 },
    { id: 'shipping-eu', tx: '配送は 3–5 日', rg: 'EU', age: 5, sim: 52 },
    { id: 'warranty', tx: '全商品 1 年保証', rg: 'ALL', age: 10, sim: 48 }
  ];
  var MF_K = 3, MF_HALF = 12, MF_WS = 0.8, MF_WF = 0.2, MF_USER = 'EU';
  var mfOk = function (i) { return MF[i].rg === MF_USER || MF[i].rg === 'ALL'; };
  var mfBySim = function (list) { return list.slice().sort(function (x, y) { return MF[y].sim - MF[x].sim; }); };
  MF.forEach(function (c) { c.fresh = Math.pow(0.5, c.age / MF_HALF); c.score = MF_WS * c.sim / 100 + MF_WF * c.fresh; });
  var MF_ALL = mfBySim(range(MF.length)).slice(0, MF_K);          /* plain vector search */
  var MF_POST = MF_ALL.filter(mfOk);                                /* filter after search */
  var MF_POOL = range(MF.length).filter(mfOk);                      /* filter before search */
  var MF_TOP = mfBySim(MF_POOL).slice(0, MF_K);
  var MF_RANK = MF_TOP.slice().sort(function (x, y) { return MF[y].score - MF[x].score; });
  if (MF_ALL.join() !== '0,1,2' || MF_POST.join() !== '2' || MF_POOL.join() !== '2,3,4,5' || MF_TOP.join() !== '2,3,4' ||
      MF_RANK.join() !== '3,2,4' || MF_RANK.map(function (i) { return f2(MF[i].score); }).join() !== '0.87,0.74,0.57') throw new Error('metadata: data');
  var mfS = function (i) { return f2(MF[i].sim / 100); };

  var mfRow = function (i) {
    var c = MF[i], p = 'rg3-mf-r' + i;
    return I(p, 30, 72 + i * 32,
      '<span class="rg3-c-id">' + c.id + '</span><span class="rg3-c-tx" id="' + p + 't">' + c.tx + '</span>' +
      '<span class="rg3-c-rg hidden" id="' + p + 'g">' + c.rg + '</span><span class="rg3-c-ag hidden" id="' + p + 'a">' + c.age + 'か月</span>' +
      '<b class="rg3-c-n" id="' + p + 's">–</b><b class="rg3-c-n" id="' + p + 'f">–</b>',
      { w: 540, h: 28, cls: 'rg3-mr gray hidden' });
  };
  var mfRows = ids('rg3-mf-r', MF.length);
  var mfPanel = function (a, list, vals, status) {
    range(MF_K).forEach(function (k) {
      if (k < list.length) { a.show('rg3-mf-p' + k); a.set('rg3-mf-p' + k, '<b>' + vals[k] + '</b> ' + MF[list[k]].id); }
      else a.hide('rg3-mf-p' + k);
    });
    a.set('rg3-mf-ps', status);
  };
  var mfAns = function (a, html, t) { a.show('rg3-mf-ans'); a.set('rg3-mf-ans', html); tone(a, 'rg3-mf-ans', t); };

  S.push({
    level: 'adv', id: 'metadata-filters', title: 'メタデータ、フィルター、鮮度', pillar: 'フィルタリング', file: 'filtered_search.py',
    tag: '各チャンクに<b>メタデータ</b>を保存し、ランキングの前にそれで<b>フィルター</b>をかけ、新しいチャンクには<b>鮮度</b>のブーストを与えます。',
    code: [
      'def llm(prompt): return "<answer>"            # stand-in model call',
      'def sim(q, c): return c["sim"]                 # toy cosine similarity',
      '',
      'CHUNKS = [  # metadata is saved with each chunk at index time'
    ].concat(MF.map(function (c, i) {
      return '    {"id": ' + pad('"' + c.id + '",', 17) + ' "region": ' + pad('"' + c.rg + '",', 7) + ' "age": ' + pad(c.age + ',', 4) +
        ' "sim": ' + mfS(i) + '},';
    }), [
      ']   # age = months since the chunk was last updated',
      '',
      'def search(q, user, k=' + MF_K + ', half_life=' + MF_HALF + '):',
      '    pool = [c for c in CHUNKS if c["region"] in (user["region"], "ALL")]',
      '    top = sorted(pool, key=lambda c: sim(q, c), reverse=True)[:k]',
      '    def score(c):',
      '        fresh = 0.5 ** (c["age"] / half_life)   # 1.0 now, 0.5 after a year',
      '        return ' + MF_WS + ' * sim(q, c) + ' + MF_WF + ' * fresh',
      '    return sorted(top, key=score, reverse=True)',
      '',
      'hits = search("How long is the refund window?", {"region": "' + MF_USER + '"})',
      'answer = llm(f"Answer only from these chunks: {hits}")',
      '# ' + MF_RANK.map(function (i) { return MF[i].id + ' ' + f2(MF[i].score); }).join(' · ')
    ]).join('\n'),
    html:
      I('rg3-mf-q', 30, 14, '顧客（<b>' + MF_USER + '</b>）の質問：<b>「返金期間はどのくらいですか？」</b>', { cls: 'chip amber hidden' }) +
      I('rg3-mf-h', 30, 50, '<span class="rg3-c-id">チャンク</span><span class="rg3-c-tx">テキスト</span><span class="rg3-c-rg">地域</span>' +
        '<span class="rg3-c-ag">経過</span><b class="rg3-c-n">sim</b><b class="rg3-c-n">score</b>', { w: 540, h: 20, cls: 'rg3-mr rg3-mh hidden' }) +
      range(MF.length).map(mfRow).join('') +
      I('rg3-mf-pan', 590, 50, '<div class="hd">LLM に送る内容</div>' +
        range(MF_K).map(function (k) { return '<div class="rg3-ln rg3-pl hidden" id="rg3-mf-p' + k + '"></div>'; }).join('') +
        '<div class="rg3-st" id="rg3-mf-ps">待機中</div>' +
        '<div class="rg3-ans gray hidden" id="rg3-mf-ans"></div>', { w: 180, h: 214, cls: 'card purple rg3-card hidden' }) +
      I('rg3-mf-f', 30, 280, '<b>スコア</b> = ' + MF_WS + ' × 類似度 + ' + MF_WF + ' × 鮮度 · 鮮度 = 0.5<sup>経過月数 / ' + MF_HALF +
        ' か月</sup> → 現在は 1.0、1 年後は 0.5', { w: 740, cls: 'rg3-note blue rg3-center hidden' }) +
      I('rg3-mf-note', 30, 326, 'ページが<b>置き換えられた</b>と分かっているなら、インデックス時に削除するか<b>アーカイブ済み</b>にします。減衰は判断できないときのためのものです。 ' +
        'その他の便利なメタデータ：<b>アクセスグループ</b>、文書の種類、言語、製品バージョン。', { w: 740, cls: 'rg3-note amber hidden' }) +
      moral('rg3-mf-moral', 400, 'まず「誰が・どこで」で絞り込み、次に新しいものを優先'),
    steps: [
      { line: 20, say: '<b>EU</b> の顧客が返金について質問します。インデックスには 6 つのチャンクがあり、US 向けのもの、古いもの、最新のものが混ざっています。', run: function (a) {
        a.show('rg3-mf-q rg3-mf-h rg3-mf-pan');
        a.show(mfRows);
      }, wait: 2800 },
      { line: [1, 14], say: '通常のベクトル検索は<b>類似度だけ</b>で順位を付けます。上位 3 件は US のチャンク 2 つと古い EU のチャンク 1 つなので、モデルは<b>「14 日」</b>と答えます。この顧客には誤りです。', run: function (a) {
        MF.forEach(function (c, i) { a.set('rg3-mf-r' + i + 's', mfS(i)); });
        tone(a, mfRows, 'gray'); tone(a, MF_ALL.map(function (i) { return 'rg3-mf-r' + i; }), 'blue');
        mfPanel(a, MF_ALL, MF_ALL.map(mfS), '上位 ' + MF_K + ' 件（類似度順）');
        mfAns(a, '「14 日」 ✗', 'red');
      }, wait: 3400 },
      { line: [3, 4, 5, 6, 7, 8, 9, 10], say: '修正はインデックス時から始まります。各チャンクに<b>メタデータ</b>を保存します。ここでは<b>リージョン</b>と、更新から何<b>か月</b>経ったかです。', run: function (a) {
        a.show(ids('rg3-mf-r', MF.length).map(function (p) { return p + 'g'; }).concat(ids('rg3-mf-r', MF.length).map(function (p) { return p + 'a'; })));
      }, wait: 3000 },
      { line: 13, say: '検索の<b>後</b>でフィルターするのは落とし穴です。US のチャンク 2 つが外れ、残るのは <b>' + MF_POST.length + ' / ' + MF_K + '</b>（2023 年の古いチャンク）だけです。', run: function (a) {
        MF_ALL.forEach(function (i) { if (MF_POST.indexOf(i) < 0) { a.add('rg3-mf-r' + i, 'dim'); tone(a, 'rg3-mf-r' + i, 'red'); } });
        mfPanel(a, MF_POST, MF_POST.map(mfS), '事後フィルター： ' + MF_POST.length + ' / ' + MF_K + ' 件が残る');
        mfAns(a, '「14 日」 ✗（古い）', 'red');
      }, wait: 3200 },
      { line: [13, 14], say: '代わりにランキングの<b>前</b>にフィルターをかけます。EU または ALL の ' + MF_POOL.length + ' 個のチャンクだけを検索します。上位 3 件が再び埋まります。', run: function (a) {
        tone(a, mfRows, 'gray');
        range(MF.length).forEach(function (i) { if (!mfOk(i)) a.add('rg3-mf-r' + i, 'dim'); });
        tone(a, MF_TOP.map(function (i) { return 'rg3-mf-r' + i; }), 'blue');
        mfPanel(a, MF_TOP, MF_TOP.map(mfS), '事前フィルター：検索対象 ' + MF_POOL.length + ' / ' + MF.length);
        mfAns(a, '「14 日」 ✗（古い）', 'amber');
      }, wait: 3200 },
      { line: [15, 16, 17], say: 'それでも類似度では 2023 年のチャンクが勝ちます。そこで<b>鮮度</b>を加えます。鮮度は ' + MF_HALF + ' か月ごとに半減し、スコアの ' +
        (MF_WF * 100) + '% を占めます。', run: function (a) {
        a.show('rg3-mf-f');
        MF_TOP.forEach(function (i) { a.set('rg3-mf-r' + i + 'f', f2(MF[i].score)); });
      }, wait: 3400 },
      { line: 18, say: 'スコアで並べ替えます。2026 年のチャンク（' + MF[3].age + ' か月前）が <b>' + f2(MF[3].score) + '</b> で首位になります。2023 年のチャンク（' + MF[2].age +
        ' か月前）のスコアは <b>' + f2(MF[2].score) + '</b>.', run: function (a) {
        tone(a, 'rg3-mf-r' + MF_RANK[0], 'green'); tone(a, 'rg3-mf-r' + MF_RANK[1], 'amber');
        mfPanel(a, MF_RANK, MF_RANK.map(function (i) { return f2(MF[i].score); }), 'スコア順');
        a.add('rg3-mf-r' + MF_RANK[0], 'glow');
      }, wait: 3200 },
      { line: [20, 21], say: 'モデルは正しいチャンクを最初に受け取り、<b>「30 日」</b>と答えます。引用元：<b>' + MF[MF_RANK[0]].id + '</b>.', run: function (a) {
        a.rm('rg3-mf-r' + MF_RANK[0], 'glow');
        mfAns(a, '「30 日」 ✓ <i>[' + MF[MF_RANK[0]].id + ']</i>', 'green');
        a.add('rg3-mf-ans', 'glow');
      }, wait: 3000 },
      { line: [3, 13], say: '鮮度はあくまで緩やかなヒントです。ページが置き換えられたと<b>分かっている</b>なら、インデックス時に削除するかアーカイブします。同じフィルターで<b>誰が何を見られるか</b>も制御できます。', run: function (a) {
        a.rm('rg3-mf-ans', 'glow');
        a.show('rg3-mf-note');
      }, wait: 3400 },
      { line: [13, 16], say: 'まず「誰が・どこで」で絞り込み、次に新しいものを優先します。', run: function (a) {
        a.show('rg3-mf-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Knowledge graphs & GraphRAG ======================= */
  var GR_N = ['Billing', 'Team Atlas', 'Mina Sato', '請求書', 'Refunds', 'Tokyo'];
  var GR_P = [[440, 112], [590, 112], [735, 112], [440, 226], [590, 226], [735, 226]];
  var GR_C = [
    { tx: 'Billing は Team Atlas が所有しています。', sim: 82 },
    { tx: 'Team Atlas のリーダーは Mina Sato です。', sim: 31 },
    { tx: 'Billing は毎月 1 日に請求書を送ります。', sim: 78 },
    { tx: 'Team Atlas は Refunds も所有しています。', sim: 29 },
    { tx: 'Mina Sato は東京を拠点にしています。', sim: 12 }
  ];
  /* (subject, relation, object, source chunk) — node indexes */
  var GR_T = [[0, 'owned by', 1, 0], [1, 'led by', 2, 1], [0, 'sends', 3, 2], [1, 'owns', 4, 3], [2, 'based in', 5, 4]];
  var GR_START = 0, GR_HOPS = 2, GR_VK = 2;
  var GR_HOP = [], GR_FACTS = [];
  (function () {
    var frontier = [GR_START];
    for (var h = 0; h < GR_HOPS; h++) {
      var step = range(GR_T.length).filter(function (k) { return frontier.indexOf(GR_T[k][0]) >= 0; });
      GR_FACTS = GR_FACTS.concat(step);
      frontier = step.map(function (k) { return GR_T[k][2]; });
      GR_HOP.push({ facts: step, nodes: frontier });
    }
  })();
  var GR_SRC = GR_FACTS.map(function (k) { return GR_T[k][3]; }).sort();
  var GR_VEC = range(GR_C.length).sort(function (x, y) { return GR_C[y].sim - GR_C[x].sim; }).slice(0, GR_VK);
  var GR_PATH = [0, 1];                                  /* facts on the answer path: owned by → led by */
  if (GR_HOP[0].nodes.join() !== '1,3' || GR_HOP[1].nodes.join() !== '2,4' || GR_FACTS.join() !== '0,2,1,3' || GR_SRC.join() !== '0,1,2,3' ||
      GR_VEC.join() !== '0,2' || GR_VEC.indexOf(1) >= 0 || GR_FACTS.indexOf(4) >= 0) throw new Error('graph: data');
  var grQ = function (s) { return '"' + s + '"'; };

  var grEdge = function (t, k) {
    var p = GR_P[t[0]], q = GR_P[t[2]];
    return p[1] === q[1] ? W('rg3-gr-e' + k, 'M' + (p[0] + 44) + ',' + p[1] + ' L' + (q[0] - 46) + ',' + q[1], { cls: 'rg3-wire' })
      : W('rg3-gr-e' + k, 'M' + p[0] + ',' + (p[1] + 16) + ' L' + q[0] + ',' + (q[1] - 18), { cls: 'rg3-wire' });
  };
  var grLabel = function (t, k) {
    var p = GR_P[t[0]], q = GR_P[t[2]];
    return p[1] === q[1] ? I('rg3-gr-l' + k, (p[0] + q[0]) / 2 - 31, p[1] - 27, t[1], { w: 62, cls: 'rg3-elab rg3-center hidden' })
      : p[0] > 700 ? I('rg3-gr-l' + k, p[0] - 69, (p[1] + q[1]) / 2 - 9, t[1], { w: 62, cls: 'rg3-elab rg3-right hidden' })
      : I('rg3-gr-l' + k, p[0] + 7, (p[1] + q[1]) / 2 - 9, t[1], { cls: 'rg3-elab hidden' });
  };
  var grNodes = ids('rg3-gr-n', GR_N.length), grEdges = ids('rg3-gr-e', GR_T.length), grRows = ids('rg3-gr-c', GR_C.length);
  var grLit = function (a, upto) {          /* colour the walk up to hop `upto` (0 = start only) */
    tone(a, grNodes, 'gray'); tone(a, grEdges, '');
    tone(a, 'rg3-gr-n' + GR_START, 'amber');
    for (var h = 0; h < upto; h++) {
      tone(a, GR_HOP[h].nodes.map(function (n) { return 'rg3-gr-n' + n; }), 'green');
      tone(a, GR_HOP[h].facts.map(function (k) { return 'rg3-gr-e' + k; }), 'green');
    }
  };

  S.push({
    level: 'adv', id: 'graph-rag', title: 'ナレッジグラフと GraphRAG', pillar: 'GraphRAG', file: 'graph_rag.py',
    tag: 'チャンクを<b>事実</b>（エンティティ → 関係 → エンティティ）に変換し、<b>リンクをたどって</b>、複数ホップが必要な質問に答えます。',
    code: [
      'def llm(prompt): return "<answer>"              # stand-in model call',
      '',
      '# index time: the model reads each chunk and pulls out facts',
      '# (subject, relation, object, chunk id)'
    ].concat(GR_T.map(function (t, k) {
      return (k ? '           ' : 'TRIPLES = [') + '(' + grQ(GR_N[t[0]]) + ', ' + grQ(t[1]) + ', ' + grQ(GR_N[t[2]]) + ', ' + t[3] + ')' +
        (k === GR_T.length - 1 ? ']' : ',');
    }), [
      '',
      'def graph_search(entity, hops=' + GR_HOPS + '):',
      '    found, frontier = [], [entity]',
      '    for _ in range(hops):                       # breadth-first walk',
      '        step = [t for t in TRIPLES if t[0] in frontier]',
      '        found, frontier = found + step, [t[2] for t in step]',
      '    return found',
      '',
      'q = "Who leads the team that owns the Billing service?"',
      '# vector search alone: top-' + GR_VK + ' = ' + GR_VEC.map(function (i) { return 'c' + i; }).join(', ') + ' -> the leader is missing',
      'facts = graph_search(' + grQ(GR_N[GR_START]) + ')               # entity found in the question',
      'sources = sorted({t[3] for t in facts})        # cite chunks [' + GR_SRC.join(', ') + ']',
      'answer = llm(f"Facts: {facts}\\nSources: {sources}\\nQ: {q}")',
      '# -> "Mina Sato leads Team Atlas, which owns Billing [c0][c1]"'
    ]).join('\n'),
    html:
      I('rg3-gr-reg', 370, 52, '<span class="region-l">ナレッジグラフ</span>', { w: 410, h: 218, cls: 'region hidden' }) +
      svg(GR_T.map(grEdge).join('')) +
      I('rg3-gr-q', 30, 14, '質問：<b>「Billing サービスを所有するチームのリーダーは誰ですか？」</b>', { cls: 'chip amber hidden' }) +
      GR_C.map(function (c, i) {
        return I('rg3-gr-c' + i, 30, 56 + i * 43, '<b class="rg3-cid">c' + i + '</b><span class="rg3-c-tx">' + c.tx + '</span><b class="rg3-c-n" id="rg3-gr-c' + i + 's">–</b>',
          { w: 322, h: 36, cls: 'rg3-mr gray hidden' });
      }).join('') +
      GR_T.map(grLabel).join('') +
      GR_N.map(function (n, i) { return I('rg3-gr-n' + i, GR_P[i][0] - 44, GR_P[i][1] - 16, n, { w: 88, h: 32, cls: 'rg3-node gray hidden' }); }).join('') +
      I('rg3-gr-stat', 560, 246, GR_N.length + ' エンティティ · ' + GR_T.length + ' 関係', { w: 210, cls: 'rg3-st rg3-right hidden' }) +
      I('rg3-gr-v', 30, 284, '<div class="hd">ベクトル検索のみ</div><div class="rg3-ln" id="rg3-gr-vt"></div>', { w: 360, h: 58, cls: 'card gray rg3-card hidden' }) +
      I('rg3-gr-g', 410, 284, '<div class="hd">グラフ検索</div><div class="rg3-ln" id="rg3-gr-gt"></div>', { w: 360, h: 58, cls: 'card gray rg3-card hidden' }) +
      I('rg3-gr-note', 30, 352, '<b>全体的な質問</b>（「主なテーマは何か？」）：GraphRAG はグラフを<b>コミュニティ</b>に分け、それぞれの要約を事前に作成しておきます。',
        { w: 740, cls: 'rg3-note purple hidden' }) +
      moral('rg3-gr-moral', 402, 'ベクトルは似たテキストを見つけ、グラフは事実同士のつながりをたどる'),
    steps: [
      { line: 17, say: 'この質問には<b>2 つの事実</b>が必要です。Billing を所有するのは誰か、そしてそのチームを率いるのは誰か。2 つは<b>別々のチャンク</b>にあります。', run: function (a) {
        a.show('rg3-gr-q'); a.show(grRows);
      }, wait: 2800 },
      { line: 18, say: 'ベクトル検索は<b>質問に似ている</b>チャンクを選びます：c0 と c2 です。c1 はリーダーの名前を含みますが「Billing」とは書いていないので、スコアは <b>' + f2(GR_C[1].sim / 100) + '</b>.', run: function (a) {
        GR_C.forEach(function (c, i) { a.set('rg3-gr-c' + i + 's', f2(c.sim / 100)); });
        tone(a, grRows, 'gray'); tone(a, GR_VEC.map(function (i) { return 'rg3-gr-c' + i; }), 'blue');
        a.show('rg3-gr-v'); tone(a, 'rg3-gr-v', 'red');
        a.set('rg3-gr-vt', 'c0 + c2 → 「Team Atlas が Billing を所有… <b>リーダーは不明</b>」 ✗');
      }, wait: 3600 },
      { line: [2, 3, 4, 5, 6, 7, 8], say: 'インデックス時に、モデルが各チャンクを読んで<b>事実</b>をトリプルとして書き出します。それらが集まって<b>グラフ</b>になります： ' + GR_N.length +
        ' 個のエンティティ、 ' + GR_T.length + ' 個の関係です。', run: function (a) {
        tone(a, grRows, 'gray');
        a.show('rg3-gr-reg rg3-gr-stat');
        a.show(grNodes); a.show(ids('rg3-gr-l', GR_T.length)); a.draw(grEdges);
        tone(a, grNodes, 'gray'); tone(a, grEdges, '');
      }, wait: 3400 },
      { line: 19, say: 'クエリ時には、質問に含まれる<b>エンティティ</b>（<b>Billing</b>）を見つけ、そこから探索を始めます。', run: function (a) {
        grLit(a, 0);
        a.add('rg3-gr-n' + GR_START, 'glow');
      }, wait: 2800 },
      { line: [12, 13, 14], say: '<b>ホップ 1</b>：Billing から出るリンクをすべてたどります。Billing は <b>Team Atlas</b> が所有し、<b>Invoices</b>（請求書）を送ります。', run: function (a) {
        a.rm('rg3-gr-n' + GR_START, 'glow');
        grLit(a, 1);
      }, wait: 3000 },
      { line: [12, 13, 14], say: '<b>ホップ 2</b>：そこから出るリンクをたどります。Team Atlas のリーダーは <b>Mina Sato</b> で、<b>Refunds</b> も所有しています。東京は 3 ホップ先なので含まれません。', run: function (a) {
        grLit(a, 2);
      }, wait: 3200 },
      { line: 20, say: '各事実は<b>出典チャンク</b>を覚えているので、探索によって引用すべきチャンクも分かります： ' + GR_SRC.map(function (i) { return 'c' + i; }).join(', ') +
        '。Billing → Team Atlas → Mina Sato という経路が質問の答えです。', run: function (a) {
        tone(a, grRows, 'gray');
        tone(a, GR_SRC.map(function (i) { return 'rg3-gr-c' + i; }), 'green');
        GR_PATH.forEach(function (k) { a.add('rg3-gr-n' + GR_T[k][2], 'glow'); });
      }, wait: 3400 },
      { line: [21, 22], say: 'モデルは事実とその出典を受け取り、<b>Mina Sato</b> と答えます。引用は c0 と c1 です。', run: function (a) {
        GR_PATH.forEach(function (k) { a.rm('rg3-gr-n' + GR_T[k][2], 'glow'); });
        a.show('rg3-gr-g'); tone(a, 'rg3-gr-g', 'green');
        a.set('rg3-gr-gt', '「<b>Mina Sato</b> が Team Atlas を率いている」 <i>[c0][c1]</i> ✓');
      }, wait: 3200 },
      { line: [2, 3], say: 'グラフはコミュニティ要約によって<b>全体的な</b>質問にも役立ちます。代償は、インデックス時にチャンクごとにモデル呼び出しが必要なことと、エンティティ名を慎重に照合しなければならないことです。', run: function (a) {
        a.show('rg3-gr-note');
      }, wait: 3600 },
      { line: [10, 19], say: 'ベクトルは似たテキストを見つけ、グラフは事実同士のつながりをたどります。', run: function (a) {
        a.show('rg3-gr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. RAG over PDFs, tables & images ======================= */
  var TP_HEAD = 'Q2 results', TP_TEXT = 'Sales grew in North and West.';
  var TP_TB = [['Region', 'Q1', 'Q2'], ['North', 120, 140], ['South', 95, 80], ['West', 60, 75]];
  var TP_ONL = [40, 50], TP_PAGE = 3, TP_CUT = 12, TP_ROW = 2;          /* online sales Q1 → Q2; asked row = South */
  var TP_WORDS = [TP_HEAD, TP_TEXT].concat(TP_TB.map(function (r) { return r.join(' '); })).join(' ').split(' ');
  var TP_NAIVE = [];
  for (var tw = 0; tw < TP_WORDS.length; tw += TP_CUT) TP_NAIVE.push(TP_WORDS.slice(tw, tw + TP_CUT).join(' '));
  var TP_ROWS = TP_TB.slice(1).map(function (r) { return r.map(function (v, j) { return TP_TB[0][j] + ': ' + v; }).join(' | '); });
  var TP_UP = Math.round(100 * (TP_ONL[1] - TP_ONL[0]) / TP_ONL[0]);
  var TP_TOT = sum(TP_TB.slice(1).map(function (r) { return r[2]; }));
  var TP_HIT = TP_NAIVE.findIndex(function (c) { return c.indexOf(TP_TB[TP_ROW][0]) >= 0; });
  if (TP_WORDS.length !== 20 || TP_NAIVE.length !== 2 || TP_HIT !== 1 || TP_NAIVE[1] !== '120 140 South 95 80 West 60 75' ||
      TP_ROWS[1] !== 'Region: South | Q1: 95 | Q2: 80' || TP_UP !== 25 || TP_TOT !== 295) throw new Error('tables: data');
  var TP_CAP = '棒グラフ：オンライン売上 ' + TP_ONL[0] + ' → ' + TP_ONL[1] + ' (+' + TP_UP + '%)';
  var TP_KIND = ['見出し', 'テキスト', '表', '図'], TP_KT = ['gray', 'blue', 'purple', 'amber'];
  /* layout-aware chunks: heading, text, one per table row, the figure caption */
  var TP_LC = [{ k: 0, t: TP_HEAD }, { k: 1, t: TP_TEXT }].concat(TP_ROWS.map(function (r) { return { k: 2, t: r }; }), [{ k: 3, t: TP_CAP }]);
  var TP_LROW = 2 + (TP_ROW - 1);                                       /* index of the South row chunk */

  var tpBlk = function (k, inner) {
    return '<div class="rg3-blk" id="rg3-tp-b' + k + '"><i class="rg3-btag ' + TP_KT[k] + ' hidden" id="rg3-tp-t' + k + '">' + TP_KIND[k] + '</i>' + inner + '</div>';
  };
  var tpTable = '<table class="rg3-tbl">' + TP_TB.map(function (r, i) {
    return '<tr>' + r.map(function (v) { return i ? '<td>' + v + '</td>' : '<th>' + v + '</th>'; }).join('') + '</tr>';
  }).join('') + '</table>';
  var tpFig = '<div class="rg3-fig">' + TP_ONL.map(function (v, i) {
    return '<span><i style="height:' + Math.round(36 * v / TP_ONL[1]) + 'px"></i><small>Q' + (i + 1) + '</small></span>';
  }).join('') + '<em>オンライン売上</em></div>';
  var tpQA = function (r, q) {
    var p = 'rg3-tp-a' + r;
    return I(p, 30, 292 + r * 36, '<span class="rg3-qq">' + q + '</span><span class="rg3-qa hidden" id="' + p + 'n"></span><span class="rg3-qa hidden" id="' + p + 'g"></span>',
      { w: 740, h: 30, cls: 'rg3-qrow gray hidden' });
  };
  var tpBlocks = ids('rg3-tp-b', 4), tpTags = ids('rg3-tp-t', 4);

  S.push({
    level: 'adv', id: 'tables-pdfs', title: 'PDF・表・画像に対する RAG', pillar: 'ドキュメント', file: 'parse_pdf.py',
    tag: '単純なテキスト抽出では表が崩れ、画像は失われます。<b>レイアウトを解析</b>しましょう。各行にヘッダーを付け、図は<b>キャプション</b>に変換します。',
    code: [
      'def llm(prompt): return "<answer>"               # stand-in model call',
      'def caption(img): return "<chart description>"   # stand-in vision model',
      '',
      '# naive: all text in one string, cut every ' + TP_CUT + ' words -> tables lose headers',
      '# layout-aware parser: typed blocks from page ' + TP_PAGE,
      'PAGE = [("heading", "' + TP_HEAD + '"),',
      '        ("text", "' + TP_TEXT + '"),',
      '        ("table", [' + TP_TB.slice(0, 2).map(function (r) { return '[' + r.map(function (v) { return typeof v === 'number' ? v : '"' + v + '"'; }).join(', ') + ']'; }).join(', ') + ',',
      '                   ' + TP_TB.slice(2).map(function (r) { return '["' + r[0] + '", ' + r[1] + ', ' + r[2] + ']'; }).join(', ') + ']),',
      '        ("figure", "fig2.png")]',
      '',
      'def to_chunks(blocks, page=' + TP_PAGE + '):',
      '    out = []',
      '    for kind, body in blocks:',
      '        if kind == "table":                       # one chunk per row,',
      '            head = body[0]                        # header in every row',
      '            for row in body[1:]:',
      '                cells = [f"{h}: {v}" for h, v in zip(head, row)]',
      '                out.append((kind, " | ".join(cells), page))',
      '        elif kind == "figure":                    # image -> caption text',
      '            out.append((kind, caption(body), page))',
      '        else:',
      '            out.append((kind, body, page))',
      '    return out',
      '# ("table", "' + TP_ROWS[TP_ROW - 1] + '", ' + TP_PAGE + ')'
    ].join('\n'),
    html:
      I('rg3-tp-pdf', 30, 14, '<div class="hd">report.pdf · ページ ' + TP_PAGE + '</div>' +
        tpBlk(0, '<b class="rg3-pdh">' + TP_HEAD + '</b>') + tpBlk(1, '<span class="rg3-pdt">' + TP_TEXT + '</span>') + tpBlk(2, tpTable) + tpBlk(3, tpFig),
        { w: 236, h: 266, cls: 'card gray rg3-card rg3-pdf hidden' }) +
      I('rg3-tp-nv', 284, 14, '<div class="hd">プレーンテキスト、 ' + TP_CUT + ' 語</div>' +
        TP_NAIVE.map(function (c, i) { return '<div class="rg3-nc hidden" id="rg3-tp-n' + i + '"><b>n' + i + '</b> ' + c + '</div>'; }).join('') +
        '<div class="rg3-nc rg3-none hidden" id="rg3-tp-nf"><b>図</b>（テキストなし）</div>', { w: 226, h: 266, cls: 'card blue rg3-card hidden' }) +
      I('rg3-tp-lv', 526, 14, '<div class="hd">レイアウト認識チャンク</div>' +
        TP_LC.map(function (c, i) { return '<div class="rg3-lc ' + TP_KT[c.k] + ' hidden" id="rg3-tp-r' + i + '">' + c.t + '</div>'; }).join(''),
        { w: 230, h: 266, cls: 'card green rg3-card hidden' }) +
      tpQA(0, 'South の Q2 売上はいくらでしたか？') + tpQA(1, 'オンライン売上はどう変化しましたか？') +
      I('rg3-tp-note', 30, 366, '合計が必要ですか？ Q2 = ' + TP_TB.slice(1).map(function (r) { return r[2]; }).join(' + ') + ' = <b>' + TP_TOT +
        '</b>。保存した表からコードで計算します。モデルに足し算をさせてはいけません。', { w: 740, cls: 'rg3-note amber rg3-center hidden' }) +
      moral('rg3-tp-moral', 404, 'レイアウトを解析する：表はヘッダーごと丸ごと、画像にはキャプション'),
    steps: [
      { line: [4, 5, 6, 7, 8, 9], say: '売上レポートの PDF ページです。見出し、1 文、<b>表</b>、<b>グラフ</b>があります。ユーザーは表の中の 1 つの数値について質問します。', run: function (a) {
        a.show('rg3-tp-pdf rg3-tp-a0');
      }, wait: 2800 },
      { line: 3, say: '単純な方法：プレーンテキストを取り出し、 ' + TP_CUT + ' 語ごとに区切ります。表は数字の羅列に平たくされてチャンクをまたいで分割され、グラフからは<b>テキストがまったく得られません</b>。', run: function (a) {
        a.show('rg3-tp-nv'); a.show(ids('rg3-tp-n', TP_NAIVE.length)); a.show('rg3-tp-nf');
      }, wait: 3600 },
      { line: 3, say: '「South」を含むので、検索は n1 を見つけます。しかし<b>ヘッダーがありません</b>。95 と 80 のどちらが Q2 の数値でしょうか？ モデルは <b>95</b> と推測します。', run: function (a) {
        a.add('rg3-tp-n' + TP_HIT, 'rg3-bad');
        a.show('rg3-tp-a0n'); a.set('rg3-tp-a0n', '単純：“' + TP_TB[TP_ROW][1] + '” ✗'); tone(a, 'rg3-tp-a0n', 'red');
      }, wait: 3200 },
      { line: [4, 5, 6, 7, 9], say: '<b>レイアウト認識パーサー</b>はページを種類付きのブロック（見出し、テキスト、表、図）として読み取り、ページ番号も保持します。', run: function (a) {
        tpBlocks.forEach(function (id, k) { a.add(id, 'on'); tone(a, id, TP_KT[k]); });
        a.show(tpTags);
      }, wait: 3200 },
      { line: [14, 15, 16, 17, 18], say: '表は<b>1 行につき 1 チャンク</b>になり、各チャンクにヘッダーが繰り返されます：「' + TP_ROWS[TP_ROW - 1] + '」。これで各チャンクが単独で意味をなします。', run: function (a) {
        a.show('rg3-tp-lv'); a.show(ids('rg3-tp-r', 2 + TP_ROWS.length));
      }, wait: 3400 },
      { line: [18, 24], say: '同じ質問が今度は South の行にヒットし、答えは <b>' + TP_TB[TP_ROW][2] + '</b> になります。引用はページ ' + TP_PAGE + '.', run: function (a) {
        a.add('rg3-tp-r' + TP_LROW, 'glow');
        a.show('rg3-tp-a0g'); a.set('rg3-tp-a0g', 'レイアウト認識：“' + TP_TB[TP_ROW][2] + '” <i>[p.' + TP_PAGE + ', 表]</i> ✓'); tone(a, 'rg3-tp-a0g', 'green');
      }, wait: 3000 },
      { line: [1, 19, 20], say: 'グラフにはテキストがないので、<b>ビジョンモデル</b>がキャプションを書きます。キャプションを埋め込み、画像へのリンクは回答用に保持します。', run: function (a) {
        a.rm('rg3-tp-r' + TP_LROW, 'glow');
        a.show('rg3-tp-r' + (TP_LC.length - 1));
        a.add('rg3-tp-r' + (TP_LC.length - 1), 'glow');
      }, wait: 3200 },
      { line: [19, 20], say: 'グラフについての質問です。単純なチャンクでは何も見つかりません。キャプションなら答えられます：<b>+' + TP_UP + '%</b> (' + TP_ONL[0] + ' → ' + TP_ONL[1] + ').', run: function (a) {
        a.rm('rg3-tp-r' + (TP_LC.length - 1), 'glow');
        a.show('rg3-tp-a1 rg3-tp-a1n rg3-tp-a1g');
        a.set('rg3-tp-a1n', '単純：何も見つからない ✗'); tone(a, 'rg3-tp-a1n', 'red');
        a.set('rg3-tp-a1g', 'レイアウト認識：“+' + TP_UP + '%” <i>[p.' + TP_PAGE + ', 図]</i> ✓'); tone(a, 'rg3-tp-a1g', 'green');
      }, wait: 3200 },
      { line: [7, 8], say: '合計や比較のために、表を<b>データ</b>としても保持し、計算はコードで行います：Q2 の合計 = <b>' + TP_TOT + '</b>.', run: function (a) {
        a.show('rg3-tp-note');
      }, wait: 3200 },
      { line: [14, 19], say: 'レイアウトを解析する：表はヘッダーごと丸ごと、画像にはキャプションを付けます。', run: function (a) {
        a.show('rg3-tp-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Long context vs RAG ======================= */
  var LC_WIN = 200000, LC_CENTS_PER_M = 300, LC_SPEED = 20000, LC_K = 5, LC_CHUNK = 600;
  var LC_RAG = LC_K * LC_CHUNK;
  var LC_CASES = [
    { key: 'contract review', name: '契約書レビュー', tokens: 60000, q: 10 },
    { key: 'contract helpdesk', name: '契約ヘルプデスク', tokens: 60000, q: 1000 },
    { key: 'company wiki', name: '社内 Wiki', tokens: 3600000, q: 1000 }
  ];
  var lcPlan = function (c) { return c.tokens > LC_WIN ? 'rag' : c.q > 100 ? 'rag' : 'long'; };
  var lcCents = function (tok, q) { return tok * q * LC_CENTS_PER_M / 1000000; };
  var money = function (cents) { return '$' + (cents / 100).toFixed(2); };
  var secs = function (tok) { return (tok / LC_SPEED).toFixed(2) + ' s'; };
  var lcK = function (t) { return t >= 1000000 ? (t / 1000000).toFixed(1) + 'M' : (t / 1000) + 'k'; };
  LC_CASES.forEach(function (c) {
    c.fits = c.tokens <= LC_WIN; c.mode = lcPlan(c);
    c.long = lcCents(c.tokens, c.q); c.rag = lcCents(LC_RAG, c.q);
  });
  var LC_FILL = LC_CASES[0].tokens / LC_WIN, LC_OVER = LC_CASES[2].tokens / LC_WIN;
  var LC_SAVE = LC_CASES[1].long / LC_CASES[1].rag;
  if (LC_CASES.map(function (c) { return c.mode; }).join() !== 'long,rag,rag' || money(LC_CASES[0].long) !== '$1.80' || money(LC_CASES[0].rag) !== '$0.09' ||
      money(LC_CASES[1].long) !== '$180.00' || money(LC_CASES[1].rag) !== '$9.00' || money(LC_CASES[2].rag) !== '$9.00' ||
      secs(LC_CASES[0].tokens) !== '3.00 s' || secs(LC_RAG) !== '0.15 s' || LC_FILL !== 0.3 || LC_OVER !== 18 || LC_SAVE !== 20) throw new Error('long-context: data');
  var MODE_LBL = { long: 'ロングコンテキスト', rag: 'RAG' };

  var lcBar = function (r, c) {
    var p = 'rg3-lc-b' + r;
    return I(p, 30, 52 + r * 38, '<span class="rg3-bl">' + c.name + ' · <b>' + lcK(c.tokens) + '</b></span>' +
      '<span class="rg3-win"><i id="' + p + 'f"></i>' + (r ? '' : '<em class="rg3-needle hidden" id="rg3-lc-nd" style="left:' + pct(LC_FILL / 2) + '"></em>') + '</span>' +
      '<b class="rg3-bv" id="' + p + 'v">–</b>', { w: 740, h: 30, cls: 'rg3-brow gray hidden' });
  };
  var lcCard = function (i) {
    var c = LC_CASES[i], p = 'rg3-lc-c' + i;
    return I(p, 30 + i * 254, 136, '<div class="hd">' + c.name + '</div>' +
      '<div class="rg3-st">' + lcK(c.tokens) + ' トークン · ' + c.q.toLocaleString('en-US') + ' 件の質問</div>' +
      '<div class="rg3-cr" id="' + p + 'l"><span>ロングコンテキスト</span><b>' + (c.fits ? money(c.long) + ' · ' + secs(c.tokens) : '収まらない') + '</b></div>' +
      '<div class="rg3-cr" id="' + p + 'r"><span>RAG (上位 ' + LC_K + ')</span><b>' + money(c.rag) + ' · ' + secs(LC_RAG) + '</b></div>' +
      '<div class="rg3-verd" id="' + p + 'v">→ ' + MODE_LBL[c.mode] + '</div>', { w: 232, h: 150, cls: 'card gray rg3-card hidden' });
  };
  var lcPick = function (a, i) {
    var c = LC_CASES[i], p = 'rg3-lc-c' + i;
    a.show(p);
    tone(a, p, c.mode === 'long' ? 'blue' : 'purple');
    tone(a, p + 'l', c.mode === 'long' ? 'green' : c.fits ? 'amber' : 'red');
    tone(a, p + 'r', c.mode === 'rag' ? 'green' : 'gray');
  };

  S.push({
    level: 'adv', id: 'long-context-vs-rag', title: 'ロングコンテキスト vs RAG', pillar: 'トレードオフ', file: 'long_or_rag.py',
    tag: '収まって質問が少ないなら<b>すべて読ませます</b>。大きい、頻繁に使う、変化するなら<b>検索します</b>。トークン、費用、秒数を数えましょう。',
    code: [
      'WINDOW = ' + (LC_WIN / 1000) + '_000              # tokens the model can read in one call',
      'PRICE = ' + (LC_CENTS_PER_M / 100) + ' / 1_000_000         # toy price: $' + (LC_CENTS_PER_M / 100) + ' per 1M input tokens',
      'SPEED = ' + (LC_SPEED / 1000) + '_000                # toy reading speed: tokens per second',
      '',
      'def llm(prompt): return "<answer>"          # stand-in model call',
      '',
      'def plan(corpus, questions, k=' + LC_K + ', chunk=' + LC_CHUNK + '):',
      '    if corpus > WINDOW:',
      '        return "rag", k * chunk             # does not fit: retrieve',
      '    if questions > 100:',
      '        return "rag", k * chunk             # re-reading it all costs too much',
      '    return "long", corpus                   # fits and rare: read it all',
      ''
    ].concat(LC_CASES.map(function (c, i) {
      var t = c.tokens.toLocaleString('en-US').replace(/,/g, '_'), qq = c.q.toLocaleString('en-US').replace(/,/g, '_');
      return (i ? '         ' : 'CASES = {') + pad('"' + c.key + '":', 20) + ' (' + t + ', ' + qq + ')' + (i === LC_CASES.length - 1 ? '}' : ',') +
        (i ? '' : '   # (tokens, questions)');
    }), [
      '',
      'for name, (corpus, questions) in CASES.items():',
      '    mode, per_q = plan(corpus, questions)',
      '    cost = per_q * questions * PRICE',
      '    print(name, mode, f"${cost:.2f}", f"{per_q / SPEED:.2f} s")'
    ], LC_CASES.map(function (c) {
      return '# ' + c.key + ' ' + c.mode + ' ' + money(c.mode === 'long' ? c.long : c.rag) + ' ' + secs(c.mode === 'long' ? c.tokens : LC_RAG);
    })).join('\n'),
    html:
      I('rg3-lc-chip', 30, 14, 'コンテキストウィンドウ <b>' + lcK(LC_WIN) + '</b> トークン · 仮の価格 <b>$' + (LC_CENTS_PER_M / 100) + ' / 1M</b> · 仮の速度 <b>' +
        lcK(LC_SPEED) + ' トークン/秒</b>', { cls: 'chip amber hidden' }) +
      lcBar(0, LC_CASES[0]) + lcBar(1, LC_CASES[2]) +
      range(LC_CASES.length).map(lcCard).join('') +
      I('rg3-lc-n1', 30, 298, '<span id="rg3-lc-n1t"></span>', { w: 740, cls: 'rg3-note blue hidden' }) +
      I('rg3-lc-n2', 30, 346, '<b>組み合わせる：</b>多めに検索（上位 20 件、セクション丸ごと）して大きなウィンドウに入れ、何度も送る長い固定プレフィックスは<b>キャッシュ</b>します。',
        { w: 740, cls: 'rg3-note purple hidden' }) +
      moral('rg3-lc-moral', 402, '小さくて質問が少ない → すべて読む。大きい・頻繁・変化する → 検索する'),
    steps: [
      { line: 0, say: 'モデルは 1 回の呼び出しで最大 <b>' + lcK(LC_WIN) + ' トークン</b>を読めます。検索を省いて全部送ればよいのでは？', run: function (a) {
        a.show('rg3-lc-chip rg3-lc-b0 rg3-lc-b1');
      }, wait: 2800 },
      { line: [11, 13], say: '60 ページの契約書 1 本で <b>' + lcK(LC_CASES[0].tokens) + ' トークン</b>、ウィンドウの ' + Math.round(LC_FILL * 100) + '% です。収まります。', run: function (a) {
        a.css('rg3-lc-b0f', 'width', pct(LC_FILL)); a.set('rg3-lc-b0v', '収まる · ' + Math.round(LC_FILL * 100) + '%'); tone(a, 'rg3-lc-b0', 'green');
      }, wait: 2800 },
      { line: 11, say: 'ロングコンテキストは<b>文書全体</b>を扱うタスクで真価を発揮します。要約や 2 つの条項の照合などです。チャンク分割も、検索の取りこぼしもありません。', run: function (a) {
        a.show('rg3-lc-n1');
        a.text('rg3-lc-n1t', '<b>ロングコンテキスト：</b>すべてを一度に見られます。1 つの文書内の要約や照合に最適です。');
      }, wait: 3200 },
      { line: 11, say: 'ただし、長いプロンプトの<b>中ほど</b>にある事実は見落とされやすく、送るトークンが増えるほど費用も待ち時間も増えます。', run: function (a) {
        a.show('rg3-lc-nd');
        a.set('rg3-lc-n1t', '<b>ロングコンテキスト：</b>すべてを見られますが、<b>中ほど</b>の事実は見落とされやすく、トークンが増えるほど費用と待ち時間も増えます。');
      }, wait: 3200 },
      { line: [7, 8, 15], say: '社内 Wiki は <b>' + lcK(LC_CASES[2].tokens) + ' トークン</b>で、ウィンドウの ' + LC_OVER + '× です。収まらないので、検索が必要です。', run: function (a) {
        a.css('rg3-lc-b1f', 'width', '100%'); a.set('rg3-lc-b1v', LC_OVER + '× 大きすぎ'); tone(a, 'rg3-lc-b1', 'red');
      }, wait: 3000 },
      { line: [11, 17, 18, 19, 20, 21], say: 'ケース 1：弁護士が契約書について <b>' + LC_CASES[0].q + ' 件の質問</b>をします。ロングコンテキストの費用は合計 ' + money(LC_CASES[0].long) +
        ' です。安く済み、すべての条項を見られます。全部読ませましょう。', run: function (a) {
        lcPick(a, 0);
      }, wait: 3400 },
      { line: [9, 10, 22], say: 'ケース 2：ヘルプデスクが同じ契約書について <b>' + LC_CASES[1].q.toLocaleString('en-US') + '</b> 件の質問をします。毎回読み直すと <b>' +
        money(LC_CASES[1].long) + '</b>、RAG なら <b>' + money(LC_CASES[1].rag) + '</b> — ' + LC_SAVE + '× 安く、 ' + LC_SAVE + '× 速くなります。', run: function (a) {
        lcPick(a, 1);
      }, wait: 3600 },
      { line: [7, 8, 23], say: 'ケース 3：Wiki はまったく収まりません。RAG が読むのは質問あたり ' + LC_K + ' × ' + LC_CHUNK + ' = <b>' + lcK(LC_RAG) + ' トークン</b>だけです。さらに鮮度、アクセス制御、引用も得られます。', run: function (a) {
        lcPick(a, 2);
      }, wait: 3400 },
      { line: [6, 8], say: '二者択一ではありません。<b>より多く、より大きな</b>部分を検索して大きなウィンドウに入れ、再利用する長いプレフィックスは<b>キャッシュ</b>します。', run: function (a) {
        a.show('rg3-lc-n2');
      }, wait: 3200 },
      { line: [6, 7, 9, 11], say: '小さくて質問が少ないなら、すべて読む。大きい・頻繁・変化するなら、検索する。', run: function (a) {
        a.show('rg3-lc-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'metadata-filters': {
      facts: [
        ['メタデータ', 'インデックス時に各チャンクと一緒に保存するフィールド：出典、リージョン、日付、バージョン、言語、アクセスグループ'],
        ['事前フィルター', '検索の中でフィルターを適用し、許可されたチャンクだけから上位 k 件を選ぶ'],
        ['事後フィルター', '検索後に上位 k 件をフィルターする。単純だが、結果がわずか、または 0 件になることがある'],
        ['鮮度', '経過時間とともに薄れるスコアのブースト。例：12 か月ごとに半減。ルールではなく緩やかなヒント']
      ],
      pitfalls: [
        '小さな k で検索後にフィルターし、結果の大半を捨ててしまう。',
        '置き換えたページをインデックスに残し、鮮度ブーストで隠れることを期待する。代わりにアーカイブか削除をする。',
        '鮮度の重みが強すぎる：真新しいが無関係なチャンクが、正しい古いチャンクに勝ってしまう。',
        '自由記述のメタデータ（「Europe」「EU」「eu-west」）がフィルターに一致しない。固定値を使う。'
      ],
      uses: [
        '地域や製品ごとのヘルプセンター。同じ質問でも答えが異なる。',
        'アクセス制御：各ユーザーは自分のグループが閲覧できるチャンクだけを検索する。',
        'ニュース、ポリシー、リリースノート。通常は最新版が優先されるべきもの。'
      ],
      interview: [
        { q: '事前フィルターと事後フィルター、どちらを選びますか？ その理由は？', a: 'インデックスが対応していれば事前フィルターです。上位 k 件が許可されたチャンクだけから選ばれるので、結果が少なすぎることがありません。事後フィルターで安全を確保するには、ずっと大きな k が必要です。' },
        { q: 'ランキングに鮮度をどう加えますか？', a: '類似度と減衰スコア（例：0.5 の「経過時間 / 半減期」乗）を組み合わせ、重みはテストセットで調整します。置き換えが分かっている場合は、代わりに古い文書をアーカイブします。' },
        { q: 'メタデータはどこから得ますか？', a: 'ソースシステム（作成者、日付、権限）やファイル（タイトル、見出し、ページ）から得ます。インデックス時にモデルがトピックや言語をタグ付けすることもあります。' }
      ]
    },

    'graph-rag': {
      facts: [
        ['トリプル', '1 つの事実：主語 → 関係 → 目的語。例：Billing → owned by → Team Atlas'],
        ['ナレッジグラフ', 'エンティティをノード、関係をエッジとし、各エッジを出典チャンクに紐付けたもの'],
        ['マルチホップ', '複数のリンクをたどって答えること。例：サービス → チーム → リーダー'],
        ['コミュニティ要約', '密接につながったエンティティのグループと、事前に書かれたその要約。「全体像」を問う質問に使う']
      ],
      pitfalls: [
        '同じエンティティが別名（「Team Atlas」「Atlas team」）で 2 つのノードになる。抽出時に名前を正規化する。',
        '抽出にはチャンクごとにモデル呼び出しが必要で、文書を更新するたびに再抽出が必要になる。',
        'ホップ数が多すぎると、巨大でノイズの多い近傍を取り込む。ホップ数と関係の種類を制限する。',
        '通常のベクトル検索で十分な場面でグラフを使う。単純な事実の検索にはほとんど不要。'
      ],
      uses: [
        '組織図、所有関係、依存関係の質問：誰が何を担当しているか、X が停止したら何が壊れるか。',
        '多数のレポートにまたがる調査：出来事でつながった人、企業、製品。',
        'コレクション全体の要約：主なテーマ、繰り返し起きる問題。'
      ],
      interview: [
        { q: 'ベクトル検索がマルチホップの答えを取りこぼすのはなぜですか？', a: '各チャンクは質問との類似度でスコア付けされます。2 つ目の事実を含むチャンクは質問と語も意味も共有していないことがあり、その場合は上位 k 件に入りません。' },
        { q: 'RAG 用のナレッジグラフはどのように構築しますか？', a: 'モデルが各チャンクを読み、エンティティと関係をトリプルとして抽出します。名前は正規化し、各トリプルは引用のために出典チャンクへのリンクを保持します。' },
        { q: 'グラフ検索とベクトル検索を組み合わせますか？', a: 'はい、よく組み合わせます。ベクトル検索で入口と関連テキストを見つけ、グラフで関係に沿って広げます。モデルが回答する前に結果を統合します。' }
      ]
    },

    'tables-pdfs': {
      facts: [
        ['レイアウト認識の解析', 'ページを種類付きのブロック（見出し、段落、表、図）として、ページ番号付きで読み取る'],
        ['行チャンク', '表の各行をヘッダー付きのチャンクにし、単独でも意味が通るようにする'],
        ['キャプション', 'ビジョンモデルがグラフや画像をテキストで説明する。キャプションを埋め込み、画像は保持する'],
        ['構造化コピー', '表をデータとしても保持し、合計やフィルターをコードで計算する']
      ],
      pitfalls: [
        '固定サイズのチャンクが表を半分に切り、数値とヘッダーを切り離してしまう。',
        'テキストレイヤーのないスキャン PDF。先に OCR をかけないと、検索で何も見つからない。',
        '複数段組みのページを横にそのまま読み、2 つの段の文が混ざる。',
        '表から計算せず、モデルに多数の数値を足し算・比較させる。'
      ],
      uses: [
        '表の多い財務レポートや売上レポート。',
        '図や仕様表を含む製品マニュアル。',
        'グラフの多い研究論文やスライド資料。'
      ],
      interview: [
        { q: '大きな表はどうチャンク分割しますか？', a: '1 行（または数行）につき 1 チャンクにし、ヘッダーと表のタイトルを繰り返します。さらに表全体の短い要約チャンクを加えます。正確なクエリのために、表は構造化データとしても保持します。' },
        { q: '画像を検索可能にするにはどうしますか？', a: 'ビジョンモデルでテキストのキャプションや説明を生成してそれを埋め込み、表示や再確認ができるよう画像へのリンクを保持します。' },
        { q: 'なぜページ番号を保持するのですか？', a: '引用のためです。ユーザーは該当ページを開いて答えを確認でき、出典の表や図を回答の横に表示することもできます。' }
      ]
    },

    'long-context-vs-rag': {
      facts: [
        ['コンテキストウィンドウ', 'モデルが 1 回の呼び出しで読めるトークンの最大数。プロンプトと文書の合計'],
        ['ロングコンテキスト', '文書全体を送る。収まり、質問に全体像が必要なときに最適'],
        ['RAG', '上位 k 件のチャンクだけを送る。大規模、変化する、アクセス制御のある知識や、質問が多い場合に最適'],
        ['コスト', '入力トークンは呼び出しのたびに課金されるため、費用は文書サイズ × 質問数で増える']
      ],
      pitfalls: [
        'できるからという理由でウィンドウを埋める：トークンが増えるほど、費用、待ち時間、注意の散漫も増える。',
        '非常に長いプロンプトの中ほどにある事実は見落とされやすい。中ほどについての質問でテストする。',
        '「この契約書を要約して」のように文書全体が必要なタスクに RAG を使う。',
        '長い固定プレフィックスはキャッシュでき、費用の見通しが変わることを忘れる。'
      ],
      uses: [
        'ロングコンテキスト：契約書 1 本、コードベースの一連のファイル、長いレポート 1 本のレビュー。',
        'RAG：ヘルプデスク、社内 Wiki、製品カタログなど、日々変化するもの。',
        'ハイブリッド：セクション丸ごとを検索し、大きなウィンドウでまとめて読ませる。'
      ],
      interview: [
        { q: 'モデルのコンテキストウィンドウは巨大になりました。RAG はもう不要ですか？', a: 'いいえ。ほとんどのナレッジベースは今でもどのウィンドウよりはるかに大きく、質問のたびにすべてを読み直すのは遅く、費用もかかります。RAG は鮮度、アクセス制御、引用ももたらします。' },
        { q: '新しいプロジェクトでどちらにするか、どう決めますか？', a: 'コーパスのサイズ、質問の数、データが変わる頻度を測ります。両方についてトークン、費用、レイテンシを見積もり、実際の質問で回答の品質をテストします。' },
        { q: '「lost in the middle」とは何ですか？', a: 'モデルは長いプロンプトの最初と最後にある情報を、中ほどの情報よりうまく使う傾向があります。そのため、長い入力では重要な事実が埋もれることがあります。' }
      ]
    }
  });
})();
