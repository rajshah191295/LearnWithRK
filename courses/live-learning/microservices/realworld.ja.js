/* Microservices & Event-driven Architecture track: Real world lessons (level 'pro').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses the shared kit window.MSV from core.js; every lesson has one render(a, k) that paints the full
 * picture of step k, so jumping lands on the same picture as playback. Packets are decoration only.
 * Numbers on stage come from fixed data; a check throws if they drift. Effort figures are example estimates.
 * Every class and id starts with msv- (CSS: core.css + realworld.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire, K = window.MSV;
  var S = [];

  /* ======================= 10. Strangler fig migration ======================= */
  (function () {
    var RPM = 2400, ROLL = [0, 0, 0, 0, 0, 10, 100, 100, 100], BUDGET = 0.5, ERR_NEW = 0.12, ERR_OLD = 0.15;
    var PRICE = 1999, RATE = 0.01;
    var legacyPts = Math.floor(PRICE * RATE), newPts = Math.round(PRICE * RATE);
    var route = function (pct, user) { return user % 100 < pct ? 'new' : 'legacy'; };
    if (RPM * 10 / 100 !== 240 || RPM * 50 / 100 !== 1200 || legacyPts !== 19 || newPts !== 20 ||
      route(10, 1234) !== 'legacy' || route(50, 1234) !== 'new' || !(ERR_NEW < BUDGET)) throw new Error('strangler: data');
    var MODS = ['orders', 'points', 'stock', 'billing'];
    var mods = K.ids('msv-sf-m', 4);
    var WIRES = ['msv-sf-w0', 'msv-sf-w1', 'msv-sf-w2', 'msv-sf-w3', 'msv-sf-w4'];
    var ALL = ['msv-sf-lbl', 'msv-sf-u', 'msv-sf-g', 'msv-sf-leg', 'msv-sf-new', 'msv-sf-ndb', 'msv-sf-bar', 'msv-sf-n', 'msv-sf-r1', 'msv-sf-r2', 'msv-sf-sh', 'msv-sf-sy', 'msv-sf-moral'].concat(mods);
    var paint = K.painter(ALL);
    var render = function (a, k) {
      var on = ['msv-sf-lbl', 'msv-sf-u', 'msv-sf-leg'].concat(mods);
      if (k >= 1) on.push('msv-sf-g');
      if (k >= 3) on.push('msv-sf-new', 'msv-sf-ndb');
      if (k >= 4 && k <= 6) on.push('msv-sf-bar');
      if (k === 4) on.push('msv-sf-sh');
      if (k >= 3 && k <= 6) on.push('msv-sf-sy');
      if (k >= 1) on.push('msv-sf-n');
      if (k === 5 || k === 6) on.push('msv-sf-r1', 'msv-sf-r2');
      if (k === 7) on = on.filter(function (id) { return id !== 'msv-sf-m1'; });
      if (k === 8) on.push('msv-sf-moral');
      paint(a, on);
      var pct = k === 5 ? 10 : k === 6 ? 100 : k >= 7 ? 100 : 0;
      var w = ['msv-sf-w0'];
      if (k >= 1) w = ['msv-sf-w1', 'msv-sf-w2'];
      if (k >= 4) w.push('msv-sf-w3');
      if (k >= 3 && k <= 6) w.push('msv-sf-w4');
      K.wires(a, WIRES, w);
      a.rm('msv-sf-w3', 'msv-async msv-ok');
      a.add('msv-sf-w3', k === 4 ? 'msv-async' : 'msv-ok');
      mods.forEach(function (id, i) {
        var t = 'gray';
        if (i === 1 && k >= 2) t = k >= 6 ? 'gray' : 'amber';
        K.tone(a, id, t);
        a.rm(id, 'dim');
        if (i === 1 && k === 6) a.add(id, 'dim');
      });
      a.text('msv-sf-m1-s', k === 6 ? 'トラフィックなし' : k >= 2 ? '最初のスライス' : '');
      a.css('msv-sf-barf', 'width', pct + '%');
      a.text('msv-sf-barl', '新サービスへのポイントトラフィック: <b>' + pct + '%</b> = ' + K.comma(RPM * pct / 100) + ' req/min');
      a.text('msv-sf-new-s', k === 3 ? 'legacy からバックフィル + 同期' : k === 4 ? 'シャドー: 応答を比較' : '稼働中 · 自前のデータベース');
      K.tone(a, 'msv-sf-new', k === 4 ? 'purple' : 'green');
      K.val(a, 'msv-sf-r1', ERR_NEW < BUDGET ? 'green' : 'red', ERR_NEW + '%');
      K.val(a, 'msv-sf-r2', 'gray', ERR_OLD + '%');
      a.text('msv-sf-leg', '<span>' + (k >= 7 ? 'legacy · 残り 3 モジュール' : 'legacy 注文システム · 15 年') + '</span>');
      var NOTE = ['',
        '最初のステップはユーザーにとって何も変えません。前に<b>ルーティングファサード</b>(ゲートウェイ)を置きます。トラフィックはまだすべて legacy に行きます。',
        '<b>最初のスライス</b>を選びます: ポイント。境界が明確で依存が少なく、マーケティングから毎月変更の依頼が来ます。',
        'ポイントサービスを<b>自前のデータベース</b>付きで作ります。過去の残高をバックフィルし、移行中は legacy のデータベースから同期し続けます(CDC)。',
        '<b>シャドートラフィック</b>: 実リクエストのコピーで応答を比較し、ユーザーにはまだ legacy が応えます。例えば ' + K.comma(PRICE) + ' 円の注文で、legacy では ' + legacyPts + ' ポイント、新しいコードでは ' + newPts + ' ポイントになりました。丸めのバグで、本番前に修正しました。',
        '<b>カナリア</b>: ユーザーの 10% を振り分けます(ユーザー ID で決めるので、各ユーザーは片側にとどまります)。新サービスのエラー率は ' + ERR_NEW + '% で、ロールバックの基準 ' + BUDGET + '% を下回っています。ロールバック = ルーティングルールを 1 つ変えるだけ。',
        '50%、そして <b>100%</b> へ。legacy のポイントモジュールにはもうトラフィックが来ません。',
        'legacy システムからポイントモジュールを削除します。イチジクが枝を一本置き換えました。次のスライスは <b>stock</b> です。',
        '古いシステムをファサードの後ろでスライスごとに絞め殺す。どのステップもロールバックできる。'];
      if (k >= 1) K.say(a, 'msv-sf-n', ['', 'blue', 'amber', 'green', 'purple', 'green', 'green', 'blue', 'green'][k], NOTE[k]);
    };
    S.push({
      level: 'pro', id: 'strangler-migration', title: 'モノリスの移行: ストラングラーフィグ', pillar: '移行', file: 'strangler.py',
      tag: '架空の日本の小売業 Hoshino Mart が、15 年使った注文システムから<b>一切れずつ</b>移行します: ルーティングファサード、最初のサービス、シャドートラフィック、カナリア、そして古いコードの削除。',
      code: [
        'POINTS_RPM = 2400                  # points requests per minute',
        'ROLLOUT = [0, 1, 10, 50, 100]      # % of points traffic to the new service',
        'for pct in ROLLOUT:',
        '    print(pct, "% ->", POINTS_RPM * pct // 100, "req/min")',
        'def route(path, pct, user_id):     # the facade: sticky per user',
        '    if path.startswith("/points") and user_id % 100 < pct:',
        '        return "points-service"',
        '    return "legacy"',
        'print(route("/points/balance", 10, 1234))   # 34 >= 10 -> legacy',
        'print(route("/points/balance", 50, 1234))   # 34 < 50 -> points-service',
        'import math',
        '# shadow compare on a 1,999 yen order at 1% points',
        'legacy = math.floor(1999 * 0.01)  # 19: legacy rounds down',
        'new = round(1999 * 0.01)          # 20: new code rounded -> mismatch',
        'print(legacy, new)',
        'ROLLBACK_AT = 0.5                 # % errors that trigger a rollback',
        'print(0.12 < ROLLBACK_AT)         # True: keep going'
      ].join('\n'),
      html: svg(
        wire('msv-sf-w0', 'M 110 120 L 110 186') + wire('msv-sf-w1', 'M 110 104 L 196 104') + wire('msv-sf-w2', 'M 300 130 L 300 186') +
        wire('msv-sf-w3', 'M 404 104 L 560 104') + wire('msv-sf-w4', 'M 404 236 C 500 236, 560 200, 596 166', { cls: 'msv-async' })
      ) +
        K.label('msv-sf-lbl', 20, 12, 'Hoshino Mart · 店舗 + オンライン · <b>ポイント</b>リクエスト ' + K.comma(RPM) + ' / 分') +
        K.svc('msv-sf-u', 20, 72, 180, '顧客', 'アプリ · Web · 店舗', 'blue', 56) +
        K.svc('msv-sf-g', 200, 72, 200, 'ルーティングファサード', 'ゲートウェイ · パスごとのルール', 'purple', 56) +
        I('msv-sf-leg', 20, 186, '<span></span>', { w: 380, h: 96, cls: 'msv-reg gray hidden' }) +
        MODS.map(function (m, i) { return K.svc('msv-sf-m' + i, 32 + i * 92, 204, 86, m, '', 'gray', 64); }).join('') +
        K.svc('msv-sf-new', 560, 72, 220, 'ポイントサービス', '', 'green', 64) +
        K.db('msv-sf-ndb', 600, 150, 140, '▤ points_db', 'green') +
        I('msv-sf-sh', 420, 114, '各リクエストのコピー', { cls: 'msv-msg purple hidden' }) +
        I('msv-sf-sy', 470, 236, '同期(CDC)', { cls: 'msv-msg purple hidden' }) +
        I('msv-sf-bar', 440, 296, '<div class="label" id="msv-sf-barl"></div><span class="msv-bar green"><i id="msv-sf-barf"></i></span>', { w: 340, cls: 'hidden' }) +
        K.note('msv-sf-n', 20, 296, 400) +
        K.ro('msv-sf-r1', 440, 336, 160, '新サービス · エラー率') +
        K.ro('msv-sf-r2', 620, 336, 160, 'legacy · エラー率') +
        K.moral('msv-sf-moral', '一度に全部ではなく、古いシステムをスライスごとに置き換える'),
      steps: K.steps(render, [
        [[0], 'Hoshino Mart の注文システムは<b>15 年もの</b>です。どの変更も四半期ごとのリリースを待ち、全面書き直しをすれば何年も新機能が止まります。'],
        [[4, 7], 'まず<b>ルーティングファサード</b>を前に置きます。顧客にとってはまだ何も変わらず、すべてのルートは legacy を向いています。', function (a) { a.send('msv-sf-u', 'msv-sf-g', 'リクエスト'); }],
        [[5], '最初のスライスは<b>ポイント</b>。日本の小売業ではとても重要で、境界が明確で変更依頼も頻繁です。', function (a) { a.flash('msv-sf-m1'); }],
        [[0], '新しいポイントサービスは<b>自前のデータベース</b>を持ち、移行中は legacy からバックフィルと同期を受けます。'],
        [[10, 11, 12, 13, 14], 'シャドートラフィックはリスクなしに応答を比べ、丸めの違いを見つけます: ' + legacyPts + ' vs ' + newPts + ' ポイント。', function (a) { a.flash('msv-sf-sh'); }],
        [[1, 2, 3, 5, 8, 15, 16], 'カナリア: ユーザーの 10%。ユーザー ID で選ぶので、各ユーザーは片側にとどまります。エラー率 ' + ERR_NEW + '% vs legacy ' + ERR_OLD + '%。'],
        [[1, 9], '50%、そして <b>100%</b>。各ステップはダッシュボードを見ながら数日待ちます。ロールバックはルール 1 つです。'],
        [[6], 'トラフィックがなくなったので、legacy のポイントモジュールは<b>削除</b>されます。次のスライス: stock。'],
        [[4], 'ファサード、スライス、同期、シャドー、カナリア、削除 — そして繰り返し。古いシステムは安全に縮んでいきます。', null, 4000]
      ])
    });
  })();

  /* ======================= 11. Incident: consumer lag in a sale ======================= */
  (function () {
    var IN = 1200, PARTS = 8, OLD = 400, NEW = 250;
    var out = function (c, per) { return Math.min(c, PARTS) * per; };
    var growth = IN - out(4, NEW);
    var lag10 = growth * 10 * 60, lag30 = growth * 30 * 60;
    var drain = out(8, NEW) - IN;
    var mins = lag30 / drain / 60;
    var msDiff = 1000 / NEW - 1000 / OLD;
    if (out(4, OLD) !== 1600 || out(4, NEW) !== 1000 || growth !== 200 || lag10 !== 120000 || lag30 !== 360000 ||
      drain !== 800 || mins !== 7.5 || out(12, NEW) !== 2000 || msDiff.toFixed(1) !== '1.5') throw new Error('lag incident: data');
    /* lag chart: minutes since 19:00 */
    var TS = [0, 5, 10, 15, 20, 25, 30, 32.5, 35, 37.5];
    var lagAt = function (t) { return t <= 30 ? growth * t * 60 : Math.max(0, lag30 - drain * (t - 30) * 60); };
    var bars = K.ids('msv-lg-b', TS.length), cons = K.ids('msv-lg-c', 8);
    var ALL = ['msv-lg-lbl', 'msv-lg-ax', 'msv-lg-n', 'msv-lg-r1', 'msv-lg-r2', 'msv-lg-r3', 'msv-lg-rel', 'msv-lg-al', 'msv-lg-rep', 'msv-lg-moral'].concat(bars, cons);
    var paint = K.painter(ALL);
    var BX = 30, BW = 34, BG = 6, BH = 150, BY = 70;
    /* per step: how many bars, consumers, per-consumer rate */
    var NB = [1, 3, 3, 3, 7, 10, 10, 10, 10], NC = [4, 4, 4, 4, 8, 8, 4, 4, 4], PER = [NEW, NEW, NEW, NEW, NEW, NEW, OLD, OLD, OLD];
    var render = function (a, k) {
      var on = ['msv-lg-lbl', 'msv-lg-ax', 'msv-lg-r1', 'msv-lg-r2', 'msv-lg-r3'].concat(bars.slice(0, NB[k]), cons.slice(0, NC[k]));
      if (k >= 1) on.push('msv-lg-n');
      if (k === 1) on.push('msv-lg-al');
      if (k === 3) on.push('msv-lg-rel');
      if (k === 7) on.push('msv-lg-rep');
      if (k === 8) on.push('msv-lg-moral');
      paint(a, on);
      bars.forEach(function (id, i) {
        var v = lagAt(TS[i]);
        a.css(id, 'height', Math.max(2, Math.round(BH * v / lag30)) + 'px');
        a.css(id, 'top', (BY + BH - Math.max(2, Math.round(BH * v / lag30))) + 'px');
        K.tone(a, id, TS[i] > 30 ? 'green' : 'red');
      });
      cons.forEach(function (id, i) { a.text(id + '-s', PER[k] + '/s'); K.tone(a, id, i >= 4 ? 'green' : PER[k] === OLD ? 'green' : 'amber'); });
      var o = out(NC[k], PER[k]);
      K.val(a, 'msv-lg-r1', 'blue', K.comma(IN));
      K.val(a, 'msv-lg-r2', o >= IN ? 'green' : 'red', K.comma(o));
      var lagNow = [0, lag10, lag10, lag10, lag30, 0, 0, 0, 0][k];
      K.val(a, 'msv-lg-r3', lagNow ? 'red' : 'green', K.comma(lagNow));
      var NOTE = ['',
        '19:10 — <b>ラグのアラーム</b>が鳴ります: ' + K.comma(lag10) + ' 件の注文イベントが待っていて、増え続けています。クーポンメールとポイントはもう数分遅れています。',
        '速度を確認します: インは ' + K.comma(IN) + ' イベント/s、しかしアウトは 4 コンシューマー × ' + NEW + '/s = ' + K.comma(out(4, NEW)) + '/s。ラグの増加は<b>毎秒' + growth + ' 件</b>のペースです。',
        '昨日、各コンシューマーは ' + OLD + '/s を処理していました。今日 15:00 のリリースで、クーポンサービスへの<b>同期呼び出し</b>が加わりました: イベントあたり +' + msDiff.toFixed(1) + ' ms。',
        '19:30 — ラグ ' + K.comma(lag30) + '。まずは応急処置: <b>コンシューマーを 8 つにスケール</b>します。トピックのパーティション数が上限です: ' + PARTS + ' パーティション。',
        'アウトレート ' + K.comma(out(8, NEW)) + '/s なので、バックログは次の速さで減ります: ' + drain + '/s: ' + K.comma(lag30) + ' ÷ ' + drain + ' = <b>' + mins + ' 分</b>でゼロになります。',
        '次に本当の修正: クーポンの呼び出しをホットパスから外します(またはロールバック)。各コンシューマーが ' + OLD + '/s に戻り、4 つのコンシューマーで ' + K.comma(out(4, OLD)) + '/s、余裕のある状態です。',
        '翌日: 非難しない<b>インシデント報告</b>(日本のクライアントは障害報告書と再発防止策を求めることが多い): 経緯、原因、対策。',
        'ラグの増加を見張り、セール前にコンシューマーを負荷試験し、パーティションに余裕を持たせる。'];
      if (k >= 1) K.say(a, 'msv-lg-n', ['', 'red', 'red', 'amber', 'amber', 'green', 'green', 'blue', 'green'][k], NOTE[k]);
    };
    S.push({
      level: 'pro', id: 'lag-incident', title: 'インシデント: 大型セールでのコンシューマーラグ', pillar: '運用', file: 'incident.py',
      tag: 'Sakura Market の年末セール中、注文イベントがコンシューマーの読む速さを上回って積み上がります。<b>速度の差</b>を見つけ、<b>パーティションの上限</b>内でスケールアウトし、原因を直し、報告書にまとめます。',
      code: [
        'IN_RATE = 1200                     # events/s at the sale peak',
        'PARTITIONS = 8',
        'def out_rate(consumers, per_consumer):',
        '    return min(consumers, PARTITIONS) * per_consumer',
        'print(out_rate(4, 400))            # 1600: fine before the release',
        'print(out_rate(4, 250))            # 1000: falling behind',
        'print(round(1000 / 250 - 1000 / 400, 1))  # +1.5 ms per event',
        'growth = IN_RATE - out_rate(4, 250)       # 200 events/s',
        'print(growth * 10 * 60)            # 120000 at the 19:10 alert',
        'lag = growth * 30 * 60             # 360000 at 19:30',
        'drain = out_rate(8, 250) - IN_RATE        # 800 events/s',
        'print(lag, lag / drain / 60)       # 360000 7.5 minutes',
        'print(out_rate(12, 250))           # still 2000: partitions cap it',
        'ACTIONS = ["alert on lag growth, not only size",',
        '           "load-test consumers before each sale",',
        '           "keep partitions above peak consumers"]'
      ].join('\n'),
      html:
        K.label('msv-lg-lbl', 20, 12, 'Sakura Market · 年末セール · トピック <b>orders</b> · ' + PARTS + ' パーティション') +
        K.label('msv-lg-ax', BX, BY + BH + 6, 'ラグ(待ちイベント数)· 19:00 → 19:37') +
        TS.map(function (t, i) { return I('msv-lg-b' + i, BX + i * (BW + BG), BY + BH - 2, '', { w: BW, h: 2, cls: 'msv-seg red hidden' }); }).join('') +
        I('msv-lg-al', 150, 44, '🔔 19:10 ラグのアラーム', { cls: 'msv-msg red msv-solid hidden' }) +
        I('msv-lg-rel', 150, 44, '15:00 リリース: クーポンへの同期呼び出しを追加', { cls: 'msv-msg amber msv-solid hidden' }) +
        cons.map(function (c, i) { return K.svc(c, 470 + (i % 4) * 78, 50 + Math.floor(i / 4) * 66, 72, 'c' + (i + 1), '', 'amber', 58); }).join('') +
        K.ro('msv-lg-r1', 470, 190, 96, 'イン / s') +
        K.ro('msv-lg-r2', 576, 190, 96, 'アウト / s') +
        K.ro('msv-lg-r3', 682, 190, 98, 'ラグ') +
        I('msv-lg-rep', 470, 256, '<b>障害報告書</b> · 経緯 · 原因 · 再発防止策', { cls: 'msv-msg blue hidden' }) +
        K.note('msv-lg-n', 20, 290, 760) +
        K.moral('msv-lg-moral', 'ラグは速度の問題: 何かに触る前にインとアウトを比べる'),
      steps: K.steps(render, [
        [[0], '19:00、年末セール。注文イベントの到着は毎秒 <b>' + K.comma(IN) + ' 件</b>のペースです。'],
        [[8], '10 分後、ラグのアラームが鳴ります。', function (a) { a.flash('msv-lg-al'); }],
        [[2, 3, 5, 7], 'ラグは<b>速度</b>の問題です。入ってくるイベントと出ていくイベントを比べます。'],
        [[4, 6], '何が変わった? 午後のリリースです。同期呼び出しで、イベントごとの処理が遅くなりました。', function (a) { a.flash('msv-lg-rel'); }],
        [[1, 3, 9, 12], 'コンシューマーを 8 つにスケールします。12 個目を足しても何も変わりません: <b>パーティションごとにコンシューマーは 1 つ</b>。', function (a) { a.flash(cons.slice(4)); }],
        [[10, 11], 'バックログは約 ' + mins + ' 分で捌けます。'],
        [[4], '原因を取り除き、次のピークで緊急のスケールが要らないようにします。'],
        [[13, 14, 15], '誰も責めずに報告をまとめ、教訓の一つひとつを担当者付きのアクションにします。'],
        [[0], 'インとアウトを測り、パーティションの上限内でスケールし、原因を直し、再発を防ぐ。', null, 4000]
      ])
    });
  })();

  /* ======================= 12. When not to split ======================= */
  (function () {
    var D = [['チームが複数', 1], ['負荷の差', 2], ['独立リリース', 2], ['運用の準備', 1], ['ドメインの明確さ', 2]];
    var score = D.reduce(function (s, d) { return s + d[1]; }, 0), MAXS = 5 * D.length, BAR = 15;
    var ASKED = 15, OPS_H = 6;
    var MODS = ['orders', 'catalog', 'billing', 'delivery', 'notify'];
    if (score !== 8 || MAXS !== 25 || ASKED * OPS_H !== 90 || score >= BAR) throw new Error('not-split: data');
    var drv = K.ids('msv-ns-d', D.length), mods = K.ids('msv-ns-m', MODS.length), crit = K.ids('msv-ns-c', 3);
    var ALL = ['msv-ns-lbl', 'msv-ns-rfp', 'msv-ns-f', 'msv-ns-tot', 'msv-ns-o1', 'msv-ns-o2', 'msv-ns-mm', 'msv-ns-n', 'msv-ns-db', 'msv-ns-ev', 'msv-ns-k1', 'msv-ns-k2', 'msv-ns-kl', 'msv-ns-moral'].concat(drv, mods, crit);
    var paint = K.painter(ALL);
    var render = function (a, k) {
      var on = ['msv-ns-lbl', 'msv-ns-rfp'];
      if (k >= 1 && k <= 4) on.push('msv-ns-f');
      if (k >= 2 && k <= 3) on = on.concat(drv);
      if (k === 3) on.push('msv-ns-tot');
      if (k === 4) on.push('msv-ns-o1', 'msv-ns-o2', 'msv-ns-k1', 'msv-ns-k2', 'msv-ns-kl');
      if (k >= 5) on = on.concat(['msv-ns-mm', 'msv-ns-db', 'msv-ns-ev'], mods);
      if (k >= 6) on = on.concat(crit);
      if (k >= 1) on.push('msv-ns-n');
      if (k === 8) on.push('msv-ns-moral');
      paint(a, on);
      drv.forEach(function (id, i) {
        a.css(id + 'f', 'width', (100 * D[i][1] / 5) + '%');
        K.tone(a, id, D[i][1] >= 3 ? 'green' : 'amber');
      });
      K.val(a, 'msv-ns-tot', score >= BAR ? 'green' : 'amber', score + ' / ' + MAXS + ' · 分割の基準 ' + BAR);
      K.val(a, 'msv-ns-o1', 'red', ASKED * OPS_H + ' 時間 / 月');
      K.val(a, 'msv-ns-o2', 'green', OPS_H + ' 時間 / 月');
      a.text('msv-ns-rfp-s', k >= 5 ? '私たちの提案: モジュラーモノリス' : 'RFP: Kubernetes 上の 15 のマイクロサービス');
      K.tone(a, 'msv-ns-rfp', k >= 5 ? 'green' : 'purple');
      var NOTE = ['',
        '事実: <b>開発者 6 人で 1 チーム</b>、取引先の企業は約 300 社、注文は 1 日約 2,000 件、オンコールやプラットフォームチームはまだありません。',
        '分割する理由をそれぞれ 1(弱い)から 5(強い)で採点します。ここでは強いものはありません。',
        '合計 <b>' + score + ' / ' + MAXS + '</b>。基準の ' + BAR + '点を下回っています。マイクロサービスが存在する理由 — 多数のチーム、大きく違う負荷 — がありません。',
        '運用コスト(例の見積もり): ' + ASKED + ' サービス × 月 ' + OPS_H + ' 時間の維持 = <b>' + ASKED * OPS_H + ' 時間</b>、対してデプロイ単位 1 つなら ' + OPS_H + ' 時間。その分が機能開発から奪われます。',
        '提案: <b>モジュラーモノリス</b>。デプロイは 1 つ、厳格な境界を持つ 5 つのモジュール。各モジュールは自分のテーブルを所有し、インターフェースかイベントで他と話します。',
        '<b>分割基準</b>を基本設計書に書き込み、後のフェーズでいつモジュールを切り出すべきか分かるようにします。',
        'ビジネスの言葉で説明します: 最初のリリースが速く、運用コストが低く、成長が求めたときにはサービスへの明確な道がある。',
        'マイクロサービスはスケールとチーム規模の問題を解きます。その問題がなければ、ただのコストです。'];
      if (k >= 1) K.say(a, 'msv-ns-n', ['', 'blue', 'amber', 'amber', 'red', 'green', 'blue', 'green', 'green'][k], NOTE[k]);
    };
    S.push({
      level: 'pro', id: 'when-not-to-split', title: '分割すべきでないとき', pillar: 'アーキテクチャ', file: 'decide.py',
      tag: 'クライアントがマイクロサービスを求めています。本当の<b>分割する理由</b>を採点し、運用コストを数えると、代わりに明確な分割基準付きの<b>モジュラーモノリス</b>を提案することになるかもしれません。',
      code: [
        '# Naniwa Foods RFP: new B2B ordering system',
        'DRIVERS = {"separate teams": 1, "different load": 2,',
        '           "independent releases": 2, "ops readiness": 1,',
        '           "clear domain": 2}        # 1 = weak reason, 5 = strong',
        'score = sum(DRIVERS.values())',
        'print(score, "/", 5 * len(DRIVERS))  # 8 / 25',
        'SPLIT_BAR = 15',
        'print("microservices" if score >= SPLIT_BAR else "modular monolith")',
        'OPS_H = 6                            # example upkeep hours per deployable / month',
        'print(15 * OPS_H, "h vs", OPS_H, "h")  # 90 h vs 6 h',
        'MODULES = ["orders", "catalog", "billing", "delivery", "notify"]',
        'SPLIT_WHEN = ["a module gets its own team",',
        '              "its load is 10x the rest",',
        '              "it needs its own release rhythm"]',
        'for m in MODULES:',
        '    print(m, "-> own tables, public interface, events via outbox")'
      ].join('\n'),
      html:
        K.label('msv-ns-lbl', 20, 12, 'Naniwa Foods(大阪)· B2B 受発注 · <b>RFP レビュー</b>') +
        K.svc('msv-ns-rfp', 20, 44, 300, 'Naniwa Foods', '', 'purple', 56) +
        I('msv-ns-f', 340, 44, '<div class="msv-t">事実</div><div class="msv-s">開発者 6 人 · 1 チーム · 取引先 300 社 · 1 日 2,000 件</div>', { w: 440, h: 56, cls: 'card msv-svc blue hidden' }) +
        D.map(function (d, i) {
          return I('msv-ns-d' + i, 20, 118 + i * 30, '<span class="msv-dn">' + d[0] + '</span><span class="msv-bar"><i id="msv-ns-d' + i + 'f"></i></span><b class="msv-dv">' + d[1] + '</b>',
            { w: 440, h: 24, cls: 'msv-dr amber hidden' });
        }).join('') +
        K.ro('msv-ns-tot', 480, 140, 300, '分割する理由') +
        K.ro('msv-ns-o1', 20, 130, 250, ASKED + ' のマイクロサービス · 維持') +
        K.ro('msv-ns-o2', 290, 130, 250, 'モジュラーモノリス · 維持') +
        I('msv-ns-k1', 20, 200, K.range(ASKED).map(function () { return '<i class="msv-blk red"></i>'; }).join(''), { w: 250, cls: 'hidden' }) +
        I('msv-ns-k2', 290, 200, '<i class="msv-blk green"></i>', { w: 250, cls: 'hidden' }) +
        K.label('msv-ns-kl', 20, 250, '1 ブロック = 1 デプロイ単位: パイプライン · 監視 · パッチ · オンコール') +
        I('msv-ns-mm', 20, 112, '<span>デプロイ単位 1 つ · モジュラーモノリス</span>', { w: 500, h: 74, cls: 'msv-reg green hidden' }) +
        MODS.map(function (m, i) { return I('msv-ns-m' + i, 32 + i * 97, 130, '<div class="msv-t">' + m + '</div>', { w: 88, cls: 'card msv-svc green hidden' }); }).join('') +
        K.db('msv-ns-db', 20, 200, 500, '▤ データベース 1 つ · モジュールごとにスキーマ(orders.*、catalog.* …)', 'green') +
        I('msv-ns-ev', 20, 240, 'モジュールはインターフェース + イベント(アウトボックス)で話し、互いのテーブルは読まない', { cls: 'msv-msg green hidden' }) +
        ['専任チーム', '負荷 10 倍', '独自のリリースリズム'].map(function (c, i) { return I('msv-ns-c' + i, 540, 112 + i * 28, '分割するとき: ' + c, { cls: 'msv-msg blue hidden' }); }).join('') +
        K.note('msv-ns-n', 20, 290, 760) +
        K.moral('msv-ns-moral', 'RFP に書いてあるからではなく、本当の理由 — チームと負荷 — で分割する'),
      steps: K.steps(render, [
        [[0], '架空の大阪の食品卸 Naniwa Foods から RFP が届きます: 新しい受発注システムに「<b>Kubernetes 上の 15 のマイクロサービス</b>」。'],
        [[0], '同意する前に、アーキテクチャを決める事実を集めます: チームの規模、負荷、リリースの必要性、運用。'],
        [[1, 2, 3], 'マイクロサービスがコストに見合う要因を採点します。'],
        [[4, 5, 6, 7], 'スコアは<b>モジュラーモノリス</b>を示しています。', function (a) { a.flash('msv-ns-tot'); }],
        [[8, 9], '運用コストも数えます: パイプライン、監視、アップグレード、オンコールはサービスごとに増えます。'],
        [[10, 14, 15], '<b>デプロイ単位 1 つ</b>の中に、厳格な境界を持つ 5 つのモジュールを設計します。', function (a) { a.flash(mods); }],
        [[11, 12, 13], '<b>いつ</b>分割するかを書き残し、境界の作業を後で生かせるようにします。', function (a) { a.flash(crit); }],
        [[7], '成長が求めたときにサービスへ進む道を添えて、ビジネス上の選択として提示します。'],
        [[0], '最良のアーキテクチャは、今のチームと今の問題に合うものです。', null, 4000]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'strangler-migration': {
      facts: [
        ['ストラングラーフィグ', 'レガシーシステムを少しずつ置き換える: 新しい部分が周りに育ち、古い部分を取り除けるようになる'],
        ['ルーティングファサード', 'ルートごとに legacy と新しいコードのどちらが応答するかを決めるゲートウェイやプロキシ'],
        ['シャドートラフィック', '新しいコードに送る実リクエストのコピー。応答は比較するがユーザーには返さない'],
        ['カナリアリリース', '実トラフィックの一部を新しいバージョンに送り、様子を見てから先に進む']
      ],
      pitfalls: [
        '何年分もの隠れた legacy の振る舞いに初日から合わせなければならない、一括の書き直し。',
        '移行中に 2 つのシステムが同じデータを書き、所有者がはっきりしない: 各フェーズでどちらが正のデータ源かを決めましょう。',
        'リクエストごとのランダムな振り分けで、同じ顧客がクリックごとに違う答えを見る: ユーザー単位で振り分けましょう。',
        'legacy のコードをいつまでも消さず、両方を永遠に動かす。'
      ],
      uses: [
        'オンプレミスの注文・請求システムを少しずつクラウドへ移す。',
        '業務を止めずに、ベンダーのパッケージをモジュールごとに置き換える。'
      ],
      interview: [
        { q: '最初に切り出すサービスはどう選びますか?', a: '境界が明確で、他への依存が少なく、ビジネス上の価値があり、変更が多いスライスです — 意味があるほど価値があり、やり切れるほど小さいもの。最も中心的でリスクの高い部分から始めるのは避けます。' },
        { q: 'なぜカナリアの前にシャドートラフィックを使うのですか?', a: 'シャドートラフィックは、実リクエストを使いユーザーへの影響なしに振る舞いの違い(丸めのルールなど)を見つけます。その後カナリアで、少数のユーザーに対する実際の応答を、簡単にロールバックできる形で試します。' }
      ]
    },
    'lag-incident': {
      facts: [
        ['コンシューマーラグ', '書き込まれたがまだ処理されていないイベント。インレートがアウトレートを上回ると増える'],
        ['捌けるまでの時間', 'ラグ ÷(アウトレート − インレート)'],
        ['パーティションの上限', '一つのコンシューマーグループ内では、パーティションごとに働くコンシューマーは最大 1 つ'],
        ['非難しないポストモーテム', '責める人を探すのではなく、システムの原因と対策を探すインシデントの振り返り'],
        ['障害報告書 / 再発防止策', 'インシデント報告 / 再発防止策 — 障害の後、日本のクライアントから求められることが多い']
      ],
      pitfalls: [
        '固定のラグの大きさだけでアラームを出す: 増え続けるラグにもアラームを付けましょう。',
        'パーティション数を超えてコンシューマーを増やし、スループットが上がると期待する。',
        'ピーク時の速度で負荷試験せずに、コンシューマーに同期呼び出しを加える。',
        '症状(コンシューマーを増やす)だけを直し、原因を直さない。'
      ],
      uses: [
        '年末などの季節セール、キャンペーンの開始、チケットの発売。',
        'キャパシティ計画: ピーク時のコンシューマー数に余裕を持ったパーティション数を選ぶ。'
      ],
      interview: [
        { q: 'ラグが増えています。最初に何を確認しますか?', a: 'コンシューマーごと・パーティションごとにインレートとアウトレートを比べます。そしてスケールする前に、何が変わったか(デプロイ、遅い依存先、ホットパーティション)を見ます。' },
        { q: 'なぜコンシューマーを増やしても効かないことがあるのですか?', a: 'コンシューマーがパーティションより多ければ、余りは待機するだけです。一つのパーティションがホットだったり、ボトルネックが下流のサービスだったりする場合も、コンシューマーを増やしても直りません。' }
      ]
    },
    'when-not-to-split': {
      facts: [
        ['モジュラーモノリス', '厳格な内部のモジュール境界と、モジュールが所有するデータを持つ、デプロイ単位が 1 つのもの'],
        ['分割基準', 'モジュールを切り出す条件を書いたもの(専任のチーム、大きく違う負荷、独自のリリースのリズム)'],
        ['運用コスト', 'パイプライン、監視、アップグレード、セキュリティパッチ、オンコール — デプロイ単位ごとにかかる'],
        ['コンウェイの法則', 'システムは、それを作る組織のコミュニケーション構造を映しがちである']
      ],
      pitfalls: [
        'RFP や流行がそう言うからとマイクロサービスを選び、それを正当化するチームや負荷がない。',
        'モジュールが互いのテーブルを読む「モジュラー」モノリス: 後の分割は相変わらず難しいままです。',
        'チームの規模、負荷、運用の事実を集める前にアーキテクチャに同意する。'
      ],
      uses: [
        '小さなチームによる新システムの提案とアーキテクチャレビュー。',
        '今は速く進み、後で分割する選択肢も残したいスタートアップ。'
      ],
      interview: [
        { q: 'クライアントが小さなチームでのマイクロサービスにこだわります。どうしますか?', a: '事実(チーム、負荷、運用)を並べ、分割する理由を採点し、運用コストを示し、分割基準を文書化したモジュラーモノリスを提案します。コスト、スピード、リスクの観点で説明し、決定を記録します。' },
        { q: 'モジュラーモノリスはどうやって後で分割する選択肢を残すのですか?', a: '各モジュールが自分のデータを所有し、明確なインターフェースを公開し、イベントを発行するので、後の切り出しは作り直しではなく、主にインフラの変更で済みます。' }
      ]
    }
  });
})();
