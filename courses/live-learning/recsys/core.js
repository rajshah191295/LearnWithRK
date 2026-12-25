/* Recommender Systems track: Foundations lessons (level 'core').
 * What a recommender does, the user–item matrix, the popularity baseline, content-based filtering.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * The shop "Hanamori Market" (Tokyo) and the shoppers Aiko, Ben, Chen, Dai, Emi and Fumi are fictional;
 * all people, companies and figures are fictional examples.
 * Numbers on stage come from the fixed data at the top of each lesson; a check throws if they drift.
 * Every step paints its full end state (paint() shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with trecsys-c- (CSS: core.css). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (xs) { return xs.reduce(function (t, x) { return t + x; }, 0); };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* paint(a, all, shown): show exactly `shown`, hide the rest of `all` */
  var paint = function (a, all, shown) {
    var off = all.filter(function (id) { return shown.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (shown.length) a.show(shown);
  };
  var cell = function (w, html, cls, id) {
    return '<span class="trecsys-c-c' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + html + '</span>';
  };
  var chip = function (id, html, cls) {
    return '<b class="trecsys-c-it' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + html + '</b>';
  };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'trecsys-c-note hidden' }); };
  var note = function (a, id, tn, html) { tone(a, id, tn); a.text(id + 't', html); };
  /* order of indexes by score, highest first; ties keep the original order (like Python's stable sort) */
  var rankBy = function (sc) { return range(sc.length).sort(function (i, j) { return sc[j] - sc[i] || i - j; }); };

  /* the eight products of Hanamori Market, used by every lesson */
  var IT = ['matcha', 'sencha', 'mochi', 'yuzu', 'miso', 'crackers', 'soba', 'umeboshi'];

  var S = [];

  /* ======================= 1. What a recommender does ======================= */
  var WA_N = 12000, WA_SEC = 10, WA_TILES = 160;
  var WA_W = [1, 2, 4];                                   /* view, search click, cart add */
  var WA_A = [[5, 2, 1], [3, 1, 0], [2, 0, 1], [6, 1, 1], [1, 0, 0], [0, 0, 0], [4, 0, 0], [1, 1, 0]];  /* Aiko, IT order */
  var WA_B = [[0, [1, 0, 0]], [2, [2, 0, 0]], [4, [3, 1, 1]], [5, [4, 2, 0]], [6, [5, 1, 1]], [7, [2, 0, 0]]];  /* Ben: item, signals */
  var waScore = function (s) { return sum(s.map(function (n, k) { return n * WA_W[k]; })); };
  var WA_SC = WA_A.map(waScore);
  var WA_ORD = rankBy(WA_SC);
  var WA_TOP = WA_ORD.slice(0, 3);
  var WA_BSC = WA_B.map(function (b) { return waScore(b[1]); });
  var WA_BTOP = rankBy(WA_BSC).slice(0, 3).map(function (k) { return WA_B[k][0]; });
  var WA_H = WA_N * WA_SEC / 3600;
  if (WA_SC.join() !== '13,5,6,12,1,0,4,3' || WA_TOP.join() !== '0,3,2' || WA_BTOP.join() !== '6,4,5' ||
    WA_H.toFixed(1) !== '33.3' || WA_N / WA_TILES !== 75) throw new Error('rs-what: data');
  var waRows = ids('trecsys-c-w-r', IT.length);
  var WA_CW = [92, 70, 70, 70, 60];
  var waY = function (p) { return 66 + p * 38; };
  var waPlace = function (a, ranked) {
    IT.forEach(function (_, i) { a.move('trecsys-c-w-r' + i, 20, waY(ranked ? WA_ORD.indexOf(i) : i)); });
  };
  var waScores = function (a, on) {
    IT.forEach(function (_, i) { a.text('trecsys-c-w-r' + i + 's', on ? String(WA_SC[i]) : '–'); });
  };
  var waMark = function (a, on) {
    IT.forEach(function (_, i) {
      var id = 'trecsys-c-w-r' + i, top = on && WA_TOP.indexOf(i) >= 0;
      tone(a, id, top ? 'green' : 'gray');
      if (top) a.add(id, 'glow'); else a.rm(id, 'glow');
      if (on && !top) a.add(id, 'dim'); else a.rm(id, 'dim');
    });
  };
  var WA_EX = IT[0] + ': ' + WA_A[0].map(function (n, k) { return n + '×' + WA_W[k]; }).join(' + ') + ' = <b>' + WA_SC[0] + '</b>';
  var WA_USES = [
    ['Shop', 'views, carts, orders', '“You may also like”'],
    ['Video', 'watch time, skips', '“Up next”'],
    ['News', 'clicks, reading time', '“For you” articles'],
    ['Music', 'plays, skips, likes', 'a daily mix']
  ];
  var waUses = ids('trecsys-c-w-m', WA_USES.length);
  var WA_ALL = ['trecsys-c-w-cat', 'trecsys-c-w-cn', 'trecsys-c-w-hl', 'trecsys-c-w-hd', 'trecsys-c-w-aiko', 'trecsys-c-w-wt',
    'trecsys-c-w-sa', 'trecsys-c-w-sb', 'trecsys-c-w-pipe', 'trecsys-c-w-moral'].concat(waRows, waUses);
  var waTable = ['trecsys-c-w-hl', 'trecsys-c-w-hd'].concat(waRows);

  S.push({
    level: 'core', id: 'rs-what', title: 'What a Recommender Does', pillar: 'Basics', file: 'shelf.py',
    tag: 'Nobody can browse 12,000 products. A recommender turns each shopper’s <b>signals</b> into a <b>score per item</b>, ranks the items and shows a short <b>top-k shelf</b>.',
    code: [
      '# Hanamori Market · Aiko, last 30 days (fictional)',
      'CATALOGUE = 12_000              # items on sale',
      'print(CATALOGUE * 10 / 3600)    # 33.3 h at 10 s each',
      'W = (1, 2, 4)   # view, search click, cart add',
      'AIKO = {  # item: (views, clicks, carts)',
      '    "matcha": (5, 2, 1), "sencha": (3, 1, 0),',
      '    "mochi": (2, 0, 1), "yuzu": (6, 1, 1),',
      '    "miso": (1, 0, 0), "crackers": (0, 0, 0),',
      '    "soba": (4, 0, 0), "umeboshi": (1, 1, 0)}',
      '',
      'def score(sig):',
      '    return sum(n * w for n, w in zip(sig, W))',
      '',
      'def shelf(signals, k=3):',
      '    s = {i: score(v) for i, v in signals.items()}',
      '    ranked = sorted(s, key=s.get, reverse=True)',
      '    return ranked[:k]',
      '',
      'print(shelf(AIKO))  # [\'matcha\', \'yuzu\', \'mochi\']',
      'BEN = {"matcha": (1, 0, 0), "mochi": (2, 0, 0),',
      '       "miso": (3, 1, 1), "crackers": (4, 2, 0),',
      '       "soba": (5, 1, 1), "umeboshi": (2, 0, 0)}',
      'print(shelf(BEN))   # [\'soba\', \'miso\', \'crackers\']'
    ].join('\n'),
    html:
      I('trecsys-c-w-cat', 160, 30, '<div class="hd">Hanamori Market · catalogue</div><div class="trecsys-c-tiles">' +
        range(WA_TILES).map(function () { return '<i></i>'; }).join('') + '</div>' +
        '<div class="trecsys-c-sm">each square ≈ <b>' + comma(WA_N / WA_TILES) + '</b> products</div>', { w: 480, cls: 'card gray hidden' }) +
      I('trecsys-c-w-cn', 160, 330, '<b>' + comma(WA_N) + '</b> items × ' + WA_SEC + ' s each = <b>' + WA_H.toFixed(1) + ' hours</b> just to look at them all.',
        { w: 480, cls: 'trecsys-c-note red hidden' }) +
      I('trecsys-c-w-hl', 20, 8, 'Hanamori Market · <b>' + comma(WA_N) + '</b> items · Aiko’s last 30 days', { cls: 'label hidden' }) +
      I('trecsys-c-w-hd', 20, 36, cell(WA_CW[0], 'Item') + cell(WA_CW[1], 'Views', 'r') + cell(WA_CW[2], 'Clicks', 'r') +
        cell(WA_CW[3], 'Carts', 'r') + cell(WA_CW[4], 'Score', 'r'), { w: 420, h: 24, cls: 'trecsys-c-row trecsys-c-head hidden' }) +
      IT.map(function (it, i) {
        return I('trecsys-c-w-r' + i, 20, waY(i), cell(WA_CW[0], it, 'b') +
          WA_A[i].map(function (n, k) { return cell(WA_CW[k + 1], String(n), 'r m'); }).join('') +
          cell(WA_CW[4], '–', 'r sc', 'trecsys-c-w-r' + i + 's'), { w: 420, h: 32, cls: 'trecsys-c-row gray hidden' });
      }).join('') +
      I('trecsys-c-w-aiko', 450, 36, '<div class="hd">Aiko · signals in</div><div class="trecsys-c-sm">Every view, search click and cart add is a hint about what she wants.</div>',
        { w: 330, cls: 'card purple hidden' }) +
      I('trecsys-c-w-wt', 450, 120, '<div class="hd">Stronger hint, bigger weight</div><div class="row">' +
        chip('', 'view ×' + WA_W[0], 'gray') + chip('', 'click ×' + WA_W[1], 'blue') + chip('', 'cart ×' + WA_W[2], 'green') + '</div>' +
        '<div class="trecsys-c-sm trecsys-c-ex" id="trecsys-c-w-ex"></div>', { w: 330, cls: 'card blue hidden' }) +
      I('trecsys-c-w-sa', 450, 232, '<div class="hd">Aiko’s top-3 shelf</div><div class="row">' +
        WA_TOP.map(function (i, r) { return chip('', (r + 1) + '. ' + IT[i], 'green'); }).join('') + '</div>', { w: 330, cls: 'card green hidden' }) +
      I('trecsys-c-w-sb', 450, 318, '<div class="hd">Ben’s top-3 shelf</div><div class="row">' +
        WA_BTOP.map(function (i, r) { return chip('', (r + 1) + '. ' + IT[i], 'amber'); }).join('') + '</div>', { w: 330, cls: 'card amber hidden' }) +
      WA_USES.map(function (u, k) {
        return I('trecsys-c-w-m' + k, 20 + k * 195, 50, '<div class="hd">' + u[0] + '</div>' +
          '<div class="trecsys-c-kv"><i>signals in</i><b>' + u[1] + '</b></div>' +
          '<div class="trecsys-c-kv"><i>shelf out</i><b>' + u[2] + '</b></div>', { w: 180, h: 150, cls: 'card ' + ['green', 'red', 'blue', 'purple'][k] + ' hidden' });
      }).join('') +
      I('trecsys-c-w-pipe', 20, 236, '<b class="trecsys-c-st">signals in</b><i>→</i><b class="trecsys-c-st">a score per item</b><i>→</i>' +
        '<b class="trecsys-c-st">rank</b><i>→</i><b class="trecsys-c-st">top-k shelf</b>', { w: 760, cls: 'trecsys-c-pipe hidden' }) +
      moral('trecsys-c-w-moral', 398, 'Signals in, a score per item, a ranked top-k shelf out'),
    steps: [
      { line: [1, 2], say: 'Hanamori Market sells <b>' + comma(WA_N) + '</b> products. At ' + WA_SEC + ' seconds per product, looking at all of them would take <b>' + WA_H.toFixed(1) + ' hours</b>. Nobody browses that.', run: function (a) {
        paint(a, WA_ALL, ['trecsys-c-w-cat', 'trecsys-c-w-cn']);
      }, wait: 3400 },
      { line: [4, 5, 6, 7, 8], say: 'So the shop watches what Aiko does: how often she <b>viewed</b> each item, <b>clicked</b> it in search, or put it in her <b>cart</b>. These are her <b>signals</b>.', run: function (a) {
        paint(a, WA_ALL, waTable.concat(['trecsys-c-w-aiko']));
        waPlace(a, false); waScores(a, false); waMark(a, false); a.text('trecsys-c-w-ex', '');
      }, wait: 3400 },
      { line: 3, say: 'Not every signal means the same. A cart add says more than a quick view, so it gets a <b>bigger weight</b>: view ×' + WA_W[0] + ', click ×' + WA_W[1] + ', cart ×' + WA_W[2] + '.', run: function (a) {
        paint(a, WA_ALL, waTable.concat(['trecsys-c-w-aiko', 'trecsys-c-w-wt']));
        waPlace(a, false); waScores(a, false); waMark(a, false); a.text('trecsys-c-w-ex', '');
      }, wait: 3200 },
      { line: [10, 11, 14], say: 'Multiply and add: one <b>score per item</b>. Matcha gets ' + WA_A[0].map(function (n, k) { return n + '×' + WA_W[k]; }).join(' + ') + ' = <b>' + WA_SC[0] + '</b>.', run: function (a) {
        paint(a, WA_ALL, waTable.concat(['trecsys-c-w-aiko', 'trecsys-c-w-wt']));
        waPlace(a, false); waScores(a, true); waMark(a, false); a.text('trecsys-c-w-ex', WA_EX);
        a.flash('trecsys-c-w-r0s');
      }, wait: 3400 },
      { line: 15, say: '<b>Rank</b>: sort the items by score, highest first. The order is now Aiko’s personal list, from ' + IT[WA_ORD[0]] + ' (' + WA_SC[WA_ORD[0]] + ') down to ' + IT[WA_ORD[IT.length - 1]] + ' (' + WA_SC[WA_ORD[IT.length - 1]] + ').', run: function (a) {
        paint(a, WA_ALL, waTable.concat(['trecsys-c-w-aiko', 'trecsys-c-w-wt']));
        waPlace(a, true); waScores(a, true); waMark(a, false); a.text('trecsys-c-w-ex', WA_EX);
      }, wait: 3200 },
      { line: [16, 18], say: 'A page has room for a few items only, so keep the <b>top k</b> (here k = 3): ' + WA_TOP.map(function (i) { return IT[i]; }).join(', ') + '. That is Aiko’s <b>shelf</b>.', run: function (a) {
        paint(a, WA_ALL, waTable.concat(['trecsys-c-w-aiko', 'trecsys-c-w-wt', 'trecsys-c-w-sa']));
        waPlace(a, true); waScores(a, true); waMark(a, true); a.text('trecsys-c-w-ex', WA_EX);
      }, wait: 3200 },
      { line: [19, 20, 21, 22], say: 'Ben runs through the <b>same code</b> with his own signals and gets a different shelf: ' + WA_BTOP.map(function (i) { return IT[i]; }).join(', ') + '. Same shop, a different list for each person.', run: function (a) {
        paint(a, WA_ALL, waTable.concat(['trecsys-c-w-aiko', 'trecsys-c-w-wt', 'trecsys-c-w-sa', 'trecsys-c-w-sb']));
        waPlace(a, true); waScores(a, true); waMark(a, true); a.text('trecsys-c-w-ex', WA_EX);
      }, wait: 3400 },
      { line: [13, 14, 15, 16], say: 'You meet this every day: products in a <b>shop</b>, the next <b>video</b>, <b>news</b> articles, <b>music</b> mixes. The signals differ, the pipeline is the same.', run: function (a) {
        paint(a, WA_ALL, waUses.concat(['trecsys-c-w-pipe']));
      }, wait: 3600 },
      { line: [18, 22], say: 'A recommender is a <b>ranking machine</b>: signals in, one score per item, a sorted top-k shelf out — for every user.', run: function (a) {
        paint(a, WA_ALL, waUses.concat(['trecsys-c-w-pipe', 'trecsys-c-w-moral']));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. The user–item matrix ======================= */
  var MX_U = ['Aiko', 'Ben', 'Chen', 'Dai', 'Emi', 'Fumi'];
  var MX_R = [                                            /* 0 = not rated (blank) */
    [5, 4, 0, 5, 0, 0, 0, 0],
    [0, 0, 0, 0, 4, 4, 5, 0],
    [5, 0, 3, 0, 0, 0, 4, 0],
    [4, 0, 0, 4, 0, 0, 0, 2],
    [5, 5, 0, 0, 0, 0, 4, 0],
    [4, 0, 0, 0, 3, 0, 0, 0]
  ];
  var MX_REAL = [50000, 12000, 900000];                   /* users, items, ratings in the whole shop */
  var MX_Q = [0, 2];                                      /* Aiko × mochi: the blank we ask about */
  var MX_CELLS = MX_U.length * IT.length;
  var MX_FILLED = sum(MX_R.map(function (r) { return r.filter(function (v) { return v > 0; }).length; }));
  var MX_SP = 1 - MX_FILLED / MX_CELLS;
  var MX_PER = IT.map(function (_, j) { return MX_R.filter(function (r) { return r[j] > 0; }).length; });
  var MX_ORD = rankBy(MX_PER);
  var MX_HEAD = MX_ORD.slice(0, 2), MX_HEADN = MX_PER[MX_HEAD[0]] + MX_PER[MX_HEAD[1]];
  var MX_TAIL = MX_ORD.filter(function (j) { return MX_PER[j] === 1; });
  var MX_RCELLS = MX_REAL[0] * MX_REAL[1], MX_RDEN = MX_REAL[2] / MX_RCELLS, MX_RPU = MX_REAL[2] / MX_REAL[0];
  var MX_DOT = 64 * Math.sqrt(MX_RDEN);
  if (MX_CELLS !== 48 || MX_FILLED !== 17 || (100 * MX_SP).toFixed(1) !== '64.6' || MX_PER.join() !== '5,2,1,2,2,1,3,1' ||
    MX_ORD.join() !== '0,6,1,3,4,2,5,7' || MX_HEADN !== 8 || Math.round(100 * MX_HEADN / MX_FILLED) !== 47 || MX_TAIL.join() !== '2,5,7' ||
    MX_RCELLS !== 600000000 || (100 - 100 * MX_RDEN).toFixed(2) !== '99.85' || MX_RPU !== 18 || MX_R[MX_Q[0]][MX_Q[1]] !== 0) throw new Error('rs-matrix: data');
  var MX_X = function (j) { return 90 + j * 58; };
  var MX_Y = function (i) { return 66 + i * 40; };
  var MX_RT = { 5: 'green', 4: 'blue', 3: 'amber', 2: 'red' };
  var mxCells = [], mxFull = [];
  MX_R.forEach(function (r, i) { r.forEach(function (v, j) { mxCells.push('trecsys-c-m-c' + i + '-' + j); if (v) mxFull.push([i, j]); }); });
  var mxHeads = ids('trecsys-c-m-h', IT.length), mxUsers = ids('trecsys-c-m-u', MX_U.length), mxCnt = ids('trecsys-c-m-n', IT.length);
  var mxTr = ids('trecsys-c-m-t', IT.length);
  var mxGrid = ['trecsys-c-m-hl'].concat(mxHeads, mxUsers, mxCells);
  /* fill: 0 = empty, 1 = ratings shown, 2 = + the question mark */
  var mxFill = function (a, f) {
    MX_R.forEach(function (r, i) {
      r.forEach(function (v, j) {
        var id = 'trecsys-c-m-c' + i + '-' + j, q = f === 2 && i === MX_Q[0] && j === MX_Q[1];
        a.rm(id, 'on q');
        tone(a, id, '');
        if (v && f) { a.add(id, 'on'); tone(a, id, MX_RT[v]); }
        if (q) a.add(id, 'q');
        a.text(id, v && f ? String(v) : q ? '?' : '');
      });
    });
  };
  /* head / tail highlight on headers, counts and tail rows */
  var mxMark = function (a, on) {
    IT.forEach(function (_, j) {
      var t = !on ? '' : MX_HEAD.indexOf(j) >= 0 ? 'green' : MX_TAIL.indexOf(j) >= 0 ? 'amber' : '';
      tone(a, ['trecsys-c-m-h' + j, 'trecsys-c-m-n' + j], t);
      tone(a, 'trecsys-c-m-t' + j, t || 'blue');
    });
  };
  var MX_ALL = mxGrid.concat(mxCnt, ['trecsys-c-m-nl', 'trecsys-c-m-st', 'trecsys-c-m-tl', 'trecsys-c-m-real', 'trecsys-c-m-n', 'trecsys-c-m-moral']);
  var pct1 = function (v) { return (100 * v).toFixed(1) + '%'; };

  S.push({
    level: 'core', id: 'rs-matrix', title: 'The User–Item Matrix', pillar: 'Data', file: 'matrix.py',
    tag: 'Put users in rows and items in columns: the <b>user–item matrix</b>. Almost every cell is <b>blank</b> — unknown, not zero — and a few popular items hold most of the ratings (the <b>long tail</b>).',
    code: [
      '# Hanamori Market · star ratings 1–5 (fictional)',
      'ITEMS = ["matcha", "sencha", "mochi", "yuzu",',
      '         "miso", "crackers", "soba", "umeboshi"]',
      'R = {  # only the cells that exist are stored',
      '    "Aiko": {"matcha": 5, "sencha": 4, "yuzu": 5},',
      '    "Ben":  {"miso": 4, "crackers": 4, "soba": 5},',
      '    "Chen": {"matcha": 5, "mochi": 3, "soba": 4},',
      '    "Dai":  {"matcha": 4, "yuzu": 4, "umeboshi": 2},',
      '    "Emi":  {"matcha": 5, "sencha": 5, "soba": 4},',
      '    "Fumi": {"matcha": 4, "miso": 3}}',
      'cells = len(R) * len(ITEMS)              # 6 x 8 = 48',
      'filled = sum(len(r) for r in R.values())  # 17',
      'print(f"sparsity {1 - filled / cells:.1%}")  # 64.6%',
      'print(R["Aiko"].get("mochi"))   # None: unknown',
      'per_item = {i: sum(i in r for r in R.values())',
      '            for i in ITEMS}',
      'tail = sorted(per_item.items(), key=lambda kv: -kv[1])',
      'print(tail[:2], tail[-3:])   # head, long tail',
      '# the real shop: 50,000 users x 12,000 items',
      'real = 900_000 / (50_000 * 12_000)',
      'print(f"empty {1 - real:.2%}")           # 99.85%'
    ].join('\n'),
    html:
      I('trecsys-c-m-hl', 20, 8, 'Hanamori Market · who rated what · <b>1–5 stars</b>', { cls: 'label hidden' }) +
      IT.map(function (it, j) { return I('trecsys-c-m-h' + j, MX_X(j), 40, it, { w: 56, cls: 'trecsys-c-colh hidden' }); }).join('') +
      MX_U.map(function (u, i) { return I('trecsys-c-m-u' + i, 20, MX_Y(i), u, { w: 64, h: 36, cls: 'trecsys-c-uname hidden' }); }).join('') +
      MX_R.map(function (r, i) {
        return r.map(function (v, j) { return I('trecsys-c-m-c' + i + '-' + j, MX_X(j), MX_Y(i), '', { w: 56, h: 36, cls: 'trecsys-c-cell hidden' }); }).join('');
      }).join('') +
      I('trecsys-c-m-nl', 20, 312, 'ratings', { w: 64, h: 26, cls: 'trecsys-c-uname trecsys-c-small hidden' }) +
      MX_PER.map(function (n, j) { return I('trecsys-c-m-n' + j, MX_X(j), 312, String(n), { w: 56, h: 26, cls: 'trecsys-c-cnt hidden' }); }).join('') +
      I('trecsys-c-m-st', 570, 40, '<div class="hd">How full is it?</div>' +
        '<div class="field"><i>cells</i><b>' + MX_U.length + ' × ' + IT.length + ' = ' + MX_CELLS + '</b></div>' +
        '<div class="field"><i>rated</i><b>' + MX_FILLED + ' (' + pct1(1 - MX_SP) + ')</b></div>' +
        '<div class="field"><i>blank</i><b>' + pct1(MX_SP) + '</b></div>' +
        '<div class="trecsys-c-stack"><i style="width:' + pct1(1 - MX_SP) + '"></i></div>', { w: 210, cls: 'card blue hidden' }) +
      I('trecsys-c-m-tl', 570, 196, '<div class="hd">Ratings per item</div>' +
        MX_ORD.map(function (j) {
          return '<div class="trecsys-c-tr" id="trecsys-c-m-t' + j + '"><b>' + IT[j] + '</b><span class="trecsys-c-bar"><i style="width:' +
            (100 * MX_PER[j] / MX_PER[MX_ORD[0]]).toFixed(1) + '%"></i></span><em>' + MX_PER[j] + '</em></div>';
        }).join(''), { w: 210, cls: 'card gray hidden' }) +
      I('trecsys-c-m-real', 570, 196, '<div class="hd">The real shop</div>' +
        '<div class="field"><i>users</i><b>' + comma(MX_REAL[0]) + '</b></div>' +
        '<div class="field"><i>items</i><b>' + comma(MX_REAL[1]) + '</b></div>' +
        '<div class="field"><i>cells</i><b>' + comma(MX_RCELLS) + '</b></div>' +
        '<div class="field"><i>ratings</i><b>' + comma(MX_REAL[2]) + '</b></div>' +
        '<div class="field"><i>blank</i><b>' + (100 - 100 * MX_RDEN).toFixed(2) + '%</b></div>', { w: 210, cls: 'card red hidden' }) +
      noteBox('trecsys-c-m-n', 20, 348, 530) +
      moral('trecsys-c-m-moral', 398, 'Most of the matrix is blank — and a blank is unknown, not a zero'),
    steps: [
      { line: [1, 2, 10], say: 'Write every shopper as a <b>row</b> and every item as a <b>column</b>. ' + MX_U.length + ' users × ' + IT.length + ' items = <b>' + MX_CELLS + ' cells</b>, one per user–item pair.', run: function (a) {
        paint(a, MX_ALL, mxGrid);
        mxFill(a, 0); mxMark(a, false);
      }, wait: 3200 },
      { line: [3, 4, 5, 6, 7, 8, 9], say: 'A cell gets a value when that user <b>rated</b> that item, here 1–5 stars. These are <b>explicit</b> ratings: the user told us directly.', run: function (a) {
        paint(a, MX_ALL, mxGrid);
        mxMark(a, false);
        if (a.instant) { mxFill(a, 1); return; }
        mxFill(a, 0);
        mxFull.forEach(function (c, k) {
          a.later(90 * k, function () {
            var id = 'trecsys-c-m-c' + c[0] + '-' + c[1], v = MX_R[c[0]][c[1]];
            a.add(id, 'on'); tone(a, id, MX_RT[v]); a.text(id, String(v));
          });
        });
      }, wait: 3600 },
      { line: 13, say: 'Aiko never rated mochi. That blank is <b>unknown</b>, not zero stars: she may love mochi and simply never saw it. Guessing these blanks is the whole job.', run: function (a) {
        paint(a, MX_ALL, mxGrid.concat(['trecsys-c-m-n']));
        mxFill(a, 2); mxMark(a, false);
        note(a, 'trecsys-c-m-n', 'amber', '<b>?</b> = not rated. Storing it as 0 would tell a model “Aiko hates mochi”, which nobody said.');
      }, wait: 3600 },
      { line: [11, 12], say: 'Count: only <b>' + MX_FILLED + ' of ' + MX_CELLS + '</b> cells are filled, so the matrix is <b>' + pct1(MX_SP) + '</b> blank. That share is called <b>sparsity</b>.', run: function (a) {
        paint(a, MX_ALL, mxGrid.concat(['trecsys-c-m-st']));
        mxFill(a, 2); mxMark(a, false);
      }, wait: 3200 },
      { line: [14, 15], say: 'Count down each <b>column</b>: how many people rated each item. Matcha has ' + MX_PER[0] + ' ratings; mochi, crackers and umeboshi have just 1.', run: function (a) {
        paint(a, MX_ALL, mxGrid.concat(mxCnt, ['trecsys-c-m-nl', 'trecsys-c-m-st']));
        mxFill(a, 2); mxMark(a, false);
      }, wait: 3200 },
      { line: 16, say: 'Sort the items by that count: a short <b>head</b> of popular items, then a <b>long tail</b> of items that few people rated.', run: function (a) {
        paint(a, MX_ALL, mxGrid.concat(mxCnt, ['trecsys-c-m-nl', 'trecsys-c-m-st', 'trecsys-c-m-tl']));
        mxFill(a, 2); mxMark(a, false);
      }, wait: 3200 },
      { line: 17, say: 'The top 2 items hold <b>' + MX_HEADN + ' of ' + MX_FILLED + '</b> ratings (' + Math.round(100 * MX_HEADN / MX_FILLED) + '%). ' + MX_TAIL.length + ' items have a single rating — far too little to learn from.', run: function (a) {
        paint(a, MX_ALL, mxGrid.concat(mxCnt, ['trecsys-c-m-nl', 'trecsys-c-m-st', 'trecsys-c-m-tl', 'trecsys-c-m-n']));
        mxFill(a, 2); mxMark(a, true);
        note(a, 'trecsys-c-m-n', 'green', '<b>Head</b>: ' + MX_HEAD.map(function (j) { return IT[j]; }).join(' + ') + ' = ' + Math.round(100 * MX_HEADN / MX_FILLED) + '% of ratings. <b>Tail</b>: ' +
          MX_TAIL.map(function (j) { return IT[j]; }).join(', ') + ', one rating each.');
      }, wait: 3600 },
      { line: [18, 19, 20], say: 'Our toy matrix is small. The real shop has ' + comma(MX_REAL[0]) + ' users × ' + comma(MX_REAL[1]) + ' items = <b>' + comma(MX_RCELLS) + '</b> cells and ' + comma(MX_REAL[2]) + ' ratings: <b>' + (100 - 100 * MX_RDEN).toFixed(2) + '%</b> blank.', run: function (a) {
        paint(a, MX_ALL, mxGrid.concat(mxCnt, ['trecsys-c-m-nl', 'trecsys-c-m-st', 'trecsys-c-m-real', 'trecsys-c-m-n']));
        mxFill(a, 2); mxMark(a, false);
        note(a, 'trecsys-c-m-n', 'red', 'If the real matrix were a square 64 px wide, all its ratings together would fill a dot only <b>' + MX_DOT.toFixed(1) + ' px</b> wide.');
      }, wait: 3800 },
      { line: [3, 13], say: 'Why so empty? Each shopper rates about <b>' + MX_RPU + '</b> of ' + comma(MX_REAL[1]) + ' items, because rating takes effort. So we store <b>only the filled cells</b>, and also use implicit signals like views and orders.', run: function (a) {
        paint(a, MX_ALL, mxGrid.concat(mxCnt, ['trecsys-c-m-nl', 'trecsys-c-m-st', 'trecsys-c-m-real', 'trecsys-c-m-n']));
        mxFill(a, 2); mxMark(a, false);
        note(a, 'trecsys-c-m-n', 'blue', '<b>Explicit</b>: stars, likes — clear but rare. <b>Implicit</b>: views, orders, skips — plentiful but noisy. Real systems use both.');
      }, wait: 3800 },
      { line: [12, 20], say: 'Every recommender starts from this matrix: a few known cells, a long tail, and a sea of blanks to guess.', run: function (a) {
        paint(a, MX_ALL, mxGrid.concat(mxCnt, ['trecsys-c-m-nl', 'trecsys-c-m-st', 'trecsys-c-m-tl', 'trecsys-c-m-moral']));
        mxFill(a, 2); mxMark(a, true);
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. The popularity baseline ======================= */
  var PB_O = [112, 51, 27, 64, 40, 18, 86, 9];           /* orders in the last 30 days, IT order */
  var PB_U = ['Aiko', 'Ben', 'Chen', 'Dai', 'Emi', 'Fumi'];
  var PB_SEEN = [[0, 1, 3], [4, 5, 6], [0, 2, 6], [0, 3, 7], [0, 1, 6], [0, 4]];  /* item indexes each user already bought */
  var PB_NEXT = [6, 0, 3, 2, 4, 5];                       /* what each user bought next (held out) */
  var PB_K = 3, PB_BIG = 12000;
  var PB_ORD = rankBy(PB_O);
  var PB_REC = PB_SEEN.map(function (s) { return PB_ORD.filter(function (i) { return s.indexOf(i) < 0; }).slice(0, PB_K); });
  var PB_HIT = PB_NEXT.map(function (n, u) { return PB_REC[u].indexOf(n) >= 0; });
  var PB_HITS = PB_HIT.filter(Boolean).length;
  var PB_RAND = sum(PB_SEEN.map(function (s) { return PB_K / (IT.length - s.length); })) / PB_U.length;
  if (PB_ORD.join() !== '0,6,3,1,4,2,5,7' || PB_REC[0].join() !== '6,4,2' || PB_REC[1].join() !== '0,3,1' || PB_HITS !== 4 ||
    (PB_HITS / PB_U.length).toFixed(2) !== '0.67' || PB_RAND.toFixed(2) !== '0.58' ||
    PB_NEXT.some(function (n, u) { return PB_SEEN[u].indexOf(n) >= 0; }) ||
    MX_R.some(function (r, u) { return r.map(function (v, j) { return v ? j : -1; }).filter(function (j) { return j >= 0; }).join() !== PB_SEEN[u].slice().sort().join(); })) throw new Error('rs-popularity: data');
  var pbBars = ids('trecsys-c-p-b', IT.length), pbUsers = ids('trecsys-c-p-u', PB_U.length);
  var PB_Y = function (p) { return 40 + p * 36; };
  var pbPlace = function (a, ranked) {
    IT.forEach(function (_, i) {
      var p = ranked ? PB_ORD.indexOf(i) : i;
      a.move('trecsys-c-p-b' + i, 20, PB_Y(p));
      a.text('trecsys-c-p-b' + i + 'r', ranked ? '#' + (p + 1) : '');
    });
  };
  /* shelves: mode 0 = global top-k for all, 1 = + seen marked, 2 = filtered; test = show next + hit */
  var pbShelves = function (a, mode, test) {
    PB_U.forEach(function (_, u) {
      var list = mode === 2 ? PB_REC[u] : PB_ORD.slice(0, PB_K);
      list.forEach(function (i, k) {
        var id = 'trecsys-c-p-u' + u + 'k' + k, seen = mode === 1 && PB_SEEN[u].indexOf(i) >= 0;
        a.text(id, IT[i]);
        a.rm(id, 'seen hit');
        tone(a, id, seen ? 'red' : 'blue');
        if (seen) a.add(id, 'seen');
        if (test && i === PB_NEXT[u]) { a.add(id, 'hit'); tone(a, id, 'green'); }
      });
      a.text('trecsys-c-p-u' + u + 'n', test ? IT[PB_NEXT[u]] : '');
      tone(a, 'trecsys-c-p-u' + u + 'n', test ? (PB_HIT[u] ? 'green' : 'red') : 'gray');
      a.text('trecsys-c-p-u' + u + 'h', test ? (PB_HIT[u] ? '✓' : '✗') : '');
      tone(a, 'trecsys-c-p-u' + u + 'h', test ? (PB_HIT[u] ? 'green' : 'red') : '');
    });
  };
  var PB_ALL = ['trecsys-c-p-hl', 'trecsys-c-p-hd', 'trecsys-c-p-ts', 'trecsys-c-p-n', 'trecsys-c-p-moral'].concat(pbBars, pbUsers);
  var pbBase = ['trecsys-c-p-hl'].concat(pbBars);
  var pbRight = ['trecsys-c-p-hd'].concat(pbUsers);
  var PB_CW = [46, 70, 70, 70, 70, 20];

  S.push({
    level: 'core', id: 'rs-popularity', title: 'The Popularity Baseline', pillar: 'Baseline', file: 'popular.py',
    tag: 'Count orders, rank the items, drop what each shopper already has, and show the <b>top N</b>. The same list for everyone — yet a surprisingly <b>strong baseline</b> that every smarter model must beat.',
    code: [
      '# Hanamori Market · orders, last 30 days (fictional)',
      'ITEMS = ["matcha", "sencha", "mochi", "yuzu",',
      '         "miso", "crackers", "soba", "umeboshi"]',
      'ORDERS = [112, 51, 27, 64, 40, 18, 86, 9]',
      'pairs = sorted(zip(ORDERS, ITEMS), reverse=True)',
      'ranked = [item for _, item in pairs]',
      'print(ranked[:3])   # same for everyone',
      'SEEN = {"Aiko": {"matcha", "sencha", "yuzu"},',
      '        "Ben": {"miso", "crackers", "soba"},',
      '        "Chen": {"matcha", "mochi", "soba"},',
      '        "Dai": {"matcha", "yuzu", "umeboshi"},',
      '        "Emi": {"matcha", "sencha", "soba"},',
      '        "Fumi": {"matcha", "miso"}}',
      'def recommend(user, k=3):',
      '    return [i for i in ranked',
      '            if i not in SEEN[user]][:k]',
      'NEXT = {"Aiko": "soba", "Ben": "matcha", "Chen": "yuzu",',
      '        "Dai": "mochi", "Emi": "miso", "Fumi": "crackers"}',
      'hits = sum(NEXT[u] in recommend(u) for u in SEEN)',
      'print(hits, "/", len(SEEN))            # 4 / 6',
      'rand = sum(3 / (len(ITEMS) - len(s)) for s in SEEN.values())',
      'print(round(hits / 6, 2), round(rand / 6, 2))  # 0.67 0.58'
    ].join('\n'),
    html:
      I('trecsys-c-p-hl', 20, 8, 'Hanamori Market · orders in the last 30 days · <b>all shoppers</b>', { cls: 'label hidden' }) +
      IT.map(function (it, i) {
        return I('trecsys-c-p-b' + i, 20, PB_Y(i), '<b class="trecsys-c-rk" id="trecsys-c-p-b' + i + 'r"></b><b class="trecsys-c-bn">' + it + '</b>' +
          '<span class="trecsys-c-bar"><i style="width:' + (100 * PB_O[i] / PB_O[PB_ORD[0]]).toFixed(1) + '%"></i></span><b class="trecsys-c-bv">' + PB_O[i] + '</b>',
          { w: 330, h: 30, cls: 'trecsys-c-row blue hidden' });
      }).join('') +
      I('trecsys-c-p-hd', 370, 40, cell(PB_CW[0], 'Shopper') + cell(3 * PB_CW[1] + 12, 'Top-3 shelf') + cell(PB_CW[4], 'Next buy') + cell(PB_CW[5], 'Hit'),
        { w: 410, h: 24, cls: 'trecsys-c-row trecsys-c-head hidden' }) +
      PB_U.map(function (n, u) {
        return I('trecsys-c-p-u' + u, 370, 66 + u * 40, cell(PB_CW[0], n, 'b') +
          range(PB_K).map(function (k) { return chip('trecsys-c-p-u' + u + 'k' + k, '', 'blue'); }).join('') +
          '<i class="trecsys-c-gap"></i>' + chip('trecsys-c-p-u' + u + 'n', '', 'gray trecsys-c-nx') +
          '<b class="trecsys-c-hit" id="trecsys-c-p-u' + u + 'h"></b>', { w: 410, h: 34, cls: 'trecsys-c-row gray hidden' });
      }).join('') +
      I('trecsys-c-p-ts', 370, 312, '<div class="trecsys-c-kvr"><i>popularity · hit rate @3</i><b>' + PB_HITS + ' / ' + PB_U.length + ' = ' + Math.round(100 * PB_HITS / PB_U.length) + '%</b></div>' +
        '<div class="trecsys-c-kvr" id="trecsys-c-p-tr"><i>3 random picks · expected</i><b>' + Math.round(100 * PB_RAND) + '%</b></div>', { w: 410, cls: 'card green hidden' }) +
      noteBox('trecsys-c-p-n', 20, 338, 330) +
      moral('trecsys-c-p-moral', 404, 'Popularity is the bar to beat: simple, cheap and hard to top'),
    steps: [
      { line: [1, 2, 3], say: 'Start with the simplest signal of all: how many times each item was <b>ordered</b> in the last 30 days, across all shoppers.', run: function (a) {
        paint(a, PB_ALL, pbBase);
        pbPlace(a, false);
      }, wait: 3000 },
      { line: [4, 5], say: '<b>Sort</b> by orders. Matcha (' + PB_O[0] + ') is first, ' + IT[PB_ORD[1]] + ' (' + PB_O[PB_ORD[1]] + ') second, ' + IT[PB_ORD[IT.length - 1]] + ' (' + PB_O[PB_ORD[IT.length - 1]] + ') last.', run: function (a) {
        paint(a, PB_ALL, pbBase);
        pbPlace(a, true);
      }, wait: 3000 },
      { line: 6, say: 'Recommend the <b>top 3</b> to everybody: ' + PB_ORD.slice(0, PB_K).map(function (i) { return IT[i]; }).join(', ') + '. No personal data at all — every shopper sees the <b>same shelf</b>.', run: function (a) {
        paint(a, PB_ALL, pbBase.concat(pbRight));
        pbPlace(a, true); pbShelves(a, 0, false);
      }, wait: 3200 },
      { line: [7, 8, 9, 10, 11, 12], say: 'But Aiko <b>already bought</b> matcha and yuzu. Showing them again wastes two of her three slots. Every shopper has the same problem.', run: function (a) {
        paint(a, PB_ALL, pbBase.concat(pbRight));
        pbPlace(a, true); pbShelves(a, 1, false);
      }, wait: 3400 },
      { line: [13, 14, 15], say: 'So <b>filter out</b> what each person has already seen, then take the top 3 of what is left. Aiko now gets ' + PB_REC[0].map(function (i) { return IT[i]; }).join(', ') + '.', run: function (a) {
        paint(a, PB_ALL, pbBase.concat(pbRight));
        pbPlace(a, true); pbShelves(a, 2, false);
      }, wait: 3400 },
      { line: 14, say: 'Still not personal: everybody walks down the <b>same ranked list</b>. The filter only removes items; it knows nothing about taste.', run: function (a) {
        paint(a, PB_ALL, pbBase.concat(pbRight, ['trecsys-c-p-n']));
        pbPlace(a, true); pbShelves(a, 2, false);
        note(a, 'trecsys-c-p-n', 'amber', 'One ranking for all. Ben, who only buys salty food, is still offered matcha first because <b>most people</b> buy it.');
      }, wait: 3400 },
      { line: [16, 17, 18, 19], say: '<b>Test it</b>: hide each shopper’s next purchase and check if it is on their shelf. ' + PB_HITS + ' of ' + PB_U.length + ' are hits: a <b>hit rate @3</b> of ' + Math.round(100 * PB_HITS / PB_U.length) + '%.', run: function (a) {
        paint(a, PB_ALL, pbBase.concat(pbRight, ['trecsys-c-p-ts']));
        pbPlace(a, true); pbShelves(a, 2, true);
        a.hide('trecsys-c-p-tr');
      }, wait: 3600 },
      { line: [20, 21], say: 'Three <b>random</b> picks would hit only ' + Math.round(100 * PB_RAND) + '% here — and in the real shop with ' + comma(PB_BIG) + ' items, about ' + (100 * PB_K / PB_BIG).toFixed(3) + '%. Popularity is far better than chance.', run: function (a) {
        paint(a, PB_ALL, pbBase.concat(pbRight, ['trecsys-c-p-ts']));
        pbPlace(a, true); pbShelves(a, 2, true);
        a.show('trecsys-c-p-tr');
      }, wait: 3600 },
      { line: 6, say: 'Why so strong? Popular items are popular because <b>many people want them</b>. It needs no history, so it works for brand-new users too. Any clever model must <b>beat this number</b> on the same test.', run: function (a) {
        paint(a, PB_ALL, pbBase.concat(pbRight, ['trecsys-c-p-ts', 'trecsys-c-p-n']));
        pbPlace(a, true); pbShelves(a, 2, true);
        a.show('trecsys-c-p-tr');
        note(a, 'trecsys-c-p-n', 'green', 'A new model that scores <b>below ' + Math.round(100 * PB_HITS / PB_U.length) + '%</b> on this test is worse than a sorted list of order counts.');
      }, wait: 3800 },
      { line: [19, 21], say: 'Build the popularity baseline first, measure it, and keep it as the yardstick for everything that follows.', run: function (a) {
        paint(a, PB_ALL, pbBase.concat(pbRight, ['trecsys-c-p-ts', 'trecsys-c-p-moral']));
        pbPlace(a, true); pbShelves(a, 2, true);
        a.show('trecsys-c-p-tr');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Content-based filtering ======================= */
  var CB_T = ['tea', 'sweet', 'salty', 'sour', 'gift'];
  var CB_F = [[1, 0, 0, 0, 1], [1, 0, 0, 0, 0], [0, 1, 0, 0, 1], [0, 1, 0, 0, 1], [0, 0, 1, 0, 0], [0, 0, 1, 0, 1], [0, 0, 1, 0, 0], [0, 0, 1, 1, 1]];
  var CB_RATED = [[0, 5], [1, 4], [3, 5]];                /* Aiko: item index, stars */
  var CB_NEW = [1, 0, 0, 0, 1], CB_NEWNAME = 'hojicha';
  var cbNorm = function (v) { return Math.sqrt(sum(v.map(function (x) { return x * x; }))); };
  var cbDot = function (p, q) { return sum(p.map(function (x, k) { return x * q[k]; })); };
  var cbCos = function (p, q) { var n = cbNorm(p) * cbNorm(q); return n ? cbDot(p, q) / n : 0; };
  var CB_LIKED = CB_RATED.filter(function (r) { return r[1] === 5; }).map(function (r) { return r[0]; });
  var CB_RIDX = CB_RATED.map(function (r) { return r[0]; });
  var CB_P = CB_T.map(function (_, k) { return sum(CB_LIKED.map(function (i) { return CB_F[i][k]; })) / CB_LIKED.length; });
  var CB_CAND = range(IT.length).filter(function (i) { return CB_RIDX.indexOf(i) < 0; });
  var CB_SC = IT.map(function (_, i) { return Math.round(1000 * cbCos(CB_P, CB_F[i])) / 1000; });
  var CB_ORD = rankBy(CB_CAND.map(function (i) { return CB_SC[i]; })).map(function (k) { return CB_CAND[k]; });
  var CB_TOP = CB_ORD.slice(0, 3);
  var CB_EX = 2;                                          /* mochi: the worked example */
  var CB_ANG = function (c) { return Math.round(Math.acos(Math.min(1, c)) * 180 / Math.PI); };
  var CB_NEWSC = Math.round(1000 * cbCos(CB_P, CB_NEW)) / 1000;
  var CB_ZERO = CB_CAND.filter(function (i) { return CB_SC[i] === 0; });
  if (CB_LIKED.join() !== '0,3' || CB_P.join() !== '0.5,0.5,0,0,1' || CB_TOP.join() !== '2,5,7' ||
    CB_TOP.map(function (i) { return CB_SC[i]; }).join() !== '0.866,0.577,0.471' || CB_NEWSC !== 0.866 || CB_ZERO.join() !== '4,6' ||
    CB_ANG(CB_SC[CB_EX]) !== 30 || CB_F[4].join() !== CB_F[6].join() || cbNorm(CB_P).toFixed(2) !== '1.22') throw new Error('rs-content: data');
  var f2 = function (v) { return v.toFixed(2); };
  var fv = function (v) { return v === 0 ? '0' : v === 1 ? '1.0' : String(v); };
  var cbRows = ids('trecsys-c-f-r', IT.length);
  var CB_CW = [84, 42, 56];
  var cbStars = function (i) { for (var k = 0; k < CB_RATED.length; k++) if (CB_RATED[k][0] === i) return CB_RATED[k][1]; return 0; };
  /* row state: liked rows purple, other rated rows dim; scores on/off; top-3 green; zero rows red */
  var cbRowsPaint = function (a, o) {
    IT.forEach(function (_, i) {
      var id = 'trecsys-c-f-r' + i, st = cbStars(i);
      var t = o.vec === i ? 'blue' : o.liked && st === 5 ? 'purple' : o.top && CB_TOP.indexOf(i) >= 0 ? 'green' : o.zero && CB_ZERO.indexOf(i) >= 0 ? 'red' : 'gray';
      tone(a, id, t);
      if (o.vec === i || (o.top && CB_TOP.indexOf(i) >= 0) || (o.zero && CB_ZERO.indexOf(i) >= 0)) a.add(id, 'glow'); else a.rm(id, 'glow');
      if (o.liked && st && st < 5) a.add(id, 'dim'); else a.rm(id, 'dim');
      a.text(id + 's', o.liked && st ? '★' + st : o.scores && !st ? CB_SC[i].toFixed(3) : '');
    });
  };
  /* the angle picture: profile along the x axis, the item at its angle */
  var cbAngle = function (a, c, name) {
    a.css('trecsys-c-f-va', '--ang', (-CB_ANG(c)) + 'deg');
    a.text('trecsys-c-f-vl', name + ' · θ = ' + CB_ANG(c) + '°');
  };
  var CB_ALL = ['trecsys-c-f-hl', 'trecsys-c-f-hd', 'trecsys-c-f-p', 'trecsys-c-f-ai', 'trecsys-c-f-cos', 'trecsys-c-f-sh', 'trecsys-c-f-new', 'trecsys-c-f-n', 'trecsys-c-f-moral'].concat(cbRows);
  var cbTable = ['trecsys-c-f-hl', 'trecsys-c-f-hd'].concat(cbRows);
  var CB_DOTX = cbDot(CB_P, CB_F[CB_EX]), CB_NP = cbNorm(CB_P), CB_NX = cbNorm(CB_F[CB_EX]);

  S.push({
    level: 'core', id: 'rs-content', title: 'Content-Based Filtering', pillar: 'Similarity', file: 'content.py',
    tag: 'Describe each item by its <b>tags</b>, average the items a user liked into a <b>profile</b>, and rank the rest by <b>cosine similarity</b> to it. No other users needed — but it only ever shows more of the same.',
    code: [
      '# Hanamori Market · tags per item (fictional)',
      'from math import sqrt',
      'TAGS = ["tea", "sweet", "salty", "sour", "gift"]',
      'FEAT = {"matcha":   [1, 0, 0, 0, 1],',
      '        "sencha":   [1, 0, 0, 0, 0],',
      '        "mochi":    [0, 1, 0, 0, 1],',
      '        "yuzu":     [0, 1, 0, 0, 1],',
      '        "miso":     [0, 0, 1, 0, 0],',
      '        "crackers": [0, 0, 1, 0, 1],',
      '        "soba":     [0, 0, 1, 0, 0],',
      '        "umeboshi": [0, 0, 1, 1, 1]}',
      'RATED = {"matcha": 5, "sencha": 4, "yuzu": 5}  # Aiko',
      'liked = [i for i, r in RATED.items() if r == 5]',
      'profile = [sum(FEAT[i][k] for i in liked) / len(liked)',
      '           for k in range(len(TAGS))]  # [0.5, 0.5, 0.0, 0.0, 1.0]',
      'def cos(a, b):',
      '    dot = sum(x * y for x, y in zip(a, b))',
      '    na = sqrt(sum(x * x for x in a))',
      '    nb = sqrt(sum(y * y for y in b))',
      '    return dot / (na * nb) if na and nb else 0.0',
      'scores = {i: round(cos(profile, v), 3)',
      '          for i, v in FEAT.items() if i not in RATED}',
      'top = sorted(scores, key=scores.get, reverse=True)[:3]',
      'print(top)   # [\'mochi\', \'crackers\', \'umeboshi\']',
      'FEAT["hojicha"] = [1, 0, 0, 0, 1]   # new: 0 orders yet',
      'print(round(cos(profile, FEAT["hojicha"]), 3))  # 0.866',
      'print(scores["miso"], scores["soba"])  # 0.0 0.0'
    ].join('\n'),
    html:
      I('trecsys-c-f-hl', 20, 8, 'Hanamori Market · every item described by <b>tags</b>', { cls: 'label hidden' }) +
      I('trecsys-c-f-hd', 20, 34, cell(CB_CW[0], 'Item') + CB_T.map(function (t) { return cell(CB_CW[1], t, 'ctr'); }).join('') + cell(CB_CW[2], 'Score', 'r'),
        { w: 410, h: 24, cls: 'trecsys-c-row trecsys-c-head hidden' }) +
      IT.map(function (it, i) {
        return I('trecsys-c-f-r' + i, 20, 60 + i * 34, cell(CB_CW[0], it, 'b') +
          CB_F[i].map(function (v) { return cell(CB_CW[1], '<i class="trecsys-c-dot' + (v ? ' on' : '') + '"></i>', 'ctr'); }).join('') +
          cell(CB_CW[2], '', 'r sc', 'trecsys-c-f-r' + i + 's'), { w: 410, h: 30, cls: 'trecsys-c-row gray hidden' });
      }).join('') +
      I('trecsys-c-f-p', 20, 338, cell(CB_CW[0], 'Aiko', 'b') + CB_P.map(function (v) { return cell(CB_CW[1], fv(v), 'ctr m'); }).join('') + cell(CB_CW[2], '', 'r'),
        { w: 410, h: 32, cls: 'trecsys-c-row purple hidden' }) +
      I('trecsys-c-f-ai', 446, 34, '<div class="hd">Aiko rated</div><div class="row">' +
        CB_RATED.map(function (r) { return chip('', IT[r[0]] + ' ★' + r[1], r[1] === 5 ? 'purple' : 'gray'); }).join('') + '</div>', { w: 334, cls: 'card purple hidden' }) +
      I('trecsys-c-f-cos', 446, 116, '<div class="hd">Cosine similarity</div><div class="trecsys-c-cosw">' +
        '<div class="trecsys-c-ang"><i class="trecsys-c-vec purple"></i><i class="trecsys-c-vec blue" id="trecsys-c-f-va"></i><b class="trecsys-c-vl" id="trecsys-c-f-vl"></b></div>' +
        '<div class="trecsys-c-ftx"><div>cos = a·b ÷ (|a| × |b|)</div>' +
        '<div>a·b = <b>' + CB_DOTX + '</b></div><div>|a| = ' + f2(CB_NP) + ' · |b| = ' + f2(CB_NX) + '</div>' +
        '<div>' + IT[CB_EX] + ': <b>' + f2(CB_SC[CB_EX]) + '</b></div></div></div>', { w: 334, cls: 'card blue hidden' }) +
      I('trecsys-c-f-new', 446, 34, '<div class="hd">New item: ' + CB_NEWNAME + '</div>' +
        '<div class="field"><i>tags</i><b>[' + CB_NEW.join(', ') + ']</b></div>' +
        '<div class="field"><i>orders so far</i><b>0</b></div>' +
        '<div class="field"><i>popularity rank</i><b>' + (IT.length + 1) + ' of ' + (IT.length + 1) + '</b></div>' +
        '<div class="field"><i>content score</i><b>' + CB_NEWSC.toFixed(3) + '</b></div>', { w: 334, cls: 'card amber hidden' }) +
      I('trecsys-c-f-sh', 446, 264, '<div class="hd">Aiko’s top-3 shelf</div>' +
        CB_TOP.map(function (i, r) { return '<div class="trecsys-c-kvr trecsys-c-shr"><i>' + (r + 1) + '. <b>' + IT[i] + '</b></i><b>' + CB_SC[i].toFixed(3) + '</b></div>'; }).join(''),
        { w: 334, cls: 'card green hidden' }) +
      noteBox('trecsys-c-f-n', 446, 116, 334) +
      moral('trecsys-c-f-moral', 398, 'Like what you liked: great for new items, but it never surprises you'),
    steps: [
      { line: [2, 3, 4, 5, 6, 7, 8, 9, 10], say: 'Content-based filtering looks at the <b>items themselves</b>. Each product gets a few tags: tea, sweet, salty, sour, gift. A dot means the tag applies.', run: function (a) {
        paint(a, CB_ALL, cbTable);
        cbRowsPaint(a, {});
      }, wait: 3200 },
      { line: 3, say: 'So every item is a <b>vector</b> of 0s and 1s. Matcha = [' + CB_F[0].join(', ') + ']: a tea, and a popular gift.', run: function (a) {
        paint(a, CB_ALL, cbTable.concat(['trecsys-c-f-n']));
        cbRowsPaint(a, { vec: 0 });
        note(a, 'trecsys-c-f-n', 'blue', '<b>matcha</b> = [' + CB_F[0].join(', ') + '] · order: ' + CB_T.join(', '));
      }, wait: 3000 },
      { line: [11, 12], say: 'Aiko rated three items. The ones she gave <b>5 stars</b> — matcha and yuzu — count as <b>liked</b>.', run: function (a) {
        paint(a, CB_ALL, cbTable.concat(['trecsys-c-f-ai']));
        cbRowsPaint(a, { liked: true });
      }, wait: 3000 },
      { line: [13, 14], say: 'Average the liked vectors, tag by tag, into Aiko’s <b>profile</b>: [' + CB_P.map(fv).join(', ') + ']. Both liked items are gifts, so <b>gift</b> is her strongest tag.', run: function (a) {
        paint(a, CB_ALL, cbTable.concat(['trecsys-c-f-ai', 'trecsys-c-f-p']));
        cbRowsPaint(a, { liked: true });
      }, wait: 3400 },
      { line: [15, 16, 17, 18, 19], say: '<b>Cosine similarity</b> compares directions: dot product ÷ the two lengths. For mochi: ' + CB_DOTX + ' ÷ (' + f2(CB_NP) + ' × ' + f2(CB_NX) + ') = <b>' + f2(CB_SC[CB_EX]) + '</b>, an angle of ' + CB_ANG(CB_SC[CB_EX]) + '°. 1 = same direction, 0 = nothing shared.', run: function (a) {
        paint(a, CB_ALL, cbTable.concat(['trecsys-c-f-ai', 'trecsys-c-f-p', 'trecsys-c-f-cos']));
        cbRowsPaint(a, { liked: true });
        cbAngle(a, CB_SC[CB_EX], IT[CB_EX]);
      }, wait: 3800 },
      { line: [20, 21], say: 'Score every item Aiko has <b>not rated</b> the same way. Rated items are skipped — she already knows them.', run: function (a) {
        paint(a, CB_ALL, cbTable.concat(['trecsys-c-f-ai', 'trecsys-c-f-p', 'trecsys-c-f-cos']));
        cbRowsPaint(a, { scores: true });
        cbAngle(a, CB_SC[CB_EX], IT[CB_EX]);
      }, wait: 3200 },
      { line: [22, 23], say: 'Rank and keep the top 3: <b>' + CB_TOP.map(function (i) { return IT[i]; }).join(', ') + '</b>. All three are gifts, like the items she loved.', run: function (a) {
        paint(a, CB_ALL, cbTable.concat(['trecsys-c-f-ai', 'trecsys-c-f-p', 'trecsys-c-f-cos', 'trecsys-c-f-sh']));
        cbRowsPaint(a, { scores: true, top: true });
        cbAngle(a, CB_SC[CB_EX], IT[CB_EX]);
      }, wait: 3200 },
      { line: [24, 25], say: '<b>Strength</b>: a new tea, ' + CB_NEWNAME + ', arrives with <b>zero orders</b>. Popularity would rank it last, but its tags already give it <b>' + CB_NEWSC.toFixed(3) + '</b> — straight onto Aiko’s shelf. No other users needed.', run: function (a) {
        paint(a, CB_ALL, cbTable.concat(['trecsys-c-f-p', 'trecsys-c-f-new', 'trecsys-c-f-sh']));
        cbRowsPaint(a, { scores: true, top: true });
      }, wait: 3800 },
      { line: 26, say: '<b>Limit</b>: miso and soba score <b>0</b>. Aiko never liked a salty item, so she will <b>never</b> be shown one. The shelf only repeats her past — a <b>filter bubble</b>.', run: function (a) {
        paint(a, CB_ALL, cbTable.concat(['trecsys-c-f-ai', 'trecsys-c-f-p', 'trecsys-c-f-sh', 'trecsys-c-f-n']));
        cbRowsPaint(a, { scores: true, zero: true });
        note(a, 'trecsys-c-f-n', 'red', 'Miso and soba also have the <b>same tags</b>, so the model cannot tell them apart. Tags miss taste and quality.');
      }, wait: 3800 },
      { line: [13, 22], say: 'Content-based filtering: item tags → user profile → cosine → rank. Use it for new items and new shops; mix it with other methods to escape the bubble.', run: function (a) {
        paint(a, CB_ALL, cbTable.concat(['trecsys-c-f-ai', 'trecsys-c-f-p', 'trecsys-c-f-sh', 'trecsys-c-f-moral']));
        cbRowsPaint(a, { scores: true, top: true });
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rs-what': {
      facts: [
        ['Recommender', 'A system that scores items for one user, ranks them and shows the best few. It answers “what should this person see next?”'],
        ['Signals', 'Evidence of interest: views, clicks, cart adds, orders, plays, ratings. Stronger actions usually get bigger weights'],
        ['Score → rank → top-k', 'Every recommender, simple or deep, ends the same way: a number per candidate, a sort, and a cut at k'],
        ['Candidates', 'Big systems first pick a few hundred candidates out of millions, then score only those, because scoring everything is too slow'],
        ['Shelf', 'The place on the page that shows the list: “You may also like”, “Up next”, a home-page row. Each shelf can use a different model']
      ],
      pitfalls: [
        'Counting every signal the same: a cart add says much more than an accidental view.',
        'Recommending items the user just bought (a second rice cooker) instead of filtering them out.',
        'Judging a recommender by how clever it sounds instead of measuring clicks or purchases on the shelf.',
        'Forgetting the shelf size: only the top few positions are ever seen, so the order at the top matters most.'
      ],
      uses: [
        'Online shops: “customers also bought”, personal home pages and e-mail picks.',
        'Video and music apps: the next video, auto-play, and daily mixes.',
        'News and job sites: ranking articles or job ads for each reader.'
      ],
      interview: [
        { q: 'Explain what a recommender system does to a non-technical manager.', a: 'It turns what each customer did — views, clicks, purchases — into a score for every product, sorts the products by that score and shows the top few. The goal is to help people find what they want in a catalogue too big to browse.' },
        { q: 'Why weight signals differently?', a: 'They carry different strength of intent. A purchase or cart add is strong evidence; a view can be accidental. Weights turn mixed signals into one score. Good weights are tuned by testing what predicts the next purchase.' },
        { q: 'Why do large systems use a candidate step before ranking?', a: 'Scoring millions of items with an expensive model for every request is too slow. A cheap first step picks a few hundred likely candidates, and the better model only ranks those.' }
      ]
    },

    'rs-matrix': {
      facts: [
        ['User–item matrix', 'Rows = users, columns = items, cell = the interaction (a rating, a click, a purchase). Most recommenders learn from it'],
        ['Sparsity', '1 − filled cells ÷ all cells. Real shops are usually above 99% blank'],
        ['Explicit vs implicit', 'Explicit = the user tells you (stars, likes). Implicit = you observe it (views, orders, watch time). Implicit data is far more plentiful'],
        ['Blank ≠ zero', 'A missing cell means “unknown”. Filling it with 0 teaches a model the user disliked the item'],
        ['Long tail', 'A few head items get most interactions; most items get very few. Tail items are hard to recommend but often what users cannot find alone']
      ],
      pitfalls: [
        'Storing the matrix as a dense table: 600 million cells to hold 900,000 values. Store only the filled cells (a dict or a sparse format).',
        'Treating blanks as zero stars when computing averages or training a model.',
        'Mixing ratings scales (1–5 stars and thumbs up) in one matrix without converting them.',
        'Only looking at the head: a model that is accurate on popular items can still be useless for the tail.'
      ],
      uses: [
        'Measuring how sparse your data is before choosing a method — very sparse data favours popularity and content features.',
        'Finding tail items that need better tags, photos or placement.',
        'Building the input for collaborative filtering and matrix factorisation (the Intermediate level).'
      ],
      interview: [
        { q: 'What does it mean that the user–item matrix is sparse, and why does it matter?', a: 'Almost all cells are unknown because each user interacts with a tiny part of the catalogue. Methods must learn from very few known cells, must not treat blanks as negatives, and need sparse storage to fit in memory.' },
        { q: 'Explicit or implicit feedback — which would you use?', a: 'Usually both. Explicit ratings are clear but rare and biased toward people who like rating. Implicit signals such as views and orders are plentiful but noisy: a view is not always interest, and no click is not always dislike.' },
        { q: 'What is the long tail and why should a shop care?', a: 'Most items get very few interactions. They are hard to recommend because data is thin, yet together they can be a large share of sales, and good tail recommendations help users discover things they would not find alone.' }
      ]
    },

    'rs-popularity': {
      facts: [
        ['Popularity baseline', 'Rank items by interaction count (orders, plays, clicks) in a recent window and show the top N to everyone'],
        ['Filter seen', 'Remove items the user already bought or watched. Often the biggest single improvement to any recommender'],
        ['Time window', 'Count over the last 7–30 days, or decay old events, so the list follows trends instead of all-time hits'],
        ['Hit rate @k', 'Share of users whose held-out next item appears in their top-k list. Simple and easy to explain'],
        ['Baseline', 'The score a simple method gets on your test. A new model is only worth its cost if it beats this number clearly']
      ],
      pitfalls: [
        'Skipping the baseline and celebrating a fancy model that is actually worse than “most ordered”.',
        'Counting all-time totals, so last year’s winter items stay on top in summer.',
        'Evaluating on random past events instead of each user’s next ones, which leaks the future into training.',
        'Showing only popular items forever: the head gets more exposure, more orders, and the tail starves (a popularity feedback loop).'
      ],
      uses: [
        'The home page for logged-out or brand-new visitors (cold-start users).',
        'A fallback when the main model fails or has nothing to say.',
        '“Trending now” and “bestsellers in this category” shelves.'
      ],
      interview: [
        { q: 'Why start a recommender project with a popularity baseline?', a: 'It is cheap, quick to build, works for new users and is often hard to beat. It gives a number on your own test that every later model has to beat; without it you cannot tell whether complexity is paying off.' },
        { q: 'How would you evaluate a recommender offline?', a: 'Split by time: hide each user’s latest interactions, train on the rest, recommend top-k, and measure how many held-out items appear (hit rate, recall, NDCG). Compare against popularity and random on exactly the same split.' },
        { q: 'What is the weakness of popularity-based recommendations?', a: 'Everyone gets the same list, so it ignores personal taste, and it reinforces itself: popular items get more exposure and become more popular while the long tail is never shown.' }
      ]
    },

    'rs-content': {
      facts: [
        ['Item features', 'Tags, category, brand, price band, text or image embeddings — anything that describes the item itself'],
        ['User profile', 'A summary of the features of items the user liked, often a (weighted) average of their vectors'],
        ['Cosine similarity', '<code>a·b ÷ (|a| × |b|)</code>: 1 = same direction, 0 = nothing in common. It ignores vector length, so popular-ness and tag count matter less'],
        ['Item cold start', 'A new item has no interactions, but it has features, so content-based scoring can recommend it from day one'],
        ['Filter bubble', 'Recommending only what is similar to past likes; the user never discovers anything new (over-specialisation)']
      ],
      pitfalls: [
        'Poor tags: if items are tagged inconsistently, similarity is meaningless. Feature quality decides everything.',
        'Letting one common tag (like “gift”) dominate every list; weight tags, e.g. down-weight very common ones (TF-IDF idea).',
        'Recommending near-copies of what the user just bought (five green teas in a row).',
        'Forgetting new users: with no liked items there is no profile, so content-based filtering alone cannot help them.'
      ],
      uses: [
        '“More like this” shelves on a product or article page.',
        'Recommending new arrivals before anyone has bought them.',
        'Small shops and new products where there are too few users for collaborative methods.'
      ],
      interview: [
        { q: 'What problem does content-based filtering solve that popularity cannot?', a: 'It is personal: each user gets items similar to what they liked. And it handles new items, because it needs only item features, not other users’ interactions.' },
        { q: 'Why cosine similarity instead of a plain dot product?', a: 'The dot product grows with the number of tags an item has, so heavily tagged items win everywhere. Cosine divides by the lengths and compares only direction, so it measures how similar the mix of tags is.' },
        { q: 'What is over-specialisation and how would you reduce it?', a: 'The model only shows items like past likes, so users never discover new kinds of items. Mix in popular or collaborative recommendations, add a little exploration, and re-rank for diversity so one shelf is not all the same type.' }
      ]
    }
  });
})();
