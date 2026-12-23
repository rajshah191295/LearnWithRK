/* Data Engineering track — Foundations (builder A): what a data pipeline is, ETL vs ELT, files/formats/partitions.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Steps run in order from a fresh stage (jumping replays them instantly), so the end state of every step is
 * the same in playback and fast-forward. Every element id and class is prefixed den-a- (ids get it from
 * the helpers I / hl / api below). CSS: core.css (shared den-a- pieces live there; intermediate.css adds more). */
(function () {
  'use strict';
  var P = 'den-a-';
  var px = function (ids) {
    return (Array.isArray(ids) ? ids : String(ids).trim().split(/\s+/)).filter(Boolean).map(function (i) { return P + i; });
  };
  var I = function (id, x, y, html, o) { return LL.item(P + id, x, y, html, o); };
  var svg = LL.svg;
  var wire = function (id, d, o) { return LL.wire(P + id, d, o); };
  var hl = function (id, html, cls, tag) {
    tag = tag || 'span';
    return '<' + tag + ' id="' + P + id + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + html + '</' + tag + '>';
  };
  /* the player's API with every id prefixed */
  var api = function (a) {
    var w = {};
    ['show', 'hide', 'draw', 'flash', 'add', 'rm', 'css', 'move', 'text', 'set'].forEach(function (k) {
      w[k] = function (ids, p, v) { a[k](px(ids), p, v); };
    });
    w.later = function (ms, fn) { a.later(ms, fn); };
    w.send = function (f, t, label, cls) { a.send(typeof f === 'string' ? P + f : f, typeof t === 'string' ? P + t : t, label, cls); };
    Object.defineProperty(w, 'instant', { get: function () { return a.instant; } });
    return w;
  };
  var lesson = function (o) {
    o.steps = o.steps.map(function (s) {
      var c = {}; Object.keys(s).forEach(function (k) { c[k] = s[k]; });
      c.run = function (a) { s.run(api(a)); };
      return c;
    });
    return o;
  };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* a box with an icon, a title and one value line (id + 'v') */
  var node = function (id, x, y, w, h, icon, title, val, tn) {
    return I(id, x, y, '<div class="den-a-nt"><span class="den-a-ic">' + icon + '</span><b>' + title + '</b></div>' +
      hl(id + 'v', val, 'den-a-nv', 'div'), { w: w, h: h, cls: 'den-a-node ' + tn + ' hidden' });
  };
  /* a table row: cells get ids id + 'c' + k; cols is a CSS grid-template-columns value */
  var row = function (id, x, y, w, cols, cells, tn, head) {
    return I(id, x, y, cells.map(function (c, k) { return hl(id + 'c' + k, c, 'den-a-cell'); }).join(''),
      { w: w, h: 24, cls: 'den-a-row ' + (head ? 'den-a-th ' : '') + (tn || 'gray') + ' hidden', style: 'grid-template-columns:' + cols + ';' });
  };
  var cells = function (a, id, list) { list.forEach(function (c, k) { a.text(id + 'c' + k, c); }); };
  var note = function (id, x, y, w, html, tn) { return I(id, x, y, hl(id + 't', html), { w: w, cls: 'den-a-note ' + (tn || 'amber') + ' hidden' }); };
  var arrow = function (id, x1, y1, x2, y2) { return wire(id, 'M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2); };
  var money = function (cents) { return (cents / 100).toFixed(2); };
  var thousands = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  var S = [];

  /* ======================= 1. What a data pipeline is ======================= */
  var PL_ROWS = [['o1', '12.50'], ['o2', '8.00'], ['o3', 'n/a'], ['o4', '20.25'], ['o5', '4.75'], ['o6', '15.00']];
  var plCents = function (t) { return /^\d+(\.\d+)?$/.test(t) && parseFloat(t) > 0 ? Math.round(parseFloat(t) * 100) : null; };
  var PL_C = PL_ROWS.map(function (r) { return plCents(r[1]); });
  var PL_OK = range(PL_ROWS.length).filter(function (i) { return PL_C[i] !== null; });
  var PL_BAD = range(PL_ROWS.length).filter(function (i) { return PL_C[i] === null; });
  var PL_SUM = PL_OK.reduce(function (s, i) { return s + PL_C[i]; }, 0);
  if (PL_ROWS.length !== 6 || PL_OK.length !== 5 || PL_BAD.join() !== '2' || PL_SUM !== 6050 ||
    PL_OK.length + PL_BAD.length !== PL_ROWS.length) throw new Error('pipelines: data');
  var PL_NX = [16, 176, 336, 496, 656], PL_NW = 128;
  var PL_N = [['📄', 'Source', 'orders.csv'], ['📥', 'Extract', 'read file'], ['⚙️', 'Transform', 'check, cents'],
    ['📤', 'Load', 'INSERT'], ['🗄️', 'Warehouse', 'orders: 0 rows']];
  var plNodes = ids('pl-n', 5), plWires = ids('pl-w', 4), plRows = ids('pl-r', 6);
  var PL_COLS = '44px 1fr 74px 92px';
  var PL_DAYS = ['12-01', '12-02', '12-03', '12-04', '12-05'];
  var plRow = function (a, i, cents, status, tn) { cells(a, 'pl-r' + i, ['<b>' + PL_ROWS[i][0] + '</b>', PL_ROWS[i][1], cents, status]); tone(a, 'pl-r' + i, tn); };

  S.push(lesson({
    level: 'core', id: 'pipelines', title: 'What a Data Pipeline Is', pillar: 'Pipelines', file: 'pipeline.py',
    tag: 'A <b>data pipeline</b> moves data from where it is made to where it is used — <b>extract</b>, <b>transform</b>, <b>load</b> — on a schedule, the same way every time.',
    code: [
      'import csv, sqlite3',
      '',
      'def extract(path):                 # E',
      '    with open(path, newline="") as f:',
      '        return list(csv.DictReader(f))',
      '',
      'def to_cents(text):',
      '    try:',
      '        return round(float(text) * 100)',
      '    except ValueError:',
      '        return None             # "n/a"',
      '',
      'def transform(rows):               # T',
      '    out = [(r["id"], to_cents(r["amount"]))',
      '           for r in rows]',
      '    return [o for o in out if o[1]]',
      '',
      'def load(rows, db):                # L',
      '    db.executemany("INSERT INTO orders"',
      '                   " VALUES (?, ?)", rows)',
      '    db.commit()',
      '',
      'def run(day, db):        # daily at 02:00',
      '    raw = extract(f"orders_{day}.csv")',
      '    clean = transform(raw)',
      '    load(clean, db)',
      '    log(day, read=len(raw), ok=len(clean))'
    ].join('\n'),
    html: svg(range(4).map(function (k) { return arrow('pl-w' + k, PL_NX[k] + PL_NW + 3, 44, PL_NX[k + 1] - 4, 44); }).join('')) +
      PL_N.map(function (n, k) { return node('pl-n' + k, PL_NX[k], 14, PL_NW, 60, n[0], n[1], n[2], k === 0 ? 'blue' : 'gray'); }).join('') +
      I('pl-tb', 16, 92, '<span class="region-l">rows in this run · 2026-12-01</span>', { w: 444, h: 214, cls: 'region hidden' }) +
      row('pl-h', 28, 118, 420, PL_COLS, ['id', 'amount (text)', 'cents', 'status'], 'gray', true) +
      PL_ROWS.map(function (r, i) { return row('pl-r' + i, 28, 146 + i * 26, 420, PL_COLS, ['<b>' + r[0] + '</b>', r[1], '–', 'read'], 'blue'); }).join('') +
      I('pl-log', 480, 92, '<div class="hd">run log · 2026-12-01</div>' +
        '<div class="field"><i>rows read</i>' + hl('pl-l0', '–', '', 'b') + '</div>' +
        '<div class="field"><i>rows rejected</i>' + hl('pl-l1', '–', '', 'b') + '</div>' +
        '<div class="field"><i>rows loaded</i>' + hl('pl-l2', '–', '', 'b') + '</div>' +
        '', { w: 304, cls: 'card purple hidden' }) +
      I('pl-ck', 480, 246, '✓ read ' + PL_ROWS.length + ' = loaded ' + PL_OK.length + ' + rejected ' + PL_BAD.length, { w: 304, cls: 'chip green hidden den-a-cc' }) +
      I('pl-rev', 480, 284, '<div class="den-a-kpi"><small>dashboard · revenue 12-01</small><b>$' + money(PL_SUM) + '</b></div>' +
        '<code class="den-a-sql">SELECT SUM(cents) FROM orders</code>', { w: 304, cls: 'card green hidden' }) +
      I('pl-sl', 16, 316, 'schedule · <b>every day 02:00</b>', { cls: 'label hidden' }) +
      PL_DAYS.map(function (d, k) { return I('pl-d' + k, 16 + k * 88, 340, d + ' ✓', { w: 80, cls: 'chip green hidden den-a-cc' }); }).join('') +
      moral('pl-moral', 398, 'Extract → transform → load, on a schedule, with counts you can trust'),
    steps: [
      { line: 22, say: 'ShopCo’s web shop writes one CSV of orders per day. Finance wants the day’s revenue on a dashboard by 8 am — every day, with no one copying files by hand.', run: function (a) {
        a.show(plNodes);
      }, wait: 3000 },
      { line: [2, 3, 4, 23], say: '<b>Extract</b>: read the file as it is. Six rows come in, and every value is still <b>text</b> — even the amounts.', run: function (a) {
        a.draw('pl-w0'); tone(a, 'pl-n1', 'green');
        a.show('pl-tb pl-h pl-log');
        plRows.forEach(function (id, i) { a.later(120 * i, function () { a.show(id); }); });
        a.set('pl-l0', String(PL_ROWS.length));
      }, wait: 2800 },
      { line: [6, 7, 8, 9, 10], say: 'Row o3 says <b>“n/a”</b> instead of a price. The pipeline does not guess: it <b>rejects</b> the row and counts it. (Cleaning messy data is a Data Science topic; a pipeline’s job is to apply the same rule on every run.)', run: function (a) {
        tone(a, 'pl-n2', 'amber');
        PL_ROWS.forEach(function (r, i) { if (PL_C[i] === null) plRow(a, i, '–', '✗ rejected', 'red'); else plRow(a, i, '–', 'ok', 'blue'); });
        a.set('pl-l1', String(PL_BAD.length));
      }, wait: 3600 },
      { line: [12, 13, 14, 15, 24], say: '<b>Transform</b>: turn each price into whole <b>cents</b> — 12.50 → 1250. Whole numbers add up exactly; floats can drift by a fraction of a cent.', run: function (a) {
        a.draw('pl-w1'); tone(a, 'pl-n2', 'green');
        PL_OK.forEach(function (i) { plRow(a, i, String(PL_C[i]), 'ok', 'blue'); a.flash('pl-r' + i + 'c2', 'changed'); });
      }, wait: 3000 },
      { line: [17, 18, 19, 20, 25], say: '<b>Load</b>: insert the <b>' + PL_OK.length + '</b> clean rows into the warehouse table and commit. Now anyone can query them.', run: function (a) {
        a.draw('pl-w2 pl-w3'); tone(a, 'pl-n3 pl-n4', 'green');
        PL_OK.forEach(function (i, k) {
          plRow(a, i, String(PL_C[i]), '✓ loaded', 'green');
          if (!a.instant && k < 3) a.later(150 * k, function () { a.send('pl-r' + i, 'pl-n4', PL_ROWS[i][0], 'ok'); });
        });
        a.set('pl-n4v', 'orders: ' + PL_OK.length + ' rows');
        a.set('pl-l2', String(PL_OK.length));
      }, wait: 3000 },
      { line: 26, say: 'Every run writes a <b>log</b>: read ' + PL_ROWS.length + ' = loaded ' + PL_OK.length + ' + rejected ' + PL_BAD.length + '. If the numbers do not add up, a row went missing — and the team finds out before Finance does.', run: function (a) {
        a.add('pl-log', 'glow');
        a.show('pl-ck');
      }, wait: 3400 },
      { line: 20, say: 'The dashboard runs one query on the warehouse: SUM(cents) = <b>' + thousands(PL_SUM) + '</b> → <b>$' + money(PL_SUM) + '</b>.', run: function (a) {
        a.rm('pl-log', 'glow');
        a.show('pl-rev');
      }, wait: 2800 },
      { line: 22, say: 'A <b>scheduler</b> runs the same code every night at 02:00 for the day before. Same steps, same checks, same log — that is what makes it a pipeline and not a script someone remembers to run.', run: function (a) {
        a.show('pl-sl');
        PL_DAYS.forEach(function (d, k) { a.later(180 * k, function () { a.show('pl-d' + k); }); });
      }, wait: 3600 },
      { line: [23, 24, 25, 26], say: 'Automated, repeatable and observable: those three words define a good pipeline.', run: function (a) {
        a.show('pl-moral');
      }, wait: 3600 }
    ]
  }));

  /* ======================= 2. ETL vs ELT ======================= */
  var EL_RAW = [['o1', 12.00, 'USD'], ['o2', 1500, 'JPY'], ['o3', 8.50, 'USD'], ['o4', 3000, 'JPY']];
  var EL_R0 = 0.0065, EL_R1 = 0.0070;
  var elUsd = function (r, rate) { return r[2] === 'JPY' ? r[1] * rate : r[1]; };
  var elSum = function (rate) { return Math.round(EL_RAW.reduce(function (s, r) { return s + elUsd(r, rate); }, 0) * 100) / 100; };
  var EL_T0 = elSum(EL_R0), EL_T1 = elSum(EL_R1);
  if (EL_T0.toFixed(2) !== '49.75' || EL_T1.toFixed(2) !== '52.00' || elUsd(EL_RAW[1], EL_R0).toFixed(2) !== '9.75') throw new Error('etl-elt: data');
  var elAmt = function (r) { return r[2] === 'JPY' ? String(r[1]) : r[1].toFixed(2); };
  var EL_Y = [60, 228];                        /* lane tops */
  var elLane = function (k, label) { return I('el-lane' + k, 16, EL_Y[k], '<span class="region-l">' + label + '</span>', { w: 768, h: 160, cls: 'region hidden' }); };
  var elTable = function (id, x, y, w, title, lines, tn) {
    return I(id, x, y, '<div class="hd">' + title + '</div>' + lines.map(function (l, k) { return hl(id + 'l' + k, l, 'den-a-ln', 'div'); }).join(''),
      { w: w, cls: 'card ' + tn + ' hidden' });
  };
  var elTotal = function (id, x, y, w, head, tn) {
    return I(id, x, y, '<div class="den-a-kpi"><small>' + head + '</small>' + hl(id + 'v', '–', '', 'b') + '</div>' + hl(id + 's', '&nbsp;', 'den-a-sub', 'div'),
      { w: w, cls: 'card ' + tn + ' hidden' });
  };

  S.push(lesson({
    level: 'core', id: 'etl-elt', title: 'ETL vs ELT', pillar: 'Architecture', file: 'etl_elt.py',
    tag: '<b>ETL</b> transforms data before it reaches the warehouse; <b>ELT</b> loads the raw data first and transforms it inside the warehouse — so it can be <b>re-transformed</b> later.',
    code: [
      'import sqlite3',
      'RAW = [("o1", 12.00, "USD"),',
      '       ("o2", 1500, "JPY"),',
      '       ("o3", 8.50, "USD"),',
      '       ("o4", 3000, "JPY")]',
      'rate = {"USD": 1.0, "JPY": 0.0065}',
      'db = sqlite3.connect(":memory:")',
      '',
      '# ETL: transform in Python, load result',
      'usd = [(i, a * rate[c]) for i, a, c in RAW]',
      'db.execute("CREATE TABLE sales(id, usd)")',
      'db.executemany("INSERT INTO sales"',
      '               " VALUES (?, ?)", usd)',
      '# ELT: load raw rows, transform in SQL',
      'db.execute("CREATE TABLE raw(id, amt, cur)")',
      'db.executemany("INSERT INTO raw"',
      '               " VALUES (?, ?, ?)", RAW)',
      'SQL = ("SELECT SUM(CASE cur WHEN \'JPY\'"',
      '       " THEN amt * ? ELSE amt END)"',
      '       " FROM raw")',
      'def total(r):',
      '    cur = db.execute(SQL, (r,))',
      '    return cur.fetchone()[0]',
      'total(0.0065)            # 49.75',
      '# the JPY rate is corrected to 0.0070:',
      'total(0.0070)     # 52.0: no re-extract'
    ].join('\n'),
    html: svg(
      arrow('el-a0', 132, 117, 160, 117) + arrow('el-a1', 272, 117, 300, 117) + arrow('el-a2', 412, 117, 440, 117) +
      arrow('el-b0', 132, 285, 160, 285) + arrow('el-b1', 272, 285, 300, 285) + arrow('el-b2', 476, 285, 502, 285) + arrow('el-b3', 614, 285, 640, 285)
    ) +
      I('el-rate', 16, 14, 'JPY→USD rate ' + hl('el-rv', String(EL_R0), '', 'b'), { cls: 'chip amber hidden' }) +
      EL_RAW.map(function (r, k) { return I('el-s' + k, 226 + k * 140, 14, r[0] + ' · ' + elAmt(r) + ' ' + r[2], { w: 132, cls: 'chip blue hidden den-a-cc' }); }).join('') +
      elLane(0, 'ETL · transform, then load') + elLane(1, 'ELT · load raw, then transform') +
      node('el-e0', 28, 90, 104, 54, '📥', 'Extract', 'from shop', 'gray') +
      node('el-t0', 160, 90, 112, 54, '🐍', 'Transform', 'in Python', 'gray') +
      node('el-l0', 300, 90, 112, 54, '📤', 'Load', 'result only', 'gray') +
      elTable('el-tb0', 440, 76, 160, 'sales (id, usd)', EL_RAW.map(function (r) { return r[0] + '  ' + elUsd(r, EL_R0).toFixed(2); }), 'green') +
      elTotal('el-k0', 620, 76, 152, 'SUM(usd)', 'green') +
      I('el-p0', 28, 196, '+ less stored &nbsp;·&nbsp; + drop personal data early &nbsp;·&nbsp; − raw amounts are gone', { w: 744, cls: 'label hidden' }) +
      node('el-e1', 28, 258, 104, 54, '📥', 'Extract', 'from shop', 'gray') +
      node('el-l1', 160, 258, 112, 54, '📤', 'Load', 'raw, as is', 'gray') +
      elTable('el-tb1', 300, 244, 176, 'raw (id, amt, cur)', EL_RAW.map(function (r) { return r[0] + '  ' + elAmt(r) + ' ' + r[2]; }), 'blue') +
      node('el-t1', 502, 258, 112, 54, '🧮', 'Transform', 'in SQL', 'gray') +
      elTotal('el-k1', 640, 244, 132, 'SUM in USD', 'green') +
      I('el-p1', 28, 364, '+ raw data kept &nbsp;·&nbsp; + re-run SQL when rules change &nbsp;·&nbsp; − more storage, raw data must be protected', { w: 744, cls: 'label hidden' }) +
      moral('el-moral', 398, 'Keep the raw data, and a changed rule is just a re-run'),
    steps: [
      { line: [1, 2, 3, 4, 5], say: 'Four ShopCo orders in two currencies. Finance wants total sales in US dollars. There are two ways to build this: <b>ETL</b> and <b>ELT</b>.', run: function (a) {
        a.show('el-rate el-lane0 el-lane1');
        range(4).forEach(function (k) { a.later(120 * k, function () { a.show('el-s' + k); }); });
      }, wait: 3000 },
      { line: [8, 9], say: '<b>ETL</b>: Extract, then <b>Transform in the pipeline</b> — Python converts yen to dollars — then Load.', run: function (a) {
        a.show('el-e0 el-t0'); a.draw('el-a0');
        tone(a, 'el-e0', 'green'); tone(a, 'el-t0', 'amber');
        if (!a.instant) a.later(200, function () { a.send('el-s1', 'el-t0', '1500 JPY'); });
      }, wait: 2800 },
      { line: [10, 11, 12], say: 'The warehouse receives only the converted rows: total <b>' + EL_T0.toFixed(2) + '</b> USD. Small and tidy — and the original yen amounts are not stored.', run: function (a) {
        tone(a, 'el-t0', 'green');
        a.show('el-l0'); tone(a, 'el-l0', 'green'); a.draw('el-a1 el-a2');
        a.show('el-tb0 el-k0'); a.set('el-k0v', EL_T0.toFixed(2)); a.text('el-k0s', 'rate ' + EL_R0 + ' baked in');
      }, wait: 3200 },
      { line: [13, 14, 15, 16], say: '<b>ELT</b>: Extract, then <b>Load the raw rows as they are</b> into a raw table. Nothing is changed on the way in.', run: function (a) {
        a.show('el-e1 el-l1 el-tb1'); a.draw('el-b0 el-b1');
        tone(a, 'el-e1 el-l1', 'green');
      }, wait: 2800 },
      { line: [17, 18, 19, 20, 21, 22, 23], say: 'Then <b>Transform inside the warehouse</b> with SQL. Same answer: <b>' + EL_T0.toFixed(2) + '</b>.', run: function (a) {
        a.show('el-t1 el-k1'); a.draw('el-b2 el-b3'); tone(a, 'el-t1', 'green');
        a.set('el-k1v', EL_T0.toFixed(2)); a.text('el-k1s', 'SQL with rate ' + EL_R0);
      }, wait: 2800 },
      { line: 24, say: 'A week later Finance corrects the yen rate: ' + EL_R0 + ' → <b>' + EL_R1.toFixed(4) + '</b>. Every total built with the old rate is now wrong.', run: function (a) {
        a.set('el-rv', EL_R1.toFixed(4)); a.add('el-rate', 'glow');
        tone(a, 'el-k0 el-k1', 'red');
        a.text('el-k0s', 'stale'); a.text('el-k1s', 'stale');
      }, wait: 3000 },
      { line: [8, 9], say: '<b>ETL</b> kept only converted numbers. To fix them, extract the orders again — but the shop’s export keeps just <b>7 days</b> of history.', run: function (a) {
        a.rm('el-rate', 'glow');
        a.set('el-k0v', '✗'); a.text('el-k0s', 're-extract needed');
        a.add('el-tb0', 'dim'); tone(a, 'el-t0', 'red');
      }, wait: 3200 },
      { line: 25, say: '<b>ELT</b> kept the raw rows, so just re-run the SQL with the new rate: <b>' + EL_T1.toFixed(2) + '</b>. No new extract needed.', run: function (a) {
        tone(a, 'el-k1', 'green'); a.set('el-k1v', EL_T1.toFixed(2)); a.text('el-k1s', 're-ran the SQL');
        a.add('el-k1', 'glow');
      }, wait: 3000 },
      { line: [8, 13], say: 'Neither is always right. ETL keeps the warehouse small and can drop personal data <b>before</b> it lands; ELT keeps options open. Many teams load raw, then transform in layers.', run: function (a) {
        a.rm('el-k1', 'glow');
        a.show('el-p0 el-p1');
      }, wait: 3800 },
      { line: [13, 25], say: 'Where the transform runs decides what you can still change later.', run: function (a) {
        a.show('el-moral');
      }, wait: 3600 }
    ]
  }));

  /* ======================= 3. Files, formats & partitions ======================= */
  var FF_DAYS = ['2026-12-01', '2026-12-02', '2026-12-03'];
  var FF_ROWS = [[1, 0, 1200], [2, 0, 800], [3, 0, 450], [4, 1, 990], [5, 1, 300], [6, 2, 700], [7, 2, 1500], [8, 2, 260]];
  var FF_CSV = 'id,day,amt\n'.length + FF_ROWS.reduce(function (s, r) { return s + (r[0] + ',' + FF_DAYS[r[1]] + ',' + r[2] + '\n').length; }, 0);
  var FF_JSONL = FF_ROWS.reduce(function (s, r) {
    return s + ('{"id": ' + r[0] + ', "day": "' + FF_DAYS[r[1]] + '", "amt": ' + r[2] + '}\n').length;
  }, 0);
  var FF_PICK = 1;                               /* query day: 2026-12-02 */
  var FF_HIT = FF_ROWS.filter(function (r) { return r[1] === FF_PICK; });
  var FF_REV = FF_HIT.reduce(function (s, r) { return s + r[2]; }, 0);
  var FF_PER = FF_DAYS.map(function (d, k) { return FF_ROWS.filter(function (r) { return r[1] === k; }).length; });
  var FF_V = { row: FF_ROWS.length * 3, col: FF_ROWS.length, part: FF_HIT.length };
  if (FF_CSV !== 149 || FF_JSONL !== 346 || FF_REV !== 1290 || FF_PER.join() !== '3,2,3' || FF_V.row !== 24 || FF_V.part !== 2) throw new Error('file-formats: data');
  var FF_COLS = '30px 1fr 58px';
  var ffRows = ids('ff-r', FF_ROWS.length);
  var FF_SQ = 12, FF_G = 48;                      /* square size, row-group pitch */
  var ffSq = function (id, x, y, tn) { return I(id, x, y, '', { w: FF_SQ, h: FF_SQ, cls: 'den-a-sq ' + tn + ' hidden' }); };
  var ffRowSq = [], ffColSq = [];
  FF_ROWS.forEach(function (r, i) { range(3).forEach(function (f) { ffRowSq.push('ff-q' + i + '-' + f); }); });
  range(3).forEach(function (f) { FF_ROWS.forEach(function (r, i) { ffColSq.push('ff-k' + f + '-' + i); }); });
  var ffCard = function (id, x, w, name, snippet, size, tn) {
    return I(id, x, 14, '<div class="hd">' + name + '</div><code class="den-a-snip">' + snippet + '</code>' +
      '<div class="den-a-size">' + size + '</div>', { w: w, h: 98, cls: 'card ' + tn + ' hidden' });
  };
  var ffCount = function (a, k, v) { a.set('ff-c' + k, v); };

  S.push(lesson({
    level: 'core', id: 'file-formats', title: 'Files, Formats & Partitions', pillar: 'Storage', file: 'formats.py',
    tag: 'How data sits on disk decides how fast every later query is: <b>row</b> files (CSV, JSON Lines) vs <b>columnar</b> files (Parquet), and <b>partitions</b> that let a query skip whole folders.',
    code: [
      'import csv, io, json',
      'from collections import defaultdict',
      'ROWS = load_orders()   # 8 dicts with',
      '# id, day ("2026-12-01"), amt (1200)',
      'def to_csv(rows):',
      '    buf = io.StringIO()',
      '    w = csv.DictWriter(buf, rows[0].keys(),',
      '                       lineterminator="\\n")',
      '    w.writeheader(); w.writerows(rows)',
      '    return buf.getvalue()',
      '',
      'def to_jsonl(rows):',
      '    return "".join(json.dumps(r) + "\\n"',
      '                   for r in rows)',
      '',
      'len(to_csv(ROWS))     # 149 bytes',
      'len(to_jsonl(ROWS))   # 346: keys repeat',
      '# columnar: one array per column',
      'cols = {k: [r[k] for r in ROWS]',
      '        for k in ROWS[0]}',
      'sum(cols["amt"])      # reads 8 values',
      'parts = defaultdict(list)    # by day',
      'for r in ROWS:',
      '    parts[f"day={r[\'day\']}"].append(r)',
      '# orders/day=2026-12-02/part-0.jsonl',
      'hit = parts["day=2026-12-02"]  # 1 of 3',
      'sum(r["amt"] for r in hit)     # 1290'
    ].join('\n'),
    html: svg() +
      I('ff-tb', 16, 14, '<span class="region-l">8 orders</span>', { w: 300, h: 262, cls: 'region hidden' }) +
      row('ff-h', 28, 42, 276, FF_COLS, ['id', 'day', 'amt'], 'gray', true) +
      FF_ROWS.map(function (r, i) { return row('ff-r' + i, 28, 70 + i * 25, 276, FF_COLS, ['<b>' + r[0] + '</b>', FF_DAYS[r[1]], String(r[2])], 'blue'); }).join('') +
      ffCard('ff-f0', 332, 144, 'CSV', 'id,day,amt<br>1,2026-12-01,1200', FF_CSV + ' bytes', 'blue') +
      ffCard('ff-f1', 488, 144, 'JSON Lines', '{"id": 1, "day":<br>&nbsp;"2026-12-01", …}', FF_JSONL + ' bytes', 'purple') +
      ffCard('ff-f2', 644, 140, 'Columnar', 'amt: 1200 800 …<br>day: 12-01 ×3 …', 'typed, packed', 'green') +
      I('ff-lay', 332, 124, '<span class="region-l">on disk · one square = one value</span>', { w: 452, h: 152, cls: 'region hidden' }) +
      I('ff-rl', 344, 154, 'rows', { w: 46, cls: 'label hidden' }) +
      FF_ROWS.map(function (r, i) {
        return range(3).map(function (f) { return ffSq('ff-q' + i + '-' + f, 396 + i * FF_G + f * 14, 156, 'gray'); }).join('');
      }).join('') +
      ['id', 'day', 'amt'].map(function (n, f) {
        return I('ff-cl' + f, 344, 190 + f * 26, n, { w: 46, cls: 'label hidden' }) +
          FF_ROWS.map(function (r, i) { return ffSq('ff-k' + f + '-' + i, 396 + i * 22, 192 + f * 26, 'gray'); }).join('');
      }).join('') +
      I('ff-cnt', 16, 288, '<div class="hd">SUM(amt) · values read</div>' +
        '<div class="den-a-kv"><i>row file</i>' + hl('ff-c0', '–', '', 'b') + '</div>' +
        '<div class="den-a-kv"><i>columnar</i>' + hl('ff-c1', '–', '', 'b') + '</div>' +
        '<div class="den-a-kv"><i>columnar + 1 partition</i>' + hl('ff-c2', '–', '', 'b') + '</div>', { w: 300, cls: 'card amber hidden' }) +
      FF_DAYS.map(function (d, k) {
        return I('ff-p' + k, 332 + k * 156, 290, '<div class="den-a-fd">📁 day=' + d + '/</div><div class="den-a-fs">part-0 · ' + FF_PER[k] + ' rows</div>',
          { w: 140, h: 58, cls: 'den-a-folder blue hidden' });
      }).join('') +
      note('ff-nt', 332, 124, 452, 'Pick the partition key by <b>how people filter</b>. By day is common. By order id would create thousands of tiny files — and many tiny files are slow to list and open.', 'amber') +
      moral('ff-moral', 398, 'Store data the way it will be read'),
    steps: [
      { line: [2, 3], say: 'Eight orders. The same rows can be written to disk in very different ways — and that choice decides how fast every later query is.', run: function (a) {
        a.show('ff-tb ff-h');
        ffRows.forEach(function (id, i) { a.later(90 * i, function () { a.show(id); }); });
      }, wait: 2800 },
      { line: [4, 5, 6, 7, 8, 9, 15], say: '<b>CSV</b>: a header once, then plain text. Small — <b>' + FF_CSV + ' bytes</b> — and easy to read, but it has no types: “1200” is text until someone parses it.', run: function (a) {
        a.show('ff-f0');
      }, wait: 3200 },
      { line: [11, 12, 13, 16], say: '<b>JSON Lines</b>: one object per line. Numbers keep their type and nested fields fit, but every key is repeated: <b>' + FF_JSONL + ' bytes</b>.', run: function (a) {
        a.show('ff-f1');
      }, wait: 3000 },
      { line: [4, 11], say: 'Both are <b>row</b> formats: the values of one order sit together. To compute SUM(amt), a reader must scan all ' + FF_ROWS.length + ' × 3 = <b>' + FF_V.row + '</b> values.', run: function (a) {
        a.show('ff-lay ff-rl'); a.show(ffRowSq); tone(a, ffRowSq, 'amber');
        a.show('ff-cnt'); ffCount(a, 0, String(FF_V.row));
      }, wait: 3200 },
      { line: [17, 18, 19, 20], say: '<b>Columnar</b> formats such as Parquet store each column together, with types and compression. SUM(amt) reads only the amt column: <b>' + FF_V.col + '</b> values.', run: function (a) {
        a.show('ff-f2');
        ['ff-cl0', 'ff-cl1', 'ff-cl2'].forEach(function (id) { a.show(id); });
        a.show(ffColSq);
        tone(a, ffColSq, 'gray');
        tone(a, ffColSq.filter(function (id) { return id.indexOf('ff-k2-') === 0; }), 'green');
        ffCount(a, 1, String(FF_V.col));
      }, wait: 3400 },
      { line: [21, 22, 23, 24], say: '<b>Partition</b> the files by day: one folder per day, named <b>day=2026-12-01</b> and so on. The folder name works like a filter that costs nothing to check.', run: function (a) {
        FF_DAYS.forEach(function (d, k) { a.later(150 * k, function () { a.show('ff-p' + k); }); });
        ffRows.forEach(function (id, i) { tone(a, id, ['blue', 'purple', 'amber'][FF_ROWS[i][1]]); });
      }, wait: 3200 },
      { line: [25, 26], say: 'A query for 2026-12-02 opens <b>1 folder of 3</b> and reads just <b>' + FF_V.part + '</b> values: revenue ' + FF_REV + '. Skipping folders is called <b>partition pruning</b>.', run: function (a) {
        FF_DAYS.forEach(function (d, k) { if (k === FF_PICK) { tone(a, 'ff-p' + k, 'green'); a.add('ff-p' + k, 'glow'); } else a.add('ff-p' + k, 'dim'); });
        ffRows.forEach(function (id, i) { if (FF_ROWS[i][1] !== FF_PICK) a.add(id, 'dim'); });
        ffCount(a, 2, FF_V.part + ' → ' + FF_REV);
      }, wait: 3400 },
      { line: [21, 24], say: 'Choose the partition key by <b>how people filter</b>. Too fine a key gives many tiny files, which are slow — a classic pipeline mistake.', run: function (a) {
        a.rm('ff-p' + FF_PICK, 'glow');
        a.hide(['ff-lay', 'ff-rl', 'ff-cl0', 'ff-cl1', 'ff-cl2'].concat(ffRowSq, ffColSq));
        a.show('ff-nt');
      }, wait: 3400 },
      { line: [17, 25], say: 'Write data in the shape it will be read: columns for analytics, partitions for the filters people use.', run: function (a) {
        a.show('ff-moral');
      }, wait: 3600 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pipelines': {
      facts: [
        ['Extract', 'Read from a source — files, an app database, an API — without changing it'],
        ['Transform', 'Apply rules: types, units, filters, joins, business definitions'],
        ['Load', 'Write the result to a target such as a warehouse table, then commit'],
        ['Batch vs streaming', 'Batch runs on a schedule over a chunk of data (a day, an hour); streaming handles events as they arrive']
      ],
      pitfalls: [
        'Dropping bad rows silently. Count them, log them, and alert when the reject rate jumps.',
        'Storing money as floats. Use integer cents or a decimal type so totals add up exactly.',
        'A pipeline that only works when one person runs it from a laptop. Put it on a scheduler with logs.'
      ],
      uses: [
        'Nightly loads from an app database into a reporting warehouse.',
        'Collecting CSV exports from partners into one clean table.',
        'Feeding the same clean tables to dashboards, finance reports and ML models.'
      ],
      interview: [
        { q: 'What makes a script a pipeline?', a: 'It runs automatically on a schedule, does the same steps every time, is safe to run again, and reports what it did (rows read, loaded and rejected) so failures are noticed.' },
        { q: 'Why log row counts at every stage?', a: 'They are the cheapest quality check. If read ≠ loaded + rejected, rows were lost or duplicated. Sudden changes in counts also reveal upstream problems early.' },
        { q: 'Where would you put validation in a pipeline?', a: 'As early as possible after extract, so bad data is stopped before it reaches tables people use. Rejected rows go to a quarantine table with a reason, not into the bin.' }
      ]
    },

    'etl-elt': {
      facts: [
        ['ETL', 'Extract → Transform (outside the warehouse) → Load the result'],
        ['ELT', 'Extract → Load raw data → Transform inside the warehouse, usually with SQL'],
        ['Layers', 'A common ELT layout: raw (as loaded) → staging (typed, renamed) → marts (business tables)'],
        ['Why ELT grew', 'Cloud warehouses made storage cheap and SQL compute easy to scale']
      ],
      pitfalls: [
        'Keeping raw data that holds personal information with weaker access rules than the final tables.',
        'Letting dozens of unreviewed SQL transforms pile up in the warehouse with no tests or owners.',
        'Throwing away raw data in ETL and then discovering a rule was wrong months later.'
      ],
      uses: [
        'ELT: product analytics, where definitions change often and history must be recomputed.',
        'ETL: masking or dropping personal data before it leaves a regulated system.',
        'Hybrid: light cleaning on the way in, heavy business logic in the warehouse.'
      ],
      interview: [
        { q: 'When would you choose ETL over ELT?', a: 'When data must be filtered or masked before it lands (privacy rules), when the target cannot run heavy transforms, or when the raw data is huge and only a small summary is needed.' },
        { q: 'What is the main benefit of keeping raw data?', a: 'You can re-run transforms when a rule or bug fix changes, without going back to a source that may no longer have the history.' },
        { q: 'How do you keep ELT transforms maintainable?', a: 'Version them in Git, organise them in layers, give each model an owner, and add tests such as not-null, unique keys and row-count checks.' }
      ]
    },

    'file-formats': {
      facts: [
        ['CSV', 'Plain text, header row, no types or nesting; easy to read, easy to break (commas, quotes, encodings)'],
        ['JSON Lines', 'One JSON object per line; keeps numbers and nesting, repeats every key'],
        ['Parquet / ORC', 'Columnar, typed and compressed; readers fetch only the columns and row groups they need'],
        ['Hive-style partitions', 'Folders like <code>day=2026-12-02/</code>; engines skip folders that cannot match the filter']
      ],
      pitfalls: [
        'Partitioning by a high-cardinality key (user id, order id) and creating millions of tiny files.',
        'Filtering on a column that is not the partition key and expecting pruning.',
        'Reading CSV without fixing types, so “007” becomes 7 and dates become text.'
      ],
      uses: [
        'Landing raw exports as CSV or JSON Lines, then converting to Parquet for analysis.',
        'Data lakes and lakehouses: Parquet files partitioned by date in object storage.',
        'Cutting query cost: many engines charge by bytes scanned, so pruning saves money.'
      ],
      interview: [
        { q: 'Why are columnar formats faster for analytics?', a: 'Analytic queries read a few columns of many rows. Columnar files store each column together, so the reader skips the other columns, and similar values compress well.' },
        { q: 'What is partition pruning?', a: 'When a query filters on the partition key, the engine reads only the matching folders and never opens the rest.' },
        { q: 'How do you choose a partition key?', a: 'Use a column that most queries filter on, with a moderate number of values, so each partition holds a healthy amount of data — often the event date.' }
      ]
    }
  });
})();
