/* History of Computing & AI track: Advanced lessons (level 'adv'):
 * symbolic AI and expert systems (and the AI winters), perceptrons → XOR → backprop → deep learning,
 * attention, transformers and large language models.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by fixed keys (notes() below).
 * Every step paints its full end state, so a jump or deep link lands on the same picture as playback.
 * Every number on stage is computed from the fixed data at the top of each lesson and checked (throws on drift).
 * Every class and id starts with hcx (shared CSS in core.css, extras in advanced.css).
 * Example companies, machines and sentences are fictional. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hcx-moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var words = function (s) { return s.split(/\s+/).filter(Boolean); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, shown) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (shown.trim()) a.show(words(shown));
  };
  var wires = function (a, all, shown) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, shown, c) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var plain = { marker: 'none' };

  var S = [];

  /* ======================= 7. Dartmouth, Expert Systems and AI Winters ======================= */
  var xN = notes('symbolic-ai', [
    ['t', '# 1956年: ダートマス会議'],
    ['a1', '- 1955年の提案書で「人工知能」という言葉が生まれた'],
    ['a2', '- 初期の賭け: 考える = ルールで記号を操作すること'],
    ['b0', ''],
    ['h1', '# エキスパートシステム (1970〜80年代)'],
    ['e1', '- 専門家から聞き取った知識を IF … THEN ルールとして書く'],
    ['e2', '- 推論エンジンがルールをつないで結論を出す'],
    ['e3', '- 例: MYCIN は血液感染症に効く抗生物質を提案した'],
    ['b1', ''],
    ['h2', '# 行き詰まった理由'],
    ['p1', '- ルールを書くのも最新に保つのも、時間とお金がかかった'],
    ['p2', '- もろい: ルールの外では何も分からない'],
    ['b2', ''],
    ['h3', '# AI の冬'],
    ['w1', '- 1970年代半ばと1980年代後半: 大きな約束の後に資金が減った'],
    ['w2', '- 日本の第五世代プロジェクト (1982〜1992) は論理マシンに賭けた'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['k1', '- 手書きのルールは複雑な現実に追いつけない']
  ]);
  /* a fictional maintenance expert system for a factory line */
  var X_LBL = { noise: '大きな音', vib: '強い振動', hot: '過熱', bear: 'ベアリングの摩耗', order: '新しいベアリングを注文', stop: '今すぐラインを止める', smell: '焦げたにおい' };
  var X_RULES = [['R1', ['noise', 'vib'], 'bear'], ['R2', ['bear'], 'order'], ['R3', ['bear', 'hot'], 'stop']];
  var xChain = function (facts0) {
    var facts = facts0.slice(), fired = [];
    for (var g = 0; g < 10; g++) {
      var hit = -1;
      for (var r = 0; r < X_RULES.length && hit < 0; r++) {
        var ru = X_RULES[r];
        if (facts.indexOf(ru[2]) < 0 && ru[1].every(function (c) { return facts.indexOf(c) >= 0; })) hit = r;
      }
      if (hit < 0) break;
      facts.push(X_RULES[hit][2]); fired.push(hit);
    }
    return { facts: facts, fired: fired };
  };
  var X_CASE = xChain(['noise', 'vib', 'hot']), X_CASE2 = xChain(['smell']);
  if (X_CASE.fired.join('') !== '012' || X_CASE.facts.length !== 6 || X_CASE2.fired.length !== 0) throw new Error('symbolic-ai: data drifted');
  var X_FK = ['noise', 'vib', 'hot', 'bear', 'order', 'stop'];
  var X_FR = X_FK.map(function (k) { return 'hcx-g-f' + k; }), X_RR = ids('hcx-g-r', 3);
  /* hype shape (not measured data): [year, level 0..100] */
  var X_HYPE = [[1950, 10], [1956, 40], [1965, 72], [1972, 80], [1975, 30], [1980, 36], [1985, 86], [1987, 80], [1990, 26], [1993, 22], [2000, 45]];
  var hx = function (y) { return 70 + (y - 1950) * 14; }, hy = function (v) { return 330 - v * 2.4; };
  var X_PATH = X_HYPE.map(function (p, k) { return (k ? 'L ' : 'M ') + hx(p[0]) + ' ' + hy(p[1]); }).join(' ');
  var X_WINT = [[1974, 1980], [1987, 1993]];
  if (hx(2000) !== 770) throw new Error('symbolic-ai: chart drifted');
  var X_CH = ['hcx-g-frame', 'hcx-g-ct', 'hcx-g-w0', 'hcx-g-w1', 'hcx-g-y0', 'hcx-g-y1', 'hcx-g-y2', 'hcx-g-y3', 'hcx-g-y4', 'hcx-g-y5'];
  var X_ALL = ['hcx-g-dart', 'hcx-g-sym', 'hcx-g-facts', 'hcx-g-rules', 'hcx-g-eng', 'hcx-g-case2', 'hcx-g-none', 'hcx-g-cost', 'hcx-g-fifth', 'hcx-g-myc', 'hcx-g-moral'].concat(X_CH);
  var xPaint = function (a, shown, nFired, hotRule, w) {
    paint(a, X_ALL, shown);
    wires(a, ['hcx-g-hype'], w || '');
    X_FK.forEach(function (k, j) { a.css('hcx-g-f' + k, 'display', j < 3 + nFired ? 'flex' : 'none'); });
    mark(a, X_FR, nFired ? 'hcx-g-f' + X_FK[2 + nFired] : '', 'hcx-new');
    mark(a, X_RR, hotRule >= 0 ? 'hcx-g-r' + hotRule : '', 'hcx-on');
    mark(a, X_RR, X_CASE.fired.slice(0, nFired).map(function (r) { return 'hcx-g-r' + r; }).join(' '), 'hcx-done');
  };
  var X_ES = 'hcx-g-facts hcx-g-rules hcx-g-eng';
  S.push({
    level: 'adv', id: 'symbolic-ai', title: 'ダートマス会議、エキスパートシステム、AI の冬', pillar: '記号 AI', file: 'symbolic-ai.md',
    tag: '初期の AI は知能を<b>ルール</b>として書き出しました。狭い分野では動きましたが、その外では壊れました。',
    code: xN.code,
    html:
      svg(wire('hcx-g-hype', X_PATH, { cls: 'hcx-thick hcx-purple', marker: 'none' })) +
      I('hcx-g-dart', 20, 14, '<div class="hd">ダートマス大学、1956年夏</div><small>マッカーシー、ミンスキー、ロチェスター、シャノンが提案した研究会:「学習のあらゆる側面は … 原理的には機械で再現できるほど正確に記述できる」</small>', { w: 420, cls: 'hcx-box purple hidden' }) +
      I('hcx-g-sym', 460, 14, '賭け: 知能 = 記号 + ルール', { w: 320, cls: 'hcx-tag purple hidden' }) +
      I('hcx-g-facts', 20, 130, '<div class="hd">事実 (ワーキングメモリ)</div>' + X_FK.map(function (k) {
        return '<div class="hcx-row" id="hcx-g-f' + k + '"><span>•</span><b>' + X_LBL[k] + '</b></div>';
      }).join(''), { w: 220, cls: 'hcx-box blue hidden' }) +
      I('hcx-g-eng', 248, 200, '推論エンジン ⇄', { w: 100, cls: 'hcx-tag amber hidden' }) +
      I('hcx-g-rules', 356, 130, '<div class="hd">専門家のルール</div>' + X_RULES.map(function (r, k) {
        return '<div class="hcx-row" id="hcx-g-r' + k + '"><span>' + r[0] + '</span><b>' + f('IF {0} THEN {1}', r[1].map(function (c) { return X_LBL[c]; }).join(' + '), X_LBL[r[2]]) + '</b></div>';
      }).join(''), { w: 424, cls: 'hcx-box gray hidden' }) +
      I('hcx-g-myc', 356, 270, '<div class="hd">MYCIN (スタンフォード、1970年代)</div><small>血液感染症向けの約600のルール。テストでは専門医とほぼ同じ質の助言をしましたが、病院で使われることはありませんでした</small>', { w: 424, cls: 'hcx-box green hidden' }) +
      I('hcx-g-case2', 20, 140, '新しいケース: <b>焦げたにおい</b>', { w: 220, cls: 'hcx-tag red hidden' }) +
      I('hcx-g-none', 20, 196, '合うルールがない: システムは答えられない', { w: 220, cls: 'hcx-tag red hidden' }) +
      I('hcx-g-cost', 356, 270, '<div class="hd">保守の問題</div><small>ここではルールは3つ。実際のシステムには数千が必要で、どれも専門家と一緒に書き、仕事が変わるたびに見直しが必要でした</small>', { w: 424, cls: 'hcx-box red hidden' }) +
      I('hcx-g-frame', 70, 90, '', { w: 700, h: 240, cls: 'hcx-frame hidden' }) +
      I('hcx-g-ct', 70, 40, '期待と資金: 形のイメージで、実測データではない', { w: 270, cls: 'hcx-cap hidden' }) +
      X_WINT.map(function (w, k) {
        return I('hcx-g-w' + k, hx(w[0]), 90, '<span>AI の冬</span>', { w: hx(w[1]) - hx(w[0]), h: 240, cls: 'hcx-winter hidden' });
      }).join('') +
      [1950, 1960, 1970, 1980, 1990, 2000].map(function (y, k) { return I('hcx-g-y' + k, hx(y) - 20, 336, String(y), { w: 40, cls: 'hcx-lab hidden' }); }).join('') +
      I('hcx-g-fifth', 360, 6, '<div class="hd">日本: 第五世代 (1982〜1992)</div><small>並列の論理マシンをめざした国家プロジェクト (通産省、ICOT)。多くの研究者を育てましたが、市場では安い汎用コンピュータが勝ちました</small>', { w: 420, cls: 'hcx-box amber hidden' }) +
      moral('hcx-g-moral', '手書きのルールは複雑な現実に追いつけない'),
    steps: [
      { line: xN.at('t', 'a1', 'a2'), say: '<b>1956年</b>、ダートマスでの夏の研究会がこの分野に名前を付けました。賭けは「考えることが記号のルールに従うことなら、コンピュータにもできる」というものです。', run: function (a) {
        xPaint(a, 'hcx-g-dart hcx-g-sym', 0, -1);
      }, wait: 4200 },
      { line: xN.at('h1', 'e1', 'e2'), say: '1970年代、その賭けは<b>エキスパートシステム</b>になりました。ケースの事実、人間の専門家から聞いた IF … THEN ルール、それをつなぐエンジンです。ここでは架空の工場の機械診断システムを使います。', run: function (a) {
        xPaint(a, 'hcx-g-dart ' + X_ES, 0, -1);
      }, wait: 4600 },
      { line: xN.at('e2'), say: 'エンジンは、条件がすべて真のルールを探します。<b>R1</b> が合います: 大きな音と強い振動があるので、事実に「ベアリングの摩耗」を加えます。', run: function (a) {
        xPaint(a, 'hcx-g-dart ' + X_ES, 1, 0);
      }, wait: 4000 },
      { line: xN.at('e2'), say: '新しい事実で <b>R2</b> が発火します: 新しいベアリングを注文。結論が次のルールを動かします。これが<b>前向き推論</b>です。', run: function (a) {
        xPaint(a, 'hcx-g-dart ' + X_ES, 2, 1);
      }, wait: 3800 },
      { line: xN.at('e2', 'e3'), say: 'ベアリングの摩耗と過熱: <b>R3</b> は今すぐラインを止めると言います。MYCIN のようなシステムもこの仕組みで、狭いテストでは専門医に並びました。', run: function (a) {
        xPaint(a, 'hcx-g-dart hcx-g-myc ' + X_ES, 3, 2);
        a.flash('hcx-g-fstop');
      }, wait: 4400 },
      { line: xN.at('h2', 'p1', 'p2'), say: '次は誰もルールを書いていないケース: 焦げたにおい。何も合わないので、システムは<b>何も</b>分かりません。しかもルールはすべて手で書き、手で更新する必要がありました。', run: function (a) {
        xPaint(a, 'hcx-g-dart hcx-g-cost hcx-g-case2 hcx-g-none hcx-g-rules hcx-g-eng', 0, -1);
        a.flash('hcx-g-none');
      }, wait: 4600 },
      { line: xN.at('h3', 'w1'), say: '大きな約束のあと、規模を広げられない結果。資金と関心は2度崩れました。この落ち込みを<b>AI の冬</b>と呼びます。1970年代半ばと1980年代後半です。', run: function (a) {
        xPaint(a, X_CH.join(' '), 0, -1, 'hcx-g-hype');
      }, wait: 4400 },
      { line: xN.at('w2'), say: '日本の<b>第五世代</b>プロジェクト (1982〜1992) は AI 用の論理マシンをめざしました。世界の期待を高めましたが、終わりは2度目の冬と重なりました。', run: function (a) {
        xPaint(a, X_CH.join(' ') + ' hcx-g-fifth', 0, -1, 'hcx-g-hype');
      }, wait: 4400 },
      { line: xN.at('h4', 'k1'), say: 'ルールは今も多くのシステムを動かしています (税計算、入力チェック、業務ルール)。でも画像や言語では、世界を手で書き出す方法は広がりませんでした。それを可能にしたのはデータからの学習です。', run: function (a) {
        xPaint(a, X_CH.join(' ') + ' hcx-g-fifth hcx-g-moral', 0, -1, 'hcx-g-hype');
      }, wait: 4000 }
    ]
  });

  /* ======================= 8. Perceptrons, XOR and the Neural Comeback ======================= */
  var nN = notes('perceptron-backprop', [
    ['t', '# 1958年: ローゼンブラットのパーセプトロン'],
    ['a1', '- 重み付きの入力、その合計、しきい値'],
    ['a2', '- 間違えるたびに重みを少し動かして学ぶ'],
    ['b0', ''],
    ['h1', '# 1969年: XOR の問題'],
    ['x1', '- パーセプトロン1つでは直線を1本しか引けない'],
    ['x2', '- XOR には線が2本必要なので、1層では解けない'],
    ['b1', ''],
    ['h2', '# 層 + 誤差逆伝播法 (1986年)'],
    ['l1', '- 隠れユニットが単純な線を組み合わせて形を作る'],
    ['l2', '- 逆伝播は誤差を後ろへ送り、すべての重みを直す'],
    ['b2', ''],
    ['h3', '# 復活 (2012年)'],
    ['c1', '- 大量のラベル付きデータ (ImageNet) + GPU + 深いネットワーク'],
    ['c2', '- AlexNet がトップ5誤り率を 26.2% から 15.3% に下げた'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['k1', '- アイデアは古かった。データと計算力がそれを動かした']
  ]);
  var N_X = [[0, 0], [0, 1], [1, 0], [1, 1]], N_AND = [0, 0, 0, 1], N_XOR = [0, 1, 1, 0];
  var step = function (v) { return v > 0 ? 1 : 0; };
  /* perceptron rule, inputs in order, start w = (0, 0), b = -0.5, learning rate 1 */
  var N_EP = [];
  (function () {
    var w = [0, 0], b = -0.5;
    for (var e = 0; e < 20; e++) {
      var err = 0;
      N_X.forEach(function (x, i) {
        var d = N_AND[i] - step(w[0] * x[0] + w[1] * x[1] + b);
        if (d) { err++; w[0] += d * x[0]; w[1] += d * x[1]; b += d; }
      });
      N_EP.push([w[0], w[1], b, err]);
      if (!err) break;
    }
  })();
  var N_FIN = N_EP[N_EP.length - 1];
  /* the best any single line can do on XOR (search a grid of lines) */
  var N_BEST = 0;
  for (var na = -2; na <= 2; na += 0.25) for (var nb = -2; nb <= 2; nb += 0.25) for (var nc = -2; nc <= 2; nc += 0.25) {
    var nOk = 0;
    N_X.forEach(function (x, i) { if (step(na * x[0] + nb * x[1] + nc) === N_XOR[i]) nOk++; });
    if (nOk > N_BEST) N_BEST = nOk;
  }
  /* two hidden units: OR (x + y > 0.5) and NAND (x + y < 1.5); output = both */
  var N_H = N_X.map(function (x) { var h1 = step(x[0] + x[1] - 0.5), h2 = step(-x[0] - x[1] + 1.5); return step(h1 + h2 - 1.5); });
  var N_ERR = [26.2, 15.3];
  if (N_EP.length !== 6 || N_FIN.join(',') !== '2,1,-2.5,0' || N_BEST !== 3 || N_H.join('') !== N_XOR.join('') ||
      Math.round((N_ERR[0] - N_ERR[1]) * 10) !== 109) throw new Error('perceptron-backprop: data drifted');
  /* plot: x, y in [-0.5, 1.5] -> 40..260, 280..60 */
  var px = function (x) { return 40 + (x + 0.5) * 110; }, py = function (y) { return 280 - (y + 0.5) * 110; };
  /* the segment of w1 x + w2 y + b = 0 inside the plot box */
  var seg = function (w1, w2, b) {
    var lo = -0.5, hi = 1.5, pts = [];
    if (w2 !== 0) [lo, hi].forEach(function (x) { var y = -(w1 * x + b) / w2; if (y >= lo - 1e-9 && y <= hi + 1e-9) pts.push([x, y]); });
    if (w1 !== 0) [lo, hi].forEach(function (y) { var x = -(w2 * y + b) / w1; if (x > lo + 1e-9 && x < hi - 1e-9) pts.push([x, y]); });
    if (pts.length < 2) throw new Error('perceptron-backprop: line outside the plot');
    return 'M ' + px(pts[0][0]).toFixed(1) + ' ' + py(pts[0][1]).toFixed(1) + ' L ' + px(pts[1][0]).toFixed(1) + ' ' + py(pts[1][1]).toFixed(1);
  };
  var N_LINES = [seg(N_EP[0][0], N_EP[0][1], N_EP[0][2]), seg(N_EP[2][0], N_EP[2][1], N_EP[2][2]), seg(N_FIN[0], N_FIN[1], N_FIN[2]),
    seg(1, 1, -0.5), seg(1, 1, -0.5), seg(1, 1, -1.5)];
  var N_LW = ids('hcx-h-ln', N_LINES.length);
  /* network diagram */
  var N_NODE = { x1: [330, 80], x2: [330, 200], s: [480, 140], h1: [480, 80], h2: [480, 200], o: [630, 140] };
  var nc_ = function (k) { return [N_NODE[k][0] + 26, N_NODE[k][1] + 26]; };
  var nWire = function (from, to) { var p = nc_(from), q = nc_(to); return 'M ' + (p[0] + 26) + ' ' + p[1] + ' L ' + (q[0] - 28) + ' ' + q[1]; };
  var N_W1 = ['x1:s', 'x2:s', 's:o'], N_W2 = ['x1:h1', 'x1:h2', 'x2:h1', 'x2:h2', 'h1:o', 'h2:o'];
  var nwid = function (p) { return 'hcx-h-w' + p.replace(':', '-'); };
  var N_WALL = N_W1.concat(N_W2).map(nwid).concat(N_LW);
  var N_PTS = ids('hcx-h-p', 4);
  var N_NET1 = 'hcx-h-nx1 hcx-h-nx2 hcx-h-ns hcx-h-no', N_NET2 = 'hcx-h-nx1 hcx-h-nx2 hcx-h-nh1 hcx-h-nh2 hcx-h-no';
  var N_ALL = ['hcx-h-frame', 'hcx-h-info', 'hcx-h-best', 'hcx-h-band', 'hcx-h-bp', 'hcx-h-an', 'hcx-h-an0', 'hcx-h-an1', 'hcx-h-hist', 'hcx-h-moral',
    'hcx-h-nx1', 'hcx-h-nx2', 'hcx-h-ns', 'hcx-h-nh1', 'hcx-h-nh2', 'hcx-h-no'].concat(N_PTS);
  var nPts = function (a, labels) {
    labels.forEach(function (v, i) { if (v) { a.add('hcx-h-p' + i, 'hcx-p1'); } else { a.rm('hcx-h-p' + i, 'hcx-p1'); } });
  };
  var nPaint = function (a, shown, w, labels, info) {
    paint(a, N_ALL, shown);
    wires(a, N_WALL, w);
    mark(a, N_WALL, '', 'hcx-red');
    nPts(a, labels || N_AND);
    a.text('hcx-h-info', info || '');
  };
  var nEp = function (k) { var e = N_EP[k]; return f('エポック {0}: w = ({1}, {2})、バイアス {3}、間違い {4}', k + 1, e[0], e[1], e[2], e[3]); };
  var N_PLOT = 'hcx-h-frame ' + N_PTS.join(' ');
  var N_WS1 = N_W1.map(nwid).join(' '), N_WS2 = N_W2.map(nwid).join(' ');
  S.push({
    level: 'adv', id: 'perceptron-backprop', title: 'パーセプトロン、XOR、ニューラルネットの復活', pillar: 'ニューラルネット', file: 'neural-nets.md',
    tag: '1958年の学習するニューロンは壁にぶつかり、<b>層、データ、GPU</b> を何十年も待ってから、すべてを変えました。',
    code: nN.code,
    html:
      svg(N_W1.concat(N_W2).map(function (p) { var s = p.split(':'); return wire(nwid(p), nWire(s[0], s[1]), {}); }).join('') +
        N_LINES.map(function (d, k) { return wire('hcx-h-ln' + k, d, { cls: 'hcx-thick ' + (k < 3 ? 'hcx-blue' : k === 3 ? 'hcx-red' : 'hcx-green'), marker: 'none' }); }).join('')) +
      I('hcx-h-frame', 40, 60, '<span class="hcx-ax0">x1 →</span><span class="hcx-ax1">x2 ↑</span>', { w: 220, h: 220, cls: 'hcx-frame hcx-plot hidden' }) +
      N_X.map(function (x, i) { return I('hcx-h-p' + i, px(x[0]) - 13, py(x[1]) - 13, x[0] + ',' + x[1], { w: 26, h: 26, cls: 'hcx-pt hidden' }); }).join('') +
      I('hcx-h-band', 20, 30, '塗りつぶし = 出力 1 · 中空 = 出力 0', { w: 280, cls: 'hcx-cap hcx-c hidden' }) +
      I('hcx-h-nx1', N_NODE.x1[0], N_NODE.x1[1], 'x1', { w: 52, h: 52, cls: 'hcx-node blue hidden' }) +
      I('hcx-h-nx2', N_NODE.x2[0], N_NODE.x2[1], 'x2', { w: 52, h: 52, cls: 'hcx-node blue hidden' }) +
      I('hcx-h-ns', N_NODE.s[0], N_NODE.s[1], 'Σ', { w: 52, h: 52, cls: 'hcx-node purple hidden' }) +
      I('hcx-h-nh1', N_NODE.h1[0], N_NODE.h1[1], 'OR', { w: 52, h: 52, cls: 'hcx-node green hidden' }) +
      I('hcx-h-nh2', N_NODE.h2[0], N_NODE.h2[1], 'NAND', { w: 52, h: 52, cls: 'hcx-node green hidden' }) +
      I('hcx-h-no', N_NODE.o[0], N_NODE.o[1], 'out', { w: 52, h: 52, cls: 'hcx-node amber hidden' }) +
      I('hcx-h-info', 300, 270, '', { w: 480, cls: 'hcx-cap hidden' }) +
      I('hcx-h-best', 300, 300, f('XOR に引ける最良の1本の線: 4点中 {0} 点正解', N_BEST), { w: 330, cls: 'hcx-tag red hidden' }) +
      I('hcx-h-bp', 300, 300, '誤差逆伝播法: 出力の誤差が後ろへ流れ、各重みが誤差を減らす方向に少し動く', { w: 480, cls: 'hcx-tag red hidden' }) +
      I('hcx-h-hist', 300, 340, '1986年、ラメルハート、ヒントン、ウィリアムズが広く知らせた', { w: 480, cls: 'hcx-cap hidden' }) +
      I('hcx-h-an', 40, 296, 'ImageNet 2012、トップ5誤り率 (低いほど良い)', { w: 520, cls: 'hcx-cap hidden' }) +
      I('hcx-h-an0', 40, 320, '<i class="hcx-hbar gray" style="width:' + Math.round(N_ERR[0] * 12) + 'px"></i><span class="hcx-lbl">' + f('他の最良チーム: {0}%', N_ERR[0]) + '</span>', { w: 740, cls: 'hcx-bars2 hidden' }) +
      I('hcx-h-an1', 40, 352, '<i class="hcx-hbar green" style="width:' + Math.round(N_ERR[1] * 12) + 'px"></i><span class="hcx-lbl">' + f('AlexNet (GPU 2台の深いネット): {0}%', N_ERR[1]) + '</span>', { w: 740, cls: 'hcx-bars2 hidden' }) +
      moral('hcx-h-moral', 'アイデアは古かった。データと計算力がそれを動かした'),
    steps: [
      { line: nN.at('t', 'a1'), say: '<b>1958年</b>、フランク・ローゼンブラットがパーセプトロンを作りました。各入力に重みを掛けて足し、合計が0より大きければ 1 を出します。', run: function (a) {
        nPaint(a, N_NET1, N_WS1, N_AND, '出力 = 1 (w1·x1 + w2·x2 + バイアス > 0 のとき)');
      }, wait: 4000 },
      { line: nN.at('a2'), say: '課題: AND を学ぶ。4つの点のうち (1,1) だけが 1 です。重み0から始め、間違えるたびに正しい方へ重みを少し動かします。', run: function (a) {
        nPaint(a, N_NET1 + ' hcx-h-band hcx-h-info ' + N_PLOT, N_WS1 + ' hcx-h-ln0', N_AND, nEp(0));
      }, wait: 4200 },
      { line: nN.at('a2'), say: '1エポックは4つの点を1回ずつ見ることです。合計がちょうど0になる線が、重みの変化に合わせて回ります。', run: function (a) {
        nPaint(a, N_NET1 + ' hcx-h-band hcx-h-info ' + N_PLOT, N_WS1 + ' hcx-h-ln1', N_AND, nEp(2));
      }, wait: 3800 },
      { line: nN.at('a1', 'a2'), say: f('{0} エポックで間違いがなくなりました。線が (1,1) を他から切り分けています。ルールを1つも書かずに、例から AND を学んだのです。', N_EP.length), run: function (a) {
        nPaint(a, N_NET1 + ' hcx-h-band hcx-h-info ' + N_PLOT, N_WS1 + ' hcx-h-ln2', N_AND, nEp(N_EP.length - 1));
        a.flash('hcx-h-p3');
      }, wait: 4200 },
      { line: nN.at('h1', 'x1', 'x2'), say: '次は <b>XOR</b>: どちらか一方だけが 1 のとき 1 です。1 は対角の角にあります。1本の直線では分けられず、最良でも4点中3点です。ミンスキーとパパートが1969年に示しました。', run: function (a) {
        nPaint(a, N_NET1 + ' hcx-h-band hcx-h-best ' + N_PLOT, N_WS1 + ' hcx-h-ln3', N_XOR, '');
        a.flash('hcx-h-best');
      }, wait: 4600 },
      { line: nN.at('h2', 'l1'), say: '<b>隠れ層</b>を加えます。1つのユニットが OR、もう1つが NAND を学び、出力は両方が 1 のときだけ発火します。2本の線で帯ができ、XOR が解けます。', run: function (a) {
        nPaint(a, N_NET2 + ' hcx-h-band ' + N_PLOT, N_WS2 + ' hcx-h-ln4 hcx-h-ln5', N_XOR, '');
      }, wait: 4400 },
      { line: nN.at('l2'), say: 'では隠れた重みはどう学ぶのか。<b>誤差逆伝播法</b>が出力の誤差を層を通して後ろへ送り、すべての重みが自分の責任分だけ学びます。', run: function (a) {
        nPaint(a, N_NET2 + ' hcx-h-band hcx-h-bp hcx-h-hist ' + N_PLOT, N_WS2 + ' hcx-h-ln4 hcx-h-ln5', N_XOR, '');
        mark(a, N_W2.map(nwid), N_W2.map(nwid).join(' '), 'hcx-red');
        a.send('hcx-h-no', 'hcx-h-nh1', 'error', 'bad'); a.send('hcx-h-no', 'hcx-h-nh2', 'error', 'bad');
      }, wait: 4400 },
      { line: nN.at('h3', 'c1', 'c2'), say: f('長い間ネットワークは小さいままでした。そして<b>2012年</b>、ImageNet の100万枚を超えるラベル付き写真で GPU 学習した深いネットワーク AlexNet が、トップ5誤り率を {0}% から <b>{1}%</b> に下げました。', N_ERR[0], N_ERR[1]), run: function (a) {
        nPaint(a, N_NET2 + ' hcx-h-band hcx-h-an hcx-h-an0 hcx-h-an1 ' + N_PLOT, N_WS2 + ' hcx-h-ln4 hcx-h-ln5', N_XOR, '');
      }, wait: 4600 },
      { line: nN.at('h4', 'k1'), say: 'パーセプトロン、層、逆伝播は1986年までにそろっていました。2012年までに変わったのは<b>データと計算力</b>で、深層学習は画像、音声、そして言語へと広がりました。', run: function (a) {
        nPaint(a, N_NET2 + ' hcx-h-band hcx-h-an hcx-h-an0 hcx-h-an1 hcx-h-moral ' + N_PLOT, N_WS2 + ' hcx-h-ln4 hcx-h-ln5', N_XOR, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 9. Attention, Transformers and LLMs ======================= */
  var lN = notes('transformers-llms', [
    ['t', '# 言語モデルは次のトークンを予測する'],
    ['a1', '- 文章をトークンに分け、次に来うるすべての候補に点数を付ける'],
    ['a2', '- 1つ選んで文章に足し、それをくり返す'],
    ['b0', ''],
    ['h1', '# 2017年以前: 再帰型ネットワーク'],
    ['r1', '- トークンを1つずつ読む。前の言葉は記憶から薄れる'],
    ['b1', ''],
    ['h2', '# 2017年:「Attention Is All You Need」'],
    ['t1', '- 各トークンが他のすべてのトークンを同時に見る'],
    ['t2', '- アテンションの重みが、どの言葉が大事かを示す'],
    ['t3', '- すべての位置を並列に計算するので、GPU で大きくできる'],
    ['b2', ''],
    ['h3', '# 規模、そしてチューニング'],
    ['s1', '- 2018 GPT (1.17億パラメータ) → 2019 GPT-2 (15億) → 2020 GPT-3 (1750億)'],
    ['s2', '- 2022年: 人のフィードバックで指示に従うよう調整した ChatGPT'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['k1', '- 単純な目的 + アテンション + 巨大な規模 = LLM']
  ]);
  /* next-token scores for one fictional prompt */
  var L_PROMPT = ['Tokyo', 'is', 'the', 'capital', 'of'];
  var L_NEXT = [['Japan', 0.72], ['the', 0.09], ['a', 0.06], ['(他のトークン)', 0.13]];
  /* attention from "it" in a fictional sentence */
  var L_SENT = ['Ken', 'put', 'the', 'cup', 'on', 'the', 'tray', 'because', 'it', 'was', 'hot'];
  var L_ATT = [0.05, 0.03, 0.02, 0.55, 0.02, 0.02, 0.20, 0.05, 0.03, 0.02, 0.01];
  var L_IT = 8, L_CUP = 3, L_TRAY = 6;
  var L_PARAM = [['GPT · 2018', 117e6, '1.17億'], ['GPT-2 · 2019', 1.5e9, '15億'], ['GPT-3 · 2020', 175e9, '1750億']];
  if (Math.round(sum(L_NEXT.map(function (p) { return p[1]; })) * 100) !== 100 || Math.round(sum(L_ATT) * 100) !== 100 ||
      L_ATT.indexOf(Math.max.apply(null, L_ATT)) !== L_CUP || L_SENT.length !== L_ATT.length || L_SENT[L_IT] !== 'it' ||
      Math.round(L_PARAM[2][1] / L_PARAM[0][1]) !== 1496) throw new Error('transformers-llms: data drifted');
  /* token chips: width from length, laid out left to right */
  var lay = function (toks, x0, gap) {
    var x = x0;
    return toks.map(function (t) { var w = 18 + t.length * 8.5; var o = { x: Math.round(x), w: Math.round(w) }; x += w + gap; return o; });
  };
  var L_PL = lay(L_PROMPT, 20, 8), L_SL = lay(L_SENT, 20, 9);
  if (L_SL[L_SL.length - 1].x + L_SL[L_SL.length - 1].w > 780) throw new Error('transformers-llms: sentence too wide');
  var L_SY = 300;
  var lCx = function (k) { return L_SL[k].x + L_SL[k].w / 2; };
  var L_ARC = L_SENT.map(function (t, k) {
    if (k === L_IT) return '';
    var x1 = lCx(L_IT), x2 = lCx(k), h = 30 + Math.abs(x2 - x1) * 0.35;
    return '<path id="hcx-i-a' + k + '" class="wire hcx-att" pathLength="1" style="stroke-width:' + (1 + L_ATT[k] * 16).toFixed(1) + 'px" d="M ' +
      x1.toFixed(1) + ' ' + (L_SY - 4) + ' Q ' + ((x1 + x2) / 2).toFixed(1) + ' ' + (L_SY - 4 - h).toFixed(1) + ' ' + x2.toFixed(1) + ' ' + (L_SY - 4) + '"/>';
  });
  var L_AW = L_SENT.map(function (t, k) { return k === L_IT ? null : 'hcx-i-a' + k; }).filter(Boolean);
  var L_RNN = L_SENT.slice(0, -1).map(function (t, k) { return 'M ' + (L_SL[k].x + L_SL[k].w) + ' ' + (L_SY + 14) + ' L ' + L_SL[k + 1].x + ' ' + (L_SY + 14); });
  var L_RW = ids('hcx-i-rw', L_RNN.length);
  var L_PT = ids('hcx-i-p', L_PROMPT.length), L_ST = ids('hcx-i-s', L_SENT.length), L_NB = ids('hcx-i-n', L_NEXT.length);
  var L_TL = ids('hcx-i-tl', 4), L_PB = ids('hcx-i-pb', 3), L_TU = ids('hcx-i-tu', 4);
  var L_ALL = ['hcx-i-add', 'hcx-i-add2', 'hcx-i-loop', 'hcx-i-nt', 'hcx-i-rt', 'hcx-i-at', 'hcx-i-w0', 'hcx-i-w1', 'hcx-i-par', 'hcx-i-pt', 'hcx-i-moral']
    .concat(L_PT, L_ST, L_NB, L_TL, L_PB, L_TU);
  var lPaint = function (a, shown, w, fade) {
    paint(a, L_ALL, shown);
    wires(a, L_AW.concat(L_RW, ids('hcx-i-tw', 6)), w || '');
    L_ST.forEach(function (id, k) { a.css(id, 'opacity', fade ? String(Math.max(0.25, 1 - (L_SENT.length - 1 - k) * 0.08)) : ''); });
    mark(a, L_ST, w && w.indexOf('hcx-i-a') >= 0 ? 'hcx-i-s' + L_IT : '', 'hcx-on');
  };
  var L_TLD = [['2017', 'Transformer 論文 (Google)'], ['2018', 'GPT と BERT'], ['2020', 'GPT-3: 1750億パラメータ'], ['2022', 'ChatGPT が一般に広まる']];
  var L_TUD = [['事前学習', '大量の文章で次のトークンを予測する'], ['指示チューニング', '良い回答の例から学ぶ'],
    ['人のフィードバック', '人が回答に順位を付け、好まれる回答へ調整する'], ['アシスタント', '頼まれたことをこなすが、まだ間違える']];
  var lg = function (v) { return Math.log(v) / Math.LN10; };
  S.push({
    level: 'adv', id: 'transformers-llms', title: 'アテンション、Transformer、LLM', pillar: 'LLM', file: 'llms.md',
    tag: '次のトークンを予測し、すべての言葉が互いに<b>注意を向け</b>られるようにして、規模を大きくする。それが大規模言語モデルです。',
    code: lN.code,
    html:
      svg(L_ARC.join('') + L_RNN.map(function (d, k) { return wire('hcx-i-rw' + k, d, {}); }).join('') +
        [0, 1, 2].map(function (k) { return wire('hcx-i-tw' + k, 'M ' + (201 + k * 196) + ' 44 L ' + (214 + k * 196) + ' 44', {}); }).join('') +
        [0, 1, 2].map(function (k) { return wire('hcx-i-tw' + (k + 3), 'M ' + (188 + k * 196) + ' 284 L ' + (214 + k * 196) + ' 284', {}); }).join('')) +
      I('hcx-i-nt', 20, 6, 'プロンプト → モデルが次に来うる全トークンに点数を付ける', { w: 500, cls: 'hcx-cap hidden' }) +
      L_PROMPT.map(function (t, k) { return I('hcx-i-p' + k, L_PL[k].x, 30, t, { w: L_PL[k].w, cls: 'hcx-tok blue hidden' }); }).join('') +
      I('hcx-i-add', L_PL[4].x + L_PL[4].w + 8, 30, 'Japan', { w: 66, cls: 'hcx-tok green hidden' }) +
      I('hcx-i-add2', L_PL[4].x + L_PL[4].w + 82, 30, '.', { w: 30, cls: 'hcx-tok green hidden' }) +
      L_NEXT.map(function (p, k) {
        return I('hcx-i-n' + k, 20, 80 + k * 30, '<i class="hcx-hbar ' + (k ? 'gray' : 'green') + '" style="width:' + Math.round(p[1] * 400) + 'px"></i><span class="hcx-lbl">' +
          p[0] + ' · ' + Math.round(p[1] * 100) + '%</span>', { w: 560, cls: 'hcx-bars2 hidden' });
      }).join('') +
      I('hcx-i-loop', L_PL[4].x + L_PL[4].w + 124, 30, '↻ トークンを足して、もう一度点数付け', { w: 230, cls: 'hcx-tag amber hidden' }) +
      I('hcx-i-rt', 20, 380 - 20, '再帰型ネットワーク: 1トークンずつ。前の言葉は薄れる', { w: 760, cls: 'hcx-cap hidden' }) +
      I('hcx-i-at', 20, 150, 'Transformer:「it」はどこを見る?', { w: 400, cls: 'hcx-cap hidden' }) +
      L_SENT.map(function (t, k) { return I('hcx-i-s' + k, L_SL[k].x, L_SY, t, { w: L_SL[k].w, cls: 'hcx-tok purple hidden' }); }).join('') +
      I('hcx-i-w0', lCx(L_CUP) - 30, L_SY + 40, Math.round(L_ATT[L_CUP] * 100) + '%', { w: 60, cls: 'hcx-tag green hidden' }) +
      I('hcx-i-w1', lCx(L_TRAY) - 30, L_SY + 40, Math.round(L_ATT[L_TRAY] * 100) + '%', { w: 60, cls: 'hcx-tag amber hidden' }) +
      I('hcx-i-par', 560, 150, f('全トークンが同時にこれを行う: {0} × {0} の点数を1回の並列ステップで。GPU に最適', L_SENT.length), { w: 220, cls: 'hcx-tag blue hidden' }) +
      L_TLD.map(function (e, k) {
        return I('hcx-i-tl' + k, 20 + k * 196, 20, '<b>' + e[0] + '</b>' + e[1], { w: 180, cls: 'hcx-ev hcx-evb ' + ['purple', 'blue', 'green', 'amber'][k] + ' hidden' });
      }).join('') +
      I('hcx-i-pt', 20, 96, 'パラメータ数 (棒の長さ = 桁数)', { w: 760, cls: 'hcx-cap hidden' }) +
      L_PARAM.map(function (p, k) {
        return I('hcx-i-pb' + k, 20, 122 + k * 34, '<i class="hcx-hbar blue" style="width:' + Math.round(lg(p[1]) * 34) + 'px"></i><span class="hcx-lbl">' + p[0] + ': ' + p[2] + '</span>', { w: 760, cls: 'hcx-bars2 hidden' });
      }).join('') +
      L_TUD.map(function (e, k) {
        return I('hcx-i-tu' + k, 20 + k * 196, 250, '<div class="hd">' + e[0] + '</div><small>' + e[1] + '</small>', { w: 166, cls: 'hcx-box ' + ['gray', 'blue', 'purple', 'green'][k] + ' hidden' });
      }).join('') +
      moral('hcx-i-moral', '単純な目的 + アテンション + 巨大な規模 = LLM'),
    steps: [
      { line: lN.at('t', 'a1'), say: '言語モデルがすることは1つです。ここまでの文章から、次に来うるすべての<b>トークン</b>に確率を付けます。「Tokyo is the capital of」の次は「Japan」が 72% です。', run: function (a) {
        lPaint(a, 'hcx-i-nt ' + L_PT.join(' ') + ' ' + L_NB.join(' '));
      }, wait: 4400 },
      { line: lN.at('a2'), say: 'トークンを1つ選んで文章に足し、また点数を付けます。くり返すと、1トークンずつ段落ができます。チャットボットの答えはすべてこうして作られます。', run: function (a) {
        lPaint(a, 'hcx-i-nt hcx-i-add hcx-i-add2 hcx-i-loop ' + L_PT.join(' '));
      }, wait: 4000 },
      { line: lN.at('h1', 'r1'), say: '以前のモデルは<b>再帰型</b>でした。トークンを順に読み、すべてを1つの記憶に詰め込みます。長い文の終わりには、最初の言葉が薄れていました。', run: function (a) {
        lPaint(a, 'hcx-i-rt ' + L_ST.join(' '), L_RW.join(' '), true);
      }, wait: 4400 },
      { line: lN.at('h2', 't1', 't2'), say: f('<b>2017年</b>、「Attention Is All You Need」がそれを変えました。「it」を理解するため、モデルはすべての言葉を見て重みを付けます。「cup」が {0}%、「tray」が {1}% です。', Math.round(L_ATT[L_CUP] * 100), Math.round(L_ATT[L_TRAY] * 100)), run: function (a) {
        lPaint(a, 'hcx-i-at hcx-i-w0 hcx-i-w1 ' + L_ST.join(' '), L_AW.join(' '));
      }, wait: 4600 },
      { line: lN.at('t3'), say: '順番に読む必要はありません。すべてのトークンが同じ瞬間に他のすべてを見ます。これは大きな行列計算で、<b>GPU</b> が最も得意な仕事なので、モデルを大きくできました。', run: function (a) {
        lPaint(a, 'hcx-i-at hcx-i-w0 hcx-i-w1 hcx-i-par ' + L_ST.join(' '), L_AW.join(' '));
      }, wait: 4200 },
      { line: lN.at('h3', 's1'), say: 'そこから急速に進みました。2018年に GPT と BERT、2020年に GPT-3。各段階で主に増えたのはデータ、計算力、そして<b>パラメータ</b>です。', run: function (a) {
        lPaint(a, L_TL.join(' '), 'hcx-i-tw0 hcx-i-tw1 hcx-i-tw2');
      }, wait: 4000 },
      { line: lN.at('s1'), say: f('2年で1.17億から1750億パラメータへ。約 {0} 倍です。大きなモデルは、少しの例から課題をこなすといった新しい力を見せました。', fmtR(L_PARAM[2][1] / L_PARAM[0][1])), run: function (a) {
        lPaint(a, L_TL.join(' ') + ' hcx-i-pt ' + L_PB.join(' '), 'hcx-i-tw0 hcx-i-tw1 hcx-i-tw2');
      }, wait: 4400 },
      { line: lN.at('s2'), say: 'そのままのモデルは文章の続きを書くだけです。<b>チューニング</b>でアシスタントになりました。良い回答の例、次に人による回答の順位付けです。ChatGPT (2022年末) がこれを一般に広めました。', run: function (a) {
        lPaint(a, L_TL.join(' ') + ' hcx-i-pt ' + L_PB.join(' ') + ' ' + L_TU.join(' '), 'hcx-i-tw0 hcx-i-tw1 hcx-i-tw2 hcx-i-tw3 hcx-i-tw4 hcx-i-tw5');
      }, wait: 4600 },
      { line: lN.at('h4', 'k1'), say: '次トークン予測は何十年も前からある考えです。アテンション、巨大なデータ、GPU、人のフィードバックによる調整が、それを今の <b>LLM</b> にしました。LLM は知っているのではなく予測しています。内容は必ず確かめましょう。', run: function (a) {
        lPaint(a, L_TL.join(' ') + ' hcx-i-pt ' + L_PB.join(' ') + ' ' + L_TU.join(' ') + ' hcx-i-moral', 'hcx-i-tw0 hcx-i-tw1 hcx-i-tw2 hcx-i-tw3 hcx-i-tw4 hcx-i-tw5');
      }, wait: 4200 }
    ]
  });
  function fmtR(v) { return (Math.round(v / 100) * 100).toLocaleString('en-US'); }

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'symbolic-ai': {
      facts: [['記号 AI', '知能を、プログラムが操作する記号とルールとして扱う考え方 (「GOFAI」とも)'],
        ['エキスパートシステム', 'IF … THEN ルールの知識ベースと推論エンジン'],
        ['前向き推論 / 後ろ向き推論', '事実から結論へ / ゴールから、それを証明する事実へさかのぼる'],
        ['ライトヒル報告 (1973年)', 'AI の進歩に批判的な英国の報告。大きな予算削減につながった'],
        ['第五世代 (1982〜1992)', '並列の論理型コンピュータをめざした日本の通産省のプロジェクト']],
      pitfalls: ['記号 AI を行き止まりと呼ぶこと: ルールエンジン、探索、計画は今もあらゆる所にあり、機械学習と組み合わせて使われる。',
        '知識獲得のボトルネックを忘れること: 専門家は自分の判断方法をいつも説明できるとは限らない。'],
      uses: ['業務ルールエンジン (価格、資格判定、不正チェック) は、現代版のエキスパートシステムです。',
        '判断の説明が必要な場面では、ルールが ML や LLM の出力を守るガードレールになります。'],
      interview: [{ q: 'エキスパートシステムはなぜ廃れたのですか?', a: '作るのも保守するのも高く、ルールの外ではもろく、最新に保つのが大変でした。安い汎用コンピュータと、のちにデータからの学習が、ほとんどの分野で手書きの知識に勝ちました。' }]
    },
    'perceptron-backprop': {
      facts: [['パーセプトロン (1958年)', 'ローゼンブラットの、学習できる1つのニューロン: 重み付き合計 + しきい値'],
        ['『パーセプトロン』(1969年)', '1層のネットにできないこと (XOR など) を示したミンスキーとパパートの本'],
        ['誤差逆伝播法 (1986年)', 'ラメルハート、ヒントン、ウィリアムズが、連鎖律で隠れ層を学習する方法を広めた'],
        ['AlexNet (2012年)', 'クリジェフスキー、サツケバー、ヒントン。GPU 上の深い畳み込みネットで、ImageNet で大差の優勝']],
      pitfalls: ['ニューラルネットは2012年に発明されたと言うこと: 中心となる考えは1940〜80年代にさかのぼる。',
        'XOR がニューラルネットを永遠に葬ったと考えること: 多層ネットなら解けた。難しかったのは学習のさせ方。'],
      uses: ['スマホの画像認識、工場の検査、医療画像の仕分けは、すべてこの流れから来ています。',
        '2018年のチューリング賞は、深層学習でベンジオ、ヒントン、ルカンに贈られました。'],
      interview: [{ q: 'パーセプトロン1つで XOR を学べないのはなぜですか?', a: '判定の境界が1本の直線で、XOR の正の点は対角の角にあるため、どの線でも分けられません。隠れ層が2本の線を組み合わせると解けます。' }]
    },
    'transformers-llms': {
      facts: [['トークン', 'モデルが読み、予測する文章の断片 (単語、単語の一部、記号)'],
        ['アテンション', '各トークンが他の各トークンとの関連度を点数にし、その重みで情報を混ぜる仕組み'],
        ['Transformer (2017年)', 'Vaswani ら「Attention Is All You Need」。再帰を使わず、アテンションの層を重ねる'],
        ['パラメータ', '学習された重み。GPT-3 は1750億'],
        ['RLHF', '人のフィードバックによる強化学習: 人が好む回答へ調整する']],
      pitfalls: ['流ちょうな文章を事実として扱うこと: モデルはありそうな文章を予測するので、間違いを自信満々に述べることがある。',
        '大きいほど良いと考えること: データの質、調整、検索 (リトリーバル) が、規模と同じくらい効くことが多い。'],
      uses: ['下書き、要約、翻訳 (日本語 ⇄ 英語を含む)、コーディング支援、社内文書の検索。',
        '日本の企業や研究機関も、日本語や業務向けに調整したモデルを学習させています。'],
      interview: [{ q: '言語の分野で Transformer が再帰型ネットワークに取って代わったのはなぜですか?', a: 'アテンションはどの2つのトークンも直接つなぐので、遠くの文脈を使いやすく、全位置を GPU で並列に学習できます。そのため非常に大きなモデルが現実的になりました。' }]
    }
  });
})();
