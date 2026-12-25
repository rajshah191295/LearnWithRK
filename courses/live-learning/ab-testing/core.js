/* Experimentation & A/B Testing track: Foundations lessons (level 'core').
 * Why experiment · hypotheses and metrics · randomisation units and hashing.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with match()).
 * Every step paints its full end state: vis() lists what is visible at step k and state() sets every value,
 * so jumping lands on the same picture as playback. Every class and id starts with abx- (CSS: core.css).
 * People, companies and figures are fictional examples (Komorebi Market is an invented online grocer). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var pc = function (v, d) { return (100 * v).toFixed(d === undefined ? 1 : d) + '%'; };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* match(lines, text...) -> indexes of the code lines that contain each text (code is never translated) */
  var match = function (lines) {
    var out = [];
    for (var i = 1; i < arguments.length; i++) {
      var k = -1;
      for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[i]) >= 0) { k = j; break; }
      if (k < 0) throw new Error('abx: code line not found: ' + arguments[i]);
      out.push(k);
    }
    return out;
  };
  /* spec: [from, to, ids] with `to` exclusive -> ids visible at step k */
  var vis = function (k, spec) {
    var on = [];
    spec.forEach(function (s) { if (k >= s[0] && k < s[1]) on = on.concat(Array.isArray(s[2]) ? s[2] : s[2].split(' ')); });
    return on;
  };
  var allOf = function (spec) {
    var all = [];
    spec.forEach(function (s) { (Array.isArray(s[2]) ? s[2] : s[2].split(' ')).forEach(function (id) { if (all.indexOf(id) < 0) all.push(id); }); });
    return all;
  };
  var steps = function (o) {
    var all = allOf(o.spec);
    return o.says.map(function (say, k) {
      return {
        line: o.lines[k], say: say, wait: (o.waits && o.waits[k]) || 3600,
        run: function (a) {
          var on = vis(k, o.spec);
          var off = all.filter(function (id) { return on.indexOf(id) < 0; });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          if (o.state) o.state(a, k);
        }
      };
    });
  };
  /* vertical bars: items = [[caption, tone], ...]; bar k has ids pre+k+'f' (fill) and pre+k+'v' (value) */
  var vbars = function (pre, items, h) {
    return '<div class="abx-vbs" style="height:' + h + 'px">' + items.map(function (it, k) {
      return '<div class="abx-vb ' + it[1] + '"><b class="abx-vv" id="' + pre + k + 'v">–</b>' +
        '<span class="abx-vt"><i id="' + pre + k + 'f"></i></span><small class="abx-vc">' + it[0] + '</small></div>';
    }).join('') + '</div>';
  };
  var bar = function (a, id, frac, txt) {
    a.css(id + 'f', 'height', (100 * Math.max(0, Math.min(1, frac))).toFixed(1) + '%');
    a.text(id + 'v', txt);
  };

  var S = [];

  /* ======================= 1. Why experiment ======================= */
  var W_NOV = 0.040, W_DEC = 0.046, W_TAP = 0.090, W_NOTAP = 0.038, W_CTL = 0.045, W_TRT = 0.046;
  var W_ARMS = 'BBAABBBBBAABBBABAAAAABABAAABBABAAABABBAB';      /* one example coin-flip draw for 40 users */
  var W_LOYAL = [9, 10, 11, 12, 13, 18, 20, 24, 34, 36];
  var W_NB = W_ARMS.split('').filter(function (c) { return c === 'B'; }).length;
  var W_LB = W_LOYAL.filter(function (i) { return W_ARMS[i] === 'B'; }).length;
  var W_LIFT = W_DEC / W_NOV - 1, W_EFF = W_TRT - W_CTL, W_SEAS = W_CTL - W_NOV;
  if (W_ARMS.length !== 40 || W_NB !== 20 || W_LB !== 5 || Math.round(W_LIFT * 100) !== 15 ||
    Math.round(W_EFF * 1000) !== 1 || Math.round(W_SEAS * 1000) !== 5 || Math.abs(W_SEAS + W_EFF - (W_DEC - W_NOV)) > 1e-12) throw new Error('why-experiment: data');
  var W_MAX = 0.06;
  var wDots = W_ARMS.split('').map(function (c, i) { return 'abx-w-d' + i; });
  var W_CODE = [
    '# Komorebi Market · one-tap reorder · example data',
    'NOV, DEC = 0.040, 0.046            # before / after launch',
    'print(f"naive lift {DEC / NOV - 1:.0%}")   # 15%',
    'TAPPED, NOT_TAPPED = 0.090, 0.038  # users chose to tap',
    '# loyal users tap more AND buy more: self-selection',
    'import random',
    'users = list(range(40))',
    'arms = ["A"] * 20 + ["B"] * 20',
    'random.shuffle(arms)               # the coin decides',
    'group = dict(zip(users, arms))     # one draw is on stage',
    'CONTROL, TREAT = 0.045, 0.046      # same weeks, same sale',
    'effect = TREAT - CONTROL           # 0.001 = 0.1 points',
    'season = CONTROL - NOV             # 0.005 = 0.5 points',
    'print(round(effect, 3), round(season, 3))'
  ];
  var wSpec = [
    [0, 6, 'abx-w-rl abx-w-ba'], [1, 2, 'abx-w-sea'], [2, 6, 'abx-w-self'],
    [3, 9, ['abx-w-rr', 'abx-w-grid']], [4, 9, 'abx-w-leg'], [5, 9, 'abx-w-bal'],
    [6, 9, 'abx-w-rl abx-w-res'], [7, 9, 'abx-w-wf'], [8, 9, 'abx-w-moral']
  ];
  S.push({
    level: 'core', id: 'why-experiment', title: 'Why Experiment?', pillar: 'Causality', file: 'why_test.py',
    tag: 'Before/after numbers and “users who used it” comparisons mix your change with everything else. A <b>randomised</b> control group, run at the <b>same time</b>, isolates the effect.',
    code: W_CODE.join('\n'),
    html: svg() +
      I('abx-w-rl', 20, 10, '<span class="region-l">Komorebi · conversion</span>', { w: 370, h: 362, cls: 'region hidden' }) +
      I('abx-w-ba', 70, 44, vbars('abx-w-ba', [['November', 'gray'], ['December', 'blue']], 200), { w: 280, h: 200, cls: 'hidden' }) +
      I('abx-w-res', 70, 44, vbars('abx-w-rs', [['Control (A)', 'gray'], ['Treatment (B)', 'green']], 200), { w: 280, h: 200, cls: 'hidden' }) +
      I('abx-w-sea', 36, 256, 'November → December also changed: <span class="abx-chips"><span class="chip amber">year-end sale</span><span class="chip amber">ads</span><span class="chip amber">prices</span><span class="chip blue">the button</span></span>', { w: 338, cls: 'abx-note amber hidden' }) +
      I('abx-w-self', 36, 256, '<div class="field"><i>Tapped the button</i><b>9.0%</b></div><div class="field"><i>Never tapped</i><b>3.8%</b></div>' +
        '<div class="abx-small">Loyal users tap more <b>and</b> buy more anyway.</div>', { w: 338, cls: 'card purple hidden' }) +
      I('abx-w-wf', 36, 256, '<div class="abx-wf"><span class="abx-wf0">Nov 4.0%</span><span class="abx-wf1">+0.5 season</span><span class="abx-wf2">+0.1</span></div>' +
        '<div class="abx-small">Only the last <b>0.1 points</b> belong to the button.</div>', { w: 338, cls: 'abx-note green hidden' }) +
      I('abx-w-rr', 410, 10, '<span class="region-l">40 December visitors</span>', { w: 370, h: 362, cls: 'region hidden' }) +
      I('abx-w-grid', 450, 48, wDots.map(function (id, i) {
        return '<i class="abx-dot' + (W_LOYAL.indexOf(i) >= 0 ? ' abx-loyal' : '') + '" id="' + id + '"></i>';
      }).join(''), { w: 300, h: 180, cls: 'abx-grid hidden' }) +
      I('abx-w-leg', 430, 236, '<span class="chip gray">A · no button</span><span class="chip green">B · button</span><span class="chip amber">ring = loyal</span>', { w: 340, cls: 'abx-chips hidden' }) +
      I('abx-w-bal', 430, 294, '<div class="field"><i>Loyal users in A</i><b>5 of 20</b></div><div class="field"><i>Loyal users in B</i><b>5 of 20</b></div>', { w: 330, cls: 'card blue hidden' }) +
      moral('abx-w-moral', 398, 'Compare groups chosen by chance, at the same time'),
    steps: steps({
      spec: wSpec,
      lines: [match(W_CODE, 'NOV, DEC', 'naive lift'), match(W_CODE, 'NOV, DEC'), match(W_CODE, 'TAPPED', 'self-selection'),
        match(W_CODE, 'users = list'), match(W_CODE, 'arms =', 'shuffle', 'group ='), match(W_CODE, 'group ='),
        match(W_CODE, 'CONTROL, TREAT', 'effect ='), match(W_CODE, 'season =', 'print(round'), match(W_CODE, 'effect =')],
      says: [
        'Komorebi Market launched a <b>one-tap reorder</b> button on 1 December. Conversion rose from <b>4.0%</b> to <b>4.6%</b>, and the team celebrates a 15% lift.',
        'But December has the <b>year-end sale</b>. Between two months, everything changes: season, ads, prices. A before/after number mixes all of it with the button.',
        'Another tempting view: users who <b>tapped</b> the button convert at 9.0%, the rest at 3.8%. But loyal users tap more and buy more anyway. That is <b>self-selection</b>.',
        'An experiment fixes both problems. Take the people who visit in December…',
        '…and let a <b>coin</b> decide: half see the button (B, treatment), half do not (A, control). Same weeks, same sale, same ads.',
        'Because chance decides, the groups are alike on average. Here <b>5 of 20</b> loyal users landed in each. Device, region and habits balance the same way.',
        'Now the result: control <b>4.5%</b>, treatment <b>4.6%</b>. The button adds about <b>0.1 points</b>, not 0.6.',
        'The other 0.5 points came from the season. Without a control group, the button would have taken the credit for the sale.',
        'Randomise, run both versions side by side, and compare. That is the whole idea.'
      ],
      state: function (a, k) {
        bar(a, 'abx-w-ba0', W_NOV / W_MAX, pc(W_NOV));
        bar(a, 'abx-w-ba1', W_DEC / W_MAX, pc(W_DEC));
        bar(a, 'abx-w-rs0', W_CTL / W_MAX, pc(W_CTL));
        bar(a, 'abx-w-rs1', W_TRT / W_MAX, pc(W_TRT));
        wDots.forEach(function (id, i) { tone(a, id, k >= 4 ? (W_ARMS[i] === 'B' ? 'green' : 'gray') : 'gray'); });
        a.rm(wDots, 'dim');
        if (k === 5) W_ARMS.split('').forEach(function (c, i) { if (W_LOYAL.indexOf(i) < 0) a.add(wDots[i], 'dim'); });
        if (k === 1) a.flash('abx-w-ba');
        if (k === 6) a.flash('abx-w-res');
      }
    })
  });

  /* ======================= 2. Hypotheses and metrics ======================= */
  var H_A = { opv: 0.0500, basket: 4200, profit: 600 }, H_B = { opv: 0.0516, basket: 3948, profit: 571 };
  var H_LIFT = H_B.opv / H_A.opv - 1, H_BASK = H_B.basket / H_A.basket - 1;
  var H_PPVA = H_A.opv * H_A.profit, H_PPVB = H_B.opv * H_B.profit, H_GUARD = H_PPVB / H_PPVA - 1;
  var H_MIN = 0.02, H_GMIN = -0.005, H_SHIP = H_LIFT >= H_MIN && H_GUARD >= H_GMIN;
  if (pc(H_LIFT) !== '3.2%' || pc(H_BASK) !== '-6.0%' || pc(H_GUARD) !== '-1.8%' || H_PPVA.toFixed(2) !== '30.00' ||
    H_PPVB.toFixed(2) !== '29.46' || H_SHIP) throw new Error('hypothesis-metrics: data');
  var H_CODE = [
    'PLAN = {',
    '    "hypothesis": "free delivery from ¥3,000 -> more orders",',
    '    "primary": "orders_per_visitor",',
    '    "secondary": ["basket_yen", "carts_3k_to_4k"],',
    '    "guardrails": {"profit_per_visitor": -0.005,',
    '                   "p95_load_seconds": 0.0},',
    '    "ship_if": {"primary_min": 0.02},',
    '}',
    'A = {"opv": 0.0500, "basket": 4200, "profit": 600}',
    'B = {"opv": 0.0516, "basket": 3948, "profit": 571}',
    'lift = B["opv"] / A["opv"] - 1              # +3.2%',
    'basket = B["basket"] / A["basket"] - 1      # -6.0%',
    'ppv_a = A["opv"] * A["profit"]              # ¥30.00',
    'ppv_b = B["opv"] * B["profit"]              # ¥29.46',
    'guard = ppv_b / ppv_a - 1                   # -1.8%',
    'ship = (lift >= PLAN["ship_if"]["primary_min"]',
    '        and guard >= PLAN["guardrails"]["profit_per_visitor"])',
    'print(f"{lift:+.1%} {basket:+.1%} {guard:+.1%} ship={ship}")'
  ];
  var hRows = ['abx-h-r0', 'abx-h-r1', 'abx-h-r2', 'abx-h-r3'];
  var hRow = function (id, y, label, kind, val, t) {
    return I(id, 410, y, '<span class="abx-hk">' + kind + '</span><span class="abx-hl">' + label + '</span><b class="abx-hv">' + val + '</b>', { w: 370, h: 40, cls: 'abx-row ' + t + ' hidden' });
  };
  S.push({
    level: 'core', id: 'hypothesis-metrics', title: 'Hypotheses, Metrics & Guardrails', pillar: 'Design', file: 'test_plan.py',
    tag: 'Write the <b>hypothesis</b>, the one <b>primary</b> metric, the <b>guardrails</b> and the decision rule <b>before</b> the data arrives. Then a result can only be read one way.',
    code: H_CODE.join('\n'),
    html: svg() +
      I('abx-h-hyp', 20, 10, '<div class="hd">Hypothesis</div>' +
        '<div class="abx-hyp" id="abx-h-y0"><i>We saw</i> many carts stop between ¥3,000 and ¥4,000</div>' +
        '<div class="abx-hyp" id="abx-h-y1"><i>We change</i> free delivery from ¥4,000 to ¥3,000</div>' +
        '<div class="abx-hyp" id="abx-h-y2"><i>We expect</i> more orders per visitor</div>' +
        '<div class="abx-hyp" id="abx-h-y3"><i>Measured by</i> orders ÷ visitors, 14 days</div>', { w: 370, cls: 'card blue hidden' }) +
      I('abx-h-pri', 20, 220, '<span class="abx-hk">Primary</span> Orders per visitor', { w: 370, cls: 'abx-row green hidden' }) +
      I('abx-h-sec', 20, 262, '<span class="abx-hk">Secondary</span> Basket size · carts ¥3,000–4,000', { w: 370, cls: 'abx-row blue hidden' }) +
      I('abx-h-grd', 20, 304, '<span class="abx-hk">Guardrails</span> Profit per visitor · page speed · complaints', { w: 370, cls: 'abx-row amber hidden' }) +
      I('abx-h-rule', 410, 10, '<div class="hd">Decision rule (written first)</div><div class="abx-small">Ship if orders per visitor rise <b>≥ 2%</b> and no guardrail falls more than <b>0.5%</b>.</div>', { w: 370, cls: 'card purple hidden' }) +
      hRow('abx-h-r0', 112, 'Orders per visitor', 'Primary', '+' + pc(H_LIFT), 'green') +
      hRow('abx-h-r1', 158, 'Basket size', 'Secondary', '−' + pc(-H_BASK), 'blue') +
      hRow('abx-h-r2', 204, 'Profit per visitor', 'Guardrail', '−' + pc(-H_GUARD), 'red') +
      hRow('abx-h-r3', 250, 'Page load (p95)', 'Guardrail', '±0 ms', 'green') +
      I('abx-h-vd', 410, 300, '<b>Do not ship.</b> Next: test a ¥3,500 threshold.', { w: 370, cls: 'abx-note red hidden' }) +
      moral('abx-h-moral', 398, 'One primary metric decides; any guardrail can veto'),
    steps: steps({
      spec: [
        [0, 10, 'abx-h-hyp'], [2, 10, 'abx-h-pri'], [3, 10, 'abx-h-sec'], [4, 10, 'abx-h-grd'], [5, 10, 'abx-h-rule'],
        [6, 10, 'abx-h-r0'], [7, 10, 'abx-h-r1 abx-h-r2 abx-h-r3'], [8, 10, 'abx-h-vd'], [9, 10, 'abx-h-moral']
      ],
      lines: [match(H_CODE, '"hypothesis"'), match(H_CODE, '"hypothesis"'), match(H_CODE, '"primary"'), match(H_CODE, '"secondary"'),
        match(H_CODE, '"guardrails"', 'p95_load'), match(H_CODE, '"ship_if"'), match(H_CODE, 'A = {', 'B = {', 'lift ='),
        match(H_CODE, 'basket =', 'ppv_a', 'ppv_b', 'guard ='), match(H_CODE, 'ship = (', 'and guard', 'print(f'), match(H_CODE, 'ship = (')],
      says: [
        'A test starts with a <b>hypothesis</b>, not a feature request. Komorebi wants to lower its free-delivery threshold from ¥4,000 to ¥3,000.',
        'Write it in four parts: what you saw, what you change, what you expect, and <b>how you will measure it</b>. If you cannot fill in the last line, you are not ready.',
        'Pick <b>one primary metric</b>: the number that decides. Here, orders per visitor. Only one, so nobody can pick a winner after the fact.',
        '<b>Secondary</b> metrics explain <b>why</b> the primary moved: basket size, and how many carts sit between ¥3,000 and ¥4,000.',
        '<b>Guardrails</b> protect what must not break: profit per visitor, page speed, complaints. A primary win that breaks a guardrail is not a win.',
        'Write the <b>decision rule</b> before any data: ship if orders per visitor rise at least 2% and no guardrail falls more than 0.5%.',
        'Two weeks later: orders per visitor <b>+3.2%</b>. The primary metric clears its 2% bar.',
        'But baskets shrank <b>6.0%</b> and profit per visitor fell <b>1.8%</b>: the lower threshold gives away more in delivery than it brings in.',
        'The rule says <b>do not ship</b>, and nobody has to argue about it. The team learned something real and tests ¥3,500 next.',
        'Hypothesis, one primary metric, guardrails, a rule written first: four lines that prevent most bad decisions.'
      ],
      state: function (a, k) {
        ['abx-h-y0', 'abx-h-y1', 'abx-h-y2', 'abx-h-y3'].forEach(function (id, i) { if (k >= 1 || i < 2) a.rm(id, 'dim'); else a.add(id, 'dim'); });
        if (k === 0) { a.add('abx-h-y0 abx-h-y2 abx-h-y3', 'dim'); a.rm('abx-h-y1', 'dim'); }
        a.rm(hRows.concat(['abx-h-grd']), 'glow');
        if (k === 7) { a.add('abx-h-r2', 'glow'); a.flash('abx-h-grd'); }
      }
    })
  });

  /* ======================= 3. Randomisation units and hashing ======================= */
  var fnv1a = function (text) {
    var h = 0x811c9dc5;
    for (var i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
    return h >>> 0;
  };
  var R_USERS = ['u101', 'u102', 'u103', 'u104', 'u105', 'u106', 'u107', 'u108'];
  var R_SALT1 = 'reorder-v1', R_SALT2 = 'coupon-v1';
  var R_B1 = R_USERS.map(function (u) { return fnv1a(R_SALT1 + ':' + u) % 100; });
  var R_B2 = R_USERS.map(function (u) { return fnv1a(R_SALT2 + ':' + u) % 100; });
  var R_BOTH = R_USERS.filter(function (u, i) { return R_B1[i] < 50 && R_B2[i] < 50; }).length;
  if (R_B1.join() !== '93,36,55,50,69,12,31,22' || R_B2.join() !== '14,95,76,57,38,19,0,81' || R_BOTH !== 2 ||
    R_B1.filter(function (b) { return b < 50; }).length !== 4 || R_B2.filter(function (b) { return b < 50; }).length !== 4) throw new Error('randomisation-units: data');
  var R_CODE = [
    'def fnv1a(text):                  # 32-bit FNV-1a hash',
    '    h = 0x811C9DC5',
    '    for byte in text.encode():',
    '        h = ((h ^ byte) * 0x01000193) & 0xFFFFFFFF',
    '    return h',
    '',
    'def bucket(salt, user):           # 0..99, same every time',
    '    return fnv1a(f"{salt}:{user}") % 100',
    '',
    'def arm(salt, user):',
    '    return "B" if bucket(salt, user) < 50 else "A"',
    '',
    'USERS = ["u101", "u102", "u103", "u104",',
    '         "u105", "u106", "u107", "u108"]',
    'print([bucket("reorder-v1", u) for u in USERS])',
    '# [93, 36, 55, 50, 69, 12, 31, 22]',
    'print(arm("reorder-v1", "u103"))  # A, today and tomorrow',
    'print([bucket("coupon-v1", u) for u in USERS])',
    '# [14, 95, 76, 57, 38, 19, 0, 81]'
  ];
  var rCol = function (row, i) { return 'abx-r-' + row + i; };
  var rCols = function (row) { return R_USERS.map(function (u, i) { return rCol(row, i); }); };
  var R_UNITS = [
    ['User account', 'Same experience on every device; the default', 'green'],
    ['Device / cookie', 'Works logged out; one person may get both', 'blue'],
    ['Session', 'More units, but one person sees A, then B', 'amber'],
    ['Page view', 'Flicker; only for changes users cannot see', 'red'],
    ['Cluster (area, store)', 'When users affect each other; fewer units', 'purple']
  ];
  var rUnits = R_UNITS.map(function (u, i) { return 'abx-r-t' + i; });
  S.push({
    level: 'core', id: 'randomisation-units', title: 'Randomisation Units & Hashing', pillar: 'Assignment', file: 'assign.py',
    tag: 'Assign by a <b>hash</b> of salt + id: random-looking, but the same user always lands in the same arm. Pick the <b>unit</b> (user, session, cluster) on purpose, and analyse at that unit.',
    code: R_CODE.join('\n'),
    html: svg() +
      I('abx-r-pipe', 20, 12, '<span class="chip blue">"reorder-v1:u103"</span><span class="abx-arw">→</span><span class="chip gray">FNV-1a hash</span>' +
        '<span class="abx-arw">→</span><span class="chip gray">% 100 = 55</span><span class="abx-arw">→</span><span class="chip gray">55 ≥ 50 → A</span>', { w: 760, cls: 'abx-chips hidden' }) +
      I('abx-r-l1', 20, 66, 'Test 1 · salt <b>reorder-v1</b>', { cls: 'label hidden' }) +
      R_USERS.map(function (u, i) {
        return I(rCol('a', i), 20 + i * 95, 88, '<b class="abx-ru">' + u + '</b><span class="abx-rb" id="' + rCol('a', i) + 'b">–</span>', { w: 84, h: 62, cls: 'abx-ucard gray hidden' });
      }).join('') +
      I('abx-r-l2', 20, 170, 'Test 2 · salt <b>coupon-v1</b>', { cls: 'label hidden' }) +
      R_USERS.map(function (u, i) {
        return I(rCol('c', i), 20 + i * 95, 192, '<b class="abx-ru">' + u + '</b><span class="abx-rb" id="' + rCol('c', i) + 'b">–</span>', { w: 84, h: 62, cls: 'abx-ucard gray hidden' });
      }).join('') +
      I('abx-r-ret', 210, 268, 'u103 comes back tomorrow: same salt, same id → bucket 55 again → <b>A</b> again. No database lookup needed.', { w: 380, cls: 'abx-note blue hidden' }) +
      I('abx-r-ind', 20, 268, 'In test 1, B = u102 u106 u107 u108. In test 2, only <b>2 of those 4</b> are in B again: a new salt reshuffles everyone, so tests do not stack on the same people.', { w: 760, cls: 'abx-note green hidden' }) +
      R_UNITS.map(function (u, i) {
        return I(rUnits[i], 20, 66 + i * 50, '<span class="abx-hk">' + u[0] + '</span><span class="abx-hl">' + u[1] + '</span>', { w: 470, h: 42, cls: 'abx-row ' + u[2] + ' hidden' });
      }).join('') +
      I('abx-r-ses', 510, 66, '<div class="hd">Same person, two sessions</div><div class="field"><i>Monday</i><b>A</b></div><div class="field"><i>Tuesday</i><b>B</b></div>' +
        '<div class="abx-small">She learned the old page on Monday. Tuesday’s result is a mix of both versions.</div>', { w: 270, cls: 'card amber hidden' }) +
      I('abx-r-ana', 510, 66, '<div class="hd">Unit of analysis</div><div class="field"><i>Users randomised</i><b>1,000</b></div><div class="field"><i>Page views</i><b>9,000</b></div>' +
        '<div class="abx-small">The independent units are the <b>1,000 users</b>. Treat 9,000 page views as independent and the error bars come out far too narrow.</div>', { w: 270, cls: 'card red hidden' }) +
      moral('abx-r-moral', 398, 'Hash a stable id, and analyse the unit you randomised'),
    steps: steps({
      spec: [
        [0, 5, 'abx-r-pipe'], [1, 5, ['abx-r-l1'].concat(rCols('a'))], [3, 4, 'abx-r-ret'], [4, 5, ['abx-r-l2', 'abx-r-ind'].concat(rCols('c'))],
        [5, 9, rUnits], [6, 7, 'abx-r-ses'], [7, 9, 'abx-r-ana'], [8, 9, 'abx-r-moral']
      ],
      lines: [match(R_CODE, 'def fnv1a', 'h = 0x811C9DC5', 'for byte', 'h = ((h'), match(R_CODE, 'def bucket', 'return fnv1a', 'USERS = [', '"u105"', 'print([bucket("reorder', '# [93'),
        match(R_CODE, 'def arm', 'return "B"'), match(R_CODE, 'print(arm('), match(R_CODE, 'print([bucket("coupon', '# [14'),
        match(R_CODE, 'def arm'), match(R_CODE, 'def bucket'), match(R_CODE, 'return fnv1a'), match(R_CODE, 'def bucket', 'def arm')],
      says: [
        'Each visitor needs an arm, and three things must hold: the choice looks <b>random</b>, the same user always gets the <b>same</b> arm, and it is <b>fast</b>.',
        'Hash the text “salt:user id” into a number and keep the last two digits: a <b>bucket</b> from 0 to 99. Eight users, eight buckets.',
        'Buckets below 50 get B, the rest get A. This draw gives a 4–4 split; with thousands of users it settles near 50/50.',
        'The hash has no memory and needs none: the same input always gives the same bucket, so a returning user sees the <b>same version</b>.',
        'A new test uses a new <b>salt</b>. The buckets reshuffle, so the people in B for one test are not always in B for the next.',
        'Next decision: <b>what</b> do you randomise? The user account is the usual answer. Each choice trades consistency against the number of units.',
        'Randomise by <b>session</b> and one person can see A on Monday and B on Tuesday. What they learned on A leaks into B.',
        'Then analyse at the unit you randomised. 1,000 users who make 9,000 page views are still <b>1,000</b> independent units.',
        'A salted hash of a stable id, the right unit, the same unit in the analysis: the plumbing every result depends on.'
      ],
      state: function (a, k) {
        R_USERS.forEach(function (u, i) {
          a.text(rCol('a', i) + 'b', k >= 1 ? 'Bucket ' + R_B1[i] : '–');
          a.text(rCol('c', i) + 'b', 'Bucket ' + R_B2[i]);
          tone(a, rCol('a', i), k >= 2 ? (R_B1[i] < 50 ? 'green' : 'gray') : 'gray');
          tone(a, rCol('c', i), R_B2[i] < 50 ? 'green' : 'gray');
          a.rm(rCol('a', i), 'glow dim');
          if (k === 3) { if (i === 2) a.add(rCol('a', i), 'glow'); else a.add(rCol('a', i), 'dim'); }
          if (k === 4 && R_B1[i] < 50 && R_B2[i] < 50) { a.add(rCol('a', i), 'glow'); }
        });
        a.rm(rUnits, 'glow dim');
        if (k === 5) a.add(rUnits[0], 'glow');
        if (k === 6) { a.add(rUnits[2], 'glow'); rUnits.forEach(function (id, i) { if (i !== 2) a.add(id, 'dim'); }); }
        if (k === 7) { a.add(rUnits[0], 'glow'); rUnits.forEach(function (id, i) { if (i !== 0) a.add(id, 'dim'); }); }
      }
    })
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-experiment': {
      facts: [['Control group', 'Users who keep the current version, measured over the same period as treatment'],
        ['Treatment group', 'Users who get the change'],
        ['Confounder', 'Something that affects both who gets the change and the outcome (season, loyalty)'],
        ['Self-selection', 'People choose to use a feature, so users and non-users already differed'],
        ['Randomised controlled experiment', 'Chance assigns the change, so on average the groups differ only by the change']],
      pitfalls: ['Reading a before/after jump as the effect of a launch that coincided with a sale, a holiday or a campaign.',
        'Comparing feature users with non-users and calling the gap “impact”.',
        'Skipping a control group because “we will just watch the dashboard”.'],
      uses: ['Product teams test new screens, flows and prices on a share of traffic before a full launch.',
        'Marketing teams use holdout groups to measure what a campaign really adds.',
        'Platform teams roll out risky changes behind a flag and compare error rates with the old path.'],
      interview: [{ q: 'Conversion rose 15% after we launched a feature. Did the feature cause it?', a: 'Not necessarily. Season, campaigns and the mix of users also changed. Without a randomised control group running over the same period, the 15% mixes all of them; an experiment isolates the feature’s share.' },
        { q: 'Why does random assignment work?', a: 'Because chance, not the user or the team, decides who gets the change, every other factor, known or unknown, is balanced on average. The only systematic difference left is the change itself.' }]
    },
    'hypothesis-metrics': {
      facts: [['Hypothesis', 'What you saw, what you change, what you expect, how you measure it'],
        ['Primary metric', 'The one number that decides the test, fixed in advance'],
        ['Secondary metric', 'Helps explain why the primary moved; does not decide'],
        ['Guardrail metric', 'Must not get worse: profit, speed, errors, complaints, opt-outs'],
        ['OEC', 'Overall evaluation criterion: a single agreed metric (or weighted mix) that stands for long-term value']],
      pitfalls: ['Choosing the primary metric after looking at the results.',
        'A primary metric that is easy to move but not valuable (clicks instead of orders).',
        'No guardrails, so a “win” that hurts profit or speed ships.',
        'Vague hypotheses (“users will like it”) that no result can prove wrong.'],
      uses: ['A one-page experiment brief reviewed before launch.',
        'Standard guardrails (latency, errors, revenue) attached to every test by the platform.',
        'Decision tables agreed with stakeholders before the test starts.'],
      interview: [{ q: 'Why only one primary metric?', a: 'With several, at least one will move by chance, and people will pick the one that supports the story. One pre-chosen metric makes the decision honest; the rest explain or protect.' },
        { q: 'What makes a good guardrail?', a: 'Something the business or users cannot afford to lose, that the change could plausibly hurt, and that you can measure in the test window: profit per visitor, page speed, error rate, unsubscribes, complaints.' }]
    },
    'randomisation-units': {
      facts: [['Bucket', 'A number (e.g. 0–99) from a hash of salt + id; ranges of buckets map to arms'],
        ['Salt', 'A per-experiment string, so each test reshuffles users independently'],
        ['Deterministic assignment', 'Same id → same arm, without storing anything'],
        ['Randomisation unit', 'What gets assigned: user, device, session, page view or cluster'],
        ['Unit of analysis', 'What you compute metrics over; should match the randomisation unit or use a correction (delta method, clustered errors)']],
      pitfalls: ['Using Python’s built-in hash() for assignment: it changes between runs for strings.',
        'Reusing the same salt in many tests, so the same users are always in B together.',
        'Randomising by user but computing per-page-view statistics as if views were independent.',
        'Changing the split (10% → 50%) mid-test, which mixes users who joined at different times.'],
      uses: ['Feature-flag and experimentation platforms hash user ids to buckets.',
        'Logged-out sites randomise by cookie or device id and accept some cross-device mixing.',
        'Marketplaces and delivery services randomise by region or time slot when users interact.'],
      interview: [{ q: 'How would you assign users to arms without a database?', a: 'Hash a per-experiment salt plus the user id, take it modulo 100 for a bucket, and map bucket ranges to arms. It is deterministic, evenly spread and independent across experiments.' },
        { q: 'Why not randomise by page view to get more data?', a: 'One person would see both versions, which is confusing and contaminates the comparison, and page views from the same person are not independent, so naive error bars are too narrow.' }]
    }
  });
})();
