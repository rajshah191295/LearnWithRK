/* Business Analysis & Requirements track: Intermediate lessons (level 'mid').
 * 4. Elicitation techniques · 5. As-is and to-be process models · 6. Use cases, user stories and acceptance criteria.
 * One fictional client runs through all three: Aozora Logistics (240 staff) replacing paper expense claims.
 * Stage is 800 x 450 px. Notes panel; steps find note lines by fixed keys. Every step paints its full end state.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples. Every class and id starts with bza- (CSS: intermediate.css). */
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

  /* ======================= 4. Elicitation techniques ======================= */
  (function () {
    var X = stage('bza-e-');
    var N = notes('elicitation', [
      ['h1', '# Elicitation: drawing out what people need'],
      ['t1', 'Interview · workshop · observation · survey'],
      ['t2', 'Document analysis · prototype'],
      ['b1', ''],
      ['h2', '# Aozora Logistics · expense claims (240 staff)'],
      ['p1', 'Interview 6 managers · observe finance 2 days'],
      ['p2', 'Survey everyone: 96 of 240 replied (40%)'],
      ['p3', 'Read the expense policy + 3 months of claims'],
      ['b2', ''],
      ['h3', '# What we learned'],
      ['l1', 'Said: “a claim takes 5 min” · seen: 12 min'],
      ['l2', 'Top pains: lost receipts 41 · slow approval 33'],
      ['l3', '  · unclear rules 22'],
      ['b3', ''],
      ['h4', '# Good questions'],
      ['q1', 'Open: “Tell me about the last claim you made.”'],
      ['q2', 'Avoid leading: “The system is slow, isn’t it?”'],
      ['b4', ''],
      ['h5', '# Confirm'],
      ['c1', 'Merge findings into needs in a workshop'],
      ['c2', 'Play notes back within 24 h: did we get it right?'],
      ['b5', ''],
      ['h6', '# Takeaway'],
      ['m1', 'Mix techniques: what people say, do and write differ']
    ]);
    /* [technique, what it gives, reach 1-3, depth 1-3, tone] */
    var TQ = [
      ['Interview', 'depth, one person at a time', 1, 3, 'blue'],
      ['Workshop', 'shared view, quick decisions', 2, 2, 'purple'],
      ['Observation', 'what people really do', 1, 3, 'green'],
      ['Survey', 'reach: many people, short answers', 3, 1, 'amber'],
      ['Document analysis', 'rules, forms, past records', 2, 2, 'gray'],
      ['Prototype', 'reactions to something visible', 2, 2, 'red']
    ];
    var STAFF = 240, REPLIES = 96, RATE = Math.round(100 * REPLIES / STAFF);
    var SAID = 5, SEEN = 12, GAP = SEEN / SAID;
    /* [pain, replies naming it as the top pain] */
    var PAIN = [['Lost receipts', 41, 'red'], ['Slow approval', 33, 'amber'], ['Unclear rules', 22, 'blue']];
    check(RATE === 40 && GAP === 2.4 && sum(PAIN.map(function (p) { return p[1]; })) === REPLIES, 'elicitation');
    var dots = function (n) { return '●●●'.slice(0, n) + '○○○'.slice(0, 3 - n); };
    var GRID = TQ.map(function (t, k) { return { x: 20 + (k % 3) * 258, y: 40 + Math.floor(k / 3) * 110 }; });
    var COL = TQ.map(function (t, k) { return { x: 20, y: 30 + k * 58 }; });
    var USED = [0, 2, 3, 4];
    var NEEDS = ['Capture the receipt at once', 'Approve within 1 working day', 'Show the rules while claiming'];
    var html =
      TQ.map(function (t, k) { return X.I('t' + k, GRID[k].x, GRID[k].y, '', { w: 248, cls: 'bza-box ' + t[4] }); }).join('') +
      X.I('plan', 250, 30, hd('Plan for Aozora Logistics') +
        li('<b>Interview</b> 6 managers, 1 hour each') + li('<b>Observe</b> the finance team for 2 days') +
        li(fmt('<b>Survey</b> all {0} staff: {1} replies ({2}%)', STAFF, REPLIES, RATE)) + li('<b>Read</b> the expense policy and 3 months of claims'),
      { w: 530, cls: 'bza-box blue' }) +
      X.I('said', 250, 214, hd('Interview: what people say') + fmt('“Entering a claim takes about <b>{0} minutes</b>.”', SAID), { w: 255, cls: 'bza-box blue' }) +
      X.I('seen', 525, 214, hd('Observation: what they do') + fmt('Timed over 20 claims: <b>{0} minutes</b> on average, mostly retyping.', SEEN), { w: 255, cls: 'bza-box green' }) +
      X.I('gap', 250, 322, fmt('Real work takes <b>{0}×</b> longer than people think', GAP), { w: 530, cls: 'bza-tag amber' }) +
      X.I('sh', 250, 210, fmt('Survey: top pain ({0} replies)', REPLIES), { w: 530, cls: 'bza-cap' }) +
      PAIN.map(function (p, k) {
        return X.I('pl' + k, 250, 240 + k * 38, p[0], { w: 120, h: 28, cls: 'bza-lbl' }) +
          X.I('pb' + k, 380, 240 + k * 38, String(p[1]), { w: p[1] * 9, h: 28, cls: 'bza-bar ' + p[2] });
      }).join('') +
      X.I('qo', 250, 214, hd('Open question ✓') + '“Tell me about the last claim you made, step by step.”', { w: 255, cls: 'bza-box green' }) +
      X.I('ql', 525, 214, hd('Leading question ✗') + '“The system is slow, isn’t it?” It puts the answer in their mouth.', { w: 255, cls: 'bza-box red' }) +
      NEEDS.map(function (n, k) { return X.I('n' + k, 250 + k * 180, 214, fmt('<b>Need {0}</b>', k + 1) + '<small>' + n + '</small>', { w: 170, h: 84, cls: 'bza-box purple' }); }).join('') +
      X.I('pback', 250, 320, 'Notes sent back within 24 hours: “Did we understand you right?”', { w: 530, cls: 'bza-tag green' }) +
      moral(X, 'Mix techniques: what people say, do and write differ');
    var cards = function (a, mode, on) {
      TQ.forEach(function (t, k) {
        var body = mode === 'rate' ? fmt('<small>reach {0} · depth {1}</small>', dots(t[2]), dots(t[3])) : mode === 'short' ? '' : '<small>' + t[1] + '</small>';
        a.text(X.id('t' + k), '<b>' + t[0] + '</b>' + body);
        var p = mode === 'short' ? COL[k] : GRID[k];
        a.move(X.id('t' + k), p.x, p.y);
        a.css(X.id('t' + k), 'width', (mode === 'short' ? 210 : 248) + 'px');
      });
      X.mark(a, names('t', 6), on, 'bza-on');
      X.mark(a, names('t', 6), mode === 'short' ? 't1 t5' : '', 'bza-dim');
    };
    var T = names('t', 6);
    var L = T + ' plan';
    S.push({
      level: 'mid', id: 'elicitation', title: 'Elicitation Techniques', pillar: 'Elicitation', file: 'elicitation.md',
      tag: 'Interviews, observation, surveys and documents each reveal a different part of the truth: <b>combine them</b>.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 't1', 't2'), say: '<b>Elicitation</b> means drawing needs out of people and documents. There are six common techniques.', run: function (a) {
          X.paint(a, T); cards(a, 'what', '');
        }, wait: 3600 },
        { line: N.at('t1', 't2'), say: 'Each trades <b>reach</b> (how many people) against <b>depth</b> (how much detail). A survey reaches many; an interview goes deep.', run: function (a) {
          X.paint(a, T); cards(a, 'rate', '');
        }, wait: 4000 },
        { line: N.at('h2', 'p1', 'p2', 'p3'), say: 'For Aozora Logistics the analyst picks <b>four</b>: interviews, observation, a survey and the expense policy.', run: function (a) {
          X.paint(a, L); cards(a, 'short', 't0 t2 t3 t4');
        }, wait: 4000 },
        { line: N.at('h3', 'l1'), say: 'Managers said a claim takes 5 minutes. Watching the finance team showed <b>12</b>. Observation finds what people forget to mention.', run: function (a) {
          X.paint(a, L + ' said seen gap'); cards(a, 'short', 't0 t2');
        }, wait: 4200 },
        { line: N.at('l2', 'l3'), say: 'The survey adds <b>reach</b>: of 96 replies, 41 named lost receipts as their top pain.', run: function (a) {
          X.paint(a, L + ' sh pl0 pl1 pl2 pb0 pb1 pb2'); cards(a, 'short', 't3');
        }, wait: 3800 },
        { line: N.at('h4', 'q1', 'q2'), say: 'In interviews, ask <b>open</b> questions about real events. A leading question only confirms what you already believe.', run: function (a) {
          X.paint(a, L + ' qo ql'); cards(a, 'short', 't0');
        }, wait: 4000 },
        { line: N.at('h5', 'c1'), say: 'A short <b>workshop</b> merges the findings into three needs that everyone agrees on.', run: function (a) {
          X.paint(a, L + ' n0 n1 n2'); cards(a, 'short', 't1'); X.mark(a, names('t', 6), 't5', 'bza-dim');
        }, wait: 3800 },
        { line: N.at('c2'), say: 'Then <b>play it back</b>: send the notes within a day and ask “did we understand you right?” Mistakes are cheap to fix now.', run: function (a) {
          X.paint(a, L + ' n0 n1 n2 pback'); cards(a, 'short', ''); X.mark(a, names('t', 6), 't5', 'bza-dim');
          a.send(X.id('n1'), X.id('t0'), 'the notes');
        }, wait: 4000 },
        { line: N.at('h6', 'm1'), say: 'No single technique is enough. <b>Combine</b> what people say, what they do and what is written down.', run: function (a) {
          X.paint(a, L + ' n0 n1 n2 pback moral'); cards(a, 'short', 't0 t2 t3 t4');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 5. As-is and to-be process models ======================= */
  (function () {
    var X = stage('bza-p-');
    var N = notes('process-modeling', [
      ['h1', '# Process model with swimlanes'],
      ['s1', 'One lane per role · tasks in order · arrows = flow'],
      ['b1', ''],
      ['h2', '# As-is · paper expense claims'],
      ['a1', 'Fill form → post receipts → manager signs'],
      ['a2', '  → finance retypes → paid in monthly run'],
      ['a3', 'Waits: 3 + 4 + 2 days = 9 days lead time'],
      ['a4', 'Hands-on work: only 35 min in total'],
      ['b2', ''],
      ['h3', '# BPMN basics'],
      ['n1', '○ event · ▭ task · ◇ gateway (decision)'],
      ['n2', '→ sequence flow · lanes = who does it'],
      ['b3', ''],
      ['h4', '# To-be · app with rule check'],
      ['t1', 'Photo → auto check → within policy?'],
      ['t2', '  yes → approve on phone → weekly payment'],
      ['t3', '  no → back to the employee'],
      ['t4', 'Lead time 3 days · work 7 min'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['m1', 'Model today before designing tomorrow']
    ]);
    /* lanes */
    var LANES = [['Employee', 'blue'], ['System', 'purple'], ['Manager', 'amber'], ['Finance', 'green']];
    var LY = function (k) { return 36 + k * 78; }, LH = 74, TW = 104, TH = 50;
    var ty = function (lane) { return LY(lane) + (LH - TH) / 2; };
    /* [lane, x, task, minutes of work, days of wait before it] */
    var AS = [[0, 132, 'Fill in paper form', 10, 0], [0, 252, 'Post form and receipts', 5, 0], [2, 372, 'Check and sign', 5, 3],
      [3, 492, 'Check and retype into ledger', 12, 4], [3, 612, 'Pay in monthly run', 3, 2]];
    var TB = [[0, 132, 'Snap receipt, submit in app', 3, 0], [1, 252, 'Check against policy', 0, 0], [2, 472, 'Approve on phone', 2, 1],
      [3, 592, 'Pay in weekly run', 2, 2]];
    var GW = { x: 384, y: LY(1) + 15, s: 44 };
    var LEAD_AS = sum(AS.map(function (t) { return t[4]; })), WORK_AS = sum(AS.map(function (t) { return t[3]; }));
    var LEAD_TB = sum(TB.map(function (t) { return t[4]; })), WORK_TB = sum(TB.map(function (t) { return t[3]; }));
    var SHARE = Math.round(1000 * WORK_AS / (LEAD_AS * 8 * 60)) / 10;
    check(LEAD_AS === 9 && WORK_AS === 35 && LEAD_TB === 3 && WORK_TB === 7 && SHARE === 0.8, 'process-modeling');
    var cy = function (lane) { return LY(lane) + LH / 2; };
    /* orthogonal arrow from the right edge of box p to the left edge of box q */
    var link = function (x1, y1, x2, y2) {
      if (y1 === y2) return 'M ' + x1 + ' ' + y1 + ' L ' + (x2 - 2) + ' ' + y2;
      var xm = Math.round((x1 + x2) / 2);
      return 'M ' + x1 + ' ' + y1 + ' L ' + xm + ' ' + y1 + ' L ' + xm + ' ' + y2 + ' L ' + (x2 - 2) + ' ' + y2;
    };
    var asW = [link(118, cy(0), AS[0][1], cy(0))].concat(AS.slice(1).map(function (t, k) {
      var p = AS[k]; return link(p[1] + TW, cy(p[0]), t[1], cy(t[0]));
    })).concat([link(AS[4][1] + TW, cy(3), 742, cy(3))]);
    var gwL = GW.x, gwR = GW.x + GW.s, gwC = cy(1);
    var tbW = [link(118, cy(0), TB[0][1], cy(0)), link(TB[0][1] + TW, cy(0), TB[1][1], cy(1)), link(TB[1][1] + TW, gwC, gwL, gwC),
      link(gwR, gwC, TB[2][1], cy(2)), link(TB[2][1] + TW, cy(2), TB[3][1], cy(3)), link(TB[3][1] + TW, cy(3), 742, cy(3)),
      'M ' + (GW.x + GW.s / 2) + ' ' + (GW.y) + ' L ' + (GW.x + GW.s / 2) + ' ' + (LY(0) + 6) + ' L ' + (TB[0][1] + TW / 2) + ' ' + (LY(0) + 6) + ' L ' + (TB[0][1] + TW / 2) + ' ' + (ty(0) - 2)];
    var html = svg(asW.map(function (d, k) { return X.W('aw' + k, d); }).join('') +
      tbW.map(function (d, k) { return X.W('bw' + k, d, k === 6 ? { cls: 'dashed' } : {}); }).join('')) +
      LANES.map(function (l, k) { return X.I('ln' + k, 20, LY(k), '<span>' + l[0] + '</span>', { w: 760, h: LH, cls: 'bza-lane ' + l[1] }); }).join('') +
      X.I('none', 540, LY(1) + 26, 'no system today', { w: 200, cls: 'bza-cap bza-ctrt' }) +
      X.I('st', 106, cy(0) - 12, '', { w: 24, h: 24, cls: 'bza-ev' }) +
      X.I('en', 742, cy(3) - 12, '', { w: 24, h: 24, cls: 'bza-ev bza-end' }) +
      AS.map(function (t, k) { return X.I('as' + k, t[1], ty(t[0]), t[2], { w: TW, h: TH, cls: 'bza-task gray' }); }).join('') +
      AS.map(function (t, k) { return t[4] ? X.I('aw' + k + 'd', t[1] - 30, ty(t[0]) - 18, fmt('{0} days', t[4]), { w: 70, cls: 'bza-tag amber bza-sm' }) : ''; }).join('') +
      TB.map(function (t, k) { return X.I('tb' + k, t[1], ty(t[0]), t[2], { w: TW, h: TH, cls: 'bza-task blue' }); }).join('') +
      TB.map(function (t, k) { return t[4] ? X.I('tw' + k, t[1] - 36, ty(t[0]) - 18, fmt(t[4] === 1 ? '{0} day' : '{0} days', t[4]), { w: 70, cls: 'bza-tag amber bza-sm' }) : ''; }).join('') +
      X.I('gw', GW.x, GW.y, '<i></i>', { w: GW.s, h: GW.s, cls: 'bza-gw' }) +
      X.I('gwl', GW.x + 50, LY(1) + 4, 'within policy?', { w: 110, cls: 'bza-cap' }) +
      X.I('gyes', GW.x + 52, cy(1) + 8, 'yes', { cls: 'bza-axl' }) +
      X.I('gno', GW.x - 2, LY(1) - 2, 'no', { cls: 'bza-axl' }) +
      X.I('pain1', 470, LY(3) + LH - 2, 'retyping errors', { w: 150, cls: 'bza-tag red bza-sm' }) +
      X.I('pain2', 120, LY(1) + 24, 'paper gets lost in the post', { w: 210, cls: 'bza-tag red bza-sm' }) +
      X.I('tot', 20, 352, fmt('As-is: lead time <b>{0} days</b> · work <b>{1} min</b> (under 1% of working time)', LEAD_AS, WORK_AS), { w: 370, cls: 'bza-box amber' }) +
      X.I('leg', 410, 352, '○ event · ▭ task · ◇ gateway · → flow · lanes = roles (BPMN)', { w: 370, cls: 'bza-box gray' }) +
      X.I('cmp', 20, 352, fmt('Lead time {0} → <b>{1} days</b> · work {2} → <b>{3} min</b>', LEAD_AS, LEAD_TB, WORK_AS, WORK_TB), { w: 370, cls: 'bza-box green' }) +
      moral(X, 'Model today before designing tomorrow');
    var LN = names('ln', 4);
    var ASI = names('as', 5) + ' st en', ASW = names('aw', 6);
    var WAITS = 'aw2d aw3d aw4d';
    var TBI = names('tb', 4) + ' st en gw gwl gyes gno tw2 tw3', TBW = names('bw', 7);
    var pain = function (a, on) { X.mark(a, names('as', 5), on, 'red'); X.mark(a, names('as', 5), on, 'bza-on'); };
    S.push({
      level: 'mid', id: 'process-modeling', title: 'As-Is and To-Be Process Models', pillar: 'Modeling', file: 'process-model.md',
      tag: 'Draw today’s process in <b>swimlanes</b>, measure where the time goes, then design the better one.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 's1'), say: 'A <b>swimlane</b> diagram gives each role its own lane, so hand-overs between people are easy to see.', run: function (a) {
          X.paint(a, LN + ' none'); pain(a, '');
        }, wait: 3400 },
        { line: N.at('h2', 'a1', 'a2'), say: 'The <b>as-is</b> process at Aozora: a paper form, posted receipts, a signature, retyping in finance, a monthly payment run.', run: function (a) {
          X.paint(a, LN + ' none ' + ASI, ASW); pain(a, '');
        }, wait: 4200 },
        { line: N.at('a3'), say: 'Most time is <b>waiting</b> in in-trays: 3 + 4 + 2 = 9 days from receipt to payment.', run: function (a) {
          X.paint(a, LN + ' none ' + ASI + ' ' + WAITS, ASW); pain(a, '');
        }, wait: 3800 },
        { line: N.at('a4'), say: 'Yet the hands-on work is only <b>35 minutes</b>: under 1% of nine 8-hour working days.', run: function (a) {
          X.paint(a, LN + ' none ' + ASI + ' ' + WAITS + ' tot', ASW); pain(a, '');
        }, wait: 3800 },
        { line: N.at('a1', 'a2'), say: 'Mark the <b>pain points</b>: lost paper, slow sign-off and error-prone retyping in finance.', run: function (a) {
          X.paint(a, LN + ' none ' + ASI + ' ' + WAITS + ' tot pain1 pain2', ASW); pain(a, 'as1 as3');
        }, wait: 3800 },
        { line: N.at('h3', 'n1', 'n2'), say: 'These shapes follow <b>BPMN</b>, the common notation: circles for events, boxes for tasks, diamonds for decisions.', run: function (a) {
          X.paint(a, LN + ' none ' + ASI + ' ' + WAITS + ' tot leg', ASW); pain(a, '');
        }, wait: 3800 },
        { line: N.at('h4', 't1', 't2', 't3'), say: 'The <b>to-be</b> process: a photo in the app, an automatic policy check, and a gateway that sends bad claims straight back.', run: function (a) {
          X.paint(a, LN + ' leg ' + TBI, TBW); pain(a, '');
        }, wait: 4400 },
        { line: N.at('t4'), say: 'Lead time falls from 9 to <b>3 days</b>, and hands-on work from 35 to <b>7 minutes</b>.', run: function (a) {
          X.paint(a, LN + ' leg cmp ' + TBI, TBW); pain(a, ''); a.flash(X.id('cmp'));
        }, wait: 3800 },
        { line: N.at('h5', 'm1'), say: 'Model <b>today</b> first: you cannot measure an improvement without a starting point.', run: function (a) {
          X.paint(a, LN + ' leg cmp moral ' + TBI, TBW); pain(a, '');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 6. Use cases, user stories and acceptance criteria ======================= */
  (function () {
    var X = stage('bza-u-');
    var N = notes('use-cases-stories', [
      ['h1', '# Use case: actor + goal + flow'],
      ['u1', 'Actors: employee, manager · system: expense app'],
      ['u2', 'Main flow: the normal path, step by step'],
      ['u3', 'Alternate flow: 3a photo unreadable → retake'],
      ['b1', ''],
      ['h2', '# User story'],
      ['s1', 'As an employee, I want to submit a receipt photo,'],
      ['s2', '  so that I do not keep or post paper'],
      ['s3', 'Card · conversation · confirmation'],
      ['b2', ''],
      ['h3', '# Acceptance criteria (Given / When / Then)'],
      ['c1', 'Clear photo → date and amount filled in'],
      ['c2', 'Unreadable photo → asked to retake'],
      ['c3', 'Over ¥50,000 → director approves too'],
      ['b3', ''],
      ['h4', '# INVEST check'],
      ['i1', 'Independent · Negotiable · Valuable'],
      ['i2', 'Estimable · Small · Testable'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['m1', 'Use cases show the flow, stories slice it,'],
      ['m2', '  criteria make it testable']
    ]);
    var FLOW = ['Employee opens “New claim”', 'Takes a photo of the receipt', 'System reads the date and amount', 'Employee picks a category, submits', 'System confirms and tells the manager'];
    var AC = [
      ['a clear receipt photo', 'I submit it', 'the date and amount are filled in'],
      ['an unreadable photo', 'I submit it', 'I am asked to take it again'],
      ['an amount over ¥50,000', 'I submit it', 'the director must approve too']
    ];
    var INV = ['Independent', 'Negotiable', 'Valuable', 'Estimable', 'Small', 'Testable'];
    check(FLOW.length === 5 && AC.length === 3 && INV.length === 6, 'use-cases-stories');
    var UC = [['Submit claim', 70], ['Check claim status', 150], ['Approve or return claim', 250]];
    var html = svg(X.W('l0', 'M 84 92 L 208 95', { marker: 'none' }) + X.W('l1', 'M 84 100 L 208 172', { marker: 'none' }) +
      X.W('l2', 'M 84 268 L 208 275', { marker: 'none' })) +
      X.I('sys', 170, 30, '<span class="bza-sysl">Expense app</span>', { w: 290, h: 320, cls: 'bza-sys' }) +
      X.I('emp', 24, 64, '<i></i>Employee', { w: 70, cls: 'bza-who blue' }) +
      X.I('mgr', 24, 240, '<i></i>Manager', { w: 70, cls: 'bza-who amber' }) +
      UC.map(function (u, k) { return X.I('uc' + k, 210, u[1], u[0], { w: 220, h: 50, cls: 'bza-oval ' + (k === 2 ? 'amber' : 'blue') }); }).join('') +
      X.I('flow', 480, 30, hd('Main flow · Submit claim') + FLOW.map(function (f, k) { return li((k + 1) + '. ' + f); }).join(''), { w: 300, cls: 'bza-box blue' }) +
      X.I('alt', 480, 286, '<b>3a.</b> Photo unreadable → system asks for a new photo, back to step 2', { w: 300, cls: 'bza-box red' }) +
      X.I('story', 24, 30, hd('User story') + '<b>As an</b> employee,<br><b>I want</b> to submit a receipt by photo,<br><b>so that</b> I do not keep or post paper.', { w: 360, cls: 'bza-box purple' }) +
      X.I('ccc', 24, 150, 'Card (short) · Conversation (details) · Confirmation (criteria)', { w: 360, cls: 'bza-tag purple' }) +
      AC.map(function (c, k) {
        return X.I('ac' + k, 404, 30 + k * 88, fmt('<b>Given</b> {0}<br><b>When</b> {1}<br><b>Then</b> {2}', c[0], c[1], c[2]), { w: 376, cls: 'bza-box green' });
      }).join('') +
      INV.map(function (v, k) { return X.I('iv' + k, 24 + (k % 3) * 122, 210 + Math.floor(k / 3) * 44, v, { w: 114, cls: 'bza-tag blue' }); }).join('') +
      AC.map(function (c, k) { return X.I('ts' + k, 404 + k * 128, 300, fmt('Test {0} ✓', k + 1), { w: 120, cls: 'bza-tag green' }); }).join('') +
      X.I('done', 404, 340, '3 criteria → 3 tests, all pass → the story is done', { w: 376, cls: 'bza-cap' }) +
      moral(X, 'Use cases show the flow, stories slice it, criteria make it testable');
    var D = 'sys emp mgr uc0 uc1 uc2', DW = 'l0 l1 l2';
    var P2 = 'story ccc', ACS = names('ac', 3), IVS = names('iv', 6), TS = names('ts', 3);
    S.push({
      level: 'mid', id: 'use-cases-stories', title: 'Use Cases, User Stories and Acceptance Criteria', pillar: 'Specification', file: 'use-cases.md',
      tag: 'A <b>use case</b> shows the whole flow; a <b>user story</b> slices it; <b>acceptance criteria</b> make each slice testable.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'u1'), say: 'A <b>use case</b> starts with actors (who) and their goals (ovals) inside the system boundary.', run: function (a) {
          X.paint(a, D); X.mark(a, 'uc0', '', 'bza-on');
        }, wait: 3600 },
        { line: N.at('u1'), say: 'Lines link each <b>actor</b> to the goals they pursue. The employee submits and checks; the manager approves or returns.', run: function (a) {
          X.paint(a, D, DW); X.mark(a, 'uc0', '', 'bza-on');
        }, wait: 3800 },
        { line: N.at('u2'), say: 'Each use case has a <b>main flow</b>: the normal path, step by step, in plain words.', run: function (a) {
          X.paint(a, D + ' flow', DW); X.mark(a, 'uc0', 'uc0', 'bza-on');
        }, wait: 4000 },
        { line: N.at('u3'), say: '<b>Alternate flows</b> cover what can go wrong. Here, step 3 fails when the photo cannot be read.', run: function (a) {
          X.paint(a, D + ' flow alt', DW); X.mark(a, 'uc0', 'uc0', 'bza-on');
        }, wait: 3800 },
        { line: N.at('h2', 's1', 's2', 's3'), say: 'Agile teams slice the work into <b>user stories</b>: who, what and why, on one short card, plus a conversation.', run: function (a) {
          X.paint(a, P2);
        }, wait: 4000 },
        { line: N.at('h3', 'c1', 'c2', 'c3'), say: '<b>Acceptance criteria</b> in Given / When / Then form say exactly when the story works, including the unhappy paths.', run: function (a) {
          X.paint(a, P2 + ' ' + ACS);
        }, wait: 4200 },
        { line: N.at('h4', 'i1', 'i2'), say: 'A good story passes the <b>INVEST</b> check: independent, negotiable, valuable, estimable, small and testable.', run: function (a) {
          X.paint(a, P2 + ' ' + ACS + ' ' + IVS);
        }, wait: 4000 },
        { line: N.at('c1', 'c2', 'c3'), say: 'Each criterion becomes a <b>test</b>. When all three pass, the story is done; no arguing about what “done” means.', run: function (a) {
          X.paint(a, P2 + ' ' + ACS + ' ' + IVS + ' ' + TS + ' done');
        }, wait: 4000 },
        { line: N.at('h5', 'm1', 'm2'), say: 'Use both: the <b>use case</b> keeps the whole picture, stories deliver it in slices, criteria prove each slice.', run: function (a) {
          X.paint(a, P2 + ' ' + ACS + ' ' + IVS + ' ' + TS + ' done moral');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'elicitation': {
      facts: [
        ['Elicitation', 'Drawing out needs from people, documents and systems'],
        ['Observation', 'Watching real work (also called job shadowing); finds steps people forget'],
        ['Survey response rate', 'Replies ÷ people asked: 96 ÷ 240 = 40%'],
        ['Playback', 'Sending your understanding back for confirmation, soon after the session']
      ],
      pitfalls: ['Relying only on interviews with managers.', 'Leading questions that confirm what you already think.', 'Long gaps before confirming notes, so details are forgotten on both sides.'],
      uses: ['Discovery at the start of a project.', 'Checking a process before automating it.', 'Gathering needs from many sites or teams with a survey.'],
      interview: [
        { q: 'Interview answers and observation disagree. Which do you trust?', a: 'Neither blindly. Observation shows what happens; interviews show intentions and reasons. Bring the gap back to the people and find out why.' },
        { q: 'When is a survey a poor choice?', a: 'When you need reasons, stories or detail, or the group is small. Surveys give reach and numbers, not depth.' }
      ]
    },
    'process-modeling': {
      facts: [
        ['As-is / to-be', 'Today’s process / the designed future process'],
        ['Swimlane', 'A band per role or system that shows who does each task'],
        ['BPMN', 'Business Process Model and Notation, a standard from the OMG (also ISO/IEC 19510)'],
        ['Lead time vs work time', 'Elapsed time end to end vs hands-on time; the gap is mostly waiting']
      ],
      pitfalls: ['Modelling the official process instead of the real one.', 'Automating a bad process without fixing it first.', 'Too much detail on one page: split it into levels.'],
      uses: ['Finding waste and hand-overs before a system project.', 'Agreeing the scope of change with stakeholders.', 'Training new staff with the to-be flow.'],
      interview: [
        { q: 'Why model the as-is if we will replace it?', a: 'To understand the rules and exceptions hidden in today’s work, to measure the baseline, and to see which steps can be removed instead of automated.' },
        { q: 'What does a gateway show?', a: 'A decision or a split in the flow, for example “within policy?” with a yes path and a no path.' }
      ]
    },
    'use-cases-stories': {
      facts: [
        ['Use case', 'An actor’s goal with the system, with a main flow and alternate flows'],
        ['User story', 'As a … I want … so that …: a short slice of value'],
        ['3 Cs', 'Card, conversation, confirmation: a story is more than its card'],
        ['INVEST', 'Independent, negotiable, valuable, estimable, small, testable']
      ],
      pitfalls: ['Stories with no “so that”: the reason gets lost.', 'Acceptance criteria written after the build.', 'Only happy-path criteria; failures and limits go untested.'],
      uses: ['Backlog writing in Scrum teams.', 'Use cases for complex flows or contracts that need a full picture.', 'Criteria that become automated tests.'],
      interview: [
        { q: 'Use case or user story: which do you choose?', a: 'Both can coexist. Use cases show the complete flow and exceptions; stories split it into small pieces to build and test one at a time.' },
        { q: 'What makes an acceptance criterion good?', a: 'It is concrete and testable, covers one behaviour, and includes edge cases such as limits and errors.' }
      ]
    }
  });
})();
