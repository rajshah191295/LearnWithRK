/* Reinforcement Learning track — advanced lessons: PPO, Monte Carlo Tree Search, model-based RL (Dyna-Q).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed at load time from the fixed data below; "random" choices are
 * pre-chosen, and every step sets its end state explicitly, so fast-forward (a.instant) lands on
 * exactly the same picture as live playback. CSS for these scenes lives in advanced.css (xr-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* number → text with a real minus sign */
  var num = function (v, d) {
    if (Math.abs(v) < Math.pow(10, -d) / 2) v = 0;
    var s = v.toFixed(d);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  var sgn = function (v, d) { return (v > 0 ? '+' : '') + num(v, d); };
  var commas = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  var S = [];

  /* ======================= 1. PPO (clipped surrogate) ======================= */
  var PEPS = 0.2, PK = 4;
  var PB = [
    { a: '→', old: 0.50, nw: 0.55, A: 2.0 },
    { a: '←', old: 0.40, nw: 0.56, A: 1.0 },
    { a: '→', old: 0.50, nw: 0.30, A: -1.5 },
    { a: '↑', old: 0.25, nw: 0.35, A: -1.0 }
  ];
  var clip = function (r) { return Math.min(1 + PEPS, Math.max(1 - PEPS, r)); };
  PB.forEach(function (b) {
    b.r = b.nw / b.old;
    b.s1 = b.r * b.A;
    b.s2 = clip(b.r) * b.A;
    b.L = Math.min(b.s1, b.s2);
    b.clipped = b.s2 < b.s1 - 1e-12;
  });
  var PLOSS = -PB.reduce(function (s, b) { return s + b.L; }, 0) / PB.length;   /* −0.20 */
  if (Math.abs(PLOSS + 0.2) > 1e-9 || !PB[1].clipped || !PB[2].clipped || PB[0].clipped || PB[3].clipped) throw new Error('ppo: data');

  /* plot geometry (inside the plot card's own svg, 300 x 186) */
  var prx = function (r) { return +(34 + r * 128).toFixed(1); };
  var ply = function (L) { return +(78 - L * 44).toFixed(1); };
  var pP = function (pts) { return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + prx(p[0]) + ' ' + ply(p[1]); }).join(' '); };
  var ppPlot = '<svg class="xr-plot" viewBox="0 0 300 186" width="300" height="186" aria-hidden="true">' +
    '<rect class="xr-band" x="' + prx(1 - PEPS) + '" y="0" width="' + (prx(1 + PEPS) - prx(1 - PEPS)).toFixed(1) + '" height="166"/>' +
    '<path class="xr-ax" d="M 34 ' + ply(0) + ' L 294 ' + ply(0) + ' M 34 0 L 34 166"/>' +
    '<path class="xr-ax xr-thin" d="M ' + prx(1) + ' 0 L ' + prx(1) + ' 166"/>' +
    '<text class="xr-tx" x="' + prx(1 - PEPS) + '" y="181" text-anchor="middle">0.8</text>' +
    '<text class="xr-tx" x="' + prx(1 + PEPS) + '" y="181" text-anchor="middle">1.2</text>' +
    '<text class="xr-tx" x="' + prx(1) + '" y="181" text-anchor="middle">1</text>' +
    '<text class="xr-tx" x="' + prx(2) + '" y="181" text-anchor="end">r = 2</text>' +
    '<text class="xr-tx" x="28" y="' + (ply(0) + 4) + '" text-anchor="end">0</text>' +
    '<text class="xr-tx" x="40" y="12">L</text>' +
    '<g id="pp-cp" class="hidden">' +
      '<path class="xr-cv xr-pos xr-dash" d="' + pP([[1.2, 1.2], [1.6, 1.6]]) + '"/>' +
      '<path class="xr-cv xr-pos" d="' + pP([[0, 0], [1.2, 1.2], [2, 1.2]]) + '"/>' +
      '<text class="xr-tx xr-tpos" x="' + prx(1.75) + '" y="' + (ply(1.2) + 18) + '">A &gt; 0</text>' +
    '</g>' +
    '<g id="pp-cn" class="hidden">' +
      '<path class="xr-cv xr-neg xr-dash" d="' + pP([[0, 0], [0.8, -0.8]]) + '"/>' +
      '<path class="xr-cv xr-neg" d="' + pP([[0, -0.8], [0.8, -0.8], [2, -2]]) + '"/>' +
      '<text class="xr-tx xr-tneg" x="' + prx(0.06) + '" y="' + (ply(-0.8) + 18) + '">A &lt; 0</text>' +
    '</g>' +
    PB.map(function (b, k) {
      var x = prx(b.r), y = ply(b.L / Math.abs(b.A));
      return '<g id="pp-d' + k + '" class="hidden"><circle class="xr-dot ' + (b.A > 0 ? 'xr-pos' : 'xr-neg') + '" cx="' + x + '" cy="' + y + '" r="6"/>' +
        '<text class="xr-tx xr-dl" x="' + (x + (k === 2 ? -10 : 9)) + '" y="' + (y + (k === 1 ? 20 : b.A > 0 ? -8 : 16)) + '"' + (k === 2 ? ' text-anchor="end"' : '') + '>#' + (k + 1) + '</text></g>';
    }).join('') +
    '</svg>';

  /* cell ids per row k: pp-o (π_new), pp-x (ratio r), pp-A (advantage), pp-L (objective) */
  var ppCols = function (k, cells) { return cells.map(function (c, j) { return '<span' + (j > 1 ? ' id="pp-' + 'oxAL'.charAt(j - 2) + k + '"' : '') + '>' + c + '</span>'; }).join(''); };
  var ppTable = '<div class="hd">batch from π<sub>old</sub> <span class="xr-muted">(4 of 2048)</span></div>' +
    '<div class="xr-tbl xr-th"><span>#</span><span>a</span><span>π<sub>old</sub></span><span>π<sub>new</sub></span><span>r</span><span>A</span><span>L</span></div>' +
    PB.map(function (b, k) {
      return '<div class="xr-tbl xr-tr hidden" id="pp-r' + k + '"><span>#' + (k + 1) + '</span>' +
        ppCols(k, [b.a, b.old.toFixed(2), '·', '·', '·', '·']) + '</div>';
    }).join('');
  var ppSetRow = function (a, k, nw, r, A, L) {
    if (nw !== undefined) a.set('pp-o' + k, nw);
    if (r !== undefined) a.set('pp-x' + k, r);
    if (A !== undefined) a.set('pp-A' + k, A);
    if (L !== undefined) a.set('pp-L' + k, L);
  };
  var ppEpoch = function (a, n) {
    range(PK).forEach(function (k) { a.rm('pp-e' + k, 'xr-on xr-done'); if (k < n - 1) a.add('pp-e' + k, 'xr-done'); });
    if (n) a.add('pp-e' + (n - 1), 'xr-on');
  };

  S.push({
    id: 'ppo', title: 'Proximal Policy Optimization', pillar: 'Policy Optimization', file: 'ppo.py',
    tag: 'Reuse one batch for several epochs, but <b>clip</b> the probability ratio so the new policy never strays far from the old one.',
    code: [
      'eps, K = 0.2, 4      # clip range, epochs',
      '# 1) collect a batch with the old policy',
      'with torch.no_grad():',
      '    batch = rollout(env, policy, 2048)',
      'obs, acts = batch.obs, batch.acts',
      'logp_old = batch.logp   # log pi_old(a|s)',
      'adv = gae(batch, gamma=0.99, lam=0.95)',
      '',
      '# 2) K epochs on the SAME batch',
      'for epoch in range(K):',
      '    for i in minibatches(2048, size=64):',
      '        dist = policy(obs[i])',
      '        logp = dist.log_prob(acts[i])',
      '        r = (logp - logp_old[i]).exp()',
      '        s1 = r * adv[i]',
      '        s2 = torch.clamp(r, 1 - eps,',
      '                         1 + eps) * adv[i]',
      '        loss = -torch.min(s1, s2).mean()',
      '        opt.zero_grad(); loss.backward()',
      '        opt.step()',
      '# then discard the batch: pi_old <- pi'
    ].join('\n'),
    html: svg() +
      I('pp-tb', 24, 50, ppTable, { w: 404, h: 182, cls: 'card blue' }) +
      I('pp-pl', 448, 50, '<div class="hd">clipped objective · per unit |A|</div>' + ppPlot, { w: 326, h: 236, cls: 'card purple' }) +
      I('pp-f', 24, 246, '<div class="hd">PPO-clip, ε = 0.2</div>' +
        '<div class="xr-mono">r = π<sub>new</sub>(a|s) / π<sub>old</sub>(a|s)</div>' +
        '<div class="xr-mono">L = min(r·A, clip(r, 0.8, 1.2)·A)</div>' +
        '<div class="xr-mono" id="pp-f3">&nbsp;</div><div class="xr-mono" id="pp-f4">&nbsp;</div>', { w: 404, h: 130, cls: 'card amber' }) +
      I('pp-ep', 448, 300, '<div class="hd">epochs on the same batch</div><div class="xr-pips">' +
        range(PK).map(function (k) { return '<span id="pp-e' + k + '">' + (k + 1) + '</span>'; }).join('') +
        '<em id="pp-et">π<sub>old</sub> frozen</em></div>', { w: 326, h: 76, cls: 'card gray' }) +
      moral('pp-m', 394, 'PPO: squeeze several epochs out of each batch, but clip the ratio to stay near π<sub>old</sub>'),
    steps: [
      { line: [1, 2, 3, 4, 5], say: 'Run the <b>old policy</b> to collect a batch, saving each action\'s probability π<sub>old</sub>(a|s).', run: function (a) {
        range(4).forEach(function (k) { a.later(k * 220, function () { a.show('pp-r' + k); }); });
      }, wait: 2500 },
      { line: [6], say: '<b>Advantages</b> A say how much better each action was than the critic expected.', run: function (a) {
        range(4).forEach(function (k) { a.show('pp-r' + k); ppSetRow(a, k, undefined, undefined, sgn(PB[k].A, 1)); tone(a, 'pp-A' + k, PB[k].A > 0 ? 'green' : 'red'); });
      }, wait: 2500 },
      { line: [9, 10, 11, 12, 13], say: 'Epoch 1 starts with π = π<sub>old</sub>, so every ratio r = π<sub>new</sub> / π<sub>old</sub> = <b>1.00</b>.', run: function (a) {
        ppEpoch(a, 1);
        range(4).forEach(function (k) { ppSetRow(a, k, PB[k].old.toFixed(2), '1.00'); });
        a.set('pp-f3', 'r = 1 for every sample → L = A');
      }, wait: 2700 },
      { line: [13, 17, 18, 19], say: 'After a few gradient steps the policy has moved: the ratios are now 1.10, 1.40, 0.60 and 1.40.', run: function (a) {
        ppEpoch(a, 2);
        range(4).forEach(function (k) {
          ppSetRow(a, k, PB[k].nw.toFixed(2), PB[k].r.toFixed(2));
          a.rm('pp-x' + k, 'xr-out'); if (Math.abs(PB[k].r - 1) > PEPS + 1e-9) a.add('pp-x' + k, 'xr-out');
        });
        a.set('pp-f3', 'e.g. #2: r = 0.56 / 0.40 = <b>1.40</b> (outside 0.8–1.2)');
      }, wait: 2900 },
      { line: [14, 15, 16, 17], say: 'The clipped objective: for A &gt; 0 the gain stops growing past r = 1.2; for A &lt; 0 it stops below r = 0.8.', run: function (a) {
        a.show('pp-cp pp-cn');
        a.set('pp-f3', 'flat part = clipped = <b>zero gradient</b>');
        a.text('pp-f4', '&nbsp;');
      }, wait: 3000 },
      { line: [14, 15, 16, 17], say: '#1 is inside the range: L = 1.10·2.0 = <b>2.20</b>. #2 is clipped: min(1.40, 1.20) = <b>1.20</b>, so it stops pushing.', run: function (a) {
        a.show('pp-d0 pp-d1');
        ppSetRow(a, 0, undefined, undefined, undefined, num(PB[0].L, 2));
        ppSetRow(a, 1, undefined, undefined, undefined, num(PB[1].L, 2));
        a.add('pp-L1', 'xr-clip');
        a.set('pp-f3', '#1: min(' + num(PB[0].s1, 2) + ', ' + num(PB[0].s2, 2) + ') = <b>' + num(PB[0].L, 2) + '</b>');
        a.set('pp-f4', '#2: min(' + num(PB[1].s1, 2) + ', ' + num(PB[1].s2, 2) + ') = <b>' + num(PB[1].L, 2) + '</b> clipped');
      }, wait: 3300 },
      { line: [14, 15, 16, 17], say: '#3 is clipped at r = 0.8: L = <b>−1.20</b>. #4 made a bad action likelier (r = 1.40), so min keeps the full <b>−1.40</b>.', run: function (a) {
        a.show('pp-d0 pp-d1 pp-d2 pp-d3');
        range(4).forEach(function (k) { ppSetRow(a, k, undefined, undefined, undefined, num(PB[k].L, 2)); });
        a.add('pp-L1 pp-L2', 'xr-clip');
        a.set('pp-f3', '#3: min(' + num(PB[2].s1, 2) + ', ' + num(PB[2].s2, 2) + ') = <b>' + num(PB[2].L, 2) + '</b> clipped');
        a.set('pp-f4', '#4: min(' + num(PB[3].s1, 2) + ', ' + num(PB[3].s2, 2) + ') = <b>' + num(PB[3].L, 2) + '</b> not clipped');
      }, wait: 3500 },
      { line: [9, 17, 20], say: 'loss = −mean(L) = −(2.20 + 1.20 − 1.20 − 1.40) / 4 = <b>−0.20</b>; repeat for K = 4 epochs, then collect a fresh batch.', run: function (a) {
        a.set('pp-f3', 'loss = −mean(L) = −0.80 / 4 = <b>' + num(PLOSS, 2) + '</b>');
        a.set('pp-f4', 'K = 4 epochs, then π<sub>old</sub> ← π');
        range(PK).forEach(function (k) { a.later(k * 300, function () { ppEpoch(a, k + 1); }); });
        a.later(PK * 300, function () { ppEpoch(a, 0); range(PK).forEach(function (k) { a.add('pp-e' + k, 'xr-done'); }); a.set('pp-et', 'batch discarded'); });
      }, wait: 3400 },
      { say: 'Clipping removes the incentive to move far from π<sub>old</sub>, so one batch can be reused safely.', run: function (a) {
        a.show('pp-m');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Monte Carlo Tree Search ======================= */
  var MC = Math.SQRT2;
  var ucb = function (w, n, N) { return { q: w / n, b: MC * Math.sqrt(Math.log(N) / n), v: w / n + MC * Math.sqrt(Math.log(N) / n) }; };
  var MK = ['A', 'B', 'C'];
  var MST = [{ w: 3, n: 4 }, { w: 1, n: 3 }, { w: 2, n: 3 }];          /* our wins / visits, root N = 10 */
  var argmax = function (arr) { var b = 0; arr.forEach(function (v, k) { if (v > arr[b]) b = k; }); return b; };
  var MU1 = MST.map(function (s) { return ucb(s.w, s.n, 10); });     /* A 1.82, B 1.57, C 1.91 */
  var MSEL1 = argmax(MU1.map(function (u) { return u.v; }));
  /* rollout from the new node C3 is a loss for us → C gets +0 wins, +1 visit; root N = 11 */
  var MST2 = MST.map(function (s, k) { return k === 2 ? { w: s.w, n: s.n + 1 } : s; });
  var MU2 = MST2.map(function (s) { return ucb(s.w, s.n, 11); });    /* A 1.85, B 1.60, C 1.60 */
  var MSEL2 = argmax(MU2.map(function (u) { return u.v; }));
  var MFIN = [{ w: 410, n: 600 }, { w: 70, n: 150 }, { w: 160, n: 250 }];
  var MBEST = argmax(MFIN.map(function (s) { return s.n; }));
  if (MSEL1 !== 2 || MSEL2 !== 0 || MBEST !== 0) throw new Error('mcts: data');
  var f2 = function (v) { return v.toFixed(2); };
  var ucbRow = function (a, U, N, sel) {
    a.text('mc-uN', 'c = √2 ≈ 1.41 · N = ' + N);
    U.forEach(function (u, k) {
      a.set('mc-u' + k, '<i>' + MK[k] + '</i> ' + f2(u.q) + ' + ' + f2(u.b) + ' = <b>' + f2(u.v) + '</b>');
      a.rm('mc-u' + k, 'xr-sel'); if (k === sel) a.add('mc-u' + k, 'xr-sel');
    });
  };
  var mcPhase = function (a, k) {
    range(4).forEach(function (j) { a.rm('mc-p' + j, 'xr-on'); });
    if (k >= 0) a.add('mc-p' + k, 'xr-on');
  };
  var MCX = [90, 230, 370], MC2X = [290, 370, 450];
  var mcNode = function (id, cx, y, w, h, name, stat, cls) {
    return I(id, cx - w / 2, y, '<b>' + name + '</b><span id="' + id + 's">' + stat + '</span>', { w: w, h: h, cls: 'xr-node ' + cls });
  };

  S.push({
    id: 'mcts', title: 'Monte Carlo Tree Search', pillar: 'Planning', file: 'mcts.py',
    tag: 'Plan by simulation: <b>select</b> with UCB1, <b>expand</b> one move, <b>simulate</b> to the end, <b>backpropagate</b> the result — repeat.',
    code: [
      'import math, random',
      'C = math.sqrt(2)              # explore',
      '',
      'def ucb1(ch, N):',
      '    bonus = math.sqrt(math.log(N) / ch.n)',
      '    return ch.w / ch.n + C * bonus',
      '',
      'def mcts(root, iters=1000):',
      '    for _ in range(iters):',
      '        node = root           # 1 select',
      '        while node.fully_expanded():',
      '            N = node.n',
      '            node = max(node.children,',
      '                key=lambda c: ucb1(c, N))',
      '        if node.untried:      # 2 expand',
      '            m = node.untried.pop()',
      '            node = node.expand(m)',
      '        s = node.state.copy() # 3 simulate',
      '        while not s.is_over():',
      '            mv = random.choice(s.moves())',
      '            s.play(mv)',
      '        r = int(s.winner() == node.mover)',
      '        while node:           # 4 backprop',
      '            node.n += 1',
      '            node.w += r   # mover\'s wins',
      '            r = 1 - r     # other player',
      '            node = node.parent',
      '    # play the most-visited move',
      '    return max(root.children,',
      '               key=lambda c: c.n)'
    ].join('\n'),
    html: svg(
        MCX.map(function (x, k) { return wire('mc-e' + k, 'M 230 104 L ' + x + ' 148', { marker: 'none', cls: 'drawn xr-edge' }); }).join('') +
        MC2X.map(function (x, k) { return wire('mc-f' + k, 'M 370 200 L ' + x + ' 244', { marker: 'none', cls: (k < 2 ? 'drawn ' : '') + 'xr-edge' }); }).join('') +
        wire('mc-roll', 'M 450 290 L 434 302 L 466 314 L 438 326 L 450 338', { marker: 'none', cls: 'xr-roll' })
      ) +
      mcNode('mc-root', 230, 52, 110, 52, 'root', 'N = 10', 'gray') +
      MK.map(function (nm, k) { return mcNode('mc-n' + k, MCX[k], 148, 90, 52, nm, MST[k].w + '/' + MST[k].n, 'blue'); }).join('') +
      mcNode('mc-c0', MC2X[0], 244, 72, 46, 'C1', '0/1', 'red') +
      mcNode('mc-c1', MC2X[1], 244, 72, 46, 'C2', '1/1', 'red') +
      mcNode('mc-c2', MC2X[2], 244, 72, 46, 'C3', '0/0', 'red hidden') +
      I('mc-l1', 24, 210, 'w/n = <b>our</b> wins / visits', { cls: 'label xr-sm' }) +
      I('mc-l2', 24, 258, 'row 2: w = <b>opponent\'s</b> wins', { cls: 'label xr-sm' }) +
      I('mc-res', 402, 344, 'loss for us', { w: 96, cls: 'badge red xr-center hidden' }) +
      I('mc-ph', 512, 50, '<div class="hd">one iteration</div>' +
        ['Selection', 'Expansion', 'Simulation', 'Backpropagation'].map(function (p, k) {
          return '<div class="xr-ph" id="mc-p' + k + '"><i>' + (k + 1) + '</i>' + p + '</div>';
        }).join(''), { w: 264, h: 154, cls: 'card purple' }) +
      I('mc-ucb', 512, 216, '<div class="hd" id="mc-uh">UCB1 = w/n + c·√(ln N / n)</div><div class="xr-sub" id="mc-uN">c = √2 ≈ 1.41 · N = 10</div>' +
        range(3).map(function (k) { return '<div class="xr-urow" id="mc-u' + k + '"><i>' + MK[k] + '</i> —</div>'; }).join(''),
        { w: 264, h: 126, cls: 'card amber' }) +
      I('mc-pick', 512, 352, 'play A', { w: 264, cls: 'chip green xr-center hidden' }) +
      moral('mc-m', 394, 'MCTS: spend simulations where UCB1 says they matter, then play the most-visited move'),
    steps: [
      { line: [7, 8], say: 'The tree so far: each node stores <b>w/n</b>, wins and visits, from 10 earlier simulations.', run: function (a) {
        a.flash('mc-n0 mc-n1 mc-n2', 'pulse');
      }, wait: 2600 },
      { line: [3, 4, 5, 9, 10, 11, 12, 13], say: '<b>Selection</b>: UCB1 scores each child. A has the best win rate, but less-tried C wins on the bonus: <b>1.91</b>.', run: function (a) {
        mcPhase(a, 0);
        ucbRow(a, MU1, 10, MSEL1);
        a.add('mc-n2', 'glow'); a.add('mc-e2', 'xr-hot');
      }, wait: 3400 },
      { line: [14, 15, 16], say: '<b>Expansion</b>: C still has an untried move, so a new child C3 is added with 0/0.', run: function (a) {
        mcPhase(a, 1);
        a.draw('mc-f2'); a.add('mc-f2', 'xr-hot');
        a.spawn('mc-c2', 'mc-n2');
        a.add('mc-c2', 'glow');
      }, wait: 2600 },
      { line: [17, 18, 19, 20], say: '<b>Simulation</b>: from C3, random moves are played to the end of the game — this rollout is a <b>loss</b> for us.', run: function (a) {
        mcPhase(a, 2);
        a.draw('mc-roll');
        a.later(700, function () { a.show('mc-res'); a.flash('mc-res', 'pulse'); });
      }, wait: 2800 },
      { line: [21, 22, 23, 24, 25, 26], say: '<b>Backpropagation</b>: every node on the path gets n + 1. The loss is a win at the opponent\'s C3 (1/1); C becomes 2/4.', run: function (a) {
        mcPhase(a, 3);
        a.set('mc-c2s', '1/1');
        a.later(350, function () { a.set('mc-n2s', MST2[2].w + '/' + MST2[2].n); });
        a.later(700, function () { a.set('mc-roots', 'N = 11'); });
        a.send('mc-c2', 'mc-n2', 'n+1');
      }, wait: 3200 },
      { line: [8, 9, 10, 11, 12, 13], say: 'Next iteration, N = 11: C\'s score drops to <b>' + f2(MU2[2].v) + '</b> and A (<b>' + f2(MU2[0].v) + '</b>) is selected instead.', run: function (a) {
        mcPhase(a, 0);
        a.hide('mc-res'); a.rm('mc-roll', 'drawn');
        a.rm('mc-n2 mc-c2', 'glow'); a.rm('mc-e2 mc-f2', 'xr-hot');
        ucbRow(a, MU2, 11, MSEL2);
        a.add('mc-n0', 'glow'); a.add('mc-e0', 'xr-hot');
      }, wait: 3200 },
      { line: [8], say: 'Repeat 1,000 times (counts below are an example): visits pile up on the moves that keep scoring well.', run: function (a) {
        mcPhase(a, -1);
        a.rm('mc-n0', 'glow'); a.rm('mc-e0', 'xr-hot');
        a.add('mc-c0 mc-c1 mc-c2 mc-f0 mc-f1 mc-f2', 'dim');
        a.text('mc-uh', 'after 1,000 iterations');
        a.text('mc-uN', 'win rate w/n · visits n');
        MFIN.forEach(function (s, k) {
          a.set('mc-n' + k + 's', commas(s.w) + '/' + commas(s.n));
          a.set('mc-u' + k, '<i>' + MK[k] + '</i> ' + f2(s.w / s.n) + ' · n = <b>' + s.n + '</b>');
          a.rm('mc-u' + k, 'xr-sel');
        });
        a.set('mc-roots', 'N = 1,000');
      }, wait: 3200 },
      { line: [27, 28, 29], say: 'Play the <b>most-visited</b> move, A (600 visits): visit counts are a more robust choice than raw win rate.', run: function (a) {
        a.add('mc-n0', 'glow'); a.add('mc-u0', 'xr-sel'); a.add('mc-e0', 'xr-hot');
        a.show('mc-pick'); a.set('mc-pick', 'play <b>A</b> · most visited (n = ' + MFIN[MBEST].n + ')');
      }, wait: 3000 },
      { say: 'No value function needed: random playouts plus UCB1 focus the search on promising moves.', run: function (a) {
        a.show('mc-m');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Model-based RL (Dyna-Q) ======================= */
  var DA = 0.5, DGM = 0.9, DN = 50, DGOAL = 4;
  /* deterministic corridor 0..4, action → only; goal 4 pays +1. Q indexed by state for action → */
  var dUpd = function (Q, s) {
    var s2 = s + 1, r = s2 === DGOAL ? 1 : 0, best = s2 === DGOAL ? 0 : Q[s2];   /* terminal: no future */
    Q[s] = Q[s] + DA * (r + DGM * best - Q[s]);
  };
  var DQ = [0, 0, 0, 0];
  [0, 1, 2].forEach(function (s) { dUpd(DQ, s); });          /* real steps with r = 0: no change */
  dUpd(DQ, 3);
  var DQ_REAL = DQ.slice();                                   /* [0,0,0,0.5] */
  /* the 50 planning updates after that real step: first three shown, rest from a fixed LCG */
  var DPLAN = [2, 1, 0], seed = 11;
  while (DPLAN.length < DN) { seed = (seed * 1103515245 + 12345) % 2147483648; DPLAN.push(Math.floor(seed / 2147483648 * 4)); }
  var DQH = [];
  DPLAN.forEach(function (s) { dUpd(DQ, s); DQH.push(DQ.slice()); });
  var DQ_FIN = DQH[DN - 1];
  if (Math.abs(DQ_REAL[3] - 0.5) > 1e-12 || Math.abs(DQH[0][2] - 0.225) > 1e-12) throw new Error('dyna: data');
  DQ_FIN.forEach(function (v, s) { if (Math.abs(v - Math.pow(DGM, 3 - s)) > 0.02) throw new Error('dyna: not converged'); });
  var f3 = function (v) { return v.toFixed(3); };
  var dqShow = function (a, Q) {
    Q.forEach(function (v, s) { a.css('mb-qb' + s, 'width', (v * 100).toFixed(1) + '%'); a.set('mb-qv' + s, f3(v)); });
  };
  var CX = function (k) { return 24 + k * 62; };
  var dBot = function (a, k) { a.move('mb-bot', CX(k) + 10, 70); };
  var DBAR = [
    { l: 'Q-learning (model-free)', v: 2000, t: 'red' },
    { l: 'Dyna-Q, n = 5', v: 600, t: 'amber' },
    { l: 'Dyna-Q, n = 50', v: 250, t: 'green' }
  ];

  S.push({
    id: 'model-based', title: 'Model-Based RL', pillar: 'Planning', file: 'dyna_q.py',
    tag: 'Learn a <b>model</b> of the world from real steps, then practise inside it: many imagined updates per real interaction.',
    code: [
      'Q = defaultdict(float)',
      'model = {}           # (s, a) -> (r, s2)',
      'alpha, gamma, n_plan = 0.5, 0.9, 50',
      '',
      'def q_update(s, a, r, s2):',
      '    best = max(Q[s2, b] for b in ACTIONS)',
      '    Q[s, a] += alpha * (r + gamma * best',
      '                        - Q[s, a])',
      '',
      's = env.reset()',
      'for step in range(n_steps):',
      '    a = eps_greedy(Q, s)',
      '    s2, r = env.step(a)        # REAL',
      '    q_update(s, a, r, s2)      # direct RL',
      '    model[s, a] = (r, s2)      # model',
      '    keys = list(model)',
      '    for _ in range(n_plan):    # PLANNING',
      '        ps, pa = random.choice(keys)',
      '        pr, ps2 = model[ps, pa] # imagine',
      '        q_update(ps, pa, pr, ps2)',
      '    s = env.reset() if env.done else s2'
    ].join('\n'),
    html: svg() +
      I('mb-el', 24, 36, '🌍 real environment', { cls: 'label' }) +
      range(5).map(function (k) {
        return I('mb-c' + k, CX(k), 62, '<small>' + k + '</small>' + (k === DGOAL ? '<b>🏁</b>' : ''), { w: 56, h: 52, cls: 'xr-cell ' + (k === DGOAL ? 'green' : 'gray') });
      }).join('') +
      I('mb-bot', CX(0) + 10, 70, '🤖', { w: 36, h: 36, cls: 'xr-bot' }) +
      I('mb-mod', 24, 134, '<div class="hd">🧠 learned model</div><div class="xr-sub">(s, a) → (r, s′)</div>' +
        range(4).map(function (s) {
          return '<div class="xr-mrow hidden" id="mb-m' + s + '">(' + s + ', →) → r = ' + (s === 3 ? '<b>1</b>' : '0') + ', s′ = ' + (s + 1) + '</div>';
        }).join(''), { w: 300, h: 162, cls: 'card purple' }) +
      I('mb-real', 24, 310, 'real steps: <b id="mb-rn">0</b>', { cls: 'chip blue' }) +
      I('mb-plan', 172, 310, 'imagined: <b id="mb-pn">0</b>', { cls: 'chip purple' }) +
      I('mb-dl', 24, 352, 'Dyna: after each real step, n = 50 model updates', { cls: 'label xr-sm' }) +
      I('mb-q', 350, 50, '<div class="hd">Q(s, →)</div>' +
        range(4).map(function (s) {
          return '<div class="xr-qrow" id="mb-qr' + s + '"><span>s = ' + s + '</span><span class="xr-bar"><i id="mb-qb' + s + '"></i></span><b id="mb-qv' + s + '">0.000</b></div>';
        }).join(''), { w: 424, h: 150, cls: 'card blue' }) +
      I('mb-up', 350, 214, '<div class="hd" id="mb-uh">update</div><div class="xr-mono" id="mb-u1">Q ← Q + α·(r + γ·max Q′ − Q)</div><div class="xr-mono" id="mb-u2">α = 0.5 · γ = 0.9</div>',
        { w: 424, h: 92, cls: 'card amber' }) +
      I('mb-ch', 350, 214, '<div class="hd">real env steps to learn the maze <span class="xr-muted">(illustrative)</span></div>' +
        DBAR.map(function (b, k) {
          return '<div class="xr-hrow ' + b.t + '"><span>' + b.l + '</span><span class="xr-hbar"><i id="mb-hb' + k + '"></i></span><b>' + commas(b.v) + '</b></div>';
        }).join(''), { w: 424, h: 156, cls: 'card gray hidden' }) +
      moral('mb-m', 394, 'Model-based RL: learn how the world works, then practise in imagination'),
    steps: [
      { line: [9, 10, 11, 12, 13, 14], say: 'Real experience: the agent walks 0 → 3 with r = 0, and each transition is also stored in a learned <b>model</b>.', run: function (a) {
        range(3).forEach(function (k) {
          a.later(k * 500, function () { dBot(a, k + 1); a.show('mb-m' + k); a.set('mb-rn', String(k + 1)); });
        });
      }, wait: 2900 },
      { line: [12, 13, 4, 5, 6, 7], say: 'Step 3 → 4 reaches the goal, r = +1. Direct RL: Q(3,→) = 0 + 0.5·(1 + 0.9·0 − 0) = <b>0.500</b>.', run: function (a) {
        range(3).forEach(function (k) { a.show('mb-m' + k); });
        dBot(a, 4); a.set('mb-rn', '4'); a.add('mb-c4', 'glow');
        dqShow(a, DQ_REAL); a.add('mb-qr3', 'xr-hi');
        a.text('mb-uh', 'direct RL (real step)');
        a.set('mb-u1', 'Q(3,→) = 0 + 0.5·(1 + 0.9·0 − 0)');
        a.set('mb-u2', '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= <b>' + f3(DQ_REAL[3]) + '</b>');
      }, wait: 3000 },
      { line: [14], say: 'The model memorises (3, →) → (r = 1, s′ = 4). A model-free agent would stop here: one real step, one update.', run: function (a) {
        a.rm('mb-c4', 'glow');
        a.show('mb-m3'); a.add('mb-m3', 'xr-new');
        a.send('mb-bot', 'mb-m3', '(3, →, 1, 4)');
      }, wait: 2900 },
      { line: [15, 16, 17, 18, 19], say: '<b>Planning</b>: replay (2, →) from the model, no env call: Q(2,→) = 0.5·(0 + 0.9·0.500) = <b>0.225</b>.', run: function (a) {
        a.rm('mb-m3', 'xr-new'); a.rm('mb-qr3', 'xr-hi');
        a.add('mb-m2', 'xr-new'); a.add('mb-qr2', 'xr-hi');
        dqShow(a, DQH[0]); a.set('mb-pn', '1');
        a.text('mb-uh', 'planning (imagined)');
        a.set('mb-u1', 'model: (2, →) → r = 0, s′ = 3');
        a.set('mb-u2', 'Q(2,→) = 0.5·(0 + 0.9·0.500) = <b>' + f3(DQH[0][2]) + '</b>');
        a.send('mb-m2', 'mb-qr2', 'imagined');
      }, wait: 3200 },
      { line: [16, 17, 18, 19], say: 'Two more imagined updates carry the value back to the start: Q(1,→) = <b>0.101</b>, Q(0,→) = <b>0.046</b>.', run: function (a) {
        a.rm('mb-m2', 'xr-new'); a.rm('mb-qr2', 'xr-hi');
        a.add('mb-m0 mb-m1', 'xr-new'); a.add('mb-qr0 mb-qr1', 'xr-hi');
        dqShow(a, DQH[2]); a.set('mb-pn', '3');
        a.set('mb-u1', 'Q(1,→) = 0.5·0.9·' + f3(DQH[0][2]) + ' = <b>' + f3(DQH[1][1]) + '</b>');
        a.set('mb-u2', 'Q(0,→) = 0.5·0.9·' + f3(DQH[1][1]) + ' = <b>' + f3(DQH[2][0]) + '</b>');
      }, wait: 3200 },
      { line: [16, 19], say: 'After all n = 50 imagined updates Q ≈ [' + DQ_FIN.map(function (v) { return v.toFixed(2); }).join(', ') + '], close to the true values, from just <b>4 real steps</b>.', run: function (a) {
        a.rm('mb-m0 mb-m1', 'xr-new'); a.rm('mb-qr0 mb-qr1', 'xr-hi');
        dqShow(a, DQ_FIN); a.set('mb-pn', String(DN));
        a.text('mb-uh', 'after 50 planning updates');
        a.set('mb-u1', 'Q ≈ [' + DQ_FIN.map(function (v) { return v.toFixed(2); }).join(', ') + ']');
        a.set('mb-u2', 'true γ<sup>k</sup>: [0.73, 0.81, 0.90, 1.00]');
      }, wait: 3200 },
      { line: [11, 12, 20], say: 'Episode 2: acting greedily on Q, the agent heads straight to the goal in 4 steps.', run: function (a) {
        a.move('mb-bot', CX(0) + 10, 70);
        range(4).forEach(function (k) { a.later(700 + k * 400, function () { dBot(a, k + 1); a.set('mb-rn', String(5 + k)); }); });
        a.later(700 + 3 * 400, function () { a.add('mb-c4', 'glow'); });
      }, wait: 2900 },
      { line: [2, 16], say: 'Illustrative: planning cuts the <b>real</b> interactions needed — paid for with compute, and only as good as the model.', run: function (a) {
        a.rm('mb-c4', 'glow');
        a.hide('mb-up'); a.show('mb-ch');
        DBAR.forEach(function (b, k) { a.later(k * 250, function () { a.css('mb-hb' + k, 'width', (b.v / DBAR[0].v * 100).toFixed(1) + '%'); }); });
      }, wait: 3400 },
      { say: 'A learned model lets every real sample be reused many times — the key to sample efficiency.', run: function (a) {
        a.show('mb-m');
      }, wait: 3600 }
    ]
  });

  window.LL_ADVANCED = S;
})();
