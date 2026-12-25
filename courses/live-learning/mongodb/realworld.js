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
    var ACT = ['explain() in code review', 'Performance Advisor alerts', 'slowms 100 + alert', 'load test with prod-size data'];
    var base = P + 'ch ' + P + 'cl';
    S.push({
      level: 'pro', id: 'slow-query-incident', title: 'Incident: The Slow Order Page', pillar: 'Incident', file: 'incident.js', lang: 'javascript',
      tag: 'A release makes the order page slow. The team <b>finds the query</b>, reads <b>explain()</b>, adds the right <b>compound index</b> and checks that latency recovers.',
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
        k.I(P + 'cl', 16, 10, 'p95 latency of /orders · every 10 min · red line = SLO 500 ms', { cls: 'tmongodb-cap hidden' }) +
        k.I(P + 'ch', 16, 32, chart(P, P95, 2400, 120, SLO) + '<div class="tmongodb-rw-axis"><span>09:40</span><span>10:00 release</span><span>11:30</span></div>', { w: 360, cls: 'tmongodb-doc gray hidden' }) +
        k.I(P + 'pf', 400, 10, '<div class="tmongodb-tn">system.profile · slowest entry</div>' +
          L(K('op') + ': ' + Q('query') + ', ' + K('ns') + ': ' + Q('kumo.orders') + ',') +
          L(K('filter') + ': { ' + K('customerId') + ': ' + N(42) + ' },') + L(K('sort') + ': { ' + K('createdAt') + ': ' + N(-1) + ' },') +
          L(K('millis') + ': ' + N('2350')), { w: 384, cls: 'tmongodb-doc amber hidden' }) +
        k.I(P + 'ex', 400, 10, '<div class="tmongodb-tn">explain(\'executionStats\')</div><div id="' + P + 'ext"></div>', { w: 384, cls: 'card gray hidden' }) +
        k.I(P + 'why', 16, 214, '<b>dev: 2,000 orders · prod: 1,200,000</b><small>the same COLLSCAN was fast in dev and slow in prod</small>', { w: 360, cls: 'tmongodb-stat amber hidden' }) +
        k.I(P + 'ix', 16, 214, '<div class="tmongodb-tn">createIndex · E then S</div><div class="tmongodb-rw-prog"><i id="' + P + 'pg"></i></div>' +
          '<div class="tmongodb-m" id="' + P + 'pt">–</div>', { w: 360, cls: 'tmongodb-doc blue hidden' }) +
        k.I(P + 'res', 400, 214, '<b>' + comma(MS_BAD) + ' ms → ' + MS_GOOD + ' ms</b><small>60,000 documents read per result → 1</small>', { w: 384, cls: 'tmongodb-stat green hidden' }) +
        k.I(P + 'act', 16, 300, '<div class="tmongodb-chips">' + ACT.map(function (t, i) { return '<span class="tmongodb-chip big green">' + (i + 1) + ' · ' + t + '</span>'; }).join('') + '</div>', { w: 768, cls: 'hidden' }) +
        k.moral(P + 'moral', 'Measure, explain, index, verify, then prevent'),
      steps: [
        { line: [0], say: 'At 10:40 the alert fires: the order page’s <b>p95 latency</b> is 2,400 ms, far above the 500 ms target. The 10:00 release added an order history list.', run: function (a) {
          k.paint(a, base); bars(a, 7);
        }, wait: 3800 },
        { line: [1, 2, 3], say: 'First find the query. The <b>profiler</b> (or Atlas Query Profiler) logs operations slower than 100 ms. The slowest one is the new list.', run: function (a) {
          k.paint(a, base + ' ' + P + 'pf'); bars(a, 7);
        }, wait: 3800 },
        { line: [5, 6, 7, 8], say: '<b>explain()</b> shows a COLLSCAN: 1,200,000 documents read and sorted in memory to return 20.', run: function (a) {
          k.paint(a, base + ' ' + P + 'ex'); bars(a, BEFORE); ex(a, 'bad');
        }, wait: 3800 },
        { line: [9], say: 'Why did tests pass? The dev database had only <b>2,000</b> orders, so the same bad plan took a few ms. Size changes everything.', run: function (a) {
          k.paint(a, base + ' ' + P + 'ex ' + P + 'why'); bars(a, BEFORE); ex(a, 'bad');
        }, wait: 3800 },
        { line: [10, 11], say: 'The fix follows ESR: equality on <b>customerId</b>, then the sort on <b>createdAt: -1</b>. The index builds online; it locks the collection only briefly at the start and end.', run: function (a) {
          k.paint(a, base + ' ' + P + 'ex ' + P + 'ix'); bars(a, BEFORE); ex(a, 'bad');
          a.css(P + 'pg', 'width', '100%'); a.text(P + 'pt', '1,200,000 keys indexed · build done');
        }, wait: 4000 },
        { line: [12], say: 'Same query, new plan: <b>IXSCAN</b>, 20 keys, 20 documents, no SORT stage. 2,350 ms becomes <b>4 ms</b>.', run: function (a) {
          k.paint(a, base + ' ' + P + 'ex ' + P + 'ix ' + P + 'res'); bars(a, FIXED); ex(a, 'good');
          a.css(P + 'pg', 'width', '100%'); a.text(P + 'pt', '1,200,000 keys indexed · build done');
        }, wait: 3800 },
        { line: [13], say: 'Verify with the same metric that alerted: by 11:30 the p95 is back to <b>40 ms</b>, under the target again.', run: function (a) {
          k.paint(a, base + ' ' + P + 'ex ' + P + 'ix ' + P + 'res'); bars(a, P95.length); ex(a, 'good');
          a.css(P + 'pg', 'width', '100%'); a.text(P + 'pt', '1,200,000 keys indexed · build done');
        }, wait: 3600 },
        { line: [14], say: 'The <b>blameless postmortem</b> asks how to stop it happening again, and lists actions with owners.', run: function (a) {
          k.paint(a, base + ' ' + P + 'ex ' + P + 'res ' + P + 'act'); bars(a, P95.length); ex(a, 'good');
        }, wait: 3800 },
        { line: [0, 13], say: 'The takeaway: <b>measure</b>, <b>explain</b>, <b>index</b>, <b>verify</b>, and then make the mistake hard to repeat.', run: function (a) {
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
      a.text(P + 'day', 'day {n}'.replace('{n}', day));
      a.text(P + 'n', day ? comma(day * PER_DAY) : '0');
      a.text(P + 'sz', day ? mb(day) + ' MB' : '~2 KB');
      a.css(P + 'bar', 'width', day ? Math.min(100, 100 * day * DAY_B / LIMIT).toFixed(1) + '%' : '1%');
      tone(a, P + 'doc', !day ? 'green' : day < 7 ? 'amber' : 'red');
    };
    S.push({
      level: 'pro', id: 'unbounded-arrays', title: 'Unbounded Array Growth', pillar: 'Anti-pattern', file: 'views.js', lang: 'javascript',
      tag: 'An array that grows with every event makes a document bigger each day until pages slow down and writes fail at the <b>16 MB</b> limit. Give arrays a bound.',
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
        k.I(P + 'doc', 16, 12, '<div class="tmongodb-tn">books · Rust &amp; Rain · <span id="' + P + 'day">day 0</span></div>' +
          L('{ ' + K('_id') + ': ' + Q('b1') + ', ' + K('title') + ': ' + Q('Rust &amp; Rain') + ',') +
          L(K('views') + ': [ <span class="tmongodb-m"><span id="' + P + 'n">0</span> entries</span> ] }', 1) +
          '<div class="tmongodb-rw-size"><span id="' + P + 'sz">~2 KB</span><div class="tmongodb-mi-bar"><i id="' + P + 'bar"></i></div><small>16 MB document limit</small></div>', { w: 420, cls: 'tmongodb-doc green hidden' }) +
        k.I(P + 'hurt', 456, 12, '<div class="tmongodb-tn">what gets worse</div>' +
          '<div class="tmongodb-rw-li">every $push rewrites a bigger document</div><div class="tmongodb-rw-li">the book page loads MBs to show a title</div>' +
          '<div class="tmongodb-rw-li">cache fills with one hot document</div>', { w: 328, cls: 'tmongodb-doc amber hidden' }) +
        k.I(P + 'err', 456, 12, '<div class="tmongodb-tn">day 32 · write error</div><div class="tmongodb-rw-err">Resulting document after update is larger than 16777216</div>' +
          '<div class="tmongodb-m">views stop being recorded; the page times out</div>', { w: 328, cls: 'tmongodb-doc red hidden' }) +
        k.I(P + 'f1', 16, 176, '<div class="tmongodb-tn">fix 1 · counter + views collection</div>' +
          L('{ ' + K('_id') + ': ' + Q('b1') + ', ' + K('viewCount') + ': ' + N('279,000') + ' }') +
          L('<span class="tmongodb-m">views: one small doc per view (or a daily bucket)</span>'), { w: 420, cls: 'tmongodb-doc green hidden' }) +
        k.I(P + 'f2', 456, 176, '<div class="tmongodb-tn">fix 2 · bounded array</div>' +
          L(K('recent') + ': [ <span class="tmongodb-m">latest 50</span> ]') + L('<span class="tmongodb-m">$push + $each + $slice: -50</span>'), { w: 328, cls: 'tmongodb-doc green hidden' }) +
        k.I(P + 'mig', 16, 290, '<b>16.74 MB → ~3 KB</b><small>after copying views out with $unwind + $merge and then $unset</small>', { w: 768, cls: 'tmongodb-stat green hidden' }) +
        k.moral(P + 'moral', 'Every array needs a known upper bound'),
      steps: [
        { line: [0, 1, 2, 3], say: 'To show "people also viewed", a developer <b>$push</b>es every page view into the book document. It works fine on launch day.', run: function (a) {
          k.paint(a, P + 'doc'); grow(a, 0);
        }, wait: 3600 },
        { line: [4], say: 'Each entry is about 60 bytes and the book gets 9,000 views a day: <b>0.54 MB</b> after one day.', run: function (a) {
          k.paint(a, P + 'doc'); grow(a, DAYS[0]);
        }, wait: 3400 },
        { line: [5], say: 'By day 7 the document is <b>3.78 MB</b>. Every view rewrites it, and the book page loads megabytes to show a title.', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'hurt'); grow(a, DAYS[1]);
        }, wait: 3800 },
        { line: [5], say: 'On day 31 it is <b>16.74 MB</b>: one day short of the 16 MB (16,777,216 byte) document limit.', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'hurt'); grow(a, DAYS[2]);
        }, wait: 3600 },
        { line: [5], say: 'On day 32 the update would exceed the limit, so MongoDB <b>rejects</b> it. Views stop being saved and the page is very slow.', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'err'); grow(a, DAYS[2]); a.flash(P + 'err', 'shake');
        }, wait: 3800 },
        { line: [6, 7, 8, 9, 10], say: '<b>Fix 1</b>: keep a <b>viewCount</b> number in the book ($inc) and store views in their own collection, one small document each or a daily bucket.', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'err ' + P + 'f1'); grow(a, DAYS[2]);
        }, wait: 3800 },
        { line: [11, 12, 13, 14], say: '<b>Fix 2</b>: if the page needs recent viewers, cap the array. <b>$push</b> with <b>$each</b> and <b>$slice: -50</b> keeps only the latest 50.', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'f1 ' + P + 'f2'); grow(a, DAYS[2]);
        }, wait: 3800 },
        { line: [15], say: 'Migrate safely: copy the old array out with an aggregation ($unwind, $merge), check counts, then <b>$unset</b> views. The book shrinks to a few KB.', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'f1 ' + P + 'f2 ' + P + 'mig'); grow(a, 0);
        }, wait: 3800 },
        { line: [0], say: 'The takeaway: before you $push, ask "how big can this array get?" If the answer is "it keeps growing", it needs its <b>own collection</b> or a cap.', run: function (a) {
          k.paint(a, P + 'doc ' + P + 'f1 ' + P + 'f2 ' + P + 'mig ' + P + 'moral'); grow(a, 0);
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. Backups & restore ======================= */
  (function () {
    var INCIDENT = 14 * 60 + 5;                         /* 14:05 in minutes */
    var POINTS = [['nightly mongodump', 2 * 60, 'gray'], ['6-hourly snapshot', 12 * 60, 'blue'], ['point-in-time (oplog)', 14 * 60 + 4, 'green']];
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
      level: 'pro', id: 'backups-restore', title: 'Backups & Restore', pillar: 'Operations', file: 'restore.js', lang: 'javascript',
      tag: 'When data is lost, the question is <b>how much</b> (RPO) and <b>how fast</b> you get it back (RTO). Point-in-time restore to a separate cluster is the safe path.',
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
          return k.I(P + 'l' + i, 16, 196 + i * 34, '<b>' + hm(p[1]) + ' · ' + p[0] + '</b> → lose ' + lossTxt(LOSS[i]), { w: 560, cls: 'tmongodb-rw-loss ' + p[2] + ' hidden' });
        }).join('') +
        k.I(P + 'cnt', 16, 12, '<b id="' + P + 'cn">1,200,000 → 0</b><small>orders in production</small>', { w: 260, cls: 'tmongodb-stat red hidden' }) +
        k.I(P + 'nw', 16, 300, '<div class="tmongodb-tn">restore → a new cluster first</div>' +
          L('countDocuments() → ' + N('1,200,000')) + L('<span class="tmongodb-m">spot-check 20 known orders · then copy back</span>'), { w: 372, cls: 'tmongodb-doc green hidden' }) +
        k.I(P + 'rr', 412, 300, '<b>RPO ~1 min · RTO ~45 min</b><small>example targets for Kumo Books</small>', { w: 372, cls: 'tmongodb-stat blue hidden' }) +
        k.moral(P + 'moral', 'A backup counts only once you have restored it'),
      steps: [
        { line: [0, 1, 2], say: 'At 14:05 a cleanup script runs against production with an <b>empty filter</b>. deleteMany({}) removes all 1,200,000 orders.', run: function (a) {
          k.paint(a, base); lossOn(a, -1);
        }, wait: 3800 },
        { line: [3], say: 'First <b>stop the damage</b>: kill the script and pause writers if you can. Do not rush a restore over production while people are still writing.', run: function (a) {
          k.paint(a, base); lossOn(a, -1);
        }, wait: 3600 },
        { line: [4, 5], say: 'Restore point one: last night’s <b>mongodump</b> at 02:00. Everything after it, <b>12 h 5 min</b> of orders, would be lost.', run: function (a) {
          k.paint(a, base + ' ' + PT[0]); lossOn(a, 0);
        }, wait: 3800 },
        { line: [6], say: 'A cloud <b>snapshot</b> every 6 hours is better: the 12:00 snapshot loses <b>2 h 5 min</b>.', run: function (a) {
          k.paint(a, base + ' ' + PT.slice(0, 2).join(' ')); lossOn(a, 1);
        }, wait: 3600 },
        { line: [7], say: '<b>Point-in-time restore</b> replays the oplog after a snapshot up to a chosen second. Pick 14:04, just before the delete: about <b>1 minute</b> lost.', run: function (a) {
          k.paint(a, base + ' ' + PT.join(' ')); lossOn(a, 2);
        }, wait: 3800 },
        { line: [8, 9], say: 'Restore into a <b>new cluster</b>, not over production. Check counts and spot-check known orders before touching anything live.', run: function (a) {
          k.paint(a, base + ' ' + PT.join(' ') + ' ' + P + 'nw'); lossOn(a, 2);
        }, wait: 3800 },
        { line: [10, 11, 12, 13], say: 'Copy back only what was lost, the <b>orders</b> collection, with mongodump and mongorestore. Orders placed after 14:05 stay as they are.', run: function (a) {
          k.paint(a, base + ' ' + PT.join(' ') + ' ' + P + 'nw'); lossOn(a, 2); a.text(P + 'cn', '0 → 1,200,000');
          tone(a, P + 'cnt', 'green');
        }, wait: 3800 },
        { line: [14], say: '<b>RPO</b> is how much data you may lose; <b>RTO</b> is how long you may be down. Agree them with the business, and prove them with a restore <b>drill</b>.', run: function (a) {
          k.paint(a, base + ' ' + PT.join(' ') + ' ' + P + 'nw ' + P + 'rr'); lossOn(a, 2); a.text(P + 'cn', '0 → 1,200,000');
          tone(a, P + 'cnt', 'green');
        }, wait: 3800 },
        { line: [1, 14], say: 'The takeaway: least-privilege users make the mistake rarer, and a <b>tested restore</b> makes it survivable.', run: function (a) {
          k.paint(a, base + ' ' + PT.join(' ') + ' ' + P + 'nw ' + P + 'rr ' + P + 'moral'); lossOn(a, 2); a.text(P + 'cn', '0 → 1,200,000');
          tone(a, P + 'cnt', 'green');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 4. Atlas basics ======================= */
  (function () {
    var CARDS = [
      ['cluster', 'Cluster', 'AWS · Tokyo (ap-northeast-1) · 3-node replica set', 'blue'],
      ['net', 'Network access', 'IP access list: app servers only · or private endpoint', 'amber'],
      ['user', 'Database user', 'kumo-api · readWrite on kumo only', 'purple'],
      ['conn', 'Connection string', 'mongodb+srv://… in env var MONGODB_URI', 'green'],
      ['bk', 'Backups', 'snapshots + point-in-time restore', 'blue'],
      ['mon', 'Monitoring', 'alerts · Query Profiler · Performance Advisor', 'red']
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
      level: 'pro', id: 'atlas-basics', title: 'Atlas Basics', pillar: 'Cloud', file: 'db.js', lang: 'javascript',
      tag: '<b>MongoDB Atlas</b> runs MongoDB for you. Before the first connection: pick a region, lock <b>network access</b>, create a least-privilege <b>user</b> and keep the connection string in a <b>secret</b>.',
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
          '<span class="tmongodb-chip gray">organization · Kumo Books</span><span class="tmongodb-chip gray">project · kumo-prod</span>' +
          '<span class="tmongodb-chip blue">cluster · kumo-tokyo</span></div>', { w: 580, cls: 'hidden' }) +
        k.I(P + 'cnt', 600, 8, '<b id="' + P + 'cn">0 / 6</b><small>setup checklist</small>', { w: 184, cls: 'tmongodb-stat green hidden' }) +
        CARDS.map(function (c, i) {
          return k.I(P + c[0], 16 + (i % 3) * 260, 80 + Math.floor(i / 3) * 112, '<div class="hd">' + (i + 1) + ' · ' + c[1] + '</div><div class="tmongodb-rw-cd">' + c[2] + '</div>',
            { w: 248, h: 96, cls: 'card ' + c[3] + ' hidden' });
        }).join('') +
        k.I(P + 'nt', 16, 314, '–', { w: 768, cls: 'tmongodb-note lg blue hidden' }) +
        k.moral(P + 'moral', 'Lock it down first: network, users, secrets'),
      steps: [
        { line: [0], say: 'Atlas groups things as <b>organization › project › cluster</b>. Kumo Books keeps production in its own project, so access and alerts stay separate.', run: function (a) {
          k.paint(a, P + 'hier ' + P + 'cnt'); upto(a, 0, -1);
        }, wait: 3600 },
        { line: [1], say: 'Create the <b>cluster</b>: cloud, region and tier. A Tokyo region keeps the data in Japan, close to the users. Every cluster is a replica set.', run: function (a) {
          k.paint(a, P + 'hier ' + P + 'cnt ' + shown(1)); upto(a, 1, 0);
        }, wait: 3800 },
        { line: [2, 3], say: '<b>Network access</b> starts closed. Add only your app servers’ addresses, or use private networking. 0.0.0.0/0 opens it to the whole internet.', run: function (a) {
          k.paint(a, P + 'hier ' + P + 'cnt ' + shown(2)); upto(a, 2, 1);
        }, wait: 3800 },
        { line: [4, 5], say: 'Create a <b>database user</b> per app with the smallest role: readWrite on kumo only. Admin rights stay with a few people.', run: function (a) {
          k.paint(a, P + 'hier ' + P + 'cnt ' + shown(3)); upto(a, 3, 2);
        }, wait: 3800 },
        { line: [6, 7, 8, 9, 10], say: 'The app connects with a <b>mongodb+srv://</b> string. It holds a password, so it lives in an environment variable or secret store, never in git.', run: function (a) {
          k.paint(a, P + 'hier ' + P + 'cnt ' + shown(4) + ' ' + P + 'nt'); upto(a, 4, 3);
          a.text(P + 'nt', '<b>MONGODB_URI</b>=mongodb+srv://kumo-api:<i>••••</i>@kumo-tokyo.example.mongodb.net/kumo');
        }, wait: 3800 },
        { line: [11], say: 'Turn on <b>backups</b>: scheduled snapshots, and continuous backup for point-in-time restore where the tier offers it. Then test a restore.', run: function (a) {
          k.paint(a, P + 'hier ' + P + 'cnt ' + shown(5)); upto(a, 5, 4);
        }, wait: 3600 },
        { line: [12, 13], say: '<b>Monitoring</b>: set alerts (CPU, connections, replication lag), and check the Query Profiler and <b>Performance Advisor</b>, which suggests indexes from slow queries.', run: function (a) {
          k.paint(a, P + 'hier ' + P + 'cnt ' + shown(6)); upto(a, 6, 5);
        }, wait: 3800 },
        { line: [0, 6], say: 'Same database, less to run: Atlas handles patches, failover and hardware. You still own the <b>schema</b>, <b>indexes</b>, access and costs.', run: function (a) {
          k.paint(a, P + 'hier ' + P + 'cnt ' + shown(6) + ' ' + P + 'nt'); upto(a, 6, -1);
          a.text(P + 'nt', 'Atlas runs: <b>servers, patches, failover, backups</b> · You run: <b>data model, indexes, users, alerts, cost</b>');
        }, wait: 3800 },
        { line: [2, 3, 4, 5], say: 'The takeaway: lock down <b>network</b>, <b>users</b> and <b>secrets</b> before the first connection, then add backups and alerts.', run: function (a) {
          k.paint(a, P + 'hier ' + P + 'cnt ' + shown(6) + ' ' + P + 'nt ' + P + 'moral'); upto(a, 6, -1);
          a.text(P + 'nt', 'Atlas runs: <b>servers, patches, failover, backups</b> · You run: <b>data model, indexes, users, alerts, cost</b>');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'slow-query-incident': {
      facts: [['p95 latency', '95% of requests are faster than this; a common alert metric'], ['Profiler', 'db.setProfilingLevel(1, { slowms }) logs slow operations to system.profile'],
        ['planSummary', 'COLLSCAN or IXSCAN { … } in logs and the profiler'], ['Index builds', 'Online since MongoDB 4.2; brief exclusive locks at start and end']],
      pitfalls: ['Adding indexes on a guess without explain() before and after.', 'Testing with tiny data, so slow plans look fast.', 'Fixing the symptom (more hardware) while the COLLSCAN stays.'],
      uses: ['On-call runbooks for slow-query alerts.', 'Code review checklists with explain() output for new queries.', 'Atlas Performance Advisor reviews every sprint.'],
      interview: [{ q: 'Walk me through debugging a sudden latency spike in a MongoDB-backed API.', a: 'Confirm the metric and when it started, link it to a release or traffic change, find the slow operations in the profiler or logs, run explain on them, fix the plan (usually an index in ESR order), verify on the same metric, then write a blameless postmortem with preventive actions.' }]
    },
    'unbounded-arrays': {
      facts: [['16 MB', 'Maximum BSON document size'], ['$slice with $push', 'Keeps an array at a fixed length'], ['Multikey index', 'An index on an array field has one entry per element'],
        ['$unset', 'Removes a field, e.g. after a migration']],
      pitfalls: ['Pushing logs, events, followers or comments into a parent document.', 'Indexing a huge array: the index grows with every element.', 'Migrating without checking counts before removing the old field.'],
      uses: ['"Recently viewed" lists capped with $slice.', 'View and like counters kept with $inc.', 'Event collections with TTL indexes to expire old entries.'],
      interview: [{ q: 'What is wrong with storing every comment of a post in an array inside the post?', a: 'The array is unbounded: the document grows, every update rewrites more data, reads load comments you do not show, and popular posts can hit the 16 MB limit. Store comments in their own collection with postId, and keep a count or the latest few in the post.' }]
    },
    'backups-restore': {
      facts: [['RPO', 'Recovery point objective: how much data you may lose'], ['RTO', 'Recovery time objective: how long you may be down'],
        ['mongodump / mongorestore', 'Logical export and import; fine for small data or single collections'], ['Point-in-time restore', 'A snapshot plus the oplog, replayed to a chosen moment']],
      pitfalls: ['Never testing a restore until the day you need one.', 'Restoring over production and losing the writes made after the incident.', 'Giving scripts and people more rights than they need.'],
      uses: ['Quarterly restore drills with timed RTO.', 'Restoring a single collection after a bad migration.', 'Cloning production into a masked test environment.'],
      interview: [{ q: 'Someone deleted a collection in production. What do you do?', a: 'Stop further damage, find the exact time from logs or the oplog, restore a point-in-time copy just before it to a separate cluster, verify it, then copy back only the lost data without overwriting newer writes. Afterwards, review access rights and run a postmortem.' }]
    },
    'atlas-basics': {
      facts: [['Organization › project › cluster', 'How Atlas groups billing, access and databases'], ['IP access list', 'Only listed addresses can connect; private endpoints avoid the internet'],
        ['Database users', 'Separate from Atlas UI users; give each app its own least-privilege role'], ['mongodb+srv://', 'Connection string format that finds the replica set members via DNS']],
      pitfalls: ['Opening network access to 0.0.0.0/0 "for now".', 'One shared admin user for every app and person.', 'Committing the connection string with its password to git.'],
      uses: ['Hosting the database for a web or mobile app without running servers.', 'A Tokyo region for a Japan-facing service.', 'Free-tier clusters for learning and prototypes.'],
      interview: [{ q: 'What would you set up first on a new Atlas project for production?', a: 'Network access limited to the app (or a private endpoint), a least-privilege database user per app, the connection string in a secret store, backups with point-in-time restore, and alerts for CPU, connections and replication lag. Then check the Performance Advisor regularly.' }]
    }
  });
})();
