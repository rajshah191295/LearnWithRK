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
  var ppTable = '<div class="hd">π<sub>old</sub> からのバッチ <span class="xr-muted">（2048 件中 4 件）</span></div>' +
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
    id: 'ppo', title: 'Proximal Policy Optimization（近接方策最適化）', pillar: '方策最適化', file: 'ppo.py',
    tag: '1 つのバッチを複数エポック再利用しますが、確率比を<b>クリップ</b>して、新しい方策が古い方策から大きく離れないようにします。',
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
      I('pp-pl', 448, 50, '<div class="hd">クリップ付き目的関数 · |A| 1 単位あたり</div>' + ppPlot, { w: 326, h: 236, cls: 'card purple' }) +
      I('pp-f', 24, 246, '<div class="hd">PPO-clip, ε = 0.2</div>' +
        '<div class="xr-mono">r = π<sub>new</sub>(a|s) / π<sub>old</sub>(a|s)</div>' +
        '<div class="xr-mono">L = min(r·A, clip(r, 0.8, 1.2)·A)</div>' +
        '<div class="xr-mono" id="pp-f3">&nbsp;</div><div class="xr-mono" id="pp-f4">&nbsp;</div>', { w: 404, h: 130, cls: 'card amber' }) +
      I('pp-ep', 448, 300, '<div class="hd">同じバッチでのエポック</div><div class="xr-pips">' +
        range(PK).map(function (k) { return '<span id="pp-e' + k + '">' + (k + 1) + '</span>'; }).join('') +
        '<em id="pp-et">π<sub>old</sub> は固定</em></div>', { w: 326, h: 76, cls: 'card gray' }) +
      moral('pp-m', 394, 'PPO：各バッチから複数エポックを引き出しつつ、比率をクリップして π<sub>old</sub> の近くにとどまる'),
    steps: [
      { line: [1, 2, 3, 4, 5], say: '<b>古い方策</b>を実行してバッチを収集し、各行動の確率 π<sub>old</sub>(a|s) を保存します。', run: function (a) {
        range(4).forEach(function (k) { a.later(k * 220, function () { a.show('pp-r' + k); }); });
      }, wait: 2500 },
      { line: [6], say: '<b>アドバンテージ</b> A は、各行動がクリティックの予想よりどれだけ良かったかを示します。', run: function (a) {
        range(4).forEach(function (k) { a.show('pp-r' + k); ppSetRow(a, k, undefined, undefined, sgn(PB[k].A, 1)); tone(a, 'pp-A' + k, PB[k].A > 0 ? 'green' : 'red'); });
      }, wait: 2500 },
      { line: [9, 10, 11, 12, 13], say: 'エポック 1 は π = π<sub>old</sub> から始まるので、すべての比率 r = π<sub>new</sub> / π<sub>old</sub> = <b>1.00</b> です。', run: function (a) {
        ppEpoch(a, 1);
        range(4).forEach(function (k) { ppSetRow(a, k, PB[k].old.toFixed(2), '1.00'); });
        a.set('pp-f3', 'すべてのサンプルで r = 1 → L = A');
      }, wait: 2700 },
      { line: [13, 17, 18, 19], say: '数回の勾配ステップの後、方策は動いています。比率は 1.10、1.40、0.60、1.40 になりました。', run: function (a) {
        ppEpoch(a, 2);
        range(4).forEach(function (k) {
          ppSetRow(a, k, PB[k].nw.toFixed(2), PB[k].r.toFixed(2));
          a.rm('pp-x' + k, 'xr-out'); if (Math.abs(PB[k].r - 1) > PEPS + 1e-9) a.add('pp-x' + k, 'xr-out');
        });
        a.set('pp-f3', '例：#2：r = 0.56 / 0.40 = <b>1.40</b>（0.8–1.2 の範囲外）');
      }, wait: 2900 },
      { line: [14, 15, 16, 17], say: 'クリップ付き目的関数：A &gt; 0 では r = 1.2 を超えると利得が増えなくなり、A &lt; 0 では r = 0.8 を下回ると止まります。', run: function (a) {
        a.show('pp-cp pp-cn');
        a.set('pp-f3', '平らな部分 = クリップ = <b>勾配ゼロ</b>');
        a.text('pp-f4', '&nbsp;');
      }, wait: 3000 },
      { line: [14, 15, 16, 17], say: '#1 は範囲内です：L = 1.10·2.0 = <b>2.20</b>。#2 はクリップされます：min(1.40, 1.20) = <b>1.20</b> なので、それ以上押し上げません。', run: function (a) {
        a.show('pp-d0 pp-d1');
        ppSetRow(a, 0, undefined, undefined, undefined, num(PB[0].L, 2));
        ppSetRow(a, 1, undefined, undefined, undefined, num(PB[1].L, 2));
        a.add('pp-L1', 'xr-clip');
        a.set('pp-f3', '#1: min(' + num(PB[0].s1, 2) + ', ' + num(PB[0].s2, 2) + ') = <b>' + num(PB[0].L, 2) + '</b>');
        a.set('pp-f4', '#2: min(' + num(PB[1].s1, 2) + ', ' + num(PB[1].s2, 2) + ') = <b>' + num(PB[1].L, 2) + '</b> clipped');
      }, wait: 3300 },
      { line: [14, 15, 16, 17], say: '#3 は r = 0.8 でクリップされます：L = <b>−1.20</b>。#4 は悪い行動を起こりやすくした（r = 1.40）ので、min により <b>−1.40</b> がそのまま残ります。', run: function (a) {
        a.show('pp-d0 pp-d1 pp-d2 pp-d3');
        range(4).forEach(function (k) { ppSetRow(a, k, undefined, undefined, undefined, num(PB[k].L, 2)); });
        a.add('pp-L1 pp-L2', 'xr-clip');
        a.set('pp-f3', '#3: min(' + num(PB[2].s1, 2) + ', ' + num(PB[2].s2, 2) + ') = <b>' + num(PB[2].L, 2) + '</b> clipped');
        a.set('pp-f4', '#4: min(' + num(PB[3].s1, 2) + ', ' + num(PB[3].s2, 2) + ') = <b>' + num(PB[3].L, 2) + '</b> クリップなし');
      }, wait: 3500 },
      { line: [9, 17, 20], say: 'loss = −mean(L) = −(2.20 + 1.20 − 1.20 − 1.40) / 4 = <b>−0.20</b>。K = 4 エポック繰り返したら、新しいバッチを収集します。', run: function (a) {
        a.set('pp-f3', 'loss = −mean(L) = −0.80 / 4 = <b>' + num(PLOSS, 2) + '</b>');
        a.set('pp-f4', 'K = 4 エポックの後、π<sub>old</sub> ← π');
        range(PK).forEach(function (k) { a.later(k * 300, function () { ppEpoch(a, k + 1); }); });
        a.later(PK * 300, function () { ppEpoch(a, 0); range(PK).forEach(function (k) { a.add('pp-e' + k, 'xr-done'); }); a.set('pp-et', 'batch discarded'); });
      }, wait: 3400 },
      { say: 'クリッピングにより π<sub>old</sub> から大きく離れる動機がなくなるので、1 つのバッチを安全に再利用できます。', run: function (a) {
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
    id: 'mcts', title: 'モンテカルロ木探索', pillar: 'プランニング', file: 'mcts.py',
    tag: 'シミュレーションで計画します：UCB1 で<b>選択</b>し、1 手を<b>展開</b>し、終局まで<b>シミュレーション</b>し、結果を<b>逆伝播</b>する。これを繰り返します。',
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
      I('mc-l1', 24, 210, 'w/n = <b>自分の</b>勝ち数 / 訪問回数', { cls: 'label xr-sm' }) +
      I('mc-l2', 24, 258, '2 段目：w = <b>相手の</b>勝ち数', { cls: 'label xr-sm' }) +
      I('mc-res', 402, 344, '自分の負け', { w: 96, cls: 'badge red xr-center hidden' }) +
      I('mc-ph', 512, 50, '<div class="hd">one iteration</div>' +
        ['選択', '展開', 'シミュレーション', '誤差逆伝播法'].map(function (p, k) {
          return '<div class="xr-ph" id="mc-p' + k + '"><i>' + (k + 1) + '</i>' + p + '</div>';
        }).join(''), { w: 264, h: 154, cls: 'card purple' }) +
      I('mc-ucb', 512, 216, '<div class="hd" id="mc-uh">UCB1 = w/n + c·√(ln N / n)</div><div class="xr-sub" id="mc-uN">c = √2 ≈ 1.41 · N = 10</div>' +
        range(3).map(function (k) { return '<div class="xr-urow" id="mc-u' + k + '"><i>' + MK[k] + '</i> —</div>'; }).join(''),
        { w: 264, h: 126, cls: 'card amber' }) +
      I('mc-pick', 512, 352, 'A を打つ', { w: 264, cls: 'chip green xr-center hidden' }) +
      moral('mc-m', 394, 'MCTS：UCB1 が重要と示す所にシミュレーションを費やし、最も訪問回数の多い手を打つ'),
    steps: [
      { line: [7, 8], say: '現在の木：各ノードは、これまでの 10 回のシミュレーションから得た <b>w/n</b>（勝ち数と訪問回数）を保持しています。', run: function (a) {
        a.flash('mc-n0 mc-n1 mc-n2', 'pulse');
      }, wait: 2600 },
      { line: [3, 4, 5, 9, 10, 11, 12, 13], say: '<b>選択</b>：UCB1 が各子ノードを採点します。勝率が最も高いのは A ですが、試行の少ない C がボーナスで上回ります：<b>1.91</b>。', run: function (a) {
        mcPhase(a, 0);
        ucbRow(a, MU1, 10, MSEL1);
        a.add('mc-n2', 'glow'); a.add('mc-e2', 'xr-hot');
      }, wait: 3400 },
      { line: [14, 15, 16], say: '<b>展開</b>：C にはまだ試していない手があるので、0/0 の新しい子ノード C3 を追加します。', run: function (a) {
        mcPhase(a, 1);
        a.draw('mc-f2'); a.add('mc-f2', 'xr-hot');
        a.spawn('mc-c2', 'mc-n2');
        a.add('mc-c2', 'glow');
      }, wait: 2600 },
      { line: [17, 18, 19, 20], say: '<b>シミュレーション</b>：C3 から終局までランダムに手を打ちます。このロールアウトは自分の<b>負け</b>です。', run: function (a) {
        mcPhase(a, 2);
        a.draw('mc-roll');
        a.later(700, function () { a.show('mc-res'); a.flash('mc-res', 'pulse'); });
      }, wait: 2800 },
      { line: [21, 22, 23, 24, 25, 26], say: '<b>逆伝播</b>：経路上のすべてのノードで n + 1 します。この負けは相手側の C3 では勝ち（1/1）となり、C は 2/4 になります。', run: function (a) {
        mcPhase(a, 3);
        a.set('mc-c2s', '1/1');
        a.later(350, function () { a.set('mc-n2s', MST2[2].w + '/' + MST2[2].n); });
        a.later(700, function () { a.set('mc-roots', 'N = 11'); });
        a.send('mc-c2', 'mc-n2', 'n+1');
      }, wait: 3200 },
      { line: [8, 9, 10, 11, 12, 13], say: '次の反復、N = 11：C のスコアは <b>' + f2(MU2[2].v) + '</b> に下がり、A（<b>' + f2(MU2[0].v) + '</b>）が代わりに選択されます。', run: function (a) {
        mcPhase(a, 0);
        a.hide('mc-res'); a.rm('mc-roll', 'drawn');
        a.rm('mc-n2 mc-c2', 'glow'); a.rm('mc-e2 mc-f2', 'xr-hot');
        ucbRow(a, MU2, 11, MSEL2);
        a.add('mc-n0', 'glow'); a.add('mc-e0', 'xr-hot');
      }, wait: 3200 },
      { line: [8], say: '1,000 回繰り返します（以下の回数は一例）：好成績を続ける手に訪問回数が積み上がります。', run: function (a) {
        mcPhase(a, -1);
        a.rm('mc-n0', 'glow'); a.rm('mc-e0', 'xr-hot');
        a.add('mc-c0 mc-c1 mc-c2 mc-f0 mc-f1 mc-f2', 'dim');
        a.text('mc-uh', '1,000 回反復後');
        a.text('mc-uN', '勝率 w/n · 訪問回数 n');
        MFIN.forEach(function (s, k) {
          a.set('mc-n' + k + 's', commas(s.w) + '/' + commas(s.n));
          a.set('mc-u' + k, '<i>' + MK[k] + '</i> ' + f2(s.w / s.n) + ' · n = <b>' + s.n + '</b>');
          a.rm('mc-u' + k, 'xr-sel');
        });
        a.set('mc-roots', 'N = 1,000');
      }, wait: 3200 },
      { line: [27, 28, 29], say: '<b>最も訪問回数の多い</b>手である A（600 回）を打ちます。訪問回数は、生の勝率よりも頑健な選択基準です。', run: function (a) {
        a.add('mc-n0', 'glow'); a.add('mc-u0', 'xr-sel'); a.add('mc-e0', 'xr-hot');
        a.show('mc-pick'); a.set('mc-pick', '<b>A</b> を打つ · 最多訪問（n = ' + MFIN[MBEST].n + ')');
      }, wait: 3000 },
      { say: '価値関数は不要です。ランダムなプレイアウトと UCB1 によって、有望な手に探索が集中します。', run: function (a) {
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
    { l: 'Q 学習（モデルフリー）', v: 2000, t: 'red' },
    { l: 'Dyna-Q、n = 5', v: 600, t: 'amber' },
    { l: 'Dyna-Q、n = 50', v: 250, t: 'green' }
  ];

  S.push({
    id: 'model-based', title: 'モデルベース強化学習', pillar: 'プランニング', file: 'dyna_q.py',
    tag: '実際のステップから世界の<b>モデル</b>を学習し、その中で練習します。1 回の実際のやり取りごとに、多数の想像上の更新を行います。',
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
      I('mb-el', 24, 36, '🌍 実環境', { cls: 'label' }) +
      range(5).map(function (k) {
        return I('mb-c' + k, CX(k), 62, '<small>' + k + '</small>' + (k === DGOAL ? '<b>🏁</b>' : ''), { w: 56, h: 52, cls: 'xr-cell ' + (k === DGOAL ? 'green' : 'gray') });
      }).join('') +
      I('mb-bot', CX(0) + 10, 70, '🤖', { w: 36, h: 36, cls: 'xr-bot' }) +
      I('mb-mod', 24, 134, '<div class="hd">🧠 学習済みモデル</div><div class="xr-sub">(s, a) → (r, s′)</div>' +
        range(4).map(function (s) {
          return '<div class="xr-mrow hidden" id="mb-m' + s + '">(' + s + ', →) → r = ' + (s === 3 ? '<b>1</b>' : '0') + ', s′ = ' + (s + 1) + '</div>';
        }).join(''), { w: 300, h: 162, cls: 'card purple' }) +
      I('mb-real', 24, 310, '実ステップ：<b id="mb-rn">0</b>', { cls: 'chip blue' }) +
      I('mb-plan', 172, 310, '想像：<b id="mb-pn">0</b>', { cls: 'chip purple' }) +
      I('mb-dl', 24, 352, 'Dyna：各実ステップの後、n = 50 回のモデル更新', { cls: 'label xr-sm' }) +
      I('mb-q', 350, 50, '<div class="hd">Q(s, →)</div>' +
        range(4).map(function (s) {
          return '<div class="xr-qrow" id="mb-qr' + s + '"><span>s = ' + s + '</span><span class="xr-bar"><i id="mb-qb' + s + '"></i></span><b id="mb-qv' + s + '">0.000</b></div>';
        }).join(''), { w: 424, h: 150, cls: 'card blue' }) +
      I('mb-up', 350, 214, '<div class="hd" id="mb-uh">更新</div><div class="xr-mono" id="mb-u1">Q ← Q + α·(r + γ·max Q′ − Q)</div><div class="xr-mono" id="mb-u2">α = 0.5 · γ = 0.9</div>',
        { w: 424, h: 92, cls: 'card amber' }) +
      I('mb-ch', 350, 214, '<div class="hd">迷路の学習に必要な実環境ステップ数 <span class="xr-muted">（例示）</span></div>' +
        DBAR.map(function (b, k) {
          return '<div class="xr-hrow ' + b.t + '"><span>' + b.l + '</span><span class="xr-hbar"><i id="mb-hb' + k + '"></i></span><b>' + commas(b.v) + '</b></div>';
        }).join(''), { w: 424, h: 156, cls: 'card gray hidden' }) +
      moral('mb-m', 394, 'モデルベース強化学習：世界の仕組みを学び、想像の中で練習する'),
    steps: [
      { line: [9, 10, 11, 12, 13, 14], say: '実体験：エージェントは r = 0 で 0 → 3 と進み、各遷移は学習済み<b>モデル</b>にも保存されます。', run: function (a) {
        range(3).forEach(function (k) {
          a.later(k * 500, function () { dBot(a, k + 1); a.show('mb-m' + k); a.set('mb-rn', String(k + 1)); });
        });
      }, wait: 2900 },
      { line: [12, 13, 4, 5, 6, 7], say: 'ステップ 3 → 4 でゴールに到達し、r = +1。直接強化学習：Q(3,→) = 0 + 0.5·(1 + 0.9·0 − 0) = <b>0.500</b>。', run: function (a) {
        range(3).forEach(function (k) { a.show('mb-m' + k); });
        dBot(a, 4); a.set('mb-rn', '4'); a.add('mb-c4', 'glow');
        dqShow(a, DQ_REAL); a.add('mb-qr3', 'xr-hi');
        a.text('mb-uh', '直接強化学習（実ステップ）');
        a.set('mb-u1', 'Q(3,→) = 0 + 0.5·(1 + 0.9·0 − 0)');
        a.set('mb-u2', '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= <b>' + f3(DQ_REAL[3]) + '</b>');
      }, wait: 3000 },
      { line: [14], say: 'モデルは (3, →) → (r = 1, s′ = 4) を記憶します。モデルフリーのエージェントはここで終わりです。実ステップ 1 回につき更新 1 回です。', run: function (a) {
        a.rm('mb-c4', 'glow');
        a.show('mb-m3'); a.add('mb-m3', 'xr-new');
        a.send('mb-bot', 'mb-m3', '(3, →, 1, 4)');
      }, wait: 2900 },
      { line: [15, 16, 17, 18, 19], say: '<b>プランニング</b>：環境を呼び出さず、モデルから (2, →) を再生します：Q(2,→) = 0.5·(0 + 0.9·0.500) = <b>0.225</b>。', run: function (a) {
        a.rm('mb-m3', 'xr-new'); a.rm('mb-qr3', 'xr-hi');
        a.add('mb-m2', 'xr-new'); a.add('mb-qr2', 'xr-hi');
        dqShow(a, DQH[0]); a.set('mb-pn', '1');
        a.text('mb-uh', 'プランニング（想像）');
        a.set('mb-u1', 'モデル：(2, →) → r = 0、s′ = 3');
        a.set('mb-u2', 'Q(2,→) = 0.5·(0 + 0.9·0.500) = <b>' + f3(DQH[0][2]) + '</b>');
        a.send('mb-m2', 'mb-qr2', 'imagined');
      }, wait: 3200 },
      { line: [16, 17, 18, 19], say: 'さらに 2 回の想像上の更新で、価値がスタートまで伝わります：Q(1,→) = <b>0.101</b>、Q(0,→) = <b>0.046</b>。', run: function (a) {
        a.rm('mb-m2', 'xr-new'); a.rm('mb-qr2', 'xr-hi');
        a.add('mb-m0 mb-m1', 'xr-new'); a.add('mb-qr0 mb-qr1', 'xr-hi');
        dqShow(a, DQH[2]); a.set('mb-pn', '3');
        a.set('mb-u1', 'Q(1,→) = 0.5·0.9·' + f3(DQH[0][2]) + ' = <b>' + f3(DQH[1][1]) + '</b>');
        a.set('mb-u2', 'Q(0,→) = 0.5·0.9·' + f3(DQH[1][1]) + ' = <b>' + f3(DQH[2][0]) + '</b>');
      }, wait: 3200 },
      { line: [16, 19], say: 'n = 50 回の想像上の更新をすべて終えると Q ≈ [' + DQ_FIN.map(function (v) { return v.toFixed(2); }).join(', ') + '] となり、わずか <b>4 回の実ステップ</b>で真の値に近づきます。', run: function (a) {
        a.rm('mb-m0 mb-m1', 'xr-new'); a.rm('mb-qr0 mb-qr1', 'xr-hi');
        dqShow(a, DQ_FIN); a.set('mb-pn', String(DN));
        a.text('mb-uh', '50 回のプランニング更新後');
        a.set('mb-u1', 'Q ≈ [' + DQ_FIN.map(function (v) { return v.toFixed(2); }).join(', ') + ']');
        a.set('mb-u2', '真の γ<sup>k</sup>：[0.73, 0.81, 0.90, 1.00]');
      }, wait: 3200 },
      { line: [11, 12, 20], say: 'エピソード 2：Q に従って貪欲に行動し、エージェントは 4 ステップでまっすぐゴールへ向かいます。', run: function (a) {
        a.move('mb-bot', CX(0) + 10, 70);
        range(4).forEach(function (k) { a.later(700 + k * 400, function () { dBot(a, k + 1); a.set('mb-rn', String(5 + k)); }); });
        a.later(700 + 3 * 400, function () { a.add('mb-c4', 'glow'); });
      }, wait: 2900 },
      { line: [2, 16], say: '例示：プランニングは必要な<b>実際の</b>やり取りを減らします。その代償は計算量であり、効果はモデルの精度次第です。', run: function (a) {
        a.rm('mb-c4', 'glow');
        a.hide('mb-up'); a.show('mb-ch');
        DBAR.forEach(function (b, k) { a.later(k * 250, function () { a.css('mb-hb' + k, 'width', (b.v / DBAR[0].v * 100).toFixed(1) + '%'); }); });
      }, wait: 3400 },
      { say: '学習済みモデルがあれば、実サンプル 1 つ 1 つを何度も再利用できます。これがサンプル効率の鍵です。', run: function (a) {
        a.show('mb-m');
      }, wait: 3600 }
    ]
  });

  window.LL_ADVANCED = S;
})();
