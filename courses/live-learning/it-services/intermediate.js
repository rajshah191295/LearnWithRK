/* IT Services & System Integration track: Intermediate lessons (level 'mid'):
 * waterfall phases and documents, estimating, delivery KPIs, and the systems that run an SI firm.
 * Uses the window.ITSV toolkit from core.js (notes by key, paint/wires/stepper, fixed data + checks).
 * Every step paints its full end state. People, companies and figures are fictional examples.
 * CSS: intermediate.css (every class and id starts with itsv-). */
(function () {
  'use strict';
  var K = window.ITSV;
  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, yen = K.yen, hd = K.hd, li = K.li, jp = K.jp;
  var S = [];

  /* ======================= 1. Waterfall phases and documents ======================= */
  var N1 = K.notes('its-waterfall-docs', [
    ['h', '# Waterfall in a Japanese SI project'],
    ['v', 'Design goes down the V; testing comes back up'],
    ['', ''],
    ['h2', '# Phases and their documents'],
    ['p1', '要件定義 · requirements → 要件定義書'],
    ['p2', '基本設計 · basic (external) design → 基本設計書'],
    ['p3', '詳細設計 · detailed (internal) design → 詳細設計書'],
    ['p4', '製造 · build → source code'],
    ['p5', '単体テスト · unit test'],
    ['p6', '結合テスト · integration test'],
    ['p7', '総合テスト · system test'],
    ['p8', '受入テスト · acceptance test by the client'],
    ['', ''],
    ['h3', '# Each test level checks one design level'],
    ['m1', 'Unit ↔ build · integration ↔ detailed design'],
    ['m2', 'System ↔ basic design · acceptance ↔ requirements'],
    ['', ''],
    ['h4', '# Upstream and downstream'],
    ['u1', '上流工程 jouryuu: requirements, basic design'],
    ['u2', '下流工程 karyuu: detailed design, build, unit test'],
    ['', ''],
    ['h5', '# Gates'],
    ['g1', 'Each document is reviewed and approved (承認)'],
    ['g2', 'before the next phase starts']
  ]);
  /* [name, Japanese, document, effort %, tone] — Sakura Systems, a 30 person-month project */
  var W1 = [
    ['Requirements', '要件定義', '要件定義書', 8, 'purple'],
    ['Basic design', '基本設計', '基本設計書', 15, 'blue'],
    ['Detailed design', '詳細設計', '詳細設計書', 15, 'blue'],
    ['Build', '製造', 'Source code', 22, 'green'],
    ['Unit test', '単体テスト', 'Unit test results', 12, 'amber'],
    ['Integration test', '結合テスト', 'Integration test report', 12, 'amber'],
    ['System test', '総合テスト', 'System test report', 10, 'amber'],
    ['Acceptance test', '受入テスト', 'Acceptance record (検収書)', 6, 'red']
  ];
  var W1_PM = 30;
  var W1_UP = W1[0][3] + W1[1][3], W1_TEST = W1[4][3] + W1[5][3] + W1[6][3] + W1[7][3];
  K.check(K.sum(W1.map(function (r) { return r[3]; })) === 100 && W1_UP === 23 && W1_TEST === 40 && W1.length === 8, 'its-waterfall-docs');
  /* V layout: 0–3 down the left, 4–7 up the right */
  var W1_POS = [[16, 24], [66, 104], [116, 184], [166, 264], [484, 264], [534, 184], [584, 104], [634, 24]];
  var W1_NW = 150, W1_NH = 56;
  var W1_N = K.ids('itsv-m1-n', 8);
  var W1_FLOW = K.ids('itsv-m1-f', 7), W1_PAIR = K.ids('itsv-m1-p', 4);
  var W1_ALL = W1_N.concat(['itsv-m1-doc', 'itsv-m1-up', 'itsv-m1-dn', 'itsv-m1-g0', 'itsv-m1-g1', 'itsv-m1-g2', 'itsv-m1-moral']);
  var w1Mid = function (k) { var p = W1_POS[k]; return { x: p[0] + W1_NW / 2, y: p[1] + W1_NH / 2 }; };
  var w1Flow = K.range(7).map(function (k) {
    var p = W1_POS[k], q = W1_POS[k + 1];
    if (k < 3) return 'M ' + (p[0] + 40) + ' ' + (p[1] + W1_NH) + ' L ' + (q[0] + 40) + ' ' + (q[1] - 2);
    if (k === 3) return 'M ' + (p[0] + W1_NW) + ' ' + (p[1] + 28) + ' L ' + (q[0] - 2) + ' ' + (q[1] + 28);
    return 'M ' + (p[0] + W1_NW - 40) + ' ' + p[1] + ' L ' + (q[0] + W1_NW - 40) + ' ' + (q[1] + W1_NH + 2);
  });
  /* pair: design node d (0–3) ↔ test node 7 − d */
  var w1Pair = K.range(4).map(function (d) {
    var p = W1_POS[d], q = W1_POS[7 - d];
    return 'M ' + (p[0] + W1_NW + 4) + ' ' + (p[1] + 28) + ' L ' + (q[0] - 4) + ' ' + (q[1] + 28);
  });
  var w1Nodes = function (a, mode, hot) {
    W1.forEach(function (r, k) {
      a.text('itsv-m1-n' + k, '<b>' + r[0] + '</b><small>' + (mode === 'pct' ? fm('{0}% · {1} person-months', r[3], Math.round(W1_PM * r[3]) / 100) : r[1]) + '</small>');
    });
    K.mark(a, W1_N, hot.map(function (k) { return 'itsv-m1-n' + k; }), 'itsv-on');
  };
  var w1Doc = function (a, k, who, what) {
    a.text('itsv-m1-doc', '<b>' + W1[k][2] + '</b> · ' + who + '<small>' + what + '</small>');
    K.tone(a, 'itsv-m1-doc', W1[k][4]);
  };
  var st1 = K.stepper({ all: W1_ALL, wires: W1_FLOW.concat(W1_PAIR) });
  var W1_V = W1_N.join(' ');
  S.push({
    level: 'mid', id: 'its-waterfall-docs', title: 'Waterfall Phases and Their Documents', pillar: 'Delivery process', file: 'waterfall.md',
    tag: 'A Japanese SI project moves down a <b>V</b> of design documents and back up through four test levels, each checking one design level.',
    code: N1.code,
    html: svg(w1Flow.map(function (d, k) { return wire('itsv-m1-f' + k, d, {}); }).join('') +
        w1Pair.map(function (d, k) { return wire('itsv-m1-p' + k, d, { cls: 'dashed itsv-wa', marker: 'none' }); }).join('')) +
      W1.map(function (r, k) { return I('itsv-m1-n' + k, W1_POS[k][0], W1_POS[k][1], '', { w: W1_NW, h: W1_NH, cls: 'itsv-node ' + r[4] + ' hidden' }); }).join('') +
      I('itsv-m1-doc', 170, 342, '', { w: 460, cls: 'itsv-m1-doc card gray hidden' }) +
      I('itsv-m1-up', 226, 22, '<b>上流工程</b> · Upstream: decide what to build', { w: 350, cls: 'itsv-tag purple hidden' }) +
      I('itsv-m1-dn', 226, 62, '<b>下流工程</b> · Downstream: build and prove it', { w: 350, cls: 'itsv-tag green hidden' }) +
      K.range(3).map(function (k) { return I('itsv-m1-g' + k, W1_POS[k][0] + W1_NW - 10, W1_POS[k][1] + W1_NH + 2, '◆', { w: 20, cls: 'itsv-m1-gate hidden' }); }).join('') +
      K.moral('itsv-m1-moral', 0, 404, 800, 'Every document going down is a test coming up'),
    steps: [
      st1({ line: N1.at('h', 'v'), say: 'A waterfall SI project runs <b>down a V</b>: design gets more detailed, then build, then four test levels climb back up.',
        on: W1_V, w: W1_FLOW, run: function (a) { w1Nodes(a, 'jp', []); } }),
      st1({ line: N1.at('h2', 'p1'), say: '<b>要件定義</b> (requirements definition) fixes what the system must do; the client owns the decisions and the vendor helps write them down.',
        on: W1_V + ' itsv-m1-doc', w: W1_FLOW, run: function (a) { w1Nodes(a, 'jp', [0]); w1Doc(a, 0, 'Client decides, vendor supports', 'Business flows, functions, data, non-functional needs (speed, security, uptime)'); } }),
      st1({ line: N1.at('p2'), say: '<b>基本設計</b> (basic or external design) describes what users will see: screens, reports, interfaces. The client reviews and approves it.',
        on: W1_V + ' itsv-m1-doc', w: W1_FLOW, run: function (a) { w1Nodes(a, 'jp', [1]); w1Doc(a, 1, 'Vendor writes, client approves', 'Screen layouts, report formats, interfaces to other systems, data items'); } }),
      st1({ line: N1.at('p3', 'p4'), say: '<b>詳細設計</b> (detailed or internal design) explains how each program works; then <b>製造</b> turns it into code.',
        on: W1_V + ' itsv-m1-doc', w: W1_FLOW, run: function (a) { w1Nodes(a, 'jp', [2, 3]); w1Doc(a, 2, 'Vendor internal', 'Program structure, logic, tables; often handed to subcontractors or offshore teams'); } }),
      st1({ line: N1.at('p5', 'p6', 'p7', 'p8'), say: 'Then testing climbs up: <b>unit</b>, <b>integration</b>, <b>system</b>, and finally the client’s <b>acceptance test</b>, which leads to 検収.',
        on: W1_V + ' itsv-m1-doc', w: W1_FLOW, run: function (a) { w1Nodes(a, 'jp', [4, 5, 6, 7]); w1Doc(a, 7, 'Client tests and signs', 'Proof the system meets the requirements; the basis for the invoice'); } }),
      st1({ line: N1.at('h3', 'm1', 'm2'), say: 'Each test level checks <b>one design level</b>: system test proves the basic design, acceptance proves the requirements.',
        on: W1_V, w: W1_FLOW.concat(W1_PAIR), run: function (a) { w1Nodes(a, 'jp', []); } }),
      st1({ line: N1.at('h4', 'u1', 'u2'), say: fm('<b>Upstream</b> work (上流工程) decides what to build: only {0}% of the effort here, but it steers everything after it.', W1_UP),
        on: W1_V + ' itsv-m1-up itsv-m1-dn', w: W1_FLOW, run: function (a) { w1Nodes(a, 'pct', [0, 1]); } }),
      st1({ line: N1.at('p5', 'p8'), say: fm('Testing takes <b>{0}%</b> of this {1} person-month project, more than the build itself.', W1_TEST, W1_PM),
        on: W1_V, w: W1_FLOW, run: function (a) { w1Nodes(a, 'pct', [4, 5, 6, 7]); } }),
      st1({ line: N1.at('h5', 'g1', 'g2'), say: 'Between phases sit <b>review gates</b>: each document is reviewed and approved before the next phase starts. Changes after that go through change control.',
        on: W1_V + ' itsv-m1-g0 itsv-m1-g1 itsv-m1-g2 itsv-m1-moral', w: W1_FLOW.concat(W1_PAIR), run: function (a) { w1Nodes(a, 'jp', [0, 1, 2]); } })
    ]
  });

  /* ======================= 2. Estimating ======================= */
  var N2 = K.notes('its-estimating', [
    ['h', '# Effort × rate = price'],
    ['pm', '人月 ningetsu · person-month: one engineer, one month'],
    ['', ''],
    ['h2', '# Bottom-up (WBS)'],
    ['b1', 'Count the work items: screens, batches, interfaces, reports'],
    ['b2', 'Effort per item from past projects'],
    ['', ''],
    ['h3', '# Add what is not in the items'],
    ['o1', '+ project management and quality (here 20%)'],
    ['o2', '+ contingency for risk (here 10%)'],
    ['', ''],
    ['h4', '# Cross-check'],
    ['x1', 'Analogy: a similar past project'],
    ['x2', 'Function points: size from functions, not code'],
    ['', ''],
    ['h5', '# The cone of uncertainty'],
    ['c1', 'Early estimates are ranges, not numbers'],
    ['c2', 'Re-estimate after requirements and after design']
  ]);
  /* Midori Logistics delivery app: [item, count, person-months each, tone] */
  var E2 = [['Screens', 20, 0.5, 'blue'], ['Batch jobs', 8, 0.5, 'purple'], ['Interfaces', 6, 1, 'amber'], ['Reports', 10, 0.5, 'green']];
  var E2_ITEM = E2.map(function (r) { return r[1] * r[2]; });
  var E2_BASE = K.sum(E2_ITEM), E2_PMQ = E2_BASE * 20 / 100, E2_SUB = E2_BASE + E2_PMQ;
  var E2_CONT = Math.round(E2_SUB * 10) / 100, E2_TOTAL = E2_SUB + E2_CONT, E2_RATE = 1000000;
  /* cone multipliers (low, high) after each milestone */
  var E2_CONE = [['At the RFP', 0.5, 2], ['After requirements', 0.67, 1.5], ['After basic design', 0.8, 1.25]];
  var E2_PAST = { name: 'Sakura’s 2023 warehouse app', screens: 22, pm: 35 };
  var E2_PASTX = Math.round(10 * E2_PAST.pm * 20 / E2_PAST.screens) / 10;
  K.check(E2_BASE === 25 && E2_PMQ === 5 && E2_CONT === 3 && E2_TOTAL === 33 && E2_PASTX === 31.8, 'its-estimating');
  var E2_PX = 12;                                  /* px per person-month */
  var E2_R = K.ids('itsv-m2-r', 4), E2_SEG = ['itsv-m2-s0', 'itsv-m2-s1', 'itsv-m2-s2'];
  var E2_CN = K.ids('itsv-m2-cl', 3), E2_CB = K.ids('itsv-m2-cb', 3);
  var E2_ALL = E2_R.concat(E2_SEG, E2_CN, E2_CB, ['itsv-m2-cap', 'itsv-m2-tot', 'itsv-m2-past', 'itsv-m2-pt', 'itsv-m2-side', 'itsv-m2-moral']);
  var E2_STACK = function (n) {
    var vals = [E2_BASE, E2_PMQ, E2_CONT], x = 20;
    return function (a) {
      vals.forEach(function (v, k) {
        a.css('itsv-m2-s' + k, 'left', x + 'px'); x += v * E2_PX;
        K.width(a, 'itsv-m2-s' + k, v * E2_PX);
      });
      x = 20;
      var tot = K.sum(vals.slice(0, n));
      a.text('itsv-m2-tot', fm('Total <b>{0} person-months</b> × {1} = <b>{2}</b>', tot, yen(E2_RATE), yen(tot * E2_RATE)));
      return E2_SEG.slice(0, n);
    };
  };
  var e2Rows = function (a, n) {
    E2.forEach(function (r, k) {
      a.text('itsv-m2-r' + k, '<span>' + r[0] + '</span><i>' + fm('{0} × {1} person-months', r[1], r[2]) + '</i><b>' + E2_ITEM[k] + '</b>');
    });
    return E2_R.slice(0, n);
  };
  var E2_CX = 180, E2_CPX = 3.6;
  var e2Cone = function (a) {
    E2_CONE.forEach(function (c, k) {
      var lo = Math.round(E2_TOTAL * c[1] * 10) / 10, hi = Math.round(E2_TOTAL * c[2] * 10) / 10;
      a.css('itsv-m2-cb' + k, 'left', (E2_CX + lo * E2_CPX) + 'px');
      K.width(a, 'itsv-m2-cb' + k, (hi - lo) * E2_CPX);
      a.text('itsv-m2-cb' + k, '<span>' + fm('{0}–{1}', lo, hi) + '</span>');
    });
  };
  var st2 = K.stepper({ all: E2_ALL, side: 'itsv-m2-side' });
  S.push({
    level: 'mid', id: 'its-estimating', title: 'Estimating an SI Project', pillar: 'Estimation', file: 'estimate.md',
    tag: 'An estimate counts the work, adds management and risk, turns <b>person-months into a price</b>, and stays a range until the scope is clear.',
    code: N2.code,
    html:
      I('itsv-m2-cap', 20, 40, 'Midori Logistics delivery app · bottom-up estimate', { w: 450, cls: 'itsv-cap hidden' }) +
      E2.map(function (r, k) { return I('itsv-m2-r' + k, 20, 72 + k * 46, '', { w: 450, h: 38, cls: 'itsv-m2-row ' + r[3] + ' hidden' }); }).join('') +
      I('itsv-m2-s0', 20, 272, '<b>' + E2_BASE + '</b>', { w: E2_BASE * E2_PX, h: 44, cls: 'itsv-seg itsv-seg-l blue hidden' }) +
      I('itsv-m2-s1', 20, 272, '<b>+' + E2_PMQ + '</b>', { w: E2_PMQ * E2_PX, h: 44, cls: 'itsv-seg itsv-m2-mid purple hidden' }) +
      I('itsv-m2-s2', 20, 272, '<b>+' + E2_CONT + '</b>', { w: E2_CONT * E2_PX, h: 44, cls: 'itsv-seg itsv-seg-r amber hidden' }) +
      I('itsv-m2-tot', 20, 330, '', { w: 450, cls: 'itsv-tag blue hidden' }) +
      I('itsv-m2-past', 20, 40, hd('Analogy check') + fm('{0}: {1} screens, {2} person-months', E2_PAST.name, E2_PAST.screens, E2_PAST.pm) +
        li(fm('Scaled to 20 screens: {0} × 20 ÷ {1} ≈ <b>{2} person-months</b>', E2_PAST.pm, E2_PAST.screens, E2_PASTX)) +
        li(fm('Our bottom-up total: <b>{0}</b>. Close enough to trust both.', E2_TOTAL)), { w: 450, cls: 'card green hidden' }) +
      I('itsv-m2-pt', 20, 40, fm('Estimate range for the same {0} person-months', E2_TOTAL), { w: 450, cls: 'itsv-cap hidden' }) +
      E2_CONE.map(function (c, k) {
        return I('itsv-m2-cl' + k, 10, 96 + k * 70, c[0], { w: 160, h: 40, cls: 'itsv-blab hidden' }) +
          I('itsv-m2-cb' + k, E2_CX, 96 + k * 70, '', { w: 100, h: 40, cls: 'itsv-bar itsv-m2-range ' + ['red', 'amber', 'green'][k] + ' hidden' });
      }).join('') +
      I('itsv-m2-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-m2-moral', 0, 404, 800, 'Count, add overhead and risk, cross-check, and re-estimate'),
    steps: [
      st2({ line: N2.at('h', 'pm'), say: 'SI work is priced in <b>人月</b> (person-months): estimate the effort, then multiply by a monthly rate.',
        side: ['Effort × rate', '1 person-month = one engineer working for one month.', fm('Sakura’s blended rate here: {0} per person-month.', yen(E2_RATE)), 'The hard part is the effort.'] }),
      st2({ line: N2.at('h2', 'b1', 'b2'), say: 'Bottom-up: list the <b>work items</b> from the requirements and give each a unit effort taken from past projects.',
        run: function (a) { a.show(e2Rows(a, 4)); }, on: 'itsv-m2-cap',
        side: ['Work breakdown', 'Each line: count × person-months per item.', 'Unit efforts come from the firm’s own history, not from guesses.'] }),
      st2({ line: N2.at('b2'), say: fm('The items add up to <b>{0} person-months</b> of design, build and test work.', E2_BASE),
        run: function (a) { var on = e2Rows(a, 4).concat(E2_STACK(1)(a), ['itsv-m2-tot']); a.show(on); }, on: 'itsv-m2-cap',
        side: ['Items total', fm('{0} + {1} + {2} + {3} = {4}', E2_ITEM[0], E2_ITEM[1], E2_ITEM[2], E2_ITEM[3], E2_BASE), 'But nobody has managed the project yet.'] }),
      st2({ line: N2.at('h3', 'o1'), say: fm('Add <b>project management and quality</b> work, 20% here: +{0} person-months.', E2_PMQ),
        run: function (a) { var on = e2Rows(a, 4).concat(E2_STACK(2)(a), ['itsv-m2-tot']); a.show(on); }, on: 'itsv-m2-cap',
        side: ['PM & QA', 'Planning, meetings, reviews, reports, configuration management.', 'Forgetting it is the most common estimating error.'] }),
      st2({ line: N2.at('o2'), say: fm('Add a <b>contingency</b> of 10% for known risks: the total is {0} person-months, a price of {1}.', E2_TOTAL, yen(E2_TOTAL * E2_RATE)),
        run: function (a) { var on = e2Rows(a, 4).concat(E2_STACK(3)(a), ['itsv-m2-tot']); a.show(on); a.flash('itsv-m2-tot'); }, on: 'itsv-m2-cap',
        side: ['Contingency', 'For risks you can name: a new technology, an unclear interface.', 'It is not a gift: track it and release it when the risk passes.'] }),
      st2({ line: N2.at('h4', 'x1', 'x2'), say: fm('Cross-check by <b>analogy</b>: a similar past project scales to {0} person-months, close to our {1}.', E2_PASTX, E2_TOTAL),
        on: 'itsv-m2-past',
        side: ['Two methods agree', 'Analogy: fast, good for a first range.', 'Function points: size measured from the functions users see, independent of the language.', 'Big gaps between methods mean something is missing.'] }),
      st2({ line: N2.at('h5', 'c1'), say: 'At the RFP the real effort could be <b>half or double</b> the estimate. As requirements and design firm up, the range narrows.',
        on: E2_CN.concat(E2_CB, ['itsv-m2-pt']), run: function (a) { e2Cone(a); },
        side: ['The cone of uncertainty', 'Ranges shown use typical multipliers: ×0.5–×2, ×0.67–×1.5, ×0.8–×1.25.', 'Early numbers are guesses about scope as much as effort.'] }),
      st2({ line: N2.at('c2'), say: 'So good vendors <b>re-estimate</b> after requirements and after design, and price each phase separately instead of fixing everything at the RFP.',
        on: E2_CN.concat(E2_CB, ['itsv-m2-pt', 'itsv-m2-moral']), run: function (a) { e2Cone(a); a.flash('itsv-m2-cb2'); },
        side: ['Re-estimate', 'Requirements under 準委任, then a fixed price for the rest.', 'This is the idea behind 多段階契約 (multi-stage contracts).'] })
    ]
  });

  /* ======================= 3. Delivery KPIs ======================= */
  var N3 = K.notes('its-delivery-kpis', [
    ['h', '# One team, one month'],
    ['t', '10 engineers × 160 available hours'],
    ['', ''],
    ['h2', '# Utilisation (稼働率)'],
    ['u1', 'Billable hours ÷ available hours'],
    ['u2', 'The rest: bench, training, proposals, admin'],
    ['', ''],
    ['h3', '# Money'],
    ['r1', 'Revenue = billable hours × rate'],
    ['r2', 'Gross margin = (revenue − cost) ÷ revenue'],
    ['r3', 'Cost stays the same when hours are not billed'],
    ['', ''],
    ['h4', '# Delivery quality'],
    ['q1', 'Defect density: defects per KLOC (1,000 lines)'],
    ['q2', 'On-time milestones · customer satisfaction'],
    ['', ''],
    ['h5', '# Balance'],
    ['b1', '100% utilisation = no training, no slack, burnout'],
    ['b2', 'Many firms aim for roughly 75–85%']
  ]);
  var D3 = { people: 10, hours: 160, rate: 6000, cost: 550000, util: 85, util2: 80 };
  var d3 = function (u) {
    var avail = D3.people * D3.hours, bill = avail * u / 100, rev = bill * D3.rate, cost = D3.people * D3.cost;
    return { avail: avail, bill: bill, idle: avail - bill, rev: rev, cost: cost, gp: rev - cost, gm: Math.round(1000 * (rev - cost) / rev) / 10 };
  };
  var D3_A = d3(D3.util), D3_B = d3(D3.util2);
  var D3_Q = { defects: 30, kloc: 20, ontime: 9, miles: 10, csat: 4.2 };
  var D3_DD = D3_Q.defects / D3_Q.kloc;
  K.check(D3_A.avail === 1600 && D3_A.bill === 1360 && D3_A.rev === 8160000 && D3_A.gp === 2660000 && D3_A.gm === 32.6 &&
    D3_B.bill === 1280 && D3_B.rev === 7680000 && D3_B.gm === 28.4 && D3_DD === 1.5, 'its-delivery-kpis');
  var D3_HPX = 440 / 1600;
  var D3_P = K.ids('itsv-m3-p', D3.people);
  var D3_T = K.ids('itsv-m3-t', 4);
  var D3_ALL = D3_P.concat(D3_T, ['itsv-m3-av', 'itsv-m3-bl', 'itsv-m3-id', 'itsv-m3-cap', 'itsv-m3-rv', 'itsv-m3-cs', 'itsv-m3-side', 'itsv-m3-moral']);
  /* paint the hours bar and money bars for case c; returns the ids to show */
  var d3Hours = function (a, c, money) {
    K.width(a, 'itsv-m3-bl', c.bill * D3_HPX);
    a.css('itsv-m3-id', 'left', (20 + c.bill * D3_HPX) + 'px');
    K.width(a, 'itsv-m3-id', c.idle * D3_HPX);
    a.text('itsv-m3-bl', '<span>' + fm('Billable {0} h', K.num(c.bill)) + '</span>');
    a.text('itsv-m3-id', '<span>' + K.num(c.idle) + '</span>');
    a.text('itsv-m3-cap', fm('Utilisation <b>{0}%</b> = {1} ÷ {2} hours', Math.round(100 * c.bill / c.avail), K.num(c.bill), K.num(c.avail)));
    var MPX = 440 / 9000000;
    K.width(a, 'itsv-m3-rv', c.rev * MPX); a.text('itsv-m3-rv', '<span>' + fm('Revenue {0}', yen(c.rev)) + '</span>');
    K.width(a, 'itsv-m3-cs', c.cost * MPX); a.text('itsv-m3-cs', '<span>' + fm('Cost {0} · margin {1}%', yen(c.cost), c.gm) + '</span>');
    var on = ['itsv-m3-av', 'itsv-m3-bl', 'itsv-m3-id', 'itsv-m3-cap'];
    if (money) on = on.concat(money === 2 ? ['itsv-m3-rv', 'itsv-m3-cs'] : ['itsv-m3-rv']);
    return on.concat(D3_P);
  };
  var d3Tiles = function (a, c) {
    var vals = [
      ['Utilisation', Math.round(100 * c.bill / c.avail) + '%', 'green'],
      ['Gross margin', c.gm + '%', c.gm < 30 ? 'amber' : 'green'],
      ['Defects / KLOC', String(D3_DD), 'blue'],
      ['On-time · CSAT', fm('{0}/{1} · {2}', D3_Q.ontime, D3_Q.miles, D3_Q.csat), 'purple']
    ];
    vals.forEach(function (v, k) { a.text('itsv-m3-t' + k, '<small>' + v[0] + '</small><b>' + v[1] + '</b>'); K.tone(a, 'itsv-m3-t' + k, v[2]); });
  };
  var st3 = K.stepper({ all: D3_ALL, side: 'itsv-m3-side' });
  S.push({
    level: 'mid', id: 'its-delivery-kpis', title: 'Utilisation, Margin and Delivery KPIs', pillar: 'KPIs', file: 'kpis.md',
    tag: 'In a people business, <b>utilisation</b> drives margin, and quality KPIs keep the client coming back.',
    code: N3.code,
    html:
      D3_P.map(function (id, k) { return I(id, 20 + k * 44, 30, '<span>' + (k + 1) + '</span>', { w: 36, h: 36, cls: 'itsv-m3-pp hidden' }); }).join('') +
      I('itsv-m3-av', 20, 100, fm('Available: {0} × {1} h = {2} h', D3.people, D3.hours, K.num(D3_A.avail)), { w: 440, cls: 'itsv-cap hidden' }) +
      I('itsv-m3-bl', 20, 128, '', { w: 300, h: 40, cls: 'itsv-seg itsv-seg-l green hidden' }) +
      I('itsv-m3-id', 320, 128, '', { w: 120, h: 40, cls: 'itsv-seg itsv-seg-r gray hidden' }) +
      I('itsv-m3-cap', 20, 178, '', { w: 440, cls: 'itsv-tag green hidden' }) +
      I('itsv-m3-rv', 20, 232, '', { w: 300, h: 38, cls: 'itsv-bar blue hidden' }) +
      I('itsv-m3-cs', 20, 280, '', { w: 300, h: 38, cls: 'itsv-bar gray hidden' }) +
      D3_T.map(function (id, k) { return I(id, 20 + (k % 2) * 228, 60 + Math.floor(k / 2) * 120, '', { w: 212, h: 100, cls: 'itsv-m3-tile card hidden' }); }).join('') +
      I('itsv-m3-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-m3-moral', 0, 404, 800, 'Sell hours well: high, healthy utilisation and quality work'),
    steps: [
      st3({ line: N3.at('h', 't'), say: fm('Take one Sakura team: <b>{0} engineers</b>, each with about {1} working hours this month.', D3.people, D3.hours),
        on: D3_P.concat(['itsv-m3-av']),
        side: ['The team', 'Every engineer costs salary, insurance, office and tools, billed or not.', fm('Average cost: {0} per engineer per month.', yen(D3.cost))] }),
      st3({ line: N3.at('h2', 'u1', 'u2'), say: fm('Of {0} available hours, <b>{1}</b> were billed to clients: utilisation (稼働率) is {2}%.', K.num(D3_A.avail), K.num(D3_A.bill), D3.util),
        run: function (a) { a.show(d3Hours(a, D3_A, 0)); },
        side: ['Utilisation', fm('{0} ÷ {1} = {2}%.', K.num(D3_A.bill), K.num(D3_A.avail), D3.util), fm('The other {0} hours: waiting for a project (bench), training, proposals.', D3_A.idle)] }),
      st3({ line: N3.at('h3', 'r1'), say: fm('Revenue is billable hours × rate: {0} h × {1} = <b>{2}</b>.', K.num(D3_A.bill), yen(D3.rate), yen(D3_A.rev)),
        run: function (a) { a.show(d3Hours(a, D3_A, 1)); },
        side: ['Revenue', 'Only billed hours earn money.', fm('Revenue per head: {0} a month.', yen(D3_A.rev / D3.people))] }),
      st3({ line: N3.at('r2'), say: fm('Cost is {0} whatever happens, so the gross margin is <b>{1}%</b>.', yen(D3_A.cost), D3_A.gm),
        run: function (a) { a.show(d3Hours(a, D3_A, 2)); },
        side: ['Gross margin', fm('({0} − {1}) ÷ {0} = {2}%.', yen(D3_A.rev), yen(D3_A.cost), D3_A.gm), 'People costs are almost all fixed in the short term.'] }),
      st3({ line: N3.at('r3'), say: fm('If utilisation drops to <b>{0}%</b>, revenue falls to {1} but cost stays: the margin drops to {2}%.', D3.util2, yen(D3_B.rev), D3_B.gm),
        run: function (a) { a.show(d3Hours(a, D3_B, 2)); a.flash('itsv-m3-cs'); },
        side: ['Small drop, big effect', fm('−{0} points of utilisation → −{1} points of margin.', D3.util - D3.util2, Math.round(10 * (D3_A.gm - D3_B.gm)) / 10), 'That is why resource managers fight to keep people on projects.'] }),
      st3({ line: N3.at('u1', 'r2'), say: fm('Leaders see this on a <b>KPI dashboard</b> each month: at {0}% utilisation the margin tile turns amber.', D3.util2),
        on: D3_T, run: function (a) { d3Tiles(a, D3_B); a.flash('itsv-m3-t1'); },
        side: ['The monthly dashboard', 'Utilisation and margin per team, per project, per client.', 'A falling tile starts a question: who is on the bench, and which deal is late?'] }),
      st3({ line: N3.at('h4', 'q1', 'q2'), say: fm('Money is half the story. <b>Delivery quality</b>: {0} defects in {1} KLOC is {2} per KLOC; {3} of {4} milestones were on time.', D3_Q.defects, D3_Q.kloc, D3_DD, D3_Q.ontime, D3_Q.miles),
        on: D3_T, run: function (a) { d3Tiles(a, D3_A); },
        side: ['Quality KPIs', 'Defect density is compared with the firm’s own baseline.', 'Too few defects found in testing can mean weak tests, not great code.', fm('Customer satisfaction: {0} / 5.', D3_Q.csat)] }),
      st3({ line: N3.at('h5', 'b1', 'b2'), say: 'Utilisation is not “the higher the better”: at 100% nobody trains, writes proposals or covers a sick colleague. Many firms aim for <b>roughly 75–85%</b>.',
        on: D3_T.concat(['itsv-m3-moral']), run: function (a) { d3Tiles(a, D3_A); },
        side: ['A balanced scorecard', 'Utilisation and margin: is the business healthy?', 'Quality and on-time delivery: will the client stay?', 'Overtime and attrition: will the team stay?'] })
    ]
  });

  /* ======================= 4. The systems that run an SI firm ======================= */
  var N4 = K.notes('its-firm-systems', [
    ['h', '# Sample architecture: the back office of an SI firm'],
    ['', ''],
    ['s1', 'CRM · leads, opportunities, pipeline'],
    ['s2', 'HR & skills · who knows what, who is free'],
    ['s3', 'PSA / project management · projects, staffing, timesheets'],
    ['s4', 'ERP / accounting · billing, cost, revenue'],
    ['s5', 'Data warehouse + BI · KPI dashboards'],
    ['', ''],
    ['h2', '# Follow the data'],
    ['f1', 'Won opportunity → project code'],
    ['f2', 'Skills + availability → staffing plan'],
    ['f3', 'Timesheet hours → invoice and cost'],
    ['f4', 'Everything → utilisation, margin, pipeline'],
    ['', ''],
    ['h3', '# Revenue recognition'],
    ['r1', 'Accounting rules decide when project revenue is booked:'],
    ['r2', 'over time as work progresses, or at acceptance'],
    ['', ''],
    ['h4', '# Garbage in, garbage out'],
    ['g1', 'Late or wrong timesheets break every KPI']
  ]);
  /* [label, sub, x, y, tone] */
  var F4 = [['CRM', 'Pipeline', 20, 40, 'purple'], ['HR & skills', 'People', 20, 250, 'amber'], ['PSA', 'Projects · timesheets', 250, 145, 'blue'],
    ['ERP', 'Billing · cost', 520, 40, 'green'], ['Data warehouse + BI', 'KPI dashboards', 520, 250, 'gray']];
  var F4_W = 200, F4_H = 70;
  var fc = function (k, side) {
    var r = F4[k];
    if (side === 'r') return [r[2] + F4_W, r[3] + F4_H / 2];
    if (side === 'l') return [r[2], r[3] + F4_H / 2];
    if (side === 'b') return [r[2] + F4_W / 2, r[3] + F4_H];
    return [r[2] + F4_W / 2, r[3]];
  };
  var line = function (p, q) { return 'M ' + p[0] + ' ' + p[1] + ' L ' + q[0] + ' ' + q[1]; };
  /* wires: CRM→PSA, HR→PSA, PSA→ERP, PSA→BI, ERP→BI, CRM→BI */
  var F4_WD = [line(fc(0, 'r'), [250, 160]), line(fc(1, 'r'), [250, 200]), line([450, 160], fc(3, 'l')), line([450, 200], fc(4, 'l')),
    line(fc(3, 'b'), fc(4, 't')), 'M 120 40 C 120 4, 772 4, 772 150 C 772 236, 760 285, 722 285'];
  var F4_N = K.ids('itsv-m4-n', 5), F4_WI = K.ids('itsv-m4-w', 6);
  var F4_L = K.ids('itsv-m4-l', 6);
  /* wire labels: [text, x, y] */
  var F4_LB = [['Won deal', 120, 122], ['Skills, availability', 40, 224], ['Hours, milestones', 456, 120], ['Utilisation', 392, 228], ['Revenue, margin', 630, 170], ['Pipeline', 380, 14]];
  K.check(F4.length === 5 && F4_WD.length === 6 && F4_LB.length === 6, 'its-firm-systems');
  var F4_ALL = F4_N.concat(F4_L, ['itsv-m4-ts', 'itsv-m4-moral', 'itsv-m4-note']);
  var f4 = function (a, hot) { K.mark(a, F4_N, hot.map(function (k) { return 'itsv-m4-n' + k; }), 'itsv-on'); };
  var st4 = K.stepper({ all: F4_ALL, wires: F4_WI });
  var f4Note = function (a, title, rows) { a.text('itsv-m4-note', hd(title) + rows.map(function (r) { return li(r); }).join('')); };
  S.push({
    level: 'mid', id: 'its-firm-systems', title: 'The Systems That Run an SI Firm', pillar: 'Systems & data', file: 'architecture.md',
    tag: 'Five back-office systems turn a <b>won deal</b> into staffed projects, logged hours, invoices and the KPIs leaders watch.',
    code: N4.code,
    html: svg(F4_WD.map(function (d, k) { return wire('itsv-m4-w' + k, d, { cls: k === 5 ? 'dashed' : '' }); }).join('')) +
      F4.map(function (r, k) { return I('itsv-m4-n' + k, r[2], r[3], '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: F4_W, h: F4_H, cls: 'itsv-node ' + r[4] + ' hidden' }); }).join('') +
      F4_LB.map(function (l, k) { return I('itsv-m4-l' + k, l[1], l[2], l[0], { cls: 'itsv-small itsv-m4-lb hidden' }); }).join('') +
      I('itsv-m4-ts', 250, 240, hd('Timesheet') + fm('Ken Ito · project {0} · {1} h', 'P-1042', 8), { w: 200, cls: 'card blue hidden' }) +
      I('itsv-m4-note', 236, 296, '', { w: 276, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-m4-moral', 0, 404, 800, 'One clean flow of data: deal → project → hours → invoice → KPI'),
    steps: [
      st4({ line: N4.at('h', 's1', 's2', 's3', 's4', 's5'), say: 'Behind every SI firm sit five kinds of system. This is a <b>sample architecture</b>; real firms use many different products.',
        on: F4_N, w: F4_WI, run: function (a) { f4(a, []); } }),
      st4({ line: N4.at('s1', 'f1'), say: 'Sales track every lead in the <b>CRM</b>. When a deal is won, a <b>project code</b> is created in the PSA system.',
        on: F4_N.concat(['itsv-m4-l0']), w: F4_WI, run: function (a) { f4(a, [0, 2]); a.send('itsv-m4-n0', 'itsv-m4-n2', 'P-1042'); } }),
      st4({ line: N4.at('s2', 'f2'), say: 'The <b>HR & skills</b> database says who knows Java or SAP and who is free next month, so the project can be staffed.',
        on: F4_N.concat(['itsv-m4-l1']), w: F4_WI, run: function (a) { f4(a, [1, 2]); a.send('itsv-m4-n1', 'itsv-m4-n2', 'Ken Ito'); } }),
      st4({ line: N4.at('s3'), say: '<b>PSA</b> (professional services automation) holds the plan, the staffing and the <b>timesheets</b>: every hour is logged against a project code.',
        on: F4_N.concat(['itsv-m4-ts']), w: F4_WI, run: function (a) { f4(a, [2]); a.spawn('itsv-m4-ts', 'itsv-m4-n2'); } }),
      st4({ line: N4.at('s4', 'f3'), say: 'Hours and milestones flow to the <b>ERP</b>: T&M hours become invoice lines, and every hour becomes project cost.',
        on: F4_N.concat(['itsv-m4-l2', 'itsv-m4-ts']), w: F4_WI, run: function (a) { f4(a, [2, 3]); a.send('itsv-m4-ts', 'itsv-m4-n3', '8 h'); } }),
      st4({ line: N4.at('s5', 'f4'), say: 'A <b>data warehouse</b> joins all of it, and BI dashboards show utilisation, margin per project and the sales pipeline.',
        on: F4_N.concat(F4_L), w: F4_WI, run: function (a) { f4(a, [4]); a.send('itsv-m4-n2', 'itsv-m4-n4', '85%'); a.later(400, function () { a.send('itsv-m4-n3', 'itsv-m4-n4', '32.6%'); }); } }),
      st4({ line: N4.at('h3', 'r1', 'r2'), say: 'For project revenue, <b>accounting rules</b> decide when it is booked: over time as work progresses, or at acceptance. The ERP must follow the firm’s policy.',
        on: F4_N.concat(['itsv-m4-note']), w: F4_WI, run: function (a) { f4(a, [3]); f4Note(a, 'Revenue recognition', ['Progress-based projects need a reliable measure of progress, often cost so far ÷ total estimated cost.', 'A wrong estimate makes revenue wrong too.']); } }),
      st4({ line: N4.at('h4', 'g1'), say: 'If engineers log hours <b>late or to the wrong code</b>, invoices go out late and every KPI on the dashboard is wrong.',
        on: F4_N.concat(['itsv-m4-note', 'itsv-m4-moral']), w: F4_WI, run: function (a) { f4(a, [2, 4]); f4Note(a, 'Data quality', ['Close timesheets every week, not at month end.', 'Validate codes: no hours on closed projects.']); } })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'its-waterfall-docs': {
      facts: [
        ['要件定義書', 'Requirements specification: business flows, functions, data and non-functional requirements'],
        ['基本設計書 (外部設計)', 'Basic or external design: what users and other systems see (screens, reports, interfaces)'],
        ['詳細設計書 (内部設計)', 'Detailed or internal design: how each program works; written for developers'],
        ['単体 · 結合 · 総合 · 受入テスト', 'Unit, integration, system and acceptance tests, each checking one design level'],
        ['上流工程 · 下流工程', 'Upstream (requirements, basic design) and downstream (detailed design, build, unit test) work']
      ],
      pitfalls: [
        'Starting basic design before the requirements are approved.',
        'Writing test cases only after the build, instead of from each design document.',
        'Treating approval as a formality: unread documents return as defects.'
      ],
      uses: [
        'Planning a fixed-price project phase by phase with review gates.',
        'Handing a detailed design to an offshore team for build and unit test.',
        'Tracing an acceptance defect back to the requirement it breaks.'
      ],
      interview: [
        { q: 'What is the difference between basic design and detailed design?', a: 'Basic (external) design defines what users and other systems see; detailed (internal) design defines how the programs achieve it.' },
        { q: 'Which test level checks the requirements?', a: 'The acceptance test, run by the client; system test checks the basic design.' }
      ]
    },
    'its-estimating': {
      facts: [
        ['人月 (person-month)', 'One engineer working for one month; the basic unit of SI effort and price'],
        ['Bottom-up estimate', 'Count the work items, multiply by unit effort, add overhead and contingency'],
        ['Analogy estimate', 'Scale a similar past project; quick, good for checking'],
        ['Function points', 'A size measure based on the functions users see (inputs, outputs, files, enquiries)'],
        ['Cone of uncertainty', 'Estimate error is widest at the start and narrows as requirements and design firm up']
      ],
      pitfalls: [
        'Leaving out project management, reviews and testing support.',
        'Giving one number at the RFP stage as if it were certain.',
        'Cutting the estimate to win the bid and hoping to recover later.'
      ],
      uses: [
        'Pricing a proposal with a range and clear assumptions.',
        'Re-estimating after requirements before signing the fixed-price build.',
        'Building a firm-wide table of unit efforts from finished projects.'
      ],
      interview: [
        { q: 'How would you estimate a project with 20 screens and 6 interfaces?', a: 'Bottom-up from unit efforts per item, add PM/QA and contingency, then cross-check by analogy with a similar past project and give a range.' },
        { q: 'Why is contingency not the same as padding?', a: 'Contingency is tied to named risks, tracked and released as they pass; padding is hidden and uncontrolled.' }
      ]
    },
    'its-delivery-kpis': {
      facts: [
        ['Utilisation (稼働率)', 'Billable hours ÷ available hours'],
        ['Bench', 'Engineers not assigned to billable work'],
        ['Revenue per head', 'Revenue ÷ number of engineers'],
        ['Gross margin', '(Revenue − direct cost) ÷ revenue'],
        ['Defect density', 'Defects found ÷ size (e.g. per KLOC or per function point), compared with a baseline']
      ],
      pitfalls: [
        'Pushing utilisation towards 100% and losing training and proposal time.',
        'Judging quality only by defects found: low numbers can mean weak testing.',
        'Measuring only money and missing client satisfaction until a contract is lost.'
      ],
      uses: [
        'Monthly business reviews per delivery unit.',
        'Deciding whether to hire or to fill the bench first.',
        'Spotting a project whose margin is slipping before it turns red.'
      ],
      interview: [
        { q: 'Utilisation fell from 85% to 80%. Why does margin fall more than revenue?', a: 'People cost is fixed in the short term, so every lost billable hour removes revenue without removing cost.' },
        { q: 'Is 100% utilisation a good target?', a: 'No: it leaves no time for training, proposals or cover, and burns people out; many firms aim for roughly 75–85%.' }
      ]
    },
    'its-firm-systems': {
      facts: [
        ['CRM', 'Customer relationship management: leads, opportunities, forecast pipeline'],
        ['PSA', 'Professional services automation: projects, resource planning, timesheets'],
        ['ERP', 'Enterprise resource planning: accounting, billing, purchasing, cost'],
        ['Data warehouse + BI', 'A store that joins data from all systems, and the dashboards built on it'],
        ['Project code', 'The key that links a deal, its staff, its hours, its invoices and its costs']
      ],
      pitfalls: [
        'Several systems with different project codes, so nothing joins up.',
        'Timesheets closed at month end, so invoices and KPIs are always late.',
        'Revenue recognised on a stale estimate of total cost.'
      ],
      uses: [
        'Automating invoices from approved timesheets.',
        'Finding free engineers with the right skills for a new project.',
        'A weekly dashboard of utilisation and project margin.'
      ],
      interview: [
        { q: 'Which data item links the systems of an SI firm together?', a: 'The project (or contract) code: deals, staffing, timesheets, invoices and costs all hang off it.' },
        { q: 'Why do late timesheets matter so much?', a: 'They delay T&M invoices and make utilisation, cost and margin reports wrong.' }
      ]
    }
  });
})();
