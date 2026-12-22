/* Physical AI track — real-world lessons: the self-driving stack, warehouse robot fleets, safety & testing.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every value on stage is computed from the fixed data below (the same values the code would
 * produce), with a check that throws if they drift. Every step sets its end state explicitly, so
 * fast-forward (a.instant) lands on the same picture as live playback.
 * CSS: realworld.css (every class and element id is prefixed ph4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var fmt = function (v) { return Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var wire = function (id, x1, y1, x2, y2, cls, mk) {
    return '<path id="' + id + '" class="wire ' + cls + '" d="M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2 + '" pathLength="1"' +
      (mk ? ' marker-end="url(#m-arrow)"' : '') + '/>';
  };

  var S = [];

  /* ======================= 1. The self-driving stack ======================= */
  var SD = { v: 10, pedX: 4.0, pedY: 20, pedV: -1.4, lane: 1.75, gap: 2.0, maxBrake: 8, budget: 100 };
  var SD_ST = [
    { k: 'perc', name: '知覚', ms: 42, t: 'blue' },
    { k: 'pred', name: '予測', ms: 18, t: 'purple' },
    { k: 'plan', name: 'プランニング', ms: 25, t: 'green' },
    { k: 'ctrl', name: '制御', ms: 5, t: 'amber' }
  ];
  var SD_TARR = SD.pedY / SD.v;                              /* 2.0 s until we reach the crosswalk */
  var SD_XAT = SD.pedX + SD.pedV * SD_TARR;                  /* 1.2 m from our lane centre */
  var SD_TENTER = (SD.pedX - SD.lane) / -SD.pedV;            /* 1.6 s until the person is in our lane */
  var SD_STOP = SD.pedY - SD.gap;                            /* stop line 18 m ahead */
  var SD_ACC = SD.v * SD.v / (2 * SD_STOP);                  /* 2.78 m/s^2 */
  var SD_BRAKE = Math.round(100 * SD_ACC / SD.maxBrake);     /* 35 % */
  var SD_USED = SD_ST.reduce(function (s, x) { return s + x.ms; }, 0);
  var SD_SPARE = SD.budget - SD_USED;
  var SD_BT = SD.v / SD_ACC;                                 /* 3.6 s of braking */
  var SD_CYC = Math.round(SD_BT * 1000 / SD.budget);         /* 36 cycles */
  var SD_MPC = SD.v * SD.budget / 1000;                      /* 1.0 m per cycle */
  if (SD_TARR !== 2 || SD_XAT.toFixed(1) !== '1.2' || !(Math.abs(SD_XAT) < SD.lane) || SD_TENTER.toFixed(1) !== '1.6' ||
    SD_STOP !== 18 || SD_ACC.toFixed(2) !== '2.78' || SD_BRAKE !== 35 || SD_USED !== 90 || SD_SPARE !== 10 ||
    SD_BT.toFixed(1) !== '3.6' || SD_CYC !== 36 || SD_MPC !== 1) throw new Error('self-driving-stack: data');

  /* schematic map: across 24 px per metre, along 10 px per metre */
  var SX = 24, SY = 10, CX = 185, FRONT = 330;
  var sdX = function (m) { return Math.round(CX + m * SX); };
  var sdY = function (m) { return Math.round(FRONT - m * SY); };
  var SD_PY = sdY(SD.pedY);                                  /* 130 */
  var SD_GH = [1, 2].map(function (t) { return SD.pedX + SD.pedV * t; });  /* 2.6, 1.2 */
  var SD_BX = 370, SD_BW = 410, SD_PX = SD_BW / SD.budget;   /* timing bar: px per ms */
  var SD_LEFT = []; SD_ST.reduce(function (s, x, i) { SD_LEFT[i] = s; return s + x.ms; }, 0);

  var sdCard = function (i) {
    var s = SD_ST[i];
    return I('ph4-sd-c' + i, SD_BX, 40 + i * 64,
      '<b class="ph4-num">' + (i + 1) + '</b><div class="ph4-cb"><b class="ph4-cn">' + s.name + '</b>' +
      '<span class="ph4-co" id="ph4-sd-o' + i + '">待機中…</span></div><b class="ph4-ms">' + s.ms + ' ms</b>',
      { w: SD_BW, h: 54, cls: 'ph4-step gray hidden' });
  };
  var sdOn = function (a, i) {           /* stage i active, earlier ones done, later ones waiting */
    SD_ST.forEach(function (s, k) {
      tone(a, 'ph4-sd-c' + k, k <= i ? s.t : 'gray');
      if (k === i) a.add('ph4-sd-c' + k, 'glow'); else a.rm('ph4-sd-c' + k, 'glow');
      a.css('ph4-sd-s' + k, 'width', (k <= i ? s.ms * SD_PX : 0) + 'px');
    });
  };
  var SD_OUT = [
    '人物 x ' + SD.pedX.toFixed(1) + ' m、' + SD.pedY + ' m 前方、 ' + Math.abs(SD.pedV) + ' m/s',
    '' + SD_TARR.toFixed(1) + ' 秒後: x = ' + SD_XAT.toFixed(1) + ' m → 自車線内',
    '停止線で停止、 ' + SD_STOP + ' m 前方 · ' + SD_ACC.toFixed(2) + ' m/s²',
    'ブレーキ ' + SD_BRAKE + '% · 操舵 0.0'
  ];

  S.push({
    level: 'pro', id: 'self-driving-stack', title: '自動運転スタック', pillar: '自律性', file: 'drive_cycle.py',
    tag: '車は約 100 ms ごとに<b>認識 → 予測 → 計画 → 制御</b>を実行し、4 つすべてがサイクル予算内に終わらなければなりません。',
    code: [
      'BUDGET_MS, LANE_HALF, MAX_BRAKE = 100, 1.75, 8.0',
      '',
      'def perceive(frame):      # camera + lidar -> objects   42 ms',
      '    return [{"kind": "person", "x": 4.0, "y": 20.0, "vx": -1.4}]',
      '',
      'def predict(obj, t):      # where will it be in t s?    18 ms',
      '    return obj["x"] + obj["vx"] * t          # 4.0 - 1.4 t',
      '',
      'def plan(car, objs):      # pick a safe path            25 ms',
      '    p = objs[0]',
      '    t_arrive = p["y"] / car["v"]             # 20 / 10 = 2.0 s',
      '    if abs(predict(p, t_arrive)) < LANE_HALF: # 1.2 m: in lane',
      '        return {"stop_at": p["y"] - 2.0}     # stop line, 18 m',
      '    return {"stop_at": None}',
      '',
      'def control(car, pl):     # plan -> pedals and wheel     5 ms',
      '    if pl["stop_at"] is None:',
      '        return {"brake": 0.0, "steer": 0.0}',
      '    a = car["v"] ** 2 / (2 * pl["stop_at"])  # 2.78 m/s^2',
      '    return {"brake": a / MAX_BRAKE, "steer": 0.0}  # 35%',
      '',
      'car = {"v": 10.0}                            # 36 km/h',
      'cmd = control(car, plan(car, perceive(frame=None)))',
      'used = 42 + 18 + 25 + 5                      # 90 of 100 ms',
      'assert used <= BUDGET_MS   # late? fall back to a safe stop'
    ].join('\n'),
    html: svg(
      '<path id="ph4-sd-fan" class="ph4-fan" d="M' + CX + ',' + FRONT + ' L' + sdX(-5.2) + ',' + 70 + ' L' + sdX(5.2) + ',' + 70 + ' Z"/>' +
      wire('ph4-sd-pa', sdX(SD.pedX) - 12, SD_PY, sdX(SD_GH[1]) + 12, SD_PY, 'ph4-pr purple dashed', true) +
      wire('ph4-sd-go', CX, FRONT - 4, CX, sdY(SD_STOP) + 6, 'ph4-path green', true) +
      wire('ph4-sd-no', CX, sdY(SD_STOP) - 4, CX, 78, 'ph4-path red dashed', true)
    ) +
      I('ph4-sd-map', 20, 40, '<span class="region-l">上面図 · 縮尺は正確ではありません</span>', { w: 330, h: 345, cls: 'region hidden' }) +
      I('ph4-sd-rv', sdX(-5), 66, '', { w: 10 * SX, h: 316, cls: 'ph4-road hidden' }) +
      I('ph4-sd-rh', 22, 66, '', { w: 326, h: SD_PY - 10 - 66, cls: 'ph4-road hidden' }) +
      I('ph4-sd-cw', sdX(-5), SD_PY - 10, '', { w: 10 * SX, h: 20, cls: 'ph4-zebra hidden' }) +
      I('ph4-sd-lane', sdX(-SD.lane), 66, '<span class="ph4-lanel">自車線 ±' + SD.lane + ' m</span>',
        { w: Math.round(2 * SD.lane * SX), h: 316, cls: 'ph4-lane hidden' }) +
      I('ph4-sd-stop', sdX(-SD.lane), sdY(SD_STOP) - 2, '', { w: Math.round(2 * SD.lane * SX), h: 5, cls: 'ph4-stopl hidden' }) +
      I('ph4-sd-stl', 26, sdY(SD_STOP) + 8, '停止線 · ' + SD_STOP + ' m', { cls: 'chip ph4-sm green hidden' }) +
      I('ph4-sd-g0', sdX(SD_GH[0]) - 9, SD_PY - 9, '', { w: 18, h: 18, cls: 'ph4-ghost purple hidden' }) +
      I('ph4-sd-g1', sdX(SD_GH[1]) - 9, SD_PY - 9, '', { w: 18, h: 18, cls: 'ph4-ghost purple hidden' }) +
      I('ph4-sd-gl0', sdX(SD_GH[0]) - 14, SD_PY - 32, '1 s', { w: 28, cls: 'ph4-tiny purple hidden' }) +
      I('ph4-sd-gl1', sdX(SD_GH[1]) - 14, SD_PY - 32, '2 s', { w: 28, cls: 'ph4-tiny purple hidden' }) +
      I('ph4-sd-ped', sdX(SD.pedX) - 9, SD_PY - 9, '', { w: 18, h: 18, cls: 'ph4-ped amber hidden' }) +
      I('ph4-sd-box', sdX(SD.pedX) - 15, SD_PY - 16, '<span class="ph4-boxl">人物 0.97</span>', { w: 30, h: 32, cls: 'ph4-bbox amber hidden' }) +
      I('ph4-sd-car', CX - 20, FRONT, '<span>自車</span>', { w: 40, h: 46, cls: 'ph4-car blue slow hidden' }) +
      I('ph4-sd-spd', sdX(1.2), 344, '<b>10 m/s</b> · 時速 36 km', { cls: 'ph4-tiny ph4-left blue hidden' }) +
      I('ph4-sd-dst', 26, 230, SD.pedY + ' m · ' + SD_TARR.toFixed(1) + ' 秒先', { cls: 'chip ph4-sm blue hidden' }) +
      I('ph4-sd-hd', SD_BX, 12, '1 回の走行サイクル · <b>' + SD.budget + ' ms</b> ごと（10 Hz）', { cls: 'label hidden' }) +
      range(SD_ST.length).map(sdCard).join('') +
      I('ph4-sd-bl', SD_BX, 300, 'サイクル予算 · <b>' + SD.budget + ' ms</b>', { cls: 'label hidden' }) +
      I('ph4-sd-bar', SD_BX, 322, SD_ST.map(function (s, i) {
        return '<i id="ph4-sd-s' + i + '" class="ph4-seg ' + s.t + '" style="left:' + (SD_LEFT[i] * SD_PX) + 'px"><span>' + s.ms + '</span></i>';
      }).join('') + '<i id="ph4-sd-s4" class="ph4-seg ph4-spare" style="left:' + (SD_USED * SD_PX) + 'px"><span>' + SD_SPARE + '</span></i>',
        { w: SD_BW, h: 28, cls: 'ph4-tbar hidden' }) +
      I('ph4-sd-sum', SD_BX, 358, SD_ST.map(function (s) { return s.ms; }).join(' + ') + ' = <b>' + SD_USED + ' ms</b> · ' +
        SD_SPARE + ' ms の余裕 · 車の移動距離 ' + SD_MPC.toFixed(1) + ' m / サイクル', { w: SD_BW, cls: 'ph4-note ph4-center green hidden' }) +
      I('ph4-sd-loop', SD_BX, 358, '制動時間 ' + SD.v + ' ÷ ' + SD_ACC.toFixed(2) + ' = <b>' + SD_BT.toFixed(1) + ' s ≈ ' + SD_CYC +
        ' サイクル</b>。毎サイクル新しいセンサーデータを使います。', { w: SD_BW, cls: 'ph4-note ph4-center blue hidden' }) +
      moral('ph4-sd-moral', 398, '認識・予測・計画・行動を毎秒 10 回、決して遅れずに'),
    steps: [
      { line: [21], say: '自車は<b>10 m/s</b>（時速 36 km）で横断歩道に向かっています。歩行者が今にも道路に出ようとしています。', run: function (a) {
        a.show('ph4-sd-map ph4-sd-rv ph4-sd-rh ph4-sd-cw ph4-sd-car ph4-sd-spd ph4-sd-ped ph4-sd-hd ph4-sd-bl ph4-sd-bar');
        a.show(ids('ph4-sd-c', 4));
        sdOn(a, -1);
      }, wait: 2600 },
      { line: [2, 3, 22], say: '<b>認識</b>（42 ms）：カメラとライダーの情報が物体のリストになります。人物の位置は x ' + SD.pedX.toFixed(1) +
        ' m、<b>' + SD.pedY + ' m 前方</b>、歩行速度 ' + Math.abs(SD.pedV) + ' m/s で自車線に向かっています。', run: function (a) {
        a.add('ph4-sd-fan', 'ph4-on');
        a.later(400, function () { a.show('ph4-sd-box ph4-sd-dst'); a.set('ph4-sd-o0', SD_OUT[0]); sdOn(a, 0); });
      }, wait: 3000 },
      { line: [5, 6], say: '<b>予測</b>（18 ms）：その人物はどこへ行くでしょうか？ 1.4 m/s で進むと、x ' + SD_GH[0].toFixed(1) + ' m（1 秒後）、<b>' +
        SD_GH[1].toFixed(1) + ' m</b>（2 秒後）に到達します。', run: function (a) {
        a.rm('ph4-sd-fan', 'ph4-on');
        a.draw('ph4-sd-pa');
        a.show('ph4-sd-g0 ph4-sd-g1 ph4-sd-gl0 ph4-sd-gl1');
        a.later(300, function () { sdOn(a, 1); });
      }, wait: 2800 },
      { line: [9, 10, 11], say: '横断歩道に到達するのは 20 ÷ 10 = <b>' + SD_TARR.toFixed(1) + ' s</b> 後です。そのとき人物は自車線の中心から ' + SD_XAT.toFixed(1) +
        ' m の位置にいて、±' + SD.lane + ' m の車線の内側です。衝突の恐れあり！', run: function (a) {
        a.show('ph4-sd-lane');
        tone(a, 'ph4-sd-g1', 'red'); a.add('ph4-sd-g1', 'glow');
        a.set('ph4-sd-o1', SD_OUT[1]);
      }, wait: 3000 },
      { line: [12], say: '<b>計画</b>（25 ms）は「そのまま進む」を却下し、「停止線で止まる」を選びます。停止線は <b>' + SD_STOP + ' m</b> 先、横断歩道の 2 m 手前です。', run: function (a) {
        a.draw('ph4-sd-no');
        a.later(400, function () { a.show('ph4-sd-stop ph4-sd-stl'); a.draw('ph4-sd-go'); a.set('ph4-sd-o2', SD_OUT[2]); sdOn(a, 2); });
      }, wait: 3000 },
      { line: [15, 18, 19], say: '<b>制御</b>（5 ms）は計画をペダル操作に変換します：a = v² ÷ 2d = 100 ÷ 36 = <b>' + SD_ACC.toFixed(2) +
        ' m/s²</b> で、これはフルブレーキの <b>' + SD_BRAKE + '%</b> です。ステアリングは 0 のままです。', run: function (a) {
        a.set('ph4-sd-o3', SD_OUT[3]);
        sdOn(a, 3);
      }, wait: 3000 },
      { line: [23, 24], say: '4 つの段階で 100 ms の予算のうち <b>' + SD_USED + ' ms</b> を使いました。 ' + SD_SPARE + ' ms はジッター用の余裕です。サイクルが遅れると古いデータで動くことになるため、車は安全な停止にフォールバックします。', run: function (a) {
        a.rm(ids('ph4-sd-c', 4), 'glow');
        a.css('ph4-sd-s4', 'width', SD_SPARE * SD_PX + 'px');
        a.show('ph4-sd-sum');
      }, wait: 3200 },
      { line: [22], say: 'ループは止まりません。制動には <b>' + SD_BT.toFixed(1) + ' s ≈ ' + SD_CYC + ' サイクル</b>かかり、毎回 4 つの段階すべてを実行し直します。車は停止線で止まり、歩行者は横断します。', run: function (a) {
        a.hide('ph4-sd-sum ph4-sd-box ph4-sd-dst ph4-sd-g0 ph4-sd-g1 ph4-sd-gl0 ph4-sd-gl1 ph4-sd-pa');
        a.rm('ph4-sd-pa', 'drawn');
        a.show('ph4-sd-loop');
        a.move('ph4-sd-car', CX - 20, sdY(SD_STOP) + 4);
        a.set('ph4-sd-spd', '<b>0 m/s</b> · 停止');
        a.later(900, function () { a.move('ph4-sd-ped', sdX(-3.5) - 9, SD_PY - 9); });
      }, wait: 3400 },
      { line: [22, 24], say: '優れたスタックは賢いだけではありません。毎サイクル<b>速く、時間どおり</b>に動きます。', run: function (a) {
        a.show('ph4-sd-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Warehouse robot fleets ======================= */
  var RF_R = [
    { n: 'R1', pos: [3, 1], busy: true, bat: 22 },
    { n: 'R2', pos: [7, 0], busy: false, bat: 80 },
    { n: 'R3', pos: [6, 2], busy: false, bat: 15 },
    { n: 'R4', pos: [1, 3], busy: false, bat: 70 }
  ];
  var RF_SHELF = [5, 3], RF_LOW = 20, RF_CROSS = [3, 3];
  var rfDist = function (p, q) { return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]); };
  var RF_D = RF_R.map(function (r) { return rfDist(r.pos, RF_SHELF); });
  var RF_OK = range(4).filter(function (i) { return !RF_R[i].busy && RF_R[i].bat >= RF_LOW; });
  var RF_PICK = RF_OK.reduce(function (b, i) { return RF_D[i] < RF_D[b] ? i : b; }, RF_OK[0]);
  var RF_NEAR = range(4).filter(function (i) { return !RF_R[i].busy; }).reduce(function (b, i) { return RF_D[i] < RF_D[b] ? i : b; }, 1);
  /* positions per tick: R1 carries a shelf down column 3 to the station; R4 drives along row 3 */
  var RF_T1 = [[3, 1], [3, 2], [3, 3], [3, 4], [3, 5], [3, 5]];
  var RF_T4 = [[1, 3], [2, 3], [2, 3], [3, 3], [4, 3], [5, 3]];
  var RF_TRIP = 120, RF_STAT = 30, RF_CHG = 0.25;
  var rfRate = function (n) { return Math.min(n * (1 - RF_CHG) * 3600 / RF_TRIP, 3600 / RF_STAT); };
  var RF_FLEET = [4, 5, 6], RF_RATE = RF_FLEET.map(rfRate), RF_CAP = 3600 / RF_STAT;
  if (RF_D.join() !== '4,5,2,4' || RF_OK.join() !== '1,3' || RF_PICK !== 3 || RF_NEAR !== 2 ||
    rfDist(RF_T1[2], RF_CROSS) !== 0 || rfDist(RF_T4[3], RF_CROSS) !== 0 || rfDist(RF_T4[5], RF_SHELF) !== 0 ||
    RF_RATE.map(Math.round).join() !== '90,113,120' || RF_CAP !== 120) throw new Error('robot-fleets: data');

  var GX = 26, GY = 62, CS = 44;
  var gx = function (c) { return GX + c * CS; }, gy = function (r) { return GY + r * CS; };
  var RF_SHELVES = [[0, 1], [1, 1], [0, 2], [1, 2], [5, 1], [5, 2], [5, 3], [6, 0]];
  var RF_CHGS = [[6, 5], [7, 5]], RF_STN = [3, 5];
  var rfBot = function (a, i, p) { a.move('ph4-rf-r' + i, gx(p[0]) + 7, gy(p[1]) + 7); };
  var rfTick = function (a, t) {
    rfBot(a, 0, RF_T1[t]); rfBot(a, 3, RF_T4[t]);
    a.set('ph4-rf-tk', 'ティック <b>' + t + '</b>');
  };
  var rfRow = function (i) {
    var r = RF_R[i];
    return '<div class="ph4-ar" id="ph4-rf-a' + i + '"><b class="ph4-an">' + r.n + '</b>' +
      '<span class="ph4-as">' + (r.busy ? '稼働中' : '空き') + '</span>' +
      '<span class="ph4-ab">バッテリー ' + r.bat + '%</span>' +
      '<span class="ph4-ad" id="ph4-rf-d' + i + '">–</span><b class="ph4-av" id="ph4-rf-v' + i + '"></b></div>';
  };
  var rfThr = function (k) {
    return '<div class="ph4-prow"><span class="ph4-bl">' + RF_FLEET[k] + ' 台</span><span class="ph4-bar"><i id="ph4-rf-tb' + k + '"></i></span>' +
      '<b class="ph4-bv" id="ph4-rf-tv' + k + '">–</b></div>';
  };

  S.push({
    level: 'pro', id: 'robot-fleets', title: '倉庫ロボットのフリート', pillar: 'フリート', file: 'fleet.py',
    tag: '多数のロボットが 1 つのフロアを共有します。各注文を<b>最も近い空きロボット</b>に割り当て、交差点を予約し、充電をスケジュールし、<b>ボトルネック</b>を見つけます。',
    code: [
      'robots = {"R1": {"pos": (3, 1), "busy": True,  "bat": 22},',
      '          "R2": {"pos": (7, 0), "busy": False, "bat": 80},',
      '          "R3": {"pos": (6, 2), "busy": False, "bat": 15},',
      '          "R4": {"pos": (1, 3), "busy": False, "bat": 70}}',
      '',
      'def dist(a, b):                  # grid steps, no diagonals',
      '    return abs(a[0] - b[0]) + abs(a[1] - b[1])',
      '',
      'def assign(shelf):               # nearest FREE robot with charge',
      '    ok = [r for r, s in robots.items() if not s["busy"] and s["bat"] >= 20]',
      '    return min(ok, key=lambda r: dist(robots[r]["pos"], shelf))',
      '',
      'reserved = {}                    # cell -> robot holding it',
      'def request(robot, cell):        # ask before entering a cell',
      '    if reserved.get(cell, robot) != robot:',
      '        return "wait"             # taken: wait one tick',
      '    reserved[cell] = robot',
      '    return "go"',
      '',
      'def needs_charge(s):             # go to a charger below 20%',
      '    return s["bat"] < 20',
      '',
      'TRIP_S, STATION_S = 120, 30      # robot round trip, pick time',
      'working = 4 * (1 - 0.25)         # 25% of the time charging -> 3',
      'per_hour = min(working * 3600 / TRIP_S, 3600 / STATION_S)  # 90'
    ].join('\n'),
    html: svg(
      wire('ph4-rf-p4', gx(1) + 22, gy(3) + 22, gx(5) + 8, gy(3) + 22, 'ph4-path green dashed', true) +
      wire('ph4-rf-p1', gx(3) + 22, gy(1) + 22, gx(3) + 22, gy(5) + 8, 'ph4-path amber dashed', true)
    ) +
      I('ph4-rf-map', 16, 28, '<span class="region-l">倉庫フロア · 上面図</span>', { w: 368, h: 308, cls: 'region hidden' }) +
      I('ph4-rf-grid', GX, GY, '', { w: 8 * CS, h: 6 * CS, cls: 'ph4-grid hidden' }) +
      RF_SHELVES.map(function (p, k) {
        return I('ph4-rf-sh' + k, gx(p[0]) + 3, gy(p[1]) + 3, '', { w: CS - 6, h: CS - 6, cls: 'ph4-shelf gray hidden' });
      }).join('') +
      I('ph4-rf-stn', gx(RF_STN[0]) + 2, gy(RF_STN[1]) + 2, 'pick', { w: CS - 4, h: CS - 4, cls: 'ph4-cell green hidden' }) +
      RF_CHGS.map(function (p, k) {
        return I('ph4-rf-ch' + k, gx(p[0]) + 2, gy(p[1]) + 2, 'C' + (k + 1), { w: CS - 4, h: CS - 4, cls: 'ph4-cell purple hidden' });
      }).join('') +
      I('ph4-rf-x', gx(RF_CROSS[0]) + 1, gy(RF_CROSS[1]) + 1, '', { w: CS - 2, h: CS - 2, cls: 'ph4-xcell red hidden' }) +
      RF_R.map(function (r, i) {
        return I('ph4-rf-r' + i, gx(r.pos[0]) + 7, gy(r.pos[1]) + 7, r.n, { w: 30, h: 30, cls: 'ph4-bot ' + (r.busy ? 'amber' : 'blue') + ' hidden' });
      }).join('') +
      I('ph4-rf-tk', 26, 346, 'ティック <b>0</b>', { cls: 'label hidden' }) +
      I('ph4-rf-lg', 110, 346, '<i class="ph4-sw gray"></i>棚 <i class="ph4-sw green"></i>ピッキングステーション <i class="ph4-sw purple"></i>充電器',
        { cls: 'label ph4-legend hidden' }) +
      I('ph4-rf-as', 392, 28, '<div class="hd">注文 #57 → 棚 (' + RF_SHELF.join(', ') + ')</div>' + range(4).map(rfRow).join(''),
        { w: 388, cls: 'card blue hidden' }) +
      I('ph4-rf-rs', 392, 218, '<div class="hd">交通制御 · セル予約</div>' +
        '<div class="field"><i>R1 が (3, 3) を要求</i><b id="ph4-rf-q1">–</b></div>' +
        '<div class="field"><i>R4 が (3, 3) を要求</i><b id="ph4-rf-q4">–</b></div>', { w: 400, cls: 'card red hidden' }) +
      I('ph4-rf-cg', 392, 218, '<div class="hd">充電 · 充電器 2 台、ロボット 4 台</div>' +
        '<div class="field"><i>R3 · 15% &lt; 20%</i><b>今すぐ C1</b></div>' +
        '<div class="field"><i>R1 · 22%</i><b>この搬送後に C2</b></div>' +
        '<div class="field"><i>R2 · 80%、R4 · 70%</i><b>作業を継続</b></div>', { w: 400, cls: 'card purple hidden' }) +
      I('ph4-rf-th', 392, 218, '<div class="hd">1 時間あたりの注文数</div>' + range(3).map(rfThr).join('') +
        '<div class="ph4-cap">ピッキングステーションの上限：3600 ÷ ' + RF_STAT + ' s = <b>' + RF_CAP + ' / h</b></div>', { w: 400, cls: 'card green hidden' }) +
      moral('ph4-rf-moral', 398, '賢く割り当て、交差点を予約し、交代で充電し、ボトルネックを解消する'),
    steps: [
      { line: [0, 1, 2, 3], say: '<b>4 台のロボット</b>がいる倉庫フロアです。各ロボットは棚の下に潜り込み、棚をピッキングステーションへ運びます。R1 はすでに作業中です。', run: function (a) {
        a.show('ph4-rf-map ph4-rf-grid ph4-rf-stn ph4-rf-tk ph4-rf-lg');
        a.show(ids('ph4-rf-sh', RF_SHELVES.length)); a.show(ids('ph4-rf-ch', 2)); a.show(ids('ph4-rf-r', 4));
      }, wait: 2600 },
      { line: [5, 6], say: '新しい注文には棚 <b>(5, 3)</b> が必要です。各ロボットのグリッド距離（横方向のステップ数 + 縦方向のステップ数）を測ります。', run: function (a) {
        a.show('ph4-rf-as');
        tone(a, 'ph4-rf-sh6', 'amber'); a.add('ph4-rf-sh6', 'glow');
        RF_D.forEach(function (d, i) { a.set('ph4-rf-d' + i, d + ' ステップ'); });
      }, wait: 2800 },
      { line: [8, 9], say: '対象は、<b>空き</b>状態でバッテリーが <b>20%</b> 以上のロボットだけです。R1 は作業中です。R3 が最も近い（' + RF_D[2] + ' ステップ）ものの、バッテリーは 15% しかありません。', run: function (a) {
        [0, 2].forEach(function (i) { a.add('ph4-rf-a' + i, 'dim'); a.set('ph4-rf-v' + i, '✗'); });
        tone(a, 'ph4-rf-r2', 'red');
      }, wait: 3000 },
      { line: [10], say: '残りのうち最も近いのは <b>R4</b> です： ' + RF_D[3] + ' ステップ、R2 は ' + RF_D[1] + '。R4 が注文を受けます。', run: function (a) {
        a.set('ph4-rf-v1', ''); a.set('ph4-rf-v3', '✓');
        a.add('ph4-rf-a3', 'ph4-win'); tone(a, 'ph4-rf-r3', 'green'); a.add('ph4-rf-r3', 'glow');
        a.draw('ph4-rf-p4 ph4-rf-p1');
      }, wait: 2800 },
      { line: [12, 13], say: 'ティック 1：両方のロボットが動きます。次の一歩は<b>同じセル (3, 3)</b> です。両方が進入すれば衝突し、互いに相手を待てば<b>デッドロック</b>になります。', run: function (a) {
        a.rm('ph4-rf-r3', 'glow');
        rfTick(a, 1);
        a.show('ph4-rf-x ph4-rf-rs');
      }, wait: 3000 },
      { line: [14, 15, 16, 17], say: '共有の<b>予約テーブル</b>が 1 つで判断します。R1 が先に要求したので (3, 3) を得ます。R4 には 1 ティック<b>待機</b>するよう指示が出ます。', run: function (a) {
        a.set('ph4-rf-q1', 'go'); a.set('ph4-rf-q4', '待機');
        rfTick(a, 2);
      }, wait: 3000 },
      { line: [16, 17], say: 'ティック 3：R1 が去ってセルが空き、R4 がそれを予約して進みます。どちらも接触せずにゴールに到達します。', run: function (a) {
        a.set('ph4-rf-q4', 'go');
        rfTick(a, 3);
        a.later(700, function () { rfTick(a, 4); a.hide('ph4-rf-x'); });
        a.later(1400, function () { rfTick(a, 5); });
      }, wait: 3200 },
      { line: [19, 20], say: '<b>充電スケジュール</b>：R3 は 20% 未満なので、今すぐ充電器 C1 へ向かいます。次は R1 の番なので、同時に充電するのは 2 台までです。', run: function (a) {
        rfTick(a, 5); a.hide('ph4-rf-x ph4-rf-rs'); a.rm('ph4-rf-p4 ph4-rf-p1', 'drawn');
        a.show('ph4-rf-cg');
        tone(a, 'ph4-rf-r2', 'purple');
        rfBot(a, 2, RF_CHGS[0]);
      }, wait: 3000 },
      { line: [22, 23, 24], say: 'スループット：稼働ロボット 3 台 × 3600 ÷ 120 s = <b>' + Math.round(RF_RATE[0]) + ' 件/時</b>。ロボットを増やすと伸びますが、ピッキングステーションの上限 <b>' + RF_CAP + '件/時</b> までです。', run: function (a) {
        a.hide('ph4-rf-cg'); a.show('ph4-rf-th');
        RF_RATE.forEach(function (v, k) {
          a.css('ph4-rf-tb' + k, 'width', (100 * v / RF_CAP) + '%');
          a.set('ph4-rf-tv' + k, Math.round(v) + (v >= RF_CAP ? ' / h · 上限' : ' / h'));
        });
      }, wait: 3400 },
      { line: [24], say: 'フリートの速さは、<b>最も遅い共有リソース</b>で決まります。', run: function (a) {
        a.show('ph4-rf-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Safety & testing ======================= */
  var SF = { maxV: 1.5, maxF: 50, ai: { v: 2.4, f: 80 }, zone: [0, 0, 20, 10], next: [12, 4], bad: [21, 4], fallV: 0.5 };
  var SF_M = 100;                                            /* robot mass, kg */
  var sfE = function (v) { return 0.5 * SF_M * v * v; };
  var SF_EFAST = sfE(3.0), SF_ESLOW = sfE(SF.maxV);          /* 450 J vs 112.5 J */
  var sfIn = function (p) { var z = SF.zone; return z[0] <= p[0] && p[0] <= z[2] && z[1] <= p[1] && p[1] <= z[3]; };
  var SF_OUTV = Math.min(SF.ai.v, SF.maxV), SF_OUTF = Math.min(SF.ai.f, SF.maxF);
  var SF_LAD = [
    { name: 'シミュレーション', a: 10000, b: 37 },                 /* edge-case scenarios run, failures found */
    { name: 'クローズドコース', a: 2000, b: 8 },                 /* km driven, interventions */
    { name: '限定展開', a: 120000, b: 24 }            /* km driven, interventions (safety driver on) */
  ];
  var SF_PASS = 100 * (1 - SF_LAD[0].b / SF_LAD[0].a);
  var SF_KPI = [SF_LAD[1].a / SF_LAD[1].b, SF_LAD[2].a / SF_LAD[2].b];
  var SF_GOAL = 10000;
  if (SF_EFAST !== 450 || SF_ESLOW !== 112.5 || SF_EFAST / SF_ESLOW !== 4 || !sfIn(SF.next) || sfIn(SF.bad) ||
    SF_OUTV !== 1.5 || SF_OUTF !== 50 || SF_PASS.toFixed(2) !== '99.63' || SF_KPI[0] !== 250 || SF_KPI[1] !== 5000 ||
    SF_KPI[1] >= SF_GOAL) throw new Error('physical-ai-safety: data');

  var SFS = 15, SFX = 55, SFY = 240;                         /* 15 px per metre; zone origin bottom-left */
  var fx = function (m) { return Math.round(SFX + m * SFS); }, fy = function (m) { return Math.round(SFY - m * SFS); };
  var SF_LY = [
    { k: 'estop', name: '非常停止', d: 'ハードウェアボタンでモーター電源を遮断', t: 'red' },
    { k: 'limit', name: '速度・力の制限', d: '速度と力に上限を設ける', t: 'amber' },
    { k: 'fence', name: 'ジオフェンス', d: '区域内にとどまる', t: 'blue' },
    { k: 'fall', name: '安全なフォールバック', d: '不確かなら減速して停車', t: 'purple' }
  ];
  var sfLayer = function (i) {
    var l = SF_LY[i];
    return I('ph4-sf-l' + i, 410, 78 + i * 46, '<b class="ph4-num">' + (i + 1) + '</b><div class="ph4-cb"><b class="ph4-cn">' + l.name +
      '</b><span class="ph4-co">' + l.d + '</span></div><b class="ph4-vd" id="ph4-sf-v' + i + '"></b>', { w: 370, h: 40, cls: 'ph4-step gray hidden' });
  };
  var sfLit = function (a, i) {
    SF_LY.forEach(function (l, k) {
      tone(a, 'ph4-sf-l' + k, k <= i ? l.t : 'gray');
      if (k === i) a.add('ph4-sf-l' + k, 'glow'); else a.rm('ph4-sf-l' + k, 'glow');
    });
  };
  var sfBox = function (k, x) {
    var L = SF_LAD[k];
    var body = k === 0
      ? '<div class="ph4-lm"><b>' + fmt(L.a) + '</b> 件のエッジケースシナリオ</div><div class="ph4-lm">' + L.b + ' 件失敗 → 修正済み · 合格率 ' + SF_PASS.toFixed(2) + '%</div>'
      : '<div class="ph4-lm"><b>' + fmt(L.a) + ' km</b> · ' + L.b + ' 回介入</div><div class="ph4-lm">= <b>' + fmt(SF_KPI[k - 1]) + ' km</b> / 介入</div>';
    if (k === 2) body += '<div class="ph4-lm ph4-gate hidden" id="ph4-sf-gate">目標 ≥ ' + fmt(SF_GOAL) + ' km → <b>まだ不可</b></div>';
    return I('ph4-sf-t' + k, x, 296, '<div class="hd">' + (k + 1) + ' · ' + L.name + '</div>' + body, { w: 236, h: 96, cls: 'card ' + ['purple', 'amber', 'green'][k] + ' hidden' });
  };

  S.push({
    level: 'pro', id: 'physical-ai-safety', title: '安全性とテスト', pillar: '安全の欲求', file: 'safety.py',
    tag: 'ロボットのミスは実在の人を傷つけます。そのため、すべての指令は<b>安全レイヤー</b>を通り、すべてのリリースは<b>テストのはしご</b>を登ります。',
    code: [
      'MAX_SPEED, MAX_FORCE = 1.5, 50.0        # m/s near people, newtons',
      'ZONE = (0, 0, 20, 10)                    # geofence x0, y0, x1, y1 (m)',
      '',
      'def inside(p, z=ZONE):',
      '    return z[0] <= p[0] <= z[2] and z[1] <= p[1] <= z[3]',
      '',
      'def safety_filter(cmd, state):           # runs AFTER the AI, every cycle',
      '    if state["estop"]:                   # 1. emergency stop',
      '        return {"speed": 0.0, "mode": "stopped"}',
      '    cmd["speed"] = min(cmd["speed"], MAX_SPEED)   # 2. limits',
      '    cmd["force"] = min(cmd["force"], MAX_FORCE)',
      '    if not inside(state["next_pos"]):    # 3. geofence',
      '        return {"speed": 0.0, "mode": "hold"}',
      '    if not state["sensors_ok"]:          # 4. safe fallback',
      '        return {"speed": 0.5, "mode": "pull_over"}',
      '    return cmd',
      '',
      'cmd = {"speed": 2.4, "force": 80.0}      # what the AI asked for',
      'state = {"estop": False, "next_pos": (12, 4), "sensors_ok": True}',
      'print(safety_filter(cmd, state))         # speed 1.5, force 50.0',
      '',
      '# test ladder: simulation -> closed track -> limited rollout',
      'km, interventions = 120_000, 24          # rollout log, safety driver on',
      'per = km / interventions                 # 5,000 km per intervention',
      'expand = per >= 10_000                   # False: not ready to grow yet'
    ].join('\n'),
    html: svg(
      wire('ph4-sf-cmd', fx(8) + 16, fy(4), fx(SF.next[0]) - 10, fy(SF.next[1]), 'ph4-path blue', true) +
      wire('ph4-sf-bad', fx(SF.next[0]) + 10, fy(4), fx(SF.bad[0]) - 12, fy(SF.bad[1]), 'ph4-path red dashed', true) +
      wire('ph4-sf-a01', 256, 344, 282, 344, 'ph4-path gray', true) +
      wire('ph4-sf-a12', 518, 344, 544, 344, 'ph4-path gray', true)
    ) +
      I('ph4-sf-map', 20, 30, '<span class="region-l">工場フロア · 上面図</span>', { w: 370, h: 250, cls: 'region hidden' }) +
      I('ph4-sf-zone', fx(0), fy(10), '<span class="ph4-zl">ジオフェンス 20 × 10 m</span>', { w: 20 * SFS, h: 10 * SFS, cls: 'ph4-zone hidden' }) +
      I('ph4-sf-safe', fx(2) - 21, fy(1) - 21, '', { w: 42, h: 42, cls: 'ph4-safe purple hidden' }) +
      I('ph4-sf-sl', fx(2) + 26, fy(1) - 8, '安全地点', { cls: 'ph4-tiny ph4-left purple hidden' }) +
      I('ph4-sf-tgt', fx(SF.next[0]) - 10, fy(SF.next[1]) - 10, '', { w: 20, h: 20, cls: 'ph4-ghost blue hidden' }) +
      I('ph4-sf-btg', fx(SF.bad[0]) - 12, fy(SF.bad[1]) - 12, '✗', { w: 24, h: 24, cls: 'ph4-ghost ph4-x red hidden' }) +
      I('ph4-sf-ppl', fx(14) - 12, fy(7) - 12, '', { w: 24, h: 24, cls: 'ph4-ped amber hidden' }) +
      I('ph4-sf-pl', fx(14) + 16, fy(7) - 8, '人', { cls: 'ph4-tiny ph4-left amber hidden' }) +
      I('ph4-sf-bot', fx(8) - 16, fy(4) - 16, 'R', { w: 32, h: 32, cls: 'ph4-bot blue slow hidden' }) +
      I('ph4-sf-ai', 410, 40, 'AI の要求：<b>速度 2.4 m/s · 力 80 N</b>', { cls: 'chip blue hidden' }) +
      range(4).map(sfLayer).join('') +
      I('ph4-sf-out', 410, 264, '<span id="ph4-sf-ot">–</span>', { w: 370, cls: 'ph4-note ph4-center green hidden' }) +
      I('ph4-sf-en', 20, 296, '<div class="hd">なぜ重要か · エネルギー = ½ m v²</div>' +
        '<div class="field"><i>' + SF_M + ' kg のロボット、3.0 m/s</i><b>' + SF_EFAST + ' J</b></div>' +
        '<div class="field"><i>同じロボット、' + SF.maxV + ' m/s</i><b>' + SF_ESLOW + ' J · ' + (SF_EFAST / SF_ESLOW) + ' 分の 1</b></div>',
        { w: 370, cls: 'card red hidden' }) +
      sfBox(0, 20) + sfBox(1, 282) + sfBox(2, 544) +
      moral('ph4-sf-moral', 398, 'レイヤーが AI の見落としを捕らえ、テストが規模拡大の資格を与える'),
    steps: [
      { line: [0], say: 'アプリのバグは間違ったページを表示します。<b>100 kg のロボット</b>のバグは人にぶつかります。エネルギーは速度² に比例するため、速度を半分にするとエネルギーは<b>4 分の 1</b>になります。', run: function (a) {
        a.show('ph4-sf-map ph4-sf-bot ph4-sf-ppl ph4-sf-pl ph4-sf-en');
      }, wait: 3000 },
      { line: [17, 18], say: 'AI プランナーが <b>2.4 m/s</b> と <b>80 N</b> の力を要求します。この指令はモーターに直接は送られません。', run: function (a) {
        a.show('ph4-sf-ai ph4-sf-tgt'); a.draw('ph4-sf-cmd');
        a.show(ids('ph4-sf-l', 4));
        sfLit(a, -1);
      }, wait: 2800 },
      { line: [6, 7, 8], say: '第 1 層 <b>非常停止</b>：ソフトウェアがハングしても電源を遮断する物理ボタンです。押されていないので通過します。', run: function (a) {
        sfLit(a, 0); a.set('ph4-sf-v0', '合格');
      }, wait: 2800 },
      { line: [9, 10], say: '第 2 層 <b>制限</b>：人の近くでは、AI の要求にかかわらず速度は ' + SF.maxV + ' m/s、力は ' + SF.maxF + ' N に制限されます。', run: function (a) {
        sfLit(a, 1); a.set('ph4-sf-v1', '2.4 → ' + SF_OUTV + ' · 80 → ' + SF_OUTF);
        a.show('ph4-sf-out'); a.set('ph4-sf-ot', 'モーターへ：<b>速度 ' + SF_OUTV + ' m/s · 力 ' + SF_OUTF + ' N</b>');
      }, wait: 3000 },
      { line: [1, 3, 4, 11, 12], say: '第 3 層 <b>ジオフェンス</b>：(12, 4) は 20 × 10 m の区域内なので問題ありません。(21, 4) へ向かう指令なら<b>保留</b>されます。', run: function (a) {
        sfLit(a, 2);
        a.show('ph4-sf-zone');
        a.later(400, function () { a.draw('ph4-sf-bad'); a.show('ph4-sf-btg'); a.set('ph4-sf-v2', '(12, 4) 区域内'); });
      }, wait: 3000 },
      { line: [13, 14], say: '第 4 層 <b>安全なフォールバック</b>：センサーが故障したら推測はしません。 ' + SF.fallV + ' m/s まで減速し、安全な場所に停車します。', run: function (a) {
        sfLit(a, 3); a.set('ph4-sf-v3', '準備完了');
        a.rm('ph4-sf-bad ph4-sf-cmd', 'drawn'); a.hide('ph4-sf-btg ph4-sf-tgt');
        a.show('ph4-sf-safe ph4-sf-sl');
        a.later(300, function () { a.move('ph4-sf-bot', fx(2) - 16, fy(1) - 16); tone(a, 'ph4-sf-bot', 'purple'); });
        a.set('ph4-sf-ot', 'センサー喪失 → <b>速度 ' + SF.fallV + ' m/s · 停車</b>');
      }, wait: 3200 },
      { line: [21], say: 'テストははしごを登るように進みます。まず<b>シミュレーション</b>： ' + fmt(SF_LAD[0].a) + ' 件のまれなエッジケース（子どもの飛び出し、まぶしい光、逆走する自転車）を実行。 ' +
        SF_LAD[0].b + ' 件が失敗し、修正されました。', run: function (a) {
        a.rm(ids('ph4-sf-l', 4), 'glow');
        a.hide('ph4-sf-en'); a.show('ph4-sf-t0');
      }, wait: 3200 },
      { line: [22, 23, 24], say: '次に<b>クローズドコース</b>（介入 1 回あたり' + fmt(SF_KPI[0]) + ' km）、そしてセーフティドライバー同乗の<b>限定展開</b>：<b>' + fmt(SF_KPI[1]) +
        ' km</b>。目標は ' + fmt(SF_GOAL) + 'なので、まだ拡大しません。', run: function (a) {
        a.draw('ph4-sf-a01'); a.show('ph4-sf-t1');
        a.later(600, function () { a.draw('ph4-sf-a12'); a.show('ph4-sf-t2'); });
        a.later(1200, function () { a.show('ph4-sf-gate'); });
      }, wait: 3400 },
      { line: [6, 24], say: 'AI だけを信用してはいけません。<b>レイヤー</b>が今日の人々を守り、<b>指標</b>が拡大の時期を決めます。', run: function (a) {
        a.show('ph4-sf-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'self-driving-stack': {
      facts: [
        ['サイクルレート', '計画と制御は多くの場合 10〜100 Hz で動作し、ループ全体が次のセンサーフレームまでに終わらなければなりません'],
        ['知覚', 'カメラ、ライダー、レーダーから、通常はニューラルネットワークを使って物体（車、人、標識、車線）を検出・追跡します'],
        ['予測', '各物体に、数秒先までの複数の将来経路を確率付きで与えます'],
        ['プランニング', '候補軌道を安全性、快適性、ルール、進捗で評価し、最良のものを選びます'],
        ['停止距離', '<code>d = v² / (2a)</code>：10 m/s、2.78 m/s² では 18 m 必要です']
      ],
      pitfalls: [
        '平均レイテンシだけを測ること。1,000 回に 1 回遅れるサイクルでも 1 時間に何度も起きるため、最悪ケース（p99.9）を監視します。',
        '1 人につき 1 つの将来経路だけを予測すること。実際の人はためらったり引き返したりするので、複数のありうる経路に対して計画します。',
        '段階に古いデータを使わせること。認識が遅れた場合、古い状況で計画するより慎重なフォールバックのほうがましです。'
      ],
      uses: [
        'ロボタクシーと運転支援システム（車線維持、衝突被害軽減ブレーキ）。',
        '歩道を走る配送ロボットと高速道路を走る自動運転トラック。',
        'ドローン。同じ「センシング・予測・計画・行動」のループを 3 次元で実行します。'
      ],
      interview: [
        { q: '自動運転を認識・予測・計画・制御に分けるのはなぜですか？', a: '各段階は入出力が明確なので、チームがそれぞれを独立してテスト・計測・改善でき、障害を 1 つの段階まで追跡できます。エンドツーエンドモデルも増えていますが、ほとんどのスタックはまだこれらのインターフェースを保っています。' },
        { q: 'サイクルが時間予算を超えるとどうなりますか？', a: '車は古いデータに基づいて動くことになります。システムはウォッチドッグで超過を検知し、最後の安全な指令か穏やかな安全停止にフォールバックし、超過はエンジニア向けにログに記録されます。' },
        { q: '予測は計画をどう変えますか？', a: 'プランナーは各候補経路を、物体の現在位置ではなく将来の位置と照らし合わせます。4 m 離れて車線に向かって歩く人は、車が到着する頃には車線内にいる可能性があるため、計画は減速または停止になります。' }
      ]
    },
    'robot-fleets': {
      facts: [
        ['タスク割り当て', '貪欲な「最も近い空きロボット」は単純です。ハンガリアン法は多数のタスクに対する最適な割り当てを一度に求めます'],
        ['マンハッタン距離', '<code>|x1 − x2| + |y1 − y2|</code>：斜め移動のないグリッド上のステップ数'],
        ['予約', '中央の交通管理システムが、1 つのセル（またはタイムスロット）を一度に 1 台のロボットだけに保持させ、衝突を防ぎます'],
        ['デッドロック', 'ロボットがそれぞれ他のロボットが保持するセルを待ち続ける状態。固定の優先順位や一方通行のレーンで防ぎます'],
        ['スループット', '最も遅い共有リソース（ロボット、ピッキングステーション、充電器、通路）で決まります']
      ],
      pitfalls: [
        'ボトルネックを確認せずにロボットを追加すること。ステーションの上限を超えると、ロボットを増やしても渋滞が増えるだけです。',
        'すべてのロボットが同時にしきい値に達して充電に向かい、フリートの半分が充電器で止まってしまうこと。',
        '棚が道をふさいでいるのに直線距離で最も近いロボットを選ぶこと。実際の地図上の経路長を使います。'
      ],
      uses: [
        'ロボットが棚をピッカーのもとへ運ぶ Goods-to-Person 型倉庫。',
        '病院の配送ロボット、空港の手荷物カート、工場の牽引ロボット。',
        'バッテリーと着陸パッドのスケジュールも管理するドローン配送ネットワーク。'
      ],
      interview: [
        { q: 'ロボットフリートでデッドロックをどう回避しますか？', a: 'セルやタイムウィンドウの中央予約テーブルを使い、2 台が同じセルを要求したときは固定の優先順位を与え、一方通行の通路を使い、待ちの循環を検出して 1 台が後退・再計画できるようにします。' },
        { q: '4 台のロボットのフリートで 1 時間に 90 件の注文を処理しています。8 台にすれば 180 件になりますか？', a: 'ほかに制約がない場合だけです。ここではピッキングステーション 1 か所が 1 時間に 120 件を処理するため、スループットは 120 で頭打ちになり、追加したロボットは混雑を増やすだけです。まずボトルネックを解消します（例えば 2 か所目のステーション）。' },
        { q: '「最も近い空きロボット」が常に最適とは限らないのはなぜですか？', a: 'これは貪欲法です。現在の注文には良くても、遠くの注文に近いロボットが残らない場合があります。一括割り当て（例えばハンガリアン法）は、未処理の全注文の合計距離を最小化します。' }
      ]
    },
    'physical-ai-safety': {
      facts: [
        ['多層防御', '独立した複数の層を設け、1 つの故障が危害につながらないようにします'],
        ['非常停止', '電源を遮断するハードウェア経路。メインコンピューターがクラッシュしても機能しなければなりません'],
        ['ミニマルリスクマヌーバー', '安全なフォールバック状態：システムが不確かなときに減速し、安全な場所に停止します'],
        ['テストのはしご', 'シミュレーション（数百万のシナリオ）→ クローズドコース → 限定的な実環境展開 → より広い展開'],
        ['ディスエンゲージメント率', '人間の介入の間隔（km または時間）。拡大の時期を決める重要な指標']
      ],
      pitfalls: [
        'よくある状況だけをテストすること。重大な障害の多くはまれなエッジケース（まぶしい光、霧、変わった道路利用者）が原因なので、シミュレーションで意図的に生成します。',
        '安全チェックを、それが守るべき AI モデルの内部に置くこと。安全チェックはシンプルで独立させ、検証しやすくします。',
        '状況を考えずに km を数えること。走りやすい高速道路の 100,000 km は、混雑した都市中心部についてはほとんど何も語りません。'
      ],
      uses: [
        '力の制限を備え、人の隣で作業する協働ロボット（コボット）。',
        'ジオフェンスで区切られたサービスエリアと遠隔支援を備えた自動運転車。',
        '速度ゾーンと非常停止ボタンを備えた倉庫ロボットや病院ロボット。'
      ],
      interview: [
        { q: '安全フィルターを AI プランナーから分離しておくのはなぜですか？', a: 'プランナーは複雑で、正しさを証明するのが困難です。その後段に置く小さなルールベースのフィルターなら完全にレビュー・テストでき、プランナーが予期しない選択をしても機能し続けます。' },
        { q: '安全なフォールバック状態とは何ですか？', a: '減速して路肩に寄せる、停止するなど、ロボットが常に到達できるあらかじめ計画された振る舞いです。センサーが故障したときや、何をすべきか不確かなときに使います。' },
        { q: 'ロボットをより広く展開する準備ができたかどうかを、どう判断しますか？', a: '介入間の走行距離や 100 万 km あたりのインシデント率など、目標指標を事前に設定し、セーフティドライバー同乗の限定展開で計測し、同種の条件で目標を達成したときだけ拡大します。' }
      ]
    }
  });
})();
