/* Decision Making track — Intermediate lessons (level 'mid'): the weighted decision matrix,
 * expected value & probabilistic thinking, second-order thinking. Stage is 800 x 450 px; the
 * right-hand panel is a NOTES panel (lang: 'notes'). Each step highlights the note line(s) it
 * illustrates, looked up by text with `at` (it throws if a line is missing, so notes and steps
 * cannot drift apart). Every number on stage is computed from the fixed data below, with checks
 * that throw if it drifts. Every step sets its end state directly (a.later runs immediately while
 * fast-forwarding), so a deep link lands on the same picture as live playback.
 * CSS: intermediate.css (dm2-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="dm2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="dm2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="dm2-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="dm2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="dm2-eye" cx="27" cy="18.5" r="1.8"/><circle class="dm2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="dm2-mo dm2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="dm2-mo dm2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="dm2-mo dm2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b id="' + id + '-n">' + name + '</b><small id="' + id + '-r">' + (role || '') + '</small>',
      { w: 64, cls: 'dm2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'dm2-hap dm2-sad'); if (m) a.add(id, 'dm2-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'dm2-bub dm2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. The Weighted Decision Matrix ======================= */
  var dxCode = [
    '# The Weighted Decision Matrix',
    'Use it when: several options, several criteria',
    'Goal: make trade-offs visible, not automatic',
    '',
    '# 1. Must-haves first',
    '- Drop any option that fails a must-have',
    '- e.g. no data export → out',
    '',
    '# 2. Pick the criteria',
    '- 3–6 criteria that really matter',
    '- Keep them separate (no double counting)',
    '',
    '# 3. Weight before you score',
    '- Weights add up to 100',
    '- Agree weights before looking at options',
    '',
    '# 4. Score each option 1–5',
    '- One criterion at a time, across all options',
    '- Write a short reason for each score',
    '',
    '# 5. Multiply and add',
    '- Total = sum of (weight × score) ÷ 100',
    '- A plain sum can pick a different winner',
    '',
    '# 6. Test the result',
    '- Sensitivity: move 10 points between weights',
    '- If the winner flips, it is a close call',
    '- Gut check: if it feels wrong, what is missing?',
    '(the matrix informs; people still decide)'
  ];
  var dxAt = finder(dxCode, 'decision-matrix');
  /* criteria: label, base weight, sensitivity weight (10 points moved from Cost to Ease of use) */
  var CRIT = [['Cost', 30, 20], ['Ease of use', 25, 35], ['Integrations', 30, 30], ['Support', 15, 15]];
  var OPTS = ['FlowBoard', 'TaskNest', 'PlanPal'];
  /* SC[criterion][option], scores 1..5 */
  var SC = [[4, 5, 2], [3, 4, 5], [5, 2, 4], [3, 4, 5]];
  var W0 = CRIT.map(function (c) { return c[1]; }), W1 = CRIT.map(function (c) { return c[2]; });
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var plain = OPTS.map(function (o, c) { return sum(SC.map(function (row) { return row[c]; })); });
  var total = function (W) { return OPTS.map(function (o, c) { return sum(SC.map(function (row, r) { return W[r] * row[c]; })); }); };
  var argmax = function (xs) { var b = 0; xs.forEach(function (x, k) { if (x > xs[b]) b = k; }); return b; };
  var T0 = total(W0), T1 = total(W1);
  if (sum(W0) !== 100 || sum(W1) !== 100 || plain.join() !== '15,15,16' || T0.join() !== '390,370,380' ||
      T1.join() !== '380,360,410' || argmax(plain) !== 2 || argmax(T0) !== 0 || argmax(T1) !== 2) throw new Error('decision-matrix: data');
  var f2 = function (p) { return (p / 100).toFixed(2); };
  var BARW = 128; /* px for a total of 5.00 */
  var dxWin = function (a, k) {
    OPTS.forEach(function (o, c) { a.rm('dm2-dx-h' + c + ' dm2-dx-t' + c + ' dm2-dx-br' + c, 'dm2-win'); });
    if (k >= 0) a.add('dm2-dx-h' + k + ' dm2-dx-t' + k + ' dm2-dx-br' + k, 'dm2-win');
  };
  var dxWeights = function (a, W, flash) {
    W.forEach(function (w, r) { if (flash && w !== W0[r]) a.set('dm2-dx-w' + r, w); else a.text('dm2-dx-w' + r, w); });
  };
  var dxTotals = function (a, T) {
    T.forEach(function (t, c) {
      a.text('dm2-dx-t' + c, f2(t)); a.text('dm2-dx-bv' + c, f2(t));
      a.css('dm2-dx-b' + c, 'width', Math.round(t / 500 * BARW) + 'px');
    });
    dxWin(a, argmax(T));
  };
  var dxCard = function (a, hd, html, t) { a.show('dm2-dx-card'); a.set('dm2-dx-st', hd); a.text('dm2-dx-tx', html); tone(a, 'dm2-dx-card', t); };
  var cell = function (id, txt, cls) { return '<span id="' + id + '" class="' + (cls || '') + '">' + txt + '</span>'; };
  S.push({
    level: 'mid', id: 'decision-matrix', title: 'The Weighted Decision Matrix', pillar: 'Choosing', file: 'decision-matrix.md',
    tag: 'Compare options on <b>weighted</b> criteria, so the trade-offs are visible, then test whether the winner survives a small change.',
    code: dxCode.join('\n'),
    html:
      I('dm2-dx-opts', 20, 46, OPTS.concat(['QuickList']).map(function (o, k) {
        return '<span class="chip ' + (k === 3 ? 'red' : 'blue') + '" id="dm2-dx-o' + k + '">' + o + '</span>';
      }).join(' ') + ' <span class="dm2-tag red hidden" id="dm2-dx-out">✗ no data export</span>', { w: 520, cls: 'hidden' }) +
      I('dm2-dx-mx', 20, 92,
        '<div class="dm2-mrow dm2-mhead">' + cell('', 'criterion') + cell('', 'weight') +
          OPTS.map(function (o, c) { return cell('dm2-dx-h' + c, o); }).join('') + '</div>' +
        CRIT.map(function (cr, r) {
          return '<div class="dm2-mrow hidden" id="dm2-dx-r' + r + '">' + cell('', cr[0], 'dm2-mname') +
            cell('dm2-dx-w' + r, '', 'dm2-mw') + OPTS.map(function (o, c) { return cell('dm2-dx-s' + r + c, '', 'dm2-ms'); }).join('') + '</div>';
        }).join('') +
        '<div class="dm2-mrow dm2-mtot hidden" id="dm2-dx-ru">' + cell('', 'plain sum', 'dm2-mname') + cell('', '') +
          OPTS.map(function (o, c) { return cell('dm2-dx-u' + c, plain[c]); }).join('') + '</div>' +
        '<div class="dm2-mrow dm2-mtot dm2-mbig hidden" id="dm2-dx-rt">' + cell('', 'weighted', 'dm2-mname') + cell('', '÷ 100') +
          OPTS.map(function (o, c) { return cell('dm2-dx-t' + c, ''); }).join('') + '</div>',
        { w: 520, cls: 'card gray hidden' }) +
      I('dm2-dx-card', 560, 46, '<div class="hd" id="dm2-dx-st">–</div><div class="dm2-tx" id="dm2-dx-tx"></div>', { w: 220, h: 150, cls: 'card blue hidden' }) +
      I('dm2-dx-bars', 560, 212, '<div class="hd">weighted total / 5</div>' + OPTS.map(function (o, c) {
        return '<div class="dm2-brow" id="dm2-dx-br' + c + '"><span>' + o + '</span><i><b id="dm2-dx-b' + c + '"></b></i><em id="dm2-dx-bv' + c + '">–</em></div>';
      }).join('') + '<div class="dm2-flip hidden" id="dm2-dx-flip">winner flips → close call</div>', { w: 220, cls: 'card purple hidden' }) +
      moral('dm2-dx-moral', 'Weights first, then scores; trust the matrix only if the winner survives a nudge'),
    steps: [
      { line: dxAt('# The Weighted Decision Matrix', 'Use it when', 'Goal: make trade-offs'), say: 'Asha’s team must pick a project tool. <b>Four options</b>, many opinions. A matrix makes the trade-offs visible.', run: function (a) {
        a.show('dm2-dx-opts');
        dxCard(a, 'the decision', 'Pick one project-tracking tool for a team of 12.<br><small>4 options · many opinions</small>', 'blue');
      }, wait: 3000 },
      { line: dxAt('- Drop any option', '- e.g. no data export'), say: 'First, <b>must-haves</b>. QuickList cannot export data, so it is out before any scoring.', run: function (a) {
        a.add('dm2-dx-o3', 'dm2-gone'); a.show('dm2-dx-out'); a.flash('dm2-dx-out');
        dxCard(a, 'step 1 · must-haves', 'A must-have is a <b>filter</b>, not a score. Fail it and you are out.', 'red');
      }, wait: 3000 },
      { line: dxAt('- 3–6 criteria', '- Keep them separate'), say: 'Next, pick <b>3–6 criteria</b> that really matter, and keep them separate so nothing is counted twice.', run: function (a) {
        a.show('dm2-dx-mx');
        CRIT.forEach(function (cr, r) { a.later(r * 250, function () { a.show('dm2-dx-r' + r); }); });
        dxCard(a, 'step 2 · criteria', 'Cost, ease of use, integrations, support.<br><small>“price” and “cost” would be one criterion twice</small>', 'blue');
      }, wait: 3000 },
      { line: dxAt('- Weights add up to 100', '- Agree weights before'), say: 'Then <b>weights</b>, adding up to 100, agreed <b>before</b> anyone looks at the options’ scores.', run: function (a) {
        dxWeights(a, W0, false);
        CRIT.forEach(function (cr, r) { a.later(r * 200, function () { a.flash('dm2-dx-w' + r); }); });
        dxCard(a, 'step 3 · weights', CRIT.map(function (c) { return c[1]; }).join(' + ') + ' = <b>' + sum(W0) + '</b><br><small>weights first stops people tuning them to fit a favourite</small>', 'amber');
      }, wait: 3400 },
      { line: dxAt('- One criterion at a time', '- Write a short reason'), say: 'Score each option <b>1–5</b>, one criterion at a time across all options, with a short reason for each.', run: function (a) {
        SC.forEach(function (row, r) {
          a.later(r * 350, function () { row.forEach(function (s, c) { a.text('dm2-dx-s' + r + c, s); }); a.flash('dm2-dx-r' + r); });
        });
        dxCard(a, 'step 4 · scores', 'e.g. Integrations: FlowBoard <b>5</b>, “connects to our chat and repo”.', 'green');
      }, wait: 3400 },
      { line: dxAt('- A plain sum'), say: 'Add the scores <b>without</b> weights and PlanPal leads with ' + plain[2] + '. But that treats Support like Cost.', run: function (a) {
        a.show('dm2-dx-ru'); a.flash('dm2-dx-ru');
        dxCard(a, 'a plain sum', OPTS.map(function (o, c) { return o + ' ' + plain[c]; }).join(' · ') + '<br><small>every criterion counts the same here</small>', 'gray');
      }, wait: 3200 },
      { line: dxAt('# 5. Multiply and add', '- Total = sum of'), say: 'Multiply each score by its weight and add: FlowBoard wins with <b>' + f2(T0[0]) + '</b>, just ahead of PlanPal at ' + f2(T0[2]) + '.', run: function (a) {
        a.show('dm2-dx-rt dm2-dx-bars'); dxWeights(a, W0, false); dxTotals(a, T0); a.flash('dm2-dx-rt');
        dxCard(a, 'step 5 · weighted total', 'FlowBoard: (30×4 + 25×3 + 30×5 + 15×3) ÷ 100 = <b>' + f2(T0[0]) + '</b>', 'purple');
      }, wait: 3600 },
      { line: dxAt('- Sensitivity: move', '- If the winner flips'), say: 'Now a <b>sensitivity</b> test: move 10 points from Cost to Ease of use. PlanPal jumps to ' + f2(T1[2]) + ' and the winner <b>flips</b>.', run: function (a) {
        dxWeights(a, W1, true); dxTotals(a, T1); a.show('dm2-dx-flip'); a.flash('dm2-dx-flip');
        dxCard(a, 'step 6 · sensitivity', 'Cost 30 → <b>20</b>, Ease 25 → <b>35</b>.<br>One small, fair change flips it: a <b>close call</b>.', 'amber');
      }, wait: 3800 },
      { line: dxAt('- Gut check', '(the matrix informs'), say: 'So the real question is the <b>weights</b>: is cost or ease more important to this team? Talk about that, then decide.', run: function (a) {
        dxWeights(a, W0, false); dxTotals(a, T0); a.hide('dm2-dx-flip');
        a.add('dm2-dx-h2', 'dm2-win');
        dxCard(a, 'gut check', 'Two finalists: FlowBoard and PlanPal.<br>If the result feels wrong, ask: <b>what criterion is missing?</b>', 'green');
      }, wait: 3800 },
      { say: 'Weights first, then scores. Trust the matrix only if the winner <b>survives a nudge</b>.', run: function (a) {
        a.show('dm2-dx-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Expected Value & Probabilistic Thinking ======================= */
  var evCode = [
    '# Expected Value (EV)',
    'EV = sum of (probability × outcome)',
    '(the average result if you could repeat the bet)',
    '',
    '# Think in probabilities',
    '- Not “will it work?” but “how likely?”',
    '- List the outcomes; give each a chance',
    '- The chances must add up to 100%',
    '',
    '# Option A: upgrade the current app',
    '- 90% → +$50k, 10% → +$10k',
    'EV of A = 0.9×50 + 0.1×10 = $46k',
    '',
    '# Option B: launch a new product',
    '- 25% → +$300k (hit)',
    '- 50% → +$40k (modest)',
    '- 25% → −$100k (flop)',
    'EV of B = 0.25×300 + 0.5×40 − 0.25×100 = $70k',
    '',
    '# EV is a long-run average',
    '- Out of 20 launches: 5 hits, 10 modest, 5 flops',
    '- But you live through ONE outcome, not the average',
    '',
    '# Avoid ruin first',
    '- Can you survive the worst case?',
    '- Cash buffer $80k < $100k loss → too risky as is',
    '',
    '# Buy information',
    '- A $10k pilot spots a flop before you commit',
    '- If it would flop, do A instead',
    'EV of B with pilot = 0.25×300 + 0.5×40 + 0.25×46 − 10 = $96.5k',
    '- Worst case is now $0k, not −$100k'
  ];
  var evAt = finder(evCode, 'expected-value');
  /* outcomes: [chance %, value $k]; EV = sum(p × v) / 100 */
  var OA = [[90, 50], [10, 10]], OB = [[25, 300], [50, 40], [25, -100]];
  var BUFFER = 80, PILOT = 10;
  var ev = function (o) { return sum(o.map(function (x) { return x[0] * x[1]; })) / 100; };
  var EVA = ev(OA), EVB = ev(OB);
  var OBP = [[25, 300], [50, 40], [25, EVA]]; /* with a pilot: a flop is spotted and you do A instead */
  var EVP = ev(OBP) - PILOT;
  /* 20 imagined launches in proportion to the chances */
  var TILES = [];
  OB.forEach(function (o, k) { for (var n = 0; n < o[0] / 5; n++) TILES.push(k); });
  var tileAvg = sum(TILES.map(function (k) { return OB[k][1]; })) / TILES.length;
  var ONE = 17; /* the single launch you actually live through (a flop) */
  if (sum(OA.map(function (o) { return o[0]; })) !== 100 || sum(OB.map(function (o) { return o[0]; })) !== 100 ||
      EVA !== 46 || EVB !== 70 || EVP !== 96.5 || TILES.length !== 20 || tileAvg !== EVB || TILES[ONE] !== 2 ||
      !(-OB[2][1] > BUFFER)) throw new Error('expected-value: data');
  var money = function (v) { return (v < 0 ? '−' : '+') + '$' + Math.abs(v) + 'k'; };
  var LEAF = [[310, 60, 'A', 0], [310, 130, 'A', 1], [310, 220, 'B', 0], [310, 280, 'B', 1], [310, 340, 'B', 2]];
  var leafHtml = function (o) { return '<b>' + o[0] + '%</b><span>' + money(o[1]) + '</span>'; };
  var evCard = function (a, hd, html, t) { a.show('dm2-ev-card'); a.set('dm2-ev-hd', hd); a.text('dm2-ev-tx', html); tone(a, 'dm2-ev-card', t); };
  S.push({
    level: 'mid', id: 'expected-value', title: 'Expected Value & Probabilistic Thinking', pillar: 'Uncertainty', file: 'expected-value.md',
    tag: 'Weigh each outcome by its <b>chance</b>, compare the averages, and never take a bet whose worst case you cannot survive.',
    code: evCode.join('\n'),
    html: svg(
      wire('dm2-ev-wa', 'M 110 206 L 160 108') + wire('dm2-ev-wb', 'M 110 206 L 160 278') +
      wire('dm2-ev-w0', 'M 270 108 L 310 77') + wire('dm2-ev-w1', 'M 270 108 L 310 147') +
      wire('dm2-ev-w2', 'M 270 278 L 310 237') + wire('dm2-ev-w3', 'M 270 278 L 310 297') + wire('dm2-ev-w4', 'M 270 278 L 310 357')) +
      I('dm2-ev-root', 20, 184, 'decide', { w: 90, h: 44, cls: 'dm2-node dm2-sq blue hidden' }) +
      I('dm2-ev-na', 160, 90, 'A · upgrade', { w: 110, h: 36, cls: 'dm2-node green hidden' }) +
      I('dm2-ev-nb', 160, 260, 'B · launch', { w: 110, h: 36, cls: 'dm2-node purple hidden' }) +
      LEAF.map(function (l, k) {
        var o = (l[2] === 'A' ? OA : OB)[l[3]];
        var t = o[1] < 0 ? 'red' : o[1] >= 100 ? 'green' : 'blue';
        return I('dm2-ev-l' + k, l[0], l[1], leafHtml(o), { w: 150, h: 34, cls: 'dm2-leaf ' + t + ' hidden' });
      }).join('') +
      I('dm2-ev-ta', 160, 134, 'EV ' + money(EVA), { w: 110, cls: 'dm2-tag green hidden' }) +
      I('dm2-ev-tb', 160, 304, 'EV ' + money(EVB), { w: 110, cls: 'dm2-tag purple hidden' }) +
      fig('dm2-ev-mei', 30, 296, 'Mei', 'product lead', 'blue hidden') +
      bub('dm2-ev-bm', 20, 246, 250, 'bl', 'blue') +
      I('dm2-ev-card', 480, 46, '<div class="hd" id="dm2-ev-hd">–</div><div class="dm2-tx" id="dm2-ev-tx"></div>', { w: 300, h: 150, cls: 'card blue hidden' }) +
      I('dm2-ev-tiles', 480, 212, '<div class="hd">20 imagined launches</div><div class="dm2-tiles">' + TILES.map(function (k, n) {
        return '<i id="dm2-ev-x' + n + '" class="' + ['green', 'blue', 'red'][k] + '"></i>';
      }).join('') + '</div><div class="dm2-leg"><span class="green">+300 × 5</span><span class="blue">+40 × 10</span><span class="red">−100 × 5</span></div>' +
        '<div class="dm2-avg" id="dm2-ev-avg">average = <b>' + money(tileAvg) + '</b> = EV(B)</div>', { w: 300, cls: 'card gray hidden' }) +
      I('dm2-ev-ruin', 480, 212, '<div class="hd">can we survive the worst case?</div>' +
        '<div class="dm2-brow dm2-wide green"><span>cash buffer</span><i><b style="width:' + BUFFER + 'px"></b></i><em>$' + BUFFER + 'k</em></div>' +
        '<div class="dm2-brow dm2-wide red" id="dm2-ev-rw"><span id="dm2-ev-rl">worst case</span><i><b id="dm2-ev-rb" style="width:' + (-OB[2][1]) + 'px"></b></i><em id="dm2-ev-rv">' + money(OB[2][1]) + '</em></div>' +
        '<div class="dm2-verdict red" id="dm2-ev-rx">loss > buffer → ruin risk</div>', { w: 300, cls: 'card red hidden' }) +
      moral('dm2-ev-moral', 'Compare expected values, but survive the worst case first'),
    steps: [
      { line: evAt('# Expected Value (EV)', 'EV = sum of', '(the average result'), say: '<b>Expected value</b>: weigh each possible outcome by its chance and add them up. It is the average result over many repeats.', run: function (a) {
        a.show('dm2-ev-root dm2-ev-mei');
        talk(a, 'dm2-ev-bm', 'Upgrade our app, or launch something new?');
        evCard(a, 'expected value', 'EV = Σ (probability × outcome)<br><small>the average if you could repeat the choice many times</small>', 'blue');
      }, wait: 3200 },
      { line: evAt('- Not “will it work?”', '- List the outcomes'), say: 'Stop asking “will it work?”. Ask “<b>how likely</b> is each outcome?” and draw the options as a tree.', run: function (a) {
        a.hide('dm2-ev-bm'); a.draw('dm2-ev-wa dm2-ev-wb'); a.show('dm2-ev-na dm2-ev-nb');
        evCard(a, 'think in probabilities', 'Not yes / no, but chances:<br>“about <b>25%</b> it’s a hit” is more honest than “it’ll work”.', 'blue');
      }, wait: 3200 },
      { line: evAt('# Option A', '- 90% → +$50k', 'EV of A ='), say: 'Option A, the safe upgrade: 90% chance of +$50k, 10% of +$10k. EV = <b>' + money(EVA) + '</b>.', run: function (a) {
        a.draw('dm2-ev-w0 dm2-ev-w1'); a.show('dm2-ev-l0 dm2-ev-l1');
        a.later(600, function () { a.show('dm2-ev-ta'); a.flash('dm2-ev-ta'); });
        evCard(a, 'EV(A)', '0.9 × 50 + 0.1 × 10<br>= 45 + 1 = <b>$' + EVA + 'k</b>', 'green');
      }, wait: 3200 },
      { line: evAt('# Option B', '- 25% → +$300k', '- 50% → +$40k', '- 25% → −$100k', '- The chances must add'), say: 'Option B, a new product: a hit, a modest result, or a <b>flop</b>. Check that the chances add up to 100%.', run: function (a) {
        a.draw('dm2-ev-w2 dm2-ev-w3 dm2-ev-w4');
        [2, 3, 4].forEach(function (k, n) { a.later(n * 300, function () { a.show('dm2-ev-l' + k); }); });
        evCard(a, 'chances check', OB.map(function (o) { return o[0] + '%'; }).join(' + ') + ' = <b>' + sum(OB.map(function (o) { return o[0]; })) + '%</b> ✓<br><small>if not 100%, an outcome is missing</small>', 'purple');
      }, wait: 3400 },
      { line: evAt('EV of B ='), say: 'EV(B) = 75 + 20 − 25 = <b>' + money(EVB) + '</b>. On average, B beats A by $' + (EVB - EVA) + 'k.', run: function (a) {
        a.show('dm2-ev-tb'); a.flash('dm2-ev-tb'); a.add('dm2-ev-nb', 'glow');
        evCard(a, 'EV(B)', '0.25×300 + 0.5×40 + 0.25×(−100)<br>= 75 + 20 − 25 = <b>$' + EVB + 'k</b><br><small>B: $' + EVB + 'k &gt; A: $' + EVA + 'k</small>', 'purple');
      }, wait: 3400 },
      { line: evAt('# EV is a long-run', '- Out of 20 launches'), say: 'Imagine <b>20 launches</b>: 5 hits, 10 modest, 5 flops. Their average is exactly the EV, $' + tileAvg + 'k.', run: function (a) {
        a.rm('dm2-ev-nb', 'glow'); a.hide('dm2-ev-ruin'); a.show('dm2-ev-tiles');
        TILES.forEach(function (k, n) { a.rm('dm2-ev-x' + n, 'dm2-dim dm2-one'); });
        a.flash('dm2-ev-avg');
      }, wait: 3400 },
      { line: evAt('- But you live through ONE'), say: 'But you only get <b>one</b> launch, not twenty. This time it could be a flop.', run: function (a) {
        TILES.forEach(function (k, n) { if (n !== ONE) a.add('dm2-ev-x' + n, 'dm2-dim'); });
        a.add('dm2-ev-x' + ONE, 'dm2-one'); a.add('dm2-ev-l4', 'glow');
      }, wait: 3200 },
      { line: evAt('# Avoid ruin first', '- Can you survive', '- Cash buffer'), say: 'So first ask: can we <b>survive</b> the worst case? A $100k loss is more than the $' + BUFFER + 'k buffer.', run: function (a) {
        a.hide('dm2-ev-tiles'); a.show('dm2-ev-ruin'); mood(a, 'dm2-ev-mei', 'sad');
        a.text('dm2-ev-rl', 'worst case'); a.text('dm2-ev-rv', money(OB[2][1])); a.css('dm2-ev-rb', 'width', (-OB[2][1]) + 'px');
        tone(a, 'dm2-ev-rw', 'red'); tone(a, 'dm2-ev-rx', 'red'); tone(a, 'dm2-ev-ruin', 'red'); a.text('dm2-ev-rx', 'loss > buffer → ruin risk');
        evCard(a, 'avoid ruin', 'A higher EV is no use if one bad outcome <b>ends the game</b>.<br><small>survive first, then maximise</small>', 'red');
      }, wait: 3600 },
      { line: evAt('# Buy information', '- A $10k pilot', '- If it would flop', 'EV of B with pilot', '- Worst case is now'), say: 'Buy <b>information</b>: a $10k pilot spots a flop early, so you switch to A. EV rises to <b>$' + EVP + 'k</b> and the worst case is $0k.', run: function (a) {
        a.rm('dm2-ev-l4', 'glow'); a.text('dm2-ev-l4', '<b>' + OB[2][0] + '%</b><span>→ A ' + money(EVA) + '</span>'); tone(a, 'dm2-ev-l4', 'amber');
        a.set('dm2-ev-tb', 'EV $' + EVP + 'k'); mood(a, 'dm2-ev-mei', 'hap');
        a.text('dm2-ev-rl', 'worst case'); a.text('dm2-ev-rv', '$0k'); a.css('dm2-ev-rb', 'width', '0px');
        tone(a, 'dm2-ev-rw', 'green'); tone(a, 'dm2-ev-rx', 'green'); tone(a, 'dm2-ev-ruin', 'green'); a.text('dm2-ev-rx', 'worst case $0k → survivable');
        evCard(a, 'EV(B + pilot)', '0.25×300 + 0.5×40 + 0.25×46 − 10<br>= 75 + 20 + 11.5 − 10 = <b>$' + EVP + 'k</b>', 'amber');
      }, wait: 4000 },
      { say: 'Compare expected values, but make sure you <b>survive</b> the worst case first.', run: function (a) {
        a.show('dm2-ev-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Second-Order Thinking ======================= */
  var soCode = [
    '# Second-Order Thinking',
    '1st order: the immediate, obvious effect',
    '2nd order: what happens because of that',
    'Keep asking: “And then what?”',
    '',
    '# The idea',
    '- The team ships slowly',
    '- Fix: a bonus for every ticket closed',
    '',
    '# 1st order (first weeks)',
    '- Tickets closed go up fast',
    '',
    '# 2nd order (next months)',
    '- People split tasks and pick easy tickets',
    '- Testing gets skipped → more bugs',
    '',
    '# 3rd order (later)',
    '- Bugs and rework pile up',
    '- Real delivery ends up slower than before',
    '',
    '# Who else reacts?',
    '- The team: plays to the count',
    '- Customers: lose trust',
    '- Other teams: inherit the rework',
    '',
    '# Look over time',
    '- Good now, bad later: a tempting trap',
    '- Bad now, good later: e.g. invest in testing',
    '',
    '# Questions to ask',
    '- And then what? (ask it three times)',
    '- Who else is affected, and how will they respond?',
    '- How does it look in 10 days, 10 months, 10 years?',
    '- What if everyone did this?'
  ];
  var soAt = finder(soCode, 'second-order-thinking');
  /* delivery index over time (100 = today): plan A = ticket bonus, plan B = invest in testing */
  var WK = [0, 2, 4, 8, 12, 16];
  var PA = [100, 140, 135, 110, 90, 80], PB = [100, 90, 95, 110, 120, 125];
  if (WK.length !== PA.length || PB.length !== PA.length || !(PA[1] > PB[1]) || !(PA[5] < PB[5]) || PA[5] >= 100) throw new Error('second-order-thinking: data');
  var CW = 270, CH = 118, YLO = 70, YHI = 150;
  var cx = function (w) { return Math.round(16 + w / 16 * (CW - 30)); };
  var cy = function (v) { return Math.round(CH - 8 - (v - YLO) / (YHI - YLO) * (CH - 16)); };
  var cpath = function (P) { return P.map(function (v, k) { return (k ? 'L ' : 'M ') + cx(WK[k]) + ' ' + cy(v); }).join(' '); };
  var CHAIN = [
    ['1st order · weeks', 'Tickets closed <b>+' + (PA[1] - 100) + '%</b>', 'green'],
    ['2nd order · months', 'Tasks split, easy tickets first, tests skipped', 'amber'],
    ['3rd order · later', 'Bugs and rework pile up', 'red'],
    ['net effect', 'Real delivery <b>−' + (100 - PA[5]) + '%</b> vs. before', 'red']
  ];
  var CHY = [108, 178, 248, 318];
  var WHO = [['Team', 'plays the count', 'green'], ['Customers', 'lose trust', 'purple'], ['Ops team', 'gets the rework', 'amber']];
  var soQ = function (a, k) { a.show('dm2-so-q'); a.move('dm2-so-q', 120, CHY[k] - 15); a.flash('dm2-so-q'); };
  S.push({
    level: 'mid', id: 'second-order-thinking', title: 'Second-Order Thinking', pillar: 'Consequences', file: 'second-order.md',
    tag: 'Look past the first effect: keep asking “<b>and then what?</b>”, who else reacts, and how it looks over time.',
    code: soCode.join('\n'),
    html:
      I('dm2-so-dec', 20, 46, '<div class="hd" id="dm2-so-dh">the problem · slow delivery</div><div class="dm2-tx" id="dm2-so-dt">The team ships slowly.</div>', { w: 310, h: 56, cls: 'card blue hidden' }) +
      CHAIN.map(function (c, k) {
        return I('dm2-so-c' + k, 20, CHY[k], '<div class="hd">' + c[0] + '</div><div class="dm2-tx">' + c[1] + '</div>', { w: 310, h: 58, cls: 'card ' + c[2] + ' hidden' });
      }).join('') +
      I('dm2-so-q', 120, 93, 'and then what?', { cls: 'dm2-tag purple hidden' }) +
      fig('dm2-so-dana', 360, 60, 'Dana', 'team manager', 'blue dm2-mgr hidden') +
      bub('dm2-so-bd', 450, 60, 250, 'bl', 'blue') +
      WHO.map(function (w, k) { return fig('dm2-so-w' + k, 470 + k * 110, 60, w[0], w[1], w[2] + ' hidden'); }).join('') +
      I('dm2-so-qs', 20, 46, '<div class="hd">four questions before you act</div>' +
        ['And then what? ×3', 'Who else reacts?', '10 days · 10 months · 10 years?', 'What if everyone did this?'].map(function (q, k) {
          return '<div class="dm2-q"><i>' + (k + 1) + '</i>' + q + '</div>';
        }).join(''), { w: 420, cls: 'card purple dm2-qcard hidden' }) +
      I('dm2-so-chart', 470, 206, '<div class="hd">delivery speed (100 = today)</div>' +
        '<svg class="dm2-chart" viewBox="0 0 ' + CW + ' ' + CH + '" width="' + CW + '" height="' + CH + '" aria-hidden="true">' +
          '<path class="dm2-base" d="M 16 ' + cy(100) + ' L ' + (CW - 14) + ' ' + cy(100) + '"/>' +
          '<path id="dm2-so-pa" class="wire dm2-line red" pathLength="1" d="' + cpath(PA) + '"/>' +
          '<path id="dm2-so-pb" class="wire dm2-line green" pathLength="1" d="' + cpath(PB) + '"/>' +
          WK.map(function (w) { return '<text class="dm2-ax" x="' + cx(w) + '" y="' + CH + '">' + (w === 16 ? 'wk 16' : w) + '</text>'; }).join('') +
        '</svg><div class="dm2-leg"><span class="red" id="dm2-so-la">bonus per ticket</span><span class="green hidden" id="dm2-so-lb">invest in testing</span></div>',
        { w: 310, cls: 'card gray hidden' }) +
      moral('dm2-so-moral', 'Before you act, ask “and then what?” at least three times'),
    steps: [
      { line: soAt('1st order:', '2nd order:', 'Keep asking'), say: '<b>First-order</b> thinking stops at the obvious effect. <b>Second-order</b> thinking asks what happens <b>because</b> of it.', run: function (a) {
        a.show('dm2-so-dec dm2-so-dana');
      }, wait: 3000 },
      { line: soAt('- The team ships slowly', '- Fix: a bonus'), say: 'Dana’s team ships slowly. Dana’s quick fix: a <b>bonus for every ticket closed</b>.', run: function (a) {
        talk(a, 'dm2-so-bd', 'Easy fix: a bonus for every ticket closed!');
        a.set('dm2-so-dt', '<b>Idea:</b> a bonus per ticket closed.');
      }, wait: 3000 },
      { line: soAt('# 1st order', '- Tickets closed go up'), say: 'First order, within weeks: tickets closed jump <b>+' + (PA[1] - 100) + '%</b>. It looks like a win.', run: function (a) {
        a.show('dm2-so-c0'); a.flash('dm2-so-c0'); mood(a, 'dm2-so-dana', 'hap');
        talk(a, 'dm2-so-bd', 'See? It works!');
      }, wait: 3000 },
      { line: soAt('# 2nd order', '- People split tasks', '- Testing gets skipped'), say: '“<b>And then what?</b>” People split tasks, pick easy tickets and skip tests: they do what is counted.', run: function (a) {
        soQ(a, 1); a.show('dm2-so-c1'); a.flash('dm2-so-c1');
      }, wait: 3200 },
      { line: soAt('# 3rd order', '- Bugs and rework', '- Real delivery ends up'), say: '“And then what?” Bugs and rework pile up, and real delivery ends up <b>slower</b> than before.', run: function (a) {
        soQ(a, 2); a.show('dm2-so-c2');
        a.later(700, function () { a.show('dm2-so-c3'); a.flash('dm2-so-c3'); });
        mood(a, 'dm2-so-dana', 'sad'); talk(a, 'dm2-so-bd', 'Wait… we’re slower than before?');
      }, wait: 3600 },
      { line: soAt('# Who else reacts?', '- The team:', '- Customers:', '- Other teams:'), say: 'Also ask <b>who else reacts</b>: the team plays to the count, customers lose trust, ops inherits the rework.', run: function (a) {
        a.hide('dm2-so-bd dm2-so-q');
        WHO.forEach(function (w, k) { a.later(k * 300, function () { a.show('dm2-so-w' + k); mood(a, 'dm2-so-w' + k, k ? 'sad' : 'hap'); }); });
      }, wait: 3400 },
      { line: soAt('- Good now, bad later'), say: 'Over time the picture flips: a big early gain, then a slide to <b>' + PA[5] + '</b>. Good now, bad later is a tempting <b>trap</b>.', run: function (a) {
        a.show('dm2-so-chart'); a.draw('dm2-so-pa');
      }, wait: 3400 },
      { line: soAt('- Bad now, good later'), say: 'Dana tries the opposite: invest in testing. Slower at first, then <b>' + PB[5] + '</b> by week 16. Bad now, good later.', run: function (a) {
        WHO.forEach(function (w, k) { a.hide('dm2-so-w' + k); });
        a.draw('dm2-so-pb'); a.show('dm2-so-lb'); mood(a, 'dm2-so-dana', 'hap');
        talk(a, 'dm2-so-bd', 'Slower this month, faster for good.');
        a.set('dm2-so-dt', '<b>New plan:</b> invest in testing.');
      }, wait: 3600 },
      { line: soAt('- And then what? (ask', '- Who else is affected', '- How does it look in 10', '- What if everyone'), say: 'Four questions before you act: <b>and then what?</b> Who else reacts? How does it look in 10 days, months, years? What if everyone did it?', run: function (a) {
        a.hide('dm2-so-dec dm2-so-c0 dm2-so-c1 dm2-so-c2 dm2-so-c3 dm2-so-bd dm2-so-dana'); a.move('dm2-so-chart', 470, 120); a.show('dm2-so-qs'); a.flash('dm2-so-qs');
      }, wait: 4000 },
      { say: 'Before you act, ask “<b>and then what?</b>” at least three times.', run: function (a) {
        a.show('dm2-so-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'decision-matrix': {
      facts: [
        ['Also called', 'weighted scoring model, Pugh matrix (a close cousin), multi-criteria decision analysis (MCDA)'],
        ['Must-haves', 'pass/fail filters applied <b>before</b> scoring; they are not weighted'],
        ['Weights', 'usually add up to 100 (or 1.0); agree them before you score so they are not tuned to a favourite'],
        ['Scores', 'a fixed scale such as 1–5, with a written definition of what a 1, 3 and 5 mean'],
        ['Total', 'sum of weight × score; dividing by 100 keeps it on the 1–5 scale'],
        ['Sensitivity', 'change one weight a little; if the winner flips, the decision hangs on that weight']
      ],
      pitfalls: [
        'Weighting after scoring, so the numbers “prove” the option you already liked.',
        'Too many criteria: 12 small weights hide what really matters.',
        'Double counting: “price” and “total cost” as two criteria.',
        'False precision: treating 3.90 vs 3.80 as a clear win.',
        'Letting the matrix decide alone; it informs a decision, it does not make it.'
      ],
      uses: [
        'Choosing a vendor, tool or supplier.',
        'Hiring: comparing candidates on agreed criteria to reduce bias.',
        'Picking which projects to fund this quarter.',
        'Personal decisions: a job offer, a flat, a course.'
      ],
      interview: [
        { q: 'Your matrix says option A wins by 0.1. What do you do?', a: 'Treat it as a tie. Run a sensitivity check on the weights, look for a missing criterion, and decide on the one or two factors that really differ, or run a small trial.' },
        { q: 'Why agree the weights before scoring?', a: 'Once people see the scores they tend to adjust weights so their favourite wins. Fixing weights first keeps the comparison honest.' }
      ]
    },
    'expected-value': {
      facts: [
        ['Expected value', 'Σ probability × outcome: the long-run average result of a repeated choice'],
        ['Decision tree', 'squares for choices, circles for chance events, leaves for outcomes'],
        ['Probabilities', 'must cover all outcomes and add up to 100%; ranges (“20–30%”) are fine as a start'],
        ['Risk of ruin', 'if a loss would end the game (bankruptcy, losing the team), avoid it even at a higher EV'],
        ['Value of information', 'how much EV rises if you learn something before deciding: the most a test or pilot is worth'],
        ['Base rates', 'start from how often similar things work (e.g. how many similar launches succeed), then adjust']
      ],
      pitfalls: [
        'Using one “best guess” outcome instead of a range of outcomes.',
        'Chances that add up to more (or less) than 100%.',
        'Forgetting that you live through one outcome, not the average.',
        'Ignoring base rates and being over-confident about a “sure thing”.',
        'Using EV for one-off, life-changing bets where the downside cannot be survived.'
      ],
      uses: [
        'Product bets: launch, pilot or wait.',
        'Pricing an insurance-like choice: is the extra cost worth the protection?',
        'Choosing which experiments to run (value of information).',
        'Everyday calls: is a refundable ticket worth the higher price?'
      ],
      interview: [
        { q: 'Option X has a higher EV but a 10% chance of a loss you cannot afford. What do you do?', a: 'Do not take it as is. Reduce the downside first: a pilot, a smaller first step, insurance, or a partner who shares the risk. Then compare again.' },
        { q: 'How would you estimate a probability you have no data for?', a: 'Start from a base rate for similar cases, adjust for what is different, give a range, and ask others to estimate independently before comparing.' }
      ]
    },
    'second-order-thinking': {
      facts: [
        ['First order', 'the direct, obvious effect of an action'],
        ['Second order', 'the effects of those effects: how people and systems respond'],
        ['“And then what?”', 'a simple habit: ask it at least three times before acting'],
        ['Second-level thinking', 'investor Howard Marks’ term for thinking past the obvious answer that everyone else sees'],
        ['Cobra effect', 'a reward meant to remove a problem makes people create more of it'],
        ['10/10/10', 'ask how the decision will look in 10 minutes or days, 10 months and 10 years']
      ],
      pitfalls: [
        'Judging a change by its first week of results.',
        'Forgetting that people adapt to incentives, often in ways you did not plan.',
        'Ignoring stakeholders who are not in the room.',
        'Analysis paralysis: you cannot foresee everything, so pick the few likely effects and watch for them.'
      ],
      uses: [
        'Designing incentives, targets and bonuses.',
        'Pricing changes (and how competitors respond).',
        'Policy and process changes in a team.',
        'Technical decisions: shortcuts now vs. maintenance later.'
      ],
      interview: [
        { q: 'Leadership wants to rank engineers by lines of code. What second-order effects do you expect?', a: 'Longer, copy-pasted code, less refactoring and deleting, less help for others, and gaming. Quality and teamwork drop. Suggest outcome measures plus peer review instead.' },
        { q: 'Give an example of “bad now, good later”.', a: 'Paying down technical debt or adding automated tests: delivery slows for a sprint or two, then becomes faster and more reliable.' }
      ]
    }
  });
})();
