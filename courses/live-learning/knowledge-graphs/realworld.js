/* Graph ML & Knowledge Graphs track: Real-world lessons (level 'pro'); CSS: realworld.css + shared pieces in core.css.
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

  /* ======================= 10. GraphRAG ======================= */
  var GR_N = [['Kitaboshi Metals', 'Supplier', 80, 205], ['P-17', 'Part', 205, 135], ['P-22', 'Part', 205, 280], ['Drone X2', 'Product', 320, 135],
    ['Robot Arm R5', 'Product', 320, 280], ['Aozora Farms', 'Customer', 440, 95], ['Minato Survey', 'Customer', 440, 185], ['Kawa Motors', 'Customer', 440, 300]];
  var GR_E = [[0, 'SUPPLIES', 1], [0, 'SUPPLIES', 2], [1, 'USED_IN', 3], [2, 'USED_IN', 3], [2, 'USED_IN', 4], [3, 'ORDERED_BY', 5], [3, 'ORDERED_BY', 6], [4, 'ORDERED_BY', 7]];
  var GR_SHORT = ['Kitaboshi', 'P-17', 'P-22', 'Drone X2', 'Arm R5', 'Aozora', 'Minato', 'Kawa'];
  var GR_HOP = [0, -1, -1, -1, -1, -1, -1, -1];
  for (var gh = 0; gh < 3; gh++) GR_E.forEach(function (e) { if (GR_HOP[e[0]] === gh && GR_HOP[e[2]] < 0) GR_HOP[e[2]] = gh + 1; });
  var GR_CUST = GR_N.filter(function (n, i) { return n[1] === 'Customer' && GR_HOP[i] === 3; }).length;
  if (GR_HOP.join() !== '0,1,1,2,2,3,3,3' || GR_CUST !== 3 || GR_E.length !== 8) throw new Error('graph-rag: data');
  var G2 = kit('tknowledgeg-gr-');
  var grTone = function (n) { return { Supplier: 'purple', Part: 'blue', Product: 'green', Customer: 'amber' }[n[1]]; };
  var grNodes = function (h) { return GR_N.map(function (_, i) { return GR_HOP[i] <= h ? 'n' + i : ''; }).join(' '); };
  var grEdges = function (h) { return GR_E.map(function (e, k) { return GR_HOP[e[2]] <= h ? 'e' + k : ''; }).join(' '); };
  var grFacts = function () {
    return '<div class="hd">Facts sent to the model</div><div class="tknowledgeg-pre tknowledgeg-fx">' + GR_E.map(function (e, k) {
      return '<span id="tknowledgeg-gr-f' + k + '">[f' + (k + 1) + '] ' + GR_SHORT[e[0]] + ' ' + e[1] + ' ' + GR_SHORT[e[2]] + '</span>';
    }).join('') + '</div>';
  };
  var grReset = function (a) {
    GR_N.forEach(function (n, i) { G2.tone(a, 'n' + i, grTone(n)); });
    G2.cls(a, GR_N.map(function (_, i) { return 'n' + i; }).join(' '), 'hot', false);
    G2.tone(a, grEdges(3), 'gray');
  };
  var grNote = function (a, tone, html) { G2.tone(a, 'nt', tone); a.text('tknowledgeg-gr-ntt', html); };

  S.push({
    level: 'pro', id: 'graph-rag', title: 'GraphRAG: Grounding an Assistant', pillar: 'GraphRAG', file: 'graph_rag.py',
    tag: 'Vector search finds <b>similar text</b>; a knowledge graph finds <b>connected facts</b>. For multi-hop questions, walk the graph and give the model numbered facts to cite.',
    code: [
      '# Sakura Parts assistant · GraphRAG (graph-guided retrieval)',
      '# helpers vector_index, kg, llm and edges come from your own stack',
      'question = "If Kitaboshi Metals stops shipping, which customers are affected?"',
      '# 1) vector search alone: similar text, not connected facts',
      'chunks = vector_index.search(question, k=3)   # contract, invoice, news',
      '# 2) link the entity, then walk the graph',
      'start = kg.find(name="Kitaboshi Metals")      # (:Supplier)',
      'CYPHER = """',
      'MATCH (s:Supplier {id: $id})-[:SUPPLIES]->(p:Part)',
      '      -[:USED_IN]->(pr:Product)-[:ORDERED_BY]->(c:Customer)',
      'RETURN s, p, pr, c LIMIT 50"""',
      'rows = kg.run(CYPHER, id=start.id)',
      '# 3) turn edges into numbered facts for the prompt',
      'facts = [f"[f{i}] {a} {rel} {b}" for i, (a, rel, b) in enumerate(edges(rows), 1)]',
      'prompt = "Answer only from these facts and cite them.\\n" + "\\n".join(facts)',
      'answer = llm(prompt + "\\nQ: " + question)'
    ].join('\n'),
    html: svg(GR_E.map(function (e, k) { var A = GR_N[e[0]], B = GR_N[e[2]]; return G2.edge('e' + k, A[2], A[3], B[2], B[3], { tone: 'gray', dir: true, rx: 50, ry: 24 }); }).join('')) +
      G2.box('q', 20, 14, 470, '<b>Q:</b> If Kitaboshi Metals stops shipping, which customers are affected?', { tone: 'blue' }) +
      GR_N.map(function (n, i) { return G2.node('n' + i, n[2], n[3], n[0], { sub: n[1], tone: grTone(n), cls: 'sq' }); }).join('') +
      G2.box('vc', 510, 14, 275, '<div class="hd">Vector search: top 3 chunks</div>' +
        '<div class="field"><i>Supply contract with Kitaboshi Metals…</i></div><div class="field"><i>Invoice from Kitaboshi Metals…</i></div>' +
        '<div class="field"><i>News: Kitaboshi Metals opens a plant…</i></div>', { tone: 'gray' }) +
      G2.box('va', 510, 180, 275, '<b>Answer:</b> “The documents do not say which customers depend on Kitaboshi Metals.”', { tone: 'red' }) +
      G2.box('fx', 510, 14, 275, grFacts(), { tone: 'purple' }) +
      G2.box('an', 510, 236, 275, '<b>Answer:</b> Aozora Farms and Minato Survey (Drone X2) and Kawa Motors (Robot Arm R5) <span class="tknowledgeg-mono">[f1–f8]</span>', { tone: 'green' }) +
      G2.box('nt', 20, 336, 470, '<span id="tknowledgeg-gr-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      G2.moral('mo', 'Retrieve connected facts, then make the model cite them'),
    steps: [
      { line: [0, 1, 2], say: 'Sakura Parts runs an internal assistant. A buyer asks: “If Kitaboshi Metals stops shipping, which <b>customers</b> are affected?”', run: function (a) {
        G2.paint(a, 'q'); grReset(a);
      }, wait: 3600 },
      { line: [3, 4], say: 'Plain <b>vector search</b> returns the three chunks most similar to the question: a contract, an invoice and a news item. All mention the supplier; none names a customer.', run: function (a) {
        G2.paint(a, 'q vc va'); grReset(a);
      }, wait: 4200 },
      { line: [5, 6], say: 'GraphRAG first <b>links</b> the name in the question to a node: Kitaboshi Metals, a Supplier in the company’s knowledge graph.', run: function (a) {
        G2.paint(a, 'q ' + grNodes(0)); grReset(a); G2.cls(a, 'n0', 'hot', true);
      }, wait: 3600 },
      { line: [7, 8], say: 'Hop 1: <b>SUPPLIES</b> leads to two parts, P-17 and P-22.', run: function (a) {
        G2.paint(a, 'q ' + grNodes(1) + ' ' + grEdges(1)); grReset(a); G2.tone(a, grEdges(1), 'amber');
      }, wait: 3200 },
      { line: [9], say: 'Hop 2: <b>USED_IN</b> leads to the products Drone X2 and Robot Arm R5. P-22 goes into both.', run: function (a) {
        G2.paint(a, 'q ' + grNodes(2) + ' ' + grEdges(2)); grReset(a); G2.tone(a, 'e2 e3 e4', 'amber');
      }, wait: 3400 },
      { line: [9, 10, 11], say: 'Hop 3: <b>ORDERED_BY</b> reaches three customers. The answer was three hops away, which is why similar text alone could not find it.', run: function (a) {
        G2.paint(a, 'q ' + grNodes(3) + ' ' + grEdges(3)); grReset(a); G2.tone(a, 'e5 e6 e7', 'amber');
        G2.cls(a, 'n5 n6 n7', 'hot', true);
      }, wait: 3800 },
      { line: [12, 13, 14], say: 'Each edge of the subgraph becomes a short, <b>numbered fact</b>. The prompt tells the model to answer only from these facts and to cite them.', run: function (a) {
        G2.paint(a, 'q fx ' + grNodes(3) + ' ' + grEdges(3)); grReset(a); G2.tone(a, grEdges(3), 'purple');
      }, wait: 4000 },
      { line: [15], say: 'The answer names <b>Aozora Farms, Minato Survey and Kawa Motors</b>, with citations a person can check against the graph.', run: function (a) {
        G2.paint(a, 'q fx an ' + grNodes(3) + ' ' + grEdges(3)); grReset(a); G2.tone(a, grEdges(3), 'green');
      }, wait: 3800 },
      { line: [10], say: 'In production add guard rails: <b>cap the hops and rows</b>, check the user may see every node, and show how fresh the facts are.', run: function (a) {
        G2.paint(a, 'q fx an nt mo ' + grNodes(3) + ' ' + grEdges(3)); grReset(a); G2.tone(a, grEdges(3), 'green');
        grNote(a, 'amber', 'Hub nodes can explode a 3-hop walk into millions of rows, so use <b>LIMIT</b> and hop caps. Keep vector search for open text questions and combine both.');
      }, wait: 4400 }
    ]
  });

  /* ======================= 11. Fraud rings ======================= */
  var FR_A = [['a1', 50, 85], ['a2', 140, 85], ['a3', 230, 85], ['a4', 320, 85], ['a5', 410, 85], ['a6', 70, 330], ['a7', 180, 330], ['a8', 290, 330]];
  var FR_I = [['dv-7', 'device', 140, 195, 1], ['ph-3', 'phone', 275, 195, 1], ['dv-9', 'device', 365, 195, 1], ['ip-1', 'shared IP', 180, 255, 0]];   /* last: 1 = strong link */
  var FR_L = [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [3, 2], [4, 2], [5, 3], [6, 3], [7, 3]];
  var FR_NEW = [1, 1, 1, 1, 1, 0, 0, 0], FR_CB = [1, 0, 1, 0, 1, 0, 0, 0];
  var frStrong = function (k) { return FR_I[k][4] === 1; };
  var FR_P = FR_A.map(function (_, i) { return i; });
  var frFind = function (x) { while (FR_P[x] !== x) x = FR_P[x]; return x; };
  var frIdOwner = {};
  FR_L.forEach(function (l) {
    if (!frStrong(l[1])) return;
    if (frIdOwner[l[1]] == null) frIdOwner[l[1]] = l[0]; else FR_P[frFind(l[0])] = frFind(frIdOwner[l[1]]);
  });
  var frComp = {};
  FR_A.forEach(function (_, i) { var r = frFind(i); (frComp[r] = frComp[r] || []).push(i); });
  var FR_RING = frComp[frFind(0)];
  var frScore = function (strong, ns, cs) { return 0.4 * strong + 0.3 * ns + 0.3 * cs; };
  var FR_SR = frScore(1, FR_RING.filter(function (i) { return FR_NEW[i]; }).length / FR_RING.length, FR_RING.filter(function (i) { return FR_CB[i]; }).length / FR_RING.length);
  var FR_SO = frScore(0, 0, 0);
  if (FR_RING.join() !== '0,1,2,3,4' || Object.keys(frComp).length !== 4 || FR_SR.toFixed(2) !== '0.88' || FR_SO !== 0) throw new Error('fraud-rings: data');
  var F = kit('tknowledgeg-fr-');
  var frAcc = FR_A.map(function (_, i) { return 'a' + i; }).join(' ');
  var frIds = FR_I.map(function (_, k) { return 'i' + k; }).join(' ');
  var frLinks = FR_L.map(function (l) { return 'l' + l[0] + l[1]; }).join(' ');
  var FR_BASE = 'cap ' + frAcc;
  var FR_ALL = FR_BASE + ' ' + frIds + ' ' + frLinks;
  var frReset = function (a) {
    F.tone(a, frAcc, 'blue'); F.cls(a, frAcc + ' ' + frIds, 'hot', false);
    FR_I.forEach(function (n, k) { F.tone(a, 'i' + k, frStrong(k) ? 'purple' : 'gray'); });
    FR_L.forEach(function (l) { F.tone(a, 'l' + l[0] + l[1], frStrong(l[1]) ? 'purple' : 'gray'); F.cls(a, 'l' + l[0] + l[1], 'dash', !frStrong(l[1])); });
    FR_A.forEach(function (_, i) { F.val(a, 'a' + i, ''); });
  };
  var frNote = function (a, tone, html) { F.tone(a, 'nt', tone); a.text('tknowledgeg-fr-ntt', html); };

  S.push({
    level: 'pro', id: 'fraud-rings', title: 'Finding a Fraud Ring', pillar: 'Fraud detection', file: 'rings.py',
    tag: 'Each account looks normal alone. Link accounts through <b>shared devices and phones</b>, find the connected groups, and score the <b>group</b>, not the account.',
    code: [
      '# PayNami · find rings of accounts that share identifiers',
      'links = [("a1", "dv-7"), ("a2", "dv-7"), ("a3", "dv-7"), ("a3", "ph-3"),',
      '         ("a4", "ph-3"), ("a4", "dv-9"), ("a5", "dv-9"),',
      '         ("a6", "ip-1"), ("a7", "ip-1"), ("a8", "ip-1")]',
      'STRONG = ("dv-", "ph-")          # device, phone; a shared IP is weak',
      'parent = {}',
      'def find(x):',
      '    parent.setdefault(x, x)',
      '    while parent[x] != x: x = parent[x]',
      '    return x',
      'for acct, ident in links:',
      '    if ident.startswith(STRONG):',
      '        parent[find(acct)] = find(ident)      # union',
      'groups = {}',
      'for acct in sorted({a for a, _ in links}):',
      '    groups.setdefault(find(acct), []).append(acct)',
      '# ring a1..a5: 5 accounts, all new, 3 with chargebacks',
      'def score(strong, new_share, cb_share):',
      '    return 0.4 * strong + 0.3 * new_share + 0.3 * cb_share',
      'print(score(1, 5 / 5, 3 / 5))     # 0.88 -> review queue (>= 0.6)',
      'print(score(0, 0 / 3, 0 / 3))     # 0.0  -> no action'
    ].join('\n'),
    html: svg(FR_L.map(function (l) { var A = FR_A[l[0]], B = FR_I[l[1]]; return F.edge('l' + l[0] + l[1], A[1], A[2], B[2], B[3], { tone: 'purple' }); }).join('')) +
      F.item('cap', 20, 14, 'PayNami · new accounts this week (fictional)', { cls: 'label' }) +
      F.item('rg', 18, 50, '', { w: 430, h: 180, cls: 'tknowledgeg-zone red' }) +
      FR_A.map(function (n, i) { return F.node('a' + i, n[1], n[2], n[0], { tone: 'blue' }); }).join('') +
      FR_I.map(function (n, k) { return F.node('i' + k, n[2], n[3], n[0], { sub: n[1], tone: 'purple', cls: 'sq' }); }).join('') +
      F.box('rl', 490, 14, 295, '<div class="hd">Per-account rules</div><div class="field"><i>amount under limit</i><b>8 / 8 pass</b></div>' +
        '<div class="field"><i>ID check done</i><b>8 / 8 pass</b></div><div class="field"><i>velocity rule</i><b>8 / 8 pass</b></div>', { tone: 'green' }) +
      F.box('ft', 490, 14, 295, '<div class="hd">Group features</div><table class="tknowledgeg-tb"><tr><th>Group</th><th class="r">Size</th><th class="r">New</th><th class="r">Chargebacks</th></tr>' +
        '<tr class="bad"><td>a1–a5</td><td class="r">5</td><td class="r">5 / 5</td><td class="r">3 / 5</td></tr>' +
        '<tr><td>a6–a8</td><td class="r">3</td><td class="r">0 / 3</td><td class="r">0 / 3</td></tr></table>', { tone: 'blue' }) +
      F.box('sc', 490, 140, 295, '<div class="hd">Group score</div><div class="field"><i>a1–a5 (device + phone)</i><b>0.88 → review</b></div>' +
        '<div class="field"><i>a6–a8 (shared IP)</i><b>0.00 → no action</b></div><div class="field"><i>review when</i><b>≥ 0.6</b></div>', { tone: 'amber' }) +
      F.box('nt', 490, 268, 295, '<span id="tknowledgeg-fr-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      F.moral('mo', 'Fraud hides in the links: score the group, weigh each kind of link, keep people in the loop'),
    steps: [
      { line: [0], say: 'PayNami, a payments app, sees eight new accounts this week. Checked <b>one at a time</b>, every account passes every rule.', run: function (a) {
        F.paint(a, FR_BASE + ' rl'); frReset(a);
      }, wait: 3600 },
      { line: [1, 2, 3], say: 'Now add the <b>identifiers</b> each account used as nodes: phones, devices and IP addresses. Accounts that share one become connected.', run: function (a) {
        F.paint(a, FR_ALL + ' rl'); frReset(a);
      }, wait: 3800 },
      { line: [4], say: 'Not every link means the same. A <b>device or phone</b> is strong evidence. A <b>shared IP</b> is weak: offices, dormitories and mobile networks put many honest people behind one address.', run: function (a) {
        F.paint(a, FR_ALL + ' nt'); frReset(a); F.tone(a, 'i3', 'gray'); F.cls(a, 'i0 i1 i2', 'hot', true);
        frNote(a, 'blue', 'Strong links (solid): devices <b>dv-7, dv-9</b> and phone <b>ph-3</b>. Weak link (dashed): <b>ip-1</b>, an office network.');
      }, wait: 4400 },
      { line: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], say: '<b>Union-find</b> joins accounts along strong links into connected groups. a1 to a5 form one group: a chain of shared devices and a phone.', run: function (a) {
        F.paint(a, FR_ALL + ' rg'); frReset(a); F.tone(a, 'a0 a1 a2 a3 a4', 'red'); F.tone(a, 'l00 l10 l20 l21 l31 l32 l42', 'red');
      }, wait: 4000 },
      { line: [16], say: 'Describe each <b>group</b>: a1–a5 has 5 accounts, all new, and 3 already have chargebacks. a6–a8 are old accounts linked only by the office IP.', run: function (a) {
        F.paint(a, FR_ALL + ' rg ft'); frReset(a); F.tone(a, 'a0 a1 a2 a3 a4', 'red');
        FR_A.forEach(function (_, i) { F.val(a, 'a' + i, FR_CB[i] ? 'CB' : ''); });
      }, wait: 4000 },
      { line: [17, 18, 19, 20], say: 'Score the group: 0.4 × strong link + 0.3 × share new + 0.3 × share with chargebacks. a1–a5 scores <b>0.88</b> and goes to review; a6–a8 scores <b>0.00</b>.', run: function (a) {
        F.paint(a, FR_ALL + ' rg ft sc'); frReset(a); F.tone(a, 'a0 a1 a2 a3 a4', 'red'); F.tone(a, 'a5 a6 a7', 'green');
      }, wait: 4400 },
      { line: [19], say: 'An analyst sees the <b>subgraph</b> as evidence, not just a number. The first action is to hold payouts while they check, not to close accounts automatically.', run: function (a) {
        F.paint(a, FR_ALL + ' rg sc nt'); frReset(a); F.tone(a, 'a0 a1 a2 a3 a4', 'red'); F.tone(a, 'a5 a6 a7', 'green');
        frNote(a, 'amber', 'Explain every flag with the shared devices and phone. People who are flagged wrongly need a quick way to appeal.');
      }, wait: 4400 },
      { line: [19, 20], say: 'The threshold is a <b>trade-off</b>. Lower it and you catch more rings but flood the review team; raise it and rings slip through. Set it from analyst capacity and the cost of each miss.', run: function (a) {
        F.paint(a, FR_ALL + ' rg sc nt'); frReset(a); F.tone(a, 'a0 a1 a2 a3 a4', 'red');
        frNote(a, 'purple', 'Track <b>precision</b> (flags confirmed by analysts) and how many rings were found later by other means. Feed confirmed cases back into the model.');
      }, wait: 4600 },
      { line: [0], say: 'Rules check accounts; graphs check relationships. Fraud rings live in the relationships.', run: function (a) {
        F.paint(a, FR_ALL + ' rg sc mo'); frReset(a); F.tone(a, 'a0 a1 a2 a3 a4', 'red'); F.tone(a, 'a5 a6 a7', 'green');
      }, wait: 3600 }
    ]
  });

  /* ======================= 12. Keeping a knowledge graph healthy ======================= */
  var KO_MED = 120, KO_BAD = 4800, KO_LIMIT = 3 * KO_MED;
  if (KO_BAD / KO_MED !== 40 || KO_LIMIT !== 360 || !(KO_BAD > KO_LIMIT)) throw new Error('kg-operations: data');
  var O = kit('tknowledgeg-ko-');
  var koStage = function (n, x, title, sub) { return O.box(n, x, 20, 170, '<div class="hd">' + title + '</div><span class="tknowledgeg-mono">' + sub + '</span>', { tone: 'blue' }); };
  var KO_PIPE = 'p0 p1 p2 p3 w0 w1 w2';
  var koMetrics = function (a, merges, tickets, ver, tn) {
    a.text('tknowledgeg-ko-mm', merges); a.text('tknowledgeg-ko-mt', tickets); a.text('tknowledgeg-ko-mv', ver);
    O.tone(a, 'mx', tn);
  };
  var koReset = function (a) {
    O.tone(a, 'p0 p1 p2 p3', 'blue'); O.tone(a, 'w0 w1 w2', 'gray'); O.cls(a, 'p0 p1 p2 p3', 'hl', false);
    O.tone(a, 'c0 c1', 'blue'); O.tone(a, 'c2', 'red');
  };
  var koNote = function (a, tone, html) { O.tone(a, 'nt', tone); a.text('tknowledgeg-ko-ntt', html); };

  S.push({
    level: 'pro', id: 'kg-operations', title: 'Keeping a Knowledge Graph Healthy', pillar: 'Operations', file: 'nightly_load.py',
    tag: 'A realistic incident at a fictional shop: a supplier feed changed one field name, and one night of bad merges broke recommendations. Contain it, repair it with <b>provenance</b>, and add guard rails.',
    code: [
      '# Komorebi Mart · nightly product-graph load with guard rails',
      'REQUIRED = {"corp_id", "name", "prefecture"}',
      'def check_feed(rows):',
      '    missing = REQUIRED - set(rows[0])',
      '    if missing: raise ValueError(f"feed schema changed: {missing}")',
      'def can_merge(a, b):',
      '    if a.get("corp_id") and a["corp_id"] == b.get("corp_id"):',
      '        return True',
      '    return False          # a name alone never merges: send to review',
      'MEDIAN_MERGES = 120      # last 30 nights',
      'def check_load(merges):',
      '    if merges > 3 * MEDIAN_MERGES:',
      '        raise RuntimeError(f"{merges} merges: hold the load")',
      'check_feed(feed)         # v2 feed renamed corp_id -> company_id: stop',
      'graph = resolve(feed)    # writes a merge log (provenance)',
      'check_load(graph.merges) # 4,800 > 360: stop, keep last version',
      'publish(graph)           # only after both checks pass'
    ].join('\n'),
    html: svg(O.edge('w0', 190, 46, 210, 46, { tone: 'gray', dir: true, rx: 1, ry: 1 }) + O.edge('w1', 380, 46, 400, 46, { tone: 'gray', dir: true, rx: 1, ry: 1 }) +
      O.edge('w2', 570, 46, 590, 46, { tone: 'gray', dir: true, rx: 1, ry: 1 }) +
      O.path('m0', 'M 470 175 L 565 245', { tone: 'red', dir: true }) + O.path('m1', 'M 690 175 L 605 245', { tone: 'red', dir: true })) +
      koStage('p0', 20, 'Supplier feeds', 'nightly CSV') + koStage('p1', 210, 'Entity resolution', 'match + merge') +
      koStage('p2', 400, 'Product graph', 'Versioned') + koStage('p3', 590, 'Apps', 'search · recs') +
      O.box('mx', 20, 120, 360, '<div class="hd">Nightly health</div><div class="field"><i>merges per night</i><b id="tknowledgeg-ko-mm">–</b></div>' +
        '<div class="field"><i>wrong-recommendation tickets</i><b id="tknowledgeg-ko-mt">–</b></div><div class="field"><i>graph version served</i><b id="tknowledgeg-ko-mv">–</b></div>', { tone: 'green' }) +
      O.node('c0', 470, 160, 'Aoba Tea', { sub: 'Shizuoka · tea', tone: 'blue', cls: 'sq' }) +
      O.node('c1', 690, 160, 'Aoba Electronics', { sub: 'Osaka · TVs', tone: 'blue', cls: 'sq' }) +
      O.node('c2', 585, 265, 'aoba', { sub: 'merged by name', tone: 'red', cls: 'sq' }) +
      O.box('nt', 20, 296, 760, '<span id="tknowledgeg-ko-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      O.moral('mo', 'Version the graph, log every merge, and alert on what changed'),
    steps: [
      { line: [0], say: 'Komorebi Mart, an online shop, rebuilds its product graph every night: supplier feeds → <b>entity resolution</b> → versioned graph → search and recommendations.', run: function (a) {
        O.paint(a, KO_PIPE); koReset(a);
      }, wait: 3800 },
      { line: [9], say: 'A normal night: about <b>120 merges</b>, a handful of tickets, and the apps read the newest graph version.', run: function (a) {
        O.paint(a, KO_PIPE + ' mx'); koReset(a); koMetrics(a, '120', '3', 'Mon', 'green');
      }, wait: 3400 },
      { line: [14], say: 'Tuesday night the load makes <b>4,800 merges</b>, 40 times normal. By morning, customers who bought TVs are shown tea sets, and tickets jump.', run: function (a) {
        O.paint(a, KO_PIPE + ' mx'); koReset(a); koMetrics(a, '4,800', '57', 'Tue', 'red');
        O.tone(a, 'p1 p2 p3', 'red'); O.cls(a, 'p1', 'hl', true);
      }, wait: 4000 },
      { line: [1, 5, 6, 7, 8], say: 'Root cause: the supplier’s v2 feed renamed <b>corp_id</b> to company_id. The matcher found no ID and fell back to names, so “Aoba Tea” and “Aoba Electronics” became one company.', run: function (a) {
        O.paint(a, KO_PIPE + ' mx c0 c1 c2 m0 m1'); koReset(a); koMetrics(a, '4,800', '57', 'Tue', 'red');
        O.tone(a, 'p0 p1', 'red');
      }, wait: 4600 },
      { line: [15], say: '<b>Contain</b> first: stop the nightly load and point the apps back to Monday’s graph version. Recommendations recover within minutes, before any repair.', run: function (a) {
        O.paint(a, KO_PIPE + ' mx nt'); koReset(a); koMetrics(a, '4,800', '57', 'Mon', 'amber');
        O.tone(a, 'p2 p3', 'green'); O.tone(a, 'p1', 'red');
        koNote(a, 'green', 'Because every load is a <b>new version</b>, rolling back is a pointer change, not a rebuild.');
      }, wait: 4200 },
      { line: [14], say: '<b>Repair</b> with provenance: the merge log lists all 4,800 merges and their source records, so each one is split again and replayed with the right field.', run: function (a) {
        O.paint(a, KO_PIPE + ' mx c0 c1 nt'); koReset(a); koMetrics(a, '4,800', '57', 'Mon', 'amber');
        O.tone(a, 'c0 c1', 'green');
        koNote(a, 'blue', 'Without a merge log you would have to reload every supplier from scratch and still could not tell which merges were wrong.');
      }, wait: 4400 },
      { line: [1, 2, 3, 4, 10, 11, 12, 13], say: '<b>Prevent</b>: check the feed schema before loading, never merge on a name alone, and stop any load with more than 3 × the median merges.', run: function (a) {
        O.paint(a, KO_PIPE + ' mx nt'); koReset(a); koMetrics(a, '118', '4', 'Wed', 'green');
        O.cls(a, 'p0 p1 p2', 'hl', true);
        koNote(a, 'purple', 'Each check fails <b>loudly</b>: a stopped load with an alert is better than a bad graph served quietly. 3 × 120 = 360 merges is the stop line.');
      }, wait: 4400 },
      { line: [16], say: 'After the fix: 118 merges on Wednesday night. The blameless review added a test case, “same name, different company”, to the matcher’s test set.', run: function (a) {
        O.paint(a, KO_PIPE + ' mx nt'); koReset(a); koMetrics(a, '118', '4', 'Wed', 'green');
        koNote(a, 'green', 'Also agree on a <b>data contract</b> with each supplier: field names, types, and notice before changes.');
      }, wait: 4200 },
      { line: [0], say: 'A graph in production is a data product: version it, log every merge, and alert on what changed.', run: function (a) {
        O.paint(a, KO_PIPE + ' mx mo'); koReset(a); koMetrics(a, '118', '4', 'Wed', 'green');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'graph-rag': {
      facts: [
        ['RAG', 'Retrieval-augmented generation: fetch relevant context, then let the model answer from it'],
        ['GraphRAG', 'Retrieval guided by a knowledge graph: link entities, walk edges, pass the facts'],
        ['Entity linking', 'Mapping a name in the question to the right node'],
        ['Subgraph', 'The nodes and edges reached from the linked entities within a hop limit'],
        ['Citations', 'Numbered facts the answer must point to, so people can check it'],
        ['Hybrid retrieval', 'Vector search for open text plus graph walks for connected facts']
      ],
      pitfalls: [
        'Linking the question to the wrong entity (two companies with similar names) and answering confidently about the wrong one.',
        'Walking without hop or row limits, so a hub node floods the prompt.',
        'Ignoring access rights: the graph may hold facts the user is not allowed to see.'
      ],
      uses: [
        'Impact and dependency questions over suppliers, parts, services and customers.',
        'Assistants that must explain answers with sources, such as compliance or support.',
        'Summarising what an organisation knows about one entity across many systems.'
      ],
      interview: [
        { q: 'When does GraphRAG beat plain vector RAG?', a: 'When the answer depends on relationships several hops away, or on facts spread across documents that never mention each other. Vector search finds similar text; the graph finds connected facts and can list them exhaustively.' },
        { q: 'How would you limit hallucination in a GraphRAG assistant?', a: 'Retrieve a bounded subgraph, pass it as numbered facts, instruct the model to answer only from them and cite them, check that cited ids exist, and return “not found in the graph” when the subgraph is empty.' }
      ]
    },
    'fraud-rings': {
      facts: [
        ['Identifier node', 'A device, phone, card, address or IP that accounts can share'],
        ['Connected component', 'A group in which every node can reach every other through edges'],
        ['Union-find', 'A fast structure that merges groups as links arrive'],
        ['Link strength', 'A shared device is strong evidence; a shared IP or postcode is weak'],
        ['Group features', 'Size, share of new accounts, chargebacks, money flows inside the group'],
        ['Human review', 'Analysts confirm flags; their decisions become training labels']
      ],
      pitfalls: [
        'Treating every shared identifier as equal, which flags offices, families and dormitories.',
        'Closing accounts automatically on a score, with no explanation or appeal.',
        'Judging the model only on flags confirmed, without checking the rings it missed.'
      ],
      uses: [
        'Detecting mule networks and promotion abuse in payment and e-commerce apps.',
        'Insurance claims where the same people, garages or doctors appear again and again.',
        'Account-opening checks that look at links to known bad accounts.'
      ],
      interview: [
        { q: 'Why do fraud rings escape per-account rules?', a: 'Each account is kept small and normal on purpose. The signal is in what the accounts share, such as devices, phones and money flows, which only shows when you connect them as a graph.' },
        { q: 'How do you avoid flagging innocent groups?', a: 'Weigh link types (shared IPs are weak), require several kinds of evidence, use group features such as account age and chargebacks, send flags to analysts with the subgraph as evidence, and track precision.' }
      ]
    },
    'kg-operations': {
      facts: [
        ['Versioned graph', 'Each load is a new version; rollback is switching which version apps read'],
        ['Merge log', 'Provenance of every merge: which source records, which rule, when'],
        ['Schema check', 'Reject a feed whose required fields are missing or renamed'],
        ['Data contract', 'An agreement with a source on fields, types and notice of changes'],
        ['Anomaly alert', 'Stop when a metric such as merges per night leaves its normal range'],
        ['Blameless review', 'An incident write-up that fixes the system, not the person']
      ],
      pitfalls: [
        'Silent fallbacks: when an ID is missing, matching on name alone instead of stopping.',
        'Overwriting the graph in place, so there is no last good version to return to.',
        'Monitoring only uptime, not data health such as merges, duplicates and orphan nodes.'
      ],
      uses: [
        'Product, supplier and customer graphs that feed search and recommendations.',
        'Any knowledge graph built from several outside feeds that change without notice.',
        'Audits that must show where each fact and merge came from.'
      ],
      interview: [
        { q: 'A nightly graph load suddenly makes 40 times more merges. What do you do?', a: 'Contain first: stop the load and serve the last good version. Then find the cause (here a renamed field), split the bad merges using the merge log, replay the load, and add checks: feed schema validation, no name-only merges, and an alert on merge counts.' },
        { q: 'Which health metrics would you track for a production knowledge graph?', a: 'Merges and splits per load, duplicate rate on a labelled sample, orphan and dangling nodes, constraint violations, freshness per source, and downstream signals such as recommendation complaints.' }
      ]
    }
  });
})();
