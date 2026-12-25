/* Vector Databases track: Foundations lessons (level 'core'): embeddings as points, cosine vs dot vs L2,
 * brute-force kNN. Also defines window.VDB, the small stage kit the other three level files reuse.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (kit.paint shows exactly the listed items and resets tones, positions
 * and changing text), so jumping lands on the same picture as playback. Numbers on stage come from the fixed
 * data below; a check throws if they drift. Every class and id starts with vdb- (CSS: core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var TONES = 'gray blue green red amber purple';
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  window.VDB = {
    TONES: TONES,
    comma: comma,
    /* fmt('{0} of {1}', a, b): whole sentences stay one string, so translations can reorder them */
    fmt: function (s) {
      var args = arguments;
      return s.replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; });
    },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    kit: function () {
      var items = [], wires = [], dyns = [], base = {};
      var k = {};
      k.I = function (id, x, y, html, o) {
        o = o || {};
        items.push(id); base[id] = { x: x, y: y, tone: o.tone || '' };
        return LL.item(id, x, y, html, { w: o.w, h: o.h, style: o.style, cls: [o.cls, o.tone, 'hidden'].filter(Boolean).join(' ') });
      };
      k.wire = function (id, d, o) { wires.push(id); return LL.wire(id, d, o); };
      k.arc = function (id, d) { wires.push(id); return '<path id="' + id + '" class="vdb-arc" d="' + d + '"/>'; };
      k.dyn = function (id, html, cls) {
        dyns.push([id, html]);
        return '<span id="' + id + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + html + '</span>';
      };
      k.bar = function (id) { dyns.push([id, null]); return '<span class="vdb-bar"><i id="' + id + '"></i></span>'; };
      k.paint = function (a, shown) {
        var on = [].concat(shown || []).join(' ').split(/\s+/).filter(Boolean);
        var has = function (id) { return on.indexOf(id) >= 0; };
        var offI = items.filter(function (id) { return !has(id); }), onI = items.filter(has);
        var offW = wires.filter(function (id) { return !has(id); }), onW = wires.filter(has);
        if (offI.length) a.hide(offI);
        if (onI.length) a.show(onI);
        items.forEach(function (id) {
          var b = base[id];
          a.rm(id, TONES + ' glow dim');
          if (b.tone) a.add(id, b.tone);
          a.move(id, b.x, b.y);
        });
        if (offW.length) a.rm(offW, 'drawn');
        if (onW.length) a.add(onW, 'drawn');
        dyns.forEach(function (d) { if (d[1] === null) a.css(d[0], 'width', '0%'); else a.text(d[0], d[1]); });
      };
      k.tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
      return k;
    }
  };

  var V = window.VDB, fmt = V.fmt, range = V.range;
  var moral = function (K, id, text) { return K.I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); };
  var S = [];

  /* plane geometry shared by lessons 1 and 2: grid units -> stage px */
  var PL = { x: 20, y: 14, w: 380, h: 372 };

  /* ======================= 1. Embeddings as points ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var X0 = 40, Y0 = 368, U = 34;
    var px = function (p) { return [X0 + p[0] * U, Y0 - p[1] * U]; };
    /* text, toy 2-D vector, cluster (0 refunds, 1 sign-in, 2 shipping), label side */
    var DOCS = [
      ['refund my order', [2, 8], 0, 'up'],
      ['money back, please', [4, 9], 0, 'up'],
      ['return a broken item', [3, 6], 0, 'dn'],
      ['reset my password', [8, 3], 1, 'lft'],
      ['cannot log in', [9, 2], 1, 'dn'],
      ['when will it ship?', [7, 8], 2, 'dn']
    ];
    var QT = 'I want my money returned', QV = [3, 8];
    var CL = [['refunds', 'green', [0.3, 6.9]], ['sign-in', 'blue', [7.4, 5.0]], ['shipping', 'amber', [6.4, 9.9]]];
    var DIST = DOCS.map(function (d) { return Math.hypot(d[1][0] - QV[0], d[1][1] - QV[1]); });
    var ORD = range(DOCS.length).sort(function (i, j) { return DIST[i] - DIST[j]; });
    if (ORD.join() !== '0,1,2,5,3,4' || DIST.map(function (v) { return v.toFixed(2); }).join() !== '1.00,1.41,2.00,7.07,8.49,4.00')
      throw new Error('embeddings-as-points: data');
    var dots = range(DOCS.length).map(function (i) { return 'vdb-a-ep-p' + i; });
    var rows = range(DOCS.length).map(function (i) { return 'vdb-a-ep-r' + i; });
    var kls = range(CL.length).map(function (i) { return 'vdb-a-ep-k' + i; });
    var lines = range(3).map(function (i) { return 'vdb-a-ep-l' + i; });
    var qp = px(QV);
    var clusterTone = function (a) { DOCS.forEach(function (d, i) { K.tone(a, dots[i], CL[d[2]][1]); }); };
    var paint = K.paint;

    S.push({
      level: 'core', id: 'embeddings-as-points', title: 'Embeddings as Points', pillar: 'Embeddings', file: 'embed_points.py',
      tag: 'An embedding model turns text into a <b>vector</b>: a point in space. Texts with similar meaning land <b>close together</b>, so search becomes "find the nearest points".',
      code: [
        '# PaperKite help desk · toy 2-D embeddings',
        'import math',
        '',
        'VECS = {  # what a model would return',
        '    "refund my order":          (2, 8),',
        '    "money back, please":       (4, 9),',
        '    "return a broken item":     (3, 6),',
        '    "reset my password":        (8, 3),',
        '    "cannot log in":            (9, 2),',
        '    "when will it ship?":       (7, 8),',
        '    "I want my money returned": (3, 8)}',
        '',
        'def embed(text):  # stand-in for a model call',
        '    return VECS[text]',
        '',
        'q = embed("I want my money returned")',
        'docs = [t for t in VECS if VECS[t] != q]',
        'dist = {t: math.dist(q, embed(t)) for t in docs}',
        'for t in sorted(docs, key=dist.get)[:3]:',
        '    print(f"{dist[t]:.2f}  {t}")',
        '# 1.00  refund my order',
        '# 1.41  money back, please',
        '# 2.00  return a broken item'
      ].join('\n'),
      html: LL.svg(lines.map(function (id, r) {
        var p = px(DOCS[ORD[r]][1]);
        return K.wire(id, 'M ' + qp[0] + ' ' + qp[1] + ' L ' + p[0] + ' ' + p[1], { cls: 'vdb-w green', marker: 'none' });
      }).join('') + K.wire('vdb-a-ep-w0', 'M 605 82 L 605 112', { cls: 'vdb-w' })) +
        I('vdb-a-ep-plane', PL.x, PL.y, '<i class="vdb-ax x">dim 1 →</i><i class="vdb-ax y">↑ dim 2</i>', { w: PL.w, h: PL.h, cls: 'vdb-plane' }) +
        CL.map(function (c, i) { var p = px(c[2]); return I(kls[i], p[0], p[1], c[0], { cls: 'vdb-chip', tone: c[1] }); }).join('') +
        DOCS.map(function (d, i) { var p = px(d[1]); return I(dots[i], p[0], p[1], '<b>' + d[0] + '</b>', { cls: 'vdb-dot ' + d[3], tone: 'gray' }); }).join('') +
        I('vdb-a-ep-q', qp[0], qp[1], '<b>query</b>', { cls: 'vdb-dot vdb-q dn' }) +
        I('vdb-a-ep-txt', 440, 30, '<div class="vdb-lbl">text</div>' + K.dyn('vdb-a-ep-tv', '“refund my order”'), { w: 330, cls: 'vdb-box', tone: 'gray' }) +
        I('vdb-a-ep-emb', 440, 116, '<div class="vdb-lbl">embed(text) → vector</div>' + K.dyn('vdb-a-ep-ev', '…', 'vdb-c m'), { w: 330, cls: 'vdb-box', tone: 'purple' }) +
        I('vdb-a-ep-dn', 440, 30, 'Real vectors have <b>384, 768, 1,536</b> or more numbers. We cannot draw them, but <b>near still means similar</b>.', { w: 330, cls: 'vdb-note', tone: 'purple' }) +
        I('vdb-a-ep-rh', 440, 196, '<span class="vdb-c m" style="width:54px">dist</span><span class="vdb-c">help article</span>', { w: 330, h: 18, cls: 'vdb-row vdb-head' }) +
        ORD.map(function (i, r) {
          return I(rows[r], 440, 218 + r * 28, '<span class="vdb-c m r" style="width:44px">' + DIST[i].toFixed(2) + '</span><span class="vdb-c">' + DOCS[i][0] + '</span>', { w: 330, h: 25, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        I('vdb-a-ep-n', 440, 218, '–', { w: 330, cls: 'vdb-note' }) +
        moral(K, 'vdb-a-ep-moral', 'An embedding is a point: similar meaning sits nearby'),
      steps: [
        { line: [12, 13], say: 'Computers compare numbers, not words. An <b>embedding model</b> turns each text into a list of numbers called a <b>vector</b>.', run: function (a) {
          paint(a, 'vdb-a-ep-txt vdb-a-ep-emb');
        }, wait: 3200 },
        { line: [4, 12, 13], say: 'embed("refund my order") returns <b>[2, 8]</b>. This toy model gives just <b>two numbers</b>, so we can draw the result.', run: function (a) {
          paint(a, 'vdb-a-ep-txt vdb-a-ep-emb vdb-a-ep-w0');
          a.set('vdb-a-ep-ev', '[2, 8]');
        }, wait: 3200 },
        { line: [4], say: 'Two numbers are a <b>point</b> on a plane: 2 along, 8 up. Think of it as an address in "meaning space".', run: function (a) {
          paint(a, 'vdb-a-ep-txt vdb-a-ep-emb vdb-a-ep-w0 vdb-a-ep-plane ' + dots[0]);
          a.text('vdb-a-ep-ev', '[2, 8]');
          a.flash(dots[0]);
        }, wait: 3200 },
        { line: [4, 5, 6, 7, 8, 9], say: 'Embed every help article. Texts about the <b>same topic</b> land <b>close together</b>, even when they use different words.', run: function (a) {
          paint(a, 'vdb-a-ep-plane ' + dots.join(' '));
        }, wait: 3400 },
        { line: [4, 5, 6, 7, 8, 9], say: 'Three neighbourhoods appear: <b>refunds</b>, <b>sign-in</b> and <b>shipping</b>. The model learnt them from lots of text; nobody drew them by hand.', run: function (a) {
          paint(a, 'vdb-a-ep-plane vdb-a-ep-n ' + dots.join(' ') + ' ' + kls.join(' '));
          clusterTone(a);
          K.tone(a, 'vdb-a-ep-n', 'green');
          a.text('vdb-a-ep-n', 'Each colour is a topic. <b>Distance</b> between points stands for <b>difference in meaning</b>.');
        }, wait: 3600 },
        { line: [10, 15], say: 'A customer writes <b>“I want my money returned”</b>. Its vector [3, 8] lands in the refunds group, though it shares <b>no key word</b> with “refund my order”.', run: function (a) {
          paint(a, 'vdb-a-ep-plane vdb-a-ep-txt vdb-a-ep-emb vdb-a-ep-w0 vdb-a-ep-q ' + dots.join(' ') + ' ' + kls.join(' '));
          clusterTone(a);
          a.text('vdb-a-ep-tv', '“' + QT + '”');
          a.text('vdb-a-ep-ev', '[3, 8]');
          K.tone(a, 'vdb-a-ep-txt', 'blue');
          a.flash('vdb-a-ep-q');
        }, wait: 3800 },
        { line: [16, 17], say: 'Measure the <b>distance</b> from the query to every article. A small distance means a similar meaning.', run: function (a) {
          paint(a, 'vdb-a-ep-plane vdb-a-ep-txt vdb-a-ep-emb vdb-a-ep-w0 vdb-a-ep-q vdb-a-ep-rh ' + dots.join(' ') + ' ' + kls.join(' ') + ' ' + rows.join(' '));
          clusterTone(a);
          a.text('vdb-a-ep-tv', '“' + QT + '”');
          a.text('vdb-a-ep-ev', '[3, 8]');
          K.tone(a, 'vdb-a-ep-txt', 'blue');
        }, wait: 3200 },
        { line: [18, 19, 20, 21, 22], say: 'Keep the <b>3 nearest</b>: all three are about refunds. Finding the nearest vectors is <b>semantic search</b>.', run: function (a) {
          paint(a, 'vdb-a-ep-plane vdb-a-ep-txt vdb-a-ep-emb vdb-a-ep-w0 vdb-a-ep-q vdb-a-ep-rh ' + dots.join(' ') + ' ' + kls.join(' ') + ' ' + rows.join(' ') + ' ' + lines.join(' '));
          clusterTone(a);
          a.text('vdb-a-ep-tv', '“' + QT + '”');
          a.text('vdb-a-ep-ev', '[3, 8]');
          K.tone(a, 'vdb-a-ep-txt', 'blue');
          rows.forEach(function (id, r) { if (r < 3) { K.tone(a, id, 'green'); a.add(id, 'glow'); } else a.add(id, 'dim'); });
        }, wait: 3400 },
        { line: [0], say: 'Real models use <b>hundreds or thousands</b> of numbers per vector, but the idea is the same: <b>near means similar</b>.', run: function (a) {
          paint(a, 'vdb-a-ep-plane vdb-a-ep-dn vdb-a-ep-q vdb-a-ep-rh vdb-a-ep-moral ' + dots.join(' ') + ' ' + kls.join(' ') + ' ' + rows.join(' ') + ' ' + lines.join(' '));
          clusterTone(a);
          rows.forEach(function (id, r) { if (r < 3) K.tone(a, id, 'green'); else a.add(id, 'dim'); });
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 2. Cosine vs dot vs L2 ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var X0 = 50, Y0 = 360, U = 34, R = 5;          /* unit length drawn as R grid units */
    var px = function (p) { return [X0 + p[0] * U, Y0 - p[1] * U]; };
    var Q = [3, 4];
    var D = [['A', [6, 8]], ['B', [4, 3]], ['C', [1, 1]]];
    var len = function (v) { return Math.hypot(v[0], v[1]); };
    var dot = function (u, v) { return u[0] * v[0] + u[1] * v[1]; };
    var unit = function (v) { var n = len(v); return [v[0] / n, v[1] / n]; };
    var COS = D.map(function (d) { return dot(Q, d[1]) / (len(Q) * len(d[1])); });
    var DOT = D.map(function (d) { return dot(Q, d[1]); });
    var L2 = D.map(function (d) { return Math.hypot(d[1][0] - Q[0], d[1][1] - Q[1]); });
    var NL2 = D.map(function (d) { var u = unit(d[1]), q = unit(Q); return Math.hypot(u[0] - q[0], u[1] - q[1]); });
    var rank = function (vals, hi) { return range(3).sort(function (i, j) { return hi ? vals[j] - vals[i] : vals[i] - vals[j]; }).map(function (i) { return D[i][0]; }).join(' > '); };
    if (COS.map(function (v) { return v.toFixed(2); }).join() !== '1.00,0.96,0.99' || DOT.join() !== '50,24,7' ||
      L2.map(function (v) { return v.toFixed(2); }).join() !== '5.00,1.41,3.61' || NL2.map(function (v) { return v.toFixed(2); }).join() !== '0.00,0.28,0.14' ||
      rank(COS, 1) !== 'A > C > B' || rank(DOT, 1) !== 'A > B > C' || rank(L2, 0) !== 'B > C > A' || rank(NL2, 0) !== 'A > C > B' ||
      Math.abs(NL2[1] * NL2[1] - (2 - 2 * COS[1])) > 1e-12) throw new Error('distance-metrics: data');
    var O = X0 + ' ' + Y0;
    var raw = ['q'].concat(D.map(function (d) { return d[0]; })).map(function (n) { return 'vdb-a-dm-a' + n; });
    var nrm = ['q', 'A', 'B', 'C'].map(function (n) { return 'vdb-a-dm-u' + n; });
    var VEC = [Q].concat(D.map(function (d) { return d[1]; }));
    var TN = ['purple', 'green', 'blue', 'amber'];
    var dotIds = ['q', 'A', 'B', 'C'].map(function (n) { return 'vdb-a-dm-d' + n; });
    var rowIds = ['A', 'B', 'C'].map(function (n) { return 'vdb-a-dm-r' + n; });
    var rkIds = ['cos', 'dot', 'l2'].map(function (n) { return 'vdb-a-dm-k' + n; });
    var cellIds = function (col) { return ['A', 'B', 'C'].map(function (n) { return 'vdb-a-dm-' + col + n; }); };
    var setCol = function (col, vals, d) { cellIds(col).forEach(function (id, i) { a0.text(id, vals[i].toFixed(d)); }); };
    var a0;
    var fill = function (a, upto, normed) {
      a0 = a;
      if (upto >= 1) setCol('c', COS, 2);
      if (upto >= 2) setCol('p', normed ? COS : DOT, normed ? 2 : 0);
      if (upto >= 3) setCol('e', normed ? NL2 : L2, 2);
      cellIds('n').forEach(function (id, i) { a.text(id, normed ? '1' : len(D[i][1]).toFixed(1).replace('.0', '')); });
      if (upto >= 1) a.text('vdb-a-dm-kcosv', normed ? rank(COS, 1) : rank(COS, 1));
      if (upto >= 2) a.text('vdb-a-dm-kdotv', normed ? rank(COS, 1) : rank(DOT, 1));
      if (upto >= 3) a.text('vdb-a-dm-kl2v', normed ? rank(NL2, 0) : rank(L2, 0));
    };
    var base = 'vdb-a-dm-plane ' + dotIds.join(' ');
    var table = 'vdb-a-dm-th ' + rowIds.join(' ');
    var paint = K.paint;
    var cell = function (id, w) { return '<span class="vdb-c m r" style="width:' + w + 'px">' + K.dyn(id, '–') + '</span>'; };

    S.push({
      level: 'core', id: 'distance-metrics', title: 'Cosine vs Dot vs L2', pillar: 'Similarity', file: 'metrics.py',
      tag: '<b>Cosine</b> compares direction, <b>dot product</b> adds length, <b>L2</b> measures the straight gap. On raw vectors they can rank results differently; on <b>normalised</b> vectors they agree.',
      code: [
        '# Three ways to score "similar"',
        'import math',
        'q = (3, 4)',
        'DOCS = {"A": (6, 8),   # same direction, long',
        '        "B": (4, 3),   # other angle',
        '        "C": (1, 1)}   # near angle, short',
        'norm = lambda v: math.hypot(*v)',
        'def cos(a, b):   # angle only',
        '    return dot(a, b) / (norm(a) * norm(b))',
        '',
        'def dot(a, b):   # angle x both lengths',
        '    return sum(x * y for x, y in zip(a, b))',
        '',
        'def l2(a, b):    # straight gap, lower = closer',
        '    return math.dist(a, b)',
        '',
        'by = lambda f, hi: sorted(DOCS, reverse=hi,',
        '        key=lambda d: f(q, DOCS[d]))',
        'print(by(cos, True), by(dot, True),',
        '      by(l2, False))',
        "# ['A','C','B'] ['A','B','C'] ['B','C','A']",
        '',
        'unit = lambda v: tuple(x / norm(v) for x in v)',
        'q = unit(q)',
        'DOCS = {d: unit(v) for d, v in DOCS.items()}',
        'print(by(cos, True), by(dot, True),',
        '      by(l2, False))  # A, C, B three times',
        '',
        '# unit vectors: l2**2 == 2 - 2 * cos',
        'a, b = DOCS["A"], DOCS["B"]',
        'print(round(l2(a, b)**2, 2),',
        '      round(2 - 2 * cos(a, b), 2))  # 0.08 0.08'
      ].join('\n'),
      html: LL.svg(
        K.arc('vdb-a-dm-arc', 'M ' + (X0 + R * U) + ' ' + Y0 + ' A ' + (R * U) + ' ' + (R * U) + ' 0 0 0 ' + X0 + ' ' + (Y0 - R * U)) +
        VEC.map(function (v, i) { var p = px(v); return K.wire(raw[i], 'M ' + O + ' L ' + p[0] + ' ' + p[1], { cls: 'vdb-w ' + TN[i] }); }).join('') +
        VEC.map(function (v, i) { var u = unit(v), p = px([u[0] * R, u[1] * R]); return K.wire(nrm[i], 'M ' + O + ' L ' + p[0] + ' ' + p[1], { cls: 'vdb-w ' + TN[i] }); }).join('')) +
        I('vdb-a-dm-plane', PL.x, PL.y, '<i class="vdb-ax x">x →</i><i class="vdb-ax y">↑ y</i>', { w: PL.w, h: PL.h, cls: 'vdb-plane' }) +
        VEC.map(function (v, i) {
          var p = px(v), n = i ? D[i - 1][0] : 'q';
          var side = ['lft', 'up', 'dn', 'up'][i];
          return I(dotIds[i], p[0], p[1], '<b>' + n + ' ' + K.dyn(dotIds[i] + 'v', '(' + v.join(', ') + ')') + '</b>', { cls: 'vdb-dot ' + side + (i ? '' : ' vdb-q'), tone: TN[i] });
        }).join('') +
        I('vdb-a-dm-unit', 196, 368, 'length 1 (drawn × 5)', { cls: 'label' }) +
        I('vdb-a-dm-th', 430, 26, '<span class="vdb-c" style="width:34px">doc</span><span class="vdb-c r" style="width:50px">length</span>' +
          '<span class="vdb-c r" style="width:66px">cos ↑</span><span class="vdb-c r" style="width:66px">dot ↑</span><span class="vdb-c r" style="width:66px">L2 ↓</span>',
          { w: 350, h: 18, cls: 'vdb-row vdb-head' }) +
        rowIds.map(function (id, i) {
          var n = D[i][0];
          return I(id, 430, 48 + i * 40, '<span class="vdb-c" style="width:34px"><b class="vdb-chip ' + TN[i + 1] + '">' + n + '</b></span>' +
            cell('vdb-a-dm-n' + n, 50) + cell('vdb-a-dm-c' + n, 66) + cell('vdb-a-dm-p' + n, 66) + cell('vdb-a-dm-e' + n, 66), { w: 350, h: 34, cls: 'vdb-row' });
        }).join('') +
        ['cosine', 'dot', 'L2'].map(function (m, i) {
          return I(rkIds[i], 430, 182 + i * 40, '<span class="vdb-c m" style="width:70px">' + m + '</span><span class="vdb-c">ranking</span>' +
            '<span class="vdb-c m g r">' + K.dyn(rkIds[i] + 'v', '–') + '</span>', { w: 350, h: 34, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        I('vdb-a-dm-n', 430, 304, '–', { w: 350, cls: 'vdb-note' }) +
        moral(K, 'vdb-a-dm-moral', 'Use the metric your model was trained for; on unit vectors all three agree'),
      steps: [
        { line: [2, 3, 4, 5], say: 'Four vectors drawn as <b>arrows</b> from the origin: a query <b>q</b> and documents A, B and C. They differ in <b>direction</b> and in <b>length</b>.', run: function (a) {
          paint(a, base + ' ' + raw.join(' '));
        }, wait: 3400 },
        { line: [7, 8], say: '<b>Cosine similarity</b> looks only at the <b>angle</b>: 1 means the same direction, 0 means a right angle. A points exactly like q, so A scores 1.00.', run: function (a) {
          paint(a, base + ' ' + raw.join(' ') + ' ' + table + ' ' + rkIds[0]);
          fill(a, 1, false);
        }, wait: 3600 },
        { line: [10, 11], say: 'The <b>dot product</b> is cosine × both lengths. Long vectors score high: A (length 10) wins, and short C drops to last.', run: function (a) {
          paint(a, base + ' ' + raw.join(' ') + ' ' + table + ' ' + rkIds.slice(0, 2).join(' '));
          fill(a, 2, false);
        }, wait: 3600 },
        { line: [13, 14], say: '<b>Euclidean (L2) distance</b> is the straight gap between arrow tips; smaller is closer. Now <b>B</b> wins and A is last.', run: function (a) {
          paint(a, base + ' ' + raw.join(' ') + ' ' + table + ' ' + rkIds.join(' '));
          fill(a, 3, false);
        }, wait: 3600 },
        { line: [16, 17, 18, 19, 20], say: 'Same data, <b>three different rankings</b>. The metric is not a detail: it decides what “similar” means.', run: function (a) {
          paint(a, base + ' ' + raw.join(' ') + ' ' + table + ' ' + rkIds.join(' ') + ' vdb-a-dm-n');
          fill(a, 3, false);
          K.tone(a, rkIds, 'red');
          K.tone(a, 'vdb-a-dm-n', 'red');
          a.text('vdb-a-dm-n', 'Three metrics, three winners: <b>A</b>, <b>A</b> and <b>B</b>. Lengths are pulling the dot product and L2 apart.');
        }, wait: 3600 },
        { line: [22, 23, 24], say: '<b>Normalise</b>: divide each vector by its length. Directions stay; every length becomes 1. A slides onto q, C moves out to the circle.', run: function (a) {
          paint(a, base + ' ' + nrm.join(' ') + ' vdb-a-dm-arc vdb-a-dm-unit ' + table);
          fill(a, 0, true);
          VEC.forEach(function (v, i) {
            var u = unit(v), p = px([u[0] * R, u[1] * R]);
            a.move(dotIds[i], p[0], p[1]);
            a.text(dotIds[i] + 'v', '');
          });
        }, wait: 3800 },
        { line: [25, 26], say: 'On unit vectors all three metrics agree: <b>A, C, B</b>. Cosine and dot product even give the <b>same numbers</b>.', run: function (a) {
          paint(a, base + ' ' + nrm.join(' ') + ' vdb-a-dm-arc vdb-a-dm-unit ' + table + ' ' + rkIds.join(' '));
          fill(a, 3, true);
          VEC.forEach(function (v, i) { var u = unit(v), p = px([u[0] * R, u[1] * R]); a.move(dotIds[i], p[0], p[1]); a.text(dotIds[i] + 'v', ''); });
          K.tone(a, rkIds, 'green');
        }, wait: 3600 },
        { line: [28, 29, 30, 31], say: 'Why? For unit vectors <b>L2² = 2 − 2·cos</b>, so a smaller gap always means a bigger cosine. Many engines normalise once at insert, then use the fast dot product.', run: function (a) {
          paint(a, base + ' ' + nrm.join(' ') + ' vdb-a-dm-arc vdb-a-dm-unit ' + table + ' ' + rkIds.join(' ') + ' vdb-a-dm-n');
          fill(a, 3, true);
          VEC.forEach(function (v, i) { var u = unit(v), p = px([u[0] * R, u[1] * R]); a.move(dotIds[i], p[0], p[1]); a.text(dotIds[i] + 'v', ''); });
          K.tone(a, rkIds, 'green');
          K.tone(a, 'vdb-a-dm-n', 'green');
          a.text('vdb-a-dm-n', 'A vs B: L2 = <b>0.28</b>, and 0.28² ≈ <b>0.08</b> = 2 − 2 × 0.96. One number, two views.');
        }, wait: 4000 },
        { line: [0], say: 'Check which metric your embedding model was trained with, and use the same one in the index.', run: function (a) {
          paint(a, base + ' ' + nrm.join(' ') + ' vdb-a-dm-arc vdb-a-dm-unit ' + table + ' ' + rkIds.join(' ') + ' vdb-a-dm-moral');
          fill(a, 3, true);
          VEC.forEach(function (v, i) { var u = unit(v), p = px([u[0] * R, u[1] * R]); a.move(dotIds[i], p[0], p[1]); a.text(dotIds[i] + 'v', ''); });
          K.tone(a, rkIds, 'green');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 3. Brute-force kNN ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var SC = [0.12, 0.81, 0.33, 0.67, 0.90, 0.05, 0.74, 0.41, 0.58, 0.88, 0.22, 0.63];   /* dot(q, d_i), unit vectors */
    var KK = 3, DIM = 768, BIG = 1000000;
    /* heap state after each batch of four */
    var heapAfter = function (n) {
      var h = [];
      SC.slice(0, n).forEach(function (s) {
        if (h.length < KK) h.push(s);
        else if (s > Math.min.apply(null, h)) { h.splice(h.indexOf(Math.min.apply(null, h)), 1); h.push(s); }
      });
      return h.sort(function (x, y) { return y - x; });
    };
    var H = [4, 8, 12].map(heapAfter);
    var TOP = H[2].map(function (s) { return SC.indexOf(s); });
    var OPS_S = SC.length * DIM, OPS_B = BIG * DIM, GB = BIG * DIM * 4 / 1e9;
    if (H.map(function (h) { return h.join('/'); }).join() !== '0.81/0.67/0.33,0.9/0.81/0.74,0.9/0.88/0.81' || TOP.join() !== '4,9,1' ||
      OPS_S !== 9216 || OPS_B !== 768000000 || GB.toFixed(2) !== '3.07' || SC.length * DIM * 4 !== 36864) throw new Error('brute-force-knn: data');
    var cards = range(SC.length).map(function (i) { return 'vdb-a-bf-d' + i; });
    var slots = range(KK).map(function (i) { return 'vdb-a-bf-h' + i; });
    var tiles = range(4).map(function (i) { return 'vdb-a-bf-t' + i; });
    var scores = function (a, n) { SC.forEach(function (s, i) { if (i < n) a.text('vdb-a-bf-d' + i + 'v', s.toFixed(2)); }); };
    var heap = function (a, h) { h.forEach(function (s, i) { a.text('vdb-a-bf-h' + i + 'v', s.toFixed(2) + ' <small>d' + SC.indexOf(s) + '</small>'); }); };
    var dimFrom = function (a, from, n) {
      var h = heapAfter(n);
      for (var i = from; i < n; i++) if (h.indexOf(SC[i]) < 0) a.add('vdb-a-bf-d' + i, 'dim');
    };
    var base = 'vdb-a-bf-q vdb-a-bf-hh ' + cards.join(' ') + ' ' + slots.join(' ');
    var paint = K.paint;

    S.push({
      level: 'core', id: 'brute-force-knn', title: 'Brute-Force kNN', pillar: 'Search', file: 'knn.py',
      tag: 'k-nearest-neighbour search by brute force: <b>score every vector</b>, keep the best k in a small heap. Exact and simple, but the work grows with <b>N × d</b> for every query.',
      code: [
        '# Exact top-k: score everything, keep the best k',
        'import heapq',
        'D = 768                    # numbers per vector',
        '# SCORES[i] = dot(q, d_i) of unit vectors',
        'SCORES = [0.12, 0.81, 0.33, 0.67,',
        '          0.90, 0.05, 0.74, 0.41,',
        '          0.58, 0.88, 0.22, 0.63]',
        '',
        'def knn(scores, k=3):',
        '    heap = []    # (score, id), weakest on top',
        '    for i, s in enumerate(scores):',
        '        if len(heap) < k:',
        '            heapq.heappush(heap, (s, i))',
        '        elif s > heap[0][0]:  # beats weakest?',
        '            heapq.heapreplace(heap, (s, i))',
        '    return sorted(heap, reverse=True)',
        '',
        'print(knn(SCORES))',
        '# [(0.9, 4), (0.88, 9), (0.81, 1)]',
        '',
        'def cost(n, d=D):  # multiply-adds per query',
        '    return n * d',
        'print(cost(12))         # 9216',
        'print(cost(1_000_000))  # 768000000',
        'print(1_000_000 * D * 4 / 1e9)  # 3.072 GB'
      ].join('\n'),
      html:
        I('vdb-a-bf-q', 20, 22, '<b class="vdb-chip purple">query q</b> <span class="label">find the <b>3 most similar</b> of 12 documents</span>', { w: 410 }) +
        SC.map(function (s, i) {
          return I(cards[i], 20 + (i % 4) * 102, 64 + Math.floor(i / 4) * 78, '<div class="hd">d' + i + '</div><b>' + K.dyn('vdb-a-bf-d' + i + 'v', '–') + '</b>',
            { w: 90, h: 66, cls: 'card vdb-a-doc', tone: 'gray' });
        }).join('') +
        I('vdb-a-bf-hh', 450, 22, 'top-3 heap · k = 3', { cls: 'vdb-lbl' }) +
        slots.map(function (id, i) {
          return I(id, 450, 46 + i * 44, '<span class="vdb-c m">#' + (i + 1) + '</span>' + K.dyn(id + 'v', '·'), { w: 330, h: 36, cls: 'vdb-row vdb-a-slot', tone: 'gray' });
        }).join('') +
        [['vectors N', '12'], ['numbers per vector d', '768'], ['multiply-adds per query', '9,216'], ['bytes read per query', '36.9 KB']].map(function (t, i) {
          return I(tiles[i], 450 + (i % 2) * 170, 190 + Math.floor(i / 2) * 76, '<i>' + t[0] + '</i><b>' + K.dyn(tiles[i] + 'v', t[1]) + '</b>', { w: 160, h: 66, cls: 'vdb-tile', tone: 'gray' });
        }).join('') +
        I('vdb-a-bf-n', 20, 310, '–', { w: 410, cls: 'vdb-note' }) +
        moral(K, 'vdb-a-bf-moral', 'Brute force is exact and simple: great for small sets and as the answer key'),
      steps: [
        { line: [0, 2], say: 'Task: find the <b>3 documents</b> most similar to the query among 12. Brute force means: <b>score every one</b>.', run: function (a) {
          paint(a, base);
        }, wait: 3200 },
        { line: [3, 4, 8, 9, 10, 11, 12], say: 'Score d0 to d3 with the dot product. A small <b>heap</b> keeps only the best 3 seen so far; the weakest sits on top, ready to be replaced.', run: function (a) {
          paint(a, base);
          scores(a, 4); heap(a, H[0]);
          dimFrom(a, 0, 4);
        }, wait: 3600 },
        { line: [5, 13, 14], say: 'd4 (0.90) and d6 (0.74) beat the weakest in the heap and replace it. d5 and d7 are thrown away after one comparison.', run: function (a) {
          paint(a, base);
          scores(a, 8); heap(a, H[1]);
          dimFrom(a, 0, 8);
          a.flash(slots[0]);
        }, wait: 3600 },
        { line: [6, 15, 17, 18], say: 'Finish the scan: d9 (0.88) gets in. Every vector was scored <b>exactly once</b>.', run: function (a) {
          paint(a, base);
          scores(a, 12); heap(a, H[2]);
          dimFrom(a, 0, 12);
          a.flash(slots[1]);
        }, wait: 3400 },
        { line: [17, 18], say: 'The answer is <b>exact</b>: no true neighbour can be missed, so recall is <b>100%</b>. That is why brute force is the answer key for testing faster indexes.', run: function (a) {
          paint(a, base);
          scores(a, 12); heap(a, H[2]);
          dimFrom(a, 0, 12);
          TOP.forEach(function (i) { K.tone(a, cards[i], 'green'); a.add(cards[i], 'glow'); });
          K.tone(a, slots, 'green');
        }, wait: 3600 },
        { line: [9, 13, 14], say: 'The heap only ever holds <b>k items</b>, so memory stays tiny even for millions of vectors. The real cost is the <b>scoring</b>.', run: function (a) {
          paint(a, base + ' vdb-a-bf-n');
          scores(a, 12); heap(a, H[2]);
          TOP.forEach(function (i) { K.tone(a, cards[i], 'green'); });
          K.tone(a, slots, 'green');
          K.tone(a, 'vdb-a-bf-n', 'blue');
          a.text('vdb-a-bf-n', 'Memory: <b>k = 3</b> entries. Work: <b>12 scores</b>, one per vector. Each comparison with the heap top is cheap.');
        }, wait: 3600 },
        { line: [20, 21, 22], say: 'Each score is <b>d multiply-adds</b>. 12 vectors × 768 numbers = <b>9,216</b> per query: nothing for a computer.', run: function (a) {
          paint(a, base + ' ' + tiles.join(' '));
          scores(a, 12); heap(a, H[2]);
          TOP.forEach(function (i) { K.tone(a, cards[i], 'green'); });
          K.tone(a, slots, 'green');
          K.tone(a, tiles, 'blue');
        }, wait: 3400 },
        { line: [23, 24], say: fmt('At <b>{0}</b> vectors the same scan is <b>768 million</b> multiply-adds and <b>{1} GB</b> read for <b>every</b> query. At 100 queries a second, that is far too slow.', V.comma(BIG), GB.toFixed(2)), run: function (a) {
          paint(a, base + ' ' + tiles.join(' '));
          scores(a, 12); heap(a, H[2]);
          TOP.forEach(function (i) { K.tone(a, cards[i], 'green'); });
          K.tone(a, slots, 'green');
          K.tone(a, tiles, 'red');
          a.set(tiles[0] + 'v', V.comma(BIG));
          a.set(tiles[2] + 'v', V.comma(OPS_B));
          a.set(tiles[3] + 'v', GB.toFixed(2) + ' GB');
        }, wait: 3800 },
        { line: [0], say: 'Brute force is perfect for small collections and as the <b>ground truth</b>. For millions of vectors we need an index that skips most of the work.', run: function (a) {
          paint(a, base + ' ' + tiles.join(' ') + ' vdb-a-bf-moral');
          scores(a, 12); heap(a, H[2]);
          TOP.forEach(function (i) { K.tone(a, cards[i], 'green'); });
          K.tone(a, slots, 'green');
          K.tone(a, tiles, 'red');
          a.text(tiles[0] + 'v', V.comma(BIG));
          a.text(tiles[2] + 'v', V.comma(OPS_B));
          a.text(tiles[3] + 'v', GB.toFixed(2) + ' GB');
        }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'embeddings-as-points': {
      facts: [['Embedding', 'A fixed-length list of numbers a model produces for a text, image or other item'],
        ['Dimension', 'How many numbers each vector has (often 384 to 3,072); fixed by the model'],
        ['Semantic search', 'Finding items whose vectors are nearest to the query vector'],
        ['Vector database', 'A store that keeps vectors with their ids and metadata and finds nearest ones fast']],
      pitfalls: ['Comparing vectors made by <b>two different models</b>: the numbers live in different spaces and distances mean nothing.',
        'Embedding very long documents as one vector: the meaning blurs. Split them into chunks first.',
        'Expecting exact-match behaviour: an embedding may not separate “E-4012” from “E-4013”.'],
      uses: ['Help-desk search that finds “money back” when the user types “refund”.',
        'Recommendations: “items like this one” from product-description vectors.',
        'Retrieval for LLM answers (RAG): fetch the nearest chunks, then let the model answer from them.'],
      interview: [{ q: 'What is an embedding, in one sentence?', a: 'A vector a model produces so that items with similar meaning end up close together in that vector space.' },
        { q: 'Why can semantic search find results with no shared words?', a: 'Because it compares positions in meaning space, not words; paraphrases land near each other.' }]
    },
    'distance-metrics': {
      facts: [['Cosine similarity', 'dot(a, b) / (|a| · |b|): angle only, from −1 to 1'],
        ['Dot product', 'Σ aᵢbᵢ: angle and lengths together; higher = more similar'],
        ['L2 distance', 'Straight-line gap √Σ(aᵢ − bᵢ)²; lower = more similar'],
        ['Normalising', 'Dividing a vector by its length so it has length 1'],
        ['Identity', 'For unit vectors: L2² = 2 − 2·cos, and dot = cos']],
      pitfalls: ['Using L2 or dot on unnormalised vectors when the model was trained for cosine: long vectors win unfairly.',
        'Forgetting that some engines report a <b>distance</b> (lower is better) and others a <b>similarity</b> (higher is better).',
        'Normalising documents but not the query (or the other way round).'],
      uses: ['Pick the index metric from the embedding model’s documentation.',
        'Normalise once at write time, then use inner product, which is the cheapest to compute.',
        'Dot product without normalising is used on purpose when length carries a signal, such as popularity in some recommenders.'],
      interview: [{ q: 'When do cosine, dot and L2 give the same ranking?', a: 'When all vectors are normalised to length 1: then dot equals cosine and L2² = 2 − 2·cos.' },
        { q: 'Why might dot product favour long documents?', a: 'Because it multiplies by vector length; if length grows with content, long items score high even at a worse angle.' }]
    },
    'brute-force-knn': {
      facts: [['kNN', 'k nearest neighbours: the k vectors closest to the query'],
        ['Exact / flat search', 'Score every vector; recall is 100% by definition'],
        ['Cost', 'N × d multiply-adds per query, plus reading all N vectors'],
        ['Heap of size k', 'Keeps the best k so far in O(log k) per insert'],
        ['float32', '4 bytes per number, so 1M × 768 vectors ≈ 3.07 GB']],
      pitfalls: ['Building a complex ANN index for 20,000 vectors where a flat scan is already fast enough.',
        'Sorting all N scores to get the top k; a heap (or partial selection) is cheaper.',
        'Testing an ANN index without exact results to compare against.'],
      uses: ['Small collections, or a filtered subset of a few thousand vectors.',
        'Ground truth for measuring the recall of ANN indexes.',
        'Batch jobs on a GPU, where a brute-force matrix multiply is very fast.'],
      interview: [{ q: 'What is the time cost of brute-force kNN for one query?', a: 'O(N · d) to score every vector, plus O(N log k) to keep the top k in a heap.' },
        { q: 'Why keep a brute-force path even after adding an ANN index?', a: 'It gives exact answers for small or filtered sets and serves as the ground truth for measuring recall.' }]
    }
  });
})();
