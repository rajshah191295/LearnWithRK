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
    level: 'mid', id: 'projectile', title: '放物運動', pillar: '2 次元の運動', file: 'throw.py',
    tag: '2 次元では、x と y は<b>別々の 2 つの 1 次元問題</b>です。重力は vy だけに作用するので、投げたボールは放物線を描きます。',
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
    P.label(PJ + 'tgl', PJ_M.x(30) + 6, PJ_OY - 40, '<b>標的</b> 30 m', 'tphysicspro-tag red') +
    P.card(PJ + 'cd', 545, 44, 235, '20 m/s で発射', [['角度', PJ + 'ca'], ['vx', PJ + 'cx'], ['vy（初期）', PJ + 'cy'], ['飛距離', PJ + 'cr'], ['最高点', PJ + 'cp']], 'blue') +
    P.note(PJ + 'n', 545, 262, 235) +
    P.moral(PJ + 'moral', '運動を x と y に分ける。重力が変えるのは vy だけ'),
    steps: [
      { line: [1, 2], say: 'ボールが <b>20 m/s</b>、上向き 45° で飛び出します。2 次元の速度は 2 つの成分を持ちます：横方向の <b>vx</b> と上方向の <b>vy</b> です。', run: function (a) {
        P.paint(a, PJ, 'ax ball v cd');
        pjBall(a, 0, 0); pjCard(a, 45, false);
      }, wait: 3400 },
      { line: [3, 4, 5], say: '三角関数で発射速度を分解します：vx = 20 · cos 45° = <b>14.14 m/s</b>、vy = 20 · sin 45° = <b>14.14 m/s</b>。', run: function (a) {
        P.paint(a, PJ, 'ax ball v vx vy cd n');
        pjBall(a, 0, 0); pjCard(a, 45, false);
        P.say(a, PJ + 'n', 'blue', '緑：vx = v0 · cos θ<br>赤：vy = v0 · sin θ<br>青：実際の速度（両方を合わせたもの）。');
      }, wait: 3600 },
      { line: [7, 8, 9, 10, 11], say: '毎ティック、重力が変えるのは <b>vy</b> だけです。2 つの影を見てください。緑は一定の 14.14 m/s で滑り、赤は上がって減速し、落ちてきます。', run: function (a) {
        P.paint(a, PJ, 'ax ball sx sy t45 cd n');
        pjBall(a, 0, 0); pjCard(a, 45, false);
        P.say(a, PJ + 'n', 'green', 'x：一定の速さ（レッスン 1 と同じ）。<br>y：投げ上げと落下（レッスン 2 と同じ）。<br>合わせると<b>放物線</b>。');
        pjHops(PJ_S[45]).forEach(function (p, k) { a.later(200 * (k + 1), function () { pjBall(a, p[0], p[1]); }); });
      }, wait: 4000 },
      { line: [13, 14], say: '最高点では、vy が一瞬<b>ゼロ</b>になります。最高点の高さは vy² / (2g) = 14.14² / 19.6 = <b>10.20 m</b>。', run: function (a) {
        P.paint(a, PJ, 'ax ball sx sy t45 cd n pk pkl');
        pjBall(a, PJ_TOP[0], PJ_TOP[1]); pjCard(a, 45, false);
        a.text(PJ + 'cp', '10.20 m');
        P.say(a, PJ + 'n', 'amber', '最高点は約 <b>1.44 s</b>、飛行時間のちょうど半分で、水平に 20.4 m の位置。');
      }, wait: 3600 },
      { line: [12, 15, 16], say: 'ループでは <b>40.73 m</b> で着地し、公式 v0² · sin(2θ) / g では <b>40.82 m</b>。この小さな差は、重力のレッスンで見た時間刻みの誤差です。', run: function (a) {
        var e = pjEnd(PJ_S[45]);
        P.paint(a, PJ, 'ax ball sx sy t45 cd n pk pkl');
        pjBall(a, e[0], 0); pjCard(a, 45, true);
        P.say(a, PJ + 'n', 'blue', 'シミュレーション：2.88 s 後に <b>40.73 m</b><br>公式：2.89 s 後に <b>40.82 m</b>');
      }, wait: 3800 },
      { line: [2], say: '30° と 60° で発射すると、どちらも <b>35.35 m</b> に着地します。角度の和が 90° なので sin(2θ) が同じだからです。60° の方が高く上がり、長く飛びます。', run: function (a) {
        P.paint(a, PJ, 'ax ball t45 t30 t60 cd n');
        pjBall(a, pjEnd(PJ_S[60])[0], 0); pjCard(a, 60, true);
        P.say(a, PJ + 'n', 'purple', '30°：飛距離 35.35 m、最高点 5.10 m<br>60°：飛距離 35.35 m、最高点 15.31 m<br>45°：飛距離 40.82 m');
      }, wait: 3800 },
      { line: [15], say: '平らな地面で空気がなければ、<b>45° が最も遠くまで飛びます</b>。実際の空気抵抗は最適な角度を下げます。次のレッスンで抵抗を加えます。', run: function (a) {
        P.paint(a, PJ, 'ax ball t45 t30 t60 cd n');
        pjBall(a, pjEnd(PJ_S[45])[0], 0); pjCard(a, 45, true);
        a.add(PJ + 't45', 'glow');
        P.say(a, PJ + 'n', 'green', 'sin(2θ) は 2θ = 90° のとき最大 (1.0) なので、θ = <b>45°</b>。');
      }, wait: 3400 },
      { line: [17, 18, 19, 20, 21], say: 'ゲームでは公式を逆に解いて<b>狙い</b>をつけます。20 m/s で 30 m 先の標的に当てるには sin(2θ) = 0.735 を解きます。<b>23.7°</b>（速く低い弾道）と <b>66.3°</b>（高いロブ）の 2 つの角度があります。', run: function (a) {
        P.paint(a, PJ, 'ax ball a1 a2 tg tgl cd n');
        a.rm(PJ + 't45', 'glow');
        pjBall(a, 30, 0); pjCard(a, 23.7, false);
        a.text(PJ + 'cr', '≈ 30 m');
        P.say(a, PJ + 'n', 'green', '低い角度：23.7° · 高い角度：66.3°<br>s &gt; 1 なら解はなく、標的には届きません。');
      }, wait: 4000 },
      { line: [8], say: '運動を x と y に分けましょう。重力が変えるのは vy だけです。', run: function (a) {
        P.paint(a, PJ, 'ax ball a1 a2 tg tgl cd n moral');
        pjBall(a, 30, 0); pjCard(a, 23.7, false);
        a.text(PJ + 'cr', '≈ 30 m');
        P.say(a, PJ + 'n', 'green', '低い角度：23.7° · 高い角度：66.3°<br>s &gt; 1 なら解はなく、標的には届きません。');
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
    level: 'mid', id: 'air-drag', title: '空気抵抗と終端速度', pillar: '力', file: 'drag.py',
    tag: '抗力は<b>速さの 2 乗</b>で増えるので、落下する物体は抗力が重さと等しくなるまで加速します。これが<b>終端速度</b>です。',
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
      P.stext(DG + 'c2l', DG_M.x(10), DG_M.y(DG_VT2) - 8, '2 kg：28.0 m/s', 'purple', 'end') +
      P.stext(DG + 'ndl', DG_M.x(30 / DG_G) + 6, DG_M.y(28), '空気なし', 'gray')
    ) +
    I(DG + 'box', 80, 140, '1 kg', { w: 60, h: 60, cls: 'tphysicspro-box amber hidden' }) +
    P.label(DG + 'lw', 120, 236, '<b>重力</b>', 'tphysicspro-tag purple') +
    P.label(DG + 'ld', 120, 96, '<b>抗力</b>', 'tphysicspro-tag red') +
    P.label(DG + 'cam', 40, 36, 'カメラは荷物を追いかけています') +
    P.ball(DG + 'pt', DG_M.x(0), DG_M.y(0), 6, 'blue') +
    P.card(DG + 'card', 545, 44, 235, 'この速さでの力', [['速さ v', DG + 'cv'], ['重力 m·g', DG + 'cw'], ['抗力 k·v²', DG + 'cd'], ['加速度', DG + 'ca']], 'red') +
    P.note(DG + 'n', 545, 238, 235) +
    P.moral(DG + 'moral', '抗力が重さとつり合うまで速さは増える'),
    steps: [
      { line: [0], say: '架空の企業 Sorabin の配送ドローンが <b>1 kg</b> の荷物を落とします。最初の瞬間にはたらくのは重さだけで、下向きに <b>9.8 N</b> です。', run: function (a) {
        P.paint(a, DG, 'box fw lw cam card');
        dgState(a, 0, 1);
      }, wait: 3400 },
      { line: [1, 3, 4], say: '速くなるにつれて、空気が押し返します。抗力は速さの <b>2 乗</b>で増えます：F = k · v²。10 m/s では 0.025 × 10² = <b>2.5 N</b>。', run: function (a) {
        P.paint(a, DG, 'box fw lw fd ld cam card n');
        dgState(a, 10, 1);
        P.say(a, DG + 'n', 'red', '速さが 2 倍 → 抗力は <b>4×</b>。<br>抗力の向きは常に速度と逆です。');
      }, wait: 3600 },
      { line: [6, 7, 8], say: 'ループは毎ティック<b>合力</b>（重さ − 抗力）を計算します。v が増えると抗力が増え、加速度が小さくなります。', run: function (a) {
        P.paint(a, DG, 'box fw lw fd ld cam card n ax c1 pt');
        dgState(a, 0, 1); dgDot(a, DG_1, 0);
        [1, 2, 3, 4, 5].forEach(function (t, k) { a.later(500 * (k + 1), function () { dgState(a, dgAt(DG_1, t), 1); dgDot(a, DG_1, t); }); });
        P.say(a, DG + 'n', 'blue', '1 s: 9.08 m/s · 2 s: 15.01 m/s<br>3 s: 17.88 m/s · 5 s: <b>19.53 m/s</b>');
      }, wait: 4000 },
      { line: [7], say: '空気がなければ（灰色の破線）、速さは毎秒 9.8 m/s ずつ永遠に増えます。抗力があると、曲線は<b>曲がって</b>平らになります。', run: function (a) {
        P.paint(a, DG, 'box fw lw fd ld cam card n ax c1 pt nd ndl');
        dgState(a, dgAt(DG_1, 5), 1); dgDot(a, DG_1, 5);
        P.say(a, DG + 'n', 'gray', '空気なし、3 s：29.4 m/s<br>抗力あり、3 s：<b>17.88 m/s</b>');
      }, wait: 3600 },
      { line: [12, 13], say: '抗力が重さと等しくなると、速さはもう増えません：k · v² = m · g より <b>v = √(m·g / k) = 19.80 m/s</b>。これが終端速度です。', run: function (a) {
        P.paint(a, DG, 'box fw lw fd ld cam card n ax c1 pt nd ndl vt vtl');
        dgState(a, DG_VT, 1); dgDot(a, DG_1, 10);
        P.say(a, DG + 'n', 'green', '抗力 9.8 N = 重さ 9.8 N<br>合力 0 → 加速度 <b>0</b>。<br>荷物は一定の速さで落ち続けます。');
      }, wait: 3800 },
      { line: [10, 11], say: 'その速さに近づきますが、完全には届きません。5 s 後には 19.53 m/s で、すでに終端速度の約 <b>99%</b> です。', run: function (a) {
        P.paint(a, DG, 'box fw lw fd ld cam card n ax c1 pt nd ndl vt vtl');
        dgState(a, dgAt(DG_1, 5), 1); dgDot(a, DG_1, 5);
        P.say(a, DG + 'n', 'blue', '19.53 / 19.80 = <b>0.986</b><br>目安：数秒で「ほぼ十分」。');
      }, wait: 3600 },
      { line: [14], say: '質量を 2 kg にすると、終端速度は 2× ではなく <b>√2</b> 倍の 28.0 m/s になります。空気中で重いものが速く落ちるのはこのためですが、その差は少しだけです。', run: function (a) {
        P.paint(a, DG, 'box fw lw fd ld cam card n ax c1 pt nd ndl vt vtl c2 c2l');
        a.text(DG + 'box', '2 kg');
        dgState(a, DG_VT2, 2); dgDot(a, DG_2, 10);
        P.say(a, DG + 'n', 'purple', 'v = √(2 × 9.8 / 0.025) = <b>28.0 m/s</b><br>（矢印は半分の縮尺）');
      }, wait: 3800 },
      { line: [2], say: '実際のモデルでは、k = ½ · ρ · Cd · A に<b>空気の密度</b>（海面で約 1.2 kg/m³）、<b>形</b>（抗力係数 Cd）、<b>正面の面積</b> A がまとめられています。', run: function (a) {
        P.paint(a, DG, 'box fw lw fd ld cam card n ax c1 pt nd ndl vt vtl c2 c2l');
        a.text(DG + 'box', '1 kg');
        dgState(a, DG_VT, 1); dgDot(a, DG_1, 10);
        P.say(a, DG + 'n', 'amber', '面積が大きい・形が鈍い → k が大きい → 終端速度が<b>低い</b>。パラシュートの仕組みです。');
      }, wait: 3800 },
      { line: [7], say: '抗力が重さとつり合うまで、速さは増えます。', run: function (a) {
        P.paint(a, DG, 'box fw lw fd ld cam card n ax c1 pt nd ndl vt vtl c2 c2l moral');
        a.text(DG + 'box', '1 kg');
        dgState(a, DG_VT, 1); dgDot(a, DG_1, 10);
        P.say(a, DG + 'n', 'amber', '面積が大きい・形が鈍い → k が大きい → 終端速度が<b>低い</b>。パラシュートの仕組みです。');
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
    level: 'mid', id: 'springs', title: 'ばねと振動', pillar: '振動', file: 'spring.py',
    tag: 'ばねは伸びた分に比例して引き戻します（<b>F = −k·x</b>）。この 1 つのルールで物体は<b>振動</b>します。',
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
    P.label(SP + 'eql', 336, 148, '静止位置 (x = 0)') +
    P.card(SP + 'cd', 545, 44, 235, 'ばね k = 20 N/m', [['位置 x', SP + 'cx'], ['力 −k·x', SP + 'cf'], ['ばねのエネルギー', SP + 'ep'], ['運動エネルギー', SP + 'ek']], 'blue') +
    P.note(SP + 'n', 545, 238, 235) +
    P.moral(SP + 'moral', '静止位置へ引き戻す力さえあれば振動する'),
    steps: [
      { line: [1, 2], say: '<b>0.5 kg</b> のブロックが、ばね定数 <b>k = 20 N/m</b> のばねにつながっています。静止位置では、ばねはどちらにも押しません。', run: function (a) {
        P.paint(a, SP, 'spr wall box eq eql cd');
        a.text(SP + 'box', '0.5 kg');
        spAt(a, 0, 0);
      }, wait: 3400 },
      { line: [3, 4], say: 'フックの法則：<b>F = −k · x</b>。ブロックを右に 0.1 m 引くと、ばねは静止位置に向かって <b>2.0 N</b> で引き戻します。マイナス記号は「逆向き」という意味です。', run: function (a) {
        P.paint(a, SP, 'spr wall box eq eql cd fv n');
        a.text(SP + 'box', '0.5 kg');
        spAt(a, SP_X0, 0);
        P.say(a, SP + 'n', 'red', '遠くへ引くほど → 引き戻す力が強い。<br>左に押す (x &lt; 0) → 力は右向き。');
      }, wait: 3600 },
      { line: [6, 7, 8, 9, 10], say: '手を離します。力がブロックを静止位置へ加速させ、ブロックは<b>行き過ぎ</b>、ばねがまた引き戻します。これが振動です。', run: function (a) {
        P.paint(a, SP, 'spr wall box eq eql cd fv n ax ca');
        a.text(SP + 'box', '0.5 kg');
        spAt(a, SP_X0, 0);
        spPlay(a, SP_A, SP_M, 1.0);
        P.say(a, SP + 'n', 'blue', '下のグラフは 3 s 間の x：1 つのルールから生まれた滑らかな波です。');
      }, wait: 4200 },
      { line: [11, 12], say: '1 往復にかかる時間は <b>T = 2π · √(m / k) = 0.99 s</b>。質量とばね定数で決まり、どれだけ引いたかには<b>依存しません</b>。', run: function (a) {
        P.paint(a, SP, 'spr wall box eq eql cd fv n ax ca tm');
        a.text(SP + 'box', '0.5 kg');
        spAt(a, SP_X0, 0);
        P.say(a, SP + 'n', 'green', '緑の線 = 1 周期、0.99 s。<br>0.05 m だけ引いても振れ幅が小さくなるだけで、周期は<b>同じ</b>。');
      }, wait: 3600 },
      { line: [1, 11], say: 'ブロックを 4× 重く（2 kg）すると、周期は 2 倍の <b>1.99 s</b> になります。T は質量の<b>平方根</b>に比例するからです。', run: function (a) {
        P.paint(a, SP, 'spr wall box eq eql cd fv n ax ca ch tm');
        a.text(SP + 'box', '2 kg');
        spAt(a, SP_X0, 0, 2);
        P.say(a, SP + 'n', 'purple', '0.5 kg：0.99 s<br>2 kg：<b>1.99 s</b>（紫）<br>硬いばね → 速い振動。');
      }, wait: 3600 },
      { line: [13, 14], say: 'エネルギーは、ばね（½ · k · x²）と運動（½ · m · v²）の間を行き来します。合計は <b>0.10 J</b> のまま、最高速度は中央で <b>0.63 m/s</b> です。', run: function (a) {
        P.paint(a, SP, 'spr wall box eq eql cd fv n ax ca');
        a.text(SP + 'box', '0.5 kg');
        spAt(a, 0, -SP_VMAX);
        P.say(a, SP + 'n', 'amber', '両端：すべてばねのエネルギー。<br>中央：すべて運動エネルギー。<br>合計：常に <b>0.10 J</b>。');
      }, wait: 3800 },
      { line: [7, 15], say: '運動に逆らう力 <b>−c · v</b> のダンパーを加えます。振れ幅は毎回小さくなり、1 周期後には最初の振れ幅の約 <b>61%</b> にしか届きません。', run: function (a) {
        P.paint(a, SP, 'spr wall box eq eql cd fv n ax cdm');
        a.text(SP + 'box', '0.5 kg');
        spAt(a, SP_X0, 0);
        spPlay(a, SP_D, SP_M, 1.0);
        P.say(a, SP + 'n', 'amber', 'c = 0.5 のとき：1 往復後に 0.100 m → <b>0.061 m</b>。失われたエネルギーはダンパーで熱になります。');
      }, wait: 4200 },
      { line: [7], say: 'ばねはコードの至る所にあります。プレイヤーを滑らかに追うカメラ、弾んで定位置に収まるメニュー、ばねでつないだ点でできた布や柔らかい物体。', run: function (a) {
        P.paint(a, SP, 'spr wall box eq eql cd fv n ax ca cdm');
        a.text(SP + 'box', '0.5 kg');
        spAt(a, 0, 0);
        P.say(a, SP + 'n', 'blue', 'UI の「スプリング」アニメーションもまさにこれ：ばね定数 k、減衰 c、質量 m。');
      }, wait: 3600 },
      { line: [4, 7], say: '静止位置へ引き戻す力さえあれば、振動が生まれます。', run: function (a) {
        P.paint(a, SP, 'spr wall box eq eql cd fv n ax ca cdm moral');
        a.text(SP + 'box', '0.5 kg');
        spAt(a, 0, 0);
        P.say(a, SP + 'n', 'blue', 'UI の「スプリング」アニメーションもまさにこれ：ばね定数 k、減衰 c、質量 m。');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'projectile': {
      facts: [['成分', 'vx = v·cos θ、vy = v·sin θ で速度を x と y の成分に分ける'], ['飛距離（平地、空気なし）', 'R = v² · sin(2θ) / g、45° で最大'],
        ['最高点', 'h = vy² / (2g)、vy = 0 のときに到達'], ['飛行時間', '同じ高さで発射・着地するとき t = 2 · vy / g']],
      pitfalls: ['ラジアンを期待する math.sin に度を渡すこと。', '発射と着地の高さが違うときや抗力が効くときに飛距離の公式を使うこと。その場合はシミュレーションしましょう。',
        '画面座標は下向きに増えることが多いので、描画時に「上」にマイナスが必要な場合があります。'],
      uses: ['ゲーム AI の照準：砲台、バスケットボール、投石機。', 'ゲームで投げる軌道をプレビューしたり、スプリンクラーの水や投げた部品の着地点を確かめたりする。'],
      interview: [{ q: '動く標的に敵の弾を当てるにはどうしますか？', a: '飛行時間後に標的がいる位置を予測し、その点への発射角を解きます。飛行時間は角度に依存するので、1〜2 回繰り返します。' },
        { q: '30° と 60° の発射で飛距離が同じなのはなぜですか？', a: '飛距離は sin(2θ) で決まり、sin(60°) = sin(120°) だからです。空気抵抗のない平地では、余角どうしは同じ飛距離になります。' }]
    },
    'air-drag': {
      facts: [['2 乗抵抗', 'F = ½ · ρ · Cd · A · v²。日常的な速さでの一般的なモデル'], ['終端速度', 'v = √(m·g / k)。抗力が重さと等しくなる速さ'],
        ['空気の密度 ρ', '海面・室温で約 1.2 kg/m³'], ['線形抵抗', 'F = b · v。非常に小さい物体や非常に遅い物体に向いたモデル']],
      pitfalls: ['符号なしで k·v² と書くこと：抗力は常に速度と逆向きなので、k·v·|v| を使いましょう。', '強い抗力で大きな時間刻みを使うと、行き過ぎて速度の符号が反転することがあります。',
        '軽い物体（ボール、荷物、ドローン）に空気なしの公式を使うこと：抗力で答えが大きく変わります。'],
      uses: ['弾道計算やスポーツゲーム（ゴルフ、野球、サッカー）。', 'ドローンの計画や荷物投下の計画、落とした部品が地面に当たる速さの確認。'],
      interview: [{ q: '2 乗抵抗を受けて落下する物体の質量を 2 倍にすると、どうなりますか？', a: '終端速度は √2 倍（約 1.41×）になります。v_t = √(m·g / k) だからです。' }]
    },
    'springs': {
      facts: [['フックの法則', 'F = −k · x：引き戻す力は伸びに比例する'], ['周期', 'T = 2π · √(m / k)。振幅には依存しない'],
        ['減衰', '運動エネルギーを熱に変える力 −c · v'], ['減衰比', 'ζ = c / (2 · √(k·m))。ζ = 1 で行き過ぎずに最も速く静止する']],
      pitfalls: ['ばねに陽的オイラー法を使うと少しずつエネルギーが増え、振れ幅が大きくなります。半陰的オイラー法かベルレ法を使いましょう。', '非常に硬いばねには小さな dt が必要です。さもないとシミュレーションが発散します。',
        'マイナス記号を忘れること：力が静止位置から遠ざける向きになり、ブロックが飛んでいきます。'],
      uses: ['滑らかなカメラ追従や UI のスプリングアニメーション。', '布、ロープ、髪、柔らかい物体を、ばねのネットワークとして表現。', '工学ツールでの車のサスペンションや振動のモデル。'],
      interview: [{ q: 'UI パネルを少し弾ませながらスライドインさせるにはどうしますか？', a: '目標位置へ向かう減衰ばねでアニメーションさせ、減衰比を 1 より少し小さくして、1 回だけ行き過ぎて落ち着くようにします。' },
        { q: 'ばねのシミュレーションで、時間とともにエネルギーが増えるのはなぜですか？', a: '多くの場合、毎ステップエネルギーを足してしまう陽的オイラー法が原因です。半陰的オイラー法やベルレ法ならエネルギーは有界に保たれます。' }]
    }
  });
})();
