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
    { k: 'perc', name: 'Perception', ms: 42, t: 'blue' },
    { k: 'pred', name: 'Prediction', ms: 18, t: 'purple' },
    { k: 'plan', name: 'Planning', ms: 25, t: 'green' },
    { k: 'ctrl', name: 'Control', ms: 5, t: 'amber' }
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
      '<span class="ph4-co" id="ph4-sd-o' + i + '">waiting…</span></div><b class="ph4-ms">' + s.ms + ' ms</b>',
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
    'person at x ' + SD.pedX.toFixed(1) + ' m, ' + SD.pedY + ' m ahead, ' + Math.abs(SD.pedV) + ' m/s',
    'in ' + SD_TARR.toFixed(1) + ' s: x = ' + SD_XAT.toFixed(1) + ' m → inside our lane',
    'stop at the line, ' + SD_STOP + ' m ahead · ' + SD_ACC.toFixed(2) + ' m/s²',
    'brake ' + SD_BRAKE + '% · steer 0.0'
  ];

  S.push({
    level: 'pro', id: 'self-driving-stack', title: 'The Self-Driving Stack', pillar: 'Autonomy', file: 'drive_cycle.py',
    tag: 'Every ~100 ms a car runs <b>perception → prediction → planning → control</b>, and all four must finish inside the cycle budget.',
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
      I('ph4-sd-map', 20, 40, '<span class="region-l">top view · not to scale</span>', { w: 330, h: 345, cls: 'region hidden' }) +
      I('ph4-sd-rv', sdX(-5), 66, '', { w: 10 * SX, h: 316, cls: 'ph4-road hidden' }) +
      I('ph4-sd-rh', 22, 66, '', { w: 326, h: SD_PY - 10 - 66, cls: 'ph4-road hidden' }) +
      I('ph4-sd-cw', sdX(-5), SD_PY - 10, '', { w: 10 * SX, h: 20, cls: 'ph4-zebra hidden' }) +
      I('ph4-sd-lane', sdX(-SD.lane), 66, '<span class="ph4-lanel">our lane ±' + SD.lane + ' m</span>',
        { w: Math.round(2 * SD.lane * SX), h: 316, cls: 'ph4-lane hidden' }) +
      I('ph4-sd-stop', sdX(-SD.lane), sdY(SD_STOP) - 2, '', { w: Math.round(2 * SD.lane * SX), h: 5, cls: 'ph4-stopl hidden' }) +
      I('ph4-sd-stl', 26, sdY(SD_STOP) + 8, 'stop line · ' + SD_STOP + ' m', { cls: 'chip ph4-sm green hidden' }) +
      I('ph4-sd-g0', sdX(SD_GH[0]) - 9, SD_PY - 9, '', { w: 18, h: 18, cls: 'ph4-ghost purple hidden' }) +
      I('ph4-sd-g1', sdX(SD_GH[1]) - 9, SD_PY - 9, '', { w: 18, h: 18, cls: 'ph4-ghost purple hidden' }) +
      I('ph4-sd-gl0', sdX(SD_GH[0]) - 14, SD_PY - 32, '1 s', { w: 28, cls: 'ph4-tiny purple hidden' }) +
      I('ph4-sd-gl1', sdX(SD_GH[1]) - 14, SD_PY - 32, '2 s', { w: 28, cls: 'ph4-tiny purple hidden' }) +
      I('ph4-sd-ped', sdX(SD.pedX) - 9, SD_PY - 9, '', { w: 18, h: 18, cls: 'ph4-ped amber hidden' }) +
      I('ph4-sd-box', sdX(SD.pedX) - 15, SD_PY - 16, '<span class="ph4-boxl">person 0.97</span>', { w: 30, h: 32, cls: 'ph4-bbox amber hidden' }) +
      I('ph4-sd-car', CX - 20, FRONT, '<span>us</span>', { w: 40, h: 46, cls: 'ph4-car blue slow hidden' }) +
      I('ph4-sd-spd', sdX(1.2), 344, '<b>10 m/s</b> · 36 km/h', { cls: 'ph4-tiny ph4-left blue hidden' }) +
      I('ph4-sd-dst', 26, 230, SD.pedY + ' m · ' + SD_TARR.toFixed(1) + ' s away', { cls: 'chip ph4-sm blue hidden' }) +
      I('ph4-sd-hd', SD_BX, 12, 'one drive cycle · every <b>' + SD.budget + ' ms</b> (10 Hz)', { cls: 'label hidden' }) +
      range(SD_ST.length).map(sdCard).join('') +
      I('ph4-sd-bl', SD_BX, 300, 'cycle budget · <b>' + SD.budget + ' ms</b>', { cls: 'label hidden' }) +
      I('ph4-sd-bar', SD_BX, 322, SD_ST.map(function (s, i) {
        return '<i id="ph4-sd-s' + i + '" class="ph4-seg ' + s.t + '" style="left:' + (SD_LEFT[i] * SD_PX) + 'px"><span>' + s.ms + '</span></i>';
      }).join('') + '<i id="ph4-sd-s4" class="ph4-seg ph4-spare" style="left:' + (SD_USED * SD_PX) + 'px"><span>' + SD_SPARE + '</span></i>',
        { w: SD_BW, h: 28, cls: 'ph4-tbar hidden' }) +
      I('ph4-sd-sum', SD_BX, 358, SD_ST.map(function (s) { return s.ms; }).join(' + ') + ' = <b>' + SD_USED + ' ms</b> · ' +
        SD_SPARE + ' ms spare · the car moves ' + SD_MPC.toFixed(1) + ' m per cycle', { w: SD_BW, cls: 'ph4-note ph4-center green hidden' }) +
      I('ph4-sd-loop', SD_BX, 358, 'Braking takes ' + SD.v + ' ÷ ' + SD_ACC.toFixed(2) + ' = <b>' + SD_BT.toFixed(1) + ' s ≈ ' + SD_CYC +
        ' cycles</b>, each with fresh sensor data.', { w: SD_BW, cls: 'ph4-note ph4-center blue hidden' }) +
      moral('ph4-sd-moral', 398, 'Sense, predict, plan, act — 10 times a second, never late'),
    steps: [
      { line: [21], say: 'Our car drives at <b>10 m/s</b> (36 km/h) towards a crosswalk. A person is about to step into the road.', run: function (a) {
        a.show('ph4-sd-map ph4-sd-rv ph4-sd-rh ph4-sd-cw ph4-sd-car ph4-sd-spd ph4-sd-ped ph4-sd-hd ph4-sd-bl ph4-sd-bar');
        a.show(ids('ph4-sd-c', 4));
        sdOn(a, -1);
      }, wait: 2600 },
      { line: [2, 3, 22], say: '<b>Perception</b> (42 ms): cameras and lidar become a list of objects — a person at x ' + SD.pedX.toFixed(1) +
        ' m, <b>' + SD.pedY + ' m ahead</b>, walking ' + Math.abs(SD.pedV) + ' m/s towards our lane.', run: function (a) {
        a.add('ph4-sd-fan', 'ph4-on');
        a.later(400, function () { a.show('ph4-sd-box ph4-sd-dst'); a.set('ph4-sd-o0', SD_OUT[0]); sdOn(a, 0); });
      }, wait: 3000 },
      { line: [5, 6], say: '<b>Prediction</b> (18 ms): where will that person be? At 1.4 m/s they reach x ' + SD_GH[0].toFixed(1) + ' m after 1 s and <b>' +
        SD_GH[1].toFixed(1) + ' m</b> after 2 s.', run: function (a) {
        a.rm('ph4-sd-fan', 'ph4-on');
        a.draw('ph4-sd-pa');
        a.show('ph4-sd-g0 ph4-sd-g1 ph4-sd-gl0 ph4-sd-gl1');
        a.later(300, function () { sdOn(a, 1); });
      }, wait: 2800 },
      { line: [9, 10, 11], say: 'We reach the crosswalk in 20 ÷ 10 = <b>' + SD_TARR.toFixed(1) + ' s</b>. By then the person is ' + SD_XAT.toFixed(1) +
        ' m from our lane centre, inside the ±' + SD.lane + ' m lane. Conflict!', run: function (a) {
        a.show('ph4-sd-lane');
        tone(a, 'ph4-sd-g1', 'red'); a.add('ph4-sd-g1', 'glow');
        a.set('ph4-sd-o1', SD_OUT[1]);
      }, wait: 3000 },
      { line: [12], say: '<b>Planning</b> (25 ms) rejects “keep going” and picks “stop at the line”, <b>' + SD_STOP + ' m</b> ahead — 2 m before the crosswalk.', run: function (a) {
        a.draw('ph4-sd-no');
        a.later(400, function () { a.show('ph4-sd-stop ph4-sd-stl'); a.draw('ph4-sd-go'); a.set('ph4-sd-o2', SD_OUT[2]); sdOn(a, 2); });
      }, wait: 3000 },
      { line: [15, 18, 19], say: '<b>Control</b> (5 ms) turns the plan into pedals: a = v² ÷ 2d = 100 ÷ 36 = <b>' + SD_ACC.toFixed(2) +
        ' m/s²</b>, which is <b>' + SD_BRAKE + '%</b> of full braking. Steering stays at 0.', run: function (a) {
        a.set('ph4-sd-o3', SD_OUT[3]);
        sdOn(a, 3);
      }, wait: 3000 },
      { line: [23, 24], say: 'The four stages used <b>' + SD_USED + ' ms</b> of the 100 ms budget. ' + SD_SPARE + ' ms are spare for jitter. A late cycle means old data, so the car falls back to a safe stop.', run: function (a) {
        a.rm(ids('ph4-sd-c', 4), 'glow');
        a.css('ph4-sd-s4', 'width', SD_SPARE * SD_PX + 'px');
        a.show('ph4-sd-sum');
      }, wait: 3200 },
      { line: [22], say: 'The loop never stops. Braking takes <b>' + SD_BT.toFixed(1) + ' s ≈ ' + SD_CYC + ' cycles</b>, each re-running all four stages. The car stops at the line; the person crosses.', run: function (a) {
        a.hide('ph4-sd-sum ph4-sd-box ph4-sd-dst ph4-sd-g0 ph4-sd-g1 ph4-sd-gl0 ph4-sd-gl1 ph4-sd-pa');
        a.rm('ph4-sd-pa', 'drawn');
        a.show('ph4-sd-loop');
        a.move('ph4-sd-car', CX - 20, sdY(SD_STOP) + 4);
        a.set('ph4-sd-spd', '<b>0 m/s</b> · stopped');
        a.later(900, function () { a.move('ph4-sd-ped', sdX(-3.5) - 9, SD_PY - 9); });
      }, wait: 3400 },
      { line: [22, 24], say: 'A good stack is not just smart. It is <b>fast and on time</b>, every cycle.', run: function (a) {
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
    a.set('ph4-rf-tk', 'tick <b>' + t + '</b>');
  };
  var rfRow = function (i) {
    var r = RF_R[i];
    return '<div class="ph4-ar" id="ph4-rf-a' + i + '"><b class="ph4-an">' + r.n + '</b>' +
      '<span class="ph4-as">' + (r.busy ? 'busy' : 'free') + '</span>' +
      '<span class="ph4-ab">battery ' + r.bat + '%</span>' +
      '<span class="ph4-ad" id="ph4-rf-d' + i + '">–</span><b class="ph4-av" id="ph4-rf-v' + i + '"></b></div>';
  };
  var rfThr = function (k) {
    return '<div class="ph4-prow"><span class="ph4-bl">' + RF_FLEET[k] + ' robots</span><span class="ph4-bar"><i id="ph4-rf-tb' + k + '"></i></span>' +
      '<b class="ph4-bv" id="ph4-rf-tv' + k + '">–</b></div>';
  };

  S.push({
    level: 'pro', id: 'robot-fleets', title: 'Warehouse Robot Fleets', pillar: 'Fleets', file: 'fleet.py',
    tag: 'Many robots share one floor: give each order to the <b>nearest free robot</b>, reserve crossings, schedule charging, and find the <b>bottleneck</b>.',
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
      I('ph4-rf-map', 16, 28, '<span class="region-l">warehouse floor · top view</span>', { w: 368, h: 308, cls: 'region hidden' }) +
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
      I('ph4-rf-tk', 26, 346, 'tick <b>0</b>', { cls: 'label hidden' }) +
      I('ph4-rf-lg', 110, 346, '<i class="ph4-sw gray"></i>shelf <i class="ph4-sw green"></i>pick station <i class="ph4-sw purple"></i>charger',
        { cls: 'label ph4-legend hidden' }) +
      I('ph4-rf-as', 392, 28, '<div class="hd">order #57 → shelf (' + RF_SHELF.join(', ') + ')</div>' + range(4).map(rfRow).join(''),
        { w: 388, cls: 'card blue hidden' }) +
      I('ph4-rf-rs', 392, 218, '<div class="hd">traffic control · cell reservations</div>' +
        '<div class="field"><i>R1 asks for (3, 3)</i><b id="ph4-rf-q1">–</b></div>' +
        '<div class="field"><i>R4 asks for (3, 3)</i><b id="ph4-rf-q4">–</b></div>', { w: 400, cls: 'card red hidden' }) +
      I('ph4-rf-cg', 392, 218, '<div class="hd">charging · 2 chargers, 4 robots</div>' +
        '<div class="field"><i>R3 · 15% &lt; 20%</i><b>C1 now</b></div>' +
        '<div class="field"><i>R1 · 22%</i><b>C2 after this trip</b></div>' +
        '<div class="field"><i>R2 · 80%, R4 · 70%</i><b>keep working</b></div>', { w: 400, cls: 'card purple hidden' }) +
      I('ph4-rf-th', 392, 218, '<div class="hd">orders per hour</div>' + range(3).map(rfThr).join('') +
        '<div class="ph4-cap">pick station limit: 3600 ÷ ' + RF_STAT + ' s = <b>' + RF_CAP + ' / h</b></div>', { w: 400, cls: 'card green hidden' }) +
      moral('ph4-rf-moral', 398, 'Assign smartly, reserve crossings, charge in turns, fix the bottleneck'),
    steps: [
      { line: [0, 1, 2, 3], say: 'A warehouse floor with <b>4 robots</b>. Each one drives under a shelf and carries it to the pick station. R1 is busy already.', run: function (a) {
        a.show('ph4-rf-map ph4-rf-grid ph4-rf-stn ph4-rf-tk ph4-rf-lg');
        a.show(ids('ph4-rf-sh', RF_SHELVES.length)); a.show(ids('ph4-rf-ch', 2)); a.show(ids('ph4-rf-r', 4));
      }, wait: 2600 },
      { line: [5, 6], say: 'A new order needs shelf <b>(5, 3)</b>. Measure each robot’s grid distance: steps across + steps down.', run: function (a) {
        a.show('ph4-rf-as');
        tone(a, 'ph4-rf-sh6', 'amber'); a.add('ph4-rf-sh6', 'glow');
        RF_D.forEach(function (d, i) { a.set('ph4-rf-d' + i, d + ' steps'); });
      }, wait: 2800 },
      { line: [8, 9], say: 'Only <b>free</b> robots with at least <b>20%</b> battery count. R1 is busy. R3 is nearest (' + RF_D[2] + ' steps) but has only 15%.', run: function (a) {
        [0, 2].forEach(function (i) { a.add('ph4-rf-a' + i, 'dim'); a.set('ph4-rf-v' + i, '✗'); });
        tone(a, 'ph4-rf-r2', 'red');
      }, wait: 3000 },
      { line: [10], say: 'Of the rest, <b>R4</b> is nearest: ' + RF_D[3] + ' steps vs ' + RF_D[1] + ' for R2. R4 gets the order.', run: function (a) {
        a.set('ph4-rf-v1', ''); a.set('ph4-rf-v3', '✓');
        a.add('ph4-rf-a3', 'ph4-win'); tone(a, 'ph4-rf-r3', 'green'); a.add('ph4-rf-r3', 'glow');
        a.draw('ph4-rf-p4 ph4-rf-p1');
      }, wait: 2800 },
      { line: [12, 13], say: 'Tick 1: both robots move. Their next step is the <b>same cell (3, 3)</b>. If both enter, they crash; if each waits for the other, they <b>deadlock</b>.', run: function (a) {
        a.rm('ph4-rf-r3', 'glow');
        rfTick(a, 1);
        a.show('ph4-rf-x ph4-rf-rs');
      }, wait: 3000 },
      { line: [14, 15, 16, 17], say: 'One shared <b>reservation table</b> decides. R1 asked first, so it gets (3, 3). R4 is told to <b>wait</b> one tick.', run: function (a) {
        a.set('ph4-rf-q1', 'go'); a.set('ph4-rf-q4', 'wait');
        rfTick(a, 2);
      }, wait: 3000 },
      { line: [16, 17], say: 'Tick 3: R1 leaves and frees the cell; R4 reserves it and goes. Both reach their goals without touching.', run: function (a) {
        a.set('ph4-rf-q4', 'go');
        rfTick(a, 3);
        a.later(700, function () { rfTick(a, 4); a.hide('ph4-rf-x'); });
        a.later(1400, function () { rfTick(a, 5); });
      }, wait: 3200 },
      { line: [19, 20], say: '<b>Charging schedule</b>: R3 is below 20%, so it drives to charger C1 now. R1 goes next, so no more than 2 robots charge at once.', run: function (a) {
        rfTick(a, 5); a.hide('ph4-rf-x ph4-rf-rs'); a.rm('ph4-rf-p4 ph4-rf-p1', 'drawn');
        a.show('ph4-rf-cg');
        tone(a, 'ph4-rf-r2', 'purple');
        rfBot(a, 2, RF_CHGS[0]);
      }, wait: 3000 },
      { line: [22, 23, 24], say: 'Throughput: 3 robots working × 3600 ÷ 120 s = <b>' + Math.round(RF_RATE[0]) + ' orders/h</b>. More robots help — until the pick station’s <b>' + RF_CAP + '/h</b> limit.', run: function (a) {
        a.hide('ph4-rf-cg'); a.show('ph4-rf-th');
        RF_RATE.forEach(function (v, k) {
          a.css('ph4-rf-tb' + k, 'width', (100 * v / RF_CAP) + '%');
          a.set('ph4-rf-tv' + k, Math.round(v) + (v >= RF_CAP ? ' / h · capped' : ' / h'));
        });
      }, wait: 3400 },
      { line: [24], say: 'A fleet is only as fast as its <b>slowest shared resource</b>.', run: function (a) {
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
    { name: 'Simulation', a: 10000, b: 37 },                 /* edge-case scenarios run, failures found */
    { name: 'Closed track', a: 2000, b: 8 },                 /* km driven, interventions */
    { name: 'Limited rollout', a: 120000, b: 24 }            /* km driven, interventions (safety driver on) */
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
    { k: 'estop', name: 'Emergency stop', d: 'hardware button cuts motor power', t: 'red' },
    { k: 'limit', name: 'Speed & force limits', d: 'cap speed and force', t: 'amber' },
    { k: 'fence', name: 'Geofence', d: 'stay inside the zone', t: 'blue' },
    { k: 'fall', name: 'Safe fallback', d: 'unsure? slow down, pull over', t: 'purple' }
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
      ? '<div class="ph4-lm"><b>' + fmt(L.a) + '</b> edge-case scenarios</div><div class="ph4-lm">' + L.b + ' failed → fixed · pass ' + SF_PASS.toFixed(2) + '%</div>'
      : '<div class="ph4-lm"><b>' + fmt(L.a) + ' km</b> · ' + L.b + ' interventions</div><div class="ph4-lm">= <b>' + fmt(SF_KPI[k - 1]) + ' km</b> per intervention</div>';
    if (k === 2) body += '<div class="ph4-lm ph4-gate hidden" id="ph4-sf-gate">goal ≥ ' + fmt(SF_GOAL) + ' km → <b>not yet</b></div>';
    return I('ph4-sf-t' + k, x, 296, '<div class="hd">' + (k + 1) + ' · ' + L.name + '</div>' + body, { w: 236, h: 96, cls: 'card ' + ['purple', 'amber', 'green'][k] + ' hidden' });
  };

  S.push({
    level: 'pro', id: 'physical-ai-safety', title: 'Safety & Testing', pillar: 'Safety', file: 'safety.py',
    tag: 'A robot’s mistakes hit real people, so every command passes <b>safety layers</b>, and every release climbs a <b>test ladder</b>.',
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
      I('ph4-sf-map', 20, 30, '<span class="region-l">factory floor · top view</span>', { w: 370, h: 250, cls: 'region hidden' }) +
      I('ph4-sf-zone', fx(0), fy(10), '<span class="ph4-zl">geofence 20 × 10 m</span>', { w: 20 * SFS, h: 10 * SFS, cls: 'ph4-zone hidden' }) +
      I('ph4-sf-safe', fx(2) - 21, fy(1) - 21, '', { w: 42, h: 42, cls: 'ph4-safe purple hidden' }) +
      I('ph4-sf-sl', fx(2) + 26, fy(1) - 8, 'safe spot', { cls: 'ph4-tiny ph4-left purple hidden' }) +
      I('ph4-sf-tgt', fx(SF.next[0]) - 10, fy(SF.next[1]) - 10, '', { w: 20, h: 20, cls: 'ph4-ghost blue hidden' }) +
      I('ph4-sf-btg', fx(SF.bad[0]) - 12, fy(SF.bad[1]) - 12, '✗', { w: 24, h: 24, cls: 'ph4-ghost ph4-x red hidden' }) +
      I('ph4-sf-ppl', fx(14) - 12, fy(7) - 12, '', { w: 24, h: 24, cls: 'ph4-ped amber hidden' }) +
      I('ph4-sf-pl', fx(14) + 16, fy(7) - 8, 'person', { cls: 'ph4-tiny ph4-left amber hidden' }) +
      I('ph4-sf-bot', fx(8) - 16, fy(4) - 16, 'R', { w: 32, h: 32, cls: 'ph4-bot blue slow hidden' }) +
      I('ph4-sf-ai', 410, 40, 'AI wants: <b>speed 2.4 m/s · force 80 N</b>', { cls: 'chip blue hidden' }) +
      range(4).map(sfLayer).join('') +
      I('ph4-sf-out', 410, 264, '<span id="ph4-sf-ot">–</span>', { w: 370, cls: 'ph4-note ph4-center green hidden' }) +
      I('ph4-sf-en', 20, 296, '<div class="hd">why it matters · energy = ½ m v²</div>' +
        '<div class="field"><i>' + SF_M + ' kg robot at 3.0 m/s</i><b>' + SF_EFAST + ' J</b></div>' +
        '<div class="field"><i>same robot at ' + SF.maxV + ' m/s</i><b>' + SF_ESLOW + ' J · ' + (SF_EFAST / SF_ESLOW) + '× less</b></div>',
        { w: 370, cls: 'card red hidden' }) +
      sfBox(0, 20) + sfBox(1, 282) + sfBox(2, 544) +
      moral('ph4-sf-moral', 398, 'Layers catch what the AI misses; tests earn the right to scale'),
    steps: [
      { line: [0], say: 'A bug in an app shows a wrong page. A bug in a <b>100 kg robot</b> hits a person. Energy grows with speed²: half the speed is <b>4× less</b> energy.', run: function (a) {
        a.show('ph4-sf-map ph4-sf-bot ph4-sf-ppl ph4-sf-pl ph4-sf-en');
      }, wait: 3000 },
      { line: [17, 18], say: 'The AI planner asks for <b>2.4 m/s</b> and <b>80 N</b> of force. That command is not sent straight to the motors.', run: function (a) {
        a.show('ph4-sf-ai ph4-sf-tgt'); a.draw('ph4-sf-cmd');
        a.show(ids('ph4-sf-l', 4));
        sfLit(a, -1);
      }, wait: 2800 },
      { line: [6, 7, 8], say: 'Layer 1, <b>emergency stop</b>: a physical button that cuts power even if the software hangs. Not pressed, so pass.', run: function (a) {
        sfLit(a, 0); a.set('ph4-sf-v0', 'pass');
      }, wait: 2800 },
      { line: [9, 10], say: 'Layer 2, <b>limits</b>: near people the speed is capped at ' + SF.maxV + ' m/s and force at ' + SF.maxF + ' N, whatever the AI wants.', run: function (a) {
        sfLit(a, 1); a.set('ph4-sf-v1', '2.4 → ' + SF_OUTV + ' · 80 → ' + SF_OUTF);
        a.show('ph4-sf-out'); a.set('ph4-sf-ot', 'to motors: <b>speed ' + SF_OUTV + ' m/s · force ' + SF_OUTF + ' N</b>');
      }, wait: 3000 },
      { line: [1, 3, 4, 11, 12], say: 'Layer 3, <b>geofence</b>: (12, 4) is inside the 20 × 10 m zone, so it is fine. A command towards (21, 4) would be <b>held</b>.', run: function (a) {
        sfLit(a, 2);
        a.show('ph4-sf-zone');
        a.later(400, function () { a.draw('ph4-sf-bad'); a.show('ph4-sf-btg'); a.set('ph4-sf-v2', '(12, 4) inside'); });
      }, wait: 3000 },
      { line: [13, 14], say: 'Layer 4, <b>safe fallback</b>: if a sensor fails, do not guess. Slow to ' + SF.fallV + ' m/s and pull over to a safe spot.', run: function (a) {
        sfLit(a, 3); a.set('ph4-sf-v3', 'ready');
        a.rm('ph4-sf-bad ph4-sf-cmd', 'drawn'); a.hide('ph4-sf-btg ph4-sf-tgt');
        a.show('ph4-sf-safe ph4-sf-sl');
        a.later(300, function () { a.move('ph4-sf-bot', fx(2) - 16, fy(1) - 16); tone(a, 'ph4-sf-bot', 'purple'); });
        a.set('ph4-sf-ot', 'sensor lost → <b>speed ' + SF.fallV + ' m/s · pull over</b>');
      }, wait: 3200 },
      { line: [21], say: 'Testing climbs a ladder. First <b>simulation</b>: ' + fmt(SF_LAD[0].a) + ' rare edge cases (a child running out, glare, a wrong-way cyclist). ' +
        SF_LAD[0].b + ' failed and were fixed.', run: function (a) {
        a.rm(ids('ph4-sf-l', 4), 'glow');
        a.hide('ph4-sf-en'); a.show('ph4-sf-t0');
      }, wait: 3200 },
      { line: [22, 23, 24], say: 'Then a <b>closed track</b> (' + fmt(SF_KPI[0]) + ' km per intervention) and a <b>limited rollout</b> with safety drivers: <b>' + fmt(SF_KPI[1]) +
        ' km</b>. The goal is ' + fmt(SF_GOAL) + ', so do not expand yet.', run: function (a) {
        a.draw('ph4-sf-a01'); a.show('ph4-sf-t1');
        a.later(600, function () { a.draw('ph4-sf-a12'); a.show('ph4-sf-t2'); });
        a.later(1200, function () { a.show('ph4-sf-gate'); });
      }, wait: 3400 },
      { line: [6, 24], say: 'Never trust the AI alone: <b>layers</b> protect people today, and <b>metrics</b> decide when to grow.', run: function (a) {
        a.show('ph4-sf-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'self-driving-stack': {
      facts: [
        ['Cycle rate', 'Planning and control often run at 10–100 Hz; the whole loop must finish before the next sensor frame'],
        ['Perception', 'Detects and tracks objects (cars, people, signs, lanes) from cameras, lidar and radar, usually with neural networks'],
        ['Prediction', 'Gives each object several possible future paths with probabilities, a few seconds ahead'],
        ['Planning', 'Scores candidate trajectories for safety, comfort, rules and progress, then picks the best'],
        ['Stopping distance', '<code>d = v² / (2a)</code>: at 10 m/s and 2.78 m/s² the car needs 18 m']
      ],
      pitfalls: [
        'Measuring only average latency. A cycle that is late 1 time in 1,000 still happens many times per hour, so watch the worst case (p99.9).',
        'Predicting one future path per person. Real people hesitate or turn back, so plan against several likely paths.',
        'Letting a stage use stale data. If perception was late, planning on an old picture is worse than a cautious fallback.'
      ],
      uses: [
        'Robotaxis and driver-assistance systems (lane keeping, automatic emergency braking).',
        'Delivery robots on sidewalks and autonomous trucks on highways.',
        'Drones, which run the same sense-predict-plan-act loop in 3-D.'
      ],
      interview: [
        { q: 'Why split self-driving into perception, prediction, planning and control?', a: 'Each stage has a clear input and output, so teams can test, measure and improve it on its own, and a failure can be traced to one stage. End-to-end models are growing, but most stacks still keep these interfaces.' },
        { q: 'What happens if a cycle runs over its time budget?', a: 'The car would act on old data. Systems detect the overrun with a watchdog and fall back to the last safe command or a gentle safe stop, and the overrun is logged for engineers.' },
        { q: 'How does prediction change the plan?', a: 'The planner checks each candidate path against where objects will be, not where they are now. A person 4 m away walking towards the lane can be in the lane by the time the car arrives, so the plan slows down or stops.' }
      ]
    },
    'robot-fleets': {
      facts: [
        ['Task assignment', 'Greedy “nearest free robot” is simple; the Hungarian algorithm finds the best assignment for many tasks at once'],
        ['Manhattan distance', '<code>|x1 − x2| + |y1 − y2|</code>: steps on a grid without diagonals'],
        ['Reservations', 'A central traffic manager lets one robot hold a cell (or a time slot) at a time, preventing collisions'],
        ['Deadlock', 'Robots each wait for a cell another one holds; fixed priorities or one-way lanes prevent it'],
        ['Throughput', 'Set by the slowest shared resource: robots, pick stations, chargers or aisles']
      ],
      pitfalls: [
        'Adding robots without checking the bottleneck. Past the station limit, more robots only add traffic.',
        'Charging every robot when it hits the threshold at the same time, so half the fleet sits at the chargers.',
        'Choosing the nearest robot by straight-line distance when shelves block the way; use path length on the real map.'
      ],
      uses: [
        'Goods-to-person warehouses where robots bring shelves to pickers.',
        'Hospital delivery robots, airport baggage carts and factory tuggers.',
        'Drone delivery networks that also schedule batteries and landing pads.'
      ],
      interview: [
        { q: 'How would you avoid deadlocks in a robot fleet?', a: 'Use a central reservation table for cells or time windows, give a fixed priority order when two robots ask for the same cell, use one-way aisles, and detect waiting cycles so one robot can back off and replan.' },
        { q: 'A fleet of 4 robots makes 90 orders/hour. Will 8 robots make 180?', a: 'Only if nothing else limits it. Here one pick station handles 120 orders/hour, so throughput stops at 120 and the extra robots just add congestion. Fix the bottleneck first, for example a second station.' },
        { q: 'Why is “nearest free robot” not always optimal?', a: 'It is greedy: it is good for the current order but may leave a far-away order with no near robot. Batch assignment (for example the Hungarian algorithm) minimises the total distance for all open orders.' }
      ]
    },
    'physical-ai-safety': {
      facts: [
        ['Defence in depth', 'Several independent layers, so one failure does not lead to harm'],
        ['Emergency stop', 'Hardware path that removes power; it must work even if the main computer crashes'],
        ['Minimal-risk manoeuvre', 'The safe fallback state: slow down and stop in a safe place when the system is unsure'],
        ['Test ladder', 'Simulation (millions of scenarios) → closed track → limited real-world rollout → wider rollout'],
        ['Disengagement rate', 'km (or hours) between human interventions; a key metric for deciding when to expand']
      ],
      pitfalls: [
        'Testing only common situations. Rare edge cases (glare, fog, odd road users) cause most serious failures, so generate them on purpose in simulation.',
        'Putting the safety checks inside the same AI model they are meant to guard. Keep them simple, separate and easy to verify.',
        'Counting km without context: 100,000 easy highway km say little about a busy city centre.'
      ],
      uses: [
        'Collaborative robots (cobots) with force limits that work next to people.',
        'Autonomous vehicles with geofenced service areas and remote assistance.',
        'Warehouse and hospital robots with speed zones and emergency stop buttons.'
      ],
      interview: [
        { q: 'Why keep the safety filter separate from the AI planner?', a: 'The planner is complex and hard to prove correct. A small rule-based filter after it can be reviewed and tested completely, and it still holds when the planner makes an unexpected choice.' },
        { q: 'What is a safe fallback state?', a: 'A pre-planned behaviour the robot can always reach, such as slowing down and pulling over or stopping, that it uses when sensors fail or it is unsure what to do.' },
        { q: 'How do you decide when a robot is ready for a wider rollout?', a: 'Set target metrics in advance, such as km between interventions and incident rate per million km, measure them in a limited rollout with safety drivers, and expand only when the targets are met in the same kind of conditions.' }
      ]
    }
  });
})();
