/* Water & Utilities track: Real-world lessons (level 'pro'):
 * a client project cutting non-revenue water, the Japan water market (shrinking demand, mergers, PPP),
 * and an incident: a trunk main burst at dawn.
 * Stage is 800 x 450 px; NOTES panel, step `line` numbers are 0-indexed note lines.
 * Every step paints its full end state; every number comes from the fixed data below, with checks that throw.
 * People, companies and figures are fictional examples; Japan facts are structural, as of 2026.
 * Every class and id starts with twaterutili- (CSS: realworld.css, shared kit in core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'twaterutili-';
  var TONES = 'gray blue green red amber purple';
  var lst = function (s) { return Array.isArray(s) ? s : String(s).split(/\s+/).filter(Boolean); };
  var mk = function (p) { return function (keys) { return lst(keys).map(function (k) { return p + k; }); }; };
  var paint = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var tf = function (tpl) { var args = arguments; return tpl.replace(/\{(\d)\}/g, function (m, n) { return args[+n + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var box = function (id, x, y, w, html, t, more, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card ' + (t || 'gray') + ' ' + P + 'box hidden' + (more ? ' ' + more : '') }); };
  var chip = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: P + 'chip ' + (t || 'gray') + ' hidden' }); };
  var moral = function (id, text) { return I(id, 40, 398, '<span>' + text + '</span>', { w: 720, cls: 'moral hidden' }); };
  var field = function (label, val, vid) { return '<div class="field"><i>' + label + '</i>' + tf('<b id="{0}">', vid || '') + val + '</b></div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var S = [];

  /* ======================= 1. Case: cutting non-revenue water ======================= */
  (function () {
    var p = P + 'r1-', ids = mk(p);
    /* m³ per day: before and after the 3-year programme */
    var B = { billed: 46800, unbilled: 600, app: 2400, real: 10200 };
    B.input = B.billed + B.unbilled + B.app + B.real;
    B.nrw = B.input - B.billed;
    /* real-loss levers: [label, m³/day saved, tone] */
    var LEV = [['Pressure management', 1500, 'blue'], ['Active leak control', 1800, 'green'], ['Faster, better repairs', 600, 'amber'], ['Pipe renewal', 300, 'purple']];
    var REALCUT = LEV.reduce(function (s, l) { return s + l[1]; }, 0), APPCUT = 1000;
    var A = { unbilled: B.unbilled, app: B.app - APPCUT, real: B.real - REALCUT, billed: B.billed + APPCUT };
    A.input = A.billed + A.unbilled + A.app + A.real;
    A.nrw = A.input - A.billed;
    var pc = function (o) { return Math.round(1000 * o.nrw / o.input) / 10; };
    var COSTP = 40, PRICE = 171, CAPEX = 300;           /* ¥/m³ production cost, ¥/m³ average tariff, ¥M programme cost */
    var VR = REALCUT * COSTP * 365 / 1e6, VA = APPCUT * PRICE * 365 / 1e6;
    var VT = Math.round(VR + VA), PAY = Math.round(10 * CAPEX / (VR + VA)) / 10;
    var PILOT = [900, 450];
    if (B.input !== 60000 || B.nrw !== 13200 || pc(B) !== 22 || REALCUT !== 4200 || A.real !== 6000 || A.app !== 1400 ||
      A.input !== 55800 || A.nrw !== 8000 || pc(A) !== 14.3 || Math.round(VR) !== 61 || Math.round(VA) !== 62 || VT !== 124 || PAY !== 2.4)
      throw new Error('nrw-programme: data');

    var PH = [['Phase 1: baseline', 'months 1–3'], ['Phase 2: pilot', 'months 4–9'], ['Phase 3: roll-out', 'months 10–36']];
    var PHI = ids('p0 p1 p2');
    var html = box(p + 'client', 20, 14, 262, hd('Sakuragawa City Water Bureau') + '<small>180,000 people · NRW ' + pc(B) + '%. Goal: below 15% in 3 years.</small>', 'blue');
    PH.forEach(function (ph, k) { html += chip(PHI[k], 300 + 162 * k, 14, 154, '<b>' + ph[0] + '</b><br>' + ph[1], 'gray'); });
    var ROWS = [['System input', 'input'], ['Billed', 'billed'], ['Unbilled authorized', 'unbilled'], ['Apparent losses', 'app'], ['Real losses', 'real'], ['Non-revenue water', 'nrw']];
    html += box(p + 'bal', 20, 124, 340, hd('Water balance, m³ a day') + tf('<table class="{0}r1-tbl"><tr><th></th><th>Before</th><th>After</th></tr>', P) +
      ROWS.map(function (r) {
        return tf('<tr class="{0}"><td>{1}</td><td>{2}</td><td id="{3}">–</td></tr>', r[1] === 'nrw' ? P + 'r1-nrw' : '', r[0], fmt(B[r[1]]), p + 'a-' + r[1]);
      }).join('') + tf('<tr class="{0}r1-nrw"><td>NRW %</td><td>{1}%</td><td id="{2}">–</td></tr>', P, pc(B), p + 'a-pc') + '</table>', 'gray');
    html += chip(p + 'pilot', 380, 74, 400, tf('Pilot DMAs: leakage {0} → {1} m³ a day (−50%)', PILOT[0], PILOT[1]), 'green');
    var LR = ids('l0 l1 l2 l3');
    html += box(p + 'lev', 380, 112, 400, hd('Real losses: four levers, m³ a day saved') + LEV.map(function (l, k) {
      return tf('<div id="{0}" class="{1}r1-r {2}"><b>{3}</b>', LR[k], P, l[2], l[0]) +
        tf('<span class="{0}hbar"><i style="--v:{1}"></i></span><em>{2}</em></div>', P, Math.round(100 * l[1] / 1800), fmt(l[1]));
    }).join('') + tf('<small>Apparent losses: new meters and clean billing data, −{0}</small>', fmt(APPCUT)), 'gray');
    html += box(p + 'val', 380, 112, 400, hd('Value each year') + field('Real losses saved', tf('¥{0}M', Math.round(VR))) +
      field('Apparent losses billed', tf('¥{0}M', Math.round(VA))) + field('Programme ¥' + CAPEX + 'M · payback', PAY + ' years'), 'green');
    html += box(p + 'les', 380, 262, 400, hd('Lessons from the project') +
      ['Night crews, not software, set the pace', 'Fix GIS valve data before closing DMA boundaries', 'Tell residents before pressure is lowered'].map(function (t) {
        return tf('<div class="amber {0}row"><i class="{0}sw"></i><b>{1}</b></div>', P, t);
      }).join(''), 'amber');
    html += moral(p + 'moral', 'Balance first, pilot second, scale what pays.');
    var ALL = ids('client bal pilot lev val les moral').concat(PHI);

    var st = function (a, on, o) {
      o = o || {};
      paint(a, ALL, ids(on));
      ROWS.forEach(function (r) { a.text(p + 'a-' + r[1], o.after ? fmt(A[r[1]]) : '–'); });
      a.text(p + 'a-pc', o.after ? pc(A) + '%' : '–');
      PHI.forEach(function (id, k) { tone(a, id, o.ph === k ? 'blue' : o.ph > k ? 'green' : 'gray'); });
      mark(a, LR, o.lev ? LR : [], P + 'on');
    };

    S.push({
      level: 'pro', id: 'nrw-programme', title: 'Case: Cutting Non-Revenue Water', pillar: 'Client project', file: 'nrw-case.md',
      tag: 'A three-year project takes a city from <b>22% to 14.3% NRW</b>: measure the balance, prove the method in a pilot, then scale the levers that pay.',
      code: [
        '# Client: Sakuragawa City Water Bureau (fictional)',
        '180,000 people · input 60,000 m³/day · NRW 22%',
        'Ask: NRW below 15% within 3 years',
        '',
        '# Phase 1 (months 1–3): baseline',
        'Billed 46,800 · unbilled 600',
        'Apparent 2,400 · real 10,200 → NRW 13,200',
        '',
        '# Phase 2 (months 4–9): pilot 3 DMAs',
        'Leakage 900 → 450 m³/day: the method works here',
        '',
        '# Real losses: four levers (m³/day saved)',
        'Pressure management 1,500 · active leak control 1,800',
        'Faster, better repairs 600 · pipe renewal 300',
        'Apparent losses: new meters, clean billing data → −1,000',
        '',
        '# Phase 3 (months 10–36): roll-out to all DMAs',
        '',
        '# Results after 3 years',
        'Real 10,200 → 6,000 · apparent 2,400 → 1,400',
        'Input 55,800 · NRW 8,000 = 14.3%',
        '',
        '# Value each year',
        'Real: 4,200 × ¥40 × 365 ≈ ¥61M',
        'Apparent: 1,000 × ¥171 × 365 ≈ ¥62M · cost ¥300M → payback 2.4 years',
        '',
        '# Lessons',
        'Night crews, not software, set the pace',
        'Fix GIS valve data before closing DMA boundaries',
        '',
        '# Takeaway',
        'Balance first, pilot second, scale what pays'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: 'Your consulting team is hired by the fictional <b>Sakuragawa City Water Bureau</b>: 180,000 people, 22% non-revenue water, and a target of <b>below 15% in 3 years</b>.',
          run: function (a) { st(a, 'client p0 p1 p2', { ph: -1 }); a.flash(p + 'client'); }, wait: 4200 },
        { line: [4, 5, 6], say: '<b>Phase 1</b> builds the water balance from meters, bills and night flows. Real losses, 10,200 m³ a day, are the biggest block.',
          run: function (a) { st(a, 'client p0 p1 p2 bal', { ph: 0 }); a.flash(p + 'bal'); }, wait: 4200 },
        { line: [8, 9], say: '<b>Phase 2</b> tests the method on 3 district metered areas. Leakage there halves, from 900 to 450 m³ a day, so the city agrees to scale up.',
          run: function (a) { st(a, 'client p0 p1 p2 bal pilot', { ph: 1 }); a.flash(p + 'pilot'); }, wait: 4200 },
        { line: [11, 12, 13], say: 'Real losses fall through <b>four levers</b>: lower night pressure, crews hunting hidden leaks, faster repairs, and renewing the worst pipes.',
          run: function (a) { st(a, 'client p0 p1 p2 bal pilot lev', { ph: 1, lev: 1 }); a.flash(LR); }, wait: 4400 },
        { line: [14], say: 'Apparent losses fall too: old meters that read low are replaced and <b>billing data is cleaned</b>, so 1,000 m³ a day start to be billed.',
          run: function (a) { st(a, 'client p0 p1 p2 bal pilot lev', { ph: 1, lev: 1 }); a.flash(p + 'lev', P + 'hl'); }, wait: 4000 },
        { line: [16], say: '<b>Phase 3</b> rolls the method out to every DMA over the next 27 months, with a weekly KPI review with the bureau.',
          run: function (a) { st(a, 'client p0 p1 p2 bal lev', { ph: 2, lev: 1 }); a.flash(PHI[2]); }, wait: 3800 },
        { line: [18, 19, 20], say: 'After 3 years: real losses 6,000, apparent 1,400. Input falls to 55,800 because less leaks out, and NRW is <b>14.3%</b>: target met.',
          run: function (a) { st(a, 'client p0 p1 p2 bal lev', { ph: 3, lev: 1, after: 1 }); a.flash(ids('a-nrw a-pc')); }, wait: 4400 },
        { line: [22, 23, 24], say: 'Value: saved production worth about ¥61M a year plus newly billed water worth about ¥62M. The ¥300M programme pays back in <b>2.4 years</b>.',
          run: function (a) { st(a, 'client p0 p1 p2 bal val', { ph: 3, after: 1 }); a.flash(p + 'val'); }, wait: 4400 },
        { line: [26, 27, 28], say: 'Lessons: night crews set the pace, wrong valve records in the GIS broke two DMA boundaries, and residents must hear about pressure changes first.',
          run: function (a) { st(a, 'client p0 p1 p2 bal val les', { ph: 3, after: 1 }); a.flash(p + 'les'); }, wait: 4400 },
        { line: [30, 31], say: 'The pattern fits most utility projects: measure the balance, prove it small, then scale only what pays back.',
          run: function (a) { st(a, 'client p0 p1 p2 bal val les moral', { ph: 3, after: 1 }); }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. The Japan water market ======================= */
  (function () {
    var p = P + 'r2-', ids = mk(p);
    /* fictional prefecture: billed volume index (2000 = 100); years after 2025 are a forecast */
    var DEM = [[2000, 100], [2010, 94], [2020, 87], [2030, 80], [2040, 72], [2050, 64]];
    /* five towns: [name, billed volume M m³ a year, cost ¥ per m³, tone] */
    var TOWNS = [['Asahi', 14, 190], ['Kitano', 4.5, 260], ['Mizuho', 2.8, 300], ['Hikari', 1.6, 340], ['Yamabe', 1.1, 380]];
    var VOL = Math.round(10 * TOWNS.reduce(function (s, t) { return s + t[1]; }, 0)) / 10;
    var COST = Math.round(TOWNS.reduce(function (s, t) { return s + t[1] * t[2]; }, 0));
    var SAVE = 450;
    var AVG = Math.round(COST / VOL), AVG2 = Math.round((COST - SAVE) / VOL), CUT = Math.round(100 * SAVE / COST);
    if (VOL !== 24 || COST !== 5632 || AVG !== 235 || AVG2 !== 216 || CUT !== 8 || DEM[5][1] !== 64) throw new Error('japan-water-market: data');

    var html = box(p + 'who', 20, 14, 360, hd('Who runs water in Japan') + '<small>Mostly cities and towns, as public enterprises with their own accounts, many of them small. Charges must cover the cost.</small>', 'blue', '', 84);
    var PR = [['pr0', 'Fewer customers: revenue falls every year', 'red'], ['pr1', 'Pipes from the growth years reach renewal age', 'amber'], ['pr2', 'Fewer engineers, many near retirement', 'purple']];
    var PRI = PR.map(function (r) { return p + r[0]; });
    PR.forEach(function (r, k) { html += chip(PRI[k], 20, 108 + 28 * k, 360, r[1], r[2]); });
    /* demand chart */
    var CX0 = 440, CXW = 64, CY0 = 166, CK = 1.9;
    var cx = function (k) { return CX0 + CXW * k; }, cy = function (v) { return Math.round(CY0 - (v - 50) * CK); };
    var past = DEM.slice(0, 3).map(function (d, k) { return cx(k) + ',' + cy(d[1]); }).join(' ');
    var fut = DEM.slice(2).map(function (d, k) { return cx(k + 2) + ',' + cy(d[1]); }).join(' ');
    html += box(p + 'dem', 400, 14, 380, hd('Billed volume, fictional prefecture (2000 = 100)'), 'gray', '', 172);
    html += svg(tf('<g id="{0}" class="{1}sp">', p + 'chart', P) +
      tf('<path class="{0}axis" d="M {1} 60 L {1} {2} L {3} {2}"/>', P, CX0 - 16, CY0, cx(5) + 14) +
      tf('<polyline class="{0}curve" points="{1}"/>', P, past) +
      tf('<polyline class="{0}curve {0}r2-fc" points="{1}"/>', P, fut) +
      DEM.map(function (d, k) {
        return tf('<text class="{0}svt" x="{1}" y="{2}" text-anchor="middle">{3}</text>', P, cx(k), CY0 + 14, d[0]) +
          tf('<text class="{0}svt {0}r2-v" x="{1}" y="{2}" text-anchor="middle">{3}</text>', P, cx(k), cy(d[1]) - 7, d[1]);
      }).join('') + '</g>');
    /* five towns */
    var TB = TOWNS.map(function (t, k) { return p + 'b' + k; });
    var BMAX = 400;
    html += box(p + 'towns', 20, 200, 440, hd('Five towns: cost per m³'), 'gray', '', 186);
    TOWNS.forEach(function (t, k) {
      html += I(TB[k], 44 + 84 * k, 236, tf('<i style="--v:{0}"></i><em>¥{1}</em><span>{2}<br>{3}M m³</span>', Math.round(100 * t[2] / BMAX), t[2], t[0], t[1]),
        { w: 64, h: 130, cls: P + 'r2-bar ' + (k ? 'amber' : 'blue') + ' hidden' });
    });
    var ly = function (v) { return 236 + 100 - Math.round(84 * v / BMAX); };
    html += I(p + 'avg', 36, ly(AVG), '', { w: 416, cls: P + 'r2-line hidden' });
    html += chip(p + 'merge', 210, 205, 240, tf('Merged: ¥{0} → ¥{1} per m³ (−{2}%)', AVG, AVG2, CUT), 'green');
    var LAD = [['Task outsourcing (個別委託)', 'meter reading, call centre'], ['Comprehensive O&M (包括委託)', 'a firm runs plants for years'], ['DBO', 'design, build and operate a plant'], ['Concession (コンセッション)', 'a firm runs the service; the city keeps ownership']];
    var LI = ids('k0 k1 k2 k3');
    html += box(p + 'ppp', 480, 200, 300, hd('Public–private options: more private role ↓') + LAD.map(function (l, k) {
      return tf('<div id="{0}" class="{1}r2-k"><b>{2}</b><span>{3}</span></div>', LI[k], P, l[0], l[1]);
    }).join(''), 'purple', '', 186);
    html += box(p + 'it', 400, 14, 380, hd('Where IT and consultants fit') +
      ['Asset ledger and GIS clean-up', 'One cloud billing system for merged towns', 'Smart-meter pilots and data platforms', 'Renewal plans and tariff reviews'].map(function (t) {
        return tf('<div class="green {0}row"><i class="{0}sw"></i><b>{1}</b></div>', P, t);
      }).join(''), 'green', '', 172);
    html += moral(p + 'moral', 'Shrinking demand pushes towns to merge and partner; good data makes it work.');
    var ALL = ids('who dem towns avg merge ppp it moral').concat(PRI, TB);

    var st = function (a, on, o) {
      o = o || {};
      paint(a, ALL, ids(on).concat(o.pr ? PRI : [], o.bars ? TB : []));
      mark(a, [p + 'chart'], o.chart ? [p + 'chart'] : [], P + 'on');
      mark(a, LI, o.lad === undefined ? [] : LI.slice(0, o.lad + 1), P + 'on');
      mark(a, [LI[3]], o.conc ? [LI[3]] : [], P + 'hl');
      a.move(p + 'avg', 36, ly(o.merged ? AVG2 : AVG));
    };

    S.push({
      level: 'pro', id: 'japan-water-market', title: 'Japan\'s Water Market: Shrinking Towns, Old Pipes', pillar: 'Japan market', file: 'japan-water.md',
      tag: 'Japanese water is run mostly by <b>cities and towns</b>. Falling demand, ageing pipes and fewer engineers push them to <b>merge</b> and to work with private firms.',
      code: [
        '# Who runs water in Japan',
        'Mostly municipal public enterprises, many of them small',
        'Charges must cover the cost of service',
        '',
        '# Three pressures',
        'Fewer customers → less revenue (fictional prefecture: 100 → 64 by 2050)',
        'Pipes from the growth years reach renewal age',
        'Fewer engineers, many near retirement',
        '',
        '# Wider-area cooperation (広域化): five towns',
        'Cost per m³: ¥190 · ¥260 · ¥300 · ¥340 · ¥380',
        'Shared plants and one control centre save ¥450M a year',
        'Average cost ¥235 → ¥216 per m³ (−8%)',
        '',
        '# Public–private options',
        'Task outsourcing → comprehensive O&M → DBO → concession',
        'Miyagi Prefecture: a combined concession since 2022',
        '',
        '# Where IT and consultants fit',
        'Asset ledgers, shared billing, smart meters, renewal plans',
        '',
        '# Takeaway',
        'Shrinking demand pushes towns to merge and partner'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: 'In Japan, water is run mostly by <b>cities and towns</b> as public enterprises with their own accounts. Many are small, and charges must pay the way.',
          run: function (a) { st(a, 'who'); a.flash(p + 'who'); }, wait: 4000 },
        { line: [4, 5], say: 'The population is shrinking, so billed volume falls. In this fictional prefecture it drops from 100 in 2000 to a forecast <b>64 by 2050</b>, while the pipes stay.',
          run: function (a) { st(a, 'who dem', { chart: 1, pr: 0 }); }, wait: 4200 },
        { line: [5, 6, 7], say: 'Three pressures arrive together: <b>less revenue</b>, pipes from the growth years reaching renewal age, and <b>fewer engineers</b> to look after them.',
          run: function (a) { st(a, 'who dem', { chart: 1, pr: 1 }); a.flash(PRI); }, wait: 4200 },
        { line: [9, 10], say: 'Five neighbouring towns: the big one supplies at ¥190 per m³, the smallest at ¥380. Small towns spread the same kind of fixed costs over far fewer customers.',
          run: function (a) { st(a, 'who dem towns', { chart: 1, pr: 1, bars: 1 }); a.flash(TB.slice(3)); }, wait: 4400 },
        { line: [11, 12], say: '<b>Wider-area cooperation</b>: share plants, close two small ones and run one control centre. ¥450M saved a year brings the average from ¥235 to <b>¥216 per m³</b>.',
          run: function (a) { st(a, 'who dem towns avg merge', { chart: 1, pr: 1, bars: 1, merged: 1 }); a.flash(p + 'merge'); }, wait: 4400 },
        { line: [14, 15], say: 'Cities can also bring in firms, from <b>outsourcing tasks</b> like meter reading to <b>comprehensive O&M</b> contracts and design-build-operate deals.',
          run: function (a) { st(a, 'who dem towns avg merge ppp', { chart: 1, pr: 1, bars: 1, merged: 1, lad: 2 }); a.flash(LI.slice(0, 3)); }, wait: 4200 },
        { line: [15, 16], say: 'The furthest step is a <b>concession</b>: a firm runs the service for many years while the city keeps ownership. Miyagi Prefecture started one in 2022.',
          run: function (a) { st(a, 'who dem towns avg merge ppp', { chart: 1, pr: 1, bars: 1, merged: 1, lad: 3, conc: 1 }); a.flash(LI[3]); }, wait: 4200 },
        { line: [18, 19], say: 'For IT and consulting, the work is in the data: <b>asset ledgers</b>, one billing system for merged towns, smart-meter pilots and renewal plans.',
          run: function (a) { st(a, 'who towns avg merge ppp it', { pr: 1, bars: 1, merged: 1, lad: 3 }); a.flash(p + 'it'); }, wait: 4200 },
        { line: [21, 22], say: 'When you meet a Japanese utility, ask three things: how fast is demand falling, how old are the pipes, and who will run it in ten years?',
          run: function (a) { st(a, 'who towns avg merge ppp it moral', { pr: 1, bars: 1, merged: 1, lad: 3 }); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 3. Incident: a trunk main burst at dawn ======================= */
  (function () {
    var p = P + 'r3-', ids = mk(p);
    var PRESS = [0.45, 0.18], FLOW = [900, 2100];       /* MPa at the zone; m³/h out of the reservoir */
    var NORTH = 3800, EAST = 5200, DRY1 = NORTH + EAST, DRY2 = NORTH;
    var MIN_TO_ISOLATE = 45;                            /* 05:42 → 06:27 */
    var LOST = (FLOW[1] - FLOW[0]) * MIN_TO_ISOLATE / 60;
    var CL = 0.4, CLMIN = 0.1;
    if (DRY1 !== 9000 || DRY2 !== 3800 || LOST !== 900 || CL < CLMIN) throw new Error('burst-incident: data');

    /* timeline: [time, text] */
    var TL = [
      ['05:42', tf('SCADA alarm: pressure {0} → {1} MPa', PRESS[0], PRESS[1])],
      ['05:50', 'Calls jump at the contact centre'],
      ['06:05', 'Crew finds a burst on a 600 mm main'],
      ['06:27', tf('V1 and V2 closed: {0} homes dry', fmt(DRY1))],
      ['06:50', tf('V3 opened: East fed again, {0} still dry', fmt(DRY2))],
      ['07:30', 'Water trucks at 3 points; web and LINE notices'],
      ['11:40', 'Broken section replaced'],
      ['12:40', tf('Flushed; chlorine {0} mg/L, water clear', CL)],
      ['13:30', 'All homes back; review starts']
    ];
    var TR = TL.map(function (t, k) { return p + 't' + k; });
    /* map geometry */
    var MY = 52, V1X = 178, BX = 258, V2X = 338, END = 474, SY = 214, V3X = 420;
    var W = ids('m0 m1 m2 nf ef s0 v3l');
    var html = svg(
      wire(W[0], tf('M 132 {0} L {1} {0}', MY, V1X - 12), { cls: P + 'wb ' + P + 'thick' }) +
      wire(W[1], tf('M {0} {1} L {2} {1}', V1X + 12, MY, V2X - 12), { cls: P + 'wb ' + P + 'thick' }) +
      wire(W[2], tf('M {0} {1} L {2} {1}', V2X + 12, MY, END), { cls: P + 'wb ' + P + 'thick' }) +
      wire(W[3], tf('M {0} {1} L {0} 100', BX + 22, MY + 2), { cls: P + 'wb' }) +
      wire(W[4], tf('M {0} {1} L {0} 100', END - 10, MY + 2), { cls: P + 'wb' }) +
      wire(W[5], tf('M 24 {0} L {1} {0}', SY, END), { cls: P + 'wg ' + P + 'thick' }) +
      wire(W[6], tf('M {0} {1} L {0} 158', V3X, SY - 2), { cls: P + 'wg' }));
    html += box(p + 'res', 20, 30, 110, hd('Hill reservoir'), 'blue', P + 'node', 44);
    html += I(p + 'v1', V1X - 14, MY - 11, 'V1', { w: 28, cls: P + 'r3-v hidden' });
    html += I(p + 'v2', V2X - 14, MY - 11, 'V2', { w: 28, cls: P + 'r3-v hidden' });
    html += I(p + 'v3', V3X - 14, 172, 'V3', { w: 28, cls: P + 'r3-v hidden' });
    html += I(p + 'burst', BX - 8, MY - 8, '', { cls: P + 'r3-burst hidden' });
    html += I(p + 'bl', BX - 60, MY - 34, 'burst · 600 mm', { w: 120, cls: P + 'lbl hidden', style: 'text-align:center;color:var(--red)' });
    html += box(p + 'north', 196, 100, 128, hd('North') + '<small>' + fmt(NORTH) + ' homes · hospital</small>', 'blue', P + 'node');
    html += box(p + 'east', 350, 100, 128, hd('East') + '<small>' + fmt(EAST) + ' homes</small>', 'blue', P + 'node');
    html += I(p + 'sl', 24, SY + 6, 'South main (another reservoir)', { cls: P + 'lbl hidden' });
    html += box(p + 'scada', 20, 92, 160, hd('SCADA') + field('Pressure', '–', p + 'pv') + field('Outflow', '–', p + 'fv'), 'gray');
    html += box(p + 'stat', 20, 252, 460, hd('Status') + tf('<div class="{0}grid2">', P) + field('Homes without water', '0', p + 'dry') + field('Lost before isolation', '–', p + 'lost') + '</div>' +
      '<small id="' + p + 'note"></small>', 'gray');
    html += chip(p + 'rev', 20, 350, 460, 'Review: main to the top of the renewal list · exercise valves yearly · fix the GIS', 'purple');
    html += box(p + 'tl', 500, 14, 280, hd('Timeline') + TL.map(function (t, k) {
      return tf('<div id="{0}" class="{1}r3-t"><b>{2}</b><span>{3}</span></div>', TR[k], P, t[0], t[1]);
    }).join(''), 'gray', '', 372);
    html += moral(p + 'moral', 'Isolate fast, shrink the outage, then make it safe before you restore.');
    var MAP = ids('res v1 v2 v3 north east sl');
    var ALL = MAP.concat(ids('burst bl scada stat rev tl moral'));

    /* state per step: n = timeline rows shown */
    var st = function (a, n, o) {
      o = o || {};
      paint(a, ALL, MAP.concat(ids('scada stat tl'), o.burst ? ids('burst bl') : [], o.rev ? [p + 'rev'] : [], o.moral ? [p + 'moral'] : []));
      wires(a, W, W);
      mark(a, TR, TR.slice(0, n), P + 'on');
      mark(a, TR, n ? [TR[n - 1]] : [], P + 'r3-now');
      var alarm = n >= 1 && !o.ok;
      a.text(p + 'pv', alarm && n < 4 ? PRESS[1] + ' MPa' : PRESS[0] + ' MPa');
      a.text(p + 'fv', fmt(alarm && n < 4 ? FLOW[1] : FLOW[0]) + ' m³/h');
      tone(a, p + 'scada', alarm && n < 4 ? 'red' : 'gray');
      var closed = n >= 4 && !o.ok;
      mark(a, ids('v1 v2'), closed ? ids('v1 v2') : [], P + 'r3-shut');
      mark(a, [p + 'v3'], n >= 5 ? [p + 'v3'] : [], P + 'r3-open');
      mark(a, [W[1], W[3]], closed ? [W[1], W[3]] : [], P + 'dry');
      mark(a, [W[2], W[4]], closed && n < 5 ? [W[2], W[4]] : [], P + 'dry');
      tone(a, p + 'north', closed ? 'red' : n >= 9 ? 'green' : 'blue');
      tone(a, p + 'east', closed && n < 5 ? 'red' : n >= 5 ? 'green' : 'blue');
      a.text(p + 'dry', fmt(!closed ? 0 : n < 5 ? DRY1 : DRY2));
      a.text(p + 'lost', n >= 4 ? fmt(LOST) + ' m³' : '–');
      a.text(p + 'note', o.note || '');
      tone(a, p + 'stat', closed ? 'red' : n >= 9 ? 'green' : 'gray');
    };

    S.push({
      level: 'pro', id: 'burst-incident', title: 'Incident: A Trunk Main Bursts at Dawn', pillar: 'Operations', file: 'burst-incident.md',
      tag: 'A 600 mm main bursts before the morning peak. The job: <b>isolate fast</b>, keep as many homes supplied as possible, and restore only when the water is safe.',
      code: [
        '# 05:42 Alarm',
        'SCADA: zone pressure 0.45 → 0.18 MPa',
        'Reservoir outflow 900 → 2,100 m³/h',
        '',
        '# 05:50–06:05 Confirm and locate',
        'Calls jump; crew finds a burst on a 600 mm main (cast iron, 1971)',
        '',
        '# 06:27 Isolate',
        'Close V1 and V2: North 3,800 + East 5,200 = 9,000 homes dry',
        'Lost before isolation: 1,200 m³/h × 45 min = 900 m³',
        '',
        '# 06:50 Shrink the outage',
        'Open V3: the South main feeds East → 3,800 homes dry',
        '',
        '# 07:30 Look after people',
        'Hospital first (tanker + its own storage)',
        'Water trucks at 3 points; web and LINE notices',
        '',
        '# 11:40–13:30 Repair and restore',
        'Replace the section, flush, test chlorine (0.4 mg/L) and turbidity',
        'Open valves slowly to avoid new bursts',
        '',
        '# Review',
        'Main to the top of the renewal list; exercise valves yearly; fix the GIS',
        '',
        '# Takeaway',
        'Isolate fast, shrink the outage, make it safe, then restore'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: 'At <b>05:42</b> SCADA raises an alarm: pressure in the zone falls from 0.45 to 0.18 MPa and the reservoir outflow jumps to 2,100 m³/h. Water is going somewhere.',
          run: function (a) { st(a, 1, { note: 'Something big is leaking between the reservoir and the zones.' }); a.flash(p + 'scada'); }, wait: 4400 },
        { line: [4, 5], say: 'Calls jump at the contact centre: "no water", "water in the street". By <b>06:05</b> a crew finds the burst on a 600 mm cast-iron main laid in 1971.',
          run: function (a) { st(a, 3, { burst: 1, note: 'Burst between V1 and V2, under a main road.' }); a.flash(p + 'burst'); }, wait: 4400 },
        { line: [7, 8], say: 'The crew closes <b>V1 and V2</b> on either side. The flooding stops, but North and East lose water: <b>9,000 homes</b>.',
          run: function (a) { st(a, 4, { burst: 1, note: 'V2 was stiff and took 20 minutes to close.' }); a.flash(ids('v1 v2')); }, wait: 4200 },
        { line: [9], say: 'Water lost before isolation: the extra 1,200 m³/h for 45 minutes, about <b>900 m³</b>. Every minute to find and close valves counts.',
          run: function (a) { st(a, 4, { burst: 1, note: 'Valve records and keys must be ready before an incident, not during one.' }); a.flash(p + 'lost'); }, wait: 4000 },
        { line: [11, 12], say: 'Operators open <b>V3</b>, a link to the South main, so East is fed from another reservoir. Only North, <b>3,800 homes</b>, stays dry.',
          run: function (a) { st(a, 5, { burst: 1, note: 'Pressure in East is watched closely: the South main now feeds two zones.' }); a.flash(p + 'v3'); }, wait: 4200 },
        { line: [14, 15, 16], say: 'People next: the <b>hospital</b> gets a tanker on top of its own storage, water trucks go to 3 points, and notices go out on the web and LINE.',
          run: function (a) { st(a, 6, { burst: 1, note: 'Hospital supplied by tanker; 3 water points open.' }); a.flash(TR[5]); }, wait: 4200 },
        { line: [18, 19], say: 'The crew cuts out the broken section and fits a new one by <b>11:40</b>. Then the main is flushed and tested: chlorine 0.4 mg/L, water clear.',
          run: function (a) { st(a, 8, { burst: 1, note: 'No customer gets water until the tests pass.' }); a.flash(TR[7]); }, wait: 4400 },
        { line: [19, 20], say: 'Valves are opened <b>slowly</b>, because a sudden surge can burst another old pipe. By 13:30 every home is back.',
          run: function (a) { st(a, 9, { ok: 1, note: 'North back on supply; trucks stood down.' }); a.flash(p + 'north'); }, wait: 4000 },
        { line: [22, 23], say: 'The <b>review</b> moves this main to the top of the renewal list, starts yearly valve exercising (V2 was stiff) and fixes the GIS records.',
          run: function (a) { st(a, 9, { ok: 1, rev: 1, note: 'Blameless review within a week.' }); a.flash(p + 'rev'); }, wait: 4200 },
        { line: [25, 26], say: 'Every burst follows the same order: isolate fast, shrink the outage, look after people, make the water safe, then restore.',
          run: function (a) { st(a, 9, { ok: 1, rev: 1, moral: 1, note: 'Blameless review within a week.' }); }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'nrw-programme': {
      facts: [
        ['Pressure management', 'Lowering pressure, especially at night, with pressure-reducing valves; less pressure means less leakage and fewer bursts.'],
        ['Active leak control', 'Crews search for leaks that do not show on the surface, guided by night flow and listening equipment.'],
        ['Repair time', 'How long a known leak keeps running; faster repairs cut real losses directly.'],
        ['Pilot', 'A small trial (a few DMAs) that proves the method and the numbers before full spending.'],
        ['Payback', 'Programme cost ÷ yearly value; here ¥300M ÷ about ¥124M ≈ 2.4 years.']
      ],
      pitfalls: [
        'Buying sensors and software before the water balance shows where the losses are.',
        'Valuing all saved water at the tariff: leakage saved is worth the production cost unless water is short.',
        'Closing DMA boundaries with wrong valve records, which cuts off customers or breaks the zone.'
      ],
      uses: [
        'Consulting and engineering firms sell NRW programmes to utilities in Japan and overseas, often paid partly on results.',
        'Development banks fund NRW projects because saved water is cheaper than a new source.'
      ],
      interview: [
        { q: 'A client wants an AI leak-detection system first. What do you say?', a: 'Start with the water balance and a DMA pilot: they show whether real or apparent losses matter most and give a baseline to prove any tool works.' },
        { q: 'Why did system input fall after the programme?', a: 'Less water leaked out, so the plants had to send less into the network to meet the same demand.' }
      ]
    },
    'japan-water-market': {
      facts: [
        ['Wider-area cooperation (広域化・広域連携)', 'Towns sharing plants, staff, systems or whole utilities to cut cost per m³.'],
        ['Comprehensive O&M contract (包括委託)', 'A private firm runs plants or tasks for several years under one contract.'],
        ['DBO', 'Design-build-operate: one contract for building and then running a facility.'],
        ['Concession (コンセッション)', 'A firm holds the right to run the service for many years; the public owner keeps the assets.'],
        ['Miyagi model (みやぎ型管理運営方式)', 'A concession covering water supply, industrial water and sewerage, started in 2022.']
      ],
      pitfalls: [
        'Assuming privatisation sells the pipes: in Japan\'s concession model the city keeps ownership.',
        'Expecting merged towns to pay the same price on day one: tariffs are usually brought together over time.',
        'Forgetting that a merger also means merging billing, GIS and SCADA systems and their data.'
      ],
      uses: [
        'Prefectures draw up wider-area plans with their towns; consultants model the savings.',
        'IT vendors offer shared billing and asset systems so small utilities do not each run their own.'
      ],
      interview: [
        { q: 'Why are small Japanese towns\' water costs per m³ higher?', a: 'They have the same kinds of fixed costs, plants, pipes and staff, spread over far fewer customers and often longer pipes per person.' },
        { q: 'What is the difference between outsourcing and a concession?', a: 'Outsourcing buys a task or operation for a fee; a concession gives a firm the right to run the whole service and collect charges for many years, with the city still owning the assets.' }
      ]
    },
    'burst-incident': {
      facts: [
        ['Isolation', 'Closing valves around a burst to stop the flow; the first job in any main break.'],
        ['Back-feed', 'Supplying a zone from another main or reservoir through a link valve, to shrink an outage.'],
        ['Valve exercising', 'Opening and closing valves on a schedule so they work when needed.'],
        ['Surge (water hammer)', 'A pressure wave from opening or closing valves too fast; it can burst weak pipes.'],
        ['Restore checks', 'Flushing plus residual chlorine and turbidity tests before customers get water again.']
      ],
      pitfalls: [
        'Opening valves fast to restore supply quickly and causing a second burst.',
        'Finding during the incident that valve records in the GIS are wrong.',
        'Forgetting critical customers such as hospitals and dialysis patients when planning water points.'
      ],
      uses: [
        'Utilities write burst playbooks and run drills with operations, call centre and communications staff.',
        'Incident data feeds the break model and the renewal list.'
      ],
      interview: [
        { q: 'A trunk main bursts at 6 a.m. What are your first three actions?', a: 'Confirm the location from SCADA and calls, isolate it with the nearest valves, then look for a back-feed to shrink the outage and protect critical customers.' },
        { q: 'Why not restore water right after the repair?', a: 'The pipe was open to soil and groundwater, so it must be flushed and tested for chlorine and clarity first; valves are then opened slowly to avoid surges.' }
      ]
    }
  });
})();
