/* AI & Machine Learning track, part D — RNN, LSTM and GAN.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed below from the same fixed weights / pre-activations the
 * code describes (tanh, sigmoid, softmax and BCE are evaluated here, not typed in), and each
 * step's end state comes from static per-step data, so fast-forward (a.instant) lands on the
 * same picture as live playback. CSS classes for these scenes live in track-d.css (aid-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  /* number → display text with a real minus sign */
  var num = function (v, d) {
    var s = v.toFixed(d === undefined ? 2 : d);
    if (/^-0\.0*$/.test(s)) s = s.slice(1);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  var vec = function (v, d) { return '[' + v.map(function (x) { return num(x, d); }).join(', ') + ']'; };
  var sig = function (z) { return 1 / (1 + Math.exp(-z)); };
  var sub = function (k) { return '<sub>' + k + '</sub>'; };
  var ids = function (list) { return list.join(' '); };

  var S = [];

  /* ======================= 1. RNN ======================= */
  /* char-level RNN, vocab h e l o, hidden size 3; reads "hell", predicts e l l o */
  var RV = ['h', 'e', 'l', 'o'], RIN = [0, 1, 2, 2], RCH = 'hell';
  var RWx = [[0.4, 1.1, -0.8, -1.1], [-1.3, 0.8, 1.5, -0.4], [-0.8, 1.0, 0.9, -0.7]];   /* 3x4 */
  var RWh = [[0.8, 0.5, -0.7], [0.6, -0.3, -0.1], [0.6, 0.6, 0.3]];                    /* 3x3 */
  var RB = [0, 0.3, 0.2];
  var RWy = [[0.5, -0.6, -0.4], [-1.5, -2.0, -1.2], [0.9, 0, 0.9], [-1.4, 1.6, -1.8]];  /* 4x3 */
  var rd2 = function (v) { return Math.round(v * 100) / 100; };
  var RNN = (function () {
    var h = [0, 0, 0], out = [];
    RIN.forEach(function (ci) {
      var hp = h.map(rd2);                                         /* the h shown on stage */
      var s = {};
      s.hp = hp;
      s.wx = range(3).map(function (j) { return RWx[j][ci]; });
      s.wh = range(3).map(function (j) { return RWh[j].reduce(function (t, w, k) { return t + w * hp[k]; }, 0); });
      s.z = range(3).map(function (j) { return RWx[j][ci] + RWh[j].reduce(function (t, w, k) { return t + w * h[k]; }, 0) + RB[j]; });
      h = s.z.map(Math.tanh);
      s.h = h;
      var lg = RWy.map(function (r) { return r.reduce(function (t, w, k) { return t + w * h[k]; }, 0); });
      var m = Math.max.apply(null, lg), e = lg.map(function (v) { return Math.exp(v - m); });
      var tot = e.reduce(function (p, q) { return p + q; }, 0);
      s.y = e.map(function (v) { return v / tot; });
      s.pred = s.y.indexOf(Math.max.apply(null, s.y));
      out.push(s);
    });
    /* backprop through time of L = −log y4["o"]: dh4 = Wyᵀ(y − onehot), dh(t−1) = Whᵀ((1 − h²) ⊙ dh) */
    var y4 = out[3].y, d = range(3).map(function (k) { return RWy.reduce(function (t, r, i) { return t + r[k] * (y4[i] - (i === 3 ? 1 : 0)); }, 0); });
    var norms = [];
    for (var t = 3; t >= 0; t--) {
      norms[t] = Math.sqrt(d.reduce(function (p, v) { return p + v * v; }, 0));
      var g = d.map(function (v, j) { return v * (1 - out[t].h[j] * out[t].h[j]); });
      d = range(3).map(function (k) { return RWh.reduce(function (p, r, j) { return p + r[k] * g[j]; }, 0); });
    }
    out.grad = norms.map(function (v) { return v / norms[3]; });   /* relative to the last step */
    return out;
  })();
  var RX = [200, 350, 500, 650], RCW = 122, RCY = 160, RCH_ = 78;
  var rcell = function (id, cx, cls) {
    return I(id, cx - RCW / 2, RCY, '<div class="aid-wts" id="' + id + '-w"><i>Wx</i><i>Wh</i><i>b</i></div>' +
      '<div class="aid-vec">' + range(3).map(function (k) { return '<i id="' + id + '-v' + k + '" class="aid-v gray">·</i>'; }).join('') + '</div>',
      { w: RCW, h: RCH_, cls: 'aid-cell blue ' + cls });
  };
  var rSetVec = function (a, id, h) {
    range(3).forEach(function (k) {
      var e = id + '-v' + k;
      a.set(e, num(h[k]));
      tone(a, e, h[k] >= 0 ? 'blue' : 'red');
      a.css(e, '--aid-a', Math.min(1, Math.abs(h[k])).toFixed(2));
    });
  };
  var rCard = function (a, l1, l2) { a.set('rn-l1', l1); a.text('rn-l2', l2); };
  var rCells = range(4).map(function (t) { return 'rn-c' + t; });
  var rStep = function (a, t) {
    var s = RNN[t], cid = 'rn-c' + t, prev = t ? 'rn-c' + (t - 1) : 'rn-h0';
    a.rm(rCells.concat('rn-h0'), 'glow');
    a.add(cid, 'glow');
    tone(a, 'rn-x' + t, 'amber');
    a.send('rn-x' + t, cid, RCH.charAt(t), '');
    a.send(prev, cid, 'h' + sub(t), 'aid-hpk');
    rCard(a, 'Wx·x' + sub(t + 1) + ' ' + vec(s.wx, 1) + ' + Wh·h' + sub(t) + ' ' + vec(s.wh) + ' + b ' + vec(RB, 1),
      'z = ' + vec(s.z) + ' → h' + sub(t + 1) + ' = tanh(z) = <b>' + vec(s.h) + '</b>');
    a.later(800, function () {
      rSetVec(a, cid, s.h);
      a.draw('rn-up' + t);
      a.show('rn-y' + t);
      a.set('rn-y' + t + '-c', '“' + RV[s.pred] + '”');
      a.text('rn-y' + t + '-p', s.y[s.pred].toFixed(2));
    });
  };

  S.push({
    id: 'rnn', title: 'Recurrent Neural Network', pillar: 'Sequences', file: 'char_rnn.py',
    tag: 'A network with <b>memory</b>: it reads a sequence one step at a time and carries a <b>hidden state</b> forward.',
    code: [
      'import numpy as np',
      '',
      'def softmax(z):',
      '    e = np.exp(z - z.max())',
      '    return e / e.sum()',
      '',
      "vocab = ['h', 'e', 'l', 'o']",
      '# learned: Wx 3x4, Wh 3x3, b 3, Wy 4x3',
      'h = np.zeros(3)               # memory',
      "for ch in 'hell':",
      '    x = np.eye(4)[vocab.index(ch)]',
      '    h = np.tanh(Wx @ x + Wh @ h + b)',
      '    y = softmax(Wy @ h)       # next char',
      '    print(vocab[y.argmax()])  # e l l o',
      '',
      '# training: the gradient flows back',
      "# through every step, times Wh.T and",
      "# tanh' each time -> it shrinks fast"
    ].join('\n'),
    html: svg(
      /* compact form */
      wire('rc-up', 'M 400 160 L 400 88', { cls: 'drawn aid-cw' }) +
      wire('rc-in', 'M 400 290 L 400 240', { cls: 'drawn aid-cw' }) +
      wire('rc-loop', 'M 461 178 C 548 160, 548 252, 463 228', { cls: 'drawn aid-loop' }) +
      /* unrolled */
      wire('rn-hw0', 'M 112 199 L 137 199', { cls: 'aid-cw' }) +
      range(3).map(function (t) { return wire('rn-hw' + (t + 1), 'M ' + (RX[t] + 61) + ' 199 L ' + (RX[t + 1] - 63) + ' 199', { cls: 'aid-cw' }); }).join('') +
      range(4).map(function (t) {
        return wire('rn-in' + t, 'M ' + RX[t] + ' 290 L ' + RX[t] + ' 240', { cls: 'aid-cw' }) +
          wire('rn-up' + t, 'M ' + RX[t] + ' 160 L ' + RX[t] + ' 88', { cls: 'aid-cw' });
      }).join('') +
      range(3).map(function (t) {
        return wire('rn-gw' + t, 'M ' + (RX[t + 1] - 34) + ' 264 L ' + (RX[t] + 34) + ' 264',
          { cls: 'aid-gradw' }).replace('/>', ' style="--aid-o:' + (0.25 + 0.75 * Math.sqrt(RNN.grad[t + 1])).toFixed(2) + '"/>');
      }).join('')) +
    I('rc-cell', 339, RCY, '<div class="aid-wts"><i>Wx</i><i>Wh</i><i>b</i></div><div class="aid-cname">tanh cell</div>', { w: RCW, h: RCH_, cls: 'aid-cell blue' }) +
    I('rc-h', 540, 192, 'h', { cls: 'aid-loopl' }) +
    I('rc-y', 362, 52, '<small>output</small><b>y<sub>t</sub></b>', { w: 76, h: 34, cls: 'aid-ch purple' }) +
    I('rc-x', 368, 290, '<small>input</small><b>x<sub>t</sub></b>', { w: 64, h: 34, cls: 'aid-ch amber' }) +
    I('rn-h0', 12, 172, '<small>h<sub>0</sub></small><div class="aid-vec">' + range(3).map(function (k) { return '<i id="rn-h0-v' + k + '" class="aid-v aid-sm gray">0</i>'; }).join('') + '</div>',
      { w: 100, h: 54, cls: 'aid-h0 hidden' }) +
    rCells.map(function (id, t) { return rcell(id, RX[t], 'hidden'); }).join('') +
    range(4).map(function (t) {
      return I('rn-x' + t, RX[t] - 28, 290, '<small>x' + sub(t + 1) + '</small><b>' + RCH.charAt(t) + '</b>', { w: 56, h: 34, cls: 'aid-ch gray hidden' }) +
        I('rn-y' + t, RX[t] - 44, 52, '<small>y' + sub(t + 1) + '</small><b id="rn-y' + t + '-c"></b><em id="rn-y' + t + '-p"></em>', { w: 88, h: 34, cls: 'aid-ch purple hidden' }) +
        I('rn-g' + t, RX[t] - 52, 336, '∂L/∂h' + sub(t + 1) + ' <b>' + RNN.grad[t].toFixed(2) + '</b>',
          { w: 104, h: 28, cls: 'aid-gchip hidden', style: '--aid-o:' + (0.3 + 0.7 * Math.sqrt(RNN.grad[t])).toFixed(2) });
    }).join('') +
    I('rn-card', 70, 334, '<div class="aid-mono" id="rn-l1"></div><div class="aid-mono" id="rn-l2"></div>', { w: 660, cls: 'card blue aid-center hidden' }) +
    moral(398, 'An RNN is one cell with memory, reused at every time step'),
    steps: [
      { line: [8, 11], say: 'An RNN is <b>one cell with a loop</b>: its hidden state <code>h</code> feeds back in at the next step.', run: function (a) {
        a.flash('rc-cell'); a.add('rc-loop', 'aid-spin');
      }, wait: 2600 },
      { line: 9, say: '<b>Unrolled</b> in time, the loop becomes a chain — one copy of the cell per character of “hell”.', run: function (a) {
        a.hide('rc-cell rc-h rc-y rc-x'); a.add('rc-up rc-in rc-loop', 'aid-gone');
        a.show('rn-h0');
        rCells.forEach(function (id, t) { a.later(t * 140, function () { a.spawn(id, 'rc-cell'); }); });
        a.later(500, function () {
          range(4).forEach(function (t) { a.show('rn-x' + t); a.draw('rn-in' + t + ' rn-hw' + t); });
        });
      }, wait: 2600 },
      { line: [10, 11, 12], say: 'Step 1: <b>h</b> enters with the empty memory h₀; the cell computes h₁ and predicts <b>“e”</b>.', run: function (a) {
        a.show('rn-card'); rStep(a, 0);
      }, wait: 3400 },
      { line: [10, 11, 12], say: 'Step 2: <b>e</b> and h₁ go in together — h₂ now encodes “he” and predicts <b>“l”</b>.', run: function (a) { rStep(a, 1); }, wait: 3400 },
      { line: [10, 11, 12], say: 'Step 3: <b>l</b> with h₂ gives h₃ → predicts <b>“l”</b> again.', run: function (a) { rStep(a, 2); }, wait: 3200 },
      { line: [11, 13], say: 'Step 4: the <b>same input “l”</b>, but a different memory h₃ — so this time it predicts <b>“o”</b>.', run: function (a) {
        rStep(a, 3);
        a.later(900, function () { a.add('rn-y3', 'glow'); });
      }, wait: 3600 },
      { line: 11, say: 'All four copies share the <b>same</b> Wx, Wh and b — it is one cell, reused at every step.', run: function (a) {
        a.rm(rCells.concat('rn-y3'), 'glow');
        a.add(rCells.map(function (id) { return id + '-w'; }), 'aid-hot');
        rCells.forEach(function (id) { a.flash(id + '-w'); });
        rCard(a, 'one set of weights: Wx (3×4) · Wh (3×3) · b (3)', 'shared by every time step — works for any sequence length');
      }, wait: 2900 },
      { line: [15, 16, 17], say: 'Training sends the gradient <b>back through time</b> — it shrinks at every step (1.00 → ' + RNN.grad[0].toFixed(2) + '), so early steps barely learn.', run: function (a) {
        a.rm(rCells.map(function (id) { return id + '-w'; }), 'aid-hot');
        a.hide('rn-card');
        range(4).forEach(function (k) {
          var t = 3 - k;
          a.later(k * 500, function () {
            a.show('rn-g' + t);
            if (t < 3) a.draw('rn-gw' + t);
            tone(a, 'rn-c' + t, 'red');
          });
        });
      }, wait: 3600 },
      { say: 'This vanishing gradient is why plain RNNs forget long-range context — LSTMs fix it.', run: function (a) {
        tone(a, rCells, 'blue');
        a.show('moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. LSTM ======================= */
  /* one step with c_prev = 0.80 and pre-activations z = W·[h, x] + b */
  var LZ = { f: 2.2, i: -1.0, g: 0.5, o: 1.0 }, LC0 = 0.8;
  var L1 = (function () {
    var r = { f: sig(LZ.f), i: sig(LZ.i), g: Math.tanh(LZ.g), o: sig(LZ.o) };
    r.fc = r.f * LC0; r.ig = r.i * r.g; r.c = r.fc + r.ig; r.tc = Math.tanh(r.c); r.h = r.o * r.tc;
    return r;
  })();
  /* the sentence: one cell-state unit that tracks "the subject is plural" */
  var LW = ['the', 'cats', 'that', 'we', 'saw'];
  var LSZ = [[0, -2, 0.2, -1], [0, 3, 2.5, -1], [4, -3, -0.5, -2], [4, -3, -0.4, -2], [4, -3, 0.1, 2]]; /* zf zi zg zo */
  var LSEQ = (function () {
    var c = 0, out = [];
    LSZ.forEach(function (z) {
      var s = { f: sig(z[0]), i: sig(z[1]), g: Math.tanh(z[2]), o: sig(z[3]) };
      c = s.f * c + s.i * s.g; s.c = c; s.h = s.o * Math.tanh(c);
      out.push(s);
    });
    return out;
  })();
  var LLAST = LSEQ[4];
  var GX = { f: 250, i: 336, g: 416, o: 506 }, GY = 214, GW = 64, GH = 72;
  var lGate = function (k, name, fn, cls) {
    return I('ls-' + k, GX[k] - GW / 2, GY, '<i class="aid-fill" id="ls-' + k + '-f"></i><small>' + name + '</small><b id="ls-' + k + '-v">·</b><em id="ls-' + k + '-z">' + fn + '</em>',
      { w: GW, h: GH, cls: 'aid-gate ' + cls });
  };
  var lOp = function (id, cx, cy, sym, cls) { return I(id, cx - 16, cy - 16, sym, { w: 32, h: 32, cls: 'aid-op ' + (cls || 'gray') }); };
  var lFill = function (a, id, v) { a.css(id + '-f', 'height', Math.round(v * 100) + '%'); };
  var lEq = function (a, html, t) { a.set('ls-eq-t', html); tone(a, 'ls-eq-t', t); };
  var lCellView = ['ls-reg', 'ls-cp', 'ls-ct', 'ls-hp', 'ls-x', 'ls-ht', 'ls-f', 'ls-i', 'ls-g', 'ls-o', 'ls-mf', 'ls-pl', 'ls-mi', 'ls-mo',
    'ls-tanh', 'ls-t1', 'ls-t2', 'ls-t3', 'ls-eq'];
  var lCellWires = ['ls-belt', 'ls-wf', 'ls-wi', 'ls-wg', 'ls-wig', 'ls-wo', 'ls-wt1', 'ls-wt2', 'ls-wh', 'ls-bus', 'ls-wx',
    'ls-bf', 'ls-bi', 'ls-bg', 'ls-bo'];
  var SX = [120, 260, 400, 540, 680];
  var lsMini = function (k) {
    return I('lq-m' + k, SX[k] - 48, 150, ['f', 'i', 'o'].map(function (g) {
      return '<span class="aid-mbar"><i class="aid-mfill ' + (g === 'f' ? 'amber' : g === 'i' ? 'green' : 'blue') + '" id="lq-m' + k + '-' + g + '"></i><small>' + g + '</small></span>';
    }).join(''), { w: 96, h: 84, cls: 'aid-mini hidden' });
  };
  var lqSet = function (a, k) {
    var s = LSEQ[k];
    a.show('lq-m' + k + ' lq-c' + k);
    tone(a, 'lq-w' + k, 'amber');
    a.send('lq-w' + k, 'lq-m' + k, '', 'aid-dotpk');
    ['f', 'i', 'o'].forEach(function (g) { a.css('lq-m' + k + '-' + g, 'height', Math.round(s[g] * 100) + '%'); });
    a.set('lq-c' + k + '-v', s.c.toFixed(2));
    a.css('lq-b' + k, 'stroke-width', (2 + 9 * s.c).toFixed(1));
    a.draw('lq-b' + k);
  };

  S.push({
    id: 'lstm', title: 'LSTM', pillar: 'Sequences', file: 'lstm.py',
    tag: 'An RNN cell with a <b>cell-state conveyor belt</b> and three <b>gates</b> that decide what to forget, write and read.',
    code: [
      'import numpy as np',
      '',
      'def sigmoid(z):',
      '    return 1 / (1 + np.exp(-z))',
      '',
      'def lstm_step(x, h, c, W, b):',
      '    z = W @ np.concatenate([h, x]) + b',
      '    zf, zi, zg, zo = np.split(z, 4)',
      '    f = sigmoid(zf)      # forget gate',
      '    i = sigmoid(zi)      # input gate',
      '    g = np.tanh(zg)      # candidate',
      '    o = sigmoid(zo)      # output gate',
      '    c = f * c + i * g    # update belt',
      '    h = o * np.tanh(c)   # read from it',
      '    return h, c',
      '',
      'h, c = np.zeros(n), np.zeros(n)',
      'for x in xs:  # "the cats that we saw"',
      '    h, c = lstm_step(x, h, c, W, b)',
      'print(next_word(h))     # "are"'
    ].join('\n'),
    html: svg(
      wire('ls-belt', 'M 118 100 L 652 100', { cls: 'drawn aid-belt', marker: 'none' }) +
      wire('ls-bus', 'M 118 320 L 506 320', { cls: 'drawn aid-cw', marker: 'none' }) +
      wire('ls-wx', 'M 176 352 L 176 322', { cls: 'drawn aid-cw', marker: 'none' }) +
      ['f', 'i', 'g', 'o'].map(function (k) { return wire('ls-b' + k, 'M ' + GX[k] + ' 320 L ' + GX[k] + ' 288', { cls: 'drawn aid-cw' }); }).join('') +
      wire('ls-wf', 'M 250 214 L 250 118', { cls: 'drawn aid-cw' }) +
      wire('ls-wi', 'M 336 214 L 370 188', { cls: 'drawn aid-cw' }) +
      wire('ls-wg', 'M 416 214 L 390 188', { cls: 'drawn aid-cw' }) +
      wire('ls-wig', 'M 380 159 L 380 118', { cls: 'drawn aid-cw' }) +
      wire('ls-wt1', 'M 590 100 L 590 138', { cls: 'drawn aid-cw' }) +
      wire('ls-wt2', 'M 590 166 L 590 234', { cls: 'drawn aid-cw' }) +
      wire('ls-wo', 'M 538 250 L 572 250', { cls: 'drawn aid-cw' }) +
      wire('ls-wh', 'M 608 250 L 638 250', { cls: 'drawn aid-cw' }) +
      /* sequence view */
      wire('lq-bin', 'M 24 120 L ' + SX[0] + ' 120', { cls: 'aid-belt aid-thin', marker: 'none' }) +
      range(5).map(function (k) {
        return wire('lq-b' + k, 'M ' + SX[k] + ' 120 L ' + (k < 4 ? SX[k + 1] : 776) + ' 120', { cls: 'aid-belt aid-seg', marker: 'none' }) +
          wire('lq-u' + k, 'M ' + SX[k] + ' 262 L ' + SX[k] + ' 236', { cls: 'aid-cw' });
      }).join('') +
      wire('lq-out', 'M 728 196 C 782 196, 790 290, 760 302', { cls: 'aid-cw' })) +
    I('ls-reg', 136, 56, '<span class="region-l">LSTM cell</span>', { w: 494, h: 286, cls: 'region' }) +
    I('ls-cp', 20, 84, '<small>c<sub>t−1</sub></small><b id="ls-cp-v">' + LC0.toFixed(2) + '</b>', { w: 96, h: 34, cls: 'aid-ch amber' }) +
    I('ls-ct', 654, 84, '<small>c<sub>t</sub></small><b id="ls-ct-v">·</b>', { w: 96, h: 34, cls: 'aid-ch gray' }) +
    I('ls-hp', 20, 303, '<small>h<sub>t−1</sub></small><b>0.40</b>', { w: 96, h: 34, cls: 'aid-ch gray' }) +
    I('ls-x', 130, 352, '<small>x<sub>t</sub></small><b>word</b>', { w: 92, h: 34, cls: 'aid-ch gray' }) +
    I('ls-ht', 640, 233, '<small>h<sub>t</sub></small><b id="ls-ht-v">·</b>', { w: 96, h: 34, cls: 'aid-ch gray' }) +
    lGate('f', 'forget', 'σ', 'gray') + lGate('i', 'input', 'σ', 'gray') + lGate('g', 'cand.', 'tanh', 'gray') + lGate('o', 'output', 'σ', 'gray') +
    lOp('ls-mf', 250, 100, '×') + lOp('ls-pl', 380, 100, '+') + lOp('ls-mi', 380, 175, '×') + lOp('ls-mo', 590, 250, '×') +
    I('ls-tanh', 562, 138, 'tanh', { w: 56, h: 28, cls: 'aid-op aid-pill gray' }) +
    I('ls-t1', 283, 68, '<b id="ls-t1-v"></b>', { w: 64, h: 24, cls: 'aid-tag amber hidden' }) +
    I('ls-t2', 400, 147, '<b id="ls-t2-v"></b>', { w: 56, h: 24, cls: 'aid-tag green hidden' }) +
    I('ls-t3', 496, 140, '<b id="ls-t3-v"></b>', { w: 56, h: 24, cls: 'aid-tag blue hidden' }) +
    I('ls-eq', 236, 352, '<span class="chip big" id="ls-eq-t">c<sub>t−1</sub> = 0.80 rides in on the belt</span>', { w: 550, cls: 'aid-center' }) +
    /* sequence view */
    range(5).map(function (k) {
      return lsMini(k) +
        I('lq-c' + k, SX[k] - 34, 107, '<b id="lq-c' + k + '-v"></b>', { w: 68, h: 26, cls: 'aid-tag amber hidden' }) +
        I('lq-w' + k, SX[k] - 42, 264, LW[k], { w: 84, h: 32, cls: 'aid-word gray hidden' });
    }).join('') +
    I('lq-l', 24, 84, 'cell state c · “subject is plural”', { cls: 'label hidden' }) +
    I('lq-p', 500, 304, 'next word: <b>“are”</b> &nbsp;(h = ' + LLAST.h.toFixed(2) + ')', { w: 262, h: 34, cls: 'aid-word green hidden' }) +
    I('lq-eq', 24, 352, '<span class="chip big" id="lq-eq-t"></span>', { w: 752, cls: 'aid-center hidden' }) +
    moral(398, 'LSTM: gates decide what the cell-state belt forgets, stores and reveals'),
    steps: [
      { line: [5, 12], say: 'The <b>cell state</b> c runs along the top like a conveyor belt — it carries memory from step to step.', run: function (a) {
        a.add('ls-belt', 'aid-flow'); a.add('ls-cp', 'glow');
        a.send('ls-cp', 'ls-ct', '0.80', '');
      }, wait: 2600 },
      { line: [6, 7], say: 'The previous output h and the new input x are combined into <b>four</b> pre-activations — one per gate.', run: function (a) {
        a.rm('ls-cp', 'glow'); a.rm('ls-belt', 'aid-flow');
        ['f', 'i', 'g', 'o'].forEach(function (k) {
          a.send([GX[k], 320], 'ls-' + k, '', 'aid-dotpk');
          a.later(700, function () { a.set('ls-' + k + '-z', (k === 'g' ? 'tanh(' : 'σ(') + num(LZ[k], 1) + ')'); tone(a, 'ls-' + k, 'gray'); });
        });
        lEq(a, 'z = W·[h, x] + b → zf = 2.2, zi = −1.0, zg = 0.5, zo = 1.0', 'gray');
      }, wait: 2900 },
      { line: [8, 12], say: '<b>Forget gate</b>: σ(2.2) = ' + L1.f.toFixed(2) + ' — keep 90% of the old memory: 0.80 → ' + L1.fc.toFixed(2) + '.', run: function (a) {
        tone(a, 'ls-f', 'amber'); a.set('ls-f-v', L1.f.toFixed(2)); lFill(a, 'ls-f', L1.f); a.add('ls-f', 'glow');
        a.later(600, function () {
          a.send('ls-f', 'ls-mf', L1.f.toFixed(2), '');
          a.add('ls-mf', 'glow'); tone(a, 'ls-mf', 'amber');
          a.show('ls-t1'); a.set('ls-t1-v', L1.fc.toFixed(2));
        });
        lEq(a, 'f · c = ' + L1.f.toFixed(2) + ' × 0.80 = ' + L1.fc.toFixed(2), 'amber');
      }, wait: 3000 },
      { line: [9, 10, 12], say: '<b>Input gate</b> ' + L1.i.toFixed(2) + ' × <b>candidate</b> ' + L1.g.toFixed(2) + ' writes a little new info: c = ' + L1.fc.toFixed(2) + ' + ' + L1.ig.toFixed(2) + ' = ' + L1.c.toFixed(2) + '.', run: function (a) {
        a.rm('ls-f ls-mf', 'glow');
        tone(a, 'ls-i', 'green'); a.set('ls-i-v', L1.i.toFixed(2)); lFill(a, 'ls-i', L1.i);
        tone(a, 'ls-g', 'green'); a.set('ls-g-v', L1.g.toFixed(2)); lFill(a, 'ls-g', L1.g);
        a.later(600, function () {
          a.add('ls-mi', 'glow'); tone(a, 'ls-mi ls-pl', 'green');
          a.show('ls-t2'); a.set('ls-t2-v', '+' + L1.ig.toFixed(2));
          a.send('ls-mi', 'ls-pl', L1.ig.toFixed(2), 'ok');
        });
        a.later(1300, function () { a.set('ls-ct-v', L1.c.toFixed(2)); tone(a, 'ls-ct', 'amber'); a.add('ls-ct', 'glow'); });
        lEq(a, 'c = ' + L1.fc.toFixed(2) + ' + ' + L1.i.toFixed(2) + ' × ' + L1.g.toFixed(2) + ' = <b>' + L1.c.toFixed(2) + '</b>', 'green');
      }, wait: 3400 },
      { line: [11, 13], say: '<b>Output gate</b> ' + L1.o.toFixed(2) + ' decides how much of tanh(c) to reveal: h = ' + L1.h.toFixed(2) + '.', run: function (a) {
        a.rm('ls-mi ls-ct', 'glow');
        tone(a, 'ls-o', 'blue'); a.set('ls-o-v', L1.o.toFixed(2)); lFill(a, 'ls-o', L1.o);
        tone(a, 'ls-tanh', 'blue'); a.show('ls-t3'); a.set('ls-t3-v', L1.tc.toFixed(2));
        a.later(600, function () { a.send('ls-o', 'ls-mo', L1.o.toFixed(2), ''); tone(a, 'ls-mo', 'blue'); });
        a.later(1200, function () { a.set('ls-ht-v', L1.h.toFixed(2)); tone(a, 'ls-ht', 'blue'); a.add('ls-ht', 'glow'); });
        lEq(a, 'h = ' + L1.o.toFixed(2) + ' × tanh(' + L1.c.toFixed(2) + ') = ' + L1.o.toFixed(2) + ' × ' + L1.tc.toFixed(2) + ' = <b>' + L1.h.toFixed(2) + '</b>', 'blue');
      }, wait: 3200 },
      { line: [16, 17, 18], say: 'Over a sentence: at <b>cats</b> the input gate opens (' + LSEQ[1].i.toFixed(2) + ') and stores “plural subject”: c = ' + LSEQ[1].c.toFixed(2) + '.', run: function (a) {
        a.rm('ls-ht', 'glow');
        a.hide(lCellView); a.add(lCellWires, 'aid-gone');
        a.show('lq-l lq-eq'); a.draw('lq-bin');
        range(5).forEach(function (k) { a.show('lq-w' + k); a.draw('lq-u' + k); });
        a.later(300, function () { lqSet(a, 0); });
        a.later(1100, function () { lqSet(a, 1); a.add('lq-m1', 'glow'); });
        a.set('lq-eq-t', 'cats: c = 0.50 × ' + LSEQ[0].c.toFixed(2) + ' + ' + LSEQ[1].i.toFixed(2) + ' × ' + LSEQ[1].g.toFixed(2) + ' = <b>' + LSEQ[1].c.toFixed(2) + '</b>');
        tone(a, 'lq-eq-t', 'green');
      }, wait: 3400 },
      { line: [17, 18], say: 'Through <b>that we saw</b> the forget gate stays at ' + LSEQ[2].f.toFixed(2) + ' and the input gate near ' + LSEQ[2].i.toFixed(2) + ' — the fact rides the belt.', run: function (a) {
        a.rm('lq-m1', 'glow');
        [2, 3, 4].forEach(function (k, n) { a.later(n * 700, function () { lqSet(a, k); }); });
        a.set('lq-eq-t', 'c: ' + LSEQ[1].c.toFixed(2) + ' → ' + LSEQ[2].c.toFixed(2) + ' → ' + LSEQ[3].c.toFixed(2) + ' → <b>' + LSEQ[4].c.toFixed(2) + '</b> (f = ' + LSEQ[2].f.toFixed(2) + ')');
        tone(a, 'lq-eq-t', 'amber');
      }, wait: 3600 },
      { line: [19, 13], say: 'At <b>saw</b> the output gate opens (' + LLAST.o.toFixed(2) + '): h reads the stored fact and predicts <b>“are”</b>, not “is”.', run: function (a) {
        a.add('lq-m4', 'glow');
        a.draw('lq-out');
        a.later(500, function () { a.show('lq-p'); });
        a.set('lq-eq-t', 'h = ' + LLAST.o.toFixed(2) + ' × tanh(' + LLAST.c.toFixed(2) + ') = ' + LLAST.o.toFixed(2) + ' × ' + Math.tanh(LLAST.c).toFixed(2) + ' = <b>' + LLAST.h.toFixed(2) + '</b>');
        tone(a, 'lq-eq-t', 'blue');
      }, wait: 3400 },
      { say: 'Because the belt is only scaled and added to, memory (and gradients) survive many steps.', run: function (a) {
        a.rm('lq-m4', 'glow'); a.hide('lq-eq'); a.show('moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. GAN ======================= */
  var DIGIT = [
    '.......',
    '.#####.',
    '.....#.',
    '....#..',
    '...#...',
    '...#...',
    '..#....'
  ].join('');
  /* a smooth deterministic blob = what an untrained generator emits */
  var BLOB = (function () {
    var seed = 7, r = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var raw = range(49).map(function () { return r(); }), out = [];
    range(49).forEach(function (p) {
      var y = Math.floor(p / 7), x = p % 7, s = 0, n = 0;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        var yy = y + dy, xx = x + dx;
        if (yy >= 0 && yy < 7 && xx >= 0 && xx < 7) { s += raw[yy * 7 + xx]; n++; }
      }
      var d = Math.hypot(x - 3, y - 3) / 4.2;
      out.push(Math.max(0, Math.min(1, (s / n) * 1.25 * (1 - d * d * 0.8))));
    });
    return out;
  })();
  var GR = [
    { n: 1, mix: 0, dr: 0.92, df: 0.08 },
    { n: 200, mix: 0.45, dr: 0.81, df: 0.27 },
    { n: 1000, mix: 0.75, dr: 0.66, df: 0.42 },
    { n: 5000, mix: 0.95, dr: 0.51, df: 0.49 }
  ];
  GR.forEach(function (r) {
    r.ld = -Math.log(r.dr) - Math.log(1 - r.df);     /* bce(d_real, 1) + bce(d_fake, 0) */
    r.lg = -Math.log(r.df);                          /* bce(D(fake), 1) */
    r.acc = (r.dr + 1 - r.df) / 2;
    r.px = range(49).map(function (p) { return r.mix * (DIGIT.charAt(p) === '#' ? 1 : 0) + (1 - r.mix) * BLOB[p]; });
  });
  var pxGrid = function (id, vals, cls) {
    return '<div class="aid-px ' + (cls || '') + '">' + range(49).map(function (p) {
      return '<i' + (id ? ' id="' + id + p + '"' : '') + ' style="--aid-o:' + vals[p].toFixed(2) + '"></i>';
    }).join('') + '</div>';
  };
  var ZV = [0.8, -1.2, 0.3, 1.5, -0.4, -0.9];
  var gSetFake = function (a, r) { range(49).forEach(function (p) { a.css('gn-fp' + p, '--aid-o', r.px[p].toFixed(2)); }); };
  var gBars = function (a, r, which) {
    if (which.indexOf('r') >= 0) { a.css('gn-pr-bar', 'width', Math.round(r.dr * 100) + '%'); a.set('gn-pr-v', r.dr.toFixed(2)); }
    if (which.indexOf('f') >= 0) { a.css('gn-pf-bar', 'width', Math.round(r.df * 100) + '%'); a.set('gn-pf-v', r.df.toFixed(2)); }
  };
  var gLoss = function (a, r) {
    a.set('gn-ld', r.ld.toFixed(2)); a.set('gn-lg', r.lg.toFixed(2)); a.set('gn-acc', r.acc.toFixed(2));
  };
  var gRound = function (a, k) {
    var r = GR[k];
    a.set('gn-round-t', 'round ' + r.n);
    a.send('gn-z', 'gn-G', '', 'aid-dotpk');
    a.later(400, function () { gSetFake(a, r); a.flash('gn-fake'); });
    a.later(800, function () {
      a.send('gn-real', 'gn-D', '', 'aid-dotpk'); a.send('gn-fake', 'gn-D', '', 'aid-dotpk');
    });
    a.later(1400, function () { gBars(a, r, 'rf'); gLoss(a, r); a.show('gn-t' + k); });
  };

  S.push({
    id: 'gan', title: 'Generative Adversarial Network', pillar: 'Generative AI', file: 'gan.py',
    tag: 'Two networks in a contest: a <b>generator</b> forges images, a <b>discriminator</b> tries to catch the forgeries.',
    code: [
      'import torch',
      'import torch.nn as nn',
      '',
      'G = nn.Sequential(     # noise -> image',
      '    nn.Linear(16, 128), nn.ReLU(),',
      '    nn.Linear(128, 784), nn.Tanh())',
      'D = nn.Sequential(     # image -> P(real)',
      '    nn.Linear(784, 128), nn.LeakyReLU(0.2),',
      '    nn.Linear(128, 1), nn.Sigmoid())',
      'bce = nn.BCELoss()',
      'opt_g = torch.optim.Adam(G.parameters())',
      'opt_d = torch.optim.Adam(D.parameters())',
      '',
      'for real in loader:      # n x 784 digits',
      '    n = real.size(0)',
      '    ones = torch.ones(n, 1)',
      '    zeros = torch.zeros(n, 1)',
      '    z = torch.randn(n, 16)       # noise',
      '    fake = G(z)',
      '    d_real = D(real)             # want 1',
      '    d_fake = D(fake.detach())    # want 0',
      '    loss_d = (bce(d_real, ones)',
      '              + bce(d_fake, zeros))',
      '    loss_g = bce(D(fake), ones)  # fool D',
      '    opt_g.zero_grad(); loss_g.backward()',
      '    opt_g.step()',
      '    opt_d.zero_grad(); loss_d.backward()',
      '    opt_d.step()',
      '    acc = (d_real + 1 - d_fake).mean() / 2'
    ].join('\n'),
    html: svg(
      wire('gn-wdata', 'M 212 107 L 246 107', { cls: 'aid-cw' }) +
      wire('gn-wz', 'M 76 245 L 108 245', { cls: 'drawn aid-cw' }) +
      wire('gn-wg', 'M 212 245 L 246 245', { cls: 'drawn aid-cw' }) +
      wire('gn-wr', 'M 354 112 L 418 168', { cls: 'drawn aid-cw' }) +
      wire('gn-wf', 'M 354 240 L 418 206', { cls: 'drawn aid-cw' }) +
      wire('gn-wd', 'M 524 186 L 556 150', { cls: 'drawn aid-cw' }) +
      wire('gn-bd', 'M 556 296 C 530 290, 500 262, 480 232', { cls: 'aid-back' }) +
      wire('gn-bg', 'M 452 232 C 430 318, 220 322, 165 291', { cls: 'aid-back' })) +
    I('gn-round', 16, 14, '<span class="chip big amber" id="gn-round-t">round 1</span>', {}) +
    I('gn-z', 22, 186, '<small>z</small>' + ZV.map(function (v) {
      return '<i class="' + (v >= 0 ? 'blue' : 'red') + '" style="--aid-a:' + Math.min(1, Math.abs(v) / 1.5).toFixed(2) + '">' + num(v, 1) + '</i>';
    }).join(''), { w: 54, h: 124, cls: 'aid-zvec hidden' }) +
    I('gn-G', 108, 205, '<b>G</b><small>generator</small>', { w: 104, h: 80, cls: 'aid-net purple' }) +
    I('gn-D', 418, 146, '<b>D</b><small>discriminator</small>', { w: 106, h: 84, cls: 'aid-net blue' }) +
    I('gn-data', 108, 92, 'dataset', { w: 104, h: 30, cls: 'aid-word green hidden' }) +
    I('gn-real', 250, 52, '<div class="aid-imgh">real</div>' + pxGrid('gn-rp', range(49).map(function (p) { return DIGIT.charAt(p) === '#' ? 1 : 0; })),
      { w: 104, cls: 'aid-img green hidden' }) +
    I('gn-fake', 250, 184, '<div class="aid-imgh">fake</div>' + pxGrid('gn-fp', GR[0].px), { w: 104, cls: 'aid-img purple hidden' }) +
    I('gn-out', 558, 60, '<div class="hd">D says P(real)</div>' +
      '<div class="aid-prow green"><span>real</span><span class="aid-bar"><i id="gn-pr-bar"></i></span><b id="gn-pr-v">–</b></div>' +
      '<div class="aid-prow purple"><span>fake</span><span class="aid-bar"><i id="gn-pf-bar"></i></span><b id="gn-pf-v">–</b></div>' +
      '<div class="field"><i>D accuracy</i><b id="gn-acc">–</b></div>', { w: 226, cls: 'card blue' }) +
    I('gn-loss', 558, 248, '<div class="hd">losses</div>' +
      '<div class="field"><i>loss_d</i><b id="gn-ld">–</b></div>' +
      '<div class="field"><i>loss_g</i><b id="gn-lg">–</b></div>', { w: 226, cls: 'card red hidden' }) +
    GR.map(function (r, k) {
      return I('gn-t' + k, 26 + k * 78, 316, pxGrid('', r.px, 'aid-sm') + '<small>#' + r.n + '</small>', { w: 62, cls: 'aid-thumb purple hidden' });
    }).join('') +
    I('gn-tl', 340, 342, '← G’s fakes over training', { cls: 'label hidden' }) +
    moral(398, 'A GAN: G learns to fool D, D learns to catch G — until fakes look real'),
    steps: [
      { line: [17, 18], say: 'The <b>generator</b> G turns random noise <b>z</b> into an image — untrained, it makes a blurry blob.', run: function (a) {
        a.show('gn-z'); a.add('gn-G', 'glow');
        a.later(300, function () { a.send('gn-z', 'gn-G', '', 'aid-dotpk'); });
        a.later(900, function () { a.spawn('gn-fake', 'gn-G'); a.rm('gn-G', 'glow'); });
      }, wait: 2700 },
      { line: 19, say: 'The <b>discriminator</b> D sees a real digit and outputs P(real) = <b>' + GR[0].dr.toFixed(2) + '</b>.', run: function (a) {
        a.show('gn-data'); a.draw('gn-wdata'); a.spawn('gn-real', 'gn-data');
        a.later(600, function () { a.send('gn-real', 'gn-D', '', 'aid-dotpk'); a.add('gn-D', 'glow'); });
        a.later(1300, function () { gBars(a, GR[0], 'r'); });
      }, wait: 2800 },
      { line: 20, say: 'Shown the fake, D easily catches it: P(real) = <b>' + GR[0].df.toFixed(2) + '</b>.', run: function (a) {
        a.send('gn-fake', 'gn-D', '', 'aid-dotpk');
        a.later(700, function () { gBars(a, GR[0], 'f'); a.set('gn-acc', GR[0].acc.toFixed(2)); });
      }, wait: 2600 },
      { line: [21, 22, 23, 24, 25, 26, 27], say: 'Losses flow back: D is doing well (' + GR[0].ld.toFixed(2) + '); G, which wants D to say “real”, scores a high loss of ' + GR[0].lg.toFixed(2) + '.', run: function (a) {
        a.rm('gn-D', 'glow');
        a.show('gn-loss'); gLoss(a, GR[0]);
        a.later(500, function () { a.draw('gn-bd gn-bg'); a.send('gn-loss', 'gn-D', 'loss_d', 'bad'); });
        a.later(1100, function () { a.send('gn-D', 'gn-G', 'loss_g', 'bad'); a.flash('gn-G'); });
        a.later(1700, function () { a.show('gn-t0'); });
      }, wait: 3600 },
      { line: [17, 18, 19, 20], say: 'Round ' + GR[1].n + ': the fakes start to take shape and D grows less sure (' + GR[1].dr.toFixed(2) + ' vs ' + GR[1].df.toFixed(2) + ').', run: function (a) {
        gRound(a, 1);
      }, wait: 3200 },
      { line: [21, 22, 23], say: 'Round ' + GR[2].n + ': G’s loss falls to ' + GR[2].lg.toFixed(2) + ' while D’s rises to ' + GR[2].ld.toFixed(2) + ' — the forger is winning ground.', run: function (a) {
        gRound(a, 2);
      }, wait: 3200 },
      { line: 28, say: 'Round ' + GR[3].n + ': the fakes look real; D answers ≈ <b>0.5</b> for both — accuracy ' + GR[3].acc.toFixed(2) + ', a coin flip.', run: function (a) {
        gRound(a, 3);
        a.later(1500, function () { a.show('gn-tl'); });
        a.later(1500, function () { a.add('gn-out', 'glow'); a.add('gn-fake', 'glow'); });
      }, wait: 3600 },
      { say: 'After training, D is thrown away — G alone now draws new digits from fresh noise.', run: function (a) {
        a.rm('gn-out gn-fake', 'glow'); a.hide('gn-tl');
        a.rm('gn-bd gn-bg', 'drawn');
        a.show('moral');
      }, wait: 3800 }
    ]
  });

  window.AI_SCENES = (window.AI_SCENES || []).concat(S);
})();
