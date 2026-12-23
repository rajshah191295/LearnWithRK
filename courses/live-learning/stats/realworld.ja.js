/* Statistics track — REAL-WORLD lessons (level 'pro'): an A/B test with many metrics, weighting a
 * survey, a forecast with uncertainty and misleading statistics, all at the fictional shop Kitebird.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed below from the fixed data the code shows, and a check throws
 * if one drifts. Each step sets its end state, so fast-forward (a.instant) lands on the same picture
 * as live playback. Reuses the track's st-* vocabulary (track.css); new CSS is in realworld.css,
 * where every class is prefixed `dst-p-` (element ids too). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var P = 'dst-p-';

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  var num = function (v, dp) { return v.toFixed(dp).replace('-', '−'); };
  var pct = function (v, dp) { return (v * 100).toFixed(dp || 0) + '%'; };
  var pth = function (id, d, cls, extra) {
    return '<path id="' + id + '" class="' + cls + '" d="' + d + '" style=\'d: path("' + d + '")\'' + (extra || '') + '/>';
  };
  var setD = function (a, id, d) { a.css(id, 'd', 'path("' + d + '")'); };
  var seg = function (x1, y1, x2, y2) { return 'M ' + f1(x1) + ' ' + f1(y1) + ' L ' + f1(x2) + ' ' + f1(y2); };
  var rect = function (x0, x1, base, top) {
    return 'M ' + f1(x0) + ' ' + base + ' L ' + f1(x0) + ' ' + f1(top) + ' L ' + f1(x1) + ' ' + f1(top) + ' L ' + f1(x1) + ' ' + base + ' Z';
  };
  var on = function (a, list) { a.rm(list, 'st-off'); };
  var off = function (a, list) { a.add(list, 'st-off'); };
  var field = function (label, id, val) { return '<div class="field"><i>' + label + '</i><b id="' + id + '">' + (val || '—') + '</b></div>'; };
  var dot = function (id, x, y, s, cls) { return I(id, x - s / 2, y - s / 2, '', { w: s, h: s, cls: 'st-dot ' + cls }); };
  /* standard normal: cdf (Abramowitz–Stegun 7.1.26, error < 1e-7) and pdf */
  var erf = function (x) {
    var sg = x < 0 ? -1 : 1; x = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return sg * y;
  };
  var Phi = function (x) { return 0.5 * (1 + erf(x / Math.SQRT2)); };
  var npdf = function (x, mu, s) { return Math.exp(-0.5 * Math.pow((x - mu) / s, 2)) / (s * Math.sqrt(2 * Math.PI)); };
  var check = function (ok, name) { if (!ok) throw new Error('stats realworld: ' + name + ' data drifted'); };

  var S = [];

  /* ======================= 1. A/B test with many metrics ======================= */
  var AB_N = 20000, AB_CA = 1000, AB_CB = 1130;                  /* buyers per arm */
  var abPool = (AB_CA + AB_CB) / (2 * AB_N);
  var abSE = Math.sqrt(abPool * (1 - abPool) * 2 / AB_N);
  var abZ = (AB_CB - AB_CA) / AB_N / abSE;
  var abP = 2 * (1 - Phi(abZ));
  /* the dashboard: the pre-registered primary metric plus 7 others, sorted by p-value */
  var AB_M = [
    { name: 'コンバージョン', p: abP },
    { name: '追加購入', p: 0.012 },
    { name: '平均購入額', p: 0.041 },
    { name: '支払いまでの時間', p: 0.090 },
    { name: '再訪問', p: 0.220 },
    { name: 'サポートチャット', p: 0.380 },
    { name: 'プロモ利用', p: 0.510 },
    { name: 'レビュー投稿', p: 0.740 }
  ];
  var AB_K = AB_M.length;
  var abNaive = AB_M.map(function (m) { return m.p < 0.05; });
  var abNaiveN = abNaive.filter(Boolean).length;
  var abFWER = 1 - Math.pow(0.95, AB_K);
  var abLim = AB_M.map(function (m, i) { return 0.05 / (AB_K - i); });   /* Holm step-down limits */
  var abWin = [], abStop = false;
  AB_M.forEach(function (m, i) { if (!abStop && m.p <= abLim[i]) abWin.push(true); else { abStop = true; abWin.push(false); } });
  var AB_RA = 400, AB_RB = 420;                                   /* refunds per arm (guardrail) */
  var abRa = AB_RA / AB_N, abRb = AB_RB / AB_N, abD = abRb - abRa;
  var abUp = abD + 1.96 * Math.sqrt(abRa * (1 - abRa) / AB_N + abRb * (1 - abRb) / AB_N);
  var AB_MARGIN = 0.005;
  var fmtP = function (p) { return p < 0.01 ? p.toFixed(4) : p.toFixed(3); };
  var pp = function (v) { return (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(2) + ' pp'; };
  check(AB_M.every(function (m, i) { return !i || m.p >= AB_M[i - 1].p; }), 'ab sort');
  check(num(abZ, 2) === '2.89' && fmtP(abP) === '0.0038' && abNaiveN === 3 && pct(abFWER) === '34%', 'ab test');
  check(abWin.join() === 'true,false,false,false,false,false,false,false' && abLim[1].toFixed(4) === '0.0071', 'ab holm');
  check(pp(abD) === '+0.10 pp' && pp(abUp) === '+0.38 pp' && abUp < AB_MARGIN, 'ab guardrail');

  var abRow = function (m, k) {
    return I(P + 'ab-r' + k, 20, 70 + k * 36,
      '<span class="dst-p-nm">' + m.name + '</span>' +
      '<span class="dst-p-c" id="' + P + 'ab-p' + k + '">–</span>' +
      '<span class="dst-p-c" id="' + P + 'ab-n' + k + '">–</span>' +
      '<span class="dst-p-c" id="' + P + 'ab-l' + k + '">–</span>' +
      '<span class="dst-p-c" id="' + P + 'ab-v' + k + '">–</span>',
      { w: 470, h: 30, cls: 'dst-p-row gray hidden' });
  };
  var AB_ROWS = ids(P + 'ab-r', AB_K);
  var abFillP = function (a, k) {
    a.set(P + 'ab-p' + k, fmtP(AB_M[k].p));
    a.set(P + 'ab-n' + k, abNaive[k] ? '✓' : '·');
    tone(a, P + 'ab-n' + k, abNaive[k] ? 'green' : null);
  };
  var abFillV = function (a, k) {
    a.set(P + 'ab-v' + k, abWin[k] ? '✓' : '✗');
    tone(a, P + 'ab-v' + k, abWin[k] ? 'green' : 'red');
    tone(a, P + 'ab-r' + k, abWin[k] ? 'green' : abNaive[k] ? 'red' : 'gray');
  };

  S.push({
    level: 'pro', id: 'st-ab-test-case', title: '多数の指標を持つ A/B テスト', pillar: '実験', file: 'checkout_test.py',
    tag: '1 つのテストに 8 つの指標。<b>主要</b>指標を決め、残りは補正し、リリース前に<b>ガードレール</b>を確認します。',
    code: [
      'from scipy.stats import norm',
      'n = 20_000              # users per arm',
      'buy_a, buy_b = 1000, 1130',
      'p = (buy_a + buy_b) / (2 * n)',
      'se = (p * (1 - p) * 2 / n) ** 0.5',
      'z = (buy_b - buy_a) / n / se   # 2.89',
      'p_conv = 2 * norm.sf(z)        # 0.0038',
      'pv = {"conversion": p_conv,',
      '      "add-on sales": 0.012,',
      '      "avg basket": 0.041}  # + 5 more',
      'm = 8                          # metrics',
      '1 - 0.95 ** m       # 0.34 false win',
      '# Holm: k-th smallest vs 0.05/(m-k)',
      'wins = []',
      'for k, name in enumerate(',
      '        sorted(pv, key=pv.get)):',
      '    if pv[name] > 0.05 / (m - k):',
      '        break',
      '    wins.append(name)  # [conversion]',
      'ra, rb = 400 / n, 420 / n  # refunds',
      'd = rb - ra                # +0.10 pp',
      'v = ra*(1-ra)/n + rb*(1-rb)/n',
      'upper = d + 1.96 * v ** 0.5  # +0.38 pp',
      'ok = upper < 0.005   # guardrail 0.5 pp',
      'ship = wins == ["conversion"] and ok'
    ].join('\n'),
    html: svg() +
      I(P + 'ab-hdr', 20, 44, '<span class="dst-p-nm">指標</span><span class="dst-p-c">p</span><span class="dst-p-c">p &lt; .05</span>' +
        '<span class="dst-p-c">Holm</span><span class="dst-p-c">勝ち？</span>', { w: 470, h: 22, cls: 'dst-p-row dst-p-head hidden' }) +
      AB_M.map(abRow).join('') +
      I(P + 'ab-card', 512, 44, '<div class="hd">Kitebird · 新チェックアウト</div>' +
        field('各群のユーザー数', P + 'ab-fn', '20,000') +
        field('コンバージョン A', P + 'ab-fa', pct(AB_CA / AB_N, 2)) +
        field('コンバージョン B', P + 'ab-fb', pct(AB_CB / AB_N, 2)) +
        field('z', P + 'ab-fz') + field('p（主要）', P + 'ab-fp'), { w: 268, cls: 'card blue hidden' }) +
      I(P + 'ab-guard', 512, 44, '<div class="hd">ガードレール · 返金率</div>' +
        field('返金 A', P + 'ab-ga', pct(abRa, 2)) +
        field('返金 B', P + 'ab-gb', pct(abRb, 2)) +
        field('変化', P + 'ab-gd', pp(abD)) +
        field('95% CI 上端', P + 'ab-gu', pp(abUp)) +
        field('許容上昇幅', P + 'ab-gm', '≤ +0.50 pp') +
        '<div class="dst-p-verdict green">ガードレール OK</div>', { w: 268, cls: 'card amber hidden' }) +
      I(P + 'ab-fw', 512, 304, '<b>' + AB_K + ' 回の検定（α = 0.05）</b><br>何も変わらなくても：P(偽の勝ち ≥ 1) = 1 − 0.95<sup>' + AB_K + '</sup> = ' + pct(abFWER),
        { w: 268, cls: 'st-note amber hidden' }) +
      I(P + 'ab-dec', 512, 304, '<b>新チェックアウトをリリース。</b><br>報告はコンバージョンのみ。次は追加購入をテスト。',
        { w: 268, cls: 'st-note green hidden' }) +
      moral(P + 'ab-moral', 398, '主要指標は最初に 1 つ決め、他の「勝ち」は検証すべきアイデアとして扱う'),
    steps: [
      { line: [1, 2], say: 'Kitebird は新しいチェックアウトを<b>各群 20,000 ユーザー</b>でテストします。テスト前に、チームは<b>コンバージョン</b>を主要指標に決めました。ダッシュボードには 8 つの指標があります。', run: function (a) {
        a.show(P + 'ab-card ' + P + 'ab-hdr');
        range(AB_K).forEach(function (k) { a.later(k * 110, function () { a.show(P + 'ab-r' + k); }); });
      }, wait: 2800 },
      { line: [3, 4, 5, 6], say: '主要指標： ' + pct(AB_CA / AB_N, 2) + ' → ' + pct(AB_CB / AB_N, 2) + '。2 群の比率の z 検定では <b>z = ' + num(abZ, 2) + ', p = ' + fmtP(abP) + '</b>.', run: function (a) {
        a.set(P + 'ab-fz', num(abZ, 2)); a.set(P + 'ab-fp', fmtP(abP));
        abFillP(a, 0); tone(a, P + 'ab-r0', 'blue'); a.add(P + 'ab-r0', 'glow');
      }, wait: 2800 },
      { line: [7, 8, 9], say: '残り 7 つの指標にも p 値が出ます。<b>' + abNaiveN + ' / ' + AB_K + '</b> が 0.05 未満です。チームは大喜び：追加購入とバスケットサイズも「勝った」！', run: function (a) {
        a.rm(AB_ROWS, 'glow');
        range(AB_K).forEach(function (k) { a.later(k * 120, function () { abFillP(a, k); }); });
        a.later(AB_K * 120, function () { tone(a, P + 'ab-r1 ' + P + 'ab-r2', 'green'); a.add(P + 'ab-r1 ' + P + 'ab-r2', 'glow'); });
      }, wait: 3000 },
      { line: [10, 11], say: 'しかし各検定には 5% の誤検知率があります。8 回検定すると、何も変わっていなくても、<b>少なくとも 1 つ</b>偽の勝ちが出る確率は ' + pct(abFWER) + 'になります。', run: function (a) {
        a.rm(AB_ROWS, 'glow');
        a.show(P + 'ab-fw'); a.flash(P + 'ab-fw', 'pulse');
      }, wait: 3200 },
      { line: [12, 13, 14, 15, 16], say: '<b>Holm</b> 補正では、最小の p を 0.05/8 と、次の p を 0.05/7 と、という順に比べ、最初に不合格になったところで止めます。', run: function (a) {
        range(AB_K).forEach(function (k) { a.later(k * 110, function () { a.set(P + 'ab-l' + k, abLim[k].toFixed(4)); }); });
      }, wait: 3000 },
      { line: [16, 17, 18], say: 'コンバージョンは合格（' + fmtP(abP) + ' ≤ ' + abLim[0].toFixed(4) + '）。追加購入は不合格（' + fmtP(AB_M[1].p) + ' > ' + abLim[1].toFixed(4) + '）なので、Holm はここで止まります。本当の勝ちは<b>コンバージョン</b>だけです。', run: function (a) {
        range(AB_K).forEach(function (k) { a.set(P + 'ab-l' + k, abLim[k].toFixed(4)); });
        range(AB_K).forEach(function (k) { a.later(k * 120, function () { abFillV(a, k); }); });
        a.later(300, function () { a.flash(P + 'ab-r1 ' + P + 'ab-r2', 'shake'); });
      }, wait: 3400 },
      { line: [19, 20, 21, 22, 23], say: '<b>ガードレール</b>：返金率の上昇は 0.5 pp 以内でなければなりません。返金率は ' + pct(abRa, 2) + ' → ' + pct(abRb, 2) + 'になりました。95% 信頼区間の上端は ' + pp(abUp) + 'で、上限の内側です。', run: function (a) {
        a.hide(P + 'ab-card'); a.show(P + 'ab-guard');
      }, wait: 3400 },
      { line: [24], say: '判断：<b>リリース</b>し、報告はコンバージョンだけにします。追加購入の「勝ち」は、別のテストで確かめる仮説になります。', run: function (a) {
        a.hide(P + 'ab-card ' + P + 'ab-fw'); a.show(P + 'ab-guard ' + P + 'ab-dec');
        tone(a, P + 'ab-r0', 'green'); a.add(P + 'ab-r0', 'glow');
      }, wait: 3400 },
      { line: [24], say: '指標が増えるほど、偶然が当たる機会も増えます。何を勝ちとするかは、データを見る<b>前に</b>決めましょう。', run: function (a) {
        a.rm(AB_ROWS, 'glow');
        a.show(P + 'ab-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Survey weighting ======================= */
  var SV = [
    { k: '新規', pop: 0.50, n: 100, sat: 40, t: 'blue' },
    { k: '常連', pop: 0.30, n: 150, sat: 90, t: 'amber' },
    { k: 'ロイヤル', pop: 0.20, n: 250, sat: 200, t: 'purple' }
  ];
  var SV_N = SV.reduce(function (s, g) { return s + g.n; }, 0);
  var svRaw = SV.reduce(function (s, g) { return s + g.sat; }, 0) / SV_N;
  SV.forEach(function (g) { g.share = g.n / SV_N; g.rate = g.sat / g.n; g.w = g.pop / g.share; });
  var svSW = SV.reduce(function (s, g) { return s + g.w * g.n; }, 0);
  var svSW2 = SV.reduce(function (s, g) { return s + g.w * g.w * g.n; }, 0);
  var svEst = SV.reduce(function (s, g) { return s + g.w * g.sat; }, 0) / svSW;
  var svNeff = svSW * svSW / svSW2;
  var svMoeRaw = 1.96 * Math.sqrt(svRaw * (1 - svRaw) / SV_N);
  var svMoe = 1.96 * Math.sqrt(svEst * (1 - svEst) / svNeff);
  var SV_TARGET = 0.60;
  var ppx = function (v) { return (v * 100).toFixed(1) + ' pp'; };
  check(SV_N === 500 && pct(svRaw) === '66%' && pct(svEst) === '54%' && Math.round(svNeff) === 307, 'survey');
  check(SV.map(function (g) { return g.w.toFixed(1); }).join() === '2.5,1.0,0.4', 'survey weights');
  check(ppx(svMoeRaw) === '4.2 pp' && ppx(svMoe) === '5.6 pp' && svEst + svMoe < SV_TARGET, 'survey moe');

  var svX = function (v) { return 70 + (v * 100 - 40) * 9; };       /* 40%..80% → x 70..430 */
  var SV_AX = 350;
  var svBar = function (id, y, key) {
    return I(id, 140, y, SV.map(function (g, i) {
      var sh = key === 'pop' ? g.pop : g.share;
      return '<i class="' + g.t + '" id="' + id + i + '" style="width:' + (sh * 100) + '%">' + g.k + ' ' + pct(sh) + '</i>';
    }).join(''), { w: 340, h: 28, cls: 'dst-p-seg hidden' });
  };
  var svRow = function (g, i) {
    return I(P + 'sv-r' + i, 20, 158 + i * 32,
      '<span class="dst-p-nm">' + g.k + '</span>' +
      '<span class="dst-p-c">' + g.n + '</span>' +
      '<span class="dst-p-c">' + g.sat + '</span>' +
      '<span class="dst-p-c" id="' + P + 'sv-q' + i + '">–</span>' +
      '<span class="dst-p-c" id="' + P + 'sv-w' + i + '">–</span>',
      { w: 460, h: 28, cls: 'dst-p-row ' + g.t + ' hidden' });
  };
  var svIv = function (id, y, est, moe, t) {
    return I(id, svX(est - moe), y, '', { w: svX(est + moe) - svX(est - moe), h: 12, cls: 'dst-p-iv ' + t + ' hidden' }) +
      dot(id + 'd', svX(est), y + 6, 14, t + ' hidden');
  };

  S.push({
    level: 'pro', id: 'st-survey-analysis', title: 'アンケートの重み付け', pillar: '調査', file: 'survey.py',
    tag: 'アンケートに答える人は、顧客全体と同じではありません。回答を実際の構成に<b>重み付け</b>し直してから、正直な誤差範囲を報告します。',
    code: [
      'import numpy as np',
      'import pandas as pd',
      '',
      'df = pd.read_csv("survey.csv")  # 500',
      'df.satisfied.mean()             # 0.66',
      '# real customer mix, from the CRM',
      'pop = pd.Series({"new": .50,',
      '    "regular": .30, "loyal": .20})',
      'g = df.groupby("segment").satisfied',
      'g.mean()  # loyal .8  new .4  regular .6',
      'share = g.size() / len(df) # .5 .2 .3',
      'w = pop / share          # .4  2.5  1.0',
      'df["w"] = df.segment.map(w)',
      '',
      'est = np.average(df.satisfied,',
      '                 weights=df.w)  # 0.54',
      'n_eff = (df.w.sum() ** 2',
      '         / (df.w ** 2).sum())   # 307',
      'moe = 1.96 * np.sqrt(',
      '    est * (1 - est) / n_eff)    # 0.056',
      'print(f"{est:.0%} ± {moe:.1%}")'
    ].join('\n'),
    html: svg(
      '<path class="st-axis" d="M 60 ' + SV_AX + ' L 450 ' + SV_AX + '"/>' +
      '<path class="st-tickm" d="' + range(5).map(function (k) { var x = svX(0.4 + 0.1 * k); return 'M ' + x + ' ' + SV_AX + ' L ' + x + ' ' + (SV_AX + 5); }).join(' ') + '"/>' +
      pth(P + 'sv-tg', seg(svX(SV_TARGET), 286, svX(SV_TARGET), SV_AX), 'st-crit amber st-off')
    ) +
      range(5).map(function (k) { return I(P + 'sv-tk' + k, svX(0.4 + 0.1 * k) - 18, SV_AX + 8, (40 + 10 * k) + '%', { w: 36, cls: 'st-tick' }); }).join('') +
      I(P + 'sv-lp', 20, 58, '顧客', { w: 112, cls: 'dst-p-lbl hidden' }) +
      I(P + 'sv-lr', 20, 96, '回答', { w: 112, cls: 'dst-p-lbl hidden' }) +
      svBar(P + 'sv-bp', 52, 'pop') + svBar(P + 'sv-br', 90, 'share') +
      I(P + 'sv-hdr', 20, 134, '<span class="dst-p-nm">セグメント</span><span class="dst-p-c">回答</span><span class="dst-p-c">満足</span>' +
        '<span class="dst-p-c">満足率</span><span class="dst-p-c">重み</span>', { w: 460, h: 22, cls: 'dst-p-row dst-p-head hidden' }) +
      SV.map(svRow).join('') +
      I(P + 'sv-tgl', svX(SV_TARGET) - 50, 262, '目標 ' + pct(SV_TARGET), { w: 100, cls: 'st-pill amber hidden' }) +
      svIv(P + 'sv-ir', 294, svRaw, svMoeRaw, 'gray') +
      svIv(P + 'sv-iw', 322, svEst, svMoe, 'green') +
      I(P + 'sv-irl', svX(svRaw + svMoeRaw) + 10, 290, '未加重 ' + pct(svRaw) + ' ± ' + ppx(svMoeRaw), { cls: 'dst-p-lbl hidden' }) +
      I(P + 'sv-iwl', svX(svEst + svMoe) + 10, 318, '加重 ' + pct(svEst) + ' ± ' + ppx(svMoe), { cls: 'dst-p-lbl hidden' }) +
      I(P + 'sv-card', 512, 44, '<div class="hd">Kitebird 顧客アンケート</div>' +
        field('回答', P + 'sv-fn', String(SV_N)) + field('満足（未加重）', P + 'sv-fr') + field('満足（加重）', P + 'sv-fw') +
        field('有効 n', P + 'sv-fe') + field('誤差範囲（95%）', P + 'sv-fm') + field('目標', P + 'sv-ft', pct(SV_TARGET)),
        { w: 268, cls: 'card blue hidden' }) +
      I(P + 'sv-dec', 512, 300, '<b>報告値 ' + pct(svEst) + ' ± ' + ppx(svMoe) + '：目標未達。</b><br>未加重の ' + pct(svRaw) + ' は、最もよく回答するロイヤル顧客によるものです。',
        { w: 268, cls: 'st-note red hidden' }) +
      moral(P + 'sv-moral', 398, 'アンケートを報告する前に、回答を実際の母集団に合わせて重み付けする'),
    steps: [
      { line: [3, 4], say: 'Kitebird の顧客アンケートには <b>500 件の回答</b>があり、 ' + pct(svRaw) + ' が満足と答えています。見出し案は「顧客の 3 人に 2 人が満足」。', run: function (a) {
        a.show(P + 'sv-card'); a.set(P + 'sv-fr', pct(svRaw));
      }, wait: 2800 },
      { line: [5, 6, 7], say: 'CRM は<b>実際の構成</b>を知っています：顧客の半分が新規、30% が常連、20% がロイヤル顧客です。', run: function (a) {
        a.show(P + 'sv-lp ' + P + 'sv-bp');
      }, wait: 2600 },
      { line: [10], say: '回答の構成はまったく違います：<b>ロイヤル顧客が回答の 50%</b> を占めますが、顧客全体では 20% にすぎません。', run: function (a) {
        a.show(P + 'sv-lr ' + P + 'sv-br');
        a.add(P + 'sv-bp2 ' + P + 'sv-br2', 'glow');
      }, wait: 3000 },
      { line: [8, 9], say: 'しかも満足度はセグメントで違います：新規顧客は <b>40%</b>、常連は 60%、ロイヤル顧客は 80% です。', run: function (a) {
        a.rm(P + 'sv-bp2 ' + P + 'sv-br2', 'glow');
        a.show(P + 'sv-hdr');
        SV.forEach(function (g, i) { a.later(i * 200, function () { a.show(P + 'sv-r' + i); a.set(P + 'sv-q' + i, pct(g.rate)); }); });
      }, wait: 3000 },
      { line: [10, 11, 12], say: '各回答の<b>重み</b> = 実際の割合 ÷ 回答の割合：新規 0.50 / 0.20 = 2.5、常連 1.0、ロイヤル 0.20 / 0.50 = 0.4。', run: function (a) {
        SV.forEach(function (g, i) { a.later(i * 200, function () { a.set(P + 'sv-w' + i, num(g.w, 1)); }); });
      }, wait: 3000 },
      { line: [14, 15], say: '加重平均は <b>' + pct(svEst) + '</b>。未加重の値は ' + pct(svRaw) + '。満足度の高いロイヤル顧客が多く数えられすぎていたのです。', run: function (a) {
        a.set(P + 'sv-fw', pct(svEst)); tone(a, P + 'sv-card', 'purple');
      }, wait: 3000 },
      { line: [16, 17], say: '重みは精度を下げます。<b>有効標本サイズ</b>は (Σw)² / Σw² ≈ ' + Math.round(svNeff) + 'で、500 ではありません。', run: function (a) {
        a.set(P + 'sv-fe', String(Math.round(svNeff)));
      }, wait: 2800 },
      { line: [18, 19, 20], say: 'そのため誤差範囲は ±' + ppx(svMoeRaw) + ' から <b>±' + ppx(svMoe) + '</b> に広がります。2 つの区間は重なりすらせず、加重した方は目標の 60% を下回ります。', run: function (a) {
        a.set(P + 'sv-fm', '± ' + ppx(svMoe));
        on(a, P + 'sv-tg'); a.show(P + 'sv-tgl');
        a.show(P + 'sv-ir ' + P + 'sv-ird ' + P + 'sv-irl');
        a.later(500, function () { a.show(P + 'sv-iw ' + P + 'sv-iwd ' + P + 'sv-iwl'); });
      }, wait: 3400 },
      { line: [20], say: '判断：<b>' + pct(svEst) + ' ± ' + ppx(svMoe) + '</b> と報告し、満足度が最も低く、最大のグループでもある新規顧客向けの施策を計画します。', run: function (a) {
        a.show(P + 'sv-dec'); tone(a, P + 'sv-r0', 'red'); a.add(P + 'sv-r0', 'glow');
      }, wait: 3400 },
      { line: [20], say: 'アンケートが測るのは回答した人です。重み付けで、本当に知りたい人々の姿に戻します。', run: function (a) {
        a.rm(P + 'sv-r0', 'glow'); tone(a, P + 'sv-r0', 'blue');
        a.show(P + 'sv-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Forecast with uncertainty ======================= */
  var FC = [118, 125, 109, 131, 122, 114, 128, 135, 117, 126, 121, 130];   /* weekly sales */
  var FC_N = FC.length;
  var fcMu = FC.reduce(function (s, v) { return s + v; }, 0) / FC_N;
  var fcS = Math.sqrt(FC.reduce(function (s, v) { return s + (v - fcMu) * (v - fcMu); }, 0) / (FC_N - 1));
  var FC_T = 2.201;                          /* scipy: t.ppf(0.975, 11) = 2.2010 */
  var fcHalf = FC_T * fcS * Math.sqrt(1 + 1 / FC_N);
  var FC_L = 4, FC_UNDER = 12, FC_OVER = 4;  /* lead time (weeks), cost per lost sale / leftover unit */
  var fcMuL = FC_L * fcMu, fcSdL = fcS * Math.sqrt(FC_L);
  var fcCR = FC_UNDER / (FC_UNDER + FC_OVER);
  var FC_Z = 0.6745, FC_Z95 = 1.6449;        /* norm.ppf(0.75), norm.ppf(0.95) */
  var fcOrder = Math.ceil(fcMuL + FC_Z * fcSdL), fcOrder95 = Math.ceil(fcMuL + FC_Z95 * fcSdL);
  check(fcMu === 123 && num(fcS, 2) === '7.62' && num(fcMu - fcHalf, 1) === '105.6' && num(fcMu + fcHalf, 1) === '140.4', 'forecast week');
  check(fcMuL === 492 && num(fcSdL, 1) === '15.2' && fcCR === 0.75, 'forecast lead');
  check(Math.abs(Phi(FC_Z) - 0.75) < 1e-4 && Math.abs(Phi(FC_Z95) - 0.95) < 1e-4 && fcOrder === 503 && fcOrder95 === 518, 'forecast order');

  var fwx = function (w) { return 70 + (w - 1) * 32; };              /* week 1..13 → x */
  var fuy = function (u) { return 340 - (u - 100) * 5; };            /* units 100..145 → y */
  var FB = 340;
  var fdx = function (v) { return 60 + (v - 440) * 4; };             /* 4-week demand 440..545 → x */
  var FPK = npdf(fcMuL, fcMuL, fcSdL);
  var fdy = function (v) { return FB - npdf(v, fcMuL, fcSdL) / FPK * 200; };
  var fcCurve = function () {
    var d = '';
    for (var v = 440; v <= 545; v += 1.5) d += (d ? ' L ' : 'M ') + f1(fdx(v)) + ' ' + f1(fdy(v));
    return d;
  };
  var fcArea = function (hi) {                                         /* fixed 60 points so `d` can transition */
    var d = 'M ' + f1(fdx(440)) + ' ' + FB;
    for (var k = 0; k <= 60; k++) { var v = 440 + (hi - 440) * k / 60; d += ' L ' + f1(fdx(v)) + ' ' + f1(fdy(v)); }
    return d + ' L ' + f1(fdx(hi)) + ' ' + FB + ' Z';
  };
  var FC_P1 = P + 'fc-ax1 ' + P + 'fc-tm1 ' + P + 'fc-mu ' + P + 'fc-band ' + P + 'fc-pi';
  var FC_P1I = ids(P + 'fc-d', FC_N) + ' ' + ids(P + 'fc-yt', 5) + ' ' + ids(P + 'fc-xt', 3) + ' ' + P + 'fc-mul ' + P + 'fc-pil ' + P + 'fc-q';
  var FC_P2 = P + 'fc-ax2 ' + P + 'fc-tm2 ' + P + 'fc-cv ' + P + 'fc-sh ' + P + 'fc-m50 ' + P + 'fc-m75 ' + P + 'fc-m95';
  var fcPhase2 = function (a) {
    off(a, FC_P1); a.hide(FC_P1I);
    on(a, P + 'fc-ax2 ' + P + 'fc-tm2 ' + P + 'fc-cv'); a.show(ids(P + 'fc-dt', 4) + ' ' + P + 'fc-dtl');
  };

  S.push({
    level: 'pro', id: 'st-forecast-uncertainty', title: '不確実性を含む予測', pillar: '予測', file: 'reorder.py',
    tag: '予測は 1 つの数値ではなく範囲です。<b>予測区間</b>と外れたときのコストを使って、在庫の発注量を決めます。',
    code: [
      'import numpy as np',
      'from scipy import stats',
      '',
      'sales = np.array([118, 125, 109, 131,',
      '    122, 114, 128, 135, 117, 126, 121,',
      '    130])                # last 12 weeks',
      'n = len(sales)',
      'mu = sales.mean()               # 123.0',
      's = sales.std(ddof=1)           # 7.62',
      '',
      '# next week: 95% prediction interval',
      't = stats.t.ppf(0.975, n - 1)   # 2.201',
      'half = t * s * np.sqrt(1 + 1/n) # 17.4',
      'mu - half, mu + half   # 105.6, 140.4',
      '',
      'L = 4                 # lead time, weeks',
      'mu_L = L * mu                   # 492',
      'sd_L = s * np.sqrt(L)           # 15.2',
      '',
      '# lost sale costs 12, leftover costs 4',
      'cr = 12 / (12 + 4)              # 0.75',
      'z = stats.norm.ppf(cr)          # 0.674',
      'order = np.ceil(mu_L + z * sd_L)  # 503'
    ].join('\n'),
    html: svg(
      /* phase 1: weekly history */
      pth(P + 'fc-band', rect(fwx(1) - 10, fwx(12) + 10, fuy(fcMu - fcS), fuy(fcMu + fcS)), 'st-shade s3 blue st-off') +
      '<path id="' + P + 'fc-ax1" class="st-axis st-off" d="M 52 ' + FB + ' L 490 ' + FB + ' M 52 ' + FB + ' L 52 104"/>' +
      '<path id="' + P + 'fc-tm1" class="st-tickm st-off" d="' + range(5).map(function (k) { var y = fuy(100 + 10 * k); return 'M 46 ' + y + ' L 52 ' + y; }).join(' ') + '"/>' +
      pth(P + 'fc-mu', seg(fwx(1) - 10, fuy(fcMu), fwx(13) + 14, fuy(fcMu)), 'st-vline gray st-off') +
      pth(P + 'fc-pi', rect(fwx(13) - 8, fwx(13) + 8, f1(fuy(fcMu - fcHalf)), fuy(fcMu + fcHalf)), 'st-bar purple st-off') +
      /* phase 2: 4-week demand */
      pth(P + 'fc-sh', fcArea(fcMuL), 'st-shade s2 green st-off') +
      '<path id="' + P + 'fc-ax2" class="st-axis st-off" d="M 50 ' + FB + ' L 490 ' + FB + '"/>' +
      '<path id="' + P + 'fc-tm2" class="st-tickm st-off" d="' + range(4).map(function (k) { var x = fdx(450 + 25 * k); return 'M ' + x + ' ' + FB + ' L ' + x + ' ' + (FB + 5); }).join(' ') + '"/>' +
      pth(P + 'fc-cv', fcCurve(), 'st-curve blue st-off') +
      pth(P + 'fc-m50', seg(fdx(fcMuL), FB, fdx(fcMuL), 128), 'st-vline gray st-off') +
      pth(P + 'fc-m75', seg(fdx(fcOrder), FB, fdx(fcOrder), 128), 'st-vline green st-off') +
      pth(P + 'fc-m95', seg(fdx(fcOrder95), FB, fdx(fcOrder95), 128), 'st-vline amber st-dash st-off')
    ) +
      FC.map(function (v, i) { return dot(P + 'fc-d' + i, fwx(i + 1), fuy(v), 12, 'blue hidden'); }).join('') +
      range(5).map(function (k) { return I(P + 'fc-yt' + k, 14, fuy(100 + 10 * k) - 6, String(100 + 10 * k), { w: 28, cls: 'st-tick hidden' }); }).join('') +
      [1, 4, 8].map(function (w, k) { return I(P + 'fc-xt' + k, fwx(w) - 15, FB + 8, 'wk ' + w, { w: 30, cls: 'st-tick hidden' }); }).join('') +
      I(P + 'fc-q', fwx(13) - 14, FB + 8, '第 13 週', { w: 40, cls: 'st-tick hidden' }) +
      I(P + 'fc-mul', 60, 104, '平均 ' + num(fcMu, 0) + ' · s = ' + num(fcS, 2), { cls: 'st-pill gray hidden' }) +
      I(P + 'fc-pil', fwx(13) - 150, fuy(fcMu + fcHalf) - 30, '95%: ' + num(fcMu - fcHalf, 1) + ' – ' + num(fcMu + fcHalf, 1), { w: 164, cls: 'st-pill purple hidden' }) +
      range(4).map(function (k) { return I(P + 'fc-dt' + k, fdx(450 + 25 * k) - 18, FB + 8, String(450 + 25 * k), { w: 36, cls: 'st-tick hidden' }); }).join('') +
      I(P + 'fc-dtl', 330, FB + 26, '4 週間の販売数', { w: 160, cls: 'st-tick hidden' }) +
      I(P + 'fc-l50', fdx(fcMuL) - 128, 100, '予測 ' + fcMuL, { w: 120, cls: 'st-pill gray hidden' }) +
      I(P + 'fc-l75', fdx(fcOrder) + 6, 100, '発注 ' + fcOrder, { w: 92, cls: 'st-pill green hidden' }) +
      I(P + 'fc-l95', fdx(fcOrder95) + 6, 136, '95%: ' + fcOrder95, { w: 84, cls: 'st-pill amber hidden' }) +
      I(P + 'fc-pct', fdx(482) - 30, 290, '50%', { w: 60, cls: 'st-pct green hidden' }) +
      I(P + 'fc-card', 512, 44, '<div class="hd">Kitebird · コーヒーグラインダー</div>' +
        field('週平均', P + 'fc-fm') + field('週の s', P + 'fc-fs') + field('来週（95%）', P + 'fc-fp') +
        field('4 週間の需要', P + 'fc-fl') + field('臨界比', P + 'fc-fc') + field('発注量', P + 'fc-fo'),
        { w: 268, cls: 'card blue hidden' }) +
      I(P + 'fc-note', 512, 300, '<b>予測どおり（' + fcMuL + '）発注すると</b><br>4 週間の期間の半分で品切れになります。',
        { w: 268, cls: 'st-note red hidden' }) +
      I(P + 'fc-note2', 512, 300, '<b>安全在庫は高くつく。</b><br>カバー率を 75% → 95% にするには ' + (fcOrder95 - fcOrder) + ' 個多く必要で、大半は売れ残ります。',
        { w: 268, cls: 'st-note amber hidden' }) +
      moral(P + 'fc-moral', 398, '1 つの最善推定ではなく、範囲とコストで計画する'),
    steps: [
      { line: [3, 4, 5], say: 'Kitebird はコーヒーグラインダーを販売しています。直近 <b>12 週間</b>の売上は 109 から 135 の間で上下しています。', run: function (a) {
        on(a, P + 'fc-ax1 ' + P + 'fc-tm1'); a.show(ids(P + 'fc-yt', 5) + ' ' + ids(P + 'fc-xt', 3) + ' ' + P + 'fc-card');
        range(FC_N).forEach(function (i) { a.later(i * 90, function () { a.show(P + 'fc-d' + i); }); });
      }, wait: 2800 },
      { line: [6, 7, 8], say: '売上にトレンドはないので、予測は平均の週 <b>' + num(fcMu, 0) + '</b> 個です。典型的な週は平均から約 ±' + num(fcS, 1) + ' 離れています（s）。', run: function (a) {
        on(a, P + 'fc-mu ' + P + 'fc-band'); a.show(P + 'fc-mul');
        a.set(P + 'fc-fm', num(fcMu, 1)); a.set(P + 'fc-fs', num(fcS, 2));
      }, wait: 3000 },
      { line: [10, 11, 12, 13], say: '来週の 95% <b>予測区間</b>： ' + num(fcMu, 0) + ' ± ' + num(fcHalf, 1) + ' → <b>' + num(fcMu - fcHalf, 1) + ' ～ ' + num(fcMu + fcHalf, 1) + '</b>。平均の信頼区間より広くなります。1 週の値は平均値よりばらつくからです。', run: function (a) {
        on(a, P + 'fc-pi'); a.show(P + 'fc-pil ' + P + 'fc-q');
        a.set(P + 'fc-fp', num(fcMu - fcHalf, 1) + '–' + num(fcMu + fcHalf, 1));
      }, wait: 3600 },
      { line: [15, 16, 17], say: '仕入先は <b>4 週間</b>かかるので、発注は 4 週間分の需要をカバーする必要があります：平均 ' + fcMuL + '、標準偏差 ' + num(fcSdL, 1) + '。ばらつきは 4 倍ではなく √4 = 2 倍で増えます。', run: function (a) {
        fcPhase2(a);
        a.set(P + 'fc-fl', fcMuL + ' ± ' + num(fcSdL, 1));
      }, wait: 3400 },
      { line: [16], say: '予測値の ' + fcMuL + 'ちょうどを発注すると、<b>半分</b>のケースで需要がそれを上回ります。50% の確率で品切れです。', run: function (a) {
        fcPhase2(a);
        on(a, P + 'fc-sh ' + P + 'fc-m50'); setD(a, P + 'fc-sh', fcArea(fcMuL));
        a.show(P + 'fc-l50 ' + P + 'fc-pct ' + P + 'fc-note'); a.text(P + 'fc-pct', '50%');
      }, wait: 3200 },
      { line: [19, 20], say: 'カバー率はコストで決まります。販売機会の損失は利益で 12、売れ残ったグラインダーは保管費で 4 かかります。臨界比 = 12 / (12 + 4) = <b>' + fcCR + '</b>.', run: function (a) {
        a.set(P + 'fc-fc', String(fcCR));
      }, wait: 3000 },
      { line: [21, 22], say: '需要の 75 パーセンタイルは ' + fcMuL + ' + ' + FC_Z.toFixed(3) + ' × ' + num(fcSdL, 1) + ' → 発注量 <b>' + fcOrder + '</b>。これで 75% のケースで在庫が足ります。', run: function (a) {
        a.hide(P + 'fc-note');
        on(a, P + 'fc-m75'); setD(a, P + 'fc-sh', fcArea(fcOrder));
        a.show(P + 'fc-l75'); a.text(P + 'fc-pct', '75%');
        a.set(P + 'fc-fo', String(fcOrder)); tone(a, P + 'fc-card', 'green');
      }, wait: 3200 },
      { line: [21, 22], say: 'なぜ 95% にしないのでしょうか？ 必要な量は <b>' + fcOrder95 + '</b>, ' + (fcOrder95 - fcOrder) + ' 個多く、しかもその大半は売れ残ります。このコストでは、防げる販売機会の損失より高くつきます。', run: function (a) {
        a.hide(P + 'fc-note'); on(a, P + 'fc-m95'); a.show(P + 'fc-l95 ' + P + 'fc-note2');
      }, wait: 3400 },
      { line: [22], say: '同じデータでも、より良い判断を：発注量を決めるのは 1 つの数値ではなく、区間とコストです。', run: function (a) {
        a.show(P + 'fc-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Misleading statistics ======================= */
  var MS = [   /* on-time deliveries in Q3: [on time, total] per route type */
    { k: 'Larkline', city: [720, 800], rural: [110, 200], t: 'blue' },
    { k: 'Mosswell', city: [190, 200], rural: [590, 800], t: 'purple' }
  ];
  MS.forEach(function (m) {
    m.all = (m.city[0] + m.rural[0]) / (m.city[1] + m.rural[1]);
    m.rc = m.city[0] / m.city[1]; m.rr = m.rural[0] / m.rural[1];
    m.std = 0.5 * m.rc + 0.5 * m.rr;                       /* same 50/50 route mix */
  });
  var msRatio = (MS[0].all * 100 - 75) / (MS[1].all * 100 - 75);  /* bar heights on a 75% axis */
  var p1 = function (v) { var s = (v * 100).toFixed(1); return (s.slice(-2) === '.0' ? s.slice(0, -2) : s) + '%'; };
  check(p1(MS[0].all) === '83%' && p1(MS[1].all) === '78%' && msRatio.toFixed(1) === '2.7', 'misleading overall');
  check(p1(MS[0].rc) === '90%' && p1(MS[1].rc) === '95%' && p1(MS[0].rr) === '55%' && p1(MS[1].rr) === '73.8%', 'misleading split');
  check(p1(MS[0].std) === '72.5%' && p1(MS[1].std) === '84.4%' && MS[1].rc > MS[0].rc && MS[1].rr > MS[0].rr && MS[0].all > MS[1].all, 'misleading simpson');

  var MB = 340;
  var myT = function (v) { return MB - (v * 100 - 75) / 10 * 240; };  /* truncated axis 75..85% */
  var myF = function (v) { return MB - v * 240; };                    /* honest axis 0..100% */
  var MX1 = [[130, 210], [270, 350]];                                  /* one bar per partner */
  var MX2 = { city: [[100, 160], [166, 226]], rural: [[290, 350], [356, 416]] };
  var msPill = function (id, x0, x1, y, txt, t) { return I(id, (x0 + x1) / 2 - 28, y - 28, txt, { w: 56, cls: 'st-pill ' + t + ' hidden' }); };
  var msMovePill = function (a, id, x0, x1, y) { a.move(id, (x0 + x1) / 2 - 28, y - 28); };
  var MS_TT = [0.75, 0.80, 0.85], MS_TF = [0, 0.25, 0.5, 0.75, 1];
  var msHonest = function (a) {
    a.hide(ids(P + 'ms-tt', 3) + ' ' + P + 'ms-cut ' + P + 'ms-x'); a.show(ids(P + 'ms-tf', 5));
    MS.forEach(function (m, i) {
      setD(a, P + 'ms-b' + i, rect(MX1[i][0], MX1[i][1], MB, myF(m.all)));
      msMovePill(a, P + 'ms-v' + i, MX1[i][0], MX1[i][1], myF(m.all));
    });
  };
  var msSplit = function (a) {
    a.hide(ids(P + 'ms-tt', 3) + ' ' + P + 'ms-cut ' + P + 'ms-x'); a.show(ids(P + 'ms-tf', 5) + ' ' + P + 'ms-gc ' + P + 'ms-gr');
    MS.forEach(function (m, i) {
      setD(a, P + 'ms-b' + i, rect(MX2.city[i][0], MX2.city[i][1], MB, myF(m.rc)));
      setD(a, P + 'ms-c' + i, rect(MX2.rural[i][0], MX2.rural[i][1], MB, myF(m.rr)));
      on(a, P + 'ms-c' + i);
      msMovePill(a, P + 'ms-v' + i, MX2.city[i][0], MX2.city[i][1], myF(m.rc));
      a.text(P + 'ms-v' + i, p1(m.rc));
      a.show(P + 'ms-w' + i);
    });
  };

  S.push({
    level: 'pro', id: 'st-misleading-stats', title: '誤解を招く統計', pillar: 'コミュニケーション', file: 'delivery_report.py',
    tag: '途中から始まる軸と隠れた構成の違いで、劣る方が良く見えることがあります。判断の前に<b>軸</b>を確認し、データを<b>分割</b>しましょう。',
    code: [
      'import pandas as pd',
      '',
      'df = pd.read_csv("deliveries_q3.csv")',
      '# partner, route (city/rural), on_time',
      'rate = df.groupby("partner").on_time.mean()',
      '# Larkline 0.83   Mosswell 0.78',
      'ax = (rate * 100).plot.bar()',
      '# slide 7 used ax.set_ylim(75, 85)',
      'ax.set_ylim(0, 100)  # honest bars',
      '',
      't = df.pivot_table(index="partner",',
      '    columns="route", values="on_time",',
      '    aggfunc=["mean", "size"])',
      '#           city  rural | city rural',
      '# Larkline  0.90  0.55  |  800   200',
      '# Mosswell  0.95  0.74  |  200   800',
      '',
      '# compare on the same route mix',
      'mix = pd.Series({"city": .5,',
      '                 "rural": .5})',
      'adj = (t["mean"] * mix).sum(axis=1)',
      '# Larkline 0.725   Mosswell 0.844'
    ].join('\n'),
    html: svg(
      '<path class="st-axis" d="M 60 ' + MB + ' L 450 ' + MB + ' M 60 ' + MB + ' L 60 96"/>' +
      MS.map(function (m, i) { return pth(P + 'ms-b' + i, rect(MX1[i][0], MX1[i][1], MB, MB), 'st-bar ' + m.t); }).join('') +
      MS.map(function (m, i) { return pth(P + 'ms-c' + i, rect(MX2.rural[i][0], MX2.rural[i][1], MB, MB), 'st-bar ' + m.t + ' st-off'); }).join('')
    ) +
      I(P + 'ms-title', 60, 40, 'スライド 7 ·「Larkline の方がはるかに信頼できる」', { w: 390, cls: 'dst-p-title hidden' }) +
      I(P + 'ms-leg', 60, 66, MS.map(function (m) { return '<span class="st-lg"><i class="st-sw ' + m.t + '"></i>' + m.k + '</span>'; }).join(''), { cls: 'st-legend hidden' }) +
      MS_TT.map(function (v, k) { return I(P + 'ms-tt' + k, 14, myT(v) - 6, Math.round(v * 100) + '%', { w: 40, cls: 'st-tick dst-p-tka hidden' }); }).join('') +
      MS_TF.map(function (v, k) { return I(P + 'ms-tf' + k, 14, myF(v) - 6, Math.round(v * 100) + '%', { w: 40, cls: 'st-tick hidden' }); }).join('') +
      MS.map(function (m, i) { return msPill(P + 'ms-v' + i, MX1[i][0], MX1[i][1], myT(m.all), p1(m.all), m.t); }).join('') +
      MS.map(function (m, i) { return msPill(P + 'ms-w' + i, MX2.rural[i][0], MX2.rural[i][1], myF(m.rr), p1(m.rr), m.t); }).join('') +
      I(P + 'ms-gc', 100, MB + 8, '都市の路線', { w: 126, cls: 'st-tick hidden' }) +
      I(P + 'ms-gr', 290, MB + 8, '地方の路線', { w: 126, cls: 'st-tick hidden' }) +
      I(P + 'ms-cut', 70, 86, '軸が 75% から開始', { w: 150, cls: 'st-pill amber hidden' }) +
      I(P + 'ms-x', 236, 86, msRatio.toFixed(1) + '× の高さ（差は 5 ポイント）', { w: 196, cls: 'st-pill red hidden' }) +
      I(P + 'ms-card', 512, 44, '<div class="hd">Q3 の定時配達率</div>' +
        '<div class="dst-p-tb"><span></span><span>都市</span><span>地方</span><span>全体</span>' +
        MS.map(function (m, i) {
          return '<b class="' + m.t + '">' + m.k + '</b>' +
            '<span id="' + P + 'ms-tc' + i + '">–</span><span id="' + P + 'ms-tr' + i + '">–</span><span>' + p1(m.all) + '</span>';
        }).join('') + '</div>' +
        '<div class="dst-p-tb dst-p-mix" id="' + P + 'ms-mix"><span>路線数</span><span>都市</span><span>地方</span><span></span>' +
        MS.map(function (m, i) { return '<b class="' + m.t + '">' + m.k + '</b><span>' + m.city[1] + '</span><span>' + m.rural[1] + '</span><span></span>'; }).join('') + '</div>' +
        field('Larkline（50/50 構成）', P + 'ms-s0') + field('Mosswell（50/50 構成）', P + 'ms-s1'),
        { w: 268, cls: 'card blue hidden' }) +
      I(P + 'ms-dec', 512, 290, '<b>新しい地方路線は Mosswell に。</b><br>どちらの路線タイプでも定時率が高い。',
        { w: 268, cls: 'st-note green hidden' }) +
      moral(P + 'ms-moral', 398, '棒は 0 から始め、合計を信じる前に同じ条件同士で比べる'),
    steps: [
      { line: [2, 3, 4, 5], say: '配送レポートのスライド 7：Larkline の定時率は <b>' + p1(MS[0].all) + '</b>、Mosswell は ' + p1(MS[1].all) + '。グラフでは Larkline がはるかに優れて見えます。', run: function (a) {
        a.show(P + 'ms-title ' + P + 'ms-leg ' + ids(P + 'ms-tt', 3) + ' ' + P + 'ms-card');
        MS.forEach(function (m, i) {
          setD(a, P + 'ms-b' + i, rect(MX1[i][0], MX1[i][1], MB, myT(m.all)));
          a.later(500, function () { a.show(P + 'ms-v' + i); });
        });
      }, wait: 3000 },
      { line: [6, 7], say: '軸を見てください。<b>75%</b> から始まっています。5 ポイントの差が、 ' + msRatio.toFixed(1) + '× の高さの棒になります。', run: function (a) {
        a.show(P + 'ms-cut ' + P + 'ms-x'); a.flash(ids(P + 'ms-tt', 3), 'pulse');
      }, wait: 3000 },
      { line: [8], say: '軸を <b>0</b> から始めると、棒の高さはほぼ同じです： ' + p1(MS[0].all) + ' vs ' + p1(MS[1].all) + '.', run: function (a) {
        msHonest(a);
      }, wait: 3000 },
      { line: [10, 11, 12], say: '次に、配送を<b>路線タイプ</b>で分けます。都市の路線は易しく、地方の路線は長くて難しいものです。', run: function (a) {
        msHonest(a); a.add(P + 'ms-card', 'glow');
        MS.forEach(function (m, i) { a.set(P + 'ms-tc' + i, p1(m.rc)); a.set(P + 'ms-tr' + i, p1(m.rr)); });
      }, wait: 3000 },
      { line: [13, 14, 15], say: '意外にも <b>Mosswell が両方で勝っています</b>。都市 ' + p1(MS[1].rc) + ' vs ' + p1(MS[0].rc) + '、地方 ' + p1(MS[1].rr) + ' vs ' + p1(MS[0].rr) + '。それなのに全体では負けています。', run: function (a) {
        a.rm(P + 'ms-card', 'glow');
        MS.forEach(function (m, i) { a.set(P + 'ms-tc' + i, p1(m.rc)); a.set(P + 'ms-tr' + i, p1(m.rr)); });
        msSplit(a);
      }, wait: 3400 },
      { line: [13, 14, 15], say: 'これが<b>シンプソンのパラドックス</b>です。Larkline は易しい都市路線を 800 件、Mosswell は難しい地方路線を 800 件担当しています。合計で比べているのは路線の構成であって、配送会社ではありません。', run: function (a) {
        msSplit(a);
        a.add(P + 'ms-mix', 'dst-p-on');
      }, wait: 3600 },
      { line: [17, 18, 19, 20, 21], say: '<b>同じ構成</b>（都市と地方が半々）で比べると、Larkline ' + p1(MS[0].std) + '、Mosswell <b>' + p1(MS[1].std) + '</b>.', run: function (a) {
        a.add(P + 'ms-mix', 'dst-p-on');
        a.set(P + 'ms-s0', p1(MS[0].std)); a.set(P + 'ms-s1', p1(MS[1].std));
        tone(a, P + 'ms-card', 'purple');
      }, wait: 3200 },
      { line: [20, 21], say: '判断：新しい地方路線の契約は <b>Mosswell</b> に任せ、レポートには路線タイプ別の定時率を載せるようにします。', run: function (a) {
        a.show(P + 'ms-dec');
      }, wait: 3200 },
      { line: [21], say: 'グラフを信じる前に、軸がどこから始まるかを確認しましょう。合計を信じる前に、その中身の構成を確かめましょう。', run: function (a) {
        a.show(P + 'ms-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'st-ab-test-case': {
      facts: [
        ['主要指標', '判断に使う指標をテスト開始前に 1 つ選ぶ。それ以外はすべて副次的'],
        ['ファミリーワイズエラー', 'α で m 回の独立な検定をすると、P(偽陽性 ≥ 1) = 1 − (1 − α)<sup>m</sup>：8 回の検定 → 34%'],
        ['Bonferroni', '各指標を α / m で検定する。単純だが、m が大きいと厳しすぎる'],
        ['Holm', 'p 値を並べ替え、k 番目に小さい値（k = 0, 1, …）を α / (m − k) と比べ、最初の不合格で止める。Bonferroni より弱くなることはない'],
        ['ガードレール', '悪化してはならない指標（返金、エラー、レイテンシ）。信頼区間の最悪側の端が合意した許容幅の内側にあるかを確認する']
      ],
      pitfalls: [
        'テスト後にダッシュボードへ指標を追加し、「勝った」ものだけを報告する。',
        'p 値が 0.05 を超えたからガードレールは問題なしとみなす。「有意な害がない」は「害がない」ではありません。信頼区間の最悪側の端を見ましょう。',
        '毎日 p 値を確認し、0.05 を下回った時点で止める（のぞき見）。これも偽の勝ちを増やします。標本サイズを先に固定するか、逐次検定を使いましょう。'
      ],
      uses: [
        '主要指標を 1 つ指定し、副次指標は補正済みの p 値で表示する実験プラットフォーム。',
        'エラー率とレイテンシのガードレールが許容幅に収まるときだけ機能をリリースするリリースチェック。',
        '1 つの結果を事前登録し、他の結果は補正する研究論文。'
      ],
      interview: [
        { q: 'テストで 20 指標のうち 3 つが 0.05 で有意でした。どう説明しますか？', a: '20 回検定すれば、偶然だけで偽陽性が 1 つほど出ると予想されます。まず事前登録した主要指標を見て、残りには Holm や Benjamini–Hochberg などの補正をかけ、意外な副次指標の勝ちは新しいテストの仮説として扱います。' },
        { q: 'FWER の制御と FDR の制御の違いは何ですか？', a: 'FWER の手法（Bonferroni、Holm）は、偽陽性が 1 つでも出る確率を α 未満に抑えます。FDR の手法（Benjamini–Hochberg）は、勝ちの中に占める偽陽性の期待割合を α 未満に抑えます。FDR はそれほど厳しくなく、多数の指標のスクリーニングに向いています。' }
      ]
    },
    'st-survey-analysis': {
      facts: [
        ['無回答バイアス', '回答する人としない人は異なる。未加重の平均が表すのは回答者だけ'],
        ['事後層化', '各グループを 母集団の割合 ÷ 標本の割合 で重み付けし、加重後の構成を母集団に合わせる'],
        ['加重平均', '<code>Σ wᵢ yᵢ / Σ wᵢ</code>。グループ単位の重みなら Σ（母集団の割合 × グループの平均）に等しい'],
        ['Kish の有効 n', '<code>n_eff = (Σw)² / Σw²</code>。重みが不均等だと n より小さくなる'],
        ['誤差範囲', '比率の 95% 区間なら <code>1.96 · √(p(1 − p) / n_eff)</code>']
      ],
      pitfalls: [
        '任意参加のアンケートの未加重の割合を、顧客全体を表すかのように報告する。',
        '加重した推定値に未加重の n を使う：誤差範囲が実際より小さく見えます。',
        '回答を説明しない変数で重み付けする。ノイズが増えるだけで、バイアスは減りません。',
        '重みが巨大な小グループ：少数の人が結果を決めてしまいます。グループを統合するか、重みに上限を設けて（トリミング）ください。'
      ],
      uses: [
        '実際の顧客構成に重み付けした顧客満足度や NPS のレポート。',
        '年齢、地域、過去の投票で重み付けする選挙や世論調査。',
        '部署によって回答率が大きく異なる従業員アンケート。'
      ],
      interview: [
        { q: '加重したアンケートの推定値の誤差範囲が、未加重のものより広くなることがあるのはなぜですか？', a: '重み付けで一部の回答の影響が大きくなるため、実質的に結果を支える人数が減ります。これを表すのが Kish の有効標本サイズ (Σw)² / Σw² で、誤差範囲には n ではなく n_eff を使います。' },
        { q: '重み付けであらゆるバイアスを補正できますか？', a: 'いいえ。補正できるのは重み付けに使った変数だけです。同じセグメント内で回答する人としない人が異なる場合（たとえば最も不満な新規顧客だけが回答する場合）、セグメントによる重み付けではそれを捉えられません。' }
      ]
    },
    'st-forecast-uncertainty': {
      facts: [
        ['予測区間', '新しい 1 つの値の範囲：<code>x̄ ± t · s · √(1 + 1/n)</code>。平均の信頼区間 <code>x̄ ± t · s / √n</code> より広い'],
        ['期間の合算', '週が独立なら、合計の平均は L 倍、標準偏差は √L 倍になる'],
        ['点予測', '通常は平均か中央値。結果の約半分はこれを上回る'],
        ['新聞売り子ルール', '臨界比 <code>c_under / (c_under + c_over)</code> に当たる需要の分位点で発注する'],
        ['サービスレベル', '在庫が需要をまかなえる確率。100% に近づくほど、1 ポイントごとに必要な安全在庫が増える']
      ],
      pitfalls: [
        '点予測で計画する：需要が対称なら、約半分の確率で在庫が不足します。',
        '平均の信頼区間を来週の値の範囲として使う：狭すぎます。',
        '売上にトレンドや波があるのに週を独立とみなす：その場合、合計の実際のばらつきは s · √L より大きくなります。',
        'μ と s 自体がわずか 12 週間から推定した値であることを無視する。'
      ],
      uses: [
        '小売や補修部品の計画における発注点と安全在庫。',
        'キャパシティ計画：需要の高いパーセンタイルに合わせてサーバーやコールセンターの人員を決める。',
        '1 本の線ではなく範囲を示す、中央銀行や天気予報のファンチャート。'
      ],
      interview: [
        { q: '信頼区間と予測区間の違いは何ですか？', a: '信頼区間は平均などのパラメータの不確実性を表し、n が大きくなると狭くなります。予測区間は将来の 1 つの観測値をカバーするので、その観測値自身のノイズも含み、約 ±1.96·s より狭くなることはありません。' },
        { q: '販売機会の損失が 30、売れ残り 1 個が 10 のコストです。需要のどのパーセンタイルまで在庫を持ちますか？', a: '臨界比は 30 / (30 + 10) = 0.75 なので、リードタイム中の需要の 75 パーセンタイルまで在庫を持ちます。' }
      ]
    },
    'st-misleading-stats': {
      facts: [
        ['途中から始まる軸', '棒グラフは長さで値を表すので 0 から始める。折れ線グラフは拡大してもよいが、そう明記する'],
        ['シンプソンのパラドックス', 'どのグループ内でも見られる傾向が、グループを合算すると逆転する。グループの大きさが違うため'],
        ['潜伏変数', 'ここでは路線タイプ。結果に影響し、選択肢の間で偏って分布している'],
        ['標準化', '各選択肢のグループ別の率を共通の構成に当てはめ、合計を比較できるようにする'],
        ['相対と絶対', '「遅配が半減」は 2% → 1% かもしれない。必ず基準率を示す']
      ],
      pitfalls: [
        '構成の異なるグループの合計を比べる：病院、営業チーム、学校、配送会社。',
        '何かが逆転するまで、あらゆる列でデータを分割する：分け方はプロセスの仕組みから選びましょう。',
        '元の件数を示さずに割合だけを示す。',
        '目が長さではなく面積や体積を比べてしまう、面積グラフや 3D グラフを使う。'
      ],
      uses: [
        '患者の重症度を調整した、病院や外科医のランキング。',
        '全体では偏って見えたが、学部ごとでは偏っていなかった有名な大学入試データ。',
        '地域や顧客規模を調整した営業チームの比較。'
      ],
      interview: [
        { q: 'シンプソンのパラドックスを例を挙げて説明してください。', a: '配送会社 A は全体では定時率が高いのに、都市路線でも地方路線でも配送会社 B の方が優れています。A は易しい都市路線が大半なだけです。全体の率は配送会社の質と路線の構成を混ぜています。路線タイプ内で比べるか、標準の構成で比べれば、構成の影響を取り除けます。' },
        { q: '軸を 0 から始めなくてもよいのはどんなときですか？', a: '時間の経過による変化を示す折れ線グラフのように、長さではなく点の位置が重要な場合です。棒グラフでは誤解を招きます。読み手は棒の長さを比べるからです。' }
      ]
    }
  });
})();
