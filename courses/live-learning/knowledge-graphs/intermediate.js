/* Graph ML & Knowledge Graphs track: Intermediate lessons (level 'mid'); CSS: intermediate.css + shared pieces in core.css.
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

  /* ======================= 4. Pattern queries ======================= */
  var GQ_N = [['Aiko', 'Person', 250, 70], ['Ben', 'Person', 250, 160], ['Chen', 'Person', 250, 250], ['Dana', 'Person', 250, 340],
    ['Atlas', 'Project', 430, 125], ['Beacon', 'Project', 430, 295], ['SQL', 'Skill', 80, 115], ['Python', 'Skill', 80, 285]];
  var GQ_W = [[0, 4], [1, 4], [2, 4], [2, 5], [3, 5]];            /* WORKS_ON person -> project */
  var GQ_K = [[0, 7], [1, 6], [2, 7], [3, 7]];                    /* KNOWS person -> skill */
  /* MATCH (Aiko)-[:WORKS_ON]->(pr)<-[:WORKS_ON]-(p), p <> Aiko, (p)-[:KNOWS]->(Python) */
  var GQ_R1 = [], GQ_R2 = [];
  GQ_W.forEach(function (w) {
    if (w[0] !== 0) return;
    GQ_W.forEach(function (v) {
      if (v[1] === w[1] && v[0] !== 0) {
        GQ_R1.push([v[0], w[1]]);
        if (GQ_K.some(function (k) { return k[0] === v[0] && k[1] === 7; })) GQ_R2.push([v[0], w[1]]);
      }
    });
  });
  if (GQ_R1.map(function (r) { return r.join('-'); }).join() !== '1-4,2-4' || GQ_R2.map(function (r) { return r.join('-'); }).join() !== '2-4') throw new Error('graph-queries: data');
  var Q = kit('tknowledgeg-gq-');
  var gqTone = function (n) { return n[1] === 'Person' ? 'blue' : n[1] === 'Project' ? 'green' : 'purple'; };
  var gqNodes = GQ_N.map(function (_, i) { return 'n' + i; }).join(' ');
  var gqW = GQ_W.map(function (w) { return 'w' + w[0] + w[1]; }).join(' ');
  var gqK = GQ_K.map(function (k) { return 'k' + k[0] + k[1]; }).join(' ');
  var GQ_Q = ['MATCH (q:Person {name: \'Aiko\'})', '  -[:WORKS_ON]->(pr:Project)', '  <-[:WORKS_ON]-(p:Person)', 'WHERE p <> q',
    'MATCH (p)-[:KNOWS]->', '  (:Skill {name: \'Python\'})', 'RETURN p.name, pr.name'];
  var gqLines = function (a, on) { GQ_Q.forEach(function (_, k) { if (on.indexOf(k) >= 0) a.add('tknowledgeg-gq-q' + k, 'on'); else a.rm('tknowledgeg-gq-q' + k, 'on'); }); };
  var gqReset = function (a) {
    GQ_N.forEach(function (n, i) { Q.tone(a, 'n' + i, gqTone(n)); });
    Q.cls(a, gqNodes, 'hot', false); Q.cls(a, gqNodes, 'dim', false);
    Q.tone(a, gqW, 'blue'); Q.tone(a, gqK, 'purple');
    a.rm('tknowledgeg-gq-t0 tknowledgeg-gq-t1', 'bad ok');
  };
  var gqNote = function (a, tone, html) { Q.tone(a, 'nt', tone); a.text('tknowledgeg-gq-ntt', html); };
  var GQ_BASE = 'lg ' + gqNodes + ' ' + gqW + ' ' + gqK;

  S.push({
    level: 'mid', id: 'graph-queries', title: 'Pattern Matching Queries', pillar: 'Querying', file: 'staff_query.py',
    tag: 'A graph query draws the <b>shape</b> you are looking for. The engine finds a starting node, then <b>walks edges</b> outwards and keeps only the matches.',
    code: [
      '# Orbit Labs staff graph · a Cypher-style pattern query',
      'QUERY = """',
      'MATCH (q:Person {name: \'Aiko\'})-[:WORKS_ON]->(pr:Project)',
      '      <-[:WORKS_ON]-(p:Person)',
      'WHERE p <> q',
      'MATCH (p)-[:KNOWS]->(:Skill {name: \'Python\'})',
      'RETURN p.name, pr.name"""',
      'works_on = {"Aiko": ["Atlas"], "Ben": ["Atlas"],',
      '            "Chen": ["Atlas", "Beacon"], "Dana": ["Beacon"]}',
      'knows = {"Aiko": ["Python"], "Ben": ["SQL"],',
      '         "Chen": ["Python"], "Dana": ["Python"]}',
      '# the same match by hand: anchor, expand, filter',
      'for pr in works_on["Aiko"]:                  # Aiko -> Atlas',
      '    for p, projects in works_on.items():',
      '        if pr in projects and p != "Aiko":   # Ben, Chen',
      '            if "Python" in knows[p]:         # second pattern',
      '                print(p, pr)                 # Chen Atlas'
    ].join('\n'),
    html: svg(
      GQ_W.map(function (w) { var A = GQ_N[w[0]], B = GQ_N[w[1]]; return Q.edge('w' + w[0] + w[1], A[2], A[3], B[2], B[3], { tone: 'blue', dir: true, rx: 40, ry: 24 }); }).join('') +
      GQ_K.map(function (k) { var A = GQ_N[k[0]], B = GQ_N[k[1]]; return Q.edge('k' + k[0] + k[1], A[2], A[3], B[2], B[3], { tone: 'purple', dir: true, rx: 40, ry: 24, cls: 'dash' }); }).join('')) +
      Q.item('lg', 20, 14, '<span class="tknowledgeg-tag blue">WORKS_ON</span> <span class="tknowledgeg-tag purple">KNOWS</span>', {}) +
      GQ_N.map(function (n, i) { return Q.node('n' + i, n[2], n[3], n[0], { sub: n[1], tone: gqTone(n), cls: n[1] === 'Person' ? '' : 'sq' }); }).join('') +
      Q.box('qb', 500, 14, 285, '<div class="hd">Query (Cypher style)</div><div class="tknowledgeg-pre tknowledgeg-ql">' +
        GQ_Q.map(function (l, k) { return '<span id="tknowledgeg-gq-q' + k + '">' + l.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</span>'; }).join('') + '</div>', { tone: 'amber' }) +
      Q.box('rs', 500, 232, 285, '<div class="hd">Result</div><table class="tknowledgeg-tb"><tr><th>p.name</th><th>pr.name</th></tr>' +
        '<tr id="tknowledgeg-gq-t0"><td>Ben</td><td>Atlas</td></tr><tr id="tknowledgeg-gq-t1"><td>Chen</td><td>Atlas</td></tr></table>', { tone: 'green' }) +
      Q.box('nt', 500, 330, 285, '<span id="tknowledgeg-gq-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      Q.moral('mo', 'Draw the pattern, anchor it, then let the engine walk the edges'),
    steps: [
      { line: [0, 7, 8, 9, 10], say: 'Orbit Labs stores staff as a <b>property graph</b>. Every node has a <b>label</b> (Person, Project, Skill) and properties such as a name.', run: function (a) {
        Q.paint(a, 'lg ' + gqNodes); gqReset(a);
      }, wait: 3400 },
      { line: [7, 8, 9, 10], say: 'Relationships are typed too: <b>WORKS_ON</b> links a person to a project, <b>KNOWS</b> links a person to a skill.', run: function (a) {
        Q.paint(a, GQ_BASE); gqReset(a);
      }, wait: 3200 },
      { line: [1, 2, 3, 4, 5, 6], say: 'The question: “Who works on a project with Aiko and knows Python?” In Cypher you write the <b>shape</b>: round brackets are nodes, arrows are relationships.', run: function (a) {
        Q.paint(a, GQ_BASE + ' qb'); gqReset(a); gqLines(a, []);
      }, wait: 4000 },
      { line: [2, 12], say: 'The engine starts from the most selective part: the one node named Aiko, found through an <b>index</b>. This is the <b>anchor</b>.', run: function (a) {
        Q.paint(a, GQ_BASE + ' qb'); gqReset(a); gqLines(a, [0]);
        Q.tone(a, 'n0', 'amber'); Q.cls(a, 'n0', 'hot', true);
      }, wait: 3600 },
      { line: [2, 12], say: 'Expand along Aiko’s outgoing <b>WORKS_ON</b> edge: it reaches the project Atlas. Only Aiko’s own edges are read, not the whole graph.', run: function (a) {
        Q.paint(a, GQ_BASE + ' qb'); gqReset(a); gqLines(a, [0, 1]);
        Q.tone(a, 'n0 n4 w04', 'amber'); Q.cls(a, 'n0', 'hot', true);
      }, wait: 3600 },
      { line: [3, 4, 13, 14], say: 'Walk <b>back</b> along the other WORKS_ON edges into Atlas: Aiko, Ben and Chen. <b>WHERE p &lt;&gt; q</b> drops Aiko herself.', run: function (a) {
        Q.paint(a, GQ_BASE + ' qb'); gqReset(a); gqLines(a, [0, 1, 2, 3]);
        Q.tone(a, 'n0 n4 w04 w14 w24 n1 n2', 'amber'); Q.cls(a, 'n1 n2', 'hot', true);
      }, wait: 3800 },
      { line: [6], say: 'Without the skill filter, the result has two rows: <b>Ben</b> and <b>Chen</b>, both on Atlas.', run: function (a) {
        Q.paint(a, GQ_BASE + ' qb rs'); gqReset(a); gqLines(a, [0, 1, 2, 3, 6]);
        Q.tone(a, 'n0 n4 w04 w14 w24 n1 n2', 'amber');
      }, wait: 3200 },
      { line: [5, 15, 16], say: 'The second pattern checks <b>KNOWS → Python</b> for each row. Ben knows SQL, so he drops out; <b>Chen</b> stays. Dana knows Python but is not on Atlas, so she was never even visited.', run: function (a) {
        Q.paint(a, GQ_BASE + ' qb rs'); gqReset(a); gqLines(a, [4, 5]);
        Q.tone(a, 'n0 n4 w04 w24 n2 k27 n7', 'amber'); Q.cls(a, 'n2', 'hot', true); Q.cls(a, 'n1', 'dim', true);
        a.add('tknowledgeg-gq-t0', 'bad'); a.add('tknowledgeg-gq-t1', 'ok');
      }, wait: 4400 },
      { line: [0], say: 'In SQL this needs a join table and three joins. In a graph the work grows with the edges touched, not with the size of the tables.', run: function (a) {
        Q.paint(a, GQ_BASE + ' qb rs nt mo'); gqReset(a); gqLines(a, []);
        Q.tone(a, 'n0 n4 w04 w24 n2 k27 n7', 'amber');
        a.add('tknowledgeg-gq-t0', 'bad'); a.add('tknowledgeg-gq-t1', 'ok');
        gqNote(a, 'blue', 'Cypher, openCypher and the ISO standard <b>GQL</b> share this ASCII-art style. RDF stores use SPARQL.');
      }, wait: 4000 }
    ]
  });

  /* ======================= 5. Traversal and shortest paths ======================= */
  var SP_N = [['Depot', 60, 215], ['Kita', 200, 105], ['Minami', 200, 325], ['Port', 350, 55], ['Higashi', 360, 215], ['Airport', 490, 140]];
  var SP_E = [[0, 1, 4], [0, 2, 2], [2, 1, 1], [1, 3, 5], [1, 4, 3], [2, 4, 7], [4, 5, 2], [3, 5, 6]];
  var spAdj = SP_N.map(function () { return []; });
  SP_E.forEach(function (e) { spAdj[e[0]].push([e[1], e[2]]); spAdj[e[1]].push([e[0], e[2]]); });
  var SP_HOPS = (function () {
    var h = [0, -1, -1, -1, -1, -1], q = [0];
    while (q.length) { var u = q.shift(); spAdj[u].forEach(function (v) { if (h[v[0]] < 0) { h[v[0]] = h[u] + 1; q.push(v[0]); } }); }
    return h;
  })();
  var SP_DIST = (function () {
    var d = [0, 1e9, 1e9, 1e9, 1e9, 1e9], done = [];
    for (var it = 0; it < SP_N.length; it++) {
      var u = -1;
      d.forEach(function (x, i) { if (done.indexOf(i) < 0 && (u < 0 || x < d[u])) u = i; });
      done.push(u);
      spAdj[u].forEach(function (v) { if (d[u] + v[1] < d[v[0]]) d[v[0]] = d[u] + v[1]; });
    }
    return d;
  })();
  if (SP_HOPS.join() !== '0,1,1,2,2,3' || SP_DIST.join() !== '0,3,2,8,6,8') throw new Error('shortest-paths: data');
  var P = kit('tknowledgeg-sp-');
  var spEid = function (e) { return 'e' + e[0] + e[1]; };
  var spNodes = SP_N.map(function (_, i) { return 'n' + i; }).join(' ');
  var spAllE = SP_E.map(spEid).join(' ');
  var spEdges = SP_E.map(function (e) { return spEid(e) + ' m' + e[0] + e[1]; }).join(' ');
  var SP_BASE = 'cap tb ' + spNodes + ' ' + spEdges;
  var spTable = function () {
    return '<div class="hd">From Depot</div><table class="tknowledgeg-tb"><tr><th>Station</th><th class="r">Hops</th><th class="r">Minutes</th></tr>' +
      SP_N.map(function (n, i) { return '<tr id="tknowledgeg-sp-r' + i + '"><td>' + n[0] + '</td><td class="r" id="tknowledgeg-sp-h' + i + '">–</td><td class="r" id="tknowledgeg-sp-d' + i + '">–</td></tr>'; }).join('') + '</table>';
  };
  /* lvl: hop counts shown up to this ring (-1 none); dist: minutes shown (null = –); badge 'h' | 'd' | ''; done: settled rows */
  var spState = function (a, lvl, dist, badge, done) {
    SP_N.forEach(function (_, i) {
      var h = lvl >= 0 && SP_HOPS[i] <= lvl ? String(SP_HOPS[i]) : '–';
      var d = dist && dist[i] != null ? String(dist[i]) : '–';
      a.text('tknowledgeg-sp-h' + i, h); a.text('tknowledgeg-sp-d' + i, d);
      P.val(a, 'n' + i, badge === 'h' ? (h === '–' ? '' : h) : badge === 'd' ? (d === '–' ? '' : d) : '');
      a.rm('tknowledgeg-sp-r' + i, 'ok on');
      if (done && done.indexOf(i) >= 0) a.add('tknowledgeg-sp-r' + i, 'ok');
    });
    P.tone(a, spNodes, 'blue'); P.cls(a, spNodes, 'hot', false);
    P.tone(a, spAllE, 'gray');
  };
  var spNote = function (a, tone, html) { P.tone(a, 'nt', tone); a.text('tknowledgeg-sp-ntt', html); };

  S.push({
    level: 'mid', id: 'shortest-paths', title: 'Traversal and Shortest Paths', pillar: 'Traversal', file: 'routes.py',
    tag: '<b>Breadth-first search</b> finds the fewest hops. When edges have costs, <b>Dijkstra</b> finds the cheapest path, and the two answers can differ.',
    code: [
      '# Minato rail · minutes between stations (fictional)',
      'G = {"Depot": {"Kita": 4, "Minami": 2},',
      '     "Kita": {"Depot": 4, "Minami": 1, "Port": 5, "Higashi": 3},',
      '     "Minami": {"Depot": 2, "Kita": 1, "Higashi": 7},',
      '     "Port": {"Kita": 5, "Airport": 6},',
      '     "Higashi": {"Kita": 3, "Minami": 7, "Airport": 2},',
      '     "Airport": {"Port": 6, "Higashi": 2}}',
      'from collections import deque',
      'def bfs(start):              # fewest hops',
      '    hops, q = {start: 0}, deque([start])',
      '    while q:',
      '        u = q.popleft()',
      '        for v in G[u]:',
      '            if v not in hops: hops[v] = hops[u] + 1; q.append(v)',
      '    return hops               # Airport: 3',
      'import heapq',
      'def dijkstra(start):         # fewest minutes',
      '    dist, pq = {start: 0}, [(0, start)]',
      '    while pq:',
      '        d, u = heapq.heappop(pq)',
      '        if d > dist[u]: continue',
      '        for v, w in G[u].items():',
      '            if d + w < dist.get(v, 1e9):',
      '                dist[v] = d + w; heapq.heappush(pq, (d + w, v))',
      '    return dist               # Airport: 8'
    ].join('\n'),
    html: svg(SP_E.map(function (e) { var A = SP_N[e[0]], B = SP_N[e[1]]; return P.edge(spEid(e), A[1], A[2], B[1], B[2], { tone: 'gray' }); }).join('')) +
      P.item('cap', 20, 14, 'Minato rail · <b>minutes</b> per link', { cls: 'label' }) +
      SP_E.map(function (e) { var A = SP_N[e[0]], B = SP_N[e[1]]; return P.lab('m' + e[0] + e[1], (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, String(e[2])); }).join('') +
      SP_N.map(function (n, i) { return P.node('n' + i, n[1], n[2], n[0], { tone: 'blue' }); }).join('') +
      P.box('tb', 560, 14, 225, spTable(), { tone: 'blue' }) +
      P.box('nt', 560, 250, 225, '<span id="tknowledgeg-sp-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      P.moral('mo', 'Count hops with BFS; add up costs with Dijkstra'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6], say: 'A small rail network. Each edge carries the <b>minutes</b> between two stations. Question: how do we get from Depot to Airport?', run: function (a) {
        P.paint(a, SP_BASE); spState(a, -1, null, '');
      }, wait: 3400 },
      { line: [7, 8, 9], say: '<b>Breadth-first search</b> explores in rings. It starts with Depot at 0 hops and keeps a <b>queue</b> of stations to visit.', run: function (a) {
        P.paint(a, SP_BASE); spState(a, 0, null, 'h'); P.tone(a, 'n0', 'amber');
      }, wait: 3200 },
      { line: [10, 11, 12, 13], say: 'Ring 1: Depot’s neighbours, Kita and Minami, are 1 hop away. Each station is marked the <b>first</b> time it is reached, never again.', run: function (a) {
        P.paint(a, SP_BASE); spState(a, 1, null, 'h'); P.tone(a, 'n1 n2 e01 e02', 'amber');
      }, wait: 3600 },
      { line: [10, 11, 12, 13], say: 'Ring 2: from Kita and Minami we reach Port and Higashi, at 2 hops.', run: function (a) {
        P.paint(a, SP_BASE); spState(a, 2, null, 'h'); P.tone(a, 'n3 n4 e13 e14 e24', 'amber');
      }, wait: 3200 },
      { line: [14], say: 'Ring 3 reaches Airport: <b>3 hops</b>, for example Depot → Kita → Higashi → Airport. That route takes 4 + 3 + 2 = <b>9 minutes</b>.', run: function (a) {
        P.paint(a, SP_BASE + ' nt'); spState(a, 3, null, 'h'); P.tone(a, 'n0 n1 n4 n5 e01 e14 e45', 'amber');
        spNote(a, 'amber', 'BFS is right when every edge counts the same: degrees of separation, hops in a network, levels in a tree.');
      }, wait: 3800 },
      { line: [15, 16, 17], say: 'But edges have different minutes. <b>Dijkstra</b> always settles the closest unsettled station. From Depot: Minami is 2, Kita 4 for now.', run: function (a) {
        P.paint(a, SP_BASE); spState(a, 3, [0, 4, 2, null, null, null], 'd', [0]); P.tone(a, 'n0', 'green'); P.tone(a, 'e01 e02', 'amber');
      }, wait: 3800 },
      { line: [18, 19, 20, 21, 22, 23], say: 'Settle Minami (2). Going on to Kita costs 2 + 1 = <b>3</b>, better than 4, so Kita’s value drops. This update is called <b>relaxing</b> an edge.', run: function (a) {
        P.paint(a, SP_BASE); spState(a, 3, [0, 3, 2, null, 9, null], 'd', [0, 2]); P.tone(a, 'n0 n2', 'green'); P.tone(a, 'e21 e24', 'amber');
        a.add('tknowledgeg-sp-r1', 'on'); a.flash('tknowledgeg-sp-d1');
      }, wait: 4000 },
      { line: [18, 19, 20, 21, 22, 23, 24], say: 'Settle Kita (3): Higashi drops to 6, Port becomes 8. Settle Higashi (6): Airport becomes <b>8</b>. Port’s route (8 + 6) cannot beat it.', run: function (a) {
        P.paint(a, SP_BASE); spState(a, 3, SP_DIST, 'd', [0, 1, 2, 3, 4, 5]); P.tone(a, spNodes, 'green'); P.tone(a, 'e14 e13 e45', 'amber');
      }, wait: 4000 },
      { line: [24], say: 'Cheapest route: Depot → Minami → Kita → Higashi → Airport, <b>8 minutes</b> in 4 hops. The 3-hop route took 9. Fewest hops is not always fastest.', run: function (a) {
        P.paint(a, SP_BASE + ' nt mo'); spState(a, 3, SP_DIST, 'd', [0, 1, 2, 3, 4, 5]);
        P.tone(a, 'n0 n2 n1 n4 n5 e02 e21 e14 e45', 'green');
        spNote(a, 'green', 'Dijkstra needs <b>non-negative</b> costs. With negative costs use Bellman–Ford; with a good distance estimate, A* searches fewer nodes.');
      }, wait: 4200 }
    ]
  });

  /* ======================= 6. Centrality and PageRank ======================= */
  var PR_N = [['Home', 100, 130], ['Docs', 340, 130], ['API', 340, 320], ['Blog', 100, 320], ['FAQ', 255, 50]];
  var PR_L = [[0, 1], [0, 3], [1, 2], [3, 1], [2, 0], [4, 1], [4, 0]];
  var PR_D = 0.85;
  var prOut = PR_N.map(function (_, i) { return PR_L.filter(function (l) { return l[0] === i; }).length; });
  var PR_IN = PR_N.map(function (_, i) { return PR_L.filter(function (l) { return l[1] === i; }).length; });
  var prIter = function (pr) {
    var nx = PR_N.map(function () { return (1 - PR_D) / PR_N.length; });
    PR_L.forEach(function (l) { nx[l[1]] += PR_D * pr[l[0]] / prOut[l[0]]; });
    return nx;
  };
  var PR_0 = PR_N.map(function () { return 1 / PR_N.length; });
  var PR_1 = prIter(PR_0), PR_C = PR_0;
  for (var pk = 0; pk < 100; pk++) PR_C = prIter(PR_C);
  var f2 = function (v) { return v.toFixed(2); }, f3 = function (v) { return v.toFixed(3); };
  if (PR_IN.join() !== '2,3,1,1,0' || PR_1.map(f3).join() !== '0.285,0.370,0.200,0.115,0.030' || PR_C.map(f2).join() !== '0.27,0.28,0.27,0.15,0.03' ||
    Math.abs(PR_C.reduce(function (s, v) { return s + v; }, 0) - 1) > 1e-9) throw new Error('pagerank: data');
  var R = kit('tknowledgeg-pr-');
  var prNodes = PR_N.map(function (_, i) { return 'n' + i; }).join(' ');
  var prLinks = PR_L.map(function (l) { return 'l' + l[0] + l[1]; }).join(' ');
  var PR_BASE = 'cap ' + prNodes + ' ' + prLinks;
  var prBars = function () {
    return '<div class="hd" id="tknowledgeg-pr-bh">Score</div>' + PR_N.map(function (n, i) {
      return '<div class="tknowledgeg-br"><b>' + n[0] + '</b><span class="t"><i id="tknowledgeg-pr-b' + i + '"></i></span><em id="tknowledgeg-pr-v' + i + '">–</em></div>';
    }).join('');
  };
  /* vals: bar values (scale 0..0.4); kind 'in' shows whole numbers and node badges */
  var prShow = function (a, vals, head, kind) {
    var fm = kind === 'r1' ? f3 : f2;
    a.text('tknowledgeg-pr-bh', head);
    PR_N.forEach(function (_, i) {
      var v = vals ? (kind === 'in' ? PR_IN[i] / 10 : vals[i]) : 0;
      a.css('tknowledgeg-pr-b' + i, 'width', (100 * v / 0.4).toFixed(1) + '%');
      a.text('tknowledgeg-pr-v' + i, vals ? (kind === 'in' ? String(PR_IN[i]) : fm(vals[i])) : '–');
      R.val(a, 'n' + i, kind === 'in' ? String(PR_IN[i]) : vals ? fm(vals[i]) : '');
    });
    R.tone(a, prNodes, 'blue'); R.cls(a, prNodes, 'hot', false); R.tone(a, prLinks, 'gray');
  };
  var prNote = function (a, tone, html) { R.tone(a, 'nt', tone); a.text('tknowledgeg-pr-ntt', html); };

  S.push({
    level: 'mid', id: 'pagerank', title: 'Centrality and PageRank', pillar: 'Centrality', file: 'pagerank.py',
    tag: 'Which node matters most? Counting links is a start. <b>PageRank</b> also asks <b>who</b> links to you: a link from an important node is worth more.',
    code: [
      '# Orbit wiki · which page matters most?',
      'links = {"Home": ["Docs", "Blog"], "Docs": ["API"],',
      '         "API": ["Home"], "Blog": ["Docs"],',
      '         "FAQ": ["Docs", "Home"]}',
      'N, d = len(links), 0.85',
      'pr = {p: 1 / N for p in links}             # 0.20 each',
      'for _ in range(50):',
      '    new = {p: (1 - d) / N for p in links}   # 0.03 random jump',
      '    for p, outs in links.items():',
      '        for q in outs:',
      '            new[q] += d * pr[p] / len(outs) # share along links',
      '    pr = new',
      'for p in sorted(pr, key=pr.get, reverse=True):',
      '    print(p, round(pr[p], 2))',
      '# Docs 0.28, Home 0.27, API 0.27, Blog 0.15, FAQ 0.03'
    ].join('\n'),
    html: svg(PR_L.map(function (l) { var A = PR_N[l[0]], B = PR_N[l[1]]; return R.edge('l' + l[0] + l[1], A[1], A[2], B[1], B[2], { tone: 'gray', dir: true, rx: 36, ry: 22 }); }).join('')) +
      R.item('cap', 20, 14, 'Orbit wiki · <b>links</b> between pages', { cls: 'label' }) +
      PR_N.map(function (n, i) { return R.node('n' + i, n[1], n[2], n[0], { tone: 'blue', cls: 'sq' }); }).join('') +
      R.box('br', 500, 14, 285, prBars(), { tone: 'blue' }) +
      R.box('nt', 500, 212, 285, '<span id="tknowledgeg-pr-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      R.moral('mo', 'Importance flows along links: who links to you matters as much as how many'),
    steps: [
      { line: [0, 1, 2, 3], say: 'Five pages of a company wiki and the links between them. Links are <b>directed</b>: Home links to Docs, but Docs does not link back.', run: function (a) {
        R.paint(a, PR_BASE); prShow(a, null, 'Score', '');
      }, wait: 3400 },
      { line: [1, 2, 3], say: 'First idea: count incoming links, the <b>in-degree</b>. Docs has 3, Home 2, API and Blog 1 each, FAQ none.', run: function (a) {
        R.paint(a, PR_BASE + ' br'); prShow(a, PR_IN, 'In-degree', 'in');
        R.tone(a, 'n1', 'amber');
      }, wait: 3600 },
      { line: [4, 5], say: '<b>PageRank</b> imagines a reader who clicks links at random. Where does the reader spend time? Start by giving every page an equal share: <b>0.20</b>.', run: function (a) {
        R.paint(a, PR_BASE + ' br'); prShow(a, PR_0, 'PageRank · start', '');
      }, wait: 3800 },
      { line: [8, 9, 10], say: 'Each page <b>splits</b> its score evenly over its outgoing links. Home sends half to Docs and half to Blog; Docs has one link, so API gets all of it.', run: function (a) {
        R.paint(a, PR_BASE + ' br'); prShow(a, PR_0, 'PageRank · start', '');
        R.tone(a, 'l01 l03 l12', 'amber');
        a.send('tknowledgeg-pr-n0', 'tknowledgeg-pr-n1', '½'); a.send('tknowledgeg-pr-n0', 'tknowledgeg-pr-n3', '½'); a.send('tknowledgeg-pr-n1', 'tknowledgeg-pr-n2', '1');
      }, wait: 3800 },
      { line: [4, 7], say: 'The reader sometimes jumps to any page instead. With damping <b>d = 0.85</b>, 85% of each share follows links, and every page gets (1 − 0.85) ÷ 5 = <b>0.03</b> from the jumps.', run: function (a) {
        R.paint(a, PR_BASE + ' br nt'); prShow(a, PR_0, 'PageRank · start', '');
        prNote(a, 'purple', 'The random jump keeps the reader from getting stuck in a loop or at a page with no way out, and gives one stable answer.');
      }, wait: 4200 },
      { line: [6, 7, 8, 9, 10, 11], say: 'After one round: Docs <b>0.370</b>, Home 0.285, API 0.200, Blog 0.115, FAQ 0.030. The scores still add up to 1.', run: function (a) {
        R.paint(a, PR_BASE + ' br'); prShow(a, PR_1, 'PageRank · round 1', 'r1');
      }, wait: 3600 },
      { line: [6, 12, 13, 14], say: 'Repeat until nothing changes. Final scores: Docs <b>0.28</b>, Home 0.27, API 0.27, Blog 0.15, FAQ 0.03.', run: function (a) {
        R.paint(a, PR_BASE + ' br'); prShow(a, PR_C, 'PageRank · stable', '');
        R.tone(a, 'n1', 'amber');
      }, wait: 3600 },
      { line: [14], say: 'API and Blog both have <b>one</b> incoming link, yet API scores 0.27 and Blog 0.15. API’s link comes from Docs, which gives it everything; Blog’s comes from Home, which splits two ways.', run: function (a) {
        R.paint(a, PR_BASE + ' br nt'); prShow(a, PR_C, 'PageRank · stable', '');
        R.tone(a, 'n2 l12', 'green'); R.tone(a, 'n3 l03', 'amber');
        prNote(a, 'green', 'Other centralities answer other questions: <b>betweenness</b> finds bridges on many shortest paths, <b>closeness</b> finds nodes near everyone.');
      }, wait: 4600 },
      { line: [0], say: 'Centrality ranks entities in a knowledge graph, spots influential accounts and finds key suppliers.', run: function (a) {
        R.paint(a, PR_BASE + ' br mo'); prShow(a, PR_C, 'PageRank · stable', '');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'graph-queries': {
      facts: [
        ['Pattern', 'The shape to find, written as nodes in ( ) and relationships as -[ ]->'],
        ['Label / type', 'Node labels (Person) and relationship types (WORKS_ON) narrow the search'],
        ['Anchor', 'The selective starting node, usually found through an index on a property'],
        ['Expand', 'Follow edges from the current nodes; cost grows with the edges touched'],
        ['Cypher / GQL', 'Property-graph query languages; GQL is the ISO standard (ISO/IEC 39075)'],
        ['SPARQL', 'The W3C query language for RDF triples']
      ],
      pitfalls: [
        'Starting a pattern with no selective anchor, so the engine scans every node.',
        'Variable-length paths with no upper bound (-[*]-) that explode through hub nodes.',
        'Forgetting a filter such as p <> q, so a person matches as their own colleague.'
      ],
      uses: [
        'Finding colleagues, experts or reviewers by shared projects and skills.',
        'Impact questions: which services or customers depend on this component?',
        'Recommendation patterns such as “people who bought X also bought Y”.'
      ],
      interview: [
        { q: 'Why can a graph database answer multi-hop questions faster than a relational join?', a: 'It stores each node’s relationships next to it, so a hop reads only that node’s edges. A relational join looks up keys in indexes for every hop, and its cost grows with table size; the graph’s cost grows with the neighbourhood touched.' },
        { q: 'How would you speed up a slow pattern query?', a: 'Check the plan: make sure it starts from an indexed, selective anchor, add relationship types and labels, bound path lengths, and watch for hub nodes with huge degree that multiply the work.' }
      ]
    },
    'shortest-paths': {
      facts: [
        ['BFS', 'Explores ring by ring with a queue; fewest hops in an unweighted graph; O(V + E)'],
        ['DFS', 'Goes deep first with a stack; good for reachability and cycles, not shortest paths'],
        ['Dijkstra', 'Cheapest paths with non-negative weights, using a priority queue'],
        ['Relaxing', 'Lowering a node’s best-known cost when a cheaper route appears'],
        ['Bellman–Ford', 'Handles negative weights and detects negative cycles; slower'],
        ['A*', 'Dijkstra plus a distance estimate that guides the search to the goal']
      ],
      pitfalls: [
        'Using BFS on a weighted graph and returning the fewest hops instead of the cheapest route.',
        'Running Dijkstra with negative edge weights, which can give wrong answers.',
        'Not marking visited nodes in BFS, so cycles make it loop forever.'
      ],
      uses: [
        'Route planning in transport and delivery networks.',
        'Degrees of separation in social and corporate ownership graphs.',
        'Finding how two entities in a knowledge graph are connected, to explain an answer.'
      ],
      interview: [
        { q: 'When do BFS and Dijkstra give different answers?', a: 'When edges have different weights. BFS minimises the number of edges; Dijkstra minimises the sum of weights. In the lesson BFS found a 3-hop route of 9 minutes and Dijkstra a 4-hop route of 8.' },
        { q: 'Why does Dijkstra need non-negative weights?', a: 'It settles the closest node for good and never revisits it. A negative edge found later could make a settled node cheaper, which the algorithm would miss.' }
      ]
    },
    'pagerank': {
      facts: [
        ['Degree centrality', 'Number of links; in-degree for incoming links'],
        ['PageRank', 'Share of time a random reader spends on a node, following links with damping'],
        ['Damping factor', 'Chance of following a link (often 0.85); the rest is a random jump'],
        ['Power iteration', 'Repeat the update until scores stop changing'],
        ['Betweenness', 'How often a node lies on shortest paths between others: bridges and brokers'],
        ['Closeness', 'How near a node is to all others on average']
      ],
      pitfalls: [
        'Treating in-degree as importance and ignoring who the links come from.',
        'Forgetting pages with no outgoing links, whose score leaks away unless it is spread over all pages.',
        'Comparing PageRank scores across graphs of different sizes, where the scale differs.'
      ],
      uses: [
        'Ranking entities and documents in search and in knowledge graphs.',
        'Finding influential accounts, key suppliers or critical services.',
        'Fraud work, where scores spread from known bad accounts to their neighbours (personalised PageRank).'
      ],
      interview: [
        { q: 'Two nodes have the same in-degree but different PageRank. How?', a: 'PageRank weights each incoming link by the score of the linking node divided by its number of outgoing links. A link from an important node that links to few others passes on much more.' },
        { q: 'What does the damping factor do?', a: 'With probability d the reader follows a link, otherwise jumps to a random node. The jump stops scores from piling up in loops or dead ends and makes the iteration converge to one answer.' }
      ]
    }
  });
})();
