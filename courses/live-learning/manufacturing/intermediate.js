/* Manufacturing track — Intermediate (level 'mid'): MPS and MRP, the MES and the IT stack (sample
 * architecture), OEE and factory KPIs, the Toyota Production System.
 * Stage 800 x 450; notes panel; steps find note lines by exact text (MFG.finder from core.js).
 * Every number on stage comes from the data at the top of each lesson, with a check that throws if it drifts.
 * Classes and ids start with mfg2- (intermediate.css); shared mfg-* pieces are in core.css.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var MFG = window.MFG, tone = MFG.tone, moral = MFG.moral, num = MFG.num;
  var S = [];

  /* ======================= 1. MPS and MRP ======================= */
  var mrL = [
    '# MPS and MRP',
    'Turn demand into what to make and buy, and when',
    '',
    '# Master Production Schedule (MPS)',
    '- Finished SB-100 per week: 400, 500, 300, 600',
    '',
    '# MRP for arm SA-20 (2 per bracket)',
    '- Gross requirements = MPS × 2',
    '- Minus stock on hand (1,200) and scheduled receipts (600)',
    '- Shortage = net requirement',
    '- Round up to the lot size (1,000)',
    '- Release one lead time earlier (1 week)',
    '',
    '# Output',
    '- Planned work orders and purchase orders',
    '- Exception messages: expedite, delay, cancel',
    '',
    '# Garbage in, garbage out',
    '- BOM, inventory and lead times must be accurate'
  ];
  var mrAt = MFG.finder(mrL, 'mfg-mps-mrp');
  var MPS = [400, 500, 300, 600], QPER = 2, SR = [0, 600, 0, 0], OH0 = 1200, LOT = 1000, LT = 1;
  var GR = MPS.map(function (v) { return v * QPER; });
  var POH = [], NET = [], PRC = [], REL = [0, 0, 0, 0];
  (function () {
    var have = OH0;
    for (var w = 0; w < 4; w++) {
      have = have + SR[w] - GR[w];
      NET[w] = have < 0 ? -have : 0;
      PRC[w] = NET[w] ? Math.ceil(NET[w] / LOT) * LOT : 0;
      have += PRC[w];
      POH[w] = have;
      if (PRC[w]) REL[w - LT] = PRC[w];
    }
  })();
  if (GR.join() !== '800,1000,600,1200' || POH.join() !== '400,0,400,200' || NET.join() !== '0,0,600,800' ||
      PRC.join() !== '0,0,1000,1000' || REL.join() !== '0,1000,1000,0') throw new Error('mfg-mps-mrp: data drifted');
  var ROWS = ['Gross requirements', 'Scheduled receipts', 'Projected on hand', 'Net requirements', 'Planned receipts', 'Planned order release'];
  var cell = function (r, w) { return 'mfg2-mr-r' + r + 'w' + w; };
  var mrTable = '<div class="mfg-tbl mfg2-mrp"><div class="mfg-th"></div>' +
    [1, 2, 3, 4].map(function (w) { return '<div class="mfg-th">W' + w + '</div>'; }).join('') +
    ROWS.map(function (name, r) {
      return '<div class="mfg-rh" id="mfg2-mr-h' + r + '">' + name + '</div>' +
        [0, 1, 2, 3].map(function (w) { return '<div id="' + cell(r, w) + '"></div>'; }).join('');
    }).join('') + '</div>';
  var fillRow = function (a, r, vals, blankZero) {
    vals.forEach(function (v, w) { a.text(cell(r, w), blankZero && !v ? '–' : num(v)); });
  };
  var mark = function (a, r, w, cls) { a.add(cell(r, w), cls); };
  S.push({
    level: 'mid', id: 'mfg-mps-mrp', title: 'MPS and MRP', pillar: 'Planning', file: 'mps-mrp.md',
    tag: '<b>MRP</b> turns the production schedule into part orders: demand × BOM − stock, released one lead time early.',
    code: mrL.join('\n'),
    html:
      I('mfg2-mr-mps', 20, 30, '<div class="hd">MPS · SB-100 brackets to finish</div><div class="mfg-tbl mfg2-mps"><div class="mfg-th"></div>' +
        [1, 2, 3, 4].map(function (w) { return '<div class="mfg-th">W' + w + '</div>'; }).join('') +
        '<div class="mfg-rh">Brackets</div>' + MPS.map(function (v) { return '<div>' + num(v) + '</div>'; }).join('') + '</div>',
        { w: 470, cls: 'card purple hidden' }) +
      I('mfg2-mr-tab', 20, 132, '<div class="hd">MRP · arm SA-20</div>' + mrTable, { w: 470, cls: 'card blue hidden' }) +
      I('mfg2-mr-par', 510, 30, '<div class="hd">Planning data</div>' +
        '<div class="field"><i>Arms per bracket</i><b>' + QPER + '</b></div>' +
        '<div class="field hidden" id="mfg2-mr-p1"><i>On hand</i><b>' + num(OH0) + '</b></div>' +
        '<div class="field hidden" id="mfg2-mr-p2"><i>On order (W2)</i><b>' + num(SR[1]) + '</b></div>' +
        '<div class="field hidden" id="mfg2-mr-p3"><i>Lot size</i><b>' + num(LOT) + '</b></div>' +
        '<div class="field hidden" id="mfg2-mr-p4"><i>Lead time</i><b>1 wk</b></div>',
        { w: 270, cls: 'card gray mfg2-par hidden' }) +
      I('mfg2-mr-out', 510, 262, '<div class="hd">MRP output</div><div class="mfg-chips">' +
        '<span class="chip green">Work orders</span><span class="chip green">Purchase orders</span><span class="chip amber">Expedite</span><span class="chip amber">Delay</span></div>',
        { w: 270, cls: 'card green hidden' }) +
      I('mfg2-mr-gigo', 510, 262, '<div class="hd">Must be accurate</div><div class="mfg-chips">' +
        '<span class="chip red">BOM</span><span class="chip red">Inventory</span><span class="chip red">Lead times</span></div>',
        { w: 270, cls: 'card red hidden' }) +
      moral('mfg2-mr-moral', 'MRP = demand × BOM − stock, released one lead time early'),
    steps: [
      { line: mrAt('# MPS and MRP', 'Turn demand into what to make and buy, and when', '# Master Production Schedule (MPS)', '- Finished SB-100 per week: 400, 500, 300, 600'),
        say: 'Planning starts from demand. The <b>Master Production Schedule</b> (MPS) says how many SB-100 brackets to finish each week.',
        run: function (a) { a.show('mfg2-mr-mps'); }, wait: 3400 },
      { line: mrAt('# MRP for arm SA-20 (2 per bracket)', '- Gross requirements = MPS × 2'),
        say: 'MRP reads the BOM: each bracket needs 2 arms, so the <b>gross requirements</b> for arm SA-20 are 800, 1,000, 600 and 1,200.',
        run: function (a) { a.show('mfg2-mr-tab mfg2-mr-par'); fillRow(a, 0, GR); a.send('mfg2-mr-mps', 'mfg2-mr-h0', '× 2'); }, wait: 3800 },
      { line: mrAt('- Minus stock on hand (1,200) and scheduled receipts (600)'),
        say: 'There are <b>1,200</b> arms on hand, and 600 more already on order for week 2 (a <b>scheduled receipt</b>). Weeks 1 and 2 are covered.',
        run: function (a) {
          a.show('mfg2-mr-p1 mfg2-mr-p2'); fillRow(a, 1, SR, true);
          a.text(cell(2, 0), num(POH[0])); a.text(cell(2, 1), num(POH[1]));
        }, wait: 3800 },
      { line: mrAt('- Shortage = net requirement'),
        say: 'Week 3 needs 600 arms and the stock is used up: a <b>net requirement</b> of 600.',
        run: function (a) { a.text(cell(3, 0), '–'); a.text(cell(3, 1), '–'); a.text(cell(3, 2), num(NET[2])); mark(a, 3, 2, 'mfg-bad'); }, wait: 3200 },
      { line: mrAt('- Round up to the lot size (1,000)'),
        say: 'Arms are made in lots of <b>1,000</b>, so MRP plans 1,000 for week 3, leaving 400. Week 4 is short 800, so another 1,000 is planned and 200 remain.',
        run: function (a) {
          a.show('mfg2-mr-p3'); fillRow(a, 2, POH); fillRow(a, 3, NET, true); fillRow(a, 4, PRC, true);
          mark(a, 3, 3, 'mfg-bad'); mark(a, 4, 2, 'mfg-good'); mark(a, 4, 3, 'mfg-good');
        }, wait: 4200 },
      { line: mrAt('- Release one lead time earlier (1 week)'),
        say: 'Making arms takes <b>1 week</b>, so each order is released a week before it is needed: weeks 2 and 3. This is the <b>lead-time offset</b>.',
        run: function (a) { a.show('mfg2-mr-p4'); fillRow(a, 5, REL, true); mark(a, 5, 1, 'mfg-hot'); mark(a, 5, 2, 'mfg-hot'); }, wait: 3800 },
      { line: mrAt('# Output', '- Planned work orders and purchase orders', '- Exception messages: expedite, delay, cancel'),
        say: 'Planned orders become <b>work orders</b> for parts made in-house and <b>purchase orders</b> for bought parts. MRP also flags orders to expedite or delay.',
        run: function (a) { a.show('mfg2-mr-out'); }, wait: 3800 },
      { line: mrAt('# Garbage in, garbage out', '- BOM, inventory and lead times must be accurate'),
        say: 'MRP is only as good as its data: a wrong <b>BOM</b>, stock count or lead time becomes a wrong order. Planners review the plan; it is not an autopilot.',
        run: function (a) { a.hide('mfg2-mr-out'); a.show('mfg2-mr-gigo'); }, wait: 3800 },
      { say: 'MRP is demand × BOM − stock, released <b>one lead time early</b>.',
        run: function (a) { a.show('mfg2-mr-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 2. Shop Floor, MES and the IT Stack ======================= */
  var msL = [
    '# Shop Floor, MES and the IT Stack',
    'Levels from the ISA-95 model',
    '',
    '# Level 4: ERP',
    '- Orders, stock, purchasing, costs (days–weeks)',
    '',
    '# Level 3: MES',
    '- Dispatch work orders to lines',
    '- Track actuals: good, scrap, lots, operators',
    '- WO-4471: 500 planned, 488 good, 12 scrap (97.6%)',
    '',
    '# Levels 2–0: control',
    '- SCADA / HMI: supervise the process',
    '- PLC: controls a machine in milliseconds',
    '- Sensors and machines: counts, temperatures, alarms',
    '- Historian: stores time-series data',
    '',
    '# Around the stack',
    '- PLM: designs and engineering BOMs',
    '- QMS: inspections, defects, corrective actions',
    '- WMS: warehouse stock and locations'
  ];
  var msAt = MFG.finder(msL, 'mfg-mes-stack');
  var WO_QTY = 500, WO_GOOD = 488, WO_SCRAP = 12;
  var WO_YIELD = Math.round(WO_GOOD / WO_QTY * 1000) / 10;
  if (WO_GOOD + WO_SCRAP !== WO_QTY || WO_YIELD !== 97.6) throw new Error('mfg-mes-stack: data drifted');
  var LAYERS = [
    ['L4', 'ERP', 'Orders · stock · costs', 'purple', 'Days'],
    ['L3', 'MES', 'Dispatch · track · quality', 'blue', 'Minutes'],
    ['L2', 'SCADA / HMI', 'Supervise the process', 'green', 'Seconds'],
    ['L1', 'PLC', 'Control the machine', 'amber', 'ms'],
    ['L0', 'Machines and sensors', 'Press · welder · cameras', 'gray', 'Signals']
  ];
  var LY = function (k) { return 30 + k * 64; };
  var msHtml = LAYERS.map(function (l, k) {
    return I('mfg2-ms-l' + k, 20, LY(k), '<b>' + l[0] + '</b><span>' + l[1] + '</span><small>' + l[2] + '</small>', { w: 400, cls: 'card gray mfg2-lay hidden' }) +
      I('mfg2-ms-c' + k, 430, LY(k) + 12, l[4], { w: 74, cls: 'chip ' + l[3] + ' mfg2-clk hidden' });
  }).join('');
  var msWires = svg(
    [0, 1, 2, 3].map(function (k) {
      return wire('mfg2-ms-dn' + k, 'M70 ' + (LY(k) + 44) + ' L70 ' + (LY(k + 1) + 2), { cls: 'mfg-blue' }) +
        wire('mfg2-ms-up' + k, 'M370 ' + (LY(k + 1) + 2) + ' L370 ' + (LY(k) + 44), { cls: 'mfg-green' });
    }).join(''));
  S.push({
    level: 'mid', id: 'mfg-mes-stack', title: 'Shop Floor, MES and the IT Stack', pillar: 'Systems', file: 'mes-stack.md',
    tag: 'Plans flow <b>down</b> from ERP to the machines; facts flow <b>up</b> through the MES.',
    code: msL.join('\n'),
    html:
      msWires + msHtml +
      I('mfg2-ms-wo', 520, 30, '<div class="hd">WO-4471 · SB-100</div>' +
        '<div class="field"><i>Planned</i><b>' + WO_QTY + '</b></div>' +
        '<div class="field hidden" id="mfg2-ms-g"><i>Good</i><b>' + WO_GOOD + '</b></div>' +
        '<div class="field hidden" id="mfg2-ms-s"><i>Scrap</i><b>' + WO_SCRAP + '</b></div>' +
        '<div class="field hidden" id="mfg2-ms-y"><i>Yield</i><b>' + WO_YIELD + '%</b></div>' +
        '<div class="field hidden" id="mfg2-ms-lot"><i>Lot · operator</i><b>C-88 · Ito</b></div>',
        { w: 260, cls: 'card blue hidden' }) +
      I('mfg2-ms-hist', 520, 254, '<span class="chip gray">Historian: time series</span>', { w: 260, cls: 'hidden' }) +
      I('mfg2-ms-side', 520, 290, '<div class="hd">Around the stack</div><div class="mfg-chips">' +
        '<span class="chip purple">PLM</span><span class="chip red">QMS</span><span class="chip amber">WMS</span></div>',
        { w: 260, cls: 'card gray hidden' }) +
      moral('mfg2-ms-moral', 'Plans flow down, facts flow up'),
    steps: [
      { line: msAt('# Shop Floor, MES and the IT Stack', 'Levels from the ISA-95 model'),
        say: 'Factory software is <b>layered</b>. A common reference is the ISA-95 model: level 0 is the machines, level 4 is business planning.',
        run: function (a) { LAYERS.forEach(function (l, k) { a.later(150 * k, function () { a.show('mfg2-ms-l' + k); }); }); }, wait: 3400 },
      { line: msAt('# Level 4: ERP', '- Orders, stock, purchasing, costs (days–weeks)'),
        say: 'At <b>level 4</b>, ERP plans in days and weeks: customer orders, stock, purchasing and costs. It does not see what a machine is doing now.',
        run: function (a) { tone(a, 'mfg2-ms-l0', 'purple'); }, wait: 3600 },
      { line: msAt('# Level 3: MES', '- Dispatch work orders to lines'),
        say: 'ERP releases work order <b>WO-4471</b> for 500 brackets. The <b>MES</b> at level 3 dispatches it to Line 3 and shows operators what to run.',
        run: function (a) { tone(a, 'mfg2-ms-l1', 'blue'); a.show('mfg2-ms-wo'); a.draw('mfg2-ms-dn0'); a.send('mfg2-ms-l0', 'mfg2-ms-l1', 'WO-4471'); }, wait: 3800 },
      { line: msAt('# Levels 2–0: control', '- SCADA / HMI: supervise the process', '- PLC: controls a machine in milliseconds'),
        say: 'Below it, a <b>PLC</b> (level 1) controls each machine in milliseconds, and <b>SCADA / HMI</b> screens (level 2) let people supervise the process.',
        run: function (a) { tone(a, 'mfg2-ms-l2', 'green'); tone(a, 'mfg2-ms-l3', 'amber'); a.draw('mfg2-ms-dn1 mfg2-ms-dn2 mfg2-ms-dn3'); }, wait: 3800 },
      { line: msAt('- Sensors and machines: counts, temperatures, alarms', '- Historian: stores time-series data'),
        say: 'Sensors at <b>level 0</b> send counts, temperatures and alarms upward. A <b>historian</b> stores these time series for analysis.',
        run: function (a) {
          a.draw('mfg2-ms-up3 mfg2-ms-up2 mfg2-ms-up1'); a.show('mfg2-ms-hist');
          a.send('mfg2-ms-l4', 'mfg2-ms-l2', '42 °C');
        }, wait: 3800 },
      { line: msAt('- Track actuals: good, scrap, lots, operators', '- WO-4471: 500 planned, 488 good, 12 scrap (97.6%)'),
        say: 'The MES records what really happened: <b>488 good</b>, 12 scrap, which steel lot and which operator. This link is called <b>genealogy</b>.',
        run: function (a) { a.show('mfg2-ms-g mfg2-ms-s mfg2-ms-y mfg2-ms-lot'); a.flash('mfg2-ms-wo'); }, wait: 4000 },
      { line: msAt('# Around the stack', '- PLM: designs and engineering BOMs', '- QMS: inspections, defects, corrective actions', '- WMS: warehouse stock and locations'),
        say: 'Actuals flow up to ERP to update stock and cost. Around the stack sit <b>PLM</b> (designs, BOMs), <b>QMS</b> (quality) and <b>WMS</b> (warehouse).',
        run: function (a) { a.draw('mfg2-ms-up0'); a.send('mfg2-ms-l1', 'mfg2-ms-l0', '488 ✓', 'ok'); a.show('mfg2-ms-side'); }, wait: 4000 },
      { line: msAt('# Level 4: ERP', '# Level 3: MES', '# Levels 2–0: control'),
        say: 'Each level runs on its own clock: ERP in days, MES in minutes, control in milliseconds. Good integration respects those speeds.',
        run: function (a) { LAYERS.forEach(function (l, k) { a.show('mfg2-ms-c' + k); }); }, wait: 3800 },
      { say: 'Plans flow <b>down</b>, facts flow <b>up</b>.',
        run: function (a) { a.show('mfg2-ms-moral'); }, wait: 3000 }
    ]
  });

  /* ======================= 3. OEE and Factory KPIs ======================= */
  var oeL = [
    '# OEE and Factory KPIs',
    'Line 3, one shift',
    '',
    '# Availability = run time ÷ planned time',
    '- 400 min planned − 40 min down = 360 → 90%',
    '',
    '# Performance = ideal time ÷ run time',
    '- 600 parts × 0.5 min = 300 ÷ 360 → 83.3%',
    '',
    '# Quality = good ÷ total',
    '- 570 ÷ 600 → 95%',
    '',
    '# OEE = A × P × Q',
    '- 90% × 83.3% × 95% = 71.25%',
    '- Check: good × ideal ÷ planned = 285 ÷ 400',
    '',
    '# Six big losses',
    '- Availability: breakdowns, setups and changeovers',
    '- Performance: minor stops, reduced speed',
    '- Quality: defects and rework, start-up scrap',
    '',
    '# Other KPIs',
    '- First-pass yield, scrap rate, on-time delivery, lead time',
    '- 85% OEE is often quoted as world class'
  ];
  var oeAt = MFG.finder(oeL, 'mfg-oee-kpis');
  var PLAN = 400, DOWN = 40, ICT = 0.5, TOTAL = 600, GOOD = 570;
  var RUN = PLAN - DOWN, IDEAL = TOTAL * ICT, GOODT = GOOD * ICT;
  var AV = RUN / PLAN, PF = IDEAL / RUN, QL = GOOD / TOTAL, OEE = AV * PF * QL;
  var p1 = function (v) { return (Math.round(v * 1000) / 10) + '%'; };
  if (RUN !== 360 || IDEAL !== 300 || GOODT !== 285 || p1(AV) !== '90%' || p1(PF) !== '83.3%' || p1(QL) !== '95%' ||
      Math.round(OEE * 10000) !== 7125 || Math.abs(OEE - GOODT / PLAN) > 1e-9) throw new Error('mfg-oee-kpis: data drifted');
  var OB = [['Planned time', PLAN, 'gray'], ['Run time', RUN, 'blue'], ['Ideal time of output', IDEAL, 'purple'], ['Time of good parts', GOODT, 'green']];
  S.push({
    level: 'mid', id: 'mfg-oee-kpis', title: 'OEE and Factory KPIs', pillar: 'KPIs', file: 'oee.md',
    tag: '<b>OEE</b> = availability × performance × quality: how much planned time made good parts at full speed.',
    code: oeL.join('\n'),
    html:
      I('mfg2-oe-bars', 20, 30, '<div class="hd">Line 3 · one shift (minutes)</div>' +
        OB.map(function (b, k) { return MFG.bar('mfg2-oe-b' + k, b[0], b[2], 150); }).join('') +
        '<div class="mfg-chips mfg2-loss" style="margin-top:10px">' +
        '<span class="chip red hidden" id="mfg2-oe-l0">Down 40</span><span class="chip amber hidden" id="mfg2-oe-l1">Speed loss 60</span>' +
        '<span class="chip purple hidden" id="mfg2-oe-l2">Defects 15</span></div>',
        { w: 470, cls: 'card gray hidden' }) +
      I('mfg2-oe-kpi', 510, 30, '<div class="hd">OEE</div>' +
        '<div class="field hidden" id="mfg2-oe-a"><i>Availability</i><b>' + p1(AV) + '</b></div>' +
        '<div class="field hidden" id="mfg2-oe-p"><i>Performance</i><b>' + p1(PF) + '</b></div>' +
        '<div class="field hidden" id="mfg2-oe-q"><i>Quality</i><b>' + p1(QL) + '</b></div>' +
        '<div class="mfg-big hidden" id="mfg2-oe-v">' + (Math.round(OEE * 10000) / 100) + '%</div>' +
        '<div class="mfg-cap hidden" id="mfg2-oe-chk">285 ÷ 400 = 71.25% ✓</div>',
        { w: 270, cls: 'card blue mfg2-oee hidden' }) +
      I('mfg2-oe-six', 20, 222, '<div class="hd">Six big losses</div><div class="mfg2-six">' +
        '<div class="red"><b>Availability</b>Breakdowns · setups and changeovers</div>' +
        '<div class="amber"><b>Performance</b>Minor stops · reduced speed</div>' +
        '<div class="purple"><b>Quality</b>Defects and rework · start-up scrap</div></div>',
        { w: 470, cls: 'card gray hidden' }) +
      I('mfg2-oe-more', 510, 246, '<div class="hd">Other KPIs</div><div class="mfg-chips mfg2-loss">' +
        '<span class="chip green">First-pass yield</span><span class="chip red">Scrap rate</span><span class="chip blue">On-time delivery</span><span class="chip amber">Lead time</span></div>' +
        '<div class="mfg-cap">85%: often quoted as world class</div>',
        { w: 270, cls: 'card gray hidden' }) +
      moral('mfg2-oe-moral', 'OEE shows where planned time turns into lost time'),
    steps: [
      { line: oeAt('# OEE and Factory KPIs', 'Line 3, one shift'),
        say: 'Line 3 has <b>400 minutes</b> of planned production time in a shift. Breaks and planned meetings are already taken out.',
        run: function (a) { a.show('mfg2-oe-bars'); a.css('mfg2-oe-b0-f', 'width', '100%'); a.text('mfg2-oe-b0-v', PLAN + ' min'); }, wait: 3200 },
      { line: oeAt('# Availability = run time ÷ planned time', '- 400 min planned − 40 min down = 360 → 90%'),
        say: 'Breakdowns and changeovers stop the line for 40 minutes. Run time is 360, so <b>availability</b> is 360 ÷ 400 = 90%.',
        run: function (a) {
          a.css('mfg2-oe-b1-f', 'width', MFG.pct(RUN, PLAN)); a.text('mfg2-oe-b1-v', RUN + ' min');
          a.show('mfg2-oe-l0 mfg2-oe-kpi mfg2-oe-a');
        }, wait: 3800 },
      { line: oeAt('# Performance = ideal time ÷ run time', '- 600 parts × 0.5 min = 300 ÷ 360 → 83.3%'),
        say: 'The ideal cycle is 0.5 min, so 600 parts should take 300 minutes; they took 360. <b>Performance</b> is 300 ÷ 360 = 83.3%. Minor stops hide here.',
        run: function (a) {
          a.css('mfg2-oe-b2-f', 'width', MFG.pct(IDEAL, PLAN)); a.text('mfg2-oe-b2-v', IDEAL + ' min');
          a.show('mfg2-oe-l1 mfg2-oe-p');
        }, wait: 4200 },
      { line: oeAt('# Quality = good ÷ total', '- 570 ÷ 600 → 95%'),
        say: '30 of the 600 parts are defective. 570 good ÷ 600 = 95% <b>quality</b>.',
        run: function (a) {
          a.css('mfg2-oe-b3-f', 'width', MFG.pct(GOODT, PLAN)); a.text('mfg2-oe-b3-v', GOODT + ' min');
          a.show('mfg2-oe-l2 mfg2-oe-q');
        }, wait: 3400 },
      { line: oeAt('# OEE = A × P × Q', '- 90% × 83.3% × 95% = 71.25%'),
        say: 'Multiply: 90% × 83.3% × 95% = <b>71.25%</b> OEE. Only about 71% of the planned time made good parts at full speed.',
        run: function (a) { a.show('mfg2-oe-v'); a.flash('mfg2-oe-v'); }, wait: 3800 },
      { line: oeAt('- Check: good × ideal ÷ planned = 285 ÷ 400'),
        say: 'Check: 570 good parts × 0.5 min = 285 minutes of perfect production, and 285 ÷ 400 = <b>71.25%</b>. Same answer.',
        run: function (a) { a.show('mfg2-oe-chk'); tone(a, 'mfg2-oe-kpi', 'green'); }, wait: 3800 },
      { line: oeAt('# Six big losses', '- Availability: breakdowns, setups and changeovers', '- Performance: minor stops, reduced speed', '- Quality: defects and rework, start-up scrap'),
        say: 'The <b>six big losses</b> map to the three factors, so OEE tells the team where to look first.',
        run: function (a) { a.show('mfg2-oe-six'); }, wait: 3600 },
      { line: oeAt('# Other KPIs', '- First-pass yield, scrap rate, on-time delivery, lead time', '- 85% OEE is often quoted as world class'),
        say: 'Plants track more: <b>first-pass yield</b>, scrap rate, on-time delivery and lead time. 85% OEE is often quoted as world class; compare a line with itself over time.',
        run: function (a) { a.show('mfg2-oe-more'); }, wait: 4200 },
      { say: 'OEE shows where planned time turns into <b>lost time</b>.',
        run: function (a) { a.show('mfg2-oe-moral'); }, wait: 3000 }
    ]
  });

  /* ======================= 4. TPS: Just-in-Time, Jidoka and Kanban ======================= */
  var tpL = [
    '# TPS: Just-in-Time, Jidoka and Kanban',
    'Goal: best quality, lowest cost, shortest lead time',
    '',
    '# Takt time = available time ÷ demand',
    '- 450 min ÷ 900 parts = 0.5 min (30 s)',
    '',
    '# Just-in-Time',
    '- Make only what is needed, when it is needed',
    '- Kanban card goes back = make one more box',
    '- 3 cards × 50 parts = at most 150 in between',
    '',
    '# Jidoka',
    '- Stop at the first abnormality',
    '- Andon calls for help; fix the cause',
    '',
    '# Foundation',
    '- Heijunka: level the mix and volume',
    '- Standard work and kaizen (daily improvement)',
    '',
    '# 7 wastes (muda)',
    '- Overproduction, waiting, transport, over-processing',
    '- Inventory, motion, defects'
  ];
  var tpAt = MFG.finder(tpL, 'mfg-tps-lean');
  var AVAIL = 450, DEMAND = 900, CARDS = 3, BOX = 50;
  var TAKT = AVAIL / DEMAND, TAKT_S = TAKT * 60, WIP = CARDS * BOX;
  if (TAKT !== 0.5 || TAKT_S !== 30 || WIP !== 150) throw new Error('mfg-tps-lean: data drifted');
  var tpWires = svg(
    wire('mfg2-tp-f0', 'M520 188 L548 188', { cls: 'mfg-blue' }) + wire('mfg2-tp-f1', 'M652 188 L680 188', { cls: 'mfg-blue' }) +
    wire('mfg2-tp-k0', 'M730 222 L730 244 L460 244 L460 222', { cls: 'dashed mfg-amber' }));
  S.push({
    level: 'mid', id: 'mfg-tps-lean', title: 'TPS: Just-in-Time, Jidoka and Kanban', pillar: 'Lean', file: 'tps.md',
    tag: 'The Toyota Production System: <b>pull</b> to the customer’s pace, <b>stop</b> at problems, improve every day.',
    code: tpL.join('\n'),
    html:
      tpWires +
      I('mfg2-tp-roof', 20, 30, 'Best quality · lowest cost · shortest lead time', { w: 360, cls: 'card amber mfg2-roof hidden' }) +
      I('mfg2-tp-jit', 20, 110, 'Just-in-Time<small>Right part, right time, right amount</small>', { w: 112, h: 120, cls: 'card blue mfg2-pil hidden' }) +
      I('mfg2-tp-ppl', 144, 110, 'People<small>Teamwork and respect</small>', { w: 112, h: 120, cls: 'card gray mfg2-pil hidden' }) +
      I('mfg2-tp-jid', 268, 110, 'Jidoka<small>Stop and fix at the first problem</small>', { w: 112, h: 120, cls: 'card red mfg2-pil hidden' }) +
      I('mfg2-tp-base', 20, 248, 'Heijunka · standard work · kaizen', { w: 360, cls: 'card green mfg2-base hidden' }) +
      I('mfg2-tp-takt', 410, 30, '<div class="hd">Takt time</div>' +
        '<div class="field"><i>450 min ÷ 900 parts</i><b>' + TAKT + ' min = ' + TAKT_S + ' s</b></div>', { w: 370, cls: 'card purple hidden' }) +
      I('mfg2-tp-a', 410, 160, 'Press<small>Makes arms</small>', { w: 110, cls: 'card mfg-node blue hidden' }) +
      I('mfg2-tp-m', 550, 160, 'Store<div class="mfg2-stk" id="mfg2-tp-mv">' + CARDS + ' × ' + BOX + '</div>', { w: 100, cls: 'card mfg-node amber hidden' }) +
      I('mfg2-tp-b', 682, 160, 'Weld<small>Uses arms</small>', { w: 98, cls: 'card mfg-node blue hidden' }) +
      I('mfg2-tp-kc', 560, 233, 'Kanban', { cls: 'mfg-tag amber hidden' }) +
      I('mfg2-tp-andon', 744, 128, '', { cls: 'mfg2-andon green hidden' }) +
      I('mfg2-tp-cap', 410, 262, '<div class="field"><i>At most between press and weld</i><b>' + WIP + ' parts</b></div>', { w: 370, cls: 'hidden amber' }) +
      I('mfg2-tp-waste', 410, 312, '<div class="mfg-chips"><span class="chip red">Overproduction</span><span class="chip red">Waiting</span>' +
        '<span class="chip red">Transport</span><span class="chip red">Over-processing</span><span class="chip red">Inventory</span>' +
        '<span class="chip red">Motion</span><span class="chip red">Defects</span></div>', { w: 370, cls: 'mfg2-loss hidden' }) +
      moral('mfg2-tp-moral', 'Pull to takt, stop at problems, improve every day'),
    steps: [
      { line: tpAt('# TPS: Just-in-Time, Jidoka and Kanban', 'Goal: best quality, lowest cost, shortest lead time'),
        say: 'The <b>Toyota Production System</b> (TPS) aims for the best quality, lowest cost and shortest lead time together. It is often drawn as a house.',
        run: function (a) { a.show('mfg2-tp-roof'); }, wait: 3400 },
      { line: tpAt('# Takt time = available time ÷ demand', '- 450 min ÷ 900 parts = 0.5 min (30 s)'),
        say: 'Start from the customer. <b>Takt time</b> = available time ÷ demand: 450 min ÷ 900 brackets = a part every <b>30 seconds</b>.',
        run: function (a) { a.show('mfg2-tp-takt'); }, wait: 3800 },
      { line: tpAt('# Just-in-Time', '- Make only what is needed, when it is needed'),
        say: 'First pillar, <b>Just-in-Time</b>: make only what is needed, when it is needed, in the amount needed. Each step pulls from the one before.',
        run: function (a) { a.show('mfg2-tp-jit mfg2-tp-a mfg2-tp-m mfg2-tp-b'); a.draw('mfg2-tp-f0 mfg2-tp-f1'); }, wait: 3800 },
      { line: tpAt('- Kanban card goes back = make one more box'),
        say: 'Welding takes a box of arms from the store. The <b>kanban</b> card from that box goes back to the press: the signal to make exactly one more box.',
        run: function (a) {
          a.send('mfg2-tp-m', 'mfg2-tp-b', '50'); a.draw('mfg2-tp-k0'); a.show('mfg2-tp-kc');
          a.later(700, function () { a.send('mfg2-tp-b', 'mfg2-tp-a', 'kanban'); });
        }, wait: 4000 },
      { line: tpAt('- 3 cards × 50 parts = at most 150 in between'),
        say: '3 cards × 50 parts: never more than <b>150</b> arms between the two steps. No card, no production, so overproduction cannot happen.',
        run: function (a) { a.show('mfg2-tp-cap'); a.flash('mfg2-tp-mv'); }, wait: 3800 },
      { line: tpAt('# Jidoka', '- Stop at the first abnormality', '- Andon calls for help; fix the cause'),
        say: 'Second pillar, <b>jidoka</b>: a machine that detects a problem stops itself, and anyone can stop the line. The <b>andon</b> calls for help, so defects do not flow on.',
        run: function (a) { a.show('mfg2-tp-jid mfg2-tp-andon'); tone(a, 'mfg2-tp-andon', 'red'); tone(a, 'mfg2-tp-b', 'red'); }, wait: 4200 },
      { line: tpAt('# Foundation', '- Heijunka: level the mix and volume', '- Standard work and kaizen (daily improvement)'),
        say: 'The base: <b>heijunka</b> (level the mix and volume), <b>standard work</b>, and <b>kaizen</b>, small daily improvements by the people who do the work.',
        run: function (a) { a.show('mfg2-tp-base mfg2-tp-ppl'); tone(a, 'mfg2-tp-andon', 'green'); tone(a, 'mfg2-tp-b', 'blue'); }, wait: 4000 },
      { line: tpAt('# 7 wastes (muda)', '- Overproduction, waiting, transport, over-processing', '- Inventory, motion, defects'),
        say: 'Kaizen hunts the <b>7 wastes</b> (muda). Overproduction is the worst, because it hides all the others.',
        run: function (a) { a.show('mfg2-tp-waste'); }, wait: 3600 },
      { say: 'Pull to <b>takt</b>, stop at problems, improve every day.',
        run: function (a) { a.show('mfg2-tp-moral'); }, wait: 3000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mfg-mps-mrp': {
      facts: [
        ['S&OP', 'Monthly sales and operations planning: agree demand and capacity at family level'],
        ['MPS', 'Finished items per period; the input that MRP explodes'],
        ['Gross → net', 'Net requirement = gross − on hand − scheduled receipts (never below zero)'],
        ['Lot sizing', 'Lot-for-lot, fixed quantity, or minimum / multiple order quantities'],
        ['Lead-time offset', 'Release an order one lead time before it is needed'],
        ['CRP', 'Capacity requirements planning: checks whether work centers can do what MRP planned']
      ],
      pitfalls: [
        'Inventory records that do not match the shelf: MRP orders too much or too little.',
        'Fixed lead times in ERP that no longer match reality.',
        'An MPS that changes every day (“nervous” plans): freeze the near-term weeks.'
      ],
      uses: [
        'Weekly planning run in ERP for a parts maker.',
        'Deciding what to buy from suppliers and when.',
        'Checking whether a customer’s forecast increase is feasible.'
      ],
      interview: [
        { q: 'On hand 1,200, gross 800 and 1,000 in W1 and W2, 600 arriving in W2. What is projected on hand at the end of W2?', a: '1,200 − 800 = 400; 400 + 600 − 1,000 = 0.' },
        { q: 'Why does MRP assume infinite capacity, and what do planners do about it?', a: 'MRP only nets materials; it does not check whether machines can do the work. Planners run capacity checks (CRP or finite scheduling) and level the MPS.' }
      ]
    },
    'mfg-mes-stack': {
      facts: [
        ['ISA-95 / IEC 62264', 'International standard family for integrating enterprise and control systems'],
        ['MES functions', 'Dispatching, data collection, quality, genealogy, performance, labor'],
        ['PLC', 'Industrial computer that runs machine logic in a fast scan cycle'],
        ['SCADA / HMI', 'Supervisory screens, alarms and control for operators'],
        ['Historian', 'Time-series database for process data'],
        ['OPC UA / MQTT', 'Common protocols for getting machine data into IT systems']
      ],
      pitfalls: [
        'Letting ERP talk directly to PLCs: the clocks and failure modes are very different.',
        'Collecting every signal with no question in mind: data swamps, no insight.',
        'Treating MES as an IT project only; operators must find it faster than paper.'
      ],
      uses: [
        'Electronic travelers and work instructions on the line.',
        'Lot genealogy for a customer complaint or recall.',
        'Live OEE dashboards from machine counts.'
      ],
      interview: [
        { q: 'What is the difference between ERP and MES?', a: 'ERP plans the business in days and weeks (orders, stock, cost). MES runs and records execution on the floor in minutes and seconds (dispatch, actuals, quality, genealogy).' },
        { q: 'WO-4471: 500 planned, 488 good. What is the yield?', a: '488 ÷ 500 = 97.6%; 12 parts were scrapped.' }
      ]
    },
    'mfg-oee-kpis': {
      facts: [
        ['Availability', 'Run time ÷ planned production time'],
        ['Performance', '(Ideal cycle time × total count) ÷ run time'],
        ['Quality', 'Good count ÷ total count'],
        ['OEE', 'A × P × Q, or good count × ideal cycle time ÷ planned time'],
        ['TEEP', 'OEE × share of calendar time that is planned: shows hidden capacity'],
        ['First-pass yield', 'Share of parts that are good the first time, with no rework']
      ],
      pitfalls: [
        'Using a slower “standard” cycle time instead of the ideal one: performance looks better than it is.',
        'Comparing OEE across plants with different rules for planned stops.',
        'Chasing the OEE number instead of the biggest loss behind it.'
      ],
      uses: [
        'Daily line meetings: which loss was biggest yesterday?',
        'Deciding between a kaizen project and buying a new machine.',
        'Building a real-time dashboard from MES counts.'
      ],
      interview: [
        { q: 'Planned 400 min, down 40, ideal cycle 0.5 min, 600 made, 570 good. What is OEE?', a: 'A = 360/400 = 90%, P = 300/360 = 83.3%, Q = 570/600 = 95%; OEE = 71.25% (= 285/400).' },
        { q: 'Which OEE factor hides minor stops?', a: 'Performance. Short stops are rarely logged as downtime, so they show up as running slower than the ideal cycle.' }
      ]
    },
    'mfg-tps-lean': {
      facts: [
        ['Takt time', 'Available time ÷ customer demand: the pace to produce at'],
        ['Kanban', 'A card or signal that authorizes production or moving a fixed quantity'],
        ['Jidoka', 'Automation with a human touch: stop at abnormalities'],
        ['Andon', 'Light or board that calls for help when there is a problem'],
        ['Heijunka', 'Leveling volume and product mix over time'],
        ['Muda / mura / muri', 'Waste / unevenness / overburden']
      ],
      pitfalls: [
        'Copying tools (kanban boards, 5S posters) without the thinking: problems are hidden, not solved.',
        'Running kanban with unstable demand and no heijunka: the store empties or overflows.',
        'Punishing people for pulling the andon; then nobody stops the line.'
      ],
      uses: [
        'Sizing a line or cell: how many seconds of work fit in one takt.',
        'Kanban between a press shop and welding, or with a supplier.',
        'Lean ideas in software: WIP limits, stop-the-line on broken builds.'
      ],
      interview: [
        { q: 'Available time is 450 min, demand 900 parts. What is takt time?', a: '450 ÷ 900 = 0.5 min, a part every 30 seconds.' },
        { q: 'Why is overproduction called the worst waste?', a: 'It creates inventory, transport and waiting, uses material and capacity early, and hides problems such as defects and breakdowns behind stock.' }
      ]
    }
  });
})();
