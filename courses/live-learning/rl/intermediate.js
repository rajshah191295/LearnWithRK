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
    ['a risky action: L · search', ['p = 0.6 → stays L, reward +2', 'p = 0.4 → battery dies: −3, back to H', 'chance decides, not the agent']],
    ['a fixed policy π', ['π(H) = search', 'π(L) = recharge', 'question: how good is π?']],
    ['Bellman expectation', ['V(s) = Σ P(s′|s,π(s))·[r + γ·V(s′)]', 'start: V(H) = V(L) = 0', '']],
    ['sweep 1', mdSweep(1)],
    ['sweep 3', mdSweep(3)],
    ['sweep 200: converged', ['V(H) = 2 + 0.9·(0.7·' + num(MV.H) + ' + 0.3·' + num(MV.L) + ')',
      '&nbsp;&nbsp;&nbsp;&nbsp; = <b>' + num(MV.H) + '</b> ✓ no change', 'V(L) = 0 + 0.9·' + num(MV.H) + ' = <b>' + num(MV.L) + '</b> ✓']],
    ['look one step ahead: Q(s, a)', ['Q(L, search) = 0.6·(2 + 0.9·' + num(MV.L) + ')',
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
    level: 'mid', id: 'mdp', title: 'Markov Decision Processes', pillar: 'MDPs', file: 'mdp.py',
    tag: 'Write the world as <b>states, actions, chances and rewards</b>, then use the Bellman equation to score a policy.',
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
        return I(X + 'md-c' + s, 30 + i * 190, 50, '<div class="hd">' + (i ? 'L · low battery' : 'H · high battery') + '</div>' +
          '<div class="rl-big" id="' + X + 'md-v' + s + '">0.00</div><div class="rl-sub">V(' + s + ')</div>', { w: 178, h: 94, cls: 'card ' + (i ? 'amber' : 'blue') });
      }).join('') +
      I(X + 'md-tb', 30, 158, '<div class="hd">P(s′ | s, a) · reward</div>' +
        MROWS.map(function (r, i) {
          return '<div class="' + X + 'tr gray" id="' + X + 'md-r' + i + '"><b>' + r[0] + '</b><span>' + r[1] + '</span><i>' + mdOut(r) + '</i>' +
            '<em class="hidden" id="' + X + 'md-q' + i + '">' + num(MQ[i]) + '</em><u class="hidden" id="' + X + 'md-p' + i + '">π</u></div>';
        }).join(''), { w: 372, cls: 'card gray' }) +
      I(X + 'md-mk', 30, 344, 'Markov: the next state depends only on (s, a)', { cls: 'label hidden' }) +
      I(X + 'md-bl', 420, 50, '<div class="hd" id="' + X + 'md-bh">—</div>' +
        range(3).map(function (j) { return '<div class="rl-mono" id="' + X + 'md-b' + j + '"></div>'; }).join(''), { w: 350, h: 128, cls: 'card purple' }) +
      I(X + 'md-sw', 420, 192, '<div class="' + X + 'sh"><span>sweep</span><span>V(H)</span><span>V(L)</span></div>' +
        MSHOW.map(function (n, j) {
          return '<div class="' + X + 'sr hidden" id="' + X + 'md-s' + j + '"><span>' + n + '</span><b>' + num(MSW[n].H) + '</b><b>' + num(MSW[n].L) + '</b></div>';
        }).join(''), { w: 350, h: 176, cls: 'card blue' }) +
      moral(X + 'md-m', 394, 'V(s) = average over outcomes of r + γ·V(s′), then pick better actions'),
    steps: [
      { line: [1, 2, 3, 4, 5, 6, 7, 8], say: 'An <b>MDP</b> lists states, actions, transition chances and rewards. A robot is either on <b>High</b> or <b>Low</b> battery.', run: function (a) {
        mdSt(a, 0); a.flash(X + 'md-cH ' + X + 'md-cL', 'pulse');
      }, wait: 2800 },
      { line: [5, 6], say: 'Outcomes are <b>random</b>: searching on Low pays +2 with p = 0.6, but with p = 0.4 the battery dies (−3).', run: function (a) {
        mdSt(a, 1); a.flash(X + 'md-r2', 'pulse');
      }, wait: 3000 },
      { line: [10], say: 'A <b>policy</b> π picks one action per state: search on High, recharge on Low.', run: function (a) {
        mdSt(a, 2);
      }, wait: 2600 },
      { line: [11, 12, 13, 15], say: 'The <b>Bellman expectation equation</b>: a state\'s value is the probability-weighted average of r + γ·V(s′).', run: function (a) {
        mdSt(a, 3);
      }, wait: 3000 },
      { line: [16, 17], say: 'Sweep 1 applies it to both states: V(H) = <b>' + num(MSW[1].H) + '</b>, V(L) = ' + num(MSW[1].L) + '.', run: function (a) {
        mdSt(a, 4); a.flash(X + 'md-vH', 'changed');
      }, wait: 2800 },
      { line: [16, 17], say: 'Each sweep feeds the last values back in: after sweep 3, V(H) = <b>' + num(MSW[3].H) + '</b> and V(L) = <b>' + num(MSW[3].L) + '</b>.', run: function (a) {
        mdSt(a, 5); a.flash(X + 'md-vH ' + X + 'md-vL', 'changed');
      }, wait: 3000 },
      { line: [16, 17, 18], say: 'The values settle: V(H) = <b>' + num(MV.H) + '</b>, V(L) = <b>' + num(MV.L) + '</b>. One more sweep changes nothing.', run: function (a) {
        mdSt(a, 6); a.flash(X + 'md-vH ' + X + 'md-vL', 'changed');
      }, wait: 3200 },
      { line: [20, 21, 22, 23, 24], say: 'Now look one step ahead: on Low, search scores ' + num(MQ[2]) + ' but recharge ' + num(MQ[3]) + '. No action beats π, so π is <b>optimal</b>.', run: function (a) {
        mdSt(a, 7); a.flash(X + 'md-q2 ' + X + 'md-q3', 'pulse');
      }, wait: 3800 },
      { say: 'Evaluate a policy, then improve it greedily — repeat until nothing changes.', run: function (a) {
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
          var body = kd === 'S' ? '<b>S</b>' : kd === 'G' ? '<b>🏁</b>' : kd === 'X' ? '<em>cliff</em><em>−100</em>' :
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
    a.text(X + 'td-qh', k >= 4 ? 'Q(s, →): ' + TQV(TQSA) + ' before the update' : 'Q(s, →) = ' + TQV(TQSA));
    cls(a, X + 'td-ps', 'drawn', k >= 7);
    cls(a, X + 'td-pq', 'drawn', k >= 7);
    vis(a, X + 'td-lgs ' + X + 'td-lgq', k >= 7);
    vis(a, X + 'td-m', k >= 8);
  };

  S.push({
    level: 'mid', id: 'td-sarsa', title: 'TD Control: SARSA vs Q-learning', pillar: 'TD Learning', file: 'td_control.py',
    tag: 'Learn after <b>every step</b> from a guess about the next state — and see how one word, <b>max</b>, changes what is learned.',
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
      I(X + 'td-a2', 30, 300, 'a′ = ' + TACT[TNEXT] + ' · ε-greedy chose to explore', { cls: 'chip amber hidden' }) +
      I(X + 'td-f', 30, 342, 'target y = r + γ·(guess at s′) · δ = y − Q(s, a)', { cls: 'label rl-mono hidden' }) +
      I(X + 'td-q', 380, 50, '<div class="hd">Q-table · α = 0.5 · γ = 0.9</div><div class="rl-mono" id="' + X + 'td-qh"></div>' +
        '<div class="' + X + 'qrow"><span class="rl-sub">Q(s′, ·)</span>' + TACT.map(function (t, i) {
          return '<span class="chip gray" id="' + X + 'td-qn' + i + '">' + t + ' ' + TQV(TQN[i]) + '</span>';
        }).join('') + '</div>', { w: 390, h: 104, cls: 'card gray' }) +
      I(X + 'td-sa', 380, 166, '<div class="hd">SARSA</div><div class="rl-mono">y = r + γ·Q(s′, a′)</div>' +
        '<div class="rl-mono">= ' + num(TR, 0) + ' + 0.9·(' + TQV(TQN[TNEXT]) + ')</div><div class="rl-mono">= <b>' + TQV(TSY) + '</b></div>' +
        '<div class="rl-mono ' + X + 'up">Q(s, →): ' + TQV(TQSA) + ' → <b>' + TQV(TSN) + '</b></div>', { w: 190, h: 148, cls: 'card blue hidden' }) +
      I(X + 'td-ql', 580, 166, '<div class="hd">Q-learning</div><div class="rl-mono">y = r + γ·max Q(s′, ·)</div>' +
        '<div class="rl-mono">= ' + num(TR, 0) + ' + 0.9·(' + TQV(TQN[TBEST]) + ')</div><div class="rl-mono">= <b>' + TQV(TQY) + '</b></div>' +
        '<div class="rl-mono ' + X + 'up">Q(s, →): ' + TQV(TQSA) + ' → <b>' + num(TQQ, 2) + '</b></div>', { w: 190, h: 148, cls: 'card purple hidden' }) +
      I(X + 'td-on', 380, 326, 'on-policy: learns what it does', { w: 190, cls: 'chip blue ' + X + 'fit hidden' }) +
      I(X + 'td-off', 580, 326, 'off-policy: learns the greedy plan', { w: 190, cls: 'chip purple ' + X + 'fit hidden' }) +
      I(X + 'td-lgs', 30, 270, 'SARSA: safe path, one row from the cliff', { cls: 'chip blue hidden' }) +
      I(X + 'td-lgq', 30, 308, 'Q-learning: shortest path, on the edge', { cls: 'chip amber hidden' }) +
      moral(X + 'td-m', 394, 'SARSA learns the policy it follows; Q-learning learns the greedy one'),
    steps: [
      { line: [0, 1], say: 'A cliff world: −1 per step, <b>−100</b> for falling off (and back to S). Q-values start as guesses.', run: function (a) {
        tdSt(a, 0); a.flash(X + 'td-c21 ' + X + 'td-c22 ' + X + 'td-c23', 'pulse');
      }, wait: 2800 },
      { line: [9, 10, 11], say: 'The agent in s takes <b>→</b>, gets r = −1 and lands in s′. Temporal-difference learning updates <b>right now</b>.', run: function (a) {
        tdSt(a, 1);
      }, wait: 2800 },
      { line: [3, 4, 5, 12], say: 'It picks the next action a′ with ε-greedy. This time it <b>explores</b>: ↓, toward the cliff.', run: function (a) {
        tdSt(a, 2); a.flash(X + 'td-qn2', 'pulse');
      }, wait: 2800 },
      { line: [14, 18], say: 'TD does not wait for the episode to end: the target uses a <b>guess</b> of s′\'s value (bootstrapping).', run: function (a) {
        tdSt(a, 3);
      }, wait: 2800 },
      { line: [13, 14, 18], say: '<b>SARSA</b> uses the action it will really take: y = −1 + 0.9·(−60) = <b>' + TQV(TSY) + '</b>, so Q(s,→) drops to ' + TQV(TSN) + '.', run: function (a) {
        tdSt(a, 4); a.send(X + 'td-qn2', X + 'td-sa', TQV(TQN[TNEXT]));
      }, wait: 3400 },
      { line: [15, 16, 17, 18], say: '<b>Q-learning</b> uses the best next action instead: y = −1 + 0.9·(−5) = <b>' + TQV(TQY) + '</b>, so Q(s,→) barely moves.', run: function (a) {
        tdSt(a, 5); a.send(X + 'td-qn1', X + 'td-ql', TQV(TQN[TBEST]));
      }, wait: 3400 },
      { line: [12, 20], say: 'SARSA is <b>on-policy</b>: its values include its own random slips. Q-learning is <b>off-policy</b>: it learns the greedy plan while it explores.', run: function (a) {
        tdSt(a, 6);
      }, wait: 3600 },
      { line: [3, 4, 5], say: 'Trained with ε = 0.1, SARSA walks a <b>safe</b> path; Q-learning takes the shorter edge path and falls more often while exploring.', run: function (a) {
        tdSt(a, 7);
      }, wait: 3600 },
      { say: 'Same update, different target: what you bootstrap from decides what you learn.', run: function (a) {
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
  var ECN = ['The least-visited room pays most, so the agent goes there.',
    'Visited ' + EN2 + ' times, that room\'s bonus fades; the next rare room wins.'];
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
    level: 'mid', id: 'exploration', title: 'Exploration Strategies', pillar: 'Exploration', file: 'explore.py',
    tag: 'A fixed ε explores at the same rate forever. Three better tools: <b>decay ε</b>, <b>start optimistic</b> and <b>pay a bonus</b> for the unknown.',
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
      I(X + 'ex-ca', 30, 50, '<div class="hd">1 · decay ε</div><div class="hidden" id="' + X + 'ex-ax">' + exPlot + '</div>' +
        EMARK.map(function (ep, i) {
          return '<div class="rl-trow hidden" id="' + X + 'ex-e' + i + '"><i>ep ' + ep + '</i> ε = <b>' + eEps(ep).toFixed(2) + '</b>' + (i === 3 ? ' (floor)' : '') + '</div>';
        }).join(''), { w: 236, h: 320, cls: 'card blue' }) +
      I(X + 'ex-cb', 282, 50, '<div class="hd">2 · optimistic start</div>' +
        EARMS.map(function (n, i) {
          return '<div class="' + X + 'brow hidden" id="' + X + 'ex-a' + i + '"><b>' + n + '</b><span class="rl-bar"><i id="' + X + 'ex-bb' + i + '"></i></span>' +
            '<em id="' + X + 'ex-bv' + i + '">5.00</em></div>';
        }).join('') +
        '<div class="rl-sub hidden" id="' + X + 'ex-bn">Q₀ = 5.0, far above any real reward (0 or 1)</div>' +
        EOPT.map(function (o, i) {
          return '<div class="rl-trow hidden" id="' + X + 'ex-l' + i + '"><i>pull ' + (i + 1) + '</i> ' + EARMS[o.arm] + ' · r = ' + o.r + ' → Q = <b>' + o.Q[o.arm].toFixed(2) + '</b></div>';
        }).join(''), { w: 236, h: 320, cls: 'card purple' }) +
      I(X + 'ex-cc', 534, 50, '<div class="hd">3 · count bonus</div>' +
        '<div class="rl-mono hidden" id="' + X + 'ex-cf">bonus = β / √N(s), β = 1</div>' +
        '<div class="' + X + 'rooms">' + EN.map(function (n, i) {
          return '<div class="' + X + 'room hidden" id="' + X + 'ex-r' + i + '"><span id="' + X + 'ex-rn' + i + '">N = ' + n + '</span>' +
            '<b class="hidden" id="' + X + 'ex-rb' + i + '">+' + eBon(n).toFixed(2) + '</b></div>';
        }).join('') + '</div>' +
        '<div class="rl-sub hidden" id="' + X + 'ex-cn"></div>',
        { w: 236, h: 320, cls: 'card green' }) +
      moral(X + 'ex-m', 394, 'Explore on purpose: decay ε, start optimistic, reward the unknown'),
    steps: [
      { line: [3, 7, 13], say: 'A fixed ε keeps exploring forever, and pure greed may never try some actions. Here are three common fixes.', run: function (a) {
        exSt(a, 0); a.flash(X + 'ex-ca ' + X + 'ex-cb ' + X + 'ex-cc', 'pulse');
      }, wait: 2800 },
      { line: [3, 4, 5], say: '<b>Decay ε</b>: start fully random (ε = 1) and multiply by 0.995 every episode, down to a floor of 0.05.', run: function (a) {
        exSt(a, 1);
      }, wait: 2800 },
      { line: [4, 5], say: 'After 100 episodes ε = <b>' + eEps(100).toFixed(2) + '</b>, after 300 it is ' + eEps(300).toFixed(2) + ', and from about episode 600 it stays at the floor.', run: function (a) {
        exSt(a, 2);
      }, wait: 3200 },
      { line: [7, 8], say: '<b>Optimistic start</b>: every Q begins at 5.0. Real rewards are only 0 or 1, so each untried action looks great.', run: function (a) {
        exSt(a, 3);
      }, wait: 3000 },
      { line: [9, 10, 11], say: 'Pure greed still tries everything: A drops to 3.00, so B (5.0) is next, then C. <b>No randomness</b> needed.', run: function (a) {
        exSt(a, 4); a.flash(X + 'ex-l0 ' + X + 'ex-l1 ' + X + 'ex-l2', 'pulse');
      }, wait: 3400 },
      { line: [13, 14], say: '<b>Count bonus</b>: remember how often each state was visited.', run: function (a) {
        exSt(a, 5);
      }, wait: 2600 },
      { line: [15, 16, 17], say: 'Add β/√N to the reward: a room seen 100 times pays +0.10, a room seen once pays <b>+1.00</b>. Curiosity pulls the agent there.', run: function (a) {
        exSt(a, 6);
      }, wait: 3400 },
      { line: [16, 17], say: 'As the agent visits, N grows and the bonus fades (25 visits → +0.20). The bonus moves on to the next rare room.', run: function (a) {
        exSt(a, 7); a.flash(X + 'ex-rn' + EPICK1, 'changed');
      }, wait: 3400 },
      { say: 'All three explore a lot early and less later, where a fixed ε never stops.', run: function (a) {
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
  var RNAMES = ['sparse (−0.1/step, +10 goal)', 'naive: + 1 at the flag', 'potential: + F = Φ(s′) − Φ(s)'];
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
    level: 'mid', id: 'reward-shaping', title: 'Reward Shaping', pillar: 'Rewards', file: 'shaping.py',
    tag: 'Extra rewards can speed up learning — or teach the wrong thing. <b>Potential-based</b> shaping is the safe way.',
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
      I(X + 'rs-F', 40, 160, '2 → 3: F = Φ(3) − Φ(2) = ' + sgn(RF_FWD, 0) + ' · 3 → 2: F = ' + num(RF_BACK, 0) + ' · a loop adds up to 0',
        { cls: 'label rl-mono hidden' }) +
      I(X + 'rs-tb', 40, 190, '<div class="' + X + 'rt ' + X + 'rth"><span>reward rule</span><span>finish 0 → 5</span><span>loop 2 ↔ 3 (50 steps)</span><span>winner</span></div>' +
        RRES.map(function (r, i) {
          var finWins = r.f > r.l;
          return '<div class="' + X + 'rt hidden" id="' + X + 'rs-r' + i + '"><span>' + RNAMES[i] + '</span><b>' + num(r.f, 1) + '</b><b>' + num(r.l, 1) + '</b>' +
            '<em class="badge ' + (finWins ? 'green' : 'red') + '">' + (finWins ? 'finish ✓' : 'loop ✗ reward hacking') + '</em></div>';
        }).join('') +
        '<div class="rl-sub hidden" id="' + X + 'rs-th">Potential-based shaping never changes which policy is best (a 1999 result); it only adds earlier hints.</div>',
        { w: 720, h: 194, cls: 'card gray' }) +
      moral(X + 'rs-m', 394, 'Shape with F = γΦ(s′) − Φ(s): faster learning, same best policy'),
    steps: [
      { line: [0, 1, 2], say: 'A corridor: −0.1 per step and <b>+10</b> at the goal. A random agent rarely gets there, so it learns slowly.', run: function (a) {
        rsSt(a, 0);
      }, wait: 2800 },
      { line: [14, 15, 16, 17, 18], say: 'Compare two behaviours: walk straight to the goal, or loop for 50 steps. With the plain reward, finishing wins: <b>' + num(RRES[0].f, 1) + '</b> vs ' + num(RRES[0].l, 1) + '.', run: function (a) {
        rsSt(a, 1);
        if (!a.instant) { a.move(X + 'rs-bot', rcx(0) + 32, 68); range(5).forEach(function (c) { a.later(250 * (c + 1), function () { a.move(X + 'rs-bot', rcx(c + 1) + 32, 68); }); }); }
      }, wait: 3400 },
      { line: [4, 5, 6], say: 'To help, someone adds a <b>+1 bonus</b> for stepping onto the flag at cell 3.', run: function (a) {
        rsSt(a, 2); a.flash(X + 'rs-c3', 'pulse');
      }, wait: 2600 },
      { line: [18, 19, 20, 21, 22, 23], say: 'The agent finds a trick: bounce between 2 and 3 and collect the flag again and again — <b>' + num(RRES[1].l, 1) + '</b> beats finishing (' + num(RRES[1].f, 1) + ').', run: function (a) {
        rsSt(a, 3);
        if (!a.instant) range(4).forEach(function (j) { a.later(400 * j, function () { a.move(X + 'rs-bot', rcx(j % 2 ? 2 : 3) + 32, 68); }); });
      }, wait: 3800 },
      { line: [8, 9], say: 'Better: give each state a <b>potential</b> Φ(s), here minus the distance to the goal.', run: function (a) {
        rsSt(a, 4);
      }, wait: 2800 },
      { line: [11, 12, 13], say: 'The bonus is the <b>change</b> in potential: +1 for a step forward, −1 for a step back. A loop earns nothing.', run: function (a) {
        rsSt(a, 5);
      }, wait: 3200 },
      { line: [19, 20, 21, 22, 24], say: 'With potential-based shaping, finishing wins clearly: <b>' + num(RRES[2].f, 1) + '</b> vs ' + num(RRES[2].l, 1) + '. Every forward step now gives a hint.', run: function (a) {
        rsSt(a, 6);
      }, wait: 3400 },
      { line: [11, 12], say: 'With discounting the rule is F = γ·Φ(s′) − Φ(s). This form provably keeps the same optimal policy.', run: function (a) {
        rsSt(a, 7);
      }, wait: 3200 },
      { say: 'Reward what you want, not how you think it should be done — and shape only with potentials.', run: function (a) {
        rsSt(a, 8);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- "Go deeper" notes ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mdp': {
      facts: [
        ['Definition', 'An MDP is (S, A, P, R, γ): states, actions, transition probabilities <code>P(s′|s,a)</code>, rewards and a discount'],
        ['Bellman expectation', '<code>V<sup>π</sup>(s) = Σ<sub>s′</sub> P(s′|s,π(s))·[r + γ·V<sup>π</sup>(s′)]</code>'],
        ['Action value', '<code>Q<sup>π</sup>(s,a)</code> = expected return after taking a in s, then following π'],
        ['Policy iteration', 'Evaluate π, make it greedy with respect to Q<sup>π</sup>, repeat; it stops at an optimal policy in finitely many rounds']
      ],
      pitfalls: [
        'Leaving important information out of the state (for example battery age), so the Markov property no longer holds.',
        'Forgetting that a reward can depend on the outcome, not only on the action — sum over every (p, s′, r).',
        'Using γ = 1 in a task that never ends: the sums do not converge.'
      ],
      uses: [
        'Inventory, maintenance and queue control, where the chances are known from data.',
        'The formal model behind every RL algorithm in this track.',
        'Testing an RL algorithm on a small MDP whose exact answer you can compute.'
      ],
      interview: [
        { q: 'What is the difference between V(s) and Q(s, a)?', a: 'V scores a state under a policy; Q scores taking a specific action first. With a model you can get Q from V by one step of look-ahead, and V from Q by averaging over the policy.' },
        { q: 'How does policy iteration differ from value iteration?', a: 'Policy iteration fully evaluates a fixed policy, then improves it. Value iteration folds the max into every sweep. Policy iteration needs fewer, more expensive rounds.' },
        { q: 'Can policy evaluation be solved without sweeps?', a: 'Yes. For a fixed policy the Bellman equations are linear, so V = (I − γP<sup>π</sup>)<sup>−1</sup>R<sup>π</sup>. Sweeps are cheaper when there are many states.' }
      ]
    },
    'td-sarsa': {
      facts: [
        ['TD(0) update', '<code>Q(s,a) ← Q(s,a) + α·[y − Q(s,a)]</code>, with a target y built from one real reward and one guess'],
        ['SARSA target', '<code>y = r + γ·Q(s′, a′)</code> using the next action actually chosen (on-policy)'],
        ['Q-learning target', '<code>y = r + γ·max<sub>b</sub> Q(s′, b)</code> (off-policy)'],
        ['Expected SARSA', '<code>y = r + γ·Σ<sub>b</sub> π(b|s′)·Q(s′, b)</code>: lower variance than SARSA']
      ],
      pitfalls: [
        'Bootstrapping from a terminal state: multiply the guess by <code>(not done)</code>.',
        'A step size α that is too large makes the values swing; too small and nothing is learned.',
        'Q-learning\'s max over noisy estimates is biased upward (maximisation bias); Double Q-learning fixes it.'
      ],
      uses: [
        'Small, discrete control problems with a table of Q-values.',
        'Q-learning is the basis of DQN in the Foundations level.',
        'SARSA suits online learning on a real system where mistakes during training cost money.'
      ],
      interview: [
        { q: 'What does "bootstrapping" mean in TD learning?', a: 'Updating an estimate from another estimate: the target uses Q(s′, ·) instead of waiting for the full return.' },
        { q: 'Why does SARSA learn a safer path on the cliff?', a: 'Its targets include the exploratory moves it really makes, so states next to the cliff get low values and the learned policy keeps its distance.' },
        { q: 'TD vs Monte Carlo?', a: 'Monte Carlo waits for the episode\'s return: no bias, high variance. TD updates every step from a guess: some bias, lower variance, and it works in tasks that never end.' }
      ]
    },
    'exploration': {
      facts: [
        ['ε decay', '<code>ε = max(ε<sub>min</sub>, ε<sub>0</sub>·k<sup>ep</sup>)</code>; linear decay over a fixed number of steps is also common'],
        ['Optimistic start', 'High initial Q-values make greedy agents try every action; the effect fades as real rewards arrive'],
        ['Count bonus', '<code>r + β/√N(s)</code>: rarely seen states pay extra'],
        ['Softmax / Boltzmann', 'Pick actions with probability ∝ exp(Q/τ): better actions more often, bad ones rarely']
      ],
      pitfalls: [
        'Decaying ε too fast: the agent settles before it has found the good states.',
        'Optimistic values with sample averages: the first real reward replaces the start value, so use a constant α.',
        'In huge state spaces almost every state is new; exact counts fail and pseudo-counts or prediction error are used instead.'
      ],
      uses: [
        'ε schedules in DQN-style training (often 1.0 → 0.05 over the first million steps).',
        'Curiosity bonuses for games and robots with very sparse rewards.',
        'Optimistic start values in tabular methods and recommendation systems.'
      ],
      interview: [
        { q: 'Why decay ε instead of keeping it fixed?', a: 'Early on the estimates are poor and exploring is cheap; later the agent knows enough, and random actions only lose reward.' },
        { q: 'What is intrinsic motivation?', a: 'A reward the agent gives itself for novelty or surprise, added to the task reward, so it explores even when the task gives no signal.' },
        { q: 'Why can a count bonus fail in a large, noisy world?', a: 'A source of random change (the "noisy TV") always looks new, so the agent can be drawn to it forever; bonuses based on learnable prediction error help.' }
      ]
    },
    'reward-shaping': {
      facts: [
        ['Shaped reward', '<code>r′ = r + F(s, s′)</code>: extra signal to speed up learning'],
        ['Potential-based', '<code>F = γ·Φ(s′) − Φ(s)</code> keeps the optimal policy the same, for any Φ'],
        ['Why it is safe', 'Along any path the F terms telescope to γ<sup>T</sup>Φ(s<sub>T</sub>) − Φ(s<sub>0</sub>), so no loop can earn a bonus'],
        ['Good Φ', 'A rough guess of V(s), such as minus the distance to the goal']
      ],
      pitfalls: [
        '<b>Reward hacking</b>: bonuses for steps (checkpoints, points, speed) get farmed instead of the real goal.',
        'Set Φ to 0 at terminal states, or the end of an episode can change the ranking of policies.',
        'Shaping speeds learning but cannot fix a reward that measures the wrong goal.'
      ],
      uses: [
        'Robot tasks: hints for getting closer to an object before the grasp succeeds.',
        'Games with rare wins: progress-based hints.',
        'Checking a proposed bonus: if it is not a potential difference, look for loops the agent could farm.'
      ],
      interview: [
        { q: 'What is reward hacking?', a: 'The agent maximises the reward as written, not the goal as meant — for example by looping to collect a bonus forever.' },
        { q: 'Why can a potential-based bonus not create loops?', a: 'Going around a loop returns to the same state, so the Φ differences cancel (with γ &lt; 1 a loop even loses a little).' },
        { q: 'Shaping or exploration bonus?', a: 'Shaping injects your knowledge of the goal; an exploration bonus rewards novelty without knowing the goal. They can be combined.' }
      ]
    }
  });
})();
