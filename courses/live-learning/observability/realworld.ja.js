/* Observability track: Real world lessons (level 'pro'): a sale-night incident, an observability rollout for a client
 * in Japan, and cutting the observability bill. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls view(a, k), which paints the full end state of step k, so a jump lands on the same picture
 * as playback. Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with obv- (CSS: core.css + realworld.css).
 * People, companies and figures are fictional examples; prices are example prices, not a real price list. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var usd = function (v) { return '$' + comma(v); };
  var moral = function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'obv-note hidden' }); };
  var note = function (a, id, t, html) { tone(a, id, t); a.text(id + 't', html); };
  var painter = function (all) {
    return function (a, on) {
      var show = [], hide = [];
      all.forEach(function (id) { (on.indexOf(id) >= 0 ? show : hide).push(id); });
      if (hide.length) a.hide(hide);
      if (show.length) a.show(show);
    };
  };
  var build = function (SAY, view) {
    return SAY.map(function (s, k) {
      return { line: s[0], say: s[1], wait: s[2] || 3800, run: function (a) { view(a, k); } };
    });
  };
  var field = function (k, v, id) { return '<div class="obv-f"><i>' + k + '</i><b' + (id ? ' id="' + id + '"' : '') + '>' + v + '</b></div>'; };
  var S = [];

  /* ======================= 12. Sale-night incident ======================= */
  var N_TL = [0, 3, 5, 8, 11, 14, 18, 22];
  var N_ORD = [300, 310, 295, 1200, 1260, 1230, 1290, 1250];
  var N_ORDT = ['20:57', '20:58', '20:59', '21:00', '21:01', '21:02', '21:03', '21:04'];
  var N_WITH = 0.18, N_WITHOUT = 0.004, N_SHARE = 0.5, N_BUDGET = 0.001;
  var N_ERR = N_SHARE * N_WITH + (1 - N_SHARE) * N_WITHOUT;
  var N_BURN = Math.round(N_ERR / N_BUDGET);
  var N_DETECT = N_TL[1] - N_TL[0], N_RECOVER = N_TL[N_TL.length - 1] - N_TL[0];
  if (N_ERR.toFixed(3) !== '0.092' || N_BURN !== 92 || Math.round(N_WITH / N_WITHOUT) !== 45 || N_DETECT !== 3 || N_RECOVER !== 22 ||
    N_ORD[3] / N_ORD[0] !== 4) throw new Error('obv-incident: data');
  var nX = function (m) { return Math.round(40 + 720 * m / 22); };
  var nClock = function (m) { return '21:' + (m < 10 ? '0' : '') + m; };
  var N_SCR = 9;
  var nScr = ids('obv-n-s', N_SCR), nDot = ids('obv-n-d', N_TL.length), nLab = ids('obv-n-t', N_TL.length);
  var N_STATUS = ['セール中', 'アラート発報', '調査中', '調査中', '調査中', '原因特定', '緩和中', '復旧', '振り返り'];
  var nPaint = painter(['obv-n-line'].concat(nDot, nLab, nScr, ['obv-n-side', 'obv-n-moral']));
  var nView = function (a, k) {
    var step = Math.min(k, N_TL.length - 1);
    var on = ['obv-n-line', 'obv-n-side'];
    N_TL.forEach(function (m, i) { if (i <= step) on.push('obv-n-d' + i, 'obv-n-t' + i); });
    if (k < N_SCR) on.push('obv-n-s' + k);
    if (k >= 9) on.push('obv-n-moral');
    nPaint(a, on);
    a.css('obv-n-lineb', 'width', (100 * N_TL[step] / 22).toFixed(1) + '%');
    nDot.forEach(function (id, i) { tone(a, id, i === step && k < 8 ? 'amber' : i >= 7 ? 'green' : i >= 1 ? 'red' : 'blue'); });
    a.text('obv-n-clock', nClock(N_TL[step]) + ' JST');
    a.text('obv-n-el', N_TL[step] + ' 分');
    a.text('obv-n-burn', k >= 1 && k < 7 ? String(N_BURN) : k >= 7 ? '&lt; 1' : '–');
    a.text('obv-n-st', N_STATUS[Math.min(k, 8)]);
    a.text('obv-n-det', k >= 1 ? N_DETECT + ' 分' : '–');
    a.text('obv-n-rec', k >= 7 ? N_RECOVER + ' 分' : '–');
    tone(a, 'obv-n-side', k >= 7 ? 'green' : k >= 1 ? 'red' : 'blue');
  };
  var nBars = N_ORD.map(function (v, i) {
    return '<span class="obv-nb"><i style="height:' + Math.round(100 * v / 1290) + '%" class="' + (i >= 3 ? 'hot' : '') + '"></i><small>' + N_ORDT[i] + '</small></span>';
  }).join('');
  var N_SCREENS = [
    ['blue', '<div class="hd">1 分あたりの注文数 · Hanamichi Online</div><div class="obv-nbars">' + nBars + '</div><div class="obv-s">21:00 にフラッシュセールが始まり、1 分あたりの注文が約 ' + N_ORD[0] + ' 件から ' + comma(N_ORD[3]) + ' 件に（×4）。</div>'],
    ['red', '<div class="hd">ページ · checkout SLO の速い消費</div>' + field('エラー率（1 時間と 5 分）', (N_ERR * 100).toFixed(1) + '%') + field('バーンレート', N_BURN + ' ≥ 14.4') + field('呼び出し先', 'オンコール：佐藤') + '<div class="obv-s">アラートは CPU ではなく、ユーザーが感じること（失敗したチェックアウト）に基づいています。</div>'],
    ['amber', '<div class="hd">インシデント開始 · #inc-checkout</div>' + field('指揮役', '佐藤') + field('連絡役', '森 · 30 分ごとにステータスページ') + field('作業役', '陳 · ダッシュボードと変更') + '<div class="obv-s">まず役割をはっきりと：1 人が決め、1 人が伝え、他の人が調べます。</div>'],
    ['red', '<div class="hd">checkout · RED、coupon_used 別</div>' + field('エラー', (N_ERR * 100).toFixed(1) + '%') + field('p95 レイテンシ', '3.2 s') +
      '<div class="obv-split"><span>coupon_used = true</span><span class="obv-track"><i style="width:100%" class="obv-tr-r"></i></span><b>' + (N_WITH * 100) + '%</b></div>' +
      '<div class="obv-split"><span>coupon_used = false</span><span class="obv-track"><i style="width:' + (100 * N_WITHOUT / N_WITH).toFixed(1) + '%" class="obv-tr-g"></i></span><b>' + (N_WITHOUT * 100).toFixed(1) + '%</b></div>'],
    ['purple', '<div class="hd">エグザンプラートレース · 3,240 ms</div>' +
      '<div class="obv-nsp"><span>checkout</span><i style="width:100%"></i></div><div class="obv-nsp d1"><span>payment.charge</span><i style="width:97%"></i></div>' +
      '<div class="obv-nsp d2 bad"><span>coupon.validate · タイムアウト</span><i style="width:93%"></i></div><div class="obv-s">クーポンのチェックは 3 秒待ち切って、あきらめます。</div>'],
    ['red', '<div class="hd">coupon サービス · このトレースのログ</div><div class="obv-mono obv-logline">{"level": "ERROR", "service": "coupon",<br>&nbsp;"msg": "db pool exhausted",<br>&nbsp;"pool_in_use": 20, "pool_max": 20,<br>&nbsp;"wait_ms": 3000}</div><div class="obv-s">クーポンデータベースへの接続がすべて使用中で、新しいリクエストは待たされた末にタイムアウトします。</div>'],
    ['amber', '<div class="hd">まず緩和 · フィーチャーフラグ</div>' + field('coupon_stacking', 'ON → OFF') + field('チェックアウトあたりの DB クエリ', '6 → 1') + '<div class="obv-s">クーポンの併用をオフにすると、プールへの負荷がすぐに下がります。根本原因は、ユーザーが安全になってからで構いません。</div>'],
    ['green', '<div class="hd">復旧 · 21:22</div>' + field('エラー', (N_ERR * 100).toFixed(1) + '% → 0.08%') + field('p95 レイテンシ', '3.2 s → 0.4 s') + field('ページ送信', '1 回、適切な人へ') + '<div class="obv-s">ステータスページを日本語と英語で更新。セールは併用なしで続きます。</div>'],
    ['blue', '<div class="hd">ブレームレスなポストモーテム · 翌日</div><ul class="obv-list"><li>セールの前に毎回クーポン込みで負荷試験</li><li>クーポン DB プールに飽和アラート（USE）</li><li>クーポンのチェックに専用の SLI とタイムアウト予算</li><li>プールサイズは勘ではなく試験で決める</li></ul>']];
  if (N_SCREENS.length !== N_SCR) throw new Error('obv-incident: screens');
  S.push({
    level: 'pro', id: 'obv-incident', title: 'セール当夜の障害をデバッグする', pillar: 'インシデント', file: 'incident.py',
    tag: '東京のフラッシュセールでトラブル発生。<b>アラート</b>から<b>ダッシュボード</b>、<b>トレース</b>、<b>ログ</b>、<b>修正</b>まで、22 分のオンコール対応を追います。',
    code: [
      '# Hanamichi Online (fictional) · minutes after 21:00 JST',
      'TIMELINE = [(0, "sale starts, traffic x4"),',
      '            (3, "fast-burn alert pages on-call"),',
      '            (5, "on-call acks, opens #inc-checkout"),',
      '            (8, "RED: errors 9.2%, p95 3.2 s"),',
      '            (11, "trace: coupon.validate times out"),',
      '            (14, "log: coupon-db pool 20/20 in use"),',
      '            (18, "flag coupon_stacking off: 6 -> 1 queries"),',
      '            (22, "errors back to 0.08%")]',
      'BUDGET = 0.001                    # SLO 99.9%',
      'WITH, WITHOUT, SHARE = 0.18, 0.004, 0.5  # by coupon_used',
      'errors = SHARE * WITH + (1 - SHARE) * WITHOUT',
      'print(round(errors, 3), round(errors / BUDGET))  # 0.092 92',
      'print(round(WITH / WITHOUT))      # 45x worse with a coupon',
      'detect = TIMELINE[1][0] - TIMELINE[0][0]',
      'recover = TIMELINE[-1][0] - TIMELINE[0][0]',
      'print(detect, recover)            # 3 22 (minutes)'
    ].join('\n'),
    html:
      I('obv-n-line', 40, 60, '<i id="obv-n-lineb"></i>', { w: 720, h: 6, cls: 'obv-track obv-tl hidden' }) +
      N_TL.map(function (m, i) {
        return I('obv-n-d' + i, nX(m) - 7, 56, '', { w: 14, h: 14, cls: 'obv-ball hidden' }) +
          I('obv-n-t' + i, nX(m) - 20, 76, nClock(m), { w: 40, cls: 'obv-cap obv-ctr hidden' });
      }).join('') +
      N_SCREENS.map(function (s, i) { return I('obv-n-s' + i, 20, 106, s[1], { w: 520, h: 272, cls: 'card obv-tile ' + s[0] + ' hidden' }); }).join('') +
      I('obv-n-side', 560, 106, '<div class="hd">インシデント時計</div>' + field('時刻', '–', 'obv-n-clock') + field('開始から', '–', 'obv-n-el') +
        field('バーンレート', '–', 'obv-n-burn') + field('状態', '–', 'obv-n-st') + field('検知までの時間', '–', 'obv-n-det') + field('復旧までの時間', '–', 'obv-n-rec'), { w: 220, cls: 'card obv-tile hidden' }) +
      moral('obv-n-moral', '症状アラート → RED → トレース → ログ → 緩和、そして学ぶ'),
    steps: build([
      [[0, 1], '架空の東京の小売企業 Hanamichi Online が <b>21:00 にフラッシュセール</b>を始めます。注文は 1 分で通常の 4 倍に跳ね上がります。'],
      [[2, 9, 10, 11, 12], '21:03 に<b>速い消費</b>のアラートがオンコールのエンジニアを呼び出します。チェックアウトの 9.2% が失敗し、バーンレートは ' + N_BURN + '.'],
      [[3], '佐藤さんが応答し、インシデントのチャンネルを開きます。役割を決めます：指揮役、連絡役、作業役。'],
      [[4, 13], 'RED ダッシュボードが裏付けます。<b>coupon_used</b> で分けると問題が見えます。クーポンありのチェックアウトは 18% が失敗、それ以外は 0.4% だけです。', 4400],
      [[5], 'スパイクから取ったエグザンプラートレースでは、<b>coupon.validate</b> が 3 秒待ってタイムアウトしています。'],
      [[6], 'そのトレースのログが原因を示します。クーポンデータベースの<b>コネクションプールが枯渇</b>しています。'],
      [[7], '直す前に緩和：フィーチャーフラグでクーポンの併用をオフにし、チェックアウトあたりのデータベースクエリを 6 から 1 に減らします。', 4200],
      [[8, 14, 15, 16], '21:22 までにエラーは 0.08% に戻りました。検知まで 3 分、復旧まで 22 分です。'],
      [[0], '翌日、<b>ブレームレスなポストモーテム</b>で障害を対応項目に変えます。各項目に担当者と期限を付けます。', 4200],
      [[14, 15, 16], '良いテレメトリーが、緊張のセール当夜を 22 分のインシデントで終わらせました。']
    ], nView)
  });

  /* ======================= 13. Rolling out observability for a client ======================= */
  var Q_PH = [['評価', 0, 2], ['3 つのジャーニーを計装', 2, 8], ['SLO + バーンアラート', 8, 12], ['ランブック + オンコール', 12, 16]];
  var Q_J = [['受注入力', 'web + API + orders-db'], ['出荷追跡', 'パートナー API + イベント'], ['請求バッチ', '夜間ジョブ、02:00 JST']];
  var Q_BEFORE = 300, Q_AFTER = 18;
  var Q_LESS = Math.round(100 * (1 - Q_AFTER / Q_BEFORE));
  var qMask = function (p) { return new Array(p.length - 4 + 1).join('*') + p.slice(-4); };
  var Q_PHONE = qMask('09012345678');
  if (Q_PH[Q_PH.length - 1][2] !== 16 || Q_LESS !== 94 || Q_PHONE !== '*******5678' ||
    Q_PH.some(function (p, i) { return i > 0 && p[1] !== Q_PH[i - 1][2]; })) throw new Error('obv-rollout: data');
  var Q_WK = 35;
  var qSrv = ids('obv-q-v', 6), qJ = ids('obv-q-j', 3), qG = ids('obv-q-g', 4), qGL = ids('obv-q-gl', 4);
  var Q_PHASE_AT = [-1, -1, -1, -1, 1, 1, 2, 3, -1];
  var qPaint = painter(qSrv.concat(['obv-q-ssh', 'obv-q-al', 'obv-q-pipe', 'obv-q-jp', 'obv-q-diet', 'obv-q-ppl'], qJ, qG, qGL, ['obv-q-ax', 'obv-q-moral']));
  var qView = function (a, k) {
    var on = [];
    if (k <= 3) on = on.concat(qSrv, ['obv-q-ssh']);
    if (k >= 1 && k <= 3) on.push('obv-q-al');
    if (k >= 2) on = on.concat(qJ);
    if (k >= 3) on = on.concat(qG, qGL, ['obv-q-ax']);
    if (k === 4) on.push('obv-q-pipe');
    if (k === 5) on.push('obv-q-jp');
    if (k === 6) on.push('obv-q-diet');
    if (k === 7) on.push('obv-q-ppl');
    if (k >= 8) on.push('obv-q-moral');
    qPaint(a, on);
    qG.forEach(function (id, i) { tone(a, id, Q_PHASE_AT[k] === i ? 'green' : k >= 3 && Q_PHASE_AT[k] < 0 ? 'blue' : 'gray'); a.rm(id, 'glow'); if (Q_PHASE_AT[k] === i) a.add(id, 'glow'); });
    qSrv.forEach(function (id) { tone(a, id, k >= 1 ? 'red' : 'gray'); });
    a.css('obv-q-db0', 'width', '100%');
    a.css('obv-q-db1', 'width', (100 * Q_AFTER / Q_BEFORE).toFixed(1) + '%');
    if (k === 1 && !a.instant) a.flash('obv-q-al', 'shake');
  };
  S.push({
    level: 'pro', id: 'obv-rollout', title: 'お客様向けのオブザーバビリティ導入', pillar: 'お客様プロジェクト', file: 'rollout.py',
    tag: '大阪の物流企業のお客様は、12 台のサーバーにログがあり、アラートメールが 1 日 300 通。ツールではなくユーザージャーニーから始める<b>16 週間の導入</b>を計画します。',
    code: [
      '# Midori Logistics (fictional client) · observability rollout',
      'from datetime import datetime, timezone, timedelta',
      'PHASES = [("assess", 0, 2), ("instrument 3 journeys", 2, 8),',
      '          ("SLOs + burn alerts", 8, 12), ("runbooks + on-call", 12, 16)]',
      'JOURNEYS = ["order entry", "shipment tracking", "invoice batch"]',
      'print(PHASES[-1][2])                   # 16 weeks',
      'ALERTS_BEFORE, ALERTS_AFTER = 300, 18  # per day',
      'print(round(100 * (1 - ALERTS_AFTER / ALERTS_BEFORE)))  # 94',
      'JST = timezone(timedelta(hours=9))     # no daylight saving',
      't = datetime(2026, 3, 2, 12, 0, 5, tzinfo=timezone.utc)',
      'print(t.astimezone(JST).strftime("%H:%M:%S JST"))  # 21:00:05 JST',
      'def mask(phone):                       # keep the last 4 digits',
      '    return "*" * (len(phone) - 4) + phone[-4:]',
      'print(mask("09012345678"))             # *******5678'
    ].join('\n'),
    html:
      qSrv.map(function (id, i) {
        return I(id, 20 + (i % 3) * 144, 50 + Math.floor(i / 3) * 58, '<b class="obv-mono">srv-0' + (i + 1) + '</b><div class="obv-s">app.log · ローカルディスク</div>', { w: 132, h: 48, cls: 'card obv-tight hidden' });
      }).join('') +
      I('obv-q-ssh', 20, 172, 'ops: ssh srv-0N, tail app.log', { cls: 'chip gray hidden' }) +
      I('obv-q-al', 250, 172, '<b>' + Q_BEFORE + '</b> 通／日のアラートメール', { cls: 'chip red hidden' }) +
      I('obv-q-pipe', 20, 50, '<div class="hd">目標のパイプライン</div><div class="obv-flow"><span class="chip blue">40 サービス + OTel SDK</span><span>→</span><span class="chip purple">Collector</span><span>→</span><span class="chip green">1 つのバックエンド</span></div>' +
        '<div class="obv-s">trace_id 付きの構造化 JSON ログ、サービスごとの RED メトリクス、まずは 3 つのジャーニーのトレース。自動計装が使えるところは使います。</div>', { w: 430, h: 172, cls: 'card obv-tile blue hidden' }) +
      I('obv-q-jp', 20, 50, '<div class="hd">日本向けチェックリスト</div>' + field('タイムスタンプ', 'UTC で保存、JST で表示') + field('12:00:05Z', '21:00:05 JST') +
        field('ログ中の電話番号', Q_PHONE) + field('データの場所', '必要なら東京リージョン') + '<div class="obv-s">個人データ：APPI とお客様の方針に従う（公式ガイダンスを確認）。</div>', { w: 430, h: 172, cls: 'card obv-tile amber hidden' }) +
      I('obv-q-diet', 20, 50, '<div class="hd">アラートの削減</div><div class="obv-split"><span>前</span><span class="obv-track"><i id="obv-q-db0" class="obv-tr-r"></i></span><b>' + Q_BEFORE + '通/日</b></div>' +
        '<div class="obv-split"><span>後</span><span class="obv-track"><i id="obv-q-db1" class="obv-tr-g"></i></span><b>' + Q_AFTER + '通/日</b></div><div class="obv-s"><b>' + Q_LESS + '% ノイズ減</b>：ホストのアラートはダッシュボードへ。ページは SLO のバーンレートと少数の飽和アラートから。</div>', { w: 430, h: 172, cls: 'card obv-tile green hidden' }) +
      I('obv-q-ppl', 20, 50, '<div class="hd">人とプロセス</div><ul class="obv-list"><li>すべてのページに日英のランブック</li><li>オンコールは SIer パートナーと共有し、エスカレーション経路は 1 つ</li><li>事業オーナーと毎月の SLO レビュー</li><li>ダッシュボードのハンズオン研修</li></ul>', { w: 430, h: 172, cls: 'card obv-tile purple hidden' }) +
      Q_J.map(function (j, i) {
        return I('obv-q-j' + i, 470, 50 + i * 59, '<div class="hd">ジャーニー ' + (i + 1) + ' · ' + j[0] + '</div><div class="obv-s">' + j[1] + '</div>', { w: 310, h: 54, cls: 'card obv-tight blue hidden' });
      }).join('') +
      Q_PH.map(function (p, i) {
        return I('obv-q-gl' + i, 20, 236 + i * 32, p[0], { w: 176, cls: 'obv-cap hidden' }) +
          I('obv-q-g' + i, 200 + p[1] * Q_WK, 232 + i * 32, '週 ' + p[1] + '–' + p[2], { w: (p[2] - p[1]) * Q_WK, h: 24, cls: 'obv-gbar hidden' });
      }).join('') +
      I('obv-q-ax', 200, 362, '<span>0 週</span><span>8 週</span><span>16 週</span>', { w: 16 * Q_WK, cls: 'obv-gax hidden' }) +
      moral('obv-q-moral', 'ユーザージャーニーから始め、OTel で標準化し、減らしたノイズを測る'),
    steps: build([
      [[0], '架空の大阪のお客様 Midori Logistics は、12 台のサーバーで 40 のサービスを動かしています。ログは各サーバーにあり、エンジニアは SSH でログインして読みます。'],
      [[6], 'アラートは<b>1 日' + Q_BEFORE + ' 通のメール</b>で、ほとんどが CPU とディスクのしきい値です。みんな無視するようになっています。'],
      [[4], 'ツールから始めてはいけません。事業にとって最も大事な<b>3 つのジャーニー</b>から始めます。'],
      [[2, 3, 5], '16 週間の計画：評価、ジャーニーの計装、SLO とバーンアラートの追加、そしてランブックとオンコールで引き継ぎ。', 4200],
      [[2, 3], '2〜8 週目：OpenTelemetry で 1 本のパイプライン。トレース ID 付きの構造化ログ、RED メトリクス、ジャーニーのトレース。'],
      [[8, 9, 10, 11, 12, 13], '日本ならではの点が大切です。UTC で保存して JST で表示し、ログの個人データはマスクし、契約で求められればデータを日本国内に置きます。', 4400],
      [[6, 7], '8〜12 週目：しきい値メールを SLO のバーンレートアラートに置き換えます。1 日 ' + Q_BEFORE + ' 通から、対応が必要な約 ' + Q_AFTER + ' 通へ。'],
      [[3], '12〜16 週目：人。日英のランブック、SIer パートナーとの 1 つのオンコール経路、そして研修。'],
      [[0, 5, 7], 'お客様に見える形で成果を測ります：1 日のアラート数、検知までの時間、復旧までの時間。']
    ], qView)
  });

  /* ======================= 14. Cutting the observability bill ======================= */
  var V_LOG_GB = 12000, V_LOG_P = 0.50, V_SER = 400000, V_SER_P = 3.00, V_SPAN_GB = 3000, V_SPAN_P = 0.30, V_ARCH_P = 0.03;
  var vBill = function (logGb, archGb, series, spanGb) {
    return [logGb * V_LOG_P + archGb * V_ARCH_P, series * V_SER_P / 1000, spanGb * V_SPAN_P];
  };
  var V_ARCH = 3000;
  /* bill after each action: 0 before, 1 drop DEBUG, 2 archive access logs, 3 pod label, 4 tail sampling */
  var V_ST = [vBill(V_LOG_GB, 0, V_SER, V_SPAN_GB), vBill(V_LOG_GB * 0.6, 0, V_SER, V_SPAN_GB), vBill(V_LOG_GB * 0.6 - V_ARCH, V_ARCH, V_SER, V_SPAN_GB),
    vBill(V_LOG_GB * 0.6 - V_ARCH, V_ARCH, 150000, V_SPAN_GB), vBill(V_LOG_GB * 0.6 - V_ARCH, V_ARCH, 150000, V_SPAN_GB * 0.1)];
  var vSum = function (b) { return Math.round(b[0] + b[1] + b[2]); };
  var V_TOT = V_ST.map(vSum);
  var V_SAVE = V_TOT.slice(1).map(function (t, i) { return V_TOT[i] - t; });
  var V_LESS = Math.round(100 * (1 - V_TOT[4] / V_TOT[0]));
  if (V_TOT.join() !== '8100,5700,4290,3540,2730' || V_SAVE.join() !== '2400,1410,750,810' || V_LESS !== 66 || Math.round(100 * V_ST[0][0] / V_TOT[0]) !== 74) throw new Error('obv-cost: data');
  var V_NAMES = ['ログ', 'メトリクス', 'トレース'], V_TN = ['blue', 'green', 'purple'];
  var V_ACT = ['DEBUG ログをやめる', 'アクセスログをアーカイブ', 'pod ラベルを外す', 'トレースをテールサンプリング'];
  var V_AT = [0, 0, 1, 2, 3, 4, 4, 4, 4];   /* bill state shown at each step */
  var vR = ids('obv-v-r', 3), vA = ids('obv-v-a', 4);
  var vPaint = painter(vR.concat(['obv-v-tot', 'obv-v-acts', 'obv-v-n', 'obv-v-moral']));
  var vView = function (a, k) {
    var st = V_AT[k], b = V_ST[st];
    var on = vR.concat(['obv-v-tot']);
    if (k >= 2) on.push('obv-v-acts');
    if (k >= 1 && k <= 7) on.push('obv-v-n');
    if (k >= 8) on.push('obv-v-moral');
    vPaint(a, on);
    V_NAMES.forEach(function (n, i) {
      a.css('obv-v-r' + i + 'b', 'width', (100 * b[i] / V_ST[0][0]).toFixed(1) + '%');
      a.text('obv-v-r' + i + 'v', usd(b[i]));
      var d = Math.round(b[i] - V_ST[0][i]);
      a.text('obv-v-r' + i + 'd', d ? '−' + usd(-d) : '');
      a.rm('obv-v-r' + i, 'glow');
    });
    if (k === 1) a.add('obv-v-r0', 'glow');
    a.text('obv-v-tott', '月の合計：<b>' + usd(V_TOT[st]) + '</b>' + (st ? ' <span class="obv-was">以前 ' + usd(V_TOT[0]) + '</span>' : ''));
    tone(a, 'obv-v-tot', st >= 4 && k >= 6 ? 'green' : 'gray');
    vA.forEach(function (id, i) { if (i < st) a.show(id); else a.hide(id); });
    if (k === 1) note(a, 'obv-v-n', 'blue', 'ログは請求の <b>' + Math.round(100 * V_ST[0][0] / V_TOT[0]) + '%</b>：月 12,000 GB、例の価格で 1 GB あたり $0.50。ここから始めます。');
    if (k === 2) note(a, 'obv-v-n', 'blue', 'DEBUG 行はログ量の 40% で、本番では誰も読んでいません。オフにします：12,000 → 7,200 GB、<b>−' + usd(V_SAVE[0]) + '</b>。');
    if (k === 3) note(a, 'obv-v-n', 'blue', 'アクセスログ（3,000 GB）は監査には必要ですが、リアルタイム検索には不要です。1 GB あたり $0.03 の安いアーカイブストレージへ：<b>−' + usd(V_SAVE[1]) + '</b>。');
    if (k === 4) note(a, 'obv-v-n', 'green', '<b>pod</b> ラベルがメトリクスの系列を増やしていました。外します：400,000 → 150,000 系列、<b>−' + usd(V_SAVE[2]) + '</b>。');
    if (k === 5) note(a, 'obv-v-n', 'purple', 'テールサンプリングでエラーと遅いトレースはすべて残し、スパン量は全体の 10% に：<b>−' + usd(V_SAVE[3]) + '</b>。');
    if (k === 6) note(a, 'obv-v-n', 'green', usd(V_TOT[0]) + ' → <b>' + usd(V_TOT[4]) + '</b>／月：<b>' + V_LESS + '% 削減</b>。しかも障害時に必要なものは何も失っていません。');
    if (k === 7) note(a, 'obv-v-n', 'amber', 'ガードレール：ERROR ログとエラートレースは 100% 残し、チームごとに予算と毎月のコストレポートを持たせ、新しいラベルはコードレビューで確認します。');
  };
  S.push({
    level: 'pro', id: 'obv-cost', title: 'オブザーバビリティの請求を減らす', pillar: 'コスト', file: 'obs_bill.py',
    tag: 'テレメトリーは、それが見張るシステムと同じくらいの費用がかかることがあります。削るのは障害時に必要なデータではなく、<b>誰も読まない量</b>です。',
    code: [
      '# Ginza Cart (fictional) · monthly bill · example prices',
      'LOG_GB, LOG_PRICE = 12_000, 0.50       # $ per GB ingested',
      'SERIES, SERIES_PRICE = 400_000, 3.00   # $ per 1,000 series',
      'SPAN_GB, SPAN_PRICE = 3_000, 0.30      # $ per GB of spans',
      'ARCHIVE_PRICE = 0.03                   # $ per GB archived',
      'def bill(log_gb, archive_gb, series, span_gb):',
      '    return {"logs": log_gb * LOG_PRICE + archive_gb * ARCHIVE_PRICE,',
      '            "metrics": series * SERIES_PRICE / 1000,',
      '            "traces": span_gb * SPAN_PRICE}',
      'before = bill(LOG_GB, 0, SERIES, SPAN_GB)',
      'print(round(sum(before.values())))    # 8100',
      'log_gb = LOG_GB * 0.60                # drop DEBUG: 40% of volume',
      'archive = 3_000                       # access logs to archive',
      'after = bill(log_gb - archive, archive, 150_000, SPAN_GB * 0.10)',
      'print(round(sum(after.values())))     # 2730',
      'print(round(100 * (1 - sum(after.values()) / sum(before.values()))))  # 66'
    ].join('\n'),
    html:
      V_NAMES.map(function (n, i) {
        return I('obv-v-r' + i, 20, 56 + i * 50, '<b class="obv-vn">' + n + '</b><span class="obv-track obv-vt"><i id="obv-v-r' + i + 'b"></i></span><b class="obv-vv" id="obv-v-r' + i + 'v"></b><b class="obv-vd" id="obv-v-r' + i + 'd"></b>', { w: 760, h: 40, cls: 'obv-row ' + V_TN[i] + ' hidden' });
      }).join('') +
      I('obv-v-tot', 20, 212, '<span id="obv-v-tott"></span>', { w: 760, cls: 'obv-note obv-big hidden' }) +
      I('obv-v-acts', 20, 266, V_ACT.map(function (t, i) { return '<span id="obv-v-a' + i + '" class="chip green hidden">✓ ' + t + ' −' + usd(V_SAVE[i]) + '</span>'; }).join(''), { w: 760, cls: 'obv-acts hidden' }) +
      noteBox('obv-v-n', 20, 334, 760) +
      moral('obv-v-moral', '誰も読まないものを削り、障害に必要なものはすべて残す'),
    steps: build([
      [[0, 1, 2, 3, 9, 10], '架空のオンラインショップ Ginza Cart は、オブザーバビリティ（ログ、メトリクス、トレース）に例の価格で<b>月' + usd(V_TOT[0]) + ' </b>を払っています。'],
      [[1, 10], 'まずいちばん大きな項目を見ます。ログが請求の約 4 分の 3 です。'],
      [[11], 'アクション 1：本番から DEBUG ログを送るのをやめる。'],
      [[12, 13], 'アクション 2：アクセスログは残すが、検索用ストアではなく安いアーカイブストレージに。'],
      [[13], 'アクション 3：メトリクスから高カーディナリティのラベルを外す。'],
      [[13], 'アクション 4：トレースをテールサンプリングし、エラーと遅いトレースはすべて残す。'],
      [[14, 15], '4 つのアクションを合わせて、請求は 3 分の 2 減りました。'],
      [[0], 'コストの取り組みに終わりはありません。請求がじわじわ戻らないよう、ガードレールを置きましょう。', 4200],
      [[14, 15], '使うシグナルにお金をかけ、残りはアーカイブするか捨てる。']
    ], vView)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'obv-incident': {
      facts: [['MTTD', '平均検知時間：影響の開始から最初のアラートや報告まで'],
        ['MTTR', '平均復旧時間：影響の開始からユーザーが再び問題なく使えるまで'],
        ['インシデントコマンダー', '調整と判断を担う 1 人。自分ではデバッグしない'],
        ['ブレームレスなポストモーテム', '何が起きたかとその理由を書いた振り返り。人ではなく仕組みに焦点を当てる']],
      pitfalls: ['全員がデバッグして、誰も調整やお客様への連絡をしないこと。',
        'まず緩和せず、ユーザーが苦しんでいる間に根本原因を探し続けること。',
        '担当者や期限のないポストモーテムの対応項目。次のセールで同じ障害が戻ってきます。'],
      uses: ['日本の EC 市場で急なトラフィックの山を生む、セール、キャンペーン、テレビでの紹介。',
        'ゲームデーで練習する：過去の障害を再現し、検知と復旧の時間を計る。'],
      interview: [{ q: '夜間に checkout の SLO の消費でページされました。最初に何をしますか？', a: '応答し、インシデントのチャンネルを開いて役割を決めます。checkout の RED を確認し、主要なフィールドで分けて影響範囲をつかみます。エグザンプラートレースで遅いか失敗している依存先をたどり、そのログを読み、素早く緩和します（ロールバック、フラグをオフ、スケール）。ステータスページを更新し、ブレームレスなポストモーテムを計画します。' }]
    },
    'obv-rollout': {
      facts: [['ユーザージャーニー', '計装して SLO を設定する、端から端までの業務の流れ（受注入力、請求バッチ）'],
        ['自動計装', '一般的なフレームワークについて、コードを変えずにスパンを作る OTel のエージェントやライブラリ'],
        ['JST', '日本標準時。UTC+9 で、夏時間はない'],
        ['APPI', '日本の個人情報の保護に関する法律。最新のルールは公式のガイダンスを確認すること']],
      pitfalls: ['ジャーニーや SLO を考えずに、まずツールを買って全部を一度に計装すること。',
        'ログにサーバーのローカル時刻と UTC が混ざり、システムをまたぐタイムラインがそろわないこと。',
        '設計から運用パートナーを外し、動けない人にアラートが届くこと。'],
      uses: ['SIer パートナーと運用している企業の監視を近代化する。',
        'メールのしきい値アラートから、ランブック付きの SLO ベースのページへ移る。'],
      interview: [{ q: 'アラートメールが 1 日 300 通のお客様がいます。どう減らしますか？', a: 'アラートとそれぞれに対応する人を棚卸しします。主要なジャーニーに SLO を定め、ページはバーンレートと少数の飽和アラートだけにします。残りはダッシュボードかチケットに変え、重複を除き、すべてのページにランブックを付けます。成果の指標として、1 日のアラート数と対応が必要なものの割合を追います。' }]
    },
    'obv-cost': {
      facts: [['取り込みコスト', 'ログやトレースのバックエンドに送る 1 GB ごとの料金。多くの場合いちばん大きな項目'],
        ['保持の階層', '数日〜数週間は検索できるホットストレージ、数か月〜数年は安いアーカイブ'],
        ['アクティブ系列', '多くのメトリクス基盤の課金の単位。ラベルのカーディナリティで決まる'],
        ['サンプリング', 'トレースの一部だけを残すこと。テールサンプリングは面白いものを残す']],
      pitfalls: ['節約のためにエラーログやエラートレースを削り、次の障害で何も見えなくなること。',
        '一度節約したきり確認しないこと。新しいサービスのたびに量はじわじわ戻ります。',
        '自分たちの量や保持の要件を考えず、定価だけでベンダーを比べること。'],
      uses: ['チームごとの四半期のテレメトリーコストレビュー。予算と、うるさい発生源のトップ 10 付き。',
        'ヘルスチェックのログとトレースを Collector で捨てる。'],
      interview: [{ q: 'オブザーバビリティの請求が 6 か月で 2 倍になりました。どうしますか？', a: 'シグナル別、チームやサービス別に分解します。大きな発生源を探します：デバッグログ、高カーディナリティのメトリクス、サンプリングされていないトレース、長いホット保持。それらをログレベル、アーカイブ層、ラベルの上限、テールサンプリングで直し、エラーのデータは 100% 守り、チームごとの予算と量のアラートを加えます。' }]
    }
  });
})();
