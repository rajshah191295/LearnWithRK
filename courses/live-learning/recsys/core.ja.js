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
    ['ショップ', '閲覧、カート、注文', '「こちらもおすすめ」'],
    ['動画', '視聴時間、スキップ', '「次の動画」'],
    ['ニュース', 'クリック、閲覧時間', '「あなたへのおすすめ」記事'],
    ['音楽', '再生、スキップ、いいね', 'デイリーミックス']
  ];
  var waUses = ids('trecsys-c-w-m', WA_USES.length);
  var WA_ALL = ['trecsys-c-w-cat', 'trecsys-c-w-cn', 'trecsys-c-w-hl', 'trecsys-c-w-hd', 'trecsys-c-w-aiko', 'trecsys-c-w-wt',
    'trecsys-c-w-sa', 'trecsys-c-w-sb', 'trecsys-c-w-pipe', 'trecsys-c-w-moral'].concat(waRows, waUses);
  var waTable = ['trecsys-c-w-hl', 'trecsys-c-w-hd'].concat(waRows);

  S.push({
    level: 'core', id: 'rs-what', title: 'レコメンダーの仕事', pillar: '基礎', file: 'shelf.py',
    tag: '12,000 点の商品を全部見て回れる人はいません。レコメンダーは買い物客一人ひとりの<b>シグナル</b>を<b>商品ごとのスコア</b>に変え、順位を付けて、短い<b>上位 k 件の棚</b>を表示します。',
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
      I('trecsys-c-w-cat', 160, 30, '<div class="hd">Hanamori Market · 商品カタログ</div><div class="trecsys-c-tiles">' +
        range(WA_TILES).map(function () { return '<i></i>'; }).join('') + '</div>' +
        '<div class="trecsys-c-sm">1 マス ≈ <b>' + comma(WA_N / WA_TILES) + '</b> 商品</div>', { w: 480, cls: 'card gray hidden' }) +
      I('trecsys-c-w-cn', 160, 330, '<b>' + comma(WA_N) + '</b> 商品 × ' + WA_SEC + ' 秒ずつ = <b>' + WA_H.toFixed(1) + ' 時間</b>。全部見るだけでこれだけかかります。',
        { w: 480, cls: 'trecsys-c-note red hidden' }) +
      I('trecsys-c-w-hl', 20, 8, 'Hanamori Market · <b>' + comma(WA_N) + '</b> 商品 · Aiko の直近 30 日', { cls: 'label hidden' }) +
      I('trecsys-c-w-hd', 20, 36, cell(WA_CW[0], '商品') + cell(WA_CW[1], '閲覧', 'r') + cell(WA_CW[2], 'クリック', 'r') +
        cell(WA_CW[3], 'カート', 'r') + cell(WA_CW[4], 'スコア', 'r'), { w: 420, h: 24, cls: 'trecsys-c-row trecsys-c-head hidden' }) +
      IT.map(function (it, i) {
        return I('trecsys-c-w-r' + i, 20, waY(i), cell(WA_CW[0], it, 'b') +
          WA_A[i].map(function (n, k) { return cell(WA_CW[k + 1], String(n), 'r m'); }).join('') +
          cell(WA_CW[4], '–', 'r sc', 'trecsys-c-w-r' + i + 's'), { w: 420, h: 32, cls: 'trecsys-c-row gray hidden' });
      }).join('') +
      I('trecsys-c-w-aiko', 450, 36, '<div class="hd">Aiko · 入力シグナル</div><div class="trecsys-c-sm">閲覧、検索クリック、カート追加のひとつひとつが、彼女の欲しいもののヒントです。</div>',
        { w: 330, cls: 'card purple hidden' }) +
      I('trecsys-c-w-wt', 450, 120, '<div class="hd">強いヒントほど大きな重み</div><div class="row">' +
        chip('', '閲覧 ×' + WA_W[0], 'gray') + chip('', 'クリック ×' + WA_W[1], 'blue') + chip('', 'カート ×' + WA_W[2], 'green') + '</div>' +
        '<div class="trecsys-c-sm trecsys-c-ex" id="trecsys-c-w-ex"></div>', { w: 330, cls: 'card blue hidden' }) +
      I('trecsys-c-w-sa', 450, 232, '<div class="hd">Aiko の上位 3 件の棚</div><div class="row">' +
        WA_TOP.map(function (i, r) { return chip('', (r + 1) + '. ' + IT[i], 'green'); }).join('') + '</div>', { w: 330, cls: 'card green hidden' }) +
      I('trecsys-c-w-sb', 450, 318, '<div class="hd">Ben の上位 3 件の棚</div><div class="row">' +
        WA_BTOP.map(function (i, r) { return chip('', (r + 1) + '. ' + IT[i], 'amber'); }).join('') + '</div>', { w: 330, cls: 'card amber hidden' }) +
      WA_USES.map(function (u, k) {
        return I('trecsys-c-w-m' + k, 20 + k * 195, 50, '<div class="hd">' + u[0] + '</div>' +
          '<div class="trecsys-c-kv"><i>入力シグナル</i><b>' + u[1] + '</b></div>' +
          '<div class="trecsys-c-kv"><i>出力される棚</i><b>' + u[2] + '</b></div>', { w: 180, h: 150, cls: 'card ' + ['green', 'red', 'blue', 'purple'][k] + ' hidden' });
      }).join('') +
      I('trecsys-c-w-pipe', 20, 236, '<b class="trecsys-c-st">シグナル入力</b><i>→</i><b class="trecsys-c-st">商品ごとのスコア</b><i>→</i>' +
        '<b class="trecsys-c-st">順位付け</b><i>→</i><b class="trecsys-c-st">上位 k 件の棚</b>', { w: 760, cls: 'trecsys-c-pipe hidden' }) +
      moral('trecsys-c-w-moral', 398, 'シグナルを入れ、商品ごとにスコアを付け、上位 k 件の棚を出す'),
    steps: [
      { line: [1, 2], say: 'Hanamori Market の商品は <b>' + comma(WA_N) + '</b> 点。1 点 ' + WA_SEC + ' 秒ずつ見ても、全部見るには <b>' + WA_H.toFixed(1) + ' 時間</b>かかります。そんなに見て回る人はいません。', run: function (a) {
        paint(a, WA_ALL, ['trecsys-c-w-cat', 'trecsys-c-w-cn']);
      }, wait: 3400 },
      { line: [4, 5, 6, 7, 8], say: 'そこでショップは Aiko の行動を見ます。各商品を何回<b>閲覧</b>したか、検索で<b>クリック</b>したか、<b>カート</b>に入れたか。これが彼女の<b>シグナル</b>です。', run: function (a) {
        paint(a, WA_ALL, waTable.concat(['trecsys-c-w-aiko']));
        waPlace(a, false); waScores(a, false); waMark(a, false); a.text('trecsys-c-w-ex', '');
      }, wait: 3400 },
      { line: 3, say: 'シグナルの意味はどれも同じではありません。カート追加はちょっとした閲覧より多くを語るので、<b>大きな重み</b>を付けます：閲覧 ×' + WA_W[0] + '、クリック ×' + WA_W[1] + '、カート ×' + WA_W[2] + ' です。', run: function (a) {
        paint(a, WA_ALL, waTable.concat(['trecsys-c-w-aiko', 'trecsys-c-w-wt']));
        waPlace(a, false); waScores(a, false); waMark(a, false); a.text('trecsys-c-w-ex', '');
      }, wait: 3200 },
      { line: [10, 11, 14], say: '掛けて足すと、<b>商品ごとのスコア</b>がひとつ決まります。matcha は ' + WA_A[0].map(function (n, k) { return n + '×' + WA_W[k]; }).join(' + ') + ' = <b>' + WA_SC[0] + '</b> です。', run: function (a) {
        paint(a, WA_ALL, waTable.concat(['trecsys-c-w-aiko', 'trecsys-c-w-wt']));
        waPlace(a, false); waScores(a, true); waMark(a, false); a.text('trecsys-c-w-ex', WA_EX);
        a.flash('trecsys-c-w-r0s');
      }, wait: 3400 },
      { line: 15, say: '<b>順位付け</b>：スコアの高い順に並べます。これが Aiko だけのリストです。先頭は ' + IT[WA_ORD[0]] + ' (' + WA_SC[WA_ORD[0]] + ') から、最後は ' + IT[WA_ORD[IT.length - 1]] + ' (' + WA_SC[WA_ORD[IT.length - 1]] + ') までです。', run: function (a) {
        paint(a, WA_ALL, waTable.concat(['trecsys-c-w-aiko', 'trecsys-c-w-wt']));
        waPlace(a, true); waScores(a, true); waMark(a, false); a.text('trecsys-c-w-ex', WA_EX);
      }, wait: 3200 },
      { line: [16, 18], say: '1 ページに載せられる商品はわずかなので、<b>上位 k 件</b>（ここでは k = 3）だけを残します： ' + WA_TOP.map(function (i) { return IT[i]; }).join(', ') + '。これが Aiko の<b>棚</b>です。', run: function (a) {
        paint(a, WA_ALL, waTable.concat(['trecsys-c-w-aiko', 'trecsys-c-w-wt', 'trecsys-c-w-sa']));
        waPlace(a, true); waScores(a, true); waMark(a, true); a.text('trecsys-c-w-ex', WA_EX);
      }, wait: 3200 },
      { line: [19, 20, 21, 22], say: 'Ben も<b>同じコード</b>に自分のシグナルを通すと、違う棚になります： ' + WA_BTOP.map(function (i) { return IT[i]; }).join(', ') + '。同じお店でも、一人ひとり違うリストです。', run: function (a) {
        paint(a, WA_ALL, waTable.concat(['trecsys-c-w-aiko', 'trecsys-c-w-wt', 'trecsys-c-w-sa', 'trecsys-c-w-sb']));
        waPlace(a, true); waScores(a, true); waMark(a, true); a.text('trecsys-c-w-ex', WA_EX);
      }, wait: 3400 },
      { line: [13, 14, 15, 16], say: '毎日どこかで出会っています：<b>ショップ</b>の商品、次の<b>動画</b>、<b>ニュース</b>記事、<b>音楽</b>のミックス。シグナルは違っても、流れは同じです。', run: function (a) {
        paint(a, WA_ALL, waUses.concat(['trecsys-c-w-pipe']));
      }, wait: 3600 },
      { line: [18, 22], say: 'レコメンダーは<b>順位付けの機械</b>です。シグナルを入れ、商品ごとにスコアを付け、並べ替えた上位 k 件の棚を出す。これをユーザーごとに行います。', run: function (a) {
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
    level: 'core', id: 'rs-matrix', title: 'ユーザー×アイテム行列', pillar: 'データ', file: 'matrix.py',
    tag: 'ユーザーを行、商品を列に並べると<b>ユーザー×アイテム行列</b>になります。ほとんどのセルは<b>空白</b>（ゼロではなく不明）で、少数の人気商品が評価の大半を占めます（<b>ロングテール</b>）。',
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
      I('trecsys-c-m-hl', 20, 8, 'Hanamori Market · 誰が何を評価したか · <b>星 1–5</b>', { cls: 'label hidden' }) +
      IT.map(function (it, j) { return I('trecsys-c-m-h' + j, MX_X(j), 40, it, { w: 56, cls: 'trecsys-c-colh hidden' }); }).join('') +
      MX_U.map(function (u, i) { return I('trecsys-c-m-u' + i, 20, MX_Y(i), u, { w: 64, h: 36, cls: 'trecsys-c-uname hidden' }); }).join('') +
      MX_R.map(function (r, i) {
        return r.map(function (v, j) { return I('trecsys-c-m-c' + i + '-' + j, MX_X(j), MX_Y(i), '', { w: 56, h: 36, cls: 'trecsys-c-cell hidden' }); }).join('');
      }).join('') +
      I('trecsys-c-m-nl', 20, 312, '評価数', { w: 64, h: 26, cls: 'trecsys-c-uname trecsys-c-small hidden' }) +
      MX_PER.map(function (n, j) { return I('trecsys-c-m-n' + j, MX_X(j), 312, String(n), { w: 56, h: 26, cls: 'trecsys-c-cnt hidden' }); }).join('') +
      I('trecsys-c-m-st', 570, 40, '<div class="hd">どれだけ埋まっている？</div>' +
        '<div class="field"><i>セル</i><b>' + MX_U.length + ' × ' + IT.length + ' = ' + MX_CELLS + '</b></div>' +
        '<div class="field"><i>評価あり</i><b>' + MX_FILLED + ' (' + pct1(1 - MX_SP) + ')</b></div>' +
        '<div class="field"><i>空白</i><b>' + pct1(MX_SP) + '</b></div>' +
        '<div class="trecsys-c-stack"><i style="width:' + pct1(1 - MX_SP) + '"></i></div>', { w: 210, cls: 'card blue hidden' }) +
      I('trecsys-c-m-tl', 570, 196, '<div class="hd">商品ごとの評価数</div>' +
        MX_ORD.map(function (j) {
          return '<div class="trecsys-c-tr" id="trecsys-c-m-t' + j + '"><b>' + IT[j] + '</b><span class="trecsys-c-bar"><i style="width:' +
            (100 * MX_PER[j] / MX_PER[MX_ORD[0]]).toFixed(1) + '%"></i></span><em>' + MX_PER[j] + '</em></div>';
        }).join(''), { w: 210, cls: 'card gray hidden' }) +
      I('trecsys-c-m-real', 570, 196, '<div class="hd">実際のお店</div>' +
        '<div class="field"><i>ユーザー</i><b>' + comma(MX_REAL[0]) + '</b></div>' +
        '<div class="field"><i>商品</i><b>' + comma(MX_REAL[1]) + '</b></div>' +
        '<div class="field"><i>セル</i><b>' + comma(MX_RCELLS) + '</b></div>' +
        '<div class="field"><i>評価</i><b>' + comma(MX_REAL[2]) + '</b></div>' +
        '<div class="field"><i>空白</i><b>' + (100 - 100 * MX_RDEN).toFixed(2) + '%</b></div>', { w: 210, cls: 'card red hidden' }) +
      noteBox('trecsys-c-m-n', 20, 348, 530) +
      moral('trecsys-c-m-moral', 398, '行列のほとんどは空白。そして空白は「不明」であってゼロではない'),
    steps: [
      { line: [1, 2, 10], say: '買い物客を<b>行</b>、商品を<b>列</b>に書きます。 ' + MX_U.length + ' 人 × ' + IT.length + ' 商品 = <b>' + MX_CELLS + ' セル</b>。ユーザーと商品の組ごとに 1 セルです。', run: function (a) {
        paint(a, MX_ALL, mxGrid);
        mxFill(a, 0); mxMark(a, false);
      }, wait: 3200 },
      { line: [3, 4, 5, 6, 7, 8, 9], say: 'ユーザーがその商品を<b>評価</b>したとき、セルに値が入ります。ここでは星 1–5 です。ユーザーが直接教えてくれた<b>明示的</b>な評価です。', run: function (a) {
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
      { line: 13, say: 'Aiko は mochi を評価していません。この空白は星ゼロではなく<b>不明</b>です。mochi が大好きなのに、見たことがないだけかもしれません。この空白を推測することこそが仕事です。', run: function (a) {
        paint(a, MX_ALL, mxGrid.concat(['trecsys-c-m-n']));
        mxFill(a, 2); mxMark(a, false);
        note(a, 'trecsys-c-m-n', 'amber', '<b>?</b> = 未評価。0 として保存すると、誰も言っていない「Aiko は mochi が嫌い」をモデルに教えてしまいます。');
      }, wait: 3600 },
      { line: [11, 12], say: '数えると、埋まっているのは <b>' + MX_FILLED + ' / ' + MX_CELLS + '</b> セルだけ。行列の <b>' + pct1(MX_SP) + '</b> が空白です。この割合を<b>スパース性</b>（疎さ）と呼びます。', run: function (a) {
        paint(a, MX_ALL, mxGrid.concat(['trecsys-c-m-st']));
        mxFill(a, 2); mxMark(a, false);
      }, wait: 3200 },
      { line: [14, 15], say: '各<b>列</b>を縦に数えます：その商品を何人が評価したか。matcha は ' + MX_PER[0] + ' 件、mochi・crackers・umeboshi はたった 1 件です。', run: function (a) {
        paint(a, MX_ALL, mxGrid.concat(mxCnt, ['trecsys-c-m-nl', 'trecsys-c-m-st']));
        mxFill(a, 2); mxMark(a, false);
      }, wait: 3200 },
      { line: 16, say: '評価数で並べ替えると、人気商品の短い<b>ヘッド</b>と、評価の少ない商品が長く続く<b>ロングテール</b>が現れます。', run: function (a) {
        paint(a, MX_ALL, mxGrid.concat(mxCnt, ['trecsys-c-m-nl', 'trecsys-c-m-st', 'trecsys-c-m-tl']));
        mxFill(a, 2); mxMark(a, false);
      }, wait: 3200 },
      { line: 17, say: '上位 2 商品が評価 <b>' + MX_HEADN + ' / ' + MX_FILLED + '</b> 件を占めます（' + Math.round(100 * MX_HEADN / MX_FILLED) + '%）。' + MX_TAIL.length + ' 商品は評価が 1 件だけで、学習するには少なすぎます。', run: function (a) {
        paint(a, MX_ALL, mxGrid.concat(mxCnt, ['trecsys-c-m-nl', 'trecsys-c-m-st', 'trecsys-c-m-tl', 'trecsys-c-m-n']));
        mxFill(a, 2); mxMark(a, true);
        note(a, 'trecsys-c-m-n', 'green', '<b>ヘッド</b>： ' + MX_HEAD.map(function (j) { return IT[j]; }).join(' + ') + ' = ' + Math.round(100 * MX_HEADN / MX_FILLED) + '% の評価。<b>テール</b>： ' +
          MX_TAIL.map(function (j) { return IT[j]; }).join(', ') + 'は評価 1 件ずつ。');
      }, wait: 3600 },
      { line: [18, 19, 20], say: 'この行列は小さなおもちゃです。実際のお店は ' + comma(MX_REAL[0]) + ' 人 × ' + comma(MX_REAL[1]) + ' 商品 = <b>' + comma(MX_RCELLS) + '</b> セルに評価が ' + comma(MX_REAL[2]) + ' 件：<b>' + (100 - 100 * MX_RDEN).toFixed(2) + '%</b> が空白です。', run: function (a) {
        paint(a, MX_ALL, mxGrid.concat(mxCnt, ['trecsys-c-m-nl', 'trecsys-c-m-st', 'trecsys-c-m-real', 'trecsys-c-m-n']));
        mxFill(a, 2); mxMark(a, false);
        note(a, 'trecsys-c-m-n', 'red', '実際の行列を幅 64 px の正方形にすると、評価全部を集めても幅 <b>' + MX_DOT.toFixed(1) + ' px</b> の点にしかなりません。');
      }, wait: 3800 },
      { line: [3, 13], say: 'なぜこんなに空っぽ？ 一人が評価するのは約 <b>' + MX_RPU + '</b> 件。全 ' + comma(MX_REAL[1]) + ' 商品のうち、ほんのわずかです。評価には手間がかかるからです。だから<b>埋まったセルだけ</b>を保存し、閲覧や注文のような暗黙的シグナルも使います。', run: function (a) {
        paint(a, MX_ALL, mxGrid.concat(mxCnt, ['trecsys-c-m-nl', 'trecsys-c-m-st', 'trecsys-c-m-real', 'trecsys-c-m-n']));
        mxFill(a, 2); mxMark(a, false);
        note(a, 'trecsys-c-m-n', 'blue', '<b>明示的</b>：星、いいね — はっきりしているが少ない。<b>暗黙的</b>：閲覧、注文、スキップ — 多いがノイズも多い。実際のシステムは両方使います。');
      }, wait: 3800 },
      { line: [12, 20], say: 'どのレコメンダーもこの行列から始まります。わずかな既知のセル、ロングテール、そして推測すべき空白の海です。', run: function (a) {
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
    level: 'core', id: 'rs-popularity', title: '人気度ベースライン', pillar: 'ベースライン', file: 'popular.py',
    tag: '注文数を数え、順位を付け、各自がすでに持っている商品を除いて<b>上位 N 件</b>を見せる。全員に同じリストなのに、どんな賢いモデルも超えなければならない、意外に<b>強いベースライン</b>です。',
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
      I('trecsys-c-p-hl', 20, 8, 'Hanamori Market · 直近 30 日の注文数 · <b>全買い物客</b>', { cls: 'label hidden' }) +
      IT.map(function (it, i) {
        return I('trecsys-c-p-b' + i, 20, PB_Y(i), '<b class="trecsys-c-rk" id="trecsys-c-p-b' + i + 'r"></b><b class="trecsys-c-bn">' + it + '</b>' +
          '<span class="trecsys-c-bar"><i style="width:' + (100 * PB_O[i] / PB_O[PB_ORD[0]]).toFixed(1) + '%"></i></span><b class="trecsys-c-bv">' + PB_O[i] + '</b>',
          { w: 330, h: 30, cls: 'trecsys-c-row blue hidden' });
      }).join('') +
      I('trecsys-c-p-hd', 370, 40, cell(PB_CW[0], '買い物客') + cell(3 * PB_CW[1] + 12, '上位 3 件の棚') + cell(PB_CW[4], '次の購入') + cell(PB_CW[5], '的中'),
        { w: 410, h: 24, cls: 'trecsys-c-row trecsys-c-head hidden' }) +
      PB_U.map(function (n, u) {
        return I('trecsys-c-p-u' + u, 370, 66 + u * 40, cell(PB_CW[0], n, 'b') +
          range(PB_K).map(function (k) { return chip('trecsys-c-p-u' + u + 'k' + k, '', 'blue'); }).join('') +
          '<i class="trecsys-c-gap"></i>' + chip('trecsys-c-p-u' + u + 'n', '', 'gray trecsys-c-nx') +
          '<b class="trecsys-c-hit" id="trecsys-c-p-u' + u + 'h"></b>', { w: 410, h: 34, cls: 'trecsys-c-row gray hidden' });
      }).join('') +
      I('trecsys-c-p-ts', 370, 312, '<div class="trecsys-c-kvr"><i>人気度 · 的中率 @3</i><b>' + PB_HITS + ' / ' + PB_U.length + ' = ' + Math.round(100 * PB_HITS / PB_U.length) + '%</b></div>' +
        '<div class="trecsys-c-kvr" id="trecsys-c-p-tr"><i>ランダム 3 件 · 期待値</i><b>' + Math.round(100 * PB_RAND) + '%</b></div>', { w: 410, cls: 'card green hidden' }) +
      noteBox('trecsys-c-p-n', 20, 338, 330) +
      moral('trecsys-c-p-moral', 404, '人気度こそ超えるべき基準：シンプルで安く、なかなか超えられない'),
    steps: [
      { line: [1, 2, 3], say: 'いちばん単純なシグナルから始めます：各商品が直近 30 日に全買い物客から何回<b>注文</b>されたか。', run: function (a) {
        paint(a, PB_ALL, pbBase);
        pbPlace(a, false);
      }, wait: 3000 },
      { line: [4, 5], say: '注文数で<b>並べ替え</b>ます。matcha (' + PB_O[0] + ') が 1 位、 ' + IT[PB_ORD[1]] + ' (' + PB_O[PB_ORD[1]] + ') が 2 位、 ' + IT[PB_ORD[IT.length - 1]] + ' (' + PB_O[PB_ORD[IT.length - 1]] + ') が最下位です。', run: function (a) {
        paint(a, PB_ALL, pbBase);
        pbPlace(a, true);
      }, wait: 3000 },
      { line: 6, say: '全員に<b>上位 3 件</b>をおすすめします： ' + PB_ORD.slice(0, PB_K).map(function (i) { return IT[i]; }).join(', ') + '。個人データは一切使いません。全員が<b>同じ棚</b>を見ます。', run: function (a) {
        paint(a, PB_ALL, pbBase.concat(pbRight));
        pbPlace(a, true); pbShelves(a, 0, false);
      }, wait: 3200 },
      { line: [7, 8, 9, 10, 11, 12], say: 'でも Aiko は matcha と yuzu を<b>もう買っています</b>。また見せると 3 枠のうち 2 枠が無駄になります。どの買い物客にも同じ問題があります。', run: function (a) {
        paint(a, PB_ALL, pbBase.concat(pbRight));
        pbPlace(a, true); pbShelves(a, 1, false);
      }, wait: 3400 },
      { line: [13, 14, 15], say: 'そこで、各自がすでに見た商品を<b>除外</b>し、残りから上位 3 件を取ります。Aiko の棚は ' + PB_REC[0].map(function (i) { return IT[i]; }).join(', ') + ' です。', run: function (a) {
        paint(a, PB_ALL, pbBase.concat(pbRight));
        pbPlace(a, true); pbShelves(a, 2, false);
      }, wait: 3400 },
      { line: 14, say: 'それでも個人向けではありません。全員が<b>同じ順位リスト</b>をたどるだけです。フィルターは商品を取り除くだけで、好みについては何も知りません。', run: function (a) {
        paint(a, PB_ALL, pbBase.concat(pbRight, ['trecsys-c-p-n']));
        pbPlace(a, true); pbShelves(a, 2, false);
        note(a, 'trecsys-c-p-n', 'amber', '全員にひとつの順位。しょっぱい物しか買わない Ben にも、<b>多くの人</b>が買うという理由で matcha が最初に出ます。');
      }, wait: 3400 },
      { line: [16, 17, 18, 19], say: '<b>テスト</b>：各買い物客の次の購入を隠し、それが棚にあるかを確かめます。 ' + PB_HITS + ' / ' + PB_U.length + ' が的中：<b>的中率 @3</b> は ' + Math.round(100 * PB_HITS / PB_U.length) + '% です。', run: function (a) {
        paint(a, PB_ALL, pbBase.concat(pbRight, ['trecsys-c-p-ts']));
        pbPlace(a, true); pbShelves(a, 2, true);
        a.hide('trecsys-c-p-tr');
      }, wait: 3600 },
      { line: [20, 21], say: '<b>ランダム</b>に 3 件選ぶと、ここでの的中は ' + Math.round(100 * PB_RAND) + '% だけ。実際のお店の ' + comma(PB_BIG) + ' 商品なら約 ' + (100 * PB_K / PB_BIG).toFixed(3) + '% です。人気度は偶然よりずっと優秀です。', run: function (a) {
        paint(a, PB_ALL, pbBase.concat(pbRight, ['trecsys-c-p-ts']));
        pbPlace(a, true); pbShelves(a, 2, true);
        a.show('trecsys-c-p-tr');
      }, wait: 3600 },
      { line: 6, say: 'なぜこんなに強い？ 人気商品は<b>多くの人が欲しがる</b>から人気なのです。履歴が要らないので、新規ユーザーにも使えます。どんな賢いモデルも、同じテストで<b>この数字を超える</b>必要があります。', run: function (a) {
        paint(a, PB_ALL, pbBase.concat(pbRight, ['trecsys-c-p-ts', 'trecsys-c-p-n']));
        pbPlace(a, true); pbShelves(a, 2, true);
        a.show('trecsys-c-p-tr');
        note(a, 'trecsys-c-p-n', 'green', 'このテストで<b>スコアが ' + Math.round(100 * PB_HITS / PB_U.length) + '% 未満</b>の新しいモデルは、注文数を並べただけのリストに負けています。');
      }, wait: 3800 },
      { line: [19, 21], say: 'まず人気度ベースラインを作って測り、その後のすべての物差しとして残しておきましょう。', run: function (a) {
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
    level: 'core', id: 'rs-content', title: 'コンテンツベース・フィルタリング', pillar: '類似度', file: 'content.py',
    tag: '各商品を<b>タグ</b>で表し、ユーザーが気に入った商品を平均して<b>プロフィール</b>を作り、残りを<b>コサイン類似度</b>で順位付けします。他のユーザーは不要ですが、似たものばかり出てきます。',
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
      I('trecsys-c-f-hl', 20, 8, 'Hanamori Market · 各商品を<b>タグ</b>で表す', { cls: 'label hidden' }) +
      I('trecsys-c-f-hd', 20, 34, cell(CB_CW[0], '商品') + CB_T.map(function (t) { return cell(CB_CW[1], t, 'ctr'); }).join('') + cell(CB_CW[2], 'スコア', 'r'),
        { w: 410, h: 24, cls: 'trecsys-c-row trecsys-c-head hidden' }) +
      IT.map(function (it, i) {
        return I('trecsys-c-f-r' + i, 20, 60 + i * 34, cell(CB_CW[0], it, 'b') +
          CB_F[i].map(function (v) { return cell(CB_CW[1], '<i class="trecsys-c-dot' + (v ? ' on' : '') + '"></i>', 'ctr'); }).join('') +
          cell(CB_CW[2], '', 'r sc', 'trecsys-c-f-r' + i + 's'), { w: 410, h: 30, cls: 'trecsys-c-row gray hidden' });
      }).join('') +
      I('trecsys-c-f-p', 20, 338, cell(CB_CW[0], 'Aiko', 'b') + CB_P.map(function (v) { return cell(CB_CW[1], fv(v), 'ctr m'); }).join('') + cell(CB_CW[2], '', 'r'),
        { w: 410, h: 32, cls: 'trecsys-c-row purple hidden' }) +
      I('trecsys-c-f-ai', 446, 34, '<div class="hd">Aiko の評価</div><div class="row">' +
        CB_RATED.map(function (r) { return chip('', IT[r[0]] + ' ★' + r[1], r[1] === 5 ? 'purple' : 'gray'); }).join('') + '</div>', { w: 334, cls: 'card purple hidden' }) +
      I('trecsys-c-f-cos', 446, 116, '<div class="hd">コサイン類似度</div><div class="trecsys-c-cosw">' +
        '<div class="trecsys-c-ang"><i class="trecsys-c-vec purple"></i><i class="trecsys-c-vec blue" id="trecsys-c-f-va"></i><b class="trecsys-c-vl" id="trecsys-c-f-vl"></b></div>' +
        '<div class="trecsys-c-ftx"><div>cos = a·b ÷ (|a| × |b|)</div>' +
        '<div>a·b = <b>' + CB_DOTX + '</b></div><div>|a| = ' + f2(CB_NP) + ' · |b| = ' + f2(CB_NX) + '</div>' +
        '<div>' + IT[CB_EX] + ': <b>' + f2(CB_SC[CB_EX]) + '</b></div></div></div>', { w: 334, cls: 'card blue hidden' }) +
      I('trecsys-c-f-new', 446, 34, '<div class="hd">新商品： ' + CB_NEWNAME + '</div>' +
        '<div class="field"><i>タグ</i><b>[' + CB_NEW.join(', ') + ']</b></div>' +
        '<div class="field"><i>これまでの注文</i><b>0</b></div>' +
        '<div class="field"><i>人気度の順位</i><b>' + (IT.length + 1) + ' / ' + (IT.length + 1) + '</b></div>' +
        '<div class="field"><i>コンテンツのスコア</i><b>' + CB_NEWSC.toFixed(3) + '</b></div>', { w: 334, cls: 'card amber hidden' }) +
      I('trecsys-c-f-sh', 446, 264, '<div class="hd">Aiko の上位 3 件の棚</div>' +
        CB_TOP.map(function (i, r) { return '<div class="trecsys-c-kvr trecsys-c-shr"><i>' + (r + 1) + '. <b>' + IT[i] + '</b></i><b>' + CB_SC[i].toFixed(3) + '</b></div>'; }).join(''),
        { w: 334, cls: 'card green hidden' }) +
      noteBox('trecsys-c-f-n', 446, 116, 334) +
      moral('trecsys-c-f-moral', 398, '好きだったものに似たものを：新商品に強いが、驚きはない'),
    steps: [
      { line: [2, 3, 4, 5, 6, 7, 8, 9, 10], say: 'コンテンツベース・フィルタリングは<b>商品そのもの</b>を見ます。各商品にタグを付けます：tea（お茶）、sweet（甘い）、salty（しょっぱい）、sour（酸っぱい）、gift（贈答）。点はそのタグが当てはまる印です。', run: function (a) {
        paint(a, CB_ALL, cbTable);
        cbRowsPaint(a, {});
      }, wait: 3200 },
      { line: 3, say: 'つまり各商品は 0 と 1 の<b>ベクトル</b>です。matcha = [' + CB_F[0].join(', ') + ']：お茶で、人気の贈り物です。', run: function (a) {
        paint(a, CB_ALL, cbTable.concat(['trecsys-c-f-n']));
        cbRowsPaint(a, { vec: 0 });
        note(a, 'trecsys-c-f-n', 'blue', '<b>matcha</b> = [' + CB_F[0].join(', ') + '] · 順番： ' + CB_T.join(', '));
      }, wait: 3000 },
      { line: [11, 12], say: 'Aiko は 3 商品を評価しました。<b>星 5</b> を付けた matcha と yuzu が<b>好き</b>な商品です。', run: function (a) {
        paint(a, CB_ALL, cbTable.concat(['trecsys-c-f-ai']));
        cbRowsPaint(a, { liked: true });
      }, wait: 3000 },
      { line: [13, 14], say: '好きなベクトルをタグごとに平均すると、Aiko の<b>プロフィール</b>になります：[' + CB_P.map(fv).join(', ') + ']。好きな 2 商品はどちらも贈答品なので、<b>gift</b> が最も強いタグです。', run: function (a) {
        paint(a, CB_ALL, cbTable.concat(['trecsys-c-f-ai', 'trecsys-c-f-p']));
        cbRowsPaint(a, { liked: true });
      }, wait: 3400 },
      { line: [15, 16, 17, 18, 19], say: '<b>コサイン類似度</b>は向きを比べます：内積 ÷ 2 つの長さ。mochi なら ' + CB_DOTX + ' ÷ (' + f2(CB_NP) + ' × ' + f2(CB_NX) + ') = <b>' + f2(CB_SC[CB_EX]) + '</b>、角度は ' + CB_ANG(CB_SC[CB_EX]) + '° です。1 = 同じ向き、0 = 共通点なし。', run: function (a) {
        paint(a, CB_ALL, cbTable.concat(['trecsys-c-f-ai', 'trecsys-c-f-p', 'trecsys-c-f-cos']));
        cbRowsPaint(a, { liked: true });
        cbAngle(a, CB_SC[CB_EX], IT[CB_EX]);
      }, wait: 3800 },
      { line: [20, 21], say: 'Aiko が<b>まだ評価していない</b>商品も同じ方法でスコアを付けます。評価済みの商品は、もう知っているので飛ばします。', run: function (a) {
        paint(a, CB_ALL, cbTable.concat(['trecsys-c-f-ai', 'trecsys-c-f-p', 'trecsys-c-f-cos']));
        cbRowsPaint(a, { scores: true });
        cbAngle(a, CB_SC[CB_EX], IT[CB_EX]);
      }, wait: 3200 },
      { line: [22, 23], say: '順位を付けて上位 3 件を残します：<b>' + CB_TOP.map(function (i) { return IT[i]; }).join(', ') + '</b>。3 つとも、彼女が気に入った商品と同じ贈答品です。', run: function (a) {
        paint(a, CB_ALL, cbTable.concat(['trecsys-c-f-ai', 'trecsys-c-f-p', 'trecsys-c-f-cos', 'trecsys-c-f-sh']));
        cbRowsPaint(a, { scores: true, top: true });
        cbAngle(a, CB_SC[CB_EX], IT[CB_EX]);
      }, wait: 3200 },
      { line: [24, 25], say: '<b>強み</b>：新しいお茶 ' + CB_NEWNAME + 'が<b>注文ゼロ</b>で入荷。人気度では最下位ですが、タグだけでもう <b>' + CB_NEWSC.toFixed(3) + '</b> のスコア。そのまま Aiko の棚に入ります。他のユーザーは不要です。', run: function (a) {
        paint(a, CB_ALL, cbTable.concat(['trecsys-c-f-p', 'trecsys-c-f-new', 'trecsys-c-f-sh']));
        cbRowsPaint(a, { scores: true, top: true });
      }, wait: 3800 },
      { line: 26, say: '<b>限界</b>：miso と soba のスコアは <b>0</b>。Aiko はしょっぱい商品を好きになったことがないので、<b>決して</b>見せてもらえません。棚は過去の繰り返しになります — <b>フィルターバブル</b>です。', run: function (a) {
        paint(a, CB_ALL, cbTable.concat(['trecsys-c-f-ai', 'trecsys-c-f-p', 'trecsys-c-f-sh', 'trecsys-c-f-n']));
        cbRowsPaint(a, { scores: true, zero: true });
        note(a, 'trecsys-c-f-n', 'red', 'miso と soba は<b>タグも同じ</b>なので、モデルは区別できません。タグでは味や品質がわかりません。');
      }, wait: 3800 },
      { line: [13, 22], say: 'コンテンツベース・フィルタリング：商品タグ → ユーザープロフィール → コサイン → 順位付け。新商品や新しいお店に使い、バブルから抜けるには他の手法と組み合わせます。', run: function (a) {
        paint(a, CB_ALL, cbTable.concat(['trecsys-c-f-ai', 'trecsys-c-f-p', 'trecsys-c-f-sh', 'trecsys-c-f-moral']));
        cbRowsPaint(a, { scores: true, top: true });
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rs-what': {
      facts: [
        ['レコメンダー', 'あるユーザーに対して商品にスコアを付け、順位付けし、上位の数件を見せるシステム。「この人が次に見るべきものは？」に答えます'],
        ['シグナル', '関心の証拠：閲覧、クリック、カート追加、注文、再生、評価。強い行動ほど大きな重みを付けるのが普通です'],
        ['スコア → 順位 → 上位 k', '単純でも深層学習でも、どのレコメンダーも最後は同じ：候補ごとの数値、並べ替え、k 件で打ち切り'],
        ['候補', '大規模なシステムは、まず数百万件から数百件の候補を選び、それだけにスコアを付けます。全部にスコアを付けると遅すぎるからです'],
        ['棚', 'リストを表示するページ上の場所：「こちらもおすすめ」「次の動画」、ホームページの 1 行など。棚ごとに別のモデルを使えます']
      ],
      pitfalls: [
        'すべてのシグナルを同じに数えること。カート追加はうっかりの閲覧よりはるかに多くを語ります。',
        '除外せずに、ユーザーが買ったばかりの商品（2 台目の炊飯器）をおすすめすること。',
        '棚でのクリックや購入を測らず、賢そうに聞こえるかどうかでレコメンダーを評価すること。',
        '棚の大きさを忘れること。見られるのは上位の数枠だけなので、上の方の順番が最も重要です。'
      ],
      uses: [
        'オンラインショップ：「この商品を買った人はこんな商品も」、個人向けホームページ、メールのおすすめ。',
        '動画・音楽アプリ：次の動画、自動再生、デイリーミックス。',
        'ニュース・求人サイト：読者ごとに記事や求人の順位を付ける。'
      ],
      interview: [
        { q: 'レコメンダーシステムの役割を、技術者ではないマネージャーに説明してください。', a: '顧客一人ひとりの行動（閲覧、クリック、購入）を全商品のスコアに変え、そのスコアで商品を並べて上位の数件を見せます。目的は、見て回れないほど大きなカタログの中から、欲しいものを見つける手助けをすることです。' },
        { q: 'なぜシグナルごとに重みを変えるのですか？', a: '意図の強さが違うからです。購入やカート追加は強い証拠ですが、閲覧はうっかりかもしれません。重みは混ざったシグナルをひとつのスコアにまとめます。良い重みは、次の購入をどれだけ予測できるかをテストして調整します。' },
        { q: '大規模なシステムでは、なぜ順位付けの前に候補選びの段階があるのですか？', a: 'リクエストごとに数百万件を高価なモデルで採点すると遅すぎます。安い最初の段階で有望な候補を数百件に絞り、より良いモデルはそれだけを順位付けします。' }
      ]
    },

    'rs-matrix': {
      facts: [
        ['ユーザー×アイテム行列', '行 = ユーザー、列 = 商品、セル = その関わり（評価、クリック、購入）。ほとんどのレコメンダーはここから学びます'],
        ['スパース性', '1 − 埋まったセル ÷ 全セル。実際のお店では 99% 以上が空白なのが普通です'],
        ['明示的 vs 暗黙的', '明示的 = ユーザーが教えてくれる（星、いいね）。暗黙的 = 行動から観察する（閲覧、注文、視聴時間）。暗黙的データの方がはるかに多いです'],
        ['空白 ≠ ゼロ', '欠けたセルは「不明」の意味。0 で埋めると、ユーザーがその商品を嫌いだとモデルに教えてしまいます'],
        ['ロングテール', '少数のヘッド商品が関わりの大半を集め、ほとんどの商品はわずか。テール商品はおすすめしにくいが、ユーザーが自力では見つけられないものであることが多い']
      ],
      pitfalls: [
        '行列を密な表で保存すること：90 万個の値のために 6 億セル。埋まったセルだけを保存します（dict や疎行列形式）。',
        '平均の計算やモデルの学習で、空白を星ゼロとして扱うこと。',
        '異なる評価の尺度（星 1–5 と高評価ボタン）を変換せずにひとつの行列に混ぜること。',
        'ヘッドだけを見ること。人気商品で正確なモデルでも、テールには役に立たないことがあります。'
      ],
      uses: [
        '手法を選ぶ前にデータの疎さを測る。とても疎なデータでは、人気度やコンテンツの特徴が有利です。',
        'タグ、写真、配置の改善が必要なテール商品を見つける。',
        '協調フィルタリングや行列分解（中級レベル）の入力を作る。'
      ],
      interview: [
        { q: 'ユーザー×アイテム行列が疎であるとはどういう意味で、なぜ重要なのですか？', a: '各ユーザーはカタログのごく一部としか関わらないので、ほぼすべてのセルが不明です。手法はごくわずかな既知のセルから学ぶ必要があり、空白を否定的な評価として扱ってはならず、メモリに収めるには疎な保存形式が必要です。' },
        { q: '明示的フィードバックと暗黙的フィードバック、どちらを使いますか？', a: 'たいていは両方です。明示的な評価ははっきりしていますが少なく、評価好きな人に偏ります。閲覧や注文のような暗黙的シグナルは多いですがノイズがあります。閲覧が必ずしも関心とは限らず、クリックがないことが必ずしも嫌いとは限りません。' },
        { q: 'ロングテールとは何で、なぜお店が気にすべきなのですか？', a: 'ほとんどの商品は関わりがごくわずかです。データが薄いのでおすすめしにくいのですが、合わせると売上の大きな割合になりえます。テールの良いおすすめは、ユーザーが自力では見つけられないものとの出会いを助けます。' }
      ]
    },

    'rs-popularity': {
      facts: [
        ['人気度ベースライン', '直近の期間の関わりの回数（注文、再生、クリック）で商品を順位付けし、全員に上位 N 件を見せる'],
        ['既見の除外', 'ユーザーがすでに買った・見た商品を取り除く。どのレコメンダーでも、単独で最大の改善になることが多い'],
        ['集計期間', '直近 7–30 日で数えるか古いイベントを減衰させ、歴代ヒットではなく流行を追うリストにする'],
        ['的中率 @k', '隠しておいた次の商品が上位 k 件に入ったユーザーの割合。シンプルで説明しやすい'],
        ['ベースライン', '単純な手法があなたのテストで出すスコア。新しいモデルは、この数字を明確に超えて初めてコストに見合います']
      ],
      pitfalls: [
        'ベースラインを飛ばし、実は「注文数順」より悪い凝ったモデルを喜ぶこと。',
        '歴代の合計で数え、去年の冬物が夏になってもトップに残ること。',
        '各ユーザーの次の行動ではなく、ランダムに選んだ過去のイベントで評価し、未来の情報を学習に漏らすこと。',
        'いつまでも人気商品だけを見せること。ヘッドはさらに露出と注文を得て、テールは飢えていきます（人気度のフィードバックループ）。'
      ],
      uses: [
        'ログインしていない訪問者や新規訪問者（コールドスタートのユーザー）向けのホームページ。',
        'メインのモデルが失敗したり、出すものがないときの代替。',
        '「いま話題」や「このカテゴリーの売れ筋」の棚。'
      ],
      interview: [
        { q: 'なぜレコメンダーのプロジェクトを人気度ベースラインから始めるのですか？', a: '安く、すぐ作れ、新規ユーザーにも使え、超えるのが難しいことが多いからです。自分たちのテストでの数字が得られ、後のどのモデルもそれを超える必要があります。それがなければ、複雑さが報われているかどうか判断できません。' },
        { q: 'レコメンダーをオフラインでどう評価しますか？', a: '時間で分けます：各ユーザーの最新の関わりを隠し、残りで学習し、上位 k 件をおすすめし、隠した商品がいくつ現れるかを測ります（的中率、再現率、NDCG）。まったく同じ分割で、人気度やランダムと比べます。' },
        { q: '人気度ベースのおすすめの弱点は何ですか？', a: '全員に同じリストなので個人の好みを無視し、さらに自己強化します。人気商品は露出が増えてさらに人気になり、ロングテールは決して表示されません。' }
      ]
    },

    'rs-content': {
      facts: [
        ['商品の特徴', 'タグ、カテゴリー、ブランド、価格帯、テキストや画像の埋め込みなど、商品そのものを表すもの'],
        ['ユーザープロフィール', 'ユーザーが気に入った商品の特徴のまとめ。多くはそのベクトルの（重み付き）平均'],
        ['コサイン類似度', '<code>a·b ÷ (|a| × |b|)</code>：1 = 同じ向き、0 = 共通点なし。ベクトルの長さを無視するので、人気度やタグの数の影響が小さくなります'],
        ['商品のコールドスタート', '新商品には関わりがありませんが特徴はあるので、コンテンツベースなら初日からおすすめできます'],
        ['フィルターバブル', '過去に好きだったものに似たものだけをおすすめし、ユーザーが新しいものに出会えないこと（過剰特化）']
      ],
      pitfalls: [
        'タグの質が悪いこと。タグ付けがばらばらなら類似度は無意味です。特徴の質がすべてを決めます。',
        'よくあるひとつのタグ（「gift」など）がすべてのリストを支配すること。タグに重みを付け、例えばとても一般的なタグを軽くします（TF-IDF の考え方）。',
        '買ったばかりの商品とほぼ同じものをおすすめすること（緑茶が 5 つ並ぶなど）。',
        '新規ユーザーを忘れること。気に入った商品がなければプロフィールもないので、コンテンツベースだけでは助けられません。'
      ],
      uses: [
        '商品ページや記事ページの「似たものをもっと」の棚。',
        'まだ誰も買っていない新着商品のおすすめ。',
        'ユーザーが少なすぎて協調型の手法が使えない、小さなお店や新商品。'
      ],
      interview: [
        { q: 'コンテンツベース・フィルタリングが解決し、人気度では解決できない問題は何ですか？', a: '個人向けであることです。各ユーザーは自分が好きだったものに似た商品を受け取ります。また新商品も扱えます。必要なのは商品の特徴だけで、他のユーザーの関わりは要らないからです。' },
        { q: 'なぜ単純な内積ではなくコサイン類似度を使うのですか？', a: '内積は商品のタグの数とともに大きくなるので、タグの多い商品がどこでも勝ってしまいます。コサインは長さで割って向きだけを比べるので、タグの組み合わせがどれだけ似ているかを測れます。' },
        { q: '過剰特化とは何で、どう減らしますか？', a: 'モデルが過去に好きだったものに似た商品しか見せないので、ユーザーが新しい種類の商品に出会えないことです。人気度や協調型のおすすめを混ぜ、少し探索を加え、多様性のために並べ直して、ひとつの棚が同じ種類ばかりにならないようにします。' }
      ]
    }
  });
})();
