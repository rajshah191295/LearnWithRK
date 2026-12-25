/* Data Visualization track: Advanced lessons (level 'adv'): showing distributions instead of averages,
 * normalising before comparing (rates, indexes, log scales), and showing uncertainty.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (a draw(a, state) helper sets every item), so jumping lands on the
 * same picture as playback. Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with tdataviz- (CSS: advanced.css; shared chart pieces in core.css).
 * Uses window.TDV, the chart helpers defined in core.js.
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, T = window.TDV;
  var S = [];

  /* quantile like Python's statistics.quantiles(method='exclusive') */
  var quant = function (xs, p) {
    var s = xs.slice().sort(function (a, b) { return a - b; }), m = (s.length + 1) * p;
    var j = Math.floor(m), d = m - j;
    if (j < 1) return s[0];
    if (j >= s.length) return s[s.length - 1];
    return s[j - 1] + d * (s[j] - s[j - 1]);
  };

  /* ======================= 1. Averages hide the shape ======================= */
  (function () {
    var P = 'tdataviz-a1-';
    var SEN = [4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 8, 8];
    var FUK = [1, 1, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 5, 5, 6, 7, 9, 14, 19, 23];   /* minutes waited, 20 callers each */
    var DS = [SEN, FUK], NM = ['仙台', '福岡'];
    var mean = function (xs) { return T.sum(xs) / xs.length; };
    var Q = DS.map(function (d) { return [quant(d, 0.25), quant(d, 0.5), quant(d, 0.75)]; });
    var P90 = DS.map(function (d) { return quant(d, 0.9); });
    var LONG = DS.map(function (d) { return d.filter(function (v) { return v > 10; }).length / d.length; });
    var FEN = Q.map(function (q) { return q[2] + 1.5 * (q[2] - q[0]); });
    var OUT = DS.map(function (d, i) { return d.filter(function (v) { return v > FEN[i]; }); });
    var BIN2 = T.range(12).map(function (b) { return FUK.filter(function (v) { return v >= 2 * b && v < 2 * b + 2; }).length; });
    var BIN10 = T.range(3).map(function (b) { return FUK.filter(function (v) { return v >= 10 * b && v < 10 * b + 10; }).length; });
    T.must(mean(SEN) === 6 && mean(FUK) === 6 && Q[0].join() === '5,6,7' && Q[1].join() === '2.25,4,6.75' &&
      P90[1].toFixed(1) === '18.5' && P90[0].toFixed(1) === '7.9' && LONG[1] === 0.15 && LONG[0] === 0 &&
      OUT[1].join() === '14,19,23' && OUT[0].length === 0 && T.sum(BIN2) === 20 && BIN2[1] === 7 && BIN10.join() === '17,2,1', 'averages-hide-shape');

    var X = T.lin(0, 25, 80, 460), ROW = [110, 230];
    var axis = function (y) {
      return T.ln('', 80, y + 10, 460, y + 10, 'tdataviz-ax') +
        [0, 5, 10, 15, 20, 25].map(function (v) { return T.txt('', X(v), y + 26, String(v), 'tdataviz-tx', 'middle'); }).join('');
    };
    var avg = T.txt('', 0, 36, '平均の保留時間（分）', 'tdataviz-ts') +
      DS.map(function (d, i) {
        var y = 70 + i * 60;
        return T.txt('', 92, y + 20, NM[i], 'tdataviz-tl', 'end') +
          T.rect('', 100, y, mean(d) * 50, 30, 'tdataviz-bar tdataviz-gx ' + (i ? 'tdataviz-or' : 'tdataviz-ok'), 3) +
          T.txt('', 106 + mean(d) * 50, y + 20, mean(d).toFixed(1) + ' 分', 'tdataviz-tv');
      }).join('');
    var strip = DS.map(function (d, i) {
      var seen = {};
      return T.txt('', 0, ROW[i] - 66, NM[i], 'tdataviz-tl') + axis(ROW[i]) +
        d.map(function (v) {
          var k = seen[v] = (seen[v] || 0) + 1;
          return T.dot('', X(v).toFixed(1), ROW[i] - (k - 1) * 9, 4, 'tdataviz-dot tdataviz-pop ' + (i ? 'tdataviz-or' : 'tdataviz-ok'));
        }).join('');
    }).join('');
    var marks = DS.map(function (d, i) {
      return T.ln('', X(mean(d)), ROW[i] - 60, X(mean(d)), ROW[i] + 10, 'tdataviz-dash') +
        T.txt('', X(mean(d)) + 4, ROW[i] - 52, '平均 ' + mean(d), 'tdataviz-ts') +
        T.ln('', X(Q[i][1]), ROW[i] - 44, X(Q[i][1]), ROW[i] + 10, 'tdataviz-dash tdataviz-teal') +
        T.txt('', X(Q[i][1]) - 4, ROW[i] - 36, '中央値 ' + Q[i][1], 'tdataviz-tc tdataviz-teal', 'end');
    }).join('');
    var box = DS.map(function (d, i) {
      var y = ROW[i] + 44, q = Q[i], lo = Math.min.apply(null, d), hi = Math.max.apply(null, d.filter(function (v) { return v <= FEN[i]; }));
      return T.ln('', X(lo), y, X(q[0]), y, 'tdataviz-ax') + T.ln('', X(q[2]), y, X(hi), y, 'tdataviz-ax') +
        T.ln('', X(lo), y - 6, X(lo), y + 6, 'tdataviz-ax') + T.ln('', X(hi), y - 6, X(hi), y + 6, 'tdataviz-ax') +
        T.rect('', X(q[0]).toFixed(1), y - 9, (X(q[2]) - X(q[0])).toFixed(1), 18, 'tdataviz-box ' + (i ? 'tdataviz-or' : 'tdataviz-ok'), 3) +
        T.ln('', X(q[1]), y - 9, X(q[1]), y + 9, 'tdataviz-ln tdataviz-thin tdataviz-teal') +
        OUT[i].map(function (v) { return T.dot('', X(v), y, 4, 'tdataviz-dot tdataviz-red'); }).join('');
    }).join('');
    var tail = T.rect('', X(10), 30, X(25) - X(10), 270, 'tdataviz-a-tail') + T.txt('', X(17.5), 46, '10分超', 'tdataviz-tc tdataviz-red', 'middle');
    var HY = T.lin(0, 8, 270, 70);
    var hist = function (bins, w) {
      return [0, 2, 4, 6, 8].map(function (v) { return T.ln('', 70, HY(v), 470, HY(v), 'tdataviz-gr') + T.txt('', 64, HY(v) + 4, String(v), 'tdataviz-tx', 'end'); }).join('') +
        bins.map(function (c, b) {
          var hy = c > 8 ? 8 : c;
          return T.rect('', (X(b * w) + 1).toFixed(1), HY(hy).toFixed(1), (X(w) - X(0) - 2).toFixed(1), (270 - HY(hy)).toFixed(1), 'tdataviz-bar tdataviz-gy tdataviz-or') +
            (c ? T.txt('', X(b * w + w / 2), HY(hy) - 6, String(c), 'tdataviz-tv', 'middle') : '');
        }).join('') +
        [0, 5, 10, 15, 20, 25].map(function (v) { return T.txt('', X(v), 288, String(v), 'tdataviz-tx', 'middle'); }).join('');
    };
    var h2 = T.txt('', 0, 36, '福岡 · 2分ごとのビンの通話数', 'tdataviz-ts') + hist(BIN2, 2);
    var h10 = T.txt('', 0, 36, '福岡 · 10分ごとのビンの通話数', 'tdataviz-ts') + hist(BIN10, 10) +
      T.txt('', 330, 100, '17（バーは8で切っています）', 'tdataviz-ts');

    var rows = [
      ['平均', '6.0', '6.0'], ['中央値', Q[0][1].toFixed(1), Q[1][1].toFixed(1)], ['中央の半分（IQR）', '5–7', '2.25–6.75'],
      ['p90（10人中9人はこれ未満）', P90[0].toFixed(1), P90[1].toFixed(1)], ['10分超', '0%', (100 * LONG[1]) + '%']
    ];
    var rid = rows.map(function (r, i) { return P + 'r' + i; });
    var tbl = '<div class="hd">保留時間（分）</div><table class="tdataviz-a-tbl"><tr><th></th><th>仙台</th><th>福岡</th></tr>' +
      rows.map(function (r, i) { return '<tr id="' + rid[i] + '"><td>' + r[0] + '</td><td class="r">' + r[1] + '</td><td class="r">' + r[2] + '</td></tr>'; }).join('') + '</table>';

    var G = ['avg', 'strip', 'marks', 'box', 'tail', 'h2', 'h10'].map(function (k) { return P + k; });
    var ALL = G.concat([P + 'card', P + 'n', P + 'moral']);
    var paint = T.paint(ALL);
    var draw = function (a, gs, nrows, note, moral) {
      paint(a, gs.split(' ').map(function (k) { return P + k; }).join(' ') + (nrows ? ' ' + P + 'card' : '') + (note ? ' ' + P + 'n' : '') + (moral ? ' ' + P + 'moral' : ''));
      rid.forEach(function (id, i) { if (i < nrows) a.show(id); else a.hide(id); });
      if (note) T.say(a, P + 'n', note[0], note[1]);
      a.text(P + 'title', gs.indexOf('h') === 0 ? '福岡の待ち時間は偏っています' : '2つのコールセンター、各20件の通話');
    };

    S.push({
      level: 'adv', id: 'averages-hide-shape', title: '平均は形を隠す', pillar: '分布', file: 'waits.py',
      tag: '平均が同じでも、2つのグループはまったく違うことがあります。<b>分布</b>を見せ、平均と一緒に中央値と裾の数字も報告しましょう。',
      code: [
        '# Kumo Telecom · minutes on hold, 20 callers per centre',
        'import statistics as st',
        'sendai  = [4,4,5,5,5,5,6,6,6,6,6,6,6,6,7,7,7,7,8,8]',
        'fukuoka = [1,1,2,2,2,3,3,3,3,4,4,4,5,5,6,7,9,14,19,23]',
        'print(st.mean(sendai), st.mean(fukuoka))      # 6 6: "the same"',
        'print(st.median(sendai), st.median(fukuoka))  # 6.0 4.0',
        'ax.hist(fukuoka, bins=range(0, 26, 2))        # 2-minute bins',
        'q = st.quantiles(fukuoka, n=4)                # [2.25, 4.0, 6.75]',
        'iqr = q[2] - q[0]                             # 4.5',
        'outliers = [v for v in fukuoka if v > q[2] + 1.5 * iqr]  # [14, 19, 23]',
        'p90 = st.quantiles(fukuoka, n=10)[-1]         # 18.5',
        'share_long = sum(v > 10 for v in fukuoka) / len(fukuoka)  # 0.15'
      ].join('\n'),
      html:
        I(P + 'chart', 16, 16, T.svg(480, 310, T.txt(P + 'title', 0, 16, '2つのコールセンター、各20件の通話', 'tdataviz-tt') +
          T.g(G[4], 'hidden', tail) + T.g(G[0], 'hidden', avg) + T.g(G[1], 'hidden', strip) + T.g(G[2], 'hidden', marks) + T.g(G[3], 'hidden', box) +
          T.g(G[5], 'hidden', h2) + T.g(G[6], 'hidden', h10)), { w: 480, h: 310 }) +
        I(P + 'card', 516, 16, tbl, { w: 268, cls: 'card gray hidden' }) +
        T.note(P + 'n', 16, 340, 768) +
        T.moral(P + 'moral', 398, 'ばらつきを見せ、中央値と裾を報告する'),
      steps: [
        { line: [0, 4], say: '2つのコールセンターは、どちらも<b>平均</b>待ち時間が6.0分です。KPIのスライドでは同じに見えます。', run: function (a) {
          draw(a, 'avg', 1);
        }, wait: 3400 },
        { line: [2, 3], say: '次に<b>すべての通話</b>を点で描きます。仙台は6分の周りに集まっています。福岡はばらばらで、多くは数分ですが、とても長く待つ人もいます。', run: function (a) {
          draw(a, 'strip', 1);
        }, wait: 3800 },
        { line: [5], say: '福岡の<b>中央値</b>（真ん中の人）は4分です。ごく一部のとても長い待ちが、平均を6分まで引き上げています。', run: function (a) {
          draw(a, 'strip marks', 2);
        }, wait: 3600 },
        { line: [6], say: '<b>ヒストグラム</b>はビンごとの通話数を数えます。福岡の形は偏っていて、2〜4分に大きな山があり、右に長い裾があります。', run: function (a) {
          draw(a, 'h2', 2);
        }, wait: 3600 },
        { line: [6], say: '<b>ビンの幅</b>に注意しましょう。10分のビンでは、山と谷が1本の高いバーに消えてしまいます。決める前にいくつかの幅を試します。', run: function (a) {
          draw(a, 'h10', 2, ['amber', '広すぎると形が隠れ、狭すぎるとノイズがとげに見えます。人がその数字を考えるときの単位に合わせて幅を選びます（ここでは2分）。']);
        }, wait: 4000 },
        { line: [7, 8, 9], say: '<b>箱ひげ図</b>は各グループを要約します。箱は中央の半分（IQR）、線は中央値、1.5 × IQRより外の点は外れ値です。', run: function (a) {
          draw(a, 'strip box', 3);
        }, wait: 4000 },
        { line: [10, 11], say: '<b>裾</b>に名前を付けます。福岡では15%が10分超待ち、10人中9人は18.5分未満です。仙台で10分を超えた人はいません。', run: function (a) {
          draw(a, 'tail strip box', 5);
        }, wait: 4000 },
        { line: [4, 5, 10, 11], say: 'だから平均だけでなく、典型的なケースには<b>中央値</b>、悪いケースには<b>p90</b>や上限を超えた割合を報告します。', run: function (a) {
          draw(a, 'tail strip box', 5, ['green', 'お客様は長い待ちを覚えています。「90%を10分以内に応答」のようなサービス目標なら、平均が隠すものを捉えられます。']);
        }, wait: 3800 },
        { line: [2, 3, 6], say: '平均は同じでも、体験は違います。分布を見せ、真ん中と裾を報告しましょう。', run: function (a) {
          draw(a, 'tail strip box', 5, null, true);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Normalise before you compare ======================= */
  (function () {
    var P = 'tdataviz-a2-';
    var CITY = ['東京', '大阪', '名古屋', '福岡', '札幌'];
    var RIDES = [480000, 210000, 120000, 90000, 40000];
    var INC = [192, 105, 72, 27, 36];
    var RATE = INC.map(function (v, i) { return v / RIDES[i] * 10000; });
    var BYINC = [0, 1, 2, 3, 4].sort(function (x, y) { return INC[y] - INC[x]; });
    var BYRATE = [0, 1, 2, 3, 4].sort(function (x, y) { return RATE[y] - RATE[x]; });
    var TOK = [400, 410, 425, 440, 460, 480], FUK = [50, 56, 63, 72, 80, 90];   /* rides, thousand, Jan–Jun */
    var IDX = function (s) { return s.map(function (v) { return v / s[0] * 100; }); };
    var USERS = T.range(10).map(function (q) { return 1000 * Math.pow(2, q); });
    T.must(RATE.map(function (r) { return r.toFixed(1); }).join() === '4.0,5.0,6.0,3.0,9.0' && BYINC.join() === '0,1,2,4,3' &&
      BYRATE.join() === '4,2,1,0,3' && IDX(TOK)[5] === 120 && IDX(FUK)[5] === 180 && USERS[9] === 512000, 'normalise-before-compare');

    var row = function (k) { return 'translate(0px,' + (50 + k * 46) + 'px)'; };
    var bars = CITY.map(function (c, i) {
      return '<g id="' + P + 'g' + i + '" style="transform:' + row(BYINC.indexOf(i)) + '">' +
        T.txt('', 92, 20, c, 'tdataviz-tl', 'end') +
        T.rect(P + 'b' + i, 100, 4, INC[i] * 1.4, 24, 'tdataviz-bar tdataviz-ok', 3) +
        T.txt(P + 'v' + i, 106 + INC[i] * 1.4, 21, String(INC[i]), 'tdataviz-tv') +
        T.txt(P + 'w' + i, 556, 21, T.comma(RIDES[i]) + ' 回', 'tdataviz-tx', 'end') +
        '</g>';
    }).join('');
    var setBars = function (a, rate) {
      var order = rate ? BYRATE : BYINC;
      CITY.forEach(function (c, i) {
        var w = rate ? RATE[i] * 24 : INC[i] * 1.4;
        a.css(P + 'g' + i, 'transform', row(order.indexOf(i)));
        a.css(P + 'b' + i, 'width', w + 'px');
        a.css(P + 'v' + i, 'transform', 'translate(' + (w - INC[i] * 1.4) + 'px,0px)');
        a.text(P + 'v' + i, rate ? RATE[i].toFixed(1) : String(INC[i]));
        T.tone(a, P + 'b' + i, rate && i === 4 ? 'tdataviz-ver' : !rate && i === 0 ? 'tdataviz-ver' : 'tdataviz-ok');
      });
    };
    var lx = function (k) { return 70 + k * 76; };
    var ya = T.lin(0, 500, 270, 50), yi = T.lin(80, 200, 270, 50);
    var lineChart = function (yf, ticks, fmt, tok, fuk, sub) {
      return T.txt('', 0, 36, sub, 'tdataviz-ts') +
        ticks.map(function (v) { return T.ln('', 60, yf(v), 460, yf(v), 'tdataviz-gr') + T.txt('', 54, yf(v) + 4, fmt(v), 'tdataviz-tx', 'end'); }).join('') +
        ['1月', '2月', '3月', '4月', '5月', '6月'].map(function (m, k) { return T.txt('', lx(k), 290, m, 'tdataviz-tx', 'middle'); }).join('') +
        T.path('', T.pts(tok.map(function (v, k) { return [lx(k), yf(v)]; })), 'tdataviz-ln tdataviz-draw tdataviz-ok') +
        T.path('', T.pts(fuk.map(function (v, k) { return [lx(k), yf(v)]; })), 'tdataviz-ln tdataviz-draw tdataviz-or') +
        T.txt('', lx(5) + 8, yf(tok[5]) + 4, '東京 ' + fmt(tok[5]), 'tdataviz-tc tdataviz-ok') +
        T.txt('', lx(5) + 8, yf(fuk[5]) + 4, '福岡 ' + fmt(fuk[5]), 'tdataviz-tc tdataviz-or');
    };
    var abs = lineChart(ya, [0, 100, 200, 300, 400, 500], function (v) { return String(v); }, TOK, FUK, '月間の乗車回数（千回）');
    var idx = lineChart(yi, [80, 100, 120, 140, 160, 180, 200], function (v) { return String(Math.round(v)); }, IDX(TOK), IDX(FUK), '乗車回数の指数（1月 = 100）') +
      T.ln('', 60, yi(100), 460, yi(100), 'tdataviz-gr tdataviz-heavy');
    var qx = function (q) { return 70 + q * 42; };
    var yl = T.lin(0, 600000, 270, 50), yg = function (v) { return 270 - (Math.log10(v) - 3) / 3 * 220; };
    var QL = T.range(10).map(function (q) { return q % 2 ? '' : 'Q' + (q % 4 + 1) + "'" + (24 + Math.floor(q / 4)); });
    var growth = function (yf, ticks, sub) {
      return T.txt('', 0, 36, sub, 'tdataviz-ts') +
        ticks.map(function (t) { return T.ln('', 60, yf(t[0]), 470, yf(t[0]), 'tdataviz-gr') + T.txt('', 54, yf(t[0]) + 4, t[1], 'tdataviz-tx', 'end'); }).join('') +
        QL.map(function (l, q) { return l ? T.txt('', qx(q), 290, l, 'tdataviz-tx', 'middle') : ''; }).join('') +
        T.path('', T.pts(USERS.map(function (v, q) { return [qx(q), yf(v)]; })), 'tdataviz-ln tdataviz-draw tdataviz-teal') +
        USERS.map(function (v, q) { return T.dot('', qx(q), yf(v).toFixed(1), 3.5, 'tdataviz-dot tdataviz-teal'); }).join('');
    };
    var lin = growth(yl, [[0, '0'], [200000, '200k'], [400000, '400k'], [600000, '600k']], 'アプリ利用者数 · 線形スケール');
    var lg = growth(yg, [[1000, '1k'], [10000, '10k'], [100000, '100k'], [1000000, '1M']], 'アプリ利用者数 · 対数スケール（1目盛り ×10）');

    var G = ['bars', 'abs', 'idx', 'lin', 'log'].map(function (k) { return P + k; });
    var ws = CITY.map(function (c, i) { return P + 'w' + i; });
    var ALL = G.concat([P + 'n', P + 'moral']);
    var paint = T.paint(ALL);
    var TITLE = { bars: '都市別のスクーター事故件数 · 2025年', abs: 'どちらの都市が速く伸びている？', idx: 'どちらの都市が速く伸びている？', lin: '四半期ごとに倍増する利用者数', log: '四半期ごとに倍増する利用者数' };
    var draw = function (a, g, o) {
      o = o || {};
      paint(a, P + g + (o.note ? ' ' + P + 'n' : '') + (o.moral ? ' ' + P + 'moral' : ''));
      setBars(a, !!o.rate);
      if (o.rides) a.show(ws); else a.hide(ws);
      a.text(P + 'title', TITLE[g]);
      a.text(P + 'sub', g !== 'bars' ? '' : o.rate ? '1万回の乗車あたりの事故件数' : '事故件数');
      if (o.note) T.say(a, P + 'n', o.note[0], o.note[1]);
    };

    S.push({
      level: 'adv', id: 'normalise-before-compare', title: '比べる前に正規化する', pillar: 'スケール', file: 'normalise.py',
      tag: '生の合計は主に<b>規模</b>を表します。単位あたりの率で比べ、成長は共通の起点で指数化し、値が掛け算で増えるときは対数スケールを使います。',
      code: [
        '# Hop Scooters · incidents and rides by city (2025)',
        'rides = {"Tokyo": 480_000, "Osaka": 210_000, "Nagoya": 120_000,',
        '         "Fukuoka": 90_000, "Sapporo": 40_000}',
        'incidents = {"Tokyo": 192, "Osaka": 105, "Nagoya": 72, "Fukuoka": 27, "Sapporo": 36}',
        'rate = {c: incidents[c] / rides[c] * 10_000 for c in rides}',
        'print(max(rate, key=rate.get), rate["Sapporo"])   # Sapporo 9.0',
        'tokyo   = [400, 410, 425, 440, 460, 480]   # rides, thousand',
        'fukuoka = [50, 56, 63, 72, 80, 90]',
        'index = lambda s: [round(v / s[0] * 100) for v in s]',
        'print(index(tokyo)[-1], index(fukuoka)[-1])  # 120 180',
        'users = [1_000 * 2**q for q in range(10)]  # doubles each quarter',
        'ax.set_yscale("log")                       # equal steps = equal ratios'
      ].join('\n'),
      html:
        I(P + 'chart', 16, 16, T.svg(560, 310, T.txt(P + 'title', 0, 16, '都市別のスクーター事故件数 · 2025年', 'tdataviz-tt') + T.txt(P + 'sub', 0, 36, '事故件数', 'tdataviz-ts') +
          T.g(G[0], 'hidden', bars) + T.g(G[1], 'hidden', abs) + T.g(G[2], 'hidden', idx) + T.g(G[3], 'hidden', lin) + T.g(G[4], 'hidden', lg)), { w: 560, h: 310 }) +
        I(P + 'card', 596, 26, '<div class="hd">何で割るか</div><ul><li><b>率</b>：÷ 乗車回数、利用者、人口</li><li><b>指数</b>：÷ 最初の値 × 100</li>' +
          '<li><b>構成比</b>：÷ 合計</li><li><b>対数スケール</b>：値が掛け算で増えるとき</li></ul>', { w: 188, cls: 'card blue tdataviz-list' }) +
        T.note(P + 'n', 16, 340, 768) +
        T.moral(P + 'moral', 398, '比べる前に、正しい基準で割る'),
      steps: [
        { line: [0, 3], say: '都市別の事故件数では、東京が圧倒的に多いです。では、東京がいちばん危険な場所でしょうか？', run: function (a) {
          draw(a, 'bars');
        }, wait: 3400 },
        { line: [1, 2], say: '<b>分母</b>を見ましょう。東京は乗車回数も札幌の12倍あります。大都市は何でも多いのです。', run: function (a) {
          draw(a, 'bars', { rides: true });
        }, wait: 3600 },
        { line: [4, 5], say: '割り算します：<b>1万回の乗車あたり</b>の事故件数。順位が逆転し、札幌が最も高く（9.0）、東京は4位（4.0）です。', run: function (a) {
          draw(a, 'bars', { rate: true, rides: true });
        }, wait: 3800 },
        { line: [4], say: '小さな母数は<b>ぶれやすい</b>です。札幌の率は36件の事故にもとづいています。率の横に件数を示し、行動する前に数か月見守りましょう。', run: function (a) {
          draw(a, 'bars', { rate: true, rides: true, note: ['amber', '率の安定性は件数しだいです。数十件しかなければ、1週間悪いだけで大きく動きます。'] });
        }, wait: 4000 },
        { line: [6, 7], say: '成長にも同じ落とし穴があります。1つの軸では東京の線が上がり、福岡は数字が小さいため<b>平ら</b>に見えます。', run: function (a) {
          draw(a, 'abs');
        }, wait: 3600 },
        { line: [8, 9], say: '両方を1月 = 100で<b>指数化</b>します。これで成長を比べられます。福岡は80%、東京は20%伸びました。', run: function (a) {
          draw(a, 'idx');
        }, wait: 3600 },
        { line: [10], say: '値が<b>掛け算</b>で増えるとき、線形の軸は初期の動きを隠します。利用者は毎四半期倍増していますが、最初の5四半期は底に張り付いています。', run: function (a) {
          draw(a, 'lin');
        }, wait: 3600 },
        { line: [11], say: '<b>対数スケール</b>では、各目盛りが1つ下の10倍です。一定の倍増は直線になり、減速すれば曲がりとして見えます。', run: function (a) {
          draw(a, 'log', { note: ['blue', '対数軸ははっきりラベルを付けます（1k、10k、100k）。多くの読み手は線形だと思い込み、対数スケールでは大きな差が小さく見えます。'] });
        }, wait: 4200 },
        { line: [4, 8, 11], say: '比べる前に、正しい基準は何かを問いましょう。規模には率、成長には指数、掛け算には対数スケールです。', run: function (a) {
          draw(a, 'bars', { rate: true, rides: true, moral: true });
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Show uncertainty ======================= */
  (function () {
    var P = 'tdataviz-a3-';
    var NM = ['恵比寿', '目黒', '銀座', '新宿'];
    var K = [18, 51, 328, 234], N = [20, 60, 400, 300];       /* satisfied replies / all replies */
    var Z = 1.96;
    var PR = K.map(function (k, i) { return k / N[i]; });
    var NORM = PR.map(function (p, i) { var m = Z * Math.sqrt(p * (1 - p) / N[i]); return [p - m, p + m]; });
    var WIL = PR.map(function (p, i) {
      var n = N[i], d = 1 + Z * Z / n, c = (p + Z * Z / (2 * n)) / d, h = Z * Math.sqrt(p * (1 - p) / n + Z * Z / (4 * n * n)) / d;
      return [c - h, c + h];
    });
    var pct = function (v) { return (100 * v).toFixed(1); };
    T.must(PR.map(function (p) { return Math.round(100 * p); }).join() === '90,85,82,78' &&
      pct(NORM[0][0]) === '76.9' && pct(NORM[0][1]) === '103.1' && pct(WIL[0][0]) === '69.9' && pct(WIL[0][1]) === '97.2' &&
      pct(NORM[2][1] - PR[2]) === '3.8' && pct(NORM[1][1] - PR[1]) === '9.0', 'show-uncertainty');

    var ROW = [70, 130, 190, 250];
    var XB = T.lin(0, 100, 120, 460), XD = T.lin(60, 100, 120, 460);
    var bars = NM.map(function (n, i) {
      return T.rect('', 120, ROW[i] - 12, (XB(100 * PR[i]) - 120).toFixed(1), 24, 'tdataviz-bar tdataviz-gx ' + (i ? 'tdataviz-ok' : 'tdataviz-or'), 3) +
        T.txt('', XB(100 * PR[i]) + 6, ROW[i] + 4, Math.round(100 * PR[i]) + '%', 'tdataviz-tv');
    }).join('') + [0, 50, 100].map(function (v) { return T.txt('', XB(v), 290, v + '%', 'tdataviz-tx', 'middle'); }).join('');
    var names = NM.map(function (n, i) {
      return T.txt('', 108, ROW[i] + 1, n, 'tdataviz-tl', 'end') + T.txt(P + 'n' + i, 108, ROW[i] + 15, 'n = ' + N[i], 'tdataviz-tx', 'end');
    }).join('');
    var dots = [60, 70, 80, 90, 100].map(function (v) { return T.ln('', XD(v), 46, XD(v), 274, 'tdataviz-gr') + T.txt('', XD(v), 290, v + '%', 'tdataviz-tx', 'middle'); }).join('') +
      NM.map(function (n, i) {
        return T.rect(P + 'ci' + i, XD(100 * NORM[i][0]).toFixed(1), ROW[i] - 2, (XD(100 * NORM[i][1]) - XD(100 * NORM[i][0])).toFixed(1), 4, 'tdataviz-bar tdataviz-a-ci ' + (i ? 'tdataviz-ok' : 'tdataviz-or'), 2) +
          T.dot('', XD(100 * PR[i]).toFixed(1), ROW[i], 6, 'tdataviz-dot ' + (i ? 'tdataviz-ok' : 'tdataviz-or'));
      }).join('') +
      T.g(P + 'band', 'hidden', T.rect('', XD(100 * NORM[0][0]).toFixed(1), 40, (XD(100 * Math.min(NORM[0][1], 1)) - XD(100 * NORM[0][0])).toFixed(1), 240, 'tdataviz-a-band')) +
      T.g(P + 'over', 'hidden', T.rect('', XD(100), ROW[0] - 10, XD(100 * NORM[0][1]) - XD(100), 20, 'tdataviz-a-over') +
        T.txt('', XD(100), ROW[0] - 16, '簡易式では上限103.1%', 'tdataviz-bad', 'end'));
    var setCI = function (a, show, wilson) {
      NM.forEach(function (n, i) {
        var r = wilson ? WIL[i] : NORM[i];
        a.css(P + 'ci' + i, 'x', XD(100 * r[0]).toFixed(1) + 'px');
        a.css(P + 'ci' + i, 'width', (show ? XD(100 * r[1]) - XD(100 * r[0]) : 0).toFixed(1) + 'px');
      });
    };
    /* forecast: 8 months of history + 4 months ahead (illustrative bands) */
    var HIST = [120, 124, 123, 128, 131, 130, 135, 138], FC = [141, 144, 147, 150], B80 = [4, 6, 8, 10], B95 = [6, 9, 12, 15];
    var fx = function (k) { return 50 + k * 36; }, fy = T.lin(100, 170, 280, 50);
    var band = function (w) {
      var up = FC.map(function (v, k) { return [fx(8 + k), fy(v + w[k])]; }), dn = FC.map(function (v, k) { return [fx(8 + k), fy(v - w[k])]; }).reverse();
      return T.pts([[fx(7), fy(HIST[7])]].concat(up, dn, [[fx(7), fy(HIST[7])]])) + ' Z';
    };
    var fc = [100, 120, 140, 160].map(function (v) { return T.ln('', 40, fy(v), 470, fy(v), 'tdataviz-gr') + T.txt('', 34, fy(v) + 4, String(v), 'tdataviz-tx', 'end'); }).join('') +
      T.g(P + 'b95', 'hidden', '<path class="tdataviz-a-fan" d="' + band(B95) + '"/>' + T.txt('', fx(11) + 6, fy(FC[3] + B95[3]) + 4, '95%', 'tdataviz-tx')) +
      T.g(P + 'b80', 'hidden', '<path class="tdataviz-a-fan tdataviz-a-fan2" d="' + band(B80) + '"/>' + T.txt('', fx(11) + 6, fy(FC[3] + B80[3]) + 4, '80%', 'tdataviz-tx')) +
      T.path('', T.pts(HIST.map(function (v, k) { return [fx(k), fy(v)]; })), 'tdataviz-ln tdataviz-ok') +
      '<path class="tdataviz-dash tdataviz-ok" d="' + T.pts([[fx(7), fy(HIST[7])]].concat(FC.map(function (v, k) { return [fx(8 + k), fy(v)]; }))) + '"/>' +
      T.ln('', fx(7), 50, fx(7), 280, 'tdataviz-gr tdataviz-heavy') + T.txt('', fx(7) - 4, 62, '実績', 'tdataviz-tx', 'end') + T.txt('', fx(7) + 4, 62, '予測', 'tdataviz-tx') +
      T.txt(P + 'one', fx(11), fy(FC[3]) - 10, '150', 'tdataviz-tc tdataviz-ok', 'middle');

    var G = ['bars', 'dots', 'fc'].map(function (k) { return P + k; });
    var nids = NM.map(function (n, i) { return P + 'n' + i; });
    var ALL = G.concat([P + 'names', P + 'card', P + 'n', P + 'moral']);
    var paint = T.paint(ALL);
    var draw = function (a, g, o) {
      o = o || {};
      paint(a, P + g + (g !== 'fc' ? ' ' + P + 'names' : '') + (o.card ? ' ' + P + 'card' : '') + (o.note ? ' ' + P + 'n' : '') + (o.moral ? ' ' + P + 'moral' : ''));
      if (o.ns) a.show(nids); else a.hide(nids);
      setCI(a, !!o.ci, !!o.wil);
      if (o.band) a.show(P + 'band'); else a.hide(P + 'band');
      if (o.over) a.show(P + 'over'); else a.hide(P + 'over');
      if (o.fan) a.show(P + 'b80 ' + P + 'b95'); else a.hide(P + 'b80 ' + P + 'b95');
      if (o.fan) a.hide(P + 'one'); else a.show(P + 'one');
      a.text(P + 'title', g === 'fc' ? '月間売上の予測（百万円）' : '店舗別「満足」と答えた客の割合');
      if (o.note) T.say(a, P + 'n', o.note[0], o.note[1]);
    };

    S.push({
      level: 'adv', id: 'show-uncertainty', title: '不確かさを正直に見せる', pillar: '不確かさ', file: 'uncertainty.py',
      tag: '標本や予測からの数字は点ではなく<b>幅</b>です。標本サイズと区間を示し、誰もノイズで順位を付けないようにします。',
      code: [
        '# Kaede Cafe · survey: share of customers "satisfied", by store',
        'import math',
        'survey = {"Ebisu": (18, 20), "Meguro": (51, 60),',
        '          "Ginza": (328, 400), "Shinjuku": (234, 300)}',
        'def normal_ci(k, n, z=1.96):            # quick 95% interval',
        '    p = k / n; m = z * math.sqrt(p * (1 - p) / n)',
        '    return p - m, p + m',
        'print(normal_ci(18, 20))   # (0.769, 1.031): past 100%!',
        'def wilson_ci(k, n, z=1.96):            # better for small n',
        '    p = k / n; d = 1 + z*z / n',
        '    c = (p + z*z / (2*n)) / d',
        '    h = z * math.sqrt(p*(1-p)/n + z*z / (4*n*n)) / d',
        '    return c - h, c + h',
        'print(wilson_ci(18, 20))   # (0.699, 0.972)',
        'ax.fill_between(months, lo95, hi95, alpha=.15)  # forecast band'
      ].join('\n'),
      html:
        I(P + 'chart', 16, 16, T.svg(500, 310, T.txt(P + 'title', 0, 16, '店舗別「満足」と答えた客の割合', 'tdataviz-tt') +
          T.g(G[0], 'hidden', bars) + T.g(G[1], 'hidden', dots) + T.g(P + 'names', 'hidden', names) + T.g(G[2], 'hidden', fc)), { w: 500, h: 310 }) +
        I(P + 'card', 540, 26, '<div class="hd">95%区間</div><div class="tdataviz-a-f">p ± 1.96 × √(p(1−p)/n)</div>' +
          '<div class="field"><i>恵比寿、n=20</i><b>±13.1</b></div><div class="field"><i>目黒、n=60</i><b>±9.0</b></div>' +
          '<div class="field"><i>銀座、n=400</i><b>±3.8</b></div><div class="tdataviz-sml2">回答4倍 → 幅は半分</div>',
          { w: 244, cls: 'card blue hidden' }) +
        T.note(P + 'n', 16, 340, 768) +
        T.moral(P + 'moral', 398, '点だけでなく、幅を見せる'),
      steps: [
        { line: [0, 2, 3], say: '顧客アンケートで4つのカフェを順位付けしました。<b>恵比寿</b>が満足90%でトップです。店長を表彰すべきでしょうか？', run: function (a) {
          draw(a, 'bars');
        }, wait: 3400 },
        { line: [2, 3], say: '<b>標本サイズ</b>を示します。恵比寿の回答は20件だけ、銀座は400件です。不満な客が2人いれば恵比寿は10ポイント動きます。', run: function (a) {
          draw(a, 'bars', { ns: true });
        }, wait: 3600 },
        { line: [2, 3], say: '<b>点</b>に切り替えます。点は長さではなく位置で読むので、軸を60〜100%に拡大して差に余裕を持たせられます。', run: function (a) {
          draw(a, 'dots', { ns: true });
        }, wait: 3600 },
        { line: [4, 5, 6], say: '各点に<b>95%区間</b>を付けます。標本が小さいほど幅は広く、銀座は±3.8ポイント、恵比寿は±13.1ポイントです。', run: function (a) {
          draw(a, 'dots', { ns: true, ci: true, card: true });
        }, wait: 4000 },
        { line: [7], say: '恵比寿の区間は他のすべての店と<b>重なって</b>います。このデータでは恵比寿が明らかに最善とは言えず、たまたま運がよかっただけかもしれません。', run: function (a) {
          draw(a, 'dots', { ns: true, ci: true, card: true, band: true });
        }, wait: 3800 },
        { line: [7, 8, 9, 10, 11, 12, 13], say: 'さらに簡易式では恵比寿が<b>100%</b>を超えてしまい、ありえません。小さな標本や0%・100%に近い割合では、Wilson区間なら範囲内に収まります：69.9〜97.2%。', run: function (a) {
          draw(a, 'dots', { ns: true, ci: true, wil: true, card: true, over: true });
        }, wait: 4400 },
        { line: [14], say: '予測にも同じ問題があります。<b>150</b>への1本の破線は正確そうに見えますが、来月を1円単位で知っている人はいません。', run: function (a) {
          draw(a, 'fc');
        }, wait: 3600 },
        { line: [14], say: '<b>ファンチャート</b>を描きます。95%の帯の中に80%の帯を重ね、先に行くほど広げます。読み手は最良の推定とその確かさの両方を見られます。', run: function (a) {
          draw(a, 'fc', { fan: true, note: ['blue', 'ここの帯は説明用です。実務では予測モデルや、過去の予測がどれだけ外れたかから求めます。'] });
        }, wait: 4200 },
        { line: [4, 8, 14], say: '標本と予測は幅です。<b>n</b>を示し、区間を描き、データが区別できないものに順位を付けないでください。', run: function (a) {
          draw(a, 'dots', { ns: true, ci: true, wil: true, card: true, moral: true });
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'averages-hide-shape': {
      facts: [
        ['平均と中央値', '平均は極端な値に引っ張られ、中央値は真ん中の値なので影響を受けにくい'],
        ['歪み（スキュー）', '片側に長い裾があること。右に歪んだデータ（待ち時間、価格、所得）では平均 > 中央値'],
        ['ヒストグラム', 'ビンごとの件数。ビンの幅で見える形が変わる'],
        ['箱ひげ図', '箱 = 中央の半分（Q1〜Q3）、線 = 中央値、ひげは1.5 × IQR以内の最後の点まで'],
        ['パーセンタイル（p90）', '全体の90%がそれより下になる値。「悪いケース」のよい指標']
      ],
      pitfalls: [
        '待ち時間や配送日数のような偏った指標で、平均だけを報告する。',
        '他を試さずに1つのビン幅を選ぶ。',
        'ごく小さな標本に箱ひげ図を使う。5点なら点そのものを見せる。',
        '四分位の計算方法によって数字は少し変わる。使ったツールを明記する。'
      ],
      uses: [
        '「90%の電話を10分以内に応答」のようなサービス目標。',
        '平均ではなくp50、p90、p99を表示するレイテンシのダッシュボード。',
        '箱ひげ図やドットストリップで、グループ間の給与や価格の幅を比べる。'
      ],
      interview: [
        { q: '2つのチームの平均配送時間が同じです。それでもどう違いうるでしょうか？', a: 'ばらつきや形が違うことがあります。一方は安定していて、もう一方には大幅な遅れの長い裾があるかもしれません。分布を描き、中央値とp90を比べます。' },
        { q: '中央値が平均より適しているのはどんなときですか？', a: '所得、価格、待ち時間のようにデータが偏っているか外れ値があるときです。中央値は典型的なケースを示します。' }
      ]
    },
    'normalise-before-compare': {
      facts: [
        ['率', '件数を暴露量（乗車回数、利用者、人口）で割ったもの。1,000や10,000あたりが多い'],
        ['指数', '各値 ÷ 基準期の値 × 100。どの系列も100から始まる'],
        ['対数スケール', '等しい距離は等しい比率（1目盛り ×10）。一定の成長率は直線になる'],
        ['分母', '割る基準。問いに合うものを選ぶ（乗車ごと、km ごと、時間ごと）'],
        ['小さな数', '少ない件数にもとづく率は大きく振れる。件数も示す']
      ],
      pitfalls: [
        '人が多く住む場所を示すだけの、生の合計の地図や順位。',
        '祝日やストライキなど、特殊な基準月で指数化し、その後のすべての値がゆがむ。',
        '明確なラベルのない対数軸。読み手は線形だと思い込む。',
        '利用者あたりとセッションあたりのように、分母の違う率を比べる。'
      ],
      uses: [
        'チーム間を公平に比べるための、1,000件あたりの事故・不良・解約率。',
        '製品、地域、株価の成長を比べる指数チャート。',
        '利用者の増加、感染症など、掛け算で増えるものには対数スケール。'
      ],
      interview: [
        { q: '地域Aの苦情がいちばん多いです。まず何を確認しますか？', a: '分母です。注文あたり・顧客あたりの苦情件数を見ます。大きな地域は普通、何でも多いからです。' },
        { q: '対数スケールはいつ使いますか？', a: '値が何桁にもまたがるときや、割合で成長するときです。等しい比率が等しく見えます。軸ははっきりラベルを付けます。' }
      ]
    },
    'show-uncertainty': {
      facts: [
        ['標本サイズ（n）', '数字がいくつの観測にもとづくか。アンケート結果の横に示す'],
        ['95%区間', '何度も標本を取れば、そうした区間の約95%が真の値を含むように作った幅'],
        ['正規近似（Wald）区間', 'p ± 1.96 √(p(1−p)/n)。簡単だが、小さなnやpが0か1に近いときは不正確'],
        ['Wilson区間', '割合のためのよりよい区間で、0%〜100%の間に収まる'],
        ['ファンチャート', '予測の周りに重ねた帯で、先の期間ほど広がる']
      ],
      pitfalls: [
        '区間が大きく重なるグループに順位を付け、ノイズを表彰してしまう。',
        '区間の重なりを「差がない」証拠と読む。このデータでははっきり区別できない、というだけの意味。',
        '帯のない、自信満々の1本の線で描いた予測。',
        '何を表すか（標準誤差、95%区間、最小〜最大）の注記がないエラーバー。'
      ],
      uses: [
        '顧客アンケートによる店舗やチームのランキング表。',
        '2つの割合をそのまま並べるのではなく、差の区間として示すA/Bテストの結果。',
        '計画会議で、売上や需要の予測をファンチャートで示す。'
      ],
      interview: [
        { q: 'アンケート回答20件の店舗がトップスコアです。どう示しますか？', a: '各店舗のnと区間を示します。回答20件では区間が広いので、まだ他の店と区別できないと伝えます。' },
        { q: 'エラーバーには必ず何を添えるべきですか？', a: '何を表すか（例：95%区間）の注記と、その背後にある標本サイズです。' }
      ]
    }
  });
})();
