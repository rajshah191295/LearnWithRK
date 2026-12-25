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
    level: 'adv', id: 'integrators', title: '積分法の選び方', pillar: '数値計算', file: 'integrators.py',
    tag: '物理は同じでも更新ルールが違うだけで、ある積分法は<b>エネルギーを生み出し</b>、別の積分法は何百万ステップでもエネルギーを保ちます。エネルギーをチェックすれば見分けられます。',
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
      P.axes(IN + 'axe', IN_ME, { xt: [0, 5, 10, 15, 20], yt: [0, 1, 2, 3, 4], xl: 't (s)', yl: 'エネルギー (J)' }) +
      P.path(IN + 'ee', inThin(IN_R.euler.es), IN_ME, 'red') +
      P.path(IN + 'es', inThin(IN_R.semi.es), IN_ME, 'blue') +
      P.path(IN + 'ev', inThin(IN_R.verlet.es), IN_ME, 'purple thin')
    ) +
    P.card(IN + 'cd', 545, 44, 235, '200 ステップ後のエネルギー（初期値 0.500 J）', [['陽的オイラー法', IN + 'ce'], ['半陰的オイラー法', IN + 'cs'], ['速度ベルレ法', IN + 'cv'], ['RK4', IN + 'cr']], 'purple') +
    P.note(IN + 'n', 545, 250, 235) +
    P.moral(IN + 'moral', '用途に合った積分法を選び、エネルギーで検証する'),
    steps: [
      { line: [0, 1, 2], say: 'テスト台：m = 1、k = 1 のばねを x = 1 まで引きます。厳密解は <b>x = cos t</b>（緑の破線）で、同じ振れ幅が永遠に続きます。これを dt = 0.1 で 200 ステップ進めます。', run: function (a) {
        P.paint(a, IN, 'ax xx cd');
        inCard(a, []);
      }, wait: 3800 },
      { line: [3, 4], say: '<b>陽的オイラー法</b>は x と v を両方とも<b>古い</b>値から更新します。200 ステップ後、振れ幅は 1.0 から約 <b>2.6</b> まで広がりました。ばねが何もないところからエネルギーを得ています。', run: function (a) {
        P.paint(a, IN, 'ax xx xe cd n');
        inCard(a, []);
        P.say(a, IN + 'n', 'red', '赤：陽的オイラー法。<br>本物のばねは、ひとりでに大きく振れたりしません。');
      }, wait: 3800 },
      { line: [5, 14, 15], say: '全エネルギー ½·v² + ½·x² を追跡します。陽的オイラー法では毎ステップちょうど <b>1%</b>（係数 (1 + dt²)）ずつ増え、200 ステップ後には最初の <b>7.3×</b> になります。', run: function (a) {
        P.paint(a, IN, 'ax xx xe axe ee cd n');
        inCard(a, ['euler']);
        P.say(a, IN + 'n', 'red', '0.5 × 1.01²⁰⁰ = <b>3.658 J</b>。<br>エネルギーのグラフなら、このバグは数秒で見つかります。');
      }, wait: 3800 },
      { line: [6, 7, 8], say: '<b>半陰的オイラー法</b>の違いは 1 点だけです。先に v を更新し、その<b>新しい</b> v で x を動かします。コストは同じで、振れ幅は変わりません。', run: function (a) {
        P.paint(a, IN, 'ax xx xe xs axe ee cd n');
        inCard(a, ['euler']);
        P.say(a, IN + 'n', 'blue', '青：半陰的オイラー法。厳密な曲線にほぼ重なり、時間的にわずかに先行します。');
      }, wait: 3600 },
      { line: [7], say: 'エネルギーは 0.476〜0.526 J の間で少し揺れますが、<b>ずれていく</b>ことはありません。この性質を持つ積分法をシンプレクティック積分法と呼びます。', run: function (a) {
        P.paint(a, IN, 'ax xx xe xs axe ee es cd n');
        inCard(a, ['euler', 'semi']);
        P.say(a, IN + 'n', 'blue', '±5% の揺れのみで、ずれはありません。<br>100 万ステップ回しても、同じ大きさで振れ続けます。');
      }, wait: 3600 },
      { line: [9, 10, 11, 12, 13], say: '<b>速度ベルレ法</b>は新旧の加速度の平均を使います。力をキャッシュすれば 1 ステップあたりの力の計算は 1 回のままで、エネルギーは <b>0.3%</b> 以内に収まります。', run: function (a) {
        P.paint(a, IN, 'ax xx xe xs xv axe ee es ev cd n');
        inCard(a, ['euler', 'semi', 'verlet']);
        P.say(a, IN + 'n', 'purple', '紫：ベルレ法。分子動力学や軌道シミュレーションの定番です。');
      }, wait: 3800 },
      { line: [16, 17, 18, 19, 20, 21], say: '<b>RK4</b> は 1 ステップで力を 4 回評価し、短い計算では非常に正確です（ここでは 0.50000 J）。ただしシンプレクティックではないため、非常に長い計算ではエネルギーが少しずつずれます。', run: function (a) {
        P.paint(a, IN, 'ax xx xs xv axe ee es ev cd n');
        inCard(a, ['euler', 'semi', 'verlet', 'rk4']);
        P.say(a, IN + 'n', 'amber', '1 ステップあたりの力の計算回数：オイラー 1、半陰的 1、ベルレ 1（キャッシュ時）、<b>RK4 4</b>。');
      }, wait: 3800 },
      { line: [2], say: '選び方：ゲームは<b>半陰的オイラー法</b>かベルレ法（安くて安定）。軌道や分子は<b>ベルレ法</b>（長時間計算）。工学ツールは <b>RK4</b> や、必要に応じて dt を小さくする適応型ソルバーを使います。', run: function (a) {
        P.paint(a, IN, 'ax xx xs xv axe es ev cd n');
        inCard(a, ['euler', 'semi', 'verlet', 'rk4']);
        P.say(a, IN + 'n', 'green', '何を選んでも、エネルギーを描き、dt を半分にして比べましょう。推測よりテストです。');
      }, wait: 4000 },
      { line: [14, 15], say: '用途に合った積分法を選び、エネルギーで検証しましょう。', run: function (a) {
        P.paint(a, IN, 'ax xx xs xv axe es ev cd n moral');
        inCard(a, ['euler', 'semi', 'verlet', 'rk4']);
        P.say(a, IN + 'n', 'green', '何を選んでも、エネルギーを描き、dt を半分にして比べましょう。推測よりテストです。');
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
    level: 'adv', id: 'collisions', title: '衝突と運動量', pillar: '衝突', file: 'collide.py',
    tag: '重なりを検出してから応答します。<b>運動量</b>は常に保存され、エネルギーが保存されるのは完全弾性衝突のときだけです。速い物体は<b>すり抜け</b>ることがあります。',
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
    P.label(CO + 'lt', 40, CO_TY - 70, '<b>50 m/s</b> · 1 フレーム (1/60 s) に 1 点 · 壁 0.1 m') +
    P.card(CO + 'cd', 545, 44, 235, '速度と合計', [['ボール A', CO + 'c1'], ['ボール B', CO + 'c2'], ['運動量', CO + 'cp'], ['運動エネルギー', CO + 'ck']], 'blue') +
    P.note(CO + 'n', 545, 238, 235) +
    P.moral(CO + 'moral', '運動量は常に保存される。衝突を見逃さない頻度でチェックする'),
    steps: [
      { line: [0, 1], say: 'ボール A（2 kg）が <b>3 m/s</b> で、静止しているボール B（1 kg）に向かって転がります。運動量は p = m · v。A は <b>6 kg·m/s</b>、B は 0 です。', run: function (a) {
        P.paint(a, CO, 'trk A B la lb va vb cd');
        coBalls(a, 100, CO_BX, CO_V1, 0); coCard(a, CO_V1, CO_V2);
      }, wait: 3600 },
      { line: [2, 3], say: 'エンジンは毎ティック重なりをチェックします。中心間の距離が半径の和以下なら、ボールは<b>接触</b>しており、応答が必要です。', run: function (a) {
        P.paint(a, CO, 'trk A B la lb va vb cd n gap');
        coBalls(a, CO_HIT, CO_BX, CO_V1, 0); coCard(a, CO_V1, CO_V2);
        P.say(a, CO + 'n', 'red', '|x2 − x1| ≤ r1 + r2 → 接触。<br>円や球は最も安く判定できる形です。');
      }, wait: 3600 },
      { line: [4, 5, 6, 7], say: '完全弾性衝突なら、公式から A：<b>1 m/s</b>、B：<b>4 m/s</b> が得られます。軽いボールは、重いボールが来た速さより速く飛び出します。', run: function (a) {
        P.paint(a, CO, 'trk A B la lb va vb cd n');
        coAfter(a, CO_U1, CO_U2, 0);
        a.later(300, function () { coAfter(a, CO_U1, CO_U2, 0.9); });
        coCard(a, CO_U1, CO_U2);
        P.say(a, CO + 'n', 'blue', '重いものが軽いものに当たると両方とも進み、軽い方が速くなります。軽いものが重いものに当たると、軽い方が跳ね返ります。');
      }, wait: 3800 },
      { line: [8], say: '収支を確認します。運動量：前 6、後 2·1 + 1·4 = <b>6</b>。運動エネルギー：前 9 J、後 1 + 8 = <b>9 J</b>。どちらも保存されています。', run: function (a) {
        P.paint(a, CO, 'trk A B la lb va vb cd n');
        coAfter(a, CO_U1, CO_U2, 0.9); coCard(a, CO_U1, CO_U2);
        P.say(a, CO + 'n', 'green', '物理エンジンのよい単体テスト：衝突前後の全運動量が丸め誤差の範囲で等しいこと。');
      }, wait: 3800 },
      { line: [9, 10, 11, 12], say: '現実の物体は熱や音でエネルギーを失います。反発係数 <b>e = 0.5</b> なら、A は 1.5 m/s、B は 3.0 m/s で離れます。運動量は 6 のままですが、運動エネルギーは <b>6.75 J</b> に減ります。', run: function (a) {
        P.paint(a, CO, 'trk A B la lb va vb cd n');
        coAfter(a, CO_W1, CO_W2, 0.9); coCard(a, CO_W1, CO_W2);
        P.say(a, CO + 'n', 'amber', 'e = 離れる速さ / 近づく速さ。<br>(3.0 − 1.5) / 3 = <b>0.5</b>');
      }, wait: 3800 },
      { line: [9], say: 'e = 0 ではボールがくっつき、<b>2 m/s</b> で一緒に動きます。運動量はどの衝突でも保存されますが、運動エネルギーが保存されるのは e = 1 のときだけです。', run: function (a) {
        P.paint(a, CO, 'trk A B la lb va vb cd n');
        coAfter(a, 2, 2, 0.9); coCard(a, 2, 2);
        P.say(a, CO + 'n', 'amber', 'e = 1：スーパーボール、ビリヤード球（ほぼ）。<br>e = 0：粘土、クラッシャブルゾーンのある車の衝突。');
      }, wait: 3600 },
      { line: [13, 14], say: '速い物体は<b>すり抜け</b>ることがあります。50 m/s・60 fps では 1 フレームに 0.83 m 進むため、チェックの瞬間に 0.1 m の壁の中にいることがなく、そのまま通り抜けます。', run: function (a) {
        P.paint(a, CO, 'cd n lane wall lt ' + CO_FR.map(function (x, k) { return 'f' + k; }).join(' '));
        coCard(a, 2, 2);
        P.say(a, CO + 'n', 'red', '壁の手前：重なりなし。<br>壁の向こう：重なりなし。<br>衝突を<b>見逃し</b>ました。');
      }, wait: 3800 },
      { line: [15, 16, 17, 18], say: '対策：フレームを壁より短い<b>サブステップ</b>に分ける（ここでは 9 回、各 0.093 m）か、経路全体を調べる<b>スイープ判定</b>を使います。エンジンではこれを連続衝突判定と呼びます。', run: function (a) {
        P.paint(a, CO, 'cd n lane wall lt f0 f1 f2 f3 f4 ' + CO_SB.map(function (x, k) { return 's' + k; }).join(' '));
        coCard(a, 2, 2);
        P.say(a, CO + 'n', 'green', 'サブステップは CPU を多く使うので、エンジンは通常、弾丸のような速くて小さい物体だけにスイープ判定を使います。');
      }, wait: 4000 },
      { line: [8, 17], say: '運動量は常に保存されます。衝突を見逃さない頻度でチェックしましょう。', run: function (a) {
        P.paint(a, CO, 'cd n lane wall lt f0 f1 f2 f3 f4 moral ' + CO_SB.map(function (x, k) { return 's' + k; }).join(' '));
        coCard(a, 2, 2);
        P.say(a, CO + 'n', 'green', 'サブステップは CPU を多く使うので、エンジンは通常、弾丸のような速くて小さい物体だけにスイープ判定を使います。');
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
    level: 'adv', id: 'waves', title: '弦を伝わる波', pillar: '波', file: 'string.py',
    tag: '弦をたくさんの点として保存し、各点は<b>隣の点</b>だけを見ます。すると進む波が現れます。<b>クーラン数</b>は 1 以下に保ちます。',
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
    P.label(WV + 'r0', 360, WV_ST[0] - 8, 'ステップ n − 1 (y_old)') +
    P.label(WV + 'r1', 360, WV_ST[1] - 8, 'ステップ n：i − 1, i, i + 1') +
    P.label(WV + 'r2', 360, WV_ST[2] - 8, '<b>ステップ n + 1：新しい y[i]</b>') +
    P.card(WV + 'cd', 545, 44, 235, '格子', [['dx', WV + 'cx'], ['波の速さ c', WV + 'cc'], ['dt', WV + 'ct'], ['クーラン数 C', WV + 'cn']], 'blue') +
    P.note(WV + 'n', 545, 238, 235) +
    P.moral(WV + 'moral', '隣どうしが情報を伝える。C ≤ 1 を守る'),
    steps: [
      { line: [0, 1, 5, 6], say: '長さ 1 m の弦を <b>81 個の高さ</b>（1.25 cm ごと）として保存します。左端近くに小さなこぶがあり、両端は固定されています。', run: function (a) {
        P.paint(a, WV, 'ax s0 cd');
        wvCard(a, 0.8);
      }, wait: 3400 },
      { line: [9, 10, 11, 12, 13, 14], say: '各点の次の高さは、自分の直前 2 回の高さと<b>両隣の 2 点</b>だけで決まります。両隣の平均より高ければ、下に引かれます。', run: function (a) {
        P.paint(a, WV, 'ax s0 cd n p0 p1 p2 p3 p4 q0 q1 q2 r0 r1 r2');
        wvCard(a, 0.8);
        P.say(a, WV + 'n', 'blue', 'd = y[i−1] − 2·y[i] + y[i+1] は、点 i で弦がどれだけ<b>曲がって</b>いるかを表します。曲がりが大きいほど、引く力も大きくなります。');
      }, wait: 4000 },
      { line: [15, 16, 17], say: 'ループを回すと、こぶが<b>進みます</b>。0.03 s（30 ステップ）ごとに約 0.3 m、つまり波の速さ c = 10 m/s です。点は横に動かず、形だけが動きます。', run: function (a) {
        P.paint(a, WV, 'ax s0 cd n s1 s2 t1 t2');
        wvCard(a, 0.8);
        P.say(a, WV + 'n', 'blue', '0 s: 0.2 m · 0.03 s: 0.5 m · 0.06 s: 0.8 m');
      }, wait: 3800 },
      { line: [10], say: '固定端でこぶは<b>上下逆さまに反射</b>します。端の点は決して動けないからです。0.12 s には逆向きになって 0.6 m の位置を戻っています。', run: function (a) {
        P.paint(a, WV, 'ax s0 cd n s1 s2 s3 s4 t1 t2 t4');
        wvCard(a, 0.8);
        P.say(a, WV + 'n', 'purple', '固定端 → 逆さまのこだま。<br>自由端なら、向きはそのままで反射します。');
      }, wait: 3800 },
      { line: [3, 4], say: '鍵となる数は<b>クーラン数</b> C = c · dt / dx です。1 ステップで波が格子 1 マスより遠くへ進んではいけないので、C は 1 以下でなければなりません。', run: function (a) {
        P.paint(a, WV, 'ax s0 cd n s4');
        wvCard(a, 0.8);
        a.flash(WV + 'cn');
        P.say(a, WV + 'n', 'green', 'C = 10 × 0.001 / 0.0125 = <b>0.8</b> ✓<br>dx を半分にしたら dt も半分にする必要があります。');
      }, wait: 3800 },
      { line: [18], say: 'C = 1.1 になる dt を選ぶと、シミュレーションは約 25 ステップで<b>発散</b>します。小さな丸め誤差が毎ステップ 2× 以上に増えるのです。', run: function (a) {
        P.paint(a, WV, 'ax cd n bad');
        wvCard(a, 1.1);
        P.say(a, WV + 'n', 'red', 'C = 1.1：ギザギザのノイズが現れて爆発します。直すのは dt を小さくすることで、桁数を増やすことではありません。');
      }, wait: 3800 },
      { line: [19], say: '適切な周波数で弦を揺らすと<b>定在波</b>ができます。f = n · c / (2L) より、この弦では 5、10、15 Hz です。', run: function (a) {
        P.paint(a, WV, 'ax cd n m1 m2 m3');
        wvCard(a, 0.8);
        P.say(a, WV + 'n', 'amber', '青 n = 1：5 Hz · 緑 n = 2：10 Hz · 黄 n = 3：15 Hz。ギターの弦やパイプオルガンの管もこの仕組みです。');
      }, wait: 3800 },
      { line: [19], say: 'どんな波も <b>v = f · λ</b> に従います。第 1 モードは波長 λ = 2 m、f = 5 Hz なので、v = 10 m/s。音も水の波も光も同じ法則です。', run: function (a) {
        P.paint(a, WV, 'ax cd n m1');
        wvCard(a, 0.8);
        P.say(a, WV + 'n', 'blue', '1 m の弦に半波長が収まるので λ = 2 m。<br>5 Hz × 2 m = <b>10 m/s</b> = c');
      }, wait: 3800 },
      { line: [12, 13], say: '隣どうしが情報を伝えます。C ≤ 1 を守りましょう。', run: function (a) {
        P.paint(a, WV, 'ax cd n m1 moral');
        wvCard(a, 0.8);
        P.say(a, WV + 'n', 'blue', '1 m の弦に半波長が収まるので λ = 2 m。<br>5 Hz × 2 m = <b>10 m/s</b> = c');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'integrators': {
      facts: [['陽的オイラー法', 'x も v も古い値から計算。単純だが振動にエネルギーを足してしまう'], ['半陰的オイラー法', '先に v、その新しい v で x。シンプレクティックで安価'],
        ['速度ベルレ法', '新旧の加速度を平均。2 次精度でシンプレクティック'], ['RK4', '1 ステップで力を 4 回評価。短期的には非常に正確だがシンプレクティックではない']],
      pitfalls: ['数秒間「それらしく見える」からとシミュレーションを信じること。長時間の計算でエネルギーなどの保存量を確認しましょう。',
        '急に変わる力（接触）に RK4 を使うこと。高い精度が無駄になります。', '積分法を変えても、最も硬いばねに対して大きすぎる dt のままにしておくこと。'],
      uses: ['ゲームエンジン：剛体には半陰的オイラー法。', '分子動力学や軌道シミュレーター：ベルレ系の積分法。', '工学と科学：RK4 や適応型ソルバー（例：SciPy の solve_ivp）。'],
      interview: [{ q: '軌道シミュレーションが少しずつ外側へらせんを描いていきます。考えられる原因と対策は？', a: '陽的オイラー法が毎ステップエネルギーを足しています。半陰的オイラー法やベルレ法などのシンプレクティック積分法に替え、エネルギーのグラフで確認します。' },
        { q: 'ゲームが RK4 より半陰的オイラー法を好むのはなぜですか？', a: '力の評価が 1 ステップあたり 4 回ではなく 1 回で済み、一般的なゲームの力では安定し、接触も簡単に扱えるからです。' }]
    },
    'collisions': {
      facts: [['運動量', 'p = m · v。外力がなければどの衝突でも保存される'], ['反発係数', 'e = 離れる速さ / 近づく速さ。1 は弾性、0 はくっつく'],
        ['ブロードフェーズ / ナローフェーズ', '安い判定（グリッド、バウンディングボックス）で候補ペアを探し、厳密な判定で確かめる'], ['連続衝突判定', 'フレーム間の掃引経路を調べて、速い物体を捕まえる']],
      pitfalls: ['全ペアを判定すること：n 個の物体には n(n − 1)/2 回の判定が必要です。まずグリッドやツリーで近いペアを探しましょう。',
        '速度だけ解決して重なりを離さないため、物体どうしがめり込んだままになること。', '大きな dt で薄い壁と速い物体：すり抜け。'],
      uses: ['ビリヤード、ピンボール、スポーツゲーム。', 'ロボットや車両のシミュレーター、パーティクルシステム、群衆シミュレーション。'],
      interview: [{ q: 'ゲームで弾丸が薄い壁をすり抜けます。対策を 2 つ挙げてください。', a: 'その物体だけ物理をサブステップに分けるか、連続衝突判定（古い位置から新しい位置へのレイやスイープ形状の判定）を使います。' },
        { q: '非弾性衝突で変わらないものは何ですか？', a: '全運動量です。運動エネルギーは減り、失われた分は熱・音・変形になります。' }]
    },
    'waves': {
      facts: [['波動方程式', '各点の加速度は弦の曲率に比例する（その c² 倍）'], ['クーラン数', 'C = c · dt / dx。この陽的スキームは C ≤ 1 のときだけ安定'],
        ['定在波の周波数', '両端を固定した弦では f = n · c / (2L)'], ['v = f · λ', '波の速さ = 周波数 × 波長。どんな波でも成り立つ']],
      pitfalls: ['格子を細かくした（dx を小さくした）のに dt をそのままにし、C が 1 を超えてしまうこと。', '境界条件を忘れること：両端は毎ステップ設定する必要があります。',
        '誤差がないと思い込むこと：離散格子では短い波の速さがわずかに変わります（数値分散）。'],
      uses: ['ゲームの水面や波紋の表現、ギター弦の音の合成。', '地震波・音響・電磁波のシミュレーターも同じ隣接ステンシルを使います。'],
      interview: [{ q: '細かく見ようと dx を半分にしたら、波のシミュレーションが発散しました。なぜですか？', a: 'クーラン数 C = c·dt/dx が 2 倍になり、1 を超えたからです。C ≤ 1 を保つよう dt も半分にします。' }]
    }
  });
})();
