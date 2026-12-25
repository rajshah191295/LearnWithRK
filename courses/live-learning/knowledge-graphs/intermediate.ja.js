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
    level: 'mid', id: 'graph-queries', title: 'パターンマッチングのクエリ', pillar: 'クエリ', file: 'staff_query.py',
    tag: 'グラフのクエリは探したい<b>形</b>を描きます。エンジンは出発点のノードを見つけ、そこから<b>エッジをたどって</b>外へ広がり、一致するものだけを残します。',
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
      Q.box('qb', 500, 14, 285, '<div class="hd">クエリ（Cypher 風）</div><div class="tknowledgeg-pre tknowledgeg-ql">' +
        GQ_Q.map(function (l, k) { return '<span id="tknowledgeg-gq-q' + k + '">' + l.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</span>'; }).join('') + '</div>', { tone: 'amber' }) +
      Q.box('rs', 500, 232, 285, '<div class="hd">結果</div><table class="tknowledgeg-tb"><tr><th>p.name</th><th>pr.name</th></tr>' +
        '<tr id="tknowledgeg-gq-t0"><td>Ben</td><td>Atlas</td></tr><tr id="tknowledgeg-gq-t1"><td>Chen</td><td>Atlas</td></tr></table>', { tone: 'green' }) +
      Q.box('nt', 500, 330, 285, '<span id="tknowledgeg-gq-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      Q.moral('mo', 'パターンを描き、起点を決め、エッジをたどるのはエンジンに任せる'),
    steps: [
      { line: [0, 7, 8, 9, 10], say: 'Orbit Labs は社員を<b>プロパティグラフ</b>で保存しています。各ノードには<b>ラベル</b>（Person、Project、Skill）と、名前などのプロパティがあります。', run: function (a) {
        Q.paint(a, 'lg ' + gqNodes); gqReset(a);
      }, wait: 3400 },
      { line: [7, 8, 9, 10], say: '関係にも型があります。<b>WORKS_ON</b> は人とプロジェクトを、<b>KNOWS</b> は人とスキルを結びます。', run: function (a) {
        Q.paint(a, GQ_BASE); gqReset(a);
      }, wait: 3200 },
      { line: [1, 2, 3, 4, 5, 6], say: '質問: 「Aiko と同じプロジェクトで働き、Python を知っているのは誰?」Cypher では<b>形</b>を書きます。丸かっこがノード、矢印が関係です。', run: function (a) {
        Q.paint(a, GQ_BASE + ' qb'); gqReset(a); gqLines(a, []);
      }, wait: 4000 },
      { line: [2, 12], say: 'エンジンは最も絞り込める部分から始めます。<b>インデックス</b>で見つかる、Aiko という名前のノード1つです。これが<b>起点（アンカー）</b>です。', run: function (a) {
        Q.paint(a, GQ_BASE + ' qb'); gqReset(a); gqLines(a, [0]);
        Q.tone(a, 'n0', 'amber'); Q.cls(a, 'n0', 'hot', true);
      }, wait: 3600 },
      { line: [2, 12], say: 'Aiko から出る <b>WORKS_ON</b> エッジに沿って広げると、プロジェクト Atlas に着きます。読むのは Aiko 自身のエッジだけで、グラフ全体ではありません。', run: function (a) {
        Q.paint(a, GQ_BASE + ' qb'); gqReset(a); gqLines(a, [0, 1]);
        Q.tone(a, 'n0 n4 w04', 'amber'); Q.cls(a, 'n0', 'hot', true);
      }, wait: 3600 },
      { line: [3, 4, 13, 14], say: 'Atlas に入るほかの WORKS_ON エッジを<b>逆に</b>たどると、Aiko、Ben、Chen です。<b>WHERE p &lt;&gt; q</b> が Aiko 本人を除きます。', run: function (a) {
        Q.paint(a, GQ_BASE + ' qb'); gqReset(a); gqLines(a, [0, 1, 2, 3]);
        Q.tone(a, 'n0 n4 w04 w14 w24 n1 n2', 'amber'); Q.cls(a, 'n1 n2', 'hot', true);
      }, wait: 3800 },
      { line: [6], say: 'スキルの条件がなければ、結果は2行です。どちらも Atlas の <b>Ben</b> と <b>Chen</b> です。', run: function (a) {
        Q.paint(a, GQ_BASE + ' qb rs'); gqReset(a); gqLines(a, [0, 1, 2, 3, 6]);
        Q.tone(a, 'n0 n4 w04 w14 w24 n1 n2', 'amber');
      }, wait: 3200 },
      { line: [5, 15, 16], say: '2つ目のパターンが各行の <b>KNOWS → Python</b> を確認します。Ben は SQL なので外れ、<b>Chen</b> が残ります。Dana は Python を知っていますが Atlas にいないので、一度も訪れられていません。', run: function (a) {
        Q.paint(a, GQ_BASE + ' qb rs'); gqReset(a); gqLines(a, [4, 5]);
        Q.tone(a, 'n0 n4 w04 w24 n2 k27 n7', 'amber'); Q.cls(a, 'n2', 'hot', true); Q.cls(a, 'n1', 'dim', true);
        a.add('tknowledgeg-gq-t0', 'bad'); a.add('tknowledgeg-gq-t1', 'ok');
      }, wait: 4400 },
      { line: [0], say: 'SQL では結合テーブルと3回の結合が必要です。グラフでは作業量は表の大きさではなく、触れたエッジの数で増えます。', run: function (a) {
        Q.paint(a, GQ_BASE + ' qb rs nt mo'); gqReset(a); gqLines(a, []);
        Q.tone(a, 'n0 n4 w04 w24 n2 k27 n7', 'amber');
        a.add('tknowledgeg-gq-t0', 'bad'); a.add('tknowledgeg-gq-t1', 'ok');
        gqNote(a, 'blue', 'Cypher、openCypher、ISO 標準の <b>GQL</b> は、このアスキーアート風の書き方を共有しています。RDF ストアは SPARQL を使います。');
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
    return '<div class="hd">Depot から</div><table class="tknowledgeg-tb"><tr><th>駅</th><th class="r">ホップ</th><th class="r">分</th></tr>' +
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
    level: 'mid', id: 'shortest-paths', title: '探索と最短経路', pillar: '探索', file: 'routes.py',
    tag: '<b>幅優先探索</b>は最少ホップを見つけます。エッジにコストがあるときは <b>Dijkstra</b> が最も安い経路を見つけ、2つの答えは異なることがあります。',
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
      P.item('cap', 20, 14, 'Minato 鉄道 · 区間ごとの<b>所要分</b>', { cls: 'label' }) +
      SP_E.map(function (e) { var A = SP_N[e[0]], B = SP_N[e[1]]; return P.lab('m' + e[0] + e[1], (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, String(e[2])); }).join('') +
      SP_N.map(function (n, i) { return P.node('n' + i, n[1], n[2], n[0], { tone: 'blue' }); }).join('') +
      P.box('tb', 560, 14, 225, spTable(), { tone: 'blue' }) +
      P.box('nt', 560, 250, 225, '<span id="tknowledgeg-sp-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      P.moral('mo', 'ホップは BFS で数え、コストは Dijkstra で足し合わせる'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6], say: '小さな鉄道網です。各エッジには2駅間の<b>所要分</b>があります。質問: Depot から Airport へはどう行けばよいでしょうか。', run: function (a) {
        P.paint(a, SP_BASE); spState(a, -1, null, '');
      }, wait: 3400 },
      { line: [7, 8, 9], say: '<b>幅優先探索</b>は輪を広げるように探します。Depot を0ホップとして始め、訪れる駅の<b>キュー</b>を持ちます。', run: function (a) {
        P.paint(a, SP_BASE); spState(a, 0, null, 'h'); P.tone(a, 'n0', 'amber');
      }, wait: 3200 },
      { line: [10, 11, 12, 13], say: '輪1: Depot の隣接駅 Kita と Minami は1ホップです。各駅は<b>最初に</b>到達したときだけ印を付け、二度と付け直しません。', run: function (a) {
        P.paint(a, SP_BASE); spState(a, 1, null, 'h'); P.tone(a, 'n1 n2 e01 e02', 'amber');
      }, wait: 3600 },
      { line: [10, 11, 12, 13], say: '輪2: Kita と Minami から Port と Higashi に2ホップで着きます。', run: function (a) {
        P.paint(a, SP_BASE); spState(a, 2, null, 'h'); P.tone(a, 'n3 n4 e13 e14 e24', 'amber');
      }, wait: 3200 },
      { line: [14], say: '輪3で Airport に着きます: <b>3ホップ</b>、例えば Depot → Kita → Higashi → Airport です。この経路は 4 + 3 + 2 = <b>9分</b>かかります。', run: function (a) {
        P.paint(a, SP_BASE + ' nt'); spState(a, 3, null, 'h'); P.tone(a, 'n0 n1 n4 n5 e01 e14 e45', 'amber');
        spNote(a, 'amber', 'すべてのエッジが同じ重さのときは BFS が正解です。人のつながりの次数、ネットワークのホップ数、木の階層などです。');
      }, wait: 3800 },
      { line: [15, 16, 17], say: 'しかしエッジの所要分は異なります。<b>Dijkstra</b> は常に、まだ確定していない最も近い駅を確定します。Depot からは今のところ Minami が2、Kita が4です。', run: function (a) {
        P.paint(a, SP_BASE); spState(a, 3, [0, 4, 2, null, null, null], 'd', [0]); P.tone(a, 'n0', 'green'); P.tone(a, 'e01 e02', 'amber');
      }, wait: 3800 },
      { line: [18, 19, 20, 21, 22, 23], say: 'Minami（2）を確定します。そこから Kita へは 2 + 1 = <b>3</b> で、4より良いので Kita の値が下がります。この更新をエッジの<b>緩和</b>といいます。', run: function (a) {
        P.paint(a, SP_BASE); spState(a, 3, [0, 3, 2, null, 9, null], 'd', [0, 2]); P.tone(a, 'n0 n2', 'green'); P.tone(a, 'e21 e24', 'amber');
        a.add('tknowledgeg-sp-r1', 'on'); a.flash('tknowledgeg-sp-d1');
      }, wait: 4000 },
      { line: [18, 19, 20, 21, 22, 23, 24], say: 'Kita（3）を確定: Higashi は6に下がり、Port は8になります。Higashi（6）を確定: Airport は<b>8</b>になります。Port 経由（8 + 6）はこれに勝てません。', run: function (a) {
        P.paint(a, SP_BASE); spState(a, 3, SP_DIST, 'd', [0, 1, 2, 3, 4, 5]); P.tone(a, spNodes, 'green'); P.tone(a, 'e14 e13 e45', 'amber');
      }, wait: 4000 },
      { line: [24], say: '最も安い経路: Depot → Minami → Kita → Higashi → Airport、4ホップで<b>8分</b>です。3ホップの経路は9分でした。最少ホップが最速とは限りません。', run: function (a) {
        P.paint(a, SP_BASE + ' nt mo'); spState(a, 3, SP_DIST, 'd', [0, 1, 2, 3, 4, 5]);
        P.tone(a, 'n0 n2 n1 n4 n5 e02 e21 e14 e45', 'green');
        spNote(a, 'green', 'Dijkstra には<b>負でない</b>コストが必要です。負のコストには Bellman–Ford を使い、良い距離の見積もりがあれば A* はより少ないノードで探せます。');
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
    return '<div class="hd" id="tknowledgeg-pr-bh">スコア</div>' + PR_N.map(function (n, i) {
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
    level: 'mid', id: 'pagerank', title: '中心性と PageRank', pillar: '中心性', file: 'pagerank.py',
    tag: 'どのノードが最も重要でしょうか。リンクを数えるのは出発点です。<b>PageRank</b> は<b>誰が</b>リンクしているかも問います。重要なノードからのリンクほど価値があります。',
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
      R.item('cap', 20, 14, 'Orbit ウィキ · ページ間の<b>リンク</b>', { cls: 'label' }) +
      PR_N.map(function (n, i) { return R.node('n' + i, n[1], n[2], n[0], { tone: 'blue', cls: 'sq' }); }).join('') +
      R.box('br', 500, 14, 285, prBars(), { tone: 'blue' }) +
      R.box('nt', 500, 212, 285, '<span id="tknowledgeg-pr-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      R.moral('mo', '重要度はリンクに沿って流れる: いくつかと同じくらい、誰からかが大事'),
    steps: [
      { line: [0, 1, 2, 3], say: '社内ウィキの5ページとその間のリンクです。リンクは<b>有向</b>です。Home は Docs にリンクしますが、Docs は Home にリンクを返していません。', run: function (a) {
        R.paint(a, PR_BASE); prShow(a, null, 'スコア', '');
      }, wait: 3400 },
      { line: [1, 2, 3], say: '最初のアイデア: 入ってくるリンク、つまり<b>入次数</b>を数えます。Docs が3、Home が2、API と Blog が1ずつ、FAQ は0です。', run: function (a) {
        R.paint(a, PR_BASE + ' br'); prShow(a, PR_IN, '入次数', 'in');
        R.tone(a, 'n1', 'amber');
      }, wait: 3600 },
      { line: [4, 5], say: '<b>PageRank</b> は、ランダムにリンクをクリックする読者を想定します。読者はどこで時間を過ごすでしょうか。まずすべてのページに同じ持ち分 <b>0.20</b> を与えます。', run: function (a) {
        R.paint(a, PR_BASE + ' br'); prShow(a, PR_0, 'PageRank · 開始', '');
      }, wait: 3800 },
      { line: [8, 9, 10], say: '各ページは自分のスコアを出ていくリンクに均等に<b>分けます</b>。Home は半分を Docs に、半分を Blog に送ります。Docs のリンクは1本なので、API がすべてを受け取ります。', run: function (a) {
        R.paint(a, PR_BASE + ' br'); prShow(a, PR_0, 'PageRank · 開始', '');
        R.tone(a, 'l01 l03 l12', 'amber');
        a.send('tknowledgeg-pr-n0', 'tknowledgeg-pr-n1', '½'); a.send('tknowledgeg-pr-n0', 'tknowledgeg-pr-n3', '½'); a.send('tknowledgeg-pr-n1', 'tknowledgeg-pr-n2', '1');
      }, wait: 3800 },
      { line: [4, 7], say: '読者はときどき、リンクではなく任意のページへジャンプします。減衰係数 <b>d = 0.85</b> では各持ち分の85%がリンクに沿って流れ、すべてのページがジャンプから (1 − 0.85) ÷ 5 = <b>0.03</b> を受け取ります。', run: function (a) {
        R.paint(a, PR_BASE + ' br nt'); prShow(a, PR_0, 'PageRank · 開始', '');
        prNote(a, 'purple', 'ランダムジャンプがあるので、読者はループや出口のないページで行き詰まらず、答えが1つに定まります。');
      }, wait: 4200 },
      { line: [6, 7, 8, 9, 10, 11], say: '1回目の後: Docs <b>0.370</b>、Home 0.285、API 0.200、Blog 0.115、FAQ 0.030。スコアの合計は今も1です。', run: function (a) {
        R.paint(a, PR_BASE + ' br'); prShow(a, PR_1, 'PageRank · 1回目', 'r1');
      }, wait: 3600 },
      { line: [6, 12, 13, 14], say: '変化がなくなるまで繰り返します。最終スコア: Docs <b>0.28</b>、Home 0.27、API 0.27、Blog 0.15、FAQ 0.03。', run: function (a) {
        R.paint(a, PR_BASE + ' br'); prShow(a, PR_C, 'PageRank · 収束', '');
        R.tone(a, 'n1', 'amber');
      }, wait: 3600 },
      { line: [14], say: 'API と Blog はどちらも入ってくるリンクが<b>1本</b>ですが、API は 0.27、Blog は 0.15 です。API へのリンクは全部を渡す Docs から、Blog へのリンクは2つに分ける Home から来ているからです。', run: function (a) {
        R.paint(a, PR_BASE + ' br nt'); prShow(a, PR_C, 'PageRank · 収束', '');
        R.tone(a, 'n2 l12', 'green'); R.tone(a, 'n3 l03', 'amber');
        prNote(a, 'green', '別の中心性は別の問いに答えます。<b>媒介中心性</b>は多くの最短経路上にある橋を、<b>近接中心性</b>は全員の近くにいるノードを見つけます。');
      }, wait: 4600 },
      { line: [0], say: '中心性はナレッジグラフのエンティティを順位付けし、影響力のあるアカウントや重要な仕入先を見つけます。', run: function (a) {
        R.paint(a, PR_BASE + ' br mo'); prShow(a, PR_C, 'PageRank · 収束', '');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'graph-queries': {
      facts: [
        ['パターン', 'The shape to find, written as nodes in ( ) and relationships as -[ ]->'],
        ['ラベル / 型', 'ノードのラベル（Person）と関係の型（WORKS_ON）が探索を絞り込む'],
        ['起点（アンカー）', '絞り込みの効く出発ノード。通常はプロパティのインデックスで見つける'],
        ['展開', '現在のノードからエッジをたどる。コストは触れたエッジの数で増える'],
        ['Cypher / GQL', 'プロパティグラフの問い合わせ言語。GQL は ISO 標準（ISO/IEC 39075）'],
        ['SPARQL', 'RDF トリプルのための W3C の問い合わせ言語']
      ],
      pitfalls: [
        '絞り込みの効く起点なしでパターンを始め、エンジンがすべてのノードを走査すること。',
        '上限のない可変長パス（-[*]-）が、ハブノードを通って爆発的に広がること。',
        'p <> q のような条件を忘れ、本人が自分の同僚として一致すること。'
      ],
      uses: [
        '共通のプロジェクトやスキルから、同僚、専門家、レビュー担当者を探す。',
        '影響の問い: このコンポーネントに依存しているサービスや顧客はどれか?',
        '「X を買った人は Y も買っている」のような推薦のパターン。'
      ],
      interview: [
        { q: 'グラフデータベースが複数ホップの問いにリレーショナルの結合より速く答えられるのはなぜですか?', a: '各ノードの関係をそのノードのそばに保存しているので、1ホップではそのノードのエッジだけを読みます。リレーショナルの結合はホップごとにインデックスでキーを引き、コストは表の大きさとともに増えます。グラフのコストは触れた近傍の大きさで増えます。' },
        { q: '遅いパターンクエリはどう速くしますか?', a: '実行計画を確認します。インデックスのある絞り込みの効く起点から始まっているかを確かめ、関係の型とラベルを加え、パスの長さに上限を付け、作業を何倍にもする巨大な次数のハブノードに注意します。' }
      ]
    },
    'shortest-paths': {
      facts: [
        ['BFS', 'キューを使って輪ごとに探索する。重みなしグラフで最少ホップ。O(V + E)'],
        ['DFS', 'スタックを使ってまず深く進む。到達可能性や閉路の検出に向くが、最短経路には向かない'],
        ['Dijkstra', '負でない重みでの最も安い経路。優先度付きキューを使う'],
        ['緩和', 'より安い経路が見つかったとき、ノードの暫定コストを下げること'],
        ['Bellman–Ford', '負の重みを扱え、負の閉路を検出できる。より遅い'],
        ['A*', 'Dijkstra に、探索をゴールへ導く距離の見積もりを加えたもの']
      ],
      pitfalls: [
        '重み付きグラフで BFS を使い、最も安い経路ではなく最少ホップを返すこと。',
        '負のエッジ重みで Dijkstra を実行し、誤った答えを得ること。',
        'BFS で訪問済みの印を付けず、閉路で永遠にループすること。'
      ],
      uses: [
        '交通網や配送網での経路計画。',
        'ソーシャルグラフや企業の所有関係グラフでの隔たりの次数。',
        '答えを説明するために、ナレッジグラフの2つのエンティティがどうつながっているかを見つけること。'
      ],
      interview: [
        { q: 'BFS と Dijkstra の答えが異なるのはどんなときですか?', a: 'エッジの重みが異なるときです。BFS はエッジの数を、Dijkstra は重みの合計を最小にします。レッスンでは BFS が3ホップ9分の経路を、Dijkstra が4ホップ8分の経路を見つけました。' },
        { q: 'Dijkstra に負でない重みが必要なのはなぜですか?', a: '最も近いノードを確定したら二度と見直さないからです。後から見つかった負のエッジが確定済みのノードをより安くしても、アルゴリズムはそれを見逃します。' }
      ]
    },
    'pagerank': {
      facts: [
        ['次数中心性', 'リンクの数。入ってくるリンクなら入次数'],
        ['PageRank', '減衰付きでリンクをたどるランダムな読者が、そのノードで過ごす時間の割合'],
        ['減衰係数', 'リンクをたどる確率（よく 0.85）。残りはランダムジャンプ'],
        ['べき乗法', 'スコアが変わらなくなるまで更新を繰り返す'],
        ['媒介中心性', 'ノードがほかのノード間の最短経路上にどれだけ現れるか: 橋や仲介役'],
        ['近接中心性', 'ノードが平均してほかの全ノードにどれだけ近いか']
      ],
      pitfalls: [
        '入次数を重要度とみなし、リンクが誰から来ているかを無視すること。',
        '出ていくリンクのないページを忘れること。そのスコアは全ページに配らない限り漏れていきます。',
        '大きさの異なるグラフ間で PageRank のスコアを比べること。尺度が違います。'
      ],
      uses: [
        '検索やナレッジグラフでのエンティティや文書の順位付け。',
        '影響力のあるアカウント、重要な仕入先、重要なサービスの発見。',
        '不正対策で、既知の不正アカウントから隣接ノードへスコアを広げること（パーソナライズド PageRank）。'
      ],
      interview: [
        { q: '入次数が同じなのに PageRank が異なる2つのノードがあります。なぜでしょうか?', a: 'PageRank は入ってくる各リンクを、リンク元ノードのスコアをその出リンク数で割った値で重み付けします。リンク先の少ない重要なノードからのリンクは、ずっと多くを渡します。' },
        { q: '減衰係数は何をしますか?', a: '確率 d で読者はリンクをたどり、それ以外はランダムなノードへジャンプします。ジャンプによってスコアがループや行き止まりにたまるのを防ぎ、反復が1つの答えに収束します。' }
      ]
    }
  });
})();
