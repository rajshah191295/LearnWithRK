/* Applied AI track — advanced lessons: churn prediction & retention, predictive maintenance, dynamic pricing.
 * Each lesson follows one fictional business from data to a decision to measurable value.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below (with checks that throw if they drift),
 * and every step sets its end state explicitly so fast-forward lands on the same picture as playback.
 * CSS: advanced.css (every class and element id prefixed ap3-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var pct0 = function (v) { return Math.round(v * 100) + '%'; };
  /* number → "$1,234" with a real minus sign */
  var money = function (v) {
    var s = '$' + String(Math.abs(Math.round(v))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return v < 0 ? '−' + s : s;
  };
  var r2 = function (x) { return Math.round(x * 100) / 100; };
  var mean = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0) / arr.length; };
  var wire = function (id, pts, cls, mk) {
    return '<path id="' + id + '" class="wire ' + cls + '" d="' + pts.map(function (p, k) {
      return (k ? 'L' : 'M') + Math.round(p[0] * 10) / 10 + ',' + Math.round(p[1] * 10) / 10;
    }).join(' ') + '" pathLength="1"' + (mk ? ' marker-end="url(#m-arrow)"' : '') + '/>';
  };

  var S = [];

  /* ======================= 1. Churn prediction & retention ======================= */
  /* FitBox (fictional gym app): 6 members up for renewal. idle = days since last visit,
     v = yearly value ($), u = uplift: the chance a retention offer changes their mind. */
  var CP_COST = 20, CP_BUDGET = 3;
  var CP_M = [
    { k: 'A', idle: 40, v: 100, u: 0.10 },
    { k: 'B', idle: 30, v: 600, u: 0.40 },
    { k: 'C', idle: 25, v: 200, u: 0.30 },
    { k: 'D', idle: 15, v: 900, u: 0.35 },
    { k: 'E', idle: 5, v: 300, u: 0.50 },
    { k: 'F', idle: 35, v: 150, u: 0.20 }
  ];
  var CP_N = CP_M.length;
  var CP = CP_M.map(function (m) {
    var p = r2(0.10 + 0.02 * m.idle);              /* stand-in churn model */
    var saved = r2(p * m.v * m.u);
    return { p: p, saved: saved, ev: Math.round(saved - CP_COST) };
  });
  var cpDesc = function (f) { return range(CP_N).sort(function (i, j) { return f(j) - f(i) || i - j; }); };
  var CP_NAT = range(CP_N);
  var CP_RISK = cpDesc(function (i) { return CP[i].p; });
  var CP_EVO = cpDesc(function (i) { return CP[i].ev; });
  var CP_NAIVE = CP_RISK.slice(0, CP_BUDGET);
  var CP_PICK = CP_EVO.filter(function (i) { return CP[i].ev > 0; }).slice(0, CP_BUDGET);
  var cpSum = function (l) { return l.reduce(function (s, i) { return s + CP[i].ev; }, 0); };
  var CP_NV = cpSum(CP_NAIVE), CP_PV = cpSum(CP_PICK);
  var cpKeys = function (l) { return l.map(function (i) { return CP_M[i].k; }).join(','); };
  if (cpKeys(CP_NAIVE) !== 'A,F,B' || cpKeys(CP_PICK) !== 'B,D,C' || CP_NV !== 141 || CP_PV !== 270 ||
    CP[0].ev !== -11 || CP[1].ev !== 148 || CP[1].p !== 0.7) throw new Error('churn-prediction: data');
  var cpNames = function (l) { return l.map(function (i) { return CP_M[i].k; }).join(', '); };

  var CP_Y = function (r) { return 78 + r * 40; };
  var cpRows = ids('ap3-cp-r', CP_N);
  var cpTags = ids('ap3-cp-t', CP_N);
  var cpCols = function (cells) {
    return '<span class="ap3-c ap3-w28">' + cells[0] + '</span>' +
      '<span class="ap3-c ap3-w60 ap3-r">' + cells[1] + '</span>' +
      '<span class="ap3-c ap3-w190">' + cells[2] + '</span>' +
      '<span class="ap3-c ap3-w80 ap3-r">' + cells[3] + '</span>' +
      '<span class="ap3-c ap3-w90 ap3-r">' + cells[4] + '</span>' +
      '<span class="ap3-c ap3-w110 ap3-r">' + cells[5] + '</span>' +
      '<span class="ap3-c ap3-w80 ap3-ctr">' + cells[6] + '</span>';
  };
  var cpRow = function (i) {
    var m = CP_M[i], id = 'ap3-cp-r' + i;
    return I(id, 30, CP_Y(i), cpCols([
      '<b class="ap3-k">' + m.k + '</b>',
      String(m.idle),
      '<span class="ap3-bar red"><i id="' + id + 'b"></i></span><b class="ap3-n" id="' + id + 'p">–</b>',
      money(m.v),
      '<span id="' + id + 'u">–</span>',
      '<b class="ap3-g" id="' + id + 'g">–</b>',
      '<i class="ap3-tag amber hidden" id="ap3-cp-t' + i + '">オファー</i>'
    ]), { w: 740, h: 34, cls: 'ap3-row gray hidden' });
  };
  var cpOrder = function (a, ord) { ord.forEach(function (i, r) { a.move('ap3-cp-r' + i, 30, CP_Y(r)); }); };
  var cpRisk = function (a) {
    range(CP_N).forEach(function (i) {
      a.css('ap3-cp-r' + i + 'b', 'width', pct(CP[i].p));
      a.text('ap3-cp-r' + i + 'p', CP[i].p.toFixed(2));
    });
  };
  var cpUplift = function (a) { range(CP_N).forEach(function (i) { a.text('ap3-cp-r' + i + 'u', pct0(CP_M[i].u)); }); };
  var cpGain = function (a, i) {
    a.set('ap3-cp-r' + i + 'g', money(CP[i].ev));
    if (CP[i].ev < 0) a.add('ap3-cp-r' + i + 'g', 'ap3-neg');
  };
  var cpPick = function (a, list, t) {          /* tag `list` with tone t, clear the rest */
    a.rm(cpRows, 'glow dim');
    tone(a, cpRows, 'gray');
    a.hide(cpTags);
    list.forEach(function (i) { tone(a, ['ap3-cp-r' + i, 'ap3-cp-t' + i], t); a.show('ap3-cp-t' + i); });
  };

  S.push({
    level: 'adv', id: 'churn-prediction', title: '解約予測とリテンション', pillar: 'リテンション', file: 'retention.py',
    tag: '離脱しそうな人をスコア化し、リスクだけでなく<b>リスク × 価値 × オファーが効く確率</b>が最も高いところにオファー予算を使います。',
    code: [
      'COST, BUDGET = 20, 3     # $20 offer × 3',
      '# id, idle days, value/yr, uplift',
      'R = [("A", 40, 100, .10), ("B", 30, 600, .40),',
      '     ("C", 25, 200, .30), ("D", 15, 900, .35),',
      '     ("E", 5, 300, .50), ("F", 35, 150, .20)]',
      'subs = [dict(id=k, idle=d, value=v, uplift=u)',
      '        for k, d, v, u in R]      # members',
      '',
      'def churn_model(m):         # stand-in model',
      '    return 0.10 + 0.02 * m["idle"]',
      'def top(key):               # highest first',
      '    return sorted(subs, key=lambda m: -m[key])',
      'for m in subs: m["risk"] = churn_model(m)',
      'naive = top("risk")[:BUDGET]     # A, F, B',
      '',
      'def expected_gain(m):',
      '    saved = m["risk"]*m["value"]*m["uplift"]',
      '    return saved - COST           # B: 148',
      '',
      'for m in subs: m["gain"] = expected_gain(m)',
      'ranked = top("gain")           # A: -11 last',
      'picks = [m for m in ranked',
      '         if m["gain"] > 0][:BUDGET]  # B, D, C',
      'total = sum(m["gain"] for m in picks)  # ' + CP_PV,
      '# measure: random 10% control, no offer'
    ].join('\n'),
    html: svg() +
      I('ap3-cp-ttl', 30, 14, 'FitBox · <b>' + CP_N + ' 人の会員</b>が更新時期', { cls: 'label hidden' }) +
      I('ap3-cp-bud', 300, 10, '予算：<b>' + CP_BUDGET + ' 件のオファー × ' + money(CP_COST) + '</b>', { cls: 'chip amber hidden' }) +
      I('ap3-cp-hd', 30, 48, cpCols(['', '休眠日数', '解約リスク', '価値 / 年', 'オファー効果', '期待利益', '対応']),
        { w: 740, h: 24, cls: 'ap3-hdr hidden' }) +
      range(CP_N).map(cpRow).join('') +
      I('ap3-cp-f', 30, 322, '<div class="ap3-eq">期待利益 = リスク × 価値 × オファーが効く確率 − コスト</div>' +
        '<div class="ap3-eq">B: ' + CP[1].p.toFixed(2) + ' × ' + money(CP_M[1].v) + ' × ' + CP_M[1].u.toFixed(2) + ' − ' + money(CP_COST) +
        ' = <b>' + money(CP[1].ev) + '</b></div>', { w: 740, cls: 'ap3-note amber hidden' }) +
      I('ap3-cp-c0', 30, 322, '<span class="ap3-bl">リスク順 · ' + cpNames(CP_NAIVE) + '</span><span class="ap3-bar"><i id="ap3-cp-c0b"></i></span>' +
        '<b class="ap3-bv" id="ap3-cp-c0v">–</b>', { w: 362, h: 32, cls: 'ap3-prow red hidden' }) +
      I('ap3-cp-c1', 408, 322, '<span class="ap3-bl">期待利益順 · ' + cpNames(CP_PICK) + '</span><span class="ap3-bar"><i id="ap3-cp-c1b"></i></span>' +
        '<b class="ap3-bv" id="ap3-cp-c1v">–</b>', { w: 362, h: 32, cls: 'ap3-prow green hidden' }) +
      I('ap3-cp-ms', 30, 362, '効果を測る：ランダムに <b>10%</b> を対照群として残します。実際の価値 = 対照群の解約率 − 施策群の解約率、× 会員の価値。',
        { w: 740, cls: 'ap3-note purple ap3-center hidden' }) +
      moral('ap3-cp-moral', 398, 'リスクが最も高い顧客だけでなく、まだ引き留められる顧客を狙う'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6], say: 'FitBox には更新時期を迎える <b>' + CP_N + ' 人の会員</b>がいて、<b>' + CP_BUDGET + ' 件</b>分のオファー予算があります（1 件 ' + money(CP_COST) + '）。各会員には年間の価値があります。', run: function (a) {
        a.show('ap3-cp-ttl ap3-cp-bud ap3-cp-hd');
        a.show(cpRows);
        cpOrder(a, CP_NAT);
      }, wait: 2600 },
      { line: [8, 9, 12], say: '代用モデルが<b>解約リスク</b>をスコア化します：利用のない期間が長い会員ほど、離脱しやすくなります。A は <b>' + CP[0].p.toFixed(2) + '</b>。', run: function (a) {
        a.later(300, function () { cpRisk(a); });
      }, wait: 2800 },
      { line: [10, 11, 13], say: '素朴な計画： ' + CP_BUDGET + ' 件のオファーを<b>リスクが最も高い</b>会員に送ります： ' + cpNames(CP_NAIVE) + '。', run: function (a) {
        cpRisk(a);
        cpOrder(a, CP_RISK);
        a.later(500, function () { cpPick(a, CP_NAIVE, 'amber'); });
      }, wait: 2800 },
      { line: [1, 16], say: 'しかし、オファーで考えを変えてくれるでしょうか？A の離脱確率は <b>' + pct0(CP[0].p) + '</b> ですが、オファーが効くのは <b>' + pct0(CP_M[0].u) + '</b> の確率にすぎません。', run: function (a) {
        cpUplift(a);
        a.add('ap3-cp-r0', 'glow');
      }, wait: 3000 },
      { line: [15, 16, 17], say: '<b>期待利益</b> = リスク × 価値 × オファーが効く確率 − コスト。B の場合： ' + CP[1].p.toFixed(2) + ' × ' + money(CP_M[1].v) +
        ' × ' + CP_M[1].u.toFixed(2) + ' − ' + money(CP_COST) + ' = <b>' + money(CP[1].ev) + '</b>。', run: function (a) {
        cpUplift(a);
        a.rm('ap3-cp-r0', 'glow');
        a.show('ap3-cp-f');
        a.add('ap3-cp-r1', 'glow');
        a.later(400, function () { cpGain(a, 1); });
      }, wait: 3200 },
      { line: [19], say: '全員をスコア化します。A は <b>' + money(CP[0].ev) + '</b> となり、オファーのコストが引き留めで得られる見込みを上回ります。', run: function (a) {
        a.rm('ap3-cp-r1', 'glow');
        range(CP_N).forEach(function (i) { cpGain(a, i); });
      }, wait: 2800 },
      { line: [20, 21, 22], say: '期待利益の順に並べて予算を埋めます：<b>' + cpNames(CP_PICK) + '</b>。D はリスクが低いものの、価値が高く引き留めやすい会員でした。', run: function (a) {
        range(CP_N).forEach(function (i) { cpGain(a, i); });
        a.hide('ap3-cp-f');
        cpOrder(a, CP_EVO);
        a.later(500, function () {
          cpPick(a, CP_PICK, 'green');
          a.add(CP_PICK.map(function (i) { return 'ap3-cp-r' + i; }), 'glow');
          a.add(CP_EVO.filter(function (i) { return CP_PICK.indexOf(i) < 0; }).map(function (i) { return 'ap3-cp-r' + i; }), 'dim');
        });
      }, wait: 3200 },
      { line: [23], say: '同じ予算、異なる対象：リスクだけで選ぶと <b>' + money(CP_NV) + '</b>、期待利益で選ぶと <b>' + money(CP_PV) + '</b> の見込みです。', run: function (a) {
        a.show('ap3-cp-c0 ap3-cp-c1');
        a.later(300, function () {
          a.css('ap3-cp-c0b', 'width', pct(CP_NV / CP_PV)); a.set('ap3-cp-c0v', money(CP_NV));
          a.css('ap3-cp-c1b', 'width', '100%'); a.set('ap3-cp-c1v', money(CP_PV));
        });
      }, wait: 3000 },
      { line: [24], say: '予測は証明ではありません。オファーを送らないランダムな<b>対照群</b>を残し、実際に防げた解約を測定します。', run: function (a) {
        a.css('ap3-cp-c0b', 'width', pct(CP_NV / CP_PV)); a.text('ap3-cp-c0v', money(CP_NV));
        a.css('ap3-cp-c1b', 'width', '100%'); a.text('ap3-cp-c1v', money(CP_PV));
        a.show('ap3-cp-ms');
      }, wait: 3200 },
      { line: [16, 17, 21, 22], say: '結果を変えられるところにリテンション費用を使いましょう。', run: function (a) {
        a.show('ap3-cp-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Predictive maintenance ======================= */
  /* PackRight (fictional packaging plant): motor M-7, one vibration reading per day (mm/s). */
  var PM_V = [2.1, 2.0, 2.2, 2.1, 2.0, 2.2, 2.1, 2.3, 2.5, 2.6, 2.9, 3.1, 3.4, 3.6];
  var PM_N = PM_V.length, PM_W = 7;
  var PM_ROLL = range(PM_N - PM_W + 1).map(function (k) { return mean(PM_V.slice(k, k + PM_W)); }); /* ends on day k+6 */
  var PM_BASE = mean(PM_V.slice(0, PM_W));
  var PM_LAST = PM_V.slice(-PM_W), PM_LM = mean(PM_LAST);
  var PM_SLOPE = PM_LAST.reduce(function (s, v, x) { return s + (x - 3) * (v - PM_LM); }, 0) / 28;
  /* stand-in survival model output: P(failed before day d), d = Mon..Sun, and P(fail within 7 days) */
  var PM_BEFORE = [0, 0.01, 0.02, 0.04, 0.06, 0.08, 0.12], PM_P7 = 0.17;
  var PM_PLAN = [3000, 3000, 3000, 3000, 3000, 800, 800], PM_BRK = 20000;
  var PM_DAYS = ['月', '火', '水', '木', '金', '土', '日'];
  var PM_COST = PM_BEFORE.map(function (f, d) { return Math.round(f * PM_BRK + (1 - f) * PM_PLAN[d]); });
  var PM_BEST = 0; PM_COST.forEach(function (c, d) { if (c < PM_COST[PM_BEST]) PM_BEST = d; });
  var PM_TH = PM_PLAN[0] / PM_BRK, PM_RISK = Math.round(PM_P7 * PM_BRK);
  if (PM_ROLL[PM_ROLL.length - 1].toFixed(2) !== '2.91' || PM_BASE.toFixed(2) !== '2.10' || PM_SLOPE.toFixed(2) !== '0.22' ||
    PM_COST.join() !== '3000,3170,3340,3680,4020,2336,3104' || PM_BEST !== 5 || PM_RISK !== 3400 || PM_TH !== 0.15) throw new Error('predictive-maintenance: data');
  var PM_X = function (i) { return 62 + i * 26; };
  var PM_Yv = function (v) { return 176 - (v - 1.8) * 62; };
  var PM_SCALE = 4500;
  var pmDots = ids('ap3-pm-d', PM_N), pmDays = ids('ap3-pm-k', 7);
  var pmTrendPts = [PM_W, PM_N - 1].map(function (i) { return [PM_X(i), PM_Yv(PM_LM + PM_SLOPE * (i - PM_W - 3))]; });
  var pmField = function (k, label) {
    return '<div class="field" id="ap3-pm-f' + k + 'w"><i>' + label + '</i><b id="ap3-pm-f' + k + '">–</b></div>';
  };
  var pmF = {
    0: PM_ROLL[PM_ROLL.length - 1].toFixed(2) + ' mm/s',
    1: '+' + PM_SLOPE.toFixed(2) + ' / 日',
    2: pct0(PM_P7),
    3: money(PM_PLAN[0]).slice(1) + ' / ' + money(PM_BRK).slice(1) + ' = ' + pct0(PM_TH)
  };
  var pmSetF = function (a, ks) { ks.forEach(function (k) { a.text('ap3-pm-f' + k, pmF[k]); }); };
  var pmDayInfo = function (a) {
    range(7).forEach(function (d) { a.text('ap3-pm-k' + d + 'f', pct0(PM_BEFORE[d])); });
  };
  var pmBars = function (a) {
    range(7).forEach(function (d) {
      a.css('ap3-pm-k' + d + 'b', 'height', pct(PM_COST[d] / PM_SCALE));
      a.text('ap3-pm-k' + d + 'v', money(PM_COST[d]));
    });
  };

  S.push({
    level: 'adv', id: 'predictive-maintenance', title: '予知保全', pillar: '運用', file: 'maintenance.py',
    tag: 'センサーの値を<b>故障確率</b>に変換し、<b>期待コスト</b>が最も低い日に修理を予約します。',
    code: [
      'import numpy as np',
      '# motor M-7: vibration in mm/s, once a day',
      'vib = np.array([2.1, 2.0, 2.2, 2.1, 2.0, 2.2,',
      '                2.1, 2.3, 2.5, 2.6, 2.9, 3.1,',
      '                3.4, 3.6])',
      'k = np.ones(7) / 7',
      'mean7 = np.convolve(vib, k, "valid")  # 2.91',
      'trend = np.polyfit(range(7), vib[-7:], 1)[0]',
      '',
      'def fail_model(mean, trend):     # stand-in',
      '    # P(failed before day d), d = Mon..Sun',
      '    before = [0, .01, .02, .04, .06, .08, .12]',
      '    return before, 0.17       # P(within 7 d)',
      '',
      'before, p7 = fail_model(mean7[-1], trend)',
      'PLAN = [3000] * 5 + [800] * 2  # weekend idle',
      'BREAK = 20000                # unplanned stop',
      '',
      'if p7 * BREAK > PLAN[0]:     # 3,400 > 3,000',
      '    cost = [f * BREAK + (1 - f) * c',
      '            for f, c in zip(before, PLAN)]',
      '    day = int(np.argmin(cost))    # 5 = Sat',
      '    print("book repair on day", day)'
    ].join('\n'),
    html: svg(
      wire('ap3-pm-ax', [[44, 184], [424, 184]], 'ap3-axis') +
      wire('ap3-pm-ay', [[44, 184], [44, 36]], 'ap3-axis') +
      wire('ap3-pm-base', [[PM_X(0), PM_Yv(PM_BASE)], [PM_X(PM_N - 1), PM_Yv(PM_BASE)]], 'dashed ap3-base') +
      wire('ap3-pm-roll', PM_ROLL.map(function (v, k) { return [PM_X(k + PM_W - 1), PM_Yv(v)]; }), 'ap3-line blue') +
      wire('ap3-pm-tr', pmTrendPts, 'ap3-line ap3-thick amber', true)
    ) +
      I('ap3-pm-plot', 20, 8, '<span class="region-l">モーター M-7 · 振動 · 14 日間</span>', { w: 414, h: 192, cls: 'region hidden' }) +
      I('ap3-pm-y2', 14, PM_Yv(2) - 8, '2.0', { w: 26, cls: 'ap3-tick ap3-r hidden' }) +
      I('ap3-pm-y3', 14, PM_Yv(3) - 8, '3.0', { w: 26, cls: 'ap3-tick ap3-r hidden' }) +
      I('ap3-pm-x0', PM_X(0) - 20, 186, '1 日目', { w: 40, cls: 'ap3-tick ap3-ctr hidden' }) +
      I('ap3-pm-x1', PM_X(PM_N - 1) - 20, 186, '14 日目', { w: 40, cls: 'ap3-tick ap3-ctr hidden' }) +
      I('ap3-pm-bl', PM_X(9) - 10, PM_Yv(PM_BASE) + 5, '正常 ≈ ' + PM_BASE.toFixed(2), { cls: 'ap3-tick hidden' }) +
      PM_V.map(function (v, i) {
        return I('ap3-pm-d' + i, PM_X(i) - 5, PM_Yv(v) - 5, '', { w: 10, h: 10, cls: 'ap3-dot blue hidden' });
      }).join('') +
      I('ap3-pm-card', 452, 34, '<div class="hd">特徴量 → モデル</div>' +
        pmField(0, '移動平均（7 日）') + pmField(1, '傾向（直近 7 日）') +
        pmField(2, 'P(7 日以内に故障)') + pmField(3, '対応条件 p &gt;'), { w: 318, cls: 'card purple hidden' }) +
      I('ap3-pm-c0', 30, 216, '計画修理 · 平日 <b>' + money(PM_PLAN[0]) + '</b>', { cls: 'chip blue hidden' }) +
      I('ap3-pm-c1', 318, 216, '計画修理 · 週末 <b>' + money(PM_PLAN[5]) + '</b>', { cls: 'chip green hidden' }) +
      I('ap3-pm-c2', 544, 216, '故障 <b>' + money(PM_BRK) + '</b>', { cls: 'chip red hidden' }) +
      range(7).map(function (d) {
        var id = 'ap3-pm-k' + d;
        return I(id, 30 + d * 106, 252, '<b class="ap3-dh">' + PM_DAYS[d] + '</b>' +
          '<span class="ap3-ds">計画 ' + money(PM_PLAN[d]) + '</span>' +
          '<span class="ap3-ds">先に故障 <b id="' + id + 'f">–</b></span>' +
          '<span class="ap3-vbar"><i id="' + id + 'b"></i></span>' +
          '<b class="ap3-dv" id="' + id + 'v">–</b>', { w: 98, h: 138, cls: 'ap3-day ' + (PM_PLAN[d] < PM_PLAN[0] ? 'green' : 'blue') + ' hidden' });
      }).join('') +
      moral('ap3-pm-moral', 398, '壊れる直前に、最も安い日に修理する'),
    steps: [
      { line: [1, 2, 3, 4], say: 'PackRight はモーター M-7 の振動を 1 日 1 回記録しています。最初の 1 週間は正常値の <b>' + PM_BASE.toFixed(2) + ' mm/s</b> 付近にあります。', run: function (a) {
        a.show('ap3-pm-plot ap3-pm-y2 ap3-pm-y3 ap3-pm-x0 ap3-pm-x1');
        a.draw('ap3-pm-ax ap3-pm-ay');
        pmDots.forEach(function (id, i) { a.later(60 * i, function () { a.show(id); }); });
      }, wait: 2800 },
      { line: [5, 6], say: '特徴量 1：<b>7 日移動平均</b>で日々のノイズを平滑化します。値は ' + PM_BASE.toFixed(2) + ' → <b>' + pmF[0] + '</b>。', run: function (a) {
        a.show(pmDots);
        a.draw('ap3-pm-base ap3-pm-roll'); a.show('ap3-pm-bl ap3-pm-card');
        a.later(500, function () { a.set('ap3-pm-f0', pmF[0]); });
      }, wait: 3000 },
      { line: [7], say: '特徴量 2：<b>傾向</b>。直近 7 日間の直線フィットは <b>' + pmF[1] + '</b> で上昇しています。摩耗が加速しています。', run: function (a) {
        pmSetF(a, [0]);
        a.draw('ap3-pm-tr');
        tone(a, pmDots.slice(PM_W), 'amber');
        a.later(500, function () { a.set('ap3-pm-f1', pmF[1]); });
      }, wait: 3000 },
      { line: [9, 10, 11, 12, 14], say: '過去の故障で学習したモデルが、特徴量をリスクに変換します：M-7 が 7 日以内に故障する確率は <b>' + pct0(PM_P7) + '</b> です。', run: function (a) {
        pmSetF(a, [0, 1]);
        a.add('ap3-pm-f2w', 'ap3-hot');
        a.later(400, function () { a.set('ap3-pm-f2', pmF[2]); });
      }, wait: 3000 },
      { line: [15, 16], say: '次にコストです。計画修理の費用は平日なら <b>' + money(PM_PLAN[0]) + '</b>、ラインが止まっている週末ならわずか <b>' + money(PM_PLAN[5]) + '</b> です。故障した場合の費用は <b>' + money(PM_BRK) + '</b>。', run: function (a) {
        pmSetF(a, [0, 1, 2]);
        a.rm('ap3-pm-f2w', 'ap3-hot');
        a.show('ap3-pm-c0 ap3-pm-c1 ap3-pm-c2');
      }, wait: 3200 },
      { line: [18], say: '対応すべきか？ ' + pct0(PM_P7) + ' × ' + money(PM_BRK) + ' = <b>' + money(PM_RISK) + '</b> の予想損失となり、 ' + money(PM_PLAN[0]) +
        ' の修理費を上回ります。損益分岐となるリスクは <b>' + pct0(PM_TH) + '</b>。', run: function (a) {
        pmSetF(a, [0, 1, 2]);
        a.add('ap3-pm-f3w', 'ap3-hot');
        a.later(400, function () { a.set('ap3-pm-f3', pmF[3]); });
      }, wait: 3200 },
      { line: [10, 11, 15], say: 'では、いつ修理するか？待つ日が増えるほど<b>先に故障する</b>確率は高まり、一方で週末なら修理費が安くなります。', run: function (a) {
        pmSetF(a, [0, 1, 2, 3]);
        a.rm('ap3-pm-f3w', 'ap3-hot');
        pmDays.forEach(function (id, d) { a.later(80 * d, function () { a.show(id); }); });
        a.later(400, function () { pmDayInfo(a); });
      }, wait: 3000 },
      { line: [19, 20], say: '各日の期待コスト = P(先に故障) × ' + money(PM_BRK) + ' + 残りの確率 × 計画修理費。金曜日： ' + pct0(PM_BEFORE[4]) + ' × ' +
        money(PM_BRK) + ' + ' + pct0(1 - PM_BEFORE[4]) + ' × ' + money(PM_PLAN[4]) + ' = <b>' + money(PM_COST[4]) + '</b>。', run: function (a) {
        a.show(pmDays); pmDayInfo(a);
        a.later(300, function () { pmBars(a); });
      }, wait: 3400 },
      { line: [21, 22], say: '最安：<b>' + PM_DAYS[PM_BEST] + ' · ' + money(PM_COST[PM_BEST]) + '</b>。今日修理する場合（' + money(PM_COST[0]) +
        '）より安く、 ' + money(PM_BRK) + ' の故障よりはるかに低くなります。', run: function (a) {
        pmBars(a);
        pmDays.forEach(function (id, d) { if (d === PM_BEST) { tone(a, id, 'green'); a.add(id, 'glow'); } else a.add(id, 'dim'); });
      }, wait: 3200 },
      { line: [18, 19, 20, 21], say: '故障を予測し、リスクを金額に換算し、最も安いタイミングで対応しましょう。', run: function (a) {
        a.show('ap3-pm-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Dynamic pricing ======================= */
  /* StayCo (fictional city hotel): past price tests, nightly price → rooms booked. */
  var DP_P = [70, 90, 110, 130, 150], DP_U = [137, 104, 73, 44, 17];
  var DP_PM = mean(DP_P), DP_UM = mean(DP_U);
  var DP_B = DP_P.reduce(function (s, p, k) { return s + (p - DP_PM) * (DP_U[k] - DP_UM); }, 0) /
    DP_P.reduce(function (s, p) { return s + (p - DP_PM) * (p - DP_PM); }, 0);
  var DP_A = DP_UM - DP_B * DP_PM;
  var DP_AE = 300;                                  /* event weekend: demand shifts up */
  var DP_COST = 40, DP_LO = 70, DP_HI = 140, DP_STEP = 0.10, DP_OLD = 100;
  var DP_G = range((DP_HI - DP_LO) / 10 + 1).map(function (k) { return DP_LO + 10 * k; });
  var dpDem = function (p, A) { return Math.round(A + DP_B * p); };
  var dpRev = function (p) { return p * dpDem(p, DP_A); };
  var dpPro = function (p, A) { return (p - DP_COST) * dpDem(p, A); };
  var dpArg = function (f) { var b = 0; DP_G.forEach(function (p, k) { if (f(p) > f(DP_G[b])) b = k; }); return b; };
  var DP_BR = dpArg(dpRev), DP_BP = dpArg(function (p) { return dpPro(p, DP_A); }), DP_BE = dpArg(function (p) { return dpPro(p, DP_AE); });
  var DP_EL = DP_B * DP_G[DP_BP] / dpDem(DP_G[DP_BP], DP_A);
  var dpGuard = function (nw, old) { nw = Math.min(Math.max(nw, DP_LO), DP_HI); return Math.min(Math.max(nw, old * (1 - DP_STEP)), old * (1 + DP_STEP)); };
  var DP_T1 = Math.round(dpGuard(DP_G[DP_BE], DP_OLD)), DP_T2 = Math.round(dpGuard(DP_G[DP_BE], DP_T1));
  var DP_GAIN1 = dpPro(DP_T1, DP_AE) - dpPro(DP_OLD, DP_AE), DP_GAIN2 = dpPro(DP_T2, DP_AE) - dpPro(DP_OLD, DP_AE);
  if (DP_B !== -1.5 || DP_A !== 240 || DP_G[DP_BR] !== 80 || dpRev(80) !== 9600 || DP_G[DP_BP] !== 100 || dpPro(100, DP_A) !== 5400 ||
    DP_EL.toFixed(2) !== '-1.67' || DP_G[DP_BE] !== 120 || DP_T1 !== 110 || DP_T2 !== 120 || DP_GAIN1 !== 450 || DP_GAIN2 !== 600) throw new Error('dynamic-pricing: data');
  var elTxt = '−' + Math.abs(DP_EL).toFixed(2);
  var DP_PX = function (p) { return 60 + (p - 60) * 3.6; };
  var DP_PY = function (u) { return 272 - u * 1.15; };
  var DP_SCALE = 10000;
  var dpRows = ids('ap3-dp-r', DP_G.length);
  var dpIdx = function (p) { return DP_G.indexOf(p); };
  var dpLine = function (A) { return [[DP_PX(60), DP_PY(A + DP_B * 60)], [DP_PX(160), DP_PY(A + DP_B * 160)]]; };
  /* price ladder: mode 'rev' | 'pro' | 'evt' */
  var dpLadder = function (a, mode) {
    var A = mode === 'evt' ? DP_AE : DP_A;
    var best = mode === 'rev' ? DP_BR : mode === 'pro' ? DP_BP : DP_BE;
    a.text('ap3-dp-lh', mode === 'rev' ? '売上' : mode === 'pro' ? '利益' : 'イベント時の利益');
    a.rm(dpRows, 'glow');
    DP_G.forEach(function (p, k) {
      var v = mode === 'rev' ? dpRev(p) : dpPro(p, A);
      a.text('ap3-dp-r' + k + 'u', String(dpDem(p, A)));
      a.css('ap3-dp-r' + k + 'b', 'width', pct(v / DP_SCALE));
      a.text('ap3-dp-r' + k + 'v', money(v));
      tone(a, 'ap3-dp-r' + k, k === best ? (mode === 'rev' ? 'blue' : 'green') : 'gray');
    });
    tone(a, dpRows.map(function (id) { return id + 'b'; }), mode === 'rev' ? 'blue' : mode === 'pro' ? 'green' : 'amber');
    a.add('ap3-dp-r' + best, 'glow');
  };

  S.push({
    level: 'adv', id: 'dynamic-pricing', title: 'ダイナミックプライシング', pillar: '価格設定', file: 'pricing.py',
    tag: '価格に対して需要がどう反応するかを学び、<b>利益</b>を最大化する価格を選び、顧客が信頼できる<b>ガードレール</b>の範囲内に保ちます。',
    code: [
      'import numpy as np',
      '# price tests: nightly price -> rooms booked',
      'price = np.array([70, 90, 110, 130, 150])',
      'rooms = np.array([137, 104, 73, 44, 17])',
      'b, a = np.polyfit(price, rooms, 1) # -1.5, 240',
      'demand = lambda p, a=a: a + b * p',
      '',
      'COST = 40                     # per room night',
      'grid = np.arange(70, 141, 10)  # $70 ... $140',
      'revenue = grid * demand(grid)       # $80 best',
      'profit = (grid - COST) * demand(grid)  # $100',
      'best = grid[np.argmax(profit)]',
      'elastic = b * best / demand(best)    # -1.67',
      '',
      'def guard(new, old, lo=70, hi=140, s=0.10):',
      '    """One price for all guests at a time."""',
      '    new = min(max(new, lo), hi)  # floor, cap',
      '    new = max(new, old * (1 - s))  # max -10%',
      '    return min(new, old * (1 + s))  # max +10%',
      '',
      '# event: demand shifts up (a=300), best $120',
      'event = (grid - COST) * demand(grid, 300)',
      'today = guard(120, old=100)        # $110',
      'tomorrow = guard(120, old=today)   # $120'
    ].join('\n'),
    html: svg(
      wire('ap3-dp-ax', [[52, 276], [428, 276]], 'ap3-axis') +
      wire('ap3-dp-ay', [[52, 276], [52, 26]], 'ap3-axis') +
      wire('ap3-dp-fit', dpLine(DP_A), 'ap3-line blue') +
      wire('ap3-dp-evt', dpLine(DP_AE), 'ap3-line ap3-thick amber')
    ) +
      I('ap3-dp-plot', 20, 8, '<span class="region-l">予約客室数と 1 泊料金</span>', { w: 420, h: 296, cls: 'region hidden' }) +
      [70, 100, 130, 160].map(function (p, k) {
        return I('ap3-dp-x' + k, DP_PX(p) - 22, 280, money(p), { w: 44, cls: 'ap3-tick ap3-ctr hidden' });
      }).join('') +
      DP_P.map(function (p, k) {
        return I('ap3-dp-o' + k, DP_PX(p) - 6, DP_PY(DP_U[k]) - 6, '', { w: 12, h: 12, cls: 'ap3-dot blue hidden' });
      }).join('') +
      I('ap3-dp-mk', DP_PX(DP_G[DP_BP]) - 8, DP_PY(dpDem(DP_G[DP_BP], DP_A)) - 8, '', { w: 16, h: 16, cls: 'ap3-dot ap3-ring green hidden' }) +
      I('ap3-dp-mkl', DP_PX(DP_G[DP_BP]) + 12, DP_PY(dpDem(DP_G[DP_BP], DP_A)) - 2, money(DP_G[DP_BP]) + ' · ' + dpDem(DP_G[DP_BP], DP_A) + ' 室',
        { cls: 'ap3-tick ap3-strong hidden' }) +
      I('ap3-dp-me', DP_PX(DP_G[DP_BE]) - 8, DP_PY(dpDem(DP_G[DP_BE], DP_AE)) - 8, '', { w: 16, h: 16, cls: 'ap3-dot ap3-ring amber hidden' }) +
      I('ap3-dp-eq0', 64, 206, '客室数 = ' + DP_A + ' − ' + Math.abs(DP_B) + ' × 価格', { cls: 'chip blue ap3-sm hidden' }) +
      I('ap3-dp-eq1', 64, 240, 'イベント時：客室数 = ' + DP_AE + ' − ' + Math.abs(DP_B) + ' × 価格', { cls: 'chip amber ap3-sm hidden' }) +
      I('ap3-dp-lh0', 460, 18, '価格 · 客室数 · <b id="ap3-dp-lh">–</b>', { w: 200, cls: 'label hidden' }) +
      DP_G.map(function (p, k) {
        var id = 'ap3-dp-r' + k;
        return I(id, 460, 44 + k * 31, '<b class="ap3-k2">' + money(p) + '</b><span class="ap3-u" id="' + id + 'u">–</span>' +
          '<span class="ap3-bar"><i id="' + id + 'b"></i></span><b class="ap3-n2" id="' + id + 'v">–</b>', { w: 310, h: 28, cls: 'ap3-row gray hidden' });
      }).join('') +
      I('ap3-dp-el', 30, 316, '価格弾力性 · ' + money(DP_G[DP_BP]) + ': −' + Math.abs(DP_B) + ' × ' + DP_G[DP_BP] + ' / ' + dpDem(DP_G[DP_BP], DP_A) + ' = <b>' + elTxt +
        '</b> → 価格を 1% 上げると予約が約 ' + Math.abs(DP_EL).toFixed(2) + '% 減ります。', { w: 740, cls: 'ap3-note purple ap3-center hidden' }) +
      I('ap3-dp-g0', 30, 316, '下限 <b>' + money(DP_LO) + '</b> · 上限 <b>' + money(DP_HI) + '</b>', { cls: 'chip purple hidden' }) +
      I('ap3-dp-g1', 284, 316, '変更幅 ≤ <b>' + pct0(DP_STEP) + '</b> / 日', { cls: 'chip purple hidden' }) +
      I('ap3-dp-g2', 486, 316, '<b>すべての宿泊客</b>に同じ価格', { cls: 'chip purple hidden' }) +
      I('ap3-dp-gr', 30, 354, 'イベント時の最適価格 ' + money(DP_G[DP_BE]) + '、ただしガードレールで許される変更は +' + pct0(DP_STEP) + 'まで：今日 <b>' + money(DP_T1) +
        '</b> → 明日 <b>' + money(DP_T2) + '</b>。', { w: 740, cls: 'ap3-note amber ap3-center hidden' }) +
      I('ap3-dp-val', 30, 316, '固定価格との比較 · ' + money(DP_OLD) + ': <b>+' + money(DP_GAIN1) + '</b>（今日）、<b>+' + money(DP_GAIN2) +
        '</b>（明日、期待利益）。実際の予約と照らし合わせて確認します。', { w: 740, cls: 'ap3-note green ap3-center hidden' }) +
      moral('ap3-dp-moral', 398, '顧客が信頼できるルールの範囲内で、利益を基準に価格を決める'),
    steps: [
      { line: [1, 2, 3], say: 'StayCo は市内のホテルで <b>' + DP_P.length + ' 通りの 1 泊料金</b>を試し、それぞれで予約された客室数を記録しました。', run: function (a) {
        a.show('ap3-dp-plot ap3-dp-x0 ap3-dp-x1 ap3-dp-x2 ap3-dp-x3');
        a.draw('ap3-dp-ax ap3-dp-ay');
        DP_P.forEach(function (p, k) { a.later(150 * k, function () { a.show('ap3-dp-o' + k); }); });
      }, wait: 2800 },
      { line: [4, 5], say: 'テスト結果に<b>需要曲線</b>を当てはめます：客室数 = <b>' + DP_A + ' − ' + Math.abs(DP_B) + ' × 価格</b>。$1 上げるごとに予約が 1.5 件減ります。', run: function (a) {
        a.show(ids('ap3-dp-o', DP_P.length));
        a.draw('ap3-dp-fit');
        a.later(500, function () { a.show('ap3-dp-eq0'); });
      }, wait: 3000 },
      { line: [8, 9], say: '<b>売上</b> = 価格 × 客室数。許容されるすべての価格を試すと、売上が最大になるのは <b>' + money(DP_G[DP_BR]) + '</b> で、売上は ' + money(dpRev(DP_G[DP_BR])) + '。', run: function (a) {
        a.show('ap3-dp-eq0 ap3-dp-lh0');
        dpRows.forEach(function (id, k) { a.later(60 * k, function () { a.show(id); }); });
        a.later(300, function () { dpLadder(a, 'rev'); });
      }, wait: 3000 },
      { line: [7, 10, 11], say: 'しかし、1 室 1 泊ごとに ' + money(DP_COST) + 'のコストがかかります。<b>利益</b> = (価格 − ' + money(DP_COST) + ') × 客室数。利益が最大になるのは、より高い <b>' + money(DP_G[DP_BP]) +
        '</b> で、利益は ' + money(dpPro(DP_G[DP_BP], DP_A)) + '。', run: function (a) {
        a.show(dpRows);
        dpLadder(a, 'pro');
        a.show('ap3-dp-mk ap3-dp-mkl');
      }, wait: 3200 },
      { line: [12], say: '<b>価格弾力性</b> · ' + money(DP_G[DP_BP]) + ' は <b>' + elTxt + '</b>：需要が強く反応するため、大幅な値上げは予約の減少につながります。', run: function (a) {
        a.show('ap3-dp-el');
      }, wait: 3200 },
      { line: [14, 15, 16, 17, 18], say: '<b>ガードレール</b>：下限と上限、1 日あたりの変更は最大 ' + pct0(DP_STEP) + ' まで、そして同じ時点ではすべての宿泊客に同じ価格。', run: function (a) {
        a.hide('ap3-dp-el');
        a.show('ap3-dp-g0 ap3-dp-g1 ap3-dp-g2');
      }, wait: 3200 },
      { line: [20, 21], say: '街で大きなイベントがあります：需要は <b>' + DP_AE + ' − ' + Math.abs(DP_B) + ' × 価格</b> に上方シフトします。最適価格は <b>' + money(DP_G[DP_BE]) + '</b>。', run: function (a) {
        a.draw('ap3-dp-evt');
        a.hide('ap3-dp-mkl');
        a.show('ap3-dp-eq1 ap3-dp-me');
        a.later(500, function () { dpLadder(a, 'evt'); });
      }, wait: 3200 },
      { line: [22, 23], say: '一気に変えると： ' + money(DP_OLD) + ' から ' + money(DP_G[DP_BE]) + ' で +' + pct0(DP_G[DP_BE] / DP_OLD - 1) + '。ガードレールで制限されるため：<b>' + money(DP_T1) + ' （今日）</b>、 ' +
        money(DP_T2) + ' （明日）。', run: function (a) {
        dpLadder(a, 'evt');
        a.show('ap3-dp-gr');
        tone(a, 'ap3-dp-r' + dpIdx(DP_T1), 'amber'); a.add('ap3-dp-r' + dpIdx(DP_T1), 'glow');
      }, wait: 3200 },
      { line: [21, 22, 23], say: '価値を測ります： ' + money(DP_OLD) + 'のまま据え置く場合と比べて、新しい価格は <b>+' + money(DP_GAIN1) + '</b> と <b>+' + money(DP_GAIN2) + '</b> の期待利益を上乗せします。', run: function (a) {
        a.hide('ap3-dp-g0 ap3-dp-g1 ap3-dp-g2');
        a.show('ap3-dp-val');
      }, wait: 3200 },
      { line: [10, 11, 18], say: '予約数や売上ではなく利益を最大化し、顧客の信頼は決して損なわないこと。', run: function (a) {
        a.show('ap3-dp-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'churn-prediction': {
      facts: [
        ['解約モデル', '分類器（多くは勾配ブースティング木）が、利用状況、請求、サポートの特徴量から P(次の期間に離脱) を予測する'],
        ['期待利益', '<code>risk × value × uplift − offer cost</code>。予算が尽きるまで、期待利益が最も大きい顧客から狙う'],
        ['アップリフト', 'オファー<b>によって</b>残留する確率の増分。解約モデルではなく、アップリフトモデルや過去の A/B テストで推定する'],
        ['対照群', 'オファーを送らないランダムな一部。施策群と対照群の解約率の差が本当の効果']
      ],
      pitfalls: [
        'リスクだけで対象を選ぶこと：リスクが最も高い顧客はすでに離脱を決めていることが多く、オファーは無駄になります。',
        'どのみち残留していた「確実な顧客」にオファーを送ること。それは単なる値引きコストです。',
        'データリーク：「解約ページを訪問した」などの特徴量はテストではモデルを優秀に見せますが、手を打つには遅すぎるタイミングで届きます。'
      ],
      uses: [
        '通信やストリーミングのサブスクリプションで、誰に割引や電話をするかを決める。',
        '銀行や保険会社で、競合に乗り換えそうな顧客にフラグを立てる。',
        'SaaS のカスタマーサクセスチームで、今週どのアカウントに連絡するかの優先順位を付ける。'
      ],
      interview: [
        { q: '解約確率が最も高い顧客をそのまま狙わないのはなぜですか？', a: '価値と説得のしやすさが顧客ごとに異なるからです。何をしても離脱する、リスクが高く価値の低い顧客は、マイナスのリターンになります。期待利益 = リスク × 価値 × アップリフト − コストで、お金をかける価値のある顧客を順位付けします。' },
        { q: 'リテンション施策が効果を上げたかどうかは、どう測定しますか？', a: 'ランダムな対照群を残します。施策群と対照群の解約率を比較し、その差に顧客の価値を掛け、オファーのコストを差し引きます。対照群がなければ、施策の効果と、どのみち残留していた顧客とを区別できません。' },
        { q: 'アップリフトモデルとは何ですか？', a: '施策によって生じる結果の変化を予測するモデルです。例えば P(stay | offer) − P(stay | no offer) を予測し、通常は過去のランダム化された施策のデータで学習します。' }
      ]
    },

    'predictive-maintenance': {
      facts: [
        ['特徴量', '直近のウィンドウにおけるセンサー信号の移動平均、傾向（傾き）、分散、周波数ピーク'],
        ['ターゲット', 'P(N 日以内に故障)、または生存モデルや回帰モデルによる残存耐用期間（RUL）'],
        ['対応のしきい値', '<code>p × breakdown cost &gt; planned cost</code> のときに修理する。この例では 3,000 / 20,000 = 15%'],
        ['スケジューリング', '日 d の期待コスト = P(先に故障) × 故障費 + (1 − P) × 計画修理費。最小の日を選ぶ']
      ],
      pitfalls: [
        '学習に使える故障が少なすぎること：故障はまれなため、モデルには慎重なラベル付け、クラスの重み付け、または物理ベースのルールが必要です。',
        '誤報のコストを無視すること：不要な修理のたびにラインが止まり、アラートへの信頼も損なわれます。',
        'センサーのドリフトや交換したセンサーが摩耗のように見えることがあります。傾向を信頼する前にデータ品質を確認しましょう。'
      ],
      uses: [
        '振動・温度センサーでモーター、ポンプ、コンベアを監視する工場。',
        '定期的な運休時間に合わせて部品交換を計画する航空会社や鉄道会社。',
        'タービンや変圧器のメンテナンスを計画する風力発電所や電力会社。'
      ],
      interview: [
        { q: '生の日次の値ではなく、移動平均と傾向を使うのはなぜですか？', a: '単一の値はノイズが多いからです。移動平均は水準を、傾向は変化の速さを示し、両方を合わせることで通常のノイズと着実な摩耗を区別できます。' },
        { q: 'メンテナンスの時期はどう決めますか？', a: '候補となる各日について、期待コスト = その日より前に機械が故障する確率 × 故障費 + 残りの確率 × その日の計画修理費 を計算します。作業員と部品の手配状況を考慮しつつ、期待コストが最も低い日を選びます。' },
        { q: 'システムが価値を生んでいることをどう示しますか？', a: '導入前後で計画外の停止時間、修理費、誤報を追跡します。理想的には、同じ期間にシステムを使う機械と使わない類似の機械を比較します。' }
      ]
    },

    'dynamic-pricing': {
      facts: [
        ['需要曲線', '価格の関数としての販売数。価格テストや過去データから当てはめる。この例では 客室数 = 240 − 1.5 × 価格'],
        ['利益のピーク', '線形需要 <code>a − b·p</code> と単位コスト c の場合、利益は <code>(a/b + c) / 2</code> で最大になる：(160 + 40) / 2 = $100'],
        ['弾力性', '<code>(dQ/dP) × P / Q</code>。|e| &gt; 1 なら弾力的。売上は e = −1 で最大になる（この例では $80）'],
        ['ガードレール', '価格の下限と上限、1 日あたりの変更幅の制限、同じ時点では全員に同じ価格']
      ],
      pitfalls: [
        '一度もテストしていない価格で需要を当てはめること：曲線が信頼できるのは、データがある範囲の中だけです。',
        '相関と因果を混同すること：価格は需要がすでに高いときに上げられることが多く、高い価格が人気であるかのように見えます。',
        'センシティブな属性に基づく個別価格や極端な変動は信頼を損ない、消費者保護のルールに違反するおそれがあります。'
      ],
      uses: [
        '日付、需要、残りの在庫に応じて料金を調整するホテルや航空会社。',
        '需要の急増に反応しつつ、緊急時には上限を設ける配車サービスやイベントチケット販売。',
        '動きの遅い在庫の価格帯や値下げをテストするオンライン小売業者。'
      ],
      interview: [
        { q: '売上を最大化する価格と利益を最大化する価格が異なりうるのはなぜですか？', a: '売上は 1 単位ごとのコストを無視するからです。1 単位ごとにコストがかかる場合、高い価格で少し少なく売るほうが利益は大きくなることがあるため、利益のピークは売上のピークより高い価格に位置します。' },
        { q: '需要曲線を安全に推定するにはどうしますか？', a: '管理された価格テスト（時間帯、地域、商品ごとにランダム化）を行い、季節や曜日などの統制変数を加えて販売数と価格のモデルを当てはめ、テストした価格範囲の中でだけ信頼します。' },
        { q: '自動価格設定システムにはどんなガードレールを設けますか？', a: '最低価格と最高価格、1 日あたりの価格変動の上限、同じ時点では全顧客に同じ価格、センシティブな属性を使わないこと、大きな変更に対する人によるレビュー、そして停止スイッチ付きの監視です。' }
      ]
    }
  });
})();
