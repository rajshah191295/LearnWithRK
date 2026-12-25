/* Graph ML & Knowledge Graphs track: Foundations lessons (level 'core').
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

  /* ======================= 1. Nodes, edges and adjacency ======================= */
  var GB_P = ['Aiko', 'Ben', 'Chen', 'Dana', 'Emi'];
  var GB_XY = [[110, 100], [110, 270], [240, 185], [350, 100], [420, 250]];
  var GB_E = [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4]];
  var GB_DEG = GB_P.map(function (_, i) { return GB_E.filter(function (e) { return e[0] === i || e[1] === i; }).length; });
  var GB_ONES = 2 * GB_E.length;
  if (GB_DEG.join() !== '2,2,3,2,1' || GB_DEG.reduce(function (s, d) { return s + d; }, 0) !== GB_ONES || GB_ONES !== 10) throw new Error('graph-basics: data');
  var G = kit('tknowledgeg-gb-');
  var gbNodes = GB_P.map(function (_, i) { return 'n' + i; }).join(' ');
  var gbEdges = GB_E.map(function (e) { return 'e' + e[0] + e[1]; }).join(' ');
  var gbMx = function () {
    var h = '<div class="tknowledgeg-mx"><span class="h"></span>';
    GB_P.forEach(function (p) { h += '<span class="h">' + p[0] + '</span>'; });
    GB_P.forEach(function (p, i) {
      h += '<span class="h">' + p[0] + '</span>';
      GB_P.forEach(function (_, j) { h += '<span id="tknowledgeg-gb-m' + i + j + '">0</span>'; });
    });
    return h + '</div>';
  };
  var gbList = function () {
    return '<div class="tknowledgeg-al">' + GB_P.map(function (p, i) {
      var nb = [];
      GB_E.forEach(function (e) { if (e[0] === i) nb.push(e[1]); if (e[1] === i) nb.push(e[0]); });
      nb.sort();
      return '<div id="tknowledgeg-gb-a' + i + '"><b>' + p[0] + '</b>' + nb.map(function (j) { return '<i>' + GB_P[j][0] + '</i>'; }).join('') + '</div>';
    }).join('') + '</div>';
  };
  var gbFill = function (a, on) {
    GB_P.forEach(function (_, i) {
      GB_P.forEach(function (_, j) {
        var one = on && GB_E.some(function (e) { return (e[0] === i && e[1] === j) || (e[0] === j && e[1] === i); });
        a.text('tknowledgeg-gb-m' + i + j, one ? '1' : '0');
        if (one) a.add('tknowledgeg-gb-m' + i + j, 'one'); else a.rm('tknowledgeg-gb-m' + i + j, 'one');
        a.rm('tknowledgeg-gb-m' + i + j, 'lit');
      });
    });
  };
  var gbDeg = function (a, on) { GB_P.forEach(function (_, i) { G.val(a, 'n' + i, on ? String(GB_DEG[i]) : ''); }); };
  var gbNote = function (a, tone, html) { G.tone(a, 'nt', tone); a.text('tknowledgeg-gb-ntt', html); };

  S.push({
    level: 'core', id: 'graph-basics', title: 'ノード、エッジ、隣接', pillar: 'グラフの基本', file: 'team_graph.py',
    tag: 'グラフは<b>もの</b>をノードとして、<b>関係</b>をエッジとして保存します。同じグラフを隣接リストにも隣接行列にも格納できます。',
    code: [
      '# Kumo Logistics · who works with whom',
      'people = ["Aiko", "Ben", "Chen", "Dana", "Emi"]',
      'edges = [("Aiko", "Ben"), ("Aiko", "Chen"), ("Ben", "Chen"),',
      '         ("Chen", "Dana"), ("Dana", "Emi")]',
      '# adjacency list: node -> neighbours',
      'adj = {p: [] for p in people}',
      'for u, v in edges:',
      '    adj[u].append(v)',
      '    adj[v].append(u)          # undirected: both ways',
      '# adjacency matrix: 1 where an edge exists',
      'idx = {p: i for i, p in enumerate(people)}',
      'M = [[0] * 5 for _ in people]',
      'for u, v in edges:',
      '    M[idx[u]][idx[v]] = M[idx[v]][idx[u]] = 1',
      'degree = {p: len(adj[p]) for p in people}',
      'print(degree)                 # Chen has 3',
      'print(sum(degree.values()))   # 10 = 2 x 5 edges',
      '# directed: "reports to" points one way',
      'reports = [("Ben", "Aiko"), ("Emi", "Dana")]'
    ].join('\n'),
    html: svg(
      GB_E.map(function (e) { return G.edge('e' + e[0] + e[1], GB_XY[e[0]][0], GB_XY[e[0]][1], GB_XY[e[1]][0], GB_XY[e[1]][1], { tone: 'blue' }); }).join('') +
      G.path('r0', 'M 82 252 Q 40 185 82 118', { tone: 'purple', dir: true }) +
      G.path('r1', 'M 432 228 Q 444 150 374 118', { tone: 'purple', dir: true })) +
      G.item('cap', 30, 20, 'Kumo Logistics · <b>一緒に働く</b>', { cls: 'label' }) +
      GB_P.map(function (p, i) { return G.node('n' + i, GB_XY[i][0], GB_XY[i][1], p, { tone: 'blue' }); }).join('') +
      G.lab('rl0', 52, 185, '上司は', 'purple') + G.lab('rl1', 440, 150, '上司は', 'purple') +
      G.box('mx', 490, 12, 245, '<div class="hd">隣接行列</div>' + gbMx(), { tone: 'blue' }) +
      G.box('al', 490, 250, 245, '<div class="hd">隣接リスト</div>' + gbList(), { tone: 'green' }) +
      G.box('nt', 30, 318, 430, '<span id="tknowledgeg-gb-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      G.moral('mo', 'ものはノード、関係はエッジ: 問いに合った格納方法を選ぶ'),
    steps: [
      { line: [0, 1], say: 'Kumo Logistics の5人。グラフでは一人ひとりが<b>ノード</b>、つまり話題にしたい「もの」です。', run: function (a) {
        G.paint(a, 'cap ' + gbNodes); gbDeg(a, false); G.tone(a, gbNodes, 'blue');
      }, wait: 3000 },
      { line: [2, 3], say: '関係がある2つのノードを<b>エッジ</b>で結びます。ここでのエッジは「一緒に働く」で、向きはどちらも同じです。このグラフは<b>無向</b>です。', run: function (a) {
        G.paint(a, 'cap ' + gbNodes + ' ' + gbEdges); gbDeg(a, false); G.tone(a, gbNodes, 'blue');
      }, wait: 3400 },
      { line: [4, 5, 6, 7, 8], say: '<b>隣接リスト</b>は、ノードごとに隣接ノードの一覧を持ちます。各エッジは両端から1回ずつ、計2回書かれます。', run: function (a) {
        G.paint(a, 'cap al ' + gbNodes + ' ' + gbEdges); gbDeg(a, false);
        G.tone(a, gbNodes, 'blue'); G.tone(a, 'n0', 'amber'); a.flash('tknowledgeg-gb-a0');
      }, wait: 3400 },
      { line: [9, 10, 11, 12, 13], say: '<b>隣接行列</b>はノードごとに行と列を持ち、エッジがある所が<b>1</b>になります。Aiko–Ben は A 行にも B 行にも1があり、行列は<b>対称</b>です。', run: function (a) {
        G.paint(a, 'cap al mx ' + gbNodes + ' ' + gbEdges); gbDeg(a, false); G.tone(a, gbNodes, 'blue');
        gbFill(a, true); a.add('tknowledgeg-gb-m01 tknowledgeg-gb-m10', 'lit');
      }, wait: 3800 },
      { line: [11, 13], say: '25マスのうち1は10マスだけです。実際のグラフはもっと空っぽで、100万人のユーザーがそれぞれ200人の友達を持っても、行列の約0.02%しか埋まりません。', run: function (a) {
        G.paint(a, 'cap al mx nt ' + gbNodes + ' ' + gbEdges); gbDeg(a, false); G.tone(a, gbNodes, 'blue'); gbFill(a, true);
        gbNote(a, 'amber', '<b>疎:</b> 行列には n × n マスが必要ですが、リストは約 2 × エッジ数の要素で済みます。普通はリスト（または疎行列）を使い、密な行列は小さなグラフや「エッジはあるか?」の高速な確認に向きます。');
      }, wait: 4200 },
      { line: [14, 15], say: 'ノードの<b>次数</b>はエッジの数です。Chen が最多の3で、Aiko–Ben の組と Dana、Emi をつないでいます。', run: function (a) {
        G.paint(a, 'cap al mx ' + gbNodes + ' ' + gbEdges); gbFill(a, true); gbDeg(a, true);
        G.tone(a, gbNodes, 'blue'); G.tone(a, 'n2', 'amber'); G.cls(a, 'n2', 'hot', true);
      }, wait: 3400 },
      { line: [16], say: 'すべての次数を足すと<b>10 = 2 × 5本のエッジ</b>になります。どのエッジにも端が2つあるからです。この握手のチェックで、失われたエッジや重複したエッジを見つけられます。', run: function (a) {
        G.paint(a, 'cap al mx nt ' + gbNodes + ' ' + gbEdges); gbFill(a, true); gbDeg(a, true);
        G.tone(a, gbNodes, 'blue'); G.cls(a, 'n2', 'hot', false);
        gbNote(a, 'green', '次数 2 + 2 + 3 + 2 + 1 = <b>10</b> = 2 × 5本のエッジ。読み込みのたびに簡単なデータチェックとして使います。');
      }, wait: 3600 },
      { line: [17, 18], say: '一方向の関係もあります。「上司に報告する」は<b>有向</b>です。Ben は Aiko に報告しますが、逆ではありません。ノードには入次数と出次数ができます。', run: function (a) {
        G.paint(a, 'cap al mx nt r0 r1 rl0 rl1 ' + gbNodes + ' ' + gbEdges); gbFill(a, true); gbDeg(a, false);
        G.tone(a, gbNodes, 'blue'); G.tone(a, 'n0 n3', 'purple');
        gbNote(a, 'purple', '有向グラフの行列は対称では<b>ありません</b>。Ben 行・Aiko 列は1ですが、Aiko 行・Ben 列は0です。Aiko の入次数は1、出次数は0です。');
      }, wait: 4000 },
      { line: [0], say: 'ノード、エッジ、向き、次数: この先のすべてのレッスンはこの4語の上に成り立ちます。', run: function (a) {
        G.paint(a, 'cap al mx mo ' + gbNodes + ' ' + gbEdges); gbFill(a, true); gbDeg(a, true); G.tone(a, gbNodes, 'blue');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Knowledge graphs as triples ======================= */
  /* subject, predicate, object (indexes into KT_N) */
  var KT_N = ['MatchaBar', 'HanamiFoods', 'Matcha', 'UjiLeafCo', 'Kyoto', 'Snack', 'Product'];
  var KT_XY = [[240, 200], [240, 335], [420, 100], [420, 220], [420, 335], [80, 200], [80, 70]];
  var KT_T = [[0, 'madeBy', 1], [0, 'contains', 2], [2, 'suppliedBy', 3], [3, 'locatedIn', 4], [0, 'isA', 5], [5, 'subClassOf', 6]];
  /* inference: (s isA c) and (c subClassOf d) gives (s isA d) */
  var KT_INF = [];
  KT_T.forEach(function (t) {
    if (t[1] !== 'isA') return;
    KT_T.forEach(function (u) { if (u[0] === t[2] && u[1] === 'subClassOf') KT_INF.push([t[0], 'isA', u[2]]); });
  });
  /* multi-hop: X contains Y, Y suppliedBy Z, Z locatedIn Kyoto */
  var KT_ANS = [];
  KT_T.forEach(function (t) {
    if (t[1] !== 'contains') return;
    KT_T.forEach(function (u) {
      if (u[0] !== t[2] || u[1] !== 'suppliedBy') return;
      KT_T.forEach(function (v) { if (v[0] === u[2] && v[1] === 'locatedIn' && v[2] === 4) KT_ANS.push(t[0]); });
    });
  });
  if (KT_INF.length !== 1 || KT_INF[0].join() !== '0,isA,6' || KT_ANS.join() !== '0') throw new Error('triples: data');
  var K = kit('tknowledgeg-kt-');
  var ktEdge = function (k) {
    var t = KT_T[k], A = KT_XY[t[0]], B = KT_XY[t[2]];
    return K.edge('e' + k, A[0], A[1], B[0], B[1], { tone: t[1] === 'isA' || t[1] === 'subClassOf' ? 'purple' : 'blue', dir: true, rx: 52 });
  };
  var ktLab = function (k) {
    var t = KT_T[k], A = KT_XY[t[0]], B = KT_XY[t[2]];
    return K.lab('l' + k, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, t[1], t[1] === 'isA' || t[1] === 'subClassOf' ? 'purple' : 'blue');
  };
  var ktTable = function () {
    return '<div class="hd">トリプル</div><table class="tknowledgeg-tb"><tr><th>主語</th><th>述語</th><th>目的語</th></tr>' +
      KT_T.concat(KT_INF).map(function (t, k) {
        return '<tr id="tknowledgeg-kt-r' + k + '" class="off"><td>' + KT_N[t[0]] + '</td><td>' + t[1] + '</td><td>' + KT_N[t[2]] + '</td></tr>';
      }).join('') + '</table>';
  };
  /* rows 0..n-1 visible; hl: rows to highlight */
  var ktRows = function (a, n, hl) {
    for (var k = 0; k <= KT_T.length; k++) {
      var id = 'tknowledgeg-kt-r' + k;
      if (k < n) a.rm(id, 'off'); else a.add(id, 'off');
      if (hl && hl.indexOf(k) >= 0) a.add(id, 'on'); else a.rm(id, 'on');
    }
  };
  var ktG = function (edges) {
    var used = {};
    edges.forEach(function (k) { used[KT_T[k][0]] = 1; used[KT_T[k][2]] = 1; });
    return Object.keys(used).map(function (i) { return 'n' + i; }).concat(edges.map(function (k) { return 'e' + k + ' l' + k; })).join(' ');
  };
  var KT_ALL = ktG([0, 1, 2, 3, 4, 5]);
  var ktTone = function (a) {
    K.tone(a, 'n0 n1 n2 n3 n4', 'blue'); K.tone(a, 'n5 n6', 'purple'); K.cls(a, 'n0 n2 n3 n4', 'hot', false);
    K.tone(a, 'e1 e2 e3 l1 l2 l3', 'blue');
    a.text('tknowledgeg-kt-l1t', 'contains');
  };
  var ktNote = function (a, tone, html) { K.tone(a, 'nt', tone); a.text('tknowledgeg-kt-ntt', html); };

  S.push({
    level: 'core', id: 'kg-triples', title: 'トリプルで表すナレッジグラフ', pillar: 'ナレッジグラフ', file: 'facts.py',
    tag: 'ナレッジグラフはすべての事実を<b>トリプル</b>（主語・述語・目的語）で書きます。共通の名前が事実をつなぎ、小さな<b>スキーマ</b>が意味を加え、問いは経路になります。',
    code: [
      '# Hanami Foods · facts as (subject, predicate, object)',
      'triples = [',
      '    ("MatchaBar", "madeBy", "HanamiFoods"),',
      '    ("MatchaBar", "contains", "Matcha"),',
      '    ("Matcha", "suppliedBy", "UjiLeafCo"),',
      '    ("UjiLeafCo", "locatedIn", "Kyoto"),',
      '    ("MatchaBar", "isA", "Snack"),',
      '    ("Snack", "subClassOf", "Product"),',
      ']',
      'def objects(s, p):',
      '    return [o for s2, p2, o in triples if (s2, p2) == (s, p)]',
      '# inference: a member of a subclass is a member of the class',
      'for s, p, o in list(triples):',
      '    if p == "isA":',
      '        for parent in objects(o, "subClassOf"):',
      '            triples.append((s, "isA", parent))  # MatchaBar isA Product',
      '# multi-hop: products with an ingredient from Kyoto',
      'for s, p, o in triples:',
      '    if p == "contains":',
      '        for sup in objects(o, "suppliedBy"):',
      '            if "Kyoto" in objects(sup, "locatedIn"):',
      '                print(s)                        # MatchaBar',
      '# property graph: the edge itself can hold data',
      'grams = {("MatchaBar", "Matcha"): 4}'
    ].join('\n'),
    html: svg(KT_T.map(function (_, k) { return ktEdge(k); }).join('') +
      K.edge('ei', KT_XY[0][0], KT_XY[0][1], KT_XY[6][0], KT_XY[6][1], { tone: 'purple', dir: true, rx: 50, cls: 'dash' })) +
      KT_N.map(function (n, i) { return K.node('n' + i, KT_XY[i][0], KT_XY[i][1], n, { tone: i >= 5 ? 'purple' : 'blue', cls: i >= 5 ? 'cls' : '' }); }).join('') +
      KT_T.map(function (_, k) { return ktLab(k); }).join('') +
      K.lab('li', 176, 126, 'isA（推論）', 'purple') +
      K.box('tb', 515, 14, 270, ktTable(), { tone: 'blue' }) +
      K.box('nt', 515, 236, 270, '<span id="tknowledgeg-kt-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      K.moral('mo', '事実はトリプルで、共通の名前でつなぎ、経路で問い合わせる'),
    steps: [
      { line: [0, 1, 2], say: '1つの事実「MatchaBar は HanamiFoods が作る」を見ます。<b>トリプル</b>では主語 <b>MatchaBar</b>、述語 <b>madeBy</b>、目的語 <b>HanamiFoods</b> です。2つのノードと、ラベル付きの有向エッジ1本です。', run: function (a) {
        K.paint(a, 'tb ' + ktG([0])); ktTone(a); ktRows(a, 1, [0]);
      }, wait: 4000 },
      { line: [3, 4, 5, 6, 7, 8], say: 'ほかの事実もすべてトリプルです。追加するたびにグラフはエッジ1本ずつ育ちます。先にテーブルを設計する必要はありませんでした。', run: function (a) {
        K.paint(a, 'tb ' + KT_ALL); ktTone(a); ktRows(a, 6);
      }, wait: 3400 },
      { line: [3, 4], say: '<b>Matcha</b> はあるトリプルの目的語で、次のトリプルの主語です。両方が同じ識別子を使うので1つのノードで出会い、それが事実同士をつなぎます。', run: function (a) {
        K.paint(a, 'tb nt ' + KT_ALL); ktTone(a); ktRows(a, 6, [1, 2]);
        K.tone(a, 'n2', 'amber'); K.cls(a, 'n2', 'hot', true);
        ktNote(a, 'amber', '識別子が重要です。RDF ではそれぞれが <code>ex:Matcha</code> のような IRI なので、同じ IRI を使う2つのデータセットは自然につながります。');
      }, wait: 4000 },
      { line: [6, 7], say: '<b>スキーマ</b>を表すトリプルもあります。MatchaBar <b>isA</b> Snack、そして Snack は Product の <b>subClassOf</b> です。クラスとその階層が小さな<b>オントロジー</b>を作ります。', run: function (a) {
        K.paint(a, 'tb nt ' + KT_ALL); ktTone(a); ktRows(a, 6, [4, 5]);
        ktNote(a, 'purple', '破線のノードは<b>クラス</b>（型）です。それ以外は<b>インスタンス</b>で、実際の商品、原料、会社、場所です。');
      }, wait: 3800 },
      { line: [11, 12, 13, 14, 15], say: '誰も入力していない事実をルールが追加します。Snack のメンバーは Product のメンバーでもある。これでグラフは <b>MatchaBar isA Product</b> を知りました。これが<b>推論</b>です。', run: function (a) {
        K.paint(a, 'tb nt ei li ' + KT_ALL); ktTone(a); ktRows(a, 7, [6]);
        ktNote(a, 'purple', '推論したトリプルにはその印を付け、<b>記述された</b>事実と<b>導かれた</b>事実を区別できるようにします。');
      }, wait: 4000 },
      { line: [16, 17, 18, 19, 20], say: 'では質問です。「京都から供給される原料を含む商品はどれ?」グラフでは、たどるべき<b>経路</b>です: contains → suppliedBy → locatedIn。', run: function (a) {
        K.paint(a, 'tb nt ei li ' + KT_ALL); ktTone(a); ktRows(a, 7, [1, 2, 3]);
        K.tone(a, 'e1 e2 e3 l1 l2 l3', 'amber'); K.tone(a, 'n4', 'amber');
        ktNote(a, 'amber', 'パターン: <code>?p contains ?i</code>、<code>?i suppliedBy ?s</code>、<code>?s locatedIn Kyoto</code>。');
      }, wait: 4200 },
      { line: [21], say: 'Kyoto から経路を逆にたどると <b>MatchaBar</b> に着きます。3ホップで結合テーブルは不要です。答えはユーザーに見せられるエッジの連なりです。', run: function (a) {
        K.paint(a, 'tb nt ei li ' + KT_ALL); ktTone(a); ktRows(a, 7, [1, 2, 3]);
        K.tone(a, 'e1 e2 e3 l1 l2 l3', 'amber'); K.tone(a, 'n0 n2 n3 n4', 'amber'); K.cls(a, 'n0', 'hot', true);
        ktNote(a, 'green', '答え: <b>MatchaBar</b>。Matcha を含み、Matcha は UjiLeafCo が供給し、UjiLeafCo は Kyoto にあるからです。');
      }, wait: 4000 },
      { line: [22, 23], say: 'よく使われるモデルは2つです。<b>RDF</b> はトリプルだけを保存するので、詳細もトリプルを増やして表します。<b>プロパティグラフ</b>では、ノードとエッジがキーと値のデータを持てます。例えば contains エッジ上の 4 g です。', run: function (a) {
        K.paint(a, 'tb nt ei li ' + KT_ALL); ktTone(a); ktRows(a, 7);
        a.text('tknowledgeg-kt-l1t', 'contains · 4 g'); K.tone(a, 'e1 l1', 'green');
        ktNote(a, 'blue', '<b>RDF</b>（SPARQL で問い合わせ）は共有語彙やオープンデータに向きます。<b>プロパティグラフ</b>（Cypher や GQL で問い合わせ）はエッジに詳細を持つアプリのデータに向きます。');
      }, wait: 4400 },
      { line: [0], say: 'トリプル、共通の識別子、スキーマ、経路: これがナレッジグラフです。', run: function (a) {
        K.paint(a, 'tb mo ei li ' + KT_ALL); ktTone(a); ktRows(a, 7);
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Entity resolution ======================= */
  var ER_R = [
    ['Tanaka, Sora', 'Osaka', '06-0000-1111', 'shop'],
    ['Sora Tanaka', 'Osaka', '0600001111', 'app'],
    ['S. Tanaka', 'Osaka', '06 0000 1111', 'support'],
    ['Sora Tanaka', 'Sapporo', '011-000-2222', 'app'],
    ['Mei Kato', 'Osaka', '06-0000-3333', 'shop']
  ];
  var erNorm = function (n) {
    if (n.indexOf(', ') >= 0) { var p = n.split(', '); n = p[1] + ' ' + p[0]; }
    return n.replace(/\./g, '').toLowerCase();
  };
  var erDig = function (s) { return s.replace(/\D/g, ''); };
  var erScore = function (i, j) {
    var A = ER_R[i], B = ER_R[j], s = erDig(A[2]) === erDig(B[2]) ? 0.6 : 0;
    var na = erNorm(A[0]), nb = erNorm(B[0]);
    if (na === nb) s += 0.4;
    else if (na[0] === nb[0] && na.split(' ').pop() === nb.split(' ').pop()) s += 0.2;
    return Math.round(s * 10) / 10;
  };
  var ER_PAIRS = [];
  ER_R.forEach(function (_, i) { ER_R.forEach(function (_, j) { if (i < j && ER_R[i][1] === ER_R[j][1]) ER_PAIRS.push([i, j, erScore(i, j)]); }); });
  var ER_LINKS = ER_PAIRS.filter(function (p) { return p[2] >= 0.8; }).map(function (p) { return p[0] + '' + p[1]; });
  if (ER_PAIRS.length !== 6 || ER_LINKS.join() !== '01,02,12' || erScore(1, 3) !== 0.4 ||
    ER_PAIRS.map(function (p) { return p[2]; }).join() !== '1,0.8,0,0.8,0,0') throw new Error('entity-resolution: data');
  var E = kit('tknowledgeg-er-');
  var erY = function (i) { return 46 + i * 50; };
  var erRows = 'r0 r1 r2 r3 r4';
  var erRec = function (i) {
    var r = ER_R[i];
    return '<span class="nm"><span>#' + (i + 1) + ' ' + r[0] + '</span><small id="tknowledgeg-er-k' + i + '"></small></span><span class="ct">' + r[1] +
      '</span><span class="ph" id="tknowledgeg-er-p' + i + '">' + r[2] + '</span><span class="src"><b class="tknowledgeg-tag">' + r[3] + '</b></span>';
  };
  var erKeys = function (a, on) {
    ER_R.forEach(function (r, i) {
      a.text('tknowledgeg-er-k' + i, on ? erNorm(r[0]) : '');
      a.text('tknowledgeg-er-p' + i, on ? erDig(r[2]) : r[2]);
    });
  };
  var erTone = function (a, block) {
    E.tone(a, erRows, block ? 'blue' : 'gray');
    E.cls(a, erRows, 'dim', false);
    if (block) { E.tone(a, 'r3', 'gray'); E.cls(a, 'r3', 'dim', true); }
  };
  var erTable = function () {
    return '<div class="hd">Osaka ブロック内のペア</div><table class="tknowledgeg-tb"><tr><th>ペア</th><th class="r">電話</th><th class="r">名前</th><th class="r">スコア</th></tr>' +
      ER_PAIRS.map(function (p, k) {
        var ph = erDig(ER_R[p[0]][2]) === erDig(ER_R[p[1]][2]) ? 0.6 : 0;
        return '<tr id="tknowledgeg-er-q' + k + '"><td>#' + (p[0] + 1) + ' – #' + (p[1] + 1) + '</td><td class="r">' + ph.toFixed(1) + '</td><td class="r">' +
          (p[2] - ph).toFixed(1) + '</td><td class="r"><b>' + p[2].toFixed(1) + '</b></td></tr>';
      }).join('') + '</table>';
  };
  var erMark = function (a, on) {
    ER_PAIRS.forEach(function (p, k) {
      var id = 'tknowledgeg-er-q' + k;
      a.rm(id, 'ok dim');
      if (on) a.add(id, p[2] >= 0.8 ? 'ok' : 'dim');
    });
  };
  var ER_ENT = [['C-101', 117, [0, 1, 2]], ['C-102', 217, [3]], ['C-103', 267, [4]]];
  var erLinks = 'w0 w1 w2 w3 w4';
  var erNote = function (a, tone, html) { E.tone(a, 'nt', tone); a.text('tknowledgeg-er-ntt', html); };

  S.push({
    level: 'core', id: 'entity-resolution', title: 'エンティティ解決', pillar: 'データ品質', file: 'resolve.py',
    tag: '事実をつなぐ前に、<b>同じ実体</b>を表すレコードを1つのノードにまとめる必要があります。正規化し、ブロック化し、ペアにスコアを付け、統合し、元データを残します。',
    code: [
      '# Hanami Foods · one customer, three systems',
      'recs = [  # name, city, phone, source',
      '  ("Tanaka, Sora", "Osaka", "06-0000-1111", "shop"),',
      '  ("Sora Tanaka", "Osaka", "0600001111", "app"),',
      '  ("S. Tanaka", "Osaka", "06 0000 1111", "support"),',
      '  ("Sora Tanaka", "Sapporo", "011-000-2222", "app"),',
      '  ("Mei Kato", "Osaka", "06-0000-3333", "shop")]',
      'def norm_name(n):',
      '    if ", " in n: last, first = n.split(", "); n = first + " " + last',
      '    return n.replace(".", "").lower()       # "sora tanaka"',
      'def digits(ph): return "".join(c for c in ph if c.isdigit())',
      '# blocking: only compare records in the same city',
      'blocks = {}',
      'for i, r in enumerate(recs): blocks.setdefault(r[1], []).append(i)',
      'def score(a, b):',
      '    s = 0.6 if digits(a[2]) == digits(b[2]) else 0.0',
      '    na, nb = norm_name(a[0]), norm_name(b[0])',
      '    if na == nb: s += 0.4',
      '    elif na[0] == nb[0] and na.split()[-1] == nb.split()[-1]: s += 0.2',
      '    return round(s, 1)',
      'pairs = [(i, j) for b in blocks.values() for i in b for j in b if i < j]',
      'links = [(i, j) for i, j in pairs if score(recs[i], recs[j]) >= 0.8]',
      'print(len(pairs), links)   # 6 [(0, 1), (0, 2), (1, 2)]',
      '# merge linked records into one entity; keep the source ids',
      'entities = {"C-101": [0, 1, 2], "C-102": [3], "C-103": [4]}'
    ].join('\n'),
    html: svg(
      [0, 1, 2, 3, 4].map(function (i) {
        var t = ER_ENT.filter(function (e) { return e[2].indexOf(i) >= 0; })[0];
        return E.edge('w' + i, 440, erY(i) + 21, 660, t[1], { tone: i < 3 ? 'green' : 'gray' });
      }).join('')) +
      E.item('cap', 20, 14, '3つのシステムの顧客レコード', { cls: 'label' }) +
      ER_R.map(function (_, i) { return E.item('r' + i, 20, erY(i), erRec(i), { w: 420, h: 42, cls: 'tknowledgeg-rec gray' }); }).join('') +
      E.box('rule', 470, 14, 310, '<div class="hd">一致スコア</div><div class="field"><i>電話番号の数字が同じ</i><b>+0.6</b></div>' +
        '<div class="field"><i>正規化した名前が同じ</i><b>+0.4</b></div><div class="field"><i>姓と頭文字が同じ</i><b>+0.2</b></div>' +
        '<div class="field"><i>統合する条件</i><b>≥ 0.8</b></div>', { tone: 'purple' }) +
      E.box('tb', 470, 196, 310, erTable(), { tone: 'green' }) +
      ER_ENT.map(function (e, k) { return E.node('x' + k, 660, e[1], e[0], { tone: k === 0 ? 'green' : 'gray', cls: 'sq', sub: '' }); }).join('') +
      E.box('nt', 20, 306, 420, '<span id="tknowledgeg-er-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      E.moral('mo', '名前ではなく証拠で統合し、元データを残して統合を取り消せるようにする'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6], say: 'Hanami Foods には3つのシステムから来た5件の顧客レコードがあります。ノードにする前に、<b>実際の人</b>は何人いるのかを問う必要があります。', run: function (a) {
        E.paint(a, 'cap ' + erRows); erKeys(a, false); erTone(a, false);
      }, wait: 3600 },
      { line: [7, 8, 9, 10], say: 'まず<b>正規化</b>します。「Tanaka, Sora」の順序を直し、ピリオドを除き、名前を小文字にし、電話番号は数字だけにします。これで #1、#2、#3 は同じ電話番号になります。', run: function (a) {
        E.paint(a, 'cap ' + erRows); erKeys(a, true); erTone(a, false);
      }, wait: 4000 },
      { line: [11, 12, 13], say: '全ペアの比較はすぐに膨らみます。5件なら10ペアですが、100万件なら約5,000億ペアです。<b>ブロッキング</b>はキー（ここでは市区）を共有するレコードだけを比べます。', run: function (a) {
        E.paint(a, 'cap nt ' + erRows); erKeys(a, true); erTone(a, true);
        erNote(a, 'blue', 'Osaka ブロック: #1、#2、#3、#5 → <b>6ペア</b>。Sapporo には #4 しかないので比較は不要です。');
      }, wait: 4200 },
      { line: [14, 15, 16, 17, 18, 19], say: '<b>一致スコア</b>は証拠を足し合わせます。共通の電話番号が最も重く、次に名前です。<b>0.8以上</b>のペアを同一人物とみなします。', run: function (a) {
        E.paint(a, 'cap rule ' + erRows); erKeys(a, true); erTone(a, true);
      }, wait: 3800 },
      { line: [20, 21, 22], say: '6ペアにスコアを付けます。#1–#2 は<b>1.0</b>、#1–#3 と #2–#3 は電話番号と頭文字で<b>0.8</b>です。Mei Kato（#5）は誰とも一致しません。', run: function (a) {
        E.paint(a, 'cap rule tb ' + erRows); erKeys(a, true); erTone(a, true); erMark(a, true);
      }, wait: 4200 },
      { line: [23, 24], say: 'つながったレコードは1つのエンティティに<b>統合</b>されます。C-101 は Osaka の Sora Tanaka を表し、ショップ、アプリ、サポートが見ている人物です。#4 と #5 はそれぞれ別のエンティティになります。', run: function (a) {
        E.paint(a, 'cap x0 x1 x2 ' + erRows + ' ' + erLinks); erKeys(a, true); erTone(a, false);
        E.tone(a, 'r0 r1 r2', 'green');
        a.text('tknowledgeg-er-x0s', 'ソース3件'); a.text('tknowledgeg-er-x1s', 'ソース1件'); a.text('tknowledgeg-er-x2s', 'ソース1件');
      }, wait: 4200 },
      { line: [5, 24], say: '#4 も Sora Tanaka ですが、Sapporo に住み、電話番号も違います。比べたとしてもスコアは<b>0.4</b>だけです。同じ名前は同じ人ではありません。', run: function (a) {
        E.paint(a, 'cap nt x0 x1 x2 ' + erRows + ' ' + erLinks); erKeys(a, true); erTone(a, false);
        E.tone(a, 'r0 r1 r2', 'green'); E.tone(a, 'r3 x1', 'amber');
        erNote(a, 'amber', '<b>過剰統合</b>（2人を1人に）はデータを漏らし、履歴を混ぜます。<b>統合不足</b>（1人を2人に）は履歴を分断します。それぞれの誤りのコストに合わせてしきい値を調整します。');
      }, wait: 4400 },
      { line: [23, 24], say: '<b>来歴</b>を残します。C-101 は今も3件の元レコードにつながっています。統合が誤りだと分かれば、全体を読み込み直さずに分け直せます。', run: function (a) {
        E.paint(a, 'cap nt x0 x1 x2 ' + erRows + ' ' + erLinks); erKeys(a, true); erTone(a, false);
        E.tone(a, 'r0 r1 r2', 'green');
        erNote(a, 'green', 'ブロッキングのキーが一致を隠すこともあります。引っ越した顧客は別のブロックに入ります。実際のシステムは複数のキー（電話、メール、郵便番号）でブロック化します。');
      }, wait: 4200 },
      { line: [0], say: 'まずエンティティをきれいにすれば、その間のエッジを信頼できます。', run: function (a) {
        E.paint(a, 'cap mo x0 x1 x2 ' + erRows + ' ' + erLinks); erKeys(a, true); erTone(a, false); E.tone(a, 'r0 r1 r2', 'green');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'graph-basics': {
      facts: [
        ['ノード（頂点）', 'もの: 人、商品、アカウント、場所、文書'],
        ['エッジ（リンク）', '2つのノードの関係。有向または無向、重みありまたはなし'],
        ['次数', 'ノードにつながるエッジの数。有向グラフでは入次数と出次数に分かれる'],
        ['隣接リスト', '各ノードが隣接ノードを持つ。メモリはエッジ数に比例して増える'],
        ['隣接行列', '0/1（または重み）の n × n の格子。エッジの確認は速いがメモリは n²'],
        ['密度', 'エッジ数 ÷ 可能なエッジ数。実際のグラフの多くは1%をはるかに下回る']
      ],
      pitfalls: [
        '無向エッジを隣接リストに一度しか保存せず、反対側の端からの検索で見落とすこと。',
        '大きな疎グラフに密な行列を作り、メモリが足りなくなること。',
        '有向の関係（フォロー、上司への報告、支払い）を無向として扱い、意味を失うこと。'
      ],
      uses: [
        '組織図、ソーシャルネットワーク、サプライチェーンをグラフとして保存し、「誰が誰とつながっているか」に答える。',
        'グラフアルゴリズムやグラフニューラルネットワークの入力としての疎な隣接行列。',
        '握手のチェック（次数の合計 = 2 × エッジ数）を、データを読み込むたびの簡単なテストとして使う。'
      ],
      interview: [
        { q: '隣接リストより隣接行列を選ぶのはどんなときですか?', a: '小さいまたは密なグラフのとき、あるいは「u と v の間にエッジはあるか?」を定数時間で確認したいときです。大きな疎グラフでは、リストや疎行列のほうがはるかに少ないメモリで済みます。' },
        { q: 'エッジが5本のグラフがあります。すべての次数の合計はいくつで、それはなぜですか?', a: '10です。無向エッジは両端それぞれの次数を1ずつ増やすので、合計は常にエッジ数の2倍になります。' }
      ]
    },
    'kg-triples': {
      facts: [
        ['トリプル', '主語 – 述語 – 目的語: 1つの事実が、ラベル付きの有向エッジ1本'],
        ['IRI', 'RDF でノードや述語に使うグローバルな識別子（URL のようなもの）'],
        ['オントロジー / スキーマ', 'クラス、その階層（subClassOf）、許される関係'],
        ['推論', 'サブクラスへの所属などのルールから新しいトリプルを導くこと'],
        ['RDF + SPARQL', 'トリプルデータとその問い合わせ言語の W3C 標準'],
        ['プロパティグラフ', 'ラベルとキー・値のプロパティを持つノードとエッジ。Cypher や GQL で問い合わせる']
      ],
      pitfalls: [
        'ただの文字列を識別子にして、「Matcha」と「matcha」が2つのノードになること。',
        '記述された事実と推論した事実を印なしで混ぜ、事実の出どころが分からなくなること。',
        'グラフが答えるべき問いから始めずに、最初から巨大なオントロジーを設計すること。'
      ],
      uses: [
        '仕入先をまたいでアレルギーや産地の問いに答える、商品と原料のグラフ。',
        '多くのデータベースから顧客、契約、システムをつなぐ企業のナレッジグラフ。',
        '検索結果の横にエンティティの事実を表示する検索エンジンやアシスタント。'
      ],
      interview: [
        { q: 'RDF とプロパティグラフの違いは何ですか?', a: 'RDF はすべてをグローバルな IRI を使うトリプルとして保存し、標準のスキーマ言語と問い合わせ言語（RDFS/OWL、SPARQL）を持ちます。プロパティグラフはノードとエッジに直接キーと値のプロパティを持たせ、通常 Cypher や GQL で問い合わせます。RDF はデータ共有に、プロパティグラフはアプリケーションのデータに向きます。' },
        { q: '複数ホップの問いがグラフに向いているのはなぜですか?', a: '各ホップは手元のノードからたどるエッジなので、作業量は表全体の結合ではなく、触れた近傍の大きさで決まります。経路そのものが答えの説明にもなります。' }
      ]
    },
    'entity-resolution': {
      facts: [
        ['エンティティ解決', 'どのレコードが同じ実世界のものを指すかを決めること（レコードリンケージ、重複排除とも）'],
        ['正規化', '値を比べられる形にそろえること: 大文字小文字、順序、句読点、電話番号の数字、住所の形式'],
        ['ブロッキング', 'キーを共有するレコードだけを比べ、n(n−1)/2 回の比較を避けること'],
        ['一致スコア', '複数の項目からの重み付きの証拠。しきい値で一致 / 不一致に変える'],
        ['過剰統合と統合不足', '2つのエンティティを1つに / 1つのエンティティを2つに。それぞれ別のコストがある'],
        ['来歴', '統合したエンティティから元レコードへのリンク']
      ],
      pitfalls: [
        '名前だけで統合し、よくある名前を持つ別人同士を結び付けること。',
        '1つのキーだけでブロック化し、そのキーが異なるレコードを一度も比べないこと。',
        '統合後に元レコードを捨て、誤った統合を取り消せなくなること。'
      ],
      uses: [
        'ショップ、アプリ、サポートのシステムから作る、顧客の一元的なビュー。',
        '1つの会社が多くの表記で現れる、仕入先や企業のグラフ。',
        'ナレッジグラフを作ったりグラフモデルを学習したりする前の、エンティティのクリーニング。'
      ],
      interview: [
        { q: 'ブロッキングはなぜ必要で、どんなリスクがありますか?', a: '全ペアの比較はレコード数の2乗で増えるので、大きなデータには遅すぎます。ブロッキングはキーを共有するペアに絞りますが、キーの値が異なる本当の一致を見逃すため、複数のブロッキングキーを使うことがよくあります。' },
        { q: '一致のしきい値はどう選びますか?', a: 'ペアのサンプルにラベルを付け、しきい値ごとの適合率と再現率を測り、それぞれの誤りのコストに合う点を選びます。顧客データの過剰統合は個人データの漏えいにつながるので、厳しめのしきい値と、境界上のペアの人によるレビューが必要なことが多いです。' }
      ]
    }
  });
})();
