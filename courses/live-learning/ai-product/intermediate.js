/* AI Product Management track — Intermediate lessons (level 'mid'): metrics for AI features, feedback loops &
 * data flywheels, and build / buy / partner for models.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * All names and companies are fictional.
 * CSS: intermediate.css + shared pieces in core.css (every class and id prefixed apm-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (n, d) { return Math.round(100 * n / d); };
  var fmt = function (n) { return n.toLocaleString('en-US'); };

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
  var ider = function (pre) {
    return function (s) { return String(s).trim().split(/\s+/).filter(Boolean).map(function (k) { return pre + k; }).join(' '); };
  };
  var painter = function (Q, all) {
    var list = all.trim().split(/\s+/);
    return function (a, on) {
      var keep = {};
      on.trim().split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
      var off = list.filter(function (k) { return !keep[k]; });
      if (off.length) a.hide(Q(off.join(' ')));
      if (on.trim()) a.show(Q(on));
    };
  };
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var li = function (html, cls) { return '<div class="apm-a-li ' + (cls || '') + '">' + html + '</div>'; };
  var bar = function (label, w, val, t) {
    return '<div class="apm-a-bar ' + (t || 'gray') + '"><span>' + label + '</span><em><i style="width:' + w + '%"></i></em><b>' + val + '</b></div>';
  };
  var card = function (id, x, y, w, t, h) { return I(id, x, y, '', { w: w, h: h, cls: 'card ' + (t || 'gray') + ' apm-a-side hidden' }); };
  var chips = function (Q, id, labels) {
    return I(Q(id), 30, 12, labels.map(function (l, k) { return '<span id="' + Q(id + k) + '" class="chip purple">' + l + '</span>'; }).join(''), { w: 640, cls: 'apm-a-row hidden' });
  };
  /* ---- a person (schematic) + speech bubble, used as the narrator in each lesson ---- */
  var FIG = '<svg class="apm-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="apm-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="apm-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="apm-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="apm-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="apm-a-mo apm-a-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="apm-a-mo apm-a-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="apm-a-mo apm-a-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var narrator = function (Q, name, role, t, bx, bw) {
    return I(Q('pm'), 706, 300, FIG + '<b>' + name + '</b><small>' + role + '</small>', { w: 64, cls: 'apm-a-fig ' + t + ' hidden' }) +
      I(Q('say'), bx, 326, '', { w: bw, cls: 'apm-a-bub ' + t + ' hidden' });
  };
  var pmSay = function (a, Q, txt) { a.text(Q('say'), txt); };
  var chipOn = function (a, Q, id, n, on) {
    range(n).forEach(function (k) { a.rm(Q(id + k), 'apm-a-on apm-a-dim'); a.add(Q(id + k), on.indexOf(k) >= 0 ? 'apm-a-on' : 'apm-a-dim'); });
  };

  var S = [];

  /* ======================= 4. Metrics for AI Features ======================= */
  var mtCode = [
    '# Three layers of metrics',
    '- Model: is the output right?',
    '- User: do people use and keep it?',
    '- Business: does it move the goal?',
    '',
    '# Model quality (offline)',
    '- Precision: of flagged, how many right',
    '- Recall: of real cases, how many found',
    '- Choose the threshold by error cost',
    '',
    '# User signals (online)',
    '- Acceptance: suggestions used',
    '- Edit rate: how much people change',
    '- Override / undo: a silent “no”',
    '',
    '# Business outcome',
    '- e.g. time to resolve a ticket',
    '',
    '# Guardrails (must not get worse)',
    '- Cost per task, p95 latency',
    '- Wrong-and-sent rate'
  ];
  var mtAt = finder(mtCode, 'ai-metrics');
  var Mq = ider('apm-a-m-');
  /* "urgent" flag on 1,000 tickets, 100 truly urgent, at two thresholds */
  var MT_N = 1000, MT_POS = 100;
  var MT_TH = [{ t: 0.5, tp: 80, fp: 40 }, { t: 0.8, tp: 60, fp: 10 }];
  var MT_FP = 1, MT_FN = 20;   /* $ per false alarm / per missed urgent ticket */
  MT_TH.forEach(function (h) {
    h.fn = MT_POS - h.tp; h.tn = MT_N - MT_POS - h.fp;
    h.p = pct(h.tp, h.tp + h.fp); h.r = pct(h.tp, MT_POS);
    h.cost = h.fp * MT_FP + h.fn * MT_FN;
  });
  if (MT_TH.map(function (h) { return h.p + '/' + h.r + '/' + h.cost; }).join() !== '67/80/440,86/60/810') throw new Error('ai-metrics: threshold data');
  /* reply suggestions shown to agents in one week */
  var MT_SHOWN = 1000, MT_USED = 640, MT_ASIS = 480, MT_EDIT = MT_USED - MT_ASIS;
  var MT_ACC = pct(MT_USED, MT_SHOWN), MT_EDR = pct(MT_EDIT, MT_USED);
  var MT_UNFLAG = 30, MT_FLAGS = MT_TH[0].tp + MT_TH[0].fp;
  if (MT_ACC !== 64 || MT_EDR !== 25 || pct(MT_UNFLAG, MT_FLAGS) !== 25) throw new Error('ai-metrics: user data');
  /* business: minutes to resolve, before / after */
  var MT_BIZ = [9.0, 7.2], MT_DROP = Math.round(100 * (MT_BIZ[0] - MT_BIZ[1]) / MT_BIZ[0]);
  if (MT_DROP !== 20) throw new Error('ai-metrics: business data');
  /* guardrails: [name, value, limit, unit, scale max] */
  var MT_G = [['Cost per ticket', 0.04, 0.05, '$', 0.08], ['p95 latency', 2.4, 2.0, 's', 3.2], ['Wrong-and-sent rate', 0.3, 0.5, '%', 0.8]];
  var MT_OK = MT_G.map(function (g) { return g[1] <= g[2]; });
  if (MT_OK.join() !== 'true,false,true') throw new Error('ai-metrics: guardrail data');
  var mtUnit = function (g, v) { return g[3] === '$' ? '$' + v.toFixed(2) : v.toFixed(1) + g[3]; };
  var MT_LAYERS = ['Model', 'User', 'Business', 'Guardrails'];
  var mtCm = function (h) {
    return '<div class="hd">Threshold ' + h.t + ' · ' + MT_POS + ' urgent of ' + fmt(MT_N) + '</div><div class="apm-a-cm">' +
      '<span class="apm-a-ch"></span><span class="apm-a-ch">flagged</span><span class="apm-a-ch">not flagged</span>' +
      '<span class="apm-a-cl">really urgent</span><span class="apm-a-cc green"><b>' + h.tp + '</b><small>caught</small></span><span class="apm-a-cc red"><b>' + h.fn + '</b><small>missed</small></span>' +
      '<span class="apm-a-cl">not urgent</span><span class="apm-a-cc amber"><b>' + h.fp + '</b><small>false alarm</small></span><span class="apm-a-cc gray"><b>' + h.tn + '</b><small>correctly quiet</small></span></div>' +
      '<div class="apm-a-pr"><div class="blue"><b>' + h.p + '%</b><small>precision ' + h.tp + '/' + (h.tp + h.fp) + '</small></div><div class="purple"><b>' + h.r + '%</b><small>recall ' + h.tp + '/' + MT_POS + '</small></div></div>';
  };
  var mtPaint = painter(Mq, 'title l0 l1 l2 l3 chips cm side moral pm say');
  var MT_V = 'chips cm side';
  var mtSide = function (a, html, t) { a.text(Mq('side'), html); tone(a, Mq('side'), t); };
  S.push({
    level: 'mid', id: 'ai-metrics', title: 'Metrics for AI Features', pillar: 'Metrics', file: 'ai-metrics.md',
    tag: 'Measure the <b>model</b>, the <b>user</b> and the <b>business</b> — and never break a guardrail.',
    code: mtCode.join('\n'),
    html: I(Mq('title'), 30, 12, 'Kumo Help Assist · flags urgent tickets, suggests replies', { w: 620, cls: 'apm-a-strip purple hidden' }) +
      I(Mq('l2'), 160, 70, 'Business<small>does it move the goal? (time to resolve)</small>', { w: 300, h: 76, cls: 'apm-a-layer green hidden' }) +
      I(Mq('l1'), 110, 156, 'User<small>do people use it and keep it?</small>', { w: 400, h: 76, cls: 'apm-a-layer blue hidden' }) +
      I(Mq('l0'), 60, 242, 'Model<small>is the output right?</small>', { w: 500, h: 76, cls: 'apm-a-layer purple hidden' }) +
      I(Mq('l3'), 590, 70, 'Guardrails<small>cost · speed · harm — must not get worse</small>', { w: 180, h: 216, cls: 'apm-a-layer red apm-a-guard hidden' }) +
      chips(Mq, 'chips', MT_LAYERS) +
      I(Mq('cm'), 30, 60, '', { w: 360, cls: 'card gray hidden' }) +
      card(Mq('side'), 410, 60, 360, 'gray') +
      narrator(Mq, 'Priya', 'AI PM', 'blue', 410, 280) +
      moral(Mq('moral'), 'Good model + happy users + better business — inside the guardrails'),
    steps: [
      { line: mtAt('# Three layers', '- Model:', '- User:', '- Business:'), say: 'One number is never enough. AI features need metrics in <b>three layers</b> — plus guardrails around all of them.', run: function (a) {
        pmSay(a, Mq, 'Which numbers prove Assist works?'); mtPaint(a, 'title' + ' pm say');
        ['l0', 'l1', 'l2', 'l3'].forEach(function (k, i) { a.later(200 + i * 400, function () { a.show(Mq(k)); }); });
      }, wait: 3600 },
      { line: mtAt('- Precision', '- Recall'), say: 'Model layer, offline. At threshold 0.5 the flag catches ' + MT_TH[0].tp + ' of ' + MT_POS + ' urgent tickets: <b>recall ' + MT_TH[0].r + '%</b>, <b>precision ' + MT_TH[0].p + '%</b>.', run: function (a) {
        chipOn(a, Mq, 'chips', 4, [0]);
        a.text(Mq('cm'), mtCm(MT_TH[0])); tone(a, Mq('cm'), 'purple');
        mtSide(a, '<div class="hd">Two questions</div>' + li('<b>Precision:</b> when it flags, is it right?') + li('<b>Recall:</b> of the real urgent tickets, how many did it find?') +
          li('This lesson is about <b>choosing</b> metrics as a PM; how to build test sets is in the AI Evaluation track.', 'apm-a-hi'), 'purple');
        pmSay(a, Mq, 'We still miss 1 in 5 urgent tickets.'); mtPaint(a, MT_V + ' pm say');
      }, wait: 4200 },
      { line: mtAt('- Precision', '- Recall'), say: 'Raise the threshold to 0.8: fewer false alarms (precision ' + MT_TH[1].p + '%) but more misses (recall ' + MT_TH[1].r + '%). Every threshold is a <b>trade-off</b>.', run: function (a) {
        chipOn(a, Mq, 'chips', 4, [0]);
        a.text(Mq('cm'), mtCm(MT_TH[1])); tone(a, Mq('cm'), 'purple');
        mtSide(a, '<div class="hd">Same model, two thresholds</div><table class="apm-a-tbl"><tr><th>threshold</th><th class="apm-a-n">precision</th><th class="apm-a-n">recall</th><th class="apm-a-n">misses</th></tr>' +
          MT_TH.map(function (h) { return '<tr><td>' + h.t + '</td><td class="apm-a-n">' + h.p + '%</td><td class="apm-a-n">' + h.r + '%</td><td class="apm-a-n">' + h.fn + '</td></tr>'; }).join('') + '</table>' +
          li('Which is better? Accuracy alone can’t say — the <b>costs</b> decide.', 'apm-a-hi'), 'purple');
        pmSay(a, Mq, 'Fewer alarms — but twice the misses.'); mtPaint(a, MT_V + ' pm say');
      }, wait: 4200 },
      { line: mtAt('- Choose the threshold'), say: 'A false alarm costs $' + MT_FP + ', a missed urgent ticket $' + MT_FN + '. Threshold 0.5 costs <b>$' + MT_TH[0].cost + '</b>, 0.8 costs $' + MT_TH[1].cost + ' → keep 0.5.', run: function (a) {
        chipOn(a, Mq, 'chips', 4, [0]);
        a.text(Mq('cm'), mtCm(MT_TH[0])); tone(a, Mq('cm'), 'green');
        var mx = Math.max(MT_TH[0].cost, MT_TH[1].cost);
        mtSide(a, '<div class="hd">Cost of errors per ' + fmt(MT_N) + ' tickets</div>' +
          MT_TH.map(function (h, k) {
            return '<div class="apm-a-cap">threshold ' + h.t + ': ' + h.fp + ' × $' + MT_FP + ' + ' + h.fn + ' × $' + MT_FN + '</div>' + bar('total', pct(h.cost, mx), '$' + h.cost, k === 0 ? 'green' : 'red');
          }).join('') + li('Pick the threshold with the <b>lowest total cost</b>, not the best-looking number.', 'apm-a-hi'), 'green');
        pmSay(a, Mq, 'A miss costs 20× more. Keep 0.5.'); mtPaint(a, MT_V + ' pm say');
      }, wait: 4400 },
      { line: mtAt('# User signals', '- Acceptance'), say: 'User layer, online. Of ' + fmt(MT_SHOWN) + ' reply suggestions, agents used ' + MT_USED + ': <b>' + MT_ACC + '% acceptance</b>.', run: function (a) {
        chipOn(a, Mq, 'chips', 4, [1]);
        a.text(Mq('cm'), '<div class="hd">Reply suggestions · one week</div>' + bar('shown', 100, fmt(MT_SHOWN), 'gray') + bar('used', pct(MT_USED, MT_SHOWN), MT_USED, 'blue') +
          bar('used as-is', pct(MT_ASIS, MT_SHOWN), MT_ASIS, 'green') + bar('used after edits', pct(MT_EDIT, MT_SHOWN), MT_EDIT, 'amber') + bar('ignored', pct(MT_SHOWN - MT_USED, MT_SHOWN), MT_SHOWN - MT_USED, 'red'));
        tone(a, Mq('cm'), 'blue');
        mtSide(a, '<div class="hd">Acceptance</div>' + li('<b>' + MT_ACC + '%</b> of suggestions were used') + li('Offline “correct” ≠ online “useful”: a right answer in the wrong tone is still ignored') +
          li('Watch it by segment: new vs experienced agents, topic, language', 'apm-a-hi'), 'blue');
        pmSay(a, Mq, '64% used. Good start — but used how?'); mtPaint(a, MT_V + ' pm say');
      }, wait: 4200 },
      { line: mtAt('- Edit rate', '- Override'), say: 'Edits and overrides are quiet votes: ' + MT_EDR + '% of used replies were edited, and agents removed ' + MT_UNFLAG + ' of ' + MT_FLAGS + ' urgent flags.', run: function (a) {
        chipOn(a, Mq, 'chips', 4, [1]);
        a.text(Mq('cm'), '<div class="hd">Silent signals</div>' + bar('edit rate', MT_EDR, MT_EDR + '%', 'amber') + '<div class="apm-a-cap">' + MT_EDIT + ' of ' + MT_USED + ' used replies changed</div>' +
          bar('flags removed', pct(MT_UNFLAG, MT_FLAGS), pct(MT_UNFLAG, MT_FLAGS) + '%', 'red') + '<div class="apm-a-cap">' + MT_UNFLAG + ' of ' + MT_FLAGS + ' urgent flags undone by agents</div>');
        tone(a, Mq('cm'), 'amber');
        mtSide(a, '<div class="hd">Read them carefully</div>' + li('Offline: ' + MT_TH[0].fp + ' of ' + MT_FLAGS + ' flags are false alarms') + li('Online: agents removed ' + MT_UNFLAG + ' → they catch most, <b>not all</b>') +
          li('Big edits = weak drafts. Track <b>how much</b> is changed, not only whether.', 'apm-a-hi'), 'amber');
        pmSay(a, Mq, 'Agents catch most bad flags, not all.'); mtPaint(a, MT_V + ' pm say');
      }, wait: 4400 },
      { line: mtAt('# Business outcome', '- e.g. time'), say: 'Business layer: the goal was faster resolution. Time to resolve fell from ' + MT_BIZ[0].toFixed(1) + ' to ' + MT_BIZ[1].toFixed(1) + ' minutes — <b>−' + MT_DROP + '%</b>.', run: function (a) {
        chipOn(a, Mq, 'chips', 4, [2]);
        a.text(Mq('cm'), '<div class="hd">Minutes to resolve a ticket</div><div class="apm-a-vs"><div class="gray"><b>' + MT_BIZ[0].toFixed(1) + '</b><small>before Assist</small></div>' +
          '<div class="green"><b>' + MT_BIZ[1].toFixed(1) + '</b><small>with Assist</small></div></div>' + li('<b>−' + MT_DROP + '%</b> — compared with a control group, not just before/after', 'apm-a-yes'));
        tone(a, Mq('cm'), 'green');
        mtSide(a, '<div class="hd">Why this layer matters</div>' + li('A great model nobody uses = no value') + li('High acceptance but slower tickets = no value') +
          li('Agree the business metric <b>before</b> building — it is why the feature exists', 'apm-a-hi'), 'green');
        pmSay(a, Mq, 'This is the number leaders care about.'); mtPaint(a, MT_V + ' pm say');
      }, wait: 4200 },
      { line: mtAt('# Guardrails', '- Cost per task', '- Wrong-and-sent'), say: 'Guardrails must <b>not</b> get worse. Cost and wrong-and-sent are fine — but p95 latency is ' + MT_G[1][1] + ' s against a ' + MT_G[1][2].toFixed(1) + ' s limit.', run: function (a) {
        chipOn(a, Mq, 'chips', 4, [3]);
        a.text(Mq('cm'), '<div class="hd">Guardrails · bar = value, dashed line = limit</div>' + MT_G.map(function (g, k) {
          return '<div class="apm-a-gauge ' + (MT_OK[k] ? 'green' : 'red') + '" style="grid-template-columns:96px 1fr 64px"><span>' + g[0] + '</span><em><i style="width:' + pct(g[1], g[4]) + '%"></i><u style="left:' + pct(g[2], g[4]) + '%"></u></em><b>' + mtUnit(g, g[1]) + '</b></div>';
        }).join(''));
        tone(a, Mq('cm'), 'red');
        mtSide(a, '<div class="hd">Guardrail check</div>' + MT_G.map(function (g, k) {
          return li((MT_OK[k] ? '✓ ' : '✗ ') + g[0] + ': ' + mtUnit(g, g[1]) + ' (limit ' + mtUnit(g, g[2]) + ')', MT_OK[k] ? 'apm-a-yes' : 'apm-a-no');
        }).join('') + li('One failed guardrail blocks a wider rollout', 'apm-a-hi'), 'red');
        pmSay(a, Mq, 'Latency fails. Not ready for everyone.'); mtPaint(a, MT_V + ' pm say');
      }, wait: 4400 },
      { line: mtAt('# Three layers', '# Guardrails'), say: 'The scorecard: model, users and business look good — fix latency <b>before</b> rolling out to every team.', run: function (a) {
        chipOn(a, Mq, 'chips', 4, [0, 1, 2, 3]);
        var rows = [['Model', 'recall ' + MT_TH[0].r + '% at 0.5, lowest error cost', 'green', 'ok'], ['User', MT_ACC + '% acceptance, ' + MT_EDR + '% edited', 'green', 'ok'],
          ['Business', '−' + MT_DROP + '% time to resolve', 'green', 'ok'], ['Guardrails', 'p95 latency ' + MT_G[1][1] + ' s > ' + MT_G[1][2].toFixed(1) + ' s', 'red', 'fix']];
        a.text(Mq('cm'), '<div class="hd">AI feature scorecard</div><div class="apm-a-score">' + rows.map(function (r) {
          return '<span>' + r[0] + '</span><em>' + r[1] + '</em><b class="' + r[2] + '">' + r[3] + '</b>';
        }).join('') + '</div>');
        tone(a, Mq('cm'), 'gray');
        mtSide(a, '<div class="hd">Decision</div>' + li('Keep the pilot running', 'apm-a-yes') + li('Fix latency (stream replies, smaller model for drafts)') + li('Re-check all guardrails, then widen the rollout', 'apm-a-hi'), 'blue');
        pmSay(a, Mq, 'Fix latency first, then roll out.'); mtPaint(a, MT_V + ' moral' + ' pm say');
      }, wait: 4400 }
    ]
  });

  /* ======================= 5. Feedback Loops & Data Flywheels ======================= */
  var dfCode = [
    '# The flywheel',
    '- People use the feature',
    '- Their actions become signals',
    '- Signals improve the model',
    '- A better product gets more use',
    '',
    '# Explicit vs implicit signals',
    '- Explicit: thumbs, ratings, fixes',
    '- Implicit: accept, edit, undo, ignore',
    '- Explicit is clear but rare',
    '',
    '# Design the capture',
    '- Log input, output, action, version',
    '- Respect consent and opt-outs',
    '',
    '# Loops can go wrong',
    '- You only learn about what you showed',
    '- Popular gets more popular',
    '- Bad labels teach bad habits',
    '',
    '# Keep it healthy',
    '- Explore a little; check label samples'
  ];
  var dfAt = finder(dfCode, 'data-flywheel');
  var Dq = ider('apm-a-d-');
  var DF_NODES = [['n0', 320, 46, 'People use it', 'Kumo Help Assist', 'blue'], ['n1', 570, 168, 'Signals', 'accept · edit · undo', 'amber'],
    ['n2', 320, 290, 'Better model', 'retrain, re-test', 'purple'], ['n3', 70, 168, 'Better product', '→ more use', 'green']];
  /* months: cumulative labels and quality on the team's test set */
  var DF_M = [['Jan', 0, 74], ['Feb', 6000, 79], ['Mar', 12000, 83], ['Apr', 18000, 85]];
  var DF_GAIN = DF_M.slice(1).map(function (m, k) { return m[2] - DF_M[k][2]; });
  if (DF_GAIN.join() !== '5,4,2') throw new Error('data-flywheel: month data');
  /* signals per 10,000 sessions */
  var DF_SESS = 10000, DF_EXP = 0.02, DF_IMP = 0.6, DF_OPT = 0.1;
  var DF_NE = Math.round(DF_SESS * DF_EXP), DF_NI = Math.round(DF_SESS * DF_IMP), DF_USE = Math.round(DF_NI * (1 - DF_OPT));
  if (DF_NE !== 200 || DF_NI !== 6000 || DF_USE !== 5400) throw new Error('data-flywheel: signal data');
  /* reply templates: [name, shown, clicks] before exploring; after exploring D and E get some slots */
  var DF_T = [['A', 400, 120], ['B', 300, 60], ['C', 300, 45], ['D', 0, 0], ['E', 0, 0]];
  var DF_X = [['A', 360, 108], ['B', 270, 54], ['C', 270, 41], ['D', 50, 20], ['E', 50, 5]];
  var ctr = function (t) { return t[1] ? pct(t[2], t[1]) : null; };
  if (DF_T.map(ctr).join() !== '30,20,15,,' || DF_X.map(ctr).join() !== '30,20,15,40,10' ||
    sum(DF_T.map(function (t) { return t[1]; })) !== 1000 || sum(DF_X.map(function (t) { return t[1]; })) !== 1000) throw new Error('data-flywheel: template data');
  var DF_SHARE = [40, 55, 70];   /* share of clicks on template A over three retrains with no exploration */
  /* label check: 200 sampled corrections, 18 wrong (positions spread by a fixed step) */
  var DF_SAMPLE = 200, DF_BAD = 18, DF_BADSET = {};
  range(DF_BAD).forEach(function (k) { DF_BADSET[(k * 11 + 7) % DF_SAMPLE] = 1; });
  if (Object.keys(DF_BADSET).length !== DF_BAD || pct(DF_BAD, DF_SAMPLE) !== 9) throw new Error('data-flywheel: label sample');
  var dfChart = function () {
    var X = function (k) { return 70 + k * 110; }, Y = function (v) { return 200 - (v - 70) * 10; };
    return '<div class="hd">Labels collected → quality on the test set</div><svg width="440" height="230" viewBox="0 0 440 230">' +
      '<line class="apm-a-ax" x1="40" y1="205" x2="430" y2="205"/><line class="apm-a-ax" x1="40" y1="20" x2="40" y2="205"/>' +
      '<polyline class="apm-a-ln" points="' + DF_M.map(function (m, k) { return X(k) + ',' + Y(m[2]); }).join(' ') + '"/>' +
      DF_M.map(function (m, k) {
        return '<circle class="apm-a-dot" cx="' + X(k) + '" cy="' + Y(m[2]) + '" r="5"/><text class="apm-a-v" x="' + (X(k) - 9) + '" y="' + (Y(m[2]) - 11) + '">' + m[2] + '%</text>' +
          '<text x="' + (X(k) - 12) + '" y="222">' + m[0] + ' · ' + (m[1] / 1000) + 'k</text>';
      }).join('') + '</svg>';
  };
  var dfTpl = function (rows, title, note) {
    return '<div class="hd">' + title + '</div><table class="apm-a-tbl"><tr><th>template</th><th class="apm-a-n">shown</th><th class="apm-a-n">clicks</th><th class="apm-a-n">click rate</th></tr>' +
      rows.map(function (t, k) {
        var c = ctr(t);
        return '<tr class="' + (k === 3 && c !== null ? 'apm-a-hi' : '') + '"><td>' + t[0] + '</td><td class="apm-a-n">' + t[1] + '</td><td class="apm-a-n">' + t[2] + '</td><td class="apm-a-n">' + (c === null ? 'never shown' : c + '%') + '</td></tr>';
      }).join('') + '</table>' + (note || '');
  };
  var dfWires = function (a, n) { range(4).forEach(function (k) { if (k < n) a.draw(Dq('w' + k)); else a.rm(Dq('w' + k), 'drawn'); }); };
  var dfNode = function (a, on) { DF_NODES.forEach(function (d, k) { if (k === on) a.add(Dq(d[0]), 'apm-a-on'); else a.rm(Dq(d[0]), 'apm-a-on'); }); };
  var DF_WHEEL = 'n0 n1 n2 n3 hub';
  var dfPaint = painter(Dq, DF_WHEEL + ' chips main side moral pm say');
  var DF_V = 'chips main side';
  var dfBox = function (a, main, side, t1, t2) { a.text(Dq('main'), main); tone(a, Dq('main'), t1); a.text(Dq('side'), side); tone(a, Dq('side'), t2); };
  var DF_CH = ['turn', 'signals', 'capture', 'risks', 'healthy'];
  S.push({
    level: 'mid', id: 'data-flywheel', title: 'Feedback Loops & Data Flywheels', pillar: 'Data', file: 'data-flywheel.md',
    tag: 'Use creates signals, signals improve the model — if you capture them well and watch for <b>biased loops</b>.',
    code: dfCode.join('\n'),
    html: svg(wire(Dq('w0'), 'M 462 86 Q 600 96 640 162') + wire(Dq('w1'), 'M 640 232 Q 600 310 462 326') +
      wire(Dq('w2'), 'M 318 326 Q 180 310 140 236') + wire(Dq('w3'), 'M 140 162 Q 180 96 318 84')) +
      DF_NODES.map(function (d) { return I(Dq(d[0]), d[1], d[2], d[3] + '<small>' + d[4] + '</small>', { w: 160, h: 66, cls: 'apm-a-node ' + d[5] + ' hidden' }); }).join('') +
      I(Dq('hub'), 300, 180, 'each turn makes<br>the next one easier', { w: 200, cls: 'apm-a-hub hidden' }) +
      chips(Dq, 'chips', DF_CH) +
      I(Dq('main'), 30, 60, '', { w: 470, cls: 'card gray apm-a-chart hidden' }) +
      card(Dq('side'), 520, 60, 250, 'gray') +
      narrator(Dq, 'Ana', 'ML engineer', 'purple', 510, 186) +
      moral(Dq('moral'), 'A flywheel spins on good signals — capture them well, and keep exploring'),
    steps: [
      { line: dfAt('# The flywheel', '- People use', '- Their actions', '- Signals improve', '- A better product'), say: 'The <b>data flywheel</b>: people use the feature, their actions become signals, signals improve the model, and a better product gets more use.', run: function (a) {
        dfWires(a, 0); dfNode(a, -1);
        dfPaint(a, DF_WHEEL);
        range(4).forEach(function (k) { a.later(300 + k * 500, function () { dfNode(a, k); dfWires(a, k + 1); }); });
        a.later(300 + 4 * 500, function () { dfNode(a, -1); });
      }, wait: 4200 },
      { line: dfAt('- Signals improve'), say: 'Each month of labels lifts quality: ' + DF_M[0][2] + '% → ' + DF_M[DF_M.length - 1][2] + '%. Gains shrink, so the flywheel alone is not a strategy.', run: function (a) {
        dfWires(a, 0); chipOn(a, Dq, 'chips', 5, [0]);
        dfBox(a, dfChart(), '<div class="hd">What the curve says</div>' + li(fmt(DF_M[3][1]) + ' labels from real use') + li('Gains: +' + DF_GAIN.join(', +') + ' points') +
          li('Diminishing returns: add new <b>kinds</b> of data, not only more', 'apm-a-hi'), 'blue', 'purple');
        pmSay(a, Dq, 'More labels, smaller gains.'); dfPaint(a, DF_V + ' pm say');
      }, wait: 4200 },
      { line: dfAt('- Explicit:', '- Implicit:', '- Explicit is'), say: 'Out of ' + fmt(DF_SESS) + ' sessions, only ' + DF_NE + ' give a thumbs up or down — but ' + fmt(DF_NI) + ' leave an <b>implicit</b> signal.', run: function (a) {
        dfWires(a, 0); chipOn(a, Dq, 'chips', 5, [1]);
        dfBox(a, '<div class="hd">Signals per ' + fmt(DF_SESS) + ' sessions</div><div style="--lw:210px">' +
          bar('explicit · thumbs, ratings', DF_EXP * 100, fmt(DF_NE), 'purple') + bar('implicit · accept, edit, undo', DF_IMP * 100, fmt(DF_NI), 'amber') + '</div>' +
          li('Implicit signals are <b>' + DF_NI / DF_NE + '×</b> more common', 'apm-a-hi'),
          '<div class="hd">Trade-off</div>' + li('<b>Explicit:</b> clear meaning, rare, biased to strong feelings') + li('<b>Implicit:</b> plentiful, but noisy — an edit may be style, not error'), 'amber', 'gray');
        pmSay(a, Dq, 'Thumbs are rare. Edits are everywhere.'); dfPaint(a, DF_V + ' pm say');
      }, wait: 4200 },
      { line: dfAt('- Log input', '- Respect consent'), say: 'Design the capture: log the input, the output, what the user did and the <b>model version</b> — only for people who allow it.', run: function (a) {
        dfWires(a, 0); chipOn(a, Dq, 'chips', 5, [2]);
        dfBox(a, '<div class="hd">One feedback event</div><div class="apm-a-log">' +
          '<i>event:</i> <b>reply_edited</b><br><i>ticket:</i> T-20931 (id only, no name)<br><i>suggested:</i> “Sorry — a refund is on its way.”<br>' +
          '<i>sent:</i> “Sorry — your refund of ¥2,400 is on its way.”<br><i>model:</i> <b>reply-v7</b> · <i>prompt:</i> p12<br><i>time:</i> 2026-11-04 10:12</div>',
          '<div class="hd">Consent</div>' + li('<span class="apm-a-tog"></span>Help improve Assist') + li(pct(DF_OPT * DF_NI, DF_NI) + '% of users opted out') +
          li(fmt(DF_NI) + ' → <b>' + fmt(DF_USE) + '</b> usable signals', 'apm-a-hi'), 'purple', 'green');
        pmSay(a, Dq, 'No version, no way to compare.'); dfPaint(a, DF_V + ' pm say');
      }, wait: 4400 },
      { line: dfAt('- You only learn'), say: 'Loops can mislead. The bot only shows templates A–C, so D and E <b>never</b> get a click — and the model “learns” they are bad.', run: function (a) {
        dfWires(a, 0); chipOn(a, Dq, 'chips', 5, [3]);
        dfBox(a, dfTpl(DF_T, 'Suggested reply templates · last week'), '<div class="hd">Feedback bias</div>' + li('No exposure → no clicks → no data') +
          li('“Never clicked” ≠ “bad”', 'apm-a-no') + li('You learn only about what you <b>chose</b> to show', 'apm-a-hi'), 'red', 'red');
        pmSay(a, Dq, 'D and E never had a chance.'); dfPaint(a, DF_V + ' pm say');
      }, wait: 4200 },
      { line: dfAt('- Popular gets'), say: 'Retrain on those clicks and A gets shown even more: its share of clicks grows ' + DF_SHARE.join('% → ') + '%. Popular gets more popular.', run: function (a) {
        dfWires(a, 0); chipOn(a, Dq, 'chips', 5, [3]);
        dfBox(a, '<div class="hd">Share of clicks on template A</div><div style="--lw:120px">' +
          DF_SHARE.map(function (v, k) { return bar('retrain ' + (k + 1), v, v + '%', k === DF_SHARE.length - 1 ? 'red' : 'amber'); }).join('') + '</div>' +
          li('The loop is training on its own choices', 'apm-a-no'), '<div class="hd">Where you see it</div>' + li('Recommendations, search ranking, feeds') + li('Suggested replies and templates') + li('Any system that shows a few options'), 'amber', 'gray');
        pmSay(a, Dq, 'A wins because we keep showing it.'); dfPaint(a, DF_V + ' pm say');
      }, wait: 4200 },
      { line: dfAt('- Bad labels'), say: 'Not every signal is a good label. In a sample of ' + DF_SAMPLE + ' agent corrections, <b>' + DF_BAD + '</b> were themselves wrong (' + pct(DF_BAD, DF_SAMPLE) + '%).', run: function (a) {
        dfWires(a, 0); chipOn(a, Dq, 'chips', 5, [3]);
        dfBox(a, '<div class="hd">Sample of ' + DF_SAMPLE + ' corrections · red = wrong</div><div class="apm-a-dots">' +
          range(DF_SAMPLE).map(function (k) { return '<i' + (DF_BADSET[k] ? ' class="apm-a-bad"' : '') + '></i>'; }).join('') + '</div>' +
          li(DF_BAD + ' / ' + DF_SAMPLE + ' = <b>' + pct(DF_BAD, DF_SAMPLE) + '%</b> label noise: rushed edits, copy-paste, new staff', 'apm-a-no'),
          '<div class="hd">Fix before training</div>' + li('Review a random sample each cycle') + li('Drop or down-weight noisy sources') + li('Write a short labelling guide', 'apm-a-hi'), 'red', 'amber');
        pmSay(a, Dq, '9% of our labels are wrong!'); dfPaint(a, DF_V + ' pm say');
      }, wait: 4400 },
      { line: dfAt('- Explore a little'), say: 'Keep it healthy: give 10% of slots to <b>exploration</b>. Surprise — template D gets the best click rate of all.', run: function (a) {
        dfWires(a, 0); chipOn(a, Dq, 'chips', 5, [4]);
        dfBox(a, dfTpl(DF_X, 'Same week, 10% of slots explore D and E'), '<div class="hd">Exploration pays</div>' + li('D: ' + ctr(DF_X[3]) + '% click rate — best of all', 'apm-a-yes') +
          li('E: ' + ctr(DF_X[4]) + '% — now we <b>know</b> it is weak') + li('Small cost: a few less-tested suggestions', 'apm-a-hi'), 'green', 'green');
        pmSay(a, Dq, 'D was the best all along.'); dfPaint(a, DF_V + ' pm say');
      }, wait: 4400 },
      { line: dfAt('# Keep it healthy', '- Explore a little'), say: 'A healthy flywheel: good capture, consent, exploration and label checks — then it really does get better every turn.', run: function (a) {
        dfWires(a, 4); dfNode(a, -1);
        dfPaint(a, DF_WHEEL + ' moral');
        range(4).forEach(function (k) { a.later(200 + k * 400, function () { dfNode(a, k); }); });
      }, wait: 4000 }
    ]
  });

  /* ======================= 6. Build, Buy or Partner ======================= */
  var bbCode = [
    '# Three paths for the model',
    '- Buy: a ready AI product or model API',
    '- Partner: a specialist builds with you',
    '- Build: your own or open model, hosted',
    '',
    '# First: is this AI our edge?',
    '- Core to how we win → lean build',
    '- Same for everyone → buy',
    '',
    '# Score the options',
    '- Weight what matters, score 1–5',
    '',
    '# Cost changes with volume',
    '- API: pay per call, cheap to start',
    '- Self-host: fixed cost, cheap per call',
    '- Find the crossover volume',
    '',
    '# Ask every vendor',
    '- Is our data used for training?',
    '- Can we pin a model version?',
    '',
    '# Plan your exit',
    '- A thin layer between app and model',
    '- Your own test set to compare models'
  ];
  var bbAt = finder(bbCode, 'build-buy');
  var Bq = ider('apm-a-b-');
  var BB_PATHS = [
    ['Buy', 'blue', ['Model API or ready product', 'Live in weeks', 'Least control']],
    ['Partner', 'amber', ['Specialist firm builds with you', 'Live in 2–4 months', 'Shared know-how']],
    ['Build', 'purple', ['Own or open model, self-hosted', 'Live in 6+ months', 'Most control, most work']]
  ];
  /* weighted scorecard: [criterion, weight, buy, partner, build] */
  var BB_SC = [
    ['Speed to launch', 0.25, 5, 3, 1],
    ['Cost at our scale', 0.20, 3, 3, 4],
    ['Control & quality', 0.20, 2, 4, 5],
    ['Data privacy', 0.20, 3, 4, 5],
    ['Skills we have', 0.15, 5, 4, 1]
  ];
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  var BB_TOT = [2, 3, 4].map(function (c) { return r2(sum(BB_SC.map(function (r) { return r[1] * r[c]; }))); });
  if (r2(sum(BB_SC.map(function (r) { return r[1]; }))) !== 1 || BB_TOT.join() !== '3.6,3.55,3.2') throw new Error('build-buy: scorecard data');
  /* monthly cost: API per call vs self-host fixed + per call */
  var BB_API = 0.002, BB_FIX = 6000, BB_SELF = 0.0002;
  var bbApi = function (n) { return BB_API * n; }, bbSelf = function (n) { return BB_FIX + BB_SELF * n; };
  var BB_X = Math.round(BB_FIX / (BB_API - BB_SELF));
  var BB_NOW = 1.2e6, BB_NEXT = 5e6;
  if (BB_X !== 3333333 || Math.round(bbApi(BB_NOW)) !== 2400 || Math.round(bbSelf(BB_NOW)) !== 6240 ||
    Math.round(bbApi(BB_NEXT)) !== 10000 || Math.round(bbSelf(BB_NEXT)) !== 7000) throw new Error('build-buy: cost data');
  /* our test set (120 trip questions): % good answers */
  var BB_PIN = 86, BB_LATEST = 81, BB_B = 84;
  var bbChart = function () {
    var MX = 6e6, MY = 13000;
    var X = function (n) { return 50 + n / MX * 370; }, Y = function (c) { return 200 - c / MY * 180; };
    var line = function (f) { return [0, MX].map(function (n) { return X(n) + ',' + Y(f(n)); }).join(' '); };
    var mk = function (n, lab, cls, ty) {
      return '<line class="apm-a-ax" x1="' + X(n) + '" y1="20" x2="' + X(n) + '" y2="200" style="stroke-dasharray:4 4"/><text class="' + cls + '" x="' + (X(n) - 22) + '" y="' + (ty || 16) + '">' + lab + '</text>';
    };
    return '<div class="hd">Monthly cost by calls per month</div><svg width="440" height="236" viewBox="0 0 440 236">' +
      '<line class="apm-a-ax" x1="50" y1="200" x2="430" y2="200"/><line class="apm-a-ax" x1="50" y1="20" x2="50" y2="200"/>' +
      '<polyline class="apm-a-ln" points="' + line(bbApi) + '"/><polyline class="apm-a-ln2" points="' + line(bbSelf) + '"/>' +
      '<g id="' + Bq('cx') + '">' + mk(BB_X, 'crossover ' + (BB_X / 1e6).toFixed(1) + 'M', 'apm-a-v') + '</g>' +
      '<g id="' + Bq('cn') + '" style="opacity:0">' + mk(BB_NOW, 'today ' + BB_NOW / 1e6 + 'M', 'apm-a-tgl') + mk(BB_NEXT, 'next year ' + BB_NEXT / 1e6 + 'M', 'apm-a-v', 34) + '</g>' +
      [0, 2, 4, 6].map(function (m) { return '<text x="' + (X(m * 1e6) - 8) + '" y="218">' + m + 'M</text>'; }).join('') +
      [0, 5000, 10000].map(function (c) { return '<text x="4" y="' + (Y(c) + 4) + '">$' + c / 1000 + 'k</text>'; }).join('') +
      '<text class="apm-a-v" x="' + (X(2.2e6) - 30) + '" y="' + (Y(bbApi(2.2e6)) - 10) + '" style="fill:var(--blue)">API</text>' +
      '<text class="apm-a-v" x="330" y="' + (Y(bbSelf(5.6e6)) + 20) + '" style="fill:var(--amber)">self-host</text></svg>';
  };
  var bbPaint = painter(Bq, 'title p0 p1 p2 main side app ad va vb own ts moral pm say');
  var BB_V = 'title main side';
  var bbBox = function (a, main, side, t1, t2) { a.text(Bq('main'), main); tone(a, Bq('main'), t1); a.text(Bq('side'), side); tone(a, Bq('side'), t2); };
  var bbWires = function (a, on) { range(4).forEach(function (k) { if (on) a.draw(Bq('w' + k)); else a.rm(Bq('w' + k), 'drawn'); }); };
  var bbPath = function (a, on) { range(3).forEach(function (k) { if (on.indexOf(k) >= 0) a.add(Bq('p' + k), 'apm-a-on'); else a.rm(Bq('p' + k), 'apm-a-on'); }); };
  S.push({
    level: 'mid', id: 'build-buy', title: 'Build, Buy or Partner', pillar: 'Strategy', file: 'build-buy.md',
    tag: 'Choose the <b>model path</b> by edge, weighted scores and volume — and always keep a way out.',
    code: bbCode.join('\n'),
    html: svg(wire(Bq('w0'), 'M 400 222 L 186 290') + wire(Bq('w1'), 'M 400 222 L 400 290') + wire(Bq('w2'), 'M 400 222 L 614 290') + wire(Bq('w3'), 'M 400 110 L 400 168')) +
      I(Bq('title'), 30, 12, 'Kumo Travel · which model powers the AI trip assistant?', { w: 620, cls: 'apm-a-strip purple hidden' }) +
      BB_PATHS.map(function (p, k) {
        return I(Bq('p' + k), 30 + k * 252, 70, '<div class="hd">' + p[0] + '</div>' + p[2].map(function (t) { return li(t); }).join(''), { w: 236, cls: 'card ' + p[1] + ' apm-a-path hidden' });
      }).join('') +
      I(Bq('main'), 30, 60, '', { w: 470, cls: 'card gray apm-a-chart hidden' }) +
      card(Bq('side'), 520, 60, 250, 'gray') +
      I(Bq('app'), 300, 60, 'Trip assistant app', { w: 200, h: 50, cls: 'apm-a-box blue hidden' }) +
      I(Bq('ad'), 260, 168, 'Model adapter<small>one interface · logs · fallback</small>', { w: 280, h: 54, cls: 'apm-a-box purple hidden' }) +
      I(Bq('va'), 106, 290, 'Vendor A<small>' + BB_PIN + '% · pinned</small>', { w: 160, h: 54, cls: 'apm-a-box green hidden' }) +
      I(Bq('vb'), 320, 290, 'Vendor B<small>' + BB_B + '% · ready backup</small>', { w: 160, h: 54, cls: 'apm-a-box amber hidden' }) +
      I(Bq('own'), 534, 290, 'Own model<small>later, at scale</small>', { w: 160, h: 54, cls: 'apm-a-box gray apm-a-dash hidden' }) +
      I(Bq('ts'), 560, 168, '120-question test set<small>same test for every model</small>', { w: 210, h: 54, cls: 'apm-a-box gray hidden' }) +
      narrator(Bq, 'Priya', 'AI PM', 'blue', 510, 186) +
      moral(Bq('moral'), 'Buy to learn fast, build where AI is your edge — and keep an exit'),
    steps: [
      { line: bbAt('# Three paths', '- Buy:', '- Partner:', '- Build:'), say: 'Kumo Travel needs a model for its trip assistant. There are <b>three paths</b>: buy, partner or build.', run: function (a) {
        bbWires(a, false); bbPath(a, []);
        pmSay(a, Bq, 'Which path gets us live — safely?'); bbPaint(a, 'title' + ' pm say');
        range(3).forEach(function (k) { a.later(200 + k * 350, function () { a.show(Bq('p' + k)); }); });
      }, wait: 3800 },
      { line: bbAt('# First: is this', '- Core to how', '- Same for everyone'), say: 'First question: is this AI part of <b>how we win</b>? Booking FAQs are the same for everyone; trip ideas from our own data could be our edge.', run: function (a) {
        bbWires(a, false); bbPath(a, []);
        bbBox(a, '<div class="hd">Is AI our edge here?</div><div class="apm-a-two">' +
          '<div class="apm-a-tile blue"><b>Booking FAQ answers</b><small>“Can I change my date?”</small><small>same for every travel firm</small><span class="chip blue">→ buy</span></div>' +
          '<div class="apm-a-tile purple"><b>Personal trip ideas</b><small>from our own booking history</small><small>hard for rivals to copy</small><span class="chip purple">→ partner / build later</span></div></div>',
          '<div class="hd">Why it matters</div>' + li('Build where it makes you <b>different</b>') + li('Buy what is a <b>commodity</b>') +
          li('The applied-ai track’s “Build vs Buy &amp; ROI” covers 3-year ROI; here we choose the <b>model path</b>.', 'apm-a-hi'), 'gray', 'gray');
        pmSay(a, Bq, 'FAQs: buy. Our trip data: our edge.'); bbPaint(a, BB_V + ' pm say');
      }, wait: 4400 },
      { line: bbAt('# Score the options', '- Weight what'), say: 'Score each path 1–5 on what matters, times the weights. Buy ' + BB_TOT[0].toFixed(2) + ', partner ' + BB_TOT[1].toFixed(2) + ', build ' + BB_TOT[2].toFixed(2) + ' — the top two are <b>close</b>.', run: function (a) {
        bbWires(a, false);
        bbBox(a, '<div class="hd">Weighted scorecard (1–5)</div><table class="apm-a-tbl"><tr><th>criterion</th><th class="apm-a-n">weight</th><th class="apm-a-n">buy</th><th class="apm-a-n">partner</th><th class="apm-a-n">build</th></tr>' +
          BB_SC.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="apm-a-n">' + r[1].toFixed(2) + '</td><td class="apm-a-n">' + r[2] + '</td><td class="apm-a-n">' + r[3] + '</td><td class="apm-a-n">' + r[4] + '</td></tr>'; }).join('') +
          '<tr class="apm-a-hi"><td>weighted total</td><td></td>' + BB_TOT.map(function (t) { return '<td class="apm-a-n">' + t.toFixed(2) + '</td>'; }).join('') + '</tr></table>',
          '<div class="hd">Reading it</div>' + li('Buy wins on speed and skills') + li('Build wins on control and privacy') +
          li('A 0.05 gap is <b>noise</b>: test the riskiest assumption (data terms? cost?) before deciding', 'apm-a-hi'), 'blue', 'amber');
        pmSay(a, Bq, 'Too close to call on scores alone.'); bbPaint(a, BB_V + ' pm say');
      }, wait: 4600 },
      { line: bbAt('- API: pay', '- Self-host:', '- Find the crossover'), say: 'Cost changes with volume. An API costs $' + BB_API + ' a call; self-hosting costs $' + fmt(BB_FIX) + ' a month plus $' + BB_SELF + ' a call. They cross at about <b>' + (BB_X / 1e6).toFixed(1) + 'M calls</b> a month.', run: function (a) {
        bbWires(a, false);
        bbBox(a, bbChart(), '<div class="hd">Crossover</div>' + li('API = $' + BB_API + ' × calls') + li('Self-host = $' + fmt(BB_FIX) + ' + $' + BB_SELF + ' × calls') +
          li('Equal at $' + fmt(BB_FIX) + ' ÷ ($' + BB_API + ' − $' + BB_SELF + ') ≈ <b>' + fmt(BB_X) + '</b> calls', 'apm-a-hi') +
          li('Self-host also needs people to run it — add their cost too'), 'blue', 'purple');
        a.css(Bq('cn'), 'opacity', '0');
        pmSay(a, Bq, 'Where do the two lines cross?'); bbPaint(a, BB_V + ' pm say');
      }, wait: 4600 },
      { line: bbAt('- Find the crossover'), say: 'Today: ' + BB_NOW / 1e6 + 'M calls → API $' + fmt(bbApi(BB_NOW)) + ' vs self-host $' + fmt(bbSelf(BB_NOW)) + '. At next year’s ' + BB_NEXT / 1e6 + 'M, self-host wins: $' + fmt(bbSelf(BB_NEXT)) + ' vs $' + fmt(bbApi(BB_NEXT)) + '.', run: function (a) {
        bbWires(a, false);
        bbBox(a, bbChart(), '<div class="hd">Today vs next year</div><table class="apm-a-tbl"><tr><th>calls / month</th><th class="apm-a-n">API</th><th class="apm-a-n">self-host</th></tr>' +
          [BB_NOW, BB_NEXT].map(function (n) {
            var w = bbApi(n) < bbSelf(n) ? 0 : 1;
            return '<tr><td>' + n / 1e6 + 'M</td><td class="apm-a-n"' + (w === 0 ? ' style="color:var(--green)"' : '') + '>$' + fmt(Math.round(bbApi(n))) + '</td><td class="apm-a-n"' + (w === 1 ? ' style="color:var(--green)"' : '') + '>$' + fmt(Math.round(bbSelf(n))) + '</td></tr>';
          }).join('') + '</table>' + li('Buy now; set a trigger to <b>re-decide</b> at ' + (BB_X / 1e6).toFixed(0) + 'M calls a month', 'apm-a-hi'), 'blue', 'green');
        a.css(Bq('cn'), 'opacity', '1');
        pmSay(a, Bq, 'Buy now — re-decide at 3M calls.'); bbPaint(a, BB_V + ' pm say');
      }, wait: 4600 },
      { line: bbAt('# Ask every vendor', '- Is our data', '- Can we pin'), say: 'Before signing, ask every vendor the same questions — especially about <b>your data</b> and <b>model versions</b>.', run: function (a) {
        bbWires(a, false);
        bbBox(a, '<div class="hd">Vendor checklist</div>' + li('Is our data used to train their models? Can we opt out?') + li('Where is data stored, and for how long?') +
          li('Can we pin a model version? How much notice before it retires?') + li('Uptime, rate limits, support hours') + li('Price-change notice; exit and data-export terms'),
          '<div class="hd">Why</div>' + li('Customer data may be covered by privacy laws and your own promises') + li('Get answers <b>in the contract</b>, not only in a sales call', 'apm-a-hi'), 'amber', 'gray');
        pmSay(a, Bq, 'I want these answers in the contract.'); bbPaint(a, BB_V + ' pm say');
      }, wait: 4400 },
      { line: bbAt('- Can we pin'), say: 'Why pin versions? On Kumo’s own test set the pinned model scores ' + BB_PIN + '%; the vendor’s new “latest” scores only <b>' + BB_LATEST + '%</b> on these questions.', run: function (a) {
        bbWires(a, false);
        bbBox(a, '<div class="hd">Kumo test set · 120 trip questions</div><div style="--lw:150px">' + bar('Vendor A · pinned', BB_PIN, BB_PIN + '%', 'green') + bar('Vendor A · “latest”', BB_LATEST, BB_LATEST + '%', 'red') + '</div>' +
          li('“Better in general” is not always better <b>for your task</b>', 'apm-a-no'),
          '<div class="hd">Rule</div>' + li('Pin the version in production') + li('Re-run your test set on every new version') + li('Switch only when it wins on <b>your</b> test set', 'apm-a-hi'), 'gray', 'green');
        pmSay(a, Bq, '“Latest” is worse for us. Pin it.'); bbPaint(a, BB_V + ' pm say');
      }, wait: 4400 },
      { line: bbAt('# Plan your exit', '- A thin layer', '- Your own test set'), say: 'Plan your exit on day one: a thin <b>adapter</b> between the app and any model, and one test set to compare them.', run: function (a) {
        bbWires(a, true);
        bbPaint(a, 'app ad va vb own ts');
        a.send(Bq('app'), Bq('ad'), 'question');
        a.later(700, function () { a.send(Bq('ad'), Bq('va'), 'call'); });
      }, wait: 4200 },
      { line: bbAt('# Three paths', '# Plan your exit'), say: 'The decision: <b>buy</b> Vendor A now (pinned), keep Vendor B ready, and revisit at ' + (BB_X / 1e6).toFixed(0) + 'M calls or if data terms change.', run: function (a) {
        bbWires(a, false); bbPath(a, [0]);
        pmSay(a, Bq, 'Live in weeks, with a way out.'); bbPaint(a, 'title p0 p1 p2 moral' + ' pm say');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ai-metrics': {
      facts: [
        ['Three layers', 'model quality (offline), user behaviour (online), business outcome — each can look good while another fails'],
        ['Precision / recall', 'precision = right flags ÷ all flags; recall = right flags ÷ all real cases; a threshold trades one for the other'],
        ['Implicit user metrics', 'acceptance rate, edit rate or edit size, undo / override rate, time to first useful answer'],
        ['Guardrail metrics', 'cost per task, p95 latency, harmful or wrong-and-sent rate; they must not get worse when you ship'],
        ['Different angle', 'product-wide metrics (north star, funnels, retention) are in the Product Management track; building test sets is in AI Evaluation']
      ],
      pitfalls: [
        'Reporting one accuracy number with no threshold, no error costs and no user data.',
        'Assuming users catch every AI error — overrides show only the errors people noticed.',
        'Celebrating acceptance while the business metric stays flat.',
        'Ignoring cost and latency until the bill or the complaints arrive.'
      ],
      uses: [
        'A one-page AI scorecard per feature: model, user, business, guardrails, each with a target.',
        'Choosing a classifier threshold from a cost-of-errors table.',
        'A weekly review of edit size and override rate by customer segment.'
      ],
      interview: [
        { q: 'Which metrics would you track for an AI reply suggester?', a: 'Model: quality on a labelled set. User: acceptance, edit rate, undo. Business: time to resolve, CSAT. Guardrails: cost per ticket, p95 latency, wrong-and-sent rate.' },
        { q: 'How do you choose a threshold for an AI classifier?', a: 'Put a cost on each error type, compute the total cost at a few thresholds on labelled data, and pick the cheapest — then confirm with online signals.' }
      ]
    },
    'data-flywheel': {
      facts: [
        ['Data flywheel', 'use → signals → better model → more use; strongest when the data is unique to your product'],
        ['Explicit feedback', 'thumbs, ratings, written corrections — clear but rare and biased to strong opinions'],
        ['Implicit feedback', 'accept, edit, undo, ignore, dwell time — plentiful but noisy'],
        ['Feedback bias', 'you only observe reactions to what you showed, so unseen options never get a chance'],
        ['Exploration', 'showing a small share of less-tested options on purpose, to learn about them']
      ],
      pitfalls: [
        'Logging outputs without the model and prompt version, so you can’t tell which change helped.',
        'Training on every user edit without checking a sample for quality.',
        'Collecting data people did not agree to share, or ignoring opt-outs.',
        'Expecting the flywheel to win on its own while gains shrink each month.'
      ],
      uses: [
        'Turning agent edits into new examples for prompts, retrieval or fine-tuning.',
        'Recommendations and search: reserving a few slots for exploration.',
        'A monthly label-quality review of 100–200 random signals.'
      ],
      interview: [
        { q: 'How would you build a data flywheel for an AI writing feature?', a: 'Log suggestion, final text, action and version for consenting users; turn edits into candidate examples; check a sample; retrain or update prompts; re-test; ship; repeat.' },
        { q: 'What can go wrong with feedback loops?', a: 'Feedback bias (you only learn about what you showed), rich-get-richer effects, noisy or biased labels, and privacy problems. Explore a little and audit labels.' }
      ]
    },
    'build-buy': {
      facts: [
        ['Buy', 'use a vendor’s model API or ready AI product; fastest, least control, ongoing per-use cost'],
        ['Partner', 'a specialist firm builds or tunes with you; shares know-how, needs good contracts'],
        ['Build', 'host and adapt your own or an open model; most control and privacy, needs skills and fixed cost'],
        ['Crossover volume', 'fixed cost ÷ (API price per call − self-host price per call): the volume where self-hosting gets cheaper'],
        ['Model adapter', 'a thin layer in your code so you can switch or mix models without rewriting the product']
      ],
      pitfalls: [
        'Building your own model for a commodity task to “own the AI”.',
        'Letting a vendor auto-upgrade the model in production with no tests.',
        'Signing without clear terms on training use, retention and data export.',
        'Comparing only price per call, not the people and on-call time to run your own.'
      ],
      uses: [
        'Start with an API to learn what users need, then revisit at a volume trigger.',
        'Keep a second vendor tested and ready as a fallback.',
        'Re-run your own test set before every model or vendor switch.'
      ],
      interview: [
        { q: 'Should we build our own model?', a: 'Only if the AI is a real edge, we have unique data and skills, and volume makes it cheaper. Otherwise buy, pin versions, add an adapter, and set a trigger to re-decide.' },
        { q: 'What do you ask an AI vendor before signing?', a: 'Is our data used for training, where is it stored and for how long, can we pin versions, what notice before changes, uptime and limits, and how do we export and leave.' }
      ]
    }
  });
})();
