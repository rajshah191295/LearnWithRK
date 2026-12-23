/* Cloud Cost & FinOps track — advanced lessons (level 'adv'): forecasting spend against a budget,
 * cost anomaly alerts, and the cost of AI workloads. Fictional company: Brightcart. All prices are
 * fictional "example prices". Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below and checked (throws if it drifts);
 * every step sets its end state, so fast-forward lands on the same picture as playback.
 * Every class and element id is prefixed fno-b- (CSS: advanced.css; shared by realworld.js too). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'fno-b-';
  /* 'a b c' -> ['fno-b-a', 'fno-b-b', 'fno-b-c'] (ids are always built from fixed keys) */
  var q = function (s) { return (Array.isArray(s) ? s : String(s).trim().split(/\s+/)).map(function (x) { return P + x; }); };
  var hid = function (k) { return ' id="' + P + k + '"'; };
  var must = function (ok, what) { if (!ok) throw new Error('finops advanced: ' + what); };
  var sum = function (xs) { return xs.reduce(function (t, v) { return t + v; }, 0); };
  var mean = function (xs) { return sum(xs) / xs.length; };
  var sd = function (xs) {
    var m = mean(xs);
    return Math.sqrt(sum(xs.map(function (v) { return (v - m) * (v - m); })) / (xs.length - 1));
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var money = function (v, d) {
    var s = Math.abs(v).toFixed(d || 0), parts = s.split('.');
    return (v < 0 ? '−' : '') + '$' + fmt(parts[0]) + (parts[1] ? '.' + parts[1] : '');
  };
  var sgn = function (v, d) { return (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(d === undefined ? 1 : d); };
  var pc = function (v, d) { return (100 * v).toFixed(d === undefined ? 1 : d) + '%'; };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var kv = function (label, k, v) {
    return '<div class="fno-b-kv"><i>' + label + '</i><b' + hid(k) + '>' + (v === undefined ? '–' : v) + '</b></div>';
  };

  var S = [];

  /* ======================= 1. Forecasting spend & budgets ======================= */
  var FC_C = [905, 890, 930, 945, 920, 960, 955, 970, 985, 960,
    1005, 990, 1020, 1010, 1035, 1050, 1025, 1060, 1075, 1066];
  var FC_B = 30000, FC_D = 30, FC_N = FC_C.length, FC_LEFT = FC_D - FC_N;
  var FC_SP = sum(FC_C);
  var FC_NAIVE = mean(FC_C) * FC_D;
  var FC_A7 = mean(FC_C.slice(-7));
  var FC_MA = FC_SP + FC_A7 * FC_LEFT;
  var fcX = range(FC_N).map(function (k) { return k + 1; }), fcXm = mean(fcX), fcYm = mean(FC_C);
  var FC_SLOPE = sum(fcX.map(function (x, k) { return (x - fcXm) * (FC_C[k] - fcYm); })) /
    sum(fcX.map(function (x) { return (x - fcXm) * (x - fcXm); }));
  var FC_ICPT = fcYm - FC_SLOPE * fcXm;
  var fcTrendDay = function (d) { return FC_ICPT + FC_SLOPE * d; };
  var FC_TR = FC_SP + sum(range(FC_LEFT).map(function (k) { return fcTrendDay(FC_N + 1 + k); }));
  var FC_F = [FC_NAIVE, FC_MA, FC_TR];
  var FC_ALERT = 0;                              /* first day the 7-day-average forecast passes the budget */
  for (var fd = 7; fd <= FC_N && !FC_ALERT; fd++) {
    var fs = FC_C.slice(0, fd);
    if (sum(fs) + mean(fs.slice(-7)) * (FC_D - fd) > FC_B) FC_ALERT = fd;
  }
  must(FC_SP === 19756 && Math.round(FC_NAIVE) === 29634 && Math.round(FC_MA) === 30215 && Math.round(FC_TR) === 30987 &&
    FC_SLOPE.toFixed(2) === '9.02' && FC_A7.toFixed(1) === '1045.9' && FC_ALERT === 19, 'forecast data');
  var FC_TONE = ['green', 'amber', 'red'];
  var FC_NAME = ['単純', '7 日平均', 'トレンド'];
  /* chart geometry */
  var FC_BASE = 284, FC_K = 0.17;
  var fcBx = function (d) { return 40 + (d - 1) * 16; };
  var fcH = function (v) { return Math.round(v * FC_K); };
  var fcMid = function (d) { return fcBx(d) + 6; };
  var fcPath = function (pts) { return pts.map(function (p, k) { return (k ? 'L' : 'M') + p[0] + ',' + p[1]; }).join(' '); };
  var FC_MA_PATH = fcPath(range(FC_N - 6).map(function (k) {
    var d = k + 7; return [fcMid(d), FC_BASE - FC_C.slice(d - 7, d).reduce(function (t, v) { return t + v; }, 0) / 7 * FC_K];
  }).map(function (p) { return [p[0], Math.round(p[1] * 10) / 10]; }));
  var FC_TR_PATH = fcPath([[fcMid(1), Math.round(FC_BASE - fcTrendDay(1) * FC_K)], [fcMid(FC_D), Math.round(FC_BASE - fcTrendDay(FC_D) * FC_K)]]);
  var fcBars = range(FC_N).map(function (k) { return 'fa' + (k + 1); });
  var fcFut = range(FC_LEFT).map(function (k) { return 'ff' + (FC_N + 1 + k); });
  var fcFuture = function (a, m) {               /* forecast bars for method m (0 naive, 1 ma, 2 trend) */
    a.show(q(fcFut));
    range(FC_LEFT).forEach(function (k) {
      var d = FC_N + 1 + k, v = m === 0 ? mean(FC_C) : m === 1 ? FC_A7 : fcTrendDay(d), h = fcH(v);
      a.move(P + 'ff' + d, fcBx(d), FC_BASE - h); a.css(P + 'ff' + d, 'height', h + 'px');
    });
    tone(a, q(fcFut), FC_TONE[m]);
  };
  var FC_SCALE = 1.15 * FC_B;
  var fcBurn = function (a, f) {                 /* burn bar: spent + forecast rest */
    a.css(P + 'bs', 'width', pc(FC_SP / FC_SCALE, 2));
    a.css(P + 'bf', 'left', pc(FC_SP / FC_SCALE, 2));
    a.css(P + 'bf', 'width', f ? pc((f - FC_SP) / FC_SCALE, 2) : '0%');
  };

  S.push({
    level: 'adv', id: 'spend-forecast', title: '支出の予測と予算', pillar: '予測', file: 'forecast.py',
    tag: '6 月の 20 日目で、予算の 3 分の 2 を使ってしまいました。<b>月末</b>の支出を 3 つの方法で予測し、使った額だけでなく<b>予測</b>に対してアラートを出します。',
    code: [
      'from statistics import mean',
      'from statistics import linear_regression',
      '',
      'BUDGET, DAYS = 30_000, 30    # June',
      'cost = [905, 890, 930, 945, 920,',
      '        960, 955, 970, 985, 960,',
      '        1005, 990, 1020, 1010, 1035,',
      '        1050, 1025, 1060, 1075, 1066]',
      'spent = sum(cost)            # 19756',
      'left = DAYS - len(cost)      # 10 days',
      '',
      '# 1 naive: average day so far',
      'naive = mean(cost) * DAYS    # 29634',
      '# 2 recent rate: 7-day moving average',
      'avg7 = mean(cost[-7:])       # 1045.9',
      'f_ma = spent + avg7 * left   # 30215',
      '# 3 straight-line trend',
      'x = range(1, len(cost) + 1)',
      'b, a = linear_regression(x, cost)',
      'f_tr = spent + sum(a + b * d',
      '           for d in range(21, DAYS + 1))',
      'print(round(f_tr))           # 30987',
      '',
      'if f_ma > BUDGET:            # from day 19',
      '    alert("June forecast over budget")'
    ].join('\n'),
    html: svg(
      wire(P + 'gx', 'M34,' + FC_BASE + ' L524,' + FC_BASE, { cls: 'fno-b-axis', marker: 'none' }) +
      wire(P + 'gp', 'M34,' + (FC_BASE - fcH(FC_B / FC_D)) + ' L524,' + (FC_BASE - fcH(FC_B / FC_D)), { cls: 'fno-b-pace', marker: 'none' }) +
      wire(P + 'lma', FC_MA_PATH, { cls: 'fno-b-line amber', marker: 'none' }) +
      wire(P + 'ltr', FC_TR_PATH, { cls: 'fno-b-line red fno-b-dash', marker: 'none' })
    ) +
      I(P + 'fh', 20, 12, 'Brightcart · 6 月 · 日次のクラウド支出 · 予算 <b>' + money(FC_B) + '</b>', { cls: 'label hidden' }) +
      I(P + 'fpl', 40, FC_BASE - fcH(FC_B / FC_D) - 20, '予算ペース ' + money(FC_B / FC_D) + '/日', { cls: 'fno-b-tiny hidden' }) +
      FC_C.map(function (v, k) {
        var d = k + 1;
        return I(P + 'fa' + d, fcBx(d), FC_BASE - fcH(v), '', { w: 12, h: fcH(v), cls: 'fno-b-bar blue hidden' });
      }).join('') +
      range(FC_LEFT).map(function (k) {
        var d = FC_N + 1 + k, h = fcH(mean(FC_C));
        return I(P + 'ff' + d, fcBx(d), FC_BASE - h, '', { w: 12, h: h, cls: 'fno-b-bar fno-b-fut green hidden' });
      }).join('') +
      I(P + 'fx1', fcBx(1) - 4, FC_BASE + 6, '1 日目', { cls: 'fno-b-tiny hidden' }) +
      I(P + 'fx20', fcBx(20) - 12, FC_BASE + 6, '20 日目 · 今日', { cls: 'fno-b-tiny hidden' }) +
      I(P + 'fx30', fcBx(30) - 18, FC_BASE + 6, '30 日目', { cls: 'fno-b-tiny hidden' }) +
      I(P + 'fmal', 300, 72, '7 日間平均', { cls: 'fno-b-tiny amber hidden' }) +
      I(P + 'ftrl', 420, 54, 'トレンド +' + money(FC_SLOPE, 2) + '/日', { cls: 'fno-b-tiny red hidden' }) +
      I(P + 'so', 548, 36, '<div class="hd">30 日中 20 日目</div>' +
        kv('支出済み', 'so0', money(FC_SP)) +
        kv('予算の消化率', 'so1', pc(FC_SP / FC_B)) +
        kv('月の経過率', 'so2', pc(FC_N / FC_D)), { w: 232, cls: 'card blue hidden' }) +
      I(P + 'ft', 548, 158, '<div class="hd">月末の予測</div>' +
        range(3).map(function (m) {
          return '<div class="fno-b-fr ' + FC_TONE[m] + ' hidden"' + hid('fr' + m) + '><i>' + FC_NAME[m] + '</i>' +
            '<b>' + money(FC_F[m]) + '</b><em>' + pc(FC_F[m] / FC_B) + '</em></div>';
        }).join(''), { w: 232, cls: 'card gray hidden' }) +
      I(P + 'burn', 20, 322, '<span class="fno-b-bl">6 月と予算</span><span class="fno-b-track">' +
        '<i class="fno-b-fs"' + hid('bs') + '></i><i class="fno-b-ff"' + hid('bf') + '></i>' +
        '<s class="fno-b-mk" style="left:' + pc(FC_B / FC_SCALE, 2) + '"><u>予算</u></s></span>' +
        '<b class="fno-b-bv"' + hid('bv') + '>–</b>', { w: 760, h: 30, cls: 'fno-b-prow blue hidden' }) +
      I(P + 'fal', 20, 362, '–', { w: 760, cls: 'fno-b-note amber fno-b-center hidden' }) +
      moral('fm', 398, 'まだ手を打てるうちに、予測に対してアラートを出す'),
    steps: [
      { line: [3, 4, 5, 6, 7], say: 'Brightcart は 6 月の 20 日間を終えました。今月のクラウド予算は <b>' + money(FC_B) + '</b> です。収まるでしょうか？', run: function (a) {
        a.show(q('fh fx1 fx20 fx30'));
        a.draw(q('gx'));
        a.show(q(fcBars));
      }, wait: 2600 },
      { line: [8, 9], say: '支出済み <b>' + money(FC_SP) + '</b> — ' + pc(FC_SP / FC_B) + ' （予算比）。月は ' + pc(FC_N / FC_D) + ' が経過しています。一見、問題<b>なさそう</b>です。', run: function (a) {
        a.show(q('so burn fpl'));
        a.draw(q('gp'));
        a.later(300, function () { fcBurn(a, 0); a.set(P + 'bv', money(FC_SP)); });
      }, wait: 2800 },
      { line: [11, 12], say: '<b>単純</b>予測：ここまでの 1 日平均 × 30 = <b>' + money(FC_NAIVE) + '</b>。予算内ですが、支出が<b>増加</b>していることを無視しています。', run: function (a) {
        a.show(q('ft fr0'));
        fcFuture(a, 0);
        fcBurn(a, FC_NAIVE); a.set(P + 'bv', money(FC_NAIVE));
      }, wait: 3000 },
      { line: [13, 14, 15], say: '<b>直近のペース</b>を使います：直近 7 日間の平均は <b>' + money(FC_A7, 0) + '/日</b>。支出済み + 10 × この値 = <b>' + money(FC_MA) + '</b> で、わずかに超過します。', run: function (a) {
        a.draw(q('lma')); a.show(q('fmal fr1'));
        fcFuture(a, 1);
        fcBurn(a, FC_MA); a.set(P + 'bv', money(FC_MA));
      }, wait: 3000 },
      { line: [16, 17, 18, 19, 20, 21], say: '<b>直線トレンド</b>によると、支出は 1 日あたり約 <b>' + money(FC_SLOPE, 2) + '</b> ずつ増えています。そのため残り 10 日はさらに大きく、<b>' + money(FC_TR) + '</b>.', run: function (a) {
        a.draw(q('ltr')); a.show(q('ftrl fr2'));
        fcFuture(a, 2);
        fcBurn(a, FC_TR); a.set(P + 'bv', money(FC_TR));
      }, wait: 3200 },
      { line: [12, 15, 21], say: '3 つの手法、3 つの答え：<b>' + money(FC_NAIVE) + ' – ' + money(FC_TR) + '</b>。<b>範囲</b>で報告し、どの手法を信頼するかを伝えます。', run: function (a) {
        a.add(q('fr1'), 'glow');
        a.show(q('fal'));
        a.set(P + 'fal', '予測の範囲 <b>' + money(FC_NAIVE) + ' – ' + money(FC_TR) + '</b> · ' + pc(FC_NAIVE / FC_B) + ' – ' + pc(FC_TR / FC_B) + ' （予算比）');
      }, wait: 3000 },
      { line: [23, 24], say: '7 日間平均の予測が初めて予算を超えたのは <b>月初から ' + FC_ALERT + '</b> 日目です。予測に対してアラートを出せば、対応までに <b>' + (FC_D - FC_ALERT) + ' 日</b>の猶予があります。実際の支出に対するアラートは、お金を使った後に届きます。', run: function (a) {
        a.rm(q('fr1'), 'glow');
        a.show(q('fal'));
        tone(a, q('fal'), 'red');
        a.set(P + 'fal', '⚑ 予測アラートの発報日：<b>第 ' + FC_ALERT + '</b> → ' + (FC_D - FC_ALERT) + ' 日で原因を突き止めるか、新しい予算に合意する');
      }, wait: 3200 },
      { line: [16, 17, 18], say: '単純な手法で十分なことも多くあります。<b>過去の月</b>で検証し、誤差が最も小さい手法を使い、毎週予測し直します。', run: function (a) {
        tone(a, q('so'), 'green');
      }, wait: 3000 },
      { line: [23, 24], say: '予算は計画であり、予測は早期警報です。', run: function (a) {
        a.show(q('fm'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Cost anomaly alerts ======================= */
  var AN_SVC = ['total', 'compute', 'database', 'egress', 'logs'];
  var AN_H = {
    compute: [880, 1010, 940, 820, 1060, 900, 990, 870, 1040, 950, 830, 1000, 920, 1050],
    database: [400, 410, 395, 405, 415, 400, 390, 410, 405, 400, 395, 410, 405, 400],
    egress: [40, 44, 38, 42, 41, 39, 43, 40, 37, 42, 44, 39, 41, 40],
    logs: [6.0, 6.2, 5.8, 6.1, 5.9, 6.0, 6.3, 5.7, 6.0, 6.1, 5.9, 6.2, 6.0, 5.8]
  };
  var AN_T = { compute: 880, database: 410, egress: 186, logs: 9.5 };
  AN_H.total = range(14).map(function (k) { return AN_H.compute[k] + AN_H.database[k] + AN_H.egress[k] + AN_H.logs[k]; });
  AN_T.total = AN_T.compute + AN_T.database + AN_T.egress + AN_T.logs;
  var AN = AN_SVC.map(function (s) {
    var m = mean(AN_H[s]), d = sd(AN_H[s]);
    return { m: m, sd: d, z: (AN_T[s] - m) / d, extra: AN_T[s] - m };
  });
  var AN_ZMAX = 3, AN_USD = 50, AN_LATE = 20;
  var AN_FLAG = AN.map(function (r) { return r.z > AN_ZMAX && r.extra > AN_USD; });
  must(AN_T.total === 1485.5 && AN[0].z.toFixed(1) === '1.1' && AN[1].z.toFixed(1) === '-0.8' && AN[2].z.toFixed(1) === '1.0' &&
    AN[3].z.toFixed(1) === '68.3' && AN[4].z.toFixed(1) === '20.5' && Math.round(AN[3].extra) === 145 &&
    Math.round(AN[4].extra) === 4 && Math.round(AN[1].extra) === -67 && AN_FLAG.join() === 'false,false,false,true,false', 'anomaly data');
  var AN_LOSS = Math.round(AN[3].extra) * AN_LATE;
  var AN_Y = function (i) { return 64 + i * 46; };
  var anDec = function (v) { return v < 10 ? 1 : 0; };
  var anRow = function (s, i) {
    var h = AN_H[s].concat([AN_T[s]]), mx = Math.max.apply(null, h), mn = Math.min.apply(null, h);
    var spark = h.map(function (v, k) {
      return '<i class="' + (k === 14 ? 'fno-b-today hidden' : '') + '"' + (k === 14 ? hid('st' + i) : '') +
        ' style="height:' + Math.round(4 + 24 * (v - mn) / (mx - mn)) + 'px"></i>';
    }).join('');
    return I(P + 'ar' + i, 20, AN_Y(i),
      '<b class="fno-b-an">' + s + '</b><span class="fno-b-spark">' + spark + '</span>' +
      '<span class="fno-b-c"' + hid('am' + i) + '>' + money(AN[i].m, anDec(AN[i].m)) + '</span>' +
      '<span class="fno-b-c"' + hid('as' + i) + '>' + (AN[i].sd < 1 ? AN[i].sd.toFixed(2) : AN[i].sd.toFixed(1)) + '</span>' +
      '<span class="fno-b-c"' + hid('at' + i) + '>–</span>' +
      '<span class="fno-b-c fno-b-z"' + hid('az' + i) + '>–</span>' +
      '<span class="fno-b-c"' + hid('ae' + i) + '>–</span>' +
      '<span class="fno-b-v"' + hid('av' + i) + '>–</span>', { w: 760, h: 38, cls: 'fno-b-arow ' + (i ? 'blue' : 'purple') + ' hidden' });
  };
  var anRows = range(5).map(function (i) { return 'ar' + i; });
  var anToday = function (a, i) {
    a.show(q('st' + i));
    a.set(P + 'at' + i, money(AN_T[AN_SVC[i]], anDec(AN_T[AN_SVC[i]])));
  };
  var anZ = function (a, i) {
    a.set(P + 'az' + i, AN[i].z < 0 ? '−' + Math.abs(AN[i].z).toFixed(1) : AN[i].z.toFixed(1));
    a.set(P + 'ae' + i, (AN[i].extra < 0 ? '−$' : '+$') + Math.abs(Math.round(AN[i].extra)));
  };
  var anVerdict = function (a, i, text, t) { a.set(P + 'av' + i, text); tone(a, q('ar' + i), t); };

  S.push({
    level: 'adv', id: 'cost-anomalies', title: 'コスト異常のアラート', pillar: '異常', file: 'cost_alerts.py',
    tag: '合計だけでなく<b>サービス</b>ごとに、<b>z スコア</b>と<b>金額の下限</b>で確認し、アラートはそのサービスを持つチームに送ります。',
    code: [
      'from statistics import mean, stdev',
      '# last 14 days of spend, $/day',
      'hist = daily_costs(days=14)  # stand-in',
      '# compute  mean 947  sd 80.3',
      '# database mean 403  sd 7.0',
      '# egress   mean 40.7 sd 2.1',
      '# logs     mean 6.0  sd 0.17',
      'today = {"compute": 880, "database": 410,',
      '         "egress": 186, "logs": 9.5}',
      '',
      'def zscore(h, x):',
      '    return (x - mean(h)) / stdev(h)',
      '',
      'total = [sum(v) for v in',
      '         zip(*hist.values())]',
      't = sum(today.values())      # 1485.5',
      'print(zscore(total, t))      # 1.1 calm',
      '',
      'Z_MAX, MIN_USD = 3, 50       # both rules',
      'for svc, h in hist.items():',
      '    x = today[svc]',
      '    z = zscore(h, x)',
      '    extra = x - mean(h)      # $/day',
      '    if z > Z_MAX and extra > MIN_USD:',
      '        alert(svc, owner(svc), extra)'
    ].join('\n'),
    html: svg() +
      I(P + 'ahd', 20, 34, '<b class="fno-b-an">サービス</b><span class="fno-b-spark fno-b-sl">直近 14 日 · 今日</span>' +
        '<span class="fno-b-c">平均</span><span class="fno-b-c">sd</span><span class="fno-b-c">今日</span>' +
        '<span class="fno-b-c">z</span><span class="fno-b-c">追加額/日</span><span class="fno-b-v">判定</span>',
        { w: 760, h: 24, cls: 'fno-b-arow fno-b-head hidden' }) +
      I(P + 'atl', 20, 8, 'Brightcart · サービス別の日次支出（例示データ）', { cls: 'label hidden' }) +
      AN_SVC.map(anRow).join('') +
      I(P + 'rule', 20, 296, '<div class="hd">アラートルール</div>' +
        '<div class="fno-b-eq">z = (today − mean) / sd  &gt; ' + AN_ZMAX + '</div>' +
        '<div class="fno-b-eq"><b>かつ</b> 追加額 &gt; $' + AN_USD + ' / 日</div>', { w: 300, cls: 'card amber hidden' }) +
      I(P + 'own', 340, 296, '<div class="hd">⚑ アラート → 持ち主</div>' +
        kv('サービス', 'ow0', 'egress') + kv('持ち主（タグ）', 'ow1', 'team data') +
        kv('追加支出', 'ow2', '+$' + Math.round(AN[3].extra) + '/日'), { w: 200, cls: 'card red hidden' }) +
      I(P + 'late', 560, 296, '<div class="hd">発見が遅れたときのコスト</div>' +
        '<div class="fno-b-lr"><i>今日アラート</i><span class="fno-b-lb"><u' + hid('lb0') + '></u></span><b>' + money(Math.round(AN[3].extra)) + '</b></div>' +
        '<div class="fno-b-lr"><i>月末の請求書</i><span class="fno-b-lb"><u' + hid('lb1') + '></u></span><b>' + money(AN_LOSS) + '</b></div>',
        { w: 220, cls: 'card purple hidden' }) +
      moral('am', 398, 'サービスごとに、z スコアと金額の下限で判定し、持ち主に送る'),
    steps: [
      { line: [1, 2, 3, 4, 5, 6], say: 'サービスごとの 14 日分の支出と、<b>合計</b>です。（異常検知トラックでは移動平均のバンド全般を扱いました。ここではコストのアラートを作ります。）', run: function (a) {
        a.show(q(['atl', 'ahd'].concat(anRows)));
      }, wait: 2600 },
      { line: [7, 8], say: '今日の数値が届きました（オレンジの棒）。egress が約 $40 から <b>$186</b> に跳ね上がりました。誰か気づくでしょうか？', run: function (a) {
        range(5).forEach(function (i) { anToday(a, i); });
      }, wait: 2800 },
      { line: [10, 11, 13, 14, 15, 16], say: 'まず合計を確認します：z = (' + money(AN_T.total, 1) + ' − ' + money(AN[0].m, 0) + ') / ' + AN[0].sd.toFixed(0) +
        ' = <b>' + AN[0].z.toFixed(1) + '</b>。平穏に見えます。今日は compute が ' + money(-AN[1].extra, 0) + ' 少なく、急増を隠していました。', run: function (a) {
        anZ(a, 0); anVerdict(a, 0, '平穏', 'green');
      }, wait: 3200 },
      { line: [18, 19, 20, 21], say: '次に各サービスを<b>それ自身</b>の履歴と比べます。egress：z = <b>' + AN[3].z.toFixed(1) + '</b>。logs：z = <b>' + AN[4].z.toFixed(1) + '</b>.', run: function (a) {
        range(4).forEach(function (k) { anZ(a, k + 1); });
        anVerdict(a, 1, '正常', 'green'); anVerdict(a, 2, '正常', 'green');
        anVerdict(a, 3, 'z &gt; 3', 'red'); anVerdict(a, 4, 'z &gt; 3', 'red');
      }, wait: 3000 },
      { line: [18, 22, 23], say: 'logs は小さなサービスです：sd は $' + AN[4].sd.toFixed(2) + 'しかないため、<b>+$' + Math.round(AN[4].extra) + '</b> の揺れでも非常に大きく見えます。<b>$' + AN_USD + '/日の金額下限</b>を設ければ、アラートは出ません。', run: function (a) {
        a.show(q('rule'));
        anVerdict(a, 4, '小さすぎる', 'gray');
        a.add(q('ar4'), 'dim');
      }, wait: 3200 },
      { line: [23, 24], say: 'egress は両方のルールを満たします：<b>+$' + Math.round(AN[3].extra) + '/日</b>。アラートは共有の受信箱ではなく、タグから分かる<b>持ち主</b>（team data）に送られます。', run: function (a) {
        anVerdict(a, 3, '⚑ アラート', 'red');
        a.add(q('ar3'), 'glow');
        a.later(400, function () { a.show(q('own')); });
      }, wait: 3200 },
      { line: [22], say: 'なぜ急ぐのでしょうか？今日気づけば、急増のコストは <b>' + money(Math.round(AN[3].extra)) + '</b> で済みます。請求書で ' + AN_LATE + ' 日後に気づくと <b>' + money(AN_LOSS) + '</b>.', run: function (a) {
        a.show(q('late'));
        a.later(300, function () {
          a.css(P + 'lb0', 'width', pc(1 / AN_LATE, 0));
          a.css(P + 'lb1', 'width', '100%');
        });
      }, wait: 3200 },
      { line: [18], say: 'ルールを調整します：誤報が多すぎると、人はチャンネルをミュートします。アラートのうち何件が<b>本物</b>だったかを追跡し、計画済みの変更はチームが印を付けられるようにします。', run: function (a) {
        a.rm(q('ar3'), 'glow');
      }, wait: 3000 },
      { line: [21, 22, 23, 24], say: 'すべてのサービスを見張り、小銭は無視し、正しい持ち主を起こす。', run: function (a) {
        a.show(q('am'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. The cost of AI workloads ======================= */
  var AI = { inPM: 3.00, outPM: 15.00, gpuHr: 4.00, ops: 4000, req: 40000, tin: 1500, tout: 300, cap: 2000, gpus: 2, days: 30 };
  var aiPer = function (tout) { return (AI.tin * AI.inPM + tout * AI.outPM) / 1e6; };
  var aiApi = function (n, tout) { return n * AI.days * aiPer(tout === undefined ? AI.tout : tout); };
  var AI_GPU = AI.gpus * AI.gpuHr * 24 * AI.days;
  var AI_SELF = AI_GPU + AI.ops;
  var AI_UTIL = AI.req / (AI.gpus * AI.cap * 24);
  var AI_EVEN = AI_SELF / aiApi(1);
  var AI_SHORT = 200, AI_EVEN2 = AI_SELF / aiApi(1, AI_SHORT);
  var AI_HALF = AI.req / 2;
  must(aiPer(AI.tout).toFixed(4) === '0.0090' && Math.round(aiApi(AI.req)) === 10800 && AI_GPU === 5760 && AI_SELF === 9760 &&
    AI_UTIL.toFixed(2) === '0.42' && Math.round(AI_EVEN) === 36148 && Math.round(aiApi(AI.req, AI_SHORT)) === 9000 &&
    Math.round(AI_EVEN2) === 43378 && Math.round(aiApi(AI_HALF)) === 5400, 'ai cost data');
  var AI_CAPDAY = AI.gpus * AI.cap * 24;
  /* chart: x 0..80k req/day over 456..762, y $0..$22k over 262..52 */
  var aiX = function (n) { return Math.round(456 + n / 80000 * 306); };
  var aiY = function (v) { return Math.round(262 - v / 22000 * 210); };
  var aiMark = function (a, n) {
    a.show(q('mk mkl'));
    a.move(P + 'mk', aiX(n) - 1, 52); a.move(P + 'mkl', aiX(n) - 60, 268);
    a.text(P + 'mkl', fmt(n) + ' リクエスト/日');
  };

  S.push({
    level: 'adv', id: 'ai-workload-cost', title: 'AI ワークロードのコスト', pillar: 'AI のコスト', file: 'ai_cost.py',
    tag: 'AI 機能の価格を<b>単位コスト</b>として捉えます：トークン単位の API（変動費）か、時間単位で借りる GPU（固定費）か。そのうえで<b>損益分岐点</b>となる量を求めます。',
    code: [
      '# example prices, not real ones',
      'IN_PM, OUT_PM = 3.00, 15.00  # $ per 1M tok',
      'GPU_HR = 4.00                # $/GPU-hour',
      'OPS = 4_000                  # people $/mo',
      '',
      'req_day = 40_000',
      'tok_in, tok_out = 1_500, 300',
      'def per_request():',
      '    return (tok_in * IN_PM',
      '            + tok_out * OUT_PM) / 1e6',
      '',
      'def api_month(n):            # variable',
      '    return n * 30 * per_request()',
      '',
      'def gpu_month(gpus):         # fixed',
      '    return gpus * GPU_HR * 720 + OPS',
      '',
      'CAP, GPUS = 2_000, 2         # req/GPU-h',
      'util = req_day / (GPUS * CAP * 24)',
      'print(api_month(req_day))    # 10800.0',
      'print(gpu_month(GPUS))       # 9760.0',
      'even = gpu_month(GPUS) / api_month(1)',
      'print(round(even))           # 36148/day',
      'tok_out = 200                # tighter',
      'print(api_month(req_day))    # 9000.0'
    ].join('\n'),
    html: svg(
      wire(P + 'cx', 'M456,262 L766,262', { cls: 'fno-b-axis', marker: 'none' }) +
      wire(P + 'cy', 'M456,262 L456,46', { cls: 'fno-b-axis', marker: 'none' }) +
      wire(P + 'lapi', 'M' + aiX(0) + ',' + aiY(0) + ' L' + aiX(80000) + ',' + aiY(aiApi(80000)), { cls: 'fno-b-line blue', marker: 'none' }) +
      wire(P + 'lapi2', 'M' + aiX(0) + ',' + aiY(0) + ' L' + aiX(80000) + ',' + aiY(aiApi(80000, AI_SHORT)), { cls: 'fno-b-line blue fno-b-dash', marker: 'none' }) +
      wire(P + 'lgpu', 'M' + aiX(0) + ',' + aiY(AI_SELF) + ' L' + aiX(80000) + ',' + aiY(AI_SELF), { cls: 'fno-b-line purple', marker: 'none' })
    ) +
      I(P + 'rq', 20, 14, '<div class="hd">サポート回答 1 件 · 例示価格</div>' +
        kv('入力 ' + fmt(AI.tin) + ' トークン × $' + AI.inPM.toFixed(2) + '/M', 'rq0', money(AI.tin * AI.inPM / 1e6, 4)) +
        kv('出力 ' + AI.tout + ' トークン × $' + AI.outPM.toFixed(2) + '/M', 'rq1', money(AI.tout * AI.outPM / 1e6, 4)) +
        kv('リクエストあたりのコスト', 'rq2', money(aiPer(AI.tout), 4)) +
        '<div class="fno-b-split"><i>トークン</i><span><u class="blue" style="width:' + pc(AI.tin / (AI.tin + AI.tout), 0) + '"></u>' +
        '<u class="amber" style="width:' + pc(AI.tout / (AI.tin + AI.tout), 0) + '"></u></span><b>' + pc(AI.tout / (AI.tin + AI.tout), 0) + ' が出力</b></div>' +
        '<div class="fno-b-split"><i>コスト</i><span><u class="blue" style="width:50%"></u><u class="amber" style="width:50%"></u></span><b>出力 50%</b></div>',
        { w: 380, cls: 'card blue hidden' }) +
      I(P + 'api', 20, 186, '<div class="hd">API · トークン単位の従量課金</div>' +
        kv(fmt(AI.req) + ' リクエスト/日 × 30 日', 'ap0', money(aiApi(AI.req))) +
        kv('リクエストあたりのコスト', 'ap1', money(aiPer(AI.tout), 4)), { w: 380, cls: 'card blue hidden' }) +
      I(P + 'gpu', 20, 278, '<div class="hd">セルフホスト · GPU 時間単位の課金</div>' +
        kv(AI.gpus + ' GPU × $' + AI.gpuHr.toFixed(2) + ' × 720 h', 'gp0', money(AI_GPU)) +
        kv('+ 運用する人員', 'gp1', money(AI.ops)) +
        kv('= 月額 · リクエストあたり', 'gp2', money(AI_SELF) + ' · ' + money(AI_SELF / (AI.req * AI.days), 4)), { w: 380, cls: 'card purple hidden' }) +
      I(P + 'ch', 420, 14, '<span class="region-l">月あたりの $ vs 1 日あたりのリクエスト数</span>', { w: 360, h: 290, cls: 'region hidden' }) +
      I(P + 'cyl', 424, aiY(20000) - 8, '$20k', { cls: 'fno-b-tiny hidden' }) +
      I(P + 'cyl2', 424, aiY(10000) - 8, '$10k', { cls: 'fno-b-tiny hidden' }) +
      I(P + 'cx0', 450, 268, '0', { cls: 'fno-b-tiny hidden' }) +
      I(P + 'cx1', aiX(80000) - 20, 268, '80k', { cls: 'fno-b-tiny hidden' }) +
      I(P + 'lal', aiX(64000) - 30, aiY(aiApi(64000)) - 30, 'API', { cls: 'fno-b-tiny blue hidden' }) +
      I(P + 'lgl', aiX(62000), aiY(AI_SELF) + 6, 'セルフホスト', { cls: 'fno-b-tiny purple hidden' }) +
      I(P + 'l2l', aiX(70000) - 34, aiY(aiApi(70000, AI_SHORT)) + 8, 'API · 200 トークン', { cls: 'fno-b-tiny blue hidden' }) +
      I(P + 'mk', aiX(AI.req) - 1, 52, '', { w: 2, h: 210, cls: 'fno-b-vmark hidden' }) +
      I(P + 'mkl', aiX(AI.req) - 60, 268, fmt(AI.req) + ' リクエスト/日', { w: 120, cls: 'fno-b-tiny fno-b-center amber hidden' }) +
      I(P + 'ev', aiX(AI_EVEN) - 7, aiY(AI_SELF) - 7, '', { w: 14, h: 14, cls: 'fno-b-dot green hidden' }) +
      I(P + 'evl', aiX(AI_EVEN) - 150, aiY(AI_SELF) - 34, '損益分岐点 ' + fmt(Math.round(AI_EVEN)) + '/日', { cls: 'fno-b-tiny green hidden' }) +
      I(P + 'ut', 420, 316, '–', { w: 360, cls: 'fno-b-note purple hidden' }) +
      moral('aim', 398, '単位コストと、それが固定費か変動費かを把握する'),
    steps: [
      { line: [0, 1, 5, 6, 7, 8, 9], say: 'サポート回答 1 件は <b>' + fmt(AI.tin) + '</b> トークンを読み、<b>' + AI.tout + '</b> トークンを書きます。この例示価格では、コストは <b>' + money(aiPer(AI.tout), 4) +
        '</b> です。出力はトークンの ' + pc(AI.tout / (AI.tin + AI.tout), 0) + ' にすぎませんが、コストの半分を占めます。', run: function (a) {
        a.show(q('rq'));
      }, wait: 3200 },
      { line: [11, 12, 19], say: 'API ではトークン単位で支払います： ' + fmt(AI.req) + ' 件の回答/日 × 30 = <b>' + money(aiApi(AI.req)) + '</b>/月 です。コストはトラフィックに比例して直線的に増えます。', run: function (a) {
        a.show(q('api ch cyl cyl2 cx0 cx1 lal'));
        a.draw(q('cx cy'));
        a.later(300, function () { a.draw(q('lapi')); });
      }, wait: 3000 },
      { line: [2, 3, 14, 15, 20], say: 'セルフホストでは <b>' + AI.gpus + ' 台の GPU</b> を 1 か月借り（' + money(AI_GPU) + '）、さらに運用する人員の費用（' + money(AI.ops) + '): <b>' + money(AI_SELF) +
        '</b>。トラフィックに関係なく同じです。', run: function (a) {
        a.show(q('gpu lgl'));
        a.draw(q('lgpu'));
      }, wait: 3200 },
      { line: [17, 18], say: '2 台の GPU なら最大 ' + fmt(AI_CAPDAY) + ' 件/日の回答を処理できますが、実際に送るのは ' + fmt(AI.req) + '件です。稼働しているのは <b>' + pc(AI_UTIL, 0) + ' だけ</b>ですが、アイドル時間の分も支払います。', run: function (a) {
        a.show(q('ut'));
        a.set(P + 'ut', 'GPU の使用率 <b>' + pc(AI_UTIL, 0) + '</b>: ' + fmt(AI.req) + ' / ' + fmt(AI_CAPDAY) + ' 件（1 日に処理可能な回答数）。アイドルな GPU の時間にもコストがかかります。');
      }, wait: 3200 },
      { line: [21, 22], say: '2 本の線が交わるのは <b>' + fmt(Math.round(AI_EVEN)) + ' 件/日</b>の地点です。トラフィックが 1 日 ' + fmt(AI.req) + ' 件ではセルフホストの節約は <b>' + money(aiApi(AI.req) - AI_SELF) + '</b>/月 にすぎず、わずかな差です。', run: function (a) {
        a.show(q('ev evl'));
        aiMark(a, AI.req);
      }, wait: 3200 },
      { line: [11, 12, 14, 15], say: 'トラフィックが半減して ' + fmt(AI_HALF) + 'になると、API のコストは <b>' + money(aiApi(AI_HALF)) + '</b> になりますが、GPU は依然として <b>' + money(AI_SELF) + '</b> かかります。固定費は縮みません。', run: function (a) {
        aiMark(a, AI_HALF);
        tone(a, q('mkl'), 'red');
      }, wait: 3200 },
      { line: [23, 24], say: 'トークンの調整も損益分岐点を動かします：200 トークンの回答なら API で <b>' + money(aiApi(AI.req, AI_SHORT)) + '</b> となり、損益分岐点は <b>' + fmt(Math.round(AI_EVEN2)) + '/日</b>に上がります。', run: function (a) {
        aiMark(a, AI.req); tone(a, q('mkl'), 'amber');
        a.draw(q('lapi2')); a.show(q('l2l'));
        a.set(P + 'ap0', money(aiApi(AI.req, AI_SHORT)));
        a.set(P + 'ap1', money(aiPer(AI_SHORT), 4));
      }, wait: 3400 },
      { line: [7, 8, 9], say: '<b>単位コスト</b>（回答あたりのドル）を品質と並べて報告し、価格やトラフィックが変わったら損益分岐点を計算し直します。（トークンの工夫は LLM トラック、ハードウェアの選択は MLOps トラックで扱います。）', run: function (a) {
        a.add(q('rq'), 'glow');
        a.set(P + 'ut', '回答あたりの単位コスト：API <b>' + money(aiPer(AI_SHORT), 4) + '</b> · セルフホスト <b>' + money(AI_SELF / (AI.req * AI.days), 4) + '</b>（使用率 ' + pc(AI_UTIL, 0) + '）');
      }, wait: 3200 },
      { line: [21, 22], say: '変動費か固定費か。どちらかを把握し、線が交わる点を知る。', run: function (a) {
        a.rm(q('rq'), 'glow');
        a.show(q('aim'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'spend-forecast': {
      facts: [
        ['ランレート', 'これまでの支出 + 1 日のペース × 残り日数。問題は、どの 1 日のペースを使うかに尽きる'],
        ['移動平均', '直近 <i>n</i> 日の平均（多くは 7 日で、各曜日を 1 回ずつ数える）。最近の変化に反応する'],
        ['線形トレンド', '日次コストに最小二乗法で引いた直線。成長をそのまま先へ延ばす。Python 3.10+：<code>statistics.linear_regression</code>'],
        ['予算アラート', '実際の支出が 50%、80%、100% を超えたときに加え、<b>予測</b>が 100% を超えたときにもアラートを出す']
      ],
      pitfalls: [
        '支出が増えているときに月の平均を使うこと。トレンドがあると、単純予測は常に後手に回ります。',
        '一時的な請求を忘れること：年額のサポート料金や 1 日目のコミットメントの支払いは、1 日のペースではありません。',
        '合計だけを予測すること。チームやサービスごとに予測すれば、どこから超過が来るかが分かります。'
      ],
      uses: [
        'チームやアカウントごとの月次の予算チェックを、毎週実行し直す。',
        'トレンドと予定されているリリースから、次の四半期の予算を立てる。',
        '請求書が届く前にコミットメントを購入したりライトサイジングしたりできるよう、成長トレンドを早めに捉える。'
      ],
      interview: [
        { q: '予測アラートが、実際の支出に対する予算アラートより役立つことがあるのはなぜですか？', a: '実際の支出に対するアラートは、お金を使った後に発報します。予測アラートは、ランレートが予算超過を示した時点で発報し、それは数日から数週間早いことがあるため、チームはまだ手を打てます。' },
        { q: '3 つの予測手法が $29.6k、$30.2k、$31.0k を示しました。何を報告しますか？', a: '範囲と、最も信頼する手法とその理由です。各手法を過去の月でバックテストし、誤差が最も小さいものを優先し、成長の主な要因を説明します。' },
        { q: '日次のクラウド支出の移動平均に 7 日間の期間を使うのはなぜですか？', a: '多くのワークロードは週単位のサイクルに従います。7 日間なら各曜日が 1 回ずつ含まれるため、平均が週末に引っ張られません。' }
      ]
    },

    'cost-anomalies': {
      facts: [
        ['z-score', '直近の日の <code>z = (today − mean) / sd</code>。履歴が安定していれば |z| &gt; 3 はまれ'],
        ['金額の下限', '絶対的な影響額（例：&gt; $50/日）も条件にして、sd が小さい小さなサービスがアラートを出さないようにする'],
        ['サービスごと', 'サービス、アカウント、チームごとに確認する。別の行が下がっていると、急増が合計に隠れることがある'],
        ['遅延コスト', '追加額/日 × 発見までの日数。毎日の確認なら、1 か月分の無駄を 1 日分に抑えられる']
      ],
      pitfalls: [
        '合計だけにアラートを出すこと：$145 の急増は、通常のノイズがある $1,500 の 1 日に埋もれてしまいます。',
        '非常に安定したサービスで z スコアだけを使うこと：小さな変化でも大きな異常に見えます。',
        '誰も持ち主のいない共有チャンネルにアラートを送ること。各アラートはタグから分かる持ち主に送ります。'
      ],
      uses: [
        '請求エクスポートに対する、サービスごと・チームごとの毎日のチェック。',
        '暴走したジョブ、リージョン間でコピーされたデータ、debug のままのログ設定、忘れられたテストクラスターの発見。',
        '確認済みの異常をラベルとしてフィードバックし、ルールを調整する。'
      ],
      interview: [
        { q: 'z スコアのルールに金額のしきい値を加えるのはなぜですか？', a: 'コストが非常に安定していて小さいサービスは標準偏差がごく小さいため、数セントの変化でも z が非常に大きくなります。最低限の追加支出を条件にすれば、請求額にとって重要な変化だけをアラートにできます。' },
        { q: '大きな異常が合計では見えないのはどんなときですか？', a: '合計にはすべてのサービスのノイズが足し合わされており、同じ日に別のサービスが普段より低いこともあります。異常は、各サービスをそれ自身の履歴と比べたときにだけはっきり見えます。' },
        { q: 'アラート疲れはどう防ぎますか？', a: '統計的なルールと金額のルールを組み合わせ、週単位のサイクルがあれば同じ曜日と比べ、計画済みの変更には持ち主が印を付けられるようにし、アラートのうち本当の問題だった割合を測ります。' }
      ]
    },

    'ai-workload-cost': {
      facts: [
        ['トークンあたりのコスト', '<code>(in_tokens × in_price + out_tokens × out_price) / 1M</code>。出力トークンのほうが通常は高い'],
        ['GPU のコスト', 'GPU 台数 × $/時 × 月の時間数。稼働中でもアイドルでも支払う。さらに運用する人員の費用'],
        ['使用率', '実際の処理量 ÷ 処理可能な量。使用率が低いと、固定容量でのリクエストあたりの実質コストが上がる'],
        ['損益分岐点', '月額の固定費 ÷ 単位あたりの変動費 = 両方の選択肢のコストが等しくなる量']
      ],
      pitfalls: [
        'GPU 時間の価格だけを比べ、人員、監視、ピーク用の予備容量、冗長性を忘れること。',
        'GPU が常にフル稼働すると想定すること。トラフィックは 1 日の中で変動し、容量はピークに合わせて用意されます。',
        '品質抜きでコストを比べること：回答の質が低い安い選択肢は、サポートチケットでかえって高くつくことがあります。'
      ],
      uses: [
        '新しい AI 機能で、API とセルフホストのモデルのどちらにするかを決める。',
        '回答あたりや文書あたりのコストを、品質指標と並べて毎月報告する。',
        'GPU での学習の予算立て：GPU 台数 × 時間 × 価格。リトライ回数に上限を設ける。'
      ],
      interview: [
        { q: '単価が高くても、量が少ないうちは API が有利なことが多いのはなぜですか？', a: 'API のコストは変動費で、使った分だけ支払います。セルフホストには GPU と人員という大きな固定費があり、トラフィックが少なくても支払う必要があるため、損益分岐点を超える量でなければ元が取れません。' },
        { q: '損益分岐点を変えるものは何ですか？', a: 'どちらか一方の側を変えるものすべてです：トークンの価格、プロンプトと回答の長さ、キャッシュ、GPU の価格と台数、使用率、サービスを運用する人員のコスト。' },
        { q: 'AI 機能のコストを経営層にどう報告しますか？', a: '単位コスト（回答あたり、またはユーザーあたりのドル）として、推移、固定費と変動費の内訳、そのコストで得られる品質水準とともに報告します。' }
      ]
    }
  });
})();
