/* Reinforcement Learning track — agent loop, bandits, value iteration, DQN, policy gradient
 * and actor-critic as looping, code-synced live animations.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed (at load time) from the same fixed data the code describes,
 * and "random" outcomes are pre-chosen, so fast-forward (a.instant) lands on exactly the same
 * picture as live playback. CSS classes for these scenes live in track.css (rl-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  /* number → text with a real minus sign; d = decimals */
  var num = function (v, d) {
    if (d !== undefined && Math.abs(v) < Math.pow(10, -d) / 2) v = 0;
    var s = d === undefined ? String(v) : v.toFixed(d);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  var sgn = function (v, d) { return (v > 0 ? '+' : '') + num(v, d); };
  var SUB = '₀₁₂₃₄₅₆₇₈₉';
  var SUP = ['⁰', '¹', '²', '³'];
  var softmax = function (z) {
    var m = Math.max.apply(null, z), e = z.map(function (v) { return Math.exp(v - m); });
    var t = e.reduce(function (s, v) { return s + v; }, 0);
    return e.map(function (v) { return v / t; });
  };
  /* plain SVG line / node (always visible) */
  var ln = function (id, x1, y1, x2, y2, cls) {
    return '<path id="' + id + '" class="rl-edge ' + (cls || '') + '" d="M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2 + '"/>';
  };
  var node = function (id, x, y, cls) { return '<circle id="' + id + '" class="rl-node ' + (cls || '') + '" cx="' + x + '" cy="' + y + '" r="9"/>'; };
  /* horizontal probability bar row */
  var barRow = function (p, k, lab, tn) {
    return '<div class="rl-prow ' + (tn || '') + '" id="' + p + 'r' + k + '"><span class="rl-an">' + lab + '</span>' +
      '<span class="rl-bar"><i id="' + p + 'b' + k + '"></i></span><b id="' + p + 'p' + k + '">0.00</b></div>';
  };
  var setBars = function (a, p, probs) {
    probs.forEach(function (v, k) { a.css(p + 'b' + k, 'width', (v * 100).toFixed(1) + '%'); a.set(p + 'p' + k, v.toFixed(2)); });
  };

  var S = [];

  /* ======================= 1. Agent–Environment Loop ======================= */
  var LG = 0.9, LR = [-1, -1, -1, 10];
  var LW = LR.map(function (_, t) { return Math.pow(LG, t); });          /* 1, .9, .81, .729 */
  var LT = LR.map(function (r, t) { return r * LW[t]; });                  /* −1, −.9, −.81, 7.29 */
  var LGV = LT.reduce(function (s, v) { return s + v; }, 0);               /* 4.58 */
  var lcx = function (k) { return 178 + k * 90; };
  var lpBot = function (a, k) { a.move('lp-bot', lcx(k) + 22, 198); };
  var lpAct = function (a, t) {
    a.show('lp-act'); a.set('lp-act', '行動 <b>a' + SUB[t] + ' = →</b>');
    a.add('lp-ag', 'glow'); a.rm('lp-env', 'glow');
    a.send('lp-ag', 'lp-env', '→');
  };
  var lpObs = function (a, t) {
    var r = LR[t];
    lpBot(a, t + 1);
    a.set('lp-obs', 'state <b>s' + SUB[t + 1] + ' = ' + (t + 1) + '</b> · 報酬 <b>r' + SUB[t + 1] + ' = ' + sgn(r) + '</b>');
    a.rm('lp-ag', 'glow'); a.add('lp-env', 'glow');
    a.show('lp-r' + t);
    a.set('lp-t', 't = ' + (t + 1));
    a.send('lp-env', 'lp-ag', 's′, r');
  };
  S.push({
    id: 'rl-loop', title: 'エージェントと環境のループ', pillar: '基礎', file: 'loop.py',
    tag: '<b>エージェント</b>が行動し、<b>環境</b>が新しい状態と報酬を返します。これを何度も繰り返します。',
    code: [
      'env = CorridorEnv()   # cells 0-4, goal 4',
      'obs, info = env.reset()          # obs = 0',
      'rewards, done = [], False',
      'while not done:',
      '    act = policy(obs)            # agent',
      '    obs, r, term, trunc, _ = env.step(act)',
      '    rewards.append(r)            # -1 / +10',
      '    done = term or trunc',
      '',
      'gamma = 0.9',
      'G = sum(gamma**t * r',
      '        for t, r in enumerate(rewards))',
      'print(round(G, 2))               # 4.58'
    ].join('\n'),
    html: svg(
        wire('lp-wa', 'M 216 88 L 584 88', { cls: 'rl-loopw' }) +
        wire('lp-wb', 'M 584 134 L 216 134', { cls: 'rl-loopw' })
      ) +
      I('lp-ag', 40, 56, '<div class="hd">🤖 エージェント</div><div class="rl-mono">方策 <b>π(a | s)</b></div><div class="rl-sub">行動を選ぶ</div>', { w: 176, h: 104, cls: 'card blue' }) +
      I('lp-env', 584, 56, '<div class="hd">🌍 環境</div><div class="rl-mono">step(a) → <b>s′, r</b></div><div class="rl-sub" id="lp-term">terminated = False</div>', { w: 176, h: 104, cls: 'card green' }) +
      I('lp-act', 305, 74, 'action', { w: 190, cls: 'chip rl-center blue hidden' }) +
      I('lp-obs', 255, 120, 'state', { w: 290, cls: 'chip rl-center green hidden' }) +
      I('lp-t', 48, 204, 't = 0', { cls: 'chip big' }) +
      range(5).map(function (k) {
        return I('lp-c' + k, lcx(k), 186, '<small>' + k + '</small>' + (k === 4 ? '<b>🏁</b>' : ''), { w: 84, h: 64, cls: 'rl-cell ' + (k === 4 ? 'green' : 'gray') });
      }).join('') +
      I('lp-bot', lcx(0) + 22, 198, '🤖', { w: 40, h: 40, cls: 'rl-bot' }) +
      I('lp-rl', 48, 286, 'rewards', { cls: 'label' }) +
      LR.map(function (r, t) {
        return I('lp-r' + t, 172 + t * 114, 266, '<b>r' + SUB[t + 1] + ' = ' + sgn(r) + '</b>' +
          '<i class="hidden" id="lp-d' + t + '">×' + (+LW[t].toFixed(3)) + ' = ' + num(LT[t], 2) + '</i>', { w: 108, cls: 'rl-rw ' + (r > 0 ? 'green' : 'red') + ' hidden' });
      }).join('') +
      I('lp-G', 634, 262, '<div class="hd">収益 G</div><div class="rl-big" id="lp-Gv">?</div>', { w: 136, cls: 'card purple hidden' }) +
      I('lp-f', 178, 342, 'G = r₁ + γ·r₂ + γ²·r₃ + γ³·r₄  with  γ = 0.9', { cls: 'label rl-mono hidden' }) +
      moral(394, 'RL を 1 つのループで：観測 → 行動 → 報酬を得る、そして総収益を最大化する'),
    steps: [
      { line: [0, 1], say: '<code>env.reset()</code> でエージェントは最初の<b>状態</b>、つまり通路のセル 0 に置かれます。', run: function (a) {
        a.draw(['lp-wa', 'lp-wb']);
        a.show('lp-obs'); a.set('lp-obs', '状態 <b>s₀ = 0</b>');
        a.add('lp-env', 'glow');
        a.send('lp-env', 'lp-ag', 's₀ = 0');
      }, wait: 2300 },
      { line: [3, 4], say: 'エージェントの<b>方策</b>が状態を<b>行動</b>に対応付けます：右へ移動。', run: function (a) { lpAct(a, 0); }, wait: 2200 },
      { line: [5, 6], say: '<code>env.step</code> は次の状態と<b>報酬</b>を返します。1 ステップごとに −1 です。', run: function (a) { lpObs(a, 0); }, wait: 2400 },
      { line: [3, 4, 5, 6], say: '行動し、観測し、報酬を受け取る。このループがステップごとに繰り返されます。', run: function (a) {
        lpAct(a, 1);
        a.later(800, function () { lpObs(a, 1); });
        a.later(1600, function () { lpAct(a, 2); });
        a.later(2400, function () { lpObs(a, 2); });
      }, wait: 3800 },
      { line: [5, 7], say: 'ゴールに到達すると <b>+10</b> が得られ、<code>terminated</code> がセットされます。エピソードは終了です。', run: function (a) {
        lpAct(a, 3);
        a.later(800, function () {
          lpObs(a, 3);
          a.set('lp-term', '<b>terminated = True ✓</b>');
          a.add('lp-c4', 'glow');
        });
      }, wait: 2800 },
      { line: [9, 10, 11], say: '将来の報酬は<b>割引</b>されます。t+1 番目の報酬には γ<sup>t</sup>（γ = 0.9）の重みが掛かります。', run: function (a) {
        a.rm('lp-env lp-c4 lp-ag', 'glow');
        a.hide('lp-act lp-obs');
        a.show('lp-f');
        range(4).forEach(function (t) { a.later(t * 300, function () { a.show('lp-d' + t); a.flash('lp-r' + t); }); });
      }, wait: 2900 },
      { line: [10, 11, 12], say: '<b>収益</b> G = −1 − 0.9 − 0.81 + 7.29 = <b>4.58</b>。これがエージェントが最大化を学ぶ値です。', run: function (a) {
        a.show('lp-G');
        a.set('lp-Gv', LGV.toFixed(2));
        a.set('lp-f', 'G = ' + LT.map(function (v, t) { var m = String(+Math.abs(v).toFixed(2)); return t ? (v < 0 ? ' − ' : ' + ') + m : num(+v.toFixed(2)); }).join('') + ' = <b>' + LGV.toFixed(2) + '</b>');
        a.send('lp-r3', 'lp-G', '+7.29');
      }, wait: 3000 },
      { say: 'ラベルはなく、報酬だけがあります。エージェントは、どの行動が大きな収益につながるかを自分で見つけなければなりません。', run: function (a) {
        a.hide('lp-f'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Exploration vs Exploitation ======================= */
  var BP = [0.3, 0.5, 0.7], BNAME = ['A', 'B', 'C'], BX = [50, 310, 570], BEPS = 0.1;
  /* pre-chosen "random" outcomes: rand() for ε-check, chosen arm, reward */
  var BPULL = [
    { rand: 0.62, arm: 0, r: 1 },
    { rand: 0.35, arm: 0, r: 0 },
    { rand: 0.81, arm: 0, r: 0 },
    { rand: 0.04, arm: 2, r: 1 },
    { rand: 0.57, arm: 2, r: 1 }
  ];
  var BHIST = (function () {
    var Q = [0, 0, 0], N = [0, 0, 0], out = [];
    BPULL.forEach(function (p) {
      var explore = p.rand < BEPS, best = 0;
      Q.forEach(function (v, k) { if (v > Q[best]) best = k; });     /* np.argmax: first max */
      if (!explore && best !== p.arm) throw new Error('bandit data: exploit must pick argmax');
      var q0 = Q[p.arm];
      N[p.arm] += 1;
      Q[p.arm] = q0 + (p.r - q0) / N[p.arm];
      out.push({ p: p, explore: explore, q0: q0, Q: Q.slice(), N: N.slice() });
    });
    return out;
  })();
  var BFINAL = { Q: [0.29, 0.53, 0.70], N: [38, 36, 926] };
  var bdShow = function (a, Q, N) {
    range(3).forEach(function (k) {
      a.css('bd-qb' + k, 'width', (Q[k] * 100).toFixed(1) + '%');
      a.text('bd-q' + k, Q[k].toFixed(2)); a.text('bd-n' + k, String(N[k]));
    });
  };
  var bdPull = function (a, i) {
    var h = BHIST[i], p = h.p, k = p.arm, nm = BNAME[k];
    a.rm('bd-m0 bd-m1 bd-m2', 'glow'); a.hide('bd-r0 bd-r1 bd-r2');
    a.add('bd-m' + k, 'glow');
    a.show('bd-dec bd-up');
    a.set('bd-t', String(i + 1));
    a.text('bd-roll', 'rand = ' + p.rand.toFixed(2) + (h.explore ? ' <b>&lt;</b> ' : ' ≥ ') + 'ε = 0.1');
    a.text('bd-mode', h.explore ? '探索 → ランダムなアーム ' + nm : '活用 → argmax Q = ' + nm);
    tone(a, 'bd-mode', h.explore ? 'amber' : 'green');
    a.later(500, function () {
      a.show('bd-r' + k); a.set('bd-r' + k, p.r ? 'r = 1 ✓' : 'r = 0'); tone(a, 'bd-r' + k, p.r ? 'green' : 'gray');
      a.text('bd-upv', 'Q<sub>' + nm + '</sub> = ' + h.q0.toFixed(2) + ' + (' + p.r + ' − ' + h.q0.toFixed(2) + ') / ' + h.N[k] +
        '<br>&nbsp;&nbsp;&nbsp;&nbsp;= <b>' + h.Q[k].toFixed(2) + '</b>');
      a.flash('bd-upv', 'changed');
    });
    a.later(1100, function () { bdShow(a, h.Q, h.N); a.flash('bd-e' + k, 'pulse'); });
  };
  S.push({
    id: 'bandit', title: '探索と活用', pillar: '基礎', file: 'bandit.py',
    tag: '払い出し率が不明なスロットマシンが 3 台あります。一番良さそうな台を打ち続けつつ、<b>ときどき他の台も試します</b>。',
    code: [
      'import numpy as np',
      'p = np.array([0.3, 0.5, 0.7])  # hidden',
      'Q = np.zeros(3)      # estimates',
      'N = np.zeros(3)      # pull counts',
      'eps = 0.1',
      '',
      'for t in range(1000):',
      '    if np.random.rand() < eps:',
      '        a = np.random.randint(3)  # explore',
      '    else:',
      '        a = np.argmax(Q)          # exploit',
      '    r = float(np.random.rand() < p[a])',
      '    N[a] += 1',
      '    Q[a] += (r - Q[a]) / N[a]'
    ].join('\n'),
    html: svg() +
      range(3).map(function (k) {
        return I('bd-m' + k, BX[k], 52, '<div class="rl-slot-ic">🎰</div><div class="hd center">アーム ' + BNAME[k] + '</div>' +
            '<div class="rl-pp" id="bd-p' + k + '">p = ?</div>', { w: 180, h: 132, cls: 'card rl-slot ' + ['blue', 'purple', 'green'][k] }) +
          I('bd-r' + k, BX[k] + 108, 150, 'r = 0', { cls: 'badge gray hidden' }) +
          I('bd-e' + k, BX[k], 196, '<div class="rl-qbar"><i id="bd-qb' + k + '"></i><s class="hidden" id="bd-tp' + k + '" style="left:' + (BP[k] * 100) + '%"></s></div>' +
            '<div class="rl-mono rl-center">Q = <b id="bd-q' + k + '">0.00</b> · N = <b id="bd-n' + k + '">0</b></div>', { w: 180, cls: 'rl-est' });
      }).join('') +
      I('bd-dec', 50, 268, '<div class="hd">プル <span id="bd-t">0</span></div><div class="rl-mono" id="bd-roll">—</div>' +
        '<div class="row"><span class="badge green" id="bd-mode">—</span></div>', { w: 340, h: 100, cls: 'card gray hidden' }) +
      I('bd-up', 410, 268, '<div class="hd">逐次平均</div><div class="rl-mono">Q ← Q + (r − Q) / N</div>' +
        '<div class="rl-mono" id="bd-upv">—</div>', { w: 340, h: 100, cls: 'card purple hidden' }) +
      moral(394, '知っていることを活用し、少しだけ探索する。そうしないと最善の選択肢を見つけられないかもしれません'),
    steps: [
      { line: [1, 2, 3, 4], say: '各マシンは<b>隠れた</b>確率で 1 を払い出します。すべての推定値は Q = 0 から始まります。', run: function (a) {
        a.flash('bd-m0 bd-m1 bd-m2', 'pulse');
      }, wait: 2400 },
      { line: [7, 10, 11, 13], say: 'プル 1：rand ≥ ε なので<b>活用</b>。Q はすべて同点で、argmax は A を選びます。1 が出て Q<sub>A</sub> = 1.00。', run: function (a) { bdPull(a, 0); }, wait: 2900 },
      { line: [10, 12, 13], say: 'プル 2：再び A、払い出しなし。移動平均が下がります：1 + (0 − 1)/2 = <b>0.50</b>。', run: function (a) { bdPull(a, 1); }, wait: 2700 },
      { line: [10, 12, 13], say: 'プル 3：A はまた 0：0.50 + (0 − 0.50)/3 = <b>0.33</b>。純粋な貪欲法なら、ずっと A を選び続けてしまいます。', run: function (a) { bdPull(a, 2); }, wait: 2900 },
      { line: [7, 8, 13], say: 'プル 4：rand = 0.04 &lt; ε なので、ランダムなアームを<b>探索</b>。C が 1 を出し、Q<sub>C</sub> = <b>1.00</b>。', run: function (a) { bdPull(a, 3); }, wait: 3000 },
      { line: [9, 10, 13], say: 'プル 5：活用では <b>C</b> が選ばれるようになります（1.00 &gt; 0.33）。探索によってより良いアームが見つかりました。', run: function (a) { bdPull(a, 4); }, wait: 2900 },
      { line: [6, 13], say: '1000 回プルすると推定値は真の確率にほぼ一致し、C がプル全体の約 93% を占めます。', run: function (a) {
        a.rm('bd-m0 bd-m1 bd-m2', 'glow'); a.hide('bd-r0 bd-r1 bd-r2');
        a.set('bd-t', '1000');
        a.text('bd-roll', '≈ 90% 活用 · 10% 探索');
        a.text('bd-mode', '最良のアーム：C'); tone(a, 'bd-mode', 'green');
        a.text('bd-upv', 'Q ≈ [0.29, 0.53, 0.70]<br>真の p = [0.3, 0.5, 0.7]');
        bdShow(a, BFINAL.Q, BFINAL.N);
        range(3).forEach(function (k) { a.show('bd-tp' + k); a.set('bd-p' + k, 'p = ' + BP[k]); });
        a.add('bd-m2', 'glow');
      }, wait: 3400 },
      { say: 'ε-greedy は両方のバランスを取ります。基本は最良の推定値を使い、ときどき他を試します。', run: function (a) {
        a.hide('bd-dec bd-up'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Value Iteration ======================= */
  var VR = 3, VC = 4, VCS = 100, VGX = 40, VGY = 56, VG = 0.9, VSTEP = -0.04;
  var VWALL = '1,1', VGOAL = '0,3', VTRAP = '1,3';
  var VACTS = ['↑', '→', '↓', '←'], VDIR = { '↑': [-1, 0], '→': [0, 1], '↓': [1, 0], '←': [0, -1] };
  var VSTATES = [];
  range(VR).forEach(function (r) { range(VC).forEach(function (c) { if (r + ',' + c !== VWALL) VSTATES.push(r + ',' + c); }); });
  var vterm = function (k) { return k === VGOAL || k === VTRAP; };
  var vstep = function (k, act) {
    var p = k.split(','), r = +p[0] + VDIR[act][0], c = +p[1] + VDIR[act][1], n = r + ',' + c;
    return (r < 0 || r >= VR || c < 0 || c >= VC || n === VWALL) ? k : n;
  };
  /* run the exact algorithm from the code: synchronous sweeps until delta < 1e-6 */
  var VSW = (function () {
    var V = {}, out = [];
    VSTATES.forEach(function (k) { V[k] = 0; });
    V[VGOAL] = 1; V[VTRAP] = -1;
    out.push({ V: V, delta: null });
    for (var it = 0; it < 50; it++) {
      var nw = {}, delta = 0;
      VSTATES.forEach(function (k) {
        if (vterm(k)) { nw[k] = V[k]; return; }
        nw[k] = Math.max.apply(null, VACTS.map(function (act) { return VSTEP + VG * V[vstep(k, act)]; }));
      });
      VSTATES.forEach(function (k) { delta = Math.max(delta, Math.abs(nw[k] - V[k])); });
      V = nw;
      out.push({ V: V, delta: delta });
      if (delta < 1e-6) break;
    }
    return out;                                   /* sweeps 0..6, sweep 6 has delta 0 */
  })();
  var VFIN = VSW[VSW.length - 1].V;
  var vbest = function (V, k) {
    var b = VACTS[0];
    VACTS.forEach(function (act) { if (V[vstep(k, act)] > V[vstep(k, b)]) b = act; });
    return b;
  };
  var vid = function (k) { return 'vi-' + k.replace(',', '-'); };
  var vlab = function (k) { return '(' + k + ')'; };
  var f3 = function (v) { return num(v, 3); };
  var VEX = [null, '0,2', '0,1', '0,0', '2,3', '2,0'];
  var viSweep = function (a, n) {
    var prev = VSW[n - 1].V, cur = VSW[n].V;
    a.set('vi-sw-n', String(n));
    VSTATES.forEach(function (k) {
      if (vterm(k)) return;
      var id = vid(k);
      a.text(id + '-v', num(cur[k], 2));
      a.rm(id, 'rl-vpos rl-vneg'); a.add(id, cur[k] > 0 ? 'rl-vpos' : 'rl-vneg');
      if (Math.abs(cur[k] - prev[k]) > 1e-9) a.flash(id + '-v', 'changed');
    });
    a.show('vi-dl');
    a.set('vi-dl', 'Δ = 最大の変化量 = <b>' + num(VSW[n].delta, 3) + '</b>');
    a.rm(VSTATES.map(vid), 'glow');
    var ex = VEX[n];
    if (!ex) return;
    var b = vbest(prev, ex), nb = vstep(ex, b), val = VSTEP + VG * prev[nb];
    a.add(vid(ex), 'glow');
    var extra = '';
    if (ex === '2,3') extra = '<br><span class="rl-muted">↑ 罠：−0.04 + 0.9·(−1) = −0.940</span>';
    a.text('vi-bh', 'V' + vlab(ex) + ' = 全移動の最大値');
    a.set('vi-bb', b + ' to ' + (nb === VGOAL ? 'goal' : vlab(nb)) + ': −0.04 + 0.9·' + f3(prev[nb]) + '<br>= <b>' + f3(val) + '</b>' + extra);
  };
  S.push({
    id: 'value-iteration', title: '価値反復法', pillar: 'プランニング', file: 'value_iteration.py',
    tag: '世界のルールが分かっているなら、すべての状態が自分の価値を知るまで<b>ベルマン更新</b>を繰り返します。',
    code: [
      'gamma, R = 0.9, -0.04    # step reward',
      'V = {s: 0.0 for s in STATES}',
      'V[GOAL], V[TRAP] = 1.0, -1.0',
      "# deterministic: P(s'|s,a) = 1",
      '',
      'while True:                 # one sweep',
      '    new = dict(V)',
      '    for s in STATES:',
      '        if s in (GOAL, TRAP): continue',
      '        new[s] = max(',
      '            R + gamma * V[step(s, a)]',
      '            for a in ACTIONS)',
      '    delta = max(abs(new[s] - V[s])',
      '                for s in STATES)',
      '    V = new',
      '    if delta < 1e-6: break',
      '',
      'def greedy(s):',
      '    return max(ACTIONS, key=lambda a:',
      '               V[step(s, a)])'
    ].join('\n'),
    html: svg() +
      range(VR).map(function (r) {
        return range(VC).map(function (c) {
          var k = r + ',' + c, x = VGX + c * VCS + 2, y = VGY + r * VCS + 2, o = { w: VCS - 4, h: VCS - 4 };
          if (k === VWALL) { o.cls = 'rl-cell rl-wall'; return I(vid(k), x, y, '', o); }
          if (k === VGOAL) { o.cls = 'rl-cell rl-term green'; return I(vid(k), x, y, '<b>+1</b><small>ゴール</small>', o); }
          if (k === VTRAP) { o.cls = 'rl-cell rl-term red'; return I(vid(k), x, y, '<b>−1</b><small>罠</small>', o); }
          o.cls = 'rl-cell rl-vcell gray';
          return I(vid(k), x, y, '<small class="rl-tag">' + vlab(k) + '</small><b class="rl-arr" id="' + vid(k) + '-a">' + vbest(VFIN, k) + '</b>' +
            '<span class="rl-v" id="' + vid(k) + '-v">0.00</span>', o);
        }).join('');
      }).join('') +
      I('vi-sw', 470, 56, 'スイープ <b id="vi-sw-n">0</b>', { cls: 'chip big' }) +
      I('vi-par', 590, 60, 'γ = 0.9 · R = −0.04', { cls: 'chip' }) +
      I('vi-bell', 470, 108, '<div class="hd" id="vi-bh">ベルマン最適方程式</div><div class="rl-mono" id="vi-bb">V(s) = max<sub>a</sub> Σ P(s′|s,a)·[R + γ·V(s′)]<br>決定的 → V(s) = max<sub>a</sub> R + γ·V(s′)</div>', { w: 310, h: 108, cls: 'card purple' }) +
      I('vi-dl', 470, 234, 'Δ', { cls: 'chip hidden' }) +
      I('vi-note', 470, 282, '移動は決定的：P(s′|s,a) = 1<br>壁や端にぶつかる = その場に留まる', { cls: 'label rl-note' }) +
      moral(394, '価値反復法：何も変わらなくなるまで V ← 行動に関する (R + γV′) の最大値 を繰り返す'),
    steps: [
      { line: [0, 1, 2, 3], say: '4×3 の世界：+1 のゴール、−1 の罠、壁が 1 つ、1 移動ごとに <b>−0.04</b>。V はすべて 0 から始まります。', run: function (a) {
        a.flash(vid(VGOAL) + ' ' + vid(VTRAP), 'pulse');
      }, wait: 2600 },
      { line: [5, 7, 9, 10, 11], say: 'スイープ 1：ゴールに到達できるのは (0,2) だけ：−0.04 + 0.9·1 = <b>0.86</b>。残りは −0.04 になります。', run: function (a) { viSweep(a, 1); }, wait: 3000 },
      { line: [9, 10, 11, 12], say: 'スイープ 2：価値が 1 ステップ後ろへ伝わり、(0,1) と (1,2) が <b>0.734</b> になります。', run: function (a) { viSweep(a, 2); }, wait: 2800 },
      { line: [9, 10, 11], say: 'スイープ 3：ゴールから 1 ステップ離れるごとに ×0.9 と −0.04 がかかります：(0,0) = <b>0.621</b>。', run: function (a) { viSweep(a, 3); }, wait: 2800 },
      { line: [9, 10, 11], say: 'スイープ 4：(2,3) は罠（−0.94）を避け、← へ進んで <b>0.519</b>。', run: function (a) { viSweep(a, 4); }, wait: 2800 },
      { line: [9, 10, 11, 14], say: 'スイープ 5：スタートの角 (2,0) にようやくゴールの情報が届きます：<b>0.427</b>。', run: function (a) { viSweep(a, 5); }, wait: 2800 },
      { line: [12, 13, 15], say: 'スイープ 6 では何も変わりません：Δ = 0 &lt; 1e-6 なので、価値は<b>収束</b>しました。', run: function (a) {
        viSweep(a, 6);
        a.text('vi-bh', 'converged');
        a.set('vi-bb', 'すべての V(s) はすでに<br>max<sub>a</sub> −0.04 + 0.9·V(s′) と等しい → <b>停止</b>');
      }, wait: 2800 },
      { line: [17, 18, 19], say: '<b>貪欲方策</b>は各セルから最良の隣接セルを指します。罠を迂回するルートです。', run: function (a) {
        VSTATES.forEach(function (k) { if (!vterm(k)) a.add(vid(k), 'rl-pol'); });
        a.text('vi-bh', 'greedy(s)');
        a.set('vi-bb', '次の状態の V(s′) が<br>最も高い移動を選ぶ');
      }, wait: 3000 },
      { say: '試行錯誤は不要です。モデルが既知なら、プランニングだけで最適方策が見つかります。', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Deep Q-Network ======================= */
  var DG = 0.99;
  var DS7 = [0.02, 0.15, -0.03, -0.21], DS3 = [-0.01, 0.20, 0.04, -0.12], DOBS = ['x', 'v', 'θ', 'ω'];
  var DQ7 = [1.80, 2.30], DQ3 = [2.50, 2.20], DQT4 = [2.00, 1.60], DR = 1.0;
  var DY = DR + DG * Math.max(DQT4[0], DQT4[1]);                 /* 2.98 */
  var DLOSS = Math.pow(DY - DQ3[0], 2);                           /* 0.2304 */
  var DROWS = [
    '(s₁, →, 1.0, s₂, 0)', '(s₂, ←, 1.0, s₃, 0)', '(s₃, ←, 1.0, s₄, 0)', '(s₄, →, 1.0, s₅, 0)',
    '(s₅, →, 1.0, s₆, 0)', '(s₆, ←, 1.0, s₇, 0)', '(s₇, →, 1.0, s₈, 0)'
  ];
  var DPICK = [1, 2, 5];
  var DIN_Y = [76, 108, 140, 172], DH_Y = [105, 137, 169], DO_Y = [113, 157];
  var DTH_Y = [272, 304, 336], DTO_Y = [282, 326];
  var dNet = function (p, inY, hY, oY) {
    var s = '';
    inY.forEach(function (y, i) { hY.forEach(function (h, j) { s += ln(p + 'e' + i + j, 122, y + 13, 175, h); }); });
    hY.forEach(function (h, j) { oY.forEach(function (o, m) { s += ln(p + 'f' + j + m, 175, h, 228, o); }); });
    oY.forEach(function (o, m) { s += ln(p + 'g' + m, 228, o, 250, o); });
    hY.forEach(function (h, j) { s += node(p + 'h' + j, 175, h); });
    oY.forEach(function (o, m) { s += node(p + 'o' + m, 228, o); });
    return s;
  };
  var dEdges = function (p, inN) {
    var ids = [];
    range(inN).forEach(function (i) { range(3).forEach(function (j) { ids.push(p + 'e' + i + j); }); });
    range(3).forEach(function (j) { range(2).forEach(function (m) { ids.push(p + 'f' + j + m); }); });
    return ids;
  };
  var DON_E = dEdges('dq-', 4), DTG_E = dEdges('dt-', 1);
  var dqIn = function (a, s, nm) {
    a.text('dq-sl', 'state <b>' + nm + '</b>（4 つの数値）');
    s.forEach(function (v, i) { a.set('dq-i' + i, DOBS[i] + ' <b>' + num(v, 2) + '</b>'); });
  };
  var dqOut = function (a, q, nm, hi) {
    ['←', '→'].forEach(function (act, m) {
      a.set('dq-q' + m, 'Q(' + nm + ',' + act + ') <b>' + q[m].toFixed(2) + '</b>');
      a.rm('dq-q' + m, 'rl-hi');
    });
    if (hi !== undefined) a.add('dq-q' + hi, 'rl-hi');
  };
  S.push({
    id: 'dqn', title: 'Deep Q-Network', pillar: '深層強化学習', file: 'dqn.py',
    tag: '状態が多すぎて表にできないため、<b>ニューラルネットワーク</b>が Q 値を予測します。リプレイバッファから、固定したターゲットに対して学習します。',
    code: [
      'q_net = MLP(4, 2)   # 4 obs -> 2 Q-values',
      'tgt = copy.deepcopy(q_net)  # frozen copy',
      'buffer = deque(maxlen=50_000)',
      'gamma = 0.99',
      '',
      '# --- act: one env step ---',
      'q = q_net(torch.tensor(obs))',
      'a = int(q.argmax())    # (+ ε-greedy)',
      'obs2, r, term, trunc, _ = env.step(a)',
      'buffer.append((obs, a, r, obs2, term))',
      '',
      '# --- learn: random minibatch ---',
      's, a, r, s2, done = sample(buffer, 32)',
      'with torch.no_grad():',
      '    y = r + gamma * (1 - done) * \\',
      '        tgt(s2).max(1).values',
      'q_sa = q_net(s).gather(1, a[:, None])',
      'loss = ((y - q_sa.squeeze(1))**2).mean()',
      'opt.zero_grad(); loss.backward(); opt.step()',
      '',
      'if step % 500 == 0:          # sync',
      '    tgt.load_state_dict(q_net.state_dict())'
    ].join('\n'),
    html: svg(dNet('dq-', DIN_Y, DH_Y, DO_Y) + dNet('dt-', [286], DTH_Y, DTO_Y)) +
      I('dq-sl', 28, 50, '状態 <b>s₇</b>（4 つの数値）', { cls: 'label' }) +
      DIN_Y.map(function (y, i) { return I('dq-i' + i, 28, y, DOBS[i] + ' <b>' + num(DS7[i], 2) + '</b>', { w: 94, h: 26, cls: 'rl-in blue' }); }).join('') +
      I('dq-nl', 150, 186, 'Q ネット（オンライン）', { cls: 'label rl-small' }) +
      DO_Y.map(function (y, m) { return I('dq-q' + m, 250, y - 13, '—', { w: 156, h: 26, cls: 'rl-in rl-qout purple' }); }).join('') +
      I('dt-l', 28, 230, '🔒 ターゲットネット · 固定コピー', { cls: 'label' }) +
      I('dt-sync', 236, 226, 'ステップ 500：tgt ← q_net', { cls: 'badge amber hidden' }) +
      I('dt-i', 28, 286, '<span>s′ =</span> <b>s₄</b>', { w: 94, h: 26, cls: 'rl-in gray' }) +
      DTO_Y.map(function (y, m) { return I('dt-q' + m, 250, y - 13, '<span>Q<sub>tgt</sub>(s₄,' + ['←', '→'][m] + ')</span> <b>' + DQT4[m].toFixed(2) + '</b>', { w: 156, h: 26, cls: 'rl-in rl-qout gray rl-off' }); }).join('') +
      I('dq-buf', 430, 50, '<div class="hd" id="dq-bh">リプレイバッファ</div><div class="rl-sub">(s, a, r, s′, done)</div>' +
        DROWS.map(function (t, k) { return '<div class="rl-trow hidden" id="dq-b' + k + '"><i>#' + (k + 1) + '</i> ' + t + '</div>'; }).join(''),
        { w: 340, cls: 'card blue' }) +
      I('dq-calc', 430, 280, '<div class="hd" id="dq-ch">TD ターゲット</div><div class="rl-mono" id="dq-cb">—</div>', { w: 340, h: 92, cls: 'card amber hidden' }) +
      moral(394, 'DQN = Q 学習 + ニューラルネットワーク、リプレイバッファ、ゆっくり更新されるターゲット'),
    steps: [
      { line: [0], say: 'CartPole の状態は無数にあるため、<b>ネットワーク</b>が 4 つの数値からなる状態を、行動ごとの Q 値に対応付けます。', run: function (a) {
        a.add(DON_E, 'rl-on');
        dqOut(a, DQ7, 's₇');
        a.send('dq-i1', 'dq-h1', '');
      }, wait: 2600 },
      { line: [6, 7], say: '順伝播：Q(s₇,→) = 2.30 が Q(s₇,←) = 1.80 を上回るので、エージェントは<b>右</b>へ押します。', run: function (a) {
        dqOut(a, DQ7, 's₇', 1);
        a.add('dq-q1', 'glow');
      }, wait: 2400 },
      { line: [8, 9], say: '<code>env.step</code> により r = 1、s₈ が得られます。タプル (s, a, r, s′, done) は<b>リプレイバッファ</b>に保存されます。', run: function (a) {
        a.rm('dq-q1', 'glow');
        range(6).forEach(function (k) { a.later(k * 120, function () { a.show('dq-b' + k); }); });
        a.later(900, function () { a.show('dq-b6'); a.add('dq-b6', 'rl-new'); });
        a.send('dq-q1', 'dq-b6', '(s₇, →, 1, s₈, 0)');
      }, wait: 2800 },
      { line: [11, 12], say: '学習ではバッファから<b>ランダムなミニバッチ</b>をサンプリングし、相関した連続ステップのつながりを断ち切ります。', run: function (a) {
        a.rm('dq-b6', 'rl-new');
        range(7).forEach(function (k) {
          if (DPICK.indexOf(k) >= 0) { a.add('dq-b' + k, 'rl-pick'); a.rm('dq-b' + k, 'rl-dimrow'); } else a.add('dq-b' + k, 'rl-dimrow');
        });
        a.text('dq-bh', 'リプレイバッファ → ミニバッチ');
      }, wait: 2600 },
      { line: [1, 13, 14, 15], say: '#3 = (s₃, ←, 1, s₄, 0) について、固定された<b>ターゲットネット</b>が s₄ を評価します：y = 1 + 0.99·2.00 = <b>2.98</b>。', run: function (a) {
        a.add('dq-b2', 'rl-focus');
        a.rm('dt-q0 dt-q1', 'rl-off'); a.add(DTG_E, 'rl-on');
        a.add('dt-q0', 'rl-hi');
        a.show('dq-calc'); a.text('dq-ch', 'TD ターゲット');
        a.set('dq-cb', 'y = r + γ · max<sub>a′</sub> Q<sub>tgt</sub>(s′, a′)<br>&nbsp;&nbsp;= 1.0 + 0.99 · 2.00 = <b>' + DY.toFixed(2) + '</b>');
        a.send('dq-b2', 'dt-i', 's₄');
      }, wait: 3200 },
      { line: [16, 17], say: 'オンラインネットは Q(s₃,←) = 2.50 と予測します。損失 = (2.98 − 2.50)² = <b>0.23</b>。', run: function (a) {
        dqIn(a, DS3, 's₃');
        dqOut(a, DQ3, 's₃', 0);
        a.text('dq-ch', '二乗 TD 誤差');
        a.set('dq-cb', 'y = ' + DY.toFixed(2) + ',  Q(s₃, ←) = ' + DQ3[0].toFixed(2) +
          '<br>損失 = (' + DY.toFixed(2) + ' − ' + DQ3[0].toFixed(2) + ')² = <b>' + DLOSS.toFixed(2) + '</b>');
      }, wait: 3000 },
      { line: [18], say: '誤差逆伝播法で更新されるのは<b>オンラインネットだけ</b>で、Q(s₃,←) を 2.98 の方向へ少し引き上げます。ターゲットは固定されたままです。', run: function (a) {
        a.add(DON_E, 'rl-hot');
        a.set('dq-q0', 'Q(s₃,←) <b>2.50 ↑</b>');
        a.send('dq-calc', 'dq-q0', '∇ 損失');
      }, wait: 2800 },
      { line: [20, 21], say: '<b>500 ステップ</b>ごとにターゲットがオンラインの重みをコピーするため、ターゲットはゆっくり安定して動きます。', run: function (a) {
        a.rm(DON_E, 'rl-hot');
        a.show('dt-sync');
        a.add('dt-h0 dt-h1 dt-h2 dt-o0 dt-o1', 'rl-synced');
        a.send('dq-h2', 'dt-h0', 'weights');
      }, wait: 2800 },
      { say: 'リプレイバッファと固定ターゲットによって、ニューラルネットワークを使った不安定な Q 学習が、学習できるものに変わります。', run: function (a) {
        a.hide('dq-calc'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Policy Gradient (REINFORCE) ======================= */
  var PLR = 0.5, PGAM = 0.9, PACT = ['←', '↑', '→'];
  var PZ0 = [0.2, 0, -0.2];
  var pgUpd = function (z, a, G) {
    var p = softmax(z), dz = p.map(function (v, i) { return PLR * G * ((i === a ? 1 : 0) - v); });
    return { p: p, dz: dz, z: z.map(function (v, i) { return v + dz[i]; }) };
  };
  var PEP = [
    { acts: ['→', '↑', '→'], rs: [0, 0, 1] },
    { acts: ['←', '←'], rs: [0, -1] }
  ];
  PEP.forEach(function (e) {
    var G = 0; e.G = [];
    for (var t = e.rs.length - 1; t >= 0; t--) { G = e.rs[t] + PGAM * G; e.G.unshift(G); }
  });
  var PU1 = pgUpd(PZ0, 2, PEP[0].G[0]), PU2 = pgUpd(PU1.z, 0, PEP[1].G[0]);
  var PPI = [PU1.p, PU2.p, softmax(PU2.z)];      /* before, after ep 1, after ep 2 */
  var vec = function (v, d) { return '[' + v.map(function (x) { return num(x, d); }).join(', ') + ']'; };
  var svec = function (v, d) { return '[' + v.map(function (x) { return sgn(+x.toFixed(d), d); }).join(', ') + ']'; };
  var pgEp = function (a, e, n) {
    a.text('pg-eh', 'episode ' + n);
    range(3).forEach(function (t) {
      if (t >= PEP[e].acts.length) { a.hide('pg-e' + t); return; }
      a.later(t * 450, function () {
        a.show('pg-e' + t);
        a.text('pg-e' + t, '<i>t=' + t + '</i> s' + SUB[t] + ' <b>' + PEP[e].acts[t] + '</b> r = ' + num(PEP[e].rs[t]) + '<span class="rl-g" id="pg-g' + t + '"></span>');
        a.flash('pg-e' + t, 'pulse');
      });
    });
  };
  var pgG = function (a, e) {
    var G = PEP[e].G;
    for (var t = G.length - 1; t >= 0; t--) {
      (function (t) {
        a.later((G.length - 1 - t) * 450, function () { a.set('pg-g' + t, 'G = ' + num(+G[t].toFixed(2))); });
      })(t);
    }
  };
  var pgUpdCard = function (a, U, act, G) {
    a.show('pg-up');
    var oh = PACT.map(function (_, i) { return i === act ? 1 : 0; });
    a.set('pg-u2', 'Δz = 0.5 · ' + (G < 0 ? '(' + num(+G.toFixed(2)) + ')' : num(+G.toFixed(2))) + ' · (' + '[' + oh.join(',') + '] − ' + vec(U.p, 3) + ')');
    a.set('pg-u3', '&nbsp;&nbsp;&nbsp;= <b>' + svec(U.dz, 2) + '</b> → π(· | s₀) が変化');
  };
  S.push({
    id: 'policy-gradient', title: '方策勾配法', pillar: '深層強化学習', file: 'reinforce.py',
    tag: '価値は省略します。<b>方策ネットワーク</b>が行動の確率を出力し、高い収益を得た行動の方へ確率を押し上げます。',
    code: [
      'policy = nn.Sequential(',
      '    nn.Linear(4, 64), nn.ReLU(),',
      '    nn.Linear(64, 3))      # 3 logits',
      'opt = torch.optim.SGD(policy.parameters(),',
      '                      lr=0.5)',
      'gamma = 0.9',
      '',
      's, _ = env.reset()',
      'logps, rewards, done = [], [], False',
      'while not done:',
      '    logits = policy(torch.tensor(s))',
      '    dist = Categorical(logits=logits)',
      '    a = dist.sample()      # softmax probs',
      '    out = env.step(a.item())',
      '    s, r, term, trunc, _ = out',
      '    logps.append(dist.log_prob(a))',
      '    rewards.append(r)',
      '    done = term or trunc',
      '',
      'G, returns = 0.0, []',
      'for r in reversed(rewards):',
      '    G = r + gamma * G',
      '    returns.insert(0, G)',
      '',
      'loss = -sum(lp * g for lp, g',
      '            in zip(logps, returns))',
      'opt.zero_grad(); loss.backward(); opt.step()'
    ].join('\n'),
    html: svg(
        ln('pg-w1', 82, 117, 104, 117, 'rl-on') + ln('pg-w2', 196, 117, 222, 117, 'rl-on')
      ) +
      I('pg-s', 28, 104, 's₀', { w: 54, h: 28, cls: 'rl-in blue' }) +
      I('pg-net', 104, 86, '<div class="hd center">方策</div><div class="rl-sub rl-center">ネット → ロジット</div>', { w: 92, h: 62, cls: 'card gray' }) +
      I('pg-pi', 222, 52, '<div class="hd">π(a | s₀) = softmax(z)</div>' + PACT.map(function (l, k) { return barRow('pg-', k, l, ['red', 'gray', 'green'][k]); }).join(''),
        { w: 250, cls: 'card purple' }) +
      I('pg-ep', 494, 52, '<div class="hd" id="pg-eh">episode</div>' + range(3).map(function (t) { return '<div class="rl-trow hidden" id="pg-e' + t + '"></div>'; }).join(''),
        { w: 276, h: 132, cls: 'card blue hidden' }) +
      I('pg-up', 28, 210, '<div class="hd">s₀ のロジット z に対する REINFORCE</div>' +
        '<div class="rl-mono">∇<sub>z</sub> log π(a|s₀) · G = (onehot(a) − π) · G</div>' +
        '<div class="rl-mono" id="pg-u2">—</div><div class="rl-mono" id="pg-u3">—</div>', { w: 444, h: 112, cls: 'card amber hidden' }) +
      I('pg-hist', 494, 210, '<div class="hd">π(← ↑ → | s₀)</div>' +
        ['start', 'エピソード 1 の後', 'エピソード 2 の後'].map(function (l, k) {
          return '<div class="rl-trow rl-hrow' + (k ? ' hidden' : '') + '" id="pg-h' + k + '"><i>' + l + '</i> ' + PPI[k].map(function (v) { return v.toFixed(2); }).join('  ') + '</div>';
        }).join(''), { w: 276, h: 112, cls: 'card gray' }) +
      I('pg-note', 28, 336, '数値は s₀ の出力ロジットに直接適用した更新を示す（学習率 0.5）', { cls: 'label rl-small' }) +
      moral(394, '方策勾配法：収益の高い行動をより起こりやすく、低い行動を起こりにくくする'),
    steps: [
      { line: [0, 1, 2, 10, 11], say: '方策ネットワークが状態 s₀ をロジットに変換し、<b>softmax</b> で確率 0.40 / 0.33 / 0.27 にします。', run: function (a) {
        setBars(a, 'pg-', PPI[0]);
        a.send('pg-s', 'pg-pi', 'z');
      }, wait: 2700 },
      { line: [9, 12, 13, 14, 16], say: 'エピソード 1 では π から行動を<b>サンプリング</b>します：s₀ で →（確率はわずか 27%）、続いて ↑ と → で +1 に到達。', run: function (a) {
        a.show('pg-ep'); pgEp(a, 0, 1);
        a.add('pg-r2', 'rl-hi');
      }, wait: 2900 },
      { line: [19, 20, 21, 22], say: '収益は γ = 0.9 で後ろから計算します：G = 1、次に 0.9、s₀ では <b>0.81</b>。', run: function (a) { pgG(a, 0); }, wait: 2800 },
      { line: [15, 24, 25, 26], say: '更新：∇ log π(→|s₀) · G が → のロジットを押し上げ、π(→) は 0.27 から <b>0.37</b> に上がります。', run: function (a) {
        pgUpdCard(a, PU1, 2, PEP[0].G[0]);
        a.later(500, function () { setBars(a, 'pg-', PPI[1]); a.show('pg-h1'); a.flash('pg-h1', 'changed'); });
      }, wait: 3400 },
      { line: [9, 12, 19, 21], say: 'エピソード 2 では s₀ で ← を選び、後で −1 に当たります。収益は <b>G = −0.9</b> です。', run: function (a) {
        a.rm('pg-r2', 'rl-hi'); a.add('pg-r0', 'rl-hi');
        pgEp(a, 1, 2);
        a.later(1000, function () { pgG(a, 1); });
      }, wait: 3200 },
      { line: [24, 25, 26], say: 'G が負なので押す向きが逆になり、π(←) は 0.34 から <b>0.25</b> に下がり、他の行動の確率が上がります。', run: function (a) {
        pgUpdCard(a, PU2, 0, PEP[1].G[0]);
        a.later(500, function () { setBars(a, 'pg-', PPI[2]); a.show('pg-h2'); a.flash('pg-h2', 'changed'); });
      }, wait: 3400 },
      { line: [26], say: '多くのエピソードを重ねると、確率は<b>高い収益</b>につながる行動の方へ集まっていきます。', run: function (a) {
        a.rm('pg-r0', 'rl-hi'); a.add('pg-r2', 'rl-hi');
        a.add('pg-h2', 'rl-focus');
      }, wait: 2800 },
      { say: '価値の表はまったく使いません。方策そのものを、収益に対する勾配上昇法で学習します。', run: function (a) {
        a.hide('pg-note'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Actor-Critic ======================= */
  var AG = 0.9, ALR = 0.5;
  var sig = function (x) { return 1 / (1 + Math.exp(-x)); };
  var AL = [
    { s: 0, z: [0, 0], V: 0.50, act: 1, r: 0, V2: 0.80 },
    { s: 1, z: [0.2, -0.2], V: 0.80, act: 0, r: -1, V2: 0.40 }
  ];
  AL.forEach(function (L) {
    L.p = softmax(L.z);
    L.target = L.r + AG * L.V2;
    L.delta = L.target - L.V;
    L.z2 = L.z.map(function (v, i) { return v + ALR * L.delta * ((i === L.act ? 1 : 0) - L.p[i]); });
    L.p2 = softmax(L.z2);
    L.Vn = L.V + ALR * L.delta;                      /* c_loss = ½δ² → dV = lr·δ */
  });
  var ANAME = ['←', '→'];
  var acState = function (a, L) {
    var s = 's' + SUB[L.s];
    a.set('ac-s', s);
    a.text('ac-ah', 'アクター π(a | ' + s + ')');
    a.text('ac-ch', 'クリティック V(' + s + ')');
    setBars(a, 'ac-', L.p);
    a.set('ac-v', L.V.toFixed(2));
    a.css('ac-vb', 'width', (L.V * 100) + '%');
    a.rm('ac-r0 ac-r1', 'rl-hi');
    a.hide('ac-env ac-td ac-ua ac-uc');
  };
  var acAct = function (a, L) {
    var s = 's' + SUB[L.s], s2 = 's' + SUB[L.s + 1];
    a.add('ac-r' + L.act, 'rl-hi');
    a.show('ac-env');
    a.text('ac-e1', 'a = <b>' + ANAME[L.act] + '</b> を π からサンプリング');
    a.text('ac-e2', 'r = <b>' + num(L.r) + '</b> · s′ = ' + s2);
    a.text('ac-e3', 'クリティック：V(' + s2 + ') = <b>' + L.V2.toFixed(2) + '</b>');
    a.send('ac-actor', 'ac-env', ANAME[L.act]);
  };
  var acTD = function (a, L) {
    var s = 's' + SUB[L.s];
    a.show('ac-td');
    a.set('ac-t2', '= ' + num(L.r) + ' + 0.9·' + L.V2.toFixed(2) + ' − ' + L.V.toFixed(2));
    a.set('ac-t3', '= <b>' + sgn(+L.delta.toFixed(2), 2) + '</b> ' + (L.delta > 0 ? '→ 期待より良い' : '→ 期待より悪い'));
    tone(a, 'ac-td', L.delta > 0 ? 'green' : 'red');
  };
  var acUpd = function (a, L) {
    var s = 's' + SUB[L.s], an = ANAME[L.act];
    a.show('ac-ua ac-uc');
    a.set('ac-ua', 'アクター：π(' + an + '|' + s + ') ' + L.p[L.act].toFixed(2) + ' → <b>' + L.p2[L.act].toFixed(2) + '</b>');
    a.set('ac-uc', 'クリティック：V(' + s + ') ' + L.V.toFixed(2) + ' → <b>' + L.Vn.toFixed(2) + '</b>');
    tone(a, 'ac-ua ac-uc', L.delta > 0 ? 'green' : 'red');
    a.send('ac-td', 'ac-actor', 'δ');
    a.send('ac-td', 'ac-critic', 'δ');
    a.later(500, function () {
      setBars(a, 'ac-', L.p2);
      a.set('ac-v', L.Vn.toFixed(2));
      a.css('ac-vb', 'width', (L.Vn * 100) + '%');
    });
  };
  S.push({
    id: 'actor-critic', title: 'アクタークリティック', pillar: '深層強化学習', file: 'actor_critic.py',
    tag: '<b>アクター</b>が行動を選び、<b>クリティック</b>がそれを評価します。TD 誤差を即時の学習シグナルとして使います。',
    code: [
      'class ActorCritic(nn.Module):',
      '    def __init__(self):',
      '        super().__init__()',
      '        self.body = nn.Linear(4, 64)',
      '        self.actor = nn.Linear(64, 2)',
      '        self.critic = nn.Linear(64, 1)',
      '    def forward(self, s):',
      '        h = torch.relu(self.body(s))',
      '        return self.actor(h), self.critic(h)',
      '',
      'net = ActorCritic()',
      'opt = torch.optim.SGD(net.parameters(),',
      '                      lr=0.5)',
      'gamma = 0.9',
      's, _ = env.reset(); done = False',
      'while not done:',
      '    logits, v = net(torch.tensor(s))',
      '    dist = Categorical(logits=logits)',
      '    a = dist.sample()          # actor acts',
      '    out = env.step(a.item())',
      '    s2, r, term, trunc, _ = out',
      '    with torch.no_grad():',
      '        _, v2 = net(torch.tensor(s2))',
      '        target = r + gamma * v2 * (1 - term)',
      '    delta = target - v           # TD error',
      '    adv = delta.detach()',
      '    a_loss = -dist.log_prob(a) * adv',
      '    c_loss = 0.5 * delta.pow(2)',
      '    opt.zero_grad()',
      '    (a_loss + c_loss).sum().backward()',
      '    opt.step()',
      '    s, done = s2, term or trunc'
    ].join('\n'),
    html: svg(
        ln('ac-w0', 82, 160, 102, 160, 'rl-on') +
        ln('ac-w1', 194, 150, 226, 104, 'rl-on') + ln('ac-w2', 194, 172, 226, 238, 'rl-on')
      ) +
      I('ac-loop', 28, 52, 'ループ <b id="ac-n">1</b>', { cls: 'chip big' }) +
      I('ac-s', 28, 146, 's₀', { w: 54, h: 28, cls: 'rl-in blue' }) +
      I('ac-body', 102, 128, '<div class="hd center">body</div><div class="rl-sub rl-center">shared</div>', { w: 92, h: 62, cls: 'card gray' }) +
      I('ac-actor', 226, 52, '<div class="hd" id="ac-ah">アクター π(a | s₀)</div>' + ANAME.map(function (l, k) { return barRow('ac-', k, l, ['red', 'green'][k]); }).join(''),
        { w: 250, cls: 'card purple' }) +
      I('ac-critic', 226, 196, '<div class="hd" id="ac-ch">クリティック V(s₀)</div><div class="rl-vrow"><b class="rl-big" id="ac-v">0.50</b>' +
        '<span class="rl-bar"><i id="ac-vb"></i></span></div>', { w: 250, cls: 'card blue' }) +
      I('ac-env', 500, 52, '<div class="hd">🌍 env.step</div><div class="rl-mono" id="ac-e1">—</div><div class="rl-mono" id="ac-e2">—</div><div class="rl-mono" id="ac-e3">—</div>',
        { w: 270, h: 120, cls: 'card gray hidden' }) +
      I('ac-td', 500, 196, '<div class="hd">TD 誤差 δ</div><div class="rl-mono">δ = r + γ·V(s′) − V(s)</div><div class="rl-mono" id="ac-t2">—</div><div class="rl-mono" id="ac-t3">—</div>',
        { w: 270, h: 120, cls: 'card green hidden' }) +
      I('ac-ua', 226, 334, 'actor', { cls: 'chip hidden' }) +
      I('ac-uc', 500, 334, 'critic', { cls: 'chip hidden' }) +
      moral(394, 'アクタークリティック：クリティックの TD 誤差が、何が期待より良かったかを 1 ステップずつアクターに伝える'),
    steps: [
      { line: [0, 3, 4, 5, 6, 7, 8], say: '1 つのネットワークに 2 つのヘッド：<b>アクター</b>は π(a|s) を出力し、<b>クリティック</b>は V(s) を推定します。', run: function (a) {
        acState(a, AL[0]);
        a.send('ac-s', 'ac-body', '');
      }, wait: 2600 },
      { line: [15, 16, 17, 18], say: 's₀ ではアクターは 50/50 で、クリティックは V(s₀) = 0.50 と見込んでいます。<b>→</b> がサンプリングされます。', run: function (a) { acAct(a, AL[0]); }, wait: 2800 },
      { line: [19, 20, 21, 22, 23], say: 'このステップで r = 0 と s₁ が得られ、クリティックは s₁ を <b>0.80</b> と評価します。', run: function (a) { a.flash('ac-env', 'pulse'); a.flash('ac-critic', 'pulse'); }, wait: 2400 },
      { line: [24], say: 'TD 誤差 δ = 0 + 0.9·0.80 − 0.50 = <b>+0.22</b>：クリティックの予想より良い結果でした。', run: function (a) { acTD(a, AL[0]); }, wait: 3000 },
      { line: [25, 26, 27, 28, 29, 30], say: 'δ &gt; 0：アクターは π(→|s₀) を <b>0.53</b> に上げ、クリティックは V(s₀) を 0.72 の方へ動かして <b>0.61</b> にします。', run: function (a) { acUpd(a, AL[0]); }, wait: 3400 },
      { line: [31, 16, 17, 18], say: 's₁ からのループ 2：アクターは ←（0.60）を好みます。← がサンプリングされ、<b>r = −1</b> を受け取り、V(s₂) = 0.40 です。', run: function (a) {
        a.set('ac-n', '2');
        acState(a, AL[1]);
        a.later(500, function () { acAct(a, AL[1]); });
      }, wait: 3200 },
      { line: [24, 25, 26, 27], say: 'δ = −1 + 0.9·0.40 − 0.80 = <b>−1.44</b> &lt; 0：π(←|s₁) は 0.46 に下がり、V(s₁) は 0.08 に下がります。', run: function (a) {
        acTD(a, AL[1]);
        a.later(700, function () { acUpd(a, AL[1]); });
      }, wait: 3800 },
      { say: '1 ステップごとに両方のヘッドが学習します。エピソードの終了を待つ必要はありません。', run: function (a) {
        a.hide('ac-ua ac-uc'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.RL_SCENES = S;
})();
