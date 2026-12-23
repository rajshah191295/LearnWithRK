/* Reinforcement Learning track — REAL-WORLD lessons (level 'pro'): a homepage bandit vs an A/B test,
 * restocking a shop as an MDP, moving a robot policy from simulator to the real floor, and
 * debugging a training run honestly.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (the same values the Python would
 * give), with a check that throws if they drift. Every step sets its end state, so a fast-forward
 * (a.instant) lands on the same picture as playback.
 * CSS lives in realworld.css; every class and id is prefixed `drl-p-`. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var commas = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var pct = function (v) { return Math.round(v * 100) + '%'; };
  var num = function (v, d) { var s = v.toFixed(d); return s.charAt(0) === '-' ? '−' + s.slice(1) : s; };
  var money = function (v) { return (v < 0 ? '−' : '') + commas(Math.abs(v)); };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var near = function (x, y) { return Math.abs(x - y) < 1e-9; };

  var S = [];

  /* ======================= 1. Bandit vs A/B test for a homepage banner ======================= */
  var BN = [
    { k: 'A', name: 'サマーセール', t: 'blue' },
    { k: 'B', name: '新着', t: 'amber' },
    { k: 'C', name: 'スタッフのおすすめ', t: 'green' }
  ];
  var BN_CTR = [0.04, 0.05, 0.07], BN_DAY = 9000, BN_DAYS = 3, BN_FLOOR = 0.10;
  var bnAb = function () { return [1 / 3, 1 / 3, 1 / 3]; };
  var bnBandit = function (day, rate) {
    if (day === 0) return [1 / 3, 1 / 3, 1 / 3];
    var best = 0; rate.forEach(function (v, k) { if (v > rate[best]) best = k; });
    var share = [BN_FLOOR, BN_FLOOR, BN_FLOOR];
    share[best] = 1 - 2 * BN_FLOOR;
    return share;
  };
  var bnRun = function (policy) {
    var shows = [0, 0, 0], clicks = [0, 0, 0], days = [];
    for (var d = 0; d < BN_DAYS; d++) {
      var rate = clicks.map(function (c, k) { return c / Math.max(shows[k], 1); });
      var share = policy(d, rate), n = [], c = [];
      range(3).forEach(function (k) {
        n[k] = Math.round(BN_DAY * share[k]);
        c[k] = n[k] * BN_CTR[k];
        shows[k] += n[k]; clicks[k] += c[k];
      });
      days.push({ n: n, clicks: Math.round(c[0] + c[1] + c[2]), rate: shows.map(function (s, k) { return clicks[k] / s; }) });
    }
    return { shows: shows, days: days, total: Math.round(clicks[0] + clicks[1] + clicks[2]) };
  };
  var BN_AB = bnRun(bnAb), BN_BD = bnRun(bnBandit);
  var BN_BEST = Math.round(BN_DAY * BN_DAYS * Math.max.apply(null, BN_CTR));
  var BN_REG = [BN_BEST - BN_AB.total, BN_BEST - BN_BD.total];
  var bnMoe = function (p, n) { return 1.96 * Math.sqrt(p * (1 - p) / n) * 100; };   /* 95% margin, in points */
  var BN_MOE = [bnMoe(BN_CTR[0], BN_AB.shows[0]), bnMoe(BN_CTR[0], BN_BD.shows[0])];
  if (BN_AB.total !== 1440 || BN_BD.total !== 1650 || BN_BEST !== 1890 || BN_REG.join() !== '450,240' ||
      BN_BD.days[1].n.join() !== '900,900,7200' || BN_BD.shows[0] !== 4800 || BN_AB.shows[0] !== 9000 ||
      BN_MOE[0].toFixed(2) !== '0.40' || BN_MOE[1].toFixed(2) !== '0.55') throw new Error('rlx-bandit: data');

  var bnRow = function (id, y, d) {
    return I(id, 24, y, '<span class="drl-p-dl">Day ' + (d + 1) + '</span><span class="drl-p-stack">' +
      range(3).map(function (k) { return '<i class="' + BN[k].t + '" id="' + id + 's' + k + '"></i>'; }).join('') +
      '</span><b class="drl-p-sv" id="' + id + 'v">–</b>', { w: 470, h: 24, cls: 'drl-p-srow hidden' });
  };
  var bnFill = function (a, pre, d, R) {
    var n = R.days[d].n;
    range(3).forEach(function (k) {
      a.css(pre + d + 's' + k, 'width', (n[k] / BN_DAY * 100).toFixed(2) + '%');
      a.text(pre + d + 's' + k, commas(n[k]));
    });
    a.set(pre + d + 'v', R.days[d].clicks + ' クリック');
  };
  var bnEst = function (a, d) {
    var R = BN_BD.days[d].rate, best = 0;
    R.forEach(function (v, k) { if (v > R[best]) best = k; });
    range(3).forEach(function (k) {
      a.set('drl-p-bn-e' + k, (R[k] * 100).toFixed(1) + '%');
      a.rm('drl-p-bn-er' + k, 'drl-p-lead'); if (k === best) a.add('drl-p-bn-er' + k, 'drl-p-lead');
    });
  };

  S.push({
    level: 'pro', id: 'rlx-bandit-recommendations', title: 'バンディットか A/B テストか：ホームページのバナー', pillar: 'ケーススタディ', file: 'banner_bandit.py',
    tag: 'Lumo Books は 3 つのホームページバナーから 1 つを選ばなければなりません。<b>A/B テスト</b>はトラフィックを均等に分け、<b>バンディット</b>は学習しながら勝者にトラフィックを寄せます。それぞれで失うクリック数を数えましょう。',
    code: [
      'CTR = [0.04, 0.05, 0.07]  # hidden truth',
      'DAY, DAYS, FLOOR = 9000, 3, 0.10',
      '',
      'def ab_test(day, rate):',
      '    return [1/3, 1/3, 1/3]  # fixed split',
      '',
      'def bandit(day, rate):',
      '    if day == 0:              # explore',
      '        return [1/3, 1/3, 1/3]',
      '    best = rate.index(max(rate))',
      '    share = [FLOOR] * 3       # keep 10%',
      '    share[best] = 1 - 2 * FLOOR  # 80%',
      '    return share',
      '',
      'def run(policy):',
      '    shows, clicks = [0] * 3, [0] * 3',
      '    for day in range(DAYS):',
      '        rate = [c / max(n, 1) for c, n',
      '                in zip(clicks, shows)]',
      '        share = policy(day, rate)',
      '        for k in range(3):',
      '            n = round(DAY * share[k])',
      '            shows[k] += n',
      '            clicks[k] += n * CTR[k]  # avg',
      '    return shows, sum(clicks)'
    ].join('\n'),
    html: svg() +
      BN.map(function (b, k) {
        return I('drl-p-bn-b' + k, 24 + k * 160, 34, '<b>' + b.k + '</b><span>' + b.name + '</span><em id="drl-p-bn-c' + k + '">CTR ?</em>',
          { w: 150, h: 70, cls: 'drl-p-ban ' + b.t + ' hidden' });
      }).join('') +
      I('drl-p-bn-l0', 24, 114, '<b>A/B テスト</b> · 毎日 3 分の 1 ずつ', { cls: 'label hidden' }) +
      range(3).map(function (d) { return bnRow('drl-p-bn-a' + d, 138 + d * 30, d); }).join('') +
      I('drl-p-bn-l1', 24, 236, '<b>バンディット</b> · 1 日目は均等、その後は首位に 80%', { cls: 'label hidden' }) +
      range(3).map(function (d) { return bnRow('drl-p-bn-t' + d, 260 + d * 30, d); }).join('') +
      I('drl-p-bn-est', 514, 34, '<div class="hd">バンディット：これまでのクリック率</div>' +
        range(3).map(function (k) {
          return '<div class="drl-p-er" id="drl-p-bn-er' + k + '"><i>' + BN[k].k + '</i><span>' + BN[k].name + '</span><b id="drl-p-bn-e' + k + '">–</b></div>';
        }).join(''), { w: 262, h: 150, cls: 'card purple hidden' }) +
      I('drl-p-bn-moe', 514, 34, '<div class="hd">A についてどれだけ確かか？</div>' +
        '<div class="drl-p-sub">バナー A の CTR、95% の誤差範囲</div>' +
        '<div class="field"><i>A/B · ' + commas(BN_AB.shows[0]) + ' 表示</i><b>±' + BN_MOE[0].toFixed(2) + ' ポイント</b></div>' +
        '<div class="field"><i>バンディット · ' + commas(BN_BD.shows[0]) + ' 表示</i><b class="drl-p-warn">±' + BN_MOE[1].toFixed(2) + ' ポイント</b></div>',
        { w: 262, h: 150, cls: 'card amber drl-p-fit hidden' }) +
      I('drl-p-bn-dec', 514, 34, '<div class="hd">どちらを使う？</div>' +
        '<p class="drl-p-li"><b>バンディット</b>：バナーや見出しのような短命な選択</p>' +
        '<p class="drl-p-li"><b>A/B テスト</b>：価格変更のように正確な効果が必要なとき</p>',
        { w: 262, h: 150, cls: 'card green hidden' }) +
      I('drl-p-bn-res', 514, 196, '<div class="hd">3 日間のクリック数</div>' +
        '<div class="field"><i>最良（すべて C）</i><b id="drl-p-bn-r0">–</b></div>' +
        '<div class="field"><i>A/B テスト</i><b id="drl-p-bn-r1">–</b></div>' +
        '<div class="field"><i>バンディット</i><b id="drl-p-bn-r2">–</b></div>' +
        '<div class="drl-p-foot" id="drl-p-bn-rf">&nbsp;</div>', { w: 262, h: 172, cls: 'card gray drl-p-fit hidden' }) +
      moral('drl-p-bn-m', 398, 'バンディットは学びながら稼ぎ、A/B テストはより正確に学ぶ'),
    steps: [
      { line: [0, 1], say: 'Lumo Books にはホームページバナーが 3 つあり、<b>1 日 9,000 人の訪問者</b>がいます。どのバナーが最も多くクリックされるかは誰にも分からないので、チームは 3 日間テストします。', run: function (a) {
        range(3).forEach(function (k) { a.later(k * 200, function () { a.show('drl-p-bn-b' + k); }); });
      }, wait: 2600 },
      { line: [3, 4, 14, 16, 19, 20, 21, 22, 23], say: '選択肢 1 は <b>A/B テスト</b>です。毎日、各バナーが訪問者の 3 分の 1、つまり 3,000 回ずつ表示されます。これで 1 日 ' + BN_AB.days[0].clicks + ' クリックになります。', run: function (a) {
        a.show('drl-p-bn-l0'); a.show(['drl-p-bn-a0', 'drl-p-bn-a1', 'drl-p-bn-a2']);
        range(3).forEach(function (d) { a.later(d * 300, function () { bnFill(a, 'drl-p-bn-a', d, BN_AB); }); });
      }, wait: 3000 },
      { line: [0, 23, 24], say: '3 日後、テストで本当のクリック率が分かります：A <b>4%</b>、B <b>5%</b>、C <b>7%</b>。合計：<b>' + commas(BN_AB.total) + ' クリック</b>。C だけを表示した場合は ' + commas(BN_BEST) + '.', run: function (a) {
        range(3).forEach(function (k) { a.set('drl-p-bn-c' + k, 'CTR ' + (BN_CTR[k] * 100).toFixed(0) + '%'); });
        a.add('drl-p-bn-b2', 'glow');
        a.show('drl-p-bn-res');
        a.set('drl-p-bn-r0', commas(BN_BEST));
        a.set('drl-p-bn-r1', commas(BN_AB.total));
      }, wait: 3200 },
      { line: [6, 7, 8, 17, 18], say: '選択肢 2 は<b>バンディット</b>です。1 日目は同じく均等に分けます。その後は各バナーのクリック率が分かり、C が首位です。', run: function (a) {
        a.rm('drl-p-bn-b2', 'glow');
        a.show('drl-p-bn-l1'); a.show(['drl-p-bn-t0', 'drl-p-bn-t1', 'drl-p-bn-t2']);
        bnFill(a, 'drl-p-bn-t', 0, BN_BD);
        a.show('drl-p-bn-est');
        bnEst(a, 0);
      }, wait: 3000 },
      { line: [9, 10, 11, 12, 19], say: '2 日目：首位の C に <b>80%</b>（7,200 回表示）を割り当てます。A と B にはそれぞれ <b>10%</b>（900 回表示）を残すので、それらが改善してもバンディットは気づけます。', run: function (a) {
        bnFill(a, 'drl-p-bn-t', 1, BN_BD);
        bnEst(a, 1);
      }, wait: 3000 },
      { line: [16, 17, 18, 19, 20, 21, 22, 23, 24], say: '3 日目も同じ配分です。バンディットは 2 日目と 3 日目にそれぞれ <b>1 日' + BN_BD.days[1].clicks + ' クリック</b>を得ます。合計：<b>' + commas(BN_BD.total) + '</b>.', run: function (a) {
        bnFill(a, 'drl-p-bn-t', 2, BN_BD);
        bnEst(a, 2);
        a.set('drl-p-bn-r2', commas(BN_BD.total));
      }, wait: 3000 },
      { line: [24], say: '<b>リグレット</b>とは、最良のバナーと比べて失ったクリック数です：A/B テスト <b>' + BN_REG[0] + '</b>、バンディット <b>' + BN_REG[1] + '</b>。バンディットは ' + (BN_REG[0] - BN_REG[1]) + ' クリックを節約します。', run: function (a) {
        a.set('drl-p-bn-r1', commas(BN_AB.total) + ' · −' + BN_REG[0]);
        a.set('drl-p-bn-r2', commas(BN_BD.total) + ' · −' + BN_REG[1]);
        tone(a, 'drl-p-bn-res', 'green');
        a.set('drl-p-bn-rf', 'リグレット： ' + BN_REG[0] + ' → ' + BN_REG[1] + ' クリック損失');
      }, wait: 3200 },
      { line: [10, 21, 22], say: '代償：バンディットが A を表示したのは <b>' + commas(BN_BD.shows[0]) + '</b> 回だけで、 ' + commas(BN_AB.shows[0]) + '回ではありません。A の推定値は精度が低くなります：±' + BN_MOE[1].toFixed(2) + ' ポイントです。A/B テストでは ±' + BN_MOE[0].toFixed(2) + '.', run: function (a) {
        a.hide('drl-p-bn-est'); a.show('drl-p-bn-moe');
        a.add('drl-p-bn-b0', 'glow');
      }, wait: 3400 },
      { say: '結論：Lumo Books は毎週変わるバナーにはバンディットを使います。正確な答えが必要な価格には A/B テストを使い続けます。', run: function (a) {
        a.rm('drl-p-bn-b0', 'glow');
        a.hide('drl-p-bn-moe'); a.show('drl-p-bn-dec');
        a.show('drl-p-bn-m');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Restocking a shop as an MDP ======================= */
  var IV_CAP = 3, IV_PRICE = 100, IV_COST = 40, IV_HOLD = 10;
  var IV_LOG = [15, 20, 15];                                     /* weeks with demand 0, 1, 2 */
  var IV_P = IV_LOG.map(function (n) { return n / 50; });
  var ivActs = function (s) { return range(IV_CAP - s + 1); };
  var ivWeek = function (s, a) {
    var y = s + a;
    return IV_P.map(function (p, d) {
      var sold = Math.min(y, d);
      return { d: d, p: p, sold: sold, r: IV_PRICE * sold - IV_COST * a - IV_HOLD * (y - sold), s2: y - sold };
    });
  };
  var ivQ = function (s, a, V) { return ivWeek(s, a).reduce(function (t, o) { return t + o.p * (o.r + V[o.s2]); }, 0); };
  var ivPlan = function (rule, n) {
    var V = [0, 0, 0, 0];
    for (var w = 0; w < (n || 52); w++) {
      V = range(IV_CAP + 1).map(function (s) {
        if (rule) return ivQ(s, rule(s), V);
        return Math.max.apply(null, ivActs(s).map(function (a) { return ivQ(s, a, V); }));
      });
    }
    return V;
  };
  var IV_V = ivPlan();
  var IV_FULL = ivPlan(function (s) { return IV_CAP - s; });
  var IV_ONE = ivPlan(function (s) { return Math.min(1, IV_CAP - s); });
  var IV_UP2 = ivPlan(function (s) { return Math.max(0, 2 - s); });
  var IV_POL = range(IV_CAP + 1).map(function (s) {
    var best = 0; ivActs(s).forEach(function (a) { if (ivQ(s, a, IV_V) > ivQ(s, best, IV_V) + 1e-9) best = a; }); return best;
  });
  var IV_EX = ivWeek(1, 1);
  var IV_EXR = IV_EX.reduce(function (t, o) { return t + o.p * o.r; }, 0);
  var IV_GAIN = IV_V[0] - IV_FULL[0];
  if (IV_POL.join() !== '2,1,0,0' || Math.round(IV_V[0]) !== 2572 || Math.round(IV_FULL[0]) !== 2000 ||
      Math.round(IV_ONE[0]) !== 2186 || Math.round(IV_UP2[0]) !== 2560 || !near(IV_EXR, 50) ||
      IV_EX.map(function (o) { return o.r; }).join() !== '-60,50,160' || Math.round(IV_GAIN / IV_FULL[0] * 100) !== 29) throw new Error('rlx-inventory: data');

  var ivShelf = function (a, have, add) {
    range(IV_CAP).forEach(function (k) {
      a.rm('drl-p-iv-s' + k, 'drl-p-full drl-p-new');
      if (k < have) a.add('drl-p-iv-s' + k, 'drl-p-full');
      else if (k < have + add) a.add('drl-p-iv-s' + k, 'drl-p-new');
    });
  };
  var IV_PB = [
    { l: '3 まで補充', v: IV_FULL[0], t: 'red' },
    { l: '毎週 1 ケース発注', v: IV_ONE[0], t: 'amber' },
    { l: 'MDP 計画', v: IV_V[0], t: 'green' }
  ];
  var ivBar = function (a, k) {
    a.show('drl-p-iv-p' + k);
    a.css('drl-p-iv-p' + k + 'f', 'width', (IV_PB[k].v / IV_V[0] * 100).toFixed(1) + '%');
    a.set('drl-p-iv-p' + k + 'v', commas(IV_PB[k].v));
  };

  S.push({
    level: 'pro', id: 'rlx-inventory', title: 'MDP でコーヒーキオスクの在庫を補充する', pillar: 'ケーススタディ', file: 'restock.py',
    tag: 'Kito Coffee は毎週月曜日に豆のケースを発注します。店を状態・行動・報酬として書き、1 年先まで計画して、その計画をスタッフの経験則と比べましょう。',
    code: [
      'CAP, PRICE, COST, HOLD = 3, 100, 40, 10',
      'P = {0: .3, 1: .4, 2: .3}  # sales log',
      'buy = lambda s: range(CAP - s + 1)',
      'def week(s, a):        # s left, order a',
      '    y = s + a          # cases on shelf',
      '    for d, p in P.items():',
      '        sold = min(y, d)',
      '        r = (PRICE * sold - COST * a',
      '             - HOLD * (y - sold))',
      '        yield p, r, y - sold',
      'def q(s, a, V):',
      '    return sum(p * (r + V[s2])',
      '               for p, r, s2 in week(s, a))',
      '',
      'def plan(rule=None, n=52):',
      '    V = [0.0] * (CAP + 1)  # after a year',
      '    for _ in range(n):',
      '        V = [q(s, rule(s), V) if rule else',
      '             max(q(s, a, V) for a in buy(s))',
      '             for s in range(CAP + 1)]',
      '    return V',
      'V, full = plan(), plan(lambda s: CAP - s)',
      'one = plan(lambda s: min(1, CAP - s))',
      'pol = [max(buy(s), key=lambda a:',
      '       q(s, a, V)) for s in range(CAP + 1)]'
    ].join('\n'),
    html: svg() +
      I('drl-p-iv-sh', 24, 34, '<div class="hd">棚 · 月曜日</div>' +
        '<div class="drl-p-slots">' + range(IV_CAP).map(function (k) { return '<span id="drl-p-iv-s' + k + '"><b>📦</b></span>'; }).join('') + '</div>' +
        '<div class="drl-p-sub" id="drl-p-iv-st">s = 残り 1 ケース · 発注 a = 0–2</div>', { w: 236, h: 112, cls: 'card blue' }) +
      I('drl-p-iv-dm', 24, 158, '<div class="hd">需要 · 50 週間の販売</div>' +
        IV_LOG.map(function (n, d) {
          return '<div class="drl-p-qrow"><span>' + d + ' ケース販売</span><span class="drl-p-track"><i id="drl-p-iv-d' + d + '"></i></span><b>' + n + ' 週 · ' + IV_P[d].toFixed(1) + '</b></div>';
        }).join(''), { w: 236, h: 118, cls: 'card amber hidden' }) +
      I('drl-p-iv-f', 24, 288, '<div class="hd">52 週間を逆向きに計画</div>' +
        '<div class="drl-p-mono">Q(s, a) = Σ p · (r + V[s′])</div><div class="drl-p-mono">V[s] = max<sub>a</sub> Q(s, a)</div>',
        { w: 236, h: 84, cls: 'card purple hidden' }) +
      I('drl-p-iv-wk', 276, 34, '<div class="hd">week(s = 1, a = 1) · 棚に 2 ケース</div>' +
        '<div class="drl-p-tr drl-p-th"><span>需要</span><span>p</span><span>販売</span><span>報酬</span><span>次の s</span></div>' +
        IV_EX.map(function (o) {
          return '<div class="drl-p-tr hidden" id="drl-p-iv-w' + o.d + '"><span>' + o.d + '</span><span>' + o.p.toFixed(1) + '</span><span>' + o.sold + '</span>' +
            '<span class="' + (o.r < 0 ? 'drl-p-neg' : 'drl-p-pos') + '">' + money(o.r) + '</span><span>' + o.s2 + '</span></div>';
        }).join('') +
        '<div class="drl-p-foot" id="drl-p-iv-wf">&nbsp;</div>', { w: 500, h: 166, cls: 'card purple hidden' }) +
      I('drl-p-iv-pol', 276, 212, '<div class="hd">今週月曜日の最適な発注</div>' +
        range(IV_CAP + 1).map(function (s) {
          return '<div class="drl-p-pr" id="drl-p-iv-r' + s + '"><span>s = ' + s + '</span><i id="drl-p-iv-v' + s + '">V –</i><b id="drl-p-iv-o' + s + '">?</b></div>';
        }).join(''), { w: 236, h: 160, cls: 'card green hidden' }) +
      I('drl-p-iv-pr', 526, 212, '<div class="hd">年間の期待利益</div>' +
        IV_PB.map(function (b, k) {
          return '<div class="drl-p-qrow drl-p-wide ' + b.t + ' hidden" id="drl-p-iv-p' + k + '"><span>' + b.l + '</span><span class="drl-p-track"><i id="drl-p-iv-p' + k + 'f"></i></span><b id="drl-p-iv-p' + k + 'v">–</b></div>';
        }).join('') +
        '<div class="drl-p-foot hidden" id="drl-p-iv-dec">+' + commas(IV_GAIN) + ' / 年 vs 補充 (+' + Math.round(IV_GAIN / IV_FULL[0] * 100) + '%)</div>' +
        '<div class="drl-p-sub hidden" id="drl-p-iv-up">ルール「2 ケースまで補充」： ' + commas(IV_UP2[0]) + '</div>', { w: 250, h: 166, cls: 'card gray hidden' }) +
      moral('drl-p-iv-m', 398, 'ビジネスを状態・行動・報酬として書き、ルールは計画に見つけさせる'),
    steps: [
      { line: [0, 3, 4], say: 'Kito Coffee の棚には <b>3 ケース</b>分のスペースがあります。毎週月曜日の状態 <b>s</b> は残りのケース数、行動 <b>a</b> は発注するケース数です。1 ケースは 100 で売れ、仕入れ値は 40、売れ残ると 1 週間ごとに 10 かかります。', run: function (a) {
        ivShelf(a, 1, 0);
        a.text('drl-p-iv-st', 's = 残り 1 ケース · 発注 a = 0–2');
      }, wait: 3400 },
      { line: [1], say: 'モデルはデータから作ります。50 週間の販売で、キオスクが 0 ケース売れた週は 15 週、1 ケースは 20 週、2 ケースは 15 週でした。したがって P(需要) = <b>0.3 / 0.4 / 0.3</b> です。', run: function (a) {
        a.show('drl-p-iv-dm');
        IV_P.forEach(function (p, d) { a.later(d * 200, function () { a.css('drl-p-iv-d' + d, 'width', (p / 0.4 * 100).toFixed(1) + '%'); }); });
      }, wait: 3200 },
      { line: [3, 4, 5, 6, 7, 8, 9], say: '<code>week(1, 1)</code>：残り 1 ケースで 1 ケース発注するので、棚には 2 ケースあります。需要ごとに報酬と次の状態が決まります。何も売れないと <b>−60</b>、両方売れると <b>160</b> の利益です。', run: function (a) {
        ivShelf(a, 1, 1);
        a.text('drl-p-iv-st', 's = 1 · 発注 a = 1 · y = 2');
        a.show('drl-p-iv-wk');
        IV_EX.forEach(function (o, d) { a.later(d * 250, function () { a.show('drl-p-iv-w' + d); }); });
        a.later(800, function () { a.set('drl-p-iv-wf', '期待報酬 = −18 + 20 + 48 = <b>' + commas(IV_EXR) + '</b>'); });
      }, wait: 3400 },
      { line: [10, 11, 12, 14, 15, 16, 17, 18, 19, 20], say: '<code>q()</code> は次の状態の価値を足します。<code>plan()</code> は最終週の後から始めて <b>52 週</b>さかのぼります。V[s] は、s ケースから始めたときの 1 年間の期待利益です。', run: function (a) {
        a.show('drl-p-iv-f'); a.show('drl-p-iv-pol');
        range(IV_CAP + 1).forEach(function (s) { a.later(s * 150, function () { a.set('drl-p-iv-v' + s, 'V ' + commas(IV_V[s])); }); });
      }, wait: 3400 },
      { line: [23, 24], say: '各状態の最適な発注量：<b>2, 1, 0, 0</b>。言い換えると「棚を 2 ケースまで満たす」です。3 つ目の枠は保管コストに見合いません。', run: function (a) {
        range(IV_CAP + 1).forEach(function (s) {
          a.set('drl-p-iv-o' + s, '発注 ' + IV_POL[s]);
          tone(a, 'drl-p-iv-r' + s, IV_POL[s] ? 'green' : 'gray');
        });
        ivShelf(a, 1, IV_POL[1]);
        a.text('drl-p-iv-st', 's = 1 · 最適な発注 a = 1');
      }, wait: 3200 },
      { line: [21], say: '現在、スタッフは毎週 3 ケースまで補充しています。同じ <code>plan()</code> をその固定ルールで使うと、年間 <b>' + commas(IV_FULL[0]) + '</b> です。', run: function (a) {
        a.show('drl-p-iv-pr');
        ivBar(a, 0);
        ivShelf(a, 1, 2);
        a.text('drl-p-iv-st', 's = 1 · 補充：発注 a = 2');
      }, wait: 3000 },
      { line: [22], say: 'チームからの別の案：毎週 1 ケース発注する。結果は <b>' + commas(IV_ONE[0]) + '</b> です。こちらの方が良いですが、需要が 2 のときに棚が空になりがちです。', run: function (a) {
        ivBar(a, 1);
        ivShelf(a, 1, 1);
        a.text('drl-p-iv-st', 's = 1 · ルール：発注 a = 1');
      }, wait: 3000 },
      { line: [21, 23, 24], say: 'MDP 計画の利益は <b>' + commas(IV_V[0]) + '</b>, ' + commas(IV_GAIN) + ' だけ補充より多く稼ぎます。スタッフの簡単なルール「2 ケースまで補充」は ' + commas(IV_UP2[0]) + 'で、ほぼ同じです。', run: function (a) {
        ivBar(a, 2);
        a.show('drl-p-iv-dec'); a.show('drl-p-iv-up');
        ivShelf(a, 1, 1);
        a.text('drl-p-iv-st', 's = 1 · 計画：発注 a = 1');
      }, wait: 3600 },
      { line: [1], say: '注意点：計画の質は販売ログの質で決まります。棚が空だった週は本当の需要を隠すので、数字を信じる前にログを確認しましょう。', run: function (a) {
        a.add('drl-p-iv-dm', 'glow');
        a.show('drl-p-iv-m');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. From simulator to the real floor ======================= */
  var SR_FL = [
    { k: 'dry', share: 0.40, mu: 0.70, fixed: 0.92, rand: 0.93 },
    { k: 'polished', share: 0.35, mu: 0.45, fixed: 0.40, rand: 0.88 },
    { k: 'dusty', share: 0.25, mu: 0.35, fixed: 0.28, rand: 0.84 }
  ];
  var SR_SIM = { mu: 0.80, fixed: 0.96, rand: 0.93 }, SR_LO = 0.30, SR_HI = 0.90;
  var srSite = function (key) { return SR_FL.reduce(function (t, f) { return t + f.share * f[key]; }, 0); };
  var SR_SITE = { fixed: srSite('fixed'), rand: srSite('rand') };
  var SR_FAIL = { fixed: Math.round((1 - SR_SITE.fixed) * 1000), rand: Math.round((1 - SR_SITE.rand) * 1000) };
  var SR_OUT = SR_FL.filter(function (f) { return f.mu < SR_SIM.mu - 0.2; }).map(function (f) { return f.k; });
  if (pct(SR_SITE.fixed) !== '58%' || pct(SR_SITE.rand) !== '89%' || SR_FAIL.fixed !== 422 || SR_FAIL.rand !== 110 ||
      SR_OUT.join() !== 'polished,dusty' || !near(SR_FL[0].share + SR_FL[1].share + SR_FL[2].share, 1) ||
      SR_FL.some(function (f) { return f.mu < SR_LO || f.mu > SR_HI; })) throw new Error('rlx-sim-to-real: data');

  /* friction axis inside the card's own svg (416 x 104): mu 0.2 .. 1.0 */
  var srx = function (mu) { return +(20 + (mu - 0.2) / 0.8 * 376).toFixed(1); };
  var SR_AY = 58;
  var srAxis = '<svg class="drl-p-ax" viewBox="0 0 416 104" width="416" height="104" aria-hidden="true">' +
    '<rect id="drl-p-sr-band" class="drl-p-band hidden" x="' + srx(SR_LO) + '" y="' + (SR_AY - 14) + '" width="' + (srx(SR_HI) - srx(SR_LO)).toFixed(1) + '" height="28" rx="6"/>' +
    '<path class="drl-p-axl" d="M 20 ' + SR_AY + ' L 396 ' + SR_AY + '"/>' +
    [0.2, 0.4, 0.6, 0.8, 1.0].map(function (m) {
      return '<path class="drl-p-axl" d="M ' + srx(m) + ' ' + (SR_AY - 4) + ' L ' + srx(m) + ' ' + (SR_AY + 4) + '"/>' +
        '<text class="drl-p-tx" x="' + srx(m) + '" y="100" text-anchor="middle">' + m.toFixed(1) + '</text>';
    }).join('') +
    '<g id="drl-p-sr-sim"><path class="drl-p-simk" d="M ' + srx(SR_SIM.mu) + ' ' + (SR_AY - 18) + ' L ' + srx(SR_SIM.mu) + ' ' + (SR_AY + 18) + '"/>' +
      '<text class="drl-p-tx drl-p-tsim" x="' + srx(SR_SIM.mu) + '" y="' + (SR_AY - 24) + '" text-anchor="middle">sim</text></g>' +
    SR_FL.map(function (f, k) {
      var below = k === 2;
      return '<g id="drl-p-sr-f' + k + '" class="hidden"><circle class="drl-p-dot" cx="' + srx(f.mu) + '" cy="' + SR_AY + '" r="6"/>' +
        '<text class="drl-p-tx drl-p-treal" x="' + srx(f.mu) + '" y="' + (below ? SR_AY + 26 : SR_AY - 24) + '" text-anchor="middle">' + f.k + '</text></g>';
    }).join('') +
    '</svg>';
  /* results table: row 0 = simulator, rows 1..3 = floors, row 4 = whole site; col f = fixed, r = randomized */
  var srCell = function (r, c) { return '<span id="drl-p-sr-' + r + c + '">·</span>'; };
  var srTable = '<div class="hd">ピッキング成功率</div>' +
    '<div class="drl-p-tr drl-p-sr4 drl-p-th"><span>場所</span><span>割合</span><span>固定</span><span>ランダム化</span></div>' +
    '<div class="drl-p-tr drl-p-sr4" id="drl-p-sr-r0"><span>シミュレーター</span><span>–</span>' + srCell(0, 'f') + srCell(0, 'r') + '</div>' +
    SR_FL.map(function (f, k) {
      return '<div class="drl-p-tr drl-p-sr4" id="drl-p-sr-r' + (k + 1) + '"><span>' + f.k + '</span><span>' + pct(f.share) + '</span>' + srCell(k + 1, 'f') + srCell(k + 1, 'r') + '</div>';
    }).join('') +
    '<div class="drl-p-tr drl-p-sr4 drl-p-tot" id="drl-p-sr-r4"><span>サイト全体</span><span>100%</span>' + srCell(4, 'f') + srCell(4, 'r') + '</div>';
  var srSet = function (a, r, c, v) { a.set('drl-p-sr-' + r + c, pct(v)); tone(a, 'drl-p-sr-' + r + c, v >= 0.85 ? 'green' : v >= 0.6 ? 'amber' : 'red'); };
  var srRows = function (a, on) { range(5).forEach(function (r) { a.rm('drl-p-sr-r' + r, 'drl-p-hi'); }); on.forEach(function (r) { a.add('drl-p-sr-r' + r, 'drl-p-hi'); }); };
  var SR_STAGES = ['シャドーモード', '1 つの通路', 'サイト全体'];

  S.push({
    level: 'pro', id: 'rlx-sim-to-real', title: 'シミュレーターから倉庫の現場へ', pillar: 'デバッグ', file: 'sim_to_real.py',
    tag: 'Northbay Logistics はピッキングロボットをシミュレーターで学習させました。そこでは 96% ですが、実際の現場では 58% です。ギャップを見つけ、ドメインランダム化で埋め、安全に展開しましょう。',
    code: [
      'import random',
      'SITE = {"dry": .40, "polished": .35,',
      '        "dusty": .25}       # floor share',
      'MU = {"dry": .70, "polished": .45,',
      '      "dusty": .35}         # measured',
      '',
      'def train(lo, hi, steps=2_000_000):',
      '    env, agent = PickSim(), PPO()',
      '    for _ in range(steps // 500):',
      '        mu = random.uniform(lo, hi)',
      '        env.reset(friction=mu)',
      '        agent.learn_episode(env)',
      '    return agent',
      '',
      'def success(agent, env, n=200):',
      '    wins = sum(env.pick(agent)',
      '               for _ in range(n))',
      '    return wins / n',
      '',
      'def site_score(rate):  # rate per floor',
      '    return sum(SITE[f] * rate[f]',
      '               for f in SITE)',
      '',
      'fixed = train(0.80, 0.80)   # one setting',
      'robust = train(0.30, 0.90)  # randomized'
    ].join('\n'),
    html: svg() +
      I('drl-p-sr-ax', 24, 34, '<div class="hd" id="drl-p-sr-axh">床の摩擦 μ · 学習では 0.80</div>' + srAxis, { w: 440, h: 150, cls: 'card blue' }) +
      I('drl-p-sr-bot', 24, 198, '<span class="drl-p-robo">🤖</span><div><b>Pico</b> · PPO · シミュレーション 2M ステップ<div class="drl-p-sub" id="drl-p-sr-bs">1 つの摩擦値で学習</div></div>',
        { w: 440, h: 70, cls: 'drl-p-botc blue' }) +
      I('drl-p-sr-tb', 480, 34, srTable, { w: 296, h: 222, cls: 'card gray' }) +
      I('drl-p-sr-fl', 480, 268, '<div class="hd">1,000 回あたりのピッキング失敗</div>' +
        '<div class="field"><i>固定方策</i><b class="drl-p-bad" id="drl-p-sr-x0">–</b></div>' +
        '<div class="field"><i>ランダム化方策</i><b class="drl-p-ok" id="drl-p-sr-x1">–</b></div>', { w: 296, h: 112, cls: 'card amber hidden' }) +
      I('drl-p-sr-ro', 24, 282, '<div class="hd">展開計画 · 成功率 &lt; 85% で停止</div><div class="drl-p-steps">' +
        SR_STAGES.map(function (t, k) { return '<span id="drl-p-sr-g' + k + '"><i>' + (k + 1) + '</i>' + t + '</span>'; }).join('') + '</div>',
        { w: 440, h: 92, cls: 'card green hidden' }) +
      moral('drl-p-sr-m', 398, '現実世界にある範囲で学習し、小さく見守りながら展開する'),
    steps: [
      { line: [6, 7, 8, 9, 10, 11, 12, 23], say: 'Pico ロボットはシミュレーターで荷物のピッキングを学びます。PPO で 200 万ステップ学習させ、床の摩擦は常に <b>0.80</b> です。シミュレーターでの成功率は <b>96%</b> です。', run: function (a) {
        a.flash('drl-p-sr-sim', 'pulse');
        srSet(a, 0, 'f', SR_SIM.fixed); srRows(a, [0]);
      }, wait: 3200 },
      { line: [19, 20, 21], say: '実際の倉庫の床では、成功率が <b>' + pct(SR_SITE.fixed) + '</b> に下がります。現実世界の何かがシミュレーターと違っています。', run: function (a) {
        srSet(a, 4, 'f', SR_SITE.fixed); srRows(a, [4]);
        a.set('drl-p-sr-bs', '実際の床： ' + pct(SR_SITE.fixed) + ' 成功');
        tone(a, 'drl-p-sr-bot', 'red');
        a.flash('drl-p-sr-bot', 'shake');
      }, wait: 3000 },
      { line: [14, 15, 16, 17], say: '床の種類ごとに結果を分けます。乾いた床は問題ありません（92%）が、磨かれた床では <b>40%</b>、ほこりっぽい床では <b>28%</b> です。ロボットが滑っています。', run: function (a) {
        SR_FL.forEach(function (f, k) { a.later(k * 220, function () { srSet(a, k + 1, 'f', f.fixed); }); });
        srRows(a, [2, 3]);
      }, wait: 3200 },
      { line: [3, 4], say: 'チームが実際の床を測ると、摩擦は 0.70、<b>0.45</b>、<b>0.35</b> でした。シミュレーターは 0.80 しか見せていなかったので、滑りやすい床は学習に一度も出てきませんでした。これが<b>リアリティギャップ</b>です。', run: function (a) {
        SR_FL.forEach(function (f, k) { a.later(k * 220, function () { a.show('drl-p-sr-f' + k); }); });
        a.text('drl-p-sr-axh', '実際の床 vs 学習時の 1 つの値');
        srRows(a, []);
      }, wait: 3600 },
      { line: [8, 9, 10, 24], say: '解決策は<b>ドメインランダム化</b>です。学習の各エピソードで 0.30 から 0.90 の間の摩擦を選びます。これで実際の床が学習範囲の中に入ります。', run: function (a) {
        a.show('drl-p-sr-band');
        a.text('drl-p-sr-axh', '学習範囲 0.30–0.90 がすべての床をカバー');
        a.set('drl-p-sr-bs', '摩擦 0.30–0.90 で再学習');
        tone(a, 'drl-p-sr-bot', 'blue');
      }, wait: 3200 },
      { line: [14, 15, 16, 17, 24], say: 'シミュレーターでは、新しい方策は <b>93%</b> と少し下がります。グリップの効く床を前提にできないので、より慎重に動くからです。', run: function (a) {
        srSet(a, 0, 'r', SR_SIM.rand); srRows(a, [0]);
      }, wait: 3000 },
      { line: [19, 20, 21], say: '実際の床では 93%、88%、84% です。サイト全体では <b>' + pct(SR_SITE.rand) + '</b>。改善前は ' + pct(SR_SITE.fixed) + '.', run: function (a) {
        SR_FL.forEach(function (f, k) { a.later(k * 200, function () { srSet(a, k + 1, 'r', f.rand); }); });
        a.later(700, function () { srSet(a, 4, 'r', SR_SITE.rand); });
        srRows(a, [4]);
        a.set('drl-p-sr-bs', '実際の床： ' + pct(SR_SITE.rand) + ' 成功');
        tone(a, 'drl-p-sr-bot', 'green');
      }, wait: 3200 },
      { say: '1,000 回あたりのピッキング失敗に直すと <b>' + SR_FAIL.fixed + ' → ' + SR_FAIL.rand + '</b> です。それでもチームは段階的に展開します。まずシャドーモード、次に 1 つの通路、最後にサイト全体で、成功率が 85% を下回ると自動停止します。', run: function (a) {
        a.show('drl-p-sr-fl');
        a.set('drl-p-sr-x0', String(SR_FAIL.fixed));
        a.set('drl-p-sr-x1', String(SR_FAIL.rand));
        a.show('drl-p-sr-ro');
        range(3).forEach(function (k) { a.later(k * 300, function () { a.add('drl-p-sr-g' + k, 'drl-p-on'); }); });
        srRows(a, []);
      }, wait: 3800 },
      { say: 'シミュレーターでの高スコアはほとんど何も証明しません。現実世界を測り、その範囲全体で学習し、最初の実運用を注意深く見守りましょう。', run: function (a) {
        a.show('drl-p-sr-m');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Debugging a training run ======================= */
  var PF_RANDOM = [18, 22, 19, 21, 20];
  var PF_V1 = [20, 21, 23, 22, 24, 23, 25, 24, 24];             /* returns every 125k steps, buggy run */
  var PF_SEEDS = [
    [20, 45, 90, 130, 155, 168, 176, 180, 182],
    [20, 40, 82, 120, 148, 162, 170, 173, 175],
    [20, 48, 95, 132, 141, 120, 88, 70, 64],
    [20, 50, 100, 142, 165, 178, 185, 188, 190],
    [20, 42, 86, 126, 152, 166, 173, 177, 179]
  ];
  var PF_RULE = 150, PF_MARGIN = 1.5, PF_LIMIT = 10, PF_G = 0.99;
  var mean = function (v) { return v.reduce(function (t, x) { return t + x; }, 0) / v.length; };
  var median = function (v) { var s = v.slice().sort(function (x, y) { return x - y; }); return s[(s.length - 1) / 2]; };
  var stdev = function (v) { var m = mean(v); return Math.sqrt(v.reduce(function (t, x) { return t + (x - m) * (x - m); }, 0) / (v.length - 1)); };
  var PF_BASE = mean(PF_RANDOM), PF_NEED = PF_MARGIN * PF_BASE;
  var PF_FIN = PF_SEEDS.map(function (c) { return c[c.length - 1]; });
  var PF_REP = { mean: mean(PF_FIN), median: median(PF_FIN), sd: stdev(PF_FIN), min: Math.min.apply(null, PF_FIN), max: Math.max.apply(null, PF_FIN) };
  var PF_BETTER = PF_FIN.filter(function (f) { return f > PF_RULE; }).length;
  var PF_REW = [-1000, 1, -0.01], PF_REW2 = [-10, 1, -0.01];
  var pfMaxAbs = function (r) { return Math.max.apply(null, r.map(Math.abs)); };
  var PF_T = { r: 1, v: 150 };
  var PF_TBUG = PF_T.r + PF_G * PF_T.v * (1 - 1), PF_TFIX = PF_T.r + PF_G * PF_T.v * (1 - 0);
  if (PF_BASE !== 20 || PF_NEED !== 30 || PF_V1[8] >= PF_NEED || PF_SEEDS[0][8] <= PF_NEED || PF_REP.mean !== 158 || PF_REP.median !== 179 ||
      PF_REP.sd.toFixed(1) !== '52.8' || PF_REP.min !== 64 || PF_BETTER !== 4 || pfMaxAbs(PF_REW) !== 1000 || pfMaxAbs(PF_REW2) !== 10 ||
      PF_TBUG !== 1 || PF_TFIX.toFixed(1) !== '149.5') throw new Error('rlx-pitfalls: data');

  /* chart inside the card's own svg (416 x 252): x = checkpoints 0..8 (0..1M steps), y = return 0..200 */
  var pcx = function (t) { return +(44 + t * 45).toFixed(1); };
  var pcy = function (v) { return +(222 - v).toFixed(1); };
  var pcPath = function (c) { return c.map(function (v, t) { return (t ? 'L ' : 'M ') + pcx(t) + ' ' + pcy(v); }).join(' '); };
  var pfChart = '<svg class="drl-p-ch" viewBox="0 0 416 252" width="416" height="252" aria-hidden="true">' +
    '<path class="drl-p-axl" d="M 44 ' + pcy(0) + ' L ' + pcx(8) + ' ' + pcy(0) + ' M 44 ' + pcy(0) + ' L 44 ' + pcy(200) + '"/>' +
    [0, 100, 200].map(function (v) { return '<text class="drl-p-tx" x="38" y="' + (pcy(v) + 4) + '" text-anchor="end">' + v + '</text>'; }).join('') +
    '<text class="drl-p-tx" x="44" y="244" text-anchor="middle">0</text>' +
    '<text class="drl-p-tx" x="' + pcx(8) + '" y="244" text-anchor="end">1M ステップ</text>' +
    '<g id="drl-p-pf-rnd" class="hidden"><path class="drl-p-ref drl-p-rgray" d="M 44 ' + pcy(PF_BASE) + ' L ' + pcx(8) + ' ' + pcy(PF_BASE) + '"/>' +
      '<text class="drl-p-tx" x="' + (pcx(8) - 4) + '" y="' + (pcy(PF_BASE) - 6) + '" text-anchor="end">ランダム ' + PF_BASE + '</text></g>' +
    '<g id="drl-p-pf-rule" class="hidden"><path class="drl-p-ref drl-p-ramber" d="M 44 ' + pcy(PF_RULE) + ' L ' + pcx(8) + ' ' + pcy(PF_RULE) + '"/>' +
      '<text class="drl-p-tx drl-p-tamber" x="50" y="' + (pcy(PF_RULE) - 6) + '">ルールボット ' + PF_RULE + '</text></g>' +
    '<path id="drl-p-pf-c" class="wire drl-p-cv drl-p-cred" pathLength="1" d="' + pcPath(PF_V1) + '"/>' +
    PF_SEEDS.map(function (c, k) {
      return '<path id="drl-p-pf-s' + k + '" class="wire drl-p-cv ' + (k === 2 ? 'drl-p-cred' : 'drl-p-cgreen') + '" pathLength="1" d="' + pcPath(c) + '"/>';
    }).join('') +
    '<text id="drl-p-pf-s2l" class="drl-p-tx drl-p-tred hidden" x="' + (pcx(8) + 4) + '" y="' + (pcy(PF_FIN[2]) + 4) + '">' + PF_FIN[2] + '</text>' +
    '</svg>';
  var PF_CK = ['ランダムより良い？', '報酬スケール ≤ 10？', '時間制限 ≠ 死亡？', '5 シード、正直な要約'];
  var pfCheck = function (a, k, ok, text) {
    a.set('drl-p-pf-k' + k, text);
    tone(a, 'drl-p-pf-ck' + k, ok === null ? 'gray' : ok ? 'green' : 'red');
  };
  var pfFocus = function (a, k) { range(4).forEach(function (j) { a.rm('drl-p-pf-ck' + j, 'drl-p-hi'); }); if (k >= 0) a.add('drl-p-pf-ck' + k, 'drl-p-hi'); };
  var pfDetail = function (a, head, l1, l2) { a.text('drl-p-pf-dh', head); a.set('drl-p-pf-d1', l1); a.set('drl-p-pf-d2', l2); };

  S.push({
    level: 'pro', id: 'rlx-pitfalls', title: 'RL の学習実行をデバッグする', pillar: 'デバッグ', file: 'checks.py',
    tag: 'Orbit Games のボットが学習しません。4 つのチェックを順に行います：ランダムベースライン、報酬スケール、時間制限のバグ、そして 5 シードでの正直な報告です。',
    code: [
      'from statistics import mean, median, stdev',
      'RANDOM = [18, 22, 19, 21, 20]  # 5 runs',
      '',
      '# 1: is it better than random?',
      'def learning(curve, base, margin=1.5):',
      '    return curve[-1] > margin * mean(base)',
      '',
      '# 2: rewards on a sane scale?',
      'def scale_ok(rewards, limit=10):',
      '    return max(map(abs, rewards)) <= limit',
      '',
      '# 3: a time limit is not death',
      'def target(r, v2, term, trunc, g=0.99):',
      '    # bug was: done = term or trunc',
      '    done = term     # bootstrap on trunc',
      '    return r + g * v2 * (1 - done)',
      '',
      '# 4: many seeds, honest summary',
      'def report(finals):',
      '    return (mean(finals),',
      '            median(finals),',
      '            stdev(finals), min(finals))',
      '',
      'finals = [182, 175, 64, 190, 179]',
      'RULE_BOT = 150   # current scripted bot'
    ].join('\n'),
    html: svg() +
      I('drl-p-pf-chc', 24, 34, '<div class="hd" id="drl-p-pf-chh">エピソード収益 · 実行 v1</div>' + pfChart, { w: 440, h: 300, cls: 'card blue' }) +
      I('drl-p-pf-lg', 24, 346, '<span class="drl-p-key drl-p-kred">バグのある実行 / 失敗したシード</span><span class="drl-p-key drl-p-kgreen">修正後のシード</span>', { w: 440, cls: 'drl-p-legend hidden' }) +
      I('drl-p-pf-ckc', 480, 34, '<div class="hd">デバッグのチェックリスト</div>' +
        PF_CK.map(function (t, k) {
          return '<div class="drl-p-ck gray" id="drl-p-pf-ck' + k + '"><i>' + (k + 1) + '</i><span>' + t + '</span><b id="drl-p-pf-k' + k + '">·</b></div>';
        }).join(''), { w: 296, h: 182, cls: 'card purple' }) +
      I('drl-p-pf-dt', 480, 224, '<div class="hd" id="drl-p-pf-dh">詳細</div><div class="drl-p-mono" id="drl-p-pf-d1">&nbsp;</div><div class="drl-p-mono" id="drl-p-pf-d2">&nbsp;</div>',
        { w: 296, h: 80, cls: 'card amber drl-p-tight hidden' }) +
      I('drl-p-pf-dec', 480, 312, '<div class="hd">リリースする？</div><div class="drl-p-mono" id="drl-p-pf-x1">&nbsp;</div><div class="drl-p-mono" id="drl-p-pf-x2">&nbsp;</div>',
        { w: 296, h: 80, cls: 'card gray drl-p-tight hidden' }) +
      moral('drl-p-pf-m', 398, 'ベースライン、報酬、時間制限を確認し、すべてのシードを報告する'),
    steps: [
      { line: [23, 24], say: 'Orbit Games は Rook というボットにコインを集めるよう学習させています。<b>100 万ステップ</b>後も収益はおよそ ' + PF_V1[8] + 'のままで、曲線は平らです。', run: function (a) {
        a.draw('drl-p-pf-c');
      }, wait: 3000 },
      { line: [1, 3, 4, 5], say: 'チェック 1：<b>ランダムなエージェント</b>の平均スコアは ' + PF_BASE + ' です。Rook は 1.5 × ' + PF_BASE + ' = ' + PF_NEED + 'を上回るべきですが、実際は ' + PF_V1[8] + 'です。ほとんど何も学習していません。', run: function (a) {
        a.show('drl-p-pf-rnd'); a.show('drl-p-pf-dt');
        pfFocus(a, 0);
        pfCheck(a, 0, false, '✗ ' + PF_V1[8]);
        pfDetail(a, 'チェック 1 · ランダムベースライン', 'ランダム平均 = <b>' + PF_BASE + '</b>、必要値 &gt; ' + PF_NEED, '実行 v1 = <b>' + PF_V1[8] + '</b> → 学習していない');
      }, wait: 3400 },
      { line: [7, 8, 9], say: 'チェック 2：衝突は <b>−1,000</b> なのに、コインは +1 です。価値のターゲットが数千単位で揺れ、学習が不安定になります。チームは衝突ペナルティを <b>−10</b> に変更します。', run: function (a) {
        pfFocus(a, 1);
        pfCheck(a, 1, true, '✓ 修正済み');
        pfDetail(a, 'チェック 2 · 報酬スケール', 'max |r| = <b>' + commas(pfMaxAbs(PF_REW)) + '</b> → ✗', '衝突 −1,000 → −10：max |r| = <b>' + pfMaxAbs(PF_REW2) + '</b> ✓');
      }, wait: 3400 },
      { line: [11, 12, 13, 14, 15], say: 'チェック 3：エピソードは <b>500 ステップの時間制限</b>で止まりますが、コードはそれを衝突と同じように扱っていました。Rook はそこで未来の価値が 0 だと学んでしまいました。<code>done = term</code> にすると、ターゲットは ' + PF_TFIX.toFixed(1) + '、× ' + PF_TBUG + '.', run: function (a) {
        pfFocus(a, 2);
        pfCheck(a, 2, true, '✓ 修正済み');
        pfDetail(a, 'チェック 3 · r = 1, V(s′) = 150', 'バグ：1 + 0.99·150·(1 − 1) = <b>' + PF_TBUG + '</b>', '修正：1 + 0.99·150·(1 − 0) = <b>' + PF_TFIX.toFixed(1) + '</b>');
      }, wait: 3800 },
      { line: [4, 5], say: '両方を修正すると学習が進みます：<b>' + PF_FIN[0] + '</b>（100 万ステップ後）で、 ' + PF_NEED + 'を大きく上回ります。これでチェック 1 に合格です。', run: function (a) {
        a.add('drl-p-pf-c', 'dim');
        a.draw('drl-p-pf-s0');
        a.text('drl-p-pf-chh', 'エピソード収益 · 修正後');
        pfFocus(a, 0);
        pfCheck(a, 0, true, '✓ ' + PF_FIN[0]);
        pfDetail(a, 'チェック 1 · 再確認', 'シード 1 = <b>' + PF_FIN[0] + '</b> &gt; ' + PF_NEED, '学習 ✓');
      }, wait: 3200 },
      { line: [17, 23], say: 'チェック 4：1 回の実行は運かもしれません。チームは <b>5 シード</b>を実行します。4 つは 175 から 190 の間で終わりますが、シード 3 だけが崩壊し、最終値は <b>' + PF_FIN[2] + '</b>.', run: function (a) {
        a.rm('drl-p-pf-c', 'drawn');
        range(4).forEach(function (j) { a.later(j * 250, function () { a.draw('drl-p-pf-s' + (j + 1)); }); });
        a.later(1000, function () { a.show('drl-p-pf-s2l'); });
        a.show('drl-p-pf-lg');
        a.text('drl-p-pf-chh', 'エピソード収益 · 5 シード');
        pfFocus(a, 3);
        pfCheck(a, 3, null, '5 回の実行');
      }, wait: 3400 },
      { line: [18, 19, 20, 21], say: '正直な報告：平均 <b>' + PF_REP.mean + '</b>、中央値 ' + PF_REP.median + '、標準偏差 ' + PF_REP.sd.toFixed(0) + '、最悪 ' + PF_REP.min + '。最良のシード（' + PF_REP.max + '）だけを報告すると、崩壊が隠れてしまいます。', run: function (a) {
        pfCheck(a, 3, true, '✓ 報告済み');
        pfDetail(a, 'チェック 4 · report(finals)', '平均 <b>' + PF_REP.mean + '</b> · 中央値 <b>' + PF_REP.median + '</b>', '標準偏差 <b>' + PF_REP.sd.toFixed(1) + '</b> · 最小 <b>' + PF_REP.min + '</b> · 最大 ' + PF_REP.max);
      }, wait: 3600 },
      { line: [23, 24], say: 'Rook はスクリプトのボット（' + PF_RULE + '）より優れているでしょうか？平均は高く、5 シード中 ' + PF_BETTER + ' シードが上回っていますが、1 つのシードは大きく失敗しています。判断：<b>保留</b>。崩壊を修正してから 10 シードで実行します。', run: function (a) {
        pfFocus(a, -1);
        a.show('drl-p-pf-rule');
        a.show('drl-p-pf-dec'); tone(a, 'drl-p-pf-dec', 'red');
        a.set('drl-p-pf-x1', '平均 ' + PF_REP.mean + ' &gt; ' + PF_RULE + ' ✓ · ' + PF_BETTER + ' / 5 が上回る');
        a.set('drl-p-pf-x2', '最悪のシード ' + PF_REP.min + ' → <b>保留</b>、先に修正');
      }, wait: 3800 },
      { say: 'RL のバグの多くはエラーメッセージを出しません。曲線が平らになったり、運よく良く見えたりするだけです。だからアルゴリズムを変える前に、これらのチェックを行いましょう。', run: function (a) {
        a.show('drl-p-pf-m');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rlx-bandit-recommendations': {
      facts: [
        ['リグレット', '最良の選択肢を常に表示した場合と比べて失ったクリック（または売上）：<code>best × visitors − what you got</code>'],
        ['A/B テスト', '計画した期間、固定の均等配分。すべての選択肢について偏りのない正確な効果量が得られる'],
        ['バンディット', '学習しながら首位にトラフィックを移す。テスト中の稼ぎは多いが、負けた選択肢の測定精度は低い'],
        ['誤差範囲', '割合の 95% 誤差範囲 ≈ <code>1.96 · √(p(1 − p) / n)</code>。選択肢の表示回数が少ないほど誤差範囲は広がる']
      ],
      pitfalls: [
        'バンディットがある選択肢に 0% しか送らないようにすること。その選択肢が良くなっても気づけません。小さな下限を残しましょう。',
        'バンディットの数字を A/B テストのように読むこと。配分が時間とともに変わったので、単純平均は曜日効果で偏ることがあります。',
        'ビジネスが購入や収益を重視しているのにクリックを最適化すること。チームが本当に求める報酬を選びましょう。'
      ],
      uses: [
        '数日しか使われないホームページのバナー、メールの件名、ニュースの見出し。',
        'トラフィックが流れ続ける中で、どのヘルプ記事や商品を最初に見せるかを選ぶ。',
        '文脈付きバンディットはユーザーの特徴（デバイス、地域）を加え、ユーザーごとに異なる勝者を選べるようにします。'
      ],
      interview: [
        { q: 'バンディットより A/B テストを選ぶのはどんなときですか？', a: '価格や大きな製品変更のように、効果の正確で偏りのない推定が必要なとき、または結果が出るまで時間がかかるとき（30 日後の継続率など）です。バンディットは、テスト中に失うクリックの方が重要な短命な選択に向いています。' },
        { q: 'バンディットにおけるリグレットとは何ですか？', a: '常に最良の選択肢を選んだ場合と比べて失った報酬の合計です。良いバンディットは、劣る選択肢に割くトラフィックをどんどん減らすので、リグレットの増え方がゆるやかです。' },
        { q: '負けている選択肢に最低限の配分を残すのはなぜですか？', a: '割合は時間とともに変わることがあり、初期の推定が間違っていることもあります。小さな下限があれば、すべての選択肢のデータを集め続けられるので、バンディットは自分で修正できます。' }
      ]
    },
    'rlx-inventory': {
      facts: [
        ['State', 'うまく判断するために必要な情報。ここでは月曜日の残りケース数（0–3）'],
        ['アクション', '発注するケース数。棚のスペースで制限される：<code>a ≤ CAP − s</code>'],
        ['報酬', '<code>price · sold − cost · ordered − holding · left over</code>'],
        ['有限ホライズン', '最終週の後から V = 0 で始め、52 週さかのぼる。V[s] は 1 年間の期待利益']
      ],
      pitfalls: [
        '打ち切り需要：棚が空のときは需要ではなく販売しか見えないので、ログは需要を過小評価します。',
        'コスト（廃棄、配送料、欠品による信用の低下）を見落とすこと。計画が間違ったものを最適化してしまいます。',
        '古いデータで作った計画を信じること。需要表は季節ごとに推定し直しましょう。'
      ],
      uses: [
        '店舗、交換部品、病院の物資の補充。',
        '人員配置とキャパシティ計画：来週何人をシフトに入れるか。',
        '既知の（または推定できる）モデルがある繰り返しの意思決定すべて。学習に手を出す前に動的計画法で計画しましょう。'
      ],
      interview: [
        { q: '在庫管理を MDP としてどう定式化しますか？', a: '状態 = 手持ち在庫（遅延があれば輸送中の発注も含む）、行動 = 発注量、報酬 = 売上から発注・保管・欠品のコストを引いたもの、遷移は需要分布から決まります。' },
        { q: 'RL の方策が単純なルールと一致することがあるのはなぜですか？', a: '多くの在庫問題では、最適方策が「S まで発注する」という形になります。計画によって数字から適切な S が見つかり、スタッフは簡単なルールに従うだけで済みます。' },
        { q: 'ここで計画ではなく学習を使うのはどんなときですか？', a: 'モデルが未知か、書き下すには大きすぎるときです。たとえば、多くの商品が棚を共有し、需要が価格や季節に依存する場合です。そのときはシミュレーションやログのデータから学習できます。' }
      ]
    },
    'rlx-sim-to-real': {
      facts: [
        ['リアリティギャップ', 'シミュレーターの物理やセンサーと現実世界との違い'],
        ['ドメインランダム化', 'シミュレーターの設定（摩擦、質量、照明、センサーノイズ）を毎エピソード、ある範囲からサンプリングする'],
        ['システム同定', '実際のパラメータ（ここでは摩擦）を測定し、学習範囲がそれをカバーするようにする'],
        ['段階的な展開', 'シャドーモード → 小さなエリア → 全体。自動で展開を止める指標を設ける']
      ],
      pitfalls: [
        'シミュレーターのスコアだけで方策を評価すること。信頼する前に必ず実システムでテストしましょう。',
        '範囲を広げすぎてランダム化すること。学習が難しくなり、方策がどこでも慎重になりすぎます。',
        'サイト全体の数字 1 つだけを報告すること。条件ごとに結果を分けて、方策が失敗する場所を見つけましょう。'
      ],
      uses: [
        '物理シミュレーターで学習させるロボットのピッキング、歩行、把持。',
        'シミュレーション世界で学習させる自動運転やドローンの方策。',
        '実際の試行が遅い、高価、または危険なあらゆる場面。'
      ],
      interview: [
        { q: 'Sim-to-Real ギャップはどう縮めますか？', a: '実システムを測定してシミュレーターを近づけ（システム同定）、特定できない設定はランダム化し、現実的なセンサーノイズや遅延を加え、少量の実データでファインチューニングします。' },
        { q: 'ランダム化した方策のシミュレーターでのスコアが下がることがあるのはなぜですか？', a: '多くの設定でうまく動かなければならないので、特定の 1 つの値を利用できません。ピークのスコアを少し犠牲にして頑健性を得ています。' },
        { q: '学習した制御器を安全に展開するにはどうしますか？', a: 'まずシャドーモード（方策は提案するだけで、安全な制御器が動かす）で動かし、次に速度上限などの制限付きで小さなエリアに展開し、それから範囲を広げます。主要な指標には自動停止ルールを設けます。' }
      ]
    },
    'rlx-pitfalls': {
      facts: [
        ['ランダムベースライン', 'まずランダムなエージェントを測る。学習済みエージェントはそれをはっきり上回らなければならない'],
        ['報酬スケール', '報酬はおおむね ±10 以内に保つ（または正規化する）。価値のターゲットが安定する'],
        ['terminated vs truncated', '終端：未来はないので target = r。時間制限：未来はまだあるので target = r + γ·V(s′)'],
        ['シード', '5–10 シードを実行し、最良ではなく、平均・中央値・ばらつき・最悪の実行を報告する']
      ],
      pitfalls: [
        '環境、報酬、done フラグを確認する前にアルゴリズムを変えること。',
        '最良のシードだけを選んで報告すること。RL の結果はシードによって大きく変わります。',
        '探索をオンにしたまま評価したり、学習用のレベルだけで評価したりすること。'
      ],
      uses: [
        '新しい RL プロジェクトや環境を始める前のチェックリスト。',
        'RL 学習コードのコードレビュー：done フラグ、報酬スケール、シードの扱いを確認する。',
        '学習した方策をリリース前にスクリプトの方策と比較する。'
      ],
      interview: [
        { q: 'RL エージェントが学習しません。最初に何を確認しますか？', a: 'ランダムベースラインと比較し、報酬の符号とスケールが正しいかを確認し、terminated と truncated の扱いを確認し、小さく簡単な環境でテストし、アルゴリズムを調整する前に価値損失とエントロピーを見ます。' },
        { q: '打ち切り（truncation）のバグが重要なのはなぜですか？', a: '時間制限を終端状態として扱うと、そのステップで未来の価値は 0 だとエージェントに教えることになりますが、それは誤りです。制限付近の価値推定が間違い、エージェントがおかしな行動をとる原因になります。' },
        { q: 'RL の結果はどのように報告すべきですか？', a: '複数のシードで実行し、平均または中央値をばらつき（標準偏差や信頼区間）とともに報告し、失敗した実行も含め、同じ予算の単純なベースラインと比較します。' }
      ]
    }
  });
})();
