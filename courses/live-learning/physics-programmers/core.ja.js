/* Physics for Programmers track: Foundations lessons (level 'core').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * The numbers on stage are computed below with the same loop as the code panel; a check throws if they drift.
 * Every step paints its full end state (P.paint shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with tphysicspro- (CSS: core.css).
 * This file also defines window.TPHYS, the small stage toolkit the other three level files reuse.
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;

  /* ======================= shared toolkit ======================= */
  var P = window.TPHYS = {};
  P.TONES = 'gray blue green red amber purple';
  P.tone = function (a, ids, t) { a.rm(ids, P.TONES); if (t) a.add(ids, t); };
  P.check = function (ok, name) { if (!ok) throw new Error('physics-programmers ' + name + ': data drifted'); };
  /* show exactly the listed top-level items (short names are prefixed with pfx), hide every other pfx item */
  P.paint = function (a, pfx, shown) {
    var on = String(shown).split(/\s+/).filter(Boolean).map(function (s) { return s.indexOf(pfx) === 0 ? s : pfx + s; });
    var all = [].slice.call(a.stage.querySelectorAll(':scope > [id], :scope > svg > [id]'))
      .map(function (e) { return e.id; }).filter(function (id) { return id.indexOf(pfx) === 0; });
    var off = all.filter(function (id) { return on.indexOf(id) < 0; });
    if (off.length) { a.hide(off); a.rm(off, 'drawn'); }
    if (on.length) { a.show(on); a.add(on, 'drawn'); }
  };
  /* number with d decimals, real minus sign, no "-0.0" */
  P.f = function (v, d) {
    d = d || 0;
    if (Math.abs(v) < 0.5 * Math.pow(10, -d)) v = 0;
    var s = v.toFixed(d);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  P.range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  /* data -> stage coordinates for a plot box (px, py, pw, ph) showing x0..x1, y0..y1 */
  P.map = function (px, py, pw, ph, x0, x1, y0, y1) {
    return {
      x: function (v) { return px + (v - x0) / (x1 - x0) * pw; },
      y: function (v) { return py + ph - (v - y0) / (y1 - y0) * ph; },
      box: [px, py, pw, ph], xr: [x0, x1], yr: [y0, y1]
    };
  };
  P.d = function (pts, m) {
    return pts.map(function (p, i) { return (i ? 'L' : 'M') + m.x(p[0]).toFixed(1) + ' ' + m.y(p[1]).toFixed(1); }).join(' ');
  };
  P.path = function (id, pts, m, cls) {
    return '<path id="' + id + '" class="wire tphysicspro-curve ' + (cls || 'blue') + ' hidden" pathLength="1" d="' + P.d(pts, m) + '"/>';
  };
  /* straight segment in stage coordinates (no arrow head) */
  P.seg = function (id, x1, y1, x2, y2, cls) {
    return '<path id="' + id + '" class="wire tphysicspro-line ' + (cls || '') + ' hidden" pathLength="1" d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '"/>';
  };
  /* vector arrow in stage coordinates; P.aim moves it later */
  P.vec = function (id, x1, y1, x2, y2, cls) {
    return LL.wire(id, 'M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2, { cls: 'tphysicspro-vec ' + (cls || 'blue') + ' hidden' });
  };
  P.aim = function (a, id, x1, y1, x2, y2) {
    var e = a.el(id);
    if (e) e.setAttribute('d', 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' L' + x2.toFixed(1) + ' ' + y2.toFixed(1));
  };
  P.dot = function (id, x, y, r, cls) {
    return '<circle id="' + id + '" class="tphysicspro-dot ' + (cls || 'blue') + ' hidden" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '"/>';
  };
  P.stext = function (id, x, y, txt, cls, anchor) {
    return '<text id="' + id + '" class="tphysicspro-svt ' + (cls || '') + ' hidden" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '">' + txt + '</text>';
  };
  /* axes with tick labels: o = { xt: [..], yt: [..], xl: 't (s)', yl: 'x (m)', zero: true } */
  P.axes = function (id, m, o) {
    var X0 = m.x(m.xr[0]), X1 = m.x(m.xr[1]), Y0 = m.y(m.yr[0]), Y1 = m.y(m.yr[1]);
    var base = o.base === undefined ? Y0 : m.y(o.base);
    var s = '<g id="' + id + '" class="tphysicspro-axes hidden">' +
      '<path d="M' + X0 + ' ' + Y1 + ' L' + X0 + ' ' + Y0 + ' M' + X0 + ' ' + base.toFixed(1) + ' L' + X1 + ' ' + base.toFixed(1) + '"/>';
    if (o.zero) s += '<path class="tphysicspro-zero" d="M' + X0 + ' ' + m.y(0).toFixed(1) + ' L' + X1 + ' ' + m.y(0).toFixed(1) + '"/>';
    (o.xt || []).forEach(function (t) { s += '<text x="' + m.x(t).toFixed(1) + '" y="' + (Y0 + 15) + '" text-anchor="middle">' + P.f(t, o.xd || 0) + '</text>'; });
    (o.yt || []).forEach(function (t) { s += '<text x="' + (X0 - 6) + '" y="' + (m.y(t) + 4).toFixed(1) + '" text-anchor="end">' + P.f(t, o.yd || 0) + '</text>'; });
    if (o.xl) s += '<text class="tphysicspro-axl" x="' + (X1 + 5) + '" y="' + (base + 4).toFixed(1) + '">' + o.xl + '</text>';
    if (o.yl) s += '<text class="tphysicspro-axl" x="' + X0 + '" y="' + (Y1 - 8) + '" text-anchor="middle">' + o.yl + '</text>';
    return s + '</g>';
  };
  P.ball = function (id, x, y, r, cls) { return I(id, x - r, y - r, '', { w: 2 * r, h: 2 * r, cls: 'tphysicspro-ball ' + (cls || 'blue') + ' hidden' }); };
  P.put = function (a, id, x, y, r) { a.move(id, x - r, y - r); };
  /* hop a ball through stage points, one every ms (all at once when jumping) */
  P.run = function (a, id, pts, r, ms, each) {
    pts.forEach(function (p, k) { a.later(ms * (k + 1), function () { P.put(a, id, p[0], p[1], r); if (each) each(k); }); });
  };
  /* card with value rows: rows = [[label, valueId, start]] */
  P.card = function (id, x, y, w, title, rows, cls) {
    return I(id, x, y, '<div class="hd">' + title + '</div>' + rows.map(function (r) {
      return '<div class="field"><i>' + r[0] + '</i><b id="' + r[1] + '">' + (r[2] === undefined ? '–' : r[2]) + '</b></div>';
    }).join(''), { w: w, cls: 'card tphysicspro-card ' + (cls || 'gray') + ' hidden' });
  };
  P.vals = function (a, map) { Object.keys(map).forEach(function (k) { a.text(k, map[k]); }); };
  P.note = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'tphysicspro-note gray hidden' }); };
  P.say = function (a, id, tn, html) { a.show(id); P.tone(a, id, tn); a.text(id + 't', html); };
  P.label = function (id, x, y, html, cls) { return I(id, x, y, html, { cls: 'label ' + (cls || '') + ' hidden' }); };
  P.moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  var f = P.f, S = [];

  /* ======================= 1. The update loop ======================= */
  var GL = 'tphysicspro-gl-';
  var GL_V = 2.0, GL_DT = 0.5, GL_T = 4.0;
  var GL_X = [];
  (function () { var x = 0, t = 0; while (t < GL_T) { x += GL_V * GL_DT; t += GL_DT; GL_X.push(x); } })();
  var GL_N60 = Math.round(GL_T / (1 / 60));
  P.check(GL_X.length === 8 && GL_X[7] === 8 && GL_N60 === 240 && Math.abs(GL_N60 * GL_V / 60 - 8) < 1e-9 &&
    Math.round(4 * 30) * 0.1 === 12 && Math.round(4 * 60) * 0.1 === 24, 'game-loop');
  var glTrack = function (m) { return 50 + m * 48; };           /* 0..10 m on the top track */
  var glLane = function (m) { return 70 + m * 18; };            /* 0..25 m on the two race lanes */
  var GL_M = P.map(80, 180, 400, 180, 0, 4, 0, 10);
  var glState = function (a, x, v, t) { P.vals(a, { 'tphysicspro-gl-sx': f(x, 1) + ' m', 'tphysicspro-gl-sv': f(v, 1) + ' m/s', 'tphysicspro-gl-sdt': '0.5 s', 'tphysicspro-gl-st': f(t, 1) + ' s' }); };

  S.push({
    level: 'core', id: 'game-loop', title: '更新ループ', pillar: '運動', file: 'loop.py',
    tag: 'どんなシミュレーションも、<b>状態</b>を小さな時間刻みで少しずつ進めるループです：<b>x += v · dt</b>。',
    code: [
      '# A ball rolls along a straight line',
      'x = 0.0      # position (m)',
      'v = 2.0      # velocity (m/s)',
      'dt = 0.5     # time step (s)',
      't = 0.0      # clock (s)',
      'while t < 4.0:',
      '    x = x + v * dt   # move by v*dt',
      '    t = t + dt',
      '    print(t, x)      # ... 4.0 8.0',
      '# slope of x(t) = 8 m / 4 s = v',
      '# Bug: a fixed move per frame',
      '# x += 0.1 (30fps: 12 m, 60fps: 24 m)',
      '# Fix: always scale by the real dt',
      'dt = 1 / 60',
      'steps = round(4.0 / dt)   # 240',
      'print(steps * v * dt)     # 8.0',
      'v = -2.0     # sign = direction'
    ].join('\n'),
    html: LL.svg(
      P.seg(GL + 'trk', 50, 80, 530, 80) +
      P.range(8).map(function (k) { return P.dot(GL + 'd' + k, glTrack(GL_X[k]), 80, 5, 'blue'); }).join('') +
      P.axes(GL + 'ax', GL_M, { xt: [0, 1, 2, 3, 4], yt: [0, 2, 4, 6, 8, 10], xl: 't (s)', yl: 'x (m)' }) +
      P.path(GL + 'xt', [[0, 0]].concat(GL_X.map(function (x, k) { return [(k + 1) * GL_DT, x]; })), GL_M, 'blue') +
      P.seg(GL + 'l30', 70, 230, 520, 230) + P.seg(GL + 'l60', 70, 320, 520, 320)
    ) +
    I(GL + 'rul', 44, 88, [0, 2, 4, 6, 8, 10].map(function (m) {
      return '<span style="position:absolute;left:' + (m * 48) + 'px">' + m + '</span>';
    }).join('') + '<span style="position:absolute;left:492px">m</span>', { w: 500, h: 16, cls: 'tphysicspro-ruler hidden' }) +
    P.ball(GL + 'ball', glTrack(0), 66, 12, 'blue') +
    P.label(GL + 'lb30', 70, 196, '<b>30 fps</b> · 毎フレーム x += 0.1') +
    P.label(GL + 'lb60', 70, 286, '<b>60 fps</b> · 毎フレーム x += 0.1') +
    P.ball(GL + 'b30', glLane(0), 216, 11, 'amber') + P.ball(GL + 'b60', glLane(0), 306, 11, 'purple') +
    P.card(GL + 'sc', 560, 44, 220, '状態', [['位置 x', GL + 'sx'], ['速度 v', GL + 'sv'], ['時間刻み dt', GL + 'sdt'], ['時刻 t', GL + 'st']], 'blue') +
    P.note(GL + 'n', 560, 232, 220) +
    P.moral(GL + 'moral', '状態を持ち、dt で進め、繰り返す'),
    steps: [
      { line: [1, 2, 3, 4], say: 'シミュレーションは各物体の<b>状態</b>を持ちます：位置 <b>x</b>、速度 <b>v</b>、そして時計 <b>t</b>。このボールは 0 m から 2 m/s で転がり始めます。', run: function (a) {
        P.paint(a, GL, 'trk rul ball sc');
        P.put(a, GL + 'ball', glTrack(0), 66, 12);
        glState(a, 0, 2, 0);
      }, wait: 3400 },
      { line: [6, 7], say: 'ループ 1 回で、ボールは <b>v × dt</b> だけ進みます：2 m/s × 0.5 s = <b>1 m</b>。そして時計が dt だけ進みます。', run: function (a) {
        P.paint(a, GL, 'trk rul ball sc d0 n');
        P.put(a, GL + 'ball', glTrack(1), 66, 12);
        glState(a, 1, 2, 0.5);
        P.say(a, GL + 'n', 'blue', 'x = 0.0 + 2.0 × 0.5 = <b>1.0 m</b><br>t = 0.0 + 0.5 = <b>0.5 s</b>');
      }, wait: 3400 },
      { line: [5, 6, 7, 8], say: '<b>while</b> ループが同じ小さな更新を繰り返します。0.5 s を 8 回進めると、ボールは <b>8 m</b> の位置にいます。', run: function (a) {
        P.paint(a, GL, 'trk rul ball sc n d0');
        P.put(a, GL + 'ball', glTrack(1), 66, 12);
        P.say(a, GL + 'n', 'blue', '毎ティック同じ 2 行。t が <b>4.0 s</b> になるとループが止まります。');
        P.run(a, GL + 'ball', GL_X.slice(1).map(function (x) { return [glTrack(x), 66]; }), 12, 300, function (k) {
          a.show(GL + 'd' + (k + 1)); glState(a, GL_X[k + 1], 2, (k + 2) * GL_DT);
        });
        glState(a, 1, 2, 0.5);
      }, wait: 3600 },
      { line: [8, 9], say: 'x を t に対してグラフにすると<b>直線</b>になります。その傾きが速度です：4 s で 8 m = 2 m/s。', run: function (a) {
        P.paint(a, GL, 'trk rul ball sc n d0 d1 d2 d3 d4 d5 d6 d7 ax xt');
        P.put(a, GL + 'ball', glTrack(8), 66, 12);
        glState(a, 8, 2, 4);
        P.say(a, GL + 'n', 'green', '傾き = Δx / Δt = 8 / 4 = <b>2 m/s</b> = v');
      }, wait: 3400 },
      { line: [10, 11], say: 'よくあるバグ：<b>毎フレーム決まった量</b>だけ動かすこと。同じ 4 s を 30 fps と 60 fps で走らせると、ボールは別々の場所に着きます。', run: function (a) {
        P.paint(a, GL, 'sc n l30 l60 lb30 lb60 b30 b60');
        a.text(GL + 'lb30', '<b>30 fps</b> · 毎フレーム x += 0.1'); a.text(GL + 'lb60', '<b>60 fps</b> · 毎フレーム x += 0.1');
        P.put(a, GL + 'b30', glLane(0), 216, 11); P.put(a, GL + 'b60', glLane(0), 306, 11);
        a.later(400, function () { P.put(a, GL + 'b30', glLane(12), 216, 11); P.put(a, GL + 'b60', glLane(24), 306, 11); });
        glState(a, 8, 2, 4);
        P.say(a, GL + 'n', 'red', '120 フレーム × 0.1 = <b>12 m</b><br>240 フレーム × 0.1 = <b>24 m</b><br>速い PC ほど速いゲームに。');
      }, wait: 3800 },
      { line: [12, 13, 14, 15], say: '対策：必ずそのフレームの<b>実際の dt</b> を掛けます。60 fps なら 1/60 s の小さなステップが 240 回で、ボールはやはり <b>8 m</b> に着きます。', run: function (a) {
        P.paint(a, GL, 'sc n l30 l60 lb30 lb60 b30 b60');
        a.text(GL + 'lb30', '<b>30 fps</b> · x += v · dt'); a.text(GL + 'lb60', '<b>60 fps</b> · x += v · dt');
        P.put(a, GL + 'b30', glLane(8), 216, 11); P.put(a, GL + 'b60', glLane(8), 306, 11);
        glState(a, 8, 2, 4);
        P.say(a, GL + 'n', 'green', '120 × 2 × 1/30 = <b>8 m</b><br>240 × 2 × 1/60 = <b>8 m</b><br>どのマシンでも同じ動き。');
      }, wait: 3600 },
      { line: [16], say: '速度には<b>符号</b>があります。速さと向きを合わせたものです。v = −2 m/s にすると、同じループでボールは 0 m まで戻ります。', run: function (a) {
        P.paint(a, GL, 'trk rul ball sc n d0 d1 d2 d3 d4 d5 d6 d7');
        P.put(a, GL + 'ball', glTrack(8), 66, 12);
        P.run(a, GL + 'ball', P.range(8).map(function (k) { return [glTrack(7 - k), 66]; }), 12, 260);
        glState(a, 0, -2, 8);
        P.say(a, GL + 'n', 'purple', '速さ = |v| = 2 m/s。<br>速度 = <b>−2 m/s</b>（左向き）。');
      }, wait: 3400 },
      { line: [1, 2, 6, 7], say: 'これがあらゆるゲームエンジンと物理シミュレーションの中心です：<b>状態を読み、dt で更新し、描画する</b>。それを繰り返します。', run: function (a) {
        P.paint(a, GL, 'trk rul ball sc n ax xt');
        P.put(a, GL + 'ball', glTrack(0), 66, 12);
        glState(a, 0, -2, 8);
        P.say(a, GL + 'n', 'blue', 'ループ：<b>更新</b> (x += v·dt) → <b>描画</b> → 次のフレームを待つ。');
      }, wait: 3200 },
      { line: [6], say: '状態を持ち、実際の dt で進め、繰り返しましょう。', run: function (a) {
        P.paint(a, GL, 'trk rul ball sc n ax xt moral');
        P.put(a, GL + 'ball', glTrack(0), 66, 12);
        glState(a, 0, -2, 8);
        P.say(a, GL + 'n', 'blue', 'ループ：<b>更新</b> (x += v·dt) → <b>描画</b> → 次のフレームを待つ。');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Gravity: acceleration ======================= */
  var GF = 'tphysicspro-gf-';
  var GF_G = -9.8, GF_H = 20;
  var gfSim = function (dt) {
    var y = GF_H, v = 0, t = 0, pts = [[0, GF_H, 0]];
    while (y > 0) { v += GF_G * dt; y += v * dt; t += dt; pts.push([t, y, v]); }
    return pts;
  };
  var GF_P = gfSim(0.25), GF_FINE = gfSim(0.01);
  var GF_LAST = GF_P[GF_P.length - 1], GF_FL = GF_FINE[GF_FINE.length - 1];
  var GF_TX = Math.sqrt(2 * GF_H / 9.8);
  P.check(GF_P.length === 9 && f(GF_P[1][1], 2) === '19.39' && f(GF_P[1][2], 2) === '−2.45' && f(GF_LAST[0], 2) === '2.00' &&
    f(GF_LAST[2], 1) === '−19.6' && f(GF_LAST[1], 2) === '−2.05' && f(GF_TX, 2) === '2.02' && f(9.8 * GF_TX, 1) === '19.8' &&
    f(GF_FL[0], 2) === '2.02' && f(GF_FL[2], 2) === '−19.80', 'gravity-fall');
  var gfY = function (y) { return 380 - Math.max(y, 0) * 16; };   /* 0..20 m drop column */
  var GF_MY = P.map(220, 50, 260, 175, 0, 2.2, 0, 20);
  var GF_MV = P.map(220, 268, 260, 96, 0, 2.2, -20, 0);
  var gfState = function (a, k) { var p = GF_P[k]; P.vals(a, { 'tphysicspro-gf-st': f(p[0], 2) + ' s', 'tphysicspro-gf-sy': f(p[1], 2) + ' m', 'tphysicspro-gf-sv': f(p[2], 2) + ' m/s' }); };
  var gfArrow = function (a, k) { var p = GF_P[k], y = gfY(p[1]); P.aim(a, GF + 'vel', 140, y - 11, 140, y - 11 - p[2] * 3.2); };
  var gfAt = function (a, k) { P.put(a, GF + 'ball', 110, gfY(GF_P[k][1]) - 11, 11); gfState(a, k); gfArrow(a, k); };
  var gfDots = function (n) { return P.range(n).map(function (k) { return 'd' + k; }).join(' '); };

  S.push({
    level: 'core', id: 'gravity-fall', title: '重力と加速度', pillar: '運動', file: 'fall.py',
    tag: '加速度は<b>速度</b>を変え、速度は<b>位置</b>を変えます。2 行のコードでボールを重力で落とします。',
    code: [
      'g = -9.8          # m/s², down < 0',
      'y, v = 20.0, 0.0  # 20 m up, at rest',
      't = 0.0',
      'dt = 0.25          # try 0.01',
      'while y > 0:',
      '    v = v + g * dt  # 1. velocity',
      '    y = y + v * dt  # 2. position',
      '    t = t + dt',
      'print(t, round(v, 1))  # 2.0 -19.6',
      'exact = (2 * 20 / 9.8) ** 0.5',
      'print(round(exact, 2)) # 2.02 s'
    ].join('\n'),
    html: LL.svg(
      P.seg(GF + 'gnd', 60, 380, 170, 380) +
      GF_P.slice(1, 8).map(function (p, k) { return P.dot(GF + 'd' + k, 110, gfY(p[1]) - 11, 6, 'blue'); }).join('') +
      P.vec(GF + 'vel', 140, 60, 140, 60, 'red') +
      P.axes(GF + 'axy', GF_MY, { xt: [0, 1, 2], yt: [0, 10, 20], xl: 't (s)', yl: 'y (m)' }) +
      P.path(GF + 'yt', GF_P.map(function (p) { return [p[0], Math.max(p[1], 0)]; }), GF_MY, 'blue') +
      P.path(GF + 'yx', P.range(21).map(function (k) { var t = GF_TX * k / 20; return [t, Math.max(0, GF_H - 4.9 * t * t)]; }), GF_MY, 'green thin dash') +
      P.axes(GF + 'axv', GF_MV, { xt: [0, 1, 2], yt: [-20, -10, 0], xl: 't (s)', yl: 'v (m/s)', base: 0 }) +
      P.path(GF + 'vt', GF_P.map(function (p) { return [p[0], p[2]]; }), GF_MV, 'red')
    ) +
    P.label(GF + 'top', 64, 36, '<b>20 m</b>') +
    P.ball(GF + 'ball', 110, gfY(GF_H) - 11, 11, 'blue') +
    P.card(GF + 'sc', 540, 44, 240, '状態', [['時刻 t', GF + 'st'], ['高さ y', GF + 'sy'], ['速度 v', GF + 'sv']], 'blue') +
    P.note(GF + 'n', 540, 190, 240) +
    P.moral(GF + 'moral', '力が速度を変え、速度が位置を変える'),
    steps: [
      { line: [0, 1], say: '<b>20 m</b> の高さから、ボールを静かに落とします。重力は下向き 9.8 m/s² の加速度なので、上を正とすると <b>g = −9.8</b> です。', run: function (a) {
        P.paint(a, GF, 'gnd top ball sc');
        gfAt(a, 0);
      }, wait: 3400 },
      { line: [5, 6], say: 'まず速度を更新：v = 0 + (−9.8 × 0.25) = <b>−2.45 m/s</b>。次に新しい速度で動かします：y = 20 − 0.61 = <b>19.39 m</b>。', run: function (a) {
        P.paint(a, GF, 'gnd top ball sc vel n');
        gfAt(a, 1);
        P.say(a, GF + 'n', 'blue', 'v += g·dt → <b>−2.45 m/s</b><br>y += v·dt → <b>19.39 m</b><br>赤い矢印が速度です。');
      }, wait: 3600 },
      { line: [4, 5, 6, 7], say: 'ループが繰り返されます。ボールは毎ティック、前回より長い距離を落ちます。速さが増え続けるので、点の間隔が<b>広がって</b>いきます。', run: function (a) {
        P.paint(a, GF, 'gnd top ball sc vel n');
        gfAt(a, 1);
        P.say(a, GF + 'n', 'blue', '等しい時間刻みで間隔が広がる。これが<b>加速度</b>の姿です。');
        P.run(a, GF + 'ball', GF_P.slice(2).map(function (p) { return [110, gfY(p[1]) - 11]; }), 11, 330, function (k) {
          if (k < 7) a.show(GF + 'd' + k);
          gfState(a, k + 2); gfArrow(a, k + 2);
        });
      }, wait: 3800 },
      { line: [5, 8], say: '速度を時間に対して描くと、傾きが g の<b>直線</b>になります。ボールは毎秒 9.8 m/s ずつ下向きの速さを増します。', run: function (a) {
        P.paint(a, GF, 'gnd top ball sc vel n ' + gfDots(7) + ' axv vt');
        gfAt(a, 8);
        P.say(a, GF + 'n', 'red', 'v(t) の傾き = −19.6 / 2.0 = <b>−9.8 m/s²</b> = g');
      }, wait: 3400 },
      { line: [6], say: '高さを時間に対して描くと<b>放物線</b>になります。高さを動かす速度が増え続けるので、曲線はだんだん急になります。', run: function (a) {
        P.paint(a, GF, 'gnd top ball sc vel n ' + gfDots(7) + ' axv vt axy yt');
        gfAt(a, 8);
        P.say(a, GF + 'n', 'blue', 'y(t) はどんどん下に曲がります。その傾きは v で、v は下がり続けるからです。');
      }, wait: 3400 },
      { line: [8, 9, 10], say: 'ループは最初に y ≤ 0 になった時点で止まります：<b>2.00 s</b>、−19.6 m/s。厳密解は √(2h/g) = <b>2.02 s</b>、19.8 m/s。近いですが同じではありません。', run: function (a) {
        P.paint(a, GF, 'gnd top ball sc vel n ' + gfDots(7) + ' axv vt axy yt yx');
        gfAt(a, 8);
        P.say(a, GF + 'n', 'green', 'シミュレーション (dt 0.25)：<b>2.00 s</b>、−19.6 m/s<br>厳密解（緑の破線）：<b>2.02 s</b>、−19.8 m/s');
      }, wait: 3800 },
      { line: [3], say: '<b>dt = 0.01</b> にすると、2.02 s、−19.80 m/s で着地し、ほぼ厳密です。代わりに、同じ 1 秒の動きに 25 倍のステップが必要です。', run: function (a) {
        P.paint(a, GF, 'gnd top ball sc vel n ' + gfDots(7) + ' axv vt axy yt yx');
        gfAt(a, 8);
        P.vals(a, { 'tphysicspro-gf-st': f(GF_FL[0], 2) + ' s', 'tphysicspro-gf-sv': f(GF_FL[2], 2) + ' m/s' });
        P.say(a, GF + 'n', 'amber', 'dt 0.25 → 2.00 s · −19.60 m/s<br>dt 0.01 → <b>2.02 s · −19.80 m/s</b><br>dt が小さいほど正確だが、計算も増える。');
      }, wait: 3800 },
      { line: [5, 6], say: '2 行の順序は重要です。<b>先に v</b>、次に新しい v で y を更新する方法を半陰的オイラー法と呼びます。ゲームでの定番で、その理由は上級編で説明します。', run: function (a) {
        P.paint(a, GF, 'gnd top ball sc vel n ' + gfDots(7) + ' axv vt axy yt yx');
        gfAt(a, 8);
        P.say(a, GF + 'n', 'purple', '1. <b>v += g·dt</b><br>2. <b>y += v·dt</b><br>逆にすると普通のオイラー法になり、ずれが大きくなります。');
      }, wait: 3800 },
      { line: [5, 6], say: '力が速度を変え、速度が位置を変えます。', run: function (a) {
        P.paint(a, GF, 'gnd top ball sc vel n ' + gfDots(7) + ' axv vt axy yt yx moral');
        gfAt(a, 8);
        P.say(a, GF + 'n', 'purple', '1. <b>v += g·dt</b><br>2. <b>y += v·dt</b><br>逆にすると普通のオイラー法になり、ずれが大きくなります。');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Forces: F = m a ======================= */
  var FM = 'tphysicspro-fm-';
  var FM_M = 20, FM_G = 9.8, FM_MU = 0.3, FM_PUSH = 100, FM_TP = 3;
  var FM_W = FM_M * FM_G, FM_FR = FM_MU * FM_M * FM_G, FM_NET = FM_PUSH - FM_FR, FM_A = FM_NET / FM_M;
  var FM_V = FM_A * FM_TP, FM_D1 = 0.5 * FM_A * FM_TP * FM_TP, FM_AS = -FM_FR / FM_M;
  var FM_TS = FM_V / -FM_AS, FM_DS = FM_V * FM_V / (2 * -FM_AS);
  P.check(f(FM_W, 0) === '196' && f(FM_FR, 1) === '58.8' && f(FM_NET, 1) === '41.2' && f(FM_A, 2) === '2.06' && f(FM_V, 2) === '6.18' &&
    f(FM_D1, 2) === '9.27' && f(FM_AS, 2) === '−2.94' && f(FM_TS, 2) === '2.10' && f(FM_DS, 2) === '6.50', 'forces');
  var FM_PX = 0.6;                                    /* px per newton */
  var fmX = function (d) { return 90 + d * 20; };     /* crate left edge for distance d (m) */
  var FM_MV = P.map(80, 284, 400, 80, 0, 5.4, 0, 7);
  /* place the crate and its force arrows; which: 'wn', 'p', 'f' letters */
  var fmAt = function (a, d, which) {
    var x = fmX(d), cx = x + 35;
    a.move(FM + 'box', x, 170);
    P.aim(a, FM + 'w', cx, 200, cx, 200 + FM_W * FM_PX * 0.5);
    P.aim(a, FM + 'nf', cx, 200, cx, 200 - FM_W * FM_PX * 0.5);
    P.aim(a, FM + 'p', x - 6 - FM_PUSH * FM_PX, 200, x - 4, 200);
    P.aim(a, FM + 'f', x - 2, 222, x - 2 - FM_FR * FM_PX, 222);
    a.move(FM + 'lw', cx + 8, 272); a.move(FM + 'ln', cx + 8, 104);
    a.move(FM + 'lp', Math.max(4, x - 6 - FM_PUSH * FM_PX), 150); a.move(FM + 'lf', Math.max(4, x - 100), 238);
    return [(which.indexOf('w') >= 0 ? 'w lw nf ln ' : '') + (which.indexOf('p') >= 0 ? 'p lp ' : '') + (which.indexOf('f') >= 0 ? 'f lf' : '')].join('');
  };
  var fmCard = function (a, push, fr) {
    var net = push - fr;
    P.vals(a, {
      'tphysicspro-fm-cp': f(push, 1) + ' N', 'tphysicspro-fm-cf': f(-fr, 1) + ' N',
      'tphysicspro-fm-cn': f(net, 1) + ' N', 'tphysicspro-fm-ca': f(net / FM_M, 2) + ' m/s²'
    });
  };
  var FM_VT = [[0, 0], [FM_TP, FM_V], [FM_TP + FM_TS, 0]];

  S.push({
    level: 'core', id: 'forces', title: '力と F = m·a', pillar: '力', file: 'crate.py',
    tag: '物体にはたらく力をすべて足し、質量で割れば<b>加速度</b>が出ます。ニュートンの第 2 法則を 1 行で。',
    code: [
      'm, g = 20.0, 9.8    # kg, m/s²',
      'weight = m * g      # 196 N, down',
      'normal = weight     # floor pushes up',
      'mu = 0.3            # friction coeff.',
      'push = 100.0        # N, to the right',
      'friction = mu * m * g  # 58.8 N, left',
      'net = push - friction  # 41.2 N',
      'a = net / m         # 2.06 m/s²',
      'v = a * 3.0         # 6.18 m/s at 3 s',
      '# the worker lets go: friction only',
      'a_stop = -friction / m     # -2.94',
      't_stop = v / -a_stop       # 2.10 s',
      'd_stop = v**2 / (2 * -a_stop)  # 6.50',
      '# in an engine: sum a list each tick',
      'forces = [push, -friction]',
      'a = sum(forces) / m'
    ].join('\n'),
    html: LL.svg(
      P.seg(FM + 'flr', 30, 230, 520, 230) +
      P.vec(FM + 'w', 85, 200, 85, 259, 'purple') + P.vec(FM + 'nf', 85, 200, 85, 141, 'gray') +
      P.vec(FM + 'p', 0, 200, 46, 200, 'green') + P.vec(FM + 'f', 85, 226, 50, 226, 'red') +
      P.axes(FM + 'ax', FM_MV, { xt: [0, 1, 2, 3, 4, 5], yt: [0, 3, 6], xl: 't (s)', yl: 'v (m/s)' }) +
      P.path(FM + 'v1', FM_VT.slice(0, 2), FM_MV, 'green') +
      P.path(FM + 'v2', FM_VT.slice(1), FM_MV, 'red')
    ) +
    I(FM + 'box', fmX(0), 170, '20 kg', { w: 70, h: 60, cls: 'tphysicspro-box amber hidden' }) +
    P.label(FM + 'lw', 93, 272, '<b>重力</b> 196 N', 'tphysicspro-tag purple') +
    P.label(FM + 'ln', 93, 104, '<b>垂直抗力</b> 196 N', 'tphysicspro-tag gray') +
    P.label(FM + 'lp', 4, 150, '<b>押す力</b> 100 N', 'tphysicspro-tag green') +
    P.label(FM + 'lf', 40, 236, '<b>摩擦</b> 58.8 N', 'tphysicspro-tag red') +
    P.card(FM + 'cd', 545, 44, 235, '水平方向の力', [['押す力', FM + 'cp'], ['摩擦', FM + 'cf'], ['合力', FM + 'cn'], ['a = F / m', FM + 'ca']], 'green') +
    P.note(FM + 'n', 545, 222, 235) +
    P.moral(FM + 'moral', '力を足して質量で割る：それが加速度'),
    steps: [
      { line: [0, 1, 2], say: '20 kg の木箱が床に置かれています。重力は <b>m · g = 196 N</b> で下に引き、床が同じ強さで押し返すので、動きません。', run: function (a) {
        P.paint(a, FM, 'flr box ' + fmAt(a, 0, 'w'));
      }, wait: 3400 },
      { line: [4], say: '作業員が <b>100 N</b> で押します。力は<b>ベクトル</b>で、大きさと向きを持つので、1 次元では符号付きで足し合わせます。', run: function (a) {
        P.paint(a, FM, 'flr box cd ' + fmAt(a, 0, 'wp'));
        fmCard(a, FM_PUSH, 0);
        P.vals(a, { 'tphysicspro-fm-cf': '–', 'tphysicspro-fm-cn': '–', 'tphysicspro-fm-ca': '–' });
      }, wait: 3400 },
      { line: [3, 5], say: '動摩擦が押し返します：<b>μ · m · g = 0.3 × 20 × 9.8 = 58.8 N</b>。常に運動と逆向きです。', run: function (a) {
        P.paint(a, FM, 'flr box cd ' + fmAt(a, 0, 'wpf'));
        fmCard(a, FM_PUSH, FM_FR);
        P.vals(a, { 'tphysicspro-fm-cn': '–', 'tphysicspro-fm-ca': '–' });
      }, wait: 3400 },
      { line: [6, 7], say: '木箱を動かすのは<b>合力</b>だけです：100 − 58.8 = 41.2 N。ニュートンの第 2 法則より <b>a = F / m = 2.06 m/s²</b>。', run: function (a) {
        P.paint(a, FM, 'flr box cd n ' + fmAt(a, 0, 'wpf'));
        fmCard(a, FM_PUSH, FM_FR);
        a.flash(FM + 'cn'); a.flash(FM + 'ca');
        P.say(a, FM + 'n', 'green', '重力と垂直抗力は打ち消し合う。<br>合力 = 100 − 58.8 = <b>41.2 N</b> → a = 41.2 / 20');
      }, wait: 3600 },
      { line: [8], say: '3 s 押すと v = a · t = <b>6.18 m/s</b>、木箱は <b>9.27 m</b> 滑りました。', run: function (a) {
        P.paint(a, FM, 'flr box cd n ax v1 ' + fmAt(a, FM_D1, 'wpf'));
        fmCard(a, FM_PUSH, FM_FR);
        P.say(a, FM + 'n', 'green', 'v = 2.06 × 3 = <b>6.18 m/s</b><br>d = ½ · 2.06 · 3² = <b>9.27 m</b>');
      }, wait: 3600 },
      { line: [9, 10], say: '作業員が手を離します。水平方向の力は摩擦だけになり、a = −58.8 / 20 = <b>−2.94 m/s²</b>。木箱は減速します。', run: function (a) {
        P.paint(a, FM, 'flr box cd n ax v1 ' + fmAt(a, FM_D1, 'wf'));
        fmCard(a, 0, FM_FR);
        P.say(a, FM + 'n', 'red', '押す力なし：合力 = <b>−58.8 N</b>。<br>v が正で加速度が負なら、減速を意味します。');
      }, wait: 3600 },
      { line: [11, 12], say: 'd = v² / (2 · |a|) より、<b>2.10 s</b> 後、さらに <b>6.50 m</b> 滑って止まります。', run: function (a) {
        P.paint(a, FM, 'flr box cd n ax v1 v2 ' + fmAt(a, FM_D1 + FM_DS, 'w'));
        fmCard(a, 0, 0);
        P.say(a, FM + 'n', 'amber', 't = 6.18 / 2.94 = <b>2.10 s</b><br>d = 6.18² / (2 × 2.94) = <b>6.50 m</b><br>合計 15.77 m。静止中は摩擦はゼロ。');
      }, wait: 3800 },
      { line: [13, 14, 15], say: '物理エンジンも毎ティック同じことをします。物体にはたらく力をリストに集めて<b>合計</b>し、質量で割ります。', run: function (a) {
        P.paint(a, FM, 'flr box cd n ax v1 v2 ' + fmAt(a, FM_D1 + FM_DS, 'w'));
        fmCard(a, FM_PUSH, FM_FR);
        P.say(a, FM + 'n', 'blue', '重力、ばね、抗力、推力、接触：それぞれが <b>forces</b> に 1 項目を追加。そして a = 合計 / m。');
      }, wait: 3600 },
      { line: [7, 15], say: '力を足して質量で割る。それが加速度です。', run: function (a) {
        P.paint(a, FM, 'flr box cd n ax v1 v2 moral ' + fmAt(a, FM_D1 + FM_DS, 'w'));
        fmCard(a, FM_PUSH, FM_FR);
        P.say(a, FM + 'n', 'blue', '重力、ばね、抗力、推力、接触：それぞれが <b>forces</b> に 1 項目を追加。そして a = 合計 / m。');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'game-loop': {
      facts: [['状態', '物体の今を表す数値：位置、速度など'], ['時間刻み (dt)', '2 回の更新の間に進むシミュレーション上の時間（秒）'],
        ['速度と速さ', '速度には向きがある（1 次元では符号）。速さはその大きさ'], ['フレームレート', '1 秒に描くフレーム数。1 フレームの dt は 1 / fps']],
      pitfalls: ['毎フレーム決まった量だけ動かすこと：速いマシンほどゲームが速く進みます。', '1 つの式で単位（ピクセル、メートル、ミリ秒）を混ぜること。シミュレーション内は SI 単位にし、描画時だけ変換しましょう。',
        '実時間をそのまま上限なしで dt に使うこと：2 秒の停止が 1 回の巨大なステップになります。'],
      uses: ['あらゆるゲームループやアニメーションシステムがこの方法で位置を更新します。', 'ロボット制御、ドローンの自動操縦、交通シミュレーターも、状態を小さな時間刻みで進めます。'],
      interview: [{ q: '移動のコードで dt を掛けるべきなのはなぜですか？', a: '動きを、マシンが描くフレーム数ではなくシミュレーション上の時間に依存させるためです。dt がないと、144 Hz の画面では 60 Hz の 2 倍以上も物体が動きます。' },
        { q: 'x–t グラフの傾きは何を表しますか？', a: '速度です。直線なら速度は一定、曲線なら速度が変化しています。' }]
    },
    'gravity-fall': {
      facts: [['加速度', '速度が変わる速さ。単位は m/s²（毎秒あたりの毎秒メートル）'], ['地表付近の g', '下向きに約 9.8 m/s²（より精密な値として 9.81 もよく使われる）'],
        ['半陰的オイラー法', '先に v、その新しい v で x を更新。安価で安定し、ゲームの定番'], ['自由落下の時間', 't = √(2h / g)（空気抵抗を無視）']],
      pitfalls: ['符号を忘れること：上を正にしたら、重力は負です。', 'ループがぴったり y = 0 で着地すると思うこと。地面以下になった最初のステップで止まるので、接触をクランプするか補間しましょう。',
        '1 回の実行で精度を判断すること。dt を半分にして比べ、答えが大きく変わるなら dt が大きすぎます。'],
      uses: ['プラットフォームゲームでジャンプ・落下するキャラクター。', '工場シミュレーターで、落下試験の高さや、落ちた部品が床に着くまでの時間を確かめる。'],
      interview: [{ q: '落下物が 2.00 s で着地しましたが、公式では 2.02 s です。なぜですか？', a: '時間刻みのシミュレーションは dt ごとに 1 回しか地面を確認せず、曲線を直線の折れ線で近似するからです。dt を小さくするか、接触時刻を補間すれば近づきます。' }]
    },
    'forces': {
      facts: [['ニュートン (N)', '1 kg を 1 m/s² で加速させる力'], ['ニュートンの第 2 法則', 'a = F_net / m：力の合計が加速度を決める'],
        ['重力（重さ）', 'm · g：質量にはたらく重力'], ['動摩擦', '約 μ · N、運動と逆向き。μ は 2 つの面の組み合わせで決まる']],
      pitfalls: ['合力ではなく 1 つの力だけを使うこと。', '静止している物体を摩擦が後ろへ押すこと。摩擦は運動（や押す力）に逆らうだけで、押されていない静止物体ではゼロです。',
        '質量 (kg) と重さ (N) を混同すること。'],
      uses: ['車やキャラクターの制御は、エンジン・抗力・摩擦の力を毎ティック合計します。', 'ベルトコンベヤー、台車、車両の停止距離を見積もる。'],
      interview: [{ q: '物理エンジンは複数の力をどのように合わせますか？', a: '毎ティック、物体ごとにベクトルとして足して 1 つの合力にし、a = F / m を計算して速度と位置を積分します。' },
        { q: 'μ = 0.3 で 6 m/s で滑る木箱。止まるまでのおおよその距離は？', a: '減速度は μ·g ≈ 2.94 m/s² なので、d = v² / (2a) = 36 / 5.88 ≈ 6.1 m。' }]
    }
  });
})();
