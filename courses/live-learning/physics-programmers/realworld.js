/* Physics for Programmers track: Real world lessons (level 'pro'): fixed timestep, sensor drift, resonance.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * The numbers on stage are computed below with the same loop as the code panel; a check throws if they drift.
 * Every step paints its full end state (P.paint shows exactly the listed items), so jumping lands on the
 * same picture as playback. Uses window.TPHYS from core.js. Every class and id starts with tphysicspro-.
 * All people, companies and figures are fictional examples. Building engineering here is education only. */
(function () {
  'use strict';
  var I = LL.item, P = window.TPHYS, f = P.f, S = [];

  /* ======================= 1. Fixed timestep in a shipping game ======================= */
  var FT = 'tphysicspro-ft-';
  var FT_V = 5, FT_G = 9.8, FT_LEDGE = 1.25, FT_DT = 1 / 120;
  var ftJump = function (dt) {
    var v = FT_V, y = 0, top = 0, t = 0, pts = [[0, 0]];
    while (v > 0) { v -= FT_G * dt; y += v * dt; t += dt; top = Math.max(top, y); pts.push([t, y]); }
    while (y > 0) { v -= FT_G * dt; y += v * dt; t += dt; pts.push([t, Math.max(0, y)]); }
    return { top: top, pts: pts };
  };
  var FT_J = { 30: ftJump(1 / 30), 60: ftJump(1 / 60), 120: ftJump(FT_DT), 144: ftJump(1 / 144) };
  var FT_EX = FT_V * FT_V / (2 * FT_G);
  /* accumulator demo: real frame times (s) -> physics steps run and leftover alpha */
  var FT_FR = [1 / 60, 1 / 60, 1 / 144, 1 / 144, 1 / 144, 1 / 30, 0.25];
  var FT_ACC = (function () {
    var acc = 0;
    return FT_FR.map(function (fr) { acc += Math.min(fr, 0.1); var n = 0; while (acc >= FT_DT) { acc -= FT_DT; n++; } return [n, acc / FT_DT]; });
  })();
  P.check(f(FT_J[30].top, 3) === '1.193' && f(FT_J[60].top, 3) === '1.234' && f(FT_J[144].top, 3) === '1.258' && f(FT_J[120].top, 3) === '1.255' &&
    f(FT_EX, 3) === '1.276' && FT_J[60].top < FT_LEDGE && FT_J[144].top > FT_LEDGE && FT_J[120].top > FT_LEDGE &&
    FT_ACC.map(function (r) { return r[0]; }).join() === '2,2,0,1,1,4,12' && Math.round(0.25 / FT_DT) === 30, 'fixed-timestep');
  var FT_M = P.map(60, 56, 330, 180, 0, 0.6, 0, 1.4);
  var ftCurve = function (hz) { return FT_J[hz].pts.filter(function (p) { return p[0] <= 0.6; }); };
  var FT_PX = 4.6;   /* timeline: px per ms, first six frames */
  var FT_BOX = (function () { var x = 60; return FT_FR.slice(0, 6).map(function (fr) { var w = fr * 1000 * FT_PX; var b = [x, w]; x += w + 4; return b; }); })();
  var ftCard = function (a, n) {
    var rows = [['30', 'c30'], ['60', 'c60'], ['144', 'c144'], ['120', 'cfx']];
    rows.forEach(function (r, k) { a.text(FT + r[1], k < n ? f(FT_J[r[0]].top, 3) + ' m' : '–'); P.tone(a, FT + r[1], k < n ? (FT_J[r[0]].top > FT_LEDGE ? 'green' : 'red') : ''); });
  };
  /* ids of the first `upto` frame boxes and their physics-step dots; hitch adds the clamped 250 ms frame */
  var ftFrames = function (upto, hitch) {
    var on = [];
    FT_BOX.forEach(function (b, k) {
      if (k >= upto) return;
      on.push('fb' + k);
      for (var j = 0; j < FT_ACC[k][0]; j++) on.push('sd' + k + '-' + j);
    });
    if (hitch) { on.push('hb'); for (var j = 0; j < FT_ACC[6][0]; j++) on.push('hd' + j); }
    return on.join(' ');
  };
  var ftDots = function () {
    var s = '';
    FT_BOX.forEach(function (b, k) {
      var n = FT_ACC[k][0];
      for (var j = 0; j < n; j++) s += P.dot(FT + 'sd' + k + '-' + j, b[0] + b[1] / 2 + (j - (n - 1) / 2) * 14, 338, 4.5, 'green');
    });
    for (var j = 0; j < FT_ACC[6][0]; j++) s += P.dot(FT + 'hd' + j, 290 + j * 15, 366, 4.5, 'green');
    return s;
  };

  S.push({
    level: 'pro', id: 'fixed-timestep', title: 'Fixed Timestep in a Shipping Game', pillar: 'Game physics', file: 'loop.py',
    tag: 'Physics that uses each frame’s own dt plays <b>differently on every screen</b>. A fixed step with an accumulator makes it the same everywhere.',
    code: [
      '# bug: physics uses the frame dt',
      'def jump_peak(dt, v=5.0, g=9.8):',
      '    y = top = 0.0',
      '    while v > 0:',
      '        v -= g * dt',
      '        y += v * dt',
      '        top = max(top, y)',
      '    return top',
      'for hz in (30, 60, 144):',
      '    print(round(jump_peak(1/hz), 3))',
      '# 1.193 | 1.234 | 1.258  (ledge 1.25)',
      '# fix: fixed step + accumulator',
      'DT, acc = 1 / 120, 0.0',
      'def frame(real_dt):',
      '    global acc',
      '    acc += min(real_dt, 0.1)  # clamp',
      '    while acc >= DT:',
      '        physics_step(DT)',
      '        acc -= DT',
      '    draw(alpha=acc / DT)    # blend'
    ].join('\n'),
    html: LL.svg(
      P.axes(FT + 'ax', FT_M, { xt: [0, 0.2, 0.4, 0.6], xd: 1, yt: [0, 0.5, 1], yd: 1, xl: 't (s)', yl: 'height (m)' }) +
      P.seg(FT + 'led', FT_M.x(0), FT_M.y(FT_LEDGE), FT_M.x(0.6), FT_M.y(FT_LEDGE), 'red dashed') +
      P.path(FT + 'ex', P.range(61).map(function (k) { var t = k * 0.01; return [t, Math.max(0, FT_V * t - 4.9 * t * t)]; }).filter(function (p) { return p[0] <= 1.03; }), FT_M, 'gray thin dash') +
      P.path(FT + 'k30', ftCurve(30), FT_M, 'amber thin') +
      P.path(FT + 'k60', ftCurve(60), FT_M, 'red thin') +
      P.path(FT + 'k144', ftCurve(144), FT_M, 'blue thin') +
      P.path(FT + 'k120', ftCurve(120), FT_M, 'green') + ftDots()
    ) +
    P.label(FT + 'ledl', FT_M.x(0.6) - 96, FT_M.y(FT_LEDGE) - 22, '<b>Ledge</b> 1.25 m', 'tphysicspro-tag red') +
    FT_BOX.map(function (b, k) {
      return I(FT + 'fb' + k, b[0], 300, f(FT_FR[k] * 1000, 1), { w: b[1], h: 28, cls: 'tphysicspro-frame blue hidden' });
    }).join('') +
    I(FT + 'hb', 60, 354, '250 ms → clamp 100 ms', { w: 210, h: 24, cls: 'tphysicspro-frame red hidden' }) +
    P.label(FT + 'tl', 60, 274, 'Real frames (ms) · green dots = physics steps of 8.3 ms') +
    P.card(FT + 'cd', 545, 44, 235, 'Jump peak (exact 1.276 m)', [['30 Hz', FT + 'c30'], ['60 Hz', FT + 'c60'], ['144 Hz', FT + 'c144'], ['Fixed 1/120 s', FT + 'cfx']], 'blue') +
    P.note(FT + 'n', 545, 250, 235) +
    P.moral(FT + 'moral', 'Fix the physics step; let only the drawing follow the screen'),
    steps: [
      { line: [0], say: 'Client case: the fictional Tokyo studio Hoshizora Games gets a bug report. On 60 Hz monitors players <b>cannot reach a 1.25 m ledge</b>; on the QA team’s 144 Hz monitors they can.', run: function (a) {
        P.paint(a, FT, 'ax led ledl cd n');
        ftCard(a, 0);
        P.say(a, FT + 'n', 'red', 'Ticket #4127: “Level 3 is impossible on my laptop.” QA: “Cannot reproduce.”');
      }, wait: 4000 },
      { line: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], say: 'The game steps physics with each frame’s own dt. The jump peak depends on dt: <b>1.258 m</b> at 144 Hz, but <b>1.234 m</b> at 60 Hz and 1.193 m at 30 Hz.', run: function (a) {
        P.paint(a, FT, 'ax led ledl cd n k30 k60 k144');
        ftCard(a, 3);
        P.say(a, FT + 'n', 'red', 'Same code, same input, three different jumps. Only the 144 Hz jump clears the ledge.');
      }, wait: 4000 },
      { line: [10], say: 'The exact peak is v² / (2g) = <b>1.276 m</b>. Each frame rate misses it by about v · dt / 2, so a bigger dt means a lower jump. The level was tuned on fast screens.', run: function (a) {
        P.paint(a, FT, 'ax led ledl cd n k30 k60 k144 ex');
        ftCard(a, 3);
        P.say(a, FT + 'n', 'amber', '60 Hz: 5 × (1/60) / 2 ≈ <b>0.042 m</b> low<br>144 Hz: ≈ 0.017 m low');
      }, wait: 4000 },
      { line: [11, 12], say: 'The fix: run physics at a <b>fixed</b> step, here 1/120 s, no matter how fast the screen draws. The jump now peaks at <b>1.255 m</b> on every machine, and designers tune the level to that.', run: function (a) {
        P.paint(a, FT, 'ax led ledl cd n k120 ex');
        ftCard(a, 4);
        P.say(a, FT + 'n', 'green', 'One physics rate for everyone. The screen rate only changes how often we <b>draw</b>.');
      }, wait: 4000 },
      { line: [13, 15, 16, 17, 18], say: 'An <b>accumulator</b> collects real time. Each time it holds 8.3 ms, physics takes one step. A 16.7 ms frame runs 2 steps; a 6.9 ms frame runs 0 or 1; a 33.3 ms frame runs 4.', run: function (a) {
        P.paint(a, FT, 'ax led ledl cd n k120 ex tl');
        ftCard(a, 4);
        P.paint(a, FT, 'ax led ledl cd n k120 ex tl ' + ftFrames(1));
        P.range(5).forEach(function (k) { a.later(400 * (k + 1), function () { a.show(ftFrames(k + 2).split(' ').map(function (id) { return FT + id; })); }); });
        P.say(a, FT + 'n', 'blue', 'Steps per frame: 2, 2, 0, 1, 1, 4.<br>Over time: always 120 steps per second.');
      }, wait: 4200 },
      { line: [15], say: 'A 250 ms hitch (say, loading a texture) would need 30 steps at once. If those steps are slow, the next frame is even later: the <b>spiral of death</b>. Clamping the frame time to 0.1 s caps it at 12 steps.', run: function (a) {
        P.paint(a, FT, 'ax led ledl cd n k120 ex tl ' + ftFrames(6, true));
        ftCard(a, 4);
        P.say(a, FT + 'n', 'red', 'Without the clamp: 30 steps.<br>With it: <b>12 steps</b>; the game briefly runs in slow motion instead of freezing.');
      }, wait: 4200 },
      { line: [19], say: 'Leftover time stays in the accumulator. When drawing, blend the last two physics states with <b>alpha = acc / DT</b>, so motion looks smooth even on a 144 Hz screen.', run: function (a) {
        P.paint(a, FT, 'ax led ledl cd n k120 ex tl ' + ftFrames(6, true));
        ftCard(a, 4);
        P.say(a, FT + 'n', 'purple', 'After the 6.9 ms frames, alpha = 0.83, 0.67, 0.50: draw that far between the old and new state.');
      }, wait: 4000 },
      { line: [1, 7], say: 'Bonus: with a fixed step, the same inputs give the same results on the same build. Hoshizora adds a test that the jump peak stays <b>1.255 m ± 1 mm</b>, and replays stay in sync.', run: function (a) {
        P.paint(a, FT, 'ax led ledl cd n k120 ex tl ' + ftFrames(6, true));
        ftCard(a, 4);
        P.say(a, FT + 'n', 'green', 'assert abs(jump_peak(1/120) − 1.255) &lt; 0.001<br>Physics bugs become test failures, not player reviews.');
      }, wait: 4000 },
      { line: [12, 16], say: 'Fix the physics step; let only the drawing follow the screen.', run: function (a) {
        P.paint(a, FT, 'ax led ledl cd n k120 ex tl moral ' + ftFrames(6, true));
        ftCard(a, 4);
        P.say(a, FT + 'n', 'green', 'assert abs(jump_peak(1/120) − 1.255) &lt; 0.001<br>Physics bugs become test failures, not player reviews.');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Sensor drift in a warehouse robot ======================= */
  var ID = 'tphysicspro-id-';
  var ID_B = 0.02, ID_B2 = 0.002, ID_SEG = 10, ID_T = 60;
  var ID_X = (function () { var v = 0, x = 0, dt = 0.01; for (var i = 0; i < Math.round(ID_T / dt); i++) { v += ID_B * dt; x += v * dt; } return [v, x]; })();
  var idRaw = function (b, t) { return 0.5 * b * t * t; };
  var idZupt = function (b, t) { var n = Math.floor(t / ID_SEG + 1e-9); return n * idRaw(b, ID_SEG) + idRaw(b, t - n * ID_SEG); };
  var idMark = function (b, t) { var n = Math.floor(t / ID_SEG + 1e-9); return idRaw(b, t - n * ID_SEG); };
  P.check(f(ID_X[0], 2) === '1.20' && f(ID_X[1], 1) === '36.0' && idRaw(ID_B, 10) === 1 && f(idRaw(ID_B, 60), 1) === '36.0' && f(idZupt(ID_B, 60), 1) === '6.0' &&
    f(idRaw(ID_B2, 60), 1) === '3.6' && f(idZupt(ID_B2, 60), 1) === '0.6' && f(idRaw(ID_B2, 10), 2) === '0.10', 'imu-drift');
  var ID_M = P.map(60, 56, 430, 200, 0, 60, 0, 40);
  var ID_MA = P.map(60, 300, 430, 56, 0, 60, -0.12, 0.16);
  var idCurve = function (fn, b) { return P.range(241).map(function (k) { var t = k * 0.25; return [t, Math.min(40, fn(b, t))]; }); };
  /* fixed pseudo-random sensor noise (a small LCG), so every run draws the same trace */
  var ID_NOISE = (function () { var s = 12345, out = []; for (var k = 0; k <= 240; k++) { s = (s * 1103515245 + 12345) % 2147483648; out.push([k * 0.25, ID_B + (s / 2147483648 - 0.5) * 0.12]); } return out; })();
  var idCard = function (a, n) {
    var vals = [['cr', f(idRaw(ID_B, 60), 1) + ' m'], ['cz', f(idZupt(ID_B, 60), 1) + ' m'], ['cc', f(idRaw(ID_B2, 60), 1) + ' m'], ['cb', f(idZupt(ID_B2, 60), 1) + ' m'], ['cm', '≤ ' + f(idRaw(ID_B2, 10), 2) + ' m']];
    vals.forEach(function (v, k) { a.text(ID + v[0], k < n ? v[1] : '–'); });
  };

  S.push({
    level: 'pro', id: 'imu-drift', title: 'Sensor Drift in a Warehouse Robot', pillar: 'Sensors', file: 'imu.py',
    tag: 'Integrating an accelerometer twice turns a tiny <b>bias</b> into metres of error. Real systems reset it with outside facts: <b>stops, calibration and markers</b>.',
    code: [
      'bias = 0.02          # m/s², at rest',
      'dt, T = 0.01, 60.0',
      'v = x = 0.0',
      'for i in range(round(T / dt)):',
      '    a = 0.0 + bias     # true a is 0',
      '    v += a * dt',
      '    x += v * dt',
      'print(round(v, 2), round(x, 1))',
      '# 1.2 m/s, 36.0 m  (0.5*b*t*t)',
      '# ZUPT: wheels stopped -> v = 0',
      '# every 10 s: 6 x 1.0 m = 6.0 m',
      'b_est = mean(still_readings)',
      'a = raw - b_est        # left: 0.002',
      '# both: 6 x 0.1 m = 0.6 m',
      '# floor marker every 10 s -> reset x'
    ].join('\n'),
    html: LL.svg(
      P.axes(ID + 'ax', ID_M, { xt: [0, 10, 20, 30, 40, 50, 60], yt: [0, 10, 20, 30, 40], xl: 't (s)', yl: 'error (m)' }) +
      P.path(ID + 'raw', idCurve(idRaw, ID_B), ID_M, 'red') +
      P.path(ID + 'zu', idCurve(idZupt, ID_B), ID_M, 'amber') +
      P.path(ID + 'cal', idCurve(idRaw, ID_B2), ID_M, 'blue') +
      P.path(ID + 'both', idCurve(idZupt, ID_B2), ID_M, 'green') +
      P.path(ID + 'mk', idCurve(idMark, ID_B2), ID_M, 'purple thin') +
      P.axes(ID + 'axa', ID_MA, { xt: [], yt: [0], yd: 1, yl: 'a read (m/s²)', zero: true, base: -0.12 }) +
      P.path(ID + 'nz', ID_NOISE, ID_MA, 'gray thin') +
      P.seg(ID + 'bl', ID_MA.x(0), ID_MA.y(ID_B), ID_MA.x(60), ID_MA.y(ID_B), 'red')
    ) +
    P.label(ID + 'bll', ID_MA.x(60) - 120, ID_MA.y(ID_B) - 28, '<b>bias</b> +0.02 m/s²', 'tphysicspro-tag red') +
    P.card(ID + 'cd', 545, 44, 235, 'Position error after 60 s', [['Raw', ID + 'cr'], ['+ stop resets', ID + 'cz'], ['Calibrated', ID + 'cc'], ['Calibrated + resets', ID + 'cb'], ['+ floor markers', ID + 'cm']], 'red') +
    P.note(ID + 'n', 545, 270, 235) +
    P.moral(ID + 'moral', 'Integration turns small bias into big error; reset it with outside facts'),
    steps: [
      { line: [0], say: 'Client case: the fictional Osaka start-up Kizuna Robotics tracks warehouse robots between floor markers using an <b>accelerometer</b>. A parked robot’s sensor reads 0.02 m/s², not 0: a small <b>bias</b>.', run: function (a) {
        P.paint(a, ID, 'axa nz bl bll cd n');
        idCard(a, 0);
        P.say(a, ID + 'n', 'gray', 'Indoors there is no GPS, so the robot must estimate where it is from its own sensors.');
      }, wait: 4000 },
      { line: [3, 4, 5, 7, 8], say: 'Integrate once and the robot “thinks” it is moving: velocity error = bias × t = <b>1.2 m/s</b> after 60 s, while it stands still.', run: function (a) {
        P.paint(a, ID, 'axa nz bl bll cd n');
        idCard(a, 0);
        P.say(a, ID + 'n', 'amber', '0.02 × 60 = <b>1.2 m/s</b> of imaginary speed.');
      }, wait: 3800 },
      { line: [6, 7, 8], say: 'Integrate again for position and the error grows with <b>t²</b>: ½ · b · t² = 1 m after 10 s and <b>36 m</b> after 60 s.', run: function (a) {
        P.paint(a, ID, 'axa nz bl bll cd n ax raw');
        idCard(a, 1);
        P.say(a, ID + 'n', 'red', '10 s: 1.0 m · 30 s: 9.0 m · 60 s: <b>36.0 m</b><br>Six times longer → 36 times worse.');
      }, wait: 3800 },
      { line: [4], say: 'The grey trace is the raw reading: <b>noise</b> on top of the bias. Noise partly averages out; the bias never does, so it dominates over long runs.', run: function (a) {
        P.paint(a, ID, 'axa nz bl bll cd n ax raw');
        idCard(a, 1);
        a.flash(ID + 'bl');
        P.say(a, ID + 'n', 'gray', 'Noise: random, ±0.06 m/s².<br>Bias: steady, +0.02 m/s². The steady part is the dangerous one.');
      }, wait: 3800 },
      { line: [9, 10], say: 'The robot stops at a station every 10 s. When the wheels say “stopped”, set v = 0: a <b>zero-velocity update</b>. Each 10 s leg now adds only 1 m, so <b>6.0 m</b> after 60 s.', run: function (a) {
        P.paint(a, ID, 'axa nz bl bll cd n ax raw zu');
        idCard(a, 2);
        P.say(a, ID + 'n', 'amber', 'Resets stop the t² growth. The error now grows step by step instead.');
      }, wait: 4000 },
      { line: [11, 12], say: 'While parked, average the readings to <b>estimate the bias</b> and subtract it. If 0.002 m/s² is left, the error is 3.6 m after 60 s; with resets as well, only <b>0.6 m</b>.', run: function (a) {
        P.paint(a, ID, 'axa nz bl bll cd n ax raw zu cal both');
        idCard(a, 4);
        P.say(a, ID + 'n', 'blue', 'Blue: calibrated only, 3.6 m.<br>Green: calibrated + resets, <b>0.6 m</b>.');
      }, wait: 4000 },
      { line: [14], say: 'Finally, a camera reads a <b>floor marker</b> every 10 s and resets x to the marker’s known position. The error now never passes <b>0.10 m</b>.', run: function (a) {
        P.paint(a, ID, 'axa nz bl bll cd n ax raw zu cal both mk');
        idCard(a, 5);
        P.say(a, ID + 'n', 'purple', 'Purple saw-tooth near zero: drift between markers only.<br>Requirement met: ±0.1 m to dock.');
      }, wait: 4000 },
      { line: [6], say: 'The rule: never trust double integration alone. <b>Fuse</b> it with an absolute reference: markers, wheel odometry, UWB beacons indoors, or GNSS outdoors.', run: function (a) {
        P.paint(a, ID, 'axa nz bl bll cd n ax raw both mk');
        idCard(a, 5);
        P.say(a, ID + 'n', 'green', 'Fast sensor (IMU) for the short term, slow absolute fixes for the long term: the idea behind most sensor fusion.');
      }, wait: 4000 },
      { line: [5, 6], say: 'Integration turns small bias into big error; reset it with outside facts.', run: function (a) {
        P.paint(a, ID, 'axa nz bl bll cd n ax raw both mk moral');
        idCard(a, 5);
        P.say(a, ID + 'n', 'green', 'Fast sensor (IMU) for the short term, slow absolute fixes for the long term: the idea behind most sensor fusion.');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Resonance: buildings and earthquakes ======================= */
  var RS = 'tphysicspro-rs-';
  var RS_FLOORS = 20, RS_TN = 0.1 * RS_FLOORS;
  var rsGain = function (tg, z) { var r = RS_TN / tg, d = Math.pow(1 - r * r, 2) + Math.pow(2 * z * r, 2); return 1 / Math.sqrt(d); };
  /* the building plus a tuned mass damper (2% mass, Den Hartog tuning), steady sway per unit static sway */
  var RS_MU = 0.02;
  var rsTmd = function (tg) {
    var w = RS_TN / tg, z = 0.05, fq = 1 / (1 + RS_MU), zd = Math.sqrt(3 * RS_MU / (8 * Math.pow(1 + RS_MU, 3)));
    var k = RS_MU * fq * fq, c = 2 * zd * RS_MU * fq;
    var cx = function (re, im) { return [re, im]; };
    var mul = function (p, q) { return [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]]; };
    var sub = function (p, q) { return [p[0] - q[0], p[1] - q[1]]; };
    var a11 = cx(1 + k - w * w, w * (2 * z + c)), a12 = cx(-k, -w * c), a22 = cx(k - RS_MU * w * w, w * c);
    var det = sub(mul(a11, a22), mul(a12, a12)), num = sub(a22, mul(a12, cx(RS_MU, 0)));
    return Math.sqrt((num[0] * num[0] + num[1] * num[1]) / (det[0] * det[0] + det[1] * det[1]));
  };
  /* time domain at resonance: sway / static sway, semi-implicit Euler */
  var RS_TD = (function () {
    var wn = 2 * Math.PI / RS_TN, z = 0.05, x = 0, v = 0, dt = 0.001, pts = [[0, 0]], env = [];
    for (var i = 0; i < 30000; i++) {
      var t = i * dt, acc = -wn * wn * x - 2 * z * wn * v - wn * wn * Math.sin(wn * t);
      v += acc * dt; x += v * dt;
      if ((i + 1) % 50 === 0) pts.push([(i + 1) * dt, x]);
      var w2 = Math.floor(i / 2000); env[w2] = Math.max(env[w2] || 0, Math.abs(x));
    }
    return { pts: pts, env: env };
  })();
  var RS_TG = P.range(91).map(function (k) { return 0.5 + k * 0.05; });
  var RS_TMDPK = Math.max.apply(null, P.range(400).map(function (k) { return rsTmd(RS_TN / (0.5 + k / 400)); }));
  P.check(RS_TN === 2 && f(rsGain(0.5, 0.05), 2) === '0.07' && f(rsGain(1, 0.05), 2) === '0.33' && f(rsGain(2, 0.05), 1) === '10.0' && f(rsGain(3, 0.05), 2) === '1.79' &&
    f(rsGain(5, 0.05), 2) === '1.19' && f(rsGain(2, 0.2), 1) === '2.5' && f(RS_TD.env[9], 1) === '9.6' && f(RS_TD.env[0], 1) === '2.7' && f(RS_TMDPK, 1) === '6.1', 'resonance');
  var RS_M = P.map(60, 56, 430, 170, 0.5, 5, 0, 11);
  var RS_MT = P.map(60, 286, 430, 76, 0, 30, -11, 11);
  var rsCard = function (a, tg, z, gain) {
    P.vals(a, { 'tphysicspro-rs-cg': f(tg, 1) + ' s', 'tphysicspro-rs-cz': f(z, 2), 'tphysicspro-rs-ca': gain });
  };
  var rsMark = function (a, tg, z) { a.move(RS + 'pt', RS_M.x(tg) - 7, RS_M.y(Math.min(11, rsGain(tg, z))) - 7); };

  S.push({
    level: 'pro', id: 'resonance', title: 'Resonance: Buildings and Earthquakes', pillar: 'Waves at work', file: 'resonance.py',
    tag: 'Push anything at its <b>natural period</b> and small pushes add up to a big sway. Damping and tuned mass dampers keep tall buildings calm.',
    code: [
      'import math',
      'floors = 20',
      'Tn = 0.1 * floors      # ≈ 2.0 s',
      'def gain(Tg, zeta):',
      '    r = Tn / Tg      # drive / natural',
      '    d = (1 - r*r)**2 + (2*zeta*r)**2',
      '    return 1 / math.sqrt(d)',
      'for Tg in (0.5, 1.0, 2.0, 3.0, 5.0):',
      '    print(round(gain(Tg, 0.05), 2))',
      '# 0.07 0.33 10.0 1.79 1.19',
      'print(gain(2.0, 0.20))   # 2.5',
      "# x'' = -wn²·x - 2ζ·wn·x' - a_g",
      '# sway builds up swing by swing',
      '# TMD: 2% mass tuned to Tn -> ~6x'
    ].join('\n'),
    html: LL.svg(
      P.axes(RS + 'ax', RS_M, { xt: [1, 2, 3, 4, 5], yt: [0, 2, 4, 6, 8, 10], xl: 'Tg (s)', yl: 'Sway gain' }) +
      P.seg(RS + 'tn', RS_M.x(2), RS_M.y(0), RS_M.x(2), RS_M.y(11), 'gray dashed') +
      P.path(RS + 'g5', RS_TG.map(function (t) { return [t, Math.min(11, rsGain(t, 0.05))]; }), RS_M, 'blue') +
      P.path(RS + 'g20', RS_TG.map(function (t) { return [t, rsGain(t, 0.2)]; }), RS_M, 'green') +
      P.path(RS + 'gt', RS_TG.map(function (t) { return [t, rsTmd(t)]; }), RS_M, 'purple') +
      P.axes(RS + 'axt', RS_MT, { xt: [0, 10, 20, 30], yt: [-10, 0, 10], xl: 't (s)', yl: 'sway ÷ static', zero: true, base: -11 }) +
      P.path(RS + 'td', RS_TD.pts, RS_MT, 'red thin')
    ) +
    I(RS + 'pt', RS_M.x(2) - 7, RS_M.y(10) - 7, '', { w: 14, h: 14, cls: 'tphysicspro-ball red hidden' }) +
    P.label(RS + 'tnl', RS_M.x(2) + 6, RS_M.y(11) - 4, '<b>building</b> 2.0 s', 'tphysicspro-tag') +
    P.card(RS + 'cd', 545, 44, 235, '20-floor building · Tn ≈ 2.0 s', [['Ground period', RS + 'cg'], ['Damping ratio ζ', RS + 'cz'], ['Sway gain', RS + 'ca']], 'blue') +
    P.note(RS + 'n', 545, 214, 235) +
    P.moral(RS + 'moral', 'Small pushes in step with the swing add up; damping keeps them small'),
    steps: [
      { line: [1, 2], say: 'Client case: the fictional Kanto Structural Lab builds a <b>teaching simulator</b>. A tall building sways like a mass on a spring. A rough rule of thumb: natural period ≈ 0.1 s per floor, so <b>about 2.0 s</b> for 20 floors.', run: function (a) {
        P.paint(a, RS, 'ax tn tnl cd n');
        rsCard(a, 2, 0.05, '–');
        P.say(a, RS + 'n', 'amber', 'Education only. Real design follows Japan’s Building Standard Act and expert analysis: check the official sources.');
      }, wait: 4200 },
      { line: [3, 4, 5, 6], say: 'Shake the ground back and forth with period Tg. The <b>gain</b> is how much more the top sways than a slow, steady push would move it. It depends on r = Tn / Tg and the damping ζ.', run: function (a) {
        P.paint(a, RS, 'ax tn tnl cd n g5');
        rsCard(a, 2, 0.05, '–');
        P.say(a, RS + 'n', 'blue', 'Blue curve: gain for every ground period, with 5% damping (ζ = 0.05).');
      }, wait: 4000 },
      { line: [7, 8, 9], say: 'Far from 2 s, the building hardly cares. Fast shaking at 0.5 s gives a gain of only <b>0.07</b>; slow shaking at 5 s gives about <b>1.19</b>, close to just following the ground.', run: function (a) {
        P.paint(a, RS, 'ax tn tnl cd n g5 pt');
        rsCard(a, 0.5, 0.05, '0.07'); rsMark(a, 0.5, 0.05);
        a.later(900, function () { rsCard(a, 5, 0.05, '1.19'); rsMark(a, 5, 0.05); });
        P.say(a, RS + 'n', 'blue', '0.5 s → 0.07<br>1.0 s → 0.33<br>3.0 s → 1.79<br>5.0 s → 1.19');
      }, wait: 4000 },
      { line: [9], say: 'At <b>2.0 s</b>, the ground pushes in step with the swing. The gain jumps to <b>10</b>: that is resonance, and at r = 1 the gain is exactly 1 / (2ζ).', run: function (a) {
        P.paint(a, RS, 'ax tn tnl cd n g5 pt');
        rsCard(a, 2, 0.05, '10.0'); rsMark(a, 2, 0.05);
        P.say(a, RS + 'n', 'red', '1 / (2 × 0.05) = <b>10</b>. Ten times the sway of the same force applied slowly.');
      }, wait: 4000 },
      { line: [11, 12], say: 'In time, the sway <b>builds up</b> swing by swing: 2.7× in the first 2 s, 9.6× by 20 s, levelling off near 10×. Short shaking at resonance does less harm than long shaking.', run: function (a) {
        P.paint(a, RS, 'ax tn tnl cd n g5 pt axt td');
        rsCard(a, 2, 0.05, '10.0'); rsMark(a, 2, 0.05);
        P.say(a, RS + 'n', 'red', 'Each push adds a little energy; damping removes a little. They balance near 10×.');
      }, wait: 4200 },
      { line: [10], say: 'More damping flattens the peak. With ζ = 0.20 the gain at 2 s is only <b>2.5</b>. Many tall buildings in Japan add dampers or base isolation for exactly this reason.', run: function (a) {
        P.paint(a, RS, 'ax tn tnl cd n g5 g20 pt axt td');
        rsCard(a, 2, 0.2, '2.50'); rsMark(a, 2, 0.2);
        P.say(a, RS + 'n', 'green', 'Green: ζ = 0.20, peak 2.5.<br>Dampers turn sway energy into heat, like the damper in the springs lesson.');
      }, wait: 4200 },
      { line: [13], say: 'A <b>tuned mass damper</b> is a heavy mass on its own spring near the top, tuned to the building’s period. It swings against the building. With 2% of the mass, this model’s peak drops from 10 to about <b>6.1</b>.', run: function (a) {
        P.paint(a, RS, 'ax tn tnl cd n g5 gt pt axt td');
        rsCard(a, 2, 0.05, '≈ 6.1'); a.move(RS + 'pt', RS_M.x(2) - 7, RS_M.y(rsTmd(2)) - 7);
        P.say(a, RS + 'n', 'purple', 'Purple: with the damper. One peak becomes two lower ones, either side of 2 s.');
      }, wait: 4400 },
      { line: [2, 9], say: 'Why it matters in Japan: big distant earthquakes can carry <b>long-period</b> ground motion of several seconds, close to tall buildings’ periods. The Japan Meteorological Agency publishes information on it.', run: function (a) {
        P.paint(a, RS, 'ax tn tnl cd n g5 g20 gt axt td');
        rsCard(a, 2, 0.05, '10.0');
        P.say(a, RS + 'n', 'amber', 'The simulator is for teaching intuition, not design. For real buildings, check the official sources and a structural engineer.');
      }, wait: 4400 },
      { line: [5, 6], say: 'Small pushes in step with the swing add up; damping keeps them small.', run: function (a) {
        P.paint(a, RS, 'ax tn tnl cd n g5 g20 gt axt td moral');
        rsCard(a, 2, 0.05, '10.0');
        P.say(a, RS + 'n', 'amber', 'The simulator is for teaching intuition, not design. For real buildings, check the official sources and a structural engineer.');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fixed-timestep': {
      facts: [['Fixed timestep', 'Physics always advances by the same DT; rendering runs at whatever rate the screen allows'], ['Accumulator', 'Real elapsed time waiting to be turned into physics steps'],
        ['Spiral of death', 'Catch-up steps take so long that the next frame needs even more of them'], ['Interpolation alpha', 'acc / DT: how far between the last two physics states to draw']],
      pitfalls: ['Testing only on fast QA machines: frame-rate bugs show up on slow laptops and 30 Hz consoles.', 'No clamp on the frame time, so a debugger pause or loading hitch freezes the game.',
        'Drawing the raw physics state without interpolation: visible stutter when the screen rate and DT do not divide evenly.'],
      uses: ['Most game engines offer a fixed physics update (for example Unity’s FixedUpdate).', 'Replays, lockstep multiplayer and automated physics regression tests.'],
      interview: [{ q: 'Players on 30 Hz consoles jump lower than on PC. How do you fix it?', a: 'Move physics to a fixed timestep with an accumulator, clamp the frame time, and interpolate for drawing. Then retune jump values once for the fixed step.' },
        { q: 'Why clamp the frame time before adding it to the accumulator?', a: 'To avoid the spiral of death: after a long hitch, the game would run so many catch-up steps that the next frame would be even later.' }]
    },
    'imu-drift': {
      facts: [['IMU', 'Inertial measurement unit: accelerometer plus gyroscope (often a magnetometer too)'], ['Bias', 'A steady offset in a sensor reading; it integrates into growing error'],
        ['Zero-velocity update (ZUPT)', 'Setting velocity to zero when another source says the device is still'], ['Sensor fusion', 'Combining fast, drifting sensors with slow, absolute ones (complementary or Kalman filters)']],
      pitfalls: ['Forgetting gravity: an accelerometer at rest reads about 9.8 m/s² upward, which must be removed using the device’s tilt.',
        'Calibrating once at the factory: bias changes with temperature and age.', 'Trusting position from an IMU alone for more than a few seconds.'],
      uses: ['Warehouse robots, drones and phones combine IMUs with markers, cameras, wheel odometry or GNSS.', 'Step counters and fitness bands use reset events such as each footfall.'],
      interview: [{ q: 'Why does position from an accelerometer drift so fast?', a: 'A constant bias b becomes a velocity error b·t and a position error ½·b·t², so the error grows with the square of time.' },
        { q: 'What is a complementary filter?', a: 'A blend that trusts a fast sensor for quick changes and a slow absolute sensor for the long-term average, for example gyro plus accelerometer for tilt.' }]
    },
    'resonance': {
      facts: [['Natural period', 'The time of one free swing; for a mass on a spring, 2π·√(m/k)'], ['Resonance', 'Large response when the driving period matches the natural period'],
        ['Gain at resonance', 'About 1 / (2ζ) for a lightly damped system'], ['Tuned mass damper', 'A secondary mass on a spring, tuned to the structure, that swings out of phase and absorbs energy']],
      pitfalls: ['Treating the 0.1 s-per-floor rule as a design value. It is only a rough estimate; real periods come from analysis and measurement.',
        'Simulating a short burst of shaking and concluding resonance is harmless: the sway needs many cycles to build up.', 'Using a large dt for a fast oscillation: keep many steps per period.'],
      uses: ['Teaching tools and early-stage checks for buildings, bridges, machines and vehicle seats.', 'Audio and electronics: filters and speakers are resonators too.'],
      interview: [{ q: 'How does damping change resonance?', a: 'It lowers and widens the peak. With damping ratio ζ, the gain at resonance is about 1 / (2ζ): 10 at 5% and 2.5 at 20%.' },
        { q: 'Why can a distant earthquake shake a tall building more than a nearby low one?', a: 'Long-period waves travel far with less loss, and tall buildings have long natural periods, so they can resonate even when short-period shaking has died away.' }]
    }
  });
})();
