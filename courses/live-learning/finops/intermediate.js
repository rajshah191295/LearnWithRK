/* Cloud Cost & FinOps track — Intermediate (builder A): rightsizing, commitments & spot, storage tiers & lifecycle.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All prices are fictional "example prices" for generic services, not a real price list.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: intermediate.css + the shared fno-a- pieces in core.css (every class and id prefixed fno-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var usd = function (v, d) {
    var p = Math.abs(v).toFixed(d || 0).split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (v < 0 ? '−' : '') + '$' + p.join('.');
  };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var near = function (x, y) { return Math.abs(x - y) < 1e-9; };
  var cell = function (w, html, cls, id) {
    return '<span class="fno-a-c' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + html + '</span>';
  };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'fno-a-note amber hidden' }); };
  var note = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };
  var chip = function (t, tn) { return '<b class="fno-a-tag ' + tn + '">' + t + '</b>'; };
  var HOURS = 730;

  var S = [];

  /* ======================= 4. Rightsizing ======================= */
  var RS_SZ = [['s', 2, 4, 0.05], ['m', 4, 8, 0.10], ['l', 8, 16, 0.20], ['xl', 16, 32, 0.40]];
  var RS_TARGET = 0.70;
  /* name, size index, avg cpu, p95 cpu, p95 memory */
  var RS_VM = [
    ['api-1', 3, 0.10, 0.18, 0.30], ['api-2', 3, 0.11, 0.20, 0.25], ['worker', 2, 0.15, 0.60, 0.40],
    ['cache', 2, 0.06, 0.10, 0.65], ['batch-dev', 1, 0.03, 0.05, 0.10]
  ];
  var rsFit = function (sz, cpu, mem) {
    var needC = RS_SZ[sz][1] * cpu / RS_TARGET, needG = RS_SZ[sz][2] * (mem === null ? 0 : mem) / RS_TARGET;
    for (var k = 0; k < RS_SZ.length; k++) if (RS_SZ[k][1] >= needC && RS_SZ[k][2] >= needG) return k;
    return -1;
  };
  var RS_NEW = RS_VM.map(function (v) { return rsFit(v[1], v[3], v[4]); });
  var RS_NAIVE = RS_VM.map(function (v) { return rsFit(v[1], v[2], null); });   /* average CPU only */
  var rsMo = function (k) { return RS_SZ[k][3] * HOURS; };
  var RS_SAVE = RS_VM.map(function (v, i) { return rsMo(v[1]) - rsMo(RS_NEW[i]); });
  var RS_NSAVE = RS_VM.map(function (v, i) { return rsMo(v[1]) - rsMo(RS_NAIVE[i]); });
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var RS_BEFORE = sum(RS_VM.map(function (v) { return rsMo(v[1]); }));
  var RS_SAVED = sum(RS_SAVE), RS_AFTER = RS_BEFORE - RS_SAVED;
  if (RS_NEW.join() !== '2,2,2,2,0' || RS_NAIVE.join() !== '1,1,0,0,0' || !near(RS_BEFORE, 949) || !near(RS_SAVED, 328.5) ||
    !near(sum(RS_NSAVE), 693.5) || Math.round(100 * RS_SAVED / RS_BEFORE) !== 35 ||
    rsFit(2, RS_VM[3][3], null) !== 0 || !near(RS_SAVE[0], 146)) throw new Error('rightsizing: data');
  var rsRows = ids('fno-a-rs-r', RS_VM.length);
  var RS_ST = ['gray', 'blue', 'purple', 'amber'];
  var rsMeter = function (id, kind) {
    return '<span class="fno-a-meter" style="width:190px"><small>' + kind + '</small><span class="fno-a-bar"><i id="' + id + '"></i>' +
      '<em class="fno-a-tgt"></em></span><b id="' + id + 'v">–</b></span>';
  };
  /* which: 'avg' | 'p95' — set the CPU meters */
  var rsCpu = function (a, which) {
    a.text('fno-a-rs-hc', which === 'avg' ? 'cpu · average' : 'cpu · p95');
    RS_VM.forEach(function (v, i) {
      var x = which === 'avg' ? v[2] : v[3];
      a.css('fno-a-rs-r' + i + 'c', 'width', pct(x));
      a.text('fno-a-rs-r' + i + 'cv', Math.round(100 * x) + '%');
    });
  };
  var rsMem = function (a, on) {
    RS_VM.forEach(function (v, i) {
      a.css('fno-a-rs-r' + i + 'm', 'width', on ? pct(v[4]) : '0%');
      a.text('fno-a-rs-r' + i + 'mv', on ? Math.round(100 * v[4]) + '%' : '–');
    });
  };
  /* show the fitted size and saving for rows in `list` */
  var rsDecide = function (a, list) {
    list.forEach(function (i) {
      var k = RS_NEW[i], same = k === RS_VM[i][1];
      a.text('fno-a-rs-r' + i + 'n', '→ ' + chip(RS_SZ[k][0], same ? 'gray' : 'green'));
      a.text('fno-a-rs-r' + i + 's', same ? 'keep' : '−' + usd(RS_SAVE[i], RS_SAVE[i] % 1 ? 2 : 0));
      tone(a, 'fno-a-rs-r' + i, same ? 'blue' : 'green');
    });
  };
  var rsCostCol = function (a) {
    a.text('fno-a-rs-hs', '$/mo');
    RS_VM.forEach(function (v, i) { a.text('fno-a-rs-r' + i + 's', usd(rsMo(v[1]))); a.text('fno-a-rs-r' + i + 'n', ''); });
    tone(a, rsRows, 'gray');
  };

  S.push({
    level: 'mid', id: 'rightsizing', title: 'Rightsizing', pillar: 'Optimise', file: 'rightsize.py',
    tag: 'Shrink machines to what they really use — judged by <b>p95</b>, not the average, on <b>CPU and memory</b>, with headroom. (The Cloud track halved a VM on average CPU; here is the safe way.)',
    code: [
      '# example prices · $/hour',
      'SIZES = [  # name, vCPU, GB, $/h',
      '  ("s", 2, 4, 0.05), ("m", 4, 8, 0.10),',
      '  ("l", 8, 16, 0.20), ("xl", 16, 32, 0.40)]',
      'VMS = [  # name, size, p95 cpu, p95 mem',
      '  ("api-1", "xl", .18, .30),',
      '  ("api-2", "xl", .20, .25),',
      '  ("worker", "l", .60, .40),  # avg 15%',
      '  ("cache", "l", .10, .65),',
      '  ("batch-dev", "m", .05, .10)]',
      'TARGET = 0.70       # keep 30% headroom',
      'spec = {s[0]: s[1:] for s in SIZES}',
      'def fit(size, cpu, mem):',
      '    c, g, _ = spec[size]',
      '    need_c = c * cpu / TARGET',
      '    need_g = g * mem / TARGET',
      '    for n, c2, g2, _ in SIZES:  # cheap 1st',
      '        if c2 >= need_c and g2 >= need_g:',
      '            return n',
      'for name, size, cpu, mem in VMS:',
      '    new = fit(size, cpu, mem)',
      '    d = spec[size][2] - spec[new][2]',
      '    print(name, size, "->", new, d * 730)',
      '# api-1 xl -> l 146.0 ... worker l -> l 0',
      '# saved $328.5 of $949 a month (35%)'
    ].join('\n'),
    html: svg() +
      I('fno-a-rs-hl', 20, 8, 'PaperKite VMs · 730 h a month · <b>example prices</b>', { cls: 'label hidden' }) +
      I('fno-a-rs-hd', 20, 32, cell(92, 'vm') + cell(40, 'size') + cell(190, 'cpu · average', '', 'fno-a-rs-hc') + cell(190, 'memory · p95') +
        cell(70, 'fit') + cell(84, '$/mo', 'r', 'fno-a-rs-hs'), { w: 760, h: 22, cls: 'fno-a-row fno-a-head hidden' }) +
      RS_VM.map(function (v, i) {
        return I('fno-a-rs-r' + i, 20, 58 + i * 48, cell(92, v[0], 'm b') + cell(40, chip(RS_SZ[v[1]][0], RS_ST[v[1]])) +
          rsMeter('fno-a-rs-r' + i + 'c', 'cpu') + rsMeter('fno-a-rs-r' + i + 'm', 'mem') +
          cell(70, '', 'fno-a-fit', 'fno-a-rs-r' + i + 'n') + cell(84, '–', 'r b', 'fno-a-rs-r' + i + 's'),
          { w: 760, h: 40, cls: 'fno-a-row gray hidden' });
      }).join('') +
      I('fno-a-rs-lad', 20, 306, '<div class="hd">size ladder · $/h (example)</div><div class="fno-a-lad">' + RS_SZ.map(function (z, k) {
        return '<span>' + chip(z[0], RS_ST[k]) + ' ' + z[1] + ' vCPU · ' + z[2] + ' GB · <b>$' + z[3].toFixed(2) + '</b></span>';
      }).join('') + '</div>', { w: 424, cls: 'card purple hidden' }) +
      noteBox('fno-a-rs-n', 460, 306, 320) +
      moral('fno-a-rs-moral', 398, 'Size for the busy hour, on every resource, with headroom'),
    steps: [
      { line: [4, 5, 6, 7, 8, 9], say: 'Five VMs cost <b>' + usd(RS_BEFORE) + '</b> a month. Are they the right size?', run: function (a) {
        a.show('fno-a-rs-hl fno-a-rs-hd');
        a.show(rsRows);
        rsCostCol(a);
      }, wait: 2600 },
      { line: 7, say: 'The dashboard shows <b>average CPU</b>: 3–15%. Shrinking on that alone would “save” ' + usd(sum(RS_NSAVE), 2) + ' a month…', run: function (a) {
        rsCostCol(a);
        rsCpu(a, 'avg');
        RS_VM.forEach(function (v, i) { a.text('fno-a-rs-r' + i + 'n', '→ ' + chip(RS_SZ[RS_NAIVE[i]][0], 'amber') + ' ?'); });
        note(a, 'fno-a-rs-n', 'amber', 'Average CPU only: everything shrinks, saving ' + usd(sum(RS_NSAVE), 2) + '/mo. Too good to be true?');
      }, wait: 3000 },
      { line: [4, 7], say: '…but averages hide the busy hour. At <b>p95</b> (95% of minutes are below it) the worker runs at <b>' + Math.round(100 * RS_VM[2][3]) + '%</b>, not 15%.', run: function (a) {
        rsCostCol(a);
        rsCpu(a, 'p95');
        a.add('fno-a-rs-r2', 'glow');
        note(a, 'fno-a-rs-n', 'red', 'Worker: average 15%, p95 60%. Shrinking it to <b>s</b> would make the nightly jobs crawl.');
      }, wait: 3200 },
      { line: [4, 8], say: 'Now add <b>memory</b>. The cache barely uses CPU but holds <b>' + Math.round(100 * RS_VM[3][4]) + '%</b> of its RAM. CPU alone would have cut it.', run: function (a) {
        a.rm('fno-a-rs-r2', 'glow');
        rsCpu(a, 'p95'); rsMem(a, true);
        a.add('fno-a-rs-r3', 'glow');
        note(a, 'fno-a-rs-n', 'red', 'Cache: CPU 10%, memory 65%. A smaller size would run out of memory.');
      }, wait: 3000 },
      { line: [10, 11, 12, 13, 14, 15, 16, 17, 18], say: 'Rule: need = size × p95 ÷ <b>' + RS_TARGET.toFixed(2) + '</b> (30% headroom) for CPU <b>and</b> memory. Pick the cheapest size that fits both.', run: function (a) {
        a.rm('fno-a-rs-r3', 'glow');
        rsCpu(a, 'p95'); rsMem(a, true);
        a.add(rsRows, 'fno-a-showtgt');
        a.show('fno-a-rs-lad');
        note(a, 'fno-a-rs-n', 'purple', 'The dashed mark is the 70% target. api-1: 16 × 0.18 ÷ 0.7 = 4.1 vCPU, 32 × 0.30 ÷ 0.7 = 13.7 GB → <b>l</b>.');
      }, wait: 3400 },
      { line: [19, 20, 21, 22], say: 'Both API servers fit in <b>l</b> (half of xl): <b>−' + usd(RS_SAVE[0]) + '</b> a month each.', run: function (a) {
        a.add(rsRows, 'fno-a-showtgt');
        a.text('fno-a-rs-hs', 'saved/mo');
        rsDecide(a, [0, 1]);
      }, wait: 2800 },
      { line: [7, 8, 23], say: 'The worker (busy at p95) and the cache (memory) <b>keep</b> their size. That is the point: rightsizing is not always shrinking.', run: function (a) {
        a.text('fno-a-rs-hs', 'saved/mo');
        rsDecide(a, [0, 1, 2, 3]);
      }, wait: 3000 },
      { line: [9, 22], say: 'batch-dev barely works at all: <b>m → s</b>, −' + usd(RS_SAVE[4], 2) + '.', run: function (a) {
        a.text('fno-a-rs-hs', 'saved/mo');
        rsDecide(a, range(RS_VM.length));
      }, wait: 2600 },
      { line: [23, 24], say: usd(RS_BEFORE) + ' → <b>' + usd(RS_AFTER, 2) + '</b> a month (−' + Math.round(100 * RS_SAVED / RS_BEFORE) + '%), and nothing breaks. Change one VM at a time and watch it for a week.', run: function (a) {
        a.text('fno-a-rs-hs', 'saved/mo');
        rsDecide(a, range(RS_VM.length));
        note(a, 'fno-a-rs-n', 'green', 'Saved <b>' + usd(RS_SAVED, 2) + '/mo</b> of ' + usd(RS_BEFORE) + '. Roll out one VM at a time, check p95 latency, keep a rollback.');
      }, wait: 3200 },
      { line: [14, 15, 17], say: 'Use the busy hour, every resource, and keep headroom.', run: function (a) {
        a.show('fno-a-rs-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Commitments & spot ======================= */
  var CS_U = [6, 6, 6, 7, 9, 12, 14, 14, 12, 10, 8, 7];  /* instances running, 2-hour buckets */
  var CS_OD = 0.10, CS_CM = 0.06, CS_SPOT = 0.03, CS_REDO = 1.10, CS_JOB = 40;
  var csCost = function (c) {
    var over = sum(CS_U.map(function (u) { return Math.max(0, u - c); }));
    var idle = sum(CS_U.map(function (u) { return Math.max(0, c - u); }));
    return { commit: 2 * 12 * c * CS_CM, od: 2 * over * CS_OD, idle: 2 * idle * CS_CM, tot: 2 * (12 * c * CS_CM + over * CS_OD) };
  };
  var CS_ALL = range(15).map(csCost);
  var CS_BEST = range(15).reduce(function (b, c) { return CS_ALL[c].tot < CS_ALL[b].tot - 1e-9 ? c : b; }, 0);
  var csBusy = function (k) { return CS_U.filter(function (u) { return u >= k; }).length / CS_U.length; };
  var CS_USED = sum(CS_U.map(function (u) { return Math.min(u, CS_BEST); }));
  var CS_UTIL = CS_USED / (CS_BEST * 12), CS_COVER = CS_USED / sum(CS_U);
  var CS_TBL = [0, 6, 7, 8, 14];
  var CS_PEAK = 14, CS_FLOOR = 6;
  if (CS_BEST !== 7 || CS_ALL[0].tot.toFixed(2) !== '22.20' || CS_ALL[14].tot.toFixed(2) !== '20.16' || CS_ALL[6].tot.toFixed(2) !== '16.44' ||
    CS_ALL[7].tot.toFixed(2) !== '16.08' || CS_ALL[8].tot.toFixed(2) !== '16.12' || csBusy(7) !== 0.75 || csBusy(8).toFixed(2) !== '0.58' ||
    CS_UTIL.toFixed(2) !== '0.96' || CS_COVER.toFixed(2) !== '0.73' || (CS_JOB * CS_SPOT * CS_REDO).toFixed(2) !== '1.32' ||
    1 - CS_CM / CS_OD !== 0.4 || Math.max.apply(null, CS_U) !== CS_PEAK || Math.min.apply(null, CS_U) !== CS_FLOOR) throw new Error('commitments-spot: data');
  var CS_PX = 15, CS_BOT = 304, CS_X = function (k) { return 46 + k * 38; };
  var csCols = ids('fno-a-cs-c', CS_U.length);
  /* draw the columns for commitment level c (0 = none) */
  var csDraw = function (a, c) {
    a.show(csCols);
    CS_U.forEach(function (u, k) {
      a.css('fno-a-cs-c' + k + 'g', 'height', Math.min(u, c) * CS_PX + 'px');
      a.css('fno-a-cs-c' + k + 'i', 'height', Math.max(0, c - u) * CS_PX + 'px');
      a.css('fno-a-cs-c' + k + 'o', 'height', Math.max(0, u - c) * CS_PX + 'px');
    });
    if (c > 0) { a.show('fno-a-cs-line'); a.move('fno-a-cs-line', 36, CS_BOT - c * CS_PX); a.text('fno-a-cs-lt', 'commit = ' + c); }
    else a.hide('fno-a-cs-line');
    var r = CS_ALL[c];
    a.show('fno-a-cs-cost');
    a.text('fno-a-cs-k', String(c));
    a.text('fno-a-cs-v0', usd(r.commit, 2)); a.text('fno-a-cs-v1', usd(r.od, 2)); a.text('fno-a-cs-v2', usd(r.idle, 2)); a.text('fno-a-cs-v3', usd(r.tot, 2));
    CS_TBL.forEach(function (t, j) { if (t === c) a.add('fno-a-cs-t' + j, 'fno-a-hot'); else a.rm('fno-a-cs-t' + j, 'fno-a-hot'); });
  };
  var csTable = function (a, n) {               /* first n table rows visible */
    a.show('fno-a-cs-tb');
    CS_TBL.forEach(function (t, j) { if (j < n) a.show('fno-a-cs-t' + j); else a.hide('fno-a-cs-t' + j); });
  };

  S.push({
    level: 'mid', id: 'commitments-spot', title: 'Commitments & Spot', pillar: 'Rates', file: 'commit.py',
    tag: 'A commitment buys a discount for usage you promise to pay for anyway. Commit to the steady <b>floor</b>, not the peak, and run interruptible work on <b>spot</b>. (Deeper than the Cloud track’s “commit = 40% off”.)',
    code: [
      '# instances running · 2-h buckets · 1 day',
      'USE = [6, 6, 6, 7, 9, 12,',
      '       14, 14, 12, 10, 8, 7]',
      'OD = 0.10    # $/h on-demand (example)',
      'CM = 0.06    # $/h committed: 40% off',
      'def day_cost(c):        # commit to c',
      '    over = sum(max(0, u - c) for u in USE)',
      '    return 2 * (12 * c * CM + over * OD)',
      'print(round(day_cost(0), 2))   # 22.2',
      'print(round(day_cost(14), 2))  # 20.16',
      'best = min(range(15), key=day_cost)',
      'print(best, day_cost(best))   # 7 16.08',
      '# commit unit k only if busy > 60%',
      'for k in (7, 8):',
      '    busy = sum(u >= k for u in USE) / 12',
      '    print(k, round(busy, 2))  # .75 .58',
      'used = sum(min(u, best) for u in USE)',
      'print(used / (best * 12))     # util .96',
      'print(used / sum(USE))        # cover .73',
      '# spot: ~70% off, but can be stopped',
      'JOB_H = 40                    # batch hours',
      'print(JOB_H * OD)             # 4.0',
      'print(JOB_H * 0.03 * 1.10)    # 1.32 +redo'
    ].join('\n'),
    html: svg() +
      I('fno-a-cs-rg', 20, 8, '<span class="region-l">instances running · one day · 2-hour buckets</span>', { w: 490, h: 338, cls: 'region hidden' }) +
      CS_U.map(function (u, k) {
        return I('fno-a-cs-c' + k, CS_X(k), CS_BOT - CS_PEAK * CS_PX - 4, '<span class="fno-a-pile" style="height:' + (CS_PEAK * CS_PX + 4) + 'px">' +
          '<i class="fno-a-seg green" id="fno-a-cs-c' + k + 'g"></i><i class="fno-a-seg fno-a-idle" id="fno-a-cs-c' + k + 'i"></i>' +
          '<i class="fno-a-seg amber" id="fno-a-cs-c' + k + 'o"></i></span><small class="fno-a-cm">' + String(2 * k).replace(/^(\d)$/, '0$1') + '</small>',
          { w: 30, h: CS_PEAK * CS_PX + 22, cls: 'fno-a-col hidden' });
      }).join('') +
      I('fno-a-cs-line', 36, CS_BOT - 7 * CS_PX, '<span class="fno-a-clt" id="fno-a-cs-lt">commit</span>', { w: 470, h: 0, cls: 'fno-a-cline hidden' }) +
      I('fno-a-cs-lg', 34, 324, '<span class="fno-a-lg"><i class="fno-a-sw green"></i>committed, used</span><span class="fno-a-lg"><i class="fno-a-sw fno-a-idle"></i>committed, idle</span>' +
        '<span class="fno-a-lg"><i class="fno-a-sw amber"></i>on-demand</span>', { w: 470, cls: 'fno-a-legend hidden' }) +
      I('fno-a-cs-cost', 530, 8, '<div class="hd">commit to <b id="fno-a-cs-k">0</b> · $ per day</div>' +
        '<div class="field fno-a-trow"><i>committed</i><b id="fno-a-cs-v0">–</b></div>' +
        '<div class="field fno-a-trow"><i>on-demand</i><b id="fno-a-cs-v1">–</b></div>' +
        '<div class="field fno-a-trow"><i>idle (wasted)</i><b id="fno-a-cs-v2">–</b></div>' +
        '<div class="field fno-a-trow"><i>total</i><b id="fno-a-cs-v3">–</b></div>', { w: 250, cls: 'card blue hidden' }) +
      I('fno-a-cs-tb', 530, 168, '<div class="hd">commit level → $ / day</div>' + CS_TBL.map(function (t, j) {
        return '<div class="field fno-a-trow hidden" id="fno-a-cs-t' + j + '"><i>' + (t === 0 ? 'none' : t + ' instances') + '</i><b>' + usd(CS_ALL[t].tot, 2) + '</b></div>';
      }).join(''), { w: 250, cls: 'card purple hidden' }) +
      I('fno-a-cs-sp', 530, 168, '<div class="hd">spot · 40 h nightly batch</div>' +
        '<div class="field fno-a-trow"><i>on-demand $0.10/h</i><b>' + usd(CS_JOB * CS_OD, 2) + '</b></div>' +
        '<div class="field fno-a-trow"><i>spot $0.03/h</i><b>' + usd(CS_JOB * CS_SPOT, 2) + '</b></div>' +
        '<div class="field fno-a-trow"><i>+10% redo after stops</i><b>' + usd(CS_JOB * CS_SPOT * CS_REDO, 2) + '</b></div>', { w: 250, cls: 'card green hidden' }) +
      noteBox('fno-a-cs-n', 20, 354, 760) +
      moral('fno-a-cs-moral', 398, 'Commit to the floor, pay on demand for peaks, use spot for work that can stop'),
    steps: [
      { line: [1, 2], say: 'PaperKite’s web tier over a typical day: <b>' + CS_FLOOR + '</b> instances at night, up to <b>' + CS_PEAK + '</b> at midday.', run: function (a) {
        a.show('fno-a-cs-rg fno-a-cs-lg');
        csDraw(a, 0);
        a.hide('fno-a-cs-cost');
      }, wait: 2800 },
      { line: [3, 8], say: 'All <b>on-demand</b> at the example $0.10/h: <b>' + usd(CS_ALL[0].tot, 2) + '</b> a day. Flexible, but full price.', run: function (a) {
        csDraw(a, 0);
      }, wait: 2800 },
      { line: [4, 5, 6, 7, 9], say: 'A <b>commitment</b> (1 or 3 years) gives 40% off — but you pay for it every hour, used or not. Commit to the <b>peak</b> (' + CS_PEAK + ') and the grey part is wasted: ' + usd(CS_ALL[CS_PEAK].tot, 2) + '/day.', run: function (a) {
        csDraw(a, CS_PEAK);
      }, wait: 3400 },
      { line: [5, 6, 7], say: 'Commit to the <b>floor</b> (' + CS_FLOOR + ') instead: no idle commitment, peaks on demand. ' + usd(CS_ALL[CS_FLOOR].tot, 2) + '/day.', run: function (a) {
        csDraw(a, CS_FLOOR);
      }, wait: 3000 },
      { line: [10, 11], say: 'Try every level. The cheapest is <b>' + CS_BEST + '</b>: ' + usd(CS_ALL[CS_BEST].tot, 2) + '/day — just above the floor, far below the peak.', run: function (a) {
        csTable(a, CS_TBL.length);
        csDraw(a, CS_BEST);
        a.add('fno-a-cs-t' + CS_TBL.indexOf(CS_BEST), 'fno-a-best');
      }, wait: 3200 },
      { line: [12, 13, 14, 15], say: 'Why 7? A committed unit costs 60% of on-demand, so it pays off if it is busy <b>more than 60%</b> of the time. The 7th is busy ' +
        Math.round(100 * csBusy(7)) + '%, the 8th only ' + Math.round(100 * csBusy(8)) + '%.', run: function (a) {
        csDraw(a, CS_BEST);
        note(a, 'fno-a-cs-n', 'purple', 'Break-even = 1 − discount = <b>60%</b> busy. Unit 7: ' + Math.round(100 * csBusy(7)) + '% ✓ commit · unit 8: ' + Math.round(100 * csBusy(8)) + '% ✗ on-demand.');
      }, wait: 3400 },
      { line: [16, 17, 18], say: 'Track two numbers: <b>utilisation</b> ' + Math.round(100 * CS_UTIL) + '% (how much of the commitment is used) and <b>coverage</b> ' + Math.round(100 * CS_COVER) + '% (how much usage is discounted).', run: function (a) {
        csDraw(a, CS_BEST);
        note(a, 'fno-a-cs-n', 'blue', 'Utilisation = used ÷ committed = <b>' + Math.round(100 * CS_UTIL) + '%</b> · coverage = discounted ÷ all usage = <b>' + Math.round(100 * CS_COVER) + '%</b>. Re-check both every month.');
      }, wait: 3400 },
      { line: [19, 20, 21, 22], say: '<b>Spot</b> capacity is spare capacity at a deep discount that can be taken back at short notice. Fine for a batch job that can restart; not for checkout.', run: function (a) {
        csDraw(a, CS_BEST);
        a.hide('fno-a-cs-tb');
        a.show('fno-a-cs-sp');
        note(a, 'fno-a-cs-n', 'green', 'Spot: ' + usd(CS_JOB * CS_OD, 2) + ' → <b>' + usd(CS_JOB * CS_SPOT * CS_REDO, 2) + '</b> even after redoing 10% of the work. Needs checkpoints and retries.');
      }, wait: 3400 },
      { line: [10, 11, 22], say: 'Commit to what you always use, pay on demand for peaks, spot for work that can stop.', run: function (a) {
        a.show('fno-a-cs-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Storage tiers & lifecycle ======================= */
  /* tier: $/GB-month stored, $/GB read, minimum days, time to first byte */
  var ST_T = [['hot', 0.020, 0.00, '–', 'ms'], ['cool', 0.010, 0.01, '30 d', 'ms'], ['archive', 0.002, 0.10, '180 d', 'hours']];
  var ST_A = [['0–30 d', 1000, 2000], ['31–90 d', 2000, 200], ['91–365 d', 3000, 30], ['> 1 year', 4000, 5]];
  var stCost = function (t, a) { return ST_A[a][1] * ST_T[t][1] + ST_A[a][2] * ST_T[t][2]; };
  var ST_C = ST_A.map(function (_, a) { return ST_T.map(function (_, t) { return stCost(t, a); }); });
  var ST_PICK = ST_C.map(function (r) { return r.indexOf(Math.min.apply(null, r)); });
  var ST_HOT = sum(ST_C.map(function (r) { return r[0]; }));
  var ST_LIFE = sum(ST_C.map(function (r, a) { return r[ST_PICK[a]]; }));
  var ST_BE = (ST_T[0][1] - ST_T[2][1]) / ST_T[2][2];
  var ST_TRAP = ST_C[0][2];
  if (ST_PICK.join() !== '0,1,2,2' || !near(ST_HOT, 200) || !near(ST_LIFE, 59.5) || ST_BE.toFixed(2) !== '0.18' ||
    !near(ST_TRAP, 202) || !near(ST_C[1][1], 22) || !near(ST_C[1][2], 24) || Math.round(100 * (1 - ST_LIFE / ST_HOT)) !== 70) throw new Error('storage-tiers: data');
  var ST_TN = ['red', 'blue', 'purple'];
  var ST_W = [86, 92, 104, 104, 104, 104, 82];
  var stRows = ids('fno-a-st-r', ST_A.length);
  var stCol = function (a, t) { ST_A.forEach(function (_, k) { a.text('fno-a-st-r' + k + 't' + t, usd(ST_C[k][t], 2)); }); };
  var stPick = function (a) {
    ST_A.forEach(function (_, k) {
      ST_T.forEach(function (_, t) { if (t === ST_PICK[k]) a.add('fno-a-st-r' + k + 't' + t, 'fno-a-win'); else a.rm('fno-a-st-r' + k + 't' + t, 'fno-a-win'); });
      a.text('fno-a-st-r' + k + 'p', chip(ST_T[ST_PICK[k]][0], ST_TN[ST_PICK[k]]));
    });
  };

  S.push({
    level: 'mid', id: 'storage-tiers', title: 'Storage Tiers & Lifecycle', pillar: 'Storage', file: 'tiers.py',
    tag: 'Colder tiers store data cheaply but charge to <b>read</b> it, keep a <b>minimum</b> time and may take hours to restore. Choose by <b>age and read pattern</b>, then automate it with a lifecycle rule. (Goes past the Cloud track’s one-line “move old data to a cold tier”.)',
    code: [
      '# example prices: $/GB-month, $/GB read',
      'TIERS = {"hot": (0.020, 0.00),',
      '         "cool": (0.010, 0.01),',
      '         "archive": (0.002, 0.10)}',
      'AGES = [  # age, GB stored, GB read/month',
      '  ("0-30d", 1000, 2000),',
      '  ("31-90d", 2000, 200),',
      '  ("91-365d", 3000, 30),',
      '  (">1y", 4000, 5)]',
      'def cost(tier, gb, read):',
      '    store, fetch = TIERS[tier]',
      '    return gb * store + read * fetch',
      'all_hot = sum(g for _, g, _ in AGES) * .02',
      'print(all_hot)                  # 200.0',
      'plan, total = {}, 0',
      'for age, gb, read in AGES:',
      '    best = min(TIERS, key=lambda t:',
      '               cost(t, gb, read))',
      '    plan[age] = best',
      '    total += cost(best, gb, read)',
      'print(plan)  # hot, cool, archive, archive',
      'print(round(total, 2))          # 59.5',
      'print(cost("archive", 1000, 2000))  # 202',
      '# archive pays if reads < 18% a month',
      'print(round((0.02 - 0.002) / 0.1, 2))'
    ].join('\n'),
    html: svg() +
      I('fno-a-st-hl', 20, 8, 'PaperKite photo bucket · 10 TB · <b>example prices</b> · $ per month', { cls: 'label hidden' }) +
      I('fno-a-st-hd', 20, 32, cell(ST_W[0], 'age') + cell(ST_W[1], 'stored', 'r') + cell(ST_W[2], 'read / mo', 'r') +
        ST_T.map(function (t, j) { return cell(ST_W[3 + j], 'if ' + t[0], 'r'); }).join('') + cell(ST_W[6], 'pick', 'r'),
        { w: 760, h: 22, cls: 'fno-a-row fno-a-head hidden' }) +
      ST_A.map(function (r, k) {
        return I('fno-a-st-r' + k, 20, 58 + k * 50, cell(ST_W[0], r[0], 'm b') + cell(ST_W[1], comma(r[1]) + ' <small>GB</small>', 'r m') +
          cell(ST_W[2], '', 'r m', 'fno-a-st-r' + k + 'rd') +
          ST_T.map(function (_, t) { return cell(ST_W[3 + t], '', 'r fno-a-tc', 'fno-a-st-r' + k + 't' + t); }).join('') +
          cell(ST_W[6], '', 'r', 'fno-a-st-r' + k + 'p'), { w: 760, h: 42, cls: 'fno-a-row gray hidden' });
      }).join('') +
      I('fno-a-st-tier', 20, 268, '<div class="hd">tiers (example prices)</div><div class="fno-a-tt">' +
        '<span></span><i>store $/GB-mo</i><i>read $/GB</i><i>minimum</i><i>first byte</i>' +
        ST_T.map(function (t, j) {
          return chip(t[0], ST_TN[j]) + '<b>$' + t[1].toFixed(3) + '</b><b>$' + t[2].toFixed(2) + '</b><b>' + t[3] + '</b><b>' + t[4] + '</b>';
        }).join('') + '</div>', { w: 470, cls: 'card gray hidden' }) +
      noteBox('fno-a-st-n', 20, 268, 470) +
      I('fno-a-st-tot', 510, 268, '<div class="hd">$ per month</div>' +
        '<div class="fno-a-trow2"><i>all hot</i><span class="fno-a-bar red"><i id="fno-a-st-b0"></i></span><b id="fno-a-st-b0v">–</b></div>' +
        '<div class="fno-a-trow2"><i>lifecycle</i><span class="fno-a-bar green"><i id="fno-a-st-b1"></i></span><b id="fno-a-st-b1v">–</b></div>' +
        '<div class="fno-a-rule" id="fno-a-st-rule"></div>', { w: 270, cls: 'card green hidden' }) +
      moral('fno-a-st-moral', 398, 'Store by age, but price the reads — then let a rule move the data'),
    steps: [
      { line: [4, 5, 6, 7, 8], say: 'A 10 TB bucket of photos and logs, grouped by <b>age</b>. Most of it is old.', run: function (a) {
        a.show('fno-a-st-hl fno-a-st-hd');
        a.show(stRows);
      }, wait: 2600 },
      { line: [4, 5, 6, 7, 8], say: 'Now the <b>reads</b>: new data is read twice a month on average; data older than a year almost never.', run: function (a) {
        ST_A.forEach(function (r, k) { a.text('fno-a-st-r' + k + 'rd', comma(r[2]) + ' <small>GB</small>'); });
      }, wait: 2800 },
      { line: [12, 13], say: 'Everything in the <b>hot</b> tier: ' + usd(ST_HOT) + ' a month, no matter how old.', run: function (a) {
        ST_A.forEach(function (r, k) { a.text('fno-a-st-r' + k + 'rd', comma(r[2]) + ' <small>GB</small>'); });
        stCol(a, 0);
        a.show('fno-a-st-tot');
        a.css('fno-a-st-b0', 'width', '100%'); a.text('fno-a-st-b0v', usd(ST_HOT, 2));
      }, wait: 2800 },
      { line: [1, 2, 3], say: 'Colder tiers: <b>10×</b> cheaper to store in archive, but every GB read costs money, there is a <b>minimum</b> stay, and a restore can take <b>hours</b>.', run: function (a) {
        a.show('fno-a-st-tier');
      }, wait: 3400 },
      { line: [9, 10, 11], say: 'Cost of each age band in each tier = GB × store price + GB read × read price.', run: function (a) {
        stCol(a, 0); stCol(a, 1); stCol(a, 2);
      }, wait: 2800 },
      { line: [14, 15, 16, 17, 18, 19, 20], say: 'Pick the cheapest per band: <b>hot</b> for new data, <b>cool</b> for 31–90 days, <b>archive</b> after that.', run: function (a) {
        stCol(a, 0); stCol(a, 1); stCol(a, 2);
        stPick(a);
      }, wait: 3000 },
      { line: 22, say: 'The trap: put <b>new</b> data in archive and the read fees cost <b>' + usd(ST_TRAP) + '</b> instead of ' + usd(ST_C[0][0]) + '. Cold storage is only cheap if you rarely read it.', run: function (a) {
        stPick(a);
        a.add('fno-a-st-r0t2', 'fno-a-bad');
        a.hide('fno-a-st-tier');
        note(a, 'fno-a-st-n', 'red', 'Newest band in archive: ' + usd(ST_A[0][1] * ST_T[2][1]) + ' storage + <b>' + usd(ST_A[0][2] * ST_T[2][2]) + ' reads</b> = ' + usd(ST_TRAP) + '. Hot: ' + usd(ST_C[0][0]) + '.');
      }, wait: 3200 },
      { line: [23, 24], say: 'Rule of thumb: archive pays when less than <b>' + Math.round(100 * ST_BE) + '%</b> of the data is read per month. For 31–90 days archive is close (' + usd(ST_C[1][2]) + ' vs ' +
        usd(ST_C[1][1]) + '), and the 180-day minimum settles it: <b>cool</b>.', run: function (a) {
        a.rm('fno-a-st-r0t2', 'fno-a-bad');
        a.hide('fno-a-st-tier');
        a.add('fno-a-st-r1', 'glow');
        note(a, 'fno-a-st-n', 'purple', 'Break-even read share = (0.020 − 0.002) ÷ 0.10 = <b>' + Math.round(100 * ST_BE) + '%/mo</b>. Also check minimum stay and restore time.');
      }, wait: 3600 },
      { line: [19, 20, 21], say: 'Write it as a <b>lifecycle rule</b>: after 30 days → cool, after 90 → archive. The bill drops from ' + usd(ST_HOT) + ' to <b>' + usd(ST_LIFE, 2) + '</b> (−' +
        Math.round(100 * (1 - ST_LIFE / ST_HOT)) + '%), with no one moving files by hand.', run: function (a) {
        a.rm('fno-a-st-r1', 'glow');
        a.css('fno-a-st-b0', 'width', '100%'); a.text('fno-a-st-b0v', usd(ST_HOT, 2));
        a.css('fno-a-st-b1', 'width', pct(ST_LIFE / ST_HOT)); a.text('fno-a-st-b1v', usd(ST_LIFE, 2));
        a.text('fno-a-st-rule', 'rule: 30 d → <b>cool</b> · 90 d → <b>archive</b>');
        note(a, 'fno-a-st-n', 'green', 'Lifecycle rules run inside the storage service. Add one more: <b>delete</b> what you never need again.');
      }, wait: 3400 },
      { line: [16, 17, 23], say: 'Age decides where data lives; reads decide whether cold is really cheaper.', run: function (a) {
        a.show('fno-a-st-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rightsizing': {
      facts: [
        ['p95 / p99', 'The value that 95% (99%) of samples stay below. Size for it, not the average'],
        ['Headroom', 'A target such as 60–75% peak use leaves room for spikes, failover and growth'],
        ['Every dimension', 'CPU, memory, disk IOPS, network and GPU. The tightest one decides the size'],
        ['Size ladders', 'Sizes often double in both CPU and price, so one step down usually halves the cost'],
        ['Look-back window', 'Use at least 2–4 weeks of data so month-end and weekly peaks are included']
      ],
      pitfalls: [
        'Rightsizing on average CPU and making a busy service slow at peak.',
        'Ignoring memory: many tools show CPU by default, and memory may need an agent to be measured.',
        'Changing many machines at once, so you cannot tell which change caused a problem.',
        'Forgetting a commitment that is tied to the old size or family — shrinking may leave it unused.'
      ],
      uses: [
        'A monthly rightsizing report with p95 CPU and memory per VM, database and container.',
        'Container requests and limits: the same idea for pods — set requests near p95, not the max.',
        'Moving to a different family (more memory per vCPU) when memory, not CPU, is the limit.'
      ],
      interview: [
        { q: 'Why not rightsize on average CPU?', a: 'The average hides the busy hours. A service averaging 15% can peak at 60% every night, and sizing to the average would make it slow or fail exactly when it is needed.' },
        { q: 'How do you rightsize safely?', a: 'Use p95 or p99 for CPU and memory over several weeks, keep headroom, change one resource at a time in a low-risk window, watch latency and errors, and keep a quick rollback.' },
        { q: 'A VM shows 10% CPU but 70% memory. What do you do?', a: 'Do not shrink it on CPU. Consider a memory-optimised family with fewer vCPUs and the same memory, which can cut cost while keeping the RAM it needs.' }
      ]
    },

    'commitments-spot': {
      facts: [
        ['Commitment', 'A promise to pay for a level of usage (or spend) for 1 or 3 years in exchange for a discount'],
        ['Break-even', 'A committed unit pays off if it is busy more than (1 − discount) of the time'],
        ['Utilisation', 'Used commitment ÷ purchased commitment. Below ~95% means you bought too much'],
        ['Coverage', 'Discounted usage ÷ all eligible usage. Shows how much is still at on-demand price'],
        ['Spot / preemptible', 'Spare capacity at a large discount that the provider can take back with short notice']
      ],
      pitfalls: [
        'Buying commitments before rightsizing — you lock in the waste for years.',
        'Committing to the peak or to a forecast that never arrives.',
        'Forgetting that commitments are often tied to a region, family or service.',
        'Running stateful or customer-facing work on spot without a fallback.'
      ],
      uses: [
        'A steady base of web and database servers on commitments, peaks on demand.',
        'CI runners, batch jobs, rendering and model training on spot with checkpoints.',
        'Buying commitments in small slices every month or quarter instead of one big bet.'
      ],
      interview: [
        { q: 'How much should we commit?', a: 'Look at hourly usage over the last months and commit to the level that is busy more than (1 − discount) of the time — usually just above the floor. Re-check every month and buy in slices.' },
        { q: 'What is the difference between utilisation and coverage?', a: 'Utilisation asks how much of what you bought is used. Coverage asks how much of your usage gets a discount. High utilisation with low coverage means you could buy more; low utilisation means you bought too much.' },
        { q: 'When is spot a good idea?', a: 'For work that can be stopped and restarted without harm: batch processing, CI, training with checkpoints, stateless workers behind a queue. Not for a single database or a checkout service.' }
      ]
    },

    'storage-tiers': {
      facts: [
        ['Storage classes', 'Hot (frequent access), cool / infrequent, and archive tiers trade storage price against read price and speed'],
        ['Retrieval fees', 'Colder tiers charge per GB read and sometimes per request'],
        ['Minimum duration', 'Deleting or moving data early in a cold tier still bills the minimum days'],
        ['Lifecycle rule', 'An automatic rule: after N days move to a tier, after M days delete'],
        ['Break-even', 'Cold pays if storage saving per GB > read share × read price per GB']
      ],
      pitfalls: [
        'Archiving data that an analytics job scans every night.',
        'Millions of tiny objects: per-request and per-object fees can outweigh the storage saving.',
        'Moving data to archive and deleting it a month later, paying the minimum duration anyway.',
        'Forgetting restore time: archive can take hours, which may break a recovery plan.'
      ],
      uses: [
        'Logs: hot for 30 days, cool to 90, archive to the retention limit, then delete.',
        'Backups and compliance copies kept for years in archive.',
        'User uploads: hot while new, cool once access drops, with automatic tiering when the pattern is unknown.'
      ],
      interview: [
        { q: 'How do you choose a storage tier?', a: 'Look at size, age, read frequency, restore-time needs and retention. Compare monthly storage cost plus expected read cost per tier, check minimum duration, then encode the choice in a lifecycle rule.' },
        { q: 'Why can moving data to archive increase the bill?', a: 'Archive charges to read data and has a minimum storage duration. If the data is read often or deleted soon, read and early-delete fees can exceed the storage saving.' },
        { q: 'What is a lifecycle policy?', a: 'A rule attached to a bucket that moves objects between tiers or deletes them based on age or other conditions, so cost stays low without manual work.' }
      ]
    }
  });
})();
