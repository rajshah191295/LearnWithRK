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
    a.text('fno-a-rs-hc', which === 'avg' ? 'CPU · 平均' : 'CPU · p95');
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
      a.text('fno-a-rs-r' + i + 's', same ? '維持' : '−' + usd(RS_SAVE[i], RS_SAVE[i] % 1 ? 2 : 0));
      tone(a, 'fno-a-rs-r' + i, same ? 'blue' : 'green');
    });
  };
  var rsCostCol = function (a) {
    a.text('fno-a-rs-hs', '$/月');
    RS_VM.forEach(function (v, i) { a.text('fno-a-rs-r' + i + 's', usd(rsMo(v[1]))); a.text('fno-a-rs-r' + i + 'n', ''); });
    tone(a, rsRows, 'gray');
  };

  S.push({
    level: 'mid', id: 'rightsizing', title: 'ライトサイジング', pillar: '最適化', file: 'rightsize.py',
    tag: 'マシンを実際の使用量に合わせて縮小します。判断は平均ではなく <b>p95</b> で、<b>CPU とメモリ</b>の両方を見て、余裕を残します。（クラウドトラックでは平均 CPU で VM を半分にしました。ここでは安全なやり方を学びます。）',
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
      I('fno-a-rs-hl', 20, 8, 'PaperKite の VM · 月 730 時間 · <b>例示価格</b>', { cls: 'label hidden' }) +
      I('fno-a-rs-hd', 20, 32, cell(92, 'VM') + cell(40, 'サイズ') + cell(190, 'CPU · 平均', '', 'fno-a-rs-hc') + cell(190, 'メモリ · p95') +
        cell(70, '適合') + cell(84, '$/月', 'r', 'fno-a-rs-hs'), { w: 760, h: 22, cls: 'fno-a-row fno-a-head hidden' }) +
      RS_VM.map(function (v, i) {
        return I('fno-a-rs-r' + i, 20, 58 + i * 48, cell(92, v[0], 'm b') + cell(40, chip(RS_SZ[v[1]][0], RS_ST[v[1]])) +
          rsMeter('fno-a-rs-r' + i + 'c', 'CPU') + rsMeter('fno-a-rs-r' + i + 'm', 'メモリ') +
          cell(70, '', 'fno-a-fit', 'fno-a-rs-r' + i + 'n') + cell(84, '–', 'r b', 'fno-a-rs-r' + i + 's'),
          { w: 760, h: 40, cls: 'fno-a-row gray hidden' });
      }).join('') +
      I('fno-a-rs-lad', 20, 306, '<div class="hd">サイズ表 · $/h（例）</div><div class="fno-a-lad">' + RS_SZ.map(function (z, k) {
        return '<span>' + chip(z[0], RS_ST[k]) + ' ' + z[1] + ' vCPU · ' + z[2] + ' GB · <b>$' + z[3].toFixed(2) + '</b></span>';
      }).join('') + '</div>', { w: 424, cls: 'card purple hidden' }) +
      noteBox('fno-a-rs-n', 460, 306, 320) +
      moral('fno-a-rs-moral', 398, 'ピーク時間帯に合わせ、すべてのリソースで、余裕を持ってサイズを決める'),
    steps: [
      { line: [4, 5, 6, 7, 8, 9], say: '5 台の VM のコストは月 <b>' + usd(RS_BEFORE) + '</b> です。サイズは適切でしょうか？', run: function (a) {
        a.show('fno-a-rs-hl fno-a-rs-hd');
        a.show(rsRows);
        rsCostCol(a);
      }, wait: 2600 },
      { line: 7, say: 'ダッシュボードには<b>平均 CPU</b> が表示されています：3〜15%。これだけを根拠に縮小すると、月 ' + usd(sum(RS_NSAVE), 2) + ' を「節約」できそうですが…', run: function (a) {
        rsCostCol(a);
        rsCpu(a, 'avg');
        RS_VM.forEach(function (v, i) { a.text('fno-a-rs-r' + i + 'n', '→ ' + chip(RS_SZ[RS_NAIVE[i]][0], 'amber') + ' ?'); });
        note(a, 'fno-a-rs-n', 'amber', '平均 CPU だけで判断：すべてを縮小し、節約額は ' + usd(sum(RS_NSAVE), 2) + '/月。話がうますぎませんか？');
      }, wait: 3000 },
      { line: [4, 7], say: '…しかし平均はピーク時間帯を隠します。<b>p95</b>（95% の時間がこれ以下）で見ると、worker は <b>' + Math.round(100 * RS_VM[2][3]) + '%</b> で動いています。15% ではありません。', run: function (a) {
        rsCostCol(a);
        rsCpu(a, 'p95');
        a.add('fno-a-rs-r2', 'glow');
        note(a, 'fno-a-rs-n', 'red', 'worker：平均 15%、p95 60%。<b>s</b> に縮小すると、夜間ジョブが極端に遅くなります。');
      }, wait: 3200 },
      { line: [4, 8], say: '次に<b>メモリ</b>を加えます。cache は CPU をほとんど使いませんが、RAM の <b>' + Math.round(100 * RS_VM[3][4]) + '%</b> を使っています。CPU だけで判断していたら縮小していたでしょう。', run: function (a) {
        a.rm('fno-a-rs-r2', 'glow');
        rsCpu(a, 'p95'); rsMem(a, true);
        a.add('fno-a-rs-r3', 'glow');
        note(a, 'fno-a-rs-n', 'red', 'cache：CPU 10%、メモリ 65%。小さいサイズにするとメモリが不足します。');
      }, wait: 3000 },
      { line: [10, 11, 12, 13, 14, 15, 16, 17, 18], say: 'ルール：必要量 = サイズ × p95 ÷ <b>' + RS_TARGET.toFixed(2) + '</b>（30% の余裕）を、CPU <b>と</b>メモリの両方で計算します。両方に収まる最も安いサイズを選びます。', run: function (a) {
        a.rm('fno-a-rs-r3', 'glow');
        rsCpu(a, 'p95'); rsMem(a, true);
        a.add(rsRows, 'fno-a-showtgt');
        a.show('fno-a-rs-lad');
        note(a, 'fno-a-rs-n', 'purple', '破線は目標の 70% です。api-1：16 × 0.18 ÷ 0.7 = 4.1 vCPU、32 × 0.30 ÷ 0.7 = 13.7 GB → <b>l</b>。');
      }, wait: 3400 },
      { line: [19, 20, 21, 22], say: 'API サーバーは 2 台とも <b>l</b>（xl の半分）に収まります：1 台あたり月 <b>−' + usd(RS_SAVE[0]) + '</b> です。', run: function (a) {
        a.add(rsRows, 'fno-a-showtgt');
        a.text('fno-a-rs-hs', '削減額/月');
        rsDecide(a, [0, 1]);
      }, wait: 2800 },
      { line: [7, 8, 23], say: 'worker（p95 で高負荷）と cache（メモリ）はサイズを<b>維持</b>します。ここが要点です：ライトサイジングは常に縮小することではありません。', run: function (a) {
        a.text('fno-a-rs-hs', '削減額/月');
        rsDecide(a, [0, 1, 2, 3]);
      }, wait: 3000 },
      { line: [9, 22], say: 'batch-dev はほとんど仕事をしていません：<b>m → s</b> で −' + usd(RS_SAVE[4], 2) + '.', run: function (a) {
        a.text('fno-a-rs-hs', '削減額/月');
        rsDecide(a, range(RS_VM.length));
      }, wait: 2600 },
      { line: [23, 24], say: usd(RS_BEFORE) + ' → <b>' + usd(RS_AFTER, 2) + '</b>/月（−' + Math.round(100 * RS_SAVED / RS_BEFORE) + '%）になり、何も壊れません。VM は 1 台ずつ変更し、1 週間様子を見ます。', run: function (a) {
        a.text('fno-a-rs-hs', '削減額/月');
        rsDecide(a, range(RS_VM.length));
        note(a, 'fno-a-rs-n', 'green', '削減額 <b>' + usd(RS_SAVED, 2) + '/月</b>（元の ' + usd(RS_BEFORE) + '）。VM は 1 台ずつ展開し、p95 レイテンシを確認し、ロールバック手段を用意します。');
      }, wait: 3200 },
      { line: [14, 15, 17], say: 'ピーク時間帯を使い、すべてのリソースを見て、余裕を残す。', run: function (a) {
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
    if (c > 0) { a.show('fno-a-cs-line'); a.move('fno-a-cs-line', 36, CS_BOT - c * CS_PX); a.text('fno-a-cs-lt', 'コミット = ' + c); }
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
    level: 'mid', id: 'commitments-spot', title: 'コミットメントとスポット', pillar: '料金', file: 'commit.py',
    tag: 'コミットメントは、どのみち支払う使用量を約束する代わりに割引を得る仕組みです。ピークではなく安定した<b>最低水準</b>にコミットし、中断できる処理は<b>スポット</b>で動かします。（クラウドトラックの「コミット = 40% 割引」をさらに掘り下げます。）',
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
      I('fno-a-cs-rg', 20, 8, '<span class="region-l">稼働中のインスタンス · 1 日 · 2 時間ごと</span>', { w: 490, h: 338, cls: 'region hidden' }) +
      CS_U.map(function (u, k) {
        return I('fno-a-cs-c' + k, CS_X(k), CS_BOT - CS_PEAK * CS_PX - 4, '<span class="fno-a-pile" style="height:' + (CS_PEAK * CS_PX + 4) + 'px">' +
          '<i class="fno-a-seg green" id="fno-a-cs-c' + k + 'g"></i><i class="fno-a-seg fno-a-idle" id="fno-a-cs-c' + k + 'i"></i>' +
          '<i class="fno-a-seg amber" id="fno-a-cs-c' + k + 'o"></i></span><small class="fno-a-cm">' + String(2 * k).replace(/^(\d)$/, '0$1') + '</small>',
          { w: 30, h: CS_PEAK * CS_PX + 22, cls: 'fno-a-col hidden' });
      }).join('') +
      I('fno-a-cs-line', 36, CS_BOT - 7 * CS_PX, '<span class="fno-a-clt" id="fno-a-cs-lt">コミット</span>', { w: 470, h: 0, cls: 'fno-a-cline hidden' }) +
      I('fno-a-cs-lg', 34, 324, '<span class="fno-a-lg"><i class="fno-a-sw green"></i>コミット済み・使用中</span><span class="fno-a-lg"><i class="fno-a-sw fno-a-idle"></i>コミット済み・アイドル</span>' +
        '<span class="fno-a-lg"><i class="fno-a-sw amber"></i>オンデマンド</span>', { w: 470, cls: 'fno-a-legend hidden' }) +
      I('fno-a-cs-cost', 530, 8, '<div class="hd"><b id="fno-a-cs-k">0</b> にコミット · 1 日あたりの $</div>' +
        '<div class="field fno-a-trow"><i>コミット分</i><b id="fno-a-cs-v0">–</b></div>' +
        '<div class="field fno-a-trow"><i>オンデマンド</i><b id="fno-a-cs-v1">–</b></div>' +
        '<div class="field fno-a-trow"><i>アイドル（無駄）</i><b id="fno-a-cs-v2">–</b></div>' +
        '<div class="field fno-a-trow"><i>合計</i><b id="fno-a-cs-v3">–</b></div>', { w: 250, cls: 'card blue hidden' }) +
      I('fno-a-cs-tb', 530, 168, '<div class="hd">コミット水準 → $ / 日</div>' + CS_TBL.map(function (t, j) {
        return '<div class="field fno-a-trow hidden" id="fno-a-cs-t' + j + '"><i>' + (t === 0 ? 'なし' : t + ' 台') + '</i><b>' + usd(CS_ALL[t].tot, 2) + '</b></div>';
      }).join(''), { w: 250, cls: 'card purple hidden' }) +
      I('fno-a-cs-sp', 530, 168, '<div class="hd">スポット · 夜間バッチ 40 時間</div>' +
        '<div class="field fno-a-trow"><i>オンデマンド $0.10/h</i><b>' + usd(CS_JOB * CS_OD, 2) + '</b></div>' +
        '<div class="field fno-a-trow"><i>スポット $0.03/h</i><b>' + usd(CS_JOB * CS_SPOT, 2) + '</b></div>' +
        '<div class="field fno-a-trow"><i>+10% 中断後のやり直し</i><b>' + usd(CS_JOB * CS_SPOT * CS_REDO, 2) + '</b></div>', { w: 250, cls: 'card green hidden' }) +
      noteBox('fno-a-cs-n', 20, 354, 760) +
      moral('fno-a-cs-moral', 398, '最低水準にコミットし、ピークはオンデマンドで払い、止まってもよい処理にはスポットを使う'),
    steps: [
      { line: [1, 2], say: 'PaperKite の web 層の典型的な 1 日：夜は <b>' + CS_FLOOR + '</b> インスタンス、昼には最大 <b>' + CS_PEAK + '</b> まで増えます。', run: function (a) {
        a.show('fno-a-cs-rg fno-a-cs-lg');
        csDraw(a, 0);
        a.hide('fno-a-cs-cost');
      }, wait: 2800 },
      { line: [3, 8], say: 'すべて<b>オンデマンド</b>（例示価格 $0.10/h）だと、1 日 <b>' + usd(CS_ALL[0].tot, 2) + '</b>。柔軟ですが、定価です。', run: function (a) {
        csDraw(a, 0);
      }, wait: 2800 },
      { line: [4, 5, 6, 7, 9], say: '<b>コミットメント</b>（1 年または 3 年）で 40% 割引になりますが、使っても使わなくても毎時間支払います。<b>ピーク</b>（' + CS_PEAK + '）にコミットすると、灰色の部分が無駄になります： ' + usd(CS_ALL[CS_PEAK].tot, 2) + '/日。', run: function (a) {
        csDraw(a, CS_PEAK);
      }, wait: 3400 },
      { line: [5, 6, 7], say: '代わりに<b>最低水準</b>（' + CS_FLOOR + '）にコミットします：アイドルなコミットメントはなく、ピークはオンデマンドで払います。 ' + usd(CS_ALL[CS_FLOOR].tot, 2) + '/日。', run: function (a) {
        csDraw(a, CS_FLOOR);
      }, wait: 3000 },
      { line: [10, 11], say: 'すべての水準を試します。最も安いのは <b>' + CS_BEST + '</b>: ' + usd(CS_ALL[CS_BEST].tot, 2) + '/日。最低水準のすぐ上で、ピークよりはるかに低い水準です。', run: function (a) {
        csTable(a, CS_TBL.length);
        csDraw(a, CS_BEST);
        a.add('fno-a-cs-t' + CS_TBL.indexOf(CS_BEST), 'fno-a-best');
      }, wait: 3200 },
      { line: [12, 13, 14, 15], say: 'なぜ 7 なのでしょうか？コミットした 1 台のコストはオンデマンドの 60% なので、<b>60% を超える</b>時間稼働していれば元が取れます。7 台目の稼働率は ' +
        Math.round(100 * csBusy(7)) + '%、8 台目はわずか ' + Math.round(100 * csBusy(8)) + '%.', run: function (a) {
        csDraw(a, CS_BEST);
        note(a, 'fno-a-cs-n', 'purple', '損益分岐点 = 1 − 割引率 = 稼働率 <b>60%</b>。7 台目： ' + Math.round(100 * csBusy(7)) + '% ✓ コミット · 8 台目： ' + Math.round(100 * csBusy(8)) + '% ✗ オンデマンド。');
      }, wait: 3400 },
      { line: [16, 17, 18], say: '追跡する数値は 2 つです：<b>使用率</b> ' + Math.round(100 * CS_UTIL) + '%（コミットメントのうち使われている割合）と<b>カバレッジ</b> ' + Math.round(100 * CS_COVER) + '%（使用量のうち割引が適用されている割合）。', run: function (a) {
        csDraw(a, CS_BEST);
        note(a, 'fno-a-cs-n', 'blue', '使用率 = 使用分 ÷ コミット分 = <b>' + Math.round(100 * CS_UTIL) + '%</b> · カバレッジ = 割引適用分 ÷ 全使用量 = <b>' + Math.round(100 * CS_COVER) + '%</b>。毎月、両方を見直します。');
      }, wait: 3400 },
      { line: [19, 20, 21, 22], say: '<b>スポット</b>容量は、大幅な割引で提供される余剰容量で、短い予告で回収されることがあります。再開できるバッチジョブには向いていますが、チェックアウトには向きません。', run: function (a) {
        csDraw(a, CS_BEST);
        a.hide('fno-a-cs-tb');
        a.show('fno-a-cs-sp');
        note(a, 'fno-a-cs-n', 'green', 'スポット： ' + usd(CS_JOB * CS_OD, 2) + ' → <b>' + usd(CS_JOB * CS_SPOT * CS_REDO, 2) + '</b>（作業の 10% をやり直した後でも）。チェックポイントとリトライが必要です。');
      }, wait: 3400 },
      { line: [10, 11, 22], say: '常に使う分にはコミットし、ピークはオンデマンドで払い、止まってもよい処理にはスポットを使う。', run: function (a) {
        a.show('fno-a-cs-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Storage tiers & lifecycle ======================= */
  /* tier: $/GB-month stored, $/GB read, minimum days, time to first byte */
  var ST_T = [['hot', 0.020, 0.00, '–', 'ms'], ['cool', 0.010, 0.01, '30 d', 'ms'], ['archive', 0.002, 0.10, '180 d', '数時間']];
  var ST_A = [['0–30 d', 1000, 2000], ['31–90 d', 2000, 200], ['91–365 d', 3000, 30], ['> 1 年', 4000, 5]];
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
    level: 'mid', id: 'storage-tiers', title: 'ストレージ階層とライフサイクル', pillar: 'ストレージ', file: 'tiers.py',
    tag: 'コールドな階層ほど保存は安いものの、<b>読み取り</b>に料金がかかり、<b>最低</b>保存期間があり、復元に数時間かかることもあります。<b>データの古さと読み取りパターン</b>で選び、ライフサイクルルールで自動化します。（クラウドトラックの「古いデータはコールド層へ」という 1 行の先へ進みます。）',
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
      I('fno-a-st-hl', 20, 8, 'PaperKite の写真バケット · 10 TB · <b>例示価格</b> · 月あたりの $', { cls: 'label hidden' }) +
      I('fno-a-st-hd', 20, 32, cell(ST_W[0], '経過期間') + cell(ST_W[1], '保存量', 'r') + cell(ST_W[2], '読み取り / 月', 'r') +
        ST_T.map(function (t, j) { return cell(ST_W[3 + j], 'if ' + t[0], 'r'); }).join('') + cell(ST_W[6], '選択', 'r'),
        { w: 760, h: 22, cls: 'fno-a-row fno-a-head hidden' }) +
      ST_A.map(function (r, k) {
        return I('fno-a-st-r' + k, 20, 58 + k * 50, cell(ST_W[0], r[0], 'm b') + cell(ST_W[1], comma(r[1]) + ' <small>GB</small>', 'r m') +
          cell(ST_W[2], '', 'r m', 'fno-a-st-r' + k + 'rd') +
          ST_T.map(function (_, t) { return cell(ST_W[3 + t], '', 'r fno-a-tc', 'fno-a-st-r' + k + 't' + t); }).join('') +
          cell(ST_W[6], '', 'r', 'fno-a-st-r' + k + 'p'), { w: 760, h: 42, cls: 'fno-a-row gray hidden' });
      }).join('') +
      I('fno-a-st-tier', 20, 268, '<div class="hd">階層（例示価格）</div><div class="fno-a-tt">' +
        '<span></span><i>保存 $/GB 月</i><i>読み取り $/GB</i><i>最低期間</i><i>最初のバイトまで</i>' +
        ST_T.map(function (t, j) {
          return chip(t[0], ST_TN[j]) + '<b>$' + t[1].toFixed(3) + '</b><b>$' + t[2].toFixed(2) + '</b><b>' + t[3] + '</b><b>' + t[4] + '</b>';
        }).join('') + '</div>', { w: 470, cls: 'card gray hidden' }) +
      noteBox('fno-a-st-n', 20, 268, 470) +
      I('fno-a-st-tot', 510, 268, '<div class="hd">月あたりの $</div>' +
        '<div class="fno-a-trow2"><i>すべてホット</i><span class="fno-a-bar red"><i id="fno-a-st-b0"></i></span><b id="fno-a-st-b0v">–</b></div>' +
        '<div class="fno-a-trow2"><i>ライフサイクル</i><span class="fno-a-bar green"><i id="fno-a-st-b1"></i></span><b id="fno-a-st-b1v">–</b></div>' +
        '<div class="fno-a-rule" id="fno-a-st-rule"></div>', { w: 270, cls: 'card green hidden' }) +
      moral('fno-a-st-moral', 398, '古さで保存先を決め、読み取りも価格に入れる。あとはルールに移動を任せる'),
    steps: [
      { line: [4, 5, 6, 7, 8], say: '写真とログの 10 TB のバケットを<b>古さ</b>でグループ化しました。大半は古いデータです。', run: function (a) {
        a.show('fno-a-st-hl fno-a-st-hd');
        a.show(stRows);
      }, wait: 2600 },
      { line: [4, 5, 6, 7, 8], say: '次に<b>読み取り</b>です：新しいデータは平均で月 2 回読まれますが、1 年より古いデータはほとんど読まれません。', run: function (a) {
        ST_A.forEach(function (r, k) { a.text('fno-a-st-r' + k + 'rd', comma(r[2]) + ' <small>GB</small>'); });
      }, wait: 2800 },
      { line: [12, 13], say: 'すべてを<b>ホット</b>層に置くと、月額 ' + usd(ST_HOT) + ' です。データの古さには関係ありません。', run: function (a) {
        ST_A.forEach(function (r, k) { a.text('fno-a-st-r' + k + 'rd', comma(r[2]) + ' <small>GB</small>'); });
        stCol(a, 0);
        a.show('fno-a-st-tot');
        a.css('fno-a-st-b0', 'width', '100%'); a.text('fno-a-st-b0v', usd(ST_HOT, 2));
      }, wait: 2800 },
      { line: [1, 2, 3], say: 'コールドな階層：archive なら保存は <b>10 倍</b>安くなりますが、読み取る GB ごとに料金がかかり、<b>最低</b>保存期間があり、復元には<b>数時間</b>かかることもあります。', run: function (a) {
        a.show('fno-a-st-tier');
      }, wait: 3400 },
      { line: [9, 10, 11], say: '各階層での各年齢区分のコスト = GB × 保存単価 + 読み取り GB × 読み取り単価。', run: function (a) {
        stCol(a, 0); stCol(a, 1); stCol(a, 2);
      }, wait: 2800 },
      { line: [14, 15, 16, 17, 18, 19, 20], say: '区分ごとに最も安い階層を選びます：新しいデータは <b>hot</b>、31〜90 日は <b>cool</b>、それ以降は <b>archive</b>。', run: function (a) {
        stCol(a, 0); stCol(a, 1); stCol(a, 2);
        stPick(a);
      }, wait: 3000 },
      { line: 22, say: '落とし穴：<b>新しい</b>データを archive に置くと、読み取り料金で <b>' + usd(ST_TRAP) + '</b> になります。ホット層なら ' + usd(ST_C[0][0]) + '。コールドストレージが安いのは、めったに読み取らない場合だけです。', run: function (a) {
        stPick(a);
        a.add('fno-a-st-r0t2', 'fno-a-bad');
        a.hide('fno-a-st-tier');
        note(a, 'fno-a-st-n', 'red', '最新の区分を archive に置くと： ' + usd(ST_A[0][1] * ST_T[2][1]) + ' の保存料 + <b>' + usd(ST_A[0][2] * ST_T[2][2]) + ' の読み取り料</b> = ' + usd(ST_TRAP) + '。ホット層なら ' + usd(ST_C[0][0]) + '.');
      }, wait: 3200 },
      { line: [23, 24], say: '目安：毎月読み取られるデータが <b>' + Math.round(100 * ST_BE) + '%</b> 未満なら archive が得です。31〜90 日では archive も僅差です（' + usd(ST_C[1][2]) + ' vs ' +
        usd(ST_C[1][1]) + '）が、180 日の最低保存期間が決め手となり <b>cool</b> を選びます。', run: function (a) {
        a.rm('fno-a-st-r0t2', 'fno-a-bad');
        a.hide('fno-a-st-tier');
        a.add('fno-a-st-r1', 'glow');
        note(a, 'fno-a-st-n', 'purple', '損益分岐となる読み取り割合 = (0.020 − 0.002) ÷ 0.10 = <b>' + Math.round(100 * ST_BE) + '%/月</b>。最低保存期間と復元時間も確認します。');
      }, wait: 3600 },
      { line: [19, 20, 21], say: 'これを<b>ライフサイクルルール</b>として書きます：30 日後 → cool、90 日後 → archive。請求額は ' + usd(ST_HOT) + ' から <b>' + usd(ST_LIFE, 2) + '</b> (−' +
        Math.round(100 * (1 - ST_LIFE / ST_HOT)) + '%) に下がり、誰も手作業でファイルを移動する必要はありません。', run: function (a) {
        a.rm('fno-a-st-r1', 'glow');
        a.css('fno-a-st-b0', 'width', '100%'); a.text('fno-a-st-b0v', usd(ST_HOT, 2));
        a.css('fno-a-st-b1', 'width', pct(ST_LIFE / ST_HOT)); a.text('fno-a-st-b1v', usd(ST_LIFE, 2));
        a.text('fno-a-st-rule', 'ルール：30 日 → <b>cool</b> · 90 日 → <b>archive</b>');
        note(a, 'fno-a-st-n', 'green', 'ライフサイクルルールはストレージサービスの中で動きます。もう 1 つ加えましょう：二度と必要のないものは<b>削除</b>します。');
      }, wait: 3400 },
      { line: [16, 17, 23], say: '古さでデータの置き場所が決まり、読み取りでコールドが本当に安いかが決まる。', run: function (a) {
        a.show('fno-a-st-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rightsizing': {
      facts: [
        ['p95 / p99', 'サンプルの 95%（99%）がこれ以下に収まる値。平均ではなくこれに合わせてサイズを決める'],
        ['余裕（ヘッドルーム）', 'ピーク時の使用率の目標を 60〜75% などにして、急増、フェイルオーバー、成長に備える余地を残す'],
        ['すべての次元', 'CPU、メモリ、ディスク IOPS、ネットワーク、GPU。最も厳しいものがサイズを決める'],
        ['サイズ表', 'サイズは CPU も価格も 2 倍ずつ増えることが多く、1 段階下げるとコストはたいてい半分になる'],
        ['振り返り期間', '月末や週ごとのピークが含まれるよう、少なくとも 2〜4 週間分のデータを使う']
      ],
      pitfalls: [
        '平均 CPU でライトサイジングし、高負荷のサービスをピーク時に遅くしてしまうこと。',
        'メモリを無視すること：多くのツールは既定で CPU を表示し、メモリの測定にはエージェントが必要な場合があります。',
        '多くのマシンを一度に変更し、どの変更が問題の原因か分からなくなること。',
        '古いサイズやファミリーに結び付いたコミットメントを忘れること。縮小すると使われないまま残る可能性があります。'
      ],
      uses: [
        'VM、データベース、コンテナごとの p95 の CPU とメモリを載せた毎月のライトサイジングレポート。',
        'コンテナの requests と limits：Pod にも同じ考え方を使う。requests は最大値ではなく p95 付近に設定する。',
        'CPU ではなくメモリが制約になっている場合に、別のファミリー（vCPU あたりのメモリが多いもの）へ移行する。'
      ],
      interview: [
        { q: '平均 CPU でライトサイジングしないのはなぜですか？', a: '平均はピーク時間帯を隠します。平均 15% のサービスが毎晩 60% に達することもあり、平均に合わせてサイズを決めると、まさに必要なときに遅くなったり失敗したりします。' },
        { q: 'ライトサイジングを安全に行うには？', a: '数週間分の CPU とメモリの p95 または p99 を使い、余裕を残し、リスクの低い時間帯にリソースを 1 つずつ変更し、レイテンシとエラーを監視し、すぐにロールバックできるようにします。' },
        { q: 'ある VM は CPU 10%、メモリ 70% です。どうしますか？', a: 'CPU を根拠に縮小してはいけません。vCPU が少なくメモリが同じメモリ最適化ファミリーを検討します。必要な RAM を保ちつつ、コストを下げられます。' }
      ]
    },

    'commitments-spot': {
      facts: [
        ['コミットメント', '一定の使用量（または支出額）を 1 年または 3 年支払うと約束し、その代わりに割引を受けること'],
        ['損益分岐点', 'コミットした 1 単位は、(1 − 割引率) を超える時間稼働していれば元が取れる'],
        ['使用率', '使用したコミットメント ÷ 購入したコミットメント。約 95% を下回るなら買いすぎ'],
        ['カバレッジ', '割引適用の使用量 ÷ 対象となる全使用量。まだオンデマンド価格で払っている量が分かる'],
        ['スポット / プリエンプティブル', '大幅な割引で提供される余剰容量。プロバイダーは短い予告で回収できる']
      ],
      pitfalls: [
        'ライトサイジングの前にコミットメントを購入すること。無駄を何年も固定してしまいます。',
        'ピークや、実現しない予測に合わせてコミットすること。',
        'コミットメントは多くの場合、リージョン、ファミリー、サービスに結び付いていることを忘れること。',
        'ステートフルな処理や顧客向けの処理を、フォールバックなしでスポットで動かすこと。'
      ],
      uses: [
        'web とデータベースの安定した基盤はコミットメントで、ピークはオンデマンドで。',
        'CI ランナー、バッチジョブ、レンダリング、モデルの学習をチェックポイント付きでスポットで動かす。',
        '一度に大きく賭けるのではなく、毎月や四半期ごとに少しずつコミットメントを購入する。'
      ],
      interview: [
        { q: 'どれだけコミットすべきですか？', a: '過去数か月の時間ごとの使用量を見て、(1 − 割引率) を超える時間稼働している水準にコミットします。通常は最低水準のすぐ上です。毎月見直し、少しずつ購入します。' },
        { q: '使用率とカバレッジの違いは何ですか？', a: '使用率は、購入した分のうちどれだけ使っているかを示します。カバレッジは、使用量のうちどれだけに割引が適用されているかを示します。使用率が高くカバレッジが低いなら、もっと購入できます。使用率が低いなら、買いすぎです。' },
        { q: 'スポットが適しているのはどんなときですか？', a: '害なく停止・再開できる処理です：バッチ処理、CI、チェックポイント付きの学習、キューの背後にあるステートレスなワーカー。単一のデータベースやチェックアウトサービスには向きません。' }
      ]
    },

    'storage-tiers': {
      facts: [
        ['ストレージクラス', 'ホット（頻繁なアクセス）、クール / 低頻度アクセス、アーカイブの各階層で、保存料金と読み取り料金・速度がトレードオフになる'],
        ['取り出し料金', 'コールドな階層は読み取る GB ごとに、場合によってはリクエストごとにも課金する'],
        ['最低保存期間', 'コールドな階層でデータを早く削除・移動しても、最低日数分は課金される'],
        ['ライフサイクルルール', '自動ルール：N 日後に別の階層へ移動し、M 日後に削除する'],
        ['損益分岐点', 'GB あたりの保存料の節約 > 読み取り割合 × GB あたりの読み取り単価 なら、コールドが得']
      ],
      pitfalls: [
        '分析ジョブが毎晩スキャンするデータをアーカイブすること。',
        '何百万もの小さなオブジェクト：リクエスト単位やオブジェクト単位の料金が、保存料の節約を上回ることがあります。',
        'データをアーカイブへ移して 1 か月後に削除し、結局は最低保存期間分を支払うこと。',
        '復元時間を忘れること：アーカイブは数時間かかることがあり、復旧計画が成り立たなくなる可能性があります。'
      ],
      uses: [
        'ログ：30 日まではホット、90 日まではクール、保持期限まではアーカイブ、その後は削除。',
        'バックアップやコンプライアンス用のコピーを何年もアーカイブに保管する。',
        'ユーザーのアップロード：新しいうちはホット、アクセスが減ったらクール。パターンが分からない場合は自動階層化を使う。'
      ],
      interview: [
        { q: 'ストレージ階層はどう選びますか？', a: 'サイズ、古さ、読み取り頻度、必要な復元時間、保持期間を見ます。階層ごとに月々の保存コストと想定される読み取りコストを比べ、最低保存期間を確認し、その選択をライフサイクルルールに落とし込みます。' },
        { q: 'データをアーカイブへ移すと請求額が増えることがあるのはなぜですか？', a: 'アーカイブはデータの読み取りに料金がかかり、最低保存期間があります。データが頻繁に読まれたり、すぐに削除されたりすると、読み取り料金や早期削除の料金が保存料の節約を上回ることがあります。' },
        { q: 'ライフサイクルポリシーとは何ですか？', a: 'バケットに設定するルールで、古さなどの条件に基づいてオブジェクトを階層間で移動したり削除したりします。手作業なしでコストを低く保てます。' }
      ]
    }
  });
})();
