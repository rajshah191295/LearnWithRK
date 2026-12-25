/* Observability track: Intermediate lessons (level 'mid'): RED and USE, percentiles, the OpenTelemetry Collector,
 * jumping between signals. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls view(a, k), which paints the full end state of step k, so a jump lands on the same picture
 * as playback. Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with obv- (CSS: core.css + intermediate.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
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
      return { line: s[0], say: s[1], wait: s[2] || 3600, run: function (a) { view(a, k); } };
    });
  };
  var cell = function (w, html, cls) { return '<span class="obv-c' + (cls ? ' ' + cls : '') + '" style="width:' + w + 'px">' + html + '</span>'; };
  var S = [];

  /* ======================= 5. RED and USE ======================= */
  var R_REQ = [7200, 7260, 7140, 7200, 7320, 7200];
  var R_ERR = [36, 29, 36, 43, 293, 432];
  var R_P95 = [210, 205, 215, 220, 880, 1350];
  var R_CPU = [55, 57, 54, 56, 97, 98];
  var R_WAIT = [0, 0, 0, 1, 12, 25];
  var R_DBE = [0, 0, 0, 0, 40, 95];
  var R_RATE = R_REQ.map(function (r) { return Math.round(r / 60); });
  var R_EPCT = R_REQ.map(function (r, m) { return (100 * R_ERR[m] / r).toFixed(1); });
  if (R_RATE.join() !== '120,121,119,120,122,120' || R_EPCT.join() !== '0.5,0.4,0.5,0.6,4.0,6.0') throw new Error('obv-red-use: data');
  /* row key, panel x, row y, label, unit, series, max, hot test, value text */
  var R_ROWS = [
    ['r', 20, 'R · レート', R_RATE, 130, function () { return false; }, function (m) { return R_RATE[m] + ' req/s'; }],
    ['e', 20, 'E · エラー', R_EPCT.map(Number), 6, function (v) { return v >= 2; }, function (m) { return R_EPCT[m] + '%'; }],
    ['d', 20, 'D · 所要時間 p95', R_P95, 1350, function (v) { return v > 500; }, function (m) { return comma(R_P95[m]) + ' ms'; }],
    ['u', 410, 'U · 使用率', R_CPU, 100, function (v) { return v >= 90; }, function (m) { return R_CPU[m] + '% CPU'; }],
    ['s', 410, 'S · 飽和', R_WAIT, 25, function (v) { return v >= 5; }, function (m) { return R_WAIT[m] + ' 件待ち'; }],
    ['x', 410, 'E · エラー', R_DBE, 95, function (v) { return v > 0; }, function (m) { return R_DBE[m] + ' 件失敗'; }]];
  var rRow = function (r, i) {
    var id = 'obv-r-' + r[0];
    return I(id, r[1], 84 + (i % 3) * 70, '<span class="obv-rl">' + r[2] + '</span><span class="obv-bars obv-rb">' +
      range(6).map(function (m) { return '<i id="' + id + m + '"></i>'; }).join('') + '</span><b class="obv-rv" id="' + id + 'v"></b>', { w: 370, h: 62, cls: 'obv-row hidden' });
  };
  var rPaint = painter(['obv-r-svc', 'obv-r-a0', 'obv-r-a1', 'obv-r-db', 'obv-r-lr', 'obv-r-lu', 'obv-r-r', 'obv-r-e', 'obv-r-d', 'obv-r-u', 'obv-r-s', 'obv-r-x', 'obv-r-n', 'obv-r-moral']);
  var R_SHOW = [[], ['r'], ['r', 'e'], ['r', 'e', 'd'], ['r', 'e', 'd'], ['r', 'e', 'd', 'u'], ['r', 'e', 'd', 'u', 's'], ['r', 'e', 'd', 'u', 's', 'x'], ['r', 'e', 'd', 'u', 's', 'x']];
  var rView = function (a, k) {
    var on = ['obv-r-svc', 'obv-r-a0', 'obv-r-a1', 'obv-r-db'];
    if (k >= 1) on.push('obv-r-lr');
    if (k >= 5) on.push('obv-r-lu');
    R_SHOW[k].forEach(function (key) { on.push('obv-r-' + key); });
    if (k >= 1 && k <= 7) on.push('obv-r-n');
    if (k >= 8) on.push('obv-r-moral');
    rPaint(a, on);
    var mins = k >= 4 ? 6 : 4;
    R_ROWS.forEach(function (r) {
      var id = 'obv-r-' + r[0];
      r[3].forEach(function (v, m) {
        a.css(id + m, 'height', m < mins ? Math.max(4, Math.round(100 * v / r[4])) + '%' : '0%');
        a.rm(id + m, 'hot');
        if (m < mins && r[5](v)) a.add(id + m, 'hot');
      });
      a.text(id + 'v', r[6](mins - 1));
    });
    tone(a, 'obv-r-db', k >= 6 ? 'red' : 'amber');
    tone(a, 'obv-r-svc', k >= 4 ? 'red' : 'blue');
    if (k === 1) note(a, 'obv-r-n', 'blue', '<b>レート</b>：トラフィックの量。1 分に 7,200 リクエスト = <b>毎秒 120 リクエスト</b>。');
    if (k === 2) note(a, 'obv-r-n', 'blue', '<b>エラー</b>：全体に占める失敗リクエストの割合。7,200 件中 36 件 = <b>0.5%</b>。');
    if (k === 3) note(a, 'obv-r-n', 'blue', '<b>所要時間</b>：レイテンシのパーセンタイル。ここでは p95 = 210–220 ms。平均は使いません。');
    if (k === 4) note(a, 'obv-r-n', 'red', '5–6 分目：エラー <b>4.0% → 6.0%</b>、p95 <b>880 → 1,350 ms</b>。トラフィックは横ばいです。ユーザーは困っています。でもなぜ？');
    if (k === 5) note(a, 'obv-r-n', 'amber', '次はデータベースホストに USE を当てます。<b>使用率</b>：CPU が約 55% から <b>98%</b> に跳ね上がります。');
    if (k === 6) note(a, 'obv-r-n', 'red', '<b>飽和</b>：列に並んで待つ仕事。<b>25</b> 件のリクエストがデータベース接続を待っています。');
    if (k === 7) note(a, 'obv-r-n', 'red', 'リソース側の<b>エラー</b>：接続タイムアウト 95 件。RED は症状を示し、USE は満杯のリソースを見つけました。');
  };
  S.push({
    level: 'mid', id: 'obv-red-use', title: 'RED と USE：何をグラフにするか', pillar: 'ダッシュボード', file: 'red_use.py',
    tag: '最初のダッシュボードは 2 つの短いチェックリストで決まります。サービスごとの <b>RED</b>（ユーザーが感じること）と、リソースごとの <b>USE</b>（何が満杯か）です。',
    code: [
      '# checkout service · one row per minute',
      'REQ = [7200, 7260, 7140, 7200, 7320, 7200]',
      'ERR = [36, 29, 36, 43, 293, 432]',
      'P95 = [210, 205, 215, 220, 880, 1350]  # ms',
      '# database host (USE)',
      'CPU = [55, 57, 54, 56, 97, 98]   # % busy',
      'WAIT = [0, 0, 0, 1, 12, 25]      # queued for a connection',
      'DBERR = [0, 0, 0, 0, 40, 95]     # connection timeouts',
      'for m in range(6):',
      '    rate = REQ[m] / 60                 # R: req/s',
      '    err = 100 * ERR[m] / REQ[m]        # E: % failed',
      '    print(m + 1, round(rate), round(err, 1), P95[m],  # D',
      '          CPU[m], WAIT[m], DBERR[m])  # U, S, E'
    ].join('\n'),
    html: svg(wire('obv-r-a0', 'M 118 30 L 196 30', { cls: 'drawn' }) + wire('obv-r-a1', 'M 336 30 L 414 30', { cls: 'drawn' })) +
      I('obv-r-us', 20, 14, 'ユーザー', { w: 96, cls: 'chip gray' }) +
      I('obv-r-svc', 200, 12, 'checkout', { w: 134, cls: 'chip blue hidden' }) +
      I('obv-r-db', 418, 12, 'orders-db', { w: 134, cls: 'chip amber hidden' }) +
      I('obv-r-lr', 20, 60, 'RED · サービスごと（checkout）', { cls: 'obv-lane blue hidden' }) +
      I('obv-r-lu', 410, 60, 'USE · リソースごと（orders-db ホスト）', { cls: 'obv-lane amber hidden' }) +
      R_ROWS.map(rRow).join('') +
      noteBox('obv-r-n', 20, 300, 760) +
      moral('obv-r-moral', 'RED は症状を、USE は満杯のリソースを見つける'),
    steps: build([
      [[0], 'ユーザーは <b>checkout</b> を呼び、checkout は <b>orders-db</b> を読みます。最初のダッシュボードには何を出すべきでしょう？'],
      [[1, 8, 9], 'サービスごとに <b>RED</b>。R はレート、つまり毎秒のリクエスト数です。'],
      [[2, 10], 'E はエラー、つまり失敗したリクエストの割合です。'],
      [[3, 11], 'D は所要時間、つまりリクエストにかかる時間をパーセンタイルで表したものです。'],
      [[1, 2, 3], '5 分目にエラーとレイテンシが跳ね上がりますが、トラフィックは変わりません。RED はユーザーが影響を受けていると示しますが、理由は示しません。', 4000],
      [[4, 5], 'リソースごとに <b>USE</b>。U は使用率、つまりどれだけ忙しいかです。'],
      [[6], 'S は飽和、つまりリソースが満杯なために待っている仕事の量です。'],
      [[7, 12], 'E はリソース自身のエラーです。これで話がはっきりしました。データベースの容量が尽きたのです。', 4000],
      [[8, 9, 10, 11, 12], 'すべてのサービスに RED を、すべてのリソースに USE をグラフにすれば、たいていの障害は自ずと説明がつきます。']
    ], rView)
  });

  /* ======================= 6. Percentiles ======================= */
  var P_LAT = [92, 95, 98, 100, 101, 103, 104, 105, 107, 108, 110, 112, 115, 118, 120, 125, 130, 140, 1900, 3200];
  var P_MEAN = Math.round(sum(P_LAT) / P_LAT.length);
  var pAt = function (p) { return P_LAT[Math.ceil(p * P_LAT.length / 100) - 1]; };
  var P_Q = [[50, pAt(50)], [90, pAt(90)], [95, pAt(95)], [99, pAt(99)]];
  var P_FAN = Math.round(100 * (1 - Math.pow(0.95, 10)));
  if (P_MEAN !== 354 || P_Q.map(function (q) { return q[1]; }).join() !== '108,140,1900,3200' || P_FAN !== 40) throw new Error('obv-percentiles: data');
  var P_BASE = 330, P_H = 270, P_X = 40, P_W = 26;
  var pB = ids('obv-p-b', P_LAT.length), pT = ids('obv-p-t', 5);
  var pPaint = painter(pB.concat(pT, ['obv-p-cap', 'obv-p-mean', 'obv-p-n', 'obv-p-moral']));
  var pView = function (a, k) {
    var on = pB.concat(['obv-p-cap']);
    if (k >= 1) on.push('obv-p-mean', 'obv-p-t0');
    for (var q = 0; q < 4; q++) if (k >= q + 2) on.push('obv-p-t' + (q + 1));
    if (k >= 6 && k <= 7) on.push('obv-p-n');
    if (k >= 8) on.push('obv-p-moral');
    pPaint(a, on);
    P_LAT.forEach(function (v, i) {
      var t = 'blue';
      P_Q.forEach(function (qq, q) { if (k === q + 2 && i === Math.ceil(qq[0] * P_LAT.length / 100) - 1) t = 'amber'; });
      if (k >= 1 && v > P_MEAN && k < 2) t = 'red';
      tone(a, 'obv-p-b' + i, t);
    });
    pT.forEach(function (id, q) { a.rm(id, 'glow'); if (k === q + 1) a.add(id, 'glow'); });
    if (k === 6) note(a, 'obv-p-n', 'purple', '1 つのページが <b>10</b> 個のバックエンドを呼びます。少なくとも 1 つの呼び出しが p95 より遅くなる確率：1 − 0.95¹⁰ ≈ <b>' + P_FAN + '%</b>。ユーザーは「5%」という印象よりずっと頻繁にテールに出会います。');
    if (k === 7) note(a, 'obv-p-n', 'red', 'パーセンタイルは平均してはいけません。2 台のサーバーの p95 の平均は、両方を合わせた p95 ではありません。ヒストグラムか生データを合算してから計算します。');
  };
  var pY = function (v) { return P_BASE - Math.round(P_H * v / 3200); };
  S.push({
    level: 'mid', id: 'obv-percentiles', title: '平均ではなくパーセンタイル', pillar: 'レイテンシ', file: 'percentiles.py',
    tag: '平均レイテンシは実在するどのユーザーも表しません。<b>パーセンタイル</b>（p50、p95、p99）は、典型的なケースと遅いテールを示します。',
    code: [
      'import math',
      'LAT = [92, 95, 98, 100, 101, 103, 104, 105, 107, 108,',
      '       110, 112, 115, 118, 120, 125, 130, 140, 1900, 3200]',
      'mean = sum(LAT) / len(LAT)   # LAT is sorted, in ms',
      'print(round(mean))  # 354',
      'def pct(p):  # nearest-rank method, p in percent',
      '    rank = math.ceil(p * len(LAT) / 100)',
      '    return LAT[rank - 1]',
      'for p in (50, 90, 95, 99):',
      '    print(p, pct(p))  # 108, 140, 1900, 3200',
      'calls = 10  # backend calls behind one page',
      'print(round(1 - 0.95 ** calls, 2))  # 0.4'
    ].join('\n'),
    html:
      I('obv-p-cap', P_X, 14, '応答時間 · 1 分間の 20 リクエスト · 並べ替え済み', { cls: 'obv-cap hidden' }) +
      P_LAT.map(function (v, i) {
        var h = Math.max(4, Math.round(P_H * v / 3200));
        return I('obv-p-b' + i, P_X + i * P_W, P_BASE - h, '', { w: P_W - 6, h: h, cls: 'obv-ball obv-pbar hidden' });
      }).join('') +
      I('obv-p-mean', P_X - 6, pY(P_MEAN), '<span>平均 ' + P_MEAN + ' ms</span>', { w: P_LAT.length * P_W + 6, h: 2, cls: 'obv-hline obv-left amber hidden' }) +
      [['平均', P_MEAN, 'amber']].concat(P_Q.map(function (q) { return ['p' + q[0], q[1], 'blue']; })).map(function (r, i) {
        return I('obv-p-t' + i, 590, 50 + i * 50, '<span class="obv-pk">' + r[0] + '</span><b>' + comma(r[1]) + ' ms</b>', { w: 190, h: 40, cls: 'obv-row ' + r[2] + ' hidden' });
      }).join('') +
      noteBox('obv-p-n', 40, 342, 740) +
      moral('obv-p-moral', '典型的なユーザーには p50、テールには p95/p99 を報告する'),
    steps: build([
      [[1, 2], 'ある API の 1 分間の応答時間 20 件を、速い順に並べました。'],
      [[3, 4], '<b>平均</b>は ' + P_MEAN + ' ms。でも ' + P_MEAN + ' ms 付近のリクエストは 1 件もありません。遅い 2 件が平均を引き上げたのです。'],
      [[5, 6, 7, 8, 9], '<b>p50</b>（中央値）：半分のリクエストが ' + P_Q[0][1] + ' ms 以下でした。これが典型的なユーザーです。'],
      [[9], '<b>p90</b>：20 件中 18 件が ' + P_Q[1][1] + ' ms 以下でした。'],
      [[9], '<b>p95</b>：20 件中 19 件が ' + comma(P_Q[2][1]) + ' ms 以下でした。ここから遅いテールが始まります。'],
      [[9], 'サンプルが 20 件しかないと、<b>p99</b> は単にいちばん遅いリクエストです。安定した p99 には多くのサンプルが必要です。'],
      [[10, 11], 'テールは見た目以上に重要です。1 つのページは多くのバックエンドを呼ぶことが多く、どれか 1 つが遅ければページ全体が遅くなります。', 4000],
      [[5, 6, 7], 'しかもパーセンタイルは足すことも平均することもできません。代わりに生データかヒストグラムを合わせます。', 3800],
      [[9], '平均は痛みを隠し、パーセンタイルは誰が痛いかを示す。']
    ], pView)
  });

  /* ======================= 7. OpenTelemetry Collector ======================= */
  var O_APP = [['checkout', 'Java · OTel SDK'], ['cart', 'Python · OTel SDK'], ['web', 'Node.js · OTel SDK']];
  var O_PROC = ['memory_limiter', 'attributes/mask', 'batch'];
  var O_EXP = ['トレース', 'メトリクス', 'ログ'];
  var O_BACK = [['ベンダー A', 'トレースストア'], ['メトリクス DB', 'Prometheus 互換'], ['ログストア', '検索 + 保持']];
  var O_PORTS = [4317, 4318];
  if (O_PORTS.join() !== '4317,4318' || O_PROC[0] !== 'memory_limiter' || O_PROC[O_PROC.length - 1] !== 'batch') throw new Error('obv-otel: data');
  var oA = ids('obv-o-a', 3), oP = ids('obv-o-p', 3), oE = ids('obv-o-e', 3), oB = ids('obv-o-b', 3);
  var oWin = ids('obv-o-wi', 3), oWout = ids('obv-o-wo', 3);
  var oPaint = painter(oA.concat(['obv-o-col', 'obv-o-rc'], oP, oE, oB, oWin, oWout, ['obv-o-mask', 'obv-o-n', 'obv-o-moral']));
  var oView = function (a, k) {
    var on = oA.slice();
    if (k >= 1) on = on.concat(['obv-o-col', 'obv-o-rc'], oWin);
    if (k >= 2) on.push('obv-o-p0');
    if (k >= 3) on.push('obv-o-p1');
    if (k === 3) on.push('obv-o-mask');
    if (k >= 4) on.push('obv-o-p2');
    if (k >= 5) on = on.concat(oE, oB, oWout);
    if (k >= 1 && k <= 7) on.push('obv-o-n');
    if (k >= 8) on.push('obv-o-moral');
    oPaint(a, on);
    a.draw(oWin.concat(oWout));
    tone(a, 'obv-o-rc', k === 1 ? 'green' : 'gray');
    oP.forEach(function (id, i) { tone(a, id, k === i + 2 ? 'green' : k === 6 && i === 1 ? 'red' : 'gray'); });
    a.rm(oE.concat(oB), 'dim');
    if (k === 6) a.add('obv-o-p1', 'obv-skipm');
    else a.rm('obv-o-p1', 'obv-skipm');
    a.text('obv-o-b0n', k >= 7 ? 'ベンダー B' : O_BACK[0][0]);
    tone(a, 'obv-o-b0', k >= 7 ? 'green' : 'purple');
    tone(a, 'obv-o-e0', k >= 7 ? 'green' : 'purple');
    if (k === 1 && !a.instant) oA.forEach(function (id, i) { a.later(i * 200, function () { a.send(id, 'obv-o-rc', 'OTLP'); }); });
    if (k === 5 && !a.instant) oE.forEach(function (id, i) { a.later(i * 200, function () { a.send(id, 'obv-o-b' + i, O_EXP[i]); }); });
    if (k === 1) note(a, 'obv-o-n', 'green', 'アプリはすべてを <b>OTLP</b> で 1 つの Collector に送ります。gRPC はポート <b>4317</b>、HTTP は <b>4318</b>。アプリが知っているのはこのアドレスだけです。');
    if (k === 2) note(a, 'obv-o-n', 'green', 'プロセッサは順番に動きます。最初は <b>memory_limiter</b>：メモリが 80% を超えるとデータを拒否するので、急増しても Collector は落ちません。');
    if (k === 3) note(a, 'obv-o-n', 'red', '<b>attributes/mask</b> は、データがネットワークの外へ出る前に <code>user.email</code> を削除します。個人データの除去は 40 のサービスではなく、1 か所で行います。');
    if (k === 4) note(a, 'obv-o-n', 'green', '<b>batch</b> は最後：データを大きなまとまりにして送るので、ネットワーク呼び出しが少なく安くなります。');
    if (k === 5) note(a, 'obv-o-n', 'purple', '<b>エクスポーター</b>が各シグナルをそのバックエンドに送ります。シグナルごとに専用のパイプラインがあります。');
    if (k === 6) note(a, 'obv-o-n', 'amber', 'パイプラインは違ってもかまいません。ここではメトリクスはユーザーのフィールドを持たないので、<b>attributes/mask</b> を通りません。');
    if (k === 7) note(a, 'obv-o-n', 'green', 'トレースのベンダーを替えるのは、Collector のエクスポーター 1 つの変更だけ。アプリのコード変更も、40 サービスの再デプロイも要りません。');
  };
  S.push({
    level: 'mid', id: 'obv-otel', title: 'OpenTelemetry Collector', pillar: 'パイプライン', file: 'otel-collector.yaml', lang: 'yaml',
    tag: '<b>OpenTelemetry</b> はテレメトリーのオープン標準です。アプリは <b>Collector</b> に送り、Collector がデータを受け取り、きれいにし、まとめて、どのバックエンドへも送り出します。',
    code: [
      '# otel-collector.yaml · KumoMart (fictional)',
      'receivers:',
      '  otlp:',
      '    protocols:',
      '      grpc: { endpoint: 0.0.0.0:4317 }',
      '      http: { endpoint: 0.0.0.0:4318 }',
      'processors:',
      '  memory_limiter:',
      '    check_interval: 1s',
      '    limit_percentage: 80',
      '  attributes/mask:',
      '    actions:',
      '      - { key: user.email, action: delete }',
      '  batch:',
      '    timeout: 5s',
      'exporters:',
      '  otlphttp/traces: { endpoint: https://traces.example }',
      '  otlphttp/metrics: { endpoint: https://metrics.example }',
      '  otlphttp/logs: { endpoint: https://logs.example }',
      'service:',
      '  pipelines:',
      '    traces:',
      '      receivers: [otlp]',
      '      processors: [memory_limiter, attributes/mask, batch]',
      '      exporters: [otlphttp/traces]',
      '    metrics:',
      '      receivers: [otlp]',
      '      processors: [memory_limiter, batch]',
      '      exporters: [otlphttp/metrics]',
      '    logs:',
      '      receivers: [otlp]',
      '      processors: [memory_limiter, attributes/mask, batch]',
      '      exporters: [otlphttp/logs]'
    ].join('\n'),
    html: svg(
      oA.map(function (id, i) { return wire('obv-o-wi' + i, 'M 170 ' + (82 + i * 92) + ' L 244 ' + (180), {}); }).join('') +
      oB.map(function (id, i) { return wire('obv-o-wo' + i, 'M 568 ' + (92 + i * 80) + ' L 606 ' + (82 + i * 92), {}); }).join('')) +
      O_APP.map(function (p, i) {
        return I('obv-o-a' + i, 20, 50 + i * 92, '<div class="hd">' + p[0] + '</div><div class="obv-s">' + p[1] + '</div>', { w: 150, cls: 'card blue obv-tile hidden' });
      }).join('') +
      I('obv-o-col', 230, 44, '<span class="region-l">OpenTelemetry Collector</span>', { w: 346, h: 240, cls: 'region hidden' }) +
      I('obv-o-rc', 244, 140, '<div class="obv-lane">レシーバー</div><b class="obv-mono">otlp</b><div class="obv-s">4317 · 4318</div>', { w: 92, cls: 'card obv-tile hidden' }) +
      O_PROC.map(function (p, i) { return I('obv-o-p' + i, 350, 78 + i * 64, '<div class="obv-lane">プロセッサ ' + (i + 1) + '</div><b class="obv-mono">' + p + '</b>', { w: 128, cls: 'card obv-tile hidden' }); }).join('') +
      I('obv-o-mask', 352, 286, '<span class="obv-strike">user.email</span> を削除', { cls: 'chip red hidden' }) +
      O_EXP.map(function (e, i) { return I('obv-o-e' + i, 488, 76 + i * 80, '<div class="obv-lane">送信</div><b class="obv-mono">' + e + '</b>', { w: 80, cls: 'card obv-tile obv-tight purple hidden' }); }).join('') +
      O_BACK.map(function (b, i) {
        return I('obv-o-b' + i, 606, 54 + i * 92, '<div class="hd" id="obv-o-b' + i + 'n">' + b[0] + '</div><div class="obv-s">' + b[1] + '</div>', { w: 174, cls: 'card obv-tile purple hidden' });
      }).join('') +
      noteBox('obv-o-n', 20, 330, 760) +
      moral('obv-o-moral', 'OpenTelemetry で一度だけ計装し、バックエンドは Collector で選ぶ'),
    steps: build([
      [[0], '3 つの言語で書かれた 3 つのサービス。それぞれ <b>OpenTelemetry SDK</b> でトレース、メトリクス、ログを作ります。'],
      [[1, 2, 3, 4, 5], 'すべて OpenTelemetry のプロトコル OTLP で 1 つの <b>Collector</b> に送ります。それをレシーバーが受け取ります。'],
      [[6, 7, 8, 9], 'Collector の中では、<b>プロセッサ</b>がデータを順に処理します。まず Collector 自身を守ります。'],
      [[10, 11, 12], '次に個人データを取り除きます。集中して行えば、どのチームも忘れません。'],
      [[13, 14], '最後にデータを <b>batch</b> でまとめ、効率よく送ります。'],
      [[15, 16, 17, 18], '<b>エクスポーター</b>が各シグナルを保存先のバックエンドに届けます。'],
      [[19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32], '<b>service</b> セクションがすべてをつなぎます。シグナルごとに 1 本のパイプラインがあり、それぞれ専用のプロセッサ一覧を持ちます。', 4200],
      [[16], 'アプリは Collector と OTLP で話すだけなので、バックエンドの変更はコードではなく設定の変更です。'],
      [[0], 'アプリには 1 つの標準を、選択はすべて Collector で。']
    ], oView)
  });

  /* ======================= 8. Jumping between signals ======================= */
  var C_P99 = [180, 190, 185, 1600, 1700];
  var C_EX = { 3: 'a3f9c2' };
  var C_SPANS = [['checkout', 0, 1650], ['inventory.reserve', 40, 1580]];
  var C_LOGS = [
    ['a3f9c2', 'WARN', 'inventory: retry 1/3 for sku 8812'],
    ['77be01', 'INFO', 'cart: 3 items loaded'],
    ['a3f9c2', 'ERROR', 'inventory: lock wait timeout, sku 8812'],
    ['5c1d4e', 'INFO', 'payment: charged order 5530'],
    ['77be01', 'INFO', 'checkout: done in 210 ms'],
    ['90ab3f', 'INFO', 'search: 42 results']];
  var C_SPIKE = -1; C_P99.forEach(function (v, m) { if (C_SPIKE < 0 && v > 1000) C_SPIKE = m; });
  var C_TID = C_EX[C_SPIKE];
  var C_HIT = C_LOGS.map(function (l, i) { return l[0] === C_TID ? i : -1; }).filter(function (i) { return i >= 0; });
  if (C_SPIKE !== 3 || C_TID !== 'a3f9c2' || C_HIT.join() !== '0,2' || C_SPANS[1][1] + C_SPANS[1][2] > C_SPANS[0][2]) throw new Error('obv-correlate: data');
  var C_TIME = ['20:00', '20:01', '20:02', '20:03', '20:04'];
  var C_BX = function (m) { return 46 + m * 62; }, C_BASE = 160, C_H = 76;
  var C_TONE = { INFO: 'blue', WARN: 'amber', ERROR: 'red' };
  var C_SK = 140 / 1650;
  var cM = ids('obv-c-m', 5), cL = ids('obv-c-l', C_LOGS.length);
  var cPaint = painter(['obv-c-mk'].concat(cM, ['obv-c-ex', 'obv-c-w0', 'obv-c-tk', 'obv-c-s0', 'obv-c-s1', 'obv-c-sn0', 'obv-c-sn1', 'obv-c-w1', 'obv-c-lh'], cL, ['obv-c-n', 'obv-c-moral']));
  var cView = function (a, k) {
    var on = ['obv-c-mk'].concat(cM);
    if (k >= 1) on.push('obv-c-ex');
    if (k >= 2) on.push('obv-c-w0', 'obv-c-tk', 'obv-c-s0', 'obv-c-s1', 'obv-c-sn0', 'obv-c-sn1');
    if (k >= 4) on = on.concat(['obv-c-w1', 'obv-c-lh'], cL);
    if (k >= 6 && k <= 7) on.push('obv-c-n');
    if (k >= 8) on.push('obv-c-moral');
    cPaint(a, on);
    a.draw('obv-c-w0 obv-c-w1');
    C_P99.forEach(function (v, m) { tone(a, 'obv-c-m' + m, v > 1000 ? 'red' : 'blue'); });
    tone(a, ['obv-c-s1', 'obv-c-sn1'], k >= 3 ? 'red' : 'green');
    a.rm('obv-c-s1', 'glow'); if (k === 3) a.add('obv-c-s1', 'glow');
    C_LOGS.forEach(function (l, i) {
      var hit = l[0] === C_TID;
      a.rm('obv-c-l' + i, 'obv-dimrow');
      if (k >= 5 && !hit) a.add('obv-c-l' + i, 'obv-dimrow');
      tone(a, 'obv-c-l' + i, k >= 6 && i === 2 ? 'red' : k >= 5 && hit ? 'amber' : '');
    });
    a.text('obv-c-lh', k >= 5 ? 'ログ · <b>trace_id = ' + C_TID + '</b> · 6 行中 2 行' : 'ログ · checkout + inventory · 20:03');
    if (k === 6) note(a, 'obv-c-n', 'red', '原因：<b>sku 8812 のロック待ちタイムアウト</b>。多くの買い手が同じ人気商品を同時に確保しようとして、データベースの 1 行のロックを待つ列ができています。');
    if (k === 7) note(a, 'obv-c-n', 'green', 'これはすべてのシグナルが ID を共有しているときだけ成り立ちます。SDK が各ログ行に <b>trace_id</b> を書き、メトリクスが<b>エグザンプラー</b>を持ち、全員が同じ <b>service.name</b> を使うことです。');
  };
  S.push({
    level: 'mid', id: 'obv-correlate', title: 'シグナル間を行き来する', pillar: '相関', file: 'correlate.py',
    tag: 'メトリクスは<b>何か</b>がおかしいと、トレースは<b>どこ</b>かを、ログは<b>なぜ</b>かを教えます。共有の ID があれば、数秒で次へ移れます。',
    code: [
      '# One slow request, three signals, one id',
      'P99 = [180, 190, 185, 1600, 1700]  # ms, one per minute',
      'EXEMPLAR = {3: "a3f9c2"}  # minute -> sample trace id',
      'SPANS = {"a3f9c2": [("checkout", 1650),',
      '                    ("inventory.reserve", 1580)]}',
      'LOGS = [  # trace id, level, message',
      '  ("a3f9c2", "WARN", "inventory: retry 1/3 for sku 8812"),',
      '  ("77be01", "INFO", "cart: 3 items loaded"),',
      '  ("a3f9c2", "ERROR", "inventory: lock wait timeout, sku 8812"),',
      '  ("5c1d4e", "INFO", "payment: charged order 5530"),',
      '  ("77be01", "INFO", "checkout: done in 210 ms"),',
      '  ("90ab3f", "INFO", "search: 42 results")]',
      'spike = next(m for m, v in enumerate(P99) if v > 1000)  # 3',
      'tid = EXEMPLAR[spike]',
      'name, ms = max(SPANS[tid][1:], key=lambda s: s[1])',
      'print(tid, name, ms)  # a3f9c2 inventory.reserve 1580',
      'for t, level, msg in LOGS:',
      '    if t == tid:',
      '        print(level, msg)  # the WARN and the ERROR line'
    ].join('\n'),
    html: svg(wire('obv-c-w0', 'M ' + (C_BX(3) + 30) + ' ' + (C_BASE - Math.round(C_H * 1600 / 1700) - 14) + ' C 380 60, 390 80, 410 96', {}) +
      wire('obv-c-w1', 'M 700 166 C 700 182, 420 176, 420 190', {})) +
      I('obv-c-mk', 20, 44, '<div class="hd">checkout · p99 レイテンシ</div>', { w: 360, h: 140, cls: 'card blue hidden' }) +
      C_P99.map(function (v, m) {
        var h = Math.round(C_H * v / 1700);
        return I('obv-c-m' + m, C_BX(m), C_BASE - h, '<span class="obv-ml">' + C_TIME[m] + '</span>', { w: 40, h: h, cls: 'obv-ball obv-pbar hidden' });
      }).join('') +
      I('obv-c-ex', C_BX(3) + 12, C_BASE - Math.round(C_H * 1600 / 1700) - 24, '', { w: 16, h: 16, cls: 'obv-ball purple obv-pulse hidden' }) +
      I('obv-c-tk', 410, 44, '<div class="hd">トレース ' + C_TID + '</div>', { w: 370, h: 120, cls: 'card purple hidden' }) +
      C_SPANS.map(function (s, i) {
        return I('obv-c-sn' + i, 424 + i * 12, 86 + i * 34, '<b>' + s[0] + '</b> <span class="obv-dur">' + comma(s[2]) + ' ms</span>', { cls: 'obv-sname hidden' }) +
          I('obv-c-s' + i, 630 + Math.round(s[1] * C_SK), 86 + i * 34, '', { w: Math.round(s[2] * C_SK), h: 18, cls: 'obv-span blue hidden' });
      }).join('') +
      I('obv-c-lh', 20, 192, '', { cls: 'obv-cap hidden' }) +
      C_LOGS.map(function (l, i) {
        return I('obv-c-l' + i, 20, 214 + i * 24, cell(80, l[0]) + cell(70, '<span class="obv-lv ' + C_TONE[l[1]] + '">' + l[1] + '</span>') + cell(560, l[2]), { w: 760, h: 21, cls: 'obv-row hidden' });
      }).join('') +
      noteBox('obv-c-n', 20, 364, 760) +
      moral('obv-c-moral', 'メトリクス → エグザンプラー → トレース → ログ、すべて 1 つのトレース ID で'),
    steps: build([
      [[1], '20:03 に checkout の <b>p99</b> が 1,600 ms に跳ね上がります。メトリクスは何かが遅いと教えますが、何がかは教えません。'],
      [[2, 12, 13], 'そのメトリクスの点は<b>エグザンプラー</b>を持っています。その点に数えられた実際のリクエストの 1 つのトレース ID です。'],
      [[3, 4], 'そのトレースを開きます。リクエストがスパンのウォーターフォールとして表示されます。'],
      [[14, 15], '1 つのスパンがリクエストのほぼ全体です：<b>inventory.reserve</b>、1,650 ms 中 1,580 ms。'],
      [[5, 6, 7, 8, 9, 10, 11], '次に同じ分のログです。多くのリクエストが混ざっています。'],
      [[16, 17, 18], '<b>トレース ID</b> で絞り込むと、このリクエストの 2 行だけが残ります。'],
      [[8], 'ERROR の行が原因を示しています。当て推量なしで、アラートから理由まで到達しました。', 4000],
      [[0], 'これは障害の前に準備しておきます。共有の ID は SDK と Collector で一度設定するだけです。', 4000],
      [[12, 13, 14, 15, 16, 17, 18], '各シグナルが 1 つの問いに答え、共有の ID が答えをつなぐ。']
    ], cView)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'obv-red-use': {
      facts: [['RED', 'Rate（レート）、Errors（エラー）、Duration（所要時間）：リクエストを処理するサービス向けのチェックリスト'],
        ['USE', 'Utilization（使用率）、Saturation（飽和）、Errors（エラー）：CPU、ディスク、コネクションプールなどのリソース向けのチェックリスト'],
        ['ゴールデンシグナル', 'レイテンシ、トラフィック、エラー、飽和：SRE の実践から来た、よく似た 4 つのシグナル'],
        ['飽和', 'リソースが満杯で待っている仕事：キュー、待機スレッド、プール待ち']],
      pitfalls: ['ユーザー目線の RED ではなく、何十ものホストのグラフからダッシュボードを始めること。',
        '使用率だけを測ること。長いキューがある 100% のプールも、キューのない 100% のプールも同じに見えます。',
        '4xx のクライアントエラーと 5xx のサーバーエラーを、区別を示さずに一緒に数えること。'],
      uses: ['どのサービスのダッシュボードにも同じ最上段：レート、エラー %、p95/p99。',
        'セールやキャンペーン前の容量確認：データベース、キャッシュ、キューに USE。'],
      interview: [{ q: '新しいサービスのダッシュボードを 1 時間で作ります。何を載せますか？', a: 'サービスの RED（リクエストレート、エラー率、レイテンシのパーセンタイルをルート別に）、次に主要リソース（CPU、メモリ、コネクションプール、キュー）の USE。変更とグラフが並ぶよう、デプロイのマーカーも加えます。' }]
    },
    'obv-percentiles': {
      facts: [['p50（中央値）', 'リクエストの半分がこの値以下'],
        ['p95 / p99', 'リクエストの 95% / 99% がこの値以下。テール'],
        ['最近順位法', '簡単なパーセンタイルの求め方：並べ替えて、ceil(p × n) 番目を取る'],
        ['大規模でのテール', '1 ページで多くのバックエンドを呼ぶと、ほとんどのユーザーが少なくとも 1 つの遅い呼び出しに出会う']],
      pitfalls: ['サーバーや時間帯をまたいでパーセンタイルを平均すること。',
        '少数のサンプルから p99 を語ること。',
        '平均だけを見て、何千人ものユーザーに影響する遅いテールを見逃すこと。'],
      uses: ['「リクエストの 99% が 400 ms 未満」のようなレイテンシ SLO。',
        'リリースの比較：平均だけでなく p95 も動いたか？'],
      interview: [{ q: 'なぜ平均はレイテンシの指標として不向きなのですか？', a: 'レイテンシはふつう偏っています。ほとんどのリクエストは速く、少数がとても遅い。平均はその 2 つのグループの間に来て、実在のどのユーザーにも当てはまりません。パーセンタイルは典型的な体験（p50）とテール（p95/p99）の両方を示します。' }]
    },
    'obv-otel': {
      facts: [['OpenTelemetry (OTel)', 'ベンダー中立の CNCF プロジェクト：API、SDK、OTLP プロトコル、Collector'],
        ['OTLP', 'OpenTelemetry Protocol。デフォルトのポートは 4317（gRPC）と 4318（HTTP）'],
        ['Collector', 'レシーバー、プロセッサ、エクスポーターを持ち、シグナルごとのパイプラインでつなぐサービス'],
        ['セマンティック規約', 'service.name や http.route などの標準の属性名。全チームのデータがそろう']],
      pitfalls: ['batch を memory_limiter より前に置き、リミッターが Collector を守れなくすること。',
        '本番トラフィックすべてを、冗長化なしの 1 台の Collector で受けること。',
        'セマンティック規約に従わず、チームごとに独自の属性名を作ること。'],
      uses: ['ベンダー移行中に、同じテレメトリーを 2 つのバックエンドに送る。',
        '個人データの集中マスクと、うるさい属性の削除。'],
      interview: [{ q: 'なぜアプリとオブザーバビリティのバックエンドの間に Collector を置くのですか？', a: 'アプリをベンダーから切り離せます。アプリは Collector と OTLP で話し、バックエンドは Collector の設定で選びます。バッチ処理、リトライ、サンプリング、情報の付加、機密データの除去も 1 か所にまとまるので、40 のサービスがそれぞれ実装し直す必要はありません。' }]
    },
    'obv-correlate': {
      facts: [['エグザンプラー', 'メトリクスのデータ点と一緒に保存される、サンプルのトレース ID'],
        ['トレースとログの相関', '各ログレコードに trace_id と span_id を書くこと'],
        ['service.name', 'すべてのシグナルでサービスを名付ける、共通のリソース属性'],
        ['時刻同期', '全シグナルのタイムスタンプがそろうよう、サーバーの時計を同期させる（NTP）']],
      pitfalls: ['トレース ID のないログ：時刻でしか照合できず、負荷が高いと失敗します。',
        'メトリクス（「checkout-svc」）とトレース（「checkout」）でサービス名が違うこと。',
        'エグザンプラーが指すトレースそのものをサンプリングで捨ててしまうこと。'],
      uses: ['レイテンシのアラートから、数クリックで遅いリクエストそのものとそのエラーログにたどり着く。',
        'サポートの問い合わせ：注文 ID でログを検索し、その裏のトレースを開く。'],
      interview: [{ q: 'アラートが p99 レイテンシの上昇を示しています。原因をどう見つけるか説明してください。', a: 'メトリクスを開いてスパイクからエグザンプラーを選び、そのトレースを開いてセルフタイムが最も長いスパンを探し、トレース ID でログを絞り込んでそのスパンのエラーを読みます。さらにいくつかのエグザンプラーで、たまたまの 1 件ではなくパターンであることを確かめます。' }]
    }
  });
})();
