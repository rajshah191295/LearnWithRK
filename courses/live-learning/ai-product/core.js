/* AI Product Management track — Foundations lessons (level 'core'): the AI product manager, is AI the right
 * tool, and designing for uncertain output.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: core.css (every class and id prefixed apm-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (n, d) { return Math.round(100 * n / d); };

  /* note-line lookup: at('text a', 'text b') -> index (or array) of the first note line containing each text */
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
  /* per-lesson id helpers: Q('a b') -> 'apm-a-x-a apm-a-x-b'; paint shows exactly `on` among `all` (short keys) */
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="apm-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="apm-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="apm-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="apm-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="apm-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="apm-a-mo apm-a-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="apm-a-mo apm-a-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="apm-a-mo apm-a-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'apm-a-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'apm-a-hap apm-a-sad'); if (m) a.add(id, 'apm-a-' + m); };
  var li = function (html, cls) { return '<div class="apm-a-li ' + (cls || '') + '">' + html + '</div>'; };
  var bar = function (label, w, val, t) {
    return '<div class="apm-a-bar ' + (t || 'gray') + '"><span>' + label + '</span><em><i style="width:' + w + '%"></i></em><b>' + val + '</b></div>';
  };
  var card = function (id, x, y, w, t, h) { return I(id, x, y, '', { w: w, h: h, cls: 'card ' + (t || 'gray') + ' apm-a-side hidden' }); };
  var tag = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: 'apm-a-tag ' + (t || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. The AI Product Manager ======================= */
  var rlCode = [
    '# What changes with AI',
    '- Same input can give different output',
    '- “Done” = good enough, often enough',
    '- Quality is a curve, not a checkbox',
    '',
    '# The AI PM’s extra jobs',
    '1. Define “good” with real examples',
    '2. Put a price on each kind of error',
    '3. Plan the data: where it comes from',
    '4. Choose model & vendor with the team',
    '5. Design for when the AI is wrong',
    '',
    '# Who you work with',
    '- ML / data science: what is possible',
    '- Engineering: speed, cost, reliability',
    '- Design: trust, confidence, recovery',
    '- Legal & risk: data, safety, claims',
    '',
    '# The loop never ends',
    'Ship → measure → collect data → improve'
  ];
  var rlAt = finder(rlCode, 'ai-pm-role');
  var Rq = ider('apm-a-r-');
  /* five runs of the same ticket through an AI summariser: [summary, 1 = good] */
  var RL_AI = [
    ['Item arrived broken; wants a refund', 1],
    ['Order 418 damaged → refund request', 1],
    ['Customer asks about delivery time', 0],
    ['Damaged order, refund wanted', 1],
    ['Refund request: item arrived broken', 1]
  ];
  var RL_GOOD = sum(RL_AI.map(function (r) { return r[1]; }));
  var RL_PCT = pct(RL_GOOD, RL_AI.length);
  if (RL_GOOD !== 4 || RL_PCT !== 80) throw new Error('ai-pm-role: run data');
  /* weekly quality (% good on the team's example set) and the launch target */
  var RL_Q = [62, 71, 78, 83, 86, 88], RL_TARGET = 85;
  var RL_HIT = RL_Q.findIndex(function (v) { return v >= RL_TARGET; });
  var RL_GAIN = RL_Q.slice(1).map(function (v, k) { return v - RL_Q[k]; });
  if (RL_HIT !== 4 || RL_GAIN.join() !== '9,7,5,3,2') throw new Error('ai-pm-role: quality data');
  /* error prices for an "urgent ticket" flag */
  var RL_FA = 0.5, RL_MISS = 40, RL_RATIO = RL_MISS / RL_FA;
  if (RL_RATIO !== 80) throw new Error('ai-pm-role: error prices');
  var RL_JOBS = ['① define good', '② price errors', '③ data', '④ model', '⑤ when wrong'];
  var RL_SAY = ['Can we agree what a good summary looks like?', 'Which mistake hurts more — and by how much?', 'Where do our examples come from — and may we use them?', '', 'What does the user do when it is wrong?'];
  var RL_TEAM = [
    ['t0', 120, 70, 'Ana', 'ML · data science', 'what is possible', 'purple'],
    ['t1', 616, 70, 'Kenji', 'engineering', 'speed · cost · reliability', 'blue'],
    ['t2', 120, 262, 'Sam', 'design', 'trust · recovery', 'amber'],
    ['t3', 616, 262, 'Lee', 'legal & risk', 'data · safety · claims', 'red']
  ];
  var RL_LOOP = [['l0', 330, 52, 'Ship', 'small, behind a flag', 'blue'], ['l1', 560, 168, 'Measure', 'quality · use · cost', 'purple'],
    ['l2', 330, 284, 'Collect data', 'edits · ratings', 'amber'], ['l3', 100, 168, 'Improve', 'prompt · data · model', 'green']];
  var rlChart = function () {
    var X = function (k) { return 50 + k * 72; }, Y = function (v) { return 220 - (v - 55) * 5; };
    var pts = RL_Q.map(function (v, k) { return X(k) + ',' + Y(v); }).join(' ');
    return '<div class="hd">Quality on the example set, by week</div><svg width="440" height="250" viewBox="0 0 440 250">' +
      '<line class="apm-a-ax" x1="40" y1="225" x2="430" y2="225"/><line class="apm-a-ax" x1="40" y1="20" x2="40" y2="225"/>' +
      '<line class="apm-a-tg" x1="40" y1="' + Y(RL_TARGET) + '" x2="430" y2="' + Y(RL_TARGET) + '"/>' +
      '<text class="apm-a-tgl" x="300" y="' + (Y(RL_TARGET) + 18) + '">launch target ' + RL_TARGET + '%</text>' +
      '<polyline class="apm-a-ln" points="' + pts + '"/>' +
      RL_Q.map(function (v, k) {
        return '<circle class="apm-a-dot' + (v >= RL_TARGET ? ' apm-a-ok' : '') + '" cx="' + X(k) + '" cy="' + Y(v) + '" r="5"/>' +
          '<text class="apm-a-v" x="' + (X(k) - 8) + '" y="' + (Y(v) - 10) + '">' + v + '</text>' +
          '<text x="' + (X(k) - 9) + '" y="243">W' + (k + 1) + '</text>';
      }).join('') + '</svg>';
  };
  var rlJobs = function (a, on) {
    range(RL_JOBS.length).forEach(function (k) {
      a.rm(Rq('j' + k), 'apm-a-on apm-a-dim');
      a.add(Rq('j' + k), on.indexOf(k) >= 0 ? 'apm-a-on' : 'apm-a-dim');
    });
  };
  var rlRuns = function (a, n) { range(RL_AI.length).forEach(function (k) { if (k < n) a.rm(Rq('a' + k), 'apm-a-off'); else a.add(Rq('a' + k), 'apm-a-off'); }); };
  var rlWires = function (a, on) { range(4).forEach(function (k) { if (on) a.draw(Rq('w' + k)); else a.rm(Rq('w' + k), 'drawn'); }); };
  var rlLoop = function (a, on) { range(4).forEach(function (k) { if (on) a.draw(Rq('lw' + k)); else a.rm(Rq('lw' + k), 'drawn'); }); };
  var rlPaint = painter(Rq, 'cls ai res1 res2 chart why jobs priya say ex tiles data ui moral hub ' +
    RL_TEAM.map(function (t) { return t[0] + ' ' + t[0] + 'g'; }).join(' ') + ' ' + RL_LOOP.map(function (l) { return l[0]; }).join(' '));
  var RL_JV = 'jobs priya';
  S.push({
    level: 'core', id: 'ai-pm-role', title: 'The AI Product Manager', pillar: 'Role', file: 'ai-pm-role.md',
    tag: 'Same job as any PM — plus <b>probabilistic</b> output, error costs, data and models to manage.',
    code: rlCode.join('\n'),
    html: svg(RL_TEAM.map(function (t, k) {
      return wire(Rq('w' + k), 'M 400 222 L ' + (t[1] + 32) + ' ' + (t[2] + 40), { cls: 'dashed', marker: 'none' });
    }).join('') +
      wire(Rq('lw0'), 'M 470 90 Q 600 100 620 162') + wire(Rq('lw1'), 'M 620 230 Q 600 300 472 318') +
      wire(Rq('lw2'), 'M 330 318 Q 200 300 180 236') + wire(Rq('lw3'), 'M 180 162 Q 200 100 328 88')) +
      /* view 1: classic vs AI */
      I(Rq('cls'), 30, 56, '<span class="region-l">classic feature · order total</span><div class="apm-a-in">input: 3 × $4.00 (same every time)</div>' +
        range(5).map(function (k) { return '<div class="apm-a-run green"><i>run ' + (k + 1) + '</i><span>$12.00</span><b>✓</b></div>'; }).join(''),
        { w: 330, h: 290, cls: 'region apm-a-runs hidden' }) +
      I(Rq('ai'), 380, 56, '<span class="region-l">AI feature · summarise ticket #418</span><div class="apm-a-in">input: the same ticket, 5 times</div>' +
        RL_AI.map(function (r, k) {
          return '<div id="' + Rq('a' + k) + '" class="apm-a-run ' + (r[1] ? 'green' : 'red') + '"><i>run ' + (k + 1) + '</i><span>' + r[0] + '</span><b>' + (r[1] ? '✓' : '✗') + '</b></div>';
        }).join(''), { w: 390, h: 290, cls: 'region apm-a-runs hidden' }) +
      tag(Rq('res1'), 70, 356, 250, 'deterministic · 5 / 5 identical', 'green') +
      tag(Rq('res2'), 435, 356, 280, RL_GOOD + ' / ' + RL_AI.length + ' good = ' + RL_PCT + '% · varies', 'amber') +
      /* view 2: quality curve */
      I(Rq('chart'), 30, 56, rlChart(), { w: 470, cls: 'card blue apm-a-chart hidden' }) +
      card(Rq('why'), 520, 56, 250, 'green') +
      /* view 3: the extra jobs */
      I(Rq('jobs'), 30, 14, RL_JOBS.map(function (j, k) { return '<span id="' + Rq('j' + k) + '" class="chip purple">' + j + '</span>'; }).join(''), { w: 640, cls: 'apm-a-row hidden' }) +
      fig(Rq('priya'), 60, 290, 'Priya', 'AI product manager', 'blue') +
      I(Rq('say'), 150, 312, '', { w: 400, cls: 'apm-a-bub blue hidden' }) +
      I(Rq('ex'), 220, 56, '<div class="hd">“Good” for a ticket summary — shown with examples</div>' +
        '<div class="apm-a-ex">' + li('“Item arrived broken; wants a refund.”', 'apm-a-yes') + '<span class="chip green">✓ good</span></div>' +
        '<div class="apm-a-ex">' + li('“Customer has a problem with order 418.”') + '<span class="chip amber">~ vague</span></div>' +
        '<div class="apm-a-ex">' + li('“Customer asks about delivery time.”', 'apm-a-no') + '<span class="chip red">✗ wrong</span></div>' +
        '<div class="apm-a-p" style="margin-top:8px">Rule the team agrees: <b>topic + what the customer wants</b>, in 12 words or fewer.</div>',
        { w: 550, cls: 'card purple hidden' }) +
      I(Rq('tiles'), 220, 56, '<div class="hd">“Urgent ticket” flag: two kinds of error</div><div class="apm-a-two">' +
        '<div class="apm-a-tile amber"><b>False alarm</b><small>flagged, but not urgent</small><span class="apm-a-big">$' + RL_FA.toFixed(2) + '</span><small>30 s of an agent’s time</small></div>' +
        '<div class="apm-a-tile red"><b>Missed urgent ticket</b><small>urgent, but not flagged</small><span class="apm-a-big">$' + RL_MISS + '</span><small>angry customer, may leave</small></div>' +
        '</div><div class="apm-a-p" style="margin-top:8px">A miss costs <b>' + RL_RATIO + '×</b> a false alarm → tune the flag to catch more, even with extra alarms.</div>',
        { w: 550, cls: 'card red hidden' }) +
      I(Rq('data'), 220, 56, '<div class="apm-a-two"><div><div class="hd">③ Data</div>' +
        li('12,000 past tickets with agent summaries') + li('Agent edits become new examples') + li('Privacy &amp; consent checked first') +
        '</div><div><div class="hd">④ Model &amp; vendor</div>' +
        li('Start with a vendor API') + li('Keep your own test examples') + li('Re-check the choice as volume grows') + '</div></div>',
        { w: 550, cls: 'card amber hidden' }) +
      I(Rq('ui'), 250, 70, '<div class="apm-a-uih"><span>Ticket #418 · summary</span><span class="apm-a-ai">AI draft · check it</span></div>' +
        '<div class="apm-a-uib">Item arrived broken; customer wants a refund.</div>' +
        '<div class="apm-a-btns"><span class="apm-a-btn apm-a-pri">✎ Edit</span><span class="apm-a-btn">↻ Try again</span><span class="apm-a-btn">Write my own</span><span class="apm-a-btn">👎 Wrong</span></div>',
        { w: 470, cls: 'apm-a-ui hidden' }) +
      /* view 4: team */
      fig(Rq('hub'), 368, 182, 'Priya', 'AI PM', 'blue') +
      RL_TEAM.map(function (t) {
        return fig(Rq(t[0]), t[1], t[2], t[3], t[4], t[6]) + tag(Rq(t[0] + 'g'), t[1] - 83, t[2] + 104, 230, t[5], t[6]);
      }).join('') +
      /* view 5: loop */
      RL_LOOP.map(function (l) { return I(Rq(l[0]), l[1], l[2], l[3] + '<small>' + l[4] + '</small>', { w: 140, h: 66, cls: 'apm-a-node ' + l[5] + ' hidden' }); }).join('') +
      moral(Rq('moral'), 'An AI PM manages a probability: define good, price errors, plan for wrong'),
    steps: [
      { line: rlAt('- Same input'), say: 'A classic feature is <b>deterministic</b>: the same order always gives the same total.', run: function (a) {
        rlRuns(a, 0); rlWires(a, false); rlLoop(a, false);
        rlPaint(a, 'cls res1');
      }, wait: 3000 },
      { line: rlAt('- Same input'), say: 'An AI feature is <b>probabilistic</b>: the same ticket, five runs, five different summaries — and one is wrong.', run: function (a) {
        rlRuns(a, 0); rlWires(a, false); rlLoop(a, false);
        rlPaint(a, 'cls ai res1');
        range(RL_AI.length).forEach(function (k) { a.later(250 + k * 380, function () { rlRuns(a, k + 1); }); });
        a.later(250 + RL_AI.length * 380, function () { a.show(Rq('res2')); a.flash(Rq('res2')); });
      }, wait: 4200 },
      { line: rlAt('- “Done”', '- Quality is a curve'), say: 'So “done” means <b>good enough, often enough</b>. Quality climbs week by week — with smaller gains each time.', run: function (a) {
        rlWires(a, false); rlLoop(a, false);
        a.text(Rq('why'), '<div class="hd">Reading the curve</div>' +
          li('Target ' + RL_TARGET + '% reached in <b>week ' + (RL_HIT + 1) + '</b>') +
          li('Gains shrink: +' + RL_GAIN[0] + ' → +' + RL_GAIN[RL_GAIN.length - 1] + ' points') +
          li('100% is never reached — decide what is <b>enough</b> before you start', 'apm-a-hi'));
        rlPaint(a, 'chart why');
      }, wait: 4000 },
      { line: rlAt('1. Define'), say: 'Job ①: define “good” with <b>real examples</b>, not adjectives — so everyone grades the same way.', run: function (a) {
        rlJobs(a, [0]); a.text(Rq('say'), RL_SAY[0]); rlWires(a, false); rlLoop(a, false); mood(a, Rq('priya'), null);
        rlPaint(a, RL_JV + ' say ex');
      }, wait: 3800 },
      { line: rlAt('2. Put a price'), say: 'Job ②: errors are not equal. Put a <b>price</b> on each kind, then tune the feature toward the cheaper mistake.', run: function (a) {
        rlJobs(a, [1]); a.text(Rq('say'), RL_SAY[1]); rlWires(a, false); rlLoop(a, false); mood(a, Rq('priya'), null);
        rlPaint(a, RL_JV + ' say tiles');
      }, wait: 4000 },
      { line: rlAt('3. Plan the data', '4. Choose model'), say: 'Jobs ③ and ④: know where the <b>data</b> comes from, and choose the model or vendor together with the team.', run: function (a) {
        rlJobs(a, [2, 3]); a.text(Rq('say'), RL_SAY[2]); rlWires(a, false); rlLoop(a, false); mood(a, Rq('priya'), null);
        rlPaint(a, RL_JV + ' say data');
      }, wait: 3800 },
      { line: rlAt('5. Design for'), say: 'Job ⑤: the AI <b>will</b> be wrong sometimes. Label it, and make fixing it one click away.', run: function (a) {
        rlJobs(a, [4]); a.text(Rq('say'), RL_SAY[4]); rlWires(a, false); rlLoop(a, false); mood(a, Rq('priya'), 'hap');
        rlPaint(a, RL_JV + ' say ui');
      }, wait: 3600 },
      { line: rlAt('- ML / data', '- Engineering', '- Design:', '- Legal'), say: 'The AI PM sits in the middle of four partners — each owns a different part of “will this work?”', run: function (a) {
        rlLoop(a, false); rlWires(a, true);
        rlPaint(a, 'hub ' + RL_TEAM.map(function (t) { return t[0] + ' ' + t[0] + 'g'; }).join(' '));
      }, wait: 3800 },
      { line: rlAt('# The loop', 'Ship →'), say: 'And it is never finished: ship, measure, collect data, improve — then go round again.', run: function (a) {
        rlWires(a, false); rlLoop(a, true);
        RL_LOOP.forEach(function (l) { a.rm(Rq(l[0]), 'apm-a-on'); });
        rlPaint(a, RL_LOOP.map(function (l) { return l[0]; }).join(' ') + ' moral');
        RL_LOOP.forEach(function (l, k) { a.later(300 + k * 450, function () { RL_LOOP.forEach(function (m) { a.rm(Rq(m[0]), 'apm-a-on'); }); a.add(Rq(l[0]), 'apm-a-on'); }); });
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Is AI the Right Tool? ======================= */
  var fiCode = [
    '# Four questions before “add AI”',
    'Q1 Is the pattern too fuzzy for rules?',
    'Q2 Can users live with some wrong answers?',
    'Q3 Do we have (or can we get) data?',
    'Q4 Does it clearly beat a simple baseline?',
    '',
    '# Try the simple thing first',
    '- Rules, search, a template, a form',
    '- AI must beat it by a clear margin',
    '',
    '# Put a price on errors',
    '- Wrong but caught: small cost',
    '- Wrong and trusted: big cost',
    '- Cost = error rate × cost per error',
    '',
    '# Usually good fits',
    '- Drafts that a person reviews',
    '- Sorting, tagging, ranking, suggesting',
    '# Usually poor fits',
    '- Exact answers: money, dosages, law',
    '- No room for error and no human check'
  ];
  var fiAt = finder(fiCode, 'is-ai-right');
  var Fq = ider('apm-a-f-');
  /* three ideas at Kumo Travel: [name, Q1, Q2, Q3] (1 = yes) */
  var FI_IDEAS = [
    ['Draft replies to emails', 1, 1, 1],
    ['Tag tickets by topic', 1, 1, 1],
    ['Work out refund amounts', 0, 0, 1]
  ];
  /* baseline vs AI on 1,000 past cases: [baseline name, baseline % right, AI % right, cost per error $] */
  var FI_BASE = [
    ['template replies', 55, 82, 0.5],
    ['keyword rules', 71, 89, 2],
    ['policy rules', 100, 97, 40]
  ];
  var FI_N = 1000;
  var fiCost = function (right, price) { return Math.round((FI_N - right * FI_N / 100) * price); };
  var FI_COST = FI_BASE.map(function (b) { return [fiCost(b[1], b[3]), fiCost(b[2], b[3])]; });
  if (FI_COST.map(function (c) { return c.join('/'); }).join() !== '225/90,580/220,0/1200') throw new Error('is-ai-right: cost data');
  /* Q4: AI clearly better (cheaper errors) */
  var FI_Q4 = FI_COST.map(function (c) { return c[1] < c[0] ? 1 : 0; });
  var FI_VERDICT = FI_IDEAS.map(function (r, k) { return (r[1] && r[2] && r[3] && FI_Q4[k]) ? 1 : 0; });
  if (FI_VERDICT.join() !== '1,1,0') throw new Error('is-ai-right: verdict');
  var FI_HEAD = ['idea', 'Q1 fuzzy?', 'Q2 errors OK?', 'Q3 data?', 'Q4 beats baseline?', 'verdict'];
  var fiGrid = function () {
    return FI_HEAD.map(function (h, c) { return '<span id="' + Fq('h' + c) + '" class="apm-a-gh' + (c === 0 ? ' apm-a-gi' : '') + '">' + h + '</span>'; }).join('') +
      FI_IDEAS.map(function (r, k) {
        return '<span class="apm-a-gi blue">' + r[0] + '</span>' + range(4).map(function (c) {
          return '<span id="' + Fq('c' + k + c) + '" class="apm-a-gc">·</span>';
        }).join('') + '<span id="' + Fq('v' + k) + '" class="apm-a-gv">·</span>';
      }).join('');
  };
  var fiVal = function (k, c) { return c < 3 ? FI_IDEAS[k][c + 1] : FI_Q4[k]; };
  /* fill columns 0..n-1 and optionally the verdict; highlight header `hi` */
  var fiFill = function (a, n, verdict, hi) {
    FI_IDEAS.forEach(function (r, k) {
      range(4).forEach(function (c) {
        var id = Fq('c' + k + c);
        if (c < n) { a.text(id, fiVal(k, c) ? '✓' : '✗'); tone(a, id, fiVal(k, c) ? 'green' : 'red'); }
        else { a.text(id, '·'); tone(a, id, null); }
      });
      var v = Fq('v' + k);
      if (verdict) { a.text(v, FI_VERDICT[k] ? 'use AI' : 'use rules'); tone(a, v, FI_VERDICT[k] ? 'green' : 'amber'); }
      else { a.text(v, '·'); tone(a, v, null); }
    });
    range(FI_HEAD.length).forEach(function (c) { if (c === hi) a.add(Fq('h' + c), 'apm-a-on'); else a.rm(Fq('h' + c), 'apm-a-on'); });
  };
  var fiPaint = painter(Fq, 'title grid low moral');
  var fiLow = function (a, html, t) { a.text(Fq('low'), html); tone(a, Fq('low'), t); };
  S.push({
    level: 'core', id: 'is-ai-right', title: 'Is AI the Right Tool?', pillar: 'Framing', file: 'is-ai-right.md',
    tag: 'Four questions, a <b>simple baseline</b> and the <b>price of errors</b> tell you when not to use AI.',
    code: fiCode.join('\n'),
    html: I(Fq('title'), 30, 12, 'Kumo Travel · three “let’s add AI” ideas', { w: 620, cls: 'apm-a-strip purple hidden' }) +
      I(Fq('grid'), 30, 60, fiGrid(), { w: 740, cls: 'apm-a-grid hidden' }) +
      I(Fq('low'), 30, 222, '', { w: 740, h: 166, cls: 'card gray hidden' }) +
      moral(Fq('moral'), 'Use AI where a fuzzy pattern meets cheap, catchable errors'),
    steps: [
      { line: fiAt('# Four questions'), say: 'Kumo Travel wants to “add AI” in three places. Before building, the PM asks <b>four questions</b> about each idea.', run: function (a) {
        fiFill(a, 0, false, -1);
        fiLow(a, '<div class="hd">The trap</div>' + li('“Our competitor has AI — we need AI too.”', 'apm-a-no') +
          li('Better: start from the <b>problem</b>, then check whether AI is the best tool for it.', 'apm-a-yes') +
          li('This lesson goes deeper than “framing a use case”: it focuses on <b>error tolerance</b> and <b>baselines</b>.'), 'gray');
        fiPaint(a, 'title grid low');
      }, wait: 3800 },
      { line: fiAt('Q1'), say: 'Q1: is the pattern too fuzzy for rules? Writing and tagging are; refunds follow a <b>written policy</b>.', run: function (a) {
        fiFill(a, 1, false, 1);
        fiLow(a, '<div class="hd">Q1 · fuzzy pattern?</div>' + li('<b>Replies, tags:</b> endless ways to phrase things — hard to write as rules.') +
          li('<b>Refunds:</b> the policy already says exactly what to pay. Rules can do it.', 'apm-a-no'), 'blue');
        fiPaint(a, 'title grid low');
      }, wait: 3600 },
      { line: fiAt('Q2'), say: 'Q2: can users live with some wrong answers? A draft gets reviewed; a wrong refund <b>pays out money</b>.', run: function (a) {
        fiFill(a, 2, false, 2);
        fiLow(a, '<div class="hd">Q2 · can we live with errors?</div>' + li('<b>Drafts:</b> an agent reads every one before sending.', 'apm-a-yes') +
          li('<b>Tags:</b> a wrong tag is cheap and easy to fix.', 'apm-a-yes') +
          li('<b>Refunds:</b> money leaves the company; the customer sees the mistake.', 'apm-a-no'), 'blue');
        fiPaint(a, 'title grid low');
      }, wait: 3600 },
      { line: fiAt('Q3'), say: 'Q3: is there data? Here, yes for all three — data alone does not make AI the right choice.', run: function (a) {
        fiFill(a, 3, false, 3);
        fiLow(a, '<div class="hd">Q3 · data?</div>' + li('40,000 past replies · 8,000 tagged tickets · full refund history') +
          li('Having data is <b>necessary</b>, not <b>sufficient</b>.', 'apm-a-hi'), 'blue');
        fiPaint(a, 'title grid low');
      }, wait: 3400 },
      { line: fiAt('# Try the simple', '- Rules, search', '- AI must beat'), say: 'Q4 needs a test: compare AI with the <b>simplest thing that could work</b>, on ' + FI_N.toLocaleString('en-US') + ' past cases.', run: function (a) {
        fiFill(a, 3, false, 4);
        fiLow(a, '<div class="hd">% right on ' + FI_N.toLocaleString('en-US') + ' past cases · simple baseline vs AI</div><table class="apm-a-tbl"><tr><th>idea</th><th>baseline</th><th class="apm-a-n">baseline</th><th class="apm-a-n">AI</th><th class="apm-a-n">AI − baseline</th></tr>' +
          FI_BASE.map(function (b, k) {
            var d = b[2] - b[1];
            return '<tr><td>' + FI_IDEAS[k][0] + '</td><td>' + b[0] + '</td><td class="apm-a-n">' + b[1] + '%</td><td class="apm-a-n">' + b[2] + '%</td><td class="apm-a-n" style="color:var(--' + (d > 0 ? 'green' : 'red') + ')">' + (d > 0 ? '+' : '') + d + '</td></tr>';
          }).join('') + '</table>', 'gray');
        fiPaint(a, 'title grid low');
      }, wait: 4200 },
      { line: fiAt('# Put a price', '- Wrong but caught', '- Wrong and trusted'), say: 'Accuracy is not enough: an error someone <b>catches</b> is cheap; an error someone <b>trusts</b> is expensive.', run: function (a) {
        fiFill(a, 3, false, 4);
        fiLow(a, '<div class="hd">Same error rate, very different cost</div><div class="apm-a-two">' +
          '<div class="apm-a-tile green"><b>Wrong but caught</b><small>agent rewrites a weak draft</small><span class="apm-a-big">$' + FI_BASE[0][3].toFixed(2) + '</span><small>per error</small></div>' +
          '<div class="apm-a-tile red"><b>Wrong and trusted</b><small>refund paid at the wrong amount</small><span class="apm-a-big">$' + FI_BASE[2][3] + '</span><small>per error</small></div></div>', 'amber');
        fiPaint(a, 'title grid low');
      }, wait: 3800 },
      { line: fiAt('- Cost = error rate'), say: 'Cost of errors = error rate × cost per error. AI wins on drafts and tags — but the refund rules make <b>no</b> mistakes.', run: function (a) {
        fiFill(a, 3, false, 4);
        fiLow(a, '<div class="hd">Cost of errors per ' + FI_N.toLocaleString('en-US') + ' cases</div><table class="apm-a-tbl"><tr><th>idea</th><th class="apm-a-n">$ / error</th><th class="apm-a-n">baseline</th><th class="apm-a-n">AI</th></tr>' +
          FI_BASE.map(function (b, k) {
            return '<tr class="' + (k === 2 ? 'apm-a-hi' : '') + '"><td>' + FI_IDEAS[k][0] + '</td><td class="apm-a-n">$' + b[3].toFixed(2) + '</td><td class="apm-a-n">$' + FI_COST[k][0].toLocaleString('en-US') +
              '</td><td class="apm-a-n">$' + FI_COST[k][1].toLocaleString('en-US') + '</td></tr>';
          }).join('') + '</table>', 'amber');
        fiPaint(a, 'title grid low');
      }, wait: 4400 },
      { line: fiAt('Q4'), say: 'Now Q4 is answered and the verdict is clear: AI for drafts and tags, <b>plain rules</b> for refunds.', run: function (a) {
        fiFill(a, 4, true, 5);
        fiLow(a, '<div class="hd">Decision</div>' + li('<b>Drafts &amp; tags:</b> build with AI; keep the baseline as a fallback.', 'apm-a-yes') +
          li('<b>Refunds:</b> keep the policy rules. AI could still <b>explain</b> the refund to the customer — with a person checking.', 'apm-a-hi'), 'green');
        fiPaint(a, 'title grid low');
      }, wait: 4000 },
      { line: fiAt('- Drafts that', '- Sorting', '- Exact answers', '- No room'), say: 'The pattern: AI fits <b>suggestions a person can check</b>; it fits poorly where one exact answer is required.', run: function (a) {
        fiFill(a, 4, true, -1);
        fiLow(a, '<div class="apm-a-two"><div><div class="hd" style="color:var(--green)">Usually good fits</div>' + li('Drafts a person reviews', 'apm-a-yes') + li('Sort · tag · rank · suggest', 'apm-a-yes') + li('Search that “gets” meaning', 'apm-a-yes') +
          '</div><div><div class="hd" style="color:var(--red)">Usually poor fits</div>' + li('Exact money, dosage, legal answers', 'apm-a-no') + li('No human check, high cost of error', 'apm-a-no') + li('A simple rule already works', 'apm-a-no') + '</div></div>', 'gray');
        fiPaint(a, 'title grid low moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Designing for Uncertain Output ======================= */
  var uxCode = [
    '# Set expectations',
    '- Say what it can and cannot do',
    '- Label AI content clearly',
    '',
    '# Match the action to confidence',
    '- High: fill it in, offer Undo',
    '- Medium: suggest, let the user pick',
    '- Low: ask, do not guess',
    '- Set the bands from test data',
    '- Words (“Likely”) beat “87.3%”',
    '',
    '# Make it easy to fix',
    '- Edit in place, undo, try again',
    '- Show the source so users can check',
    '',
    '# Fail gracefully',
    '- A useful fallback, never a dead end',
    '',
    '# Learn from the user',
    '- Undo, edits and picks are signals'
  ];
  var uxAt = finder(uxCode, 'uncertain-ux');
  var Uq = ider('apm-a-u-');
  /* receipts: [name, amount, best category, its confidence, second choice] */
  var UX_R = [
    ['Kyoto Taxi', '¥3,200 · 12 Mar', 'Travel', 0.96, null],
    ['Cafe Mori', '¥1,850 · 12 Mar', 'Meals', 0.81, 'Client gifts'],
    ['Handwritten note', '¥5,000 · 13 Mar', null, 0.32, null]
  ];
  var UX_HI = 0.9, UX_MID = 0.6;
  var uxBand = function (c) { return c >= UX_HI ? 2 : c >= UX_MID ? 1 : 0; };
  if (UX_R.map(function (r) { return uxBand(r[3]); }).join() !== '2,1,0') throw new Error('uncertain-ux: receipt data');
  /* test set: per band [name, items, correct] */
  var UX_TEST = [['high · ≥ 0.90', 120, 118], ['medium · 0.60–0.89', 50, 42], ['low · < 0.60', 30, 15]];
  var UX_ACC = UX_TEST.map(function (t) { return pct(t[2], t[1]); });
  if (UX_ACC.join() !== '98,84,50' || sum(UX_TEST.map(function (t) { return t[1]; })) !== 200) throw new Error('uncertain-ux: test data');
  /* one week of user signals */
  var UX_SIG = [['Undo on an auto-fill', 14], ['Edited a category', 37], ['Picked from a suggestion', 52]];
  var UX_SIGN = sum(UX_SIG.map(function (s) { return s[1]; }));
  if (UX_SIGN !== 103) throw new Error('uncertain-ux: signal data');
  /* row states: 'q' waiting, 'hi' auto-filled, 'mid' suggest, 'lo' ask, 'fix' corrected, 'src' with source */
  var uxRow = function (a, k, st) {
    var r = UX_R[k], s = '';
    if (st === 'q') s = '<span class="apm-a-mut">…</span>';
    if (st === 'hi') s = '<span class="chip green">✓ ' + r[2] + '</span><span class="apm-a-mut">auto-filled</span><span class="apm-a-act">Undo</span>';
    if (st === 'mid') s = '<span class="apm-a-mut">Likely:</span><span class="chip blue">' + r[2] + '</span><span class="chip gray">' + r[4] + '</span>';
    if (st === 'lo') s = '<span class="apm-a-mut">Couldn’t read this.</span><span class="apm-a-act">Pick a category ▾</span>';
    if (st === 'fix') s = '<span class="chip green">✓ ' + r[2] + '</span><span class="apm-a-act">✎ Edit</span><span class="apm-a-act">Why?</span>';
    if (st === 'src') s = '<span class="apm-a-mut">read: “TAXI … ¥3,200”</span><span class="apm-a-act">✎ Edit</span>';
    a.text(Uq('r' + k + 's'), s);
  };
  var uxRows = function (a, sts, on) {
    sts.forEach(function (s, k) { uxRow(a, k, s); if (k === on) a.add(Uq('r' + k), 'apm-a-on'); else a.rm(Uq('r' + k), 'apm-a-on'); });
  };
  var uxMk = function (a, on) { range(UX_R.length).forEach(function (k) { if (k === on) a.add(Uq('m' + k), 'apm-a-on'); else a.rm(Uq('m' + k), 'apm-a-on'); }); };
  var uxScale = function () {
    return '<div class="apm-a-scale"><span style="width:' + UX_MID * 100 + '%;background:color-mix(in srgb,var(--red) 28%,var(--card))">low · ask</span>' +
      '<span style="width:' + (UX_HI - UX_MID) * 100 + '%;background:color-mix(in srgb,var(--blue) 28%,var(--card))">medium · suggest</span>' +
      '<span style="width:' + (1 - UX_HI) * 100 + '%;background:color-mix(in srgb,var(--green) 32%,var(--card))">high</span>' +
      UX_R.map(function (r, k) { return '<b id="' + Uq('m' + k) + '" class="apm-a-mk" style="left:' + r[3] * 100 + '%">' + r[3].toFixed(2) + '</b>'; }).join('') + '</div>';
  };
  var uxPaint = painter(Uq, 'phone info r0 r1 r2 side down moral mia say');
  var uxSay = function (a, txt, m) { a.text(Uq('say'), txt); mood(a, Uq('mia'), m || null); };
  var PH = 'phone r0 r1 r2';
  var uxSide = function (a, html, t) { a.text(Uq('side'), html); tone(a, Uq('side'), t); };
  S.push({
    level: 'core', id: 'uncertain-ux', title: 'Designing for Uncertain Output', pillar: 'UX', file: 'uncertain-ux.md',
    tag: 'Let <b>confidence</b> decide what the UI does: fill in, suggest, or ask — and make every guess easy to fix.',
    code: uxCode.join('\n'),
    html: I(Uq('phone'), 40, 26, '<div class="apm-a-phh"><span>Tally · Expenses</span><small>March</small></div>', { w: 300, h: 362, cls: 'apm-a-phone hidden' }) +
      I(Uq('info'), 56, 76, 'ⓘ <b>Smart categories</b> (AI) read printed receipts. Handwriting: not yet.', { w: 268, cls: 'apm-a-info hidden' }) +
      UX_R.map(function (r, k) {
        return I(Uq('r' + k), 56, 136 + k * 80, '<div class="apm-a-rct"><b>' + r[0] + '</b><small>' + r[1] + '</small></div><div id="' + Uq('r' + k + 's') + '" class="apm-a-rcs"></div>',
          { w: 268, cls: 'apm-a-rc hidden' });
      }).join('') +
      card(Uq('side'), 370, 56, 400, 'gray') +
      I(Uq('down'), 56, 76, '⚠ Smart categories are resting. <b>Pick categories by hand</b> — your receipts are saved.', { w: 268, cls: 'apm-a-info hidden' }) +
      fig(Uq('mia'), 696, 296, 'Mia', 'uses Tally', 'amber') +
      I(Uq('say'), 384, 300, '', { w: 290, cls: 'apm-a-bub amber hidden' }) +
      moral(Uq('moral'), 'Confidence decides the UI: fill, suggest or ask — and always allow a fix'),
    steps: [
      { line: uxAt('- Say what it can', '- Label AI'), say: 'Tally reads receipts and guesses a category. First, <b>set expectations</b>: say what the AI does, and what it can’t.', run: function (a) {
        uxRows(a, ['q', 'q', 'q'], -1);
        uxSide(a, '<div class="hd">Set expectations</div>' + li('Say what it does: <b>reads printed receipts</b>') + li('Say its limits up front: <b>no handwriting yet</b>') +
          li('Label AI output, so people know to check it') + li('Over-promising makes every miss feel like a bug', 'apm-a-no'), 'blue');
        uxSay(a, 'So it won’t read my handwritten ones. Good to know.', null); uxPaint(a, PH + ' info side' + ' mia say');
      }, wait: 3800 },
      { line: uxAt('# Match the action'), say: 'Every guess comes with a <b>confidence</b>. Split it into three bands, each with its own UI action.', run: function (a) {
        uxRows(a, ['q', 'q', 'q'], -1);
        uxSide(a, '<div class="hd">Confidence → action</div>' + uxScale() +
          li('<b>high</b> → fill it in, offer Undo', 'green') + li('<b>medium</b> → suggest, user picks', 'blue') + li('<b>low</b> → ask, don’t guess', 'red'), 'purple');
        uxPaint(a, PH + ' info side');
      }, wait: 4000 },
      { line: uxAt('- Set the bands'), say: 'Where do the cut-offs come from? From <b>test data</b>: how often is each band actually right?', run: function (a) {
        uxRows(a, ['q', 'q', 'q'], -1);
        uxSide(a, '<div class="hd">Test set · ' + sum(UX_TEST.map(function (t) { return t[1]; })) + ' labelled receipts</div><table class="apm-a-tbl"><tr><th>band</th><th class="apm-a-n">items</th><th class="apm-a-n">right</th><th class="apm-a-n">accuracy</th></tr>' +
          UX_TEST.map(function (t, k) { return '<tr><td>' + t[0] + '</td><td class="apm-a-n">' + t[1] + '</td><td class="apm-a-n">' + t[2] + '</td><td class="apm-a-n">' + UX_ACC[k] + '%</td></tr>'; }).join('') + '</table>' +
          li('High is right ' + UX_ACC[0] + '% of the time → safe to auto-fill. Low is a coin flip (' + UX_ACC[2] + '%) → ask.', 'apm-a-hi'), 'purple');
        uxPaint(a, PH + ' info side');
      }, wait: 4400 },
      { line: uxAt('- High:'), say: 'Kyoto Taxi: confidence ' + UX_R[0][3].toFixed(2) + ' → <b>high</b>. Fill in “' + UX_R[0][2] + '” — with a visible Undo.', run: function (a) {
        uxRows(a, ['hi', 'q', 'q'], 0);
        uxSide(a, '<div class="hd">High · act, but allow Undo</div>' + uxScale() + li('Saves the user a tap on most receipts') + li('Undo is the safety net for the 2% it gets wrong', 'apm-a-hi'), 'green');
        uxMk(a, 0);
        uxSay(a, 'Taxi → Travel. Right — and I can undo it.', 'hap'); uxPaint(a, PH + ' info side' + ' mia say');
      }, wait: 3800 },
      { line: uxAt('- Medium:'), say: 'Cafe Mori: ' + UX_R[1][3].toFixed(2) + ' → <b>medium</b>. Show the top two choices and let the user pick.', run: function (a) {
        uxRows(a, ['hi', 'mid', 'q'], 1);
        uxSide(a, '<div class="hd">Medium · suggest</div>' + uxScale() + li('Offer the best guess <b>and</b> the runner-up') + li('One tap to confirm — the user stays in control', 'apm-a-hi'), 'blue');
        uxMk(a, 1);
        uxSay(a, 'Meals. One tap.', 'hap'); uxPaint(a, PH + ' info side' + ' mia say');
      }, wait: 3800 },
      { line: uxAt('- Low:'), say: 'Handwritten note: ' + UX_R[2][3].toFixed(2) + ' → <b>low</b>. Don’t show a guess that is wrong half the time — ask.', run: function (a) {
        uxRows(a, ['hi', 'mid', 'lo'], 2);
        uxSide(a, '<div class="hd">Low · ask, don’t guess</div>' + uxScale() + li('A confident wrong answer costs trust') + li('Honest “I couldn’t read this” is better UX', 'apm-a-hi'), 'red');
        uxMk(a, 2);
        uxSay(a, 'Fair enough — I’ll pick it myself.', null); uxPaint(a, PH + ' info side' + ' mia say');
      }, wait: 3800 },
      { line: uxAt('- Words'), say: 'Show confidence in <b>words or levels</b>. Few users can act on “87.3%”; everyone understands “Likely”.', run: function (a) {
        uxRows(a, ['hi', 'mid', 'lo'], 1);
        uxSide(a, '<div class="hd">How to show confidence</div><div class="apm-a-vs"><div class="red"><b>87.3%</b><small>precise-looking, hard to act on</small></div>' +
          '<div class="green"><b>Likely</b><small>plain word + a clear next action</small></div></div>' +
          li('Sometimes the best signal is the UI itself: filled vs suggested vs asked.', 'apm-a-hi'), 'amber');
        uxSay(a, '“Likely” I get. 87.3% means nothing to me.', 'hap'); uxPaint(a, PH + ' info side' + ' mia say');
      }, wait: 3800 },
      { line: uxAt('- Edit in place', '- Show the source', '- A useful fallback'), say: 'Make fixing easy: edit in place, show <b>what it read</b> — and if the AI is down, fall back to manual, not an error page.', run: function (a) {
        uxRows(a, ['src', 'fix', 'lo'], 0);
        uxSide(a, '<div class="hd">Easy to fix · graceful when it fails</div>' + li('✎ Edit right where the value is') + li('Show the source (“read: TAXI … ¥3,200”) so users can check') +
          li('AI service down? The app still works by hand', 'apm-a-yes') + li('“Error 503” with no way forward', 'apm-a-no'), 'green');
        uxSay(a, 'It still works while the AI is resting.', 'hap'); uxPaint(a, 'phone r0 r1 r2 down side' + ' mia say');
      }, wait: 4200 },
      { line: uxAt('- Undo, edits'), say: 'Every Undo, edit and pick is a free <b>label</b>: ' + UX_SIGN + ' signals this week to improve the model.', run: function (a) {
        uxRows(a, ['hi', 'fix', 'lo'], -1);
        uxSide(a, '<div class="hd">This week’s signals</div>' + UX_SIG.map(function (s, k) { return bar(s[0], pct(s[1], UX_SIGN), s[1], ['red', 'amber', 'blue'][k]); }).join('') +
          li('= <b>' + UX_SIGN + '</b> new labels — log them with the model version (next: data flywheels)', 'apm-a-hi'), 'purple');
        uxSay(a, 'Fixing it took two seconds.', 'hap'); uxPaint(a, PH + ' info side moral' + ' mia say');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ai-pm-role': {
      facts: [
        ['Probabilistic output', 'an AI feature can answer the same input differently; quality is a rate (“right 86% of the time”), not a yes/no'],
        ['Definition of good', 'a written rubric plus labelled examples (good / vague / wrong) that the whole team grades against'],
        ['Error costs', 'each kind of mistake (false alarm, miss, harmful output) has a different business cost; the PM makes those costs explicit'],
        ['Diminishing returns', 'quality often rises fast, then slowly; agree on “good enough to launch” before you start'],
        ['Never done', 'models, data and user behaviour drift, so AI features need ongoing measurement and improvement']
      ],
      pitfalls: [
        'Writing “the AI should be accurate” in a spec — without examples or a target, nobody can test it.',
        'Treating one great demo as proof; demos hide the 1-in-5 bad answer.',
        'Leaving error handling to engineering at the end, instead of designing it from day one.',
        'Owning the model choice alone — ML, engineering, design and legal each see different risks.'
      ],
      uses: [
        'Kick-off: write 20–50 example inputs with “good” answers before any build starts.',
        'Spec review: add an “errors” section — each error type, its cost, and how the UI handles it.',
        'Weekly: look at a sample of real outputs with the team, not just the dashboard number.'
      ],
      interview: [
        { q: 'How is managing an AI feature different from a normal feature?', a: 'Output is probabilistic, so “done” is a quality target over many cases; I define good with examples, price each error type, plan the data and design the UI for when it is wrong — and keep improving after launch.' },
        { q: 'Engineering says the model is “90% accurate”. What do you ask?', a: '90% on what data, by whose definition of correct? What are the 10% — cheap or costly errors? How does the user notice and fix them?' }
      ]
    },
    'is-ai-right': {
      facts: [
        ['Baseline', 'the simplest non-AI solution (rules, search, a template, a form); AI must beat it clearly to be worth its cost and risk'],
        ['Error tolerance', 'how much harm a wrong answer causes, and whether a person catches it before it matters'],
        ['Expected error cost', 'error rate × cost per error × volume; compare it for the baseline and the AI version'],
        ['Human in the loop', 'a person reviews AI output before it takes effect; it turns “wrong and trusted” into “wrong but caught”'],
        ['Different angle', 'the applied-ai track’s “Framing an AI Use Case” covers inputs, outputs and value; this lesson is about when NOT to use AI']
      ],
      pitfalls: [
        'Starting from “we need AI” instead of from a user problem.',
        'Comparing AI with doing nothing, instead of with a simple baseline.',
        'Looking only at accuracy: 97% sounds great until each 3% error costs $40.',
        'Forgetting running costs, latency and maintenance in the comparison.'
      ],
      uses: [
        'A one-page “AI or not?” check for every new idea: the four questions plus a cost-of-errors table.',
        'Keeping the rules-based baseline as a fallback when the AI is unsure or unavailable.',
        'Mixing: rules decide the exact answer, AI explains it or drafts the message.'
      ],
      interview: [
        { q: 'Your CEO wants AI to calculate customer refunds. What do you say?', a: 'Refunds follow a written policy and errors pay out real money, so rules are more accurate and cheaper. I’d suggest AI for explaining the refund or drafting the reply, with a person checking.' },
        { q: 'How do you decide whether an AI feature is worth building?', a: 'Fuzzy pattern? Can we tolerate errors (or catch them)? Do we have data? Does it beat a simple baseline once error costs are counted? If any answer is no, I start with the simpler tool.' }
      ]
    },
    'uncertain-ux': {
      facts: [
        ['Confidence bands', 'map a model score to a few levels (e.g. high / medium / low), each with its own UI action'],
        ['Calibration', 'whether a score means what it says: items scored around 0.9 should be right about 90% of the time; check it on test data'],
        ['Graceful degradation', 'when the AI is unsure or down, the product still works (manual entry, simpler rules) instead of failing'],
        ['Explainability in UI', 'showing what the AI used (text it read, source documents) so users can verify quickly'],
        ['Implicit feedback', 'undo, edits, picks and ignores are signals of quality that users give without extra effort']
      ],
      pitfalls: [
        'Showing raw scores like “87.3%” that users cannot act on.',
        'Auto-applying every guess, even low-confidence ones, with no Undo.',
        'Hiding that content is AI-generated, so users don’t know to check it.',
        'Choosing thresholds by gut feel instead of from labelled test data.'
      ],
      uses: [
        'Email or chat: auto-complete only when very confident, otherwise show 2–3 suggestions.',
        'Document extraction: auto-fill confident fields, highlight uncertain ones for review.',
        'Search and Q&A: show sources next to every AI answer.'
      ],
      interview: [
        { q: 'How would you show AI confidence to users?', a: 'Usually not as a number. I’d use bands tied to actions — fill in with Undo, suggest options, or ask — with thresholds set from test data, plus clear labels and easy edits.' },
        { q: 'Our model is wrong 10% of the time. Can we still ship?', a: 'Maybe, if the 10% is cheap and visible: route low-confidence cases to the user, make fixes one click, add a fallback, and measure how often users correct it.' }
      ]
    }
  });
})();
