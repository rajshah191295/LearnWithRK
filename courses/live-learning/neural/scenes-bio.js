/* Neural Networks track, part 1 — how NATURE's neural networks work (neuron, spike, synapse,
 * Hebbian learning) and the bridge to the artificial neuron.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the same fixed data the code describes (the membrane
 * trace is produced by the exact leaky integrate-and-fire loop shown in the code), and every
 * step's end state is static, so fast-forward (a.instant) lands on the same picture as playback.
 * CSS classes for these scenes live in track-bio.css (nb-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  /* number → display text with a real minus sign */
  var num = function (v, d) {
    var s = d === undefined ? String(v) : v.toFixed(d);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  var sgn = function (v, d) { return (v >= 0 ? '+' : '') + num(v, d); };
  var path = function (id, d, cls) { return '<path' + (id ? ' id="' + id + '"' : '') + ' class="' + cls + '" d="' + d + '"/>'; };
  /* dashed leader line from a label to the thing it names (SVG, toggled with nb-off) */
  var dpath = function (id, d, cls) { return '<path id="' + id + '" class="' + cls + '" d="' + d + '" pathLength="1"/>'; };
  var lead = function (id, x1, y1, x2, y2) { return path(id, 'M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2, 'nb-lead nb-off'); };
  /* two-line label: name + what it does */
  var tag = function (id, x, y, w, name, verb) {
    return I(id, x, y, '<b>' + name + '</b>' + (verb ? '<small>' + verb + '</small>' : ''), { w: w, cls: 'nb-tag hidden' });
  };

  /* A neuron drawn around its soma at (ox, oy), scaled by k; AE = where the axon ends (local units).
   * Returns markup plus absolute points (dendrite tips, nodes of Ranvier, terminal bulbs). */
  function neuron(p, ox, oy, k, AE, nSeg) {
    var T = function (x, y) { return [Math.round(ox + k * x), Math.round(oy + k * y)]; };
    var g = function (id, inner) { return '<g id="' + p + id + '" class="nb-part">' + inner + '</g>'; };
    var dend = g('dend',
      path('', 'M-36,-18 C-58,-38 -80,-62 -100,-90 M-40,0 L-112,-4 M-33,24 C-55,46 -75,66 -95,88 M-12,-38 C-14,-64 -16,-88 -22,-112', 'nb-dm') +
      path('', 'M-80,-62 L-124,-70 M-100,-90 L-104,-122 M-100,-90 L-132,-102 M-86,-3 L-124,-32 M-112,-4 L-150,6 M-75,66 L-122,72 M-95,88 L-104,112 M-16,-84 L14,-104 M-22,-112 L-44,-126', 'nb-db'));
    var soma = g('soma', '<circle class="nb-body" cx="0" cy="0" r="40"/><circle class="nb-nuc" cx="0" cy="-14" r="9"/>');
    var hill = g('hill', '<path class="nb-body" d="M33,-22 L72,-5 L72,5 L33,22 Z"/>');
    var axon = g('axon', path('', 'M72,0 L' + AE + ',0', 'nb-ax'));
    var st = 84, en = AE - 12, gap = 14, len = (en - st - (nSeg - 1) * gap) / nSeg, segs = '', nodes = [];
    range(nSeg).forEach(function (s) {
      var x = st + s * (len + gap);
      segs += '<rect x="' + x.toFixed(1) + '" y="-12" width="' + len.toFixed(1) + '" height="24" rx="11"/>';
      if (s > 0) nodes.push(T(x - gap / 2, 0));
    });
    var myel = g('myel', segs);
    var B = [[AE + 70, -65], [AE + 90, -20], [AE + 90, 25], [AE + 70, 70]];
    var term = g('term', B.map(function (b) {
      return path('', 'M' + AE + ',0 C' + (AE + 30) + ',0 ' + (AE + 40) + ',' + b[1] + ' ' + (b[0] - 8) + ',' + b[1], 'nb-db');
    }).join('') + B.map(function (b) { return '<circle class="nb-body" cx="' + b[0] + '" cy="' + b[1] + '" r="9"/>'; }).join(''));
    return {
      svg: '<g transform="translate(' + ox + ' ' + oy + ') scale(' + k + ')" class="nb-neuron">' + dend + axon + myel + term + hill + soma + '</g>',
      tips: [T(-100, -90), T(-150, 6), T(-95, 88)],
      soma: T(0, 0), hill: T(62, 0), axEnd: T(AE, 0), nodes: nodes,
      bulbs: B.map(function (b) { return T(b[0], b[1]); })
    };
  }

  var S = [];

  /* ======================= 1. The Biological Neuron ======================= */
  var N1 = neuron('bn-', 190, 165, 1, 410, 4);
  var BN_IN = [6, 5, 7];                                        /* mV pushed in by three inputs */
  var BN_V = -70 + BN_IN.reduce(function (s, x) { return s + x; }, 0); /* −52 mV ≥ −55 → spike */
  var bnParts = ['dend', 'soma', 'hill', 'axon', 'term'];
  var bnFocus = function (a, part, t) {
    a.rm(bnParts.concat(['myel']).map(function (q) { return 'bn-' + q; }), 'nb-hot');
    if (part) { tone(a, 'bn-' + part, t); a.add('bn-' + part, 'nb-hot'); }
  };
  S.push({
    id: 'bio-neuron', title: 'The Biological Neuron', pillar: 'Nature', section: 'The brain', file: 'neuron.py',
    tag: 'A living cell that <b>receives</b> signals, <b>adds them up</b>, and <b>fires</b> its own signal onward.',
    code: [
      'class Neuron:',
      '    def __init__(self):',
      '        # dendrites: receive inputs',
      '        self.dendrites = []',
      '        # soma: integrates (adds up)',
      '        self.v = -70.0      # mV, resting',
      '        # axon hillock: decides',
      '        self.v_th = -55.0   # mV, thresh.',
      '        # myelinated axon: carries spike',
      '        self.myelin = True',
      '        # axon terminals: send onward',
      '        self.terminals = []',
      '',
      '    def receive(self, inputs):',
      '        self.v += sum(inputs)    # soma',
      '        if self.v >= self.v_th:  # hillock',
      '            return "spike"       # -> axon',
      '        return None',
      '',
      '# ~86 billion neurons in a human brain',
      '# ~1,000-10,000 synapses each (approx.)'
    ].join('\n'),
    html: svg(
      '<g id="bn-all" class="nb-s nb-off">' + N1.svg + '</g>' +
      lead('bn-l-dend', 74, 296, 84, 280) + lead('bn-l-soma', 192, 296, 190, 207) +
      lead('bn-l-hill', 310, 296, 250, 178) + lead('bn-l-axon', 456, 296, 456, 180) +
      lead('bn-l-term', 656, 296, 668, 246) +
      lead('bn-l-myel', 360, 132, 390, 154) + lead('bn-l-node', 500, 132, 433, 162)) +
      I('bn-v', 154, 166, '−70 mV', { w: 72, h: 18, cls: 'nb-val hidden' }) +
      tag('bn-t-dend', 18, 296, 112, 'dendrites', 'receive') +
      tag('bn-t-soma', 136, 296, 112, 'soma', 'integrates') +
      tag('bn-t-hill', 254, 296, 112, 'axon hillock', 'decides') +
      tag('bn-t-axon', 400, 296, 112, 'axon', 'carries') +
      tag('bn-t-term', 600, 296, 112, 'terminals', 'send') +
      I('bn-t-myel', 300, 108, '<b>myelin</b> sheath', { w: 120, cls: 'nb-mini hidden' }) +
      I('bn-t-node', 440, 108, '<b>node</b> of Ranvier', { w: 150, cls: 'nb-mini hidden' }) +
      I('bn-spk', 228, 112, 'spike!', { w: 64, cls: 'nb-spk hidden' }) +
      I('bn-s0', 20, 352, '<b>~86 billion</b> neurons', { w: 236, cls: 'nb-stat blue hidden' }) +
      I('bn-s1', 270, 352, '<b>~1,000–10,000</b> synapses each', { w: 270, cls: 'nb-stat green hidden' }) +
      I('bn-s2', 554, 352, '<b>~100 trillion</b> in total', { w: 226, cls: 'nb-stat purple hidden' }) +
      moral(398, 'A neuron collects inputs, adds them up, and fires if they cross a threshold'),
    steps: [
      { line: 0, say: 'A <b>neuron</b> is a living cell built to pass electrical signals to other cells.', run: function (a) {
        a.rm('bn-all', 'nb-off');
      }, wait: 2200 },
      { line: [2, 3], say: '<b>Dendrites</b> branch out to <b>receive</b> signals from other neurons.', run: function (a) {
        bnFocus(a, 'dend', 'blue'); a.show('bn-t-dend'); a.rm('bn-l-dend', 'nb-off');
        N1.tips.forEach(function (t) { a.send(t, N1.soma, '', 'nb-dot'); });
      }, wait: 2400 },
      { line: [4, 5], say: 'The <b>soma</b> (cell body) <b>integrates</b>: it adds up everything arriving, resting near −70 mV.', run: function (a) {
        bnFocus(a, 'soma', 'purple'); a.show('bn-t-soma bn-v'); a.rm('bn-l-soma', 'nb-off');
      }, wait: 2600 },
      { line: [6, 7], say: 'The <b>axon hillock</b> <b>decides</b>: if the total crosses about −55 mV, the neuron fires.', run: function (a) {
        bnFocus(a, 'hill', 'amber'); a.show('bn-t-hill'); a.rm('bn-l-hill', 'nb-off');
      }, wait: 2600 },
      { line: [8, 9], say: 'The <b>axon</b> carries the spike away, insulated by <b>myelin</b> with gaps called <b>nodes of Ranvier</b>.', run: function (a) {
        bnFocus(a, 'axon', 'gray'); tone(a, 'bn-myel', 'gray'); a.add('bn-myel', 'nb-hot');
        a.show('bn-t-axon bn-t-myel bn-t-node'); a.rm('bn-l-axon bn-l-myel bn-l-node', 'nb-off');
      }, wait: 2900 },
      { line: [10, 11], say: '<b>Axon terminals</b> <b>send</b> the signal on to the next neurons at synapses.', run: function (a) {
        bnFocus(a, 'term', 'green'); a.show('bn-t-term'); a.rm('bn-l-term', 'nb-off');
      }, wait: 2400 },
      { line: [13, 14, 15, 16], say: 'Signals flow one way: inputs +6 +5 +7 lift −70 to <b>−52 mV</b> ≥ −55, so it <b>spikes</b>.', run: function (a) {
        bnFocus(a, null);
        a.text('bn-v', '−70 mV'); a.hide('bn-spk');
        N1.tips.forEach(function (t, i) { a.send(t, N1.soma, '+' + BN_IN[i], 'nb-small'); });
        a.later(800, function () { a.set('bn-v', num(BN_V) + ' mV'); a.add('bn-soma', 'nb-hot'); });
        a.later(1200, function () { a.show('bn-spk'); a.add('bn-hill', 'nb-hot'); a.send(N1.hill, N1.axEnd, '', 'nb-dot'); });
        a.later(2000, function () { N1.bulbs.forEach(function (b) { a.send(N1.axEnd, b, '', 'nb-dot'); }); a.add('bn-term', 'nb-hot'); });
      }, wait: 3400 },
      { line: [19, 20], say: 'A human brain has <b>~86 billion</b> neurons, each with roughly <b>thousands</b> of synapses.', run: function (a) {
        bnFocus(a, null); a.hide('bn-spk');
        a.show('bn-s0'); a.later(300, function () { a.show('bn-s1'); }); a.later(600, function () { a.show('bn-s2'); });
      }, wait: 2800 },
      { say: 'Next: what that “spike” actually is.', run: function (a) {
        a.hide('bn-s0 bn-s1 bn-s2'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. The Action Potential ======================= */
  /* Leaky integrate-and-fire, exactly as in the code: dt 0.5 ms, tau 10 ms, 300 steps = 150 ms */
  var AP = { dt: 0.5, tau: 10, rest: -70, th: -55, peak: 40, reset: -75, tref: 2 };
  AP.I = range(300).map(function (k) { return k < 40 ? 0 : k < 100 ? 12 : k < 200 ? 20 : 35; });
  (function () {
    var v = AP.rest, ref = 0;
    AP.tr = AP.I.map(function (Ik) {
      if (ref > 0) { v = AP.reset; ref = ref - AP.dt; }
      else if (v >= AP.th) { v = AP.peak; ref = AP.tref; }
      else { v += AP.dt * (AP.rest - v + Ik) / AP.tau; }
      return v;
    });
    AP.spikes = [];
    AP.tr.forEach(function (x, k) { if (x === AP.peak) AP.spikes.push(k); });   /* 3 in 50–100 ms, 5 in 100–150 ms */
  })();
  var apX = function (t) { return 70 + t * 3; };                 /* 150 ms → 450 px */
  var apY = function (v) { return 60 + (40 - v) * 230 / 120; }; /* +40 → 60, −80 → 290 */
  var APW = [[0, 40], [40, 100], [100, 200], [200, 300]];      /* sample windows: rest, weak, strong, stronger */
  var apSeg = function (w) {
    var k0 = APW[w][0], d = k0 === 0 ? 'M' + apX(0) + ',' + apY(AP.rest).toFixed(1) : 'M' + apX(k0 * AP.dt).toFixed(1) + ',' + apY(AP.tr[k0 - 1]).toFixed(1);
    for (var k = k0; k < APW[w][1]; k++) d += ' L' + apX((k + 1) * AP.dt).toFixed(1) + ',' + apY(AP.tr[k]).toFixed(1);
    return d;
  };
  var apCount = function (w) { return AP.spikes.filter(function (k) { return k >= APW[w][0] && k < APW[w][1]; }).length; };
  var apLast = function (w) { return AP.tr[APW[w][1] - 1]; };
  var apTick = function (id, x, y, txt, w, cls) { return I(id, x, y, txt, { w: w || 44, cls: 'nb-tick ' + (cls || '') }); };
  var AN = [82, 154, 226, 298, 370];                           /* nodes of Ranvier on the small axon */
  /* inset (schematic spike): its own 221 x 150 box, −80…+40 mV */
  var inY = function (v) { return (8 + (40 - v) * 134 / 120).toFixed(1); };
  var inset = '<svg class="nb-inset" viewBox="0 0 221 150" width="221" height="150" aria-hidden="true">' +
    '<rect id="ap-i-ref" class="nb-refr nb-s nb-off" x="78" y="4" width="72" height="142" rx="4"/>' +
    path('', 'M26,' + inY(-55) + ' L216,' + inY(-55), 'nb-thr') +
    path('', 'M26,' + inY(-70) + ' L216,' + inY(-70), 'nb-restl') +
    dpath('ap-i-pre', 'M28,' + inY(-70) + ' L60,' + inY(-70) + ' C70,' + inY(-70) + ' 74,' + inY(-60) + ' 78,' + inY(-55), 'nb-ins') +
    dpath('ap-i-rise', 'M78,' + inY(-55) + ' C82,60 86,20 92,8', 'nb-ins') +
    dpath('ap-i-fall', 'M92,8 C98,30 104,110 110,' + inY(-78), 'nb-ins') +
    dpath('ap-i-under', 'M110,' + inY(-78) + ' C125,' + inY(-80) + ' 150,' + inY(-73) + ' 213,' + inY(-70), 'nb-ins') +
    '<text class="nb-svt" x="0" y="14">+40</text><text class="nb-svt" x="0" y="' + (+inY(-55) + 4) + '">−55</text>' +
    '<text class="nb-svt" x="0" y="' + (+inY(-70) + 10) + '">−70</text>' +
    '<text id="ap-i-na" class="nb-svt nb-g nb-s nb-off" x="30" y="58">Na⁺ in</text>' +
    '<text id="ap-i-k" class="nb-svt nb-r nb-s nb-off" x="104" y="44">K⁺ out</text>' +
    '<text id="ap-i-hy" class="nb-svt nb-p nb-s nb-off" x="128" y="' + (+inY(-70) - 8) + '">hyperpolarised</text>' +
    '<text id="ap-i-rl" class="nb-svt nb-a nb-s nb-off" x="152" y="76">refractory</text>' +
    '</svg>';
  S.push({
    id: 'action-potential', title: 'The Action Potential', pillar: 'Nature', section: 'The brain', file: 'lif.py',
    tag: 'Push the voltage past a threshold and the neuron fires an <b>all-or-nothing spike</b>.',
    code: [
      'import numpy as np',
      '',
      'dt, tau = 0.5, 10.0            # ms',
      'v_rest, v_th = -70.0, -55.0    # mV',
      'v_peak, v_reset = 40.0, -75.0  # mV',
      't_ref = 2.0                    # ms',
      '',
      '# input drive R*I in mV, 150 ms',
      'I = np.zeros(300)',
      'I[40:100] = 12     # weak',
      'I[100:200] = 20    # strong',
      'I[200:300] = 35    # stronger',
      '',
      'v, ref, trace = v_rest, 0.0, []',
      'for k in range(len(I)):',
      '    if ref > 0:              # refractory',
      '        v, ref = v_reset, ref - dt',
      '    elif v >= v_th:          # threshold',
      '        v, ref = v_peak, t_ref  # spike!',
      '    else:                   # leak + input',
      '        v += dt*(v_rest - v + I[k])/tau',
      '    trace.append(v)'
    ].join('\n'),
    html: svg(
      '<rect id="ap-b1" class="nb-band nb-s nb-off" x="130" y="56" width="90" height="236"/>' +
      '<rect id="ap-b2" class="nb-band nb-s nb-off" x="220" y="56" width="150" height="236"/>' +
      '<rect id="ap-b3" class="nb-band nb-s nb-off" x="370" y="56" width="150" height="236"/>' +
      AP.spikes.map(function (k, i) {
        return '<rect id="ap-r' + i + '" class="nb-refr nb-s nb-off" x="' + apX((k + 1) * AP.dt).toFixed(1) + '" y="56" width="' + (AP.tref * 3 + 1.5) + '" height="236"/>';
      }).join('') +
      path('', 'M70,54 L70,292 L522,292', 'nb-axis') +
      path('ap-thr', 'M70,' + apY(-55) + ' L520,' + apY(-55), 'nb-thr') +
      path('', 'M70,' + apY(-70) + ' L520,' + apY(-70), 'nb-restl') +
      path('ap-pk', 'M70,' + apY(40) + ' L520,' + apY(40), 'nb-pkl nb-s nb-off') +
      range(4).map(function (w) { return LL.wire('ap-s' + w, apSeg(w), { marker: 'none', cls: 'nb-trace' }); }).join('') +
      path('', 'M70,368 L400,368', 'nb-sax') +
      range(4).map(function (s) { return '<rect class="nb-smy" x="' + (AN[s] + 6) + '" y="359" width="60" height="18" rx="8"/>'; }).join('') +
      AN.map(function (x, i) { return '<circle id="ap-n' + i + '" class="nb-snode" cx="' + x + '" cy="368" r="5"/>'; }).join('')) +
      I('ap-title', 20, 20, '<b>membrane voltage</b> (mV) over time', { cls: 'label' }) +
      I('ap-v', 300, 14, 'v = −70.0 mV', { w: 150, cls: 'chip blue nb-center' }) +
      apTick('ap-y40', 20, apY(40) - 8, '+40') + apTick('ap-y0', 20, apY(0) - 8, '0') +
      apTick('ap-y55', 20, apY(-55) - 9, '−55', 44, 'nb-tr') + apTick('ap-y70', 20, apY(-70) - 6, '−70') +
      I('ap-thl', 74, apY(-55) - 20, 'threshold', { w: 80, cls: 'nb-tick nb-tr' }) +
      I('ap-rsl', 74, apY(-70) + 2, 'rest', { w: 40, cls: 'nb-tick' }) +
      [[0, 'rest', 70], [1, 'weak', 130], [2, 'strong', 220], [3, 'stronger', 370]].map(function (b) {
        var wd = [60, 90, 150, 100][b[0]]; if (b[0] === 3) b[2] = 395;
        return I('ap-bl' + b[0], b[2], 295, b[1], { w: wd, cls: 'nb-tick nb-center nb-bl hidden' });
      }).join('') +
      I('ap-tl', 480, 295, '150 ms', { w: 44, cls: 'nb-tick' }) +
      I('ap-il', 20, 318, 'input', { w: 44, cls: 'nb-tick' }) +
      [[0, 70, 60], [1, 130, 90], [2, 220, 150], [3, 370, 150]].map(function (b) {
        var h = Math.max(2, AP.I[APW[b[0]][0]] * 0.6);
        return I('ap-in' + b[0], b[1], 340 - h, '', { w: b[2], h: h, cls: 'nb-inbar hidden' });
      }).join('') +
      I('ap-axl', 410, 359, 'axon (myelinated)', { w: 120, cls: 'nb-tick hidden' }) +
      I('ap-jump', AN[0] - 9, 359, '', { w: 18, h: 18, cls: 'nb-jump hidden' }) +
      I('ap-ins', 545, 50, '<div class="hd">one spike, zoomed</div>' + inset, { w: 245, h: 206, cls: 'card gray' }) +
      I('ap-rate', 545, 266, '<div class="hd">spikes per 50 ms</div>' +
        '<div class="field"><i>weak · 12</i><b id="ap-c1">–</b></div>' +
        '<div class="field"><i>strong · 20</i><b id="ap-c2">–</b></div>' +
        '<div class="field"><i>stronger · 35</i><b id="ap-c3">–</b></div>', { w: 245, cls: 'card blue' }) +
      moral(398, 'Neurons speak in spikes: every spike is the same size — strength is in the rate'),
    steps: [
      { line: [2, 3, 13], say: 'At rest the inside of a neuron sits at about <b>−70 mV</b>.', run: function (a) {
        a.draw('ap-s0'); a.show('ap-bl0 ap-in0');
        a.later(900, function () { a.set('ap-v', 'v = ' + num(apLast(0), 1) + ' mV'); });
      }, wait: 2400 },
      { line: [9, 19, 20], say: 'Weak input pushes the voltage up, but it levels off below the <b>−55 mV</b> threshold: no spike.', run: function (a) {
        a.draw('ap-s1'); a.show('ap-bl1 ap-in1'); a.rm('ap-b1', 'nb-off'); tone(a, 'ap-v', 'blue');
        a.later(1000, function () { a.set('ap-v', 'v = ' + num(apLast(1), 1) + ' mV'); a.set('ap-c1', apCount(1) + ' spikes'); });
      }, wait: 3000 },
      { line: [10, 17, 18], say: 'Stronger input crosses threshold: Na⁺ rushes in and the voltage spikes to about <b>+40 mV</b>.', run: function (a) {
        a.draw('ap-s2'); a.show('ap-bl2 ap-in2'); a.add('ap-b1', 'nb-off'); a.rm('ap-b2', 'nb-off');
        a.draw('ap-i-pre ap-i-rise'); tone(a, 'ap-ins', 'green'); a.rm('ap-i-na', 'nb-off');
        a.later(1000, function () { a.set('ap-v', 'v = ' + num(apLast(2), 1) + ' mV'); a.set('ap-c2', apCount(2) + ' spikes'); tone(a, 'ap-v', 'green'); });
      }, wait: 3200 },
      { line: [4, 16], say: 'Then K⁺ flows out (<b>repolarisation</b>) and the voltage dips below rest (<b>hyperpolarisation</b>).', run: function (a) {
        a.draw('ap-i-fall'); tone(a, 'ap-ins', 'red'); a.rm('ap-i-k', 'nb-off');
        a.later(700, function () { a.draw('ap-i-under'); a.rm('ap-i-hy', 'nb-off'); tone(a, 'ap-ins', 'purple'); });
      }, wait: 3000 },
      { line: [5, 15, 16], say: 'During the <b>refractory period</b> (2 ms here) the neuron cannot fire again.', run: function (a) {
        tone(a, 'ap-ins', 'amber'); a.rm('ap-i-ref ap-i-rl', 'nb-off');
        a.rm('ap-r0 ap-r1 ap-r2', 'nb-off');
      }, wait: 2800 },
      { line: [11, 21], say: 'Even stronger input gives <b>more frequent</b> spikes, not bigger ones: all peak at +40 mV.', run: function (a) {
        a.draw('ap-s3'); a.show('ap-bl3 ap-in3 ap-tl'); a.add('ap-b2', 'nb-off'); a.rm('ap-b3', 'nb-off');
        a.rm('ap-r3 ap-r4 ap-r5 ap-r6 ap-r7', 'nb-off');
        a.later(1000, function () {
          a.set('ap-v', 'v = ' + num(apLast(3), 1) + ' mV'); a.set('ap-c3', apCount(3) + ' spikes');
          a.rm('ap-pk', 'nb-off'); tone(a, 'ap-rate', 'green');
        });
      }, wait: 3400 },
      { line: 18, say: 'Each spike travels down the axon, <b>jumping</b> from node to node along the myelin (saltatory).', run: function (a) {
        a.add('ap-b3', 'nb-off'); a.show('ap-axl ap-jump');
        AN.forEach(function (x, i) {
          a.later(i * 380, function () { a.move('ap-jump', x - 9, 359); a.add('ap-n' + i, 'nb-lit'); });
        });
      }, wait: 3000 },
      { say: 'Information is carried by <b>when</b> and <b>how often</b> a neuron fires.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. The Synapse ======================= */
  /* illustrative strengths (scaled up for clarity) — the sum crosses threshold: −70 + 16 = −54 */
  var SY = [['A', 5, 'exc'], ['B', 8, 'exc'], ['C', 6, 'exc'], ['D', -3, 'inh']];
  var SY_RX = [150, 215, 285, 350];                             /* released vesicles / receptors (x) */
  var SY_RY = [96, 138, 180, 222];
  var syMx = function (v) { return 490 + (v + 75) * 11.2; };   /* −75 … −50 mV → 490 … 770 px */
  var SY_RUN = [-70];
  SY.forEach(function (s) { SY_RUN.push(SY_RUN[SY_RUN.length - 1] + s[1]); });   /* −70, −65, −57, −51, −54 */
  var syVes = [[170, 118], [310, 118], [150, 180], [215, 184], [285, 184], [350, 180]];
  var syNt = [];
  SY_RX.forEach(function (x, i) { syNt.push(['sy-nt' + (2 * i), x - 8, i + 2], ['sy-nt' + (2 * i + 1), x + 8, i + 2]); });
  var syMark = function (a, v) { a.move('sy-mk', syMx(v) - 7, 300); a.set('sy-v', 'v = ' + num(v) + ' mV'); };
  S.push({
    id: 'synapse', title: 'The Synapse', pillar: 'Nature', section: 'The brain', file: 'synapse.py',
    tag: 'Neurons talk across a tiny gap using <b>chemicals</b>; each connection has a <b>strength</b>.',
    code: [
      '# one spike crossing a synapse',
      'def synapse(spike, strength):',
      '    if not spike:',
      '        return 0.0',
      '    # vesicles release transmitter,',
      '    # receptors open ion channels',
      '    return strength       # mV (PSP)',
      '',
      '# strengths, mV per spike (scaled)',
      'syn = {"A": +5.0, "B": +8.0,  # excit.',
      '       "C": +6.0, "D": -3.0}  # D: inhib.',
      '',
      'v = -70.0                  # rest',
      'for name, s in syn.items():',
      '    v += synapse(True, s)  # sum',
      'fires = v >= -55.0         # -54: True'
    ].join('\n'),
    html: svg(
      '<g id="sy-pre" class="nb-part">' + path('', 'M220,40 L220,64 C140,72 100,110 100,160 L100,204 Q100,220 116,220 L384,220 Q400,220 400,204 L400,160 C400,110 360,72 260,64 L260,40', 'nb-body') + '</g>' +
      '<g id="sy-post" class="nb-part">' + path('', 'M70,252 L430,252 L430,330 Q430,345 415,345 L85,345 Q70,345 70,330 Z', 'nb-body') + '</g>') +
      I('sy-l-pre', 272, 40, '<b>axon terminal</b> (sender)', { w: 190, cls: 'nb-mini' }) +
      I('sy-l-cleft', 14, 226, '<b>cleft</b>', { w: 54, cls: 'nb-mini' }) +
      I('sy-l-post', 110, 312, '<b>next neuron</b> (receiver)', { w: 280, cls: 'nb-mini nb-center' }) +
      syVes.map(function (p, i) { return I('sy-ves' + i, p[0] - 14, p[1] - 14, '', { w: 28, h: 28, cls: 'nb-ves purple' }); }).join('') +
      SY_RX.map(function (x, i) { return I('sy-rec' + i, x - 15, 252, '', { w: 30, h: 14, cls: 'nb-rec gray' }); }).join('') +
      syNt.map(function (n) { return I(n[0], n[1] - 5, 231, '', { w: 10, h: 10, cls: 'nb-nt purple hidden' }); }).join('') +
      I('sy-epsp', 120, 278, 'excitatory · +5 mV → toward firing', { w: 260, cls: 'chip green nb-center hidden' }) +
      I('sy-panel', 470, 50, '<div class="hd">next neuron’s inputs</div>', { w: 315, h: 335, cls: 'card gray' }) +
      SY.map(function (s, i) {
        return I('sy-r' + i, 484, SY_RY[i], '<i class="nb-sid">' + s[0] + '</i><span class="nb-styp">' + s[2] + '</span>' +
          '<span class="nb-bar"><i id="sy-r' + i + '-bar" style="width:' + (Math.abs(s[1]) * 12) + 'px"></i></span><b>' + sgn(s[1], 1) + '</b>',
          { w: 288, h: 34, cls: 'nb-srow ' + (s[1] > 0 ? 'green' : 'red') });
      }).join('') +
      I('sy-w', 596, 262, 'strength ≈ <b>weight w</b>', { w: 176, cls: 'nb-mini nb-center hidden' }) +
      I('sy-v', 490, 286, 'v = −70 mV', { w: 140, cls: 'nb-tick' }) +
      I('sy-track', 490, 318, '<i class="nb-tk" style="left:' + (syMx(-70) - 490) + 'px"></i><i class="nb-tk nb-tkr" style="left:' + (syMx(-55) - 490) + 'px"></i>', { w: 280, h: 10, cls: 'nb-track' }) +
      I('sy-mk', syMx(-70) - 7, 300, '', { w: 14, h: 14, cls: 'nb-mk' }) +
      I('sy-t70', syMx(-70) - 30, 334, '−70 rest', { w: 60, cls: 'nb-tick nb-center' }) +
      I('sy-t55', syMx(-55) - 40, 334, '−55 fire', { w: 80, cls: 'nb-tick nb-center nb-tr' }) +
      I('sy-fire', 650, 280, 'FIRES', { w: 64, cls: 'nb-spk hidden' }) +
      moral(398, 'Synapses are adjustable connections — their strengths are what learning changes'),
    steps: [
      { line: 1, say: 'A <b>spike</b> arrives at the axon terminal: this is the sending side of a <b>synapse</b>.', run: function (a) {
        a.send([240, 30], [240, 140], 'spike'); tone(a, 'sy-pre', 'amber'); a.add('sy-pre', 'nb-hot');
      }, wait: 2400 },
      { line: [4], say: 'Ca²⁺ flows in, so <b>vesicles</b> fuse with the membrane and release <b>neurotransmitter</b> into the cleft.', run: function (a) {
        a.rm('sy-pre', 'nb-hot');
        a.send([60, 196], [126, 196], 'Ca²⁺', 'nb-small');
        [2, 3, 4, 5].forEach(function (v) { a.move('sy-ves' + v, syVes[v][0] - 14, 194); });
        a.later(650, function () {
          a.add('sy-ves2 sy-ves3 sy-ves4 sy-ves5', 'nb-fused');
          syNt.forEach(function (n) { a.spawn(n[0], [syVes[n[2]][0], 210]); });
        });
      }, wait: 2800 },
      { line: [5], say: 'The transmitter crosses the cleft (~20 nm) and binds <b>receptors</b> on the next neuron.', run: function (a) {
        syNt.forEach(function (n, i) { a.move(n[0], n[1] - 5, 247); });
        a.later(600, function () { tone(a, 'sy-rec0 sy-rec1 sy-rec2 sy-rec3', 'purple'); });
      }, wait: 2600 },
      { line: [6, 9], say: 'At an <b>excitatory</b> synapse, ions flow in and push the next neuron <b>toward</b> firing.', run: function (a) {
        tone(a, 'sy-post', 'green'); a.add('sy-post', 'nb-hot'); a.show('sy-epsp');
        tone(a, 'sy-panel', 'green'); a.add('sy-r0', 'nb-pick'); a.flash('sy-r0');
      }, wait: 2600 },
      { line: [10], say: 'Other synapses are <b>inhibitory</b> (e.g. GABA): they push the next neuron <b>away</b> from firing.', run: function (a) {
        a.rm('sy-post', 'nb-hot'); a.rm('sy-r0', 'nb-pick');
        tone(a, 'sy-panel', 'red'); a.add('sy-r3', 'nb-pick'); a.flash('sy-r3');
      }, wait: 2600 },
      { line: [8, 9, 10], say: '<b>Synaptic strength</b> = how much one spike moves the next neuron. This becomes a <b>weight</b>.', run: function (a) {
        a.rm('sy-r3', 'nb-pick'); tone(a, 'sy-panel', 'purple');
        a.add('sy-r0 sy-r1 sy-r2 sy-r3', 'nb-pick'); a.show('sy-w');
      }, wait: 2800 },
      { line: [12, 13, 14, 15], say: 'The next neuron <b>sums</b> its inputs: −70 +5 +8 +6 −3 = <b>−54 mV</b> ≥ −55, so it fires.', run: function (a) {
        a.rm('sy-r0 sy-r1 sy-r2 sy-r3', 'nb-pick'); a.hide('sy-w sy-fire');
        syMark(a, -70);
        SY.forEach(function (s, i) {
          a.later(i * 650, function () {
            a.send('sy-r' + i, [syMx(SY_RUN[i + 1]), 307], sgn(s[1]), s[1] > 0 ? 'ok' : 'bad');
            a.add('sy-r' + i, 'nb-pick');
          });
          a.later(i * 650 + 650, function () { syMark(a, SY_RUN[i + 1]); });
        });
        a.later(4 * 650 + 200, function () { a.show('sy-fire'); tone(a, 'sy-panel', 'green'); });
      }, wait: 4200 },
      { say: 'Real inputs are tiny (~0.1–1 mV each), so a neuron needs <b>many</b> arriving together.', run: function (a) {
        a.show('moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 4. How the Brain Learns ======================= */
  /* Hebb: w += eta * x * y (LTP); unused synapses decay (LTD); weights clipped to [0, 1] */
  var HB = { eta: 0.2, decay: 0.1, theta: 0.5, w0: [0.1, 1.0, 0.4] };
  HB.ws = [HB.w0.slice()];
  (function () {
    var w = HB.w0.slice(), x = [1, 1, 0];
    for (var t = 0; t < 3; t++) {
      var y = (w[0] * x[0] + w[1] * x[1] + w[2] * x[2]) >= HB.theta ? 1 : 0;
      w = w.map(function (wi, i) { return wi + HB.eta * x[i] * y - (x[i] === 0 ? HB.decay : 0); });
      w = w.map(function (wi) { return Math.min(1, Math.max(0, wi)); });
      HB.ws.push(w.slice());
    }
  })();                                                         /* bell: .1 .3 .5 .7 · light: .4 .3 .2 .1 */
  var HBI = [['hb-bell', '🔔', 'bell', 100], ['hb-food', '🍖', 'food', 200], ['hb-light', '💡', 'light', 300]];
  var HBO = [380, 200];
  var hbE = function (i) { return HBI[i][0] + '-e'; };
  var hbSW = function (w) { return (1.5 + 9 * w).toFixed(1) + 'px'; };
  var hbW = function (a, w) {
    range(3).forEach(function (i) { a.css(hbE(i), 'stroke-width', hbSW(w[i])); a.text(HBI[i][0] + '-w', 'w ' + w[i].toFixed(1)); });
  };
  var hbReset = function (a) {
    a.rm('hb-bell hb-food hb-light hb-out', 'glow'); tone(a, 'hb-bell hb-food hb-light', 'gray'); tone(a, 'hb-out', 'gray');
    a.rm('hb-bell-e hb-food-e hb-light-e', 'nb-act');
  };
  var hbFire = function (a, ids, edges) { tone(a, ids, 'amber'); a.add(ids, 'glow'); a.add(edges, 'nb-act'); };
  var hbTrial = function (t) {
    return function (a) {
      hbReset(a); hbW(a, HB.ws[t - 1]);
      hbFire(a, 'hb-bell hb-food', 'hb-bell-e hb-food-e');
      a.send([132, 100], HBO, '', 'nb-dot'); a.send([132, 200], HBO, '', 'nb-dot');
      var s = HB.ws[t - 1][0] + HB.ws[t - 1][1];
      a.set('hb-sum', 'Σ = ' + HB.ws[t - 1][0].toFixed(1) + ' + 1.0 = ' + s.toFixed(1) + ' ≥ 0.5 → y = 1');
      tone(a, 'hb-sum', 'green');
      a.later(700, function () { tone(a, 'hb-out', 'green'); a.add('hb-out', 'glow'); a.show('hb-dw hb-ltd'); });
      a.later(1300, function () {
        hbW(a, HB.ws[t]);
        a.show('hb-row' + t); a.flash('hb-bell-w', 'changed'); a.flash('hb-light-w', 'changed');
      });
    };
  };
  S.push({
    id: 'brain-learning', title: 'How the Brain Learns', pillar: 'Nature', section: 'The brain', file: 'hebb.py',
    tag: '“Neurons that <b>fire together</b> wire together”: co-activity strengthens a synapse.',
    code: [
      'import numpy as np',
      '',
      '# inputs: bell, food, light',
      'w = np.array([0.1, 1.0, 0.4])',
      'theta = 0.5          # fire threshold',
      'eta, decay = 0.2, 0.1',
      '',
      'def respond(x):      # salivate?',
      '    return float(w @ x >= theta)',
      '',
      'respond(np.array([1, 0, 0]))  # 0.0',
      '',
      'for trial in range(3):  # bell + food',
      '    x = np.array([1, 1, 0])',
      '    y = respond(x)            # 1.0',
      '    w += eta * x * y          # LTP',
      '    w[x == 0] -= decay        # LTD',
      '    w = np.clip(w, 0, 1)',
      '',
      'print(w)          # [0.7 1.  0.1]',
      'respond(np.array([1, 0, 0]))  # 1.0!'
    ].join('\n'),
    html: svg(
      HBI.map(function (h) { return path(h[0] + '-e', 'M132,' + h[3] + ' L' + (HBO[0] - 42) + ',' + HBO[1], 'nb-syn'); }).join('')) +
      HBI.map(function (h, i) {
        return I(h[0], 68, h[3] - 32, '<span class="nb-emo">' + h[1] + '</span><small>' + h[2] + '</small>', { w: 64, h: 64, cls: 'nb-cell gray' }) +
          I(h[0] + '-w', 196, h[3] + (HBO[1] - h[3]) * 0.3 - 13, 'w ' + HB.w0[i].toFixed(1), { w: 60, cls: 'nb-wl' });
      }).join('') +
      I('hb-out', HBO[0] - 42, HBO[1] - 42, '<span class="nb-emo">🤤</span><small>salivate</small>', { w: 84, h: 84, cls: 'nb-cell gray' }) +
      I('hb-th', HBO[0] - 42, HBO[1] + 50, 'θ = 0.5', { w: 84, cls: 'nb-tick nb-center' }) +
      I('hb-sum', 90, 344, 'Σ = w · x', { w: 380, cls: 'chip gray nb-center' }) +
      I('hb-ltp', 198, 92, 'LTP ↑', { w: 56, cls: 'nb-flag green hidden' }) +
      I('hb-ltdf', 198, 284, 'LTD ↓', { w: 56, cls: 'nb-flag red hidden' }) +
      I('hb-tab', 500, 50, '<div class="hd">weights after each trial</div>' +
        '<div class="nb-trow nb-th"><span></span><span>🔔 bell</span><span>💡 light</span></div>' +
        range(4).map(function (t) {
          return '<div class="nb-trow' + (t ? ' hidden' : '') + '" id="hb-row' + t + '"><span>' + (t ? 'trial ' + t : 'start') + '</span><b>' +
            HB.ws[t][0].toFixed(1) + '</b><b class="nb-lo">' + HB.ws[t][2].toFixed(1) + '</b></div>';
        }).join(''), { w: 285, cls: 'card purple' }) +
      I('hb-dw', 500, 270, 'bell: Δw = η·x·y = 0.2·1·1 = <b>+0.2</b>', { w: 285, cls: 'chip green nb-center hidden' }) +
      I('hb-ltd', 500, 312, 'light (unused): w −= <b>0.1</b>', { w: 285, cls: 'chip red nb-center hidden' }) +
      moral(398, 'Neurons that fire together wire together'),
    steps: [
      { line: [2, 3, 4], say: '<b>Food</b> already makes a dog salivate (strong synapse, 1.0); the <b>bell</b>’s synapse is weak (0.1).', run: function (a) {
        hbReset(a); hbW(a, HB.ws[0]); tone(a, 'hb-food', 'green');
      }, wait: 2800 },
      { line: [7, 8, 10], say: 'Ring the bell alone: 0.1 &lt; 0.5, so <b>no response</b>.', run: function (a) {
        hbReset(a); hbFire(a, 'hb-bell', 'hb-bell-e'); a.send([132, 100], HBO, '', 'nb-dot');
        a.set('hb-sum', 'Σ = 0.1 < 0.5 → y = 0'); tone(a, 'hb-sum', 'red');
        a.later(700, function () { a.flash('hb-out', 'shake'); });
      }, wait: 2600 },
      { line: [12, 13, 14, 15, 16], say: 'Trial 1: bell + food together, the dog salivates; the bell synapse <b>strengthens</b> to 0.3.', run: hbTrial(1), wait: 3200 },
      { line: [13, 14, 15, 16], say: 'Trial 2: fired together again, so it grows to <b>0.5</b>; the unused light synapse <b>weakens</b>.', run: hbTrial(2), wait: 3000 },
      { line: [13, 14, 15, 16, 17], say: 'Trial 3: bell synapse <b>0.7</b>, light synapse 0.1.', run: hbTrial(3), wait: 3000 },
      { line: [19, 20], say: 'Now the bell <b>alone</b>: 0.7 ≥ 0.5, so the dog salivates. The association is learned!', run: function (a) {
        hbReset(a); hbW(a, HB.ws[3]); a.hide('hb-dw hb-ltd');
        hbFire(a, 'hb-bell', 'hb-bell-e'); a.send([132, 100], HBO, '', 'nb-dot');
        a.set('hb-sum', 'Σ = 0.7 ≥ 0.5 → y = 1'); tone(a, 'hb-sum', 'green');
        a.later(700, function () { tone(a, 'hb-out', 'green'); a.add('hb-out', 'glow'); a.flash('hb-out'); });
      }, wait: 3000 },
      { line: [15, 16], say: 'In the brain this is <b>LTP</b> (long-term potentiation) and <b>LTD</b> (long-term depression).', run: function (a) {
        a.show('hb-ltp hb-ltdf');
      }, wait: 2800 },
      { say: 'No teacher and no error signal: just <b>local</b> co-activity changing a synapse.', run: function (a) {
        a.hide('hb-sum'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. From Brain to Artificial Neuron ======================= */
  var BA = { x: [0.9, 0.2, 0.6], w: [0.8, -0.5, 0.4], b: -0.1 };
  BA.z = BA.x.reduce(function (s, x, i) { return s + x * BA.w[i]; }, BA.b);   /* 0.76 */
  BA.y = 1 / (1 + Math.exp(-BA.z));                                         /* 0.68 */
  var N5 = neuron('ba-', 140, 180, 0.7, 243, 3);
  var BAX = [[462, 110], [462, 180], [462, 250]], BAS = [610, 180], BAF = [715, 180];
  var baMap = function (a, txt, t) { a.set('ba-map', txt); tone(a, 'ba-map', t); a.show('ba-map'); };
  var baBio = ['dend', 'soma', 'hill', 'axon', 'term', 'myel'];
  var baFocus = function (a, parts, t) {
    a.rm(baBio.map(function (q) { return 'ba-' + q; }), 'nb-hot');
    parts.forEach(function (q) { tone(a, 'ba-' + q, t); a.add('ba-' + q, 'nb-hot'); });
  };
  /* small sigmoid inside the f box (58 x 30) */
  var sigPath = range(21).map(function (i) {
    var z = -6 + i * 0.6, s = 1 / (1 + Math.exp(-z));
    return (i ? 'L' : 'M') + (2 + i * 2.7).toFixed(1) + ',' + (27 - s * 24).toFixed(1);
  }).join(' ');
  S.push({
    id: 'brain-to-artificial', title: 'From Brain to Artificial Neuron', pillar: 'Bridge', section: 'Brain → AI', file: 'neuron.py',
    tag: 'The artificial neuron is a <b>simplified model</b> of the real one: weighted sum, then an activation.',
    code: [
      'import numpy as np',
      '',
      'x = np.array([0.9, 0.2, 0.6])  # inputs',
      'w = np.array([0.8, -0.5, 0.4]) # weights',
      'b = -0.1                       # bias',
      'f = lambda z: 1 / (1 + np.exp(-z))',
      '',
      'y = f(w @ x + b)   # one neuron',
      '# z = 0.72 - 0.10 + 0.24 - 0.1 = 0.76',
      '# y = sigmoid(0.76) = 0.68',
      '',
      '# biology       -> math',
      '# dendrites     -> inputs x',
      '# synapses +/-  -> weights w',
      '# soma sum      -> w @ x + b',
      '# hillock fires -> activation f',
      '# axon          -> output y'
    ].join('\n'),
    html: '<div id="ba-rl" class="item region" style="left:14px;top:62px;width:374px;height:250px"><span class="region-l">brain</span></div>' +
      '<div id="ba-rr" class="item region" style="left:412px;top:62px;width:374px;height:250px"><span class="region-l">artificial</span></div>' +
      svg(N5.svg +
        N5.tips.map(function (t, i) { return '<circle id="ba-bt' + i + '" class="nb-bouton ' + (BA.w[i] > 0 ? 'green' : 'red') + ' nb-s nb-off" cx="' + t[0] + '" cy="' + t[1] + '" r="7"/>'; }).join('') +
        BAX.map(function (p, i) {
          return '<path id="ba-e' + i + '" class="nb-aedge nb-s nb-off ' + (BA.w[i] > 0 ? 'green' : 'red') + '" style="stroke-width:' + (1.5 + 5 * Math.abs(BA.w[i])).toFixed(1) + 'px" d="M' + (p[0] + 22) + ',' + p[1] + ' L' + (BAS[0] - 35) + ',' + BAS[1] + '"/>';
        }).join('') +
        path('ba-eb', 'M' + BAS[0] + ',266 L' + BAS[0] + ',' + (BAS[1] + 35), 'nb-aedge nb-s nb-off gray') +
        path('ba-ef', 'M' + (BAS[0] + 35) + ',' + BAS[1] + ' L' + (BAF[0] - 32) + ',' + BAF[1], 'nb-aedge nb-s nb-off gray') +
        LL.wire('ba-out', 'M' + (BAF[0] + 32) + ',' + BAF[1] + ' L782,' + BAF[1], { cls: 'nb-owire' })) +
      I('ba-map', 230, 16, 'biology → math', { w: 340, cls: 'chip gray nb-center hidden' }) +
      BAX.map(function (p, i) {
        return I('ba-x' + i, p[0] - 22, p[1] - 22, '<small>x' + (i + 1) + '</small><b>' + BA.x[i].toFixed(1) + '</b>', { w: 44, h: 44, cls: 'nb-cell nb-sm blue hidden' }) +
          I('ba-w' + i, 520, p[1] + (BAS[1] - p[1]) * 0.42 - 12, 'w ' + num(BA.w[i], 1), { w: 60, cls: 'nb-wl hidden' });
      }).join('') +
      I('ba-sum', BAS[0] - 35, BAS[1] - 35, '<b>Σ</b><small id="ba-z">+ b</small>', { w: 70, h: 70, cls: 'nb-cell purple hidden' }) +
      I('ba-b', BAS[0] - 30, 266, 'b ' + num(BA.b, 1), { w: 60, cls: 'nb-wl hidden' }) +
      I('ba-f', BAF[0] - 32, BAF[1] - 30, '<svg viewBox="0 0 58 30" width="58" height="30" aria-hidden="true"><path class="nb-sig" d="' + sigPath + '"/></svg>', { w: 64, h: 60, cls: 'nb-fbox amber hidden' }) +
      I('ba-fl', BAF[0] - 40, BAF[1] - 56, 'f = sigmoid', { w: 80, cls: 'nb-tick nb-center hidden' }) +
      I('ba-y', 706, 214, 'y = ' + BA.y.toFixed(2), { w: 76, cls: 'chip green nb-center hidden' }) +
      I('ba-d0', 14, 322, '<div class="hd">brain</div><div class="nb-dl">spikes in time<br>learns locally (Hebb-like)<br>~86 billion neurons on ~20 W</div>', { w: 374, cls: 'card blue hidden' }) +
      I('ba-d1', 412, 322, '<div class="hd">artificial</div><div class="nb-dl">continuous numbers<br>learns by backprop (global error)<br>GPUs: hundreds of watts each</div>', { w: 374, cls: 'card purple hidden' }) +
      moral(398, 'An artificial neuron is a cartoon of a real one: weighted sum → activation'),
    steps: [
      { line: 7, say: 'Left: a real neuron. Right: the artificial neuron that copies its <b>idea</b>, not its biology.', run: function (a) {
        baFocus(a, [], null); a.show('ba-x0 ba-x1 ba-x2 ba-sum ba-f');
        a.add('ba-x0 ba-x1 ba-x2 ba-sum ba-f', 'nb-ghost');
      }, wait: 2600 },
      { line: [2, 12], say: '<b>Dendrites</b> become the <b>inputs x</b>: the numbers arriving at the neuron.', run: function (a) {
        baFocus(a, ['dend'], 'blue'); baMap(a, 'dendrites → inputs x', 'blue'); a.rm('ba-x0 ba-x1 ba-x2', 'nb-ghost');
        N5.tips.forEach(function (t, i) { a.send(t, BAX[i], '', 'nb-dot'); });
      }, wait: 2600 },
      { line: [3, 13], say: '<b>Synaptic strengths</b> become <b>weights w</b>: excitatory → positive, inhibitory → negative.', run: function (a) {
        baFocus(a, ['dend'], 'gray'); baMap(a, 'synapse strengths → weights w', 'green');
        a.rm('ba-bt0 ba-bt1 ba-bt2 ba-e0 ba-e1 ba-e2', 'nb-off'); a.show('ba-w0 ba-w1 ba-w2');
      }, wait: 2800 },
      { line: [4, 7, 8, 14], say: 'The <b>soma’s summing</b> becomes <b>Σ wᵢxᵢ + b</b> = 0.72 − 0.10 + 0.24 − 0.1 = <b>0.76</b>.', run: function (a) {
        baFocus(a, ['soma'], 'purple'); baMap(a, 'soma summation → Σ wᵢxᵢ + b', 'purple');
        a.rm('ba-sum', 'nb-ghost'); a.rm('ba-eb', 'nb-off'); a.show('ba-b');
        BAX.forEach(function (p) { a.send(p, BAS, '', 'nb-dot'); });
        a.later(800, function () { a.set('ba-z', 'z = ' + BA.z.toFixed(2)); a.add('ba-sum', 'glow'); });
      }, wait: 3000 },
      { line: [5, 9, 15], say: 'The hillock’s <b>threshold / firing</b> becomes the <b>activation f</b>: sigmoid(0.76) = 0.68.', run: function (a) {
        a.rm('ba-sum', 'glow'); baFocus(a, ['hill'], 'amber'); baMap(a, 'threshold & firing → activation f', 'amber');
        a.rm('ba-f', 'nb-ghost'); a.rm('ba-ef', 'nb-off'); a.show('ba-fl'); a.send(BAS, BAF, BA.z.toFixed(2), 'nb-small');
      }, wait: 2800 },
      { line: [7, 16], say: 'The <b>axon</b> becomes the <b>output y</b>, which feeds the next neurons’ inputs.', run: function (a) {
        baFocus(a, ['axon', 'myel', 'term'], 'green'); baMap(a, 'axon → output y', 'green');
        a.draw('ba-out'); a.later(600, function () { a.show('ba-y'); a.flash('ba-y'); });
      }, wait: 2600 },
      { line: [11, 12, 13, 14, 15, 16], say: 'Honest differences: real neurons <b>spike</b> and learn <b>locally</b>; the brain runs on about <b>20 W</b>.', run: function (a) {
        baFocus(a, [], null); a.hide('ba-map');
        a.show('ba-d0'); a.later(400, function () { a.show('ba-d1'); });
      }, wait: 3600 },
      { say: 'Next: stack these artificial neurons into networks and train them.', run: function (a) {
        a.hide('ba-d0 ba-d1'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.NN_SCENES = (window.NN_SCENES || []).concat(S);
})();
