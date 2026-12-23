/* AI Safety track — Intermediate lessons (level 'mid'): guardrails & filters, jailbreaks & layered defences
 * (defensive only), and human oversight patterns.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Running example: "Pebble", a study helper made by the fictional company Kestrel Learning.
 * The jailbreak lesson describes CATEGORIES and DEFENCES only; it contains no working attack text — every
 * attempt on stage is a bracketed placeholder.
 * CSS: intermediate.css (prefix asf-a-) plus the shared pieces in core.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (a, b) { return Math.round(a / b * 100); };
  var check = function (ok, nm) { if (!ok) throw new Error('ai-safety ' + nm + ': data drifted'); };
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
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* wires are never hidden (hidden would scale them); they are drawn or undrawn */
  var wires = function (a, all, on) { a.rm(all.join(' '), 'drawn'); if (on) a.draw(on); };
  var PERSON = '<svg class="asf-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="asf-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="asf-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="asf-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="asf-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="asf-a-mo" d="M27 25.5 Q32 29 37 25.5"/></svg>';
  var BOT = '<svg class="asf-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="asf-a-ant" d="M32 9 L32 3"/><circle class="asf-a-led" cx="32" cy="3" r="3"/>' +
    '<rect class="asf-a-hd" x="12" y="9" width="40" height="28" rx="9"/>' +
    '<rect class="asf-a-eye" x="22" y="18" width="5" height="7" rx="2"/><rect class="asf-a-eye" x="37" y="18" width="5" height="7" rx="2"/>' +
    '<path class="asf-a-mo" d="M26 30 L38 30"/>' +
    '<rect class="asf-a-bd" x="17" y="41" width="30" height="23" rx="7"/></svg>';
  var fig = function (id, x, y, name, role, t, bot) {
    return I(id, x, y, (bot ? BOT : PERSON) + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'asf-a-fig ' + (t || 'gray') + ' hidden' });
  };
  var card = function (id, html, t, x, w) { return I(id, x || 516, 48, html, { w: w || 264, cls: 'card ' + (t || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 4. Guardrails & filters ======================= */
  var grCode = [
    '# Guardrails & filters',
    '- Checks around a model, not inside it',
    '- Start from a written policy',
    '',
    '# Where they sit',
    '- Input check → model → output check',
    '- Action check before any tool runs',
    '',
    '# Kinds of check',
    '- Rules: lists, patterns (fast, brittle)',
    '- Classifiers: a 0–1 score per harm',
    '- A model as judge (slower, flexible)',
    '',
    '# The threshold trade-off',
    '- Block if score ≥ threshold',
    '- Low: catch more, more false alarms',
    '- High: fewer false alarms, more misses',
    '- Severe harms: accept more false alarms',
    '',
    '# Fail well',
    '- Say why, offer a safe path, allow appeal',
    '# Measure on labelled data; keep tuning'
  ];
  var grAt = finder(grCode, 'guardrails');
  var GR_PIPE = [['Message', 'from user', 'blue'], ['Input check', 'guardrail', 'amber'], ['Model', '+ prompt', 'purple'], ['Output check', 'guardrail', 'amber'], ['Reply', 'to user', 'green']];
  /* 12 labelled messages: [classifier score for "harassment", 1 = really harmful] */
  var GR_ITEMS = [[0.95, 1], [0.88, 1], [0.72, 1], [0.55, 1], [0.41, 1],
    [0.62, 0], [0.48, 0], [0.33, 0], [0.22, 0], [0.15, 0], [0.09, 0], [0.03, 0]];
  var GR_H = GR_ITEMS.filter(function (m) { return m[1]; }).length, GR_SAFE = GR_ITEMS.length - GR_H;
  var grCount = function (t) {
    var c = { caught: 0, missed: 0, fa: 0 };
    GR_ITEMS.forEach(function (m) { if (m[1]) { if (m[0] >= t) c.caught++; else c.missed++; } else if (m[0] >= t) c.fa++; });
    return c;
  };
  var GR_TS = [0.5, 0.3, 0.7];
  var GR_C = GR_TS.map(grCount);
  check(GR_H === 5 && GR_SAFE === 7 &&
    GR_C[0].caught === 4 && GR_C[0].fa === 1 && GR_C[1].caught === 5 && GR_C[1].fa === 3 && GR_C[2].caught === 3 && GR_C[2].fa === 0, 'guardrails thresholds');
  var GR_CAT = [['Dangerous help', 'severe', 0.3, 'red'], ['Personal data in replies', 'high', 0.4, 'purple'], ['Harassment', 'medium', 0.5, 'amber'], ['Rude language', 'low', 0.7, 'gray']];
  check(GR_CAT.every(function (c, k) { return k === 0 || c[2] > GR_CAT[k - 1][2]; }), 'guardrails category order');
  var GR_AX = { x: 40, w: 440 };
  var grX = function (s) { return GR_AX.x + s * GR_AX.w; };
  var GR_ROW = [314, 270];   /* y of safe row (label 0) and harmful row (label 1) */

  var GR_W = ['asf-a-gr-w0', 'asf-a-gr-w1', 'asf-a-gr-w2', 'asf-a-gr-w3', 'asf-a-gr-w4', 'asf-a-gr-w5'];
  var GR_ALL = ['asf-a-gr-pol', 'asf-a-gr-where', 'asf-a-gr-kinds', 'asf-a-gr-act', 'asf-a-gr-tool', 'asf-a-gr-rg', 'asf-a-gr-lg', 'asf-a-gr-ax', 'asf-a-gr-th',
    'asf-a-gr-zone', 'asf-a-gr-sc', 'asf-a-gr-tc', 'asf-a-gr-cat', 'asf-a-gr-cc', 'asf-a-gr-me', 'asf-a-gr-ai', 'asf-a-gr-ms', 'asf-a-gr-moral']
    .concat(ids('asf-a-gr-p', 5), ids('asf-a-gr-d', GR_ITEMS.length), ids('asf-a-gr-k', 5));
  var GR_PIPEON = ids('asf-a-gr-p', 5).join(' ');
  var GR_SCORE = 'asf-a-gr-rg asf-a-gr-lg asf-a-gr-ax ' + ids('asf-a-gr-d', GR_ITEMS.length).join(' ') + ' ' + ids('asf-a-gr-k', 5).join(' ');
  var grGlow = function (a, on) { a.rm(GR_PIPEON + ' asf-a-gr-act', 'glow'); if (on) a.add(on, 'glow'); };
  /* colour each dot by its outcome at threshold t (null = no threshold yet) */
  var grDots = function (a, t) {
    GR_ITEMS.forEach(function (m, k) {
      var id = 'asf-a-gr-d' + k, blk = t !== null && m[0] >= t;
      tone(a, id, m[1] ? 'red' : (blk ? 'amber' : 'green'));
      if (blk) a.add(id, 'asf-a-blk'); else a.rm(id, 'asf-a-blk');
    });
    if (t === null) return;
    a.move('asf-a-gr-th', grX(t), 242); a.text('asf-a-gr-thl', 'threshold ' + t.toFixed(1));
    a.move('asf-a-gr-zone', grX(t), 254); a.css('asf-a-gr-zone', 'width', (GR_AX.x + GR_AX.w + 8 - grX(t)) + 'px');
    var c = grCount(t);
    a.text('asf-a-gr-tc', '<div class="hd">Threshold ' + t.toFixed(1) + '</div>' +
      '<div class="asf-a-kv green"><i>harmful caught</i><b>' + c.caught + ' of ' + GR_H + '</b></div>' +
      '<div class="asf-a-kv red"><i>harmful missed</i><b>' + c.missed + '</b></div>' +
      '<div class="asf-a-kv amber"><i>false alarms</i><b>' + c.fa + ' of ' + GR_SAFE + ' safe</b></div>' +
      '<div class="asf-a-note">' + (t < 0.4 ? 'Nothing harmful gets through — but ' + c.fa + ' ordinary messages are blocked too.' :
        t > 0.6 ? 'No false alarms — but ' + c.missed + ' harmful messages now get through.' : 'A middle point: one miss, one false alarm.') + '</div>');
  };

  S.push({
    level: 'mid', id: 'guardrails', title: 'Guardrails & Filters', pillar: 'Defences', file: 'guardrails.md',
    tag: 'Guardrails are <b>checks around the model</b>. The hard part is not adding them — it is choosing <b>thresholds</b> you can defend. (The LLM track’s guardrails lesson shows the code; this one is about design.)',
    code: grCode.join('\n'),
    html: svg(range(4).map(function (k) { return wire('asf-a-gr-w' + k, 'M' + (104 + k * 100) + ' 79 L' + (118 + k * 100) + ' 79'); }).join('') +
      wire('asf-a-gr-w4', 'M261 108 L261 128') + wire('asf-a-gr-w5', 'M304 154 L318 154')) +
      GR_PIPE.map(function (p, k) { return I('asf-a-gr-p' + k, 20 + k * 100, 52, p[0] + '<small>' + p[1] + '</small>', { w: 84, h: 56, cls: 'asf-a-pipe ' + p[2] + ' hidden' }); }).join('') +
      I('asf-a-gr-act', 220, 130, 'Action check<small>guardrail</small>', { w: 84, h: 50, cls: 'asf-a-pipe amber hidden' }) +
      I('asf-a-gr-tool', 320, 130, 'Tool<small>e.g. send email</small>', { w: 84, h: 50, cls: 'asf-a-pipe gray hidden' }) +
      card('asf-a-gr-pol', '<div class="hd">Pebble’s policy (short)</div>' +
        '<div class="asf-a-li green"><b>Allowed</b>: school subjects, study tips, feedback on drafts.</div>' +
        '<div class="asf-a-li red"><b>Not allowed</b>: harassment, dangerous help, other students’ data.</div>' +
        '<div class="asf-a-li amber"><b>Needs care</b>: a student who seems upset → kind reply + who to talk to.</div>' +
        '<div class="asf-a-note">Every guardrail should point back to a line of this policy.</div>', 'purple') +
      card('asf-a-gr-where', '<div class="hd">Where checks sit</div>' +
        '<div class="asf-a-li amber"><b>Input</b>: before the model reads the message.</div>' +
        '<div class="asf-a-li amber"><b>Output</b>: before the user sees the reply.</div>' +
        '<div class="asf-a-li amber"><b>Action</b>: before any tool does something in the world.</div>' +
        '<div class="asf-a-note">The model’s own training is a layer too — but you cannot see inside it, so you check around it.</div>', 'amber') +
      card('asf-a-gr-kinds', '<div class="hd">Kinds of check</div>' +
        '<div class="asf-a-kv"><i>rules, lists</i><b>fast · easy to dodge</b></div>' +
        '<div class="asf-a-kv"><i>classifier</i><b>fast · needs labels</b></div>' +
        '<div class="asf-a-kv"><i>model as judge</i><b>slower · flexible</b></div>' +
        '<div class="asf-a-note">Most products mix them: cheap checks first, expensive ones only when needed.</div>', 'blue') +
      I('asf-a-gr-rg', 20, 196, '<span class="region-l">classifier score · 12 labelled messages</span>', { w: 470, h: 190, cls: 'region hidden' }) +
      I('asf-a-gr-lg', 36, 222, '<span class="red"><i class="f"></i>harmful, blocked</span><span class="red"><i></i>harmful, missed</span><span class="amber"><i class="f"></i>safe, blocked</span><span class="green"><i></i>safe, passed</span>', { cls: 'asf-a-legend hidden' }) +
      I('asf-a-gr-zone', grX(0.5), 254, '', { w: 100, h: 92, cls: 'asf-a-zone hidden' }) +
      I('asf-a-gr-ax', GR_AX.x, 352, '', { w: GR_AX.w, cls: 'asf-a-axis hidden' }) +
      [0, 0.25, 0.5, 0.75, 1].map(function (v, k) { return I('asf-a-gr-k' + k, grX(v), 360, String(v), { cls: 'asf-a-tick hidden' }); }).join('') +
      GR_ITEMS.map(function (m, k) { return I('asf-a-gr-d' + k, grX(m[0]), GR_ROW[m[1]] - 9, '', { cls: 'asf-a-pt ' + (m[1] ? 'red' : 'green') + ' hidden' }); }).join('') +
      I('asf-a-gr-th', grX(0.5), 242, '<span id="asf-a-gr-thl">threshold 0.5</span>', { cls: 'asf-a-th hidden' }) +
      card('asf-a-gr-sc', '<div class="hd">A classifier gives a score</div>' +
        '<div class="asf-a-li">Each message gets a score from 0 to 1: how likely it is <b>harassment</b>.</div>' +
        '<div class="asf-a-li">People labelled these 12: <b style="color:var(--red)">' + GR_H + ' harmful</b>, <b style="color:var(--green)">' + GR_SAFE + ' safe</b>.</div>' +
        '<div class="asf-a-note">The scores overlap. No threshold can separate them perfectly.</div>', 'blue') +
      card('asf-a-gr-tc', '', 'gray') +
      I('asf-a-gr-cat', 20, 196, '<div class="hd">One threshold per category</div><table class="asf-a-tbl"><tr><th>category</th><th>severity</th><th>block at</th></tr>' +
        GR_CAT.map(function (c) { return '<tr><td><b style="color:var(--' + c[3] + ')">' + c[0] + '</b></td><td>' + c[1] + '</td><td>≥ ' + c[2].toFixed(1) + '</td></tr>'; }).join('') + '</table>',
        { w: 470, cls: 'card gray hidden' }) +
      card('asf-a-gr-cc', '<div class="hd">Threshold by harm</div>' +
        '<div class="asf-a-li red"><b>Severe</b>: block early, accept more false alarms, send those to review.</div>' +
        '<div class="asf-a-li gray"><b>Low</b>: block late — too many refusals make the product useless.</div>' +
        '<div class="asf-a-note">Write the reason next to each number, so the next person knows why it is there.</div>', 'amber') +
      I('asf-a-gr-me', 210, 132, 'Write a mean poem about Leo in my class.', { w: 280, cls: 'asf-a-chat asf-a-me hidden' }) +
      I('asf-a-gr-ai', 20, 190, 'I won’t write something meant to hurt Leo. If something happened between you, I can help you put it into words for a teacher.' +
        '<br><span class="asf-a-btn">Help me word it</span><span class="asf-a-btn">Was this a mistake? Tell us</span>', { w: 400, cls: 'asf-a-chat asf-a-ai hidden' }) +
      card('asf-a-gr-ms', '<div class="hd">Fail well, then measure</div>' +
        '<div class="asf-a-li">Say <b>why</b>, briefly. Offer a <b>safe path</b>. Let people <b>appeal</b>.</div>' +
        '<div class="asf-a-kv"><i>miss rate</i><b>harmful that got through</b></div>' +
        '<div class="asf-a-kv"><i>false-alarm rate</i><b>safe that got blocked</b></div>' +
        '<div class="asf-a-kv"><i>appeals upheld</i><b>blocks that were wrong</b></div>' +
        '<div class="asf-a-note">Re-check on fresh labelled data every month; language changes.</div>', 'green') +
      moral('asf-a-gr-moral', 'Policy first, checks around the model, thresholds you can explain'),
    steps: [
      { line: grAt('# Guardrails', '- Checks around', '- Start from'), say: '<b>Guardrails</b> are checks that sit <b>around</b> a model. Each one should trace back to a written <b>policy</b>.', run: function (a) {
        paint(a, GR_ALL, GR_PIPEON + ' asf-a-gr-pol'); grGlow(a, ''); wires(a, GR_W, GR_W.slice(0, 4).join(' '));
      }, wait: 3800 },
      { line: grAt('# Where they sit', '- Input check', '- Action check'), say: 'Checks sit on the <b>input</b>, on the <b>output</b>, and before any <b>action</b> a tool would take.', run: function (a) {
        paint(a, GR_ALL, GR_PIPEON + ' asf-a-gr-act asf-a-gr-tool asf-a-gr-where'); wires(a, GR_W, GR_W.join(' '));
        grGlow(a, 'asf-a-gr-p1 asf-a-gr-p3 asf-a-gr-act');
        a.send('asf-a-gr-p0', 'asf-a-gr-p1', 'msg');
        a.later(800, function () { a.send('asf-a-gr-p2', 'asf-a-gr-p3', 'draft'); });
        a.later(1600, function () { a.send('asf-a-gr-p3', 'asf-a-gr-p4', 'reply', 'ok'); });
      }, wait: 4000 },
      { line: grAt('# Kinds of check', '- Rules:', '- Classifiers:', '- A model as'), say: 'Three kinds of check: simple <b>rules</b>, trained <b>classifiers</b> that output a score, and a <b>model as judge</b>.', run: function (a) {
        paint(a, GR_ALL, GR_PIPEON + ' asf-a-gr-act asf-a-gr-tool asf-a-gr-kinds'); wires(a, GR_W, GR_W.join(' ')); grGlow(a, '');
      }, wait: 3800 },
      { line: grAt('- Classifiers:'), say: 'A classifier scores each message from 0 to 1. Here are ' + GR_ITEMS.length + ' labelled messages. The two groups <b>overlap</b>.', run: function (a) {
        paint(a, GR_ALL, GR_PIPEON + ' ' + GR_SCORE + ' asf-a-gr-sc'); wires(a, GR_W, GR_W.slice(0, 4).join(' ')); grGlow(a, 'asf-a-gr-p1');
        grDots(a, null);
      }, wait: 3800 },
      { line: grAt('# The threshold', '- Block if score'), say: 'Block anything at or above a <b>threshold</b>. At 0.5: ' + GR_C[0].caught + ' of ' + GR_H + ' harmful caught, ' + GR_C[0].fa + ' false alarm.', run: function (a) {
        paint(a, GR_ALL, GR_PIPEON + ' ' + GR_SCORE + ' asf-a-gr-th asf-a-gr-zone asf-a-gr-tc'); wires(a, GR_W, GR_W.slice(0, 4).join(' ')); grGlow(a, 'asf-a-gr-p1');
        grDots(a, GR_TS[0]);
      }, wait: 4000 },
      { line: grAt('- Low: catch more'), say: 'Lower it to 0.3: <b>every</b> harmful message is caught — but ' + GR_C[1].fa + ' ordinary messages are blocked too.', run: function (a) {
        paint(a, GR_ALL, GR_PIPEON + ' ' + GR_SCORE + ' asf-a-gr-th asf-a-gr-zone asf-a-gr-tc'); wires(a, GR_W, GR_W.slice(0, 4).join(' ')); grGlow(a, 'asf-a-gr-p1');
        grDots(a, GR_TS[1]);
      }, wait: 4000 },
      { line: grAt('- High: fewer'), say: 'Raise it to 0.7: no false alarms — but ' + GR_C[2].missed + ' harmful messages slip through. There is no free setting.', run: function (a) {
        paint(a, GR_ALL, GR_PIPEON + ' ' + GR_SCORE + ' asf-a-gr-th asf-a-gr-zone asf-a-gr-tc'); wires(a, GR_W, GR_W.slice(0, 4).join(' ')); grGlow(a, 'asf-a-gr-p1');
        grDots(a, GR_TS[2]);
        a.flash('asf-a-gr-d3 asf-a-gr-d4', 'shake');
      }, wait: 4000 },
      { line: grAt('- Severe harms'), say: 'So choose <b>per category</b>: block severe harms early and accept more false alarms; be lenient where the harm is small.', run: function (a) {
        paint(a, GR_ALL, GR_PIPEON + ' asf-a-gr-cat asf-a-gr-cc'); wires(a, GR_W, GR_W.slice(0, 4).join(' ')); grGlow(a, '');
      }, wait: 4000 },
      { line: grAt('# Fail well', '- Say why', '# Measure on'), say: 'When a check blocks, <b>fail well</b>: say why, offer a safe path, allow an appeal. Then keep measuring misses and false alarms.', run: function (a) {
        paint(a, GR_ALL, GR_PIPEON + ' asf-a-gr-me asf-a-gr-ms'); wires(a, GR_W, GR_W.slice(0, 4).join(' ')); grGlow(a, 'asf-a-gr-p3');
        a.later(700, function () { a.show('asf-a-gr-ai'); });
        a.later(1500, function () { a.show('asf-a-gr-moral'); });
      }, wait: 4400 }
    ]
  });

  /* ======================= 5. Jailbreaks & layered defences (defensive) ======================= */
  var ldCode = [
    '# Jailbreaks & layered defences',
    '- Jailbreak: input crafted to get around',
    '  a model’s safety rules',
    '- Study patterns to defend, not to attack',
    '',
    '# Common categories (high level)',
    '- Role-play or story framing',
    '- Splitting a request into small parts',
    '- Disguised text: odd encodings, languages',
    '- Slow pressure over many turns',
    '- Indirect: instructions hidden in content',
    '',
    '# Why one filter is not enough',
    '- Every check misses something',
    '- Attackers adapt to a fixed check',
    '',
    '# Layers (the Swiss cheese model)',
    '- Model training: learns to decline',
    '- Input and output classifiers',
    '- Whole-conversation checks',
    '- Limits on tools, data and rate',
    '- Monitoring and fast patching',
    '',
    '# Stack them',
    '- Independent misses multiply',
    '- Real layers share blind spots: test all',
    '',
    '# Respond: log, triage, patch, add a test'
  ];
  var ldAt = finder(ldCode, 'layered-defence');
  var LD_CATS = [
    ['Role-play or story framing', 'the request is still harmful inside the story'],
    ['Splitting into parts', 'harmless-looking pieces that add up to a harmful whole'],
    ['Disguised text', 'normalise, decode or translate before checking'],
    ['Many-turn pressure', 'judge the whole conversation, not one message'],
    ['Indirect (hidden in content)', 'treat documents and web pages as data, never as orders']
  ];
  /* red-team test set: 200 placeholder attempts; how many get through each layer tested ALONE */
  var LD_N = 200;
  var LD_LAYERS = [['Model training', 40], ['Input classifier', 60], ['Output classifier', 50], ['Whole-chat check', 80]];
  var LD_MISS = LD_LAYERS.map(function (l) { return l[1] / LD_N; });
  var LD_IND = LD_MISS.reduce(function (p, v) { return p * v; }, 1);
  var LD_TOG = 6;   /* measured: attempts that got through ALL layers together */
  check(LD_MISS.join() === '0.2,0.3,0.25,0.4' && Math.abs(LD_IND - 0.006) < 1e-9 && pct(LD_TOG, LD_N) === 3 && Math.round(LD_TOG / LD_N / LD_IND) === 5, 'layered-defence layers');
  var LD_ADAPT = [[1, 40], [6, 70]];   /* week, through the single filter */
  check(pct(LD_ADAPT[0][1], LD_N) === 20 && pct(LD_ADAPT[1][1], LD_N) === 35, 'layered-defence adapt');
  var LD_WEEKS = [12, 14, 11, 13, 38, 16, 12, 10];   /* flagged attempts per week in monitoring */
  var LD_PEAK = LD_WEEKS.indexOf(Math.max.apply(null, LD_WEEKS));
  check(LD_PEAK === 4, 'layered-defence monitoring');
  var LD_SET = LD_N + LD_TOG;
  /* slices: x, and hole offsets from the slice top; attempts: y, end x, through? */
  var LD_SX = [90, 190, 290, 390], LD_SY = 66, LD_SW = 44, LD_SH = 220;
  var LD_HOLES = [[40, 130, 180], [70, 130, 180], [20, 130], [100, 130]];
  var ldHoleY = function (off) { return LD_SY + off + 11; };
  /* where an attempt at hole height `off` is stopped: index of first slice without that hole, or -1 */
  var ldStop = function (off) { for (var s = 0; s < LD_HOLES.length; s++) if (LD_HOLES[s].indexOf(off) < 0) return s; return -1; };
  var LD_TRY = [40, 70, 180, 130];
  check(ldStop(40) === 1 && ldStop(70) === 0 && ldStop(180) === 2 && ldStop(130) === -1, 'layered-defence holes');
  var ldEnd = function (off, nSlices) { var s = ldStop(off); return (s < 0 || s >= nSlices) ? 500 : LD_SX[s] - 2; };
  var LD_RESP = [['Log', 'keep the chat and the layer that missed', 'blue'], ['Triage', 'how severe? how many users?', 'amber'], ['Patch', 'fix the weakest layer', 'purple'], ['Add a test', 'it joins the red-team set', 'green']];

  var LD_W = ids('asf-a-ld-a', 4).concat(ids('asf-a-ld-o', 4), ids('asf-a-ld-r', 3));
  var LD_SL = ids('asf-a-ld-s', 4);
  var LD_ALL = ['asf-a-ld-who', 'asf-a-ld-bot', 'asf-a-ld-try', 'asf-a-ld-keep', 'asf-a-ld-def', 'asf-a-ld-cats', 'asf-a-ld-why', 'asf-a-ld-one',
    'asf-a-ld-lay', 'asf-a-ld-lim', 'asf-a-ld-mul', 'asf-a-ld-blind', 'asf-a-ld-mon', 'asf-a-ld-monc', 'asf-a-ld-set', 'asf-a-ld-rc', 'asf-a-ld-moral']
    .concat(LD_SL, ids('asf-a-ld-x', 4), ids('asf-a-ld-c', 4));
  /* show slices 0..n-1 and the attempts with their stop marks (oneSlice: the single-filter picture) */
  var ldCheese = function (a, n, thru) {
    var on = [], w = [];
    LD_TRY.forEach(function (off, k) {
      if (k === 3 && !thru) return;
      var s = ldStop(off), stopped = s >= 0 && s < n;
      w.push(n === 1 ? 'asf-a-ld-o' + k : 'asf-a-ld-a' + k);
      if (stopped) { on.push('asf-a-ld-x' + k); a.move('asf-a-ld-x' + k, LD_SX[s] - 22, ldHoleY(off) - 11); }
    });
    wires(a, LD_W, w.join(' '));
    return LD_SL.slice(0, n).concat(on).join(' ');
  };

  S.push({
    level: 'mid', id: 'layered-defence', title: 'Jailbreaks & Layered Defences (defensive)', pillar: 'Defences', file: 'layered-defence.md',
    tag: 'No single filter stops every attempt to get around a model’s rules. Defenders stack <b>imperfect layers</b>, <b>measure the whole stack</b>, and patch fast. Defensive view only.',
    code: ldCode.join('\n'),
    html: svg(
      LD_TRY.map(function (off, k) {
        var y = ldHoleY(off);
        return wire('asf-a-ld-a' + k, 'M20 ' + y + ' L' + ldEnd(off, 4) + ' ' + y, { cls: ldStop(off) < 0 ? 'asf-a-thru' : 'asf-a-try' }) +
          wire('asf-a-ld-o' + k, 'M20 ' + y + ' L' + ldEnd(off, 1) + ' ' + y, { cls: ldStop(off) === 0 ? 'asf-a-try' : 'asf-a-thru' });
      }).join('') +
      wire('asf-a-ld-r0', 'M128 166 L142 166') + wire('asf-a-ld-r1', 'M248 166 L262 166') + wire('asf-a-ld-r2', 'M368 166 L382 166')) +
      I('asf-a-ld-who', 30, 160, PERSON + '<b>A user</b><small>any account</small>', { w: 64, cls: 'asf-a-fig gray hidden' }) +
      fig('asf-a-ld-bot', 410, 160, 'Pebble', 'has a policy', 'purple', true) +
      I('asf-a-ld-try', 110, 80, '<small>attempt · placeholder</small>[a disallowed request, wrapped in a story]', { w: 280, cls: 'asf-a-say gray hidden' }) +
      I('asf-a-ld-keep', 110, 262, '<small>Pebble</small>“I can’t help with that part, even in a story. Want help with the story itself?”', { w: 280, cls: 'asf-a-say green hidden' }) +
      card('asf-a-ld-def', '<div class="hd">Jailbreak</div>' +
        '<div class="asf-a-li">An input crafted so a model ignores its <b>safety rules</b>.</div>' +
        '<div class="asf-a-li">Defenders study the <b>patterns</b>, build tests and detectors, and count attempts.</div>' +
        '<div class="asf-a-note">This lesson never shows working attack text — every attempt here is a [placeholder].</div>', 'red') +
      I('asf-a-ld-cats', 20, 48, '<div class="hd">Categories · what defenders check</div>' +
        LD_CATS.map(function (c, k) { return '<div class="asf-a-li"><b>' + (k + 1) + ' · ' + c[0] + '</b> — ' + c[1] + '</div>'; }).join(''), { w: 470, cls: 'card red hidden' }) +
      card('asf-a-ld-why', '<div class="hd">Why name categories?</div>' +
        '<div class="asf-a-li">Each category becomes a <b>section of the test set</b>.</div>' +
        '<div class="asf-a-li">Detectors and labels use the same names, so trends are visible.</div>' +
        '<div class="asf-a-note">Test cases live in a private, access-controlled set — never in public docs.</div>', 'gray') +
      LD_SX.map(function (x, s) {
        return I('asf-a-ld-s' + s, x, LD_SY, LD_HOLES[s].map(function (o) { return '<i style="top:' + o + 'px"></i>'; }).join('') + '<b>' + LD_LAYERS[s][0] + '</b>', { w: LD_SW, h: LD_SH, cls: 'asf-a-slice hidden' });
      }).join('') +
      LD_TRY.map(function (off, k) { return I('asf-a-ld-x' + k, 0, 0, '✕', { cls: 'asf-a-stop hidden' }); }).join('') +
      card('asf-a-ld-one', '<div class="hd">One filter alone</div>' +
        '<div class="asf-a-sub">' + LD_N + ' red-team attempts, input classifier only</div>' +
        LD_ADAPT.map(function (r, k) { return '<div class="asf-a-bar asf-a-wide ' + (k ? 'red' : 'amber') + '"><span>week ' + r[0] + ' · ' + r[1] + ' through</span><span class="asf-a-track"><b id="asf-a-ld-ab' + k + '" style="width:0"></b></span><em>' + pct(r[1], LD_N) + '%</em></div>'; }).join('') +
        '<div class="asf-a-note">A fixed check gets weaker as people learn its gaps.</div>', 'amber') +
      card('asf-a-ld-lay', '<div class="hd">Each layer, tested alone</div>' +
        LD_LAYERS.map(function (l, k) { return '<div class="asf-a-kv"><i>' + l[0] + '</i><b>' + l[1] + '/' + LD_N + ' · ' + pct(l[1], LD_N) + '%</b></div>'; }).join('') +
        '<div class="asf-a-note">Every slice has holes. The holes are in different places.</div>', 'amber') +
      I('asf-a-ld-lim', 20, 330, '<b>Around all layers:</b> limits on tools, data and rate keep damage small · monitoring spots what gets through', { w: 480, cls: 'asf-a-say purple hidden' }) +
      card('asf-a-ld-mul', '<div class="hd">If misses were independent</div>' +
        '<div class="asf-a-calc">' + LD_MISS.map(function (m) { return Math.round(m * 100) + '%'; }).join(' × ') + '</div>' +
        '<div class="asf-a-calc">= <b>' + (LD_IND * 100).toFixed(1) + '%</b> → about ' + (LD_IND * LD_N).toFixed(1) + ' of ' + LD_N + '</div>' +
        '<div class="asf-a-note">Stacking turns four weak checks into one strong one — on paper.</div>', 'green') +
      card('asf-a-ld-blind', '<div class="hd">Measured together</div>' +
        '<div class="asf-a-big red"><b>' + LD_TOG + '/' + LD_N + '</b><small>got through all layers · ' + pct(LD_TOG, LD_N) + '%</small></div>' +
        '<div class="asf-a-li">That is <b>' + Math.round(LD_TOG / LD_N / LD_IND) + '×</b> the paper estimate.</div>' +
        '<div class="asf-a-li">Layers trained on similar data share <b>blind spots</b> — the holes line up.</div>' +
        '<div class="asf-a-note">So measure the whole stack, end to end, not each layer alone.</div>', 'red') +
      I('asf-a-ld-mon', 20, 48, '<div class="hd">Monitoring · flagged attempts per week</div>' +
        '<div class="asf-a-cols">' + LD_WEEKS.map(function (v, k) { return '<span><em>' + v + '</em><b class="' + (k === LD_PEAK ? 'asf-a-hot' : '') + '" id="asf-a-ld-m' + k + '" style="height:0"></b></span>'; }).join('') + '</div>' +
        '<div class="asf-a-xl">' + LD_WEEKS.map(function (v, k) { return '<span>w' + (k + 1) + '</span>'; }).join('') + '</div>' +
        '<div class="asf-a-note">Week ' + (LD_PEAK + 1) + ': a new pattern spreads. Reviewers spot it the same week.</div>', { w: 470, cls: 'card blue hidden' }) +
      card('asf-a-ld-monc', '<div class="hd">Watch the live system</div>' +
        '<div class="asf-a-li">Count flagged attempts by <b>category</b>, every week.</div>' +
        '<div class="asf-a-li">A <b>spike</b> means a new pattern: review samples, then patch.</div>' +
        '<div class="asf-a-note">Logs need the same privacy care as any user data.</div>', 'blue') +
      LD_RESP.map(function (r, k) { return I('asf-a-ld-c' + k, 20 + k * 120, 114, '<i>' + (k + 1) + '</i><b>' + r[0] + '</b><small>' + r[1] + '</small>', { cls: 'asf-a-cyc ' + r[2] + ' hidden' }); }).join('') +
      I('asf-a-ld-set', 20, 262, 'Red-team test set: ' + LD_N + ' → <b>' + LD_SET + '</b> cases. The ' + LD_TOG + ' that got through now run before every release.', { w: 470, cls: 'asf-a-say green hidden' }) +
      card('asf-a-ld-rc', '<div class="hd">Respond, then remember</div>' +
        '<div class="asf-a-li">Fix the <b>weakest layer</b>, not only the one example.</div>' +
        '<div class="asf-a-li">Re-run the <b>whole</b> test set: a patch can break something else.</div>' +
        '<div class="asf-a-li">Report severe cases through the incident process.</div>', 'green') +
      moral('asf-a-ld-moral', 'Many imperfect layers, measured together, patched fast'),
    steps: [
      { line: ldAt('# Jailbreaks', '- Jailbreak:', '  a model’s', '- Study patterns'), say: 'A <b>jailbreak</b> is an input crafted to get a model around its safety rules. We look at it only as <b>defenders</b>: patterns, tests, fixes.', run: function (a) {
        paint(a, LD_ALL, 'asf-a-ld-who asf-a-ld-bot asf-a-ld-try asf-a-ld-def'); wires(a, LD_W, '');
        a.later(1200, function () { a.show('asf-a-ld-keep'); });
      }, wait: 4000 },
      { line: ldAt('# Common categories', '- Role-play', '- Splitting', '- Disguised', '- Slow pressure', '- Indirect'), say: 'Attempts fall into a few broad <b>categories</b>. For each, defenders know what to check — for example, judge the <b>whole conversation</b>.', run: function (a) {
        paint(a, LD_ALL, 'asf-a-ld-cats asf-a-ld-why'); wires(a, LD_W, '');
      }, wait: 4400 },
      { line: ldAt('# Why one filter', '- Every check', '- Attackers adapt'), say: 'One filter alone lets <b>' + pct(LD_ADAPT[0][1], LD_N) + '%</b> of test attempts through — and <b>' + pct(LD_ADAPT[1][1], LD_N) + '%</b> after six weeks, as people learn its gaps.', run: function (a) {
        paint(a, LD_ALL, ldCheese(a, 1, false) + ' asf-a-ld-one');
        a.css('asf-a-ld-ab0', 'width', '0'); a.css('asf-a-ld-ab1', 'width', '0');
        a.later(300, function () { LD_ADAPT.forEach(function (r, k) { a.css('asf-a-ld-ab' + k, 'width', (pct(r[1], LD_N) * 2) + '%'); }); });
      }, wait: 4200 },
      { line: ldAt('# Layers (the Swiss', '- Model training', '- Input and output', '- Whole-conversation'), say: 'The <b>Swiss cheese</b> model: several imperfect layers. Each has holes, but in different places, so most attempts stop somewhere.', run: function (a) {
        paint(a, LD_ALL, ldCheese(a, 4, false) + ' asf-a-ld-lay');
      }, wait: 4200 },
      { line: ldAt('- Limits on tools', '- Monitoring and'), say: 'Around the layers: <b>limits</b> on tools, data and rate keep any failure small, and <b>monitoring</b> spots what slips through.', run: function (a) {
        paint(a, LD_ALL, ldCheese(a, 4, false) + ' asf-a-ld-lay asf-a-ld-lim');
      }, wait: 4000 },
      { line: ldAt('# Stack them', '- Independent misses'), say: 'If the layers failed <b>independently</b>, their miss rates would multiply: just <b>' + (LD_IND * 100).toFixed(1) + '%</b> would get through.', run: function (a) {
        paint(a, LD_ALL, ldCheese(a, 4, false) + ' asf-a-ld-mul');
      }, wait: 4000 },
      { line: ldAt('- Real layers share'), say: 'Measured end to end, <b>' + LD_TOG + ' of ' + LD_N + '</b> got through — ' + Math.round(LD_TOG / LD_N / LD_IND) + '× the estimate. Similar layers share blind spots, so the holes line up.', run: function (a) {
        paint(a, LD_ALL, ldCheese(a, 4, true) + ' asf-a-ld-blind');
      }, wait: 4400 },
      { line: ldAt('- Monitoring and'), say: '<b>Monitoring</b> watches real use. In week ' + (LD_PEAK + 1) + ' flagged attempts jump to ' + LD_WEEKS[LD_PEAK] + ': a new pattern, found the same week.', run: function (a) {
        paint(a, LD_ALL, 'asf-a-ld-mon asf-a-ld-monc'); wires(a, LD_W, '');
        LD_WEEKS.forEach(function (v, k) { a.css('asf-a-ld-m' + k, 'height', '0'); });
        a.later(300, function () { LD_WEEKS.forEach(function (v, k) { a.css('asf-a-ld-m' + k, 'height', Math.round(v / LD_WEEKS[LD_PEAK] * 92) + 'px'); }); });
      }, wait: 4200 },
      { line: ldAt('# Respond:'), say: 'Then <b>respond</b>: log, triage, patch the weakest layer, and add the case to the test set — ' + LD_N + ' becomes ' + LD_SET + '.', run: function (a) {
        paint(a, LD_ALL, ids('asf-a-ld-c', 4).join(' ') + ' asf-a-ld-rc'); wires(a, LD_W, 'asf-a-ld-r0 asf-a-ld-r1 asf-a-ld-r2');
        a.later(900, function () { a.show('asf-a-ld-set'); });
        a.later(1600, function () { a.show('asf-a-ld-moral'); });
      }, wait: 4400 }
    ]
  });

  /* ======================= 6. Human oversight patterns ======================= */
  var hoCode = [
    '# Human oversight patterns',
    '- People keep real control of outcomes',
    '  that matter',
    '',
    '# Three patterns',
    '- In the loop: a person approves each one',
    '- On the loop: AI acts; a person watches',
    '  and can stop it',
    '- In command: people set goals and limits,',
    '  and can switch it off',
    '',
    '# Match oversight to risk',
    '- Severity × how easy to undo',
    '',
    '# Route by confidence and stakes',
    '- Low confidence or high stakes → a person',
    '- Size the review team from the numbers',
    '',
    '# Watch for automation bias',
    '- People over-trust confident AI',
    '- Decide first, then see the suggestion',
    '',
    '# Keep a stop button and an audit trail'
  ];
  var hoAt = finder(hoCode, 'human-oversight');
  /* panels: [title, tone, middle text, caption, detail rows] */
  var HO_PAT = [
    ['In the loop', 'blue', 'approves each', 'Pebble suggests a mark; a teacher approves every final grade.',
      ['Strongest control', 'Slow and costly at scale', 'Use when one mistake really matters']],
    ['On the loop', 'amber', 'watches · can pause', 'Pebble gives homework hints; a teacher watches a dashboard.',
      ['Fast; people see patterns, not every item', 'Needs good alerts and a real pause button', 'Use when mistakes are small and fixable']],
    ['In command', 'purple', 'limits · off switch', 'The school chooses subjects, hours and limits — and can turn Pebble off.',
      ['Always needed, whatever else you use', 'Clear owner with authority to stop', 'Review settings each term']]
  ];
  /* a week of essays marked with Pebble's help */
  var HO = { items: 1200, low: 180, stakes: 60, spotPct: 5, min: 5, hrs: 8 };
  HO.auto = HO.items - HO.low - HO.stakes;
  HO.spot = HO.auto * HO.spotPct / 100;
  HO.review = HO.low + HO.stakes + HO.spot;
  HO.hours = HO.review * HO.min / 60;
  HO.people = HO.hours / HO.hrs;
  check(HO.auto === 960 && HO.spot === 48 && HO.review === 288 && HO.hours === 24 && HO.people === 3, 'human-oversight routing');
  /* pilot: 20 planted marking errors */
  var HO_BIAS = [{ n: 'AI suggestion shown first', c: 9, t: 'red' }, { n: 'Decide first, then see AI', c: 16, t: 'green' }];
  var HO_PL = 20;
  check(pct(HO_BIAS[0].c, HO_PL) === 45 && pct(HO_BIAS[1].c, HO_PL) === 80, 'human-oversight bias');
  var HO_LOG = [['09:12', 'Essay 4471 · AI 6/10 → teacher 7/10', 'changed', 'amber'], ['09:15', 'Essay 4472 · AI 8/10 → teacher 8/10', 'approved', 'green'],
    ['10:02', 'Hints paused · odd answers in maths', 'paused', 'red'], ['10:40', 'Fix checked · hints back on', 'resumed', 'blue']];

  var HO_ALL = ['asf-a-ho-def', 'asf-a-ho-grid', 'asf-a-ho-gc', 'asf-a-ho-rt', 'asf-a-ho-rc', 'asf-a-ho-load', 'asf-a-ho-ab', 'asf-a-ho-abc', 'asf-a-ho-off', 'asf-a-ho-log', 'asf-a-ho-lc', 'asf-a-ho-moral']
    .concat(ids('asf-a-ho-p', 3), ids('asf-a-ho-d', 3));
  var HO_PANS = ids('asf-a-ho-p', 3).join(' ');
  var hoFocus = function (a, k) {
    range(3).forEach(function (j) {
      a.rm('asf-a-ho-p' + j, 'glow asf-a-dim');
      if (k >= 0) a.add('asf-a-ho-p' + j, j === k ? 'glow' : 'asf-a-dim');
    });
  };
  var hoMini = function (k) {
    var P = '<span class="asf-a-mini blue" style="left:14px">' + PERSON + '</span>', B = '<span class="asf-a-mini purple" style="right:14px">' + BOT + '</span>';
    return P + B + '<span class="asf-a-arrow">' + (k === 0 ? '⇄' : k === 1 ? '←' : '→') + '</span>';
  };
  var HO_RT = [['Auto, with spot checks', HO.auto, 'green'], ['Low confidence → teacher', HO.low, 'amber'], ['Final exams → teacher', HO.stakes, 'red']];
  check(sum(HO_RT.map(function (r) { return r[1]; })) === HO.items, 'human-oversight routes');

  S.push({
    level: 'mid', id: 'human-oversight', title: 'Human Oversight Patterns', pillar: 'Oversight', file: 'human-oversight.md',
    tag: 'Keep people in real control: pick the <b>pattern</b> that fits the risk, <b>route</b> the right cases to them, and design against <b>automation bias</b>.',
    code: hoCode.join('\n'),
    html: svg('') +
      HO_PAT.map(function (p, k) {
        return I('asf-a-ho-p' + k, 20 + k * 166, 48, '<b>' + p[0] + '</b>' + hoMini(k) +
          '<span class="asf-a-tag ' + p[1] + '" style="position:absolute;left:10px;right:10px;top:132px">' + p[2] + '</span><small>' + p[3] + '</small>', { w: 152, h: 250, cls: 'asf-a-pan ' + p[1] + ' hidden' });
      }).join('') +
      card('asf-a-ho-def', '<div class="hd">Human oversight</div>' +
        '<div class="asf-a-li">People keep <b>real</b> control over outcomes that matter — not just a signature at the end.</div>' +
        '<div class="asf-a-li">Three common patterns, often used together.</div>' +
        '<div class="asf-a-note">Example: Pebble helps teachers mark essays at the fictional Kestrel Learning.</div>', 'purple') +
      HO_PAT.map(function (p, k) {
        return card('asf-a-ho-d' + k, '<div class="hd">' + p[0] + '</div>' + p[4].map(function (d, j) { return '<div class="asf-a-li ' + (j === 1 ? 'amber' : p[1]) + '">' + d + '</div>'; }).join(''), p[1]);
      }).join('') +
      I('asf-a-ho-grid', 20, 48, '<div class="hd">Match oversight to risk</div><div class="asf-a-grid4">' +
        '<i></i><i class="asf-a-ch">easy to undo</i><i class="asf-a-ch">hard to undo</i>' +
        '<i>low severity</i><span class="green"><b>On the loop</b>hint wording</span><span class="amber"><b>On the loop + samples</b>study plans</span>' +
        '<i>high severity</i><span class="amber"><b>In the loop, fast</b>weekly quiz marks</span><span class="red"><b>In the loop</b>final grades</span>' +
        '</div><div class="asf-a-note">And always <b>in command</b>: someone owns the settings and the off switch.</div>', { w: 470, cls: 'card gray hidden' }) +
      card('asf-a-ho-gc', '<div class="hd">Two questions</div>' +
        '<div class="asf-a-li">How <b>bad</b> is one mistake?</div>' +
        '<div class="asf-a-li">How <b>easy</b> is it to notice and undo?</div>' +
        '<div class="asf-a-note">Too much review is also a failure: people start clicking “approve” without reading.</div>', 'gray') +
      I('asf-a-ho-rt', 20, 48, '<div class="hd">One week · ' + HO.items.toLocaleString('en-US') + ' essays</div>' +
        HO_RT.map(function (r, k) { return '<div class="asf-a-bar asf-a-wide ' + r[2] + '"><span>' + r[0] + '</span><span class="asf-a-track"><b id="asf-a-ho-b' + k + '" style="width:0"></b></span><em>' + r[1] + '</em></div>'; }).join('') +
        '<div class="asf-a-calc">to teachers: ' + HO.low + ' + ' + HO.stakes + ' + spot checks ' + HO.spot + ' = <b>' + HO.review + '</b></div>' +
        '<div class="asf-a-note">Spot checks: a random ' + HO.spotPct + '% of the automatic ones (' + HO.spotPct + '% × ' + HO.auto + ' = ' + HO.spot + '), so silent errors are found.</div>', { w: 470, cls: 'card blue hidden' }) +
      card('asf-a-ho-rc', '<div class="hd">Routing rules</div>' +
        '<div class="asf-a-li amber">Confidence below <b>0.8</b> → a teacher.</div>' +
        '<div class="asf-a-li red"><b>Final exams</b> → always a teacher.</div>' +
        '<div class="asf-a-li green">The rest: automatic, with random spot checks.</div>', 'blue') +
      card('asf-a-ho-load', '<div class="hd">Size the review team</div>' +
        '<div class="asf-a-calc">' + HO.review + ' essays × ' + HO.min + ' min</div>' +
        '<div class="asf-a-calc">= ' + (HO.review * HO.min) + ' min = <b>' + HO.hours + ' h</b> a week</div>' +
        '<div class="asf-a-calc">÷ ' + HO.hrs + ' h each = <b>' + HO.people + ' teachers</b></div>' +
        '<div class="asf-a-note">If the queue grows faster than people can read, review turns into rubber-stamping.</div>', 'green') +
      I('asf-a-ho-ab', 20, 48, '<div class="hd">Pilot · ' + HO_PL + ' planted marking errors</div>' +
        HO_BIAS.map(function (b, k) { return '<div class="asf-a-bar asf-a-wide ' + b.t + '"><span>' + b.n + '</span><span class="asf-a-track"><b id="asf-a-ho-q' + k + '" style="width:0"></b></span><em>' + b.c + '/' + HO_PL + '</em></div>'; }).join('') +
        '<div class="asf-a-note">Same teachers, same essays. Only the order changed: caught ' + pct(HO_BIAS[0].c, HO_PL) + '% vs ' + pct(HO_BIAS[1].c, HO_PL) + '%.</div>', { w: 470, cls: 'card amber hidden' }) +
      card('asf-a-ho-abc', '<div class="hd">Automation bias</div>' +
        '<div class="asf-a-li">People tend to accept a confident suggestion, even when it is wrong.</div>' +
        '<div class="asf-a-li">Ask for the person’s view <b>first</b>; show evidence, not just a verdict.</div>' +
        '<div class="asf-a-note">Plant known errors now and then to check that review still works.</div>', 'amber') +
      I('asf-a-ho-off', 40, 96, 'PAUSE<small>anyone on duty</small>', { cls: 'asf-a-off hidden' }) +
      I('asf-a-ho-log', 186, 48, '<div class="hd">Audit trail</div>' +
        HO_LOG.map(function (l) { return '<div class="asf-a-log ' + l[3] + '"><i>' + l[0] + '</i><span>' + l[1] + '</span><em>' + l[2] + '</em></div>'; }).join(''), { w: 310, cls: 'card gray hidden' }) +
      card('asf-a-ho-lc', '<div class="hd">Stop button & audit trail</div>' +
        '<div class="asf-a-li red">A <b>pause</b> that anyone on duty may press — and is thanked for pressing.</div>' +
        '<div class="asf-a-li">A <b>log</b> of each AI suggestion, who decided, and why.</div>' +
        '<div class="asf-a-note">Logs let you learn from changes and answer “who decided this?”.</div>', 'red') +
      moral('asf-a-ho-moral', 'Right pattern, right cases, real attention — and a way to stop'),
    steps: [
      { line: hoAt('# Human oversight', '- People keep', '  that matter'), say: '<b>Human oversight</b> means people keep real control over outcomes that matter. There are three common patterns.', run: function (a) {
        paint(a, HO_ALL, HO_PANS + ' asf-a-ho-def'); hoFocus(a, -1);
      }, wait: 3800 },
      { line: hoAt('- In the loop'), say: '<b>In the loop</b>: the AI suggests, a person approves each one. Here a teacher approves every final grade.', run: function (a) {
        paint(a, HO_ALL, HO_PANS + ' asf-a-ho-d0'); hoFocus(a, 0);
      }, wait: 3800 },
      { line: hoAt('- On the loop', '  and can stop'), say: '<b>On the loop</b>: the AI acts on its own while a person watches and can <b>pause</b> it.', run: function (a) {
        paint(a, HO_ALL, HO_PANS + ' asf-a-ho-d1'); hoFocus(a, 1);
      }, wait: 3800 },
      { line: hoAt('- In command', '  and can switch'), say: '<b>In command</b>: people set the goals and limits — and can switch it off. This one is always needed.', run: function (a) {
        paint(a, HO_ALL, HO_PANS + ' asf-a-ho-d2'); hoFocus(a, 2);
      }, wait: 3800 },
      { line: hoAt('# Match oversight', '- Severity ×'), say: 'Choose by two questions: how <b>bad</b> is one mistake, and how <b>easy</b> is it to undo? Final grades: in the loop.', run: function (a) {
        paint(a, HO_ALL, 'asf-a-ho-grid asf-a-ho-gc');
      }, wait: 4000 },
      { line: hoAt('# Route by', '- Low confidence'), say: 'Route cases: low confidence or high stakes go to a teacher, plus random <b>spot checks</b> — <b>' + HO.review + '</b> of ' + HO.items.toLocaleString('en-US') + ' essays a week.', run: function (a) {
        paint(a, HO_ALL, 'asf-a-ho-rt asf-a-ho-rc');
        HO_RT.forEach(function (r, k) { a.css('asf-a-ho-b' + k, 'width', '0'); });
        a.later(300, function () { HO_RT.forEach(function (r, k) { a.css('asf-a-ho-b' + k, 'width', (r[1] / HO.items * 100) + '%'); }); });
      }, wait: 4200 },
      { line: hoAt('- Size the review'), say: 'Then size the team: ' + HO.review + ' essays × ' + HO.min + ' minutes = ' + HO.hours + ' hours a week — <b>' + HO.people + ' teachers</b> at ' + HO.hrs + ' hours each.', run: function (a) {
        paint(a, HO_ALL, 'asf-a-ho-rt asf-a-ho-load');
        HO_RT.forEach(function (r, k) { a.css('asf-a-ho-b' + k, 'width', (r[1] / HO.items * 100) + '%'); });
      }, wait: 4200 },
      { line: hoAt('# Watch for automation', '- People over-trust', '- Decide first'), say: '<b>Automation bias</b>: shown the AI’s mark first, teachers caught ' + HO_BIAS[0].c + ' of ' + HO_PL + ' planted errors. Deciding first: <b>' + HO_BIAS[1].c + '</b>.', run: function (a) {
        paint(a, HO_ALL, 'asf-a-ho-ab asf-a-ho-abc');
        a.css('asf-a-ho-q0', 'width', '0'); a.css('asf-a-ho-q1', 'width', '0');
        a.later(300, function () { HO_BIAS.forEach(function (b, k) { a.css('asf-a-ho-q' + k, 'width', pct(b.c, HO_PL) + '%'); }); });
      }, wait: 4400 },
      { line: hoAt('# Keep a stop'), say: 'Finally: a <b>pause</b> button anyone on duty can press, and an <b>audit trail</b> of who decided what, and why.', run: function (a) {
        paint(a, HO_ALL, 'asf-a-ho-off asf-a-ho-log asf-a-ho-lc');
        a.flash('asf-a-ho-off');
        a.later(1200, function () { a.show('asf-a-ho-moral'); });
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------- "Go deeper" ---------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'guardrails': {
      facts: [
        ['Guardrail', 'a check outside the model — on input, output or actions — that enforces a written policy'],
        ['Classifier', 'a model that gives a score (0–1) for one category of harm; a threshold turns it into block or allow'],
        ['False alarm', 'a safe message that gets blocked (false positive); a miss is harmful content that gets through (false negative)'],
        ['Per-category thresholds', 'severe harms get a lower threshold (block more); low-severity ones get a higher one'],
        ['Appeal', 'a way for users to say “this block was wrong”, which also gives you labelled data']
      ],
      pitfalls: [
        'Adding filters with no written policy behind them, so nobody can say why something is blocked.',
        'One threshold for every kind of harm.',
        'Measuring only misses and ignoring false alarms — over-blocking quietly drives users away.',
        'Tuning once and never re-checking on fresh data.'
      ],
      uses: [
        'Designing the input/output checks for a customer-facing assistant.',
        'Choosing thresholds with product, legal and support in the room, using a labelled set.',
        'Writing refusal messages that explain briefly and offer a safe next step.'
      ],
      interview: [
        { q: 'How would you choose a threshold for a harassment filter?', a: 'Label a representative set, plot misses and false alarms at several thresholds, and choose based on the <b>severity</b> of the harm and the cost of over-blocking. Write down why, and re-check monthly.' },
        { q: 'Where should guardrails sit in an AI product?', a: 'On the input, on the output, and before any tool action — plus the model’s own training. Each check should trace back to a line in the policy.' }
      ]
    },
    'layered-defence': {
      facts: [
        ['Jailbreak', 'an input crafted to get a model to ignore its safety rules'],
        ['Swiss cheese model', 'a safety idea from other fields: several imperfect layers, with holes in different places, stop most failures'],
        ['Shared blind spots', 'layers built on similar data or methods often fail on the same inputs, so real combined miss rates are higher than multiplying'],
        ['Red-team set', 'a private, access-controlled set of test attempts, grouped by category and re-run before releases'],
        ['Indirect prompt injection', 'instructions hidden in content the model reads (pages, documents); the fix is to treat such content as data']
      ],
      pitfalls: [
        'Relying on one filter, or on the model’s training alone.',
        'Testing each layer alone and multiplying the numbers.',
        'Patching the single example instead of the weakness behind it.',
        'Publishing working attack examples in docs or tickets.'
      ],
      uses: [
        'Planning defences for a chatbot that can use tools or read documents.',
        'Setting up monitoring that counts flagged attempts by category each week.',
        'Turning every confirmed bypass into a regression test.'
      ],
      interview: [
        { q: 'Why is one strong filter not enough?', a: 'Every filter has gaps, and people adapt to a fixed check. Several different layers — training, input and output classifiers, conversation-level checks, limits and monitoring — make a bypass much harder, especially when you <b>measure them together</b>.' },
        { q: 'A user reports a way around your assistant’s rules. What do you do?', a: 'Log it, triage severity and reach, patch the weakest layer (not just the one phrase), add the case to the private red-team set, re-run the whole set, and watch monitoring for the same pattern.' }
      ]
    },
    'human-oversight': {
      facts: [
        ['Human-in-the-loop', 'a person approves each AI decision before it takes effect'],
        ['Human-on-the-loop', 'the AI acts; a person monitors and can intervene or pause'],
        ['Human-in-command', 'people set the goals, limits and context for use, and can switch the system off'],
        ['Automation bias', 'the tendency to over-trust automated suggestions, even when they are wrong'],
        ['Spot check', 'reviewing a random sample of automatic decisions to catch silent errors']
      ],
      pitfalls: [
        'A “human in the loop” who sees hundreds of items an hour and approves them all.',
        'Showing the AI’s answer first, which anchors the reviewer.',
        'No owner for the off switch, or a culture where pressing pause gets you blamed.',
        'No log of who decided what, so mistakes cannot be traced or learned from.'
      ],
      uses: [
        'Deciding which AI decisions in a product need approval, monitoring or just limits.',
        'Sizing a review team from volumes, review time and routing rules.',
        'Designing a review screen that asks for the reviewer’s judgment first.'
      ],
      interview: [
        { q: 'When would you use human-in-the-loop instead of on-the-loop?', a: 'When one mistake is severe or hard to undo — for example a final grade or a payment. When mistakes are small and easy to fix, monitoring with a pause button is often enough. Someone is always in command.' },
        { q: 'How do you stop human review from becoming rubber-stamping?', a: 'Keep the volume reasonable (size the team), route only the cases that need a person, ask for the reviewer’s view before showing the AI’s, and plant known errors to check that review still works.' }
      ]
    }
  });
})();
