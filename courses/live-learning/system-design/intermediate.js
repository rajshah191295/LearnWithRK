/* System Design track — Intermediate (builder A): choosing a database, queues & async work, load balancing & health checks.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: intermediate.css + the shared sds-a- pieces in core.css (every class and id prefixed sds-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var node = function (id, x, y, w, h, icon, title, val, tn) {
    return I(id, x, y, '<div class="sds-a-nt"><span class="sds-a-ic">' + icon + '</span><b id="' + id + 'n">' + title + '</b></div>' +
      '<div class="sds-a-nv" id="' + id + 'v">' + val + '</div>', { w: w, h: h, cls: 'sds-a-node ' + tn + ' hidden' });
  };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'sds-a-note amber hidden' }); };
  var note = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };

  var S = [];

  /* ======================= 4. Choosing a database ======================= */
  /* name, transactions, text search, writes/s, key-only, what it is */
  var DB_W = [
    ['orders', true, false, 300, false, 'pay and take stock together'],
    ['cart', false, false, 2000, true, 'get / put one shopper’s cart'],
    ['catalogue', false, false, 50, false, 'every product has other fields'],
    ['clicks', false, false, 40000, true, '40,000 events/s, read by time'],
    ['search', false, true, 100, false, 'find “red running shoes”']
  ];
  var DB_KIND = [
    ['relational', '🗄', 'tables · joins · transactions', 'blue'],
    ['search index', '🔎', 'word → matching docs, ranked', 'purple'],
    ['wide-column', '📈', 'huge write streams, key + time', 'amber'],
    ['key-value', '🔑', 'one key → one value, very fast', 'green'],
    ['document', '📄', 'JSON docs, fields can differ', 'blue']
  ];
  var DB_LIMIT = 10000;
  var dbChoose = function (w) { return w[1] ? 0 : w[2] ? 1 : w[3] > DB_LIMIT ? 2 : w[4] ? 3 : 4; };
  var DB_PICK = DB_W.map(dbChoose);
  var DB_ORDER = [0, 4, 3, 1, 2];                 /* workloads in the order the rules catch them */
  var DB_DAY1 = DB_W.filter(function (w) { return w[3] <= DB_LIMIT; }).length;
  if (DB_PICK.join() !== '0,3,4,2,1' || DB_ORDER.map(function (k) { return DB_PICK[k]; }).join() !== '0,1,2,3,4' ||
    DB_DAY1 !== 4) throw new Error('choose-db: data');
  var dbY = function (k) { return 12 + k * 62 + 27; };
  var dbWires = ids('sds-a-db-x', DB_W.length), dbFall = ids('sds-a-db-f', DB_W.length);
  /* the first m workloads of DB_ORDER are matched */
  var dbMatch = function (a, m) {
    a.show(ids('sds-a-db-w', DB_W.length)); a.show(ids('sds-a-db-d', DB_KIND.length));
    a.rm(ids('sds-a-db-w', DB_W.length).concat(ids('sds-a-db-d', DB_KIND.length)), 'glow dim');
    DB_W.forEach(function (w, k) {
      var r = DB_ORDER.indexOf(k), on = r < m, j = DB_PICK[k];
      tone(a, 'sds-a-db-w' + k, on ? DB_KIND[j][3] : 'gray');
      if (on) a.draw('sds-a-db-x' + k); else a.rm('sds-a-db-x' + k, 'drawn');
      tone(a, 'sds-a-db-x' + k, on ? DB_KIND[j][3] : '');
      if (r === m - 1) { a.add('sds-a-db-w' + k, 'glow'); a.add('sds-a-db-d' + j, 'glow'); }
    });
    DB_KIND.forEach(function (d, j) {
      var used = DB_ORDER.slice(0, m).some(function (k) { return DB_PICK[k] === j; });
      tone(a, 'sds-a-db-d' + j, used ? d[3] : 'gray');
    });
    a.rm(dbFall, 'drawn');
  };

  S.push({
    level: 'mid', id: 'choose-db', title: 'Choosing a Database', pillar: 'Data', file: 'choose_db.py',
    tag: 'There is no best database — only the best fit for an <b>access pattern</b>. Ask: do I need transactions, text search, huge write rates, or just get-by-key?',
    code: [
      '# tx, text search, writes/s, key-only',
      'WORK = {',
      '    "orders": (True, False, 300, False),',
      '    "cart": (False, False, 2_000, True),',
      '    "catalogue": (False, False, 50, False),',
      '    "clicks": (False, False, 40_000, True),',
      '    "search": (False, True, 100, False)}',
      '',
      'def choose(tx, text, writes, by_key):',
      '    if tx:                # money adds up',
      '        return "relational"',
      '    if text:              # words, ranking',
      '        return "search index"',
      '    if writes > 10_000:   # huge stream',
      '        return "wide-column"',
      '    if by_key:            # get/put one key',
      '        return "key-value"',
      '    return "document"     # fields differ',
      '',
      'for name, need in WORK.items():',
      '    print(name, "->", choose(*need))',
      '# orders relational, cart key-value,',
      '# catalogue document, clicks wide-column,',
      '# search search index',
      '# day one: one relational DB covers most'
    ].join('\n'),
    html: svg(DB_W.map(function (w, k) {
      var y1 = dbY(k), y2 = dbY(DB_PICK[k]);
      return wire('sds-a-db-x' + k, 'M320 ' + y1 + ' C390 ' + y1 + ' 390 ' + y2 + ' 456 ' + y2, { cls: 'sds-a-dbw' });
    }).join('') + DB_W.map(function (w, k) {
      var y1 = dbY(k) + 6, y2 = dbY(0) + 10;
      return wire('sds-a-db-f' + k, 'M320 ' + y1 + ' C390 ' + y1 + ' 390 ' + y2 + ' 456 ' + y2, { cls: 'dashed sds-a-dbw green' });
    }).join('')) +
      DB_W.map(function (w, k) {
        return I('sds-a-db-w' + k, 20, 12 + k * 62, '<b class="sds-a-tagn">' + w[0] + '</b><span class="sds-a-wd">' + w[5] + '</span>',
          { w: 300, h: 54, cls: 'sds-a-row gray hidden' });
      }).join('') +
      DB_KIND.map(function (d, j) { return node('sds-a-db-d' + j, 460, 12 + j * 62, 320, 54, d[1], d[0], d[2], 'gray'); }).join('') +
      I('sds-a-db-ops', 340, 316, '🛠 engines to run: <b id="sds-a-db-opsn">5</b>', { cls: 'chip amber hidden' }) +
      noteBox('sds-a-db-note', 20, 352, 760) +
      moral('sds-a-db-moral', 398, 'Pick the database by access pattern — start with one'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6], say: 'ShopCo stores five kinds of data. Each is read and written in a different way — its <b>access pattern</b>.', run: function (a) {
        dbMatch(a, 0);
      }, wait: 3000 },
      { line: [8, 9, 10], say: '<b>Orders</b> move money: payment and stock must change <b>together or not at all</b>. That is a transaction → a <b>relational</b> database.', run: function (a) {
        dbMatch(a, 1);
        note(a, 'sds-a-db-note', 'blue', 'Relational (SQL): tables, joins, constraints and ACID transactions. The safe default for anything that must add up.');
      }, wait: 3400 },
      { line: [11, 12], say: '<b>Search</b> needs words matched and ranked. A <b>search index</b> maps each word to the documents that contain it.', run: function (a) {
        dbMatch(a, 2);
        note(a, 'sds-a-db-note', 'purple', 'An inverted index answers “which products mention <i>red</i> and <i>shoes</i>?” in milliseconds, with typo-tolerance and ranking.');
      }, wait: 3200 },
      { line: [13, 14], say: '<b>Clicks</b> arrive at ' + comma(DB_W[3][3]) + ' writes/s, far above ' + comma(DB_LIMIT) + '. A <b>wide-column</b> store spreads appends over many machines.', run: function (a) {
        dbMatch(a, 3);
        note(a, 'sds-a-db-note', 'amber', 'Wide-column and time-series stores are built for huge append-only streams read by key + time range.');
      }, wait: 3200 },
      { line: [15, 16], say: 'The <b>cart</b> is always read and written by one key (the shopper). A <b>key-value</b> store does exactly that, very fast.', run: function (a) {
        dbMatch(a, 4);
        note(a, 'sds-a-db-note', 'green', 'Key-value: <code>get(key)</code> / <code>put(key, value)</code>. No joins, no queries across keys — and that is why it is fast.');
      }, wait: 3200 },
      { line: 17, say: 'The <b>catalogue</b>: a shoe has sizes, a lamp has a voltage. A <b>document</b> store keeps each product as one flexible JSON document.', run: function (a) {
        dbMatch(a, 5);
        note(a, 'sds-a-db-note', 'blue', 'Document: one record = one JSON document with its own fields. Easy to change shape, weaker at joins.');
      }, wait: 3200 },
      { line: [19, 20, 21, 22, 23], say: 'Run the rules over all five: five workloads, five different databases. Correct — but is it wise?', run: function (a) {
        dbMatch(a, 5);
        a.rm(ids('sds-a-db-w', DB_W.length).concat(ids('sds-a-db-d', DB_KIND.length)), 'glow');
        a.hide('sds-a-db-note');
        a.show('sds-a-db-ops'); a.text('sds-a-db-opsn', String(DB_KIND.length));
      }, wait: 3000 },
      { line: 24, say: 'Each engine must be run, backed up, secured and learned. On day one, one relational DB (JSON columns, a text index) covers <b>' + DB_DAY1 + ' of 5</b>.', run: function (a) {
        dbMatch(a, 5);
        a.rm(ids('sds-a-db-w', DB_W.length).concat(ids('sds-a-db-d', DB_KIND.length)), 'glow');
        DB_W.forEach(function (w, k) {
          if (w[3] <= DB_LIMIT && DB_PICK[k] !== 0) { a.rm('sds-a-db-x' + k, 'drawn'); a.draw('sds-a-db-f' + k); }
        });
        [1, 3, 4].forEach(function (j) { a.add('sds-a-db-d' + j, 'dim'); });
        a.show('sds-a-db-ops'); a.set('sds-a-db-opsn', '2');
        note(a, 'sds-a-db-note', 'amber', 'Start with one database. Split a workload out only when its numbers demand it — here only clicks at ' + comma(DB_W[3][3]) + ' writes/s.');
      }, wait: 3800 },
      { line: [8, 24], say: 'Choose by how the data is read and written — and add a new database only when one clearly cannot cope.', run: function (a) {
        a.hide('sds-a-db-note');
        a.show('sds-a-db-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Queues & async work ======================= */
  var QA_ARR = [40, 40, 40, 40, 40, 10, 10, 10, 10, 10];
  var QA_RATE = 10, QA_PX = 0.8, QA_CELL = 5;
  var qaSim = function (w) {
    var q = 0, peak = 0, s = [];
    QA_ARR.forEach(function (n) { q = Math.max(0, q + n - w * QA_RATE); peak = Math.max(peak, q); s.push(q); });
    return { s: s, peak: peak, left: q, wait: peak / (w * QA_RATE), empty: s.indexOf(0, QA_ARR.indexOf(10)) };
  };
  var QA = { 2: qaSim(2), 3: qaSim(3), 4: qaSim(4) };
  var QA_AVG = QA_ARR.reduce(function (s, n) { return s + n; }, 0) / QA_ARR.length;
  var QA_BACK = [1, 2, 3].map(function (t) { return Math.pow(2, t); });
  if (QA[2].s.join() !== '20,40,60,80,100,90,80,70,60,50' || QA[2].peak !== 100 || QA[2].left !== 50 || QA[2].wait !== 5 ||
    QA[3].peak !== 50 || QA[3].left !== 0 || QA[3].empty !== 7 || QA[3].wait.toFixed(1) !== '1.7' ||
    QA[4].peak !== 0 || QA_AVG !== 25 || QA_BACK.join() !== '2,4,8') throw new Error('queues-async: data');
  var qaCells = ids('sds-a-qa-c', 100 / QA_CELL);
  var qaWorkers = ids('sds-a-qa-k', 4);
  var QA_TN = { 2: 'red', 3: 'amber', 4: 'green' };
  var qaShowWorkers = function (a, w) {
    qaWorkers.forEach(function (id, k) { if (k < w) a.show(id); else a.hide(id); });
  };
  var qaQueue = function (a, n, tn) {
    a.text('sds-a-qa-qn', String(n));
    var full = Math.ceil(n / QA_CELL);
    qaCells.forEach(function (id, k) { tone(a, id, k < full ? tn : ''); if (k < full) a.add(id, 'sds-a-on'); else a.rm(id, 'sds-a-on'); });
  };
  var qaChart = function (a, w) {
    a.show('sds-a-qa-ch sds-a-qa-st'); a.hide('sds-a-qa-rt');
    var r = w ? QA[w] : null, tn = w ? QA_TN[w] : 'gray';
    QA_ARR.forEach(function (n, k) {
      a.css('sds-a-qa-a' + k, 'height', Math.round(n * QA_PX) + 'px');
      a.css('sds-a-qa-b' + k, 'height', r ? Math.round(r.s[k] * QA_PX) + 'px' : '0px');
      a.text('sds-a-qa-n' + k, r ? String(r.s[k]) : '–');
    });
    tone(a, 'sds-a-qa-ch', tn);
    var cap = w ? w * QA_RATE : 0;
    a.text('sds-a-qa-s0', w ? cap + '/s' : '–');
    a.text('sds-a-qa-s1', QA_AVG + '/s');
    a.text('sds-a-qa-s2', r ? String(r.peak) : '–');
    a.text('sds-a-qa-s3', r ? String(r.left) : '–');
    a.text('sds-a-qa-s4', r ? r.wait.toFixed(1) + ' s' : '–');
    tone(a, 'sds-a-qa-st', tn);
    qaShowWorkers(a, w || 2);
    qaQueue(a, r ? r.peak : 0, tn);
  };
  var qaRetry = function (a, tries) {   /* tries 0..4 shown; 4 = in dead-letter */
    a.hide('sds-a-qa-ch sds-a-qa-st'); a.show('sds-a-qa-rt');
    range(7).forEach(function (k) {
      var id = 'sds-a-qa-t' + k, try_ = Math.floor(k / 2) + 1;
      if (try_ <= tries) { a.show(id); tone(a, id, k % 2 ? 'amber' : 'red'); } else a.hide(id);
    });
    if (tries >= 4) { a.show('sds-a-qa-t8'); tone(a, 'sds-a-qa-t8', 'purple'); } else a.hide('sds-a-qa-t8');
    a.show('sds-a-qa-dl');
  };

  S.push({
    level: 'mid', id: 'queues-async', title: 'Queues & Async Work', pillar: 'Messaging', file: 'queue.py',
    tag: 'Slow work goes on a <b>queue</b>; workers take it off later. The queue soaks up bursts — but only if workers beat the <b>average</b> arrival rate. Failures need retries, and retries need <b>idempotency</b>.',
    code: [
      'from collections import deque',
      'ARRIVALS = [40] * 5 + [10] * 5  # jobs/s',
      'RATE = 10               # jobs/s per worker',
      'def simulate(workers):',
      '    q, peak = deque(), 0',
      '    for n in ARRIVALS:',
      '        q.extend(range(n))     # enqueue',
      '        for _ in range(workers * RATE):',
      '            if q: q.popleft()  # do a job',
      '        peak = max(peak, len(q))',
      '    return peak, len(q)',
      'for w in (2, 3, 4):',
      '    print(w, simulate(w))',
      '# 2 (100, 50)  3 (50, 0)  4 (0, 0)',
      'done, dead = set(), []',
      'def handle(job, tries=1):',
      '    if job.id in done:',
      '        return               # duplicate',
      '    try:',
      '        work(job)',
      '        done.add(job.id)     # remember it',
      '    except Exception:',
      '        if tries == 4:',
      '            return dead.append(job)  # DLQ',
      '        later(2 ** tries, job, tries + 1)'
    ].join('\n'),
    html: svg() +
      node('sds-a-qa-web', 20, 26, 160, 64, '🌐', 'web server', 'replies 202 now', 'blue') +
      I('sds-a-qa-q', 200, 16, '<div class="hd">queue · <b id="sds-a-qa-qn">0</b> waiting</div><div class="sds-a-cells">' +
        qaCells.map(function (id) { return '<i id="' + id + '"></i>'; }).join('') + '</div><div class="sds-a-small">1 cell = ' + QA_CELL + ' jobs</div>',
        { w: 380, cls: 'card gray hidden' }) +
      node('sds-a-qa-dl', 200, 128, 240, 50, '📥', 'dead-letter queue', '0 jobs', 'gray') +
      qaWorkers.map(function (id, k) {
        return I(id, 600, 12 + k * 44, '<span class="sds-a-ic">⚙</span><span>worker ' + (k + 1) + ' · ' + QA_RATE + '/s</span>', { w: 180, h: 38, cls: 'sds-a-tile green hidden' });
      }).join('') +
      I('sds-a-qa-ch', 20, 190, '<div class="hd">jobs per second · <span class="sds-a-lg"><i class="sds-a-la"></i>arriving <i class="sds-a-lb"></i>waiting</span></div>' +
        '<div class="sds-a-plot">' + QA_ARR.map(function (n, k) {
          return '<div class="sds-a-col"><i class="sds-a-arr" id="sds-a-qa-a' + k + '"></i><i class="sds-a-bk" id="sds-a-qa-b' + k + '"></i></div>';
        }).join('') + '</div><div class="sds-a-axis">' + QA_ARR.map(function (n, k) { return '<span>s' + (k + 1) + '</span>'; }).join('') + '</div>' +
        '<div class="sds-a-axis sds-a-axn">' + QA_ARR.map(function (n, k) { return '<b id="sds-a-qa-n' + k + '">–</b>'; }).join('') + '</div>',
        { w: 560, cls: 'card gray hidden' }) +
      I('sds-a-qa-st', 600, 190, ['capacity', 'arriving (avg)', 'peak backlog', 'left at end', 'wait at peak'].map(function (l, k) {
        return '<div class="sds-a-kv"><i>' + l + '</i><b id="sds-a-qa-s' + k + '">–</b></div>';
      }).join(''), { w: 180, cls: 'card gray hidden' }) +
      I('sds-a-qa-rt', 20, 190, '<div class="hd">a job keeps failing</div><div class="sds-a-chain">' +
        range(7).map(function (k) {
          var label = k % 2 ? '⏱ wait ' + QA_BACK[(k - 1) / 2] + ' s' : 'try ' + (k / 2 + 1) + ' ✗';
          return '<span class="sds-a-ch hidden" id="sds-a-qa-t' + k + '">' + label + '</span>';
        }).join('') + '<span class="sds-a-ch hidden" id="sds-a-qa-t8">→ dead-letter</span></div>' +
        '<div class="hd sds-a-hd2 hidden" id="sds-a-qa-uh">the same job arrives twice</div><div class="sds-a-chain">' +
        ['job 17 → work → done.add(17)', 'job 17 again', '17 in done → skip ✓'].map(function (t, k) {
          return '<span class="sds-a-ch hidden" id="sds-a-qa-u' + k + '">' + t + '</span>';
        }).join('') + '</div>', { w: 760, cls: 'card gray hidden' }) +
      noteBox('sds-a-qa-note', 20, 352, 760) +
      moral('sds-a-qa-moral', 398, 'A queue smooths bursts — workers must beat the average'),
    steps: [
      { line: [6, 8], say: 'Resizing a photo takes seconds. The web server does not wait: it puts a <b>job</b> on a queue and replies at once. A <b>worker</b> does it later.', run: function (a) {
        a.show('sds-a-qa-web sds-a-qa-q'); qaShowWorkers(a, 2); qaQueue(a, 0, 'gray');
        a.send('sds-a-qa-web', 'sds-a-qa-q', 'job');
        a.later(700, function () { a.send('sds-a-qa-q', 'sds-a-qa-k0', 'job', 'ok'); });
      }, wait: 3200 },
      { line: 1, say: 'Traffic is bursty: <b>' + QA_ARR[0] + ' jobs/s</b> for 5 seconds, then ' + QA_ARR[9] + '/s. The average is <b>' + QA_AVG + '/s</b>.', run: function (a) {
        qaChart(a, 0);
      }, wait: 3000 },
      { line: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], say: '<b>2 workers</b> do ' + (2 * QA_RATE) + ' jobs/s. During the burst the backlog grows to <b>' + QA[2].peak + '</b>; ' + QA[2].left + ' are still waiting at the end.', run: function (a) {
        qaChart(a, 2);
        a.hide('sds-a-qa-note');
      }, wait: 3400 },
      { line: [9, 10, 13], say: 'How long does a job wait? <b>Little’s law</b>: backlog ÷ throughput = ' + QA[2].peak + ' ÷ ' + (2 * QA_RATE) + ' = <b>' + QA[2].wait + ' s</b>. Worse: ' + (2 * QA_RATE) + '/s is below the ' + QA_AVG + '/s average, so it never catches up.', run: function (a) {
        qaChart(a, 2);
        a.add('sds-a-qa-q', 'shake');
        note(a, 'sds-a-qa-note', 'red', 'If workers are slower than the <b>average</b> arrival rate, the queue grows forever — no matter how big it is.');
      }, wait: 3800 },
      { line: [11, 12, 13], say: '<b>3 workers</b> (' + (3 * QA_RATE) + '/s, above the average): the backlog peaks at <b>' + QA[3].peak + '</b> and is empty by second ' + (QA[3].empty + 1) + '. Wait at peak: ' + QA[3].wait.toFixed(1) + ' s.', run: function (a) {
        a.rm('sds-a-qa-q', 'shake');
        qaChart(a, 3);
        note(a, 'sds-a-qa-note', 'amber', 'Above the average, below the peak: the queue <b>absorbs the burst</b> and drains when traffic calms down.');
      }, wait: 3400 },
      { line: [11, 12, 13], say: '<b>4 workers</b> match the peak: no backlog at all. But at ' + QA_ARR[9] + '/s they sit mostly idle. Usually you size for the average and scale on <b>queue depth</b>.', run: function (a) {
        qaChart(a, 4);
        note(a, 'sds-a-qa-note', 'green', 'Autoscale workers on queue length or job age, and alert when the oldest job waits too long.');
      }, wait: 3400 },
      { line: [18, 19, 21, 22, 23, 24], say: 'Some jobs fail. Retry with <b>growing waits</b> (2, 4, 8 s) so a struggling service can recover. After 4 tries, park the job in a <b>dead-letter queue</b> for a human.', run: function (a) {
        qaShowWorkers(a, 2); qaQueue(a, 0, 'gray');
        qaRetry(a, 4);
        a.hide(ids('sds-a-qa-u', 3).concat(['sds-a-qa-uh']));
        tone(a, 'sds-a-qa-dl', 'purple'); a.set('sds-a-qa-dlv', '1 job · check by hand');
        a.send('sds-a-qa-k0', 'sds-a-qa-dl', 'job 9', 'bad');
        note(a, 'sds-a-qa-note', 'amber', 'Without a limit, one bad job (a broken photo) is retried forever and blocks others. Without backoff, retries pile onto a sick service.');
      }, wait: 3800 },
      { line: [14, 15, 16, 17, 20], say: 'Queues deliver <b>at least once</b>: a worker can crash after the work but before saying “done”, so the job comes back. Remember finished job ids and <b>skip</b> repeats.', run: function (a) {
        qaRetry(a, 4);
        tone(a, 'sds-a-qa-dl', 'purple'); a.text('sds-a-qa-dlv', '1 job · check by hand');
        a.show(ids('sds-a-qa-u', 3).concat(['sds-a-qa-uh']));
        tone(a, 'sds-a-qa-u0', 'green'); tone(a, 'sds-a-qa-u1', 'amber'); tone(a, 'sds-a-qa-u2', 'green');
        note(a, 'sds-a-qa-note', 'green', '<b>Idempotent</b> = running it twice has the same effect as once. Then retries and duplicates are safe (no double emails, no double charges).');
      }, wait: 3800 },
      { line: [1, 2, 15], say: 'Queues decouple fast requests from slow work. Size workers above the average, retry with backoff, and make every job idempotent.', run: function (a) {
        a.hide('sds-a-qa-note');
        a.show('sds-a-qa-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Load balancing & health checks ======================= */
  var LB_DUR = [9, 1, 1, 9, 1, 1, 9, 1, 1];
  var LB_SV = ['A', 'B', 'C'], LB_TN = ['blue', 'green', 'purple'];
  var lbRun = function (pick) {
    var ends = [[], [], []], who = [];
    LB_DUR.forEach(function (d, t) {
      ends = ends.map(function (e) { return e.filter(function (x) { return x > t; }); });
      var s = pick(t, ends);
      who.push(s); ends[s].push(t + d);
    });
    return { who: who, open: ends.map(function (e) { return e.length; }) };
  };
  var LB_RR = lbRun(function (t) { return t % 3; });
  var LB_LC = lbRun(function (t, ends) {
    var b = 0; ends.forEach(function (e, s) { if (e.length < ends[b].length) b = s; }); return b;
  });
  var LB_EVERY = 5, LB_FAILS = 3, LB_PASSES = 2, LB_CHECKS = [1, 0, 0, 0, 1, 1];
  var LB_H = (function () {
    var up = true, odd = 0, out = [];
    LB_CHECKS.forEach(function (ok) {
      odd = (ok === 1) !== up ? odd + 1 : 0;
      var need = up ? LB_FAILS : LB_PASSES, n = odd;
      if (odd === need) { up = !up; odd = 0; }
      out.push({ ok: ok, up: up, n: n, need: need });
    });
    return out;
  })();
  if (LB_RR.who.join() !== '0,1,2,0,1,2,0,1,2' || LB_RR.open.join() !== '3,0,1' ||
    LB_LC.who.join() !== '0,1,1,1,2,2,2,0,0' || LB_LC.open.join() !== '2,1,1' ||
    LB_H.map(function (h) { return h.up ? 1 : 0; }).join() !== '1,1,1,0,0,1' || LB_FAILS * LB_EVERY !== 15) throw new Error('load-balancing-sd: data');
  var lbReq = ids('sds-a-lb-q', LB_DUR.length), lbSrv = ids('sds-a-lb-s', 3), lbWire = ids('sds-a-lb-w', 3);
  var dots = function (n) { var s = ''; for (var k = 0; k < n; k++) s += '●'; return n ? s + ' ' + n + ' open' : '0 open'; };
  var lbAssign = function (a, r, withOpen) {
    lbReq.forEach(function (id, t) {
      a.show(id); tone(a, id, r ? LB_TN[r.who[t]] : 'gray');
      a.text(id + 't', '#' + t + ' ' + LB_DUR[t] + 's' + (r ? '→' + LB_SV[r.who[t]] : ''));
    });
    lbSrv.forEach(function (id, s) {
      a.rm(id, 'dim shake'); tone(a, id, LB_TN[s]);
      if (!r) a.text(id + 'v', '–');
      else if (!withOpen) a.text(id + 'v', 'gets ' + r.who.map(function (w, t) { return w === s ? '#' + t : ''; }).filter(Boolean).join(' '));
      else a.text(id + 'v', dots(r.open[s]) + ' at t=8');
    });
  };
  var lbHealth = function (a, upto) {
    a.show('sds-a-lb-hc');
    LB_H.forEach(function (h, k) {
      var id = 'sds-a-lb-h' + k;
      if (k >= upto) { a.hide(id); return; }
      a.show(id);
      tone(a, id, h.up ? (h.ok ? 'green' : 'amber') : 'red');
      a.text(id + 's', h.ok ? '✓' : '✗');
      a.text(id + 'c', h.n ? (h.ok ? 'pass ' : 'fail ') + h.n + '/' + h.need : '');
      a.text(id + 'u', h.up ? 'in' : 'OUT');
    });
    var last = LB_H[upto - 1];
    var inB = !last || last.up;
    tone(a, 'sds-a-lb-s1', inB ? 'green' : 'red');
    if (inB) a.rm('sds-a-lb-s1', 'dim'); else a.add('sds-a-lb-s1', 'dim');
    if (inB) a.rm('sds-a-lb-w1', 'sds-a-down'); else a.add('sds-a-lb-w1', 'sds-a-down');
    a.text('sds-a-lb-s1v', inB ? 'in rotation' : 'out of rotation');
  };

  S.push({
    level: 'mid', id: 'load-balancing-sd', title: 'Load Balancing & Health Checks', pillar: 'Traffic', file: 'balancer.py',
    tag: 'A load balancer spreads requests over servers. <b>How</b> it picks matters when requests differ in cost, and <b>health checks</b> decide which servers may get traffic at all.',
    code: [
      'DUR = [9, 1, 1] * 3       # secs, 1 req/s',
      'SERVERS = ["A", "B", "C"]',
      'def run(pick):',
      '    ends = {s: [] for s in SERVERS}',
      '    for t, d in enumerate(DUR):',
      '        for e in ends.values():  # drop done',
      '            e[:] = [x for x in e if x > t]',
      '        ends[pick(t, ends)].append(t + d)',
      '    return [len(ends[s]) for s in SERVERS]',
      'def rr(t, ends):             # round-robin',
      '    return SERVERS[t % 3]',
      'def lc(t, ends):             # least-conn',
      '    n = {s: len(e) for s, e in ends.items()}',
      '    return min(SERVERS, key=n.get)',
      'print(run(rr))   # [3, 0, 1] open',
      'print(run(lc))   # [2, 1, 1] open',
      'EVERY, FAILS, PASSES = 5, 3, 2',
      'CHECKS = [1, 0, 0, 0, 1, 1]  # B\'s /health',
      'def track(up=True, odd=0):',
      '    for ok in CHECKS:         # every 5 s',
      '        odd = odd + 1 if ok != up else 0',
      '        if odd == (FAILS if up else PASSES):',
      '            up, odd = not up, 0',
      '        yield up              # in rotation?',
      'print(list(track()))  # T T T F F T'
    ].join('\n'),
    html: svg(lbWire.map(function (id, s) {
      var y = 108 + s * 96;
      return wire(id, 'M200 208 C250 208 250 ' + y + ' 300 ' + y);
    }).join('')) +
      lbReq.map(function (id, t) {
        return I(id, 20 + t * 84, 12, '<span id="' + id + 't">#' + t + ' ' + LB_DUR[t] + 's</span>',
          { w: 78, h: 30, cls: 'sds-a-req gray' + (LB_DUR[t] > 1 ? ' sds-a-slow' : '') + ' hidden' });
      }).join('') +
      node('sds-a-lb-lb', 20, 170, 180, 76, '⚖', 'load balancer', 'round-robin', 'amber') +
      lbSrv.map(function (id, s) { return node(id, 300, 70 + s * 96, 230, 76, '🖥', 'server ' + LB_SV[s], '–', LB_TN[s]); }).join('') +
      I('sds-a-lb-hc', 560, 70, '<div class="hd">B · /health every ' + LB_EVERY + ' s</div>' + LB_H.map(function (h, k) {
        return '<div class="sds-a-hrow hidden" id="sds-a-lb-h' + k + '"><i>t=' + (k * LB_EVERY) + ' s</i><b id="sds-a-lb-h' + k + 's">–</b>' +
          '<span id="sds-a-lb-h' + k + 'c"></span><em id="sds-a-lb-h' + k + 'u">–</em></div>';
      }).join(''), { w: 220, cls: 'card gray hidden' }) +
      noteBox('sds-a-lb-note', 20, 352, 760) +
      moral('sds-a-lb-moral', 398, 'Balance by real load; send traffic only to proven-healthy servers'),
    steps: [
      { line: 1, say: 'Clients see one address: the <b>load balancer</b>. Behind it, three servers. One request arrives per second.', run: function (a) {
        a.show('sds-a-lb-lb'); a.show(lbSrv); a.draw(lbWire);
        lbAssign(a, null, false);
      }, wait: 3000 },
      { line: [9, 10], say: '<b>Round-robin</b>: A, B, C, A, B, C… Simple, and every server gets the same <b>number</b> of requests.', run: function (a) {
        a.text('sds-a-lb-lbv', 'round-robin');
        lbAssign(a, LB_RR, false);
        a.send('sds-a-lb-lb', 'sds-a-lb-s0', '#0');
      }, wait: 3000 },
      { line: [0, 2, 3, 4, 5, 6, 7, 8, 14], say: 'But requests differ: every third one takes <b>9 s</b>, and round-robin sends all of them to A. At t=8, A holds <b>' + LB_RR.open[0] + '</b> open requests, B holds ' + LB_RR.open[1] + '.', run: function (a) {
        lbAssign(a, LB_RR, true);
        tone(a, 'sds-a-lb-s0', 'red'); a.add('sds-a-lb-s0', 'shake');
        note(a, 'sds-a-lb-note', 'red', 'Equal <b>counts</b> are not equal <b>load</b>. A slow request, a big upload or a hot user can pile up on one server.');
      }, wait: 3600 },
      { line: [11, 12, 13, 15], say: '<b>Least connections</b>: send each request to the server with the fewest open ones. The slow requests spread out: <b>' + LB_LC.open.join(' / ') + '</b>.', run: function (a) {
        a.text('sds-a-lb-lbv', 'least connections');
        lbAssign(a, LB_LC, true);
        note(a, 'sds-a-lb-note', 'green', 'Least-connections reacts to real load. At large scale, “pick 2 at random, use the less busy” gets almost the same result with less bookkeeping.');
      }, wait: 3600 },
      { line: [16, 17, 19], say: 'Servers also break. Every ' + LB_EVERY + ' s the balancer calls <b>/health</b> on each server. Here is server B.', run: function (a) {
        a.hide('sds-a-lb-note');
        a.text('sds-a-lb-lbv', 'least-conn + /health');
        lbAssign(a, LB_LC, true);
        lbHealth(a, 1);
      }, wait: 3000 },
      { line: [20, 21, 22], say: 'B fails ' + LB_FAILS + ' checks in a row. Only then is it taken <b>out of rotation</b>; new requests go to A and C.', run: function (a) {
        lbHealth(a, 4);
        a.add('sds-a-lb-s1', 'shake');
      }, wait: 3400 },
      { line: 16, say: 'Why wait for ' + LB_FAILS + '? One slow reply should not eject a server (<b>flapping</b>). The price: up to ' + LB_FAILS + ' × ' + LB_EVERY + ' = <b>' + (LB_FAILS * LB_EVERY) + ' s</b> of failed requests first.', run: function (a) {
        a.rm('sds-a-lb-s1', 'shake');
        lbHealth(a, 4);
        note(a, 'sds-a-lb-note', 'amber', 'Tune interval × threshold: faster detection vs false alarms. Retries on another server hide most of those ' + (LB_FAILS * LB_EVERY) + ' s from users.');
      }, wait: 3600 },
      { line: [21, 22, 23, 24], say: 'B recovers. After <b>' + LB_PASSES + '</b> passing checks in a row it is back in rotation.', run: function (a) {
        lbHealth(a, 6);
        note(a, 'sds-a-lb-note', 'green', 'A good /health checks what the server needs to work (database reachable, disk not full) — but stays cheap and fast.');
      }, wait: 3400 },
      { line: [11, 18], say: 'Balance by real load, and send traffic only to servers that keep proving they are healthy.', run: function (a) {
        a.hide('sds-a-lb-note');
        a.show('sds-a-lb-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'choose-db': {
      facts: [
        ['Relational', 'Tables, joins, constraints, ACID transactions. Default choice for money, orders, users'],
        ['Key-value', 'get/put by key in memory or on disk; sessions, carts, caches, feature flags'],
        ['Document', 'JSON documents with their own fields; catalogues, content, user profiles'],
        ['Wide-column / time-series', 'Very high write rates spread over many machines, read by key + time range; events, metrics, IoT'],
        ['Search index', 'Inverted index from words to documents, with ranking and typo-tolerance; product and log search'],
        ['Polyglot persistence', 'Using several databases, each for what it is best at — powerful, but every engine adds operations work']
      ],
      pitfalls: [
        'Choosing a database because it is fashionable, not because of the access pattern.',
        'Picking a store without transactions for data that must add up (payments, stock).',
        'Running five engines on day one when one relational database would do.',
        'Forgetting how data gets from the main database into the search index (and how stale it may be).'
      ],
      uses: [
        'An online shop: relational for orders, key-value for carts, a search index for products.',
        'Analytics: a wide-column or time-series store for click and metric streams.',
        'A CMS: a document store for pages whose fields vary.'
      ],
      interview: [
        { q: 'SQL or NoSQL for a new product?', a: 'Start from access patterns. Most products begin well on a relational database: transactions, flexible queries, mature tools. Move a workload out when its scale or shape clearly needs it.' },
        { q: 'Why not use the search index as the main database?', a: 'Search indexes are built for reading and ranking, are usually updated asynchronously and lack transactions. Keep the source of truth in the main database and feed the index from it.' },
        { q: 'When is a key-value store the right choice?', a: 'When every read and write is by a single known key and you need very low latency at high volume: sessions, carts, rate-limit counters, caches.' }
      ]
    },

    'queues-async': {
      facts: [
        ['Elsewhere on the site', 'The Cloud track shows queues and pub/sub as managed services; this lesson does the <b>maths</b> and the failure handling'],
        ['Async work', 'The request only enqueues a job and returns (often HTTP 202); workers do the slow part later'],
        ['Stability rule', 'Worker capacity must exceed the average arrival rate, or the backlog grows forever'],
        ['Little’s law', 'Items waiting = arrival rate × wait time, so wait ≈ backlog ÷ throughput'],
        ['Backoff', 'Wait longer after each failed try (2, 4, 8 s…), ideally with random jitter'],
        ['Dead-letter queue', 'Where jobs go after too many failed tries, to be inspected by a person'],
        ['At-least-once', 'Most queues may deliver a job more than once; idempotent handlers make that safe']
      ],
      pitfalls: [
        'Endless retries of a job that can never succeed (a “poison message”).',
        'Retrying instantly and in sync, hammering a service that is already struggling.',
        'Non-idempotent jobs: a duplicate delivery charges a card or sends an email twice.',
        'Watching only CPU: the real signal is queue depth and the age of the oldest job.'
      ],
      uses: [
        'Image and video processing after upload.',
        'Sending emails, notifications and webhooks.',
        'Smoothing traffic spikes in front of a slower system, such as a legacy API.'
      ],
      interview: [
        { q: 'Jobs arrive at 25/s on average, peaking at 40/s. How many 10/s workers?', a: 'At least 3 (30/s) so the queue drains on average; the queue absorbs the peak. Use 4 or autoscaling if the wait during bursts must stay short.' },
        { q: 'How do you make a job idempotent?', a: 'Give it a unique id, record finished ids (or use an upsert / unique constraint), and check before doing side effects. Then a second delivery does nothing.' },
        { q: 'What is a dead-letter queue for?', a: 'It holds jobs that failed too many times, so they stop blocking the main queue and a person can inspect, fix and replay them.' }
      ]
    },

    'load-balancing-sd': {
      facts: [
        ['Elsewhere on the site', 'The Cloud track sets up a managed load balancer with auto scaling; this lesson compares the <b>algorithms</b> and health-check tuning'],
        ['Round-robin', 'Next server in turn; fair by count, blind to how heavy each request is'],
        ['Least connections', 'Fewest open requests wins; adapts to slow requests and uneven servers'],
        ['Power of two choices', 'Pick two servers at random, use the less busy one — near-optimal and cheap at scale'],
        ['Health check', 'Regular probe (e.g. GET /health); N failures in a row → out, M passes → back in'],
        ['L4 vs L7', 'Layer 4 balances TCP connections; layer 7 understands HTTP and can route by path, header or cookie']
      ],
      pitfalls: [
        'A /health endpoint that always says OK, even when the database is unreachable.',
        'A /health that checks every dependency deeply — one slow dependency marks every server unhealthy at once.',
        'Thresholds of 1: a single slow reply ejects servers and traffic flaps between them.',
        'Sticky sessions that pin heavy users to one server and defeat the balancing.'
      ],
      uses: [
        'Spreading web and API traffic over stateless servers.',
        'Rolling deploys: drain a server, update it, let health checks bring it back.',
        'Routing by path: /api to one pool, /images to another.'
      ],
      interview: [
        { q: 'Round-robin or least connections?', a: 'Round-robin is fine when requests are short and similar. When request cost varies (uploads, reports, long polls), least connections or power-of-two-choices avoids piling work on one server.' },
        { q: 'How fast does a health check detect a dead server?', a: 'Up to interval × failure threshold, e.g. 5 s × 3 = 15 s. Lower either to detect faster, at the cost of more false alarms.' },
        { q: 'What should /health check?', a: 'That this server can do useful work: the process is up and its critical dependencies are reachable — kept fast and cheap, often with a separate deeper “readiness” check.' }
      ]
    }
  });
})();
