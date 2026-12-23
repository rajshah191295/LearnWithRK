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
    { o: 'O(1)', d: 'array index', t: 'green', loop: function () { return 1; }, big: function () { return 1; } },
    { o: 'O(log n)', d: 'binary search', t: 'blue', loop: halvings, big: halvings },
    { o: 'O(n)', d: 'linear search', t: 'purple', loop: function (n) { var c = 0; for (var i = 0; i < n; i++) c++; return c; }, big: function (n) { return n; } },
    { o: 'O(n log n)', d: 'merge sort', t: 'amber',
      loop: function (n) { var c = 0; for (var i = 0; i < n; i++) for (var j = n; j > 1; j = Math.floor(j / 2)) c++; return c; },
      big: function (n) { return n * halvings(n); } },
    { o: 'O(n²)', d: 'bubble sort', t: 'red',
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
    put(a, 'dal-m-bo-bh', 'bar = steps at n = ' + BO_N[c] + ', scaled to n²');
    BO_F.forEach(function (f, k) {
      a.show(['dal-m-bo-b' + k, 'dal-m-bo-bl' + k]);
      a.css('dal-m-bo-bf' + k, 'width', Math.max(2, Math.round(BO_BW * BO_V[k][c] / max)) + 'px');
      put(a, 'dal-m-bo-bl' + k, fmt(BO_V[k][c]));
    });
  };
  var boCards = function (a, show) { a.hide(['dal-m-bo-dbl', 'dal-m-bo-time', 'dal-m-bo-const']); if (show) a.show(show); };

  S.push({
    level: 'mid', id: 'big-o', title: 'Big-O: Counting Steps', pillar: 'Analysis', file: 'Growth.java',
    tag: 'Count how the number of <b>steps</b> grows as the input grows — then keep only the fastest-growing part.',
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
      I('dal-m-bo-h', 30, 26, 'Big-O = <b>how the step count grows with n</b>', { cls: 'chip big purple hidden' }) +
      I('dal-m-bo-hs', 30, 64, 'loop shape', { cls: 'label hidden' }) +
      BO_N.map(function (n, c) { return I('dal-m-bo-hn' + c, BO_CX(c), 64, 'n = ' + n, { w: 80, cls: 'label dal-m-center hidden' }); }).join('') +
      I('dal-m-bo-bh', 490, 64, '', { w: 290, cls: 'label hidden' }) +
      BO_F.map(function (f, k) {
        return I('dal-m-bo-r' + k, 30, BO_RY(k), '<b>' + f.o + '</b><small>' + f.d + '</small>', { w: 178, h: 40, cls: 'dal-m-shape ' + f.t + ' hidden' }) +
          BO_N.map(function (n, c) { return I('dal-m-bo-v' + k + '-' + c, BO_CX(c), BO_RY(k), fmt(BO_V[k][c]), { w: 80, h: 40, cls: 'dal-m-num ' + f.t + ' hidden' }); }).join('') +
          I('dal-m-bo-b' + k, 490, BO_RY(k) + 9, '<i id="dal-m-bo-bf' + k + '"></i>', { w: BO_BW, h: 22, cls: 'dal-m-track ' + f.t + ' hidden' }) +
          I('dal-m-bo-bl' + k, 690, BO_RY(k) + 11, '', { w: 90, cls: 'dal-m-bl hidden' });
      }).join('') +
      I('dal-m-bo-dbl', 30, 322, '<div class="hd">n doubled from 8 to 16</div><div class="dal-m-grid5">' +
        '<span>O(1)<b>same</b></span><span>O(log n)<b>+' + BO_R.lg + ' step</b></span><span>O(n)<b>×' + BO_R.n + '</b></span>' +
        '<span>O(n log n)<b>×' + BO_R.nl + '</b></span><span>O(n²)<b>×' + BO_R.sq + '</b></span></div>', { w: 740, cls: 'card blue hidden' }) +
      I('dal-m-bo-time', 30, 322, '<div class="hd">n = 1,000,000 at 1 ns per step</div><div class="dal-m-grid5">' +
        BO_F.map(function (f, k) { return '<span>' + f.o + '<b>' + boTime(BO_BIG[k]) + '</b></span>'; }).join('') + '</div>', { w: 740, cls: 'card amber hidden' }) +
      I('dal-m-bo-const', 30, 322, '<div class="hd">f(n) = 3n² + 5n + 2 at n = 1,000</div>' +
        '<div class="dal-m-eq">' + fmt(BO_C.f) + ' steps, and 3n² alone is ' + fmt(BO_C.top) + ' = <b>' + BO_C.pct + '%</b> of them → write <b>O(n²)</b></div>',
        { w: 740, cls: 'card purple hidden' }) +
      moral('dal-m-bo-moral', 398, 'Big-O: drop the constants, keep the fastest-growing term'),
    steps: [
      { line: 0, say: 'Seconds depend on the machine. Big-O counts <b>steps</b> and asks how that count grows when <b>n</b> grows.', run: function (a) {
        a.show(['dal-m-bo-h', 'dal-m-bo-hs'].concat(ids('dal-m-bo-r', 5), ids('dal-m-bo-hn', 3)));
      }, wait: 2600 },
      { line: [1, 3, 4, 5, 6], say: 'At n = 8, <code>constant</code> does 1 step. <code>logN</code> halves 8 → 4 → 2 → 1: just <b>' + BO_V[1][0] + '</b> steps.', run: function (a) {
        a.show(['dal-m-bo-v0-0', 'dal-m-bo-v1-0']);
      }, wait: 2600 },
      { line: [8, 9, 10, 11], say: '<code>linear</code> touches each item once: <b>' + BO_V[2][0] + '</b> steps for 8 items.', run: function (a) {
        a.show('dal-m-bo-v2-0');
      }, wait: 2200 },
      { line: [15, 16, 21, 22], say: 'Nested loops multiply: n × log n = <b>' + BO_V[3][0] + '</b>, and n × n = <b>' + BO_V[4][0] + '</b>.', run: function (a) {
        boCol(a, 0); a.show('dal-m-bo-bh'); boBars(a, 0);
      }, wait: 2800 },
      { line: [5, 10, 16, 22], say: 'Double n to 16. O(log n) adds just <b>1</b> step, O(n) doubles, and O(n²) grows <b>×' + BO_R.sq + '</b>.', run: function (a) {
        boCol(a, 1); boBars(a, 1); boCards(a, 'dal-m-bo-dbl');
      }, wait: 3200 },
      { line: [21, 22], say: 'At n = 64, n² needs <b>' + fmt(BO_V[4][2]) + '</b> steps — the other bars almost vanish next to it.', run: function (a) {
        boCol(a, 2); boBars(a, 2); boCards(a, null);
      }, wait: 3000 },
      { line: [13, 19], say: 'At a million items and 1 ns per step, O(n log n) takes <b>' + boTime(BO_BIG[3]) + '</b> but O(n²) takes <b>' + boTime(BO_BIG[4]) + '</b>.', run: function (a) {
        boCards(a, 'dal-m-bo-time');
      }, wait: 3600 },
      { line: [19, 20, 21, 22, 23], say: 'Constants and small terms stop mattering as n grows, so 3n² + 5n + 2 is just <b>O(n²)</b>.', run: function (a) {
        boCards(a, 'dal-m-bo-const');
      }, wait: 3400 },
      { say: 'Choose the <b>shape</b> first. A faster computer cannot save an O(n²) loop on big data.', run: function (a) {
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
      snap({ cur: n, edge: via, txt: 'dfs(' + DS_N[n] + '): mark seen, go deeper' });
      DS_ADJ[n].forEach(function (nb) {
        if (st[nb]) snap({ cur: n, edge: dsEdge(n, nb), skip: true, txt: DS_N[nb] + ' already seen → skip' });
        else dfs(nb, dsEdge(n, nb));
      });
      st[n] = 2; stack.pop(); order.push(n);
      snap({ cur: n, edge: -1, txt: 'dfs(' + DS_N[n] + ') finished → add ' + DS_N[n] });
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
    level: 'mid', id: 'dfs-topo-sort', title: 'Depth-First Search & Topological Sort', pillar: 'Graphs', file: 'TopoSort.java',
    tag: 'Go as <b>deep</b> as you can before backing up. The reverse of the order in which nodes <b>finish</b> puts every task after what it needs.',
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
      I('dal-m-ds-lg', 40, 22, 'arrow <b>u → v</b>: u must happen before v', { cls: 'label' }) +
      DS_N.map(function (t, n) { return I('dal-m-ds-n' + n, DS_P[n][0] - 26, DS_P[n][1] - 26, t, { w: 52, h: 52, cls: 'node gray' }); }).join('') +
      I('dal-m-ds-st', 460, 16, '<span class="chip big" id="dal-m-ds-stt">&nbsp;</span>', { w: 320, cls: 'hidden' }) +
      I('dal-m-ds-sr', 460, 64, '<span class="region-l">call stack</span>', { w: 150, h: 246, cls: 'region' }) +
      range(4).map(function (k) {
        return I('dal-m-ds-s' + k, 472, DS_SLOT(k), '<b id="dal-m-ds-s' + k + 't"></b>', { w: 126, h: 38, cls: 'dal-m-slot amber hidden' });
      }).join('') +
      I('dal-m-ds-fr', 630, 64, '<span class="region-l">finished</span>', { w: 150, h: 246, cls: 'region' }) +
      range(6).map(function (k) { return I('dal-m-ds-f' + k, 642, DS_FY(k), '', { w: 126, h: 28, cls: 'dal-m-fin green hidden' }); }).join('') +
      I('dal-m-ds-tl', 40, 340, 'topological order', { cls: 'label hidden' }) +
      DS_TOPO.map(function (n, k) {
        return I('dal-m-ds-t' + k, DS_TX(k), 326, DS_N[n], { w: 52, h: 44, cls: 'cell green hidden' }) +
          (k < 5 ? I('dal-m-ds-ta' + k, DS_TX(k) + 52, 336, '→', { w: 14, cls: 'dal-m-arr hidden' }) : '');
      }).join('') +
      I('dal-m-ds-ok', 612, 334, DS_FWD + '/' + DS_E.length + ' arrows forward ✓', { cls: 'chip green hidden' }) +
      moral('dal-m-ds-moral', 398, 'Topological sort = DFS, then reverse the finish order — O(V + E)'),
    steps: [
      { line: 0, say: 'Six build tasks. An arrow <b>u → v</b> means u must be done before v. We need an order that obeys every arrow.', run: function (a) {
        a.add(ids('dal-m-ds-e', DS_E.length), 'drawn');
      }, wait: 2800 },
      dsStep(0, [4, 5, 6, 7], 'Start at <b>A</b>. DFS follows the first arrow straight away and goes <b>deep</b> to B — the call stack grows.'),
      dsStep(1, [5, 8], '<b>D</b> has no arrows out, so it <b>finishes first</b>. A node finishes only when everything after it is done.'),
      dsStep(2, [6, 7, 8], 'B finishes. Back in A, go to <b>C</b>. C → D leads to a node that is already seen, so it is skipped.'),
      dsStep(3, [5, 8], 'C → E: E finishes, then C finishes.'),
      dsStep(4, [8, 9], 'All of A’s arrows are done, so <b>A</b> finishes. The stack is empty.'),
      dsStep(5, [12, 13], 'The outer loop finds <b>F</b>, the only node not yet seen. F → E is already done, so F finishes last.'),
      { line: 14, say: 'Finish order is ' + DS_FIN.map(function (n) { return DS_N[n]; }).join(', ') + '. <b>Reverse</b> it to get the build order.', run: function (a) {
        a.hide('dal-m-ds-st');
        a.rm(DS_N.map(function (_, n) { return 'dal-m-ds-n' + n; }), 'glow');
        a.show('dal-m-ds-tl');
        DS_TOPO.forEach(function (n, k) {
          a.later(k * 300, function () { a.show('dal-m-ds-t' + k); if (k) a.show('dal-m-ds-ta' + (k - 1)); });
        });
      }, wait: 3400 },
      { line: [14, 15], say: 'Check it: every arrow points <b>forward</b> in the order, so each task comes after what it needs.', run: function (a) {
        a.rm(ids('dal-m-ds-e', DS_E.length), 'dal-m-cur dal-m-skip dal-m-tree');
        a.add(ids('dal-m-ds-e', DS_E.length), 'dal-m-ok');
        a.show('dal-m-ds-ok');
      }, wait: 3000 },
      { say: 'Each node and each arrow is handled once. A cycle would have no valid order at all.', run: function (a) {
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
      snap({ r: r, kind: 'grow', over: sum > TP_B, txt: 'take a[' + r + '] = ' + TP_A[r] + ' → sum = ' + sum + (sum > TP_B ? ' > ' + TP_B : '') });
      while (sum > TP_B) {
        sum -= TP_A[l]; l++; ml++;
        snap({ r: r, kind: 'shrink', over: sum > TP_B, txt: 'drop a[' + (l - 1) + '] = ' + TP_A[l - 1] + ' → sum = ' + sum });
      }
      var len = r - l + 1, nb = len > best;
      if (nb) { best = len; bl = l; br = r; }
      snap({ r: r, kind: 'rec', nb: nb, txt: 'window a[' + l + '..' + r + '], length ' + len + (nb ? ' → new best' : '') });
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
    level: 'mid', id: 'two-pointers-window', title: 'Two Pointers & Sliding Window', pillar: 'Technique', file: 'SlidingWindow.java',
    tag: 'Keep a <b>window</b> between two pointers. Grow it on the right, shrink it on the left — each pointer only moves forward.',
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
      I('dal-m-tp-h', 40, 24, '<span class="chip big purple">budget = ' + TP_B + '</span>' +
        '<span class="chip big blue" id="dal-m-tp-sc">sum = <b id="dal-m-tp-sum">0</b></span>' +
        '<span class="chip big" id="dal-m-tp-bc">best = <b id="dal-m-tp-best">0</b></span>' +
        '<span class="chip big">moves: R <b id="dal-m-tp-mr">0</b> · L <b id="dal-m-tp-ml">0</b></span>', { cls: 'dal-m-row hidden' }) +
      I('dal-m-tp-w', tpX0(0) - 8, 138, '', { w: 74, h: 96, cls: 'range hidden' }) +
      TP_A.map(function (v, k) {
        return I('dal-m-tp-c' + k, tpX0(k), 150, String(v), { w: 58, h: 58, cls: 'cell gray hidden' }) +
          I('dal-m-tp-i' + k, tpX0(k), 214, String(k), { w: 58, cls: 'idx hidden' });
      }).join('') +
      I('dal-m-tp-R', tpX0(0), 90, 'R<br>▼', { w: 58, cls: 'ptr hidden' }) +
      I('dal-m-tp-L', tpX0(0), 232, '▲<br>L', { w: 58, cls: 'ptr dal-m-lptr hidden' }) +
      I('dal-m-tp-st', 100, 284, '<span class="chip big" id="dal-m-tp-stt">&nbsp;</span>', { w: 600, cls: 'dal-m-center hidden' }) +
      I('dal-m-tp-cmp', 100, 284, '<div class="hd">same answer, very different work</div><div class="dal-m-grid2">' +
        '<span>every window, summed from scratch<b>' + TP_WIN + ' windows · ' + TP_ADDS + ' additions</b></span>' +
        '<span>two pointers<b>' + (TP_END.mr + TP_END.ml) + ' moves (R ' + TP_END.mr + ' + L ' + TP_END.ml + ')</b></span></div>',
        { w: 600, cls: 'card green hidden' }) +
      moral('dal-m-tp-moral', 398, 'Sliding window: each item enters once and leaves once — O(n)'),
    steps: [
      { line: [0, 1, 2], say: 'Find the <b>longest run</b> of neighbouring items whose sum stays within a budget of ' + TP_B + '.', run: function (a) {
        a.show(['dal-m-tp-h'].concat(ids('dal-m-tp-c', TP_N), ids('dal-m-tp-i', TP_N)));
      }, wait: 2400 },
      tpStep([0, 1, 2], [3, 4, 9], 'Move <b>R</b> right and add each item: 3, 4, 6 — all within budget, so the best length grows to 3.', 700),
      tpStep([3], [4, 5, 6, 7], 'Adding 4 makes the sum 10 — over budget. Move <b>L</b> right and drop items until it fits again.'),
      tpStep([4], [4, 9], 'Add 1: the sum is exactly ' + TP_B + '. Window a[1..4] has length <b>4</b> — a new best.'),
      tpStep([5], [4, 5, 6, 7, 9], 'Add 1 → 9. Drop one item from the left → 8. Length is still 4.'),
      tpStep([6], [4, 5, 6, 7, 9], 'Add 2 → 10. Drop 2 → 8. The window <b>slides</b> right without growing.'),
      tpStep([7], [4, 5, 6, 7], 'Add 5 → 13. L has to move <b>twice</b> this time before the sum fits.', 900),
      { line: [11], say: 'R has reached the end. The answer is <b>' + TP_END.best + '</b>: items ' + TP_A.slice(TP_END.bl, TP_END.br + 1).join(' + ') + ' = ' + TP_B + '.', run: function (a) {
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
      { line: [13, 14], say: 'Checking every window costs <b>' + TP_ADDS + '</b> additions. The pointers made only <b>' + (TP_END.mr + TP_END.ml) + '</b> moves.', run: function (a) {
        a.hide('dal-m-tp-st'); a.show('dal-m-tp-cmp');
      }, wait: 3400 },
      { say: 'Use it when a window only gets “worse” as it grows — sums of positive numbers, counts of distinct items, and so on.', run: function (a) {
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
    level: 'mid', id: 'greedy', title: 'Greedy Choice', pillar: 'Technique', file: 'Greedy.java',
    tag: 'Make the choice that looks best <b>right now</b> and never undo it. Fast — but only correct when the problem allows it.',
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
      I('dal-m-gr-tl', 30, 290, 'hour', { cls: 'label' }) +
      I('dal-m-gr-fl', GR_X(0) - 2, 42, '', { w: 3, h: 244, cls: 'dal-m-free hidden' }) +
      GR_M.map(function (m, k) {
        return I('dal-m-gr-m' + k, GR_X(m.s), GR_RY(k), m.n + ' <small>' + m.s + '–' + m.e + '</small>', { w: 46 * (m.e - m.s), h: 25, cls: 'dal-m-mt blue hidden' });
      }).join('') +
      I('dal-m-gr-side', 652, 56, '<div class="hd">one room</div><div class="field"><i>free at</i><b id="dal-m-gr-free">0</b></div>' +
        '<div class="field"><i>booked</i><b id="dal-m-gr-cnt">0</b></div>', { w: 132, cls: 'card purple dal-m-side hidden' }) +
      I('dal-m-gr-chk', 30, 322, '<div class="hd">check: try all ' + GR_SUBSETS + ' subsets of meetings</div>' +
        '<div class="dal-m-eq">the most that fit is <b>' + GR_BEST + '</b> — greedy found ' + GR.picks.map(function (k) { return GR_M[k].n; }).join(', ') + ' in one pass ✓</div>',
        { w: 740, cls: 'card green hidden' }) +
      I('dal-m-gr-why', 30, 322, '<div class="hd">a different rule: earliest start first</div>' +
        '<div class="dal-m-eq">it takes ' + GR_START.picks.map(function (k) { return GR_M[k].n; }).join(', ') + ' → only <b>' + GR_START.picks.length +
        '</b> meetings. Ending early leaves the most room.</div>', { w: 740, cls: 'card red hidden' }) +
      I('dal-m-gr-coin', 30, 322, '<div class="hd">coins {' + GR_COINS.join(', ') + '}, amount ' + GR_AMT + '</div><div class="dal-m-grid2">' +
        '<span>greedy, biggest coin first<b>' + GR_GC.join(' + ') + ' = ' + GR_GC.length + ' coins ✗</b></span>' +
        '<span>best (dynamic programming)<b>' + GR_DP.join(' + ') + ' = ' + GR_DP.length + ' coins ✓</b></span></div>',
        { w: 740, cls: 'card amber hidden' }) +
      moral('dal-m-gr-moral', 398, 'Greedy: one quick pass — but prove the rule, or test it against brute force'),
    steps: [
      { line: [0, 1], say: 'Eight meeting requests, one room. Book as <b>many</b> meetings as possible with no overlaps.', run: function (a) {
        a.show(ids('dal-m-gr-m', GR_K).concat(['dal-m-gr-side'])); grRender(a, false, 0, -1);
      }, wait: 2600 },
      { line: 2, say: 'The greedy rule: sort by <b>end time</b>, earliest first.', run: function (a) {
        grRender(a, true, 0, -1);
      }, wait: 2400 },
      grStep(0, 0, [4, 5, 6, 7], '<b>A</b> ends first, and the room is free — book it. The room is now busy until 4.'),
      grStep(1, 2, [5, 8], 'B starts at 3 and C at 0 — both before 4, so they are <b>skipped</b>.'),
      grStep(3, 3, [5, 6, 7], '<b>D</b> starts at 5, after 4 — book it. Free again at 7.'),
      grStep(4, 6, [5, 8], 'E, F and G all start before 7 — skip.'),
      { line: [5, 6, 7, 10], say: '<b>H</b> starts at 8 — book it. Three meetings, and brute force over all subsets agrees: 3 is the most.', run: function (a) {
        grRender(a, true, 7, 7);
        a.later(750, function () { grRender(a, true, 8, -1); grCards(a, 'dal-m-gr-chk'); });
      }, wait: 3400 },
      { line: 2, say: 'The rule matters. Taking the <b>earliest start</b> instead books C first and ends with only ' + GR_START.picks.length + '.', run: function (a) {
        grRender(a, true, 8, -1); grCards(a, 'dal-m-gr-why');
        a.add(GR_START.picks.map(function (k) { return 'dal-m-gr-m' + k; }), 'dal-m-alt');
      }, wait: 3400 },
      { line: [13, 14, 15, 16, 17, 18, 19], say: 'Greedy is not always right: for amount 6, “biggest coin first” uses <b>' + GR_GC.length + '</b> coins, but ' + GR_DP.join(' + ') + ' needs only <b>' + GR_DP.length + '</b>.', run: function (a) {
        grRender(a, true, 8, -1); grCards(a, 'dal-m-gr-coin');
      }, wait: 3800 },
      { say: 'When greedy works it is simple and fast — here O(n log n) for the sort.', run: function (a) {
        grCards(a, null); a.show('dal-m-gr-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* "Go deeper" notes for the intermediate lessons */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'big-o': {
      facts: [
        ['Measures', 'How the <b>step count</b> grows with input size n — not seconds'],
        ['Common order', '<b>O(1) &lt; O(log n) &lt; O(n) &lt; O(n log n) &lt; O(n²) &lt; O(2ⁿ)</b>'],
        ['Rules', 'Drop constants (3n → n) and lower terms (n² + n → n²)'],
        ['Loops', 'Loops in sequence <b>add</b>; nested loops <b>multiply</b>']
      ],
      pitfalls: [
        'Ignoring hidden loops: <code>list.contains</code> or <code>String +=</code> inside a loop can turn O(n) into O(n²).',
        'Treating Big-O as exact time — for small n an O(n²) method with tiny constants can beat an O(n log n) one.',
        'Forgetting space: a fast method that copies the whole input each call can run out of memory.'
      ],
      uses: [
        'Choosing a data structure: <code>HashSet</code> lookups are O(1) on average, <code>ArrayList.contains</code> is O(n).',
        'Spotting code that will not scale before the data grows.',
        'Comparing algorithms in design reviews and interviews.'
      ],
      interview: [
        { q: 'What is the complexity of two loops one after another, each over n items?', a: 'O(n) + O(n) = O(2n) = O(n). Only nesting multiplies.' },
        { q: 'Big-O, Big-Θ and Big-Ω — what is the difference?', a: 'Big-O is an upper bound, Big-Ω a lower bound, and Big-Θ a tight bound (both). In everyday use “O(n)” usually means the tight worst-case bound.' }
      ]
    },
    'dfs-topo-sort': {
      facts: [
        ['Time', '<b>O(V + E)</b> — every node and arrow is handled once'],
        ['Space', '<b>O(V)</b> for the seen set and the call stack'],
        ['Requires', 'A <b>DAG</b> (directed graph with no cycles)'],
        ['Result', 'Reverse of the DFS finish order; often more than one valid order exists']
      ],
      pitfalls: [
        'Not detecting cycles: track a third state, “on the stack”. An arrow to a node on the stack means a cycle.',
        'Deep recursion on long chains can overflow the Java stack — use an explicit stack for big graphs.',
        'Forgetting the outer loop, so nodes not reachable from the first start node are never visited.'
      ],
      uses: [
        'Build tools and package managers ordering tasks and dependencies.',
        'Spreadsheets recalculating cells in dependency order.',
        'Course prerequisites, job schedulers and data pipelines.'
      ],
      interview: [
        { q: 'How else can you topologically sort?', a: 'Kahn’s algorithm: repeatedly take a node with no incoming arrows (in-degree 0), using a queue. If some nodes are never taken, the graph has a cycle.' },
        { q: 'How does DFS differ from BFS?', a: 'DFS goes deep first using a stack (often the call stack); BFS goes level by level using a queue. BFS finds shortest paths in unweighted graphs; DFS is natural for ordering, cycles and connected parts.' }
      ]
    },
    'two-pointers-window': {
      facts: [
        ['Time', '<b>O(n)</b> — each pointer moves at most n times'],
        ['Space', '<b>O(1)</b> extra'],
        ['Needs', 'A window that only gets “worse” as it grows (e.g. sums of non-negative numbers)'],
        ['Fixed size', 'For a window of size k, add the new item and subtract the one leaving']
      ],
      pitfalls: [
        'Using it with negative numbers: shrinking no longer always lowers the sum, so the method breaks.',
        'Off-by-one errors in the length: it is <code>right - left + 1</code>.',
        'Moving the left pointer with <code>if</code> instead of <code>while</code> — one step may not be enough.'
      ],
      uses: [
        'Rate limiters counting requests in the last 60 seconds.',
        'Longest substring without repeating characters.',
        'Moving averages over time series; pair sums in a sorted array.'
      ],
      interview: [
        { q: 'Find two numbers in a sorted array that add up to a target.', a: 'Start one pointer at each end. If the sum is too small, move the left one right; if too big, move the right one left. O(n) time, O(1) space.' },
        { q: 'Why is the sliding window O(n) when it has a loop inside a loop?', a: 'The inner <code>while</code> only moves <code>left</code> forward, and left never passes n, so across the whole run it does at most n steps in total.' }
      ]
    },
    'greedy': {
      facts: [
        ['Idea', 'Take the best-looking choice now and never undo it'],
        ['Meetings', '<b>O(n log n)</b> for the sort, then one O(n) pass'],
        ['Works when', 'The problem has the <b>greedy-choice property</b> and optimal substructure'],
        ['Proof tool', '<b>Exchange argument</b>: swap any optimal choice for the greedy one without making things worse']
      ],
      pitfalls: [
        'Trusting a greedy rule without proof — test it against brute force on small inputs.',
        'Picking the wrong key: earliest start or shortest meeting do not give the maximum.',
        'Using greedy for coin change with unusual coin sets; use dynamic programming instead.'
      ],
      uses: [
        'Scheduling: meeting rooms, CPU jobs, deadlines.',
        'Huffman coding for compression.',
        'Minimum spanning trees (Kruskal, Prim) and Dijkstra’s shortest paths.'
      ],
      interview: [
        { q: 'Why does “earliest end first” give the most meetings?', a: 'Any optimal schedule can swap its first meeting for the one that ends earliest: it ends no later, so the rest still fits. Repeat for each next meeting.' },
        { q: 'When does greedy coin change work?', a: 'For “canonical” coin systems such as 1, 5, 10, 25. For sets like {1, 3, 4} it can fail, so dynamic programming is the safe choice.' }
      ]
    }
  });
})();
