/* Physics for Programmers track: Intermediate lessons (level 'mid'): projectiles, air drag, springs.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * The numbers on stage are computed below with the same loop as the code panel; a check throws if they drift.
 * Every step paints its full end state (P.paint shows exactly the listed items), so jumping lands on the
 * same picture as playback. Uses window.TPHYS from core.js. Every class and id starts with tphysicspro-.
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, P = window.TPHYS, f = P.f, S = [];

  /* ======================= 1. Projectile motion ======================= */
  var PJ = 'tphysicspro-pj-';
  var PJ_G = 9.8, PJ_V0 = 20;
  var pjSim = function (deg) {
    var th = deg * Math.PI / 180, vx = PJ_V0 * Math.cos(th), vy = PJ_V0 * Math.sin(th), x = 0, y = 0, dt = 0.01, t = 0, pts = [[0, 0, 0]];
    for (;;) { vy -= PJ_G * dt; x += vx * dt; y += vy * dt; t += dt; pts.push([x, y, t]); if (y < 0) break; }
    return pts;
  };
  var pjRange = function (deg) { var th = deg * Math.PI / 180; return PJ_V0 * PJ_V0 * Math.sin(2 * th) / PJ_G; };
  var pjPeak = function (deg) { var vy = PJ_V0 * Math.sin(deg * Math.PI / 180); return vy * vy / (2 * PJ_G); };
  var PJ_S = { 30: pjSim(30), 45: pjSim(45), 60: pjSim(60) };
  var PJ_LOW = Math.asin(30 * PJ_G / (PJ_V0 * PJ_V0)) * 90 / Math.PI;
  var PJ_AIM = [pjSim(Math.round(PJ_LOW * 10) / 10), pjSim(Math.round((90 - PJ_LOW) * 10) / 10)];
  var pjEnd = function (pts) { return pts[pts.length - 1]; };
  var PJ_TOP = (function () { var best = PJ_S[45][0]; PJ_S[45].forEach(function (p) { if (p[1] > best[1]) best = p; }); return best; })();
  P.check(f(PJ_V0 * Math.cos(Math.PI / 4), 2) === '14.14' && f(pjEnd(PJ_S[45])[0], 2) === '40.73' && f(pjRange(45), 2) === '40.82' &&
    f(pjPeak(45), 2) === '10.20' && f(pjRange(30), 2) === '35.35' && f(pjRange(60), 2) === '35.35' && f(pjPeak(60), 2) === '15.31' &&
    f(pjPeak(30), 2) === '5.10' && f(2 * PJ_V0 * Math.sin(Math.PI / 4) / PJ_G, 2) === '2.89' && f(PJ_LOW, 1) === '23.7' && f(90 - PJ_LOW, 1) === '66.3' &&
    f(pjEnd(PJ_S[45])[2], 2) === '2.88' && f(PJ_TOP[2], 2) === '1.44' && f(PJ_TOP[0], 1) === '20.4' && Math.abs(pjEnd(PJ_AIM[0])[0] - 30) < 0.3 && Math.abs(pjEnd(PJ_AIM[1])[0] - 30) < 0.3, 'projectile');
  var PJ_M = P.map(60, 174, 440, 156, 0, 45, 0, 16);
  var pjCurve = function (pts) { return pts.filter(function (p, k) { return k % 5 === 0 || k === pts.length - 1; }).map(function (p) { return [p[0], Math.max(0, p[1])]; }); };
  /* ball samples every 0.2 s of flight, plus the landing point */
  var pjHops = function (pts) { return pts.filter(function (p, k) { return k > 0 && (k % 20 === 0 || k === pts.length - 1); }); };
  var pjCard = function (a, deg, landed) {
    var th = deg * Math.PI / 180;
    P.vals(a, {
      'tphysicspro-pj-ca': deg + '°', 'tphysicspro-pj-cx': f(PJ_V0 * Math.cos(th), 2) + ' m/s', 'tphysicspro-pj-cy': f(PJ_V0 * Math.sin(th), 2) + ' m/s',
      'tphysicspro-pj-cr': landed ? f(pjRange(deg), 2) + ' m' : '–', 'tphysicspro-pj-cp': landed ? f(pjPeak(deg), 2) + ' m' : '–'
    });
  };
  var PJ_OX = PJ_M.x(0), PJ_OY = PJ_M.y(0), PJ_K = 4;    /* arrows: 4 px per m/s */
  var pjBall = function (a, x, y) { P.put(a, PJ + 'ball', PJ_M.x(x), PJ_M.y(Math.max(0, y)), 8); P.put(a, PJ + 'sx', PJ_M.x(x), PJ_OY + 14, 6); P.put(a, PJ + 'sy', PJ_OX - 14, PJ_M.y(Math.max(0, y)), 6); };

  S.push({
    level: 'mid', id: 'projectile', title: 'Projectile Motion', pillar: 'Motion in 2D', file: 'throw.py',
    tag: 'In two dimensions, x and y are <b>two separate 1-D problems</b>: gravity only touches vy, so a thrown ball flies a parabola.',
    code: [
      'import math',
      'g = 9.8',
      'v0, angle = 20.0, 45   # m/s, degrees',
      'th = math.radians(angle)',
      'vx = v0 * math.cos(th)  # 14.14',
      'vy = v0 * math.sin(th)  # 14.14',
      'x = y = 0.0; dt = 0.01',
      'while True:',
      '    vy -= g * dt   # only vy changes',
      '    x += vx * dt',
      '    y += vy * dt',
      '    if y < 0: break',
      'print(round(x, 2))      # 40.73',
      'vy0 = v0 * math.sin(th)',
      'peak = vy0**2 / (2 * g)  # 10.2',
      'rng = v0**2 * math.sin(2*th) / g',
      'print(round(rng, 2))    # 40.82',
      '# aim at a target 30 m away:',
      's = 30 * g / v0**2      # sin(2θ)',
      'low = math.degrees(math.asin(s)) / 2',
      'print(round(low,1), round(90-low,1))',
      '# 23.7 66.3'
    ].join('\n'),
    html: LL.svg(
      P.axes(PJ + 'ax', PJ_M, { xt: [0, 10, 20, 30, 40], yt: [0, 5, 10, 15], xl: 'x (m)', yl: 'y (m)' }) +
      P.path(PJ + 't45', pjCurve(PJ_S[45]), PJ_M, 'blue') +
      P.path(PJ + 't30', pjCurve(PJ_S[30]), PJ_M, 'amber') +
      P.path(PJ + 't60', pjCurve(PJ_S[60]), PJ_M, 'purple') +
      P.path(PJ + 'a1', pjCurve(PJ_AIM[0]), PJ_M, 'green thin dash') +
      P.path(PJ + 'a2', pjCurve(PJ_AIM[1]), PJ_M, 'green thin dash') +
      P.vec(PJ + 'v', PJ_OX, PJ_OY, PJ_OX + 80 * Math.cos(Math.PI / 4), PJ_OY - 80 * Math.sin(Math.PI / 4), 'blue') +
      P.vec(PJ + 'vx', PJ_OX, PJ_OY, PJ_OX + 14.14 * PJ_K, PJ_OY, 'green') +
      P.vec(PJ + 'vy', PJ_OX, PJ_OY, PJ_OX, PJ_OY - 14.14 * PJ_K, 'red') +
      P.dot(PJ + 'pk', PJ_M.x(PJ_TOP[0]), PJ_M.y(PJ_TOP[1]), 6, 'amber') +
      P.stext(PJ + 'pkl', PJ_M.x(PJ_TOP[0]), PJ_M.y(PJ_TOP[1]) - 12, 'vy = 0', 'amber', 'middle') +
      P.seg(PJ + 'tg', PJ_M.x(30), PJ_OY, PJ_M.x(30), PJ_OY - 34, 'red')
    ) +
    P.ball(PJ + 'ball', PJ_OX, PJ_OY, 8, 'blue') +
    P.ball(PJ + 'sx', PJ_OX, PJ_OY + 14, 6, 'green') +
    P.ball(PJ + 'sy', PJ_OX - 14, PJ_OY, 6, 'red') +
    P.label(PJ + 'tgl', PJ_M.x(30) + 6, PJ_OY - 40, '<b>Target</b> 30 m', 'tphysicspro-tag red') +
    P.card(PJ + 'cd', 545, 44, 235, 'Launch at 20 m/s', [['Angle', PJ + 'ca'], ['vx', PJ + 'cx'], ['vy (start)', PJ + 'cy'], ['Range', PJ + 'cr'], ['Peak height', PJ + 'cp']], 'blue') +
    P.note(PJ + 'n', 545, 262, 235) +
    P.moral(PJ + 'moral', 'Split motion into x and y; gravity only changes vy'),
    steps: [
      { line: [1, 2], say: 'A ball leaves the ground at <b>20 m/s</b>, 45° up. In 2-D a velocity has two parts: a sideways part <b>vx</b> and an upward part <b>vy</b>.', run: function (a) {
        P.paint(a, PJ, 'ax ball v cd');
        pjBall(a, 0, 0); pjCard(a, 45, false);
      }, wait: 3400 },
      { line: [3, 4, 5], say: 'Split the launch velocity with trigonometry: vx = 20 · cos 45° = <b>14.14 m/s</b> and vy = 20 · sin 45° = <b>14.14 m/s</b>.', run: function (a) {
        P.paint(a, PJ, 'ax ball v vx vy cd n');
        pjBall(a, 0, 0); pjCard(a, 45, false);
        P.say(a, PJ + 'n', 'blue', 'Green: vx = v0 · cos θ<br>Red: vy = v0 · sin θ<br>Blue: the real velocity, both at once.');
      }, wait: 3600 },
      { line: [7, 8, 9, 10, 11], say: 'Each tick, gravity changes only <b>vy</b>. Watch the two shadows: the green one slides at a steady 14.14 m/s; the red one goes up, slows, and falls back.', run: function (a) {
        P.paint(a, PJ, 'ax ball sx sy t45 cd n');
        pjBall(a, 0, 0); pjCard(a, 45, false);
        P.say(a, PJ + 'n', 'green', 'x: constant speed, like lesson 1.<br>y: a throw up and a fall, like lesson 2.<br>Together: a <b>parabola</b>.');
        pjHops(PJ_S[45]).forEach(function (p, k) { a.later(200 * (k + 1), function () { pjBall(a, p[0], p[1]); }); });
      }, wait: 4000 },
      { line: [13, 14], say: 'At the top, vy is <b>zero</b> for an instant. The peak height is vy² / (2g) = 14.14² / 19.6 = <b>10.20 m</b>.', run: function (a) {
        P.paint(a, PJ, 'ax ball sx sy t45 cd n pk pkl');
        pjBall(a, PJ_TOP[0], PJ_TOP[1]); pjCard(a, 45, false);
        a.text(PJ + 'cp', '10.20 m');
        P.say(a, PJ + 'n', 'amber', 'Peak at about <b>1.44 s</b>, halfway through the flight, 20.4 m along.');
      }, wait: 3600 },
      { line: [12, 15, 16], say: 'The loop lands at <b>40.73 m</b>; the formula v0² · sin(2θ) / g gives <b>40.82 m</b>. The small gap is the time step error you met in the gravity lesson.', run: function (a) {
        var e = pjEnd(PJ_S[45]);
        P.paint(a, PJ, 'ax ball sx sy t45 cd n pk pkl');
        pjBall(a, e[0], 0); pjCard(a, 45, true);
        P.say(a, PJ + 'n', 'blue', 'Simulation: <b>40.73 m</b> after 2.88 s<br>Formula: <b>40.82 m</b> after 2.89 s');
      }, wait: 3800 },
      { line: [2], say: 'Launch at 30° and at 60°: both land at <b>35.35 m</b>, because the angles add up to 90° and sin(2θ) is the same. The 60° throw goes higher and stays up longer.', run: function (a) {
        P.paint(a, PJ, 'ax ball t45 t30 t60 cd n');
        pjBall(a, pjEnd(PJ_S[60])[0], 0); pjCard(a, 60, true);
        P.say(a, PJ + 'n', 'purple', '30°: range 35.35 m, peak 5.10 m<br>60°: range 35.35 m, peak 15.31 m<br>45°: range 40.82 m');
      }, wait: 3800 },
      { line: [15], say: 'On flat ground with no air, <b>45° gives the longest range</b>. Real air drag lowers the best angle, and the next lesson adds drag.', run: function (a) {
        P.paint(a, PJ, 'ax ball t45 t30 t60 cd n');
        pjBall(a, pjEnd(PJ_S[45])[0], 0); pjCard(a, 45, true);
        a.add(PJ + 't45', 'glow');
        P.say(a, PJ + 'n', 'green', 'sin(2θ) is largest (1.0) when 2θ = 90°, so θ = <b>45°</b>.');
      }, wait: 3400 },
      { line: [17, 18, 19, 20, 21], say: 'Games run the formula backwards to <b>aim</b>: to hit a target 30 m away at 20 m/s, solve sin(2θ) = 0.735. Two angles work: <b>23.7°</b> (a fast, flat shot) and <b>66.3°</b> (a high lob).', run: function (a) {
        P.paint(a, PJ, 'ax ball a1 a2 tg tgl cd n');
        a.rm(PJ + 't45', 'glow');
        pjBall(a, 30, 0); pjCard(a, 23.7, false);
        a.text(PJ + 'cr', '≈ 30 m');
        P.say(a, PJ + 'n', 'green', 'Low: 23.7° · High: 66.3°<br>If s &gt; 1 there is no answer: the target is out of reach.');
      }, wait: 4000 },
      { line: [8], say: 'Split the motion into x and y; gravity only changes vy.', run: function (a) {
        P.paint(a, PJ, 'ax ball a1 a2 tg tgl cd n moral');
        pjBall(a, 30, 0); pjCard(a, 23.7, false);
        a.text(PJ + 'cr', '≈ 30 m');
        P.say(a, PJ + 'n', 'green', 'Low: 23.7° · High: 66.3°<br>If s &gt; 1 there is no answer: the target is out of reach.');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Air drag and terminal velocity ======================= */
  var DG = 'tphysicspro-dg-';
  var DG_G = 9.8, DG_K = 0.025;
  var dgSim = function (m) {
    var v = 0, dt = 0.01, pts = [[0, 0]];
    for (var i = 1; i <= 1000; i++) { v += (DG_G - DG_K * v * Math.abs(v) / m) * dt; if (i % 20 === 0) pts.push([i * dt, v]); }
    return pts;
  };
  var DG_1 = dgSim(1), DG_2 = dgSim(2);
  var dgAt = function (pts, t) { return pts[Math.round(t / 0.2)][1]; };
  var DG_VT = Math.sqrt(1 * DG_G / DG_K), DG_VT2 = Math.sqrt(2 * DG_G / DG_K);
  P.check(f(dgAt(DG_1, 1), 2) === '9.08' && f(dgAt(DG_1, 2), 2) === '15.01' && f(dgAt(DG_1, 3), 2) === '17.88' && f(dgAt(DG_1, 5), 2) === '19.53' &&
    f(dgAt(DG_1, 10), 2) === '19.80' && f(DG_VT, 2) === '19.80' && f(DG_VT2, 1) === '28.0' && f(DG_K * 100, 1) === '2.5', 'drag');
  var DG_M = P.map(240, 60, 250, 270, 0, 10, 0, 30);
  var DG_PX = 6;   /* px per newton */
  var dgState = function (a, v, m) {
    var w = m * DG_G, d = DG_K * v * v;
    P.vals(a, { 'tphysicspro-dg-cv': f(v, 2) + ' m/s', 'tphysicspro-dg-cw': f(w, 1) + ' N', 'tphysicspro-dg-cd': f(d, 2) + ' N', 'tphysicspro-dg-ca': f((w - d) / m, 2) + ' m/s²' });
    P.aim(a, DG + 'fw', 110, 200, 110, 200 + w * DG_PX * (m > 1 ? 0.5 : 1));
    P.aim(a, DG + 'fd', 110, 140, 110, 140 - d * DG_PX * (m > 1 ? 0.5 : 1));
    a.css(DG + 'fd', 'opacity', d < 0.05 ? '0' : '');
  };
  var dgDot = function (a, pts, t) { P.put(a, DG + 'pt', DG_M.x(t), DG_M.y(dgAt(pts, t)), 6); };

  S.push({
    level: 'mid', id: 'air-drag', title: 'Air Drag and Terminal Velocity', pillar: 'Forces', file: 'drag.py',
    tag: 'Drag grows with the <b>square of speed</b>, so a falling object speeds up until drag equals its weight: <b>terminal velocity</b>.',
    code: [
      'm, g = 1.0, 9.8  # kg, m/s²',
      'k = 0.025        # drag const, kg/m',
      '# k = 0.5 * rho * Cd * A',
      'def drag(v):',
      '    return k * v * abs(v)  # vs v',
      'v, dt = 0.0, 0.01',
      'for i in range(1, 1001):   # 10 s',
      '    a = g - drag(v) / m  # down: +',
      '    v += a * dt',
      '    if i % 100 == 0:',
      '        print(i // 100, round(v, 2))',
      '# 1 9.08 | 2 15.01 | ... | 10 19.8',
      'v_term = (m * g / k) ** 0.5',
      'print(round(v_term, 2))   # 19.8',
      '# m = 2.0  ->  28.0 m/s'
    ].join('\n'),
    html: LL.svg(
      P.vec(DG + 'fw', 110, 200, 110, 259, 'purple') + P.vec(DG + 'fd', 110, 140, 110, 140, 'red') +
      P.axes(DG + 'ax', DG_M, { xt: [0, 2, 4, 6, 8, 10], yt: [0, 10, 20, 30], xl: 't (s)', yl: 'v (m/s)' }) +
      P.path(DG + 'nd', [[0, 0], [30 / DG_G, 30]], DG_M, 'gray thin dash') +
      P.path(DG + 'c1', DG_1, DG_M, 'blue') +
      P.path(DG + 'c2', DG_2, DG_M, 'purple') +
      P.seg(DG + 'vt', DG_M.x(0), DG_M.y(DG_VT), DG_M.x(10), DG_M.y(DG_VT), 'green') +
      P.stext(DG + 'vtl', DG_M.x(10), DG_M.y(DG_VT) + 16, '19.8 m/s', 'green', 'end') +
      P.stext(DG + 'c2l', DG_M.x(10), DG_M.y(DG_VT2) - 8, '2 kg: 28.0 m/s', 'purple', 'end') +
      P.stext(DG + 'ndl', DG_M.x(30 / DG_G) + 6, DG_M.y(28), 'no air', 'gray')
    ) +
    I(DG + 'box', 80, 140, '1 kg', { w: 60, h: 60, cls: 'tphysicspro-box amber hidden' }) +
    P.label(DG + 'lw', 120, 236, '<b>Weight</b>', 'tphysicspro-tag purple') +
    P.label(DG + 'ld', 120, 96, '<b>Drag</b>', 'tphysicspro-tag red') +
    P.label(DG + 'cam', 40, 36, 'The camera follows the parcel') +
    P.ball(DG + 'pt', DG_M.x(0), DG_M.y(0), 6, 'blue') +
    P.card(DG + 'card', 545, 44, 235, 'Forces at this speed', [['Speed v', DG + 'cv'], ['Weight m·g', DG + 'cw'], ['Drag k·v²', DG + 'cd'], ['Acceleration', DG + 'ca']], 'red') +
    P.note(DG + 'n', 545, 238, 235) +
    P.moral(DG + 'moral', 'Speed rises until drag balances weight'),
    steps: [
      { line: [0], say: 'A delivery drone at the fictional company Sorabin drops a <b>1 kg</b> parcel. At the first instant only its weight acts: <b>9.8 N</b> down.', run: function (a) {
        P.paint(a, DG, 'box fw lw cam card');
        dgState(a, 0, 1);
      }, wait: 3400 },
      { line: [1, 3, 4], say: 'As it speeds up, air pushes back. Drag grows with the <b>square</b> of speed: F = k · v². At 10 m/s it is 0.025 × 10² = <b>2.5 N</b>.', run: function (a) {
        P.paint(a, DG, 'box fw lw fd ld cam card n');
        dgState(a, 10, 1);
        P.say(a, DG + 'n', 'red', 'Twice as fast → <b>4×</b> the drag.<br>The sign of drag is always against the velocity.');
      }, wait: 3600 },
      { line: [6, 7, 8], say: 'The loop computes the <b>net</b> force each tick: weight minus drag. As v grows, drag grows, and the acceleration shrinks.', run: function (a) {
        P.paint(a, DG, 'box fw lw fd ld cam card n ax c1 pt');
        dgState(a, 0, 1); dgDot(a, DG_1, 0);
        [1, 2, 3, 4, 5].forEach(function (t, k) { a.later(500 * (k + 1), function () { dgState(a, dgAt(DG_1, t), 1); dgDot(a, DG_1, t); }); });
        P.say(a, DG + 'n', 'blue', '1 s: 9.08 m/s · 2 s: 15.01 m/s<br>3 s: 17.88 m/s · 5 s: <b>19.53 m/s</b>');
      }, wait: 4000 },
      { line: [7], say: 'Without air (grey dashes) the speed would grow by 9.8 m/s every second forever. With drag, the curve <b>bends over</b> and flattens.', run: function (a) {
        P.paint(a, DG, 'box fw lw fd ld cam card n ax c1 pt nd ndl');
        dgState(a, dgAt(DG_1, 5), 1); dgDot(a, DG_1, 5);
        P.say(a, DG + 'n', 'gray', 'No air at 3 s: 29.4 m/s<br>With drag at 3 s: <b>17.88 m/s</b>');
      }, wait: 3600 },
      { line: [12, 13], say: 'The speed stops rising when drag equals weight: k · v² = m · g, so <b>v = √(m·g / k) = 19.80 m/s</b>. That is the terminal velocity.', run: function (a) {
        P.paint(a, DG, 'box fw lw fd ld cam card n ax c1 pt nd ndl vt vtl');
        dgState(a, DG_VT, 1); dgDot(a, DG_1, 10);
        P.say(a, DG + 'n', 'green', 'Drag 9.8 N = weight 9.8 N<br>Net force 0 → acceleration <b>0</b>.<br>The parcel keeps falling, at a steady speed.');
      }, wait: 3800 },
      { line: [10, 11], say: 'It approaches that speed but never quite reaches it. After 5 s the parcel is at 19.53 m/s, already about <b>99%</b> of terminal velocity.', run: function (a) {
        P.paint(a, DG, 'box fw lw fd ld cam card n ax c1 pt nd ndl vt vtl');
        dgState(a, dgAt(DG_1, 5), 1); dgDot(a, DG_1, 5);
        P.say(a, DG + 'n', 'blue', '19.53 / 19.80 = <b>0.986</b><br>Rule of thumb: “close enough” after a few seconds.');
      }, wait: 3600 },
      { line: [14], say: 'Double the mass to 2 kg and terminal velocity rises by <b>√2</b>, to 28.0 m/s, not 2×. That is why heavy things fall faster in air, but only a bit.', run: function (a) {
        P.paint(a, DG, 'box fw lw fd ld cam card n ax c1 pt nd ndl vt vtl c2 c2l');
        a.text(DG + 'box', '2 kg');
        dgState(a, DG_VT2, 2); dgDot(a, DG_2, 10);
        P.say(a, DG + 'n', 'purple', 'v = √(2 × 9.8 / 0.025) = <b>28.0 m/s</b><br>(arrows drawn at half scale)');
      }, wait: 3800 },
      { line: [2], say: 'In real models, k = ½ · ρ · Cd · A bundles the <b>air density</b> (about 1.2 kg/m³ at sea level), the <b>shape</b> (drag coefficient Cd) and the <b>front area</b> A.', run: function (a) {
        P.paint(a, DG, 'box fw lw fd ld cam card n ax c1 pt nd ndl vt vtl c2 c2l');
        a.text(DG + 'box', '1 kg');
        dgState(a, DG_VT, 1); dgDot(a, DG_1, 10);
        P.say(a, DG + 'n', 'amber', 'Bigger area or a blunter shape → larger k → <b>lower</b> terminal speed. That is how a parachute works.');
      }, wait: 3800 },
      { line: [7], say: 'Speed rises until drag balances weight.', run: function (a) {
        P.paint(a, DG, 'box fw lw fd ld cam card n ax c1 pt nd ndl vt vtl c2 c2l moral');
        a.text(DG + 'box', '1 kg');
        dgState(a, DG_VT, 1); dgDot(a, DG_1, 10);
        P.say(a, DG + 'n', 'amber', 'Bigger area or a blunter shape → larger k → <b>lower</b> terminal speed. That is how a parachute works.');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Springs and oscillation ======================= */
  var SP = 'tphysicspro-sp-';
  var SP_M = 0.5, SP_K = 20, SP_X0 = 0.1;
  var spSim = function (m, c) {
    var x = SP_X0, v = 0, dt = 0.001, pts = [[0, x, 0]];
    for (var i = 1; i <= 3000; i++) { var acc = (-SP_K * x - c * v) / m; v += acc * dt; x += v * dt; if (i % 25 === 0) pts.push([i * dt, x, v]); }
    return pts;
  };
  var SP_A = spSim(SP_M, 0), SP_H = spSim(2, 0), SP_D = spSim(SP_M, 0.5);
  var SP_T = 2 * Math.PI * Math.sqrt(SP_M / SP_K), SP_T2 = 2 * Math.PI * Math.sqrt(2 / SP_K);
  var SP_E = 0.5 * SP_K * SP_X0 * SP_X0, SP_VMAX = Math.sqrt(2 * SP_E / SP_M);
  var SP_PK = (function () { var best = 0; SP_D.forEach(function (p) { if (p[0] > 0.6 && p[0] < 1.4 && p[1] > best) best = p[1]; }); return best; })();
  P.check(f(SP_T, 2) === '0.99' && f(SP_T2, 2) === '1.99' && f(SP_E, 2) === '0.10' && f(SP_VMAX, 2) === '0.63' && f(SP_K * SP_X0, 1) === '2.0' &&
    Math.round(100 * SP_PK / SP_X0) === 61, 'springs');
  var SP_PM = P.map(70, 238, 400, 120, 0, 3, -0.12, 0.12);
  var spBoxX = function (x) { return 330 + 1000 * x; };   /* box centre, 1 mm = 1 px */
  var spZig = function (x2) {
    var x1 = 52, n = 14, w = (x2 - x1) / n, d = 'M' + x1 + ' 105';
    for (var k = 0; k < n; k++) d += ' L' + (x1 + w * (k + 0.5)).toFixed(1) + ' ' + (k % 2 ? 117 : 93);
    return d + ' L' + x2.toFixed(1) + ' 105';
  };
  var spAt = function (a, x, v, m) {
    var cx = spBoxX(x);
    a.move(SP + 'box', cx - 30, 75);
    var e = a.el(SP + 'spr'); if (e) e.setAttribute('d', spZig(cx - 30));
    P.aim(a, SP + 'fv', cx, 62, cx - SP_K * x * 40, 62);
    a.css(SP + 'fv', 'opacity', Math.abs(x) < 0.002 ? '0' : '');
    var pe = 0.5 * SP_K * x * x, ke = 0.5 * (m || SP_M) * v * v;
    P.vals(a, { 'tphysicspro-sp-cx': f(x, 3) + ' m', 'tphysicspro-sp-cf': f(-SP_K * x, 2) + ' N', 'tphysicspro-sp-ep': f(pe, 3) + ' J', 'tphysicspro-sp-ek': f(ke, 3) + ' J' });
  };
  var spPlay = function (a, pts, m, upTo) {
    pts.filter(function (p) { return p[0] <= upTo + 1e-9; }).forEach(function (p, k) { a.later(150 * (k + 1), function () { spAt(a, p[1], p[2], m); }); });
  };

  S.push({
    level: 'mid', id: 'springs', title: 'Springs and Oscillation', pillar: 'Oscillation', file: 'spring.py',
    tag: 'A spring pulls back in proportion to how far it is stretched (<b>F = −k·x</b>), and that one rule makes things <b>oscillate</b>.',
    code: [
      'import math',
      'm, k = 0.5, 20.0      # kg, N/m',
      'x, v = 0.0, 0.0       # at rest',
      'x = 0.1               # pull right',
      'F = -k * x            # -2.0 N',
      'c, dt, t = 0.0, 0.001, 0.0',
      'while t < 3.0:',
      '    a = (-k * x - c * v) / m',
      '    v += a * dt       # semi-implicit',
      '    x += v * dt',
      '    t += dt',
      'T = 2 * math.pi * math.sqrt(m / k)',
      'print(round(T, 2))    # 0.99 s',
      'E = 0.5 * k * 0.1**2  # 0.1 J',
      'v_max = math.sqrt(2 * E / m)  # 0.63',
      '# damper: c = 0.5 -> swings shrink'
    ].join('\n'),
    html: LL.svg(
      '<path id="' + SP + 'spr" class="wire tphysicspro-line tphysicspro-spring hidden" pathLength="1" d="' + spZig(300) + '"/>' +
      P.seg(SP + 'eq', 330, 70, 330, 146, 'gray dashed') +
      P.vec(SP + 'fv', 330, 62, 330, 62, 'red') +
      P.axes(SP + 'ax', SP_PM, { xt: [0, 1, 2, 3], yt: [-0.1, 0, 0.1], yd: 1, xl: 't (s)', yl: 'x (m)', zero: true, base: -0.12 }) +
      P.path(SP + 'ca', SP_A.map(function (p) { return [p[0], p[1]]; }), SP_PM, 'blue') +
      P.path(SP + 'ch', SP_H.map(function (p) { return [p[0], p[1]]; }), SP_PM, 'purple thin') +
      P.path(SP + 'cdm', SP_D.map(function (p) { return [p[0], p[1]]; }), SP_PM, 'amber') +
      P.seg(SP + 'tm', SP_PM.x(0), SP_PM.y(0.115), SP_PM.x(SP_T), SP_PM.y(0.115), 'green')
    ) +
    I(SP + 'wall', 36, 60, '', { w: 16, h: 90, cls: 'tphysicspro-wall hidden' }) +
    I(SP + 'box', 300, 75, '0.5 kg', { w: 60, h: 60, cls: 'tphysicspro-box tphysicspro-fast amber hidden' }) +
    P.label(SP + 'eql', 336, 148, 'rest (x = 0)') +
    P.card(SP + 'cd', 545, 44, 235, 'Spring k = 20 N/m', [['Position x', SP + 'cx'], ['Force −k·x', SP + 'cf'], ['Spring energy', SP + 'ep'], ['Motion energy', SP + 'ek']], 'blue') +
    P.note(SP + 'n', 545, 238, 235) +
    P.moral(SP + 'moral', 'A pull back toward rest is all it takes to oscillate'),
    steps: [
      { line: [1, 2], say: 'A <b>0.5 kg</b> block sits on a spring with stiffness <b>k = 20 N/m</b>. At the rest position the spring pushes neither way.', run: function (a) {
        P.paint(a, SP, 'spr wall box eq eql cd');
        a.text(SP + 'box', '0.5 kg');
        spAt(a, 0, 0);
      }, wait: 3400 },
      { line: [3, 4], say: 'Hooke’s law: <b>F = −k · x</b>. Pull the block 0.1 m to the right and the spring pulls back with <b>2.0 N</b>, toward rest. The minus sign means “the other way”.', run: function (a) {
        P.paint(a, SP, 'spr wall box eq eql cd fv n');
        a.text(SP + 'box', '0.5 kg');
        spAt(a, SP_X0, 0);
        P.say(a, SP + 'n', 'red', 'Pull further → stronger pull back.<br>Push left (x &lt; 0) → the force points right.');
      }, wait: 3600 },
      { line: [6, 7, 8, 9, 10], say: 'Let go. The force speeds the block toward rest, it <b>overshoots</b>, and the spring pulls it back again: an oscillation.', run: function (a) {
        P.paint(a, SP, 'spr wall box eq eql cd fv n ax ca');
        a.text(SP + 'box', '0.5 kg');
        spAt(a, SP_X0, 0);
        spPlay(a, SP_A, SP_M, 1.0);
        P.say(a, SP + 'n', 'blue', 'The plot below is x over 3 s: a smooth wave, from one rule.');
      }, wait: 4200 },
      { line: [11, 12], say: 'One full swing takes <b>T = 2π · √(m / k) = 0.99 s</b>. It depends on mass and stiffness, <b>not</b> on how far you pull.', run: function (a) {
        P.paint(a, SP, 'spr wall box eq eql cd fv n ax ca tm');
        a.text(SP + 'box', '0.5 kg');
        spAt(a, SP_X0, 0);
        P.say(a, SP + 'n', 'green', 'Green bar = one period, 0.99 s.<br>Pull 0.05 m instead: smaller swing, <b>same</b> period.');
      }, wait: 3600 },
      { line: [1, 11], say: 'Make the block 4× heavier (2 kg) and the period doubles to <b>1.99 s</b>, because T grows with the <b>square root</b> of mass.', run: function (a) {
        P.paint(a, SP, 'spr wall box eq eql cd fv n ax ca ch tm');
        a.text(SP + 'box', '2 kg');
        spAt(a, SP_X0, 0, 2);
        P.say(a, SP + 'n', 'purple', '0.5 kg: 0.99 s<br>2 kg: <b>1.99 s</b> (purple)<br>Stiffer spring → faster swing.');
      }, wait: 3600 },
      { line: [13, 14], say: 'Energy moves back and forth between the spring (½ · k · x²) and the motion (½ · m · v²). The total stays <b>0.10 J</b>, and the top speed is <b>0.63 m/s</b> at the centre.', run: function (a) {
        P.paint(a, SP, 'spr wall box eq eql cd fv n ax ca');
        a.text(SP + 'box', '0.5 kg');
        spAt(a, 0, -SP_VMAX);
        P.say(a, SP + 'n', 'amber', 'At the ends: all spring energy.<br>At the centre: all motion energy.<br>Total: <b>0.10 J</b> at every moment.');
      }, wait: 3800 },
      { line: [7, 15], say: 'Add a damper, a force <b>−c · v</b> against the motion. Each swing is now smaller: after one period the block only reaches about <b>61%</b> of its first swing.', run: function (a) {
        P.paint(a, SP, 'spr wall box eq eql cd fv n ax cdm');
        a.text(SP + 'box', '0.5 kg');
        spAt(a, SP_X0, 0);
        spPlay(a, SP_D, SP_M, 1.0);
        P.say(a, SP + 'n', 'amber', 'With c = 0.5: 0.100 m → <b>0.061 m</b> after one swing. The lost energy becomes heat in the damper.');
      }, wait: 4200 },
      { line: [7], say: 'Springs are everywhere in code: a camera that smoothly follows a player, a menu that bounces into place, cloth and soft bodies made of points joined by springs.', run: function (a) {
        P.paint(a, SP, 'spr wall box eq eql cd fv n ax ca cdm');
        a.text(SP + 'box', '0.5 kg');
        spAt(a, 0, 0);
        P.say(a, SP + 'n', 'blue', 'UI “spring” animations use exactly this: stiffness k, damping c, mass m.');
      }, wait: 3600 },
      { line: [4, 7], say: 'A pull back toward rest is all it takes to oscillate.', run: function (a) {
        P.paint(a, SP, 'spr wall box eq eql cd fv n ax ca cdm moral');
        a.text(SP + 'box', '0.5 kg');
        spAt(a, 0, 0);
        P.say(a, SP + 'n', 'blue', 'UI “spring” animations use exactly this: stiffness k, damping c, mass m.');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'projectile': {
      facts: [['Components', 'vx = v·cos θ and vy = v·sin θ split a velocity into x and y parts'], ['Range (flat ground, no air)', 'R = v² · sin(2θ) / g, largest at 45°'],
        ['Peak height', 'h = vy² / (2g), reached when vy = 0'], ['Flight time', 't = 2 · vy / g for a launch and landing at the same height']],
      pitfalls: ['Passing degrees to math.sin, which expects radians.', 'Using the range formula when launch and landing heights differ, or when drag matters: then simulate instead.',
        'Screen coordinates often grow downward, so “up” may need a minus sign when you draw.'],
      uses: ['Aiming for game AI: turrets, basketball, catapults.', 'Previewing a throw arc in a game, or checking where a sprinkler jet or a thrown part lands.'],
      interview: [{ q: 'How would you make an enemy hit a moving target with a projectile?', a: 'Predict where the target will be after the flight time, solve the launch angle for that point, and iterate once or twice because the flight time depends on the angle.' },
        { q: 'Why are 30° and 60° launches the same range?', a: 'Range depends on sin(2θ), and sin(60°) = sin(120°). Complementary angles give the same range on flat ground without drag.' }]
    },
    'air-drag': {
      facts: [['Quadratic drag', 'F = ½ · ρ · Cd · A · v², the usual model at everyday speeds'], ['Terminal velocity', 'v = √(m·g / k), where drag equals weight'],
        ['Air density ρ', 'About 1.2 kg/m³ at sea level and room temperature'], ['Linear drag', 'F = b · v, a better model for very small or very slow objects']],
      pitfalls: ['Writing k·v² without a sign: drag must always oppose the velocity, so use k·v·|v|.', 'Big time steps with strong drag can overshoot and flip the velocity sign.',
        'Using the no-air formulas for light objects (a ball, a parcel, a drone): drag changes the answer a lot.'],
      uses: ['Ballistics and sports games (golf, baseball, football).', 'Drone and parcel-drop planning, and checking how fast a dropped part hits the ground.'],
      interview: [{ q: 'An object falls with quadratic drag. What happens if you double its mass?', a: 'Terminal velocity grows by √2 (about 1.41×), because v_t = √(m·g / k).' }]
    },
    'springs': {
      facts: [['Hooke’s law', 'F = −k · x: the pull back is proportional to the stretch'], ['Period', 'T = 2π · √(m / k), independent of amplitude'],
        ['Damping', 'A force −c · v that turns motion energy into heat'], ['Damping ratio', 'ζ = c / (2 · √(k·m)); ζ = 1 returns to rest fastest without overshoot']],
      pitfalls: ['Explicit Euler on a spring slowly adds energy, so the swing grows. Use semi-implicit Euler or Verlet.', 'Very stiff springs need a small dt, or the simulation explodes.',
        'Forgetting the minus sign: the force then pushes away from rest and the block flies off.'],
      uses: ['Smooth camera follow and UI spring animations.', 'Cloth, ropes, hair and soft bodies as networks of springs.', 'Car suspension and vibration models in engineering tools.'],
      interview: [{ q: 'How would you make a UI panel slide in with a slight bounce?', a: 'Animate it with a damped spring toward the target position, with a damping ratio a little below 1 so it overshoots once and settles.' },
        { q: 'Why does a spring simulation gain energy over time?', a: 'Usually because of explicit Euler integration, which adds energy each step. Semi-implicit Euler or Verlet keep the energy bounded.' }]
    }
  });
})();
