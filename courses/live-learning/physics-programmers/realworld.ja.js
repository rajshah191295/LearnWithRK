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
    level: 'pro', id: 'fixed-timestep', title: '実際のゲームでの固定タイムステップ', pillar: 'ゲーム物理', file: 'loop.py',
    tag: '各フレーム自身の dt を使う物理は、<b>画面ごとに違う動き</b>になります。アキュムレーター付きの固定ステップなら、どこでも同じになります。',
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
      P.axes(FT + 'ax', FT_M, { xt: [0, 0.2, 0.4, 0.6], xd: 1, yt: [0, 0.5, 1], yd: 1, xl: 't (s)', yl: '高さ (m)' }) +
      P.seg(FT + 'led', FT_M.x(0), FT_M.y(FT_LEDGE), FT_M.x(0.6), FT_M.y(FT_LEDGE), 'red dashed') +
      P.path(FT + 'ex', P.range(61).map(function (k) { var t = k * 0.01; return [t, Math.max(0, FT_V * t - 4.9 * t * t)]; }).filter(function (p) { return p[0] <= 1.03; }), FT_M, 'gray thin dash') +
      P.path(FT + 'k30', ftCurve(30), FT_M, 'amber thin') +
      P.path(FT + 'k60', ftCurve(60), FT_M, 'red thin') +
      P.path(FT + 'k144', ftCurve(144), FT_M, 'blue thin') +
      P.path(FT + 'k120', ftCurve(120), FT_M, 'green') + ftDots()
    ) +
    P.label(FT + 'ledl', FT_M.x(0.6) - 96, FT_M.y(FT_LEDGE) - 22, '<b>段差</b> 1.25 m', 'tphysicspro-tag red') +
    FT_BOX.map(function (b, k) {
      return I(FT + 'fb' + k, b[0], 300, f(FT_FR[k] * 1000, 1), { w: b[1], h: 28, cls: 'tphysicspro-frame blue hidden' });
    }).join('') +
    I(FT + 'hb', 60, 354, '250 ms → 100 ms にクランプ', { w: 210, h: 24, cls: 'tphysicspro-frame red hidden' }) +
    P.label(FT + 'tl', 60, 274, '実フレーム (ms) · 緑の点 = 8.3 ms の物理ステップ') +
    P.card(FT + 'cd', 545, 44, 235, 'ジャンプの最高点（厳密値 1.276 m）', [['30 Hz', FT + 'c30'], ['60 Hz', FT + 'c60'], ['144 Hz', FT + 'c144'], ['固定 1/120 s', FT + 'cfx']], 'blue') +
    P.note(FT + 'n', 545, 250, 235) +
    P.moral(FT + 'moral', '物理のステップは固定し、描画だけを画面に合わせる'),
    steps: [
      { line: [0], say: 'クライアント事例：架空の東京のスタジオ Hoshizora Games にバグ報告が届きます。60 Hz のモニターでは<b>1.25 m の段差に届かない</b>のに、QA チームの 144 Hz のモニターでは届くというのです。', run: function (a) {
        P.paint(a, FT, 'ax led ledl cd n');
        ftCard(a, 0);
        P.say(a, FT + 'n', 'red', 'チケット #4127：「ノートPCだとレベル 3 がクリア不可能」。QA：「再現しません」。');
      }, wait: 4000 },
      { line: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], say: 'ゲームは各フレーム自身の dt で物理を進めています。ジャンプの最高点は dt に依存し、144 Hz では <b>1.258 m</b>、60 Hz では <b>1.234 m</b>、30 Hz では 1.193 m です。', run: function (a) {
        P.paint(a, FT, 'ax led ledl cd n k30 k60 k144');
        ftCard(a, 3);
        P.say(a, FT + 'n', 'red', '同じコード、同じ入力で、3 通りのジャンプ。段差を越えられるのは 144 Hz だけ。');
      }, wait: 4000 },
      { line: [10], say: '厳密な最高点は v² / (2g) = <b>1.276 m</b>。どのフレームレートも約 v · dt / 2 だけ届かないので、dt が大きいほどジャンプは低くなります。レベルは速い画面で調整されていたのです。', run: function (a) {
        P.paint(a, FT, 'ax led ledl cd n k30 k60 k144 ex');
        ftCard(a, 3);
        P.say(a, FT + 'n', 'amber', '60 Hz：5 × (1/60) / 2 ≈ <b>0.042 m</b> 低い<br>144 Hz：≈ 0.017 m 低い');
      }, wait: 4000 },
      { line: [11, 12], say: '対策：画面の描画速度にかかわらず、物理を<b>固定</b>ステップ（ここでは 1/120 s）で動かします。ジャンプの最高点はどのマシンでも <b>1.255 m</b> になり、デザイナーはその値でレベルを調整します。', run: function (a) {
        P.paint(a, FT, 'ax led ledl cd n k120 ex');
        ftCard(a, 4);
        P.say(a, FT + 'n', 'green', '物理のレートは全員共通。画面のレートが変えるのは<b>描画</b>の頻度だけ。');
      }, wait: 4000 },
      { line: [13, 15, 16, 17, 18], say: '<b>アキュムレーター</b>が実時間をためます。8.3 ms たまるごとに物理が 1 ステップ進みます。16.7 ms のフレームでは 2 ステップ、6.9 ms では 0 か 1 ステップ、33.3 ms では 4 ステップです。', run: function (a) {
        P.paint(a, FT, 'ax led ledl cd n k120 ex tl');
        ftCard(a, 4);
        P.paint(a, FT, 'ax led ledl cd n k120 ex tl ' + ftFrames(1));
        P.range(5).forEach(function (k) { a.later(400 * (k + 1), function () { a.show(ftFrames(k + 2).split(' ').map(function (id) { return FT + id; })); }); });
        P.say(a, FT + 'n', 'blue', 'フレームごとのステップ数：2, 2, 0, 1, 1, 4。<br>長い目で見れば常に毎秒 120 ステップ。');
      }, wait: 4200 },
      { line: [15], say: '250 ms のカクつき（例えばテクスチャの読み込み）では、一度に 30 ステップが必要になります。そのステップが遅いと次のフレームはさらに遅れます。これが<b>死のスパイラル</b>です。フレーム時間を 0.1 s にクランプすれば 12 ステップで止まります。', run: function (a) {
        P.paint(a, FT, 'ax led ledl cd n k120 ex tl ' + ftFrames(6, true));
        ftCard(a, 4);
        P.say(a, FT + 'n', 'red', 'クランプなし：30 ステップ。<br>クランプあり：<b>12 ステップ</b>。ゲームは固まらず、一瞬スローモーションになるだけ。');
      }, wait: 4200 },
      { line: [19], say: '残りの時間はアキュムレーターに残ります。描画時には直前 2 つの物理状態を <b>alpha = acc / DT</b> で混ぜるので、144 Hz の画面でも動きが滑らかに見えます。', run: function (a) {
        P.paint(a, FT, 'ax led ledl cd n k120 ex tl ' + ftFrames(6, true));
        ftCard(a, 4);
        P.say(a, FT + 'n', 'purple', '6.9 ms のフレームの後は alpha = 0.83、0.67、0.50：古い状態と新しい状態の間のその位置を描きます。');
      }, wait: 4000 },
      { line: [1, 7], say: 'おまけ：固定ステップなら、同じビルドでは同じ入力から同じ結果が得られます。Hoshizora はジャンプの最高点が <b>1.255 m ± 1 mm</b> であることを確かめるテストを追加し、リプレイも同期したままです。', run: function (a) {
        P.paint(a, FT, 'ax led ledl cd n k120 ex tl ' + ftFrames(6, true));
        ftCard(a, 4);
        P.say(a, FT + 'n', 'green', 'assert abs(jump_peak(1/120) − 1.255) &lt; 0.001<br>物理のバグは、プレイヤーのレビューではなくテストの失敗として見つかります。');
      }, wait: 4000 },
      { line: [12, 16], say: '物理のステップは固定し、描画だけを画面に合わせましょう。', run: function (a) {
        P.paint(a, FT, 'ax led ledl cd n k120 ex tl moral ' + ftFrames(6, true));
        ftCard(a, 4);
        P.say(a, FT + 'n', 'green', 'assert abs(jump_peak(1/120) − 1.255) &lt; 0.001<br>物理のバグは、プレイヤーのレビューではなくテストの失敗として見つかります。');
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
    level: 'pro', id: 'imu-drift', title: '倉庫ロボットのセンサードリフト', pillar: 'センサー', file: 'imu.py',
    tag: '加速度センサーを 2 回積分すると、わずかな<b>バイアス</b>が何メートルもの誤差になります。実際のシステムは外部の事実でリセットします：<b>停止、較正、マーカー</b>。',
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
      P.axes(ID + 'ax', ID_M, { xt: [0, 10, 20, 30, 40, 50, 60], yt: [0, 10, 20, 30, 40], xl: 't (s)', yl: '誤差 (m)' }) +
      P.path(ID + 'raw', idCurve(idRaw, ID_B), ID_M, 'red') +
      P.path(ID + 'zu', idCurve(idZupt, ID_B), ID_M, 'amber') +
      P.path(ID + 'cal', idCurve(idRaw, ID_B2), ID_M, 'blue') +
      P.path(ID + 'both', idCurve(idZupt, ID_B2), ID_M, 'green') +
      P.path(ID + 'mk', idCurve(idMark, ID_B2), ID_M, 'purple thin') +
      P.axes(ID + 'axa', ID_MA, { xt: [], yt: [0], yd: 1, yl: '読み取り a (m/s²)', zero: true, base: -0.12 }) +
      P.path(ID + 'nz', ID_NOISE, ID_MA, 'gray thin') +
      P.seg(ID + 'bl', ID_MA.x(0), ID_MA.y(ID_B), ID_MA.x(60), ID_MA.y(ID_B), 'red')
    ) +
    P.label(ID + 'bll', ID_MA.x(60) - 120, ID_MA.y(ID_B) - 28, '<b>バイアス</b> +0.02 m/s²', 'tphysicspro-tag red') +
    P.card(ID + 'cd', 545, 44, 235, '60 s 後の位置の誤差', [['補正なし', ID + 'cr'], ['+ 停止時リセット', ID + 'cz'], ['較正のみ', ID + 'cc'], ['較正 + リセット', ID + 'cb'], ['+ 床マーカー', ID + 'cm']], 'red') +
    P.note(ID + 'n', 545, 270, 235) +
    P.moral(ID + 'moral', '積分は小さなバイアスを大きな誤差にする。外部の事実でリセットする'),
    steps: [
      { line: [0], say: 'クライアント事例：架空の大阪のスタートアップ Kizuna Robotics は、床マーカーの間の倉庫ロボットの位置を<b>加速度センサー</b>で追跡しています。止まっているロボットのセンサーが 0 ではなく 0.02 m/s² を示します。小さな<b>バイアス</b>です。', run: function (a) {
        P.paint(a, ID, 'axa nz bl bll cd n');
        idCard(a, 0);
        P.say(a, ID + 'n', 'gray', '屋内では GPS が使えないので、ロボットは自分のセンサーで位置を推定する必要があります。');
      }, wait: 4000 },
      { line: [3, 4, 5, 7, 8], say: '1 回積分すると、ロボットは動いていると「思い込み」ます。止まっているのに、速度の誤差 = バイアス × t = 60 s 後に <b>1.2 m/s</b>。', run: function (a) {
        P.paint(a, ID, 'axa nz bl bll cd n');
        idCard(a, 0);
        P.say(a, ID + 'n', 'amber', '0.02 × 60 = <b>1.2 m/s</b> の架空の速さ。');
      }, wait: 3800 },
      { line: [6, 7, 8], say: 'もう一度積分して位置を出すと、誤差は <b>t²</b> で増えます：½ · b · t² は 10 s 後に 1 m、60 s 後には <b>36 m</b>。', run: function (a) {
        P.paint(a, ID, 'axa nz bl bll cd n ax raw');
        idCard(a, 1);
        P.say(a, ID + 'n', 'red', '10 s：1.0 m · 30 s：9.0 m · 60 s：<b>36.0 m</b><br>時間が 6 倍 → 誤差は 36 倍。');
      }, wait: 3800 },
      { line: [4], say: '灰色の線は生の読み取り値で、バイアスに<b>ノイズ</b>が乗っています。ノイズはある程度平均で消えますが、バイアスは消えないので、長時間ではバイアスが支配的です。', run: function (a) {
        P.paint(a, ID, 'axa nz bl bll cd n ax raw');
        idCard(a, 1);
        a.flash(ID + 'bl');
        P.say(a, ID + 'n', 'gray', 'ノイズ：ランダム、±0.06 m/s²。<br>バイアス：一定、+0.02 m/s²。危険なのは一定の方。');
      }, wait: 3800 },
      { line: [9, 10], say: 'ロボットは 10 s ごとにステーションで止まります。車輪が「停止」と言ったら v = 0 にします：<b>ゼロ速度更新</b>です。10 s の区間ごとに 1 m しか増えないので、60 s 後は <b>6.0 m</b>。', run: function (a) {
        P.paint(a, ID, 'axa nz bl bll cd n ax raw zu');
        idCard(a, 2);
        P.say(a, ID + 'n', 'amber', 'リセットで t² の増加が止まり、誤差は階段状に増えるようになります。');
      }, wait: 4000 },
      { line: [11, 12], say: '止まっている間に読み取り値を平均して<b>バイアスを推定</b>し、差し引きます。0.002 m/s² が残ると 60 s 後の誤差は 3.6 m、リセットも併用すれば <b>0.6 m</b> だけです。', run: function (a) {
        P.paint(a, ID, 'axa nz bl bll cd n ax raw zu cal both');
        idCard(a, 4);
        P.say(a, ID + 'n', 'blue', '青：較正のみ、3.6 m。<br>緑：較正 + リセット、<b>0.6 m</b>。');
      }, wait: 4000 },
      { line: [14], say: '最後に、カメラが 10 s ごとに<b>床マーカー</b>を読み、x をマーカーの既知の位置にリセットします。誤差はもう <b>0.10 m</b> を超えません。', run: function (a) {
        P.paint(a, ID, 'axa nz bl bll cd n ax raw zu cal both mk');
        idCard(a, 5);
        P.say(a, ID + 'n', 'purple', 'ゼロ付近の紫ののこぎり波：マーカー間のドリフトだけ。<br>要件達成：ドッキングまで ±0.1 m。');
      }, wait: 4000 },
      { line: [6], say: 'ルール：2 回積分だけを信じてはいけません。絶対的な基準と<b>融合</b>しましょう：マーカー、車輪オドメトリ、屋内の UWB ビーコン、屋外の GNSS。', run: function (a) {
        P.paint(a, ID, 'axa nz bl bll cd n ax raw both mk');
        idCard(a, 5);
        P.say(a, ID + 'n', 'green', '短期は速いセンサー (IMU)、長期は遅い絶対的な補正：多くのセンサーフュージョンの考え方です。');
      }, wait: 4000 },
      { line: [5, 6], say: '積分は小さなバイアスを大きな誤差にします。外部の事実でリセットしましょう。', run: function (a) {
        P.paint(a, ID, 'axa nz bl bll cd n ax raw both mk moral');
        idCard(a, 5);
        P.say(a, ID + 'n', 'green', '短期は速いセンサー (IMU)、長期は遅い絶対的な補正：多くのセンサーフュージョンの考え方です。');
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
    level: 'pro', id: 'resonance', title: '共振：建物と地震', pillar: '仕事の中の波', file: 'resonance.py',
    tag: '物体の<b>固有周期</b>に合わせて押すと、小さな押しが積み重なって大きな揺れになります。減衰とチューンドマスダンパーが高層ビルの揺れを抑えます。',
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
      P.axes(RS + 'ax', RS_M, { xt: [1, 2, 3, 4, 5], yt: [0, 2, 4, 6, 8, 10], xl: 'Tg (s)', yl: '揺れの増幅率' }) +
      P.seg(RS + 'tn', RS_M.x(2), RS_M.y(0), RS_M.x(2), RS_M.y(11), 'gray dashed') +
      P.path(RS + 'g5', RS_TG.map(function (t) { return [t, Math.min(11, rsGain(t, 0.05))]; }), RS_M, 'blue') +
      P.path(RS + 'g20', RS_TG.map(function (t) { return [t, rsGain(t, 0.2)]; }), RS_M, 'green') +
      P.path(RS + 'gt', RS_TG.map(function (t) { return [t, rsTmd(t)]; }), RS_M, 'purple') +
      P.axes(RS + 'axt', RS_MT, { xt: [0, 10, 20, 30], yt: [-10, 0, 10], xl: 't (s)', yl: '揺れ ÷ 静的変位', zero: true, base: -11 }) +
      P.path(RS + 'td', RS_TD.pts, RS_MT, 'red thin')
    ) +
    I(RS + 'pt', RS_M.x(2) - 7, RS_M.y(10) - 7, '', { w: 14, h: 14, cls: 'tphysicspro-ball red hidden' }) +
    P.label(RS + 'tnl', RS_M.x(2) + 6, RS_M.y(11) - 4, '<b>建物</b> 2.0 s', 'tphysicspro-tag') +
    P.card(RS + 'cd', 545, 44, 235, '20 階建て · Tn ≈ 2.0 s', [['地面の周期', RS + 'cg'], ['減衰比 ζ', RS + 'cz'], ['揺れの増幅率', RS + 'ca']], 'blue') +
    P.note(RS + 'n', 545, 214, 235) +
    P.moral(RS + 'moral', '揺れに合わせた小さな押しは積み重なる。減衰がそれを小さく保つ'),
    steps: [
      { line: [1, 2], say: 'クライアント事例：架空の Kanto Structural Lab が<b>教育用シミュレーター</b>を作ります。高層ビルは、ばねにつながった質量のように揺れます。おおまかな目安として固有周期は 1 階あたり約 0.1 s、20 階建てなら<b>約 2.0 s</b> です。', run: function (a) {
        P.paint(a, RS, 'ax tn tnl cd n');
        rsCard(a, 2, 0.05, '–');
        P.say(a, RS + 'n', 'amber', '教育目的のみです。実際の設計は建築基準法と専門家の解析に従います。公式の情報源を確認してください。');
      }, wait: 4200 },
      { line: [3, 4, 5, 6], say: '地面を周期 Tg で前後に揺らします。<b>増幅率</b>は、同じ力をゆっくり一定にかけた場合に比べて、頂部が何倍揺れるかです。r = Tn / Tg と減衰 ζ で決まります。', run: function (a) {
        P.paint(a, RS, 'ax tn tnl cd n g5');
        rsCard(a, 2, 0.05, '–');
        P.say(a, RS + 'n', 'blue', '青い曲線：減衰 5% (ζ = 0.05) での、地面の各周期に対する増幅率。');
      }, wait: 4000 },
      { line: [7, 8, 9], say: '2 s から遠ければ、建物はほとんど反応しません。0.5 s の速い揺れでは増幅率はわずか <b>0.07</b>、5 s のゆっくりした揺れでは約 <b>1.19</b> で、ほぼ地面について動くだけです。', run: function (a) {
        P.paint(a, RS, 'ax tn tnl cd n g5 pt');
        rsCard(a, 0.5, 0.05, '0.07'); rsMark(a, 0.5, 0.05);
        a.later(900, function () { rsCard(a, 5, 0.05, '1.19'); rsMark(a, 5, 0.05); });
        P.say(a, RS + 'n', 'blue', '0.5 s → 0.07<br>1.0 s → 0.33<br>3.0 s → 1.79<br>5.0 s → 1.19');
      }, wait: 4000 },
      { line: [9], say: '<b>2.0 s</b> では、地面が揺れに合わせて押します。増幅率は <b>10</b> に跳ね上がります。これが共振で、r = 1 での増幅率はちょうど 1 / (2ζ) です。', run: function (a) {
        P.paint(a, RS, 'ax tn tnl cd n g5 pt');
        rsCard(a, 2, 0.05, '10.0'); rsMark(a, 2, 0.05);
        P.say(a, RS + 'n', 'red', '1 / (2 × 0.05) = <b>10</b>。同じ力をゆっくりかけたときの 10 倍の揺れ。');
      }, wait: 4000 },
      { line: [11, 12], say: '時間とともに、揺れは 1 往復ごとに<b>積み上がって</b>いきます：最初の 2 s で 2.7×、20 s で 9.6×、やがて 10× 付近で頭打ちになります。共振周期の揺れでも、短ければ長い揺れより被害は小さくなります。', run: function (a) {
        P.paint(a, RS, 'ax tn tnl cd n g5 pt axt td');
        rsCard(a, 2, 0.05, '10.0'); rsMark(a, 2, 0.05);
        P.say(a, RS + 'n', 'red', '押すたびに少しエネルギーが加わり、減衰が少し取り除く。10× 付近でつり合います。');
      }, wait: 4200 },
      { line: [10], say: '減衰を増やすとピークが平らになります。ζ = 0.20 なら 2 s での増幅率はわずか <b>2.5</b>。日本の多くの高層ビルがダンパーや免震を採用しているのは、まさにこのためです。', run: function (a) {
        P.paint(a, RS, 'ax tn tnl cd n g5 g20 pt axt td');
        rsCard(a, 2, 0.2, '2.50'); rsMark(a, 2, 0.2);
        P.say(a, RS + 'n', 'green', '緑：ζ = 0.20、ピーク 2.5。<br>ダンパーは、ばねのレッスンのダンパーと同じように揺れのエネルギーを熱に変えます。');
      }, wait: 4200 },
      { line: [13], say: '<b>チューンドマスダンパー</b>は、頂部付近に置いた、専用のばねにつながった重い質量で、建物の周期に合わせて調整されています。建物と逆向きに揺れます。質量の 2% で、このモデルのピークは 10 から約 <b>6.1</b> に下がります。', run: function (a) {
        P.paint(a, RS, 'ax tn tnl cd n g5 gt pt axt td');
        rsCard(a, 2, 0.05, '≈ 6.1'); a.move(RS + 'pt', RS_M.x(2) - 7, RS_M.y(rsTmd(2)) - 7);
        P.say(a, RS + 'n', 'purple', '紫：ダンパーあり。1 つのピークが、2 s の両側にある 2 つの低いピークに分かれます。');
      }, wait: 4400 },
      { line: [2, 9], say: '日本で重要な理由：遠くの大地震は、高層ビルの周期に近い数秒の<b>長周期</b>地震動を運ぶことがあります。気象庁がこれに関する情報を発表しています。', run: function (a) {
        P.paint(a, RS, 'ax tn tnl cd n g5 g20 gt axt td');
        rsCard(a, 2, 0.05, '10.0');
        P.say(a, RS + 'n', 'amber', 'このシミュレーターは直感を学ぶためのもので、設計用ではありません。実際の建物については、公式の情報源と構造技術者に確認してください。');
      }, wait: 4400 },
      { line: [5, 6], say: '揺れに合わせた小さな押しは積み重なります。減衰がそれを小さく保ちます。', run: function (a) {
        P.paint(a, RS, 'ax tn tnl cd n g5 g20 gt axt td moral');
        rsCard(a, 2, 0.05, '10.0');
        P.say(a, RS + 'n', 'amber', 'このシミュレーターは直感を学ぶためのもので、設計用ではありません。実際の建物については、公式の情報源と構造技術者に確認してください。');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fixed-timestep': {
      facts: [['固定タイムステップ', '物理は常に同じ DT で進み、描画は画面が許す任意のレートで動く'], ['アキュムレーター', '物理ステップに変換されるのを待っている、経過した実時間'],
        ['死のスパイラル', '追いつきステップに時間がかかりすぎて、次のフレームでさらに多くのステップが必要になること'], ['補間の alpha', 'acc / DT：直前 2 つの物理状態の間のどこを描くか']],
      pitfalls: ['速い QA マシンだけでテストすること：フレームレートのバグは遅いノートPCや 30 Hz のゲーム機で現れます。', 'フレーム時間をクランプしないため、デバッガーでの停止や読み込みのカクつきでゲームが固まること。',
        '補間せずに生の物理状態を描くこと：画面のレートと DT が割り切れないと、カクつきが目に見えます。'],
      uses: ['多くのゲームエンジンが固定の物理更新を用意しています（例：Unity の FixedUpdate）。', 'リプレイ、ロックステップ方式のマルチプレイ、物理の自動回帰テスト。'],
      interview: [{ q: '30 Hz のゲーム機のプレイヤーは PC より低くジャンプします。どう直しますか？', a: '物理をアキュムレーター付きの固定タイムステップに移し、フレーム時間をクランプし、描画は補間します。そのうえで、固定ステップに合わせてジャンプの値を一度調整し直します。' },
        { q: 'アキュムレーターに足す前にフレーム時間をクランプするのはなぜですか？', a: '死のスパイラルを避けるためです。長いカクつきの後、ゲームが大量の追いつきステップを実行し、次のフレームがさらに遅れてしまいます。' }]
    },
    'imu-drift': {
      facts: [['IMU', '慣性計測装置：加速度センサーとジャイロスコープ（磁気センサーを含むことも多い）'], ['バイアス', 'センサーの読み取り値の一定のずれ。積分すると増え続ける誤差になる'],
        ['ゼロ速度更新 (ZUPT)', '別の情報源が静止していると示したときに、速度をゼロに設定すること'], ['センサーフュージョン', '速いがドリフトするセンサーと、遅いが絶対的なセンサーを組み合わせること（相補フィルターやカルマンフィルター）']],
      pitfalls: ['重力を忘れること：静止した加速度センサーは上向きに約 9.8 m/s² を示すので、機器の傾きを使って取り除く必要があります。',
        '工場で一度だけ較正すること：バイアスは温度や経年で変わります。', 'IMU だけによる位置を数秒以上信じること。'],
      uses: ['倉庫ロボット、ドローン、スマートフォンは IMU をマーカー、カメラ、車輪オドメトリ、GNSS と組み合わせます。', '歩数計やフィットネスバンドは、足が地面に着くたびなどのリセットのきっかけを使います。'],
      interview: [{ q: '加速度センサーによる位置がすぐにずれるのはなぜですか？', a: '一定のバイアス b は速度の誤差 b·t、位置の誤差 ½·b·t² になるので、誤差は時間の 2 乗で増えます。' },
        { q: '相補フィルターとは何ですか？', a: '速い変化には速いセンサー、長期の平均には遅い絶対的なセンサーを信頼して混ぜる方法です。例えば、傾きを求めるためのジャイロと加速度センサーの組み合わせです。' }]
    },
    'resonance': {
      facts: [['固有周期', '自由に 1 往復する時間。ばねにつながった質量なら 2π·√(m/k)'], ['共振', '外から揺らす周期が固有周期と一致したときの大きな応答'],
        ['共振時の増幅率', '減衰の小さい系では約 1 / (2ζ)'], ['チューンドマスダンパー', '構造物に合わせて調整した、ばねにつながった補助の質量。位相がずれて揺れ、エネルギーを吸収する']],
      pitfalls: ['1 階あたり 0.1 s の目安を設計値として扱うこと。あくまで大まかな推定で、実際の周期は解析と測定で求めます。',
        '短い揺れだけをシミュレーションして共振は無害だと結論づけること：揺れが積み上がるには多くの周期が必要です。', '速い振動に大きな dt を使うこと：1 周期あたりのステップ数を多く保ちましょう。'],
      uses: ['建物、橋、機械、車のシートの教育ツールや初期段階の確認。', '音響と電子回路：フィルターやスピーカーも共振器です。'],
      interview: [{ q: '減衰は共振をどう変えますか？', a: 'ピークを低く、幅広くします。減衰比 ζ のとき、共振時の増幅率は約 1 / (2ζ)：5% で 10、20% で 2.5。' },
        { q: '遠くの地震が、近くの低い建物より高層ビルを大きく揺らすことがあるのはなぜですか？', a: '長周期の波は減衰が少なく遠くまで伝わり、高層ビルは固有周期が長いため、短周期の揺れが収まった後でも共振することがあるからです。' }]
    }
  });
})();
