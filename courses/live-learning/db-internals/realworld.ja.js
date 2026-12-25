/* Database Internals track: Real world lessons (level 'pro'): a slow-query incident, a bloated table, a Tokyo-to-Osaka DR drill.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * Uses the shared helpers window.DBI from core.js. Every class and id starts with dbi- (CSS: core.css, realworld.css).
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * People, companies, times and figures are fictional examples. Rules and guidelines: check the official source. */
(function () {
  'use strict';
  var H = window.DBI, svg = LL.svg;
  var tone = H.tone, comma = H.comma, range = H.range;
  var S = [];

  /* ======================= 13. Incident: the checkout is slow ======================= */
  var SQ_T = ['11:50', '11:55', '12:00', '12:05', '12:10', '12:15', '12:20', '12:25', '12:30', '12:35'];
  var SQ_P95 = [40, 41, 2350, 2400, 2420, 2390, 2410, 2380, 35, 34];
  var SQ_ROWS = 8000000, SQ_PER = 78, SQ_PAGES = Math.ceil(SQ_ROWS / SQ_PER), SQ_BAD = 2400, SQ_GOOD = 35;
  var SQ_X = Math.round(SQ_BAD / SQ_GOOD);
  if (SQ_PAGES !== 102565 || SQ_X !== 69 || SQ_T.length !== SQ_P95.length || Math.max.apply(null, SQ_P95) !== 2420) throw new Error('slow-query: data');
  var sq = H.reg();
  var sqBars = range(10).map(function (i) { return 'dbi-sq-b' + i; });
  var sqBarH = function (v) { return Math.max(3, Math.round(v / 2500 * 110)); };
  /* st: bars shown, right card, explain mode ('before'|'after'|null) */
  var sqPaint = function (a, st, extra) {
    var on = ['dbi-sq-cl', 'dbi-sq-ax', 'dbi-sq-n'].concat(sqBars.slice(0, st.bars));
    if (st.stat) on.push('dbi-sq-ps');
    if (st.ex) on.push('dbi-sq-ex');
    if (st.card) on.push('dbi-sq-' + st.card);
    sq.paint(a, on.concat(extra || []));
    sqBars.forEach(function (id, i) { tone(a, id, SQ_P95[i] < 100 ? 'green' : 'red'); });
    if (st.ex) {
      var b = st.ex === 'before';
      a.text('dbi-sq-exh', b ? 'Seq Scan on orders' : 'Index Scan using orders_cust_status');
      a.text('dbi-sq-ex1', b ? comma(SQ_ROWS) : '2');
      a.text('dbi-sq-ex2', b ? comma(SQ_PAGES) : '3 + 2');
      a.text('dbi-sq-ex3', b ? '2,310 ms' : '0.4 ms');
      tone(a, 'dbi-sq-ex', b ? 'red' : 'green');
    }
    a.rm('dbi-sq-ps0', 'dbi-ls-hit');
    if (st.stat === 'hl') a.add('dbi-sq-ps0', 'dbi-ls-hit');
  };

  S.push({
    level: 'pro', id: 'slow-query-incident', title: '障害対応: 決済が遅い', pillar: '運用', file: 'incident_0614.sql', lang: 'sql',
    tag: '架空の日本のネットショップで、正午のタイムセール。決済が 40 ms から 2.4 秒に跳ね上がります。<b>ダッシュボード</b>から<b>クエリ統計</b>、<b>EXPLAIN</b> へと手がかりをたどり、販売を止めずに直します。',
    code: [
      '-- Sakura Mart · flash sale · 12:05',
      '-- p95 checkout 2,400 ms (normal: 40 ms)',
      'SELECT query, calls, mean_exec_time',
      'FROM pg_stat_statements',
      'ORDER BY total_exec_time DESC',
      'LIMIT 3;',
      'EXPLAIN ANALYZE',
      'SELECT id, total FROM orders',
      'WHERE customer_id = 4217',
      '  AND status = \'pending\';',
      '-- Seq Scan on orders: 8,000,000 rows read',
      '-- for 2 rows returned',
      '-- cause: last night\'s migration dropped',
      '-- the index orders_cust_status',
      'CREATE INDEX CONCURRENTLY orders_cust_status',
      '  ON orders (customer_id, status);',
      '-- writes continue while it builds',
      'EXPLAIN ANALYZE',
      'SELECT id, total FROM orders',
      'WHERE customer_id = 4217',
      '  AND status = \'pending\';',
      '-- Index Scan using orders_cust_status',
      '-- 12:31 · p95 checkout 35 ms'
    ].join('\n'),
    html: svg() +
      sq.I('dbi-sq-cl', 20, 8, '決済の p95 レイテンシ · ms', { cls: 'dbi-lbl' }) +
      sq.I('dbi-sq-ax', 20, 150, '', { w: 372, h: 2, style: 'background:var(--line-strong)' }) +
      SQ_P95.map(function (v, i) {
        var h = sqBarH(v);
        return sq.I('dbi-sq-b' + i, 28 + i * 36, 150 - h, '<small class="dbi-sq-v">' + comma(v) + '</small><small class="dbi-sq-t">' + SQ_T[i] + '</small>', { w: 28, h: h, cls: 'dbi-sq-bar gray' });
      }).join('') +
      sq.I('dbi-sq-ps', 420, 8, '<div class="hd">pg_stat_statements · 上位 3 件</div>' +
        '<div class="dbi-kv" id="dbi-sq-ps0"><i>SELECT … FROM orders WHERE …</i><b>2,310 ms</b></div>' +
        '<div class="dbi-kv"><i>UPDATE stock SET …</i><b>4 ms</b></div>' +
        '<div class="dbi-kv"><i>SELECT … FROM products …</i><b>1 ms</b></div>', { w: 360, cls: 'card purple' }) +
      sq.I('dbi-sq-ex', 20, 190, '<div class="hd" id="dbi-sq-exh">–</div>' +
        '<div class="dbi-kv"><i>調べた行数</i><b id="dbi-sq-ex1">–</b></div>' +
        '<div class="dbi-kv"><i>読んだページ</i><b id="dbi-sq-ex2">–</b></div>' +
        '<div class="dbi-kv"><i>1 回あたりの時間</i><b id="dbi-sq-ex3">–</b></div>', { w: 380, cls: 'card red' }) +
      sq.I('dbi-sq-log', 420, 150, '<div class="hd">変更履歴 · 昨夜</div>' +
        '<div class="dbi-kv"><i>23:10</i><b>マイグレーション 0142 をデプロイ</b></div>' +
        '<div class="dbi-kv"><i>内容</i><b>インデックス 6 個の名前を変更</b></div>' +
        '<div class="dbi-kv"><i>mistake</i><b>orders_cust_status dropped</b></div>', { w: 360, cls: 'card amber' }) +
      sq.I('dbi-sq-fix', 420, 150, '<div class="hd">作り直し方</div>' +
        '<div class="dbi-kv"><i>CREATE INDEX</i><b>書き込みを止める: 決済停止</b></div>' +
        '<div class="dbi-kv"><i>… CONCURRENTLY</i><b>書き込み継続 · 作成は遅い</b></div>' +
        '<div class="dbi-kv"><i>今回の作成時間</i><b>約 9 分</b></div>', { w: 360, cls: 'card blue' }) +
      sq.I('dbi-sq-rep', 420, 150, '<div class="hd">障害報告書</div>' +
        '<div class="dbi-kv"><i>影響</i><b>決済の遅延 31 分</b></div>' +
        '<div class="dbi-kv"><i>根本原因</i><b>移行でインデックス削除</b></div>' +
        '<div class="dbi-kv"><i>再発防止策</i><b>3 件</b></div>', { w: 360, cls: 'card green' }) +
      sq.note('dbi-sq-n', 20, 330, 760) +
      sq.moral('dbi-sq-moral', 400, '測る、上位クエリを見つける、プランを読む、安全に直す、そして再発を防ぐ'),
    steps: [
      { line: [0, 1], say: '12:00、Sakura Mart でタイムセールが始まります。数分のうちに決済の <b>p95 レイテンシ</b>が約 40 ms から <b>2,400 ms</b> 超に跳ね上がります。データベースの CPU は 95% です。', run: function (a) {
        sqPaint(a, { bars: 4 });
        H.say(a, 'dbi-sq-n', 'red', 'p95 = リクエストの 95% がこれより速いという値です。お客様がカートを放棄しています。');
      }, wait: 3800 },
      { line: 1, say: '最初の切り分け: データベースが原因か？ アプリケーションのトレースを見ると、決済 1 回のうち <b>2.3 秒</b>が 1 つの SQL 呼び出しの中で使われています。', run: function (a) {
        sqPaint(a, { bars: 5 });
        H.say(a, 'dbi-sq-n', 'blue', '推測しないこと。誰かが何かを再起動する前に、トレースや APM ツールで時間がどこにかかっているかを確かめます。');
      }, wait: 3600 },
      { line: [2, 3, 4, 5], say: '<b>pg_stat_statements</b> はクエリを合計時間で順位付けします。1 つのクエリが突出しています。顧客とステータスによる注文検索で、1 回あたり <b>2,310 ms</b> です。', run: function (a) {
        sqPaint(a, { bars: 6, stat: 'hl' });
        H.say(a, 'dbi-sq-n', 'purple', 'pg_stat_statements は、正規化したクエリごとに呼び出し回数と時間を記録する PostgreSQL の拡張機能です。');
      }, wait: 3800 },
      { line: [6, 7, 8, 9, 10, 11], say: 'そのクエリで <b>EXPLAIN ANALYZE</b>: <b>Seq Scan</b> です。8,000,000 行すべて、 ' + comma(SQ_PAGES) + ' ページを読んで、返すのは <b>2 行</b>です。', run: function (a) {
        sqPaint(a, { bars: 6, stat: 'hl', ex: 'before' });
        H.say(a, 'dbi-sq-n', 'red', 'このクエリは以前は速かったのです。2 行の答えのために大きなテーブルを Seq Scan するのは、インデックスがないか使われていないということです。');
      }, wait: 4000 },
      { line: [12, 13], say: '変更履歴が答えを教えてくれます。昨夜のマイグレーションがインデックスの名前を変え、新しいものを作らずに <b>orders_cust_status を削除</b>していました。', run: function (a) {
        sqPaint(a, { bars: 7, ex: 'before', card: 'log' });
        H.say(a, 'dbi-sq-n', 'amber', '夜は通信量が少なかったので、誰も気づきませんでした。正午のセールで表に出たのです。');
      }, wait: 3800 },
      { line: [14, 15, 16], say: '慎重に直します。通常の <b>CREATE INDEX</b> は作成の間ずっと orders への書き込みをブロックするので、決済が止まってしまいます。<b>CREATE INDEX CONCURRENTLY</b> なら書き込みを続けられます。', run: function (a) {
        sqPaint(a, { bars: 8, ex: 'before', card: 'fix' });
        H.say(a, 'dbi-sq-n', 'blue', 'CONCURRENTLY は時間がかかり、トランザクションブロックの中では実行できません。失敗すると無効なインデックスが残るので、削除してやり直します。');
      }, wait: 4200 },
      { line: [17, 18, 19, 20, 21], say: '作成が終わると、同じ EXPLAIN で <b>Index Scan</b> になります。読むのはインデックスのページ 3 枚とヒープのページ 2 枚です（以前は ' + comma(SQ_PAGES) + ' ページ）。', run: function (a) {
        sqPaint(a, { bars: 8, ex: 'after', card: 'fix' });
        H.say(a, 'dbi-sq-n', 'green', '同じ SQL、同じデータ。変わったのはアクセス経路だけです。');
      }, wait: 3600 },
      { line: 22, say: '12:31 には p95 が <b>35 ms</b> に戻ります。障害中より約 <b>' + SQ_X + '倍</b>速くなりました。売上も回復します。', run: function (a) {
        sqPaint(a, { bars: 10, ex: 'after' });
        H.say(a, 'dbi-sq-n', 'green', '1 時間は見守りましょう。CPU が正常に戻り、別のクエリが上位に来ていないことを確認します。');
      }, wait: 3600 },
      { line: [12, 13], say: '誰も責めない形で<b>障害報告書</b>を書きます。時系列、影響、根本原因、そして<b>再発防止策</b>です。', run: function (a) {
        sqPaint(a, { bars: 10, card: 'rep' });
        H.say(a, 'dbi-sq-n', 'blue', 'アクション: マイグレーションでのインデックス削除を検出する CI チェック、大きなテーブルへの Seq Scan のアラート、大型セール前の毎回の負荷テスト。');
      }, wait: 4200 },
      { line: 22, say: '日本では、顧客はこの報告書を早く求めるのが普通です。多くの場合、当日中に第一報を出し、再発防止策は後から続けます。', run: function (a) {
        sqPaint(a, { bars: 10, card: 'rep' }, ['dbi-sq-moral']);
        a.hide('dbi-sq-n');
      }, wait: 3800 }
    ]
  });

  /* ======================= 14. Incident: the table that kept growing ======================= */
  var VB_LIVE = 50000, VB_DEAD = 9150000, VB_PER = 78, VB_PAGE = 8192;
  var VB_PAGES = Math.ceil((VB_LIVE + VB_DEAD) / VB_PER), VB_MB = Math.floor(VB_PAGES * VB_PAGE / Math.pow(2, 20));
  var VB_NEED = Math.ceil(VB_LIVE / VB_PER), VB_NEED_MB = Math.round(VB_NEED * VB_PAGE / Math.pow(2, 20));
  var VB_BOX = Math.round(VB_PAGES / 20 / 100) * 100;
  if (VB_PAGES !== 117949 || VB_MB !== 921 || VB_NEED !== 642 || VB_NEED_MB !== 5 || VB_BOX !== 5900) throw new Error('vacuum-bloat: data');
  var vb = H.reg();
  var vbCells = range(20).map(function (i) { return 'dbi-vb-c' + i; });
  var vbStat = function (a, dead, size, last) {
    a.text('dbi-vb-sd', dead); a.text('dbi-vb-ss', size); a.text('dbi-vb-sl', last);
  };
  /* st: strip ('bloat'|'free'|'shrunk'), card, stats */
  var vbPaint = function (a, st, extra) {
    var on = ['dbi-vb-sl0', 'dbi-vb-st', 'dbi-vb-n'];
    on = on.concat(st.strip === 'shrunk' ? ['dbi-vb-c0'] : vbCells);
    if (st.card) on.push('dbi-vb-' + st.card);
    vb.paint(a, on.concat(extra || []));
    vbCells.forEach(function (id, i) {
      a.rm(id, 'dbi-free dbi-dead');
      if (i === 0) { tone(a, id, 'green'); return; }
      if (st.strip === 'free') { tone(a, id, 'gray'); a.add(id, 'dbi-free'); } else { tone(a, id, 'gray'); a.add(id, 'dbi-dead'); }
    });
    a.text('dbi-vb-sl0', st.strip === 'shrunk' ? 'pg_repack 後の job_queue ファイル · <b>' + VB_NEED + ' ページ ≈ ' + VB_NEED_MB + ' MB</b>' : 'job_queue ファイル · 1 マス ≈ <b>' + comma(VB_BOX) + ' pages</b>');
    vbStat(a, st.dead || comma(VB_DEAD), st.size || VB_MB + ' MB', st.last || '6 分前に実行 · 削除 0');
    tone(a, 'dbi-vb-st', st.stTone || 'red');
    tone(a, 'dbi-vb-hz', st.hzTone || 'red');
    a.text('dbi-vb-hzs', st.hz || '月 09:12 · 3 日前');
  };

  S.push({
    level: 'pro', id: 'vacuum-bloat', title: '障害対応: 増え続けるテーブル', pillar: '運用', file: 'bloat_fix.sql', lang: 'sql',
    tag: '小さなジョブキューのテーブルが 1 GB 近くまで膨らみ、ディスクがいっぱいになります。原因はデータではなく、片付けられない<b>不要な行バージョン</b>です。忘れられたトランザクションが 1 つ、まだ<b>開いたまま</b>なのです。',
    code: [
      '-- PaperKite · job_queue table · disk 85%',
      'SELECT n_live_tup, n_dead_tup,',
      '       last_autovacuum',
      'FROM pg_stat_user_tables',
      'WHERE relname = \'job_queue\';',
      '-- 50000 | 9150000 | 6 min ago (removed 0)',
      'SELECT pid, state, xact_start',
      'FROM pg_stat_activity',
      'WHERE state = \'idle in transaction\'',
      'ORDER BY xact_start;',
      '-- 4821 | idle in transaction | Mon 09:12',
      'SELECT pg_terminate_backend(4821);',
      'VACUUM (VERBOSE) job_queue;',
      '-- dead rows removed; file still 921 MB',
      '-- shrink: VACUUM FULL (locks the table)',
      '-- or pg_repack (online), in a quiet hour',
      'ALTER SYSTEM SET',
      '  idle_in_transaction_session_timeout',
      '  = \'10min\';',
      'SELECT pg_reload_conf();'
    ].join('\n'),
    html: svg() +
      vb.I('dbi-vb-sl0', 20, 8, '', { cls: 'dbi-lbl' }) +
      vbCells.map(function (id, i) { return vb.I(id, 20 + i * 38, 30, i === 0 ? '<small>live</small>' : '', { w: 32, h: 56, cls: 'dbi-cell gray' }); }).join('') +
      vb.I('dbi-vb-st', 20, 104, '<div class="hd">pg_stat_user_tables · job_queue</div>' +
        '<div class="dbi-kv"><i>live rows</i><b>' + comma(VB_LIVE) + '</b></div>' +
        '<div class="dbi-kv"><i>不要な行</i><b id="dbi-vb-sd">–</b></div>' +
        '<div class="dbi-kv"><i>テーブルサイズ</i><b id="dbi-vb-ss">–</b></div>' +
        '<div class="dbi-kv"><i>最後の autovacuum</i><b id="dbi-vb-sl">–</b></div>', { w: 380, cls: 'card red' }) +
      vb.I('dbi-vb-life', 420, 104, '<div class="hd">1 つのジョブに 3 つのバージョン</div>' +
        '<div class="row"><span class="chip gray">pending</span><span class="chip gray">running</span><span class="chip green">done</span></div>' +
        '<div class="dbi-kv"><i>ジョブごと</i><b>不要バージョン 2 つ</b></div>' +
        '<div class="dbi-kv"><i>1 日のジョブ数</i><b>約 150 万</b></div>', { w: 360, cls: 'card amber' }) +
      vb.I('dbi-vb-hz', 420, 104, '<div class="hd">oldest open transaction</div>' +
        '<div class="dbi-kv"><i>pid</i><b>4821</b></div>' +
        '<div class="dbi-kv"><i>state</i><b>idle in transaction</b></div>' +
        '<div class="dbi-kv"><i>開始</i><b id="dbi-vb-hzs">–</b></div>' +
        '<div class="dbi-kv"><i>クライアント</i><b>BI ツール、COMMIT 忘れ</b></div>', { w: 360, cls: 'card red' }) +
      vb.I('dbi-vb-fix', 420, 104, '<div class="hd">ファイルを縮める</div>' +
        '<div class="dbi-kv"><i>VACUUM</i><b>領域を再利用 · ファイルはそのまま</b></div>' +
        '<div class="dbi-kv"><i>VACUUM FULL</i><b>縮む · テーブルをロック</b></div>' +
        '<div class="dbi-kv"><i>pg_repack</i><b>縮む · ロックは短時間だけ</b></div>', { w: 360, cls: 'card blue' }) +
      vb.I('dbi-vb-prev', 420, 104, '<div class="hd">再発防止策</div>' +
        '<div class="dbi-kv"><i>タイムアウト</i><b>idle in transaction: 10 分</b></div>' +
        '<div class="dbi-kv"><i>アラート</i><b>最古のトランザクション &gt; 1 時間</b></div>' +
        '<div class="dbi-kv"><i>アラート</i><b>不要な行 &gt; テーブルの 20%</b></div>' +
        '<div class="dbi-kv"><i>BI ツール</i><b>読み取り専用ユーザー + 自動コミット</b></div>', { w: 360, cls: 'card green' }) +
      vb.note('dbi-vb-n', 20, 286, 380) +
      vb.moral('dbi-vb-moral', 400, '不要な行には片付けが必要で、片付けにはすべてのトランザクションの終了が必要'),
    steps: [
      { line: 0, say: 'アラート: データベースのディスクが <b>85%</b> 埋まっています。job_queue テーブルは ' + VB_MB + ' MB あるのに、生きている行は <b>' + comma(VB_LIVE) + '</b> 行だけです。', run: function (a) {
        vbPaint(a, { strip: 'bloat' });
        H.say(a, 'dbi-vb-n', 'red', '灰色のマスは不要な行バージョンでいっぱいのページです。緑のマスが本当のデータのすべてです。');
      }, wait: 3800 },
      { line: 0, say: 'キューはなぜ膨らむのでしょう？ 各ジョブは 2 回更新されます（pending → running → done）。MVCC では更新のたびに<b>不要バージョン</b>が残ります。', run: function (a) {
        vbPaint(a, { strip: 'bloat', card: 'life' });
        H.say(a, 'dbi-vb-n', 'amber', '普段は autovacuum が数分以内に不要バージョンを取り除くので、テーブルは小さいままです。');
      }, wait: 3800 },
      { line: [1, 2, 3, 4, 5], say: 'pg_stat_user_tables: 不要な行は <b>' + comma(VB_DEAD) + ' 行</b>。autovacuum は 6 分前に動きましたが、<b>何も取り除いていません</b>。', run: function (a) {
        vbPaint(a, { strip: 'bloat', card: 'life' });
        a.flash('dbi-vb-sl', 'changed');
        H.say(a, 'dbi-vb-n', 'red', 'VACUUM は動いているので、VACUUM 自体の問題ではありません。何かがそれを止めています。');
      }, wait: 3800 },
      { line: [6, 7, 8, 9], say: 'VACUUM が取り除けるのは、<b>開いているどのトランザクション</b>からも見える可能性のないバージョンだけです。だから<b>最も古い開いたトランザクション</b>を探します。', run: function (a) {
        vbPaint(a, { strip: 'bloat', card: 'hz' });
        H.say(a, 'dbi-vb-n', 'red', 'この境界を <b>xmin horizon</b> と呼びます。古いスナップショット 1 つが、データベース全体の境界を止めてしまいます。');
      }, wait: 3800 },
      { line: 10, say: '見つかりました。pid 4821 が月曜 09:12 から <b>idle in transaction</b> です。BI ツールがトランザクションを開き、クエリを 1 回実行したまま、コミットしていませんでした。', run: function (a) {
        vbPaint(a, { strip: 'bloat', card: 'hz' });
        a.flash('dbi-vb-hz', 'shake');
        H.say(a, 'dbi-vb-n', 'amber', '誰かを止めるロックは持っていないので、3 日間誰も気づかなかったのです。');
      }, wait: 3800 },
      { line: [11, 12], say: '持ち主に確認してから、<b>pg_terminate_backend(4821)</b> で終了させます。これで VACUUM が <b>' + comma(VB_DEAD) + '</b> 行の不要な行をすべて取り除けます。', run: function (a) {
        vbPaint(a, { strip: 'free', card: 'hz', dead: '0', last: 'たった今 · 削除 ' + comma(VB_DEAD), stTone: 'amber', hzTone: 'green', hz: '2 秒より古いものなし' });
        H.say(a, 'dbi-vb-n', 'green', 'ページは<b>空になり再利用可能</b>（破線）になりました。新しい行がここを埋めていきます。');
      }, wait: 4000 },
      { line: [13, 14, 15], say: 'でもファイルはまだ <b>' + VB_MB + ' MB</b> です。通常の VACUUM は領域を再利用のために取っておき、返しはしません。縮めるには方法を選びます。', run: function (a) {
        vbPaint(a, { strip: 'free', card: 'fix', dead: '0', last: 'たった今 · 削除 ' + comma(VB_DEAD), stTone: 'amber' });
        H.say(a, 'dbi-vb-n', 'blue', 'VACUUM FULL は排他ロックをかけてテーブルを書き直すので、キューが止まります。pg_repack（拡張機能）ならオンラインで作り直せます。');
      }, wait: 4200 },
      { line: 15, say: '空いている時間帯に <b>pg_repack</b> を実行すると、テーブルに必要なのは <b>' + VB_NEED + ' ページ</b>、約 ' + VB_NEED_MB + ' MB だけになります。ディスク使用量も通常に戻ります。', run: function (a) {
        vbPaint(a, { strip: 'shrunk', card: 'fix', dead: '0', size: VB_NEED_MB + ' MB', last: 'normal', stTone: 'green' });
        H.say(a, 'dbi-vb-n', 'green', comma(VB_LIVE) + ' 行 ÷ 1 ページ 78 行 = ' + VB_NEED + ' ページ。');
      }, wait: 3800 },
      { line: [16, 17, 18, 19], say: '再発防止: <b>idle_in_transaction_session_timeout</b> でそのようなセッションを 10 分後に終了させ、アラートで最古のトランザクションと不要な行の比率を監視します。', run: function (a) {
        vbPaint(a, { strip: 'shrunk', card: 'prev', dead: '0', size: VB_NEED_MB + ' MB', last: 'normal', stTone: 'green' });
        H.say(a, 'dbi-vb-n', 'blue', 'レポートツールには自動コミットの読み取り専用ユーザーを与えるか、レプリカに向けます。');
      }, wait: 4000 },
      { line: 19, say: '肥大化は症状です。原因は開きっぱなしのトランザクション 1 つでした。<b>見つけて、終わらせて、再発を防ぐ</b>ことです。', run: function (a) {
        vbPaint(a, { strip: 'shrunk', card: 'prev', dead: '0', size: VB_NEED_MB + ' MB', last: 'normal', stTone: 'green' }, ['dbi-vb-moral']);
        a.hide('dbi-vb-n');
      }, wait: 3600 }
    ]
  });

  /* ======================= 15. DR drill: Tokyo to Osaka ======================= */
  var DR_RPO = 60, DR_RTO = 60, DR_LAG = [0.8, 1.2, 0.9, 4.0, 1.1];
  var DR_EV = [['10:00', '訓練開始、顧客へ通知'], ['10:02', '書き込み停止（メンテナンス画面）'], ['10:04', '大阪の遅延 = 0 を確認'],
    ['10:06', '大阪のレプリカを昇格'], ['10:15', 'DNS を大阪に切り替え'], ['10:31', 'バッチジョブ失敗: 東京のホストがハードコード'],
    ['10:36', '設定を修正、バッチを再実行'], ['10:38', 'スモークテスト合格: サービス復旧']];
  var drMin = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
  var DR_WORST = Math.max.apply(null, DR_LAG), DR_RTOM = drMin(DR_EV[7][0]) - drMin(DR_EV[1][0]);
  if (DR_WORST !== 4 || DR_RTOM !== 36 || DR_WORST > DR_RPO || DR_RTOM > DR_RTO) throw new Error('dr-drill: data');
  var dr = H.reg();
  var drRows = range(8).map(function (i) { return 'dbi-dr-e' + i; });
  var drCard = function (id, x, w, title, k1, k2) {
    return dr.I(id, x, 60, '<div class="hd" id="' + id + 'h">' + title + '</div><div class="dbi-kv"><i>' + k1 + '</i><b id="' + id + 'a">–</b></div><div class="dbi-kv"><i>' + k2 + '</i><b id="' + id + 'b">–</b></div>', { w: w, cls: 'card gray' });
  };
  /* st: rows shown, row tones, card texts, targets, findings */
  var drPaint = function (a, st, extra) {
    var on = ['dbi-dr-tk', 'dbi-dr-os', 'dbi-dr-p', 'dbi-dr-s', 'dbi-dr-r', 'dbi-dr-w1', 'dbi-dr-n'];
    if (st.find) on.push('dbi-dr-find'); else on = on.concat(drRows.slice(0, st.n || 0));
    if (st.tg) on.push('dbi-dr-tg');
    dr.paint(a, on.concat(extra || []));
    drRows.forEach(function (id, i) { tone(a, id, i === 5 ? 'red' : i === 7 ? 'green' : 'blue'); a.rm(id, 'glow'); });
    if (st.n && !st.find) a.add(drRows[st.n - 1], 'glow');
    a.text('dbi-dr-pa', st.pa || 'takes writes'); a.text('dbi-dr-pb', '東京 ゾーン a');
    a.text('dbi-dr-sa', 'sync'); a.text('dbi-dr-sb', 'ゾーン障害では RPO 0');
    a.text('dbi-dr-rh', st.rh || 'レプリカ · 大阪'); a.text('dbi-dr-ra', st.ra || 'async');
    a.text('dbi-dr-rb', st.rb || '遅延は約 1 秒');
    tone(a, 'dbi-dr-p', st.pt || 'blue'); tone(a, 'dbi-dr-s', 'green'); tone(a, 'dbi-dr-r', st.rt || 'amber');
    a.text('dbi-dr-tg1', st.lag || 'まだ測っていません'); a.text('dbi-dr-tg2', st.rto || 'まだ測っていません');
    tone(a, 'dbi-dr-tg', st.tgt || 'purple');
  };

  S.push({
    level: 'pro', id: 'dr-drill', title: 'DR 訓練: 東京から大阪へのフェイルオーバー', pillar: 'レジリエンス', file: 'dr_drill.py',
    tag: '架空の決済会社が東京でデータベースを動かし、大阪にレプリカを置いています。年に 1 回、フェイルオーバーできることを<b>証明</b>します。<b>RPO</b> を測り、<b>ランブック</b>を実行し、<b>RTO</b> を計測し、訓練で見つかった問題を直します。',
    code: [
      'RPO_S, RTO_MIN = 60, 60    # contract targets',
      'lag_s = [0.8, 1.2, 0.9, 4.0, 1.1]  # seconds',
      'worst = max(lag_s)',
      'print(worst, worst <= RPO_S)       # 4.0 True',
      'drill = [("10:00", "start, notify clients"),',
      '         ("10:02", "stop writes"),',
      '         ("10:04", "Osaka lag = 0"),',
      '         ("10:06", "promote Osaka"),',
      '         ("10:15", "DNS -> Osaka"),',
      '         ("10:31", "batch job fails"),',
      '         ("10:36", "fixed, rerun"),',
      '         ("10:38", "smoke tests pass")]',
      'def minutes(t):',
      '    h, m = map(int, t.split(":"))',
      '    return h * 60 + m',
      'rto = minutes("10:38") - minutes("10:02")',
      'print(rto, rto <= RTO_MIN)         # 36 True'
    ].join('\n'),
    html: svg(dr.W('dbi-dr-w1', 'M 130 172 C 220 196, 520 196, 600 172', { cls: 'dashed' })) +
      dr.I('dbi-dr-tk', 20, 24, '<span class="region-l">東京リージョン</span>', { w: 420, h: 156, cls: 'dbi-reg' }) +
      dr.I('dbi-dr-os', 460, 24, '<span class="region-l">大阪リージョン</span>', { w: 320, h: 156, cls: 'dbi-reg' }) +
      drCard('dbi-dr-p', 34, 190, 'primary', 'role', 'where') +
      drCard('dbi-dr-s', 236, 190, 'standby', 'mode', 'why') +
      drCard('dbi-dr-r', 474, 292, 'レプリカ · 大阪', 'mode', 'lag') +
      DR_EV.map(function (e, i) { return dr.I('dbi-dr-e' + i, 20, 200 + i * 24, '<b>' + e[0] + '</b><span>' + e[1] + '</span>', { w: 470, h: 21, cls: 'dbi-row blue' }); }).join('') +
      dr.I('dbi-dr-find', 20, 200, '<div class="hd">訓練の指摘事項 → アクション</div>' +
        '<div class="dbi-kv"><i>1</i><b>バッチのホスト直書き → 設定へ</b></div>' +
        '<div class="dbi-kv"><i>2</i><b>DNS 切替が手作業（9 分）→ スクリプト化</b></div>' +
        '<div class="dbi-kv"><i>3</i><b>東京への切り戻し → 来月リハーサル</b></div>', { w: 470, cls: 'card green' }) +
      dr.I('dbi-dr-tg', 510, 200, '<div class="hd">目標（架空の契約）</div>' +
        '<div class="dbi-kv"><i>RPO ≤ 60 s</i><b id="dbi-dr-tg1">–</b></div>' +
        '<div class="dbi-kv"><i>RTO ≤ 60 min</i><b id="dbi-dr-tg2">–</b></div>', { w: 270, cls: 'card purple' }) +
      dr.note('dbi-dr-n', 510, 316, 270) +
      dr.moral('dbi-dr-moral', 404, 'リハーサルしていないフェイルオーバー計画は、ただの願望にすぎない'),
    steps: [
      { line: 0, say: 'Kumo Pay は <b>東京</b>で PostgreSQL を動かしています。プライマリ、別ゾーンの<b>同期スタンバイ</b>、そしてリージョン規模の災害に備えて<b>大阪</b>に<b>非同期レプリカ</b>です。', run: function (a) {
        drPaint(a, {});
        H.say(a, 'dbi-dr-n', 'blue', 'ゾーン障害: スタンバイに切り替え、何も失いません。リージョン障害: 大阪へ。失うのは最大でレプリカの遅延分です。');
      }, wait: 4000 },
      { line: 0, say: '目標は契約で決まっています。失うデータは最大 <b>60 秒</b>分（RPO）、復旧は <b>60 分</b>以内（RTO）です。', run: function (a) {
        drPaint(a, { tg: true });
        H.say(a, 'dbi-dr-n', 'purple', '日本の金融機関の顧客は、FISC の安全対策基準に沿った設計や、報告書付きの定期的な DR テストを求めることがよくあります。最新の要件は公式の情報源で確認してください。');
      }, wait: 4600 },
      { line: [1, 2, 3], say: '訓練の前に、忙しい 1 週間の東京 → 大阪の遅延を測ります。最悪のサンプルは <b>' + DR_WORST.toFixed(1) + ' 秒</b>で、RPO の 60 秒に十分収まっています。', run: function (a) {
        drPaint(a, { tg: true, lag: 'worst ' + DR_WORST.toFixed(1) + ' s ✓', rb: '0.8–4.0 s' });
        H.say(a, 'dbi-dr-n', 'green', '遅延は、計画外のフェイルオーバーで失われるデータの量です。夜ではなくピーク時に測りましょう。');
      }, wait: 4000 },
      { line: [4, 5], say: '10:00 訓練開始、顧客に通知します。10:02 メンテナンス画面を出して書き込みを<b>止める</b>ので、計画的な切り替えでは何も失いません。', run: function (a) {
        drPaint(a, { n: 2, tg: true, lag: '最悪 4.0 秒 ✓', rb: 'catching up', pa: 'writes stopped', pt: 'gray' });
        H.say(a, 'dbi-dr-n', 'blue', 'RTO の計測は書き込みを止めた時点から始まります。');
      }, wait: 3800 },
      { line: [6, 7], say: '10:04 大阪がすべてを再生し終えました: <b>遅延 0</b>。10:06 大阪のレプリカを<b>昇格</b>させ、新しいプライマリにします。', run: function (a) {
        drPaint(a, { n: 4, tg: true, lag: '最悪 4.0 秒 ✓', pa: 'writes stopped', pt: 'gray', rh: '新プライマリ · 大阪', ra: 'takes writes', rb: '0', rt: 'green' });
        a.flash('dbi-dr-r');
        H.say(a, 'dbi-dr-n', 'green', 'PostgreSQL では pg_promote()、または HA ツールやクラウドサービスのフェイルオーバーコマンドを使います。');
      }, wait: 4000 },
      { line: 8, say: '10:15 <b>DNS</b> を切り替え、アプリケーションは大阪に接続するようになりました。この作業は<b>手作業</b>で、9 分かかりました。', run: function (a) {
        drPaint(a, { n: 5, tg: true, lag: '最悪 4.0 秒 ✓', pa: 'old primary', pt: 'gray', rh: '新プライマリ · 大阪', ra: 'takes writes', rb: '0', rt: 'green' });
        H.say(a, 'dbi-dr-n', 'amber', 'データベースのエンドポイントの DNS TTL は短くしておきましょう。そうしないと接続が東京を向いたままになります。');
      }, wait: 3800 },
      { line: [9, 10], say: '10:31 夜間バッチジョブが<b>失敗</b>します。東京のデータベースのホストがハードコードされていました。10:36 に修正して再実行。これこそ訓練をする理由です。', run: function (a) {
        drPaint(a, { n: 7, tg: true, lag: '最悪 4.0 秒 ✓', pa: 'old primary', pt: 'gray', rh: '新プライマリ · 大阪', ra: 'takes writes', rb: '0', rt: 'green' });
        H.say(a, 'dbi-dr-n', 'red', '指摘事項 1。本当の災害なら、このジョブは何日も気づかれずに失敗し続けていたでしょう。');
      }, wait: 4000 },
      { line: [11, 12, 13, 14, 15, 16], say: '10:38 スモークテストに合格し、サービスが復旧します。RTO = 10:38 − 10:02 = <b>' + DR_RTOM + ' 分</b>で、目標の 60 分以内です。', run: function (a) {
        drPaint(a, { n: 8, tg: true, tgt: 'green', lag: '最悪 4.0 秒 ✓', rto: DR_RTOM + ' 分 ✓', pa: 'old primary', pt: 'gray', rh: '新プライマリ · 大阪', ra: 'takes writes', rb: '0', rt: 'green' });
        H.say(a, 'dbi-dr-n', 'green', 'どちらの目標も、証拠付きで達成しました。タイムスタンプ、遅延サンプル、テスト結果です。');
      }, wait: 4000 },
      { line: 16, say: '訓練報告書には指摘事項と担当者付きのアクションを並べます。ホストの直書きをやめて設定にすること、DNS 切り替えのスクリプト、そして東京への<b>切り戻し</b>のリハーサルです。', run: function (a) {
        drPaint(a, { find: true, tg: true, tgt: 'green', lag: '最悪 4.0 秒 ✓', rto: DR_RTOM + ' 分 ✓', pa: 'old primary', pt: 'gray', rh: '新プライマリ · 大阪', ra: 'takes writes', rb: '0', rt: 'green' });
        H.say(a, 'dbi-dr-n', 'blue', '切り戻しは 2 回目のフェイルオーバーです。専用の計画と専用の訓練が必要です。');
      }, wait: 4200 },
      { line: 0, say: '訓練のたびに、本当の災害での停止時間は短くなります。定期的に、そして大きな構成変更のたびに繰り返しましょう。', run: function (a) {
        drPaint(a, { find: true, tg: true, tgt: 'green', lag: '最悪 4.0 秒 ✓', rto: DR_RTOM + ' 分 ✓', pa: 'old primary', pt: 'gray', rh: '新プライマリ · 大阪', ra: 'takes writes', rb: '0', rt: 'green' }, ['dbi-dr-moral']);
        a.hide('dbi-dr-n');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'slow-query-incident': {
      facts: [['p95 latency', 'リクエストの 95% がこの時間内に終わるという値。運の悪いユーザーの多くが感じる遅さを示します。'],
        ['pg_stat_statements', '正規化したクエリごとに呼び出し回数と時間を集計する PostgreSQL の拡張機能。'],
        ['CREATE INDEX CONCURRENTLY', '書き込みをブロックせずにインデックスを作る。遅く、トランザクションブロックの中では使えない。'],
        ['障害報告書', '障害報告書。日本の顧客がよく求めるもの: 時系列、影響、原因、再発防止策。']],
      pitfalls: ['まずデータベースを再起動してしまう: 証拠が消え、問題は再発します。',
        '営業時間中に忙しいテーブルで通常の CREATE INDEX を実行し、すべての書き込みを止めてしまう。',
        '症状は直したが、報告書の再発防止策を省いてしまう。'],
      uses: ['EC サイトのセール日やキャンペーン日の障害。',
        'リリース前に、マイグレーションでインデックスが削除・改名されていないかレビューする。'],
      interview: [{ q: 'クエリが急に遅くなりました。どこから始めますか？', a: 'メトリクスで時間がどこにかかっているかを確かめ、クエリ統計で上位のクエリを見つけ、その EXPLAIN ANALYZE のプランを期待と比べます。' },
        { q: '本番で CREATE INDEX CONCURRENTLY を使うのはなぜですか？', a: '作成中に書き込みを締め出さないので、アプリケーションが動き続けます。代わりに作成が遅くなることを受け入れます。' }]
    },
    'vacuum-bloat': {
      facts: [['肥大化（ブロート）', '不要な行バージョンや空のページが占めている、テーブルとインデックスの領域。'],
        ['xmin horizon', 'まだ必要とされている最も古いスナップショット。VACUUM はそれより新しいバージョンを取り除けない。'],
        ['idle in transaction', 'トランザクションを開いたまま何もしていないセッション。'],
        ['pg_repack', '短いロックだけで、テーブルとインデックスをオンラインで作り直す拡張機能。']],
      pitfalls: ['営業時間中に忙しいテーブルで VACUUM FULL を実行する: 書き直しの間ずっと排他ロックを持ちます。',
        '「リソース節約」のために autovacuum を止める。',
        '持ち主に確認せず、何をしているかも調べずにセッションを強制終了する。'],
      uses: ['更新の多いキューやステータスのテーブル。',
        '容量計画: 不要な行の比率と最古のトランザクションの経過時間をメインのダッシュボードに出す。'],
      interview: [{ q: 'autovacuum は動いているのに不要な行が増え続けます。なぜですか？', a: '何かが xmin horizon を止めています。長時間または idle in transaction のセッション、古いレプリケーションスロット、フィードバックを有効にしたレプリカ上の長いクエリなどです。' },
        { q: 'VACUUM はディスク領域を OS に返しますか？', a: '通常は返しません。テーブル内の領域を再利用可能にするだけです。ファイルを縮めるには VACUUM FULL か pg_repack でテーブルを書き直します。' }]
    },
    'dr-drill': {
      facts: [['DR 訓練', '復旧計画が機能することを証明する、計画的で時間を計るフェイルオーバーのテスト。'],
        ['RPO / RTO', '業務部門や顧客と合意した、最大のデータ損失と最大の停止時間。'],
        ['切り戻し（フェイルバック）', 'フェイルオーバーの後、サービスを元のサイトに戻すこと。'],
        ['FISC 安全対策基準', '日本の金融機関で広く使われている安全対策の基準。最新の内容は公式の情報源で確認してください。']],
      pitfalls: ['データベースだけをテストし、ジョブ、DNS、シークレット、接続文字列を忘れる。',
        '遅延が小さい夜に測り、ピーク時には守れない RPO を約束してしまう。',
        '切り戻しのリハーサルをせず、何か月も DR リージョンにとどまってしまう。'],
      uses: ['日本の銀行、決済、保険のシステムの年次 DR テスト。',
        '東京と大阪のクラウドリージョンを、本番サイトと DR サイトとして使う。'],
      interview: [{ q: '訓練では RTO をどう測りますか？', a: 'サービスが止まった瞬間（書き込み停止または障害宣言）から、新しいプライマリでスモークテストに合格するまでを、記録したタイムスタンプで測ります。' },
        { q: 'DR でリージョンをまたぐ非同期レプリカがよく使われるのはなぜですか？', a: '遠くの同期レプリカはコミットのたびに長い往復時間を加えます。非同期ならコミットは速いままで、リージョン災害のときに小さな遅延分を失うことを受け入れます。' }]
    }
  });
})();
