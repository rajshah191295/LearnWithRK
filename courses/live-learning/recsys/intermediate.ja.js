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
    a.text(C1 + 'r', k <= 1 ? fill('数えるのはこの <b>{0}</b> 品目だけです。', AB.co.length) :
      k === 2 ? fill('Ben の 3 は <b>{0}</b>：本人の平均より下です。', sg(AB.y[3])) :
        fill('Σ a·b = {0} ÷ ({1} × {2}) = <b>{3}</b>', AB.top.toFixed(2), f2(AB.nx), f2(AB.ny), f2(AB.s)));
    /* prediction card */
    if (k >= 5 && k <= 7) {
      var q = UP[k === 7 ? 1 : 0];
      say(a, PC1, 2, fill('Aiko · {0} を予測', IT6[q.i]),
        [fill('評価済みの近い k = 2 人：{0} {1}、{2} {3}', U5[q.nb[0]], f2(USIM[q.nb[0]]), U5[q.nb[1]], f2(USIM[q.nb[1]])),
          k >= 6 ? predLine(q) : ''], k >= 6 ? fill('= 星 <b>{0}</b>', f2(q.val)) : '');
    } else if (k >= 8) {
      say(a, PC1, 2, 'Aiko のおすすめ順', [fill('1. yuzu {0} → おすすめ', f2(UP[0].val)), fill('2. natto {0} → 見送り', f2(UP[1].val))],
        'Ben と Dai は yuzu が大好き。Aiko もきっと気に入ります。');
    }
  };

  var sc1 = {
    level: 'mid', id: 'rs-user-knn', title: 'ユーザーベース協調フィルタリング', pillar: '近傍', file: 'user_knn.py',
    tag: '好みが最も似ている客を見つけ、似ている度合いで重み付けして<b>その評価を借ります</b>。',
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
      I('trecsys-m-ul', 20, 6, 'Hanamori Market · 星 1–5 · – = 未評価', { cls: 'label hidden' }) +
      I(G1, 20, 32, gridHtml(G1, U5, IT6.concat(['平均']), { nw: 56, cw: 50 }), { cls: 'hidden' }) +
      I(SM1, 470, 32, '<div class="trecsys-m-hd">Aiko との類似度</div>' + [1, 2, 3, 4].map(function (v) {
        return '<div class="trecsys-m-sr" id="' + SM1 + v + '"><span class="trecsys-m-sn">' + U5[v] + '</span>' +
          '<span class="trecsys-m-dv"><i id="' + SM1 + v + 'b"></i></span><b id="' + SM1 + v + 'v">–</b></div>';
      }).join(''), { w: 292, cls: 'card blue trecsys-m-card hidden' }) +
      I(C1, 20, 236, '<div class="trecsys-m-hd">Aiko と Ben · 両方が評価した品目</div>' +
        gridHtml(C1 + 'g', [U5[0], U5[1]], AB.co.map(function (i) { return IT6[i]; }), { nw: 104, cw: 56, rh: 26 }) +
        '<div class="trecsys-m-res" id="' + C1 + 'r"></div>', { w: 427, cls: 'card purple trecsys-m-card hidden' }) +
      card(PC1, 470, 214, 292, 'green', 2) +
      moral('trecsys-m-um', '似た人があなたを予測する：類似度で重み付けして星を借りる')
  };
  var L1 = function () { return at.apply(null, [sc1.code].concat([].slice.call(arguments))); };
  var U1 = function (f, t) { return upto(sc1.code, f, t); };
  sc1.steps = [
    { line: U1('R = {', '"Emi"'), say: 'Hanamori Market には5人の客の星評価があります。Aiko は <b>yuzu</b> と <b>natto</b> を評価していません。すすめるべきでしょうか？', wait: 3400 },
    { line: U1('def sim', 'if R[u][i] and R[v][i]'), say: fill('Aiko と Ben を比べるには、<b>両方が評価した {0} 品目</b>だけを使います。空欄は好みについて何も語りません。', AB.co.length), wait: 3400 },
    { line: U1('def mean', 'return sum(got)').concat(U1('a = [R[u][i]', 'b = [R[v][i]')), say: fill('Ben は甘めの採点者で平均は {0}。彼の 3 は「いまいち」の意味です。<b>各人の平均を引く</b>と、好き嫌いだけが残ります。', f2(MEAN[1])), wait: 3800 },
    { line: U1('top = sum(x * y', '* sum(y * y'), say: fill('ピアソン類似度：中心化した星を掛けて足し、両方の長さで割ります。Aiko と Ben は <b>{0}</b>。とても似ています。', f2(AB.s)), wait: 3800 },
    { line: U1('for v in ("Ben"', 'print(v, round').concat(L1('# Ben 0.93')), say: fill('全員について計算します。Dai も似ています（<b>{0}</b>）。Chen と Emi は<b>正反対</b>です（{1}）。', f2(USIM[3]), f2(USIM[2])), wait: 3600 },
    { line: U1('def predict', '[-k:]'), say: 'Aiko の yuzu を予測するには、yuzu を評価した人のうち<b>最も似た k = 2 人</b>、Ben と Dai を使います。', wait: 3400 },
    { line: U1('top = sum(s *', 'return mean(u) + top / w'), say: fill('予測 = Aiko の平均 + 近傍の中心化した星を類似度で重み付けした値：星 <b>{0}</b> です。', f2(UP[0].val)), wait: 4000 },
    { line: U1('for i, name', 'print(name, round(p, 2))'), say: fill('natto も同じ近傍ですが、2人とも低評価でした：星 <b>{0}</b> です。', f2(UP[1].val)), wait: 3400 },
    { line: L1('# yuzu 4.32'), say: 'Aiko の未評価品を予測値で並べます：<b>yuzu をおすすめ</b>し、natto は見送ります。', wait: 3800 }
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
    if (k === 3) say(a, PC2, 2, '上位2近傍（オフラインで保存）', [nbLine(3), nbLine(4)], 'キャッシュできるほど小さい表です。');
    if (k === 4 || k === 5) {
      var q = IS[k - 4];
      say(a, PC2, 2, fill('Aiko · {0} のスコア', IT6[q.i]),
        [fill('本人の星：{0}', q.nb.map(function (j) { return IT6[j] + ' ' + R5[0][j]; }).join(', ')), scoreLine(q)],
        fill('= 星 <b>{0}</b>', f2(q.val)));
    }
    if (k === 6 || k === 7) say(a, PC2, 2, 'matcha のページ · 一緒に買われた品', [nbLine(0)], '表を1回引くだけ。利用者の履歴は不要です。');
    if (k >= 8) say(a, PC2, 2, 'Aiko への yuzu', [fill('ユーザーベース：{0}', f2(UP[0].val)), fill('アイテムベース：{0}', f2(IS[0].val))], 'どちらも yuzu をおすすめします。');
    /* scale card */
    say(a, SC2, 3, '実店舗の規模では（例の数値）',
      [fill('利用者 {0} 人 → ペア {1}', comma(NU), sci(pairs(NU))), fill('品目 {0} 件 → ペア {1}', comma(NI), sci(pairs(NI))),
        fill('評価 {0} 件：品目あたり {1}、利用者あたり {2}', comma(NR), comma(NR / NI), NR / NU)],
      '長い品目ベクトルはほぼ動かない：毎晩再計算で十分です。');
  };

  var sc2 = {
    level: 'mid', id: 'rs-item-knn', title: 'アイテムベース協調フィルタリング', pillar: '近傍', file: 'item_knn.py',
    tag: '人ではなく<b>品目</b>を比べます。似た評価を受ける商品を事前に計算し、客自身の履歴から商品を採点します。',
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
      I('trecsys-m-il', 20, 6, '同じ Hanamori の星 · 今度は列を比較', { cls: 'label hidden' }) +
      I('trecsys-m-il2', 456, 6, '品目間の類似度', { cls: 'label hidden' }) +
      I(G2, 20, 32, gridHtml(G2, U5, IT6.concat(['平均']), { nw: 56, cw: 50 }), { cls: 'hidden' }) +
      I(H2, 456, 30, gridHtml(H2, IT6, IT6, { nw: 48, cw: 38, rh: 26 }), { cls: 'trecsys-m-heat hidden' }) +
      I(C2, 20, 236, '<div class="trecsys-m-hd">yuzu と matcha · 両方を評価した人</div>' +
        gridHtml(C2 + 'g', ['yuzu − 平均', 'matcha − 平均'], ['', '', '', ''], { nw: 120, cw: 60, rh: 26 }) +
        '<div class="trecsys-m-res" id="' + C2 + 'r"></div>', { w: 427, cls: 'card purple trecsys-m-card hidden' }) +
      card(SC2, 20, 236, 427, 'amber', 3) +
      card(PC2, 466, 242, 318, 'green', 2) +
      moral('trecsys-m-im', '似た評価の品目は似たまま：事前に計算し、引くだけにする')
  };
  var L2 = function () { return at.apply(null, [sc2.code].concat([].slice.call(arguments))); };
  var U2 = function (f, t) { return upto(sc2.code, f, t); };
  sc2.steps = [
    { line: U2('R = {', '"Emi"'), say: '同じ星を別の角度から。人ではなく<b>品目</b>（列）を比べます。yuzu は Aiko が評価済みの品に似ているでしょうか？', wait: 3600 },
    { line: U2('M = {u', 'R.items()').concat(U2('def isim', '* sum(y * y')), say: fill('調整コサイン：両方を評価した人について、<b>各人の</b>平均を引いてから比べます。yuzu と matcha は <b>{0}</b> です。', f2(SIM6[3][0])), wait: 4000 },
    { line: U2('N = 6', 'for i in range(N)]'), say: fill('オフラインの処理が品目の<b>全ペア</b>（ここでは {0} ペア）を採点して表に保存します。緑は一緒に好まれる組、赤は好みが逆の組です。', pairs(6)), wait: 4000 },
    { line: U2('def neighbours', 'return [j for j in js'), say: '各品目の上位 <b>k = 2</b> 近傍だけを残します。サイトに必要なのはこの短いリストだけです。', wait: 3400 },
    { line: U2('def score', 'return top / w'), say: fill('Aiko の yuzu のスコアは、yuzu の近傍に付けた<b>本人の星</b>だけで計算します：<b>{0}</b>。リクエスト時に他人のデータは不要です。', f2(IS[0].val)), wait: 4000 },
    { line: U2('for i in (3, 4)', 'print(ITEMS[i]').concat(L2('# yuzu 4.62')), say: fill('natto の近傍は miso と tofu で、Aiko はどちらも低評価です：<b>{0}</b>。', f2(IS[1].val)), wait: 3400 },
    { line: L2('print([ITEMS[j]', '# matcha page'), say: '同じ表が商品ページの「<b>matcha が好きな人はこちらも…</b>」を支えます。履歴のない訪問者にも使えます。', wait: 3800 },
    { line: L2('N = 6'), say: '大規模な店では品目数が利用者数よりずっと少なく、各品目に多くの評価者がいます。そのため近傍は<b>ゆっくりしか変わらず</b>、毎晩の再計算で間に合います。', wait: 4200 },
    { line: L2('# yuzu 4.62'), say: fill('ユーザーベースは {0}、アイテムベースは {1}。どちらも <b>yuzu</b> をすすめます。', f2(UP[0].val), f2(IS[0].val)), wait: 3800 }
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
      a.text(CH3 + 'v', fill('エポック {0} · RMSE <b>{1}</b>', E, SNAP[E].rm.toFixed(2)));
    }
    var rm = function (n) { return fill('RMSE {0} → <b>{1}</b>', SNAP[0].rm.toFixed(2), SNAP[n].rm.toFixed(2)); };
    if (k === 3) {
      say(a, UC3, 3, fill('SGD を1回 · Aiko × matcha（r = {0}）', R4[0][0]), [
        fill('予測 {0}×{1} + {2}×{3} = {4} → e = <b>{5}</b>', P0[0][0].toFixed(2), Q0[0][0].toFixed(2), P0[0][1].toFixed(2), Q0[0][1].toFixed(2),
          dot(P0[0], Q0[0]).toFixed(2), E0.toFixed(2)),
        fill('p ← p + {0}·(e·q − {1}·p) = {2}', LR, REG, v2(FIRST.P[0])),
        fill('q ← q + {0}·(e·p − {1}·q) = {2}', LR, REG, v2(FIRST.Q[0]))], '');
    }
    if (k === 4) say(a, UC3, 3, fill('エポック 1 · 既知の星 {0} 個を1回ずつ', KNOWN.length), [rm(1)], '');
    if (k === 5) say(a, UC3, 3, 'エポック 5', [rm(5)], '');
    if (k === 6) say(a, UC3, 3, fill('エポック {0}', EPOCHS), [rm(EPOCHS), '既知の星が R とほぼ一致しました。'], '');
    if (k === 7) {
      say(a, UC3, 3, 'P · Qᵀ で埋めた空欄', BLANKS.map(function (b) { return fill('{0} · {1}: <b>{2}</b>', U4[b[0]], IT4[b[1]], b[2].toFixed(2)); }).slice(0, 3),
        fill('{0} · {1}: <b>{2}</b>', U4[BLANKS[3][0]], IT4[BLANKS[3][1]], BLANKS[3][2].toFixed(2)));
    }
    if (k >= 8) {
      say(a, UC3, 3, '2つの因子が学んだこと', [
        fill('f1 ≈ お茶と甘味：matcha {0}、mochi {1}', FIN.Q[0][0].toFixed(2), FIN.Q[1][0].toFixed(2)),
        fill('f2 ≈ 塩味・発酵：miso {0}、natto {1}', FIN.Q[2][1].toFixed(2), FIN.Q[3][1].toFixed(2)),
        fill('λ = {0} が因子を小さく保ち、12 個の星を丸暗記させません', REG)], '');
    }
  };

  var sc3 = {
    level: 'mid', id: 'rs-mf', title: '行列分解', pillar: '潜在因子', file: 'mf_sgd.py',
    tag: 'すべての星を少数の隠れた<b>好み</b>で説明します。利用者と品目ごとに短いベクトルを学び、その内積を既知の星に合わせてから空欄を埋めます。',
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
      I('trecsys-m-fl', 16, 6, 'Hanamori の星 · 4人 × 4品目 · 空欄 4', { cls: 'label hidden' }) +
      I('trecsys-m-flr', 16, 62, 'R · 既知の星', { cls: 'label hidden' }) +
      I('trecsys-m-flp', 300, 62, 'P · 人', { cls: 'label hidden' }) +
      I('trecsys-m-flq', 712, 66, 'Qᵀ · 品目', { w: 80, cls: 'label trecsys-m-wrap hidden' }) +
      I('trecsys-m-flh', 712, 150, 'R̂ = P · Qᵀ', { w: 80, cls: 'label trecsys-m-wrap hidden' }) +
      I('trecsys-m-fx1', 274, 160, '≈', { cls: 'trecsys-m-op hidden' }) +
      I('trecsys-m-fx2', 426, 160, '×', { cls: 'trecsys-m-op hidden' }) +
      I(GR, 16, 85, gridHtml(GR, U4, IT4, { nw: 50, cw: 48, rh: 32 }), { cls: 'hidden' }) +
      I(GP, 300, 85, gridHtml(GP, U4, ['f1', 'f2'], { nw: 0, cw: 54, rh: 32 }), { cls: 'hidden' }) +
      I(GQ, 449, 4, gridHtml(GQ, ['f1', 'f2'], IT4, { nw: 30, cw: 54, rh: 32 }), { cls: 'hidden' }) +
      I(GH, 482, 110, gridHtml(GH, U4, IT4, { nw: 0, cw: 54, rh: 32, head: false }), { cls: 'hidden' }) +
      card(UC3, 16, 262, 410, 'purple', 3) +
      I(CH3, 440, 262, '<div class="trecsys-m-hd">既知の星での RMSE</div><div id="' + CH3 + 's" class="trecsys-m-chart"></div>' +
        '<div class="trecsys-m-ln" id="' + CH3 + 'v"></div>', { w: 344, cls: 'card blue trecsys-m-card hidden' }) +
      moral('trecsys-m-fm', '少数の隠れた好みが、ある星を説明し、ない星を予測する')
  };
  var L3 = function () { return at.apply(null, [sc3.code].concat([].slice.call(arguments))); };
  var U3 = function (f, t) { return upto(sc3.code, f, t); };
  sc3.steps = [
    { line: U3('R = [[5', '[0, 2, 5, 4]]'), say: fill('4人、4品目、<b>既知の星 {0} 個</b>と空欄 {1} 個。実際の店はもっと疎で、ほとんどのセルが空欄です。', KNOWN.length, BLANKS.length), wait: 3600 },
    { line: U3('P = [[1.0', '[0.4, 0.8]]'), say: 'すべての人と品目に<b>2つの隠れた数</b>（潜在因子）を持たせ、決まった小さな値から始めます。', wait: 3600 },
    { line: U3('def dot', 'return p[0]').concat(L3('print(0, round')), say: fill('予測は<b>内積</b>です：Aiko · matcha = 1.0×1.0 + 0.2×0.3 = {0}。本当の星は 5 なので、最初は外れています（RMSE {1}）。', dot(P0[0], Q0[0]).toFixed(2), SNAP[0].rm.toFixed(2)), wait: 4200 },
    { line: U3('e = R[u][i]', 'Q[i][f] +='), say: fill('<b>SGD</b>：誤差 e = {0} を測り、2つのベクトルを互いに少し近づけます。λ の項は値を 0 の方へ引き戻します。', E0.toFixed(2)), wait: 4400 },
    { line: U3('for epoch', 'for u, i in known'), say: fill('1 <b>エポック</b>で既知の星をすべて1回ずつ更新します。RMSE は {0} から <b>{1}</b> に下がります。', SNAP[0].rm.toFixed(2), SNAP[1].rm.toFixed(2)), wait: 3600 },
    { line: U3('if epoch in', 'print(epoch'), say: fill('5 エポック後：<b>{0}</b>。1周ごとに少しずつ良くなります。', SNAP[5].rm.toFixed(2)), wait: 3200 },
    { line: L3('for epoch', '# epochs 1, 5, 20'), say: fill('{0} エポック後の誤差は <b>{1}</b>。P · Qᵀ が既知の星を再現します。', EPOCHS, FIN.rm.toFixed(2)), wait: 3600 },
    { line: U3('for u in range(4)', 'print(u, i').concat(L3('# blanks')), say: 'ここからが本番です。同じ内積で<b>すべての空欄</b>に値が出ます。Ben は mochi をそこそこ気に入りそうです（3.16）。', wait: 4000 },
    { line: U3('P = [[1.0', '[0.4, 0.8]]').concat(L3('LR, REG')), say: '因子は自力で本当の好みを見つけました。<b>f1</b> は matcha と mochi で、<b>f2</b> は miso と natto で大きくなります。名前は後から人が付けるだけです。', wait: 4200 },
    { line: L3('# blanks'), say: '行列分解は巨大で疎な表を2つの細い表に圧縮します。この圧縮こそが<b>汎化</b>を可能にします。', wait: 3800 }
  ];
  sc3.steps.forEach(function (st, k) { st.run = function (a) { draw3(a, k); }; });
  S.push(sc3);

  /* ======================= 4. Implicit feedback ======================= */
  var U4B = ['Aiko', 'Ben', 'Chen', 'Dai'], IT5 = ['matcha', 'mochi', 'miso', 'yuzu', 'natto'];
  var EVN = ['閲覧', 'カート追加', '購入'], WT = [1, 3, 5], ALPHA = 2;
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
    a.text('trecsys-m-xl', mode === 'r' ? 'r = 重み付きイベント数' : mode === 'p' ? 'p = 嗜好：何か起きたら 1' :
      fill('c = 確信度 = 1 + α·r  (α = {0})', ALPHA));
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
    if (k === 3) say(a, BX, 3, fill('観測 {0} · 未観測 {1}', NOBS, NUN),
      ['未観測 ≠ 嫌い：Chen は yuzu を見たことがないのかもしれません。', '否定データはなく、あるのは欠けたデータだけです。'], '');
    if (k === 5) say(a, BX, 3, 'どのくらい確かか？', [fill('Aiko · matcha：c = <b>{0}</b>（とても確か）', CI[0][0]), fill('Aiko · mochi：c = {0}（閲覧1回：弱い）', CI[0][1]),
      '0 のセルはすべて c = 1：弱い「たぶん違う」'], '');
    if (k === 6) say(a, BX, 3, fill('損失 = c × (p − 予測)²、予測はどちらも {0}', GUESS),
      [fill('Aiko · matcha：{0} × (1 − {1})² = <b>{2}</b>', CI[0][0], GUESS, LA.toFixed(2)), fill('Chen · yuzu：{0} × (0 − {1})² = <b>{2}</b>', CI[2][3], GUESS, LB.toFixed(2))],
      fill('強い正例を外すと {0} 倍高くつきます。', (LA / LB).toFixed(1)));
    if (k === 7) say(a, BX, 3, 'Aiko：正例ごとに未観測品を1つ抽出', PAIRS.map(pairLine), '学習：各正例を負例より高く採点させます。');
    if (k >= 8) say(a, BX, 3, '抽出した「負例」は間違いかもしれない', PAIRS.map(pairLine),
      fill('ユーザーベースのレッスンでは Aiko の yuzu を {0} と予測：未観測であって嫌いではありません。', f2(UP[0].val)));
  };

  var sc4 = {
    level: 'mid', id: 'rs-implicit', title: '暗黙的フィードバック', pillar: 'シグナル', file: 'implicit.py',
    tag: '多くの店には星評価がなく、あるのは<b>クリック、カート、購入</b>だけです。これを嗜好と<b>確信度</b>に変え、空欄は嫌いではなく不明として扱います。',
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
      I('trecsys-m-xl0', 16, 6, 'Hanamori オンラインショップ · 1週間のイベント', { cls: 'label hidden' }) +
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
      moral('trecsys-m-xm', 'イベントはすべて確信度付きの正例。空欄は不明であって嫌いではない')
  };
  var L4 = function () { return at.apply(null, [sc4.code].concat([].slice.call(arguments))); };
  var U4L = function (f, t) { return upto(sc4.code, f, t); };
  sc4.steps = [
    { line: U4L('LOG = [', '(3, 3, "buy"'), say: 'Hanamori のネットショップには<b>星評価がありません</b>。分かるのは人の行動だけ：閲覧、カート、購入です。', wait: 3400 },
    { line: L4('W = {'), say: fill('イベントの意味は同じではありません。重みを付けます：<b>閲覧 {0} &lt; カート {1} &lt; 購入 {2}</b>。', WT[0], WT[1], WT[2]), wait: 3600 },
    { line: U4L('r = [[0]', 'r[u][i] += W[ev]'), say: fill('人と品目ごとに重み付きイベントを合計します：Aiko · matcha = <b>{0}</b>。', RI[0][0]), wait: 3600 },
    { line: U4L('r = [[0]', 'r[u][i] += W[ev]'), say: fill('{0} セルが空欄です。これは<b>嫌いという意味ではありません</b>。Chen は yuzu を見ていないだけかもしれません。暗黙的データに負例はありません。', NUN), wait: 4000 },
    { line: U4L('p = [[1 if', 'for row in r]'), say: '各セルを2つの数に分けます。<b>嗜好</b> p：何か起きたら 1、なければ 0。', wait: 3400 },
    { line: U4L('c = [[1 + ALPHA', 'for row in r]').concat(L4('ALPHA = 2')), say: fill('<b>確信度</b> c = 1 + α·r：購入の多いセルは {0} 倍の重み。空欄も 1 として、弱い「たぶん違う」として数えます。', CI[0][0]), wait: 4200 },
    { line: U4L('def loss', 'print(round(a, 2)').concat(L4('# 3.36')), say: fill('損失では確信度が各誤差に重みを付けます。同じ予測でも、Aiko · matcha を外すと空欄より <b>{0} 倍</b>高くつきます。', (LA / LB).toFixed(1)), wait: 4200 },
    { line: U4L('seed = 7', 'print(ITEMS[i], ">"'), say: 'すべての空欄を採点するのは高コストです。<b>ネガティブサンプリング</b>は正例ごとに未観測品をいくつか選び、「正例を負例より上に」と学習します。', wait: 4200 },
    { line: L4('# matcha > yuzu'), say: 'でも抽出した負例は<b>将来の購入品</b>かもしれません。yuzu はまさに、ユーザーベースのレッスンで Aiko が気に入ると予測した品です。', wait: 4000 },
    { line: L4('# matcha > yuzu'), say: 'イベントに重みを付け、確信度を保ち、空欄を「いいえ」と読まないこと。', wait: 3600 }
  ];
  sc4.steps.forEach(function (st, k) { st.run = function (a) { draw4(a, k); }; });
  S.push(sc4);

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rs-user-knn': {
      facts: [
        ['協調フィルタリング', '品目の中身を知らなくても、多くの利用者の行動から推薦する手法'],
        ['共通評価品目', '2人がともに評価した品目。類似度はこれだけで計算する'],
        ['平均の中心化', '各利用者の平均の星を引き、甘い採点者と辛い採点者を比べられるようにする'],
        ['ピアソン類似度', '中心化した評価のコサイン。−1（正反対）から +1（同じ好み）まで'],
        ['k nearest neighbours', 'その品目を評価した、最も似た k 人だけが予測に投票する']
      ],
      pitfalls: [
        '共通評価が1〜2品目しかない類似度を信じること。0 の方へ縮めるか、最低限の重なりを条件にする。',
        '中心化を忘れ、甘い採点者が何でも好きな人に見えてしまうこと。',
        'リクエストのたびに全利用者どうしを比べること。小さな店を超えるとスケールしない。',
        '星の範囲外の予測値。表示や順位付けの前に 1–5 に切り詰める。'
      ],
      uses: [
        '人の好みが主なシグナルになる、小さな品ぞろえやコミュニティ（サークル、専門店）。',
        '分かりやすいベースライン：「あなたに似た人が高く評価しました」は客に説明しやすい。',
        'マーケティング施策のための類似顧客探し。'
      ],
      interview: [
        { q: '類似度を計算する前に、なぜ評価を中心化するのですか？', a: '人によって尺度の使い方が違うからです。各自の平均を引くと星が「いつもより上か下か」になり、好みが同じなら甘い採点者と辛い採点者も似ていると判定されます。' },
        { q: 'ユーザーベース CF は大規模になるとどんな問題がありますか？', a: '利用者が多く、一人あたりの評価は少ないため、近傍はノイズが多く変わりやすく、リクエストごとの計算も高コストです。重なりが少ないので類似度も当てになりません。' },
        { q: 'k はどう選びますか？', a: '取り置いた評価で調整します。小さい k はごく少数の似た人に従い（ノイズが多い）、大きい k は弱い近傍まで平均します（ぼやける）。よく使う値は 20〜50 です。' }
      ]
    },
    'rs-item-knn': {
      facts: [
        ['アイテムベース CF', '利用者がすでに評価・購入した品目に似た品目を推薦する'],
        ['調整コサイン', '各利用者の平均を引いてから求める品目間コサイン。採点の癖が混ざらない'],
        ['事前計算', '品目間の表はオフライン（例：毎晩）で作り、オンラインでは引くだけ'],
        ['近傍リスト', '品目ごとに上位 k 近傍だけを残すと、表が小さく配信も速い'],
        ['コールドスタート', '新しい品目には共通評価がないため、利用者が反応するまで近傍がない']
      ],
      pitfalls: [
        '人気品目が誰の近傍にもなってしまう。人気度を正規化するか、ペナルティを付ける。',
        '生の星に普通のコサインを使うこと。星はすべて正なので、ほぼ全ペアが似て見える。',
        '共通評価者がごく少ない類似度。最低限の重なりを条件にするか、値を縮める。',
        '表を作り直さず、新しい品目や季節の変化が無視されること。'
      ],
      uses: [
        '商品ページの「この商品を買った人はこちらも…」の棚。',
        '匿名の訪問者に、今のセッションやカートの品目から推薦する。',
        '品目が利用者よりずっと少なく安定している、大規模な店や配信サービスのカタログ。'
      ],
      interview: [
        { q: 'なぜアイテムベース CF はユーザーベース CF より安定しているのですか？', a: '品目は通常、利用者よりずっと多くの評価を持ち、その客層もゆっくりしか変わりません。そのため品目間の類似度は日々ほとんど動かず、事前計算してキャッシュできます。' },
        { q: 'アイテムベースの推薦をどう速く配信しますか？', a: '品目間の近傍リストをオフラインで作り、キーバリューストアに保存します。リクエスト時は、利用者の最近の品目の近傍を読み、重み付きスコアを合計します。' },
        { q: 'アイテムベースの推薦をどう説明しますか？', a: '利用者自身の品目を示します：「matcha を気に入ったからです」。これはこの手法の強みの一つです。' }
      ]
    },
    'rs-mf': {
      facts: [
        ['潜在因子', '利用者と品目ごとの短いベクトル。その内積が予測評価になる'],
        ['ランク k', '因子の数。小さい k はモデルに一般的な好みを見つけさせる'],
        ['SGD', '確率的勾配降下法：既知の評価ごとに、誤差が減るよう2つのベクトルを少し動かす'],
        ['正則化 λ', '大きな因子への罰則。少ない既知の評価をモデルが丸暗記するのを防ぐ'],
        ['ALS', '交互最小二乗法：片側を固定し、もう片側を厳密に解く。並列化しやすい']
      ],
      pitfalls: [
        '学習に使ったセルだけで誤差を測ること。必ず評価の一部を取り置いておく。',
        '学習率が高すぎて、誤差が跳ね回ったり発散したりすること。',
        'バイアス項を省くこと。全体平均、利用者バイアス、品目バイアスだけで評価の多くを説明できる。',
        '因子に意味を読み込みすぎること。モデルが役立つと見つけた数にすぎない。'
      ],
      uses: [
        '店や配信サービスでの評価予測と「あなたへのおすすめ」。',
        '「似た商品」やカタログのクラスタリングのための品目埋め込み。',
        'ニューラル推薦を試す前の強力なベースライン。'
      ],
      interview: [
        { q: '疎なデータで、なぜ行列分解は近傍法より汎化しやすいのですか？', a: '少数の因子を通じて情報を共有するからです。各評価が、他の多くの予測にも使われる利用者ベクトルと品目ベクトルを更新するので、共通評価のない利用者どうしも結び付けられます。' },
        { q: '行列分解で正則化は何をしますか？', a: '因子の大きさの二乗に λ を掛けて損失に加え、ベクトルを小さく保ちます。これがないと、評価の少ない利用者や品目が極端なベクトルを持ち、自分の星にはぴったり合っても予測は下手になります。' },
        { q: 'SGD と ALS のどちらを使いますか？', a: 'SGD は明示的な評価に対してシンプルで柔軟です。ALS は各側を閉じた形で解けて並列化しやすく、確信度で重み付けする暗黙的フィードバックでよく使われます。' }
      ]
    },
    'rs-implicit': {
      facts: [
        ['暗黙的フィードバック', '明示的な星ではなく、行動（閲覧、クリック、カート、購入、視聴時間）から得るシグナル'],
        ['嗜好 p', '利用者がその品目に反応したら 1、なければ 0'],
        ['確信度 c', 'p をどれだけ信じるか。r を（重み付き）イベント数として 1 + α·r とすることが多い'],
        ['ネガティブサンプリング', '未観測品すべてではなく、正例ごとに数個を抽出して学習する'],
        ['BPR', 'ベイズ個人化ランキング：観測した品目を、抽出した未観測品より高く採点するよう学ぶ']
      ],
      pitfalls: [
        '未観測品をすべて嫌いとみなすこと。ほとんどは単に見られていないだけ。',
        'ボットや再読み込みの繰り返しによる閲覧を強い関心と数えること。先にデータを掃除し、回数に上限を設ける。',
        'リピート購入しない商品なのに、買ったばかりの品を再びすすめること。',
        '負例を一様に抽出して簡単すぎるものにすること。人気なのに未見の品の方が、難しく役立つ負例になる。'
      ],
      uses: [
        'クリック、カート、注文から作る EC サイトの「あなたへのおすすめ」。',
        '視聴時間や再生時間を確信度に使う動画・音楽サービス。',
        '明示的な評価がほとんど存在しないニュースや広告。'
      ],
      interview: [
        { q: 'なぜ暗黙的データを評価と同じように扱えないのですか？', a: '負例がないからです。クリックがないのは、品目を見ていないだけかもしれません。また回数は好きの度合いではなく確信度を表します。だから嗜好と確信度に分けます。' },
        { q: 'イベントの種類ごとにどう重みを付けますか？', a: 'まずビジネス上の意味（購入 > カート > 閲覧）から始め、取り置いた購入に対する recall@k などのオフライン指標で重みと α を調整し、A/B テストで確かめます。' },
        { q: 'ネガティブサンプリングとは何で、何がうまくいかない可能性がありますか？', a: '正例ごとに未観測品をいくつか選び、正例を上位に並べるようモデルを学習させます。抽出した品は将来の正例かもしれないので、多めに抽出し、重みを弱くし、取り置いた行動で評価します。' }
      ]
    }
  });
})();
