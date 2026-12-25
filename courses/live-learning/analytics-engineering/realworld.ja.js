/* Analytics Engineering track: Real-world lessons (level 'pro').
 * Uses window.AEN (the toolkit defined in core.js, which always loads first).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every lesson has one draw(a, k) function that paints the full picture of step k, so jumping lands on the
 * same picture as playback. Every class and id starts with aen- (CSS: realworld.css).
 * People, companies and figures are fictional examples (Hoshi Tea, an online tea shop in Japan). */
(function () {
  'use strict';
  var I = LL.item, K = window.AEN;
  var S = [];

  /* ======================= 1. Incident: revenue jumped overnight ======================= */
  var X_ORD = [['O1', 4000], ['O2', 2500], ['O3', 3500], ['O4', 5000]];
  var X_PROMO = [['O1', 'SPRING'], ['O1', 'MEMBER'], ['O2', 'SPRING'], ['O4', 'MEMBER'], ['O4', 'WINTER']];
  /* the broken model: orders LEFT JOIN promos (one row per order x promo) */
  var X_JOIN = [];
  X_ORD.forEach(function (o) {
    var ps = X_PROMO.filter(function (p) { return p[0] === o[0]; });
    if (!ps.length) X_JOIN.push([o[0], null, o[1]]);
    ps.forEach(function (p) { X_JOIN.push([o[0], p[1], o[1]]); });
  });
  var X_TRUE = X_ORD.reduce(function (s, o) { return s + o[1]; }, 0);
  var X_BAD = X_JOIN.reduce(function (s, r) { return s + r[2]; }, 0);
  var X_UP = Math.round((X_BAD - X_TRUE) / X_TRUE * 100);
  if (X_TRUE !== 15000 || X_BAD !== 24000 || X_JOIN.length !== 6 || X_UP !== 60) throw new Error('fanout-incident: data');
  var xDup = X_JOIN.map(function (r, i) { return X_JOIN.filter(function (q) { return q[0] === r[0]; }).length > 1 ? i : -1; }).filter(function (i) { return i >= 0; });
  var xRow = K.ids('aen-x-tb-r', X_JOIN.length);
  var X_ALL = ['aen-x-al', 'aen-x-src', 'aen-x-pr', 'aen-x-tb', 'aen-x-fix', 'aen-x-test', 'aen-x-n', 'aen-x-moral'];
  var xDraw = function (a, k) {
    var shown = ['aen-x-al'];
    if (k >= 1) shown.push('aen-x-src');
    if (k >= 2) shown.push('aen-x-pr');
    if (k >= 3) shown.push('aen-x-tb');
    if (k >= 5) shown.push('aen-x-fix');
    if (k >= 6) shown.push('aen-x-test');
    if (k <= 7) shown.push('aen-x-n'); else shown.push('aen-x-moral');
    K.paint(a, X_ALL, shown);
    var fixed = k >= 5;
    a.text('aen-x-alv', K.yen(fixed ? X_TRUE : X_BAD));
    K.tone(a, 'aen-x-al', fixed ? 'green' : 'red');
    xRow.forEach(function (id, i) { K.mark(a, id, (k === 3 || k === 4) && xDup.indexOf(i) >= 0 ? 'aen-bad' : ''); });
    K.on(a, 'aen-x-tb', k >= 5, 'aen-dim');
    K.on(a, 'aen-x-pr', k === 2, 'glow');
    if (k === 0) K.say(a, 'aen-x-n', 'red', '月曜 09:10。経理が <b>#data-alerts</b> に書き込みます: 昨日の売上が <b>' + K.yen(X_BAD) + '</b> と表示されていますが、普段は約 <b>' + K.yen(X_TRUE) + '</b> (+' + X_UP + '%)。絶好調の日か、それともバグか?');
    if (k === 1) K.say(a, 'aen-x-n', 'amber', 'ソースでは注文 ' + X_ORD.length + ' 件、<b>' + K.yen(X_TRUE) + '</b> です。データは正しく、まちがっているのは<b>モデル</b>です。すぐに状況を投稿します: 「経営ダッシュボードの売上が誤っています。調査中、次の報告は 10:00。」');
    if (k === 2) K.say(a, 'aen-x-n', 'amber', '何が変わった? リネージのグラフと git の履歴が、ダッシュボードの上流にある1つの変更を指します: 金曜にマージされた <b>PR #212</b> です。');
    if (k === 3) K.say(a, 'aen-x-n', 'red', '再現します: 注文 ' + X_ORD.length + ' 件が入り、<b>' + X_JOIN.length + ' 行</b>が出てきます。fct_orders の粒度は、もう注文1つにつき1行ではありません。');
    if (k === 4) K.say(a, 'aen-x-n', 'red', '根本原因: 1つの注文に<b>複数のプロモコード</b>がありえます。結合でコードごとに注文が繰り返され、<b>SUM(net_jpy)</b> がそのたびに数え直します。');
    if (k === 5) K.say(a, 'aen-x-n', 'green', '修正: 先にプロモコードを<b>注文の粒度</b>にまとめ(注文ごとの件数)、それから結合します。 ' + X_ORD.length + ' 行、<b>' + K.yen(X_TRUE) + '</b>。デプロイし、作り直し、経理に伝えます。');
    if (k === 6) K.say(a, 'aen-x-n', 'blue', '二度と起きないように: fct_orders.order_id の <b>unique</b> テストと、合計が stg_orders と一致するかのチェックを、どちらもプルリクエストごとに CI で動かします。PR #212 は失敗していたはずです。');
    if (k === 7) K.say(a, 'aen-x-n', 'gray', '短く<b>非難しない</b>ポストモーテムを書きます: タイムライン、影響(金曜から数字が誤っていた)、根本原因、担当者と期日つきの対応策。');
    if (k === 5) a.flash('aen-x-al');
  };
  S.push({
    level: 'pro', id: 'fanout-incident', title: '障害対応: 売上が一晩で急増', pillar: '障害対応', file: 'fct_orders.sql', lang: 'sql',
    tag: '経営ダッシュボードで売上が <b>' + X_UP + '%</b> 増えています。アラートからポストモーテムまで障害対応を追いましょう: トリアージ、リネージ、<b>ファンアウト結合</b>、修正、そしてガード。',
    code: [
      '-- PR #212: add promo codes to fct_orders (merged Friday)',
      'SELECT o.order_id, p.promo_code, o.net_jpy',
      'FROM stg_orders o',
      'LEFT JOIN stg_order_promos p USING (order_id)',
      '-- 4 orders in, 6 rows out: SUM(net_jpy) = 24,000',
      '',
      '-- Fix: bring promos to order grain first',
      'WITH promos AS (',
      '  SELECT order_id, COUNT(*) AS promo_count',
      '  FROM stg_order_promos',
      '  GROUP BY order_id)',
      'SELECT o.order_id, o.net_jpy,',
      '       COALESCE(p.promo_count, 0) AS promo_count',
      'FROM stg_orders o',
      'LEFT JOIN promos p USING (order_id)',
      '-- 4 rows: SUM(net_jpy) = 15,000',
      '',
      '-- Guard: fct_orders.order_id must be unique,',
      '-- and SUM(net_jpy) must match stg_orders'
    ].join('\n'),
    html:
      I('aen-x-al', 20, 20, '<i>経営ダッシュボード · 昨日の売上</i><b id="aen-x-alv">–</b>', { w: 250, h: 90, cls: 'card aen-kpi red hidden' }) +
      K.box('aen-x-src', 290, 20, 235, 'raw.orders · 昨日', '<div class="aen-f"><i>注文数</i><b>' + X_ORD.length + '</b></div><div class="aen-f"><i>金額</i><b>' + K.yen(X_TRUE) + '</b></div>', { h: 90, tone: 'green' }) +
      K.box('aen-x-pr', 545, 20, 235, 'PR #212 · 金曜にマージ', '<div class="aen-b">fct_orders にプロモコードを追加</div><div class="aen-b">1ファイル変更、テスト追加なし</div>', { h: 90, tone: 'amber' }) +
      K.tbl('aen-x-tb', 20, 124, 300, 'PR #212 後の fct_orders', [['注文', 56], ['プロモ', 90], ['純額', 84, 'r']],
        X_JOIN.map(function (r) { return [r[0], r[1] === null ? '<span class="aen-x">NULL</span>' : r[1], K.yen(r[2])]; }), { tone: 'red' }) +
      K.box('aen-x-fix', 340, 124, 210, '修正後の fct_orders', '<div class="aen-f"><i>行数</i><b>' + X_ORD.length + '</b></div><div class="aen-f"><i>売上</i><b>' + K.yen(X_TRUE) + '</b></div>' +
        '<div class="aen-b">結合の前に注文ごとにプロモコードを集計</div>', { h: 160, tone: 'green' }) +
      K.box('aen-x-test', 570, 124, 210, 'CI の新しいガード', '<div class="aen-li">unique: order_id</div><div class="aen-li">合計 = stg_orders</div>' +
        '<div class="aen-b">プルリクエストごとに実行</div>', { h: 160, tone: 'blue' }) +
      K.note('aen-x-n', 20, 324, 760) +
      K.moral('aen-x-moral', 398, 'トリアージし、変更を見つけ、粒度を直し、見逃さなかったはずのテストを足す'),
    steps: K.steps([
      [[], '月曜の朝、経理からのアラート。最初の仕事は何かを直すことではなく、<b>数字が本物かどうか</b>を確かめることです。', 4200],
      [[], 'モデルをソースと比べます。そして聞かれる前に知らせます。', 4200],
      [[0], 'データ障害の多くは最近の変更から始まります。まずそこを見ましょう。', 3800],
      [[0, 1, 2, 3, 4], '変更されたモデルを実行し、注文ごとの行数を数えます。', 4000],
      [[3], '1対多の結合が、誰にも気づかれずに粒度を変えていました。', 4000],
      [[6, 7, 8, 9, 10, 11, 12, 13, 14, 15], '結合の前に「多」の側を集計し、結果が注文1つにつき1行を保つようにします。', 4200],
      [[17, 18], 'ガードのない修正は、また繰り返す修正です。', 4200],
      [[], '作成者を責めずに、チーム全体が学べるよう締めくくります。', 4000],
      [[], 'どの障害も、より良いモデル、新しいテスト、共有された教訓で終わります。']
    ], xDraw)
  });

  /* ======================= 2. Cutting the warehouse bill ======================= */
  /* name, cost before, cost after the action, step that applies the action (or -1) */
  var W_ITEM = [
    ['fct_events · 毎時フル再構築', 420000, 80000, 3],
    ['ダッシュボードのクエリ', 180000, 90000, 4],
    ['開発用ウェアハウス', 90000, 30000, 5],
    ['そのほかのモデル', 110000, 110000, -1]
  ];
  var W_ACT = ['ルックバックつきインクリメンタル', '日付でパーティション分割、クラスタリング', '自動停止、サイズを1段階小さく'];
  var wCost = function (k) { return W_ITEM.map(function (w) { return w[3] >= 0 && k >= w[3] ? w[2] : w[1]; }); };
  var wSum = function (k) { return wCost(k).reduce(function (s, v) { return s + v; }, 0); };
  var W_BEFORE = wSum(0), W_AFTER = wSum(7), W_CUT = Math.round((W_BEFORE - W_AFTER) / W_BEFORE * 100);
  if (W_BEFORE !== 800000 || W_AFTER !== 310000 || W_CUT !== 61 || wSum(3) !== 460000 || wSum(4) !== 370000) throw new Error('warehouse-cost: data');
  var wRow = K.ids('aen-w-r', 4), wAct = K.ids('aen-w-a', 3);
  var W_ALL = ['aen-w-tot', 'aen-w-bars', 'aen-w-act', 'aen-w-n', 'aen-w-moral'];
  var wDraw = function (a, k) {
    var shown = ['aen-w-tot'];
    if (k >= 1) shown.push('aen-w-bars');
    if (k >= 3) shown.push('aen-w-act');
    if (k <= 7) shown.push('aen-w-n'); else shown.push('aen-w-moral');
    K.paint(a, W_ALL, shown);
    var c = wCost(k);
    W_ITEM.forEach(function (w, i) {
      a.css('aen-w-b' + i, 'width', (c[i] / W_ITEM[0][1] * 100) + '%');
      a.text('aen-w-v' + i, K.yen(c[i]));
      var t = w[3] >= 0 && k >= w[3] ? 'green' : 'blue';
      if (k === 2 && i === 0) t = 'red';
      if (k === 6 && i === 3) t = 'amber';
      K.tone(a, wRow[i], t);
      K.on(a, wRow[i], (k === 2 && i === 0) || (k === 6 && i === 3) || k === w[3], 'aen-w-on');
    });
    wAct.forEach(function (id, i) { a.css(id, 'display', k >= 3 + i ? 'block' : 'none'); });
    a.text('aen-w-totv', K.yen(wSum(k)));
    K.tone(a, 'aen-w-tot', k >= 7 ? 'green' : k >= 3 ? 'amber' : 'red');
    a.text('aen-w-toti', k >= 7 ? 'ウェアハウスの月額請求 · −' + W_CUT + '%' : 'ウェアハウスの月額請求');
    if (k === 0) K.say(a, 'aen-w-n', 'red', 'Hoshi Tea の CFO が、ウェアハウスの請求額が春から毎月増え、月 <b>' + K.yen(W_BEFORE) + '</b> になった理由を尋ねます。「データが増え続けているから」は答えになりません。');
    if (k === 1) K.say(a, 'aen-w-n', 'blue', 'まず測ります。すべてのクエリに、それを実行するモデルやチームのタグをつけ、ウェアハウスの<b>クエリ履歴</b>からコストを合計します。');
    if (k === 2) K.say(a, 'aen-w-n', 'red', '1つのモデルが請求の半分以上: <b>fct_events</b> が2年分のイベントを<b>毎時</b>一から作り直しています。1日 24 回です。');
    if (k === 3) K.say(a, 'aen-w-n', 'green', '使っている人に聞きます。マーケティングが毎時必要なのは今日のイベントで、過去の日は変わりません。ルックバックつきの<b>インクリメンタル</b>にします: ' + K.yen(W_ITEM[0][1]) + ' → <b>' + K.yen(W_ITEM[0][2]) + '</b>。');
    if (k === 4) K.say(a, 'aen-w-n', 'green', 'ダッシュボードは直近7日を読むのに、テーブル全体をスキャンしていました。イベント日で<b>パーティション分割</b>し、ショップで<b>クラスタリング</b>すれば、エンジンは残りを飛ばします: <b>' + K.yen(W_ITEM[1][2]) + '</b>。');
    if (k === 5) K.say(a, 'aen-w-n', 'green', '開発用ウェアハウスは誰もいないのに一晩中動いていました。60秒で<b>自動停止</b>し、サイズを1段階小さくします: <b>' + K.yen(W_ITEM[2][2]) + '</b>。');
    if (k === 6) K.say(a, 'aen-w-n', 'amber', 'すべての削減に価値があるわけではありません。<b>fct_revenue</b> は毎日のフル再構築のままです。小さく、月末に経理が完全に正しい値を必要とするからです。');
    if (k === 7) K.say(a, 'aen-w-n', 'green', '新しい請求額: 月 <b>' + K.yen(W_AFTER) + '</b>、<b>−' + W_CUT + '%</b>。予算アラートを設定し、毎月モデル別のコストを見直して、次の急増を早く見つけましょう。');
  };
  S.push({
    level: 'pro', id: 'warehouse-cost', title: 'ウェアハウスの請求額を減らす', pillar: 'コスト', file: 'cost_review.sql', lang: 'sql',
    tag: 'ウェアハウスの請求額が上がり続けています。<b>モデル別のコストを測り</b>、最大の項目から直し、鮮度をお金と引き換えにするのは誰も必要としていないところだけにします。',
    code: [
      '-- 1. Where does the money go? (queries tagged per model)',
      'SELECT model_name, SUM(cost_jpy) AS cost_jpy',
      'FROM warehouse_query_history',
      "WHERE month = '2026-11'",
      'GROUP BY model_name',
      'ORDER BY cost_jpy DESC;',
      '',
      '-- 2. fct_events: hourly full rebuild -> incremental',
      "{{ config(materialized='incremental', unique_key='event_id') }}",
      '',
      '-- 3. Dashboards read 7 days: let the engine skip the rest',
      '-- partition by event_date, cluster by shop_id',
      '',
      '-- 4. Dev warehouse: stop paying for idle time',
      '-- auto-suspend after 60 s, one size smaller',
      '',
      '-- Keep: fct_revenue rebuilt in full daily (small, must be exact)'
    ].join('\n'),
    html:
      I('aen-w-tot', 20, 20, '<i id="aen-w-toti">ウェアハウスの月額請求</i><b id="aen-w-totv">–</b>', { w: 240, h: 84, cls: 'card aen-kpi red hidden' }) +
      K.box('aen-w-act', 20, 122, 240, '対応策', wAct.map(function (id, i) { return '<div class="aen-li aen-w-act" id="' + id + '">✓ ' + W_ACT[i] + '</div>'; }).join(''), { h: 160, tone: 'green' }) +
      K.box('aen-w-bars', 280, 20, 500, '月額コスト(モデル別・チーム別)',
        W_ITEM.map(function (w, i) {
          return '<div class="aen-w-row blue" id="aen-w-r' + i + '"><span class="aen-w-lab">' + w[0] + '</span>' +
            '<div class="aen-bar"><i id="aen-w-b' + i + '"></i></div><b id="aen-w-v' + i + '">' + K.yen(w[1]) + '</b></div>';
        }).join(''), { h: 262, tone: 'gray' }) +
      K.note('aen-w-n', 20, 300, 760) +
      K.moral('aen-w-moral', 398, 'モデル別にコストを測り、最大の項目から直し、正確さが必要なものは残す'),
    steps: K.steps([
      [[], 'CFO からのコストの質問。答えは推測ではなくデータから始まります。', 4000],
      [[0, 1, 2, 3, 4, 5], '請求は4つの項目でできています。コスト順に並べると、最初の標的は明らかです。', 3800],
      [[0, 1, 2, 3, 4, 5], '最大のモデルの大きさだけでなく、<b>どう</b>動いているかを見ます。', 3800],
      [[7, 8], '鮮度には値段があります。必要な人がいるところでだけ払いましょう。', 4200],
      [[10, 11], 'より大きなウェアハウスを買う代わりに、クエリが読むデータを減らします。', 4200],
      [[13, 14], 'アイドル状態の計算資源は純粋な無駄です。', 3800],
      [[16], 'コストは複数の目標の1つにすぎません。経理のデータでは正しさが優先です。', 4000],
      [[0, 1, 2, 3, 4, 5], '問題を見つけたのと同じクエリが、今度は次の問題を見張ります。', 4200],
      [[], 'コストの仕事に終わりはありません: 測り、最大の項目を直し、大事なものが悪化していないか確かめ、繰り返します。']
    ], wDraw)
  });

  /* ======================= 3. Japan client: JST days and fiscal years ======================= */
  /* order, item, UTC time, tax rate, price incl. tax */
  var J_ORD = [['A', '茶葉', '2026-03-31T16:30', 0.08, 10800], ['B', '茶器', '2026-03-31T14:00', 0.10, 5500], ['C', '茶葉', '2026-04-01T03:00', 0.08, 3240]];
  var jParse = function (s) { var p = s.split(/[-T:]/).map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2], p[3], p[4])); };
  var jFmt = function (d) { var z = function (n) { return (n < 10 ? '0' : '') + n; }; return z(d.getUTCMonth() + 1) + '-' + z(d.getUTCDate()) + ' ' + z(d.getUTCHours()) + ':' + z(d.getUTCMinutes()); };
  var jFy = function (d) { return d.getUTCMonth() + 1 >= 4 ? d.getUTCFullYear() : d.getUTCFullYear() - 1; };
  var J = J_ORD.map(function (o) {
    var u = jParse(o[2]), t = new Date(u.getTime() + 9 * 3600 * 1000);
    return { id: o[0], item: o[1], utc: jFmt(u), jst: jFmt(t), fyU: jFy(u), fyJ: jFy(t), rate: o[3], incl: o[4], ex: Math.round(o[4] / (1 + o[3])) };
  });
  var jBy = function (key, fy) { return J.filter(function (o) { return o[key] === fy; }).reduce(function (s, o) { return s + o.ex; }, 0); };
  var J_U25 = jBy('fyU', 2025), J_U26 = jBy('fyU', 2026), J_J25 = jBy('fyJ', 2025), J_J26 = jBy('fyJ', 2026);
  if (J.map(function (o) { return o.ex; }).join() !== '10000,5000,3000' || J[0].jst !== '04-01 01:30' ||
      J_U25 !== 15000 || J_U26 !== 3000 || J_J25 !== 5000 || J_J26 !== 13000) throw new Error('japan-client: data');
  var jRow = K.ids('aen-j-tb-r', 3);
  var J_ALL = ['aen-j-req', 'aen-j-tb', 'aen-j-tax', 'aen-j-utc', 'aen-j-jst', 'aen-j-n', 'aen-j-moral'];
  var jDraw = function (a, k) {
    var shown = ['aen-j-req'];
    if (k >= 1) shown.push('aen-j-tb');
    if (k >= 5) shown.push('aen-j-tax');
    if (k >= 6) shown.push('aen-j-utc', 'aen-j-jst');
    if (k >= 2 && k <= 7) shown.push('aen-j-n');
    if (k >= 8) shown.push('aen-j-moral');
    K.paint(a, J_ALL, shown);
    J.forEach(function (o, i) {
      var id = jRow[i];
      a.text(id + '-2', k >= 3 ? o.jst : '–');
      a.text(id + '-3', k >= 4 ? String(o.fyJ) : '–');
      a.text(id + '-4', k >= 5 ? K.yen(o.ex) : K.yen(o.incl));
      K.mark(a, id, i === 0 && (k === 2) ? 'aen-bad' : i === 0 && (k === 3 || k === 4) ? 'aen-ok' : '');
    });
    a.text('aen-j-tb-h4', k >= 5 ? '税抜' : '税込');
    K.on(a, 'aen-j-req', k === 0, 'glow');
    if (k === 2) K.say(a, 'aen-j-n', 'red', '<b>CAST(ordered_at AS DATE)</b> は UTC の日付をとります。注文 A は日本では4月1日の 01:30 に入りましたが、<b>3月31日</b>、つまり前の年度に数えられます。');
    if (k === 3) K.say(a, 'aen-j-n', 'green', '日本標準時は年間を通して <b>UTC+9</b> で、夏時間はありません。先に <b>Asia/Tokyo</b> に変換してから日付をとると、注文 A は <b>04-01</b> に移ります。');
    if (k === 4) K.say(a, 'aen-j-n', 'blue', '日本の多くの企業は、年度(<b>年度</b>)を4月から3月とし、通常は始まる年の名前で呼びます: 2026年度 = 2026年4月〜2027年3月。必ずクライアント自身のルールを確認しましょう。');
    if (k === 5) K.say(a, 'aen-j-n', 'purple', 'ショップの価格は消費税込みです。茶葉は食品なので<b>軽減税率 8%</b>、茶器は<b>標準税率 10%</b> です。税抜売上 = 価格 ÷ (1 + 税率)。');
    if (k === 6) K.say(a, 'aen-j-n', 'green', '同じ3件の注文で、答えが2つ。UTC の日付では、2026年度は <b>' + K.yen(J_U26) + '</b> から始まります。JST の日付では <b>' + K.yen(J_J26) + '</b> から始まります。クライアントの帳簿と合うのは JST の答えだけです。');
    if (k === 7) K.say(a, 'aen-j-n', 'gray', '<b>jst_date</b>、<b>fiscal_year</b>、<b>fiscal_quarter</b> を dim_date に、<b>tax_rate</b> を dim_product に置けば、すべてのモデルが一致します。二か国語の用語集も用意しましょう: 年度 fiscal year、税込 incl. tax、税抜 excl. tax。');
  };
  S.push({
    level: 'pro', id: 'japan-client', title: '日本のクライアント: JST の日付と年度', pillar: '日本', file: 'fct_sales_jp.sql', lang: 'sql',
    tag: '日本のクライアントが、<b>JST の日付</b>での日別売上、<b>4月〜3月の年度</b>、<b>税抜</b>の売上を求めています。小さな違いが、年度末に大きな差になります。',
    code: [
      "-- Snowflake syntax; BigQuery: DATETIME(ordered_at, 'Asia/Tokyo')",
      'WITH o AS (',
      '  SELECT order_id, price_incl_tax_jpy, tax_rate,',
      "         CONVERT_TIMEZONE('UTC', 'Asia/Tokyo', ordered_at) AS ordered_jst",
      '  FROM stg_orders)',
      'SELECT',
      '  CAST(ordered_jst AS DATE) AS jst_date,',
      '  CASE WHEN MONTH(ordered_jst) >= 4',
      '       THEN YEAR(ordered_jst)',
      '       ELSE YEAR(ordered_jst) - 1 END AS fiscal_year,',
      '  SUM(price_incl_tax_jpy / (1 + tax_rate)) AS sales_ex_tax_jpy',
      'FROM o',
      'GROUP BY 1, 2;',
      '',
      '-- Wrong: the UTC date',
      '-- SELECT CAST(ordered_at AS DATE) ...',
      '',
      '-- tax_rate: 0.08 tea leaves (reduced), 0.10 teaware (standard)'
    ].join('\n'),
    html:
      K.box('aen-j-req', 20, 20, 240, 'クライアントの要件', '<div class="aen-b">• JST の日付で日別売上</div><div class="aen-b">• 年度: 4月〜3月</div><div class="aen-b">• 税率別の税抜売上</div>', { h: 140, tone: 'blue' }) +
      K.tbl('aen-j-tb', 280, 20, 500, '年度末前後の注文(2026年)', [['注文', 84], ['UTC', 108], ['JST', 108], ['年度', 50, 'r'], ['<span id="aen-j-tb-h4">税込</span>', 72, 'r']],
        J.map(function (o) { return [o.id + ' · ' + o.item, o.utc, '–', '–', K.yen(o.incl)]; }), { tone: 'gray' }) +
      K.box('aen-j-tax', 20, 178, 240, '消費税', '<div class="aen-f"><i>茶葉</i><b>8%</b></div><div class="aen-f"><i>茶器</i><b>10%</b></div>', { h: 104, tone: 'purple' }) +
      K.box('aen-j-utc', 280, 170, 240, 'UTC の日付で(誤り)', '<div class="aen-f"><i>2025年度</i><b>' + K.yen(J_U25) + '</b></div><div class="aen-f"><i>2026年度</i><b>' + K.yen(J_U26) + '</b></div>', { h: 112, tone: 'red' }) +
      K.box('aen-j-jst', 540, 170, 240, 'JST の日付で', '<div class="aen-f"><i>2025年度</i><b>' + K.yen(J_J25) + '</b></div><div class="aen-f"><i>2026年度</i><b>' + K.yen(J_J26) + '</b></div>', { h: 112, tone: 'green' }) +
      K.note('aen-j-n', 20, 300, 760) +
      K.moral('aen-j-moral', 398, 'タイムゾーン、年度、税のルールを先に合意し、共通のディメンションに組み込む'),
    steps: K.steps([
      [[], 'Hoshi Tea の経理チームとのキックオフ。新しい売上マートに3つのルールを挙げます。'],
      [[2, 3, 4], 'ウェアハウスは、多くのシステムと同じく、すべてのタイムスタンプを <b>UTC</b> で保存しています。3件の注文が3月末の前後にあります。'],
      [[14, 15], '最初の案は UTC の日付でグループ化しています。', 4200],
      [[3, 6], '日付をとる前にタイムゾーンを変換します。', 4200],
      [[7, 8, 9], '次は年度: 4月以降はその年、1月〜3月は前の年に属します。', 4200],
      [[10, 17], '経理は税抜で売上を報告します。そして日本の消費税率は2つあります。', 4200],
      [[5, 6, 7, 8, 9, 10, 11, 12], 'まとめて、最初の案と比べます。', 4200],
      [[], 'こうしたルールは、各クエリではなく共通のディメンションに置くべきです。', 4200],
      [[], 'クライアントの仕事で難しいのは、SQL よりもカレンダー、時計、税のルールであることが多いのです。']
    ], jDraw)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fanout-incident': {
      facts: [
        ['ファンアウト', '1対多の結合が「1」の側の行を繰り返し、合計を膨らませること'],
        ['トリアージ', '数字が本物か、どれほど深刻か、誰が知るべきかを素早く判断すること'],
        ['リネージ', 'どのモデルとソースがダッシュボードにつながっているかを示すグラフ'],
        ['突き合わせテスト', 'モデルの合計や行数をソースと照合する'],
        ['非難しないポストモーテム', '何が起き、どう防ぐかの記録。人を責めない']
      ],
      pitfalls: [
        'モデルではなくダッシュボードのクエリを手で直し、ほかの利用者にはまちがった数字が見え続ける。',
        '調査中に何も伝えず、人々がまちがった数字で意思決定する。',
        'テストを足さずに障害を閉じ、次の結合で同じミスが戻ってくる。'
      ],
      uses: [
        'ビルドのたびに、ステージングとマートの間で行数と合計を確認する。',
        '次の報告時刻を含む、データ障害用の状況報告テンプレート。',
        'プルリクエストのマージ前に、変更されたモデルを作ってテストする CI。'
      ],
      interview: [
        { q: 'KPI が一晩で 60% 跳ね上がりました。最初の1時間の動きを説明してください。', a: 'ソースと比べて本物か確かめ、そうでなければ利用者に状況を投稿します。リネージと git の履歴で上流の最近の変更を探し、問題を再現し、粒度を確認し、修正かロールバックをして作り直し、ビジネス側と確認し、そのうえでテストとポストモーテムを計画します。' },
        { q: 'ファンアウトのバグが本番に届くのをどう防ぎますか?', a: '各モデルの粒度を把握して文書化し、結合の前に多の側を集計し、すべてのモデルの主キーに unique テストを置き、合計をソースと比べます。どれもプルリクエストの CI で動かします。' }
      ]
    },
    'warehouse-cost': {
      facts: [
        ['クエリ履歴', 'ウェアハウスのクエリのログ。実行時間、スキャン量、多くの場合コストも含む'],
        ['クエリタグ', 'コストをまとめられるよう、クエリにつけるラベル(モデル、チーム、ジョブ)'],
        ['パーティションプルーニング', 'フィルターが一致しえないパーティションを丸ごと飛ばすこと'],
        ['クラスタリング', '似た値をまとめて置き、エンジンが読むブロックを減らすこと'],
        ['自動停止', 'クエリのない時間が続いたら計算クラスターを止めること']
      ],
      pitfalls: [
        '最大の項目を直さず、どこでも一律の割合でコストを削る。',
        'わずかな節約のために経理の重要なテーブルをインクリメンタルにし、月末にずれと戦う。',
        'クエリが読む量を減らさず、遅いクエリを速くするために大きなウェアハウスを買う。'
      ],
      uses: [
        '上位5項目を見る、モデル別・チーム別の月次コストレビュー。',
        'ウェアハウスやクラウドの請求で、決めた月額に予算アラートを設定する。',
        '各モデルのスケジュールを、利用者が本当に必要とする鮮度に合わせる。'
      ],
      interview: [
        { q: 'ウェアハウスの請求額が2倍になりました。どう取り組みますか?', a: '行動する前に測ります: クエリ履歴からモデル別・チーム別・クエリ別にコストをまとめます。最大の項目から直し、データにどれだけの鮮度が必要か利用者に聞き、大きなテーブルをインクリメンタルにしてプルーニングを効かせ、アイドルの計算資源を止め、次回はすぐ見えるようアラートを設定します。' },
        { q: 'モデルにもっとお金をかける価値があるのはどんなときですか?', a: '経理の月末テーブルや毎時使われる業務ダッシュボードのように、お金より正しさや鮮度が大事で、まちがった・遅れた意思決定の代償に比べてコストが小さいときです。' }
      ]
    },
    'japan-client': {
      facts: [
        ['JST', '日本標準時。UTC+9 で、夏時間はない'],
        ['年度', '会計年度。日本の多くの組織では4月〜3月'],
        ['消費税', '標準税率 10%。食品・飲料(酒類と外食を除く)は軽減税率 8%'],
        ['税込 / 税抜', '税込 / 税抜'],
        ['dim_date', '現地の日付、年度、四半期、祝日を持つカレンダーテーブル']
      ],
      pitfalls: [
        'UTC の日付でグループ化し、日本の早朝の注文が前日に入ってしまう。',
        '年度を1月〜12月と思い込む、またはクライアントの年度の呼び方を推測で決める。',
        '税込と税抜の価格を1つの列に混ぜる、またはすべての商品に1つの税率を使う。'
      ],
      uses: [
        'クライアントの会計帳簿と合う日次・月次の売上レポート。',
        '年度と四半期ごとの年度末・四半期末レポート。',
        '日本語と英語を話すメンバーが共有する二か国語の用語集。'
      ],
      interview: [
        { q: 'ウェアハウスの日別合計が、日本のクライアントのレポートと違うのはなぜですか?', a: 'たいていは、タイムスタンプが UTC で保存され、UTC の日付でグループ化されているからです。すると日本の深夜0時から 09:00 までの注文が前日に入ります。日付をとる前に Asia/Tokyo に変換しましょう。' },
        { q: '年度が4月〜3月のクライアント向けに、年度をどうモデル化しますか?', a: '共通の日付ディメンションに fiscal_year と fiscal_quarter の列を加え、書面で合意したクライアントの呼び方のルールで現地(JST)の日付から計算します。各モデルは自分で年度を計算せず、それに結合するようにします。' }
      ]
    }
  });
})();
