/* Observability track: Foundations lessons (level 'core'): why observability, structured logs, metric types, traces.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls view(a, k), which paints the full end state of step k, so a jump lands on the same picture
 * as playback. Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with obv- (CSS: core.css holds the pieces shared by all levels).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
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

  /* ======================= 1. Monitoring vs observability ======================= */
  var W_EV = [['v2.2', 'tokyo', 170], ['v2.2', 'osaka', 190], ['v2.3', 'tokyo', 2300], ['v2.2', 'tokyo', 160],
    ['v2.3', 'osaka', 2560], ['v2.2', 'osaka', 200], ['v2.3', 'tokyo', 2400], ['v2.2', 'tokyo', 180]];
  var wBy = function (f) {
    var g = {}, order = [];
    W_EV.forEach(function (e) { if (!g[e[f]]) { g[e[f]] = []; order.push(e[f]); } g[e[f]].push(e[2]); });
    return order.map(function (key) { return [key, Math.round(sum(g[key]) / g[key].length)]; });
  };
  var W_AVG = Math.round(sum(W_EV.map(function (e) { return e[2]; })) / W_EV.length);
  var W_REG = wBy(1), W_VER = wBy(0);
  var W_SLOW = W_EV.filter(function (e) { return e[2] > 1000; }).length;
  if (W_AVG !== 1020 || W_REG.join() !== 'tokyo,1042,osaka,983' || W_VER.join() !== 'v2.2,180,v2.3,2420' || W_SLOW !== 3) throw new Error('obv-why: data');
  var wT = ids('obv-w-t', 3), wC = ids('obv-w-c', 3), wR = ids('obv-w-r', W_EV.length), wG = ids('obv-w-g', 2), wS = ids('obv-w-s', 3);
  var W_TILES = [['CPU', '41%', '全ホスト'], ['メモリ', '62%', '全ホスト'], ['稼働率', '100%', '直近 24 時間']];
  var W_COMPLAIN = ['「支払いボタンがずっと回っている」', '「今夜のチェックアウトが遅い」', '「注文が失敗して、その後は通った」'];
  var W_SIG = [['ログ', 'イベントごとに 1 件の記録：何が起きたかを名前付きフィールドで。', 'blue'],
    ['メトリクス', '時間に沿った数値：どれだけ、どれくらいの頻度で、どれくらい遅いか。', 'green'],
    ['トレース', 'サービスをまたぐ 1 つのリクエスト：時間がどこで使われたか。', 'purple']];
  var wPaint = painter(wT.concat(wC, ['obv-w-h'], wR, ['obv-w-gl'], wG, ['obv-w-n'], wS, ['obv-w-moral']));
  var wGroup = function (a, rows, label) {
    a.text('obv-w-gl', label);
    rows.forEach(function (r, i) {
      a.text('obv-w-g' + i + 'n', r[0]);
      a.text('obv-w-g' + i + 'v', comma(r[1]) + ' ms');
      a.css('obv-w-g' + i + 'b', 'width', (100 * r[1] / 2420).toFixed(1) + '%');
      tone(a, 'obv-w-g' + i, r[1] > 1000 ? 'red' : 'green');
    });
  };
  var wView = function (a, k) {
    var on = wT.slice();
    if (k >= 1) on = on.concat(wC);
    if (k >= 2) on = on.concat(['obv-w-h'], wR);
    if (k >= 3 && k <= 6) on.push('obv-w-n');
    if (k >= 4 && k <= 6) on = on.concat(['obv-w-gl'], wG);
    if (k >= 7) on = on.concat(wS);
    if (k >= 8) on.push('obv-w-moral');
    wPaint(a, on);
    W_EV.forEach(function (e, i) { tone(a, 'obv-w-r' + i, k >= 3 && e[2] > 1000 ? 'red' : ''); });
    if (k === 4) wGroup(a, W_REG, '<b>地域</b>別の平均 ms');
    if (k >= 5) wGroup(a, W_VER, '<b>アプリバージョン</b>別の平均 ms');
    if (k === 3) note(a, 'obv-w-n', 'amber', '全 ' + W_EV.length + ' 件のリクエストの平均：<b>' + comma(W_AVG) + ' ms</b>。 ' + W_SLOW + ' 件のリクエストが 2 秒超、残りは約 0.2 秒なので、平均は誰のことも表していません。');
    if (k === 4) note(a, 'obv-w-n', 'gray', '東京 ' + comma(W_REG[0][1]) + ' ms 対 大阪 ' + comma(W_REG[1][1]) + ' ms：どちらの地域にも遅いリクエストがあるので、地域は原因ではありません。');
    if (k === 5) note(a, 'obv-w-n', 'red', 'v2.2: <b>' + W_VER[0][1] + ' ms</b> · v2.3: <b>' + comma(W_VER[1][1]) + ' ms</b>。遅いリクエストはすべて新しいバージョンでした。');
    if (k === 6) note(a, 'obv-w-n', 'blue', '<b>モニタリング</b>は予想した問題を見張ります。<b>オブザーバビリティ</b>とは、新しいコードを出さずに「アプリのバージョン別に分ける」のような<b>新しい</b>質問ができるほど、データが豊かなことです。');
  };
  S.push({
    level: 'core', id: 'obv-why', title: 'モニタリングとオブザーバビリティ', pillar: '基礎', file: 'why.py',
    tag: '緑のダッシュボードの裏に不満なユーザーが隠れていることがあります。<b>オブザーバビリティ</b>とは、データに新しい質問をして、原因を素早く見つけられることです。',
    code: [
      '# KumoMart checkout · one request = one event',
      'EVENTS = [  # version, region, ms',
      '  ("v2.2", "tokyo", 170), ("v2.2", "osaka", 190),',
      '  ("v2.3", "tokyo", 2300), ("v2.2", "tokyo", 160),',
      '  ("v2.3", "osaka", 2560), ("v2.2", "osaka", 200),',
      '  ("v2.3", "tokyo", 2400), ("v2.2", "tokyo", 180)]',
      'avg = sum(e[2] for e in EVENTS) / len(EVENTS)',
      'print(round(avg))  # 1020',
      'def by(field):  # 0 = version, 1 = region',
      '    groups = {}',
      '    for e in EVENTS:',
      '        groups.setdefault(e[field], []).append(e[2])',
      '    return {k: round(sum(v) / len(v)) for k, v in groups.items()}',
      'print(by(1))  # {"tokyo": 1042, "osaka": 983}',
      'print(by(0))  # {"v2.2": 180, "v2.3": 2420}',
      '# logs, metrics and traces are three views of these events'
    ].join('\n'),
    html:
      W_TILES.map(function (t, k) {
        return I('obv-w-t' + k, 20 + k * 150, 14, '<div class="obv-k">' + t[0] + '</div><div class="obv-v">' + t[1] + '</div><div class="obv-s">' + t[2] + '</div>', { w: 140, cls: 'card green obv-tile hidden' });
      }).join('') +
      W_COMPLAIN.map(function (c, k) { return I('obv-w-c' + k, 480, 46 + k * 28, c, { cls: 'chip red hidden' }); }).join('') +
      I('obv-w-h', 20, 112, cell(80, 'バージョン') + cell(100, '地域') + cell(110, '所要時間', 'r'), { w: 330, h: 24, cls: 'obv-row obv-head hidden' }) +
      W_EV.map(function (e, i) {
        return I('obv-w-r' + i, 20, 140 + i * 30, cell(80, e[0]) + cell(100, e[1]) + cell(110, comma(e[2]) + ' ms', 'r'), { w: 330, h: 26, cls: 'obv-row hidden' });
      }).join('') +
      I('obv-w-gl', 380, 134, '', { cls: 'obv-cap hidden' }) +
      wG.map(function (id, i) {
        return I(id, 380, 158 + i * 44, '<b class="obv-sname" id="' + id + 'n" style="width:60px"></b><span class="obv-track" style="flex:1"><i id="' + id + 'b"></i></span><b id="' + id + 'v" style="width:80px;text-align:right"></b>', { w: 400, h: 36, cls: 'obv-row hidden' });
      }).join('') +
      noteBox('obv-w-n', 380, 254, 400) +
      W_SIG.map(function (s, i) {
        return I('obv-w-s' + i, 380, 136 + i * 78, '<div class="hd">' + s[0] + '</div><div class="obv-s">' + s[1] + '</div>', { w: 400, cls: 'card obv-tile ' + s[2] + ' hidden' });
      }).join('') +
      moral('obv-w-moral', '豊かなイベントを集め、どんな質問でも投げかける'),
    steps: build([
      [[0], '運用ダッシュボードはすべて正常と言っています：CPU <b>41%</b>、メモリ <b>62%</b>、稼働率 <b>100%</b>。どのタイルも緑です。'],
      [[0], 'それでもお客様はサポートに「チェックアウトが遅い」と伝えています。ダッシュボードは、誰かが前もって考えた質問にしか答えません。'],
      [[1, 2, 3, 4, 5], 'オブザーバビリティは<b>豊かなイベント</b>から始まります。各リクエストが、アプリのバージョン、地域、所要時間などのフィールドを記録します。'],
      [[6, 7], '2 秒以上かかるリクエストがあります。<b>平均</b>の ' + comma(W_AVG) + ' ms では、誰が影響を受けているか分かりません。'],
      [[8, 9, 10, 11, 12, 13], '新しい質問をします：特定の<b>地域</b>でしょうか？ 東京も大阪もほぼ同じです。違います。'],
      [[14], '別の質問：特定の<b>アプリバージョン</b>でしょうか？ v2.2 は平均 180 ms、v2.3 は平均 ' + comma(W_VER[1][1]) + ' ms。見つかりました。'],
      [[8, 14], 'これが違いです。<b>モニタリング</b>は既知の故障サインを確かめ、<b>オブザーバビリティ</b>は想定していなかった質問を探れるようにします。', 4200],
      [[15], 'これを可能にするのは 3 種類のデータ、<b>ログ</b>、<b>メトリクス</b>、<b>トレース</b>です。次のレッスンで 1 つずつ見ます。'],
      [[15], '豊かなイベントと、それを自由に切り分けられること。それがオブザーバビリティです。']
    ], wView)
  });

  /* ======================= 2. Structured logs ======================= */
  var L_LOG = [
    ['09:00:01', 'INFO', '/cart', 200, 35], ['09:00:02', 'INFO', '/pay', 200, 120],
    ['09:00:02', 'ERROR', '/pay', 502, 3010], ['09:00:03', 'INFO', '/search', 200, 48],
    ['09:00:04', 'WARN', '/pay', 200, 1800], ['09:00:05', 'ERROR', '/pay', 502, 3005],
    ['09:00:06', 'INFO', '/cart', 200, 40], ['09:00:07', 'ERROR', '/search', 500, 22]];
  var L_RAW = [
    '09:00:01 INFO cart ok /cart 35ms',
    '09:00:02 INFO paid order 5521 in 120ms',
    '09:00:02 ERROR payment failed for user 4411 (3010ms)',
    '09:00:03 INFO search done, 48ms',
    '09:00:04 WARN /pay slow: 1800 ms',
    '09:00:05 ERROR upstream 502 from gateway after 3005ms',
    '09:00:06 INFO cart ok /cart 40ms',
    '09:00:07 ERROR search crashed: NoneType'];
  var L_ERR = L_LOG.filter(function (r) { return r[1] === 'ERROR'; });
  var L_BY = [['/pay', 0], ['/search', 0]];
  L_ERR.forEach(function (r) { L_BY.forEach(function (b) { if (b[0] === r[2]) b[1]++; }); });
  var L_GREP = L_RAW.filter(function (s) { return s.indexOf('fail') >= 0; }).length;
  if (L_ERR.length !== 3 || L_BY.join() !== '/pay,2,/search,1' || L_GREP !== 1 || L_RAW.length !== L_LOG.length ||
    L_RAW.some(function (s, i) { return s.indexOf(L_LOG[i][0] + ' ' + L_LOG[i][1]) !== 0; })) throw new Error('obv-logs: data');
  var L_TONE = { INFO: 'blue', WARN: 'amber', ERROR: 'red' };
  var lX = ids('obv-l-x', L_RAW.length), lR = ids('obv-l-r', L_LOG.length), lB = ids('obv-l-b', 2);
  var lPaint = painter(lX.concat(['obv-l-h'], lR, ['obv-l-j', 'obv-l-jx', 'obv-l-bl'], lB, ['obv-l-n', 'obv-l-moral']));
  var lView = function (a, k) {
    var on = [];
    if (k <= 1) on = on.concat(lX);
    if (k >= 2) on = on.concat(['obv-l-h'], lR);
    if (k >= 3) on.push('obv-l-j');
    if (k >= 7) on.push('obv-l-jx');
    if (k >= 5 && k <= 6) on = on.concat(['obv-l-bl'], lB);
    if (k >= 1 && k <= 7) on.push('obv-l-n');
    if (k >= 8) on.push('obv-l-moral');
    lPaint(a, on);
    L_RAW.forEach(function (s, i) { tone(a, 'obv-l-x' + i, k === 1 && s.indexOf('fail') >= 0 ? 'green' : ''); a.rm('obv-l-x' + i, 'obv-dimrow'); if (k === 1 && s.indexOf('fail') < 0) a.add('obv-l-x' + i, 'obv-dimrow'); });
    L_LOG.forEach(function (r, i) {
      var dim = (k === 4 || k === 5) && r[1] !== 'ERROR';
      if (k === 6) dim = r[1] !== 'WARN';
      a.rm('obv-l-r' + i, 'obv-dimrow');
      if (dim) a.add('obv-l-r' + i, 'obv-dimrow');
      tone(a, 'obv-l-r' + i, (k === 4 || k === 5) && r[1] === 'ERROR' ? 'red' : k === 6 && r[1] === 'WARN' ? 'amber' : '');
    });
    L_BY.forEach(function (b, i) { a.css('obv-l-b' + i + 'b', 'width', k >= 5 ? (100 * b[1] / 2) + '%' : '0%'); });
    if (k === 1) note(a, 'obv-l-n', 'amber', '<code>grep "fail"</code> で見つかるのは <b>' + L_GREP + '</b> 行だけ見つかりますが、失敗したリクエストは <b>' + L_ERR.length + '</b> 件です。「failed」「502」「crashed」と、言い方がばらばらです。');
    if (k === 2) note(a, 'obv-l-n', 'blue', '同じ 8 件のイベントを、すべての行で<b>同じ名前のフィールド</b>（時刻、レベル、ルート、ステータス、所要時間）にしました。');
    if (k === 3) note(a, 'obv-l-n', 'blue', '各行が 1 つの JSON オブジェクトです。ツールがフィールドを索引するので、正規表現なしで絞り込みや集計ができます。');
    if (k === 4) note(a, 'obv-l-n', 'red', '<code>level = ERROR</code> で絞り込むと、メッセージの言い方に関係なく、ちょうど <b>' + L_ERR.length + '</b> 件のイベントです。');
    if (k === 5) note(a, 'obv-l-n', 'red', 'ルート別にエラーを数えると：<b>/pay ' + L_BY[0][1] + '</b>、/search ' + L_BY[1][1] + '。3 件中 2 件が支払いです。');
    if (k === 6) note(a, 'obv-l-n', 'amber', 'レベル：<b>DEBUG</b> 開発者向けの詳細 · <b>INFO</b> 通常のイベント · <b>WARN</b> おかしいが処理できた（1.8 秒の支払い） · <b>ERROR</b> リクエストが失敗した。');
    if (k === 7) note(a, 'obv-l-n', 'green', '<b>trace_id</b> を足すと、1 つのリクエストをサービスをまたいで追えます。パスワードやカード番号は決してログに残さず、ユーザー ID などの個人データはマスクしましょう。');
  };
  S.push({
    level: 'core', id: 'obv-logs', title: '構造化ログ', pillar: 'ログ', file: 'logs.py',
    tag: '自由文のログは検索しにくいものです。<b>構造化ログ</b>はすべての行に同じ名前のフィールドを書くので、数秒で絞り込みや集計ができます。',
    code: [
      'import json',
      'LOGS = [  # ts, level, route, status, ms',
      '  ("09:00:01", "INFO", "/cart", 200, 35),',
      '  ("09:00:02", "INFO", "/pay", 200, 120),',
      '  ("09:00:02", "ERROR", "/pay", 502, 3010),',
      '  ("09:00:03", "INFO", "/search", 200, 48),',
      '  ("09:00:04", "WARN", "/pay", 200, 1800),',
      '  ("09:00:05", "ERROR", "/pay", 502, 3005),',
      '  ("09:00:06", "INFO", "/cart", 200, 40),',
      '  ("09:00:07", "ERROR", "/search", 500, 22)]',
      'def log(ts, level, route, status, ms, **extra):',
      '    return json.dumps({"ts": ts, "level": level, "route": route,',
      '                       "status": status, "ms": ms, **extra})',
      'events = [json.loads(log(*row)) for row in LOGS]',
      'errors = [e for e in events if e["level"] == "ERROR"]',
      'print(len(errors))  # 3',
      'by_route = {}',
      'for e in errors:',
      '    by_route[e["route"]] = by_route.get(e["route"], 0) + 1',
      'print(by_route)  # {"/pay": 2, "/search": 1}',
      'print(log("09:00:02", "ERROR", "/pay", 502, 3010,',
      '          trace_id="4bf92f3577b34da6", user="u-***11"))'
    ].join('\n'),
    html:
      I('obv-l-cap', 20, 12, 'checkout のログ · 09:00:01 – 09:00:07', { cls: 'obv-cap' }) +
      L_RAW.map(function (s, i) { return I('obv-l-x' + i, 20, 40 + i * 26, s, { w: 460, cls: 'obv-raw hidden' }); }).join('') +
      I('obv-l-h', 20, 36, cell(80, 'ts') + cell(80, 'level') + cell(90, 'route') + cell(70, 'status', 'r') + cell(80, 'ms', 'r'), { w: 460, h: 22, cls: 'obv-row obv-head hidden' }) +
      L_LOG.map(function (r, i) {
        return I('obv-l-r' + i, 20, 62 + i * 26, cell(80, r[0]) + cell(80, '<span class="obv-lv ' + L_TONE[r[1]] + '">' + r[1] + '</span>') + cell(90, r[2]) +
          cell(70, String(r[3]), 'r') + cell(80, comma(r[4]), 'r'), { w: 460, h: 23, cls: 'obv-row hidden' });
      }).join('') +
      I('obv-l-j', 500, 50, '<div class="hd">JSON にした 1 件のイベント</div><div class="obv-mono">{ "ts": "09:00:02",<br>&nbsp;&nbsp;"level": "ERROR",<br>&nbsp;&nbsp;"route": "/pay",<br>&nbsp;&nbsp;"status": 502,<br>&nbsp;&nbsp;"ms": 3010 }</div>', { w: 280, cls: 'card blue hidden' }) +
      I('obv-l-jx', 500, 210, '<div class="obv-mono">+ "trace_id": "4bf92f3577b34da6",<br>+ "user": "u-***11"</div>', { w: 280, cls: 'card green hidden' }) +
      I('obv-l-bl', 500, 212, '<b>ルート</b>別のエラー', { cls: 'obv-cap hidden' }) +
      L_BY.map(function (b, i) {
        return I('obv-l-b' + i, 500, 236 + i * 36, '<b class="obv-sname" style="width:64px">' + b[0] + '</b><span class="obv-track" style="flex:1"><i id="obv-l-b' + i + 'b"></i></span><b style="width:20px;text-align:right">' + b[1] + '</b>', { w: 280, h: 30, cls: 'obv-row red hidden' });
      }).join('') +
      noteBox('obv-l-n', 20, 282, 460) +
      moral('obv-l-moral', '文章ではなく、名前付きフィールドでイベントを記録する'),
    steps: build([
      [[0], 'プレーンテキストのログは書くのは簡単でも使うのは大変です。同じイベントを開発者ごとに違う言葉で書くからです。'],
      [[0], '「fail」で検索すると、ほとんどの失敗を見逃します。言葉は変わっても、意味は同じです。'],
      [[1, 2, 3, 4, 5, 6, 7, 8, 9], '<b>構造化ログ</b>はすべての行に同じ名前のフィールドを書きます。これでレベル、ルート、ステータスは文章ではなくデータになります。'],
      [[10, 11, 12, 13], 'ふつうは各行が 1 つの <b>JSON オブジェクト</b>です。ログツールはすべてのフィールドを索引できます。'],
      [[14, 15], 'フィールドで絞り込む（<code>level = ERROR</code>）と、失敗したリクエスト ' + L_ERR.length + ' 件がちょうど得られます。'],
      [[16, 17, 18, 19], '別のフィールドで数えるとパターンが見えます。失敗の多くは <b>/pay</b> です。'],
      [[2, 3, 4, 5, 6, 7, 8, 9], '<b>レベル</b>は丁寧に使いましょう。WARN はおかしいが処理できた、ERROR はリクエストが本当に失敗した、という意味です。'],
      [[20, 21], '文脈のフィールドを足します。<b>trace_id</b> は行をそのリクエストに結びつけます。個人データはログに書く前にマスクするか削除しましょう。'],
      [[13], '名前付きフィールドにすると、ログは読む文章から、問い合わせできるデータに変わります。']
    ], lView)
  });

  /* ======================= 3. Counters, gauges, histograms ======================= */
  var M_CNT = [1000, 1090, 1180, 1300, 1420];
  var M_RATE = M_CNT.slice(1).map(function (b, i) { return (b - M_CNT[i]) / 15; });
  var M_GAUGE = [12, 18, 9, 15, 11];
  var M_LE = ['≤100', '≤250', '≤500', '≤1000', '+Inf'], M_LEV = [100, 250, 500, 1000, 'inf'];
  var M_H = [620, 240, 90, 40, 10];
  var M_CUM = []; M_H.reduce(function (t, c) { M_CUM.push(t + c); return t + c; }, 0);
  var mPct = function (p) { var rank = p * M_CUM[M_CUM.length - 1] / 100; for (var i = 0; i < M_CUM.length; i++) if (M_CUM[i] >= rank) return i; return -1; };
  var M_P95 = mPct(95), M_P99 = mPct(99);
  if (M_RATE.join() !== '6,6,8,8' || M_CUM.join() !== '620,860,950,990,1000' || M_LEV[M_P95] !== 500 || M_LEV[M_P99] !== 1000 ||
    Math.max.apply(null, M_GAUGE) !== 18 || M_GAUGE[4] !== 11) throw new Error('obv-metrics: data');
  var mBars = function (pre, vals) {
    return '<div class="obv-bars" style="height:110px">' + vals.map(function (v, i) { return '<i id="' + pre + i + '"></i>'; }).join('') + '</div>' +
      '<div class="obv-mlab">' + vals.map(function (v, i) { return '<span id="' + pre + 'l' + i + '">' + v + '</span>'; }).join('') + '</div>';
  };
  var M_CARDS = [['カウンター', 'requests_total', 'obv-m-c', M_CNT, 'blue'], ['ゲージ', 'requests_in_flight', 'obv-m-g', M_GAUGE, 'green'],
    ['ヒストグラム', 'request_duration_ms', 'obv-m-h', M_LE, 'purple']];
  var mPaint = painter(['obv-m-k0', 'obv-m-k1', 'obv-m-k2', 'obv-m-n', 'obv-m-lab', 'obv-m-moral']);
  var mFill = function (a, pre, vals, max, on) {
    vals.forEach(function (v, i) { a.css(pre + i, 'height', on ? (100 * v / max).toFixed(1) + '%' : '0%'); });
  };
  var mView = function (a, k) {
    var on = ['obv-m-k0'];
    if (k >= 3) on.push('obv-m-k1');
    if (k >= 4) on.push('obv-m-k2');
    if (k >= 1 && k <= 6) on.push('obv-m-n');
    if (k >= 7) on.push('obv-m-lab');
    if (k >= 8) on.push('obv-m-moral');
    mPaint(a, on);
    mFill(a, 'obv-m-c', M_CNT, 1420, true);
    mFill(a, 'obv-m-g', M_GAUGE, 18, k >= 3);
    mFill(a, 'obv-m-h', M_H, 620, k >= 4);
    a.text('obv-m-cd', k >= 1 ? 'レート: ' + M_RATE.join(' · ') + ' req/s' : '開始からの合計');
    a.text('obv-m-gd', '現在 <b>' + M_GAUGE[4] + '</b> · 最大 <b>18</b>');
    a.text('obv-m-hd', k >= 5 ? '累積: ' + M_CUM.join(' · ') : 'バケットごとのリクエスト数');
    M_H.forEach(function (c, i) {
      a.rm('obv-m-h' + i, 'hot ok');
      if (k >= 5 && i === M_P95) a.add('obv-m-h' + i, 'hot');
      if (k >= 6 && i === M_P99) a.add('obv-m-h' + i, 'hot');
    });
    a.text('obv-m-hp', k >= 6 ? 'p95 ≤ <b>500 ms</b> · p99 ≤ <b>1,000 ms</b>' : k >= 5 ? 'p95 ≤ <b>500 ms</b>' : '');
    if (k === 1) note(a, 'obv-m-n', 'blue', 'カウンターは増えるだけです。値そのものより<b>レート</b>が大事です：(1,090 − 1,000) ÷ 15 s = <b>毎秒 6 リクエスト</b>。');
    if (k === 2) note(a, 'obv-m-n', 'amber', 'プロセスが再起動すると、カウンターは 0 に戻ります。レート関数はその低下を、マイナスのトラフィックではなく<b>リセット</b>として扱います。');
    if (k === 3) note(a, 'obv-m-n', 'green', 'ゲージは上がったり下がったりします：処理中のリクエスト、キューの長さ、使用中のメモリ。<b>現在</b>の値や、ある期間の最大値を読みます。');
    if (k === 4) note(a, 'obv-m-n', 'purple', 'ヒストグラムは各リクエストを所要時間で<b>バケット</b>に分けます。620 件が 100 ms 以下、240 件が 250 ms 以下、という具合です。');
    if (k === 5) note(a, 'obv-m-n', 'red', 'バケットは<b>累積</b>で保存されます（「le」= 以下）。1,000 件中 950 番目のリクエストは le=500 に入るので、<b>p95 ≤ 500 ms</b> です。');
    if (k === 6) note(a, 'obv-m-n', 'red', '990 番目は le=1000 に入るので <b>p99 ≤ 1 s</b>。答えはバケットの境界なので、境界は目標値の近くに置きましょう。');
  };
  S.push({
    level: 'core', id: 'obv-metrics', title: 'カウンター、ゲージ、ヒストグラム', pillar: 'メトリクス', file: 'metrics.py',
    tag: 'メトリクスは時間に沿った安価な数値です。3 種類を押さえましょう：<b>カウンター</b>はレートに、<b>ゲージ</b>は水準を、<b>ヒストグラム</b>はパーセンタイルを与えます。',
    code: [
      '# Three kinds of metric · one sample every 15 s',
      'requests_total = [1000, 1090, 1180, 1300, 1420]  # counter',
      'pairs = zip(requests_total, requests_total[1:])',
      'rate = [(b - a) / 15 for a, b in pairs]',
      'print(rate)  # [6.0, 6.0, 8.0, 8.0] requests per second',
      'in_flight = [12, 18, 9, 15, 11]  # gauge',
      'print(in_flight[-1], max(in_flight))  # 11 18',
      'BUCKETS = [100, 250, 500, 1000, "+Inf"]  # le, ms',
      'counts = [620, 240, 90, 40, 10]  # per bucket',
      'cum, total = [], 0',
      'for c in counts:',
      '    total += c',
      '    cum.append(total)  # 620 860 950 990 1000',
      'def pct(p):  # p in percent',
      '    rank = p * cum[-1] / 100',
      '    return next(b for b, c in zip(BUCKETS, cum) if c >= rank)',
      'print(pct(95), pct(99))  # 500 1000',
      '# one series per label set:',
      '# http_requests_total{route="/pay", status="502"}'
    ].join('\n'),
    html:
      M_CARDS.map(function (c, k) {
        return I('obv-m-k' + k, 15 + k * 263, 46, '<div class="hd">' + c[0] + '</div><div class="obv-k">' + c[1] + '</div>' + mBars(c[2], c[3]) +
          '<div class="obv-s obv-md" id="' + c[2] + 'd"></div>' + (k === 2 ? '<div class="obv-s obv-md" id="obv-m-hp"></div>' : ''), { w: 244, h: 250, cls: 'card obv-tile ' + c[4] + ' hidden' });
      }).join('') +
      noteBox('obv-m-n', 15, 308, 770) +
      I('obv-m-lab', 15, 308, '<div class="obv-mono">http_requests_total{route="/pay", status="502"}</div><div class="obv-s">ラベルは 1 つのメトリクスを多くの<b>時系列</b>に分けます。ラベル値の組み合わせごとに 1 本の線として保存されます。</div>', { w: 770, cls: 'card amber hidden' }) +
      moral('obv-m-moral', 'カウンター → レート · ゲージ → 水準 · ヒストグラム → パーセンタイル'),
    steps: build([
      [[1], '<b>カウンター</b>は増えるだけのものを数えます。プロセス開始から処理したリクエストの総数などです。'],
      [[2, 3, 4], 'グラフにするのはほぼいつも<b>レート</b>、つまり変化量をサンプル間の時間で割ったものです。'],
      [[2, 3], 'カウンターはプロセスの再起動で 0 に戻ります。良いツールはその低下を検出して、レートを正しく保ちます。'],
      [[5, 6], '<b>ゲージ</b>は上下する値です。たとえば今まさに処理中のリクエスト数。'],
      [[7, 8], '<b>ヒストグラム</b>はリクエストを所要時間のバケットに数えるので、1 つの数字ではなく分布が見えます。'],
      [[9, 10, 11, 12, 13, 14, 15, 16], 'バケットを足し上げて累積数にし、95 パーセンタイルを含むバケットを探します。', 4000],
      [[16], 'p99 も同じです。ヒストグラムから出すパーセンタイルの精度は、バケットの境界しだいです。'],
      [[17, 18], 'route や status のような<b>ラベル</b>で、メトリクスを絞り込みやグループ化ができる別々の系列に分けます。'],
      [[0], '正しい種類のメトリクスを選べば、どの質問も簡単なクエリになります。']
    ], mView)
  });

  /* ======================= 4. Traces and spans ======================= */
  /* name, parent index, start ms, duration ms, depth, tone */
  var T_SP = [
    ['checkout', -1, 0, 1240, 0, 'blue'], ['auth.verify', 0, 10, 40, 1, 'purple'], ['cart.load', 0, 60, 90, 1, 'green'],
    ['db.select_cart', 2, 70, 70, 2, 'amber'], ['payment.charge', 0, 160, 1020, 1, 'blue'], ['gateway.post', 4, 180, 960, 2, 'gray'],
    ['email.queue', 0, 1190, 30, 1, 'purple']];
  var tSelf = function (i) { return T_SP[i][3] - sum(T_SP.filter(function (c) { return c[1] === i; }).map(function (c) { return c[3]; })); };
  var T_SLOW = range(T_SP.length).reduce(function (b, i) { return tSelf(i) > tSelf(b) ? i : b; }, 0);
  var T_SHARE = Math.round(100 * T_SP[T_SLOW][3] / T_SP[0][3]);
  if (T_SLOW !== 5 || tSelf(5) !== 960 || T_SHARE !== 77 || tSelf(4) !== 60 ||
    T_SP.some(function (s) { return s[1] >= 0 && s[2] + s[3] > T_SP[s[1]][2] + T_SP[s[1]][3]; })) throw new Error('obv-traces: data');
  var T_X = 210, T_K = 550 / 1240;
  var tS = ids('obv-t-s', T_SP.length), tN = ids('obv-t-n', T_SP.length);
  var tPaint = painter(tS.concat(tN, ['obv-t-ax', 'obv-t-tp', 'obv-t-n', 'obv-t-moral']));
  var T_REVEAL = [[0], [1, 2], [3], [4, 5], [6]];
  var tView = function (a, k) {
    var on = ['obv-t-ax'];
    T_REVEAL.forEach(function (g, r) { if (k >= r) g.forEach(function (i) { on.push('obv-t-s' + i, 'obv-t-n' + i); }); });
    if (k === 5) on.push('obv-t-tp');
    if (k >= 6 && k <= 7) on.push('obv-t-n');
    if (k >= 8) on.push('obv-t-moral');
    tPaint(a, on);
    T_SP.forEach(function (s, i) {
      var t = s[5];
      if (k >= 6 && i === T_SLOW) t = 'red';
      if (k === 7 && i === 4) t = 'amber';
      tone(a, ['obv-t-s' + i, 'obv-t-n' + i], t);
      a.rm('obv-t-s' + i, 'glow');
      if ((k >= 6 && i === T_SLOW) || (k === 7 && i === 4)) a.add('obv-t-s' + i, 'glow');
    });
    if (k === 5 && !a.instant) { a.send('obv-t-s0', 'obv-t-s4', 'traceparent'); }
    if (k === 6) note(a, 'obv-t-n', 'red', '<b>gateway.post</b>：1,240 ms のリクエストのうち 960 ms = <b>' + T_SHARE + '%</b>。遅いのは外部の決済ゲートウェイへの呼び出しです。');
    if (k === 7) note(a, 'obv-t-n', 'amber', '<b>セルフタイム</b> = スパンの所要時間から子スパンの時間を引いたもの。payment.charge は 1,020 ms かかりますが、自分の処理は <b>' + tSelf(4) + ' ms</b>だけで、残りは待ち時間です。');
  };
  S.push({
    level: 'core', id: 'obv-traces', title: 'トレースとスパン', pillar: 'トレース', file: 'trace.py',
    tag: '<b>トレース</b>は 1 つのリクエストをすべてのサービスにわたって追います。<b>スパン</b>は、何がどの順で動き、時間がどこで使われたかを示します。',
    code: [
      '# GET /checkout · one trace · times in ms',
      'SPANS = [  # name, parent, start, duration',
      '  ("checkout", None, 0, 1240),',
      '  ("auth.verify", "checkout", 10, 40),',
      '  ("cart.load", "checkout", 60, 90),',
      '  ("db.select_cart", "cart.load", 70, 70),',
      '  ("payment.charge", "checkout", 160, 1020),',
      '  ("gateway.post", "payment.charge", 180, 960),',
      '  ("email.queue", "checkout", 1190, 30)]',
      'def self_time(s):  # own work = duration minus children',
      '    kids = sum(c[3] for c in SPANS if c[1] == s[0])',
      '    return s[3] - kids',
      'slow = max(SPANS, key=self_time)',
      'print(slow[0], self_time(slow))  # gateway.post 960',
      'print(round(100 * slow[3] / SPANS[0][3]))  # 77 (%)',
      'print(self_time(SPANS[4]))  # 60: payment mostly waits',
      '# header: traceparent: 00-<trace id>-<span id>-01'
    ].join('\n'),
    html:
      I('obv-t-ax', T_X, 40, [0, 400, 800, 1200].map(function (v) {
        return '<span class="obv-tick" style="left:' + Math.round(v * T_K) + 'px">' + comma(v) + ' ms</span>';
      }).join(''), { w: 560, h: 20, cls: 'obv-axis hidden' }) +
      T_SP.map(function (s, i) {
        return I('obv-t-n' + i, 20 + s[4] * 14, 74 + i * 38, '<b>' + s[0] + '</b> <span class="obv-dur">' + comma(s[3]) + ' ms</span>', { cls: 'obv-sname hidden' }) +
          I('obv-t-s' + i, T_X + Math.round(s[2] * T_K), 70 + i * 38, '', { w: Math.max(6, Math.round(s[3] * T_K)), h: 24, cls: 'obv-span hidden' });
      }).join('') +
      I('obv-t-tp', 20, 340, 'traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01', { cls: 'chip blue hidden' }) +
      noteBox('obv-t-n', 20, 340, 760) +
      moral('obv-t-moral', 'リクエストを追い、いちばん長いセルフタイムを探す'),
    steps: build([
      [[1, 2], 'お客様が「購入」をクリックします。いちばん上のスパンは、web サービスから見たリクエスト全体で <b>1,240 ms</b> です。'],
      [[3, 4], '処理の単位ごとに、開始時刻、所要時間、親を持つ<b>スパン</b>ができます。まず auth と cart が動きます。'],
      [[5], 'スパンは入れ子になります。データベースのクエリは cart.load の<b>子</b>で、その下に描かれます。'],
      [[6, 7], '次に payment サービスが動き、<b>外部ゲートウェイ</b>を呼び出します。'],
      [[8], '最後にメールがキューに入ります。これでウォーターフォールがリクエスト全体を示しました。'],
      [[16], '別々のサービスのスパンが、どうやって 1 つのトレースにまとまるのでしょう？ 各呼び出しがヘッダーでトレース ID を運びます。W3C の <b>traceparent</b> です。'],
      [[9, 10, 11, 12, 13, 14], 'では遅い部分を探します。1 つのスパンがリクエストのほとんどを占めています。ゲートウェイの呼び出しです。', 4000],
      [[15], '<b>セルフタイム</b>も確かめましょう。長い親スパンは、遅い子を待っているだけかもしれません。', 4000],
      [[12, 13], 'ウォーターフォールは「チェックアウトが遅い」を「ゲートウェイの呼び出しが遅い」に変えます。']
    ], tView)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'obv-why': {
      facts: [['モニタリング', 'あらかじめ決めたしきい値で、既知のシグナル（CPU、エラー、稼働率）を見張ること'],
        ['オブザーバビリティ', 'システムが出すデータから、誰も想定していなかった質問も含め、どんな状態でも説明できる度合い'],
        ['テレメトリー', 'システムが自分について送るデータ：ログ、メトリクス、トレース（そして最近はプロファイルも）'],
        ['高カーディナリティのフィールド', '値が多いフィールド（ユーザー ID、アプリのバージョン、注文 ID）。データを細かく切り分けられる']],
      pitfalls: ['「ダッシュボードがすべて緑」をユーザーが満足している証拠とみなすこと。ホストのメトリクスは、ユーザーが感じる問題の多くを見逃します。',
        '平均だけを集め、苦しんでいる少数のユーザーを隠してしまうこと。',
        '障害の後になってフィールドを足すこと。その時には必要だったデータはもう残っていません。'],
      uses: ['リリース後に、特定のアプリバージョン、地域、顧客ティアだけが遅いと突き止める。',
        '障害中に「自社の問題か、プロバイダーの問題か」に、数時間ではなく数分で答える。'],
      interview: [{ q: 'モニタリングとオブザーバビリティの違いは何ですか？', a: 'モニタリングは、あらかじめ用意したダッシュボードとアラートで既知の故障サインを確かめます。オブザーバビリティは、テレメトリー（構造化イベント、トレース、多くのフィールド）が十分に豊かで、新しいコードを出さずに想定外の質問を調べられることです。両方が必要です。' }]
    },
    'obv-logs': {
      facts: [['構造化ログ', '名前付きフィールドを持つログ行。ふつうは 1 行に 1 つの JSON オブジェクト'],
        ['ログレベル', 'DEBUG、INFO、WARN、ERROR（TRACE や FATAL を加えることも）。イベントの重要度を示す'],
        ['相関 ID', 'すべての行に書くリクエスト ID やトレース ID。1 つのリクエストを追える'],
        ['保持期間', 'ログを残す期間。大量のログを長く保持すると大きなコストになる']],
      pitfalls: ['個人データ（氏名、メール、カード番号、トークン）をログに残すこと。発生元でマスクするか削除しましょう。',
        '失敗でないものに ERROR を使い、本当のエラーがノイズに埋もれること。',
        '本番で DEBUG を有効のままにすること。大量のデータとコストのわりに価値は小さい。',
        'サービスごとにフィールド名が違うこと（userId、user_id、uid）。スキーマを 1 つに決めましょう。'],
      uses: ['障害中に、ルート、顧客、バージョン別に失敗を数える。',
        '監査証跡：誰がいつ何をしたかを、決まったフィールドで残す。'],
      interview: [{ q: 'なぜプレーンテキストより構造化ログがよいのですか？', a: '名前付きフィールドは、壊れやすい正規表現なしで確実に索引、絞り込み、集計できます（level = ERROR、route = /pay）。トレース ID などの文脈を足したり、機密データを一貫してマスクしたりするのも簡単になります。' }]
    },
    'obv-metrics': {
      facts: [['カウンター', '増えるだけ（再起動でリセット）。レートとしてグラフにする'],
        ['ゲージ', '上下する。現在値、最小値、最大値を読む'],
        ['ヒストグラム', '観測値をバケットに数える。パーセンタイルの推定に使い、サーバー間で合算できる'],
        ['時系列', '1 つのメトリクス名と 1 組のラベル値を、時間に沿ってサンプリングしたもの']],
      pitfalls: ['レートではなく、上がり続けるだけの生のカウンターをグラフにすること。',
        '数える必要があるものにゲージを使うこと（サンプルの間に起きたことを見逃します）。',
        'レイテンシ目標から遠いバケット境界を選び、p95 が「5 秒未満のどこか」としか分からないこと。'],
      uses: ['サービスごとのリクエストレート、エラー率、レイテンシのパーセンタイル。',
        'キューの深さ、使用中のメモリ、コネクションプールの使用量をゲージで。'],
      interview: [{ q: 'なぜ各サーバーで計算済みのパーセンタイルより、ヒストグラムがよいのですか？', a: 'パーセンタイルはサーバー間で平均できませんが、ヒストグラムのバケット数は足し合わせられます。全サーバーのバケットを合算してから、正確な全体のパーセンタイルを計算します。' }]
    },
    'obv-traces': {
      facts: [['トレース', '1 つのリクエストのすべてのスパン。1 つのトレース ID を共有する'],
        ['スパン', '名前、開始、所要時間、親、属性を持つ、時間を計った 1 つの処理'],
        ['コンテキスト伝播', 'トレース ID とスパン ID をサービス間で渡すこと。例：W3C の traceparent ヘッダー'],
        ['セルフタイム', 'スパンの所要時間から、子スパンで使った時間を引いたもの']],
      pitfalls: ['1 つのサービス（キューや古いライブラリ）で伝播が抜け、トレースが 2 つに割れること。',
        '遅い子を待っているだけの親スパンを責めること。',
        '大きなペイロードや個人データをスパンの属性に入れること。'],
      uses: ['どの下流の呼び出しがエンドポイントを遅くしているかを見つける。',
        'ログだけでは見えない、リトライ、ファンアウト、N+1 クエリのパターンを見る。'],
      interview: [{ q: 'トレースは、サービスをまたいでスパンをどうつなぐのですか？', a: '各外部呼び出しは、W3C traceparent などのヘッダーでトレースコンテキスト（トレース ID、親スパン ID、サンプリングフラグ）を運びます。受け取ったサービスはその親の子としてスパンを作るので、バックエンドが 1 本の木に組み立てられます。' }]
    }
  });
})();
