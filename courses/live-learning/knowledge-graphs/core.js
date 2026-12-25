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
    level: 'core', id: 'graph-basics', title: 'Nodes, Edges and Adjacency', pillar: 'Graph basics', file: 'team_graph.py',
    tag: 'A graph stores <b>things</b> as nodes and <b>relationships</b> as edges. The same graph can live in an adjacency list or an adjacency matrix.',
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
      G.item('cap', 30, 20, 'Kumo Logistics · <b>works with</b>', { cls: 'label' }) +
      GB_P.map(function (p, i) { return G.node('n' + i, GB_XY[i][0], GB_XY[i][1], p, { tone: 'blue' }); }).join('') +
      G.lab('rl0', 52, 185, 'reports to', 'purple') + G.lab('rl1', 440, 150, 'reports to', 'purple') +
      G.box('mx', 490, 12, 245, '<div class="hd">Adjacency matrix</div>' + gbMx(), { tone: 'blue' }) +
      G.box('al', 490, 250, 245, '<div class="hd">Adjacency list</div>' + gbList(), { tone: 'green' }) +
      G.box('nt', 30, 318, 430, '<span id="tknowledgeg-gb-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      G.moral('mo', 'Nodes for things, edges for relationships: pick the storage that fits the questions'),
    steps: [
      { line: [0, 1], say: 'Five people at Kumo Logistics. In a graph each one is a <b>node</b>: a thing we want to talk about.', run: function (a) {
        G.paint(a, 'cap ' + gbNodes); gbDeg(a, false); G.tone(a, gbNodes, 'blue');
      }, wait: 3000 },
      { line: [2, 3], say: 'An <b>edge</b> joins two nodes when they are related. Here an edge means “works with”, and it goes both ways: the graph is <b>undirected</b>.', run: function (a) {
        G.paint(a, 'cap ' + gbNodes + ' ' + gbEdges); gbDeg(a, false); G.tone(a, gbNodes, 'blue');
      }, wait: 3400 },
      { line: [4, 5, 6, 7, 8], say: 'An <b>adjacency list</b> keeps, for every node, the list of its neighbours. Each edge is written twice, once from each end.', run: function (a) {
        G.paint(a, 'cap al ' + gbNodes + ' ' + gbEdges); gbDeg(a, false);
        G.tone(a, gbNodes, 'blue'); G.tone(a, 'n0', 'amber'); a.flash('tknowledgeg-gb-a0');
      }, wait: 3400 },
      { line: [9, 10, 11, 12, 13], say: 'An <b>adjacency matrix</b> has a row and a column per node, with <b>1</b> where an edge exists. Aiko–Ben is a 1 in row A and in row B: the matrix is <b>symmetric</b>.', run: function (a) {
        G.paint(a, 'cap al mx ' + gbNodes + ' ' + gbEdges); gbDeg(a, false); G.tone(a, gbNodes, 'blue');
        gbFill(a, true); a.add('tknowledgeg-gb-m01 tknowledgeg-gb-m10', 'lit');
      }, wait: 3800 },
      { line: [11, 13], say: 'Only 10 of the 25 cells are 1. Real graphs are far emptier: a million users with 200 friends each fill about 0.02% of the matrix.', run: function (a) {
        G.paint(a, 'cap al mx nt ' + gbNodes + ' ' + gbEdges); gbDeg(a, false); G.tone(a, gbNodes, 'blue'); gbFill(a, true);
        gbNote(a, 'amber', '<b>Sparse:</b> a matrix needs n × n cells, a list only about 2 × edges entries. Lists (or sparse matrices) are the usual choice; a dense matrix suits small graphs and fast “is there an edge?” checks.');
      }, wait: 4200 },
      { line: [14, 15], say: 'A node’s <b>degree</b> is its number of edges. Chen has 3, the most: Chen connects the Aiko–Ben pair with Dana and Emi.', run: function (a) {
        G.paint(a, 'cap al mx ' + gbNodes + ' ' + gbEdges); gbFill(a, true); gbDeg(a, true);
        G.tone(a, gbNodes, 'blue'); G.tone(a, 'n2', 'amber'); G.cls(a, 'n2', 'hot', true);
      }, wait: 3400 },
      { line: [16], say: 'Add up all degrees and you get <b>10 = 2 × 5 edges</b>, because every edge has two ends. This handshake check catches lost or doubled edges.', run: function (a) {
        G.paint(a, 'cap al mx nt ' + gbNodes + ' ' + gbEdges); gbFill(a, true); gbDeg(a, true);
        G.tone(a, gbNodes, 'blue'); G.cls(a, 'n2', 'hot', false);
        gbNote(a, 'green', 'Degrees 2 + 2 + 3 + 2 + 1 = <b>10</b> = 2 × 5 edges. Use it as a quick data check after every load.');
      }, wait: 3600 },
      { line: [17, 18], say: 'Some relationships point one way. “Reports to” is <b>directed</b>: Ben reports to Aiko, not the other way round. Now a node has an in-degree and an out-degree.', run: function (a) {
        G.paint(a, 'cap al mx nt r0 r1 rl0 rl1 ' + gbNodes + ' ' + gbEdges); gbFill(a, true); gbDeg(a, false);
        G.tone(a, gbNodes, 'blue'); G.tone(a, 'n0 n3', 'purple');
        gbNote(a, 'purple', 'A directed matrix is <b>not</b> symmetric: row Ben, column Aiko is 1, but row Aiko, column Ben is 0. Aiko has in-degree 1 and out-degree 0.');
      }, wait: 4000 },
      { line: [0], say: 'Nodes, edges, direction, degree: every later lesson builds on these four words.', run: function (a) {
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
    return '<div class="hd">Triples</div><table class="tknowledgeg-tb"><tr><th>Subject</th><th>Predicate</th><th>Object</th></tr>' +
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
    level: 'core', id: 'kg-triples', title: 'Knowledge Graphs as Triples', pillar: 'Knowledge graphs', file: 'facts.py',
    tag: 'A knowledge graph writes every fact as a <b>triple</b>: subject, predicate, object. Shared names link the facts, a small <b>schema</b> adds meaning, and questions become paths.',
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
      K.lab('li', 176, 126, 'isA (inferred)', 'purple') +
      K.box('tb', 515, 14, 270, ktTable(), { tone: 'blue' }) +
      K.box('nt', 515, 236, 270, '<span id="tknowledgeg-kt-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      K.moral('mo', 'Facts as triples, linked by shared names, queried as paths'),
    steps: [
      { line: [0, 1, 2], say: 'Take one fact: “MatchaBar is made by HanamiFoods”. As a <b>triple</b> it is subject <b>MatchaBar</b>, predicate <b>madeBy</b>, object <b>HanamiFoods</b>: two nodes and one labelled, directed edge.', run: function (a) {
        K.paint(a, 'tb ' + ktG([0])); ktTone(a); ktRows(a, 1, [0]);
      }, wait: 4000 },
      { line: [3, 4, 5, 6, 7, 8], say: 'Every other fact is a triple too. Add them and the graph grows one edge at a time. No table design was needed first.', run: function (a) {
        K.paint(a, 'tb ' + KT_ALL); ktTone(a); ktRows(a, 6);
      }, wait: 3400 },
      { line: [3, 4], say: '<b>Matcha</b> is the object of one triple and the subject of the next. Because both use the same identifier, they meet at one node, and that is what links the facts.', run: function (a) {
        K.paint(a, 'tb nt ' + KT_ALL); ktTone(a); ktRows(a, 6, [1, 2]);
        K.tone(a, 'n2', 'amber'); K.cls(a, 'n2', 'hot', true);
        ktNote(a, 'amber', 'Identifiers matter. In RDF each one is an IRI such as <code>ex:Matcha</code>, so two datasets that use the same IRI join up on their own.');
      }, wait: 4000 },
      { line: [6, 7], say: 'Some triples describe the <b>schema</b>: MatchaBar <b>isA</b> Snack, and Snack is a <b>subClassOf</b> Product. Classes and their hierarchy form a small <b>ontology</b>.', run: function (a) {
        K.paint(a, 'tb nt ' + KT_ALL); ktTone(a); ktRows(a, 6, [4, 5]);
        ktNote(a, 'purple', 'Dashed nodes are <b>classes</b> (types). The rest are <b>instances</b>: real products, ingredients, companies and places.');
      }, wait: 3800 },
      { line: [11, 12, 13, 14, 15], say: 'A rule adds a fact nobody typed: a member of Snack is also a member of Product. The graph now knows <b>MatchaBar isA Product</b>. This is <b>inference</b>.', run: function (a) {
        K.paint(a, 'tb nt ei li ' + KT_ALL); ktTone(a); ktRows(a, 7, [6]);
        ktNote(a, 'purple', 'Inferred triples are marked as such, so you can tell what was <b>stated</b> from what was <b>derived</b>.');
      }, wait: 4000 },
      { line: [16, 17, 18, 19, 20], say: 'Now a question: “Which products contain an ingredient supplied from Kyoto?” In a graph that is a <b>path</b> to follow: contains → suppliedBy → locatedIn.', run: function (a) {
        K.paint(a, 'tb nt ei li ' + KT_ALL); ktTone(a); ktRows(a, 7, [1, 2, 3]);
        K.tone(a, 'e1 e2 e3 l1 l2 l3', 'amber'); K.tone(a, 'n4', 'amber');
        ktNote(a, 'amber', 'Pattern: <code>?p contains ?i</code>, <code>?i suppliedBy ?s</code>, <code>?s locatedIn Kyoto</code>.');
      }, wait: 4200 },
      { line: [21], say: 'Walk the path backwards from Kyoto and you reach <b>MatchaBar</b>. Three hops, no join tables: the answer is a chain of edges you can show to the user.', run: function (a) {
        K.paint(a, 'tb nt ei li ' + KT_ALL); ktTone(a); ktRows(a, 7, [1, 2, 3]);
        K.tone(a, 'e1 e2 e3 l1 l2 l3', 'amber'); K.tone(a, 'n0 n2 n3 n4', 'amber'); K.cls(a, 'n0', 'hot', true);
        ktNote(a, 'green', 'Answer: <b>MatchaBar</b>, because it contains Matcha, which UjiLeafCo supplies, which is in Kyoto.');
      }, wait: 4000 },
      { line: [22, 23], say: 'Two common models: <b>RDF</b> stores only triples, so extra detail becomes more triples. A <b>property graph</b> lets nodes and edges carry key–value data, such as 4 g on the contains edge.', run: function (a) {
        K.paint(a, 'tb nt ei li ' + KT_ALL); ktTone(a); ktRows(a, 7);
        a.text('tknowledgeg-kt-l1t', 'contains · 4 g'); K.tone(a, 'e1 l1', 'green');
        ktNote(a, 'blue', '<b>RDF</b> (queried with SPARQL) suits shared vocabularies and open data. <b>Property graphs</b> (queried with Cypher or GQL) suit app data with edge details.');
      }, wait: 4400 },
      { line: [0], say: 'Triples, shared identifiers, a schema and paths: that is a knowledge graph.', run: function (a) {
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
    return '<div class="hd">Pairs in the Osaka block</div><table class="tknowledgeg-tb"><tr><th>Pair</th><th class="r">Phone</th><th class="r">Name</th><th class="r">Score</th></tr>' +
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
    level: 'core', id: 'entity-resolution', title: 'Entity Resolution', pillar: 'Data quality', file: 'resolve.py',
    tag: 'Before facts can join up, records that describe the <b>same real thing</b> must become one node. Normalise, block, score pairs, merge, and keep the sources.',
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
      E.item('cap', 20, 14, 'Customer records from three systems', { cls: 'label' }) +
      ER_R.map(function (_, i) { return E.item('r' + i, 20, erY(i), erRec(i), { w: 420, h: 42, cls: 'tknowledgeg-rec gray' }); }).join('') +
      E.box('rule', 470, 14, 310, '<div class="hd">Match score</div><div class="field"><i>same phone digits</i><b>+0.6</b></div>' +
        '<div class="field"><i>same normalised name</i><b>+0.4</b></div><div class="field"><i>same surname and initial</i><b>+0.2</b></div>' +
        '<div class="field"><i>merge when</i><b>≥ 0.8</b></div>', { tone: 'purple' }) +
      E.box('tb', 470, 196, 310, erTable(), { tone: 'green' }) +
      ER_ENT.map(function (e, k) { return E.node('x' + k, 660, e[1], e[0], { tone: k === 0 ? 'green' : 'gray', cls: 'sq', sub: '' }); }).join('') +
      E.box('nt', 20, 306, 420, '<span id="tknowledgeg-er-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      E.moral('mo', 'Merge on evidence, not on names, and keep the sources so a merge can be undone'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6], say: 'Hanami Foods has five customer records from three systems. Before they become nodes, we must ask: how many <b>real people</b> are here?', run: function (a) {
        E.paint(a, 'cap ' + erRows); erKeys(a, false); erTone(a, false);
      }, wait: 3600 },
      { line: [7, 8, 9, 10], say: '<b>Normalise</b> first: reorder “Tanaka, Sora”, drop dots, lower-case names, keep only the digits of phone numbers. Now #1, #2 and #3 share one phone number.', run: function (a) {
        E.paint(a, 'cap ' + erRows); erKeys(a, true); erTone(a, false);
      }, wait: 4000 },
      { line: [11, 12, 13], say: 'Comparing every pair grows fast: 5 records give 10 pairs, a million give about 500 billion. <b>Blocking</b> only compares records that share a key, here the city.', run: function (a) {
        E.paint(a, 'cap nt ' + erRows); erKeys(a, true); erTone(a, true);
        erNote(a, 'blue', 'Osaka block: #1, #2, #3, #5 → <b>6 pairs</b>. Sapporo has only #4, so it needs no comparison.');
      }, wait: 4200 },
      { line: [14, 15, 16, 17, 18, 19], say: 'A <b>match score</b> adds up the evidence: a shared phone counts most, then the name. Pairs at <b>0.8 or more</b> are treated as the same person.', run: function (a) {
        E.paint(a, 'cap rule ' + erRows); erKeys(a, true); erTone(a, true);
      }, wait: 3800 },
      { line: [20, 21, 22], say: 'Score the six pairs. #1–#2 reach <b>1.0</b>; #1–#3 and #2–#3 reach <b>0.8</b> with phone plus initial. Mei Kato (#5) matches nobody.', run: function (a) {
        E.paint(a, 'cap rule tb ' + erRows); erKeys(a, true); erTone(a, true); erMark(a, true);
      }, wait: 4200 },
      { line: [23, 24], say: 'Linked records <b>merge</b> into one entity: C-101 stands for Sora Tanaka of Osaka, seen by the shop, the app and support. #4 and #5 become their own entities.', run: function (a) {
        E.paint(a, 'cap x0 x1 x2 ' + erRows + ' ' + erLinks); erKeys(a, true); erTone(a, false);
        E.tone(a, 'r0 r1 r2', 'green');
        a.text('tknowledgeg-er-x0s', '3 sources'); a.text('tknowledgeg-er-x1s', '1 source'); a.text('tknowledgeg-er-x2s', '1 source');
      }, wait: 4200 },
      { line: [5, 24], say: '#4 is also called Sora Tanaka, but lives in Sapporo with another phone. Even if compared, it would score only <b>0.4</b>. Same name is not the same person.', run: function (a) {
        E.paint(a, 'cap nt x0 x1 x2 ' + erRows + ' ' + erLinks); erKeys(a, true); erTone(a, false);
        E.tone(a, 'r0 r1 r2', 'green'); E.tone(a, 'r3 x1', 'amber');
        erNote(a, 'amber', '<b>Over-merging</b> (two people as one) leaks data and mixes histories. <b>Under-merging</b> (one person as two) splits it. Tune the threshold for the cost of each mistake.');
      }, wait: 4400 },
      { line: [23, 24], say: 'Keep <b>provenance</b>: C-101 still links to the three source records. If a merge proves wrong, you can split it again without reloading everything.', run: function (a) {
        E.paint(a, 'cap nt x0 x1 x2 ' + erRows + ' ' + erLinks); erKeys(a, true); erTone(a, false);
        E.tone(a, 'r0 r1 r2', 'green');
        erNote(a, 'green', 'A blocking key can also hide a match: a customer who moved city lands in another block. Real systems block on several keys (phone, email, postcode).');
      }, wait: 4200 },
      { line: [0], say: 'Clean entities first, then the edges between them can be trusted.', run: function (a) {
        E.paint(a, 'cap mo x0 x1 x2 ' + erRows + ' ' + erLinks); erKeys(a, true); erTone(a, false); E.tone(a, 'r0 r1 r2', 'green');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'graph-basics': {
      facts: [
        ['Node (vertex)', 'A thing: a person, product, account, place or document'],
        ['Edge (link)', 'A relationship between two nodes; directed or undirected, with or without a weight'],
        ['Degree', 'Number of edges at a node; in directed graphs split into in-degree and out-degree'],
        ['Adjacency list', 'Each node keeps its neighbours; memory grows with the number of edges'],
        ['Adjacency matrix', 'n × n grid of 0/1 (or weights); fast edge checks, but n² memory'],
        ['Density', 'Edges ÷ possible edges; most real graphs are far below 1%']
      ],
      pitfalls: [
        'Storing an undirected edge only once in an adjacency list, so lookups from the other end miss it.',
        'Building a dense matrix for a large sparse graph and running out of memory.',
        'Treating a directed relationship (follows, reports to, pays) as undirected and losing its meaning.'
      ],
      uses: [
        'Org charts, social networks and supply chains stored as graphs for “who is connected to whom” questions.',
        'Sparse adjacency matrices as the input of graph algorithms and graph neural networks.',
        'The handshake check (sum of degrees = 2 × edges) as a quick test after every data load.'
      ],
      interview: [
        { q: 'When would you choose an adjacency matrix over an adjacency list?', a: 'For small or dense graphs, or when you need constant-time “is there an edge between u and v?” checks. For large sparse graphs a list or sparse matrix uses far less memory.' },
        { q: 'A graph has 5 edges. What is the sum of all degrees, and why?', a: '10. Every undirected edge adds 1 to the degree of each of its two ends, so the sum is always twice the number of edges.' }
      ]
    },
    'kg-triples': {
      facts: [
        ['Triple', 'Subject – predicate – object: one fact, one labelled directed edge'],
        ['IRI', 'A global identifier (like a URL) used for nodes and predicates in RDF'],
        ['Ontology / schema', 'Classes, their hierarchy (subClassOf) and the allowed relationships'],
        ['Inference', 'Deriving new triples from rules, such as subclass membership'],
        ['RDF + SPARQL', 'W3C standards for triple data and its query language'],
        ['Property graph', 'Nodes and edges with labels and key–value properties; queried with Cypher or GQL']
      ],
      pitfalls: [
        'Using plain strings as identifiers, so “Matcha” and “matcha” become two nodes.',
        'Mixing stated and inferred facts with no marker, so nobody can tell where a fact came from.',
        'Designing a huge ontology up front instead of starting with the questions the graph must answer.'
      ],
      uses: [
        'Product and ingredient graphs that answer allergy and sourcing questions across suppliers.',
        'Enterprise knowledge graphs that link customers, contracts and systems from many databases.',
        'Search engines and assistants that show facts about an entity next to the results.'
      ],
      interview: [
        { q: 'What is the difference between RDF and a property graph?', a: 'RDF stores everything as triples with global IRIs and has standard schema and query languages (RDFS/OWL, SPARQL). A property graph lets nodes and edges carry key–value properties directly and is usually queried with Cypher or GQL. RDF suits data sharing; property graphs suit application data.' },
        { q: 'Why do multi-hop questions suit a graph?', a: 'Each hop is an edge to follow from the nodes you already have, so the work depends on the neighbourhood touched, not on joining whole tables. The path itself is also an explanation of the answer.' }
      ]
    },
    'entity-resolution': {
      facts: [
        ['Entity resolution', 'Deciding which records refer to the same real-world thing (also: record linkage, deduplication)'],
        ['Normalisation', 'Making values comparable: case, order, punctuation, phone digits, address format'],
        ['Blocking', 'Comparing only records that share a key, to avoid n(n−1)/2 comparisons'],
        ['Match score', 'Weighted evidence from several fields; a threshold turns it into match / no match'],
        ['Over- vs under-merge', 'Two entities as one vs one entity as two; each has its own cost'],
        ['Provenance', 'Links from the merged entity back to its source records']
      ],
      pitfalls: [
        'Merging on name alone, which joins different people who share a common name.',
        'Blocking on one key only, so records that differ in that key are never compared.',
        'Throwing away the source records after merging, so a wrong merge cannot be undone.'
      ],
      uses: [
        'A single customer view built from shop, app and support systems.',
        'Supplier and company graphs where one firm appears under many spellings.',
        'Cleaning entities before building a knowledge graph or training graph models on it.'
      ],
      interview: [
        { q: 'Why is blocking needed, and what is its risk?', a: 'All-pairs comparison grows with the square of the record count, so it is too slow for large data. Blocking cuts the pairs to those sharing a key, but true matches with different key values are missed, so several blocking keys are often used.' },
        { q: 'How would you choose the match threshold?', a: 'Label a sample of pairs, measure precision and recall at different thresholds, and pick the point that fits the cost of each error. Over-merging customer data can leak private data, so it often needs a stricter threshold and human review for borderline pairs.' }
      ]
    }
  });
})();
