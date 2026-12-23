/* Data Engineering track — advanced lessons (level 'adv'): streaming windows & watermarks,
 * data contracts at the pipeline boundary, change data capture. Stage is 800 x 450 px.
 * Step `line` numbers are 0-indexed lines of `code`. Every number on stage is computed from the
 * fixed data below and checked (throws if it drifts); every step sets its end state, so
 * fast-forward lands on the same picture as playback. Styles: advanced.css (every class den-b-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'den-b-';
  /* 'a b c' -> 'den-b-a den-b-b den-b-c' (ids are always built from fixed keys, never display text) */
  var q = function (s) { return String(s).trim().split(/\s+/).map(function (x) { return P + x; }).join(' '); };
  var must = function (ok, what) { if (!ok) throw new Error('data-engineering advanced: ' + what); };
  var sum = function (xs) { return xs.reduce(function (t, v) { return t + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var field = function (label, id) { return '<div class="field"><i>' + label + '</i><b id="' + P + id + '">–</b></div>'; };
  var minus = function (n) { return n < 0 ? '−' + Math.abs(n) : '' + n; };

  /* small table: title 26px, header 22px, rows 26px. ids: <id>-r<k>, <id>-r<k>-c<j>, <id>-tn */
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
  var ROWST = 'den-b-scan den-b-ok den-b-bad den-b-warn den-b-gone den-b-skip';

  var S = [];

  /* ======================= 1. Streaming & windows ======================= */
  var SW_EV = [['e1', 5], ['e2', 22], ['e3', 41], ['e4', 58], ['e5', 67], ['e6', 88],
    ['e7', 95], ['e8', 130], ['e9', 52], ['e10', 150]];          /* (id, event time s) in arrival order */
  var SW_SIZE = 60, SW_LATE = 10, SW_LATE2 = 90;
  var SW_WIN = [0, 60, 120];
  var swRun = function (late) {
    var counts = {}, closed = {}, maxT = 0;
    return SW_EV.map(function (e, k) {
      var w = Math.floor(e[1] / SW_SIZE) * SW_SIZE, st = { k: k, w: w, drop: !!closed[w], emit: [] };
      if (!st.drop) {
        counts[w] = (counts[w] || 0) + 1;
        maxT = Math.max(maxT, e[1]);
        Object.keys(counts).map(Number).sort(function (x, y) { return x - y; }).forEach(function (s) {
          if (!closed[s] && s + SW_SIZE <= maxT - late) { closed[s] = true; st.emit.push([s, counts[s]]); }
        });
      }
      st.maxT = maxT; st.wm = maxT - late;
      st.counts = JSON.parse(JSON.stringify(counts)); st.closed = JSON.parse(JSON.stringify(closed));
      return st;
    });
  };
  var SW1 = swRun(SW_LATE), SW2 = swRun(SW_LATE2);
  var swEmits = function (run) {
    var r = []; run.forEach(function (st) { st.emit.forEach(function (e) { r.push([e[0], e[1], st.k]); }); }); return r;
  };
  var SW1E = swEmits(SW1), SW2E = swEmits(SW2);
  var SW1D = SW1.filter(function (st) { return st.drop; }).map(function (st) { return st.k; });
  var SW2D = SW2.filter(function (st) { return st.drop; }).map(function (st) { return st.k; });
  var SW_SL = [0, 30, 60, 90, 120].map(function (s) {
    return SW_EV.filter(function (e) { return e[1] >= s && e[1] < s + SW_SIZE; }).length;
  });
  var SW_END = SW1[SW_EV.length - 1];
  must(JSON.stringify(SW1E) === '[[0,4,5],[60,3,7]]' && SW1D.join() === '8' &&
    JSON.stringify(SW2E) === '[[0,5,9]]' && SW2D.length === 0 &&
    SW1[4].wm === 57 && SW1[5].wm === 78 && SW1[7].wm === 120 && SW_END.wm === 140 &&
    SW_END.counts[120] === 2 && SW_SL.join() === '5,5,3,2,2', 'streaming data');

  var swX = function (t) { return Math.round(60 + t * 3.8); };
  var SW_DY = [104, 140];
  var swOut = [];   /* output lines: [arrival index, html] */
  SW1E.forEach(function (e) { swOut.push([e[2], 'emit [' + e[0] + ', ' + (e[0] + SW_SIZE) + ') → <b>' + e[1] + '</b> events']); });
  SW1D.forEach(function (k) { swOut.push([k, SW_EV[k][0] + ' (' + SW_EV[k][1] + ' s) → late, <b>dropped</b>']); });
  swOut.sort(function (x, y) { return x[0] - y[0]; });

  var swState = function (a, k) {
    var st = SW1[k];
    SW_EV.forEach(function (e, j) {
      var d = P + 'sw-d' + j;
      if (j <= k) {
        a.show(d); a.add(P + 'sw-c' + j, 'den-b-used');
        tone(a, d, SW1[j].drop ? 'red' : st.closed[SW1[j].w] ? 'green' : 'blue');
      }
    });
    SW_WIN.forEach(function (s, i) {
      a.text(P + 'sw-w' + i + 'c', '' + (st.counts[s] || 0));
      tone(a, P + 'sw-w' + i, st.closed[s] ? 'green' : 'blue');
    });
    a.move(P + 'sw-wm', swX(Math.max(0, st.wm)) - 1, 58);
    a.text(P + 'sw-wml', 'watermark ' + minus(st.wm) + ' s');
    a.text(P + 'sw-f0', st.maxT + ' s');
    a.text(P + 'sw-f1', minus(st.wm) + ' s');
    var cl = SW_WIN.filter(function (s) { return st.closed[s]; });
    a.text(P + 'sw-f2', cl.length ? cl.map(function (s) { return '[' + s + ',' + (s + SW_SIZE) + ')'; }).join(' ') : 'none');
    var dr = SW1D.filter(function (j) { return j <= k; });
    a.text(P + 'sw-f3', dr.length ? dr.map(function (j) { return SW_EV[j][0]; }).join(', ') : 'none');
    swOut.forEach(function (o, i) { if (o[0] <= k) a.show(P + 'sw-o' + i); });
  };
  /* animate arrivals from..to (inclusive); the last call sets the end state */
  var swArrive = function (a, from, to, gap) {
    range(to - from + 1).forEach(function (n) {
      var k = from + n;
      a.later(n * (gap || 520), function () { a.spawn(P + 'sw-d' + k, P + 'sw-c' + k); swState(a, k); });
    });
  };

  S.push({
    level: 'adv', id: 'streaming-windows', title: 'Streaming & Windows', pillar: 'Streaming', file: 'windows.py',
    tag: 'Count a never-ending stream in <b>time windows</b> by <b>event time</b>, and let a <b>watermark</b> decide when a window is complete.',
    code: [
      'EVENTS = [  # (id, event time in s)',
      '    ("e1", 5), ("e2", 22), ("e3", 41),',
      '    ("e4", 58), ("e5", 67), ("e6", 88),',
      '    ("e7", 95), ("e8", 130), ("e9", 52),',
      '    ("e10", 150)]   # in arrival order',
      'SIZE, LATE = 60, 10   # seconds',
      '',
      'def window(t):        # tumbling window',
      '    return t // SIZE * SIZE   # its start',
      '',
      'counts, closed, max_t = {}, set(), 0',
      'for eid, t in EVENTS:',
      '    w = window(t)',
      '    if w in closed:',
      '        print("late, dropped:", eid)',
      '        continue',
      '    counts[w] = counts.get(w, 0) + 1',
      '    max_t = max(max_t, t)',
      '    wm = max_t - LATE     # watermark',
      '    for s in sorted(set(counts) - closed):',
      '        if s + SIZE <= wm:   # all in',
      '            closed.add(s)',
      '            print("emit", s, counts[s])',
      '# emit 0 4 | emit 60 3 | late: e9',
      '# sliding: size 60, a new one every 30 s'
    ].join('\n'),
    html: svg(
      '<path id="' + P + 'sw-ax" class="wire den-b-axis" d="M' + swX(0) + ',206 L' + (swX(180) + 12) + ',206" pathLength="1" marker-end="url(#m-arrow)"/>'
    ) +
      I(P + 'sw-al', 16, 15, 'arrives →', { cls: 'label hidden' }) +
      SW_EV.map(function (e, k) {
        return I(P + 'sw-c' + k, 80 + k * 66, 8, '<b>' + e[0] + '</b> ' + e[1] + 's', { w: 60, cls: 'den-b-evc hidden' });
      }).join('') +
      SW_WIN.map(function (s, i) {
        return I(P + 'sw-w' + i, swX(s) + 2, 62, '<span class="den-b-wl">[' + s + ', ' + (s + SW_SIZE) + ')</span>' +
          '<b class="den-b-wc" id="' + P + 'sw-w' + i + 'c">0</b>', { w: swX(s + SW_SIZE) - swX(s) - 4, h: 138, cls: 'den-b-win blue hidden' });
      }).join('') +
      SW_EV.map(function (e, k) {
        return I(P + 'sw-d' + k, swX(e[1]) - 17, SW_DY[k % 2], e[0], { w: 34, h: 24, cls: 'den-b-dot blue hidden' });
      }).join('') +
      [0, 30, 60, 90, 120, 150, 180].map(function (t) {
        return I(P + 'sw-t' + t, swX(t) - 20, 211, t + ' s', { w: 40, cls: 'den-b-tick hidden' });
      }).join('') +
      I(P + 'sw-wm', swX(0) - 1, 58, '<span class="den-b-wml" id="' + P + 'sw-wml">watermark</span>', { w: 2, h: 150, cls: 'den-b-wm hidden' }) +
      [0, 30, 60, 90, 120].map(function (s, i) {
        return I(P + 'sw-s' + i, swX(s) + 2, 232 + (i % 2) * 24, '[' + s + ', ' + (s + SW_SIZE) + ') · <b>' + SW_SL[i] + '</b>',
          { w: swX(s + SW_SIZE) - swX(s) - 4, h: 20, cls: 'den-b-slide purple hidden' });
      }).join('') +
      I(P + 'sw-st', 16, 288, '<div class="hd">stream state</div><div class="den-b-g2">' +
        field('max event t', 'sw-f0') + field('watermark', 'sw-f1') + field('closed', 'sw-f2') + field('dropped', 'sw-f3') +
        '</div>', { w: 420, cls: 'card blue hidden' }) +
      I(P + 'sw-out', 452, 288, '<div class="hd">emitted results</div>' + swOut.map(function (o, i) {
        return '<div class="den-b-ol hidden" id="' + P + 'sw-o' + i + '">' + o[1] + '</div>';
      }).join(''), { w: 332, cls: 'card green hidden' }) +
      I(P + 'sw-cmp', 16, 288, '<div class="hd">the LATE trade-off for window [0, 60)</div>' +
        '<div class="den-b-cmp"><span>LATE = ' + SW_LATE + ' s</span><span>count <b>' + SW1E[0][1] + '</b></span><span>ready after <b>' +
        (SW1E[0][2] + 1) + '</b> arrivals</span><span>' + SW1D.length + ' dropped (' + SW_EV[SW1D[0]][0] + ')</span></div>' +
        '<div class="den-b-cmp"><span>LATE = ' + SW_LATE2 + ' s</span><span>count <b>' + SW2E[0][1] + '</b></span><span>ready after <b>' +
        (SW2E[0][2] + 1) + '</b> arrivals</span><span>' + SW2D.length + ' dropped</span></div>',
      { w: 768, cls: 'card amber hidden' }) +
      moral('sw-moral', 410, 'Window by event time; the watermark says when a window is done'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'ShopCo’s app streams click events. Each one carries its <b>event time</b>: when the click happened. They do not arrive in that order.', run: function (a) {
        a.show(P + 'sw-al');
        SW_EV.forEach(function (e, k) { a.later(k * 90, function () { a.show(P + 'sw-c' + k); }); });
      }, wait: 2600 },
      { line: [5, 7, 8], say: 'A <b>tumbling window</b> cuts time into fixed, non-overlapping slots: [0, 60), [60, 120), [120, 180). <code>t // 60 * 60</code> gives the slot’s start.', run: function (a) {
        a.draw(P + 'sw-ax');
        a.show(q('sw-t0 sw-t30 sw-t60 sw-t90 sw-t120 sw-t150 sw-t180'));
        a.later(300, function () { a.show(q('sw-w0 sw-w1 sw-w2')); });
      }, wait: 2600 },
      { line: [10, 11, 12, 16, 17], say: 'Events arrive and each one adds 1 to its window’s count. After e5: [0, 60) has <b>' + SW1[4].counts[0] + '</b>, [60, 120) has <b>' + SW1[4].counts[60] + '</b>.', run: function (a) {
        a.show(q('sw-st sw-wm'));
        swArrive(a, 0, 4);
      }, wait: 3400 },
      { line: [17, 18], say: 'But a stream never ends, so when is [0, 60) complete? The <b>watermark</b> = latest event time − allowed lateness = ' + SW1[4].maxT + ' − ' + SW_LATE + ' = <b>' + SW1[4].wm + ' s</b>. Not past 60 yet.', run: function (a) {
        swState(a, 4);
        a.add(P + 'sw-wm', 'den-b-hot');
        a.flash(P + 'sw-f1', 'pulse');
      }, wait: 3200 },
      { line: [19, 20, 21, 22], say: 'e6 (88 s) moves the watermark to <b>' + SW1[5].wm + ' s</b>, past 60. Window [0, 60) is closed and <b>emitted</b> with ' + SW1E[0][1] + ' events.', run: function (a) {
        a.rm(P + 'sw-wm', 'den-b-hot');
        a.show(P + 'sw-out');
        swArrive(a, 5, 5);
        a.later(300, function () { a.add(P + 'sw-w0', 'glow'); });
      }, wait: 3200 },
      { line: [11, 16, 17, 18, 19, 20, 21, 22], say: 'e7 and e8 (130 s) arrive. The watermark reaches <b>' + SW1[7].wm + ' s</b>, so [60, 120) closes with ' + SW1E[1][1] + ' events.', run: function (a) {
        a.rm(P + 'sw-w0', 'glow');
        swArrive(a, 6, 7, 650);
        a.later(700, function () { a.add(P + 'sw-w1', 'glow'); });
      }, wait: 3200 },
      { line: [12, 13, 14, 15], say: 'Now e9 shows up: it happened at <b>52 s</b> (a phone on a slow train). Its window is already closed, so it is <b>dropped</b>. e10 lands in the open window [120, 180).', run: function (a) {
        a.rm(P + 'sw-w1', 'glow');
        swArrive(a, 8, 9, 900);
        a.later(200, function () { a.flash(P + 'sw-d8', 'shake'); });
      }, wait: 3600 },
      { line: 5, say: 'LATE is a trade-off. With 90 s, e9 would count (<b>' + SW2E[0][1] + '</b> instead of ' + SW1E[0][1] + ') but the result waits for <b>' + (SW2E[0][2] + 1) + '</b> arrivals instead of ' + (SW1E[0][2] + 1) + '. Speed or completeness.', run: function (a) {
        a.hide(q('sw-st sw-out'));
        a.show(P + 'sw-cmp');
      }, wait: 3800 },
      { line: 24, say: '<b>Sliding windows</b> overlap: 60 s long, a new one every 30 s, so most events count in two of them. Good for “clicks in the last minute”.', run: function (a) {
        [0, 1, 2, 3, 4].forEach(function (i) { a.later(i * 180, function () { a.show(P + 'sw-s' + i); }); });
      }, wait: 3200 },
      { line: [18, 20], say: 'Group by when it happened, not when it arrived — and pick the lateness you can afford.', run: function (a) {
        a.show(P + 'sw-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Data contracts ======================= */
  var DC_ALLOWED = ['JPY', 'USD'], DC_MAX = 0.20;
  /* rows: [order_id, amount, currency, coupon]; a string amount is the producer's bug on day 2 */
  var DC_D1 = [['o1', 1200, 'JPY', null], ['o2', 800, 'USD', 'SPRING'], ['o3', 950, 'JPY', null],
    ['o4', 400, 'EUR', null], ['o5', 2300, 'JPY', null], ['o6', 650, 'JPY', 'VIP']];
  var DC_D2 = [['o7', '1500', 'JPY', null], ['o8', '700', 'USD', null], ['o9', '980', 'JPY', 'SPRING'],
    ['o10', '420', 'JPY', null], ['o11', '2100', 'USD', null], ['o12', '560', 'JPY', 'VIP']];
  var DC_SPEC = [['order_id', 'string', true], ['amount', 'number', true], ['currency', 'string', true], ['coupon', 'string', false]];
  /* errors as [column index, kind] with kind 0 missing, 1 type, 2 value (labels only for display) */
  var DC_KIND = ['missing', 'type', 'value'];
  var dcErr = function (r) {
    var e = [];
    DC_SPEC.forEach(function (c, j) {
      var v = r[j];
      if (v === null) { if (c[2]) e.push([j, 0]); }
      else if (typeof v !== c[1]) e.push([j, 1]);
    });
    if (DC_ALLOWED.indexOf(r[2]) < 0) e.push([2, 2]);
    return e;
  };
  var dcErrText = function (e) { return DC_SPEC[e[0]][0] + ': ' + DC_KIND[e[1]]; };
  var DC_E1 = DC_D1.map(dcErr), DC_E2 = DC_D2.map(dcErr);
  var dcBad = function (E) { return E.filter(function (e) { return e.length; }).length; };
  var DC_B1 = dcBad(DC_E1), DC_B2 = dcBad(DC_E2);
  var DC_R1 = Math.round(DC_B1 / DC_D1.length * 100), DC_R2 = Math.round(DC_B2 / DC_D2.length * 100);
  must(DC_B1 === 1 && DC_E1[3].length === 1 && DC_E1[3][0].join() === '2,2' && DC_R1 === 17 && DC_R1 <= DC_MAX * 100 &&
    DC_B2 === 6 && DC_R2 === 100 && DC_E2[0][0].join() === '1,1', 'contract data');
  var dcAmt = function (v) { return typeof v === 'string' ? '"' + v + '"' : v.toFixed(1); };
  var dcRow = function (r) { return [r[0], dcAmt(r[1]), r[2], r[3] === null ? 'None' : r[3], '']; };
  var DC_N = DC_D1.length;

  var dcShowBatch = function (a, D) {
    D.forEach(function (r, k) {
      dcRow(r).forEach(function (v, j) { a.text(P + 'dc-t-r' + k + '-c' + j, v); });
      a.rm(P + 'dc-t-r' + k, ROWST);
      a.rm(P + 'dc-t-r' + k + '-c1', 'den-b-errc');
      if (typeof r[1] === 'string') a.add(P + 'dc-t-r' + k + '-c1', 'den-b-errc');
    });
  };
  var dcCheck = function (a, E) {
    E.forEach(function (e, k) {
      a.rm(P + 'dc-t-r' + k, ROWST);
      a.add(P + 'dc-t-r' + k, e.length ? 'den-b-bad' : 'den-b-ok');
      a.text(P + 'dc-t-r' + k + '-c4', e.length ? '✕ ' + dcErrText(e[0]) : '✓ ok');
    });
  };
  var dcBins = function (a, wh, qu, bl) {
    a.text(P + 'dc-b0n', '' + wh); a.text(P + 'dc-b1n', '' + qu); a.text(P + 'dc-b2n', bl ? 'STOP' : '–');
    a[bl ? 'add' : 'rm'](P + 'dc-b2', 'glow');
  };
  var dcBin = function (k, x, t, cls, note) {
    return I(P + 'dc-b' + k, x, 290, '<div class="den-b-bt">' + t + '</div><b class="den-b-bn" id="' + P + 'dc-b' + k + 'n">–</b>' +
      '<small id="' + P + 'dc-b' + k + 's">' + note + '</small>', { w: 152, h: 96, cls: 'den-b-bin ' + cls + ' hidden' });
  };
  var dcLine = function (id, txt, badge, cls) {
    return '<div class="den-b-dl ' + cls + '" id="' + P + id + '"><span id="' + P + id + 't">' + txt + '</span><b id="' + P + id + 'b">' + badge + '</b></div>';
  };

  S.push({
    level: 'adv', id: 'data-contracts', title: 'Data Contracts & Quality Checks', pillar: 'Quality', file: 'contract.py',
    tag: 'A <b>data contract</b> is a written promise from the team that produces data. Check it at the pipeline’s door: <b>quarantine</b> a few bad rows, <b>stop</b> a broken batch, and block breaking changes in CI.',
    code: [
      'CONTRACT = {             # owned by producer',
      '    "order_id": (str, True),',
      '    "amount":   (float, True),',
      '    "currency": (str, True),',
      '    "coupon":   (str, False)}',
      'ALLOWED, MAX_BAD = {"JPY", "USD"}, 0.20',
      'def errors(row):',
      '    errs = []',
      '    for col, (typ, req) in CONTRACT.items():',
      '        v = row.get(col)',
      '        if v is None and req:',
      '            errs.append(col + ": missing")',
      '        elif v is not None:',
      '            if type(v) is not typ:',
      '                errs.append(col + ": type")',
      '    if row.get("currency") not in ALLOWED:',
      '        errs.append("currency: value")',
      '    return errs',
      'def load(rows):',
      '    bad = [r for r in rows if errors(r)]',
      '    if len(bad) / len(rows) > MAX_BAD:',
      '        raise ValueError("contract broken")',
      '    quarantine(bad)        # keep, report',
      '    write([r for r in rows if r not in bad])',
      '# producer CI: breaking diff blocks deploy'
    ].join('\n'),
    html: svg(wire(P + 'dc-wire', 'M236,30 L486,30')) +
      I(P + 'dc-prod', 16, 14, 'Orders service · producer', { cls: 'chip blue hidden' }) +
      I(P + 'dc-cons', 496, 14, 'Analytics pipeline · consumer', { cls: 'chip purple hidden' }) +
      I(P + 'dc-cl', 300, 8, 'contract v1', { w: 120, cls: 'label den-b-center hidden' }) +
      I(P + 'dc-con', 16, 62, '<div class="hd">contract v1 · orders</div>' +
        '<div class="field"><i>order_id</i><b>str · required</b></div>' +
        '<div class="field"><i>amount</i><b>float · required</b></div>' +
        '<div class="field"><i>currency</i><b>JPY | USD</b></div>' +
        '<div class="field"><i>coupon</i><b>str · optional</b></div>', { w: 256, cls: 'card blue hidden' }) +
      I(P + 'dc-diff', 16, 62, '<div class="hd">producer CI · v1 → v2</div>' +
        dcLine('dc-l0', 'amount: float → str', 'BREAKING', 'red') +
        dcLine('dc-l1', '+ channel (optional)', 'safe', 'green') +
        '<div class="den-b-verdict red" id="' + P + 'dc-v">deploy blocked</div>', { w: 256, cls: 'card gray hidden' }) +
      I(P + 'dc-rule', 16, 246, 'MAX_BAD = 20% per batch', { cls: 'chip amber hidden' }) +
      tbl(P + 'dc-t', 290, 62, 'batch · day 1', [['order_id', 70], ['amount', 84], ['currency', 72], ['coupon', 72], ['check', 176]],
        DC_D1.map(dcRow), { cls: 'gray hidden' }) +
      I(P + 'dc-rate', 16, 290, '<div class="hd">batch decision</div>' + field('bad rows', 'dc-r0') + field('decision', 'dc-r1'),
        { w: 256, cls: 'card gray hidden' }) +
      dcBin(0, 290, 'warehouse', 'green', 'rows written') +
      dcBin(1, 452, 'quarantine', 'amber', 'kept for the producer') +
      dcBin(2, 614, 'load', 'red', 'nothing written') +
      moral('dc-moral', 404, 'Agree on the shape, check it at the door, block breaking changes early'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'The Orders team <b>produces</b> order rows; the analytics pipeline <b>consumes</b> them. A <b>data contract</b> writes down the columns, types and which are required — owned by the producer.', run: function (a) {
        a.show(q('dc-prod dc-cons dc-cl'));
        a.draw(P + 'dc-wire');
        a.later(400, function () { a.show(P + 'dc-con'); });
      }, wait: 3200 },
      { line: 5, say: 'It also lists allowed values (JPY or USD) and how many bad rows a batch may have before the load stops: <b>20%</b>.', run: function (a) {
        a.show(P + 'dc-rule');
      }, wait: 2600 },
      { line: [18, 19], say: 'Day 1: a batch of <b>' + DC_N + '</b> orders arrives at the pipeline’s door. Before anything is written, every row is checked.', run: function (a) {
        a.show(P + 'dc-t');
        dcShowBatch(a, DC_D1);
      }, wait: 2600 },
      { line: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17], say: '<code>errors(row)</code> tests each column against the contract. Order o4 is in <b>EUR</b>, which is not allowed. The other five pass.', run: function (a) {
        DC_E1.forEach(function (e, k) {
          a.later(k * 300, function () { a.add(P + 'dc-t-r' + k, 'den-b-scan'); });
        });
        a.later(DC_N * 300 + 100, function () { dcCheck(a, DC_E1); });
      }, wait: 3400 },
      { line: [19, 20, 22, 23], say: 'Bad rows: ' + DC_B1 + ' / ' + DC_N + ' = <b>' + DC_R1 + '%</b>, under 20%. So write the <b>' + (DC_N - DC_B1) + '</b> good rows and <b>quarantine</b> o4 for the producer to fix. One bad row does not block everyone.', run: function (a) {
        a.show(q('dc-rate dc-b0 dc-b1 dc-b2'));
        a.text(P + 'dc-r0', DC_B1 + ' / ' + DC_N + ' = ' + DC_R1 + '%');
        a.text(P + 'dc-r1', 'load ✓'); tone(a, P + 'dc-rate', 'green');
        a.send(P + 'dc-t', P + 'dc-b0', (DC_N - DC_B1) + ' rows', 'ok');
        a.later(300, function () { a.send(P + 'dc-t-r3', P + 'dc-b1', 'o4'); });
        a.later(700, function () { dcBins(a, DC_N - DC_B1, DC_B1, false); });
      }, wait: 3600 },
      { line: [2, 12, 13, 14], say: 'Day 2: the Orders team ships a release that sends <code>amount</code> as <b>text</b> ("1500"). Nobody told the pipeline. Every row now fails the type check.', run: function (a) {
        a.text(P + 'dc-t-tn', 'batch · day 2');
        tone(a, P + 'dc-rate', 'gray'); a.text(P + 'dc-r0', '–'); a.text(P + 'dc-r1', '–');
        dcBins(a, 0, 0, false); a.text(P + 'dc-b0n', '–'); a.text(P + 'dc-b1n', '–');
        dcShowBatch(a, DC_D2);
        a.later(500, function () { dcCheck(a, DC_E2); });
      }, wait: 3400 },
      { line: [20, 21], say: 'Bad rows: ' + DC_B2 + ' / ' + DC_N + ' = <b>' + DC_R2 + '%</b>. Far over the limit, so the load <b>stops</b> and nothing is written. The dashboard shows yesterday’s numbers — late, but not wrong.', run: function (a) {
        a.text(P + 'dc-r0', DC_B2 + ' / ' + DC_N + ' = ' + DC_R2 + '%');
        a.text(P + 'dc-r1', 'raise ✕'); tone(a, P + 'dc-rate', 'red');
        dcBins(a, 0, 0, true);
        a.flash(P + 'dc-b2', 'shake');
      }, wait: 3600 },
      { line: 24, say: 'Better: catch it <b>before</b> deploy. The producer’s CI compares contract v1 with v2. A removed or retyped column is <b>breaking</b>; a new optional column is safe.', run: function (a) {
        a.hide(P + 'dc-con'); a.show(P + 'dc-diff');
        a.text(P + 'dc-cl', 'contract v2 ?');
        tone(a, P + 'dc-diff', 'red');
      }, wait: 3600 },
      { line: [2, 24], say: 'The safe path: keep <code>amount</code> as a float and <b>add</b> a new optional field. Consumers move over, and the old field is retired later with notice.', run: function (a) {
        a.text(P + 'dc-l0t', 'amount: float (kept)'); a.text(P + 'dc-l0b', 'safe');
        tone(a, P + 'dc-l0', 'green');
        a.text(P + 'dc-v', 'deploy ✓');
        tone(a, P + 'dc-v', 'green'); tone(a, P + 'dc-diff', 'green');
        a.text(P + 'dc-cl', 'contract v2 ✓');
      }, wait: 3400 },
      { line: [0, 20], say: 'Contracts turn “someone broke the data” into a check that fails early, close to the team that can fix it.', run: function (a) {
        a.show(P + 'dc-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Change data capture ======================= */
  var CD_LOG = [[101, 'I', 1, ['Aiko', 'Osaka']], [102, 'I', 2, ['Ben', 'Tokyo']], [103, 'U', 1, ['Aiko', 'Kyoto']],
    [104, 'I', 3, ['Chen', 'Nagoya']], [105, 'D', 2, null], [106, 'U', 3, ['Chen', 'Tokyo']]];
  var CD_KEYS = [1, 2, 3];
  /* apply the first n log entries to an empty table (same rule as apply() in the code panel) */
  var cdApply = function (n) {
    var t = {}, ever = {};
    CD_LOG.slice(0, n).forEach(function (e) {
      if (e[1] === 'D') delete t[e[2]]; else { t[e[2]] = e[3]; ever[e[2]] = true; }
    });
    return { t: t, ever: ever };
  };
  var cdStr = function (t) { return CD_KEYS.filter(function (k) { return t[k]; }).map(function (k) { return k + ':' + t[k][1]; }).join(','); };
  var CD_FINAL = cdApply(CD_LOG.length).t;
  /* polling: last nightly copy was taken after lsn 102; tonight's query sees rows whose updated_at moved */
  var CD_COPY = cdApply(2).t, CD_POLL = {};
  CD_KEYS.forEach(function (k) { if (CD_COPY[k]) CD_POLL[k] = CD_COPY[k]; });
  var CD_CHANGED = CD_KEYS.filter(function (k) {
    return CD_LOG.slice(2).some(function (e) { return e[2] === k && e[1] !== 'D'; });
  });
  CD_CHANGED.forEach(function (k) { CD_POLL[k] = CD_FINAL[k]; });
  var CD_NF = Object.keys(CD_FINAL).length, CD_NP = Object.keys(CD_POLL).length;
  must(cdStr(CD_FINAL) === '1:Kyoto,3:Tokyo' && CD_CHANGED.join() === '1,3' &&
    cdStr(CD_POLL) === '1:Kyoto,2:Tokyo,3:Tokyo' && CD_NF === 2 && CD_NP === 3, 'cdc data');

  var cdTable = function (a, pre, n) {
    var s = cdApply(n);
    CD_KEYS.forEach(function (k, i) {
      var r = P + pre + '-r' + i;
      if (s.t[k]) {
        a.show(r); a.rm(r, 'den-b-gone');
        a.text(r + '-c1', s.t[k][0]); a.text(r + '-c2', s.t[k][1]);
      } else if (s.ever[k]) { a.show(r); a.add(r, 'den-b-gone'); }
      else a.hide(r);
    });
  };
  var cdOp = { I: 'INSERT', U: 'UPDATE', D: 'DELETE' };
  var cdLogRow = function (e) { return ['' + e[0], cdOp[e[1]], 'id ' + e[2], e[3] ? e[3].join(', ') : '—']; };
  var cdCk = function (a, v) { a.text(P + 'cd-ck', '' + v); };
  /* mark log rows: applied (green) up to index n-1, cursor on row n-1 */
  var cdMark = function (a, n, skip) {
    CD_LOG.forEach(function (e, i) {
      var r = P + 'cd-l-r' + i;
      a.rm(r, ROWST);
      if (i < n) a.add(r, skip && i < skip ? 'den-b-skip' : 'den-b-ok');
    });
  };
  var cdStep = function (a, n, skip) { cdMark(a, n, skip); cdTable(a, 'cd-r', n); cdCk(a, CD_LOG[n - 1][0]); };

  S.push({
    level: 'adv', id: 'cdc', title: 'Change Data Capture', pillar: 'CDC', file: 'cdc.py',
    tag: 'Instead of copying whole tables, read the database’s <b>change log</b> in order and replay it: <b>upsert</b> or <b>delete</b> by key, and keep a <b>checkpoint</b>.',
    code: [
      'LOG = [   # lsn, op, key, (name, city)',
      '    (101, "I", 1, ("Aiko", "Osaka")),',
      '    (102, "I", 2, ("Ben", "Tokyo")),',
      '    (103, "U", 1, ("Aiko", "Kyoto")),',
      '    (104, "I", 3, ("Chen", "Nagoya")),',
      '    (105, "D", 2, None),',
      '    (106, "U", 3, ("Chen", "Tokyo")),',
      ']',
      'replica, done = {}, 0   # done: checkpoint',
      '',
      'def apply(log):',
      '    global done',
      '    for lsn, op, key, row in log:',
      '        if lsn <= done:',
      '            continue        # applied before',
      '        if op == "D":',
      '            replica.pop(key, None)',
      '        else:               # I or U: upsert',
      '            replica[key] = row',
      '        done = lsn   # save checkpoint',
      '',
      'apply(LOG[:4])  # ...crash after lsn 104',
      'apply(LOG)      # restart: 101-104 skipped',
      '# replica == source: {1: Kyoto, 3: Tokyo}',
      '# polling updated_at never sees a delete'
    ].join('\n'),
    html: svg() +
      tbl(P + 'cd-s', 16, 56, 'customers · app DB', [['id', 32], ['name', 60], ['city', 74]],
        CD_KEYS.map(function (k) { return ['' + k, '', '']; }), { cls: 'blue hidden', rowCls: 'hidden' }) +
      tbl(P + 'cd-l', 206, 56, 'change log (WAL)', [['lsn', 46], ['op', 66], ['key', 44], ['values', 108]],
        CD_LOG.map(cdLogRow), { cls: 'amber hidden', rowCls: 'hidden' }) +
      tbl(P + 'cd-r', 490, 56, 'replica · warehouse', [['id', 32], ['name', 60], ['city', 74]],
        CD_KEYS.map(function (k) { return ['' + k, '', '']; }), { cls: 'green hidden', rowCls: 'hidden' }) +
      I(P + 'cd-ckc', 680, 56, '<div class="hd">checkpoint</div><b class="den-b-big" id="' + P + 'cd-ck">0</b><small class="den-b-sm">last lsn</small>',
        { w: 104, h: 112, cls: 'card purple den-b-center hidden' }) +
      I(P + 'cd-crash', 490, 200, '⚡ crash after lsn 104', { cls: 'chip red hidden' }) +
      I(P + 'cd-rs', 490, 238, '↻ restart: skip lsn ≤ 104', { cls: 'chip amber hidden' }) +
      I(P + 'cd-eq', 16, 200, 'replica = source ✓', { cls: 'chip green hidden' }) +
      I(P + 'cd-poll', 16, 276, '<div class="hd">the old way: nightly polling</div>' +
        '<div class="den-b-code">SELECT * FROM customers WHERE updated_at &gt; :last_run</div>' +
        '<div class="den-b-g2">' + field('sees', 'cd-p0') + field('delete id 2', 'cd-p1') + '</div>', { w: 440, cls: 'card red hidden' }) +
      I(P + 'cd-res', 474, 276, '<div class="hd">rows after tonight</div>' + field('source', 'cd-q0') + field('CDC replica', 'cd-q1') +
        field('polling copy', 'cd-q2'), { w: 310, cls: 'card gray hidden' }) +
      moral('cd-moral', 410, 'Replay the log in order, upsert or delete by key, checkpoint as you go'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6, 7], say: 'The app writes customers to its database. Every change is also written, in order, to the database’s <b>log</b> (WAL or binlog), each with a growing number: the <b>LSN</b>.', run: function (a) {
        a.show(q('cd-s cd-l'));
        CD_LOG.forEach(function (e, i) {
          a.later(i * 380, function () { a.show(P + 'cd-l-r' + i); cdTable(a, 'cd-s', i + 1); });
        });
      }, wait: 3600 },
      { line: 8, say: 'We want a copy in the warehouse that stays in sync without re-reading the whole table. Start with an empty <b>replica</b> and checkpoint 0.', run: function (a) {
        a.show(q('cd-r cd-ckc'));
        cdCk(a, 0);
      }, wait: 2600 },
      { line: [10, 12, 17, 18, 19], say: 'Read the log in LSN order. 101 and 102 are inserts: <b>upsert</b> them by key, and save the checkpoint after each one.', run: function (a) {
        a.later(0, function () { cdStep(a, 1); });
        a.later(600, function () { cdStep(a, 2); });
      }, wait: 3000 },
      { line: [17, 18], say: '103 is an update to id 1: the same upsert overwrites the row, so Aiko moves to <b>Kyoto</b>. No “does it exist?” check is needed.', run: function (a) {
        cdStep(a, 3);
        a.flash(P + 'cd-r-r0', 'pulse');
      }, wait: 2800 },
      { line: 21, say: '104 inserts Chen in Nagoya. Then the job <b>crashes</b>. The checkpoint says 104 was the last change applied.', run: function (a) {
        cdStep(a, 4);
        a.later(500, function () { a.show(P + 'cd-crash'); a.flash(P + 'cd-crash', 'shake'); });
      }, wait: 3000 },
      { line: [22, 13, 14], say: 'On restart the job reads the log from the start, but <b>skips</b> every LSN ≤ the checkpoint. Nothing is applied twice.', run: function (a) {
        a.show(P + 'cd-rs');
        cdMark(a, 4, 4);
      }, wait: 3000 },
      { line: [15, 16], say: '105 is a <b>DELETE</b> of id 2. The replica removes Ben too — a copy that only adds rows would never learn this.', run: function (a) {
        cdStep(a, 5, 4);
        a.flash(P + 'cd-r-r1', 'shake');
      }, wait: 3000 },
      { line: [17, 18, 19, 23], say: '106 moves Chen to Tokyo. Checkpoint <b>106</b>. The replica now matches the source exactly: <b>' + CD_NF + '</b> rows.', run: function (a) {
        cdStep(a, 6, 4);
        a.show(P + 'cd-eq');
      }, wait: 3000 },
      { line: 24, say: 'Compare nightly <b>polling</b> on <code>updated_at</code>: it sees ids ' + CD_CHANGED.join(' and ') + ', but a deleted row has no row left to query. Its copy keeps Ben: <b>' + CD_NP + '</b> rows instead of ' + CD_NF + '.', run: function (a) {
        a.show(q('cd-poll cd-res'));
        a.text(P + 'cd-p0', 'ids ' + CD_CHANGED.join(', '));
        a.text(P + 'cd-p1', 'missed ✕');
        a.text(P + 'cd-q0', CD_NF + ' rows');
        a.text(P + 'cd-q1', CD_NF + ' rows ✓');
        a.text(P + 'cd-q2', CD_NP + ' rows ✕');
      }, wait: 3800 },
      { line: [12, 19], say: 'CDC streams every change, deletes included, and a checkpoint makes restarts safe.', run: function (a) {
        a.show(P + 'cd-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'streaming-windows': {
      facts: [
        ['Event time vs processing time', 'When it happened vs when the pipeline saw it; group by event time for correct counts'],
        ['Tumbling window', 'Fixed, non-overlapping slots: <code>start = t // size * size</code>; every event in exactly one'],
        ['Sliding (hopping) window', 'Size 60 s, a new one every 30 s: windows overlap and an event counts in size / slide of them'],
        ['Watermark', '“No events older than this are expected”; often max event time − allowed lateness. A window closes when the watermark passes its end'],
        ['Session window', 'Groups bursts of activity per user and closes after a gap with no events (e.g. 30 min)']
      ],
      pitfalls: [
        'Windowing by arrival (processing) time: a phone that reconnects late adds old clicks to the current minute.',
        'Allowed lateness of 0: every slightly late event is dropped and counts are always a little low.',
        'Huge lateness “to be safe”: results wait for ages and the state for open windows grows in memory.',
        'Dropping late events silently: send them to a side output and count them, so you can see how often it happens.'
      ],
      uses: [
        'Live dashboards: orders per minute, errors per 5 minutes, active users in the last hour.',
        'Alerts that fire on a window count (e.g. payment failures over a threshold).',
        'Feeding features such as “clicks in the last 10 minutes” to a model in real time.'
      ],
      interview: [
        { q: 'What is a watermark?', a: 'A moving point in event time that says the stream believes no older events will arrive. When it passes a window’s end the window is emitted; anything older that still arrives is late.' },
        { q: 'Tumbling vs sliding windows?', a: 'Tumbling windows are fixed and do not overlap, so each event is counted once. Sliding windows overlap, so an event is counted in several windows; they give a smoother “last N minutes” view.' },
        { q: 'How do you choose the allowed lateness?', a: 'Measure how late events really are (e.g. the 99th percentile of arrival minus event time) and balance it against how fresh results must be. Route events later than that to a side output or a batch correction.' }
      ]
    },
    'data-contracts': {
      facts: [
        ['Data contract', 'A versioned, owned agreement on a dataset: columns, types, required fields, allowed values, plus freshness and volume promises'],
        ['Row checks', 'Type, required, allowed values, ranges — decide per row: write or quarantine'],
        ['Batch checks', 'Share of bad rows, row count vs a normal day, freshness of the newest record — decide per batch: load or stop'],
        ['Breaking change', 'Removing, renaming or retyping a column, or making it required. Adding an optional column is usually safe'],
        ['Where to check', 'In the producer’s CI (before deploy) and at the pipeline’s ingest boundary (before writing)']
      ],
      pitfalls: [
        'A contract nobody owns: it must name the producing team, which gets the alert when it breaks.',
        'Silently coercing types (<code>float("1500")</code>) at ingest: the pipeline “works” and nobody fixes the producer.',
        'All-or-nothing on any bad row: one strange order blocks every report. Quarantine small numbers, stop on large ones.',
        'Quarantine with no follow-up: the bad rows pile up and the numbers are quietly low. Report and replay them.'
      ],
      uses: [
        'Event and table schemas shared between product teams and the data platform.',
        'Schema-registry compatibility checks for streaming topics.',
        'Gates in a pipeline (load / quarantine / stop) before tables that feed finance reports.'
      ],
      interview: [
        { q: 'How is a data contract different from a data quality test?', a: 'A test is a check the consumer writes after the fact. A contract is an agreement the producer owns and tests before deploy, with the same checks enforced at the boundary — it moves the fix to the team that caused the problem.' },
        { q: 'A producer wants to rename a column. How?', a: 'Expand and contract: add the new column alongside the old one, let consumers move, announce a date, then remove the old column in a later version.' },
        { q: 'When do you quarantine and when do you stop?', a: 'Quarantine when a small share of rows fails (the rest is still trustworthy). Stop when the share passes a threshold, because that points to a systemic break and loading would publish wrong numbers.' }
      ]
    },
    'cdc': {
      facts: [
        ['CDC', 'Change Data Capture: read inserts, updates and deletes from the database’s log and stream them to other systems'],
        ['Log-based vs query-based', 'Log-based reads the WAL/binlog (sees deletes, low load); query-based polls <code>updated_at</code> (misses deletes)'],
        ['LSN / offset', 'A growing position in the log; apply changes in this order per key'],
        ['Upsert', 'Insert or overwrite by primary key; with deletes it makes replaying the same change harmless'],
        ['Snapshot + stream', 'Start with a consistent copy of the table, then apply changes from the log position of that copy']
      ],
      pitfalls: [
        'Saving the checkpoint before the data is written: a crash then skips changes that never landed.',
        'Applying changes for the same key out of order (e.g. across partitions): an old update overwrites a newer one.',
        'Appending change rows to a fact table instead of upserting: every update becomes a duplicate row.',
        'Letting the log expire before the consumer reads it: the database removes old log files and the stream breaks.'
      ],
      uses: [
        'Keeping a warehouse or search index in sync with an app database within seconds.',
        'Building history (slowly changing dimensions) from every update, not just the latest value.',
        'Moving data between systems during a migration with no downtime.'
      ],
      interview: [
        { q: 'Why is polling on updated_at not enough?', a: 'It cannot see hard deletes, it misses changes when clocks or the column are not updated, it only sees the latest value between polls, and it adds query load to the source.' },
        { q: 'How do you make a CDC consumer safe to restart?', a: 'Process changes in log order, write them with upsert/delete by key, and save the checkpoint only after the write (ideally in the same transaction). Replaying a few changes twice then does no harm.' },
        { q: 'How do you start CDC on an existing table?', a: 'Take a consistent snapshot, remember the log position at that moment, load the snapshot, then apply changes from that position on.' }
      ]
    }
  });
})();
