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
    a.set(P + 'ch-bsp', 'largest ÷ smallest = <b>' + r1(CH_SPREAD[c - 1]) + '×</b>');
  };

  S.push({
    level: 'adv', id: 'consistent-hashing', title: 'Sharding & Consistent Hashing', pillar: 'Partitioning', file: 'ring.py',
    tag: 'Split data across servers by key. With <b>modulo</b>, adding a server moves most keys; on a <b>hash ring</b> only about 1/N of them move.',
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
      I(P + 'ch-mod', 30, 40, '<div class="hd">modulo: shard = h(key) % <span id="' + P + 'ch-mn">N</span></div>' +
        range(4).map(function (s) {
          return '<div class="field" id="' + P + 'ch-ms' + s + '"><i>shard ' + s + '</i><b id="' + P + 'ch-ms' + s + 'v">–</b></div>';
        }).join('') + field('keys that move', 'ch-mmv'), { w: 370, cls: 'card blue hidden' }) +
      I(P + 'ch-mnote', 30, 262, 'Every moved key is a <b>cache miss</b> or a row to copy. Moving 75% at once can flood the database.',
        { w: 370, cls: 'sds-b-note red hidden' }) +
      chAt('ch-zero', 0, RR - 20, 30, 16, '0', 'sds-b-tick') +
      I(P + 'ch-mid', CX - 70, CY - 22, '<b>hash ring</b><br>spots 0–99 ↻', { w: 140, cls: 'sds-b-ringl hidden' }) +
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
      tbl('ch-t', 452, 34, 'where does each key live?', [['key', 54], ['h', 40], ['%3', 44], ['%4', 44], ['ring', 56], ['+D', 56]],
        range(8).map(function (k) { return [CH_K[k], String(CH_H[k]), '–', '–', '–', '–']; }), 'gray') +
      I(P + 'ch-sh', 452, 40, '<div class="hd">share of the ring per server</div>' +
        range(4).map(function (s) {
          return '<div class="sds-b-brow ' + CH_T[s] + '"><b>' + CH_S[s] + '</b><span class="sds-b-bar"><i id="' + P + 'ch-b' + s + 'b"></i></span>' +
            '<em id="' + P + 'ch-b' + s + 'v">–</em></div>';
        }).join('') + '<div class="field" id="' + P + 'ch-bsp">–</div>', { w: 318, cls: 'card gray hidden' }) +
      I(P + 'ch-vnote', 452, 252, 'Each server owns <b>3 spots</b>. Many small arcs average out, and a new server takes a little from <b>every</b> other server.',
        { w: 318, cls: 'sds-b-note green hidden' }) +
      moral('ch-moral', 398, 'Adding a server should move about 1/N of the keys, not almost all of them'),
    steps: [
      { line: [1, 2, 3, 4], say: 'Eight user keys must be spread over servers. A <b>hash</b> turns each key into a number; this stand-in gives a spot from 0 to 99.', run: function (a) {
        a.show(P + 'ch-t');
      }, wait: 2600 },
      { line: [6, 7], say: 'Simplest plan: <b>modulo</b>. With 3 servers, key “ben” (18) goes to shard 18 % 3 = <b>0</b>.', run: function (a) {
        a.show(P + 'ch-mod');
        chMod(a, 3);
        range(8).forEach(function (k) { a.set(cell('ch-t', k, 2), String(CH_M3[k])); });
      }, wait: 2800 },
      { line: [9, 10, 11], say: 'Traffic grows, so add a 4th server. Now the divisor changes and <b>' + CH_MV.length + ' of 8</b> keys land on a different shard.', run: function (a) {
        a.show(q('ch-mod ch-mnote'));
        chMod(a, 4);
        a.set(P + 'ch-mmv', CH_MV.length + ' / 8 (' + Math.round(CH_MV.length / 8 * 100) + '%)');
        range(8).forEach(function (k) {
          a.set(cell('ch-t', k, 3), String(CH_M4[k]));
          a.rm(cell('ch-t', k, 3), MARKS);
          a.add(cell('ch-t', k, 3), CH_MV.indexOf(k) >= 0 ? 'sds-b-bad' : 'sds-b-ok');
        });
      }, wait: 3200 },
      { line: [13], say: '<b>Consistent hashing</b>: bend the number line into a ring. Servers sit on it too — A at 30, B at 60, C at 90.', run: function (a) {
        a.hide(q('ch-mod ch-mnote'));
        a.draw(P + 'ch-ring');
        a.show(q('ch-zero ch-mid'));
        chRing(a, 0);
      }, wait: 2800 },
      { line: [15, 16, 17, 18], say: 'A key walks <b>clockwise</b> to the next server. “dev” (41) stops at B; “hal” (95) wraps past 99 to A.', run: function (a) {
        chRing(a, 0);
        chKeys(a, 0);
        range(8).forEach(function (k) { a.set(cell('ch-t', k, 4), CH_S[CH_O[0][k]]); });
      }, wait: 3000 },
      { line: [20, 21], say: 'Add server D at 55. Only the keys between 30 and 55 change owner: <b>dev and eli — 2 of 8</b>. The rest stay put.', run: function (a) {
        chRing(a, 1);
        chKeys(a, 1, CH_MV2);
        range(8).forEach(function (k) {
          a.set(cell('ch-t', k, 5), CH_S[CH_O[1][k]]);
          a.rm(cell('ch-t', k, 5), MARKS);
          a.add(cell('ch-t', k, 5), CH_MV2.indexOf(k) >= 0 ? 'sds-b-warn' : 'sds-b-ok');
        });
      }, wait: 3200 },
      { line: [16, 17, 18], say: 'But one spot per server makes <b>uneven arcs</b>: A owns 40% of the ring and B only 5% — ' + r1(CH_SPREAD[0]) + '× apart.', run: function (a) {
        a.hide(P + 'ch-t');
        chKeys(a, 1);
        a.show(P + 'ch-sh');
        chBars(a, 1);
      }, wait: 3000 },
      { line: [23, 24], say: '<b>Virtual nodes</b>: give every server several spots. The arcs even out to 23–27% each (' + r1(CH_SPREAD[1]) + '× apart).', run: function (a) {
        chRing(a, 2);
        chKeys(a, 2);
        a.show(q('ch-sh ch-vnote'));
        chBars(a, 2);
      }, wait: 3200 },
      { line: [15, 16, 17, 18], say: 'Pick the shard key with care: a key that is too “hot” still overloads one server, ring or not.', run: function (a) {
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
    level: 'adv', id: 'consistency-cap', title: 'Consistency & CAP in Practice', pillar: 'Replication', file: 'quorum.py',
    tag: 'Copies of data on 3 replicas can disagree. Choose how many must <b>answer a write (W)</b> and <b>a read (R)</b>: W + R &gt; N means reads see the latest write.',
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
      I(P + 'cc-cl', 24, 150, 'client A', { w: 112, h: 48, cls: 'sds-b-box blue hidden' }) +
      I(P + 'cc-cb', 24, 248, 'client B', { w: 112, h: 48, cls: 'sds-b-box amber hidden' }) +
      range(3).map(function (i) {
        return I(P + 'cc-r' + i, 228, CC_RY[i], '<div class="sds-b-rh">R' + (i + 1) + ' <small>ack ' + CC_ACK[i] + ' ms</small></div>' +
          '<div class="sds-b-rv"><b id="' + P + 'cc-r' + i + 'v">v1</b><small id="' + P + 'cc-r' + i + 's">up to date</small></div>',
          { w: 186, h: 70, cls: 'sds-b-rep gray hidden' });
      }).join('') +
      I(P + 'cc-cut', 150, 221, '<span>network partition</span>', { w: 280, cls: 'sds-b-cut hidden' }) +
      I(P + 'cc-log', 24, 322, '<span id="' + P + 'cc-logv">–</span>', { w: 390, cls: 'sds-b-note gray hidden' }) +
      I(P + 'cc-tb', 440, 30, '<div class="hd">reads that see the newest (N = 3)</div>' +
        CC_WR.map(function (wr, k) {
          return '<div class="sds-b-brow" id="' + P + 'cc-f' + k + '"><b>W=' + wr[0] + ' R=' + wr[1] + '</b><small>W+R=' + (wr[0] + wr[1]) + '</small>' +
            '<span class="sds-b-bar"><i id="' + P + 'cc-f' + k + 'b"></i></span><em id="' + P + 'cc-f' + k + 'v">–</em></div>';
        }).join(''), { w: 340, cls: 'card gray hidden' }) +
      I(P + 'cc-lat', 440, 270, '<div class="hd">latency = W-th fastest ack</div>' +
        range(3).map(function (k) {
          return '<div class="sds-b-brow" id="' + P + 'cc-l' + k + '"><b>W=' + (k + 1) + '</b><span class="sds-b-bar"><i id="' + P + 'cc-l' + k + 'b"></i></span>' +
            '<em id="' + P + 'cc-l' + k + 'v">–</em></div>';
        }).join(''), { w: 340, cls: 'card purple hidden' }) +
      I(P + 'cc-cap', 440, 40, '<div class="hd">R3 cut off · client B writes v4</div>' +
        '<div class="sds-b-opt red"><b>CP</b> R3 sees 1 replica &lt; W = 2 → <b>refuse</b> (error). Data stays correct; B is unavailable.</div>' +
        '<div class="sds-b-opt amber"><b>AP</b> R3 <b>accepts</b> v4. B stays online, but replicas now disagree; merge later (last write wins, or keep both).</div>' +
        '<div class="sds-b-opt gray"><b>PACELC</b> Even with no partition you trade: wait for more acks (consistent) or answer fast (low latency).</div>',
        { w: 340, cls: 'card gray hidden' }) +
      moral('cc-moral', 398, 'Choose W and R per feature: W + R > N to read your writes, smaller for speed'),
    steps: [
      { line: [0, 1], say: 'A shopping cart is stored on <b>3 replicas</b>, all at version 1. They reply at different speeds: 4, 9 and 31 ms.', run: function (a) {
        a.show(q('cc-cl cc-r0 cc-r1 cc-r2'));
        a.draw(ccWires);
        ccRep(a, CC_S0, ['gray', 'gray', 'gray']);
        range(3).forEach(function (i) { ccStat(a, i, 'up to date'); });
      }, wait: 2600 },
      { line: [3, 4, 5, 6, 7, 12], say: 'Write v2 with <b>W = 1</b>: the client waits for one ack only — fast, <b>' + CC_W1.ms + ' ms</b>. R2 and R3 still hold v1.', run: function (a) {
        a.send(P + 'cc-cl', P + 'cc-r0', 'v2');
        ccRep(a, CC_W1.st, ['green', 'amber', 'amber']);
        ccStat(a, 0, 'acked'); ccStat(a, 1, 'lagging'); ccStat(a, 2, 'lagging');
        ccLog(a, 'write v2, W = 1 → done after <b>' + CC_W1.ms + ' ms</b>', 'green');
      }, wait: 2800 },
      { line: [9, 10, 13], say: 'Now read with <b>R = 1</b> and the request happens to hit R3. It returns <b>v' + CC_RD1 + '</b> — the user’s own change is missing.', run: function (a) {
        a.send(P + 'cc-r2', P + 'cc-cl', 'v' + CC_RD1, 'bad');
        ccRep(a, CC_W1.st, ['green', 'amber', 'red']);
        ccStat(a, 2, 'read here: stale');
        ccLog(a, 'read R3 (R = 1) → <b>v' + CC_RD1 + '</b> ✗ stale', 'red');
      }, wait: 2800 },
      { line: [15], say: 'Write v3 with <b>W = 2</b>. The client waits for the 2nd-fastest ack: <b>' + CC_W2.ms + ' ms</b>. R1 and R2 hold v3.', run: function (a) {
        a.send(P + 'cc-cl', P + 'cc-r0', 'v3'); a.send(P + 'cc-cl', P + 'cc-r1', 'v3');
        ccRep(a, CC_W2.st, ['green', 'green', 'amber']);
        ccStat(a, 0, 'acked'); ccStat(a, 1, 'acked'); ccStat(a, 2, 'lagging');
        ccLog(a, 'write v3, W = 2 → done after <b>' + CC_W2.ms + ' ms</b>', 'green');
      }, wait: 2800 },
      { line: [9, 10, 16], say: 'Read with <b>R = 2</b> from R2 and R3. 2 + 2 &gt; 3, so at least one of them has the new write. Take the highest version: <b>v' + CC_RD2 + '</b>.', run: function (a) {
        a.send(P + 'cc-r1', P + 'cc-cl', 'v3', 'ok'); a.send(P + 'cc-r2', P + 'cc-cl', 'v1');
        ccRep(a, CC_W2.st, ['green', 'green', 'amber']);
        a.add(P + 'cc-r1', 'glow');
        ccStat(a, 1, 'read here: v3'); ccStat(a, 2, 'read here: v1');
        ccLog(a, 'read R2 + R3 (R = 2) → max(v3, v1) = <b>v' + CC_RD2 + '</b> ✓', 'green');
      }, wait: 3000 },
      { line: [18, 19, 20, 21, 22], say: 'Count every possible read set. Whenever <b>W + R &gt; N</b>, every read overlaps the write: 3/3 or 1/1.', run: function (a) {
        a.rm(P + 'cc-r1', 'glow');
        a.show(P + 'cc-tb');
        CC_FR.forEach(function (f, k) {
          a.css(P + 'cc-f' + k + 'b', 'width', Math.round(f.ok / f.n * 100) + '%');
          a.set(P + 'cc-f' + k + 'v', f.ok + '/' + f.n);
          tone(a, P + 'cc-f' + k, CC_WR[k][0] + CC_WR[k][1] > CC_N ? 'green' : 'amber');
        });
      }, wait: 3200 },
      { line: [7], say: 'The price is latency. A write waits for the <b>W-th fastest</b> replica: ' + CC_ACK.join(', ') + ' ms. W = 3 waits for the slow one.', run: function (a) {
        a.show(P + 'cc-lat');
        range(3).forEach(function (k) {
          a.css(P + 'cc-l' + k + 'b', 'width', Math.round(CC_ACK[k] / CC_ACK[2] * 100) + '%');
          a.set(P + 'cc-l' + k + 'v', CC_ACK[k] + ' ms');
        });
      }, wait: 3000 },
      { line: [24], say: '<b>CAP</b>: when the network splits, a replica must choose — refuse requests to stay <b>consistent</b>, or accept them to stay <b>available</b>.', run: function (a) {
        a.hide(q('cc-tb cc-lat'));
        a.show(q('cc-cut cc-cb cc-cap'));
        a.draw(P + 'cc-wb');
        a.add(P + 'cc-w2', 'sds-b-broken');
        ccRep(a, CC_W2.st, ['green', 'green', 'red']);
        ccStat(a, 2, 'cut off');
        ccLog(a, 'partition: R3 alone cannot reach W = 2 → CP refuses, AP accepts', 'amber');
      }, wait: 3400 },
      { line: [12, 15, 16], say: 'In practice: a bank balance wants W + R &gt; N or CP; a “likes” counter is fine with W = 1, R = 1.', run: function (a) {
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
    level: 'adv', id: 'rate-limiting', title: 'Rate Limiting', pillar: 'Protection', file: 'limiter.py',
    tag: 'Protect an API from bursts with a <b>token bucket</b>: each request spends a token, tokens refill at a steady rate, an empty bucket answers <b>429</b>.',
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
      I(P + 'rl-who', 20, 10, 'ShopCo app → <b>GET /api/search</b> · 12 requests', { cls: 'chip blue hidden' }) +
      I(P + 'rl-cfg', 420, 10, 'bucket: <b>' + RL_CAP + ' tokens</b>, refill <b>+' + RL_RATE + ' / s</b>', { cls: 'chip purple hidden' }) +
      I(P + 'rl-yl', 20, ry(RL_CAP) - 8, '<span>4</span>', { w: 40, cls: 'sds-b-ylab hidden' }) +
      I(P + 'rl-yl1', 20, ry(1) - 8, '<span>1</span>', { w: 40, cls: 'sds-b-ylab hidden' }) +
      I(P + 'rl-yl0', 20, ry(0) - 8, '<span>0</span>', { w: 40, cls: 'sds-b-ylab hidden' }) +
      I(P + 'rl-ylt', rx(2.3), ry(1) + 4, 'a request needs 1 token', { cls: 'label hidden' }) +
      range(5).map(function (s) { return I(P + 'rl-tx' + s, rx(s) - 20, 190, s + ' s', { w: 40, cls: 'sds-b-ylab sds-b-c hidden' }); }).join('') +
      RL.map(function (r, k) {
        return I(P + 'rl-q' + k, Math.round(rx(r.t)) - 7, 168, '', { w: 14, h: 14, cls: 'sds-b-kd gray hidden' }) +
          I(P + 'rl-x' + k, Math.round(rx(r.t)) - 16, 188, '429', { w: 32, cls: 'sds-b-429 hidden' });
      }).join('') +
      I(P + 'rl-cnt', 20, 222, '<div class="hd">results</div>' + field('allowed (200)', 'rl-n0', '0') + field('rejected (429)', 'rl-n1', '0') +
        field('tokens left', 'rl-n2', String(RL_CAP)), { w: 210, cls: 'card green hidden' }) +
      I(P + 'rl-429', 246, 222, '<div class="hd">reply to the request at ' + RL[RL_DENY[0]].t + ' s</div>' +
        '<div class="sds-b-http">HTTP/1.1 <b>429</b> Too Many Requests</div>' +
        '<div class="sds-b-http">Retry-After: <b>1</b></div>' +
        field('tokens then', 'rl-rt', r1(RL[RL_DENY[0]].after)) + field('wait (1 − ' + r1(RL[RL_DENY[0]].after) + ') ÷ ' + RL_RATE, 'rl-rw', r1(RL_RA) + ' s'),
      { w: 254, cls: 'card red hidden' }) +
      I(P + 'rl-where', 246, 222, '<div class="hd">where the limiter lives</div>' +
        '<div class="sds-b-opt blue"><b>key</b> one bucket per API key</div>' +
        '<div class="sds-b-opt purple"><b>place</b> the API gateway, early</div>' +
        '<div class="sds-b-opt amber"><b>store</b> shared by all servers</div>',
      { w: 254, cls: 'card gray hidden' }) +
      I(P + 'rl-fw', 516, 222, '<div class="hd">fixed window: 4 per second</div>' +
        '<div class="sds-b-fw"><span class="sds-b-fwl">1.0 s</span>' + RL_F.map(function (t) {
          return '<i style="left:' + RL_FX(t) + '%"></i>';
        }).join('') + '</div>' +
        field('fixed window', 'rl-fa', RL_FW + ' in 0.35 s') + field('token bucket', 'rl-fb', String(RL_FB)),
      { w: 264, cls: 'card amber hidden' }) +
      moral('rl-moral', 398, 'Allow short bursts, cap the average, and tell clients when to retry'),
    steps: [
      { line: [18, 19], say: 'The ShopCo app sends <b>12 requests</b> in 4 seconds, most of them in a burst at the start.', run: function (a) {
        a.show(q('rl-who'));
        a.draw(q('rl-ax'));
        range(5).forEach(function (s) { a.show(P + 'rl-tx' + s); });
        rlReq(a, -1);
      }, wait: 2600 },
      { line: [0, 1, 2, 3], say: 'A <b>token bucket</b> holds up to ' + RL_CAP + ' tokens and refills at ' + RL_RATE + ' per second. It starts full.', run: function (a) {
        a.show(q('rl-cfg rl-yl rl-yl1 rl-yl0 rl-ylt rl-cnt'));
        a.draw(q('rl-ay rl-one'));
        rlReq(a, -1);
      }, wait: 2800 },
      { line: [5, 6, 7, 8, 9, 10, 11, 12], say: 'Each request spends one token. The first 4 pass at once — the bucket allows a <b>short burst</b>.', run: function (a) {
        rlSegs(a, 1);
        rlReq(a, 3);
      }, wait: 2800 },
      { line: [6, 7, 8, 10, 13], say: 'At 0.4 s only ' + r1(RL[4].before) + ' tokens are left: <b>rejected</b>. Refill brings it back to 1.1 by 0.55 s (allowed), then 0.7 s is rejected again.', run: function (a) {
        rlSegs(a, 2);
        rlReq(a, 6);
      }, wait: 3200 },
      { line: [15, 16], say: 'A rejected client gets <b>429</b> and a hint: it needs (1 − ' + r1(RL[RL_DENY[0]].after) + ') ÷ ' + RL_RATE + ' = <b>' + r1(RL_RA) +
        ' s</b>. The header holds whole seconds, so round up to 1.', run: function (a) {
        a.show(P + 'rl-429');
        a.add(P + 'rl-x' + RL_DENY[0], 'glow');
      }, wait: 3000 },
      { line: [20, 21], say: 'The rest of the requests: tokens refill while the app is quiet, but never above ' + RL_CAP + '. In total <b>' + RL_OK + ' allowed, ' +
        RL_DENY.length + ' rejected</b>.', run: function (a) {
        a.rm(P + 'rl-x' + RL_DENY[0], 'glow');
        rlSegs(a, RL_SEG.length);
        rlReq(a, RL.length - 1);
      }, wait: 3000 },
      { line: [23, 24], say: 'Compare a <b>fixed window</b> counter: 4 at 0.8–0.95 s and 4 more at 1.0–1.15 s all pass — <b>' + RL_FW + ' in 0.35 s</b>, double the limit.', run: function (a) {
        a.show(P + 'rl-fw');
      }, wait: 3200 },
      { line: [20], say: 'Where does it live? One bucket <b>per API key</b>, checked at the gateway, stored in a shared store so every server agrees.', run: function (a) {
        a.hide(P + 'rl-429');
        a.show(P + 'rl-where');
      }, wait: 3200 },
      { line: [10, 11, 12, 13], say: 'Rate limits protect everyone else from one noisy client — and protect your database from you.', run: function (a) {
        a.show(P + 'rl-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'consistent-hashing': {
      facts: [
        ['Sharding', 'Split one dataset across servers by a <b>shard key</b>; each server holds only its part'],
        ['Modulo cost', '<code>hash % N</code> → going from N to N+1 servers moves about N/(N+1) of the keys'],
        ['Ring cost', 'Adding one server to a ring moves about 1/(N+1) of the keys, all from its neighbours'],
        ['Virtual nodes', '100–200 spots per server are common; they even out load and let bigger machines take more spots'],
        ['Real hashes', 'Use a fast, well-spread hash (e.g. MurmurHash or xxHash), not a sequential ID']
      ],
      pitfalls: [
        'A <b>hot key</b> (one huge customer, one viral post) still lands on one server — split it or cache it.',
        'Range sharding by date or ID sends all new writes to the last shard.',
        'Queries that do not include the shard key must ask every shard (scatter-gather) and get slow.'
      ],
      uses: [
        'Distributed caches and key-value stores place keys on a hash ring.',
        'Cassandra- and Dynamo-style databases use rings with virtual nodes and replicate to the next servers clockwise.',
        'Load balancers use it for “sticky” routing that survives adding or removing servers.'
      ],
      interview: [
        { q: 'Why not just use hash(key) % N?', a: 'Because N appears in the formula: changing the number of servers changes the result for most keys, causing a storm of cache misses and data moves. A ring only moves the keys in the new server’s arc.' },
        { q: 'What are virtual nodes for?', a: 'With one spot per server the arcs are random sizes, so load is uneven. Many spots per server average this out, spread a failed server’s load over many others, and let you weight servers by capacity.' },
        { q: 'How do you pick a shard key?', a: 'Choose a key that most queries include, with many distinct values and even traffic — for example user_id for a per-user app. Avoid keys that grow in order (timestamps) or have a few giant values.' }
      ]
    },

    'consistency-cap': {
      facts: [
        ['Quorum rule', 'With N replicas, W write acks and R read replies, <code>W + R &gt; N</code> guarantees the read set overlaps the latest write'],
        ['Common choice', 'N = 3, W = 2, R = 2: survives one slow or failed replica for both reads and writes'],
        ['CAP', 'During a network <b>partition</b> a system must give up either consistency (C) or availability (A)'],
        ['PACELC', 'Else (no partition) it still trades latency (L) against consistency (C)'],
        ['Eventual consistency', 'If writes stop, all replicas converge — but a read may be stale meanwhile']
      ],
      pitfalls: [
        'Reading “your own write” from a lagging replica — route the user to the leader or use W + R &gt; N for that flow.',
        'Thinking CAP means “pick 2 of 3” all the time: the choice only bites while a partition lasts.',
        'Last-write-wins with skewed clocks silently drops updates; use version numbers or merge rules.'
      ],
      uses: [
        'Payments, stock levels and unique usernames: strong consistency (leader or quorum).',
        'Likes, view counters and feeds: eventual consistency for speed and availability.',
        'Shopping carts: stay available and merge versions (keep both items) after a partition.'
      ],
      interview: [
        { q: 'N = 3. Which W and R give read-your-writes?', a: 'Any pair with W + R &gt; 3: (2, 2), (3, 1) or (1, 3). (2, 2) is the usual balance because it tolerates one slow replica on both paths.' },
        { q: 'Is a system “CP” or “AP”?', a: 'It is a per-operation choice during a partition. Many databases let you tune it per request, for example by consistency level or W/R values.' },
        { q: 'How do replicas fix stale copies?', a: 'Read repair (a read that sees an old version writes the newer one back), hinted handoff (a stand-in keeps writes for a down replica) and background anti-entropy that compares data, e.g. with Merkle trees.' }
      ]
    },

    'rate-limiting': {
      facts: [
        ['Token bucket', 'Capacity = largest burst; refill rate = long-run average. Each request spends one token'],
        ['Leaky bucket', 'A queue drained at a fixed rate: smooths output, but adds delay instead of rejecting'],
        ['Fixed window', 'Counter per clock window; cheap, but allows up to 2× the limit around a boundary'],
        ['Sliding window', 'Weights the previous window’s count (or keeps a log) to remove the boundary spike'],
        ['429', 'HTTP “Too Many Requests”; add <code>Retry-After</code> so clients back off instead of hammering']
      ],
      pitfalls: [
        'One global bucket for all users — one heavy user locks everyone out.',
        'Each server keeping its own counter: with 10 servers a client effectively gets 10× the limit.',
        'Clients retrying instantly on 429; they should wait, with exponential backoff and jitter.'
      ],
      uses: [
        'Public APIs: limits per API key and per plan (free vs paid).',
        'Login and password-reset endpoints: limit per account and per IP to slow down guessing.',
        'Calls to paid downstream services (payments, LLM APIs): stay under their quota.'
      ],
      interview: [
        { q: 'Token bucket vs fixed window?', a: 'A token bucket allows a controlled burst up to its capacity and then a steady rate, with no boundary effect. A fixed window is simpler but can let through twice the limit when a burst straddles two windows.' },
        { q: 'How do you rate-limit across many servers?', a: 'Keep the counters in a shared, fast store and update them atomically (for example one script that refills and takes a token in one step), or give each server a share of the limit and accept some inaccuracy.' },
        { q: 'What should a client do when it gets 429?', a: 'Stop, wait at least Retry-After, then retry with exponential backoff plus random jitter so many clients do not retry at the same moment.' }
      ]
    }
  });
})();
