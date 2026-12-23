/* Multimodal AI track — real-world case lessons: receipt & invoice extraction, search by photo,
 * evaluating a multimodal feature.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (with a check that throws if it
 * drifts), and every step sets its end state explicitly, so fast-forward (a.instant) lands on the
 * same picture as live playback. Logic never reads display text: rows carry indexes or short keys.
 * CSS: realworld.css (every class and id prefixed mma-b-); shared bars/rows come from advanced.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var f2 = function (v) { return v.toFixed(2); };
  var d2 = function (v) { return v.toFixed(2).replace(/^0\./, '.'); };
  var pc0 = function (v) { return Math.round(v * 100) + '%'; };
  var pc1 = function (v) { var s = (v * 100).toFixed(1); return (/\.0$/.test(s) ? s.slice(0, -2) : s) + '%'; };
  var yen = function (v) { return '¥' + v.toLocaleString('en-US'); };
  var dot = function (a, b) { return sum(a.map(function (v, i) { return v * b[i]; })); };
  var cos = function (a, b) { return dot(a, b) / Math.sqrt(dot(a, a) * dot(b, b)); };

  var S = [];

  /* ======================= 1. Case: receipt & invoice extraction ======================= */
  var RC = 'mma-b-rc-';
  /* OCR words: text, x, y (receipt pixels); k = 'n' name side, 'p' price side, 'h' header */
  var RC_W = [
    ['KISSA MORI', 62, 14], ['2026-11-14 10:42', 52, 34],
    ['Coffee beans', 12, 66], ['*', 112, 66], ['1,200', 186, 66],
    ['Sandwich', 12, 88], ['*', 112, 88], ['480', 186, 88],
    ['(egg)', 24, 106],
    ['ノート', 12, 130], ['300', 186, 130],
    ['Pen', 12, 152], ['150', 186, 152],
    ['8% tax', 12, 186], ['134', 186, 186],
    ['10% tax', 12, 206], ['45', 186, 206],
    ['TOTAL', 12, 236], ['2,309', 186, 236]
  ];
  var RC_SPLIT = 150, RC_TOL = 8;
  var rcNum = function (t) { return parseInt(t.replace(/,/g, ''), 10); };
  /* rows by y, exactly as the Python code does */
  var RC_ROWS = (function () {
    var out = [], last = -99;
    range(RC_W.length).sort(function (i, j) { return RC_W[i][2] - RC_W[j][2]; }).forEach(function (i) {
      if (RC_W[i][2] - last > RC_TOL) out.push([]);
      out[out.length - 1].push(i); last = RC_W[i][2];
    });
    return out;
  })();
  /* items from rows 2 .. n-3: name words left of the split, a price right of it; a row with no price extends the name above */
  var RC_IT = [];
  RC_ROWS.slice(2, RC_ROWS.length - 3).forEach(function (r, k) {
    var L = r.filter(function (i) { return RC_W[i][1] < RC_SPLIT; });
    var R = r.filter(function (i) { return RC_W[i][1] >= RC_SPLIT; });
    if (R.length) RC_IT.push({ w: L, p: rcNum(RC_W[R[0]][0]), food: L.some(function (i) { return RC_W[i][0] === '*'; }), row: k + 2 });
    else if (RC_IT.length) RC_IT[RC_IT.length - 1].w = RC_IT[RC_IT.length - 1].w.concat(L);
  });
  var RC_FOOD = sum(RC_IT.filter(function (x) { return x.food; }).map(function (x) { return x.p; }));
  var RC_REST = sum(RC_IT.map(function (x) { return x.p; })) - RC_FOOD;
  var RC_T8 = Math.floor(RC_FOOD * 0.08), RC_T10 = Math.floor(RC_REST * 0.10);
  var RC_TOTAL = RC_FOOD + RC_REST + RC_T8 + RC_T10;
  /* v1 = flat text: all name lines in order, all prices in order, zipped */
  var RC_NAMES = [[2, 3], [5, 6], [8], [9], [11]];          /* word indexes per name line */
  var RC_PRICES = [4, 7, 10, 12];
  var RC_GOOD = [[1200], [480], [null], [300], [150]];      /* what each v1 name line should own (null = not an item) */
  /* field accuracy on 20 labelled receipts: [v1 correct, v2 correct] */
  var RC_EV = [['店名', 19, 19], ['日付', 18, 18], ['税の行', 16, 18], ['合計', 18, 19], ['明細行', 9, 17]];
  var RC_N = 20;
  if (RC_ROWS.length !== 10 || RC_IT.length !== 4 || RC_FOOD !== 1680 || RC_REST !== 450 || RC_T8 !== 134 || RC_T10 !== 45 ||
    RC_TOTAL !== rcNum(RC_W[18][0]) || RC_T8 !== rcNum(RC_W[14][0]) || RC_T10 !== rcNum(RC_W[16][0]) ||
    RC_IT[1].w.join() !== '5,6,8' || RC_GOOD[2][0] !== null) throw new Error('mm-receipts: data');

  var RC_X = 24, RC_Y = 44;                       /* receipt origin on stage */
  var rcWord = function (i) {
    var w = RC_W[i], right = w[1] >= RC_SPLIT;
    return '<span class="mma-b-w' + (right ? ' mma-b-wr' : '') + '" id="' + RC + 'w' + i + '" style="top:' + w[2] + 'px;' +
      (right ? 'right:14px' : 'left:' + w[1] + 'px') + '">' + w[0] + '</span>';
  };
  var rcBands = ids(RC + 'band', RC_ROWS.length);
  var rcName = function (it) { return it.w.map(function (i) { return RC_W[i][0]; }).join(' '); };
  /* v1 rows: name line k gets price k (if any) */
  var RC_V1 = RC_NAMES.map(function (ws, k) {
    var p = k < RC_PRICES.length ? rcNum(RC_W[RC_PRICES[k]][0]) : null;
    return { n: ws.map(function (i) { return RC_W[i][0]; }).join(' '), p: p, ok: p === RC_GOOD[k][0] };
  });
  var RC_V1BAD = RC_V1.filter(function (r) { return !r.ok; }).length;
  if (RC_V1BAD !== 3) throw new Error('mm-receipts: v1');
  var rcTable = function (rows, pre) {
    return rows.map(function (r, k) {
      return '<div class="mma-b-li" id="' + RC + pre + k + '"><span>' + r.n + '</span><b>' + (r.p === null ? '—' : yen(r.p)) + '</b></div>';
    }).join('');
  };

  S.push({
    level: 'pro', id: 'mm-receipts', title: 'ケース：レシートと請求書の抽出', pillar: 'ケーススタディ', file: 'receipts.py',
    tag: 'Kumo Expenses は、レシートの写真を明細行に変換します。コツは<b>レイアウト</b>です：位置で単語を行にまとめ、合計をチェックし、ラベル付きレシートで<b>フィールドごと</b>にスコアを付けます。',
    code: [
      'Y = lambda w: w[2]    # w = (text, x, y)',
      'def rows(words, tol=8):',
      '    out, last = [], -99',
      '    for w in sorted(words, key=Y):',
      '        if Y(w) - last > tol:',
      '            out.append([])    # new row',
      '        out[-1].append(w)',
      '        last = Y(w)',
      '    return out',
      'def items(rws):',
      '    got = []',
      '    for r in rws:',
      '        L = [t for t, x, _ in r if x < 150]',
      '        R = [t for t, x, _ in r if x >= 150]',
      '        if R:',
      '            p = int(R[0].replace(",", ""))',
      '            got.append([" ".join(L), p])',
      '        elif got:             # wrapped name',
      '            got[-1][0] += " " + " ".join(L)',
      '    return got',
      'its = items(rows(ocr(img))[2:-3])',
      'food = sum(p for n, p in its if "*" in n)',
      'rest = sum(p for n, p in its) - food',
      't8, t10 = int(food * .08), int(rest * .10)',
      'print(food + rest + t8 + t10)   # 2309'
    ].join('\n'),
    html: svg() +
      I(RC + 'case', RC_X, 14, 'receipt.jpg · ラベル付き ' + RC_N + ' 枚のうちの 1 枚', { cls: 'label hidden' }) +
      rcBands.map(function (id, r) {
        var y = RC_W[RC_ROWS[r][0]][2];
        return I(id, RC_X + 4, RC_Y + y - 3, '<i>' + r + '</i>', { w: 242, h: 21, cls: 'mma-b-band ' + (r % 2 ? 'blue' : 'purple') + ' hidden' });
      }).join('') +
      I(RC + 'rcpt', RC_X, RC_Y, range(RC_W.length).map(rcWord).join('') +
        '<span class="mma-b-rule" style="top:58px"></span><span class="mma-b-rule" style="top:176px"></span><span class="mma-b-rule" style="top:228px"></span>' +
        '<span class="mma-b-foot">* 軽減税率 8%</span>',
        { w: 250, h: 290, cls: 'mma-b-rcpt hidden' }) +
      I(RC + 'v1', 300, 40, '<div class="hd">v1 · テキストを平坦化して zip</div>' + rcTable(RC_V1, 'a'), { w: 228, h: 186, cls: 'card red hidden' }) +
      I(RC + 'v2', 552, 40, '<div class="hd">v2 · 位置で行を作る</div>' +
        rcTable(RC_IT.map(function (it) { return { n: rcName(it), p: it.p }; }), 'b'), { w: 228, h: 186, cls: 'card green hidden' }) +
      I(RC + 'tax', 300, 240,
        '<div class="hd">税率ごとの税額</div>' +
        '<div class="mma-b-eq">8%  × ' + yen(RC_FOOD) + ' → <b>' + yen(RC_T8) + '</b></div>' +
        '<div class="mma-b-eq">10% × ' + yen(RC_REST) + '   → <b>' + yen(RC_T10) + '</b></div>' +
        '<div class="mma-b-sm">印字どおり切り捨て</div>', { w: 228, h: 110, cls: 'card amber hidden' }) +
      I(RC + 'sum', 552, 240,
        '<div class="hd">合計チェック</div>' +
        '<div class="mma-b-eq">' + yen(RC_FOOD) + ' + ' + yen(RC_REST) + '</div>' +
        '<div class="mma-b-eq">+ ' + yen(RC_T8) + ' + ' + yen(RC_T10) + ' = <b>' + yen(RC_TOTAL) + '</b></div>' +
        '<div class="mma-b-sm" id="' + RC + 'sumn">TOTAL と一致 ✓</div>', { w: 228, h: 110, cls: 'card green hidden' }) +
      I(RC + 'ev', 300, 40,
        '<div class="hd">フィールド別の正解率 · ' + RC_N + ' 枚のラベル付きレシート</div>' +
        '<div class="mma-b-ev"><em></em><em>v1</em><em>v2</em>' +
        RC_EV.map(function (f, k) {
          return '<i>' + f[0] + '</i>' +
            '<span class="mma-b-evc"><span class="mma-b-bar"><i id="' + RC + 'e' + k + 'a" style="width:0"></i></span><b id="' + RC + 'e' + k + 'av">–</b></span>' +
            '<span class="mma-b-evc"><span class="mma-b-bar"><i id="' + RC + 'e' + k + 'b" style="width:0"></i></span><b id="' + RC + 'e' + k + 'bv">–</b></span>';
        }).join('') + '</div>',
        { w: 480, h: 178, cls: 'card blue hidden' }) +
      I(RC + 'evn', 300, 232, 'このレシートでは、どちらのバージョンも合計チェックに通ります。合計では<b>どの名前がどの価格を持つか</b>はわかりません。わかるのはラベル付きのフィールドだけです。',
        { w: 480, cls: 'mma-b-note amber hidden' }) +
      moral(RC + 'moral', 398, 'レイアウトはデータ：まず行、次に合計、そしてフィールドごとのスコア'),
    steps: [
      { line: 20, say: '<b>Kumo Expenses</b>（架空のアプリ）はレシートの写真を読み取ります。このカフェのレシートには 2 つの税率があり、<b>*</b> は軽減税率 8% の食品を示します。', run: function (a) {
        a.show([RC + 'case', RC + 'rcpt']);
      }, wait: 3000 },
      { line: 0, say: 'OCR は<b>位置付きの単語</b>を返します：テキスト、x、y。プレーンテキストに書き出すと、この位置が捨てられてしまいます。', run: function (a) {
        a.add(RC + 'rcpt', 'mma-b-ocr');
      }, wait: 2600 },
      { line: 20, say: '<b>v1</b> はテキストをつなげます：すべての名前を順に、すべての価格を順に並べ、zip で組み合わせます。折り返された「(egg)」の行が、それ以降の価格をすべてずらし、<b>' + RC_V1BAD + ' 行が誤り</b>になります。', run: function (a) {
        a.show(RC + 'v1');
        RC_V1.forEach(function (r, k) { tone(a, RC + 'a' + k, r.ok ? 'green' : 'red'); });
      }, wait: 3400 },
      { line: [1, 2, 3, 4, 5, 6, 7, 8], say: '<b>v2</b> は単語を y で並べ替え、間隔が 8 px を超えたら新しい<b>行</b>を始めます。これで ' + RC_ROWS.length + ' 行です。', run: function (a) {
        a.show(rcBands);
      }, wait: 3000 },
      { line: [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19], say: '各明細行では、x = 150 より左の単語が名前、右側が価格です。価格のない行「(egg)」は、<b>上の名前につながります</b>。', run: function (a) {
        a.show(RC + 'v2');
        tone(a, ids(RC + 'b', RC_IT.length), 'green');
        a.add(RC + 'band4', 'mma-b-hot');
      }, wait: 3400 },
      { line: [21, 22, 23], say: '税率ごとに分けます：食品 ' + yen(RC_FOOD) + ' × 8% = <b>' + yen(RC_T8) + '</b>、その他 ' + yen(RC_REST) + ' × 10% = <b>' + yen(RC_T10) + '</b>。印字と同じです。', run: function (a) {
        a.rm(RC + 'band4', 'mma-b-hot');
        a.show(RC + 'tax');
      }, wait: 3200 },
      { line: 24, say: '合計チェック： ' + yen(RC_FOOD) + ' + ' + yen(RC_REST) + ' + ' + yen(RC_T8) + ' + ' + yen(RC_T10) + ' = <b>' + yen(RC_TOTAL) + '</b> で、印字された合計と一致します。一致しなければ、そのレシートは人に回されます。', run: function (a) {
        a.show(RC + 'sum');
      }, wait: 3200 },
      { line: [20, 24], say: '次に、<b>すべてのフィールド</b>を、人がラベル付けした ' + RC_N + ' 枚のレシートで採点します。明細行は <b>' + pc0(RC_EV[4][1] / RC_N) + '</b> から <b>' + pc0(RC_EV[4][2] / RC_N) + '</b> に跳ね上がりますが、合計はほとんど変わりません。', run: function (a) {
        a.hide([RC + 'v1', RC + 'v2', RC + 'tax', RC + 'sum']);
        a.show([RC + 'ev', RC + 'evn']);
        RC_EV.forEach(function (f, k) {
          a.css(RC + 'e' + k + 'a', 'width', pc0(f[1] / RC_N)); a.set(RC + 'e' + k + 'av', pc0(f[1] / RC_N));
          a.css(RC + 'e' + k + 'b', 'width', pc0(f[2] / RC_N)); a.set(RC + 'e' + k + 'bv', pc0(f[2] / RC_N));
        });
      }, wait: 3800 },
      { line: [1, 9], say: 'レイアウトを読み、算術をチェックし、フィールドごとに測定します。全体のスコアでは、明細行の問題が隠れてしまいます。', run: function (a) {
        a.show(RC + 'moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Case: search by photo ======================= */
  var PS = 'mma-b-ps-';
  var PS_C = [
    { pid: 'P1', n: 'oak chair', v: 'front', e: [0.9, 0.8, 0.3] },
    { pid: 'P1', n: 'oak chair', v: 'side', e: [0.8, 0.7, 0.5] },
    { pid: 'P2', n: 'black chair', v: 'front', e: [0.9, 0.1, 0.4] },
    { pid: 'P3', n: 'oak stool', v: 'front', e: [0.6, 0.8, 0.0] },
    { pid: 'P4', n: 'oak table', v: 'front', e: [0.2, 0.9, 0.6] },
    { pid: 'P4', n: 'oak table', v: 'top', e: [0.3, 0.8, 0.7] },
    { pid: 'P5', n: 'grey sofa', v: 'front', e: [0.3, 0.1, 0.95] },
    { pid: 'P6', n: 'desk lamp', v: 'front', e: [0.1, 0.2, 0.3] }
  ];
  var PS_Q = [0.95, 0.6, 0.25];
  var PS_S = PS_C.map(function (c) { return cos(c.e, PS_Q); });
  var PS_ORD = range(PS_C.length).sort(function (i, j) { return PS_S[j] - PS_S[i]; });
  var dedupe = function (order) {
    var seen = {}, out = [];
    order.forEach(function (i) { var p = PS_C[i].pid; if (!seen[p]) { seen[p] = 1; out.push(p); } });
    return out;
  };
  /* five labelled shopper photos: top-5 catalogue photos returned (Q0 is the one computed above) */
  var PS_T = [
    { n: 'カフェのオーク材の椅子', gold: 'P1', got: PS_ORD.slice(0, 5) },
    { n: 'テーブル、スマホ写真', gold: 'P4', got: [3, 0, 1, 4, 5] },
    { n: 'ソファ、リビング', gold: 'P5', got: [6, 5, 4, 2, 7] },
    { n: '黒い椅子、ぼやけ', gold: 'P2', got: [0, 1, 3, 2, 7] },
    { n: 'ランプ、夜', gold: 'P6', got: [6, 2, 5, 3, 4] }
  ];
  var hitAt = function (list, gold, k) { return list.slice(0, k).indexOf(gold) !== -1 ? 1 : 0; };
  var PS_R = PS_T.map(function (t) {
    var raw = t.got.map(function (i) { return PS_C[i].pid; }), dd = dedupe(t.got);
    return { b1: hitAt(raw, t.gold, 1), b3: hitAt(raw, t.gold, 3), a1: hitAt(dd, t.gold, 1), a3: hitAt(dd, t.gold, 3) };
  });
  var PS_M = ['b1', 'b3', 'a1', 'a3'].map(function (k) { return sum(PS_R.map(function (r) { return r[k]; })) / PS_T.length; });
  if (PS_ORD.join() !== '0,1,3,2,5,4,7,6' || PS_S.map(f2).join() !== '0.99,0.97,0.89,0.91,0.69,0.74,0.51,0.67' ||
    dedupe(PS_ORD).slice(0, 3).join() !== 'P1,P3,P2' || PS_M.map(f2).join() !== '0.40,0.40,0.40,0.80' ||
    PS_R[4].a3 !== 0 || PS_R[1].b3 !== 0 || PS_R[1].a3 !== 1 || PS_R[3].a3 !== 1) throw new Error('mm-photo-search: data');

  var PS_TX = function (i) { return 20 + (i % 4) * 92; };
  var PS_TY = function (i) { return 40 + Math.floor(i / 4) * 112; };
  var psTiles = ids(PS + 't', PS_C.length);
  var PS_RY = function (r) { return 40 + r * 40; };
  var psRow = function (id, y, html) { return I(id, 420, y, html, { w: 360, h: 34, cls: 'mma-b-vrow gray hidden' }); };

  S.push({
    level: 'pro', id: 'mm-photo-search', title: 'ケース：写真で検索', pillar: 'ケーススタディ', file: 'photo_search.py',
    tag: 'Hanaya Home では、買い物客が椅子の写真を撮ってショップで探せます。カタログの写真をすべて一度だけ埋め込み、コサインで検索し、<b>商品ごとに 1 件</b>だけ残して、<b>recall@k</b> を測ります。',
    code: [
      'import numpy as np',
      'def unit(v):',
      '    return v / np.linalg.norm(v)',
      '',
      '# offline: one vector per catalogue photo',
      'V = np.array([unit(img_enc(p))',
      '              for p in photos])   # 8 x d',
      'PID = ["P1", "P1", "P2", "P3",',
      '       "P4", "P4", "P5", "P6"]',
      '',
      'def search(photo, k=3):',
      '    s = V @ unit(img_enc(photo))  # cos',
      '    seen, out = set(), []',
      '    for i in np.argsort(-s):     # best 1st',
      '        if PID[i] not in seen:   # 1/product',
      '            seen.add(PID[i])',
      '            out.append(PID[i])',
      '    return out[:k]',
      '',
      'def recall_at(k, tests):',
      '    hit = [gold in search(p, k)',
      '           for p, gold in tests]',
      '    return sum(hit) / len(hit)',
      '',
      'print(recall_at(3, TESTS))  # 0.8, was 0.4'
    ].join('\n'),
    html: svg() +
      I(PS + 'cl', 20, 14, 'カタログ · ' + PS_C.length + ' 枚の写真、6 商品', { cls: 'label hidden' }) +
      PS_C.map(function (c, i) {
        return I(PS + 't' + i, PS_TX(i), PS_TY(i),
          '<span class="mma-b-pid">' + c.pid + '</span><span class="mma-b-ic mma-b-ic' + i + '"></span>' +
          '<b>' + c.n + '</b><small>' + c.v + '</small><code id="' + PS + 't' + i + 'v"></code><em id="' + PS + 't' + i + 's"></em>',
          { w: 84, h: 104, cls: 'mma-b-tile gray hidden' });
      }).join('') +
      I(PS + 'q', 20, 276, '<span class="mma-b-ic mma-b-ic0 mma-b-qi"></span><span><b>買い物客の写真</b><small>カフェのオーク材の椅子、斜めから</small><code id="' + PS + 'qv"></code></span>',
        { w: 360, h: 66, cls: 'mma-b-qp amber hidden' }) +
      I(PS + 'rh', 420, 14, '上位 5 枚の写真', { cls: 'label hidden' }) +
      range(5).map(function (r) {
        var i = PS_ORD[r];
        return psRow(PS + 'r' + r, PS_RY(r), '<b class="mma-b-ix">' + (r + 1) + '</b><span class="mma-b-rn">' + PS_C[i].pid + ' · ' + PS_C[i].n + ' (' + PS_C[i].v + ')</span>' +
          '<span class="mma-b-bar"><i id="' + PS + 'r' + r + 'b"></i></span><b class="mma-b-sv">' + f2(PS_S[i]) + '</b>');
      }).join('') +
      I(PS + 'dd', 420, 246, '<div class="hd">商品ごとに 1 件 → 上位 3 件</div><div class="mma-b-res">' +
        dedupe(PS_ORD).slice(0, 3).map(function (p, r) {
          var i = PS_ORD.filter(function (j) { return PS_C[j].pid === p; })[0];
          return '<span><b>' + (r + 1) + '</b> ' + p + ' ' + PS_C[i].n + '</span>';
        }).join('') + '</div>', { w: 360, h: 100, cls: 'card green hidden' }) +
      I(PS + 'ev', 20, 40,
        '<div class="hd">ラベル付きの買い物客の写真 5 枚 · 上位 3 件での商品の順位</div>' +
        '<div class="mma-b-pt"><em></em><em>そのまま</em><em>商品ごとに 1 件</em>' +
        PS_T.map(function (t, k) {
          var raw = t.got.map(function (i) { return PS_C[i].pid; }), dd = dedupe(t.got);
          var rk = function (l) { var x = l.slice(0, 3).indexOf(t.gold); return x < 0 ? '✗' : '#' + (x + 1); };
          return '<i>' + t.n + ' → ' + t.gold + '</i><b id="' + PS + 'e' + k + 'a">' + rk(raw) + '</b><b id="' + PS + 'e' + k + 'b">' + rk(dd) + '</b>';
        }).join('') +
        '<i class="mma-b-tot">recall@1 / recall@3</i><b class="mma-b-tot">' + f2(PS_M[0]) + ' / ' + f2(PS_M[1]) + '</b><b class="mma-b-tot">' + f2(PS_M[2]) + ' / ' + f2(PS_M[3]) + '</b></div>',
        { w: 520, h: 250, cls: 'card blue hidden' }) +
      I(PS + 'nt', 560, 40,
        '<div class="hd">まだ見逃している</div><div class="mma-b-sm">ランプの<b>夜の写真</b>は、どちらの方法でも失敗します。対策：商品ごとに暗い写真やスマホ風の写真をインデックスに追加し、最高スコアが低いときは、買い物客にもっと明るくして撮るよう頼みます。</div>',
        { w: 220, h: 170, cls: 'card red hidden' }) +
      I(PS + 'sc', 560, 222,
        '<div class="hd">実際の規模では</div><div class="mma-b-sm">10 万枚以上の写真：<b>ANN インデックス</b>、写真ごとに一度だけ作るベクトル、検索の中で適用するフィルター（在庫あり、地域）。</div>',
        { w: 220, h: 120, cls: 'card purple hidden' }) +
      moral(PS + 'moral', 398, '写真を検索し、商品を返し、recall@k を測る'),
    steps: [
      { line: [4, 5, 6, 7, 8], say: '<b>Hanaya Home</b>（架空）は家具を販売しています。カタログには ' + PS_C.length + ' 枚の写真があり、商品は 6 つです。写真が 2 枚ある商品もあります。', run: function (a) {
        a.show([PS + 'cl'].concat(psTiles));
      }, wait: 2800 },
      { line: [1, 2, 5, 6], say: 'オフラインで、<b>画像エンコーダー</b>がすべての写真を一度だけ単位ベクトルに変換します。これがインデックスです。', run: function (a) {
        PS_C.forEach(function (c, i) { a.text(PS + 't' + i + 'v', '[' + c.e.map(d2).join(' ') + ']'); });
        tone(a, psTiles, 'blue');
      }, wait: 2600 },
      { line: [10, 11], say: '買い物客がカフェで椅子を撮影します。<b>同じエンコーダー</b>がそれを埋め込みます：[' + PS_Q.map(d2).join(' ') + '].', run: function (a) {
        a.show(PS + 'q'); a.text(PS + 'qv', '[' + PS_Q.map(d2).join(' ') + ']');
      }, wait: 2600 },
      { line: 11, say: 'すべての写真とのコサイン。最もよく一致するのは oak chair で <b>' + f2(PS_S[0]) + '</b>。暗い色のソファはわずか ' + f2(PS_S[6]) + '.', run: function (a) {
        PS_C.forEach(function (c, i) { a.set(PS + 't' + i + 's', f2(PS_S[i])); });
        a.show(PS + 'rh');
        range(5).forEach(function (r) { a.show(PS + 'r' + r); a.css(PS + 'r' + r + 'b', 'width', pc0(PS_S[PS_ORD[r]])); });
      }, wait: 3000 },
      { line: [13, 14, 15, 16, 17], say: 'しかし 1 行目と 2 行目は、<b>同じ椅子</b>を 2 方向から撮ったものです。商品ごとに最良の写真だけを残します：上位 3 件 = <b>' + dedupe(PS_ORD).slice(0, 3).join(', ') + '</b>.', run: function (a) {
        tone(a, [PS + 'r0', PS + 'r1'], 'amber');
        a.add(PS + 'r1', 'dim');
        a.show(PS + 'dd');
      }, wait: 3200 },
      { line: [19, 20, 21, 22, 24], say: '<b>ラベル付きの買い物客の写真 5 枚</b>で測定します。商品ごとに 1 件にすると、recall@3 は <b>' + f2(PS_M[1]) + '</b> から <b>' + f2(PS_M[3]) + '</b> に上がります。重複が枠を無駄にしていたのです。', run: function (a) {
        a.hide(psTiles.concat([PS + 'cl', PS + 'q', PS + 'rh', PS + 'dd'], ids(PS + 'r', 5)));
        a.show(PS + 'ev');
        PS_R.forEach(function (r, k) {
          tone(a, PS + 'e' + k + 'a', r.b3 ? 'green' : 'red');
          tone(a, PS + 'e' + k + 'b', r.a3 ? 'green' : 'red');
        });
      }, wait: 3600 },
      { line: 24, say: 'それでも 1 枚は、どちらの方法でも失敗します：<b>夜のランプ</b>です。これはしきい値ではなく、データで直すべきスライスです。', run: function (a) {
        a.show(PS + 'nt');
        a.add([PS + 'e4a', PS + 'e4b'], 'glow');
      }, wait: 3200 },
      { line: [4, 10], say: '実際の規模では、各写真を一度だけ埋め込み、<b>ANN インデックス</b>を検索し、「在庫あり」などのフィルターを検索の中で適用します。', run: function (a) {
        a.rm([PS + 'e4a', PS + 'e4b'], 'glow');
        a.show(PS + 'sc');
      }, wait: 3200 },
      { line: [13, 14], say: 'ユーザーが欲しいのは写真ではなく商品です：重複を除き、実際の買い物客の写真での recall@k でシステムを評価します。', run: function (a) {
        a.show(PS + 'moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Case: evaluating a multimodal feature ======================= */
  var EV = 'mma-b-ev-';
  var EV_SL = ['studio', 'phone', 'low light', 'text on image'];
  var EV_N = 10;                                   /* photos per slice */
  var EV_P = { v1: [9, 8, 6, 5], v2: [10, 10, 4, 9] };
  EV_P.rt = EV_P.v2.map(function (v, s) { return s === 2 ? EV_P.v1[s] : v; });   /* dark photos routed to v1 */
  var EV_FLOOR = 0.75, EV_DROP = 0.10;
  var evAvg = function (p) { return sum(p) / (p.length * EV_N); };
  var evWorse = function (nw, old) { return range(4).filter(function (s) { return (old[s] - nw[s]) / EV_N > EV_DROP + 1e-9; }); };
  var evGate = function (nw, old) { return evAvg(nw) >= EV_FLOOR && !evWorse(nw, old).length; };
  var EV_ALT = { len: 54, kind: 'mug' };           /* the example item: alt text length and product kind */
  if (pc1(evAvg(EV_P.v1)) !== '70%' || pc1(evAvg(EV_P.v2)) !== '82.5%' || pc1(evAvg(EV_P.rt)) !== '87.5%' ||
    evGate(EV_P.v2, EV_P.v1) || evWorse(EV_P.v2, EV_P.v1).join() !== '2' || !evGate(EV_P.rt, EV_P.v1) ||
    EV_ALT.len > 125) throw new Error('mm-eval: data');

  var EV_RY = function (s) { return 52 + s * 44; };
  var evDot = function (s, j) { return EV + 'd' + s + '-' + j; };
  var evDots = function (a, key) {
    range(4).forEach(function (s) {
      range(EV_N).forEach(function (j) { tone(a, evDot(s, j), j < EV_P[key][s] ? 'green' : 'red'); });
    });
  };
  var evCol = function (a, key, col) {
    range(4).forEach(function (s) { a.set(EV + 'c' + s + '-' + col, pc0(EV_P[key][s] / EV_N)); });
    a.set(EV + 'c4-' + col, pc1(evAvg(EV_P[key])));
  };
  var EV_KEYS = ['v1', 'v2', 'rt'];

  S.push({
    level: 'pro', id: 'mm-eval', title: 'ケース：マルチモーダル機能の評価', pillar: 'ケーススタディ', file: 'eval_alt_text.py',
    tag: '新しい代替テキストモデルは全体のスコアが高いのに、<b>暗い写真</b>では悪化しています。テストセットを画像の条件でスライスし、<b>すべてのスライス</b>でリリースをゲートします。',
    code: [
      'SLICES = ["studio", "phone",',
      '          "low_light", "text_on_img"]',
      'def passes(item, alt):        # 3 checks',
      '    return (item.kind in alt.lower()',
      '            and not invented(item, alt)',
      '            and len(alt) <= 125)',
      'def score(model):     # pass rate / slice',
      '    res = {s: [] for s in SLICES}',
      '    for it in EVAL:           # 40 photos',
      '        ok = passes(it, model(it.image))',
      '        res[it.slice].append(ok)',
      '    return {s: sum(v) / len(v)',
      '            for s, v in res.items()}',
      'def gate(new, old, floor=.75, drop=.10):',
      '    avg = sum(new.values()) / len(new)',
      '    worse = [s for s in new',
      '             if old[s] - new[s] > drop]',
      '    return avg >= floor and not worse',
      '',
      'v1, v2 = score(alt_v1), score(alt_v2)',
      'print(gate(v2, v1))   # False: low_light',
      'def routed(img):      # dark -> v1',
      '    if brightness(img) < 0.25:',
      '        return alt_v1(img)',
      '    return alt_v2(img)'
    ].join('\n'),
    html: svg() +
      I(EV + 'hd', 20, 16, '評価セット · 4 スライス × ' + EV_N + ' 枚の商品写真', { cls: 'label hidden' }) +
      I(EV + 'ver', 272, 12, '', { cls: 'chip gray hidden' }) +
      EV_SL.map(function (n, s) {
        return I(EV + 's' + s, 20, EV_RY(s), '<b>' + n + '</b>', { w: 100, h: 30, cls: 'mma-b-sl hidden' }) +
          range(EV_N).map(function (j) {
            return I(evDot(s, j), 124 + j * 27, EV_RY(s) + 4, '', { w: 22, h: 22, cls: 'mma-b-dot gray hidden' });
          }).join('');
      }).join('') +
      I(EV + 'tb', 430, 14,
        '<div class="mma-b-st"><em>スライス</em><em>v1</em><em>v2</em><em>ルーティング後</em>' +
        EV_SL.concat(['全体']).map(function (n, s) {
          return '<i id="' + EV + 'l' + s + '">' + n + '</i>' + EV_KEYS.map(function (k, c) {
            return '<b id="' + EV + 'c' + s + '-' + c + '">–</b>';
          }).join('');
        }).join('') + '</div>',
        { w: 350, h: 220, cls: 'card blue hidden' }) +
      I(EV + 'ex', 20, 240,
        '<div class="hd">1 項目 · 3 つのチェック</div>' +
        '<div class="mma-b-alt">“Red ceramic mug with a white handle on a wooden table.”</div>' +
        '<div class="mma-b-ck"><span>✓ 商品名を含む: ' + EV_ALT.kind + '</span><span>✓ でっち上げなし</span><span>✓ ' + EV_ALT.len + ' ≤ 125 文字</span></div>',
        { w: 390, h: 136, cls: 'card green hidden' }) +
      I(EV + 'gt', 430, 250, '<div class="hd" id="' + EV + 'gth"></div><div class="mma-b-sm" id="' + EV + 'gtt"></div>',
        { w: 350, h: 126, cls: 'card gray hidden' }) +
      I(EV + 'fl', 20, 240,
        '<div class="hd">低照度での失敗、v2</div>' +
        '<div class="mma-b-alt">“A <s>black</s> lamp…” — ランプは濃い青</div>' +
        '<div class="mma-b-alt">“…next to a <s>plant</s>” — 植物はない</div>' +
        '<div class="mma-b-sm">でっち上げた色と物体：ハルシネーションのチェックで捕まえられる</div>',
        { w: 390, h: 136, cls: 'card red hidden' }) +
      moral(EV + 'moral', 398, '平均はスライスを隠す：すべてのスライスでリリースをゲートする'),
    steps: [
      { line: [0, 1, 8], say: 'ShopCo は視覚言語モデルで、商品写真の<b>代替テキスト</b>を書いています。評価セットには 40 枚の写真があり、画像の条件で 4 つの<b>スライス</b>に分かれています。', run: function (a) {
        a.show([EV + 'hd'].concat(ids(EV + 's', 4)));
        range(4).forEach(function (s) { a.show(ids(EV + 'd' + s + '-', EV_N)); });
      }, wait: 3000 },
      { line: [2, 3, 4, 5], say: '各写真が合格するのは、代替テキストが<b>商品名を含み</b>、<b>何もでっち上げず</b>、<b>125 文字</b>以内に収まる場合だけです。', run: function (a) {
        a.show(EV + 'ex');
      }, wait: 3000 },
      { line: [6, 7, 8, 9, 10, 11, 12, 19], say: '現行モデル <b>v1</b> を実行します： ' + sum(EV_P.v1) + ' / 40 枚が合格 = <b>' + pc1(evAvg(EV_P.v1)) + '</b>.', run: function (a) {
        a.hide(EV + 'ex');
        a.show([EV + 'ver', EV + 'tb']); a.text(EV + 'ver', '表示中: v1'); tone(a, EV + 'ver', 'blue');
        evDots(a, 'v1'); evCol(a, 'v1', 0);
      }, wait: 3000 },
      { line: 19, say: '新しいモデル <b>v2</b>： ' + sum(EV_P.v2) + ' / 40 = <b>' + pc1(evAvg(EV_P.v2)) + '</b>。上昇幅は ' + Math.round((evAvg(EV_P.v2) - evAvg(EV_P.v1)) * 1000) / 10 + ' ポイント。リリースしますか？', run: function (a) {
        a.text(EV + 'ver', '表示中: v2'); tone(a, EV + 'ver', 'purple');
        evDots(a, 'v2'); evCol(a, 'v2', 1);
      }, wait: 3000 },
      { line: [11, 12], say: 'スライスごとに見てみます。画像内テキスト（text on image）は ' + pc0(EV_P.v2[3] / EV_N) + 'に跳ね上がりますが、<b>低照度（low light）は ' + pc0(EV_P.v1[2] / EV_N) + ' から ' + pc0(EV_P.v2[2] / EV_N) + '</b>.', run: function (a) {
        tone(a, [EV + 's2', EV + 'c2-1', EV + 'l2'], 'red'); a.add(EV + 's2', 'glow');
        tone(a, [EV + 'c3-1'], 'green');
      }, wait: 3200 },
      { line: [13, 14, 15, 16, 17, 20], say: '<b>ゲート</b>：全体 ≥ ' + pc0(EV_FLOOR) + ' <b>かつ</b>、どのスライスも低下が ' + Math.round(EV_DROP * 100) + ' ポイント以内。v2 は low light で不合格です。', run: function (a) {
        a.rm(EV + 's2', 'glow');
        a.show(EV + 'gt'); tone(a, EV + 'gt', 'red');
        a.text(EV + 'gth', 'ゲート v2 vs v1: 不合格');
        a.text(EV + 'gtt', '全体 ' + pc1(evAvg(EV_P.v2)) + ' ≥ ' + pc0(EV_FLOOR) + ' ✓<br>low light −' + Math.round((EV_P.v1[2] - EV_P.v2[2]) * 100 / EV_N) + ' ポイント ✗');
      }, wait: 3200 },
      { line: [2, 4], say: '失敗例を読みます。暗い写真で、v2 は<b>色や物体をでっち上げています</b>。前に見た、マルチモーダルのハルシネーションです。', run: function (a) {
        a.show(EV + 'fl');
      }, wait: 3200 },
      { line: [21, 22, 23, 24], say: '当面の対策：暗い写真（明るさ &lt; 0.25）を v1 に<b>ルーティング</b>します。ルーティング後のシステムのスコアは <b>' + pc1(evAvg(EV_P.rt)) + '</b> で、悪化したスライスはありません。ゲートを通過します。', run: function (a) {
        a.text(EV + 'ver', '表示中: ルーティング後'); tone(a, EV + 'ver', 'green');
        evDots(a, 'rt'); evCol(a, 'rt', 2);
        tone(a, [EV + 's2', EV + 'l2'], 'green');
        tone(a, EV + 'gt', 'green');
        a.text(EV + 'gth', 'ゲート ルーティング後 vs v1: 合格');
        a.text(EV + 'gtt', '全体 ' + pc1(evAvg(EV_P.rt)) + ' ✓<br>どのスライスも低下は ' + Math.round(EV_DROP * 100) + ' ポイント以内 ✓<br>次：低照度の学習データを増やす');
      }, wait: 3600 },
      { line: [13, 16, 17], say: '画像の見た目でテストセットをスライスし、平均が良くなっても、スライスの悪化を見逃さないようにします。', run: function (a) {
        a.show(EV + 'moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mm-receipts': {
      facts: [
        ['レイアウト', '単語の位置（ボックス）には意味がある：行が名前と価格を対応づけ、列がそれらを分ける'],
        ['行のグループ化', '単語を y で並べ替え、間隔が許容値を超えたら新しい行を始める'],
        ['折り返し行', '金額のない行は、たいてい上の品名の続き'],
        ['2 つの税率', '例：日本（2026 年時点）では、ほとんどの飲食料品が軽減税率 8%、標準税率が 10%。税率ごとにチェックする'],
        ['フィールド別の正解率', '店名、日付、合計、明細行を、ラベル付きレシートで個別に採点する'],
        ['関連項目', 'Applied AI コースの Document AI レッスンでは、信頼度のしきい値と人によるレビューを扱う。このケースはレイアウトについて']
      ],
      pitfalls: [
        'OCR の出力をプレーンテキストに平坦化し、名前と価格を zip で組み合わせること。',
        '合計チェックが通ったことを信用すること。品目の価格が入れ替わっていても、合計は正しくなりえます。',
        '弱い明細行を隠してしまう、1 つの全体正解率。',
        '金額に浮動小数点数を使うこと。計算の前に、整数の円（またはセント）に変換しましょう。'
      ],
      uses: [
        '経費精算アプリや、買掛金の受信箱。',
        '請求書と発注書の照合。',
        '表のあるあらゆるフォーム：納品書、銀行取引明細書、検査報告書。'
      ],
      interview: [
        { q: 'OCR のあとに LLM を使うか、画像に対して視覚言語モデルを使うか？', a: 'どちらも使えます。OCR + レイアウトのルールは安価で説明しやすく、VLM は画像を直接読むので変わったレイアウトにも対応できます。いずれにしても位置を保持し、算術で検証し、ラベル付き文書でフィールドごとに測定します。' },
        { q: '品目が間違っているのに、合計チェックが通るのはなぜですか？', a: 'どの名前がどの価格を持つかが入れ替わっても、数値の集合は同じなので合計は一致します。それを捕まえるには、品目単位のラベルしかありません。' },
        { q: 'ダッシュボードには何を載せますか？', a: 'フィールド別の正解率、人に回されたレシートの割合、自動承認されたレシートの誤り率です。店舗の種類や写真の品質でスライスします。' }
      ]
    },

    'mm-photo-search': {
      facts: [
        ['画像による画像検索', 'クエリ写真をカタログと同じエンコーダーで埋め込み、コサインで順位付けする'],
        ['インデックス', '写真ごとに 1 つのベクトルを一度だけ計算する。大規模なら ANN インデックス（例：HNSW）'],
        ['集約', '商品ごとに最良の写真だけを残し、重複が結果の枠を無駄にしないようにする'],
        ['recall@k', '正しい商品が上位 k 件に入ったテストクエリの割合'],
        ['関連項目', 'CLIP のレッスンでは画像とテキストを照合する。このケースは写真同士で検索し、それを測定する']
      ],
      pitfalls: [
        'カタログの写真をクエリにしてテストすること。実際の買い物客の写真は、暗く、斜めで、ごちゃごちゃしています。',
        'recall@k で、商品ではなく写真を数えること。',
        '上位 k 件を取ったあとに「在庫あり」で絞り込み、結果が少なくなりすぎること。',
        'カタログ全体を新しいエンコーダーで埋め込み直したのに、テストに使う保存済みのクエリログは埋め込み直さないこと。'
      ],
      uses: [
        'ショッピング：「この椅子を探して」。',
        '交換部品や工具：写真を部品番号と照合する。',
        'カタログ内の重複・ほぼ重複の検出。'
      ],
      interview: [
        { q: '写真検索のテストセットはどう作りますか？', a: '実際の買い物客のような写真（明るさ、角度、背景がさまざま）を集め、それぞれに正しい商品のラベルを付けます。夜やぼやけた写真などのスライスを残しておけば、どこで失敗するかがわかります。' },
        { q: 'なぜ結果を商品ごとに集約するのですか？', a: 'ユーザーが選ぶのは商品です。上位 3 件に同じ椅子の写真が 2 枚あると、正しい商品を見せる機会が 1 つ減ります。' },
        { q: 'テキストは写真検索にどう役立ちますか？', a: '写真ベクトルと、同じ空間のテキストベクトル（「in oak」）を組み合わせるか、テキストをフィルターとして使います。ここで画像とテキストの整合（アラインメント）が生きてきます。' }
      ]
    },

    'mm-eval': {
      facts: [
        ['スライス', 'テストセットを画像の条件で分ける：スタジオ、スマホ、低照度、画像内の文字、回転…'],
        ['項目ごとのチェック', '明確な合格ルール：商品名を含む、何もでっち上げない、長さに収まる'],
        ['リリースゲート', '全体が下限を上回り、かつ旧バージョンより一定幅以上悪化したスライスがない'],
        ['ルーティング', '新しいモデルが苦手な入力は、修正するまで旧モデル（または人）に回す'],
        ['小さなセット', 'スライスあたり 10 枚なら、1 枚が 10 ポイントに相当する。小さな差を信じる前に項目を増やす']
      ],
      pitfalls: [
        '1 つのスライスが悪化しているのに、平均が高いからとリリースすること。',
        'きれいなスタジオ写真だけのテストセット。',
        '代替テキストをゆるく読むチェック（「not a mug」でも「mug」に言及していれば合格になる）。',
        '失敗例そのものを見ないこと。数字は「どこで」を、例は「なぜ」を教えてくれます。'
      ],
      uses: [
        '代替テキスト、画像キャプション、商品説明。',
        '写真によるサポート（「私のデバイスのどこが悪い？」）。',
        'あらゆるモデルのアップグレード：同じスライス済みのセットで新旧を比較する。'
      ],
      interview: [
        { q: 'v2 は平均が良いのに、悪化したスライスがあります。どうしますか？', a: 'やみくもにリリースしないことです。失敗しているスライスを見て、ユーザーにとって重要かを判断し、修正するか、その入力を旧モデルにルーティングするか、ガードと計画を用意してリリースします。' },
        { q: 'スライスはどう選びますか？', a: '本番環境で入力が実際にどう変わるかから選びます：照明、デバイス、背景、画像内の文字、言語。過去のインシデントも手がかりです。' },
        { q: '各スライスの大きさは、どれくらいにすべきですか？', a: '気にしている差がノイズより大きくなるくらいです。10 項目なら写真 1 枚でスコアが 10 ポイント動くので、10 ポイントの低下は偶然かもしれません。意思決定を左右するスライスは大きくしましょう。' }
      ]
    }
  });
})();
