/* Graph ML & Knowledge Graphs track: Advanced lessons (level 'adv'); CSS: advanced.css + shared pieces in core.css.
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

  /* ======================= 7. Node embeddings from random walks ======================= */
  var NE_N = [['Aki', 50, 95], ['Ben', 165, 60], ['Cho', 60, 215], ['Dai', 175, 170], ['Eri', 265, 185], ['Fumi', 330, 85], ['Gen', 350, 255], ['Hana', 405, 165]];
  var NE_E = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [4, 5], [4, 6], [5, 6], [5, 7], [6, 7], [3, 4]];
  var NE_W = [[0, 1, 3, 2, 0], [6, 5, 7, 6, 4], [2, 3, 4, 5, 6], [1, 0, 2, 1, 3]];
  /* illustrative 2-D vectors after training */
  var NE_V = [[0.90, 0.15], [0.85, 0.40], [0.80, 0.05], [0.70, 0.60], [0.50, 0.80], [0.15, 0.85], [0.35, 0.95], [0.05, 0.65]];
  var neHas = function (u, v) { return NE_E.some(function (e) { return (e[0] === u && e[1] === v) || (e[0] === v && e[1] === u); }); };
  var neCo = function (u, v) {
    var c = 0;
    NE_W.forEach(function (w) { w.forEach(function (x, i) { for (var j = i + 1; j <= i + 2 && j < w.length; j++) if ((x === u && w[j] === v) || (x === v && w[j] === u)) c++; }); });
    return c;
  };
  var neCos = function (i, j) { var a = NE_V[i], b = NE_V[j]; return (a[0] * b[0] + a[1] * b[1]) / Math.sqrt(a[0] * a[0] + a[1] * a[1]) / Math.sqrt(b[0] * b[0] + b[1] * b[1]); };
  if (!NE_W.every(function (w) { return w.every(function (x, i) { return i === 0 || neHas(w[i - 1], x); }); }) ||
    neCo(0, 1) !== 3 || neCo(0, 6) !== 0 || neCos(0, 1).toFixed(2) !== '0.96' || neCos(0, 6).toFixed(2) !== '0.50') throw new Error('node-embeddings: data');
  var M = kit('tknowledgeg-ne-');
  var neNodes = NE_N.map(function (_, i) { return 'n' + i; }).join(' ');
  var neEdges = NE_E.map(function (e) { return 'e' + e[0] + e[1]; }).join(' ');
  var nePts = NE_N.map(function (_, i) { return 'p' + i; }).join(' ');
  var NE_BASE = 'cap ' + neNodes + ' ' + neEdges;
  var neX = function (v) { return 480 + v[0] * 280; }, neY = function (v) { return 300 - v[1] * 240; };
  var neWalk = function (k) {
    return '<span class="tknowledgeg-wk">' + NE_W[k].map(function (i) { return '<i class="' + (i < 4 ? 'blue' : 'green') + '">' + NE_N[i][0] + '</i>'; }).join('') + '</span>';
  };
  var neTone = function (a) {
    NE_N.forEach(function (_, i) { M.tone(a, 'n' + i, i < 4 ? 'blue' : 'green'); M.tone(a, 'p' + i, i < 4 ? 'blue' : 'green'); });
    M.cls(a, neNodes + ' ' + nePts, 'hot', false); M.tone(a, neEdges, 'gray'); M.tone(a, 'e34', 'amber');
  };
  var neNote = function (a, tone, html) { M.tone(a, 'nt', tone); a.text('tknowledgeg-ne-ntt', html); };

  S.push({
    level: 'adv', id: 'node-embeddings', title: 'Node Embeddings from Random Walks', pillar: 'Embeddings', file: 'deepwalk.py',
    tag: 'Turn each node into a <b>vector</b> so machine learning can use it. Random walks become “sentences”, and nodes that appear together get <b>similar vectors</b>.',
    code: [
      '# Kumo Logistics chat graph · DeepWalk-style embeddings',
      'import random',
      'G = {"Aki": ["Ben", "Cho"], "Ben": ["Aki", "Cho", "Dai"],',
      '     "Cho": ["Aki", "Ben", "Dai"], "Dai": ["Ben", "Cho", "Eri"],',
      '     "Eri": ["Dai", "Fumi", "Gen"]}   # ... 8 people, 11 edges',
      'def walk(start, length=5):',
      '    path = [start]',
      '    while len(path) < length:',
      '        path.append(random.choice(G[path[-1]]))',
      '    return path',
      'walks = [walk(n) for n in G for _ in range(10)]   # "sentences"',
      'from collections import Counter',
      'pairs = Counter()',
      'for w in walks:                      # window = 2',
      '    for i, u in enumerate(w):',
      '        for v in w[i + 1:i + 3]: pairs[frozenset((u, v))] += 1',
      '# skip-gram (word2vec) turns shared context into vectors:',
      '# from gensim.models import Word2Vec',
      '# vec = Word2Vec(walks, vector_size=64, window=2, sg=1, min_count=1).wv',
      'import math',
      'def cos(a, b):',
      '    dot = sum(x * y for x, y in zip(a, b))',
      '    return dot / (math.hypot(*a) * math.hypot(*b))',
      'vec = {"Aki": (0.90, 0.15), "Ben": (0.85, 0.40), "Gen": (0.35, 0.95)}',
      'print(round(cos(vec["Aki"], vec["Ben"]), 2))   # 0.96',
      'print(round(cos(vec["Aki"], vec["Gen"]), 2))   # 0.5'
    ].join('\n'),
    html: svg(NE_E.map(function (e) { var A = NE_N[e[0]], B = NE_N[e[1]]; return M.edge('e' + e[0] + e[1], A[1], A[2], B[1], B[2], { tone: 'gray' }); }).join('') +
      M.path('ax', 'M 470 304 L 770 304 M 470 304 L 470 48', { tone: 'gray' }) +
      M.path('r0', 'M 470 304 L ' + neX(NE_V[0]) + ' ' + neY(NE_V[0]), { tone: 'blue', dir: true }) +
      M.path('r1', 'M 470 304 L ' + neX(NE_V[1]) + ' ' + neY(NE_V[1]), { tone: 'blue', dir: true }) +
      M.path('r6', 'M 470 304 L ' + neX(NE_V[6]) + ' ' + neY(NE_V[6]), { tone: 'green', dir: true })) +
      M.item('cap', 20, 14, 'Who chats with whom · two teams, one <b>bridge</b>', { cls: 'label' }) +
      NE_N.map(function (n, i) { return M.node('n' + i, n[1], n[2], n[0], { tone: i < 4 ? 'blue' : 'green' }); }).join('') +
      M.box('wk', 20, 292, 430, '<div class="hd">Random walks</div>' + NE_W.map(function (_, k) { return '<div id="tknowledgeg-ne-w' + k + '">' + neWalk(k) + '</div>'; }).join(''), { tone: 'purple' }) +
      M.item('pl', 470, 14, 'Embedding space (2-D, illustrative)', { cls: 'label' }) +
      NE_N.map(function (n, i) { return M.item('p' + i, neX(NE_V[i]) - 5, neY(NE_V[i]) - 5, '<i></i><span>' + n[0] + '</span>', { cls: 'tknowledgeg-pt ' + (i < 4 ? 'blue' : 'green') }); }).join('') +
      M.box('cs', 470, 318, 310, '<div class="field"><i>cos(Aki, Ben)</i><b>0.96</b></div><div class="field"><i>cos(Aki, Gen)</i><b>0.50</b></div>', { tone: 'amber' }) +
      M.box('nt', 470, 318, 310, '<span id="tknowledgeg-ne-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      M.moral('mo', 'Nodes that share neighbourhoods get vectors that point the same way'),
    steps: [
      { line: [0, 2, 3, 4], say: 'Eight people in two teams, joined by one <b>bridge</b> edge (Dai–Eri). A model cannot read a graph directly; it needs numbers for every node.', run: function (a) {
        M.paint(a, NE_BASE); neTone(a);
      }, wait: 3600 },
      { line: [5, 6, 7, 8, 9], say: 'A <b>random walk</b> starts at a node and hops to a random neighbour, again and again. Walk 1: Aki → Ben → Dai → Cho → Aki.', run: function (a) {
        M.paint(a, NE_BASE + ' wk'); neTone(a);
        [0, 1, 2, 3].forEach(function (k) { if (k > 0) a.add('tknowledgeg-ne-w' + k, 'dim'); else a.rm('tknowledgeg-ne-w' + k, 'dim'); });
        M.tone(a, 'e01 e13 e23 e02', 'amber'); M.cls(a, 'n0', 'hot', true);
      }, wait: 3800 },
      { line: [10], say: 'Many walks from every node. Each walk is a list of node names, just like a <b>sentence</b> is a list of words. Walks rarely cross the bridge.', run: function (a) {
        M.paint(a, NE_BASE + ' wk'); neTone(a); a.rm('tknowledgeg-ne-w0 tknowledgeg-ne-w1 tknowledgeg-ne-w2 tknowledgeg-ne-w3', 'dim');
      }, wait: 3600 },
      { line: [11, 12, 13, 14, 15], say: 'Count which nodes appear <b>near each other</b>, within 2 steps. Aki and Ben appear together <b>3 times</b> in these walks; Aki and Gen never do.', run: function (a) {
        M.paint(a, NE_BASE + ' wk nt'); neTone(a); a.rm('tknowledgeg-ne-w0 tknowledgeg-ne-w1 tknowledgeg-ne-w2 tknowledgeg-ne-w3', 'dim');
        M.tone(a, 'n0 n1', 'amber');
        neNote(a, 'amber', 'Context window = 2: each node “sees” the next two nodes of its walk. Co-occurrence is the signal the model learns from.');
      }, wait: 4000 },
      { line: [16, 17, 18], say: '<b>Skip-gram</b>, the word2vec method, learns one vector per node so that nodes sharing context score high together. Real embeddings have 64 or more numbers; we draw 2.', run: function (a) {
        M.paint(a, NE_BASE + ' wk pl ax'); neTone(a);
      }, wait: 4000 },
      { line: [18], say: 'After training, each team forms its own <b>cluster</b>. Dai and Eri, the bridge, sit between the two groups.', run: function (a) {
        M.paint(a, NE_BASE + ' wk pl ax ' + nePts); neTone(a); M.tone(a, 'p3 p4', 'amber');
      }, wait: 3600 },
      { line: [19, 20, 21, 22, 23, 24, 25], say: '<b>Cosine similarity</b> compares directions: Aki and Ben score <b>0.96</b>, Aki and Gen only <b>0.50</b>. Close in the graph, close in vector space.', run: function (a) {
        M.paint(a, NE_BASE + ' pl ax cs r0 r1 r6 ' + nePts); neTone(a); M.cls(a, 'p0 p1 p6', 'hot', true);
      }, wait: 4000 },
      { line: [23], say: 'The vectors become <b>features</b>: nearest neighbours for recommendations, or input to a classifier. But a new node has no vector until you train again.', run: function (a) {
        M.paint(a, NE_BASE + ' pl ax nt ' + nePts); neTone(a);
        neNote(a, 'purple', 'DeepWalk and node2vec are <b>transductive</b>: they only embed nodes seen in training, and they ignore node attributes. GNNs (next lesson) fix both.');
      }, wait: 4200 },
      { line: [0], say: 'Walks, co-occurrence, vectors: graph structure turned into numbers.', run: function (a) {
        M.paint(a, NE_BASE + ' pl ax mo ' + nePts); neTone(a);
      }, wait: 3600 }
    ]
  });

  /* ======================= 8. GNN message passing ======================= */
  var MP_N = [['Mule', 80, 180], ['Pia', 220, 95], ['Quin', 220, 285], ['Ryo', 360, 145], ['Sato', 460, 255]];
  var MP_E = [[0, 1], [0, 2], [1, 2], [1, 3], [3, 4]];
  var mpNb = MP_N.map(function (_, i) { var r = []; MP_E.forEach(function (e) { if (e[0] === i) r.push(e[1]); if (e[1] === i) r.push(e[0]); }); return r; });
  var mpLayer = function (h) { return h.map(function (v, i) { var m = mpNb[i].reduce(function (s, u) { return s + h[u]; }, 0) / mpNb[i].length; return 0.5 * v + 0.5 * m; }); };
  var MP_H = [[1, 0, 0, 0, 0]];
  for (var mk = 0; mk < 10; mk++) MP_H.push(mpLayer(MP_H[mk]));
  var mf = function (v) { return v.toFixed(2); };
  if (MP_H[1].map(mf).join() !== '0.50,0.17,0.25,0.00,0.00' || MP_H[2].map(mf).join() !== '0.35,0.21,0.29,0.04,0.00' ||
    MP_H[10].map(mf).join() !== '0.22,0.21,0.22,0.17,0.15') throw new Error('message-passing: data');
  var N = kit('tknowledgeg-mp-');
  var mpNodes = MP_N.map(function (_, i) { return 'n' + i; }).join(' ');
  var mpEdges = MP_E.map(function (e) { return 'e' + e[0] + e[1]; }).join(' ');
  var MP_BASE = 'cap ' + mpNodes + ' ' + mpEdges;
  var mpTable = function () {
    return '<div class="hd">Value per layer</div><table class="tknowledgeg-tb"><tr><th>Node</th><th class="r">h⁰</th><th class="r">h¹</th><th class="r">h²</th></tr>' +
      MP_N.map(function (n, i) { return '<tr id="tknowledgeg-mp-r' + i + '"><td>' + n[0] + '</td>' + [0, 1, 2].map(function (k) { return '<td class="r" id="tknowledgeg-mp-c' + i + k + '">–</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  };
  /* show columns 0..upto; badge = values of layer L (or of MP_H[L] when L is a number) */
  var mpState = function (a, upto, L) {
    MP_N.forEach(function (_, i) {
      [0, 1, 2].forEach(function (k) { a.text('tknowledgeg-mp-c' + i + k, k <= upto ? mf(MP_H[k][i]) : '–'); });
      N.val(a, 'n' + i, mf(MP_H[L][i]));
      var v = MP_H[L][i];
      N.tone(a, 'n' + i, v >= 0.3 ? 'red' : v > 0.001 ? 'amber' : 'gray');
      a.rm('tknowledgeg-mp-r' + i, 'on');
    });
    N.cls(a, mpNodes, 'hot', false); N.tone(a, mpEdges, 'gray');
  };
  var mpNote = function (a, tone, html) { N.tone(a, 'nt', tone); a.text('tknowledgeg-mp-ntt', html); };

  S.push({
    level: 'adv', id: 'message-passing', title: 'GNN Message Passing', pillar: 'Graph neural networks', file: 'message_passing.py',
    tag: 'A graph neural network updates every node from its <b>neighbours</b>, layer by layer. After k layers a node has heard from everything up to <b>k hops</b> away.',
    code: [
      '# PayNami accounts · one feature per node: 1.0 = confirmed mule',
      'G = {"Mule": ["Pia", "Quin"], "Pia": ["Mule", "Quin", "Ryo"],',
      '     "Quin": ["Mule", "Pia"], "Ryo": ["Pia", "Sato"], "Sato": ["Ryo"]}',
      'h = {"Mule": 1.0, "Pia": 0.0, "Quin": 0.0, "Ryo": 0.0, "Sato": 0.0}',
      'def layer(h):',
      '    out = {}',
      '    for v, nbrs in G.items():',
      '        msg = sum(h[u] for u in nbrs) / len(nbrs)   # aggregate: mean',
      '        out[v] = 0.5 * h[v] + 0.5 * msg              # update',
      '    return out',
      'h1 = layer(h)    # Mule 0.5, Pia 0.17, Quin 0.25, Ryo 0.0',
      'h2 = layer(h1)   # Ryo 0.04: two hops away now',
      '# a real GNN layer learns the weights and uses vectors:',
      '#   h_v = relu(W_self @ h_v + W_nbr @ mean(h_u for u in N(v)))',
      'for _ in range(8): h2 = layer(h2)   # 10 layers: all 0.15-0.22'
    ].join('\n'),
    html: svg(MP_E.map(function (e) { var A = MP_N[e[0]], B = MP_N[e[1]]; return N.edge('e' + e[0] + e[1], A[1], A[2], B[1], B[2], { tone: 'gray' }); }).join('')) +
      N.item('cap', 20, 14, 'PayNami · accounts that sent money to each other', { cls: 'label' }) +
      MP_N.map(function (n, i) { return N.node('n' + i, n[1], n[2], n[0], { tone: 'gray' }); }).join('') +
      N.item('rg1', -105, -5, '<i>1 hop</i>', { w: 370, h: 370, cls: 'tknowledgeg-ring' }) +
      N.item('rg2', -230, -130, '<i>2 hops</i>', { w: 620, h: 620, cls: 'tknowledgeg-ring' }) +
      N.box('tb', 520, 14, 265, mpTable(), { tone: 'blue' }) +
      N.box('fm', 20, 330, 470, '<div class="tknowledgeg-mono" id="tknowledgeg-mp-fmt">h¹ = 0.5 × h⁰ + 0.5 × mean(neighbours’ h⁰)</div>', { tone: 'purple' }) +
      N.box('nt', 520, 220, 265, '<span id="tknowledgeg-mp-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      N.moral('mo', 'Each layer is one hop of gossip: use a few, not many'),
    steps: [
      { line: [0, 1, 2, 3], say: 'Five PayNami accounts and who sent money to whom. One feature per node: <b>1.0</b> for a confirmed money mule, 0.0 for the rest.', run: function (a) {
        N.paint(a, MP_BASE + ' tb'); mpState(a, 0, 0);
      }, wait: 3600 },
      { line: [6, 7], say: '<b>Message passing</b>: every node collects the values of its neighbours. Pia hears from Mule, Quin and Ryo.', run: function (a) {
        N.paint(a, MP_BASE + ' tb'); mpState(a, 0, 0); N.tone(a, 'e01 e12 e13', 'amber'); N.cls(a, 'n1', 'hot', true);
        a.send('tknowledgeg-mp-n0', 'tknowledgeg-mp-n1', '1.0'); a.send('tknowledgeg-mp-n2', 'tknowledgeg-mp-n1', '0.0'); a.send('tknowledgeg-mp-n3', 'tknowledgeg-mp-n1', '0.0');
      }, wait: 3600 },
      { line: [7], say: '<b>Aggregate</b> the messages with an order-free function such as the mean: Pia gets (1.0 + 0.0 + 0.0) ÷ 3 = <b>0.33</b>.', run: function (a) {
        N.paint(a, MP_BASE + ' tb fm'); mpState(a, 0, 0); N.tone(a, 'e01 e12 e13', 'amber'); N.cls(a, 'n1', 'hot', true);
        a.text('tknowledgeg-mp-fmt', 'mean(Pia’s neighbours) = (1.0 + 0.0 + 0.0) ÷ 3 = 0.33');
      }, wait: 3800 },
      { line: [8, 9, 10], say: '<b>Update</b>: mix the node’s own value with the message, half and half. After layer 1, Pia is 0.17, Quin 0.25, and Mule drops to 0.50.', run: function (a) {
        N.paint(a, MP_BASE + ' tb fm'); mpState(a, 1, 1);
        a.text('tknowledgeg-mp-fmt', 'h¹ = 0.5 × h⁰ + 0.5 × mean(neighbours’ h⁰)');
      }, wait: 3800 },
      { line: [11], say: 'Layer 2 repeats the same step on the new values. Now Ryo, <b>two hops</b> from Mule, picks up a small signal: 0.04.', run: function (a) {
        N.paint(a, MP_BASE + ' tb fm'); mpState(a, 2, 2); N.tone(a, 'e01 e13', 'amber'); N.cls(a, 'n3', 'hot', true);
        a.text('tknowledgeg-mp-fmt', 'h² = 0.5 × h¹ + 0.5 × mean(neighbours’ h¹)');
      }, wait: 3600 },
      { line: [10, 11], say: 'Sato is still 0.00: it is <b>three hops</b> away. With k layers a node only sees its k-hop neighbourhood, its <b>receptive field</b>.', run: function (a) {
        N.paint(a, MP_BASE + ' tb rg1 rg2'); mpState(a, 2, 2);
      }, wait: 3800 },
      { line: [12, 13], say: 'A real GNN uses <b>vectors</b>, <b>learned</b> weight matrices and a nonlinearity. The same weights are shared by every node, so the model also works on nodes it never saw.', run: function (a) {
        N.paint(a, MP_BASE + ' tb fm nt'); mpState(a, 2, 2);
        a.text('tknowledgeg-mp-fmt', 'h_v = relu(W_self · h_v + W_nbr · mean(h_u))');
        mpNote(a, 'purple', 'GCN, GraphSAGE and GAT differ mainly in how they aggregate: weighted by degree, sampled neighbours, or attention weights.');
      }, wait: 4400 },
      { line: [14], say: 'Too many layers blur everything. After 10 layers the values are 0.22, 0.21, 0.22, 0.17 and 0.15: the mule no longer stands out. This is <b>over-smoothing</b>.', run: function (a) {
        N.paint(a, MP_BASE + ' tb nt'); mpState(a, 2, 10);
        mpNote(a, 'red', 'Most GNNs use <b>2–3 layers</b>. To reach further, add skip connections or features such as PageRank instead of stacking layers.');
      }, wait: 4400 },
      { line: [0], say: 'Collect, aggregate, update: that loop is the heart of every graph neural network.', run: function (a) {
        N.paint(a, MP_BASE + ' tb mo'); mpState(a, 2, 2);
      }, wait: 3600 }
    ]
  });

  /* ======================= 9. Link prediction ======================= */
  var LP_N = [['Ann', 70, 90], ['Bo', 70, 300], ['Cy', 200, 250], ['Di', 330, 90], ['Ed', 440, 250], ['Flo', 330, 340]];
  var LP_TR = [[0, 1], [1, 2], [0, 3], [2, 3], [3, 4], [2, 5], [4, 5], [0, 2]];
  var LP_TE = [[1, 3], [2, 4]];
  var lpNb = LP_N.map(function (_, i) { var r = []; LP_TR.forEach(function (e) { if (e[0] === i) r.push(e[1]); if (e[1] === i) r.push(e[0]); }); return r; });
  var lpIsTr = function (u, v) { return LP_TR.some(function (e) { return (e[0] === u && e[1] === v) || (e[0] === v && e[1] === u); }); };
  var LP_C = [];
  LP_N.forEach(function (_, u) {
    LP_N.forEach(function (_, v) {
      if (u >= v || lpIsTr(u, v)) return;
      var cn = lpNb[u].filter(function (z) { return lpNb[v].indexOf(z) >= 0; });
      var un = lpNb[u].concat(lpNb[v].filter(function (z) { return lpNb[u].indexOf(z) < 0; }));
      LP_C.push({ u: u, v: v, cn: cn, j: cn.length / un.length, hit: LP_TE.some(function (e) { return e[0] === u && e[1] === v; }) });
    });
  });
  LP_C.sort(function (p, q) { return q.cn.length - p.cn.length || q.j - p.j; });
  var LP_HITS3 = LP_C.slice(0, 3).filter(function (c) { return c.hit; }).length, LP_HITS2 = LP_C.slice(0, 2).filter(function (c) { return c.hit; }).length;
  var lpName = function (c) { return LP_N[c.u][0] + '–' + LP_N[c.v][0]; };
  if (LP_C.length !== 7 || LP_C.slice(0, 3).map(lpName).join() !== 'Bo–Di,Di–Flo,Cy–Ed' || LP_HITS3 !== 2 || LP_HITS2 !== 1 ||
    LP_C[0].cn.join() !== '0,2' || LP_C[0].j.toFixed(2) !== '0.67' || LP_C[2].j.toFixed(2) !== '0.50') throw new Error('link-prediction: data');
  var L = kit('tknowledgeg-lp-');
  var lpNodes = LP_N.map(function (_, i) { return 'n' + i; }).join(' ');
  var lpTr = LP_TR.map(function (e) { return 'e' + e[0] + e[1]; }).join(' ');
  var lpTe = LP_TE.map(function (e) { return 't' + e[0] + e[1]; }).join(' ');
  var LP_BASE = 'cap ' + lpNodes + ' ' + lpTr;
  var lpTable = function () {
    return '<div class="hd">Candidate pairs, ranked</div><table class="tknowledgeg-tb"><tr><th>Pair</th><th class="r">Common</th><th class="r">Jaccard</th><th class="r">Hidden?</th></tr>' +
      LP_C.map(function (c, k) {
        return '<tr id="tknowledgeg-lp-r' + k + '"><td>' + lpName(c) + '</td><td class="r">' + c.cn.length + '</td><td class="r">' + c.j.toFixed(2) + '</td><td class="r" id="tknowledgeg-lp-h' + k + '"></td></tr>';
      }).join('') + '</table>';
  };
  /* top: rows marked as predictions (0 = none); reveal: show the hidden-edge column */
  var lpRows = function (a, top, reveal) {
    LP_C.forEach(function (c, k) {
      var id = 'tknowledgeg-lp-r' + k;
      a.rm(id, 'ok bad on dim');
      if (top && k < top) a.add(id, reveal ? (c.hit ? 'ok' : 'bad') : 'on');
      else if (top) a.add(id, 'dim');
      a.text('tknowledgeg-lp-h' + k, reveal ? (c.hit ? 'yes' : '–') : '');
    });
  };
  var lpTone = function (a) { L.tone(a, lpNodes, 'blue'); L.cls(a, lpNodes, 'hot', false); L.tone(a, lpTr, 'gray'); L.tone(a, lpTe, 'red'); L.cls(a, lpTe, 'faint', false); L.cls(a, lpTe, 'dash', true); };
  var lpNote = function (a, tone, html) { L.tone(a, 'nt', tone); a.text('tknowledgeg-lp-ntt', html); };

  S.push({
    level: 'adv', id: 'link-prediction', title: 'Link Prediction and Honest Evaluation', pillar: 'Link prediction', file: 'link_pred.py',
    tag: 'Predict which edges are <b>missing</b> or will appear next. Score candidate pairs, rank them, and test only on edges the model <b>never saw</b>.',
    code: [
      '# Tomo app friendships · predict who connects next',
      'from itertools import combinations',
      'E = {("Ann","Bo"), ("Bo","Cy"), ("Ann","Di"), ("Cy","Di"), ("Di","Ed"),',
      '     ("Cy","Flo"), ("Ed","Flo"), ("Ann","Cy"), ("Bo","Di"), ("Cy","Ed")}',
      'test = {("Bo","Di"), ("Cy","Ed")}          # hidden from the model',
      'train = E - test',
      'nb = {}',
      'for u, v in train: nb.setdefault(u, set()).add(v); nb.setdefault(v, set()).add(u)',
      'people = sorted(nb)',
      'cands = [p for p in combinations(people, 2)',
      '         if p not in train and p[::-1] not in train]   # 7 pairs',
      'def score(u, v):',
      '    cn = len(nb[u] & nb[v])                 # common neighbours',
      '    return cn, cn / len(nb[u] | nb[v])      # tie-break: Jaccard',
      'ranked = sorted(cands, key=lambda p: score(*p), reverse=True)',
      'top = ranked[:3]                          # Bo-Di, Di-Flo, Cy-Ed',
      'hits = sum(p in test for p in top)',
      'print(hits / 3, hits / len(test))         # precision@3 0.67, recall@3 1.0'
    ].join('\n'),
    html: svg(LP_TR.map(function (e) { var A = LP_N[e[0]], B = LP_N[e[1]]; return L.edge('e' + e[0] + e[1], A[1], A[2], B[1], B[2], { tone: 'gray' }); }).join('') +
      LP_TE.map(function (e) { var A = LP_N[e[0]], B = LP_N[e[1]]; return L.edge('t' + e[0] + e[1], A[1], A[2], B[1], B[2], { tone: 'red' }); }).join('') +
      L.edge('df', LP_N[3][1], LP_N[3][2], LP_N[5][1], LP_N[5][2], { tone: 'amber', cls: 'dash' })) +
      L.item('cap', 20, 14, 'Tomo app · who is friends with whom', { cls: 'label' }) +
      LP_N.map(function (n, i) { return L.node('n' + i, n[1], n[2], n[0], { tone: 'blue' }); }).join('') +
      L.box('tb', 500, 14, 285, lpTable(), { tone: 'blue' }) +
      L.box('mt', 500, 238, 285, '<div class="field"><i>precision@2</i><b>1 / 2 = 0.50</b></div><div class="field"><i>precision@3</i><b>2 / 3 = 0.67</b></div>' +
        '<div class="field"><i>recall@3</i><b>2 / 2 = 1.00</b></div>', { tone: 'green' }) +
      L.box('nt', 500, 238, 285, '<span id="tknowledgeg-lp-ntt"></span>', { cls: 'tknowledgeg-note' }) +
      L.moral('mo', 'Hide real edges, predict them back, and never let the model peek'),
    steps: [
      { line: [0, 2, 3], say: 'Six users of the Tomo app and their <b>10 friendships</b>. The product team wants “people you may know”: which pairs are likely to connect?', run: function (a) {
        L.paint(a, LP_BASE + ' ' + lpTe); lpTone(a); L.tone(a, lpTe, 'gray'); L.cls(a, lpTe, 'dash', false);
      }, wait: 3600 },
      { line: [4, 5], say: 'To test honestly, <b>hide</b> 2 real edges (Bo–Di and Cy–Ed) before doing anything else. The model works on the other 8; the hidden ones are the exam.', run: function (a) {
        L.paint(a, LP_BASE + ' ' + lpTe); lpTone(a); L.cls(a, lpTe, 'faint', true);
      }, wait: 3800 },
      { line: [6, 7, 8, 9, 10], say: '6 users give 15 possible pairs. 8 are already friends in the training graph, so <b>7 candidate pairs</b> are left to score.', run: function (a) {
        L.paint(a, LP_BASE); lpTone(a);
      }, wait: 3400 },
      { line: [11, 12], say: 'A simple score: <b>common neighbours</b>. Bo and Di share two friends, Ann and Cy. Friends of friends often become friends.', run: function (a) {
        L.paint(a, LP_BASE); lpTone(a); L.tone(a, 'n1 n3', 'amber'); L.tone(a, 'n0 n2', 'green'); L.cls(a, 'n0 n2', 'hot', true);
        L.tone(a, 'e01 e03 e12 e23', 'green');
      }, wait: 3800 },
      { line: [13, 14], say: 'Score all 7 pairs and rank them. Ties on common neighbours are broken by <b>Jaccard</b>: shared friends ÷ all friends of the two.', run: function (a) {
        L.paint(a, LP_BASE + ' tb'); lpTone(a); lpRows(a, 0, false);
      }, wait: 3800 },
      { line: [15], say: 'Take the <b>top 3</b> as predictions: Bo–Di, Di–Flo and Cy–Ed.', run: function (a) {
        L.paint(a, LP_BASE + ' tb df'); lpTone(a); lpRows(a, 3, false);
        L.tone(a, 'df', 'amber');
      }, wait: 3200 },
      { line: [16, 17], say: 'Now open the exam: Bo–Di and Cy–Ed were the hidden edges. Two hits in three guesses: <b>precision@3 = 0.67</b>, and both hidden edges were found, so <b>recall@3 = 1.0</b>.', run: function (a) {
        L.paint(a, LP_BASE + ' tb mt df ' + lpTe); lpTone(a); lpRows(a, 3, true); L.tone(a, lpTe, 'green');
      }, wait: 4400 },
      { line: [4, 5], say: 'The classic mistake is <b>leakage</b>: building features or embeddings on the full graph, test edges included. The model then sees the answers, and offline scores look far better than real life.', run: function (a) {
        L.paint(a, LP_BASE + ' tb nt ' + lpTe); lpTone(a); lpRows(a, 3, true);
        lpNote(a, 'red', 'For live products, split by <b>time</b>: learn from edges made before a date, test on edges made after it. Also sample negative pairs fairly.');
      }, wait: 4600 },
      { line: [0], say: 'Common neighbours is a strong baseline. GNN models must beat it on the same honest split.', run: function (a) {
        L.paint(a, LP_BASE + ' tb mt mo ' + lpTe); lpTone(a); lpRows(a, 3, true); L.tone(a, lpTe, 'green');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'node-embeddings': {
      facts: [
        ['Node embedding', 'A vector per node; similar nodes get similar vectors'],
        ['Random walk', 'A path made by repeatedly stepping to a random neighbour'],
        ['DeepWalk', 'Uniform random walks + skip-gram (word2vec)'],
        ['node2vec', 'Biased walks (parameters p, q) that mix local and wider exploration'],
        ['Cosine similarity', 'Dot product ÷ lengths; 1 = same direction, 0 = unrelated'],
        ['Transductive', 'Only nodes present at training time get a vector']
      ],
      pitfalls: [
        'Expecting a vector for a brand-new node without retraining (DeepWalk and node2vec cannot do this).',
        'Comparing vectors from two separate training runs: their axes are not aligned.',
        'Too few or too short walks, so rare nodes get noisy vectors.'
      ],
      uses: [
        'Nearest-neighbour recommendations: similar products, people or documents.',
        'Features for classifiers, such as churn or fraud models.',
        'Clustering nodes into communities and plotting a large graph in 2-D.'
      ],
      interview: [
        { q: 'How does DeepWalk turn a graph into vectors?', a: 'It runs many short random walks, treats each walk as a sentence of node ids, and trains skip-gram so that nodes appearing near each other in walks get similar vectors.' },
        { q: 'What is the main limitation of walk-based embeddings?', a: 'They are transductive and ignore node attributes: a new node has no vector until retraining, and two nodes with similar features but no shared neighbourhood stay far apart. GNNs address both.' }
      ]
    },
    'message-passing': {
      facts: [
        ['Message passing', 'Each layer: collect neighbour states, aggregate, update the node'],
        ['Aggregation', 'An order-free function such as sum, mean or max (or attention weights)'],
        ['Receptive field', 'k layers let a node use information from up to k hops away'],
        ['Inductive', 'Shared weights let the model score nodes and graphs it never saw'],
        ['GCN / GraphSAGE / GAT', 'Degree-weighted mean / sampled neighbours / learned attention'],
        ['Over-smoothing', 'With many layers all node states become alike']
      ],
      pitfalls: [
        'Stacking many layers to reach far nodes, which over-smooths and slows training.',
        'Hub nodes with huge degree that blow up memory; sample neighbours instead.',
        'Label leakage: a node’s own label is passed back to it through its neighbours’ messages.'
      ],
      uses: [
        'Fraud and money-mule detection on payment graphs.',
        'Molecule property prediction, where atoms are nodes and bonds are edges.',
        'Recommendations on user–item graphs (for example GraphSAGE-style models).'
      ],
      interview: [
        { q: 'Why must the aggregation function be order-free?', a: 'A node’s neighbours have no natural order. Sum, mean or max give the same result for any order, so the output does not depend on how the edges were stored.' },
        { q: 'What is over-smoothing and how do you limit it?', a: 'Repeated averaging makes all node states converge, so nodes can no longer be told apart. Use few layers (2–3), skip or residual connections, normalisation, or add global features instead of depth.' }
      ]
    },
    'link-prediction': {
      facts: [
        ['Link prediction', 'Scoring pairs of nodes for a missing or future edge'],
        ['Common neighbours', 'Number of shared neighbours; a strong, simple baseline'],
        ['Jaccard', 'Shared neighbours ÷ all neighbours of the pair'],
        ['Adamic–Adar', 'Like common neighbours, but rare shared neighbours count more'],
        ['Precision@k / recall@k', 'Hits among the top k / share of hidden edges found in the top k'],
        ['Temporal split', 'Train on edges before a date, test on edges after it']
      ],
      pitfalls: [
        'Leaving test edges in the graph while computing features or embeddings (leakage).',
        'Sampling “negative” pairs that are far too easy, so the model looks better than it is.',
        'Reporting accuracy on a set where almost all pairs are negatives; use ranking metrics.'
      ],
      uses: [
        '“People you may know” and product recommendations.',
        'Completing a knowledge graph: suggesting facts that are probably true but missing.',
        'Predicting interactions between drugs and proteins for further testing.'
      ],
      interview: [
        { q: 'How would you evaluate a link-prediction model honestly?', a: 'Hide a set of real edges (ideally the newest ones, a temporal split), build every feature and embedding without them, score the hidden edges against sampled non-edges, and report ranking metrics such as precision@k, recall@k or MRR against a simple baseline like common neighbours.' },
        { q: 'Why is common neighbours often hard to beat?', a: 'Many networks close triangles: friends of friends become friends. Common neighbours captures exactly that signal, cheaply, so a complex model must show a clear gain over it.' }
      ]
    }
  });
})();
