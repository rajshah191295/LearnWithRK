/* Time & Energy Management track: Advanced lessons (level 'adv').
 * Lessons: WIP limits and Little's Law, working in focus/recovery cycles, and guarding capacity (meeting load).
 * Stage is 800 x 450 px; the right panel is a NOTES panel. Steps point at note lines by fixed keys.
 * Every step calls R(a, k), which paints the whole picture for step k (deep links match playback).
 * Every class and id starts with tem3- (CSS: advanced.css). Numbers come from fixed data, checked in code.
 * People, companies and figures are fictional examples; meeting costs are example prices. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* F('Saved <b>{0} h</b>', 5): one translatable sentence with numbered slots */
  var F = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function (list) {
        return (list || []).map(function (key) {
          var i = keys.indexOf(key);
          if (i < 0) throw new Error(name + ': note key not found: ' + key);
          return i;
        });
      }
    };
  };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* vis(k, [[from, 'ids'], [from, 'ids', to]]) -> the ids visible at step k */
  var vis = function (k, map) {
    return map.filter(function (m) { return k >= m[0] && (m[2] === undefined || k <= m[2]); }).map(function (m) { return m[1]; }).join(' ');
  };
  var build = function (o) {
    var all = o.ids.split(/\s+/).filter(Boolean);
    var paint = function (a, shown) {
      var on = shown.split(/\s+/).filter(Boolean);
      var off = all.filter(function (x) { return on.indexOf(x) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
    return {
      level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.N.code, html: o.html,
      steps: o.steps.map(function (s, k) {
        return {
          line: o.N.at(s.l), say: s.say, wait: s.w || 3400,
          run: function (a) { o.R(a, k, paint); if (s.fx) s.fx(a); }
        };
      })
    };
  };
  var S = [];

  /* ======================= 7. Fewer Things at Once (WIP limits, Little's Law) ======================= */
  (function () {
    var ITEMS = ['Budget sheet', 'Hiring post', 'Q3 slides', 'API docs', 'Vendor contract', 'Team survey', 'Bug triage', 'Onboarding guide'];
    var NEWREQ = 'Price update';
    var DONE_5D = 10, DAYS = 5, LIMIT = 3;
    var TP = DONE_5D / DAYS;
    var LT0 = ITEMS.length / TP, LT1 = LIMIT / TP;
    if (TP !== 2 || LT0 !== 4 || LT1 !== 1.5 || ITEMS.length !== 8) throw new Error('te-wip-limits: data drifted');
    var COLX = [24, 186, 348], CW = 150, CY0 = 74, RH = 34;
    var cardAt = function (col, row) { return [COLX[col] + 6, CY0 + row * RH]; };
    /* where item i sits at step k: column + row */
    var place = function (i, k) {
      if (k < 5) return [1, i];
      if (k < 7) return i < LIMIT ? [1, i] : [0, i - LIMIT];
      if (i === 0) return [2, 5];              /* finished: joins Done */
      if (i < LIMIT) return [1, i - 1];
      if (i === LIMIT) return [1, LIMIT - 1];  /* pulled from Ready into the free slot */
      return [0, i - LIMIT - 1];
    };
    var html = '';
    ['Ready', 'Doing', 'Done'].forEach(function (c, j) {
      html += I('tem3-w-c' + j, COLX[j], 16, '<div class="hd" id="tem3-w-ch' + j + '">' + c + '</div>', { w: CW, h: 344, cls: 'card gray tem3-col hidden' });
    });
    ITEMS.forEach(function (t, i) { var p = cardAt(1, i); html += I('tem3-w-i' + i, p[0], p[1], t, { w: CW - 12, cls: 'tem3-card hidden' }); });
    for (var d = 0; d < DONE_5D; d++) html += I('tem3-w-d' + d, COLX[2] + 6 + (d % 2) * 70, CY0 + Math.floor(d / 2) * RH, '✓', { w: 64, cls: 'tem3-done hidden' });
    var D_IDS = []; for (var dd = 0; dd < DONE_5D; dd++) D_IDS.push('tem3-w-d' + dd); D_IDS = D_IDS.join(' ');
    var I_IDS = ITEMS.map(function (t, i) { return 'tem3-w-i' + i; }).join(' ');
    var ids = 'tem3-w-c0 tem3-w-c1 tem3-w-c2 tem3-w-new tem3-w-busy tem3-w-tp tem3-w-law tem3-w-wait tem3-w-loops tem3-w-pull tem3-w-note tem3-w-moral ' + I_IDS + ' ' + D_IDS;

    var N = notes('te-wip-limits', [
      ['h', '# Fewer Things at Once'],
      ['h2', 'Starting is easy; finishing is what counts'],
      ['', ''],
      ['l', '# Little’s Law (from queueing theory)'],
      ['l1', '- Lead time = work in progress ÷ throughput'],
      ['l2', '- Holds for averages over a stable period'],
      ['l3', '- Throughput: items finished per day'],
      ['', ''],
      ['w', '# Set a WIP limit'],
      ['w1', '- WIP = work in progress: started, not finished'],
      ['w2', '- Pick a limit, e.g. 3 things at a time'],
      ['w3', '- Pull new work only when a slot is free'],
      ['', ''],
      ['y', '# Why it helps'],
      ['y1', '- Each item finishes sooner, so value comes earlier'],
      ['y2', '- The queue stays open to change: re-order it any day'],
      ['y3', '- Fewer open loops, less switching']
    ]);

    S.push(build({
      level: 'adv', id: 'te-wip-limits', title: 'Fewer Things at Once', pillar: 'Flow', file: 'wip-limits.md',
      tag: 'With the same output, <b>less work in progress</b> means each thing finishes sooner: Little’s Law.',
      N: N, ids: ids,
      html: html +
        I('tem3-w-new', COLX[0] + 6, CY0, '✚ ' + NEWREQ, { w: CW - 12, cls: 'tem3-card amber hidden' }) +
        I('tem3-w-busy', 518, 16, '<div class="hd">Daichi, Friday</div><div class="tem3-small">“I worked hard all week. Why is nothing finished?”</div>', { w: 262, cls: 'card amber hidden' }) +
        I('tem3-w-tp', 518, 16, F('<div class="hd">Throughput</div>{0} done in {1} days = <b>{2} a day</b>', DONE_5D, DAYS, TP), { w: 262, cls: 'card green tem3-small hidden' }) +
        I('tem3-w-law', 518, 108, '<div class="hd">Little’s Law</div><div class="tem3-small">lead time = WIP ÷ throughput</div><b class="tem3-big" id="tem3-w-lv"></b>', { w: 262, cls: 'card purple hidden' }) +
        I('tem3-w-wait', 518, 236, F('A new request waits behind {0} others: about <b>{1} days</b>', ITEMS.length, LT0), { w: 262, cls: 'card red tem3-small hidden' }) +
        I('tem3-w-loops', 518, 236, F('<b>{0} open loops</b> in his head. Each day he touches all of them a little.', ITEMS.length), { w: 262, cls: 'card red tem3-small hidden' }) +
        I('tem3-w-pull', 518, 236, '<b>Pull rule:</b> one finishes, then the next one starts. Stop starting, start finishing.', { w: 262, cls: 'card green tem3-small hidden' }) +
        I('tem3-w-note', 518, 236, 'The queue is still there, but things <b>finish sooner</b> and the queue can be re-ordered any day.', { w: 262, cls: 'card blue tem3-small hidden' }) +
        moral('tem3-w-moral', 'Stop starting, start finishing'),
      R: function (a, k, paint) {
        paint(a, vis(k, [[0, 'tem3-w-c0 tem3-w-c1 tem3-w-c2 ' + I_IDS], [0, 'tem3-w-busy', 0], [1, D_IDS + ' tem3-w-tp'], [2, 'tem3-w-law'], [3, 'tem3-w-new tem3-w-wait', 3],
          [4, 'tem3-w-loops', 4], [7, 'tem3-w-pull', 7], [8, 'tem3-w-note'], [9, 'tem3-w-moral']]));
        ITEMS.forEach(function (t, i) {
          var p = place(i, k), xy = cardAt(p[0], p[1]);
          if (p[0] === 2) xy = [COLX[2] + 6, CY0 + p[1] * RH];
          a.move('tem3-w-i' + i, xy[0], xy[1]);
          tone(a, 'tem3-w-i' + i, p[0] === 1 ? (k >= 5 ? 'green' : 'blue') : p[0] === 2 ? 'gray' : null);
        });
        a.text('tem3-w-ch1', k >= 5 ? F('Doing (max {0})', LIMIT) : 'Doing');
        a.text('tem3-w-lv', k >= 5 ? F('{0} ÷ {1} = {2} days', LIMIT, TP, LT1) : F('{0} ÷ {1} = {2} days', ITEMS.length, TP, LT0));
        tone(a, 'tem3-w-c1', k >= 5 ? 'green' : k >= 4 && k < 5 ? 'red' : 'gray');
      },
      steps: [
        { l: ['h', 'h2'], say: F('Daichi has <b>{0} things in progress</b>. He works hard all week, yet it feels as if nothing gets finished.', ITEMS.length) },
        { l: ['l3'], say: F('Over the last {0} days he finished {1} items: his <b>throughput</b> is {2} a day.', DAYS, DONE_5D, TP) },
        { l: ['l', 'l1', 'l2'], say: F('<b>Little’s Law</b>: average lead time = work in progress ÷ throughput. {0} ÷ {1} = <b>{2} days</b> per item.', ITEMS.length, TP, LT0), w: 4000 },
        { l: ['l1'], say: F('A new request joins the end of the line. Even a small one will take about <b>{0} days</b>.', LT0) },
        { l: ['y3'], say: 'And eight open loops cost attention: every day he picks up and puts down each one. That is a lot of <b>switching</b>.' },
        { l: ['w', 'w1', 'w2'], say: F('He sets a <b>WIP limit of {0}</b>. Five items go back to Ready: not started, not forgotten.', LIMIT) },
        { l: ['l1', 'y1'], say: F('Same throughput, new math: {0} ÷ {1} = <b>{2} days</b> from start to finish.', LIMIT, TP, LT1) },
        { l: ['w3'], say: 'One item is done, so a slot is free and the next one is <b>pulled</b> in. Never more than three.' },
        { l: ['y2'], say: 'The queue does not vanish, but each item <b>finishes sooner</b>, and the waiting work can be re-ordered as priorities change.', w: 4000 },
        { l: [], say: '<b>Stop starting</b>, start finishing.' }
      ]
    }));
  })();

  /* ======================= 8. Work in Cycles (focus + recovery) ======================= */
  (function () {
    var T = [0, 30, 60, 90, 120, 150, 180, 210, 240]; /* minutes after 9:00 */
    var GRIND = [8, 8, 7, 6, 5, 4, 4, 3, 3];        /* Asha's energy log, no breaks */
    var CYCLE = [8, 7, 8, 7, 8, 7, 8, 7, 7];        /* her log on a day with cycles */
    var ERR_G = [1, 2, 4, 5], ERR_C = [1, 1, 0, 1]; /* mistakes found later, per hour */
    var FOC = 25, BRK = 5, LONG = 20;
    /* the cycle plan: 4 x (25 + 5), a long break, then 3 x (25 + 5) */
    var PLAN = [];
    for (var i = 0; i < 4; i++) PLAN.push(['f', FOC], ['b', BRK]);
    PLAN.push(['l', LONG]);
    for (var j = 0; j < 3; j++) PLAN.push(['f', FOC], ['b', BRK]);
    var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
    var FMIN = sum(PLAN.filter(function (p) { return p[0] === 'f'; }).map(function (p) { return p[1]; }));
    var TOTAL = sum(PLAN.map(function (p) { return p[1]; }));
    var EG = sum(ERR_G), EC = sum(ERR_C);
    if (FMIN !== 175 || TOTAL !== 230 || EG !== 12 || EC !== 3 || T.length !== GRIND.length) throw new Error('te-work-cycles: data drifted');
    /* chart: svg 460 x 200 inside a card at (16, 16) */
    var X0 = 36, PXM = 1.7, Y0 = 180, DY = 18;
    var px = function (m) { return X0 + m * PXM; };
    var py = function (e) { return Y0 - e * DY; };
    var line = function (vals) { return vals.map(function (v, k) { return (k ? 'L' : 'M') + px(T[k]) + ' ' + py(v); }).join(' '); };
    var ax = '';
    [0, 60, 120, 180, 240].forEach(function (m) { ax += '<text class="tem3-ax" x="' + px(m) + '" y="198">' + (9 + m / 60) + ':00</text>'; });
    var chart = '<svg class="tem3-svg" width="460" height="204" viewBox="0 0 460 204" aria-hidden="true"><line class="tem3-base" x1="30" y1="' + Y0 + '" x2="450" y2="' + Y0 + '"/>' + ax +
      '<path id="tem3-c-g" class="tem3-ln tem3-red" d="' + line(GRIND) + '" pathLength="1"/>' +
      '<path id="tem3-c-c" class="tem3-ln tem3-green" d="' + line(CYCLE) + '" pathLength="1"/></svg>';
    /* schedule strips (stage coords) */
    var SX = 16 + 14 + X0, SY0 = 292, SY1 = 342;
    var strip = I('tem3-c-s0', SX, SY0, F('no breaks · {0} min', 240), { w: Math.round(240 * PXM), h: 30, cls: 'tem3-seg red hidden' });
    var t = 0, segIds = [];
    PLAN.forEach(function (p, k) {
      var id = 'tem3-c-p' + k;
      segIds.push(id);
      strip += I(id, SX + Math.round(t * PXM), SY1, '', { w: Math.round(p[1] * PXM) - 2, h: 30, cls: 'tem3-seg ' + (p[0] === 'f' ? 'green' : p[0] === 'l' ? 'blue tem3-brk' : 'gray tem3-brk') + ' hidden' });
      t += p[1];
    });
    var first = segIds.slice(0, 9).join(' '), all = segIds.join(' ');
    var errBars = function (id, vals, cls) {
      return '<div class="tem3-err" id="' + id + '">' + vals.map(function (v) { return '<i class="' + cls + '" style="height:' + v * 9 + 'px"></i>'; }).join('') + '</div>';
    };
    var R2 = 30, CIRC = 2 * Math.PI * R2;
    var ring = '<svg width="80" height="80" viewBox="0 0 80 80" aria-hidden="true"><circle class="tem3-rbg" cx="40" cy="40" r="' + R2 + '"/>' +
      '<circle id="tem3-c-arc" class="tem3-arc" cx="40" cy="40" r="' + R2 + '" style="stroke-dasharray:' + CIRC.toFixed(1) + ';stroke-dashoffset:' + CIRC.toFixed(1) + '"/></svg>';
    var ids = 'tem3-c-chart tem3-c-s0 tem3-c-l0 tem3-c-l1 tem3-c-eg tem3-c-ec tem3-c-ring tem3-c-var tem3-c-moral ' + all;

    var N = notes('te-work-cycles', [
      ['h', '# Work in Cycles'],
      ['h2', 'Focus is a muscle: work it, then let it recover'],
      ['', ''],
      ['g', '# The long grind'],
      ['g1', '- Hours without a break feel productive'],
      ['g2', '- Energy and accuracy slide; mistakes pile up late'],
      ['', ''],
      ['p', '# The Pomodoro Technique (Francesco Cirillo)'],
      ['p1', '- 25 minutes of focus, then a 5-minute break'],
      ['p2', '- After four rounds, a longer break (15–30 min)'],
      ['', ''],
      ['v', '# Fit the cycle to the task'],
      ['v1', '- Deep work: try 50/10 or 90/20'],
      ['v2', '- A break means moving, water, looking away'],
      ['v3', '- Scrolling a feed is not a rest for your mind'],
      ['', ''],
      ['t', '# The trade-off'],
      ['t1', '- Fewer minutes at the desk, better minutes']
    ]);

    S.push(build({
      level: 'adv', id: 'te-work-cycles', title: 'Work in Cycles', pillar: 'Rhythm', file: 'work-cycles.md',
      tag: 'Alternate <b>focus and real recovery</b>: fewer minutes at the desk, but better ones.',
      N: N, ids: ids,
      html:
        I('tem3-c-chart', 16, 16, '<div class="hd">Asha’s energy, 9:00–13:00 (1–10)</div>' + chart, { w: 490, cls: 'card gray hidden' }) +
        I('tem3-c-l0', SX, SY0 - 18, 'Day 1: the grind', { cls: 'tem3-rl hidden' }) +
        I('tem3-c-l1', SX, SY1 - 18, F('Day 2: cycles · focus {0} of {1} min', FMIN, 240), { cls: 'tem3-rl hidden' }) + strip +
        I('tem3-c-eg', 530, 44, '<div class="hd">Mistakes per hour</div>' + errBars('tem3-c-egb', ERR_G, 'tem3-r') + F('<div class="tem3-small">grind: <b>{0}</b></div>', EG), { w: 120, cls: 'card red hidden' }) +
        I('tem3-c-ec', 660, 44, '<div class="hd">With cycles</div>' + errBars('tem3-c-ecb', ERR_C, 'tem3-g') + F('<div class="tem3-small">cycles: <b>{0}</b></div>', EC), { w: 120, cls: 'card green hidden' }) +
        I('tem3-c-ring', 530, 214, ring + '<div class="tem3-rt"><b id="tem3-c-rv"></b><span id="tem3-c-tom"></span></div>', { w: 250, cls: 'card purple tem3-ringc hidden' }) +
        I('tem3-c-var', 530, 214, '<div class="hd">Fit the cycle to the task</div><div class="tem3-small">deep work: 50/10 or 90/20<br>break = move, water, look away<br>a feed is not a rest</div>',
          { w: 250, cls: 'card blue hidden' }) +
        moral('tem3-c-moral', 'Work in cycles: focus hard, then really rest'),
      R: function (a, k, paint) {
        paint(a, vis(k, [[0, 'tem3-c-chart tem3-c-s0 tem3-c-l0'], [1, 'tem3-c-eg'], [2, 'tem3-c-ring', 7], [3, 'tem3-c-l1'], [3, segIds.slice(0, 2).join(' '), 3],
          [4, first, 4], [5, all], [7, 'tem3-c-ec'], [8, 'tem3-c-var'], [9, 'tem3-c-moral']]));
        a.rm('tem3-c-g', 'tem3-drawn'); a.add('tem3-c-g', 'tem3-drawn');
        a.rm('tem3-c-c', 'tem3-drawn'); if (k >= 6) a.add('tem3-c-c', 'tem3-drawn');
        a.css('tem3-c-arc', 'stroke-dashoffset', (k >= 3 ? 0 : CIRC).toFixed(1));
        var tom = k >= 5 ? 7 : k >= 4 ? 4 : k >= 3 ? 1 : 0;
        a.text('tem3-c-rv', k >= 3 ? FOC + ' + ' + BRK + ' min' : FOC + ' min');
        a.text('tem3-c-tom', tom ? new Array(tom + 1).join('●') + ' ' + F('{0} rounds', tom) : F('{0} rounds', 0));
      },
      steps: [
        { l: ['h', 'g', 'g1'], say: 'Day 1: Asha works from 9:00 to 13:00 <b>without a break</b>. Her own energy log slides from 8 to 3.' },
        { l: ['g2'], say: F('Her mistakes, found later, climb with it: {0} in the last hour, <b>{1}</b> in total.', ERR_G[3], EG) },
        { l: ['h2', 'p'], say: 'Day 2 she tries <b>cycles</b>: a stretch of focus, then a real break. The Pomodoro Technique is the classic version.', w: 3800 },
        { l: ['p1'], say: F('<b>{0} minutes</b> of focus on one task, then a {1}-minute break. That is one round.', FOC, BRK) },
        { l: ['p2'], say: F('After four rounds comes a <b>longer break</b>, here {0} minutes.', LONG) },
        { l: ['t', 't1'], say: F('Seven rounds fit the morning: <b>{0} minutes</b> of focus instead of {1}. Fewer minutes at the desk.', FMIN, 240), w: 3800 },
        { l: ['t1'], say: 'But her energy stays between 7 and 8 all morning: the breaks <b>recharge</b> her before she runs down.' },
        { l: ['t1'], say: F('Mistakes drop from {0} to <b>{1}</b>. Fewer minutes, but better minutes.', EG, EC) },
        { l: ['v', 'v1', 'v2', 'v3'], say: 'Fit the cycle to the task: longer rounds like <b>50/10 or 90/20</b> for deep work. And a break means moving, not scrolling.', w: 4000 },
        { l: [], say: 'Work in <b>cycles</b>: focus hard, then really rest.' }
      ]
    }));
  })();

  /* ======================= 9. Guard Your Capacity (meeting load, saying no) ======================= */
  (function () {
    /* [meeting, hours a week, people, decision, hours after] */
    var M = [
      ['Sprint planning', 2, 8, 'keep', 2],
      ['Status meeting', 2, 10, 'async', 0],
      ['Architecture review', 2, 6, 'keep', 2],
      ['Vendor sync (no agenda)', 1, 5, 'decline', 0],
      ['Client weekly', 2, 6, 'shorten', 1],
      ['Cross-team sync', 3, 12, 'delegate', 0],
      ['1:1s with 4 reports', 4, 2, 'keep', 4],
      ['Design critique', 2, 7, 'shorten', 1]
    ];
    var FOCUS = 20, REACT = 6, CAP = 40, RATE = 6000; /* example cost per person-hour, yen */
    var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
    var MB = sum(M.map(function (m) { return m[1]; })), MA = sum(M.map(function (m) { return m[4]; }));
    var OVER = MB + FOCUS + REACT - CAP, SLACK = CAP - (MA + FOCUS + REACT);
    var STATUS_COST = M[1][1] * M[1][2] * RATE;
    if (MB !== 18 || MA !== 10 || OVER !== 4 || SLACK !== 4 || STATUS_COST !== 120000) throw new Error('te-capacity: data drifted');
    var yen = function (n) { return '¥' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
    var DEC = { keep: ['Keep', 'gray'], async: ['Written update', 'blue'], decline: ['Ask for agenda', 'red'], shorten: ['Join part', 'amber'], delegate: ['Delegate', 'purple'] };
    var STEP = { keep: 99, decline: 2, async: 3, shorten: 4, delegate: 5 };
    var BX = 40, PXH = 16, BY = 44;
    var seg = function (id, from, h, cls, label) { return I(id, BX + from * PXH, BY, label, { w: h * PXH - 2, h: 34, cls: 'tem3-cap ' + cls }); };
    var rows = M.map(function (m, i) {
      return '<div class="tem3-mr" id="tem3-k-m' + i + '"><span>' + m[0] + '</span><b id="tem3-k-h' + i + '"></b><i>' + F('{0} people', m[2]) + '</i><em id="tem3-k-d' + i + '"></em></div>';
    }).join('');
    var ids = 'tem3-k-bar tem3-k-cap tem3-k-list tem3-k-r1 tem3-k-r2 tem3-k-r3 tem3-k-r4 tem3-k-cost tem3-k-sum tem3-k-no tem3-k-yes tem3-k-moral';

    var N = notes('te-capacity', [
      ['h', '# Guard Your Capacity'],
      ['h2', 'Every yes spends hours you no longer have'],
      ['', ''],
      ['c', '# See the load'],
      ['c1', '- Capacity: the hours you really have'],
      ['c2', '- Meetings + focus work + reactive work must fit'],
      ['', ''],
      ['r', '# Four meeting rules'],
      ['r1', '- No agenda, no meeting: ask for one first'],
      ['r2', '- Information only → a written update'],
      ['r3', '- Needed for one part → join only that part'],
      ['r4', '- Someone else can go → delegate, share notes'],
      ['', ''],
      ['n', '# Say no well'],
      ['n1', '- “No, but…”: offer what you can do'],
      ['n2', '- Say what you are protecting and why'],
      ['n3', '- A yes to this is a no to something else']
    ]);

    S.push(build({
      level: 'adv', id: 'te-capacity', title: 'Guard Your Capacity', pillar: 'Boundaries', file: 'capacity.md',
      tag: 'Meetings, focus work and reactive work must fit your real hours: <b>cut meeting load</b> and say no well.',
      N: N, ids: ids,
      html:
        I('tem3-k-bar', 0, 0, '<div id="tem3-k-mt"></div>' + seg('tem3-k-sm', 0, MB, 'amber', '') + seg('tem3-k-sf', MB, FOCUS, 'purple', F('focus {0} h', FOCUS)) +
          seg('tem3-k-sr', MB + FOCUS, REACT, 'blue', F('reactive {0} h', REACT)), { w: 800, h: 90, cls: 'tem3-barw hidden' }) +
        I('tem3-k-cap', BX + CAP * PXH - 1, BY - 4, F('{0} h', CAP), { w: 2, h: 42, cls: 'tem3-capl hidden' }) +
        I('tem3-k-list', 30, 104, '<div class="hd">Yuto’s weekly meetings</div>' + rows, { w: 470, cls: 'card gray hidden' }) +
        I('tem3-k-r1', 520, 104, '<b>No agenda, no meeting.</b> Ask for an agenda first.', { w: 260, cls: 'card red tem3-small hidden' }) +
        I('tem3-k-r2', 520, 104, '<b>Information only?</b> Send a written update instead.', { w: 260, cls: 'card blue tem3-small hidden' }) +
        I('tem3-k-r3', 520, 104, '<b>Needed for one part?</b> Join only that part.', { w: 260, cls: 'card amber tem3-small hidden' }) +
        I('tem3-k-r4', 520, 104, '<b>Someone else can go?</b> Delegate; they share notes.', { w: 260, cls: 'card purple tem3-small hidden' }) +
        I('tem3-k-cost', 520, 190, F('Status meeting: {0} people × {1} h × {2} = <b>{3} a week</b>', M[1][2], M[1][1], yen(RATE), yen(STATUS_COST)) +
          '<div class="tem3-tiny">example cost per person-hour</div>', { w: 260, cls: 'card blue tem3-small hidden' }) +
        I('tem3-k-sum', 520, 104, F('<div class="hd">After the rules</div>Meetings <b>{0} h → {1} h</b> a week, {2} h of slack', MB, MA, SLACK), { w: 260, cls: 'card green tem3-small hidden' }) +
        I('tem3-k-no', 520, 200, '<div class="hd">“No, but…”</div><div class="tem3-small">“I can’t join on Thursday, but I’ll send my comments by Wednesday.”</div>', { w: 260, cls: 'card purple hidden' }) +
        I('tem3-k-yes', 520, 200, '<div class="hd">Every yes has a price</div><div class="tem3-small">One more weekly hour of meetings is one less hour of focus work.</div>', { w: 260, cls: 'card amber hidden' }) +
        moral('tem3-k-moral', 'Protect your capacity: every yes is a no to something else'),
      R: function (a, k, paint) {
        paint(a, vis(k, [[0, 'tem3-k-bar tem3-k-cap'], [1, 'tem3-k-list'], [2, 'tem3-k-r1', 2], [3, 'tem3-k-r2', 3], [3, 'tem3-k-cost', 3], [4, 'tem3-k-r3', 4], [5, 'tem3-k-r4', 5],
          [6, 'tem3-k-sum'], [7, 'tem3-k-no', 7], [8, 'tem3-k-yes'], [9, 'tem3-k-moral']]));
        var cut = function (m) { return k >= STEP[m[3]]; };
        var mh = sum(M.map(function (m) { return cut(m) ? m[4] : m[1]; }));
        a.css('tem3-k-sm', 'width', (mh * PXH - 2) + 'px'); a.text('tem3-k-sm', F('meetings {0} h', mh));
        a.move('tem3-k-sf', BX + mh * PXH, BY); a.move('tem3-k-sr', BX + (mh + FOCUS) * PXH, BY);
        var total = mh + FOCUS + REACT;
        a.text('tem3-k-mt', total > CAP ? F('Yuto’s week: <b>{0} h</b> of work for {1} h · <b>+{2} h overtime</b>', total, CAP, total - CAP) : F('Yuto’s week: <b>{0} h</b> of work for {1} h · {2} h slack', total, CAP, CAP - total));
        tone(a, 'tem3-k-bar', total > CAP ? 'red' : 'green');
        M.forEach(function (m, i) {
          var done = cut(m);
          a.text('tem3-k-h' + i, done && m[4] !== m[1] ? m[1] + '→' + m[4] + ' h' : m[1] + ' h');
          a.text('tem3-k-d' + i, done || (k >= 6 && m[3] === 'keep') ? DEC[m[3]][0] : '');
          tone(a, 'tem3-k-m' + i, done ? DEC[m[3]][1] : null);
          a.rm('tem3-k-m' + i, 'tem3-now'); if (k === STEP[m[3]]) a.add('tem3-k-m' + i, 'tem3-now');
        });
      },
      steps: [
        { l: ['h', 'c', 'c1', 'c2'], say: F('Yuto, a tech lead, has {0} hours a week. Meetings take {1}, focus work needs {2}, reactive work {3}: <b>{4} h over</b>.', CAP, MB, FOCUS, REACT, OVER), w: 4200 },
        { l: ['c2'], say: F('He lists every recurring meeting: <b>{0} hours</b> a week. Which ones need him?', MB) },
        { l: ['r', 'r1'], say: 'Rule 1, <b>no agenda, no meeting</b>: the vendor sync has none. He asks for one before he accepts.' },
        { l: ['r2'], say: F('Rule 2, <b>information only</b>: the status meeting becomes a written update. It cost {0} people {1} h every week.', M[1][2], M[1][1]), w: 3800 },
        { l: ['r3'], say: 'Rule 3, <b>join only your part</b>: half of the client weekly and half of the design critique.' },
        { l: ['r4'], say: 'Rule 4, <b>delegate</b>: a teammate goes to the cross-team sync and shares notes. It is a growth chance for them too.', w: 3800 },
        { l: ['c2'], say: F('Meetings drop from {0} h to <b>{1} h</b>. The week now fits, with {2} h of slack.', MB, MA, SLACK) },
        { l: ['n', 'n1', 'n2'], say: 'Say no well: <b>“No, but…”</b> offers what you can do, and says what you are protecting.' },
        { l: ['n3'], say: 'Every yes has a price. One more weekly meeting hour is <b>one less hour</b> of focus work.' },
        { l: [], say: 'Protect your capacity: every <b>yes</b> is a no to something else.' }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'te-wip-limits': {
      facts: [['WIP', 'Work in progress: started but not finished'],
        ['Throughput', 'How many items you finish per period'],
        ['Lead time', 'Time from starting an item to finishing it'],
        ['Little’s Law', 'Average lead time = average WIP ÷ average throughput (for a stable system)']],
      pitfalls: ['Setting a WIP limit and then quietly breaking it “just this once”.',
        'Counting blocked items as not in progress: they still take attention.',
        'Expecting the limit to shrink the backlog by itself; it speeds up each item, not the whole queue.'],
      uses: ['Personal kanban boards with a limit on the “Doing” column.',
        'Teams limit work per person so reviews and testing do not pile up.'],
      interview: [{ q: 'Why would you limit work in progress?', a: 'By Little’s Law, with the same throughput, less WIP means shorter lead time. Items finish sooner, there is less switching, and the queue stays open to re-prioritising.' }]
    },
    'te-work-cycles': {
      facts: [['Pomodoro Technique', '25 minutes of focus and a 5-minute break; a longer break after four rounds'],
        ['Recovery', 'Rest that actually restores energy: moving, water, looking away'],
        ['Sprint and recover', 'Alternating hard focus with short real breaks'],
        ['50/10, 90/20', 'Longer cycle variants for deep work']],
      pitfalls: ['Skipping breaks when you are “in the flow” every time, until you crash.',
        'Using breaks to scroll feeds, which keeps the mind busy.',
        'Following a timer so strictly that you cut off deep work you could finish in 5 minutes.'],
      uses: ['Long writing or coding sessions split into rounds with real breaks.',
        'Study sessions for exams, with a planned longer break every two hours.'],
      interview: [{ q: 'How do you stay sharp in long working sessions?', a: 'I work in cycles: focused rounds with short real breaks, and longer rounds for deep work. I look at the quality of the output, not just minutes at the desk.' }]
    },
    'te-capacity': {
      facts: [['Capacity', 'The hours you really have for work in a week'],
        ['Reactive work', 'Unplanned requests, questions and fixes'],
        ['Meeting cost', 'People × hours × cost per person-hour'],
        ['“No, but…”', 'Declining while offering an alternative you can deliver']],
      pitfalls: ['Accepting every invite because declining feels rude.',
        'Saying no with no reason or alternative, which damages trust.',
        'Cutting your own focus time first, because it has no one to defend it.'],
      uses: ['A yearly or quarterly “meeting audit” of recurring meetings.',
        'Replacing status meetings with written updates the team reads when it suits them.'],
      interview: [{ q: 'You are asked to join yet another weekly meeting. What do you do?', a: 'I check if I am needed: is there an agenda, is it information only, am I needed for one part, can someone else go? If I decline, I offer an alternative, like written comments.' }]
    }
  });
})();
