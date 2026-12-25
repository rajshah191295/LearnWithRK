/* Analytics Engineering track: Foundations lessons (level 'core').
 * Also defines window.AEN, a small toolkit shared by intermediate.js, advanced.js and realworld.js
 * (core.js is always loaded first). Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every lesson has one draw(a, k) function that paints the full picture of step k, so jumping lands on the
 * same picture as playback. Every class and id starts with aen- (CSS: core.css and the level files).
 * People, companies and figures are fictional examples (Hoshi Tea, an online tea shop in Japan). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------------- shared toolkit ---------------- */
  var K = window.AEN = {};
  K.TONES = 'gray blue green red amber purple';
  K.MARKS = 'aen-hi aen-bad aen-ok aen-new aen-dim';
  K.tone = function (a, ids, t) { a.rm(ids, K.TONES); if (t) a.add(ids, t); };
  K.mark = function (a, ids, m) { a.rm(ids, K.MARKS); if (m) a.add(ids, m); };
  K.wire = function (a, ids, on) { if (on) a.add(ids, 'drawn'); else a.rm(ids, 'drawn'); };
  K.on = function (a, ids, on, c) { if (on) a.add(ids, c); else a.rm(ids, c); };
  K.range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  K.ids = function (p, n) { return K.range(n).map(function (k) { return p + k; }); };
  K.comma = function (n) { return (n < 0 ? '−' : '') + String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  K.yen = function (n) { return (n < 0 ? '−' : '') + '¥' + K.comma(Math.abs(n)); };
  K.moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  K.note = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'aen-note hidden' }); };
  K.say = function (a, id, t, html) { a.show(id); K.tone(a, id, t); a.text(id + 't', html); };
  /* paint: show exactly `shown` out of `all` (arrays of ids) */
  K.paint = function (a, all, shown) {
    var off = all.filter(function (id) { return shown.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (shown.length) a.show(shown);
  };
  K.cell = function (w, html, al, id) {
    return '<span class="aen-c' + (al ? ' ' + al : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + html + '</span>';
  };
  /* a table card: cols = [[label, width, 'r'?]], rows = arrays of cell html; row ids id-r<i>, cell ids id-r<i>-<j> */
  K.tbl = function (id, x, y, w, title, cols, rows, o) {
    o = o || {};
    var head = '<div class="aen-tr aen-th">' + cols.map(function (c) { return K.cell(c[1], c[0], c[2]); }).join('') + '</div>';
    var body = rows.map(function (r, i) {
      return '<div class="aen-tr" id="' + id + '-r' + i + '">' + r.map(function (v, j) {
        return K.cell(cols[j][1], v, cols[j][2], id + '-r' + i + '-' + j);
      }).join('') + '</div>';
    }).join('');
    return I(id, x, y, '<div class="hd">' + title + '</div>' + head + body, { w: w, cls: 'card aen-tbl ' + (o.tone || 'gray') + ' hidden' });
  };
  K.box = function (id, x, y, w, head, body, o) {
    o = o || {};
    return I(id, x, y, (head ? '<div class="hd">' + head + '</div>' : '') + body, { w: w, h: o.h, cls: 'card aen-box ' + (o.tone || 'gray') + ' ' + (o.cls || '') + ' hidden' });
  };
  K.node = function (id, x, y, w, html, tone) { return I(id, x, y, html, { w: w, cls: 'aen-node ' + (tone || 'gray') + ' hidden' }); };
  K.steps = function (list, draw) {
    return list.map(function (s, k) { return { line: s[0], say: s[1], wait: s[2] || 3600, run: function (a) { draw(a, k); } }; });
  };

  var S = [];

  /* ======================= 1. The analytics engineer role ======================= */
  var R_GROSS = 5030000, R_TEST = 200000, R_REFUND = 220000;
  var R_VAL = [R_GROSS - R_TEST, R_GROSS - R_REFUND, R_GROSS];   /* Sales, Finance, Marketing on raw data */
  var R_NET = R_GROSS - R_TEST - R_REFUND;
  if (R_VAL.join() !== '4830000,4810000,5030000' || R_NET !== 4610000) throw new Error('ae-role: data');
  var R_DASH = ['営業ダッシュボード', '経理ダッシュボード', 'マーケティングダッシュボード'];
  var rDash = K.ids('aen-r-d', 3), rW = K.ids('aen-r-w', 8), rLane = K.ids('aen-r-l', 3);
  var R_ALL = ['aen-r-src', 'aen-r-raw', 'aen-r-mdl', 'aen-r-n', 'aen-r-kit', 'aen-r-moral'].concat(rDash, rLane);
  var rDraw = function (a, k) {
    var shown = ['aen-r-src', 'aen-r-raw'];
    if (k >= 1) shown = shown.concat(rDash);
    if (k >= 3) shown.push('aen-r-mdl');
    if (k >= 6) shown = shown.concat(rLane); else if (k >= 2) shown.push('aen-r-n');
    if (k >= 7) shown.push('aen-r-kit');
    if (k >= 8) shown.push('aen-r-moral');
    K.paint(a, R_ALL, shown);
    K.wire(a, 'aen-r-w0', true);
    K.wire(a, 'aen-r-w1 aen-r-w2 aen-r-w3', k >= 1 && k < 5);
    K.wire(a, 'aen-r-w4', k >= 3);
    K.wire(a, 'aen-r-w5 aen-r-w6 aen-r-w7', k >= 5);
    a.css('aen-r-rules', 'display', k >= 4 ? 'block' : 'none');
    a.text('aen-r-mv', k >= 4 ? K.yen(R_NET) : '–');
    rDash.forEach(function (id, i) {
      a.text(id + 'v', k >= 5 ? K.yen(R_NET) : K.yen(R_VAL[i]));
      K.tone(a, id, k >= 5 ? 'green' : 'red');
    });
    K.on(a, rDash, k === 3 || k === 4, 'aen-dim');
    K.on(a, 'aen-r-l1', k === 7, 'glow');
    if (k === 2) K.say(a, 'aen-r-n', 'amber', '営業はテスト注文 <b>' + K.yen(R_TEST) + '</b> を除外します。経理は返金 <b>' + K.yen(R_REFUND) +
      '</b> を差し引きます。マーケティングはどちらもしません。同じテーブルに、3つのルールです。');
    if (k === 3 || k === 4) K.say(a, 'aen-r-n', 'blue', 'モデルはバージョン管理され、コードのようにレビューされ、スケジュールに従って作り直されます。');
    if (k === 5) K.say(a, 'aen-r-n', 'green', '定義が1つなら数字も1つ: 3つのダッシュボードすべてで <b>' + K.yen(R_NET) + '</b> です。');
    if (k === 4) a.flash('aen-r-mdl');
  };
  S.push({
    level: 'core', id: 'ae-role', title: 'アナリティクスエンジニアの役割', pillar: '役割', file: 'role.sql', lang: 'sql',
    tag: 'アナリストは同じ生テーブルから<b>3つの異なる売上の数字</b>を得ていました。アナリティクスエンジニアは、ルールを<b>テスト済みの1つのモデル</b>に書くことでそれを解決します。',
    code: [
      '-- Sales dashboard',
      'SELECT SUM(amount) FROM raw.orders',
      'WHERE is_test = FALSE;              -- 4,830,000',
      '-- Finance dashboard',
      'SELECT SUM(amount) - SUM(refund)',
      'FROM raw.orders;                    -- 4,810,000',
      '-- Marketing dashboard',
      'SELECT SUM(amount) FROM raw.orders; -- 5,030,000',
      '',
      '-- The analytics engineer builds ONE model',
      'CREATE TABLE marts.fct_orders AS',
      'SELECT order_id, customer_id, order_date,',
      '       amount - refund AS net_amount',
      'FROM raw.orders',
      'WHERE is_test = FALSE;',
      '',
      '-- Every dashboard reads the same table',
      'SELECT SUM(net_amount)',
      'FROM marts.fct_orders;              -- 4,610,000'
    ].join('\n'),
    html: svg(
      wire('aen-r-w0', 'M 170 115 L 193 115') +
      wire('aen-r-w1', 'M 390 100 L 633 59') + wire('aen-r-w2', 'M 390 115 L 633 129') + wire('aen-r-w3', 'M 390 130 L 633 199') +
      wire('aen-r-w4', 'M 390 115 L 413 115') +
      wire('aen-r-w5', 'M 610 100 L 633 59') + wire('aen-r-w6', 'M 610 115 L 633 129') + wire('aen-r-w7', 'M 610 130 L 633 199')) +
      K.box('aen-r-src', 20, 40, 150, 'ソース', '<div class="aen-li">アプリの DB</div><div class="aen-li">決済</div><div class="aen-li">CRM</div>', { h: 150, tone: 'gray' }) +
      K.box('aen-r-raw', 195, 40, 195, 'raw.orders',
        '<div class="aen-f"><i>金額</i><b>' + K.yen(R_GROSS) + '</b></div>' +
        '<div class="aen-f"><i>テスト注文</i><b>' + K.yen(R_TEST) + '</b></div>' +
        '<div class="aen-f"><i>返金</i><b>' + K.yen(R_REFUND) + '</b></div>', { h: 150, tone: 'amber' }) +
      K.box('aen-r-mdl', 415, 40, 195, 'fct_orders',
        '<div class="aen-f"><i>純額</i><b id="aen-r-mv">–</b></div><div id="aen-r-rules"><div class="aen-li">✓ テスト注文なし</div><div class="aen-li">✓ 返金を差し引き</div></div>', { h: 150, tone: 'green' }) +
      rDash.map(function (id, i) {
        return I(id, 635, 30 + i * 70, '<div class="hd">' + R_DASH[i] + '</div><b id="' + id + 'v">–</b>', { w: 150, h: 58, cls: 'card aen-r-dash red hidden' });
      }).join('') +
      K.note('aen-r-n', 20, 270, 760) +
      K.box('aen-r-l0', 20, 262, 240, 'データエンジニア', '<div class="aen-b">データを取り込む: インジェスト、パイプライン、ストレージ、基盤。</div>', { h: 118, tone: 'gray' }) +
      K.box('aen-r-l1', 280, 262, 240, 'アナリティクスエンジニア', '<div class="aen-b">データを形づくる: モデル、テスト、ドキュメント、指標の定義。</div>' +
        '<div class="aen-r-kit hidden" id="aen-r-kit">SQL · git · コードレビュー · テスト · ドキュメント</div>', { h: 118, tone: 'green' }) +
      K.box('aen-r-l2', 540, 262, 240, 'アナリスト', '<div class="aen-b">データを使う: 問い、ダッシュボード、インサイト、意思決定。</div>', { h: 118, tone: 'blue' }) +
      K.moral('aen-r-moral', 398, 'アナリティクスエンジニアリングは、生データを信頼でき再利用できるテーブルに変える'),
    steps: K.steps([
      [[], 'データは<b>ソース</b>(アプリの DB、決済、CRM)から、ウェアハウスの<b>生テーブル</b>に届きます。それを確実に届けるのはデータエンジニアの仕事です。'],
      [[0, 1, 2, 3, 4, 5, 6, 7], '3つのチームが「売上」を求めて <b>raw.orders</b> に問い合わせ、<b>3つの異なる数字</b>を得ます。'],
      [[2, 4, 7], 'わざとまちがえた人はいません。テスト注文と返金について、クエリごとに<b>独自のルール</b>があるのです。', 3800],
      [[9], '<b>アナリティクスエンジニア</b>は、生データとそれを使う人の間に立ち、生テーブルを<b>きれいにモデル化されたテーブル</b>に変えます。'],
      [[10, 11, 12, 13, 14], 'モデルはルールを<b>一度だけ</b>書き下します: テスト注文なし、返金は差し引き。純売上は <b>' + K.yen(R_NET) + '</b>。'],
      [[16, 17, 18], 'どのダッシュボードも <b>fct_orders</b> を読むので、すべて<b>同じ数字</b>を表示します。'],
      [[], '3つの役割、1つの流れ: データエンジニアがデータを<b>取り込み</b>、アナリティクスエンジニアが<b>形づくり</b>、アナリストが問いに答えるために<b>使います</b>。', 4000],
      [[10, 11, 12, 13, 14], 'アナリティクスエンジニアはソフトウェアエンジニアのように働きますが、対象は <b>SQL モデル</b>です: バージョン管理、コードレビュー、テスト、ドキュメント。'],
      [[], '仕事を一言で: 生データを、人が<b>信頼して再利用できる</b>テーブルに変えること。', 3800]
    ], rDraw)
  });

  /* ======================= 2. Warehouse, lake or lakehouse ======================= */
  var L_HD = ['ウェアハウス', 'レイク', 'レイクハウス'];
  var L_TONE = ['blue', 'amber', 'purple'];
  var L_PROP = ['保存するもの', 'スキーマ', '得意なこと', '注意点'];
  var L_TXT = [
    ['マネージドなデータベースのテーブル', '書き込み時: データはまずテーブルに合う必要がある', '高速な SQL、BI、統制されたレポート', '計算コスト。生ファイルや ML には不向き'],
    ['安価なオブジェクトストレージのあらゆるファイル', '読み込み時: クエリするときに形を決める', '生の履歴、ログ、画像、ML の学習', 'カタログがないと「沼」になる'],
    ['ファイル + オープンなテーブルフォーマット', '書き込み時。ファイルの上で強制される', '1つのデータのコピーで SQL も ML も', '運用・調整する部品が増える']
  ];
  var L_WORK = [['経理の月末ダッシュボード', 0], ['3年分の生のクリックストリーム', 1], ['同じ最新データで BI と ML', 2]];
  if (L_TXT.length !== 3 || L_TXT.some(function (r) { return r.length !== L_PROP.length; })) throw new Error('lake-house: data');
  var lCol = K.ids('aen-l-c', 3), lWk = K.ids('aen-l-w', 3);
  var lProp = [];
  lCol.forEach(function (c) { K.range(4).forEach(function (p) { lProp.push(c + 'p' + p); }); });
  var L_ALL = lCol.concat(lWk, ['aen-l-n', 'aen-l-moral']);
  var lDraw = function (a, k) {
    var shown = lCol.slice();
    if (k >= 6) shown = shown.concat(lWk.slice(0, k >= 7 ? 3 : 2));
    if (k === 3 || k === 4 || k === 5) shown.push('aen-l-n');
    if (k >= 8) shown.push('aen-l-moral');
    K.paint(a, L_ALL, shown);
    var vis = function (c, p) {
      if (k >= 5) return true;
      if (c === 0) return k >= 1 && p < 2;
      if (c === 1) return (k >= 2 && p < 2) || (k >= 3 && p === 3);
      return k >= 4 && p < 2;
    };
    K.range(3).forEach(function (c) {
      K.range(4).forEach(function (p) { a.css('aen-l-c' + c + 'p' + p, 'visibility', vis(c, p) ? 'visible' : 'hidden'); });
      K.on(a, lCol[c], (k === 1 && c === 0) || ((k === 2 || k === 3) && c === 1) || (k === 4 && c === 2), 'glow');
    });
    if (k === 3) K.say(a, 'aen-l-n', 'amber', '<b>データの沼</b>: 何千ものファイル、オーナーなし、合意したフォーマットなし、どのコピーが正しいか誰にもわからない状態です。');
    if (k === 4) K.say(a, 'aen-l-n', 'purple', '<b>Apache Iceberg</b>、<b>Delta Lake</b>、<b>Apache Hudi</b> などのオープンなテーブルフォーマットは、ただのファイルにトランザクション、スキーマ変更、タイムトラベルを加えます。');
    if (k === 5) K.say(a, 'aen-l-n', 'gray', 'スキーマ・オン・ライトは不正なデータを早く見つけます。スキーマ・オン・リードはすべてを残しますが、読む側がみな混乱に対処する必要があります。');
    lWk.forEach(function (id, i) { if (k === 6 + (i === 2 ? 1 : 0)) a.flash(id); });
  };
  S.push({
    level: 'core', id: 'lake-house', title: 'ウェアハウス、レイク、レイクハウス?', pillar: 'ストレージ', file: 'stores.sql', lang: 'sql',
    tag: '分析データの3つの置き場所。<b>何を保存するか</b>と<b>いつスキーマを適用するか</b>が違います。その上でのモデリング作業は同じです。',
    code: [
      '-- Warehouse: schema on WRITE',
      'CREATE TABLE sales.orders (',
      '  order_id   INT PRIMARY KEY,',
      '  amount_jpy INT,',
      '  ordered_at TIMESTAMP);',
      '-- Lake: files first, schema on READ',
      '-- lake/clicks/2026/12/24/part-0001.json',
      'SELECT event, COUNT(*)',
      "FROM read_json('lake/clicks/2026/*/*/*.json')",
      'GROUP BY event;',
      '-- Lakehouse: a table format on top of the files',
      'CREATE TABLE lake.orders',
      'USING iceberg',
      'AS SELECT * FROM staging_orders;'
    ].join('\n'),
    html:
      lCol.map(function (id, c) {
        return K.box(id, 20 + c * 260, 18, 240, L_HD[c], L_PROP.map(function (p, j) {
          return '<div class="aen-p" id="' + id + 'p' + j + '"><i>' + p + '</i><span>' + L_TXT[c][j] + '</span></div>';
        }).join(''), { h: 262, tone: L_TONE[c] });
      }).join('') +
      lWk.map(function (id, i) {
        var c = L_WORK[i][1];
        return I(id, 40 + c * 260, 292, L_WORK[i][0], { w: 200, cls: 'aen-chip ' + L_TONE[c] + ' hidden' });
      }).join('') +
      K.note('aen-l-n', 20, 330, 760) +
      K.moral('aen-l-moral', 398, '置き場所は変わっても、モデリングの仕事は変わらない'),
    steps: K.steps([
      [[], '分析データのよくある3つの置き場所: <b>ウェアハウス</b>、<b>レイク</b>、<b>レイクハウス</b>。違いは、何を保存するかと<b>いつスキーマを適用するか</b>です。'],
      [[0, 1, 2, 3, 4], '<b>ウェアハウス</b>はテーブルを保存します。スキーマは<b>書き込み時</b>に適用され、行は読み込む前にテーブルに合っている必要があります。'],
      [[5, 6, 7, 8, 9], '<b>レイク</b>は、あらゆる種類のファイルを安価なオブジェクトストレージに保存します。スキーマは<b>読み込み時</b>、つまりクエリするときに適用されます。'],
      [[5, 6], '自由には代償があります。カタログ、オーナー、フォーマットがないと、レイクは<b>データの沼</b>になります。'],
      [[10, 11, 12, 13], '<b>レイクハウス</b>はレイクのファイルをそのまま使い、<b>オープンなテーブルフォーマット</b>を加えます。するとファイルが信頼できるテーブルのように振る舞います。', 4000],
      [[], 'それぞれに得意な場面と弱点があります。'],
      [[], '各ワークロードを最適な場所へ: 経理のダッシュボードは<b>ウェアハウス</b>へ、何年分もの生のクリックストリームは<b>レイク</b>へ。'],
      [[], 'データサイエンティストと BI が、コピーせずに同じ最新データを使うなら: <b>レイクハウス</b>です。'],
      [[], 'アナリティクスエンジニアの仕事は3つとも同じです: <b>SQL で生データをきれいなテーブルにモデル化すること</b>。今では3つすべてを1つで提供する基盤も多くあります。', 4000]
    ], lDraw)
  });

  /* ======================= 3. ELT vs ETL ======================= */
  var E_RAW = 1200000, E_DAYS = 365, E_HOURS = E_DAYS * 24;
  if (E_HOURS !== 8760) throw new Error('elt-etl: data');
  var eBox = ['aen-e-x0', 'aen-e-t0', 'aen-e-l0', 'aen-e-x1', 'aen-e-l1', 'aen-e-t1'];
  var E_ALL = eBox.concat(['aen-e-lab0', 'aen-e-lab1', 'aen-e-q', 'aen-e-o0', 'aen-e-o1', 'aen-e-n', 'aen-e-moral']);
  var eDraw = function (a, k) {
    var shown = ['aen-e-lab0', 'aen-e-lab1', 'aen-e-x0', 'aen-e-x1'];
    if (k >= 1) shown.push('aen-e-t0', 'aen-e-l0');
    if (k >= 3) shown.push('aen-e-l1');
    if (k >= 4) shown.push('aen-e-t1');
    if (k >= 5) shown.push('aen-e-q', 'aen-e-o0');
    if (k >= 6) shown.push('aen-e-o1');
    if (k === 2 || k === 7) shown.push('aen-e-n');
    if (k >= 8) shown.push('aen-e-moral');
    K.paint(a, E_ALL, shown);
    K.wire(a, 'aen-e-w0 aen-e-w1', k >= 1);
    K.wire(a, 'aen-e-w3', k >= 3);
    K.wire(a, 'aen-e-w4', k >= 4);
    K.wire(a, 'aen-e-w2', k >= 5);
    K.wire(a, 'aen-e-w5', k >= 6);
    K.on(a, 'aen-e-t0', k === 1, 'glow');
    K.on(a, 'aen-e-l1', k === 3, 'glow');
    K.on(a, 'aen-e-t1', k === 4, 'glow');
    if (k === 2) K.say(a, 'aen-e-n', 'gray', 'ETL は、ウェアハウスのストレージと計算が<b>高価で固定</b>だった時代には理にかなっていました。できるだけ少なく読み込んだのです。');
    if (k === 7) K.say(a, 'aen-e-n', 'amber', 'データが届く<b>前に</b>変える必要があるとき、たとえば個人データのマスキングでは、今も ETL が合います。ELT では生テーブルに厳しいアクセス制御が必要です。');
    if (k === 5) a.flash('aen-e-o0');
    if (k === 6) a.flash('aen-e-o1');
  };
  S.push({
    level: 'core', id: 'elt-etl', title: 'ELT と ETL', pillar: 'パイプライン', file: 'pipelines.sql', lang: 'sql',
    tag: 'ETL は読み込む<b>前に</b>データを変換します。ELT は生データを先に読み込み、<b>ウェアハウスの中で</b>変換するので、細かいデータが捨てられません。',
    code: [
      '-- ETL: transform BEFORE load, outside the warehouse',
      '-- app_db -> job sums sales per day -> load',
      '-- the warehouse only sees daily_sales (365 rows)',
      '',
      '-- ELT: load raw FIRST, transform INSIDE',
      '-- app_db -> raw.orders (1,200,000 rows)',
      'CREATE VIEW daily_sales AS',
      'SELECT CAST(ordered_at AS DATE) AS day,',
      '       SUM(amount_jpy) AS revenue_jpy',
      'FROM raw.orders',
      'GROUP BY CAST(ordered_at AS DATE);',
      '',
      '-- New question: revenue per hour?',
      '-- ETL: change the job, extract history again',
      '-- ELT: one more model on the raw rows',
      'CREATE VIEW hourly_sales AS',
      "SELECT DATE_TRUNC('hour', ordered_at) AS hour,",
      '       SUM(amount_jpy) AS revenue_jpy',
      'FROM raw.orders',
      "GROUP BY DATE_TRUNC('hour', ordered_at);"
    ].join('\n'),
    html: svg(
      wire('aen-e-w0', 'M 160 85 L 208 85') + wire('aen-e-w1', 'M 380 85 L 428 85') + wire('aen-e-w2', 'M 600 85 L 638 85') +
      wire('aen-e-w3', 'M 160 245 L 208 245') + wire('aen-e-w4', 'M 380 245 L 428 245') + wire('aen-e-w5', 'M 600 245 L 638 245')) +
      I('aen-e-lab0', 20, 16, 'ETL · 抽出 → 変換 → 読み込み', { cls: 'aen-e-lane hidden' }) +
      I('aen-e-lab1', 20, 176, 'ELT · 抽出 → 読み込み → 変換', { cls: 'aen-e-lane hidden' }) +
      K.box('aen-e-x0', 20, 40, 140, '抽出', '<div class="aen-b">アプリの DB から注文を読む</div>', { h: 90 }) +
      K.box('aen-e-t0', 210, 40, 170, '変換', '<div class="aen-b">別のサーバーが日別の売上を合計する</div>', { h: 90, tone: 'amber' }) +
      K.box('aen-e-l0', 430, 40, 170, '読み込み', '<div class="aen-f"><i>daily_sales</i><b>' + K.comma(E_DAYS) + '</b></div><div class="aen-b">行がウェアハウスに</div>', { h: 90, tone: 'blue' }) +
      K.box('aen-e-x1', 20, 200, 140, '抽出', '<div class="aen-b">アプリの DB から注文を読む</div>', { h: 90 }) +
      K.box('aen-e-l1', 210, 200, 170, '生のまま読み込み', '<div class="aen-f"><i>raw.orders</i><b>' + K.comma(E_RAW) + '</b></div><div class="aen-b">行、そのまま</div>', { h: 90, tone: 'blue' }) +
      K.box('aen-e-t1', 430, 200, 170, '変換', '<div class="aen-b">ウェアハウス内の SQL モデルが daily_sales を作る</div>', { h: 90, tone: 'green' }) +
      K.box('aen-e-o0', 640, 40, 140, '時間別は?', '<div class="aen-b">細かいデータはもうない: ジョブを変えて再抽出</div>', { h: 90, tone: 'red' }) +
      K.box('aen-e-o1', 640, 200, 140, '時間別は?', '<div class="aen-b">新しいモデルを1つ: <b>' + K.comma(E_HOURS) + '</b> 行(時間別)</div>', { h: 90, tone: 'green' }) +
      I('aen-e-q', 640, 150, '新しい問い', { w: 140, cls: 'aen-chip amber hidden' }) +
      K.note('aen-e-n', 20, 312, 760) +
      K.moral('aen-e-moral', 398, '生のまま読み込み、ウェアハウスで変換し、履歴を残す'),
    steps: K.steps([
      [[0, 4], 'どちらもソースシステムからウェアハウスへデータを移します。違いは<b>どこで変換するか</b>です。'],
      [[0, 1, 2], '<b>ETL</b> では別のサーバーが、読み込む<b>前に</b>データを変換します。ウェアハウスに届くのは完成した結果だけ: 日別の <b>' + E_DAYS + '</b> 行です。'],
      [[0, 1, 2], 'この設計は、ウェアハウスが貴重な資源だった時代のものです。'],
      [[4, 5], '<b>ELT</b> では生データを<b>先に</b>読み込みます: 注文の ' + K.comma(E_RAW) + ' 行すべてが、そのままウェアハウスに届きます。'],
      [[6, 7, 8, 9, 10], 'そのあと SQL モデルでウェアハウスの<b>中で</b>変換します。ここがアナリティクスエンジニアの本拠地です。'],
      [[12, 13], '新しい問いが来ます: <b>時間別の売上</b>。ETL は細かいデータを捨てたので、ジョブを変え、履歴を<b>再抽出</b>する必要があります。', 4000],
      [[14, 15, 16, 17, 18, 19], 'ELT は生の行を残しているので、<b>モデルを1つ足すだけ</b>です: すでにあるデータから時間別の ' + K.comma(E_HOURS) + ' 行を作ります。'],
      [[], 'ETL は終わっていません。今も合う仕事があります。', 4000],
      [[], '安価なクラウドストレージで ELT が標準になりました: すべてを生のまま読み込み、テスト済みの SQL モデルで形づくります。']
    ], eDraw)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ae-role': {
      facts: [
        ['アナリティクスエンジニア', 'アナリストやツールが信頼できる、きれいでテスト済み、ドキュメントつきのデータモデルを作る'],
        ['モデル', 'テーブルやビューとして保存した SQL クエリ。スケジュールに従ってソースから作り直される'],
        ['マート', 'ダッシュボードが読む、ビジネス向けのテーブル(ファクトとディメンション)'],
        ['信頼できる唯一の情報源', '数字ごとに合意した1つの定義。すべてのレポートが使う']
      ],
      pitfalls: [
        '各ダッシュボードが独自のフィルターで生テーブルに問い合わせ、数字がずれていく。',
        'SQL モデルを使い捨てのスクリプト扱いし、レビューもテストもバージョン管理もしない。',
        '人が実際に尋ねる問いから始めず、誰も頼んでいないモデルを作る。'
      ],
      uses: [
        'コピペされた多数のダッシュボードクエリを、1つの売上モデルに置き換える。',
        '経理やプロダクトのチームと一緒に、指標の定義に責任を持つ。',
        'SQL の変更を、ダッシュボードに届く前にプルリクエストでレビューする。'
      ],
      interview: [
        { q: 'アナリティクスエンジニアは、データエンジニアやデータアナリストとどう違いますか?', a: 'データエンジニアはデータを確実に基盤へ取り込み、アナリストはデータを使ってビジネスの問いに答えます。アナリティクスエンジニアはその間に立ち、生テーブルをきれいでテスト済み、ドキュメントつきのモデルと共通の指標定義に変えます。' },
        { q: '2つのダッシュボードで売上が違います。まず何をしますか?', a: '各クエリのルール(フィルター、返金、テスト注文、タイムゾーン)を書き出し、ビジネスのオーナーと1つの定義に合意し、それをモデルとして一度だけ作り、両方のダッシュボードをそこに向けます。' }
      ]
    },
    'lake-house': {
      facts: [
        ['スキーマ・オン・ライト', 'データは保存前に、テーブルの列と型に合っている必要がある'],
        ['スキーマ・オン・リード', 'ファイルはそのまま保存し、構造はクエリ時に適用する'],
        ['オブジェクトストレージ', 'あらゆる種類・サイズのファイル向けの、安価で耐久性のあるストレージ'],
        ['オープンなテーブルフォーマット', 'Iceberg、Delta Lake、Hudi: ファイルにトランザクション、スキーマ、タイムトラベルを与えるメタデータ']
      ],
      pitfalls: [
        'カタログ、オーナー、命名ルールなしでレイクにファイルを放り込む(「沼」)。',
        '実際に動かすワークロードではなく、流行で基盤を選ぶ。',
        '同じデータを3つのシステムにコピーし、コピー同士がずれていく。'
      ],
      uses: [
        '厳しいスキーマとアクセス制御を持つウェアハウスでの経理レポート。',
        '再処理や ML のため、何年分もの生イベントをレイクに安く保管する。',
        'コピーなしで、1つのレイクハウスのテーブル上で BI とデータサイエンスを動かす。'
      ],
      interview: [
        { q: 'レイクハウスはデータレイクに何を加えますか?', a: 'ファイルの上にテーブルフォーマットを加えます: トランザクション、スキーマの強制と進化、タイムトラベル。するとファイルが、SQL エンジンと ML ツールが共有できる信頼できるテーブルのように振る舞います。' },
        { q: 'ウェアハウスがあっても、生データをレイクに置くのはどんなときですか?', a: '生のクリックストリーム、ログ、画像のように、大きく、めったにクエリされない、または半構造化のデータで、高速な SQL より安価な保管と再処理が大事なときです。' }
      ]
    },
    'elt-etl': {
      facts: [
        ['ETL', '抽出・変換・読み込み: ウェアハウスに届く前にデータを形づくる'],
        ['ELT', '抽出・読み込み・変換: 生データを読み込み、ウェアハウス内の SQL で形づくる'],
        ['生データ層', '届いたままのソースデータ。いつでもモデルを作り直せる'],
        ['リプレイ', 'ロジック変更のあと、生の履歴からモデルを作り直すこと']
      ],
      pitfalls: [
        'マスキングもアクセス制御もなしに個人データを生のまま読み込む。',
        '読み込み中の変換が強すぎて、元の細かいデータが失われる。',
        '保存期間のルールもコストの確認もなく、生データを永遠に残す。'
      ],
      uses: [
        'マネージドなコネクターでアプリのテーブルを生のまま読み込み、SQL でモデル化する。',
        'カードや個人情報の項目を、届く前に途中でマスキングする(ETL 方式)。',
        'モデルのバグを直したあと、1年分の履歴を作り直す。'
      ],
      interview: [
        { q: 'なぜ分析では ELT が標準になったのですか?', a: 'クラウドウェアハウスは安価なストレージと伸縮する計算を分けているので、すべてを生のまま読み込んでも安く済みます。ウェアハウス内の SQL で変換すれば細かいデータが残り、ロジックをレビューでき、どのモデルも履歴から作り直せます。' },
        { q: '今でも ETL が正しい選択になる例を挙げてください。', a: 'データが届く前にクリーニングやマスキングが必要なときです。たとえばプライバシーのルールが適用される個人データやカードデータ、またはストリームが大きすぎて生のまま保存できないときです。' }
      ]
    }
  });
})();
