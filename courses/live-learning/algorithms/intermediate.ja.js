/* Algorithms track — Intermediate lessons: Big-O, DFS & topological sort, two pointers / sliding window, greedy.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed by running the algorithm on the fixed data below (with checks that
 * throw if they drift), and each step renders a complete state, so fast-forward (a.instant) lands on
 * the same picture as live playback. Element ids and classes are prefixed dal-m- (CSS: intermediate.css);
 * shared track classes (cell, node, idx, ptr, range, card, chip) come from track.css / style.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* change text only when it differs (flashes the change during live play) */
  var put = function (a, id, html) { var e = a.el(id); if (e && e.innerHTML !== html) a.set(id, html); };
  /* render frames F[from..to]: the first now, the rest every `gap` ms */
  var play = function (a, render, F, list, gap) {
    list.forEach(function (fr, k) { if (!k) render(a, fr); else a.later(k * gap, function () { render(a, fr); }); });
  };
  var fmt = function (v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var check = function (ok, what) { if (!ok) throw new Error('algorithms intermediate: ' + what); };

  var S = [];

  /* ======================= M1. Big-O: counting steps ======================= */
  /* the same loops as the Java code, counting one step per innermost iteration */
  var halvings = function (n) { var c = 0; for (var i = n; i > 1; i = Math.floor(i / 2)) c++; return c; };
  var BO_F = [
    { o: 'O(1)', d: '配列の添字アクセス', t: 'green', loop: function () { return 1; }, big: function () { return 1; } },
    { o: 'O(log n)', d: '二分探索', t: 'blue', loop: halvings, big: halvings },
    { o: 'O(n)', d: '線形探索', t: 'purple', loop: function (n) { var c = 0; for (var i = 0; i < n; i++) c++; return c; }, big: function (n) { return n; } },
    { o: 'O(n log n)', d: 'マージソート', t: 'amber',
      loop: function (n) { var c = 0; for (var i = 0; i < n; i++) for (var j = n; j > 1; j = Math.floor(j / 2)) c++; return c; },
      big: function (n) { return n * halvings(n); } },
    { o: 'O(n²)', d: 'バブルソート', t: 'red',
      loop: function (n) { var c = 0; for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) c++; return c; },
      big: function (n) { return n * n; } }
  ];
  var BO_N = [8, 16, 64];
  var BO_V = BO_F.map(function (f) { return BO_N.map(function (n) { return f.loop(n); }); });
  BO_F.forEach(function (f, k) { BO_N.forEach(function (n, c) { check(f.big(n) === BO_V[k][c], 'big-o closed form'); }); });
  check(BO_V.map(function (r) { return r.join('/'); }).join(' ') === '1/1/1 3/4/6 8/16/64 24/64/384 64/256/4096', 'big-o counts');
  var BO_M = 1000000;
  var BO_BIG = BO_F.map(function (f) { return f.big(BO_M); });   /* steps at n = 1,000,000 */
  check(BO_BIG[1] === 19 && BO_BIG[3] === 19000000 && BO_BIG[4] === 1e12, 'big-o million');
  /* 1 step = 1 nanosecond */
  var boTime = function (ns) {
    if (ns < 1e3) return ns + ' ns';
    if (ns < 1e6) return +(ns / 1e3).toFixed(1) + ' µs';
    if (ns < 1e9) return +(ns / 1e6).toFixed(1) + ' ms';
    if (ns < 60e9) return +(ns / 1e9).toFixed(1) + ' s';
    return +(ns / 60e9).toFixed(1) + ' min';
  };
  check(boTime(BO_BIG[4]) === '16.7 min' && boTime(BO_BIG[3]) === '19 ms', 'big-o time');
  var BO_R = { lg: BO_V[1][1] - BO_V[1][0], n: BO_V[2][1] / BO_V[2][0], nl: +(BO_V[3][1] / BO_V[3][0]).toFixed(1), sq: BO_V[4][1] / BO_V[4][0] };
  check(BO_R.lg === 1 && BO_R.n === 2 && BO_R.nl === 2.7 && BO_R.sq === 4, 'big-o doubling');
  var BO_C = { n: 1000 }; BO_C.f = 3 * BO_C.n * BO_C.n + 5 * BO_C.n + 2; BO_C.top = 3 * BO_C.n * BO_C.n;
  BO_C.pct = (100 * BO_C.top / BO_C.f).toFixed(1);
  check(BO_C.f === 3005002 && BO_C.pct === '99.8', 'big-o constants');
  var BO_RY = function (k) { return 88 + 45 * k; }, BO_CX = function (c) { return 215 + 90 * c; };
  var BO_BW = 190;
  var boCol = function (a, c) {
    BO_F.forEach(function (f, k) { a.show('dal-m-bo-v' + k + '-' + c); });
  };
  var boBars = function (a, c) {
    var max = BO_V[4][c];
    put(a, 'dal-m-bo-bh', 'バー = ステップ数（n = ' + BO_N[c] + '、n² 基準の縮尺）');
    BO_F.forEach(function (f, k) {
      a.show(['dal-m-bo-b' + k, 'dal-m-bo-bl' + k]);
      a.css('dal-m-bo-bf' + k, 'width', Math.max(2, Math.round(BO_BW * BO_V[k][c] / max)) + 'px');
      put(a, 'dal-m-bo-bl' + k, fmt(BO_V[k][c]));
    });
  };
  var boCards = function (a, show) { a.hide(['dal-m-bo-dbl', 'dal-m-bo-time', 'dal-m-bo-const']); if (show) a.show(show); };

  S.push({
    level: 'mid', id: 'big-o', title: 'Big-O：ステップを数える', pillar: '分析', file: 'Growth.java',
    tag: '入力が大きくなるにつれて<b>ステップ数</b>がどう増えるかを数え、最も速く増える部分だけを残します。',
    code: [
      '// count the basic steps each loop shape does',
      'long constant(int n) { return 1; }',
      '',
      'long logN(int n) {',
      '    long c = 0;',
      '    for (int i = n; i > 1; i /= 2) c++;   // halve',
      '    return c;',
      '}',
      'long linear(int n) {',
      '    long c = 0;',
      '    for (int i = 0; i < n; i++) c++;      // one pass',
      '    return c;',
      '}',
      'long nLogN(int n) {',
      '    long c = 0;',
      '    for (int i = 0; i < n; i++)',
      '        for (int j = n; j > 1; j /= 2) c++;   // pass x halvings',
      '    return c;',
      '}',
      'long quadratic(int n) {',
      '    long c = 0;',
      '    for (int i = 0; i < n; i++)',
      '        for (int j = 0; j < n; j++) c++;  // every pair',
      '    return c;',
      '}'
    ].join('\n'),
    html: svg() +
      I('dal-m-bo-h', 30, 26, 'Big-O = <b>ステップ数が n とともにどう増えるか</b>', { cls: 'chip big purple hidden' }) +
      I('dal-m-bo-hs', 30, 64, 'ループの形', { cls: 'label hidden' }) +
      BO_N.map(function (n, c) { return I('dal-m-bo-hn' + c, BO_CX(c), 64, 'n = ' + n, { w: 80, cls: 'label dal-m-center hidden' }); }).join('') +
      I('dal-m-bo-bh', 490, 64, '', { w: 290, cls: 'label hidden' }) +
      BO_F.map(function (f, k) {
        return I('dal-m-bo-r' + k, 30, BO_RY(k), '<b>' + f.o + '</b><small>' + f.d + '</small>', { w: 178, h: 40, cls: 'dal-m-shape ' + f.t + ' hidden' }) +
          BO_N.map(function (n, c) { return I('dal-m-bo-v' + k + '-' + c, BO_CX(c), BO_RY(k), fmt(BO_V[k][c]), { w: 80, h: 40, cls: 'dal-m-num ' + f.t + ' hidden' }); }).join('') +
          I('dal-m-bo-b' + k, 490, BO_RY(k) + 9, '<i id="dal-m-bo-bf' + k + '"></i>', { w: BO_BW, h: 22, cls: 'dal-m-track ' + f.t + ' hidden' }) +
          I('dal-m-bo-bl' + k, 690, BO_RY(k) + 11, '', { w: 90, cls: 'dal-m-bl hidden' });
      }).join('') +
      I('dal-m-bo-dbl', 30, 322, '<div class="hd">n を 8 から 16 に倍増</div><div class="dal-m-grid5">' +
        '<span>O(1)<b>変化なし</b></span><span>O(log n)<b>+' + BO_R.lg + ' ステップ</b></span><span>O(n)<b>×' + BO_R.n + '</b></span>' +
        '<span>O(n log n)<b>×' + BO_R.nl + '</b></span><span>O(n²)<b>×' + BO_R.sq + '</b></span></div>', { w: 740, cls: 'card blue hidden' }) +
      I('dal-m-bo-time', 30, 322, '<div class="hd">n = 1,000,000、1 ステップ 1 ns</div><div class="dal-m-grid5">' +
        BO_F.map(function (f, k) { return '<span>' + f.o + '<b>' + boTime(BO_BIG[k]) + '</b></span>'; }).join('') + '</div>', { w: 740, cls: 'card amber hidden' }) +
      I('dal-m-bo-const', 30, 322, '<div class="hd">n = 1,000 での f(n) = 3n² + 5n + 2</div>' +
        '<div class="dal-m-eq">' + fmt(BO_C.f) + ' ステップのうち、3n² だけで ' + fmt(BO_C.top) + ' = <b>' + BO_C.pct + '%</b> を占める → <b>O(n²)</b> と書く</div>',
        { w: 740, cls: 'card purple hidden' }) +
      moral('dal-m-bo-moral', 398, 'Big-O：定数を捨て、最も速く増える項を残す'),
    steps: [
      { line: 0, say: '秒数はマシンによって変わります。Big-O は<b>ステップ</b>を数え、<b>n</b> が大きくなるとその数がどう増えるかを問います。', run: function (a) {
        a.show(['dal-m-bo-h', 'dal-m-bo-hs'].concat(ids('dal-m-bo-r', 5), ids('dal-m-bo-hn', 3)));
      }, wait: 2600 },
      { line: [1, 3, 4, 5, 6], say: 'n = 8 のとき、<code>constant</code> は 1 ステップです。<code>logN</code> は 8 → 4 → 2 → 1 と半分にしていき、わずか <b>' + BO_V[1][0] + '</b> ステップで完了しました。', run: function (a) {
        a.show(['dal-m-bo-v0-0', 'dal-m-bo-v1-0']);
      }, wait: 2600 },
      { line: [8, 9, 10, 11], say: '<code>linear</code> は各要素に 1 回ずつ触れます：要素 8 個で <b>' + BO_V[2][0] + '</b> ステップ。', run: function (a) {
        a.show('dal-m-bo-v2-0');
      }, wait: 2200 },
      { line: [15, 16, 21, 22], say: 'ループを入れ子にすると掛け算になります：n × log n = <b>' + BO_V[3][0] + '</b>、n × n = <b>' + BO_V[4][0] + '</b>。', run: function (a) {
        boCol(a, 0); a.show('dal-m-bo-bh'); boBars(a, 0);
      }, wait: 2800 },
      { line: [5, 10, 16, 22], say: 'n を 16 に倍増します。O(log n) は <b>1</b> ステップ増えるだけ、O(n) は 2 倍、O(n²) は <b>×' + BO_R.sq + '</b>。', run: function (a) {
        boCol(a, 1); boBars(a, 1); boCards(a, 'dal-m-bo-dbl');
      }, wait: 3200 },
      { line: [21, 22], say: 'n = 64 では、n² は <b>' + fmt(BO_V[4][2]) + '</b> ステップ必要です。ほかのバーは横に並べるとほとんど見えません。', run: function (a) {
        boCol(a, 2); boBars(a, 2); boCards(a, null);
      }, wait: 3000 },
      { line: [13, 19], say: '要素 100 万個、1 ステップ 1 ns なら、O(n log n) は <b>' + boTime(BO_BIG[3]) + '</b> ですが、O(n²) は <b>' + boTime(BO_BIG[4]) + '</b>。', run: function (a) {
        boCards(a, 'dal-m-bo-time');
      }, wait: 3600 },
      { line: [19, 20, 21, 22, 23], say: 'n が大きくなると定数や小さな項は意味を持たなくなるので、3n² + 5n + 2 は単に <b>O(n²)</b> です。', run: function (a) {
        boCards(a, 'dal-m-bo-const');
      }, wait: 3400 },
      { say: 'まず<b>形</b>を選びましょう。速いコンピュータでも、大きなデータに対する O(n²) のループは救えません。', run: function (a) {
        a.show('dal-m-bo-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= M2. DFS & topological sort ======================= */
  var DS_N = ['A', 'B', 'C', 'D', 'E', 'F'];
  var DS_P = [[90, 140], [220, 80], [220, 210], [350, 140], [350, 270], [90, 270]];
  var DS_E = [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [5, 4]];   /* u -> v: u must come before v */
  var DS_ADJ = DS_N.map(function (_, u) { return DS_E.filter(function (e) { return e[0] === u; }).map(function (e) { return e[1]; }); });
  var dsEdge = function (u, v) { for (var k = 0; k < DS_E.length; k++) if (DS_E[k][0] === u && DS_E[k][1] === v) return k; return -1; };
  /* run DFS and record a frame at every enter / skip / finish */
  var DS_F = (function () {
    var F = [], st = DS_N.map(function () { return 0; }), stack = [], order = [], tree = [];
    var snap = function (o) { o.st = st.slice(); o.stack = stack.slice(); o.order = order.slice(); o.tree = tree.slice(); F.push(o); };
    var dfs = function (n, via) {
      st[n] = 1; stack.push(n); if (via >= 0) tree.push(via);
      snap({ cur: n, edge: via, txt: 'dfs(' + DS_N[n] + '): 訪問済みにして、さらに深く' });
      DS_ADJ[n].forEach(function (nb) {
        if (st[nb]) snap({ cur: n, edge: dsEdge(n, nb), skip: true, txt: DS_N[nb] + ' は訪問済み → スキップ' });
        else dfs(nb, dsEdge(n, nb));
      });
      st[n] = 2; stack.pop(); order.push(n);
      snap({ cur: n, edge: -1, txt: 'dfs(' + DS_N[n] + ') 完了 → 追加: ' + DS_N[n] });
    };
    DS_N.forEach(function (_, n) { if (!st[n]) dfs(n, -1); });
    return F;
  })();
  var DS_FIN = DS_F[DS_F.length - 1].order;
  var DS_TOPO = DS_FIN.slice().reverse();
  var DS_POS = []; DS_TOPO.forEach(function (n, k) { DS_POS[n] = k; });
  var DS_FWD = DS_E.filter(function (e) { return DS_POS[e[0]] < DS_POS[e[1]]; }).length;
  check(DS_F.length === 14 && DS_FIN.join() === '3,1,4,2,0,5' && DS_FWD === DS_E.length, 'dfs frames');
  var DS_G = [[0, 1], [2, 3], [4, 5, 6], [7, 8, 9], [10], [11, 12, 13]];   /* frames per step */
  check([].concat.apply([], DS_G).join() === range(14).join(), 'dfs groups');
  var dsShort = function (k) {
    var p = DS_P[DS_E[k][0]], q = DS_P[DS_E[k][1]], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.sqrt(dx * dx + dy * dy), r = 29 / L;
    return 'M ' + Math.round(p[0] + dx * r) + ' ' + Math.round(p[1] + dy * r) + ' L ' + Math.round(q[0] - dx * r) + ' ' + Math.round(q[1] - dy * r);
  };
  var DS_SLOT = function (k) { return 262 - 46 * k; }, DS_FY = function (k) { return 96 + 33 * k; };
  var DS_TX = function (k) { return 210 + 66 * k; };
  var dsRender = function (a, fr) {
    DS_N.forEach(function (_, n) {
      tone(a, 'dal-m-ds-n' + n, ['gray', 'amber', 'green'][fr.st[n]]);
      if (n === fr.cur) a.add('dal-m-ds-n' + n, 'glow'); else a.rm('dal-m-ds-n' + n, 'glow');
    });
    DS_E.forEach(function (e, k) {
      var el = 'dal-m-ds-e' + k;
      a.rm(el, 'dal-m-cur dal-m-skip dal-m-tree dal-m-ok');
      if (k === fr.edge) a.add(el, fr.skip ? 'dal-m-skip' : 'dal-m-cur');
      else if (fr.tree.indexOf(k) >= 0) a.add(el, 'dal-m-tree');
    });
    range(4).forEach(function (k) {
      if (k < fr.stack.length) { a.show('dal-m-ds-s' + k); put(a, 'dal-m-ds-s' + k + 't', 'dfs(' + DS_N[fr.stack[k]] + ')'); }
      else a.hide('dal-m-ds-s' + k);
    });
    range(6).forEach(function (k) {
      if (k < fr.order.length) { a.show('dal-m-ds-f' + k); put(a, 'dal-m-ds-f' + k, (k + 1) + '. ' + DS_N[fr.order[k]]); }
      else a.hide('dal-m-ds-f' + k);
    });
    put(a, 'dal-m-ds-stt', fr.txt);
  };
  var dsStep = function (g, line, say, wait) {
    return { line: line, say: say, run: function (a) {
      a.show('dal-m-ds-st');
      play(a, dsRender, DS_F, DS_G[g].map(function (i) { return DS_F[i]; }), 1100);
    }, wait: wait || (DS_G[g].length * 1100 + 1500) };
  };

  S.push({
    level: 'mid', id: 'dfs-topo-sort', title: '深さ優先探索とトポロジカルソート', pillar: 'グラフ', file: 'TopoSort.java',
    tag: '戻る前に、行けるところまで<b>深く</b>進みます。ノードが<b>完了</b>した順序を逆にすると、どのタスクも必要なタスクの後に並びます。',
    code: [
      '// edge u -> v means "u must happen before v"',
      'List<Character> order = new ArrayList<>();',
      'Set<Character> seen = new HashSet<>();',
      '',
      'void dfs(char n) {',
      '    seen.add(n);                          // enter',
      '    for (char nb : graph.get(n))',
      '        if (!seen.contains(nb)) dfs(nb);  // go deep first',
      '    order.add(n);                         // finish',
      '}',
      '',
      'List<Character> topoSort() {',
      '    for (char n : graph.keySet())         // A, B, ... F',
      '        if (!seen.contains(n)) dfs(n);',
      '    Collections.reverse(order);           // reverse finish order',
      '    return order;',
      '}'
    ].join('\n'),
    html: svg(DS_E.map(function (e, k) { return LL.wire('dal-m-ds-e' + k, dsShort(k), { cls: 'dal-m-edge' }); }).join('')) +
      I('dal-m-ds-lg', 40, 22, '矢印 <b>u → v</b>：u は v より先に行う', { cls: 'label' }) +
      DS_N.map(function (t, n) { return I('dal-m-ds-n' + n, DS_P[n][0] - 26, DS_P[n][1] - 26, t, { w: 52, h: 52, cls: 'node gray' }); }).join('') +
      I('dal-m-ds-st', 460, 16, '<span class="chip big" id="dal-m-ds-stt">&nbsp;</span>', { w: 320, cls: 'hidden' }) +
      I('dal-m-ds-sr', 460, 64, '<span class="region-l">コールスタック</span>', { w: 150, h: 246, cls: 'region' }) +
      range(4).map(function (k) {
        return I('dal-m-ds-s' + k, 472, DS_SLOT(k), '<b id="dal-m-ds-s' + k + 't"></b>', { w: 126, h: 38, cls: 'dal-m-slot amber hidden' });
      }).join('') +
      I('dal-m-ds-fr', 630, 64, '<span class="region-l">完了</span>', { w: 150, h: 246, cls: 'region' }) +
      range(6).map(function (k) { return I('dal-m-ds-f' + k, 642, DS_FY(k), '', { w: 126, h: 28, cls: 'dal-m-fin green hidden' }); }).join('') +
      I('dal-m-ds-tl', 40, 340, 'トポロジカル順序', { cls: 'label hidden' }) +
      DS_TOPO.map(function (n, k) {
        return I('dal-m-ds-t' + k, DS_TX(k), 326, DS_N[n], { w: 52, h: 44, cls: 'cell green hidden' }) +
          (k < 5 ? I('dal-m-ds-ta' + k, DS_TX(k) + 52, 336, '→', { w: 14, cls: 'dal-m-arr hidden' }) : '');
      }).join('') +
      I('dal-m-ds-ok', 612, 334, DS_FWD + '/' + DS_E.length + ' 本の矢印が前向き ✓', { cls: 'chip green hidden' }) +
      moral('dal-m-ds-moral', 398, 'トポロジカルソート = DFS のあと完了順を逆にする — O(V + E)'),
    steps: [
      { line: 0, say: '6 つのビルドタスクがあります。矢印 <b>u → v</b> は、u を v より先に終える必要があることを表します。すべての矢印を守る順序が必要です。', run: function (a) {
        a.add(ids('dal-m-ds-e', DS_E.length), 'drawn');
      }, wait: 2800 },
      dsStep(0, [4, 5, 6, 7], '<b>A</b> から始めます。DFS は最初の矢印をすぐにたどり、B まで<b>深く</b>進みます。コールスタックが伸びます。'),
      dsStep(1, [5, 8], '<b>D</b> には出ていく矢印がないので、<b>最初に完了</b>します。ノードは、その後に続くものがすべて終わったときにだけ完了します。'),
      dsStep(2, [6, 7, 8], 'B が完了します。A に戻り、<b>C</b> へ進みます。C → D の先はすでに訪問済みのノードなので、スキップします。'),
      dsStep(3, [5, 8], 'C → E：E が完了し、次に C が完了します。'),
      dsStep(4, [8, 9], 'A の矢印はすべて処理済みなので、<b>A</b> が完了します。スタックは空になりました。'),
      dsStep(5, [12, 13], '外側のループが、まだ訪問していない唯一のノード <b>F</b> を見つけます。F → E は処理済みなので、F が最後に完了します。'),
      { line: 14, say: '完了順は ' + DS_FIN.map(function (n) { return DS_N[n]; }).join(', ') + '。これを<b>逆順</b>にするとビルド順になります。', run: function (a) {
        a.hide('dal-m-ds-st');
        a.rm(DS_N.map(function (_, n) { return 'dal-m-ds-n' + n; }), 'glow');
        a.show('dal-m-ds-tl');
        DS_TOPO.forEach(function (n, k) {
          a.later(k * 300, function () { a.show('dal-m-ds-t' + k); if (k) a.show('dal-m-ds-ta' + (k - 1)); });
        });
      }, wait: 3400 },
      { line: [14, 15], say: '確認しましょう：どの矢印も順序の中で<b>前向き</b>なので、各タスクは必要なタスクの後に来ます。', run: function (a) {
        a.rm(ids('dal-m-ds-e', DS_E.length), 'dal-m-cur dal-m-skip dal-m-tree');
        a.add(ids('dal-m-ds-e', DS_E.length), 'dal-m-ok');
        a.show('dal-m-ds-ok');
      }, wait: 3000 },
      { say: '各ノードと各矢印は 1 回ずつ処理されます。閉路があると、有効な順序はそもそも存在しません。', run: function (a) {
        a.show('dal-m-ds-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= M3. Two pointers & sliding window ======================= */
  var TP_A = [3, 1, 2, 4, 1, 1, 2, 5], TP_B = 8;
  var TP_F = (function () {
    var F = [], l = 0, sum = 0, best = 0, bl = -1, br = -1, ml = 0, mr = 0;
    var snap = function (o) {
      o.l = l; o.sum = sum; o.best = best; o.bl = bl; o.br = br; o.ml = ml; o.mr = mr; F.push(o);
    };
    for (var r = 0; r < TP_A.length; r++) {
      sum += TP_A[r]; mr++;
      snap({ r: r, kind: 'grow', over: sum > TP_B, txt: '追加 a[' + r + '] = ' + TP_A[r] + ' → 合計 = ' + sum + (sum > TP_B ? ' > ' + TP_B : '') });
      while (sum > TP_B) {
        sum -= TP_A[l]; l++; ml++;
        snap({ r: r, kind: 'shrink', over: sum > TP_B, txt: '除外 a[' + (l - 1) + '] = ' + TP_A[l - 1] + ' → 合計 = ' + sum });
      }
      var len = r - l + 1, nb = len > best;
      if (nb) { best = len; bl = l; br = r; }
      snap({ r: r, kind: 'rec', nb: nb, txt: 'ウィンドウ a[' + l + '..' + r + ']、長さ ' + len + (nb ? ' → 最長を更新' : '') });
    }
    return F;
  })();
  var TP_END = TP_F[TP_F.length - 1];
  var TP_N = TP_A.length, TP_WIN = TP_N * (TP_N + 1) / 2, TP_ADDS = 0;
  for (var tpI = 0; tpI < TP_N; tpI++) for (var tpJ = tpI; tpJ < TP_N; tpJ++) TP_ADDS += tpJ - tpI + 1;
  /* brute force: longest window within budget */
  var TP_BRUTE = 0;
  for (var tpX = 0; tpX < TP_N; tpX++) { var tpS = 0; for (var tpY = tpX; tpY < TP_N; tpY++) { tpS += TP_A[tpY]; if (tpS <= TP_B) TP_BRUTE = Math.max(TP_BRUTE, tpY - tpX + 1); } }
  check(TP_F.length === 21 && TP_END.best === 4 && TP_END.bl === 1 && TP_END.br === 4 && TP_BRUTE === 4, 'two pointers trace');
  check(TP_END.mr === 8 && TP_END.ml === 5 && TP_WIN === 36 && TP_ADDS === 120, 'two pointers counts');
  var tpX0 = function (k) { return 130 + 70 * k; };
  var tpRender = function (a, fr) {
    a.show(['dal-m-tp-w', 'dal-m-tp-R', 'dal-m-tp-L', 'dal-m-tp-st']);
    a.move('dal-m-tp-w', tpX0(fr.l) - 8, 138); a.css('dal-m-tp-w', 'width', ((fr.r - fr.l) * 70 + 74) + 'px');
    a.rm('dal-m-tp-w', 'dal-m-over dal-m-best');
    if (fr.over) a.add('dal-m-tp-w', 'dal-m-over'); else if (fr.nb) a.add('dal-m-tp-w', 'dal-m-best');
    a.move('dal-m-tp-R', tpX0(fr.r), 90); a.move('dal-m-tp-L', tpX0(fr.l), 232);
    range(TP_N).forEach(function (k) {
      var c = 'dal-m-tp-c' + k;
      if (k < fr.l) { tone(a, c, 'gray'); a.add(c, 'dim'); }
      else if (k <= fr.r) { tone(a, c, fr.over ? 'red' : 'blue'); a.rm(c, 'dim'); }
      else { tone(a, c, 'gray'); a.rm(c, 'dim'); }
    });
    put(a, 'dal-m-tp-sum', String(fr.sum)); tone(a, 'dal-m-tp-sc', fr.over ? 'red' : 'blue');
    put(a, 'dal-m-tp-best', String(fr.best)); tone(a, 'dal-m-tp-bc', fr.nb ? 'green' : 'gray');
    put(a, 'dal-m-tp-mr', String(fr.mr)); put(a, 'dal-m-tp-ml', String(fr.ml));
    put(a, 'dal-m-tp-stt', fr.txt); tone(a, 'dal-m-tp-stt', fr.over ? 'red' : fr.kind === 'shrink' ? 'amber' : fr.nb ? 'green' : 'blue');
  };
  var tpStep = function (rs, line, say, gap) {
    var list = TP_F.filter(function (fr) { return rs.indexOf(fr.r) >= 0; });
    gap = gap || 1000;
    return { line: line, say: say, run: function (a) {
      a.hide('dal-m-tp-cmp');
      play(a, tpRender, TP_F, list, gap);
    }, wait: (list.length - 1) * gap + 1900 };
  };

  S.push({
    level: 'mid', id: 'two-pointers-window', title: '2 ポインタとスライディングウィンドウ', pillar: 'テクニック', file: 'SlidingWindow.java',
    tag: '2 つのポインタの間に<b>ウィンドウ</b>を保ちます。右で広げ、左で縮めます。どちらのポインタも前にしか進みません。',
    code: [
      '// longest run of items whose sum stays within budget',
      'int longestWithin(int[] a, int budget) {',
      '    int left = 0, sum = 0, best = 0;',
      '    for (int right = 0; right < a.length; right++) {',
      '        sum += a[right];                // grow: take a[right]',
      '        while (sum > budget) {',
      '            sum -= a[left];             // shrink: drop a[left]',
      '            left++;',
      '        }',
      '        best = Math.max(best, right - left + 1);',
      '    }',
      '    return best;',
      '}',
      '// each pointer only moves forward: at most 2n moves,',
      '// so O(n) instead of checking every window, O(n²)'
    ].join('\n'),
    html: svg() +
      I('dal-m-tp-h', 40, 24, '<span class="chip big purple">予算 = ' + TP_B + '</span>' +
        '<span class="chip big blue" id="dal-m-tp-sc">合計 = <b id="dal-m-tp-sum">0</b></span>' +
        '<span class="chip big" id="dal-m-tp-bc">最長 = <b id="dal-m-tp-best">0</b></span>' +
        '<span class="chip big">移動: R <b id="dal-m-tp-mr">0</b> · L <b id="dal-m-tp-ml">0</b></span>', { cls: 'dal-m-row hidden' }) +
      I('dal-m-tp-w', tpX0(0) - 8, 138, '', { w: 74, h: 96, cls: 'range hidden' }) +
      TP_A.map(function (v, k) {
        return I('dal-m-tp-c' + k, tpX0(k), 150, String(v), { w: 58, h: 58, cls: 'cell gray hidden' }) +
          I('dal-m-tp-i' + k, tpX0(k), 214, String(k), { w: 58, cls: 'idx hidden' });
      }).join('') +
      I('dal-m-tp-R', tpX0(0), 90, 'R<br>▼', { w: 58, cls: 'ptr hidden' }) +
      I('dal-m-tp-L', tpX0(0), 232, '▲<br>L', { w: 58, cls: 'ptr dal-m-lptr hidden' }) +
      I('dal-m-tp-st', 100, 284, '<span class="chip big" id="dal-m-tp-stt">&nbsp;</span>', { w: 600, cls: 'dal-m-center hidden' }) +
      I('dal-m-tp-cmp', 100, 284, '<div class="hd">答えは同じ、作業量は大違い</div><div class="dal-m-grid2">' +
        '<span>全ウィンドウを毎回一から合計<b>' + TP_WIN + ' 個のウィンドウ · ' + TP_ADDS + ' 回の加算</b></span>' +
        '<span>2 ポインタ<b>' + (TP_END.mr + TP_END.ml) + ' 回の移動 (R ' + TP_END.mr + ' + L ' + TP_END.ml + ')</b></span></div>',
        { w: 600, cls: 'card green hidden' }) +
      moral('dal-m-tp-moral', 398, 'スライディングウィンドウ：各要素は 1 回入って 1 回出るだけ — O(n)'),
    steps: [
      { line: [0, 1, 2], say: '隣り合う要素の<b>最長の連続区間</b>のうち、合計が予算内に収まるものを探します。予算は ' + TP_B + '.', run: function (a) {
        a.show(['dal-m-tp-h'].concat(ids('dal-m-tp-c', TP_N), ids('dal-m-tp-i', TP_N)));
      }, wait: 2400 },
      tpStep([0, 1, 2], [3, 4, 9], '<b>R</b> を右へ動かし、要素を 1 つずつ加えます：3、4、6 — すべて予算内なので、最長は 3 まで伸びます。', 700),
      tpStep([3], [4, 5, 6, 7], '4 を加えると合計は 10 になり、予算オーバーです。収まるまで <b>L</b> を右へ動かし、要素を取り除きます。'),
      tpStep([4], [4, 9], '1 を加えると、合計はちょうど ' + TP_B + '。ウィンドウ a[1..4] の長さは <b>4</b> で、最長を更新します。'),
      tpStep([5], [4, 5, 6, 7, 9], '1 を加えて → 9。左から 1 つ取り除いて → 8。長さは 4 のままです。'),
      tpStep([6], [4, 5, 6, 7, 9], '2 を加えて → 10。2 を取り除いて → 8。ウィンドウは大きくならずに右へ<b>スライド</b>します。'),
      tpStep([7], [4, 5, 6, 7], '5 を加えて → 13。今回は合計が収まるまで、L を<b>2 回</b>動かす必要があります。', 900),
      { line: [11], say: 'R が末尾に達しました。答えは <b>' + TP_END.best + '</b>：要素 ' + TP_A.slice(TP_END.bl, TP_END.br + 1).join(' + ') + ' = ' + TP_B + '.', run: function (a) {
        a.hide(['dal-m-tp-R', 'dal-m-tp-L', 'dal-m-tp-cmp']);
        a.move('dal-m-tp-w', tpX0(TP_END.bl) - 8, 138); a.css('dal-m-tp-w', 'width', ((TP_END.br - TP_END.bl) * 70 + 74) + 'px');
        a.rm('dal-m-tp-w', 'dal-m-over'); a.add('dal-m-tp-w', 'dal-m-best');
        range(TP_N).forEach(function (k) {
          var c = 'dal-m-tp-c' + k, inBest = k >= TP_END.bl && k <= TP_END.br;
          tone(a, c, inBest ? 'green' : 'gray'); if (inBest) a.rm(c, 'dim'); else a.add(c, 'dim');
        });
        tone(a, 'dal-m-tp-bc', 'green');
        put(a, 'dal-m-tp-stt', 'return best = ' + TP_END.best); tone(a, 'dal-m-tp-stt', 'green');
      }, wait: 3000 },
      { line: [13, 14], say: 'すべてのウィンドウを調べると <b>' + TP_ADDS + '</b> 回の足し算が必要です。ポインタの移動はわずか <b>' + (TP_END.mr + TP_END.ml) + '</b> 回でした。', run: function (a) {
        a.hide('dal-m-tp-st'); a.show('dal-m-tp-cmp');
      }, wait: 3400 },
      { say: 'ウィンドウが大きくなるほど「悪く」なる一方のときに使います — 正の数の合計、異なる要素の数などです。', run: function (a) {
        a.show('dal-m-tp-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= M4. Greedy choice ======================= */
  /* meetings in the order they were requested; sorting by end time is part of the lesson */
  var GR_M = [
    { n: 'C', s: 0, e: 6 }, { n: 'A', s: 1, e: 4 }, { n: 'E', s: 3, e: 9 }, { n: 'B', s: 3, e: 5 },
    { n: 'F', s: 5, e: 9 }, { n: 'D', s: 5, e: 7 }, { n: 'H', s: 8, e: 11 }, { n: 'G', s: 6, e: 10 }
  ];
  var GR_K = GR_M.length;
  var greedyBy = function (key) {
    var ord = range(GR_K).sort(function (x, y) { return GR_M[x][key] - GR_M[y][key] || x - y; });
    var free = 0, picks = [], dec = [];
    ord.forEach(function (k) { var ok = GR_M[k].s >= free; dec.push(ok); if (ok) { picks.push(k); free = GR_M[k].e; } });
    return { ord: ord, dec: dec, picks: picks };
  };
  var GR = greedyBy('e'), GR_START = greedyBy('s');
  var GR_RANK = []; GR.ord.forEach(function (k, r) { GR_RANK[k] = r; });
  /* free-at time and count after the first `upto` decisions (in sorted order) */
  var grState = function (upto) {
    var free = 0, count = 0;
    for (var r = 0; r < upto; r++) if (GR.dec[r]) { free = GR_M[GR.ord[r]].e; count++; }
    return { free: free, count: count };
  };
  /* brute force over all subsets */
  var GR_SUBSETS = 1 << GR_K, GR_BEST = 0;
  for (var gm = 0; gm < GR_SUBSETS; gm++) {
    var gsel = range(GR_K).filter(function (k) { return gm & (1 << k); }).sort(function (x, y) { return GR_M[x].s - GR_M[y].s; });
    var gok = gsel.every(function (k, i) { return !i || GR_M[gsel[i - 1]].e <= GR_M[k].s; });
    if (gok) GR_BEST = Math.max(GR_BEST, gsel.length);
  }
  /* coins: greedy vs best (dynamic programming) */
  var GR_COINS = [4, 3, 1], GR_AMT = 6;
  var GR_GC = (function () { var amt = GR_AMT, used = []; GR_COINS.forEach(function (c) { while (amt >= c) { amt -= c; used.push(c); } }); return used; })();
  var GR_DP = (function () {
    var best = [[]];
    for (var v = 1; v <= GR_AMT; v++) {
      best[v] = null;
      GR_COINS.forEach(function (c) { if (c <= v && best[v - c] && (!best[v] || best[v - c].length + 1 < best[v].length)) best[v] = best[v - c].concat([c]); });
    }
    return best[GR_AMT].slice().sort(function (x, y) { return y - x; });
  })();
  check(GR.ord.map(function (k) { return GR_M[k].e; }).join() === '4,5,6,7,9,9,10,11', 'greedy sort');
  check(GR.dec.map(Number).join('') === '10010001' && GR.picks.length === 3 && GR_BEST === 3, 'greedy picks');
  check(GR_START.picks.length === 2 && GR_GC.join() === '4,1,1' && GR_DP.join() === '3,3', 'greedy counter-examples');
  var GR_X = function (h) { return 130 + 46 * h; }, GR_RY = function (r) { return 50 + 29 * r; };
  var GR_R0 = []; GR_M.forEach(function (_, k) { GR_R0[k] = k; });   /* requested order: row k */
  /* complete picture: sorted?, decisions made so far, current row */
  var grRender = function (a, sorted, upto, cur) {
    var stt = grState(upto);
    GR_M.forEach(function (m, k) {
      var r = GR_RANK[k], id = 'dal-m-gr-m' + k;
      a.move(id, GR_X(m.s), GR_RY(sorted ? r : GR_R0[k]));
      a.rm(id, 'dim glow dal-m-skip dal-m-alt');
      if (r === cur) { tone(a, id, 'amber'); a.add(id, 'glow'); }
      else if (sorted && r < upto) { tone(a, id, GR.dec[r] ? 'green' : 'red'); if (!GR.dec[r]) a.add(id, 'dal-m-skip'); }
      else tone(a, id, 'blue');
    });
    put(a, 'dal-m-gr-free', String(stt.free)); put(a, 'dal-m-gr-cnt', String(stt.count));
    a.move('dal-m-gr-fl', GR_X(stt.free) - 2, 42);
    if (upto > 0) a.show('dal-m-gr-fl'); else a.hide('dal-m-gr-fl');
  };
  var grCards = function (a, show) { a.hide(['dal-m-gr-chk', 'dal-m-gr-why', 'dal-m-gr-coin']); if (show) a.show(show); };
  /* decide rows [from..to] one after another */
  var grStep = function (from, to, line, say) {
    return { line: line, say: say, run: function (a) {
      grCards(a, null);
      range(to - from + 1).forEach(function (i) {
        var r = from + i;
        var go = function () { grRender(a, true, r, r); };
        var done = function () { grRender(a, true, r + 1, -1); };
        if (!i) go(); else a.later(i * 1300, go);
        a.later(i * 1300 + 750, done);
      });
    }, wait: (to - from + 1) * 1300 + 1300 };
  };

  S.push({
    level: 'mid', id: 'greedy', title: '貪欲法', pillar: 'テクニック', file: 'Greedy.java',
    tag: '<b>今</b>最も良く見える選択をし、決して取り消しません。速いですが、問題がそれを許すときにだけ正しくなります。',
    code: [
      '// one room: hold as many meetings as possible',
      'int maxMeetings(int[][] m) {               // m[i] = {start, end}',
      '    Arrays.sort(m, (x, y) -> x[1] - y[1]); // earliest end first',
      '    int count = 0, freeAt = 0;',
      '    for (int[] mt : m) {',
      '        if (mt[0] >= freeAt) {             // fits after the last one',
      '            count++;',
      '            freeAt = mt[1];                // greedy: take it now',
      '        }                                  // else: skip it',
      '    }',
      '    return count;',
      '}',
      '',
      '// greedy can fail: coins {4, 3, 1}, amount 6',
      'int greedyCoins(int[] coins, int amt) {    // big coins first',
      '    int n = 0;',
      '    for (int c : coins)',
      '        while (amt >= c) { amt -= c; n++; }',
      '    return n;                              // 4 + 1 + 1 = 3 coins',
      '}                                          // best: 3 + 3 = 2 coins'
    ].join('\n'),
    html: svg() +
      I('dal-m-gr-ax', GR_X(0), 284, '', { w: 46 * 11, h: 2, cls: 'baseline' }) +
      range(12).map(function (h) { return I('dal-m-gr-t' + h, GR_X(h) - 12, 290, String(h), { w: 24, cls: 'idx' }); }).join('') +
      I('dal-m-gr-tl', 30, 290, '時刻', { cls: 'label' }) +
      I('dal-m-gr-fl', GR_X(0) - 2, 42, '', { w: 3, h: 244, cls: 'dal-m-free hidden' }) +
      GR_M.map(function (m, k) {
        return I('dal-m-gr-m' + k, GR_X(m.s), GR_RY(k), m.n + ' <small>' + m.s + '–' + m.e + '</small>', { w: 46 * (m.e - m.s), h: 25, cls: 'dal-m-mt blue hidden' });
      }).join('') +
      I('dal-m-gr-side', 652, 56, '<div class="hd">会議室 1 室</div><div class="field"><i>空き時刻</i><b id="dal-m-gr-free">0</b></div>' +
        '<div class="field"><i>予約数</i><b id="dal-m-gr-cnt">0</b></div>', { w: 132, cls: 'card purple dal-m-side hidden' }) +
      I('dal-m-gr-chk', 30, 322, '<div class="hd">検証：会議の部分集合 ' + GR_SUBSETS + ' 通りをすべて試す</div>' +
        '<div class="dal-m-eq">入る最大数は <b>' + GR_BEST + '</b> — 貪欲法は ' + GR.picks.map(function (k) { return GR_M[k].n; }).join(', ') + ' を 1 パスで発見 ✓</div>',
        { w: 740, cls: 'card green hidden' }) +
      I('dal-m-gr-why', 30, 322, '<div class="hd">別のルール：開始が早い順</div>' +
        '<div class="dal-m-eq">選ばれるのは ' + GR_START.picks.map(function (k) { return GR_M[k].n; }).join(', ') + ' → わずか <b>' + GR_START.picks.length +
        '</b> 件。早く終わる会議ほど、後に多くの余地を残します。</div>', { w: 740, cls: 'card red hidden' }) +
      I('dal-m-gr-coin', 30, 322, '<div class="hd">硬貨 {' + GR_COINS.join(', ') + '}、金額 ' + GR_AMT + '</div><div class="dal-m-grid2">' +
        '<span>貪欲法（大きい硬貨から）<b>' + GR_GC.join(' + ') + ' = ' + GR_GC.length + ' 枚 ✗</b></span>' +
        '<span>最適（動的計画法）<b>' + GR_DP.join(' + ') + ' = ' + GR_DP.length + ' 枚 ✓</b></span></div>',
        { w: 740, cls: 'card amber hidden' }) +
      moral('dal-m-gr-moral', 398, '貪欲法：1 回の速いパス — ただしルールを証明するか、総当たりと比べて検証する'),
    steps: [
      { line: [0, 1], say: '会議の申し込みが 8 件、会議室は 1 室。重ならないように、できるだけ<b>多く</b>の会議を予約します。', run: function (a) {
        a.show(ids('dal-m-gr-m', GR_K).concat(['dal-m-gr-side'])); grRender(a, false, 0, -1);
      }, wait: 2600 },
      { line: 2, say: '貪欲なルール：<b>終了時刻</b>が早い順にソートします。', run: function (a) {
        grRender(a, true, 0, -1);
      }, wait: 2400 },
      grStep(0, 0, [4, 5, 6, 7], '<b>A</b> が最初に終わり、会議室は空いています — 予約します。会議室は 4 まで使用中になります。'),
      grStep(1, 2, [5, 8], 'B は 3、C は 0 に始まります — どちらも 4 より前なので<b>スキップ</b>します。'),
      grStep(3, 3, [5, 6, 7], '<b>D</b> は 4 より後の 5 に始まります — 予約します。7 に再び空きます。'),
      grStep(4, 6, [5, 8], 'E、F、G はすべて 7 より前に始まります — スキップします。'),
      { line: [5, 6, 7, 10], say: '<b>H</b> は 8 に始まります — 予約します。会議は 3 件で、すべての部分集合を調べる総当たりでも 3 件が最大と一致します。', run: function (a) {
        grRender(a, true, 7, 7);
        a.later(750, function () { grRender(a, true, 8, -1); grCards(a, 'dal-m-gr-chk'); });
      }, wait: 3400 },
      { line: 2, say: 'ルールが重要です。代わりに<b>開始が早い順</b>にすると C が最初に予約され、最終的に予約できる件数は ' + GR_START.picks.length + '.', run: function (a) {
        grRender(a, true, 8, -1); grCards(a, 'dal-m-gr-why');
        a.add(GR_START.picks.map(function (k) { return 'dal-m-gr-m' + k; }), 'dal-m-alt');
      }, wait: 3400 },
      { line: [13, 14, 15, 16, 17, 18, 19], say: '貪欲法が常に正しいとは限りません：金額 6 では「大きい硬貨から」だと <b>' + GR_GC.length + '</b> 枚ですが、 ' + GR_DP.join(' + ') + ' なら必要なのはわずか <b>' + GR_DP.length + '</b>。', run: function (a) {
        grRender(a, true, 8, -1); grCards(a, 'dal-m-gr-coin');
      }, wait: 3800 },
      { say: '貪欲法が使えるときは単純で速く、ここではソートの O(n log n) です。', run: function (a) {
        grCards(a, null); a.show('dal-m-gr-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* "Go deeper" notes for the intermediate lessons */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'big-o': {
      facts: [
        ['測るもの', '入力サイズ n に対して<b>ステップ数</b>がどう増えるか — 秒数ではない'],
        ['よく出る順序', '<b>O(1) &lt; O(log n) &lt; O(n) &lt; O(n log n) &lt; O(n²) &lt; O(2ⁿ)</b>'],
        ['ルール', '定数（3n → n）と低次の項（n² + n → n²）を捨てる'],
        ['ループ', '順に並んだループは<b>足し算</b>、入れ子のループは<b>掛け算</b>']
      ],
      pitfalls: [
        '隠れたループを見落とすこと：ループ内の <code>list.contains</code> や <code>String +=</code> は O(n) を O(n²) に変えることがあります。',
        'Big-O を正確な時間として扱うこと — n が小さいと、定数の小さい O(n²) の方法が O(n log n) の方法に勝つことがあります。',
        '空間を忘れること：呼び出しのたびに入力全体をコピーする高速な方法は、メモリ不足になることがあります。'
      ],
      uses: [
        'データ構造の選択：<code>HashSet</code> の検索は平均 O(1)、<code>ArrayList.contains</code> は O(n)。',
        'データが増える前に、スケールしないコードを見つける。',
        '設計レビューや面接でのアルゴリズムの比較。'
      ],
      interview: [
        { q: 'それぞれ n 個の要素を回すループを 2 つ続けて書いたときの計算量は？', a: 'O(n) + O(n) = O(2n) = O(n)。掛け算になるのは入れ子のときだけです。' },
        { q: 'Big-O、Big-Θ、Big-Ω の違いは？', a: 'Big-O は上界、Big-Ω は下界、Big-Θ はタイトな上下界（両方）です。日常的には「O(n)」は通常、最悪の場合のタイトな上界を意味します。' }
      ]
    },
    'dfs-topo-sort': {
      facts: [
        ['時間', '<b>O(V + E)</b> — 各ノードと各矢印を 1 回ずつ処理'],
        ['空間', '訪問済み集合とコールスタックで <b>O(V)</b>'],
        ['前提条件', '<b>DAG</b>（閉路のない有向グラフ）'],
        ['結果', 'DFS の完了順の逆順。有効な順序が複数あることも多い']
      ],
      pitfalls: [
        '閉路を検出しないこと：3 つ目の状態「スタック上」を記録しましょう。スタック上のノードへの矢印は閉路を意味します。',
        '長い連鎖での深い再帰は Java のスタックをあふれさせることがあります — 大きなグラフには明示的なスタックを使いましょう。',
        '外側のループを忘れること。最初の開始ノードから到達できないノードが訪問されません。'
      ],
      uses: [
        'タスクと依存関係を順序付けるビルドツールやパッケージマネージャー。',
        '依存関係の順にセルを再計算するスプレッドシート。',
        '履修の前提科目、ジョブスケジューラー、データパイプライン。'
      ],
      interview: [
        { q: 'トポロジカルソートのほかの方法は？', a: 'Kahn のアルゴリズム：入ってくる矢印のないノード（入次数 0）をキューを使って繰り返し取り出します。取り出されないノードが残れば、グラフに閉路があります。' },
        { q: 'DFS と BFS はどう違いますか？', a: 'DFS はスタック（多くはコールスタック）を使ってまず深く進み、BFS はキューを使ってレベルごとに進みます。BFS は重みなしグラフの最短経路を求め、DFS は順序付け、閉路検出、連結成分の発見に向いています。' }
      ]
    },
    'two-pointers-window': {
      facts: [
        ['時間', '<b>O(n)</b> — 各ポインタは最大 n 回しか動かない'],
        ['空間', '追加で <b>O(1)</b>'],
        ['必要なもの', '大きくなるほど「悪く」なる一方のウィンドウ（例：非負の数の合計）'],
        ['固定サイズ', 'サイズ k のウィンドウでは、新しい要素を足し、出ていく要素を引く']
      ],
      pitfalls: [
        '負の数で使うこと：縮めても合計が下がるとは限らなくなり、この方法は破綻します。',
        '長さの off-by-one エラー：正しくは <code>right - left + 1</code> です。',
        '左ポインタを <code>while</code> ではなく <code>if</code> で動かすこと — 1 ステップでは足りない場合があります。'
      ],
      uses: [
        '直近 60 秒間のリクエストを数えるレートリミッター。',
        '文字が重複しない最長の部分文字列。',
        '時系列の移動平均、ソート済み配列でのペアの合計。'
      ],
      interview: [
        { q: 'ソート済み配列から、合計が目標値になる 2 つの数を見つけてください。', a: '両端にポインタを 1 つずつ置きます。合計が小さすぎれば左を右へ、大きすぎれば右を左へ動かします。時間 O(n)、空間 O(1) です。' },
        { q: 'ループの中にループがあるのに、スライディングウィンドウが O(n) なのはなぜですか？', a: '内側の <code>while</code> は <code>left</code> を前に進めるだけで、left は n を超えないため、実行全体で合計しても最大 n ステップです。' }
      ]
    },
    'greedy': {
      facts: [
        ['考え方', '今最も良く見える選択をし、決して取り消さない'],
        ['会議', 'ソートに <b>O(n log n)</b>、その後 O(n) の 1 パス'],
        ['使える条件', '問題が<b>貪欲選択性</b>と最適部分構造を持つこと'],
        ['証明の道具', '<b>交換論法</b>：任意の最適解の選択を貪欲な選択に置き換えても悪くならないことを示す']
      ],
      pitfalls: [
        '証明なしに貪欲なルールを信じること — 小さな入力で総当たりと比べて検証しましょう。',
        '誤ったキーを選ぶこと：開始が早い順や短い会議順では最大になりません。',
        '珍しい硬貨の組み合わせの両替に貪欲法を使うこと。代わりに動的計画法を使いましょう。'
      ],
      uses: [
        'スケジューリング：会議室、CPU ジョブ、締め切り。',
        '圧縮のためのハフマン符号化。',
        '最小全域木（クラスカル法、プリム法）とダイクストラ法による最短経路。'
      ],
      interview: [
        { q: '「終了が早い順」で会議の数が最大になるのはなぜですか？', a: 'どんな最適なスケジュールでも、最初の会議を最も早く終わる会議に置き換えられます。終了は遅くならないので、残りはそのまま入ります。次の会議についても同じことを繰り返します。' },
        { q: '貪欲法による両替が正しく動くのはどんなときですか？', a: '1、5、10、25 のような「標準的な」硬貨体系のときです。{1, 3, 4} のような組み合わせでは失敗することがあるので、動的計画法が安全な選択です。' }
      ]
    }
  });
})();
