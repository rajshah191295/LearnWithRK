/* Transportation & Railways track: Intermediate lessons (level 'mid'): the train diagram and knock-on delays,
 * sizing the fleet and crews, and IC-card fare data with a sample architecture (gate → clearing → warehouse → KPIs).
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by fixed keys (notes().at), so the Japanese
 * copy stays aligned. Every step paints its full end state (kit().paint), so a deep link matches playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. CSS: intermediate.css (shared classes in core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var bn = function (n) { return '¥' + n + 'bn'; };
  var pct = function (a, b) { return Math.round(100 * a / b); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="trailways-li">' + h + '</div>'; };
  /* notes panel: rows are [key, text]; at('key', ...) -> 0-indexed line numbers, found by fixed key (survives translation) */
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
  /* one lesson's stage kit: every id is trailways-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'trailways-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 400, '<span>' + text + '</span>', { w: 800, cls: 'moral trailways-moral hidden' }); },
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
  var S = [];

  /* ======================= 1. The train diagram (ダイヤ) ======================= */
  var N1 = notes('rw-diagram', [
    ['h', '# The train diagram (ダイヤ)'],
    ['axes', 'Time runs across, stations run down'],
    ['line', 'One train = one line: slope = speed, flat part = stop at a station'],
    ['head', 'Headway: one train every 6 minutes = 10 trains an hour'],
    ['b1', ''],
    ['h2', '# A delay spreads'],
    ['delay', 'Train 3 is held 7 minutes at Midori (a door fault)'],
    ['rule', 'Rule: trains stay at least 2 minutes apart'],
    ['knock', 'Train 4 is held 7 − (6 − 2) = 3 minutes'],
    ['absorb', 'Train 5 runs on time: the slack absorbed the rest'],
    ['b2', ''],
    ['h3', '# Recovery tools'],
    ['tools', 'Hold trains, turn trains back early, skip stops, cancel a trip']
  ]);
  /* Hoshino line, outbound: run minutes between 5 stations, 1-minute stops, a train every 6 minutes */
  var D_STN = ['Central', 'Kita', 'Midori', 'Oka', 'Sakura'];
  var D_RUN = [4, 4, 3, 4], D_DWELL = 1, D_H = 6, D_SEP = 2, D_DEP = [0, 6, 12, 18, 24, 30, 36, 42];
  var D_LATE = 7, D_AT = 2;                     /* train 3 (index 2) held 7 extra minutes at Midori */
  var D_TRIP = sum(D_RUN) + D_DWELL * (D_RUN.length - 1);
  var dTimes = function (t0, extra) {             /* [[t, station]] corner points of one train path; extra = {station: minutes} */
    var t = t0, pts = [[t, 0]];
    for (var i = 0; i < D_RUN.length; i++) {
      t += D_RUN[i]; pts.push([t, i + 1]);
      if (i < D_RUN.length - 1) { t += D_DWELL + ((extra || {})[i + 1] || 0); pts.push([t, i + 1]); }
    }
    return pts;
  };
  var dDepart = function (pts, s) { for (var k = pts.length - 1; k >= 0; k--) if (pts[k][1] === s) return pts[k][0]; return -1; };
  var D_KNOCK = Math.max(0, D_LATE - (D_H - D_SEP));
  var dLead = dTimes(D_DEP[2], (function () { var o = {}; o[D_AT] = D_LATE; return o; })());
  var dFollow = dTimes(D_DEP[3], { 1: D_KNOCK });        /* held at Kita, so it reaches Midori after the late train left */
  var dNext = dTimes(D_DEP[4]);
  if (D_TRIP !== 18 || D_KNOCK !== 3 || 60 / D_H !== 10 ||
      dDepart(dFollow, D_AT) - dDepart(dLead, D_AT) < D_SEP || dDepart(dFollow, D_AT) - dDepart(dLead, D_AT) > D_SEP + 1 ||
      dDepart(dNext, D_AT) - dDepart(dFollow, D_AT) < D_SEP || D_DEP[7] + D_TRIP !== 60) throw new Error('rw-diagram: data drifted');
  var kd = kit('dia');
  var DX = function (t) { return 110 + t * 8; }, DY = function (s) { return 50 + s * 70; };
  var dPath = function (pts) { return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + DX(p[0]) + ' ' + DY(p[1]); }).join(' '); };
  var D_ALLT = D_DEP.map(function (t, k) { return 't' + k; }).join(' ');
  var D_AX = 'g0 g1 g2 g3 g4 n0 n1 n2 n3 n4 v0 v1 v2 v3 v4 v5 v6 x0 x1 x2 x3 x4 x5 x6';
  S.push({
    level: 'mid', id: 'rw-diagram', title: 'The Train Diagram: A Timetable You Can See', pillar: 'Operations', file: 'diagram.md',
    tag: 'Railways plan on a <b>time–distance diagram</b>: every train is a line, and the gaps between lines are the <b>slack</b> that absorbs delays.',
    code: N1.code,
    html: svg(D_DEP.map(function (t, k) { return kd.wire('t' + k, dPath(dTimes(t)), { cls: 'trailways-wblue trailways-thick', marker: 'none' }); }).join('') +
        kd.wire('late', dPath(dLead), { cls: 'trailways-wred trailways-thick', marker: 'none' }) +
        kd.wire('knock', dPath(dFollow), { cls: 'trailways-wamber trailways-thick', marker: 'none' })) +
      D_STN.map(function (n, s) {
        return kd.box('g' + s, 110, DY(s), '', { w: 480, cls: 'trailways-hl' }) +
          kd.box('n' + s, 6, DY(s) - 9, n, { w: 96, cls: 'trailways-st trailways-r' });
      }).join('') +
      [0, 10, 20, 30, 40, 50, 60].map(function (t, k) {
        return kd.box('v' + k, DX(t), DY(0), '', { w: 1, h: DY(4) - DY(0), cls: 'trailways-vline' }) +
          kd.box('x' + k, DX(t) - 24, DY(4) + 10, t === 60 ? '08:00' : '07:' + (t < 10 ? '0' : '') + t, { w: 48, cls: 'trailways-ax trailways-c' });
      }).join('') +
      kd.box('mk', DX((dLead[3][0] + dLead[4][0]) / 2) - 11, DY(D_AT) - 30, '!', { w: 22, h: 22, cls: 'trailways-x' }) +
      kd.box('c1', 605, 50, hd('One train') + '<div class="field"><i>Running</i><b>' + sum(D_RUN) + ' min</b></div><div class="field"><i>3 stops</i><b>' + D_DWELL * 3 + ' min</b></div><div class="field"><i>Trip</i><b>' + D_TRIP + ' min</b></div>', { w: 185, cls: 'card blue trailways-card' }) +
      kd.box('c2', 605, 50, hd('Headway') + '<div class="field"><i>Every</i><b>' + D_H + ' min</b></div><div class="field"><i>Per hour</i><b>' + 60 / D_H + '</b></div>', { w: 185, cls: 'card blue trailways-card' }) +
      kd.box('c3', 605, 50, hd('Knock-on delay') + li('Late by <b>' + D_LATE + '</b>') + li('Slack ' + D_H + ' − ' + D_SEP + ' = <b>' + (D_H - D_SEP) + '</b>') + li('Next train <b>+' + D_KNOCK + ' min</b>'), { w: 185, cls: 'card amber trailways-card' }) +
      kd.box('c4', 605, 50, hd('Train 5') + li('Normal gap is enough: <b>on time</b>.'), { w: 185, cls: 'card green trailways-card' }) +
      kd.box('c5', 605, 50, hd('Recovery tools') + li('Hold trains') + li('Turn back early') + li('Skip stops') + li('Cancel a trip'), { w: 185, cls: 'card purple trailways-card' }) +
      kd.moral('Slack between the lines is what absorbs delays'),
    steps: [
      { line: N1.at('h', 'axes'), say: 'A <b>train diagram</b> puts time across the page and the stations down the side. Japanese railways call the timetable the <b>ダイヤ</b>, from “diagram”.', run: function (a) {
        kd.paint(a, D_AX); kd.wires(a, '');
      }, wait: 3800 },
      { line: N1.at('line'), say: 'One train is one line. A <b>steep</b> part means fast running; a <b>flat</b> part is a stop at a station.', run: function (a) {
        kd.paint(a, D_AX + ' c1'); kd.wires(a, 't0');
      }, wait: 3800 },
      { line: N1.at('head'), say: 'Repeat the line every <b>' + D_H + ' minutes</b> and you have the service: <b>' + 60 / D_H + ' trains an hour</b>. The equal gaps are the <b>headway</b>.', run: function (a) {
        kd.paint(a, D_AX + ' c2'); kd.wires(a, D_ALLT);
      }, wait: 4000 },
      { line: N1.at('h2', 'delay'), say: 'A door fault holds <b>train 3</b> at Midori for <b>' + D_LATE + ' extra minutes</b>. Its line goes flat, then carries on late.', run: function (a) {
        kd.paint(a, D_AX + ' mk'); kd.wires(a, D_ALLT.replace('t2 ', '') + ' late'); a.flash(kd.id('mk'));
      }, wait: 4000 },
      { line: N1.at('rule'), say: 'Signals keep trains at least <b>' + D_SEP + ' minutes</b> apart, so the next train cannot simply run on its plan.', run: function (a) {
        kd.paint(a, D_AX + ' mk'); kd.wires(a, D_ALLT.replace('t2 ', '') + ' late');
      }, wait: 3600 },
      { line: N1.at('knock'), say: 'Train 4 had <b>' + (D_H - D_SEP) + ' minutes</b> of slack, so it is held only <b>' + D_KNOCK + ' minutes</b> (at Kita). That is a <b>knock-on delay</b>.', run: function (a) {
        kd.paint(a, D_AX + ' mk c3'); kd.wires(a, D_ALLT.replace('t2 ', '').replace('t3 ', '') + ' late knock');
      }, wait: 4200 },
      { line: N1.at('absorb'), say: 'Train 5 already has a normal gap behind train 4, so it runs <b>on time</b>. The slack absorbed what was left.', run: function (a) {
        kd.paint(a, D_AX + ' mk c4'); kd.wires(a, D_ALLT.replace('t2 ', '').replace('t3 ', '') + ' late knock'); a.flash(kd.id('c4'));
      }, wait: 3800 },
      { line: N1.at('h3', 'tools'), say: 'With bigger delays, controllers <b>hold</b> trains to even the gaps, <b>turn trains back</b> early, skip stops or cancel a trip.', run: function (a) {
        kd.paint(a, D_AX + ' mk c5'); kd.wires(a, D_ALLT.replace('t2 ', '').replace('t3 ', '') + ' late knock');
      }, wait: 4000 },
      { line: N1.at('head', 'knock'), say: 'A tight diagram carries more trains, but a loose one recovers faster. Planners choose the slack on purpose.', run: function (a) {
        kd.paint(a, D_AX + ' moral'); kd.wires(a, D_ALLT);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. How many trains and crews ======================= */
  var N2 = notes('rw-fleet', [
    ['h', '# How many trains do we need?'],
    ['cycle', 'Cycle time = out 18 + turn 6 + back 18 + turn 6 = 48 min'],
    ['formula', 'Trains in service = cycle time ÷ headway'],
    ['peak', 'Peak: every 3 min → 16 trains'],
    ['spare', 'Spares for faults and maintenance: +10% → fleet of 18'],
    ['b1', ''],
    ['h2', '# Maintenance'],
    ['mid', 'Midday: only 8 trains run, so the rest can be inspected'],
    ['ladder', 'Short checks every few days, bigger ones by months or km, overhaul every few years'],
    ['b2', ''],
    ['h3', '# Crews'],
    ['crew', '180 train-hours a day ÷ 4.5 hours driving per shift = 40 shifts'],
    ['roster', 'Days off, leave and training: × 1.5 = 60 drivers'],
    ['turn', 'Turn trains in 3 minutes instead of 6: 14 trains, 2 fewer to buy']
  ]);
  var F_RUN = 18, F_TURN = 6, F_HOFF = 6, F_HPK = 3, F_SPARE = 0.10;
  var F_CYC = 2 * (F_RUN + F_TURN), F_OFF = F_CYC / F_HOFF, F_PK = F_CYC / F_HPK, F_FLEET = Math.ceil(F_PK * (1 + F_SPARE));
  var F_CYC2 = 2 * (F_RUN + 3), F_PK2 = F_CYC2 / F_HPK;
  var F_DAY = [[4, 16], [12, 8], [4, 5]];                  /* hours a day × trains running */
  var F_TH = sum(F_DAY.map(function (r) { return r[0] * r[1]; })), F_DRIVE = 4.5, F_SHIFTS = F_TH / F_DRIVE, F_DRV = F_SHIFTS * 1.5;
  if (F_CYC !== 48 || F_OFF !== 8 || F_PK !== 16 || F_FLEET !== 18 || F_TH !== 180 || F_SHIFTS !== 40 || F_DRV !== 60 ||
      F_CYC2 !== 42 || F_PK2 !== 14) throw new Error('rw-fleet: data drifted');
  var kf = kit('fleet');
  var LX = 40, LY = 70, LW = 360, LH = 200, LP = 2 * (LW + LH);
  var fAt = function (p) {                                   /* point on the loop at fraction p (top edge goes right) */
    var d = (p % 1) * LP;
    if (d < LW) return [LX + d, LY];
    if (d < LW + LH) return [LX + LW, LY + d - LW];
    if (d < 2 * LW + LH) return [LX + LW - (d - LW - LH), LY + LH];
    return [LX, LY + LH - (d - 2 * LW - LH)];
  };
  var F_MAX = F_FLEET;
  var fDepot = function (k) { return [54 + (k % 10) * 34, 332 + Math.floor(k / 10) * 24]; };
  /* place: n trains on the loop, the next d trains in the depot, the rest hidden */
  var fPlace = function (a, n, d) {
    var on = [];
    for (var k = 0; k < F_MAX; k++) {
      var p = k < n ? fAt(k / n) : fDepot(k - n);
      a.move(kf.id('u' + k), Math.round(p[0] - 14), Math.round(p[1] - 9));
      kf.tone(a, 'u' + k, k < n ? 'blue' : 'amber');
      if (k < n + d) on.push('u' + k);
    }
    return on.join(' ');
  };
  var fUnits = ''; for (var u = 0; u < F_MAX; u++) fUnits += kf.box('u' + u, fDepot(u)[0] - 14, fDepot(u)[1] - 9, u + 1, { w: 28, h: 18, cls: 'trailways-tok blue' });
  var F_BASE = 'loop c t1 t2 dp';
  S.push({
    level: 'mid', id: 'rw-fleet', title: 'Trains and Crews: Sizing the Fleet', pillar: 'Resources', file: 'fleet.md',
    tag: 'The number of trains you need is simply <b>cycle time ÷ headway</b>, plus spares; crews follow from the train-hours.',
    code: N2.code,
    html: kf.box('loop', LX, LY, '', { w: LW, h: LH, cls: 'trailways-loop' }) +
      kf.box('t1', LX - 30, LY + LH / 2 - 30, '<b>Central</b>', { w: 70, h: 60, cls: 'trailways-node blue' }) +
      kf.box('t2', LX + LW - 40, LY + LH / 2 - 30, '<b>Sakura</b>', { w: 70, h: 60, cls: 'trailways-node blue' }) +
      kf.box('c', LX + 100, LY + LH / 2 - 22, 'out ' + F_RUN + ' → turn ' + F_TURN + '<br>back ' + F_RUN + ' → turn ' + F_TURN, { w: 160, cls: 'trailways-cap trailways-c' }) +
      kf.box('dp', 40, 296, '<b>Depot</b>', { w: 360, h: 82, cls: 'trailways-depot' }) +
      fUnits +
      kf.box('k1', 430, 60, hd('Cycle time') + '<div class="field"><i>Out + back</i><b>' + 2 * F_RUN + ' min</b></div><div class="field"><i>Two turnarounds</i><b>' + 2 * F_TURN + ' min</b></div><div class="field"><i>Total</i><b>' + F_CYC + ' min</b></div>', { w: 340, cls: 'card blue trailways-card' }) +
      kf.box('k2', 430, 60, hd('Trains in service') + '<div class="field"><i>Every ' + F_HOFF + ' min</i><b>' + F_CYC + ' ÷ ' + F_HOFF + ' = ' + F_OFF + '</b></div>', { w: 340, cls: 'card blue trailways-card' }) +
      kf.box('k3', 430, 60, hd('Morning peak') + '<div class="field"><i>Every ' + F_HPK + ' min</i><b>' + F_CYC + ' ÷ ' + F_HPK + ' = ' + F_PK + '</b></div>', { w: 340, cls: 'card red trailways-card' }) +
      kf.box('k4', 430, 60, hd('Fleet to buy') + '<div class="field"><i>Peak trains</i><b>' + F_PK + '</b></div><div class="field"><i>Spares +10%</i><b>' + (F_FLEET - F_PK) + '</b></div><div class="field"><i>Fleet</i><b>' + F_FLEET + '</b></div>', { w: 340, cls: 'card amber trailways-card' }) +
      kf.box('k5', 430, 60, hd('Midday window') + li('<b>' + F_OFF + '</b> trains run, <b>' + (F_FLEET - F_OFF) + '</b> wait in the depot: time for checks and cleaning.'), { w: 340, cls: 'card green trailways-card' }) +
      kf.box('k6', 430, 60, hd('Maintenance ladder') + li('<b>Short check</b>: every few days') + li('<b>Regular inspection</b>: by months or km') + li('<b>Overhaul</b>: every few years'), { w: 340, cls: 'card purple trailways-card' }) +
      kf.box('k7', 430, 60, hd('Drivers') + '<div class="field"><i>Train-hours a day</i><b>' + F_TH + '</b></div><div class="field"><i>÷ ' + F_DRIVE + ' h per shift</i><b>' + F_SHIFTS + ' shifts</b></div><div class="field"><i>× 1.5 days off, leave</i><b>' + F_DRV + ' drivers</b></div>', { w: 340, cls: 'card gray trailways-card' }) +
      kf.box('k8', 430, 60, hd('Faster turnaround') + '<div class="field"><i>Cycle</i><b>' + F_CYC2 + ' min</b></div><div class="field"><i>Peak trains</i><b>' + F_CYC2 + ' ÷ ' + F_HPK + ' = ' + F_PK2 + '</b></div>' + li('<b>' + (F_PK - F_PK2) + ' fewer</b> trains to buy and maintain'), { w: 340, cls: 'card green trailways-card' }) +
      kf.moral('Trains = cycle time ÷ headway; every minute of turnaround costs trains'),
    steps: [
      { line: N2.at('h', 'cycle'), say: 'A train runs out to Sakura, turns around, comes back and turns again. That round trip takes <b>' + F_CYC + ' minutes</b>: the <b>cycle time</b>.', run: function (a) {
        var u = fPlace(a, 1, 0); kf.paint(a, F_BASE + ' k1 ' + u);
      }, wait: 3800 },
      { line: N2.at('formula'), say: 'To have a train every <b>' + F_HOFF + ' minutes</b>, you need ' + F_CYC + ' ÷ ' + F_HOFF + ' = <b>' + F_OFF + ' trains</b> on the loop at once.', run: function (a) {
        var u = fPlace(a, F_OFF, 0); kf.paint(a, F_BASE + ' k2 ' + u);
      }, wait: 3800 },
      { line: N2.at('peak'), say: 'The morning peak wants a train every <b>' + F_HPK + ' minutes</b>: ' + F_CYC + ' ÷ ' + F_HPK + ' = <b>' + F_PK + ' trains</b> running at once.', run: function (a) {
        var u = fPlace(a, F_PK, 0); kf.paint(a, F_BASE + ' k3 ' + u);
      }, wait: 3800 },
      { line: N2.at('spare'), say: 'Some trains are always in for repairs or checks, so add about <b>10%</b> spares. The fleet to buy is <b>' + F_FLEET + '</b>.', run: function (a) {
        var u = fPlace(a, F_PK, F_FLEET - F_PK); kf.paint(a, F_BASE + ' k4 ' + u);
      }, wait: 4000 },
      { line: N2.at('h2', 'mid'), say: 'At midday only <b>' + F_OFF + '</b> trains run. The other <b>' + (F_FLEET - F_OFF) + '</b> go to the depot, which gives a daily window for checks and cleaning.', run: function (a) {
        var u = fPlace(a, F_OFF, F_FLEET - F_OFF); kf.paint(a, F_BASE + ' k5 ' + u);
      }, wait: 4000 },
      { line: N2.at('ladder'), say: 'Maintenance is a <b>ladder</b>: short checks every few days, bigger inspections by time or distance, and a full overhaul every few years.', run: function (a) {
        var u = fPlace(a, F_OFF, F_FLEET - F_OFF); kf.paint(a, F_BASE + ' k6 ' + u);
      }, wait: 4000 },
      { line: N2.at('h3', 'crew', 'roster'), say: 'Crews follow the trains: <b>' + F_TH + ' train-hours</b> a day make ' + F_SHIFTS + ' driving shifts, and days off and leave turn that into <b>' + F_DRV + ' drivers</b>.', run: function (a) {
        var u = fPlace(a, F_PK, F_FLEET - F_PK); kf.paint(a, F_BASE + ' k7 ' + u);
      }, wait: 4400 },
      { line: N2.at('turn'), say: 'Cut each turnaround from ' + F_TURN + ' to 3 minutes and the cycle drops to <b>' + F_CYC2 + '</b>: the same peak needs only <b>' + F_PK2 + ' trains</b>.', run: function (a) {
        var u = fPlace(a, F_PK2, 0); kf.paint(a, F_BASE + ' k8 ' + u);
      }, wait: 4200 },
      { line: N2.at('formula', 'turn'), say: 'Fleet, depots and crews all come from one sum. Faster turnarounds and shorter stops save <b>whole trains</b>.', run: function (a) {
        var u = fPlace(a, F_PK, F_FLEET - F_PK); kf.paint(a, F_BASE + ' moral ' + u);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. IC cards, gates and fare data ======================= */
  var N3 = notes('rw-fare', [
    ['h', '# One trip, tap in to tap out'],
    ['in', 'Tap in at Kita: the gate writes the entry station on the card'],
    ['out', 'Tap out at Central: the gate works out the fare and takes it from the card'],
    ['batch', 'Gates send trip records to the station server, then the central fare system'],
    ['b1', ''],
    ['h2', '# Two operators, one tap'],
    ['clear', 'A through trip: the clearing system pays each operator its share'],
    ['b2', ''],
    ['h3', '# From taps to decisions'],
    ['od', 'Tap pairs become an origin–destination (OD) matrix'],
    ['kpi', 'KPIs: riders, fare revenue, on-time rate, congestion'],
    ['privacy', 'Travel history is personal data: anonymise before sharing']
  ]);
  var R_BAL = 2000, R_FARE = 230, R_A = 200, R_B = 180;      /* ¥ */
  var R_OD = [[0, 1800, 900, 6200], [1500, 0, 400, 5100], [700, 300, 0, 3900], [5600, 4800, 3500, 0]];
  var R_ODN = ['Sakura', 'Oka', 'Kita', 'Central'];
  var R_TOT = sum(R_OD.map(sum)), R_MAX = Math.max.apply(null, R_OD.map(function (r) { return Math.max.apply(null, r); }));
  var R_PLAN = 1040, R_LATE = 31;                            /* trains a day; trains 1 minute late or more */
  var R_OTP = Math.round(1000 * (R_PLAN - R_LATE) / R_PLAN) / 10;
  if (R_BAL - R_FARE !== 1770 || R_A + R_B !== 380 || R_TOT !== 34700 || R_MAX !== 6200 || R_OTP !== 97) throw new Error('rw-fare: data drifted');
  var kr = kit('fare');
  var R_NODES = [['card', 20, '🪪', 'IC card', 'stores the balance'], ['gate', 180, '🚧', 'Gate', 'works offline'], ['srv', 340, '🖥️', 'Station server', 'collects records'],
    ['cfs', 500, '🏢', 'Central fare system', 'all trips'], ['clr', 660, '⚖️', 'Clearing', 'splits fares']];
  var rNodes = R_NODES.map(function (n) {
    return kr.box(n[0], n[1], 30, '<span class="trailways-ico">' + n[2] + '</span><b>' + n[3] + '</b><small>' + n[4] + '</small>', { w: 130, h: 84, cls: 'trailways-node blue' });
  }).join('') +
    kr.box('dwh', 500, 150, '<span class="trailways-ico">🗄️</span><b>Data warehouse</b>', { w: 130, h: 64, cls: 'trailways-node purple' }) +
    kr.box('bi', 300, 150, '<span class="trailways-ico">📊</span><b>KPI dashboards</b>', { w: 150, h: 64, cls: 'trailways-node green' }) +
    kr.box('opb', 660, 150, '<span class="trailways-ico">🚆</span><b>Operator B</b>', { w: 130, h: 64, cls: 'trailways-node amber' });
  var rOd = '<table class="trailways-od"><tr><th>from \\ to</th>' + R_ODN.map(function (n) { return '<th>' + n + '</th>'; }).join('') + '</tr>' +
    R_OD.map(function (r, i) {
      return '<tr><th>' + R_ODN[i] + '</th>' + r.map(function (v) { return '<td' + (v === R_MAX ? ' class="trailways-hot"' : '') + '>' + (v ? num(v) : '–') + '</td>'; }).join('') + '</tr>';
    }).join('') + '</table>';
  var R_ARCH = 'card gate srv cfs clr';
  S.push({
    level: 'mid', id: 'rw-fare', title: 'IC Cards, Gates and Fare Data', pillar: 'Systems & data', file: 'fare.md',
    tag: 'A tap at the gate starts a <b>data chain</b>: fare, clearing between operators, an <b>OD matrix</b> and the KPIs managers watch.',
    code: N3.code,
    html: svg(kr.wire('w0', 'M 150 72 L 178 72', {}) + kr.wire('w1', 'M 310 72 L 338 72', {}) + kr.wire('w2', 'M 470 72 L 498 72', {}) +
        kr.wire('w3', 'M 630 72 L 658 72', {}) + kr.wire('w4', 'M 725 114 L 725 148', {}) + kr.wire('w5', 'M 565 114 L 565 148', {}) +
        kr.wire('w6', 'M 498 182 L 452 182', {})) +
      rNodes +
      kr.box('bal', 20, 236, hd('Card at Kita gate') + '<div class="field"><i>Balance</i><b>¥' + num(R_BAL) + '</b></div><div class="field"><i>Entry</i><b>Kita 07:52</b></div>', { w: 300, cls: 'card blue trailways-card' }) +
      kr.box('bal2', 20, 236, hd('Card at Central gate') + '<div class="field"><i>Fare</i><b>−¥' + R_FARE + '</b></div><div class="field"><i>Balance</i><b>¥' + num(R_BAL - R_FARE) + '</b></div>' + li('All on the card: the gate needs no network.'), { w: 300, cls: 'card green trailways-card' }) +
      kr.box('rec', 340, 236, hd('Trip record') + '<div class="trailways-cap">card ID · Kita → Central · 07:52–08:09 · ¥' + R_FARE + '</div>', { w: 300, cls: 'card gray trailways-card' }) +
      kr.box('split', 20, 236, hd('Through trip, ¥' + (R_A + R_B)) + '<div class="field"><i>Hoshino part</i><b>¥' + R_A + '</b></div><div class="field"><i>Operator B part</i><b>¥' + R_B + '</b></div>' + li('The clearing system pays B its share.'), { w: 340, cls: 'card amber trailways-card' }) +
      kr.box('od', 20, 228, hd('OD matrix · trips a day') + rOd, { w: 470, cls: 'card purple trailways-card' }) +
      kr.box('kpi', 510, 236, hd('KPIs') + '<div class="field"><i>Trips a day</i><b>' + num(R_TOT) + '</b></div><div class="field"><i>On-time rate</i><b>' + R_OTP + '%</b></div>' + li(R_LATE + ' of ' + num(R_PLAN) + ' trains were 1+ min late.'), { w: 270, cls: 'card green trailways-card' }) +
      kr.box('priv', 510, 236, hd('Privacy') + li('A card ID plus trips shows where someone lives and works.') + li('Share only <b>aggregated</b> counts.'), { w: 270, cls: 'card red trailways-card' }) +
      kr.moral('Every tap is a fare, a payment and a data point'),
    steps: [
      { line: N3.at('h', 'in'), say: 'A rider taps an <b>IC card</b> at Kita. Japanese cards such as Suica <b>store the balance on the card</b>, and the gate writes the entry station onto it.', run: function (a) {
        kr.paint(a, 'card gate bal'); kr.wires(a, 'w0'); kr.mark(a, R_ARCH, 'card gate', 'trailways-on');
      }, wait: 4000 },
      { line: N3.at('out'), say: 'At Central the gate reads the entry, works out the <b>¥' + R_FARE + '</b> fare and writes the new balance, in a fraction of a second, with no network call.', run: function (a) {
        kr.paint(a, 'card gate bal2'); kr.wires(a, 'w0'); kr.mark(a, R_ARCH, 'gate', 'trailways-on'); a.flash(kr.id('bal2'));
      }, wait: 4200 },
      { line: N3.at('batch'), say: 'Afterwards the gates send <b>trip records</b> to the station server, and from there to the <b>central fare system</b>, which holds every trip.', run: function (a) {
        kr.paint(a, 'card gate srv cfs rec'); kr.wires(a, 'w0 w1 w2'); kr.mark(a, R_ARCH, 'srv cfs', 'trailways-on');
        a.send(kr.id('gate'), kr.id('srv'), 'trip'); a.later(800, function () { a.send(kr.id('srv'), kr.id('cfs'), 'trips'); });
      }, wait: 4000 },
      { line: N3.at('h2', 'clear'), say: 'Many trips run onto <b>another operator</b>. The rider pays ¥' + (R_A + R_B) + ' in one tap; the <b>clearing</b> system pays Operator B its ¥' + R_B + '.', run: function (a) {
        kr.paint(a, R_ARCH + ' opb split'); kr.wires(a, 'w0 w1 w2 w3 w4'); kr.mark(a, R_ARCH, 'clr', 'trailways-on');
        a.send(kr.id('clr'), kr.id('opb'), '¥' + R_B);
      }, wait: 4200 },
      { line: N3.at('h3', 'od'), say: 'In the <b>data warehouse</b>, tap-in and tap-out pairs become an <b>OD matrix</b>: how many people travel from each station to each other station.', run: function (a) {
        kr.paint(a, R_ARCH + ' opb dwh od'); kr.wires(a, 'w0 w1 w2 w3 w4 w5'); kr.mark(a, R_ARCH, '', 'trailways-on');
      }, wait: 4200 },
      { line: N3.at('od'), say: 'The hottest cell, <b>Sakura → Central</b> with ' + num(R_MAX) + ' trips, tells planners where longer trains or express stops would help most.', run: function (a) {
        kr.paint(a, R_ARCH + ' opb dwh od'); kr.wires(a, 'w0 w1 w2 w3 w4 w5'); a.flash(kr.id('od'));
      }, wait: 4000 },
      { line: N3.at('kpi'), say: 'Dashboards turn the data into <b>KPIs</b>: trips, revenue, crowding and the <b>on-time rate</b>, here ' + R_OTP + '% of trains under 1 minute late.', run: function (a) {
        kr.paint(a, R_ARCH + ' opb dwh bi od kpi'); kr.wires(a, 'w0 w1 w2 w3 w4 w5 w6'); kr.mark(a, R_ARCH, '', 'trailways-on');
      }, wait: 4200 },
      { line: N3.at('privacy'), say: 'Trip histories are <b>personal data</b> under Japan’s privacy law. Sharing travel data without clear consent has drawn public criticism, so share only aggregated counts.', run: function (a) {
        kr.paint(a, R_ARCH + ' opb dwh bi od priv'); kr.wires(a, 'w0 w1 w2 w3 w4 w5 w6');
      }, wait: 4400 },
      { line: N3.at('in', 'clear', 'kpi'), say: 'Gate, clearing and warehouse form one architecture: a tap collects the fare, settles between companies and feeds every plan.', run: function (a) {
        kr.paint(a, R_ARCH + ' opb dwh bi moral'); kr.wires(a, 'w0 w1 w2 w3 w4 w5 w6'); kr.mark(a, R_ARCH, R_ARCH, 'trailways-on');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rw-diagram': {
      facts: [
        ['Train diagram (ダイヤ)', 'A time–distance chart: one line per train; the working timetable is drawn and checked on it.'],
        ['Headway', 'Time between two trains at the same point; 6 minutes = 10 trains an hour.'],
        ['Dwell time', 'Time a train stands at a station; long dwells at busy stations often limit the whole line.'],
        ['Slack / recovery margin', 'Spare time built into the plan so small delays do not spread.'],
        ['Knock-on delay', 'Delay passed to following trains because they must keep their distance.']
      ],
      pitfalls: [
        'Planning with zero slack: the timetable looks efficient but every small delay spreads down the line.',
        'Looking only at the late train: the passengers on the trains behind it lose time too.',
        'Adding trains without checking the busiest station: dwell time there caps the real headway.'
      ],
      uses: [
        'Timetable planners draw and check new diagrams before every timetable change.',
        'Controllers compare live train positions with the planned diagram to spot delays early.',
        'Delay analysts trace where a delay began and how far it spread.'
      ],
      interview: [
        { q: 'Headway 6 minutes, minimum gap 2 minutes, a train is 7 minutes late. How late is the next one?', a: '7 − (6 − 2) = 3 minutes. The 4 minutes of slack absorb part of the delay.' },
        { q: 'Why not plan the tightest possible timetable?', a: 'Without slack, every small delay spreads to the following trains and recovery takes much longer.' }
      ]
    },
    'rw-fleet': {
      facts: [
        ['Cycle time', 'Time for one round trip including both turnarounds.'],
        ['Trains in service', 'Cycle time ÷ headway; 48 ÷ 3 = 16.'],
        ['Spare ratio', 'Extra trains for faults and maintenance, often around 10% (example figure).'],
        ['Train working (運用)', 'The planned sequence of trips one train makes in a day.'],
        ['Crew roster (乗務員運用)', 'Which driver and conductor work which trips, within working-time rules.']
      ],
      pitfalls: [
        'Sizing the fleet for the average hour instead of the peak.',
        'Forgetting spares: one fault in the peak then means a cancelled trip.',
        'Counting crew as shifts, not people: days off, leave and training need extra staff.'
      ],
      uses: [
        'Business cases for new trains start from cycle time and peak headway.',
        'Operations teams shorten turnarounds and stops to run more service with the same fleet.',
        'Depot planners use the midday gap for inspections and cleaning.'
      ],
      interview: [
        { q: 'Cycle time 60 minutes, headway 4 minutes. How many trains in service?', a: '60 ÷ 4 = 15, plus spares for maintenance and faults.' },
        { q: 'How can you add service without buying trains?', a: 'Shorten the cycle: faster turnarounds, shorter dwell times or higher speeds, so each train makes more trips.' }
      ]
    },
    'rw-fare': {
      facts: [
        ['IC card (交通系ICカード)', 'A contactless card storing value; Japan’s regional cards have worked across each other’s areas since 2013.'],
        ['Stored value on card', 'The balance lives on the card, so gates can work without a network call.'],
        ['Clearing', 'Settling money between operators for trips that cross company lines.'],
        ['OD matrix', 'A table of trips from each origin to each destination; the base of demand planning.'],
        ['On-time rate', 'Share of trains within a set lateness, for example under 1 minute (definitions vary).']
      ],
      pitfalls: [
        'Counting gate entries as riders: transfers inside the station and pass holders can be missed or double counted.',
        'Sharing raw trip histories: even without names, the pattern can identify a person.',
        'Comparing on-time rates across operators that define “late” differently.'
      ],
      uses: [
        'Planners use OD data to set express stops and train lengths.',
        'Finance teams reconcile gate data with clearing settlements every day.',
        'Marketing tests off-peak offers and measures the shift in OD data.'
      ],
      interview: [
        { q: 'Why can Japanese IC gates work even if the network is down?', a: 'The value and the entry record are on the card, so the gate computes the fare locally and uploads records later.' },
        { q: 'What is an OD matrix used for?', a: 'To see where people really travel, so you can plan service, express stops, train lengths and fares.' }
      ]
    }
  });
})();
