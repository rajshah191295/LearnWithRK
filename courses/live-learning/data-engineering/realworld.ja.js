/* Data Engineering track — real-world lessons (level 'pro'): building a small sales warehouse,
 * a safe backfill, late & duplicate events. Stage is 800 x 450 px. Step `line` numbers are
 * 0-indexed lines of `code`. Every number on stage is computed from the fixed data below and
 * checked (throws if it drifts); every step sets its end state, so fast-forward lands on the same
 * picture as playback. Styles: realworld.css + the shared den-b-* pieces in advanced.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var P = 'den-b-';
  var q = function (s) { return String(s).trim().split(/\s+/).map(function (x) { return P + x; }).join(' '); };
  var must = function (ok, what) { if (!ok) throw new Error('data-engineering realworld: ' + what); };
  var sum = function (xs) { return xs.reduce(function (t, v) { return t + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var field = function (label, id) { return '<div class="field"><i>' + label + '</i><b id="' + P + id + '">–</b></div>'; };
  var ROWST = 'den-b-scan den-b-ok den-b-bad den-b-warn den-b-gone den-b-skip';

  /* small table (same geometry as advanced.js): ids <id>-r<k>, <id>-r<k>-c<j>, <id>-tn */
  var tbl = function (id, x, y, name, cols, rows, o) {
    o = o || {};
    var w = sum(cols.map(function (c) { return c[1]; }));
    var h = '<div class="den-b-tn" id="' + id + '-tn">' + name + '</div>';
    h += '<div class="den-b-tr den-b-th">' + cols.map(function (c) {
      return '<span class="den-b-td" style="width:' + c[1] + 'px">' + c[0] + '</span>';
    }).join('') + '</div>';
    rows.forEach(function (r, k) {
      var rid = id + '-r' + k;
      h += '<div class="den-b-tr ' + (o.rowCls || '') + '" id="' + rid + '">' + r.map(function (v, j) {
        return '<span class="den-b-td" id="' + rid + '-c' + j + '" style="width:' + cols[j][1] + 'px">' + v + '</span>';
      }).join('') + '</div>';
    });
    return I(id, x, y, h, { w: w + 3, cls: 'den-b-tbl ' + (o.cls || '') });
  };

  var S = [];

  /* ======================= 1. Case: a sales warehouse ======================= */
  var SW_RAW = [['o1', '03-01', 'P1', '1200'], ['o2', '03-01', 'P2', '800'], ['o2', '03-01', 'P2', '800'],
    ['o3', '03-02', 'P9', '500'], ['o4', '03-02', 'P1', '1200'], ['o5', '03-02', 'P3', '650']];
  var SW_DIM = { P1: 1, P2: 2, P3: 3 }, SW_LATEKEY = 4;            /* P9 arrives the next day as key 4 */
  var SW_STG = [], swSeen = {};
  SW_RAW.forEach(function (r) {
    var s = { o: r[0], d: r[1], p: r[2], amt: parseInt(r[3], 10) };
    if (swSeen[r[0]] !== undefined) SW_STG[swSeen[r[0]]] = s; else { swSeen[r[0]] = SW_STG.length; SW_STG.push(s); }
  });
  var SW_FACT = SW_STG.map(function (s) { return { o: s.o, d: s.d, key: SW_DIM[s.p] || -1, amt: s.amt }; });
  var SW_RAWSUM = sum(SW_RAW.map(function (r) { return parseInt(r[3], 10); }));
  var SW_STGSUM = sum(SW_STG.map(function (s) { return s.amt; }));
  var SW_FSUM = sum(SW_FACT.map(function (f) { return f.amt; }));
  var SW_INNER = sum(SW_FACT.filter(function (f) { return f.key > 0; }).map(function (f) { return f.amt; }));
  var SW_UNK = range(SW_FACT.length).filter(function (k) { return SW_FACT[k].key === -1; });
  var SW_DUP = [1, 2];                                              /* raw rows of the re-exported order */
  var SW_DAYS = ['03-01', '03-02'];
  var SW_DAY = SW_DAYS.map(function (d) { return sum(SW_FACT.filter(function (f) { return f.d === d; }).map(function (f) { return f.amt; })); });
  must(SW_STG.length === 5 && SW_RAWSUM === 5150 && SW_STGSUM === 4350 && SW_FSUM === SW_STGSUM &&
    SW_INNER === 3850 && SW_UNK.join() === '2' && SW_DAY.join() === '2000,2350' &&
    SW_RAW[SW_DUP[0]][0] === SW_RAW[SW_DUP[1]][0], 'sales warehouse data');
  var swKey = function (k) { return k === -1 ? '−1 不明' : '' + k; };

  S.push({
    level: 'pro', id: 'de-sales-warehouse', title: 'ケース：売上データウェアハウスの構築', pillar: 'ウェアハウス', file: 'build_sales.py',
    tag: 'Hanami Goods は日次の売上を知りたいと考えています。raw、staging、mart の<b>レイヤー</b>で構築し、欠けている商品には<b>不明メンバー</b>を用意し、公開前に<b>照合（リコンシリエーション）</b>チェックを行います。',
    code: [
      'raw = read_csv("pos_03-02.csv")  # as is',
      '# 1. staging: types, one row per order',
      'stg = {}',
      'for r in raw:',
      '    stg[r["order"]] = {        # dedupe',
      '        "date": r["date"],',
      '        "product": r["product"],',
      '        "amount": int(r["amount"])}',
      '# 2. mart: look up dimension keys',
      'PRODUCT = {"P1": 1, "P2": 2, "P3": 3}',
      'fact = []',
      'for oid, s in stg.items():',
      '    # an inner join would drop o3 (P9)',
      '    key = PRODUCT.get(s["product"], -1)',
      '    fact.append((oid, s["date"], key,',
      '                 s["amount"]))',
      '# 3. reconcile before publishing',
      'assert len(fact) == len(stg)',
      'total = sum(f[3] for f in fact)',
      'assert total == sum(',
      '    s["amount"] for s in stg.values())',
      'unknown = [f for f in fact if f[2] == -1]',
      'if unknown: open_ticket(unknown)',
      '# later: P9 -> key 4; repoint -1 rows'
    ].join('\n'),
    html: svg() +
      tbl(P + 'wh-raw', 16, 50, 'raw · 届いたまま', [['order', 52], ['date', 54], ['product', 58], ['amount', 62]],
        SW_RAW.map(function (r) { return [r[0], r[1], r[2], '"' + r[3] + '"']; }), { cls: 'gray hidden' }) +
      tbl(P + 'wh-stg', 262, 50, 'staging · クレンジング済み', [['order', 52], ['date', 54], ['product', 58], ['amount', 54]],
        SW_STG.map(function (s) { return [s.o, s.d, s.p, '' + s.amt]; }), { cls: 'blue hidden' }) +
      tbl(P + 'wh-fact', 504, 50, 'mart · fact_sales', [['order', 52], ['date', 54], ['product_key', 96], ['amount', 56]],
        SW_FACT.map(function (f) { return [f.o, f.d, swKey(f.key), '' + f.amt]; }), { cls: 'green hidden' }) +
      I(P + 'wh-dim', 262, 246, '<div class="hd">dim_product のキー</div>' +
        '<div class="den-b-code">P1 → 1 · P2 → 2 · P3 → 3</div>' +
        '<div class="den-b-code" id="' + P + 'wh-dim2">それ以外 → −1（不明）</div>', { w: 222, cls: 'card purple hidden' }) +
      I(P + 'wh-n1', 16, 270, '<div class="hd">raw をそのまま合計すると</div>' + field('amount の合計', 'wh-n1v'), { w: 228, cls: 'card red hidden' }) +
      I(P + 'wh-n2', 16, 270, '<div class="hd">内部結合を使った場合</div>' + field('売上', 'wh-n2v') + field('欠落', 'wh-n2l'), { w: 228, cls: 'card red hidden' }) +
      I(P + 'wh-rep', 16, 270, '<div class="hd">レポート · 日別売上</div>' +
        SW_DAYS.map(function (d, i) { return field(d, 'wh-d' + i); }).join(''), { w: 228, cls: 'card green hidden' }) +
      I(P + 'wh-chk', 504, 246, '<div class="hd">公開前の照合</div>' +
        field('行数 stg = fact', 'wh-c0') + field('売上 stg = fact', 'wh-c1') + field('不明な商品', 'wh-c2'),
      { w: 280, cls: 'card gray hidden' }) +
      moral('wh-moral', 404, 'raw を残し、staging でクレンジングし、照合が取れたものだけを公開する'),
    steps: [
      { line: 0, say: 'Hanami Goods の店舗レジは毎晩 CSV を書き出します。ステップ 1：それを<b>届いたまま</b> <b>raw</b> レイヤーに着地させます。後で何を修正しても、そこから再実行できるようにするためです。', run: function (a) {
        a.show(P + 'wh-raw');
      }, wait: 2800 },
      { line: 0, say: 'raw データは乱れています。注文 o2 が<b>2 回</b>現れ（レジが再送しました）、金額はテキストです。そのまま合計すると <b>' + fmt(SW_RAWSUM) + '</b> になり、すでに間違っています。', run: function (a) {
        SW_DUP.forEach(function (k) { a.add(P + 'wh-raw-r' + k, 'den-b-bad'); });
        a.show(P + 'wh-n1');
        a.text(P + 'wh-n1v', fmt(SW_RAWSUM) + ' ✕');
      }, wait: 3000 },
      { line: [1, 2, 3, 4, 5, 6, 7], say: '<b>ステージング</b>では型を直し、<b>注文 1 件につき 1 行</b>だけを残します（dict のキーで重複が除かれます）。 ' + SW_RAW.length + ' 行の raw 行 → <b>' + SW_STG.length + '</b>、売上は <b>' + fmt(SW_STGSUM) + '</b>.', run: function (a) {
        a.rm(q(SW_DUP.map(function (k) { return 'wh-raw-r' + k; }).join(' ')), 'den-b-bad');
        a.add(P + 'wh-raw-r' + SW_DUP[1], 'den-b-gone');
        a.hide(P + 'wh-n1');
        a.send(P + 'wh-raw', P + 'wh-stg', 'クレンジング');
        a.later(500, function () { a.show(P + 'wh-stg'); });
      }, wait: 3000 },
      { line: [8, 9], say: 'マートでは、モデリングのレッスンで学んだ<b>商品ディメンション</b>を使います。各コードはサロゲートキーに対応します。今日のファイルには <b>P9</b> があり、これはまだディメンションにない新しいケトルです。', run: function (a) {
        a.show(P + 'wh-dim');
        a.add(P + 'wh-stg-r' + SW_UNK[0], 'den-b-warn');
      }, wait: 3000 },
      { line: [11, 12], say: 'ディメンションとの<b>内部結合</b>では、o3 が黙って落ちます：売上は <b>' + fmt(SW_INNER) + '</b>, ' + fmt(SW_STGSUM - SW_INNER) + ' が欠落し、しかもどこにもエラーは出ません。', run: function (a) {
        a.show(P + 'wh-n2');
        a.text(P + 'wh-n2v', fmt(SW_INNER) + ' ✕');
        a.text(P + 'wh-n2l', 'o3 · ' + fmt(SW_STGSUM - SW_INNER));
        a.flash(P + 'wh-n2', 'shake');
      }, wait: 3200 },
      { line: [13, 14, 15], say: '代わりに、一致しないコードには<b>不明メンバー</b>のキー −1 を付けます。すべての注文が <code>fact_sales</code> に残り、商品ラベルだけが当面「不明」になります。', run: function (a) {
        a.hide(P + 'wh-n2');
        a.show(P + 'wh-fact');
        SW_UNK.forEach(function (k) { a.add(P + 'wh-fact-r' + k, 'den-b-warn'); a.add(P + 'wh-fact-r' + k + '-c2', 'den-b-hl'); });
      }, wait: 3000 },
      { line: [16, 17, 18, 19, 20], say: '公開する前に、レイヤー間を<b>照合</b>します： ' + SW_FACT.length + ' 件のファクト行 = ' + SW_STG.length + ' 件のステージング行、売上 ' + fmt(SW_FSUM) + ' = ' + fmt(SW_STGSUM) + '。どちらかが一致しなければ、ジョブは停止します。', run: function (a) {
        a.show(P + 'wh-chk');
        a.text(P + 'wh-c0', SW_FACT.length + ' = ' + SW_STG.length + ' ✓');
        a.text(P + 'wh-c1', fmt(SW_FSUM) + ' ✓');
        a.text(P + 'wh-c2', '–');
        tone(a, P + 'wh-chk', 'green');
      }, wait: 3200 },
      { line: [21, 22, 23], say: '不明な商品が 1 つあるので、チケットを起票します。翌日 P9 がキー <b>' + SW_LATEKEY + '</b> として登録され、−1 の行は<b>付け替え</b>られます。遅れて到着するディメンションを、金額を失わずに修正できました。', run: function (a) {
        a.text(P + 'wh-c2', SW_UNK.length + ' → チケット ⚠');
        a.later(900, function () {
          a.text(P + 'wh-dim2', 'P9 → ' + SW_LATEKEY + ' （翌日に追加）');
          SW_UNK.forEach(function (k) {
            a.set(P + 'wh-fact-r' + k + '-c2', '' + SW_LATEKEY);
            a.rm(P + 'wh-fact-r' + k, 'den-b-warn'); a.add(P + 'wh-fact-r' + k, 'den-b-ok');
          });
          a.text(P + 'wh-c2', '0 ✓');
          a.rm(P + 'wh-stg-r' + SW_UNK[0], 'den-b-warn');
        });
      }, wait: 3400 },
      { line: [16, 18], say: 'ここで初めて、レポートがマートから読み込みます：<b>' + fmt(SW_DAY[0]) + '</b>（' + SW_DAYS[0] + '）、<b>' + fmt(SW_DAY[1]) + '</b>（' + SW_DAYS[1] + '）。店が信頼できる数値です。', run: function (a) {
        a.show(P + 'wh-rep');
        SW_DAYS.forEach(function (d, i) { a.text(P + 'wh-d' + i, fmt(SW_DAY[i])); });
        a.send(P + 'wh-fact', P + 'wh-rep', 'SUM', 'ok');
      }, wait: 3000 },
      { line: [0, 16], say: '各レイヤーの役割は 1 つで、レイヤーの間にはチェックがある。', run: function (a) {
        a.show(P + 'wh-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Case: a safe backfill ======================= */
  var BF_DAYS = ['05-01', '05-02', '05-03', '05-04', '05-05', '05-06'];
  var BF_OK = [5200, 4800, 6100, 5900, 6300, 5000];                 /* revenue rebuilt from raw */
  var BF_ROWS = [120, 110, 140, 135, 150, 115];
  var BF_BUG = [2, 3, 4];                                            /* discount applied twice */
  var BF_OLD = BF_OK.map(function (v, k) { return BF_BUG.indexOf(k) >= 0 ? Math.round(v * 0.8) : v; });
  var BF_NAIVE = BF_OLD[2] + BF_OK[2], BF_NROWS = BF_ROWS[2] * 2;
  var BF_TOT0 = sum(BF_OLD), BF_TOT1 = sum(BF_OK);
  var BF_MAX = 11000, BF_H = 150;
  must(BF_OLD.slice(2, 5).join() === '4880,4720,5040' && BF_NAIVE === 10980 && BF_NROWS === 280 &&
    BF_TOT0 === 29640 && BF_TOT1 === 33300 && BF_NAIVE <= BF_MAX, 'backfill data');
  var BF_X = function (k) { return 40 + k * 124; };
  var bfBar = function (a, k, v, rows, t) {
    a.css(P + 'bf-b' + k + 'f', 'height', Math.round(v / BF_MAX * BF_H) + 'px');
    a.text(P + 'bf-b' + k + 'v', fmt(v));
    a.text(P + 'bf-r' + k, rows + ' 行');
    tone(a, P + 'bf-b' + k, t);
  };
  var bfLog = function (a, n) { BF_BUG.forEach(function (k, i) { a[i < n ? 'show' : 'hide'](P + 'bf-l' + i); }); };
  var bfAudit = function (a, k) {
    a.text(P + 'bf-ah', '監査 ' + BF_DAYS[k] + '（公開前）');
    a.text(P + 'bf-a0', BF_ROWS[k] + ' = ' + BF_ROWS[k] + ' ✓');
    a.text(P + 'bf-a1', fmt(BF_OK[k]) + ' = ' + fmt(BF_OK[k]) + ' ✓');
    a.text(P + 'bf-a2', 'delete + insert、1 トランザクション');
  };

  S.push({
    level: 'pro', id: 'de-backfill', title: 'ケース：安全なバックフィル', pillar: 'バックフィル', file: 'backfill.py',
    tag: 'バグにより、3 日分の売上が誤っていました。<b>1 パーティションずつ</b>履歴を修正します。再構築し、<b>公開前に監査</b>し、1 つのトランザクションでパーティションを入れ替えます。そして、どの再実行も無害にします。',
    code: [
      'def build(day):        # same input ->',
      '    raw = read_raw(day)  # same output',
      '    return [fix(r) for r in raw]',
      '',
      '# wrong: re-run the daily insert job',
      '# warehouse.insert(day, build(day))',
      '# -> a second copy of the whole day',
      '',
      'def audit(day, rows):',
      '    raw = read_raw(day)',
      '    assert len(rows) == len(raw)',
      '    assert revenue(rows) == paid_total(day)',
      '',
      'def backfill(day):',
      '    rows = build(day)',
      '    audit(day, rows)       # before publish',
      '    with warehouse.transaction():',
      '        warehouse.delete(day)   # whole day',
      '        warehouse.insert(day, rows)',
      '',
      'for day in ["05-03", "05-04", "05-05"]:',
      '    backfill(day)           # oldest first',
      '    log("backfilled", day)',
      '# rerun any day: same result (idempotent)'
    ].join('\n'),
    html: svg() +
      I(P + 'bf-t', 16, 10, 'ダッシュボード · 日別売上、5 月', { cls: 'chip blue hidden' }) +
      I(P + 'bf-bug', 330, 10, 'バグ：割引が 2 回適用', { cls: 'chip red hidden' }) +
      I(P + 'bf-plan', 560, 10, 'バックフィル 05-03 → 05-05', { cls: 'chip amber hidden' }) +
      BF_DAYS.map(function (d, k) {
        return I(P + 'bf-b' + k, BF_X(k), 46, '<b class="den-b-cv" id="' + P + 'bf-b' + k + 'v">–</b><i class="den-b-fill" id="' + P + 'bf-b' + k + 'f"></i>',
          { w: 84, h: 180, cls: 'den-b-col blue hidden' }) +
          I(P + 'bf-d' + k, BF_X(k), 230, d, { w: 84, cls: 'den-b-tick den-b-dday hidden' }) +
          I(P + 'bf-r' + k, BF_X(k), 247, BF_ROWS[k] + ' 行', { w: 84, cls: 'den-b-tick hidden' });
      }).join('') +
      I(P + 'bf-base', 30, 226, '', { w: 740, h: 2, cls: 'den-b-base hidden' }) +
      I(P + 'bf-log', 16, 276, '<div class="hd">バックフィルのログ</div><div class="den-b-chips">' +
        BF_BUG.map(function (k, i) { return '<span class="den-b-lc hidden" id="' + P + 'bf-l' + i + '">' + BF_DAYS[k] + ' ✓</span>'; }).join('') +
        '</div><div class="den-b-ol hidden" id="' + P + 'bf-rr">05-04 を再実行 → <b>' + fmt(BF_OK[3]) + '</b>（同じ結果）、 ' + BF_ROWS[3] + ' 行</div>',
      { w: 372, cls: 'card gray hidden' }) +
      I(P + 'bf-aud', 404, 276, '<div class="hd" id="' + P + 'bf-ah">監査</div>' +
        field('行数：新規 = raw', 'bf-a0') + field('売上 = ソース', 'bf-a1') + field('公開', 'bf-a2'), { w: 380, cls: 'card green hidden' }) +
      I(P + 'bf-sum', 404, 276, '<div class="hd">経理への連絡</div>' +
        field('5 月 1〜6 日（修正前）', 'bf-s0') + field('バックフィル後', 'bf-s1') + field('差分', 'bf-s2'), { w: 380, cls: 'card blue hidden' }) +
      moral('bf-moral', 408, 'パーティション単位でバックフィル：再構築、監査、入れ替え。再実行しても安全'),
    steps: [
      { line: 0, say: 'Hanami Goods のダッシュボードは日別売上を表示しており、1 日が 1 つの<b>パーティション</b>です。アナリストが、5 月 3〜5 日の数値が低いことに気付きます。', run: function (a) {
        a.show(q('bf-t bf-base'));
        BF_DAYS.forEach(function (d, k) { a.show(q('bf-b' + k + ' bf-d' + k + ' bf-r' + k)); bfBar(a, k, BF_OLD[k], BF_ROWS[k], 'blue'); });
      }, wait: 2800 },
      { line: [0, 1, 2], say: '原因：あるリリースで、その期間の割引が<b>2 回</b>適用され、売上が 20% 低くなっていました。コードは今日修正されましたが、保存済みのパーティションは誤ったままです。', run: function (a) {
        a.show(q('bf-bug bf-plan'));
        BF_BUG.forEach(function (k) { tone(a, P + 'bf-b' + k, 'red'); });
      }, wait: 3200 },
      { line: [4, 5, 6], say: 'つい使いたくなる近道：5 月 3 日について、通常の日次<b>insert</b>を再実行します。すると 2 つ目のコピーが<b>追加</b>されます： ' + BF_NROWS + ' 行、<b>' + fmt(BF_NAIVE) + '</b>。その日はさらに悪くなりました。', run: function (a) {
        bfBar(a, 2, BF_NAIVE, BF_NROWS, 'red');
        a.flash(P + 'bf-b2', 'shake');
      }, wait: 3200 },
      { line: [13, 16, 17, 18], say: '5 月 3 日を元に戻し、<b>パーティションの上書き</b>を使います。その日全体を削除し、再構築した行を<b>1 つのトランザクションで</b>挿入します。読み手には古い日か新しい日のどちらかが見え、中途半端な状態は見えません。', run: function (a) {
        bfBar(a, 2, BF_OLD[2], BF_ROWS[2], 'red');
        a.add(P + 'bf-b2', 'glow');
      }, wait: 3200 },
      { line: [8, 9, 10, 11, 14, 15], say: '<b>公開前の監査</b>：再構築した 5 月 3 日は raw と同じ ' + BF_ROWS[2] + ' 行で、売上 ' + fmt(BF_OK[2]) + ' は決済ソースと一致します。そのうえで初めて入れ替えます。', run: function (a) {
        a.show(q('bf-aud bf-log'));
        bfAudit(a, 2);
        a.later(600, function () { a.rm(P + 'bf-b2', 'glow'); bfBar(a, 2, BF_OK[2], BF_ROWS[2], 'green'); bfLog(a, 1); });
      }, wait: 3400 },
      { line: [20, 21, 22], say: '続いて 5 月 4 日と 5 月 5 日を、<b>古い順に</b>、1 回の実行で 1 パーティションずつ処理します。何かが失敗しても、それより前の日はすでに正しい状態でジョブが止まります。', run: function (a) {
        [3, 4].forEach(function (k, i) {
          a.later(i * 800, function () { bfAudit(a, k); bfBar(a, k, BF_OK[k], BF_ROWS[k], 'green'); bfLog(a, i + 2); });
        });
      }, wait: 3400 },
      { line: 23, say: '誰かが誤って 5 月 4 日を再実行しました。上書きなので、同じ <b>' + fmt(BF_OK[3]) + '</b>、' + BF_ROWS[3] + ' 行になります。バックフィルは<b>べき等</b>です。増分ロードのレッスンと同じ考え方を、履歴に適用したものです。', run: function (a) {
        a.show(P + 'bf-rr');
        a.flash(P + 'bf-b3', 'pulse');
      }, wait: 3400 },
      { line: [10, 11], say: '範囲全体を経理の数値と照合します：5 月 1〜6 日の合計は <b>' + fmt(BF_TOT1) + '</b>。改善前は ' + fmt(BF_TOT0) + '.', run: function (a) {
        a.hide(P + 'bf-aud'); a.show(P + 'bf-sum');
        a.text(P + 'bf-s0', fmt(BF_TOT0));
        a.text(P + 'bf-s1', fmt(BF_TOT1) + ' ✓');
        a.text(P + 'bf-s2', '+' + fmt(BF_TOT1 - BF_TOT0));
      }, wait: 3000 },
      { line: [20, 22], say: '最後に関係者へ伝えます：どの日が、どれだけ、なぜ変わったのか。月次テーブルなど、これらの日を元に作られたものも再構築します。', run: function (a) {
        a.add(P + 'bf-sum', 'glow');
      }, wait: 3000 },
      { line: [13, 23], say: '履歴は作るときと同じように直す：パーティションごとに、チェックしながら、再実行しても安全に。', run: function (a) {
        a.rm(P + 'bf-sum', 'glow');
        a.show(P + 'bf-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Case: late & duplicate events ======================= */
  var LE_EV = [['a1', 10, 300], ['a2', 10, 500], ['a2', 10, 500], ['a3', 11, 200],
    ['a4', 11, 400], ['a4', 11, 400], ['a5', 10, 250]];               /* (event id, hour, amount) in arrival order */
  var LE_LATE = 6;                                                     /* a5 arrives after hour 10 was published */
  var LE_HOURS = [10, 11];
  var leTot = function (evs) { var t = {}; evs.forEach(function (e) { t[e[1]] = (t[e[1]] || 0) + e[2]; }); return t; };
  var LE_DUP = [], leSeen = {};
  LE_EV.forEach(function (e, k) { if (leSeen[e[0]]) LE_DUP.push(k); leSeen[e[0]] = true; });
  var LE_NAIVE = leTot(LE_EV.filter(function (e, k) { return k !== LE_LATE; }));
  var LE_UNIQ = LE_EV.filter(function (e, k) { return LE_DUP.indexOf(k) < 0; });
  var LE_V1 = leTot(LE_UNIQ.filter(function (e) { return e[0] !== LE_EV[LE_LATE][0]; }));
  var LE_V2 = leTot(LE_UNIQ);
  var LE_DUPAMT = sum(LE_DUP.map(function (k) { return LE_EV[k][2]; }));
  var LE_NT = LE_NAIVE[10] + LE_NAIVE[11], LE_FIN = LE_V2[10] + LE_V2[11];
  var LE_IDS = 2000000, LE_BYTES = 40, LE_MB = LE_IDS * LE_BYTES / 1e6;
  must(LE_DUP.join() === '2,5' && LE_NAIVE[10] === 1300 && LE_NAIVE[11] === 1000 && LE_NT === 2300 &&
    LE_V1[10] === 800 && LE_V1[11] === 600 && LE_V2[10] === 1050 && LE_FIN === 1650 &&
    LE_DUPAMT === 900 && LE_NT === LE_FIN + LE_DUPAMT - LE_EV[LE_LATE][2] && LE_MB === 80, 'late events data');

  var leSink = function (a, h, v, ver, st, t) {
    var i = LE_HOURS.indexOf(h), r = P + 'le-t-r' + i;
    a.text(r + '-c1', fmt(v)); a.text(r + '-c2', 'v' + ver); a.text(r + '-c3', st);
    a.rm(r, ROWST); if (t) a.add(r, t);
  };
  /* process arrivals 0..k with dedup; returns nothing, sets the picture */
  var leState = function (a, k) {
    var seen = {}, tot = {}, ver = {};
    LE_EV.forEach(function (e, j) {
      if (j > k) return;
      var c = P + 'le-c' + j;
      a.add(c, 'den-b-used');
      if (seen[e[0]]) { a.add(c, 'den-b-dupc'); return; }
      seen[e[0]] = true;
      a.show(P + 'le-id' + j);
      tot[e[1]] = (tot[e[1]] || 0) + e[2]; ver[e[1]] = (ver[e[1]] || 0) + (j === LE_LATE ? 1 : 0);
    });
    LE_HOURS.forEach(function (h) {
      if (tot[h] === undefined) return;
      var late = k >= LE_LATE && h === LE_EV[LE_LATE][1];
      leSink(a, h, tot[h], late ? 2 : 1, late ? '訂正済み' : '暫定', late ? 'den-b-warn' : null);
    });
  };

  S.push({
    level: 'pro', id: 'de-late-events', title: 'ケース：遅延イベントと重複イベント', pillar: 'ストリーミング', file: 'events.py',
    tag: 'スマートフォンは<b>リトライ</b>し（重複）、<b>オフライン</b>にもなります（遅延イベント）。状態に上限を設けてイベント ID で重複を除き、結果を <b>upsert</b> して遅延イベントを訂正として扱い、夜間の再構築でその日を確定させます。',
    code: [
      'seen = {}          # event_id -> first seen',
      'totals = {}        # hour -> revenue',
      'TTL = 24 * 3600    # keep ids for a day',
      '',
      'def handle(ev, now):',
      '    if ev["id"] in seen:',
      '        return "duplicate"     # a retry',
      '    seen[ev["id"]] = now',
      '    h = ev["hour"]',
      '    totals[h] = totals.get(h, 0) + ev["amt"]',
      '    sink.upsert(h, totals[h])  # key: hour',
      '    return "ok"',
      '',
      'def expire(now):          # bound the state',
      '    for i, t in list(seen.items()):',
      '        if now - t > TTL:',
      '            del seen[i]',
      '',
      '# upsert by hour: a late event becomes',
      '# a correction, not a second row.',
      '# nightly: rebuild days from raw events,',
      '# dedupe again, mark them final.'
    ].join('\n'),
    html: svg() +
      I(P + 'le-al', 16, 15, '到着順 →', { cls: 'label hidden' }) +
      LE_EV.map(function (e, k) {
        return I(P + 'le-c' + k, 76 + k * 98, 8, '<b>' + e[0] + '</b> ' + e[1] + 'h ' + e[2], { w: 90, cls: 'den-b-evc' + (k === LE_LATE ? ' den-b-latec' : '') + ' hidden' });
      }).join('') +
      I(P + 'le-fin', 16, 60, '<div class="hd">経理 · 決済</div><b class="den-b-big">' + fmt(LE_FIN) + '</b><small class="den-b-sm">昨日分、確定済み</small>',
        { w: 180, h: 100, cls: 'card green den-b-center hidden' }) +
      I(P + 'le-nv', 212, 60, '<div class="hd">ライブダッシュボード（素朴な実装）</div>' +
        '<div class="den-b-g2">' + field('10h', 'le-n0') + field('11h', 'le-n1') + '</div>' + field('合計', 'le-n2'),
      { w: 300, cls: 'card red hidden' }) +
      I(P + 'le-why', 528, 60, '<div class="hd">理由： ' + fmt(LE_NT) + ' ≠ ' + fmt(LE_FIN) + '</div>' +
        field('重複', 'le-w0') + field('遅延、破棄', 'le-w1'), { w: 256, cls: 'card amber hidden' }) +
      I(P + 'le-seen', 16, 186, '<div class="hd">既読イベント ID（状態）</div><div class="den-b-chips">' +
        LE_EV.map(function (e, k) { return LE_DUP.indexOf(k) >= 0 ? '' : '<span class="den-b-lc hidden" id="' + P + 'le-id' + k + '">' + e[0] + '</span>'; }).join('') +
        '</div>', { w: 256, h: 92, cls: 'card purple hidden' }) +
      tbl(P + 'le-t', 290, 186, 'シンク · 時間別売上（upsert）', [['時間', 60], ['売上', 84], ['版', 50], ['状態', 120]],
        LE_HOURS.map(function (h) { return [h + 'h', '–', '–', '–']; }), { cls: 'blue hidden' }) +
      I(P + 'le-ttl', 16, 294, '<div class="hd">状態に上限を設ける</div>' + field('1 日あたりの id 数', 'le-s0') + field('メモリ / 日', 'le-s1'),
        { w: 256, cls: 'card gray hidden' }) +
      I(P + 'le-night', 290, 298, '<div class="hd">生イベントからの夜間再構築</div>' +
        '<div class="den-b-g3">' + field('10h', 'le-b0') + field('11h', 'le-b1') + field('1 日', 'le-b2') + '</div>',
      { w: 494, cls: 'card green hidden' }) +
      moral('le-moral', 412, 'ID で重複を除き、キーで upsert し、夜間の再構築で確定させる'),
    steps: [
      { line: [], say: 'TrailMap はモバイルアプリでアドオンを販売しています。経理によると、昨日の決済額は <b>' + fmt(LE_FIN) + '</b> です。ライブダッシュボードの表示は <b>' + fmt(LE_NT) + '</b>.', run: function (a) {
        a.show(q('le-al le-fin le-nv'));
        LE_EV.forEach(function (e, k) { a.show(P + 'le-c' + k); });
        a.text(P + 'le-n0', fmt(LE_NAIVE[10])); a.text(P + 'le-n1', fmt(LE_NAIVE[11]));
        a.text(P + 'le-n2', fmt(LE_NT) + ' ✕');
      }, wait: 3000 },
      { line: [], say: '2 つのバグが互いを隠しています。スマートフォンが a2 と a4 を<b>リトライ</b>し（+' + fmt(LE_DUPAMT) + '）、a5 は<b>オフライン</b>だったスマートフォンから届きました。10 時台が締められた後に届いたため、破棄されています (−' + fmt(LE_EV[LE_LATE][2]) + ').', run: function (a) {
        a.show(P + 'le-why');
        LE_DUP.forEach(function (k) { a.add(P + 'le-c' + k, 'den-b-dupc'); });
        a.add(P + 'le-c' + LE_LATE, 'den-b-hotc');
        a.text(P + 'le-w0', '+' + fmt(LE_DUPAMT) + ' (a2, a4)');
        a.text(P + 'le-w1', '−' + fmt(LE_EV[LE_LATE][2]) + ' (a5)');
      }, wait: 3600 },
      { line: [0, 4, 5, 6, 7], say: '修正 1：すべてのイベントは一意の<b>イベント ID</b> を持ちます。見た ID を保持しておき、既知の ID を持つリトライはスキップします。', run: function (a) {
        a.hide(q('le-nv le-why'));
        a.rm(q(LE_EV.map(function (e, k) { return 'le-c' + k; }).join(' ')), 'den-b-dupc den-b-hotc');
        a.show(q('le-seen le-t'));
        range(LE_LATE).forEach(function (k) { a.later(k * 420, function () { leState(a, k); }); });
      }, wait: 3800 },
      { line: [8, 9, 10], say: '1 時間ごとの合計は、時間をキーとする <b>upsert</b> でシンクに送られます：10h <b>' + fmt(LE_V1[10]) + '</b>, 11h <b>' + fmt(LE_V1[11]) + '</b>。同じ時間を再び書き込むと上書きされ、行が増えることはありません。', run: function (a) {
        leState(a, LE_LATE - 1);
        a.flash(P + 'le-t', 'pulse');
      }, wait: 3200 },
      { line: [9, 10], say: '修正 2：a5（10h、 ' + fmt(LE_EV[LE_LATE][2]) + '）が 13:05 に届きます。ストリーミングのレッスンでは遅延イベントを破棄しましたが、ここでは<b>訂正</b>になります：10h は <b>' + fmt(LE_V2[10]) + '</b> に upsert され、バージョン 2 になります。', run: function (a) {
        a.spawn(P + 'le-id' + LE_LATE, P + 'le-c' + LE_LATE);
        leState(a, LE_LATE);
        a.flash(P + 'le-t-r0', 'pulse');
      }, wait: 3400 },
      { line: [2, 13, 14, 15, 16], say: '既読 ID の集合は、<b>期限切れ</b>にしない限り増え続けます。1 日 ' + fmt(LE_IDS) + ' イベント × 約' + LE_BYTES + ' バイトなら、TTL 1 日あたり約 <b>' + LE_MB + ' MB</b> です。', run: function (a) {
        a.show(P + 'le-ttl');
        a.text(P + 'le-s0', fmt(LE_IDS));
        a.text(P + 'le-s1', '≈ ' + LE_MB + ' MB');
      }, wait: 3200 },
      { line: [2], say: 'TTL は、観測される最長のリトライ間隔やオフライン期間より長くします。ID の期限切れ後に届いた重複はすり抜けてしまいます。つまりストリームは速いものの、確定値ではありません。', run: function (a) {
        a.add(P + 'le-ttl', 'glow'); tone(a, P + 'le-ttl', 'amber');
      }, wait: 3200 },
      { line: [20, 21], say: '毎晩、バッチジョブが raw イベントから前日分を再構築し、1 日全体で重複を除きます：<b>' + fmt(LE_V2[10]) + '</b> + <b>' + fmt(LE_V2[11]) + '</b> = <b>' + fmt(LE_FIN) + '</b> で、経理の数値と一致します。', run: function (a) {
        a.rm(P + 'le-ttl', 'glow');
        a.show(P + 'le-night');
        a.text(P + 'le-b0', fmt(LE_V2[10])); a.text(P + 'le-b1', fmt(LE_V2[11]));
        a.text(P + 'le-b2', fmt(LE_FIN) + ' ✓');
      }, wait: 3400 },
      { line: [18, 19, 20, 21], say: '再構築では同じキーを <b>upsert</b> し、各時間を<b>確定</b>としてマークします。利用者には今日の時間帯が「暫定」と表示されるので、後から変わっても想定内で、驚くことはありません。', run: function (a) {
        LE_HOURS.forEach(function (h) { leSink(a, h, LE_V2[h], h === 10 ? 3 : 2, '確定 ✓', 'den-b-ok'); });
      }, wait: 3200 },
      { line: [5, 10], say: 'どのイベントも 2 回届くかもしれず、遅れるかもしれないと想定し、どちらが起きても答えが変わらないように設計する。', run: function (a) {
        a.show(P + 'le-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'de-sales-warehouse': {
      facts: [
        ['多層防御', 'raw（届いたまま、編集しない） → staging（型付け、重複除去、名前変更） → mart（レポート用のファクトとディメンション）'],
        ['不明メンバー', 'キー −1（「不明」）のディメンション行。コードが欠けているファクトも結合で落とされず、残される'],
        ['遅延到着ディメンション', 'ファクトがディメンション行より先に届く。行が届いたら −1 のキーを付け替える'],
        ['照合（リコンシリエーション）', '公開前に、レイヤー間で（そして信頼できるソースとも）行数と合計が一致していなければならない']
      ],
      pitfalls: [
        'raw ファイルを「直すために」編集すること。実際に届いたものからパイプラインを再実行できなくなります。',
        'ファクトからディメンションへの内部結合。新しいコードや綴りの誤ったコードがあるたびに、売上が黙って消えます。',
        'ビジネスキーではなく行全体で重複を除くこと。タイムスタンプが変わった再送注文が、重複として残ってしまいます。',
        'ジョブが完了したかどうかだけを確認すること。成功した実行でも誤った数値を公開することがあります。ステータスだけでなくデータを確認します。'
      ],
      uses: [
        '店舗チェーンや飲食チェーンの、日次の売上・注文・在庫マート。',
        '経理が自分たちの元帳と突き合わせる、あらゆるレポート用テーブル。',
        'データ基盤のテンプレート：ソースシステムごとに raw / staging / mart のフォルダーを 1 つずつ。'
      ],
      interview: [
        { q: 'なぜ raw レイヤーを残すのですか？', a: '受け取ったものの正確な記録だからです。変換のバグが見つかったら、ソースにデータの再送を頼むのではなく、コードを直して raw から staging と mart を再構築します。' },
        { q: 'ファクトの行が、まだディメンションにない商品を参照しています。どうしますか？', a: '合計が正しく保たれるよう不明メンバーのキー（−1）でロードし、チケットかアラートを上げ、ディメンションの行が届いたらキーを付け替えます。ファクトを捨ててはいけません。' },
        { q: 'マートを公開する前に、どんなチェックを実行しますか？', a: 'レイヤー間の行数、主要なメジャーの合計の前レイヤーや信頼できるソースとの比較、null や不明キーがしきい値を超えていないこと、そして最新レコードの鮮度です。' }
      ]
    },
    'de-backfill': {
      facts: [
        ['バックフィル', 'バグ修正、新しい列、新しいソースの追加などの後に、過去の期間についてパイプラインを再実行すること'],
        ['パーティションの上書き', 'パーティション全体を、1 つのアトミックなステップで置き換える（delete + insert、または別の場所に書いてから入れ替え）'],
        ['Write–audit–publish（書き込み・監査・公開）', '新しいデータを見えない場所に書き込み、チェックを実行し、その後で初めて見えるようにする'],
        ['純粋なビルド', 'ある日のビルドはその日の入力だけを読み、副作用がないので、再実行しても同じ出力になる']
      ],
      pitfalls: [
        '過去の日について追記型のジョブを再実行すること。バックフィルした日がすべて二重計上されます。',
        'ビルドの中で「現在」（今日の為替レート、現在のディメンションの値）を使うこと。バックフィルの結果が元の実行と異なる数値になります。',
        '何百日分ものバックフィルを 1 つの巨大なジョブで行うこと。日次ロードと競合し、90 日目で失敗すると後始末が大変です。小さく順序立てたバッチで進めます。',
        '誤った日のデータから作られた下流のテーブル（月次ロールアップ、抽出データ、ML の特徴量）を忘れること。'
      ],
      uses: [
        '変換のバグの後に履歴を修正する。',
        '過去 2 年分について、新しい列やテーブルを埋める。',
        'ソースシステムからの遅延配信や訂正配信の後に、データを再処理する。'
      ],
      interview: [
        { q: '日次ジョブを安全にバックフィルできるようにするには？', a: 'その日の入力だけから 1 つのパーティションを作り、パーティション全体をアトミックに上書きして書き込み、ロジックの中で「現在時刻」を使わないようにします。そうすれば、どの日でも何度でも再実行できます。' },
        { q: 'なぜ公開の後ではなく前に監査するのですか？', a: '入れ替えの後にチェックすると、その間に利用者が誤ったデータを読む可能性があります。ステージング用の場所に書き込み、チェックしてから入れ替えれば、誤ったデータが見えることはありません。' },
        { q: '2 年分をバックフィルしなければなりません。どう実行しますか？', a: '日単位のバッチで、古い順に、日次ジョブがリソース不足にならないよう並列度を制限して実行し、パーティションごとにログを残します。バッチごとに合計を検証し、その後で下流のテーブルを再構築して変更を告知します。' }
      ]
    },
    'de-late-events': {
      facts: [
        ['At-least-once', 'ほとんどのキューやモバイル SDK は確認応答があるまでリトライするので、同じイベントが 2 回届くことがある'],
        ['べき等キー', 'ソースで生成される一意のイベント ID。パイプラインは、すでに見た ID を捨てる'],
        ['重複除去の状態の TTL', '既読 ID は、リトライが起こり得る期間だけ保持する。メモリ ≈ 1 日のイベント数 × ID あたりのバイト数 × 保持日数'],
        ['upsert シンク', 'ウィンドウ（例：1 時間）をキーとする結果は上書きされるので、遅延イベントは訂正になる'],
        ['暫定と確定', 'ストリーミングによる速報値は、バッチの再構築でその日が確定するまで暫定として扱う']
      ],
      pitfalls: [
        'イベント ID ではなく内容（同じユーザー、同じ金額）で重複を除くこと。同じ商品の本当の購入 2 件が 1 件にまとめられてしまいます。',
        'イベント ID をスマートフォンではなくサーバーで生成すること。リトライのたびに新しい ID が付き、重複除去が機能しません。',
        'ウィンドウの結果をシンクに追記すること。訂正のたびに 2 行目が追加され、合計が倍になります。',
        'どの時間帯が確定済みかを示さずに、暫定のダッシュボードを経理の数値と比べること。'
      ],
      uses: [
        'モバイルや Web の分析イベント（購入、ページビュー、サインアップ）。',
        'オフライン中に測定値をバッファし、後でアップロードする IoT センサー。',
        'リトライ付きのメッセージキューから消費する、決済や注文のイベント。'
      ],
      interview: [
        { q: 'at-least-once のストリームから「exactly-once（ちょうど 1 回）」の結果を得るにはどうしますか？', a: '効果をべき等にします。ソースで生成したイベント ID で重複を除き、結果のキーで upsert して書き込みます。配信は繰り返されても、保存される答えは変わりません。' },
        { q: '既読 ID はどのくらいの期間保持すべきですか？', a: '現実的に起こり得る最長のリトライやオフラインの遅延（実測します）より長く、ただし状態はメモリを消費するので上限を設けます。それより古いものは夜間バッチで拾います。' },
        { q: 'ストリーミングがあるのに、なぜ夜間バッチを残すのですか？', a: 'バッチは 1 日全体を一度に見るので、非常に遅れたイベントや TTL を超えた重複も拾えます。ストリーミングは速い暫定値を、バッチは確定値を提供します。' }
      ]
    }
  });
})();
