/* Power Generation & Power Plants track: Advanced lessons (level 'adv'): maintenance and condition monitoring,
 * safety, regulation and risk, and digital twins and AI.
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

  /* ======================= 7. Maintenance: planned outages and condition monitoring ======================= */
  /* weekly vibration readings of boiler feed pump B (mm/s), fictional site limits */
  var VIB = [2.1, 2.2, 2.3, 2.6, 3.1, 3.9, 4.8], V_ALERT = 4.5, V_TRIP = 7.0;
  var V_LAST = VIB[VIB.length - 1], V_RATE = Math.round((V_LAST - VIB[VIB.length - 2]) * 10) / 10;
  var V_DAYS = Math.round((V_TRIP - V_LAST) / V_RATE * 7);
  var V_FIRST = VIB.findIndex(function (v) { return v > V_ALERT; });
  /* planned fix vs a failure (¥ million) */
  var FIX = 4, LOST_DAY = 30, OUT_DAYS = 2, REPAIR = 25, FAIL = LOST_DAY * OUT_DAYS + REPAIR;
  /* monthly peak demand index (fictional utility) */
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DEM = [92, 88, 80, 72, 70, 82, 96, 100, 88, 74, 78, 90], LOWCUT = 80;
  var LOW = DEM.map(function (d, k) { return d < LOWCUT ? k : -1; }).filter(function (k) { return k >= 0; });
  if (V_RATE !== 0.9 || V_DAYS !== 17 || V_FIRST !== 6 || FAIL !== 85 || LOW.join() !== '3,4,9,10') throw new Error('pp-maintenance: data drifted');
  var VX = 70, VSX = 60, VB = 400, VSY = 35;
  var vx = function (w) { return VX + w * VSX; }, vy = function (v) { return Math.round(VB - v * VSY); };
  var PROJ_W = VIB.length - 1 + V_DAYS / 7;
  var VPATH = 'M ' + VIB.map(function (v, k) { return vx(k) + ' ' + vy(v); }).join(' L ');
  var VDOTS = VIB.map(function (v, k) { return ['vd' + k, vx(k) - 7, vy(v) - 7, 14, 14, 'tpowerplant-dot ' + (v > V_ALERT ? 'red' : 'blue'), '']; });
  var dots = function (n) { return VIB.slice(0, n).map(function (v, k) { return 'vd' + k; }).join(' '); };
  var CAL = MON.map(function (m, k) { return 'mb' + k + ' mt' + k; }).join(' ');
  var STRAT = 'st0 st1 st2';
  S.push(lesson({
    level: 'adv', id: 'pp-maintenance', pre: 'a1', title: 'Maintenance: Planned Outages and Condition Monitoring', pillar: 'Maintenance', file: 'maintenance.md',
    tag: 'Watch the <b>condition</b> of equipment, catch faults early, and fix them in a <b>planned</b> outage instead of a forced one.',
    notes: [
      ['h1', '# Three ways to maintain'],
      ['m1', 'Run to failure: fix it when it breaks (only for cheap, non-critical parts)'],
      ['m2', 'Time-based: service on a fixed interval or running hours'],
      ['m3', 'Condition-based: watch the signals, act before failure'],
      ['b1', ''],
      ['h2', '# Condition monitoring'],
      ['c1', 'Vibration on rotating machines (pumps, fans, turbines)'],
      ['c2', 'Oil analysis: metal particles show wear'],
      ['c3', 'Thermography: hot spots in electrical gear'],
      ['c4', 'Trend + alarm limit → work order in the CMMS'],
      ['b2', ''],
      ['h3', '# Planned outages'],
      ['p1', 'Major inspections go in low-demand seasons'],
      ['p2', 'In Japan, statutory periodic inspections apply to boilers, turbines and reactors'],
      ['p3', 'The critical path sets how long the outage lasts'],
      ['b3', ''],
      ['h4', '# Takeaway'],
      ['t1', 'Find faults early; fix them in a planned outage, not a forced one']
    ],
    items: [
      ['st0', 30, 60, 236, 0, 'card gray tpowerplant-box', hd('Run to failure') + li('fix it when it breaks') + li('fine for a light bulb, not for a feed pump')],
      ['st1', 282, 60, 236, 0, 'card gray tpowerplant-box', hd('Time-based') + li('service every N hours or months') + li('simple, but replaces healthy parts too')],
      ['st2', 534, 60, 236, 0, 'card gray tpowerplant-box', hd('Condition-based') + li('measure vibration, oil, heat') + li('act when the <b>trend</b> says so')],
      ['vt', VX, 40, 520, 0, 'tpowerplant-cap', 'Boiler feed pump B · vibration (mm/s) · one reading a week'],
      ['vax', VX, VB, 540, 2, 'tpowerplant-axis', ''],
      ['valert', VX, vy(V_ALERT), 520, 2, 'tpowerplant-hline amber', '<span>alert ' + V_ALERT + '</span>'],
      ['vtrip', VX, vy(V_TRIP), 520, 2, 'tpowerplant-hline red', '<span>trip limit ' + V_TRIP + '</span>'],
      ['vw0', vx(0) - 30, VB + 6, 60, 0, 'tpowerplant-axl', 'week 1'],
      ['vw6', vx(6) - 30, VB + 6, 60, 0, 'tpowerplant-axl', 'week 7'],
      ['vcard', 604, 60, 186, 0, 'card blue tpowerplant-box', '']
    ].concat(VDOTS).concat(MON.map(function (m, k) {
      return ['mb' + k, 70 + k * 56, 380 - DEM[k] * 2, 44, DEM[k] * 2, 'tpowerplant-col ' + (LOW.indexOf(k) >= 0 ? 'amber' : 'gray'), ''];
    })).concat(MON.map(function (m, k) { return ['mt' + k, 66 + k * 56, 386, 52, 0, 'tpowerplant-axl', m]; })).concat([
      ['ctitle', 70, 34, 660, 0, 'tpowerplant-cap', 'Monthly peak demand (index, fictional utility) · amber = outage window'],
      ['insp', 70, 60, 660, 0, 'card purple tpowerplant-box', ''],
      ['moral', 0, 412, 800, 0, 'moral tpowerplant-moral', '<span>Find it early, fix it in a planned outage</span>']
    ]),
    wires: [['vline', VPATH, 'tpowerplant-cool'], ['vproj', 'M ' + vx(VIB.length - 1) + ' ' + vy(V_LAST) + ' L ' + vx(PROJ_W).toFixed(1) + ' ' + vy(V_TRIP), 'tpowerplant-pump']],
    steps: [
      { k: ['h1', 'm1'], say: '<b>Run to failure</b>: do nothing until it breaks. Cheap for a light bulb; very expensive for a pump that can stop a 600 MW unit.',
        on: STRAT, tone: { st0: 'red' } },
      { k: 'm2', say: '<b>Time-based</b> maintenance services parts every so many hours or months. Simple and safe, but it also opens up and replaces parts that were fine.',
        on: STRAT, tone: { st0: 'gray', st1: 'amber' } },
      { k: 'm3', say: '<b>Condition-based</b> maintenance measures the health of each machine and acts when the <b>trend</b> says so. It needs data, which plants already have.',
        on: STRAT, tone: { st1: 'gray', st2: 'green' } },
      { k: ['h2', 'c1'], say: 'Feed pump B: one vibration reading a week. For weeks it sits near <b>' + VIB[0] + '–' + VIB[3] + ' mm/s</b>: healthy.',
        on: 'vt vax vw0 vw6 vcard ' + dots(4), w: 'vline',
        set: { vcard: hd('Week 4') + li('<b>' + VIB[3] + ' mm/s</b>') + li('normal, no action') } },
      { k: ['c2', 'c3'], say: 'Then it climbs: ' + VIB[4] + ', ' + VIB[5] + ', <b>' + V_LAST + ' mm/s</b>, over the <b>' + V_ALERT + '</b> alert line. Oil analysis finds metal particles: a bearing is wearing.',
        on: 'vt vax vw0 vw6 vcard valert ' + dots(7), w: 'vline', tone: { vcard: 'amber' },
        set: { vcard: hd('Week 7 · alert') + li('<b>' + V_LAST + ' mm/s</b> > ' + V_ALERT) + li('oil: metal particles') + li('suspect: bearing wear') } },
      { k: 'c4', say: 'The trend rises about <b>' + V_RATE + ' mm/s a week</b>. At that rate it reaches the <b>' + V_TRIP + '</b> trip limit in about <b>' + V_DAYS + ' days</b>. Now there is time to plan.',
        on: 'vt vax vw0 vw6 vcard valert vtrip ' + dots(7), w: 'vline vproj', tone: { vcard: 'red' },
        set: { vcard: hd('Forecast') + li('+' + V_RATE + ' mm/s per week') + li('(' + V_TRIP + ' − ' + V_LAST + ') ÷ ' + V_RATE + ' × 7') + '<div class="tpowerplant-big">≈ ' + V_DAYS + ' days</div>' } },
      { k: 'c4', say: 'A <b>work order</b> goes into the CMMS: switch to standby pump A and change the bearing at low load. About <b>¥' + FIX + 'M</b>, against about <b>¥' + FAIL + 'M</b> if it fails and trips the unit.',
        on: 'vt vax vw0 vw6 vcard valert vtrip ' + dots(7), w: 'vline vproj', tone: { vcard: 'green' },
        set: { vcard: hd('Work order WO-2291') + li('planned fix: <b>¥' + FIX + 'M</b>') + li('failure: ' + OUT_DAYS + ' days × ¥' + LOST_DAY + 'M + ¥' + REPAIR + 'M repair = <b>¥' + FAIL + 'M</b>') } },
      { k: ['h3', 'p1'], say: 'Bigger work, such as opening a turbine, needs the unit off for weeks. Plants plan these <b>outages</b> in spring and autumn, away from the summer and winter peaks.',
        on: CAL + ' ctitle' },
      { k: ['p2', 'p3', 'h4', 't1'], say: 'In Japan, boilers, turbines and reactors also have <b>statutory periodic inspections</b>, so those outages are fixed in the calendar. Find faults early; fix them when you choose.',
        on: CAL + ' ctitle insp moral',
        set: { insp: li('<b>Statutory periodic inspections</b> (定期事業者検査) for boilers and turbines under the Electricity Business Act, and inspections of reactors under nuclear rules, set fixed outage dates. Plants bundle other repairs into the same window.') },
        wait: 4800 }
    ]
  }));

  /* ======================= 8. Safety, regulation and risk ======================= */
  var HAZ = [['Steam &amp; pressure', 'burns, bursts', 'red'], ['Rotating machines', 'caught, struck', 'amber'], ['High voltage', 'shock, arc flash', 'purple'],
    ['Fuel, gas, hydrogen', 'fire, explosion', 'red'], ['Radiation', 'nuclear plants', 'blue']];
  /* risk register: [name, likelihood 1–5, consequence 1–5] */
  var RISK = [['Hydrogen leak at the generator', 2, 5], ['Slip on wet stairs', 4, 2], ['Steam pipe burst', 1, 5], ['Intrusion into the OT network', 3, 4]];
  var SCORE = RISK.map(function (r) { return r[1] * r[2]; });
  var ORDER = SCORE.map(function (s, k) { return k; }).sort(function (x, y) { return SCORE[y] - SCORE[x]; });
  var LAYERS = [['Prevent', 'design, procedures', 'green'], ['Detect &amp; control', 'alarms, DCS', 'blue'], ['Protect', 'trip, relief valves', 'amber'], ['Mitigate', 'fire systems, emergency plan', 'red']];
  if (SCORE.join() !== '10,8,5,12' || ORDER.join() !== '3,0,1,2' || LAYERS.length !== 4) throw new Error('pp-safety: data drifted');
  var MX = 120, MY = 90, CELL = 48;
  var cellXY = function (l, c) { return { x: MX + (l - 1) * CELL, y: MY + (5 - c) * CELL }; };
  var GRID = [];
  for (var gl = 1; gl <= 5; gl++) for (var gc = 1; gc <= 5; gc++) {
    var sc = gl * gc, xy = cellXY(gl, gc);
    GRID.push(['g' + gl + gc, xy.x, xy.y, CELL - 2, CELL - 2, 'tpowerplant-cell ' + (sc >= 12 ? 'red' : sc >= 6 ? 'amber' : 'green'), '']);
  }
  var GRIDIDS = GRID.map(function (g) { return g[0]; }).join(' ');
  var HZ = HAZ.map(function (h, k) { return 'hz' + k; }).join(' ');
  var ISO = 'pipe v1 v2 drn brk l1 l2 l3 gl';
  S.push(lesson({
    level: 'adv', id: 'pp-safety', pre: 'a2', title: 'Safety, Regulation and Risk', pillar: 'Safety', file: 'safety.md',
    tag: 'Power plants hold huge amounts of <b>energy</b>. Permits, <b>isolation</b>, independent <b>barriers</b> and clear regulation keep it away from people.',
    notes: [
      ['h1', '# Hazards in a power plant'],
      ['z1', 'High-pressure steam, rotating machines, high voltage'],
      ['z2', 'Fuel and gas: fire and explosion; hydrogen cools many generators'],
      ['z3', 'Nuclear: radiation, and decay heat after shutdown'],
      ['b1', ''],
      ['h2', '# Safe work'],
      ['w1', 'Permit to work: who, what, when, which hazards'],
      ['w2', 'Isolate and lock out / tag out before anyone opens equipment'],
      ['w3', 'Prove zero energy before work starts'],
      ['b2', ''],
      ['h3', '# Defence in depth'],
      ['d1', 'Several independent barriers; no single failure causes harm'],
      ['d2', 'Prevent → detect & control → protect → mitigate'],
      ['b3', ''],
      ['h4', '# Japan: who regulates'],
      ['j1', 'Thermal and hydro: Electricity Business Act (電気事業法), under METI'],
      ['j2', 'Nuclear: Nuclear Regulation Authority (NRA), set up in 2012'],
      ['j3', 'New regulatory standards for reactors took effect in 2013'],
      ['b4', ''],
      ['h5', '# Risk = likelihood × consequence'],
      ['r1', 'Rank the risks, then cut the biggest first'],
      ['b5', ''],
      ['h6', '# Takeaway'],
      ['t1', 'Permits, isolation and barriers turn dangerous energy into safe work']
    ],
    items: HAZ.map(function (h, k) {
      return ['hz' + k, 16 + k * 155, 60, 145, 76, 'tpowerplant-node ' + h[2], h[0] + '<small>' + h[1] + '</small>'];
    }).concat([
      ['permit', 30, 160, 330, 0, 'card amber tpowerplant-box', hd('Permit to work PTW-2-118') + li('<b>Job:</b> replace leaking valve V-31') + li('<b>Hazard:</b> hot water and steam') +
        li('<b>Isolate:</b> V-30, V-32 closed and locked; drain open; pump breaker locked') + li('<b>Signed:</b> shift supervisor + worker')],
      ['pipe', 400, 250, 380, 10, 'tpowerplant-pipe', ''],
      ['v1', 410, 232, 70, 46, 'tpowerplant-node gray', 'V-30'],
      ['v2', 590, 232, 70, 46, 'tpowerplant-node gray', 'V-32'],
      ['drn', 500, 300, 70, 40, 'tpowerplant-node gray', 'drain'],
      ['brk', 690, 300, 90, 40, 'tpowerplant-node gray', 'breaker'],
      ['l1', 418, 200, 56, 0, 'tpowerplant-tag red', 'LOCK'],
      ['l2', 598, 200, 56, 0, 'tpowerplant-tag red', 'LOCK'],
      ['l3', 708, 350, 56, 0, 'tpowerplant-tag red', 'LOCK'],
      ['gl', 410, 140, 370, 0, 'tpowerplant-cap', ''],
      ['flt', 20, 120, 90, 0, 'tpowerplant-tag red', 'fault'],
      ['regm', 30, 70, 360, 0, 'card blue tpowerplant-box', hd('Thermal &amp; hydro') + li('<b>Electricity Business Act</b> (電気事業法), under <b>METI</b>') +
        li('plants keep safety rules (保安規程) and appoint licensed chief engineers, e.g. electrical (電気主任技術者) and boiler-turbine (ボイラー・タービン主任技術者)')],
      ['regn', 410, 70, 360, 0, 'card purple tpowerplant-box', hd('Nuclear') + li('<b>Nuclear Regulation Authority</b> (原子力規制委員会), set up in <b>2012</b>') +
        li('new regulatory standards from <b>2013</b>; a reactor must pass review before it restarts')],
      ['rlist', 410, 90, 370, 0, 'card gray tpowerplant-box', ''],
      ['xlab', MX, MY + 5 * CELL + 4, 5 * CELL, 0, 'tpowerplant-axl', 'likelihood →'],
      ['ylab', 20, MY + 100, 92, 0, 'tpowerplant-axl', 'consequence ↑'],
      ['moral', 0, 404, 800, 0, 'moral tpowerplant-moral', '<span>Permits, isolation and barriers make dangerous energy safe</span>']
    ]).concat(LAYERS.map(function (l, k) {
      return ['ly' + k, 140 + k * 160, 160, 140, 190, 'tpowerplant-node ' + l[2], (k + 1) + ' · ' + l[0] + '<small>' + l[1] + '</small>'];
    })).concat(GRID).concat(RISK.map(function (r, k) {
      var xy = cellXY(r[1], r[2]);
      return ['rk' + k, xy.x + 6, xy.y + 10, 34, 0, 'tpowerplant-tag gray', 'R' + (k + 1)];
    })),
    css0: { flt: { left: '20px' } },
    steps: [
      { k: ['h1', 'z1', 'z2', 'z3'], say: 'A plant stores huge energy: <b>steam</b> at high pressure, fast <b>rotating</b> machines, <b>high voltage</b>, fuel and hydrogen (used to cool many generators), and in nuclear plants, <b>radiation</b>.',
        on: HZ },
      { k: ['h2', 'w1'], say: 'No one opens equipment without a <b>permit to work</b>: what the job is, what the hazards are, what must be isolated, and who signed for it.',
        on: HZ + ' permit' },
      { k: 'w2', say: 'Then <b>isolate</b>: close the valves on both sides, open the drain, open the pump breaker, and put <b>personal locks</b> and tags on each one.',
        on: HZ + ' permit ' + ISO.replace(' gl', ''), tone: { v1: 'red', v2: 'red', drn: 'green', brk: 'red' } },
      { k: 'w3', say: '<b>Prove it is dead</b> before touching it: the pressure must read zero. Many accidents happened because someone isolated the wrong valve.',
        on: HZ + ' permit ' + ISO, tone: { v1: 'red', v2: 'red', drn: 'green', brk: 'red' },
        set: { gl: 'pressure between the valves: <b>0.0 MPa</b>: safe to open' } },
      { k: ['h3', 'd1', 'd2'], say: '<b>Defence in depth</b>: several independent barriers. Here a fault gets past prevention and control, but the <b>protection</b> layer trips the unit before harm is done.',
        on: 'ly0 ly1 ly2 ly3 flt', css: { flt: { left: '470px' } }, tone: { ly2: 'red' }, flash: 'ly2' },
      { k: ['h4', 'j1', 'j2', 'j3'], say: 'In Japan, thermal and hydro plant safety falls under the <b>Electricity Business Act</b> (METI). Nuclear plants answer to the <b>Nuclear Regulation Authority</b>, set up in 2012, with new standards since 2013.',
        on: 'regm regn' },
      { k: ['h5'], say: 'To decide what to fix first, place each risk on a grid: <b>likelihood × consequence</b>. Four risks from this plant\'s register:',
        on: GRIDIDS + ' xlab ylab rk0 rk1 rk2 rk3 rlist',
        set: { rlist: hd('Risk register') + RISK.map(function (r, k) { return li('<b>R' + (k + 1) + '</b> ' + r[0] + ': ' + r[1] + ' × ' + r[2]); }).join('') } },
      { k: 'r1', say: 'Ranked by score, the top risk is <b>' + RISK[ORDER[0]][0] + '</b> (' + SCORE[ORDER[0]] + '), not the dramatic steam burst (' + SCORE[2] + '). Cut the biggest first.',
        on: GRIDIDS + ' xlab ylab rk0 rk1 rk2 rk3 rlist', tone: { rk3: 'red' },
        set: { rlist: hd('Ranked') + ORDER.map(function (k, n) { return li((n + 1) + '. <b>R' + (k + 1) + '</b> ' + RISK[k][0] + ': <b>' + SCORE[k] + '</b>'); }).join('') } },
      { k: ['h6', 't1'], say: 'Permits, isolation, independent barriers, regulation and risk ranking all do one job: keep the plant\'s energy <b>away from people</b>.',
        on: GRIDIDS + ' xlab ylab rk0 rk1 rk2 rk3 rlist moral', tone: { rk3: 'red' }, wait: 4600 }
    ]
  }));

  /* ======================= 9. Digital twins and AI ======================= */
  /* bearing temperature, °C, one value an hour: what a model of normal behaviour predicts vs the actual reading */
  var PRED = [62, 63, 63, 64, 64, 63, 63, 62], ACT = [62, 63, 64, 66, 69, 71, 74, 77], RES_LIM = 4, FIXED_ALARM = 80;
  var RES = ACT.map(function (v, k) { return v - PRED[k]; });
  var FLAG = RES.findIndex(function (r) { return r > RES_LIM; });
  var FUEL_BN = 30, GAIN = 0.5, SAVE_M = FUEL_BN * 1000 * GAIN / 100;
  if (RES.join() !== '0,0,1,2,5,8,11,15' || FLAG !== 4 || Math.max.apply(null, ACT) >= FIXED_ALARM || SAVE_M !== 150) throw new Error('pp-digital-ai: data drifted');
  var AX = 80, ASX = 60, AB = 370, ASY = 8, AMIN = 55;
  var ax = function (k) { return AX + k * ASX; }, ay = function (t) { return AB - (t - AMIN) * ASY; };
  var pth = function (arr, from, to) { var p = []; for (var k = from; k <= to; k++) p.push(ax(k) + ' ' + ay(arr[k])); return 'M ' + p.join(' L '); };
  var USES = [['Anomaly detection', 'spot unusual patterns early', 'blue'], ['Predictive maintenance', 'estimate time to failure', 'amber'],
    ['Combustion optimisation', 'suggest better settings', 'green'], ['Forecasting', 'demand, solar, prices', 'purple']];
  var CH = 'atitle aax ap ' + RES.map(function (r, k) { return 'rs' + k; }).join(' ');
  S.push(lesson({
    level: 'adv', id: 'pp-digital-ai', pre: 'a3', title: 'Digital Twins and AI in the Plant', pillar: 'Digital &amp; AI', file: 'digital-ai.md',
    tag: 'AI learns what <b>normal</b> looks like, flags drift <b>before</b> a fixed alarm would, and advises operators, who stay <b>in control</b>.',
    notes: [
      ['h1', '# Where AI helps'],
      ['u1', 'Anomaly detection: spot unusual sensor patterns early'],
      ['u2', 'Predictive maintenance: estimate the time to failure'],
      ['u3', 'Combustion and heat-rate optimisation: suggest better settings'],
      ['u4', 'Forecasting: demand, solar output, prices'],
      ['b1', ''],
      ['h2', '# Anomaly detection, step by step'],
      ['a1', 'A model learns normal behaviour from healthy history'],
      ['a2', 'It predicts what a sensor should read now'],
      ['a3', 'Residual = actual − predicted; a large residual raises a flag'],
      ['b2', ''],
      ['h3', '# Digital twin'],
      ['d1', 'A model of the unit fed by live data: test "what if" safely'],
      ['b3', ''],
      ['h4', '# Guardrails'],
      ['g1', 'Advisory first: AI suggests, operators decide'],
      ['g2', 'Data leaves OT one way; models never write to the DCS directly'],
      ['g3', 'Check data quality: frozen or faulty sensors fool models'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'AI earns trust by catching problems early and leaving control with people']
    ],
    items: USES.map(function (u, k) {
      return ['u' + k, 40 + (k % 2) * 370, 70 + Math.floor(k / 2) * 150, 350, 0, 'card ' + u[2] + ' tpowerplant-box', hd(u[0]) + li(u[1])];
    }).concat([
      ['atitle', AX, 40, 440, 0, 'tpowerplant-cap', 'Turbine bearing temperature (°C) · last 8 hours'],
      ['aax', AX, AB, 7 * ASX + 20, 2, 'tpowerplant-axis', ''],
      ['ap', 20, ay(PRED[0]) - 8, 56, 0, 'tpowerplant-axl', PRED[0] + '°C'],
      ['afix', AX, ay(FIXED_ALARM), 7 * ASX + 20, 2, 'tpowerplant-hline red', '<span>fixed alarm ' + FIXED_ALARM + '°C</span>'],
      ['flag', ax(FLAG) - 7, ay(ACT[FLAG]) - 7, 14, 14, 'tpowerplant-dot red', ''],
      ['acard', 560, 50, 226, 0, 'card blue tpowerplant-box', ''],
      ['plant', 40, 120, 170, 60, 'tpowerplant-node gray', 'Unit 3<small>real plant</small>'],
      ['twin', 310, 120, 170, 60, 'tpowerplant-node purple', 'Digital twin<small>model + live data</small>'],
      ['eng', 580, 120, 170, 60, 'tpowerplant-node green', 'Engineer<small>asks "what if?"</small>'],
      ['wi', 180, 230, 440, 0, 'card purple tpowerplant-box', hd('What if we run at 30% load overnight?') + li('twin: heat rate +6%, steam temperature stays in limits, no extra start') + li('tested on the model, not the real unit')],
      ['ai', 310, 110, 170, 60, 'tpowerplant-node blue', 'AI model<small>reads historian copy</small>'],
      ['op', 580, 60, 170, 60, 'tpowerplant-node green', 'Operator<small>decides</small>'],
      ['dcs', 580, 200, 170, 60, 'tpowerplant-node gray', 'DCS<small>controls the unit</small>'],
      ['xno', 520, 214, 40, 0, 'tpowerplant-tag red', '✕'],
      ['frz', 40, 300, 720, 0, 'card amber tpowerplant-box', li('<b>Data quality:</b> a sensor stuck at the same value for 6 hours looks "very normal" to a model. Check for frozen, missing and out-of-range data first.')],
      ['moral', 0, 404, 800, 0, 'moral tpowerplant-moral', '<span>AI flags early; people stay in control</span>']
    ]).concat(RES.map(function (r, k) { return ['rs' + k, ax(k) - 24, AB + 8, 48, 0, 'tpowerplant-axl', (r > 0 ? '+' : '') + r]; })),
    wires: [['wp', pth(PRED, 0, 7), 'tpowerplant-cool'], ['wa1', pth(ACT, 0, 3), 'tpowerplant-pow'], ['wa2', pth(ACT, 3, 7), 'tpowerplant-pow'],
      ['wpt', 'M 210 150 L 308 150', 'tpowerplant-cool'], ['wte', 'M 480 150 L 578 150', 'tpowerplant-ok'],
      ['wao', 'M 480 130 L 578 95', 'tpowerplant-ok'], ['wad', 'M 480 150 L 578 225', 'tpowerplant-hot'], ['wsrc', 'M 210 150 L 308 140', 'tpowerplant-cool']],
    steps: [
      { k: ['h1', 'u1', 'u2', 'u3', 'u4'], say: 'AI in a plant is mostly four jobs: spot <b>anomalies</b>, predict <b>failures</b>, suggest better <b>settings</b>, and <b>forecast</b> demand, solar output and prices.',
        on: 'u0 u1 u2 u3' },
      { k: ['h2', 'a1', 'a2'], say: 'Anomaly detection first learns <b>normal</b>: from months of healthy history, it predicts what the bearing temperature <b>should</b> be now, given load and cooling.',
        on: CH.replace(/ rs\d/g, '') + ' acard', w: 'wp',
        set: { acard: hd('Model of normal') + li('inputs: load, cooling-water temp, oil temp') + li('output: expected bearing temp') + li('blue line = prediction') } },
      { k: 'a2', say: 'The actual reading (amber) follows the prediction for a few hours…',
        on: CH.replace(/ rs\d/g, '') + ' acard', w: 'wp wa1',
        set: { acard: hd('Hours 0–3') + li('actual ≈ predicted') + li('residual ' + RES[0] + ' to ' + RES[3] + '°C: normal') } },
      { k: 'a3', say: '…then pulls away. The <b>residual</b> (actual − predicted) passes ' + RES_LIM + '°C at hour ' + FLAG + ', and the model raises a <b>flag</b>.',
        on: CH + ' acard flag', w: 'wp wa1 wa2', tone: { acard: 'red' },
        set: { acard: hd('Flag at hour ' + FLAG) + li('residual <b>+' + RES[FLAG] + '°C</b> > ' + RES_LIM) + li('now <b>+' + RES[7] + '°C</b> and rising') + li('→ ask a field check') } },
      { k: 'a3', say: 'A fixed alarm at ' + FIXED_ALARM + '°C <b>has not even fired</b>: the reading is ' + ACT[7] + '°C. The model saw the drift hours earlier, because it knows what the value should be <b>for this load</b>.',
        on: CH + ' acard flag afix', w: 'wp wa1 wa2', tone: { acard: 'red' }, flash: 'afix' },
      { k: 'u3', say: 'Optimisation pays in small percentages: a <b>' + GAIN + '%</b> better heat rate on a ¥' + FUEL_BN + ' billion yearly fuel bill saves about <b>¥' + SAVE_M + ' million</b> a year.',
        on: 'u0 u1 u2 u3', tone: { u0: 'gray', u1: 'gray', u3: 'gray' }, flash: 'u2',
        set: { u2: hd(USES[2][0]) + li(USES[2][1]) + li('¥' + FUEL_BN + 'bn fuel × ' + GAIN + '% = <b>¥' + SAVE_M + 'M a year</b>') } },
      { k: ['h3', 'd1'], say: 'A <b>digital twin</b> is a model of the unit kept in step with live data. Engineers try "what if" questions on the twin, not on the real plant.',
        on: 'plant twin eng wi', w: 'wpt wte', send: [['plant', 'twin', 'live data']] },
      { k: ['h4', 'g1', 'g2', 'g3'], say: 'Guardrails: the model reads a <b>copy</b> of the data and <b>advises</b> the operator. It never writes to the DCS. And check data quality: a frozen sensor looks perfectly normal.',
        on: 'plant ai op dcs xno frz', w: 'wsrc wao wad', send: [['ai', 'op', 'advice']] },
      { k: ['h5', 't1'], say: 'AI earns trust in a plant by catching problems early, explaining why, and leaving the <b>decision with people</b>.',
        on: 'plant ai op dcs xno frz moral', w: 'wsrc wao wad', wait: 4400 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pp-maintenance': {
      facts: [['CBM', 'Condition-based maintenance: act on measured condition'], ['PdM', 'Predictive maintenance: forecast when a part will fail'],
        ['Planned outage', 'A scheduled shutdown for inspection and repair'], ['Forced outage', 'An unplanned shutdown caused by a failure'],
        ['CMMS', 'Computerised maintenance management system: work orders, parts, history'], ['Critical path', 'The longest chain of dependent tasks; it sets the outage length']],
      pitfalls: ['Setting alarm limits once and never reviewing them.', 'Collecting condition data that nobody trends or acts on.',
        'Letting the outage scope grow late, so the critical path moves and the return date slips.'],
      uses: ['Building a vibration or oil-analysis dashboard that raises CMMS work orders.', 'Planning outage windows against the demand calendar.', 'Making the business case for condition monitoring from avoided forced outages.'],
      interview: [{ q: 'When is run-to-failure the right strategy?', a: 'When the part is cheap, easy to replace and its failure has no safety or production impact, such as an office light.' },
        { q: 'A reading rises 0.9 mm/s a week and is 2.2 below the trip limit. How long is left?', a: 'About 2.2 ÷ 0.9 ≈ 2.4 weeks, so roughly 17 days, enough to plan a repair if the trend holds.' }]
    },
    'pp-safety': {
      facts: [['PTW', 'Permit to work: written approval for a specific job and its hazards'], ['LOTO', 'Lock-out / tag-out: physically lock isolation points with personal locks'],
        ['Zero energy', 'Proving no pressure, voltage or stored energy remains before work'], ['Defence in depth', 'Several independent layers of protection'],
        ['NRA', 'Nuclear Regulation Authority (原子力規制委員会), Japan\'s nuclear regulator since 2012'], ['電気事業法', 'Electricity Business Act, the main law for electric facilities, under METI']],
      pitfalls: ['Trusting a valve position on a screen instead of proving zero energy on site.', 'Treating barriers as independent when they share one sensor or one power supply.',
        'Ranking risks by how dramatic they sound rather than by likelihood × consequence.'],
      uses: ['Designing a digital permit-to-work and isolation app.', 'Running a risk workshop with operations and maintenance.', 'Explaining to an IT team why OT changes need safety sign-off.'],
      interview: [{ q: 'What does "prove zero energy" mean?', a: 'After isolating, test that no pressure, voltage or other stored energy is left, for example by checking a gauge or using a voltage tester, before anyone opens the equipment.' },
        { q: 'Who regulates nuclear safety in Japan?', a: 'The Nuclear Regulation Authority, set up in 2012 after the Fukushima Daiichi accident; its new regulatory standards took effect in 2013.' }]
    },
    'pp-digital-ai': {
      facts: [['Anomaly detection', 'Flagging data that differs from learned normal behaviour'], ['Residual', 'Actual value − predicted value'],
        ['Digital twin', 'A model of an asset kept in step with live data'], ['Advisory mode', 'AI suggests; a person decides and acts'],
        ['Data diode', 'A one-way network device: data can leave OT but nothing can come back'], ['Model drift', 'A model gets worse as the plant or its operation changes']],
      pitfalls: ['Training on data that includes the faults you want to detect, so they look normal.', 'Too many false flags: operators stop trusting the model.',
        'Letting a model write setpoints directly to the DCS without safety review.'],
      uses: ['Early warning on bearings, pumps and fans from historian data.', 'Combustion tuning advice for heat-rate gains.', 'Forecasting solar output to plan thermal unit commitment.'],
      interview: [{ q: 'Why can a model catch a fault before a fixed alarm?', a: 'It knows what the value should be for the current conditions, so it sees a gap between actual and expected long before the value reaches a fixed limit set for the worst case.' },
        { q: 'Name two guardrails for AI in a plant.', a: 'Keep it advisory so operators decide, and let data leave the OT network one way only, so no model can write to the control system.' }]
    }
  });
})();
