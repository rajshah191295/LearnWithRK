/* Project Management track — Intermediate lessons (level 'mid'): scheduling and the critical path,
 * the risk register, and stakeholder & communication planning.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step paints its full end state, so a deep link or fast-forward lands on the same picture as playback.
 * Same fictional running example as the Foundations lessons: Tidewell Clinic's booking website.
 * CSS: intermediate.css (prefix pmg-a-; the shared pieces such as pmg-a-kv live in core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var check = function (ok, nm) { if (!ok) throw new Error('project-management ' + nm + ': data drifted'); };
  var finder = function (lines, nm) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(nm + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var money = function (v) { return '$' + (v >= 1000 ? (v / 1000) + 'k' : v); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="pmg-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pmg-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="pmg-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pmg-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="pmg-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pmg-a-mo pmg-a-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="pmg-a-mo pmg-a-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pmg-a-mo pmg-a-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, nm, role, cls) {
    return I(id, x, y, FIG + '<b>' + nm + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'pmg-a-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'pmg-a-hap pmg-a-sad'); if (m) a.add(id, 'pmg-a-' + m); };

  var S = [];

  /* ======================= 4. Scheduling & the critical path ======================= */
  var cpCode = [
    '# Scheduling & the critical path',
    '- List activities, durations, dependencies',
    '- Draw the network: boxes and arrows',
    '',
    '# Forward pass (earliest dates)',
    '- ES = latest EF of the boxes before it',
    '- EF = ES + duration',
    '# Backward pass (latest dates)',
    '- LF = earliest LS of the boxes after it',
    '- LS = LF − duration',
    '',
    '# Float = LS − ES',
    '- Days a task can slip without delaying',
    '  the project',
    '# Critical path: float = 0',
    '- The longest path sets the end date',
    '- Late on it = the project is late',
    '',
    '# Shortening the schedule',
    '- Crash: add people to critical tasks',
    '- Fast-track: overlap tasks (more risk)',
    '- Watch near-critical paths too'
  ];
  var cpAt = finder(cpCode, 'critical-path');
  /* activities in working days, in an order where every predecessor comes first; c/r = column/row on stage */
  var CP = [
    { k: 'A', n: 'Requirements', d: 5, pre: [], c: 0, r: 1 },
    { k: 'B', n: 'Design', d: 8, pre: ['A'], c: 1, r: 0 },
    { k: 'E', n: 'Content', d: 6, pre: ['A'], c: 1, r: 2 },
    { k: 'C', n: 'Backend', d: 12, pre: ['B'], c: 2, r: 0 },
    { k: 'D', n: 'Frontend', d: 9, pre: ['B'], c: 2, r: 1 },
    { k: 'F', n: 'Testing', d: 7, pre: ['C', 'D', 'E'], c: 3, r: 1 },
    { k: 'G', n: 'Launch', d: 2, pre: ['F'], c: 4, r: 1 }
  ];
  var CP_BY = {};
  CP.forEach(function (x) { CP_BY[x.k] = x; });
  var cpm = function (dur) {
    var es = {}, ef = {}, ls = {}, lf = {}, fl = {}, end = 0;
    CP.forEach(function (x) {
      es[x.k] = x.pre.length ? Math.max.apply(null, x.pre.map(function (p) { return ef[p]; })) : 0;
      ef[x.k] = es[x.k] + dur[x.k];
      end = Math.max(end, ef[x.k]);
    });
    CP.slice().reverse().forEach(function (x) {
      var succ = CP.filter(function (y) { return y.pre.indexOf(x.k) !== -1; });
      lf[x.k] = succ.length ? Math.min.apply(null, succ.map(function (y) { return ls[y.k]; })) : end;
      ls[x.k] = lf[x.k] - dur[x.k];
      fl[x.k] = ls[x.k] - es[x.k];
    });
    return { es: es, ef: ef, ls: ls, lf: lf, fl: fl, end: end };
  };
  var CP_BASE = {};
  CP.forEach(function (x) { CP_BASE[x.k] = x.d; });
  var withDur = function (k, v) { var d = {}; CP.forEach(function (x) { d[x.k] = x.k === k ? v : CP_BASE[x.k]; }); return d; };
  var R0 = cpm(CP_BASE);
  var CP_CRIT = CP.filter(function (x) { return R0.fl[x.k] === 0; }).map(function (x) { return x.k; });
  check(R0.end === 34 && CP_CRIT.join('') === 'ABCFG' && R0.fl.E === 14 && R0.fl.D === 3, 'critical-path base');
  check(R0.es.F === 25 && R0.ef.C === 25 && R0.ef.D === 22 && R0.ef.E === 11, 'critical-path merge');
  check(sum(CP_CRIT.map(function (k) { return CP_BASE[k]; })) === R0.end, 'critical-path length');
  var SLIP_E = 5, SLIP_C = 2;
  var R_E = cpm(withDur('E', CP_BASE.E + SLIP_E)), R_C = cpm(withDur('C', CP_BASE.C + SLIP_C));
  check(R_E.end === 34 && R_C.end === 36, 'critical-path slips');
  var CRASH = 9, DUR_X = withDur('C', CRASH), RX = cpm(DUR_X);
  var CP_CRITX = CP.filter(function (x) { return RX.fl[x.k] === 0; }).map(function (x) { return x.k; });
  check(RX.end === 31 && CP_CRITX.join('') === 'ABCDFG' && RX.fl.E === 11, 'critical-path crash');

  var NX = function (x) { return 16 + x.c * 156; }, NY = function (x) { return 50 + x.r * 100; };
  var CP_W = 128, CP_H = 70;
  var CP_EDGES = [];
  CP.forEach(function (x) { x.pre.forEach(function (p) { CP_EDGES.push([p, x.k]); }); });
  var edgeId = function (e) { return 'pmg-a-cp-w' + e[0] + e[1]; };
  var edgePath = function (e) {
    var f = CP_BY[e[0]], t = CP_BY[e[1]];
    var fx = NX(f) + CP_W, fy = NY(f) + CP_H / 2, tx = NX(t), ty = NY(t) + CP_H / 2;
    return fy === ty ? 'M' + fx + ' ' + fy + ' H' + tx : 'M' + fx + ' ' + fy + ' H' + (tx - 14) + ' V' + ty + ' H' + tx;
  };
  /* phase 0 names only · 1 + early dates · 2 + late dates · 3 + float · crit: colour the critical path */
  var cpNet = function (a, dur, phase, crit) {
    var R = cpm(dur);
    CP.forEach(function (x) {
      a.text('pmg-a-cp-d' + x.k, dur[x.k] + 'd');
      a.text('pmg-a-cp-es' + x.k, phase >= 1 ? String(R.es[x.k]) : '');
      a.text('pmg-a-cp-ef' + x.k, phase >= 1 ? String(R.ef[x.k]) : '');
      a.text('pmg-a-cp-ls' + x.k, phase >= 2 ? String(R.ls[x.k]) : '');
      a.text('pmg-a-cp-lf' + x.k, phase >= 2 ? String(R.lf[x.k]) : '');
      a.text('pmg-a-cp-fl' + x.k, phase >= 3 ? 'float ' + R.fl[x.k] : '');
      var on = crit && R.fl[x.k] === 0;
      if (on) a.add('pmg-a-cp-n' + x.k, 'pmg-a-crit'); else a.rm('pmg-a-cp-n' + x.k, 'pmg-a-crit');
      if (phase >= 3 && R.fl[x.k] > 0) a.add('pmg-a-cp-n' + x.k, 'pmg-a-slack'); else a.rm('pmg-a-cp-n' + x.k, 'pmg-a-slack');
    });
    CP_EDGES.forEach(function (e) {
      var on = crit && R.fl[e[0]] === 0 && R.fl[e[1]] === 0 && R.ef[e[0]] === R.es[e[1]];
      if (on) a.add(edgeId(e), 'pmg-a-critw'); else a.rm(edgeId(e), 'pmg-a-critw');
    });
  };
  var cpWires = function (a, on) { var w = CP_EDGES.map(edgeId); if (on) a.add(w, 'drawn'); else a.rm(w, 'drawn'); };
  var cpGlow = function (a, k) { a.rm(CP.map(function (x) { return 'pmg-a-cp-n' + x.k; }), 'glow'); if (k) a.add('pmg-a-cp-n' + k, 'glow'); };
  var CP_STRIPS = ['list', 'dep', 'fwd', 'merge', 'bwd', 'float', 'crit', 'slip', 'crash'];
  var CP_ALL = CP_STRIPS.map(function (s) { return 'pmg-a-cp-s-' + s; }).concat(['pmg-a-cp-key', 'pmg-a-cp-moral']);
  var strip = function (key, html, t) { return I('pmg-a-cp-s-' + key, 16, 336, html, { w: 752, cls: 'card pmg-a-strip ' + (t || 'gray') + ' hidden' }); };
  var critStr = function (ks) { return ks.join(' → '); };

  S.push({
    level: 'mid', id: 'critical-path', title: 'Scheduling & the Critical Path', pillar: 'Scheduling', file: 'schedule.md',
    tag: 'Two passes through the network give every task its <b>float</b> — and the zero-float chain is the <b>critical path</b>.',
    code: cpCode.join('\n'),
    html: svg(CP_EDGES.map(function (e) { return wire(edgeId(e), edgePath(e), { cls: 'pmg-a-cpw' }); }).join('')) +
      CP.map(function (x) {
        return I('pmg-a-cp-n' + x.k, NX(x), NY(x),
          '<div class="pmg-a-cr"><span id="pmg-a-cp-es' + x.k + '"></span><b id="pmg-a-cp-d' + x.k + '">' + x.d + 'd</b><span id="pmg-a-cp-ef' + x.k + '"></span></div>' +
          '<div class="pmg-a-cn"><i>' + x.k + '</i>' + x.n + '</div>' +
          '<div class="pmg-a-cr pmg-a-cr2"><span id="pmg-a-cp-ls' + x.k + '"></span><b id="pmg-a-cp-fl' + x.k + '"></b><span id="pmg-a-cp-lf' + x.k + '"></span></div>',
          { w: CP_W, h: CP_H, cls: 'pmg-a-cpn' });
      }).join('') +
      I('pmg-a-cp-key', 640, 268, '<div class="pmg-a-cpn pmg-a-keyn"><div class="pmg-a-cr"><span>ES</span><b>dur</b><span>EF</span></div><div class="pmg-a-cn">activity</div>' +
        '<div class="pmg-a-cr pmg-a-cr2"><span>LS</span><b>float</b><span>LF</span></div></div>', { w: CP_W, cls: 'hidden' }) +
      strip('list', '<b>' + CP.length + ' activities</b> from the WBS · durations in working days · Ben, Chen and Dana estimated them', 'blue') +
      strip('dep', 'An arrow means <b>“must finish before”</b>. Testing needs the backend, the frontend <i>and</i> the content.', 'blue') +
      strip('fwd', '<b>Forward pass:</b> start at day 0 · EF = ES + duration · the project can finish on <b>day ' + R0.end + '</b>', 'blue') +
      strip('merge', '<b>Merge point:</b> Testing waits for the latest box before it: max(' + R0.ef.C + ', ' + R0.ef.D + ', ' + R0.ef.E + ') = <b>' + R0.es.F + '</b>', 'amber') +
      strip('bwd', '<b>Backward pass:</b> start from day ' + R0.end + ' · LS = LF − duration · a box’s LF = the earliest LS after it', 'purple') +
      strip('float', '<b>Float = LS − ES:</b> Content can slip <b>' + R0.fl.E + ' days</b>, Frontend ' + R0.fl.D + ' days, the rest <b>0</b>', 'green') +
      strip('crit', '<b>Critical path</b> ' + critStr(CP_CRIT) + ' = ' + CP_CRIT.map(function (k) { return CP_BASE[k]; }).join(' + ') + ' = <b>' + R0.end + ' days</b>', 'red') +
      strip('slip', 'Content slips ' + SLIP_E + ' days → still <b>' + R_E.end + '</b> (float absorbs it) · Backend slips ' + SLIP_C + ' days → <b>' + R_C.end + '</b>', 'red') +
      strip('crash', '<b>Crash</b> Backend ' + CP_BASE.C + ' → ' + CRASH + ' days (one more developer): ' + R0.end + ' → <b>' + RX.end + ' days</b> · now <b>two</b> critical paths', 'amber') +
      moral('pmg-a-cp-moral', 'Know your critical path — and the one right behind it'),
    steps: [
      { line: cpAt('# Scheduling', '- List activities'), say: 'Start from the WBS: list the <b>activities</b>, how long each takes, and what each one depends on.', run: function (a) {
        paint(a, CP_ALL, 'pmg-a-cp-s-list'); cpWires(a, false); cpNet(a, CP_BASE, 0, false); cpGlow(a, '');
      }, wait: 3200 },
      { line: cpAt('- Draw the network'), say: 'Draw the <b>network</b>: each arrow means “must finish before”. Testing needs three things done first.', run: function (a) {
        paint(a, CP_ALL, 'pmg-a-cp-s-dep'); cpWires(a, true); cpNet(a, CP_BASE, 0, false); cpGlow(a, 'F');
      }, wait: 3400 },
      { line: cpAt('# Forward pass', '- ES =', '- EF ='), say: '<b>Forward pass</b>: from day 0, add each duration to get early start and early finish. The end: <b>day ' + R0.end + '</b>.', run: function (a) {
        paint(a, CP_ALL, 'pmg-a-cp-s-fwd pmg-a-cp-key'); cpWires(a, true); cpGlow(a, '');
        cpNet(a, CP_BASE, 0, false);
        a.later(400, function () { cpNet(a, CP_BASE, 1, false); a.flash(CP.map(function (x) { return 'pmg-a-cp-ef' + x.k; })); });
      }, wait: 3800 },
      { line: cpAt('- ES ='), say: 'Where arrows meet, take the <b>latest</b>: Testing can only start on day <b>' + R0.es.F + '</b>, when the backend is done.', run: function (a) {
        paint(a, CP_ALL, 'pmg-a-cp-s-merge pmg-a-cp-key'); cpWires(a, true); cpNet(a, CP_BASE, 1, false); cpGlow(a, 'F');
        a.flash('pmg-a-cp-esF');
      }, wait: 3600 },
      { line: cpAt('# Backward pass', '- LF =', '- LS ='), say: '<b>Backward pass</b>: from day ' + R0.end + ', walk back to find the latest each task may start and finish.', run: function (a) {
        paint(a, CP_ALL, 'pmg-a-cp-s-bwd pmg-a-cp-key'); cpWires(a, true); cpGlow(a, '');
        cpNet(a, CP_BASE, 1, false);
        a.later(400, function () { cpNet(a, CP_BASE, 2, false); a.flash(CP.map(function (x) { return 'pmg-a-cp-ls' + x.k; })); });
      }, wait: 3800 },
      { line: cpAt('# Float', '- Days a task', '  the project'), say: '<b>Float</b> = LS − ES. Content has <b>' + R0.fl.E + ' days</b> to spare, Frontend ' + R0.fl.D + '. Everything else has none.', run: function (a) {
        paint(a, CP_ALL, 'pmg-a-cp-s-float pmg-a-cp-key'); cpWires(a, true); cpNet(a, CP_BASE, 3, false); cpGlow(a, '');
      }, wait: 3600 },
      { line: cpAt('# Critical path', '- The longest path'), say: 'The zero-float chain is the <b>critical path</b>: ' + critStr(CP_CRIT) + ', <b>' + R0.end + ' days</b> — the longest path, so the shortest possible project.', run: function (a) {
        paint(a, CP_ALL, 'pmg-a-cp-s-crit pmg-a-cp-key'); cpWires(a, true); cpNet(a, CP_BASE, 3, true); cpGlow(a, '');
      }, wait: 3800 },
      { line: cpAt('- Late on it'), say: 'Test it: Content slips ' + SLIP_E + ' days — no change. Backend slips just ' + SLIP_C + ' — the project ends on day <b>' + R_C.end + '</b>.', run: function (a) {
        paint(a, CP_ALL, 'pmg-a-cp-s-slip pmg-a-cp-key'); cpWires(a, true); cpNet(a, CP_BASE, 3, true); cpGlow(a, '');
        a.flash('pmg-a-cp-nE'); a.later(900, function () { a.flash('pmg-a-cp-nC', 'shake'); });
      }, wait: 3800 },
      { line: cpAt('# Shortening', '- Crash', '- Fast-track', '- Watch near'), say: 'To finish sooner, <b>crash</b> a critical task: Backend ' + CP_BASE.C + ' → ' + CRASH + ' days gives <b>' + RX.end + '</b>. Now Frontend is critical too.', run: function (a) {
        paint(a, CP_ALL, 'pmg-a-cp-s-crash pmg-a-cp-key'); cpWires(a, true); cpNet(a, DUR_X, 3, true); cpGlow(a, '');
        a.flash('pmg-a-cp-dC'); a.later(1200, function () { a.show('pmg-a-cp-moral'); });
      }, wait: 4200 }
    ]
  });

  /* ======================= 5. Risks & responses ======================= */
  var rrCode = [
    '# Risks & responses',
    '- Risk: an uncertain event that would',
    '  affect the goals',
    '- Issue: it has already happened',
    '',
    '# Identify',
    '- Workshops, checklists, past projects',
    '- Write: cause → risk → effect',
    '# Assess: probability × impact (1–5)',
    '- 15+ red · 8–14 amber · 7 or less green',
    '',
    '# Respond to threats',
    '- Avoid · transfer · mitigate · accept',
    '# Respond to opportunities',
    '- Exploit · share · enhance · accept',
    '',
    '# Reserve for what you accept',
    '- Expected value = probability × cost',
    '# The risk register',
    '- ID, risk, P, I, score, owner, response',
    '- Review it weekly; watch the triggers'
  ];
  var rrAt = finder(rrCode, 'risk-register');
  /* [id, risk, probability 1–5, impact 1–5, response key, response detail, owner] */
  var RESP = ['Avoid', 'Transfer', 'Mitigate', 'Accept'];
  var RR = [
    ['R2', 'Only Ben knows booking code', 4, 4, 2, 'pair + docs', 'Asha'],
    ['R1', 'Payment API changes late', 3, 4, 2, 'early spike', 'Ben'],
    ['R3', 'Old records fail to migrate', 4, 3, 2, 'trial run', 'Chen'],
    ['R5', 'Health notes stored on site', 2, 5, 0, 'store none', 'Dana'],
    ['R6', 'Front desk slow to adopt', 3, 2, 3, 'reserve', 'Chen'],
    ['R4', 'Host outage at launch', 1, 5, 1, 'hosting SLA', 'Asha']
  ];
  var score = function (r) { return r[2] * r[3]; };
  var band = function (s) { return s >= 15 ? 'red' : s >= 8 ? 'amber' : 'green'; };
  var RR_S = RR.map(score);
  check(RR_S.join(',') === '16,12,12,10,6,5', 'risk-register scores (sorted)');
  var RR_BANDS = { red: 0, amber: 0, green: 0 };
  RR_S.forEach(function (s) { RR_BANDS[band(s)]++; });
  check(RR_BANDS.red === 1 && RR_BANDS.amber === 3 && RR_BANDS.green === 2, 'risk-register bands');
  var MIT_P = 2, MIT_S = MIT_P * RR[0][3];
  check(MIT_S === 8 && band(MIT_S) === 'amber', 'risk-register mitigation');
  /* contingency reserve: [row index, probability %, cost if it happens] for the risks kept in the budget */
  var EV = [[1, 30, 8000], [2, 40, 6000], [4, 30, 5000]];
  var EV_V = EV.map(function (e) { return e[1] * e[2] / 100; });
  var EV_T = sum(EV_V);
  check(EV_V.join(',') === '2400,2400,1500' && EV_T === 6300, 'risk-register reserve');
  /* heat map geometry */
  var GX = function (i) { return 44 + (i - 1) * 46; }, GY = function (p) { return 36 + (5 - p) * 46; };
  var rrDot = function (a, k, p) { a.move('pmg-a-rr-d' + k, 20 + GX(RR[k][3]) + 5, 48 + GY(p) + 5); };
  /* mitigated: 0 or 1 (R2 after pairing) */
  var rrState = function (a, mit) {
    var p = mit ? MIT_P : RR[0][2], s = p * RR[0][3];
    a.text('pmg-a-rr-p0', String(p)); a.text('pmg-a-rr-s0', String(s));
    tone(a, 'pmg-a-rr-s0 pmg-a-rr-d0', band(s));
    rrDot(a, 0, p);
  };
  var rrRows = function (a, on) {
    var r = RR.map(function (_, k) { return 'pmg-a-rr-row' + k; }), d = RR.map(function (_, k) { return 'pmg-a-rr-d' + k; });
    if (on) { a.show(r); a.show(d); } else { a.hide(r); a.hide(d); }
  };
  var rrResp = function (a, on) { var r = RR.map(function (_, k) { return 'pmg-a-rr-rs' + k; }).concat(['pmg-a-rr-rh']); if (on) a.show(r); else a.hide(r); };
  var rrTint = function (a, on) { if (on) a.add('pmg-a-rr-grid pmg-a-rr-reg', 'pmg-a-tint'); else a.rm('pmg-a-rr-grid pmg-a-rr-reg', 'pmg-a-tint'); };
  var RR_CARDS = ['ri', 'src', 'id', 'sc', 'band', 'resp', 'mit', 'opp', 'ev', 'rev'];
  var RR_ALL = RR_CARDS.map(function (c) { return 'pmg-a-rr-' + c; }).concat(['pmg-a-rr-reg', 'pmg-a-rr-leg', 'pmg-a-rr-moral']);
  var RR_RC = [['purple', 'Avoid', 'R5: store no health notes at all'], ['blue', 'Transfer', 'R4: the host’s SLA pays for outages'], ['amber', 'Mitigate', 'R1 R2 R3: lower P or I early'], ['gray', 'Accept', 'R6: keep a reserve, watch it']];

  S.push({
    level: 'mid', id: 'risk-register', title: 'Risks & Responses', pillar: 'Risk', file: 'risk-register.md',
    tag: 'Score each risk by <b>probability × impact</b>, pick a response with an owner, and review the register every week.',
    code: rrCode.join('\n'),
    html: svg('') +
      I('pmg-a-rr-ylab', 20, 22, 'Probability ↑', { cls: 'label' }) +
      I('pmg-a-rr-grid', 20, 48, range(25).map(function (n) {
        var p = 5 - Math.floor(n / 5), i = n % 5 + 1;
        return '<div class="pmg-a-cell ' + band(p * i) + '" style="left:' + GX(i) + 'px;top:' + GY(p) + 'px"></div>';
      }).join('') +
        range(5).map(function (k) { return '<div class="pmg-a-gn" style="left:14px;top:' + (GY(k + 1) + 13) + 'px">' + (k + 1) + '</div><div class="pmg-a-gn" style="left:' + (GX(k + 1) + 15) + 'px;top:268px">' + (k + 1) + '</div>'; }).join(''),
        { w: 280, h: 290 }) +
      I('pmg-a-rr-xlab', 64, 336, 'Impact →', { cls: 'label' }) +
      RR.map(function (r, k) {
        return I('pmg-a-rr-d' + k, 20 + GX(r[3]) + 5, 48 + GY(r[2]) + 5, r[0], { w: 34, h: 34, cls: 'pmg-a-dot ' + band(score(r)) + ' hidden' });
      }).join('') +
      I('pmg-a-rr-leg', 150, 336, '<span class="pmg-a-lg red">15+</span><span class="pmg-a-lg amber">8–14</span><span class="pmg-a-lg green">≤ 7</span>', { cls: 'hidden' }) +
      I('pmg-a-rr-reg', 316, 46, '<table class="pmg-a-tbl pmg-a-rtbl"><tr><th>ID</th><th>Risk</th><th>P</th><th>I</th><th>Score</th>' +
        '<th><span class="hidden" id="pmg-a-rr-rh">Response</span></th><th>Owner</th></tr>' +
        RR.map(function (r, k) {
          return '<tr class="hidden" id="pmg-a-rr-row' + k + '"><td>' + r[0] + '</td><td>' + r[1] + '</td><td id="pmg-a-rr-p' + k + '">' + r[2] + '</td><td>' + r[3] + '</td>' +
            '<td><span class="pmg-a-sc2 ' + band(score(r)) + '" id="pmg-a-rr-s' + k + '">' + score(r) + '</span></td>' +
            '<td><span class="pmg-a-rsp hidden" id="pmg-a-rr-rs' + k + '"><b class="' + RR_RC[r[4]][0] + '">' + RESP[r[4]] + '</b> ' + r[5] + '</span></td><td>' + r[6] + '</td></tr>';
        }).join('') + '</table>', { w: 464, cls: 'card gray hidden' }) +
      I('pmg-a-rr-ri', 316, 48, '<div class="hd">Risk or issue?</div>' +
        '<div class="pmg-a-kv amber"><i>Risk · may happen</i><b>the payment API may change</b></div>' +
        '<div class="pmg-a-kv red"><i>Issue · has happened</i><b>the test server is down today</b></div>' +
        '<div class="pmg-a-note">Risks go in the risk register and get a response. Issues go in the issue log and get fixed now.</div>', { w: 464, cls: 'card amber hidden' }) +
      I('pmg-a-rr-src', 316, 48, '<div class="hd">Where risks come from</div>' +
        '<div class="pmg-a-chips"><span class="chip">risk workshop</span><span class="chip">checklists</span><span class="chip">past lessons learned</span><span class="chip">plan assumptions</span><span class="chip">the WBS, line by line</span></div>', { w: 464, cls: 'card blue hidden' }) +
      I('pmg-a-rr-id', 316, 190, '<div class="hd">Cause → risk → effect</div>' +
        '<div class="pmg-a-step"><i>1</i><span><b>Because</b> only Ben knows the booking code,</span></div>' +
        '<div class="pmg-a-step"><i>2</i><span><b>he may</b> be away at a key moment,</span></div>' +
        '<div class="pmg-a-step"><i>3</i><span><b>which would</b> delay launch by weeks.</span></div>' +
        '<div class="pmg-a-note">A cause you can act on, an event, and what it would do to the goals.</div>', { w: 464, cls: 'card purple hidden' }) +
      I('pmg-a-rr-sc', 316, 268, '<div class="hd">Score = P × I</div>' +
        '<div class="pmg-a-calc">' + RR[0][0] + ': ' + RR[0][2] + ' × ' + RR[0][3] + ' = ' + RR_S[0] + '</div>' +
        '<div class="pmg-a-calc">' + RR[5][0] + ': ' + RR[5][2] + ' × ' + RR[5][3] + ' = ' + RR_S[5] + '</div>' +
        '<div class="pmg-a-note">1–5 scales are rough on purpose: they sort the list, they are not maths.</div>', { w: 464, cls: 'card blue hidden' }) +
      I('pmg-a-rr-band', 316, 268, '<div class="hd">Bands</div>' +
        '<div class="pmg-a-kv red"><i>red · act now</i><b>' + RR_BANDS.red + ' risk</b></div>' +
        '<div class="pmg-a-kv amber"><i>amber · plan a response</i><b>' + RR_BANDS.amber + ' risks</b></div>' +
        '<div class="pmg-a-kv green"><i>green · watch</i><b>' + RR_BANDS.green + ' risks</b></div>', { w: 464, cls: 'card gray hidden' }) +
      I('pmg-a-rr-resp', 316, 268, '<div class="hd">Four responses to threats</div><div class="pmg-a-grid2">' +
        RR_RC.map(function (c) { return '<div class="pmg-a-kv ' + c[0] + '"><i>' + c[1] + '</i><b>' + c[2] + '</b></div>'; }).join('') + '</div>', { w: 464, cls: 'card gray hidden' }) +
      I('pmg-a-rr-mit', 316, 268, '<div class="hd">Mitigate the top risk</div>' +
        '<div class="pmg-a-sub">Chen pairs with Ben for 2 weeks; Ben writes a short guide to the code.</div>' +
        '<div class="pmg-a-kv green"><i>' + RR[0][0] + ' probability</i><b>' + RR[0][2] + ' → ' + MIT_P + '</b></div>' +
        '<div class="pmg-a-kv green"><i>score</i><b>' + RR_S[0] + ' → ' + MIT_S + ' · red → amber</b></div>', { w: 464, cls: 'card green hidden' }) +
      I('pmg-a-rr-opp', 316, 268, '<div class="hd">Opportunities are risks too</div>' +
        '<div class="pmg-a-kv green"><i>O1</i><b>the sister clinic’s booking widget may be reusable</b></div>' +
        '<div class="pmg-a-kv green"><i>Exploit</i><b>Ben checks it in week 1</b></div>' +
        '<div class="pmg-a-note">Other responses: share (partner up), enhance (make it likelier), accept.</div>', { w: 464, cls: 'card green hidden' }) +
      I('pmg-a-rr-ev', 316, 268, '<div class="hd">Contingency reserve</div>' +
        EV.map(function (e, k) { return '<div class="pmg-a-kv"><i>' + RR[e[0]][0] + ' · ' + e[1] + '% × ' + money(e[2]) + '</i><b>' + money(EV_V[k]) + '</b></div>'; }).join('') +
        '<div class="pmg-a-kv amber"><i>reserve in the budget</i><b>' + money(EV_T) + '</b></div>', { w: 464, cls: 'card amber hidden' }) +
      I('pmg-a-rr-rev', 316, 268, '<div class="hd">Keep it alive</div>' +
        '<div class="pmg-a-step"><i>1</i><span>Weekly: re-score, add new risks, close old ones</span></div>' +
        '<div class="pmg-a-step"><i>2</i><span>Each risk: one <b>owner</b> and a <b>trigger</b></span></div>' +
        '<div class="pmg-a-step"><i>3</i><span>Trigger fires → start the response, log an issue</span></div>', { w: 464, cls: 'card blue hidden' }) +
      moral('pmg-a-rr-moral', 'Name it, score it, own it, review it'),
    steps: [
      { line: rrAt('# Risks & responses', '- Risk:', '  affect the', '- Issue:'), say: 'A <b>risk</b> might happen; an <b>issue</b> already has. Risks get planned responses; issues get fixed now.', run: function (a) {
        paint(a, RR_ALL, 'pmg-a-rr-ri'); rrRows(a, false); rrResp(a, false); rrTint(a, false); rrState(a, 0);
      }, wait: 3400 },
      { line: rrAt('# Identify', '- Workshops', '- Write:'), say: 'Find risks with the team, checklists and past projects. Write each as <b>cause → risk → effect</b>.', run: function (a) {
        paint(a, RR_ALL, 'pmg-a-rr-src pmg-a-rr-id'); rrRows(a, false); rrResp(a, false); rrTint(a, false); rrState(a, 0);
      }, wait: 3600 },
      { line: rrAt('# Assess'), say: 'Score each one: <b>probability × impact</b>, both 1–5. “Only Ben knows the booking code” scores <b>' + RR_S[0] + '</b>.', run: function (a) {
        paint(a, RR_ALL, 'pmg-a-rr-reg pmg-a-rr-sc'); rrResp(a, false); rrTint(a, false); rrState(a, 0);
        rrRows(a, false);
        RR.forEach(function (_, k) { a.later(k * 250, function () { a.show('pmg-a-rr-row' + k); a.show('pmg-a-rr-d' + k); }); });
      }, wait: 3800 },
      { line: rrAt('- 15+ red'), say: 'Colour the map: <b>' + RR_BANDS.red + ' red</b>, ' + RR_BANDS.amber + ' amber, ' + RR_BANDS.green + ' green. The top right is where attention goes first.', run: function (a) {
        paint(a, RR_ALL, 'pmg-a-rr-reg pmg-a-rr-band pmg-a-rr-leg'); rrRows(a, true); rrResp(a, false); rrState(a, 0);
        rrTint(a, false); a.later(300, function () { rrTint(a, true); });
      }, wait: 3600 },
      { line: rrAt('# Respond to threats', '- Avoid'), say: 'Four responses: <b>avoid</b> (change the plan), <b>transfer</b> (contract or insurance), <b>mitigate</b> (lower P or I), <b>accept</b>.', run: function (a) {
        paint(a, RR_ALL, 'pmg-a-rr-reg pmg-a-rr-resp pmg-a-rr-leg'); rrRows(a, true); rrTint(a, true); rrState(a, 0);
        rrResp(a, false); RR.forEach(function (_, k) { a.later(k * 200, function () { a.show('pmg-a-rr-rs' + k); a.show('pmg-a-rr-rh'); }); });
      }, wait: 4000 },
      { line: rrAt('- Avoid · transfer · mitigate'), say: 'Mitigate the top risk: Chen pairs with Ben. Probability ' + RR[0][2] + ' → ' + MIT_P + ', score <b>' + RR_S[0] + ' → ' + MIT_S + '</b>.', run: function (a) {
        paint(a, RR_ALL, 'pmg-a-rr-reg pmg-a-rr-mit pmg-a-rr-leg'); rrRows(a, true); rrTint(a, true); rrResp(a, true);
        rrState(a, 0); a.later(500, function () { rrState(a, 1); a.flash('pmg-a-rr-s0'); });
      }, wait: 3800 },
      { line: rrAt('# Respond to opportunities', '- Exploit'), say: 'Uncertainty can help too. An <b>opportunity</b>: reuse the sister clinic’s widget. Exploit it — check in week 1.', run: function (a) {
        paint(a, RR_ALL, 'pmg-a-rr-reg pmg-a-rr-opp pmg-a-rr-leg'); rrRows(a, true); rrTint(a, true); rrResp(a, true); rrState(a, 1);
      }, wait: 3600 },
      { line: rrAt('# Reserve', '- Expected value'), say: 'For risks you keep, budget a <b>reserve</b>: probability × cost. Three risks add up to <b>' + money(EV_T) + '</b>.', run: function (a) {
        paint(a, RR_ALL, 'pmg-a-rr-reg pmg-a-rr-ev pmg-a-rr-leg'); rrRows(a, true); rrTint(a, true); rrResp(a, true); rrState(a, 1);
      }, wait: 3800 },
      { line: rrAt('# The risk register', '- ID, risk', '- Review it'), say: 'The <b>register</b> is a living list: one owner and a trigger per risk, reviewed every week.', run: function (a) {
        paint(a, RR_ALL, 'pmg-a-rr-reg pmg-a-rr-rev pmg-a-rr-leg'); rrRows(a, true); rrTint(a, true); rrResp(a, true); rrState(a, 1);
        a.later(800, function () { a.show('pmg-a-rr-moral'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 6. Stakeholders & communication ======================= */
  var shCode = [
    '# Stakeholders & communication',
    '- Anyone affected by the project, or',
    '  able to affect it',
    '',
    '# 1. Identify them all, early',
    '- Who pays, uses, approves, can stop it?',
    '# 2. Analyse: power × interest',
    '- High power, high interest: manage closely',
    '- High power, low interest: keep satisfied',
    '- Low power, high interest: keep informed',
    '- Low power, low interest: monitor',
    '# 3. Engagement: now vs needed',
    '- Unaware · resistant · neutral ·',
    '  supportive · leading',
    '- Close the gap: ask what they fear',
    '# 4. Communication plan',
    '- Who, what, how, how often, owner',
    '- Interactive: meetings, workshops',
    '- Push: email, reports',
    '- Pull: wiki, dashboard',
    '# Revisit the map every month',
    '- (RACI roles: Managing Teams track)'
  ];
  var shAt = finder(shCode, 'stakeholder-plan');
  /* quadrants: tl = high power / low interest, tr = high / high, bl = low / low, br = low power / high interest */
  var SH = [
    { n: 'Dr Okafor', r: 'sponsor', t: 'purple', q: 'tr', x: 300 },
    { n: 'Lin', r: 'finance', t: 'blue', q: 'tl', x: 70 },
    { n: 'Ruiz', r: 'privacy', t: 'amber', q: 'tl', x: 160 },
    { n: 'Front desk', r: '4 staff', t: 'green', q: 'br', x: 260 },
    { n: 'Patients', r: 'users', t: 'blue', q: 'br', x: 350 },
    { n: 'Hosting co.', r: 'vendor', t: 'gray', q: 'bl', x: 110 }
  ];
  var QY = { tl: 92, tr: 92, bl: 240, br: 240 };
  var QCOUNT = { tl: 0, tr: 0, bl: 0, br: 0 };
  SH.forEach(function (s) { QCOUNT[s.q]++; });
  check(QCOUNT.tr === 1 && QCOUNT.tl === 2 && QCOUNT.br === 2 && QCOUNT.bl === 1, 'stakeholder-plan quadrants');
  var RUIZ = 2, FD = 3, RUIZ_X2 = 370;
  var startX = function (k) { return 70 + (k % 3) * 120; }, startY = function (k) { return k < 3 ? 100 : 230; };
  var shPlace = function (a, mode) {
    /* mode 0: in a row (not analysed) · 1: on the grid · 2: on the grid, Ruiz moved up to manage closely */
    SH.forEach(function (s, k) {
      if (mode === 0) a.move('pmg-a-sh-f' + k, startX(k), startY(k));
      else if (mode === 2 && k === RUIZ) a.move('pmg-a-sh-f' + k, RUIZ_X2, QY.tr);
      else a.move('pmg-a-sh-f' + k, s.x, QY[s.q]);
    });
  };
  var LEVELS = ['Unaware', 'Resistant', 'Neutral', 'Supportive', 'Leading'];
  /* engagement: [stakeholder index, current level, desired level] */
  var ENG = [[0, 3, 4], [1, 2, 3], [3, 1, 3], [2, 0, 2]];
  var ENG_GAP = ENG.map(function (e) { return e[2] - e[1]; });
  check(ENG_GAP.join(',') === '1,1,2,2' && ENG.filter(function (e) { return e[1] !== e[2]; }).length === 4, 'stakeholder-plan engagement');
  var HOW = [['purple', 'meet'], ['blue', 'push'], ['green', 'pull']];
  /* plan rows: [stakeholder index, what, how key, when] */
  var PLAN = [[0, 'Steering update', 0, 'every 2 weeks'], [1, 'Budget one-pager', 1, 'monthly'], [2, 'Privacy review', 0, 'design + launch'],
    [3, 'Demo + Q&amp;A', 0, 'each sprint'], [4, '“Book online” notice', 1, '2 weeks before'], [5, 'Status dashboard', 2, 'any time']];
  check(PLAN.length === SH.length, 'stakeholder-plan plan rows');
  var HOW_N = [0, 1, 2].map(function (h) { return PLAN.filter(function (p) { return p[2] === h; }).length; });
  check(HOW_N.join(',') === '3,2,1', 'stakeholder-plan channels');
  var SH_FIGS = SH.map(function (_, k) { return 'pmg-a-sh-f' + k; });
  var SH_GRID = ['pmg-a-sh-q-tl', 'pmg-a-sh-q-tr', 'pmg-a-sh-q-bl', 'pmg-a-sh-q-br', 'pmg-a-sh-ax', 'pmg-a-sh-ay'];
  var SH_ALL = SH_GRID.concat(['pmg-a-sh-def', 'pmg-a-sh-who', 'pmg-a-sh-grid', 'pmg-a-sh-eng', 'pmg-a-sh-fd', 'pmg-a-sh-plan', 'pmg-a-sh-rev',
    'pmg-a-sh-bub', 'pmg-a-sh-bub2', 'pmg-a-sh-moral']);
  var shStrat = function (a, on) { var q = ['tl', 'tr', 'bl', 'br'].map(function (x) { return 'pmg-a-sh-st-' + x; }); if (on) a.show(q); else a.hide(q); };
  var shHow = function (a, on) { var h = PLAN.map(function (_, k) { return 'pmg-a-sh-h' + k; }).concat(['pmg-a-sh-hh', 'pmg-a-sh-hl']); if (on) a.show(h); else a.hide(h); };
  var shRoles = function (a, on) { if (on) a.add(SH_FIGS, 'pmg-a-roles'); else a.rm(SH_FIGS, 'pmg-a-roles'); };
  var quad = function (q, x, y, lab, st) {
    return I('pmg-a-sh-q-' + q, x, y, '<span class="region-l">' + lab + '</span><span class="pmg-a-st hidden" id="pmg-a-sh-st-' + q + '">' + st + '</span>', { w: 196, h: 146, cls: 'region pmg-a-quad pmg-a-q' + q + ' hidden' });
  };

  S.push({
    level: 'mid', id: 'stakeholder-plan', title: 'Stakeholders & Communication', pillar: 'Stakeholders', file: 'stakeholders.md',
    tag: 'Map stakeholders by <b>power and interest</b>, close the engagement gaps, and plan who hears what, how and when.',
    code: shCode.join('\n'),
    html: svg('') +
      quad('tl', 40, 48, 'High power · low interest', 'Keep satisfied') +
      quad('tr', 240, 48, 'High power · high interest', 'Manage closely') +
      quad('bl', 40, 198, 'Low power · low interest', 'Monitor') +
      quad('br', 240, 198, 'Low power · high interest', 'Keep informed') +
      I('pmg-a-sh-ax', 40, 352, 'Interest →', { cls: 'label hidden' }) +
      I('pmg-a-sh-ay', 6, 30, 'Power ↑', { cls: 'label hidden' }) +
      SH.map(function (s, k) { return fig('pmg-a-sh-f' + k, startX(k), startY(k), s.n, s.r, s.t); }).join('') +
      I('pmg-a-sh-bub', 252, 160, 'Will this mean <b>more calls</b> for us?', { w: 190, cls: 'pmg-a-bub green hidden' }) +
      I('pmg-a-sh-bub2', 252, 160, 'We test it first — <b>good</b>.', { w: 190, cls: 'pmg-a-bub green hidden' }) +
      I('pmg-a-sh-def', 460, 48, '<div class="hd">Who is a stakeholder?</div>' +
        '<div class="pmg-a-sub">Anyone the booking website affects — or who can affect it.</div>' +
        '<div class="pmg-a-note">Missing one early is cheap to fix. Meeting them for the first time at launch is not.</div>', { w: 320, cls: 'card blue hidden' }) +
      I('pmg-a-sh-who', 460, 48, '<div class="hd">Four questions</div>' +
        [['Who pays?', 'Dr Okafor, Lin'], ['Who uses it?', 'patients, front desk'], ['Who approves?', 'Ruiz (privacy)'], ['Who can stop it?', 'all of the above']].map(function (q) {
          return '<div class="pmg-a-kv"><i>' + q[0] + '</i><b>' + q[1] + '</b></div>';
        }).join('') + '<div class="pmg-a-note">Plus suppliers: the hosting company.</div>', { w: 320, cls: 'card blue hidden' }) +
      I('pmg-a-sh-grid', 460, 48, '<div class="hd">Power × interest</div>' +
        '<div class="pmg-a-kv purple"><i>manage closely</i><b>' + QCOUNT.tr + '</b></div>' +
        '<div class="pmg-a-kv blue"><i>keep satisfied</i><b>' + QCOUNT.tl + '</b></div>' +
        '<div class="pmg-a-kv green"><i>keep informed</i><b>' + QCOUNT.br + '</b></div>' +
        '<div class="pmg-a-kv"><i>monitor</i><b>' + QCOUNT.bl + '</b></div>' +
        '<div class="pmg-a-note">Lin and Ruiz rarely ask about the project — but either can stop it. Keep them satisfied, with little effort from them.</div>', { w: 320, cls: 'card purple hidden' }) +
      I('pmg-a-sh-eng', 460, 48, '<div class="hd">Engagement: now ● vs needed ○</div>' +
        '<table class="pmg-a-eng"><tr><th></th>' + LEVELS.map(function (l, j) { return '<th>' + l + '</th>'; }).join('') + '</tr>' +
        ENG.map(function (e, k) {
          return '<tr id="pmg-a-sh-er' + k + '"><td>' + SH[e[0]].n + '</td>' + LEVELS.map(function (_, j) {
            return '<td>' + (j === e[1] ? '<i class="pmg-a-now">●</i>' : '') + (j === e[2] ? '<i class="pmg-a-need">○</i>' : '') + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</table>' +
        '<div class="pmg-a-note">Biggest gaps: the front desk (resistant) and Ruiz (unaware). Not everyone needs to lead.</div>', { w: 320, cls: 'card amber hidden' }) +
      I('pmg-a-sh-fd', 460, 48, '<div class="hd">Close the gap: front desk</div>' +
        '<div class="pmg-a-kv red"><i>fear</i><b>double work during the switch</b></div>' +
        '<div class="pmg-a-step"><i>1</i><span>Two staff join user testing</span></div>' +
        '<div class="pmg-a-step"><i>2</i><span>A one-page guide, written with them</span></div>' +
        '<div class="pmg-a-step"><i>3</i><span>Extra help in launch week</span></div>' +
        '<div class="pmg-a-kv green"><i>target</i><b>' + LEVELS[ENG[2][1]] + ' → ' + LEVELS[ENG[2][2]] + '</b></div>', { w: 320, cls: 'card green hidden' }) +
      I('pmg-a-sh-plan', 460, 48, '<div class="hd">Communication plan</div><table class="pmg-a-tbl pmg-a-ptbl"><tr><th>Who</th><th>What</th>' +
        '<th><span class="hidden" id="pmg-a-sh-hh">How</span></th><th>When</th></tr>' +
        PLAN.map(function (p, k) {
          return '<tr><td>' + SH[p[0]].n + '</td><td>' + p[1] + '</td><td><span class="pmg-a-how ' + HOW[p[2]][0] + ' hidden" id="pmg-a-sh-h' + k + '">' + HOW[p[2]][1] + '</span></td><td>' + p[3] + '</td></tr>';
        }).join('') + '</table>' +
        '<div class="pmg-a-note hidden" id="pmg-a-sh-hl">' + HOW_N[0] + ' meet (two-way) · ' + HOW_N[1] + ' push (we send) · ' + HOW_N[2] + ' pull (they look). Owner of every row: Asha.</div>', { w: 320, cls: 'card blue hidden' }) +
      I('pmg-a-sh-rev', 460, 48, '<div class="hd">Revisit the map</div>' +
        '<div class="pmg-a-sub">Month 3: a patient asks how their data is stored. Ruiz’s interest jumps.</div>' +
        '<div class="pmg-a-kv amber"><i>Ruiz</i><b>keep satisfied → manage closely</b></div>' +
        '<div class="pmg-a-kv"><i>plan change</i><b>weekly 15-min privacy check-in</b></div>' +
        '<div class="pmg-a-note">People move on the map. Review it monthly, and update the plan when they do.</div>', { w: 320, cls: 'card amber hidden' }) +
      moral('pmg-a-sh-moral', 'Right people · right message · right channel · right time'),
    steps: [
      { line: shAt('# Stakeholders', '- Anyone affected', '  able to affect'), say: 'A <b>stakeholder</b> is anyone the project affects — or who can affect it. Tidewell has six groups.', run: function (a) {
        paint(a, SH_ALL, 'pmg-a-sh-def'); a.show(SH_FIGS); shPlace(a, 0); shRoles(a, false); shStrat(a, false); shHow(a, false); mood(a, SH_FIGS, '');
      }, wait: 3200 },
      { line: shAt('# 1. Identify', '- Who pays'), say: 'Find them early with four questions: who <b>pays</b>, who <b>uses</b> it, who <b>approves</b>, who can <b>stop</b> it?', run: function (a) {
        paint(a, SH_ALL, 'pmg-a-sh-who'); a.show(SH_FIGS); shPlace(a, 0); shRoles(a, true); shStrat(a, false); shHow(a, false); mood(a, SH_FIGS, '');
      }, wait: 3400 },
      { line: shAt('# 2. Analyse'), say: 'Place each one on a <b>power × interest</b> grid. Dr Okafor, the sponsor, has both.', run: function (a) {
        paint(a, SH_ALL, SH_GRID.join(' ') + ' pmg-a-sh-grid'); a.show(SH_FIGS); shRoles(a, true); shStrat(a, false); shHow(a, false); mood(a, SH_FIGS, '');
        shPlace(a, 0); a.later(300, function () { shPlace(a, 1); });
      }, wait: 3600 },
      { line: shAt('- High power, high', '- High power, low', '- Low power, high', '- Low power, low'), say: 'Each corner gets a strategy: <b>manage closely</b>, keep satisfied, keep informed, or just monitor.', run: function (a) {
        paint(a, SH_ALL, SH_GRID.join(' ') + ' pmg-a-sh-grid'); a.show(SH_FIGS); shPlace(a, 1); shRoles(a, true); shHow(a, false); mood(a, SH_FIGS, '');
        shStrat(a, false); ['tr', 'tl', 'br', 'bl'].forEach(function (q, j) { a.later(j * 300, function () { a.show('pmg-a-sh-st-' + q); }); });
      }, wait: 3600 },
      { line: shAt('# 3. Engagement', '- Unaware', '  supportive'), say: 'Compare how engaged each one is <b>now</b> with what the project <b>needs</b>. The front desk is resistant.', run: function (a) {
        paint(a, SH_ALL, SH_GRID.join(' ') + ' pmg-a-sh-eng'); a.show(SH_FIGS); shPlace(a, 1); shRoles(a, true); shStrat(a, true); shHow(a, false);
        mood(a, SH_FIGS, ''); mood(a, 'pmg-a-sh-f' + FD, 'sad');
      }, wait: 3600 },
      { line: shAt('- Close the gap'), say: 'Ask what they fear: <b>double work</b>. So two of them join testing, help write the guide, and get extra help at launch.', run: function (a) {
        paint(a, SH_ALL, SH_GRID.join(' ') + ' pmg-a-sh-fd pmg-a-sh-bub'); a.show(SH_FIGS); shPlace(a, 1); shRoles(a, true); shStrat(a, true); shHow(a, false);
        mood(a, SH_FIGS, ''); mood(a, 'pmg-a-sh-f' + FD, 'sad');
        a.later(1600, function () { a.hide('pmg-a-sh-bub'); a.show('pmg-a-sh-bub2'); mood(a, 'pmg-a-sh-f' + FD, 'hap'); });
      }, wait: 4200 },
      { line: shAt('# 4. Communication plan', '- Who, what'), say: 'The <b>communication plan</b>: for each stakeholder, what they get, how, how often — and who sends it.', run: function (a) {
        paint(a, SH_ALL, SH_GRID.join(' ') + ' pmg-a-sh-plan'); a.show(SH_FIGS); shPlace(a, 1); shRoles(a, true); shStrat(a, true); shHow(a, false);
        mood(a, SH_FIGS, ''); mood(a, 'pmg-a-sh-f' + FD, 'hap');
      }, wait: 3600 },
      { line: shAt('- Interactive', '- Push', '- Pull'), say: 'Pick the channel: <b>meet</b> for two-way talk, <b>push</b> to send, <b>pull</b> for those who look when they need to.', run: function (a) {
        paint(a, SH_ALL, SH_GRID.join(' ') + ' pmg-a-sh-plan'); a.show(SH_FIGS); shPlace(a, 1); shRoles(a, true); shStrat(a, true);
        mood(a, SH_FIGS, ''); mood(a, 'pmg-a-sh-f' + FD, 'hap');
        shHow(a, false); PLAN.forEach(function (_, k) { a.later(k * 200, function () { a.show('pmg-a-sh-h' + k); }); });
        a.later(PLAN.length * 200, function () { a.show('pmg-a-sh-hh pmg-a-sh-hl'); });
      }, wait: 3800 },
      { line: shAt('# Revisit', '- (RACI'), say: 'People move. When privacy becomes a hot topic, Ruiz moves to <b>manage closely</b> — and the plan changes with them.', run: function (a) {
        paint(a, SH_ALL, SH_GRID.join(' ') + ' pmg-a-sh-rev'); a.show(SH_FIGS); shRoles(a, true); shStrat(a, true); shHow(a, false);
        mood(a, SH_FIGS, ''); mood(a, 'pmg-a-sh-f' + FD, 'hap');
        shPlace(a, 1); a.later(400, function () { shPlace(a, 2); });
        a.later(1400, function () { a.show('pmg-a-sh-moral'); });
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'critical-path': {
      facts: [
        ['Critical path method (CPM)', 'a forward and a backward pass through the activity network give earliest and latest dates'],
        ['Float (total float)', 'LS − ES: how long a task can slip without moving the end date'],
        ['Critical path', 'the chain of zero-float tasks; the longest path through the network'],
        ['Crashing', 'adding resources to critical tasks to shorten them — costs more'],
        ['Fast-tracking', 'doing tasks in parallel that were planned in sequence — adds risk and rework']
      ],
      pitfalls: [
        'Crashing a task that is not on the critical path: money spent, no days saved.',
        'Forgetting that shortening one path can make another one critical.',
        'Treating float as free time and spending it early.',
        'Missing dependencies (people, approvals, suppliers), so the network is too optimistic.',
        'Building the schedule once and never updating it with actual dates.'
      ],
      uses: [
        'Finding which tasks decide the end date.',
        'Deciding where extra people or overtime actually help.',
        'Explaining to a sponsor why a small delay in one task moves the launch.'
      ],
      interview: [
        { q: 'A task with 10 days of float slips 4 days. What happens to the project?', a: 'Nothing to the end date: it uses 4 of its 10 days of float. But the path now has only <b>6 days</b> left, so watch it — it is closer to becoming critical.' },
        { q: 'How would you bring a project end date forward?', a: 'Work on the <b>critical path</b> only: crash critical tasks (more people, overtime) or fast-track them (overlap). After each change, recompute — a near-critical path may become critical and limit the gain.' }
      ]
    },
    'risk-register': {
      facts: [
        ['Risk', 'an uncertain event or condition that, if it happens, affects at least one project goal (it can be a threat or an opportunity)'],
        ['Probability × impact', 'a simple score to rank risks; scales of 1–5 are common'],
        ['Threat responses', 'avoid, transfer, mitigate, accept (escalate if it is outside the project’s control)'],
        ['Opportunity responses', 'exploit, share, enhance, accept'],
        ['Contingency reserve', 'money or time set aside for accepted risks, often sized from expected value']
      ],
      pitfalls: [
        'A register written at kickoff and never opened again.',
        'Risks without an owner, or owned by “the team”.',
        'Vague risks (“the schedule may slip”) with no cause or effect.',
        'Mixing issues (already happened) with risks (may happen).',
        'Only listing threats and missing opportunities.'
      ],
      uses: [
        'A weekly 15-minute risk review in the project meeting.',
        'Sizing contingency in a budget or quote.',
        'Explaining to a sponsor where the project is exposed and what is being done.'
      ],
      interview: [
        { q: 'What is the difference between mitigating and transferring a risk?', a: '<b>Mitigate</b>: act to lower the probability or impact (for example, pair programming to reduce key-person risk). <b>Transfer</b>: move the financial impact to someone else (a contract, a warranty, an SLA or insurance); the risk can still happen.' },
        { q: 'How do you decide how big the contingency reserve should be?', a: 'For the risks you accept or that remain after mitigation, multiply probability by cost (expected value) and add them up. Review it as risks close or new ones appear.' }
      ]
    },
    'stakeholder-plan': {
      facts: [
        ['Stakeholder', 'a person or group that can affect, be affected by, or think they are affected by the project'],
        ['Power/interest grid', 'manage closely, keep satisfied, keep informed, monitor (often credited to Mendelow)'],
        ['Engagement levels', 'unaware, resistant, neutral, supportive, leading — current vs desired'],
        ['Communication methods', 'interactive (meetings), push (send), pull (people look it up)'],
        ['Communication plan', 'who, what, how, how often, and who owns each message']
      ],
      pitfalls: [
        'Finding an important stakeholder late (privacy, legal, the people who will use it).',
        'Sending the same long report to everyone.',
        'Treating resistance as a problem person instead of a concern to understand.',
        'Assuming “high power, low interest” people want detail — they want short, clear updates.',
        'Making the map once and never updating it.'
      ],
      uses: [
        'Planning a kickoff and the first month of communication.',
        'Deciding who goes to the steering meeting and who gets a written update.',
        'Preparing for change: who will resist, and why.'
      ],
      interview: [
        { q: 'A powerful stakeholder shows little interest in your project. What do you do?', a: 'Keep them <b>satisfied</b>: short, regular updates focused on what matters to them (cost, risk, their area), and involve them early on decisions that need them. Watch for changes in their interest.' },
        { q: 'The future users of a system are resisting it. How do you handle that?', a: 'Find out why — often fear of extra work or losing skills. <b>Involve them</b>: in testing, in writing guides, in choosing the launch date. Give extra support at launch and show early wins.' }
      ]
    }
  });
})();
