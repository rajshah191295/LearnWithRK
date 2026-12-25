/* Physics for Programmers track: Advanced lessons (level 'adv'): integrators, collisions, waves.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * The numbers on stage are computed below with the same loop as the code panel; a check throws if they drift.
 * Every step paints its full end state (P.paint shows exactly the listed items), so jumping lands on the
 * same picture as playback. Uses window.TPHYS from core.js. Every class and id starts with tphysicspro-.
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, P = window.TPHYS, f = P.f, S = [];

  /* ======================= 1. Choosing an integrator ======================= */
  var IN = 'tphysicspro-in-';
  var IN_DT = 0.1, IN_N = 200;
  var inStep = {
    euler: function (x, v) { return [x + v * IN_DT, v - x * IN_DT]; },
    semi: function (x, v) { v = v - x * IN_DT; return [x + v * IN_DT, v]; },
    verlet: function (x, v) { var a = -x; x = x + v * IN_DT + 0.5 * a * IN_DT * IN_DT; v = v + 0.5 * (a + -x) * IN_DT; return [x, v]; },
    rk4: function (x, v) {
      var h = IN_DT, k1 = [v, -x], k2 = [v + h / 2 * k1[1], -(x + h / 2 * k1[0])], k3 = [v + h / 2 * k2[1], -(x + h / 2 * k2[0])], k4 = [v + h * k3[1], -(x + h * k3[0])];
      return [x + h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), v + h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
    }
  };
  var inRun = function (name) {
    var x = 1, v = 0, xs = [[0, 1]], es = [[0, 0.5]], emin = 0.5, emax = 0.5;
    for (var i = 1; i <= IN_N; i++) {
      var r = inStep[name](x, v); x = r[0]; v = r[1];
      var e = 0.5 * v * v + 0.5 * x * x; emin = Math.min(emin, e); emax = Math.max(emax, e);
      xs.push([i * IN_DT, x]); es.push([i * IN_DT, e]);
    }
    return { xs: xs, es: es, e: es[IN_N][1], emin: emin, emax: emax };
  };
  var IN_R = { euler: inRun('euler'), semi: inRun('semi'), verlet: inRun('verlet'), rk4: inRun('rk4') };
  P.check(f(IN_R.euler.e, 3) === '3.658' && f(IN_R.semi.e, 3) === '0.484' && f(IN_R.verlet.e, 3) === '0.499' && f(IN_R.semi.emin, 3) === '0.476' &&
    f(IN_R.semi.emax, 3) === '0.526' && IN_R.verlet.emin > 0.5 * 0.997 && f(IN_R.rk4.e, 5) === '0.50000' && f(Math.pow(1.01, 200), 1) === '7.3' &&
    f(IN_R.euler.e / 0.5, 1) === '7.3' && f(Math.max.apply(null, IN_R.euler.xs.map(function (p) { return Math.abs(p[1]); })), 1) === '2.6', 'integrators');
  var IN_MX = P.map(60, 58, 430, 150, 0, 20, -3, 3);
  var IN_ME = P.map(60, 268, 430, 96, 0, 20, 0, 4);
  var IN_EX = P.range(201).map(function (k) { var t = k * IN_DT; return [t, Math.cos(t)]; });
  var inThin = function (pts) { return pts.filter(function (p, k) { return k % 2 === 0; }); };
  var inCard = function (a, shown) {
    var row = function (name, id) { a.text(IN + id, shown.indexOf(name) >= 0 ? f(IN_R[name].e, 3) : '–'); };
    row('euler', 'ce'); row('semi', 'cs'); row('verlet', 'cv'); row('rk4', 'cr');
  };

  S.push({
    level: 'adv', id: 'integrators', title: 'Choosing an Integrator', pillar: 'Numerics', file: 'integrators.py',
    tag: 'Same physics, different update rule: one integrator <b>invents energy</b>, another keeps it for millions of steps. An energy check tells them apart.',
    code: [
      '# test bench: m = k = 1, x0 = 1',
      '# exact answer: x(t) = cos(t)',
      'dt, n = 0.1, 200          # 20 s',
      'def euler(x, v):',
      '    return x + v*dt, v - x*dt',
      '# energy grows x(1 + dt**2) a step',
      'def semi(x, v):',
      '    v = v - x*dt          # v first',
      '    return x + v*dt, v',
      'def verlet(x, v):',
      '    a = -x',
      '    x = x + v*dt + 0.5*a*dt*dt',
      '    v = v + 0.5*(a + -x)*dt',
      '    return x, v',
      'def energy(x, v):',
      '    return 0.5*v*v + 0.5*x*x',
      'for step in (euler, semi, verlet):',
      '    x, v = 1.0, 0.0',
      '    for _ in range(n):',
      '        x, v = step(x, v)',
      '    print(round(energy(x, v), 3))',
      '# 3.658 | 0.484 | 0.499'
    ].join('\n'),
    html: LL.svg(
      P.axes(IN + 'ax', IN_MX, { xt: [0, 5, 10, 15, 20], yt: [-2, 0, 2], xl: 't (s)', yl: 'x (m)', zero: true, base: -3 }) +
      P.path(IN + 'xx', IN_EX, IN_MX, 'green thin dash') +
      P.path(IN + 'xe', inThin(IN_R.euler.xs), IN_MX, 'red thin') +
      P.path(IN + 'xs', inThin(IN_R.semi.xs), IN_MX, 'blue thin') +
      P.path(IN + 'xv', inThin(IN_R.verlet.xs), IN_MX, 'purple thin') +
      P.axes(IN + 'axe', IN_ME, { xt: [0, 5, 10, 15, 20], yt: [0, 1, 2, 3, 4], xl: 't (s)', yl: 'energy (J)' }) +
      P.path(IN + 'ee', inThin(IN_R.euler.es), IN_ME, 'red') +
      P.path(IN + 'es', inThin(IN_R.semi.es), IN_ME, 'blue') +
      P.path(IN + 'ev', inThin(IN_R.verlet.es), IN_ME, 'purple thin')
    ) +
    P.card(IN + 'cd', 545, 44, 235, 'Energy after 200 steps (start 0.500 J)', [['Explicit Euler', IN + 'ce'], ['Semi-implicit', IN + 'cs'], ['Velocity Verlet', IN + 'cv'], ['RK4', IN + 'cr']], 'purple') +
    P.note(IN + 'n', 545, 250, 235) +
    P.moral(IN + 'moral', 'Pick the integrator for the job; test it with an energy check'),
    steps: [
      { line: [0, 1, 2], say: 'A test bench: a spring with m = 1 and k = 1, pulled to x = 1. The exact answer is <b>x = cos t</b> (green dashes), the same swing forever. We step it with dt = 0.1 for 200 steps.', run: function (a) {
        P.paint(a, IN, 'ax xx cd');
        inCard(a, []);
      }, wait: 3800 },
      { line: [3, 4], say: '<b>Explicit Euler</b> updates x and v both from the <b>old</b> values. After 200 steps the swing has grown from 1.0 to about <b>2.6</b>: the spring gains energy from nowhere.', run: function (a) {
        P.paint(a, IN, 'ax xx xe cd n');
        inCard(a, []);
        P.say(a, IN + 'n', 'red', 'Red: explicit Euler.<br>A real spring never swings wider on its own.');
      }, wait: 3800 },
      { line: [5, 14, 15], say: 'Track the total energy ½·v² + ½·x². With explicit Euler it grows by exactly <b>1%</b> every step, a factor (1 + dt²), so after 200 steps it is <b>7.3×</b> the start.', run: function (a) {
        P.paint(a, IN, 'ax xx xe axe ee cd n');
        inCard(a, ['euler']);
        P.say(a, IN + 'n', 'red', '0.5 × 1.01²⁰⁰ = <b>3.658 J</b>.<br>An energy plot finds this bug in seconds.');
      }, wait: 3800 },
      { line: [6, 7, 8], say: '<b>Semi-implicit Euler</b> changes one thing: update v first, then move x with the <b>new</b> v. Same cost, and the swing stays the same size.', run: function (a) {
        P.paint(a, IN, 'ax xx xe xs axe ee cd n');
        inCard(a, ['euler']);
        P.say(a, IN + 'n', 'blue', 'Blue: semi-implicit Euler, on top of the exact curve, slightly ahead in time.');
      }, wait: 3600 },
      { line: [7], say: 'Its energy wobbles a little, between 0.476 and 0.526 J, but it never <b>drifts</b>. Integrators with this property are called symplectic.', run: function (a) {
        P.paint(a, IN, 'ax xx xe xs axe ee es cd n');
        inCard(a, ['euler', 'semi']);
        P.say(a, IN + 'n', 'blue', 'Wobble ±5%, no drift.<br>Run it for a million steps and it still swings at the same size.');
      }, wait: 3600 },
      { line: [9, 10, 11, 12, 13], say: '<b>Velocity Verlet</b> uses the average of the old and new acceleration. With the force cached, it still needs one force call per step, and the energy stays within <b>0.3%</b>.', run: function (a) {
        P.paint(a, IN, 'ax xx xe xs xv axe ee es ev cd n');
        inCard(a, ['euler', 'semi', 'verlet']);
        P.say(a, IN + 'n', 'purple', 'Purple: Verlet. The standard in molecular dynamics and orbit simulations.');
      }, wait: 3800 },
      { line: [16, 17, 18, 19, 20, 21], say: '<b>RK4</b> takes four force samples per step and is very accurate over short runs: 0.50000 J here. It is not symplectic, so over very long runs its energy slowly drifts.', run: function (a) {
        P.paint(a, IN, 'ax xx xs xv axe ee es ev cd n');
        inCard(a, ['euler', 'semi', 'verlet', 'rk4']);
        P.say(a, IN + 'n', 'amber', 'Force calls per step: Euler 1, semi-implicit 1, Verlet 1 (cached), <b>RK4 4</b>.');
      }, wait: 3800 },
      { line: [2], say: 'How to choose: games use <b>semi-implicit Euler</b> or Verlet (cheap, stable). Orbits and molecules use <b>Verlet</b> (long runs). Engineering tools use <b>RK4</b> or adaptive solvers that shrink dt when needed.', run: function (a) {
        P.paint(a, IN, 'ax xx xs xv axe es ev cd n');
        inCard(a, ['euler', 'semi', 'verlet', 'rk4']);
        P.say(a, IN + 'n', 'green', 'Whatever you pick: plot the energy, halve dt, and compare. A test beats a guess.');
      }, wait: 4000 },
      { line: [14, 15], say: 'Pick the integrator for the job; test it with an energy check.', run: function (a) {
        P.paint(a, IN, 'ax xx xs xv axe es ev cd n moral');
        inCard(a, ['euler', 'semi', 'verlet', 'rk4']);
        P.say(a, IN + 'n', 'green', 'Whatever you pick: plot the energy, halve dt, and compare. A test beats a guess.');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Collisions and momentum ======================= */
  var CO = 'tphysicspro-co-';
  var CO_M1 = 2, CO_V1 = 3, CO_M2 = 1, CO_V2 = 0, CO_E = 0.5;
  var CO_U1 = (CO_M1 - CO_M2) / (CO_M1 + CO_M2) * CO_V1 + 2 * CO_M2 / (CO_M1 + CO_M2) * CO_V2;
  var CO_U2 = 2 * CO_M1 / (CO_M1 + CO_M2) * CO_V1 + (CO_M2 - CO_M1) / (CO_M1 + CO_M2) * CO_V2;
  var CO_P = CO_M1 * CO_V1 + CO_M2 * CO_V2;
  var CO_W1 = (CO_P - CO_M2 * CO_E * (CO_V1 - CO_V2)) / (CO_M1 + CO_M2), CO_W2 = (CO_P + CO_M1 * CO_E * (CO_V1 - CO_V2)) / (CO_M1 + CO_M2);
  var coKE = function (u1, u2) { return 0.5 * CO_M1 * u1 * u1 + 0.5 * CO_M2 * u2 * u2; };
  var CO_STEP = 50 / 60, CO_SUB = Math.ceil(CO_STEP / 0.1);
  P.check(CO_U1 === 1 && CO_U2 === 4 && CO_P === 6 && CO_M1 * CO_U1 + CO_M2 * CO_U2 === 6 && coKE(CO_V1, CO_V2) === 9 && coKE(CO_U1, CO_U2) === 9 &&
    CO_W1 === 1.5 && CO_W2 === 3 && coKE(CO_W1, CO_W2) === 6.75 && CO_P / (CO_M1 + CO_M2) === 2 && f(CO_STEP, 2) === '0.83' && CO_SUB === 9 &&
    f(CO_STEP / CO_SUB, 3) === '0.093', 'collisions');
  var CO_RA = 22, CO_RB = 16, CO_Y = 150, CO_PX = 40;      /* 40 px per metre on the top track */
  var CO_BX = 340, CO_HIT = CO_BX - CO_RA - CO_RB;          /* centre of A at contact */
  var coBalls = function (a, xa, xb, va, vb) {
    P.put(a, CO + 'A', xa, CO_Y - CO_RA, CO_RA); P.put(a, CO + 'B', xb, CO_Y - CO_RB, CO_RB);
    P.aim(a, CO + 'va', xa, CO_Y - 2 * CO_RA - 12, xa + va * 16, CO_Y - 2 * CO_RA - 12);
    P.aim(a, CO + 'vb', xb, CO_Y - 2 * CO_RB - 12, xb + vb * 16, CO_Y - 2 * CO_RB - 12);
    a.move(CO + 'la', xa - 24, CO_Y + 22); a.move(CO + 'lb', xb - 18, CO_Y + 22);
    a.css(CO + 'va', 'opacity', va ? '' : '0'); a.css(CO + 'vb', 'opacity', vb ? '' : '0');
  };
  var coCard = function (a, u1, u2) {
    P.vals(a, { 'tphysicspro-co-c1': f(u1, 1) + ' m/s', 'tphysicspro-co-c2': f(u2, 1) + ' m/s', 'tphysicspro-co-cp': f(CO_M1 * u1 + CO_M2 * u2, 1) + ' kg·m/s', 'tphysicspro-co-ck': f(coKE(u1, u2), 2) + ' J' });
  };
  /* after the hit, balls travel t seconds */
  var coAfter = function (a, u1, u2, t) { coBalls(a, CO_HIT + u1 * t * CO_PX, CO_BX + u2 * t * CO_PX, u1, u2); };
  /* tunnelling lane: 100 px per metre, wall 0.1 m thick */
  var CO_TX0 = 70, CO_WALL = 420, CO_TY = 310;
  var CO_FR = P.range(6).map(function (k) { return CO_TX0 + k * CO_STEP * 100; });
  var CO_SB = P.range(60).map(function (k) { return CO_TX0 + k * CO_STEP / CO_SUB * 100; }).filter(function (x) { return x <= CO_WALL - 4; });
  P.check(CO_FR.every(function (x) { return x + 6 < CO_WALL || x - 6 > CO_WALL + 10; }), 'collisions tunnel');

  S.push({
    level: 'adv', id: 'collisions', title: 'Collisions and Momentum', pillar: 'Collisions', file: 'collide.py',
    tag: 'Detect the overlap, then respond: <b>momentum</b> is always conserved, energy only in a perfectly elastic hit, and fast objects can <b>tunnel</b>.',
    code: [
      'm1, v1 = 2.0, 3.0      # ball A',
      'm2, v2 = 1.0, 0.0      # ball B',
      'def touching(x1, x2, r1, r2):',
      '    return abs(x2 - x1) <= r1 + r2',
      '# elastic hit, B at rest:',
      'u1 = (m1 - m2) / (m1 + m2) * v1',
      'u2 = 2 * m1 / (m1 + m2) * v1',
      'print(u1, u2)          # 1.0 4.0',
      'p = m1*v1 + m2*v2      # 6.0',
      'e = 0.5                # restitution',
      'w1 = (p - m2*e*(v1-v2)) / (m1+m2)',
      'w2 = (p + m1*e*(v1-v2)) / (m1+m2)',
      'print(w1, w2)          # 1.5 3.0',
      '# tunnelling: 50 m/s, wall 0.1 m',
      'step = 50 * (1 / 60)   # 0.83 m!',
      '# fix: substeps shorter than the wall',
      'import math',
      'n = math.ceil(step / 0.1)  # 9',
      'print(step / n)        # 0.093 m'
    ].join('\n'),
    html: LL.svg(
      P.seg(CO + 'trk', 40, CO_Y, 520, CO_Y) +
      P.vec(CO + 'va', 0, 0, 1, 0, 'blue') + P.vec(CO + 'vb', 0, 0, 1, 0, 'amber') +
      P.seg(CO + 'gap', CO_HIT, CO_Y + 14, CO_BX, CO_Y + 14, 'red') +
      P.seg(CO + 'lane', 40, CO_TY, 520, CO_TY) +
      CO_FR.map(function (x, k) { return P.dot(CO + 'f' + k, x, CO_TY - 7, 6, 'red'); }).join('') +
      CO_SB.map(function (x, k) { return P.dot(CO + 's' + k, x, CO_TY - 7, 3, 'green'); }).join('')
    ) +
    P.ball(CO + 'A', 100, CO_Y - CO_RA, CO_RA, 'blue') + P.ball(CO + 'B', CO_BX, CO_Y - CO_RB, CO_RB, 'amber') +
    P.label(CO + 'la', 70, CO_Y + 22, '<b>A</b> 2 kg') + P.label(CO + 'lb', CO_BX - 16, CO_Y + 22, '<b>B</b> 1 kg') +
    I(CO + 'wall', CO_WALL, CO_TY - 46, '', { w: 10, h: 46, cls: 'tphysicspro-wall hidden' }) +
    P.label(CO + 'lt', 40, CO_TY - 70, '<b>50 m/s</b> · one dot per frame (1/60 s) · wall 0.1 m') +
    P.card(CO + 'cd', 545, 44, 235, 'Velocities and totals', [['Ball A', CO + 'c1'], ['Ball B', CO + 'c2'], ['Momentum', CO + 'cp'], ['Kinetic energy', CO + 'ck']], 'blue') +
    P.note(CO + 'n', 545, 238, 235) +
    P.moral(CO + 'moral', 'Momentum is always conserved; check often enough to see the hit'),
    steps: [
      { line: [0, 1], say: 'Ball A (2 kg) rolls at <b>3 m/s</b> toward ball B (1 kg), which is at rest. Momentum is p = m · v: A carries <b>6 kg·m/s</b>, B carries 0.', run: function (a) {
        P.paint(a, CO, 'trk A B la lb va vb cd');
        coBalls(a, 100, CO_BX, CO_V1, 0); coCard(a, CO_V1, CO_V2);
      }, wait: 3600 },
      { line: [2, 3], say: 'Each tick the engine checks for overlap: if the distance between the centres is at most the sum of the radii, the balls <b>touch</b> and we must respond.', run: function (a) {
        P.paint(a, CO, 'trk A B la lb va vb cd n gap');
        coBalls(a, CO_HIT, CO_BX, CO_V1, 0); coCard(a, CO_V1, CO_V2);
        P.say(a, CO + 'n', 'red', '|x2 − x1| ≤ r1 + r2 → contact.<br>Circles and spheres are the cheapest shapes to test.');
      }, wait: 3600 },
      { line: [4, 5, 6, 7], say: 'For a perfectly elastic hit, the formulas give A: <b>1 m/s</b> and B: <b>4 m/s</b>. The light ball shoots off faster than the heavy one arrived.', run: function (a) {
        P.paint(a, CO, 'trk A B la lb va vb cd n');
        coAfter(a, CO_U1, CO_U2, 0);
        a.later(300, function () { coAfter(a, CO_U1, CO_U2, 0.9); });
        coCard(a, CO_U1, CO_U2);
        P.say(a, CO + 'n', 'blue', 'Heavy hits light: both move on, the light one faster. Light hits heavy: the light one bounces back.');
      }, wait: 3800 },
      { line: [8], say: 'Check the books. Momentum: before 6, after 2·1 + 1·4 = <b>6</b>. Kinetic energy: before 9 J, after 1 + 8 = <b>9 J</b>. Both are conserved.', run: function (a) {
        P.paint(a, CO, 'trk A B la lb va vb cd n');
        coAfter(a, CO_U1, CO_U2, 0.9); coCard(a, CO_U1, CO_U2);
        P.say(a, CO + 'n', 'green', 'A good unit test for a physics engine: total momentum before = after, to rounding.');
      }, wait: 3800 },
      { line: [9, 10, 11, 12], say: 'Real objects lose energy to heat and sound. With restitution <b>e = 0.5</b>, A leaves at 1.5 m/s and B at 3.0 m/s. Momentum is still 6, but kinetic energy falls to <b>6.75 J</b>.', run: function (a) {
        P.paint(a, CO, 'trk A B la lb va vb cd n');
        coAfter(a, CO_W1, CO_W2, 0.9); coCard(a, CO_W1, CO_W2);
        P.say(a, CO + 'n', 'amber', 'e = speed apart / speed together.<br>(3.0 − 1.5) / 3 = <b>0.5</b>');
      }, wait: 3800 },
      { line: [9], say: 'At e = 0 the balls stick together and move at <b>2 m/s</b>. Momentum is conserved in every collision; kinetic energy only when e = 1.', run: function (a) {
        P.paint(a, CO, 'trk A B la lb va vb cd n');
        coAfter(a, 2, 2, 0.9); coCard(a, 2, 2);
        P.say(a, CO + 'n', 'amber', 'e = 1: superballs, billiard balls (almost).<br>e = 0: clay, car crashes with crumple zones.');
      }, wait: 3600 },
      { line: [13, 14], say: 'A fast object can <b>tunnel</b>. At 50 m/s and 60 fps it moves 0.83 m per frame, so it is never inside a 0.1 m wall when the check runs, and it passes straight through.', run: function (a) {
        P.paint(a, CO, 'cd n lane wall lt ' + CO_FR.map(function (x, k) { return 'f' + k; }).join(' '));
        coCard(a, 2, 2);
        P.say(a, CO + 'n', 'red', 'Before the wall: no overlap.<br>After the wall: no overlap.<br>The hit is <b>missed</b>.');
      }, wait: 3800 },
      { line: [15, 16, 17, 18], say: 'Fixes: split the frame into <b>substeps</b> shorter than the wall (here 9, each 0.093 m), or use a <b>swept test</b> along the whole path. Engines call this continuous collision detection.', run: function (a) {
        P.paint(a, CO, 'cd n lane wall lt f0 f1 f2 f3 f4 ' + CO_SB.map(function (x, k) { return 's' + k; }).join(' '));
        coCard(a, 2, 2);
        P.say(a, CO + 'n', 'green', 'Substeps cost more CPU, so engines usually turn on swept tests only for fast, small objects such as bullets.');
      }, wait: 4000 },
      { line: [8, 17], say: 'Momentum is always conserved; check often enough to see the hit.', run: function (a) {
        P.paint(a, CO, 'cd n lane wall lt f0 f1 f2 f3 f4 moral ' + CO_SB.map(function (x, k) { return 's' + k; }).join(' '));
        coCard(a, 2, 2);
        P.say(a, CO + 'n', 'green', 'Substeps cost more CPU, so engines usually turn on swept tests only for fast, small objects such as bullets.');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Waves on a string ======================= */
  var WV = 'tphysicspro-wv-';
  var WV_N = 81, WV_L = 1, WV_DX = WV_L / (WV_N - 1), WV_C = 10;
  var wvBump = function (x) { return 0.1 * Math.exp(-Math.pow((x - 0.2) / 0.05, 2)); };
  /* run the string for `steps` steps with Courant number cn; returns heights and the first step where |y| > 0.3 */
  var wvSim = function (cn, steps) {
    var dt = cn * WV_DX / WV_C, c2 = cn * cn, y = [], yo = [], blow = -1;
    for (var i = 0; i < WV_N; i++) { y.push(wvBump(i * WV_DX)); yo.push(wvBump(i * WV_DX + WV_C * dt)); }
    y[0] = y[WV_N - 1] = yo[0] = yo[WV_N - 1] = 0;
    for (var n = 1; n <= steps; n++) {
      var nw = [];
      for (var j = 0; j < WV_N; j++) nw.push(j === 0 || j === WV_N - 1 ? 0 : 2 * y[j] - yo[j] + c2 * (y[j - 1] - 2 * y[j] + y[j + 1]));
      yo = y; y = nw;
      if (blow < 0 && y.some(function (v) { return Math.abs(v) > 0.3; })) blow = n;
    }
    return { y: y, blow: blow };
  };
  var wvPeak = function (y) { var b = 0; y.forEach(function (v, i) { if (Math.abs(v) > Math.abs(y[b])) b = i; }); return [b * WV_DX, y[b]]; };
  var WV_SNAP = [0, 30, 60, 90, 120].map(function (n) { return wvSim(0.8, n).y; });
  var WV_BAD = wvSim(1.1, 40);
  var WV_BADSHOW = wvSim(1.1, WV_BAD.blow).y;
  var WV_PK = WV_SNAP.map(wvPeak);
  P.check(WV_DX === 0.0125 && f(0.8 * WV_DX / WV_C, 6) === '0.001000' && f(WV_PK[1][0], 2) === '0.50' && f(WV_PK[2][0], 2) === '0.80' && f(WV_PK[3][0], 2) === '0.90' &&
    WV_PK[3][1] < -0.09 && f(WV_PK[4][0], 1) === '0.6' && WV_PK[4][1] < -0.09 && WV_PK[1][1] > 0.09 && WV_BAD.blow >= 22 && WV_BAD.blow <= 28 &&
    WV_C / (2 * WV_L) === 5, 'waves');
  var WV_M = P.map(60, 70, 430, 150, 0, 1, -0.12, 0.12);
  var wvPts = function (y) { return y.map(function (v, i) { return [i * WV_DX, Math.max(-0.12, Math.min(0.12, v))]; }); };
  var WV_MODE = [1, 2, 3].map(function (n) { return P.range(81).map(function (i) { var x = i / 80; return [x, 0.1 * Math.sin(n * Math.PI * x)]; }); });
  /* stencil diagram, lower left */
  var WV_SX = [160, 240, 320], WV_ST = [350, 300, 250];
  var wvCard = function (a, cn) {
    var dt = cn * WV_DX / WV_C;
    P.vals(a, { 'tphysicspro-wv-cx': '0.0125 m', 'tphysicspro-wv-cc': '10 m/s', 'tphysicspro-wv-ct': f(dt * 1000, 3) + ' ms', 'tphysicspro-wv-cn': f(cn, 1) });
    P.tone(a, WV + 'cn', cn > 1 ? 'red' : '');
  };

  S.push({
    level: 'adv', id: 'waves', title: 'Waves on a String', pillar: 'Waves', file: 'string.py',
    tag: 'Store a string as many points; each point only listens to its <b>neighbours</b>, and a travelling wave appears. Keep the <b>Courant number</b> at or below 1.',
    code: [
      'N, L = 81, 1.0           # points, m',
      'dx = L / (N - 1)         # 0.0125 m',
      'c = 10.0                 # wave speed',
      'dt = 0.8 * dx / c        # C = 0.8',
      'C2 = (c * dt / dx) ** 2',
      '# bump(x): a smooth hump at 0.2 m',
      'y = [bump(i*dx) for i in range(N)]',
      'yo = [bump(i*dx + c*dt)',
      '      for i in range(N)]  # -> right',
      'def step(y, yo):',
      '    nw = [0.0] * N      # ends fixed',
      '    for i in range(1, N - 1):',
      '        d = y[i-1] - 2*y[i] + y[i+1]',
      '        nw[i] = 2*y[i] - yo[i] + C2*d',
      '    return nw, y',
      'for _ in range(30):      # 0.03 s',
      '    y, yo = step(y, yo)',
      '# the bump moved c * 0.03 = 0.3 m',
      '# C = 1.1 -> explodes in ~25 steps',
      'f1 = c / (2 * L)         # 5.0 Hz'
    ].join('\n'),
    html: LL.svg(
      P.axes(WV + 'ax', WV_M, { xt: [0, 0.25, 0.5, 0.75, 1], xd: 2, yt: [-0.1, 0, 0.1], yd: 1, xl: 'x (m)', yl: 'y (m)', zero: true, base: -0.12 }) +
      P.path(WV + 's0', wvPts(WV_SNAP[0]), WV_M, 'blue') +
      P.path(WV + 's1', wvPts(WV_SNAP[1]), WV_M, 'blue thin') +
      P.path(WV + 's2', wvPts(WV_SNAP[2]), WV_M, 'blue thin') +
      P.path(WV + 's3', wvPts(WV_SNAP[3]), WV_M, 'purple thin') +
      P.path(WV + 's4', wvPts(WV_SNAP[4]), WV_M, 'purple') +
      P.path(WV + 'bad', wvPts(WV_BADSHOW), WV_M, 'red thin') +
      P.path(WV + 'm1', WV_MODE[0], WV_M, 'blue') + P.path(WV + 'm2', WV_MODE[1], WV_M, 'green') + P.path(WV + 'm3', WV_MODE[2], WV_M, 'amber thin') +
      P.stext(WV + 't1', WV_M.x(0.5), WV_M.y(0.1) - 8, '0.03 s', 'blue', 'middle') +
      P.stext(WV + 't2', WV_M.x(0.8), WV_M.y(0.1) - 8, '0.06 s', 'blue', 'middle') +
      P.stext(WV + 't4', WV_M.x(0.6), WV_M.y(-0.1) + 16, '0.12 s', 'purple', 'middle') +
      /* stencil: row n-1 (one dot), row n (three dots), row n+1 (one new dot) */
      P.dot(WV + 'p0', WV_SX[1], WV_ST[0], 9, 'gray') +
      P.dot(WV + 'p1', WV_SX[0], WV_ST[1], 9, 'blue') + P.dot(WV + 'p2', WV_SX[1], WV_ST[1], 9, 'blue') + P.dot(WV + 'p3', WV_SX[2], WV_ST[1], 9, 'blue') +
      P.dot(WV + 'p4', WV_SX[1], WV_ST[2], 10, 'green') +
      P.vec(WV + 'q0', WV_SX[1], WV_ST[0] - 11, WV_SX[1], WV_ST[2] + 13, 'gray') +
      P.vec(WV + 'q1', WV_SX[0] + 8, WV_ST[1] - 8, WV_SX[1] - 8, WV_ST[2] + 9, 'blue') +
      P.vec(WV + 'q2', WV_SX[2] - 8, WV_ST[1] - 8, WV_SX[1] + 8, WV_ST[2] + 9, 'blue')
    ) +
    P.label(WV + 'r0', 360, WV_ST[0] - 8, 'step n − 1 (y_old)') +
    P.label(WV + 'r1', 360, WV_ST[1] - 8, 'step n: i − 1, i, i + 1') +
    P.label(WV + 'r2', 360, WV_ST[2] - 8, '<b>step n + 1: new y[i]</b>') +
    P.card(WV + 'cd', 545, 44, 235, 'Grid', [['dx', WV + 'cx'], ['Wave speed c', WV + 'cc'], ['dt', WV + 'ct'], ['Courant C', WV + 'cn']], 'blue') +
    P.note(WV + 'n', 545, 238, 235) +
    P.moral(WV + 'moral', 'Neighbours talk to neighbours; keep C ≤ 1'),
    steps: [
      { line: [0, 1, 5, 6], say: 'A string 1 m long is stored as <b>81 heights</b>, one every 1.25 cm. A small bump sits near the left end; both ends are tied down.', run: function (a) {
        P.paint(a, WV, 'ax s0 cd');
        wvCard(a, 0.8);
      }, wait: 3400 },
      { line: [9, 10, 11, 12, 13, 14], say: 'Each point’s next height depends only on its own last two heights and its <b>two neighbours</b>: if it sits higher than the average of its neighbours, it is pulled down.', run: function (a) {
        P.paint(a, WV, 'ax s0 cd n p0 p1 p2 p3 p4 q0 q1 q2 r0 r1 r2');
        wvCard(a, 0.8);
        P.say(a, WV + 'n', 'blue', 'd = y[i−1] − 2·y[i] + y[i+1] measures how <b>bent</b> the string is at i. More bend, more pull.');
      }, wait: 4000 },
      { line: [15, 16, 17], say: 'Run the loop and the bump <b>travels</b>: about 0.3 m every 0.03 s (30 steps), which is the wave speed c = 10 m/s. No point moves sideways; only the shape moves.', run: function (a) {
        P.paint(a, WV, 'ax s0 cd n s1 s2 t1 t2');
        wvCard(a, 0.8);
        P.say(a, WV + 'n', 'blue', '0 s: 0.2 m · 0.03 s: 0.5 m · 0.06 s: 0.8 m');
      }, wait: 3800 },
      { line: [10], say: 'At the fixed end the bump <b>reflects upside down</b>, because the end point can never move. At 0.12 s it is heading back, inverted, at 0.6 m.', run: function (a) {
        P.paint(a, WV, 'ax s0 cd n s1 s2 s3 s4 t1 t2 t4');
        wvCard(a, 0.8);
        P.say(a, WV + 'n', 'purple', 'Fixed end → inverted echo.<br>A free end would reflect it the right way up.');
      }, wait: 3800 },
      { line: [3, 4], say: 'The key number is the <b>Courant number</b> C = c · dt / dx. In one step, the wave must not travel further than one grid cell, so C must be at most 1.', run: function (a) {
        P.paint(a, WV, 'ax s0 cd n s4');
        wvCard(a, 0.8);
        a.flash(WV + 'cn');
        P.say(a, WV + 'n', 'green', 'C = 10 × 0.001 / 0.0125 = <b>0.8</b> ✓<br>Halve dx → you must also halve dt.');
      }, wait: 3800 },
      { line: [18], say: 'Pick a dt that makes C = 1.1 and the simulation <b>explodes</b> within about 25 steps: tiny rounding errors grow more than 2× every step.', run: function (a) {
        P.paint(a, WV, 'ax cd n bad');
        wvCard(a, 1.1);
        P.say(a, WV + 'n', 'red', 'C = 1.1: zig-zag noise appears and blows up. The cure is a smaller dt, not more decimals.');
      }, wait: 3800 },
      { line: [19], say: 'Shake the string at the right frequencies and you get <b>standing waves</b>: f = n · c / (2L) gives 5, 10 and 15 Hz for this string.', run: function (a) {
        P.paint(a, WV, 'ax cd n m1 m2 m3');
        wvCard(a, 0.8);
        P.say(a, WV + 'n', 'amber', 'Blue n = 1: 5 Hz · green n = 2: 10 Hz · amber n = 3: 15 Hz. Guitar strings and organ pipes work this way.');
      }, wait: 3800 },
      { line: [19], say: 'Every wave obeys <b>v = f · λ</b>. The first mode has wavelength λ = 2 m and f = 5 Hz, so v = 10 m/s. Sound, water waves and light follow the same rule.', run: function (a) {
        P.paint(a, WV, 'ax cd n m1');
        wvCard(a, 0.8);
        P.say(a, WV + 'n', 'blue', 'Half a wavelength fits on the 1 m string, so λ = 2 m.<br>5 Hz × 2 m = <b>10 m/s</b> = c');
      }, wait: 3800 },
      { line: [12, 13], say: 'Neighbours talk to neighbours; keep C ≤ 1.', run: function (a) {
        P.paint(a, WV, 'ax cd n m1 moral');
        wvCard(a, 0.8);
        P.say(a, WV + 'n', 'blue', 'Half a wavelength fits on the 1 m string, so λ = 2 m.<br>5 Hz × 2 m = <b>10 m/s</b> = c');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'integrators': {
      facts: [['Explicit Euler', 'x and v from old values; simple, but adds energy to oscillators'], ['Semi-implicit Euler', 'v first, then x with the new v; symplectic and cheap'],
        ['Velocity Verlet', 'Averages old and new acceleration; second-order accurate and symplectic'], ['RK4', 'Four force samples per step; very accurate short-term, not symplectic']],
      pitfalls: ['Trusting a simulation because it “looks right” for a few seconds. Check energy or another conserved quantity over long runs.',
        'Using RK4 with forces that change suddenly (contacts), where its extra accuracy is wasted.', 'Changing the integrator but keeping a dt that is too large for the stiffest spring.'],
      uses: ['Game engines: semi-implicit Euler for rigid bodies.', 'Molecular dynamics and orbit simulators: Verlet-type integrators.', 'Engineering and science: RK4 or adaptive solvers (for example SciPy’s solve_ivp).'],
      interview: [{ q: 'Your orbit simulation slowly spirals outward. What is the likely cause and fix?', a: 'Explicit Euler is adding energy every step. Switch to a symplectic integrator such as semi-implicit Euler or Verlet, and confirm with an energy plot.' },
        { q: 'Why might a game prefer semi-implicit Euler over RK4?', a: 'It needs one force evaluation per step instead of four, is stable for typical game forces, and handles contacts simply.' }]
    },
    'collisions': {
      facts: [['Momentum', 'p = m · v, conserved in every collision when no outside force acts'], ['Coefficient of restitution', 'e = speed apart / speed together; 1 is elastic, 0 is sticky'],
        ['Broad phase / narrow phase', 'Cheap tests (grids, bounding boxes) find candidate pairs; exact tests check them'], ['Continuous collision detection', 'Checks the swept path between frames to catch fast objects']],
      pitfalls: ['Testing every pair: n objects need n(n − 1)/2 checks. Use a grid or tree to find nearby pairs first.',
        'Resolving velocity but not separating overlapping objects, so they stay stuck inside each other.', 'Thin walls and fast objects at a large dt: tunnelling.'],
      uses: ['Billiards, pinball and sports games.', 'Robot and vehicle simulators, particle systems, crowd simulations.'],
      interview: [{ q: 'A bullet passes through a thin wall in your game. Name two fixes.', a: 'Substep the physics for that object, or use continuous collision detection (a ray or swept-shape test from the old to the new position).' },
        { q: 'What stays the same in an inelastic collision?', a: 'Total momentum. Kinetic energy decreases; the lost part becomes heat, sound or deformation.' }]
    },
    'waves': {
      facts: [['Wave equation', 'Acceleration of each point is proportional to the curvature of the string (c² times it)'], ['Courant number', 'C = c · dt / dx; this explicit scheme is stable only for C ≤ 1'],
        ['Standing wave frequencies', 'f = n · c / (2L) for a string fixed at both ends'], ['v = f · λ', 'Wave speed = frequency × wavelength, for every kind of wave']],
      pitfalls: ['Refining the grid (smaller dx) but keeping dt, which pushes C above 1.', 'Forgetting boundary conditions: the ends must be set every step.',
        'Expecting no error: a discrete grid slightly changes the speed of short waves (numerical dispersion).'],
      uses: ['Water and ripple effects in games, guitar-string sound synthesis.', 'Seismic, acoustic and electromagnetic simulators use the same neighbour stencils.'],
      interview: [{ q: 'You halve dx to get more detail and the wave simulation explodes. Why?', a: 'The Courant number C = c·dt/dx doubled and passed 1. Halve dt as well to keep C ≤ 1.' }]
    }
  });
})();
