/* Data Engineering track — real-world lessons (level 'pro'): building a small sales warehouse,
 * a safe backfill, late & duplicate events. Stage is 800 x 450 px. Step `line` numbers are
 * 0-indexed lines of `code`. Every number on stage is computed from the fixed data below and
 * checked (throws if it drifts); every step sets its end state, so fast-forward lands on the same
 * picture as playback. Styles: realworld.css + the shared den-b-* pieces in advanced.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var P = 'den-b-';
  var q = function (s) { return String(s).trim().split(/\s+/).map(function (x) { return P + x; }).join(' '); };
  var must = function (ok, what) { if (!ok) throw new Error('data-engineering realworld: ' + what); };
  var sum = function (xs) { return xs.reduce(function (t, v) { return t + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var field = function (label, id) { return '<div class="field"><i>' + label + '</i><b id="' + P + id + '">–</b></div>'; };
  var ROWST = 'den-b-scan den-b-ok den-b-bad den-b-warn den-b-gone den-b-skip';

  /* small table (same geometry as advanced.js): ids <id>-r<k>, <id>-r<k>-c<j>, <id>-tn */
  var tbl = function (id, x, y, name, cols, rows, o) {
    o = o || {};
    var w = sum(cols.map(function (c) { return c[1]; }));
    var h = '<div class="den-b-tn" id="' + id + '-tn">' + name + '</div>';
    h += '<div class="den-b-tr den-b-th">' + cols.map(function (c) {
      return '<span class="den-b-td" style="width:' + c[1] + 'px">' + c[0] + '</span>';
    }).join('') + '</div>';
    rows.forEach(function (r, k) {
      var rid = id + '-r' + k;
      h += '<div class="den-b-tr ' + (o.rowCls || '') + '" id="' + rid + '">' + r.map(function (v, j) {
        return '<span class="den-b-td" id="' + rid + '-c' + j + '" style="width:' + cols[j][1] + 'px">' + v + '</span>';
      }).join('') + '</div>';
    });
    return I(id, x, y, h, { w: w + 3, cls: 'den-b-tbl ' + (o.cls || '') });
  };

  var S = [];

  /* ======================= 1. Case: a sales warehouse ======================= */
  var SW_RAW = [['o1', '03-01', 'P1', '1200'], ['o2', '03-01', 'P2', '800'], ['o2', '03-01', 'P2', '800'],
    ['o3', '03-02', 'P9', '500'], ['o4', '03-02', 'P1', '1200'], ['o5', '03-02', 'P3', '650']];
  var SW_DIM = { P1: 1, P2: 2, P3: 3 }, SW_LATEKEY = 4;            /* P9 arrives the next day as key 4 */
  var SW_STG = [], swSeen = {};
  SW_RAW.forEach(function (r) {
    var s = { o: r[0], d: r[1], p: r[2], amt: parseInt(r[3], 10) };
    if (swSeen[r[0]] !== undefined) SW_STG[swSeen[r[0]]] = s; else { swSeen[r[0]] = SW_STG.length; SW_STG.push(s); }
  });
  var SW_FACT = SW_STG.map(function (s) { return { o: s.o, d: s.d, key: SW_DIM[s.p] || -1, amt: s.amt }; });
  var SW_RAWSUM = sum(SW_RAW.map(function (r) { return parseInt(r[3], 10); }));
  var SW_STGSUM = sum(SW_STG.map(function (s) { return s.amt; }));
  var SW_FSUM = sum(SW_FACT.map(function (f) { return f.amt; }));
  var SW_INNER = sum(SW_FACT.filter(function (f) { return f.key > 0; }).map(function (f) { return f.amt; }));
  var SW_UNK = range(SW_FACT.length).filter(function (k) { return SW_FACT[k].key === -1; });
  var SW_DUP = [1, 2];                                              /* raw rows of the re-exported order */
  var SW_DAYS = ['03-01', '03-02'];
  var SW_DAY = SW_DAYS.map(function (d) { return sum(SW_FACT.filter(function (f) { return f.d === d; }).map(function (f) { return f.amt; })); });
  must(SW_STG.length === 5 && SW_RAWSUM === 5150 && SW_STGSUM === 4350 && SW_FSUM === SW_STGSUM &&
    SW_INNER === 3850 && SW_UNK.join() === '2' && SW_DAY.join() === '2000,2350' &&
    SW_RAW[SW_DUP[0]][0] === SW_RAW[SW_DUP[1]][0], 'sales warehouse data');
  var swKey = function (k) { return k === -1 ? '−1 unknown' : '' + k; };

  S.push({
    level: 'pro', id: 'de-sales-warehouse', title: 'Case: Building a Sales Warehouse', pillar: 'Warehouse', file: 'build_sales.py',
    tag: 'Hanami Goods wants daily revenue. Build it in <b>layers</b> — raw, staging, mart — with an <b>unknown member</b> for missing products and a <b>reconciliation</b> check before anything is published.',
    code: [
      'raw = read_csv("pos_03-02.csv")  # as is',
      '# 1. staging: types, one row per order',
      'stg = {}',
      'for r in raw:',
      '    stg[r["order"]] = {        # dedupe',
      '        "date": r["date"],',
      '        "product": r["product"],',
      '        "amount": int(r["amount"])}',
      '# 2. mart: look up dimension keys',
      'PRODUCT = {"P1": 1, "P2": 2, "P3": 3}',
      'fact = []',
      'for oid, s in stg.items():',
      '    # an inner join would drop o3 (P9)',
      '    key = PRODUCT.get(s["product"], -1)',
      '    fact.append((oid, s["date"], key,',
      '                 s["amount"]))',
      '# 3. reconcile before publishing',
      'assert len(fact) == len(stg)',
      'total = sum(f[3] for f in fact)',
      'assert total == sum(',
      '    s["amount"] for s in stg.values())',
      'unknown = [f for f in fact if f[2] == -1]',
      'if unknown: open_ticket(unknown)',
      '# later: P9 -> key 4; repoint -1 rows'
    ].join('\n'),
    html: svg() +
      tbl(P + 'wh-raw', 16, 50, 'raw · as delivered', [['order', 52], ['date', 54], ['product', 58], ['amount', 62]],
        SW_RAW.map(function (r) { return [r[0], r[1], r[2], '"' + r[3] + '"']; }), { cls: 'gray hidden' }) +
      tbl(P + 'wh-stg', 262, 50, 'staging · cleaned', [['order', 52], ['date', 54], ['product', 58], ['amount', 54]],
        SW_STG.map(function (s) { return [s.o, s.d, s.p, '' + s.amt]; }), { cls: 'blue hidden' }) +
      tbl(P + 'wh-fact', 504, 50, 'mart · fact_sales', [['order', 52], ['date', 54], ['product_key', 96], ['amount', 56]],
        SW_FACT.map(function (f) { return [f.o, f.d, swKey(f.key), '' + f.amt]; }), { cls: 'green hidden' }) +
      I(P + 'wh-dim', 262, 246, '<div class="hd">dim_product keys</div>' +
        '<div class="den-b-code">P1 → 1 · P2 → 2 · P3 → 3</div>' +
        '<div class="den-b-code" id="' + P + 'wh-dim2">anything else → −1 (unknown)</div>', { w: 222, cls: 'card purple hidden' }) +
      I(P + 'wh-n1', 16, 270, '<div class="hd">if you just add up raw</div>' + field('sum of amount', 'wh-n1v'), { w: 228, cls: 'card red hidden' }) +
      I(P + 'wh-n2', 16, 270, '<div class="hd">with an inner join</div>' + field('revenue', 'wh-n2v') + field('lost', 'wh-n2l'), { w: 228, cls: 'card red hidden' }) +
      I(P + 'wh-rep', 16, 270, '<div class="hd">report · revenue by day</div>' +
        SW_DAYS.map(function (d, i) { return field(d, 'wh-d' + i); }).join(''), { w: 228, cls: 'card green hidden' }) +
      I(P + 'wh-chk', 504, 246, '<div class="hd">reconcile before publishing</div>' +
        field('rows stg = fact', 'wh-c0') + field('revenue stg = fact', 'wh-c1') + field('unknown products', 'wh-c2'),
      { w: 280, cls: 'card gray hidden' }) +
      moral('wh-moral', 404, 'Keep raw, clean in staging, publish only what reconciles'),
    steps: [
      { line: 0, say: 'Hanami Goods’ shop tills export a CSV every night. Step one: land it in a <b>raw</b> layer <b>exactly as delivered</b>, so any later fix can be replayed from it.', run: function (a) {
        a.show(P + 'wh-raw');
      }, wait: 2800 },
      { line: 0, say: 'Raw data is messy: order o2 appears <b>twice</b> (the till re-sent it) and amounts are text. Adding it up gives <b>' + fmt(SW_RAWSUM) + '</b> — already wrong.', run: function (a) {
        SW_DUP.forEach(function (k) { a.add(P + 'wh-raw-r' + k, 'den-b-bad'); });
        a.show(P + 'wh-n1');
        a.text(P + 'wh-n1v', fmt(SW_RAWSUM) + ' ✕');
      }, wait: 3000 },
      { line: [1, 2, 3, 4, 5, 6, 7], say: '<b>Staging</b> fixes types and keeps <b>one row per order</b> (the dict key dedupes). ' + SW_RAW.length + ' raw rows become <b>' + SW_STG.length + '</b>; revenue <b>' + fmt(SW_STGSUM) + '</b>.', run: function (a) {
        a.rm(q(SW_DUP.map(function (k) { return 'wh-raw-r' + k; }).join(' ')), 'den-b-bad');
        a.add(P + 'wh-raw-r' + SW_DUP[1], 'den-b-gone');
        a.hide(P + 'wh-n1');
        a.send(P + 'wh-raw', P + 'wh-stg', 'clean');
        a.later(500, function () { a.show(P + 'wh-stg'); });
      }, wait: 3000 },
      { line: [8, 9], say: 'The mart uses the <b>product dimension</b> from the modelling lesson: each code maps to a surrogate key. Today’s file has <b>P9</b>, a new kettle not in the dimension yet.', run: function (a) {
        a.show(P + 'wh-dim');
        a.add(P + 'wh-stg-r' + SW_UNK[0], 'den-b-warn');
      }, wait: 3000 },
      { line: [11, 12], say: 'An <b>inner join</b> to the dimension would quietly drop o3: revenue <b>' + fmt(SW_INNER) + '</b>, ' + fmt(SW_STGSUM - SW_INNER) + ' missing, and no error anywhere.', run: function (a) {
        a.show(P + 'wh-n2');
        a.text(P + 'wh-n2v', fmt(SW_INNER) + ' ✕');
        a.text(P + 'wh-n2l', 'o3 · ' + fmt(SW_STGSUM - SW_INNER));
        a.flash(P + 'wh-n2', 'shake');
      }, wait: 3200 },
      { line: [13, 14, 15], say: 'Instead, an unmatched code gets the <b>unknown member</b> key −1. Every order stays in <code>fact_sales</code>; only its product label is “unknown” for now.', run: function (a) {
        a.hide(P + 'wh-n2');
        a.show(P + 'wh-fact');
        SW_UNK.forEach(function (k) { a.add(P + 'wh-fact-r' + k, 'den-b-warn'); a.add(P + 'wh-fact-r' + k + '-c2', 'den-b-hl'); });
      }, wait: 3000 },
      { line: [16, 17, 18, 19, 20], say: 'Before publishing, <b>reconcile</b> the layers: ' + SW_FACT.length + ' fact rows = ' + SW_STG.length + ' staging rows, and revenue ' + fmt(SW_FSUM) + ' = ' + fmt(SW_STGSUM) + '. If either fails, the job stops.', run: function (a) {
        a.show(P + 'wh-chk');
        a.text(P + 'wh-c0', SW_FACT.length + ' = ' + SW_STG.length + ' ✓');
        a.text(P + 'wh-c1', fmt(SW_FSUM) + ' ✓');
        a.text(P + 'wh-c2', '–');
        tone(a, P + 'wh-chk', 'green');
      }, wait: 3200 },
      { line: [21, 22, 23], say: 'One unknown product opens a ticket. Next day P9 arrives as key <b>' + SW_LATEKEY + '</b>, and the −1 rows are <b>repointed</b> — a late-arriving dimension, fixed without losing money.', run: function (a) {
        a.text(P + 'wh-c2', SW_UNK.length + ' → ticket ⚠');
        a.later(900, function () {
          a.text(P + 'wh-dim2', 'P9 → ' + SW_LATEKEY + ' (added next day)');
          SW_UNK.forEach(function (k) {
            a.set(P + 'wh-fact-r' + k + '-c2', '' + SW_LATEKEY);
            a.rm(P + 'wh-fact-r' + k, 'den-b-warn'); a.add(P + 'wh-fact-r' + k, 'den-b-ok');
          });
          a.text(P + 'wh-c2', '0 ✓');
          a.rm(P + 'wh-stg-r' + SW_UNK[0], 'den-b-warn');
        });
      }, wait: 3400 },
      { line: [16, 18], say: 'Only now does the report read from the mart: <b>' + fmt(SW_DAY[0]) + '</b> on ' + SW_DAYS[0] + ' and <b>' + fmt(SW_DAY[1]) + '</b> on ' + SW_DAYS[1] + ' — numbers the shop can trust.', run: function (a) {
        a.show(P + 'wh-rep');
        SW_DAYS.forEach(function (d, i) { a.text(P + 'wh-d' + i, fmt(SW_DAY[i])); });
        a.send(P + 'wh-fact', P + 'wh-rep', 'SUM', 'ok');
      }, wait: 3000 },
      { line: [0, 16], say: 'Each layer has one job, and a check sits between them.', run: function (a) {
        a.show(P + 'wh-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Case: a safe backfill ======================= */
  var BF_DAYS = ['05-01', '05-02', '05-03', '05-04', '05-05', '05-06'];
  var BF_OK = [5200, 4800, 6100, 5900, 6300, 5000];                 /* revenue rebuilt from raw */
  var BF_ROWS = [120, 110, 140, 135, 150, 115];
  var BF_BUG = [2, 3, 4];                                            /* discount applied twice */
  var BF_OLD = BF_OK.map(function (v, k) { return BF_BUG.indexOf(k) >= 0 ? Math.round(v * 0.8) : v; });
  var BF_NAIVE = BF_OLD[2] + BF_OK[2], BF_NROWS = BF_ROWS[2] * 2;
  var BF_TOT0 = sum(BF_OLD), BF_TOT1 = sum(BF_OK);
  var BF_MAX = 11000, BF_H = 150;
  must(BF_OLD.slice(2, 5).join() === '4880,4720,5040' && BF_NAIVE === 10980 && BF_NROWS === 280 &&
    BF_TOT0 === 29640 && BF_TOT1 === 33300 && BF_NAIVE <= BF_MAX, 'backfill data');
  var BF_X = function (k) { return 40 + k * 124; };
  var bfBar = function (a, k, v, rows, t) {
    a.css(P + 'bf-b' + k + 'f', 'height', Math.round(v / BF_MAX * BF_H) + 'px');
    a.text(P + 'bf-b' + k + 'v', fmt(v));
    a.text(P + 'bf-r' + k, rows + ' rows');
    tone(a, P + 'bf-b' + k, t);
  };
  var bfLog = function (a, n) { BF_BUG.forEach(function (k, i) { a[i < n ? 'show' : 'hide'](P + 'bf-l' + i); }); };
  var bfAudit = function (a, k) {
    a.text(P + 'bf-ah', 'audit ' + BF_DAYS[k] + ' before publish');
    a.text(P + 'bf-a0', BF_ROWS[k] + ' = ' + BF_ROWS[k] + ' ✓');
    a.text(P + 'bf-a1', fmt(BF_OK[k]) + ' = ' + fmt(BF_OK[k]) + ' ✓');
    a.text(P + 'bf-a2', 'delete + insert, 1 tx');
  };

  S.push({
    level: 'pro', id: 'de-backfill', title: 'Case: A Safe Backfill', pillar: 'Backfill', file: 'backfill.py',
    tag: 'A bug made three days of revenue wrong. Fix history <b>one partition at a time</b>: rebuild, <b>audit before publishing</b>, swap the partition in one transaction — and make every rerun harmless.',
    code: [
      'def build(day):        # same input ->',
      '    raw = read_raw(day)  # same output',
      '    return [fix(r) for r in raw]',
      '',
      '# wrong: re-run the daily insert job',
      '# warehouse.insert(day, build(day))',
      '# -> a second copy of the whole day',
      '',
      'def audit(day, rows):',
      '    raw = read_raw(day)',
      '    assert len(rows) == len(raw)',
      '    assert revenue(rows) == paid_total(day)',
      '',
      'def backfill(day):',
      '    rows = build(day)',
      '    audit(day, rows)       # before publish',
      '    with warehouse.transaction():',
      '        warehouse.delete(day)   # whole day',
      '        warehouse.insert(day, rows)',
      '',
      'for day in ["05-03", "05-04", "05-05"]:',
      '    backfill(day)           # oldest first',
      '    log("backfilled", day)',
      '# rerun any day: same result (idempotent)'
    ].join('\n'),
    html: svg() +
      I(P + 'bf-t', 16, 10, 'dashboard · revenue per day, May', { cls: 'chip blue hidden' }) +
      I(P + 'bf-bug', 330, 10, 'bug: discount applied twice', { cls: 'chip red hidden' }) +
      I(P + 'bf-plan', 560, 10, 'backfill 05-03 → 05-05', { cls: 'chip amber hidden' }) +
      BF_DAYS.map(function (d, k) {
        return I(P + 'bf-b' + k, BF_X(k), 46, '<b class="den-b-cv" id="' + P + 'bf-b' + k + 'v">–</b><i class="den-b-fill" id="' + P + 'bf-b' + k + 'f"></i>',
          { w: 84, h: 180, cls: 'den-b-col blue hidden' }) +
          I(P + 'bf-d' + k, BF_X(k), 230, d, { w: 84, cls: 'den-b-tick den-b-dday hidden' }) +
          I(P + 'bf-r' + k, BF_X(k), 247, BF_ROWS[k] + ' rows', { w: 84, cls: 'den-b-tick hidden' });
      }).join('') +
      I(P + 'bf-base', 30, 226, '', { w: 740, h: 2, cls: 'den-b-base hidden' }) +
      I(P + 'bf-log', 16, 276, '<div class="hd">backfill log</div><div class="den-b-chips">' +
        BF_BUG.map(function (k, i) { return '<span class="den-b-lc hidden" id="' + P + 'bf-l' + i + '">' + BF_DAYS[k] + ' ✓</span>'; }).join('') +
        '</div><div class="den-b-ol hidden" id="' + P + 'bf-rr">rerun 05-04 → <b>' + fmt(BF_OK[3]) + '</b> again, ' + BF_ROWS[3] + ' rows</div>',
      { w: 372, cls: 'card gray hidden' }) +
      I(P + 'bf-aud', 404, 276, '<div class="hd" id="' + P + 'bf-ah">audit</div>' +
        field('rows: new = raw', 'bf-a0') + field('revenue = source', 'bf-a1') + field('publish', 'bf-a2'), { w: 380, cls: 'card green hidden' }) +
      I(P + 'bf-sum', 404, 276, '<div class="hd">note to finance</div>' +
        field('May 1–6 before', 'bf-s0') + field('after backfill', 'bf-s1') + field('difference', 'bf-s2'), { w: 380, cls: 'card blue hidden' }) +
      moral('bf-moral', 408, 'Backfill by partition: rebuild, audit, swap — safe to rerun'),
    steps: [
      { line: 0, say: 'Hanami Goods’ dashboard shows revenue per day, one <b>partition</b> per day. Analysts notice May 3–5 look low.', run: function (a) {
        a.show(q('bf-t bf-base'));
        BF_DAYS.forEach(function (d, k) { a.show(q('bf-b' + k + ' bf-d' + k + ' bf-r' + k)); bfBar(a, k, BF_OLD[k], BF_ROWS[k], 'blue'); });
      }, wait: 2800 },
      { line: [0, 1, 2], say: 'The cause: a release applied the discount <b>twice</b> on those days, so they are 20% too low. The code is fixed today — but the stored partitions are still wrong.', run: function (a) {
        a.show(q('bf-bug bf-plan'));
        BF_BUG.forEach(function (k) { tone(a, P + 'bf-b' + k, 'red'); });
      }, wait: 3200 },
      { line: [4, 5, 6], say: 'Tempting shortcut: re-run the normal daily <b>insert</b> for May 3. It <b>adds</b> a second copy: ' + BF_NROWS + ' rows and <b>' + fmt(BF_NAIVE) + '</b>. Now the day is worse.', run: function (a) {
        bfBar(a, 2, BF_NAIVE, BF_NROWS, 'red');
        a.flash(P + 'bf-b2', 'shake');
      }, wait: 3200 },
      { line: [13, 16, 17, 18], say: 'Restore May 3 and use a <b>partition overwrite</b>: delete the whole day and insert the rebuilt rows <b>in one transaction</b>. Readers see the old day or the new day, never half.', run: function (a) {
        bfBar(a, 2, BF_OLD[2], BF_ROWS[2], 'red');
        a.add(P + 'bf-b2', 'glow');
      }, wait: 3200 },
      { line: [8, 9, 10, 11, 14, 15], say: '<b>Audit before publishing</b>: the rebuilt May 3 has ' + BF_ROWS[2] + ' rows like raw, and revenue ' + fmt(BF_OK[2]) + ' matches the payment source. Only then swap it in.', run: function (a) {
        a.show(q('bf-aud bf-log'));
        bfAudit(a, 2);
        a.later(600, function () { a.rm(P + 'bf-b2', 'glow'); bfBar(a, 2, BF_OK[2], BF_ROWS[2], 'green'); bfLog(a, 1); });
      }, wait: 3400 },
      { line: [20, 21, 22], say: 'Then May 4 and May 5, <b>oldest first</b>, one partition per run. If anything fails, the job stops with the earlier days already correct.', run: function (a) {
        [3, 4].forEach(function (k, i) {
          a.later(i * 800, function () { bfAudit(a, k); bfBar(a, k, BF_OK[k], BF_ROWS[k], 'green'); bfLog(a, i + 2); });
        });
      }, wait: 3400 },
      { line: 23, say: 'Someone re-runs May 4 by mistake. Overwrite gives the same <b>' + fmt(BF_OK[3]) + '</b> and ' + BF_ROWS[3] + ' rows — the backfill is <b>idempotent</b>, the same idea as the incremental-loads lesson, applied to history.', run: function (a) {
        a.show(P + 'bf-rr');
        a.flash(P + 'bf-b3', 'pulse');
      }, wait: 3400 },
      { line: [10, 11], say: 'Check the whole range against finance: May 1–6 now adds up to <b>' + fmt(BF_TOT1) + '</b>, up from ' + fmt(BF_TOT0) + '.', run: function (a) {
        a.hide(P + 'bf-aud'); a.show(P + 'bf-sum');
        a.text(P + 'bf-s0', fmt(BF_TOT0));
        a.text(P + 'bf-s1', fmt(BF_TOT1) + ' ✓');
        a.text(P + 'bf-s2', '+' + fmt(BF_TOT1 - BF_TOT0));
      }, wait: 3000 },
      { line: [20, 22], say: 'Finish by telling people: which days changed, by how much, and why. Rebuild anything built on these days too, such as the monthly table.', run: function (a) {
        a.add(P + 'bf-sum', 'glow');
      }, wait: 3000 },
      { line: [13, 23], say: 'Fix history the way you build it: partition by partition, checked, and safe to run again.', run: function (a) {
        a.rm(P + 'bf-sum', 'glow');
        a.show(P + 'bf-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Case: late & duplicate events ======================= */
  var LE_EV = [['a1', 10, 300], ['a2', 10, 500], ['a2', 10, 500], ['a3', 11, 200],
    ['a4', 11, 400], ['a4', 11, 400], ['a5', 10, 250]];               /* (event id, hour, amount) in arrival order */
  var LE_LATE = 6;                                                     /* a5 arrives after hour 10 was published */
  var LE_HOURS = [10, 11];
  var leTot = function (evs) { var t = {}; evs.forEach(function (e) { t[e[1]] = (t[e[1]] || 0) + e[2]; }); return t; };
  var LE_DUP = [], leSeen = {};
  LE_EV.forEach(function (e, k) { if (leSeen[e[0]]) LE_DUP.push(k); leSeen[e[0]] = true; });
  var LE_NAIVE = leTot(LE_EV.filter(function (e, k) { return k !== LE_LATE; }));
  var LE_UNIQ = LE_EV.filter(function (e, k) { return LE_DUP.indexOf(k) < 0; });
  var LE_V1 = leTot(LE_UNIQ.filter(function (e) { return e[0] !== LE_EV[LE_LATE][0]; }));
  var LE_V2 = leTot(LE_UNIQ);
  var LE_DUPAMT = sum(LE_DUP.map(function (k) { return LE_EV[k][2]; }));
  var LE_NT = LE_NAIVE[10] + LE_NAIVE[11], LE_FIN = LE_V2[10] + LE_V2[11];
  var LE_IDS = 2000000, LE_BYTES = 40, LE_MB = LE_IDS * LE_BYTES / 1e6;
  must(LE_DUP.join() === '2,5' && LE_NAIVE[10] === 1300 && LE_NAIVE[11] === 1000 && LE_NT === 2300 &&
    LE_V1[10] === 800 && LE_V1[11] === 600 && LE_V2[10] === 1050 && LE_FIN === 1650 &&
    LE_DUPAMT === 900 && LE_NT === LE_FIN + LE_DUPAMT - LE_EV[LE_LATE][2] && LE_MB === 80, 'late events data');

  var leSink = function (a, h, v, ver, st, t) {
    var i = LE_HOURS.indexOf(h), r = P + 'le-t-r' + i;
    a.text(r + '-c1', fmt(v)); a.text(r + '-c2', 'v' + ver); a.text(r + '-c3', st);
    a.rm(r, ROWST); if (t) a.add(r, t);
  };
  /* process arrivals 0..k with dedup; returns nothing, sets the picture */
  var leState = function (a, k) {
    var seen = {}, tot = {}, ver = {};
    LE_EV.forEach(function (e, j) {
      if (j > k) return;
      var c = P + 'le-c' + j;
      a.add(c, 'den-b-used');
      if (seen[e[0]]) { a.add(c, 'den-b-dupc'); return; }
      seen[e[0]] = true;
      a.show(P + 'le-id' + j);
      tot[e[1]] = (tot[e[1]] || 0) + e[2]; ver[e[1]] = (ver[e[1]] || 0) + (j === LE_LATE ? 1 : 0);
    });
    LE_HOURS.forEach(function (h) {
      if (tot[h] === undefined) return;
      var late = k >= LE_LATE && h === LE_EV[LE_LATE][1];
      leSink(a, h, tot[h], late ? 2 : 1, late ? 'corrected' : 'provisional', late ? 'den-b-warn' : null);
    });
  };

  S.push({
    level: 'pro', id: 'de-late-events', title: 'Case: Late & Duplicate Events', pillar: 'Streaming', file: 'events.py',
    tag: 'Phones <b>retry</b> (duplicates) and go <b>offline</b> (late events). Dedupe by event id with bounded state, <b>upsert</b> results so late events become corrections, and let a nightly rebuild make the day final.',
    code: [
      'seen = {}          # event_id -> first seen',
      'totals = {}        # hour -> revenue',
      'TTL = 24 * 3600    # keep ids for a day',
      '',
      'def handle(ev, now):',
      '    if ev["id"] in seen:',
      '        return "duplicate"     # a retry',
      '    seen[ev["id"]] = now',
      '    h = ev["hour"]',
      '    totals[h] = totals.get(h, 0) + ev["amt"]',
      '    sink.upsert(h, totals[h])  # key: hour',
      '    return "ok"',
      '',
      'def expire(now):          # bound the state',
      '    for i, t in list(seen.items()):',
      '        if now - t > TTL:',
      '            del seen[i]',
      '',
      '# upsert by hour: a late event becomes',
      '# a correction, not a second row.',
      '# nightly: rebuild days from raw events,',
      '# dedupe again, mark them final.'
    ].join('\n'),
    html: svg() +
      I(P + 'le-al', 16, 15, 'arrives →', { cls: 'label hidden' }) +
      LE_EV.map(function (e, k) {
        return I(P + 'le-c' + k, 76 + k * 98, 8, '<b>' + e[0] + '</b> ' + e[1] + 'h ' + e[2], { w: 90, cls: 'den-b-evc' + (k === LE_LATE ? ' den-b-latec' : '') + ' hidden' });
      }).join('') +
      I(P + 'le-fin', 16, 60, '<div class="hd">finance · payments</div><b class="den-b-big">' + fmt(LE_FIN) + '</b><small class="den-b-sm">yesterday, settled</small>',
        { w: 180, h: 100, cls: 'card green den-b-center hidden' }) +
      I(P + 'le-nv', 212, 60, '<div class="hd">live dashboard (naive)</div>' +
        '<div class="den-b-g2">' + field('10h', 'le-n0') + field('11h', 'le-n1') + '</div>' + field('total', 'le-n2'),
      { w: 300, cls: 'card red hidden' }) +
      I(P + 'le-why', 528, 60, '<div class="hd">why ' + fmt(LE_NT) + ' ≠ ' + fmt(LE_FIN) + '</div>' +
        field('duplicates', 'le-w0') + field('late, dropped', 'le-w1'), { w: 256, cls: 'card amber hidden' }) +
      I(P + 'le-seen', 16, 186, '<div class="hd">seen event ids (state)</div><div class="den-b-chips">' +
        LE_EV.map(function (e, k) { return LE_DUP.indexOf(k) >= 0 ? '' : '<span class="den-b-lc hidden" id="' + P + 'le-id' + k + '">' + e[0] + '</span>'; }).join('') +
        '</div>', { w: 256, h: 92, cls: 'card purple hidden' }) +
      tbl(P + 'le-t', 290, 186, 'sink · revenue by hour (upsert)', [['hour', 60], ['revenue', 84], ['ver', 50], ['status', 120]],
        LE_HOURS.map(function (h) { return [h + 'h', '–', '–', '–']; }), { cls: 'blue hidden' }) +
      I(P + 'le-ttl', 16, 294, '<div class="hd">bounding the state</div>' + field('ids per day', 'le-s0') + field('memory / day', 'le-s1'),
        { w: 256, cls: 'card gray hidden' }) +
      I(P + 'le-night', 290, 298, '<div class="hd">nightly rebuild from raw events</div>' +
        '<div class="den-b-g3">' + field('10h', 'le-b0') + field('11h', 'le-b1') + field('day', 'le-b2') + '</div>',
      { w: 494, cls: 'card green hidden' }) +
      moral('le-moral', 412, 'Dedupe by id, upsert by key, and let a nightly rebuild make it final'),
    steps: [
      { line: [], say: 'TrailMap sells add-ons in its mobile app. Finance says yesterday’s payments were <b>' + fmt(LE_FIN) + '</b>. The live dashboard said <b>' + fmt(LE_NT) + '</b>.', run: function (a) {
        a.show(q('le-al le-fin le-nv'));
        LE_EV.forEach(function (e, k) { a.show(P + 'le-c' + k); });
        a.text(P + 'le-n0', fmt(LE_NAIVE[10])); a.text(P + 'le-n1', fmt(LE_NAIVE[11]));
        a.text(P + 'le-n2', fmt(LE_NT) + ' ✕');
      }, wait: 3000 },
      { line: [], say: 'Two bugs hide each other: phones <b>retried</b> a2 and a4 (+' + fmt(LE_DUPAMT) + '), and a5 came from a phone that was <b>offline</b> — it arrived after hour 10 was closed and was dropped (−' + fmt(LE_EV[LE_LATE][2]) + ').', run: function (a) {
        a.show(P + 'le-why');
        LE_DUP.forEach(function (k) { a.add(P + 'le-c' + k, 'den-b-dupc'); });
        a.add(P + 'le-c' + LE_LATE, 'den-b-hotc');
        a.text(P + 'le-w0', '+' + fmt(LE_DUPAMT) + ' (a2, a4)');
        a.text(P + 'le-w1', '−' + fmt(LE_EV[LE_LATE][2]) + ' (a5)');
      }, wait: 3600 },
      { line: [0, 4, 5, 6, 7], say: 'Fix 1: every event carries a unique <b>event id</b>. Keep the ids you have seen; a retry with a known id is skipped.', run: function (a) {
        a.hide(q('le-nv le-why'));
        a.rm(q(LE_EV.map(function (e, k) { return 'le-c' + k; }).join(' ')), 'den-b-dupc den-b-hotc');
        a.show(q('le-seen le-t'));
        range(LE_LATE).forEach(function (k) { a.later(k * 420, function () { leState(a, k); }); });
      }, wait: 3800 },
      { line: [8, 9, 10], say: 'Totals per hour go to the sink with an <b>upsert</b> keyed by hour: 10h <b>' + fmt(LE_V1[10]) + '</b>, 11h <b>' + fmt(LE_V1[11]) + '</b>. Writing the same hour again overwrites, never adds a row.', run: function (a) {
        leState(a, LE_LATE - 1);
        a.flash(P + 'le-t', 'pulse');
      }, wait: 3200 },
      { line: [9, 10], say: 'Fix 2: a5 (10h, ' + fmt(LE_EV[LE_LATE][2]) + ') arrives at 13:05. The streaming lesson dropped late events; here it becomes a <b>correction</b>: 10h is upserted to <b>' + fmt(LE_V2[10]) + '</b>, version 2.', run: function (a) {
        a.spawn(P + 'le-id' + LE_LATE, P + 'le-c' + LE_LATE);
        leState(a, LE_LATE);
        a.flash(P + 'le-t-r0', 'pulse');
      }, wait: 3400 },
      { line: [2, 13, 14, 15, 16], say: 'The set of seen ids grows forever unless you <b>expire</b> it. At ' + fmt(LE_IDS) + ' events a day × ~' + LE_BYTES + ' bytes, each day of TTL costs about <b>' + LE_MB + ' MB</b>.', run: function (a) {
        a.show(P + 'le-ttl');
        a.text(P + 'le-s0', fmt(LE_IDS));
        a.text(P + 'le-s1', '≈ ' + LE_MB + ' MB');
      }, wait: 3200 },
      { line: [2], say: 'Pick the TTL longer than the longest retry or offline gap you see. A duplicate that arrives after its id expired would slip through — so the stream is fast, but not final.', run: function (a) {
        a.add(P + 'le-ttl', 'glow'); tone(a, P + 'le-ttl', 'amber');
      }, wait: 3200 },
      { line: [20, 21], say: 'Every night a batch job rebuilds yesterday from the raw events, deduped over the whole day: <b>' + fmt(LE_V2[10]) + '</b> + <b>' + fmt(LE_V2[11]) + '</b> = <b>' + fmt(LE_FIN) + '</b>, equal to finance.', run: function (a) {
        a.rm(P + 'le-ttl', 'glow');
        a.show(P + 'le-night');
        a.text(P + 'le-b0', fmt(LE_V2[10])); a.text(P + 'le-b1', fmt(LE_V2[11]));
        a.text(P + 'le-b2', fmt(LE_FIN) + ' ✓');
      }, wait: 3400 },
      { line: [18, 19, 20, 21], say: 'The rebuild <b>upserts</b> the same keys and marks the hours <b>final</b>. Users see “provisional” on today’s hours, so a later change is expected, not alarming.', run: function (a) {
        LE_HOURS.forEach(function (h) { leSink(a, h, LE_V2[h], h === 10 ? 3 : 2, 'final ✓', 'den-b-ok'); });
      }, wait: 3200 },
      { line: [5, 10], say: 'Assume every event can come twice and late; design so that neither changes the answer.', run: function (a) {
        a.show(P + 'le-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'de-sales-warehouse': {
      facts: [
        ['Layers', 'Raw (as delivered, never edited) → staging (typed, deduped, renamed) → mart (facts and dimensions for reports)'],
        ['Unknown member', 'A dimension row with key −1 (“unknown”) so facts with a missing code are kept, not dropped by a join'],
        ['Late-arriving dimension', 'The fact comes before its dimension row; repoint the −1 keys when the row arrives'],
        ['Reconciliation', 'Row counts and sums must match between layers (and with a trusted source) before publishing']
      ],
      pitfalls: [
        'Editing raw files “to fix them”: you lose the ability to replay the pipeline from what was really delivered.',
        'Inner joins from facts to dimensions: every new or misspelled code silently removes revenue.',
        'Deduping on the whole row instead of the business key: a re-sent order with a changed timestamp survives as a duplicate.',
        'Checking only that the job finished: a green run can still publish wrong numbers. Check the data, not just the status.'
      ],
      uses: [
        'Daily sales, orders and inventory marts for a shop or restaurant chain.',
        'Any reporting table that finance compares with its own ledger.',
        'Data platform templates: one raw / staging / mart folder per source system.'
      ],
      interview: [
        { q: 'Why keep a raw layer?', a: 'It is the exact record of what you received. When a transformation bug is found you fix the code and rebuild staging and marts from raw, instead of asking the source to resend data.' },
        { q: 'A fact row references a product that is not in the dimension yet. What do you do?', a: 'Load it with the unknown member key (−1) so totals stay right, raise a ticket or alert, and repoint the key when the dimension row arrives. Never drop the fact.' },
        { q: 'What checks would you run before publishing a mart?', a: 'Row counts between layers, sums of key measures against the previous layer and a trusted source, no null or unknown keys above a threshold, and freshness of the newest record.' }
      ]
    },
    'de-backfill': {
      facts: [
        ['Backfill', 'Re-running a pipeline for past periods, after a bug fix, a new column or a new source'],
        ['Partition overwrite', 'Replace a whole partition (delete + insert, or write elsewhere then swap) in one atomic step'],
        ['Write–audit–publish', 'Write the new data to a hidden place, run checks, and only then make it visible'],
        ['Pure build', 'The build of a day reads only that day’s inputs and has no side effects, so reruns give the same output']
      ],
      pitfalls: [
        'Re-running an append job for old days: every backfilled day is double counted.',
        'Using “now” inside a build (today’s exchange rate, current dimension values) so a backfill gives different numbers than the original run.',
        'Backfilling hundreds of days in one huge job: it competes with daily loads and a failure on day 90 leaves a mess. Go in small, ordered batches.',
        'Forgetting downstream tables (monthly rollups, extracts, ML features) built from the wrong days.'
      ],
      uses: [
        'Fixing history after a transformation bug.',
        'Filling a new column or table for the past two years.',
        'Re-processing data after a late or corrected delivery from a source system.'
      ],
      interview: [
        { q: 'How do you make a daily job safe to backfill?', a: 'Make it build one partition from that day’s inputs only, write by overwriting the whole partition atomically, and avoid “current time” in the logic. Then any day can be rerun any number of times.' },
        { q: 'Why audit before publishing instead of after?', a: 'If checks run after the swap, users can read wrong data in between. Writing to a staging location, checking, then swapping means wrong data is never visible.' },
        { q: 'You must backfill two years. How do you run it?', a: 'In batches of days, oldest first, with limited parallelism so daily jobs are not starved, logging each partition. Validate totals per batch, then rebuild downstream tables and announce the change.' }
      ]
    },
    'de-late-events': {
      facts: [
        ['At-least-once', 'Most queues and mobile SDKs retry until acknowledged, so the same event can arrive twice'],
        ['Idempotency key', 'A unique event id created at the source; the pipeline drops ids it has already seen'],
        ['Dedup state TTL', 'Keep seen ids only as long as retries can happen; memory ≈ events per day × bytes per id × days kept'],
        ['Upsert sink', 'Results keyed by window (e.g. hour) are overwritten, so late events become corrections'],
        ['Provisional vs final', 'Fast streaming numbers are marked provisional until a batch rebuild makes the day final']
      ],
      pitfalls: [
        'Deduping on content (same user, same amount) instead of an event id: two real purchases of the same item merge into one.',
        'Creating the event id on the server instead of the phone: each retry gets a new id and dedup cannot work.',
        'Appending window results to the sink: every correction adds a second row and totals double.',
        'Comparing a provisional dashboard with finance without saying which hours are final.'
      ],
      uses: [
        'Mobile and web analytics events (purchases, page views, sign-ups).',
        'IoT sensors that buffer readings while offline and upload later.',
        'Payment and order events consumed from a message queue with retries.'
      ],
      interview: [
        { q: 'How do you get “exactly-once” results from an at-least-once stream?', a: 'Make the effect idempotent: dedupe by a source-made event id and write results with upserts keyed by the result’s key. Delivery can repeat; the stored answer does not change.' },
        { q: 'How long should you keep seen ids?', a: 'Longer than the longest realistic retry or offline delay (measure it), but bounded because state costs memory. Let a nightly batch catch anything older.' },
        { q: 'Why keep a nightly batch if you have streaming?', a: 'The batch sees the whole day at once, so it catches very late events and duplicates beyond the TTL. It gives final numbers, while streaming gives fast provisional ones.' }
      ]
    }
  });
})();
