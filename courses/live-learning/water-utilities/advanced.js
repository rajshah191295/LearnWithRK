/* Water & Utilities track: Advanced lessons (level 'adv'):
 * ageing pipes and risk-based renewal, rules / water quality / resilience, and digital and AI use cases.
 * Stage is 800 x 450 px; NOTES panel, step `line` numbers are 0-indexed note lines.
 * Every step paints its full end state; every number comes from the fixed data below, with checks that throw.
 * People, companies and figures are fictional examples; Japan facts are structural, as of 2026.
 * Every class and id starts with twaterutili- (CSS: advanced.css, shared kit in core.css). */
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

  /* ======================= 1. Ageing pipes and risk-based renewal ======================= */
  (function () {
    var p = P + 'a1-', ids = mk(p);
    var KM = 1000;
    /* age bands: [label, km, tone, past the 40-year legal life?] */
    var AGE = [['0–19 years', 240, 'green', 0], ['20–39 years', 340, 'blue', 0], ['40–49 years', 260, 'amber', 1], ['50+ years', 160, 'red', 1]];
    var SUM = AGE.reduce(function (s, b) { return s + b[1]; }, 0);
    var OLD = AGE.reduce(function (s, b) { return s + (b[3] ? b[1] : 0); }, 0);
    var OLDP = Math.round(100 * OLD / KM);
    var RENEW = 7, LIFE = 100, COSTKM = 120;              /* km a year, planning life in years, ¥M per km */
    var RATE = Math.round(1000 * RENEW / KM) / 10;
    var CYCLE = Math.round(KM / RENEW);
    var NEEDKM = KM / LIFE, BUDGET = RENEW * COSTKM, NEED = NEEDKM * COSTKM, GAP = NEED - BUDGET;
    /* pipes: [id, built, material, where, likelihood 1-5, consequence 1-5] */
    var PIPES = [
      ['P-101', 1968, 'cast iron', 'trunk main to a hospital', 4, 5],
      ['P-214', 1979, 'ductile iron', 'housing estate', 3, 2],
      ['P-305', 1972, 'asbestos cement', 'short dead end', 5, 1],
      ['P-412', 1985, 'PVC', 'under a rail crossing', 3, 4],
      ['P-520', 2001, 'ductile, quake joints', 'school road', 1, 3]
    ];
    var RISK = PIPES.map(function (q) { return q[4] * q[5]; });
    var byAge = PIPES.map(function (q, k) { return k; }).sort(function (x, y) { return PIPES[x][1] - PIPES[y][1]; }).slice(0, 2);
    var byRisk = PIPES.map(function (q, k) { return k; }).sort(function (x, y) { return RISK[y] - RISK[x]; }).slice(0, 2);
    var cut = function (ks) { return ks.reduce(function (s, k) { return s + RISK[k]; }, 0); };
    var CUTAGE = cut(byAge), CUTRISK = cut(byRisk);
    if (SUM !== KM || OLD !== 420 || OLDP !== 42 || RATE !== 0.7 || CYCLE !== 143 || NEEDKM !== 10 || BUDGET !== 840 || NEED !== 1200 || GAP !== 360 ||
      RISK.join() !== '20,6,5,12,3' || CUTAGE !== 25 || CUTRISK !== 32 || byAge.join() !== '0,2' || byRisk.join() !== '0,3') throw new Error('pipe-renewal: data');
    var name = function (ks) { return ks.map(function (k) { return PIPES[k][0]; }).join(' + '); };

    var ROWS = ids('r0 r1 r2 r3');
    var html = box(p + 'age', 20, 14, 360, hd('Kawanami Water Bureau · ' + fmt(KM) + ' km of mains') +
      AGE.map(function (b, k) {
        return tf('<div id="{0}" class="{1}a1-r {2}"><b>{3}</b>', ROWS[k], P, b[2], b[0]) +
          tf('<span class="{0}hbar"><i style="--v:{1}"></i></span><em>{2} km</em></div>', P, Math.round(100 * b[1] / 340), b[1]);
      }).join('') + field('Past the 40-year legal life', '–', p + 'old'), 'gray');
    html += box(p + 'ren', 400, 14, 380, hd('Renewal: are we keeping up?') +
      field('Renewed each year', '–', p + 'v0') + field('One full cycle takes', '–', p + 'v1') +
      field('Plan for a ' + LIFE + '-year life', '–', p + 'v2') + field('Cost at ¥' + COSTKM + 'M per km', '–', p + 'v3'), 'gray');
    /* risk matrix 5 x 5: row 0 = likelihood 5 */
    var MX = 62, MY = 40, CW = 46, CH = 28;
    var cells = '';
    for (var r = 0; r < 5; r++) {
      for (var c = 0; c < 5; c++) {
        var sc = (5 - r) * (c + 1);
        cells += tf('<i class="{0}"></i>', sc >= 15 ? 'red' : sc >= 8 ? 'amber' : 'green');
      }
    }
    html += I(p + 'mx', MX, MY, cells, { w: CW * 5, h: CH * 5, cls: P + 'a1-mx hidden' });
    html += I(p + 'ly', 18, MY + 2, 'likely', { w: 40, cls: P + 'lbl hidden', style: 'text-align:right' });
    html += I(p + 'ln', 18, MY + CH * 5 - 14, 'rare', { w: 40, cls: P + 'lbl hidden', style: 'text-align:right' });
    html += I(p + 'cx', MX, MY + CH * 5 + 4, 'consequence: small → severe', { w: CW * 5, cls: P + 'lbl hidden', style: 'text-align:center' });
    var PINS = ids('q0 q1 q2 q3 q4');
    PIPES.forEach(function (q, k) {
      html += I(PINS[k], MX + (q[5] - 1) * CW + 5, MY + (5 - q[4]) * CH + 4, q[0].slice(2), { w: 36, cls: P + 'a1-pin hidden' });
    });
    html += box(p + 'list', 312, 14, 468, hd('Candidate pipes') + tf('<table class="{0}a1-tbl"><tr><th>Pipe</th><th>Built</th><th>Where</th><th>L × C</th></tr>', P) +
      PIPES.map(function (q, k) {
        return tf('<tr id="{0}"><td><b>{1}</b></td><td>{2} · {3}</td><td>{4}</td><td>{5} × {6} = <b>{7}</b></td></tr>', p + 't' + k, q[0], q[1], q[2], q[3], q[4], q[5], RISK[k]);
      }).join('') + '</table>', 'gray');
    html += chip(p + 'gap', 20, 212, 272, tf('Budget gap ¥{0}M a year: choose', GAP), 'red');
    html += chip(p + 'ca', 312, 212, 226, 'Oldest first: ' + name(byAge) + ' → ' + CUTAGE, 'gray');
    html += chip(p + 'cr', 554, 212, 226, 'Risk first: ' + name(byRisk) + ' → ' + CUTRISK, 'green');
    html += box(p + 'why', 20, 262, 760, hd('Why risk first wins') + '<small>' + PIPES[2][0] + ' is the oldest, but a break there cuts off a few homes for a few hours. ' +
      PIPES[3][0] + ' is younger, yet a break under a rail line stops trains and floods the track.</small>', 'green');
    html += chip(p + 'eq', 20, 340, 760, 'Renew with earthquake-resistant pipe and joints · keep the scores in the asset ledger', 'blue');
    html += moral(p + 'moral', 'Renew by risk, not by birthday.');
    var TR = ids('t0 t1 t2 t3 t4');
    var MXS = ids('mx ly ln cx');
    var ALL = ids('age ren list gap ca cr why eq moral').concat(MXS, PINS);

    var st = function (a, on, o) {
      o = o || {};
      paint(a, ALL, ids(on).concat(o.mx ? MXS : [], o.pins ? PINS : []));
      a.text(p + 'old', o.old ? tf('{0} km · {1}%', OLD, OLDP) : '–');
      mark(a, ROWS, o.old ? ROWS.slice(2) : [], P + 'hl');
      a.text(p + 'v0', o.ren ? tf('{0} km · {1}%', RENEW, RATE) : '–');
      a.text(p + 'v1', o.ren ? tf('{0} years', CYCLE) : '–');
      a.text(p + 'v2', o.need ? tf('{0} km a year', NEEDKM) : '–');
      a.text(p + 'v3', o.need ? tf('¥{0}M vs ¥{1}M budget', fmt(NEED), BUDGET) : '–');
      tone(a, p + 'ren', o.need ? 'red' : o.ren ? 'amber' : 'gray');
      var pick = o.pick === 'risk' ? byRisk : o.pick === 'age' ? byAge : [];
      mark(a, TR, pick.map(function (k) { return TR[k]; }), P + 'a1-on');
      mark(a, PINS, pick.map(function (k) { return PINS[k]; }), P + 'a1-sel');
    };

    S.push({
      level: 'adv', id: 'pipe-renewal', title: 'Ageing Pipes and Risk-Based Renewal', pillar: 'Asset management', file: 'pipe-renewal.md',
      tag: 'Pipes laid in the boom decades are wearing out faster than budgets can replace them, so utilities renew by <b>risk = likelihood × consequence</b>.',
      code: [
        '# Ageing pipes (fictional Kawanami Water Bureau)',
        'Mains: 1,000 km',
        'By age: 240 · 340 · 260 · 160 km (0–19, 20–39, 40–49, 50+ years)',
        'Legal useful life of pipes in Japan: 40 years (an accounting figure)',
        'Past it: 420 km = 42%',
        '',
        '# Renewal rate',
        '7 km a year = 0.7% → one full cycle in 143 years',
        'Plan for a 100-year life → 10 km a year',
        'At ¥120M per km: ¥1,200M needed vs ¥840M budget',
        '',
        '# Risk-based priority',
        'Risk = likelihood of failure × consequence (1–5 each)',
        'Likelihood: material, age, break history, soil',
        'Consequence: size, hospitals, rail, customers cut off',
        '',
        '# Budget for two projects this year',
        'Oldest first: P-101 + P-305 → risk cut 25',
        'Risk first: P-101 + P-412 → risk cut 32',
        'Renew with earthquake-resistant pipe and joints',
        '',
        '# Takeaway',
        'Renew by risk, not by birthday'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: 'The fictional <b>Kawanami Water Bureau</b> owns 1,000 km of mains. Most were laid when the city grew fast, so the age profile has a bulge in the middle.',
          run: function (a) { st(a, 'age'); a.flash(ROWS); }, wait: 3800 },
        { line: [3, 4], say: 'Japan\'s accounting rules give pipes a <b>legal useful life of 40 years</b>. Many last longer, but it is the usual warning line: here <b>420 km (42%)</b> are past it.',
          run: function (a) { st(a, 'age', { old: 1 }); a.flash(p + 'old'); }, wait: 4200 },
        { line: [6, 7], say: 'The bureau renews <b>7 km a year</b>, a renewal rate of 0.7%. At that pace, replacing the whole network once would take <b>143 years</b>.',
          run: function (a) { st(a, 'age ren', { old: 1, ren: 1 }); a.flash(ids('v0 v1')); }, wait: 4000 },
        { line: [8, 9], say: 'Planning for a 100-year life means <b>10 km a year</b>. At ¥120M per km that is ¥1,200M, against a budget of ¥840M: a <b>¥360M gap</b> every year.',
          run: function (a) { st(a, 'age ren', { old: 1, ren: 1, need: 1 }); a.flash(ids('v2 v3')); }, wait: 4200 },
        { line: [11, 12], say: 'Since not every old pipe can be replaced, score each one: <b>risk = likelihood of failure × consequence</b> of failure, each from 1 to 5.',
          run: function (a) { st(a, 'gap', { ren: 1, need: 1, mx: 1 }); a.flash(p + 'mx'); }, wait: 3800 },
        { line: [13, 14], say: 'Likelihood comes from material, age, past breaks and soil; consequence from pipe size and what it feeds. Five candidates land on the matrix.',
          run: function (a) { st(a, 'gap list', { ren: 1, need: 1, mx: 1, pins: 1 }); a.flash(PINS); }, wait: 4200 },
        { line: [16, 17], say: 'The budget covers two projects. <b>Oldest first</b> picks P-101 and P-305: the dead-end pipe is old, but a break there affects few people. Risk cut: <b>25</b>.',
          run: function (a) { st(a, 'gap list ca', { ren: 1, need: 1, mx: 1, pins: 1, pick: 'age' }); a.flash(p + 'ca'); }, wait: 4400 },
        { line: [18], say: '<b>Risk first</b> picks P-101 and P-412, the younger pipe under a rail crossing. Same money, risk cut <b>32</b>.',
          run: function (a) { st(a, 'gap list ca cr why', { ren: 1, need: 1, mx: 1, pins: 1, pick: 'risk' }); a.flash(p + 'cr'); }, wait: 4000 },
        { line: [19, 21, 22], say: 'Each renewal uses <b>earthquake-resistant pipe and joints</b>, so mains to hospitals and shelters survive the next big quake. Keep the scores in the asset ledger and review them every year.',
          run: function (a) { st(a, 'gap list ca cr why eq moral', { ren: 1, need: 1, mx: 1, pins: 1, pick: 'risk' }); a.flash(p + 'eq'); }, wait: 4200 }
      ]
    });
  })();

  /* ======================= 2. Rules, water quality and resilience ======================= */
  (function () {
    var p = P + 'a2-', ids = mk(p);
    /* risks: [key, label, likelihood 1-3, impact 1-3, tone] */
    var RISKS = [
      ['eq', 'Earthquake', 2, 3], ['pipe', 'Ageing mains', 3, 2], ['pfas', 'New contaminant', 2, 2],
      ['cyber', 'Cyber attack', 1, 3], ['drought', 'Drought', 1, 2], ['staff', 'Fewer engineers', 3, 1]
    ];
    var SCORE = RISKS.map(function (r) { return r[2] * r[3]; });
    var SEIS = [38, 60];                                  /* % of trunk mains earthquake-resistant: now, target */
    var PFAS = 50;                                        /* ng/L, provisional target for PFOS + PFOA */
    var TOP = SCORE.indexOf(Math.max.apply(null, SCORE));
    if (SCORE.join() !== '6,6,4,3,2,3' || TOP !== 0 || RISKS.length !== 6) throw new Error('rules-risks: data');

    var WSP = [['Hazard', 'what can go wrong'], ['Barrier', 'what stops it'], ['Monitor', 'how we know it works'], ['Response', 'what we do if not']];
    var html = box(p + 'act', 20, 14, 240, hd('Waterworks Act (水道法)') + '<small>A licence to supply, national water quality standards (51 items), a yearly testing plan and qualified staff.</small>', 'blue', '', 104);
    html += box(p + 'gov', 280, 14, 240, hd('Who oversees') + '<small>Since April 2024: MLIT for waterworks and sewerage, the Ministry of the Environment for quality standards.</small>', 'purple', '', 104);
    html += box(p + 'amd', 540, 14, 240, hd('2018 amendment') + '<small>Asset ledgers required, wider-area cooperation pushed, and private operation (concessions) allowed.</small>', 'amber', '', 104);
    var WX = function (k) { return 20 + 195 * k; };
    var WC = ids('w0 w1 w2 w3'), WW = ids('ww0 ww1 ww2');
    html += svg(WW.map(function (id, k) { return wire(id, tf('M {0} 152 L {1} 152', WX(k) + 177, WX(k + 1) - 4), { cls: P + 'wb' }); }).join(''));
    WSP.forEach(function (w, k) { html += chip(WC[k], WX(k), 134, 175, '<b>' + w[0] + '</b>: ' + w[1], 'blue'); });
    /* heat map 3 x 3, row 0 = likelihood 3 */
    var HX = 60, HY = 196, HW = 86, HH = 50;
    var cells = '';
    for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
      var sc = (3 - r) * (c + 1);
      cells += tf('<i class="{0}"></i>', sc >= 6 ? 'red' : sc >= 3 ? 'amber' : 'green');
    }
    html += I(p + 'hm', HX, HY, cells, { w: HW * 3, h: HH * 3, cls: P + 'a2-hm hidden' });
    html += I(p + 'ly', 14, HY + 2, 'likely', { w: 46, cls: P + 'lbl hidden', style: 'text-align:right' });
    html += I(p + 'ln', 14, HY + HH * 3 - 14, 'rare', { w: 46, cls: P + 'lbl hidden', style: 'text-align:right' });
    html += I(p + 'ix', HX, HY + HH * 3 + 4, 'impact: low → severe', { w: HW * 3, cls: P + 'lbl hidden', style: 'text-align:center' });
    var used = {};
    var PINS = RISKS.map(function (q) { return p + 'q-' + q[0]; });
    RISKS.forEach(function (q, k) {
      var key = q[2] + '-' + q[3], n = used[key] || 0;
      used[key] = n + 1;
      html += I(PINS[k], HX + (q[3] - 1) * HW + 4, HY + (3 - q[2]) * HH + 4 + 22 * n, q[1], { w: HW - 8, cls: P + 'a2-pin hidden' });
    });
    var CTRL = [
      ['eq', 'Earthquake', tf('Earthquake-resistant trunk mains {0}% → {1}%; links between zones; water trucks and emergency tanks', SEIS[0], SEIS[1]), 'red'],
      ['pipe', 'Ageing mains', 'Risk-based renewal from the asset ledger', 'red'],
      ['pfas', 'New contaminant', tf('Test PFOS + PFOA against the provisional target ({0} ng/L); activated carbon ready', PFAS), 'amber'],
      ['cyber', 'Cyber attack', 'SCADA on its own network, offline backups, manual-run drills', 'amber']
    ];
    var CR = CTRL.map(function (c) { return p + 'c-' + c[0]; });
    html += box(p + 'ctl', 334, 192, 446, hd('Top risks and their controls') + CTRL.map(function (c, k) {
      return tf('<div id="{0}" class="{1}a2-c {2}"><b>{3}</b><span>{4}</span></div>', CR[k], P, c[3], c[1], c[2]);
    }).join(''), 'gray');
    html += moral(p + 'moral', 'Rules set the floor; the risk register decides where the next yen goes.');
    var HMS = ids('hm ly ln ix');
    var ALL = ids('act gov amd ctl moral').concat(WC, HMS, PINS);

    var st = function (a, on, o) {
      o = o || {};
      paint(a, ALL, ids(on).concat(o.wsp ? WC : [], o.hm ? HMS.concat(PINS) : []));
      wires(a, WW, o.wsp ? WW : []);
      mark(a, CR, (o.ctl || []).map(function (k) { return CR[k]; }), P + 'a2-on');
      mark(a, PINS, o.hl === undefined ? [] : [PINS[o.hl]], P + 'a1-sel');
    };
    var TOPROW = 'act gov amd';

    S.push({
      level: 'adv', id: 'rules-risks', title: 'Rules, Water Quality and Resilience', pillar: 'Regulation & risk', file: 'rules-risks.md',
      tag: 'The law sets the <b>floor</b>: a licence, quality standards, testing. A <b>water safety plan</b> and a risk register decide what to fix first.',
      code: [
        '# Rules (Japan)',
        'Waterworks Act (水道法): licence, quality standards, testing plan',
        '51 water quality standard items; at least 0.1 mg/L chlorine at the tap',
        'Since April 2024: MLIT (waterworks) + Ministry of the Environment (quality)',
        '2018 amendment: asset ledgers, wider-area cooperation, concessions',
        '',
        '# Water safety plan',
        'Hazard → barrier → monitor → response, from source to tap',
        '',
        '# Risk register (likelihood × impact, 1–3)',
        'Earthquake 6 · ageing mains 6 · new contaminant 4',
        'Cyber attack 3 · fewer engineers 3 · drought 2',
        '',
        '# Controls',
        'Earthquake-resistant trunk mains 38% → 60%',
        'PFOS + PFOA: provisional target 50 ng/L',
        'Cyber: separate OT network, offline backups, drills',
        '',
        '# Takeaway',
        'Rules set the floor; the risk register decides where the next yen goes'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'In Japan, the <b>Waterworks Act</b> decides who may supply drinking water: a licensed operator, usually a city, with a testing plan and qualified staff.',
          run: function (a) { st(a, 'act'); a.flash(p + 'act'); }, wait: 3800 },
        { line: [2], say: 'Tap water must meet <b>51 quality standard items</b>, from germs to metals and taste, and keep at least <b>0.1 mg/L</b> of free chlorine at the tap.',
          run: function (a) { st(a, 'act'); a.flash(p + 'act', P + 'hl'); }, wait: 3800 },
        { line: [3], say: 'Oversight moved in <b>April 2024</b>: MLIT now handles waterworks along with sewerage, and the <b>Ministry of the Environment</b> sets the quality standards.',
          run: function (a) { st(a, 'act gov'); a.flash(p + 'gov'); }, wait: 4000 },
        { line: [4], say: 'The <b>2018 amendment</b> made utilities keep asset ledgers, pushed towns to work together, and let a city hand operation to a private company while keeping its licence.',
          run: function (a) { st(a, TOPROW); a.flash(p + 'amd'); }, wait: 4200 },
        { line: [6, 7], say: 'Inside the utility, a <b>water safety plan</b> walks from source to tap: for each hazard, the barrier that stops it, how you monitor it, and what you do if it fails.',
          run: function (a) { st(a, TOPROW, { wsp: 1 }); a.flash(WC); }, wait: 4200 },
        { line: [9, 10, 11], say: 'The <b>risk register</b> scores each risk by likelihood × impact. Earthquakes and ageing mains top the list; cyber attacks are rare but severe.',
          run: function (a) { st(a, TOPROW, { wsp: 1, hm: 1 }); a.flash(PINS); }, wait: 4200 },
        { line: [13, 14], say: 'For <b>earthquakes</b>: raise the share of earthquake-resistant trunk mains from 38% to 60%, link zones so one can feed another, and plan water trucks.',
          run: function (a) { st(a, TOPROW + ' ctl', { wsp: 1, hm: 1, ctl: [0], hl: 0 }); a.flash(CR[0]); }, wait: 4200 },
        { line: [15], say: 'For <b>new contaminants</b> such as PFAS: test PFOS + PFOA against the provisional target of <b>50 ng/L</b> and know which treatment you would add.',
          run: function (a) { st(a, TOPROW + ' ctl', { wsp: 1, hm: 1, ctl: [0, 1, 2], hl: 2 }); a.flash(CR[2]); }, wait: 4200 },
        { line: [16, 18, 19], say: 'For <b>cyber</b>: SCADA on its own network, offline backups, and drills that run the plant by hand. The law sets the floor; the register spends the next yen.',
          run: function (a) { st(a, TOPROW + ' ctl moral', { wsp: 1, hm: 1, ctl: [0, 1, 2, 3], hl: 3 }); a.flash(CR[3]); }, wait: 4400 }
      ]
    });
  })();

  /* ======================= 3. Digital and AI use cases ======================= */
  (function () {
    var p = P + 'a3-', ids = mk(p);
    var BREAKS = 200;
    var TOPS = [10, 20, 30];                              /* % of km inspected, best-scored first */
    var AGEC = [25, 42, 55], MLC = [40, 62, 76];          /* % of last year's breaks found in that share */
    var N10 = [AGEC[0] * BREAKS / 100, MLC[0] * BREAKS / 100];
    var POWER = 500, SAVE = 12;                           /* ¥M a year for pumping; % saved */
    var POWER2 = POWER * (100 - SAVE) / 100;
    var AL = [60, 18, 14];                                /* acoustic alerts → checked by a person → real leaks */
    var PREC = Math.round(100 * AL[2] / AL[1]);
    if (N10.join() !== '50,80' || POWER2 !== 440 || PREC !== 78 || MLC.some(function (v, k) { return v <= AGEC[k]; })) throw new Error('ai-use-cases: data');

    var FEAT = ['Material and diameter', 'Age', 'Soil and groundwater', 'Pressure', 'Traffic above', 'Past breaks nearby'];
    var html = box(p + 'feat', 20, 14, 250, hd('Inputs for every pipe') + FEAT.map(function (f) {
      return tf('<div class="blue {0}row"><i class="{0}sw"></i><b>{1}</b></div>', P, f);
    }).join(''), 'gray', '', 170);
    html += chip(p + 'model', 20, 190, 250, 'Model → break-risk score 0–100', 'purple');
    var AB = ids('g0 g1 g2'), MB = ids('m0 m1 m2');
    html += box(p + 'chart', 290, 14, 490, hd('Share of last year\'s ' + BREAKS + ' breaks found in the top pipes') +
      tf('<div class="{0}a3-plot">', P) + TOPS.map(function (t, k) {
        return tf('<div class="{0}a3-g"><div class="{0}a3-bars">', P) +
          tf('<span id="{0}" class="gray {1}a3-b" style="--v:0"><em>{2}%</em></span>', AB[k], P, AGEC[k]) +
          tf('<span id="{0}" class="blue {1}a3-b" style="--v:0"><em>{2}%</em></span>', MB[k], P, MLC[k]) +
          tf('</div><small>top {0}% of km</small></div>', t);
      }).join('') + tf('<div class="{0}a3-key"><span class="gray"><i></i>oldest first</span><span class="blue"><i></i>model score</span></div></div>', P), 'gray', '', 200);
    var CARDS = [
      ['acou', 'Acoustic AI', tf('Night loggers record pipe noise; a model flags leak-like sounds. {0} alerts → {1} checked → {2} real leaks.', AL[0], AL[1], AL[2]), 'blue'],
      ['pump', 'Pump scheduling', tf('Forecast tomorrow\'s demand by hour; fill reservoirs when power is cheap. Power ¥{0}M → ¥{1}M a year.', POWER, POWER2), 'green'],
      ['meter', 'Smart-meter alerts', 'Flow that never stops for 24 hours means a leak inside the home: send the customer a notice.', 'amber'],
      ['guard', 'Guardrails', 'Clean GIS data first, explain each score, an engineer signs off, models stay off the OT network.', 'red']
    ];
    var CI = CARDS.map(function (c) { return p + c[0]; });
    CARDS.forEach(function (c, k) {
      html += box(CI[k], 20 + 195 * k, 230, 180, hd(c[1]) + '<small>' + c[2] + '</small>', c[3], '', 156);
    });
    html += moral(p + 'moral', 'AI points the crews at the right pipes; people still decide and dig.');
    var ALL = ids('feat model chart moral').concat(CI);

    var st = function (a, on, o) {
      o = o || {};
      paint(a, ALL, ids(on));
      AB.forEach(function (id, k) { a.css(id, '--v', o.age ? AGEC[k] : 0); });
      MB.forEach(function (id, k) { a.css(id, '--v', o.ml ? MLC[k] : 0); });
      mark(a, AB, o.age ? AB : [], P + 'on');
      mark(a, MB, o.ml ? MB : [], P + 'on');
      mark(a, [AB[0], MB[0]], o.focus ? [AB[0], MB[0]] : [], P + 'a3-hl');
    };

    S.push({
      level: 'adv', id: 'ai-use-cases', title: 'Digital and AI Use Cases', pillar: 'Digital & AI', file: 'ai-use-cases.md',
      tag: 'Models trained on break, sound and meter data tell crews <b>where to look first</b>; the value is in the same budget finding more problems.',
      code: [
        '# Pipe break prediction',
        'Inputs: material, diameter, age, soil, pressure, traffic, past breaks',
        'Train on 10 years of break records → a risk score per pipe',
        '',
        '# Did it help? Share of 200 breaks in the top pipes',
        'Top 10% of km: oldest first 25% · model 40%',
        'Top 20%: 42% vs 62% · top 30%: 55% vs 76%',
        'Same inspection budget: 80 breaks targeted instead of 50',
        '',
        '# Other use cases',
        'Acoustic AI: 60 alerts → 18 checked → 14 leaks (78%)',
        'Pump scheduling: power ¥500M → ¥440M a year (−12%)',
        'Smart meters: 24-hour flow = leak inside the home',
        '',
        '# Guardrails',
        'Clean data, explainable scores, engineer sign-off',
        'Keep models off the OT network',
        '',
        '# Takeaway',
        'AI points the crews at the right pipes; people decide and dig'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'A <b>break-prediction model</b> looks at every pipe: what it is made of, how old it is, the soil, the pressure, the traffic above and breaks nearby.',
          run: function (a) { st(a, 'feat'); a.flash(p + 'feat'); }, wait: 3800 },
        { line: [2], say: 'It learns from <b>10 years of break records</b> joined to the GIS, then gives every pipe a risk score from 0 to 100.',
          run: function (a) { st(a, 'feat model'); a.flash(p + 'model'); }, wait: 3600 },
        { line: [4, 5, 6], say: 'Test it on last year\'s <b>200 breaks</b>. Ranking pipes oldest first, the top 10% of km held 25% of them; the top 30% held 55%.',
          run: function (a) { st(a, 'feat model chart', { age: 1 }); }, wait: 4000 },
        { line: [5, 6], say: 'Ranked by the <b>model score</b>, the same shares held 40%, 62% and 76%. The model finds the risky pipes that age alone misses.',
          run: function (a) { st(a, 'feat model chart', { age: 1, ml: 1 }); a.flash(MB); }, wait: 4000 },
        { line: [7], say: 'With the same budget for 10% of the network, crews now target <b>80 breaks instead of 50</b>. That is the business case, not the algorithm.',
          run: function (a) { st(a, 'feat model chart', { age: 1, ml: 1, focus: 1 }); }, wait: 4000 },
        { line: [9, 10], say: '<b>Acoustic AI</b> listens through night loggers. Of 60 alerts, people checked 18 and found 14 real leaks: 78% of digs hit a leak.',
          run: function (a) { st(a, 'feat model chart acou', { age: 1, ml: 1 }); a.flash(CI[0]); }, wait: 4000 },
        { line: [11], say: '<b>Demand forecasts</b> let operators fill reservoirs when power is cheap. The pumping bill falls from ¥500M to <b>¥440M</b> a year.',
          run: function (a) { st(a, 'chart acou pump', { age: 1, ml: 1 }); a.flash(CI[1]); }, wait: 3800 },
        { line: [12], say: '<b>Smart meters</b> spot flow that never stops for 24 hours: a running toilet or a burst pipe in the home. A notice saves the customer a shock bill.',
          run: function (a) { st(a, 'chart acou pump meter', { age: 1, ml: 1 }); a.flash(CI[2]); }, wait: 3800 },
        { line: [14, 15, 16], say: '<b>Guardrails</b>: fix GIS gaps first, show why a pipe scored high, let an engineer sign off, and never connect a model straight to SCADA.',
          run: function (a) { st(a, 'chart acou pump meter guard', { age: 1, ml: 1 }); a.flash(CI[3]); }, wait: 4200 },
        { line: [18, 19], say: 'Every use case has the same shape: data → a ranked list → a person acts. Measure success in breaks avoided and yen saved.',
          run: function (a) { st(a, 'chart acou pump meter guard moral', { age: 1, ml: 1 }); }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pipe-renewal': {
      facts: [
        ['Legal useful life (法定耐用年数)', 'The accounting life of an asset; 40 years for water pipes in Japan. Real service life is often longer.'],
        ['Renewal rate (管路更新率)', 'Length of mains renewed in a year ÷ total length.'],
        ['Ageing ratio (管路経年化率)', 'Length past its legal useful life ÷ total length.'],
        ['Likelihood of failure', 'How likely a pipe is to break, from material, age, history and soil.'],
        ['Consequence of failure', 'How bad a break would be: customers cut off, critical users, damage, traffic.'],
        ['Asset ledger (水道施設台帳)', 'The register of every pipe and facility; Japanese utilities must keep one since the 2018 amendment.']
      ],
      pitfalls: [
        'Renewing oldest first: some old pipes are healthy and low-impact, while some younger ones are risky.',
        'Treating the 40-year accounting life as the real life, and panicking about every pipe past it.',
        'Scoring risk from a GIS full of "unknown material, unknown year": fix the data before trusting the scores.'
      ],
      uses: [
        'Long-term renewal plans and the financial plan behind tariff reviews.',
        'Choosing which mains to upgrade to earthquake-resistant pipe first.'
      ],
      interview: [
        { q: 'A city renews 0.7% of its mains a year. What does that imply?', a: 'About 143 years to renew the network once, far longer than most pipes last, so the backlog and the break rate will grow unless spending rises or priorities sharpen.' },
        { q: 'How would you rank pipes for renewal?', a: 'Score likelihood (material, age, breaks, soil) and consequence (size, critical customers, rail and roads), multiply them, then fund the highest risk per yen and review yearly.' }
      ]
    },
    'rules-risks': {
      facts: [
        ['Waterworks Act (水道法)', 'Japan\'s main law for drinking-water supply: licensing, quality standards, testing and facilities.'],
        ['Water quality standards (水質基準)', 'National limits for 51 items; utilities publish a yearly testing plan.'],
        ['Water safety plan', 'A source-to-tap method promoted by the WHO: hazards, barriers, monitoring and responses.'],
        ['Concession (コンセッション)', 'A private operator runs the service under contract while the city keeps ownership and the licence.'],
        ['Earthquake-resistant pipe (耐震管)', 'Pipe with joints designed to stretch and hold during ground movement.'],
        ['PFAS (PFOS / PFOA)', 'Persistent man-made chemicals; Japan has a provisional target of 50 ng/L for PFOS plus PFOA.']
      ],
      pitfalls: [
        'Treating compliance as enough: a utility can pass every test and still lose a trunk main in an earthquake.',
        'A risk register that is written once and never reviewed after incidents or new science.',
        'Forgetting that IT staff at a utility can affect plant safety if OT and IT networks are joined.'
      ],
      uses: [
        'Yearly budget rounds rank projects by the risk they reduce.',
        'Consultants build water safety plans and business continuity plans for utilities.'
      ],
      interview: [
        { q: 'What changed for Japanese water oversight in April 2024?', a: 'Waterworks administration moved from the health ministry to MLIT, which already handled sewerage, and water quality standards moved to the Ministry of the Environment.' },
        { q: 'What is a water safety plan?', a: 'A structured look from source to tap at what can go wrong, what barrier stops it, how it is monitored, and what happens if the barrier fails.' }
      ]
    },
    'ai-use-cases': {
      facts: [
        ['Break prediction', 'A model that scores pipes by their chance of failing, trained on past breaks and asset data.'],
        ['Capture rate', 'Share of actual failures found in the top-scored part of the network; the fair test of a model.'],
        ['Acoustic logger', 'A sensor on a valve or hydrant that records pipe noise at night to find leaks.'],
        ['Pump scheduling', 'Planning pump runs from a demand forecast to cut power cost while keeping reservoir levels safe.'],
        ['Continuous-flow alert', 'A smart-meter rule: flow that never drops to zero suggests a leak inside the property.']
      ],
      pitfalls: [
        'Judging a model by accuracy on all pipes: almost every pipe does not break in a year, so "no break" is always right.',
        'Training on breaks from a GIS where many repairs were never linked to a pipe ID.',
        'Letting a model write set-points to SCADA without a person and a safety check in between.'
      ],
      uses: [
        'Yearly renewal lists, leak survey routes and pump schedules.',
        'Customer service: early leak notices from smart meters.'
      ],
      interview: [
        { q: 'How would you show that a break-prediction model is worth it?', a: 'Back-test it: rank pipes with last year\'s data and count how many of this year\'s breaks fall in the top 10% compared with an age-only ranking, then turn the difference into breaks avoided and yen.' },
        { q: 'Why keep a person in the loop for AI in water?', a: 'Decisions affect public health and safety, data has gaps, and an engineer can spot when a score makes no physical sense.' }
      ]
    }
  });
})();
