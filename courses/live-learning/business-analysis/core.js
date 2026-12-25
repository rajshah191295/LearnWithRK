/* Business Analysis & Requirements track: Foundations lessons (level 'core').
 * 1. What a business analyst does · 2. Stakeholder mapping · 3. Writing good requirements.
 * Stage is 800 x 450 px. Notes panel (lang: 'notes'); each step finds its note lines by a fixed key (notes().at),
 * so the Japanese copy stays aligned. Every step paints its full end state (stage().paint shows exactly the listed
 * items and draws exactly the listed wires), so a deep link or jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples. Every class and id starts with bza- (CSS: core.css). */
(function () {
  'use strict';
  /* ---------- helpers (the same block opens every level file) ---------- */
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var fmt = function (s) { var args = arguments; return String(s).replace(/\{(\d+)\}/g, function (m, k) { return args[+k + 1]; }); };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var check = function (ok, name) { if (!ok) throw new Error('bza-data-' + name); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="bza-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('bza-note-' + name + '-' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var stage = function (pre) {
    var items = [], wl = [];
    var full = function (s) { return (s || '').split(/\s+/).filter(Boolean).map(function (k) { return pre + k; }); };
    return {
      id: function (k) { return pre + k; },
      I: function (k, x, y, html, o) { o = o || {}; var c = Object.assign({}, o); c.cls = (o.cls || '') + ' hidden'; items.push(pre + k); return I(pre + k, x, y, html, c); },
      W: function (k, d, o) { wl.push(pre + k); return wire(pre + k, d, o || {}); },
      paint: function (a, on, won) {
        var keep = {}, shown = full(on);
        shown.forEach(function (k) { keep[k] = 1; });
        var off = items.filter(function (k) { return !keep[k]; });
        if (off.length) a.hide(off);
        if (shown.length) a.show(shown);
        var wk = {};
        full(won).forEach(function (k) { wk[k] = 1; });
        wl.forEach(function (k) { if (wk[k]) a.draw(k); else a.rm(k, 'drawn'); });
      },
      tone: function (a, k, t) { var i = full(k); a.rm(i, TONES); if (t) a.add(i, t); },
      mark: function (a, all, on, c) {
        var keep = {};
        full(on).forEach(function (k) { keep[k] = 1; });
        full(all).forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
      }
    };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var names = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var moral = function (X, text) { return X.I('moral', 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral bza-moral' }); };

  var S = [];

  /* ======================= 1. What a business analyst does ======================= */
  (function () {
    var X = stage('bza-r-');
    var N = notes('ba-role', [
      ['h1', '# What a business analyst does'],
      ['p1', 'Turns a vague request into a clear, testable need'],
      ['p2', 'Asks why until the real problem shows'],
      ['b1', ''],
      ['h2', '# Kobo Bakery (3 shops) · the request'],
      ['r1', 'Owner: “We need an app!”'],
      ['r2', 'Why? → customers complain about missing orders'],
      ['r3', 'Why? → paper phone orders get lost at the rush'],
      ['r4', 'Measured: 18 lost orders a week × ¥2,400'],
      ['b2', ''],
      ['h3', '# Problem → need → options'],
      ['n1', 'Need: take preorders reliably at peak times'],
      ['n2', 'Options: app · web form + order board · more staff'],
      ['n3', 'Pick by value, cost and risk, not by who asked'],
      ['b3', ''],
      ['h4', '# Five kinds of requirement'],
      ['t1', 'Business · stakeholder · solution (functional,'],
      ['t2', '  non-functional) · transition'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['m1', 'Start from the problem, not the requested solution']
    ]);
    /* lost orders per week, average order value (yen) */
    var LOST = 18, AVG = 2400, WEEK = LOST * AVG, YEAR = WEEK * 52;
    /* [option, cost in yen, how the cost falls] */
    var OPTS = [['Custom phone app', 3000000, 'one-off build'], ['Web order form + shared order board', 400000, 'one-off build'], ['Extra phone staff at peak', 1000000, 'every year']];
    var PAY_FORM = Math.ceil(OPTS[1][1] / WEEK), PAY_APP = Math.ceil(OPTS[0][1] / WEEK);
    check(WEEK === 43200 && YEAR === 2246400 && PAY_FORM === 10 && PAY_APP === 70, 'ba-role');
    /* the five requirement kinds, each with a Kobo Bakery example */
    var TYPES = [
      ['Business', 'Lost orders below 2 a week within 3 months', 'purple'],
      ['Stakeholder', 'Counter staff see every order on one screen', 'blue'],
      ['Functional', 'Customer picks a pickup time slot', 'green'],
      ['Non-functional', 'Order page loads in under 2 s on a phone', 'amber'],
      ['Transition', 'Import 40 regular customers before launch', 'gray']
    ];
    var html = svg(X.W('wb', 'M 244 300 L 296 300') + X.W('wd', 'M 504 300 L 556 300')) +
      X.I('mika', 26, 40, '<i></i>Mika<br><small>owner</small>', { w: 90, cls: 'bza-who purple' }) +
      X.I('req', 120, 46, '<b>“We need an app!”</b><small>a solution, not yet a problem</small>', { w: 240, cls: 'bza-box bza-bubble purple' }) +
      X.I('w1', 390, 30, '<b>Why?</b> Customers complain about wrong or missing orders.', { w: 384, cls: 'bza-box gray' }) +
      X.I('w2', 390, 96, '<b>Why?</b> At the 7–9 a.m. rush, phone orders go on scraps of paper and get lost.', { w: 384, cls: 'bza-box gray' }) +
      X.I('root', 390, 176, fmt('Root problem: <b>{0} lost orders a week</b>', LOST), { w: 384, cls: 'bza-box red' }) +
      X.I('cost', 26, 150, fmt('<div class="bza-big">{0} a week<small>{1} orders × {2} average · {3} a year</small></div>', yen(WEEK), LOST, yen(AVG), yen(YEAR)), { w: 340, cls: 'bza-box amber' }) +
      X.I('need', 26, 236, '<b>Need:</b> take preorders reliably at peak times. This is the problem to solve, before any solution.', { w: 748, cls: 'bza-box blue' }) +
      OPTS.map(function (o, k) {
        return X.I('o' + k, 26 + k * 252, 300, '<b>' + o[0] + '</b>' + fmt('<small>{0} · {1}</small>', yen(o[1]), o[2]), { w: 244, cls: 'bza-box gray' });
      }).join('') +
      X.I('pay', 278, 370, fmt('pays back in about {0} weeks (the app: {1})', PAY_FORM, PAY_APP), { w: 244, cls: 'bza-tag green' }) +
      X.I('th', 20, 22, 'Five kinds of requirement (as grouped in the IIBA BABOK Guide)', { w: 760, cls: 'bza-cap' }) +
      TYPES.map(function (t, k) {
        return X.I('t' + k, 20 + k * 154, 54, hd(t[0]) + t[1], { w: 146, h: 150, cls: 'bza-box ' + t[2] });
      }).join('') +
      X.I('biz', 40, 270, '<b>Business</b><small>goals, problems, money</small>', { w: 200, cls: 'bza-box bza-ctr purple' }) +
      X.I('ba', 300, 262, '<b>Business analyst</b><small>asks, models, writes, checks</small>', { w: 200, cls: 'bza-box bza-ctr bza-on blue' }) +
      X.I('dev', 560, 270, '<b>Delivery team</b><small>designs, builds, tests</small>', { w: 200, cls: 'bza-box bza-ctr green' }) +
      moral(X, 'Start from the problem, not the requested solution');
    var A = 'mika req', B = A + ' w1 w2 root', C = B + ' cost', D = C + ' need';
    var OP = D + ' ' + names('o', 3);
    var TY = 'th ' + names('t', 5);
    S.push({
      level: 'core', id: 'ba-role', title: 'What a Business Analyst Does', pillar: 'Role', file: 'ba-role.md',
      tag: 'A business analyst turns a vague request into a <b>clear, testable need</b>, by finding the problem behind it.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'p1', 'r1'), say: 'A request like <b>“We need an app”</b> is usually a solution in disguise. The analyst’s first job is to find the problem behind it.', run: function (a) {
          X.paint(a, A); a.flash(X.id('req'));
        }, wait: 3600 },
        { line: N.at('p2', 'r2', 'r3'), say: 'So the analyst asks <b>why</b>, then why again. Each answer gets closer to the real cause: paper notes at the morning rush.', run: function (a) {
          X.paint(a, A + ' w1 w2');
        }, wait: 3800 },
        { line: N.at('r3'), say: 'The <b>root problem</b> is now clear and countable: 18 orders a week are lost.', run: function (a) {
          X.paint(a, B); a.flash(X.id('root'));
        }, wait: 3200 },
        { line: N.at('r4'), say: 'Put a number on it: 18 × ¥2,400 = <b>¥43,200 a week</b>, over ¥2.2 million a year. Now the problem has a value.', run: function (a) {
          X.paint(a, C); a.flash(X.id('cost'));
        }, wait: 3800 },
        { line: N.at('h3', 'n1'), say: 'Write the <b>need</b> without naming a solution. That keeps every option open.', run: function (a) {
          X.paint(a, D); a.flash(X.id('need'));
        }, wait: 3400 },
        { line: N.at('n2'), say: 'Now compare <b>options</b>. The app is only one of them, and the most expensive.', run: function (a) {
          X.paint(a, OP); X.mark(a, names('o', 3), '', 'bza-on'); X.mark(a, names('o', 3), '', 'bza-dim'); X.tone(a, 'o1', 'gray');
        }, wait: 3600 },
        { line: N.at('n3'), say: 'The web form costs ¥400,000 and pays back in about <b>10 weeks</b>. The app would take 70 weeks, more than a year.', run: function (a) {
          X.paint(a, OP + ' pay'); X.mark(a, names('o', 3), 'o1', 'bza-on'); X.mark(a, names('o', 3), 'o0 o2', 'bza-dim'); X.tone(a, 'o1', 'green');
        }, wait: 4000 },
        { line: N.at('h4', 't1', 't2'), say: 'Requirements come in <b>five kinds</b>: business goals, stakeholder needs, functional and non-functional solution requirements, and what the switch-over needs.', run: function (a) {
          X.paint(a, TY);
        }, wait: 4200 },
        { line: N.at('h5', 'm1'), say: 'The analyst is the <b>bridge</b>: from business problems to a delivery team that can build the right thing.', run: function (a) {
          X.paint(a, TY + ' biz ba dev moral', 'wb wd');
          a.send(X.id('biz'), X.id('ba'), 'the need');
          a.later(700, function () { a.send(X.id('ba'), X.id('dev'), 'the requirements'); });
        }, wait: 4200 }
      ]
    });
  })();

  /* ======================= 2. Stakeholder mapping ======================= */
  (function () {
    var X = stage('bza-s-');
    var N = notes('stakeholders', [
      ['h1', '# Who are the stakeholders?'],
      ['q1', 'Who is affected? Who decides? Who can block it?'],
      ['b1', ''],
      ['h2', '# Power / interest grid (score 1–10)'],
      ['g1', 'High power, high interest → manage closely'],
      ['g2', 'High power, low interest → keep satisfied'],
      ['g3', 'Low power, high interest → keep informed'],
      ['g4', 'Low power, low interest → monitor'],
      ['b2', ''],
      ['h3', '# Watch for'],
      ['w1', 'Daily users: low power, but they make or break it'],
      ['w2', 'Quiet regulators: one rule can block launch'],
      ['b3', ''],
      ['h4', '# Engagement plan + RACI'],
      ['e1', 'How often, which channel, who owns the contact'],
      ['e2', 'R does the work · A signs off (only one)'],
      ['e3', 'C is asked before · I is told after'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['m1', 'Map who is affected before writing requirements']
    ]);
    /* [name, power, interest, tone] */
    var SH = [
      ['Owner (Mika)', 9, 9, 'purple'],
      ['Shop managers', 7, 8, 'blue'],
      ['City health office', 8, 2, 'red'],
      ['Counter staff', 3, 9, 'green'],
      ['Regular customers', 2, 7, 'amber'],
      ['Web agency', 4, 6, 'gray'],
      ['Accountant', 4, 2, 'gray']
    ];
    var HI = 5;
    var quad = function (s) { return s[1] > HI ? (s[2] > HI ? 0 : 1) : (s[2] > HI ? 2 : 3); };
    var COUNT = [0, 1, 2, 3].map(function (q) { return SH.filter(function (s) { return quad(s) === q; }).length; });
    check(COUNT.join() === '2,1,3,1' && SH.length === 7, 'stakeholders');
    /* grid: x = interest, y = power */
    var GX = 60, GY = 40, GW = 360, GH = 340;
    var px = function (v) { return GX + v * GW / 10; }, py = function (v) { return GY + GH - v * GH / 10; };
    var DOT = SH.map(function (s) { return { x: Math.round(px(s[2]) - 7), y: Math.round(py(s[1]) - 9) }; });
    var LIST = SH.map(function (s, k) { return { x: 548, y: 64 + k * 34 }; });
    var QD = [
      ['Manage closely', 'work with them every week', 240, 40, 'purple', ' bza-bot'],
      ['Keep satisfied', 'short, regular updates', 60, 40, 'red', ' bza-bot'],
      ['Keep informed', 'demos, newsletters', 240, 210, 'green', ' bza-bot'],
      ['Monitor', 'check now and then', 60, 210, 'gray', ' bza-bot']
    ];
    var DOTS = names('d', SH.length);
    var html =
      QD.map(function (q, k) { return X.I('q' + k, q[2], q[3], q[0] + '<small>' + q[1] + '</small>', { w: 180, h: 170, cls: 'bza-quad ' + q[4] + q[5] }); }).join('') +
      X.I('ax', GX, GY + GH, '', { w: GW, h: 2, cls: 'bza-axis bza-h' }) +
      X.I('ay', GX, GY, '', { w: 2, h: GH, cls: 'bza-axis bza-v' }) +
      X.I('axl', 300, 388, 'Interest →', { cls: 'bza-axl' }) +
      X.I('ayl', 8, 18, '↑ Power', { cls: 'bza-axl' }) +
      X.I('lh', 540, 22, 'Who is affected? Who decides? Who can block it?', { w: 240, cls: 'bza-cap' }) +
      SH.map(function (s, k) { return X.I('d' + k, LIST[k].x, LIST[k].y, '<i></i>' + s[0], { h: 18, cls: 'bza-dot ' + s[3] }); }).join('') +
      X.I('side', 520, 30, '', { w: 262, cls: 'bza-box blue' }) +
      moral(X, 'Map who is affected before writing requirements');
    var toList = function (a) { SH.forEach(function (s, k) { a.move(X.id('d' + k), LIST[k].x, LIST[k].y); }); };
    var toGrid = function (a) { SH.forEach(function (s, k) { a.move(X.id('d' + k), DOT[k].x, DOT[k].y); }); };
    var GRID = 'ax ay axl ayl ' + DOTS;
    var QS = names('q', 4);
    var side = function (a, h) { a.text(X.id('side'), h); };
    var hot = function (a, on) { X.mark(a, DOTS, on, 'bza-hot'); };
    S.push({
      level: 'core', id: 'stakeholders', title: 'Finding and Mapping Stakeholders', pillar: 'Stakeholders', file: 'stakeholders.md',
      tag: 'Place every stakeholder on a <b>power / interest grid</b>, then plan how to work with each group.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'q1'), say: 'A <b>stakeholder</b> is anyone affected by the change, or able to shape or block it. First, list them all.', run: function (a) {
          X.paint(a, 'lh ' + DOTS); toList(a); hot(a, '');
        }, wait: 3600 },
        { line: N.at('h2'), say: 'Draw two axes: <b>power</b> (can they decide or block?) and <b>interest</b> (how much does it change their day?).', run: function (a) {
          X.paint(a, 'lh ax ay axl ayl ' + DOTS); toList(a); hot(a, '');
        }, wait: 3400 },
        { line: N.at('h2'), say: 'Score each one from 1 to 10 and place them. The owner scores <b>9 and 9</b>; the accountant only 4 and 2.', run: function (a) {
          X.paint(a, GRID + ' side'); toGrid(a); hot(a, '');
          side(a, hd('Scores') + SH.map(function (s) { return li(fmt('{0}: power {1}, interest {2}', s[0], s[1], s[2])); }).slice(0, 3).join('') + li('…and four more'));
        }, wait: 3800 },
        { line: N.at('g1', 'g2', 'g3', 'g4'), say: 'The halves split the grid into <b>four groups</b>, each needing a different kind of contact.', run: function (a) {
          X.paint(a, GRID + ' side ' + QS); toGrid(a); hot(a, '');
          side(a, hd('Group sizes') + QD.map(function (q, k) { return li(fmt('{0}: <b>{1}</b>', q[0], COUNT[k])); }).join(''));
        }, wait: 3800 },
        { line: N.at('h3', 'w1'), say: '<b>Counter staff</b> have little power but use the system all day. Leave them out and it fails at the counter.', run: function (a) {
          X.paint(a, GRID + ' side ' + QS); toGrid(a); hot(a, 'd3');
          side(a, hd('Watch: counter staff') + li('Power 3, interest 9') + li('Invite them to interviews and every demo.', 'bza-ok'));
        }, wait: 3800 },
        { line: N.at('w2'), say: 'The <b>city health office</b> barely cares about the project, yet one allergen-labelling rule could stop the launch.', run: function (a) {
          X.paint(a, GRID + ' side ' + QS); toGrid(a); hot(a, 'd2');
          side(a, hd('Watch: health office') + li('Power 8, interest 2') + li('Check the labelling rules early. Keep the contact short.', 'bza-ok'));
        }, wait: 3800 },
        { line: N.at('h4', 'e1'), say: 'Turn the grid into an <b>engagement plan</b>: how often, which channel, and who owns each contact.', run: function (a) {
          X.paint(a, GRID + ' side ' + QS); toGrid(a); hot(a, '');
          side(a, hd('Engagement plan') + li('<b>Owner, managers:</b> weekly meeting') + li('<b>Health office:</b> one check before design') +
            li('<b>Staff, customers, agency:</b> demo each month') + li('<b>Accountant:</b> copy of the monthly report'));
        }, wait: 4000 },
        { line: N.at('e2', 'e3'), say: 'For each decision, a <b>RACI</b> line says who does the work, who signs off, who is asked and who is told.', run: function (a) {
          X.paint(a, GRID + ' side ' + QS); toGrid(a); hot(a, 'd0');
          side(a, hd('RACI · approve the requirements') + li('<b>R</b> business analyst') + li('<b>A</b> owner (Mika), only one') +
            li('<b>C</b> shop managers') + li('<b>I</b> counter staff, web agency'));
        }, wait: 4000 },
        { line: N.at('h5', 'm1'), say: 'Missing a stakeholder means <b>missing requirements</b>. Map them first, and update the map as the project moves.', run: function (a) {
          X.paint(a, GRID + ' side moral ' + QS); toGrid(a); hot(a, '');
          side(a, hd('Group sizes') + QD.map(function (q, k) { return li(fmt('{0}: <b>{1}</b>', q[0], COUNT[k])); }).join(''));
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Writing good requirements ======================= */
  (function () {
    var X = stage('bza-g-');
    var N = notes('good-requirements', [
      ['h1', '# Functional or non-functional?'],
      ['f1', 'Functional: what the system does'],
      ['f2', 'Non-functional: how well (speed, security, ease)'],
      ['b1', ''],
      ['h2', '# A weak requirement'],
      ['x1', '“The system should be fast and easy to use.”'],
      ['b2', ''],
      ['h3', '# Quality check'],
      ['c1', 'Clear · testable · necessary · feasible · single'],
      ['b3', ''],
      ['h4', '# Rewritten'],
      ['g1', '95% of order pages load in under 2 s on 4G'],
      ['g2', 'A first-time customer orders in under 3 min'],
      ['t1', 'Test: 193 of 200 loads under 2 s = 96.5% → pass'],
      ['b4', ''],
      ['h5', '# Agreed words'],
      ['k1', 'must = mandatory · should = wanted · may = optional'],
      ['b5', ''],
      ['h6', '# Takeaway'],
      ['m1', 'If you cannot test it, it is not a requirement yet']
    ]);
    /* [requirement, 1 = functional] */
    var REQ = [
      ['Customer picks a pickup time slot', 1],
      ['Order page loads in under 2 s on 4G', 0],
      ['Staff mark an order as ready', 1],
      ['Works on phones and tablets', 0],
      ['System emails an order confirmation', 1],
      ['Card numbers are never stored on our server', 0]
    ];
    var LOADS = 200, FAST = 193, TARGET = 95, PCT = Math.round(1000 * FAST / LOADS) / 10;
    check(PCT === 96.5 && PCT >= TARGET && REQ.filter(function (r) { return r[1]; }).length === 3, 'good-requirements');
    var PILE = REQ.map(function (r, k) { return { x: 230 + (k % 2) * 40, y: 60 + k * 50 }; });
    var fi = 0, ni = 0;
    var SORT = REQ.map(function (r) { return r[1] ? { x: 45, y: 92 + 56 * fi++ } : { x: 425, y: 92 + 56 * ni++ }; });
    /* [check, passes?] */
    var CK = [['Clear: one meaning only', 0], ['Testable: pass or fail', 0], ['Necessary', 1], ['Feasible', 1], ['Single: one need per line', 0]];
    var CARDS = names('r', REQ.length);
    var html =
      X.I('cf', 30, 40, 'Functional<small>what the system does</small>', { w: 360, h: 270, cls: 'bza-col green' }) +
      X.I('cn', 410, 40, 'Non-functional<small>how well it does it</small>', { w: 360, h: 270, cls: 'bza-col amber' }) +
      REQ.map(function (r, k) { return X.I('r' + k, PILE[k].x, PILE[k].y, r[0], { w: 330, cls: 'bza-box gray' }); }).join('') +
      X.I('bad', 30, 34, '“The system should be <span class="bza-mark">fast</span> and <span class="bza-mark">easy to use</span>.”<small>from the first draft of the Kobo Bakery spec</small>', { w: 740, cls: 'bza-box red' }) +
      X.I('ck', 30, 114, hd('Quality check') + CK.map(function (c) { return li((c[1] ? '✓ ' : '✗ ') + c[0], c[1] ? 'bza-ok' : 'bza-bad'); }).join(''), { w: 330, cls: 'bza-box gray' }) +
      X.I('g1', 380, 114, '<span class="bza-good">95%</span> of order pages load in <span class="bza-good">under 2 seconds</span> on a 4G phone.', { w: 390, cls: 'bza-box green' }) +
      X.I('g2', 380, 182, 'A first-time customer completes an order in <span class="bza-good">under 3 minutes</span> without help (tested with 5 people).', { w: 390, cls: 'bza-box green' }) +
      X.I('tst', 380, 272, fmt('Test run: <b>{0} of {1}</b> loads under 2 s = <b>{2}%</b> ≥ {3}% → pass', FAST, LOADS, PCT, TARGET), { w: 390, cls: 'bza-tag green' }) +
      X.I('kw', 30, 342, '<b>must</b> = mandatory · <b>should</b> = wanted · <b>may</b> = optional. Agree these words in the glossary.', { w: 740, cls: 'bza-box blue' }) +
      moral(X, 'If you cannot test it, it is not a requirement yet');
    var toPile = function (a) { REQ.forEach(function (r, k) { a.move(X.id('r' + k), PILE[k].x, PILE[k].y); X.tone(a, 'r' + k, 'gray'); }); };
    var toSort = function (a) { REQ.forEach(function (r, k) { a.move(X.id('r' + k), SORT[k].x, SORT[k].y); X.tone(a, 'r' + k, r[1] ? 'green' : 'amber'); }); };
    var P2 = 'bad ck';
    S.push({
      level: 'core', id: 'good-requirements', title: 'Writing Good Requirements', pillar: 'Quality', file: 'good-requirements.md',
      tag: 'Sort requirements into <b>functional</b> and <b>non-functional</b>, then rewrite vague ones until they can be tested.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1'), say: 'After the interviews, the Kobo Bakery notes hold a <b>mixed pile</b> of requirements.', run: function (a) {
          X.paint(a, CARDS); toPile(a);
        }, wait: 3200 },
        { line: N.at('f1', 'f2'), say: '<b>Functional</b> requirements say what the system does. <b>Non-functional</b> ones say how well: speed, security, ease of use.', run: function (a) {
          X.paint(a, 'cf cn ' + CARDS); toPile(a);
        }, wait: 3800 },
        { line: N.at('f1', 'f2'), say: 'Sorted: three of each. Non-functional needs are easy to forget, and expensive to add late.', run: function (a) {
          X.paint(a, 'cf cn ' + CARDS); toSort(a);
        }, wait: 3600 },
        { line: N.at('h2', 'x1'), say: 'Now a weak one from the first draft. <b>“Fast”</b> and <b>“easy”</b> mean different things to every reader.', run: function (a) {
          X.paint(a, 'bad'); a.flash(X.id('bad'));
        }, wait: 3600 },
        { line: N.at('h3', 'c1'), say: 'Run a <b>quality check</b>. It is not clear, not testable, and it mixes two needs in one line.', run: function (a) {
          X.paint(a, P2);
        }, wait: 3800 },
        { line: N.at('h4', 'g1', 'g2'), say: 'Split it in two and add <b>numbers</b>: a load-time target and a task-time target with a real test.', run: function (a) {
          X.paint(a, P2 + ' g1 g2');
        }, wait: 4000 },
        { line: N.at('t1'), say: 'Now a tester can decide: 193 of 200 loads were under 2 s, that is <b>96.5%</b>, so the requirement passes.', run: function (a) {
          X.paint(a, P2 + ' g1 g2 tst'); a.flash(X.id('tst'));
        }, wait: 3800 },
        { line: N.at('h5', 'k1'), say: 'Agree what <b>must, should and may</b> mean, so priority words are read the same way by everyone.', run: function (a) {
          X.paint(a, P2 + ' g1 g2 tst kw');
        }, wait: 3600 },
        { line: N.at('h6', 'm1'), say: 'A good requirement is <b>clear and testable</b>. If no test can pass or fail it, keep asking questions.', run: function (a) {
          X.paint(a, P2 + ' g1 g2 tst kw moral');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ba-role': {
      facts: [
        ['Business analysis', 'Finding needs and recommending changes that deliver value (the IIBA definition, in short)'],
        ['Requirement', 'A usable statement of a need: what a solution must do or be'],
        ['Five Whys', 'Asking “why?” several times to move from a symptom to a cause'],
        ['Requirement kinds', 'Business, stakeholder, solution (functional and non-functional) and transition']
      ],
      pitfalls: ['Writing down the requested solution (“an app”) as the requirement.', 'Skipping the numbers: without a measured problem there is no way to judge options.', 'Acting as a note-taker instead of challenging and checking.'],
      uses: ['Turning a sales or client request into a project brief.', 'Comparing build, buy and process-change options before money is spent.', 'Writing the business case that a budget decision needs.'],
      interview: [
        { q: 'A manager says “we need a new CRM”. What do you do first?', a: 'Ask what problem it should solve and how big it is: who suffers, how often, at what cost. Then write the need without naming a product and compare options.' },
        { q: 'What is the difference between a business requirement and a solution requirement?', a: 'A business requirement states a goal of the organisation (cut lost orders below 2 a week). A solution requirement states what the system must do or how well, to reach it.' }
      ]
    },
    'stakeholders': {
      facts: [
        ['Stakeholder', 'Anyone affected by the change, or able to shape or block it'],
        ['Power / interest grid', 'Four groups: manage closely, keep satisfied, keep informed, monitor'],
        ['RACI', 'Responsible, Accountable (one person), Consulted, Informed'],
        ['Stakeholder register', 'The list of stakeholders, their role, interest, influence and contact plan']
      ],
      pitfalls: ['Talking only to managers and missing the daily users.', 'Forgetting regulators, auditors and other teams until late.', 'Giving one decision two “Accountable” people, so nobody really decides.'],
      uses: ['Planning interviews and workshops at the start of a project.', 'Deciding who must approve the requirements document.', 'Finding the people to invite to demos and user tests.'],
      interview: [
        { q: 'How do you handle a stakeholder with high power but low interest?', a: 'Keep them satisfied with short, regular updates and check their constraints early, so they do not block the work late.' },
        { q: 'Why should a decision have only one Accountable person?', a: 'With two, each can wait for the other or overrule the other. One owner makes it clear who signs off.' }
      ]
    },
    'good-requirements': {
      facts: [
        ['Functional requirement', 'What the system does (pick a time slot, send an email)'],
        ['Non-functional requirement', 'How well it does it: performance, security, usability, availability'],
        ['Testable', 'A tester can say pass or fail without asking the author'],
        ['ISO/IEC/IEEE 29148', 'An international standard on requirements engineering and the qualities of good requirements']
      ],
      pitfalls: ['Vague words: fast, easy, flexible, user-friendly, as soon as possible.', 'Two needs in one sentence, so one can pass while the other fails.', 'Writing the design (“use a drop-down”) when the need is what matters.'],
      uses: ['Reviewing a requirements document before sign-off.', 'Turning interview notes into a backlog or a specification.', 'Giving testers clear pass/fail targets.'],
      interview: [
        { q: 'How would you rewrite “the report must be quick”?', a: 'Add a measure and a condition: for example, “the monthly report opens in under 5 seconds for 95% of runs with a year of data”. Then confirm the numbers with the users.' },
        { q: 'Why do non-functional requirements matter so much?', a: 'They shape the architecture and cost. Adding speed, security or availability late often means rework of what was built.' }
      ]
    }
  });
})();
