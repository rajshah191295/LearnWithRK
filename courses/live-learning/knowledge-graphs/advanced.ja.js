/* Graph ML & Knowledge Graphs track: Advanced lessons (level 'adv'); CSS: advanced.css + shared pieces in core.css.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (k.paint shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with tknowledgeg- (CSS: core.css).
 * All people, companies and figures are fictional examples; numbers are checked below and throw if they drift. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var r1 = function (v) { return Math.round(v * 10) / 10; };
  /* kit(prefix): stage pieces that remember their ids, so paint(a, 'n0 e01 ...') can show exactly
     the listed items (and draw exactly the listed wires) and hide the rest. Names are short; ids = prefix + name. */
  function kit(p) {
    var items = [], wires = [], k = {};
    var full = function (s) { return String(s).split(/\s+/).filter(Boolean).map(function (n) { return p + n; }); };
    k.f = full;
    k.node = function (n, x, y, label, o) {
      o = o || {}; items.push(p + n);
      return I(p + n, x, y, '<div class="tknowledgeg-nb"><span id="' + p + n + 'l">' + label + '</span><small id="' + p + n + 's">' +
        (o.sub || '') + '</small><em id="' + p + n + 'v"></em></div>',
        { cls: 'tknowledgeg-n ' + (o.tone || 'gray') + (o.cls ? ' ' + o.cls : '') + ' hidden' });
    };
    /* straight edge; o.dir adds an arrow that stops at the node's edge (ellipse rx × ry around the end point) */
    k.edge = function (n, x1, y1, x2, y2, o) {
      o = o || {}; wires.push(p + n);
      var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L;
      var rx = o.rx || 44, ry = o.ry || 22, t = 1 / Math.sqrt((ux / rx) * (ux / rx) + (uy / ry) * (uy / ry));
      var s = o.dir ? t : 0, e = o.dir ? t + 3 : 0;
      return wire(p + n, 'M ' + r1(x1 + ux * s) + ' ' + r1(y1 + uy * s) + ' L ' + r1(x2 - ux * e) + ' ' + r1(y2 - uy * e),
        { cls: 'tknowledgeg-e ' + (o.tone || 'gray') + (o.cls ? ' ' + o.cls : ''), marker: o.dir ? 'm-arrow' : 'none' });
    };
    k.path = function (n, d, o) {
      o = o || {}; wires.push(p + n);
      return wire(p + n, d, { cls: 'tknowledgeg-e ' + (o.tone || 'gray') + (o.cls ? ' ' + o.cls : ''), marker: o.dir ? 'm-arrow' : 'none' });
    };
    k.lab = function (n, x, y, text, tone) {
      items.push(p + n);
      return I(p + n, x, y, '<span class="tknowledgeg-elb" id="' + p + n + 't">' + text + '</span>', { cls: 'tknowledgeg-el ' + (tone || '') + ' hidden' });
    };
    k.box = function (n, x, y, w, html, o) {
      o = o || {}; items.push(p + n);
      return I(p + n, x, y, html, { w: w, h: o.h, cls: 'tknowledgeg-box ' + (o.tone || 'gray') + (o.cls ? ' ' + o.cls : '') + ' hidden' });
    };
    k.item = function (n, x, y, html, o) {
      o = o || {}; items.push(p + n);
      return I(p + n, x, y, html, { w: o.w, h: o.h, cls: (o.cls || '') + ' hidden' });
    };
    k.moral = function (n, text, y) { items.push(p + n); return I(p + n, 0, y || 400, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
    k.paint = function (a, shown) {
      var on = full(shown);
      var off = items.filter(function (id) { return on.indexOf(id) < 0; });
      var wOff = wires.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      if (wOff.length) a.rm(wOff, 'drawn');
      var iOn = on.filter(function (id) { return wires.indexOf(id) < 0; }), wOn = on.filter(function (id) { return wires.indexOf(id) >= 0; });
      if (iOn.length) a.show(iOn);
      if (wOn.length) a.draw(wOn);
    };
    k.tone = function (a, names, t) { var l = full(names); a.rm(l, TONES); if (t) a.add(l, t); };
    k.cls = function (a, names, c, on) { var l = full(names); if (on) a.add(l, c); else a.rm(l, c); };
    k.val = function (a, n, v) { a.text(p + n + 'v', v); };
    k.txt = function (a, n, v) { a.text(p + n, v); };
    return k;
  }
  var S = [];

  /* ======================= 7. Node embeddings from random walks ======================= */
  var NE_N = [['Aki', 50, 95], ['Ben', 165, 60], ['Cho', 60, 215], ['Dai', 175, 170], ['Eri', 265, 185], ['Fumi', 330, 85], ['Gen', 350, 255], ['Hana', 405, 165]];
  var NE_E = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [4, 5], [4, 6], [5, 6], [5, 7], [6, 7], [3, 4]];
  var NE_W = [[0, 1, 3, 2, 0], [6, 5, 7, 6, 4], [2, 3, 4, 5, 6], [1, 0, 2, 1, 3]];
  /* illustrative 2-D vectors after training */
  var NE_V = [[0.90, 0.15], [0.85, 0.40], [0.80, 0.05], [0.70, 0.60], [0.50, 0.80], [0.15, 0.85], [0.35, 0.95], [0.05, 0.65]];
  var neHas = function (u, v) { return NE_E.some(function (e) { return (e[0] === u && e[1] === v) || (e[0] === v && e[1] === u); }); };
  var neCo = function (u, v) {
    var c = 0;
    NE_W.forEach(function (w) { w.forEach(function (x, i) { for (var j = i + 1; j <= i + 2 && j < w.length; j++) if ((x === u && w[j] === v) || (x === v && w[j] === u)) c++; }); });
    return c;
  };
  var neCos = function (i, j) { var a = NE_V[i], b = NE_V[j]; return (a[0] * b[0] + a[1] * b[1]) / Math.sqrt(a[0] * a[0] + a[1] * a[1]) / Math.sqrt(b[0] * b[0] + b[1] * b[1]); };
  if (!NE_W.every(function (w) { return w.every(function (x, i) { return i === 0 || neHas(w[i - 1], x); }); }) ||
    neCo(0, 1) !== 3 || neCo(0, 6) !== 0 || neCos(0, 1).toFixed(2) !== '0.96' || neCos(0, 6).toFixed(2) !== '0.50') throw new Error('node-embeddings: data');
  var M = kit('tknowledgeg-ne-');
  var neNodes = NE_N.map(function (_, i) { return 'n' + i; }).join(' ');
  var neEdges = NE_E.map(function (e) { return 'e' + e[0] + e[1]; }).join(' ');
  var nePts = NE_N.map(function (_, i) { return 'p' + i; }).join(' ');
  var NE_BASE = 'cap ' + neNodes + ' ' + neEdges;
  var neX = function (v) { return 480 + v[0] * 280; }, neY = function (v) { return 300 - v[1] * 240; };
  var neWalk = function (k) {
    return '<span class="tknowledgeg-wk">' + NE_W[k].map(function (i) { return '<i class="' + (i < 4 ? 'blue' : 'green') + '">' + NE_N[i][0] + '</i>'; }).join('') + '</span>';
  };
  var neTone = function (a) {
    NE_N.forEach(function (_, i) { M.tone(a, 'n' + i, i < 4 ? 'blue' : 'green'); M.tone(a, 'p' + i, i < 4 ? 'blue' : 'green'); });
    M.cls(a, neNodes + ' ' + nePts, 'hot', false); M.tone(a, neEdges, 'gray'); M.tone(a, 'e34', 'amber');
  };
  var neNote = function (a, tone, html) { M.tone(a, 'nt', tone); a.text('tknowledgeg-ne-ntt', html); };

  S.push({
    level: 'adv', id: 'node-embeddings', title: 'ランダムウォークによるノード埋め込み', pillar: '埋め込み', file: 'deepwalk.py',
    tag: '各ノードを<b>ベクトル</b>に変えて、機械学習で使えるようにします。ランダムウォークを「文」として扱い、一緒に現れるノードほど<b>似たベクトル</b>になります。',
    code: [
      '# Kumo Logistics chat graph · DeepWalk-style embeddings',
      'import random',
      'G = {"Aki": ["Ben", "Cho"], "Ben": ["Aki", "Cho", "Dai"],',
      '     "Cho": ["Aki", "Ben", "Dai"], "Dai": ["Ben", "Cho", "Eri"],',
      '     "Eri": ["Dai", "Fumi", "Gen"]}   # ... 8 people, 11 edges',
      'def walk(start, length=5):',
      '    path = [start]',
      '    while len(path) < length:',
      '        path.append(random.choice(G[path[-1]]))',
      '    return path',
      'walks = [walk(n) for n in G for _ in range(10)]   # "sentences"',
      'from collections import Counter',
      'pairs = Counter()',
      'for w in walks:                      # window = 2',
      '    for i, u in enumerate(w):',
      '        for v in w[i + 1:i + 3]: pairs[frozenset((u, v))] += 1',
      '# skip-gram (word2vec) turns shared context into vectors:',
      '# from gensim.models import Word2Vec',
      '# vec = Word2Vec(walks, vector_size=64, window=2, sg=1, min_count=1).wv',
      'import math',
      'def cos(a, b):',
      '    dot = sum(x * y for x, y in zip(a, b))',
      '    return dot / (math.hypot(*a) * math.hypot(*b))',
      'vec = {"Aki": (0.90, 0.15), "Ben": (0.85, 0.40), "Gen": (0.35, 0.95)}',
      'print(round(cos(vec["Aki"], vec["Ben"]), 2))   # 0.96',
      'print(round(cos(vec["Aki"], vec["Gen"]), 2))   # 0.5'
    ].join('\n'),
    html: svg(NE_E.map(function (e) { var A = NE_N[e[0]], B = NE_N[e[1]]; return M.edge('e' + e[0] + e[1], A[1], A[2], B[1], B[2], { tone: 'gray' }); }).join('') +
      M.path('ax', 'M 470 304 L 770 304 M 470 304 L 470 48', { tone: 'gray' }) +
      M.path('r0', 'M 470 304 L ' + neX(NE_V[0]) + ' ' + neY(NE_V[0]), { tone: 'blue', dir: true }) +
      M.path('r1', 'M 470 304 L ' + neX(NE_V[1]) + ' ' + neY(NE_V[1]), { tone: 'blue', dir: true }) +
      M.path('r6', 'M 470 304 L ' + neX(NE_V[6]) + ' ' + neY(NE_V[6]), { tone: 'green', dir: true })) +
      M.item('cap', 20, 14, '誰と誰がチャットするか · 2つのチーム、1本の<b>橋</b>', { cls: 'label' }) +
      NE_N.map(function (n, i) { return M.node('n' + i, n[1], n[2], n[0], { tone: i < 4 ? 'blue' : 'green' }); }).join('') +
      M.box('wk', 20, 292, 430, '<div class="hd">ランダムウォーク</div>' + NE_W.map(function (_, k) { return '<div id="tknowledgeg-ne-w' + k + '">' + neWalk(k) + '</div>'; }).join(''), { tone: 'purple' }) +
      M.item('pl', 470, 14, '埋め込み空間（2次元・説明用）', { cls: 'label' }) +
      NE_N.map(function (n, i) { return M.item('p' + i, neX(NE_V[i]) - 5, neY(NE_V[i]) - 5, '<i></i><span>' + n[0] + '</span>', { cls: 'tknowledgeg-pt ' + (i < 4 ? 'blue' : 'green') }); }).join('') +
      M.box('cs', 470, 318, 310, '<div class="field"><i>cos(Aki, Ben)</i><b>0.96</b></div><div class="field"><i>cos(Aki, Gen)</i><b>0.50</b></div>', { tone: 'amber' }) +
      M.box('nt', 470, 318, 310, '<span id="tknowledgeg-ne-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      M.moral('mo', '近所を共有するノードは、同じ向きのベクトルになる'),
    steps: [
      { line: [0, 2, 3, 4], say: '2つのチームの8人が、1本の<b>橋</b>となるエッジ（Dai–Eri）でつながっています。モデルはグラフをそのまま読めないため、ノードごとに数値が必要です。', run: function (a) {
        M.paint(a, NE_BASE); neTone(a);
      }, wait: 3600 },
      { line: [5, 6, 7, 8, 9], say: '<b>ランダムウォーク</b>はあるノードから始まり、ランダムな隣接ノードへ何度も移動します。ウォーク1: Aki → Ben → Dai → Cho → Aki。', run: function (a) {
        M.paint(a, NE_BASE + ' wk'); neTone(a);
        [0, 1, 2, 3].forEach(function (k) { if (k > 0) a.add('tknowledgeg-ne-w' + k, 'dim'); else a.rm('tknowledgeg-ne-w' + k, 'dim'); });
        M.tone(a, 'e01 e13 e23 e02', 'amber'); M.cls(a, 'n0', 'hot', true);
      }, wait: 3800 },
      { line: [10], say: 'すべてのノードから多くのウォークを作ります。ウォークはノード名の並びで、単語の並びである<b>文</b>と同じです。ウォークが橋を渡ることはまれです。', run: function (a) {
        M.paint(a, NE_BASE + ' wk'); neTone(a); a.rm('tknowledgeg-ne-w0 tknowledgeg-ne-w1 tknowledgeg-ne-w2 tknowledgeg-ne-w3', 'dim');
      }, wait: 3600 },
      { line: [11, 12, 13, 14, 15], say: '2歩以内で<b>近くに現れる</b>ノードの組を数えます。このウォークでは Aki と Ben は<b>3回</b>一緒に現れ、Aki と Gen は一度もありません。', run: function (a) {
        M.paint(a, NE_BASE + ' wk nt'); neTone(a); a.rm('tknowledgeg-ne-w0 tknowledgeg-ne-w1 tknowledgeg-ne-w2 tknowledgeg-ne-w3', 'dim');
        M.tone(a, 'n0 n1', 'amber');
        neNote(a, 'amber', 'コンテキスト窓 = 2: 各ノードはウォーク内の次の2ノードを「見ます」。この共起がモデルの学習する信号です。');
      }, wait: 4000 },
      { line: [16, 17, 18], say: 'word2vec の手法である<b>スキップグラム</b>は、文脈を共有するノード同士のスコアが高くなるように、ノードごとに1本のベクトルを学習します。実際の埋め込みは64個以上の数値ですが、ここでは2個で描きます。', run: function (a) {
        M.paint(a, NE_BASE + ' wk pl ax'); neTone(a);
      }, wait: 4000 },
      { line: [18], say: '学習後、各チームはそれぞれ<b>クラスター</b>を作ります。橋である Dai と Eri は2つのグループの間に位置します。', run: function (a) {
        M.paint(a, NE_BASE + ' wk pl ax ' + nePts); neTone(a); M.tone(a, 'p3 p4', 'amber');
      }, wait: 3600 },
      { line: [19, 20, 21, 22, 23, 24, 25], say: '<b>コサイン類似度</b>は向きを比べます。Aki と Ben は<b>0.96</b>、Aki と Gen は<b>0.50</b>しかありません。グラフで近ければ、ベクトル空間でも近くなります。', run: function (a) {
        M.paint(a, NE_BASE + ' pl ax cs r0 r1 r6 ' + nePts); neTone(a); M.cls(a, 'p0 p1 p6', 'hot', true);
      }, wait: 4000 },
      { line: [23], say: 'ベクトルは<b>特徴量</b>になります。推薦のための近傍検索や、分類器への入力です。ただし新しいノードは、再学習するまでベクトルを持ちません。', run: function (a) {
        M.paint(a, NE_BASE + ' pl ax nt ' + nePts); neTone(a);
        neNote(a, 'purple', 'DeepWalk と node2vec は<b>トランスダクティブ</b>です。学習時に存在したノードしか埋め込めず、ノードの属性も無視します。GNN（次のレッスン）はその両方を解決します。');
      }, wait: 4200 },
      { line: [0], say: 'ウォーク、共起、ベクトル: グラフ構造を数値に変えました。', run: function (a) {
        M.paint(a, NE_BASE + ' pl ax mo ' + nePts); neTone(a);
      }, wait: 3600 }
    ]
  });

  /* ======================= 8. GNN message passing ======================= */
  var MP_N = [['Mule', 80, 180], ['Pia', 220, 95], ['Quin', 220, 285], ['Ryo', 360, 145], ['Sato', 460, 255]];
  var MP_E = [[0, 1], [0, 2], [1, 2], [1, 3], [3, 4]];
  var mpNb = MP_N.map(function (_, i) { var r = []; MP_E.forEach(function (e) { if (e[0] === i) r.push(e[1]); if (e[1] === i) r.push(e[0]); }); return r; });
  var mpLayer = function (h) { return h.map(function (v, i) { var m = mpNb[i].reduce(function (s, u) { return s + h[u]; }, 0) / mpNb[i].length; return 0.5 * v + 0.5 * m; }); };
  var MP_H = [[1, 0, 0, 0, 0]];
  for (var mk = 0; mk < 10; mk++) MP_H.push(mpLayer(MP_H[mk]));
  var mf = function (v) { return v.toFixed(2); };
  if (MP_H[1].map(mf).join() !== '0.50,0.17,0.25,0.00,0.00' || MP_H[2].map(mf).join() !== '0.35,0.21,0.29,0.04,0.00' ||
    MP_H[10].map(mf).join() !== '0.22,0.21,0.22,0.17,0.15') throw new Error('message-passing: data');
  var N = kit('tknowledgeg-mp-');
  var mpNodes = MP_N.map(function (_, i) { return 'n' + i; }).join(' ');
  var mpEdges = MP_E.map(function (e) { return 'e' + e[0] + e[1]; }).join(' ');
  var MP_BASE = 'cap ' + mpNodes + ' ' + mpEdges;
  var mpTable = function () {
    return '<div class="hd">層ごとの値</div><table class="tknowledgeg-tb"><tr><th>ノード</th><th class="r">h⁰</th><th class="r">h¹</th><th class="r">h²</th></tr>' +
      MP_N.map(function (n, i) { return '<tr id="tknowledgeg-mp-r' + i + '"><td>' + n[0] + '</td>' + [0, 1, 2].map(function (k) { return '<td class="r" id="tknowledgeg-mp-c' + i + k + '">–</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  };
  /* show columns 0..upto; badge = values of layer L (or of MP_H[L] when L is a number) */
  var mpState = function (a, upto, L) {
    MP_N.forEach(function (_, i) {
      [0, 1, 2].forEach(function (k) { a.text('tknowledgeg-mp-c' + i + k, k <= upto ? mf(MP_H[k][i]) : '–'); });
      N.val(a, 'n' + i, mf(MP_H[L][i]));
      var v = MP_H[L][i];
      N.tone(a, 'n' + i, v >= 0.3 ? 'red' : v > 0.001 ? 'amber' : 'gray');
      a.rm('tknowledgeg-mp-r' + i, 'on');
    });
    N.cls(a, mpNodes, 'hot', false); N.tone(a, mpEdges, 'gray');
  };
  var mpNote = function (a, tone, html) { N.tone(a, 'nt', tone); a.text('tknowledgeg-mp-ntt', html); };

  S.push({
    level: 'adv', id: 'message-passing', title: 'GNN のメッセージパッシング', pillar: 'グラフニューラルネットワーク', file: 'message_passing.py',
    tag: 'グラフニューラルネットワークは、各ノードを<b>隣接ノード</b>から層ごとに更新します。k 層の後、ノードは<b>k ホップ</b>先までのすべてから情報を受け取っています。',
    code: [
      '# PayNami accounts · one feature per node: 1.0 = confirmed mule',
      'G = {"Mule": ["Pia", "Quin"], "Pia": ["Mule", "Quin", "Ryo"],',
      '     "Quin": ["Mule", "Pia"], "Ryo": ["Pia", "Sato"], "Sato": ["Ryo"]}',
      'h = {"Mule": 1.0, "Pia": 0.0, "Quin": 0.0, "Ryo": 0.0, "Sato": 0.0}',
      'def layer(h):',
      '    out = {}',
      '    for v, nbrs in G.items():',
      '        msg = sum(h[u] for u in nbrs) / len(nbrs)   # aggregate: mean',
      '        out[v] = 0.5 * h[v] + 0.5 * msg              # update',
      '    return out',
      'h1 = layer(h)    # Mule 0.5, Pia 0.17, Quin 0.25, Ryo 0.0',
      'h2 = layer(h1)   # Ryo 0.04: two hops away now',
      '# a real GNN layer learns the weights and uses vectors:',
      '#   h_v = relu(W_self @ h_v + W_nbr @ mean(h_u for u in N(v)))',
      'for _ in range(8): h2 = layer(h2)   # 10 layers: all 0.15-0.22'
    ].join('\n'),
    html: svg(MP_E.map(function (e) { var A = MP_N[e[0]], B = MP_N[e[1]]; return N.edge('e' + e[0] + e[1], A[1], A[2], B[1], B[2], { tone: 'gray' }); }).join('')) +
      N.item('cap', 20, 14, 'PayNami · 互いに送金したアカウント', { cls: 'label' }) +
      MP_N.map(function (n, i) { return N.node('n' + i, n[1], n[2], n[0], { tone: 'gray' }); }).join('') +
      N.item('rg1', -105, -5, '<i>1ホップ</i>', { w: 370, h: 370, cls: 'tknowledgeg-ring' }) +
      N.item('rg2', -230, -130, '<i>2ホップ</i>', { w: 620, h: 620, cls: 'tknowledgeg-ring' }) +
      N.box('tb', 520, 14, 265, mpTable(), { tone: 'blue' }) +
      N.box('fm', 20, 330, 470, '<div class="tknowledgeg-mono" id="tknowledgeg-mp-fmt">h¹ = 0.5 × h⁰ + 0.5 × mean(隣接ノードの h⁰)</div>', { tone: 'purple' }) +
      N.box('nt', 520, 220, 265, '<span id="tknowledgeg-mp-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      N.moral('mo', '1層はうわさの1ホップ: 層は少なく使う'),
    steps: [
      { line: [0, 1, 2, 3], say: 'PayNami の5つのアカウントと、誰が誰に送金したか。ノードごとに特徴量は1つ: 確認済みのマネーミュールは<b>1.0</b>、それ以外は0.0です。', run: function (a) {
        N.paint(a, MP_BASE + ' tb'); mpState(a, 0, 0);
      }, wait: 3600 },
      { line: [6, 7], say: '<b>メッセージパッシング</b>: 各ノードは隣接ノードの値を集めます。Pia は Mule、Quin、Ryo から受け取ります。', run: function (a) {
        N.paint(a, MP_BASE + ' tb'); mpState(a, 0, 0); N.tone(a, 'e01 e12 e13', 'amber'); N.cls(a, 'n1', 'hot', true);
        a.send('tknowledgeg-mp-n0', 'tknowledgeg-mp-n1', '1.0'); a.send('tknowledgeg-mp-n2', 'tknowledgeg-mp-n1', '0.0'); a.send('tknowledgeg-mp-n3', 'tknowledgeg-mp-n1', '0.0');
      }, wait: 3600 },
      { line: [7], say: '順序に依存しない関数（平均など）でメッセージを<b>集約</b>します。Pia は (1.0 + 0.0 + 0.0) ÷ 3 = <b>0.33</b> になります。', run: function (a) {
        N.paint(a, MP_BASE + ' tb fm'); mpState(a, 0, 0); N.tone(a, 'e01 e12 e13', 'amber'); N.cls(a, 'n1', 'hot', true);
        a.text('tknowledgeg-mp-fmt', 'mean(Pia の隣接ノード) = (1.0 + 0.0 + 0.0) ÷ 3 = 0.33');
      }, wait: 3800 },
      { line: [8, 9, 10], say: '<b>更新</b>: ノード自身の値とメッセージを半分ずつ混ぜます。第1層の後、Pia は 0.17、Quin は 0.25、Mule は 0.50 に下がります。', run: function (a) {
        N.paint(a, MP_BASE + ' tb fm'); mpState(a, 1, 1);
        a.text('tknowledgeg-mp-fmt', 'h¹ = 0.5 × h⁰ + 0.5 × mean(隣接ノードの h⁰)');
      }, wait: 3800 },
      { line: [11], say: '第2層は新しい値で同じ処理を繰り返します。Mule から<b>2ホップ</b>離れた Ryo にも、小さな信号 0.04 が届きました。', run: function (a) {
        N.paint(a, MP_BASE + ' tb fm'); mpState(a, 2, 2); N.tone(a, 'e01 e13', 'amber'); N.cls(a, 'n3', 'hot', true);
        a.text('tknowledgeg-mp-fmt', 'h² = 0.5 × h¹ + 0.5 × mean(隣接ノードの h¹)');
      }, wait: 3600 },
      { line: [10, 11], say: 'Sato はまだ 0.00 です。<b>3ホップ</b>離れているからです。k 層ではノードは k ホップ以内しか見えません。これが<b>受容野</b>です。', run: function (a) {
        N.paint(a, MP_BASE + ' tb rg1 rg2'); mpState(a, 2, 2);
      }, wait: 3800 },
      { line: [12, 13], say: '実際の GNN は<b>ベクトル</b>、<b>学習される</b>重み行列、非線形関数を使います。同じ重みをすべてのノードで共有するので、学習時に見なかったノードにも使えます。', run: function (a) {
        N.paint(a, MP_BASE + ' tb fm nt'); mpState(a, 2, 2);
        a.text('tknowledgeg-mp-fmt', 'h_v = relu(W_self · h_v + W_nbr · mean(h_u))');
        mpNote(a, 'purple', 'GCN、GraphSAGE、GAT の主な違いは集約の方法です。次数による重み付け、隣接ノードのサンプリング、アテンションの重みです。');
      }, wait: 4400 },
      { line: [14], say: '層が多すぎるとすべてがぼやけます。10層後の値は 0.22、0.21、0.22、0.17、0.15 で、ミュールが目立たなくなります。これが<b>過平滑化</b>です。', run: function (a) {
        N.paint(a, MP_BASE + ' tb nt'); mpState(a, 2, 10);
        mpNote(a, 'red', '多くの GNN は<b>2〜3層</b>です。遠くまで届かせたいときは、層を重ねる代わりにスキップ接続や PageRank などの特徴量を加えます。');
      }, wait: 4400 },
      { line: [0], say: '集める、集約する、更新する: このループがすべてのグラフニューラルネットワークの中心です。', run: function (a) {
        N.paint(a, MP_BASE + ' tb mo'); mpState(a, 2, 2);
      }, wait: 3600 }
    ]
  });

  /* ======================= 9. Link prediction ======================= */
  var LP_N = [['Ann', 70, 90], ['Bo', 70, 300], ['Cy', 200, 250], ['Di', 330, 90], ['Ed', 440, 250], ['Flo', 330, 340]];
  var LP_TR = [[0, 1], [1, 2], [0, 3], [2, 3], [3, 4], [2, 5], [4, 5], [0, 2]];
  var LP_TE = [[1, 3], [2, 4]];
  var lpNb = LP_N.map(function (_, i) { var r = []; LP_TR.forEach(function (e) { if (e[0] === i) r.push(e[1]); if (e[1] === i) r.push(e[0]); }); return r; });
  var lpIsTr = function (u, v) { return LP_TR.some(function (e) { return (e[0] === u && e[1] === v) || (e[0] === v && e[1] === u); }); };
  var LP_C = [];
  LP_N.forEach(function (_, u) {
    LP_N.forEach(function (_, v) {
      if (u >= v || lpIsTr(u, v)) return;
      var cn = lpNb[u].filter(function (z) { return lpNb[v].indexOf(z) >= 0; });
      var un = lpNb[u].concat(lpNb[v].filter(function (z) { return lpNb[u].indexOf(z) < 0; }));
      LP_C.push({ u: u, v: v, cn: cn, j: cn.length / un.length, hit: LP_TE.some(function (e) { return e[0] === u && e[1] === v; }) });
    });
  });
  LP_C.sort(function (p, q) { return q.cn.length - p.cn.length || q.j - p.j; });
  var LP_HITS3 = LP_C.slice(0, 3).filter(function (c) { return c.hit; }).length, LP_HITS2 = LP_C.slice(0, 2).filter(function (c) { return c.hit; }).length;
  var lpName = function (c) { return LP_N[c.u][0] + '–' + LP_N[c.v][0]; };
  if (LP_C.length !== 7 || LP_C.slice(0, 3).map(lpName).join() !== 'Bo–Di,Di–Flo,Cy–Ed' || LP_HITS3 !== 2 || LP_HITS2 !== 1 ||
    LP_C[0].cn.join() !== '0,2' || LP_C[0].j.toFixed(2) !== '0.67' || LP_C[2].j.toFixed(2) !== '0.50') throw new Error('link-prediction: data');
  var L = kit('tknowledgeg-lp-');
  var lpNodes = LP_N.map(function (_, i) { return 'n' + i; }).join(' ');
  var lpTr = LP_TR.map(function (e) { return 'e' + e[0] + e[1]; }).join(' ');
  var lpTe = LP_TE.map(function (e) { return 't' + e[0] + e[1]; }).join(' ');
  var LP_BASE = 'cap ' + lpNodes + ' ' + lpTr;
  var lpTable = function () {
    return '<div class="hd">候補ペアのランキング</div><table class="tknowledgeg-tb"><tr><th>ペア</th><th class="r">共通</th><th class="r">Jaccard</th><th class="r">隠した?</th></tr>' +
      LP_C.map(function (c, k) {
        return '<tr id="tknowledgeg-lp-r' + k + '"><td>' + lpName(c) + '</td><td class="r">' + c.cn.length + '</td><td class="r">' + c.j.toFixed(2) + '</td><td class="r" id="tknowledgeg-lp-h' + k + '"></td></tr>';
      }).join('') + '</table>';
  };
  /* top: rows marked as predictions (0 = none); reveal: show the hidden-edge column */
  var lpRows = function (a, top, reveal) {
    LP_C.forEach(function (c, k) {
      var id = 'tknowledgeg-lp-r' + k;
      a.rm(id, 'ok bad on dim');
      if (top && k < top) a.add(id, reveal ? (c.hit ? 'ok' : 'bad') : 'on');
      else if (top) a.add(id, 'dim');
      a.text('tknowledgeg-lp-h' + k, reveal ? (c.hit ? 'はい' : '–') : '');
    });
  };
  var lpTone = function (a) { L.tone(a, lpNodes, 'blue'); L.cls(a, lpNodes, 'hot', false); L.tone(a, lpTr, 'gray'); L.tone(a, lpTe, 'red'); L.cls(a, lpTe, 'faint', false); L.cls(a, lpTe, 'dash', true); };
  var lpNote = function (a, tone, html) { L.tone(a, 'nt', tone); a.text('tknowledgeg-lp-ntt', html); };

  S.push({
    level: 'adv', id: 'link-prediction', title: 'リンク予測と公正な評価', pillar: 'リンク予測', file: 'link_pred.py',
    tag: '<b>欠けている</b>エッジや次に現れるエッジを予測します。候補ペアにスコアを付けて順位を付け、モデルが<b>一度も見ていない</b>エッジだけで評価します。',
    code: [
      '# Tomo app friendships · predict who connects next',
      'from itertools import combinations',
      'E = {("Ann","Bo"), ("Bo","Cy"), ("Ann","Di"), ("Cy","Di"), ("Di","Ed"),',
      '     ("Cy","Flo"), ("Ed","Flo"), ("Ann","Cy"), ("Bo","Di"), ("Cy","Ed")}',
      'test = {("Bo","Di"), ("Cy","Ed")}          # hidden from the model',
      'train = E - test',
      'nb = {}',
      'for u, v in train: nb.setdefault(u, set()).add(v); nb.setdefault(v, set()).add(u)',
      'people = sorted(nb)',
      'cands = [p for p in combinations(people, 2)',
      '         if p not in train and p[::-1] not in train]   # 7 pairs',
      'def score(u, v):',
      '    cn = len(nb[u] & nb[v])                 # common neighbours',
      '    return cn, cn / len(nb[u] | nb[v])      # tie-break: Jaccard',
      'ranked = sorted(cands, key=lambda p: score(*p), reverse=True)',
      'top = ranked[:3]                          # Bo-Di, Di-Flo, Cy-Ed',
      'hits = sum(p in test for p in top)',
      'print(hits / 3, hits / len(test))         # precision@3 0.67, recall@3 1.0'
    ].join('\n'),
    html: svg(LP_TR.map(function (e) { var A = LP_N[e[0]], B = LP_N[e[1]]; return L.edge('e' + e[0] + e[1], A[1], A[2], B[1], B[2], { tone: 'gray' }); }).join('') +
      LP_TE.map(function (e) { var A = LP_N[e[0]], B = LP_N[e[1]]; return L.edge('t' + e[0] + e[1], A[1], A[2], B[1], B[2], { tone: 'red' }); }).join('') +
      L.edge('df', LP_N[3][1], LP_N[3][2], LP_N[5][1], LP_N[5][2], { tone: 'amber', cls: 'dash' })) +
      L.item('cap', 20, 14, 'Tomo アプリ · 誰と誰が友達か', { cls: 'label' }) +
      LP_N.map(function (n, i) { return L.node('n' + i, n[1], n[2], n[0], { tone: 'blue' }); }).join('') +
      L.box('tb', 500, 14, 285, lpTable(), { tone: 'blue' }) +
      L.box('mt', 500, 238, 285, '<div class="field"><i>precision@2</i><b>1 / 2 = 0.50</b></div><div class="field"><i>precision@3</i><b>2 / 3 = 0.67</b></div>' +
        '<div class="field"><i>recall@3</i><b>2 / 2 = 1.00</b></div>', { tone: 'green' }) +
      L.box('nt', 500, 238, 285, '<span id="tknowledgeg-lp-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      L.moral('mo', '本物のエッジを隠して当て直し、モデルに答えを見せない'),
    steps: [
      { line: [0, 2, 3], say: 'Tomo アプリの6人のユーザーと<b>10の友達関係</b>。プロダクトチームは「知り合いかも」機能を作りたいと考えています。つながりそうなペアはどれでしょうか。', run: function (a) {
        L.paint(a, LP_BASE + ' ' + lpTe); lpTone(a); L.tone(a, lpTe, 'gray'); L.cls(a, lpTe, 'dash', false);
      }, wait: 3600 },
      { line: [4, 5], say: '公正に評価するため、何よりも先に本物のエッジを2本（Bo–Di と Cy–Ed）<b>隠します</b>。モデルは残りの8本で学び、隠したエッジが試験問題になります。', run: function (a) {
        L.paint(a, LP_BASE + ' ' + lpTe); lpTone(a); L.cls(a, lpTe, 'faint', true);
      }, wait: 3800 },
      { line: [6, 7, 8, 9, 10], say: '6人だとペアは15通りです。学習用グラフではすでに8組が友達なので、スコアを付ける<b>候補ペアは7組</b>です。', run: function (a) {
        L.paint(a, LP_BASE); lpTone(a);
      }, wait: 3400 },
      { line: [11, 12], say: '単純なスコア: <b>共通の隣接ノード</b>。Bo と Di には Ann と Cy という共通の友達が2人います。友達の友達は友達になりやすいのです。', run: function (a) {
        L.paint(a, LP_BASE); lpTone(a); L.tone(a, 'n1 n3', 'amber'); L.tone(a, 'n0 n2', 'green'); L.cls(a, 'n0 n2', 'hot', true);
        L.tone(a, 'e01 e03 e12 e23', 'green');
      }, wait: 3800 },
      { line: [13, 14], say: '7組すべてにスコアを付けて順位を付けます。共通の隣接ノード数が同じ場合は、<b>Jaccard</b>（共通の友達 ÷ 2人の友達全体）で決めます。', run: function (a) {
        L.paint(a, LP_BASE + ' tb'); lpTone(a); lpRows(a, 0, false);
      }, wait: 3800 },
      { line: [15], say: '<b>上位3組</b>を予測とします: Bo–Di、Di–Flo、Cy–Ed。', run: function (a) {
        L.paint(a, LP_BASE + ' tb df'); lpTone(a); lpRows(a, 3, false);
        L.tone(a, 'df', 'amber');
      }, wait: 3200 },
      { line: [16, 17], say: '試験を開けます。隠したエッジは Bo–Di と Cy–Ed でした。3回の予測で2回的中: <b>precision@3 = 0.67</b>。隠したエッジは両方見つかったので <b>recall@3 = 1.0</b> です。', run: function (a) {
        L.paint(a, LP_BASE + ' tb mt df ' + lpTe); lpTone(a); lpRows(a, 3, true); L.tone(a, lpTe, 'green');
      }, wait: 4400 },
      { line: [4, 5], say: 'よくある失敗は<b>リーク</b>です。テスト用エッジを含む全体のグラフで特徴量や埋め込みを作ると、モデルは答えを見てしまい、オフラインのスコアが実際よりずっと良く見えます。', run: function (a) {
        L.paint(a, LP_BASE + ' tb nt ' + lpTe); lpTone(a); lpRows(a, 3, true);
        lpNote(a, 'red', '実際のプロダクトでは<b>時間</b>で分けます。ある日付より前のエッジで学び、後のエッジで評価します。負例のペアも公平にサンプリングします。');
      }, wait: 4600 },
      { line: [0], say: '共通の隣接ノードは強力なベースラインです。GNN モデルは、同じ公正な分割でこれを上回る必要があります。', run: function (a) {
        L.paint(a, LP_BASE + ' tb mt mo ' + lpTe); lpTone(a); lpRows(a, 3, true); L.tone(a, lpTe, 'green');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'node-embeddings': {
      facts: [
        ['ノード埋め込み', 'ノードごとのベクトル。似たノードは似たベクトルになる'],
        ['ランダムウォーク', 'ランダムな隣接ノードへの移動を繰り返してできる経路'],
        ['DeepWalk', '一様なランダムウォーク + スキップグラム（word2vec）'],
        ['node2vec', '偏りのあるウォーク（パラメータ p, q）で、近くの探索と広い探索を混ぜる'],
        ['コサイン類似度', '内積 ÷ 長さ。1 = 同じ向き、0 = 無関係'],
        ['トランスダクティブ', '学習時に存在したノードだけがベクトルを持つ']
      ],
      pitfalls: [
        '再学習せずに新しいノードのベクトルを期待すること（DeepWalk と node2vec ではできません）。',
        '別々の学習で得たベクトル同士を比べること。軸がそろっていません。',
        'ウォークが少なすぎる・短すぎるため、まれなノードのベクトルがノイズだらけになること。'
      ],
      uses: [
        '近傍による推薦: 似た商品、人、文書。',
        '解約予測や不正検知などの分類器の特徴量。',
        'ノードをコミュニティにクラスタリングし、大きなグラフを2次元に描くこと。'
      ],
      interview: [
        { q: 'DeepWalk はどのようにグラフをベクトルに変えますか?', a: '短いランダムウォークを多数実行し、各ウォークをノード ID の文として扱い、ウォーク内で近くに現れるノードが似たベクトルになるようにスキップグラムを学習します。' },
        { q: 'ウォークに基づく埋め込みの主な限界は何ですか?', a: 'トランスダクティブで、ノードの属性を無視することです。新しいノードは再学習するまでベクトルがなく、特徴が似ていても近所を共有しない2つのノードは離れたままです。GNN は両方に対応します。' }
      ]
    },
    'message-passing': {
      facts: [
        ['メッセージパッシング', '各層で隣接ノードの状態を集め、集約し、ノードを更新する'],
        ['集約', '和、平均、最大などの順序に依存しない関数（またはアテンションの重み）'],
        ['受容野', 'k 層あれば、ノードは k ホップ先までの情報を使える'],
        ['インダクティブ', '重みを共有するので、見たことのないノードやグラフにもスコアを付けられる'],
        ['GCN / GraphSAGE / GAT', '次数で重み付けした平均 / 隣接ノードのサンプリング / 学習されるアテンション'],
        ['過平滑化', '層が多いと、すべてのノードの状態が似てくること']
      ],
      pitfalls: [
        '遠くのノードに届かせるために層を重ね、過平滑化と学習の遅さを招くこと。',
        '次数が非常に大きいハブノードでメモリがあふれること。隣接ノードをサンプリングします。',
        'ラベルのリーク: ノード自身のラベルが、隣接ノードのメッセージを通じて自分に戻ってくること。'
      ],
      uses: [
        '決済グラフでの不正やマネーミュールの検知。',
        '分子の性質予測。原子がノード、結合がエッジになります。',
        'ユーザーと商品のグラフでの推薦（例: GraphSAGE 型のモデル）。'
      ],
      interview: [
        { q: '集約関数はなぜ順序に依存してはいけないのですか?', a: 'ノードの隣接ノードには自然な順序がありません。和・平均・最大はどの順序でも同じ結果になるので、エッジの保存順に出力が左右されません。' },
        { q: '過平滑化とは何で、どう抑えますか?', a: '平均を繰り返すとすべてのノードの状態が収束し、ノードを区別できなくなります。層を少なくする（2〜3層）、スキップ接続や残差接続、正規化を使う、深さの代わりに全体の特徴量を加える、といった方法があります。' }
      ]
    },
    'link-prediction': {
      facts: [
        ['リンク予測', '欠けている、または将来のエッジについてノードのペアにスコアを付けること'],
        ['共通の隣接ノード', '共有する隣接ノードの数。強くて単純なベースライン'],
        ['Jaccard', '共有する隣接ノード ÷ ペアの隣接ノード全体'],
        ['Adamic–Adar', '共通の隣接ノードと同様だが、まれな共通ノードほど重く数える'],
        ['Precision@k / recall@k', '上位 k 件中の的中数 / 隠したエッジのうち上位 k 件で見つかった割合'],
        ['時間による分割', 'ある日付より前のエッジで学習し、後のエッジで評価する']
      ],
      pitfalls: [
        '特徴量や埋め込みを計算するときにテスト用エッジをグラフに残したままにすること（リーク）。',
        '簡単すぎる「負例」ペアをサンプリングして、モデルを実力以上に良く見せること。',
        'ほとんどが負例のデータで正解率を報告すること。順位の指標を使います。'
      ],
      uses: [
        '「知り合いかも」や商品の推薦。',
        'ナレッジグラフの補完: おそらく正しいのに欠けている事実を提案すること。',
        'さらに検証するための、薬とタンパク質の相互作用の予測。'
      ],
      interview: [
        { q: 'リンク予測モデルを公正に評価するにはどうしますか?', a: '本物のエッジの一部（できれば最新のもの、つまり時間による分割）を隠し、それを除いてすべての特徴量と埋め込みを作り、隠したエッジをサンプリングした非エッジと比べてスコアを付け、precision@k、recall@k、MRR などの順位の指標を、共通の隣接ノードのような単純なベースラインと比べて報告します。' },
        { q: '共通の隣接ノードを上回るのが難しいことが多いのはなぜですか?', a: '多くのネットワークでは三角形が閉じます。つまり友達の友達が友達になります。共通の隣接ノードはまさにその信号を安く捉えるので、複雑なモデルははっきりした改善を示す必要があります。' }
      ]
    }
  });
})();
