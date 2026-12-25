/* Time Series track: Real-world lessons (level 'pro'): a Golden Week demand incident, anomaly vs forecast error,
 * monitoring forecast drift.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * People, companies and figures are fictional examples (Kumo Coffee is a made-up café chain in Tokyo).
 * Calendar facts (2026): 29 Apr Shōwa Day (Wed); 3 May Constitution Memorial Day (Sun); 4 May Greenery Day;
 * 5 May Children's Day; 6 May substitute holiday because 3 May falls on a Sunday.
 * Every number on stage comes from the fixed data below; a check throws if it drifts.
 * Every step paints its full end state (paint() shows exactly the listed items and lines).
 * Every class and id starts with tms- (shared chart CSS: core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (v) { return v.reduce(function (s, x) { return s + x; }, 0); };
  var mean = function (v) { return sum(v) / v.length; };
  /* chart box b = { x, y, w, h, lo, hi, n }: stage px, value range lo..hi, n points across the width */
  var X = function (b, i) { return b.x + (b.n < 2 ? 0 : i * b.w / (b.n - 1)); };
  var Y = function (b, v) { return b.y + b.h - (v - b.lo) / (b.hi - b.lo) * b.h; };
  var pathOf = function (b, vals, from) {
    var d = '';
    vals.forEach(function (v, i) {
      if (v === null || v === undefined) return;
      d += (d ? ' L' : 'M') + X(b, i + (from || 0)).toFixed(1) + ' ' + Y(b, v).toFixed(1);
    });
    return d;
  };
  var ln = function (id, b, vals, cls, from) { return wire(id, pathOf(b, vals, from), { cls: 'tms-ln ' + cls, marker: 'none' }); };
  var axes = function (b, ticks, xl) {
    var s = '<path class="tms-ax" d="M' + b.x + ' ' + (b.y + b.h) + ' H' + (b.x + b.w) + '"/>';
    ticks.forEach(function (t) {
      var y = Y(b, t).toFixed(1);
      s += '<path class="tms-grid" d="M' + b.x + ' ' + y + ' H' + (b.x + b.w) + '"/>' +
        '<text class="tms-tx r" x="' + (b.x - 6) + '" y="' + (+y + 3.5) + '">' + t + '</text>';
    });
    (xl || []).forEach(function (p) {
      s += '<text class="tms-tx c" x="' + X(b, p[0]).toFixed(1) + '" y="' + (b.y + b.h + 14) + '">' + p[1] + '</text>';
    });
    return s;
  };
  var dots = function (pre, b, vals, cls, from) {
    return vals.map(function (v, i) {
      return v === null ? '' : '<circle id="' + pre + i + '" class="tms-pt ' + cls + '" cx="' + X(b, i + (from || 0)).toFixed(1) +
        '" cy="' + Y(b, v).toFixed(1) + '" r="3.2"/>';
    }).join('');
  };
  var painter = function (ALL, WIRES) {
    return function (a, shown) {
      var on = shown.split(/\s+/);
      var offI = ALL.filter(function (id) { return on.indexOf(id) < 0; });
      var offW = WIRES.filter(function (id) { return on.indexOf(id) < 0; });
      if (offI.length) a.hide(offI);
      if (offW.length) a.rm(offW, 'drawn');
      var onI = on.filter(function (id) { return ALL.indexOf(id) >= 0; });
      var onW = on.filter(function (id) { return WIRES.indexOf(id) >= 0; });
      if (onI.length) a.show(onI);
      if (onW.length) a.draw(onW);
    };
  };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var stat = function (id, x, y, w, label, val) {
    return I(id, x, y, '<i>' + label + '</i><b id="' + id + 'v">' + val + '</b>', { w: w, cls: 'tms-stat hidden' });
  };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'tms-note hidden' }); };
  var note = function (a, id, tn, html) { tone(a, id, tn); a.text(id + 't', html); };
  var WEEK = ['wk 1', 'wk 2', 'wk 3', 'wk 4'];
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var weekTicks = WEEK.map(function (w, k) { return [k * 7 + 3, w]; });

  var S = [];
  var r1 = function (v) { return v.toFixed(1); };
  var cell = function (w, html, cls) { return '<span class="' + (cls || '') + '" style="width:' + w + 'px">' + html + '</span>'; };

  /* ======================= 1. Incident: the Golden Week miss ======================= */
  var GW_O = [302, 298, 305, 300, 290, 125, 118, 305, 299, 112, 215, 220, 118, 108, 104, 110, 115, 296, 301, 128, 121];
  var GW_A = [198, 205, 202, 199, 215, 318, 322, 204, 201, 385, 276, 290, 402, 410, 395, 388, 371, 210, 214, 325, 316];
  var GW_HOL = [9, 13, 14, 15, 16], GW_BR = [10, 11], GW_DAYS = range(8).map(function (k) { return k + 9; });
  var gwSn = function (xs, t) { return xs[t - 7]; };
  var gwCal = function (xs, t, fh, fb) {
    if (GW_HOL.indexOf(t) >= 0) return xs[6] * fh;
    if (GW_BR.indexOf(t) >= 0) return xs[t - 7] * fb;
    return xs[t - 7];
  };
  var gwMae = function (fc) { return mean(GW_DAYS.map(fc)); };
  var GW_EO = sum(GW_DAYS.map(function (t) { return gwSn(GW_O, t) - GW_O[t]; }));
  var GW_EA = sum(GW_DAYS.map(function (t) { return gwSn(GW_A, t) - GW_A[t]; }));
  var GW_M = {
    oOld: gwMae(function (t) { return Math.abs(gwSn(GW_O, t) - GW_O[t]); }),
    oNew: gwMae(function (t) { return Math.abs(gwCal(GW_O, t, 0.9, 0.7) - GW_O[t]); }),
    aOld: gwMae(function (t) { return Math.abs(gwSn(GW_A, t) - GW_A[t]); }),
    aNew: gwMae(function (t) { return Math.abs(gwCal(GW_A, t, 1.2, 1.35) - GW_A[t]); })
  };
  var GW_SAT = Math.round(gwCal(GW_A, 12, 1.2, 1.35) - GW_A[12]);
  if (GW_EO !== 752 || GW_EA !== -871 || GW_EO + GW_EA !== -119 || r1(GW_M.oOld) !== '94.8' || r1(GW_M.oNew) !== '6.4' ||
    r1(GW_M.aOld) !== '112.4' || r1(GW_M.aNew) !== '17.8' || GW_SAT !== -84 || GW_O.length !== 21 || GW_A.length !== 21) throw new Error('ts-golden-week: data drifted');
  var GW_B1 = { x: 62, y: 40, w: 440, h: 118, lo: 80, hi: 330, n: 21 };
  var GW_B2 = { x: 62, y: 214, w: 440, h: 118, lo: 150, hi: 440, n: 21 };
  var GW_XL = [[0, '20 Apr'], [9, '29 Apr'], [13, '3 May'], [20, '10 May']];
  var gwZone = function (b) {
    return '<rect class="tms-zone amber" x="' + (X(b, 9) - 7).toFixed(1) + '" y="' + b.y + '" width="' + (X(b, 16) - X(b, 9) + 14).toFixed(1) + '" height="' + b.h + '"/>';
  };
  var gwSnLine = function (xs) { return range(21).map(function (t) { return t < 7 ? null : gwSn(xs, t); }); };
  var gwCalLine = function (xs, fh, fb) { return range(21).map(function (t) { return t < 7 ? null : gwCal(xs, t, fh, fb); }); };
  var gwTimeline = '<div class="tms-tr h">' + cell(70, 'when') + cell(150, 'what happened') + '</div>' +
    [['4 May 14:00', 'Asakusa sells out of beans'], ['4 May 18:00', 'Otemachi bins 38 L of milk'], ['7 May', 'blameless review: no holidays in model'],
      ['8 May', 'calendar owned by planning'], ['11 May', 'per-store error alerts live']].map(function (r) {
      return '<div class="tms-tr">' + cell(70, r[0]) + cell(150, r[1]) + '</div>';
    }).join('');
  var GW_ALL = ['tms-gw-od', 'tms-gw-ad', 'tms-gw-inc', 'tms-gw-k1', 'tms-gw-k2', 'tms-gw-k3', 'tms-gw-k4', 'tms-gw-tl', 'tms-gw-n', 'tms-gw-key', 'tms-gw-moral'];
  var GW_W = ['tms-gw-oa', 'tms-gw-aa', 'tms-gw-of', 'tms-gw-af', 'tms-gw-oc', 'tms-gw-ac'];
  var gwPaint = painter(GW_ALL, GW_W);
  var gwKey = function (a, fix) {
    a.text('tms-gw-key', '<span class="blue"><i></i>actual</span><span class="amber"><i></i>same weekday last week</span>' + (fix ? '<span class="green"><i></i>with holiday calendar</span>' : ''));
  };

  S.push({
    level: 'pro', id: 'ts-golden-week', title: 'Incident: The Golden Week Miss', pillar: 'Incident', file: 'golden_week.py',
    tag: 'A forecast with no holiday calendar met Japan’s <b>Golden Week</b>: the office store over-ordered, the tourist store ran out, and the chain total looked fine. A blameless review and the fix.',
    code: [
      '# Kumo Coffee · cups per day · Mon 20 Apr to Sun 10 May 2026',
      'OTEMACHI = [302, 298, 305, 300, 290, 125, 118, 305, 299, 112, 215, 220, 118, 108,',
      '            104, 110, 115, 296, 301, 128, 121]  # office district',
      'ASAKUSA = [198, 205, 202, 199, 215, 318, 322, 204, 201, 385, 276, 290, 402, 410,',
      '           395, 388, 371, 210, 214, 325, 316]  # tourist area',
      'HOLIDAY = {9, 13, 14, 15, 16}  # 29 Apr, 3-6 May (6 May: substitute holiday)',
      'BRIDGE = {10, 11}              # 30 Apr, 1 May: many people take leave',
      'GW = range(9, 17)              # 29 Apr to 6 May',
      'def snaive(xs, t):',
      '    return xs[t - 7]',
      'err_o = [snaive(OTEMACHI, t) - OTEMACHI[t] for t in GW]',
      'err_a = [snaive(ASAKUSA, t) - ASAKUSA[t] for t in GW]',
      'print(sum(err_o), sum(err_a), sum(err_o) + sum(err_a))  # 752 -871 -119',
      'def calendar_fc(xs, t, f_hol, f_bridge):',
      '    if t in HOLIDAY:  # a normal Sunday (26 Apr) x last year\'s holiday factor',
      '        return xs[6] * f_hol',
      '    if t in BRIDGE:',
      '        return xs[t - 7] * f_bridge',
      '    return xs[t - 7]',
      'def mae(fc, xs):',
      '    return sum(abs(fc(t) - xs[t]) for t in GW) / len(GW)',
      'for name, xs, fh, fb in [("Otemachi", OTEMACHI, 0.9, 0.7), ("Asakusa", ASAKUSA, 1.2, 1.35)]:',
      '    print(name, round(mae(lambda t: snaive(xs, t), xs), 1),',
      '          round(mae(lambda t: calendar_fc(xs, t, fh, fb), xs), 1))  # 94.8 6.4 / 112.4 17.8'
    ].join('\n'),
    html: svg(gwZone(GW_B1) + gwZone(GW_B2) + axes(GW_B1, [100, 200, 300], GW_XL) + axes(GW_B2, [200, 300, 400], GW_XL) +
        ln('tms-gw-oa', GW_B1, GW_O, 'blue') + ln('tms-gw-aa', GW_B2, GW_A, 'blue') +
        ln('tms-gw-of', GW_B1, gwSnLine(GW_O), 'amber') + ln('tms-gw-af', GW_B2, gwSnLine(GW_A), 'amber') +
        ln('tms-gw-oc', GW_B1, gwCalLine(GW_O, 0.9, 0.7), 'green fat') + ln('tms-gw-ac', GW_B2, gwCalLine(GW_A, 1.2, 1.35), 'green fat') +
        '<g id="tms-gw-od" class="hidden">' + dots('tms-gw-o', GW_B1, GW_O, 'blue') + '</g>' +
        '<g id="tms-gw-ad" class="hidden">' + dots('tms-gw-a', GW_B2, GW_A, 'blue') + '</g>') +
      I('tms-gw-h1', 62, 10, '<b>Otemachi</b> · office district · cups per day', { cls: 'tms-lbl' }) +
      I('tms-gw-h2', 62, 184, '<b>Asakusa</b> · tourist area · cups per day', { cls: 'tms-lbl' }) +
      I('tms-gw-key', 62, 362, '', { cls: 'tms-key hidden' }) +
      I('tms-gw-inc', 548, 34, '<i>incident · 4 May</i><b>Stock-out and waste</b>', { w: 232, cls: 'tms-stat red hidden' }) +
      stat('tms-gw-k1', 548, 100, 232, 'Otemachi, 29 Apr–6 May: forecast − actual', '+752 cups') +
      stat('tms-gw-k2', 548, 166, 232, 'Asakusa, same days', '−871 cups') +
      stat('tms-gw-k3', 548, 232, 232, 'whole chain (both stores)', '−119 cups') +
      stat('tms-gw-k4', 548, 100, 232, 'MAE per day: old → with calendar', 'Otemachi 94.8 → 6.4<br>Asakusa 112.4 → 17.8') +
      I('tms-gw-tl', 548, 100, gwTimeline, { w: 232, cls: 'tms-tbl hidden' }) +
      noteBox('tms-gw-n', 548, 232, 232) +
      moral('tms-gw-moral', 'Holidays are known a year ahead: put them in the model, check errors per store'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'Two Kumo Coffee stores over three weeks in spring 2026. The shaded days are <b>Golden Week</b>, a run of public holidays at the end of April and start of May.', run: function (a) {
        gwPaint(a, 'tms-gw-oa tms-gw-od tms-gw-aa tms-gw-ad tms-gw-inc tms-gw-n');
        note(a, 'tms-gw-n', 'amber', '29 Apr Shōwa Day · 3 May Constitution Memorial Day · 4 May Greenery Day · 5 May Children’s Day · 6 May substitute holiday (3 May was a Sunday).');
      }, wait: 4200 },
      { line: [8, 9, 10], say: 'The orders came from a forecast that copies the same weekday of last week. In the office district, 29 April looked like a normal Wednesday: it predicted 305 cups and sold 112.', run: function (a) {
        gwPaint(a, 'tms-gw-oa tms-gw-od tms-gw-of tms-gw-aa tms-gw-ad tms-gw-inc tms-gw-k1 tms-gw-key'); gwKey(a, false);
      }, wait: 4000 },
      { line: [11], say: 'The tourist store saw the opposite: crowds every holiday, and the forecast was far too low. Beans ran out at 14:00 on 4 May.', run: function (a) {
        gwPaint(a, 'tms-gw-oa tms-gw-od tms-gw-of tms-gw-aa tms-gw-ad tms-gw-af tms-gw-inc tms-gw-k1 tms-gw-k2 tms-gw-key'); gwKey(a, false);
      }, wait: 3800 },
      { line: [12], say: 'Why did nobody notice? At chain level the two misses cancel: −119 cups over 8 days looks like an excellent week. Always check errors <b>per store</b>.', run: function (a) {
        gwPaint(a, 'tms-gw-oa tms-gw-od tms-gw-of tms-gw-aa tms-gw-ad tms-gw-af tms-gw-inc tms-gw-k1 tms-gw-k2 tms-gw-k3 tms-gw-key'); gwKey(a, false);
        a.flash('tms-gw-k3');
      }, wait: 4000 },
      { line: [5, 6, 8, 9], say: 'Root cause: the model had no idea that holidays exist. Holidays are known a year ahead, yet the calendar was simply not one of its inputs.', run: function (a) {
        gwPaint(a, 'tms-gw-oa tms-gw-od tms-gw-of tms-gw-aa tms-gw-ad tms-gw-af tms-gw-inc tms-gw-k1 tms-gw-k2 tms-gw-k3 tms-gw-key'); gwKey(a, false);
      }, wait: 3600 },
      { line: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23], say: 'The fix: a <b>holiday calendar</b>. Holidays start from a normal Sunday times last year’s holiday factor; bridge days get their own factor. Daily MAE falls from 94.8 to 6.4 in Otemachi.', run: function (a) {
        gwPaint(a, 'tms-gw-oa tms-gw-od tms-gw-oc tms-gw-aa tms-gw-ad tms-gw-ac tms-gw-k4 tms-gw-key'); gwKey(a, true);
      }, wait: 4200 },
      { line: [7], say: 'Asakusa still misses Saturday 2 May by 84 cups: Golden Week weekends are bigger than normal weekends. Add a “holiday period” flag, and let planners override for known events.', run: function (a) {
        gwPaint(a, 'tms-gw-oa tms-gw-od tms-gw-oc tms-gw-aa tms-gw-ad tms-gw-ac tms-gw-k4 tms-gw-key tms-gw-n'); gwKey(a, true);
        note(a, 'tms-gw-n', 'green', 'Next: a Golden Week period flag, the same holidays last year as a feature, and a planner review two weeks before Golden Week, Obon and New Year.');
        a.flash('tms-gw-a12');
      }, wait: 4200 },
      { line: [0], say: 'The review was <b>blameless</b>: it asked what in the system allowed the miss, not who ordered the milk. Every action has an owner and a date.', run: function (a) {
        gwPaint(a, 'tms-gw-oa tms-gw-od tms-gw-oc tms-gw-aa tms-gw-ad tms-gw-ac tms-gw-tl tms-gw-key'); gwKey(a, true);
      }, wait: 4000 },
      { line: [5, 13], say: 'Calendars are the cheapest features in forecasting. In Japan, plan for Golden Week, Obon and New Year every year, and check errors store by store.', run: function (a) {
        gwPaint(a, 'tms-gw-oa tms-gw-od tms-gw-oc tms-gw-aa tms-gw-ad tms-gw-ac tms-gw-tl tms-gw-key tms-gw-moral'); gwKey(a, true);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Anomaly or forecast error? ======================= */
  var AE_F = [], AE_SEASON = [200, 205, 210, 215, 230, 250, 230];
  range(4).forEach(function () { AE_F = AE_F.concat(AE_SEASON); });
  var AE_A = [206, 197, 214, 213, 240, 244, 226, 190, 213, 212, 422, 236, 238, 240,
    204, 199, 218, 269, 232, 246, 236, 208, 219, 214, 233, 236, 262, 236];
  var AE_BAND = 12, AE_DUP = 10, AE_TV = 17;
  var AE_E = AE_A.map(function (v, t) { return v - AE_F[t]; });
  var AE_OUT = range(28).filter(function (t) { return Math.abs(AE_E[t]) > AE_BAND; });
  var AE_FIX = Math.floor(AE_A[AE_DUP] / 2);
  var AE_RUN = AE_E.slice(21);
  if (AE_OUT.join() !== '10,17,22,24' || AE_FIX !== 211 || AE_FIX - AE_F[AE_DUP] !== -4 || AE_E[AE_TV] !== 54 ||
    AE_RUN.join() !== '8,14,4,18,6,12,6' || r1(mean(AE_RUN)) !== '9.7' || (2 * Math.pow(0.5, 7)).toFixed(3) !== '0.016') throw new Error('ts-anomaly-vs-error: data drifted');
  var AE_B = { x: 62, y: 40, w: 440, h: 180, lo: 170, hi: 440, n: 28 };
  var aeBand = '<path id="tms-ae-band" class="tms-band blue hidden" d="M' + AE_F.map(function (f, t) { return X(AE_B, t).toFixed(1) + ' ' + Y(AE_B, f + AE_BAND).toFixed(1); }).join(' L') +
    ' L' + AE_F.map(function (f, t) { return X(AE_B, t).toFixed(1) + ' ' + Y(AE_B, f - AE_BAND).toFixed(1); }).reverse().join(' L') + ' Z"/>';
  var aeRing = function (id, t, v, tn) { return '<circle id="' + id + '" class="tms-mark ' + tn + ' hidden" cx="' + X(AE_B, t).toFixed(1) + '" cy="' + Y(AE_B, v).toFixed(1) + '" r="10"/>'; };
  var aeRunZone = '<rect id="tms-ae-rz" class="tms-zone purple hidden" x="' + (X(AE_B, 21) - 6).toFixed(1) + '" y="' + AE_B.y + '" width="' + (X(AE_B, 27) - X(AE_B, 21) + 12).toFixed(1) + '" height="' + AE_B.h + '"/>';
  var AE_Z = 318, AE_K = 2.2, AE_CAP = 25;   /* residual panel */
  var aeRes = '<g id="tms-ae-res" class="hidden"><path class="tms-ax" d="M' + AE_B.x + ' ' + AE_Z + ' H' + (AE_B.x + AE_B.w) + '"/>' +
    '<path class="tms-grid" d="M' + AE_B.x + ' ' + (AE_Z - AE_BAND * AE_K) + ' H' + (AE_B.x + AE_B.w) + '"/><path class="tms-grid" d="M' + AE_B.x + ' ' + (AE_Z + AE_BAND * AE_K) + ' H' + (AE_B.x + AE_B.w) + '"/>' +
    '<text class="tms-tx r" x="' + (AE_B.x - 6) + '" y="' + (AE_Z - AE_BAND * AE_K + 4) + '">+12</text><text class="tms-tx r" x="' + (AE_B.x - 6) + '" y="' + (AE_Z + AE_BAND * AE_K + 4) + '">−12</text>' +
    AE_E.map(function (e, t) {
      var v = t === AE_DUP ? AE_FIX - AE_F[t] : e, h = Math.max(1, Math.min(Math.abs(v), AE_CAP) * AE_K);
      var tn = t >= 21 ? 'purple' : t === AE_TV ? 'amber' : 'gray';
      return '<rect class="tms-bar ' + tn + '" x="' + (X(AE_B, t) - 5).toFixed(1) + '" y="' + (v > 0 ? AE_Z - h : AE_Z).toFixed(1) + '" width="10" height="' + h.toFixed(1) + '" rx="2"/>';
    }).join('') + '</g>';
  var AE_ALL = ['tms-ae-dots', 'tms-ae-band', 'tms-ae-g1', 'tms-ae-g2', 'tms-ae-g3', 'tms-ae-g4', 'tms-ae-fixd', 'tms-ae-rz', 'tms-ae-res', 'tms-ae-rl',
    'tms-ae-c1', 'tms-ae-c2', 'tms-ae-c3', 'tms-ae-n', 'tms-ae-moral'];
  var aePaint = painter(AE_ALL, ['tms-ae-f', 'tms-ae-a']);
  var AE_BASE = 'tms-ae-f tms-ae-a tms-ae-dots tms-ae-band';

  S.push({
    level: 'pro', id: 'ts-anomaly-vs-error', title: 'Anomaly or Forecast Error?', pillar: 'Triage', file: 'triage.py',
    tag: 'A red dot outside the band can be a <b>data glitch</b>, a real <b>one-off event</b>, or a sign that the <b>forecast</b> itself is wrong. Each needs a different fix.',
    code: [
      '# Kumo Coffee Kanda · daily cups: forecast, 90% band and actuals',
      'forecast = [200, 205, 210, 215, 230, 250, 230] * 4',
      'actual = [206, 197, 214, 213, 240, 244, 226, 190, 213, 212, 422, 236, 238, 240,',
      '          204, 199, 218, 269, 232, 246, 236, 208, 219, 214, 233, 236, 262, 236]',
      'rows = [1] * 28',
      'rows[10] = 2                      # the POS export for day 11 arrived twice',
      'BAND = 12                         # 90% of backtest errors were within +-12',
      'err = [a - f for a, f in zip(actual, forecast)]',
      'out = [t for t, e in enumerate(err) if abs(e) > BAND]',
      'print(out)                        # [10, 17, 22, 24] = days 11, 18, 23, 25',
      'fixed = actual[10] // rows[10]    # de-duplicate: 211',
      'print(fixed, fixed - forecast[10])  # 211 -4: inside the band',
      'print(err[17])                    # +54: a TV show mentioned the store',
      'run = err[21:]',
      'print(run, all(e > 0 for e in run))  # 7 of 7 above the forecast',
      'print(round(sum(run) / 7, 1))     # average bias +9.7',
      'print(round(2 * 0.5 ** 7, 3))     # chance of 7 same-sign errors: 0.016'
    ].join('\n'),
    html: svg(axes(AE_B, [200, 300, 400], weekTicks) + aeBand + aeRunZone + ln('tms-ae-f', AE_B, AE_F, 'gray thin') + ln('tms-ae-a', AE_B, AE_A, 'blue') +
        '<g id="tms-ae-dots" class="hidden">' + AE_A.map(function (v, t) {
          var bad = AE_OUT.indexOf(t) >= 0;
          return '<circle id="tms-ae-p' + t + '" class="tms-pt ' + (bad ? 'red big' : 'blue') + '" cx="' + X(AE_B, t).toFixed(1) + '" cy="' + Y(AE_B, v).toFixed(1) + '" r="' + (bad ? 4.5 : 3.2) + '"/>';
        }).join('') + '</g>' +
        '<circle id="tms-ae-fixd" class="tms-pt green big hidden" cx="' + X(AE_B, AE_DUP).toFixed(1) + '" cy="' + Y(AE_B, AE_FIX).toFixed(1) + '" r="5"/>' +
        aeRing('tms-ae-g1', AE_DUP, AE_A[AE_DUP], 'red') + aeRing('tms-ae-g2', AE_TV, AE_A[AE_TV], 'amber') +
        aeRing('tms-ae-g3', 22, AE_A[22], 'purple') + aeRing('tms-ae-g4', 24, AE_A[24], 'purple') + aeRes) +
      I('tms-ae-hl', 62, 10, 'Kumo Coffee Kanda · <b>cups per day</b> · forecast with a 90% band', { cls: 'tms-lbl' }) +
      I('tms-ae-rl', 62, 262, '<b>error</b> = actual − forecast', { cls: 'tms-lbl hidden' }) +
      stat('tms-ae-c1', 548, 40, 232, 'day 11 · row count doubled', 'data glitch → fix the data') +
      stat('tms-ae-c2', 548, 106, 232, 'day 18 · one point, cause known', 'one-off event → label it') +
      stat('tms-ae-c3', 548, 172, 232, 'days 22–28 · 7 errors, same sign', 'bias → fix the forecast') +
      noteBox('tms-ae-n', 548, 244, 232) +
      moral('tms-ae-moral', 'Check the data, label the one-offs, fix the runs'),
    steps: [
      { line: [0, 1, 2, 3, 6], say: 'Four weeks at the Kanda store: the forecast (gray), its 90% band from backtests (blue) and what really sold.', run: function (a) {
        aePaint(a, AE_BASE);
      }, wait: 3400 },
      { line: [7, 8, 9], say: 'Four days land outside the band. An anomaly detector would raise four alerts. But they are not the same kind of problem.', run: function (a) {
        aePaint(a, AE_BASE + ' tms-ae-g1 tms-ae-g2 tms-ae-g3 tms-ae-g4');
      }, wait: 3600 },
      { line: [4, 5, 10, 11], say: 'Day 11 sold exactly twice the usual 211 cups. The row count is 2: the POS export arrived twice. A <b>data glitch</b>: fix the data, never teach the model phantom demand.', run: function (a) {
        aePaint(a, AE_BASE + ' tms-ae-g1 tms-ae-fixd tms-ae-c1');
      }, wait: 4200 },
      { line: [12], say: 'Day 18 is 54 cups above the forecast and the data is clean. Marketing confirms a TV show mentioned the store. A real <b>anomaly</b>: label it and keep it out of training.', run: function (a) {
        aePaint(a, AE_BASE + ' tms-ae-fixd tms-ae-g2 tms-ae-c1 tms-ae-c2');
      }, wait: 4200 },
      { line: [13, 14, 15], say: 'Now the last week. Only two points leave the band, but look at the errors: all 7 are above zero, on average +9.7 cups.', run: function (a) {
        aePaint(a, AE_BASE + ' tms-ae-fixd tms-ae-rz tms-ae-res tms-ae-rl tms-ae-c1 tms-ae-c2');
      }, wait: 4000 },
      { line: [16], say: 'If the forecast were fine, 7 errors with the same sign would happen by luck only 1.6% of the time. This is <b>bias</b>: an office tower opened nearby, and the forecast has not caught up.', run: function (a) {
        aePaint(a, AE_BASE + ' tms-ae-fixd tms-ae-rz tms-ae-g3 tms-ae-g4 tms-ae-res tms-ae-rl tms-ae-c1 tms-ae-c2 tms-ae-c3');
      }, wait: 4200 },
      { line: [8, 13], say: 'The triage order: first the data (rows, duplicates, late files), then single points with a known cause, then runs of same-sign errors.', run: function (a) {
        aePaint(a, AE_BASE + ' tms-ae-fixd tms-ae-rz tms-ae-res tms-ae-rl tms-ae-c1 tms-ae-c2 tms-ae-c3');
      }, wait: 3800 },
      { line: [8], say: 'Anomaly detection measures surprise against the forecast. If the forecast is biased, normal days start to look strange, so watch runs of errors as well as single points.', run: function (a) {
        aePaint(a, AE_BASE + ' tms-ae-fixd tms-ae-rz tms-ae-res tms-ae-rl tms-ae-c1 tms-ae-c2 tms-ae-c3 tms-ae-n');
        note(a, 'tms-ae-n', 'blue', 'Two monitors: a <b>point</b> check (outside the band?) for events, and a <b>run</b> check (same sign, rising average error) for a forecast that has drifted.');
      }, wait: 4200 },
      { line: [10, 12, 14], say: 'Not every red dot is an anomaly. Ask what produced the number before you decide what to fix.', run: function (a) {
        aePaint(a, AE_BASE + ' tms-ae-fixd tms-ae-rz tms-ae-res tms-ae-rl tms-ae-c1 tms-ae-c2 tms-ae-c3 tms-ae-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Monitoring forecast drift ======================= */
  var DR_BASE = 6.0;
  var DR_MAE = [5.8, 6.3, 5.5, 6.1, 6.6, 5.9, 6.2, 5.7, 8.4, 10.9, 12.2, 12.8, 7.1, 6.5, 6.0, 6.1];
  var DR_BIAS = [0.4, -0.8, 0.6, -0.3, 1.1, -0.5, 0.2, -0.6, -6.9, -10.1, -11.8, -12.4, -2.0, -0.9, 0.3, -0.4];
  var DR_SN = [8.9, 9.4, 8.6, 9.1, 9.8, 8.8, 9.3, 8.7, 14.0, 9.6, 9.1, 9.0, 9.2, 9.0, 8.8, 9.1];
  var DR_AL = range(16).filter(function (w) { return w > 0 && (DR_MAE[w - 1] + DR_MAE[w]) / 2 > 1.5 * DR_BASE; }).map(function (w) { return w + 1; });
  var DR_SK = [9, 10, 11].map(function (w) { return 1 - DR_MAE[w] / DR_SN[w]; });
  if (DR_AL.join() !== '10,11,12,13' || Math.min.apply(null, DR_BIAS) !== -12.4 || DR_SK.map(function (v) { return v.toFixed(2); }).join() !== '-0.14,-0.34,-0.42' ||
    r1(mean(DR_MAE.slice(12))) !== '6.4') throw new Error('ts-drift: data drifted');
  var DR_B = { x: 62, y: 40, w: 440, h: 170, lo: 0, hi: 16, n: 16 };
  var DR_XL = [[0, 'week 1'], [8, 'week 9'], [12, 'week 13'], [15, 'week 16']];
  var drLine = function (id, v, tn) { return '<g id="' + id + '" class="hidden"><path class="tms-mark ' + tn + '" d="M' + DR_B.x + ' ' + Y(DR_B, v).toFixed(1) + ' H' + (DR_B.x + DR_B.w) + '"/>' +
    '<text class="tms-tx" x="' + (DR_B.x + DR_B.w + 4) + '" y="' + (Y(DR_B, v) + 4).toFixed(1) + '">' + r1(v) + '</text></g>'; };
  var drZone = function (id, w0, w1, tn) {
    return '<rect id="' + id + '" class="tms-zone ' + tn + ' hidden" x="' + (X(DR_B, w0) - 8).toFixed(1) + '" y="' + DR_B.y + '" width="' + (X(DR_B, w1) - X(DR_B, w0) + 16).toFixed(1) + '" height="' + DR_B.h + '"/>';
  };
  var DR_Z = 316, DR_K = 3;
  var drBias = '<g id="tms-dr-bias" class="hidden"><path class="tms-ax" d="M' + DR_B.x + ' ' + DR_Z + ' H' + (DR_B.x + DR_B.w) + '"/>' +
    DR_BIAS.map(function (b, w) {
      var h = Math.max(1, Math.abs(b) * DR_K);
      return '<rect class="tms-bar ' + (Math.abs(b) > 3 ? 'red' : 'gray') + '" x="' + (X(DR_B, w) - 8).toFixed(1) + '" y="' + (b > 0 ? DR_Z - h : DR_Z).toFixed(1) + '" width="16" height="' + h.toFixed(1) + '" rx="2"/>';
    }).join('') + '<text class="tms-tx" x="' + (X(DR_B, 11) + 12).toFixed(1) + '" y="' + (DR_Z + 12.4 * DR_K).toFixed(1) + '">−12.4</text></g>';
  var DR_ALL = ['tms-dr-dots', 'tms-dr-base', 'tms-dr-thr', 'tms-dr-zc', 'tms-dr-zr', 'tms-dr-bias', 'tms-dr-bl', 'tms-dr-k1', 'tms-dr-k2', 'tms-dr-k3', 'tms-dr-n', 'tms-dr-key', 'tms-dr-moral'];
  var drPaint = painter(DR_ALL, ['tms-dr-mae', 'tms-dr-sn']);
  var drKey = function (a, sn) {
    a.text('tms-dr-key', '<span class="blue"><i></i>model MAE</span>' + (sn ? '<span class="gray"><i></i>seasonal naive MAE</span>' : '') +
      '<span class="green"><i></i>backtest 6.0</span><span class="red"><i></i>alert 9.0</span>');
  };
  var DR_ON = 'tms-dr-mae tms-dr-dots tms-dr-base tms-dr-key';

  S.push({
    level: 'pro', id: 'ts-drift', title: 'Monitoring Forecast Drift', pillar: 'Monitoring', file: 'monitoring.py',
    tag: 'A forecast that passed its backtest can still decay in production. Track its error against the <b>launch baseline</b>, watch the <b>bias</b>, and retrain when the world changes.',
    code: [
      '# Kumo Coffee Jimbocho · weekly forecast monitoring (MAE in cups per day)',
      'BASELINE = 6.0  # backtest MAE at launch',
      'mae = [5.8, 6.3, 5.5, 6.1, 6.6, 5.9, 6.2, 5.7, 8.4, 10.9, 12.2, 12.8, 7.1, 6.5, 6.0, 6.1]',
      'bias = [0.4, -0.8, 0.6, -0.3, 1.1, -0.5, 0.2, -0.6, -6.9, -10.1, -11.8, -12.4, -2.0, -0.9, 0.3, -0.4]',
      'snaive = [8.9, 9.4, 8.6, 9.1, 9.8, 8.8, 9.3, 8.7, 14.0, 9.6, 9.1, 9.0, 9.2, 9.0, 8.8, 9.1]',
      'alerts = [w + 1 for w in range(1, len(mae))',
      '          if (mae[w - 1] + mae[w]) / 2 > 1.5 * BASELINE]',
      'print(alerts)  # [10, 11, 12, 13]: first alert in week 10',
      'print(min(bias))  # -12.4: the forecast is too high',
      'print([round(1 - m / s, 2) for m, s in zip(mae[9:12], snaive[9:12])])',
      '# [-0.14, -0.34, -0.42]: worse than copying last week',
      'print(round(sum(mae[12:]) / 4, 1))  # 6.4 after retraining in week 13'
    ].join('\n'),
    html: svg(axes(DR_B, [0, 5, 10, 15], DR_XL) + drZone('tms-dr-zc', 8, 11, 'red') + drZone('tms-dr-zr', 12, 15, 'green') +
        drLine('tms-dr-base', DR_BASE, 'green') + drLine('tms-dr-thr', 1.5 * DR_BASE, 'red') +
        ln('tms-dr-sn', DR_B, DR_SN, 'gray') + ln('tms-dr-mae', DR_B, DR_MAE, 'blue fat') +
        '<g id="tms-dr-dots" class="hidden">' + dots('tms-dr-p', DR_B, DR_MAE, 'blue') + '</g>' + drBias) +
      I('tms-dr-hl', 62, 10, 'Kumo Coffee Jimbocho · <b>weekly MAE</b> (cups per day)', { cls: 'tms-lbl' }) +
      I('tms-dr-key', 62, 232, '', { cls: 'tms-key hidden' }) +
      I('tms-dr-bl', 62, 262, '<b>bias</b> = mean error (negative = forecast too high)', { cls: 'tms-lbl hidden' }) +
      stat('tms-dr-k1', 548, 40, 232, 'first alert (2-week MAE above 9.0)', 'week 10') +
      stat('tms-dr-k2', 548, 106, 232, 'skill vs seasonal naive, weeks 10–12', '−0.14 · −0.34 · −0.42') +
      stat('tms-dr-k3', 548, 172, 232, 'mean MAE after retraining (weeks 13–16)', '6.4') +
      noteBox('tms-dr-n', 548, 244, 232) +
      moral('tms-dr-moral', 'Monitor error, bias and skill against launch; retrain when the world moves'),
    steps: [
      { line: [0, 1, 2], say: 'Each week the Jimbocho forecast is scored against what really sold. For 8 weeks its MAE stays close to the 6.0 it achieved in the backtest.', run: function (a) {
        drPaint(a, DR_ON); drKey(a, false);
      }, wait: 3600 },
      { line: [2], say: 'In week 9 a rival café opened across the street. The error climbs week after week: 8.4, 10.9, 12.2, 12.8 cups a day.', run: function (a) {
        drPaint(a, DR_ON + ' tms-dr-zc'); drKey(a, false);
      }, wait: 3600 },
      { line: [5, 6, 7], say: 'The alert rule: the average of the last 2 weeks is more than 1.5 times the baseline (9.0). It fires first in week 10, early but not on a single noisy week.', run: function (a) {
        drPaint(a, DR_ON + ' tms-dr-zc tms-dr-thr tms-dr-k1'); drKey(a, false);
      }, wait: 4000 },
      { line: [3, 8], say: 'The <b>bias</b> shows the direction: the forecast is too high every week, by up to 12.4 cups a day. More milk, more waste.', run: function (a) {
        drPaint(a, DR_ON + ' tms-dr-zc tms-dr-thr tms-dr-k1 tms-dr-bias tms-dr-bl'); drKey(a, false);
      }, wait: 3800 },
      { line: [4, 9, 10], say: 'Worse, the model now loses to seasonal naive, which adapts within a week. Skill drops to −0.14, −0.34, −0.42: copying last week would have been better.', run: function (a) {
        drPaint(a, DR_ON + ' tms-dr-sn tms-dr-zc tms-dr-thr tms-dr-k1 tms-dr-k2 tms-dr-bias tms-dr-bl'); drKey(a, true);
      }, wait: 4000 },
      { line: [2, 3], say: 'Before retraining, check which kind of drift it is. Here the inputs look normal, but the same inputs now mean fewer cups: <b>concept drift</b>.', run: function (a) {
        drPaint(a, DR_ON + ' tms-dr-sn tms-dr-zc tms-dr-thr tms-dr-k1 tms-dr-k2 tms-dr-bias tms-dr-bl tms-dr-n'); drKey(a, true);
        note(a, 'tms-dr-n', 'amber', '<b>Data drift</b>: the inputs change (new menu codes, a POS change, missing rows). <b>Concept drift</b>: the link from inputs to demand changes (a rival café). Fix data drift in the pipeline; concept drift needs new training data.');
      }, wait: 4400 },
      { line: [11], say: 'The team retrained on recent weeks, re-ran the backtest and shipped in week 13. MAE returns to 6.4, close to the baseline again.', run: function (a) {
        drPaint(a, DR_ON + ' tms-dr-sn tms-dr-zc tms-dr-zr tms-dr-thr tms-dr-k1 tms-dr-k2 tms-dr-k3 tms-dr-bias tms-dr-bl'); drKey(a, true);
      }, wait: 3800 },
      { line: [1, 5], say: 'A forecast dashboard needs a few lines, each with an owner: error against baseline, bias, skill against seasonal naive, interval coverage and data freshness.', run: function (a) {
        drPaint(a, DR_ON + ' tms-dr-sn tms-dr-zc tms-dr-zr tms-dr-thr tms-dr-k1 tms-dr-k2 tms-dr-k3 tms-dr-bias tms-dr-bl tms-dr-n'); drKey(a, true);
        note(a, 'tms-dr-n', 'green', 'Weekly: MAE vs 6.0 · bias · skill vs seasonal naive · % of actuals inside the 80% interval · rows and last load time per store.');
      }, wait: 4200 },
      { line: [5, 6, 11], say: 'A launch is not the finish line. Compare every week with the launch numbers, and plan for retraining before you need it.', run: function (a) {
        drPaint(a, DR_ON + ' tms-dr-sn tms-dr-zc tms-dr-zr tms-dr-thr tms-dr-k1 tms-dr-k2 tms-dr-k3 tms-dr-bias tms-dr-bl tms-dr-moral'); drKey(a, true);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ts-golden-week': {
      facts: [
        ['Golden Week (ゴールデンウィーク)', 'A cluster of Japanese public holidays: 29 Apr Shōwa Day, 3 May Constitution Memorial Day, 4 May Greenery Day, 5 May Children’s Day.'],
        ['Substitute holiday (振替休日)', 'When a public holiday falls on a Sunday, the next weekday that is not a holiday becomes a day off.'],
        ['Bridge days', 'Working days between holidays; many people take paid leave, so demand behaves like a half-holiday.'],
        ['Other big periods in Japan', 'Obon in mid-August and the New Year holidays shift demand in a similar way every year.'],
        ['Blameless postmortem', 'A review that looks for the system causes of an incident and assigns actions, not blame.']
      ],
      pitfalls: [
        'Copying “same weekday last week” straight into a holiday week.',
        'Judging accuracy only at the total level, where opposite store errors cancel.',
        'Matching last year by date instead of by holiday: the weekdays move every year.'
      ],
      uses: [
        'Retail, food service and logistics planning around national holidays.',
        'Staffing and delivery schedules for holiday periods.',
        'Tourism and transport demand forecasts.'
      ],
      interview: [
        { q: 'How would you add holidays to a forecasting model?', a: 'Keep a calendar table (holidays, substitute holidays, bridge days, holiday periods) a year ahead, add it as features or as an adjustment factor learned from past years, and compare with the same holiday last year, aligned by holiday rather than by date.' },
        { q: 'Total accuracy looked fine but two stores had big problems. What went wrong in monitoring?', a: 'Errors were only checked in aggregate, where over- and under-forecasts cancel. Monitor errors at the level where decisions are made, here per store and per item, and alert on those.' }
      ]
    },
    'ts-anomaly-vs-error': {
      facts: [
        ['Data glitch', 'A wrong number from the pipeline (duplicate load, missing rows, wrong units). Fix the data.'],
        ['Anomaly', 'A real but unusual value with a one-off cause. Label it; exclude or cap it when training.'],
        ['Forecast error / bias', 'Errors that keep the same sign: the model is off, often after a level change.'],
        ['Run test', 'k errors in a row with the same sign happen by luck with probability 2 × 0.5^k (1.6% for k = 7).'],
        ['Tracking signal', 'Cumulative error divided by the mean absolute error; large values signal bias.']
      ],
      pitfalls: [
        'Retraining on duplicated or broken data and learning phantom demand.',
        'Treating every point outside the band as an anomaly, even in a 90% band (1 in 10 normal days falls outside).',
        'Only alerting on single points, so slow bias never triggers anything.'
      ],
      uses: [
        'Sales and demand monitoring in retail chains.',
        'Cleaning training data before each retrain.',
        'Operations dashboards for infrastructure and call centres.'
      ],
      interview: [
        { q: 'A value is far above the forecast. What do you check first?', a: 'The data: row counts, duplicates, late or partial loads, unit changes. Only when the number is real do you decide if it is a one-off event (label it) or part of a pattern (fix the model).' },
        { q: 'How do you detect a slowly biased forecast?', a: 'Watch the running mean or sum of errors, or a tracking signal, and count same-sign runs. A biased forecast often stays inside the band while every error points the same way.' }
      ]
    },
    'ts-drift': {
      facts: [
        ['Launch baseline', 'The backtest error the model was approved with; production error is compared with it.'],
        ['Data drift', 'The inputs change their distribution (new codes, new store formats, a broken feed).'],
        ['Concept drift', 'The relationship between inputs and demand changes (a competitor, a price change, a new habit).'],
        ['Champion vs challenger', 'Run a retrained or new model next to the current one, and switch when it wins on recent data.'],
        ['Skill vs seasonal naive', 'If it turns negative, the model is worse than copying last week.']
      ],
      pitfalls: [
        'Alerting on one bad week, so that noise causes alarm fatigue.',
        'Retraining automatically on broken data during a data-drift incident.',
        'Watching only MAE and missing a growing bias.'
      ],
      uses: [
        'Weekly forecast health reviews for planning teams.',
        'Automated retraining pipelines with a backtest gate.',
        'Fallback to seasonal naive while a model is repaired.'
      ],
      interview: [
        { q: 'How do you tell data drift from concept drift?', a: 'Check the inputs first: row counts, freshness, category codes, feature distributions. If they are normal but errors rise, the relationship changed: concept drift, which needs retraining on recent data or new features.' },
        { q: 'What would you put on a forecast monitoring dashboard?', a: 'Error against the launch baseline, bias, skill against seasonal naive, interval coverage, and data freshness and volume, all per store or segment, each with an alert rule and an owner.' }
      ]
    }
  });
})();
