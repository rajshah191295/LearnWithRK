/* Reinforcement Learning track — intermediate lessons: MDPs & policy evaluation, TD control
 * (SARSA vs Q-learning), exploration strategies and reward shaping.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed at load time from the fixed data below (with checks that
 * throw if they drift), and every step paints its full end state through one state function,
 * so fast-forward (a.instant) lands on exactly the same picture as live playback.
 * CSS: intermediate.css (every new class and element id is prefixed drl-m-); the track's
 * shared rl-* classes from track.css are reused for the common look. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var X = 'drl-m-';

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var vis = function (a, ids, on) { if (on) a.show(ids); else a.hide(ids); };
  var cls = function (a, ids, c, on) { if (on) a.add(ids, c); else a.rm(ids, c); };
  /* number → text with a real minus sign; d = decimals */
  var num = function (v, d) {
    if (d === undefined) d = 2;
    if (Math.abs(v) < Math.pow(10, -d) / 2) v = 0;
    var s = v.toFixed(d);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  var sgn = function (v, d) { return (v > 0 ? '+' : '') + num(v, d); };
  var chk = function (ok, what) { if (!ok) throw new Error('rl intermediate: ' + what); };

  var S = [];

  /* ======================= 1. Markov Decision Processes ======================= */
  var MG = 0.9, MS = ['H', 'L'];
  var MP = {
    H: { search: [[0.7, 'H', 2], [0.3, 'L', 2]], wait: [[1, 'H', 1]] },
    L: { search: [[0.6, 'L', 2], [0.4, 'H', -3]], recharge: [[1, 'H', 0]] }
  };
  var MPI = { H: 'search', L: 'recharge' };
  var MROWS = [['H', 'search'], ['H', 'wait'], ['L', 'search'], ['L', 'recharge']];
  var mq = function (s, act, V) { return MP[s][act].reduce(function (t, o) { return t + o[0] * (o[2] + MG * V[o[1]]); }, 0); };
  var MSW = (function () {
    var V = { H: 0, L: 0 }, out = [V];
    for (var i = 0; i < 200; i++) {
      var n = {};
      MS.forEach(function (s) { n[s] = mq(s, MPI[s], V); });
      V = n; out.push(V);
    }
    return out;
  })();
  var MV = MSW[200];
  var MQ = MROWS.map(function (r) { return mq(r[0], r[1], MV); });
  var MSHOW = [0, 1, 2, 3, 200];
  chk(num(MSW[1].H) === '2.00' && num(MSW[1].L) === '0.00' && num(MSW[2].H) === '3.26' && num(MSW[2].L) === '1.80' &&
    num(MSW[3].H) === '4.54' && num(MSW[3].L) === '2.93' && num(MV.H) === '15.75' && num(MV.L) === '14.17' &&
    num(MQ[0]) === '15.75' && num(MQ[1]) === '15.17' && num(MQ[2]) === '13.32' && num(MQ[3]) === '14.17', 'mdp numbers');
  /* the fixed policy is already greedy w.r.t. its own values → optimal */
  chk(MQ[0] > MQ[1] && MQ[3] > MQ[2], 'mdp policy improvement');

  var mdOut = function (r) {
    return MP[r[0]][r[1]].map(function (o) { return o[0].toFixed(1) + '→' + o[1] + ' (' + sgn(o[2], 0) + ')'; }).join(' · ');
  };
  var mdSweep = function (n) {
    var p = MSW[n - 1], c = MSW[n];
    return ['V(H) = 2 + 0.9·(0.7·' + num(p.H) + ' + 0.3·' + num(p.L) + ')',
      '&nbsp;&nbsp;&nbsp;&nbsp; = <b>' + num(c.H) + '</b>',
      'V(L) = 0 + 0.9·' + num(p.H) + ' = <b>' + num(c.L) + '</b>'];
  };
  var MBELL = [
    ['MDP = (S, A, P, R, γ)', ['S = {H, L} · γ = 0.9', 'A(H) = {search, wait}', 'A(L) = {search, recharge}']],
    ['リスクのある行動：L · search', ['p = 0.6 → L のまま、報酬 +2', 'p = 0.4 → バッテリー切れ：−3、H に戻る', '決めるのは確率で、エージェントではない']],
    ['固定された方策 π', ['π(H) = search', 'π(L) = recharge', '問い：π はどれくらい良いか？']],
    ['ベルマン期待方程式', ['V(s) = Σ P(s′|s,π(s))·[r + γ·V(s′)]', '開始：V(H) = V(L) = 0', '']],
    ['スイープ 1', mdSweep(1)],
    ['スイープ 3', mdSweep(3)],
    ['スイープ 200：収束', ['V(H) = 2 + 0.9·(0.7·' + num(MV.H) + ' + 0.3·' + num(MV.L) + ')',
      '&nbsp;&nbsp;&nbsp;&nbsp; = <b>' + num(MV.H) + '</b> ✓ 変化なし', 'V(L) = 0 + 0.9·' + num(MV.H) + ' = <b>' + num(MV.L) + '</b> ✓']],
    ['1 ステップ先を見る：Q(s, a)', ['Q(L, search) = 0.6·(2 + 0.9·' + num(MV.L) + ')',
      '&nbsp;&nbsp;&nbsp;&nbsp; + 0.4·(−3 + 0.9·' + num(MV.H) + ') = <b>' + num(MQ[2]) + '</b>',
      'Q(L, recharge) = 0.9·' + num(MV.H) + ' = <b>' + num(MQ[3]) + '</b> ✓']]
  ];
  var mdSt = function (a, k) {
    var V = MSW[k < 4 ? 0 : k === 4 ? 1 : k === 5 ? 3 : 200];
    MS.forEach(function (s) { a.text(X + 'md-v' + s, num(V[s])); });
    MROWS.forEach(function (r, i) {
      var inPi = MPI[r[0]] === r[1];
      tone(a, X + 'md-r' + i, k >= 2 && inPi ? 'green' : (k === 1 && i === 2) ? 'amber' : 'gray');
      cls(a, X + 'md-r' + i, X + 'hot', (k === 1 && i === 2) || (k === 7 && r[0] === 'L'));
      vis(a, X + 'md-p' + i, k >= 2 && inPi);
      vis(a, X + 'md-q' + i, k >= 7);
    });
    var rows = k < 3 ? 0 : k === 3 ? 1 : k === 4 ? 2 : k === 5 ? 4 : 5;
    range(5).forEach(function (j) { vis(a, X + 'md-s' + j, j < rows); cls(a, X + 'md-s' + j, X + 'cur', j === rows - 1 && k < 7); });
    var b = MBELL[Math.min(k, 7)];
    a.text(X + 'md-bh', b[0]);
    range(3).forEach(function (j) { a.text(X + 'md-b' + j, b[1][j]); });
    vis(a, X + 'md-mk', k >= 1);
    vis(a, X + 'md-m', k >= 8);
  };

  S.push({
    level: 'mid', id: 'mdp', title: 'マルコフ決定過程', pillar: 'MDP', file: 'mdp.py',
    tag: '世界を<b>状態・行動・確率・報酬</b>として書き表し、ベルマン方程式で方策を評価します。',
    code: [
      '# P[s][a] = [(prob, next state, reward)]',
      'P = {',
      "  'H': {'search': [(.7, 'H', 2),",
      "                   (.3, 'L', 2)],",
      "        'wait': [(1.0, 'H', 1)]},",
      "  'L': {'search': [(.6, 'L', 2),",
      "                   (.4, 'H', -3)],",
      "        'recharge': [(1.0, 'H', 0)]},",
      '}',
      'gamma = 0.9',
      "pi = {'H': 'search', 'L': 'recharge'}",
      'def q(s, a, V):      # expected value',
      '    return sum(p * (r + gamma * V[s2])',
      '               for p, s2, r in P[s][a])',
      '',
      "V = {'H': 0.0, 'L': 0.0}",
      'for sweep in range(200):  # evaluate pi',
      '    V = {s: q(s, pi[s], V) for s in P}',
      'print(V)     # H 15.75, L 14.17',
      '',
      'for s in P:               # improve?',
      '    print(s, {a: round(q(s, a, V), 2)',
      '              for a in P[s]})',
      '# H: search 15.75, wait 15.17',
      '# L: search 13.32, recharge 14.17'
    ].join('\n'),
    html: svg() +
      MS.map(function (s, i) {
        return I(X + 'md-c' + s, 30 + i * 190, 50, '<div class="hd">' + (i ? 'L · バッテリー低' : 'H · バッテリー高') + '</div>' +
          '<div class="rl-big" id="' + X + 'md-v' + s + '">0.00</div><div class="rl-sub">V(' + s + ')</div>', { w: 178, h: 94, cls: 'card ' + (i ? 'amber' : 'blue') });
      }).join('') +
      I(X + 'md-tb', 30, 158, '<div class="hd">P(s′ | s, a) · 報酬</div>' +
        MROWS.map(function (r, i) {
          return '<div class="' + X + 'tr gray" id="' + X + 'md-r' + i + '"><b>' + r[0] + '</b><span>' + r[1] + '</span><i>' + mdOut(r) + '</i>' +
            '<em class="hidden" id="' + X + 'md-q' + i + '">' + num(MQ[i]) + '</em><u class="hidden" id="' + X + 'md-p' + i + '">π</u></div>';
        }).join(''), { w: 372, cls: 'card gray' }) +
      I(X + 'md-mk', 30, 344, 'マルコフ性：次の状態は (s, a) だけで決まる', { cls: 'label hidden' }) +
      I(X + 'md-bl', 420, 50, '<div class="hd" id="' + X + 'md-bh">—</div>' +
        range(3).map(function (j) { return '<div class="rl-mono" id="' + X + 'md-b' + j + '"></div>'; }).join(''), { w: 350, h: 128, cls: 'card purple' }) +
      I(X + 'md-sw', 420, 192, '<div class="' + X + 'sh"><span>スイープ</span><span>V(H)</span><span>V(L)</span></div>' +
        MSHOW.map(function (n, j) {
          return '<div class="' + X + 'sr hidden" id="' + X + 'md-s' + j + '"><span>' + n + '</span><b>' + num(MSW[n].H) + '</b><b>' + num(MSW[n].L) + '</b></div>';
        }).join(''), { w: 350, h: 176, cls: 'card blue' }) +
      moral(X + 'md-m', 394, 'V(s) = 結果ごとの r + γ·V(s′) の平均。その後、より良い行動を選ぶ'),
    steps: [
      { line: [1, 2, 3, 4, 5, 6, 7, 8], say: '<b>MDP</b> は状態、行動、遷移確率、報酬を並べたものです。ロボットのバッテリーは <b>High</b> か <b>Low</b> のどちらかです。', run: function (a) {
        mdSt(a, 0); a.flash(X + 'md-cH ' + X + 'md-cL', 'pulse');
      }, wait: 2800 },
      { line: [5, 6], say: '結果は<b>確率的</b>です。Low で search すると確率 0.6 で +2 を得ますが、確率 0.4 でバッテリーが切れます（−3）。', run: function (a) {
        mdSt(a, 1); a.flash(X + 'md-r2', 'pulse');
      }, wait: 3000 },
      { line: [10], say: '<b>方策</b> π は状態ごとに 1 つの行動を選びます。High では search、Low では recharge です。', run: function (a) {
        mdSt(a, 2);
      }, wait: 2600 },
      { line: [11, 12, 13, 15], say: '<b>ベルマン期待方程式</b>：状態の価値は、r + γ·V(s′) を確率で重み付けした平均です。', run: function (a) {
        mdSt(a, 3);
      }, wait: 3000 },
      { line: [16, 17], say: 'スイープ 1 で両方の状態に適用します：V(H) = <b>' + num(MSW[1].H) + '</b>, V(L) = ' + num(MSW[1].L) + '.', run: function (a) {
        mdSt(a, 4); a.flash(X + 'md-vH', 'changed');
      }, wait: 2800 },
      { line: [16, 17], say: '各スイープで直前の値を戻して使います。スイープ 3 の後、V(H) = <b>' + num(MSW[3].H) + '</b>、V(L) = <b>' + num(MSW[3].L) + '</b>.', run: function (a) {
        mdSt(a, 5); a.flash(X + 'md-vH ' + X + 'md-vL', 'changed');
      }, wait: 3000 },
      { line: [16, 17, 18], say: '値が落ち着きます：V(H) = <b>' + num(MV.H) + '</b>, V(L) = <b>' + num(MV.L) + '</b>。もう 1 回スイープしても何も変わりません。', run: function (a) {
        mdSt(a, 6); a.flash(X + 'md-vH ' + X + 'md-vL', 'changed');
      }, wait: 3200 },
      { line: [20, 21, 22, 23, 24], say: '1 ステップ先を見ます。Low では search の値が ' + num(MQ[2]) + ' ですが、recharge は ' + num(MQ[3]) + '。π に勝る行動はないので、π は<b>最適</b>です。', run: function (a) {
        mdSt(a, 7); a.flash(X + 'md-q2 ' + X + 'md-q3', 'pulse');
      }, wait: 3800 },
      { say: '方策を評価し、貪欲に改善する。何も変わらなくなるまで繰り返す。', run: function (a) {
        mdSt(a, 8);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. TD control: SARSA vs Q-learning ======================= */
  var TAL = 0.5, TGM = 0.9, TR = -1, TQSA = -6.0;
  var TACT = ['↑', '→', '↓', '←'];
  var TQN = [-7.0, -5.0, -60.0, -8.0];          /* Q(s′, ·) */
  var TNEXT = 2;                                  /* ε-greedy explored: ↓ */
  var TBEST = TQN.indexOf(Math.max.apply(null, TQN));
  var TSY = TR + TGM * TQN[TNEXT], TSN = TQSA + TAL * (TSY - TQSA);
  var TQY = TR + TGM * TQN[TBEST], TQQ = TQSA + TAL * (TQY - TQSA);
  chk(TBEST === 1 && num(TSY, 1) === '−55.0' && num(TSN, 1) === '−30.5' && num(TQY, 1) === '−5.5' && num(TQQ, 2) === '−5.75', 'td numbers');
  var TGX = 30, TGY = 56, TCS = 64;
  var tcx = function (c) { return TGX + c * TCS + TCS / 2; };
  var tcy = function (r) { return TGY + r * TCS + TCS / 2; };
  var tKind = function (r, c) { return r === 2 ? (c === 0 ? 'S' : c === 4 ? 'G' : 'X') : ''; };
  var tRoute = function (cells, off) {
    return cells.map(function (p, i) { return (i ? 'L ' : 'M ') + (tcx(p[1]) + off) + ' ' + (tcy(p[0]) + off); }).join(' ');
  };
  var TSAFE = [[2, 0], [1, 0], [0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 4], [2, 4]];
  var TEDGE = [[2, 0], [1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [2, 4]];
  var TQV = function (v) { return num(v, 1); };
  var tdCells = range(3).map(function (r) {
        return range(5).map(function (c) {
          var kd = tKind(r, c), o = { w: TCS - 4, h: TCS - 4 };
          var body = kd === 'S' ? '<b>S</b>' : kd === 'G' ? '<b>🏁</b>' : kd === 'X' ? '<em>崖</em><em>−100</em>' :
            (r === 1 && c === 1) ? '<i>s</i>' : (r === 1 && c === 2) ? '<i>s′</i>' : '';
          o.cls = 'rl-cell ' + X + 'cell ' + (kd === 'G' ? 'green' : kd === 'X' ? 'red' : 'gray');
          return I(X + 'td-c' + r + c, TGX + c * TCS + 2, TGY + r * TCS + 2, '<small>' + r + ',' + c + '</small>' + body, o);
        }).join('');
      }).join('');
  var tdSt = function (a, k) {
    var bot = k >= 1 ? [1, 2] : [1, 1];
    a.move(X + 'td-bot', tcx(bot[1]) - 18, tcy(bot[0]) - 18);
    vis(a, X + 'td-bot', k < 7);
    cls(a, X + 'td-wa', 'drawn', k >= 1 && k < 7);
    cls(a, X + 'td-wb', 'drawn', k >= 2 && k < 7);
    vis(a, X + 'td-tr', k >= 1 && k < 7);
    vis(a, X + 'td-a2', k >= 2 && k < 7);
    vis(a, X + 'td-f', k >= 3 && k < 7);
    vis(a, X + 'td-sa', k >= 4);
    vis(a, X + 'td-ql', k >= 5);
    vis(a, X + 'td-on ' + X + 'td-off', k >= 6);
    cls(a, X + 'td-sa', 'glow', k === 4);
    cls(a, X + 'td-ql', 'glow', k === 5);
    range(4).forEach(function (i) {
      tone(a, X + 'td-qn' + i, (k >= 2 && i === TNEXT) ? 'amber' : (k >= 5 && i === TBEST) ? 'purple' : 'gray');
    });
    a.text(X + 'td-qh', k >= 4 ? 'Q(s, →): ' + TQV(TQSA) + ' （更新前）' : 'Q(s, →) = ' + TQV(TQSA));
    cls(a, X + 'td-ps', 'drawn', k >= 7);
    cls(a, X + 'td-pq', 'drawn', k >= 7);
    vis(a, X + 'td-lgs ' + X + 'td-lgq', k >= 7);
    vis(a, X + 'td-m', k >= 8);
  };

  S.push({
    level: 'mid', id: 'td-sarsa', title: 'TD 制御：SARSA と Q 学習', pillar: 'TD 学習', file: 'td_control.py',
    tag: '<b>毎ステップ</b>、次の状態についての推測から学習します。そして <b>max</b> という 1 語で学習内容がどう変わるかを見ます。',
    code: [
      'alpha, gamma, eps = 0.5, 0.9, 0.1',
      'Q = defaultdict(float)     # Q[s, a]',
      '',
      'def pick(s):               # eps-greedy',
      '    if random.random() < eps:',
      '        return random.choice(ACTIONS)',
      '    return max(ACTIONS,',
      '               key=lambda a: Q[s, a])',
      '',
      's = env.reset(); a = pick(s)',
      'while True:',
      '    s2, r, done = env.step(s, a)',
      '    a2 = pick(s2)        # next action',
      '    # SARSA: value of the action it takes',
      '    y = r + gamma * Q[s2, a2] * (not done)',
      '    # Q-learning: value of the best one',
      '    # y = r + gamma * max(Q[s2, b]',
      '    #       for b in ACTIONS) * (not done)',
      '    Q[s, a] += alpha * (y - Q[s, a])',
      '    if done: break',
      '    s, a = s2, a2        # on-policy'
    ].join('\n'),
    html: svg() + tdCells +
      '<svg class="wires ' + X + 'over" viewBox="0 0 800 450" width="800" height="450" aria-hidden="true">' +
        wire(X + 'td-wa', 'M ' + tcx(1) + ' ' + tcy(1) + ' L ' + (tcx(2) - 22) + ' ' + tcy(1), { cls: X + 'arr blue' }) +
        wire(X + 'td-wb', 'M ' + tcx(2) + ' ' + (tcy(1) + 20) + ' L ' + tcx(2) + ' ' + (tcy(2) - 8), { cls: X + 'arr amber dashed' }) +
        wire(X + 'td-ps', tRoute(TSAFE, -5), { cls: X + 'route blue', marker: 'none' }) +
        wire(X + 'td-pq', tRoute(TEDGE, 5), { cls: X + 'route amber', marker: 'none' }) +
      '</svg>' +
      I(X + 'td-bot', tcx(1) - 18, tcy(1) - 18, '🤖', { w: 36, h: 36, cls: 'rl-bot' }) +
      I(X + 'td-tr', 30, 262, '(s, a, r, s′) = ((1,1), →, ' + num(TR, 0) + ', (1,2))', { cls: 'chip blue hidden' }) +
      I(X + 'td-a2', 30, 300, 'a′ = ' + TACT[TNEXT] + ' · ε-greedy が探索を選択', { cls: 'chip amber hidden' }) +
      I(X + 'td-f', 30, 342, 'ターゲット y = r + γ·(s′ での推測) · δ = y − Q(s, a)', { cls: 'label rl-mono hidden' }) +
      I(X + 'td-q', 380, 50, '<div class="hd">Q テーブル · α = 0.5 · γ = 0.9</div><div class="rl-mono" id="' + X + 'td-qh"></div>' +
        '<div class="' + X + 'qrow"><span class="rl-sub">Q(s′, ·)</span>' + TACT.map(function (t, i) {
          return '<span class="chip gray" id="' + X + 'td-qn' + i + '">' + t + ' ' + TQV(TQN[i]) + '</span>';
        }).join('') + '</div>', { w: 390, h: 104, cls: 'card gray' }) +
      I(X + 'td-sa', 380, 166, '<div class="hd">SARSA</div><div class="rl-mono">y = r + γ·Q(s′, a′)</div>' +
        '<div class="rl-mono">= ' + num(TR, 0) + ' + 0.9·(' + TQV(TQN[TNEXT]) + ')</div><div class="rl-mono">= <b>' + TQV(TSY) + '</b></div>' +
        '<div class="rl-mono ' + X + 'up">Q(s, →): ' + TQV(TQSA) + ' → <b>' + TQV(TSN) + '</b></div>', { w: 190, h: 148, cls: 'card blue hidden' }) +
      I(X + 'td-ql', 580, 166, '<div class="hd">Q 学習</div><div class="rl-mono">y = r + γ·max Q(s′, ·)</div>' +
        '<div class="rl-mono">= ' + num(TR, 0) + ' + 0.9·(' + TQV(TQN[TBEST]) + ')</div><div class="rl-mono">= <b>' + TQV(TQY) + '</b></div>' +
        '<div class="rl-mono ' + X + 'up">Q(s, →): ' + TQV(TQSA) + ' → <b>' + num(TQQ, 2) + '</b></div>', { w: 190, h: 148, cls: 'card purple hidden' }) +
      I(X + 'td-on', 380, 326, 'オンポリシー：実際の行動を学ぶ', { w: 190, cls: 'chip blue ' + X + 'fit hidden' }) +
      I(X + 'td-off', 580, 326, 'オフポリシー：貪欲な計画を学ぶ', { w: 190, cls: 'chip purple ' + X + 'fit hidden' }) +
      I(X + 'td-lgs', 30, 270, 'SARSA：崖から 1 行離れた安全な経路', { cls: 'chip blue hidden' }) +
      I(X + 'td-lgq', 30, 308, 'Q 学習：崖の縁を通る最短経路', { cls: 'chip amber hidden' }) +
      moral(X + 'td-m', 394, 'SARSA は自分が従う方策を学び、Q 学習は貪欲な方策を学ぶ'),
    steps: [
      { line: [0, 1], say: '崖の世界：1 ステップごとに −1、落ちると <b>−100</b>（そして S に戻る）。Q 値は推測から始まります。', run: function (a) {
        tdSt(a, 0); a.flash(X + 'td-c21 ' + X + 'td-c22 ' + X + 'td-c23', 'pulse');
      }, wait: 2800 },
      { line: [9, 10, 11], say: 's にいるエージェントが <b>→</b> を選び、r = −1 を得て s′ に移ります。時間差分学習は<b>その場で</b>更新します。', run: function (a) {
        tdSt(a, 1);
      }, wait: 2800 },
      { line: [3, 4, 5, 12], say: '次の行動 a′ を ε-greedy で選びます。今回は<b>探索</b>して、崖の方向の ↓ を選びました。', run: function (a) {
        tdSt(a, 2); a.flash(X + 'td-qn2', 'pulse');
      }, wait: 2800 },
      { line: [14, 18], say: 'TD はエピソードの終わりを待ちません。ターゲットには s′ の価値の<b>推測</b>を使います（ブートストラップ）。', run: function (a) {
        tdSt(a, 3);
      }, wait: 2800 },
      { line: [13, 14, 18], say: '<b>SARSA</b> は実際に取る行動を使います：y = −1 + 0.9·(−60) = <b>' + TQV(TSY) + '</b> なので、Q(s,→) の新しい値は ' + TQV(TSN) + '.', run: function (a) {
        tdSt(a, 4); a.send(X + 'td-qn2', X + 'td-sa', TQV(TQN[TNEXT]));
      }, wait: 3400 },
      { line: [15, 16, 17, 18], say: '<b>Q 学習</b>は代わりに次の最良の行動を使います：y = −1 + 0.9·(−5) = <b>' + TQV(TQY) + '</b> なので、Q(s,→) はほとんど動きません。', run: function (a) {
        tdSt(a, 5); a.send(X + 'td-qn1', X + 'td-ql', TQV(TQN[TBEST]));
      }, wait: 3400 },
      { line: [12, 20], say: 'SARSA は<b>オンポリシー</b>です。その価値には自分自身のランダムな踏み外しが含まれます。Q 学習は<b>オフポリシー</b>です。探索しながら貪欲な計画を学びます。', run: function (a) {
        tdSt(a, 6);
      }, wait: 3600 },
      { line: [3, 4, 5], say: 'ε = 0.1 で学習すると、SARSA は<b>安全な</b>経路を歩きます。Q 学習は縁を通る短い経路を取り、探索中により頻繁に落ちます。', run: function (a) {
        tdSt(a, 7);
      }, wait: 3600 },
      { say: '更新は同じでもターゲットが違う：何からブートストラップするかで学ぶ内容が決まる。', run: function (a) {
        tdSt(a, 8);
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Exploration strategies ======================= */
  var EK = 0.995, ELO = 0.05;
  var eEps = function (ep) { return Math.max(ELO, Math.pow(EK, ep)); };
  var EMARK = [0, 100, 300, 600];
  chk(EMARK.map(function (e) { return eEps(e).toFixed(2); }).join() === '1.00,0.61,0.22,0.05' && Math.pow(EK, 600) < ELO, 'decay');
  var epx = function (ep) { return +(30 + ep / 800 * 170).toFixed(1); };
  var epy = function (v) { return +(10 + (1 - v) * 120).toFixed(1); };
  var ECURVE = range(41).map(function (i) { var ep = i * 20; return (i ? 'L ' : 'M ') + epx(ep) + ' ' + epy(eEps(ep)); }).join(' ');
  /* optimistic start: pure greedy, constant α */
  var EQ0 = 5.0, EAL = 0.5, EARMS = ['A', 'B', 'C'], ER = [1, 0, 1];
  var EOPT = (function () {
    var Q = [EQ0, EQ0, EQ0], out = [];
    range(3).forEach(function (t) {
      var best = 0;
      Q.forEach(function (v, i) { if (v > Q[best]) best = i; });
      chk(best === t, 'optimistic order');
      Q[best] += EAL * (ER[best] - Q[best]);
      out.push({ arm: best, r: ER[best], Q: Q.slice() });
    });
    return out;
  })();
  chk(EOPT[2].Q.map(function (v) { return v.toFixed(2); }).join() === '3.00,2.50,3.00', 'optimistic values');
  /* count bonus: beta / sqrt(N) */
  var EBETA = 1.0, EN = [100, 49, 25, 16, 4, 1], EN2 = 25;
  var eBon = function (n) { return EBETA / Math.sqrt(n); };
  var eArg = function (ns) { var b = 0; ns.forEach(function (n, i) { if (eBon(n) > eBon(ns[b])) b = i; }); return b; };
  var EPICK1 = eArg(EN), ENB = EN.slice(); ENB[EPICK1] = EN2;
  var EPICK2 = eArg(ENB);
  chk(EPICK1 === 5 && EPICK2 === 4 && EN.map(function (n) { return eBon(n).toFixed(2); }).join() === '0.10,0.14,0.20,0.25,0.50,1.00' && eBon(EN2).toFixed(2) === '0.20', 'bonus');
  var ECN = ['訪問回数が最も少ない部屋のボーナスが最大なので、エージェントはそこへ向かいます。',
    '訪問 ' + EN2 + ' 回で、その部屋のボーナスは薄れます。次はまれな部屋が選ばれます。'];
  var exPlot = '<svg class="' + X + 'plot" viewBox="0 0 208 150" width="208" height="150" aria-hidden="true">' +
    '<path class="' + X + 'ax" d="M 30 4 L 30 130 L 204 130"/>' +
    '<path class="' + X + 'ax ' + X + 'thin" d="M 30 ' + epy(ELO) + ' L 204 ' + epy(ELO) + '"/>' +
    '<text class="' + X + 'tx" x="24" y="' + (epy(1) + 4) + '" text-anchor="end">1</text>' +
    '<text class="' + X + 'tx" x="24" y="134" text-anchor="end">0</text>' +
    '<text class="' + X + 'tx" x="30" y="146" text-anchor="middle">0</text>' +
    '<text class="' + X + 'tx" x="' + epx(400) + '" y="146" text-anchor="middle">400</text>' +
    '<text class="' + X + 'tx" x="' + epx(800) + '" y="146" text-anchor="middle">800</text>' +
    '<path id="' + X + 'ex-cv" class="wire ' + X + 'cv" pathLength="1" d="' + ECURVE + '"/>' +
    EMARK.map(function (ep, i) {
      return '<circle id="' + X + 'ex-d' + i + '" class="' + X + 'dot hidden" cx="' + epx(ep) + '" cy="' + epy(eEps(ep)) + '" r="5"/>';
    }).join('') + '</svg>';
  var exSt = function (a, k) {
    cls(a, X + 'ex-ca', 'glow', k === 1 || k === 2);
    cls(a, X + 'ex-cb', 'glow', k === 3 || k === 4);
    cls(a, X + 'ex-cc', 'glow', k >= 5 && k <= 7);
    cls(a, X + 'ex-cv', 'drawn', k >= 1);
    vis(a, X + 'ex-ax', k >= 1);
    EMARK.forEach(function (_, i) { vis(a, [X + 'ex-d' + i, X + 'ex-e' + i], k >= 2); });
    var Q = k >= 4 ? EOPT[2].Q : [EQ0, EQ0, EQ0];
    range(3).forEach(function (i) {
      vis(a, X + 'ex-a' + i, k >= 3);
      a.css(X + 'ex-bb' + i, 'width', (Q[i] / EQ0 * 100).toFixed(1) + '%');
      a.text(X + 'ex-bv' + i, Q[i].toFixed(2));
      vis(a, X + 'ex-l' + i, k >= 4);
    });
    vis(a, X + 'ex-bn', k >= 3);
    var ns = k >= 7 ? ENB : EN, pick = k >= 7 ? EPICK2 : EPICK1;
    EN.forEach(function (_, i) {
      vis(a, X + 'ex-r' + i, k >= 5);
      a.text(X + 'ex-rn' + i, 'N = ' + ns[i]);
      a.text(X + 'ex-rb' + i, '+' + eBon(ns[i]).toFixed(2));
      vis(a, X + 'ex-rb' + i, k >= 6);
      cls(a, X + 'ex-r' + i, X + 'pick', k >= 6 && k <= 7 && i === pick);
    });
    vis(a, X + 'ex-cf', k >= 5);
    vis(a, X + 'ex-cn', k >= 6);
    a.text(X + 'ex-cn', k >= 7 ? ECN[1] : ECN[0]);
    vis(a, X + 'ex-m', k >= 8);
  };

  S.push({
    level: 'mid', id: 'exploration', title: '探索戦略', pillar: '探索', file: 'explore.py',
    tag: '固定の ε はいつまでも同じ割合で探索します。より良い 3 つの道具：<b>ε を減衰させる</b>、<b>楽観的に始める</b>、未知のものに<b>ボーナスを払う</b>。',
    code: [
      'import math',
      'from collections import defaultdict',
      '',
      '# 1) decay: explore early, exploit late',
      'def epsilon(ep, lo=0.05, k=0.995):',
      '    return max(lo, k ** ep)',
      '',
      '# 2) optimistic start: untried = great',
      "Q = {a: 5.0 for a in 'ABC'}",
      'def update(a, r, alpha=0.5):',
      '    Q[a] += alpha * (r - Q[a])',
      'a = max(Q, key=Q.get)     # pure greedy',
      '',
      '# 3) count bonus: rare states pay extra',
      'N = defaultdict(int)',
      'def with_bonus(s, r, beta=1.0):',
      '    N[s] += 1',
      '    return r + beta / math.sqrt(N[s])'
    ].join('\n'),
    html: svg() +
      I(X + 'ex-ca', 30, 50, '<div class="hd">1 · ε の減衰</div><div class="hidden" id="' + X + 'ex-ax">' + exPlot + '</div>' +
        EMARK.map(function (ep, i) {
          return '<div class="rl-trow hidden" id="' + X + 'ex-e' + i + '"><i>ep ' + ep + '</i> ε = <b>' + eEps(ep).toFixed(2) + '</b>' + (i === 3 ? ' （下限）' : '') + '</div>';
        }).join(''), { w: 236, h: 320, cls: 'card blue' }) +
      I(X + 'ex-cb', 282, 50, '<div class="hd">2 · 楽観的初期値</div>' +
        EARMS.map(function (n, i) {
          return '<div class="' + X + 'brow hidden" id="' + X + 'ex-a' + i + '"><b>' + n + '</b><span class="rl-bar"><i id="' + X + 'ex-bb' + i + '"></i></span>' +
            '<em id="' + X + 'ex-bv' + i + '">5.00</em></div>';
        }).join('') +
        '<div class="rl-sub hidden" id="' + X + 'ex-bn">Q₀ = 5.0、実際のどの報酬（0 か 1）よりはるかに大きい</div>' +
        EOPT.map(function (o, i) {
          return '<div class="rl-trow hidden" id="' + X + 'ex-l' + i + '"><i>pull ' + (i + 1) + '</i> ' + EARMS[o.arm] + ' · r = ' + o.r + ' → Q = <b>' + o.Q[o.arm].toFixed(2) + '</b></div>';
        }).join(''), { w: 236, h: 320, cls: 'card purple' }) +
      I(X + 'ex-cc', 534, 50, '<div class="hd">3 · カウントボーナス</div>' +
        '<div class="rl-mono hidden" id="' + X + 'ex-cf">ボーナス = β / √N(s), β = 1</div>' +
        '<div class="' + X + 'rooms">' + EN.map(function (n, i) {
          return '<div class="' + X + 'room hidden" id="' + X + 'ex-r' + i + '"><span id="' + X + 'ex-rn' + i + '">N = ' + n + '</span>' +
            '<b class="hidden" id="' + X + 'ex-rb' + i + '">+' + eBon(n).toFixed(2) + '</b></div>';
        }).join('') + '</div>' +
        '<div class="rl-sub hidden" id="' + X + 'ex-cn"></div>',
        { w: 236, h: 320, cls: 'card green' }) +
      moral(X + 'ex-m', 394, '意図して探索する：ε を減衰させ、楽観的に始め、未知に報酬を与える'),
    steps: [
      { line: [3, 7, 13], say: '固定の ε はいつまでも探索を続け、純粋な貪欲法では一部の行動を一度も試さないことがあります。よく使われる 3 つの対策を見ていきます。', run: function (a) {
        exSt(a, 0); a.flash(X + 'ex-ca ' + X + 'ex-cb ' + X + 'ex-cc', 'pulse');
      }, wait: 2800 },
      { line: [3, 4, 5], say: '<b>ε の減衰</b>：完全にランダム（ε = 1）から始め、エピソードごとに 0.995 を掛け、下限 0.05 まで下げます。', run: function (a) {
        exSt(a, 1);
      }, wait: 2800 },
      { line: [4, 5], say: '100 エピソード後は ε = <b>' + eEps(100).toFixed(2) + '</b>、300 エピソード後は ' + eEps(300).toFixed(2) + '、およそ 600 エピソード以降は下限のままです。', run: function (a) {
        exSt(a, 2);
      }, wait: 3200 },
      { line: [7, 8], say: '<b>楽観的初期値</b>：すべての Q を 5.0 から始めます。実際の報酬は 0 か 1 だけなので、まだ試していない行動はどれもとても良く見えます。', run: function (a) {
        exSt(a, 3);
      }, wait: 3000 },
      { line: [9, 10, 11], say: '純粋な貪欲法でもすべてを試します。A が 3.00 に下がるので、次は B（5.0）、その次は C です。<b>ランダム性</b>は不要です。', run: function (a) {
        exSt(a, 4); a.flash(X + 'ex-l0 ' + X + 'ex-l1 ' + X + 'ex-l2', 'pulse');
      }, wait: 3400 },
      { line: [13, 14], say: '<b>カウントボーナス</b>：各状態を何回訪れたかを記録します。', run: function (a) {
        exSt(a, 5);
      }, wait: 2600 },
      { line: [15, 16, 17], say: '報酬に β/√N を加えます。100 回訪れた部屋は +0.10、1 回だけの部屋は <b>+1.00</b>。好奇心がエージェントをそこへ引き寄せます。', run: function (a) {
        exSt(a, 6);
      }, wait: 3400 },
      { line: [16, 17], say: 'エージェントが訪れるにつれて N が増え、ボーナスは薄れます（25 回訪問 → +0.20）。ボーナスは次のまれな部屋へ移ります。', run: function (a) {
        exSt(a, 7); a.flash(X + 'ex-rn' + EPICK1, 'changed');
      }, wait: 3400 },
      { say: '3 つとも、序盤は多く探索し、後半は探索を減らします。固定の ε は探索をやめません。', run: function (a) {
        exSt(a, 8);
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Reward shaping ======================= */
  var RGOAL = 5, RFLAG = 3;
  var rBase = function (s, s2) { return s2 === RGOAL ? 10 : -0.1; };
  var rNaive = function (s, s2) { return rBase(s, s2) + (s2 === RFLAG ? 1 : 0); };
  var rPhi = function (s) { return s - RGOAL; };
  var rPbrs = function (s, s2) { return rBase(s, s2) + 1.0 * rPhi(s2) - rPhi(s); };
  var rRet = function (path, R) { var t = 0; for (var i = 1; i < path.length; i++) t += R(path[i - 1], path[i]); return t; };
  var RFIN = [0, 1, 2, 3, 4, 5];
  var RLOOP = [0, 1, 2, 3];
  range(23).forEach(function () { RLOOP.push(2, 3); });
  RLOOP.push(2);
  var RRULES = [rBase, rNaive, rPbrs];
  var RRES = RRULES.map(function (R) { return { f: rRet(RFIN, R), l: rRet(RLOOP, R) }; });
  chk(RLOOP.length - 1 === 50 && RRES.map(function (r) { return num(r.f, 1) + '/' + num(r.l, 1); }).join() === '9.6/−5.0,10.6/19.0,14.6/−3.0', 'shaping returns');
  chk(RRES[0].f > RRES[0].l && RRES[1].l > RRES[1].f && RRES[2].f > RRES[2].l, 'shaping winners');
  var RF_FWD = rPhi(3) - rPhi(2), RF_BACK = rPhi(2) - rPhi(3);
  chk(RF_FWD === 1 && RF_BACK === -1, 'shaping F');
  var rcx = function (c) { return 40 + c * 122; };
  var RNAMES = ['疎な報酬（1 ステップ −0.1、ゴール +10）', '素朴な方法：旗で + 1', 'ポテンシャル：+ F = Φ(s′) − Φ(s)'];
  var rsSt = function (a, k) {
    var at = (k === 1 || k === 2 || k >= 6) ? 5 : k >= 3 ? 2 : 0;
    a.move(X + 'rs-bot', rcx(at) + 32, 68);
    vis(a, X + 'rs-fl', k >= 2);
    range(6).forEach(function (c) { vis(a, X + 'rs-p' + c, k >= 4); });
    vis(a, X + 'rs-F', k >= 5);
    var rows = k < 1 ? 0 : k < 3 ? 1 : k < 6 ? 2 : 3;
    range(3).forEach(function (i) {
      vis(a, X + 'rs-r' + i, i < rows);
      cls(a, X + 'rs-r' + i, X + 'cur', i === rows - 1 && k < 7);
    });
    cls(a, X + 'rs-c2 ' + X + 'rs-c3', X + 'loop', k >= 3 && k < 6);
    vis(a, X + 'rs-th', k >= 7);
    vis(a, X + 'rs-m', k >= 8);
  };

  S.push({
    level: 'mid', id: 'reward-shaping', title: '報酬整形', pillar: '報酬', file: 'shaping.py',
    tag: '追加の報酬は学習を速めることもあれば、間違ったことを教えることもあります。<b>ポテンシャルベース</b>の報酬整形が安全な方法です。',
    code: [
      'GOAL, FLAG = 5, 3',
      'def base(s, s2):          # sparse task',
      '    return 10.0 if s2 == GOAL else -0.1',
      '',
      'def naive(s, s2):         # +1 at flag',
      '    bonus = 1.0 if s2 == FLAG else 0.0',
      '    return base(s, s2) + bonus',
      '',
      'def phi(s):               # potential',
      '    return s - GOAL       # -distance',
      '',
      'def pbrs(s, s2, gamma=1.0):',
      '    F = gamma * phi(s2) - phi(s)',
      '    return base(s, s2) + F',
      'def ret(path, R):         # gamma = 1',
      '    return sum(R(s, s2) for s, s2',
      '               in zip(path, path[1:]))',
      'finish = [0, 1, 2, 3, 4, 5]',
      'loop = [0, 1, 2, 3] + [2, 3] * 23 + [2]',
      'for R in (base, naive, pbrs):',
      '    f = round(ret(finish, R), 1)',
      '    l = round(ret(loop, R), 1)',
      '    print(R.__name__, f, l)',
      '# base 9.6 -5.0 | naive 10.6 19.0',
      '# pbrs 14.6 -3.0'
    ].join('\n'),
    html: svg() +
      range(6).map(function (c) {
        var body = c === RGOAL ? '<b>🏁</b>' : c === RFLAG ? '<b class="hidden" id="' + X + 'rs-fl">🚩</b>' : '';
        return I(X + 'rs-c' + c, rcx(c), 50, '<small>' + c + '</small>' + body, { w: 104, h: 64, cls: 'rl-cell ' + (c === RGOAL ? 'green' : 'gray') }) +
          I(X + 'rs-p' + c, rcx(c) + 16, 124, 'Φ = ' + num(rPhi(c), 0), { w: 72, cls: 'chip purple ' + X + 'fit hidden' });
      }).join('') +
      I(X + 'rs-bot', rcx(0) + 32, 68, '🤖', { w: 40, h: 40, cls: 'rl-bot' }) +
      I(X + 'rs-F', 40, 160, '2 → 3: F = Φ(3) − Φ(2) = ' + sgn(RF_FWD, 0) + ' · 3 → 2: F = ' + num(RF_BACK, 0) + ' · ループの合計は 0',
        { cls: 'label rl-mono hidden' }) +
      I(X + 'rs-tb', 40, 190, '<div class="' + X + 'rt ' + X + 'rth"><span>報酬ルール</span><span>ゴール 0 → 5</span><span>ループ 2 ↔ 3（50 ステップ）</span><span>勝者</span></div>' +
        RRES.map(function (r, i) {
          var finWins = r.f > r.l;
          return '<div class="' + X + 'rt hidden" id="' + X + 'rs-r' + i + '"><span>' + RNAMES[i] + '</span><b>' + num(r.f, 1) + '</b><b>' + num(r.l, 1) + '</b>' +
            '<em class="badge ' + (finWins ? 'green' : 'red') + '">' + (finWins ? 'ゴール ✓' : 'ループ ✗ 報酬ハッキング') + '</em></div>';
        }).join('') +
        '<div class="rl-sub hidden" id="' + X + 'rs-th">ポテンシャルベースの報酬整形は、どの方策が最良かを決して変えません（1999 年の結果）。早めのヒントを加えるだけです。</div>',
        { w: 720, h: 194, cls: 'card gray' }) +
      moral(X + 'rs-m', 394, 'F = γΦ(s′) − Φ(s) で整形する：学習は速く、最良の方策は同じ'),
    steps: [
      { line: [0, 1, 2], say: '通路：1 ステップごとに −0.1、ゴールで <b>+10</b>。ランダムなエージェントはめったにゴールに着かないので、学習が遅くなります。', run: function (a) {
        rsSt(a, 0);
      }, wait: 2800 },
      { line: [14, 15, 16, 17, 18], say: '2 つの振る舞いを比べます。ゴールへまっすぐ歩くか、50 ステップ間ループするか。元の報酬では、ゴールする方が勝ちます：<b>' + num(RRES[0].f, 1) + '</b>、ループは ' + num(RRES[0].l, 1) + '.', run: function (a) {
        rsSt(a, 1);
        if (!a.instant) { a.move(X + 'rs-bot', rcx(0) + 32, 68); range(5).forEach(function (c) { a.later(250 * (c + 1), function () { a.move(X + 'rs-bot', rcx(c + 1) + 32, 68); }); }); }
      }, wait: 3400 },
      { line: [4, 5, 6], say: '助けるために、誰かがセル 3 の旗を踏むと <b>+1 のボーナス</b>を与えるようにします。', run: function (a) {
        rsSt(a, 2); a.flash(X + 'rs-c3', 'pulse');
      }, wait: 2600 },
      { line: [18, 19, 20, 21, 22, 23], say: 'エージェントは抜け道を見つけます。2 と 3 の間を行き来して、旗を何度も集めるのです — <b>' + num(RRES[1].l, 1) + '</b> で、ゴールした場合を上回ります (' + num(RRES[1].f, 1) + ').', run: function (a) {
        rsSt(a, 3);
        if (!a.instant) range(4).forEach(function (j) { a.later(400 * j, function () { a.move(X + 'rs-bot', rcx(j % 2 ? 2 : 3) + 32, 68); }); });
      }, wait: 3800 },
      { line: [8, 9], say: 'より良い方法：各状態に<b>ポテンシャル</b> Φ(s) を与えます。ここではゴールまでの距離のマイナスです。', run: function (a) {
        rsSt(a, 4);
      }, wait: 2800 },
      { line: [11, 12, 13], say: 'ボーナスはポテンシャルの<b>変化</b>です。1 歩前進で +1、1 歩後退で −1。ループでは何も得られません。', run: function (a) {
        rsSt(a, 5);
      }, wait: 3200 },
      { line: [19, 20, 21, 22, 24], say: 'ポテンシャルベースの報酬整形では、ゴールする方がはっきり勝ちます：<b>' + num(RRES[2].f, 1) + '</b>、ループは ' + num(RRES[2].l, 1) + '。今では前進の 1 歩ごとにヒントが得られます。', run: function (a) {
        rsSt(a, 6);
      }, wait: 3400 },
      { line: [11, 12], say: '割引がある場合、ルールは F = γ·Φ(s′) − Φ(s) です。この形なら最適方策が変わらないことが証明されています。', run: function (a) {
        rsSt(a, 7);
      }, wait: 3200 },
      { say: '望む結果に報酬を与え、やり方には与えない。整形はポテンシャルだけで行う。', run: function (a) {
        rsSt(a, 8);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- "Go deeper" notes ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mdp': {
      facts: [
        ['定義', 'MDP は (S, A, P, R, γ)：状態、行動、遷移確率 <code>P(s′|s,a)</code>、報酬、割引率'],
        ['ベルマン期待方程式', '<code>V<sup>π</sup>(s) = Σ<sub>s′</sub> P(s′|s,π(s))·[r + γ·V<sup>π</sup>(s′)]</code>'],
        ['行動価値', '<code>Q<sup>π</sup>(s,a)</code> = s で a を取り、その後 π に従ったときの期待収益'],
        ['方策反復法', 'π を評価し、Q<sup>π</sup> に関して貪欲にし、繰り返す。有限回のラウンドで最適方策に到達して止まる']
      ],
      pitfalls: [
        '重要な情報（たとえばバッテリーの使用年数）を状態から外してしまい、マルコフ性が成り立たなくなること。',
        '報酬が行動だけでなく結果にも依存しうることを忘れること。すべての (p, s′, r) について和を取ります。',
        '終わりのないタスクで γ = 1 を使うこと。和が収束しません。'
      ],
      uses: [
        '在庫、保守、待ち行列の制御。確率がデータから分かっている場合。',
        'このコースのすべての強化学習アルゴリズムの背後にある形式的モデル。',
        '正確な答えを計算できる小さな MDP での強化学習アルゴリズムのテスト。'
      ],
      interview: [
        { q: 'V(s) と Q(s, a) の違いは何ですか？', a: 'V は方策のもとで状態を評価し、Q は最初に特定の行動を取ることを評価します。モデルがあれば、1 ステップの先読みで V から Q を、方策で平均することで Q から V を得られます。' },
        { q: '方策反復法は価値反復法とどう違いますか？', a: '方策反復法は固定された方策を完全に評価してから改善します。価値反復法は max を毎回のスイープに組み込みます。方策反復法は、ラウンド数は少ないものの 1 回あたりのコストが高くなります。' },
        { q: '方策評価はスイープなしで解けますか？', a: 'はい。固定された方策ではベルマン方程式は線形なので、V = (I − γP<sup>π</sup>)<sup>−1</sup>R<sup>π</sup> です。状態が多い場合はスイープの方が安く済みます。' }
      ]
    },
    'td-sarsa': {
      facts: [
        ['TD(0) 更新', '<code>Q(s,a) ← Q(s,a) + α·[y − Q(s,a)]</code>。ターゲット y は 1 つの実際の報酬と 1 つの推測から作る'],
        ['SARSA のターゲット', '<code>y = r + γ·Q(s′, a′)</code>。実際に選ばれた次の行動を使う（オンポリシー）'],
        ['Q 学習のターゲット', '<code>y = r + γ·max<sub>b</sub> Q(s′, b)</code>（オフポリシー）'],
        ['Expected SARSA', '<code>y = r + γ·Σ<sub>b</sub> π(b|s′)·Q(s′, b)</code>：SARSA より分散が小さい']
      ],
      pitfalls: [
        '終端状態からブートストラップすること。推測には <code>(not done)</code> を掛けます。',
        'ステップサイズ α が大きすぎると値が振動し、小さすぎると何も学習されません。',
        'Q 学習はノイズのある推定値の max を取るので、上方に偏ります（最大化バイアス）。Double Q 学習で修正できます。'
      ],
      uses: [
        'Q 値の表を使う、小さく離散的な制御問題。',
        'Q 学習は基本レベルの DQN の土台です。',
        '学習中のミスにお金がかかる実システムでのオンライン学習には SARSA が向いています。'
      ],
      interview: [
        { q: 'TD 学習における「ブートストラップ」とは何ですか？', a: '推定値を別の推定値から更新することです。ターゲットは完全な収益を待たずに Q(s′, ·) を使います。' },
        { q: '崖の世界で SARSA がより安全な経路を学ぶのはなぜですか？', a: 'そのターゲットには実際に行った探索的な動きが含まれるため、崖の隣の状態は低い価値になり、学習された方策は崖から距離を取ります。' },
        { q: 'TD とモンテカルロの違いは？', a: 'モンテカルロはエピソードの収益を待ちます。バイアスはなく、分散が大きいです。TD は推測から毎ステップ更新します。多少のバイアスがあり、分散は小さく、終わりのないタスクでも使えます。' }
      ]
    },
    'exploration': {
      facts: [
        ['ε の減衰', '<code>ε = max(ε<sub>min</sub>, ε<sub>0</sub>·k<sup>ep</sup>)</code>。決まったステップ数での線形減衰もよく使われる'],
        ['楽観的初期値', '高い初期 Q 値によって、貪欲なエージェントもすべての行動を試す。実際の報酬が届くにつれて効果は薄れる'],
        ['カウントボーナス', '<code>r + β/√N(s)</code>：めったに見ない状態には追加の報酬が出る'],
        ['Softmax / ボルツマン', 'exp(Q/τ) に比例する確率で行動を選ぶ：良い行動ほど頻繁に、悪い行動はまれに']
      ],
      pitfalls: [
        'ε を速く減衰させすぎること。エージェントが良い状態を見つける前に落ち着いてしまいます。',
        '楽観的な値と標本平均の組み合わせ。最初の実際の報酬が初期値を置き換えてしまうので、一定の α を使います。',
        '巨大な状態空間ではほとんどの状態が新しく、正確なカウントは機能しません。代わりに疑似カウントや予測誤差が使われます。'
      ],
      uses: [
        'DQN 型の学習での ε スケジュール（多くの場合、最初の 100 万ステップで 1.0 → 0.05）。',
        '報酬が非常に疎なゲームやロボット向けの好奇心ボーナス。',
        '表形式の手法や推薦システムでの楽観的初期値。'
      ],
      interview: [
        { q: 'ε を固定せずに減衰させるのはなぜですか？', a: '序盤は推定値が粗く、探索のコストも安いからです。後になるとエージェントは十分に知っており、ランダムな行動は報酬を失うだけです。' },
        { q: '内発的動機づけとは何ですか？', a: '新しさや驚きに対してエージェントが自分に与える報酬です。タスクの報酬に加えるので、タスクが何の信号も与えないときでも探索します。' },
        { q: '大きくノイズの多い世界でカウントボーナスが失敗するのはなぜですか？', a: 'ランダムに変化する源（「ノイジー TV」）は常に新しく見えるため、エージェントがいつまでも引き寄せられることがあります。学習可能な予測誤差に基づくボーナスが役立ちます。' }
      ]
    },
    'reward-shaping': {
      facts: [
        ['整形された報酬', '<code>r′ = r + F(s, s′)</code>：学習を速めるための追加の信号'],
        ['ポテンシャルベース', '<code>F = γ·Φ(s′) − Φ(s)</code> なら、どんな Φ でも最適方策は変わらない'],
        ['安全な理由', 'どの経路でも F の項は打ち消し合って γ<sup>T</sup>Φ(s<sub>T</sub>) − Φ(s<sub>0</sub>) になるので、ループでボーナスを稼げない'],
        ['良い Φ', 'V(s) の大まかな推測。たとえばゴールまでの距離のマイナス']
      ],
      pitfalls: [
        '<b>報酬ハッキング</b>：ステップへのボーナス（チェックポイント、ポイント、速度）が、本当の目標の代わりに荒稼ぎされること。',
        '終端状態では Φ を 0 にします。そうしないと、エピソードの終わりで方策の順位が変わることがあります。',
        '報酬整形は学習を速めますが、間違った目標を測る報酬は直せません。'
      ],
      uses: [
        'ロボットのタスク：つかむのに成功する前に、物体に近づくためのヒント。',
        '勝つことがまれなゲーム：進捗に基づくヒント。',
        '提案されたボーナスの確認：ポテンシャルの差でなければ、エージェントが荒稼ぎできるループを探します。'
      ],
      interview: [
        { q: '報酬ハッキングとは何ですか？', a: 'エージェントが、意図された目標ではなく書かれたとおりの報酬を最大化することです。たとえば、ループしてボーナスを永遠に集め続けます。' },
        { q: 'ポテンシャルベースのボーナスがループを生まないのはなぜですか？', a: 'ループを 1 周すると同じ状態に戻るので、Φ の差が打ち消し合います（γ &lt; 1 ならループでわずかに損をします）。' },
        { q: '報酬整形と探索ボーナス、どちらを使う？', a: '報酬整形は目標についてのあなたの知識を注入します。探索ボーナスは目標を知らなくても新しさに報酬を与えます。両者は組み合わせられます。' }
      ]
    }
  });
})();
