/* Agriculture & AgriTech track: Intermediate lessons (level 'mid'): the season as a process with farm records,
 * a sample farm data architecture (sensors to decisions), and the KPIs used to compare farms.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies, prices and figures are fictional examples. CSS: core.css + intermediate.css (prefix agr-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + Math.round(Math.abs(n)).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="agr-li' + (c ? ' agr-' + c : '') + '">' + h + '</div>'; };
  var notes = function (name, rows) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': no note line ' + arguments[k]);
          out.push(hit);
        }
        return out;
      }
    };
  };
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'agr-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 400, '<span>' + text + '</span>', { w: 800, cls: 'moral agr-moral hidden' }); },
      paint: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        var off = all.filter(function (x) { return !keep[x]; }), sh = all.filter(function (x) { return keep[x]; });
        if (off.length) a.hide(off);
        if (sh.length) a.show(sh);
      },
      wires: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        wl.forEach(function (x) { if (keep[x]) a.draw(x); else a.rm(x, 'drawn'); });
      },
      tone: function (a, k, t) { a.rm(id(k), TONES); if (t) a.add(id(k), t); },
      mark: function (a, keys, on, c) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        ids(keys).forEach(function (x) { if (keep[x]) a.add(x, c); else a.rm(x, c); });
      }
    };
  };
  var tbl = function (head, rows) {
    return '<table class="agr-m-tbl"><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  };
  var S = [];

  /* ======================= 1. The season as a process, and its records ======================= */
  var N1 = notes('ag-farm-records', [
    ['h', '# The season as a process'],
    ['plan', '1. Plan: crop, variety and field; order the inputs'],
    ['prep', '2. Prepare: soil test, tillage, base fertiliser'],
    ['plant', '3. Plant: sow or transplant; note date and variety'],
    ['man', '4. Manage: water, weed, spray, top-dress'],
    ['harv', '5. Harvest: weigh and grade by field'],
    ['b1', ''],
    ['h2', '# Farm records (FMIS)'],
    ['row', 'One row per job: field · date · task · input · amount · hours'],
    ['cost', 'Rows add up to cost per field and cost per kg'],
    ['spray', 'Spray rows prove label use to buyers and GAP auditors'],
    ['b2', ''],
    ['h3', '# Takeaway'],
    ['tk', 'No record: no cost per field and no proof for buyers']
  ]);
  /* Midori Farm (same as Foundations): 3 rice fields in 10a units; variable costs and fixed costs from lesson 1 */
  var R_FLD = [['A', 30, 560, 1080000], ['B', 40, 540, 1520000], ['C', 30, 520, 1100000]];
  var R_FIX = 6800000, R_PRICE = 250, R_AREA = sum(R_FLD.map(function (f) { return f[1]; }));
  var R_KG = R_FLD.map(function (f) { return f[1] * f[2]; });
  var R_SHARE = R_FLD.map(function (f) { return R_FIX * f[1] / R_AREA; });
  var R_CPK = R_FLD.map(function (f, k) { return (f[3] + R_SHARE[k]) / R_KG[k]; });
  var R_ALL = (sum(R_FLD.map(function (f) { return f[3]; })) + R_FIX) / sum(R_KG);
  var R_SPRAY = [2, 2, 3], R_MAX = 2;
  if (R_AREA !== 100 || sum(R_KG) !== 54000 || sum(R_FLD.map(function (f) { return f[3]; })) !== 3700000 || R_SHARE[1] !== 2720000 ||
    Math.round(R_CPK[0]) !== 186 || Math.round(R_CPK[1]) !== 196 || Math.round(R_CPK[2]) !== 201 || Math.round(R_ALL) !== 194 ||
    R_SPRAY.filter(function (n) { return n > R_MAX; }).length !== 1) throw new Error('ag-farm-records: data drifted');
  var kr = kit('rec');
  var R_STEP = [['📋', 'Plan'], ['🧪', 'Prepare'], ['🌱', 'Plant'], ['💧', 'Manage'], ['🌾', 'Harvest']];
  var R_SX = [20, 178, 336, 494, 652], R_SW = 128;
  var rChips = R_STEP.map(function (s, k) {
    return kr.box('c' + k, R_SX[k], 22, '<span class="agr-ico">' + s[0] + '</span><b>' + s[1] + '</b>', { w: R_SW, h: 58, cls: 'agr-node green' });
  }).join('');
  var rWires = svg([0, 1, 2, 3].map(function (k) { return kr.wire('w' + k, 'M ' + (R_SX[k] + R_SW) + ' 51 L ' + (R_SX[k + 1] - 4) + ' 51', {}); }).join(''));
  var R_CHIPS = 'c0 c1 c2 c3 c4';
  var rField = function (k, harvest) {
    var f = R_FLD[k];
    return '<b>Field ' + f[0] + '</b><small>' + (f[1] / 10).toFixed(1) + ' ha</small>' + (harvest ? '<small>' + num(R_KG[k]) + ' kg</small>' : '');
  };
  var R_LOG = [
    ['A', 'Apr 18', 'Base fertiliser', '40 kg / 10a', '6 h'],
    ['B', 'May 14', 'Transplant', 'Seedlings', '30 h'],
    ['C', 'Jun 6', 'Herbicide', '1 L / 10a', '5 h'],
    ['A', 'Jul 2', 'Spray: Product K', '100 mL / 10a', '4 h'],
    ['C', 'Jul 30', 'Spray: Product K', '100 mL / 10a', '4 h'],
    ['B', 'Sep 20', 'Harvest', num(R_KG[1]) + ' kg', '42 h']
  ];
  var rLog = function (n) {
    return hd('Job log · one row per job') + tbl(['Field', 'Date', 'Task', 'Input / amount', 'Hours'], R_LOG.slice(0, n));
  };
  var rCost = hd('Cost per field (fixed costs shared by area)') +
    tbl(['Field', 'Direct costs', 'Share of fixed', 'Harvest', 'Cost / kg'], R_FLD.map(function (f, k) {
      return ['<b>' + f[0] + '</b>', yen(f[3]), yen(R_SHARE[k]), num(R_KG[k]) + ' kg', '<b>' + yen(R_CPK[k]) + '</b>'];
    })) + li('Farm average <b>' + yen(R_ALL) + ' / kg</b> against a price of ' + yen(R_PRICE) + ' / kg.');
  var rSpray = hd('Spray check · Product K (fictional)') +
    li('Label: at most <b>' + R_MAX + ' uses</b> per season.') +
    tbl(['Field', 'Uses logged', 'Status'], R_FLD.map(function (f, k) {
      return ['<b>' + f[0] + '</b>', String(R_SPRAY[k]), R_SPRAY[k] > R_MAX ? '⚠️ <b>Over the label</b>' : '✅ OK'];
    })) + li('Hold Field C\'s rice and check with the co-op <b>before</b> it ships.', 'bad');
  var R_FBASE = 'fa fb fc';
  S.push({
    level: 'mid', id: 'ag-farm-records', title: 'The Season as a Process: Farm Records', pillar: 'Process', file: 'farm-records.md',
    tag: 'A season runs <b>plan → prepare → plant → manage → harvest</b>, and a record of every job turns it into <b>cost per field</b> and <b>proof for buyers</b>.',
    code: N1.code,
    html: rWires + rChips +
      kr.box('fa', 20, 104, rField(0), { w: 110, h: 104, cls: 'agr-node green' }) +
      kr.box('fb', 136, 104, rField(1), { w: 110, h: 104, cls: 'agr-node green' }) +
      kr.box('fc', 20, 214, rField(2), { w: 226, h: 76, cls: 'agr-node green' }) +
      kr.box('log', 262, 104, rLog(3), { w: 518, cls: 'card blue agr-card' }) +
      kr.box('cost', 262, 104, rCost, { w: 518, cls: 'card green agr-card' }) +
      kr.box('spray', 262, 104, rSpray, { w: 518, cls: 'card amber agr-card' }) +
      kr.box('cheap', 20, 300, 'Cheapest per kg: <b>Field A</b>', { w: 226, cls: 'agr-tag green' }) +
      kr.moral('Record every job: it becomes your cost per field and your proof for buyers'),
    steps: [
      { line: N1.at('h', 'plan'), say: 'A farm season is a <b>process</b> with five stages. It starts long before planting, with the <b>plan</b>: crop, variety, field and inputs.', run: function (a) {
        kr.paint(a, R_CHIPS); kr.wires(a, 'w0 w1 w2 w3'); kr.mark(a, R_CHIPS, 'c0', 'agr-on');
      }, wait: 3600 },
      { line: N1.at('prep'), say: 'Midori Farm\'s 10 ha are really <b>three fields</b>. Each gets its own soil test and base fertiliser, because each field is different.', run: function (a) {
        kr.paint(a, R_CHIPS + ' ' + R_FBASE); kr.wires(a, 'w0 w1 w2 w3'); kr.mark(a, R_CHIPS, 'c1', 'agr-on');
        [0, 1, 2].forEach(function (k) { a.text(kr.id(['fa', 'fb', 'fc'][k]), rField(k, false)); });
      }, wait: 3800 },
      { line: N1.at('plant', 'man', 'row'), say: 'Every job goes into the <b>farm management information system (FMIS)</b> as one row: field, date, task, input, amount and hours.', run: function (a) {
        kr.paint(a, R_CHIPS + ' ' + R_FBASE + ' log'); kr.wires(a, 'w0 w1 w2 w3'); kr.mark(a, R_CHIPS, 'c2 c3', 'agr-on');
        [0, 1, 2].forEach(function (k) { a.text(kr.id(['fa', 'fb', 'fc'][k]), rField(k, false)); }); a.text(kr.id('log'), rLog(3));
      }, wait: 4000 },
      { line: N1.at('man', 'row'), say: 'Through the summer the log grows: weeding, spraying, water work. A phone app makes each row a <b>few taps in the field</b>.', run: function (a) {
        kr.paint(a, R_CHIPS + ' ' + R_FBASE + ' log'); kr.wires(a, 'w0 w1 w2 w3'); kr.mark(a, R_CHIPS, 'c3', 'agr-on');
        [0, 1, 2].forEach(function (k) { a.text(kr.id(['fa', 'fb', 'fc'][k]), rField(k, false)); }); a.text(kr.id('log'), rLog(6));
      }, wait: 3800 },
      { line: N1.at('harv'), say: 'At harvest each field is <b>weighed separately</b>: A gives ' + num(R_KG[0]) + ' kg, B ' + num(R_KG[1]) + ' kg and C ' + num(R_KG[2]) + ' kg.', run: function (a) {
        kr.paint(a, R_CHIPS + ' ' + R_FBASE + ' log'); kr.wires(a, 'w0 w1 w2 w3'); kr.mark(a, R_CHIPS, 'c4', 'agr-on');
        [0, 1, 2].forEach(function (k) { a.text(kr.id(['fa', 'fb', 'fc'][k]), rField(k, true)); }); a.text(kr.id('log'), rLog(6));
      }, wait: 3800 },
      { line: N1.at('h2', 'cost'), say: 'Add each field\'s direct costs and a share of the fixed costs by area, then divide by its harvest: <b>cost per kg</b> by field.', run: function (a) {
        kr.paint(a, R_CHIPS + ' ' + R_FBASE + ' cost'); kr.wires(a, 'w0 w1 w2 w3'); kr.mark(a, R_CHIPS, '', 'agr-on');
        [0, 1, 2].forEach(function (k) { a.text(kr.id(['fa', 'fb', 'fc'][k]), rField(k, true)); });
      }, wait: 4200 },
      { line: N1.at('cost'), say: 'Field A costs <b>' + yen(R_CPK[0]) + '</b> per kg, Field C <b>' + yen(R_CPK[2]) + '</b>. Without records, all three would look like the farm average of ' + yen(R_ALL) + '.', run: function (a) {
        kr.paint(a, R_CHIPS + ' ' + R_FBASE + ' cost cheap'); kr.wires(a, 'w0 w1 w2 w3'); kr.mark(a, R_CHIPS, '', 'agr-on');
        [0, 1, 2].forEach(function (k) { a.text(kr.id(['fa', 'fb', 'fc'][k]), rField(k, true)); }); kr.tone(a, 'fa', 'green'); kr.tone(a, 'fc', 'green'); a.flash(kr.id('fa'));
      }, wait: 4200 },
      { line: N1.at('spray'), say: 'Records are also <b>proof</b>. Product K may be used twice a season, and the log shows <b>three uses</b> on Field C: hold it before it ships.', run: function (a) {
        kr.paint(a, R_CHIPS + ' ' + R_FBASE + ' spray'); kr.wires(a, 'w0 w1 w2 w3'); kr.mark(a, R_CHIPS, 'c3', 'agr-on');
        [0, 1, 2].forEach(function (k) { a.text(kr.id(['fa', 'fb', 'fc'][k]), rField(k, true)); }); kr.tone(a, 'fa', 'green'); kr.tone(a, 'fc', 'red');
      }, wait: 4400 },
      { line: N1.at('h3', 'tk'), say: 'The record is the <b>raw material</b> of every farm system: costs, buyer audits, and the data AgriTech tools are built on.', run: function (a) {
        kr.paint(a, R_CHIPS + ' ' + R_FBASE + ' spray moral'); kr.wires(a, 'w0 w1 w2 w3'); kr.mark(a, R_CHIPS, '', 'agr-on');
        [0, 1, 2].forEach(function (k) { a.text(kr.id(['fa', 'fb', 'fc'][k]), rField(k, true)); }); kr.tone(a, 'fa', 'green'); kr.tone(a, 'fc', 'red');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Sample architecture: sensors to decisions ======================= */
  var N2 = notes('ag-data-arch', [
    ['h', '# Sample architecture: sensors to decisions'],
    ['src', 'Sources: soil sensors, weather station, tractor GNSS, drone images'],
    ['net', 'Field network: LPWA (e.g. LoRaWAN) or mobile; coverage is patchy'],
    ['edge', 'Edge gateway: buffers readings while the link is down'],
    ['ing', 'Ingest: an IoT hub queues readings into a time-series store'],
    ['fmis', 'FMIS: fields, crops, jobs, inputs; the system of record'],
    ['lake', 'Data lake: images and history for analysis and models'],
    ['app', 'Apps: dashboards, alerts, variable-rate maps'],
    ['back', 'Back to the field: a prescription file for the drone or tractor'],
    ['b1', ''],
    ['h2', '# Design rules'],
    ['r1', '- The field ID joins every source'],
    ['r2', '- Expect late and missing data'],
    ['r3', '- Agree who owns and may share the farm\'s data']
  ]);
  /* 24 soil sensors, one reading every 10 minutes; one sensor reporting every 5 minutes through a 3-hour outage */
  var D_SENS = 24, D_EVERY = 10, D_DAY = D_SENS * (24 * 60 / D_EVERY);
  var D_OUT_H = 3, D_OUT_EVERY = 5, D_BUF = D_OUT_H * 60 / D_OUT_EVERY;
  if (D_DAY !== 3456 || D_BUF !== 36) throw new Error('ag-data-arch: data drifted');
  var kd = kit('arc');
  var D_SRC = [['🌡️', 'Soil sensors', D_SENS + ' probes'], ['⛅', 'Weather station', 'rain, wind, temp'], ['🚜', 'Tractor', 'GNSS track, rates'], ['🛸', 'Drone', 'field images']];
  var D_SY = [30, 96, 162, 228];
  var dSrc = D_SRC.map(function (s, k) {
    return kd.box('s' + k, 20, D_SY[k], '<span class="agr-ico">' + s[0] + '</span><b>' + s[1] + '</b><small>' + s[2] + '</small>', { w: 150, h: 60, cls: 'agr-node blue' });
  }).join('');
  var D_SRCS = 's0 s1 s2 s3';
  var dNode = function (k, x, y, w, h, ico, t, sub, tone) {
    return kd.box(k, x, y, '<span class="agr-ico">' + ico + '</span><b>' + t + '</b><small>' + sub + '</small>', { w: w, h: h, cls: 'agr-node ' + tone });
  };
  var dWires = svg(
    [0, 1, 2, 3].map(function (k) { return kd.wire('ws' + k, 'M 170 ' + (D_SY[k] + 30) + ' L 196 ' + (D_SY[k] + 30) + ' L 196 152 L 202 152', {}); }).join('') +
    kd.wire('wg', 'M 320 152 L 362 120', {}) +
    kd.wire('wt', 'M 432 132 L 432 166', {}) +
    kd.wire('wf', 'M 502 100 L 532 100', {}) +
    kd.wire('wl', 'M 502 196 L 532 196', {}) +
    kd.wire('wa1', 'M 672 100 L 680 100', {}) + kd.wire('wa2', 'M 672 196 L 680 196', {}) +
    kd.wire('wb', 'M 735 252 L 735 304 L 95 304 L 95 290', { cls: 'agr-wire-g' }));
  S.push({
    level: 'mid', id: 'ag-data-arch', title: 'Farm Data Architecture: Sensors to Decisions', pillar: 'Systems', file: 'farm-data.md',
    tag: 'Field data flows <b>sensors → gateway → cloud → apps</b> and back to the machines; the <b>field ID</b> joins it all, and the design must expect <b>missing data</b>.',
    code: N2.code,
    html: dWires + dSrc +
      dNode('gw', 202, 112, 118, 80, '📡', 'Edge gateway', 'LPWA / mobile', 'purple') +
      kd.box('buf', 192, 200, 'Link down 3 h: <b>' + D_BUF + ' readings</b> wait in the buffer', { w: 140, cls: 'agr-tag purple' }) +
      kd.box('cloud', 348, 22, 'Cloud', { w: 436, h: 240, cls: 'agr-zone blue' }) +
      dNode('ing', 362, 58, 140, 72, '📥', 'IoT hub', 'queues readings', 'blue') +
      dNode('ts', 362, 168, 140, 60, '📈', 'Time-series store', 'readings by time', 'blue') +
      dNode('fmis', 532, 58, 140, 72, '🗂️', 'FMIS', 'system of record', 'green') +
      dNode('lake', 532, 168, 140, 60, '🗄️', 'Data lake', 'images, history', 'gray') +
      dNode('app', 680, 58, 96, 192, '📱', 'Apps', 'dashboards, alerts, VR maps', 'amber') +
      kd.box('rate', 362, 236, '<b>' + num(D_DAY) + '</b> soil readings a day', { w: 300, cls: 'agr-tag blue' }) +
      kd.box('rx', 300, 290, 'Prescription file → drone', { w: 220, cls: 'agr-tag green' }) +
      kd.box('r1', 20, 330, '🔑 One <b>field ID</b> joins every source', { w: 246, cls: 'agr-tag' }) +
      kd.box('r2', 277, 330, '⏳ Expect <b>late and missing</b> data', { w: 246, cls: 'agr-tag' }) +
      kd.box('r3', 534, 330, '🤝 Agree on <b>data ownership</b> first', { w: 246, cls: 'agr-tag' }) +
      kd.moral('Sensors are cheap; joining, trusting and acting on the data is the real work'),
    steps: [
      { line: N2.at('h', 'src'), say: 'A connected farm has many <b>data sources</b>: soil sensors, a weather station, the tractor\'s GNSS track and drone images.', run: function (a) {
        kd.paint(a, D_SRCS); kd.wires(a, '');
      }, wait: 3600 },
      { line: N2.at('net'), say: 'Fields are far from Wi-Fi. Sensors send small readings over a <b>low-power wide-area network</b> (LPWA, e.g. LoRaWAN) or mobile data to a gateway.', run: function (a) {
        kd.paint(a, D_SRCS + ' gw'); kd.wires(a, 'ws0 ws1 ws2 ws3'); a.send(kd.id('s0'), kd.id('gw'), '23%');
      }, wait: 4000 },
      { line: N2.at('edge'), say: 'Coverage is patchy. When the link drops for 3 hours, the gateway <b>buffers</b> the readings: ' + D_BUF + ' from one sensor reporting every 5 minutes.', run: function (a) {
        kd.paint(a, D_SRCS + ' gw buf'); kd.wires(a, 'ws0 ws1 ws2 ws3'); a.flash(kd.id('buf'));
      }, wait: 4000 },
      { line: N2.at('ing'), say: 'In the cloud an <b>IoT hub</b> queues the readings and a <b>time-series store</b> keeps them: ' + num(D_DAY) + ' a day from ' + D_SENS + ' soil probes.', run: function (a) {
        kd.paint(a, D_SRCS + ' gw cloud ing ts rate'); kd.wires(a, 'ws0 ws1 ws2 ws3 wg wt'); a.send(kd.id('gw'), kd.id('ing'), 'data');
      }, wait: 4000 },
      { line: N2.at('fmis'), say: 'The <b>FMIS</b> is the system of record: fields, crops, jobs and inputs. Readings mean little until they are joined to a <b>field and a crop</b>.', run: function (a) {
        kd.paint(a, D_SRCS + ' gw cloud ing ts rate fmis'); kd.wires(a, 'ws0 ws1 ws2 ws3 wg wt wf');
      }, wait: 4000 },
      { line: N2.at('lake'), say: 'Large files such as drone images and years of history go to a <b>data lake</b>, where analysts and models can use them.', run: function (a) {
        kd.paint(a, D_SRCS + ' gw cloud ing ts rate fmis lake'); kd.wires(a, 'ws0 ws1 ws2 ws3 wg wt wf wl'); a.send(kd.id('s3'), kd.id('lake'), '🖼️');
      }, wait: 3800 },
      { line: N2.at('app'), say: '<b>Apps</b> turn it into action: a dashboard, a frost or dry-soil <b>alert</b> on the phone, a fertiliser map.', run: function (a) {
        kd.paint(a, D_SRCS + ' gw cloud ing ts rate fmis lake app'); kd.wires(a, 'ws0 ws1 ws2 ws3 wg wt wf wl wa1 wa2'); a.flash(kd.id('app'));
      }, wait: 3800 },
      { line: N2.at('back'), say: 'The loop closes when a <b>prescription file</b> goes back to a machine, so the drone or tractor changes its rate field by field.', run: function (a) {
        kd.paint(a, D_SRCS + ' gw cloud ing ts fmis lake app rx'); kd.wires(a, 'ws0 ws1 ws2 ws3 wg wt wf wl wa1 wa2 wb');
      }, wait: 4000 },
      { line: N2.at('h2', 'r1', 'r2', 'r3'), say: 'Three rules: one <b>field ID</b> joins every source, the design expects <b>late and missing</b> data, and the farm\'s <b>data ownership</b> is agreed first.', run: function (a) {
        kd.paint(a, D_SRCS + ' gw cloud ing ts fmis lake app rx r1 r2 r3 moral'); kd.wires(a, 'ws0 ws1 ws2 ws3 wg wt wf wl wa1 wa2 wb');
      }, wait: 4600 }
    ]
  });

  /* ======================= 3. Farm KPIs ======================= */
  var N3 = notes('ag-farm-kpis', [
    ['h', '# Four rice farms in one co-op (benchmark)'],
    ['yield', 'Yield = kg harvested ÷ area (10a)'],
    ['cpk', 'Cost per kg = total costs ÷ kg harvested'],
    ['lab', 'Labour = work hours ÷ area (10a)'],
    ['mar', 'Margin per 10a = (revenue − costs) ÷ area'],
    ['b1', ''],
    ['h2', '# Reading the table'],
    ['trap', 'The highest yield is not the most profitable farm'],
    ['scale', 'Scale spreads machinery and labour over more land'],
    ['gap', 'Gap to the best = (your cost − best cost) × your kg'],
    ['b2', ''],
    ['h3', '# Takeaway'],
    ['tk', 'Judge a farm by cost per kg and margin, not yield alone']
  ]);
  /* [name, area in 10a, kg, total costs ¥, work hours]; same price for all */
  var K_FARM = [['Midori', 100, 54000, 10500000, 1800], ['Kawase', 40, 23200, 5200000, 1040], ['Sato Agri', 300, 156000, 27000000, 3600], ['Hoshino', 60, 30600, 7000000, 1500]];
  var K_PRICE = 250;
  var K_Y = K_FARM.map(function (f) { return f[2] / f[1]; });
  var K_C = K_FARM.map(function (f) { return f[3] / f[2]; });
  var K_L = K_FARM.map(function (f) { return f[4] / f[1]; });
  var K_M = K_FARM.map(function (f) { return (f[2] * K_PRICE - f[3]) / f[1]; });
  var K_GAP = (K_C[0] - K_C[2]) * K_FARM[0][2];
  if (K_Y.join() !== '540,580,520,510' || K_L.join() !== '18,26,12,25' || Math.round(K_C[0] * 10) !== 1944 || Math.round(K_C[2] * 10) !== 1731 ||
    Math.round(K_C[3] * 10) !== 2288 || K_M[0] !== 30000 || K_M[1] !== 15000 || K_M[2] !== 40000 || Math.round(K_M[3]) !== 10833 ||
    Math.round(K_GAP) !== 1153846) throw new Error('ag-farm-kpis: data drifted');
  var kk = kit('kpi');
  var K_X0 = 150, K_MAXW = 260, K_Y0 = 62, K_DY = 62;
  var K_MET = [
    { k: 'area', t: 'Area', v: K_FARM.map(function (f) { return f[1] / 10; }), f: function (v) { return v + ' ha'; }, best: 2 },
    { k: 'yield', t: 'Yield (kg / 10a)', v: K_Y, f: function (v) { return num(v) + ' kg'; }, best: 1 },
    { k: 'cpk', t: 'Cost per kg', v: K_C, f: function (v) { return yen(v); }, best: 2 },
    { k: 'lab', t: 'Labour (hours / 10a)', v: K_L, f: function (v) { return v + ' h'; }, best: 2 },
    { k: 'mar', t: 'Margin per 10a', v: K_M, f: function (v) { return yen(v); }, best: 2 }
  ];
  var kRows = K_FARM.map(function (f, k) {
    return kk.box('n' + k, 20, K_Y0 + k * K_DY + 10, '<b>' + f[0] + '</b>', { w: 122, cls: 'agr-cap' }) +
      kk.box('b' + k, K_X0, K_Y0 + k * K_DY, '', { w: 100, h: 40, cls: 'agr-bar green' }) +
      kk.box('v' + k, K_X0 + 110, K_Y0 + k * K_DY + 10, '', { w: 110, cls: 'agr-cap' });
  }).join('');
  var K_ROWS = [0, 1, 2, 3].map(function (k) { return 'n' + k + ' b' + k + ' v' + k; }).join(' ');
  var kShow = function (a, m) {
    var M = K_MET[m], mx = Math.max.apply(null, M.v);
    a.text(kk.id('ttl'), M.t);
    M.v.forEach(function (v, k) {
      var w = Math.max(8, Math.round(K_MAXW * v / mx));
      a.css(kk.id('b' + k), 'width', w + 'px');
      a.move(kk.id('v' + k), K_X0 + w + 8, K_Y0 + k * K_DY + 10);
      a.text(kk.id('v' + k), M.f(v));
      kk.tone(a, 'b' + k, k === M.best ? 'green' : 'gray');
    });
  };
  var K_INFO = [
    hd('Benchmarking') + li('Four farms in one co-op share their numbers each year to see <b>where they stand</b>.') + li('Same crop, same region, same price: ' + yen(K_PRICE) + ' / kg.'),
    hd('Yield') + li('<b>kg ÷ area</b>. Shows how well the crop grew.') + li('Good: steady from year to year, near the region\'s best.'),
    hd('Cost per kg') + li('<b>Total costs ÷ kg</b>. Compare it with the price per kg.') + li('Good: well below the price; Sato Agri is at ' + yen(K_C[2]) + '.'),
    hd('Labour per 10a') + li('<b>Hours ÷ area</b>. Big machines and joined-up fields cut it.') + li('Good: falling each year as fields are combined.'),
    hd('Margin per 10a') + li('<b>(Revenue − costs) ÷ area</b>. What each 10a really earns.') + li('Kawase: best yield, but only <b>' + yen(K_M[1]) + '</b>.', 'bad')
  ];
  var K_BASE = 'ttl info ' + K_ROWS;
  S.push({
    level: 'mid', id: 'ag-farm-kpis', title: 'Farm KPIs: Yield, Cost per kg, Labour, Margin', pillar: 'KPIs', file: 'farm-kpis.md',
    tag: 'Compare farms with <b>yield, cost per kg, labour per 10a and margin per 10a</b>: the farm with the best yield is often not the one that earns most.',
    code: N3.code,
    html: kk.box('ttl', 20, 24, 'Area', { w: 480, cls: 'agr-cap' }) + kRows +
      kk.box('info', 540, 54, K_INFO[0], { w: 240, cls: 'card blue agr-card' }) +
      kk.box('trap', 20, 318, '🌾 Highest yield: <b>Kawase</b> · 💴 Highest margin: <b>Sato Agri</b>', { w: 500, cls: 'agr-tag amber' }) +
      kk.box('scale', 540, 250, li('Sato Agri farms <b>30 ha</b>: one combine and one team cover far more land.'), { w: 240, cls: 'agr-card' }) +
      kk.box('gap', 20, 318, 'At Sato Agri\'s cost per kg, Midori would save <b>' + yen(K_GAP) + '</b> a year', { w: 500, cls: 'agr-tag green' }) +
      kk.moral('Judge a farm by cost per kg and margin, not by yield alone'),
    steps: [
      { line: N3.at('h'), say: 'Four rice farms in one co-op compare their numbers. First, their <b>size</b>: Sato Agri, a farm company, works 30 ha.', run: function (a) {
        kk.paint(a, K_BASE); kShow(a, 0); a.text(kk.id('info'), K_INFO[0]);
      }, wait: 3800 },
      { line: N3.at('yield'), say: '<b>Yield</b> is kg per 10a. Kawase grows the most rice per field: <b>580 kg</b>. Sato Agri grows the least.', run: function (a) {
        kk.paint(a, K_BASE); kShow(a, 1); a.text(kk.id('info'), K_INFO[1]);
      }, wait: 3800 },
      { line: N3.at('cpk'), say: '<b>Cost per kg</b> is total costs ÷ kg. Now the order flips: Sato Agri produces at <b>' + yen(K_C[2]) + '</b>, Hoshino at ' + yen(K_C[3]) + '.', run: function (a) {
        kk.paint(a, K_BASE); kShow(a, 2); a.text(kk.id('info'), K_INFO[2]);
      }, wait: 4000 },
      { line: N3.at('lab'), say: '<b>Labour</b> is work hours per 10a. Sato Agri needs only <b>12 hours</b>; Kawase needs 26 on its small, scattered fields.', run: function (a) {
        kk.paint(a, K_BASE); kShow(a, 3); a.text(kk.id('info'), K_INFO[3]);
      }, wait: 4000 },
      { line: N3.at('mar'), say: '<b>Margin per 10a</b> is what each 10a earns after costs. Sato Agri makes ' + yen(K_M[2]) + '; Kawase, the yield champion, only <b>' + yen(K_M[1]) + '</b>.', run: function (a) {
        kk.paint(a, K_BASE); kShow(a, 4); a.text(kk.id('info'), K_INFO[4]);
      }, wait: 4200 },
      { line: N3.at('h2', 'trap'), say: 'That is the classic trap: the <b>highest yield</b> is not the <b>most profitable</b> farm. Yield is only one input to profit.', run: function (a) {
        kk.paint(a, K_BASE + ' trap'); kShow(a, 4); a.text(kk.id('info'), K_INFO[4]); a.flash(kk.id('trap'));
      }, wait: 4000 },
      { line: N3.at('scale'), say: 'Why does Sato Agri win? <b>Scale</b>: the same combine and team cover 30 ha, so machinery and labour per kg fall.', run: function (a) {
        kk.paint(a, 'ttl scale trap ' + K_ROWS); kShow(a, 3);
      }, wait: 4000 },
      { line: N3.at('gap'), say: 'A benchmark gives a target. If Midori reached Sato Agri\'s cost per kg, it would save <b>' + yen(K_GAP) + '</b> a year.', run: function (a) {
        kk.paint(a, K_BASE + ' gap'); kShow(a, 2); a.text(kk.id('info'), K_INFO[2]); a.flash(kk.id('b0'));
      }, wait: 4200 },
      { line: N3.at('h3', 'tk'), say: 'So a farm, a lender or an AgriTech product should track <b>cost per kg and margin</b>, and use yield as one of the inputs.', run: function (a) {
        kk.paint(a, K_BASE + ' gap moral'); kShow(a, 4); a.text(kk.id('info'), K_INFO[4]);
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ag-farm-records': {
      facts: [
        ['FMIS', 'Farm management information system: software for fields, crops, jobs, inputs, harvests and costs'],
        ['Job record (作業記録)', 'One entry per task: field, date, task, input, amount, hours and who did it'],
        ['Field register', 'The list of a farm\'s fields with ID, area, owner or lease, crop and soil data'],
        ['Cost allocation', 'Sharing costs that are not tied to one field (machinery, rent) by area or by hours'],
        ['GAP', 'Good Agricultural Practice: standards for food safety, environment and worker safety, checked by audits']
      ],
      pitfalls: [
        'Writing records at the end of the season from memory: dates and amounts drift and audits find gaps.',
        'Recording costs for the whole farm only, so a loss-making field hides behind good ones.',
        'Using field names that change ("the one by the river") instead of a fixed field ID.'
      ],
      uses: [
        'A cooperative asking members for spray records before it accepts their produce.',
        'A farm deciding which rented field to give back, based on its cost per kg.',
        'An FMIS vendor designing a phone screen that logs a job in a few taps, even with gloves on.'
      ],
      interview: [
        { q: 'How would you allocate machinery costs to fields?', a: 'Use a driver that matches how the cost is caused: machine hours per field if they are logged, otherwise area. State the rule, apply it the same way every year, and check that the allocated costs add up to the total.' },
        { q: 'Why do buyers care about a farm\'s spray records?', a: 'They must show that only registered products were used, at the label rate, number of uses and pre-harvest interval. The records are the proof in an audit or if a residue test fails.' }
      ]
    },
    'ag-data-arch': {
      facts: [
        ['LPWA', 'Low-power wide-area network: sends small messages far on little battery; LoRaWAN is one example'],
        ['GNSS', 'Global navigation satellite systems (GPS and others); with correction it guides tractors to a few cm'],
        ['Time-series store', 'A database built for many timestamped readings, queried by time ranges'],
        ['Prescription map', 'A map of rates per zone that a machine reads to change its application as it moves'],
        ['ISOBUS (ISO 11783)', 'A standard for tractors and implements of different makers to talk to each other']
      ],
      pitfalls: [
        'Assuming sensors are always online: rural coverage, flat batteries and animals all cause gaps.',
        'Storing readings without the field ID and the sensor\'s position, so they cannot be joined to crops.',
        'Starting a data project without an agreement on who owns the farm\'s data and who may share it.'
      ],
      uses: [
        'A dry-soil alert that tells a farmer which field to water first.',
        'A frost alert from a weather station that wakes a fruit grower at 3 a.m.',
        'Joining tractor GNSS tracks with job records to work out real hours per field.'
      ],
      interview: [
        { q: 'A soil sensor stops sending for six hours. What should the system do?', a: 'Buffer at the edge where possible, mark the gap as missing rather than zero, show the sensor as stale on the dashboard, and alert only if the gap matters. When data arrives late, store it by the time it was measured.' },
        { q: 'What is the system of record in a farm data platform, and why does it matter?', a: 'Usually the FMIS: it holds fields, crops and jobs. Sensor and image data only become useful when joined to a field and a crop, so the FMIS field ID is the key every other source must carry.' }
      ]
    },
    'ag-farm-kpis': {
      facts: [
        ['Yield', 'Output per area, e.g. kg per 10a; shows how well the crop grew, not whether it paid'],
        ['Cost per kg', 'Total costs ÷ kg harvested; compare it with the price per kg'],
        ['Labour per 10a', 'Work hours ÷ area; falls with larger machines and joined-up fields'],
        ['Margin per 10a', '(Revenue − costs) ÷ area; what each piece of land really earns'],
        ['Benchmarking', 'Comparing your numbers with similar farms to find gaps and targets']
      ],
      pitfalls: [
        'Ranking farms by yield alone, which rewards heavy input use even when it does not pay.',
        'Comparing farms with different crops, regions or prices as if they were the same.',
        'Leaving family labour out of the hours, which makes small farms look cheaper than they are.'
      ],
      uses: [
        'A cooperative\'s yearly member report that shows each farm its place in the group.',
        'A bank checking cost per kg before lending for more land or machinery.',
        'An AgriTech firm proving value: "our service cut labour from 18 to 14 hours per 10a".'
      ],
      interview: [
        { q: 'Farm A has a higher yield than Farm B but a lower margin. How can that be?', a: 'A may spend more per 10a on inputs, labour or machines than its extra yield earns, while B is larger and spreads its fixed costs over more land. Margin per 10a and cost per kg show this; yield does not.' },
        { q: 'Which KPI would you show a farmer first, and why?', a: 'Cost per kg next to the price per kg: it shows at once whether each kg earns money and how much room there is. Then break it down by field or cost line to find what to fix.' }
      ]
    }
  });
})();
