/* System Design track — advanced lessons (level 'adv'), builder B:
 * sharding & consistent hashing, consistency & CAP (quorums), rate limiting (token bucket).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below and checked (throws if it drifts);
 * every step sets its end state, so fast-forward lands on the same picture as playback.
 * CSS: advanced.css (every class and id prefixed sds-b-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'sds-b-';
  /* 'a b c' -> 'sds-b-a sds-b-b sds-b-c' (ids are always built from fixed keys, never display text) */
  var q = function (s) { return String(s).trim().split(/\s+/).map(function (x) { return P + x; }).join(' '); };
  var must = function (ok, what) { if (!ok) throw new Error('system-design advanced: ' + what); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (xs) { return xs.reduce(function (t, v) { return t + v; }, 0); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var r1 = function (v) { return (Math.round(v * 10) / 10).toFixed(1); };
  var field = function (label, id, v) { return '<div class="field"><i>' + label + '</i><b id="' + P + id + '">' + (v === undefined ? '–' : v) + '</b></div>'; };
  /* simple table: ids <id>-r<k>-c<j>; cols = [[label, width]] */
  var tbl = function (id, x, y, title, cols, rows, cls) {
    var h = '<div class="sds-b-tt">' + title + '</div><div class="sds-b-tr sds-b-th">' + cols.map(function (c) {
      return '<span style="width:' + c[1] + 'px">' + c[0] + '</span>';
    }).join('') + '</div>';
    rows.forEach(function (r, k) {
      h += '<div class="sds-b-tr" id="' + P + id + '-r' + k + '">' + r.map(function (v, j) {
        return '<span id="' + P + id + '-r' + k + '-c' + j + '" style="width:' + cols[j][1] + 'px">' + v + '</span>';
      }).join('') + '</div>';
    });
    return I(P + id, x, y, h, { cls: 'sds-b-tbl ' + (cls || 'gray') + ' hidden' });
  };
  var cell = function (id, k, j) { return P + id + '-r' + k + '-c' + j; };
  var MARKS = 'sds-b-bad sds-b-ok sds-b-warn';

  var S = [];

  /* ======================= 1. Sharding & consistent hashing ======================= */
  var CH_K = ['ana', 'ben', 'cai', 'dev', 'eli', 'fay', 'gus', 'hal'];   /* user keys (display) */
  var CH_H = [7, 18, 24, 41, 50, 65, 77, 95];                            /* stand-in hash, 0..99 */
  var CH_S = ['A', 'B', 'C', 'D'];                                       /* servers */
  var CH_T = ['blue', 'green', 'purple', 'amber'];
  var CH_C1 = [[30, 0], [60, 1], [90, 2]];                               /* [spot, server] */
  var CH_C2 = [[30, 0], [55, 3], [60, 1], [90, 2]];
  var CH_C3 = [[3, 3], [13, 1], [30, 0], [36, 0], [45, 2], [55, 3], [60, 1], [72, 1], [81, 3], [85, 0], [90, 2], [99, 2]];
  var CH_CF = [CH_C1, CH_C2, CH_C3];
  var chOwner = function (cf, h) {
    for (var i = 0; i < cf.length; i++) if (cf[i][0] >= h) return cf[i][1];
    return cf[0][1];
  };
  var chShares = function (cf) {
    var s = [0, 0, 0, 0];
    cf.forEach(function (p, i) { var prev = i ? cf[i - 1][0] : cf[cf.length - 1][0] - 100; s[p[1]] += p[0] - prev; });
    return s;
  };
  var CH_M3 = CH_H.map(function (h) { return h % 3; }), CH_M4 = CH_H.map(function (h) { return h % 4; });
  var CH_MV = range(8).filter(function (k) { return CH_M3[k] !== CH_M4[k]; });
  var CH_O = CH_CF.map(function (cf) { return CH_H.map(function (h) { return chOwner(cf, h); }); });
  var CH_MV2 = range(8).filter(function (k) { return CH_O[0][k] !== CH_O[1][k]; });
  var CH_SH = CH_CF.map(chShares);
  var CH_SPREAD = CH_SH.slice(1).map(function (s) { return Math.max.apply(null, s) / Math.min.apply(null, s); });
  must(CH_MV.join() === '0,1,3,5,6,7' && CH_O[0].join() === '0,0,0,1,1,2,2,0' && CH_O[1].join() === '0,0,0,3,3,2,2,0' &&
    CH_MV2.join() === '3,4' && CH_O[2].join() === '1,0,0,2,3,1,3,2' && CH_SH[0].join() === '40,30,30,0' &&
    CH_SH[1].join() === '40,5,30,25' && CH_SH[2].join() === '27,27,23,23' && r1(CH_SPREAD[0]) === '8.0' && r1(CH_SPREAD[1]) === '1.2', 'hashing data');

  var CX = 212, CY = 222, RR = 128;
  var rp = function (pos, rad) { var t = 2 * Math.PI * pos / 100; return [CX + rad * Math.sin(t), CY - rad * Math.cos(t)]; };
  var f1 = function (v) { return v.toFixed(1); };
  var arcD = function (p1, p2) {
    var span = (p2 - p1 + 100) % 100 || 100;
    var a = rp(p1 + 0.7, RR), b = rp(p2 - 0.7, RR);
    return 'M' + f1(a[0]) + ',' + f1(a[1]) + ' A' + RR + ',' + RR + ' 0 ' + (span > 50 ? 1 : 0) + ' 1 ' + f1(b[0]) + ',' + f1(b[1]);
  };
  var chArcs = function (c) {
    var cf = CH_CF[c];
    return cf.map(function (p, i) {
      var prev = (i ? cf[i - 1] : cf[cf.length - 1])[0];
      return wire(P + 'ch-x' + c + '-' + i, arcD(prev, p[0]), { cls: 'sds-b-arc ' + CH_T[p[1]], marker: 'none' });
    }).join('');
  };
  var chArcIds = function (c) { return CH_CF[c].map(function (p, i) { return P + 'ch-x' + c + '-' + i; }); };
  var chAt = function (id, pos, rad, w, h, html, cls) {
    var p = rp(pos, rad);
    return I(P + id, Math.round(p[0] - w / 2), Math.round(p[1] - h / 2), html, { w: w, h: h, cls: cls + ' hidden' });
  };
  /* show ring configuration c (0: A B C, 1: + D, 2: virtual nodes) */
  var chRing = function (a, c) {
    [0, 1, 2].forEach(function (cc) { if (cc === c) a.draw(chArcIds(cc)); else a.rm(chArcIds(cc), 'drawn'); });
    var on = c === 2 ? [] : CH_CF[c].map(function (p) { return p[1]; });
    range(4).forEach(function (s) {
      if (on.indexOf(s) >= 0) a.show(q('ch-s' + s + ' ch-sl' + s)); else a.hide(q('ch-s' + s + ' ch-sl' + s));
    });
    var vn = range(CH_C3.length).map(function (i) { return P + 'ch-v' + i; });
    if (c === 2) a.show(vn); else a.hide(vn);
  };
  var chKeys = function (a, c, hot) {
    range(8).forEach(function (k) {
      a.show(q('ch-k' + k + ' ch-l' + k));
      tone(a, P + 'ch-k' + k, CH_T[CH_O[c][k]]);
      a.rm(P + 'ch-k' + k, 'glow');
      if (hot && hot.indexOf(k) >= 0) a.add(P + 'ch-k' + k, 'glow');
    });
  };
  var chModList = function (n, s) {
    var m = n === 3 ? CH_M3 : CH_M4;
    var ks = range(8).filter(function (k) { return m[k] === s; });
    return ks.map(function (k) { return n === 4 && CH_MV.indexOf(k) >= 0 ? '<u>' + CH_K[k] + '</u>' : CH_K[k]; }).join(' ') || '–';
  };
  var chMod = function (a, n) {
    a.set(P + 'ch-mn', 'N = ' + n);
    range(4).forEach(function (s) {
      if (s < n) { a.show(P + 'ch-ms' + s); a.text(P + 'ch-ms' + s + 'v', chModList(n, s)); } else a.hide(P + 'ch-ms' + s);
    });
  };
  var chBars = function (a, c) {
    range(4).forEach(function (s) {
      a.css(P + 'ch-b' + s + 'b', 'width', CH_SH[c][s] + '%');
      a.set(P + 'ch-b' + s + 'v', CH_SH[c][s] + '%');
    });
    a.set(P + 'ch-bsp', '最大 ÷ 最小 = <b>' + r1(CH_SPREAD[c - 1]) + '×</b>');
  };

  S.push({
    level: 'adv', id: 'consistent-hashing', title: 'シャーディングとコンシステントハッシュ法', pillar: 'パーティショニング', file: 'ring.py',
    tag: 'キーでデータをサーバーに分割します。<b>剰余（modulo）</b>では、サーバーを追加するとほとんどのキーが移動します。<b>ハッシュリング</b>なら移動するのは約 1/N だけです。',
    code: [
      'import bisect',
      '# stand-in hash: a fixed spot 0..99',
      'H = {"ana": 7, "ben": 18, "cai": 24,',
      '     "dev": 41, "eli": 50, "fay": 65,',
      '     "gus": 77, "hal": 95}',
      '',
      'def mod_shard(key, n):',
      '    return H[key] % n',
      '',
      'moved = [k for k in H',
      '         if H[k] % 3 != H[k] % 4]',
      '# 3 -> 4 servers: 6 of 8 keys move',
      '',
      'ring = {30: "A", 60: "B", 90: "C"}',
      '',
      'def owner(key):',
      '    spots = sorted(ring)',
      '    i = bisect.bisect_left(spots, H[key])',
      '    return ring[spots[i % len(spots)]]',
      '',
      'ring[55] = "D"   # add one server',
      '# moves only keys in (30, 55]: dev, eli',
      '',
      '# virtual nodes: 3 spots per server,',
      '# e.g. A at 30, 36, 85 -> even arcs'
    ].join('\n'),
    html: svg(
      '<circle id="' + P + 'ch-ring" class="wire sds-b-ring" cx="' + CX + '" cy="' + CY + '" r="' + RR + '" pathLength="1"/>' +
      chArcs(0) + chArcs(1) + chArcs(2)
    ) +
      I(P + 'ch-mod', 30, 40, '<div class="hd">剰余：shard = h(key) % <span id="' + P + 'ch-mn">N</span></div>' +
        range(4).map(function (s) {
          return '<div class="field" id="' + P + 'ch-ms' + s + '"><i>シャード ' + s + '</i><b id="' + P + 'ch-ms' + s + 'v">–</b></div>';
        }).join('') + field('移動するキー', 'ch-mmv'), { w: 370, cls: 'card blue hidden' }) +
      I(P + 'ch-mnote', 30, 262, '移動したキーはすべて<b>キャッシュミス</b>か、コピーすべき行になります。一度に 75% を移すと、データベースがあふれかねません。',
        { w: 370, cls: 'sds-b-note red hidden' }) +
      chAt('ch-zero', 0, RR - 20, 30, 16, '0', 'sds-b-tick') +
      I(P + 'ch-mid', CX - 70, CY - 22, '<b>ハッシュリング</b><br>位置 0–99 ↻', { w: 140, cls: 'sds-b-ringl hidden' }) +
      range(8).map(function (k) {
        return chAt('ch-k' + k, CH_H[k], RR, 16, 16, '', 'sds-b-kd gray') +
          chAt('ch-l' + k, CH_H[k], RR + 25, 40, 16, CH_K[k], 'sds-b-kl');
      }).join('') +
      range(4).map(function (s) {
        var spot = CH_C2.filter(function (p) { return p[1] === s; })[0][0];
        return chAt('ch-s' + s, spot, RR, 28, 28, CH_S[s], 'sds-b-srv ' + CH_T[s]) +
          chAt('ch-sl' + s, spot, RR - 33, 26, 14, String(spot), 'sds-b-tick');
      }).join('') +
      CH_C3.map(function (p, i) { return chAt('ch-v' + i, p[0], RR, 22, 22, CH_S[p[1]], 'sds-b-srv sds-b-vn ' + CH_T[p[1]]); }).join('') +
      tbl('ch-t', 452, 34, '各キーはどこにある？', [['key', 54], ['h', 40], ['%3', 44], ['%4', 44], ['ring', 56], ['+D', 56]],
        range(8).map(function (k) { return [CH_K[k], String(CH_H[k]), '–', '–', '–', '–']; }), 'gray') +
      I(P + 'ch-sh', 452, 40, '<div class="hd">サーバーごとのリングの割合</div>' +
        range(4).map(function (s) {
          return '<div class="sds-b-brow ' + CH_T[s] + '"><b>' + CH_S[s] + '</b><span class="sds-b-bar"><i id="' + P + 'ch-b' + s + 'b"></i></span>' +
            '<em id="' + P + 'ch-b' + s + 'v">–</em></div>';
        }).join('') + '<div class="field" id="' + P + 'ch-bsp">–</div>', { w: 318, cls: 'card gray hidden' }) +
      I(P + 'ch-vnote', 452, 252, '各サーバーが<b>3 つの位置</b>を持ちます。小さな弧がたくさんあると平均化され、新しいサーバーは<b>他のすべての</b>サーバーから少しずつ引き受けます。',
        { w: 318, cls: 'sds-b-note green hidden' }) +
      moral('ch-moral', 398, 'サーバーを追加しても、移動するキーはほぼ全部ではなく約 1/N であるべき'),
    steps: [
      { line: [1, 2, 3, 4], say: '8 つのユーザーキーをサーバーに分散させます。<b>ハッシュ</b>は各キーを数値に変えます。この簡易版は 0〜99 の位置を返します。', run: function (a) {
        a.show(P + 'ch-t');
      }, wait: 2600 },
      { line: [6, 7], say: '最も単純な方法は<b>剰余</b>です。サーバーが 3 台なら、キー「ben」（18）はシャード 18 % 3 = <b>0</b> に入ります。', run: function (a) {
        a.show(P + 'ch-mod');
        chMod(a, 3);
        range(8).forEach(function (k) { a.set(cell('ch-t', k, 2), String(CH_M3[k])); });
      }, wait: 2800 },
      { line: [9, 10, 11], say: 'トラフィックが増えたので、4 台目のサーバーを追加します。すると除数が変わり、<b>' + CH_MV.length + ' / 8</b> 個のキーが別のシャードに移ります。', run: function (a) {
        a.show(q('ch-mod ch-mnote'));
        chMod(a, 4);
        a.set(P + 'ch-mmv', CH_MV.length + ' / 8 (' + Math.round(CH_MV.length / 8 * 100) + '%)');
        range(8).forEach(function (k) {
          a.set(cell('ch-t', k, 3), String(CH_M4[k]));
          a.rm(cell('ch-t', k, 3), MARKS);
          a.add(cell('ch-t', k, 3), CH_MV.indexOf(k) >= 0 ? 'sds-b-bad' : 'sds-b-ok');
        });
      }, wait: 3200 },
      { line: [13], say: '<b>コンシステントハッシュ法</b>：数直線を曲げてリングにします。サーバーもリング上に置きます。A は 30、B は 60、C は 90 です。', run: function (a) {
        a.hide(q('ch-mod ch-mnote'));
        a.draw(P + 'ch-ring');
        a.show(q('ch-zero ch-mid'));
        chRing(a, 0);
      }, wait: 2800 },
      { line: [15, 16, 17, 18], say: 'キーは<b>時計回り</b>に次のサーバーまで進みます。「dev」（41）は B で止まり、「hal」（95）は 99 を越えて A に戻ります。', run: function (a) {
        chRing(a, 0);
        chKeys(a, 0);
        range(8).forEach(function (k) { a.set(cell('ch-t', k, 4), CH_S[CH_O[0][k]]); });
      }, wait: 3000 },
      { line: [20, 21], say: 'サーバー D を 55 に追加します。所有者が変わるのは 30 から 55 の間のキーだけ：<b>dev と eli — 8 個中 2 個</b>です。残りはそのままです。', run: function (a) {
        chRing(a, 1);
        chKeys(a, 1, CH_MV2);
        range(8).forEach(function (k) {
          a.set(cell('ch-t', k, 5), CH_S[CH_O[1][k]]);
          a.rm(cell('ch-t', k, 5), MARKS);
          a.add(cell('ch-t', k, 5), CH_MV2.indexOf(k) >= 0 ? 'sds-b-warn' : 'sds-b-ok');
        });
      }, wait: 3200 },
      { line: [16, 17, 18], say: 'しかし、サーバーごとに位置が 1 つだと<b>弧の大きさが不均等</b>になります。A はリングの 40%、B はわずか 5% を持ち、差は ' + r1(CH_SPREAD[0]) + '倍です。', run: function (a) {
        a.hide(P + 'ch-t');
        chKeys(a, 1);
        a.show(P + 'ch-sh');
        chBars(a, 1);
      }, wait: 3000 },
      { line: [23, 24], say: '<b>仮想ノード</b>：各サーバーに複数の位置を与えます。弧はそれぞれ 23〜27% に均されます（差は' + r1(CH_SPREAD[1]) + '倍）。', run: function (a) {
        chRing(a, 2);
        chKeys(a, 2);
        a.show(q('ch-sh ch-vnote'));
        chBars(a, 2);
      }, wait: 3200 },
      { line: [15, 16, 17, 18], say: 'シャードキーは慎重に選びます。「ホット」すぎるキーは、リングであっても 1 台のサーバーに過負荷をかけます。', run: function (a) {
        a.show(P + 'ch-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Consistency & CAP (quorums) ======================= */
  var CC_ACK = [4, 9, 31];                    /* reply time per replica (ms), fastest first */
  var CC_N = 3;
  var ccWrite = function (st, v, W) { st = st.slice(); for (var i = 0; i < W; i++) st[i] = v; return { st: st, ms: CC_ACK[W - 1] }; };
  var ccRead = function (st, ids) { return Math.max.apply(null, ids.map(function (i) { return st[i]; })); };
  var CC_S0 = [1, 1, 1];
  var CC_W1 = ccWrite(CC_S0, 2, 1), CC_RD1 = ccRead(CC_W1.st, [2]);
  var CC_W2 = ccWrite(CC_W1.st, 3, 2), CC_RD2 = ccRead(CC_W2.st, [1, 2]);
  var combos = function (n, r) {
    var out = [];
    (function go(start, cur) {
      if (cur.length === r) { out.push(cur.slice()); return; }
      for (var i = start; i < n; i++) { cur.push(i); go(i + 1, cur); cur.pop(); }
    })(0, []);
    return out;
  };
  var CC_WR = [[1, 1], [1, 2], [2, 1], [2, 2], [3, 1], [1, 3]];
  var CC_FR = CC_WR.map(function (wr) {
    var sets = combos(CC_N, wr[1]);
    return { ok: sets.filter(function (s) { return Math.min.apply(null, s) < wr[0]; }).length, n: sets.length };
  });
  must(CC_W1.st.join() === '2,1,1' && CC_W1.ms === 4 && CC_RD1 === 1 && CC_W2.st.join() === '3,3,1' && CC_W2.ms === 9 && CC_RD2 === 3 &&
    CC_FR.map(function (f) { return f.ok + '/' + f.n; }).join() === '1/3,2/3,2/3,3/3,3/3,1/1', 'quorum data');

  var CC_RY = [40, 138, 236];
  var ccRep = function (a, st, cls) {         /* cls[i]: tone per replica */
    range(3).forEach(function (i) {
      a.text(P + 'cc-r' + i + 'v', 'v' + st[i]);
      tone(a, P + 'cc-r' + i, cls[i]);
    });
  };
  var ccStat = function (a, i, txt) { a.text(P + 'cc-r' + i + 's', txt); };
  var ccLog = function (a, html, t) { a.show(P + 'cc-log'); a.set(P + 'cc-logv', html); tone(a, P + 'cc-log', t); };
  var ccWires = range(3).map(function (i) { return P + 'cc-w' + i; });

  S.push({
    level: 'adv', id: 'consistency-cap', title: '実践での一貫性と CAP', pillar: 'レプリケーション', file: 'quorum.py',
    tag: '3 つのレプリカにあるデータのコピーは食い違うことがあります。何台が<b>書き込みに応答する（W）</b>か、何台が<b>読み取りに応答する（R）</b>かを選びます。W + R &gt; N なら、読み取りは最新の書き込みを見られます。',
    code: [
      'replicas = [1, 1, 1]     # version held',
      'ACK_MS = [4, 9, 31]      # reply time',
      '',
      'def write(v, W):         # fastest first',
      '    for i in range(W):',
      '        replicas[i] = v   # acked',
      '    # the others catch up later (async)',
      '    return ACK_MS[W - 1]  # wait (ms)',
      '',
      'def read(ids):',
      '    return max(replicas[i] for i in ids)',
      '',
      'write(2, W=1)   # 4 ms',
      'read([2])       # -> 1: stale!',
      '',
      'write(3, W=2)   # 9 ms',
      'read([1, 2])    # -> 3: W + R > N',
      '',
      'from itertools import combinations',
      'def fresh(W, R, N=3):',
      '    sets = list(combinations(range(N), R))',
      '    ok = [s for s in sets if min(s) < W]',
      '    return f"{len(ok)}/{len(sets)}"',
      '',
      '# partition: CP refuses, AP accepts'
    ].join('\n'),
    html: svg(
      range(3).map(function (i) { return wire(P + 'cc-w' + i, 'M136,174 L226,' + (CC_RY[i] + 35), { cls: 'sds-b-link' }); }).join('') +
      wire(P + 'cc-wb', 'M136,272 L226,272', { cls: 'sds-b-link amber' })
    ) +
      I(P + 'cc-cl', 24, 150, 'クライアント A', { w: 112, h: 48, cls: 'sds-b-box blue hidden' }) +
      I(P + 'cc-cb', 24, 248, 'クライアント B', { w: 112, h: 48, cls: 'sds-b-box amber hidden' }) +
      range(3).map(function (i) {
        return I(P + 'cc-r' + i, 228, CC_RY[i], '<div class="sds-b-rh">R' + (i + 1) + ' <small>ack ' + CC_ACK[i] + ' ms</small></div>' +
          '<div class="sds-b-rv"><b id="' + P + 'cc-r' + i + 'v">v1</b><small id="' + P + 'cc-r' + i + 's">最新</small></div>',
          { w: 186, h: 70, cls: 'sds-b-rep gray hidden' });
      }).join('') +
      I(P + 'cc-cut', 150, 221, '<span>ネットワーク分断</span>', { w: 280, cls: 'sds-b-cut hidden' }) +
      I(P + 'cc-log', 24, 322, '<span id="' + P + 'cc-logv">–</span>', { w: 390, cls: 'sds-b-note gray hidden' }) +
      I(P + 'cc-tb', 440, 30, '<div class="hd">最新を読める読み取り（N = 3）</div>' +
        CC_WR.map(function (wr, k) {
          return '<div class="sds-b-brow" id="' + P + 'cc-f' + k + '"><b>W=' + wr[0] + ' R=' + wr[1] + '</b><small>W+R=' + (wr[0] + wr[1]) + '</small>' +
            '<span class="sds-b-bar"><i id="' + P + 'cc-f' + k + 'b"></i></span><em id="' + P + 'cc-f' + k + 'v">–</em></div>';
        }).join(''), { w: 340, cls: 'card gray hidden' }) +
      I(P + 'cc-lat', 440, 270, '<div class="hd">レイテンシ = W 番目に速い ack</div>' +
        range(3).map(function (k) {
          return '<div class="sds-b-brow" id="' + P + 'cc-l' + k + '"><b>W=' + (k + 1) + '</b><span class="sds-b-bar"><i id="' + P + 'cc-l' + k + 'b"></i></span>' +
            '<em id="' + P + 'cc-l' + k + 'v">–</em></div>';
        }).join(''), { w: 340, cls: 'card purple hidden' }) +
      I(P + 'cc-cap', 440, 40, '<div class="hd">R3 が孤立 · クライアント B が v4 を書き込む</div>' +
        '<div class="sds-b-opt red"><b>CP</b> R3 から見えるレプリカは 1 台 &lt; W = 2 → <b>拒否</b>（エラー）。データは正しいままですが、B は利用できません。</div>' +
        '<div class="sds-b-opt amber"><b>AP</b> R3 は v4 を<b>受け入れます</b>。B はオンラインのままですが、レプリカ間で食い違いが生じます。後でマージします（後勝ち、または両方を保持）。</div>' +
        '<div class="sds-b-opt gray"><b>PACELC</b> パーティションがなくてもトレードオフはあります。より多くの ack を待つ（一貫性）か、速く応答する（低レイテンシ）かです。</div>',
        { w: 340, cls: 'card gray hidden' }) +
      moral('cc-moral', 398, 'W と R は機能ごとに選ぶ：自分の書き込みを読むなら W + R > N、速さ重視なら小さく'),
    steps: [
      { line: [0, 1], say: 'ショッピングカートは<b>3 つのレプリカ</b>に保存され、すべてバージョン 1 です。応答速度はそれぞれ 4、9、31 ms と異なります。', run: function (a) {
        a.show(q('cc-cl cc-r0 cc-r1 cc-r2'));
        a.draw(ccWires);
        ccRep(a, CC_S0, ['gray', 'gray', 'gray']);
        range(3).forEach(function (i) { ccStat(a, i, '最新'); });
      }, wait: 2600 },
      { line: [3, 4, 5, 6, 7, 12], say: '<b>W = 1</b> で v2 を書き込みます。クライアントは ack を 1 つだけ待ちます。速く、<b>' + CC_W1.ms + ' ms</b> です。R2 と R3 はまだ v1 のままです。', run: function (a) {
        a.send(P + 'cc-cl', P + 'cc-r0', 'v2');
        ccRep(a, CC_W1.st, ['green', 'amber', 'amber']);
        ccStat(a, 0, '確認済み'); ccStat(a, 1, '遅延中'); ccStat(a, 2, '遅延中');
        ccLog(a, 'v2 を書き込み、W = 1 → 完了まで <b>' + CC_W1.ms + ' ms</b>', 'green');
      }, wait: 2800 },
      { line: [9, 10, 13], say: '次に <b>R = 1</b> で読み取ると、リクエストはたまたま R3 に届きます。返ってくるのは <b>v' + CC_RD1 + '</b>。ユーザー自身の変更が見えません。', run: function (a) {
        a.send(P + 'cc-r2', P + 'cc-cl', 'v' + CC_RD1, 'bad');
        ccRep(a, CC_W1.st, ['green', 'amber', 'red']);
        ccStat(a, 2, 'ここで読み取り：古い');
        ccLog(a, 'R3 を読み取り（R = 1）→ <b>v' + CC_RD1 + '</b> ✗ 古い', 'red');
      }, wait: 2800 },
      { line: [15], say: '<b>W = 2</b> で v3 を書き込みます。クライアントは 2 番目に速い ack を待ちます：<b>' + CC_W2.ms + ' ms</b>。R1 と R2 が v3 を持ちます。', run: function (a) {
        a.send(P + 'cc-cl', P + 'cc-r0', 'v3'); a.send(P + 'cc-cl', P + 'cc-r1', 'v3');
        ccRep(a, CC_W2.st, ['green', 'green', 'amber']);
        ccStat(a, 0, '確認済み'); ccStat(a, 1, '確認済み'); ccStat(a, 2, '遅延中');
        ccLog(a, 'v3 を書き込み、W = 2 → 完了まで <b>' + CC_W2.ms + ' ms</b>', 'green');
      }, wait: 2800 },
      { line: [9, 10, 16], say: '<b>R = 2</b> で R2 と R3 から読み取ります。2 + 2 &gt; 3 なので、少なくとも一方は新しい書き込みを持っています。最も新しいバージョンを採用します：<b>v' + CC_RD2 + '</b>.', run: function (a) {
        a.send(P + 'cc-r1', P + 'cc-cl', 'v3', 'ok'); a.send(P + 'cc-r2', P + 'cc-cl', 'v1');
        ccRep(a, CC_W2.st, ['green', 'green', 'amber']);
        a.add(P + 'cc-r1', 'glow');
        ccStat(a, 1, 'ここで読み取り：v3'); ccStat(a, 2, 'ここで読み取り：v1');
        ccLog(a, 'R2 + R3 を読み取り（R = 2）→ max(v3, v1) = <b>v' + CC_RD2 + '</b> ✓', 'green');
      }, wait: 3000 },
      { line: [18, 19, 20, 21, 22], say: 'ありうる読み取りの組み合わせをすべて数えます。<b>W + R &gt; N</b> なら、どの読み取りも書き込みと重なります：3/3 または 1/1。', run: function (a) {
        a.rm(P + 'cc-r1', 'glow');
        a.show(P + 'cc-tb');
        CC_FR.forEach(function (f, k) {
          a.css(P + 'cc-f' + k + 'b', 'width', Math.round(f.ok / f.n * 100) + '%');
          a.set(P + 'cc-f' + k + 'v', f.ok + '/' + f.n);
          tone(a, P + 'cc-f' + k, CC_WR[k][0] + CC_WR[k][1] > CC_N ? 'green' : 'amber');
        });
      }, wait: 3200 },
      { line: [7], say: '代償はレイテンシです。書き込みは <b>W 番目に速い</b>レプリカを待ちます： ' + CC_ACK.join(', ') + ' ms。W = 3 だと遅いレプリカを待つことになります。', run: function (a) {
        a.show(P + 'cc-lat');
        range(3).forEach(function (k) {
          a.css(P + 'cc-l' + k + 'b', 'width', Math.round(CC_ACK[k] / CC_ACK[2] * 100) + '%');
          a.set(P + 'cc-l' + k + 'v', CC_ACK[k] + ' ms');
        });
      }, wait: 3000 },
      { line: [24], say: '<b>CAP</b>：ネットワークが分断されると、レプリカは選ばなければなりません。<b>一貫性</b>を保つためにリクエストを拒否するか、<b>可用性</b>を保つために受け入れるかです。', run: function (a) {
        a.hide(q('cc-tb cc-lat'));
        a.show(q('cc-cut cc-cb cc-cap'));
        a.draw(P + 'cc-wb');
        a.add(P + 'cc-w2', 'sds-b-broken');
        ccRep(a, CC_W2.st, ['green', 'green', 'red']);
        ccStat(a, 2, '切断');
        ccLog(a, 'パーティション：R3 単独では W = 2 に届かない → CP は拒否、AP は受け入れ', 'amber');
      }, wait: 3400 },
      { line: [12, 15, 16], say: '実践では：銀行の残高には W + R &gt; N か CP が必要です。「いいね」のカウンターなら W = 1、R = 1 で十分です。', run: function (a) {
        a.show(P + 'cc-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Rate limiting (token bucket) ======================= */
  var RL_CAP = 4, RL_RATE = 2;
  var RL_T = [0, 0.1, 0.2, 0.3, 0.4, 0.55, 0.7, 1.45, 1.55, 1.65, 3.5, 3.6];
  var rlSim = function (T) {
    var tok = RL_CAP, last = 0, out = [];
    T.forEach(function (t) {
      tok = Math.min(RL_CAP, tok + (t - last) * RL_RATE); last = t;
      var before = tok, ok = tok >= 1;
      if (ok) tok -= 1;
      out.push({ t: t, before: before, ok: ok, after: tok, margin: Math.abs(before - 1) });
    });
    return out;
  };
  var RL = rlSim(RL_T);
  var RL_OK = RL.filter(function (r) { return r.ok; }).length;
  var RL_DENY = range(RL.length).filter(function (k) { return !RL[k].ok; });
  var RL_RA = (1 - RL[RL_DENY[0]].after) / RL_RATE;
  var RL_F = [0.8, 0.85, 0.9, 0.95, 1.0, 1.05, 1.1, 1.15];
  var rlFixed = function (T, lim) { var seen = {}; return T.map(function (t) { var w = Math.floor(t); seen[w] = (seen[w] || 0) + 1; return seen[w] <= lim; }); };
  var RL_FW = rlFixed(RL_F, RL_CAP).filter(Boolean).length;
  var RL_FB = (function () { var tok = RL_CAP, last = RL_F[0], n = 0; RL_F.forEach(function (t) { tok = Math.min(RL_CAP, tok + (t - last) * RL_RATE); last = t; if (tok >= 1) { tok -= 1; n++; } }); return n; })();
  must(RL_OK === 9 && RL_DENY.join() === '4,6,9' && Math.min.apply(null, RL.map(function (r) { return r.margin; })) > 0.05 &&
    r1(RL_RA) === '0.1' && RL_FW === 8 && RL_FB === 4 && r1(RL[RL_DENY[0]].before) === '0.8', 'token bucket data');

  var RX0 = 70, RPX = 170, RY0 = 160, RPT = 25;                /* time axis and token axis */
  var rx = function (t) { return RX0 + t * RPX; };
  var ry = function (v) { return RY0 - v * RPT; };
  /* token level over time, split into segments ending after request index e (inclusive) */
  var RL_SEG = [[0, 3], [4, 6], [7, 9], [10, 11]];
  var rlPath = function (s) {
    var from = RL_SEG[s][0], to = RL_SEG[s][1];
    var lvl = from ? RL[from - 1].after : RL_CAP, last = from ? RL[from - 1].t : 0;
    var pts = [[last, lvl]];
    for (var k = from; k <= to; k++) {
      var t = RL[k].t, up = lvl + (t - last) * RL_RATE;
      if (up > RL_CAP) { pts.push([last + (RL_CAP - lvl) / RL_RATE, RL_CAP]); up = RL_CAP; }
      pts.push([t, up]);
      if (RL[k].ok) pts.push([t, up - 1]);
      lvl = RL[k].after; last = t;
    }
    if (s === RL_SEG.length - 1) {
      var tc = last + (RL_CAP - lvl) / RL_RATE;
      if (tc < 4) pts.push([tc, RL_CAP], [4, RL_CAP]); else pts.push([4, lvl + (4 - last) * RL_RATE]);
    }
    return pts.map(function (p, i) { return (i ? 'L' : 'M') + f1(rx(p[0])) + ',' + f1(ry(p[1])); }).join(' ');
  };
  var rlSegIds = range(RL_SEG.length).map(function (s) { return P + 'rl-p' + s; });
  var rlReq = function (a, upto) {          /* colour requests 0..upto */
    range(RL.length).forEach(function (k) {
      a.show(P + 'rl-q' + k);
      tone(a, P + 'rl-q' + k, k <= upto ? (RL[k].ok ? 'green' : 'red') : 'gray');
      if (k <= upto && !RL[k].ok) a.show(P + 'rl-x' + k); else a.hide(P + 'rl-x' + k);
    });
    var done = RL.slice(0, upto + 1);
    var ok = done.filter(function (r) { return r.ok; }).length;
    a.set(P + 'rl-n0', String(ok));
    a.set(P + 'rl-n1', String(done.length - ok));
    a.set(P + 'rl-n2', upto >= 0 ? r1(RL[upto].after) : String(RL_CAP));
  };
  var rlSegs = function (a, n) { rlSegIds.forEach(function (id, s) { if (s < n) a.draw(id); else a.rm(id, 'drawn'); }); };
  var RL_FX = function (t) { return Math.round((t - 0.7) / 0.6 * 100); };

  S.push({
    level: 'adv', id: 'rate-limiting', title: 'レート制限', pillar: '保護', file: 'limiter.py',
    tag: '<b>トークンバケット</b>で API をバーストから守ります。リクエストごとにトークンを 1 つ消費し、トークンは一定の速度で補充され、空のバケットは <b>429</b> を返します。',
    code: [
      'class TokenBucket:',
      '    def __init__(self, cap=4, rate=2.0):',
      '        self.cap, self.rate = cap, rate',
      '        self.tokens, self.last = cap, 0.0',
      '',
      '    def allow(self, now):',
      '        gap = now - self.last',
      '        self.tokens = min(self.cap,',
      '            self.tokens + gap * self.rate)',
      '        self.last = now',
      '        if self.tokens >= 1:',
      '            self.tokens -= 1',
      '            return True          # 200',
      '        return False             # 429',
      '',
      '    def retry_after(self):',
      '        return (1 - self.tokens) / self.rate',
      '',
      'T = [0.0, 0.1, 0.2, 0.3, 0.4, 0.55,',
      '     0.7, 1.45, 1.55, 1.65, 3.5, 3.6]',
      'b = TokenBucket()    # one per API key',
      'ok = [b.allow(t) for t in T]  # 9 of 12',
      '',
      '# fixed window (4 per second) lets 8',
      '# through at 0.8-1.15 s: 4 + 4'
    ].join('\n'),
    html: svg(
      wire(P + 'rl-ax', 'M' + RX0 + ',' + RY0 + ' L' + rx(4) + ',' + RY0, { cls: 'sds-b-axis', marker: 'none' }) +
      wire(P + 'rl-ay', 'M' + RX0 + ',' + RY0 + ' L' + RX0 + ',' + (ry(RL_CAP) - 6), { cls: 'sds-b-axis', marker: 'none' }) +
      wire(P + 'rl-one', 'M' + RX0 + ',' + ry(1) + ' L' + rx(4) + ',' + ry(1), { cls: 'sds-b-lvl', marker: 'none' }) +
      range(RL_SEG.length).map(function (s) { return wire(P + 'rl-p' + s, rlPath(s), { cls: 'sds-b-tok', marker: 'none' }); }).join('')
    ) +
      I(P + 'rl-who', 20, 10, 'ShopCo アプリ → <b>GET /api/search</b> · リクエスト 12 件', { cls: 'chip blue hidden' }) +
      I(P + 'rl-cfg', 420, 10, 'バケット：<b>' + RL_CAP + ' トークン</b>、補充 <b>+' + RL_RATE + ' / s</b>', { cls: 'chip purple hidden' }) +
      I(P + 'rl-yl', 20, ry(RL_CAP) - 8, '<span>4</span>', { w: 40, cls: 'sds-b-ylab hidden' }) +
      I(P + 'rl-yl1', 20, ry(1) - 8, '<span>1</span>', { w: 40, cls: 'sds-b-ylab hidden' }) +
      I(P + 'rl-yl0', 20, ry(0) - 8, '<span>0</span>', { w: 40, cls: 'sds-b-ylab hidden' }) +
      I(P + 'rl-ylt', rx(2.3), ry(1) + 4, '1 リクエストにトークン 1 つが必要', { cls: 'label hidden' }) +
      range(5).map(function (s) { return I(P + 'rl-tx' + s, rx(s) - 20, 190, s + ' s', { w: 40, cls: 'sds-b-ylab sds-b-c hidden' }); }).join('') +
      RL.map(function (r, k) {
        return I(P + 'rl-q' + k, Math.round(rx(r.t)) - 7, 168, '', { w: 14, h: 14, cls: 'sds-b-kd gray hidden' }) +
          I(P + 'rl-x' + k, Math.round(rx(r.t)) - 16, 188, '429', { w: 32, cls: 'sds-b-429 hidden' });
      }).join('') +
      I(P + 'rl-cnt', 20, 222, '<div class="hd">結果</div>' + field('許可（200）', 'rl-n0', '0') + field('拒否（429）', 'rl-n1', '0') +
        field('残りトークン', 'rl-n2', String(RL_CAP)), { w: 210, cls: 'card green hidden' }) +
      I(P + 'rl-429', 246, 222, '<div class="hd">リクエストへの応答 · 時刻 ' + RL[RL_DENY[0]].t + ' s</div>' +
        '<div class="sds-b-http">HTTP/1.1 <b>429</b> Too Many Requests</div>' +
        '<div class="sds-b-http">Retry-After: <b>1</b></div>' +
        field('その時点のトークン', 'rl-rt', r1(RL[RL_DENY[0]].after)) + field('待機 (1 − ' + r1(RL[RL_DENY[0]].after) + ') ÷ ' + RL_RATE, 'rl-rw', r1(RL_RA) + ' s'),
      { w: 254, cls: 'card red hidden' }) +
      I(P + 'rl-where', 246, 222, '<div class="hd">リミッターの置き場所</div>' +
        '<div class="sds-b-opt blue"><b>キー</b> API キーごとに 1 つのバケット</div>' +
        '<div class="sds-b-opt purple"><b>場所</b> API ゲートウェイで、早い段階に</div>' +
        '<div class="sds-b-opt amber"><b>ストア</b> 全サーバーで共有</div>',
      { w: 254, cls: 'card gray hidden' }) +
      I(P + 'rl-fw', 516, 222, '<div class="hd">固定ウィンドウ：1 秒あたり 4 件</div>' +
        '<div class="sds-b-fw"><span class="sds-b-fwl">1.0 s</span>' + RL_F.map(function (t) {
          return '<i style="left:' + RL_FX(t) + '%"></i>';
        }).join('') + '</div>' +
        field('固定ウィンドウ', 'rl-fa', RL_FW + ' 件 / 0.35 秒') + field('トークンバケット', 'rl-fb', String(RL_FB)),
      { w: 264, cls: 'card amber hidden' }) +
      moral('rl-moral', 398, '短いバーストは許し、平均に上限をかけ、いつリトライすべきかをクライアントに伝える'),
    steps: [
      { line: [18, 19], say: 'ShopCo アプリは 4 秒間に<b>12 件のリクエスト</b>を送り、そのほとんどは最初のバーストに集中しています。', run: function (a) {
        a.show(q('rl-who'));
        a.draw(q('rl-ax'));
        range(5).forEach(function (s) { a.show(P + 'rl-tx' + s); });
        rlReq(a, -1);
      }, wait: 2600 },
      { line: [0, 1, 2, 3], say: '<b>トークンバケット</b>は最大 ' + RL_CAP + ' トークンを保持し、1 秒あたり ' + RL_RATE + ' トークンずつ補充されます。最初は満タンです。', run: function (a) {
        a.show(q('rl-cfg rl-yl rl-yl1 rl-yl0 rl-ylt rl-cnt'));
        a.draw(q('rl-ay rl-one'));
        rlReq(a, -1);
      }, wait: 2800 },
      { line: [5, 6, 7, 8, 9, 10, 11, 12], say: 'リクエストごとにトークンを 1 つ消費します。最初の 4 件はすぐに通過します。バケットは<b>短いバースト</b>を許します。', run: function (a) {
        rlSegs(a, 1);
        rlReq(a, 3);
      }, wait: 2800 },
      { line: [6, 7, 8, 10, 13], say: '0.4 秒の時点で残りは ' + r1(RL[4].before) + ' トークンだけ：<b>拒否</b>。補充で 0.55 秒までに 1.1 に戻り（許可）、0.7 秒で再び拒否されます。', run: function (a) {
        rlSegs(a, 2);
        rlReq(a, 6);
      }, wait: 3200 },
      { line: [15, 16], say: '拒否されたクライアントは <b>429</b> とヒントを受け取ります。必要な待ち時間は (1 − ' + r1(RL[RL_DENY[0]].after) + ') ÷ ' + RL_RATE + ' = <b>' + r1(RL_RA) +
        ' 秒</b>。ヘッダーは整数秒なので、1 に切り上げます。', run: function (a) {
        a.show(P + 'rl-429');
        a.add(P + 'rl-x' + RL_DENY[0], 'glow');
      }, wait: 3000 },
      { line: [20, 21], say: '残りのリクエスト：アプリが静かな間にトークンは補充されますが、 ' + RL_CAP + 'を超えることはありません。合計 <b>' + RL_OK + ' 件を許可、 ' +
        RL_DENY.length + ' 件を拒否</b>。', run: function (a) {
        a.rm(P + 'rl-x' + RL_DENY[0], 'glow');
        rlSegs(a, RL_SEG.length);
        rlReq(a, RL.length - 1);
      }, wait: 3000 },
      { line: [23, 24], say: '<b>固定ウィンドウ</b>のカウンターと比べます。0.8〜0.95 秒の 4 件と 1.0〜1.15 秒の 4 件がすべて通過し、<b>' + RL_FW + ' 件 / 0.35 秒</b>。上限の 2 倍です。', run: function (a) {
        a.show(P + 'rl-fw');
      }, wait: 3200 },
      { line: [20], say: 'どこに置くのか？<b>API キーごと</b>に 1 つのバケットを、ゲートウェイでチェックし、全サーバーの判断が一致するよう共有ストアに保存します。', run: function (a) {
        a.hide(P + 'rl-429');
        a.show(P + 'rl-where');
      }, wait: 3200 },
      { line: [10, 11, 12, 13], say: 'レート制限は、1 つのうるさいクライアントから他のすべての利用者を守り、あなた自身からデータベースを守ります。', run: function (a) {
        a.show(P + 'rl-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'consistent-hashing': {
      facts: [
        ['シャーディング', '1 つのデータセットを<b>シャードキー</b>でサーバーに分割する。各サーバーは自分の担当分だけを持つ'],
        ['剰余のコスト', '<code>hash % N</code> → サーバーを N 台から N+1 台にすると、キーの約 N/(N+1) が移動する'],
        ['リングのコスト', 'リングにサーバーを 1 台追加すると、キーの約 1/(N+1) が移動する。すべて隣のサーバーから'],
        ['仮想ノード', 'サーバーあたり 100〜200 の位置が一般的。負荷を均し、大きなマシンにより多くの位置を持たせられる'],
        ['実際のハッシュ', '連番の ID ではなく、高速で偏りの少ないハッシュ（例：MurmurHash や xxHash）を使う']
      ],
      pitfalls: [
        '<b>ホットキー</b>（巨大な 1 顧客、バズった 1 投稿）は、それでも 1 台のサーバーに集まります。分割するかキャッシュします。',
        '日付や ID による範囲シャーディングでは、新しい書き込みがすべて最後のシャードに向かいます。',
        'シャードキーを含まないクエリは全シャードに問い合わせる必要があり（scatter-gather）、遅くなります。'
      ],
      uses: [
        '分散キャッシュやキーバリューストアは、キーをハッシュリング上に配置します。',
        'Cassandra や Dynamo 系のデータベースは、仮想ノード付きのリングを使い、時計回りに次のサーバーへレプリケートします。',
        'ロードバランサーは、サーバーの追加・削除後も維持される「スティッキー」なルーティングに使います。'
      ],
      interview: [
        { q: 'なぜ単純に hash(key) % N を使わないのですか？', a: '式に N が含まれるからです。サーバーの台数を変えると、ほとんどのキーで結果が変わり、キャッシュミスとデータ移動の嵐が起きます。リングなら、新しいサーバーの弧にあるキーだけが移動します。' },
        { q: '仮想ノードは何のためにありますか？', a: 'サーバーごとに位置が 1 つだと弧の大きさがばらばらになり、負荷が不均等になります。サーバーごとに多数の位置を持たせるとこれが平均化され、故障したサーバーの負荷が多くのサーバーに分散し、容量に応じてサーバーに重みを付けることもできます。' },
        { q: 'シャードキーはどう選びますか？', a: 'ほとんどのクエリに含まれ、異なる値が多く、トラフィックが均等なキーを選びます。例えばユーザー単位のアプリなら user_id です。順に増えるキー（タイムスタンプ）や、少数の巨大な値を持つキーは避けます。' }
      ]
    },

    'consistency-cap': {
      facts: [
        ['クォーラムのルール', 'レプリカ N 台、書き込みの ack W 件、読み取りの応答 R 件のとき、<code>W + R &gt; N</code> なら読み取りの組は必ず最新の書き込みと重なる'],
        ['よくある選択', 'N = 3、W = 2、R = 2：読み取りと書き込みの両方で、遅いレプリカや故障したレプリカ 1 台に耐えられる'],
        ['CAP', 'ネットワークの<b>パーティション（分断）</b>中、システムは一貫性（C）か可用性（A）のどちらかを諦めなければならない'],
        ['PACELC', 'Else（パーティションがないとき）でも、レイテンシ（L）と一貫性（C）のトレードオフがある'],
        ['結果整合性', '書き込みが止まれば全レプリカは収束する。ただし、その間の読み取りは古い可能性がある']
      ],
      pitfalls: [
        '遅れているレプリカから「自分の書き込み」を読むこと。そのフローではユーザーをリーダーに振り向けるか、W + R &gt; N を使います。',
        'CAP を常に「3 つから 2 つを選ぶ」ことだと考えること。この選択が効いてくるのはパーティションが続いている間だけです。',
        '時計がずれた状態での後勝ち（last-write-wins）は、更新を黙って失います。バージョン番号かマージのルールを使います。'
      ],
      uses: [
        '支払い、在庫数、一意のユーザー名：強い一貫性（リーダーまたはクォーラム）。',
        'いいね、閲覧数カウンター、フィード：速さと可用性のための結果整合性。',
        'ショッピングカート：可用性を保ち、パーティション後にバージョンをマージする（両方の商品を残す）。'
      ],
      interview: [
        { q: 'N = 3 です。自分の書き込みを読める（read-your-writes）W と R はどれですか？', a: 'W + R &gt; 3 となる組なら何でも：(2, 2)、(3, 1)、(1, 3)。(2, 2) は読み書きの両方で遅いレプリカ 1 台に耐えられるので、一般的なバランスです。' },
        { q: 'システムは「CP」ですか、それとも「AP」ですか？', a: 'パーティション中の操作ごとの選択です。多くのデータベースでは、一貫性レベルや W/R の値などで、リクエストごとに調整できます。' },
        { q: 'レプリカは古いコピーをどう直しますか？', a: 'リードリペア（古いバージョンを見た読み取りが新しいものを書き戻す）、ヒンテッドハンドオフ（停止したレプリカの代わりに別のノードが書き込みを預かる）、そしてマークルツリーなどでデータを比較するバックグラウンドのアンチエントロピーです。' }
      ]
    },

    'rate-limiting': {
      facts: [
        ['トークンバケット', '容量 = 最大バースト、補充速度 = 長期平均。リクエストごとにトークンを 1 つ消費する'],
        ['リーキーバケット', '一定の速度で取り出すキュー。出力はなめらかになるが、拒否する代わりに遅延が増える'],
        ['固定ウィンドウ', '時計のウィンドウごとのカウンター。安価だが、境界付近で上限の 2 倍まで許してしまう'],
        ['スライディングウィンドウ', '前のウィンドウのカウントに重みを付けて（またはログを保持して）、境界のスパイクをなくす'],
        ['429', 'HTTP「Too Many Requests」。<code>Retry-After</code> を付け、クライアントが叩き続けずに待つようにする']
      ],
      pitfalls: [
        '全ユーザーで 1 つのグローバルなバケットを使うこと。1 人のヘビーユーザーが全員を締め出します。',
        '各サーバーが独自にカウンターを持つこと。サーバーが 10 台なら、クライアントは実質的に上限の 10 倍を得ます。',
        '429 を受けたクライアントがすぐにリトライすること。指数バックオフとジッターを付けて待つべきです。'
      ],
      uses: [
        '公開 API：API キーごと、プランごと（無料と有料）の上限。',
        'ログインとパスワードリセットのエンドポイント：アカウントごと、IP ごとに制限し、推測を遅らせる。',
        '有料の下流サービス（決済、LLM API）の呼び出し：相手のクォータ内に収める。'
      ],
      interview: [
        { q: 'トークンバケットと固定ウィンドウ、どちらを使いますか？', a: 'トークンバケットは容量までの制御されたバーストを許し、その後は一定の速度になり、境界の影響もありません。固定ウィンドウはより単純ですが、バーストが 2 つのウィンドウにまたがると上限の 2 倍を通してしまうことがあります。' },
        { q: '多数のサーバーにまたがってレート制限するにはどうしますか？', a: 'カウンターを共有の高速なストアに置き、アトミックに更新します（例えば補充とトークンの取得を 1 ステップで行うスクリプト）。あるいは各サーバーに上限の一部を割り当て、多少の不正確さを受け入れます。' },
        { q: 'クライアントは 429 を受けたらどうすべきですか？', a: 'いったん止まり、少なくとも Retry-After の間待ってから、多数のクライアントが同時にリトライしないよう、指数バックオフにランダムなジッターを加えてリトライします。' }
      ]
    }
  });
})();
