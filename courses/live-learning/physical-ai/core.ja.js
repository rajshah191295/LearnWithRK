/* Physical AI track — Foundations (level 'core'): the sense–think–act loop, sensors & perception, SLAM.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (with checks that throw if it drifts),
 * and every step sets its end state explicitly so fast-forward (a.instant) lands on the same picture.
 * CSS: core.css (every class and id prefixed ph1-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var m2 = function (v) { return v.toFixed(2); };
  var neg = function (s) { return s.charAt(0) === '-' ? '−' + s.slice(1) : s; };
  var line = function (id, x1, y1, x2, y2, cls, mk) {
    return '<path id="' + id + '" class="wire ' + (cls || '') + '" d="M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2 + '" pathLength="1"' +
      (mk ? ' marker-end="url(#m-arrow)"' : '') + '/>';
  };
  var poly = function (id, pts, cls) {
    return '<path id="' + id + '" class="wire ' + (cls || '') + '" d="' + pts.map(function (p, k) {
      return (k ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1);
    }).join(' ') + '" pathLength="1"/>';
  };

  var S = [];

  /* ======================= 1. The sense–think–act loop ======================= */
  /* 1-D corridor, all in centimetres so the arithmetic is exact */
  var ST_WALL = 200, ST_STOP = 30, ST_SPEED = 100;            /* cm, cm, cm/s */
  var stRun = function (hz) {
    var step = ST_SPEED / hz, x = 0, ticks = 0, pos = [0];
    for (;;) {
      if (ST_WALL - x <= ST_STOP) return { hz: hz, step: step, x: x, ticks: ticks, bump: false, pos: pos };
      x = Math.min(x + step, ST_WALL); ticks++; pos.push(x);
      if (x >= ST_WALL) return { hz: hz, step: step, x: x, ticks: ticks, bump: true, pos: pos };
    }
  };
  var ST_F = stRun(20), ST_S = stRun(2);
  if (ST_F.bump || ST_F.x !== 170 || ST_F.ticks !== 34 || !ST_S.bump || ST_S.ticks !== 4 || ST_S.step !== 50) throw new Error('sense-think-act: data');
  var stM = function (cm) { return m2(cm / 100) + ' m'; };
  var ST_PX = function (cm) { return 90 + cm * 3; };          /* robot front, px */
  var ST_LY = [122, 218];                                      /* lane tops */
  var ST_BX = function (k) { return 30 + k * 195; };
  var stLane = function (k, r) {
    var y = ST_LY[k], p = 'ph1-st-' + k;
    return I(p + 'l', 30, y - 22, 'ループ <b>' + r.hz + ' Hz</b> · チェック間に <b>' + r.step + ' cm</b> 移動 · 停止する距離 <b>' +
        stM(ST_STOP) + '</b>', { cls: 'label hidden' }) +
      I(p + 'r', 30, y, '', { w: 740, h: 64, cls: 'region hidden' }) +
      I(p + 'stop', ST_PX(ST_WALL - ST_STOP), y + 6, '', { w: 0, h: 52, cls: 'ph1-stop hidden' }) +
      I(p + 'w', ST_PX(ST_WALL), y + 6, '', { w: 14, h: 52, cls: 'ph1-wall hidden' }) +
      r.pos.map(function (c, j) { return I(p + 'd' + j, ST_PX(c) - 3, y + 53, '', { w: 6, h: 6, cls: 'ph1-dot hidden' }); }).join('') +
      I(p + 'ray', ST_PX(0), y + 31, '', { w: ST_WALL * 3, h: 0, cls: 'ph1-ray hidden' }) +
      I(p + 'bot', ST_PX(0) - 48, y + 17, '<i class="ph1-wh"></i><i class="ph1-wh ph1-wh2"></i><b class="ph1-eye"></b>',
        { w: 48, h: 30, cls: 'ph1-bot blue hidden' });
  };
  /* put lane k's robot at x cm; dots 0..j shown */
  var stAt = function (a, k, cm, j, dur) {
    var p = 'ph1-st-' + k, y = ST_LY[k];
    a.css(p + 'bot', '--d', (dur || 0.6) + 's');
    a.move(p + 'bot', ST_PX(cm) - 48, y + 17);
    a.css(p + 'ray', '--d', (dur || 0.6) + 's');
    a.move(p + 'ray', ST_PX(cm), y + 31);
    a.css(p + 'ray', 'width', Math.max(0, (ST_WALL - cm) * 3) + 'px');
    var n = (k ? ST_S : ST_F).pos.length;
    range(n).forEach(function (q) { if (q <= j) a.show(p + 'd' + q); else a.hide(p + 'd' + q); });
  };
  var ST_VAL = ['ph1-st-v0', 'ph1-st-v1', 'ph1-st-v2', 'ph1-st-v3'], ST_BOX = ids('ph1-st-b', 4);
  var stVals = function (a, cm, moving) {
    var gap = ST_WALL - cm;
    a.text(ST_VAL[0], '距離 = <b>' + stM(gap) + '</b>');
    a.text(ST_VAL[1], '壁まで <b>' + stM(gap) + '</b>');
    a.text(ST_VAL[2], gap > ST_STOP ? m2(gap / 100) + ' &gt; ' + m2(ST_STOP / 100) + ' → <b>進む</b>' : m2(gap / 100) + ' ≤ ' + m2(ST_STOP / 100) + ' → <b>停止</b>');
    a.text(ST_VAL[3], moving ? '走行 <b>' + (ST_SPEED / 100).toFixed(1) + ' m/s</b>' : 'モーター <b>0.0 m/s</b>');
  };
  var stFocus = function (a, k) { a.rm(ST_BOX, 'glow'); if (k >= 0) a.add('ph1-st-b' + k, 'glow'); };
  var ST_NAMES = ['1 · センシング', '2 · 信念の更新', '3 · 判断', '4 · 行動'];

  S.push({
    level: 'core', id: 'sense-think-act', title: 'Sense–Think–Act ループ（認識・判断・行動）', pillar: '制御ループ', file: 'loop.py',
    tag: 'ロボットは<b>センシング</b>し、信念を更新し、<b>判断</b>して<b>行動</b>します。これを 1 秒間に何度も繰り返します。',
    code: [
      'WALL, STOP = 2.00, 0.30   # metres',
      'SPEED = 1.0               # m/s',
      '',
      'def read_lidar(x):        # fake sensor',
      '    return WALL - x',
      '',
      'def run(rate_hz):',
      '    dt = 1 / rate_hz      # s per loop',
      '    x, ticks = 0.0, 0',
      '    while True:',
      '        gap = read_lidar(x)       # 1 sense',
      '        belief = {"ahead": gap}   # 2 update',
      '        go = belief["ahead"] > STOP',
      '        if not go:                # 3 decide',
      '            return f"stopped at {gap:.2f} m"',
      '        x += SPEED * dt           # 4 act',
      '        ticks += 1',
      '        if x >= WALL:',
      '            return f"BUMP on tick {ticks}"',
      '',
      'print(run(20))  # stopped at 0.30 m',
      'print(run(2))   # BUMP on tick 4'
    ].join('\n'),
    html: svg(
      range(3).map(function (k) { return line('ph1-st-a' + k, ST_BX(k) + 157, 59, ST_BX(k + 1) - 5, 59, 'ph1-flow', true); }).join('') +
      '<path id="ph1-st-ar" class="wire ph1-flow" d="M692,30 L692,16 L107,16 L107,26" pathLength="1" marker-end="url(#m-arrow)"/>'
    ) +
      ST_NAMES.map(function (n, k) {
        return I('ph1-st-b' + k, ST_BX(k), 30, '<div class="ph1-bh">' + n + '</div><div class="ph1-bv" id="ph1-st-v' + k + '">–</div>',
          { w: 155, h: 58, cls: 'ph1-box ' + ['blue', 'purple', 'amber', 'green'][k] + ' hidden' });
      }).join('') +
      I('ph1-st-rate', 300, 3, 'ループ：<b id="ph1-st-dt">50 ms</b> ごと · <b id="ph1-st-hz">20 Hz</b>', { w: 200, cls: 'chip ph1-center hidden' }) +
      stLane(0, ST_F) + stLane(1, ST_S) +
      I('ph1-st-bang', 712, ST_LY[1] + 18, '衝突！', { cls: 'badge red hidden' }) +
      I('ph1-st-ca', 30, 300, '<div class="hd">20 Hz · 1.0 m/s ÷ 20 = ' + ST_F.step + ' cm / ティック</div>' +
        '<div class="field"><i>' + ST_F.ticks + ' ティック後</i><b>壁の ' + stM(ST_WALL - ST_F.x) + ' 手前で停止 ✓</b></div>', { w: 360, cls: 'card green hidden' }) +
      I('ph1-st-cb', 410, 300, '<div class="hd">2 Hz · 1.0 m/s ÷ 2 = ' + ST_S.step + ' cm / ティック</div>' +
        '<div class="field"><i>ティック ' + ST_S.ticks + '</i><b>壁に衝突 ✗</b></div>', { w: 360, cls: 'card red hidden' }) +
      moral('ph1-st-moral', 398, '1 ティックの移動量が安全マージンより小さくなるほど速くループする'),
    steps: [
      { line: [6, 7, 8, 9], say: 'ロボットは 1 つのループを繰り返し実行します：<b>センシング</b>、<b>信念</b>の更新、<b>判断</b>、<b>行動</b>。ここでは<b>1 秒間に 20 回</b>ループします。', run: function (a) {
        a.show(ST_BOX); a.draw('ph1-st-a0 ph1-st-a1 ph1-st-a2 ph1-st-ar'); a.show('ph1-st-rate');
        a.show('ph1-st-0l ph1-st-0r ph1-st-0stop ph1-st-0w ph1-st-0bot');
        stAt(a, 0, 0, -1);
        a.hide('ph1-st-0ray');
      }, wait: 3000 },
      { line: [10, 3, 4], say: '<b>センシング</b>：距離センサが壁までの距離を測ります：<b>' + stM(ST_WALL) + '</b>。', run: function (a) {
        stFocus(a, 0);
        a.show('ph1-st-0ray'); stAt(a, 0, 0, 0);
        a.text(ST_VAL[0], '距離 = <b>' + stM(ST_WALL) + '</b>');
      }, wait: 2600 },
      { line: 11, say: '<b>信念の更新</b>：ロボットは世界についての自分なりの把握を保持します。「壁は ' + stM(ST_WALL) + ' 先にある」。', run: function (a) {
        stFocus(a, 1);
        a.text(ST_VAL[1], '壁まで <b>' + stM(ST_WALL) + '</b>');
      }, wait: 2600 },
      { line: [12, 13], say: '<b>判断</b>：距離が安全マージン ' + stM(ST_STOP) + ' より大きいので、進み続けます。', run: function (a) {
        stFocus(a, 2);
        a.text(ST_VAL[2], m2(ST_WALL / 100) + ' &gt; ' + m2(ST_STOP / 100) + ' → <b>進む</b>');
      }, wait: 2600 },
      { line: [15, 16], say: '<b>行動</b>：50 ms 後の次のティックまで、モーターは 1.0 m/s で駆動し、ロボットは <b>' + ST_F.step + ' cm</b> 進みます。', run: function (a) {
        stFocus(a, 3);
        a.text(ST_VAL[3], '走行 <b>' + (ST_SPEED / 100).toFixed(1) + ' m/s</b>');
        stAt(a, 0, ST_F.pos[1], 1);
      }, wait: 2600 },
      { line: [9, 10, 11, 12, 13, 14], say: 'これを繰り返します。点 1 つが 1 ティックです。<b>' + ST_F.ticks + ' ティック</b>後には距離が ' + stM(ST_WALL - ST_F.x) + ' になり、ロボットはちょうど線の上で停止します。', run: function (a) {
        stFocus(a, -1);
        stAt(a, 0, ST_F.x, ST_F.pos.length - 1, 2.6);
        var n = ST_F.pos.length;
        range(n).forEach(function (q) { a.hide('ph1-st-0d' + q); a.later(q * 2600 / n, function () { a.show('ph1-st-0d' + q); }); });
        a.later(2600, function () { stVals(a, ST_F.x, false); tone(a, 'ph1-st-0bot', 'green'); a.show('ph1-st-ca'); });
      }, wait: 4200 },
      { line: [7, 21], say: '今度は同じロボットが<b>1 秒間に 2 回</b>しかループしません。1.50 m の地点で距離は 0.50 m。0.30 より大きいので、さらに 0.5 秒進みます。', run: function (a) {
        a.text('ph1-st-dt', '500 ms'); a.text('ph1-st-hz', '2 Hz'); a.flash('ph1-st-rate');
        a.show('ph1-st-1l ph1-st-1r ph1-st-1stop ph1-st-1w ph1-st-1bot ph1-st-1ray');
        stAt(a, 1, 0, 0);
        range(3).forEach(function (q) { a.later(400 + q * 600, function () { stAt(a, 1, ST_S.pos[q + 1], q + 1); }); });
        a.later(2200, function () { stVals(a, ST_S.pos[3], true); stFocus(a, 2); });
      }, wait: 3800 },
      { line: [15, 17, 18], say: '次のティックまでに <b>' + ST_S.step + ' cm</b> 進み、壁に激突します。判断は正しかったのですが、<b>遅すぎた</b>のです。', run: function (a) {
        stFocus(a, 3);
        stAt(a, 1, ST_S.x, ST_S.pos.length - 1);
        a.hide('ph1-st-1ray');
        a.later(500, function () {
          tone(a, 'ph1-st-1bot', 'red'); a.flash('ph1-st-1bot', 'shake'); a.show('ph1-st-bang ph1-st-cb');
          a.text(ST_VAL[0], '距離 = <b>' + stM(0) + '</b>'); a.text(ST_VAL[1], '壁まで <b>' + stM(0) + '</b>');
          a.text(ST_VAL[2], '遅すぎた'); a.text(ST_VAL[3], '<b>衝突</b>');
        });
      }, wait: 3000 },
      { line: [20, 21], say: '目安：<b>1 ティックの移動距離 = 速度 ÷ ループ周波数</b>。これを安全マージンより十分小さく保つか、減速しましょう。', run: function (a) {
        stFocus(a, -1);
        a.add('ph1-st-ca ph1-st-cb', 'glow');
        a.show('ph1-st-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Sensors & perception ======================= */
  var PC_ROOM = { x0: -1.5, x1: 2.5, y0: -1.2, y1: 1.6 };      /* metres, robot at (0, 0) facing +x */
  var PC_OBJ = { x: 1.25, y: 0.75, r: 0.30 };                  /* a barrel */
  var PC_N = 72, PC_STEP = 5, PC_A0 = -90, PC_JUMP = 0.5, PC_WIDE = 1.0;   /* beam i points at PC_A0 + i·5° */
  var pcAng = function (i) { return PC_A0 + i * PC_STEP; };
  var rad = function (d) { return d * Math.PI / 180; };
  var pcWall = function (a) {
    var c = Math.cos(a), s = Math.sin(a), t = 1e9, R = PC_ROOM;
    if (c > 1e-9) t = Math.min(t, R.x1 / c); if (c < -1e-9) t = Math.min(t, R.x0 / c);
    if (s > 1e-9) t = Math.min(t, R.y1 / s); if (s < -1e-9) t = Math.min(t, R.y0 / s);
    return t;
  };
  var pcObj = function (a) {
    var b = Math.cos(a) * PC_OBJ.x + Math.sin(a) * PC_OBJ.y, q = PC_OBJ.x * PC_OBJ.x + PC_OBJ.y * PC_OBJ.y - PC_OBJ.r * PC_OBJ.r, D = b * b - q;
    return D < 0 || b < 0 ? 1e9 : b - Math.sqrt(D);
  };
  var PC_R = range(PC_N).map(function (i) { var a = rad(pcAng(i)); return +Math.min(pcWall(a), pcObj(a)).toFixed(2); });
  var PC_P = PC_R.map(function (r, i) { var a = rad(pcAng(i)); return [r * Math.cos(a), r * Math.sin(a)]; });
  var dist = function (p, q) { return Math.hypot(p[0] - q[0], p[1] - q[1]); };
  var PC_SEG = (function () {
    var segs = [], cur = [0];
    for (var i = 1; i < PC_N; i++) { if (dist(PC_P[i], PC_P[i - 1]) > PC_JUMP) { segs.push(cur); cur = []; } cur.push(i); }
    segs.push(cur);
    return segs;
  })();
  var pcWidth = function (s) { return dist(PC_P[s[0]], PC_P[s[s.length - 1]]); };
  var PC_OBJS = PC_SEG.filter(function (s) { return s.length >= 3 && pcWidth(s) < PC_WIDE; });
  var PC_B = PC_OBJS[0] || [];
  var PC_WS = PC_SEG.filter(function (s) { return s !== PC_B; });
  var PC_W = PC_WS.reduce(function (r, s) { return r.concat(s); }, []);
  var PC_NEAR = PC_B.reduce(function (m, k) { return PC_R[k] < PC_R[m] ? k : m; }, PC_B[0]);
  if (PC_SEG.length !== 3 || PC_OBJS.length !== 1 || PC_B.join() !== '22,23,24,25,26' || pcAng(PC_NEAR) !== 30 || m2(PC_R[PC_NEAR]) !== '1.16' ||
      PC_W.length !== 67 || pcWidth(PC_WS[0]) < 2 || pcWidth(PC_WS[1]) < 2) throw new Error('perception: data');
  var PC_RMAX = Math.max.apply(null, PC_R);
  /* top view: 82 px per metre */
  var PC_X = function (x) { return 371 + (x - PC_ROOM.x0) * 82; };
  var PC_Y = function (y) { return 48 + (PC_ROOM.y1 - y) * 82; };
  var PC_O = [PC_X(0), PC_Y(0)];
  var pcPx = function (i) { return [PC_X(PC_P[i][0]), PC_Y(PC_P[i][1])]; };
  var pcBeams = range(PC_N).map(function (i) { return 'ph1-pc-b' + i; });
  var pcPts = range(PC_N).map(function (i) { return 'ph1-pc-p' + i; });
  var pcBars = range(PC_N).map(function (i) { return 'ph1-pc-r' + i; });
  /* depth camera: 90° field of view, left edge = +45° */
  var PC_DEP = range(19).map(function (k) { return (45 - 5 * k - PC_A0) / PC_STEP; });
  var pcShade = function (r) { return Math.round(15 + 70 * Math.max(0, Math.min(1, (2.8 - r) / 1.8))); };
  /* camera picture: where the barrel's edges fall in the 90° image */
  var PC_BRG = Math.atan2(PC_OBJ.y, PC_OBJ.x) * 180 / Math.PI;
  var PC_HALF = Math.asin(PC_OBJ.r / Math.hypot(PC_OBJ.x, PC_OBJ.y)) * 180 / Math.PI;
  var pcImgX = function (deg) { return Math.round((45 - deg) / 90 * 236); };
  /* ring around the obstacle points */
  var PC_BC = PC_B.reduce(function (c, k) { var p = pcPx(k); return [c[0] + p[0] / PC_B.length, c[1] + p[1] / PC_B.length]; }, [0, 0]);
  var PC_BRAD = Math.round(PC_B.reduce(function (m, k) { return Math.max(m, dist(pcPx(k), PC_BC)); }, 0) + 11);
  var pcInfo = function (a, hd, f0, v0, f1, v1) {
    a.text('ph1-pc-ih', hd); a.text('ph1-pc-f0', f0); a.set('ph1-pc-v0', v0); a.text('ph1-pc-f1', f1); a.set('ph1-pc-v1', v1);
  };
  var pcSweep = function (a, from, to, ms) {
    range(to - from).forEach(function (q) {
      var i = from + q;
      a.later(q * ms, function () { a.draw(pcBeams[i]); a.add(pcPts[i], 'ph1-on'); });
    });
  };

  S.push({
    level: 'core', id: 'perception', title: 'センサと知覚', pillar: '知覚', file: 'perceive.py',
    tag: 'カメラは色を捉え、<b>LiDAR</b> や深度センサは距離を測ります。LiDAR のスキャンを<b>点群</b>に変換し、さらに物体に変換します。',
    code: [
      'from math import cos, sin, radians, dist',
      'def to_points(ranges, start=-90, step=5):',
      '    pts = []               # polar -> x, y',
      '    for i, r in enumerate(ranges):',
      '        a = radians(start + i * step)',
      '        pts.append((r * cos(a), r * sin(a)))',
      '    return pts',
      '',
      'def segment(pts, jump=0.5):    # cut at gaps',
      '    segs, cur = [], [0]',
      '    for i in range(1, len(pts)):',
      '        if dist(pts[i], pts[i - 1]) > jump:',
      '            segs.append(cur); cur = []',
      '        cur.append(i)',
      '    segs.append(cur)',
      '    return segs',
      '',
      'ranges = lidar.read()    # 72 beams, metres',
      'pts = to_points(ranges)  # the point cloud',
      'objs = [s for s in segment(pts)',
      '        if len(s) >= 3 and',
      '        dist(pts[s[0]], pts[s[-1]]) < 1.0]',
      'for s in objs:',
      '    i = min(s, key=lambda k: ranges[k])',
      '    print(f"{ranges[i]:.2f} m, {5*i - 90}°")'
    ].join('\n'),
    html: svg(
      '<rect id="ph1-pc-room" class="ph1-room" x="' + PC_X(PC_ROOM.x0) + '" y="' + PC_Y(PC_ROOM.y1) + '" width="' + ((PC_ROOM.x1 - PC_ROOM.x0) * 82) +
        '" height="' + ((PC_ROOM.y1 - PC_ROOM.y0) * 82).toFixed(1) + '"/>' +
      '<circle id="ph1-pc-obj" class="ph1-obj" cx="' + PC_X(PC_OBJ.x) + '" cy="' + PC_Y(PC_OBJ.y) + '" r="' + PC_OBJ.r * 82 + '"/>' +
      range(PC_N).map(function (i) { var p = pcPx(i); return line(pcBeams[i], PC_O[0], PC_O[1], p[0].toFixed(1), p[1].toFixed(1), 'ph1-beam'); }).join('') +
      range(PC_N).map(function (i) {
        var p = pcPx(i);
        return '<circle id="' + pcPts[i] + '" class="ph1-pt blue" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.2"/>';
      }).join('') +
      range(PC_SEG.length - 1).map(function (k) {
        var u = pcPx(PC_SEG[k][PC_SEG[k].length - 1]), v = pcPx(PC_SEG[k + 1][0]);
        return line('ph1-pc-j' + k, u[0], u[1], v[0], v[1], 'ph1-jump');
      }).join('') +
      line('ph1-pc-near', PC_O[0], PC_O[1], pcPx(PC_NEAR)[0], pcPx(PC_NEAR)[1], 'ph1-near', true)
    ) +
      /* left column: three sensors */
      I('ph1-pc-cam', 24, 8, '<div class="hd">カメラ · 色のみ</div>' +
        '<div class="ph1-cam"><i class="ph1-cam-b" style="left:' + pcImgX(PC_BRG + PC_HALF) + 'px;width:' + (pcImgX(PC_BRG - PC_HALF) - pcImgX(PC_BRG + PC_HALF)) + 'px"></i></div>' +
        '<div class="ph1-cap">ピクセル：赤・緑・青 · <b>何</b>に見えるか</div>', { w: 262, cls: 'card purple hidden' }) +
      I('ph1-pc-lid', 24, 128, '<div class="hd">LiDAR · ' + PC_N + ' 個の距離</div>' +
        '<div class="ph1-bars">' + range(PC_N).map(function (i) {
          return '<i id="' + pcBars[i] + '" style="height:' + Math.round(PC_R[i] / PC_RMAX * 42) + 'px"></i>';
        }).join('') + '</div>' +
        '<div class="ph1-cap">' + PC_STEP + '° ごとにビーム 1 本 · 物が<b>どこ</b>にあるか</div>', { w: 262, cls: 'card blue hidden' }) +
      I('ph1-pc-dep', 24, 248, '<div class="hd">深度カメラ · ピクセルごと</div>' +
        '<div class="ph1-dep">' + PC_DEP.map(function (i) {
          return '<i style="background:color-mix(in srgb, var(--green) ' + pcShade(PC_R[i]) + '%, var(--card))"></i>';
        }).join('') + '</div>' +
        '<div class="ph1-cap">90° の視野 · <b>色が濃いほど近い</b></div>', { w: 262, cls: 'card green hidden' }) +
      /* right: top view */
      I('ph1-pc-top', 300, 10, '<span class="region-l">上面図 · LiDAR スキャン</span>', { w: 470, h: 376, cls: 'region hidden' }) +
      I('ph1-pc-bot', PC_O[0] - 13, PC_O[1] - 13, '<i class="ph1-spin"></i>', { w: 26, h: 26, cls: 'ph1-lidar blue hidden' }) +
      I('ph1-pc-ring', PC_BC[0] - PC_BRAD, PC_BC[1] - PC_BRAD, '', { w: 2 * PC_BRAD, h: 2 * PC_BRAD, cls: 'ph1-ring red hidden' }) +
      I('ph1-pc-nl', Math.round((PC_O[0] + pcPx(PC_NEAR)[0]) / 2) + 6, Math.round((PC_O[1] + pcPx(PC_NEAR)[1]) / 2) + 4,
        m2(PC_R[PC_NEAR]) + ' m · ' + pcAng(PC_NEAR) + '°', { cls: 'chip red hidden' }) +
      I('ph1-pc-info', 316, 286, '<div class="hd" id="ph1-pc-ih">–</div>' +
        '<div class="field"><i id="ph1-pc-f0">–</i><b id="ph1-pc-v0">–</b></div>' +
        '<div class="field"><i id="ph1-pc-f1">–</i><b id="ph1-pc-v1">–</b></div>', { w: 438, cls: 'card amber hidden' }) +
      moral('ph1-pc-moral', 398, 'センサは数値を出し、知覚がそれを物体と距離に変える'),
    steps: [
      { line: 17, say: 'ロボットが部屋の中に立っていて、左前方に樽があります。<b>カメラ</b>は色と形を捉えますが、ピクセルからはどれだけ離れているかは分かりません。', run: function (a) {
        a.show('ph1-pc-top ph1-pc-bot ph1-pc-cam');
        a.add('ph1-pc-room ph1-pc-obj', 'ph1-on');
      }, wait: 3000 },
      { line: 17, say: '<b>LiDAR</b> はレーザーを回転させ、各反射が戻るまでの時間を計ります：<b>' + PC_N + ' 個の距離</b>を、 ' + PC_STEP + '° ごとに右側から順に計測します。距離は正確ですが、色はありません。', run: function (a) {
        a.show('ph1-pc-lid');
      }, wait: 2800 },
      { line: 17, say: '<b>深度カメラ</b>は前方のピクセルごとに距離を返します。樽は左側の近い領域として現れます。', run: function (a) {
        a.show('ph1-pc-dep');
      }, wait: 2800 },
      { line: [1, 2, 3, 4, 5, 6], say: 'LiDAR の各測定値を点に変換します：<b>x = r·cos a</b>、<b>y = r·sin a</b>。ビームが回転していき…', run: function (a) {
        a.add('ph1-pc-bot', 'ph1-spinning');
        a.show('ph1-pc-info');
        pcInfo(a, '極座標 → x, y', 'ビーム ' + PC_NEAR + ': r = ' + m2(PC_R[PC_NEAR]) + ', a = ' + pcAng(PC_NEAR) + '°', '(' + m2(PC_P[PC_NEAR][0]) + ', ' + m2(PC_P[PC_NEAR][1]) + ')', 'ここまでの点数', String(PC_N / 2));
        pcSweep(a, 0, PC_N / 2, 30);
      }, wait: 2800 },
      { line: [17, 18], say: '…一周します。 ' + PC_N + ' 個の点が<b>点群</b>です。部屋の壁と樽が、距離だけで描かれています。', run: function (a) {
        pcSweep(a, PC_N / 2, PC_N, 30);
        a.set('ph1-pc-v1', String(PC_N));
        a.later(1300, function () { a.rm(pcBeams, 'drawn'); a.rm('ph1-pc-bot', 'ph1-spinning'); a.rm('ph1-pc-obj', 'ph1-on'); });
      }, wait: 3200 },
      { line: [8, 9, 10, 11, 12, 13, 14, 15], say: '点を順にたどります。次の点が <b>' + m2(PC_JUMP) + ' m</b> 以上離れていたら、新しい<b>セグメント</b>を始めます。飛びが 2 回 → <b>3 セグメント</b>。', run: function (a) {
        a.draw('ph1-pc-j0 ph1-pc-j1');
        var wl = PC_WS.map(function (w) { return pcWidth(w).toFixed(1) + ' m'; }).join(', ');
        tone(a, PC_W.map(function (k) { return pcPts[k]; }), 'blue');
        tone(a, PC_B.map(function (k) { return pcPts[k]; }), 'amber');
        pcInfo(a, 'セグメント分割：間隔 &gt; ' + m2(PC_JUMP) + ' m', 'A と C', PC_WS[0].length + ' + ' + PC_WS[1].length + ' 点 · ' + wl + ' の長さ',
          'セグメント B', PC_B.length + ' 点 · ' + m2(pcWidth(PC_B)) + ' m 幅');
      }, wait: 3400 },
      { line: [19, 20, 21], say: '<b>3 点以上</b>で幅が <b> ' + PC_WIDE.toFixed(1) + ' m 未満</b>のセグメントを残します。長いものは壁、小さいものは<b>障害物</b>です。', run: function (a) {
        a.rm('ph1-pc-j0 ph1-pc-j1', 'drawn');
        tone(a, PC_W.map(function (k) { return pcPts[k]; }), 'gray');
        tone(a, PC_B.map(function (k) { return pcPts[k]; }), 'red');
        a.add(PC_B.map(function (k) { return pcBars[k]; }), 'ph1-hit');
        a.show('ph1-pc-ring');
        pcInfo(a, 'フィルタ：3 点以上かつ &lt; ' + PC_WIDE.toFixed(1) + ' m 幅', 'A と C', '幅が広すぎる → 壁', 'セグメント B', '小さい → 障害物');
      }, wait: 3200 },
      { line: [22, 23, 24], say: '最も近い点は <b>' + m2(PC_R[PC_NEAR]) + ' m</b>、方向は <b>' + pcAng(PC_NEAR) + '°</b>（左方向）です。これでプランナーは何を避ければよいか分かります。', run: function (a) {
        a.draw('ph1-pc-near'); a.show('ph1-pc-nl');
        pcInfo(a, '障害物を検出', '最も近い点', m2(PC_R[PC_NEAR]) + ' m', '方位', pcAng(PC_NEAR) + '°（正面から左）');
      }, wait: 3000 },
      { line: [17, 18, 19, 20, 21, 22, 23, 24], say: 'カメラは<b>何か</b>を、LiDAR と深度センサは<b>どこか</b>を教えてくれます。実際のロボットは両方を融合します。', run: function (a) {
        a.show('ph1-pc-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Localization & mapping (SLAM) ======================= */
  var D2R = Math.PI / 180;
  var SL_START = [1.5, 1.5, 0];
  var SL_ROOM = [6, 5];                                        /* walls at x = 0, 6 and y = 0, 5 */
  var SL_LEGS = [[0, 6], [90, 4], [180, 6], [270, 4]];         /* heading (deg), steps of 0.5 m */
  var SL_YAW = [1, 2, 1.5, 2.5, 1, 1.5, 2, 1, 1.5, 2, 1, 2.5, 1.5, 1, 2, 1.5, 1, 2, 1.5, 1];  /* odometry heading error per step, deg */
  var SL_NX = 14, SL_NY = 12, SL_CELL = 0.5;                   /* grid covers −0.5 … 6.5 × −0.5 … 5.5 */
  var SL_TRUTH = [SL_START.slice()], SL_MOVES = [];
  SL_LEGS.forEach(function (lg, li) {
    for (var k = 0; k < lg[1]; k++) {
      var p = SL_TRUTH[SL_TRUTH.length - 1], th = lg[0] * D2R;
      SL_TRUTH.push([p[0] + 0.5 * Math.cos(th), p[1] + 0.5 * Math.sin(th), th]);
      SL_MOVES.push([0.5, (k === 0 && li > 0 ? 90 : 0) + SL_YAW[SL_MOVES.length]]);
    }
  });
  var slInteg = function (fix) {
    var P = [SL_START.slice()];
    SL_MOVES.forEach(function (m) {
      var p = P[P.length - 1], th = p[2] + (m[1] + fix) * D2R;
      P.push([p[0] + m[0] * Math.cos(th), p[1] + m[0] * Math.sin(th), th]);
    });
    return P;
  };
  var SL_N = SL_MOVES.length;
  var SL_ODO = slInteg(0);
  var SL_END = SL_TRUTH[SL_N];                                 /* what landmark L tells us */
  var SL_FIX = (SL_END[2] - SL_ODO[SL_N][2]) / D2R / SL_N;     /* degrees per step */
  var SL_COR = slInteg(SL_FIX);
  var slRay = function (p, a) {
    var c = Math.cos(a), s = Math.sin(a), t = 1e9;
    if (c > 1e-9) t = Math.min(t, (SL_ROOM[0] - p[0]) / c); if (c < -1e-9) t = Math.min(t, -p[0] / c);
    if (s > 1e-9) t = Math.min(t, (SL_ROOM[1] - p[1]) / s); if (s < -1e-9) t = Math.min(t, -p[1] / s);
    return t;
  };
  var SL_SCANS = SL_TRUTH.map(function (p) { return range(4).map(function (k) { return slRay(p, p[2] + k * Math.PI / 2); }); });
  var slKey = function (x, y) {
    var i = Math.floor((x + 0.5) / SL_CELL), j = Math.floor((y + 0.5) / SL_CELL);
    return i < 0 || j < 0 || i >= SL_NX || j >= SL_NY ? null : i + '_' + j;
  };
  /* map from the first n poses: lists of free and occupied cell keys */
  var slBuild = function (P, n) {
    var occ = {}, free = {};
    for (var q = 0; q < n; q++) {
      var p = P[q];
      SL_SCANS[q].forEach(function (r, k) {
        var a = p[2] + k * Math.PI / 2, c, s;
        for (s = 0; s < r - 0.05; s += 0.1) { c = slKey(p[0] + s * Math.cos(a), p[1] + s * Math.sin(a)); if (c) free[c] = 1; }
        c = slKey(p[0] + (r + 0.25) * Math.cos(a), p[1] + (r + 0.25) * Math.sin(a)); if (c) occ[c] = 1;
      });
    }
    var o = Object.keys(occ), f = Object.keys(free).filter(function (k) { return !occ[k]; });
    var off = o.filter(function (k) { var ij = k.split('_').map(Number); return ij[0] > 0 && ij[0] < SL_NX - 1 && ij[1] > 0 && ij[1] < SL_NY - 1; });
    return { occ: o, free: f, off: off.length };
  };
  var SL_MO = range(SL_N + 1).map(function (n) { return slBuild(SL_ODO, n + 1); });
  var SL_MC = slBuild(SL_COR, SL_N + 1);
  var slDev = function (P, q) { return Math.hypot(P[q][0] - SL_TRUTH[q][0], P[q][1] - SL_TRUTH[q][1]); };
  var SL_DRIFT = slDev(SL_ODO, SL_N);
  var SL_RESID = Math.max.apply(null, range(SL_N + 1).map(function (q) { return slDev(SL_COR, q); }));
  var slDeg = function (th) { return ((Math.round(th / D2R) % 360) + 360) % 360 + '°'; };
  var SL_HERR = Math.round((SL_END[2] - SL_ODO[SL_N][2]) / D2R);
  if (SL_N !== 20 || SL_HERR !== -31 || m2(SL_DRIFT) !== '0.93' || SL_MO[SL_N].off < 10 || SL_MC.off !== 0 || SL_RESID > 0.05 ||
      slDeg(SL_ODO[SL_N][2]) !== '301°') throw new Error('slam: data');
  /* pixels: 28 px per 0.5 m cell */
  var SL_X = function (x) { return 30 + (x + 0.5) * 56; };
  var SL_Y = function (y) { return 24 + (5.5 - y) * 56; };
  var slPx = function (p) { return [SL_X(p[0]), SL_Y(p[1])]; };
  var SL_CELLS = [];
  range(SL_NY).forEach(function (j) { range(SL_NX).forEach(function (i) { SL_CELLS.push(i + '_' + j); }); });
  var slCid = function (k) { return 'ph1-sl-c' + k; };
  var SL_CIDS = SL_CELLS.map(slCid);
  var SL_DOTS = ids('ph1-sl-d', SL_N + 1);
  var SL_L = [1.5, -0.25];                                     /* landmark sign, drawn inside the south wall */
  var SL_RL = SL_SCANS[SL_N][0];                               /* range to L when it is seen again */
  var SL_GHOST = [SL_ODO[SL_N][0] + SL_RL * Math.cos(SL_ODO[SL_N][2]), SL_ODO[SL_N][1] + SL_RL * Math.sin(SL_ODO[SL_N][2])];
  var slPaint = function (a, m) {
    a.rm(SL_CIDS, 'ph1-free ph1-occ');
    a.add(m.free.map(slCid), 'ph1-free');
    a.add(m.occ.map(slCid), 'ph1-occ');
    a.set('ph1-sl-mo', String(m.occ.length));
    a.set('ph1-sl-mx', String(m.off));
  };
  var slRobot = function (a, P, q) {
    var p = slPx(P[q]);
    a.move('ph1-sl-bot', p[0] - 13, p[1] - 13);
    a.css('ph1-sl-boti', 'transform', 'rotate(' + (-P[q][2] / D2R).toFixed(1) + 'deg)');
  };
  var slPose = function (a, P, q) {
    a.set('ph1-sl-pv', '(' + m2(P[q][0]) + ', ' + m2(P[q][1]) + ') ' + slDeg(P[q][2]));
    a.set('ph1-sl-dv', m2(slDev(P, q)) + ' m');
  };
  /* drive the odometry estimate from pose `from` to pose `to` */
  var slDrive = function (a, from, to) {
    range(to - from + 1).forEach(function (q) {
      var n = from + q;
      a.later(q * 280, function () {
        slRobot(a, SL_ODO, n); a.show(SL_DOTS[n]); slPaint(a, SL_MO[n]); slPose(a, SL_ODO, n);
      });
    });
  };
  var SL_LEGEND = [['ph1-sw', '未知'], ['ph1-sw ph1-free', '空き'], ['ph1-sw ph1-occ', '占有'], ['ph1-sw ph1-swo', 'オドメトリ'], ['ph1-sw ph1-swc', '補正後']];

  S.push({
    level: 'core', id: 'slam', title: '自己位置推定と地図作成（SLAM）', pillar: '対応関係', file: 'slam.py',
    tag: '地図を作りながら、その中での自分の位置を推定します。以前見た<b>場所を認識</b>したら、ドリフトを補正します。',
    code: [
      'from math import cos, sin, pi',
      'def integrate(moves, fix=0.0):  # odometry',
      '    poses = [(1.5, 1.5, 0.0)]  # x, y, th',
      '    for dist, turn in moves:  # 0.5 m steps',
      '        x, y, th = poses[-1]',
      '        th += turn + fix      # tiny error',
      '        poses.append((x + dist * cos(th),',
      '            y + dist * sin(th), th))',
      '    return poses',
      '',
      'def build_map(poses, scans):  # occupancy',
      '    grid = Grid(cell=0.5)     # all unknown',
      '    for (x, y, th), rs in zip(poses, scans):',
      '        for k, r in enumerate(rs):',
      '            a = th + k * pi / 2   # 4 beams',
      '            grid.free_along(x, y, a, r)',
      '            grid.occupy(x, y, a, r + 0.25)',
      '    return grid',
      'poses = integrate(moves)      # drifts',
      'grid = build_map(poses, scans)',
      'if sees("L"):                # loop closure!',
      '    end = pose_from("L")   # 1.5, 1.5, 270°',
      '    fix = (end[2] - poses[-1][2]) / 20',
      '    poses = integrate(moves, fix)  # redo',
      '    grid = build_map(poses, scans)  # crisp'
    ].join('\n'),
    html: svg(
      SL_CELLS.map(function (k) {
        var ij = k.split('_').map(Number);
        return '<rect id="' + slCid(k) + '" class="ph1-cell" x="' + (30 + ij[0] * 28 + 0.5) + '" y="' + (24 + (SL_NY - 1 - ij[1]) * 28 + 0.5) + '" width="27" height="27" rx="3"/>';
      }).join('') +
      range(4).map(function (k) {
        var p = slPx(SL_TRUTH[0]), a = SL_TRUTH[0][2] + k * Math.PI / 2, r = SL_SCANS[0][k];
        return line('ph1-sl-r' + k, p[0], p[1], SL_X(SL_TRUTH[0][0] + r * Math.cos(a)).toFixed(1), SL_Y(SL_TRUTH[0][1] + r * Math.sin(a)).toFixed(1), 'ph1-sbeam', true);
      }).join('') +
      [[0, 6], [6, 10], [10, 16], [16, 20]].map(function (g, k) {
        return poly('ph1-sl-o' + k, SL_ODO.slice(g[0], g[1] + 1).map(slPx), 'ph1-opath');
      }).join('') +
      poly('ph1-sl-cp', SL_COR.map(slPx), 'ph1-cpath') +
      poly('ph1-sl-tp', SL_TRUTH.map(slPx), 'ph1-tpath') +
      line('ph1-sl-see', slPx(SL_ODO[SL_N])[0].toFixed(1), slPx(SL_ODO[SL_N])[1].toFixed(1), SL_X(SL_GHOST[0]).toFixed(1), SL_Y(SL_GHOST[1]).toFixed(1), 'ph1-see') +
      line('ph1-sl-lk', SL_X(SL_GHOST[0]) - 12, SL_Y(SL_GHOST[1]) - 2, SL_X(SL_L[0]) + 14, SL_Y(SL_L[1]), 'ph1-link', true)
    ) +
      SL_ODO.map(function (p, q) { var x = slPx(p); return I(SL_DOTS[q], x[0] - 4, x[1] - 4, '', { w: 8, h: 8, cls: 'ph1-pd amber hidden' }); }).join('') +
      I('ph1-sl-lm', SL_X(SL_L[0]) - 12, SL_Y(SL_L[1]) - 12, 'L', { w: 24, h: 24, cls: 'ph1-lm purple hidden' }) +
      I('ph1-sl-gh', SL_X(SL_GHOST[0]) - 12, SL_Y(SL_GHOST[1]) - 12, 'L?', { w: 24, h: 24, cls: 'ph1-lm ph1-ghost amber hidden' }) +
      I('ph1-sl-bot', slPx(SL_START)[0] - 13, slPx(SL_START)[1] - 13, '<i id="ph1-sl-boti"></i>', { w: 26, h: 26, cls: 'ph1-rb blue hidden' }) +
      I('ph1-sl-leg', 30, 368, SL_LEGEND.map(function (l) { return '<span><i class="' + l[0] + '"></i>' + l[1] + '</span>'; }).join(''), { w: 400, cls: 'ph1-legend hidden' }) +
      I('ph1-sl-pc', 446, 14, '<div class="hd">姿勢推定 · ステップ <span id="ph1-sl-st">0</span></div>' +
        '<div class="field"><i>x, y, 方位</i><b id="ph1-sl-pv">–</b></div>' +
        '<div class="field"><i>誤差（シミュレータのみ）</i><b id="ph1-sl-dv">–</b></div>', { w: 324, cls: 'card amber hidden' }) +
      I('ph1-sl-mc', 446, 132, '<div class="hd">占有グリッド</div>' +
        '<div class="field"><i>占有セル</i><b id="ph1-sl-mo">0</b></div>' +
        '<div class="field"><i>占有だが実際には壁なし</i><b id="ph1-sl-mx">0</b></div>', { w: 324, cls: 'card blue hidden' }) +
      I('ph1-sl-lc', 446, 250, '<div class="hd">ループクロージャ</div>' +
        '<div class="field"><i>ランドマーク L</i><b>再観測 ✓</b></div>' +
        '<div class="field"><i>方位誤差</i><b>' + neg(String(SL_HERR)) + '°（' + SL_N + ' ステップ）</b></div>' +
        '<div class="field"><i>ステップごとの補正</i><b id="ph1-sl-fx">–</b></div>', { w: 324, cls: 'card purple hidden' }) +
      moral('ph1-sl-moral', 398, 'オドメトリはドリフトする。既知の場所を認識すると地図がまっすぐに戻る'),
    steps: [
      { line: [2, 11], say: 'ロボットが初めての部屋でスタートします。グリッドのセルはすべて<b>未知</b>です。カメラが標識<b>ランドマーク L</b> を見つけて記憶します。', run: function (a) {
        a.show(SL_CIDS.concat(['ph1-sl-bot', 'ph1-sl-lm', 'ph1-sl-leg', 'ph1-sl-pc', 'ph1-sl-mc']));
        a.add(SL_CIDS, 'ph1-on');
        slRobot(a, SL_ODO, 0); a.show(SL_DOTS[0]);
        slPose(a, SL_ODO, 0); a.text('ph1-sl-st', '0');
        a.flash('ph1-sl-lm');
      }, wait: 3000 },
      { line: [12, 13, 14, 15, 16], say: '4 本の測距ビームを出します。ビームが<b>通過したセルは空き</b>、<b>当たったセルは占有</b>とします。', run: function (a) {
        a.draw(ids('ph1-sl-r', 4));
        a.later(700, function () { slPaint(a, SL_MO[0]); });
      }, wait: 3000 },
      { line: [1, 2, 3, 4, 5, 6, 7, 8, 18], say: '0.5 m ずつ進み、車輪の回転を積算します。これが<b>オドメトリ</b>です。各ステップには 1–2.5° の小さな方位誤差があります。', run: function (a) {
        a.rm(ids('ph1-sl-r', 4), 'drawn');
        a.draw('ph1-sl-o0');
        slDrive(a, 1, 6);
        a.text('ph1-sl-st', '6');
      }, wait: 3200 },
      { line: [18, 19], say: '誤差が積み重なります。推定経路は内側に曲がり、壁が<b>間違ったセル</b>に描かれていきます。', run: function (a) {
        a.draw('ph1-sl-o1');
        a.later(1100, function () { a.draw('ph1-sl-o2'); });
        slDrive(a, 7, 16);
        a.text('ph1-sl-st', '16');
      }, wait: 4000 },
      { line: [18, 19], say: '実際にはスタート地点に戻っています。推定値は <b>(' + m2(SL_ODO[SL_N][0]) + ', ' + m2(SL_ODO[SL_N][1]) + ')</b>, ' + slDeg(SL_ODO[SL_N][2]) +
        ' — <b>' + m2(SL_DRIFT) + ' m</b> ずれています。地図の壁は二重になっています。', run: function (a) {
        a.draw('ph1-sl-o3');
        slDrive(a, 17, SL_N);
        a.text('ph1-sl-st', String(SL_N));
      }, wait: 3400 },
      { line: [20, 21], say: 'そして再び <b>L</b> を見ます。真正面 ' + m2(SL_RL) + ' m の位置です。ドリフトした姿勢からだと L は「L?」の位置にあるはずで、このずれが誤差を明らかにします。これが<b>ループクロージャ</b>です。', run: function (a) {
        a.draw('ph1-sl-see');
        a.show('ph1-sl-gh');
        a.later(600, function () { a.draw('ph1-sl-lk'); a.add('ph1-sl-lm', 'glow'); a.show('ph1-sl-lc'); });
      }, wait: 3600 },
      { line: [22, 23], say: '方位誤差 ' + neg(String(SL_HERR)) + '° を全 ' + SL_N + ' ステップに分配し（' + neg(SL_FIX.toFixed(2)) + '° ずつ）、オドメトリを計算し直します。経路全体が正しい形に戻ります。', run: function (a) {
        a.rm('ph1-sl-see ph1-sl-lk', 'drawn'); a.hide('ph1-sl-gh'); a.rm('ph1-sl-lm', 'glow');
        a.set('ph1-sl-fx', neg(SL_FIX.toFixed(2)) + '°');
        a.add(ids('ph1-sl-o', 4), 'dim');
        a.draw('ph1-sl-cp');
        SL_COR.forEach(function (p, q) { var x = slPx(p); a.move(SL_DOTS[q], x[0] - 4, x[1] - 4); });
        tone(a, SL_DOTS, 'green');
        slRobot(a, SL_COR, SL_N); slPose(a, SL_COR, SL_N);
      }, wait: 3400 },
      { line: 24, say: '補正した姿勢からグリッドを作り直します。壁がそろい、壁のない場所に残る占有セルは <b>0</b> 個です。', run: function (a) {
        slPaint(a, SL_MC);
      }, wait: 3000 },
      { line: [18, 20, 22, 23, 24], say: '破線は真の経路です。補正後の経路との差は <b>' + Math.ceil(SL_RESID * 100) + ' cm</b> 以内です。地図と位置を同時に求めました。これが <b>SLAM</b> です。', run: function (a) {
        a.add('ph1-sl-tp', 'drawn');
        a.show('ph1-sl-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sense-think-act': {
      facts: [
        ['ループ', 'センシング → 信念の更新 → 判断 → 行動を、一定の周期（<b>制御周波数</b>）で繰り返す'],
        ['典型的な周波数', 'モーター制御 500–1,000 Hz · 障害物回避 10–50 Hz · 経路計画 1–10 Hz'],
        ['1 ティックあたりの移動距離', '<code>speed ÷ rate</code>：1 m/s で 20 Hz なら 5 cm、2 Hz なら 50 cm'],
        ['レイテンシーは積み重なる', 'センサの遅延 + 計算時間 + モーターの応答時間は、すべて安全マージンを削る']
      ],
      pitfalls: [
        '制御ループ内で重いモデルを実行して周期を落としてしまうこと。遅い知覚処理は別のループで実行すべきです。',
        '制動距離を忘れること：実際のモーターは瞬時に止まれないため、マージンは「速度 × 遅延」<b>に加えて</b>停止距離もカバーする必要があります。',
        'ノイズのある 1 回の測定値を信じること。複数の測定値を平均した信念のほうが安定します。'
      ],
      uses: [
        '棚や人の手前で停止するロボット掃除機や倉庫ロボット。',
        '1 秒間に数百回の制御で高度を維持するドローン。',
        '自動車のクルーズコントロールと緊急ブレーキ。'
      ],
      interview: [
        { q: '制御ループが遅いと、なぜオーバーシュートや衝突が起きるのですか？', a: 'ティックとティックの間、ロボットは最後の指令を保ち続けます。1 ティックの移動距離が安全マージンより大きいと、次に確認する前に停止点を通り過ぎてしまうことがあります。' },
        { q: 'より高速なコンピュータを使わずにロボットを安全にするにはどうしますか？', a: '障害物の近くでは速度を落とし、マージンを大きくし、制動距離を考慮し、遅い処理（知覚モデルなど）を高速な安全ループの外に出します。' },
        { q: 'Sense–Think–Act における「信念」とは何ですか？', a: 'センサの測定値から時間をかけて構築した、世界と自分自身についてのロボット内部の推定です。判断には生の測定値 1 回分ではなく、この信念を使います。' }
      ]
    },
    'perception': {
      facts: [
        ['カメラ', '色やテクスチャが豊富で安価。距離は推定が必要（ステレオ、動き、学習モデル）'],
        ['LiDAR', 'レーザーの飛行時間（ToF）：距離が正確（cm 単位）で 360° をカバーするが、色はなく高価'],
        ['深度カメラ', 'ステレオ方式や構造化光方式：ピクセルごとに距離が得られる。屋内で数メートルまでが最も得意'],
        ['点群', '(x, y) または (x, y, z) の点の集合。クラスタリングで物体ごとにまとめる']
      ],
      pitfalls: [
        '光沢のある面、黒い面、ガラス面では、反射が返らなかったり誤った距離になったりします。',
        '固定の飛び閾値は近距離では機能しますが、隣り合うビームの間隔がもともと広い遠距離では失敗します。',
        '点をロボット座標系に変換するときに、ロボット上のセンサ自体の取り付け位置を考慮し忘れること。'
      ],
      uses: [
        '自動運転車はカメラ、LiDAR、レーダーを融合して、車、人、車線を見つけます。',
        '倉庫ロボットは 2D LiDAR でパレットや人を検出します。',
        'スマートフォンは顔認証や AR に深度センサを使います。'
      ],
      interview: [
        { q: 'カメラと LiDAR、どちらを選びますか？', a: '状況によります。カメラは安価で物が何かを教えてくれ、LiDAR は物がどこにあるかを非常に正確に測ります。多くのシステムは両方を融合し、互いの弱点を補います。' },
        { q: 'LiDAR のスキャンを障害物に変換するにはどうしますか？', a: '各 (距離, 角度) を x, y に変換し、近くの点をクラスタにまとめ（例：隣り合う点が大きく離れる所で分割）、適切なサイズのクラスタを残して、その最近傍距離と方位を報告します。' },
        { q: 'センサフュージョンとは何ですか？', a: '複数のセンサを組み合わせて 1 つの推定値にすることです。例えば、カメラの検出結果と LiDAR の点を対応付けて、物体のクラスと正確な距離を得ます。' }
      ]
    },
    'slam': {
      facts: [
        ['SLAM', 'Simultaneous Localization And Mapping：ロボットの姿勢と地図を同時に推定する'],
        ['オドメトリ', '車輪の回転や IMU から求める姿勢。小さな誤差が積み重なるため、ドリフトは移動距離とともに増える'],
        ['占有格子地図', '各セルが占有されている確率を持つ：未知、空き、占有'],
        ['ループクロージャ', '以前見た場所を認識すると制約が得られ、蓄積したドリフトを取り除ける']
      ],
      pitfalls: [
        '<b>誤った</b>ループクロージャ（よく似た 2 つの場所）は地図全体を大きくゆがめることがあります。マッチングは慎重に確認しましょう。',
        'すでに誤った姿勢で地図を作ると、誤差が地図に焼き付いてしまいます。',
        '地図が動的障害物を扱えないと、動いている人や物が壁として描かれてしまいます。'
      ],
      uses: [
        '最初の走行で家の地図を作るロボット掃除機。',
        '部屋の中で位置を追跡する AR ヘッドセットやスマートフォン。',
        'GPS のない場所（トンネル、倉庫、他の惑星）を探査するドローンやローバー。'
      ],
      interview: [
        { q: 'オドメトリはなぜドリフトするのですか？', a: '各ステップの小さな誤差（車輪の滑り、左右の車輪径の差、ジャイロのバイアス）が次へ加算されるため、誤差は移動距離とともに増え、自然には補正されません。' },
        { q: 'ループクロージャとは何で、なぜ役立つのですか？', a: 'ロボットが以前訪れた場所を認識すると、2 つの姿勢の真の関係が分かります。その補正を経路に沿って分配する（ポーズグラフ最適化）ことで、ドリフトの大部分を取り除けます。' },
        { q: '占有格子地図はどのように埋められますか？', a: '各測距ビームについて、ビーム上のセルは空きの可能性を高め、当たった点のセルは占有の可能性を高めます。通常は対数オッズ（log-odds）で更新します。' }
      ]
    }
  });
})();
