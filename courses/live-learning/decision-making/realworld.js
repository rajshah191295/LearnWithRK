/* Decision Making track — Real world lessons (level 'pro'): decision journals & calibration,
 * data-driven decisions & metric traps, and a strategic call made end to end.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * All numbers on stage are computed from fixed data below, with checks that throw if the data drifts.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: realworld.css (every class and id prefixed dm4-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (x) { return Math.round(x * 100) + '%'; };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('decision-making realworld (' + name + '): note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="dm4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="dm4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="dm4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="dm4-eye" cx="27" cy="18.5" r="1.8"/><circle class="dm4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="dm4-mo dm4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="dm4-mo dm4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="dm4-mo dm4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'dm4-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'dm4-hap dm4-sad'); if (m) a.add(id, 'dm4-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'dm4-bub dm4-t' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var strip = function (id, x, y, w, cls) { return I(id, x, y, '', { w: w, cls: 'dm4-strip ' + (cls || 'purple') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Decision journals & calibration ======================= */
  var djCode = [
    '# Decision journal',
    'Write it BEFORE you know the outcome',
    '',
    'Decision: what you chose, and when',
    'Options: what else you considered',
    'Expect: what should happen, and why',
    'Confidence: a number, e.g. 70%',
    'State: tired, rushed, under pressure?',
    'Review on: a date to look back',
    '',
    '# Judge the decision, not the outcome',
    '- Good call + bad luck = still a good call',
    '- Bad call + good luck = still a bad call',
    '- Judging by results only = “resulting”',
    '- The journal shows what you knew then',
    '',
    '# Calibration',
    '- Your 70% calls should come true ~70%',
    '- Below the diagonal = overconfident',
    '- Brier score: average of (p − outcome)²',
    '- Lower is better; always “50%” scores 0.25',
    '',
    '# Habits',
    '- Log big or repeated decisions only',
    '- Review monthly; look for patterns'
  ];
  var djAt = finder(djCode, 'decision-journal');
  /* Maya's journal entry (fictional product lead at the fictional ShopCo) */
  var DJ_ROWS = [
    ['Decision', 'Launch the new one-page checkout on 3 Nov'],
    ['Options', 'launch now · wait until January'],
    ['Expect', 'conversion +5% — a test on 2,000 users showed +6%'],
    ['Confidence', '70% that conversion rises within 4 weeks'],
    ['State', 'calm · full test report · no deadline panic'],
    ['Review on', '1 Dec']
  ];
  /* calibration: a year of forecasts. [said p, forecasts n, came true (year 1), came true (year 2)] */
  var DJ_CAL = [
    [0.5, 4, 2, 2],
    [0.6, 5, 3, 3],
    [0.7, 10, 7, 7],
    [0.8, 10, 6, 8],
    [0.9, 10, 6, 9]
  ];
  var djBrier = function (col) {
    var tot = 0, n = 0;
    DJ_CAL.forEach(function (b) { var p = b[0], hit = b[col], miss = b[1] - hit; tot += hit * (1 - p) * (1 - p) + miss * p * p; n += b[1]; });
    return tot / n;
  };
  var DJ_B1 = djBrier(2), DJ_B2 = djBrier(3), DJ_N = sum(DJ_CAL.map(function (b) { return b[1]; }));
  if (DJ_N !== 39 || Math.round(DJ_B1 * 100) !== 27 || Math.round(DJ_B2 * 100) !== 17) throw new Error('decision-journal: calibration data');
  /* chart geometry (inside a 440 x 330 svg): forecast 40%..100% on x, came-true 40%..100% on y */
  var DJ_X = function (p) { return Math.round(70 + (p - 0.4) / 0.6 * 340); };
  var DJ_Y = function (p) { return Math.round(280 - (p - 0.4) / 0.6 * 250); };
  var djChart = function () {
    var g = '';
    [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0].forEach(function (t) {
      g += '<line class="dm4-grid" x1="' + DJ_X(t) + '" y1="' + DJ_Y(0.4) + '" x2="' + DJ_X(t) + '" y2="' + DJ_Y(1) + '"/>' +
        '<line class="dm4-grid" x1="' + DJ_X(0.4) + '" y1="' + DJ_Y(t) + '" x2="' + DJ_X(1) + '" y2="' + DJ_Y(t) + '"/>' +
        '<text class="dm4-tick" x="' + DJ_X(t) + '" y="' + (DJ_Y(0.4) + 17) + '" text-anchor="middle">' + pct(t) + '</text>' +
        '<text class="dm4-tick" x="' + (DJ_X(0.4) - 8) + '" y="' + (DJ_Y(t) + 4) + '" text-anchor="end">' + pct(t) + '</text>';
    });
    g += '<line class="dm4-diag" x1="' + DJ_X(0.4) + '" y1="' + DJ_Y(0.4) + '" x2="' + DJ_X(1) + '" y2="' + DJ_Y(1) + '"/>' +
      '<text class="dm4-diagl" x="' + (DJ_X(0.95) - 6) + '" y="' + (DJ_Y(0.95) - 8) + '" text-anchor="end">perfectly calibrated</text>' +
      '<text class="dm4-axl" x="' + DJ_X(0.7) + '" y="' + (DJ_Y(0.4) + 38) + '" text-anchor="middle">you said (forecast)</text>' +
      '<text class="dm4-axl" transform="translate(16 ' + DJ_Y(0.7) + ') rotate(-90)" text-anchor="middle">came true</text>';
    DJ_CAL.forEach(function (b) {
      [2, 3].forEach(function (col) {
        var r = b[col] / b[1], cls = col === 2 ? 'dm4-p1' : 'dm4-p2';
        var off = r < b[0] - 0.001;
        g += '<g class="' + cls + (off ? ' dm4-off' : '') + '"><circle cx="' + DJ_X(b[0]) + '" cy="' + DJ_Y(r) + '" r="7"/>' +
          '<text x="' + (DJ_X(b[0]) + 11) + '" y="' + (DJ_Y(r) + (off ? 16 : -8)) + '">' + b[col] + '/' + b[1] + '</text></g>';
      });
    });
    return '<svg class="dm4-chart" viewBox="0 0 440 330" width="440" height="330" aria-hidden="true">' + g + '</svg>';
  };
  var DJ_Q = [
    ['green', 'good call · good result', 'Deserved success'],
    ['amber', 'good call · bad result', 'Bad luck'],
    ['amber', 'bad call · good result', 'Dumb luck'],
    ['red', 'bad call · bad result', 'Deserved failure']
  ];
  var DJ_ALL = ['dm4-a-hd', 'dm4-a-jr', 'dm4-a-maya', 'dm4-a-bm', 'dm4-a-out', 'dm4-a-grid', 'dm4-a-cal', 'dm4-a-side', 'dm4-a-hab', 'dm4-a-moral'];
  var djRows = function (a, n) {
    range(DJ_ROWS.length).forEach(function (k) {
      a.rm('dm4-a-r' + k, 'dm4-on dm4-now');
      if (k < n) a.add('dm4-a-r' + k, 'dm4-on');
      if (k === n - 1) a.add('dm4-a-r' + k, 'dm4-now');
    });
  };
  var djQuad = function (a, k, label) {
    range(4).forEach(function (j) { a.rm('dm4-a-q' + j, 'dm4-on'); a.text('dm4-a-m' + j, ''); });
    if (k >= 0) { a.add('dm4-a-q' + k, 'dm4-on'); a.text('dm4-a-m' + k, label); }
  };
  var djSide = function (a, after) {
    var row = function (lab, v, t, note) {
      return '<div class="dm4-bri"><span>' + lab + '</span><i class="' + t + '" style="width:' + Math.round(v * 380) + 'px"></i><b>' + v.toFixed(2) + '</b></div>' +
        (note ? '<small class="dm4-brn">' + note + '</small>' : '');
    };
    a.text('dm4-a-side', '<div class="hd">Brier score · ' + DJ_N + ' forecasts</div>' +
      row('Year 1', DJ_B1, 'amber', 'her 80% and 90% calls came true only 60%') +
      row('Always say 50%', 0.25, 'gray', 'the “know nothing” baseline') +
      (after ? row('Year 2', DJ_B2, 'green', 'after monthly reviews: points sit on the line') : '') +
      '<div class="dm4-p">Lower is better. Overconfidence made Year 1 <b>worse</b> than always saying 50%.</div>');
  };
  S.push({
    level: 'pro', id: 'decision-journal', title: 'Decision Journals & Calibration', pillar: 'Learning loop', file: 'decision-journal.md',
    tag: 'Write down <b>what you knew and expected</b> before the result, then check how well your confidence matches reality.',
    code: djCode.join('\n'),
    html: strip('dm4-a-hd', 24, 12, 650) +
      I('dm4-a-jr', 24, 64, '<div class="dm4-jh"><b>Decision journal</b><small>entry #14 · written 28 Oct</small></div>' +
        DJ_ROWS.map(function (r, k) {
          return '<div id="dm4-a-r' + k + '" class="dm4-jrow"><i>' + r[0] + '</i><span>' + r[1] + '</span></div>';
        }).join(''), { w: 440, cls: 'dm4-journal hidden' }) +
      fig('dm4-a-maya', 600, 262, 'Maya', 'product lead · ShopCo', 'blue') +
      bub('dm4-a-bm', 490, 112, 290, 'bl', 'blue') +
      I('dm4-a-out', 24, 368, '', { w: 440, cls: 'dm4-tag red hidden' }) +
      I('dm4-a-grid', 486, 64, '<div class="dm4-gh"><span>good result</span><span>bad result</span></div><div class="dm4-quads">' +
        DJ_Q.map(function (q, k) {
          return '<div id="dm4-a-q' + k + '" class="dm4-quad ' + q[0] + '"><small>' + q[1] + '</small><b>' + q[2] + '</b><em id="dm4-a-m' + k + '"></em></div>';
        }).join('') + '</div>', { w: 290, cls: 'dm4-gridbox hidden' }) +
      I('dm4-a-cal', 24, 56, djChart(), { w: 440, h: 330, cls: 'dm4-calbox hidden' }) +
      I('dm4-a-side', 486, 64, '', { w: 290, cls: 'card purple hidden' }) +
      I('dm4-a-hab', 486, 64, '<div class="hd">Make it a habit</div>' +
        '<div class="dm4-li">Log big or repeated decisions — hiring, launches, budgets</div>' +
        '<div class="dm4-li">Five minutes, before you act</div>' +
        '<div class="dm4-li">Monthly review: where were you over- or under-confident?</div>' +
        '<div class="dm4-li">Look for patterns: “I decide badly when rushed”</div>', { w: 290, cls: 'card green hidden' }) +
      moral('dm4-a-moral', 'Judge decisions by what you knew — and keep score of your confidence'),
    steps: [
      { line: djAt('# Decision journal', 'Write it BEFORE'), say: 'Maya must decide whether to launch a new checkout before the holiday sale. She opens her <b>decision journal</b> first.', run: function (a) {
        a.text('dm4-a-hd', '<b>Before</b> the outcome is known, write down how you are deciding');
        a.text('dm4-a-bm', 'Memory rewrites itself after the result. So I write it down <b>now</b>.');
        djRows(a, 0); mood(a, 'dm4-a-maya', null);
        paint(a, DJ_ALL, 'dm4-a-hd dm4-a-jr dm4-a-maya dm4-a-bm');
      }, wait: 3600 },
      { line: djAt('Decision:', 'Options:'), say: 'First the <b>decision</b> and its date, then the <b>options</b> she considered.', run: function (a) {
        a.text('dm4-a-hd', '<b>Decision</b> + <b>options</b>: what you chose and what you did not');
        a.text('dm4-a-bm', 'Waiting was a real option too — I note it.');
        djRows(a, 2); mood(a, 'dm4-a-maya', null);
        paint(a, DJ_ALL, 'dm4-a-hd dm4-a-jr dm4-a-maya dm4-a-bm');
      }, wait: 3400 },
      { line: djAt('Expect:', 'Confidence:'), say: 'What does she <b>expect</b>, and why? And how sure is she — as a <b>number</b>, not “pretty sure”.', run: function (a) {
        a.text('dm4-a-hd', '<b>Expect</b> + <b>confidence</b>: a number you can check later');
        a.text('dm4-a-bm', '“Probably” could mean 55% or 90%. I write <b>70%</b>.');
        djRows(a, 4); mood(a, 'dm4-a-maya', null);
        paint(a, DJ_ALL, 'dm4-a-hd dm4-a-jr dm4-a-maya dm4-a-bm');
      }, wait: 3600 },
      { line: djAt('State:', 'Review on:'), say: 'She notes her <b>state</b> (calm, rushed, tired?) and sets a <b>review date</b>.', run: function (a) {
        a.text('dm4-a-hd', '<b>State</b> + <b>review date</b>: the context future-you will forget');
        a.text('dm4-a-bm', 'Done in five minutes. See you on 1 Dec.');
        djRows(a, DJ_ROWS.length); mood(a, 'dm4-a-maya', 'hap');
        paint(a, DJ_ALL, 'dm4-a-hd dm4-a-jr dm4-a-maya dm4-a-bm');
      }, wait: 3400 },
      { line: djAt('# Judge the decision', '- Good call + bad luck'), say: 'Review day: conversion fell 2% — a payment provider was down for 3 days. Was it a <b>bad decision</b>?', run: function (a) {
        a.text('dm4-a-hd', '1 Dec · the result is in — sort <b>decision quality</b> from <b>outcome</b>');
        a.text('dm4-a-out', '1 Dec · conversion −2% · payment provider outage, 3 days');
        djRows(a, DJ_ROWS.length); djQuad(a, 1, '● Maya’s checkout');
        paint(a, DJ_ALL, 'dm4-a-hd dm4-a-jr dm4-a-out dm4-a-grid');
      }, wait: 4000 },
      { line: djAt('- Bad call + good luck', '- Judging by results', '- The journal shows'), say: 'Her reasoning was sound: <b>bad luck</b>. Judging only by results — “resulting” — would teach her the wrong lesson.', run: function (a) {
        a.text('dm4-a-hd', 'A lucky win from a sloppy call is <b>still</b> a sloppy call');
        a.text('dm4-a-out', 'Leo’s untested price change worked → dumb luck, not skill');
        djRows(a, DJ_ROWS.length); djQuad(a, 2, '● Leo’s price change');
        paint(a, DJ_ALL, 'dm4-a-hd dm4-a-jr dm4-a-out dm4-a-grid');
      }, wait: 4200 },
      { line: djAt('# Calibration', '- Your 70% calls', '- Below the diagonal'), say: 'A year of journal entries lets Maya check her <b>calibration</b>: do her 70% calls come true about 70% of the time?', run: function (a) {
        a.text('dm4-a-hd', 'Calibration · ' + DJ_N + ' forecasts from one year of journal entries');
        a.rm('dm4-a-cal', 'dm4-y2');
        djSide(a, false);
        paint(a, DJ_ALL, 'dm4-a-hd dm4-a-cal dm4-a-side');
      }, wait: 4400 },
      { line: djAt('- Brier score', '- Lower is better'), say: 'The <b>Brier score</b> averages (forecast − outcome)². After a year of monthly reviews, her points sit on the line: ' + DJ_B1.toFixed(2) + ' → ' + DJ_B2.toFixed(2) + '.', run: function (a) {
        a.text('dm4-a-hd', 'Year 2: same kinds of calls, better calibrated');
        a.add('dm4-a-cal', 'dm4-y2');
        djSide(a, true);
        paint(a, DJ_ALL, 'dm4-a-hd dm4-a-cal dm4-a-side');
      }, wait: 4400 },
      { line: djAt('- Log big', '- Review monthly'), say: 'Keep it light: log the decisions that matter, and <b>review monthly</b> for patterns.', run: function (a) {
        a.text('dm4-a-hd', 'A small habit with a long payoff');
        a.add('dm4-a-cal', 'dm4-y2');
        paint(a, DJ_ALL, 'dm4-a-hd dm4-a-cal dm4-a-hab dm4-a-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Data-driven decisions & metric traps ======================= */
  var mtCode = [
    '# Data-driven, not data-blind',
    '- Start from the decision, then the data',
    '- A metric is only a proxy for a goal',
    '',
    '# Goodhart’s law',
    '“When a measure becomes a target,',
    '  it ceases to be a good measure.”',
    '- Target: tickets closed per week',
    '- Closed goes up; problems come back',
    '- Fix: pair metrics (closed + reopened + CSAT)',
    '',
    '# Survivorship bias',
    '- You only see the ones that made it',
    '- WWII bombers: armour where returning',
    '  planes had NO holes (Abraham Wald)',
    '- Ask: where are the failures?',
    '',
    '# Simpson’s paradox',
    '- A trend in every group can flip in the total',
    '- Compare like with like: segment first',
    '',
    '# Before you trust a number',
    '- What decision will it change?',
    '- What is missing from the data?',
    '- How could people game it?'
  ];
  var mtAt = finder(mtCode, 'metric-traps');
  /* Goodhart: a support team is targeted on tickets closed from week 2 */
  var MT_W = ['W1', 'W2', 'W3', 'W4'];
  var MT_CLOSED = [120, 150, 190, 240];
  var MT_REOPEN = [10, 25, 60, 110];
  var MT_CSAT = [4.4, 4.1, 3.7, 3.2];
  var MT_FIXED = MT_CLOSED.map(function (c, k) { return c - MT_REOPEN[k]; });
  if (MT_FIXED.join() !== '110,125,130,130' || MT_CLOSED[3] < 200) throw new Error('metric-traps: goodhart data');
  var MT_PX = 1, MT_BASE = 44;   /* px per ticket; height of the week labels under the bars */
  /* survivorship: 100 shops; did X = launched with a big ad campaign */
  var MT_N = 100, MT_WIN = 5, MT_WIN_X = 4, MT_LOSE_X = 76;
  var mtDot = function (k) { var win = k < MT_WIN, x = win ? k < MT_WIN_X : (k - MT_WIN) < MT_LOSE_X; return { win: win, x: x }; };
  var MT_DOTS = range(MT_N).map(mtDot);
  var mtCount = function (f) { return MT_DOTS.filter(f).length; };
  var MT_X = mtCount(function (d) { return d.x; }), MT_NX = MT_N - MT_X;
  var MT_RX = mtCount(function (d) { return d.x && d.win; }) / MT_X, MT_RNX = mtCount(function (d) { return !d.x && d.win; }) / MT_NX;
  if (MT_X !== 80 || Math.round(MT_RX * 100) !== 5 || Math.round(MT_RNX * 100) !== 5 || MT_WIN_X / MT_WIN !== 0.8) throw new Error('metric-traps: survivorship data');
  /* Simpson: [visits, conversions] per segment */
  var MT_SIMP = {
    old: { desk: [400, 40], mob: [100, 4] },
    neu: { desk: [100, 11], mob: [400, 20] }
  };
  var mtRate = function (v) { return v[1] / v[0]; };
  var mtTot = function (r) { return [r.desk[0] + r.mob[0], r.desk[1] + r.mob[1]]; };
  (function () {
    var o = MT_SIMP.old, n = MT_SIMP.neu;
    if (!(mtRate(n.desk) > mtRate(o.desk) && mtRate(n.mob) > mtRate(o.mob) && mtRate(mtTot(n)) < mtRate(mtTot(o)))) throw new Error('metric-traps: simpson data');
    if (mtTot(o)[0] !== 500 || mtTot(n)[0] !== 500) throw new Error('metric-traps: simpson totals');
  })();
  var mtCell = function (v, cls) {
    var r = mtRate(v), s = (Math.round(r * 1000) / 10).toFixed(1).replace(/\.0$/, '');
    return '<td class="' + (cls || '') + '"><b>' + s + '%</b><small>' + v[1] + ' / ' + v[0] + '</small></td>';
  };
  /* bomber, seen from above (440 x 330 svg): engines [cx, cy, rx, ry]; bullet holes on returning planes */
  var MT_ENG = [[90, 166, 9, 16], [150, 150, 9, 16], [290, 150, 9, 16], [350, 166, 9, 16]];
  var MT_HOLES = [[60, 192], [75, 186], [115, 180], [125, 190], [175, 170], [185, 180], [40, 200],
    [380, 195], [335, 190], [318, 188], [262, 176], [405, 203], [215, 180], [226, 200], [220, 222], [212, 150], [228, 120],
    [170, 295], [270, 296], [220, 288]];
  (function () {
    MT_HOLES.forEach(function (h) {
      MT_ENG.forEach(function (e) {
        var d = Math.pow((h[0] - e[0]) / e[2], 2) + Math.pow((h[1] - e[1]) / e[3], 2);
        if (d < 1.6) throw new Error('metric-traps: a hole sits on an engine');
      });
      if (h[1] < 90) throw new Error('metric-traps: a hole sits on the cockpit');
    });
  })();
  var mtPlane = function () {
    var wingL = 'M198 140 L20 190 L20 210 L198 185 Z', tailL = 'M205 270 L150 298 L150 310 L208 292 Z';
    var mirror = function (d) { return d.replace(/(\d+) (\d+)/g, function (m, x, y) { return (440 - x) + ' ' + y; }); };
    return '<svg class="dm4-plane" viewBox="0 0 440 330" width="440" height="330" aria-hidden="true">' +
      '<path class="dm4-hull" d="' + wingL + '"/><path class="dm4-hull" d="' + mirror(wingL) + '"/>' +
      '<path class="dm4-hull" d="' + tailL + '"/><path class="dm4-hull" d="' + mirror(tailL) + '"/>' +
      '<ellipse class="dm4-hull" cx="220" cy="170" rx="22" ry="145"/>' +
      MT_ENG.map(function (e) { return '<ellipse class="dm4-eng" cx="' + e[0] + '" cy="' + e[1] + '" rx="' + e[2] + '" ry="' + e[3] + '"/>'; }).join('') +
      '<ellipse class="dm4-eng" cx="220" cy="55" rx="13" ry="22"/>' +
      MT_HOLES.map(function (h) { return '<circle class="dm4-hole" cx="' + h[0] + '" cy="' + h[1] + '" r="4"/>'; }).join('') +
      '<text class="dm4-armt" x="220" y="20" text-anchor="middle">cockpit</text>' +
      '<text class="dm4-armt" x="120" y="128" text-anchor="middle">engines</text>' +
      '<text class="dm4-armt" x="320" y="128" text-anchor="middle">engines</text>' +
      '</svg>';
  };
  var MT_ALL = ['dm4-b-hd', 'dm4-b-t0', 'dm4-b-t1', 'dm4-b-t2', 'dm4-b-px', 'dm4-b-bars', 'dm4-b-side', 'dm4-b-plane', 'dm4-b-dots', 'dm4-b-simp', 'dm4-b-chk', 'dm4-b-moral'];
  var mtBars = function (a, split) { if (split) a.add('dm4-b-bars', 'dm4-split'); else a.rm('dm4-b-bars', 'dm4-split'); };
  var mtSide = function (a, t, html) { tone(a, 'dm4-b-side', t); a.text('dm4-b-side', html); };
  S.push({
    level: 'pro', id: 'metric-traps', title: 'Data-Driven Decisions & Metric Traps', pillar: 'Evidence', file: 'metric-traps.md',
    tag: 'Numbers help only if you ask what they <b>leave out</b>: Goodhart’s law, survivorship bias and Simpson’s paradox.',
    code: mtCode.join('\n'),
    html: strip('dm4-b-hd', 24, 12, 650) +
      I('dm4-b-t0', 40, 84, '<b>①</b><span>Decision</span><small>Which support team gets the new hire?</small>', { w: 220, h: 112, cls: 'dm4-tile blue hidden' }) +
      I('dm4-b-t1', 290, 84, '<b>②</b><span>What would change our mind?</span><small>Which team has more unsolved problems</small>', { w: 220, h: 112, cls: 'dm4-tile purple hidden' }) +
      I('dm4-b-t2', 540, 84, '<b>③</b><span>Data</span><small>Only what answers ② — not every chart we have</small>', { w: 220, h: 112, cls: 'dm4-tile green hidden' }) +
      I('dm4-b-px', 110, 240, '<div class="dm4-px"><span class="dm4-pg">Goal<b>customers’ problems solved</b></span><span class="dm4-pq">≈ ?</span><span class="dm4-pm">Metric<b>tickets closed per week</b></span></div>' +
        '<small>A metric points at a goal. It is never the goal itself.</small>', { w: 580, cls: 'dm4-pxbox hidden' }) +
      I('dm4-b-bars', 24, 60, '<div class="dm4-cap">support team · per week</div><div class="dm4-cols">' + MT_W.map(function (w, k) {
        return '<div class="dm4-col"><em>' + MT_CLOSED[k] + '</em>' +
          '<i class="dm4-re" style="height:' + MT_REOPEN[k] * MT_PX + 'px"><span>' + MT_REOPEN[k] + ' reopened</span></i>' +
          '<i class="dm4-fx" style="height:' + MT_FIXED[k] * MT_PX + 'px"><span>' + MT_FIXED[k] + ' fixed</span></i>' +
          '<div class="dm4-foot"><b>' + w + (k === 0 ? ' · before' : '') + '</b><small>CSAT ' + MT_CSAT[k].toFixed(1) + '</small></div></div>';
      }).join('') + '<div class="dm4-goal" style="bottom:' + (200 * MT_PX + MT_BASE) + 'px"><span>target 200</span></div></div>', { w: 450, h: 330, cls: 'dm4-barbox hidden' }) +
      I('dm4-b-side', 500, 64, '', { w: 276, cls: 'card gray hidden' }) +
      I('dm4-b-plane', 24, 56, mtPlane(), { w: 440, h: 330, cls: 'dm4-planebox hidden' }) +
      I('dm4-b-dots', 24, 60, '<div class="dm4-cap">100 shops · ● ran a big ad campaign · ○ did not</div><div class="dm4-dots">' +
        MT_DOTS.map(function (d, k) {
          return '<i id="dm4-b-d' + k + '" class="' + (d.win ? 'dm4-win' : 'dm4-lose') + (d.x ? ' dm4-x' : '') + '"></i>';
        }).join('') + '</div><div class="dm4-dleg"><span class="dm4-lw">success</span><span class="dm4-ll">closed down</span></div>', { w: 450, cls: 'dm4-dotbox hidden' }) +
      I('dm4-b-simp', 40, 64, '<div class="dm4-cap">A/B test · checkout conversion · 500 visits each</div><table class="dm4-tab"><thead><tr><th></th><th>Desktop</th><th>Mobile</th><th>All visits</th></tr></thead><tbody>' +
        '<tr><th>Old checkout</th>' + mtCell(MT_SIMP.old.desk) + mtCell(MT_SIMP.old.mob) + mtCell(mtTot(MT_SIMP.old), 'dm4-tot') + '</tr>' +
        '<tr><th>New checkout</th>' + mtCell(MT_SIMP.neu.desk, 'dm4-good') + mtCell(MT_SIMP.neu.mob, 'dm4-good') + mtCell(mtTot(MT_SIMP.neu), 'dm4-tot dm4-bad') + '</tr>' +
        '</tbody></table><div class="dm4-sn"><span class="dm4-tag green">New wins on desktop and on mobile</span><span class="dm4-tag red">…but loses in the total</span></div>' +
        '<div class="dm4-p">Why? The new checkout got <b>400 of its 500</b> visits from mobile, and mobile converts less for everyone. The mix changed, not the quality.</div>', { w: 720, cls: 'card gray dm4-simpbox hidden' }) +
      I('dm4-b-chk', 120, 70, '<div class="hd">Before you trust a number</div>' +
        '<div class="dm4-li"><b>1</b> What decision will this number change?</div>' +
        '<div class="dm4-li"><b>2</b> What is missing — failures, other segments, small samples?</div>' +
        '<div class="dm4-li"><b>3</b> How could people game it? Which paired metric stops that?</div>' +
        '<div class="dm4-li"><b>4</b> Does it show cause, or only correlation?</div>', { w: 560, cls: 'card blue hidden' }) +
      moral('dm4-b-moral', 'Use data to decide — and always ask what the data is not showing'),
    steps: [
      { line: mtAt('# Data-driven', '- Start from the decision'), say: '<b>Data-driven</b> starts with the <b>decision</b>: what would change our mind? Then fetch only that data.', run: function (a) {
        a.text('dm4-b-hd', 'Decision first, data second');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-t0 dm4-b-t1 dm4-b-t2');
      }, wait: 3800 },
      { line: mtAt('- A metric is only'), say: 'Every metric is a <b>proxy</b>: tickets closed stands in for problems solved. The gap between them is where traps live.', run: function (a) {
        a.text('dm4-b-hd', 'A metric is a proxy for a goal');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-t0 dm4-b-t1 dm4-b-t2 dm4-b-px');
      }, wait: 3800 },
      { line: mtAt('# Goodhart', '“When a measure', 'it ceases', '- Target: tickets'), say: 'From week 2 the support team is <b>rewarded</b> for tickets closed. The number climbs: ' + MT_CLOSED[0] + ' → ' + MT_CLOSED[3] + '. Target hit!', run: function (a) {
        a.text('dm4-b-hd', '<b>Goodhart’s law</b> · when a measure becomes a target…');
        mtBars(a, false);
        mtSide(a, 'green', '<div class="hd">Dashboard says</div><div class="dm4-big">' + MT_CLOSED[3] + '</div><div class="dm4-p">tickets closed in W4 — up ' + Math.round((MT_CLOSED[3] / MT_CLOSED[0] - 1) * 100) + '% since the target started.</div><div class="dm4-li">Bonus paid ✓</div>');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-bars dm4-b-side');
      }, wait: 4000 },
      { line: mtAt('- Closed goes up'), say: 'Look closer: quick closes come back <b>reopened</b>. Real fixes barely moved, and customer satisfaction fell.', run: function (a) {
        a.text('dm4-b-hd', '…it ceases to be a good measure');
        mtBars(a, true);
        mtSide(a, 'red', '<div class="hd">What really happened</div>' +
          '<div class="dm4-li">Reopened: ' + MT_REOPEN[0] + ' → <b>' + MT_REOPEN[3] + '</b></div>' +
          '<div class="dm4-li">Really fixed: ' + MT_FIXED[0] + ' → ' + MT_FIXED[3] + ' (flat)</div>' +
          '<div class="dm4-li">CSAT: ' + MT_CSAT[0].toFixed(1) + ' → <b>' + MT_CSAT[3].toFixed(1) + '</b></div>' +
          '<div class="dm4-p">Nobody cheated on purpose — the target quietly changed behaviour.</div>');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-bars dm4-b-side');
      }, wait: 4400 },
      { line: mtAt('- Fix: pair metrics'), say: 'The fix: <b>pair</b> a metric with one that catches gaming — closed <b>and</b> reopened <b>and</b> satisfaction.', run: function (a) {
        a.text('dm4-b-hd', 'Pair every target with a counter-metric');
        mtBars(a, true);
        mtSide(a, 'blue', '<div class="hd">Balanced scorecard</div>' +
          '<div class="dm4-li"><b>Speed</b> · tickets closed</div>' +
          '<div class="dm4-li"><b>Quality</b> · reopened under 10%</div>' +
          '<div class="dm4-li"><b>Outcome</b> · CSAT 4.2 or more</div>' +
          '<div class="dm4-p">Gaming one number now shows up in another.</div>');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-bars dm4-b-side');
      }, wait: 4000 },
      { line: mtAt('# Survivorship', '- You only see'), say: '<b>Survivorship bias</b>: in WWII, analysts mapped bullet holes on bombers that came <b>back</b>. Add armour where the holes are?', run: function (a) {
        a.text('dm4-b-hd', '<b>Survivorship bias</b> · bullet holes on returning bombers');
        a.rm('dm4-b-plane', 'dm4-wald');
        mtSide(a, 'amber', '<div class="hd">The first idea</div><div class="dm4-p">' + MT_HOLES.length + ' holes on wings, body and tail. None on the engines or cockpit.</div><div class="dm4-li">“Armour the wings and the body — that is where planes get hit.”</div>');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-plane dm4-b-side');
      }, wait: 4200 },
      { line: mtAt('- WWII bombers', 'planes had NO holes'), say: 'The statistician <b>Abraham Wald</b> saw it: planes hit in the engines or cockpit <b>never came back</b>. Armour goes where the holes are <b>missing</b>.', run: function (a) {
        a.text('dm4-b-hd', 'The missing data is the most important data');
        a.add('dm4-b-plane', 'dm4-wald');
        mtSide(a, 'green', '<div class="hd">Wald’s answer</div><div class="dm4-p">These planes <b>survived</b> their holes. The lost planes were hit somewhere else.</div><div class="dm4-li">Armour the engines and the cockpit.</div>');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-plane dm4-b-side');
      }, wait: 4400 },
      { line: mtAt('- Ask: where are the failures'), say: 'Business books do the same: <b>' + MT_WIN_X + ' of ' + MT_WIN + '</b> success stories launched with a big ad campaign. So ads work? Show the failures too.', run: function (a) {
        a.text('dm4-b-hd', 'Studying only winners: “they all did X!”');
        a.add('dm4-b-dots', 'dm4-only');
        mtSide(a, 'amber', '<div class="hd">Winners only</div><div class="dm4-big">' + pct(MT_WIN_X / MT_WIN) + '</div><div class="dm4-p">of the success stories ran a big ad campaign.</div>');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-dots dm4-b-side');
        a.later(1400, function () {
          a.rm('dm4-b-dots', 'dm4-only');
          mtSide(a, 'green', '<div class="hd">All ' + MT_N + ' shops</div>' +
            '<div class="dm4-li">With the campaign: ' + mtCount(function (d) { return d.x && d.win; }) + ' of ' + MT_X + ' succeeded = <b>' + pct(MT_RX) + '</b></div>' +
            '<div class="dm4-li">Without: ' + mtCount(function (d) { return !d.x && d.win; }) + ' of ' + MT_NX + ' = <b>' + pct(MT_RNX) + '</b></div>' +
            '<div class="dm4-p">Most of the failures ran one too. X made <b>no difference</b>.</div>');
        });
      }, wait: 5200 },
      { line: mtAt('# Simpson', '- A trend in every', '- Compare like'), say: '<b>Simpson’s paradox</b>: the new checkout wins on desktop <b>and</b> on mobile, yet loses overall — because its traffic mix was different.', run: function (a) {
        a.text('dm4-b-hd', '<b>Simpson’s paradox</b> · segment before you compare');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-simp');
      }, wait: 5000 },
      { line: mtAt('# Before you trust', '- What decision', '- What is missing', '- How could people'), say: 'Four questions to ask before any number drives a decision.', run: function (a) {
        a.text('dm4-b-hd', 'A 30-second check for any metric');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-chk dm4-b-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. A strategic call, end to end ======================= */
  var scCode = [
    '# A strategic call, end to end',
    '1. Frame: question, decider, deadline',
    '2. Options: at least three + “do nothing”',
    '3. Criteria: agree weights BEFORE scoring',
    '4. Score: a weighted decision matrix',
    '5. Odds: expected value of the top two',
    '6. Pre-mortem: “It failed — why?”',
    '7. Door: one-way or two-way? Pilot it',
    '8. Decide: say why + kill criteria',
    '9. Journal: confidence + review date',
    '',
    '# Watch out',
    '- Don’t fall for one option early',
    '- Invite dissent before, not after',
    '- “Disagree and commit” once decided',
    '- Set kill criteria in advance'
  ];
  var scAt = finder(scCode, 'strategic-call');
  /* Leafline: a fictional online plant shop */
  var SC_OPT = [
    ['A', 'New region', 'Sell in a second country', 'amber'],
    ['B', 'Subscription box', 'A monthly plant box', 'green'],
    ['C', 'Better app', 'Fix search, faster checkout', 'blue'],
    ['D', 'Do nothing', 'Keep today’s plan (baseline)', 'gray']
  ];
  var SC_CRIT = [['Revenue upside', 40], ['Low cost & risk', 25], ['Fit with strengths', 20], ['Speed to results', 15]];
  var SC_SCORE = [[5, 2, 2, 2], [4, 4, 4, 3], [3, 4, 4, 4], [1, 5, 3, 5]];
  var SC_TOT = SC_SCORE.map(function (r) { return sum(r.map(function (s, j) { return s * SC_CRIT[j][1]; })) / 100; });
  var SC_BEST = SC_TOT.indexOf(Math.max.apply(null, SC_TOT));
  if (sum(SC_CRIT.map(function (c) { return c[1]; })) !== 100 || SC_BEST !== 1 ||
    SC_TOT.map(function (t) { return t.toFixed(2); }).join() !== '3.20,3.85,3.60,3.00') throw new Error('strategic-call: matrix data');
  /* expected value, year-1 profit in $k: [option index, [[p, value, label], ...]] */
  var SC_EV = [
    [1, [[0.6, 900, 'subscribers stay'], [0.4, -300, 'churn is high']]],
    [2, [[0.8, 400, 'more sales'], [0.2, -100, 'little change']]]
  ];
  var scEv = function (br) { return sum(br.map(function (b) { return b[0] * b[1]; })); };
  if (Math.round(scEv(SC_EV[0][1])) !== 420 || Math.round(scEv(SC_EV[1][1])) !== 300 ||
    SC_EV.some(function (e) { return Math.abs(sum(e[1].map(function (b) { return b[0]; })) - 1) > 1e-9; })) throw new Error('strategic-call: ev data');
  var money = function (v) { return (v < 0 ? '−' : '+') + '$' + Math.abs(Math.round(v)) + 'k'; };
  var SC_PM = [
    ['Plants die in the post', 'Test packaging in winter first'],
    ['People cancel after 3 months', 'Track monthly churn from week 1'],
    ['A rival cuts its price', 'Compete on care tips, not price']
  ];
  var SC_KILL = [['monthly churn', 'over 15%'], ['cost per subscriber', 'over $40']];
  var SC_STAGES = ['Frame', 'Options', 'Criteria', 'Score', 'Odds', 'Pre-mortem', 'Door', 'Decide', 'Journal'];
  var SC_ALL = ['dm4-c-pipe', 'dm4-c-frame', 'dm4-c-mx', 'dm4-c-ev', 'dm4-c-pmh', 'dm4-c-doors', 'dm4-c-dana', 'dm4-c-sam',
    'dm4-c-bs', 'dm4-c-msg', 'dm4-c-jr', 'dm4-c-crit', 'dm4-c-moral'].concat(ids('dm4-c-o', 4), ids('dm4-c-pm', 3));
  var scPipe = function (a, k) {
    SC_STAGES.forEach(function (s, j) {
      a.rm('dm4-c-s' + j, 'dm4-on dm4-now');
      if (j < k) a.add('dm4-c-s' + j, 'dm4-on');
      if (j === k) a.add('dm4-c-s' + j, 'dm4-now');
    });
  };
  var scOpts = function (a, pick) {
    range(4).forEach(function (k) { a.rm('dm4-c-o' + k, 'dm4-pick dm4-dim'); if (pick >= 0) a.add('dm4-c-o' + k, k === pick ? 'dm4-pick' : 'dm4-dim'); });
  };
  var scMx = function (a, done) { if (done) a.add('dm4-c-mx', 'dm4-done'); else a.rm('dm4-c-mx', 'dm4-done'); };
  var scView = function (a, k, on) { scPipe(a, k); paint(a, SC_ALL, 'dm4-c-pipe ' + on); };
  S.push({
    level: 'pro', id: 'strategic-call', title: 'Making a Strategic Call, End to End', pillar: 'Strategy', file: 'strategic-call.md',
    tag: 'One real decision, start to finish: <b>frame, options, matrix, expected value, pre-mortem, reversibility, decide, journal</b>.',
    code: scCode.join('\n'),
    html: I('dm4-c-pipe', 24, 12, SC_STAGES.map(function (s, j) {
      return '<span id="dm4-c-s' + j + '"><b>' + (j + 1) + '</b>' + s + '</span>';
    }).join(''), { w: 680, cls: 'dm4-pipe hidden' }) +
      I('dm4-c-frame', 150, 70, '<div class="hd">Frame the decision · Leafline, an online plant shop</div>' +
        '<div class="field"><i>Question</i><b>How should we grow next year?</b></div>' +
        '<div class="field"><i>Decider</i><b>Dana, the CEO (team advises)</b></div>' +
        '<div class="field"><i>Deadline</i><b>6 weeks · budget $500k</b></div>' +
        '<div class="field"><i>Not in scope</i><b>brand name, prices</b></div>', { w: 500, cls: 'card purple hidden' }) +
      SC_OPT.map(function (o, k) {
        return I('dm4-c-o' + k, 24 + k * 190, 78, '<b>' + o[0] + '</b><span>' + o[1] + '</span><small>' + o[2] + '</small>', { w: 172, h: 120, cls: 'dm4-opt ' + o[3] + ' hidden' });
      }).join('') +
      I('dm4-c-crit', 150, 230, '<div class="hd">Criteria · weights agreed before scoring</div>' + SC_CRIT.map(function (c) {
        return '<div class="dm4-wt"><span>' + c[0] + '</span><i style="width:' + c[1] * 6 + 'px"></i><b>' + c[1] + '%</b></div>';
      }).join(''), { w: 500, cls: 'card blue hidden' }) +
      I('dm4-c-mx', 40, 64, '<table class="dm4-tab dm4-mxt"><thead><tr><th>Option</th>' + SC_CRIT.map(function (c) {
        return '<th>' + c[0] + '<small>' + c[1] + '%</small></th>';
      }).join('') + '<th>Weighted</th></tr></thead><tbody>' + SC_OPT.map(function (o, k) {
        return '<tr class="' + (k === SC_BEST ? 'dm4-best' : '') + '"><th>' + o[0] + ' · ' + o[1] + '</th>' + SC_SCORE[k].map(function (s) {
          return '<td><b class="dm4-s' + s + '">' + s + '</b></td>';
        }).join('') + '<td class="dm4-tot"><b>' + SC_TOT[k].toFixed(2) + '</b></td></tr>';
      }).join('') + '</tbody></table><div class="dm4-p dm4-mxn">Scores 1–5. Weighted = Σ score × weight. ' + SC_OPT[SC_BEST][0] + ' leads; C is close — a tool to think with, not an oracle.</div>', { w: 720, cls: 'card gray dm4-mxbox hidden' }) +
      I('dm4-c-ev', 60, 70, SC_EV.map(function (e) {
        var o = SC_OPT[e[0]];
        return '<div class="dm4-evc ' + o[3] + '"><div class="hd">' + o[0] + ' · ' + o[1] + '</div>' + e[1].map(function (b) {
          return '<div class="dm4-br"><span>' + Math.round(b[0] * 100) + '%</span><i>' + b[2] + '</i><b class="' + (b[1] < 0 ? 'dm4-neg' : 'dm4-pos') + '">' + money(b[1]) + '</b></div>';
        }).join('') + '<div class="dm4-evt">EV = ' + e[1].map(function (b, j) { return (j ? (b[1] < 0 ? ' − ' : ' + ') : '') + b[0] + '×' + Math.abs(b[1]); }).join('') + ' = <b>' + money(scEv(e[1])) + '</b></div></div>';
      }).join('') + '<div class="dm4-p">B has the higher EV — and the wider range: it can also lose $300k.</div>', { w: 680, cls: 'dm4-evbox hidden' }) +
      I('dm4-c-pmh', 110, 64, '“It is one year later. The subscription box <b>failed</b>. What went wrong?”', { w: 580, cls: 'dm4-strip red hidden' }) +
      SC_PM.map(function (p, k) {
        return I('dm4-c-pm' + k, 40 + k * 245, 140, '<div class="dm4-why">' + p[0] + '</div><div class="dm4-fix">→ ' + p[1] + '</div>', { w: 225, cls: 'dm4-sticky hidden' });
      }).join('') +
      I('dm4-c-doors', 40, 64, '<div class="dm4-door red"><div class="hd">One-way door</div><b>National launch</b><div class="dm4-li">3-year warehouse lease</div><div class="dm4-li">$400k, hard to undo</div></div>' +
        '<div class="dm4-door green"><div class="hd">Two-way door ✓</div><b>Pilot in 2 cities</b><div class="dm4-li">3 months · $80k</div><div class="dm4-li">Stop any time</div></div>' +
        '<div class="dm4-kill"><div class="hd">Kill criteria · set now</div>' + SC_KILL.map(function (k) { return '<div class="dm4-li">Stop if ' + k[0] + ' is <b>' + k[1] + '</b></div>'; }).join('') + '</div>', { w: 720, cls: 'dm4-doorbox hidden' }) +
      fig('dm4-c-dana', 200, 292, 'Dana', 'CEO · decider', 'purple') +
      fig('dm4-c-sam', 660, 292, 'Sam', 'head of product', 'blue') +
      bub('dm4-c-bs', 440, 186, 300, 'br', 'blue') +
      I('dm4-c-msg', 24, 60, '<div class="hd">Decision memo · to all staff</div>' +
        '<div class="dm4-li"><b>We will</b> pilot the subscription box in 2 cities for 3 months.</div>' +
        '<div class="dm4-li"><b>Why</b> highest score (' + SC_TOT[SC_BEST].toFixed(2) + ') and EV (' + money(scEv(SC_EV[0][1])) + '); the pilot keeps it reversible.</div>' +
        '<div class="dm4-li"><b>We stop if</b> churn is over 15% a month or a subscriber costs over $40.</div>' +
        '<div class="dm4-li"><b>Also</b> two quick app fixes from option C.</div>', { w: 400, cls: 'card purple hidden' }) +
      I('dm4-c-jr', 150, 70, '<div class="dm4-jh"><b>Decision journal</b><small>Dana · written before the pilot</small></div>' +
        '<div class="dm4-jrow dm4-on"><i>Decision</i><span>Pilot box in 2 cities, 3 months</span></div>' +
        '<div class="dm4-jrow dm4-on"><i>Options</i><span>A · B · C · do nothing</span></div>' +
        '<div class="dm4-jrow dm4-on"><i>Expect</i><span>churn under 10% a month</span></div>' +
        '<div class="dm4-jrow dm4-on"><i>Confidence</i><span>65%</span></div>' +
        '<div class="dm4-jrow dm4-on"><i>Review on</i><span>end of month 3</span></div>', { w: 500, cls: 'dm4-journal hidden' }) +
      moral('dm4-c-moral', 'A good process makes a good decision likely — and a bad outcome survivable'),
    steps: [
      { line: scAt('# A strategic call', '1. Frame'), say: 'Leafline must choose how to grow. Step one: <b>frame</b> it — the question, who decides, by when, and what is out of scope.', run: function (a) {
        scView(a, 0, 'dm4-c-frame');
      }, wait: 4000 },
      { line: scAt('2. Options', '- Don’t fall for'), say: 'Generate <b>at least three options</b>, plus “do nothing” as a baseline — before anyone falls in love with one.', run: function (a) {
        scOpts(a, -1);
        scView(a, 1, ids('dm4-c-o', 4).join(' '));
      }, wait: 3800 },
      { line: scAt('3. Criteria'), say: 'Agree the <b>criteria and weights first</b>, so nobody tunes them to favour their own option.', run: function (a) {
        scOpts(a, -1);
        scView(a, 2, ids('dm4-c-o', 4).join(' ') + ' dm4-c-crit');
      }, wait: 3800 },
      { line: scAt('4. Score'), say: 'Score each option 1–5 per criterion and weight it. <b>B leads with ' + SC_TOT[SC_BEST].toFixed(2) + '</b>, C close behind at ' + SC_TOT[2].toFixed(2) + '.', run: function (a) {
        scMx(a, false);
        scView(a, 3, 'dm4-c-mx');
        a.later(900, function () { scMx(a, true); });
      }, wait: 4600 },
      { line: scAt('5. Odds'), say: 'Add the odds. <b>Expected value</b>: B ' + money(scEv(SC_EV[0][1])) + ', C ' + money(scEv(SC_EV[1][1])) + ' — but B also has the bigger downside.', run: function (a) {
        scView(a, 4, 'dm4-c-ev');
      }, wait: 4600 },
      { line: scAt('6. Pre-mortem', '- Invite dissent'), say: '<b>Pre-mortem</b>: imagine B already failed and list why. Each reason becomes a safeguard.', run: function (a) {
        scView(a, 5, 'dm4-c-pmh ' + ids('dm4-c-pm', 3).join(' '));
      }, wait: 4400 },
      { line: scAt('7. Door', '- Set kill criteria'), say: 'A national launch is a <b>one-way door</b>. A 3-month pilot is a <b>two-way door</b> — with kill criteria set now, not later.', run: function (a) {
        scView(a, 6, 'dm4-c-doors');
      }, wait: 4400 },
      { line: scAt('8. Decide', '- “Disagree and commit”'), say: 'Dana <b>decides</b> and explains why, with the kill criteria. Sam preferred C, said so before, and now <b>commits</b>.', run: function (a) {
        a.text('dm4-c-bs', 'I argued for C, and I was heard. I’m in — let’s make the pilot work.');
        mood(a, 'dm4-c-dana', 'hap'); mood(a, 'dm4-c-sam', null);
        scView(a, 7, 'dm4-c-dana dm4-c-sam dm4-c-msg dm4-c-bs');
      }, wait: 4600 },
      { line: scAt('9. Journal'), say: 'Last: a <b>journal entry</b> with confidence and a review date — so the team can learn whatever happens.', run: function (a) {
        scView(a, 8, 'dm4-c-jr dm4-c-moral');
        a.add('dm4-c-s8', 'dm4-on');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'decision-journal': {
      facts: [
        ['Decision journal', 'a short record written before the outcome: the choice, options, reasons, expected result, confidence, your state and a review date'],
        ['Hindsight bias', 'after the result, people believe they “knew it all along”; a written record is the cure'],
        ['Resulting', 'judging a decision only by its outcome; a term popularised by decision strategist Annie Duke'],
        ['Calibration', 'how well your stated confidence matches how often you are right; studied in forecasting research such as Philip Tetlock’s'],
        ['Brier score', 'the mean of (forecast − outcome)², where outcome is 1 or 0; 0 is perfect, always saying 50% scores 0.25']
      ],
      pitfalls: [
        'Writing the entry after the result is known — it then records your hindsight, not your thinking.',
        'Vague confidence words (“likely”, “probably”) that cannot be scored later.',
        'Logging everything until the habit collapses; keep it to decisions that matter.',
        'Reviewing only the failures — lucky wins teach just as much.'
      ],
      uses: [
        'Hiring: write why you expect a candidate to succeed, then review after six months.',
        'Product launches and experiments: record the expected metric change and your confidence.',
        'Personal choices such as a job change, reviewed after a year.'
      ],
      interview: [
        { q: 'A project you approved failed. How do you tell whether it was a bad decision?', a: 'Look at what was known and reasonable at the time — the options, information and reasoning — separately from the outcome. If the reasoning was sound and the failure came from something unforeseeable, it was bad luck; if we ignored known risks, it was a bad decision.' },
        { q: 'How would you know if you are overconfident?', a: 'Record forecasts with probabilities, group them by stated confidence and compare with how often they came true. If my 90% calls come true much less than 90% of the time, I am overconfident; a Brier score tracks it over time.' }
      ]
    },

    'metric-traps': {
      facts: [
        ['Goodhart’s law', 'economist Charles Goodhart’s 1975 observation; the popular wording “when a measure becomes a target…” comes from anthropologist Marilyn Strathern'],
        ['Campbell’s law', 'a similar idea from social science: the more a number drives decisions, the more it gets distorted'],
        ['Survivorship bias', 'drawing conclusions only from the cases that survived a filter; Abraham Wald’s WWII aircraft analysis is the classic example'],
        ['Simpson’s paradox', 'a trend that holds in every group reverses when the groups are combined, because the group sizes differ'],
        ['Counter-metrics', 'pairing a target with a metric that would reveal gaming (speed with quality, volume with satisfaction)']
      ],
      pitfalls: [
        'Collecting every number first and then looking for a story in it.',
        'Rewarding one metric alone — people will optimise it, often honestly, at the cost of the goal.',
        'Learning only from successful companies, projects or people.',
        'Comparing totals when the groups behind them have different mixes.',
        'Trusting a big change from a small sample.'
      ],
      uses: [
        'Designing team KPIs or OKRs with a paired quality metric.',
        'Reading A/B test results by segment (device, country, new vs returning users).',
        'Post-mortems that include the projects that were cancelled or never launched.'
      ],
      interview: [
        { q: 'Your team’s target is “tickets closed”. What could go wrong, and what would you change?', a: 'People may close tickets quickly without solving them, split tickets, or avoid hard ones. I would pair it with reopen rate and customer satisfaction, and review a sample of tickets.' },
        { q: 'A test variant wins in every segment but loses overall. Which result do you trust?', a: 'Probably the segment results — it is Simpson’s paradox, caused by a different mix of traffic. Fix the allocation so the mix is equal, then check again.' }
      ]
    },

    'strategic-call': {
      facts: [
        ['Framing', 'name the real question, the decider, the deadline and what is out of scope before you look at options'],
        ['Options', 'aim for at least three real options plus “do nothing”; deciding between only two often hides better choices'],
        ['Weighted matrix', 'agree criteria and weights first, then score; it structures judgement, it does not replace it'],
        ['Pre-mortem', 'Gary Klein’s method: imagine the plan has failed and explain why, before you commit'],
        ['One-way vs two-way doors', 'irreversible decisions deserve slow care; reversible ones can be made fast and tested with a pilot'],
        ['Disagree and commit', 'people argue openly before the decision, then support it fully once it is made']
      ],
      pitfalls: [
        'Choosing first and building the analysis to justify it.',
        'Changing weights after seeing the scores.',
        'Ignoring the downside because the expected value looks good.',
        'Running the pre-mortem after the decision, when nobody wants to hear it.',
        'Setting kill criteria only once the pilot is struggling.'
      ],
      uses: [
        'Choosing a growth bet, a new market or a big investment.',
        'Build vs buy decisions for software or tools.',
        'Any decision that a team must later support and explain to others.'
      ],
      interview: [
        { q: 'Walk me through how you would make a big strategic decision.', a: 'Frame the question and decider, generate several options including doing nothing, agree weighted criteria, score them, look at expected value and downside for the top options, run a pre-mortem, make it reversible with a pilot where possible, set kill criteria, decide and communicate the reasons, and record it in a decision journal for review.' },
        { q: 'Your team disagrees with your decision. What do you do?', a: 'Make sure the dissent was heard before deciding and that the reasons are clear. Once decided, ask for “disagree and commit”, and set criteria that would make us revisit — so disagreement has a fair path back.' }
      ]
    }
  });
})();
