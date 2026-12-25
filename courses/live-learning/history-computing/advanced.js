/* History of Computing & AI track: Advanced lessons (level 'adv'):
 * symbolic AI and expert systems (and the AI winters), perceptrons → XOR → backprop → deep learning,
 * attention, transformers and large language models.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by fixed keys (notes() below).
 * Every step paints its full end state, so a jump or deep link lands on the same picture as playback.
 * Every number on stage is computed from the fixed data at the top of each lesson and checked (throws on drift).
 * Every class and id starts with hcx (shared CSS in core.css, extras in advanced.css).
 * Example companies, machines and sentences are fictional. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hcx-moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var words = function (s) { return s.split(/\s+/).filter(Boolean); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, shown) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (shown.trim()) a.show(words(shown));
  };
  var wires = function (a, all, shown) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, shown, c) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var plain = { marker: 'none' };

  var S = [];

  /* ======================= 7. Dartmouth, Expert Systems and AI Winters ======================= */
  var xN = notes('symbolic-ai', [
    ['t', '# 1956: the Dartmouth workshop'],
    ['a1', '- Its 1955 proposal coined the term “artificial intelligence”'],
    ['a2', '- Early bet: thinking = manipulating symbols with rules'],
    ['b0', ''],
    ['h1', '# Expert systems (1970s–80s)'],
    ['e1', '- Knowledge written as IF … THEN rules, taken from experts'],
    ['e2', '- An inference engine chains rules to reach a conclusion'],
    ['e3', '- Example: MYCIN suggested antibiotics for blood infections'],
    ['b1', ''],
    ['h2', '# Why they stalled'],
    ['p1', '- Rules were slow and costly to write and keep up to date'],
    ['p2', '- Brittle: outside its rules, the system knew nothing'],
    ['b2', ''],
    ['h3', '# AI winters'],
    ['w1', '- Mid-1970s and late 1980s: funding fell after big promises'],
    ['w2', '- Japan’s Fifth Generation project (1982–1992) bet on logic machines'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['k1', '- Hand-written rules do not scale to a messy world']
  ]);
  /* a fictional maintenance expert system for a factory line */
  var X_LBL = { noise: 'loud noise', vib: 'strong vibration', hot: 'running hot', bear: 'worn bearing', order: 'order a new bearing', stop: 'stop the line now', smell: 'burning smell' };
  var X_RULES = [['R1', ['noise', 'vib'], 'bear'], ['R2', ['bear'], 'order'], ['R3', ['bear', 'hot'], 'stop']];
  var xChain = function (facts0) {
    var facts = facts0.slice(), fired = [];
    for (var g = 0; g < 10; g++) {
      var hit = -1;
      for (var r = 0; r < X_RULES.length && hit < 0; r++) {
        var ru = X_RULES[r];
        if (facts.indexOf(ru[2]) < 0 && ru[1].every(function (c) { return facts.indexOf(c) >= 0; })) hit = r;
      }
      if (hit < 0) break;
      facts.push(X_RULES[hit][2]); fired.push(hit);
    }
    return { facts: facts, fired: fired };
  };
  var X_CASE = xChain(['noise', 'vib', 'hot']), X_CASE2 = xChain(['smell']);
  if (X_CASE.fired.join('') !== '012' || X_CASE.facts.length !== 6 || X_CASE2.fired.length !== 0) throw new Error('symbolic-ai: data drifted');
  var X_FK = ['noise', 'vib', 'hot', 'bear', 'order', 'stop'];
  var X_FR = X_FK.map(function (k) { return 'hcx-g-f' + k; }), X_RR = ids('hcx-g-r', 3);
  /* hype shape (not measured data): [year, level 0..100] */
  var X_HYPE = [[1950, 10], [1956, 40], [1965, 72], [1972, 80], [1975, 30], [1980, 36], [1985, 86], [1987, 80], [1990, 26], [1993, 22], [2000, 45]];
  var hx = function (y) { return 70 + (y - 1950) * 14; }, hy = function (v) { return 330 - v * 2.4; };
  var X_PATH = X_HYPE.map(function (p, k) { return (k ? 'L ' : 'M ') + hx(p[0]) + ' ' + hy(p[1]); }).join(' ');
  var X_WINT = [[1974, 1980], [1987, 1993]];
  if (hx(2000) !== 770) throw new Error('symbolic-ai: chart drifted');
  var X_CH = ['hcx-g-frame', 'hcx-g-ct', 'hcx-g-w0', 'hcx-g-w1', 'hcx-g-y0', 'hcx-g-y1', 'hcx-g-y2', 'hcx-g-y3', 'hcx-g-y4', 'hcx-g-y5'];
  var X_ALL = ['hcx-g-dart', 'hcx-g-sym', 'hcx-g-facts', 'hcx-g-rules', 'hcx-g-eng', 'hcx-g-case2', 'hcx-g-none', 'hcx-g-cost', 'hcx-g-fifth', 'hcx-g-myc', 'hcx-g-moral'].concat(X_CH);
  var xPaint = function (a, shown, nFired, hotRule, w) {
    paint(a, X_ALL, shown);
    wires(a, ['hcx-g-hype'], w || '');
    X_FK.forEach(function (k, j) { a.css('hcx-g-f' + k, 'display', j < 3 + nFired ? 'flex' : 'none'); });
    mark(a, X_FR, nFired ? 'hcx-g-f' + X_FK[2 + nFired] : '', 'hcx-new');
    mark(a, X_RR, hotRule >= 0 ? 'hcx-g-r' + hotRule : '', 'hcx-on');
    mark(a, X_RR, X_CASE.fired.slice(0, nFired).map(function (r) { return 'hcx-g-r' + r; }).join(' '), 'hcx-done');
  };
  var X_ES = 'hcx-g-facts hcx-g-rules hcx-g-eng';
  S.push({
    level: 'adv', id: 'symbolic-ai', title: 'Dartmouth, Expert Systems and AI Winters', pillar: 'Symbolic AI', file: 'symbolic-ai.md',
    tag: 'Early AI wrote intelligence down as <b>rules</b>; it worked in narrow areas and broke outside them.',
    code: xN.code,
    html:
      svg(wire('hcx-g-hype', X_PATH, { cls: 'hcx-thick hcx-purple', marker: 'none' })) +
      I('hcx-g-dart', 20, 14, '<div class="hd">Dartmouth College, summer 1956</div><small>a workshop proposed by McCarthy, Minsky, Rochester and Shannon: “every aspect of learning … can in principle be so precisely described that a machine can be made to simulate it”</small>', { w: 420, cls: 'hcx-box purple hidden' }) +
      I('hcx-g-sym', 460, 14, 'The bet: intelligence = symbols + rules', { w: 320, cls: 'hcx-tag purple hidden' }) +
      I('hcx-g-facts', 20, 130, '<div class="hd">Facts (working memory)</div>' + X_FK.map(function (k) {
        return '<div class="hcx-row" id="hcx-g-f' + k + '"><span>•</span><b>' + X_LBL[k] + '</b></div>';
      }).join(''), { w: 220, cls: 'hcx-box blue hidden' }) +
      I('hcx-g-eng', 248, 200, 'inference engine ⇄', { w: 100, cls: 'hcx-tag amber hidden' }) +
      I('hcx-g-rules', 356, 130, '<div class="hd">Rules from an expert</div>' + X_RULES.map(function (r, k) {
        return '<div class="hcx-row" id="hcx-g-r' + k + '"><span>' + r[0] + '</span><b>' + f('IF {0} THEN {1}', r[1].map(function (c) { return X_LBL[c]; }).join(' + '), X_LBL[r[2]]) + '</b></div>';
      }).join(''), { w: 424, cls: 'hcx-box gray hidden' }) +
      I('hcx-g-myc', 356, 270, '<div class="hd">MYCIN (Stanford, 1970s)</div><small>about 600 rules for blood infections; in tests its advice was about as good as specialists’, yet it was never used in hospitals</small>', { w: 424, cls: 'hcx-box green hidden' }) +
      I('hcx-g-case2', 20, 140, 'New case: <b>burning smell</b>', { w: 220, cls: 'hcx-tag red hidden' }) +
      I('hcx-g-none', 20, 196, 'No rule matches: the system has no answer', { w: 220, cls: 'hcx-tag red hidden' }) +
      I('hcx-g-cost', 356, 270, '<div class="hd">The upkeep problem</div><small>3 rules here; real systems needed thousands, each written with an expert and re-checked whenever the work changed</small>', { w: 424, cls: 'hcx-box red hidden' }) +
      I('hcx-g-frame', 70, 90, '', { w: 700, h: 240, cls: 'hcx-frame hidden' }) +
      I('hcx-g-ct', 70, 40, 'Expectations and funding: the shape, not measured data', { w: 270, cls: 'hcx-cap hidden' }) +
      X_WINT.map(function (w, k) {
        return I('hcx-g-w' + k, hx(w[0]), 90, '<span>AI winter</span>', { w: hx(w[1]) - hx(w[0]), h: 240, cls: 'hcx-winter hidden' });
      }).join('') +
      [1950, 1960, 1970, 1980, 1990, 2000].map(function (y, k) { return I('hcx-g-y' + k, hx(y) - 20, 336, String(y), { w: 40, cls: 'hcx-lab hidden' }); }).join('') +
      I('hcx-g-fifth', 360, 6, '<div class="hd">Japan: Fifth Generation (1982–1992)</div><small>a national project (MITI, ICOT) for parallel logic machines; it trained many researchers, but cheap general computers won the market</small>', { w: 420, cls: 'hcx-box amber hidden' }) +
      moral('hcx-g-moral', 'Hand-written rules do not scale to a messy world'),
    steps: [
      { line: xN.at('t', 'a1', 'a2'), say: 'In <b>1956</b> a summer workshop at Dartmouth gave the field its name. The bet: if thinking is following rules over symbols, a computer can do it.', run: function (a) {
        xPaint(a, 'hcx-g-dart hcx-g-sym', 0, -1);
      }, wait: 4200 },
      { line: xN.at('h1', 'e1', 'e2'), say: 'By the 1970s that bet became <b>expert systems</b>: facts about a case, plus IF … THEN rules taken from a human expert, plus an engine that chains them. Here, a fictional factory’s machine advisor.', run: function (a) {
        xPaint(a, 'hcx-g-dart ' + X_ES, 0, -1);
      }, wait: 4600 },
      { line: xN.at('e2'), say: 'The engine looks for a rule whose conditions are all true. <b>R1</b> matches: loud noise and strong vibration, so it adds “worn bearing” to the facts.', run: function (a) {
        xPaint(a, 'hcx-g-dart ' + X_ES, 1, 0);
      }, wait: 4000 },
      { line: xN.at('e2'), say: 'The new fact lets <b>R2</b> fire: order a new bearing. Each conclusion can unlock more rules: this is <b>forward chaining</b>.', run: function (a) {
        xPaint(a, 'hcx-g-dart ' + X_ES, 2, 1);
      }, wait: 3800 },
      { line: xN.at('e2', 'e3'), say: 'Worn bearing and running hot: <b>R3</b> says stop the line now. Systems like MYCIN worked this way, and in narrow tests they matched specialists.', run: function (a) {
        xPaint(a, 'hcx-g-dart hcx-g-myc ' + X_ES, 3, 2);
        a.flash('hcx-g-fstop');
      }, wait: 4400 },
      { line: xN.at('h2', 'p1', 'p2'), say: 'Now a case nobody wrote a rule for: a burning smell. Nothing matches, so the system knows <b>nothing</b>. And every rule had to be written and kept up to date by hand.', run: function (a) {
        xPaint(a, 'hcx-g-dart hcx-g-cost hcx-g-case2 hcx-g-none hcx-g-rules hcx-g-eng', 0, -1);
        a.flash('hcx-g-none');
      }, wait: 4600 },
      { line: xN.at('h3', 'w1'), say: 'Big promises, then results that did not scale: twice, funding and interest collapsed. These dips are called <b>AI winters</b>, in the mid-1970s and the late 1980s.', run: function (a) {
        xPaint(a, X_CH.join(' '), 0, -1, 'hcx-g-hype');
      }, wait: 4400 },
      { line: xN.at('w2'), say: 'Japan’s <b>Fifth Generation</b> project (1982–1992) aimed at logic machines for AI. It raised global hopes, and its end came as the second winter set in.', run: function (a) {
        xPaint(a, X_CH.join(' ') + ' hcx-g-fifth', 0, -1, 'hcx-g-hype');
      }, wait: 4400 },
      { line: xN.at('h4', 'k1'), say: 'Rules still run many systems (tax engines, validation, business rules). But for vision and language, writing the world down by hand did not scale. Learning from data would.', run: function (a) {
        xPaint(a, X_CH.join(' ') + ' hcx-g-fifth hcx-g-moral', 0, -1, 'hcx-g-hype');
      }, wait: 4000 }
    ]
  });

  /* ======================= 8. Perceptrons, XOR and the Neural Comeback ======================= */
  var nN = notes('perceptron-backprop', [
    ['t', '# 1958: Rosenblatt’s perceptron'],
    ['a1', '- Weighted inputs, a sum, and a threshold'],
    ['a2', '- It learns by nudging weights after each mistake'],
    ['b0', ''],
    ['h1', '# 1969: the XOR problem'],
    ['x1', '- One perceptron can only draw one straight line'],
    ['x2', '- XOR needs two lines, so a single layer fails'],
    ['b1', ''],
    ['h2', '# Layers + backpropagation (1986)'],
    ['l1', '- Hidden units combine simple lines into shapes'],
    ['l2', '- Backprop sends the error backwards to fix every weight'],
    ['b2', ''],
    ['h3', '# The comeback (2012)'],
    ['c1', '- Big labelled data (ImageNet) + GPUs + deep networks'],
    ['c2', '- AlexNet cut the top-5 error from 26.2% to 15.3%'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['k1', '- The ideas were old; data and compute made them work']
  ]);
  var N_X = [[0, 0], [0, 1], [1, 0], [1, 1]], N_AND = [0, 0, 0, 1], N_XOR = [0, 1, 1, 0];
  var step = function (v) { return v > 0 ? 1 : 0; };
  /* perceptron rule, inputs in order, start w = (0, 0), b = -0.5, learning rate 1 */
  var N_EP = [];
  (function () {
    var w = [0, 0], b = -0.5;
    for (var e = 0; e < 20; e++) {
      var err = 0;
      N_X.forEach(function (x, i) {
        var d = N_AND[i] - step(w[0] * x[0] + w[1] * x[1] + b);
        if (d) { err++; w[0] += d * x[0]; w[1] += d * x[1]; b += d; }
      });
      N_EP.push([w[0], w[1], b, err]);
      if (!err) break;
    }
  })();
  var N_FIN = N_EP[N_EP.length - 1];
  /* the best any single line can do on XOR (search a grid of lines) */
  var N_BEST = 0;
  for (var na = -2; na <= 2; na += 0.25) for (var nb = -2; nb <= 2; nb += 0.25) for (var nc = -2; nc <= 2; nc += 0.25) {
    var nOk = 0;
    N_X.forEach(function (x, i) { if (step(na * x[0] + nb * x[1] + nc) === N_XOR[i]) nOk++; });
    if (nOk > N_BEST) N_BEST = nOk;
  }
  /* two hidden units: OR (x + y > 0.5) and NAND (x + y < 1.5); output = both */
  var N_H = N_X.map(function (x) { var h1 = step(x[0] + x[1] - 0.5), h2 = step(-x[0] - x[1] + 1.5); return step(h1 + h2 - 1.5); });
  var N_ERR = [26.2, 15.3];
  if (N_EP.length !== 6 || N_FIN.join(',') !== '2,1,-2.5,0' || N_BEST !== 3 || N_H.join('') !== N_XOR.join('') ||
      Math.round((N_ERR[0] - N_ERR[1]) * 10) !== 109) throw new Error('perceptron-backprop: data drifted');
  /* plot: x, y in [-0.5, 1.5] -> 40..260, 280..60 */
  var px = function (x) { return 40 + (x + 0.5) * 110; }, py = function (y) { return 280 - (y + 0.5) * 110; };
  /* the segment of w1 x + w2 y + b = 0 inside the plot box */
  var seg = function (w1, w2, b) {
    var lo = -0.5, hi = 1.5, pts = [];
    if (w2 !== 0) [lo, hi].forEach(function (x) { var y = -(w1 * x + b) / w2; if (y >= lo - 1e-9 && y <= hi + 1e-9) pts.push([x, y]); });
    if (w1 !== 0) [lo, hi].forEach(function (y) { var x = -(w2 * y + b) / w1; if (x > lo + 1e-9 && x < hi - 1e-9) pts.push([x, y]); });
    if (pts.length < 2) throw new Error('perceptron-backprop: line outside the plot');
    return 'M ' + px(pts[0][0]).toFixed(1) + ' ' + py(pts[0][1]).toFixed(1) + ' L ' + px(pts[1][0]).toFixed(1) + ' ' + py(pts[1][1]).toFixed(1);
  };
  var N_LINES = [seg(N_EP[0][0], N_EP[0][1], N_EP[0][2]), seg(N_EP[2][0], N_EP[2][1], N_EP[2][2]), seg(N_FIN[0], N_FIN[1], N_FIN[2]),
    seg(1, 1, -0.5), seg(1, 1, -0.5), seg(1, 1, -1.5)];
  var N_LW = ids('hcx-h-ln', N_LINES.length);
  /* network diagram */
  var N_NODE = { x1: [330, 80], x2: [330, 200], s: [480, 140], h1: [480, 80], h2: [480, 200], o: [630, 140] };
  var nc_ = function (k) { return [N_NODE[k][0] + 26, N_NODE[k][1] + 26]; };
  var nWire = function (from, to) { var p = nc_(from), q = nc_(to); return 'M ' + (p[0] + 26) + ' ' + p[1] + ' L ' + (q[0] - 28) + ' ' + q[1]; };
  var N_W1 = ['x1:s', 'x2:s', 's:o'], N_W2 = ['x1:h1', 'x1:h2', 'x2:h1', 'x2:h2', 'h1:o', 'h2:o'];
  var nwid = function (p) { return 'hcx-h-w' + p.replace(':', '-'); };
  var N_WALL = N_W1.concat(N_W2).map(nwid).concat(N_LW);
  var N_PTS = ids('hcx-h-p', 4);
  var N_NET1 = 'hcx-h-nx1 hcx-h-nx2 hcx-h-ns hcx-h-no', N_NET2 = 'hcx-h-nx1 hcx-h-nx2 hcx-h-nh1 hcx-h-nh2 hcx-h-no';
  var N_ALL = ['hcx-h-frame', 'hcx-h-info', 'hcx-h-best', 'hcx-h-band', 'hcx-h-bp', 'hcx-h-an', 'hcx-h-an0', 'hcx-h-an1', 'hcx-h-hist', 'hcx-h-moral',
    'hcx-h-nx1', 'hcx-h-nx2', 'hcx-h-ns', 'hcx-h-nh1', 'hcx-h-nh2', 'hcx-h-no'].concat(N_PTS);
  var nPts = function (a, labels) {
    labels.forEach(function (v, i) { if (v) { a.add('hcx-h-p' + i, 'hcx-p1'); } else { a.rm('hcx-h-p' + i, 'hcx-p1'); } });
  };
  var nPaint = function (a, shown, w, labels, info) {
    paint(a, N_ALL, shown);
    wires(a, N_WALL, w);
    mark(a, N_WALL, '', 'hcx-red');
    nPts(a, labels || N_AND);
    a.text('hcx-h-info', info || '');
  };
  var nEp = function (k) { var e = N_EP[k]; return f('epoch {0}: w = ({1}, {2}), bias {3}, mistakes {4}', k + 1, e[0], e[1], e[2], e[3]); };
  var N_PLOT = 'hcx-h-frame ' + N_PTS.join(' ');
  var N_WS1 = N_W1.map(nwid).join(' '), N_WS2 = N_W2.map(nwid).join(' ');
  S.push({
    level: 'adv', id: 'perceptron-backprop', title: 'Perceptrons, XOR and the Neural Comeback', pillar: 'Neural nets', file: 'neural-nets.md',
    tag: 'A learning neuron from 1958 hit a wall, waited decades for <b>layers, data and GPUs</b>, then changed everything.',
    code: nN.code,
    html:
      svg(N_W1.concat(N_W2).map(function (p) { var s = p.split(':'); return wire(nwid(p), nWire(s[0], s[1]), {}); }).join('') +
        N_LINES.map(function (d, k) { return wire('hcx-h-ln' + k, d, { cls: 'hcx-thick ' + (k < 3 ? 'hcx-blue' : k === 3 ? 'hcx-red' : 'hcx-green'), marker: 'none' }); }).join('')) +
      I('hcx-h-frame', 40, 60, '<span class="hcx-ax0">x1 →</span><span class="hcx-ax1">x2 ↑</span>', { w: 220, h: 220, cls: 'hcx-frame hcx-plot hidden' }) +
      N_X.map(function (x, i) { return I('hcx-h-p' + i, px(x[0]) - 13, py(x[1]) - 13, x[0] + ',' + x[1], { w: 26, h: 26, cls: 'hcx-pt hidden' }); }).join('') +
      I('hcx-h-band', 20, 30, 'filled = output 1 · hollow = output 0', { w: 280, cls: 'hcx-cap hcx-c hidden' }) +
      I('hcx-h-nx1', N_NODE.x1[0], N_NODE.x1[1], 'x1', { w: 52, h: 52, cls: 'hcx-node blue hidden' }) +
      I('hcx-h-nx2', N_NODE.x2[0], N_NODE.x2[1], 'x2', { w: 52, h: 52, cls: 'hcx-node blue hidden' }) +
      I('hcx-h-ns', N_NODE.s[0], N_NODE.s[1], 'Σ', { w: 52, h: 52, cls: 'hcx-node purple hidden' }) +
      I('hcx-h-nh1', N_NODE.h1[0], N_NODE.h1[1], 'OR', { w: 52, h: 52, cls: 'hcx-node green hidden' }) +
      I('hcx-h-nh2', N_NODE.h2[0], N_NODE.h2[1], 'NAND', { w: 52, h: 52, cls: 'hcx-node green hidden' }) +
      I('hcx-h-no', N_NODE.o[0], N_NODE.o[1], 'out', { w: 52, h: 52, cls: 'hcx-node amber hidden' }) +
      I('hcx-h-info', 300, 270, '', { w: 480, cls: 'hcx-cap hidden' }) +
      I('hcx-h-best', 300, 300, f('Best single line on XOR: {0} of 4 right', N_BEST), { w: 330, cls: 'hcx-tag red hidden' }) +
      I('hcx-h-bp', 300, 300, 'Backpropagation: the output error flows back; each weight moves a little to reduce it', { w: 480, cls: 'hcx-tag red hidden' }) +
      I('hcx-h-hist', 300, 340, 'Rumelhart, Hinton and Williams made it widely known in 1986', { w: 480, cls: 'hcx-cap hidden' }) +
      I('hcx-h-an', 40, 296, 'ImageNet 2012, top-5 error (lower is better)', { w: 520, cls: 'hcx-cap hidden' }) +
      I('hcx-h-an0', 40, 320, '<i class="hcx-hbar gray" style="width:' + Math.round(N_ERR[0] * 12) + 'px"></i><span class="hcx-lbl">' + f('best other entry: {0}%', N_ERR[0]) + '</span>', { w: 740, cls: 'hcx-bars2 hidden' }) +
      I('hcx-h-an1', 40, 352, '<i class="hcx-hbar green" style="width:' + Math.round(N_ERR[1] * 12) + 'px"></i><span class="hcx-lbl">' + f('AlexNet (deep net on 2 GPUs): {0}%', N_ERR[1]) + '</span>', { w: 740, cls: 'hcx-bars2 hidden' }) +
      moral('hcx-h-moral', 'The ideas were old; data and compute made them work'),
    steps: [
      { line: nN.at('t', 'a1'), say: 'In <b>1958</b> Frank Rosenblatt built the perceptron: multiply each input by a weight, add them up, and output 1 if the sum is above zero.', run: function (a) {
        nPaint(a, N_NET1, N_WS1, N_AND, 'output = 1 if w1·x1 + w2·x2 + bias > 0');
      }, wait: 4000 },
      { line: nN.at('a2'), say: 'Task: learn AND. Four points; only (1,1) should give 1. Start with zero weights, and after each wrong answer nudge the weights toward the right one.', run: function (a) {
        nPaint(a, N_NET1 + ' hcx-h-band hcx-h-info ' + N_PLOT, N_WS1 + ' hcx-h-ln0', N_AND, nEp(0));
      }, wait: 4200 },
      { line: nN.at('a2'), say: 'Each epoch is one pass over the four points. The line, where the sum is exactly zero, swings around as the weights change.', run: function (a) {
        nPaint(a, N_NET1 + ' hcx-h-band hcx-h-info ' + N_PLOT, N_WS1 + ' hcx-h-ln1', N_AND, nEp(2));
      }, wait: 3800 },
      { line: nN.at('a1', 'a2'), say: f('After {0} epochs there are no mistakes: the line cuts (1,1) off from the rest. The machine learned AND from examples, with no rule written.', N_EP.length), run: function (a) {
        nPaint(a, N_NET1 + ' hcx-h-band hcx-h-info ' + N_PLOT, N_WS1 + ' hcx-h-ln2', N_AND, nEp(N_EP.length - 1));
        a.flash('hcx-h-p3');
      }, wait: 4200 },
      { line: nN.at('h1', 'x1', 'x2'), say: 'Now <b>XOR</b>: 1 when exactly one input is 1. The 1s sit on opposite corners. No single straight line can split them: the best gets 3 of 4. Minsky and Papert set this out in 1969.', run: function (a) {
        nPaint(a, N_NET1 + ' hcx-h-band hcx-h-best ' + N_PLOT, N_WS1 + ' hcx-h-ln3', N_XOR, '');
        a.flash('hcx-h-best');
      }, wait: 4600 },
      { line: nN.at('h2', 'l1'), say: 'Add a <b>hidden layer</b>. One unit learns OR, one learns NAND; the output fires only when both agree. Two lines make a band, and XOR is solved.', run: function (a) {
        nPaint(a, N_NET2 + ' hcx-h-band ' + N_PLOT, N_WS2 + ' hcx-h-ln4 hcx-h-ln5', N_XOR, '');
      }, wait: 4400 },
      { line: nN.at('l2'), say: 'But how do you train hidden weights? <b>Backpropagation</b> passes the output error back through the layers, so every weight learns its share of the blame.', run: function (a) {
        nPaint(a, N_NET2 + ' hcx-h-band hcx-h-bp hcx-h-hist ' + N_PLOT, N_WS2 + ' hcx-h-ln4 hcx-h-ln5', N_XOR, '');
        mark(a, N_W2.map(nwid), N_W2.map(nwid).join(' '), 'hcx-red');
        a.send('hcx-h-no', 'hcx-h-nh1', 'error', 'bad'); a.send('hcx-h-no', 'hcx-h-nh2', 'error', 'bad');
      }, wait: 4400 },
      { line: nN.at('h3', 'c1', 'c2'), say: f('For years networks stayed small. Then in <b>2012</b> AlexNet, a deep network trained on GPUs with ImageNet’s million-plus labelled photos, cut the top-5 error from {0}% to <b>{1}%</b>.', N_ERR[0], N_ERR[1]), run: function (a) {
        nPaint(a, N_NET2 + ' hcx-h-band hcx-h-an hcx-h-an0 hcx-h-an1 ' + N_PLOT, N_WS2 + ' hcx-h-ln4 hcx-h-ln5', N_XOR, '');
      }, wait: 4600 },
      { line: nN.at('h4', 'k1'), say: 'Perceptrons, layers and backprop all existed by 1986. What changed by 2012 was <b>data and compute</b>, and deep learning took over vision, speech and then language.', run: function (a) {
        nPaint(a, N_NET2 + ' hcx-h-band hcx-h-an hcx-h-an0 hcx-h-an1 hcx-h-moral ' + N_PLOT, N_WS2 + ' hcx-h-ln4 hcx-h-ln5', N_XOR, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 9. Attention, Transformers and LLMs ======================= */
  var lN = notes('transformers-llms', [
    ['t', '# A language model predicts the next token'],
    ['a1', '- Text is split into tokens; the model scores every possible next one'],
    ['a2', '- Pick one, add it to the text, and repeat'],
    ['b0', ''],
    ['h1', '# Before 2017: recurrent networks'],
    ['r1', '- Read tokens one by one; early words fade from memory'],
    ['b1', ''],
    ['h2', '# 2017: “Attention Is All You Need”'],
    ['t1', '- Each token looks at every other token at once'],
    ['t2', '- Attention weights say which words matter for this one'],
    ['t3', '- All positions run in parallel, so it scales on GPUs'],
    ['b2', ''],
    ['h3', '# Scale, then tuning'],
    ['s1', '- 2018 GPT (117M parameters) → 2019 GPT-2 (1.5B) → 2020 GPT-3 (175B)'],
    ['s2', '- 2022: ChatGPT, tuned with human feedback to follow instructions'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['k1', '- Simple objective + attention + huge scale = LLMs']
  ]);
  /* next-token scores for one fictional prompt */
  var L_PROMPT = ['Tokyo', 'is', 'the', 'capital', 'of'];
  var L_NEXT = [['Japan', 0.72], ['the', 0.09], ['a', 0.06], ['(other tokens)', 0.13]];
  /* attention from "it" in a fictional sentence */
  var L_SENT = ['Ken', 'put', 'the', 'cup', 'on', 'the', 'tray', 'because', 'it', 'was', 'hot'];
  var L_ATT = [0.05, 0.03, 0.02, 0.55, 0.02, 0.02, 0.20, 0.05, 0.03, 0.02, 0.01];
  var L_IT = 8, L_CUP = 3, L_TRAY = 6;
  var L_PARAM = [['GPT · 2018', 117e6, '117 million'], ['GPT-2 · 2019', 1.5e9, '1.5 billion'], ['GPT-3 · 2020', 175e9, '175 billion']];
  if (Math.round(sum(L_NEXT.map(function (p) { return p[1]; })) * 100) !== 100 || Math.round(sum(L_ATT) * 100) !== 100 ||
      L_ATT.indexOf(Math.max.apply(null, L_ATT)) !== L_CUP || L_SENT.length !== L_ATT.length || L_SENT[L_IT] !== 'it' ||
      Math.round(L_PARAM[2][1] / L_PARAM[0][1]) !== 1496) throw new Error('transformers-llms: data drifted');
  /* token chips: width from length, laid out left to right */
  var lay = function (toks, x0, gap) {
    var x = x0;
    return toks.map(function (t) { var w = 18 + t.length * 8.5; var o = { x: Math.round(x), w: Math.round(w) }; x += w + gap; return o; });
  };
  var L_PL = lay(L_PROMPT, 20, 8), L_SL = lay(L_SENT, 20, 9);
  if (L_SL[L_SL.length - 1].x + L_SL[L_SL.length - 1].w > 780) throw new Error('transformers-llms: sentence too wide');
  var L_SY = 300;
  var lCx = function (k) { return L_SL[k].x + L_SL[k].w / 2; };
  var L_ARC = L_SENT.map(function (t, k) {
    if (k === L_IT) return '';
    var x1 = lCx(L_IT), x2 = lCx(k), h = 30 + Math.abs(x2 - x1) * 0.35;
    return '<path id="hcx-i-a' + k + '" class="wire hcx-att" pathLength="1" style="stroke-width:' + (1 + L_ATT[k] * 16).toFixed(1) + 'px" d="M ' +
      x1.toFixed(1) + ' ' + (L_SY - 4) + ' Q ' + ((x1 + x2) / 2).toFixed(1) + ' ' + (L_SY - 4 - h).toFixed(1) + ' ' + x2.toFixed(1) + ' ' + (L_SY - 4) + '"/>';
  });
  var L_AW = L_SENT.map(function (t, k) { return k === L_IT ? null : 'hcx-i-a' + k; }).filter(Boolean);
  var L_RNN = L_SENT.slice(0, -1).map(function (t, k) { return 'M ' + (L_SL[k].x + L_SL[k].w) + ' ' + (L_SY + 14) + ' L ' + L_SL[k + 1].x + ' ' + (L_SY + 14); });
  var L_RW = ids('hcx-i-rw', L_RNN.length);
  var L_PT = ids('hcx-i-p', L_PROMPT.length), L_ST = ids('hcx-i-s', L_SENT.length), L_NB = ids('hcx-i-n', L_NEXT.length);
  var L_TL = ids('hcx-i-tl', 4), L_PB = ids('hcx-i-pb', 3), L_TU = ids('hcx-i-tu', 4);
  var L_ALL = ['hcx-i-add', 'hcx-i-add2', 'hcx-i-loop', 'hcx-i-nt', 'hcx-i-rt', 'hcx-i-at', 'hcx-i-w0', 'hcx-i-w1', 'hcx-i-par', 'hcx-i-pt', 'hcx-i-moral']
    .concat(L_PT, L_ST, L_NB, L_TL, L_PB, L_TU);
  var lPaint = function (a, shown, w, fade) {
    paint(a, L_ALL, shown);
    wires(a, L_AW.concat(L_RW, ids('hcx-i-tw', 6)), w || '');
    L_ST.forEach(function (id, k) { a.css(id, 'opacity', fade ? String(Math.max(0.25, 1 - (L_SENT.length - 1 - k) * 0.08)) : ''); });
    mark(a, L_ST, w && w.indexOf('hcx-i-a') >= 0 ? 'hcx-i-s' + L_IT : '', 'hcx-on');
  };
  var L_TLD = [['2017', 'Transformer paper (Google)'], ['2018', 'GPT and BERT'], ['2020', 'GPT-3: 175 billion parameters'], ['2022', 'ChatGPT reaches the public']];
  var L_TUD = [['Pre-train', 'predict the next token on huge amounts of text'], ['Instruction tuning', 'learn from examples of good answers'],
    ['Human feedback', 'people rank answers; the model is tuned toward the preferred ones'], ['Assistant', 'follows requests, still makes mistakes']];
  var lg = function (v) { return Math.log(v) / Math.LN10; };
  S.push({
    level: 'adv', id: 'transformers-llms', title: 'Attention, Transformers and LLMs', pillar: 'LLMs', file: 'llms.md',
    tag: 'Predict the next token, let every word <b>attend</b> to every other, then scale it up: that is a large language model.',
    code: lN.code,
    html:
      svg(L_ARC.join('') + L_RNN.map(function (d, k) { return wire('hcx-i-rw' + k, d, {}); }).join('') +
        [0, 1, 2].map(function (k) { return wire('hcx-i-tw' + k, 'M ' + (201 + k * 196) + ' 44 L ' + (214 + k * 196) + ' 44', {}); }).join('') +
        [0, 1, 2].map(function (k) { return wire('hcx-i-tw' + (k + 3), 'M ' + (188 + k * 196) + ' 284 L ' + (214 + k * 196) + ' 284', {}); }).join('')) +
      I('hcx-i-nt', 20, 6, 'Prompt → the model scores every possible next token', { w: 500, cls: 'hcx-cap hidden' }) +
      L_PROMPT.map(function (t, k) { return I('hcx-i-p' + k, L_PL[k].x, 30, t, { w: L_PL[k].w, cls: 'hcx-tok blue hidden' }); }).join('') +
      I('hcx-i-add', L_PL[4].x + L_PL[4].w + 8, 30, 'Japan', { w: 66, cls: 'hcx-tok green hidden' }) +
      I('hcx-i-add2', L_PL[4].x + L_PL[4].w + 82, 30, '.', { w: 30, cls: 'hcx-tok green hidden' }) +
      L_NEXT.map(function (p, k) {
        return I('hcx-i-n' + k, 20, 80 + k * 30, '<i class="hcx-hbar ' + (k ? 'gray' : 'green') + '" style="width:' + Math.round(p[1] * 400) + 'px"></i><span class="hcx-lbl">' +
          p[0] + ' · ' + Math.round(p[1] * 100) + '%</span>', { w: 560, cls: 'hcx-bars2 hidden' });
      }).join('') +
      I('hcx-i-loop', L_PL[4].x + L_PL[4].w + 124, 30, '↻ add the token, score again', { w: 230, cls: 'hcx-tag amber hidden' }) +
      I('hcx-i-rt', 20, 380 - 20, 'Recurrent network: one token at a time; early words fade', { w: 760, cls: 'hcx-cap hidden' }) +
      I('hcx-i-at', 20, 150, 'Transformer: where does “it” look?', { w: 400, cls: 'hcx-cap hidden' }) +
      L_SENT.map(function (t, k) { return I('hcx-i-s' + k, L_SL[k].x, L_SY, t, { w: L_SL[k].w, cls: 'hcx-tok purple hidden' }); }).join('') +
      I('hcx-i-w0', lCx(L_CUP) - 30, L_SY + 40, Math.round(L_ATT[L_CUP] * 100) + '%', { w: 60, cls: 'hcx-tag green hidden' }) +
      I('hcx-i-w1', lCx(L_TRAY) - 30, L_SY + 40, Math.round(L_ATT[L_TRAY] * 100) + '%', { w: 60, cls: 'hcx-tag amber hidden' }) +
      I('hcx-i-par', 560, 150, f('Every token does this at once: {0} × {0} scores in one parallel step, ideal for GPUs', L_SENT.length), { w: 220, cls: 'hcx-tag blue hidden' }) +
      L_TLD.map(function (e, k) {
        return I('hcx-i-tl' + k, 20 + k * 196, 20, '<b>' + e[0] + '</b>' + e[1], { w: 180, cls: 'hcx-ev hcx-evb ' + ['purple', 'blue', 'green', 'amber'][k] + ' hidden' });
      }).join('') +
      I('hcx-i-pt', 20, 96, 'Parameters (bar length = number of digits)', { w: 760, cls: 'hcx-cap hidden' }) +
      L_PARAM.map(function (p, k) {
        return I('hcx-i-pb' + k, 20, 122 + k * 34, '<i class="hcx-hbar blue" style="width:' + Math.round(lg(p[1]) * 34) + 'px"></i><span class="hcx-lbl">' + p[0] + ': ' + p[2] + '</span>', { w: 760, cls: 'hcx-bars2 hidden' });
      }).join('') +
      L_TUD.map(function (e, k) {
        return I('hcx-i-tu' + k, 20 + k * 196, 250, '<div class="hd">' + e[0] + '</div><small>' + e[1] + '</small>', { w: 166, cls: 'hcx-box ' + ['gray', 'blue', 'purple', 'green'][k] + ' hidden' });
      }).join('') +
      moral('hcx-i-moral', 'Simple objective + attention + huge scale = LLMs'),
    steps: [
      { line: lN.at('t', 'a1'), say: 'A language model does one thing: given the text so far, it gives every possible <b>next token</b> a probability. After “Tokyo is the capital of”, “Japan” scores 72%.', run: function (a) {
        lPaint(a, 'hcx-i-nt ' + L_PT.join(' ') + ' ' + L_NB.join(' '));
      }, wait: 4400 },
      { line: lN.at('a2'), say: 'Pick a token, add it to the text, and score again. Repeat, and a paragraph appears one token at a time. Every chatbot answer is made this way.', run: function (a) {
        lPaint(a, 'hcx-i-nt hcx-i-add hcx-i-add2 hcx-i-loop ' + L_PT.join(' '));
      }, wait: 4000 },
      { line: lN.at('h1', 'r1'), say: 'Older models were <b>recurrent</b>: they read one token after another and squeezed everything into a running memory. By the end of a long sentence, early words had faded.', run: function (a) {
        lPaint(a, 'hcx-i-rt ' + L_ST.join(' '), L_RW.join(' '), true);
      }, wait: 4400 },
      { line: lN.at('h2', 't1', 't2'), say: f('In <b>2017</b> “Attention Is All You Need” changed that. To understand “it”, the model looks at every word and weighs them: “cup” gets {0}%, “tray” {1}%.', Math.round(L_ATT[L_CUP] * 100), Math.round(L_ATT[L_TRAY] * 100)), run: function (a) {
        lPaint(a, 'hcx-i-at hcx-i-w0 hcx-i-w1 ' + L_ST.join(' '), L_AW.join(' '));
      }, wait: 4600 },
      { line: lN.at('t3'), say: 'No reading in order: every token attends to every other at the same moment. That is a big matrix sum, exactly what <b>GPUs</b> are good at, so models could grow.', run: function (a) {
        lPaint(a, 'hcx-i-at hcx-i-w0 hcx-i-w1 hcx-i-par ' + L_ST.join(' '), L_AW.join(' '));
      }, wait: 4200 },
      { line: lN.at('h3', 's1'), say: 'Then came a fast run: GPT and BERT in 2018, GPT-3 in 2020. Each step mainly added data, compute and <b>parameters</b>.', run: function (a) {
        lPaint(a, L_TL.join(' '), 'hcx-i-tw0 hcx-i-tw1 hcx-i-tw2');
      }, wait: 4000 },
      { line: lN.at('s1'), say: f('From 117 million to 175 billion parameters in two years: about {0} times larger. Bigger models showed new skills, such as following a task from a few examples.', fmtR(L_PARAM[2][1] / L_PARAM[0][1])), run: function (a) {
        lPaint(a, L_TL.join(' ') + ' hcx-i-pt ' + L_PB.join(' '), 'hcx-i-tw0 hcx-i-tw1 hcx-i-tw2');
      }, wait: 4400 },
      { line: lN.at('s2'), say: 'A raw model only continues text. <b>Tuning</b> made it an assistant: examples of good answers, then people ranking answers. ChatGPT (late 2022) brought this to the public.', run: function (a) {
        lPaint(a, L_TL.join(' ') + ' hcx-i-pt ' + L_PB.join(' ') + ' ' + L_TU.join(' '), 'hcx-i-tw0 hcx-i-tw1 hcx-i-tw2 hcx-i-tw3 hcx-i-tw4 hcx-i-tw5');
      }, wait: 4600 },
      { line: lN.at('h4', 'k1'), say: 'Next-token prediction is decades old. Attention, huge data, GPUs and human-feedback tuning turned it into today’s <b>LLMs</b>, which still predict, not know: check what they say.', run: function (a) {
        lPaint(a, L_TL.join(' ') + ' hcx-i-pt ' + L_PB.join(' ') + ' ' + L_TU.join(' ') + ' hcx-i-moral', 'hcx-i-tw0 hcx-i-tw1 hcx-i-tw2 hcx-i-tw3 hcx-i-tw4 hcx-i-tw5');
      }, wait: 4200 }
    ]
  });
  function fmtR(v) { return (Math.round(v / 100) * 100).toLocaleString('en-US'); }

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'symbolic-ai': {
      facts: [['Symbolic AI', 'Intelligence as symbols and rules a program manipulates (also “GOFAI”)'],
        ['Expert system', 'A knowledge base of IF … THEN rules plus an inference engine'],
        ['Forward / backward chaining', 'From facts to conclusions / from a goal back to the facts that would prove it'],
        ['Lighthill report (1973)', 'A UK review critical of AI progress; it led to deep funding cuts'],
        ['Fifth Generation (1982–1992)', 'Japan’s MITI project for parallel logic-programming computers']],
      pitfalls: ['Calling symbolic AI a dead end: rule engines, search and planning are everywhere, often combined with machine learning.',
        'Forgetting the knowledge-acquisition bottleneck: experts cannot always say how they decide.'],
      uses: ['Business rule engines (pricing, eligibility, fraud checks) are expert systems in modern clothes.',
        'Rules are a guardrail around ML and LLM output where decisions must be explained.'],
      interview: [{ q: 'Why did expert systems fall out of favour?', a: 'They were costly to build and maintain, brittle outside their rules, and hard to keep current. Cheaper general computers and, later, learning from data beat hand-written knowledge in most areas.' }]
    },
    'perceptron-backprop': {
      facts: [['Perceptron (1958)', 'Rosenblatt’s single trainable neuron: weighted sum + threshold'],
        ['Perceptrons (1969)', 'Minsky and Papert’s book showing what single-layer nets cannot do, such as XOR'],
        ['Backpropagation (1986)', 'Rumelhart, Hinton and Williams popularised training hidden layers with the chain rule'],
        ['AlexNet (2012)', 'Krizhevsky, Sutskever and Hinton; a deep conv net on GPUs that won ImageNet by a wide margin']],
      pitfalls: ['Saying neural networks were invented in 2012: the core ideas go back to the 1940s–80s.',
        'Thinking XOR killed neural nets forever: multi-layer nets could do it; the hard part was training them.'],
      uses: ['Image recognition in phones, factory inspection and medical image triage all descend from this line.',
        'The 2018 Turing Award went to Bengio, Hinton and LeCun for deep learning.'],
      interview: [{ q: 'Why can a single perceptron not learn XOR?', a: 'Its decision boundary is one straight line, and XOR’s positive points sit on opposite corners, so no line separates them. A hidden layer combines two lines and solves it.' }]
    },
    'transformers-llms': {
      facts: [['Token', 'A piece of text (word, part of a word, or symbol) the model reads and predicts'],
        ['Attention', 'Each token scores how relevant every other token is, then mixes their information by those weights'],
        ['Transformer (2017)', 'Vaswani et al., “Attention Is All You Need”; layers of attention without recurrence'],
        ['Parameters', 'The learned weights; GPT-3 had 175 billion'],
        ['RLHF', 'Reinforcement learning from human feedback: tune toward answers people prefer']],
      pitfalls: ['Treating fluent text as fact: the model predicts likely text and can state false things confidently.',
        'Thinking bigger is always better: data quality, tuning and retrieval often matter as much as size.'],
      uses: ['Drafting, summarising, translation (including Japanese ⇄ English), coding help and search over company documents.',
        'Japanese companies and labs also train models tuned for Japanese text and business use.'],
      interview: [{ q: 'Why did transformers replace recurrent networks for language?', a: 'Attention links any two tokens directly, so long-range context is easier to use, and all positions train in parallel on GPUs, which made very large models practical.' }]
    }
  });
})();
