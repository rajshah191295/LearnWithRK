/* Analytics Engineering track: Advanced lessons (level 'adv').
 * Uses window.AEN (the toolkit defined in core.js, which always loads first).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every lesson has one draw(a, k) function that paints the full picture of step k, so jumping lands on the
 * same picture as playback. Every class and id starts with aen- (CSS: advanced.css).
 * People, companies and figures are fictional examples (Hoshi Tea, an online tea shop in Japan). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire, K = window.AEN;
  var S = [];

  /* ======================= 1. Incremental models ======================= */
  var N_DAY = 1200000, N_HIST = 730, N_LOOK = 3;
  var N_DAYS = ['12/18', '12/19', '12/20', '12/21', '12/22', '12/23', '12/24'];
  var N_FULL = N_DAY * N_HIST, N_INC = N_DAY, N_LB = N_DAY * (N_LOOK + 1), N_DUP = N_DAY * N_LOOK;
  if (N_FULL !== 876000000 || N_LB !== 4800000 || N_DUP !== 3600000 || N_FULL / N_LB !== 182.5) throw new Error('incremental: data');
  var nDay = K.ids('aen-n-d', 7), nK = K.ids('aen-n-k', 3);
  var N_ALL = ['aen-n-old', 'aen-n-late', 'aen-n-n', 'aen-n-moral'].concat(nDay, nK);
  var nDraw = function (a, k) {
    var shown = ['aen-n-old'].concat(nDay);
    if (k >= 1) shown = shown.concat(nK.slice(0, 2));
    if (k >= 4) shown.push('aen-n-k2', 'aen-n-late');
    if (k >= 3 && k <= 7) shown.push('aen-n-n');
    if (k >= 8) shown.push('aen-n-moral');
    K.paint(a, N_ALL, shown);
    var full = k === 1 || k === 7, look = k === 5 || k === 6;
    K.tone(a, 'aen-n-old', full ? 'blue' : 'gray');
    K.on(a, 'aen-n-old', k >= 2 && !full, 'aen-dim');
    nDay.forEach(function (id, i) {
      var on = full || (k >= 2 && i === 6) || (look && i >= 6 - N_LOOK);
      var t = on ? 'blue' : 'gray';
      if (k === 6 && i >= 6 - N_LOOK && i < 6) t = 'purple';
      K.tone(a, id, t);
      K.on(a, id, !on && k >= 2, 'aen-dim');
    });
    a.text('aen-n-k0v', full ? K.comma(N_FULL) : look ? K.comma(N_LB) : K.comma(N_INC));
    a.text('aen-n-k1v', k === 1 ? 'フル再構築' : k === 7 ? '--full-refresh' : k === 6 ? 'event_id でマージ' : 'インクリメンタル');
    var caught = k >= 5;
    a.text('aen-n-k2v', caught ? '拾えた' : '見逃し');
    K.tone(a, 'aen-n-k2', caught ? 'green' : 'red');
    K.tone(a, 'aen-n-late', caught ? 'green' : 'red');
    K.tone(a, 'aen-n-k0', full ? 'red' : 'green');
    if (k === 3) K.say(a, 'aen-n-n', 'gray', '<b>初回の実行</b>ではテーブルがまだないので、WHERE は飛ばされ、全履歴が作られます。2回目以降は、<b>{{ this }}</b> がすでに持つ行より新しい行だけを読みます。');
    if (k === 4) K.say(a, 'aen-n-n', 'red', 'スマホがオフラインでした。イベント <b>e-7781</b> は 12/22 に起きましたが、ウェアハウスに届いたのは 12/24 です。単純な <b>&gt; MAX(event_at)</b> のフィルターではこれを飛ばし、二度と拾いに戻りません。');
    if (k === 5) K.say(a, 'aen-n-n', 'green', '<b>' + N_LOOK + '日間のルックバック</b>で、毎回直近 ' + N_LOOK + ' 日分を読み直します: ' + K.comma(N_LB) + ' 行。それでもフル再構築の <b>' + (N_FULL / N_LB) + '分の1</b>で、遅れたイベントも拾えます。');
    if (k === 6) K.say(a, 'aen-n-n', 'purple', '直近 ' + N_LOOK + ' 日分を読み直すと、' + K.comma(N_DUP) + ' 行はテーブルにすでにあります。<b>unique_key</b> があれば、二重に挿入されず<b>マージ</b>(その場で更新)されます。');
    if (k === 7) K.say(a, 'aen-n-n', 'amber', 'モデルのロジックや列が変わると、古い行も間違いになります。そのときと、定期的なスケジュールで<b>フルリフレッシュ</b>を実行し、ずれを解消しましょう。');
    if (k === 4) a.flash('aen-n-late');
  };
  S.push({
    level: 'adv', id: 'incremental', title: 'インクリメンタルモデルと遅延データ', pillar: 'パフォーマンス', file: 'fct_events.sql', lang: 'sql',
    tag: '<b>インクリメンタル</b>モデルは、全履歴を作り直さず新しい行だけを処理します。難しいのは<b>遅れて届くデータ</b>です。十分にさかのぼり、キーでマージしましょう。',
    code: [
      "-- before: {{ config(materialized='table') }}",
      '--         rebuilds all 730 days on every run',
      "{{ config(materialized='incremental',",
      "          unique_key='event_id') }}",
      'SELECT event_id, user_id, event_type, event_at',
      "FROM {{ ref('stg_events') }}",
      '{% if is_incremental() %}',
      'WHERE event_at > (',
      "  SELECT MAX(event_at) - INTERVAL '3 days'",
      '  FROM {{ this }})',
      '{% endif %}',
      '',
      '-- dbt run --full-refresh   rebuilds from scratch'
    ].join('\n'),
    html:
      K.box('aen-n-old', 20, 40, 150, 'それ以前の日', '<div class="aen-b">' + (N_HIST - 7) + ' 日分の履歴</div><div class="aen-b">' + K.comma(N_DAY) + ' 行ずつ</div>', { h: 118, tone: 'gray' }) +
      nDay.map(function (id, i) {
        return I(id, 185 + i * 85, 40, '<b>' + N_DAYS[i] + '</b><small>120万行</small>', { w: 75, h: 118, cls: 'aen-node aen-n-day gray hidden' });
      }).join('') +
      I('aen-n-late', 525, 166, 'e-7781', { w: 75, cls: 'aen-chip red hidden' }) +
      I('aen-n-k0', 20, 210, '<i>今回スキャンした行数</i><b id="aen-n-k0v">–</b>', { w: 240, h: 70, cls: 'card aen-kpi green hidden' }) +
      I('aen-n-k1', 280, 210, '<i>実行の種類</i><b id="aen-n-k1v">–</b>', { w: 240, h: 70, cls: 'card aen-kpi blue hidden' }) +
      I('aen-n-k2', 540, 210, '<i>遅延イベント e-7781</i><b id="aen-n-k2v">–</b>', { w: 240, h: 70, cls: 'card aen-kpi red hidden' }) +
      K.note('aen-n-n', 20, 300, 760) +
      K.moral('aen-n-moral', 398, '変わった分だけ処理する。ただし遅延データに届くまでさかのぼる'),
    steps: K.steps([
      [[4, 5], '<b>fct_events</b> には毎日およそ ' + K.comma(N_DAY) + ' 行が毎日増え、すでに <b>' + N_HIST + ' 日分</b>の履歴があります。'],
      [[0, 1], 'ただの<b>テーブル</b>だと、毎回すべてを作り直します: 1時間分のデータを足すために、毎時 <b>' + K.comma(N_FULL) + '</b> 行をスキャンします。', 3800],
      [[2, 3], '<b>インクリメンタル</b>にすると、実行ごとに新しい日の分だけを読み、既存のテーブルに追加します。'],
      [[6, 7, 8, 9, 10], '<b>is_incremental()</b> はテーブルが存在するとき true です。<b>{{ this }}</b> はモデル自身のテーブルです。', 4000],
      [[7, 8, 9], 'ここで落とし穴: <b>遅れて届く</b>イベントです。', 4000],
      [[8], '解決策は<b>ルックバック期間</b>です。最新の行より数日前から読み始めます。', 4000],
      [[3], '重なりは2つ目の問題を生みます。それを解決するのが <b>unique_key</b> です。', 3800],
      [[12], 'インクリメンタルは最適化にすぎません。正しい状態へ戻る道を残しておきましょう。', 3800],
      [[], '遅延データと重複に備えれば、インクリメンタルモデルで大きなテーブルも安く最新に保てます。']
    ], nDraw)
  });

  /* ======================= 2. Snapshots (SCD type 2) ======================= */
  /* customer, plan, prefecture, valid_from, valid_to */
  var C_VER = [['C-12', 'Free', '大阪', '2026-04-10', '2026-10-01'], ['C-12', 'Premium', '大阪', '2026-10-01', '2026-12-01'], ['C-12', 'Premium', '東京', '2026-12-01', null]];
  var C_ORD = [['O-1', '2026-08-15', 3000], ['O-2', '2026-11-02', 5000], ['O-3', '2026-12-20', 4000]];
  var cVerOf = function (d) {
    for (var v = 0; v < C_VER.length; v++) if (d >= C_VER[v][3] && (C_VER[v][4] === null || d < C_VER[v][4])) return v;
    return -1;
  };
  var cSum = function (col, val) {
    return C_ORD.filter(function (o) { return C_VER[cVerOf(o[1])][col] === val; }).reduce(function (s, o) { return s + o[2]; }, 0);
  };
  var C_TOTAL = C_ORD.reduce(function (s, o) { return s + o[2]; }, 0);
  var C_FREE = cSum(1, 'Free'), C_PREM = cSum(1, 'Premium'), C_OSA = cSum(2, '大阪'), C_TOK = cSum(2, '東京');
  if (C_TOTAL !== 12000 || C_FREE !== 3000 || C_PREM !== 9000 || C_OSA !== 8000 || C_TOK !== 4000 ||
      C_ORD.map(function (o) { return cVerOf(o[1]); }).join() !== '0,1,2') throw new Error('scd-snapshots: data');
  var cSn = K.ids('aen-c-sn-r', 3), cOr = K.ids('aen-c-or-r', 3);
  var C_ALL = ['aen-c-src', 'aen-c-or', 'aen-c-sn', 'aen-c-r0', 'aen-c-r1', 'aen-c-n', 'aen-c-moral'];
  var C_MARK = ['aen-hi', 'aen-new', 'aen-ok'];
  var cDraw = function (a, k) {
    var shown = ['aen-c-src'];
    if (k >= 1) shown.push('aen-c-or', 'aen-c-r0');
    if (k >= 3) shown.push('aen-c-sn');
    if (k >= 7) shown.push('aen-c-r1');
    if (k >= 2 && k <= 7) shown.push('aen-c-n');
    if (k >= 8) shown.push('aen-c-moral');
    K.paint(a, C_ALL, shown);
    var nVer = k >= 5 ? 3 : k >= 4 ? 2 : 1;
    cSn.forEach(function (id, v) {
      a.css(id, 'display', v < nVer ? 'flex' : 'none');
      var to = C_VER[v][4];
      if (v === nVer - 1) to = null;
      a.text(id + '-4', to === null ? '<span class="aen-x">NULL</span>' : to);
      K.mark(a, id, k >= 6 ? C_MARK[v] : (k === 4 || k === 5) && v === nVer - 1 ? 'aen-new' : '');
    });
    cOr.forEach(function (id, i) { K.mark(a, id, k >= 6 ? C_MARK[cVerOf(C_ORD[i][1])] : ''); });
    K.on(a, 'aen-c-r0', k >= 7, 'aen-dim');
    if (k === 2) K.say(a, 'aen-c-n', 'gray', '<b>タイプ1</b>は古い値を上書きするので、履歴が失われます。<b>タイプ2</b>は変更のたびに新しい行を残し、それぞれに有効だった期間の日付を持たせます。<b>スナップショット</b>がタイプ2を自動で作ります。');
    if (k === 3) K.say(a, 'aen-c-n', 'blue', 'スナップショットは、C-12 が登録した <b>' + C_VER[0][3] + '</b> から毎晩動いています。今のところバージョンは1つで、まだ開いています: <b>dbt_valid_to</b> は NULL です。');
    if (k === 4) K.say(a, 'aen-c-n', 'blue', '<b>' + C_VER[1][3] + '</b>、夜間の実行が<b>プラン</b>の変更を検知します。古い行を閉じ、新しい行を開きます。');
    if (k === 5) K.say(a, 'aen-c-n', 'blue', '<b>' + C_VER[2][3] + '</b>、<b>都道府県</b>が変わり、3つ目のバージョンができます。CRM は今も1行だけですが、スナップショットには経緯がすべて残ります。');
    if (k === 6) K.say(a, 'aen-c-n', 'purple', '各注文を、<b>注文した時点で</b>有効だったバージョンと結合します。色で注文とバージョンの対応がわかります。');
    if (k === 7) K.say(a, 'aen-c-n', 'green', 'プラン別: Free <b>' + K.yen(C_FREE) + '</b>、Premium <b>' + K.yen(C_PREM) + '</b>。都道府県別: 大阪 <b>' + K.yen(C_OSA) + '</b>、東京 <b>' + K.yen(C_TOK) + '</b>。');
  };
  S.push({
    level: 'adv', id: 'scd-snapshots', title: 'スナップショットで履歴を残す(SCD タイプ2)', pillar: '履歴', file: 'customers_snapshot.sql', lang: 'sql',
    tag: 'ソースシステムは顧客情報を<b>上書き</b>します。<b>スナップショット</b>は有効開始日と有効終了日つきで全バージョンを残すので、過去の注文は当時の状況のまま分析できます。',
    code: [
      '{% snapshot customers_snapshot %}',
      "{{ config(unique_key='customer_id',",
      "          strategy='check',",
      "          check_cols=['plan', 'prefecture']) }}",
      'SELECT customer_id, plan, prefecture',
      "FROM {{ source('crm', 'customers') }}",
      '{% endsnapshot %}',
      '',
      '-- Point-in-time join: the plan when the order was placed',
      'SELECT o.order_id, s.plan, o.amount_jpy',
      'FROM fct_orders o',
      'JOIN customers_snapshot s',
      '  ON o.customer_id = s.customer_id',
      ' AND o.ordered_at >= s.dbt_valid_from',
      ' AND (o.ordered_at < s.dbt_valid_to',
      '      OR s.dbt_valid_to IS NULL)'
    ].join('\n'),
    html:
      K.box('aen-c-src', 20, 20, 250, 'crm.customers · 今日', '<div class="aen-f"><i>C-12</i><b>Premium · 東京</b></div>', { h: 72, tone: 'gray' }) +
      K.tbl('aen-c-or', 20, 110, 250, 'C-12 の注文', [['注文', 50], ['日付', 90], ['金額', 70, 'r']],
        C_ORD.map(function (o) { return [o[0], o[1], K.yen(o[2])]; }), { tone: 'blue' }) +
      K.tbl('aen-c-sn', 290, 20, 490, 'customers_snapshot', [['顧客', 64], ['プラン', 70], ['都道府県', 82], ['valid_from', 96], ['valid_to', 96]],
        C_VER.map(function (v) { return [v[0], v[1], v[2], v[3], v[4] || '']; }), { tone: 'purple' }) +
      K.box('aen-c-r0', 290, 175, 235, '今日の行と結合',
        '<div class="aen-f"><i>Free</i><b>' + K.yen(0) + '</b></div><div class="aen-f"><i>Premium</i><b>' + K.yen(C_TOTAL) + '</b></div>', { h: 100, tone: 'red' }) +
      K.box('aen-c-r1', 545, 175, 235, '注文時点で結合',
        '<div class="aen-f"><i>Free</i><b>' + K.yen(C_FREE) + '</b></div><div class="aen-f"><i>Premium</i><b>' + K.yen(C_PREM) + '</b></div>', { h: 100, tone: 'green' }) +
      K.note('aen-c-n', 20, 300, 760) +
      K.moral('aen-c-moral', 398, 'ソースが上書きするものはスナップショットに残す。キーだけでなく時点でも結合する'),
    steps: K.steps([
      [[4, 5], 'CRM には<b>現在</b>の行しかありません。今日、顧客 C-12 は <b>Premium</b> プランで、<b>東京</b>に住んでいます。'],
      [[], '1年分の注文を今日の行と結合すると、<b>' + K.yen(C_TOTAL) + '</b> がすべて Premium に計上されます。でも8月の時点では、C-12 はまだ <b>Free</b> プランでした。', 4000],
      [[], 'これが<b>緩やかに変化するディメンション</b>(SCD)の問題です。めったに変わらないけれど、確かに変わります。', 4000],
      [[0, 1, 2, 3, 4, 5, 6], 'スナップショットはスケジュールに従ってソースをコピーし、<b>check_cols</b> を前回のコピーと比べます。', 4000],
      [[2, 3], 'チェック対象の列が変わると、スナップショットは古いバージョンを残し、新しいバージョンを追加します。', 3800],
      [[2, 3], '変更のたびに行が増え、何も上書きされません。', 3800],
      [[9, 10, 11, 12, 13, 14, 15], '今度はキー<b>と</b>時点で結合します。注文日が valid_from と valid_to の間に入る必要があります。', 4000],
      [[9], '8月の注文は再び Free として数えられます。プラン別・地域別のレポートが、実際に起きたことと一致します。', 4000],
      [[], 'プラン、価格、地域、担当者など、時間を追ってレポートするものは履歴を残しましょう。']
    ], cDraw)
  });

  /* ======================= 3. Metrics and the semantic layer ======================= */
  var M_DAY = [['月', 1000, 30], ['火', 200, 20], ['水', 800, 24]];
  var mRate = function (o, s) { return o / s * 100; };
  var M_SES = M_DAY.reduce(function (s, d) { return s + d[1]; }, 0), M_ORD = M_DAY.reduce(function (s, d) { return s + d[2]; }, 0);
  var M_AVG = M_DAY.reduce(function (s, d) { return s + mRate(d[2], d[1]); }, 0) / M_DAY.length;
  var M_TRUE = mRate(M_ORD, M_SES);
  var pct = function (v) { return v.toFixed(1) + '%'; };
  if (M_SES !== 2000 || M_ORD !== 74 || pct(M_AVG) !== '5.3%' || pct(M_TRUE) !== '3.7%') throw new Error('semantic-metrics: data');
  var mRow = K.ids('aen-m-tb-r', 4), mUse = K.ids('aen-m-u', 4), M_USE = ['BI ツール', 'スプレッドシート', 'ノートブック', 'AI アシスタント'];
  var M_ALL = ['aen-m-tb', 'aen-m-a', 'aen-m-b', 'aen-m-why', 'aen-m-sl', 'aen-m-n', 'aen-m-moral'].concat(mUse);
  var mDraw = function (a, k) {
    var shown = ['aen-m-tb'];
    if (k >= 1) shown.push('aen-m-a');
    if (k >= 2) shown.push('aen-m-b');
    if (k >= 3) shown.push('aen-m-why');
    if (k >= 4) shown.push('aen-m-sl');
    if (k >= 6) shown = shown.concat(mUse);
    if (k >= 2 && k <= 7) shown.push('aen-m-n');
    if (k >= 8) shown.push('aen-m-moral');
    K.paint(a, M_ALL, shown);
    a.css('aen-m-tb-r3', 'display', k >= 2 ? 'flex' : 'none');
    K.mark(a, 'aen-m-tb-r1', k === 3 ? 'aen-hi' : '');
    K.mark(a, 'aen-m-tb-r3', k >= 2 ? 'aen-ok' : '');
    var fixed = k >= 5;
    a.text('aen-m-av', fixed ? pct(M_TRUE) : pct(M_AVG));
    K.tone(a, 'aen-m-a', fixed ? 'green' : k >= 2 ? 'red' : 'blue');
    K.tone(a, 'aen-m-b', k >= 5 ? 'green' : 'blue');
    a.text('aen-m-ah', fixed ? 'ダッシュボードA · レイヤーから' : 'ダッシュボードA · 日次率の平均');
    K.wire(a, mUse.map(function (u, i) { return 'aen-m-w' + i; }), k >= 6);
    K.on(a, 'aen-m-sl', k === 4 || k === 7, 'glow');
    if (k === 2) K.say(a, 'aen-m-n', 'red', '同じ指標名、2つのダッシュボード、2つの数字: <b>' + pct(M_AVG) + '</b> と <b>' + pct(M_TRUE) + '</b>。2人とも、別々の定義に対して正しい SQL を書いていました。');
    if (k === 3) K.say(a, 'aen-m-n', 'amber', '率を平均すると、静かな火曜日(' + M_DAY[1][1] + ' セッション)と忙しい月曜日(' + K.comma(M_DAY[0][1]) + ')が同じ重みになります。すべてのセッションを同じ重みで扱いましょう: <b>SUM(orders) ÷ SUM(sessions)</b>。');
    if (k === 4) K.say(a, 'aen-m-n', 'purple', '指標は<b>セマンティックレイヤー</b>で<b>一度だけ</b>定義します。2つのメジャーの比率として、オーナーと説明をつけます。');
    if (k === 5) K.say(a, 'aen-m-n', 'green', 'レイヤーは、指定された粒度で分子と分母をそれぞれ合計してから割ります: 日別では ' + M_DAY.map(function (d) { return pct(mRate(d[2], d[1])); }).join(' · ') + '、3日間では <b>' + pct(M_TRUE) + '</b>。');
    if (k === 6) K.say(a, 'aen-m-n', 'blue', 'どのツールも自分で SQL を書かず、レイヤーに <b>conversion_rate</b> を名前で問い合わせるので、全員が同じ答えを得ます。');
    if (k === 7) K.say(a, 'aen-m-n', 'gray', '定義を一度変えれば(たとえばボットのセッションを除外)、すべてのダッシュボード、シート、アシスタントが追従します。その変更はコードと同じようにレビューしましょう。');
  };
  S.push({
    level: 'adv', id: 'semantic-metrics', title: '指標とセマンティックレイヤー', pillar: '指標', file: 'metrics.yml', lang: 'yaml',
    tag: '<b>平均の平均</b>をとると比率は壊れます。<b>セマンティックレイヤー</b>は各指標を一度だけ定義し、どのツールからでも、どの粒度でも正しく計算します。',
    code: [
      '# A metric defined once in a semantic layer',
      '# (simplified; each tool has its own syntax)',
      'measures:',
      '  - name: sessions',
      '    agg: sum',
      '    expr: session_count',
      '  - name: orders',
      '    agg: sum',
      '    expr: order_count',
      'metrics:',
      '  - name: conversion_rate',
      '    type: ratio',
      '    numerator: orders',
      '    denominator: sessions',
      '    owner: growth-team',
      '    description: Orders per session',
      '',
      '# Asking for it at any grain:',
      '#   conversion_rate BY day   -> 3.0%, 10.0%, 3.0%',
      '#   conversion_rate          -> 3.7%'
    ].join('\n'),
    html: svg(mUse.map(function (u, i) { return wire('aen-m-w' + i, 'M ' + (417 + i * 105) + ' 232 L ' + (417 + i * 105) + ' 252'); }).join('')) +
      K.tbl('aen-m-tb', 20, 20, 340, 'fct_daily_traffic', [['日', 60], ['セッション', 80, 'r'], ['注文', 70, 'r'], ['率', 70, 'r']],
        M_DAY.map(function (d) { return [d[0], K.comma(d[1]), d[2], pct(mRate(d[2], d[1]))]; }).concat([['<b>合計</b>', '<b>' + K.comma(M_SES) + '</b>', '<b>' + M_ORD + '</b>', '<b>' + pct(M_TRUE) + '</b>']]), { tone: 'gray' }) +
      I('aen-m-a', 375, 20, '<i id="aen-m-ah">ダッシュボードA · 日次率の平均</i><b id="aen-m-av">–</b>', { w: 195, h: 92, cls: 'card aen-kpi blue hidden' }) +
      I('aen-m-b', 585, 20, '<i>ダッシュボードB · 総注文数 ÷ 総セッション数</i><b>' + pct(M_TRUE) + '</b>', { w: 195, h: 92, cls: 'card aen-kpi blue hidden' }) +
      K.box('aen-m-why', 20, 170, 340, '各日の重み',
        M_DAY.map(function (d) {
          return '<div class="aen-m-wrow"><span>' + d[0] + '</span><div class="aen-bar"><i style="width:' + (d[1] / M_DAY[0][1] * 100) + '%"></i></div><span>' + K.comma(d[1]) + '</span></div>';
        }).join(''), { h: 112, tone: 'amber' }) +
      K.box('aen-m-sl', 375, 130, 405, 'セマンティックレイヤー · conversion_rate',
        '<div class="aen-m-grid"><div class="aen-f"><i>種類</i><b>ratio</b></div><div class="aen-f"><i>オーナー</i><b>growth-team</b></div>' +
        '<div class="aen-f"><i>分子</i><b>orders</b></div><div class="aen-f"><i>分母</i><b>sessions</b></div></div>', { h: 100, tone: 'purple' }) +
      mUse.map(function (id, i) { return K.node(id, 370 + i * 105, 254, 95, M_USE[i], 'blue'); }).join('') +
      K.note('aen-m-n', 20, 305, 760) +
      K.moral('aen-m-moral', 398, '指標は一度だけ定義し、どの粒度の計算もレイヤーに任せる'),
    steps: K.steps([
      [[], 'ショップの3日間のトラフィック: セッション数、注文数、そして各日の<b>コンバージョン率</b>(セッションあたりの注文数)です。'],
      [[], 'アナリストAは、<b>3日間の日次率を平均して</b>週次のカードを作ります: ' + pct(M_AVG) + '.'],
      [[], 'アナリストBは、<b>総注文数を総セッション数で割ります</b>: ' + pct(M_TRUE) + '.', 4000],
      [[], '正しいのは一方だけです。理由はグラフを見るとわかります。', 4200],
      [[9, 10, 11, 12, 13, 14, 15], '解決策は、計算方法を伝えるメモではありません。ツールが必ず使う定義です。', 3800],
      [[17, 18, 19], '比率の指標は部品のまま保存されるので、どう切っても正しいままです。', 4200],
      [[], 'レイヤーは、モデルと、問いを投げるすべてのツールの間に入ります。', 3800],
      [[14, 15], '指標にもモデルと同じく、オーナーと変更履歴ができました。', 3800],
      [[], '指標もコードです。定義は1つ、オーナーがいて、レビューされ、どこでも再利用されます。']
    ], mDraw)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'incremental': {
      facts: [
        ['インクリメンタルモデル', 'テーブルを作り直さず、新しい行だけを追加・更新する'],
        ['is_incremental()', '対象テーブルがすでに存在し、フルリフレッシュが指定されていないとき true'],
        ['{{ this }}', 'モデル自身の既存テーブル。読み込み済みの最新行を探すのに使う'],
        ['ルックバック期間', '遅れて届く行を拾うために、直近数日分を読み直すこと'],
        ['unique_key', '重複を追加せず、マージ(更新または挿入)するために使う列']
      ],
      pitfalls: [
        'ルックバックなしで > MAX(timestamp) で絞り込み、遅延イベントを永久に失う。',
        'unique_key なしで期間を重ねて、行を二重に数える。',
        'フルリフレッシュを一度もせず、古い行に古いロジックが残り続ける。'
      ],
      uses: [
        '1日に数百万行ずつ増えるイベントやクリックストリームのテーブル。',
        '何年分もの履歴を作り直さずに、大きなファクトを毎時最新に保つ。',
        'ずれを解消するため、空いている時間帯に毎週フルリフレッシュを予定する。'
      ],
      interview: [
        { q: 'インクリメンタルモデルで、遅れて届くデータをどう扱いますか?', a: '通常の遅れより長いルックバック期間を使い、読み直した行が重複せず更新されるよう一意キーでマージします。実際にデータがどれだけ遅れて届くかを監視し、定期的にフルリフレッシュします。' },
        { q: 'モデルをインクリメンタルにしないのはどんなときですか?', a: 'テーブルが十分小さくすぐ作り直せるとき、またはロジックが全履歴に依存するとき(全顧客の順位付けなど)です。インクリメンタルのロジックは、節約が少ない割にリスクを増やします。' }
      ]
    },
    'scd-snapshots': {
      facts: [
        ['SCD タイプ1', '古い値を上書きする。履歴は残らない'],
        ['SCD タイプ2', '変更ごとに、有効開始日と有効終了日つきの新しい行を追加する'],
        ['check 戦略', '選んだ列を前回のバージョンと比べて変更を検知する'],
        ['timestamp 戦略', 'ソースの updated_at 列から変更を検知する'],
        ['時点結合(ポイントインタイム結合)', 'ファクトを、イベント時点で有効だったディメンションのバージョンと結びつける']
      ],
      pitfalls: [
        'キーだけで結合し、すべてのバージョンが一致して行が増える。',
        '同じ日に起きた2回の変更を夜間スナップショットが捉えると期待する。見えるのは各実行時点の状態だけ。',
        'スナップショットの開始が遅い。初回実行より前の履歴は取り戻せない。'
      ],
      uses: [
        '注文時点で適用されていたプランや価格表ごとの売上。',
        '商談時点の地域や担当者ごとの売上。',
        '顧客のステータスがいつ変わり、以前は何だったかを監査する。'
      ],
      interview: [
        { q: 'SCD タイプ2を1分で説明してください。', a: '変わった属性を上書きする代わりに、現在の行に有効終了日を入れて閉じ、その時点から有効な新しい行を挿入します。ファクトはキーと時点で結合するので、発生時に正しかった属性が見えます。' },
        { q: 'ソーステーブルをスナップショットする方法の主な限界は何ですか?', a: '各実行時点の状態しか記録しないことです。実行と実行の間に変更されて元に戻った内容は見えず、初回実行より前は何も残りません。早めに始め、データの変わる頻度に合ったスケジュールを選びましょう。' }
      ]
    },
    'semantic-metrics': {
      facts: [
        ['セマンティックレイヤー', '指標、ディメンション、結合を一か所で定義し、ツールが名前で問い合わせる仕組み'],
        ['メジャー', '列の集計。たとえば注文数の合計'],
        ['比率指標', '分子と分母を別々に集計し、最後に割る'],
        ['平均の平均', '小さなグループと大きなグループを同じ重みで扱う。率では通常まちがい'],
        ['指標オーナー', '定義とその変更に責任を持つチーム']
      ],
      pitfalls: [
        '日次率をテーブルで事前計算し、週次でそれを平均する。',
        'ダッシュボードツールごとに指標ロジックのコピーを持たせる。',
        '定義を黙って変え、先月のレポートと合わなくなる。'
      ],
      uses: [
        'BI ダッシュボード、スプレッドシート、ノートブックで共有する1つのコンバージョン率。',
        'AI アシスタントに生のテーブルではなく、管理された指標名を渡す。',
        '会社の少数の KPI を、オーナーと説明つきで認定する。'
      ],
      interview: [
        { q: '日次コンバージョン率を平均して週次の率にするのは、なぜまちがいですか?', a: 'トラフィックに関係なく各日が同じ重みになるので、率が特殊な静かな日が結果をゆがめます。週次の率は、その週の総注文数を総セッション数で割ったものです。' },
        { q: 'セマンティックレイヤーはどんな問題を解決しますか?', a: '同じ指標が多くのツールで別々に定義されるのを防ぎます。指標はメジャーや結合とともに一度だけ定義され、どのツールもレイヤーに問い合わせるので、数字が一致し、変更も一か所で済みます。' }
      ]
    }
  });
})();
