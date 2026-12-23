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
    level: 'mid', id: 'graphs', title: 'グラフ：隣接行列と隣接リスト', pillar: 'グラフ · 格納方法', file: 'Graph.java',
    tag: '同じネットワークを 2 通りで格納します。辺をすぐに確認できる <b>V × V の格子</b>か、実在する辺の分だけで済む<b>隣接リスト</b>かです。',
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
      I(G + 'rg', 20, 24, '<span class="region-l">グラフ</span>', { w: 240, h: 270, cls: 'region hidden' }) +
      I(G + 'rm', 272, 24, '<span class="region-l">隣接行列</span>', { w: 244, h: 270, cls: 'region hidden' }) +
      I(G + 'rl', 528, 24, '<span class="region-l">隣接リスト</span>', { w: 252, h: 270, cls: 'region hidden' }) +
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
      I(G + 'vb', 20, 310, '10⁶ ユーザー · 友人 約 100 人', { cls: 'chip gray hidden' }) +
      I(G + 'has', 272, 310, 'hasEdge(C, D) → <b>true</b>', { cls: 'chip big green hidden' }) +
      I(G + 'nb', 528, 310, 'neighbours(D) → <b>[B, C, E]</b>', { cls: 'chip big blue hidden' }) +
      I(G + 'mm', 272, 310, 'V × V = <b>25</b> セル', { cls: 'chip big amber hidden' }) +
      I(G + 'ml', 528, 310, 'V + 2E = <b>15</b> エントリ', { cls: 'chip big green hidden' }) +
      I(G + 'bm', 272, 310, '行列：<b>10¹²</b> セル', { cls: 'chip big red hidden' }) +
      I(G + 'bl', 528, 310, 'リスト：約 <b>1.01 × 10⁸</b>', { cls: 'chip big green hidden' }) +
      moral(G + 'moral', 392, '疎なグラフ → 隣接リスト · 小さいグラフや密なグラフ → 行列'),
    steps: [
      { line: [0, 10], say: '<b>グラフ</b>は、<b>辺</b>で結ばれた<b>頂点</b>の集合です。ここでは 5 人と 5 つの友人関係です。', run: function (a) {
        a.show(G + 'rg ' + G + 'vc'); a.show(ids(G + 'n', range(GV)));
        a.draw(ids(G + 'e', range(GE.length)));
      }, wait: 2600 },
      { line: 1, say: '<b>隣接行列</b>は V × V の格子です。u と v が結ばれていればセル [u][v] は 1、そうでなければ 0 です。', run: function (a) {
        a.show(G + 'rm'); a.show(ids(G + 'hc', range(GV)).concat(ids(G + 'hr', range(GV)), gCells));
      }, wait: 2600 },
      { line: [5, 6, 11], say: '<code>addEdge(0, 1)</code> は [A][B] と [B][A] の<b>2 つ</b>のセルを設定します。友人関係は双方向だからです。', run: function (a) {
        a.add(gEdge(0), 'dds-m-hot'); a.add(G + 'n0 ' + G + 'n1', 'glow');
        a.later(400, function () { gOne(a, 0, 1); a.add(G + 'c01 ' + G + 'c10', 'glow'); });
      }, wait: 2600 },
      { line: [11, 12], say: '残りの 4 本の辺で格子が埋まります。1 は 10 個で、対角線を挟んで対称です。残りの 15 セルは 0 のままです。', run: function (a) {
        a.rm(gEdge(0), 'dds-m-hot'); a.rm(G + 'n0 ' + G + 'n1 ' + G + 'c01 ' + G + 'c10', 'glow');
        GE.forEach(function (e, k) { a.later(k * 250, function () { gOne(a, e[0], e[1]); }); });
      }, wait: 2800 },
      { line: [14, 15], say: '<code>hasEdge(C, D)</code> が読むのはセル m[2][3] の 1 つだけです。グラフがどれだけ大きくても <b>O(1)</b> です。', run: function (a) {
        GE.forEach(function (e) { gOne(a, e[0], e[1]); });
        a.add(G + 'c23', 'glow'); a.add(G + 'hr2 ' + G + 'hc3', 'dds-m-on'); a.add(gEdge(3), 'dds-m-hot');
        a.show(G + 'has');
      }, wait: 2800 },
      { line: [2, 3, 7, 8], say: '<b>隣接リスト</b>は、頂点ごとに、その頂点と結ばれた頂点だけを保持します。', run: function (a) {
        a.rm(G + 'c23', 'glow'); a.rm(G + 'hr2 ' + G + 'hc3', 'dds-m-on'); a.rm(gEdge(3), 'dds-m-hot');
        a.hide(G + 'has'); a.show(G + 'rl');
        a.show(ids(G + 'lk', range(GV)).concat(ids(G + 'la', range(GV))));
        range(GV).forEach(function (r) { a.later(r * 200, function () { a.show(ids(G + 'l' + r, range(GA[r].length))); }); });
      }, wait: 2800 },
      { line: [17, 18], say: '<code>neighbours(D)</code> は D のリストをたどります：3 エントリです。行列なら行 D 全体の 5 セルをすべて調べることになります。', run: function (a) {
        a.show(gList);
        a.add(ids(G + 'l3', range(3)), 'glow'); a.add(ids(G + 'c3', range(GV)), 'dds-m-scan');
        a.add(G + 'n3', 'glow'); a.show(G + 'nb');
      }, wait: 3000 },
      { line: 20, say: 'メモリ：行列は常に V² = 25 セルが必要で、ほとんどが 0 です。リストに必要なのは V + 2E = 15 エントリです。', run: function (a) {
        a.show(gList);
        a.rm(ids(G + 'l3', range(3)).concat([G + 'n3']), 'glow'); a.rm(ids(G + 'c3', range(GV)), 'dds-m-scan');
        a.hide(G + 'nb'); a.show(G + 'mm ' + G + 'ml');
        a.add(gCells.filter(function (id, k) { return GM[Math.floor(k / GV)][k % GV] === 0; }), 'dim');
      }, wait: 3000 },
      { line: 20, say: '現実のグラフは<b>疎</b>です。ユーザーが 100 万人で、それぞれ友人が約 100 人なら、行列は 10¹² セルが必要ですが、リストはその約 1 万分の 1 で済みます。', run: function (a) {
        a.hide(G + 'mm ' + G + 'ml ' + G + 'vc'); a.show(G + 'bm ' + G + 'bl ' + G + 'vb');
      }, wait: 3600 },
      { say: 'グラフの埋まり具合に合った格納方法を選びましょう。', run: function (a) {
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
    level: 'mid', id: 'union-find', title: 'Union-Find', pillar: '集合 · グループ化', file: 'UnionFind.java',
    tag: '1 つの親配列で項目を<b>グループ</b>に分けます。2 つのグループの併合も「同じグループか？」の問い合わせも、ほぼ定数時間で行えます。',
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
      I(U + 'rf', 20, 20, '<span class="region-l">森 · 矢印は親を指す</span>', { w: 500, h: 236, cls: 'region hidden' }) +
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
        '<div class="field"><i>次に</i><b id="' + U + 'o3">–</b></div>', { w: 232, cls: 'card purple hidden' }) +
      I(U + 'gc', 548, 190, 'グループ数 = <b id="' + U + 'gv">8</b>', { cls: 'chip big gray hidden' }) +
      I(U + 'h2', 548, 246, 'find(3)：2 ホップ', { cls: 'badge amber hidden' }) +
      I(U + 'h1', 548, 246, '現在の find(3)：1 ホップ', { cls: 'badge green hidden' }) +
      I(U + 'res', 540, 296, 'find(1) == find(7) → <b>false</b>', { cls: 'chip red hidden' }) +
      moral(U + 'moral', 392, 'サイズによる併合 + 経路圧縮：1 操作あたりほぼ O(1)'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'Union-Find は項目を<b>グループ</b>で管理します。最初はすべての項目が単独です：<code>parent[i] = i</code> なので、それぞれが自分自身の<b>根</b>です。', run: function (a) {
        a.show(U + 'rf ' + U + 'al ' + U + 'gc'); a.show(uAllN.concat(ids(U + 'a', range(UN)), ids(U + 'x', range(UN))));
        uApply(a, 0);
      }, wait: 2800 },
      { line: [15, 19], say: '<code>union(0, 1)</code> と <code>union(2, 3)</code>：一方の根がもう一方を指すようになります。残りのグループは 6 つです。', run: function (a) {
        uApply(a, 1); uCard(a, 'union(2, 3)', '2', '3', 'parent[3] = 2');
      }, wait: 2800 },
      { line: 20, say: '<code>union(4, 5)</code> と <code>union(6, 7)</code> も同様です。これで 2 つずつのグループが 4 つになりました。', run: function (a) {
        uApply(a, 2); uCard(a, 'union(6, 7)', '6', '7', 'parent[7] = 6');
      }, wait: 2600 },
      { line: [11, 21], say: '<code>union(1, 3)</code> は、まず両方の<b>根</b>を見つけます：find(1) = 0、find(3) = 2 です。', run: function (a) {
        uApply(a, 2); uCard(a, 'union(1, 3)', '0', '2', '?');
        a.add(U + 'n1 ' + U + 'n3', 'glow'); a.add(U + 'e1 ' + U + 'e3', 'dds-m-hot');
        a.later(700, function () { a.add(U + 'n0 ' + U + 'n2', 'glow'); });
      }, wait: 2800 },
      { line: [13, 14, 15, 16], say: 'どちらの木もサイズは 2 なので、根 2 を根 0 の下に付けます：<code>parent[2] = 0</code>。size[0] は 4 になります。', run: function (a) {
        uClear(a); uApply(a, 3); uCard(a, 'union(1, 3)', '0', '2', 'parent[2] = 0');
        a.flash(U + 'a2');
      }, wait: 3000 },
      { line: 22, say: '<code>union(5, 7)</code> も同じ方法で {4, 5} と {6, 7} を結合します：<code>parent[6] = 4</code>。残りのグループは 2 つです。', run: function (a) {
        uClear(a); uApply(a, 4); uCard(a, 'union(5, 7)', '4', '6', 'parent[6] = 4');
      }, wait: 3000 },
      { line: [5, 6, 7, 23], say: '<code>find(3)</code> は親をたどって上ります：3 → 2 → 0。根に着くまで 2 ホップです。', run: function (a) {
        uClear(a); uApply(a, 4); a.hide(U + 'op');
        U_TRAIL.forEach(function (n, j) {
          a.later(j * 650, function () { a.add(U + 'n' + n, 'glow'); if (j) a.add(U + 'e' + U_TRAIL[j - 1], 'dds-m-hot'); });
        });
        a.later(U_TRAIL.length * 650, function () { a.show(U + 'h2'); });
      }, wait: 3200 },
      { line: [7, 8], say: '戻る途中で、<b>経路圧縮</b>が 3 を根に直接つなぎ直します。次の find(3) は 1 ホップで済みます。', run: function (a) {
        uClear(a); a.hide(U + 'h2 ' + U + 'op'); uApply(a, 5); a.show(U + 'h1');
        a.add(U + 'n3 ' + U + 'n0', 'glow'); a.flash(U + 'a3');
      }, wait: 3000 },
      { line: 24, say: 'find(1) = 0 ですが find(7) = 4 です。根が異なるので、1 と 7 は連結<b>されていません</b>。7 からの探索でも 7 が圧縮されます。', run: function (a) {
        uClear(a); a.hide(U + 'h1 ' + U + 'h2 ' + U + 'op'); uApply(a, 6);
        a.add(U + 'n1 ' + U + 'n0', 'glow');
        a.later(600, function () { a.add(U + 'n7 ' + U + 'n4', 'glow'); a.show(U + 'res'); });
      }, wait: 3200 },
      { say: '木が平たく保たれるので、どの find も短く済みます。', run: function (a) {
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
    level: 'mid', id: 'bloom-filter', title: 'ブルームフィルタ', pillar: '集合 · 確率的', file: 'Bloom.java',
    tag: '「絶対にない」か「あるかもしれない」を答える小さな<b>ビット配列</b>です。偽陰性はなく、偽陽性はわずかで、メモリはごく少量です。',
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
      I(B + 'ad', 330, 30, '<span class="label">追加済み</span> ' + B_ADD.map(function (w, k) {
        return '<span class="chip green hidden" id="' + B + 'w' + k + '">' + w + '</span>';
      }).join(' '), { cls: 'row hidden', style: 'align-items:center;' }) +
      I(B + 'r0', 330, 96, 'mightContain("cat") → <b>true</b> · あるかもしれない（実際にある）', { cls: 'chip green hidden' }) +
      I(B + 'r1', 330, 96, 'mightContain("fox") → <b>false</b> · 絶対にない', { cls: 'chip blue hidden' }) +
      I(B + 'r2', 330, 96, 'mightContain("yak") → <b>true</b> · 偽陽性', { cls: 'chip amber hidden' }) +
      I(B + 'n2', 330, 146, 'ビット 3 は "dog"、ビット 6 は "cat" が立てたもの', { cls: 'label hidden' }) +
      I(B + 'bl', 50, BY - 52, 'bits[ ]', { cls: 'label hidden' }) +
      range(BM).map(function (i) {
        return I(B + 'b' + i, BX(i), BY, '0', { cls: 'dds-m-bit gray hidden' }) +
          I(B + 'i' + i, BX(i), BY + 46, String(i), { w: 38, cls: 'dds-m-ix hidden' });
      }).join('') +
      I(B + 'p0', BX(0), BY - 26, '▼', { w: 38, cls: 'dds-m-ptr amber hidden' }) +
      I(B + 'p1', BX(0), BY - 26, '▼', { w: 38, cls: 'dds-m-ptr amber hidden' }) +
      I(B + 'f0', 40, 314, '<div class="hd">偽陽性の確率</div><div class="dds-m-eq">16 ビット中 6 ビットが 1 → (6 / 16)² = <b>14.1%</b></div>',
        { w: 420, cls: 'card amber hidden' }) +
      I(B + 'f1', 40, 314, '<div class="hd">実際のサイズ</div><div class="dds-m-eq">1 項目あたり 10 ビット、k = 7 → 偽陽性 <b>0.82%</b></div>',
        { w: 420, cls: 'card green hidden' }) +
      I(B + 'f2', 480, 330, '1,000,000 項目 ≈ <b>1.25 MB</b>', { cls: 'chip big green hidden' }) +
      moral(B + 'moral', 392, 'ブルームフィルタ：「ない」は常に正しい · 「ある」は「あるかもしれない」の意味'),
    steps: [
      { line: [0, 1], say: 'ブルームフィルタは、すべて 0 の <b>M = 16 ビット</b>の配列と、<b>k = 2</b> 個のハッシュ関数だけでできています。', run: function (a) {
        a.show(bAllBits.concat(ids(B + 'i', range(BM)), [B + 'bl', B + 'ad'])); bShowBits(a, -1);
      }, wait: 2600 },
      { line: [3, 4, 5, 6, 7], say: 'add("cat")：hashCode は 98262 です。2 つのスロットは 98262 % 16 = <b>6</b> と (98262 / 16) % 16 = <b>13</b> です。', run: function (a) {
        bShowBits(a, -1); bHashCard(a, 'cat');
      }, wait: 3200 },
      { line: [9, 10, 17], say: '両方のビットを 1 にします。単語そのものは<b>格納されず</b>、ビットだけが残ります。', run: function (a) {
        bHashCard(a, 'cat'); bShowBits(a, 0); a.show(B + 'w0');
        a.add(B + 'b6 ' + B + 'b13', 'glow');
      }, wait: 2600 },
      { line: 17, say: 'add("dog") はビット 12 と 3 を、add("owl") はビット 4 と 8 を立てます。これで 16 ビット中 6 ビットが 1 です。', run: function (a) {
        a.rm(bAllBits, 'glow');
        bHashCard(a, 'dog'); bShowBits(a, 1); a.show(B + 'w1');
        a.later(1200, function () { bHashCard(a, 'owl'); bShowBits(a, 2); a.show(B + 'w2'); });
      }, wait: 3400 },
      { line: [12, 13, 15, 18], say: 'mightContain("cat")：ビット 6 と 13 がどちらも 1 なので、答えは<b>あるかもしれない</b>です。ここでは実際に追加されていました。', run: function (a) {
        bShowBits(a, 2); a.show(ids(B + 'w', range(3))); bReset(a); bHashCard(a, 'cat');
        a.add(B + 'b6 ' + B + 'b13', 'glow'); a.show(B + 'r0');
      }, wait: 3000 },
      { line: [13, 14, 19], say: 'mightContain("fox")：スロットは 15 と 12 です。ビット 15 が 0 なので、"fox" は<b>確実に一度も追加されていません</b>。', run: function (a) {
        bReset(a); bHashCard(a, 'fox');
        a.add(B + 'b12', 'glow'); a.add(B + 'b15', 'glow'); tone(a, B + 'b15', 'red'); a.flash(B + 'b15', 'shake');
        a.show(B + 'r1');
      }, wait: 3000 },
      { line: [15, 20], say: 'mightContain("yak")：スロットは 3 と 6 で、どちらも他の単語によってすでに 1 になっています。フィルタは<b>あるかもしれない</b>と答えますが、"yak" は一度も追加されていません：<b>偽陽性</b>です。', run: function (a) {
        bReset(a); bShowBits(a, 2); bHashCard(a, 'yak');
        a.add(B + 'b3 ' + B + 'b6', 'glow'); tone(a, B + 'b3 ' + B + 'b6', 'amber'); a.show(B + 'r2 ' + B + 'n2');
      }, wait: 3600 },
      { line: 21, say: '16 ビット中 6 ビットが 1 のとき、追加されていない単語でも (6 / 16)² ≈ <b>14%</b> の確率で通過してしまいます。', run: function (a) {
        bShowBits(a, 2); a.rm(bAllBits, 'glow'); a.hide(B + 'p0 ' + B + 'p1');
        a.show(B + 'f0');
      }, wait: 3000 },
      { line: 21, say: '実際のフィルタは 1 項目あたり約 10 ビットと 7 個のハッシュを使います。偽陽性は <b>1%</b> 未満で、100 万項目が 1.25 MB に収まります。', run: function (a) {
        a.hide(B + 'f0'); a.show(B + 'f1 ' + B + 'f2');
      }, wait: 3400 },
      { say: '遅い検索の前の、安価な一次チェックとして使いましょう。', run: function (a) {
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
    level: 'mid', id: 'skip-list', title: 'スキップリスト', pillar: '線形 · 階層構造', file: 'SkipList.java',
    tag: 'ソート済み連結リストの上に<b>急行レーン</b>を重ねたものです。探索は先へ飛ばしてから下に降りるので、平均 O(log n) です。',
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
      I(K + 'cmp', 460, 300, 'スキップリスト：<b>3</b> ノード · 普通のリスト：<b>7</b>', { cls: 'chip green hidden' }) +
      I(K + 'big', 460, 300, '10⁶ キー：約 <b>20</b> レベル、約 <b>40</b> ステップ', { cls: 'chip big green hidden' }) +
      moral(K + 'moral', 392, 'スキップリスト：ソート済みリストの上の急行レーン · 期待値 O(log n)'),
    steps: [
      { line: [0, 1], say: 'レベル 0 は普通の<b>ソート済み連結リスト</b>です。たどって 38 を見つけるには 7 ホップかかります：O(n)。', run: function (a) {
        a.show([K + 'lv0', K + 'h0', K + 'z0'].concat(S_OLD.map(function (n) { return sBox(n, 0); })));
        sLay(a, S_OLD, S_BEFORE, 1);
      }, wait: 2800 },
      { line: [0, 17], say: '一部のノードは<b>背が高く</b>なっています。新しいノードはそれぞれコインを投げるので、約半分がレベル 1 に、約 4 分の 1 がレベル 2 に届きます：<b>急行レーン</b>です。', run: function (a) {
        a.show([K + 'lv0', K + 'h0', K + 'z0'].concat(S_OLD.map(function (n) { return sBox(n, 0); })));
        var up = [];
        S_OLD.forEach(function (n) { span(1, SH[n]).forEach(function (lv) { up.push(sBox(n, lv)); }); });
        a.show(up.concat([K + 'lv1', K + 'lv2', K + 'h1', K + 'h2', K + 'z1', K + 'z2']));
        sLay(a, S_OLD, S_BEFORE);
      }, wait: 3000 },
      { line: [13, 14, 4, 5, 6, 7, 8], say: 'contains(38) は<b>左上</b>から始まります。レベル 2 の次のキーは 19 で、19 &lt; 38 なので右へ進みます。', run: function (a) {
        sClear(a); sCard(a, 'contains(38)', '経路', 'head → 19', '訪問', '1 ノード');
        tone(a, K + 'h2', 'amber'); a.add(K + 'h2', 'glow');
        a.later(700, function () { a.rm(K + 'h2', 'glow'); a.add(sEdgeId('head', 2), 'dds-m-hot'); tone(a, sBox(3, 2), 'amber'); a.add(sBox(3, 2), 'glow'); });
      }, wait: 3000 },
      { line: [5, 8, 9], say: '19 の後、レベル 2 は空（null）なので、レベル 1 に降ります。そこでの次のキーは 31 &lt; 38 なので、さらに右へ進みます。', run: function (a) {
        a.rm(sAllBoxes, 'glow'); tone(a, sBox(3, 2), 'green'); a.add(sEdgeId('head', 2), 'dds-m-hot');
        sCard(a, 'contains(38)', '経路', 'head → 19 → 31', '訪問', '2 ノード');
        tone(a, sBox(3, 1), 'amber'); a.add(sBox(3, 1), 'glow');
        a.later(700, function () { a.rm(sBox(3, 1), 'glow'); tone(a, sBox(3, 1), 'green'); a.add(sEdgeId(3, 1), 'dds-m-hot'); tone(a, sBox(5, 1), 'amber'); a.add(sBox(5, 1), 'glow'); });
      }, wait: 3200 },
      { line: [9, 14, 15], say: 'レベル 1 は 31 で終わるので、レベル 0 に降ります。次のキーは 38 で、38 より小さくないので止まってそこへ進みます。<b>見つかりました。</b>', run: function (a) {
        a.rm(sAllBoxes, 'glow'); tone(a, [sBox(3, 2), sBox(3, 1)], 'green'); a.add([sEdgeId('head', 2), sEdgeId(3, 1)], 'dds-m-hot');
        sCard(a, 'contains(38)', '経路', 'head → 19 → 31 → 38', '訪問', '3 ノード');
        tone(a, sBox(5, 1), 'green'); tone(a, sBox(5, 0), 'amber');
        a.later(700, function () { tone(a, sBox(5, 0), 'green'); a.add(sEdgeId(5, 0), 'dds-m-hot'); tone(a, sBox(6, 0), 'green'); a.add(sBox(6, 0), 'glow'); });
      }, wait: 3200 },
      { line: 15, say: '訪れたノードは 7 つではなく <b>3</b> つだけです。レベルが 1 つ上がるごとに、約 2 倍遠くまで飛ばせます。', run: function (a) {
        a.rm(sAllBoxes, 'glow'); tone(a, [sBox(3, 2), sBox(3, 1), sBox(5, 1), sBox(5, 0), sBox(6, 0)], 'green');
        a.add([sEdgeId('head', 2), sEdgeId(3, 1), sEdgeId(5, 0)], 'dds-m-hot'); a.add(sBox(6, 0), 'glow');
        sCard(a, 'contains(38)', '経路', 'head → 19 → 31 → 38', '訪問', '3 ノード');
        a.show(K + 'cmp');
      }, wait: 3000 },
      { line: [17, 18, 9], say: 'insert(22, h = 2) も同じ探索を行い、各レベルで<b>22 の直前のノード</b>を記録します：19、19、19 です。', run: function (a) {
        sClear(a); a.hide(K + 'cmp');
        sCard(a, 'insert(22, h = 2)', 'prev[2], prev[1], prev[0]', '19, 19, 19', '新しいタワー', '2 レベル');
        tone(a, [sBox(3, 2), sBox(3, 1), sBox(3, 0)], 'purple'); a.add([sBox(3, 2), sBox(3, 1), sBox(3, 0)], 'glow');
      }, wait: 3200 },
      { line: [19, 20, 21, 22], say: '場所を空け、新しいノードの 2 つのレベルそれぞれで <code>n.next = prev.next</code> と <code>prev.next = n</code> を実行します。', run: function (a) {
        a.rm(sAllBoxes, 'glow'); tone(a, [sBox(3, 2), sBox(3, 1), sBox(3, 0)], 'purple');
        sCard(a, 'insert(22, h = 2)', 'prev[2], prev[1], prev[0]', '19, 19, 19', '新しいタワー', '2 レベル');
        sLay(a, range(9), S_AFTER);
        a.later(500, function () { a.show(sBox(8, 0) + ' ' + sBox(8, 1)); tone(a, [sBox(8, 0), sBox(8, 1)], 'green'); a.add([sBox(8, 0), sBox(8, 1)], 'glow'); });
      }, wait: 3200 },
      { line: [5, 6, 7], say: 'キーが 1,000,000 個なら約 <b>20</b> レベルで、探索は平均約 <b>40</b> ステップです：O(log n)。', run: function (a) {
        sClear(a); a.show(sBox(8, 0) + ' ' + sBox(8, 1)); sLay(a, range(9), S_AFTER);
        a.hide(K + 'card'); a.show(K + 'big');
      }, wait: 3400 },
      { say: '高さはランダム、再平衡は不要、それでも探索は高速です。', run: function (a) {
        a.hide(K + 'big'); a.show(K + 'moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- Go deeper ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'graphs': {
      facts: [
        ['隣接行列', 'V × V セル · 辺の確認 <b>O(1)</b> · 隣接頂点の列挙 O(V) · メモリ O(V²)'],
        ['隣接リスト', '頂点ごとに 1 つのリスト · 辺の確認 O(次数) · 隣接頂点の列挙 O(次数) · メモリ <b>O(V + E)</b>'],
        ['無向辺', '2 回格納：m[u][v] と m[v][u]、または u のリストに v、v のリストに u'],
        ['有向 / 重み付き', '有向：片方向だけを格納。重み付き：重みをセル、または (頂点, 重み) のペアに格納'],
        ['疎と密', '疎：E が V に近い（道路地図、ソーシャルネットワーク）。密：E が V² に近い（小さな完全グラフ）']
      ],
      pitfalls: [
        '無向辺の片側を格納し忘れると、グラフが一方通行のように見えてしまいます。',
        '大きな疎グラフに V × V の行列を確保すること。頂点が 100,000 個でも、すでに 10¹⁰ セルが必要です。',
        '隣接リストに同じ辺を 2 回追加すること。重複があり得るなら、頂点ごとに <code>Set</code> を使いましょう。',
        '頂点のラベルをそのままインデックスとして使うこと。まず <code>HashMap</code> で名前を 0..V-1 に対応付けましょう。'
      ],
      uses: [
        'ソーシャルネットワーク、道路や航空路の地図、Web のリンク、パッケージの依存関係は、どれも隣接リストで格納されます。',
        '行列は、小さな密グラフや、グラフ上の数学（たとえば行列のべき乗で経路を数える）に向いています。',
        'BFS、DFS、ダイクストラ法、トポロジカルソートは、どれも neighbours() 呼び出しを通してグラフを読みます。'
      ],
      interview: [
        { q: '隣接行列を選ぶのはどんなときですか？', a: 'グラフが小さいか密で、「辺があるか？」の高速な確認を何度も行う場合です。疎なグラフでは、V² のメモリが 0 のために浪費されます。' },
        { q: '無向グラフの隣接リストのメモリコストはどれくらいですか？', a: 'O(V + E) です。頂点ごとにリストの先頭が 1 つあり、各辺は両端のリストに 1 回ずつ、計 2 回現れます。' },
        { q: '隣接リストで hasEdge を高速化するにはどうしますか？', a: '各頂点の隣接頂点をリストではなくハッシュセットに格納します。確認は平均 O(1) になりますが、エントリあたりのメモリは増えます。' }
      ]
    },

    'union-find': {
      facts: [
        ['別名', '素集合データ構造（DSU）'],
        ['find(x)', '親リンクを根までたどる。根がグループを表す'],
        ['union(a, b)', '両方の根を見つけ、一方をもう一方に向ける'],
        ['サイズによる併合', '小さい木を大きい木の下に付け、木を浅く保つ'],
        ['両方の工夫を使うと', '1 操作あたり O(α(n))。α はアッカーマン関数の逆関数で、現実的などんな n でも 4 以下']
      ],
      pitfalls: [
        '2 つの<b>根</b>同士をつながずに <code>parent[a] = b</code> とすること。グループが分断されることがあります。',
        'サイズによる併合や経路圧縮を省くこと。union が連鎖すると find が O(n) になり得ます。',
        '<code>find(a) == find(b)</code> ではなく <code>parent[a] == parent[b]</code> で比較すること。',
        'グループを再び分割できると期待すること。Union-Find は併合はできても、分離はできません。'
      ],
      uses: [
        'クラスカル法による最小全域木：両端がすでに同じグループにある辺は飛ばします。',
        '連結成分や、グリッド内の島の数を数える。',
        '重複アカウントのグループ化や、画像処理で 1 つの領域に属するピクセルのグループ化。'
      ],
      interview: [
        { q: '経路圧縮はなぜ効果があるのですか？', a: '1 回 find を行うと、経路上のすべてのノードが根を直接指すようになるので、以降それらのノードの find は 1 ホップで済みます。' },
        { q: 'Union-Find で無向グラフの閉路を検出するにはどうしますか？', a: '各辺 (u, v) について、find(u) == find(v) なら両端はすでに連結されているので、その辺は閉路を作ります。そうでなければ union します。' },
        { q: 'サイズによる併合だけで何が保証されますか？', a: 'ノードの深さが 1 増えるたびに、そのノードの木のサイズは少なくとも 2 倍になります。したがって深さは最大 log₂ n で、find は O(log n) です。' }
      ]
    },

    'bloom-filter': {
      facts: [
        ['返す答え', '「絶対にない」か「あるかもしれない」。誤った「ない」は決して返さない'],
        ['構成要素', 'M ビットの配列と k 個のハッシュ関数'],
        ['偽陽性率', 'n 項目で ≈ (1 − e^(−k·n / M))^k'],
        ['最適な k', 'k ≈ (M / n) × ln 2。1 項目あたり 10 ビットなら約 7'],
        ['メモリ', '偽陽性 1% なら 1 項目あたり約 10 ビット。項目自体のサイズには依存しない']
      ],
      pitfalls: [
        'ビットをクリアして項目を削除すること。他の項目がそのビットを共有していることがあり、偽陰性が生じます。削除が必要なら、カウンティングブルームフィルタを使いましょう。',
        'M を小さく取りすぎること。フィルタが埋まるにつれ、ほとんどの問い合わせが「あるかもしれない」と答えるようになります。',
        '独立でない k 個のハッシュ（たとえば同じハッシュを 2 回）を使うこと。偽陽性率が上がります。',
        '「あるかもしれない」を「ある」として扱うこと。必ず本来のデータストアで確認しましょう。'
      ],
      uses: [
        'Cassandra、HBase、RocksDB などのデータベースは、キーを含み得ないディスク上のファイルを読み飛ばします。',
        'Web ブラウザやプロキシは、遅い検索の前に URL をブロックリストと照合します。',
        '重複作業の回避：数十億の URL について「このページはもうクロールしたか？」を判定する。'
      ],
      interview: [
        { q: 'ブルームフィルタが偽陰性を決して出さないのはなぜですか？', a: 'add() は項目がハッシュされるすべてのビットを 1 にし、ビットがクリアされることはありません。そのため、後で同じ項目を問い合わせると、すべてのビットが 1 になっています。' },
        { q: '偽陽性率を下げるにはどうしますか？', a: '1 項目あたりのビット数を増やし（同じ n に対して M を大きくし）、k を (M / n) × ln 2 の近くに選びます。' },
        { q: 'ブルームフィルタが向かないのはどんなときですか？', a: '確認手順なしで正確な答えが必要なとき、項目を削除する必要があるとき、格納した項目を列挙する必要があるときです。フィルタは項目そのものを一切保持しません。' }
      ]
    },

    'skip-list': {
      facts: [
        ['構造', 'ソート済み連結リストに、ノードを飛ばす上位の「急行」レベルを加えたもの'],
        ['ノードの高さ', 'ランダム：毎回確率 ½ で 1 レベル上がるので、レベル L に届くノードは約 n / 2^L 個'],
        ['探索 / 挿入 / 削除', '期待値 <b>O(log n)</b> · 最悪 O(n) だが、その可能性はごく低い'],
        ['メモリ', '平均でノードあたり約 2 リンク（p = ½ の場合）'],
        ['順序', 'キーをソート順に保つので、範囲検索や「次に大きいキー」が簡単']
      ],
      pitfalls: [
        '新しいノードが届くすべてのレベルで <code>prev[lv]</code> を更新し忘れること。上位のレーンが壊れます。',
        '弱い乱数源や固定の乱数源を使うこと。高さに規則性が出て、レーンがうまく飛ばせなくなります。',
        '最上位レベルを上限なしに伸ばすこと。約 log₂ n に制限しましょう。',
        'ハッシュマップのような O(1) の検索を期待すること。スキップリストは順序を保つために O(log n) を払います。'
      ],
      uses: [
        'Redis のソート済みセット（リーダーボード、ランキング）はスキップリストを使っています。',
        'LevelDB や RocksDB のインメモリ書き込みバッファ（memtable）。',
        'Java の <code>ConcurrentSkipListMap</code>：大きなロック 1 つに頼らず、多数のスレッドが更新できるソート済みマップ。'
      ],
      interview: [
        { q: '平衡木ではなくスキップリストを使うのはなぜですか？', a: '同じ期待値 O(log n) のコストを、より単純なコードで実現できます。回転や再平衡は不要です。挿入は近くのリンクにしか触れないので、並行版も作りやすくなります。' },
        { q: 'n 個のキーに対するレベル数の期待値はいくつですか？', a: 'p = ½ なら約 log₂ n です。各レベルには、その下のレベルの約半分のノードが残るからです。' },
        { q: '20 から 40 までのキーをすべて見つけるにはどうしますか？', a: '通常どおり 20 を探索し、キーが 40 を超えるまでレベル 0 をたどります。コストは O(log n + 結果の数) です。' }
      ]
    }
  });
})();
