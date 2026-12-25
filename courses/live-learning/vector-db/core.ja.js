/* Vector Databases track: Foundations lessons (level 'core'): embeddings as points, cosine vs dot vs L2,
 * brute-force kNN. Also defines window.VDB, the small stage kit the other three level files reuse.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (kit.paint shows exactly the listed items and resets tones, positions
 * and changing text), so jumping lands on the same picture as playback. Numbers on stage come from the fixed
 * data below; a check throws if they drift. Every class and id starts with vdb- (CSS: core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var TONES = 'gray blue green red amber purple';
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  window.VDB = {
    TONES: TONES,
    comma: comma,
    /* fmt('{0} of {1}', a, b): whole sentences stay one string, so translations can reorder them */
    fmt: function (s) {
      var args = arguments;
      return s.replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; });
    },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    kit: function () {
      var items = [], wires = [], dyns = [], base = {};
      var k = {};
      k.I = function (id, x, y, html, o) {
        o = o || {};
        items.push(id); base[id] = { x: x, y: y, tone: o.tone || '' };
        return LL.item(id, x, y, html, { w: o.w, h: o.h, style: o.style, cls: [o.cls, o.tone, 'hidden'].filter(Boolean).join(' ') });
      };
      k.wire = function (id, d, o) { wires.push(id); return LL.wire(id, d, o); };
      k.arc = function (id, d) { wires.push(id); return '<path id="' + id + '" class="vdb-arc" d="' + d + '"/>'; };
      k.dyn = function (id, html, cls) {
        dyns.push([id, html]);
        return '<span id="' + id + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + html + '</span>';
      };
      k.bar = function (id) { dyns.push([id, null]); return '<span class="vdb-bar"><i id="' + id + '"></i></span>'; };
      k.paint = function (a, shown) {
        var on = [].concat(shown || []).join(' ').split(/\s+/).filter(Boolean);
        var has = function (id) { return on.indexOf(id) >= 0; };
        var offI = items.filter(function (id) { return !has(id); }), onI = items.filter(has);
        var offW = wires.filter(function (id) { return !has(id); }), onW = wires.filter(has);
        if (offI.length) a.hide(offI);
        if (onI.length) a.show(onI);
        items.forEach(function (id) {
          var b = base[id];
          a.rm(id, TONES + ' glow dim');
          if (b.tone) a.add(id, b.tone);
          a.move(id, b.x, b.y);
        });
        if (offW.length) a.rm(offW, 'drawn');
        if (onW.length) a.add(onW, 'drawn');
        dyns.forEach(function (d) { if (d[1] === null) a.css(d[0], 'width', '0%'); else a.text(d[0], d[1]); });
      };
      k.tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
      return k;
    }
  };

  var V = window.VDB, fmt = V.fmt, range = V.range;
  var moral = function (K, id, text) { return K.I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); };
  var S = [];

  /* plane geometry shared by lessons 1 and 2: grid units -> stage px */
  var PL = { x: 20, y: 14, w: 380, h: 372 };

  /* ======================= 1. Embeddings as points ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var X0 = 40, Y0 = 368, U = 34;
    var px = function (p) { return [X0 + p[0] * U, Y0 - p[1] * U]; };
    /* text, toy 2-D vector, cluster (0 refunds, 1 sign-in, 2 shipping), label side */
    var DOCS = [
      ['refund my order', [2, 8], 0, 'up'],
      ['お金を返してほしい', [4, 9], 0, 'up'],
      ['壊れた商品を返品したい', [3, 6], 0, 'dn'],
      ['reset my password', [8, 3], 1, 'lft'],
      ['ログインできない', [9, 2], 1, 'dn'],
      ['いつ発送されますか？', [7, 8], 2, 'dn']
    ];
    var QT = '支払ったお金を返してほしい', QV = [3, 8];
    var CL = [['refunds', 'green', [0.3, 6.9]], ['sign-in', 'blue', [7.4, 5.0]], ['shipping', 'amber', [6.4, 9.9]]];
    var DIST = DOCS.map(function (d) { return Math.hypot(d[1][0] - QV[0], d[1][1] - QV[1]); });
    var ORD = range(DOCS.length).sort(function (i, j) { return DIST[i] - DIST[j]; });
    if (ORD.join() !== '0,1,2,5,3,4' || DIST.map(function (v) { return v.toFixed(2); }).join() !== '1.00,1.41,2.00,7.07,8.49,4.00')
      throw new Error('embeddings-as-points: data');
    var dots = range(DOCS.length).map(function (i) { return 'vdb-a-ep-p' + i; });
    var rows = range(DOCS.length).map(function (i) { return 'vdb-a-ep-r' + i; });
    var kls = range(CL.length).map(function (i) { return 'vdb-a-ep-k' + i; });
    var lines = range(3).map(function (i) { return 'vdb-a-ep-l' + i; });
    var qp = px(QV);
    var clusterTone = function (a) { DOCS.forEach(function (d, i) { K.tone(a, dots[i], CL[d[2]][1]); }); };
    var paint = K.paint;

    S.push({
      level: 'core', id: 'embeddings-as-points', title: '点としての埋め込み', pillar: '埋め込み', file: 'embed_points.py',
      tag: '埋め込みモデルはテキストを<b>ベクトル</b>、つまり空間の点に変えます。意味の近いテキストは<b>近く</b>に集まるので、検索は「最も近い点を探す」ことになります。',
      code: [
        '# PaperKite help desk · toy 2-D embeddings',
        'import math',
        '',
        'VECS = {  # what a model would return',
        '    "refund my order":          (2, 8),',
        '    "money back, please":       (4, 9),',
        '    "return a broken item":     (3, 6),',
        '    "reset my password":        (8, 3),',
        '    "cannot log in":            (9, 2),',
        '    "when will it ship?":       (7, 8),',
        '    "I want my money returned": (3, 8)}',
        '',
        'def embed(text):  # stand-in for a model call',
        '    return VECS[text]',
        '',
        'q = embed("I want my money returned")',
        'docs = [t for t in VECS if VECS[t] != q]',
        'dist = {t: math.dist(q, embed(t)) for t in docs}',
        'for t in sorted(docs, key=dist.get)[:3]:',
        '    print(f"{dist[t]:.2f}  {t}")',
        '# 1.00  refund my order',
        '# 1.41  money back, please',
        '# 2.00  return a broken item'
      ].join('\n'),
      html: LL.svg(lines.map(function (id, r) {
        var p = px(DOCS[ORD[r]][1]);
        return K.wire(id, 'M ' + qp[0] + ' ' + qp[1] + ' L ' + p[0] + ' ' + p[1], { cls: 'vdb-w green', marker: 'none' });
      }).join('') + K.wire('vdb-a-ep-w0', 'M 605 82 L 605 112', { cls: 'vdb-w' })) +
        I('vdb-a-ep-plane', PL.x, PL.y, '<i class="vdb-ax x">次元 1 →</i><i class="vdb-ax y">↑ 次元 2</i>', { w: PL.w, h: PL.h, cls: 'vdb-plane' }) +
        CL.map(function (c, i) { var p = px(c[2]); return I(kls[i], p[0], p[1], c[0], { cls: 'vdb-chip', tone: c[1] }); }).join('') +
        DOCS.map(function (d, i) { var p = px(d[1]); return I(dots[i], p[0], p[1], '<b>' + d[0] + '</b>', { cls: 'vdb-dot ' + d[3], tone: 'gray' }); }).join('') +
        I('vdb-a-ep-q', qp[0], qp[1], '<b>query</b>', { cls: 'vdb-dot vdb-q dn' }) +
        I('vdb-a-ep-txt', 440, 30, '<div class="vdb-lbl">text</div>' + K.dyn('vdb-a-ep-tv', '「注文を返金して」'), { w: 330, cls: 'vdb-box', tone: 'gray' }) +
        I('vdb-a-ep-emb', 440, 116, '<div class="vdb-lbl">embed(text) → ベクトル</div>' + K.dyn('vdb-a-ep-ev', '…', 'vdb-c m'), { w: 330, cls: 'vdb-box', tone: 'purple' }) +
        I('vdb-a-ep-dn', 440, 30, '実際のベクトルは <b>384、768、1,536</b> 個以上の数を持ちます。描くことはできませんが、<b>近ければ似ている</b>のは同じです。', { w: 330, cls: 'vdb-note', tone: 'purple' }) +
        I('vdb-a-ep-rh', 440, 196, '<span class="vdb-c m" style="width:54px">dist</span><span class="vdb-c">help article</span>', { w: 330, h: 18, cls: 'vdb-row vdb-head' }) +
        ORD.map(function (i, r) {
          return I(rows[r], 440, 218 + r * 28, '<span class="vdb-c m r" style="width:44px">' + DIST[i].toFixed(2) + '</span><span class="vdb-c">' + DOCS[i][0] + '</span>', { w: 330, h: 25, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        I('vdb-a-ep-n', 440, 218, '–', { w: 330, cls: 'vdb-note' }) +
        moral(K, 'vdb-a-ep-moral', '埋め込みは点：意味が似ていれば近くにある'),
      steps: [
        { line: [12, 13], say: 'コンピューターは言葉ではなく数を比べます。<b>埋め込みモデル</b>は各テキストを<b>ベクトル</b>と呼ばれる数のリストに変えます。', run: function (a) {
          paint(a, 'vdb-a-ep-txt vdb-a-ep-emb');
        }, wait: 3200 },
        { line: [4, 12, 13], say: 'embed("refund my order") は <b>[2, 8]</b> を返します。この簡単なモデルは<b>数を 2 つ</b>しか出さないので、結果を図に描けます。', run: function (a) {
          paint(a, 'vdb-a-ep-txt vdb-a-ep-emb vdb-a-ep-w0');
          a.set('vdb-a-ep-ev', '[2, 8]');
        }, wait: 3200 },
        { line: [4], say: '2 つの数は平面上の<b>点</b>です。横に 2、上に 8。「意味の空間」での住所だと考えてください。', run: function (a) {
          paint(a, 'vdb-a-ep-txt vdb-a-ep-emb vdb-a-ep-w0 vdb-a-ep-plane ' + dots[0]);
          a.text('vdb-a-ep-ev', '[2, 8]');
          a.flash(dots[0]);
        }, wait: 3200 },
        { line: [4, 5, 6, 7, 8, 9], say: 'ヘルプ記事をすべて埋め込みます。<b>同じ話題</b>のテキストは、違う言葉を使っていても<b>近く</b>に集まります。', run: function (a) {
          paint(a, 'vdb-a-ep-plane ' + dots.join(' '));
        }, wait: 3400 },
        { line: [4, 5, 6, 7, 8, 9], say: '3 つの近所が現れます：<b>返金</b>、<b>サインイン</b>、<b>配送</b>。モデルが大量のテキストから学んだもので、誰も手で描いていません。', run: function (a) {
          paint(a, 'vdb-a-ep-plane vdb-a-ep-n ' + dots.join(' ') + ' ' + kls.join(' '));
          clusterTone(a);
          K.tone(a, 'vdb-a-ep-n', 'green');
          a.text('vdb-a-ep-n', '色は話題を表します。点の間の<b>距離</b>は<b>意味の違い</b>を表します。');
        }, wait: 3600 },
        { line: [10, 15], say: 'お客さまが<b>「支払ったお金を返してほしい」</b>と書きます。そのベクトル [3, 8] は、「注文を返金して」と<b>共通のキーワードがない</b>のに、返金グループの中に入ります。', run: function (a) {
          paint(a, 'vdb-a-ep-plane vdb-a-ep-txt vdb-a-ep-emb vdb-a-ep-w0 vdb-a-ep-q ' + dots.join(' ') + ' ' + kls.join(' '));
          clusterTone(a);
          a.text('vdb-a-ep-tv', '“' + QT + '”');
          a.text('vdb-a-ep-ev', '[3, 8]');
          K.tone(a, 'vdb-a-ep-txt', 'blue');
          a.flash('vdb-a-ep-q');
        }, wait: 3800 },
        { line: [16, 17], say: 'クエリからすべての記事への<b>距離</b>を測ります。距離が小さいほど意味が近いということです。', run: function (a) {
          paint(a, 'vdb-a-ep-plane vdb-a-ep-txt vdb-a-ep-emb vdb-a-ep-w0 vdb-a-ep-q vdb-a-ep-rh ' + dots.join(' ') + ' ' + kls.join(' ') + ' ' + rows.join(' '));
          clusterTone(a);
          a.text('vdb-a-ep-tv', '“' + QT + '”');
          a.text('vdb-a-ep-ev', '[3, 8]');
          K.tone(a, 'vdb-a-ep-txt', 'blue');
        }, wait: 3200 },
        { line: [18, 19, 20, 21, 22], say: '<b>最も近い 3 件</b>を残します。3 件とも返金の話です。最も近いベクトルを探すことが<b>セマンティック検索</b>です。', run: function (a) {
          paint(a, 'vdb-a-ep-plane vdb-a-ep-txt vdb-a-ep-emb vdb-a-ep-w0 vdb-a-ep-q vdb-a-ep-rh ' + dots.join(' ') + ' ' + kls.join(' ') + ' ' + rows.join(' ') + ' ' + lines.join(' '));
          clusterTone(a);
          a.text('vdb-a-ep-tv', '“' + QT + '”');
          a.text('vdb-a-ep-ev', '[3, 8]');
          K.tone(a, 'vdb-a-ep-txt', 'blue');
          rows.forEach(function (id, r) { if (r < 3) { K.tone(a, id, 'green'); a.add(id, 'glow'); } else a.add(id, 'dim'); });
        }, wait: 3400 },
        { line: [0], say: '実際のモデルはベクトル 1 本に<b>数百～数千</b>の数を使いますが、考え方は同じです：<b>近ければ似ている</b>。', run: function (a) {
          paint(a, 'vdb-a-ep-plane vdb-a-ep-dn vdb-a-ep-q vdb-a-ep-rh vdb-a-ep-moral ' + dots.join(' ') + ' ' + kls.join(' ') + ' ' + rows.join(' ') + ' ' + lines.join(' '));
          clusterTone(a);
          rows.forEach(function (id, r) { if (r < 3) K.tone(a, id, 'green'); else a.add(id, 'dim'); });
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 2. Cosine vs dot vs L2 ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var X0 = 50, Y0 = 360, U = 34, R = 5;          /* unit length drawn as R grid units */
    var px = function (p) { return [X0 + p[0] * U, Y0 - p[1] * U]; };
    var Q = [3, 4];
    var D = [['A', [6, 8]], ['B', [4, 3]], ['C', [1, 1]]];
    var len = function (v) { return Math.hypot(v[0], v[1]); };
    var dot = function (u, v) { return u[0] * v[0] + u[1] * v[1]; };
    var unit = function (v) { var n = len(v); return [v[0] / n, v[1] / n]; };
    var COS = D.map(function (d) { return dot(Q, d[1]) / (len(Q) * len(d[1])); });
    var DOT = D.map(function (d) { return dot(Q, d[1]); });
    var L2 = D.map(function (d) { return Math.hypot(d[1][0] - Q[0], d[1][1] - Q[1]); });
    var NL2 = D.map(function (d) { var u = unit(d[1]), q = unit(Q); return Math.hypot(u[0] - q[0], u[1] - q[1]); });
    var rank = function (vals, hi) { return range(3).sort(function (i, j) { return hi ? vals[j] - vals[i] : vals[i] - vals[j]; }).map(function (i) { return D[i][0]; }).join(' > '); };
    if (COS.map(function (v) { return v.toFixed(2); }).join() !== '1.00,0.96,0.99' || DOT.join() !== '50,24,7' ||
      L2.map(function (v) { return v.toFixed(2); }).join() !== '5.00,1.41,3.61' || NL2.map(function (v) { return v.toFixed(2); }).join() !== '0.00,0.28,0.14' ||
      rank(COS, 1) !== 'A > C > B' || rank(DOT, 1) !== 'A > B > C' || rank(L2, 0) !== 'B > C > A' || rank(NL2, 0) !== 'A > C > B' ||
      Math.abs(NL2[1] * NL2[1] - (2 - 2 * COS[1])) > 1e-12) throw new Error('distance-metrics: data');
    var O = X0 + ' ' + Y0;
    var raw = ['q'].concat(D.map(function (d) { return d[0]; })).map(function (n) { return 'vdb-a-dm-a' + n; });
    var nrm = ['q', 'A', 'B', 'C'].map(function (n) { return 'vdb-a-dm-u' + n; });
    var VEC = [Q].concat(D.map(function (d) { return d[1]; }));
    var TN = ['purple', 'green', 'blue', 'amber'];
    var dotIds = ['q', 'A', 'B', 'C'].map(function (n) { return 'vdb-a-dm-d' + n; });
    var rowIds = ['A', 'B', 'C'].map(function (n) { return 'vdb-a-dm-r' + n; });
    var rkIds = ['cos', 'dot', 'l2'].map(function (n) { return 'vdb-a-dm-k' + n; });
    var cellIds = function (col) { return ['A', 'B', 'C'].map(function (n) { return 'vdb-a-dm-' + col + n; }); };
    var setCol = function (col, vals, d) { cellIds(col).forEach(function (id, i) { a0.text(id, vals[i].toFixed(d)); }); };
    var a0;
    var fill = function (a, upto, normed) {
      a0 = a;
      if (upto >= 1) setCol('c', COS, 2);
      if (upto >= 2) setCol('p', normed ? COS : DOT, normed ? 2 : 0);
      if (upto >= 3) setCol('e', normed ? NL2 : L2, 2);
      cellIds('n').forEach(function (id, i) { a.text(id, normed ? '1' : len(D[i][1]).toFixed(1).replace('.0', '')); });
      if (upto >= 1) a.text('vdb-a-dm-kcosv', normed ? rank(COS, 1) : rank(COS, 1));
      if (upto >= 2) a.text('vdb-a-dm-kdotv', normed ? rank(COS, 1) : rank(DOT, 1));
      if (upto >= 3) a.text('vdb-a-dm-kl2v', normed ? rank(NL2, 0) : rank(L2, 0));
    };
    var base = 'vdb-a-dm-plane ' + dotIds.join(' ');
    var table = 'vdb-a-dm-th ' + rowIds.join(' ');
    var paint = K.paint;
    var cell = function (id, w) { return '<span class="vdb-c m r" style="width:' + w + 'px">' + K.dyn(id, '–') + '</span>'; };

    S.push({
      level: 'core', id: 'distance-metrics', title: 'コサイン vs 内積 vs L2', pillar: '類似度', file: 'metrics.py',
      tag: '<b>コサイン</b>は向き、<b>内積</b>は長さも加味し、<b>L2</b> はまっすぐな距離を測ります。生のベクトルでは順位が食い違うことがありますが、<b>正規化</b>したベクトルでは一致します。',
      code: [
        '# Three ways to score "similar"',
        'import math',
        'q = (3, 4)',
        'DOCS = {"A": (6, 8),   # same direction, long',
        '        "B": (4, 3),   # other angle',
        '        "C": (1, 1)}   # near angle, short',
        'norm = lambda v: math.hypot(*v)',
        'def cos(a, b):   # angle only',
        '    return dot(a, b) / (norm(a) * norm(b))',
        '',
        'def dot(a, b):   # angle x both lengths',
        '    return sum(x * y for x, y in zip(a, b))',
        '',
        'def l2(a, b):    # straight gap, lower = closer',
        '    return math.dist(a, b)',
        '',
        'by = lambda f, hi: sorted(DOCS, reverse=hi,',
        '        key=lambda d: f(q, DOCS[d]))',
        'print(by(cos, True), by(dot, True),',
        '      by(l2, False))',
        "# ['A','C','B'] ['A','B','C'] ['B','C','A']",
        '',
        'unit = lambda v: tuple(x / norm(v) for x in v)',
        'q = unit(q)',
        'DOCS = {d: unit(v) for d, v in DOCS.items()}',
        'print(by(cos, True), by(dot, True),',
        '      by(l2, False))  # A, C, B three times',
        '',
        '# unit vectors: l2**2 == 2 - 2 * cos',
        'a, b = DOCS["A"], DOCS["B"]',
        'print(round(l2(a, b)**2, 2),',
        '      round(2 - 2 * cos(a, b), 2))  # 0.08 0.08'
      ].join('\n'),
      html: LL.svg(
        K.arc('vdb-a-dm-arc', 'M ' + (X0 + R * U) + ' ' + Y0 + ' A ' + (R * U) + ' ' + (R * U) + ' 0 0 0 ' + X0 + ' ' + (Y0 - R * U)) +
        VEC.map(function (v, i) { var p = px(v); return K.wire(raw[i], 'M ' + O + ' L ' + p[0] + ' ' + p[1], { cls: 'vdb-w ' + TN[i] }); }).join('') +
        VEC.map(function (v, i) { var u = unit(v), p = px([u[0] * R, u[1] * R]); return K.wire(nrm[i], 'M ' + O + ' L ' + p[0] + ' ' + p[1], { cls: 'vdb-w ' + TN[i] }); }).join('')) +
        I('vdb-a-dm-plane', PL.x, PL.y, '<i class="vdb-ax x">x →</i><i class="vdb-ax y">↑ y</i>', { w: PL.w, h: PL.h, cls: 'vdb-plane' }) +
        VEC.map(function (v, i) {
          var p = px(v), n = i ? D[i - 1][0] : 'q';
          var side = ['lft', 'up', 'dn', 'up'][i];
          return I(dotIds[i], p[0], p[1], '<b>' + n + ' ' + K.dyn(dotIds[i] + 'v', '(' + v.join(', ') + ')') + '</b>', { cls: 'vdb-dot ' + side + (i ? '' : ' vdb-q'), tone: TN[i] });
        }).join('') +
        I('vdb-a-dm-unit', 196, 368, '長さ 1（× 5 で描画）', { cls: 'label' }) +
        I('vdb-a-dm-th', 430, 26, '<span class="vdb-c" style="width:34px">doc</span><span class="vdb-c r" style="width:50px">length</span>' +
          '<span class="vdb-c r" style="width:66px">cos ↑</span><span class="vdb-c r" style="width:66px">内積 ↑</span><span class="vdb-c r" style="width:66px">L2 ↓</span>',
          { w: 350, h: 18, cls: 'vdb-row vdb-head' }) +
        rowIds.map(function (id, i) {
          var n = D[i][0];
          return I(id, 430, 48 + i * 40, '<span class="vdb-c" style="width:34px"><b class="vdb-chip ' + TN[i + 1] + '">' + n + '</b></span>' +
            cell('vdb-a-dm-n' + n, 50) + cell('vdb-a-dm-c' + n, 66) + cell('vdb-a-dm-p' + n, 66) + cell('vdb-a-dm-e' + n, 66), { w: 350, h: 34, cls: 'vdb-row' });
        }).join('') +
        ['cosine', 'dot', 'L2'].map(function (m, i) {
          return I(rkIds[i], 430, 182 + i * 40, '<span class="vdb-c m" style="width:70px">' + m + '</span><span class="vdb-c">ranking</span>' +
            '<span class="vdb-c m g r">' + K.dyn(rkIds[i] + 'v', '–') + '</span>', { w: 350, h: 34, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        I('vdb-a-dm-n', 430, 304, '–', { w: 350, cls: 'vdb-note' }) +
        moral(K, 'vdb-a-dm-moral', 'モデルの学習時と同じ指標を使う。単位ベクトルなら 3 つとも一致する'),
      steps: [
        { line: [2, 3, 4, 5], say: '原点から<b>矢印</b>で描いた 4 本のベクトル：クエリ <b>q</b> と文書 A、B、C。<b>向き</b>も<b>長さ</b>も異なります。', run: function (a) {
          paint(a, base + ' ' + raw.join(' '));
        }, wait: 3400 },
        { line: [7, 8], say: '<b>コサイン類似度</b>は<b>角度</b>だけを見ます。1 は同じ向き、0 は直角です。A は q とまったく同じ向きなので 1.00 です。', run: function (a) {
          paint(a, base + ' ' + raw.join(' ') + ' ' + table + ' ' + rkIds[0]);
          fill(a, 1, false);
        }, wait: 3600 },
        { line: [10, 11], say: '<b>内積</b>はコサイン × 両方の長さです。長いベクトルほど高得点になり、A（長さ 10）が勝ち、短い C は最下位になります。', run: function (a) {
          paint(a, base + ' ' + raw.join(' ') + ' ' + table + ' ' + rkIds.slice(0, 2).join(' '));
          fill(a, 2, false);
        }, wait: 3600 },
        { line: [13, 14], say: '<b>ユークリッド（L2）距離</b>は矢印の先端どうしのまっすぐな距離で、小さいほど近いです。今度は <b>B</b> が勝ち、A が最下位です。', run: function (a) {
          paint(a, base + ' ' + raw.join(' ') + ' ' + table + ' ' + rkIds.join(' '));
          fill(a, 3, false);
        }, wait: 3600 },
        { line: [16, 17, 18, 19, 20], say: '同じデータで<b>3 通りの順位</b>。指標は細かい話ではなく、何を「似ている」とするかを決めます。', run: function (a) {
          paint(a, base + ' ' + raw.join(' ') + ' ' + table + ' ' + rkIds.join(' ') + ' vdb-a-dm-n');
          fill(a, 3, false);
          K.tone(a, rkIds, 'red');
          K.tone(a, 'vdb-a-dm-n', 'red');
          a.text('vdb-a-dm-n', '3 つの指標で 1 位が <b>A</b>、<b>A</b>、<b>B</b>。長さが内積と L2 の結果を引き離しています。');
        }, wait: 3600 },
        { line: [22, 23, 24], say: '<b>正規化</b>：各ベクトルを自分の長さで割ります。向きはそのまま、長さはすべて 1 になります。A は q に重なり、C は円の上へ移ります。', run: function (a) {
          paint(a, base + ' ' + nrm.join(' ') + ' vdb-a-dm-arc vdb-a-dm-unit ' + table);
          fill(a, 0, true);
          VEC.forEach(function (v, i) {
            var u = unit(v), p = px([u[0] * R, u[1] * R]);
            a.move(dotIds[i], p[0], p[1]);
            a.text(dotIds[i] + 'v', '');
          });
        }, wait: 3800 },
        { line: [25, 26], say: '単位ベクトルでは 3 つの指標がすべて一致します：<b>A, C, B</b>。コサインと内積は<b>同じ数値</b>にさえなります。', run: function (a) {
          paint(a, base + ' ' + nrm.join(' ') + ' vdb-a-dm-arc vdb-a-dm-unit ' + table + ' ' + rkIds.join(' '));
          fill(a, 3, true);
          VEC.forEach(function (v, i) { var u = unit(v), p = px([u[0] * R, u[1] * R]); a.move(dotIds[i], p[0], p[1]); a.text(dotIds[i] + 'v', ''); });
          K.tone(a, rkIds, 'green');
        }, wait: 3600 },
        { line: [28, 29, 30, 31], say: 'なぜか？単位ベクトルでは <b>L2² = 2 − 2·cos</b> なので、距離が小さいほど必ずコサインが大きくなります。多くのエンジンは挿入時に 1 回正規化し、速い内積を使います。', run: function (a) {
          paint(a, base + ' ' + nrm.join(' ') + ' vdb-a-dm-arc vdb-a-dm-unit ' + table + ' ' + rkIds.join(' ') + ' vdb-a-dm-n');
          fill(a, 3, true);
          VEC.forEach(function (v, i) { var u = unit(v), p = px([u[0] * R, u[1] * R]); a.move(dotIds[i], p[0], p[1]); a.text(dotIds[i] + 'v', ''); });
          K.tone(a, rkIds, 'green');
          K.tone(a, 'vdb-a-dm-n', 'green');
          a.text('vdb-a-dm-n', 'A と B：L2 = <b>0.28</b>、0.28² ≈ <b>0.08</b> = 2 − 2 × 0.96。1 つの数を 2 つの見方で。');
        }, wait: 4000 },
        { line: [0], say: '埋め込みモデルがどの指標で学習されたかを確認し、インデックスでも同じものを使いましょう。', run: function (a) {
          paint(a, base + ' ' + nrm.join(' ') + ' vdb-a-dm-arc vdb-a-dm-unit ' + table + ' ' + rkIds.join(' ') + ' vdb-a-dm-moral');
          fill(a, 3, true);
          VEC.forEach(function (v, i) { var u = unit(v), p = px([u[0] * R, u[1] * R]); a.move(dotIds[i], p[0], p[1]); a.text(dotIds[i] + 'v', ''); });
          K.tone(a, rkIds, 'green');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 3. Brute-force kNN ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var SC = [0.12, 0.81, 0.33, 0.67, 0.90, 0.05, 0.74, 0.41, 0.58, 0.88, 0.22, 0.63];   /* dot(q, d_i), unit vectors */
    var KK = 3, DIM = 768, BIG = 1000000;
    /* heap state after each batch of four */
    var heapAfter = function (n) {
      var h = [];
      SC.slice(0, n).forEach(function (s) {
        if (h.length < KK) h.push(s);
        else if (s > Math.min.apply(null, h)) { h.splice(h.indexOf(Math.min.apply(null, h)), 1); h.push(s); }
      });
      return h.sort(function (x, y) { return y - x; });
    };
    var H = [4, 8, 12].map(heapAfter);
    var TOP = H[2].map(function (s) { return SC.indexOf(s); });
    var OPS_S = SC.length * DIM, OPS_B = BIG * DIM, GB = BIG * DIM * 4 / 1e9;
    if (H.map(function (h) { return h.join('/'); }).join() !== '0.81/0.67/0.33,0.9/0.81/0.74,0.9/0.88/0.81' || TOP.join() !== '4,9,1' ||
      OPS_S !== 9216 || OPS_B !== 768000000 || GB.toFixed(2) !== '3.07' || SC.length * DIM * 4 !== 36864) throw new Error('brute-force-knn: data');
    var cards = range(SC.length).map(function (i) { return 'vdb-a-bf-d' + i; });
    var slots = range(KK).map(function (i) { return 'vdb-a-bf-h' + i; });
    var tiles = range(4).map(function (i) { return 'vdb-a-bf-t' + i; });
    var scores = function (a, n) { SC.forEach(function (s, i) { if (i < n) a.text('vdb-a-bf-d' + i + 'v', s.toFixed(2)); }); };
    var heap = function (a, h) { h.forEach(function (s, i) { a.text('vdb-a-bf-h' + i + 'v', s.toFixed(2) + ' <small>d' + SC.indexOf(s) + '</small>'); }); };
    var dimFrom = function (a, from, n) {
      var h = heapAfter(n);
      for (var i = from; i < n; i++) if (h.indexOf(SC[i]) < 0) a.add('vdb-a-bf-d' + i, 'dim');
    };
    var base = 'vdb-a-bf-q vdb-a-bf-hh ' + cards.join(' ') + ' ' + slots.join(' ');
    var paint = K.paint;

    S.push({
      level: 'core', id: 'brute-force-knn', title: '総当たり kNN', pillar: '検索', file: 'knn.py',
      tag: '総当たりによる k 近傍検索：<b>すべてのベクトルを採点</b>し、上位 k 件を小さなヒープに残します。正確で単純ですが、作業量はクエリごとに <b>N × d</b> で増えます。',
      code: [
        '# Exact top-k: score everything, keep the best k',
        'import heapq',
        'D = 768                    # numbers per vector',
        '# SCORES[i] = dot(q, d_i) of unit vectors',
        'SCORES = [0.12, 0.81, 0.33, 0.67,',
        '          0.90, 0.05, 0.74, 0.41,',
        '          0.58, 0.88, 0.22, 0.63]',
        '',
        'def knn(scores, k=3):',
        '    heap = []    # (score, id), weakest on top',
        '    for i, s in enumerate(scores):',
        '        if len(heap) < k:',
        '            heapq.heappush(heap, (s, i))',
        '        elif s > heap[0][0]:  # beats weakest?',
        '            heapq.heapreplace(heap, (s, i))',
        '    return sorted(heap, reverse=True)',
        '',
        'print(knn(SCORES))',
        '# [(0.9, 4), (0.88, 9), (0.81, 1)]',
        '',
        'def cost(n, d=D):  # multiply-adds per query',
        '    return n * d',
        'print(cost(12))         # 9216',
        'print(cost(1_000_000))  # 768000000',
        'print(1_000_000 * D * 4 / 1e9)  # 3.072 GB'
      ].join('\n'),
      html:
        I('vdb-a-bf-q', 20, 22, '<b class="vdb-chip purple">クエリ q</b> <span class="label">12 件の文書から<b>最も似た 3 件</b>を探す</span>', { w: 410 }) +
        SC.map(function (s, i) {
          return I(cards[i], 20 + (i % 4) * 102, 64 + Math.floor(i / 4) * 78, '<div class="hd">d' + i + '</div><b>' + K.dyn('vdb-a-bf-d' + i + 'v', '–') + '</b>',
            { w: 90, h: 66, cls: 'card vdb-a-doc', tone: 'gray' });
        }).join('') +
        I('vdb-a-bf-hh', 450, 22, '上位 3 件のヒープ · k = 3', { cls: 'vdb-lbl' }) +
        slots.map(function (id, i) {
          return I(id, 450, 46 + i * 44, '<span class="vdb-c m">#' + (i + 1) + '</span>' + K.dyn(id + 'v', '·'), { w: 330, h: 36, cls: 'vdb-row vdb-a-slot', tone: 'gray' });
        }).join('') +
        [['ベクトル数 N', '12'], ['numbers per vector d', '768'], ['multiply-adds per query', '9,216'], ['bytes read per query', '36.9 KB']].map(function (t, i) {
          return I(tiles[i], 450 + (i % 2) * 170, 190 + Math.floor(i / 2) * 76, '<i>' + t[0] + '</i><b>' + K.dyn(tiles[i] + 'v', t[1]) + '</b>', { w: 160, h: 66, cls: 'vdb-tile', tone: 'gray' });
        }).join('') +
        I('vdb-a-bf-n', 20, 310, '–', { w: 410, cls: 'vdb-note' }) +
        moral(K, 'vdb-a-bf-moral', '総当たりは正確で単純：小さな集合と、答え合わせに最適'),
      steps: [
        { line: [0, 2], say: '課題：12 件の中からクエリに最も似た<b>3 件の文書</b>を探します。総当たりとは<b>すべてを採点する</b>ことです。', run: function (a) {
          paint(a, base);
        }, wait: 3200 },
        { line: [3, 4, 8, 9, 10, 11, 12], say: 'd0～d3 を内積で採点します。小さな<b>ヒープ</b>はこれまでの上位 3 件だけを保持し、最も弱いものが一番上で入れ替えを待ちます。', run: function (a) {
          paint(a, base);
          scores(a, 4); heap(a, H[0]);
          dimFrom(a, 0, 4);
        }, wait: 3600 },
        { line: [5, 13, 14], say: 'd4（0.90）と d6（0.74）はヒープ内の最弱を上回り、入れ替わります。d5 と d7 は 1 回の比較で捨てられます。', run: function (a) {
          paint(a, base);
          scores(a, 8); heap(a, H[1]);
          dimFrom(a, 0, 8);
          a.flash(slots[0]);
        }, wait: 3600 },
        { line: [6, 15, 17, 18], say: '走査を終えると d9（0.88）が入ります。すべてのベクトルが<b>ちょうど 1 回</b>採点されました。', run: function (a) {
          paint(a, base);
          scores(a, 12); heap(a, H[2]);
          dimFrom(a, 0, 12);
          a.flash(slots[1]);
        }, wait: 3400 },
        { line: [17, 18], say: '答えは<b>正確</b>です。本当の近傍を見逃すことはないので recall は <b>100%</b>。だから総当たりは、速いインデックスを試すときの答え合わせに使われます。', run: function (a) {
          paint(a, base);
          scores(a, 12); heap(a, H[2]);
          dimFrom(a, 0, 12);
          TOP.forEach(function (i) { K.tone(a, cards[i], 'green'); a.add(cards[i], 'glow'); });
          K.tone(a, slots, 'green');
        }, wait: 3600 },
        { line: [9, 13, 14], say: 'ヒープは常に <b>k 件</b>しか持たないので、数百万本のベクトルでもメモリはごくわずかです。本当のコストは<b>採点</b>にあります。', run: function (a) {
          paint(a, base + ' vdb-a-bf-n');
          scores(a, 12); heap(a, H[2]);
          TOP.forEach(function (i) { K.tone(a, cards[i], 'green'); });
          K.tone(a, slots, 'green');
          K.tone(a, 'vdb-a-bf-n', 'blue');
          a.text('vdb-a-bf-n', 'メモリ：<b>k = 3</b> 件。作業：ベクトル 1 本につき 1 回、<b>12 回の採点</b>。ヒープの先頭との比較は安価です。');
        }, wait: 3600 },
        { line: [20, 21, 22], say: '1 回の採点は <b>d 回の積和</b>です。12 本 × 768 個 = クエリあたり <b>9,216</b> 回。コンピューターにとっては何でもありません。', run: function (a) {
          paint(a, base + ' ' + tiles.join(' '));
          scores(a, 12); heap(a, H[2]);
          TOP.forEach(function (i) { K.tone(a, cards[i], 'green'); });
          K.tone(a, slots, 'green');
          K.tone(a, tiles, 'blue');
        }, wait: 3400 },
        { line: [23, 24], say: fmt('<b>{0}</b> 本のベクトルでは、同じ走査が<b>毎回の</b>クエリで <b>7 億 6,800 万</b>回の積和と <b>{1} GB</b> の読み込みになります。毎秒 100 クエリでは遅すぎます。', V.comma(BIG), GB.toFixed(2)), run: function (a) {
          paint(a, base + ' ' + tiles.join(' '));
          scores(a, 12); heap(a, H[2]);
          TOP.forEach(function (i) { K.tone(a, cards[i], 'green'); });
          K.tone(a, slots, 'green');
          K.tone(a, tiles, 'red');
          a.set(tiles[0] + 'v', V.comma(BIG));
          a.set(tiles[2] + 'v', V.comma(OPS_B));
          a.set(tiles[3] + 'v', GB.toFixed(2) + ' GB');
        }, wait: 3800 },
        { line: [0], say: '総当たりは小さなコレクションと<b>正解データ</b>には最適です。数百万本のベクトルには、作業の大半を省くインデックスが必要です。', run: function (a) {
          paint(a, base + ' ' + tiles.join(' ') + ' vdb-a-bf-moral');
          scores(a, 12); heap(a, H[2]);
          TOP.forEach(function (i) { K.tone(a, cards[i], 'green'); });
          K.tone(a, slots, 'green');
          K.tone(a, tiles, 'red');
          a.text(tiles[0] + 'v', V.comma(BIG));
          a.text(tiles[2] + 'v', V.comma(OPS_B));
          a.text(tiles[3] + 'v', GB.toFixed(2) + ' GB');
        }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'embeddings-as-points': {
      facts: [['埋め込み', 'テキストや画像などに対してモデルが出力する、固定長の数のリスト'],
        ['次元', '各ベクトルが持つ数の個数（384～3,072 が多い）。モデルで決まる'],
        ['セマンティック検索', 'ベクトルがクエリのベクトルに最も近い項目を探すこと'],
        ['ベクトルデータベース', 'ベクトルを ID やメタデータとともに保存し、最も近いものを速く探すストア']],
      pitfalls: ['<b>2 つの異なるモデル</b>で作ったベクトルを比べる：数が別々の空間にあり、距離に意味がない。',
        'とても長い文書を 1 本のベクトルにする：意味がぼやける。先にチャンクに分ける。',
        '完全一致を期待する：埋め込みでは「E-4012」と「E-4013」を区別できないことがある。'],
      uses: ['ユーザーが「返金」と入力すると「お金を返して」も見つけるヘルプデスク検索。',
        'レコメンド：商品説明のベクトルから「これに似た商品」を出す。',
        'LLM の回答のための検索（RAG）：最も近いチャンクを取ってきて、それをもとにモデルに答えさせる。'],
      interview: [{ q: '埋め込みとは何か、ひと言で言うと？', a: '意味の似た項目がそのベクトル空間で近くに集まるように、モデルが作るベクトルです。' },
        { q: '共通の言葉がなくても、セマンティック検索で結果が見つかるのはなぜですか？', a: '言葉ではなく意味空間での位置を比べるからです。言い換えは互いに近くに来ます。' }]
    },
    'distance-metrics': {
      facts: [['コサイン類似度', 'dot(a, b) / (|a| · |b|)：角度のみ、−1 から 1'],
        ['内積', 'Σ aᵢbᵢ：角度と長さの両方。大きいほど似ている'],
        ['L2 距離', 'まっすぐな距離 √Σ(aᵢ − bᵢ)²。小さいほど似ている'],
        ['正規化', 'ベクトルを自分の長さで割り、長さを 1 にすること'],
        ['恒等式', '単位ベクトルでは L2² = 2 − 2·cos、内積 = cos']],
      pitfalls: ['モデルがコサインで学習されたのに、正規化していないベクトルで L2 や内積を使う：長いベクトルが不当に勝つ。',
        'エンジンによって<b>距離</b>（小さいほど良い）を返すものと<b>類似度</b>（大きいほど良い）を返すものがあることを忘れる。',
        '文書は正規化したのにクエリはしていない（またはその逆）。'],
      uses: ['インデックスの指標は埋め込みモデルのドキュメントに合わせて選ぶ。',
        '書き込み時に 1 回正規化し、計算が最も安い内積を使う。',
        '長さに意味がある場合（一部のレコメンドでの人気度など）は、あえて正規化せずに内積を使う。'],
      interview: [{ q: 'コサイン、内積、L2 が同じ順位になるのはいつですか？', a: 'すべてのベクトルを長さ 1 に正規化したときです。そのとき内積はコサインに等しく、L2² = 2 − 2·cos です。' },
        { q: '内積が長い文書を有利にしがちなのはなぜですか？', a: 'ベクトルの長さを掛けるからです。内容とともに長さが増えるなら、角度が悪くても長い項目が高得点になります。' }]
    },
    'brute-force-knn': {
      facts: [['kNN', 'k 近傍：クエリに最も近い k 本のベクトル'],
        ['完全一致（フラット）検索', 'すべてのベクトルを採点する。定義上 recall は 100%'],
        ['コスト', 'クエリあたり N × d 回の積和と、N 本すべての読み込み'],
        ['サイズ k のヒープ', 'これまでの上位 k 件を保持し、挿入 1 回は O(log k)'],
        ['float32', '1 つの数が 4 バイトなので、100 万 × 768 のベクトルで ≈ 3.07 GB']],
      pitfalls: ['フラット走査で十分速い 20,000 本のベクトルに、複雑な ANN インデックスを作る。',
        '上位 k 件のために N 個のスコアをすべてソートする。ヒープ（または部分選択）の方が安い。',
        '比較用の正確な結果なしに ANN インデックスを評価する。'],
      uses: ['小さなコレクション、またはフィルターで絞った数千本の部分集合。',
        'ANN インデックスの recall を測るための正解データ。',
        '総当たりの行列積がとても速い GPU 上のバッチ処理。'],
      interview: [{ q: '1 クエリあたりの総当たり kNN の計算量は？', a: '全ベクトルの採点に O(N · d)、ヒープで上位 k 件を保つのに O(N log k) です。' },
        { q: 'ANN インデックスを入れた後も総当たりの経路を残すのはなぜですか？', a: '小さな集合やフィルター後の集合に正確な答えを出せ、recall を測る正解データにもなるからです。' }]
    }
  });
})();
