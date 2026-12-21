/* Algorithms track — advanced lessons (Quick Sort, Dijkstra, Dynamic Programming).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson pre-computes a list of complete "frames" by actually running the algorithm,
 * and every step renders frames in order with a.later — so the numbers always match the code
 * and fast-forward (a.instant) lands on exactly the same picture as live playback. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  /* change text only when it differs (flashes the change during live play) */
  var put = function (a, id, html) { var e = a.el(id); if (e && e.innerHTML !== html) a.set(id, html); };
  /* play frames [from..to] of a lesson: first one now, the rest every `gap` ms */
  var play = function (a, render, F, from, to, gap) {
    for (var k = from; k <= to; k++) {
      (function (k) { if (k === from) render(a, F[k]); else a.later((k - from) * gap, function () { render(a, F[k]); }); })(k);
    }
  };
  var span = function (from, to, gap, extra) { return (to - from) * gap + (extra || 1500); };

  var S = [];

  /* ======================= A1. Quick Sort (Lomuto) ======================= */
  var QA = [7, 2, 9, 4, 1, 5];
  var qx = function (k) { return 175 + 80 * k; }, QY = 176;
  var qFrames = (function () {
    var arr = QA.slice(), done = [], F = [];
    var snap = function (o) { o.o = arr.slice(); o.done = done.slice(); F.push(o); };
    var swap = function (x, y) { var t = arr[x]; arr[x] = arr[y]; arr[y] = t; };
    var part = function (lo, hi) {
      var call = 'partition(a, ' + lo + ', ' + hi + ')', pv = arr[hi], i = lo;
      snap({ lo: lo, hi: hi, i: i, scan: lo, cur: null, piv: true, call: call, st: 'pivot = ' + pv + ', i = ' + lo });
      for (var j = lo; j < hi; j++) {
        if (arr[j] < pv) {
          snap({ lo: lo, hi: hi, i: i, scan: j, cur: j, piv: true, call: call,
            st: 'a[' + j + '] = ' + arr[j] + ' < ' + pv + ' → swap a[' + i + '] ↔ a[' + j + ']' });
          swap(i, j); i++;
          snap({ lo: lo, hi: hi, i: i, scan: j + 1, cur: null, piv: true, call: call, st: 'swapped, i = ' + i });
        } else {
          snap({ lo: lo, hi: hi, i: i, scan: j, cur: j, piv: true, call: call,
            st: 'a[' + j + '] = ' + arr[j] + ' ≥ ' + pv + ' → leave it' });
        }
      }
      snap({ lo: lo, hi: hi, i: i, scan: hi, cur: null, piv: true, hl: [i], call: call,
        st: 'swap pivot: a[' + i + '] ↔ a[' + hi + ']' });
      swap(i, hi); done.push(pv);
      snap({ lo: lo, hi: hi, i: i, scan: hi + 1, cur: null, piv: false, call: call,
        st: pv + ' is final at index ' + i + ' → return ' + i });
      return i;
    };
    var qs = function (lo, hi) {
      if (lo > hi) return;
      if (lo === hi) {
        done.push(arr[lo]);
        snap({ lo: lo, hi: hi, i: null, scan: lo, cur: null, piv: false, call: 'quickSort(a, ' + lo + ', ' + hi + ')',
          st: 'one item → already in place' });
        return;
      }
      var p = part(lo, hi);
      qs(lo, p - 1); qs(p + 1, hi);
    };
    qs(0, QA.length - 1);
    return F;
  })();
  var qRender = function (a, f) {
    f.o.forEach(function (v, k) {
      var id = 'q' + v, t = 'gray', dim = false;
      if (f.done.indexOf(v) >= 0) t = 'green';
      else if (k < f.lo || k > f.hi) dim = true;
      else if (f.piv && k === f.hi) t = 'purple';
      else if ((f.hl && f.hl.indexOf(k) >= 0) || k === f.cur) t = 'amber';
      else if (f.i !== null && k < f.i) t = 'blue';
      else if (k < f.scan) t = 'red';
      a.move(id, qx(k), QY);
      tone(a, id, t);
      a[dim ? 'add' : 'rm'](id, 'dim');
      a[t === 'amber' ? 'add' : 'rm'](id, 'glow');
    });
    if (f.i === null) a.hide('qi'); else { a.show('qi'); a.move('qi', qx(f.i), 128); }
    if (f.cur === null) a.hide('qj'); else { a.show('qj'); a.move('qj', qx(f.cur), 264); }
    put(a, 'q-call', f.call);
    put(a, 'q-st-t', f.st);
  };
  var QL = qFrames.length - 1;
  var qStep = function (from, to, gap, line, say) {
    return { line: line, say: say, run: function (a) { a.show('q-call q-st'); play(a, qRender, qFrames, from, to, gap); }, wait: span(from, to, gap, 1900) };
  };
  S.push({
    id: 'quick-sort', title: 'Quick Sort', pillar: 'Divide & Conquer', file: 'QuickSort.java',
    tag: 'Pick a <b>pivot</b>, move smaller items to its left, then sort each side the same way.',
    code: [
      'void quickSort(int[] a, int lo, int hi) {',
      '    if (lo >= hi) return;',
      '    int p = partition(a, lo, hi);',
      '    quickSort(a, lo, p - 1);',
      '    quickSort(a, p + 1, hi);',
      '}',
      'int partition(int[] a, int lo, int hi) {',
      '    int pivot = a[hi], i = lo;',
      '    for (int j = lo; j < hi; j++) {',
      '        if (a[j] < pivot) swap(a, i++, j);',
      '    }',
      '    swap(a, i, hi);   // pivot to its spot',
      '    return i;',
      '}',
      'void swap(int[] a, int x, int y) {',
      '    int t = a[x]; a[x] = a[y]; a[y] = t;',
      '}'
    ].join('\n'),
    html: svg() +
      I('q-leg', 40, 36, '<span class="chip purple">pivot</span> <span class="chip blue">&lt; pivot</span> ' +
        '<span class="chip red">≥ pivot</span> <span class="chip green">final</span>', {}) +
      I('q-call', 40, 86, 'quickSort(a, 0, 5)', { cls: 'chip big purple hidden' }) +
      QA.map(function (v, k) {
        return I('q' + v, qx(k), QY, String(v), { w: 64, h: 64, cls: 'xg-cell gray hidden' });
      }).join('') +
      range(6).map(function (k) { return I('qx' + k, qx(k), 246, String(k), { w: 64, cls: 'xg-idx' }); }).join('') +
      I('qi', qx(0), 128, 'i<br>▼', { w: 64, cls: 'xg-ptr blue hidden' }) +
      I('qj', qx(0), 264, '▲<br>j', { w: 64, cls: 'xg-ptr amber hidden' }) +
      I('q-st', 100, 318, '<span class="chip big" id="q-st-t">&nbsp;</span>', { w: 600, cls: 'hidden', style: 'text-align:center' }) +
      I('q-note', 110, 288, '<div class="hd">How good is the pivot?</div>' +
        '<div class="xg-nl"><b>Average</b>: splits near the middle → log n levels → <b>O(n log n)</b></div>' +
        '<div class="xg-nl"><b>Worst</b>: sorted input + last pivot → n−1 / 0 splits → <b>O(n²)</b></div>',
        { w: 580, cls: 'card amber hidden' }) +
      moral(398, 'Quick sort: in-place partitioning — O(n log n) average, O(n²) worst'),
    steps: [
      { line: 0, say: 'Six unsorted numbers. Quick sort rearranges them <b>in place</b>.', run: function (a) {
        a.show(QA.map(function (v) { return 'q' + v; }).join(' '));
      }, wait: 2000 },
      qStep(0, 0, 0, [2, 7], 'Lomuto partition: the last item, <b>5</b>, is the pivot; <code>i</code> marks where the next small item goes.'),
      qStep(1, 3, 850, [8, 9], '<code>j</code> scans: 7 ≥ 5 stays put, 2 &lt; 5 is <b>swapped</b> into a[i] and i moves right.'),
      qStep(4, 8, 850, [8, 9], '9 stays; 4 and 1 are smaller than 5, so each joins the left zone.'),
      qStep(9, 10, 1000, [11, 12], 'Swap the pivot into a[i]: <b>5</b> is now in its final spot, index 3.'),
      qStep(11, 20, 600, 3, 'Recurse on the left part [2, 4, 1]: pivots 1, then 2, lock into place.'),
      qStep(21, QL, 700, 4, 'Recurse on the right part [9, 7]: pivot 7 swaps in front of 9 — <b>sorted</b>.'),
      { line: 7, say: 'Pivot choice matters: sorted input with a last-item pivot degrades to <b>O(n²)</b>.', run: function (a) {
        qRender(a, qFrames[QL]); a.hide('qi qj q-st q-call'); a.show('q-note');
      }, wait: 3600 },
      { say: 'Balanced splits give log n levels of O(n) partitioning work each.', run: function (a) { a.show('moral'); }, wait: 3600 }
    ]
  });

  /* ======================= A2. Dijkstra's Shortest Path ======================= */
  var NP = { A: [70, 190], B: [190, 92], C: [190, 288], D: [330, 92], E: [330, 288], F: [450, 190] };
  var NODES = ['A', 'B', 'C', 'D', 'E', 'F'];
  var WE = { AB: 4, AC: 2, BC: 1, BD: 5, CD: 8, CE: 11, DE: 3, DF: 4, EF: 2 };
  var WL = { AB: [120, 129], AC: [120, 251], BC: [172, 190], BD: [260, 76], CD: [274, 199], CE: [260, 304], DE: [347, 190], DF: [401, 129], EF: [401, 251] };
  var DL = { A: [42, 146], B: [172, 44], C: [172, 318], D: [312, 44], E: [312, 318], F: [442, 146] };
  var eKey = function (u, v) { return u < v ? u + v : v + u; };
  var nbrs = function (u) {
    return NODES.filter(function (v) { return WE[eKey(u, v)] !== undefined; });
  };
  var INF = Infinity;
  var fmt = function (d) { return d === INF ? '∞' : String(d); };
  var dFrames = (function () {
    var dist = {}, via = {}, done = [], pq = [], F = [], pop = -1;
    NODES.forEach(function (n) { dist[n] = INF; via[n] = null; });
    var snap = function (o) {
      o.dist = JSON.parse(JSON.stringify(dist, function (k, v) { return v === INF ? 'INF' : v; }));
      NODES.forEach(function (n) { if (o.dist[n] === 'INF') o.dist[n] = INF; });
      o.via = JSON.parse(JSON.stringify(via)); o.done = done.slice();
      o.pq = pq.slice().sort(function (x, y) { return x[1] - y[1]; });
      o.pop = pop; F.push(o);
    };
    dist.A = 0; pq.push(['A', 0]);
    snap({ cur: null, edge: null, st: 'dist[A] = 0, push A:0' });
    while (pq.length) {
      pq.sort(function (x, y) { return x[1] - y[1]; });
      var top = pq.shift(), u = top[0], d = top[1];
      pop++;
      if (d > dist[u]) { snap({ cur: null, edge: null, st: u + ':' + d + ' is stale (' + d + ' > ' + dist[u] + ') → skip' }); continue; }
      done.push(u);
      snap({ cur: u, edge: null, st: 'poll ' + u + ' — dist ' + d + ' is final' });
      nbrs(u).forEach(function (v) {
        if (done.indexOf(v) >= 0) return;
        var w = WE[eKey(u, v)], nd = dist[u] + w, old = dist[v];
        if (nd < old) {
          dist[v] = nd; via[v] = u; pq.push([v, nd]);
          snap({ cur: u, edge: eKey(u, v), st: 'dist[' + v + '] = ' + dist[u] + ' + ' + w + ' = ' + nd + ' < ' + fmt(old) + ' ✓' });
        } else {
          snap({ cur: u, edge: eKey(u, v), st: v + ': ' + dist[u] + ' + ' + w + ' = ' + nd + ' ≥ ' + old + ' → no change' });
        }
      });
    }
    return F;
  })();
  /* frame index range of a set of polls */
  var dRange = function (p0, p1) {
    var f = -1, t = -1;
    dFrames.forEach(function (fr, k) { if (fr.pop >= p0 && fr.pop <= p1) { if (f < 0) f = k; t = k; } });
    return [f, t];
  };
  var tokId = function (e) { return 'pq-' + e[0] + e[1]; };
  var ALLTOK = [];
  dFrames.forEach(function (fr) { fr.pq.forEach(function (e) { if (ALLTOK.indexOf(tokId(e)) < 0) ALLTOK.push(tokId(e)); }); });
  var tx = function (k) { return 528 + 58 * k; };
  var dRender = function (a, f, tree) {
    NODES.forEach(function (n) {
      var t = f.done.indexOf(n) >= 0 ? 'green' : f.dist[n] !== INF ? 'blue' : 'gray';
      if (n === f.cur) t = 'amber';
      tone(a, 'dn-' + n + ' dr-' + n, t);
      a[n === f.cur ? 'add' : 'rm']('dn-' + n, 'glow');
      put(a, 'dd-' + n, fmt(f.dist[n]));
      put(a, 'td-' + n, fmt(f.dist[n]));
      put(a, 'tv-' + n, f.via[n] || '—');
    });
    Object.keys(WE).forEach(function (k) {
      var isTree = f.via[k[0]] === k[1] || f.via[k[1]] === k[0];
      a[isTree ? 'add' : 'rm']('de-' + k, 'xg-hot');
      a[k === f.edge ? 'add' : 'rm']('de-' + k, 'xg-try');
      a[tree && !isTree ? 'add' : 'rm']('de-' + k + ' dw-' + k, 'xg-faint');
    });
    var inq = f.pq.map(tokId);
    ALLTOK.forEach(function (id) { if (inq.indexOf(id) < 0) { a.hide(id); a.rm(id, 'xg-stale'); } });
    f.pq.forEach(function (e, k) {
      var id = tokId(e);
      a.move(id, tx(k), 310); a.show(id);
      a[e[1] > f.dist[e[0]] ? 'add' : 'rm'](id, 'xg-stale');
    });
    put(a, 'd-st-t', f.st);
  };
  var dStep = function (p0, p1, line, say, gap) {
    var r = dRange(p0, p1);
    return { line: line, say: say, run: function (a) { a.show('d-st'); play(a, dRender, dFrames, r[0], r[1], gap || 1000); }, wait: span(r[0], r[1], gap || 1000, 2200) };
  };
  var DLAST = dFrames.length - 1;
  S.push({
    id: 'dijkstra', title: "Dijkstra's Shortest Path", pillar: 'Graphs', file: 'Dijkstra.java',
    tag: 'Always settle the <b>closest</b> unsettled node next, then try to shorten paths through it.',
    code: [
      'int[] dijkstra(List<Edge>[] g, int s) {',
      '    int[] dist = new int[g.length];',
      '    Arrays.fill(dist, Integer.MAX_VALUE);',
      '    dist[s] = 0;',
      '    var pq = new PriorityQueue<int[]>(',
      '        (x, y) -> x[1] - y[1]);',
      '    pq.add(new int[]{s, 0});',
      '    while (!pq.isEmpty()) {',
      '        int[] top = pq.poll();',
      '        int u = top[0];',
      '        if (top[1] > dist[u]) continue;',
      '        for (Edge e : g[u]) {',
      '            int nd = dist[u] + e.w;',
      '            if (nd < dist[e.to]) { // relax',
      '                dist[e.to] = nd;',
      '                pq.add(new int[]{e.to, nd});',
      '            }',
      '        }',
      '    }',
      '    return dist;',
      '}'
    ].join('\n'),
    html: svg(Object.keys(WE).map(function (k) {
      var s = NP[k[0]], d = NP[k[1]];
      return wire('de-' + k, 'M ' + s[0] + ' ' + s[1] + ' L ' + d[0] + ' ' + d[1], { cls: 'xg-edge', marker: 'none' });
    }).join('')) +
      Object.keys(WE).map(function (k) { return I('dw-' + k, WL[k][0] - 14, WL[k][1] - 11, String(WE[k]), { w: 28, cls: 'xg-w' }); }).join('') +
      NODES.map(function (n) {
        return I('dn-' + n, NP[n][0] - 24, NP[n][1] - 24, n, { w: 48, h: 48, cls: 'xg-node gray' }) +
          I('dd-' + n, DL[n][0], DL[n][1], '∞', { w: 36, cls: 'xg-dl' });
      }).join('') +
      I('tbl', 520, 48, '<div class="xg-tr xg-th"><span>node</span><span>dist</span><span>via</span></div>' +
        NODES.map(function (n) {
          return '<div class="xg-tr gray" id="dr-' + n + '"><span>' + n + '</span><span id="td-' + n + '">∞</span><span id="tv-' + n + '">—</span></div>';
        }).join(''), { w: 240, cls: 'card xg-tbl' }) +
      I('pq-l', 520, 282, 'priority queue · smallest first', { cls: 'label' }) +
      I('pq-box', 520, 302, '', { w: 240, h: 56, cls: 'region' }) +
      ALLTOK.map(function (id) { return I(id, tx(0), 310, id.slice(3, 4) + ':' + id.slice(4), { w: 52, h: 40, cls: 'xg-tok hidden' }); }).join('') +
      I('d-st', 20, 352, '<span class="chip big" id="d-st-t">&nbsp;</span>', { w: 470, cls: 'hidden', style: 'text-align:center' }) +
      moral(398, 'Dijkstra: closest-first with a heap — O((V + E) log V)'),
    steps: [
      { line: [1, 2, 3, 6], say: 'Start at <b>A</b>: its distance is 0, every other node is ∞.', run: function (a) {
        a.show('d-st'); dRender(a, dFrames[0]);
      }, wait: 2400 },
      dStep(0, 0, [8, 12, 13, 14, 15], 'Poll A (0) and <b>relax</b> its edges: B = 4, C = 2.'),
      dStep(1, 1, [8, 12, 13, 14, 15], 'Poll C (2): B improves to 2 + 1 = <b>3</b>; D = 10, E = 13.'),
      dStep(2, 2, [8, 12, 13, 14], 'Poll B (3): D improves to 3 + 5 = <b>8</b>.'),
      dStep(3, 3, [8, 10], 'B:4 is an old, <b>stale</b> entry — B already has 3, so skip it.'),
      dStep(4, 4, [8, 12, 13, 14, 15], 'Poll D (8): E improves to 8 + 3 = <b>11</b>, F = 8 + 4 = 12.'),
      dStep(5, 6, [10, 12, 13], 'Skip stale D:10, poll E (11): 11 + 2 = 13 is not shorter than 12.'),
      { line: [7, 19], say: 'Poll F (12), skip stale E:13 — the green edges form the <b>shortest-path tree</b>.', run: function (a) {
        a.show('d-st');
        var r = dRange(7, 99);
        play(a, dRender, dFrames, r[0], r[1], 1000);
        a.later((r[1] - r[0] + 1) * 1000, function () { dRender(a, dFrames[DLAST], true); put(a, 'd-st-t', 'path to E: A → C → B → D → E = 11'); });
      }, wait: 5200 },
      { say: 'Each node is settled once, in order of distance (edge weights must be ≥ 0).', run: function (a) {
        dRender(a, dFrames[DLAST], true); a.hide('d-st'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= A3. Dynamic Programming (Fibonacci) ======================= */
  /* naive call tree of fib(5): nodes in call (pre-)order, leaves spaced evenly */
  var FT = (function () {
    var nodes = [], leaf = 0;
    var build = function (n, d, parent) {
      var me = { id: 'ft' + nodes.length, n: n, d: d, parent: parent, kids: [] };
      nodes.push(me);
      if (n >= 2) { me.kids.push(build(n - 1, d + 1, me)); me.kids.push(build(n - 2, d + 1, me)); me.x = (me.kids[0].x + me.kids[1].x) / 2; }
      else { me.x = 50 + 60 * leaf++; }
      return me;
    };
    build(5, 0, null);
    nodes.forEach(function (t) { t.y = 76 + 62 * t.d; });
    return nodes;
  })();
  /* memoized run: which calls happen, which are memo hits, which are never made */
  var MEMO = (function () {
    var memo = {}, seen = {}, order = [];
    var walk = function (t) {
      seen[t.id] = 'call';
      if (t.n < 2) return t.n;
      if (memo[t.n]) { seen[t.id] = 'hit'; return memo[t.n]; }
      var v = walk(t.kids[0]) + walk(t.kids[1]);
      memo[t.n] = v; order.push([t.id, t.n, v]);
      return v;
    };
    walk(FT[0]);
    return { seen: seen, order: order };
  })();
  var NAIVE_CALLS = FT.length;
  var MEMO_CALLS = FT.filter(function (t) { return MEMO.seen[t.id]; }).length;
  var countOf = function (n) { return FT.filter(function (t) { return t.n === n; }).length; };
  var allT = FT.map(function (t) { return t.id; }).join(' ');
  var allE = FT.filter(function (t) { return t.parent; }).map(function (t) { return 'fe-' + t.id; }).join(' ');
  var DPV = [0, 1, 1, 2, 3, 5];
  var px = function (k) { return 170 + 80 * k; };
  var dpCell = function (a, k, t) { tone(a, 'dp' + k, t); a[t === 'amber' ? 'add' : 'rm']('dp' + k, 'glow'); };
  /* memo phase: show the memoized picture up to (and including) memo entry `upto` */
  var memoState = function (a, upto) {
    var hitsUpto = upto >= 2 ? ['ft7'] : [];
    if (upto >= 3) hitsUpto.push('ft10');
    FT.forEach(function (t) {
      var s = MEMO.seen[t.id], id = t.id, k = -1;
      MEMO.order.forEach(function (o, j) { if (o[0] === id) k = j; });
      a.rm(id, 'dim glow');
      var anc = t.parent; while (anc && MEMO.seen[anc.id] !== 'hit') anc = anc.parent;
      if (!s && anc && hitsUpto.indexOf(anc.id) >= 0) { tone(a, id, 'gray'); a.add(id, 'dim'); a.add('fe-' + id, 'xg-faint'); return; }
      var pk = -1;
      if (t.parent) MEMO.order.forEach(function (o, j) { if (o[0] === t.parent.id) pk = j; });
      if (!s) tone(a, id, 'gray');
      else if (s === 'hit') tone(a, id, hitsUpto.indexOf(id) >= 0 ? 'green' : 'gray');
      else if (k >= 0 && k <= upto) tone(a, id, 'blue');
      else tone(a, id, t.n < 2 && pk >= 0 && pk <= upto ? 'blue' : 'gray');
      if (t.parent) a.rm('fe-' + id, 'xg-faint');
    });
    MEMO.order.forEach(function (o, j) { put(a, 'mv' + o[1], j <= upto ? String(o[2]) : '–'); tone(a, 'mc' + o[1], j <= upto ? 'blue' : 'gray'); });
  };
  S.push({
    id: 'dynamic-programming', title: 'Dynamic Programming', pillar: 'Technique', file: 'Fibonacci.java',
    tag: 'Solve each overlapping subproblem <b>once</b>, store the answer, and reuse it.',
    code: [
      '// 1) plain recursion: exponential',
      'long fib(int n) {',
      '    if (n < 2) return n;',
      '    return fib(n - 1) + fib(n - 2);',
      '}',
      '// 2) memoization (top-down): O(n)',
      'long[] memo = new long[N + 1];',
      'long fibMemo(int n) {',
      '    if (n < 2) return n;',
      '    if (memo[n] != 0) return memo[n];',
      '    return memo[n] = fibMemo(n - 1)',
      '                   + fibMemo(n - 2);',
      '}',
      '// 3) tabulation (bottom-up): O(n)',
      'long fibTab(int n) {',
      '    long[] dp = new long[n + 1];',
      '    if (n > 0) dp[1] = 1;   // dp[0] = 0',
      '    for (int i = 2; i <= n; i++)',
      '        dp[i] = dp[i - 1] + dp[i - 2];',
      '    return dp[n];',
      '}'
    ].join('\n'),
    html: svg(FT.filter(function (t) { return t.parent; }).map(function (t) {
      return wire('fe-' + t.id, 'M ' + t.parent.x + ' ' + (t.parent.y + 15) + ' L ' + t.x + ' ' + (t.y - 15), { marker: 'none' });
    }).join('')) +
      FT.map(function (t) { return I(t.id, t.x - 23, t.y - 15, 'f(' + t.n + ')', { w: 46, h: 30, cls: 'xg-fn gray hidden' }); }).join('') +
      I('f-calls', 540, 64, 'calls: <b id="f-calls-n">0</b>', { cls: 'chip big hidden' }) +
      I('f-rep', 540, 116, '<div class="hd">same work, repeated</div>' +
        '<div class="field"><i>f(3)</i><b>' + countOf(3) + '×</b></div>' +
        '<div class="field"><i>f(2)</i><b>' + countOf(2) + '×</b></div>' +
        '<div class="field"><i>f(1)</i><b>' + countOf(1) + '×</b></div>', { w: 220, cls: 'card red hidden' }) +
      I('f-big', 540, 270, '<div class="hd">fib(40) without memo</div><b class="xg-big">331,160,281</b> calls', { w: 220, cls: 'card amber hidden' }) +
      I('f-memo', 540, 116, '<div class="hd">memo[]</div><div class="xg-mrow">' + [2, 3, 4, 5].map(function (n) {
        return '<div class="xg-mc gray" id="mc' + n + '"><small>' + n + '</small><b id="mv' + n + '">–</b></div>';
      }).join('') + '</div>', { w: 220, cls: 'card blue hidden' }) +
      I('f-leg', 540, 232, '<span class="chip blue">computed</span> <span class="chip green">memo hit</span>', { cls: 'hidden' }) +
      I('dp-l', 70, 186, 'dp', { cls: 'label hidden' }) +
      DPV.map(function (v, k) {
        return I('dp' + k, px(k), 170, '<b id="dpv' + k + '">&nbsp;</b>', { w: 64, h: 60, cls: 'xg-cell gray hidden' }) +
          I('dpi' + k, px(k), 238, 'i=' + k, { w: 64, cls: 'xg-idx hidden' });
      }).join('') +
      I('dp-f', 120, 290, '<span class="chip big" id="dp-f-t">&nbsp;</span>', { w: 560, cls: 'hidden', style: 'text-align:center' }) +
      moral(398, 'DP: overlapping subproblems solved once — exponential becomes O(n)'),
    steps: [
      { line: [1, 2, 3], say: '<code>fib(5)</code> calls fib(4) and fib(3), which call again… a whole <b>tree</b> of calls.', run: function (a) {
        a.show('f-calls');
        FT.forEach(function (t, k) {
          a.later(k * 140, function () {
            a.show(t.id); if (t.parent) a.draw('fe-' + t.id);
            a.text('f-calls-n', String(k + 1));
          });
        });
      }, wait: 3600 },
      { line: 3, say: 'The same subproblems are solved over and over: f(3) twice, f(2) three times.', run: function (a) {
        FT.forEach(function (t) {
          var c = t.n === 3 ? 'amber' : t.n === 2 ? 'red' : 'gray';
          tone(a, t.id, c); a[c === 'gray' ? 'add' : 'rm'](t.id, 'dim');
        });
        a.show('f-rep');
      }, wait: 3000 },
      { line: 3, say: 'Calls grow exponentially (≈ 1.6ⁿ): fib(40) needs over <b>331 million</b> of them.', run: function (a) {
        a.show('f-big'); a.flash('f-big');
      }, wait: 3000 },
      { line: [6, 7, 8, 10, 11], say: '<b>Memoize</b>: save each answer the first time it is computed — memo[2] = 1, memo[3] = 2.', run: function (a) {
        a.hide('f-rep f-big'); a.show('f-memo f-leg');
        a.rm(allT, 'dim'); tone(a, allT, 'gray');
        memoState(a, -1);
        a.later(500, function () { memoState(a, 0); });
        a.later(1400, function () { memoState(a, 1); });
      }, wait: 3200 },
      { line: 9, say: 'f(2) and f(3) are asked again — answered from <b>memo</b>, so their subtrees never run.', run: function (a) {
        a.show('f-memo f-leg');
        memoState(a, 1);
        a.later(500, function () { memoState(a, 2); });
        a.later(1400, function () { memoState(a, 3); put(a, 'f-calls-n', MEMO_CALLS + ' (was ' + NAIVE_CALLS + ')'); });
      }, wait: 3600 },
      { line: [14, 15, 16], say: '<b>Bottom-up</b>: drop recursion and fill a table from the smallest case: dp[0] = 0, dp[1] = 1.', run: function (a) {
        a.hide(allT + ' f-memo f-leg f-calls'); a.rm(allE, 'drawn');
        a.show('dp-l dp-f ' + range(6).map(function (k) { return 'dp' + k + ' dpi' + k; }).join(' '));
        range(6).forEach(function (k) { put(a, 'dpv' + k, '&nbsp;'); dpCell(a, k, 'gray'); });
        [0, 1].forEach(function (k) { put(a, 'dpv' + k, String(DPV[k])); dpCell(a, k, 'green'); });
        put(a, 'dp-f-t', 'base cases: dp[0] = 0, dp[1] = 1');
      }, wait: 2600 },
      { line: [17, 18], say: 'Each cell is the sum of the two before it — every subproblem solved exactly <b>once</b>.', run: function (a) {
        a.show('dp-l dp-f');
        range(4).forEach(function (s) {
          var i = s + 2;
          a.later(s * 1100, function () {
            range(i).forEach(function (k) { dpCell(a, k, 'green'); });
            dpCell(a, i - 1, 'amber'); dpCell(a, i - 2, 'amber');
            put(a, 'dp-f-t', 'dp[' + i + '] = dp[' + (i - 1) + '] + dp[' + (i - 2) + '] = ' + DPV[i - 1] + ' + ' + DPV[i - 2] + ' = ' + DPV[i]);
          });
          a.later(s * 1100 + 550, function () { put(a, 'dpv' + i, String(DPV[i])); dpCell(a, i, 'blue'); });
        });
        a.later(4 * 1100 + 200, function () {
          range(6).forEach(function (k) { dpCell(a, k, 'green'); });
          put(a, 'dp-f-t', 'return dp[5] = 5 — n steps, O(n)');
        });
      }, wait: 6200 },
      { line: 19, say: 'Only the last two cells are ever read, so two variables would do — <b>O(1)</b> space.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.LL_ADVANCED = S;
})();
