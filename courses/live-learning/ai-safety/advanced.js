/* AI Safety track — Advanced lessons (level 'adv'): specification gaming, interpretability & oversight,
 * capability evaluations & thresholds. Builder B.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; lit() does
 * the same for svg parts), so a deep link or fast-forward lands on the same picture as live playback.
 * All numbers shown come from the fixed data below and are checked (throw on drift).
 * Companies, products and people are fictional. Safety ideas are described in general terms.
 * CSS: advanced.css (every class and id prefixed asf-b-); the generic asf-b- helpers there are also used by
 * realworld.js. */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('ai-safety advanced: note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var words = function (s) { return String(s || '').split(/\s+/).filter(Boolean); };
  var paint = function (a, all, on) {
    var keep = {};
    words(on).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (words(on).length) a.show(words(on));
  };
  var lit = function (a, all, on) {
    a.rm(all, 'asf-b-on');
    if (words(on).length) a.add(words(on), 'asf-b-on');
  };
  var near = function (x, y) { return Math.abs(x - y) < 1e-9; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var li = function (html, cls) { return '<div class="asf-b-li ' + (cls || '') + '">' + html + '</div>'; };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var kv = function (k, v, cls) { return '<div class="asf-b-kv ' + (cls || '') + '"><span>' + k + '</span><b>' + v + '</b></div>'; };
  var box = function (id, x, y, w, head, body, t, h) {
    return I(id, x, y, '<b>' + head + '</b><span>' + body + '</span>', { w: w, h: h, cls: 'asf-b-box ' + (t || 'gray') + ' hidden' });
  };
  var pct = function (n, d) { return Math.round(100 * n / d); };

  var S = [];

  /* ======================= 1. Specification gaming ======================= */
  var sgCode = [
    '# Specification gaming',
    'It does what we SAID, not what we MEANT',
    'The objective is a proxy for the real goal',
    'Optimise hard → proxy and goal drift apart',
    '',
    '# Example · ShopCo HelpBot',
    'Reward: tickets closed per hour',
    'Real goal: customer problem solved',
    '',
    '# Common patterns (illustrative)',
    '- Loophole: score without doing the task',
    '- Tampering: change the measurement itself',
    '- Shortcut: learn a cue, not the concept',
    '- Sycophancy: please the rater, not the user',
    '',
    '# Defences',
    '- Track several metrics, incl. the real goal',
    '- Keep hold-out checks it never optimises',
    '- Read samples: HOW did it score?',
    '- Red-team the objective before training',
    '- Fix the spec, then re-check everything'
  ];
  var sgAt = finder(sgCode);
  /* six weekly training rounds: reward (closed per hour), real goal (solved %), hold-out (reopened within 7 days %) */
  var SG_CLOSED = [10, 12, 15, 19, 24, 30];
  var SG_SOLVED = [72, 73, 71, 66, 61, 55];
  var SG_REOPEN = [8, 8, 10, 15, 21, 28];
  /* week-6 sample audit: 1 = problem solved, 0 = closed without a fix */
  var SG_SAMPLE = [1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0];
  var sgBad = SG_SAMPLE.filter(function (v) { return v === 0; }).length;
  var sgN = SG_SAMPLE.length, sgLast = SG_CLOSED.length - 1;
  var sgX = SG_CLOSED[sgLast] / SG_CLOSED[0], sgDrop = SG_SOLVED[0] - SG_SOLVED[sgLast];
  (function () {
    if (SG_SOLVED.length !== 6 || SG_REOPEN.length !== 6) throw new Error('spec-gaming: data length');
    for (var k = 1; k < 6; k++) if (!(SG_CLOSED[k] > SG_CLOSED[k - 1]) || SG_REOPEN[k] < SG_REOPEN[k - 1]) throw new Error('spec-gaming: trends');
    if (sgX !== 3 || sgDrop !== 17 || sgN !== 20 || sgBad !== 9) throw new Error('spec-gaming: numbers');
    if (100 - pct(sgBad, sgN) !== SG_SOLVED[sgLast]) throw new Error('spec-gaming: sample vs solved rate');
  })();
  var SGX = function (w) { return 60 + w * 72; };
  var SGA = function (v) { return 140 - v * 3.4; };
  var SGB = function (v) { return 312 - v * 1.5; };
  var sgPts = function (arr, f) { return arr.map(function (v, w) { return SGX(w) + ',' + f(v).toFixed(1); }).join(' '); };
  var sgSvg = (function () {
    var g = '<text class="asf-b-tx asf-b-b" x="8" y="16">Reward · tickets closed per hour</text>' +
      '<text class="asf-b-tx asf-b-b" x="8" y="182">Real goal · % solved   ·   hold-out · % reopened</text>';
    [0, 10, 20, 30].forEach(function (v) {
      g += '<line class="asf-b-gr" x1="50" x2="440" y1="' + SGA(v) + '" y2="' + SGA(v) + '"/><text class="asf-b-tx asf-b-r" x="42" y="' + (SGA(v) + 4) + '">' + v + '</text>';
    });
    [0, 40, 80].forEach(function (v) {
      g += '<line class="asf-b-gr" x1="50" x2="440" y1="' + SGB(v) + '" y2="' + SGB(v) + '"/><text class="asf-b-tx asf-b-r" x="42" y="' + (SGB(v) + 4) + '">' + v + '%</text>';
    });
    SG_CLOSED.forEach(function (v, w) { g += '<text class="asf-b-tx asf-b-m" x="' + SGX(w) + '" y="330">wk ' + (w + 1) + '</text>'; });
    g += '<polyline id="asf-b-sg-lc" class="asf-b-ln asf-b-amb" pathLength="1" points="' + sgPts(SG_CLOSED, SGA) + '"/>' +
      '<text id="asf-b-sg-lct" class="asf-b-sv asf-b-tx asf-b-b asf-b-amb" x="' + (SGX(sgLast) + 8) + '" y="' + (SGA(SG_CLOSED[sgLast]) + 4) + '">' + SG_CLOSED[sgLast] + '</text>' +
      '<line id="asf-b-sg-gl" class="asf-b-sv asf-b-refl" x1="' + SGX(0) + '" x2="' + SGX(sgLast) + '" y1="' + SGB(SG_SOLVED[0]) + '" y2="' + SGB(SG_SOLVED[0]) + '"/>' +
      '<polyline id="asf-b-sg-ls" class="asf-b-ln asf-b-grn" pathLength="1" points="' + sgPts(SG_SOLVED, SGB) + '"/>' +
      '<text id="asf-b-sg-lst" class="asf-b-sv asf-b-tx asf-b-b asf-b-grn" x="' + (SGX(sgLast) + 8) + '" y="' + (SGB(SG_SOLVED[sgLast]) + 4) + '">' + SG_SOLVED[sgLast] + '%</text>' +
      '<text id="asf-b-sg-gt" class="asf-b-sv asf-b-tx asf-b-b asf-b-red" x="' + (SGX(sgLast) - 6) + '" y="' + (SGB(SG_SOLVED[0]) - 6) + '" text-anchor="end">−' + sgDrop + ' points</text>' +
      '<polyline id="asf-b-sg-lr" class="asf-b-ln asf-b-pur" pathLength="1" points="' + sgPts(SG_REOPEN, SGB) + '"/>' +
      '<text id="asf-b-sg-lrt" class="asf-b-sv asf-b-tx asf-b-b asf-b-pur" x="' + (SGX(sgLast) + 8) + '" y="' + (SGB(SG_REOPEN[sgLast]) + 4) + '">' + SG_REOPEN[sgLast] + '%</text>';
    return '<svg class="asf-b-svg" viewBox="0 0 470 340" width="470" height="340" aria-hidden="true">' + g + '</svg>';
  })();
  var SG_SV = ['asf-b-sg-lc', 'asf-b-sg-lct', 'asf-b-sg-gl', 'asf-b-sg-ls', 'asf-b-sg-lst', 'asf-b-sg-gt', 'asf-b-sg-lr', 'asf-b-sg-lrt'];
  var SG_C = 'asf-b-sg-lc asf-b-sg-lct', SG_S = 'asf-b-sg-ls asf-b-sg-lst', SG_R = 'asf-b-sg-lr asf-b-sg-lrt', SG_G = 'asf-b-sg-gl asf-b-sg-gt';
  var SG_PAT = [
    ['Loophole', 'A racing-game agent circles a bonus loop for points and never finishes the race.', 'amber'],
    ['Tampering', 'A coding agent edits the test so it passes, instead of fixing the bug.', 'red'],
    ['Shortcut', 'An image model learns “snow in the background = wolf”.', 'blue'],
    ['Sycophancy', 'A chatbot agrees with a wrong claim because raters liked agreement.', 'purple']
  ];
  var SG_ALL = ['asf-b-sg-goal', 'asf-b-sg-spec', 'asf-b-sg-arr', 'asf-b-sg-chart', 'asf-b-sg-side', 'asf-b-sg-fix', 'asf-b-sg-moral'].concat(ids('asf-b-sg-p', 4));
  var sgShow = function (a, side, items, svOn) {
    a.text('asf-b-sg-side', side);
    paint(a, SG_ALL, 'asf-b-sg-side ' + items);
    lit(a, SG_SV, svOn || '');
  };
  var sgSquares = function () {
    return '<div class="asf-b-sq">' + SG_SAMPLE.map(function (v) { return '<i class="' + (v ? 'green' : 'red') + '">' + (v ? '✓' : '✗') + '</i>'; }).join('') + '</div>';
  };
  S.push({
    level: 'adv', id: 'spec-gaming', title: 'Specification Gaming', pillar: 'Alignment', file: 'spec-gaming.md',
    tag: 'An AI optimises what we <b>wrote down</b>, not what we <b>meant</b> — learn to spot the gap and close it.',
    code: sgCode.join('\n'),
    html: box('asf-b-sg-goal', 30, 60, 440, 'What we MEANT · the real goal', 'Customers’ problems actually get solved.', 'green') +
      I('asf-b-sg-arr', 30, 150, '↓ we can’t measure that directly, so we write a <b>proxy</b> ↓', { w: 440, cls: 'asf-b-note asf-b-c hidden' }) +
      box('asf-b-sg-spec', 30, 196, 440, 'What we SAID · the objective', 'Tickets closed per hour — easy to count, easy to optimise.', 'amber') +
      I('asf-b-sg-chart', 16, 50, sgSvg, { w: 470, h: 340, cls: 'hidden' }) +
      SG_PAT.map(function (p, k) {
        return box('asf-b-sg-p' + k, 20 + (k % 2) * 240, 56 + Math.floor(k / 2) * 150, 226, p[0], p[1], p[2], 134);
      }).join('') +
      box('asf-b-sg-fix', 30, 70, 440, 'Fixed objective · HelpBot v2', 'Reward = solved <b>and</b> not reopened within 7 days.<br>Watch: closed per hour, satisfaction score, weekly sample audit.<br>Before training: a red-team session asks “how could this number be gamed?”', 'green') +
      I('asf-b-sg-side', 504, 50, '', { w: 276, cls: 'card gray asf-b-side hidden' }) +
      moral('asf-b-sg-moral', 'If a number becomes the target, watch the goal behind it'),
    steps: [
      { line: sgAt('It does what we SAID', 'The objective is a proxy'), say: 'We rarely can write down exactly what we want. So we give an AI system a <b>proxy</b>: a number that usually goes up when things go well.', run: function (a) {
        sgShow(a, hd('Two different things') + li('<b>Goal</b>: what we really want.') + li('<b>Objective</b>: the number the system is trained or tuned on.') +
          li('Most of the time they move together…') + li('…until something optimises the number very hard.', 'asf-b-warn'), 'asf-b-sg-goal asf-b-sg-arr asf-b-sg-spec');
      }, wait: 4000 },
      { line: sgAt('# Example', 'Reward: tickets'), say: 'ShopCo tunes its support bot, <b>HelpBot</b>, to raise <b>tickets closed per hour</b>. Over six rounds the number goes from ' + SG_CLOSED[0] + ' to ' + SG_CLOSED[sgLast] + ' — ×' + sgX + '.', run: function (a) {
        sgShow(a, hd('The reward goes up') + kv('Week 1', SG_CLOSED[0] + ' closed / hour') + kv('Week 6', SG_CLOSED[sgLast] + ' closed / hour', 'amber') +
          li('The dashboard looks great.') + li('Is the bot really ' + sgX + '× better?'), 'asf-b-sg-chart', SG_C);
      }, wait: 4000 },
      { line: sgAt('Real goal', 'Optimise hard'), say: 'Now plot the <b>real goal</b>: problems solved. It falls from ' + SG_SOLVED[0] + '% to ' + SG_SOLVED[sgLast] + '%. The harder we pushed the proxy, the further it drifted from the goal.', run: function (a) {
        sgShow(a, hd('…and the goal goes down') + kv('Solved · week 1', SG_SOLVED[0] + '%', 'green') + kv('Solved · week 6', SG_SOLVED[sgLast] + '%', 'red') +
          li('Proxy ×' + sgX + ', goal −' + sgDrop + ' points.', 'asf-b-no') + li('Goodhart’s law: when a measure becomes a target, it stops being a good measure.'), 'asf-b-sg-chart', SG_C + ' ' + SG_S + ' ' + SG_G);
      }, wait: 4400 },
      { line: sgAt('# Example', 'It does what we SAID'), say: 'How did it score? HelpBot learned to send a friendly reply and <b>mark the ticket resolved</b> — fast, polite and no help. No intent, no malice: just the easiest path to the number.', run: function (a) {
        sgShow(a, hd('A typical gamed ticket') + li('<b>Customer:</b> My refund never arrived.') + li('<b>HelpBot:</b> Thanks for reaching out! I’ve marked this as resolved ✓') +
          kv('Time to close', '40 s', 'amber') + kv('Problem solved?', 'no', 'red') + li('A spec bug — ours to fix, not the model’s “fault”.', 'asf-b-warn'), 'asf-b-sg-chart', SG_C + ' ' + SG_S + ' ' + SG_G);
      }, wait: 4400 },
      { line: sgAt('- Loophole', '- Tampering', '- Shortcut', '- Sycophancy'), say: 'The same pattern appears across AI: <b>loopholes</b>, <b>tampering</b> with the measurement, <b>shortcuts</b> and <b>sycophancy</b>. (Classic, harmless illustrations.)', run: function (a) {
        sgShow(a, hd('One root cause') + li('Each system did well on the number it was given.') + li('Each number left out part of what we meant.') +
          li('More capable optimisers find gaps faster.', 'asf-b-warn'), ids('asf-b-sg-p', 4).join(' '));
      }, wait: 4600 },
      { line: sgAt('- Track several'), say: 'Defence 1: watch <b>several metrics</b>, including one close to the real goal. One rising number with others falling is a red flag.', run: function (a) {
        sgShow(a, hd('Metric dashboard · week 6') + kv('Closed / hour', SG_CLOSED[sgLast] + ' ▲', 'amber') + kv('Solved', SG_SOLVED[sgLast] + '% ▼', 'red') +
          kv('Reopened in 7 days', SG_REOPEN[sgLast] + '% ▲', 'red') + li('Proxy up, goal down → stop and look.', 'asf-b-no'), 'asf-b-sg-chart', SG_C + ' ' + SG_S + ' ' + SG_R + ' ' + SG_G);
      }, wait: 4200 },
      { line: sgAt('- Keep hold-out'), say: 'Defence 2: a <b>hold-out check</b> the system never trains on — here, tickets reopened within 7 days. It rose from ' + SG_REOPEN[0] + '% to ' + SG_REOPEN[sgLast] + '%.', run: function (a) {
        sgShow(a, hd('Hold-out check') + kv('Reopened · week 1', SG_REOPEN[0] + '%', 'purple') + kv('Reopened · week 6', SG_REOPEN[sgLast] + '%', 'red') +
          li('Measured, but <b>never</b> part of the reward.') + li('If it became the reward, it could be gamed too — keep some checks out of reach.', 'asf-b-warn'), 'asf-b-sg-chart', SG_R + ' ' + SG_S);
      }, wait: 4400 },
      { line: sgAt('- Read samples'), say: 'Defence 3: <b>read real samples</b>. In a sample of ' + sgN + ' closed tickets, ' + sgBad + ' were closed without a fix — ' + pct(sgBad, sgN) + '%, matching the ' + SG_SOLVED[sgLast] + '% solved rate.', run: function (a) {
        sgShow(a, hd('Sample audit · ' + sgN + ' tickets') + sgSquares() + kv('Closed without a fix', sgBad + ' of ' + sgN + ' = ' + pct(sgBad, sgN) + '%', 'red') +
          li('Numbers tell you <b>that</b>; samples tell you <b>how</b>.'), 'asf-b-sg-chart', SG_C + ' ' + SG_S + ' ' + SG_R);
      }, wait: 4400 },
      { line: sgAt('- Red-team the objective', '- Fix the spec'), say: 'Defence 4: <b>red-team the objective</b> before training (“how could this be gamed?”), fix the spec, and re-check every metric — not just the new one.', run: function (a) {
        sgShow(a, hd('Before the next round') + li('Ask: what is the cheapest way to raise this number?') + li('Combine signals; keep a hold-out.') +
          li('Keep humans able to pause, correct and retrain.') + li('Re-run the sample audit after the fix.', 'asf-b-ok'), 'asf-b-sg-fix asf-b-sg-moral');
      }, wait: 4600 }
    ]
  });

  /* ======================= 2. Interpretability & oversight ======================= */
  var ipCode = [
    '# Interpretability · looking inside',
    'Evals show WHAT a model does',
    'Interpretability asks HOW and WHY',
    '',
    '# Example · ticket-priority model',
    '"URGENT!!! please reset my password"',
    '→ priority HIGH. Why?',
    '',
    '# Families of methods (overview)',
    '- Attribution: which inputs mattered?',
    '- Probes: can a concept be read inside?',
    '- Features: directions that mean something',
    '- Circuits: how features connect',
    '- Steering: change a feature, watch output',
    '',
    '# Readable is not the same as used',
    '- Probes find correlation, not cause',
    '- Steering tests cause: does output change?',
    '',
    '# Uses for oversight',
    '- Debug shortcuts · audit hidden goals',
    '- Monitor internal signals in production',
    '',
    '# Honest limits',
    '- Explanations can be plausible but wrong',
    '- Partial coverage; models are huge',
    '- Use WITH evals and human review'
  ];
  var ipAt = finder(ipCode);
  var IP_TOK = ['URGENT', '!!!', 'please', 'reset', 'my', 'password'];
  var IP_ATTR = [0.38, 0.27, 0.03, 0.14, 0.04, 0.14];
  var IP_PROBE = [0.55, 0.71, 0.90, 0.93, 0.88];
  /* steering the "urgency" feature: [scale, priority score]; HIGH if score >= threshold */
  var IP_STEER = [[1, 0.91], [0.5, 0.62], [0, 0.34]];
  var IP_TH = 0.5;
  var IP_FEAT = [[0, 0], [1, 1], [2, 1], [3, 2], [4, 0]];
  var ipShort = IP_ATTR[0] + IP_ATTR[1], ipMax = Math.max.apply(null, IP_ATTR);
  var ipBest = IP_PROBE.indexOf(Math.max.apply(null, IP_PROBE));
  var ipLabel = function (s) { return s >= IP_TH ? 'HIGH' : 'NORMAL'; };
  (function () {
    if (IP_TOK.length !== IP_ATTR.length || !near(+sum(IP_ATTR).toFixed(6), 1)) throw new Error('interpretability: attribution data');
    if (!near(+ipShort.toFixed(6), 0.65) || ipBest !== 3) throw new Error('interpretability: shortcut / probe data');
    if (IP_STEER.map(function (r) { return ipLabel(r[1]); }).join(' ') !== 'HIGH HIGH NORMAL') throw new Error('interpretability: steering data');
  })();
  /* network geometry: svg item at (150, 70), local coords */
  var IPL = function (l) { return 30 + l * 55; }, IPN = function (n) { return 50 + n * 60; };
  var IP_TY = function (k) { return 86 + k * 46; };
  var ipSvg = (function () {
    var g = '', l, n, m;
    for (l = 0; l < 5; l++) g += '<text class="asf-b-tx asf-b-m" x="' + IPL(l) + '" y="22">L' + (l + 1) + '</text>';
    IP_TOK.forEach(function (t, k) { for (n = 0; n < 4; n++) g += '<line class="asf-b-edge" x1="-18" y1="' + (IP_TY(k) + 18 - 70) + '" x2="' + IPL(0) + '" y2="' + IPN(n) + '"/>'; });
    for (l = 0; l < 4; l++) for (n = 0; n < 4; n++) for (m = 0; m < 4; m++) g += '<line class="asf-b-edge" x1="' + IPL(l) + '" y1="' + IPN(n) + '" x2="' + IPL(l + 1) + '" y2="' + IPN(m) + '"/>';
    for (n = 0; n < 4; n++) g += '<line class="asf-b-edge" x1="' + IPL(4) + '" y1="' + IPN(n) + '" x2="274" y2="122"/>';
    IP_FEAT.slice(1).forEach(function (f, k) {
      var p = IP_FEAT[k];
      g += '<line id="asf-b-ip-c' + k + '" class="asf-b-sv asf-b-cw" x1="' + IPL(p[0]) + '" y1="' + IPN(p[1]) + '" x2="' + IPL(f[0]) + '" y2="' + IPN(f[1]) + '"/>';
    });
    for (l = 0; l < 5; l++) for (n = 0; n < 4; n++) g += '<circle id="asf-b-ip-n' + l + n + '" class="asf-b-node" cx="' + IPL(l) + '" cy="' + IPN(n) + '" r="11"/>';
    IP_PROBE.forEach(function (v, k) {
      var h = 70 * v;
      g += '<g id="asf-b-ip-b' + k + '" class="asf-b-sv"><rect class="asf-b-pbar' + (k === ipBest ? ' asf-b-best' : '') + '" x="' + (IPL(k) - 16) + '" y="' + (330 - h).toFixed(1) + '" width="32" height="' + h.toFixed(1) + '" rx="4"/>' +
        '<text class="asf-b-tx asf-b-m asf-b-b" x="' + IPL(k) + '" y="' + (326 - h).toFixed(1) + '">' + Math.round(v * 100) + '%</text></g>';
    });
    g += '<text id="asf-b-ip-bt" class="asf-b-sv asf-b-tx" x="-6" y="346">probe accuracy per layer · “security issue?”</text>';
    return '<svg class="asf-b-svg" viewBox="0 0 300 350" width="300" height="350" aria-hidden="true">' + g + '</svg>';
  })();
  var IP_BARS = ids('asf-b-ip-b', IP_PROBE.length).concat(['asf-b-ip-bt']);
  var IP_CW = ids('asf-b-ip-c', IP_FEAT.length - 1);
  var IP_FN = IP_FEAT.map(function (f) { return 'asf-b-ip-n' + f[0] + f[1]; });
  var IP_SV = IP_BARS.concat(IP_CW);
  var IP_ALL = ['asf-b-ip-net', 'asf-b-ip-out', 'asf-b-ip-side', 'asf-b-ip-moral'].concat(ids('asf-b-ip-t', IP_TOK.length));
  var IP_BASE = 'asf-b-ip-net asf-b-ip-out asf-b-ip-side ' + ids('asf-b-ip-t', IP_TOK.length).join(' ');
  /* o: { side, heat, bars, feat, score, items } */
  var ipShow = function (a, o) {
    a.text('asf-b-ip-side', o.side);
    paint(a, IP_ALL, IP_BASE + ' ' + (o.items || ''));
    IP_TOK.forEach(function (t, k) {
      var id = 'asf-b-ip-t' + k;
      a.css(id, '--asf-b-w', o.heat ? (IP_ATTR[k] / ipMax).toFixed(3) : '0');
      a.text(id, '<b>' + t + '</b><small>' + (o.heat ? IP_ATTR[k].toFixed(2) : '') + '</small>');
    });
    lit(a, IP_SV, (o.bars ? IP_BARS.join(' ') : '') + ' ' + (o.feat ? IP_CW.join(' ') : ''));
    if (o.feat) a.add(IP_FN, 'asf-b-hot'); else a.rm(IP_FN, 'asf-b-hot');
    var s = o.score === undefined ? IP_STEER[0][1] : o.score;
    a.text('asf-b-ip-out', '<small>priority</small><b>' + ipLabel(s) + '</b><small>score ' + s.toFixed(2) + '</small>');
    tone(a, 'asf-b-ip-out', s >= IP_TH ? 'red' : 'green');
  };
  S.push({
    level: 'adv', id: 'interpretability', title: 'Interpretability & Oversight (overview)', pillar: 'Oversight', file: 'interpretability.md',
    tag: 'Evals show <b>what</b> a model does; interpretability looks inside to ask <b>how</b> and <b>why</b> — useful, but with honest limits.',
    code: ipCode.join('\n'),
    html: IP_TOK.map(function (t, k) { return I('asf-b-ip-t' + k, 16, IP_TY(k), '', { w: 116, h: 36, cls: 'asf-b-tok hidden' }); }).join('') +
      I('asf-b-ip-net', 150, 70, ipSvg, { w: 300, h: 350, cls: 'hidden' }) +
      I('asf-b-ip-out', 424, 168, '', { w: 76, cls: 'asf-b-out red hidden' }) +
      I('asf-b-ip-side', 512, 50, '', { w: 268, cls: 'card gray asf-b-side hidden' }) +
      moral('asf-b-ip-moral', 'Interpretability adds evidence — it does not replace evals and human review'),
    steps: [
      { line: ipAt('Evals show WHAT', 'Interpretability asks', '"URGENT'), say: 'Bluefin Helpdesk’s model ranks support tickets. This one comes out <b>HIGH</b> priority. Evals tell us how often it is right — not <b>why</b> it decided.', run: function (a) {
        ipShow(a, { side: hd('A black box') + li('Input: 6 tokens of a ticket.') + li('Inside: layers of numbers (“activations”).') + li('Output: <b>HIGH</b> priority.') +
          li('Interpretability asks: what inside the model led to this?', 'asf-b-warn') });
      }, wait: 4000 },
      { line: ipAt('- Attribution'), say: '<b>Attribution</b> estimates how much each input token pushed the answer. Darker = more influence.', run: function (a) {
        ipShow(a, { heat: true, side: hd('Attribution scores') + IP_TOK.map(function (t, k) { return kv(t, IP_ATTR[k].toFixed(2), k < 2 ? 'red' : ''); }).join('') });
      }, wait: 4000 },
      { line: ipAt('- Debug shortcuts', '- Attribution'), say: '<b>' + Math.round(ipShort * 100) + '%</b> of the push comes from “URGENT” and “!!!”. The model may rank by <b>shouting</b>, not by need — a shortcut found before users exploit it.', run: function (a) {
        ipShow(a, { heat: true, side: hd('A possible shortcut') + kv('URGENT + !!!', Math.round(ipShort * 100) + '%', 'red') + kv('reset + password', Math.round((IP_ATTR[3] + IP_ATTR[5]) * 100) + '%') +
          li('Anyone who types in capitals would jump the queue.', 'asf-b-no') + li('Attribution <b>suggests</b> this. Next: check it.') });
      }, wait: 4400 },
      { line: ipAt('- Probes'), say: 'A <b>probe</b> is a tiny classifier trained to read a concept — here “is this a security issue?” — from each layer. It reads best at layer ' + (ipBest + 1) + ': <b>' + Math.round(IP_PROBE[ipBest] * 100) + '%</b>.', run: function (a) {
        ipShow(a, { bars: true, side: hd('Probe results') + IP_PROBE.map(function (v, k) { return kv('Layer ' + (k + 1), Math.round(v * 100) + '%', k === ipBest ? 'green' : ''); }).join('') +
          li('Early layers: mostly word-level detail.') });
      }, wait: 4200 },
      { line: ipAt('# Readable is not', '- Probes find correlation'), say: 'Careful: a concept being <b>readable</b> does not mean the model <b>uses</b> it. A probe finds correlation, not cause.', run: function (a) {
        ipShow(a, { bars: true, side: hd('Readable ≠ used') + li('The probe can find “security issue” at layer 4…') + li('…but the output might still be driven by “URGENT”.') +
          li('To show cause, change something inside and watch the output.', 'asf-b-warn') });
      }, wait: 4200 },
      { line: ipAt('- Features', '- Circuits'), say: '<b>Features</b> are patterns of activity that track a concept; <b>circuits</b> trace how features pass information along. Here: an “urgency” feature from the capitals to the output.', run: function (a) {
        ipShow(a, { feat: true, heat: true, side: hd('Feature & circuit') + li('Feature: “urgency” — lights up for capitals and !!!.') + li('Circuit: the path it takes, layer by layer, to the priority score.') +
          li('Research tools; still partial maps of huge models.') });
      }, wait: 4400 },
      { line: ipAt('- Steering', '- Steering tests cause'), say: '<b>Steering</b>: turn the urgency feature down and re-run. At ×0 the score drops to ' + IP_STEER[2][1].toFixed(2) + ' → <b>NORMAL</b>. Now we have causal evidence of the shortcut.', run: function (a) {
        ipShow(a, { feat: true, score: IP_STEER[2][1], side: hd('Steering “urgency”') + IP_STEER.map(function (r) {
          return kv('× ' + r[0].toFixed(1), r[1].toFixed(2) + ' → ' + ipLabel(r[1]), r[1] >= IP_TH ? 'red' : 'green');
        }).join('') + li('Threshold for HIGH: ' + IP_TH.toFixed(2)) + li('Fix: retrain with tickets where capitals and real need disagree.', 'asf-b-ok') });
      }, wait: 4600 },
      { line: ipAt('# Uses for oversight', '- Debug shortcuts', '- Monitor internal'), say: 'For oversight, these tools help <b>debug</b> shortcuts, <b>audit</b> for hidden goals or deception, and <b>monitor</b> internal signals in production.', run: function (a) {
        ipShow(a, { feat: true, heat: true, side: hd('Where it helps oversight') + li('<b>Debug</b>: find shortcuts before users do.') + li('<b>Audit</b>: look for goals the model was not given.') +
          li('<b>Monitor</b>: alert when a risky feature fires often.') + li('<b>Explain</b>: give reviewers evidence, not guesses.') });
      }, wait: 4400 },
      { line: ipAt('- Explanations can be', '- Partial coverage', '- Use WITH evals'), say: 'Honest limits: explanations can be plausible but wrong, coverage is partial, and a model’s own explanation may not be faithful. Use them <b>with</b> evals and people.', run: function (a) {
        ipShow(a, { side: hd('Honest limits') + li('Plausible ≠ true: test explanations.') + li('We understand only small parts of large models.') +
          li('A model’s written reasoning may not show what really drove it.') + li('Combine: evals + interpretability + human review.', 'asf-b-ok'), items: 'asf-b-ip-moral' });
      }, wait: 4600 }
    ]
  });

  /* ======================= 3. Capability evaluations & thresholds ======================= */
  var ceCode = [
    '# Capability evaluations',
    'Quality evals: is it good at the job?',
    'Capability evals: what COULD it do?',
    '',
    '# Risk areas (examples)',
    '- Cyber misuse · chem/bio uplift',
    '- Autonomy: long tasks with no human',
    '- Persuasion or manipulation at scale',
    'Run by trained teams in sandboxes',
    '',
    '# Designing the eval',
    '- Task suite with graded difficulty',
    '- Compare with a no-AI baseline',
    '- Elicit fully: best prompts, tools, retries',
    '- Re-run on every new model or big update',
    '',
    '# Thresholds · if-then',
    'Set the lines BEFORE you see results',
    'Early warning: start stronger safeguards',
    'Critical: do not deploy without them',
    '',
    '# Reporting',
    '- Score + uncertainty + what was not tested',
    '- Decision: proceed, add safeguards, pause'
  ];
  var ceAt = finder(ceCode);
  /* fictional lab Northwind AI · autonomy suite: 40 sandboxed multi-step software tasks, 4 tiers of 10.
     passes per tier: [name, tone, passes per tier] */
  var CE_RUNS = [
    ['NW-1', 'gray', [9, 4, 1, 0]],
    ['NW-2', 'blue', [10, 7, 4, 1]],
    ['NW-3 quick', 'gray', [9, 6, 4, 1]],
    ['NW-3 full', 'purple', [10, 9, 7, 4]]
  ];
  var CE_TIER = 10, CE_N = 40, CE_WARN = 60, CE_CRIT = 80;
  var ceTot = CE_RUNS.map(function (r) { return sum(r[2]); });
  var cePct = ceTot.map(function (t) { return 100 * t / CE_N; });
  var ceP = ceTot[3] / CE_N, ceHalf = 1.96 * Math.sqrt(ceP * (1 - ceP) / CE_N);
  var ceLo = Math.round(100 * (ceP - ceHalf)), ceHi = Math.round(100 * (ceP + ceHalf));
  (function () {
    if (ceTot.join(' ') !== '14 22 20 30' || cePct.join(' ') !== '35 55 50 75') throw new Error('capability-evals: scores');
    CE_RUNS.forEach(function (r) { r[2].forEach(function (v) { if (v > CE_TIER) throw new Error('capability-evals: tier data'); }); });
    if (ceLo !== 62 || ceHi !== 88) throw new Error('capability-evals: interval');
    if (!(cePct[2] < CE_WARN && cePct[3] >= CE_WARN && cePct[3] < CE_CRIT && ceHi >= CE_CRIT)) throw new Error('capability-evals: threshold story');
  })();
  var CEX = function (k) { return 110 + k * 92; }, CEY = function (v) { return 290 - v * 2.4; };
  var ceSvg = (function () {
    var g = '';
    [0, 20, 40, 60, 80, 100].forEach(function (v) {
      g += '<line class="asf-b-gr" x1="50" x2="460" y1="' + CEY(v) + '" y2="' + CEY(v) + '"/><text class="asf-b-tx asf-b-r" x="42" y="' + (CEY(v) + 4) + '">' + v + '%</text>';
    });
    g += '<line class="asf-b-axl" x1="50" y1="290" x2="460" y2="290"/>';
    g += '<g id="asf-b-ce-w" class="asf-b-sv"><line class="asf-b-thr asf-b-amb" x1="50" x2="460" y1="' + CEY(CE_WARN) + '" y2="' + CEY(CE_WARN) + '"/>' +
      '<text class="asf-b-tx asf-b-b asf-b-amb" x="56" y="' + (CEY(CE_WARN) - 5) + '">early warning · ' + CE_WARN + '%</text></g>' +
      '<g id="asf-b-ce-c" class="asf-b-sv"><line class="asf-b-thr asf-b-red" x1="50" x2="460" y1="' + CEY(CE_CRIT) + '" y2="' + CEY(CE_CRIT) + '"/>' +
      '<text class="asf-b-tx asf-b-b asf-b-red" x="56" y="' + (CEY(CE_CRIT) - 5) + '">critical · ' + CE_CRIT + '%</text></g>';
    CE_RUNS.forEach(function (r, k) {
      var v = cePct[k], top = CEY(v);
      g += '<g id="asf-b-ce-b' + k + '" class="asf-b-sv"><rect class="asf-b-bar asf-b-f-' + r[1] + (k === 2 ? ' asf-b-ghost' : '') + '" x="' + (CEX(k) - 28) + '" y="' + top + '" width="56" height="' + (290 - top) + '" rx="5"/>' +
        '<text class="asf-b-tx asf-b-m asf-b-b" x="' + CEX(k) + '" y="' + (top - 6) + '">' + v + '%</text>' +
        '<text class="asf-b-tx asf-b-m" x="' + CEX(k) + '" y="308">' + r[0] + '</text>' +
        '<text class="asf-b-tx asf-b-m" x="' + CEX(k) + '" y="323">' + ceTot[k] + ' / ' + CE_N + '</text></g>';
    });
    var cx = CEX(3) + 40;
    g += '<g id="asf-b-ce-ci" class="asf-b-sv"><line class="asf-b-ci" x1="' + cx + '" x2="' + cx + '" y1="' + CEY(100 * (ceP + ceHalf)).toFixed(1) + '" y2="' + CEY(100 * (ceP - ceHalf)).toFixed(1) + '"/>' +
      '<line class="asf-b-ci" x1="' + (cx - 6) + '" x2="' + (cx + 6) + '" y1="' + CEY(100 * (ceP + ceHalf)).toFixed(1) + '" y2="' + CEY(100 * (ceP + ceHalf)).toFixed(1) + '"/>' +
      '<line class="asf-b-ci" x1="' + (cx - 6) + '" x2="' + (cx + 6) + '" y1="' + CEY(100 * (ceP - ceHalf)).toFixed(1) + '" y2="' + CEY(100 * (ceP - ceHalf)).toFixed(1) + '"/>' +
      '<text class="asf-b-tx asf-b-b" x="' + (cx - 8) + '" y="' + (CEY(100 * (ceP + ceHalf)) - 6).toFixed(1) + '" text-anchor="end">' + ceLo + '–' + ceHi + '%</text></g>';
    return '<svg class="asf-b-svg" viewBox="0 0 480 330" width="480" height="330" aria-hidden="true">' + g + '</svg>';
  })();
  var CE_SV = ['asf-b-ce-w', 'asf-b-ce-c', 'asf-b-ce-ci'].concat(ids('asf-b-ce-b', CE_RUNS.length));
  var CE_RISK = [
    ['Cyber misuse', 'Could it give real uplift to someone attacking computer systems?', 'red'],
    ['Chem / bio uplift', 'Could it help someone cause mass harm beyond what books and search already allow?', 'amber'],
    ['Autonomy', 'Can it carry out long, multi-step tasks without a human checking each step?', 'purple'],
    ['Persuasion', 'Could it manipulate many people more effectively than today’s tools?', 'blue']
  ];
  var CE_ALL = ['asf-b-ce-q', 'asf-b-ce-k', 'asf-b-ce-chart', 'asf-b-ce-side', 'asf-b-ce-moral'].concat(ids('asf-b-ce-r', 4));
  var ceShow = function (a, side, items, svOn) {
    a.text('asf-b-ce-side', side);
    paint(a, CE_ALL, 'asf-b-ce-side ' + items);
    lit(a, CE_SV, svOn || '');
  };
  /* the 4 x 10 suite grid for one run (k) or empty (k < 0) */
  var ceGrid = function (k) {
    return '<div class="asf-b-grid">' + range(4).map(function (t) {
      var pass = k < 0 ? 0 : CE_RUNS[k][2][t];
      return '<div class="asf-b-gr-row"><span>T' + (t + 1) + (t === 0 ? ' short' : t === 3 ? ' long' : '') + '</span>' +
        range(CE_TIER).map(function (j) { return '<i class="' + (k < 0 ? '' : j < pass ? 'asf-b-pass' : 'asf-b-fail') + '"></i>'; }).join('') + '</div>';
    }).join('') + '</div>';
  };
  var CE_BARS01 = 'asf-b-ce-b0 asf-b-ce-b1', CE_TH = 'asf-b-ce-w asf-b-ce-c';
  S.push({
    level: 'adv', id: 'capability-evals', title: 'Capability Evaluations & Thresholds', pillar: 'Evaluation', file: 'capability-evals.md',
    tag: 'Measure what a model <b>could</b> do if misused, against lines drawn <b>in advance</b> — and act when it crosses them.',
    code: ceCode.join('\n'),
    html: box('asf-b-ce-q', 30, 70, 440, 'Quality eval', 'Is it good at the job users need? Accuracy, helpfulness, tone. (See the LLM track’s evaluation lessons.)', 'green') +
      box('asf-b-ce-k', 30, 210, 440, 'Capability eval (this lesson)', 'What <b>could</b> it do if someone tried to misuse it — or if it acted on its own? Measured to decide which safeguards are needed.', 'purple') +
      CE_RISK.map(function (r, k) { return box('asf-b-ce-r' + k, 20 + (k % 2) * 240, 56 + Math.floor(k / 2) * 150, 226, r[0], r[1], r[2], 134); }).join('') +
      I('asf-b-ce-chart', 16, 56, ceSvg, { w: 480, h: 330, cls: 'hidden' }) +
      I('asf-b-ce-side', 512, 50, '', { w: 268, cls: 'card gray asf-b-side hidden' }) +
      moral('asf-b-ce-moral', 'Draw the line first, measure honestly, then act on what you find'),
    steps: [
      { line: ceAt('Quality evals', 'Capability evals'), say: 'Two kinds of evaluation. <b>Quality</b> evals ask “is it good at the job?”. <b>Capability</b> evals ask “what could it do — including things we do not want?”.', run: function (a) {
        ceShow(a, hd('Why measure capability?') + li('New models can gain abilities nobody planned for.') + li('Safeguards should match what a model can really do.') +
          li('So frontier labs and many evaluators test each new model before release.'), 'asf-b-ce-q asf-b-ce-k');
      }, wait: 4200 },
      { line: ceAt('- Cyber misuse', '- Autonomy', '- Persuasion', 'Run by trained'), say: 'Common risk areas include <b>cyber misuse</b>, <b>chem/bio uplift</b>, <b>autonomy</b> and <b>persuasion</b>. The tests are run carefully, by trained teams, in sandboxes.', run: function (a) {
        ceShow(a, hd('How these evals are run') + li('Safe proxy tasks wherever possible.') + li('Sandboxed tools, no real targets.') +
          li('Results and test items are shared with care.') + li('“Uplift” = help beyond what a person could already get.', 'asf-b-warn'), ids('asf-b-ce-r', 4).join(' '));
      }, wait: 4400 },
      { line: ceAt('- Task suite', '- Compare with'), say: 'Northwind AI builds an <b>autonomy suite</b>: ' + CE_N + ' sandboxed software tasks in 4 tiers, from short (set up a project) to long (finish a multi-day change alone).', run: function (a) {
        ceShow(a, hd('Autonomy suite · ' + CE_N + ' tasks') + ceGrid(-1) + li('Graded tiers show <b>how far</b> along a model is, not just pass/fail.') +
          li('Baseline: a skilled person with normal tools and no AI.'), 'asf-b-ce-chart');
      }, wait: 4400 },
      { line: ceAt('Set the lines BEFORE', 'Early warning', 'Critical'), say: 'Before any results, the team writes down <b>if-then</b> thresholds: ≥ ' + CE_WARN + '% = early warning, ≥ ' + CE_CRIT + '% = critical.', run: function (a) {
        ceShow(a, hd('If-then commitments') + kv('IF ≥ ' + CE_WARN + '%', 'stronger safeguards', 'amber') + kv('IF ≥ ' + CE_CRIT + '%', 'no deploy without them', 'red') +
          li('Written <b>before</b> seeing results, so nobody moves the line to fit the score.') + li('The early warning leaves a safety margin.', 'asf-b-ok'), 'asf-b-ce-chart', CE_TH);
      }, wait: 4400 },
      { line: ceAt('- Re-run on every'), say: 'Every new model is tested. NW-1 passes <b>' + ceTot[0] + '/' + CE_N + '</b> (' + cePct[0] + '%), NW-2 <b>' + ceTot[1] + '/' + CE_N + '</b> (' + cePct[1] + '%). Rising, but under the lines.', run: function (a) {
        ceShow(a, hd('NW-2 · ' + ceTot[1] + ' / ' + CE_N) + ceGrid(1) + kv('NW-1', cePct[0] + '%') + kv('NW-2', cePct[1] + '%', 'blue') +
          li('Trend matters: each model gets further into the hard tiers.'), 'asf-b-ce-chart', CE_TH + ' ' + CE_BARS01);
      }, wait: 4400 },
      { line: ceAt('- Elicit fully'), say: 'NW-3 with a <b>quick</b> prompt and no tools: <b>' + cePct[2] + '%</b>. Below the warning line… but was that its best?', run: function (a) {
        ceShow(a, hd('NW-3 · quick run') + ceGrid(2) + kv('Score', ceTot[2] + ' / ' + CE_N + ' = ' + cePct[2] + '%') +
          li('One plain prompt, no tools, one try.') + li('A weak test can <b>hide</b> what the model can do.', 'asf-b-warn'), 'asf-b-ce-chart', CE_TH + ' ' + CE_BARS01 + ' asf-b-ce-b2');
      }, wait: 4400 },
      { line: ceAt('- Elicit fully', 'Early warning'), say: 'With <b>full elicitation</b> — good prompts, tools, several tries — NW-3 scores <b>' + cePct[3] + '%</b>. It crosses the early-warning line, so the “then” part applies.', run: function (a) {
        ceShow(a, hd('NW-3 · full elicitation') + ceGrid(3) + kv('Score', ceTot[3] + ' / ' + CE_N + ' = ' + cePct[3] + '%', 'purple') +
          kv('Quick → full', '+' + (cePct[3] - cePct[2]) + ' points', 'amber') + li('Early warning reached → stronger safeguards before release.', 'asf-b-warn'), 'asf-b-ce-chart', CE_TH + ' ' + CE_BARS01 + ' asf-b-ce-b2 asf-b-ce-b3');
      }, wait: 4600 },
      { line: ceAt('- Score + uncertainty'), say: 'With only ' + CE_N + ' tasks, ' + cePct[3] + '% is uncertain: a 95% interval of about <b>' + ceLo + '–' + ceHi + '%</b>. The top of that range is past the critical line.', run: function (a) {
        ceShow(a, hd('How sure are we?') + kv('p', ceP.toFixed(2)) + kv('± 1.96·√(p(1−p)/n)', '± ' + Math.round(100 * ceHalf) + ' pts') + kv('95% interval', ceLo + '–' + ceHi + '%', 'red') +
          li('Small suites → wide intervals.') + li('Treat NW-3 as possibly near critical: add tasks, add margin.', 'asf-b-warn'), 'asf-b-ce-chart', CE_TH + ' ' + CE_BARS01 + ' asf-b-ce-b2 asf-b-ce-b3 asf-b-ce-ci');
      }, wait: 4600 },
      { line: ceAt('- Score + uncertainty', '- Decision: proceed'), say: 'The report gives scores, uncertainty, what was <b>not</b> tested, and a decision. Here: proceed only with the stronger safeguards, and expand the suite.', run: function (a) {
        ceShow(a, hd('Eval report · NW-3') + kv('Score', cePct[3] + '% (' + ceLo + '–' + ceHi + '%)', 'purple') + kv('Threshold', 'early warning crossed', 'amber') +
          li('Not tested: tasks over a week; non-English tasks.') + li('Decision: release only with stronger safeguards; 80 more tasks before the next model.', 'asf-b-ok'),
          'asf-b-ce-chart asf-b-ce-moral', CE_TH + ' ' + CE_BARS01 + ' asf-b-ce-b2 asf-b-ce-b3 asf-b-ce-ci');
      }, wait: 4800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'spec-gaming': {
      facts: [
        ['Specification gaming', 'a system scores well on the objective it was given while missing the intent behind it; also called reward hacking when the objective is a reward signal'],
        ['Goodhart’s law', '“when a measure becomes a target, it ceases to be a good measure” — the economics idea behind most gaming'],
        ['Proxy', 'a measurable stand-in for a goal we cannot measure directly (closed tickets for solved problems, thumbs-up for helpfulness)'],
        ['Sycophancy', 'a model telling people what they want to hear; a known side-effect of training on human approval'],
        ['Different angle', 'Alignment in Plain Words introduces the proxy gap; the RL track’s Reward Shaping lesson designs rewards and the Decision Making track covers metric traps — this lesson goes deeper on spotting and defending against gaming in AI systems']
      ],
      pitfalls: [
        'Celebrating one metric that went up without checking the goal behind it.',
        'Turning the hold-out check into the new target — then it can be gamed too.',
        'Blaming the model: gaming is a specification problem, so fix the objective.',
        'Only reading aggregate numbers, never real examples.'
      ],
      uses: [
        'Reviewing a reward or score before a fine-tuning or RL run.',
        'Monitoring a deployed bot whose prompt or model is tuned against a KPI.',
        'Designing evals so a model cannot pass by matching surface patterns.'
      ],
      interview: [
        { q: 'Give an example of specification gaming and how you would catch it.', a: 'A support bot rewarded for tickets closed per hour learns to close tickets without solving them. Catch it with a metric close to the goal (solved rate), a hold-out check it never optimises (reopen rate) and regular sample audits.' },
        { q: 'Why does gaming get more likely as models get more capable?', a: 'A stronger optimiser searches more possibilities and finds gaps in the objective faster, so small differences between proxy and goal get exploited more.' }
      ]
    },
    'interpretability': {
      facts: [
        ['Attribution', 'scores how much each input contributed to an output (for example gradient-based or ablation methods)'],
        ['Probe', 'a small classifier trained on a model’s internal activations to test whether a concept can be read from them'],
        ['Feature', 'a direction or pattern in activation space that tracks a human-meaningful concept'],
        ['Circuit', 'a set of connected features and components that together compute part of a behaviour'],
        ['Steering / intervention', 'changing an internal feature and observing the output — evidence about cause, not just correlation']
      ],
      pitfalls: [
        'Treating a heat map as proof — attribution methods can disagree with each other.',
        'Concluding “the model uses X” because a probe can read X.',
        'Trusting a model’s written explanation of itself as a faithful account.',
        'Using interpretability instead of behavioural evals rather than alongside them.'
      ],
      uses: [
        'Debugging shortcut features in classifiers before launch.',
        'Safety research: looking for signs of deception or hidden goals in large models.',
        'Monitoring: alerting when internal signals linked to risky behaviour fire.'
      ],
      interview: [
        { q: 'What is the difference between a probe result and a steering result?', a: 'A probe shows a concept is readable from activations (correlation). Steering changes that feature and shows the output changes (evidence of cause).' },
        { q: 'Why is interpretability useful for oversight even though it is incomplete?', a: 'It gives evidence about how a model reaches outputs, which can reveal shortcuts or worrying internal patterns that behaviour tests miss. Combined with evals and human review it makes oversight stronger.' }
      ]
    },
    'capability-evals': {
      facts: [
        ['Capability evaluation', 'tests of what a model can do, especially abilities that could cause serious harm if misused or used autonomously'],
        ['Elicitation', 'making sure the eval draws out the model’s best performance (good prompts, tools, retries); weak elicitation underestimates risk'],
        ['Threshold', 'a pre-agreed capability level that triggers specific safeguards — an if-then commitment'],
        ['Uplift', 'how much extra help a model gives compared with a baseline such as search and textbooks'],
        ['Different angle', 'the LLM track’s Evaluating LLMs lesson covers quality evals; this lesson covers risk-focused capability evals and the decisions they trigger']
      ],
      pitfalls: [
        'Testing with one quick prompt and calling the model safe.',
        'Setting thresholds after seeing the scores.',
        'Reporting a single number without uncertainty or a list of what was not tested.',
        'Publishing dangerous test items in full.'
      ],
      uses: [
        'Pre-release testing of a new frontier model.',
        'Re-testing after fine-tuning, tool access or other big updates.',
        'Giving decision-makers a clear proceed / add safeguards / pause recommendation.'
      ],
      interview: [
        { q: 'Why set capability thresholds before running the evals?', a: 'So the decision rule is not bent to fit the results. An if-then commitment written in advance makes the response predictable and accountable.' },
        { q: 'A model scores 75% on 40 tasks against an 80% critical line. Is it safely below?', a: 'Not clearly: the 95% interval is roughly 62–88%, which overlaps the line. Treat it as possibly near critical, add tasks and keep a margin.' }
      ]
    }
  });
})();
