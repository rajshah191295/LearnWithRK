/* Oil & Gas track: Advanced lessons (level 'adv'): process safety and the bow-tie, predictive maintenance with AI, and emissions, methane and regulation.
 * Same conventions as core.js: notes lines found by key, every step paints its full end state (lesson() works
 * out the complete state of every item for every step), numbers from fixed data with checks that throw, and
 * sentences with numbers built with F(...). People, companies and figures are fictional examples.
 * Every class and id starts with toilgas- (shared classes in core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'toilgas-', TONES = 'gray blue green red amber purple';
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (t) { return '<div class="toilgas-li">' + t + '</div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var F = function (s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return a[+k + 1]; }); };

  /* lesson(o): o.pre (id prefix), o.notes [[key, line]], o.items [[id, x, y, w, h, cls, html]],
   * o.wires [[id, d, cls]], o.css0 { id: { prop: value } } (start values of any CSS a step changes),
   * o.steps [{ k: key | [keys], say, on: 'visible ids', w: 'drawn wires', set: { id: html },
   * tone: { id: tone }, css: { id: { prop: value } }, send: [[from, to, label]], flash: 'ids', wait }] */
  function lesson(o) {
    var pre = P + o.pre + '-';
    var keys = o.notes.map(function (n) { return n[0]; });
    var at = function (k) { var i = keys.indexOf(k); if (i < 0) throw new Error('oil-gas ' + o.id + ': no note line ' + k); return i; };
    var base = {}, tone0 = {}, all = [];
    var html = o.items.map(function (it) {
      if (base[it[0]] !== undefined) throw new Error('oil-gas ' + o.id + ': duplicate item ' + it[0]);
      base[it[0]] = it[6]; all.push(pre + it[0]);
      var m = (' ' + it[5] + ' ').match(/ (gray|blue|green|red|amber|purple) /);
      tone0[it[0]] = m ? m[1] : '';
      return I(pre + it[0], it[1], it[2], it[6], { w: it[3] || undefined, h: it[4] || undefined, cls: it[5] + ' hidden' });
    }).join('');
    var wids = (o.wires || []).map(function (w) { return w[0]; });
    if (wids.length) html = svg(o.wires.map(function (w) { return wire(pre + w[0], w[1], { cls: w[2] || '' }); }).join('')) + html;
    var need = function (k, pool, what) { if (pool.indexOf(k) < 0) throw new Error('oil-gas ' + o.id + ': unknown ' + what + ' ' + k); };
    var list = function (s, pool, what) { return (s || '').split(/\s+/).filter(Boolean).map(function (k) { need(k, pool, what); return pre + k; }); };
    var names = Object.keys(base);
    var st = {};
    o.steps.forEach(function (s) {
      Object.keys(s.set || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).html = base[k]; });
      Object.keys(s.tone || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).tone = tone0[k]; });
      Object.keys(s.css || {}).forEach(function (k) {
        need(k, names, 'item'); st[k] = st[k] || {}; st[k].css = st[k].css || {};
        Object.keys(s.css[k]).forEach(function (p) {
          if (!o.css0 || !o.css0[k] || o.css0[k][p] === undefined) throw new Error('oil-gas ' + o.id + ': no start value for ' + k + ' ' + p);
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

  /* ======================= 1. Process safety: barriers and the bow-tie ======================= */
  /* fictional Kaze refinery, one year: hours worked, recordable injuries, safety-critical barriers and overdue tests */
  var HRS = 2000000, INJ = 3, TRIR = INJ * 200000 / HRS, SCE = 30, OVERDUE = 4, OVER_PCT = Math.round(100 * OVERDUE / SCE);
  if (TRIR !== 0.3 || OVER_PCT !== 13) throw new Error('og-process-safety: data drifted');
  var TH = [['Corrosion', 'thin pipe wall'], ['Overpressure', 'blocked outlet'], ['Wrong valve', 'human error']];
  var PB = ['Inspection', 'Relief valve', 'Permit &amp; check'];
  var CQ = [['Fire', 'jet or pool fire'], ['Explosion', 'gas cloud ignites'], ['Toxic gas', 'people harmed']];
  var MB = ['Gas detection', 'Emergency shutdown', 'Fire water'];
  var BT_ITEMS = [], BT_WIRES = [];
  TH.forEach(function (t, k) {
    var y = 40 + k * 82, cy = y + 25;
    BT_ITEMS.push(['th' + k, 8, y, 120, 50, 'toilgas-node amber', t[0] + '<small>' + t[1] + '</small>']);
    BT_ITEMS.push(['pb' + k, 152, cy - 15, 132, 0, 'toilgas-tag green', PB[k]]);
    BT_ITEMS.push(['cq' + k, 672, y, 120, 50, 'toilgas-node red', CQ[k][0] + '<small>' + CQ[k][1] + '</small>']);
    BT_ITEMS.push(['mb' + k, 516, cy - 15, 132, 0, 'toilgas-tag blue', MB[k]]);
    BT_WIRES.push(['tw' + k, 'M 128 ' + cy + ' L 306 ' + cy + ' L 306 147 L 330 147', 'toilgas-hot toilgas-thin']);
    BT_WIRES.push(['cw' + k, 'M 470 147 L 494 147 L 494 ' + cy + ' L 672 ' + cy, 'toilgas-hot toilgas-thin']);
  });
  var THR = 'th0 th1 th2', PBS = 'pb0 pb1 pb2', CQS = 'cq0 cq1 cq2', MBS = 'mb0 mb1 mb2';
  var TW = 'tw0 tw1 tw2', CW2 = 'cw0 cw1 cw2';
  S.push(lesson({
    level: 'adv', id: 'og-process-safety', pre: 'a1', title: 'Process Safety: Barriers and the Bow-Tie', pillar: 'Safety', file: 'process-safety.md',
    tag: 'Big accidents start with a <b>loss of containment</b>. A bow-tie shows the <b>barriers</b> that prevent it and the ones that limit the harm.',
    notes: [
      ['h1', '# Two kinds of safety'],
      ['p1', 'Personal safety: slips, falls, cuts (frequent, smaller)'],
      ['p2', 'Process safety: leaks, fires, explosions (rare, severe)'],
      ['b1', ''],
      ['h2', '# The bow-tie'],
      ['w1', 'Centre: the top event, a loss of containment'],
      ['w2', 'Left: threats that could cause it'],
      ['w3', 'Preventive barriers stop a threat becoming the event'],
      ['w4', 'Right: consequences if it happens'],
      ['w5', 'Mitigating barriers limit the harm'],
      ['b2', ''],
      ['h3', '# Barriers decay'],
      ['s1', 'An overdue test or a bypass leaves a hole in a barrier'],
      ['b3', ''],
      ['h4', '# How barriers are kept healthy'],
      ['c1', 'HAZOP: a team reviews the design line by line'],
      ['c2', 'Permit to work: risky jobs need written approval'],
      ['c3', 'Management of change (MOC): review every change first'],
      ['b4', ''],
      ['h5', '# Measure the right thing'],
      ['k1', 'TRIR = recordable injuries × 200,000 ÷ hours worked'],
      ['k2', 'Leading signs: overdue barrier tests, open safety actions'],
      ['t1', 'A low injury rate does not prove the plant is safe']
    ],
    items: [
      ['ps', 30, 40, 350, 0, 'card green toilgas-box', hd('Personal safety') + li('Slips, trips, falls, cuts, dropped objects.') + li('Happens <b>often</b>; usually hurts one person.') + li('Measured by injury rates.')],
      ['pr', 420, 40, 350, 0, 'card red toilgas-box', hd('Process safety') + li('Leaks of oil or gas that lead to <b>fire, explosion</b> or toxic clouds.') + li('Happens <b>rarely</b>; can kill many people and destroy a plant.') + li('Needs its own barriers and its own measures.')],
      ['top', 330, 112, 140, 70, 'toilgas-node red', 'Loss of containment<small>top event</small>']
    ].concat(BT_ITEMS).concat([
      ['info', 30, 292, 740, 0, 'card blue toilgas-box', ''],
      ['hz', 30, 40, 236, 0, 'card purple toilgas-box', hd('HAZOP') + li('At design time, a team asks "what if?" for each line: more flow, no flow, higher pressure...') + li('Finds missing barriers <b>before</b> the plant is built.')],
      ['ptw', 282, 40, 236, 0, 'card amber toilgas-box', hd('Permit to work') + li('Hot work, entering a tank or opening a line needs a <b>written permit</b>.') + li('The area is tested for gas and the equipment is isolated first.')],
      ['moc', 534, 40, 236, 0, 'card blue toilgas-box', hd('Management of change') + li('Any change to equipment, settings or procedures is <b>reviewed</b> first.') + li('Many accidents began with a small change nobody checked.')],
      ['k0', 30, 60, 350, 0, 'card green toilgas-box', hd('Lagging: injury rate') + '<div class="toilgas-big">TRIR ' + TRIR + '</div>' + li(F('{0} recordable injuries in {1} hours', INJ, fmt(HRS))) + li('Looks very good.')],
      ['k1', 420, 60, 350, 0, 'card red toilgas-box', hd('Leading: barrier health') + '<div class="toilgas-big">' + F('{0} of {1} overdue', OVERDUE, SCE) + '</div>' + li(F('{0}% of safety-critical barrier tests are late', OVER_PCT)) + li('This is the warning sign.')],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>A low injury rate does not prove the plant is safe</span>']
    ]),
    wires: BT_WIRES,
    steps: [
      { k: ['h1', 'p1', 'p2'], say: 'Oil and gas sites manage two kinds of safety. <b>Personal safety</b> covers everyday injuries; <b>process safety</b> covers rare leaks that can become disasters.',
        on: 'ps pr', wait: 4400 },
      { k: ['h2', 'w1'], say: 'A <b>bow-tie</b> diagram puts one event in the centre: a <b>loss of containment</b>, when oil or gas escapes from pipes and vessels.',
        on: 'top info', flash: 'top',
        set: { info: hd('Top event') + li('The moment hydrocarbons get out of the equipment where they belong.') } },
      { k: 'w2', say: 'On the left are the <b>threats</b> that could cause it: corrosion, overpressure, a wrong valve opened by mistake.',
        on: 'top ' + THR + ' info', w: TW,
        set: { info: hd('Threats') + li('Each line from left to centre is one way the event could happen.') } },
      { k: 'w3', say: 'On each line sit <b>preventive barriers</b>: inspections find thin pipe walls, relief valves vent overpressure, permits and checklists catch human error.',
        on: 'top ' + THR + ' ' + PBS + ' info', w: TW, flash: PBS,
        set: { info: hd('Preventive barriers') + li('A barrier must be <b>able to stop</b> the line on its own, and someone must own it.') } },
      { k: 'w4', say: 'On the right are the <b>consequences</b> if gas does escape: fire, explosion, a toxic cloud that harms people.',
        on: 'top ' + THR + ' ' + PBS + ' ' + CQS + ' info', w: TW + ' ' + CW2,
        set: { info: hd('Consequences') + li('The worst cases are rare but can harm many people at once.') } },
      { k: 'w5', say: '<b>Mitigating barriers</b> limit the harm: gas detectors raise the alarm, emergency shutdown valves isolate the leak, fire water cools and protects.',
        on: 'top ' + THR + ' ' + PBS + ' ' + CQS + ' ' + MBS + ' info', w: TW + ' ' + CW2, flash: MBS,
        set: { info: hd('Mitigating barriers') + li('They do not stop the leak starting; they stop it becoming a disaster.') } },
      { k: ['h3', 's1'], say: 'Barriers <b>decay</b>. The relief valve test is overdue, so nobody knows if it works. When holes in several barriers line up, an accident gets through.',
        on: 'top ' + THR + ' ' + PBS + ' ' + CQS + ' ' + MBS + ' info', w: TW + ' ' + CW2, tone: { pb1: 'red', info: 'red' }, flash: 'pb1',
        set: { pb1: 'Relief valve ✗', info: hd('A hole in a barrier') + li('Overdue tests, bypassed alarms and missing procedures are all holes.') } },
      { k: ['h4', 'c1', 'c2', 'c3'], say: 'Three routines keep barriers healthy: <b>HAZOP</b> reviews at design, <b>permits to work</b> for risky jobs, and <b>management of change</b> for every change.',
        on: 'hz ptw moc', wait: 4600 },
      { k: ['h5', 'k1', 'k2', 't1'], say: F('This site has a TRIR of just <b>{0}</b>, yet <b>{1} of {2}</b> barrier tests are overdue. The injury rate looks back; barrier health looks ahead.', TRIR, OVERDUE, SCE),
        on: 'k0 k1 moral', wait: 4600 }
    ]
  }));

  /* ======================= 2. Digital and AI: predicting a compressor trip ======================= */
  /* daily vibration of fictional gas compressor K-101 (mm/s); fixed alarm; the day the model raised an alert */
  var VIB = [2.0, 2.1, 1.9, 2.0, 2.2, 2.3, 2.9, 3.4, 3.9, 4.5, 5.2, 6.0, 7.1, 7.6];
  var ALARM = 7.1, ALERT_DAY = 7;
  var ALARM_DAY = 0; VIB.forEach(function (v, k) { if (!ALARM_DAY && v >= ALARM) ALARM_DAY = k + 1; });
  var LEAD = ALARM_DAY - ALERT_DAY;
  /* economics: lost boe/day while down, price, days lost unplanned vs planned */
  var LOST = 12000, PRICE = 70, D_UN = 2, D_PL = 0.5, C_UN = LOST * PRICE * D_UN, C_PL = LOST * PRICE * D_PL;
  /* model record over a year: alerts raised, true alerts, real failures */
  var ALERTS = 20, TRUE_A = 14, FAILS = 16, PREC = Math.round(100 * TRUE_A / ALERTS), RECALL = Math.round(100 * TRUE_A / FAILS);
  if (ALARM_DAY !== 13 || LEAD !== 6 || C_UN !== 1680000 || C_PL !== 420000 || PREC !== 70 || RECALL !== 88) throw new Error('og-predictive: data drifted');
  var VB = 340, VS = 30, vx = function (k) { return 40 + k * 30; };
  var V_ITEMS = [];
  VIB.forEach(function (v, k) {
    var h = Math.round(v * VS);
    V_ITEMS.push(['v' + k, vx(k), VB - h, 24, h, 'toilgas-col blue', '']);
    V_ITEMS.push(['d' + k, vx(k) - 4, VB + 5, 32, 0, 'toilgas-axl', 'D' + (k + 1)]);
  });
  var VCH = V_ITEMS.map(function (v) { return v[0]; }).join(' ') + ' vax vlab';
  var LATE = { v12: 'red', v13: 'red' };
  var EARLY = { v6: 'amber', v7: 'amber', v8: 'amber', v9: 'amber', v10: 'amber', v11: 'amber', v12: 'red', v13: 'red' };
  var FLOW = [['Alert', 'model'], ['Engineer', 'checks data'], ['Work order', 'in ERP'], ['Planned stop', 'parts ready']];
  var FL_ITEMS = FLOW.map(function (f, k) { return ['f' + k, 30 + k * 190, 60, 160, 60, 'toilgas-node gray', f[0] + '<small>' + f[1] + '</small>']; });
  var FL_WIRES = FLOW.slice(0, 3).map(function (f, k) { var x = 30 + k * 190 + 160; return ['fw' + k, 'M ' + x + ' 90 L ' + (x + 30) + ' 90', 'toilgas-ok']; });
  S.push(lesson({
    level: 'adv', id: 'og-predictive', pre: 'a2', title: 'Digital and AI: Predicting a Compressor Trip', pillar: 'Digital & AI', file: 'predictive.md',
    tag: 'A model that learns <b>normal</b> behaviour can warn days before a fixed alarm, but only if the warning turns into <b>planned work</b>.',
    notes: [
      ['h1', '# A signal from the plant'],
      ['s1', 'Daily vibration of gas compressor K-101 (mm/s)'],
      ['s2', 'A fixed alarm only fires when the value is already high'],
      ['b1', ''],
      ['h2', '# A model that knows normal'],
      ['m1', 'Learns how vibration, temperature, pressure and flow move together'],
      ['m2', 'Flags a change early: days of lead time'],
      ['b2', ''],
      ['h3', '# Is it worth it?'],
      ['v1', 'Compare an unplanned trip with a planned repair'],
      ['v2', 'Precision: share of alerts that were real; recall: share of failures caught'],
      ['b3', ''],
      ['h4', '# From alert to action'],
      ['w1', 'Alert → engineer review → work order → planned stop'],
      ['b4', ''],
      ['h5', '# Other AI uses in oil & gas'],
      ['u1', 'Seismic interpretation, production tuning, methane detection, document search'],
      ['b5', ''],
      ['h6', '# Takeaway'],
      ['t1', 'An alert is only worth something if it leads to action in time']
    ],
    items: V_ITEMS.concat([
      ['vax', 30, VB, 430, 2, 'toilgas-axis', ''],
      ['vlab', 30, 20, 430, 0, 'toilgas-axl toilgas-left', 'K-101 vibration · mm/s · 14 days'],
      ['alarm', 30, VB - Math.round(ALARM * VS), 430, 2, 'toilgas-hline red', F('<span>fixed alarm {0}</span>', ALARM)],
      ['alert', vx(ALERT_DAY - 1) + 12, 70, 3, 270, 'toilgas-vline green', '<span>model alert</span>'],
      ['lead', vx(ALERT_DAY - 1) + 12, 372, vx(ALARM_DAY - 1) - vx(ALERT_DAY - 1), 22, 'toilgas-bar green', F('{0} days of warning', LEAD)],
      ['info', 490, 40, 290, 0, 'card blue toilgas-box', '']
    ]).concat(FL_ITEMS).concat([
      ['finfo', 30, 160, 740, 0, 'card green toilgas-box', hd('Closing the loop') + li('The model raises an alert; a reliability engineer checks the trends and decides.') +
        li('A <b>work order</b> in ERP orders the parts and books the repair into a planned stop.') + li('The result (real fault or false alarm) is fed back to improve the model.')],
      ['u0', 30, 40, 360, 0, 'card purple toilgas-box', hd('Seismic interpretation') + li('Models help geologists pick faults and layers in huge 3D surveys.')],
      ['u1', 410, 40, 360, 0, 'card blue toilgas-box', hd('Production optimisation') + li('Tune gas lift, chokes and pumps for the most oil per day.')],
      ['u2', 30, 190, 360, 0, 'card green toilgas-box', hd('Methane detection') + li('Cameras, drones and satellites spot leaks; models sort real leaks from noise.')],
      ['u3', 410, 190, 360, 0, 'card amber toilgas-box', hd('Document search') + li('Find answers in decades of reports, drawings and procedures with an AI assistant.')],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>An alert is only worth something if it leads to action in time</span>']
    ]),
    wires: FL_WIRES,
    steps: [
      { k: ['h1', 's1'], say: 'Here are 14 days of vibration on gas compressor <b>K-101</b>. It looks calm, then starts to creep up.',
        on: VCH + ' info',
        set: { info: hd('Compressor K-101') + li('Moves gas to export; if it trips, the platform loses production.') + li(F('Normal vibration: about <b>{0} mm/s</b>.', VIB[0].toFixed(1))) } },
      { k: 's2', say: F('The fixed alarm is set at <b>{0} mm/s</b>. It fires on day <b>{1}</b>, with almost no time left before the machine trips.', ALARM, ALARM_DAY),
        on: VCH + ' alarm info', tone: LATE, flash: 'v12',
        set: { info: hd('Fixed alarm') + li(F('Fires on day <b>{0}</b>.', ALARM_DAY)) + li('Too late to order parts or plan the stop.') } },
      { k: ['h2', 'm1'], say: 'A model trained on months of data learns how vibration, temperature, pressure and flow normally move <b>together</b>. A small change in that pattern stands out.',
        on: VCH + ' alarm info', tone: LATE,
        set: { info: hd('Anomaly detection') + li('No one sets a threshold by hand.') + li('The model scores how <b>unusual</b> each hour is, using many signals at once.') } },
      { k: 'm2', say: F('The model raises an alert on day <b>{0}</b>, while vibration is still low. That gives <b>{1} days</b> of warning.', ALERT_DAY, LEAD),
        on: VCH + ' alarm alert lead info', tone: EARLY, flash: 'lead',
        set: { info: hd('Lead time') + '<div class="toilgas-big">' + F('{0} days', LEAD) + '</div>' + li('Enough to order a bearing and plan a short stop.') } },
      { k: ['h3', 'v1'], say: F('An unplanned trip loses {0} days of {1} boe a day: <b>${2}</b>. A planned half-day repair loses <b>${3}</b>.', D_UN, fmt(LOST), fmt(C_UN), fmt(C_PL)),
        on: VCH + ' alarm alert lead info', tone: { v6: 'amber', v7: 'amber', v8: 'amber', v9: 'amber', v10: 'amber', v11: 'amber', v12: 'red', v13: 'red', info: 'green' },
        set: { info: hd('Value of one early warning') + li(F('Trip: {0} × {1} d × ${2} = <b>${3}</b>', fmt(LOST), D_UN, PRICE, fmt(C_UN))) +
          li(F('Planned: {0} × {1} d × ${2} = <b>${3}</b>', fmt(LOST), D_PL, PRICE, fmt(C_PL))) + li(F('Saved: <b>${0}</b>', fmt(C_UN - C_PL))) }, wait: 4600 },
      { k: 'v2', say: F('Over a year the model raised {0} alerts and {1} were real: precision <b>{2}%</b>. It caught {1} of {3} failures: recall about <b>{4}%</b>.', ALERTS, TRUE_A, PREC, FAILS, RECALL),
        on: VCH + ' alarm alert lead info', tone: { v6: 'amber', v7: 'amber', v8: 'amber', v9: 'amber', v10: 'amber', v11: 'amber', v12: 'red', v13: 'red', info: 'purple' },
        set: { info: hd('Is the model trusted?') + li(F('Precision: {0} ÷ {1} = <b>{2}%</b>', TRUE_A, ALERTS, PREC)) + li(F('Recall: {0} ÷ {1} ≈ <b>{2}%</b>', TRUE_A, FAILS, RECALL)) +
          li('Too many false alarms and engineers stop looking.') }, wait: 4600 },
      { k: ['h4', 'w1'], say: 'The value appears only when the alert becomes <b>planned work</b>: an engineer checks it, a work order books parts and people, and the repair fits a planned stop.',
        on: 'f0 f1 f2 f3 finfo', w: 'fw0 fw1 fw2', tone: { f0: 'amber', f1: 'blue', f2: 'blue', f3: 'green' }, send: [['f0', 'f1', 'warning'], ['f1', 'f2', 'OK'], ['f2', 'f3', 'plan']] },
      { k: ['h5', 'u1'], say: 'The same idea, learning patterns from data, shows up across the industry: seismic, production tuning, methane detection and searching old documents.',
        on: 'u0 u1 u2 u3', wait: 4400 },
      { k: ['h6', 't1'], say: 'Start every AI idea from the <b>decision</b> it changes and the people who act on it. A clever model that nobody acts on saves nothing.',
        on: VCH + ' alarm alert lead moral', tone: EARLY }
    ]
  }));

  /* ======================= 3. Emissions and the energy transition ======================= */
  /* fictional Sakura Oil, one year, million tonnes CO2e: scope 1, 2, 3; production (million boe) */
  var SC = [['Scope 1', 6, 'red', 'own operations'], ['Scope 2', 1, 'amber', 'bought power'], ['Scope 3', 93, 'purple', 'customers burn the fuel']];
  var SC_TOT = sum(SC.map(function (s) { return s[1]; })), PROD = 120, INT = Math.round((SC[0][1] + SC[1][1]) * 1000 / PROD);
  /* abatement options: [name, Mt CO2e a year, cost $ per tonne, tone]; carbon price $/t */
  var AB = [['Find and fix leaks', 0.8, -10, 'green'], ['Electrify compressors', 1.2, 40, 'blue'], ['Carbon capture (CCS)', 2.0, 90, 'purple']];
  var CPRICE = 50, PAYS = sum(AB.filter(function (a) { return a[2] < CPRICE; }).map(function (a) { return a[1]; }));
  if (SC_TOT !== 100 || INT !== 58 || Math.abs(PAYS - 2.0) > 1e-9) throw new Error('og-emissions: data drifted');
  var SX = 50, SW = 7, SC_ITEMS = [], sx = SX;
  SC.forEach(function (s, k) {
    SC_ITEMS.push(['sb' + k, sx, 70, s[1] * SW, 44, 'toilgas-bar ' + s[2], k === 2 ? F('Scope 3 · {0} Mt', s[1]) : '']);
    sx += s[1] * SW;
  });
  SC_ITEMS.push(['sl0', 40, 122, 300, 0, 'toilgas-axl toilgas-left', F('<b>Scope 1</b> · {0} Mt · own operations', SC[0][1])]);
  SC_ITEMS.push(['sl1', 40, 140, 300, 0, 'toilgas-axl toilgas-left', F('<b>Scope 2</b> · {0} Mt · bought power', SC[1][1])]);
  SC_ITEMS.push(['shd', 40, 30, 600, 0, 'toilgas-cap', F('Sakura Oil · emissions · {0} Mt CO2e a year', SC_TOT)]);
  var AZ = 300, AXS = 150, AYS = 1.5, AB_ITEMS = [], ax = 80;
  AB.forEach(function (a, k) {
    var w = Math.round(a[1] * AXS), h = Math.round(Math.abs(a[2]) * AYS);
    AB_ITEMS.push(['ab' + k, ax, a[2] >= 0 ? AZ - h : AZ, w, h, 'toilgas-col ' + a[3], '']);
    AB_ITEMS.push(['al' + k, ax, AZ + 22, w, 0, 'toilgas-axl', F('<b>{0}</b><br>{1} Mt · ${2}/t', a[0], a[1].toFixed(1), a[2])]);
    ax += w;
  });
  var MAC = 'zax ' + AB_ITEMS.map(function (a) { return a[0]; }).join(' ');
  var SCOPES = 'shd sb0 sb1 sb2 sl0 sl1';
  S.push(lesson({
    level: 'adv', id: 'og-emissions', pre: 'a3', title: 'Emissions, Methane and the Energy Transition', pillar: 'Regulation', file: 'emissions.md',
    tag: 'Most of an oil company\'s emissions come from <b>customers burning its fuel</b>; its own share is smaller, but cutting it is the job it fully controls.',
    notes: [
      ['h1', '# Three scopes of emissions'],
      ['s1', 'Scope 1: own operations (flaring, venting, fuel burned on site)'],
      ['s2', 'Scope 2: electricity and heat it buys'],
      ['s3', 'Scope 3: mostly customers burning the products'],
      ['b1', ''],
      ['h2', '# Intensity'],
      ['i1', 'Carbon intensity = (scope 1 + 2) ÷ barrels produced'],
      ['b2', ''],
      ['h3', '# Methane'],
      ['m1', 'Leaks, venting and poor flaring release methane'],
      ['m2', 'Find and fix: cameras, drones and satellites (LDAR)'],
      ['b3', ''],
      ['h4', '# Which cuts pay?'],
      ['a1', 'Abatement curve: options ranked by cost per tonne'],
      ['a2', 'Options cheaper than the carbon price pay for themselves'],
      ['b4', ''],
      ['h5', '# Rules are tightening'],
      ['r1', 'Methane rules, carbon pricing and climate disclosure'],
      ['b5', ''],
      ['h6', '# Takeaway'],
      ['t1', 'Cut your own emissions first, cheapest tonne first']
    ],
    items: SC_ITEMS.concat([
      ['info', 30, 180, 740, 0, 'card blue toilgas-box', ''],
      ['cinfo', 30, 20, 740, 0, 'card blue toilgas-box', ''],
      ['zax', 70, AZ, 640, 2, 'toilgas-axis', ''],
      ['cp', 70, AZ - Math.round(CPRICE * AYS), 640, 2, 'toilgas-hline amber', F('<span>carbon price ${0}/t</span>', CPRICE)]
    ]).concat(AB_ITEMS).concat([
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>Cut your own emissions first, cheapest tonne first</span>']
    ]),
    steps: [
      { k: ['h1', 's1'], say: F('<b>Scope 1</b> is what the company emits itself: flaring, venting and fuel burned on site. For Sakura Oil, <b>{0} Mt</b> of CO2e a year.', SC[0][1]),
        on: 'shd sb0 sl0 info',
        set: { info: hd('Scope 1 · direct') + li('Gas flares, vented gas, turbines and heaters burning fuel.') + li('Fully under the company\'s control.') } },
      { k: 's2', say: F('<b>Scope 2</b> comes from the electricity and heat it buys: <b>{0} Mt</b>.', SC[1][1]),
        on: 'shd sb0 sb1 sl0 sl1 info',
        set: { info: hd('Scope 2 · bought energy') + li('Falls when the power it buys gets cleaner, or when it uses less.') } },
      { k: 's3', say: F('<b>Scope 3</b> is mostly customers burning gasoline, diesel and gas: <b>{0} Mt</b>, or {0}% of the total.', SC[2][1]),
        on: SCOPES + ' info', flash: 'sb2', tone: { info: 'purple' },
        set: { info: hd('Scope 3 · value chain') + li('For oil and gas companies this is by far the <b>largest</b> part.') + li('It only falls if customers use less fuel or switch energy.') } },
      { k: ['h2', 'i1'], say: F('Investors compare producers by <b>carbon intensity</b>: ({0} + {1}) Mt ÷ {2} million boe = about <b>{3} kg CO2e per boe</b>.', SC[0][1], SC[1][1], PROD, INT),
        on: SCOPES + ' info', tone: { info: 'amber' },
        set: { info: hd('Carbon intensity') + li(F('{0} Mt ÷ {1} million boe', SC[0][1] + SC[1][1], PROD)) + '<div class="toilgas-big">' + F('≈ {0} kg CO2e / boe', INT) + '</div>' } },
      { k: ['h3', 'm1'], say: 'Natural gas is mostly <b>methane</b>, which traps far more heat than CO2 in its first decades. Leaks, venting and flares that burn poorly let it escape.',
        on: SCOPES + ' info', tone: { info: 'red' },
        set: { info: hd('Where methane escapes') + li('<b>Leaks</b> from valves, seals and old pipes.') + li('<b>Venting</b>: gas released on purpose, for example during maintenance.') + li('<b>Flares</b> that do not burn all the gas.') } },
      { k: 'm2', say: 'Leak detection and repair (<b>LDAR</b>) programmes find leaks with special cameras, drones and satellites, then fix them fast. Saved gas can be sold.',
        on: SCOPES + ' info', tone: { info: 'green' },
        set: { info: hd('LDAR') + li('<b>Optical gas imaging</b> cameras make leaking gas visible.') + li('Satellites can spot very large leaks from space.') + li('Every fixed leak is gas that can be sold instead.') } },
      { k: ['h4', 'a1'], say: 'An <b>abatement curve</b> ranks options by cost per tonne. Width is the tonnes saved a year; height is the cost. Fixing leaks even <b>saves money</b>.',
        on: MAC + ' cinfo', wait: 4400,
        set: { cinfo: hd('Abatement options') + li(AB.map(function (a) { return F('{0}: {1} Mt at ${2}/t', a[0], a[1].toFixed(1), a[2]); }).join(' · ')) } },
      { k: 'a2', say: F('With a carbon price of <b>${0}</b> a tonne, every option below the line pays: <b>{1} Mt</b> a year. Carbon capture at ${2} needs a higher price or support.', CPRICE, PAYS.toFixed(1), AB[2][2]),
        on: MAC + ' cp cinfo', tone: { ab2: 'red', cinfo: 'green' },
        set: { cinfo: hd(F('Carbon price ${0}/t', CPRICE)) + li(F('Below the line: <b>{0} Mt</b> a year that pays for itself.', PAYS.toFixed(1))) + li('Above it: needs a higher price, a subsidy or a new technology.') }, wait: 4400 },
      { k: ['h5', 'r1'], say: 'Rules keep tightening: methane rules for oil and gas (in the EU they also reach imports), carbon pricing, and climate disclosure that investors can compare.',
        on: SCOPES + ' info', tone: { info: 'purple' },
        set: { info: hd('Regulation and disclosure') + li('<b>EU</b>: methane rules on measuring, leak repair and flaring, with requirements for imported oil and gas.') +
          li('<b>Japan</b>: SSBJ sustainability disclosure standards, and GX-ETS carbon trading moving from voluntary to mandatory for large emitters.') } },
      { k: ['h6', 't1'], say: 'A credible plan starts with what the company controls: measure scope 1 and 2 well, fix methane first, then work up the cost curve.',
        on: MAC + ' cp moral', tone: { ab2: 'red' } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'og-process-safety': {
      facts: [['Loss of containment', 'Oil, gas or chemicals escaping from equipment where they belong'], ['Bow-tie', 'Diagram of threats, preventive barriers, top event, mitigating barriers and consequences'],
        ['HAZOP', 'Hazard and operability study: a structured "what if" review of the design'], ['MOC', 'Management of change: review and approval before any change'],
        ['Tier 1 event', 'A serious process safety event, as defined in API RP 754 and IOGP guidance']],
      pitfalls: ['Judging process safety by the injury rate alone.', 'Listing "barriers" that cannot stop the threat on their own, such as a training course.',
        'Letting temporary bypasses and overdue tests pile up.'],
      uses: ['Bow-ties are used in safety cases and in training for control room staff.', 'Barrier health dashboards show overdue tests and open actions per site.'],
      interview: [{ q: 'What is the difference between personal and process safety?', a: 'Personal safety is about everyday injuries to one person. Process safety is about rare leaks that can cause fires and explosions, so it needs its own barriers and measures.' },
        { q: 'Name a leading indicator of process safety.', a: 'The share of safety-critical barrier tests that are overdue, or the number of open actions from audits and HAZOPs.' }]
    },
    'og-predictive': {
      facts: [['Anomaly detection', 'A model that flags behaviour unlike normal history'], ['Lead time', 'Days between the first warning and the failure'],
        ['Precision', 'True alerts ÷ all alerts'], ['Recall', 'Failures caught ÷ all failures'],
        ['Digital twin', 'A live model of a plant or machine, fed by its data, used to test changes']],
      pitfalls: ['Building a model without a team ready to act on its alerts.', 'Training on too little failure history, so the model has never seen a real fault.',
        'Counting every avoided trip as saved money without checking the record.'],
      uses: ['Remote monitoring centres watch rotating equipment across many sites.', 'Reliability teams rank bad actors by lost production and repair cost.'],
      interview: [{ q: 'Why might engineers ignore a predictive model?', a: 'Too many false alarms, no clear reason given for an alert, or no time and parts to act. Precision and a clear workflow matter as much as accuracy.' },
        { q: 'How do you value a predictive maintenance project?', a: 'Compare the cost of unplanned failures (lost production and repairs) with planned repairs, times the number of failures the model really catches, minus the cost of running it.' }]
    },
    'og-emissions': {
      facts: [['Scope 1, 2, 3', 'Direct, bought energy, and the rest of the value chain'], ['Carbon intensity', 'Emissions per unit produced, such as kg CO2e per boe'],
        ['LDAR', 'Leak detection and repair'], ['Flaring / venting', 'Burning / releasing gas that cannot be used or sold'],
        ['MAC curve', 'Marginal abatement cost curve: options ranked by cost per tonne']],
      pitfalls: ['Reporting only scope 1 and 2 and calling the company low-carbon.', 'Mixing tonnes of methane with tonnes of CO2e without converting.',
        'Assuming every cut costs money: fixing leaks often pays.'],
      uses: ['Companies set intensity and methane targets and report them each year.', 'Planners build abatement curves to choose which projects to fund.'],
      interview: [{ q: 'Why is scope 3 so large for oil companies?', a: 'Because most emissions happen when customers burn the fuel. The company\'s own operations are a small share of the total.' },
        { q: 'Why is methane a priority?', a: 'It traps much more heat than CO2 in the short term, many leaks are cheap to fix, and the saved gas can be sold.' }]
    }
  });
})();
