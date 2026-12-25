/* MongoDB track: Real-world lessons (level 'pro'): a slow-query incident, unbounded array growth,
 * backups & restore, Atlas basics. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (kit.paint shows exactly the listed items).
 * Every class and id starts with tmongodb- (shared pieces in core.css, level pieces in realworld.css).
 * Numbers on stage come from the fixed data in each lesson; a check throws if they drift.
 * People, companies, timings and figures are fictional examples (Kumo Books is an invented bookshop). */
(function () {
  'use strict';
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* kit: registers the stage items of one lesson, so paint() shows exactly the listed ones */
  var kit = function () {
    var items = [], wires = [];
    return {
      I: function (id, x, y, html, o) { items.push(id); return LL.item(id, x, y, html, o); },
      W: function (id, d, o) { wires.push(id); return LL.wire(id, d, o); },
      moral: function (id, text, y) { items.push(id); return LL.item(id, 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
      paint: function (a, shown) {
        var on = [].concat(shown || []).join(' ').split(/\s+/).filter(Boolean);
        var pick = function (list, inside) { return list.filter(function (id) { return (on.indexOf(id) >= 0) === inside; }); };
        if (pick(items, false).length) a.hide(pick(items, false));
        if (pick(items, true).length) a.show(pick(items, true));
        if (pick(wires, false).length) a.rm(pick(wires, false), 'drawn');
        if (pick(wires, true).length) a.add(pick(wires, true), 'drawn');
      }
    };
  };
  /* JSON-like line helpers for document cards */
  var K = function (s) { return '<i class="tmongodb-k">' + s + '</i>'; };
  var Q = function (s) { return '<b class="tmongodb-s">\'' + s + '\'</b>'; };
  var N = function (n) { return '<b class="tmongodb-n">' + n + '</b>'; };
  var L = function (html, ind, id) {
    return '<div class="tmongodb-l' + (ind ? ' tmongodb-i' + ind : '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + html + '</div>';
  };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var i = 0; i < n; i++) r.push(i); return r; };
  var ids = function (p, n) { return range(n).map(function (i) { return p + i; }); };
  var tbl = function (head, rows, keyCol) {
    return '<table class="tmongodb-t"><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) {
        return '<tr>' + r.map(function (c, i) { return '<td' + (i === keyCol ? ' class="tmongodb-key"' : '') + '>' + c + '</td>'; }).join('') + '</tr>';
      }).join('') + '</table>';
  };

  var S = [];
  /* bar chart: values → bars (px heights) with a threshold line; ids P+'b'+i */
  var chart = function (P, vals, max, h, thr) {
    return '<div class="tmongodb-rw-chart" style="height:' + h + 'px">' + vals.map(function (v, i) {
      return '<i id="' + P + 'b' + i + '" style="height:' + Math.max(3, Math.round(h * v / max)) + 'px"></i>';
    }).join('') + (thr ? '<b class="tmongodb-rw-thr" style="bottom:' + Math.round(h * thr / max) + 'px"></b>' : '') + '</div>';
  };

  /* ======================= 1. Slow query incident ======================= */
  (function () {
    var P95 = [180, 170, 190, 210, 900, 1800, 2400, 2400, 2350, 300, 60, 40];   /* ms, every 10 minutes from 09:40 */
    var SLO = 500, BEFORE = 8, FIXED = 9;
    var DOCS = 1200000, RET = 20, MS_BAD = 2350, MS_GOOD = 4;
    var bad = P95.filter(function (v) { return v > SLO; }).length;
    if (Math.max.apply(null, P95) !== 2400 || bad !== 5 || DOCS / RET !== 60000 || P95[P95.length - 1] !== 40) throw new Error('mongodb slow-query-incident: data drifted');
    var k = kit(), P = 'tmongodb-sq-';
    var BARS = ids(P + 'b', P95.length);
    var bars = function (a, upto) {
      a.rm(BARS, 'on red green');
      P95.forEach(function (v, i) { if (i < upto) a.add(P + 'b' + i, 'on ' + (v > SLO ? 'red' : 'green')); });
    };
    var EX = {
      bad: [['planSummary', 'COLLSCAN'], ['docsExamined', comma(DOCS)], ['nReturned', String(RET)], ['hasSortStage', 'true'], ['millis', comma(MS_BAD)]],
      good: [['planSummary', 'IXSCAN customerId_1_createdAt_-1'], ['keysExamined', String(RET)], ['docsExamined', String(RET)], ['hasSortStage', 'false'], ['millis', String(MS_GOOD)]]
    };
    var ex = function (a, key) {
      a.text(P + 'ext', EX[key].map(function (r) { return '<div class="field"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>'; }).join(''));
      tone(a, P + 'ex', key === 'bad' ? 'red' : 'green');
    };
    var ACT = ['コードレビューで explain()', 'Performance Advisor のアラート', 'slowms 100 とアラート', '本番規模のデータで負荷テスト'];
    var base = P + 'ch ' + P + 'cl';
    S.push({
      level: 'pro', id: 'slow-query-incident', title: '障害対応: 遅い注文ページ', pillar: '障害対応', file: 'incident.js', lang: 'javascript',
      tag: 'リリースで注文ページが遅くなりました。チームは<b>クエリを見つけ</b>、<b>explain()</b> を読み、適切な<b>複合インデックス</b>を追加し、レイテンシーが戻ったことを確かめます。',
      code: [
        '// 10:40 alert: /orders p95 2,400 ms',
        'db.setProfilingLevel(1, { slowms: 100 })',
        'db.system.profile.find()',
        '  .sort({ millis: -1 }).limit(1)',
        '// the new "order history" query:',
        'db.orders.find({ customerId: 42 })',
        '  .sort({ createdAt: -1 }).limit(20)',
        '  .explain(\'executionStats\')',
        '// COLLSCAN · 1,200,000 docs → 20',
        '// dev data had 2,000 orders: fast',
        'db.orders.createIndex(',
        '  { customerId: 1, createdAt: -1 })',
        '// IXSCAN · 20 keys · 20 docs · 4 ms',
        '// 11:30 p95 back to 40 ms',
        '// postmortem: blameless, 4 actions'
      ].join('\n'),
      html:
        k.I(P + 'cl', 16, 10, '/orders の p95 レイテンシー · 10分ごと · 赤線 = SLO 500 ms', { cls: 'tmongodb-cap hidden' }) +
        k.I(P + 'ch', 16, 32, chart(P, P95, 2400, 120, SLO) + '<div class="tmongodb-rw-axis"><span>09:40</span><span>10:00 リリース</span><span>11:30</span></div>', { w: 360, cls: 'tmongodb-doc gray hidden' }) +
        k.I(P + 'pf', 400, 10, '<div class="tmongodb-tn">system.profile · いちばん遅い記録</div>' +
          L(K('op') + ': ' + Q('query') + ', ' + K('ns') + ': ' + Q('kumo.orders') + ',') +
          L(K('filter') + ': { ' + K('customerId') + ': ' + N(42) + ' },') + L(K('sort') + ': { ' + K('createdAt') + ': ' + N(-1) + ' },') +
          L(K('millis') + ': ' + N('2350')), { w: 384, cls: 'tmongodb-doc amber hidden' }) +
        k.I(P + 'ex', 400, 10, '<div class="tmongodb-tn">explain(\'executionStats\')</div><div id="' + P + 'ext"></div>', { w: 384, cls: 'card gray hidden' }) +
        k.I(P + 'why', 16, 214, '<b>開発: 2,000件 · 本番: 1,200,000件</b><small>同じ COLLSCAN が開発では速く、本番では遅かった</small>', { w: 360, cls: 'tmongodb-stat amber hidden' }) +
        k.I(P + 'ix', 16, 214, '<div class="tmongodb-tn">createIndex · E の次に S</div><div class="tmongodb-rw-prog"><i id="' + P + 'pg"></i></div>' +
          '<div class="tmongodb-m" id="' + P + 'pt">–</div>', { w: 360, cls: 'tmongodb-doc blue hidden' }) +
        k.I(P + 'res', 400, 214, '<b>' + comma(MS_BAD) + ' ms → ' + MS_GOOD + ' ms</b><small>結果1件あたりの読み取り 60,000件 → 1件</small>', { w: 384, cls: 'tmongodb-stat green hidden' }) +
        k.I(P + 'act', 16, 300, '<div class="tmongodb-chips">' + ACT.map(function (t, i) { return '<span class="tmongodb-chip big green">' + (i + 1) + ' · ' + t + '</span>'; }).join('') + '</div>', { w: 768, cls: 'hidden' }) +
        k.moral(P + 'moral', '測り、explain し、インデックスを作り、確かめ、防ぐ'),
      steps: [
        { line: [0], say: '10:40にアラートが鳴ります。注文ページの <b>p95 レイテンシー</b>が2,400 ms で、目標の500 ms をはるかに超えています。10:00のリリースで注文履歴の一覧が加わっていました。', run: function (a) {
          k.paint(a, base); bars(a, 7);
        }, wait: 3800 },
        { line: [1, 2, 3], say: 'まずクエリを見つけます。<b>プロファイラー</b>(または Atlas の Query Profiler)は100 ms より遅い操作を記録します。いちばん遅いのは新しい一覧でした。', run: function (a) {
          k.paint(a, base + ' ' + P + 'pf'); bars(a, 7);
        }, wait: 3800 },
        { line: [5, 6, 7, 8], say: '<b>explain()</b> は COLLSCAN を示します。20件を返すために1,200,000件を読み、メモリ上で並べ替えています。', run: function (a) {
          k.paint(a, base + ' ' + P + 'ex'); bars(a, BEFORE); ex(a, 'bad');
        }, wait: 3800 },
        { line: [9], say: 'なぜテストは通ったのでしょう? 開発用データベースには注文が <b>2,000</b> 件しかなく、同じ悪いプランでも数 ms でした。サイズがすべてを変えます。', run: function (a) {
          k.paint(a, base + ' ' + P + 'ex ' + P + 'why'); bars(a, BEFORE); ex(a, 'bad');
        }, wait: 3800 },
        { line: [10, 11], say: '修正は ESR に従います。<b>customerId</b> の等価、次に <b>createdAt: -1</b> の並べ替え。インデックスはオンラインで作られ、コレクションをロックするのは最初と最後の短い間だけです。', run: function (a) {
          k.paint(a, base + ' ' + P + 'ex ' + P + 'ix'); bars(a, BEFORE); ex(a, 'bad');
          a.css(P + 'pg', 'width', '100%'); a.text(P + 'pt', '1,200,000個のキーを登録 · 作成完了');
        }, wait: 4000 },
        { line: [12], say: '同じクエリに新しいプラン: <b>IXSCAN</b>、キー20個、ドキュメント20件、SORT ステージなし。2,350 ms が <b>4 ms</b> になります。', run: function (a) {
          k.paint(a, base + ' ' + P + 'ex ' + P + 'ix ' + P + 'res'); bars(a, FIXED); ex(a, 'good');
          a.css(P + 'pg', 'width', '100%'); a.text(P + 'pt', '1,200,000個のキーを登録 · 作成完了');
        }, wait: 3800 },
        { line: [13], say: 'アラートを出したのと同じ指標で確かめます。11:30には p95 が <b>40 ms</b> に戻り、目標を再び下回りました。', run: function (a) {
          k.paint(a, base + ' ' + P + 'ex ' + P + 'ix ' + P + 'res'); bars(a, P95.length); ex(a, 'good');
          a.css(P + 'pg', 'width', '100%'); a.text(P + 'pt', '1,200,000個のキーを登録 · 作成完了');
        }, wait: 3600 },
        { line: [14], say: '<b>非難しないポストモーテム</b>では、二度と起こさないにはどうするかを問い、担当者付きのアクションを並べます。', run: function (a) {
          k.paint(a, base + ' ' + P + 'ex ' + P + 'res ' + P + 'act'); bars(a, P95.length); ex(a, 'good');
        }, wait: 3800 },
        { line: [0, 13], say: 'まとめ: <b>測る</b>、<b>explain する</b>、<b>インデックスを作る</b>、<b>確かめる</b>。そして同じ失敗を起こしにくくします。', run: function (a) {
          k.paint(a, base + ' ' + P + 'ex ' + P + 'res ' + P + 'act ' + P + 'moral'); bars(a, P95.length); ex(a, 'good');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 2. Unbounded array growth ======================= */
  (function () {
    var ENTRY = 60, PER_DAY = 9000, LIMIT = 16 * 1024 * 1024;
    var DAY_B = ENTRY * PER_DAY;
    var FAIL_DAY = Math.ceil(LIMIT / DAY_B);
    var mb = function (d) { return (d * DAY_B / 1e6).toFixed(2); };
    var DAYS = [1, 7, 31];
    if (DAY_B !== 540000 || FAIL_DAY !== 32 || mb(7) !== '3.78' || mb(31) !== '16.74') throw new Error('mongodb unbounded-arrays: data drifted');
    var k = kit(), P = 'tmongodb-ua-';
    var grow = function (a, day) {
      a.text(P + 'day', '{n}日目'.replace('{n}', day));
      a.text(P + 'n', day ? comma(day * PER_DAY) : '0');
      a.text(P + 'sz', day ? mb(day) + ' MB' : '~2 KB');
      a.css(P + 'bar', 'width', day ? Math.min(100, 100 * day * DAY_B / LIMIT).toFixed(1) + '%' : '1%');
      tone(a, P + 'doc', !day ? 'green' : day < 7 ? 'amber' : 'red');
    };
    S.push({
      level: 'pro', id: 'unbounded-arrays', title: '際限なく伸びる配列', pillar: 'アンチパターン', file: 'views.js', lang: 'javascript',
      tag: 'イベントのたびに伸びる配列は、ドキュメントを毎日大きくし、やがてページが遅くなり、<b>16 MB</b> の上限で書き込みが失敗します。配列には上限を。',
      code: [
        '// every page view pushed into the book',
        'db.books.updateOne({ _id: \'b1\' },',
        '  { $push: { views:',
        '    { at: new Date(), user: \'c7\' } } })',
        '// ~60 bytes × 9,000 views a day',
        '// day 7: 3.78 MB · day 32: > 16 MB',
        '// fix 1: a counter + its own collection',
        'db.books.updateOne({ _id: \'b1\' },',
        '  { $inc: { viewCount: 1 } })',
        'db.views.insertOne(',
        '  { bookId: \'b1\', at: new Date() })',
        '// fix 2: keep only the latest 50',
        'db.books.updateOne({ _id: \'b1\' },',
        '  { $push: { recent: { $each: [v],',
        '      $slice: -50 } } })',
        '// migrate: copy out, then $unset views'
      ].join('\n'),
      html:
        k.I(P + 'doc', 16, 12, '<div class="tmongodb-tn">books · Rust &amp; Rain · <span id="' + P + 'day">0日目</span></div>' +
          L('{ ' + K('_id') + ': ' + Q('b1') + ', ' + K('title') + ': ' + Q('Rust &amp; Rain') + ',') +
          L(K('views') + ': [ <span class="tmongodb-m"><span id="' + P + 'n">0</span> 件</span> ] }', 1) +
          '<div class="tmongodb-rw-size"><span id="' + P + 'sz">~2 KB</span><div class="tmongodb-mi-bar"><i id="' + P + 'bar"></i></div><small>ドキュメント上限 16 MB</small></div>', { w: 420, cls: 'tmongodb-doc green hidden' }) +
        k.I(P + 'hurt', 456, 12, '<div class="tmongodb-tn">what gets worse</div>' +
          '<div class="tmongodb-rw-li">$push のたびに大きなドキュメントを書き直す</div><div class="tmongodb-rw-li">書名を出すだけで本のページが数 MB を読み込む</div>' +
          '<div class="tmongodb-rw-li">1つのホットなドキュメントでキャッシュが埋まる</div>', { w: 328, cls: 'tmongodb-doc amber hidden' }) +
        k.I(P + 'err', 456, 12, '<div class="tmongodb-tn">32日目 · 書き込みエラー</div><div class="tmongodb-rw-err">Resulting document after update is larger than 16777216</div>' +
          '<div class="tmongodb-m">閲覧が記録されなくなり、ページはタイムアウト</div>', { w: 328, cls: 'tmongodb-doc red hidden' }) +
        k.I(P + 'f1', 16, 176, '<div class="tmongodb-tn">修正1 · カウンター + views コレクション</div>' +
          L('{ ' + K('_id') + ': ' + Q('b1') + ', ' + K('viewCount') + ': ' + N('279,000') + ' }') +
          L('<span class="tmongodb-m">views: 閲覧ごとに小さなドキュメント1件(または日ごとのバケット)</span>'), { w: 420, cls: 'tmongodb-doc green hidden' }) +
        k.I(P + 'f2', 456, 176, '<div class="tmongodb-tn">修正2 · 上限のある配列</div>' +
          L(K('recent') + ': [ <span class="tmongodb-m">最新50件</span> ]') + L('<span class="tmongodb-m">$push + $each + $slice: -50</span>'), { w: 328, cls: 'tmongodb-doc green hidden' }) +
        k.I(P + 'mig', 16, 290, '<b>16.74 MB → 約3 KB</b><small>$unwind + $merge で views を移し、$unset した後</small>', { w: 768, cls: 'tmongodb-stat green hidden' }) +
        k.moral(P + 'moral', '配列にはすべて、わかっている上限が必要'),
      steps: [
        { line: [0, 1, 2, 3], say: '「この本を見た人はこちらも」を出すために、開発者は閲覧のたびに本のドキュメントへ <b>$push</b> します。公開日には問題なく動きます。', run: function (a) {
          k.paint(a, P + 'doc'); grow(a, 0);
        }, wait: 3600 },
        { line: [4], say: '1件は約60バイトで、本は1日9,000回閲覧されます。1日で <b>0.54 MB</b> です。', run: function (a) {
          k.paint(a, P + 'doc'); grow(a, DAYS[0]);
        }, wait: 3400 },
        { line: [5], say: '7日目にはドキュメントは <b>3.78 MB</b>。閲覧のたびに書き直され、書名を出すだけで本のページが数メガバイトを読み込みます。', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'hurt'); grow(a, DAYS[1]);
        }, wait: 3800 },
        { line: [5], say: '31日目には <b>16.74 MB</b>。16 MB(16,777,216バイト)のドキュメント上限まであと1日です。', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'hurt'); grow(a, DAYS[2]);
        }, wait: 3600 },
        { line: [5], say: '32日目、更新が上限を超えるため、MongoDB はそれを<b>拒否</b>します。閲覧は保存されなくなり、ページはとても遅くなります。', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'err'); grow(a, DAYS[2]); a.flash(P + 'err', 'shake');
        }, wait: 3800 },
        { line: [6, 7, 8, 9, 10], say: '<b>修正1</b>: 本には <b>viewCount</b> の数値を持たせて($inc)、閲覧は別コレクションに1件ずつの小さなドキュメントか、日ごとのバケットで保存します。', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'err ' + P + 'f1'); grow(a, DAYS[2]);
        }, wait: 3800 },
        { line: [11, 12, 13, 14], say: '<b>修正2</b>: 最近の閲覧者を出す必要があるなら、配列に上限を付けます。<b>$each</b> と <b>$slice: -50</b> を付けた <b>$push</b> で最新50件だけを残します。', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'f1 ' + P + 'f2'); grow(a, DAYS[2]);
        }, wait: 3800 },
        { line: [15], say: '安全に移行します。集計($unwind、$merge)で古い配列を外へコピーし、件数を確かめてから views を <b>$unset</b> します。本は数 KB に縮みます。', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'f1 ' + P + 'f2 ' + P + 'mig'); grow(a, 0);
        }, wait: 3800 },
        { line: [0], say: 'まとめ: $push の前に「この配列はどこまで大きくなる?」と問います。答えが「増え続ける」なら、<b>別のコレクション</b>か上限が必要です。', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'f1 ' + P + 'f2 ' + P + 'mig ' + P + 'moral'); grow(a, 0);
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. Backups & restore ======================= */
  (function () {
    var INCIDENT = 14 * 60 + 5;                         /* 14:05 in minutes */
    var POINTS = [['nightly mongodump', 2 * 60, 'gray'], ['6時間ごとのスナップショット', 12 * 60, 'blue'], ['ポイントインタイム(oplog)', 14 * 60 + 4, 'green']];
    var LOSS = POINTS.map(function (p) { return INCIDENT - p[1]; });
    var ORDERS = 1200000;
    if (LOSS.join() !== '725,125,1' || ORDERS !== 1200000) throw new Error('mongodb backups-restore: data drifted');
    var k = kit(), P = 'tmongodb-br-';
    var X0 = 40, X1 = 760, T0 = 0, T1 = 16 * 60;
    var tx = function (m) { return Math.round(X0 + (X1 - X0) * (m - T0) / (T1 - T0)); };
    var hm = function (m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); };
    var lossTxt = function (m) { return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; };
    var PT = ids(P + 'p', POINTS.length), LS = ids(P + 'l', POINTS.length);
    var lossOn = function (a, i) { LS.forEach(function (id, j) { a[j <= i ? 'rm' : 'add'](id, 'hidden'); a[j === i ? 'add' : 'rm'](id, 'glow'); }); };
    var base = P + 'axis ' + P + 'inc ' + P + 'cnt';
    S.push({
      level: 'pro', id: 'backups-restore', title: 'バックアップと復元', pillar: '運用', file: 'restore.js', lang: 'javascript',
      tag: 'データを失ったとき問われるのは、<b>どれだけ</b>失うか(RPO)と、<b>どれだけ早く</b>戻せるか(RTO)です。別のクラスターへのポイントインタイム復元が安全な道です。',
      code: [
        '// 14:05 a cleanup script runs in prod:',
        'db.orders.deleteMany({})  // filter lost!',
        '// → 1,200,000 orders gone',
        '// 1) stop the script, pause writers',
        '// 2) pick a restore point:',
        '//   02:00 mongodump   → lose 12 h 5 min',
        '//   12:00 snapshot    → lose 2 h 5 min',
        '//   14:04 oplog (PITR) → lose ~1 min',
        '// 3) restore to a NEW cluster, check:',
        'db.orders.countDocuments()  // 1,200,000',
        '// 4) copy only orders back (shell):',
        '// mongodump --uri=$RESTORED \\',
        '//   --nsInclude=kumo.orders --archive |',
        '// mongorestore --uri=$PROD --archive',
        '// 5) drill this every quarter'
      ].join('\n'),
      html:
        k.I(P + 'axis', 16, 150, '<div class="tmongodb-rw-axisline"></div>' + [0, 4, 8, 12, 16].map(function (h) {
          return '<span class="tmongodb-rw-tick" style="left:' + (tx(h * 60) - 16) + 'px">' + hm(h * 60) + '</span>';
        }).join(''), { w: 768, h: 40, cls: 'hidden' }) +
        k.I(P + 'inc', tx(INCIDENT) - 40, 52, '<b>14:05</b><small>deleteMany({})</small>', { w: 96, cls: 'tmongodb-stat red hidden' }) +
        POINTS.map(function (p, i) {
          return k.I(P + 'p' + i, tx(p[1]) - 6, 136, '<i></i><span>' + hm(p[1]) + '</span>', { cls: 'tmongodb-rw-pin ' + p[2] + ' hidden' });
        }).join('') +
        POINTS.map(function (p, i) {
          return k.I(P + 'l' + i, 16, 196 + i * 34, '<b>' + hm(p[1]) + ' · ' + p[0] + '</b> → 失うデータ ' + lossTxt(LOSS[i]), { w: 560, cls: 'tmongodb-rw-loss ' + p[2] + ' hidden' });
        }).join('') +
        k.I(P + 'cnt', 16, 12, '<b id="' + P + 'cn">1,200,000 → 0</b><small>本番の注文数</small>', { w: 260, cls: 'tmongodb-stat red hidden' }) +
        k.I(P + 'nw', 16, 300, '<div class="tmongodb-tn">復元 → まず新しいクラスターへ</div>' +
          L('countDocuments() → ' + N('1,200,000')) + L('<span class="tmongodb-m">既知の注文20件を確認 · それから書き戻す</span>'), { w: 372, cls: 'tmongodb-doc green hidden' }) +
        k.I(P + 'rr', 412, 300, '<b>RPO 約1分 · RTO 約45分</b><small>Kumo Books の目標の例</small>', { w: 372, cls: 'tmongodb-stat blue hidden' }) +
        k.moral(P + 'moral', 'バックアップは、復元できて初めて意味がある'),
      steps: [
        { line: [0, 1, 2], say: '14:05、片付け用のスクリプトが<b>空のフィルター</b>で本番に対して実行されます。deleteMany({}) が1,200,000件の注文をすべて消します。', run: function (a) {
          k.paint(a, base); lossOn(a, -1);
        }, wait: 3800 },
        { line: [3], say: 'まず<b>被害を止めます</b>。スクリプトを止め、できれば書き込みを一時停止します。まだ書き込みがある本番に、あわてて上書き復元してはいけません。', run: function (a) {
          k.paint(a, base); lossOn(a, -1);
        }, wait: 3600 },
        { line: [4, 5], say: '復元ポイント1: 昨夜02:00の <b>mongodump</b>。それ以降の<b>12時間5分</b>の注文が失われます。', run: function (a) {
          k.paint(a, base + ' ' + PT[0]); lossOn(a, 0);
        }, wait: 3800 },
        { line: [6], say: '6時間ごとのクラウド<b>スナップショット</b>のほうがましです。12:00のスナップショットなら失うのは<b>2時間5分</b>です。', run: function (a) {
          k.paint(a, base + ' ' + PT.slice(0, 2).join(' ')); lossOn(a, 1);
        }, wait: 3600 },
        { line: [7], say: '<b>ポイントインタイム復元</b>は、スナップショットの後の oplog を指定した秒まで再生します。削除の直前の14:04を選べば、失うのは約<b>1分</b>です。', run: function (a) {
          k.paint(a, base + ' ' + PT.join(' ')); lossOn(a, 2);
        }, wait: 3800 },
        { line: [8, 9], say: '本番に上書きせず、<b>新しいクラスター</b>に復元します。本番に触れる前に、件数を確かめ、既知の注文を抜き取りで確認します。', run: function (a) {
          k.paint(a, base + ' ' + PT.join(' ') + ' ' + P + 'nw'); lossOn(a, 2);
        }, wait: 3800 },
        { line: [10, 11, 12, 13], say: '失った分、つまり <b>orders</b> コレクションだけを mongodump と mongorestore で書き戻します。14:05以降の注文はそのまま残ります。', run: function (a) {
          k.paint(a, base + ' ' + PT.join(' ') + ' ' + P + 'nw'); lossOn(a, 2); a.text(P + 'cn', '0 → 1,200,000');
          tone(a, P + 'cnt', 'green');
        }, wait: 3800 },
        { line: [14], say: '<b>RPO</b> は失ってよいデータの量、<b>RTO</b> は止まっていてよい時間です。ビジネス側と合意し、復元<b>訓練</b>で証明します。', run: function (a) {
          k.paint(a, base + ' ' + PT.join(' ') + ' ' + P + 'nw ' + P + 'rr'); lossOn(a, 2); a.text(P + 'cn', '0 → 1,200,000');
          tone(a, P + 'cnt', 'green');
        }, wait: 3800 },
        { line: [1, 14], say: 'まとめ: 最小権限のユーザーで失敗を起こりにくくし、<b>試した復元</b>で失敗から立ち直れるようにします。', run: function (a) {
          k.paint(a, base + ' ' + PT.join(' ') + ' ' + P + 'nw ' + P + 'rr ' + P + 'moral'); lossOn(a, 2); a.text(P + 'cn', '0 → 1,200,000');
          tone(a, P + 'cnt', 'green');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 4. Atlas basics ======================= */
  (function () {
    var CARDS = [
      ['cluster', 'クラスター', 'AWS · 東京(ap-northeast-1)· 3ノードのレプリカセット', 'blue'],
      ['net', 'ネットワークアクセス', 'IP アクセスリスト: アプリサーバーだけ · またはプライベートエンドポイント', 'amber'],
      ['user', 'データベースユーザー', 'kumo-api · kumo だけに readWrite', 'purple'],
      ['conn', '接続文字列', 'mongodb+srv://… は環境変数 MONGODB_URI に', 'green'],
      ['bk', 'バックアップ', 'スナップショット + ポイントインタイム復元', 'blue'],
      ['mon', '監視', 'アラート · Query Profiler · Performance Advisor', 'red']
    ];
    if (CARDS.length !== 6) throw new Error('mongodb atlas-basics: data drifted');
    var k = kit(), P = 'tmongodb-at-';
    var CID = CARDS.map(function (c) { return P + c[0]; });
    var upto = function (a, n, hot) {
      a.text(P + 'cn', n + ' / 6');
      CID.forEach(function (id, i) { a[i === hot ? 'add' : 'rm'](id, 'glow'); });
    };
    var shown = function (n) { return CID.slice(0, n).join(' '); };
    S.push({
      level: 'pro', id: 'atlas-basics', title: 'Atlas の基本', pillar: 'クラウド', file: 'db.js', lang: 'javascript',
      tag: '<b>MongoDB Atlas</b> は MongoDB を代わりに運用します。最初に接続する前に、リージョンを選び、<b>ネットワークアクセス</b>を絞り、最小権限の<b>ユーザー</b>を作り、接続文字列を<b>シークレット</b>に置きます。',
      code: [
        '// Atlas: organization › project › cluster',
        '// region: AWS Tokyo, 3-node replica set',
        '// Network Access: add the app server IP',
        '// (never 0.0.0.0/0 in production)',
        '// Database Access: user kumo-api,',
        '//   role readWrite@kumo',
        'const { MongoClient } = require(\'mongodb\')',
        'const client = new MongoClient(',
        '  process.env.MONGODB_URI)  // not in git',
        'await client.connect()',
        'const db = client.db(\'kumo\')',
        '// Backup: snapshots + point-in-time',
        '// Alerts: CPU, connections, replication',
        '// Performance Advisor: index ideas'
      ].join('\n'),
      html:
        k.I(P + 'hier', 16, 12, '<div class="tmongodb-chips" style="justify-content:flex-start">' +
          '<span class="tmongodb-chip gray">組織 · Kumo Books</span><span class="tmongodb-chip gray">プロジェクト · kumo-prod</span>' +
          '<span class="tmongodb-chip blue">クラスター · kumo-tokyo</span></div>', { w: 580, cls: 'hidden' }) +
        k.I(P + 'cnt', 600, 8, '<b id="' + P + 'cn">0 / 6</b><small>設定チェックリスト</small>', { w: 184, cls: 'tmongodb-stat green hidden' }) +
        CARDS.map(function (c, i) {
          return k.I(P + c[0], 16 + (i % 3) * 260, 80 + Math.floor(i / 3) * 112, '<div class="hd">' + (i + 1) + ' · ' + c[1] + '</div><div class="tmongodb-rw-cd">' + c[2] + '</div>',
            { w: 248, h: 96, cls: 'card ' + c[3] + ' hidden' });
        }).join('') +
        k.I(P + 'nt', 16, 314, '–', { w: 768, cls: 'tmongodb-note lg blue hidden' }) +
        k.moral(P + 'moral', 'まず締める: ネットワーク、ユーザー、シークレット'),
      steps: [
        { line: [0], say: 'Atlas は<b>組織 › プロジェクト › クラスター</b>でまとめます。Kumo Books は本番を専用のプロジェクトに置き、アクセスとアラートを分けています。', run: function (a) {
          k.paint(a, P + 'hier ' + P + 'cnt'); upto(a, 0, -1);
        }, wait: 3600 },
        { line: [1], say: '<b>クラスター</b>を作ります。クラウド、リージョン、ティアを選びます。東京リージョンならデータは日本にあり、ユーザーにも近くなります。どのクラスターもレプリカセットです。', run: function (a) {
          k.paint(a, P + 'hier ' + P + 'cnt ' + shown(1)); upto(a, 1, 0);
        }, wait: 3800 },
        { line: [2, 3], say: '<b>ネットワークアクセス</b>は閉じた状態で始まります。アプリサーバーのアドレスだけを加えるか、プライベートネットワークを使います。0.0.0.0/0 はインターネット全体に開きます。', run: function (a) {
          k.paint(a, P + 'hier ' + P + 'cnt ' + shown(2)); upto(a, 2, 1);
        }, wait: 3800 },
        { line: [4, 5], say: 'アプリごとに、最小のロールを持つ<b>データベースユーザー</b>を作ります。kumo だけへの readWrite です。管理者権限は少数の人に限ります。', run: function (a) {
          k.paint(a, P + 'hier ' + P + 'cnt ' + shown(3)); upto(a, 3, 2);
        }, wait: 3800 },
        { line: [6, 7, 8, 9, 10], say: 'アプリは <b>mongodb+srv://</b> の文字列で接続します。パスワードを含むので、環境変数かシークレットストアに置き、git には決して入れません。', run: function (a) {
          k.paint(a, P + 'hier ' + P + 'cnt ' + shown(4) + ' ' + P + 'nt'); upto(a, 4, 3);
          a.text(P + 'nt', '<b>MONGODB_URI</b>=mongodb+srv://kumo-api:<i>••••</i>@kumo-tokyo.example.mongodb.net/kumo');
        }, wait: 3800 },
        { line: [11], say: '<b>バックアップ</b>を有効にします。定期スナップショットと、ティアが対応していればポイントインタイム復元のための継続バックアップです。そして復元を試します。', run: function (a) {
          k.paint(a, P + 'hier ' + P + 'cnt ' + shown(5)); upto(a, 5, 4);
        }, wait: 3600 },
        { line: [12, 13], say: '<b>監視</b>: アラート(CPU、接続数、レプリケーションの遅れ)を設定し、Query Profiler と、遅いクエリからインデックスを提案する <b>Performance Advisor</b> を確認します。', run: function (a) {
          k.paint(a, P + 'hier ' + P + 'cnt ' + shown(6)); upto(a, 6, 5);
        }, wait: 3800 },
        { line: [0, 6], say: 'データベースは同じで、運用は少なくなります。パッチ、フェイルオーバー、ハードウェアは Atlas が担当します。<b>スキーマ</b>、<b>インデックス</b>、アクセス、コストは引き続きあなたの担当です。', run: function (a) {
          k.paint(a, P + 'hier ' + P + 'cnt ' + shown(6) + ' ' + P + 'nt'); upto(a, 6, -1);
          a.text(P + 'nt', 'Atlas が担当: <b>サーバー、パッチ、フェイルオーバー、バックアップ</b> · あなたが担当: <b>データモデル、インデックス、ユーザー、アラート、コスト</b>');
        }, wait: 3800 },
        { line: [2, 3, 4, 5], say: 'まとめ: 最初の接続の前に<b>ネットワーク</b>、<b>ユーザー</b>、<b>シークレット</b>を締め、それからバックアップとアラートを加えます。', run: function (a) {
          k.paint(a, P + 'hier ' + P + 'cnt ' + shown(6) + ' ' + P + 'nt ' + P + 'moral'); upto(a, 6, -1);
          a.text(P + 'nt', 'Atlas が担当: <b>サーバー、パッチ、フェイルオーバー、バックアップ</b> · あなたが担当: <b>データモデル、インデックス、ユーザー、アラート、コスト</b>');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'slow-query-incident': {
      facts: [['p95 latency', 'リクエストの95%がこれより速い。よく使うアラート指標'], ['Profiler', 'db.setProfilingLevel(1, { slowms }) logs slow operations to system.profile'],
        ['planSummary', 'ログやプロファイラーに出る COLLSCAN か IXSCAN { … }'], ['インデックスの作成', 'MongoDB 4.2 以降はオンライン。排他ロックは最初と最後の短い間だけ']],
      pitfalls: ['explain() で前後を確かめず、勘でインデックスを足す。', '小さなデータで試し、遅いプランが速く見える。', 'COLLSCAN を残したまま、症状(ハードウェア増強)だけを直す。'],
      uses: ['遅いクエリのアラート向けのオンコール手順書。', '新しいクエリの explain() 結果を含むコードレビューのチェックリスト。', 'スプリントごとの Atlas Performance Advisor の確認。'],
      interview: [{ q: 'MongoDB を使う API で、レイテンシーが急に悪化したときの調べ方を説明してください。', a: '指標と始まった時刻を確かめ、リリースやトラフィックの変化と結びつけ、プロファイラーやログで遅い操作を見つけ、explain をかけ、プランを直し(たいてい ESR の順のインデックス)、同じ指標で確かめ、予防策を含む非難しないポストモーテムを書きます。' }]
    },
    'unbounded-arrays': {
      facts: [['16 MB', 'Maximum BSON document size'], ['$push と $slice', '配列を決まった長さに保つ'], ['マルチキーインデックス', '配列フィールドのインデックスは要素ごとに1項目を持つ'],
        ['$unset', 'フィールドを削除する。例: 移行の後']],
      pitfalls: ['ログ、イベント、フォロワー、コメントを親ドキュメントに $push する。', '巨大な配列にインデックスを作る。要素ごとにインデックスが大きくなる。', '古いフィールドを消す前に件数を確かめずに移行する。'],
      uses: ['$slice で上限を付けた「最近見た本」リスト。', '$inc で保つ閲覧数やいいね数のカウンター。', 'TTL インデックスで古い記録を消すイベントコレクション。'],
      interview: [{ q: '投稿のすべてのコメントを投稿の中の配列に入れると、何が問題ですか?', a: '配列に上限がありません。ドキュメントが大きくなり、更新のたびに書き直す量が増え、読み取りでは表示しないコメントまで読み込み、人気の投稿は16 MB の上限に届くことがあります。コメントは postId を持つ別コレクションに置き、投稿には件数か最新の数件だけを持たせます。' }]
    },
    'backups-restore': {
      facts: [['RPO', '目標復旧時点: 失ってよいデータの量'], ['RTO', '目標復旧時間: 止まっていてよい時間'],
        ['mongodump / mongorestore', '論理的なエクスポートとインポート。小さなデータや単一のコレクションに向く'], ['ポイントインタイム復元', 'スナップショットと oplog を、選んだ時点まで再生する']],
      pitfalls: ['必要になる日まで復元を一度も試さない。', '本番に上書き復元し、障害の後の書き込みを失う。', 'スクリプトや人に必要以上の権限を与える。'],
      uses: ['RTO を計る四半期ごとの復元訓練。', 'まずい移行の後で1つのコレクションだけを復元する。', '本番をマスキングしたテスト環境に複製する。'],
      interview: [{ q: '誰かが本番でコレクションを削除しました。どうしますか?', a: 'これ以上の被害を止め、ログや oplog から正確な時刻を調べ、その直前のポイントインタイムのコピーを別のクラスターに復元し、確認してから、新しい書き込みを上書きせずに失ったデータだけを書き戻します。その後、アクセス権を見直し、ポストモーテムを行います。' }]
    },
    'atlas-basics': {
      facts: [['組織 › プロジェクト › クラスター', 'Atlas が請求、アクセス、データベースをまとめる単位'], ['IP アクセスリスト', '登録したアドレスだけが接続できる。プライベートエンドポイントならインターネットを通らない'],
        ['データベースユーザー', 'Atlas の画面のユーザーとは別。アプリごとに最小権限のロールを与える'], ['mongodb+srv://', 'DNS でレプリカセットのメンバーを見つける接続文字列の形式']],
      pitfalls: ['「とりあえず」ネットワークアクセスを 0.0.0.0/0 に開く。', 'すべてのアプリと人で1つの管理者ユーザーを共有する。', 'パスワード付きの接続文字列を git にコミットする。'],
      uses: ['サーバーを運用せずに、Web やモバイルアプリのデータベースを持つ。', '日本向けサービスのための東京リージョン。', '学習や試作のための無料ティアのクラスター。'],
      interview: [{ q: '本番用の新しい Atlas プロジェクトで、最初に何を設定しますか?', a: 'アプリだけに絞ったネットワークアクセス(またはプライベートエンドポイント)、アプリごとの最小権限のデータベースユーザー、シークレットストアに置いた接続文字列、ポイントインタイム復元付きのバックアップ、CPU・接続数・レプリケーションの遅れのアラートです。その後、Performance Advisor を定期的に確認します。' }]
    }
  });
})();
