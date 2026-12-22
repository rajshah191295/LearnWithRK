/* Physical AI track — advanced lessons: sensor fusion (1-D Kalman filter), robot learning, vision-language-action models.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below (with checks that throw if they drift),
 * and every step sets its end state explicitly so fast-forward (a.instant) lands on the same picture as playback.
 * CSS: advanced.css (every class and id prefixed ph3-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* number → text with a real minus sign */
  var num = function (v, d) {
    var s = v.toFixed(d === undefined ? 2 : d);
    if (/^-0\.?0*$/.test(s)) s = s.slice(1);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  var sgn = function (v) { return v > 0 ? '+' + v : v < 0 ? '−' + (-v) : '0'; };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var path = function (id, pts, cls, mk) {
    return '<path id="' + id + '" class="wire ' + cls + '" d="M' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' L') +
      '" pathLength="1"' + (mk ? ' marker-end="url(#m-arrow)"' : '') + '/>';
  };

  var S = [];

  /* ======================= 1. Sensor fusion (1-D Kalman filter) ======================= */
  var SF_Q = 0.3, SF_R = 0.8;                       /* odometry (process) noise, GPS noise — variances in m² */
  var SF_U = [1, 1, 1, 1, 1];                       /* metres moved per tick, from wheel odometry */
  var SF_Z = [1.3, 1.8, null, null, 5.3];           /* GPS readings; null = inside a tunnel */
  var SF = [{ x: 0, P: 0.2 }];
  SF_U.forEach(function (u, i) {
    var p = SF[i], t = { u: u, z: SF_Z[i], xp: p.x + u, Pp: p.P + SF_Q, K: 0 };
    if (t.z === null) { t.x = t.xp; t.P = t.Pp; }
    else { t.K = t.Pp / (t.Pp + SF_R); t.x = t.xp + t.K * (t.z - t.xp); t.P = (1 - t.K) * t.Pp; }
    SF.push(t);
  });
  var sd = function (P) { return Math.sqrt(P); };
  var f2 = function (v) { return v.toFixed(2); };
  var pm = function (x, P) { return f2(x) + ' ± ' + f2(sd(P)); };
  var SF_OUT = SF.slice(1).map(function (t) { return f2(t.x) + '±' + f2(sd(t.P)); }).join(' ');
  if (SF_OUT !== '1.12±0.55 1.98±0.59 2.98±0.80 3.98±0.97 5.17±0.70' || f2(SF[1].K) !== '0.38' ||
    f2(SF[2].K) !== '0.43' || f2(SF[5].K) !== '0.61' || f2(SF[5].Pp) !== '1.25') throw new Error('sensor-fusion: data');

  var SF_SC = 88, SF_PX = function (x) { return 130 + SF_SC * x; };
  var SF_LY = [54, 94, 134];                        /* lane centres: prediction, GPS, fused */
  var SF_LT = ['blue', 'amber', 'green'];
  var SF_LN = ['オドメトリ', 'GPS', '融合'];
  var sfBand = function (a, lane, x, P) {
    var s = sd(P), id = 'ph3-sf-b' + lane;
    a.move(id, Math.round(SF_PX(x - s)), SF_LY[lane] - 14);
    a.css(id, 'width', Math.round(2 * s * SF_SC) + 'px');
    a.show(id);
  };
  var SF_HMAX = 1.2;
  /* the whole picture for tick k at phase ph (1 predict, 2 GPS, 3 gain, 4 update) */
  var sfAt = function (a, k, ph) {
    var t = SF[k], prev = SF[Math.max(0, k - 1)];
    if (k === 0) { a.hide('ph3-sf-b0'); a.text('ph3-sf-v0', '–'); }
    else { sfBand(a, 0, t.xp, t.Pp); a.text('ph3-sf-v0', pm(t.xp, t.Pp)); }
    var gps = k > 0 && t.z !== null && ph >= 2;
    if (gps) { sfBand(a, 1, t.z, SF_R); a.text('ph3-sf-v1', pm(t.z, SF_R)); }
    else { a.hide('ph3-sf-b1'); a.text('ph3-sf-v1', '–'); }
    if (k > 0 && t.z === null) a.show('ph3-sf-ns'); else a.hide('ph3-sf-ns');
    var done = k === 0 || ph >= 4 || t.z === null;
    var e = done ? t : prev;
    sfBand(a, 2, e.x, e.P); a.text('ph3-sf-v2', pm(e.x, e.P));
    if (done) a.rm('ph3-sf-b2 ph3-sf-v2', 'dim'); else a.add('ph3-sf-b2 ph3-sf-v2', 'dim');
    a.text('ph3-sf-ct', k === 0 ? '開始 · x̂ = ' + f2(t.x) + ' m, P = ' + f2(t.P) :
      'ティック ' + k + ' · u = ' + t.u.toFixed(1) + ' m · z = ' + (t.z === null ? 'なし' : f2(t.z) + ' m'));
    a.text('ph3-sf-f0', k === 0 ? '–' : f2(t.xp) + ' · P ' + f2(t.Pp));
    a.text('ph3-sf-f1', k === 0 ? '–' : t.z === null ? 'GPS なし' : ph >= 3 ? f2(t.K) : '–');
    a.text('ph3-sf-f2', k === 0 ? '–' : t.z === null ? 'スキップ' : ph >= 4 ? f2(t.x) + ' · P ' + f2(t.P) : '–');
    var K = k > 0 && t.z !== null && ph >= 3 ? t.K : 0;
    a.css('ph3-sf-gm', 'width', pct(K)); a.text('ph3-sf-gv', f2(K));
    var last = done ? k : k - 1;
    range(SF.length).forEach(function (i) { if (i <= last) a.show('ph3-sf-h' + i); else a.hide('ph3-sf-h' + i); });
  };

  S.push({
    level: 'adv', id: 'sensor-fusion', title: 'センサフュージョン（カルマンフィルタ）', pillar: '知覚', file: 'kalman_1d.py',
    tag: '車輪オドメトリによる<b>予測</b>と、ノイズを含む<b>GPS</b>の測定値を、それぞれの確からしさで重み付けして融合します。',
    code: [
      'x, P = 0.0, 0.2           # estimate (m) and its variance',
      'Q, R = 0.3, 0.8           # odometry noise, GPS noise',
      'odom = [1.0, 1.0, 1.0, 1.0, 1.0]   # metres moved per tick',
      'gps = [1.3, 1.8, None, None, 5.3]  # None = in a tunnel',
      '',
      'def predict(x, P, u):',
      '    return x + u, P + Q   # move: uncertainty grows',
      '',
      'def update(x, P, z):',
      '    K = P / (P + R)       # gain: how much to trust GPS',
      '    x = x + K * (z - x)   # nudge toward the reading',
      '    P = (1 - K) * P       # uncertainty shrinks',
      '    return x, P',
      '',
      'for u, z in zip(odom, gps):',
      '    x, P = predict(x, P, u)',
      '    if z is not None:',
      '        x, P = update(x, P, z)',
      '    print(f"{x:.2f} ± {P ** 0.5:.2f}")',
      '# 1.12±0.55  1.98±0.59  2.98±0.80',
      '# 3.98±0.97  5.17±0.70'
    ].join('\n'),
    html: svg(
      path('ph3-sf-ax', [[100, 164], [690, 164]], 'ph3-axis', false)
    ) +
      I('ph3-sf-top', 20, 6, '廊下上のロボット位置（m）· 帯は <b>±1σ</b>', { cls: 'label hidden' }) +
      range(3).map(function (l) {
        return I('ph3-sf-l' + l, 14, SF_LY[l] - 11, SF_LN[l], { w: 80, cls: 'ph3-lane-l ' + SF_LT[l] + ' hidden' }) +
          I('ph3-sf-k' + l, 100, SF_LY[l] - 1, '', { w: 590, h: 2, cls: 'ph3-track hidden' }) +
          I('ph3-sf-b' + l, SF_PX(0), SF_LY[l] - 14, '', { w: 60, h: 28, cls: 'ph3-band ' + SF_LT[l] + ' hidden' }) +
          I('ph3-sf-v' + l, 692, SF_LY[l] - 10, '–', { w: 100, cls: 'ph3-val ' + SF_LT[l] + ' hidden' });
      }).join('') +
      I('ph3-sf-ns', 300, SF_LY[1] - 13, 'GPS 信号なし · トンネル', { cls: 'chip red hidden' }) +
      range(7).map(function (m) {
        return I('ph3-sf-x' + m, SF_PX(m) - 20, 169, m + (m === 6 ? ' m' : ''), { w: 40, cls: 'ph3-tick hidden' });
      }).join('') +
      I('ph3-sf-c', 20, 202, '<div class="hd" id="ph3-sf-ct">–</div>' +
        '<div class="field"><i>予測 · x̂ + u, P + Q</i><b id="ph3-sf-f0">–</b></div>' +
        '<div class="field"><i>ゲイン · K = P⁻ / (P⁻ + R)</i><b id="ph3-sf-f1">–</b></div>' +
        '<div class="field"><i>更新 · x̂ = x̂⁻ + K(z − x̂⁻)</i><b id="ph3-sf-f2">–</b></div>', { w: 400, cls: 'card purple hidden' }) +
      I('ph3-sf-g', 440, 202, '<div class="hd">カルマンゲイン K <b class="ph3-gv" id="ph3-sf-gv">0.00</b></div>' +
        '<div class="ph3-meter"><i id="ph3-sf-gm"></i></div>' +
        '<div class="ph3-scale"><span>0 · オドメトリを信頼</span><span>GPS を信頼 · 1</span></div>', { w: 340, cls: 'card amber hidden' }) +
      I('ph3-sf-h', 440, 290, '<div class="ph3-sub">各ティック後の不確かさ σ</div><div class="ph3-hist">' +
        SF.map(function (t, i) {
          var tn = i === 0 ? 'gray' : t.z === null ? 'red' : 'green';
          return '<div class="ph3-hcol ' + tn + ' hidden" id="ph3-sf-h' + i + '"><b>' + f2(sd(t.P)) + '</b>' +
            '<span class="ph3-hbar"><i style="height:' + pct(sd(t.P) / SF_HMAX) + '"></i></span><small>t' + i + '</small></div>';
        }).join('') + '</div>', { w: 340, cls: 'card gray hidden' }) +
      moral('ph3-sf-moral', 398, 'モデルで予測し、センサで補正する。重みはそれぞれの確からしさで決まる'),
    steps: [
      { line: [0, 1], say: 'ロボットが廊下を進みます。開始位置は <b>0.00 m</b>、分散は <b>P = 0.20</b> です。緑の帯はロボットの信念（±1σ）です。', run: function (a) {
        a.show('ph3-sf-top ph3-sf-c ph3-sf-g ph3-sf-h');
        a.show(ids('ph3-sf-l', 3).concat(ids('ph3-sf-k', 3), ids('ph3-sf-v', 3), ids('ph3-sf-x', 7)));
        a.draw('ph3-sf-ax');
        sfAt(a, 0, 4);
      }, wait: 2800 },
      { line: [2, 5, 6, 14, 15], say: '<b>予測</b>：オドメトリによると 1.0 m 進んだので、推定値は <b>' + f2(SF[1].xp) + '</b> に移動します。しかし車輪は滑るため、P は ' +
        f2(SF[0].P) + ' + ' + f2(SF_Q) + ' = <b>' + f2(SF[1].Pp) + '</b> に増え、帯が広がります。', run: function (a) {
        sfAt(a, 1, 1);
        a.send('ph3-sf-b2', 'ph3-sf-b0', '+1.0 m');
        a.flash('ph3-sf-f0 ph3-sf-v0', 'changed');
      }, wait: 3200 },
      { line: [3, 16], say: '<b>測定</b>：GPS の値は <b>' + f2(SF[1].z) + ' m</b> です。これもノイズを含み、R = ' + f2(SF_R) + '、帯の幅は ±' + f2(sd(SF_R)) + 'で、予測よりもさらに広くなっています。', run: function (a) {
        sfAt(a, 1, 2);
        a.flash('ph3-sf-v1', 'changed');
      }, wait: 3000 },
      { line: [8, 9], say: '<b>カルマンゲイン</b>：K = ' + f2(SF[1].Pp) + ' / (' + f2(SF[1].Pp) + ' + ' + f2(SF_R) + ') = <b>' + f2(SF[1].K) +
        '</b>。フィルタは GPS を ' + Math.round(SF[1].K * 100) + '% 信頼し、予測を ' + (100 - Math.round(SF[1].K * 100)) + '% 信頼します。', run: function (a) {
        sfAt(a, 1, 3);
        a.flash('ph3-sf-f1 ph3-sf-gv', 'changed');
      }, wait: 3200 },
      { line: [10, 11, 17, 18], say: '<b>更新</b>： ' + f2(SF[1].xp) + ' + ' + f2(SF[1].K) + ' × (' + f2(SF[1].z) + ' − ' + f2(SF[1].xp) + ') = <b>' + f2(SF[1].x) +
        '</b>。新しい帯は ±' + f2(sd(SF[1].P)) + 'となり、<b>どちらのセンサ単独よりも狭く</b>なります。', run: function (a) {
        sfAt(a, 1, 4);
        a.send('ph3-sf-b1', 'ph3-sf-b2', 'K = ' + f2(SF[1].K));
        a.flash('ph3-sf-f2 ph3-sf-v2', 'changed');
      }, wait: 3400 },
      { line: [14, 15, 16, 17, 18], say: 'ティック 2 も同じループです。予測 ' + f2(SF[2].xp) + '、GPS ' + f2(SF[2].z) + '、K = ' + f2(SF[2].K) + ' → <b>' + pm(SF[2].x, SF[2].P) + '</b>。', run: function (a) {
        sfAt(a, 2, 4);
        a.flash('ph3-sf-v0 ph3-sf-v1 ph3-sf-v2', 'changed');
      }, wait: 3000 },
      { line: [3, 15, 16], say: 'ティック 3–4：<b>トンネル</b>に入り、GPS がありません。予測だけが実行されるため、不確かさは増え続けます：±' + f2(sd(SF[3].P)) + '、次に <b>±' + f2(sd(SF[4].P)) + '</b>。', run: function (a) {
        sfAt(a, 4, 4);
        a.flash('ph3-sf-ns', 'pulse');
      }, wait: 3200 },
      { line: [8, 9, 10, 11], say: 'ティック 5：GPS が復帰します。ロボットの確信度は低い（P = ' + f2(SF[5].Pp) + '）ため、<b>K = ' + f2(SF[5].K) + '</b> となり、GPS は以前より重く扱われます。 ' +
        f2(SF[5].xp) + ' → <b>' + pm(SF[5].x, SF[5].P) + '</b>。', run: function (a) {
        sfAt(a, 5, 4);
        a.flash('ph3-sf-gv ph3-sf-v2', 'changed');
      }, wait: 3400 },
      { line: [18, 19, 20], say: '時間とともに σ は<b>のこぎり波</b>を描きます。移動のたびに不確かさが増え、GPS で補正するたびに減り（緑）、GPS のないティック（赤）では増えていきます。', run: function (a) {
        sfAt(a, 5, 4);
        tone(a, 'ph3-sf-h', 'purple'); a.add('ph3-sf-h', 'glow');
      }, wait: 3200 },
      { line: [9, 10, 11], say: '実際のロボットはこれを 1 秒間に何度も、2 次元や 3 次元で実行し、IMU、車輪、GPS、LiDAR、カメラを融合します。', run: function (a) {
        sfAt(a, 5, 4);
        a.rm('ph3-sf-h', 'glow'); tone(a, 'ph3-sf-h', 'gray');
        a.show('ph3-sf-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Robot learning ======================= */
  var RL_X = function (t) { return 70 + t * 48; };  /* waypoints t = 0..8 along the aisle */
  var RL_CY = 170, RL_SC = 100, RL_WALL = 0.6;      /* centre line y, px per metre, shelf at ±0.6 m */
  var RL_Y = function (off) { return Math.round(RL_CY + off * RL_SC); };
  var RL_DEMOS = [
    [0, 0.03, 0.05, 0.04, 0.01, -0.02, -0.03, -0.01, 0],
    [0, -0.02, -0.04, -0.03, 0, 0.03, 0.04, 0.02, 0],
    [0, 0.01, -0.01, 0.02, 0.03, 0.01, -0.02, -0.03, 0]
  ];
  var RL_PAIRS = RL_DEMOS.length * (RL_DEMOS[0].length - 1);       /* (state, action) pairs: 3 × 8 */
  var rlRoll = function (g) {                                        /* off-path distance per step */
    var o = 0, out = [0];
    for (var t = 1; t <= 8; t++) { o = g * o + 0.05; out.push(o); if (o > RL_WALL) break; }
    return out;
  };
  var RL_BC = rlRoll(1.5), RL_DAG = rlRoll(0.5);
  var RL_CRASH = RL_BC.length - 1;
  var RL_ADD = RL_BC.length;                                         /* states visited t0..t5 get expert labels */
  var RL_EP = [
    { n: 'e1', steps: 3, ok: false }, { n: 'e2', steps: 5, ok: false }, { n: 'e50', steps: 14, ok: true },
    { n: 'e100', steps: 11, ok: true }, { n: 'e300', steps: 9, ok: true }, { n: 'e500', steps: 8, ok: true }
  ];
  RL_EP.forEach(function (e) { e.r = -0.1 * e.steps + (e.ok ? 10 : -5); });
  var RL_TRY = [0, 0.2, 0.42, 0.64];                                 /* episode 1 wanders into the shelf */
  var RL_DMAX = Math.max.apply(null, RL_DAG);
  if (RL_PAIRS !== 24 || RL_CRASH !== 5 || num(RL_BC[RL_CRASH]) !== '0.66' || RL_ADD !== 6 || num(RL_DMAX) !== '0.10' ||
    RL_EP.map(function (e) { return num(e.r, 1); }).join() !== '−5.3,−5.5,8.6,8.9,9.1,9.2') throw new Error('robot-learning: data');
  var rlPts = function (offs, from) { return offs.map(function (o, t) { return [RL_X(t + (from || 0)), RL_Y(o)]; }); };
  var RL_ZERO = 96, RL_BS = 8.5;                                     /* chart zero line (px from top), px per reward unit */
  var rlCells = ids('ph3-rl-d', 9).slice(1);
  var rlBars = ids('ph3-rl-e', RL_EP.length);
  var rlRobot = function (a, t, off) { a.move('ph3-rl-r', RL_X(t) - 11, RL_Y(off) - 11); a.show('ph3-rl-r'); };
  var rlRow = function (a, vals, last, tn, crash) {               /* off-path cells 1..8 */
    a.show('ph3-rl-dl'); a.show(rlCells);
    rlCells.forEach(function (id, k) {
      var t = k + 1;
      if (t <= last && vals[t] !== undefined) { a.text(id, num(vals[t])); tone(a, id, crash && t === crash ? 'red' : tn); }
      else { a.text(id, '–'); tone(a, id, 'gray'); }
    });
  };
  var rlData = function (a, demos, pairs, pol) {
    a.show('ph3-rl-ds');
    a.text('ph3-rl-n0', demos); a.text('ph3-rl-n1', pairs); a.text('ph3-rl-n2', pol);
  };
  var rlFix = ids('ph3-rl-x', RL_ADD);
  var rlArrows = ids('ph3-rl-a', RL_ADD).slice(2);

  S.push({
    level: 'adv', id: 'robot-learning', title: 'ロボット学習', pillar: '学習', file: 'robot_learning.py',
    tag: '<b>人のデモを模倣する</b>（行動クローニング）か、<b>試行と報酬</b>（強化学習）によってロボットに教えます。',
    code: [
      '# 1) Imitation: copy a human (behaviour cloning)',
      'demos = [drive_by_hand() for _ in range(3)]',
      'X = [s for d in demos for s, a in d]   # states seen',
      'Y = [a for d in demos for s, a in d]   # expert actions',
      'policy = fit(X, Y)            # supervised: 24 pairs',
      '',
      'off = 0.0                     # metres off the path',
      'for t in range(1, 9):',
      '    off = 1.5 * off + 0.05    # error feeds on itself',
      '    if off > 0.6: break       # hits the shelf at t=5',
      '',
      '# fix (DAgger): expert labels where the robot went',
      'for s in states_visited(policy):',
      '    X.append(s); Y.append(expert(s))   # 24 -> 30',
      'policy = fit(X, Y)            # learns to steer back',
      '# now: off = 0.5 * off + 0.05 -> stays near 0.10',
      '',
      '# 2) Reinforcement learning: trial and reward',
      'def reward(reached, bumped):',
      '    return 10 if reached else -5 if bumped else -0.1',
      'for episode in range(500):',
      '    traj = run(policy, simulator)    # try, fail, retry',
      '    policy = improve(policy, traj, reward)',
      '# drive_by_hand, fit, expert, run, improve: stand-ins'
    ].join('\n'),
    html: svg(
      RL_DEMOS.map(function (d, k) { return path('ph3-rl-p' + k, rlPts(d), 'ph3-path green', false); }).join('') +
      path('ph3-rl-bc0', rlPts(RL_BC.slice(0, 4)), 'ph3-path red', false) +
      path('ph3-rl-bc1', rlPts(RL_BC.slice(3), 3), 'ph3-path red', false) +
      rlArrows.map(function (id, k) {
        var t = k + 2;
        return path(id, [[RL_X(t), RL_Y(RL_BC[t]) - 7], [RL_X(t), RL_Y(0) + 6]], 'ph3-arrow amber', true);
      }).join('') +
      path('ph3-rl-dag', rlPts(RL_DAG), 'ph3-path ph3-thick green', false) +
      path('ph3-rl-t0', rlPts(RL_TRY), 'ph3-path ph3-dash red', false) +
      path('ph3-rl-t1', rlPts([0, 0, 0, 0, 0, 0, 0, 0, 0]), 'ph3-path ph3-thick green', false)
    ) +
      I('ph3-rl-ar', 20, 30, '<span class="region-l">倉庫の通路 · 上面図</span>', { w: 480, h: 252, cls: 'region hidden' }) +
      I('ph3-rl-s0', 40, 92, 'shelf', { w: 440, h: 18, cls: 'ph3-shelf hidden' }) +
      I('ph3-rl-s1', 40, 230, 'shelf', { w: 440, h: 18, cls: 'ph3-shelf hidden' }) +
      I('ph3-rl-ch', 468, 150, '', { w: 22, h: 40, cls: 'ph3-charger green hidden' }) +
      I('ph3-rl-dk', 46, 200, 'dock', { cls: 'label hidden' }) +
      I('ph3-rl-cl', 432, 200, 'charger', { cls: 'label hidden' }) +
      I('ph3-rl-cr', RL_X(RL_CRASH) - 12, RL_Y(RL_BC[RL_CRASH]) - 12, '✗', { w: 24, h: 24, cls: 'ph3-boom red hidden' }) +
      I('ph3-rl-cr2', RL_X(3) - 12, RL_Y(RL_TRY[3]) - 12, '✗', { w: 24, h: 24, cls: 'ph3-boom red hidden' }) +
      rlFix.map(function (id, t) { return I(id, RL_X(t) - 6, RL_Y(RL_BC[t]) - 6, '', { w: 12, h: 12, cls: 'ph3-fix amber hidden' }); }).join('') +
      I('ph3-rl-r', RL_X(0) - 11, RL_Y(0) - 11, '', { w: 22, h: 22, cls: 'ph3-robot blue slow hidden' }) +
      I('ph3-rl-dl', 20, 288, '各ステップでのデモ経路からの距離（m）· 棚は <b>0.60</b>', { cls: 'label hidden' }) +
      rlCells.map(function (id, k) { return I(id, RL_X(k + 1) - 22, 308, '–', { w: 44, h: 28, cls: 'ph3-cell gray hidden' }); }).join('') +
      I('ph3-rl-cmp', 20, 290, '<div><b>模倣学習</b>は少数のデモから素早く学べますが、人が必要で、教師以上にはなれません。</div>' +
        '<div><b>強化学習</b>はデモ不要ですが、何千回もの安全な試行（シミュレータ）と、よく設計された報酬が必要です。</div>',
        { w: 480, cls: 'ph3-note purple hidden' }) +
      I('ph3-rl-ds', 520, 46, '<div class="hd">学習データ</div>' +
        '<div class="field"><i>人のデモ</i><b id="ph3-rl-n0">–</b></div>' +
        '<div class="field"><i>(状態, 行動) ペア</i><b id="ph3-rl-n1">–</b></div>' +
        '<div class="field"><i>方策</i><b id="ph3-rl-n2">–</b></div>', { w: 260, cls: 'card blue hidden' }) +
      I('ph3-rl-res', 520, 208, '<span id="ph3-rl-rt">–</span>', { cls: 'chip gray hidden' }) +
      I('ph3-rl-rc', 520, 46, '<div class="hd">RL · エピソードごとの収益</div>' +
        '<div class="ph3-sub">+10 ゴール · −5 衝突 · 毎ステップ −0.1</div>' +
        '<div class="ph3-rch"><span class="ph3-zero" style="top:' + RL_ZERO + 'px"></span>' + RL_EP.map(function (e, k) {
          var h = Math.round(Math.abs(e.r) * RL_BS), pos = e.r >= 0;
          var bar = pos ? 'bottom:' + (170 - RL_ZERO) + 'px;height:' + h + 'px' : 'top:' + RL_ZERO + 'px;height:' + h + 'px';
          var val = pos ? 'bottom:' + (170 - RL_ZERO + h + 3) + 'px' : 'top:' + (RL_ZERO + h + 3) + 'px';
          return '<div class="ph3-rcol ' + (pos ? 'green' : 'red') + ' hidden" id="ph3-rl-e' + k + '"><i style="' + bar + '"></i>' +
            '<b style="' + val + '">' + num(e.r, 1) + '</b><small>' + e.n + '</small></div>';
        }).join('') + '</div>', { w: 260, cls: 'card purple hidden' }) +
      moral('ph3-rl-moral', 398, 'デモで素早く立ち上げ、修正と報酬で頑健にする'),
    steps: [
      { line: 0, say: 'タスク：<b>ドック</b>から<b>充電器</b>まで、棚に触れずに狭い通路を走行します。', run: function (a) {
        a.show('ph3-rl-ar ph3-rl-s0 ph3-rl-s1 ph3-rl-ch ph3-rl-dk ph3-rl-cl');
        rlRobot(a, 0, 0);
      }, wait: 2600 },
      { line: [1, 2, 3], say: '<b>模倣学習</b>：人がロボットを ' + RL_DEMOS.length + ' 回操縦します。各ステップは (状態, 行動) のペアとして保存されます。', run: function (a) {
        a.draw(ids('ph3-rl-p', 3));
        rlData(a, String(RL_DEMOS.length), String(RL_PAIRS), '–');
      }, wait: 2800 },
      { line: 4, say: '<b>行動クローニング</b>は単なる教師あり学習です。各状態をエキスパートの行動に対応付ける方策を学習します。データは ' + RL_PAIRS + ' ペアです。', run: function (a) {
        a.draw(ids('ph3-rl-p', 3));
        rlData(a, String(RL_DEMOS.length), String(RL_PAIRS), 'fit(X, Y)');
        a.flash('ph3-rl-ds', 'pulse');
      }, wait: 2800 },
      { line: [6, 7, 8], say: 'クローンを走らせます。各ステップで少しずつずれます： ' + num(RL_BC[1]) + ' m、次に ' + num(RL_BC[2]) + '、さらに ' + num(RL_BC[3]) + ' と増え、ここまでずれたデモは一度も見ていません。', run: function (a) {
        a.add(ids('ph3-rl-p', 3), 'ph3-faded');
        a.draw('ph3-rl-bc0'); rlRobot(a, 3, RL_BC[3]);
        rlRow(a, RL_BC, 3, 'amber');
      }, wait: 3000 },
      { line: [8, 9], say: '<b>誤差の累積</b>：見たことのない状態 → より悪い行動 → さらに見慣れない状態。t' + RL_CRASH + ' では <b>' + num(RL_BC[RL_CRASH]) + ' m</b> ずれて棚にぶつかります。', run: function (a) {
        a.add(ids('ph3-rl-p', 3), 'ph3-faded');
        a.draw('ph3-rl-bc0 ph3-rl-bc1'); rlRobot(a, RL_CRASH, RL_BC[RL_CRASH]);
        a.later(600, function () { a.show('ph3-rl-cr'); a.show('ph3-rl-res'); tone(a, 'ph3-rl-res', 'red'); a.text('ph3-rl-rt', '✗ 棚に衝突 · t' + RL_CRASH); });
        rlRow(a, RL_BC, RL_CRASH, 'amber', RL_CRASH);
      }, wait: 3200 },
      { line: [11, 12, 13], say: '<b>修正用のデータを追加</b>して直します（DAgger）。エキスパートは ' + RL_ADD + ' 個の状態（ロボットが<b>実際に</b>到達したもの）に「ここへ戻れ」とラベルを付けます。 ' +
        RL_PAIRS + ' → <b>' + (RL_PAIRS + RL_ADD) + '</b> ペアになります。', run: function (a) {
        a.hide('ph3-rl-res');
        a.add('ph3-rl-bc0 ph3-rl-bc1', 'ph3-faded');
        a.show(rlFix); a.draw(rlArrows);
        rlData(a, String(RL_DEMOS.length), String(RL_PAIRS + RL_ADD), 'fit(X, Y)');
        a.flash('ph3-rl-n1', 'changed');
      }, wait: 3200 },
      { line: [14, 15], say: '再学習して再び走らせます。今度は<b>立て直す</b>ことを学習しました。ずれは最大でも <b>' + num(RL_DMAX) + ' m</b> で、充電器に到達します。', run: function (a) {
        a.hide(rlFix.concat(['ph3-rl-cr'])); a.rm(rlArrows.concat(['ph3-rl-bc0', 'ph3-rl-bc1']), 'drawn');
        a.draw('ph3-rl-dag'); rlRobot(a, 8, RL_DAG[8]);
        rlData(a, String(RL_DEMOS.length), String(RL_PAIRS + RL_ADD), 'retrained');
        rlRow(a, RL_DAG, 8, 'green');
        a.later(800, function () { a.show('ph3-rl-res'); tone(a, 'ph3-rl-res', 'green'); a.text('ph3-rl-rt', '✓ 充電器に到達'); });
      }, wait: 3200 },
      { line: [17, 18, 19, 20, 21], say: '<b>強化学習</b>はデモを必要としません。ロボットはシミュレータで試行し、<b>報酬</b>を受け取ります。初期の試行は衝突します： ' +
        num(RL_EP[0].r, 1) + ', ' + num(RL_EP[1].r, 1) + '。', run: function (a) {
        a.hide(['ph3-rl-ds', 'ph3-rl-res', 'ph3-rl-dl'].concat(rlCells));
        a.rm(ids('ph3-rl-p', 3).concat(['ph3-rl-dag']), 'drawn');
        a.show('ph3-rl-rc'); a.show(rlBars.slice(0, 2)); a.hide(rlBars.slice(2));
        a.draw('ph3-rl-t0'); rlRobot(a, 3, RL_TRY[3]);
        a.later(700, function () { a.show('ph3-rl-cr2'); });
      }, wait: 3200 },
      { line: [20, 21, 22], say: '数百エピソード後、収益は <b>' + num(RL_EP[5].r, 1) + '</b> まで上がります。充電器まで一直線に ' + RL_EP[5].steps +
        ' ステップで到達し、報酬だけから学習しました。', run: function (a) {
        a.hide('ph3-rl-cr2'); a.add('ph3-rl-t0', 'ph3-faded');
        a.show('ph3-rl-rc'); a.show(rlBars);
        a.draw('ph3-rl-t1'); rlRobot(a, 8, 0);
        a.later(600, function () { a.show('ph3-rl-cmp'); });
      }, wait: 3400 },
      { line: [14, 22], say: '実際のロボットでは両方を組み合わせることがよくあります。デモから始め、シミュレーション内の強化学習でファインチューニングします。', run: function (a) {
        a.show('ph3-rl-rc ph3-rl-cmp'); a.show(rlBars);
        a.show('ph3-rl-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Vision-language-action models ======================= */
  var VA_LO = -10, VA_HI = 10, VA_BINS = 256;
  var vaTok = function (d) { return Math.round((d - VA_LO) / (VA_HI - VA_LO) * (VA_BINS - 1)); };
  var VA_ACT = [                                     /* dx, dy, dz in cm; g = 1 open, 0 closed */
    [-8, 10, 0, 1], [-7, 10, -5, 1], [0, 3, -10, 1], [0, 0, 0, 0],
    [10, -6, 10, 0], [10, -6, 0, 0], [10, -6, -5, 0], [5, 0, 0, 1]
  ];
  var VA_TOK = VA_ACT.map(function (d) { return [vaTok(d[0]), vaTok(d[1]), vaTok(d[2]), d[3] ? 255 : 0]; });
  var VA_POS = [[30, 5, 20]];
  VA_ACT.forEach(function (d, i) { var p = VA_POS[i]; VA_POS.push([p[0] + d[0], p[1] + d[1], p[2] + d[2]]); });
  var VA_CUP = [15, 28], VA_BIN = [50, 10], VA_BLUE = [36, 30], VA_APPLE = [8, 12];
  var VA_BAD = { z: 5, dz: -10 };                    /* a wrong action the safety layer must catch */
  VA_BAD.safe = Math.max(0, VA_BAD.z + VA_BAD.dz) - VA_BAD.z;
  var VA_N = VA_ACT.length * 4;
  if (VA_TOK[0].join() !== '26,255,128,255' || VA_TOK[2].join() !== '128,166,0,255' || VA_POS[3].join() !== '15,28,5' ||
    VA_POS[8].join() !== '50,10,10' || VA_N !== 32 || VA_BAD.safe !== -5) throw new Error('vla-models: data');
  var vaX = function (x) { return 35 + 5 * x; }, vaY = function (y) { return 280 - 5 * y; };
  var vaRows = ids('ph3-va-r', VA_ACT.length);
  var vaAt = function (a, n) {                       /* picture after n actions */
    var p = VA_POS[n], closed = n >= 4 && n < 8;
    a.show('ph3-va-g');
    a.move('ph3-va-g', vaX(p[0]) - 14, vaY(p[1]) - 14);
    if (closed) a.add('ph3-va-g', 'ph3-closed'); else a.rm('ph3-va-g', 'ph3-closed');
    var c = n >= 4 ? p : VA_CUP;
    a.move('ph3-va-cup', vaX(c[0]) - 15, vaY(c[1]) - 15);
    if (n >= 8) a.add('ph3-va-cup', 'ph3-in'); else a.rm('ph3-va-cup', 'ph3-in');
    vaRows.forEach(function (id, k) { if (k < n) a.show(id); else a.hide(id); });
    a.rm(vaRows, 'ph3-cur'); if (n > 0) a.add('ph3-va-r' + (n - 1), 'ph3-cur');
    if (n === 0) { a.text('ph3-va-d0', '–'); a.text('ph3-va-d1', '(' + p.join(', ') + ')'); return; }
    var d = VA_ACT[n - 1];
    a.text('ph3-va-d0', 'a' + n + ' · ' + sgn(d[0]) + ', ' + sgn(d[1]) + ', ' + sgn(d[2]) + ' · ' + (d[3] ? '開く' : '閉じる'));
    a.text('ph3-va-d1', '(' + p.join(', ') + ')');
  };
  var vaTask = function (a, k) {
    a.text('ph3-va-tt', k ? '“put the green apple in the bin”' : '“put the red cup in the bin”');
  };

  S.push({
    level: 'adv', id: 'vla-models', title: 'Vision-Language-Action（VLA）モデル', pillar: '基盤モデル', file: 'vla_loop.py',
    tag: '1 つのモデルが<b>カメラ画像</b>と<b>指示</b>を読み取り、アームを動かす<b>行動トークン</b>を 1 ステップずつ出力します。',
    code: [
      'BINS, LO, HI = 256, -10, 10    # cm per step, 256 bins',
      'def to_token(d):               # -8 cm -> 26',
      '    return round((d - LO) / (HI - LO) * (BINS - 1))',
      'def to_cm(tok):',
      '    return LO + tok / (BINS - 1) * (HI - LO)',
      '',
      'def safe(pos, d):              # hard rules, not learned',
      '    d = [max(LO, min(HI, v)) for v in d]   # speed limit',
      '    z = max(0, pos[2] + d[2])              # not below table',
      '    return [d[0], d[1], z - pos[2]]',
      '',
      'vla = load_model("demo-vla")   # stand-ins: model, camera, robot',
      'task = "put the red cup in the bin"',
      'pos = [30, 5, 20]              # gripper x, y, z in cm',
      'for step in range(8):',
      '    img = camera.read()        # look again every step',
      '    toks = vla(img, task)      # e.g. [26, 255, 128, 255]',
      '    d = [to_cm(t) for t in toks[:3]]',
      '    grip_open = toks[3] > 127',
      '    d = safe(pos, d)',
      '    pos = [p + v for p, v in zip(pos, d)]',
      '    robot.move(d, grip_open)'
    ].join('\n'),
    html: svg(
      path('ph3-va-w0', [[352, 168], [376, 168]], 'ph3-flow', true) +
      path('ph3-va-w1', [[340, 22], [468, 22], [468, 62]], 'ph3-flow', true) +
      path('ph3-va-w2', [[562, 168], [576, 168]], 'ph3-flow', true) +
      path('ph3-va-ap', [[vaX(VA_BIN[0]), vaY(VA_BIN[1]) - 18], [vaX(VA_APPLE[0]) + 22, vaY(VA_APPLE[1]) - 18]], 'ph3-path ph3-dash amber', true)
    ) +
      I('ph3-va-task', 20, 8, 'タスク：<b id="ph3-va-tt">–</b>', { cls: 'chip blue hidden' }) +
      I('ph3-va-cam', 20, 48, '<span class="region-l">カメラ · テーブルの上面図</span>', { w: 330, h: 244, cls: 'region hidden' }) +
      I('ph3-va-bin', vaX(VA_BIN[0]) - 30, vaY(VA_BIN[1]) - 24, '<span>箱</span>', { w: 60, h: 48, cls: 'ph3-bin gray hidden' }) +
      I('ph3-va-blue', vaX(VA_BLUE[0]) - 15, vaY(VA_BLUE[1]) - 15, '', { w: 30, h: 30, cls: 'ph3-obj blue hidden' }) +
      I('ph3-va-apple', vaX(VA_APPLE[0]) - 14, vaY(VA_APPLE[1]) - 14, '', { w: 28, h: 28, cls: 'ph3-obj ph3-apple green hidden' }) +
      I('ph3-va-cup', vaX(VA_CUP[0]) - 15, vaY(VA_CUP[1]) - 15, '', { w: 30, h: 30, cls: 'ph3-obj red hidden' }) +
      I('ph3-va-g', vaX(VA_POS[0][0]) - 14, vaY(VA_POS[0][1]) - 14, '', { w: 28, h: 28, cls: 'ph3-grip purple slow hidden' }) +
      I('ph3-va-cl', 34, 271, '赤いカップ · 青いカップ · 箱 · グリッパー', { cls: 'label ph3-small hidden' }) +
      I('ph3-va-m', 378, 64, '<div class="hd">VLA モデル</div>' +
        '<div class="ph3-mrow">画像 → パッチトークン</div>' +
        '<div class="ph3-mrow">タスク → テキストトークン</div>' +
        '<div class="ph3-mrow">Transformer<small>Web + ロボットのデータ</small></div>' +
        '<div class="ph3-mrow ph3-out">→ 行動トークン 4 個</div>', { w: 182, cls: 'card purple hidden' }) +
      I('ph3-va-tk', 578, 48, '<div class="hd">行動トークン</div>' +
        '<div class="ph3-trow ph3-th"><b></b><span>dx</span><span>dy</span><span>dz</span><span>grip</span></div>' +
        VA_TOK.map(function (t, k) {
          return '<div class="ph3-trow hidden" id="ph3-va-r' + k + '"><b>a' + (k + 1) + '</b>' +
            t.map(function (v) { return '<span>' + v + '</span>'; }).join('') + '</div>';
        }).join(''), { w: 202, cls: 'card blue hidden' }) +
      I('ph3-va-f', 20, 304, '<div class="hd">数値 → トークン（±10 cm を 256 ビンに分割）</div>' +
        '<div class="ph3-eq">token = round((d + 10) / 20 × 255)</div>' +
        '<div class="ph3-eq">dx = −8 cm → round(2 / 20 × 255) = <b>' + vaTok(-8) + '</b></div>', { w: 370, cls: 'card amber hidden' }) +
      I('ph3-va-d', 410, 304, '<div class="hd">デコードされた行動</div>' +
        '<div class="field"><i>行動（cm）</i><b id="ph3-va-d0">–</b></div>' +
        '<div class="field"><i>グリッパー x, y, z（cm）</i><b id="ph3-va-d1">–</b></div>', { w: 370, cls: 'card green hidden' }) +
      I('ph3-va-gen', 20, 304, '<div class="hd">汎化できる理由</div>' +
        '<div class="ph3-line">ロボットのデモにはカップ、ブロック、タオルはありましたが、<b>リンゴは一度もありませんでした</b>。</div>' +
        '<div class="ph3-line">視覚言語バックボーンは Web の画像とテキストから「green（緑）」と「apple（リンゴ）」を学習しているので、</div>' +
        '<div class="ph3-line">同じ「到達 → 把持 → 運搬」のスキルを新しい物体にも再利用できます。</div>', { w: 760, cls: 'card green hidden' }) +
      I('ph3-va-sf', 20, 304, '<div class="hd">安全レイヤー · すべての行動をチェック</div>' +
        '<div class="field ph3-bad"><i>モデルの出力 dz = ' + sgn(VA_BAD.dz) + ' cm（z = ' + VA_BAD.z + ' cm のとき）</i><b>z = ' + sgn(VA_BAD.z + VA_BAD.dz) + ' · テーブルにめり込む ✗</b></div>' +
        '<div class="field ph3-ok"><i>safe()：テーブル面で制限</i><b>dz = ' + sgn(VA_BAD.safe) + ' → z = 0 ✓</b></div>' +
        '<div class="ph3-line">ほかにも、速度と力の制限、作業領域の柵、人が押せる非常停止ボタンがあります。</div>', { w: 760, cls: 'card red hidden' }) +
      moral('ph3-va-moral', 398, '動きを選ぶのはモデル、許可するかを決めるのは固定の制限'),
    steps: [
      { line: [12, 13], say: 'ロボットアームはカメラでテーブルを見て、日常の言葉で指示を受け取ります：<b>“put the red cup in the bin”</b>（赤いカップを箱に入れて）。', run: function (a) {
        a.show('ph3-va-task ph3-va-cam ph3-va-bin ph3-va-blue ph3-va-cup ph3-va-cl');
        vaTask(a, 0); vaAt(a, 0);
      }, wait: 2800 },
      { line: [11, 15, 16], say: '<b>Vision-Language-Action（VLA）</b>モデルはその両方を読み取ります。バックボーンは Web の画像とテキストで事前学習され、その後ロボットのデモでファインチューニングされています。', run: function (a) {
        a.show('ph3-va-m'); a.draw('ph3-va-w0 ph3-va-w1');
        a.send('ph3-va-cam', 'ph3-va-m', 'image'); a.send('ph3-va-task', 'ph3-va-m', 'text');
      }, wait: 3000 },
      { line: [0, 1, 2], say: '単語と同じように、<b>行動をトークンとして</b>出力します。各数値（dx, dy, dz, grip）は 256 個のビンに分割され、dx = −8 cm はトークン <b>' + VA_TOK[0][0] + '</b>。', run: function (a) {
        a.show('ph3-va-m ph3-va-tk ph3-va-f'); a.draw('ph3-va-w0 ph3-va-w1 ph3-va-w2');
        vaAt(a, 0);
      }, wait: 3200 },
      { line: [14, 15, 16, 17, 19, 20], say: '<b>到達</b>：a1–a3 でグリッパーを赤いカップの上へ動かし、z = ' + VA_POS[3][2] + ' cm まで下ろします。行動のたびに<b>新しい画像</b>を撮り、改めて判断します。', run: function (a) {
        a.show('ph3-va-d'); vaAt(a, 3);
        a.send('ph3-va-m', 'ph3-va-r2', 'a1–a3');
      }, wait: 3200 },
      { line: [18, 21], say: '<b>把持</b>：a4 は動かずに grip トークンを <b>0</b>（閉じる）にします。カップをつかみました。', run: function (a) {
        a.show('ph3-va-d'); vaAt(a, 4);
      }, wait: 2800 },
      { line: [14, 15, 16, 17, 19, 20], say: '<b>運搬</b>：a5–a7 で持ち上げて箱の方へ動かします（dx = +10 は最上位のビンで、トークン 255）。', run: function (a) {
        a.show('ph3-va-d'); vaAt(a, 7);
      }, wait: 3000 },
      { line: [18, 21], say: '<b>解放</b>：a8 で箱の上でグリッパーを開きます。 ' + VA_ACT.length + ' 行動 × 4 = <b>' + VA_N + ' トークン</b>でタスク完了です。', run: function (a) {
        a.show('ph3-va-d ph3-va-f'); a.hide('ph3-va-gen');
        vaAt(a, 8); vaTask(a, 0); a.hide('ph3-va-apple'); a.rm('ph3-va-ap', 'drawn');
      }, wait: 3000 },
      { line: [12, 16], say: '新しい言葉、新しい物体：<b>“put the green apple in the bin”</b>。リンゴを含むロボットのデモは 1 つもありませんでしたが、モデルはそれを見つけます。Web データから得た知識が<b>汎化</b>するのです。', run: function (a) {
        vaAt(a, 8); vaTask(a, 1);
        a.hide('ph3-va-f ph3-va-d ph3-va-sf');
        a.show('ph3-va-apple ph3-va-gen'); a.add('ph3-va-apple', 'glow'); a.draw('ph3-va-ap');
      }, wait: 3400 },
      { line: [6, 7, 8, 9, 19], say: 'それでも学習済みモデルは間違えることがあります。ハードコードされた<b>安全レイヤー</b>がすべての行動をチェックします：dz = ' + sgn(VA_BAD.dz) + ' は z = ' + VA_BAD.z +
        ' ではテーブルにぶつかるため、制限後の値は <b>' + sgn(VA_BAD.safe) + '</b>。', run: function (a) {
        a.hide('ph3-va-gen ph3-va-f ph3-va-d'); a.rm('ph3-va-apple', 'glow'); a.rm('ph3-va-ap', 'drawn');
        a.show('ph3-va-sf');
      }, wait: 3600 },
      { line: [19, 21], say: 'VLA モデルはロボットに言語と常識をもたらします。ただしそれは、モデルに依存しない制限の範囲内でのことです。', run: function (a) {
        a.hide('ph3-va-sf'); a.show('ph3-va-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sensor-fusion': {
      facts: [
        ['予測', '<code>x̂⁻ = x̂ + u</code>, <code>P⁻ = P + Q</code>：移動すると運動モデルのノイズ Q が加わる'],
        ['カルマンゲイン', '<code>K = P⁻ / (P⁻ + R)</code>：予測が不確かなときは 1 に近く、センサのノイズが大きいときは 0 に近い'],
        ['更新式', '<code>x̂ = x̂⁻ + K(z − x̂⁻)</code>、<code>P = (1 − K)P⁻</code> は常に P⁻ と R のどちらよりも小さい'],
        ['1 次元を超えて', '同じ手順を行列で行い、2 次元／3 次元の位置と速度を扱う。拡張カルマンフィルタ（EKF）やアンセンテッドカルマンフィルタ（UKF）は曲線的な動きに対応する']
      ],
      pitfalls: [
        'R を小さくしすぎる：フィルタが飛びのある GPS の測定値をすべて信じ、推定値が揺れます。',
        'Q を小さくしすぎる：フィルタが過信し、実際の測定値を無視します（誤った値に「ロック」される）。',
        '外れ値を先に除去せずに、誤差がランダムではないセンサ（GPS のマルチパスによる飛び、空転する車輪）を融合すること。'
      ],
      uses: [
        'スマートフォンやカーナビ：GPS + 加速度センサ + ジャイロスコープ + 車輪速。',
        'ドローン：数百 Hz の IMU を、GPS、気圧計、カメラで補正。',
        '自動運転車や倉庫ロボットによる、自己位置（姿勢）と他の移動物体の追跡。'
      ],
      interview: [
        { q: 'カルマンゲインは直感的に何を意味しますか？', a: '「意外さ」（z − 予測）のうち、フィルタが信じる割合です。予測がセンサに比べて非常に不確かなら K は 1 に近く、推定値は測定値の方へ大きく動きます。センサのほうがずっとノイズが大きければ K は 0 に近くなります。' },
        { q: 'ノイズのある 2 つの推定値を融合すると、なぜより確かな推定値になるのですか？', a: '誤差が独立なら、融合後の分散は P⁻R / (P⁻ + R) となり、P⁻ と R のどちらよりも小さくなります。それぞれの情報源が、もう一方の誤差の一部を打ち消すのです。' },
        { q: 'センサが途切れるとどうなりますか？', a: 'フィルタは予測ステップだけを実行し続けます。推定値は運動モデルに従い、分散はティックごとに増えます。そのため、センサが復帰すると大きなゲインが付き、すばやく補正されます。' }
      ]
    },

    'robot-learning': {
      facts: [
        ['行動クローニング（Behaviour cloning）', 'エキスパートのデモから得た (状態, 行動) ペアによる教師あり学習'],
        ['誤差の累積', '小さなミスがデモに含まれない状態を招く。総誤差はタスクの長さのおよそ 2 乗で増えうる'],
        ['DAgger', '学習した方策を実行し、到達した状態でどうすべきかをエキスパートに尋ね、そのラベルを追加して再学習する。これを繰り返す'],
        ['強化学習', '総報酬を最大化するよう試行錯誤で学習する。通常は数百万ステップかかるため、まずシミュレーションで行う']
      ],
      pitfalls: [
        '完璧なデモだけを集めること：ロボットはミスからの立て直し方を一度も見られません。',
        '強化学習における報酬ハッキング：ロボットが、高得点だがタスクはこなさない抜け道を見つけます（例：衝突のペナルティを避けるためにその場で回転し続ける）。',
        'Sim-to-Real ギャップ：完璧なシミュレータだけで学習した方策は、現実の摩擦、照明、センサノイズで失敗します。シミュレーションをランダム化すると効果があります。'
      ],
      uses: [
        '数十回の遠隔操作デモから、ロボットアームに新しいキッチン作業や工場作業を教える。',
        '脚型ロボットが、シミュレーション内の強化学習で不整地での歩行を学習する。',
        '自動運転システムが、人の運転ログで運転方策を事前学習する。'
      ],
      interview: [
        { q: '行動クローニングでは、なぜ誤差が累積するのですか？', a: '学習では、テスト時の状態がデモの状態に似ていることを前提としています。ロボットが小さなミスをすると少し新しい状態に入り、そこでは予測が悪くなるため、次のミスはさらに大きくなり、データからどんどん離れていきます。' },
        { q: 'DAgger はどのようにそれを解決しますか？', a: '学習した方策が実際に訪れる状態からデータを集め、そこでの正しい行動をエキスパートに尋ねます。すると学習データがロボットが実際に犯すミスをカバーするので、立て直し方を学べます。' },
        { q: '模倣学習ではなく強化学習を選ぶのはどんなときですか？', a: 'デモの入手が難しい、または最適な振る舞いが分からない場合で、かつ高速で安全なシミュレータと、うまく定義できる報酬がある場合です。模倣学習から始めて強化学習でファインチューニングすることもよくあります。' }
      ]
    },

    'vla-models': {
      facts: [
        ['入力', '1 枚以上のカメラ画像、自然言語の指示、場合によってはロボットの関節状態'],
        ['行動トークン', '各行動の数値をビンに分割し（ここでは ±10 cm を 256 個、1 ビンあたり約 0.08 cm）、言語モデルがそれを「書ける」ようにする'],
        ['学習', 'Web データで事前学習した視覚言語モデルを、さまざまなロボットとタスクの多数のデモでファインチューニングしたもの'],
        ['制御ループ', '閉ループ：観測 → 数個の行動を予測 → 動く → 再び観測、を多くの場合 1 秒間に数回繰り返す']
      ],
      pitfalls: [
        'モデルの出力を安全とみなすこと：速度、力、作業領域の制限は、必ずモデルの外でチェックします。',
        '完璧な汎化を期待すること：新しい物体はうまくいくことが多いですが、新しいグリッパー、カメラ、物理特性（柔らかい物、重い物、滑りやすい物）はうまくいかないことがあります。',
        'レイテンシーを無視すること：1 ステップに時間がかかりすぎる大規模モデルでは、アームの動きがぎこちなくなったり遅れたりします。小さな行動チャンクや、より高速なモデルが有効です。'
      ],
      uses: [
        '音声や文字の指示で、ピック、プレース、折りたたみ、仕分けを行う汎用アーム。',
        '一度も見せられたことのない物体を扱う家庭用・倉庫用ロボット。',
        '1 つのモデルで多様なロボットの身体を制御する研究。'
      ],
      interview: [
        { q: 'なぜ行動をトークンに変換するのですか？', a: '画像とテキストのトークンを読む同じ Transformer が、同じ次トークン予測の学習で行動も出力できるようになるからです。ビン分割により、連続的な動きを小さな語彙に変換できます。' },
        { q: 'VLA モデルの汎化能力はどこから来るのですか？', a: '主に、Web 規模の画像とテキストで事前学習した視覚言語バックボーンから来ます。物体、色、言葉はすでに知っているので、ロボットのデータでは行動の仕方だけを教えればよいのです。' },
        { q: 'VLA で制御するロボットを安全にするにはどうしますか？', a: 'モデルとモーターの間に、学習に依存しない固定のチェックを入れます：速度・力・関節の制限、作業領域の柵、衝突チェック、非常停止。デプロイ前に、失敗ケースをログに残し、シミュレーションでテストします。' }
      ]
    }
  });
})();
