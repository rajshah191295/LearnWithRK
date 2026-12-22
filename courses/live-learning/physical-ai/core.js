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
    return I(p + 'l', 30, y - 22, 'loop at <b>' + r.hz + ' Hz</b> · moves <b>' + r.step + ' cm</b> between checks · stop when the gap is <b>' +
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
    a.text(ST_VAL[0], 'gap = <b>' + stM(gap) + '</b>');
    a.text(ST_VAL[1], 'wall <b>' + stM(gap) + '</b> ahead');
    a.text(ST_VAL[2], gap > ST_STOP ? m2(gap / 100) + ' &gt; ' + m2(ST_STOP / 100) + ' → <b>go</b>' : m2(gap / 100) + ' ≤ ' + m2(ST_STOP / 100) + ' → <b>stop</b>');
    a.text(ST_VAL[3], moving ? 'drive <b>' + (ST_SPEED / 100).toFixed(1) + ' m/s</b>' : 'motors <b>0.0 m/s</b>');
  };
  var stFocus = function (a, k) { a.rm(ST_BOX, 'glow'); if (k >= 0) a.add('ph1-st-b' + k, 'glow'); };
  var ST_NAMES = ['1 · sense', '2 · update belief', '3 · decide', '4 · act'];

  S.push({
    level: 'core', id: 'sense-think-act', title: 'The Sense–Think–Act Loop', pillar: 'Control loop', file: 'loop.py',
    tag: 'A robot <b>senses</b>, updates what it believes, <b>decides</b> and <b>acts</b> — then does it again, many times a second.',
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
      I('ph1-st-rate', 300, 3, 'loop: every <b id="ph1-st-dt">50 ms</b> · <b id="ph1-st-hz">20 Hz</b>', { w: 200, cls: 'chip ph1-center hidden' }) +
      stLane(0, ST_F) + stLane(1, ST_S) +
      I('ph1-st-bang', 712, ST_LY[1] + 18, 'BUMP!', { cls: 'badge red hidden' }) +
      I('ph1-st-ca', 30, 300, '<div class="hd">20 Hz · 1.0 m/s ÷ 20 = ' + ST_F.step + ' cm per tick</div>' +
        '<div class="field"><i>after ' + ST_F.ticks + ' ticks</i><b>stopped ' + stM(ST_WALL - ST_F.x) + ' away ✓</b></div>', { w: 360, cls: 'card green hidden' }) +
      I('ph1-st-cb', 410, 300, '<div class="hd">2 Hz · 1.0 m/s ÷ 2 = ' + ST_S.step + ' cm per tick</div>' +
        '<div class="field"><i>tick ' + ST_S.ticks + '</i><b>hit the wall ✗</b></div>', { w: 360, cls: 'card red hidden' }) +
      moral('ph1-st-moral', 398, 'Loop fast enough that one tick moves less than your safety margin'),
    steps: [
      { line: [6, 7, 8, 9], say: 'A robot runs one loop over and over: <b>sense</b>, update its <b>belief</b>, <b>decide</b>, <b>act</b>. Here it loops <b>20 times a second</b>.', run: function (a) {
        a.show(ST_BOX); a.draw('ph1-st-a0 ph1-st-a1 ph1-st-a2 ph1-st-ar'); a.show('ph1-st-rate');
        a.show('ph1-st-0l ph1-st-0r ph1-st-0stop ph1-st-0w ph1-st-0bot');
        stAt(a, 0, 0, -1);
        a.hide('ph1-st-0ray');
      }, wait: 3000 },
      { line: [10, 3, 4], say: '<b>Sense</b>: the range sensor measures the gap to the wall: <b>' + stM(ST_WALL) + '</b>.', run: function (a) {
        stFocus(a, 0);
        a.show('ph1-st-0ray'); stAt(a, 0, 0, 0);
        a.text(ST_VAL[0], 'gap = <b>' + stM(ST_WALL) + '</b>');
      }, wait: 2600 },
      { line: 11, say: '<b>Update belief</b>: the robot keeps its own picture of the world — “the wall is ' + stM(ST_WALL) + ' ahead”.', run: function (a) {
        stFocus(a, 1);
        a.text(ST_VAL[1], 'wall <b>' + stM(ST_WALL) + '</b> ahead');
      }, wait: 2600 },
      { line: [12, 13], say: '<b>Decide</b>: the gap is more than the ' + stM(ST_STOP) + ' safety margin, so keep going.', run: function (a) {
        stFocus(a, 2);
        a.text(ST_VAL[2], m2(ST_WALL / 100) + ' &gt; ' + m2(ST_STOP / 100) + ' → <b>go</b>');
      }, wait: 2600 },
      { line: [15, 16], say: '<b>Act</b>: the motors drive at 1.0 m/s until the next tick, 50 ms later — the robot moves <b>' + ST_F.step + ' cm</b>.', run: function (a) {
        stFocus(a, 3);
        a.text(ST_VAL[3], 'drive <b>' + (ST_SPEED / 100).toFixed(1) + ' m/s</b>');
        stAt(a, 0, ST_F.pos[1], 1);
      }, wait: 2600 },
      { line: [9, 10, 11, 12, 13, 14], say: 'Repeat. Each dot is one tick. After <b>' + ST_F.ticks + ' ticks</b> the gap is ' + stM(ST_WALL - ST_F.x) + ' and the robot stops right on the line.', run: function (a) {
        stFocus(a, -1);
        stAt(a, 0, ST_F.x, ST_F.pos.length - 1, 2.6);
        var n = ST_F.pos.length;
        range(n).forEach(function (q) { a.hide('ph1-st-0d' + q); a.later(q * 2600 / n, function () { a.show('ph1-st-0d' + q); }); });
        a.later(2600, function () { stVals(a, ST_F.x, false); tone(a, 'ph1-st-0bot', 'green'); a.show('ph1-st-ca'); });
      }, wait: 4200 },
      { line: [7, 21], say: 'Now the same robot loops only <b>2 times a second</b>. At 1.50 m the gap is 0.50 m — more than 0.30, so it drives on for another half second.', run: function (a) {
        a.text('ph1-st-dt', '500 ms'); a.text('ph1-st-hz', '2 Hz'); a.flash('ph1-st-rate');
        a.show('ph1-st-1l ph1-st-1r ph1-st-1stop ph1-st-1w ph1-st-1bot ph1-st-1ray');
        stAt(a, 1, 0, 0);
        range(3).forEach(function (q) { a.later(400 + q * 600, function () { stAt(a, 1, ST_S.pos[q + 1], q + 1); }); });
        a.later(2200, function () { stVals(a, ST_S.pos[3], true); stFocus(a, 2); });
      }, wait: 3800 },
      { line: [15, 17, 18], say: 'Next tick it has moved <b>' + ST_S.step + ' cm</b> — straight into the wall. It decided correctly, but <b>too late</b>.', run: function (a) {
        stFocus(a, 3);
        stAt(a, 1, ST_S.x, ST_S.pos.length - 1);
        a.hide('ph1-st-1ray');
        a.later(500, function () {
          tone(a, 'ph1-st-1bot', 'red'); a.flash('ph1-st-1bot', 'shake'); a.show('ph1-st-bang ph1-st-cb');
          a.text(ST_VAL[0], 'gap = <b>' + stM(0) + '</b>'); a.text(ST_VAL[1], 'wall <b>' + stM(0) + '</b> ahead');
          a.text(ST_VAL[2], 'too late'); a.text(ST_VAL[3], '<b>BUMP</b>');
        });
      }, wait: 3000 },
      { line: [20, 21], say: 'Rule of thumb: <b>distance per tick = speed ÷ loop rate</b>. Keep it well below the safety margin — or slow down.', run: function (a) {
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
    level: 'core', id: 'perception', title: 'Sensors & Perception', pillar: 'Perception', file: 'perceive.py',
    tag: 'Cameras see colour, <b>lidar</b> and depth sensors measure distance. Turn a lidar sweep into a <b>point cloud</b>, then into objects.',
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
      I('ph1-pc-cam', 24, 8, '<div class="hd">camera · colour only</div>' +
        '<div class="ph1-cam"><i class="ph1-cam-b" style="left:' + pcImgX(PC_BRG + PC_HALF) + 'px;width:' + (pcImgX(PC_BRG - PC_HALF) - pcImgX(PC_BRG + PC_HALF)) + 'px"></i></div>' +
        '<div class="ph1-cap">pixels: red, green, blue · <b>what</b> it looks like</div>', { w: 262, cls: 'card purple hidden' }) +
      I('ph1-pc-lid', 24, 128, '<div class="hd">lidar · ' + PC_N + ' distances</div>' +
        '<div class="ph1-bars">' + range(PC_N).map(function (i) {
          return '<i id="' + pcBars[i] + '" style="height:' + Math.round(PC_R[i] / PC_RMAX * 42) + 'px"></i>';
        }).join('') + '</div>' +
        '<div class="ph1-cap">one beam every ' + PC_STEP + '° · <b>where</b> things are</div>', { w: 262, cls: 'card blue hidden' }) +
      I('ph1-pc-dep', 24, 248, '<div class="hd">depth camera · per pixel</div>' +
        '<div class="ph1-dep">' + PC_DEP.map(function (i) {
          return '<i style="background:color-mix(in srgb, var(--green) ' + pcShade(PC_R[i]) + '%, var(--card))"></i>';
        }).join('') + '</div>' +
        '<div class="ph1-cap">90° view · <b>stronger colour = nearer</b></div>', { w: 262, cls: 'card green hidden' }) +
      /* right: top view */
      I('ph1-pc-top', 300, 10, '<span class="region-l">top view · lidar sweep</span>', { w: 470, h: 376, cls: 'region hidden' }) +
      I('ph1-pc-bot', PC_O[0] - 13, PC_O[1] - 13, '<i class="ph1-spin"></i>', { w: 26, h: 26, cls: 'ph1-lidar blue hidden' }) +
      I('ph1-pc-ring', PC_BC[0] - PC_BRAD, PC_BC[1] - PC_BRAD, '', { w: 2 * PC_BRAD, h: 2 * PC_BRAD, cls: 'ph1-ring red hidden' }) +
      I('ph1-pc-nl', Math.round((PC_O[0] + pcPx(PC_NEAR)[0]) / 2) + 6, Math.round((PC_O[1] + pcPx(PC_NEAR)[1]) / 2) + 4,
        m2(PC_R[PC_NEAR]) + ' m · ' + pcAng(PC_NEAR) + '°', { cls: 'chip red hidden' }) +
      I('ph1-pc-info', 316, 286, '<div class="hd" id="ph1-pc-ih">–</div>' +
        '<div class="field"><i id="ph1-pc-f0">–</i><b id="ph1-pc-v0">–</b></div>' +
        '<div class="field"><i id="ph1-pc-f1">–</i><b id="ph1-pc-v1">–</b></div>', { w: 438, cls: 'card amber hidden' }) +
      moral('ph1-pc-moral', 398, 'Sensors give numbers; perception turns them into objects and distances'),
    steps: [
      { line: 17, say: 'A robot stands in a room with a barrel ahead-left. Its <b>camera</b> sees colours and shapes — but a pixel does not say how far away it is.', run: function (a) {
        a.show('ph1-pc-top ph1-pc-bot ph1-pc-cam');
        a.add('ph1-pc-room ph1-pc-obj', 'ph1-on');
      }, wait: 3000 },
      { line: 17, say: 'A <b>lidar</b> spins a laser and times each echo: <b>' + PC_N + ' distances</b>, one every ' + PC_STEP + '°, starting on its right. Exact range, no colour.', run: function (a) {
        a.show('ph1-pc-lid');
      }, wait: 2800 },
      { line: 17, say: 'A <b>depth camera</b> gives a distance for every pixel in front of it. The barrel shows up as a near patch on the left.', run: function (a) {
        a.show('ph1-pc-dep');
      }, wait: 2800 },
      { line: [1, 2, 3, 4, 5, 6], say: 'Turn each lidar reading into a point: <b>x = r·cos a</b>, <b>y = r·sin a</b>. The beam sweeps round…', run: function (a) {
        a.add('ph1-pc-bot', 'ph1-spinning');
        a.show('ph1-pc-info');
        pcInfo(a, 'polar → x, y', 'beam ' + PC_NEAR + ': r = ' + m2(PC_R[PC_NEAR]) + ', a = ' + pcAng(PC_NEAR) + '°', '(' + m2(PC_P[PC_NEAR][0]) + ', ' + m2(PC_P[PC_NEAR][1]) + ')', 'points so far', String(PC_N / 2));
        pcSweep(a, 0, PC_N / 2, 30);
      }, wait: 2800 },
      { line: [17, 18], say: '…all the way round. The ' + PC_N + ' points are a <b>point cloud</b>: the room’s walls and the barrel, drawn by distance alone.', run: function (a) {
        pcSweep(a, PC_N / 2, PC_N, 30);
        a.set('ph1-pc-v1', String(PC_N));
        a.later(1300, function () { a.rm(pcBeams, 'drawn'); a.rm('ph1-pc-bot', 'ph1-spinning'); a.rm('ph1-pc-obj', 'ph1-on'); });
      }, wait: 3200 },
      { line: [8, 9, 10, 11, 12, 13, 14, 15], say: 'Walk round the points. Where the next point is more than <b>' + m2(PC_JUMP) + ' m</b> away, start a new <b>segment</b>. Two jumps → <b>3 segments</b>.', run: function (a) {
        a.draw('ph1-pc-j0 ph1-pc-j1');
        var wl = PC_WS.map(function (w) { return pcWidth(w).toFixed(1) + ' m'; }).join(', ');
        tone(a, PC_W.map(function (k) { return pcPts[k]; }), 'blue');
        tone(a, PC_B.map(function (k) { return pcPts[k]; }), 'amber');
        pcInfo(a, 'segments: cut where a gap &gt; ' + m2(PC_JUMP) + ' m', 'A and C', PC_WS[0].length + ' + ' + PC_WS[1].length + ' points · ' + wl + ' long',
          'segment B', PC_B.length + ' points · ' + m2(pcWidth(PC_B)) + ' m wide');
      }, wait: 3400 },
      { line: [19, 20, 21], say: 'Keep segments with <b>at least 3 points</b> that are <b>under ' + PC_WIDE.toFixed(1) + ' m wide</b>. The long ones are walls; the small one is an <b>obstacle</b>.', run: function (a) {
        a.rm('ph1-pc-j0 ph1-pc-j1', 'drawn');
        tone(a, PC_W.map(function (k) { return pcPts[k]; }), 'gray');
        tone(a, PC_B.map(function (k) { return pcPts[k]; }), 'red');
        a.add(PC_B.map(function (k) { return pcBars[k]; }), 'ph1-hit');
        a.show('ph1-pc-ring');
        pcInfo(a, 'filter: ≥ 3 points and &lt; ' + PC_WIDE.toFixed(1) + ' m wide', 'A and C', 'too wide → walls', 'segment B', 'small → obstacle');
      }, wait: 3200 },
      { line: [22, 23, 24], say: 'Its nearest point is <b>' + m2(PC_R[PC_NEAR]) + ' m</b> away at <b>' + pcAng(PC_NEAR) + '°</b> to the left. The planner now knows what to avoid.', run: function (a) {
        a.draw('ph1-pc-near'); a.show('ph1-pc-nl');
        pcInfo(a, 'obstacle found', 'nearest point', m2(PC_R[PC_NEAR]) + ' m', 'bearing', pcAng(PC_NEAR) + '° left of straight ahead');
      }, wait: 3000 },
      { line: [17, 18, 19, 20, 21, 22, 23, 24], say: 'Cameras tell <b>what</b>, lidar and depth tell <b>where</b>. Real robots fuse both.', run: function (a) {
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
  var SL_LEGEND = [['ph1-sw', 'unknown'], ['ph1-sw ph1-free', 'free'], ['ph1-sw ph1-occ', 'occupied'], ['ph1-sw ph1-swo', 'odometry'], ['ph1-sw ph1-swc', 'corrected']];

  S.push({
    level: 'core', id: 'slam', title: 'Localization & Mapping (SLAM)', pillar: 'Mapping', file: 'slam.py',
    tag: 'Build a map while working out where you are in it — and fix the drift when you <b>recognise a place</b> you have seen before.',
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
      I('ph1-sl-pc', 446, 14, '<div class="hd">pose estimate · step <span id="ph1-sl-st">0</span></div>' +
        '<div class="field"><i>x, y, heading</i><b id="ph1-sl-pv">–</b></div>' +
        '<div class="field"><i>error (simulator only)</i><b id="ph1-sl-dv">–</b></div>', { w: 324, cls: 'card amber hidden' }) +
      I('ph1-sl-mc', 446, 132, '<div class="hd">occupancy grid</div>' +
        '<div class="field"><i>occupied cells</i><b id="ph1-sl-mo">0</b></div>' +
        '<div class="field"><i>occupied, but no real wall</i><b id="ph1-sl-mx">0</b></div>', { w: 324, cls: 'card blue hidden' }) +
      I('ph1-sl-lc', 446, 250, '<div class="hd">loop closure</div>' +
        '<div class="field"><i>landmark L</i><b>seen again ✓</b></div>' +
        '<div class="field"><i>heading error</i><b>' + neg(String(SL_HERR)) + '° over ' + SL_N + ' steps</b></div>' +
        '<div class="field"><i>fix per step</i><b id="ph1-sl-fx">–</b></div>', { w: 324, cls: 'card purple hidden' }) +
      moral('ph1-sl-moral', 398, 'Odometry drifts; recognising a known place pulls the map straight'),
    steps: [
      { line: [2, 11], say: 'A robot starts in a room it has never seen. Every grid cell is <b>unknown</b>. Its camera spots a sign, <b>landmark L</b>, and remembers it.', run: function (a) {
        a.show(SL_CIDS.concat(['ph1-sl-bot', 'ph1-sl-lm', 'ph1-sl-leg', 'ph1-sl-pc', 'ph1-sl-mc']));
        a.add(SL_CIDS, 'ph1-on');
        slRobot(a, SL_ODO, 0); a.show(SL_DOTS[0]);
        slPose(a, SL_ODO, 0); a.text('ph1-sl-st', '0');
        a.flash('ph1-sl-lm');
      }, wait: 3000 },
      { line: [12, 13, 14, 15, 16], say: 'Four range beams go out. Cells a beam <b>passes through are free</b>; the cell where it <b>hits is occupied</b>.', run: function (a) {
        a.draw(ids('ph1-sl-r', 4));
        a.later(700, function () { slPaint(a, SL_MO[0]); });
      }, wait: 3000 },
      { line: [1, 2, 3, 4, 5, 6, 7, 8, 18], say: 'It drives in 0.5 m steps and adds up wheel turns — <b>odometry</b>. Each step has a tiny heading error of 1–2.5°.', run: function (a) {
        a.rm(ids('ph1-sl-r', 4), 'drawn');
        a.draw('ph1-sl-o0');
        slDrive(a, 1, 6);
        a.text('ph1-sl-st', '6');
      }, wait: 3200 },
      { line: [18, 19], say: 'The errors add up. The estimated path bends inward, and walls get drawn in the <b>wrong cells</b>.', run: function (a) {
        a.draw('ph1-sl-o1');
        a.later(1100, function () { a.draw('ph1-sl-o2'); });
        slDrive(a, 7, 16);
        a.text('ph1-sl-st', '16');
      }, wait: 4000 },
      { line: [18, 19], say: 'In reality it is back at the start. Its estimate says <b>(' + m2(SL_ODO[SL_N][0]) + ', ' + m2(SL_ODO[SL_N][1]) + ')</b>, ' + slDeg(SL_ODO[SL_N][2]) +
        ' — <b>' + m2(SL_DRIFT) + ' m</b> off. The map has doubled walls.', run: function (a) {
        a.draw('ph1-sl-o3');
        slDrive(a, 17, SL_N);
        a.text('ph1-sl-st', String(SL_N));
      }, wait: 3400 },
      { line: [20, 21], say: 'Then it sees <b>L</b> again, ' + m2(SL_RL) + ' m straight ahead. From its drifted pose L would be at “L?” — the mismatch reveals the error. This is <b>loop closure</b>.', run: function (a) {
        a.draw('ph1-sl-see');
        a.show('ph1-sl-gh');
        a.later(600, function () { a.draw('ph1-sl-lk'); a.add('ph1-sl-lm', 'glow'); a.show('ph1-sl-lc'); });
      }, wait: 3600 },
      { line: [22, 23], say: 'Spread the ' + neg(String(SL_HERR)) + '° error over all ' + SL_N + ' steps (' + neg(SL_FIX.toFixed(2)) + '° each) and redo the odometry. The whole path snaps back.', run: function (a) {
        a.rm('ph1-sl-see ph1-sl-lk', 'drawn'); a.hide('ph1-sl-gh'); a.rm('ph1-sl-lm', 'glow');
        a.set('ph1-sl-fx', neg(SL_FIX.toFixed(2)) + '°');
        a.add(ids('ph1-sl-o', 4), 'dim');
        a.draw('ph1-sl-cp');
        SL_COR.forEach(function (p, q) { var x = slPx(p); a.move(SL_DOTS[q], x[0] - 4, x[1] - 4); });
        tone(a, SL_DOTS, 'green');
        slRobot(a, SL_COR, SL_N); slPose(a, SL_COR, SL_N);
      }, wait: 3400 },
      { line: 24, say: 'Rebuild the grid from the corrected poses: the walls line up, and <b>0</b> occupied cells are left where there is no wall.', run: function (a) {
        slPaint(a, SL_MC);
      }, wait: 3000 },
      { line: [18, 20, 22, 23, 24], say: 'The dashed line is the true path — the corrected one is within <b>' + Math.ceil(SL_RESID * 100) + ' cm</b> of it. Map and position were solved together: <b>SLAM</b>.', run: function (a) {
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
        ['The loop', 'Sense → update belief → decide → act, repeated at a fixed rate (the <b>control frequency</b>)'],
        ['Typical rates', 'Motor control 500–1,000 Hz · obstacle avoidance 10–50 Hz · route planning 1–10 Hz'],
        ['Distance per tick', '<code>speed ÷ rate</code>: 1 m/s at 20 Hz = 5 cm; at 2 Hz = 50 cm'],
        ['Latency adds up', 'Sensor delay + compute time + motor response all count against your safety margin']
      ],
      pitfalls: [
        'Running a heavy model inside the control loop so the rate drops — slow perception should run in its own loop.',
        'Forgetting braking distance: real motors cannot stop instantly, so the margin must cover speed × delay <b>plus</b> stopping distance.',
        'Trusting one noisy reading; a belief that averages several readings is steadier.'
      ],
      uses: [
        'Robot vacuums and warehouse robots stopping before shelves and people.',
        'Drones holding altitude hundreds of times a second.',
        'Cruise control and emergency braking in cars.'
      ],
      interview: [
        { q: 'Why does a slow control loop cause overshoot or collisions?', a: 'Between ticks the robot keeps the last command. If it moves farther per tick than its safety margin, it can pass the stop point before it next looks.' },
        { q: 'How would you make the robot safe without a faster computer?', a: 'Lower the speed near obstacles, add a bigger margin, account for braking distance, and move slow work (like perception models) out of the fast safety loop.' },
        { q: 'What is the “belief” in sense–think–act?', a: 'The robot’s internal estimate of the world and itself, built from sensor readings over time. Decisions use the belief, not a single raw reading.' }
      ]
    },
    'perception': {
      facts: [
        ['Camera', 'Rich colour and texture, cheap; distance must be inferred (stereo, motion or a learned model)'],
        ['Lidar', 'Laser time-of-flight: accurate range (cm-level) and 360° coverage, but no colour and costly'],
        ['Depth camera', 'Stereo or structured light: a distance per pixel, works best indoors and up to a few metres'],
        ['Point cloud', 'A set of (x, y) or (x, y, z) points; clustering groups them into objects']
      ],
      pitfalls: [
        'Shiny, black or glass surfaces can return no echo or a wrong range.',
        'A fixed jump threshold works close up but fails far away, where neighbouring beams are naturally far apart.',
        'Forgetting the sensor’s own position on the robot when converting points to robot coordinates.'
      ],
      uses: [
        'Self-driving cars fuse cameras, lidar and radar to find cars, people and lanes.',
        'Warehouse robots detect pallets and people with 2-D lidar.',
        'Phones use depth sensors for face unlock and AR.'
      ],
      interview: [
        { q: 'Camera or lidar — which would you choose?', a: 'It depends: cameras are cheap and tell what things are; lidar measures where they are very accurately. Many systems fuse both so each covers the other’s weak spots.' },
        { q: 'How do you turn a lidar scan into obstacles?', a: 'Convert each (range, angle) to x, y; group nearby points into clusters (for example by splitting where neighbours jump apart); then keep clusters with the right size and report their nearest distance and bearing.' },
        { q: 'What is sensor fusion?', a: 'Combining several sensors into one estimate — for example matching camera detections with lidar points to get an object’s class and its exact distance.' }
      ]
    },
    'slam': {
      facts: [
        ['SLAM', 'Simultaneous Localization And Mapping: estimate the robot’s pose and the map at the same time'],
        ['Odometry', 'Pose from wheel turns or an IMU; small errors add up, so drift grows with distance'],
        ['Occupancy grid', 'Each cell holds the probability that it is occupied: unknown, free or occupied'],
        ['Loop closure', 'Recognising a place seen before gives a constraint that removes the accumulated drift']
      ],
      pitfalls: [
        'A <b>false</b> loop closure (two places that look alike) can bend the whole map badly — check matches carefully.',
        'Mapping with poses that are already wrong bakes the error into the map.',
        'Moving people and objects get drawn as walls unless the map handles dynamic obstacles.'
      ],
      uses: [
        'Robot vacuums mapping a home on the first run.',
        'AR headsets and phones tracking position in a room.',
        'Drones and rovers exploring places with no GPS: tunnels, warehouses, other planets.'
      ],
      interview: [
        { q: 'Why does odometry drift?', a: 'Each step’s small error (wheel slip, uneven wheels, gyro bias) is added to the next, so the error grows with distance and never corrects itself.' },
        { q: 'What is loop closure and why does it help?', a: 'When the robot recognises a place it visited earlier, it knows the true relation between the two poses. Spreading that correction back along the path (pose-graph optimisation) removes most of the drift.' },
        { q: 'How does an occupancy grid get filled?', a: 'For each range beam, cells along the beam are made more likely free and the cell at the hit point more likely occupied, usually with log-odds updates.' }
      ]
    }
  });
})();
