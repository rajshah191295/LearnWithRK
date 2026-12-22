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
  var SF_LN = ['odometry', 'GPS', 'fused'];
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
    a.text('ph3-sf-ct', k === 0 ? 'start · x̂ = ' + f2(t.x) + ' m, P = ' + f2(t.P) :
      'tick ' + k + ' · u = ' + t.u.toFixed(1) + ' m · z = ' + (t.z === null ? 'none' : f2(t.z) + ' m'));
    a.text('ph3-sf-f0', k === 0 ? '–' : f2(t.xp) + ' · P ' + f2(t.Pp));
    a.text('ph3-sf-f1', k === 0 ? '–' : t.z === null ? 'no GPS' : ph >= 3 ? f2(t.K) : '–');
    a.text('ph3-sf-f2', k === 0 ? '–' : t.z === null ? 'skipped' : ph >= 4 ? f2(t.x) + ' · P ' + f2(t.P) : '–');
    var K = k > 0 && t.z !== null && ph >= 3 ? t.K : 0;
    a.css('ph3-sf-gm', 'width', pct(K)); a.text('ph3-sf-gv', f2(K));
    var last = done ? k : k - 1;
    range(SF.length).forEach(function (i) { if (i <= last) a.show('ph3-sf-h' + i); else a.hide('ph3-sf-h' + i); });
  };

  S.push({
    level: 'adv', id: 'sensor-fusion', title: 'Sensor Fusion (Kalman Filter)', pillar: 'Perception', file: 'kalman_1d.py',
    tag: 'Blend a <b>prediction</b> from wheel odometry with a noisy <b>GPS</b> reading, weighting each by how sure it is.',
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
      I('ph3-sf-top', 20, 6, 'robot position along a corridor (metres) · bands show <b>±1σ</b>', { cls: 'label hidden' }) +
      range(3).map(function (l) {
        return I('ph3-sf-l' + l, 14, SF_LY[l] - 11, SF_LN[l], { w: 80, cls: 'ph3-lane-l ' + SF_LT[l] + ' hidden' }) +
          I('ph3-sf-k' + l, 100, SF_LY[l] - 1, '', { w: 590, h: 2, cls: 'ph3-track hidden' }) +
          I('ph3-sf-b' + l, SF_PX(0), SF_LY[l] - 14, '', { w: 60, h: 28, cls: 'ph3-band ' + SF_LT[l] + ' hidden' }) +
          I('ph3-sf-v' + l, 692, SF_LY[l] - 10, '–', { w: 100, cls: 'ph3-val ' + SF_LT[l] + ' hidden' });
      }).join('') +
      I('ph3-sf-ns', 300, SF_LY[1] - 13, 'no GPS signal · tunnel', { cls: 'chip red hidden' }) +
      range(7).map(function (m) {
        return I('ph3-sf-x' + m, SF_PX(m) - 20, 169, m + (m === 6 ? ' m' : ''), { w: 40, cls: 'ph3-tick hidden' });
      }).join('') +
      I('ph3-sf-c', 20, 202, '<div class="hd" id="ph3-sf-ct">–</div>' +
        '<div class="field"><i>predict · x̂ + u, P + Q</i><b id="ph3-sf-f0">–</b></div>' +
        '<div class="field"><i>gain · K = P⁻ / (P⁻ + R)</i><b id="ph3-sf-f1">–</b></div>' +
        '<div class="field"><i>update · x̂ = x̂⁻ + K(z − x̂⁻)</i><b id="ph3-sf-f2">–</b></div>', { w: 400, cls: 'card purple hidden' }) +
      I('ph3-sf-g', 440, 202, '<div class="hd">Kalman gain K <b class="ph3-gv" id="ph3-sf-gv">0.00</b></div>' +
        '<div class="ph3-meter"><i id="ph3-sf-gm"></i></div>' +
        '<div class="ph3-scale"><span>0 · trust odometry</span><span>trust GPS · 1</span></div>', { w: 340, cls: 'card amber hidden' }) +
      I('ph3-sf-h', 440, 290, '<div class="ph3-sub">uncertainty σ after each tick</div><div class="ph3-hist">' +
        SF.map(function (t, i) {
          var tn = i === 0 ? 'gray' : t.z === null ? 'red' : 'green';
          return '<div class="ph3-hcol ' + tn + ' hidden" id="ph3-sf-h' + i + '"><b>' + f2(sd(t.P)) + '</b>' +
            '<span class="ph3-hbar"><i style="height:' + pct(sd(t.P) / SF_HMAX) + '"></i></span><small>t' + i + '</small></div>';
        }).join('') + '</div>', { w: 340, cls: 'card gray hidden' }) +
      moral('ph3-sf-moral', 398, 'Predict with the model, correct with the sensor — weighted by how sure each is'),
    steps: [
      { line: [0, 1], say: 'A robot drives down a corridor. It starts at <b>0.00 m</b> with variance <b>P = 0.20</b>. The green band is its belief: ±1σ.', run: function (a) {
        a.show('ph3-sf-top ph3-sf-c ph3-sf-g ph3-sf-h');
        a.show(ids('ph3-sf-l', 3).concat(ids('ph3-sf-k', 3), ids('ph3-sf-v', 3), ids('ph3-sf-x', 7)));
        a.draw('ph3-sf-ax');
        sfAt(a, 0, 4);
      }, wait: 2800 },
      { line: [2, 5, 6, 14, 15], say: '<b>Predict</b>: odometry says it moved 1.0 m, so the estimate moves to <b>' + f2(SF[1].xp) + '</b>. But wheels slip: P grows to ' +
        f2(SF[0].P) + ' + ' + f2(SF_Q) + ' = <b>' + f2(SF[1].Pp) + '</b>, so the band widens.', run: function (a) {
        sfAt(a, 1, 1);
        a.send('ph3-sf-b2', 'ph3-sf-b0', '+1.0 m');
        a.flash('ph3-sf-f0 ph3-sf-v0', 'changed');
      }, wait: 3200 },
      { line: [3, 16], say: '<b>Measure</b>: GPS reads <b>' + f2(SF[1].z) + ' m</b>. It is noisy too — R = ' + f2(SF_R) + ', a band of ±' + f2(sd(SF_R)) + ', even wider than the prediction.', run: function (a) {
        sfAt(a, 1, 2);
        a.flash('ph3-sf-v1', 'changed');
      }, wait: 3000 },
      { line: [8, 9], say: '<b>Kalman gain</b>: K = ' + f2(SF[1].Pp) + ' / (' + f2(SF[1].Pp) + ' + ' + f2(SF_R) + ') = <b>' + f2(SF[1].K) +
        '</b>. The filter trusts GPS ' + Math.round(SF[1].K * 100) + '% and the prediction ' + (100 - Math.round(SF[1].K * 100)) + '%.', run: function (a) {
        sfAt(a, 1, 3);
        a.flash('ph3-sf-f1 ph3-sf-gv', 'changed');
      }, wait: 3200 },
      { line: [10, 11, 17, 18], say: '<b>Update</b>: ' + f2(SF[1].xp) + ' + ' + f2(SF[1].K) + ' × (' + f2(SF[1].z) + ' − ' + f2(SF[1].xp) + ') = <b>' + f2(SF[1].x) +
        '</b>. The new band, ±' + f2(sd(SF[1].P)) + ', is <b>narrower than either sensor</b> alone.', run: function (a) {
        sfAt(a, 1, 4);
        a.send('ph3-sf-b1', 'ph3-sf-b2', 'K = ' + f2(SF[1].K));
        a.flash('ph3-sf-f2 ph3-sf-v2', 'changed');
      }, wait: 3400 },
      { line: [14, 15, 16, 17, 18], say: 'Tick 2, same loop: predict ' + f2(SF[2].xp) + ', GPS ' + f2(SF[2].z) + ', K = ' + f2(SF[2].K) + ' → <b>' + pm(SF[2].x, SF[2].P) + '</b>.', run: function (a) {
        sfAt(a, 2, 4);
        a.flash('ph3-sf-v0 ph3-sf-v1 ph3-sf-v2', 'changed');
      }, wait: 3000 },
      { line: [3, 15, 16], say: 'Ticks 3–4: a <b>tunnel</b>, no GPS. Only predict runs, so uncertainty keeps growing: ±' + f2(sd(SF[3].P)) + ', then <b>±' + f2(sd(SF[4].P)) + '</b>.', run: function (a) {
        sfAt(a, 4, 4);
        a.flash('ph3-sf-ns', 'pulse');
      }, wait: 3200 },
      { line: [8, 9, 10, 11], say: 'Tick 5: GPS is back. The robot is unsure (P = ' + f2(SF[5].Pp) + '), so <b>K = ' + f2(SF[5].K) + '</b> — GPS gets more weight than before. ' +
        f2(SF[5].xp) + ' → <b>' + pm(SF[5].x, SF[5].P) + '</b>.', run: function (a) {
        sfAt(a, 5, 4);
        a.flash('ph3-sf-gv ph3-sf-v2', 'changed');
      }, wait: 3400 },
      { line: [18, 19, 20], say: 'Over time σ is a <b>sawtooth</b>: every move adds uncertainty, every GPS fix removes some (green), and blind ticks (red) let it grow.', run: function (a) {
        sfAt(a, 5, 4);
        tone(a, 'ph3-sf-h', 'purple'); a.add('ph3-sf-h', 'glow');
      }, wait: 3200 },
      { line: [9, 10, 11], say: 'Real robots run this many times a second, in 2-D or 3-D, fusing IMU, wheels, GPS, lidar and cameras.', run: function (a) {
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
    level: 'adv', id: 'robot-learning', title: 'Robot Learning', pillar: 'Learning', file: 'robot_learning.py',
    tag: 'Teach a robot by <b>copying human demos</b> (behaviour cloning) or by <b>trial and reward</b> (reinforcement learning).',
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
      I('ph3-rl-ar', 20, 30, '<span class="region-l">warehouse aisle · top view</span>', { w: 480, h: 252, cls: 'region hidden' }) +
      I('ph3-rl-s0', 40, 92, 'shelf', { w: 440, h: 18, cls: 'ph3-shelf hidden' }) +
      I('ph3-rl-s1', 40, 230, 'shelf', { w: 440, h: 18, cls: 'ph3-shelf hidden' }) +
      I('ph3-rl-ch', 468, 150, '', { w: 22, h: 40, cls: 'ph3-charger green hidden' }) +
      I('ph3-rl-dk', 46, 200, 'dock', { cls: 'label hidden' }) +
      I('ph3-rl-cl', 432, 200, 'charger', { cls: 'label hidden' }) +
      I('ph3-rl-cr', RL_X(RL_CRASH) - 12, RL_Y(RL_BC[RL_CRASH]) - 12, '✗', { w: 24, h: 24, cls: 'ph3-boom red hidden' }) +
      I('ph3-rl-cr2', RL_X(3) - 12, RL_Y(RL_TRY[3]) - 12, '✗', { w: 24, h: 24, cls: 'ph3-boom red hidden' }) +
      rlFix.map(function (id, t) { return I(id, RL_X(t) - 6, RL_Y(RL_BC[t]) - 6, '', { w: 12, h: 12, cls: 'ph3-fix amber hidden' }); }).join('') +
      I('ph3-rl-r', RL_X(0) - 11, RL_Y(0) - 11, '', { w: 22, h: 22, cls: 'ph3-robot blue slow hidden' }) +
      I('ph3-rl-dl', 20, 288, 'distance from the demo path (m) at each step · shelf at <b>0.60</b>', { cls: 'label hidden' }) +
      rlCells.map(function (id, k) { return I(id, RL_X(k + 1) - 22, 308, '–', { w: 44, h: 28, cls: 'ph3-cell gray hidden' }); }).join('') +
      I('ph3-rl-cmp', 20, 290, '<div><b>Imitation</b> learns fast from a few demos, but needs a human and can only be as good as the teacher.</div>' +
        '<div><b>RL</b> needs no demos, but needs thousands of safe trials (a simulator) and a well-designed reward.</div>',
        { w: 480, cls: 'ph3-note purple hidden' }) +
      I('ph3-rl-ds', 520, 46, '<div class="hd">training data</div>' +
        '<div class="field"><i>human demos</i><b id="ph3-rl-n0">–</b></div>' +
        '<div class="field"><i>(state, action) pairs</i><b id="ph3-rl-n1">–</b></div>' +
        '<div class="field"><i>policy</i><b id="ph3-rl-n2">–</b></div>', { w: 260, cls: 'card blue hidden' }) +
      I('ph3-rl-res', 520, 208, '<span id="ph3-rl-rt">–</span>', { cls: 'chip gray hidden' }) +
      I('ph3-rl-rc', 520, 46, '<div class="hd">RL · return per episode</div>' +
        '<div class="ph3-sub">+10 goal · −5 bump · −0.1 per step</div>' +
        '<div class="ph3-rch"><span class="ph3-zero" style="top:' + RL_ZERO + 'px"></span>' + RL_EP.map(function (e, k) {
          var h = Math.round(Math.abs(e.r) * RL_BS), pos = e.r >= 0;
          var bar = pos ? 'bottom:' + (170 - RL_ZERO) + 'px;height:' + h + 'px' : 'top:' + RL_ZERO + 'px;height:' + h + 'px';
          var val = pos ? 'bottom:' + (170 - RL_ZERO + h + 3) + 'px' : 'top:' + (RL_ZERO + h + 3) + 'px';
          return '<div class="ph3-rcol ' + (pos ? 'green' : 'red') + ' hidden" id="ph3-rl-e' + k + '"><i style="' + bar + '"></i>' +
            '<b style="' + val + '">' + num(e.r, 1) + '</b><small>' + e.n + '</small></div>';
        }).join('') + '</div>', { w: 260, cls: 'card purple hidden' }) +
      moral('ph3-rl-moral', 398, 'Demos give a fast start; corrections and rewards make it robust'),
    steps: [
      { line: 0, say: 'Task: drive from the <b>dock</b> to the <b>charger</b> down a narrow aisle without touching the shelves.', run: function (a) {
        a.show('ph3-rl-ar ph3-rl-s0 ph3-rl-s1 ph3-rl-ch ph3-rl-dk ph3-rl-cl');
        rlRobot(a, 0, 0);
      }, wait: 2600 },
      { line: [1, 2, 3], say: '<b>Imitation learning</b>: a human drives the robot ' + RL_DEMOS.length + ' times. Every step is saved as a (state, action) pair.', run: function (a) {
        a.draw(ids('ph3-rl-p', 3));
        rlData(a, String(RL_DEMOS.length), String(RL_PAIRS), '–');
      }, wait: 2800 },
      { line: 4, say: '<b>Behaviour cloning</b> is plain supervised learning: fit a policy that maps each state to the expert’s action. ' + RL_PAIRS + ' pairs.', run: function (a) {
        a.draw(ids('ph3-rl-p', 3));
        rlData(a, String(RL_DEMOS.length), String(RL_PAIRS), 'fit(X, Y)');
        a.flash('ph3-rl-ds', 'pulse');
      }, wait: 2800 },
      { line: [6, 7, 8], say: 'Run the clone. Each step it is a little off: ' + num(RL_BC[1]) + ' m, then ' + num(RL_BC[2]) + ', then ' + num(RL_BC[3]) + ' — and it never saw a demo this far off.', run: function (a) {
        a.add(ids('ph3-rl-p', 3), 'ph3-faded');
        a.draw('ph3-rl-bc0'); rlRobot(a, 3, RL_BC[3]);
        rlRow(a, RL_BC, 3, 'amber');
      }, wait: 3000 },
      { line: [8, 9], say: '<b>Compounding errors</b>: unseen states → worse actions → even stranger states. At t' + RL_CRASH + ' it is <b>' + num(RL_BC[RL_CRASH]) + ' m</b> off and hits the shelf.', run: function (a) {
        a.add(ids('ph3-rl-p', 3), 'ph3-faded');
        a.draw('ph3-rl-bc0 ph3-rl-bc1'); rlRobot(a, RL_CRASH, RL_BC[RL_CRASH]);
        a.later(600, function () { a.show('ph3-rl-cr'); a.show('ph3-rl-res'); tone(a, 'ph3-rl-res', 'red'); a.text('ph3-rl-rt', '✗ hit the shelf at t' + RL_CRASH); });
        rlRow(a, RL_BC, RL_CRASH, 'amber', RL_CRASH);
      }, wait: 3200 },
      { line: [11, 12, 13], say: 'Fix with <b>more, corrective data</b> (DAgger): the expert labels the ' + RL_ADD + ' states the robot <b>actually</b> reached — “steer back here”. ' +
        RL_PAIRS + ' → <b>' + (RL_PAIRS + RL_ADD) + '</b> pairs.', run: function (a) {
        a.hide('ph3-rl-res');
        a.add('ph3-rl-bc0 ph3-rl-bc1', 'ph3-faded');
        a.show(rlFix); a.draw(rlArrows);
        rlData(a, String(RL_DEMOS.length), String(RL_PAIRS + RL_ADD), 'fit(X, Y)');
        a.flash('ph3-rl-n1', 'changed');
      }, wait: 3200 },
      { line: [14, 15], say: 'Retrain and run again. Now it has learned to <b>recover</b>: it never drifts more than <b>' + num(RL_DMAX) + ' m</b> and reaches the charger.', run: function (a) {
        a.hide(rlFix.concat(['ph3-rl-cr'])); a.rm(rlArrows.concat(['ph3-rl-bc0', 'ph3-rl-bc1']), 'drawn');
        a.draw('ph3-rl-dag'); rlRobot(a, 8, RL_DAG[8]);
        rlData(a, String(RL_DEMOS.length), String(RL_PAIRS + RL_ADD), 'retrained');
        rlRow(a, RL_DAG, 8, 'green');
        a.later(800, function () { a.show('ph3-rl-res'); tone(a, 'ph3-rl-res', 'green'); a.text('ph3-rl-rt', '✓ reached the charger'); });
      }, wait: 3200 },
      { line: [17, 18, 19, 20, 21], say: '<b>Reinforcement learning</b> needs no demos. The robot tries in a simulator and gets a <b>reward</b>. Early tries crash: ' +
        num(RL_EP[0].r, 1) + ', ' + num(RL_EP[1].r, 1) + '.', run: function (a) {
        a.hide(['ph3-rl-ds', 'ph3-rl-res', 'ph3-rl-dl'].concat(rlCells));
        a.rm(ids('ph3-rl-p', 3).concat(['ph3-rl-dag']), 'drawn');
        a.show('ph3-rl-rc'); a.show(rlBars.slice(0, 2)); a.hide(rlBars.slice(2));
        a.draw('ph3-rl-t0'); rlRobot(a, 3, RL_TRY[3]);
        a.later(700, function () { a.show('ph3-rl-cr2'); });
      }, wait: 3200 },
      { line: [20, 21, 22], say: 'After hundreds of episodes the return climbs to <b>' + num(RL_EP[5].r, 1) + '</b>: straight to the charger in ' + RL_EP[5].steps +
        ' steps, learned from reward alone.', run: function (a) {
        a.hide('ph3-rl-cr2'); a.add('ph3-rl-t0', 'ph3-faded');
        a.show('ph3-rl-rc'); a.show(rlBars);
        a.draw('ph3-rl-t1'); rlRobot(a, 8, 0);
        a.later(600, function () { a.show('ph3-rl-cmp'); });
      }, wait: 3400 },
      { line: [14, 22], say: 'Real robots often combine both: start from demos, then fine-tune with RL in simulation.', run: function (a) {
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
    a.text('ph3-va-d0', 'a' + n + ' · ' + sgn(d[0]) + ', ' + sgn(d[1]) + ', ' + sgn(d[2]) + ' · ' + (d[3] ? 'open' : 'close'));
    a.text('ph3-va-d1', '(' + p.join(', ') + ')');
  };
  var vaTask = function (a, k) {
    a.text('ph3-va-tt', k ? '“put the green apple in the bin”' : '“put the red cup in the bin”');
  };

  S.push({
    level: 'adv', id: 'vla-models', title: 'Vision-Language-Action Models', pillar: 'Foundation models', file: 'vla_loop.py',
    tag: 'One model reads a <b>camera image</b> and an <b>instruction</b>, and writes <b>action tokens</b> that move the arm, step by step.',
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
      I('ph3-va-task', 20, 8, 'task: <b id="ph3-va-tt">–</b>', { cls: 'chip blue hidden' }) +
      I('ph3-va-cam', 20, 48, '<span class="region-l">camera · top view of the table</span>', { w: 330, h: 244, cls: 'region hidden' }) +
      I('ph3-va-bin', vaX(VA_BIN[0]) - 30, vaY(VA_BIN[1]) - 24, '<span>bin</span>', { w: 60, h: 48, cls: 'ph3-bin gray hidden' }) +
      I('ph3-va-blue', vaX(VA_BLUE[0]) - 15, vaY(VA_BLUE[1]) - 15, '', { w: 30, h: 30, cls: 'ph3-obj blue hidden' }) +
      I('ph3-va-apple', vaX(VA_APPLE[0]) - 14, vaY(VA_APPLE[1]) - 14, '', { w: 28, h: 28, cls: 'ph3-obj ph3-apple green hidden' }) +
      I('ph3-va-cup', vaX(VA_CUP[0]) - 15, vaY(VA_CUP[1]) - 15, '', { w: 30, h: 30, cls: 'ph3-obj red hidden' }) +
      I('ph3-va-g', vaX(VA_POS[0][0]) - 14, vaY(VA_POS[0][1]) - 14, '', { w: 28, h: 28, cls: 'ph3-grip purple slow hidden' }) +
      I('ph3-va-cl', 34, 271, 'red cup · blue cup · bin · gripper', { cls: 'label ph3-small hidden' }) +
      I('ph3-va-m', 378, 64, '<div class="hd">VLA model</div>' +
        '<div class="ph3-mrow">image → patch tokens</div>' +
        '<div class="ph3-mrow">task → text tokens</div>' +
        '<div class="ph3-mrow">transformer<small>web + robot data</small></div>' +
        '<div class="ph3-mrow ph3-out">→ 4 action tokens</div>', { w: 182, cls: 'card purple hidden' }) +
      I('ph3-va-tk', 578, 48, '<div class="hd">action tokens</div>' +
        '<div class="ph3-trow ph3-th"><b></b><span>dx</span><span>dy</span><span>dz</span><span>grip</span></div>' +
        VA_TOK.map(function (t, k) {
          return '<div class="ph3-trow hidden" id="ph3-va-r' + k + '"><b>a' + (k + 1) + '</b>' +
            t.map(function (v) { return '<span>' + v + '</span>'; }).join('') + '</div>';
        }).join(''), { w: 202, cls: 'card blue hidden' }) +
      I('ph3-va-f', 20, 304, '<div class="hd">number → token (256 bins over ±10 cm)</div>' +
        '<div class="ph3-eq">token = round((d + 10) / 20 × 255)</div>' +
        '<div class="ph3-eq">dx = −8 cm → round(2 / 20 × 255) = <b>' + vaTok(-8) + '</b></div>', { w: 370, cls: 'card amber hidden' }) +
      I('ph3-va-d', 410, 304, '<div class="hd">decoded action</div>' +
        '<div class="field"><i>action (cm)</i><b id="ph3-va-d0">–</b></div>' +
        '<div class="field"><i>gripper x, y, z (cm)</i><b id="ph3-va-d1">–</b></div>', { w: 370, cls: 'card green hidden' }) +
      I('ph3-va-gen', 20, 304, '<div class="hd">why it generalises</div>' +
        '<div class="ph3-line">Robot demos showed cups, blocks and towels — <b>never an apple</b>.</div>' +
        '<div class="ph3-line">The vision-language backbone learned “green” and “apple” from web images and text,</div>' +
        '<div class="ph3-line">so the same reach → grasp → carry skill is reused on the new object.</div>', { w: 760, cls: 'card green hidden' }) +
      I('ph3-va-sf', 20, 304, '<div class="hd">safety layer · checks every action</div>' +
        '<div class="field ph3-bad"><i>model says dz = ' + sgn(VA_BAD.dz) + ' cm at z = ' + VA_BAD.z + ' cm</i><b>z = ' + sgn(VA_BAD.z + VA_BAD.dz) + ' · into the table ✗</b></div>' +
        '<div class="field ph3-ok"><i>safe(): clamp to the table</i><b>dz = ' + sgn(VA_BAD.safe) + ' → z = 0 ✓</b></div>' +
        '<div class="ph3-line">Also: speed and force limits, a workspace fence, and an emergency stop a person can press.</div>', { w: 760, cls: 'card red hidden' }) +
      moral('ph3-va-moral', 398, 'The model chooses the move; hard limits decide what is allowed'),
    steps: [
      { line: [12, 13], say: 'A robot arm sees its table through a camera and gets an instruction in plain words: <b>“put the red cup in the bin”</b>.', run: function (a) {
        a.show('ph3-va-task ph3-va-cam ph3-va-bin ph3-va-blue ph3-va-cup ph3-va-cl');
        vaTask(a, 0); vaAt(a, 0);
      }, wait: 2800 },
      { line: [11, 15, 16], say: 'A <b>vision-language-action (VLA)</b> model reads both. Its backbone was pre-trained on web images and text, then fine-tuned on robot demos.', run: function (a) {
        a.show('ph3-va-m'); a.draw('ph3-va-w0 ph3-va-w1');
        a.send('ph3-va-cam', 'ph3-va-m', 'image'); a.send('ph3-va-task', 'ph3-va-m', 'text');
      }, wait: 3000 },
      { line: [0, 1, 2], say: 'It writes <b>actions as tokens</b>, like words. Each number (dx, dy, dz, grip) is cut into 256 bins: dx = −8 cm becomes token <b>' + VA_TOK[0][0] + '</b>.', run: function (a) {
        a.show('ph3-va-m ph3-va-tk ph3-va-f'); a.draw('ph3-va-w0 ph3-va-w1 ph3-va-w2');
        vaAt(a, 0);
      }, wait: 3200 },
      { line: [14, 15, 16, 17, 19, 20], say: '<b>Reach</b>: a1–a3 move the gripper over the red cup and down to z = ' + VA_POS[3][2] + ' cm. After every action it takes a <b>new photo</b> and decides again.', run: function (a) {
        a.show('ph3-va-d'); vaAt(a, 3);
        a.send('ph3-va-m', 'ph3-va-r2', 'a1–a3');
      }, wait: 3200 },
      { line: [18, 21], say: '<b>Grasp</b>: a4 keeps still and sets the grip token to <b>0</b> — close. The cup is held.', run: function (a) {
        a.show('ph3-va-d'); vaAt(a, 4);
      }, wait: 2800 },
      { line: [14, 15, 16, 17, 19, 20], say: '<b>Carry</b>: a5–a7 lift and move toward the bin (dx = +10 is the top bin, token 255).', run: function (a) {
        a.show('ph3-va-d'); vaAt(a, 7);
      }, wait: 3000 },
      { line: [18, 21], say: '<b>Release</b>: a8 opens the gripper over the bin. ' + VA_ACT.length + ' actions × 4 = <b>' + VA_N + ' tokens</b>, and the task is done.', run: function (a) {
        a.show('ph3-va-d ph3-va-f'); a.hide('ph3-va-gen');
        vaAt(a, 8); vaTask(a, 0); a.hide('ph3-va-apple'); a.rm('ph3-va-ap', 'drawn');
      }, wait: 3000 },
      { line: [12, 16], say: 'New words, new object: <b>“put the green apple in the bin”</b>. No robot demo had an apple, yet the model finds it — knowledge from web data <b>generalises</b>.', run: function (a) {
        vaAt(a, 8); vaTask(a, 1);
        a.hide('ph3-va-f ph3-va-d ph3-va-sf');
        a.show('ph3-va-apple ph3-va-gen'); a.add('ph3-va-apple', 'glow'); a.draw('ph3-va-ap');
      }, wait: 3400 },
      { line: [6, 7, 8, 9, 19], say: 'But a learned model can still be wrong. A hard-coded <b>safety layer</b> checks every action: dz = ' + sgn(VA_BAD.dz) + ' at z = ' + VA_BAD.z +
        ' would hit the table, so it is clamped to <b>' + sgn(VA_BAD.safe) + '</b>.', run: function (a) {
        a.hide('ph3-va-gen ph3-va-f ph3-va-d'); a.rm('ph3-va-apple', 'glow'); a.rm('ph3-va-ap', 'drawn');
        a.show('ph3-va-sf');
      }, wait: 3600 },
      { line: [19, 21], say: 'VLA models bring language and common sense to robots — inside limits that never depend on the model.', run: function (a) {
        a.hide('ph3-va-sf'); a.show('ph3-va-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sensor-fusion': {
      facts: [
        ['Predict', '<code>x̂⁻ = x̂ + u</code>, <code>P⁻ = P + Q</code>: moving adds the motion model’s noise Q'],
        ['Kalman gain', '<code>K = P⁻ / (P⁻ + R)</code>: near 1 when the prediction is unsure, near 0 when the sensor is noisy'],
        ['Update', '<code>x̂ = x̂⁻ + K(z − x̂⁻)</code>, <code>P = (1 − K)P⁻</code>, always smaller than both P⁻ and R'],
        ['Beyond 1-D', 'The same steps use matrices for position + velocity in 2-D/3-D; the extended (EKF) and unscented (UKF) versions handle curved motion']
      ],
      pitfalls: [
        'Setting R too small: the filter trusts every jumpy GPS reading and the estimate shakes.',
        'Setting Q too small: the filter becomes over-confident and ignores real measurements (it “locks” onto a wrong value).',
        'Fusing a sensor whose errors are not random (a GPS multipath jump, a wheel stuck spinning) without first rejecting outliers.'
      ],
      uses: [
        'Phone and car navigation: GPS + accelerometer + gyroscope + wheel speed.',
        'Drones: IMU at hundreds of Hz, corrected by GPS, barometer and cameras.',
        'Self-driving cars and warehouse robots tracking their own pose and other moving objects.'
      ],
      interview: [
        { q: 'What does the Kalman gain mean intuitively?', a: 'It is the share of the surprise (z − prediction) that the filter believes. If the prediction is very uncertain compared with the sensor, K is close to 1 and the estimate jumps to the reading; if the sensor is much noisier, K is close to 0.' },
        { q: 'Why does fusing two noisy estimates give a more certain one?', a: 'For independent errors, the fused variance is P⁻R / (P⁻ + R), which is smaller than both P⁻ and R. Each source cancels part of the other’s error.' },
        { q: 'What happens when a sensor drops out?', a: 'The filter keeps running only the predict step. The estimate follows the motion model and its variance grows each tick, so when the sensor returns it gets a large gain and corrects quickly.' }
      ]
    },

    'robot-learning': {
      facts: [
        ['Behaviour cloning', 'Supervised learning on (state, action) pairs from expert demonstrations'],
        ['Compounding error', 'Small mistakes lead to states the demos never covered; total error can grow roughly with the square of the task length'],
        ['DAgger', 'Run the learned policy, ask the expert what to do in the states it reached, add those labels, retrain; repeat'],
        ['Reinforcement learning', 'Learn by trial and error to maximise the total reward; usually millions of steps, so done in simulation first']
      ],
      pitfalls: [
        'Collecting only perfect demos: the robot never sees how to recover from a mistake.',
        'Reward hacking in RL: the robot finds a loophole that scores well but does not do the task (for example spinning in place to avoid a bump penalty).',
        'The sim-to-real gap: a policy trained only in a perfect simulator fails on real friction, lighting and sensor noise. Randomise the simulation to help.'
      ],
      uses: [
        'Teaching robot arms new kitchen or factory tasks from a few dozen teleoperated demos.',
        'Legged robots learning to walk on rough ground with RL in simulation.',
        'Self-driving stacks pre-training driving policies on human driving logs.'
      ],
      interview: [
        { q: 'Why does behaviour cloning suffer from compounding errors?', a: 'Training assumes the test states look like the demo states. Once the robot makes a small error it is in a slightly new state, where its prediction is worse, so the next error is larger and it drifts further from the data.' },
        { q: 'How does DAgger fix it?', a: 'It collects data from the states the learned policy actually visits and asks the expert for the right action there. The training data then covers the mistakes the robot really makes, so it learns how to recover.' },
        { q: 'When would you choose RL over imitation?', a: 'When demonstrations are hard to get or the best behaviour is unknown, and you have a fast, safe simulator and a reward you can define well. Often you start with imitation and fine-tune with RL.' }
      ]
    },

    'vla-models': {
      facts: [
        ['Inputs', 'One or more camera images, an instruction in natural language, sometimes the robot’s joint state'],
        ['Action tokens', 'Each action number is split into bins (here 256 over ±10 cm, about 0.08 cm per bin) so a language model can “write” it'],
        ['Training', 'A vision-language model pre-trained on web data, fine-tuned on many robot demonstrations from different robots and tasks'],
        ['Control loop', 'Closed loop: observe → predict a few actions → move → observe again, often several times per second']
      ],
      pitfalls: [
        'Treating the model’s output as safe: always check limits on speed, force and workspace outside the model.',
        'Expecting perfect generalisation: new objects often work, but new grippers, cameras or physics (soft, heavy, slippery items) may not.',
        'Ignoring latency: a large model that takes too long per step makes the arm jerky or late; small action chunks or a faster model help.'
      ],
      uses: [
        'General-purpose arms that pick, place, fold and sort from spoken or typed instructions.',
        'Home and warehouse robots that handle objects they were never shown.',
        'Research on one model that controls many robot bodies.'
      ],
      interview: [
        { q: 'Why turn actions into tokens?', a: 'It lets the same transformer that reads image and text tokens also write actions, using the same next-token training. Binning makes continuous moves into a small vocabulary.' },
        { q: 'Where does a VLA model’s generalisation come from?', a: 'Mostly from the vision-language backbone pre-trained on web-scale images and text. It already knows objects, colours and words, so robot data only needs to teach how to act.' },
        { q: 'How do you make a VLA-controlled robot safe?', a: 'Put hard, non-learned checks between the model and the motors: speed, force and joint limits, workspace fences, collision checks, and an emergency stop. Log and test failure cases in simulation before deployment.' }
      ]
    }
  });
})();
