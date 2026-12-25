/* IT Services & System Integration track: Advanced lessons (level 'adv'):
 * multi-layer subcontracting, offshore delivery, why projects go red (EVM, change control), and modernisation, DX and AI.
 * Uses the window.ITSV toolkit from core.js. Every step paints its full end state.
 * Laws are described only at the level of their main idea; check the current text before relying on them.
 * People, companies and figures are fictional examples. CSS: advanced.css (every class and id starts with itsv-). */
(function () {
  'use strict';
  var K = window.ITSV;
  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, yen = K.yen, hd = K.hd, li = K.li, jp = K.jp;
  var S = [];

  /* ======================= 1. Multi-layer subcontracting ======================= */
  var N1 = K.notes('its-multilayer', [
    ['h', '# 多重下請け · multi-layer subcontracting'],
    ['s1', 'Client → prime contractor (元請け)'],
    ['s2', '→ 1st-tier (1次請け) → 2nd-tier → 3rd-tier'],
    ['', ''],
    ['h2', '# Why layers exist'],
    ['y1', 'The prime keeps PM and upstream work'],
    ['y2', 'Partners absorb peaks and add skills'],
    ['', ''],
    ['h3', '# What each layer costs'],
    ['c1', 'Every layer keeps a margin'],
    ['c2', 'Less money reaches the engineer who does the work'],
    ['', ''],
    ['h4', '# What gets lost'],
    ['l1', 'Requirements blur at every hand-over'],
    ['l2', 'Nobody owns quality end to end'],
    ['', ''],
    ['h5', '# Legal lines'],
    ['g1', 'Directing another firm’s staff = 偽装請負'],
    ['g2', 'Re-dispatching dispatched workers (二重派遣) is prohibited'],
    ['g3', 'The Subcontract Act (下請法) protects smaller vendors:'],
    ['g4', 'pay on time, no unjust price cuts; strengthened from 2026'],
    ['', ''],
    ['h6', '# Trend'],
    ['t1', 'Fewer layers, direct contracts, clear roles']
  ]);
  /* monthly price per engineer paid at each level (¥) */
  var M1 = [['Client', 'Midori Bank', 1200000, 'blue'], ['Prime (元請け)', 'Sakura Systems', 1000000, 'green'], ['1st tier', 'Kaede Soft', 850000, 'purple'],
    ['2nd tier', 'Ume Tech', 720000, 'amber'], ['3rd tier', 'Engineer’s firm', 0, 'gray']];
  /* price paid INTO each layer: client pays prime 1.2M, prime pays 1st tier 1.0M, … */
  var M1_IN = [0, 1200000, 1000000, 850000, 720000];
  var M1_SHARE = Math.round(100 * M1_IN[4] / M1_IN[1]);
  var M1_KEEP = [1, 2, 3].map(function (k) { return M1_IN[k] - M1_IN[k + 1]; });
  K.check(M1_SHARE === 60 && K.sum(M1_KEEP) === 480000 && M1.length === 5, 'its-multilayer');
  var M1_X = function (k) { return 20 + k * 20; }, M1_Y = function (k) { return 30 + k * 72; };
  var M1_N = K.ids('itsv-v1-n', 5), M1_B = K.ids('itsv-v1-b', 4), M1_W = K.ids('itsv-v1-w', 4);
  var M1_PX = 180 / 1200000;
  var M1_ALL = M1_N.concat(M1_B, ['itsv-v1-share', 'itsv-v1-x', 'itsv-v1-side', 'itsv-v1-moral']);
  var m1Bars = function (a, n) {
    var on = [];
    for (var k = 1; k <= 4; k++) {
      K.width(a, 'itsv-v1-b' + (k - 1), M1_IN[k] * M1_PX);
      a.text('itsv-v1-b' + (k - 1), '<span>' + yen(M1_IN[k]) + '</span>');
      if (k <= n) on.push('itsv-v1-b' + (k - 1));
    }
    return on;
  };
  var m1Hot = function (a, hot) { K.mark(a, M1_N, hot.map(function (k) { return 'itsv-v1-n' + k; }), 'itsv-on'); };
  var st1 = K.stepper({ all: M1_ALL, wires: M1_W, side: 'itsv-v1-side' });
  S.push({
    level: 'adv', id: 'its-multilayer', title: 'Multi-Layer Subcontracting (多重下請け)', pillar: 'Industry structure', file: 'layers.md',
    tag: 'Big Japanese projects pass work down several <b>layers</b> of subcontractors: each adds capacity, takes a margin, and blurs responsibility.',
    code: N1.code,
    html: svg(K.range(4).map(function (k) { return wire('itsv-v1-w' + k, 'M ' + (M1_X(k) + 30) + ' ' + (M1_Y(k) + 50) + ' L ' + (M1_X(k + 1) + 30) + ' ' + (M1_Y(k + 1) - 2), {}); }).join('')) +
      M1.map(function (m, k) { return I('itsv-v1-n' + k, M1_X(k), M1_Y(k), '<b>' + m[0] + '</b><small>' + m[1] + '</small>', { w: 160, h: 50, cls: 'itsv-node ' + m[3] + ' hidden' }); }).join('') +
      K.range(4).map(function (k) { return I('itsv-v1-b' + k, 280, M1_Y(k + 1) + 8, '', { w: 100, h: 34, cls: 'itsv-bar ' + M1[k + 1][3] + ' hidden' }); }).join('') +
      I('itsv-v1-share', 240, 26, fm('Of the client’s {0}, <b>{1}%</b> reaches the firm doing the work', yen(M1_IN[1]), M1_SHARE), { w: 230, cls: 'itsv-tag red hidden' }) +
      I('itsv-v1-x', 240, 26, '', { w: 230, cls: 'itsv-tag red hidden' }) +
      I('itsv-v1-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-v1-moral', 0, 404, 800, 'Every layer adds a margin and a hand-over: keep the chain short'),
    steps: [
      st1({ line: N1.at('h', 's1', 's2'), say: 'A large system is often built by a <b>chain of firms</b>: the client contracts a prime SIer, which subcontracts to 1st-, 2nd- and 3rd-tier partners.',
        on: M1_N, w: M1_W, run: function (a) { m1Hot(a, []); },
        side: ['The layers', '元請け (motouke): the prime contractor, facing the client.', '下請け (shitauke): subcontractors below it, often small firms.'] }),
      st1({ line: N1.at('h2', 'y1', 'y2'), say: 'The prime keeps <b>project management and upstream</b> work; partners supply engineers for the busy build and test phases.',
        on: M1_N, w: M1_W, run: function (a) { m1Hot(a, [1]); a.send('itsv-v1-n1', 'itsv-v1-n2', 'Build'); },
        side: ['Why layers exist', 'Demand peaks in build and test; no firm keeps that many people idle.', 'Partners bring niche skills or a region’s engineers.'] }),
      st1({ line: N1.at('h3', 'c1'), say: fm('The client pays the prime <b>{0}</b> per engineer-month. Each layer keeps a margin before paying the next.', yen(M1_IN[1])),
        on: M1_N, w: M1_W, run: function (a) { m1Hot(a, [0, 1]); a.show(m1Bars(a, 2)); },
        side: ['Money down the chain', fm('Prime → 1st tier: {0}.', yen(M1_IN[2])), 'The prime’s cut pays for PM, contract risk and sales.'] }),
      st1({ line: N1.at('c2'), say: fm('By the 3rd tier, the firm employing the engineer receives <b>{0}</b>: {1}% of what the client pays.', yen(M1_IN[4]), M1_SHARE),
        on: M1_N.concat(['itsv-v1-share']), w: M1_W, run: function (a) { m1Hot(a, [4]); a.show(m1Bars(a, 4)); },
        side: ['The result', fm('Margins kept by three layers: {0} per engineer-month.', yen(K.sum(M1_KEEP))), 'Lower layers have thin margins, low pay and little training.'] }),
      st1({ line: N1.at('h4', 'l1', 'l2'), say: 'Each hand-over <b>blurs the requirement</b>, and when a defect appears, every layer points to the one above or below.',
        on: M1_N, w: M1_W, run: function (a) { m1Hot(a, [0, 4]); a.text('itsv-v1-x', ''); K.range(4).forEach(function (k) { a.later(k * 350, function () { a.send('itsv-v1-n' + k, 'itsv-v1-n' + (k + 1), ['Spec', 'Spec?', 'Spec??', '???'][k]); }); }); },
        side: ['What gets lost', 'Questions travel up three layers and answers travel down: days per question.', 'Quality responsibility is split; the client only sees the prime.'] }),
      st1({ line: N1.at('h5', 'g1', 'g2'), say: 'Layers make legal lines easy to cross: an upper firm <b>directing</b> a lower firm’s engineers is 偽装請負, and re-dispatching dispatched workers is prohibited.',
        on: M1_N.concat(['itsv-v1-x']), w: M1_W, run: function (a) { m1Hot(a, [1, 4]); a.text('itsv-v1-x', '<b>偽装請負</b> · Prime gives orders to a 3rd-tier engineer'); a.send('itsv-v1-n1', 'itsv-v1-n4', 'Do this', 'bad'); },
        side: ['Legal lines', 'Instructions must go through each firm’s own leader.', '二重派遣 (double dispatch): a dispatched worker sent on to another firm.'] }),
      st1({ line: N1.at('g3', 'g4'), say: 'The <b>Subcontract Act</b> (下請法) protects smaller vendors from late payment and unjust price cuts; an amendment strengthened it from 2026.',
        on: M1_N, w: M1_W, run: function (a) { m1Hot(a, [2, 3, 4]); },
        side: ['Subcontract Act (下請法)', 'Pay within a set time after receiving the work.', 'No cutting the agreed price afterwards, no forced purchases.', 'Read the current law and guidance before relying on details.'] }),
      st1({ line: N1.at('h6', 't1'), say: 'The trend is to <b>cut layers</b>: direct contracts with specialist firms, clearer roles, and clients building their own teams.',
        on: [M1_N[0], M1_N[1], M1_N[2], 'itsv-v1-moral'], w: [M1_W[0], M1_W[1]], run: function (a) { m1Hot(a, [0, 1, 2]); },
        side: ['Fewer layers', 'Faster answers, clearer quality ownership.', 'More of the price reaches the people doing the work.'] })
    ]
  });

  /* ======================= 2. Offshore and nearshore ======================= */
  var N2 = K.notes('its-offshore', [
    ['h', '# Offshore: part of the work done abroad'],
    ['o1', 'Japan team (onshore) + bridge SE + offshore team'],
    ['o2', 'Common partners: Vietnam, India, China, the Philippines'],
    ['', ''],
    ['h2', '# The rate gap looks huge'],
    ['r1', 'Onshore ¥1,000,000 vs offshore ¥400,000 per person-month'],
    ['', ''],
    ['h3', '# Hidden costs'],
    ['x1', 'Bridge SE (ブリッジSE) to carry specs and questions'],
    ['x2', 'Translation of documents'],
    ['x3', 'Rework from misunderstandings'],
    ['x4', 'Travel and coordination'],
    ['', ''],
    ['h4', '# What suits offshore'],
    ['s1', '✓ Detailed design done → build → unit test'],
    ['s2', '✗ Requirements, unclear or fast-changing work'],
    ['', ''],
    ['h5', '# Time zones from Tokyo (UTC+9)'],
    ['z1', 'Hanoi −2 h · Manila −1 h · Bengaluru −3.5 h'],
    ['', ''],
    ['h6', '# Nearshore'],
    ['n1', 'A regional city in Japan: same language, lower cost']
  ]);
  /* build + unit test work package: 40 person-months */
  var O2 = { pm: 40, on: 1000000, off: 400000 };
  var O2_ON = O2.pm * O2.on, O2_OFF = O2.pm * O2.off;
  /* hidden costs (¥): bridge SE 4 pm × ¥800,000; translation; rework 15% × 40 pm × offshore rate; travel */
  var O2_H = [['Bridge SE', 4 * 800000, 'purple'], ['Translation', 1600000, 'amber'], ['Rework', 0.15 * O2.pm * O2.off, 'red'], ['Travel', 800000, 'gray']];
  var O2_TOTAL = O2_OFF + K.sum(O2_H.map(function (h) { return h[1]; }));
  var O2_NAIVE = Math.round(100 * (O2_ON - O2_OFF) / O2_ON), O2_REAL = Math.round(100 * (O2_ON - O2_TOTAL) / O2_ON);
  K.check(O2_ON === 40000000 && O2_OFF === 16000000 && O2_H[2][1] === 2400000 && O2_TOTAL === 24000000 && O2_NAIVE === 60 && O2_REAL === 40, 'its-offshore');
  var O2_PX = 420 / O2_ON;
  var O2_SEG = ['itsv-v2-sb'].concat(K.ids('itsv-v2-h', 4));
  var O2_TZ = [['Tokyo', 'UTC+9', 0], ['Manila', 'UTC+8', -1], ['Hanoi', 'UTC+7', -2], ['Bengaluru', 'UTC+5:30', -3.5]];
  var O2_Z = K.ids('itsv-v2-z', 4);
  var O2_FL = ['itsv-v2-f0', 'itsv-v2-f1', 'itsv-v2-f2'];
  var O2_FW = ['itsv-v2-w0', 'itsv-v2-w1'];
  var O2_ALL = O2_SEG.concat(O2_Z, O2_FL, ['itsv-v2-lg', 'itsv-v2-on', 'itsv-v2-ol', 'itsv-v2-sl', 'itsv-v2-sv', 'itsv-v2-fit', 'itsv-v2-side', 'itsv-v2-moral']);
  /* lay out the offshore stack with the first n hidden costs; returns ids to show */
  var o2Stack = function (a, n) {
    var x = 20;
    K.width(a, 'itsv-v2-sb', O2_OFF * O2_PX); x += O2_OFF * O2_PX;
    a.text('itsv-v2-sb', '<span>' + yen(O2_OFF) + '</span>');
    var on = ['itsv-v2-sb'];
    O2_H.forEach(function (h, k) {
      a.css('itsv-v2-h' + k, 'left', Math.round(x) + 'px');
      K.width(a, 'itsv-v2-h' + k, h[1] * O2_PX);
      if (k < n) { x += h[1] * O2_PX; on.push('itsv-v2-h' + k); }
    });
    var tot = O2_OFF + K.sum(O2_H.slice(0, n).map(function (h) { return h[1]; }));
    a.text('itsv-v2-sv', fm('Offshore total {0} · saving <b>{1}%</b>', yen(tot), Math.round(100 * (O2_ON - tot) / O2_ON)));
    return on.concat(['itsv-v2-on', 'itsv-v2-ol', 'itsv-v2-sl', 'itsv-v2-sv'], n ? ['itsv-v2-lg'] : []);
  };
  var o2Flow = function (a, near) {
    a.text('itsv-v2-f1', near ? '<b>Same language</b><small>No bridge SE needed</small>' : '<b>Bridge SE</b><small>Specs, questions, reviews</small>');
    a.text('itsv-v2-f2', near ? '<b>Nearshore team</b><small>Regional city in Japan</small>' : '<b>Offshore team</b><small>Build, unit test</small>');
  };
  var st2 = K.stepper({ all: O2_ALL, wires: O2_FW, side: 'itsv-v2-side' });
  S.push({
    level: 'adv', id: 'its-offshore', title: 'Offshore and Nearshore Delivery', pillar: 'Delivery model', file: 'offshore.md',
    tag: 'Offshore teams cost far less per month, but <b>bridge SEs, translation and rework</b> eat much of the gap.',
    code: N2.code,
    html: svg(wire('itsv-v2-w0', 'M 160 100 L 186 100', {}) + wire('itsv-v2-w1', 'M 316 100 L 342 100', {})) +
      I('itsv-v2-f0', 20, 60, '<b>Japan team</b><small>Requirements, basic design</small>', { w: 140, h: 80, cls: 'itsv-node blue hidden' }) +
      I('itsv-v2-f1', 190, 60, '<b>Bridge SE</b><small>Specs, questions, reviews</small>', { w: 124, h: 80, cls: 'itsv-node purple hidden' }) +
      I('itsv-v2-f2', 346, 60, '<b>Offshore team</b><small>Build, unit test</small>', { w: 124, h: 80, cls: 'itsv-node green hidden' }) +
      I('itsv-v2-ol', 20, 66, fm('Onshore: {0} person-months × {1}', O2.pm, yen(O2.on)), { w: 440, cls: 'itsv-cap hidden' }) +
      I('itsv-v2-on', 20, 92, '<span>' + yen(O2_ON) + '</span>', { w: O2_ON * O2_PX, h: 44, cls: 'itsv-bar blue hidden' }) +
      I('itsv-v2-sl', 20, 166, fm('Offshore: {0} person-months × {1}, plus hidden costs', O2.pm, yen(O2.off)), { w: 440, cls: 'itsv-cap hidden' }) +
      I('itsv-v2-sb', 20, 192, '', { w: 100, h: 44, cls: 'itsv-seg itsv-seg-l green hidden' }) +
      O2_H.map(function (h, k) { return I('itsv-v2-h' + k, 20, 192, '', { w: 40, h: 44, cls: 'itsv-seg itsv-v2-hc ' + h[2] + ' hidden' }); }).join('') +
      I('itsv-v2-lg', 20, 300, O2_H.map(function (h) { return '<span class="chip ' + h[2] + '">' + h[0] + '</span>'; }).join(' '), { w: 450, cls: 'itsv-v2-leg hidden' }) +
      I('itsv-v2-sv', 20, 256, '', { w: 440, cls: 'itsv-tag green hidden' }) +
      O2_TZ.map(function (z, k) { return I('itsv-v2-z' + k, 20 + k * 112, 60, '<b>' + z[0] + '</b><small>' + z[1] + '</small><i>' + (z[2] ? fm('{0} h', z[2]) : 'Base') + '</i>', { w: 104, h: 96, cls: 'itsv-node ' + ['blue', 'amber', 'green', 'purple'][k] + ' hidden' }); }).join('') +
      I('itsv-v2-fit', 20, 180, '', { w: 450, cls: 'card gray itsv-side hidden' }) +
      I('itsv-v2-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-v2-moral', 0, 404, 800, 'Offshore pays when the spec is clear and the bridge is strong'),
    steps: [
      st2({ line: N2.at('h', 'o1', 'o2'), say: 'In <b>offshore</b> delivery, a team abroad builds part of the system; a <b>bridge SE</b> connects it with the Japan team.',
        on: O2_FL, w: O2_FW, run: function (a) { o2Flow(a, 0); },
        side: ['Three parts', 'Japan team: talks to the client, writes the upstream documents.', 'Bridge SE (ブリッジSE): bilingual, carries specs and questions both ways.', 'Offshore team: builds and unit-tests.'] }),
      st2({ line: N2.at('h2', 'r1'), say: fm('Sakura has {0} person-months of build and unit test. Onshore that costs <b>{1}</b>; offshore at {2} per person-month, only {3}.', O2.pm, yen(O2_ON), yen(O2.off), yen(O2_OFF)),
        run: function (a) { a.show(o2Stack(a, 0)); },
        side: ['The rate gap', fm('On paper the saving is {0}%.', O2_NAIVE), 'But the offshore team cannot work from the same inputs as an onshore team.'] }),
      st2({ line: N2.at('h3', 'x1'), say: fm('Add a <b>bridge SE</b> for the whole project: {0}.', yen(O2_H[0][1])),
        run: function (a) { a.show(o2Stack(a, 1)); },
        side: ['Bridge SE', '4 person-months at ¥800,000: specs, Q&A, daily calls, reviews.', 'The most important person in an offshore project.'] }),
      st2({ line: N2.at('x2', 'x3'), say: fm('Add <b>translation</b> of the design documents and 15% <b>rework</b> from misunderstandings: the saving shrinks fast.'),
        run: function (a) { a.show(o2Stack(a, 3)); },
        side: ['Translation and rework', fm('Translation: {0}.', yen(O2_H[1][1])), fm('Rework: 15% of {0} person-months × {1} = {2}.', O2.pm, yen(O2.off), yen(O2_H[2][1]))] }),
      st2({ line: N2.at('x4'), say: fm('With travel the offshore total is <b>{0}</b>: a real saving of {1}%, not {2}%.', yen(O2_TOTAL), O2_REAL, O2_NAIVE),
        run: function (a) { a.show(o2Stack(a, 4)); a.flash('itsv-v2-sv'); },
        side: ['Still worth it, if…', fm('{0} saved on {1}.', yen(O2_ON - O2_TOTAL), yen(O2_ON)), 'Rework above 30% or a weak bridge can wipe out the saving.'] }),
      st2({ line: N2.at('h4', 's1', 's2'), say: 'Offshore works best for <b>well-specified</b> work: detailed design done, then build and unit test. Requirements need to stay close to the client.',
        on: 'itsv-v2-fit', w: [], run: function (a) { a.text('itsv-v2-fit', hd('What to send offshore') + li('✓ Build and unit test from an approved detailed design', 'itsv-yes') + li('✓ Test execution with clear test cases; maintenance tickets', 'itsv-yes') + li('✗ Requirements definition, work with daily client decisions', 'itsv-no')); },
        side: ['Fit', 'Clear inputs, measurable outputs.', 'Stable scope: every change crosses a language and a time zone.'] }),
      st2({ line: N2.at('h5', 'z1'), say: 'Time zones are close for Asian partners: <b>Hanoi is 2 hours</b> behind Tokyo and Bengaluru 3.5 hours, so most of the day overlaps.',
        on: O2_Z,
        side: ['Overlap', 'A short daily call fits in the shared hours.', 'Questions sent in the Japan evening can be answered next morning.'] }),
      st2({ line: N2.at('h6', 'n1'), say: '<b>Nearshore</b> means a cheaper region in the same country, such as a regional city in Japan: no language gap, smaller saving.',
        on: O2_FL.concat(['itsv-v2-moral']), w: O2_FW, run: function (a) { o2Flow(a, 1); },
        side: ['Nearshore', 'Lower rates than Tokyo, same language and time zone.', 'Many firms mix: nearshore for design and tests, offshore for build.'] })
    ]
  });

  /* ======================= 3. Why projects go red ======================= */
  var N3 = K.notes('its-project-risk', [
    ['h', '# 炎上 enjou · a project “on fire”'],
    ['h1', '赤字プロジェクト: a project that loses money'],
    ['', ''],
    ['h2', '# Common causes'],
    ['c1', 'Vague requirements, scope creep, optimistic estimate'],
    ['c2', 'Weak team or subcontractor, late testing'],
    ['', ''],
    ['h3', '# Earned value (EVM)'],
    ['e1', 'PV planned value · EV earned value · AC actual cost'],
    ['e2', 'CPI = EV ÷ AC (cost) · SPI = EV ÷ PV (schedule)'],
    ['e3', 'Forecast EAC = budget ÷ CPI'],
    ['', ''],
    ['h4', '# Change control (変更管理)'],
    ['k1', 'Request → impact → client approval → new plan and price'],
    ['', ''],
    ['h5', '# Early warnings'],
    ['w1', 'CPI or SPI below 0.9 · open questions growing'],
    ['w2', 'Test defects rising late · key people leaving']
  ]);
  /* Fixed-price project: budget (BAC) ¥40M over 10 months, price ¥46M. Status at month 5 (¥M). */
  var R3 = { bac: 40, price: 46, pv: 20, ev: 16, ac: 22, crs: 14, crPm: 0.5, cr: 7 };
  var R3_CPI = Math.round(100 * R3.ev / R3.ac) / 100, R3_SPI = Math.round(100 * R3.ev / R3.pv) / 100;
  var R3_EAC = Math.round(R3.bac / (R3.ev / R3.ac));
  var R3_LOSS = R3.price - R3_EAC, R3_AFTER = R3.price + R3.cr - R3_EAC;
  K.check(R3_CPI === 0.73 && R3_SPI === 0.8 && R3_EAC === 55 && R3_LOSS === -9 && R3.crs * R3.crPm === R3.cr && R3_AFTER === -2, 'its-project-risk');
  var R3_Y0 = 330, R3_PX = 4.6;
  var R3_B = ['itsv-v3-pv', 'itsv-v3-ev', 'itsv-v3-ac'], R3_F = ['itsv-v3-eac', 'itsv-v3-pr'];
  var R3_L = K.ids('itsv-v3-l', 5), R3_CA = K.ids('itsv-v3-c', 5), R3_CR = K.ids('itsv-v3-k', 4), R3_CW = K.ids('itsv-v3-w', 3);
  var R3_ALL = R3_B.concat(R3_F, R3_L, R3_CA, R3_CR, ['itsv-v3-idx', 'itsv-v3-ax', 'itsv-v3-res', 'itsv-v3-side', 'itsv-v3-moral']);
  var R3_CAUSES = [['Vague requirements', 'red'], ['Scope creep', 'red'], ['Optimistic estimate', 'amber'], ['Weak subcontractor', 'amber'], ['Late testing', 'purple']];
  var r3Bars = function (a, n, price) {
    var vals = [R3.pv, R3.ev, R3.ac, R3_EAC, price];
    var ids = R3_B.concat(R3_F);
    ids.forEach(function (id, k) { K.vbar(a, id, R3_Y0, vals[k], R3_PX); a.text(id, '<span>' + yen(vals[k] * 1e6) + '</span>'); });
    var on = ['itsv-v3-ax'];
    for (var k = 0; k < n; k++) { on.push(ids[k]); on.push(R3_L[k]); }
    return on;
  };
  var st3 = K.stepper({ all: R3_ALL, wires: R3_CW, side: 'itsv-v3-side' });
  S.push({
    level: 'adv', id: 'its-project-risk', title: 'Why SI Projects Go Red', pillar: 'Risk', file: 'risk.md',
    tag: 'A fixed-price project turns red quietly; <b>earned value</b> shows it early and <b>change control</b> keeps extra work paid.',
    code: N3.code,
    html: svg(K.range(3).map(function (k) { return wire('itsv-v3-w' + k, 'M ' + (124 + k * 112) + ' 300 L ' + (134 + k * 112) + ' 300', {}); }).join('')) +
      R3_CAUSES.map(function (c, k) { return I('itsv-v3-c' + k, 20 + (k % 2) * 224, 60 + Math.floor(k / 2) * 62, c[0], { w: 214, h: 50, cls: 'itsv-node ' + c[1] + ' hidden' }); }).join('') +
      I('itsv-v3-ax', 20, R3_Y0, '', { w: 450, h: 2, cls: 'itsv-v3-axis hidden' }) +
      ['Planned (PV)', 'Earned (EV)', 'Actual cost (AC)', 'Forecast (EAC)', 'Price'].map(function (t, k) {
        return I('itsv-v3-l' + k, 24 + k * 90, R3_Y0 + 6, t, { w: 84, cls: 'itsv-small itsv-c hidden' });
      }).join('') +
      I('itsv-v3-pv', 36, 200, '', { w: 60, h: 20, cls: 'itsv-vbar blue hidden' }) +
      I('itsv-v3-ev', 126, 200, '', { w: 60, h: 20, cls: 'itsv-vbar green hidden' }) +
      I('itsv-v3-ac', 216, 200, '', { w: 60, h: 20, cls: 'itsv-vbar red hidden' }) +
      I('itsv-v3-eac', 306, 200, '', { w: 60, h: 20, cls: 'itsv-vbar amber hidden' }) +
      I('itsv-v3-pr', 396, 200, '', { w: 60, h: 20, cls: 'itsv-vbar purple hidden' }) +
      I('itsv-v3-idx', 20, 24, '', { w: 450, cls: 'itsv-tag red hidden' }) +
      ['Request', 'Impact', 'Client approval', 'New plan & price'].map(function (t, k) {
        return I('itsv-v3-k' + k, 20 + k * 112, 272, '<b>' + t + '</b>', { w: 106, h: 56, cls: 'itsv-node ' + ['gray', 'amber', 'blue', 'green'][k] + ' hidden' });
      }).join('') +
      I('itsv-v3-res', 20, 350, '', { w: 450, cls: 'itsv-tag amber hidden' }) +
      I('itsv-v3-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-v3-moral', 0, 404, 800, 'Measure earned value monthly; never do unpaid scope quietly'),
    steps: [
      st3({ line: N3.at('h', 'h1'), say: 'In Japanese SI slang a failing project is <b>炎上</b>, “on fire”; one that loses money is a <b>赤字プロジェクト</b>.',
        on: R3_CA.slice(0, 2),
        side: ['Red projects', 'Overruns hit a fixed-price (請負) vendor directly.', 'Most start small: a vague requirement, a “tiny” extra request.'] }),
      st3({ line: N3.at('h2', 'c1', 'c2'), say: fm('The usual causes pile up: vague requirements, <b>scope creep</b> ({0} small requests × {1} person-months = {2} unpaid person-months), optimistic estimates.', R3.crs, R3.crPm, R3.cr),
        on: R3_CA, run: function (a) { R3_CA.forEach(function (id, k) { a.later(k * 200, function () { a.flash(id); }); }); },
        side: ['Causes', 'Each “small favour” looks harmless; together they are a month of work.', 'Late testing hides problems until there is no time to fix them.'] }),
      st3({ line: N3.at('h3', 'e1'), say: fm('Use <b>earned value</b>. At month 5 of 10, the plan said ¥{0}M of work would be done: that is the planned value (PV).', R3.pv),
        run: function (a) { a.show(r3Bars(a, 1, R3.price)); },
        side: ['Planned value (PV)', fm('Budget ¥{0}M spread over 10 months.', R3.bac), 'PV = the value of work that should be done by now.'] }),
      st3({ line: N3.at('e1'), say: fm('Only 40% of the work is really done: <b>EV = ¥{0}M</b>. But the team has spent <b>¥{1}M</b> (AC).', R3.ev, R3.ac),
        run: function (a) { a.show(r3Bars(a, 3, R3.price)); a.flash('itsv-v3-ac'); },
        side: ['Earned value and actual cost', 'EV = budget × % complete (measured, not felt).', 'AC = money really spent so far.'] }),
      st3({ line: N3.at('e2'), say: fm('<b>CPI</b> = {0} ÷ {1} = {2}: each yen buys 73 sen of work. <b>SPI</b> = {0} ÷ {3} = {4}: the project is behind schedule.', R3.ev, R3.ac, R3_CPI, R3.pv, R3_SPI),
        on: 'itsv-v3-idx', run: function (a) { a.text('itsv-v3-idx', fm('CPI {0} · SPI {1}', R3_CPI, R3_SPI)); a.show(r3Bars(a, 3, R3.price)); },
        side: ['Two indices', 'Below 1.0 = over cost or late.', 'Below 0.9 is a common trigger for escalation.'] }),
      st3({ line: N3.at('e3'), say: fm('If nothing changes, the forecast is {0} ÷ {1} ≈ <b>¥{2}M</b> against a price of ¥{3}M: a ¥{4}M loss.', R3.bac, R3_CPI, R3_EAC, R3.price, -R3_LOSS),
        on: 'itsv-v3-idx', run: function (a) { a.text('itsv-v3-idx', fm('Forecast loss ¥{0}M', -R3_LOSS)); a.show(r3Bars(a, 5, R3.price)); a.flash('itsv-v3-eac'); },
        side: ['Estimate at completion', 'EAC = BAC ÷ CPI assumes today’s efficiency continues.', 'Report it early: a known loss can still be managed.'] }),
      st3({ line: N3.at('h4', 'k1'), say: fm('<b>Change control</b>: each extra request gets an impact estimate and a client decision. Charging the {0} person-months of extra scope cuts the loss to ¥{1}M.', R3.cr, -R3_AFTER),
        on: R3_CR.concat(['itsv-v3-res']), w: R3_CW, run: function (a) { a.text('itsv-v3-res', fm('Price {0} + changes {1} − forecast {2} = <b>{3}</b>', '¥' + R3.price + 'M', '¥' + R3.cr + 'M', '¥' + R3_EAC + 'M', '−¥' + (-R3_AFTER) + 'M')); K.range(3).forEach(function (k) { a.later(k * 300, function () { a.send('itsv-v3-k' + k, 'itsv-v3-k' + (k + 1), '▪'); }); }); },
        side: ['変更管理 (change control)', 'Agree the process in the contract, before the first request.', 'Under 請負 the vendor also owes 契約不適合責任 for defects, so quality cannot be traded for speed.'] }),
      st3({ line: N3.at('h5', 'w1', 'w2'), say: 'Watch the <b>early warnings</b> monthly: indices below 0.9, a growing list of open questions, rising defects late in testing, key people leaving.',
        on: R3_CA.concat(['itsv-v3-idx', 'itsv-v3-moral']), run: function (a) { a.text('itsv-v3-idx', fm('Escalate when CPI or SPI < {0}', 0.9)); },
        side: ['Early warnings', 'Open questions to the client older than a week.', 'Defects found per week still rising in system test.', 'Overtime growing for a month or more.'] })
    ]
  });

  /* ======================= 4. Modernisation, DX and AI ======================= */
  var N4 = K.notes('its-modernisation-dx', [
    ['h', '# Legacy systems'],
    ['l1', 'Decades old, often mainframe and COBOL'],
    ['l2', 'Few people understand them (black box)'],
    ['l3', 'METI’s 2018 DX report warned of a “2025 digital cliff”'],
    ['', ''],
    ['h2', '# Run vs change'],
    ['r1', 'Most of the IT budget keeps old systems running'],
    ['', ''],
    ['h3', '# Modernisation options'],
    ['o1', 'Rehost · move as is to new hardware or cloud'],
    ['o2', 'Replatform · small changes for a new platform'],
    ['o3', 'Refactor · restructure the code'],
    ['o4', 'Rebuild · write it again'],
    ['o5', 'Replace · adopt a package or SaaS'],
    ['', ''],
    ['h4', '# DX shifts the SIer model'],
    ['d1', '内製化 naiseika: clients build their own teams'],
    ['d2', 'Cloud and managed services: monthly fees'],
    ['', ''],
    ['h5', '# AI and the person-month model'],
    ['a1', 'AI assistants cut build and test effort'],
    ['a2', 'Effort-based revenue falls with it'],
    ['a3', '→ price outcomes and value, not hours']
  ]);
  /* Hikari Insurance (fictional): IT budget split, % */
  var X4_RUN = 75;
  /* options: [name, cost, risk, benefit] scored 1–5 for one core system (illustrative) */
  var X4 = [['Rehost', 1, 1, 1, 'gray'], ['Replatform', 2, 2, 2, 'blue'], ['Refactor', 3, 3, 3, 'purple'], ['Rebuild', 5, 5, 5, 'red'], ['Replace (SaaS)', 3, 3, 4, 'green']];
  /* AI effect on one feature: effort 10 → 7 person-months at ¥1,000,000 */
  var X4_AI = { before: 10, after: 7, rate: 1000000 };
  var X4_DROP = Math.round(100 * (X4_AI.before - X4_AI.after) / X4_AI.before);
  K.check(X4.length === 5 && X4_DROP === 30 && X4_RUN + (100 - X4_RUN) === 100, 'its-modernisation-dx');
  var X4_L = K.ids('itsv-v4-l', 5), X4_C = K.ids('itsv-v4-c', 5), X4_R = K.ids('itsv-v4-r', 5), X4_B = K.ids('itsv-v4-b', 5);
  var X4_ALL = X4_L.concat(X4_C, X4_R, X4_B, ['itsv-v4-leg', 'itsv-v4-mf', 'itsv-v4-run', 'itsv-v4-chg', 'itsv-v4-bl', 'itsv-v4-ai0', 'itsv-v4-ai1', 'itsv-v4-al', 'itsv-v4-side', 'itsv-v4-moral']);
  var X4_PX = 44;
  var x4Opts = function (a, n, hot) {
    var on = ['itsv-v4-leg'];
    X4.forEach(function (o, k) {
      K.width(a, 'itsv-v4-c' + k, o[1] * X4_PX); K.width(a, 'itsv-v4-r' + k, o[2] * X4_PX); K.width(a, 'itsv-v4-b' + k, o[3] * X4_PX);
      if (k < n) on = on.concat(['itsv-v4-l' + k, 'itsv-v4-c' + k, 'itsv-v4-r' + k, 'itsv-v4-b' + k]);
    });
    K.mark(a, X4_L, hot.map(function (k) { return 'itsv-v4-l' + k; }), 'itsv-v4-hot');
    return on;
  };
  var st4 = K.stepper({ all: X4_ALL, side: 'itsv-v4-side' });
  S.push({
    level: 'adv', id: 'its-modernisation-dx', title: 'Modernisation, DX and AI in IT Services', pillar: 'Digital & AI', file: 'modernisation.md',
    tag: 'Old core systems must be <b>modernised</b>, clients want to build in-house, and AI cuts the effort that person-month pricing sells.',
    code: N4.code,
    html:
      I('itsv-v4-mf', 20, 50, hd('Core system, 1989') + li('Mainframe · COBOL · 4 million lines') + li('3 experts left, all near retirement') + li('Documents out of date: a black box'), { w: 450, cls: 'card red hidden' }) +
      I('itsv-v4-bl', 20, 60, 'Hikari Insurance · IT budget', { w: 450, cls: 'itsv-cap hidden' }) +
      I('itsv-v4-run', 20, 90, fm('<span>Run (keep the lights on)</span><b>{0}%</b>', X4_RUN), { w: Math.round(4.4 * X4_RUN), h: 70, cls: 'itsv-seg itsv-seg-l gray hidden' }) +
      I('itsv-v4-chg', 20 + Math.round(4.4 * X4_RUN), 90, fm('<span>Change</span><b>{0}%</b>', 100 - X4_RUN), { w: Math.round(4.4 * (100 - X4_RUN)), h: 70, cls: 'itsv-seg itsv-seg-r green hidden' }) +
      I('itsv-v4-leg', 150, 28, '<i class="itsv-v4-k red"></i>Cost <i class="itsv-v4-k amber"></i>Risk <i class="itsv-v4-k green"></i>Benefit', { w: 320, cls: 'itsv-small hidden' }) +
      X4.map(function (o, k) {
        var y = 56 + k * 66;
        return I('itsv-v4-l' + k, 10, y, o[0], { w: 130, h: 56, cls: 'itsv-blab hidden' }) +
          I('itsv-v4-c' + k, 150, y, '', { w: 20, h: 16, cls: 'itsv-bar red hidden' }) +
          I('itsv-v4-r' + k, 150, y + 19, '', { w: 20, h: 16, cls: 'itsv-bar amber hidden' }) +
          I('itsv-v4-b' + k, 150, y + 38, '', { w: 20, h: 16, cls: 'itsv-bar green hidden' });
      }).join('') +
      I('itsv-v4-al', 20, 60, 'One feature, priced by the person-month', { w: 450, cls: 'itsv-cap hidden' }) +
      I('itsv-v4-ai0', 20, 100, fm('<span>Before AI · {0} person-months</span><b>{1}</b>', X4_AI.before, yen(X4_AI.before * X4_AI.rate)), { w: 400, h: 60, cls: 'itsv-seg itsv-v4-round blue hidden' }) +
      I('itsv-v4-ai1', 20, 180, fm('<span>With AI · {0} person-months</span><b>{1}</b>', X4_AI.after, yen(X4_AI.after * X4_AI.rate)), { w: 280, h: 60, cls: 'itsv-seg itsv-v4-round amber hidden' }) +
      I('itsv-v4-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-v4-moral', 0, 404, 800, 'Sell outcomes, not hours: modernise the client and the business model'),
    steps: [
      st4({ line: N4.at('h', 'l1', 'l2'), say: 'Many Japanese firms still run core systems built decades ago: <b>mainframes and COBOL</b> that only a few retiring experts understand.',
        on: 'itsv-v4-mf',
        side: ['Legacy systems', 'They work, but every change is slow and risky.', 'Knowledge leaves with the people who built them.'] }),
      st4({ line: N4.at('l3'), say: 'In 2018 METI’s DX report warned of a <b>“2025 digital cliff”</b> (2025年の崖): if old systems were not renewed, firms would face large losses and fall behind.',
        on: 'itsv-v4-mf',
        side: ['2025年の崖', 'METI = Ministry of Economy, Trade and Industry.', 'The report pushed boards to treat old IT as a business risk, not an IT problem.'] }),
      st4({ line: N4.at('h2', 'r1'), say: fm('At Hikari Insurance, <b>{0}%</b> of the IT budget only keeps existing systems running; little is left for new ideas.', X4_RUN),
        on: 'itsv-v4-bl itsv-v4-run itsv-v4-chg',
        side: ['Run vs change', 'Run: operations, licences, fixes.', 'Change: new products, data, customer apps.', 'Modernising lowers run cost and frees money for change.'] }),
      st4({ line: N4.at('h3', 'o1', 'o2'), say: '<b>Rehost</b> or <b>replatform</b>: move the system as it is, or with small changes. Cheap and safe, but the black box stays.',
        run: function (a) { a.show(x4Opts(a, 2, [0, 1])); },
        side: ['Lift and shift', 'Gets off old hardware quickly.', 'Keeps COBOL and the old design.'] }),
      st4({ line: N4.at('o3', 'o4'), say: '<b>Refactor</b> restructures the code; <b>rebuild</b> writes it again. Higher benefit, but rebuild carries the highest cost and risk.',
        run: function (a) { a.show(x4Opts(a, 4, [2, 3])); },
        side: ['Deeper change', 'Rebuild projects fail when nobody can say what the old system really does.', 'Many split the system and modernise piece by piece.'] }),
      st4({ line: N4.at('o5'), say: '<b>Replace</b> with a package or SaaS for standard work (accounting, HR); keep custom code only where the business is different.',
        run: function (a) { a.show(x4Opts(a, 5, [4])); },
        side: ['Replace', 'Adapt the business to the package (Fit to Standard), not the reverse.', 'Scores are illustrative: real ones depend on the system.'] }),
      st4({ line: N4.at('h4', 'd1', 'd2'), say: 'DX changes what clients buy: some build <b>in-house teams</b> (内製化) and buy coaching and cloud managed services instead of big contracts.',
        run: function (a) { a.show(x4Opts(a, 5, [])); },
        side: ['New roles for SIers', 'Co-development: vendor and client engineers in one team.', 'Training and coaching the client’s own team.', 'Cloud operations for a monthly fee.'] }),
      st4({ line: N4.at('h5', 'a1', 'a2'), say: fm('AI coding assistants cut effort: a feature that took {0} person-months takes {1}. Under 人月 pricing, revenue falls <b>{2}%</b> for the same value.', X4_AI.before, X4_AI.after, X4_DROP),
        on: 'itsv-v4-al itsv-v4-ai0 itsv-v4-ai1',
        side: ['AI and effort', 'Faster code, tests and documents.', 'Good for the client, bad for a business that sells hours.'] }),
      st4({ line: N4.at('a3'), say: 'So SIers are moving to <b>outcome and value pricing</b>: a fixed price per feature, per result or per month of service, with AI inside the delivery.',
        on: 'itsv-v4-al itsv-v4-ai0 itsv-v4-ai1 itsv-v4-moral',
        side: ['New pricing', 'Fixed price per feature or release.', 'Subscription for a managed service.', 'Shared savings: paid from the client’s gain.'] })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'its-multilayer': {
      facts: [
        ['元請け · 下請け', 'Prime contractor facing the client · subcontractors below it'],
        ['多重下請け構造', 'A chain of several subcontracting layers on one project'],
        ['偽装請負', 'A firm directing another firm’s staff under a 請負 or 準委任 contract'],
        ['二重派遣', 'Sending a dispatched worker on to another firm; prohibited'],
        ['下請法 (Subcontract Act)', 'Protects smaller subcontractors, e.g. against late payment and unjust price cuts; amended in 2025, in force from 2026']
      ],
      pitfalls: [
        'Assuming a lower layer understood the spec because nobody asked a question.',
        'Upper-layer managers giving daily tasks to lower-layer engineers.',
        'Squeezing the last layer’s price until only inexperienced engineers are left.'
      ],
      uses: [
        'Designing a partner model with at most one subcontracting layer.',
        'Setting up a question log that goes straight to the person who can answer.',
        'Checking that payment terms to partners follow the Subcontract Act.'
      ],
      interview: [
        { q: 'Why does multi-layer subcontracting hurt quality?', a: 'Requirements blur at each hand-over, questions take days, and responsibility for quality is split across firms.' },
        { q: 'What is the legal risk when an upper firm manages lower-layer engineers directly?', a: 'Disguised contracting (偽装請負): direction of workers is only allowed under a proper dispatch contract.' }
      ]
    },
    'its-offshore': {
      facts: [
        ['Offshore', 'Delivery by a team in another country, usually at a lower rate'],
        ['Nearshore', 'Delivery from a cheaper region nearby, such as a regional city in the same country'],
        ['ブリッジSE (bridge SE)', 'A bilingual engineer who carries specs, questions and reviews between teams'],
        ['Blended rate', 'Average rate of a mixed onshore and offshore team'],
        ['Time zones', 'Tokyo UTC+9; Manila UTC+8; Hanoi UTC+7; Bengaluru UTC+5:30']
      ],
      pitfalls: [
        'Comparing only monthly rates and ignoring bridge, translation and rework.',
        'Sending unclear or fast-changing work offshore.',
        'One overloaded bridge SE as the single point of failure.'
      ],
      uses: [
        'Build and unit test of a well-specified system offshore.',
        'Offshore test execution and maintenance tickets.',
        'A nearshore centre in a regional Japanese city for design support.'
      ],
      interview: [
        { q: 'Offshore rates are 60% lower. Why is the real saving often much smaller?', a: 'Bridge SEs, translation, rework from misunderstandings and travel add cost; in the lesson the saving falls from 60% to 40%.' },
        { q: 'Which phases would you keep onshore?', a: 'Requirements and basic design, and anything needing daily client decisions; send clear, stable work offshore.' }
      ]
    },
    'its-project-risk': {
      facts: [
        ['PV · EV · AC', 'Planned value · earned value (budgeted cost of work done) · actual cost'],
        ['CPI · SPI', 'Cost index EV ÷ AC · schedule index EV ÷ PV; below 1.0 = over cost or late'],
        ['EAC', 'Estimate at completion; a simple form is BAC ÷ CPI'],
        ['変更管理', 'Change control: request, impact analysis, approval, re-plan and re-price'],
        ['炎上 · 赤字プロジェクト', 'A project “on fire” · a loss-making project']
      ],
      pitfalls: [
        'Measuring progress by effort spent instead of work finished.',
        'Hiding a forecast loss until the end of the project.',
        'Doing extra requests “for the relationship” without a change request.'
      ],
      uses: [
        'A monthly EVM report to the steering committee.',
        'A change request clause and form agreed at contract signing.',
        'Escalation rules: CPI or SPI below 0.9 triggers a recovery review.'
      ],
      interview: [
        { q: 'EV is ¥16M, AC ¥22M, PV ¥20M. What do you tell the steering committee?', a: 'CPI 0.73 and SPI 0.8: over cost and behind. At this efficiency the ¥40M budget becomes about ¥55M, so we need a recovery plan now.' },
        { q: 'How do you stop scope creep on a fixed-price project?', a: 'A written baseline, a change control process in the contract, and an impact estimate for every request before work starts.' }
      ]
    },
    'its-modernisation-dx': {
      facts: [
        ['2025年の崖', 'The “2025 digital cliff” warned of in METI’s 2018 DX report'],
        ['Rehost · replatform', 'Move a system as is, or with small changes, to new infrastructure or cloud'],
        ['Refactor · rebuild · replace', 'Restructure the code · rewrite it · adopt a package or SaaS'],
        ['内製化', 'Bringing system development in-house'],
        ['Outcome-based pricing', 'Pricing by result, feature or service level instead of effort']
      ],
      pitfalls: [
        'A big-bang rebuild with nobody who knows what the old system does.',
        'Customising a SaaS package until it is as hard to change as the old system.',
        'Using AI to cut effort while still selling by the person-month.'
      ],
      uses: [
        'A modernisation roadmap: split the core, move piece by piece.',
        'A co-development contract that trains the client’s team.',
        'Pricing a release as a fixed fee with AI-assisted delivery inside.'
      ],
      interview: [
        { q: 'Which modernisation option would you choose for a stable COBOL batch system?', a: 'Often rehost or replatform first to cut cost and risk, then refactor the parts that change often; it depends on the system.' },
        { q: 'Why is AI a threat to the person-month business model?', a: 'If the same work needs fewer person-months, effort-based revenue falls even though the client gets the same value; pricing must move to outcomes.' }
      ]
    }
  });
})();
