/* Data Engineering track — Foundations (builder A): what a data pipeline is, ETL vs ELT, files/formats/partitions.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Steps run in order from a fresh stage (jumping replays them instantly), so the end state of every step is
 * the same in playback and fast-forward. Every element id and class is prefixed den-a- (ids get it from
 * the helpers I / hl / api below). CSS: core.css (shared den-a- pieces live there; intermediate.css adds more). */
(function () {
  'use strict';
  var P = 'den-a-';
  var px = function (ids) {
    return (Array.isArray(ids) ? ids : String(ids).trim().split(/\s+/)).filter(Boolean).map(function (i) { return P + i; });
  };
  var I = function (id, x, y, html, o) { return LL.item(P + id, x, y, html, o); };
  var svg = LL.svg;
  var wire = function (id, d, o) { return LL.wire(P + id, d, o); };
  var hl = function (id, html, cls, tag) {
    tag = tag || 'span';
    return '<' + tag + ' id="' + P + id + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + html + '</' + tag + '>';
  };
  /* the player's API with every id prefixed */
  var api = function (a) {
    var w = {};
    ['show', 'hide', 'draw', 'flash', 'add', 'rm', 'css', 'move', 'text', 'set'].forEach(function (k) {
      w[k] = function (ids, p, v) { a[k](px(ids), p, v); };
    });
    w.later = function (ms, fn) { a.later(ms, fn); };
    w.send = function (f, t, label, cls) { a.send(typeof f === 'string' ? P + f : f, typeof t === 'string' ? P + t : t, label, cls); };
    Object.defineProperty(w, 'instant', { get: function () { return a.instant; } });
    return w;
  };
  var lesson = function (o) {
    o.steps = o.steps.map(function (s) {
      var c = {}; Object.keys(s).forEach(function (k) { c[k] = s[k]; });
      c.run = function (a) { s.run(api(a)); };
      return c;
    });
    return o;
  };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* a box with an icon, a title and one value line (id + 'v') */
  var node = function (id, x, y, w, h, icon, title, val, tn) {
    return I(id, x, y, '<div class="den-a-nt"><span class="den-a-ic">' + icon + '</span><b>' + title + '</b></div>' +
      hl(id + 'v', val, 'den-a-nv', 'div'), { w: w, h: h, cls: 'den-a-node ' + tn + ' hidden' });
  };
  /* a table row: cells get ids id + 'c' + k; cols is a CSS grid-template-columns value */
  var row = function (id, x, y, w, cols, cells, tn, head) {
    return I(id, x, y, cells.map(function (c, k) { return hl(id + 'c' + k, c, 'den-a-cell'); }).join(''),
      { w: w, h: 24, cls: 'den-a-row ' + (head ? 'den-a-th ' : '') + (tn || 'gray') + ' hidden', style: 'grid-template-columns:' + cols + ';' });
  };
  var cells = function (a, id, list) { list.forEach(function (c, k) { a.text(id + 'c' + k, c); }); };
  var note = function (id, x, y, w, html, tn) { return I(id, x, y, hl(id + 't', html), { w: w, cls: 'den-a-note ' + (tn || 'amber') + ' hidden' }); };
  var arrow = function (id, x1, y1, x2, y2) { return wire(id, 'M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2); };
  var money = function (cents) { return (cents / 100).toFixed(2); };
  var thousands = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  var S = [];

  /* ======================= 1. What a data pipeline is ======================= */
  var PL_ROWS = [['o1', '12.50'], ['o2', '8.00'], ['o3', 'n/a'], ['o4', '20.25'], ['o5', '4.75'], ['o6', '15.00']];
  var plCents = function (t) { return /^\d+(\.\d+)?$/.test(t) && parseFloat(t) > 0 ? Math.round(parseFloat(t) * 100) : null; };
  var PL_C = PL_ROWS.map(function (r) { return plCents(r[1]); });
  var PL_OK = range(PL_ROWS.length).filter(function (i) { return PL_C[i] !== null; });
  var PL_BAD = range(PL_ROWS.length).filter(function (i) { return PL_C[i] === null; });
  var PL_SUM = PL_OK.reduce(function (s, i) { return s + PL_C[i]; }, 0);
  if (PL_ROWS.length !== 6 || PL_OK.length !== 5 || PL_BAD.join() !== '2' || PL_SUM !== 6050 ||
    PL_OK.length + PL_BAD.length !== PL_ROWS.length) throw new Error('pipelines: data');
  var PL_NX = [16, 176, 336, 496, 656], PL_NW = 128;
  var PL_N = [['📄', 'ソース', 'orders.csv'], ['📥', '抽出', 'ファイルを読む'], ['⚙️', '変換', '検証、セント化'],
    ['📤', 'ロード', 'INSERT'], ['🗄️', 'ウェアハウス', 'orders: 0 行']];
  var plNodes = ids('pl-n', 5), plWires = ids('pl-w', 4), plRows = ids('pl-r', 6);
  var PL_COLS = '44px 1fr 74px 92px';
  var PL_DAYS = ['12-01', '12-02', '12-03', '12-04', '12-05'];
  var plRow = function (a, i, cents, status, tn) { cells(a, 'pl-r' + i, ['<b>' + PL_ROWS[i][0] + '</b>', PL_ROWS[i][1], cents, status]); tone(a, 'pl-r' + i, tn); };

  S.push(lesson({
    level: 'core', id: 'pipelines', title: 'データパイプラインとは', pillar: 'パイプライン', file: 'pipeline.py',
    tag: '<b>データパイプライン</b>は、データを生まれた場所から使われる場所へ運びます。<b>抽出</b>、<b>変換</b>、<b>ロード</b>をスケジュールどおりに、毎回同じ手順で行います。',
    code: [
      'import csv, sqlite3',
      '',
      'def extract(path):                 # E',
      '    with open(path, newline="") as f:',
      '        return list(csv.DictReader(f))',
      '',
      'def to_cents(text):',
      '    try:',
      '        return round(float(text) * 100)',
      '    except ValueError:',
      '        return None             # "n/a"',
      '',
      'def transform(rows):               # T',
      '    out = [(r["id"], to_cents(r["amount"]))',
      '           for r in rows]',
      '    return [o for o in out if o[1]]',
      '',
      'def load(rows, db):                # L',
      '    db.executemany("INSERT INTO orders"',
      '                   " VALUES (?, ?)", rows)',
      '    db.commit()',
      '',
      'def run(day, db):        # daily at 02:00',
      '    raw = extract(f"orders_{day}.csv")',
      '    clean = transform(raw)',
      '    load(clean, db)',
      '    log(day, read=len(raw), ok=len(clean))'
    ].join('\n'),
    html: svg(range(4).map(function (k) { return arrow('pl-w' + k, PL_NX[k] + PL_NW + 3, 44, PL_NX[k + 1] - 4, 44); }).join('')) +
      PL_N.map(function (n, k) { return node('pl-n' + k, PL_NX[k], 14, PL_NW, 60, n[0], n[1], n[2], k === 0 ? 'blue' : 'gray'); }).join('') +
      I('pl-tb', 16, 92, '<span class="region-l">この実行の行 · 2026-12-01</span>', { w: 444, h: 214, cls: 'region hidden' }) +
      row('pl-h', 28, 118, 420, PL_COLS, ['id', '金額（テキスト）', 'cents', 'status'], 'gray', true) +
      PL_ROWS.map(function (r, i) { return row('pl-r' + i, 28, 146 + i * 26, 420, PL_COLS, ['<b>' + r[0] + '</b>', r[1], '–', '読込済み'], 'blue'); }).join('') +
      I('pl-log', 480, 92, '<div class="hd">実行ログ · 2026-12-01</div>' +
        '<div class="field"><i>読み込んだ行</i>' + hl('pl-l0', '–', '', 'b') + '</div>' +
        '<div class="field"><i>除外した行</i>' + hl('pl-l1', '–', '', 'b') + '</div>' +
        '<div class="field"><i>ロードした行</i>' + hl('pl-l2', '–', '', 'b') + '</div>' +
        '', { w: 304, cls: 'card purple hidden' }) +
      I('pl-ck', 480, 246, '✓ 読み込み ' + PL_ROWS.length + ' = ロード ' + PL_OK.length + ' + 除外 ' + PL_BAD.length, { w: 304, cls: 'chip green hidden den-a-cc' }) +
      I('pl-rev', 480, 284, '<div class="den-a-kpi"><small>ダッシュボード · 売上 12-01</small><b>$' + money(PL_SUM) + '</b></div>' +
        '<code class="den-a-sql">SELECT SUM(cents) FROM orders</code>', { w: 304, cls: 'card green hidden' }) +
      I('pl-sl', 16, 316, 'スケジュール · <b>毎日 02:00</b>', { cls: 'label hidden' }) +
      PL_DAYS.map(function (d, k) { return I('pl-d' + k, 16 + k * 88, 340, d + ' ✓', { w: 80, cls: 'chip green hidden den-a-cc' }); }).join('') +
      moral('pl-moral', 398, '抽出 → 変換 → ロードを、スケジュールどおりに、信頼できる件数とともに'),
    steps: [
      { line: 22, say: 'ShopCo の EC サイトは、1 日 1 つの注文 CSV を書き出します。経理チームは、その日の売上を毎朝 8 時までにダッシュボードで見たいと考えています。毎日、誰も手でファイルをコピーせずにです。', run: function (a) {
        a.show(plNodes);
      }, wait: 3000 },
      { line: [2, 3, 4, 23], say: '<b>抽出</b>：ファイルをそのまま読み込みます。6 行が入ってきますが、金額も含めて、値はすべてまだ<b>テキスト</b>です。', run: function (a) {
        a.draw('pl-w0'); tone(a, 'pl-n1', 'green');
        a.show('pl-tb pl-h pl-log');
        plRows.forEach(function (id, i) { a.later(120 * i, function () { a.show(id); }); });
        a.set('pl-l0', String(PL_ROWS.length));
      }, wait: 2800 },
      { line: [6, 7, 8, 9, 10], say: 'o3 行は価格ではなく <b>“n/a”</b> になっています。パイプラインは推測しません。その行を<b>除外</b>し、件数を数えます。（乱れたデータのクレンジングはデータサイエンスのテーマです。パイプラインの役割は、毎回の実行で同じルールを適用することです。）', run: function (a) {
        tone(a, 'pl-n2', 'amber');
        PL_ROWS.forEach(function (r, i) { if (PL_C[i] === null) plRow(a, i, '–', '✗ 除外', 'red'); else plRow(a, i, '–', 'ok', 'blue'); });
        a.set('pl-l1', String(PL_BAD.length));
      }, wait: 3600 },
      { line: [12, 13, 14, 15, 24], say: '<b>変換</b>：各価格を整数の<b>セント</b>に変換します。12.50 → 1250。整数なら正確に合計できますが、浮動小数点数では 1 セント未満の誤差が出ることがあります。', run: function (a) {
        a.draw('pl-w1'); tone(a, 'pl-n2', 'green');
        PL_OK.forEach(function (i) { plRow(a, i, String(PL_C[i]), 'ok', 'blue'); a.flash('pl-r' + i + 'c2', 'changed'); });
      }, wait: 3000 },
      { line: [17, 18, 19, 20, 25], say: '<b>ロード</b>：クリーンな <b>' + PL_OK.length + '</b> 行をウェアハウスのテーブルに挿入し、コミットします。これで誰でもクエリできます。', run: function (a) {
        a.draw('pl-w2 pl-w3'); tone(a, 'pl-n3 pl-n4', 'green');
        PL_OK.forEach(function (i, k) {
          plRow(a, i, String(PL_C[i]), '✓ ロード済み', 'green');
          if (!a.instant && k < 3) a.later(150 * k, function () { a.send('pl-r' + i, 'pl-n4', PL_ROWS[i][0], 'ok'); });
        });
        a.set('pl-n4v', 'orders: ' + PL_OK.length + ' 行');
        a.set('pl-l2', String(PL_OK.length));
      }, wait: 3000 },
      { line: 26, say: '実行のたびに<b>ログ</b>を書き出します：読み込み ' + PL_ROWS.length + ' = ロード ' + PL_OK.length + ' + 除外 ' + PL_BAD.length + '。数が合わなければ行が消えています。そしてチームは、経理より先にそれに気付けます。', run: function (a) {
        a.add('pl-log', 'glow');
        a.show('pl-ck');
      }, wait: 3400 },
      { line: 20, say: 'ダッシュボードはウェアハウスに 1 つのクエリを実行します：SUM(cents) = <b>' + thousands(PL_SUM) + '</b> → <b>$' + money(PL_SUM) + '</b>.', run: function (a) {
        a.rm('pl-log', 'glow');
        a.show('pl-rev');
      }, wait: 2800 },
      { line: 22, say: '<b>スケジューラー</b>が毎晩 02:00 に、前日分を対象に同じコードを実行します。同じ手順、同じチェック、同じログ。これが、誰かが思い出したときに実行するスクリプトではなく、パイプラインである理由です。', run: function (a) {
        a.show('pl-sl');
        PL_DAYS.forEach(function (d, k) { a.later(180 * k, function () { a.show('pl-d' + k); }); });
      }, wait: 3600 },
      { line: [23, 24, 25, 26], say: '自動化され、再現でき、可観測であること。この 3 つが良いパイプラインの条件です。', run: function (a) {
        a.show('pl-moral');
      }, wait: 3600 }
    ]
  }));

  /* ======================= 2. ETL vs ELT ======================= */
  var EL_RAW = [['o1', 12.00, 'USD'], ['o2', 1500, 'JPY'], ['o3', 8.50, 'USD'], ['o4', 3000, 'JPY']];
  var EL_R0 = 0.0065, EL_R1 = 0.0070;
  var elUsd = function (r, rate) { return r[2] === 'JPY' ? r[1] * rate : r[1]; };
  var elSum = function (rate) { return Math.round(EL_RAW.reduce(function (s, r) { return s + elUsd(r, rate); }, 0) * 100) / 100; };
  var EL_T0 = elSum(EL_R0), EL_T1 = elSum(EL_R1);
  if (EL_T0.toFixed(2) !== '49.75' || EL_T1.toFixed(2) !== '52.00' || elUsd(EL_RAW[1], EL_R0).toFixed(2) !== '9.75') throw new Error('etl-elt: data');
  var elAmt = function (r) { return r[2] === 'JPY' ? String(r[1]) : r[1].toFixed(2); };
  var EL_Y = [60, 228];                        /* lane tops */
  var elLane = function (k, label) { return I('el-lane' + k, 16, EL_Y[k], '<span class="region-l">' + label + '</span>', { w: 768, h: 160, cls: 'region hidden' }); };
  var elTable = function (id, x, y, w, title, lines, tn) {
    return I(id, x, y, '<div class="hd">' + title + '</div>' + lines.map(function (l, k) { return hl(id + 'l' + k, l, 'den-a-ln', 'div'); }).join(''),
      { w: w, cls: 'card ' + tn + ' hidden' });
  };
  var elTotal = function (id, x, y, w, head, tn) {
    return I(id, x, y, '<div class="den-a-kpi"><small>' + head + '</small>' + hl(id + 'v', '–', '', 'b') + '</div>' + hl(id + 's', '&nbsp;', 'den-a-sub', 'div'),
      { w: w, cls: 'card ' + tn + ' hidden' });
  };

  S.push(lesson({
    level: 'core', id: 'etl-elt', title: 'ETL と ELT', pillar: 'アーキテクチャ', file: 'etl_elt.py',
    tag: '<b>ETL</b> はデータがウェアハウスに届く前に変換します。<b>ELT</b> は生データを先にロードし、ウェアハウスの中で変換します。そのため、後から<b>変換し直す</b>ことができます。',
    code: [
      'import sqlite3',
      'RAW = [("o1", 12.00, "USD"),',
      '       ("o2", 1500, "JPY"),',
      '       ("o3", 8.50, "USD"),',
      '       ("o4", 3000, "JPY")]',
      'rate = {"USD": 1.0, "JPY": 0.0065}',
      'db = sqlite3.connect(":memory:")',
      '',
      '# ETL: transform in Python, load result',
      'usd = [(i, a * rate[c]) for i, a, c in RAW]',
      'db.execute("CREATE TABLE sales(id, usd)")',
      'db.executemany("INSERT INTO sales"',
      '               " VALUES (?, ?)", usd)',
      '# ELT: load raw rows, transform in SQL',
      'db.execute("CREATE TABLE raw(id, amt, cur)")',
      'db.executemany("INSERT INTO raw"',
      '               " VALUES (?, ?, ?)", RAW)',
      'SQL = ("SELECT SUM(CASE cur WHEN \'JPY\'"',
      '       " THEN amt * ? ELSE amt END)"',
      '       " FROM raw")',
      'def total(r):',
      '    cur = db.execute(SQL, (r,))',
      '    return cur.fetchone()[0]',
      'total(0.0065)            # 49.75',
      '# the JPY rate is corrected to 0.0070:',
      'total(0.0070)     # 52.0: no re-extract'
    ].join('\n'),
    html: svg(
      arrow('el-a0', 132, 117, 160, 117) + arrow('el-a1', 272, 117, 300, 117) + arrow('el-a2', 412, 117, 440, 117) +
      arrow('el-b0', 132, 285, 160, 285) + arrow('el-b1', 272, 285, 300, 285) + arrow('el-b2', 476, 285, 502, 285) + arrow('el-b3', 614, 285, 640, 285)
    ) +
      I('el-rate', 16, 14, 'JPY→USD レート ' + hl('el-rv', String(EL_R0), '', 'b'), { cls: 'chip amber hidden' }) +
      EL_RAW.map(function (r, k) { return I('el-s' + k, 226 + k * 140, 14, r[0] + ' · ' + elAmt(r) + ' ' + r[2], { w: 132, cls: 'chip blue hidden den-a-cc' }); }).join('') +
      elLane(0, 'ETL · 変換してからロード') + elLane(1, 'ELT · 生データをロードしてから変換') +
      node('el-e0', 28, 90, 104, 54, '📥', '抽出', 'from shop', 'gray') +
      node('el-t0', 160, 90, 112, 54, '🐍', '変換', 'Python で', 'gray') +
      node('el-l0', 300, 90, 112, 54, '📤', 'ロード', '結果のみ', 'gray') +
      elTable('el-tb0', 440, 76, 160, 'sales (id, usd)', EL_RAW.map(function (r) { return r[0] + '  ' + elUsd(r, EL_R0).toFixed(2); }), 'green') +
      elTotal('el-k0', 620, 76, 152, 'SUM(usd)', 'green') +
      I('el-p0', 28, 196, '+ 保存量が少ない &nbsp;·&nbsp; + 個人データを早期に削除できる &nbsp;·&nbsp; − 元の金額は失われる', { w: 744, cls: 'label hidden' }) +
      node('el-e1', 28, 258, 104, 54, '📥', '抽出', 'from shop', 'gray') +
      node('el-l1', 160, 258, 112, 54, '📤', 'ロード', '生データのまま', 'gray') +
      elTable('el-tb1', 300, 244, 176, 'raw (id, amt, cur)', EL_RAW.map(function (r) { return r[0] + '  ' + elAmt(r) + ' ' + r[2]; }), 'blue') +
      node('el-t1', 502, 258, 112, 54, '🧮', '変換', 'SQL で', 'gray') +
      elTotal('el-k1', 640, 244, 132, 'USD での SUM', 'green') +
      I('el-p1', 28, 364, '+ 生データが残る &nbsp;·&nbsp; + ルール変更時は SQL を再実行するだけ &nbsp;·&nbsp; − ストレージが増え、生データの保護が必要', { w: 744, cls: 'label hidden' }) +
      moral('el-moral', 398, '生データを残しておけば、ルールが変わっても再実行するだけ'),
    steps: [
      { line: [1, 2, 3, 4, 5], say: '2 つの通貨で支払われた ShopCo の注文が 4 件あります。経理は売上合計を米ドルで知りたいと考えています。作り方は 2 通りあります：<b>ETL</b> と <b>ELT</b> です。', run: function (a) {
        a.show('el-rate el-lane0 el-lane1');
        range(4).forEach(function (k) { a.later(120 * k, function () { a.show('el-s' + k); }); });
      }, wait: 3000 },
      { line: [8, 9], say: '<b>ETL</b>：抽出し、次に<b>パイプライン内で変換</b>します（Python で円をドルに換算）。その後ロードします。', run: function (a) {
        a.show('el-e0 el-t0'); a.draw('el-a0');
        tone(a, 'el-e0', 'green'); tone(a, 'el-t0', 'amber');
        if (!a.instant) a.later(200, function () { a.send('el-s1', 'el-t0', '1500 JPY'); });
      }, wait: 2800 },
      { line: [10, 11, 12], say: 'ウェアハウスが受け取るのは換算後の行だけです：合計 <b>' + EL_T0.toFixed(2) + '</b> USD。小さく整っていますが、元の円の金額は保存されていません。', run: function (a) {
        tone(a, 'el-t0', 'green');
        a.show('el-l0'); tone(a, 'el-l0', 'green'); a.draw('el-a1 el-a2');
        a.show('el-tb0 el-k0'); a.set('el-k0v', EL_T0.toFixed(2)); a.text('el-k0s', 'rate ' + EL_R0 + ' を固定で適用');
      }, wait: 3200 },
      { line: [13, 14, 15, 16], say: '<b>ELT</b>：抽出し、次に<b>生の行をそのまま raw テーブルにロード</b>します。取り込みの途中では何も変更しません。', run: function (a) {
        a.show('el-e1 el-l1 el-tb1'); a.draw('el-b0 el-b1');
        tone(a, 'el-e1 el-l1', 'green');
      }, wait: 2800 },
      { line: [17, 18, 19, 20, 21, 22, 23], say: '次に SQL で<b>ウェアハウス内で変換</b>します。答えは同じ：<b>' + EL_T0.toFixed(2) + '</b>.', run: function (a) {
        a.show('el-t1 el-k1'); a.draw('el-b2 el-b3'); tone(a, 'el-t1', 'green');
        a.set('el-k1v', EL_T0.toFixed(2)); a.text('el-k1s', 'SQL · レート ' + EL_R0);
      }, wait: 2800 },
      { line: 24, say: '1 週間後、経理が円のレートを訂正します： ' + EL_R0 + ' → <b>' + EL_R1.toFixed(4) + '</b>。古いレートで計算した合計はすべて誤りになりました。', run: function (a) {
        a.set('el-rv', EL_R1.toFixed(4)); a.add('el-rate', 'glow');
        tone(a, 'el-k0 el-k1', 'red');
        a.text('el-k0s', '古い'); a.text('el-k1s', '古い');
      }, wait: 3000 },
      { line: [8, 9], say: '<b>ETL</b> は換算後の数値しか残していません。直すには注文を再抽出する必要がありますが、ショップのエクスポートは <b>7 日分</b>の履歴しか保持していません。', run: function (a) {
        a.rm('el-rate', 'glow');
        a.set('el-k0v', '✗'); a.text('el-k0s', '再抽出が必要');
        a.add('el-tb0', 'dim'); tone(a, 'el-t0', 'red');
      }, wait: 3200 },
      { line: 25, say: '<b>ELT</b> は生の行を残しているので、新しいレートで SQL を再実行するだけです：<b>' + EL_T1.toFixed(2) + '</b>。新たな抽出は不要です。', run: function (a) {
        tone(a, 'el-k1', 'green'); a.set('el-k1v', EL_T1.toFixed(2)); a.text('el-k1s', 'SQL を再実行');
        a.add('el-k1', 'glow');
      }, wait: 3000 },
      { line: [8, 13], say: 'どちらが常に正しいわけではありません。ETL はウェアハウスを小さく保ち、個人データを取り込む<b>前に</b>削除できます。ELT は選択肢を残します。多くのチームは生データをロードし、その後レイヤーごとに変換します。', run: function (a) {
        a.rm('el-k1', 'glow');
        a.show('el-p0 el-p1');
      }, wait: 3800 },
      { line: [13, 25], say: '変換をどこで実行するかで、後から何を変えられるかが決まります。', run: function (a) {
        a.show('el-moral');
      }, wait: 3600 }
    ]
  }));

  /* ======================= 3. Files, formats & partitions ======================= */
  var FF_DAYS = ['2026-12-01', '2026-12-02', '2026-12-03'];
  var FF_ROWS = [[1, 0, 1200], [2, 0, 800], [3, 0, 450], [4, 1, 990], [5, 1, 300], [6, 2, 700], [7, 2, 1500], [8, 2, 260]];
  var FF_CSV = 'id,day,amt\n'.length + FF_ROWS.reduce(function (s, r) { return s + (r[0] + ',' + FF_DAYS[r[1]] + ',' + r[2] + '\n').length; }, 0);
  var FF_JSONL = FF_ROWS.reduce(function (s, r) {
    return s + ('{"id": ' + r[0] + ', "day": "' + FF_DAYS[r[1]] + '", "amt": ' + r[2] + '}\n').length;
  }, 0);
  var FF_PICK = 1;                               /* query day: 2026-12-02 */
  var FF_HIT = FF_ROWS.filter(function (r) { return r[1] === FF_PICK; });
  var FF_REV = FF_HIT.reduce(function (s, r) { return s + r[2]; }, 0);
  var FF_PER = FF_DAYS.map(function (d, k) { return FF_ROWS.filter(function (r) { return r[1] === k; }).length; });
  var FF_V = { row: FF_ROWS.length * 3, col: FF_ROWS.length, part: FF_HIT.length };
  if (FF_CSV !== 149 || FF_JSONL !== 346 || FF_REV !== 1290 || FF_PER.join() !== '3,2,3' || FF_V.row !== 24 || FF_V.part !== 2) throw new Error('file-formats: data');
  var FF_COLS = '30px 1fr 58px';
  var ffRows = ids('ff-r', FF_ROWS.length);
  var FF_SQ = 12, FF_G = 48;                      /* square size, row-group pitch */
  var ffSq = function (id, x, y, tn) { return I(id, x, y, '', { w: FF_SQ, h: FF_SQ, cls: 'den-a-sq ' + tn + ' hidden' }); };
  var ffRowSq = [], ffColSq = [];
  FF_ROWS.forEach(function (r, i) { range(3).forEach(function (f) { ffRowSq.push('ff-q' + i + '-' + f); }); });
  range(3).forEach(function (f) { FF_ROWS.forEach(function (r, i) { ffColSq.push('ff-k' + f + '-' + i); }); });
  var ffCard = function (id, x, w, name, snippet, size, tn) {
    return I(id, x, 14, '<div class="hd">' + name + '</div><code class="den-a-snip">' + snippet + '</code>' +
      '<div class="den-a-size">' + size + '</div>', { w: w, h: 98, cls: 'card ' + tn + ' hidden' });
  };
  var ffCount = function (a, k, v) { a.set('ff-c' + k, v); };

  S.push(lesson({
    level: 'core', id: 'file-formats', title: 'ファイル、フォーマット、パーティション', pillar: 'ストレージ', file: 'formats.py',
    tag: 'データがディスク上にどう置かれているかで、その後のすべてのクエリの速さが決まります。<b>行指向</b>ファイル（CSV、JSON Lines）と<b>列指向</b>ファイル（Parquet）、そしてクエリがフォルダーごと読み飛ばせるようにする<b>パーティション</b>です。',
    code: [
      'import csv, io, json',
      'from collections import defaultdict',
      'ROWS = load_orders()   # 8 dicts with',
      '# id, day ("2026-12-01"), amt (1200)',
      'def to_csv(rows):',
      '    buf = io.StringIO()',
      '    w = csv.DictWriter(buf, rows[0].keys(),',
      '                       lineterminator="\\n")',
      '    w.writeheader(); w.writerows(rows)',
      '    return buf.getvalue()',
      '',
      'def to_jsonl(rows):',
      '    return "".join(json.dumps(r) + "\\n"',
      '                   for r in rows)',
      '',
      'len(to_csv(ROWS))     # 149 bytes',
      'len(to_jsonl(ROWS))   # 346: keys repeat',
      '# columnar: one array per column',
      'cols = {k: [r[k] for r in ROWS]',
      '        for k in ROWS[0]}',
      'sum(cols["amt"])      # reads 8 values',
      'parts = defaultdict(list)    # by day',
      'for r in ROWS:',
      '    parts[f"day={r[\'day\']}"].append(r)',
      '# orders/day=2026-12-02/part-0.jsonl',
      'hit = parts["day=2026-12-02"]  # 1 of 3',
      'sum(r["amt"] for r in hit)     # 1290'
    ].join('\n'),
    html: svg() +
      I('ff-tb', 16, 14, '<span class="region-l">注文 8 件</span>', { w: 300, h: 262, cls: 'region hidden' }) +
      row('ff-h', 28, 42, 276, FF_COLS, ['id', 'day', 'amt'], 'gray', true) +
      FF_ROWS.map(function (r, i) { return row('ff-r' + i, 28, 70 + i * 25, 276, FF_COLS, ['<b>' + r[0] + '</b>', FF_DAYS[r[1]], String(r[2])], 'blue'); }).join('') +
      ffCard('ff-f0', 332, 144, 'CSV', 'id,day,amt<br>1,2026-12-01,1200', FF_CSV + ' バイト', 'blue') +
      ffCard('ff-f1', 488, 144, 'JSON Lines', '{"id": 1, "day":<br>&nbsp;"2026-12-01", …}', FF_JSONL + ' バイト', 'purple') +
      ffCard('ff-f2', 644, 140, '列指向', 'amt: 1200 800 …<br>day: 12-01 ×3 …', '型付き・圧縮済み', 'green') +
      I('ff-lay', 332, 124, '<span class="region-l">ディスク上 · 1 マス = 1 つの値</span>', { w: 452, h: 152, cls: 'region hidden' }) +
      I('ff-rl', 344, 154, '行', { w: 46, cls: 'label hidden' }) +
      FF_ROWS.map(function (r, i) {
        return range(3).map(function (f) { return ffSq('ff-q' + i + '-' + f, 396 + i * FF_G + f * 14, 156, 'gray'); }).join('');
      }).join('') +
      ['id', 'day', 'amt'].map(function (n, f) {
        return I('ff-cl' + f, 344, 190 + f * 26, n, { w: 46, cls: 'label hidden' }) +
          FF_ROWS.map(function (r, i) { return ffSq('ff-k' + f + '-' + i, 396 + i * 22, 192 + f * 26, 'gray'); }).join('');
      }).join('') +
      I('ff-cnt', 16, 288, '<div class="hd">SUM(amt) · 読み込んだ値の数</div>' +
        '<div class="den-a-kv"><i>行指向ファイル</i>' + hl('ff-c0', '–', '', 'b') + '</div>' +
        '<div class="den-a-kv"><i>列指向</i>' + hl('ff-c1', '–', '', 'b') + '</div>' +
        '<div class="den-a-kv"><i>列指向 + 1 パーティション</i>' + hl('ff-c2', '–', '', 'b') + '</div>', { w: 300, cls: 'card amber hidden' }) +
      FF_DAYS.map(function (d, k) {
        return I('ff-p' + k, 332 + k * 156, 290, '<div class="den-a-fd">📁 day=' + d + '/</div><div class="den-a-fs">part-0 · ' + FF_PER[k] + ' 行</div>',
          { w: 140, h: 58, cls: 'den-a-folder blue hidden' });
      }).join('') +
      note('ff-nt', 332, 124, 452, 'パーティションキーは<b>利用者の絞り込み方</b>で選びます。日付単位がよく使われます。注文 ID 単位にすると何千もの小さなファイルができ、小さなファイルが大量にあると一覧取得やオープンが遅くなります。', 'amber') +
      moral('ff-moral', 398, 'データは読まれる形で保存する'),
    steps: [
      { line: [2, 3], say: '注文が 8 件あります。同じ行でも、ディスクへの書き方はまったく異なり得ます。そしてその選択が、その後のすべてのクエリの速さを決めます。', run: function (a) {
        a.show('ff-tb ff-h');
        ffRows.forEach(function (id, i) { a.later(90 * i, function () { a.show(id); }); });
      }, wait: 2800 },
      { line: [4, 5, 6, 7, 8, 9, 15], say: '<b>CSV</b>：ヘッダーを 1 回書き、あとはプレーンテキストです。小さく（<b>' + FF_CSV + ' バイト</b>）読みやすいですが、型がありません。“1200” は誰かがパースするまでテキストのままです。', run: function (a) {
        a.show('ff-f0');
      }, wait: 3200 },
      { line: [11, 12, 13, 16], say: '<b>JSON Lines</b>：1 行に 1 オブジェクトです。数値は型を保ち、ネストしたフィールドも入りますが、キーが毎回繰り返されます：<b>' + FF_JSONL + ' バイト</b>。', run: function (a) {
        a.show('ff-f1');
      }, wait: 3000 },
      { line: [4, 11], say: 'どちらも<b>行指向</b>フォーマットで、1 件の注文の値がまとまって並びます。SUM(amt) を計算するには、リーダーは次のすべてをスキャンする必要があります： ' + FF_ROWS.length + ' × 3 = <b>' + FF_V.row + '</b> 個の値。', run: function (a) {
        a.show('ff-lay ff-rl'); a.show(ffRowSq); tone(a, ffRowSq, 'amber');
        a.show('ff-cnt'); ffCount(a, 0, String(FF_V.row));
      }, wait: 3200 },
      { line: [17, 18, 19, 20], say: 'Parquet などの<b>列指向</b>フォーマットは、列ごとに型と圧縮を付けてまとめて保存します。SUM(amt) は amt 列だけを読みます：<b>' + FF_V.col + '</b> 個の値。', run: function (a) {
        a.show('ff-f2');
        ['ff-cl0', 'ff-cl1', 'ff-cl2'].forEach(function (id) { a.show(id); });
        a.show(ffColSq);
        tone(a, ffColSq, 'gray');
        tone(a, ffColSq.filter(function (id) { return id.indexOf('ff-k2-') === 0; }), 'green');
        ffCount(a, 1, String(FF_V.col));
      }, wait: 3400 },
      { line: [21, 22, 23, 24], say: 'ファイルを日付で<b>パーティション分割</b>します。1 日 1 フォルダーで、名前は <b>day=2026-12-01</b> のようにします。フォルダー名は、確認コストがゼロのフィルターのように働きます。', run: function (a) {
        FF_DAYS.forEach(function (d, k) { a.later(150 * k, function () { a.show('ff-p' + k); }); });
        ffRows.forEach(function (id, i) { tone(a, id, ['blue', 'purple', 'amber'][FF_ROWS[i][1]]); });
      }, wait: 3200 },
      { line: [25, 26], say: '2026-12-02 のクエリは <b>3 つのうち 1 フォルダー</b>だけを開き、読む値はわずか <b>' + FF_V.part + '</b> 個です：売上 ' + FF_REV + '。フォルダーを読み飛ばすことを<b>パーティションプルーニング</b>と呼びます。', run: function (a) {
        FF_DAYS.forEach(function (d, k) { if (k === FF_PICK) { tone(a, 'ff-p' + k, 'green'); a.add('ff-p' + k, 'glow'); } else a.add('ff-p' + k, 'dim'); });
        ffRows.forEach(function (id, i) { if (FF_ROWS[i][1] !== FF_PICK) a.add(id, 'dim'); });
        ffCount(a, 2, FF_V.part + ' → ' + FF_REV);
      }, wait: 3400 },
      { line: [21, 24], say: 'パーティションキーは<b>利用者の絞り込み方</b>で選びます。キーが細かすぎると小さなファイルが大量にでき、遅くなります。パイプラインの典型的な失敗です。', run: function (a) {
        a.rm('ff-p' + FF_PICK, 'glow');
        a.hide(['ff-lay', 'ff-rl', 'ff-cl0', 'ff-cl1', 'ff-cl2'].concat(ffRowSq, ffColSq));
        a.show('ff-nt');
      }, wait: 3400 },
      { line: [17, 25], say: 'データは読まれる形で書く：分析には列指向、よく使うフィルターにはパーティション。', run: function (a) {
        a.show('ff-moral');
      }, wait: 3600 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pipelines': {
      facts: [
        ['抽出', 'ソース（ファイル、アプリのデータベース、API）から、変更せずに読み込む'],
        ['変換', 'ルールを適用する：型、単位、フィルター、結合、ビジネス上の定義'],
        ['ロード', '結果をデータウェアハウスのテーブルなどのターゲットに書き込み、コミットする'],
        ['バッチとストリーミング', 'バッチはスケジュールに従ってデータのまとまり（1 日分、1 時間分）を処理し、ストリーミングはイベントが届くたびに処理する']
      ],
      pitfalls: [
        '不正な行を黙って捨てること。件数を数えてログに残し、除外率が急増したらアラートを出します。',
        '金額を浮動小数点数で保存すること。合計が正確になるよう、整数のセントか decimal 型を使います。',
        '1 人がノート PC から実行したときしか動かないパイプライン。ログ付きでスケジューラーに載せます。'
      ],
      uses: [
        'アプリのデータベースからレポート用データウェアハウスへの夜間ロード。',
        '取引先からの CSV エクスポートを 1 つのクリーンなテーブルに集約。',
        '同じクリーンなテーブルを、ダッシュボード、財務レポート、ML モデルに供給。'
      ],
      interview: [
        { q: 'スクリプトをパイプラインにするものは何ですか？', a: 'スケジュールに従って自動で実行され、毎回同じ手順を踏み、再実行しても安全で、何をしたか（読み込み・ロード・除外した行数）を報告するので、失敗に気付けることです。' },
        { q: 'なぜ各段階で行数をログに残すのですか？', a: '最も安上がりな品質チェックだからです。読み込み ≠ ロード + 除外 なら、行が失われたか重複しています。件数の急な変化からは、上流の問題も早く見つかります。' },
        { q: 'パイプラインのどこで検証を行いますか？', a: '抽出の直後、できるだけ早い段階です。不正なデータが、利用者が使うテーブルに届く前に止められます。除外した行は捨てずに、理由を付けて隔離（quarantine）テーブルに送ります。' }
      ]
    },

    'etl-elt': {
      facts: [
        ['ETL', '抽出 → 変換（ウェアハウスの外で） → 結果をロード'],
        ['ELT', '抽出 → 生データをロード → ウェアハウス内で変換（通常は SQL）'],
        ['多層防御', 'よくある ELT の構成：raw（ロードしたまま） → staging（型付け、名前変更） → marts（業務用テーブル）'],
        ['ELT が広まった理由', 'クラウドのデータウェアハウスにより、ストレージが安くなり、SQL の計算資源を簡単にスケールできるようになった']
      ],
      pitfalls: [
        '個人情報を含む生データを、最終テーブルより緩いアクセスルールで保持すること。',
        'レビューされていない SQL 変換が、テストもオーナーもないままウェアハウスに何十個も積み上がること。',
        'ETL で生データを捨て、何か月も後になってルールが誤っていたと気付くこと。'
      ],
      uses: [
        'ELT：定義が頻繁に変わり、履歴を再計算する必要があるプロダクト分析。',
        'ETL：規制対象のシステムから出る前に、個人データをマスキングまたは削除する。',
        'ハイブリッド：取り込み時に軽いクレンジング、重いビジネスロジックはウェアハウスで。'
      ],
      interview: [
        { q: 'ELT ではなく ETL を選ぶのはどんなときですか？', a: 'データが着地する前にフィルターやマスキングが必要なとき（プライバシー規則）、ターゲットが重い変換を実行できないとき、または生データが巨大で小さな集計だけが必要なときです。' },
        { q: '生データを残しておく主な利点は何ですか？', a: 'ルールの変更やバグ修正があったときに、もう履歴を持っていないかもしれないソースに戻らずに、変換を再実行できることです。' },
        { q: 'ELT の変換を保守しやすく保つにはどうしますか？', a: 'Git でバージョン管理し、レイヤーごとに整理し、各モデルにオーナーを決め、not-null、一意キー、行数チェックなどのテストを追加します。' }
      ]
    },

    'file-formats': {
      facts: [
        ['CSV', 'プレーンテキスト、ヘッダー行あり、型やネストはなし。読みやすいが壊れやすい（カンマ、引用符、文字コード）'],
        ['JSON Lines', '1 行に 1 つの JSON オブジェクト。数値やネストを保持するが、キーを毎回繰り返す'],
        ['Parquet / ORC', '列指向で型付き・圧縮済み。リーダーは必要な列と行グループだけを取得する'],
        ['Hive 形式のパーティション', '<code>day=2026-12-02/</code> のようなフォルダー。エンジンはフィルターに一致し得ないフォルダーを読み飛ばす']
      ],
      pitfalls: [
        'カーディナリティの高いキー（ユーザー ID、注文 ID）でパーティション分割し、何百万もの小さなファイルを作ること。',
        'パーティションキーではない列で絞り込み、プルーニングを期待すること。',
        '型を直さずに CSV を読み込み、“007” が 7 になったり、日付がテキストになったりすること。'
      ],
      uses: [
        '生のエクスポートを CSV や JSON Lines で取り込み、分析用に Parquet へ変換する。',
        'データレイクとレイクハウス：オブジェクトストレージ上で日付ごとにパーティション分割された Parquet ファイル。',
        'クエリコストの削減：多くのエンジンはスキャンしたバイト数で課金するので、プルーニングでコストを節約できる。'
      ],
      interview: [
        { q: 'なぜ列指向フォーマットは分析で速いのですか？', a: '分析クエリは、多くの行のうち少数の列を読みます。列指向ファイルは列ごとにまとめて保存するので、リーダーは他の列を読み飛ばせます。また、似た値が並ぶのでよく圧縮できます。' },
        { q: 'パーティションプルーニングとは何ですか？', a: 'クエリがパーティションキーで絞り込むと、エンジンは一致するフォルダーだけを読み、残りは一切開きません。' },
        { q: 'パーティションキーはどう選びますか？', a: 'ほとんどのクエリが絞り込みに使う列で、値の種類が適度な数のものを使います。そうすれば各パーティションに十分な量のデータが入ります。多くの場合はイベントの日付です。' }
      ]
    }
  });
})();
