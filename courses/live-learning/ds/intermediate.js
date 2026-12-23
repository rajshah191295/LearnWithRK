/* Data Structures track — intermediate lessons: graph representations, union-find, Bloom filter, skip list.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage comes from the fixed data below; a check throws if the data and the text drift apart.
 * Every step sets its end state explicitly, so fast-forward lands on the same picture as playback.
 * CSS: intermediate.css (every class and element id is prefixed dds-m-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var span = function (from, to) { var r = []; for (var k = from; k < to; k++) r.push(k); return r; };
  var ids = function (p, list) { return list.map(function (k) { return p + k; }); };
  var path = function (id, d, cls, arrow) {
    return '<path id="' + id + '" class="wire dds-m-edge ' + (cls || '') + '" d="' + d + '" pathLength="1"' +
      (arrow ? ' marker-end="url(#m-arrow)"' : '') + '/>';
  };
  /* re-route a wire: hide it, then draw the new path (instant while fast-forwarding) */
  var reroute = function (a, id, d) {
    var e = a.el(id);
    if (!e) return;
    if (!d) { a.rm(id, 'drawn'); return; }
    if (e.getAttribute('d') === d && e.classList.contains('drawn')) return;
    a.rm(id, 'drawn');
    a.later(650, function () { e.setAttribute('d', d); a.draw(id); });
  };
  var setIf = function (a, id, html) { var e = a.el(id); if (e && e.innerHTML !== html) a.set(id, html); };

  var S = [];

  /* ======================= 1. Graphs: matrix vs adjacency list ======================= */
  var G = 'dds-m-g-';
  var GN = ['A', 'B', 'C', 'D', 'E'];
  var GE = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];
  var GV = GN.length;
  var GM = range(GV).map(function () { return range(GV).map(function () { return 0; }); });
  var GA = range(GV).map(function () { return []; });
  GE.forEach(function (e) { GM[e[0]][e[1]] = 1; GM[e[1]][e[0]] = 1; GA[e[0]].push(e[1]); GA[e[1]].push(e[0]); });
  var G_ONES = GM.reduce(function (s, r) { return s + r.reduce(function (t, v) { return t + v; }, 0); }, 0);
  var G_LIST = GA.reduce(function (s, l) { return s + l.length; }, 0);
  /* scale: one million users with about 100 friends each */
  var G_BIG_V = 1e6, G_BIG_DEG = 100;
  var G_BIG_M = G_BIG_V * G_BIG_V, G_BIG_L = G_BIG_V + G_BIG_V * G_BIG_DEG;
  if (G_ONES !== 10 || G_LIST !== 10 || GV * GV !== 25 || GV + 2 * GE.length !== 15 || GA[3].join() !== '1,2,4' ||
    GM[2][3] !== 1 || G_BIG_M !== 1e12 || G_BIG_L !== 1.01e8 || Math.round(G_BIG_M / G_BIG_L / 1000) * 1000 !== 10000) {
    throw new Error('graphs: data');
  }
  var GP = [[75, 84], [205, 84], [75, 180], [205, 180], [140, 258]];
  var GMX = function (c) { return 318 + c * 36; }, GMY = function (r) { return 80 + r * 36; };
  var GLX = function (j) { return 606 + j * 40; };
  var gCells = [], gList = [];
  range(GV).forEach(function (r) { range(GV).forEach(function (c) { gCells.push(G + 'c' + r + c); }); });
  range(GV).forEach(function (r) { GA[r].forEach(function (v, j) { gList.push(G + 'l' + r + j); }); });
  var gEdge = function (k) { return G + 'e' + k; };
  var gOne = function (a, u, v) {
    [[u, v], [v, u]].forEach(function (p) { var id = G + 'c' + p[0] + p[1]; setIf(a, id, '1'); tone(a, id, 'green'); });
  };

  S.push({
    level: 'mid', id: 'graphs', title: 'Graphs: Matrix vs Adjacency List', pillar: 'Graph · storage', file: 'Graph.java',
    tag: 'The same network stored two ways: a <b>V × V grid</b> for instant edge checks, or <b>neighbour lists</b> that only pay for real edges.',
    code: [
      'int V = 5;                // A..E = 0..4',
      'int[][] m = new int[V][V];  // matrix',
      'List<Integer>[] adj = new List[V];',
      'Arrays.setAll(adj, i -> new ArrayList<>());',
      '',
      'void addEdge(int u, int v) { // undirected',
      '    m[u][v] = 1; m[v][u] = 1;',
      '    adj[u].add(v);',
      '    adj[v].add(u);',
      '}',
      '// A-B  A-C  B-D  C-D  D-E',
      'addEdge(0,1); addEdge(0,2); addEdge(1,3);',
      'addEdge(2,3); addEdge(3,4);',
      '',
      'boolean hasEdge(int u, int v) {',
      '    return m[u][v] == 1;   // O(1)',
      '}',
      'List<Integer> neighbours(int u) {',
      '    return adj[u];         // O(degree)',
      '}',
      '// memory: V*V = 25 vs V + 2E = 15'
    ].join('\n'),
    html: svg(GE.map(function (e, k) {
      var p = GP[e[0]], q = GP[e[1]];
      return path(gEdge(k), 'M ' + p[0] + ' ' + p[1] + ' L ' + q[0] + ' ' + q[1]);
    }).join('')) +
      I(G + 'rg', 20, 24, '<span class="region-l">graph</span>', { w: 240, h: 270, cls: 'region hidden' }) +
      I(G + 'rm', 272, 24, '<span class="region-l">adjacency matrix</span>', { w: 244, h: 270, cls: 'region hidden' }) +
      I(G + 'rl', 528, 24, '<span class="region-l">adjacency list</span>', { w: 252, h: 270, cls: 'region hidden' }) +
      GN.map(function (n, i) { return I(G + 'n' + i, GP[i][0] - 22, GP[i][1] - 22, n, { cls: 'card dds-m-node blue hidden' }); }).join('') +
      GN.map(function (n, c) {
        return I(G + 'hc' + c, GMX(c), GMY(0) - 26, n, { w: 32, cls: 'dds-m-head hidden' }) +
          I(G + 'hr' + c, 288, GMY(c), n, { w: 22, h: 30, cls: 'dds-m-head dds-m-mid hidden' });
      }).join('') +
      gCells.map(function (id, k) {
        return I(id, GMX(k % GV), GMY(Math.floor(k / GV)), '0', { cls: 'dds-m-cell gray hidden' });
      }).join('') +
      GN.map(function (n, r) {
        return I(G + 'lk' + r, 546, GMY(r), n, { cls: 'dds-m-cell dds-m-key purple hidden' }) +
          I(G + 'la' + r, 580, GMY(r), '→', { w: 22, h: 30, cls: 'dds-m-head dds-m-mid hidden' });
      }).join('') +
      range(GV).map(function (r) {
        return GA[r].map(function (v, j) { return I(G + 'l' + r + j, GLX(j), GMY(r), GN[v], { cls: 'dds-m-cell blue hidden' }); }).join('');
      }).join('') +
      I(G + 'vc', 20, 310, 'V = 5 · E = 5', { cls: 'chip big gray hidden' }) +
      I(G + 'vb', 20, 310, '10⁶ users · ~100 friends', { cls: 'chip gray hidden' }) +
      I(G + 'has', 272, 310, 'hasEdge(C, D) → <b>true</b>', { cls: 'chip big green hidden' }) +
      I(G + 'nb', 528, 310, 'neighbours(D) → <b>[B, C, E]</b>', { cls: 'chip big blue hidden' }) +
      I(G + 'mm', 272, 310, 'V × V = <b>25</b> cells', { cls: 'chip big amber hidden' }) +
      I(G + 'ml', 528, 310, 'V + 2E = <b>15</b> entries', { cls: 'chip big green hidden' }) +
      I(G + 'bm', 272, 310, 'matrix: <b>10¹²</b> cells', { cls: 'chip big red hidden' }) +
      I(G + 'bl', 528, 310, 'list: about <b>1.01 × 10⁸</b>', { cls: 'chip big green hidden' }) +
      moral(G + 'moral', 392, 'Sparse graph → adjacency list · small or dense graph → matrix'),
    steps: [
      { line: [0, 10], say: 'A <b>graph</b> is a set of <b>vertices</b> joined by <b>edges</b>. Here: 5 people and 5 friendships.', run: function (a) {
        a.show(G + 'rg ' + G + 'vc'); a.show(ids(G + 'n', range(GV)));
        a.draw(ids(G + 'e', range(GE.length)));
      }, wait: 2600 },
      { line: 1, say: 'An <b>adjacency matrix</b> is a V × V grid. Cell [u][v] is 1 when u and v are joined, otherwise 0.', run: function (a) {
        a.show(G + 'rm'); a.show(ids(G + 'hc', range(GV)).concat(ids(G + 'hr', range(GV)), gCells));
      }, wait: 2600 },
      { line: [5, 6, 11], say: '<code>addEdge(0, 1)</code> sets <b>two</b> cells, [A][B] and [B][A], because a friendship goes both ways.', run: function (a) {
        a.add(gEdge(0), 'dds-m-hot'); a.add(G + 'n0 ' + G + 'n1', 'glow');
        a.later(400, function () { gOne(a, 0, 1); a.add(G + 'c01 ' + G + 'c10', 'glow'); });
      }, wait: 2600 },
      { line: [11, 12], say: 'The other four edges fill the grid: 10 ones, mirrored across the diagonal. The other 15 cells stay 0.', run: function (a) {
        a.rm(gEdge(0), 'dds-m-hot'); a.rm(G + 'n0 ' + G + 'n1 ' + G + 'c01 ' + G + 'c10', 'glow');
        GE.forEach(function (e, k) { a.later(k * 250, function () { gOne(a, e[0], e[1]); }); });
      }, wait: 2800 },
      { line: [14, 15], say: '<code>hasEdge(C, D)</code> reads just one cell, m[2][3]. That is <b>O(1)</b>, however big the graph.', run: function (a) {
        GE.forEach(function (e) { gOne(a, e[0], e[1]); });
        a.add(G + 'c23', 'glow'); a.add(G + 'hr2 ' + G + 'hc3', 'dds-m-on'); a.add(gEdge(3), 'dds-m-hot');
        a.show(G + 'has');
      }, wait: 2800 },
      { line: [2, 3, 7, 8], say: 'An <b>adjacency list</b> keeps, for each vertex, only the vertices it is joined to.', run: function (a) {
        a.rm(G + 'c23', 'glow'); a.rm(G + 'hr2 ' + G + 'hc3', 'dds-m-on'); a.rm(gEdge(3), 'dds-m-hot');
        a.hide(G + 'has'); a.show(G + 'rl');
        a.show(ids(G + 'lk', range(GV)).concat(ids(G + 'la', range(GV))));
        range(GV).forEach(function (r) { a.later(r * 200, function () { a.show(ids(G + 'l' + r, range(GA[r].length))); }); });
      }, wait: 2800 },
      { line: [17, 18], say: '<code>neighbours(D)</code> walks D’s list: 3 entries. The matrix would scan the whole row D, all 5 cells.', run: function (a) {
        a.show(gList);
        a.add(ids(G + 'l3', range(3)), 'glow'); a.add(ids(G + 'c3', range(GV)), 'dds-m-scan');
        a.add(G + 'n3', 'glow'); a.show(G + 'nb');
      }, wait: 3000 },
      { line: 20, say: 'Memory: the matrix always needs V² = 25 cells, mostly zeros. The list needs V + 2E = 15 entries.', run: function (a) {
        a.show(gList);
        a.rm(ids(G + 'l3', range(3)).concat([G + 'n3']), 'glow'); a.rm(ids(G + 'c3', range(GV)), 'dds-m-scan');
        a.hide(G + 'nb'); a.show(G + 'mm ' + G + 'ml');
        a.add(gCells.filter(function (id, k) { return GM[Math.floor(k / GV)][k % GV] === 0; }), 'dim');
      }, wait: 3000 },
      { line: 20, say: 'Real graphs are <b>sparse</b>. With a million users and about 100 friends each, the matrix needs 10¹² cells and the list about 10,000 times less.', run: function (a) {
        a.hide(G + 'mm ' + G + 'ml ' + G + 'vc'); a.show(G + 'bm ' + G + 'bl ' + G + 'vb');
      }, wait: 3600 },
      { say: 'Pick the storage that matches how full the graph is.', run: function (a) {
        a.hide(G + 'bm ' + G + 'bl ' + G + 'vb'); a.show(G + 'moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Union-Find ======================= */
  var U = 'dds-m-u-';
  var UN = 8;
  /* a real union-find, run on the data; each snapshot is a parent array */
  var uPar = range(UN), uSize = range(UN).map(function () { return 1; });
  var uFind = function (x, trail) {
    if (trail) trail.push(x);
    if (uPar[x] !== x) uPar[x] = uFind(uPar[x], trail);
    return uPar[x];
  };
  var uUnion = function (p, q) {
    var ra = uFind(p), rb = uFind(q);
    if (ra === rb) return;
    if (uSize[ra] < uSize[rb]) { var t = ra; ra = rb; rb = t; }
    uPar[rb] = ra; uSize[ra] += uSize[rb];
  };
  var US = [uPar.slice()];
  uUnion(0, 1); uUnion(2, 3); US.push(uPar.slice());
  uUnion(4, 5); uUnion(6, 7); US.push(uPar.slice());
  var U_R1 = uFind(1), U_R3 = uFind(3);
  uUnion(1, 3); US.push(uPar.slice());
  uUnion(5, 7); US.push(uPar.slice());
  var U_TRAIL = []; uFind(3, U_TRAIL); US.push(uPar.slice());
  var U_A = uFind(1), U_B = uFind(7); US.push(uPar.slice());
  var uGroups = function (par) { return par.filter(function (p, i) { return p === i; }).length; };
  if (US.map(function (s) { return s.join(''); }).join(' ') !== '01234567 00224567 00224466 00024466 00024446 00004446 00004444' ||
    U_R1 !== 0 || U_R3 !== 2 || U_TRAIL.join() !== '3,2,0' || U_A !== 0 || U_B !== 4 ||
    US.map(uGroups).join() !== '8,6,4,3,2,2,2' || uSize[0] !== 4 || uSize[4] !== 4) {
    throw new Error('union-find: data');
  }
  var U_SLOT = 52, U_GAP = 14, UY = function (d) { return 76 + d * 72; };
  var uLayout = function (par) {
    var kids = range(UN).map(function () { return []; }), roots = [];
    par.forEach(function (p, i) { if (p === i) roots.push(i); else kids[p].push(i); });
    var w = function (n) { return Math.max(1, kids[n].reduce(function (s, c) { return s + w(c); }, 0)); };
    var total = roots.reduce(function (s, r) { return s + w(r); }, 0) * U_SLOT + (roots.length - 1) * U_GAP;
    var x = 20 + (500 - total) / 2, pos = {};
    var place = function (n, x0, d) {
      pos[n] = [Math.round(x0 + w(n) * U_SLOT / 2), UY(d)];
      var cx = x0;
      kids[n].forEach(function (c) { place(c, cx, d + 1); cx += w(c) * U_SLOT; });
    };
    roots.forEach(function (r) { place(r, x, 0); x += w(r) * U_SLOT + U_GAP; });
    return pos;
  };
  var U_TONE = { 0: 'blue', 2: 'green', 4: 'purple', 6: 'amber' };
  var uRootOf = function (par, i) { while (par[i] !== i) i = par[i]; return i; };
  var uApply = function (a, k) {
    var par = US[k], pos = uLayout(par);
    range(UN).forEach(function (i) {
      var c = pos[i], t = U_TONE[uRootOf(par, i)] || 'gray';
      a.move(U + 'n' + i, c[0] - 22, c[1] - 22);
      tone(a, [U + 'n' + i, U + 'a' + i], t);
      setIf(a, U + 'a' + i, String(par[i]));
      var d = null;
      if (par[i] !== i) {
        var p = pos[par[i]], dx = p[0] - c[0], dy = p[1] - c[1], L = Math.sqrt(dx * dx + dy * dy), f = (L - 26) / L;
        d = 'M ' + c[0] + ' ' + c[1] + ' L ' + Math.round(c[0] + dx * f) + ' ' + Math.round(c[1] + dy * f);
      }
      reroute(a, U + 'e' + i, d);
    });
    setIf(a, U + 'gv', String(uGroups(par)));
  };
  var uCard = function (a, h, f1, f2, act) {
    a.show(U + 'op');
    setIf(a, U + 'oh', h); setIf(a, U + 'o1', f1); setIf(a, U + 'o2', f2); setIf(a, U + 'o3', act);
  };
  var uAllN = ids(U + 'n', range(UN)), uAllE = ids(U + 'e', range(UN));
  var uClear = function (a) { a.rm(uAllN, 'glow'); a.rm(uAllE, 'dds-m-hot'); };

  S.push({
    level: 'mid', id: 'union-find', title: 'Union-Find', pillar: 'Sets · grouping', file: 'UnionFind.java',
    tag: 'Keep items in <b>groups</b> with one parent array: merge two groups, or ask “same group?”, in almost constant time.',
    code: [
      'int[] parent = new int[8];',
      'int[] size = new int[8];',
      'for (int i = 0; i < 8; i++) {',
      '    parent[i] = i; size[i] = 1;   // alone',
      '}',
      'int find(int x) {',
      '    if (parent[x] != x)  // path compression',
      '        parent[x] = find(parent[x]);',
      '    return parent[x];       // the root',
      '}',
      'boolean union(int a, int b) {',
      '    int ra = find(a), rb = find(b);',
      '    if (ra == rb) return false;  // joined',
      '    if (size[ra] < size[rb]) { // ra: big',
      '        int t = ra; ra = rb; rb = t; }',
      '    parent[rb] = ra;     // small under big',
      '    size[ra] += size[rb];',
      '    return true;',
      '}',
      'union(0,1); union(2,3);',
      'union(4,5); union(6,7);',
      'union(1, 3);         // {0,1} + {2,3}',
      'union(5, 7);         // {4,5} + {6,7}',
      'find(3);         // 3 → 2 → 0, then 3 → 0',
      'find(1) == find(7);  // false: 0 vs 4'
    ].join('\n'),
    html: svg(range(UN).map(function (i) { return path(U + 'e' + i, 'M 0 0 L 0 0', '', true); }).join('')) +
      I(U + 'rf', 20, 20, '<span class="region-l">forest · arrows point to the parent</span>', { w: 500, h: 236, cls: 'region hidden' }) +
      range(UN).map(function (i) {
        var p = uLayout(US[0])[i];
        return I(U + 'n' + i, p[0] - 22, p[1] - 22, String(i), { cls: 'card dds-m-node gray hidden' });
      }).join('') +
      I(U + 'al', 40, 268, 'parent[i]', { cls: 'label hidden' }) +
      range(UN).map(function (i) {
        return I(U + 'a' + i, 40 + i * 58, 292, String(i), { cls: 'dds-m-cell dds-m-wide gray hidden' }) +
          I(U + 'x' + i, 40 + i * 58, 334, '[' + i + ']', { w: 50, cls: 'dds-m-ix hidden' });
      }).join('') +
      I(U + 'op', 548, 24, '<div class="hd" id="' + U + 'oh">union()</div>' +
        '<div class="field"><i>find(a)</i><b id="' + U + 'o1">–</b></div>' +
        '<div class="field"><i>find(b)</i><b id="' + U + 'o2">–</b></div>' +
        '<div class="field"><i>then</i><b id="' + U + 'o3">–</b></div>', { w: 232, cls: 'card purple hidden' }) +
      I(U + 'gc', 548, 190, 'groups = <b id="' + U + 'gv">8</b>', { cls: 'chip big gray hidden' }) +
      I(U + 'h2', 548, 246, 'find(3): 2 hops', { cls: 'badge amber hidden' }) +
      I(U + 'h1', 548, 246, 'find(3) now: 1 hop', { cls: 'badge green hidden' }) +
      I(U + 'res', 540, 296, 'find(1) == find(7) → <b>false</b>', { cls: 'chip red hidden' }) +
      moral(U + 'moral', 392, 'Union by size + path compression: almost O(1) per operation'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'Union-Find keeps items in <b>groups</b>. At the start every item is alone: <code>parent[i] = i</code>, so each is its own <b>root</b>.', run: function (a) {
        a.show(U + 'rf ' + U + 'al ' + U + 'gc'); a.show(uAllN.concat(ids(U + 'a', range(UN)), ids(U + 'x', range(UN))));
        uApply(a, 0);
      }, wait: 2800 },
      { line: [15, 19], say: '<code>union(0, 1)</code> and <code>union(2, 3)</code>: one root now points to the other. 6 groups are left.', run: function (a) {
        uApply(a, 1); uCard(a, 'union(2, 3)', '2', '3', 'parent[3] = 2');
      }, wait: 2800 },
      { line: 20, say: '<code>union(4, 5)</code> and <code>union(6, 7)</code> do the same. Now there are 4 groups of two.', run: function (a) {
        uApply(a, 2); uCard(a, 'union(6, 7)', '6', '7', 'parent[7] = 6');
      }, wait: 2600 },
      { line: [11, 21], say: '<code>union(1, 3)</code> first finds both <b>roots</b>: find(1) = 0 and find(3) = 2.', run: function (a) {
        uApply(a, 2); uCard(a, 'union(1, 3)', '0', '2', '?');
        a.add(U + 'n1 ' + U + 'n3', 'glow'); a.add(U + 'e1 ' + U + 'e3', 'dds-m-hot');
        a.later(700, function () { a.add(U + 'n0 ' + U + 'n2', 'glow'); });
      }, wait: 2800 },
      { line: [13, 14, 15, 16], say: 'Both trees have size 2, so root 2 goes under root 0: <code>parent[2] = 0</code>, and size[0] becomes 4.', run: function (a) {
        uClear(a); uApply(a, 3); uCard(a, 'union(1, 3)', '0', '2', 'parent[2] = 0');
        a.flash(U + 'a2');
      }, wait: 3000 },
      { line: 22, say: '<code>union(5, 7)</code> joins {4, 5} and {6, 7} the same way: <code>parent[6] = 4</code>. Two groups remain.', run: function (a) {
        uClear(a); uApply(a, 4); uCard(a, 'union(5, 7)', '4', '6', 'parent[6] = 4');
      }, wait: 3000 },
      { line: [5, 6, 7, 23], say: '<code>find(3)</code> follows parents up: 3 → 2 → 0. Two hops to reach the root.', run: function (a) {
        uClear(a); uApply(a, 4); a.hide(U + 'op');
        U_TRAIL.forEach(function (n, j) {
          a.later(j * 650, function () { a.add(U + 'n' + n, 'glow'); if (j) a.add(U + 'e' + U_TRAIL[j - 1], 'dds-m-hot'); });
        });
        a.later(U_TRAIL.length * 650, function () { a.show(U + 'h2'); });
      }, wait: 3200 },
      { line: [7, 8], say: 'On the way back, <b>path compression</b> points 3 straight at the root. The next find(3) takes 1 hop.', run: function (a) {
        uClear(a); a.hide(U + 'h2 ' + U + 'op'); uApply(a, 5); a.show(U + 'h1');
        a.add(U + 'n3 ' + U + 'n0', 'glow'); a.flash(U + 'a3');
      }, wait: 3000 },
      { line: 24, say: 'find(1) = 0 but find(7) = 4: different roots, so 1 and 7 are <b>not</b> connected. The walk from 7 also compresses 7.', run: function (a) {
        uClear(a); a.hide(U + 'h1 ' + U + 'h2 ' + U + 'op'); uApply(a, 6);
        a.add(U + 'n1 ' + U + 'n0', 'glow');
        a.later(600, function () { a.add(U + 'n7 ' + U + 'n4', 'glow'); a.show(U + 'res'); });
      }, wait: 3200 },
      { say: 'Trees stay flat, so every find is short.', run: function (a) {
        uClear(a); a.show(U + 'moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Bloom filter ======================= */
  var B = 'dds-m-b-';
  var BM = 16;
  /* Java's String.hashCode() and Math.floorMod, so the numbers match the Java code */
  var bHash = function (s) { var h = 0; for (var k = 0; k < s.length; k++) h = (Math.imul(h, 31) + s.charCodeAt(k)) | 0; return h; };
  var bMod = function (x, m) { return ((x % m) + m) % m; };
  var bSlots = function (s) { var h = bHash(s); return [bMod(h, BM), bMod(Math.trunc(h / BM), BM)]; };
  var B_ADD = ['cat', 'dog', 'owl'];
  var bBits = range(BM).map(function () { return 0; });
  var B_SET = B_ADD.map(function (w) { var s = bSlots(w); s.forEach(function (i) { bBits[i] = 1; }); return bBits.slice(); });
  var bMight = function (w) { return bSlots(w).every(function (i) { return bBits[i] === 1; }); };
  var B_ON = bBits.reduce(function (s, v) { return s + v; }, 0);
  var B_FP = Math.pow(B_ON / BM, 2);
  var B_BIG = Math.pow(1 - Math.exp(-7 / 10), 7);          /* 10 bits per item, k = 7 */
  var B_BIG_MB = 10 * 1e6 / 8 / 1e6;                        /* 1 million items */
  if (bHash('cat') !== 98262 || bHash('dog') !== 99644 || bHash('owl') !== 110468 || bHash('fox') !== 101583 || bHash('yak') !== 119395 ||
    bSlots('cat').join() !== '6,13' || bSlots('dog').join() !== '12,3' || bSlots('owl').join() !== '4,8' ||
    bSlots('fox').join() !== '15,12' || bSlots('yak').join() !== '3,6' ||
    !bMight('cat') || bMight('fox') || !bMight('yak') || B_ON !== 6 ||
    (100 * B_FP).toFixed(1) !== '14.1' || (100 * B_BIG).toFixed(2) !== '0.82' || B_BIG_MB !== 1.25) {
    throw new Error('bloom-filter: data');
  }
  var BX = function (i) { return 50 + i * 44; }, BY = 236;
  var bAllBits = ids(B + 'b', range(BM));
  var bShowBits = function (a, k) {
    var st = k < 0 ? range(BM).map(function () { return 0; }) : B_SET[k];
    st.forEach(function (v, i) { setIf(a, B + 'b' + i, String(v)); tone(a, B + 'b' + i, v ? 'green' : 'gray'); });
  };
  var bHashCard = function (a, w) {
    var h = bHash(w), s = bSlots(w);
    a.show(B + 'hc');
    setIf(a, B + 'hw', 'slots("' + w + '")');
    setIf(a, B + 'v0', String(h)); setIf(a, B + 'v1', String(s[0])); setIf(a, B + 'v2', String(s[1]));
    a.show(B + 'p0 ' + B + 'p1');
    a.move(B + 'p0', BX(s[0]), BY - 26); a.move(B + 'p1', BX(s[1]), BY - 26);
  };
  var bReset = function (a) {
    a.rm(bAllBits, 'glow'); a.hide(B + 'r0 ' + B + 'r1 ' + B + 'r2');
  };

  S.push({
    level: 'mid', id: 'bloom-filter', title: 'Bloom Filter', pillar: 'Sets · probabilistic', file: 'Bloom.java',
    tag: 'A tiny <b>bit array</b> that answers “definitely not” or “maybe”: no false negatives, a few false positives, very little memory.',
    code: [
      'final int M = 16;               // bits',
      'boolean[] bits = new boolean[M];  // 0s',
      '',
      'int[] slots(String s) {         // k = 2',
      '    int h = s.hashCode();',
      '    return new int[] {',
      '        Math.floorMod(h, M),',
      '        Math.floorMod(h / M, M) };',
      '}',
      'void add(String s) {',
      '    for (int i : slots(s)) bits[i] = true;',
      '}',
      'boolean mightContain(String s) {',
      '    for (int i : slots(s))',
      '        if (!bits[i]) return false; // no',
      '    return true;                 // maybe',
      '}',
      'add("cat"); add("dog"); add("owl");',
      'mightContain("cat");  // true (added)',
      'mightContain("fox");  // false',
      'mightContain("yak");  // true, never added',
      '// false positives ≈ (bits set / M)^k'
    ].join('\n'),
    html: svg() +
      I(B + 'hc', 40, 26, '<div class="hd" id="' + B + 'hw">slots()</div>' +
        '<div class="field"><i>h = hashCode()</i><b id="' + B + 'v0">–</b></div>' +
        '<div class="field"><i>h % 16</i><b id="' + B + 'v1">–</b></div>' +
        '<div class="field"><i>(h / 16) % 16</i><b id="' + B + 'v2">–</b></div>', { w: 250, cls: 'card purple hidden' }) +
      I(B + 'ad', 330, 30, '<span class="label">added</span> ' + B_ADD.map(function (w, k) {
        return '<span class="chip green hidden" id="' + B + 'w' + k + '">' + w + '</span>';
      }).join(' '), { cls: 'row hidden', style: 'align-items:center;' }) +
      I(B + 'r0', 330, 96, 'mightContain("cat") → <b>true</b> · maybe present (it is)', { cls: 'chip green hidden' }) +
      I(B + 'r1', 330, 96, 'mightContain("fox") → <b>false</b> · definitely absent', { cls: 'chip blue hidden' }) +
      I(B + 'r2', 330, 96, 'mightContain("yak") → <b>true</b> · a false positive', { cls: 'chip amber hidden' }) +
      I(B + 'n2', 330, 146, 'bit 3 came from "dog", bit 6 from "cat"', { cls: 'label hidden' }) +
      I(B + 'bl', 50, BY - 52, 'bits[ ]', { cls: 'label hidden' }) +
      range(BM).map(function (i) {
        return I(B + 'b' + i, BX(i), BY, '0', { cls: 'dds-m-bit gray hidden' }) +
          I(B + 'i' + i, BX(i), BY + 46, String(i), { w: 38, cls: 'dds-m-ix hidden' });
      }).join('') +
      I(B + 'p0', BX(0), BY - 26, '▼', { w: 38, cls: 'dds-m-ptr amber hidden' }) +
      I(B + 'p1', BX(0), BY - 26, '▼', { w: 38, cls: 'dds-m-ptr amber hidden' }) +
      I(B + 'f0', 40, 314, '<div class="hd">false-positive chance</div><div class="dds-m-eq">6 of 16 bits set → (6 / 16)² = <b>14.1%</b></div>',
        { w: 420, cls: 'card amber hidden' }) +
      I(B + 'f1', 40, 314, '<div class="hd">real sizes</div><div class="dds-m-eq">10 bits per item, k = 7 → <b>0.82%</b> false positives</div>',
        { w: 420, cls: 'card green hidden' }) +
      I(B + 'f2', 480, 330, '1,000,000 items ≈ <b>1.25 MB</b>', { cls: 'chip big green hidden' }) +
      moral(B + 'moral', 392, 'Bloom filter: “no” is always right · “yes” means “maybe”'),
    steps: [
      { line: [0, 1], say: 'A Bloom filter is only an array of <b>M = 16 bits</b>, all 0, plus <b>k = 2</b> hash functions.', run: function (a) {
        a.show(bAllBits.concat(ids(B + 'i', range(BM)), [B + 'bl', B + 'ad'])); bShowBits(a, -1);
      }, wait: 2600 },
      { line: [3, 4, 5, 6, 7], say: 'add("cat"): its hashCode is 98262. The two slots are 98262 % 16 = <b>6</b> and (98262 / 16) % 16 = <b>13</b>.', run: function (a) {
        bShowBits(a, -1); bHashCard(a, 'cat');
      }, wait: 3200 },
      { line: [9, 10, 17], say: 'Set both bits to 1. The word itself is <b>not stored</b>, only its bits.', run: function (a) {
        bHashCard(a, 'cat'); bShowBits(a, 0); a.show(B + 'w0');
        a.add(B + 'b6 ' + B + 'b13', 'glow');
      }, wait: 2600 },
      { line: 17, say: 'add("dog") sets bits 12 and 3. add("owl") sets bits 4 and 8. Now 6 of the 16 bits are 1.', run: function (a) {
        a.rm(bAllBits, 'glow');
        bHashCard(a, 'dog'); bShowBits(a, 1); a.show(B + 'w1');
        a.later(1200, function () { bHashCard(a, 'owl'); bShowBits(a, 2); a.show(B + 'w2'); });
      }, wait: 3400 },
      { line: [12, 13, 15, 18], say: 'mightContain("cat"): bits 6 and 13 are both 1, so the answer is <b>maybe</b>. Here it really was added.', run: function (a) {
        bShowBits(a, 2); a.show(ids(B + 'w', range(3))); bReset(a); bHashCard(a, 'cat');
        a.add(B + 'b6 ' + B + 'b13', 'glow'); a.show(B + 'r0');
      }, wait: 3000 },
      { line: [13, 14, 19], say: 'mightContain("fox"): slots 15 and 12. Bit 15 is 0, so "fox" was <b>definitely never added</b>.', run: function (a) {
        bReset(a); bHashCard(a, 'fox');
        a.add(B + 'b12', 'glow'); a.add(B + 'b15', 'glow'); tone(a, B + 'b15', 'red'); a.flash(B + 'b15', 'shake');
        a.show(B + 'r1');
      }, wait: 3000 },
      { line: [15, 20], say: 'mightContain("yak"): slots 3 and 6, both already set by other words. The filter says <b>maybe</b>, but "yak" was never added: a <b>false positive</b>.', run: function (a) {
        bReset(a); bShowBits(a, 2); bHashCard(a, 'yak');
        a.add(B + 'b3 ' + B + 'b6', 'glow'); tone(a, B + 'b3 ' + B + 'b6', 'amber'); a.show(B + 'r2 ' + B + 'n2');
      }, wait: 3600 },
      { line: 21, say: 'With 6 of 16 bits set, a word that was never added still passes with chance (6 / 16)² ≈ <b>14%</b>.', run: function (a) {
        bShowBits(a, 2); a.rm(bAllBits, 'glow'); a.hide(B + 'p0 ' + B + 'p1');
        a.show(B + 'f0');
      }, wait: 3000 },
      { line: 21, say: 'Real filters use about 10 bits per item and 7 hashes: under <b>1%</b> false positives, and 1 million items fit in 1.25 MB.', run: function (a) {
        a.hide(B + 'f0'); a.show(B + 'f1 ' + B + 'f2');
      }, wait: 3400 },
      { say: 'Use it as a cheap first check before a slow lookup.', run: function (a) {
        a.hide(B + 'r0 ' + B + 'r1 ' + B + 'r2 ' + B + 'n2'); a.show(B + 'moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Skip list ======================= */
  var K = 'dds-m-s-';
  var SK = [3, 7, 12, 19, 25, 31, 38, 44, 22];   /* index 8 (22) is inserted during the lesson */
  var SH = [1, 2, 1, 3, 1, 2, 1, 1, 2];          /* tower heights (fixed "coin flips") */
  var SL = 3;
  /* a real skip list built from the data: next[lv] holds node indexes (-1 = null) */
  var sNext = { head: [-1, -1, -1] };
  SK.forEach(function (k, i) { sNext[i] = range(SH[i]).map(function () { return -1; }); });
  var sKey = function (n) { return n === 'head' ? -Infinity : SK[n]; };
  var sSearch = function (key, visit) {
    var x = 'head', prev = [];
    for (var lv = SL - 1; lv >= 0; lv--) {
      while (sNext[x][lv] !== -1 && sKey(sNext[x][lv]) < key) { x = sNext[x][lv]; if (visit) visit.push([x, lv]); }
      prev[lv] = x;
    }
    return prev;
  };
  var sInsert = function (i) {
    var prev = sSearch(SK[i]);
    for (var lv = 0; lv < SH[i]; lv++) { sNext[i][lv] = sNext[prev[lv]][lv]; sNext[prev[lv]][lv] = i; }
    return prev;
  };
  range(8).forEach(sInsert);
  var sSnap = function () { var o = {}; Object.keys(sNext).forEach(function (k) { o[k] = sNext[k].slice(); }); return o; };
  var S_BEFORE = sSnap();
  var S_VISIT = [];
  var S_PREV38 = sSearch(38, S_VISIT);
  var S_FOUND = sNext[S_PREV38[0]][0];
  var S_PREV22 = sInsert(8);
  var S_AFTER = sSnap();
  var S_LEVELS = Math.ceil(Math.log(1e6) / Math.LN2), S_STEPS = Math.round(2 * Math.log(1e6) / Math.LN2);
  if (S_VISIT.map(function (v) { return SK[v[0]] + '@' + v[1]; }).join() !== '19@2,31@1' || SK[S_FOUND] !== 38 ||
    SK.slice(0, 8).indexOf(38) + 1 !== 7 || S_PREV22.map(function (n) { return SK[n]; }).join() !== '19,19,19' ||
    S_LEVELS !== 20 || S_STEPS !== 40) {
    throw new Error('skip-list: data');
  }
  var SY = [222, 146, 70];                       /* level 0, 1, 2 */
  var S_HX = 40, S_NIL = 748, S_W = 52, S_H = 40;
  var sCols = function (present) {
    var order = present.slice().sort(function (p, q) { return SK[p] - SK[q]; }), x = {};
    order.forEach(function (n, c) { x[n] = 112 + c * 72; });
    return x;
  };
  var sBox = function (n, lv) { return K + 'n' + n + 'l' + lv; };
  var sEdgeId = function (n, lv) { return K + 'e' + n + 'l' + lv; };
  var sLay = function (a, present, nxt, top) {
    top = top || SL;
    var x = sCols(present);
    present.forEach(function (n) { range(SH[n]).forEach(function (lv) { a.move(sBox(n, lv), x[n], SY[lv]); }); });
    ['head'].concat(present).forEach(function (n) {
      var x0 = n === 'head' ? S_HX : x[n];
      range(n === 'head' ? SL : SH[n]).forEach(function (lv) {
        var to = nxt[n][lv], x1 = to === -1 ? S_NIL : x[to], y = SY[lv] + S_H / 2;
        reroute(a, sEdgeId(n, lv), lv < top ? 'M ' + (x0 + S_W) + ' ' + y + ' L ' + (x1 - 2) + ' ' + y : null);
      });
    });
  };
  var S_OLD = range(8);
  var sAllBoxes = [], sAllEdges = [];
  SK.forEach(function (k, n) { range(SH[n]).forEach(function (lv) { sAllBoxes.push(sBox(n, lv)); sAllEdges.push(sEdgeId(n, lv)); }); });
  range(SL).forEach(function (lv) { sAllBoxes.push(K + 'h' + lv); sAllEdges.push(sEdgeId('head', lv)); });
  var sClear = function (a) { a.rm(sAllBoxes, 'glow'); a.rm(sAllEdges, 'dds-m-hot'); tone(a, sAllBoxes, 'blue'); tone(a, ids(K + 'h', range(SL)), 'gray'); };
  var sCard = function (a, h, l1, v1, l2, v2) {
    a.show(K + 'card');
    setIf(a, K + 'ch', h); setIf(a, K + 'c1', l1); setIf(a, K + 'v1', v1); setIf(a, K + 'c2', l2); setIf(a, K + 'v2', v2);
  };

  S.push({
    level: 'mid', id: 'skip-list', title: 'Skip List', pillar: 'Linear · layered', file: 'SkipList.java',
    tag: 'A sorted linked list with <b>express lanes</b> on top: search skips ahead, then drops down, for O(log n) on average.',
    code: [
      '// Node: int key; Node[] next (per level)',
      'Node head = new Node(0, 3);   // 3 levels',
      'Node[] search(int key) {',
      '    Node[] prev = new Node[3];',
      '    Node x = head;',
      '    for (int lv = 2; lv >= 0; lv--) {',
      '        while (x.next[lv] != null',
      '               && x.next[lv].key < key)',
      '            x = x.next[lv];    // right',
      '        prev[lv] = x;          // down',
      '    }',
      '    return prev;',
      '}',
      'boolean contains(int key) {',
      '    Node x = search(key)[0].next[0];',
      '    return x != null && x.key == key;',
      '}',
      'void insert(int key, int h) { // h: coins',
      '    Node[] prev = search(key);',
      '    Node n = new Node(key, h);',
      '    for (int lv = 0; lv < h; lv++) {',
      '        n.next[lv] = prev[lv].next[lv];',
      '        prev[lv].next[lv] = n;',
      '    }',
      '}'
    ].join('\n'),
    html: svg(SK.map(function (k, n) {
      return range(SH[n]).map(function (lv) { return path(sEdgeId(n, lv), 'M 0 0 L 0 0', '', true); }).join('');
    }).join('') + range(SL).map(function (lv) { return path(sEdgeId('head', lv), 'M 0 0 L 0 0', '', true); }).join('')) +
      range(SL).map(function (lv) {
        return I(K + 'lv' + lv, 6, SY[lv] + 11, 'L' + lv, { cls: 'dds-m-ix hidden' }) +
          I(K + 'h' + lv, S_HX, SY[lv], 'head', { w: S_W, h: S_H, cls: 'dds-m-box dds-m-small gray hidden' }) +
          I(K + 'z' + lv, S_NIL, SY[lv], '∅', { w: 34, h: S_H, cls: 'dds-m-nil hidden' });
      }).join('') +
      SK.map(function (k, n) {
        var x = n < 8 ? sCols(S_OLD)[n] : sCols(range(9))[n];
        return range(SH[n]).map(function (lv) {
          return I(sBox(n, lv), x, SY[lv], String(k), { w: S_W, h: S_H, cls: 'dds-m-box blue hidden' });
        }).join('');
      }).join('') +
      I(K + 'card', 30, 290, '<div class="hd" id="' + K + 'ch">contains(38)</div>' +
        '<div class="field"><i id="' + K + 'c1">path</i><b id="' + K + 'v1">–</b></div>' +
        '<div class="field"><i id="' + K + 'c2">visited</i><b id="' + K + 'v2">–</b></div>', { w: 400, cls: 'card purple hidden' }) +
      I(K + 'cmp', 460, 300, 'skip list: <b>3</b> nodes · plain list: <b>7</b>', { cls: 'chip green hidden' }) +
      I(K + 'big', 460, 300, '10⁶ keys: ~<b>20</b> levels, ~<b>40</b> steps', { cls: 'chip big green hidden' }) +
      moral(K + 'moral', 392, 'Skip list: express lanes over a sorted list · O(log n) expected'),
    steps: [
      { line: [0, 1], say: 'Level 0 is an ordinary <b>sorted linked list</b>. Walking it to find 38 takes 7 hops: O(n).', run: function (a) {
        a.show([K + 'lv0', K + 'h0', K + 'z0'].concat(S_OLD.map(function (n) { return sBox(n, 0); })));
        sLay(a, S_OLD, S_BEFORE, 1);
      }, wait: 2800 },
      { line: [0, 17], say: 'Some nodes are <b>taller</b>. Each new node flips a coin, so about half reach level 1 and a quarter reach level 2: <b>express lanes</b>.', run: function (a) {
        a.show([K + 'lv0', K + 'h0', K + 'z0'].concat(S_OLD.map(function (n) { return sBox(n, 0); })));
        var up = [];
        S_OLD.forEach(function (n) { span(1, SH[n]).forEach(function (lv) { up.push(sBox(n, lv)); }); });
        a.show(up.concat([K + 'lv1', K + 'lv2', K + 'h1', K + 'h2', K + 'z1', K + 'z2']));
        sLay(a, S_OLD, S_BEFORE);
      }, wait: 3000 },
      { line: [13, 14, 4, 5, 6, 7, 8], say: 'contains(38) starts at the <b>top-left</b>. On level 2 the next key is 19, and 19 &lt; 38, so move right.', run: function (a) {
        sClear(a); sCard(a, 'contains(38)', 'path', 'head → 19', 'visited', '1 node');
        tone(a, K + 'h2', 'amber'); a.add(K + 'h2', 'glow');
        a.later(700, function () { a.rm(K + 'h2', 'glow'); a.add(sEdgeId('head', 2), 'dds-m-hot'); tone(a, sBox(3, 2), 'amber'); a.add(sBox(3, 2), 'glow'); });
      }, wait: 3000 },
      { line: [5, 8, 9], say: 'After 19, level 2 is empty (null), so drop to level 1. There the next key is 31 &lt; 38: move right again.', run: function (a) {
        a.rm(sAllBoxes, 'glow'); tone(a, sBox(3, 2), 'green'); a.add(sEdgeId('head', 2), 'dds-m-hot');
        sCard(a, 'contains(38)', 'path', 'head → 19 → 31', 'visited', '2 nodes');
        tone(a, sBox(3, 1), 'amber'); a.add(sBox(3, 1), 'glow');
        a.later(700, function () { a.rm(sBox(3, 1), 'glow'); tone(a, sBox(3, 1), 'green'); a.add(sEdgeId(3, 1), 'dds-m-hot'); tone(a, sBox(5, 1), 'amber'); a.add(sBox(5, 1), 'glow'); });
      }, wait: 3200 },
      { line: [9, 14, 15], say: 'Level 1 ends after 31, so drop to level 0. The next key is 38: not less than 38, so stop and step onto it. <b>Found.</b>', run: function (a) {
        a.rm(sAllBoxes, 'glow'); tone(a, [sBox(3, 2), sBox(3, 1)], 'green'); a.add([sEdgeId('head', 2), sEdgeId(3, 1)], 'dds-m-hot');
        sCard(a, 'contains(38)', 'path', 'head → 19 → 31 → 38', 'visited', '3 nodes');
        tone(a, sBox(5, 1), 'green'); tone(a, sBox(5, 0), 'amber');
        a.later(700, function () { tone(a, sBox(5, 0), 'green'); a.add(sEdgeId(5, 0), 'dds-m-hot'); tone(a, sBox(6, 0), 'green'); a.add(sBox(6, 0), 'glow'); });
      }, wait: 3200 },
      { line: 15, say: 'Only <b>3</b> nodes visited instead of 7. Each level up skips about twice as far.', run: function (a) {
        a.rm(sAllBoxes, 'glow'); tone(a, [sBox(3, 2), sBox(3, 1), sBox(5, 1), sBox(5, 0), sBox(6, 0)], 'green');
        a.add([sEdgeId('head', 2), sEdgeId(3, 1), sEdgeId(5, 0)], 'dds-m-hot'); a.add(sBox(6, 0), 'glow');
        sCard(a, 'contains(38)', 'path', 'head → 19 → 31 → 38', 'visited', '3 nodes');
        a.show(K + 'cmp');
      }, wait: 3000 },
      { line: [17, 18, 9], say: 'insert(22, h = 2) runs the same search and remembers the <b>last node before 22</b> on each level: 19, 19 and 19.', run: function (a) {
        sClear(a); a.hide(K + 'cmp');
        sCard(a, 'insert(22, h = 2)', 'prev[2], prev[1], prev[0]', '19, 19, 19', 'new tower', '2 levels');
        tone(a, [sBox(3, 2), sBox(3, 1), sBox(3, 0)], 'purple'); a.add([sBox(3, 2), sBox(3, 1), sBox(3, 0)], 'glow');
      }, wait: 3200 },
      { line: [19, 20, 21, 22], say: 'Make room, then on each of the new node’s 2 levels: <code>n.next = prev.next</code> and <code>prev.next = n</code>.', run: function (a) {
        a.rm(sAllBoxes, 'glow'); tone(a, [sBox(3, 2), sBox(3, 1), sBox(3, 0)], 'purple');
        sCard(a, 'insert(22, h = 2)', 'prev[2], prev[1], prev[0]', '19, 19, 19', 'new tower', '2 levels');
        sLay(a, range(9), S_AFTER);
        a.later(500, function () { a.show(sBox(8, 0) + ' ' + sBox(8, 1)); tone(a, [sBox(8, 0), sBox(8, 1)], 'green'); a.add([sBox(8, 0), sBox(8, 1)], 'glow'); });
      }, wait: 3200 },
      { line: [5, 6, 7], say: 'With 1,000,000 keys there are about <b>20</b> levels, and a search takes about <b>40</b> steps on average: O(log n).', run: function (a) {
        sClear(a); a.show(sBox(8, 0) + ' ' + sBox(8, 1)); sLay(a, range(9), S_AFTER);
        a.hide(K + 'card'); a.show(K + 'big');
      }, wait: 3400 },
      { say: 'Random heights, no rebalancing, and still fast search.', run: function (a) {
        a.hide(K + 'big'); a.show(K + 'moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- Go deeper ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'graphs': {
      facts: [
        ['Adjacency matrix', 'V × V cells · edge check <b>O(1)</b> · list neighbours O(V) · memory O(V²)'],
        ['Adjacency list', 'One list per vertex · edge check O(degree) · list neighbours O(degree) · memory <b>O(V + E)</b>'],
        ['Undirected edge', 'Stored twice: m[u][v] and m[v][u], or v in u’s list and u in v’s list'],
        ['Directed / weighted', 'Directed: store one direction only. Weighted: store the weight in the cell or in a (vertex, weight) pair'],
        ['Sparse vs dense', 'Sparse: E is close to V (road maps, social networks). Dense: E is close to V² (small complete graphs)']
      ],
      pitfalls: [
        'Forgetting the second half of an undirected edge, so the graph looks one-way.',
        'Allocating a V × V matrix for a large sparse graph: 100,000 vertices already need 10¹⁰ cells.',
        'Adding the same edge twice to an adjacency list; use a <code>Set</code> per vertex if duplicates are possible.',
        'Using vertex labels directly as indexes; map names to 0..V-1 first with a <code>HashMap</code>.'
      ],
      uses: [
        'Social networks, road and flight maps, web links and package dependencies are all stored as adjacency lists.',
        'Matrices suit small dense graphs and maths on graphs (for example, powers of the matrix count paths).',
        'BFS, DFS, Dijkstra and topological sort all read the graph through a neighbours() call.'
      ],
      interview: [
        { q: 'When would you choose an adjacency matrix?', a: 'When the graph is small or dense and you need many fast “is there an edge?” checks. For sparse graphs the V² memory is wasted on zeros.' },
        { q: 'What is the memory cost of an adjacency list for an undirected graph?', a: 'O(V + E): one list header per vertex, and each edge appears twice, once in each endpoint’s list.' },
        { q: 'How would you speed up hasEdge on an adjacency list?', a: 'Store each vertex’s neighbours in a hash set instead of a list. The check becomes O(1) on average, at the cost of more memory per entry.' }
      ]
    },

    'union-find': {
      facts: [
        ['Also called', 'Disjoint-set union (DSU)'],
        ['find(x)', 'Follow parent links to the root; the root names the group'],
        ['union(a, b)', 'Find both roots and point one at the other'],
        ['Union by size', 'Attach the smaller tree under the larger, so trees stay shallow'],
        ['With both tricks', 'O(α(n)) per operation, where α is the inverse Ackermann function: at most 4 for any real n']
      ],
      pitfalls: [
        'Setting <code>parent[a] = b</code> instead of linking the two <b>roots</b>; that can split a group.',
        'Skipping union by size or path compression: a chain of unions can make find O(n).',
        'Comparing <code>parent[a] == parent[b]</code> instead of <code>find(a) == find(b)</code>.',
        'Expecting to split a group again: union-find can merge, but not separate.'
      ],
      uses: [
        'Kruskal’s minimum spanning tree: skip an edge when both ends are already in the same group.',
        'Counting connected components or islands in a grid.',
        'Grouping duplicate accounts, or pixels of one region in image processing.'
      ],
      interview: [
        { q: 'Why does path compression help?', a: 'After one find, every node on the path points straight at the root, so later finds on those nodes take one hop.' },
        { q: 'How do you detect a cycle in an undirected graph with union-find?', a: 'For each edge (u, v), if find(u) == find(v) the two ends are already connected, so the edge closes a cycle. Otherwise union them.' },
        { q: 'What does union by size guarantee on its own?', a: 'A node’s tree at least doubles in size each time its depth grows, so depth is at most log₂ n and find is O(log n).' }
      ]
    },

    'bloom-filter': {
      facts: [
        ['Answers', '“Definitely not present” or “maybe present”; never a false “no”'],
        ['Parts', 'An array of M bits and k hash functions'],
        ['False-positive rate', '≈ (1 − e^(−k·n / M))^k for n items'],
        ['Best k', 'k ≈ (M / n) × ln 2; for 10 bits per item that is about 7'],
        ['Memory', 'About 10 bits per item for 1% false positives, whatever the size of the items']
      ],
      pitfalls: [
        'Removing an item by clearing its bits: other items may share those bits, which creates false negatives. Use a counting Bloom filter if you need delete.',
        'Sizing M too small: as the filter fills, almost every query says “maybe”.',
        'Using k hashes that are not independent (for example the same hash twice), which raises the false-positive rate.',
        'Treating “maybe” as “yes”: always confirm with the real data store.'
      ],
      uses: [
        'Databases such as Cassandra, HBase and RocksDB skip disk files that cannot hold a key.',
        'Web browsers and proxies check a URL against a block list before a slower lookup.',
        'Avoiding repeat work: “have we crawled this page already?” for billions of URLs.'
      ],
      interview: [
        { q: 'Why can a Bloom filter never give a false negative?', a: 'add() sets every bit an item hashes to, and bits are never cleared. So a later query for the same item finds all of them set.' },
        { q: 'How do you lower the false-positive rate?', a: 'Use more bits per item (a larger M for the same n) and pick k close to (M / n) × ln 2.' },
        { q: 'When is a Bloom filter a bad fit?', a: 'When you need exact answers with no confirmation step, need to delete items, or need to list the stored items: it keeps no items at all.' }
      ]
    },

    'skip-list': {
      facts: [
        ['Structure', 'A sorted linked list plus higher “express” levels that skip over nodes'],
        ['Node height', 'Random: level up with probability ½ each time, so about n / 2^L nodes reach level L'],
        ['Search / insert / delete', '<b>O(log n)</b> expected · O(n) worst case, which is very unlikely'],
        ['Memory', 'About 2 links per node on average (with p = ½)'],
        ['Order', 'Keeps keys sorted, so range queries and “next larger key” are easy']
      ],
      pitfalls: [
        'Forgetting to update <code>prev[lv]</code> on every level the new node reaches, which breaks the upper lanes.',
        'Using a weak or fixed random source, so heights follow a pattern and the lanes stop skipping well.',
        'Letting the top level grow without a cap; limit it to about log₂ n.',
        'Expecting O(1) lookups like a hash map: a skip list pays O(log n) to keep order.'
      ],
      uses: [
        'Redis sorted sets (leaderboards, rankings) use a skip list.',
        'In-memory write buffers (memtables) in LevelDB and RocksDB.',
        'Java’s <code>ConcurrentSkipListMap</code>: a sorted map that many threads can update without one big lock.'
      ],
      interview: [
        { q: 'Why use a skip list instead of a balanced tree?', a: 'It gives the same O(log n) expected cost with simpler code: no rotations or rebalancing. Inserts touch only nearby links, which also makes concurrent versions easier.' },
        { q: 'What is the expected number of levels for n keys?', a: 'About log₂ n with p = ½, because each level keeps about half of the nodes below it.' },
        { q: 'How do you find all keys between 20 and 40?', a: 'Search for 20 as usual, then walk along level 0 until a key is above 40. The cost is O(log n + number of results).' }
      ]
    }
  });
})();
