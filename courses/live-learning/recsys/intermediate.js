/* Recommender Systems track — Intermediate (level 'mid'): user-based CF, item-based CF, matrix factorisation,
 * implicit feedback.
 * People, shops and figures are fictional examples: "Hanamori Market" is an invented Tokyo shop, and Aiko, Ben,
 * Chen, Dai and Emi are invented shoppers.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`, found by their text with at().
 * Every number on stage is computed from the fixed data at the top of each lesson; chk() throws if it drifts.
 * Every step repaints its full end state (drawN(a, k)), so jumping lands on the same picture as playback.
 * Every class and id starts with trecsys-m- (CSS: intermediate.css, self-contained). */
(function () {
  'use strict';
  var I = LL.item;
  var ST = 'trecsys-m-on trecsys-m-ok trecsys-m-bad trecsys-m-tgt trecsys-m-dim trecsys-m-new trecsys-m-pick trecsys-m-x trecsys-m-gone';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var fill = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var f2 = function (x) { return (x < 0 ? '−' : '') + Math.abs(x).toFixed(2); };
  var sg = function (x) { return (x < 0 ? '−' : '+') + Math.abs(x).toFixed(2); };
  var near = function (x, y) { return Math.abs(x - y) < 1e-9; };
  var chk = function (ok, what) { if (!ok) throw new Error('recsys mid: data drifted in ' + what); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* show exactly the ids in `on` (space-separated) out of `all` */
  var vis = function (a, all, on) {
    var o = on.split(' ').filter(Boolean);
    var off = all.filter(function (id) { return o.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (o.length) a.show(o);
  };
  /* 0-indexed line numbers of the first code lines containing each text */
  var at = function (code) {
    var L = code.split('\n'), out = [];
    for (var k = 1; k < arguments.length; k++) {
      var n = -1;
      for (var j = 0; j < L.length && n < 0; j++) if (L[j].indexOf(arguments[k]) >= 0) n = j;
      chk(n >= 0, 'code line');
      out.push(n);
    }
    return out;
  };
  var upto = function (code, from, to) { var p = at(code, from, to); return range(p[1] - p[0] + 1).map(function (k) { return p[0] + k; }); };
  /* a matrix as a CSS grid: cells id-r-c, row names id-rR, column heads id-hC */
  var gridHtml = function (id, rows, cols, o) {
    o = o || {};
    var nw = o.nw === undefined ? 56 : o.nw, cw = o.cw || 48, rh = o.rh || 30, head = o.head !== false;
    var h = '<div class="trecsys-m-grid" style="grid-template-columns:' + (nw ? nw + 'px ' : '') + 'repeat(' + cols.length + ',' + cw + 'px);' +
      (head ? 'grid-template-rows:22px;' : '') + 'grid-auto-rows:' + rh + 'px">';
    if (head) {
      if (nw) h += '<span class="trecsys-m-h"></span>';
      cols.forEach(function (c, j) { h += '<span class="trecsys-m-h" id="' + id + '-h' + j + '">' + c + '</span>'; });
    }
    rows.forEach(function (r, i) {
      if (nw) h += '<span class="trecsys-m-rn" id="' + id + '-r' + i + '">' + r + '</span>';
      cols.forEach(function (c, j) { h += '<span class="trecsys-m-c" id="' + id + '-' + i + '-' + j + '"></span>'; });
    });
    return h + '</div>';
  };
  var cellIds = function (id, nr, nc) { var r = []; for (var i = 0; i < nr; i++) for (var j = 0; j < nc; j++) r.push(id + '-' + i + '-' + j); return r; };
  var nameIds = function (id, nr, nc) {
    return range(nr).map(function (i) { return id + '-r' + i; }).concat(range(nc).map(function (j) { return id + '-h' + j; }));
  };
  var put = function (a, id, txt, cls) { a.text(id, String(txt)); a.rm(id, ST); if (cls) a.add(id, cls); };
  var mark = function (a, list, cls) { if (list.length) a.add(list, cls); };
  var card = function (id, x, y, w, tone, lines) {
    return I(id, x, y, '<div class="trecsys-m-hd" id="' + id + 'h">–</div>' + range(lines).map(function (k) {
      return '<div class="trecsys-m-ln" id="' + id + k + '"></div>';
    }).join('') + '<div class="trecsys-m-res" id="' + id + 'r"></div>', { w: w, cls: 'card ' + tone + ' trecsys-m-card hidden' });
  };
  var say = function (a, id, n, hd, lines, res) {
    a.text(id + 'h', hd);
    range(n).forEach(function (k) { a.text(id + k, lines[k] || ''); });
    a.text(id + 'r', res || '');
  };

  var S = [];

  /* ======================= shared data: Hanamori Market stars ======================= */
  var IT6 = ['matcha', 'mochi', 'miso', 'yuzu', 'natto', 'tofu'];
  var U5 = ['Aiko', 'Ben', 'Chen', 'Dai', 'Emi'];
  var R5 = [[5, 4, 1, 0, 0, 2], [5, 5, 2, 4, 1, 3], [1, 2, 5, 2, 4, 5], [4, 3, 1, 5, 2, 0], [2, 0, 4, 1, 5, 4]];
  var MEAN = R5.map(function (r) { var g = r.filter(Boolean); return sum(g) / g.length; });

  /* ======================= 1. User-based collaborative filtering ======================= */
  var pear = function (u, v) {
    var co = range(6).filter(function (i) { return R5[u][i] && R5[v][i]; });
    var x = co.map(function (i) { return R5[u][i] - MEAN[u]; }), y = co.map(function (i) { return R5[v][i] - MEAN[v]; });
    var top = sum(x.map(function (t, k) { return t * y[k]; }));
    var nx = Math.sqrt(sum(x.map(function (t) { return t * t; }))), ny = Math.sqrt(sum(y.map(function (t) { return t * t; })));
    return { co: co, x: x, y: y, top: top, nx: nx, ny: ny, s: top / (nx * ny) };
  };
  var USIM = U5.map(function (_, v) { return v ? pear(0, v).s : 1; });
  var uPred = function (i) {
    var nb = [1, 2, 3, 4].filter(function (v) { return R5[v][i]; }).sort(function (p, q) { return USIM[q] - USIM[p]; }).slice(0, 2);
    var top = sum(nb.map(function (v) { return USIM[v] * (R5[v][i] - MEAN[v]); }));
    var w = sum(nb.map(function (v) { return Math.abs(USIM[v]); }));
    return { i: i, nb: nb, top: top, w: w, val: MEAN[0] + top / w };
  };
  var AB = pear(0, 1), UP = [uPred(3), uPred(4)];
  chk(AB.co.join() === '0,1,2,5' && Math.abs(AB.top - 8) < 1e-9 && f2(MEAN[0]) === '3.00' && f2(MEAN[1]) === '3.33' &&
    USIM.map(f2).join() === '1.00,0.93,−0.97,0.89,−0.97' && f2(AB.nx) === '3.16' && f2(AB.ny) === '2.73' &&
    UP[0].nb.join() === '1,3' && UP[1].nb.join() === '1,3' && f2(UP[0].val) === '4.32' && f2(UP[1].val) === '1.32', 'user-knn');

  var G1 = 'trecsys-m-ug', C1 = 'trecsys-m-uc', SM1 = 'trecsys-m-us', PC1 = 'trecsys-m-up';
  var ALL1 = ['trecsys-m-ul', G1, SM1, C1, PC1, 'trecsys-m-um'];
  var G1C = cellIds(G1, 5, 7), G1N = nameIds(G1, 5, 7), C1C = cellIds(C1 + 'g', 2, 4).concat(nameIds(C1 + 'g', 2, 4));
  var predLine = function (p) {
    return f2(MEAN[0]) + ' + (' + p.nb.map(function (v) { return f2(USIM[v]) + '×(' + sg(R5[v][p.i] - MEAN[v]) + ')'; }).join(' + ') + ') ÷ ' + f2(p.w);
  };
  var draw1 = function (a, k) {
    var on = 'trecsys-m-ul ' + G1 + (k >= 1 ? ' ' + C1 : '') + (k >= 3 ? ' ' + SM1 : '') + (k >= 5 ? ' ' + PC1 : '') + (k >= 8 ? ' trecsys-m-um' : '');
    vis(a, ALL1, on);
    a.rm(G1C.concat(G1N), ST);
    /* the ratings grid */
    R5.forEach(function (r, u) {
      r.forEach(function (x, i) {
        var id = G1 + '-' + u + '-' + i;
        if (x) { a.text(id, String(x)); return; }
        if (u === 0) {
          var p = UP[i - 3], done = (i === 3 && k >= 6) || (i === 4 && k >= 7);
          a.text(id, done ? f2(p.val) : '?');
          a.add(id, done ? (k >= 8 ? (i === 3 ? 'trecsys-m-ok' : 'trecsys-m-bad') : 'trecsys-m-new') : 'trecsys-m-tgt');
        } else { a.text(id, '–'); a.add(id, 'trecsys-m-x'); }
      });
      a.text(G1 + '-' + u + '-6', k >= 2 ? f2(MEAN[u]) : '');
    });
    if (k < 2) mark(a, range(5).map(function (u) { return G1 + '-' + u + '-6'; }).concat([G1 + '-h6']), 'trecsys-m-gone');
    if (k >= 1 && k <= 3) {
      AB.co.forEach(function (i) { mark(a, [G1 + '-0-' + i, G1 + '-1-' + i], 'trecsys-m-on'); });
      mark(a, [G1 + '-1-3', G1 + '-1-4'], 'trecsys-m-dim');
      [2, 3, 4].forEach(function (u) { mark(a, range(7).map(function (i) { return G1 + '-' + u + '-' + i; }).concat([G1 + '-r' + u]), 'trecsys-m-dim'); });
      mark(a, [G1 + '-r0', G1 + '-r1'], 'trecsys-m-on');
    }
    if (k >= 5 && k <= 7) {
      var p = UP[k === 7 ? 1 : 0];
      p.nb.forEach(function (v) { mark(a, [G1 + '-' + v + '-' + p.i, G1 + '-r' + v], 'trecsys-m-ok'); });
      [2, 4].forEach(function (v) { mark(a, [G1 + '-r' + v, G1 + '-' + v + '-' + p.i], 'trecsys-m-dim'); });
      mark(a, [G1 + '-h' + p.i, G1 + '-r0'], 'trecsys-m-on');
    }
    /* similarity bars */
    [1, 2, 3, 4].forEach(function (v) {
      var id = SM1 + v, shown = k >= 4 || (k === 3 && v === 1), s = USIM[v];
      a.css(id + 'b', 'width', shown ? (Math.abs(s) * 50).toFixed(1) + '%' : '0%');
      a.css(id + 'b', 'left', shown && s < 0 ? (50 - Math.abs(s) * 50).toFixed(1) + '%' : '50%');
      a.rm(id + 'b', 'green red'); a.add(id + 'b', s < 0 ? 'red' : 'green');
      a.text(id + 'v', shown ? f2(s) : '–');
      a.rm(id, ST);
      if (k >= 5) a.add(id, UP[0].nb.indexOf(v) >= 0 ? 'trecsys-m-ok' : 'trecsys-m-dim');
    });
    /* Aiko vs Ben table */
    a.rm(C1C, ST);
    a.text(C1 + 'g-r0', k >= 2 ? fill('{0} − {1}', U5[0], f2(MEAN[0])) : U5[0]);
    a.text(C1 + 'g-r1', k >= 2 ? fill('{0} − {1}', U5[1], f2(MEAN[1])) : U5[1]);
    AB.co.forEach(function (i, c) {
      a.text(C1 + 'g-0-' + c, k >= 2 ? sg(AB.x[c]) : String(R5[0][i]));
      a.text(C1 + 'g-1-' + c, k >= 2 ? sg(AB.y[c]) : String(R5[1][i]));
    });
    if (k === 2) mark(a, [C1 + 'g-1-3'], 'trecsys-m-tgt');
    a.text(C1 + 'r', k <= 1 ? fill('Only these <b>{0}</b> items count.', AB.co.length) :
      k === 2 ? fill('Ben’s 3 is <b>{0}</b>: below his own average.', sg(AB.y[3])) :
        fill('Σ a·b = {0} ÷ ({1} × {2}) = <b>{3}</b>', AB.top.toFixed(2), f2(AB.nx), f2(AB.ny), f2(AB.s)));
    /* prediction card */
    if (k >= 5 && k <= 7) {
      var q = UP[k === 7 ? 1 : 0];
      say(a, PC1, 2, fill('predict Aiko · {0}', IT6[q.i]),
        [fill('k = 2 nearest who rated it: {0} {1}, {2} {3}', U5[q.nb[0]], f2(USIM[q.nb[0]]), U5[q.nb[1]], f2(USIM[q.nb[1]])),
          k >= 6 ? predLine(q) : ''], k >= 6 ? fill('= <b>{0}</b> stars', f2(q.val)) : '');
    } else if (k >= 8) {
      say(a, PC1, 2, 'Aiko’s list', [fill('1. yuzu {0} → recommend', f2(UP[0].val)), fill('2. natto {0} → skip', f2(UP[1].val))],
        'Ben and Dai loved yuzu, so Aiko probably will.');
    }
  };

  var sc1 = {
    level: 'mid', id: 'rs-user-knn', title: 'User-Based Collaborative Filtering', pillar: 'Neighbours', file: 'user_knn.py',
    tag: 'Find the shoppers whose taste is most like yours, then <b>borrow their ratings</b>, weighted by how alike you are.',
    code: [
      'from math import sqrt',
      'ITEMS = ["matcha", "mochi", "miso",',
      '         "yuzu", "natto", "tofu"]',
      'R = {  # Hanamori stars, 0 = not rated',
      '    "Aiko": [5, 4, 1, 0, 0, 2],',
      '    "Ben":  [5, 5, 2, 4, 1, 3],',
      '    "Chen": [1, 2, 5, 2, 4, 5],',
      '    "Dai":  [4, 3, 1, 5, 2, 0],',
      '    "Emi":  [2, 0, 4, 1, 5, 4]}',
      'def mean(u):',
      '    got = [x for x in R[u] if x]',
      '    return sum(got) / len(got)',
      'def sim(u, v):  # Pearson, co-rated only',
      '    co = [i for i in range(6)',
      '          if R[u][i] and R[v][i]]',
      '    a = [R[u][i] - mean(u) for i in co]',
      '    b = [R[v][i] - mean(v) for i in co]',
      '    top = sum(x * y for x, y in zip(a, b))',
      '    return top / sqrt(sum(x * x for x in a)',
      '                      * sum(y * y for y in b))',
      'def predict(u, i, k=2):',
      '    nb = sorted((sim(u, v), v) for v in R',
      '                if v != u and R[v][i])[-k:]',
      '    top = sum(s * (R[v][i] - mean(v))',
      '              for s, v in nb)',
      '    w = sum(abs(s) for s, _ in nb)',
      '    return mean(u) + top / w',
      'for v in ("Ben", "Chen", "Dai", "Emi"):',
      '    print(v, round(sim("Aiko", v), 2))',
      'for i, name in enumerate(ITEMS):',
      '    if not R["Aiko"][i]:',
      '        p = predict("Aiko", i)',
      '        print(name, round(p, 2))',
      '# Ben 0.93  Chen -0.97  Dai 0.89  Emi -0.97',
      '# yuzu 4.32  natto 1.32 -> recommend yuzu'
    ].join('\n'),
    html:
      I('trecsys-m-ul', 20, 6, 'Hanamori Market · stars 1–5 · – = not rated', { cls: 'label hidden' }) +
      I(G1, 20, 32, gridHtml(G1, U5, IT6.concat(['mean']), { nw: 56, cw: 50 }), { cls: 'hidden' }) +
      I(SM1, 470, 32, '<div class="trecsys-m-hd">similarity to Aiko</div>' + [1, 2, 3, 4].map(function (v) {
        return '<div class="trecsys-m-sr" id="' + SM1 + v + '"><span class="trecsys-m-sn">' + U5[v] + '</span>' +
          '<span class="trecsys-m-dv"><i id="' + SM1 + v + 'b"></i></span><b id="' + SM1 + v + 'v">–</b></div>';
      }).join(''), { w: 292, cls: 'card blue trecsys-m-card hidden' }) +
      I(C1, 20, 236, '<div class="trecsys-m-hd">Aiko vs Ben · items both rated</div>' +
        gridHtml(C1 + 'g', [U5[0], U5[1]], AB.co.map(function (i) { return IT6[i]; }), { nw: 104, cw: 56, rh: 26 }) +
        '<div class="trecsys-m-res" id="' + C1 + 'r"></div>', { w: 427, cls: 'card purple trecsys-m-card hidden' }) +
      card(PC1, 470, 214, 292, 'green', 2) +
      moral('trecsys-m-um', 'People like you predict you: borrow their stars, weighted by similarity')
  };
  var L1 = function () { return at.apply(null, [sc1.code].concat([].slice.call(arguments))); };
  var U1 = function (f, t) { return upto(sc1.code, f, t); };
  sc1.steps = [
    { line: U1('R = {', '"Emi"'), say: 'Hanamori Market has stars from five shoppers. Aiko has not rated <b>yuzu</b> or <b>natto</b>. Should we recommend them?', wait: 3400 },
    { line: U1('def sim', 'if R[u][i] and R[v][i]'), say: fill('To compare Aiko and Ben, use only the <b>{0} items both rated</b>. A blank says nothing about taste.', AB.co.length), wait: 3400 },
    { line: U1('def mean', 'return sum(got)').concat(U1('a = [R[u][i]', 'b = [R[v][i]')), say: fill('Ben is generous: his average is {0}, so his 3 means “meh”. <b>Subtract each person’s mean</b> so only likes and dislikes remain.', f2(MEAN[1])), wait: 3800 },
    { line: U1('top = sum(x * y', '* sum(y * y'), say: fill('Pearson similarity: multiply the centred stars, add them up, divide by both lengths. Aiko and Ben: <b>{0}</b>, very alike.', f2(AB.s)), wait: 3800 },
    { line: U1('for v in ("Ben"', 'print(v, round').concat(L1('# Ben 0.93')), say: fill('Do it for everyone. Dai is alike too (<b>{0}</b>); Chen and Emi are <b>opposites</b> ({1}).', f2(USIM[3]), f2(USIM[2])), wait: 3600 },
    { line: U1('def predict', '[-k:]'), say: 'To predict Aiko’s yuzu, take the <b>k = 2 most similar</b> people who rated yuzu: Ben and Dai.', wait: 3400 },
    { line: U1('top = sum(s *', 'return mean(u) + top / w'), say: fill('Prediction = Aiko’s mean + the neighbours’ centred stars, weighted by similarity: <b>{0}</b> stars.', f2(UP[0].val)), wait: 4000 },
    { line: U1('for i, name', 'print(name, round(p, 2))'), say: fill('Same neighbours for natto, but they disliked it: <b>{0}</b> stars.', f2(UP[1].val)), wait: 3400 },
    { line: L1('# yuzu 4.32'), say: 'Rank Aiko’s unrated items by prediction: <b>recommend yuzu</b>, skip natto.', wait: 3800 }
  ];
  sc1.steps.forEach(function (st, k) { st.run = function (a) { draw1(a, k); }; });
  S.push(sc1);

  /* ======================= 2. Item-based collaborative filtering ======================= */
  var isim = function (i, j) {
    var co = range(5).filter(function (u) { return R5[u][i] && R5[u][j]; });
    var x = co.map(function (u) { return R5[u][i] - MEAN[u]; }), y = co.map(function (u) { return R5[u][j] - MEAN[u]; });
    var top = sum(x.map(function (t, k) { return t * y[k]; }));
    var nx = Math.sqrt(sum(x.map(function (t) { return t * t; }))), ny = Math.sqrt(sum(y.map(function (t) { return t * t; })));
    return { co: co, x: x, y: y, top: top, nx: nx, ny: ny, s: top / (nx * ny) };
  };
  var SIM6 = IT6.map(function (_, i) { return IT6.map(function (_, j) { return isim(i, j).s; }); });
  var nbrs = function (i) {
    return range(6).filter(function (j) { return j !== i; }).sort(function (p, q) { return SIM6[i][q] - SIM6[i][p] || p - q; }).slice(0, 2);
  };
  var iScore = function (u, i) {
    var nb = nbrs(i).filter(function (j) { return R5[u][j]; });
    var top = sum(nb.map(function (j) { return SIM6[i][j] * R5[u][j]; })), w = sum(nb.map(function (j) { return Math.abs(SIM6[i][j]); }));
    return { i: i, nb: nb, top: top, w: w, val: top / w };
  };
  var YM = isim(3, 0), IS = [iScore(0, 3), iScore(0, 4)];
  var NU = 2000000, NI = 40000, NR = 60000000;
  var pairs = function (n) { return n * (n - 1) / 2; };
  chk(f2(SIM6[3][0]) === '0.81' && f2(SIM6[3][1]) === '0.50' && f2(SIM6[0][1]) === '0.91' && YM.co.join() === '1,2,3,4' &&
    nbrs(3).join() === '0,1' && nbrs(4).join() === '2,5' && nbrs(0).join() === '1,3' && IS[0].nb.join() === '0,1' &&
    f2(IS[0].val) === '4.62' && f2(IS[1].val) === '1.43' && near(SIM6[2][2], 1) &&
    pairs(NU) === 1999999000000 && pairs(NI) === 799980000 && NR / NI === 1500 && NR / NU === 30, 'item-knn');
  var sci = function (x) { var e = Math.floor(Math.log10(x)); return (x / Math.pow(10, e)).toFixed(1) + ' × 10' + String(e).split('').map(function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }).join(''); };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  var G2 = 'trecsys-m-ig', H2 = 'trecsys-m-ih', C2 = 'trecsys-m-ic', PC2 = 'trecsys-m-ip', SC2 = 'trecsys-m-is';
  var ALL2 = ['trecsys-m-il', 'trecsys-m-il2', G2, H2, C2, PC2, SC2, 'trecsys-m-im'];
  var G2C = cellIds(G2, 5, 7), G2N = nameIds(G2, 5, 7), H2C = cellIds(H2, 6, 6), C2C = cellIds(C2 + 'g', 2, 4);
  var heatBg = function (s) {
    if (Math.abs(s - 1) < 1e-9) return 'var(--surface-2)';
    return 'color-mix(in srgb, var(' + (s >= 0 ? '--green' : '--red') + ') ' + Math.round(10 + 45 * Math.abs(s)) + '%, var(--card))';
  };
  var scoreLine = function (p) {
    return '(' + p.nb.map(function (j) { return f2(SIM6[p.i][j]) + '×' + R5[0][j]; }).join(' + ') + ') ÷ ' + f2(p.w);
  };
  var nbLine = function (i) { return fill('{0} → {1}', IT6[i], nbrs(i).map(function (j) { return IT6[j] + ' ' + f2(SIM6[i][j]); }).join(' · ')); };
  var draw2 = function (a, k) {
    var on = 'trecsys-m-il ' + G2 + (k >= 2 ? ' trecsys-m-il2 ' + H2 : '') + (k >= 1 && k <= 6 ? ' ' + C2 : '') + (k >= 7 ? ' ' + SC2 : '') +
      (k >= 3 ? ' ' + PC2 : '') + (k >= 8 ? ' trecsys-m-im' : '');
    vis(a, ALL2, on);
    a.rm(G2C.concat(G2N), ST);
    R5.forEach(function (r, u) {
      r.forEach(function (x, i) {
        var id = G2 + '-' + u + '-' + i;
        if (x) { a.text(id, String(x)); return; }
        if (u === 0) {
          var p = IS[i - 3], done = (i === 3 && k >= 4) || (i === 4 && k >= 5);
          a.text(id, done ? f2(p.val) : '?');
          a.add(id, done ? 'trecsys-m-new' : 'trecsys-m-tgt');
        } else { a.text(id, '–'); a.add(id, 'trecsys-m-x'); }
      });
      a.text(G2 + '-' + u + '-6', k >= 1 ? f2(MEAN[u]) : '');
    });
    if (k < 1) mark(a, range(5).map(function (u) { return G2 + '-' + u + '-6'; }).concat([G2 + '-h6']), 'trecsys-m-gone');
    if (k <= 1) {
      mark(a, [G2 + '-h0', G2 + '-h3'], 'trecsys-m-on');
      YM.co.forEach(function (u) { mark(a, [G2 + '-' + u + '-0', G2 + '-' + u + '-3'], 'trecsys-m-on'); });
      if (k === 1) mark(a, [G2 + '-0-0'], 'trecsys-m-dim');
    }
    if (k === 4 || k === 5) {
      var p = IS[k - 4];
      p.nb.forEach(function (j) { mark(a, [G2 + '-0-' + j], 'trecsys-m-ok'); });
      mark(a, [G2 + '-r0', G2 + '-h' + p.i], 'trecsys-m-on');
    }
    /* the item-item table */
    a.rm(H2C, ST);
    H2C.forEach(function (id, n) {
      var i = Math.floor(n / 6), j = n % 6, s = SIM6[i][j];
      a.text(id, i === j ? '1' : f2(s));
      a.css(id, 'background', heatBg(s));
    });
    var picks = [];
    if (k === 2) picks = [[3, 0], [0, 3]];
    if (k === 3) picks = [[3, 0], [3, 1], [4, 2], [4, 5]];
    if (k === 4) picks = [[3, 0], [3, 1]];
    if (k === 5) picks = [[4, 2], [4, 5]];
    if (k >= 6) picks = [[0, 1], [0, 3]];
    mark(a, picks.map(function (p) { return H2 + '-' + p[0] + '-' + p[1]; }), 'trecsys-m-pick');
    a.rm(nameIds(H2, 6, 6), ST);
    if (k >= 3) mark(a, [H2 + '-r' + (k >= 6 ? 0 : k === 5 ? 4 : 3)].concat(k === 3 ? [H2 + '-r4'] : []), 'trecsys-m-on');
    /* yuzu vs matcha */
    a.rm(C2C, ST);
    YM.co.forEach(function (u, c) {
      a.text(C2 + 'g-h' + c, U5[u]);
      a.text(C2 + 'g-0-' + c, sg(YM.x[c]));
      a.text(C2 + 'g-1-' + c, sg(YM.y[c]));
    });
    a.text(C2 + 'r', fill('cos = {0} ÷ ({1} × {2}) = <b>{3}</b>', YM.top.toFixed(2), f2(YM.nx), f2(YM.ny), f2(YM.s)));
    /* right-hand card */
    if (k === 3) say(a, PC2, 2, 'top-2 neighbours, kept offline', [nbLine(3), nbLine(4)], 'Small enough to cache.');
    if (k === 4 || k === 5) {
      var q = IS[k - 4];
      say(a, PC2, 2, fill('score Aiko · {0}', IT6[q.i]),
        [fill('her own stars: {0}', q.nb.map(function (j) { return IT6[j] + ' ' + R5[0][j]; }).join(', ')), scoreLine(q)],
        fill('= <b>{0}</b> stars', f2(q.val)));
    }
    if (k === 6 || k === 7) say(a, PC2, 2, 'matcha page · also bought', [nbLine(0)], 'One table lookup, no user history needed.');
    if (k >= 8) say(a, PC2, 2, 'yuzu for Aiko', [fill('user-based: {0}', f2(UP[0].val)), fill('item-based: {0}', f2(IS[0].val))], 'Both say: recommend yuzu.');
    /* scale card */
    say(a, SC2, 3, 'at real-shop scale (example figures)',
      [fill('{0} users → {1} user pairs', comma(NU), sci(pairs(NU))), fill('{0} items → {1} item pairs', comma(NI), sci(pairs(NI))),
        fill('{0} ratings: {1} per item, {2} per user', comma(NR), comma(NR / NI), NR / NU)],
      'Long item vectors barely move: rebuild nightly.');
  };

  var sc2 = {
    level: 'mid', id: 'rs-item-knn', title: 'Item-Based Collaborative Filtering', pillar: 'Neighbours', file: 'item_knn.py',
    tag: 'Compare <b>items</b> instead of people: precompute which products are rated alike, then score a product from the shopper’s own history.',
    code: [
      'from math import sqrt',
      'ITEMS = ["matcha", "mochi", "miso",',
      '         "yuzu", "natto", "tofu"]',
      'R = {  # same Hanamori stars, 0 = not rated',
      '    "Aiko": [5, 4, 1, 0, 0, 2],',
      '    "Ben":  [5, 5, 2, 4, 1, 3],',
      '    "Chen": [1, 2, 5, 2, 4, 5],',
      '    "Dai":  [4, 3, 1, 5, 2, 0],',
      '    "Emi":  [2, 0, 4, 1, 5, 4]}',
      'M = {u: sum(r) / sum(1 for x in r if x)',
      '     for u, r in R.items()}   # user means',
      'def isim(i, j):  # adjusted cosine',
      '    co = [u for u in R',
      '          if R[u][i] and R[u][j]]',
      '    a = [R[u][i] - M[u] for u in co]',
      '    b = [R[u][j] - M[u] for u in co]',
      '    top = sum(x * y for x, y in zip(a, b))',
      '    return top / sqrt(sum(x * x for x in a)',
      '                      * sum(y * y for y in b))',
      'N = 6  # offline job: every pair, nightly',
      'SIM = [[isim(i, j) for j in range(N)]',
      '       for i in range(N)]',
      'def neighbours(i, k=2):',
      '    js = sorted(range(N),',
      '                key=lambda j: -SIM[i][j])',
      '    return [j for j in js if j != i][:k]',
      'def score(u, i):  # online: own stars only',
      '    nb = [j for j in neighbours(i) if R[u][j]]',
      '    top = sum(SIM[i][j] * R[u][j] for j in nb)',
      '    w = sum(abs(SIM[i][j]) for j in nb)',
      '    return top / w',
      'print(round(SIM[3][0], 2))      # 0.81',
      'for i in (3, 4):                # yuzu, natto',
      '    s = score("Aiko", i)',
      '    print(ITEMS[i], round(s, 2))',
      'print([ITEMS[j] for j in neighbours(0)])',
      '# yuzu 4.62  natto 1.43',
      '# matcha page -> [\'mochi\', \'yuzu\']'
    ].join('\n'),
    html:
      I('trecsys-m-il', 20, 6, 'Same Hanamori stars · now compare columns', { cls: 'label hidden' }) +
      I('trecsys-m-il2', 456, 6, 'item–item similarity', { cls: 'label hidden' }) +
      I(G2, 20, 32, gridHtml(G2, U5, IT6.concat(['mean']), { nw: 56, cw: 50 }), { cls: 'hidden' }) +
      I(H2, 456, 30, gridHtml(H2, IT6, IT6, { nw: 48, cw: 38, rh: 26 }), { cls: 'trecsys-m-heat hidden' }) +
      I(C2, 20, 236, '<div class="trecsys-m-hd">yuzu vs matcha · people who rated both</div>' +
        gridHtml(C2 + 'g', ['yuzu − mean', 'matcha − mean'], ['', '', '', ''], { nw: 120, cw: 60, rh: 26 }) +
        '<div class="trecsys-m-res" id="' + C2 + 'r"></div>', { w: 427, cls: 'card purple trecsys-m-card hidden' }) +
      card(SC2, 20, 236, 427, 'amber', 3) +
      card(PC2, 466, 242, 318, 'green', 2) +
      moral('trecsys-m-im', 'Items that are rated alike stay alike: precompute them, then look them up')
  };
  var L2 = function () { return at.apply(null, [sc2.code].concat([].slice.call(arguments))); };
  var U2 = function (f, t) { return upto(sc2.code, f, t); };
  sc2.steps = [
    { line: U2('R = {', '"Emi"'), say: 'Same stars, new angle: compare <b>items</b> (columns) instead of people. Is yuzu like the things Aiko already rated?', wait: 3600 },
    { line: U2('M = {u', 'R.items()').concat(U2('def isim', '* sum(y * y')), say: fill('Adjusted cosine: over people who rated both, subtract each <b>person’s</b> mean, then compare. Yuzu and matcha: <b>{0}</b>.', f2(SIM6[3][0])), wait: 4000 },
    { line: U2('N = 6', 'for i in range(N)]'), say: fill('An offline job scores <b>every pair</b> of items ({0} pairs here) and stores the table. Green: liked together. Red: opposite fans.', pairs(6)), wait: 4000 },
    { line: U2('def neighbours', 'return [j for j in js'), say: 'Keep only the top <b>k = 2</b> neighbours of each item. That short list is all the website needs.', wait: 3400 },
    { line: U2('def score', 'return top / w'), say: fill('Aiko’s yuzu score uses <b>her own stars</b> on yuzu’s neighbours: <b>{0}</b>. No other people at request time.', f2(IS[0].val)), wait: 4000 },
    { line: U2('for i in (3, 4)', 'print(ITEMS[i]').concat(L2('# yuzu 4.62')), say: fill('Natto’s neighbours are miso and tofu, which Aiko rated low: <b>{0}</b>.', f2(IS[1].val)), wait: 3400 },
    { line: L2('print([ITEMS[j]', '# matcha page'), say: 'The same table powers “<b>people who liked matcha also liked…</b>” on a product page, even for a visitor with no history.', wait: 3800 },
    { line: L2('N = 6'), say: 'At scale, shops have far fewer items than users, and each item has many raters, so its neighbours <b>change slowly</b> and can be rebuilt nightly.', wait: 4200 },
    { line: L2('# yuzu 4.62'), say: fill('User-based said {0}, item-based says {1}: both recommend <b>yuzu</b>.', f2(UP[0].val), f2(IS[0].val)), wait: 3800 }
  ];
  sc2.steps.forEach(function (st, k) { st.run = function (a) { draw2(a, k); }; });
  S.push(sc2);

  /* ======================= 3. Matrix factorisation ======================= */
  var U4 = ['Aiko', 'Ben', 'Chen', 'Dai'], IT4 = ['matcha', 'mochi', 'miso', 'natto'];
  var R4 = [[5, 4, 0, 1], [4, 0, 1, 1], [1, 2, 4, 0], [0, 2, 5, 4]];
  var P0 = [[1.0, 0.2], [0.8, 0.4], [0.3, 1.0], [0.2, 0.9]], Q0 = [[1.0, 0.3], [0.9, 0.2], [0.2, 1.0], [0.4, 0.8]];
  var LR = 0.05, REG = 0.02, EPOCHS = 20;
  var KNOWN = [];
  R4.forEach(function (r, u) { r.forEach(function (x, i) { if (x) KNOWN.push([u, i]); }); });
  var cp = function (M) { return M.map(function (r) { return r.slice(); }); };
  var dot = function (p, q) { return p[0] * q[0] + p[1] * q[1]; };
  var rmse = function (P, Q) {
    var se = 0;
    KNOWN.forEach(function (c) { var d = R4[c[0]][c[1]] - dot(P[c[0]], Q[c[1]]); se += d * d; });
    return Math.sqrt(se / KNOWN.length);
  };
  var MP = cp(P0), MQ = cp(Q0), FIRST = null, E0 = 0;
  var SNAP = [{ P: cp(MP), Q: cp(MQ), rm: rmse(MP, MQ) }];
  for (var ep = 1; ep <= EPOCHS; ep++) {
    KNOWN.forEach(function (c, n) {
      var u = c[0], i = c[1], e = R4[u][i] - dot(MP[u], MQ[i]);
      for (var f = 0; f < 2; f++) {
        var pu = MP[u][f], qi = MQ[i][f];
        MP[u][f] += LR * (e * qi - REG * pu);
        MQ[i][f] += LR * (e * pu - REG * qi);
      }
      if (ep === 1 && n === 0) { FIRST = { P: cp(MP), Q: cp(MQ), rm: rmse(MP, MQ) }; E0 = e; }
    });
    SNAP.push({ P: cp(MP), Q: cp(MQ), rm: rmse(MP, MQ) });
  }
  var FIN = SNAP[EPOCHS], BLANKS = [];
  R4.forEach(function (r, u) { r.forEach(function (x, i) { if (!x) BLANKS.push([u, i, dot(FIN.P[u], FIN.Q[i])]); }); });
  var v2 = function (p) { return '[' + p.map(function (x) { return x.toFixed(2); }).join(', ') + ']'; };
  chk(KNOWN.length === 12 && SNAP[0].rm.toFixed(2) === '2.51' && SNAP[1].rm.toFixed(2) === '1.97' && SNAP[5].rm.toFixed(2) === '0.48' &&
    FIN.rm.toFixed(2) === '0.08' && E0.toFixed(2) === '3.94' && v2(FIRST.P[0]) === '[1.20, 0.26]' && v2(FIRST.Q[0]) === '[1.20, 0.34]' &&
    BLANKS.map(function (b) { return b[2].toFixed(2); }).join() === '1.16,3.16,3.19,1.12' &&
    v2(FIN.P[0]) === '[2.19, 0.26]' && v2(FIN.P[3]) === '[0.36, 2.23]' && v2(FIN.Q[0]) === '[2.25, 0.14]' && v2(FIN.Q[2]) === '[0.28, 2.18]' &&
    SNAP.every(function (s, n) { return !n || s.rm < SNAP[n - 1].rm; }), 'mf');

  var GR = 'trecsys-m-fr', GP = 'trecsys-m-fp', GQ = 'trecsys-m-fq', GH = 'trecsys-m-fh', UC3 = 'trecsys-m-fu', CH3 = 'trecsys-m-fc';
  var ALL3 = ['trecsys-m-fl', 'trecsys-m-flr', 'trecsys-m-flp', 'trecsys-m-flq', 'trecsys-m-flh', 'trecsys-m-fx1', 'trecsys-m-fx2', GR, GP, GQ, GH, UC3, CH3, 'trecsys-m-fm'];
  var GRC = cellIds(GR, 4, 4), GPC = cellIds(GP, 4, 2), GQC = cellIds(GQ, 2, 4), GHC = cellIds(GH, 4, 4);
  var CX = function (e) { return 26 + e * 14.4; }, CY = function (v) { return 78 - v / 2.6 * 70; };
  var chart = function (E) {
    var pts = range(E + 1).map(function (e) { return CX(e).toFixed(1) + ',' + CY(SNAP[e].rm).toFixed(1); }).join(' ');
    return '<svg width="320" height="92" viewBox="0 0 320 92" aria-hidden="true">' +
      '<line class="trecsys-m-ax" x1="26" y1="78" x2="316" y2="78"/><line class="trecsys-m-ax" x1="26" y1="6" x2="26" y2="78"/>' +
      '<text class="trecsys-m-tk" x="20" y="' + (CY(2.5) + 4).toFixed(1) + '" text-anchor="end">2.5</text>' +
      '<text class="trecsys-m-tk" x="20" y="82" text-anchor="end">0</text>' +
      [0, 10, 20].map(function (e) { return '<text class="trecsys-m-tk" x="' + CX(e).toFixed(1) + '" y="91" text-anchor="middle">' + e + '</text>'; }).join('') +
      '<polyline class="trecsys-m-curve" points="' + pts + '"/>' +
      '<circle class="trecsys-m-dot" cx="' + CX(E).toFixed(1) + '" cy="' + CY(SNAP[E].rm).toFixed(1) + '" r="4"/></svg>';
  };
  var draw3 = function (a, k) {
    var on = 'trecsys-m-fl trecsys-m-flr ' + GR + (k >= 1 ? ' trecsys-m-flp trecsys-m-flq trecsys-m-fx1 ' + GP + ' ' + GQ : '') +
      (k >= 2 ? ' trecsys-m-flh trecsys-m-fx2 ' + GH + ' ' + CH3 : '') + (k >= 3 ? ' ' + UC3 : '') + (k >= 9 ? ' trecsys-m-fm' : '');
    vis(a, ALL3, on);
    var snap = k <= 2 ? SNAP[0] : k === 3 ? FIRST : k === 4 ? SNAP[1] : k === 5 ? SNAP[5] : FIN;
    var E = k <= 3 ? 0 : k === 4 ? 1 : k === 5 ? 5 : EPOCHS;
    a.rm(GRC.concat(GPC, GQC, GHC, [GP + '-h0', GP + '-h1'], nameIds(GQ, 2, 4)), ST);
    R4.forEach(function (r, u) {
      r.forEach(function (x, i) {
        var id = GR + '-' + u + '-' + i;
        if (x) { a.text(id, String(x)); return; }
        var filled = k >= 7;
        a.text(id, filled ? dot(FIN.P[u], FIN.Q[i]).toFixed(2) : '?');
        a.add(id, filled ? 'trecsys-m-new' : 'trecsys-m-tgt');
      });
    });
    snap.P.forEach(function (p, u) { p.forEach(function (x, f) { a.text(GP + '-' + u + '-' + f, x.toFixed(2)); }); });
    snap.Q.forEach(function (q, i) { q.forEach(function (x, f) { a.text(GQ + '-' + f + '-' + i, x.toFixed(2)); }); });
    R4.forEach(function (r, u) {
      r.forEach(function (x, i) {
        var id = GH + '-' + u + '-' + i;
        a.text(id, dot(snap.P[u], snap.Q[i]).toFixed(2));
        if (!x) a.add(id, k >= 7 ? 'trecsys-m-new' : 'trecsys-m-dim');
        else if (k >= 6) a.add(id, 'trecsys-m-ok');
      });
    });
    if (k === 2 || k === 3) {
      mark(a, [GP + '-0-0', GP + '-0-1', GQ + '-0-0', GQ + '-1-0', GH + '-0-0', GR + '-0-0'], 'trecsys-m-on');
    }
    if (k >= 8) {
      mark(a, [GP + '-0-0', GP + '-1-0', GQ + '-0-0', GQ + '-0-1'], 'trecsys-m-on');
      mark(a, [GP + '-2-1', GP + '-3-1', GQ + '-1-2', GQ + '-1-3'], 'trecsys-m-pick');
    }
    if (k >= 2) {
      a.text(CH3 + 's', chart(E));
      a.text(CH3 + 'v', fill('epoch {0} · RMSE <b>{1}</b>', E, SNAP[E].rm.toFixed(2)));
    }
    var rm = function (n) { return fill('RMSE {0} → <b>{1}</b>', SNAP[0].rm.toFixed(2), SNAP[n].rm.toFixed(2)); };
    if (k === 3) {
      say(a, UC3, 3, fill('one SGD step · Aiko × matcha (r = {0})', R4[0][0]), [
        fill('guess {0}×{1} + {2}×{3} = {4} → e = <b>{5}</b>', P0[0][0].toFixed(2), Q0[0][0].toFixed(2), P0[0][1].toFixed(2), Q0[0][1].toFixed(2),
          dot(P0[0], Q0[0]).toFixed(2), E0.toFixed(2)),
        fill('p ← p + {0}·(e·q − {1}·p) = {2}', LR, REG, v2(FIRST.P[0])),
        fill('q ← q + {0}·(e·p − {1}·q) = {2}', LR, REG, v2(FIRST.Q[0]))], '');
    }
    if (k === 4) say(a, UC3, 3, fill('epoch 1 · each of the {0} known stars once', KNOWN.length), [rm(1)], '');
    if (k === 5) say(a, UC3, 3, 'epoch 5', [rm(5)], '');
    if (k === 6) say(a, UC3, 3, fill('epoch {0}', EPOCHS), [rm(EPOCHS), 'The known stars now match R closely.'], '');
    if (k === 7) {
      say(a, UC3, 3, 'blanks filled by P · Qᵀ', BLANKS.map(function (b) { return fill('{0} · {1}: <b>{2}</b>', U4[b[0]], IT4[b[1]], b[2].toFixed(2)); }).slice(0, 3),
        fill('{0} · {1}: <b>{2}</b>', U4[BLANKS[3][0]], IT4[BLANKS[3][1]], BLANKS[3][2].toFixed(2)));
    }
    if (k >= 8) {
      say(a, UC3, 3, 'what the two factors learned', [
        fill('f1 ≈ tea and sweets: matcha {0}, mochi {1}', FIN.Q[0][0].toFixed(2), FIN.Q[1][0].toFixed(2)),
        fill('f2 ≈ savoury: miso {0}, natto {1}', FIN.Q[2][1].toFixed(2), FIN.Q[3][1].toFixed(2)),
        fill('λ = {0} keeps factors small, so 12 stars are not memorised', REG)], '');
    }
  };

  var sc3 = {
    level: 'mid', id: 'rs-mf', title: 'Matrix Factorisation', pillar: 'Latent Factors', file: 'mf_sgd.py',
    tag: 'Explain every star with a few hidden <b>tastes</b>: learn a short vector per user and per item so their dot product matches the known stars, then fill the blanks.',
    code: [
      'from math import sqrt',
      'R = [[5, 4, 0, 1],    # Aiko   0 = blank',
      '     [4, 0, 1, 1],    # Ben',
      '     [1, 2, 4, 0],    # Chen',
      '     [0, 2, 5, 4]]    # Dai',
      'P = [[1.0, 0.2], [0.8, 0.4],  # user factors',
      '     [0.3, 1.0], [0.2, 0.9]]',
      'Q = [[1.0, 0.3], [0.9, 0.2],  # item factors',
      '     [0.2, 1.0], [0.4, 0.8]]',
      'LR, REG = 0.05, 0.02',
      'known = [(u, i) for u in range(4)',
      '         for i in range(4) if R[u][i]]',
      'def dot(p, q):',
      '    return p[0] * q[0] + p[1] * q[1]',
      'def rmse():',
      '    se = sum((R[u][i] - dot(P[u], Q[i])) ** 2',
      '             for u, i in known)',
      '    return sqrt(se / len(known))',
      'print(0, round(rmse(), 2))         # 2.51',
      'for epoch in range(1, 21):',
      '    for u, i in known:',
      '        e = R[u][i] - dot(P[u], Q[i])',
      '        for f in range(2):',
      '            pu, qi = P[u][f], Q[i][f]',
      '            P[u][f] += LR * (e*qi - REG*pu)',
      '            Q[i][f] += LR * (e*pu - REG*qi)',
      '    if epoch in (1, 5, 20):',
      '        print(epoch, round(rmse(), 2))',
      'for u in range(4):      # fill the blanks',
      '    for i in range(4):',
      '        if not R[u][i]:',
      '            guess = dot(P[u], Q[i])',
      '            print(u, i, round(guess, 2))',
      '# epochs 1, 5, 20 -> 1.97  0.48  0.08',
      '# blanks: 1.16  3.16  3.19  1.12'
    ].join('\n'),
    html:
      I('trecsys-m-fl', 16, 6, 'Hanamori stars · 4 people × 4 items · 4 blanks', { cls: 'label hidden' }) +
      I('trecsys-m-flr', 16, 62, 'R · known stars', { cls: 'label hidden' }) +
      I('trecsys-m-flp', 300, 62, 'P · people', { cls: 'label hidden' }) +
      I('trecsys-m-flq', 712, 66, 'Qᵀ · items', { w: 80, cls: 'label trecsys-m-wrap hidden' }) +
      I('trecsys-m-flh', 712, 150, 'R̂ = P · Qᵀ', { w: 80, cls: 'label trecsys-m-wrap hidden' }) +
      I('trecsys-m-fx1', 274, 160, '≈', { cls: 'trecsys-m-op hidden' }) +
      I('trecsys-m-fx2', 426, 160, '×', { cls: 'trecsys-m-op hidden' }) +
      I(GR, 16, 85, gridHtml(GR, U4, IT4, { nw: 50, cw: 48, rh: 32 }), { cls: 'hidden' }) +
      I(GP, 300, 85, gridHtml(GP, U4, ['f1', 'f2'], { nw: 0, cw: 54, rh: 32 }), { cls: 'hidden' }) +
      I(GQ, 449, 4, gridHtml(GQ, ['f1', 'f2'], IT4, { nw: 30, cw: 54, rh: 32 }), { cls: 'hidden' }) +
      I(GH, 482, 110, gridHtml(GH, U4, IT4, { nw: 0, cw: 54, rh: 32, head: false }), { cls: 'hidden' }) +
      card(UC3, 16, 262, 410, 'purple', 3) +
      I(CH3, 440, 262, '<div class="trecsys-m-hd">RMSE on the known stars</div><div id="' + CH3 + 's" class="trecsys-m-chart"></div>' +
        '<div class="trecsys-m-ln" id="' + CH3 + 'v"></div>', { w: 344, cls: 'card blue trecsys-m-card hidden' }) +
      moral('trecsys-m-fm', 'A few hidden tastes explain the stars you have and predict the ones you don’t')
  };
  var L3 = function () { return at.apply(null, [sc3.code].concat([].slice.call(arguments))); };
  var U3 = function (f, t) { return upto(sc3.code, f, t); };
  sc3.steps = [
    { line: U3('R = [[5', '[0, 2, 5, 4]]'), say: fill('Four people, four items, <b>{0} known stars</b> and {1} blanks. Real shops are far emptier: most cells are blank.', KNOWN.length, BLANKS.length), wait: 3600 },
    { line: U3('P = [[1.0', '[0.4, 0.8]]'), say: 'Give every person and every item <b>2 hidden numbers</b> (latent factors), starting from fixed small values.', wait: 3600 },
    { line: U3('def dot', 'return p[0]').concat(L3('print(0, round')), say: fill('A guess is a <b>dot product</b>: Aiko · matcha = 1.0×1.0 + 0.2×0.3 = {0}. The true star is 5, so the start is poor (RMSE {1}).', dot(P0[0], Q0[0]).toFixed(2), SNAP[0].rm.toFixed(2)), wait: 4200 },
    { line: U3('e = R[u][i]', 'Q[i][f] +='), say: fill('<b>SGD</b>: measure the error e = {0}, then nudge both vectors towards each other. The λ term pulls them back towards 0.', E0.toFixed(2)), wait: 4400 },
    { line: U3('for epoch', 'for u, i in known'), say: fill('One <b>epoch</b> updates every known star once. RMSE falls from {0} to <b>{1}</b>.', SNAP[0].rm.toFixed(2), SNAP[1].rm.toFixed(2)), wait: 3600 },
    { line: U3('if epoch in', 'print(epoch'), say: fill('After 5 epochs: <b>{0}</b>. Each pass fixes a little more.', SNAP[5].rm.toFixed(2)), wait: 3200 },
    { line: L3('for epoch', '# epochs 1, 5, 20'), say: fill('After {0} epochs the error is <b>{1}</b>: P · Qᵀ reproduces the known stars.', EPOCHS, FIN.rm.toFixed(2)), wait: 3600 },
    { line: U3('for u in range(4)', 'print(u, i').concat(L3('# blanks')), say: 'Now the payoff: the same dot products give a value for <b>every blank</b>. Ben would probably like mochi (3.16).', wait: 4000 },
    { line: U3('P = [[1.0', '[0.4, 0.8]]').concat(L3('LR, REG')), say: 'The factors found real tastes on their own: <b>f1</b> lights up for matcha and mochi, <b>f2</b> for miso and natto. We only name them afterwards.', wait: 4200 },
    { line: L3('# blanks'), say: 'Matrix factorisation squeezes a huge sparse table into two thin ones, and the squeeze is what lets it <b>generalise</b>.', wait: 3800 }
  ];
  sc3.steps.forEach(function (st, k) { st.run = function (a) { draw3(a, k); }; });
  S.push(sc3);

  /* ======================= 4. Implicit feedback ======================= */
  var U4B = ['Aiko', 'Ben', 'Chen', 'Dai'], IT5 = ['matcha', 'mochi', 'miso', 'yuzu', 'natto'];
  var EVN = ['View', 'Add to cart', 'Purchase'], WT = [1, 3, 5], ALPHA = 2;
  /* user, item, event (0 view, 1 cart, 2 purchase), times */
  var LOG = [[0, 0, 0, 2], [0, 0, 1, 1], [0, 0, 2, 1], [0, 1, 0, 1], [1, 2, 0, 1], [1, 2, 2, 1],
    [1, 3, 0, 1], [2, 4, 0, 3], [2, 2, 1, 1], [3, 3, 1, 1], [3, 3, 2, 1], [3, 1, 0, 1]];
  var RI = U4B.map(function () { return [0, 0, 0, 0, 0]; });
  LOG.forEach(function (l) { RI[l[0]][l[1]] += WT[l[2]] * l[3]; });
  var PI = RI.map(function (r) { return r.map(function (x) { return x ? 1 : 0; }); });
  var CI = RI.map(function (r) { return r.map(function (x) { return 1 + ALPHA * x; }); });
  var GUESS = 0.6;
  var loss = function (u, i) { return CI[u][i] * Math.pow(PI[u][i] - GUESS, 2); };
  var LA = loss(0, 0), LB = loss(2, 3);
  var seed = 7;
  var rand = function (n) { seed = seed * 48271 % 2147483647; return seed % n; };
  var POS = range(5).filter(function (i) { return PI[0][i]; }), UNSEEN = range(5).filter(function (i) { return !PI[0][i]; });
  var PAIRS = POS.map(function (i) { return [i, UNSEEN[rand(UNSEEN.length)]]; });
  var NOBS = sum(PI.map(sum)), NUN = 20 - NOBS;
  chk(RI.map(function (r) { return r.join(''); }).join('|') === '101000|00610|00303|01080' && CI[0][0] === 21 && CI[0][1] === 3 &&
    LA.toFixed(2) === '3.36' && LB.toFixed(2) === '0.36' && (LA / LB).toFixed(1) === '9.3' &&
    PAIRS.join('|') === '0,3|1,2' && LOG.slice(0, 3).map(function (l) { return l[3]; }).join() === '2,1,1' && NOBS === 8 && NUN === 12, 'implicit');

  var LG = 'trecsys-m-lg', GX = 'trecsys-m-xg', BX = 'trecsys-m-xb';
  var ALL4 = ['trecsys-m-xl0', 'trecsys-m-xl', LG, 'trecsys-m-lw', GX, BX, 'trecsys-m-xm'];
  var GXC = cellIds(GX, 4, 5), GXN = nameIds(GX, 4, 5);
  var LGR = LOG.map(function (_, n) { return LG + n; });
  var draw4 = function (a, k) {
    var on = 'trecsys-m-xl0 ' + LG + (k >= 1 ? ' trecsys-m-lw' : '') + (k >= 2 ? ' trecsys-m-xl ' + GX : '') + (k >= 2 && k !== 4 ? ' ' + BX : '') +
      (k >= 9 ? ' trecsys-m-xm' : '');
    vis(a, ALL4, on);
    /* log rows */
    a.rm(LGR, ST);
    LOG.forEach(function (l, n) { a.text(LG + n + 'w', k >= 1 ? '= ' + WT[l[2]] * l[3] : ''); });
    if (k === 2) mark(a, LGR.slice(0, 3), 'trecsys-m-on');
    /* matrix */
    var mode = k <= 3 ? 'r' : k === 4 || k >= 7 ? 'p' : 'c';
    a.text('trecsys-m-xl', mode === 'r' ? 'r = weighted events' : mode === 'p' ? 'p = preference: 1 if anything happened' :
      fill('c = confidence = 1 + α·r  (α = {0})', ALPHA));
    a.rm(GXC.concat(GXN), ST);
    RI.forEach(function (r, u) {
      r.forEach(function (x, i) {
        var id = GX + '-' + u + '-' + i;
        a.text(id, mode === 'r' ? (x ? String(x) : k >= 3 ? '?' : '') : mode === 'p' ? String(PI[u][i]) : String(CI[u][i]));
        if (!x) a.add(id, mode === 'r' && k >= 3 ? 'trecsys-m-tgt' : 'trecsys-m-x');
        else if (mode !== 'r') a.add(id, 'trecsys-m-ok');
      });
    });
    if (k === 2) mark(a, [GX + '-0-0'], 'trecsys-m-on');
    if (k === 3) mark(a, [GX + '-2-3'], 'trecsys-m-on');
    if (k === 6) { a.rm(GX + '-0-0', ST); mark(a, [GX + '-0-0'], 'trecsys-m-on'); a.rm(GX + '-2-3', ST); mark(a, [GX + '-2-3'], 'trecsys-m-tgt'); }
    if (k >= 7) {
      [1, 2, 3].forEach(function (u) { mark(a, range(5).map(function (i) { return GX + '-' + u + '-' + i; }), 'trecsys-m-dim'); });
      UNSEEN.forEach(function (i) { a.rm(GX + '-0-' + i, ST); mark(a, [GX + '-0-' + i], 'trecsys-m-tgt'); });
      mark(a, [GX + '-r0'], 'trecsys-m-on');
      if (k === 8) { a.rm(GX + '-0-' + PAIRS[0][1], ST); mark(a, [GX + '-0-' + PAIRS[0][1]], 'trecsys-m-bad'); }
    }
    /* bottom card */
    var pairLine = function (p) { return fill('{0} <b>&gt;</b> {1}', IT5[p[0]], IT5[p[1]]); };
    if (k === 2) say(a, BX, 3, 'Aiko × matcha', [fill('2 × {0} + 1 × {1} + 1 × {2} = <b>{3}</b>', WT[0], WT[1], WT[2], RI[0][0])], '');
    if (k === 3) say(a, BX, 3, fill('{0} observed · {1} unobserved', NOBS, NUN),
      ['Unobserved ≠ disliked: Chen may never have seen yuzu.', 'There are no negatives, only missing data.'], '');
    if (k === 5) say(a, BX, 3, 'how sure are we?', [fill('Aiko · matcha: c = <b>{0}</b> (very sure)', CI[0][0]), fill('Aiko · mochi: c = {0} (one view: weak)', CI[0][1]),
      'every 0 gets c = 1: a soft “probably not”'], '');
    if (k === 6) say(a, BX, 3, fill('loss = c × (p − guess)², guess = {0} for both', GUESS),
      [fill('Aiko · matcha: {0} × (1 − {1})² = <b>{2}</b>', CI[0][0], GUESS, LA.toFixed(2)), fill('Chen · yuzu: {0} × (0 − {1})² = <b>{2}</b>', CI[2][3], GUESS, LB.toFixed(2))],
      fill('Missing a strong positive costs {0}× more.', (LA / LB).toFixed(1)));
    if (k === 7) say(a, BX, 3, 'Aiko: one sampled unobserved item per positive', PAIRS.map(pairLine), 'Train: score each positive above its negative.');
    if (k >= 8) say(a, BX, 3, 'a sampled “negative” can be wrong', PAIRS.map(pairLine),
      fill('The user-based lesson predicted yuzu {0} for Aiko: unobserved, not disliked.', f2(UP[0].val)));
  };

  var sc4 = {
    level: 'mid', id: 'rs-implicit', title: 'Implicit Feedback', pillar: 'Signals', file: 'implicit.py',
    tag: 'Most shops have no stars, only <b>clicks, carts and purchases</b>. Turn them into a preference plus a <b>confidence</b>, and treat blanks as unknown, not as dislikes.',
    code: [
      'USERS = ["Aiko", "Ben", "Chen", "Dai"]',
      'ITEMS = ["matcha", "mochi", "miso",',
      '         "yuzu", "natto"]',
      'LOG = [  # (user, item, event, times)',
      '    (0, 0, "view", 2), (0, 0, "cart", 1),',
      '    (0, 0, "buy", 1), (0, 1, "view", 1),',
      '    (1, 2, "view", 1), (1, 2, "buy", 1),',
      '    (1, 3, "view", 1), (2, 4, "view", 3),',
      '    (2, 2, "cart", 1), (3, 3, "cart", 1),',
      '    (3, 3, "buy", 1), (3, 1, "view", 1)]',
      'W = {"view": 1, "cart": 3, "buy": 5}',
      'ALPHA = 2',
      'r = [[0] * 5 for _ in USERS]',
      'for u, i, ev, n in LOG:',
      '    r[u][i] += W[ev] * n',
      'p = [[1 if x else 0 for x in row]',
      '     for row in r]',
      'c = [[1 + ALPHA * x for x in row]',
      '     for row in r]',
      'def loss(u, i, guess):  # one cell',
      '    return c[u][i] * (p[u][i] - guess) ** 2',
      'print(r[0], c[0])    # Aiko',
      'a, b = loss(0, 0, 0.6), loss(2, 3, 0.6)',
      'print(round(a, 2), round(b, 2))',
      'seed = 7',
      'def rand(n):  # tiny fixed-seed generator',
      '    global seed',
      '    seed = seed * 48271 % 2147483647',
      '    return seed % n',
      'pos = [i for i in range(5) if p[0][i]]',
      'unseen = [i for i in range(5) if not p[0][i]]',
      'for i in pos:  # one sampled negative each',
      '    j = unseen[rand(len(unseen))]',
      '    print(ITEMS[i], ">", ITEMS[j])',
      '# [10, 1, 0, 0, 0] [21, 3, 1, 1, 1]',
      '# 3.36  0.36',
      '# matcha > yuzu   mochi > miso'
    ].join('\n'),
    html:
      I('trecsys-m-xl0', 16, 6, 'Hanamori online shop · one week of events', { cls: 'label hidden' }) +
      I(LG, 16, 30, '<div class="trecsys-m-hd">event log</div>' + LOG.map(function (l, n) {
        return '<div class="trecsys-m-lr" id="' + LG + n + '"><span class="trecsys-m-lu">' + U4B[l[0]] + ' · ' + IT5[l[1]] + '</span>' +
          '<span class="trecsys-m-le">' + EVN[l[2]] + ' ×' + l[3] + '</span><b id="' + LG + n + 'w"></b></div>';
      }).join(''), { w: 296, cls: 'card gray trecsys-m-card hidden' }) +
      I('trecsys-m-lw', 16, 318, '<div class="trecsys-m-hd">event weights</div>' + EVN.map(function (e, n) {
        return '<span class="trecsys-m-wt">' + e + ' <b>' + WT[n] + '</b></span>';
      }).join(''), { w: 296, cls: 'card amber trecsys-m-card hidden' }) +
      I('trecsys-m-xl', 330, 30, '–', { cls: 'label hidden' }) +
      I(GX, 330, 54, gridHtml(GX, U4B, IT5, { nw: 56, cw: 56, rh: 30 }), { cls: 'hidden' }) +
      card(BX, 330, 222, 454, 'purple', 3) +
      moral('trecsys-m-xm', 'Every event is a positive with a confidence; a blank is unknown, not a dislike')
  };
  var L4 = function () { return at.apply(null, [sc4.code].concat([].slice.call(arguments))); };
  var U4L = function (f, t) { return upto(sc4.code, f, t); };
  sc4.steps = [
    { line: U4L('LOG = [', '(3, 3, "buy"'), say: 'Hanamori’s web shop has <b>no stars</b>. It only knows what people did: views, carts and purchases.', wait: 3400 },
    { line: L4('W = {'), say: fill('Not all events mean the same. Weight them: <b>view {0} &lt; cart {1} &lt; purchase {2}</b>.', WT[0], WT[1], WT[2]), wait: 3600 },
    { line: U4L('r = [[0]', 'r[u][i] += W[ev]'), say: fill('Add up the weighted events per person and item: Aiko · matcha = <b>{0}</b>.', RI[0][0]), wait: 3600 },
    { line: U4L('r = [[0]', 'r[u][i] += W[ev]'), say: fill('{0} cells are blank. That is <b>not a dislike</b>: Chen may never have seen yuzu. Implicit data has no negatives.', NUN), wait: 4000 },
    { line: U4L('p = [[1 if', 'for row in r]'), say: 'Split each cell into two numbers. <b>Preference</b> p: 1 if anything happened, else 0.', wait: 3400 },
    { line: U4L('c = [[1 + ALPHA', 'for row in r]').concat(L4('ALPHA = 2')), say: fill('<b>Confidence</b> c = 1 + α·r: a purchase-heavy cell counts {0}×; a blank still counts 1, as a weak “probably not”.', CI[0][0]), wait: 4200 },
    { line: U4L('def loss', 'print(round(a, 2)').concat(L4('# 3.36')), say: fill('In the loss, confidence weights each error. The same guess misses Aiko · matcha <b>{0}×</b> more expensively than a blank.', (LA / LB).toFixed(1)), wait: 4200 },
    { line: U4L('seed = 7', 'print(ITEMS[i], ">"'), say: 'Scoring every blank is costly. <b>Negative sampling</b> picks a few unobserved items per positive and trains “positive above negative”.', wait: 4200 },
    { line: L4('# matcha > yuzu'), say: 'But a sampled negative may be a <b>future purchase</b>: yuzu is exactly what the user-based lesson predicted Aiko would love.', wait: 4000 },
    { line: L4('# matcha > yuzu'), say: 'Weight events, keep confidence, and never read a blank as a “no”.', wait: 3600 }
  ];
  sc4.steps.forEach(function (st, k) { st.run = function (a) { draw4(a, k); }; });
  S.push(sc4);

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rs-user-knn': {
      facts: [
        ['Collaborative filtering', 'Recommends from the behaviour of many users, without knowing what the items are'],
        ['Co-rated items', 'Items both users rated; similarity is computed only on these'],
        ['Mean-centring', 'Subtract each user’s average star so generous and harsh raters become comparable'],
        ['Pearson similarity', 'Cosine of the mean-centred ratings; runs from −1 (opposite) to +1 (same taste)'],
        ['k nearest neighbours', 'Only the k most similar users who rated the item vote on the prediction']
      ],
      pitfalls: [
        'Trusting a similarity computed from one or two co-rated items: shrink it towards 0 or require a minimum overlap.',
        'Forgetting to mean-centre, so a generous rater looks like a fan of everything.',
        'Comparing every user with every other user at request time: it does not scale past a small shop.',
        'Predictions outside the star range: clip them to 1–5 before showing or ranking.'
      ],
      uses: [
        'Small catalogues and communities where people’s tastes are the main signal (clubs, niche shops).',
        'A transparent baseline: “people like you rated this highly” is easy to explain to a customer.',
        'Finding look-alike customers for a marketing campaign.'
      ],
      interview: [
        { q: 'Why mean-centre ratings before computing similarity?', a: 'Users use the scale differently. Subtracting each user’s mean turns stars into “above or below my usual”, so a generous and a harsh rater with the same taste come out as similar.' },
        { q: 'What problems does user-based CF have at scale?', a: 'There are many users and each has few ratings, so neighbours are noisy, change quickly and are expensive to compute for every request. Sparse overlap also makes similarities unreliable.' },
        { q: 'How do you choose k?', a: 'Tune it on held-out ratings. A small k follows a few very similar users (noisy); a large k averages in weak neighbours (bland). Typical values are 20 to 50.' }
      ]
    },
    'rs-item-knn': {
      facts: [
        ['Item-based CF', 'Recommends items similar to ones the user already rated or bought'],
        ['Adjusted cosine', 'Item–item cosine after subtracting each user’s mean, so rater habits do not leak in'],
        ['Precomputation', 'The item–item table is built offline (for example nightly) and only looked up online'],
        ['Neighbour list', 'Keeping the top k neighbours per item makes the table small and fast to serve'],
        ['Cold start', 'A new item has no co-ratings, so it has no neighbours until people interact with it']
      ],
      pitfalls: [
        'Popular items become everyone’s neighbour: normalise or penalise popularity.',
        'Using plain cosine on raw stars, where almost every pair looks similar because all stars are positive.',
        'Similarities from very few co-raters: require a minimum overlap or shrink them.',
        'Never rebuilding the table, so new items and changing seasons are ignored.'
      ],
      uses: [
        '“Customers who bought this also bought…” shelves on product pages.',
        'Recommendations for anonymous visitors from the items in their current session or cart.',
        'Large shops and streaming catalogues where items are far fewer and steadier than users.'
      ],
      interview: [
        { q: 'Why is item-based CF more stable than user-based CF?', a: 'Items usually have many more ratings than users, and an item’s audience changes slowly. So item–item similarities move little from day to day and can be precomputed and cached.' },
        { q: 'How do you serve item-based recommendations fast?', a: 'Build the item–item neighbour lists offline and store them in a key–value store. At request time, read the neighbours of the user’s recent items and add up the weighted scores.' },
        { q: 'How would you explain an item-based recommendation?', a: 'Point to the user’s own item: “Because you liked matcha.” This is one of the method’s strengths.' }
      ]
    },
    'rs-mf': {
      facts: [
        ['Latent factors', 'A short vector per user and per item; their dot product is the predicted rating'],
        ['Rank k', 'The number of factors; small k forces the model to find general tastes'],
        ['SGD', 'Stochastic gradient descent: for each known rating, move both vectors a little to reduce the error'],
        ['Regularisation λ', 'A penalty on large factors that stops the model memorising the few known ratings'],
        ['ALS', 'Alternating least squares: fix one side, solve the other exactly; easy to run in parallel']
      ],
      pitfalls: [
        'Measuring error only on the training cells; always keep a held-out set of ratings.',
        'A learning rate that is too high, so the error jumps around or explodes.',
        'Leaving out bias terms: a global mean, user bias and item bias explain much of the rating on their own.',
        'Reading meaning into factors too eagerly; they are only numbers the model found useful.'
      ],
      uses: [
        'Rating prediction and “top picks for you” in shops and streaming services.',
        'Item embeddings for “similar items” and for clustering a catalogue.',
        'A strong baseline before trying neural recommenders.'
      ],
      interview: [
        { q: 'Why does matrix factorisation generalise better than neighbourhood methods on sparse data?', a: 'It shares information through a few factors: every rating updates a user and an item vector that are used for many other predictions, so it can link users with no co-rated items.' },
        { q: 'What does regularisation do in matrix factorisation?', a: 'It adds λ times the squared size of the factors to the loss, which keeps vectors small. Without it, users and items with few ratings get extreme vectors that fit their stars exactly and predict poorly.' },
        { q: 'SGD or ALS?', a: 'SGD is simple and flexible for explicit ratings. ALS solves each side in closed form and parallelises well, and is the usual choice for implicit feedback with confidence weights.' }
      ]
    },
    'rs-implicit': {
      facts: [
        ['Implicit feedback', 'Signals from behaviour (views, clicks, carts, purchases, watch time) instead of explicit stars'],
        ['Preference p', '1 if the user interacted with the item, else 0'],
        ['Confidence c', 'How much to trust p, often 1 + α·r where r is the (weighted) count of events'],
        ['Negative sampling', 'Train on a few sampled unobserved items per positive instead of all of them'],
        ['BPR', 'Bayesian personalised ranking: learn to score an observed item above a sampled unobserved one']
      ],
      pitfalls: [
        'Treating every unobserved item as a dislike; most were simply never seen.',
        'Counting a bot’s or a refresh loop’s views as strong interest; clean and cap counts first.',
        'Recommending items the user just bought again, when the product is not a repeat purchase.',
        'Sampling negatives uniformly so they are too easy; popular-but-unseen items make harder, more useful negatives.'
      ],
      uses: [
        'E-commerce “recommended for you” from clicks, carts and orders.',
        'Video and music services, using watch or listen time as confidence.',
        'News and ads, where explicit ratings almost never exist.'
      ],
      interview: [
        { q: 'Why can’t you treat implicit data like ratings?', a: 'There are no negatives: a missing click may mean the user never saw the item. And the count measures confidence, not how much the user liked it. So split it into preference and confidence.' },
        { q: 'How would you weight different event types?', a: 'Start from business meaning (purchase > cart > view), then tune the weights and α on offline metrics such as recall@k on held-out purchases, and confirm with an A/B test.' },
        { q: 'What is negative sampling and what can go wrong?', a: 'Pick a few unobserved items per positive and train the model to rank the positive higher. Sampled items may be future positives, so use many samples, weight them softly and evaluate on held-out interactions.' }
      ]
    }
  });
})();
