/* Industrial IoT & Smart Factory track: Foundations lessons (level 'core'): why factories connect machines,
 * OT vs IT, the ISA-95 levels, PLCs and ladder logic.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by EXACT text with
 * SMF.finder (it throws if a line is missing), so notes and steps cannot drift apart, also in Japanese.
 * Steps build on each other; a jump replays them with a.instant, so a deep link lands on the same picture.
 * window.SMF holds small helpers shared by every level file of this track (classes smf-*, CSS in core.css).
 * People, companies and figures are fictional examples (Kitaura Kogyo is not a real company). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';

  var SMF = window.SMF = {
    TONES: TONES,
    finder: function (lines, name) {
      return function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = lines.indexOf(arguments[k]);
          if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      };
    },
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    moral: function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    node: function (id, x, y, title, sub, w, t) {
      return I(id, x, y, title + (sub ? '<small>' + sub + '</small>' : ''), { w: w, cls: 'card smf-node ' + (t || 'blue') + ' hidden' });
    },
    bar: function (id, label, t, lw) {
      return '<div class="smf-brow" id="' + id + '"' + (lw ? ' style="--lw:' + lw + 'px"' : '') + '><span>' + label + '</span>' +
        '<div class="smf-btr"><i class="smf-bf ' + (t || 'blue') + '" id="' + id + '-f"></i></div><b id="' + id + '-v"></b></div>';
    },
    pct: function (v, d) { return (v * 100).toFixed(d === undefined ? 1 : d) + '%'; },
    yen: function (n) { return '¥' + n.toLocaleString('en-US'); },
    mil: function (n) { return '¥' + (n / 1e6).toFixed(1) + 'M'; },
    num: function (n) { return n.toLocaleString('en-US'); },
    near: function (a, b) { return Math.abs(a - b) < 1e-9; }
  };
  var tone = SMF.tone, moral = SMF.moral, node = SMF.node, mil = SMF.mil, num = SMF.num, near = SMF.near;

  var S = [];

  /* ======================= 1. Why Factories Connect Their Machines ======================= */
  var wyL = [
    '# Why Factories Connect Their Machines',
    'Kitaura Kogyo runs 40 machines, and nobody sees them live',
    '',
    '# The data value chain',
    '- Sense → connect → store → analyze → act',
    '- Value appears only at "act": someone changes something',
    '',
    '# The business case (example figures)',
    '- Unplanned stops: 12 h a month × ¥400,000 an hour = ¥4.8M',
    '- Live monitoring cuts stops by 25%: ¥1.2M a month saved',
    '- Running cost ¥0.4M a month: net ¥0.8M a month',
    '- Set-up ¥9.6M ÷ ¥0.8M = payback in 12 months',
    '',
    '# Who sells what',
    '- Automation vendors: PLCs, sensors, SCADA',
    '- Machine builders: connected machines, remote service',
    '- System integrators (SIers): design and wiring it together',
    '- Cloud and software firms: platforms, analytics, subscriptions',
    '',
    '# Key terms',
    '- IIoT, OT, edge, historian, OEE, downtime'
  ];
  var wyAt = SMF.finder(wyL, 'smf-why-iiot');
  var STOP_H = 12, RATE = 400000, CUT = 0.25, RUNC = 400000, SETUP = 9600000;
  var LOSS = STOP_H * RATE, SAVE = LOSS * CUT, NET = SAVE - RUNC, PAYBACK = SETUP / NET;
  if (LOSS !== 4800000 || SAVE !== 1200000 || NET !== 800000 || PAYBACK !== 12) throw new Error('smf-why-iiot: data drifted');
  var CHAIN = [['Sense', 'Sensors, PLC signals'], ['Connect', 'Gateway, network'], ['Store', 'Historian, cloud'],
    ['Analyze', 'Dashboards, models'], ['Act', 'Someone changes something']];
  var wyRow = function (k, label) {
    return '<div class="field hidden" id="smf1-r' + k + '"><i>' + label + '</i><b id="smf1-v' + k + '"></b></div>';
  };
  var dots = ''; for (var d = 0; d < 40; d++) dots += '<i></i>';
  S.push({
    level: 'core', id: 'smf-why-iiot', title: 'Why Factories Connect Their Machines', pillar: 'Business', file: 'why-iiot.md',
    tag: 'Machine data earns money only when someone <b>acts</b> on it; the business case is avoided downtime.',
    code: wyL.join('\n'),
    html:
      svg([0, 1, 2, 3].map(function (k) {
        var x = 20 + k * 156 + 132;
        return wire('smf1-w' + k, 'M' + x + ' 52 L' + (x + 22) + ' 52', { cls: 'smf-blue', marker: 'm-arrow' });
      }).join('')) +
      CHAIN.map(function (c, k) { return node('smf1-c' + k, 20 + k * 156, 20, c[0], c[1], 132, 'blue'); }).join('') +
      I('smf1-plant', 20, 110, '<div class="hd">Kitaura Kogyo · 40 machines</div><div class="smf1-grid" id="smf1-grid">' + dots + '</div>' +
        '<div class="field"><i>Live data</i><b id="smf1-live">none</b></div>', { w: 240, cls: 'card gray hidden' }) +
      I('smf1-case', 280, 110, '<div class="hd">Business case (example figures)</div>' +
        wyRow(0, 'Stops: 12 h × ¥400,000') + wyRow(1, 'Monitoring cuts stops 25%') + wyRow(2, 'Running cost') +
        wyRow(3, 'Net per month') + wyRow(4, 'Payback on ¥9.6M'), { w: 290, cls: 'card amber hidden' }) +
      I('smf1-sell', 590, 110, '<div class="hd">Who sells what</div><div class="smf-chips">' +
        '<span class="chip blue">Automation vendors</span><span class="chip blue">Machine builders</span>' +
        '<span class="chip purple">System integrators</span><span class="chip green">Cloud and software</span></div>', { w: 190, cls: 'card purple hidden' }) +
      I('smf1-terms', 20, 336, '<div class="smf-chips"><span class="chip">IIoT</span><span class="chip">OT</span><span class="chip">Edge</span>' +
        '<span class="chip">Historian</span><span class="chip">OEE</span><span class="chip">Downtime</span></div>', { w: 760, cls: 'hidden' }) +
      moral('smf1-moral', 'Data pays only when someone acts on it'),
    steps: [
      { line: wyAt('# Why Factories Connect Their Machines', 'Kitaura Kogyo runs 40 machines, and nobody sees them live'),
        say: 'Kitaura Kogyo, a fictional parts maker, runs <b>40 machines</b>. Today nobody can see what they are doing until someone walks over.',
        run: function (a) { a.show('smf1-plant'); }, wait: 3400 },
      { line: wyAt('# The data value chain', '- Sense → connect → store → analyze → act'),
        say: 'Industrial IoT (<b>IIoT</b>) is a chain: sense the machine, connect it, store the data, analyze it, act on it.',
        run: function (a) {
          [0, 1, 2, 3, 4].forEach(function (k) { a.later(160 * k, function () { a.show('smf1-c' + k); }); });
          a.later(800, function () { a.draw('smf1-w0 smf1-w1 smf1-w2 smf1-w3'); });
          a.add('smf1-grid', 'smf1-on'); a.text('smf1-live', '40 of 40');
        }, wait: 3600 },
      { line: wyAt('- Value appears only at "act": someone changes something'),
        say: 'The first four links only cost money. Value appears at <b>act</b>: a fixed machine, a changed setting, a planned repair.',
        run: function (a) { tone(a, 'smf1-c4', 'green'); a.flash('smf1-c4'); a.rm('smf1-grid', 'smf1-on'); a.add('smf1-grid', 'smf1-act'); }, wait: 3600 },
      { line: wyAt('# The business case (example figures)', '- Unplanned stops: 12 h a month × ¥400,000 an hour = ¥4.8M'),
        say: 'Live data shows the red machines. Unplanned stops cost <b>12 h a month</b> at ¥400,000 an hour of lost output: <b>¥4.8M</b> a month.',
        run: function (a) { a.show('smf1-case smf1-r0'); a.text('smf1-v0', mil(LOSS)); }, wait: 3800 },
      { line: wyAt('- Live monitoring cuts stops by 25%: ¥1.2M a month saved', '- Running cost ¥0.4M a month: net ¥0.8M a month'),
        say: 'Fast alerts cut stops by <b>25%</b>: ¥1.2M saved. Licences and support cost ¥0.4M, so the net gain is <b>¥0.8M</b> a month.',
        run: function (a) {
          a.show('smf1-r1 smf1-r2 smf1-r3');
          a.text('smf1-v1', mil(SAVE)); a.text('smf1-v2', '−' + mil(RUNC)); a.text('smf1-v3', mil(NET));
        }, wait: 4000 },
      { line: wyAt('- Set-up ¥9.6M ÷ ¥0.8M = payback in 12 months'),
        say: 'Sensors, gateways and integration cost ¥9.6M once. At ¥0.8M a month, it pays back in <b>12 months</b>.',
        run: function (a) { a.show('smf1-r4'); a.text('smf1-v4', PAYBACK + ' months'); a.flash('smf1-r4'); }, wait: 3600 },
      { line: wyAt('# Who sells what', '- Automation vendors: PLCs, sensors, SCADA', '- Machine builders: connected machines, remote service'),
        say: 'On the other side, <b>vendors</b> sell PLCs and sensors, and machine builders sell connected machines and remote service.',
        run: function (a) { a.show('smf1-sell'); }, wait: 3400 },
      { line: wyAt('- System integrators (SIers): design and wiring it together', '- Cloud and software firms: platforms, analytics, subscriptions'),
        say: '<b>System integrators</b> design and wire it all together; cloud and software firms sell platforms and subscriptions.',
        run: function (a) { a.flash('smf1-sell'); }, wait: 3400 },
      { line: wyAt('# Key terms', '- IIoT, OT, edge, historian, OEE, downtime'),
        say: 'The words you will hear in this track: <b>OT</b>, edge, historian, OEE and downtime. Each one gets its own lesson.',
        run: function (a) { a.show('smf1-terms'); }, wait: 3200 },
      { line: wyAt('- Value appears only at "act": someone changes something'),
        say: 'Start every IIoT idea from the <b>action</b> it enables, then work back to the data you need.',
        run: function (a) { a.show('smf1-moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 2. OT and IT: Two Different Worlds ======================= */
  var otL = [
    '# OT and IT: Two Different Worlds',
    'OT runs machines; IT runs information',
    '',
    '# What comes first',
    '- IT: confidentiality → integrity → availability',
    '- OT: safety and availability → integrity → confidentiality',
    '',
    '# How long things live',
    '- Office PC: replaced every 4–5 years',
    '- PLC or control system: often runs 15–25 years',
    '',
    '# Change and patching',
    '- IT: patch monthly, reboot at night',
    '- OT: patch at a planned shutdown, after the vendor approves',
    '- An automatic update that reboots an HMI mid-shift stops the line',
    '',
    '# Timing',
    '- IT: a 2-second delay is annoying',
    '- OT: a 20 ms delay can scrap a part or trip a line',
    '',
    '# Who owns it',
    '- IT department vs plant engineering',
    '- IIoT projects fail when the two do not talk'
  ];
  var otAt = SMF.finder(otL, 'smf-ot-vs-it');
  var LIFE_IT = 5, LIFE_OT = 25;
  if (LIFE_IT / LIFE_OT !== 0.2) throw new Error('smf-ot-vs-it: data drifted');
  var otRow = function (side, k, label, value, extra) {
    return '<div class="smf2-row hidden" id="smf2-' + side + '-r' + k + '"><i>' + label + '</i><b>' + value + '</b>' + (extra || '') + '</div>';
  };
  var lifeBar = function (side) { return '<div class="smf-btr"><i class="smf-bf ' + (side === 'it' ? 'blue' : 'amber') + '" id="smf2-' + side + '-life"></i></div>'; };
  S.push({
    level: 'core', id: 'smf-ot-vs-it', title: 'OT and IT: Two Different Worlds', pillar: 'Foundations', file: 'ot-vs-it.md',
    tag: 'Operational technology (OT) puts <b>safety and uptime</b> first; IT puts data protection first. IIoT joins the two.',
    code: otL.join('\n'),
    html:
      svg(wire('smf2-wl', 'M200 288 L300 318', { cls: 'smf-blue' }) + wire('smf2-wr', 'M600 288 L500 318', { cls: 'smf-amber' })) +
      I('smf2-it', 20, 14, '<div class="hd">IT · information</div>' +
        otRow('it', 0, 'Priority', 'Confidentiality first: C → I → A') +
        otRow('it', 1, 'Lifetime', '4–5 years', lifeBar('it')) +
        otRow('it', 2, 'Patching', 'Monthly, reboot at night') +
        otRow('it', 3, 'Timing', '2 s delay: annoying') +
        otRow('it', 4, 'Owner', 'IT department'), { w: 360, cls: 'card blue hidden' }) +
      I('smf2-ot', 420, 14, '<div class="hd">OT · machines</div>' +
        otRow('ot', 0, 'Priority', 'Safety and availability first: A → I → C') +
        otRow('ot', 1, 'Lifetime', '15–25 years', lifeBar('ot')) +
        otRow('ot', 2, 'Patching', 'At a planned shutdown, vendor-approved') +
        otRow('ot', 3, 'Timing', '20 ms delay: scrap or a tripped line') +
        otRow('ot', 4, 'Owner', 'Plant engineering'), { w: 360, cls: 'card amber hidden' }) +
      I('smf2-vs', 383, 140, 'vs', { w: 34, cls: 'smf2-vs hidden' }) +
      I('smf2-boom', 440, 250, '<b>HMI rebooting for an update…</b> Line 2 stopped', { w: 320, cls: 'card red smf-txt hidden' }) +
      I('smf2-bridge', 220, 318, '<div class="hd">IIoT project</div><div class="smf-txt">IT and plant engineering at one table</div>', { w: 360, cls: 'card green hidden' }) +
      moral('smf2-moral', 'Same cables, different priorities'),
    steps: [
      { line: otAt('# OT and IT: Two Different Worlds', 'OT runs machines; IT runs information'),
        say: '<b>OT</b> (operational technology) is the hardware and software that runs machines. <b>IT</b> runs information: mail, ERP, files.',
        run: function (a) { a.show('smf2-it smf2-ot smf2-vs'); }, wait: 3400 },
      { line: otAt('# What comes first', '- IT: confidentiality → integrity → availability', '- OT: safety and availability → integrity → confidentiality'),
        say: 'IT protects data first. In OT, a stopped line or an injured worker is the worst case, so <b>safety and availability</b> come first.',
        run: function (a) { a.show('smf2-it-r0 smf2-ot-r0'); a.flash('smf2-ot-r0'); }, wait: 3800 },
      { line: otAt('# How long things live', '- Office PC: replaced every 4–5 years', '- PLC or control system: often runs 15–25 years'),
        say: 'An office PC lives about <b>5 years</b>. A PLC often runs <b>15–25 years</b>, so plants still use systems older than their newest engineers.',
        run: function (a) {
          a.show('smf2-it-r1 smf2-ot-r1');
          a.css('smf2-it-life', 'width', (LIFE_IT / LIFE_OT * 100) + '%'); a.css('smf2-ot-life', 'width', '100%');
        }, wait: 3800 },
      { line: otAt('# Change and patching', '- IT: patch monthly, reboot at night', '- OT: patch at a planned shutdown, after the vendor approves'),
        say: 'IT patches every month. OT waits for a <b>planned shutdown</b> and the machine vendor’s approval, because a patch can change how the line behaves.',
        run: function (a) { a.show('smf2-it-r2 smf2-ot-r2'); }, wait: 3800 },
      { line: otAt('- An automatic update that reboots an HMI mid-shift stops the line'),
        say: 'Apply IT habits to OT and this happens: an automatic update <b>reboots the operator screen</b> mid-shift and the line stops.',
        run: function (a) { a.show('smf2-boom'); a.send('smf2-it', 'smf2-boom', 'update', 'bad'); a.add('smf2-ot', 'red'); }, wait: 3800 },
      { line: otAt('# Timing', '- IT: a 2-second delay is annoying', '- OT: a 20 ms delay can scrap a part or trip a line'),
        say: 'Timing differs too. A slow web page is annoying; a <b>20 ms</b> delay in a press can scrap a part or trip a safety stop.',
        run: function (a) { a.hide('smf2-boom'); a.rm('smf2-ot', 'red'); a.show('smf2-it-r3 smf2-ot-r3'); }, wait: 3800 },
      { line: otAt('# Who owns it', '- IT department vs plant engineering'),
        say: 'Two teams own the two worlds: the <b>IT department</b> and <b>plant engineering</b>. They often report to different managers.',
        run: function (a) { a.show('smf2-it-r4 smf2-ot-r4'); }, wait: 3400 },
      { line: otAt('- IIoT projects fail when the two do not talk'),
        say: 'IIoT moves machine data into IT systems, so it needs <b>both teams</b> from day one. Most failed projects skipped this.',
        run: function (a) { a.show('smf2-bridge'); a.draw('smf2-wl smf2-wr'); }, wait: 3600 },
      { line: otAt('# What comes first', '- OT: safety and availability → integrity → confidentiality'),
        say: 'Remember the order: in the plant, <b>keep it safe and running</b> first; protect the data without stopping the line.',
        run: function (a) { a.show('smf2-moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 3. The ISA-95 Levels ======================= */
  var isL = [
    '# The ISA-95 Levels: From Sensor to ERP',
    'One order for 600 housings travels down; data travels up',
    '',
    '# Level 0: the process',
    '- Sensors and actuators: temperature, pressure, motors',
    '# Level 1: control',
    '- PLC reads sensors and drives actuators every 10 ms',
    '# Level 2: supervision',
    '- SCADA / HMI: screens, alarms, set points (seconds)',
    '# Level 3: operations',
    '- MES: work orders, counts, quality (minutes to hours)',
    '# Level 4: business',
    '- ERP: orders, stock, cost (days to weeks)',
    '',
    '# Down and up',
    '- Down: ERP order → MES work order → recipe → PLC set point',
    '- Up: 10 signals × 10 a second = 8,640,000 readings a day',
    '- ERP needs one line: "600 made, 6 scrapped"',
    '',
    '# Why it matters for IIoT',
    '- Each level has its own speed, data and owner',
    '- The joins between levels are where projects get stuck'
  ];
  var isAt = SMF.finder(isL, 'smf-isa95');
  var SIG = 10, HZ = 10, DAY = 86400, READS = SIG * HZ * DAY;
  if (READS !== 8640000) throw new Error('smf-isa95: data drifted');
  var LV = [
    ['Level 0 · Process', 'Sensors, actuators, motors', 'live', 'gray', 580],
    ['Level 1 · Control', 'PLC: read, decide, drive', '10 ms', 'blue', 520],
    ['Level 2 · Supervision', 'SCADA / HMI: screens, alarms', 'seconds', 'purple', 440],
    ['Level 3 · Operations', 'MES: work orders, counts', 'min–hours', 'amber', 360],
    ['Level 4 · Business', 'ERP: orders, stock, cost', 'days', 'green', 290]
  ];
  var lvY = function (k) { return 272 - k * 63; };
  S.push({
    level: 'core', id: 'smf-isa95', title: 'The ISA-95 Levels: From Sensor to ERP', pillar: 'Architecture', file: 'isa95.md',
    tag: 'Factory systems stack in <b>levels</b>: each one is slower, sees less detail and serves a different owner.',
    code: isL.join('\n'),
    html:
      svg([0, 1, 2, 3].map(function (k) {
        var y = lvY(k) - 5;
        return wire('smf3-s' + k, 'M30 ' + y + ' L570 ' + y, { cls: 'smf-red smf-dash hidden' });
      }).join('')) +
      LV.map(function (l, k) {
        return I('smf3-l' + k, 300 - l[4] / 2, lvY(k), '<b>' + l[0] + '</b><span>' + l[1] + '</span><em>' + l[2] + '</em>',
          { w: l[4], h: 54, cls: 'card smf3-lv ' + l[3] + ' hidden' });
      }).join('') +
      I('smf3-down', 605, 20, '<div class="hd">Down: a plan</div><ul class="smf3-list"><li>ERP order: 600</li><li>MES work order</li><li>Recipe</li><li>PLC set point</li></ul>',
        { w: 180, cls: 'card green hidden' }) +
      I('smf3-up', 605, 168, '<div class="hd">Up: the facts</div><div class="smf-txt">Readings a day at levels 0–1</div>' +
        '<div class="smf-big" id="smf3-reads" style="--c:var(--blue);font-size:21px">0</div><div class="smf-txt">ERP needs: <b>600 made, 6 scrapped</b></div>',
        { w: 180, cls: 'card blue hidden' }) +
      moral('smf3-moral', 'Each level has its own speed, data and owner'),
    steps: [
      { line: isAt('# The ISA-95 Levels: From Sensor to ERP', '# Level 0: the process', '- Sensors and actuators: temperature, pressure, motors'),
        say: 'ISA-95 is a standard model of factory systems in <b>levels</b>. Level 0 is the physical process: sensors, valves and motors.',
        run: function (a) { a.show('smf3-l0'); }, wait: 3600 },
      { line: isAt('# Level 1: control', '- PLC reads sensors and drives actuators every 10 ms'),
        say: 'Level 1 is <b>control</b>: a PLC reads the sensors and drives the motors, every 10 milliseconds, day and night.',
        run: function (a) { a.show('smf3-l1'); }, wait: 3400 },
      { line: isAt('# Level 2: supervision', '- SCADA / HMI: screens, alarms, set points (seconds)'),
        say: 'Level 2 is <b>supervision</b>: SCADA and HMI screens where operators watch alarms and change set points in seconds.',
        run: function (a) { a.show('smf3-l2'); }, wait: 3400 },
      { line: isAt('# Level 3: operations', '- MES: work orders, counts, quality (minutes to hours)'),
        say: 'Level 3 is <b>operations</b>: the MES dispatches work orders and records counts and quality, in minutes to hours.',
        run: function (a) { a.show('smf3-l3'); }, wait: 3400 },
      { line: isAt('# Level 4: business', '- ERP: orders, stock, cost (days to weeks)'),
        say: 'Level 4 is the <b>business</b>: ERP plans orders, stock and cost over days and weeks.',
        run: function (a) { a.show('smf3-l4'); }, wait: 3200 },
      { line: isAt('# Down and up', '- Down: ERP order → MES work order → recipe → PLC set point'),
        say: 'A plan travels <b>down</b>: an ERP order for 600 housings becomes a work order, a recipe, then a set point in the PLC.',
        run: function (a) {
          a.show('smf3-down');
          a.send('smf3-l4', 'smf3-l3', 'order', 'ok');
          a.later(700, function () { a.send('smf3-l3', 'smf3-l2', 'work order', 'ok'); });
          a.later(1400, function () { a.send('smf3-l2', 'smf3-l1', 'set point', 'ok'); });
        }, wait: 3800 },
      { line: isAt('- Up: 10 signals × 10 a second = 8,640,000 readings a day', '- ERP needs one line: "600 made, 6 scrapped"'),
        say: 'Facts travel <b>up</b>, and shrink. Ten signals read 10 times a second make <b>8.64M</b> readings a day; ERP needs one line.',
        run: function (a) {
          a.show('smf3-up'); a.set('smf3-reads', num(READS));
          a.send('smf3-l0', 'smf3-l2', 'raw', '');
          a.later(700, function () { a.send('smf3-l2', 'smf3-l4', '600 made', ''); });
        }, wait: 4000 },
      { line: isAt('# Why it matters for IIoT', '- Each level has its own speed, data and owner', '- The joins between levels are where projects get stuck'),
        say: 'Every <b>join</b> between levels is an interface, a protocol and two owners. That is where IIoT projects usually get stuck.',
        run: function (a) { a.show('smf3-s0 smf3-s1 smf3-s2 smf3-s3'); a.draw('smf3-s0 smf3-s1 smf3-s2 smf3-s3'); }, wait: 3800 },
      { line: isAt('- Each level has its own speed, data and owner'),
        say: 'When someone says “connect the factory”, ask <b>which levels</b>, and which joins, they mean.',
        run: function (a) { a.show('smf3-moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 4. PLCs and Ladder Logic ======================= */
  var plL = [
    '# PLCs and Ladder Logic',
    'A conveyor with a Start button, a Stop button and a guard door',
    '',
    '# The scan cycle',
    '- 1. Read all inputs into memory',
    '- 2. Run the program from top to bottom',
    '- 3. Write all outputs',
    '- Repeat every few milliseconds, forever',
    '',
    '# A ladder rung reads like a circuit',
    '- Contacts on the left are conditions; the coil on the right is the result',
    '- Motor = (Start OR Motor) AND NOT Stop AND Door closed',
    '',
    '# Seal-in (latch)',
    '- Release Start and the motor stays on: its own contact holds the rung',
    '',
    '# Interlock',
    '- Door opens → the rung breaks → the motor stops at the next scan',
    '- Real safety also uses certified safety relays or safety PLCs',
    '',
    '# Why IIoT people should care',
    '- PLC inputs, outputs and counters are the raw material of IIoT'
  ];
  var plAt = SMF.finder(plL, 'smf-plc-ladder');
  /* the rung, evaluated from fixed input states: motor = (start || motor) && !stop && door */
  var rung = function (st, prev) { return (st.start || prev) && !st.stop && st.door; };
  var SEQ = [{ start: 1, stop: 0, door: 1 }, { start: 0, stop: 0, door: 1 }, { start: 0, stop: 0, door: 0 }];
  var M1 = rung(SEQ[0], false), M2 = rung(SEQ[1], M1), M3 = rung(SEQ[2], M2);
  if (!M1 || !M2 || M3) throw new Error('smf-plc-ladder: rung logic drifted');
  var RY = 110, BY = 190;
  var ct = function (id, x, y, sym, name) { return I(id, x, y - 24, sym + '<small>' + name + '</small>', { w: 70, h: 48, cls: 'card smf4-ct gray hidden' }); };
  var rungW = [['smf4-w0', 'M40 ' + RY + ' L90 ' + RY], ['smf4-w1', 'M160 ' + RY + ' L190 ' + RY], ['smf4-w2', 'M260 ' + RY + ' L290 ' + RY],
    ['smf4-w3', 'M360 ' + RY + ' L390 ' + RY], ['smf4-w4', 'M460 ' + RY + ' L490 ' + RY],
    ['smf4-b0', 'M65 ' + RY + ' L65 ' + BY + ' L90 ' + BY], ['smf4-b1', 'M160 ' + BY + ' L175 ' + BY + ' L175 ' + RY]];
  var ioRow = function (k, label) { return '<div class="field"><i>' + label + '</i><b class="smf-0" id="smf4-io' + k + '">0</b></div>'; };
  var setIO = function (a, vals) {
    vals.forEach(function (v, k) { a.text('smf4-io' + k, String(v)); a.rm('smf4-io' + k, 'smf-0 smf-1'); a.add('smf4-io' + k, v ? 'smf-1' : 'smf-0'); });
  };
  var wires = function (a, ids, t) { a.rm(ids, 'smf-gray smf-green smf-red'); a.add(ids, 'smf-' + t); };
  var ALLW = 'smf4-w0 smf4-w1 smf4-w2 smf4-w3 smf4-w4 smf4-b0 smf4-b1';
  S.push({
    level: 'core', id: 'smf-plc-ladder', title: 'PLCs and Ladder Logic', pillar: 'Control', file: 'plc-ladder.md',
    tag: 'A PLC runs a tiny program in an endless <b>scan cycle</b>; ladder logic writes it as contacts and coils.',
    code: plL.join('\n'),
    html:
      svg(wire('smf4-rl', 'M40 50 L40 236', { cls: 'smf-gray' }) + wire('smf4-rr', 'M490 50 L490 236', { cls: 'smf-gray' }) +
        rungW.map(function (w) { return wire(w[0], w[1], { cls: 'smf-gray' }); }).join('')) +
      I('smf4-lbl', 40, 18, 'Ladder rung · conveyor M1', { w: 450, cls: 'smf-cap hidden' }) +
      ct('smf4-start', 90, RY, '| |', 'Start') + ct('smf4-stop', 190, RY, '|/|', 'Stop') + ct('smf4-door', 290, RY, '| |', 'Door') +
      ct('smf4-coil', 390, RY, '( )', 'Motor') + ct('smf4-seal', 90, BY, '| |', 'Motor') +
      I('smf4-scan', 530, 14, '<div class="hd">Scan cycle · every 5 ms</div>' +
        '<div class="smf4-step" id="smf4-s0">1 · Read inputs</div><div class="smf4-step" id="smf4-s1">2 · Run program</div>' +
        '<div class="smf4-step" id="smf4-s2">3 · Write outputs</div>', { w: 250, cls: 'card blue hidden' }) +
      I('smf4-io', 530, 176, '<div class="hd">I/O memory</div>' + ioRow(0, 'Start button') + ioRow(1, 'Stop button') +
        ioRow(2, 'Door closed') + ioRow(3, 'Motor M1'), { w: 250, cls: 'card gray smf4-io hidden' }) +
      I('smf4-safe', 20, 254, '<b>Safety:</b> a guard door also cuts power through a certified safety relay or safety PLC, not only through ordinary logic.',
        { w: 490, cls: 'card amber smf-txt hidden' }) +
      I('smf4-iiot', 20, 330, '<div class="smf-chips"><span class="chip blue">Motor running</span><span class="chip blue">Door alarms</span>' +
        '<span class="chip blue">Part counter</span><span class="chip green">→ IIoT gateway</span></div>', { w: 490, cls: 'hidden' }) +
      moral('smf4-moral', 'Read, decide, write, repeat: the PLC loop'),
    steps: [
      { line: plAt('# PLCs and Ladder Logic', 'A conveyor with a Start button, a Stop button and a guard door'),
        say: 'A <b>PLC</b> (programmable logic controller) is a rugged computer that controls one machine. Ours runs a conveyor.',
        run: function (a) { a.show('smf4-lbl smf4-io'); a.draw('smf4-rl smf4-rr'); setIO(a, [0, 0, 1, 0]); }, wait: 3400 },
      { line: plAt('# The scan cycle', '- 1. Read all inputs into memory', '- 2. Run the program from top to bottom', '- 3. Write all outputs', '- Repeat every few milliseconds, forever'),
        say: 'It works in a <b>scan cycle</b>: read every input, run the program top to bottom, write every output. Then again, every few ms.',
        run: function (a) {
          a.show('smf4-scan');
          [0, 1, 2].forEach(function (k) { a.later(500 * k, function () { a.rm('smf4-s0 smf4-s1 smf4-s2', 'smf-hot'); a.add('smf4-s' + k, 'smf-hot'); }); });
          a.later(1600, function () { a.rm('smf4-s0 smf4-s1 smf4-s2', 'smf-hot'); });
        }, wait: 3800 },
      { line: plAt('# A ladder rung reads like a circuit', '- Contacts on the left are conditions; the coil on the right is the result', '- Motor = (Start OR Motor) AND NOT Stop AND Door closed'),
        say: 'Ladder logic draws the program like a circuit. Power flows left to right through <b>contacts</b> (conditions) to a <b>coil</b> (the result).',
        run: function (a) {
          a.show('smf4-start smf4-stop smf4-door smf4-coil smf4-seal'); a.draw(ALLW);
          tone(a, 'smf4-door', 'green');
        }, wait: 4000 },
      { line: plAt('- Motor = (Start OR Motor) AND NOT Stop AND Door closed'),
        say: 'Press <b>Start</b>. The next scan reads 1, power flows through Start, Stop (not pressed) and Door (closed): the motor coil turns on.',
        run: function (a) {
          setIO(a, [1, 0, 1, 1]); tone(a, 'smf4-start smf4-stop smf4-door smf4-coil smf4-seal', 'green');
          wires(a, 'smf4-w0 smf4-w1 smf4-w2 smf4-w3 smf4-w4 smf4-b0 smf4-b1', 'green');
        }, wait: 4000 },
      { line: plAt('# Seal-in (latch)', '- Release Start and the motor stays on: its own contact holds the rung'),
        say: 'Let go of Start. The motor’s own contact on the lower branch keeps power flowing: a <b>seal-in</b>, so the motor stays on.',
        run: function (a) { setIO(a, [0, 0, 1, 1]); tone(a, 'smf4-start', 'gray'); a.flash('smf4-seal'); }, wait: 3800 },
      { line: plAt('# Interlock', '- Door opens → the rung breaks → the motor stops at the next scan'),
        say: 'Someone opens the guard door. The Door contact opens, the rung breaks, and the motor stops at the <b>next scan</b>, within milliseconds.',
        run: function (a) {
          setIO(a, [0, 0, 0, 0]); tone(a, 'smf4-door', 'red'); tone(a, 'smf4-coil smf4-seal smf4-stop', 'gray');
          wires(a, ALLW, 'gray'); wires(a, 'smf4-w0 smf4-w1 smf4-w2', 'red');
        }, wait: 3800 },
      { line: plAt('- Real safety also uses certified safety relays or safety PLCs'),
        say: 'Ordinary logic is not enough to protect people. Real guards also cut power through <b>certified safety</b> relays or safety PLCs.',
        run: function (a) { a.show('smf4-safe'); }, wait: 3600 },
      { line: plAt('# Why IIoT people should care', '- PLC inputs, outputs and counters are the raw material of IIoT'),
        say: 'Every one of these bits is data: motor running, door alarms, part counts. They are the <b>raw material</b> of IIoT.',
        run: function (a) { a.show('smf4-iiot'); a.send('smf4-io', 'smf4-iiot', 'tags', 'ok'); }, wait: 3600 },
      { line: plAt('- Repeat every few milliseconds, forever'),
        say: 'You do not need to write PLC code, but knowing the <b>scan cycle</b> explains where machine data comes from.',
        run: function (a) { a.show('smf4-moral'); }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'smf-why-iiot': {
      facts: [
        ['IIoT', 'Industrial Internet of Things: sensors and machines connected so their data can be used'],
        ['Smart factory', 'A plant that uses live data to run, fix and improve itself; a direction, not a product'],
        ['Downtime cost', 'Lost margin per hour of a stopped line; the usual basis of an IIoT business case'],
        ['Payback period', 'One-off cost ÷ net monthly gain; here ¥9.6M ÷ ¥0.8M = 12 months'],
        ['Industry 4.0', 'A German name for the same wave of connected, data-driven manufacturing']
      ],
      pitfalls: [
        'Starting from “collect all the data” instead of a decision or action the data will improve.',
        'Counting the savings but forgetting running costs: licences, support, network and people.',
        'A dashboard nobody is responsible for reacting to: the chain stops before “act”.'
      ],
      uses: [
        'Alerting maintenance when a machine stops, instead of waiting for the operator to call.',
        'Machine builders selling remote monitoring as a monthly service.',
        'Comparing plants on the same measures before choosing where to invest.'
      ],
      interview: [
        { q: 'A plant manager asks whether IIoT is worth it. What do you ask first?', a: 'Which losses hurt most (stops, scrap, energy), what an hour of downtime costs, and who would act on an alert. Then size the saving, subtract running costs and compute payback.' },
        { q: 'Who earns money in an IIoT project?', a: 'Automation vendors (hardware), machine builders (connected machines and service), system integrators (design and integration) and software firms (platforms and subscriptions). The plant earns through fewer losses.' }
      ]
    },
    'smf-ot-vs-it': {
      facts: [
        ['OT', 'Operational technology: PLCs, SCADA, HMIs, drives, robots and the networks between them'],
        ['CIA triad', 'Confidentiality, integrity, availability; OT reverses the usual IT order'],
        ['HMI', 'Human-machine interface: the operator screen next to a machine or line'],
        ['Brownfield', 'An existing plant with old equipment, as opposed to a new (greenfield) one'],
        ['IT/OT convergence', 'Connecting plant systems to IT systems so data can flow between them']
      ],
      pitfalls: [
        'Running an IT vulnerability scan on a live OT network: some old devices crash under scans.',
        'Pushing standard IT patch policies to HMIs and engineering PCs.',
        'Assuming an old system is unimportant because it looks old; it may run the whole line.'
      ],
      uses: [
        'Agreeing a joint IT/OT change window and approval route before an IIoT rollout.',
        'Keeping a list of OT assets with vendor, firmware and support status.',
        'Placing a separate OT network team or role in the plant.'
      ],
      interview: [
        { q: 'Why can’t OT just patch every month like IT?', a: 'Patching often needs a reboot, which stops production, and the machine vendor must confirm the patch does not break control software. So OT patches at planned shutdowns and uses other protections in between.' },
        { q: 'What does “availability first” mean in practice?', a: 'Any change, scan or security control must not stop the process or endanger people. Security is still needed, but it is designed around keeping the line running safely.' }
      ]
    },
    'smf-isa95': {
      facts: [
        ['ISA-95 (IEC 62264)', 'International standard for integrating enterprise and control systems'],
        ['Purdue model', 'An older reference model with similar levels; widely used for OT network zones'],
        ['Level 1 / 2', 'Control (PLCs) and supervision (SCADA, HMI)'],
        ['Level 3', 'Manufacturing operations management: MES, quality, maintenance, inventory in the plant'],
        ['Level 4', 'Business planning and logistics: ERP']
      ],
      pitfalls: [
        'Letting ERP or cloud apps read PLCs directly and skipping the levels in between.',
        'Sending raw high-speed data to systems that only need summaries.',
        'Assuming one team owns everything from sensor to ERP.'
      ],
      uses: [
        'Drawing a level diagram in the first week of an IIoT project to find every interface.',
        'Deciding which system is the “owner” of a piece of data (for example, counts live in the MES).',
        'Planning network zones that follow the levels.'
      ],
      interview: [
        { q: 'Why does data get smaller as it moves up the levels?', a: 'Higher levels make slower decisions. Level 1 needs every reading in milliseconds; ERP needs a daily total. Each level summarizes for the one above.' },
        { q: 'Where would you connect an IIoT platform?', a: 'Usually at level 2 or 3 through an edge gateway or the historian, not straight into the PLC program, so control is not disturbed and the levels’ owners agree.' }
      ]
    },
    'smf-plc-ladder': {
      facts: [
        ['PLC', 'Programmable logic controller: a rugged computer that controls a machine in a scan cycle'],
        ['IEC 61131-3', 'Standard for PLC languages: ladder diagram, function block diagram, structured text and others'],
        ['Contact / coil', 'A condition (input or internal bit) and a result (output or internal bit) in a ladder rung'],
        ['Seal-in', 'A coil’s own contact in parallel with Start, so the output stays on after Start is released'],
        ['Tag', 'A named PLC variable, such as Motor_M1_Run, that IIoT systems can read']
      ],
      pitfalls: [
        'Thinking an output changes the instant an input does: it changes at the next scan.',
        'Treating ordinary PLC logic as a safety function; safety needs certified safety hardware.',
        'Writing to PLC tags from IIoT software without the control engineer’s approval.'
      ],
      uses: [
        'Reading run, fault and count bits from a PLC to compute OEE.',
        'Understanding an alarm by reading the rung that sets it.',
        'Agreeing a tag list with the control engineer before connecting a gateway.'
      ],
      interview: [
        { q: 'What is a scan cycle?', a: 'The PLC’s loop: read all inputs into memory, run the program once from top to bottom, write all outputs, and repeat, typically every few milliseconds.' },
        { q: 'Why does the motor keep running after Start is released?', a: 'A seal-in: the motor’s own contact is wired in parallel with Start, so once the coil is on it holds the rung closed until Stop is pressed or the door opens.' }
      ]
    }
  });
})();
