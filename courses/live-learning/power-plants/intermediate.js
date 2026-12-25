/* Power Generation & Power Plants track: Intermediate lessons (level 'mid'): plant operations and the control
 * room, DCS / SCADA and the data stack (with a sample architecture), and plant KPIs.
 * Same lesson() builder as core.js (kept in each file so the level files stay independent): steps point at note
 * lines by key, and every step paints its full end state. Every number on stage comes from the fixed data below,
 * with checks that throw if they drift. All companies, plants and figures are fictional. Prefix: tpowerplant-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpowerplant-', TONES = 'gray blue green red amber purple';
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (t) { return '<div class="tpowerplant-li">' + t + '</div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };

  /* lesson(o): o.pre (id prefix), o.notes [[key, line]], o.items [[id, x, y, w, h, cls, html]],
   * o.wires [[id, d, cls]], o.css0 { id: { prop: value } } (start values of any CSS a step changes),
   * o.steps [{ k: key | [keys], say, on: 'visible ids', w: 'drawn wires', set: { id: html },
   * tone: { id: tone }, css: { id: { prop: value } }, send: [[from, to, label]], flash: 'ids', wait }] */
  function lesson(o) {
    var pre = P + o.pre + '-';
    var keys = o.notes.map(function (n) { return n[0]; });
    var at = function (k) { var i = keys.indexOf(k); if (i < 0) throw new Error('power-plants ' + o.id + ': no note line ' + k); return i; };
    var base = {}, tone0 = {}, all = [];
    var html = o.items.map(function (it) {
      if (base[it[0]] !== undefined) throw new Error('power-plants ' + o.id + ': duplicate item ' + it[0]);
      base[it[0]] = it[6]; all.push(pre + it[0]);
      var m = (' ' + it[5] + ' ').match(/ (gray|blue|green|red|amber|purple) /);
      tone0[it[0]] = m ? m[1] : '';
      return I(pre + it[0], it[1], it[2], it[6], { w: it[3] || undefined, h: it[4] || undefined, cls: it[5] + ' hidden' });
    }).join('');
    var wids = (o.wires || []).map(function (w) { return w[0]; });
    if (wids.length) html = svg(o.wires.map(function (w) { return wire(pre + w[0], w[1], { cls: w[2] || '' }); }).join('')) + html;
    var need = function (k, pool, what) { if (pool.indexOf(k) < 0) throw new Error('power-plants ' + o.id + ': unknown ' + what + ' ' + k); };
    var list = function (s, pool, what) { return (s || '').split(/\s+/).filter(Boolean).map(function (k) { need(k, pool, what); return pre + k; }); };
    var names = Object.keys(base);
    /* start state of everything any step changes */
    var st = {};
    o.steps.forEach(function (s) {
      Object.keys(s.set || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).html = base[k]; });
      Object.keys(s.tone || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).tone = tone0[k]; });
      Object.keys(s.css || {}).forEach(function (k) {
        need(k, names, 'item'); st[k] = st[k] || {}; st[k].css = st[k].css || {};
        Object.keys(s.css[k]).forEach(function (p) {
          if (!o.css0 || !o.css0[k] || o.css0[k][p] === undefined) throw new Error('power-plants ' + o.id + ': no start value for ' + k + ' ' + p);
          st[k].css[p] = o.css0[k][p];
        });
      });
    });
    var steps = o.steps.map(function (s) {
      Object.keys(s.set || {}).forEach(function (k) { st[k].html = s.set[k]; });
      Object.keys(s.tone || {}).forEach(function (k) { st[k].tone = s.tone[k]; });
      Object.keys(s.css || {}).forEach(function (k) { Object.keys(s.css[k]).forEach(function (p) { st[k].css[p] = s.css[k][p]; }); });
      var snap = JSON.parse(JSON.stringify(st)), changed = s.set || {};
      var on = list(s.on, names, 'item'), won = list(s.w, wids, 'wire'), fl = list(s.flash, names, 'item');
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      (s.send || []).forEach(function (x) { need(x[0], names, 'item'); need(x[1], names, 'item'); });
      return {
        line: [].concat(s.k).map(at), say: s.say, wait: s.wait || 3800,
        run: function (a) {
          Object.keys(snap).forEach(function (k) {
            var v = snap[k], id = pre + k;
            if (v.html !== undefined) { if (changed[k] !== undefined && !a.instant) a.set(id, v.html); else a.text(id, v.html); }
            if (v.tone !== undefined) { a.rm(id, TONES); if (v.tone) a.add(id, v.tone); }
            if (v.css) Object.keys(v.css).forEach(function (p) { a.css(id, p, v.css[p]); });
          });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          wids.forEach(function (w) { if (won.indexOf(pre + w) >= 0) a.draw(pre + w); else a.rm(pre + w, 'drawn'); });
          if (fl.length) a.flash(fl);
          (s.send || []).forEach(function (x) { a.send(pre + x[0], pre + x[1], x[2]); });
        }
      };
    });
    return { level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.notes.map(function (n) { return n[1]; }).join('\n'), html: html, steps: steps };
  }

  var S = [];

  /* ======================= 4. The control room: running a unit through the day ======================= */
  var U_MAX = 450, RAMP = 5; /* MW per minute (example unit) */
  /* dispatch targets: [hour the change starts, MW] (fictional Unit 2 of Minato Thermal) */
  var SCH = [[0, 200], [6, 350], [8, 450], [21, 300]];
  var DAY_MWH = SCH.reduce(function (s, p, k) { var end = k + 1 < SCH.length ? SCH[k + 1][0] : 24; return s + p[1] * (end - p[0]); }, 0);
  var rampMin = function (k) { return Math.abs(SCH[k][1] - SCH[k - 1][1]) / RAMP; };
  var R1 = rampMin(1), R2 = rampMin(2);
  /* start-up times of this example unit, hours */
  var STARTS = [['Hot start', 'after a stop of under 8 h', 2, 'green'], ['Warm start', 'after 1–2 days', 4, 'amber'], ['Cold start', 'after several days', 8, 'red']];
  /* an alarm flood: [priority, count, tone] */
  var ALM = [['High', 4, 'red'], ['Medium', 18, 'amber'], ['Low', 118, 'gray']];
  var ALM_N = sum(ALM.map(function (x) { return x[1]; }));
  if (DAY_MWH !== 8650 || R1 !== 30 || R2 !== 20 || ALM_N !== 140) throw new Error('pp-control-room: data drifted');
  var CX = 70, CY = 400, SXH = 28, SYM = 0.5;
  var cx = function (h) { return CX + h * SXH; }, cy = function (mw) { return CY - mw * SYM; };
  /* target path with ramps at RAMP MW/min */
  var PATH = (function () {
    var d = 'M ' + cx(0) + ' ' + cy(SCH[0][1]);
    for (var k = 1; k < SCH.length; k++) {
      var h = SCH[k][0], dur = rampMin(k) / 60;
      d += ' L ' + cx(h) + ' ' + cy(SCH[k - 1][1]) + ' L ' + (cx(h + dur)).toFixed(1) + ' ' + cy(SCH[k][1]);
    }
    return d + ' L ' + cx(24) + ' ' + cy(SCH[SCH.length - 1][1]);
  })();
  var dotAt = function (h, mw) { return { left: (cx(h) - 7).toFixed(1) + 'px', top: (cy(mw) - 7) + 'px' }; };
  var CHART = 'cax cyl c0 c6 c12 c18 c24 cmax cmin';
  var STA = ['sb0', 'sb1', 'sb2'].join(' ');
  S.push(lesson({
    level: 'mid', id: 'pp-control-room', pre: 'm1', title: 'The Control Room: Running a Unit Through the Day', pillar: 'Operations', file: 'operations.md',
    tag: 'Shift crews keep the unit <b>safe and on target</b>: following the dispatch schedule, starting and stopping it, and acting on the <b>alarms that matter</b>.',
    notes: [
      ['h1', '# Who runs the plant'],
      ['o1', 'Shift crews watch and control the unit 24/7'],
      ['o2', 'Shift supervisor decides; control-room operators act; field operators check on site'],
      ['o3', 'Handover at every shift change: status, alarms, open work'],
      ['b1', ''],
      ['h2', '# Following the dispatch schedule'],
      ['d1', 'The grid operator or the company\'s dispatch centre sends MW targets'],
      ['d2', 'The unit ramps up or down at its ramp rate (MW per minute)'],
      ['d3', 'Missing the target costs money and grid stability'],
      ['b2', ''],
      ['h3', '# Start-ups'],
      ['s1', 'Hot start (after a short stop): fastest'],
      ['s2', 'Cold start (after days off): slowest, most thermal stress'],
      ['s3', 'Every start wears parts: count them'],
      ['b3', ''],
      ['h4', '# Alarms'],
      ['a1', 'Too many alarms hide the important one'],
      ['a2', 'Priorities, alarm reviews and fixing nuisance alarms keep them useful'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Operations = safe, on-target output, shift after shift']
    ],
    items: [
      ['sup', 40, 60, 230, 0, 'card purple tpowerplant-box', hd('Shift supervisor') + li('decides, talks to dispatch') + li('owns safety on the shift')],
      ['ops', 285, 60, 230, 0, 'card blue tpowerplant-box', hd('Control-room operators') + li('watch the screens, change setpoints') + li('start, stop and load the unit')],
      ['fld', 530, 60, 230, 0, 'card green tpowerplant-box', hd('Field operators') + li('walk the plant, check by eye and ear') + li('isolate equipment for repairs')],
      ['hand', 140, 230, 520, 0, 'card amber tpowerplant-box', hd('Shift handover · 07:00') +
        li('<b>Status:</b> Unit 2 at 200 MW, all systems normal') + li('<b>Alarms:</b> feed pump B bearing temperature high, watching') + li('<b>Open work:</b> permit 2-118 on cooling-water screen, still isolated')],
      ['ctitle', 70, 40, 520, 0, 'tpowerplant-cap', 'Unit 2 · Minato Thermal (fictional) · today\'s dispatch targets'],
      ['cax', CX, CY, 24 * SXH, 2, 'tpowerplant-axis', ''],
      ['cyl', CX - 2, cy(U_MAX), 2, U_MAX * SYM, 'tpowerplant-axis', ''],
      ['c0', cx(0) - 20, CY + 6, 40, 0, 'tpowerplant-axl', '0 h'],
      ['c6', cx(6) - 20, CY + 6, 40, 0, 'tpowerplant-axl', '6 h'],
      ['c12', cx(12) - 20, CY + 6, 40, 0, 'tpowerplant-axl', '12 h'],
      ['c18', cx(18) - 20, CY + 6, 40, 0, 'tpowerplant-axl', '18 h'],
      ['c24', cx(24) - 20, CY + 6, 40, 0, 'tpowerplant-axl', '24 h'],
      ['cmax', 4, cy(U_MAX) - 8, 60, 0, 'tpowerplant-axl', U_MAX + ' MW'],
      ['cmin', 4, cy(200) - 8, 60, 0, 'tpowerplant-axl', '200 MW'],
      ['dot', 0, 0, 14, 14, 'tpowerplant-dot amber', ''],
      ['rcard', 330, 282, 300, 0, 'card amber tpowerplant-box', ''],
      ['sb0', 240, 140, STARTS[0][2] * 60, 34, 'tpowerplant-bar green', STARTS[0][2] + ' h'],
      ['sb1', 240, 200, STARTS[1][2] * 60, 34, 'tpowerplant-bar amber', STARTS[1][2] + ' h'],
      ['sb2', 240, 260, STARTS[2][2] * 60, 34, 'tpowerplant-bar red', STARTS[2][2] + ' h'],
      ['sl0', 24, 136, 206, 0, 'tpowerplant-cap', '<b>' + STARTS[0][0] + '</b><br>' + STARTS[0][1]],
      ['sl1', 24, 196, 206, 0, 'tpowerplant-cap', '<b>' + STARTS[1][0] + '</b><br>' + STARTS[1][1]],
      ['sl2', 24, 256, 206, 0, 'tpowerplant-cap', '<b>' + STARTS[2][0] + '</b><br>' + STARTS[2][1]],
      ['snote', 30, 330, 740, 0, 'card gray tpowerplant-box', li('Hours from the start order to full load (example unit). A cold start heats thick metal slowly: each start uses up a little of the parts\' life, so plants <b>count starts</b>.')],
      ['flood', 40, 60, 330, 0, 'card red tpowerplant-box', hd('Alarm flood · 14:00–14:10') + '<div class="tpowerplant-big">' + ALM_N + ' alarms</div>' + li('One trip of a cooling-water pump starts a chain of alarms. Which one matters?')],
      ['ab0', 420, 120, ALM[0][1] * 2.6, 30, 'tpowerplant-bar red', ''],
      ['ab1', 420, 170, ALM[1][1] * 2.6, 30, 'tpowerplant-bar amber', ''],
      ['ab2', 420, 220, ALM[2][1] * 2.6, 30, 'tpowerplant-bar gray', ''],
      ['al0', 420, 96, 340, 0, 'tpowerplant-axl', ALM[0][0] + ' priority: ' + ALM[0][1]],
      ['al1', 420, 146, 340, 0, 'tpowerplant-axl', ALM[1][0] + ' priority: ' + ALM[1][1]],
      ['al2', 420, 196, 340, 0, 'tpowerplant-axl', ALM[2][0] + ' priority: ' + ALM[2][1]],
      ['afix', 40, 290, 720, 0, 'card green tpowerplant-box', hd('Make alarms useful') + li('Show the <b>' + ALM[0][1] + ' high-priority</b> alarms first, each with a clear action.') + li('Review alarm counts every week; fix or remove nuisance alarms.')],
      ['moral', 0, 400, 800, 0, 'moral tpowerplant-moral', '<span>Safe, on target, shift after shift</span>']
    ],
    wires: [['tgt', PATH, 'tpowerplant-pow']],
    css0: { dot: dotAt(0, SCH[0][1]) },
    steps: [
      { k: ['h1', 'o1', 'o2'], say: 'A power plant never sleeps. <b>Shift crews</b> run it 24/7: a supervisor who decides, control-room operators who act, and field operators who check the plant on foot.',
        on: 'sup ops fld' },
      { k: 'o3', say: 'Every shift change has a <b>handover</b>: unit status, alarms being watched and work still open. A weak handover is a classic cause of incidents.',
        on: 'sup ops fld hand', flash: 'hand' },
      { k: ['h2', 'd1'], say: 'Each day the <b>dispatch centre</b> sends MW targets for every hour. Unit 2 must follow this profile: ' + SCH[0][1] + ' MW at night, ' + U_MAX + ' MW through the day.',
        on: 'ctitle ' + CHART + ' dot', w: 'tgt', css: { dot: dotAt(0, SCH[0][1]) } },
      { k: 'd2', say: 'At 06:00 the target rises to ' + SCH[1][1] + ' MW. The unit can change at <b>' + RAMP + ' MW per minute</b>, so the ramp takes <b>' + R1 + ' minutes</b>.',
        on: 'ctitle ' + CHART + ' dot rcard', w: 'tgt', css: { dot: dotAt(6 + R1 / 60, SCH[1][1]) },
        set: { rcard: hd('Ramp 06:00') + li('(' + SCH[1][1] + ' − ' + SCH[0][1] + ') MW ÷ ' + RAMP + ' MW/min = <b>' + R1 + ' min</b>') } },
      { k: 'd2', say: 'At 08:00 it goes to full load, ' + U_MAX + ' MW, in <b>' + R2 + ' minutes</b>. Operators watch steam temperatures closely while ramping: metal must heat evenly.',
        on: 'ctitle ' + CHART + ' dot rcard', w: 'tgt', css: { dot: dotAt(8 + R2 / 60, SCH[2][1]) },
        set: { rcard: hd('Ramp 08:00') + li('(' + SCH[2][1] + ' − ' + SCH[1][1] + ') MW ÷ ' + RAMP + ' MW/min = <b>' + R2 + ' min</b>') + li('watch: steam temperature, vibration') } },
      { k: 'd3', say: 'Following the whole profile makes <b>' + fmt(DAY_MWH) + ' MWh</b> today. Falling short means buying the gap elsewhere, often at a high price, and it weakens the grid.',
        on: 'ctitle ' + CHART + ' dot rcard', w: 'tgt', css: { dot: dotAt(22, SCH[3][1]) },
        set: { rcard: hd('The day in numbers') + '<div class="tpowerplant-big">' + fmt(DAY_MWH) + ' MWh</div>' + li('short of target → buy the gap, often at a high price') } },
      { k: ['h3', 's1', 's2', 's3'], say: 'Starting is slow when the unit is cold: this one needs <b>' + STARTS[0][2] + ' h</b> from hot but <b>' + STARTS[2][2] + ' h</b> from cold. Every start uses up part life, so starts are counted.',
        on: STA + ' sl0 sl1 sl2 snote' },
      { k: ['h4', 'a1'], say: 'One pump trip can raise <b>' + ALM_N + ' alarms</b> in ten minutes. In a flood like this, the one alarm that matters is easy to miss.',
        on: 'flood ab0 ab1 ab2 al0 al1 al2', tone: { ab0: 'gray', ab1: 'gray' } },
      { k: ['a2', 'h5', 't1'], say: 'Good alarm management puts the <b>' + ALM[0][1] + ' high-priority</b> alarms first, each with an action, and keeps cutting nuisance alarms. Safe, on-target output, shift after shift.',
        on: 'flood ab0 ab1 ab2 al0 al1 al2 afix moral', tone: { ab0: 'red', ab1: 'amber' }, flash: 'ab0', wait: 4600 }
    ]
  }));

  /* ======================= 5. DCS, SCADA and the plant data stack ======================= */
  var TAGS = 25000, PER_DAY = TAGS * 86400;
  /* steam temperature loop: [measured °C, spray valve %] before and after correction */
  var SP = 540, LOOP = [[548, 30], [540, 42]];
  if (PER_DAY !== 2160000000 || LOOP[0][0] - SP !== 8) throw new Error('pp-scada-dcs: data drifted');
  /* layer bands: [id, y, h, label] */
  var BANDS = [['lv4', 40, 58, 'Level 4 · office IT'], ['dmz', 108, 36, 'DMZ'], ['lv3', 154, 58, 'Level 3 · plant systems'],
    ['lv2', 222, 58, 'Level 2 · operation'], ['lv1', 290, 58, 'Level 1 · control'], ['lv0', 358, 70, 'Level 0 · field']];
  var band = function (b) { return [b[0], 10, b[1], 540, b[2], 'tpowerplant-region tpowerplant-band' + (b[0] === 'dmz' ? ' tpowerplant-dmz' : ''), '<span>' + b[3] + '</span>']; };
  var SENS = [['TT', 'temperature'], ['PT', 'pressure'], ['FT', 'flow'], ['VT', 'vibration'], ['CV', 'valve']];
  S.push(lesson({
    level: 'mid', id: 'pp-scada-dcs', pre: 'm2', title: 'DCS, SCADA and the Plant Data Stack', pillar: 'Systems', file: 'systems.md',
    tag: 'Sensors feed the <b>DCS</b> that runs the unit; a separate <b>safety system</b> can trip it; data flows up to the <b>historian</b> and out to IT through a guarded <b>DMZ</b>.',
    notes: [
      ['h1', '# Control systems'],
      ['c1', 'Sensors measure: temperature, pressure, flow, vibration'],
      ['c2', 'DCS (distributed control system): control loops that run the unit'],
      ['c3', 'Safety system (SIS / protection): trips the unit if a limit is passed'],
      ['c4', 'SCADA: watches and controls remote sites (dams, substations)'],
      ['b1', ''],
      ['h2', '# A control loop'],
      ['k1', 'Measure → compare with the setpoint → move the valve → repeat'],
      ['b2', ''],
      ['h3', '# The data stack'],
      ['x1', 'Historian: stores every tag, e.g. every second, for years'],
      ['x2', 'CMMS: work orders, spare parts, maintenance history'],
      ['x3', 'Analytics: KPIs, performance and condition monitoring'],
      ['b3', ''],
      ['h4', '# Network layers (Purdue-style)'],
      ['l1', 'Levels 0–1: field devices and controllers'],
      ['l2', 'Level 2: operator screens (HMI)'],
      ['l3', 'Level 3: plant systems such as the historian'],
      ['l4', 'A DMZ, then Level 4: office IT and cloud'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Control stays inside the plant; data leaves through a guarded gate']
    ],
    items: BANDS.map(band).concat(SENS.map(function (s, k) {
      return ['s' + k, 130 + k * 82, 384, 76, 36, 'tpowerplant-node gray', s[0] + '<small>' + s[1] + '</small>'];
    })).concat([
      ['dcs', 140, 300, 170, 40, 'tpowerplant-node blue', 'DCS controllers'],
      ['sis', 340, 300, 170, 40, 'tpowerplant-node red', 'Safety system (SIS)'],
      ['hmi', 140, 232, 170, 40, 'tpowerplant-node blue', 'HMI screens'],
      ['eng', 340, 232, 170, 40, 'tpowerplant-node gray', 'Engineering station'],
      ['his', 140, 164, 170, 40, 'tpowerplant-node purple', 'Historian'],
      ['perf', 340, 164, 170, 40, 'tpowerplant-node purple', 'Performance monitor'],
      ['fw', 200, 111, 250, 30, 'tpowerplant-node red', 'firewall · one-way data'],
      ['cmms', 140, 50, 110, 40, 'tpowerplant-node green', 'CMMS'],
      ['erp', 270, 50, 110, 40, 'tpowerplant-node green', 'ERP'],
      ['cloud', 400, 50, 130, 40, 'tpowerplant-node green', 'Analytics'],
      ['info', 566, 40, 224, 0, 'card blue tpowerplant-box', ''],
      ['dam', 590, 250, 190, 44, 'tpowerplant-node blue', 'Remote dam · 40 km<small>RTU + radio / fibre</small>'],
      ['sub', 590, 330, 190, 44, 'tpowerplant-node blue', 'Substation<small>RTU</small>'],
      ['moral', 562, 130, 230, 0, 'moral tpowerplant-moral', '<span>Control inside, data out through a guarded gate</span>']
    ]),
    wires: [
      ['wsd', 'M 250 384 L 225 342', 'tpowerplant-thin'], ['wsd2', 'M 414 384 L 245 342', 'tpowerplant-thin'],
      ['wcv', 'M 210 342 L 482 384', 'tpowerplant-pow'],
      ['wsi', 'M 332 384 L 400 342', 'tpowerplant-hot'],
      ['wdh', 'M 225 300 L 225 274', ''], ['whh', 'M 225 232 L 225 206', ''],
      ['whf', 'M 225 164 L 300 143', 'tpowerplant-ok'], ['wfc', 'M 330 111 L 330 92', 'tpowerplant-ok'],
      ['wdam', 'M 588 272 L 312 252', 'tpowerplant-cool'], ['wsub', 'M 588 352 L 312 258', 'tpowerplant-cool']
    ],
    steps: [
      { k: ['h1', 'c1'], say: 'Thousands of <b>sensors</b> measure temperature (TT), pressure (PT), flow (FT) and vibration (VT); <b>actuators</b> such as control valves (CV) act on the plant.',
        on: 'lv0 s0 s1 s2 s3 s4 info',
        set: { info: hd('Level 0 · field') + li('sensors send <b>4–20 mA</b> or digital signals') + li('each signal is a <b>tag</b>, e.g. <b>2-TT-104</b>') } },
      { k: 'c2', say: 'The <b>DCS</b> (distributed control system) reads them and runs hundreds of control loops at once: fuel, air, water, steam.',
        on: 'lv0 lv1 s0 s1 s2 s3 s4 dcs info', w: 'wsd wsd2 wcv',
        set: { info: hd('DCS') + li('many controllers, each running loops every fraction of a second') + li('redundant: a spare takes over if one fails') } },
      { k: ['h2', 'k1'], say: 'One loop: steam must stay at <b>' + SP + '°C</b>. It reads <b>' + LOOP[0][0] + '°C</b>, ' + (LOOP[0][0] - SP) + ' too hot, so the controller opens the cooling spray valve.',
        on: 'lv0 lv1 s0 s1 s2 s3 s4 dcs info', w: 'wsd wsd2 wcv', tone: { s0: 'red', s4: 'amber' }, send: [['s0', 'dcs', LOOP[0][0] + '°C'], ['dcs', 's4', 'open']],
        set: { info: hd('Steam temperature loop') + li('setpoint <b>' + SP + '°C</b>') + li('measured <b>' + LOOP[0][0] + '°C</b> (+' + (LOOP[0][0] - SP) + ')') + li('spray valve ' + LOOP[0][1] + '% → <b>' + LOOP[1][1] + '%</b>') } },
      { k: 'k1', say: 'Temperature comes back to <b>' + LOOP[1][0] + '°C</b> with the valve at ' + LOOP[1][1] + '%. Measure, compare, adjust, repeat: that is all a control loop does, very fast and all day.',
        on: 'lv0 lv1 s0 s1 s2 s3 s4 dcs info', w: 'wsd wsd2 wcv', tone: { s0: 'green', s4: 'gray' },
        set: { info: hd('Back on target') + li('measured <b>' + LOOP[1][0] + '°C</b> = setpoint') + li('valve holds at <b>' + LOOP[1][1] + '%</b>') } },
      { k: 'c3', say: 'Beside the DCS sits a separate <b>safety system</b>. If a limit is passed, for example vibration too high, it <b>trips</b> the unit on its own, whatever the DCS is doing.',
        on: 'lv0 lv1 s0 s1 s2 s3 s4 dcs sis info', w: 'wsd wsd2 wcv wsi', tone: { s0: 'gray', s3: 'red' }, send: [['s3', 'sis', 'limit!']],
        set: { info: hd('Safety system') + li('separate hardware and sensors') + li('simple, tested logic: <b>trip</b> when a limit is passed') + li('it protects; the DCS controls') } },
      { k: ['x1', 'l2', 'l3'], say: 'Operators see it all on <b>HMI</b> screens. The <b>historian</b> stores every tag: ' + fmt(TAGS) + ' tags each second is <b>' + fmt(PER_DAY) + ' values a day</b>.',
        on: 'lv0 lv1 lv2 lv3 s0 s1 s2 s3 s4 dcs sis hmi eng his perf info', w: 'wsd wsd2 wcv wsi wdh whh', tone: { s3: 'gray' }, send: [['dcs', 'his', 'tags']],
        set: { info: hd('Historian') + li(fmt(TAGS) + ' tags × 86,400 s') + li('= <b>' + fmt(PER_DAY) + '</b> values a day') + li('kept for years: the raw material for KPIs and AI') } },
      { k: ['x2', 'x3', 'h4', 'l4'], say: 'Office systems (<b>CMMS</b>, ERP, analytics) need that data, but must never reach the controls. Data leaves through a <b>DMZ</b> with a firewall or one-way gateway.',
        on: 'lv0 lv1 lv2 lv3 dmz lv4 s0 s1 s2 s3 s4 dcs sis hmi eng his perf fw cmms erp cloud info', w: 'wsd wsd2 wcv wsi wdh whh whf wfc', send: [['his', 'fw', 'copy'], ['fw', 'cloud', 'data']],
        set: { info: hd('Purdue-style layers') + li('lower levels control; upper levels plan') + li('traffic goes <b>up and out</b>, not down') + li('no direct path from the internet to a controller') } },
      { k: 'c4', say: '<b>SCADA</b> watches and controls sites far away, such as a dam 40 km upstream or a substation, through RTUs (remote terminal units) over radio or fibre.',
        on: 'lv0 lv1 lv2 lv3 dmz lv4 s0 s1 s2 s3 s4 dcs sis hmi eng his perf fw cmms erp cloud dam sub', w: 'wsd wsd2 wcv wsi wdh whh whf wfc wdam wsub', send: [['dam', 'hmi', 'gate 2: 35%']] },
      { k: ['h5', 't1'], say: 'Put together: sensors feed control, safety stands apart, the historian keeps everything, and data leaves through a guarded gate. Most plant IT projects plug in at <b>Level 3 or 4</b>.',
        on: 'lv0 lv1 lv2 lv3 dmz lv4 s0 s1 s2 s3 s4 dcs sis hmi eng his perf fw cmms erp cloud dam sub moral', w: 'wsd wsd2 wcv wsi wdh whh whf wfc wdam wsub', flash: 'fw', wait: 4600 }
    ]
  }));

  /* ======================= 6. Plant KPIs ======================= */
  /* Hikari CCGT Unit 1 (fictional), one year */
  var KMW = 400, YH = 8760, PO = 504, FO = 96, RUN = 6600, AVG = 345;
  var AVH = YH - PO - FO, SBY = AVH - RUN;
  var MWH = RUN * AVG, CF = Math.round(1000 * MWH / (KMW * YH)) / 10;
  var AF = Math.round(1000 * AVH / YH) / 10, FOR = Math.round(1000 * FO / (RUN + FO)) / 10;
  var HR = 6000, EFF = Math.round(100 * 3600 / HR), FUEL_GJ = HR * MWH / 1000;
  var HR2 = HR * 1.01, XTRA = Math.round((HR2 - HR) * MWH / 1000), YEN_GJ = 2000, XCOST = XTRA * YEN_GJ;
  if (AVH !== 8160 || SBY !== 1560 || MWH !== 2277000 || CF !== 65 || AF !== 93.2 || FOR !== 1.4 || EFF !== 60 ||
    FUEL_GJ !== 13662000 || XTRA !== 136620 || XCOST !== 273240000) throw new Error('pp-kpis: data drifted');
  var YX = 40, YW = 720, ys = function (h) { return Math.round(h * YW / YH * 10) / 10; };
  /* year segments: [id, hours, tone, label] */
  var SEG = [['y0', RUN, 'green', 'running ' + fmt(RUN) + ' h'], ['y1', SBY, 'gray', 'standby ' + fmt(SBY) + ' h'],
    ['y2', PO, 'amber', 'planned outage ' + PO + ' h'], ['y3', FO, 'red', 'forced ' + FO + ' h']];
  var segx = [], sx = YX;
  SEG.forEach(function (s) { segx.push(sx); sx += ys(s[1]); });
  var YEAR = 'yb y0 y1 y2 y3 yl0 yl1 yl2 yl3';
  S.push(lesson({
    level: 'mid', id: 'pp-kpis', pre: 'm3', title: 'Plant KPIs: Capacity Factor, Availability, Heat Rate', pillar: 'KPIs', file: 'kpis.md',
    tag: '<b>Capacity factor</b> shows how much a plant was used, <b>availability</b> how reliable it was, and <b>heat rate</b> how much fuel each kWh took.',
    notes: [
      ['h1', '# Capacity factor'],
      ['f1', 'Capacity factor = energy made ÷ (rated MW × hours in the period)'],
      ['f2', 'Shows how hard the plant was used, for any reason'],
      ['b1', ''],
      ['h2', '# Availability'],
      ['a1', 'Availability factor = hours able to run ÷ hours in the period'],
      ['a2', 'Planned outages and forced outages reduce it'],
      ['a3', 'Forced outage rate = forced outage hours ÷ (running hours + forced outage hours)'],
      ['b2', ''],
      ['h3', '# Heat rate and efficiency'],
      ['r1', 'Heat rate = fuel energy in ÷ electricity out (kJ/kWh)'],
      ['r2', 'Efficiency = 3,600 ÷ heat rate (1 kWh = 3,600 kJ)'],
      ['r3', 'Lower heat rate = less fuel per kWh'],
      ['b3', ''],
      ['h4', '# Read KPIs together'],
      ['g1', 'Low capacity factor + high availability = cheaper rivals, not a broken plant'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Use, reliability and efficiency: three different questions']
    ],
    items: [
      ['ytitle', YX, 50, YW, 0, 'tpowerplant-cap', 'Hikari CCGT Unit 1 (fictional) · ' + KMW + ' MW · one year = ' + fmt(YH) + ' h'],
      ['yb', YX, 80, YW, 44, 'tpowerplant-bar gray', ''],
      ['y0', segx[0], 80, ys(RUN), 44, 'tpowerplant-bar green', ''],
      ['y1', segx[1], 80, ys(SBY), 44, 'tpowerplant-bar gray', ''],
      ['y2', segx[2], 80, ys(PO), 44, 'tpowerplant-bar amber', ''],
      ['y3', segx[3], 80, ys(FO), 44, 'tpowerplant-bar red', ''],
      ['yl0', segx[0], 130, 200, 0, 'tpowerplant-cap', SEG[0][3]],
      ['yl1', 360, 130, 150, 0, 'tpowerplant-cap', SEG[1][3]],
      ['yl2', 520, 130, 150, 0, 'tpowerplant-cap', SEG[2][3]],
      ['yl3', 680, 130, 90, 0, 'tpowerplant-cap', SEG[3][3]],
      ['k0', 30, 196, 236, 0, 'card green tpowerplant-box', hd('Capacity factor') + li(fmt(MWH) + ' MWh ÷ (' + KMW + ' MW × ' + fmt(YH) + ' h)') + '<div class="tpowerplant-big">' + CF.toFixed(1) + '%</div>'],
      ['k1', 282, 196, 236, 0, 'card blue tpowerplant-box', hd('Availability factor') + li(fmt(AVH) + ' h ÷ ' + fmt(YH) + ' h') + '<div class="tpowerplant-big">' + AF + '%</div>'],
      ['k2', 534, 196, 236, 0, 'card red tpowerplant-box', hd('Forced outage rate') + li(FO + ' ÷ (' + fmt(RUN) + ' + ' + FO + ')') + '<div class="tpowerplant-big">' + FOR + '%</div>'],
      ['read', 30, 340, 740, 0, 'card amber tpowerplant-box', li('<b>' + CF.toFixed(1) + '% used</b> but <b>' + AF + '% available</b>: for ' + fmt(SBY) + ' hours the unit was ready but cheaper plants (solar at midday, nuclear, coal) were used first. Not a reliability problem.')],
      ['hr', 30, 196, 360, 0, 'card purple tpowerplant-box', hd('Heat rate') + li('fuel in: ' + fmt(FUEL_GJ) + ' GJ') + li('electricity out: ' + fmt(MWH) + ' MWh') + '<div class="tpowerplant-big">' + fmt(HR) + ' kJ/kWh</div>'],
      ['eff', 410, 196, 360, 0, 'card green tpowerplant-box', hd('Efficiency') + li('3,600 ÷ ' + fmt(HR)) + '<div class="tpowerplant-big">' + EFF + '%</div>'],
      ['cost', 30, 340, 740, 0, 'card red tpowerplant-box', li('If the heat rate drifts just <b>1%</b> worse (' + fmt(HR2) + ' kJ/kWh, e.g. a fouled compressor), the unit burns <b>' + fmt(XTRA) + ' GJ</b> more a year: at ¥' + fmt(YEN_GJ) + '/GJ that is <b>¥' + Math.round(XCOST / 1e6) + ' million</b>.')],
      ['moral', 0, 404, 800, 0, 'moral tpowerplant-moral', '<span>Use, reliability, efficiency: three different questions</span>']
    ],
    steps: [
      { k: 'h1', say: 'Meet <b>Hikari CCGT Unit 1</b>: ' + KMW + ' MW. We will judge one year of it, ' + fmt(YH) + ' hours, with three KPIs.',
        on: 'ytitle yb' },
      { k: ['a2'], say: 'Split the year: <b>' + fmt(RUN) + ' h</b> running, ' + fmt(SBY) + ' h on standby (ready but not called), a ' + PO + ' h planned outage and <b>' + FO + ' h</b> of forced outage.',
        on: 'ytitle ' + YEAR },
      { k: ['f1', 'f2'], say: '<b>Capacity factor</b> = energy made ÷ the most it could make. ' + fmt(MWH) + ' MWh ÷ (' + KMW + ' MW × ' + fmt(YH) + ' h) = <b>' + CF.toFixed(1) + '%</b>.',
        on: 'ytitle ' + YEAR + ' k0', flash: 'y0' },
      { k: ['h2', 'a1'], say: '<b>Availability factor</b> counts the hours it <b>could</b> run, used or not: ' + fmt(AVH) + ' ÷ ' + fmt(YH) + ' = <b>' + AF + '%</b>.',
        on: 'ytitle ' + YEAR + ' k0 k1', flash: 'y0 y1' },
      { k: 'a3', say: 'The <b>forced outage rate</b> asks how often it broke when it was needed: ' + FO + ' ÷ (' + fmt(RUN) + ' + ' + FO + ') = <b>' + FOR + '%</b>. Low is good.',
        on: 'ytitle ' + YEAR + ' k0 k1 k2', flash: 'y3' },
      { k: ['h4', 'g1'], say: 'Read them <b>together</b>: only ' + CF.toFixed(1) + '% used, yet ' + AF + '% available. The unit is reliable; it simply sat ready while cheaper plants ran.',
        on: 'ytitle ' + YEAR + ' k0 k1 k2 read', flash: 'y1' },
      { k: ['h3', 'r1'], say: '<b>Heat rate</b> is fuel in ÷ electricity out. This year: ' + fmt(FUEL_GJ) + ' GJ for ' + fmt(MWH) + ' MWh = <b>' + fmt(HR) + ' kJ/kWh</b>.',
        on: 'ytitle ' + YEAR + ' hr' },
      { k: ['r2', 'r3'], say: 'One kWh holds 3,600 kJ, so efficiency = 3,600 ÷ heat rate = <b>' + EFF + '%</b>. A <b>lower</b> heat rate means less fuel for each kWh.',
        on: 'ytitle ' + YEAR + ' hr eff' },
      { k: ['h5', 't1'], say: 'Small drifts are expensive: a heat rate just 1% worse costs about <b>¥' + Math.round(XCOST / 1e6) + ' million</b> a year in fuel. That is why plants track it every day.',
        on: 'ytitle ' + YEAR + ' hr eff cost moral', flash: 'cost', wait: 4800 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pp-control-room': {
      facts: [['Dispatch', 'Instructions from the grid operator or the company\'s dispatch centre on how much to generate'],
        ['Ramp rate', 'How fast a unit can change output, in MW per minute'], ['Minimum stable load', 'The lowest output a unit can hold safely without stopping'],
        ['Hot / warm / cold start', 'Start-ups grouped by how long the unit was off, and so how cold its metal is'],
        ['Shift handover', 'The formal hand-off of status, alarms and open work between crews'], ['Alarm flood', 'More alarms than an operator can handle in a short time']],
      pitfalls: ['A handover done from memory: open permits and odd readings get lost.', 'Ramping faster than the unit allows to hit a target: thermal stress shortens part life.',
        'Treating every alarm as equal: the high-priority one is buried in the flood.'],
      uses: ['Designing an operator logbook or handover app.', 'Writing requirements for a dispatch interface between a plant and a trading desk.', 'Running an alarm-rationalisation project with the DCS team.'],
      interview: [{ q: 'A unit ramps at 5 MW/min. How long from 200 to 350 MW?', a: '150 MW ÷ 5 MW per minute = 30 minutes.' },
        { q: 'Why do plants count start-ups?', a: 'Each start heats and cools thick metal parts, which uses up some of their fatigue life. Maintenance intervals for turbines often depend on starts as well as running hours.' }]
    },
    'pp-scada-dcs': {
      facts: [['DCS', 'Distributed control system: the controllers and screens that run a plant'], ['SCADA', 'Supervisory control and data acquisition, for spread-out sites'],
        ['SIS', 'Safety instrumented system: independent protection that trips the unit'], ['Tag', 'One measured or controlled point, e.g. a temperature'],
        ['Historian', 'A database that stores time-series tag data for years'], ['RTU', 'Remote terminal unit: the SCADA box at a remote site'],
        ['Purdue model', 'A reference model of industrial network levels, from field devices up to business IT']],
      pitfalls: ['Letting office IT reach the control network directly "just for one dashboard".', 'Mixing safety and control logic in one system: the safety function loses its independence.',
        'Pulling data straight from controllers instead of the historian, which loads the controllers.'],
      uses: ['Planning where a new analytics platform connects (usually Level 3 or the DMZ).', 'Mapping data flows for an OT security review.', 'Explaining to a software team why "just write a setpoint" is not allowed.'],
      interview: [{ q: 'What is the difference between a DCS and a SCADA system?', a: 'A DCS runs a plant at one site with many fast, tightly linked control loops. SCADA watches and controls equipment spread over a wide area, such as dams or substations, through remote units and communication links.' },
        { q: 'Why does a plant keep a safety system separate from the DCS?', a: 'So that a fault or a bad change in the control system cannot stop the protection from working. The safety system has its own sensors, logic and testing.' }]
    },
    'pp-kpis': {
      facts: [['Capacity factor', 'Energy made ÷ (rated capacity × hours)'], ['Availability factor', 'Hours able to run ÷ hours in the period'],
        ['Forced outage rate', 'Forced outage hours ÷ (running hours + forced outage hours)'], ['Heat rate', 'Fuel energy in ÷ electricity out, in kJ/kWh'],
        ['Efficiency', '3,600 ÷ heat rate (kJ/kWh)'], ['Gross vs net', 'Gross is at the generator; net is after the plant\'s own use']],
      pitfalls: ['Calling a low capacity factor a reliability problem: check availability first.', 'Comparing a gross heat rate with a net one, or LHV with HHV.',
        'Mixing calendar hours with hours in service when computing a rate.'],
      uses: ['A monthly plant performance report.', 'Benchmarking units in a fleet.', 'Pricing the benefit of a compressor wash or an upgrade from the heat-rate gain.'],
      interview: [{ q: 'A unit has a 40% capacity factor and 95% availability. What does that tell you?', a: 'It was ready almost all year but ran less than half the time, so it was mostly not called on. The reason is economics or demand, not breakdowns.' },
        { q: 'How do you turn a heat rate into an efficiency?', a: 'Divide 3,600 by the heat rate in kJ/kWh. A heat rate of 6,000 kJ/kWh is 60% efficient.' }]
    }
  });
})();
