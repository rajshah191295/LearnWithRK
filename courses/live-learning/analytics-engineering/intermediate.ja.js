/* Analytics Engineering track: Intermediate lessons (level 'mid').
 * Uses window.AEN (the toolkit defined in core.js, which always loads first).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every lesson has one draw(a, k) function that paints the full picture of step k, so jumping lands on the
 * same picture as playback. Every class and id starts with aen- (CSS: intermediate.css).
 * People, companies and figures are fictional examples (Hoshi Tea, an online tea shop in Japan). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire, K = window.AEN;
  var S = [];

  /* ======================= 1. Staging, intermediate, marts ======================= */
  var G_COLX = [15, 220, 425, 630], G_W = 155, G_H = 54;
  var G_LAYER = ['ソース', 'ステージング', '中間', 'マート'];
  /* id, column, y, name, small text */
  var G_NODE = [
    ['s0', 0, 62, 'shop.orders', '生、届いたまま'], ['s1', 0, 142, 'pay.payments', '生、届いたまま'], ['s2', 0, 222, 'crm.customers', '生、届いたまま'],
    ['t0', 1, 62, 'stg_orders', '名前変更 · 型変換'], ['t1', 1, 142, 'stg_payments', '名前変更 · 型変換'], ['t2', 1, 222, 'stg_customers', '名前変更 · 型変換'],
    ['i0', 2, 102, 'int_orders_paid', '結合 · 絞り込み'],
    ['m0', 3, 102, 'fct_orders', 'ダッシュボード用'], ['m1', 3, 222, 'dim_customers', 'ダッシュボード用']
  ];
  var G_EDGE = [['s0', 't0'], ['s1', 't1'], ['s2', 't2'], ['t0', 'i0'], ['t1', 'i0'], ['i0', 'm0'], ['t2', 'm1']];
  /* run order of the models (sources are not built): a topological sort over the edges */
  var gOrder = (function () {
    var indeg = {}, out = [], q, n;
    G_NODE.forEach(function (r) { indeg[r[0]] = 0; });
    G_EDGE.forEach(function (e) { indeg[e[1]]++; });
    q = G_NODE.filter(function (r) { return !indeg[r[0]]; }).map(function (r) { return r[0]; });
    while (q.length) {
      n = q.shift(); if (n.charAt(0) !== 's') out.push(n);
      G_EDGE.forEach(function (e) { if (e[0] === n && !--indeg[e[1]]) q.push(e[1]); });
    }
    return out;
  })();
  var gDown = (function () {          /* every model downstream of stg_orders */
    var seen = [], st = ['t0'];
    while (st.length) { var n = st.pop(); G_EDGE.forEach(function (e) { if (e[0] === n && seen.indexOf(e[1]) < 0) { seen.push(e[1]); st.push(e[1]); } }); }
    return seen;
  })();
  if (gOrder.join() !== 't0,t1,t2,i0,m1,m0' || gDown.join() !== 'i0,m0') throw new Error('layers-dag: data');
  var gId = function (n) { return 'aen-g-' + n; };
  var gAt = function (n) { var r = G_NODE.filter(function (x) { return x[0] === n; })[0]; return { x: G_COLX[r[1]], y: r[2] }; };
  var gNodes = G_NODE.map(function (r) { return gId(r[0]); });
  var gLab = K.ids('aen-g-h', 4), gWire = K.ids('aen-g-w', G_EDGE.length);
  var G_ALL = gNodes.concat(gLab, ['aen-g-n', 'aen-g-moral']);
  var gShownAt = function (n, k) {
    var c = n.charAt(0);
    if (c === 's') return true;
    if (c === 't') return k >= (n === 't0' ? 1 : 2);
    if (c === 'i') return k >= 3;
    return k >= 4;
  };
  var gDraw = function (a, k) {
    var shown = ['aen-g-h0'];
    G_NODE.forEach(function (r) { if (gShownAt(r[0], k)) shown.push(gId(r[0])); });
    if (k >= 1) shown.push('aen-g-h1');
    if (k >= 3) shown.push('aen-g-h2');
    if (k >= 4) shown.push('aen-g-h3');
    if (k <= 7) shown.push('aen-g-n'); else shown.push('aen-g-moral');
    K.paint(a, G_ALL, shown);
    G_EDGE.forEach(function (e, i) { K.wire(a, gWire[i], gShownAt(e[1], k)); });
    G_NODE.forEach(function (r) {
      var id = gId(r[0]), c = r[0].charAt(0);
      var t = c === 's' ? 'gray' : c === 't' ? 'blue' : c === 'i' ? 'purple' : 'green';
      if (k === 6) t = r[0] === 't0' ? 'amber' : gDown.indexOf(r[0]) >= 0 ? 'red' : t;
      K.tone(a, id, t);
      K.on(a, id, k === 6 && r[0] !== 't0' && gDown.indexOf(r[0]) < 0, 'aen-dim');
      K.on(a, id, k === 6 && gDown.indexOf(r[0]) >= 0, 'glow');
      a.css(id + 'o', 'display', k === 5 && c !== 's' ? 'inline-block' : 'none');
    });
    if (k === 0) K.say(a, 'aen-g-n', 'gray', '生テーブルはソースシステムの名前と型のままです: <b>user_id</b>、テキストで保存された <b>total</b>、UTC のタイムスタンプ。これを直接使ってダッシュボードを作るべきではありません。');
    if (k === 1) K.say(a, 'aen-g-n', 'blue', '<b>ステージング</b>: ソーステーブル1つにつきモデル1つ。名前を変え、型を変換し、明らかな乱れを直します。結合やビジネスルールは<b>まだ入れません</b>。');
    if (k === 2) K.say(a, 'aen-g-n', 'blue', 'すべてのソーステーブルに専用のステージングモデルができるので、プロジェクトの残りの部分はもう生テーブルに触れません。');
    if (k === 3) K.say(a, 'aen-g-n', 'purple', '<b>中間</b>モデルは結合と絞り込みをします。ここでは、実際に支払われた注文と、その返金です。再利用できる手順で、ユーザーには見せません。');
    if (k === 4) K.say(a, 'aen-g-n', 'green', '<b>マート</b>は、ダッシュボードが読むビジネス向けのテーブルです: ファクト(<b>fct_</b>)とディメンション(<b>dim_</b>)。');
    if (k === 5) K.say(a, 'aen-g-n', 'gray', 'モデル同士はテーブル名ではなく <b>ref()</b> で互いを指します。ツールはその呼び出しを読んでこのグラフ(<b>DAG</b>)を描き、 ' + gOrder.length + ' 個のモデルを安全な順番で作ります。');
    if (k === 6) K.say(a, 'aen-g-n', 'amber', '<b>stg_orders</b> を変えると、下流にあるモデルがグラフで正確にわかります: 作り直して確認するのは <b>' + gDown.length + '</b> 個のモデルだけです。');
    if (k === 7) K.say(a, 'aen-g-n', 'gray', '<b>ref()</b> はスキーマも選びます: 開発中は自分のサンドボックス(<b>dev_mika</b>)を、本番では <b>analytics</b> を指します。同じコードで、2つの場所。');
    if (k === 6) a.flash(gId('t0'));
  };
  S.push({
    level: 'mid', id: 'layers-dag', title: 'ステージング、中間、マート', pillar: 'モデリング', file: 'models.sql', lang: 'sql',
    tag: 'dbt 方式のプロジェクトは、モデルをそれぞれ1つの役割を持つ<b>層</b>に分け、<b>ref()</b> でツールが順に作れるグラフにつなぎます。',
    code: [
      '-- models/staging/stg_orders.sql',
      'SELECT id                 AS order_id,',
      '       user_id            AS customer_id,',
      '       CAST(total AS INT) AS amount_jpy,',
      '       created_at         AS ordered_at',
      "FROM {{ source('shop', 'orders') }}",
      '',
      '-- models/intermediate/int_orders_paid.sql',
      'SELECT o.*, p.refunded_jpy',
      "FROM {{ ref('stg_orders') }} o",
      "JOIN {{ ref('stg_payments') }} p USING (order_id)",
      "WHERE p.status = 'paid'",
      '',
      '-- models/marts/fct_orders.sql',
      'SELECT order_id, customer_id, ordered_at,',
      '       amount_jpy - refunded_jpy AS net_amount_jpy',
      "FROM {{ ref('int_orders_paid') }}",
      '',
      "-- dev:  ref('stg_orders') -> dev_mika.stg_orders",
      "-- prod: ref('stg_orders') -> analytics.stg_orders"
    ].join('\n'),
    html: svg(G_EDGE.map(function (e, i) {
      var f = gAt(e[0]), t = gAt(e[1]);
      return wire(gWire[i], 'M ' + (f.x + G_W) + ' ' + (f.y + G_H / 2) + ' L ' + (t.x - 3) + ' ' + (t.y + G_H / 2));
    }).join('')) +
      gLab.map(function (id, c) { return I(id, G_COLX[c], 26, G_LAYER[c], { w: G_W, cls: 'aen-g-lab hidden' }); }).join('') +
      G_NODE.map(function (r) {
        var p = gAt(r[0]), o = gOrder.indexOf(r[0]);
        return I(gId(r[0]), p.x, p.y, '<span class="aen-badge aen-g-ord" id="' + gId(r[0]) + 'o">' + (o + 1) + '</span>' + r[3] + '<small>' + r[4] + '</small>',
          { w: G_W, h: G_H, cls: 'aen-node gray hidden' });
      }).join('') +
      K.note('aen-g-n', 20, 300, 760) +
      K.moral('aen-g-moral', 398, '各層の役割は1つ。ref() がモデルをグラフにする'),
    steps: K.steps([
      [[5], 'データは、ショップ、決済、CRM の各システムが渡したままの<b>生のソーステーブル</b>としてウェアハウスに届きます。'],
      [[0, 1, 2, 3, 4, 5], '最初の層は<b>ステージング</b>です。ソーステーブル1つの、良い名前と型を持つ薄くきれいなコピーです。'],
      [[0, 1, 2, 3, 4, 5], '決済と顧客も同じ扱いです: <b>stg_payments</b> と <b>stg_customers</b>。'],
      [[7, 8, 9, 10, 11], '<b>中間</b>層はステージングモデルを組み合わせます。<b>ref()</b> に注目: モデルはテーブルではなく別のモデルを指しています。', 3800],
      [[13, 14, 15, 16], '<b>マート</b>層には、人が実際に使うテーブルがあります: <b>fct_orders</b> と <b>dim_customers</b>。'],
      [[9, 10, 16], '依存関係がすべて <b>ref()</b> で書かれているので、作る順番は自動で決まります: ステージングが先、マートが最後。', 4000],
      [[1, 2, 3, 4], 'グラフは、変更をマージする前に「これを変えると何が壊れる?」にも答えます。', 3800],
      [[18, 19], '1つのプロジェクト、複数の環境: 各自がプライベートなスキーマで作り、レビュー済みのコードだけが本番に届きます。', 3800],
      [[], '層に分けると、各モデルが小さくレビューしやすくなります。グラフのおかげで、プロジェクト全体を作れて説明もできます。']
    ], gDraw)
  });

  /* ======================= 2. Facts, dimensions and grain ======================= */
  /* order, line, product_key, qty, net_jpy */
  var F_ROWS = [[101, 1, 1, 2, 2400], [101, 2, 3, 1, 4800], [102, 1, 2, 1, 1500], [103, 1, 1, 1, 1200], [103, 2, 2, 2, 3000], [104, 1, 3, 1, 4800]];
  var F_PROD = [[1, '煎茶', 'お茶'], [2, 'ほうじ茶', 'お茶'], [3, '急須', '茶器']];
  var F_SHIP = 500;
  var fCat = function (cat) {
    return F_ROWS.filter(function (r) { return F_PROD[r[2] - 1][2] === cat; }).reduce(function (s, r) { return s + r[4]; }, 0);
  };
  var F_TEA = fCat('お茶'), F_WARE = fCat('茶器');
  var F_ORDERS = F_ROWS.map(function (r) { return r[0]; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).length;
  var F_SHIP_BAD = F_ROWS.length * F_SHIP, F_SHIP_OK = F_ORDERS * F_SHIP;
  if (F_TEA !== 8100 || F_WARE !== 9600 || F_ORDERS !== 4 || F_SHIP_BAD !== 3000 || F_SHIP_OK !== 2000) throw new Error('star-schema: data');
  var fRow = K.ids('aen-s-f-r', F_ROWS.length);
  var F_ALL = ['aen-s-f', 'aen-s-g', 'aen-s-dd', 'aen-s-dp', 'aen-s-dc', 'aen-s-res', 'aen-s-n', 'aen-s-moral'];
  var fDraw = function (a, k) {
    var shown = ['aen-s-f'];
    if (k >= 1) shown.push('aen-s-g');
    if (k >= 3) shown.push('aen-s-dp');
    if (k >= 4) shown.push('aen-s-dd', 'aen-s-dc');
    if (k >= 5) shown.push('aen-s-res');
    if (k >= 2 && k <= 7) shown.push('aen-s-n');
    if (k >= 8) shown.push('aen-s-moral');
    K.paint(a, F_ALL, shown);
    K.wire(a, 'aen-s-w0', k >= 3);
    K.wire(a, 'aen-s-w1 aen-s-w2', k >= 4);
    F_ROWS.forEach(function (r, i) {
      var m = '';
      if (k === 1 && r[0] === 101) m = 'aen-hi';
      if (k === 5 && r[2] === 3) m = 'aen-new';
      if (k === 6 && (r[1] === 2)) m = 'aen-bad';
      K.mark(a, fRow[i], m);
    });
    K.on(a, 'aen-s-g', k === 1, 'glow');
    if (k === 2) K.say(a, 'aen-s-n', 'blue', '<b>ファクト</b>は足し合わせる数字です: <b>quantity</b> と <b>net_jpy</b>。<b>_key</b> の列は、イベントを説明するディメンションを指します。');
    if (k === 3) K.say(a, 'aen-s-n', 'purple', '<b>dim_product</b> は商品1つにつき1行です。商品名とカテゴリは一度だけ書かれ、注文明細ごとにコピーされません。');
    if (k === 4) K.say(a, 'aen-s-n', 'purple', '<b>いつ</b>(dim_date)と<b>誰が</b>(dim_customer)を加えると<b>スタースキーマ</b>になります: 中央に1つのファクト、その周りにディメンション。');
    if (k === 5) K.say(a, 'aen-s-n', 'green', '問いは結合と GROUP BY になります: お茶 <b>' + K.yen(F_TEA) + '</b>、茶器 <b>' + K.yen(F_WARE) + '</b>。');
    if (k === 6) K.say(a, 'aen-s-n', 'red', 'ここで誰かが、注文の送料 <b>' + K.yen(F_SHIP) + '</b> を全明細にコピーして合計します: <b>' + K.yen(F_SHIP_BAD) + '</b>。送料を払った注文は ' + F_ORDERS + ' 件だけなので、正しくは <b>' + K.yen(F_SHIP_OK) + '</b>。');
    if (k === 7) K.say(a, 'aen-s-n', 'green', '注文レベルのファクトは<b>注文の粒度</b>のテーブルに置きます(fct_orders: ' + F_ORDERS + ' 行、 ' + K.yen(F_SHIP_OK) + ')。1つのファクトテーブルに2つの粒度を混ぜてはいけません。');
    if (k === 5) a.flash('aen-s-res');
  };
  S.push({
    level: 'mid', id: 'star-schema', title: 'ファクト、ディメンション、粒度', pillar: 'モデリング', file: 'star.sql', lang: 'sql',
    tag: '<b>スタースキーマ</b>は、測定できるイベントをファクトテーブルに、説明をディメンションに置きます。最初に決めるのは<b>粒度</b>、つまり1行が何を意味するかです。',
    code: [
      '-- Grain: one row per order line',
      'CREATE TABLE fct_order_lines (',
      '  order_id     INT,',
      '  line_no      INT,',
      '  product_key  INT,  -- dim_product',
      '  date_key     INT,  -- dim_date',
      '  customer_key INT,  -- dim_customer',
      '  quantity     INT,  -- fact',
      '  net_jpy      INT   -- fact',
      ');',
      'CREATE TABLE dim_product (',
      '  product_key INT, name TEXT, category TEXT);',
      '',
      'SELECT p.category, SUM(f.net_jpy) AS net_jpy',
      'FROM fct_order_lines f',
      'JOIN dim_product p USING (product_key)',
      'GROUP BY p.category;',
      '',
      '-- Order-level facts live at order grain',
      'CREATE TABLE fct_orders (order_id INT, shipping_jpy INT);'
    ].join('\n'),
    html: svg(
      wire('aen-s-w0', 'M 558 90 L 582 90') + wire('aen-s-w1', 'M 222 75 L 242 75') + wire('aen-s-w2', 'M 222 215 L 242 215')) +
      K.tbl('aen-s-f', 245, 30, 310, 'fct_order_lines', [['注文', 50], ['明細', 40], ['商品', 50, 'r'], ['数量', 40, 'r'], ['純額', 70, 'r']],
        F_ROWS.map(function (r) { return [r[0], r[1], r[2], r[3], K.yen(r[4])]; }), { tone: 'blue' }) +
      I('aen-s-g', 245, 246, '粒度: 注文明細1つにつき1行', { w: 310, cls: 'aen-chip amber hidden' }) +
      K.box('aen-s-dd', 20, 30, 200, 'dim_date', '<div class="aen-li">日付 · 月</div><div class="aen-li">曜日 · 年度</div>', { h: 110, tone: 'purple' }) +
      K.box('aen-s-dc', 20, 170, 200, 'dim_customer', '<div class="aen-li">都道府県</div><div class="aen-li">プラン · 初回注文</div>', { h: 110, tone: 'purple' }) +
      K.tbl('aen-s-dp', 585, 30, 200, 'dim_product', [['キー', 26, 'r'], ['名前', 62], ['カテゴリ', 62]],
        F_PROD.map(function (p) { return [p[0], p[1], p[2]]; }), { tone: 'purple' }) +
      K.box('aen-s-res', 585, 170, 200, 'カテゴリ別の純額',
        '<div class="aen-f"><i>お茶</i><b>' + K.yen(F_TEA) + '</b></div><div class="aen-f"><i>茶器</i><b>' + K.yen(F_WARE) + '</b></div>', { h: 110, tone: 'green' }) +
      K.note('aen-s-n', 20, 300, 760) +
      K.moral('aen-s-moral', 398, 'まず粒度を宣言する。ファクトは測り、ディメンションは説明する'),
    steps: K.steps([
      [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], '<b>ファクトテーブル</b>はビジネスのイベントを記録します。このテーブルには <b>' + F_ROWS.length + '</b> 行の注文明細(注文 <b>' + F_ORDERS + '</b> 件分)があります。'],
      [[0], 'どの列より先に<b>粒度</b>、つまり1行の意味を決めます。注文 101 には明細が2つあるので、<b>2行</b>あります。', 3800],
      [[4, 5, 6, 7, 8], '各列は、ディメンションへの<b>キー</b>か、足し合わせられる<b>メジャー</b>のどちらかです。'],
      [[10, 11], '<b>ディメンション</b>はイベントに登場するものを説明します: 何が売れたか。'],
      [[4, 5, 6], 'ディメンションを増やすと、いつ、誰がにも答えられます。その形がパターンの名前の由来です。'],
      [[13, 14, 15, 16], '「カテゴリ別の純売上は?」と聞けば、答えは簡単な結合と GROUP BY です。', 3800],
      [[0], 'よくある失敗: <b>別の粒度</b>に属するファクト。', 4200],
      [[18, 19], '解決策は、正しい粒度の2つ目のファクトテーブルです。', 4000],
      [[], 'まず粒度、次にファクトとディメンション。合計のまちがいの多くは、誰も書き留めなかった粒度から生まれます。']
    ], fDraw)
  });

  /* ======================= 3. Data tests ======================= */
  /* order_id, customer_id, status, amount */
  var T_ROWS = [[201, 'c1', 'paid', 3200], [202, 'c2', 'paid', 1800], [203, 'c99', 'paid', 2500], [205, 'c3', 'payed', 4100], [205, 'c3', 'payed', 4100], [null, 'c2', 'paid', 900], [206, 'c1', 'refunded', 1500]];
  var T_CUST = ['c1', 'c2', 'c3'], T_OK = ['paid', 'refunded', 'cancelled'];
  var T_TEST = [
    ['unique', 'order_id', function (r) { return r[0] !== null && T_ROWS.filter(function (x) { return x[0] === r[0]; }).length > 1; }],
    ['not_null', 'order_id', function (r) { return r[0] === null; }],
    ['accepted_values', 'status', function (r) { return T_OK.indexOf(r[2]) < 0; }],
    ['relationships', 'customer_id', function (r) { return T_CUST.indexOf(r[1]) < 0; }]
  ];
  var tBad = T_TEST.map(function (t) { return T_ROWS.map(function (r, i) { return t[2](r) ? i : -1; }).filter(function (i) { return i >= 0; }); });
  if (tBad.map(function (b) { return b.length; }).join() !== '2,1,2,1') throw new Error('data-tests: data');
  var tRow = K.ids('aen-t-tb-r', T_ROWS.length), tCard = K.ids('aen-t-c', 4);
  var T_ALL = ['aen-t-tb', 'aen-t-d0', 'aen-t-d1', 'aen-t-d2', 'aen-t-n', 'aen-t-moral'].concat(tCard);
  var tDraw = function (a, k) {
    var shown = ['aen-t-tb'].concat(tCard);
    if (k >= 6) shown.push('aen-t-d0', 'aen-t-d1', 'aen-t-d2');
    if (k >= 5 && k <= 7) shown.push('aen-t-n');
    if (k >= 8) shown.push('aen-t-moral');
    K.paint(a, T_ALL, shown);
    K.wire(a, 'aen-t-w0 aen-t-w1', k >= 6);
    var ran = Math.min(k, 4);         /* tests 1..ran have run */
    T_TEST.forEach(function (t, i) {
      var run = k >= 5 || i < ran, warn = k >= 7 && i === 2;
      K.tone(a, tCard[i], !run ? 'gray' : warn ? 'amber' : 'red');
      a.text(tCard[i] + 'b', !run ? '未実行' : (warn ? '警告 · ' : '失敗 · ') + tBad[i].length + (tBad[i].length > 1 ? ' 行' : ' 行'));
      K.on(a, tCard[i], k === i + 1, 'glow');
    });
    T_ROWS.forEach(function (r, j) {
      var focus = k >= 1 && k <= 4 ? tBad[k - 1] : [];
      var any = k >= 5 && tBad.some(function (b) { return b.indexOf(j) >= 0; });
      K.mark(a, tRow[j], focus.indexOf(j) >= 0 || any ? 'aen-bad' : '');
    });
    K.tone(a, 'aen-t-d0', k >= 6 ? 'red' : 'blue');
    a.text('aen-t-d1s', 'スキップ');
    a.text('aen-t-d2s', '昨日のデータ');
    if (k === 5) K.say(a, 'aen-t-n', 'gray', 'テストはただの<b>不正な行を返す SELECT</b> です。0行なら合格、1行でもあれば不合格。ここでは4つのテストすべてが何かを見つけました。');
    if (k === 6) K.say(a, 'aen-t-n', 'red', 'ビルドは失敗したモデルで止まります: <b>fct_orders はスキップ</b>されるので、ダッシュボードには今日のまちがった数字ではなく、昨日の正しい数字が残ります。');
    if (k === 7) K.say(a, 'aen-t-n', 'amber', 'すべてのルールでラインを止める必要はありません。新しいステータス値は確認する価値はあっても、障害ではありません: <b>severity: warn</b> にすれば、警告を出してビルドは続きます。');
  };
  S.push({
    level: 'mid', id: 'data-tests', title: '不正なデータを捕まえるテスト', pillar: '品質', file: 'schema.yml', lang: 'yaml',
    tag: '4つの小さな<b>データテスト</b>(unique、not null、accepted values、relationships)が、不正な行の大半をダッシュボードに届く<b>前に</b>捕まえます。',
    code: [
      'models:',
      '  - name: stg_orders',
      '    columns:',
      '      - name: order_id',
      '        data_tests:',
      '          - unique',
      '          - not_null',
      '      - name: status',
      '        data_tests:',
      '          - accepted_values:',
      "              values: ['paid', 'refunded', 'cancelled']",
      '              config:',
      '                severity: warn',
      '      - name: customer_id',
      '        data_tests:',
      '          - relationships:',
      "              to: ref('stg_customers')",
      '              field: customer_id',
      '',
      '# unique compiles to roughly:',
      '#   SELECT order_id FROM stg_orders',
      '#   GROUP BY order_id HAVING COUNT(*) > 1'
    ].join('\n'),
    html: svg(wire('aen-t-w0', 'M 500 286 L 527 286') + wire('aen-t-w1', 'M 640 286 L 667 286')) +
      K.tbl('aen-t-tb', 20, 20, 350, 'stg_orders · 昨夜', [['order_id', 70, 'r'], ['顧客', 70], ['status', 80], ['金額', 70, 'r']],
        T_ROWS.map(function (r) { return [r[0] === null ? '<span class="aen-x">NULL</span>' : r[0], r[1], r[2], K.yen(r[3])]; }), { tone: 'gray' }) +
      tCard.map(function (id, i) {
        return I(id, 390, 20 + i * 58, '<span class="aen-t-nm"><b>' + T_TEST[i][0] + '</b> · ' + T_TEST[i][1] + '</span><span class="aen-badge" id="' + id + 'b">未実行</span>',
          { w: 390, h: 46, cls: 'card aen-t-card gray hidden' });
      }).join('') +
      K.node('aen-t-d0', 390, 262, 110, 'stg_orders', 'blue') +
      I('aen-t-d1', 530, 262, 'fct_orders<small id="aen-t-d1s">スキップ</small>', { w: 110, cls: 'aen-node gray aen-dim hidden' }) +
      I('aen-t-d2', 670, 262, 'ダッシュボード<small id="aen-t-d2s">昨日のデータ</small>', { w: 110, cls: 'aen-node green hidden' }) +
      K.note('aen-t-n', 20, 322, 760) +
      K.moral('aen-t-moral', 398, '「良いデータ」の意味を書き下し、ビルドに確認させる'),
    steps: K.steps([
      [[0, 1], '昨夜 <b>stg_orders</b> が作り直され、新しい行が ' + T_ROWS.length + ' 行入りました。一見、問題なさそうです。'],
      [[3, 4, 5], 'order_id の <b>unique</b>: 注文 <b>205</b> が2回出てきます。二重に読み込まれた行は、その売上を2倍にしてしまいます。'],
      [[3, 4, 6], 'order_id の <b>not_null</b>: ある行には<b>ID がまったくない</b>ので、どのテーブルとも結合できません。'],
      [[7, 8, 9, 10], 'status の <b>accepted_values</b>: <b>「payed」</b>はビジネスが知らないステータスです。<b>paid</b> で絞り込むと、黙って落とされます。', 3800],
      [[13, 14, 15, 16, 17], '<b>relationships</b>: 顧客 <b>c99</b> は stg_customers に存在しません。結合するとこの注文が失われます。', 3800],
      [[19, 20, 21], '各テストは、ルールを破る行を探すクエリにコンパイルされます。', 3800],
      [[], 'ビルドの中でテストを動かせば、失敗が下流のすべてを守ります。', 4000],
      [[11, 12], '各テストの <b>severity</b> を、ビジネスが許容できる程度に合わせましょう。', 4000],
      [[], 'テストはデータの契約です。まずはすべての主キーと外部キーに、この4つから始めましょう。']
    ], tDraw)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'layers-dag': {
      facts: [
        ['ステージングモデル', 'ソーステーブル1つにつき1つ: 名前変更、型変換、軽いクリーニング、結合なし'],
        ['中間モデル', '再利用できる結合とビジネスロジック。ユーザーには公開しない'],
        ['マート', 'BI ツールが読む、ビジネス向けのファクトとディメンション'],
        ['ref()', '別のモデルを指す。ツールはこれで依存関係のグラフを作り、スキーマを選ぶ'],
        ['DAG', '有向非巡回グラフ: モデルがノード、ref() の呼び出しが辺。循環はない']
      ],
      pitfalls: [
        'マートの中で生テーブルを結合し、同じクリーニングのロジックが多くのモデルにコピーされる。',
        'ref() ではなくスキーマ名を直書きし、開発環境や作る順番が壊れる。',
        '中間層が、誰も再利用しない使い捨てのモデル数百個に膨らむ。'
      ],
      uses: [
        'プルリクエストを出す前に、変更の下流への影響を確認する。',
        '本番には触れずに、開発者ごとにプライベートな開発スキーマを用意する。',
        '新しいソースを、ステージングモデルとそのテストを足すだけで取り込む。'
      ],
      interview: [
        { q: 'そもそもなぜステージング層が必要なのですか?', a: 'プロジェクトの残りの部分をソースシステムから切り離すためです。名前、型、癖を一度だけ直すので、ソースが変わっても、生テーブルを使っていた全モデルではなく、ステージングモデル1つを直せば済みます。' },
        { q: 'テーブル名を書く代わりに ref() を使うと何が得られますか?', a: 'ツールが依存関係を知るので、モデルを順番に作り、リネージを表示し、あるモデルと下流のすべてを選択し、同じコードを開発用や本番用のスキーマに向けられます。' }
      ]
    },
    'star-schema': {
      facts: [
        ['粒度', 'ファクトテーブルの1行の意味。例: 注文明細1つ'],
        ['ファクト', 'イベントの数値的な測定値。通常は足し合わせられる(金額、数量)'],
        ['ディメンション', '説明的な文脈: 誰が、何を、いつ、どこで'],
        ['サロゲートキー', 'ソースの ID とは独立に、ウェアハウスが作るディメンション行のキー'],
        ['スタースキーマ', '1つのファクトテーブルを、そのディメンションテーブルに直接結合した形']
      ],
      pitfalls: [
        '注文レベルの金額(送料、割引)を明細レベルの行に置き、それを合計する。',
        '粒度を文書化せず、アナリストがそれぞれ1行の意味を推測する。',
        '説明的なテキストをディメンションに置かず、ファクトの全行にコピーする。'
      ],
      uses: [
        '1つのファクトテーブルから、商品カテゴリ別・月別・都道府県別の売上。',
        '年度や祝日を持つ共通の dim_date を、すべてのファクトで再利用する。',
        '注文明細、注文、支払いを別々のファクトテーブルにし、それぞれ固有の粒度にする。'
      ],
      interview: [
        { q: 'ファクトテーブルの粒度とは何で、なぜ最初に決めるのですか?', a: '注文明細1つのような、1行の意味です。すべての列はその粒度で正しくなければなりません。より粗い粒度のメジャーは繰り返され、合計すると過大になります。' },
        { q: '注文明細のファクトを持つモデルで、注文レベルの送料はどこに置きますか?', a: '注文の粒度の別のファクトに置くか、明細の値を足すと実際の送料になるよう明確なルールで明細に配分します。送料全額を各明細にコピーしてはいけません。' }
      ]
    },
    'data-tests': {
      facts: [
        ['unique', '列に同じ値が2回出てこない'],
        ['not_null', '列が空の行がない'],
        ['accepted_values', 'すべての値が合意したリストに含まれる'],
        ['relationships', 'すべての値が親テーブルに存在する(参照整合性)'],
        ['severity', 'error は下流のモデルを止める。warn は警告を記録して続ける']
      ],
      pitfalls: [
        'マートだけをテストし、不正な行が誰にも気づかれず全層を通り抜ける。',
        'すべてを warn にし、警告がたまって誰も読まなくなる。',
        '失敗したテストを、データやルールを直さずにテストを消して「直す」。'
      ],
      uses: [
        'すべての主キーに unique と not_null、すべての外部キーに relationships。',
        'プルリクエストごとに、サンプルか開発ビルドに対して CI でテストを動かす。',
        '返金が注文額を超えない、などのビジネスルール用のカスタムテスト。'
      ],
      interview: [
        { q: 'データテストは内部でどう動いていますか?', a: 'ルールを破る行を返す SELECT にコンパイルされます。クエリが0行を返せば合格、そうでなければ severity に応じて失敗か警告になります。' },
        { q: '夜間ビルドで午前3時にテストが失敗しました。どうなるべきですか?', a: '失敗したモデルの下流はスキップされるので、ダッシュボードには最後の正しいデータが残ります。オーナーに通知が行き、失敗した行を確認し、ソースかロジックを直して再実行します。' }
      ]
    }
  });
})();
