/* Data Science track — REAL-WORLD lessons (level 'pro'): cohort retention, a KPI that fell
 * while every segment improved, a data quality incident, and presenting a recommendation.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below and checked (the file throws if
 * the data drifts), and every step builds on the previous ones only, so fast-forward
 * (a.instant) lands on the same picture as live playback.
 * Every class and element id is prefixed `ddsc-p-` (see realworld.css). The shared table
 * classes `ds2-t` come from track.css so the tables look like the rest of the track. */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (t, v) { return t + v; }, 0); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* a child element positioned inside a container item */
  var ch = function (id, x, y, html, cls, st) {
    return '<div ' + (id ? 'id="' + id + '" ' : '') + 'class="item ' + (cls || '') + '" style="left:' + x + 'px;top:' + y + 'px;' + (st || '') + '">' + (html || '') + '</div>';
  };
  var lsvg = function (w, h, inner) {
    return '<svg class="ddsc-p-svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + inner + '</svg>';
  };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toFixed(1); };
  var fmt = function (n) { return String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var money = function (n, sign) { return (n < 0 ? '−' : sign && n > 0 ? '+' : '') + '$' + fmt(n); };
  var pc = function (v) { return Math.round(v * 100) + '%'; };
  var fld = function (id, label, val, cls) {
    return '<div class="field' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + '><i>' + label + '</i><b' + (id ? ' id="' + id + 'v"' : '') + '>' + val + '</b></div>';
  };
  /* a table drawn with the track's ds2-t look. ids: <id>-r<k> rows, <id>-r<k>-c<j> cells */
  var tbl = function (id, x, y, name, cols, rows, cls) {
    var w = 4;
    cols.forEach(function (c) { w += c[1]; });
    var h = '<div class="tn" id="' + id + '-n">' + name + '</div><div class="tr th">' + cols.map(function (c) {
      return '<span class="td" style="width:' + c[1] + 'px">' + c[0] + '</span>';
    }).join('') + '</div>';
    rows.forEach(function (r, k) {
      h += '<div class="tr" id="' + id + '-r' + k + '">' + r.map(function (v, j) {
        return '<span class="td" id="' + id + '-r' + k + '-c' + j + '" style="width:' + cols[j][1] + 'px">' + v + '</span>';
      }).join('') + '</div>';
    });
    return I(id, x, y, h, { w: w, cls: 'ds2-t ' + (cls || '') });
  };

  var S = [];

  /* ======================= 1. Case: Cohort Retention Analysis ======================= */
  /* Brightbox (fictional meal-kit subscriptions). a[j] = customers still paying j months after
   * signing up; a[0] = signups. A "first box free" promo started with the April cohort. */
  var RC = [
    { m: 'Jan', a: [400, 248, 204, 184, 172, 164] },
    { m: 'Feb', a: [500, 315, 260, 235, 220] },
    { m: 'Mar', a: [400, 244, 200, 180] },
    { m: 'Apr', a: [800, 304, 232] },
    { m: 'May', a: [700, 252] },
    { m: 'Jun', a: [750] }
  ];
  var R_PROMO = 3, R_BOX = 20, R_REV = 60;
  var rRet = function (i, j) { return RC[i].a[j] / RC[i].a[0]; };
  var R_PRE = [0, 1, 2], R_POST = [3, 4, 5];
  var rSign = function (L) { return sum(L.map(function (i) { return RC[i].a[0]; })); };
  var rM1 = function (L) {
    L = L.filter(function (i) { return RC[i].a.length > 1; });
    return sum(L.map(function (i) { return RC[i].a[1]; })) / sum(L.map(function (i) { return RC[i].a[0]; }));
  };
  var R_SPRE = rSign(R_PRE), R_SPOST = rSign(R_POST), R_GROW = R_SPOST / R_SPRE - 1;
  var R_M1PRE = rM1(R_PRE), R_M1POST = rM1(R_POST);
  var R_XSIGN = RC[3].a[0] - RC[2].a[0];
  var R_XPAY = RC[3].a[2] - RC[2].a[2];
  var R_COST = RC[3].a[0] * R_BOX;
  var R_PER = R_COST / R_XPAY;
  var R_PAYBACK = R_PER / R_REV;
  var R_M1 = RC.slice(0, 5).map(function (c, i) { return pc(rRet(i, 1)); });
  /* the April calendar month: cohort index + age = 3 */
  var R_DIAG = range(4).map(function (i) { return [i, 3 - i]; });
  if (R_SPRE !== 1300 || R_SPOST !== 2250 || pc(R_GROW) !== '73%' || pc(R_M1PRE) !== '62%' || pc(R_M1POST) !== '37%' ||
      R_XSIGN !== 400 || R_XPAY !== 32 || R_COST !== 16000 || R_PER !== 500 || f1(R_PAYBACK) !== '8.3' ||
      R_M1.join() !== '62%,63%,61%,38%,36%' || R_DIAG.map(function (d) { return pc(rRet(d[0], d[1])); }).join() !== '46%,52%,61%,100%') {
    throw new Error('dsc-cohort-retention: data');
  }

  var rId = function (i, j) { return 'ddsc-p-rc' + i + '-' + j; };
  var rCells = function (filter) {
    var out = [];
    RC.forEach(function (c, i) { c.a.forEach(function (v, j) { if (!filter || filter(i, j)) out.push(rId(i, j)); }); });
    return out;
  };
  var R_CW = 56, R_CH = 32, R_X0 = 124, R_Y0 = 22;
  var rHeat = function () {
    var h = ch('', 0, 0, 'コホート · 登録数', 'ddsc-p-axl', 'width:116px;');
    range(6).forEach(function (j) { h += ch('', R_X0 + j * 60, 0, 'M' + j, 'ddsc-p-axl', 'width:' + R_CW + 'px;text-align:center;'); });
    RC.forEach(function (c, i) {
      var y = R_Y0 + i * 36;
      h += ch('ddsc-p-rl' + i, 0, y + 9, c.m + ' · ' + fmt(c.a[0]), 'ddsc-p-rlab', 'width:116px;');
      range(6).forEach(function (j) {
        if (j < c.a.length) {
          var v = rRet(i, j);
          h += ch(rId(i, j), R_X0 + j * 60, y, pc(v), 'ddsc-p-cell ddsc-p-hold', 'width:' + R_CW + 'px;height:' + R_CH + 'px;--k:' + Math.round(8 + v * 62) + '%;');
        } else {
          h += ch('', R_X0 + j * 60, y, '', 'ddsc-p-cell ddsc-p-na', 'width:' + R_CW + 'px;height:' + R_CH + 'px;');
        }
      });
    });
    h += ch('', R_X0, R_Y0 + 6 * 36 + 4, '登録からの月数 →', 'ddsc-p-axl', 'width:356px;text-align:center;');
    return h;
  };

  S.push({
    level: 'pro', id: 'dsc-cohort-retention', title: '事例：コホート継続率分析', pillar: '分析', file: 'cohorts.py',
    tag: '登録数が倍増しました。では、ビジネスは成長しているのでしょうか？顧客を<b>登録コホート</b>に分けると、継続率の三角表が本当の姿を教えてくれます。',
    code: [
      'import pandas as pd',
      'subs = pd.read_csv("active_months.csv")',
      '# one row per customer and paid month',
      'first = subs.groupby("customer").month.min()',
      'subs["cohort"] = subs["customer"].map(first)',
      'subs["age"] = subs["month"] - subs["cohort"]',
      'active = subs.pivot_table(index="cohort",',
      '    columns="age", values="customer",',
      '    aggfunc="nunique")',
      'ret = active.div(active[0], axis=0)',
      '',
      'ret[1].round(2)  # ' + RC.slice(0, 5).map(function (c, i) { return rRet(i, 1).toFixed(2).slice(1); }).join(' '),
      '# cohort + age = calendar month (a diagonal)',
      '',
      'mar, apr = active.loc[3], active.loc[4]',
      'extra = apr[2] - mar[2]   # +' + R_XPAY + ' at M2',
      'cost = apr[0] * ' + R_BOX + '         # $' + fmt(R_COST),
      'cost / extra, cost / extra / ' + R_REV + '  # ' + R_PER + ', ' + f1(R_PAYBACK)
    ].join('\n'),
    html:
      I('ddsc-p-rhm', 20, 34, rHeat(), { w: 500, h: 262, cls: 'hidden' }) +
      I('ddsc-p-rtop', 540, 34, '<div class="hd">ダッシュボード：登録数</div>' +
        fld('', '1〜3 月', fmt(R_SPRE)) + fld('', '4〜6 月', fmt(R_SPOST)) + fld('', '変化', '+' + pc(R_GROW)), { w: 240, cls: 'card blue hidden' }) +
      I('ddsc-p-rm1', 540, 190, '<div class="hd">1 か月目の継続率</div>' +
        fld('', '1〜3 月のコホート', pc(R_M1PRE)) + fld('', '4〜5 月のコホート', '<span class="ddsc-p-bad">' + pc(R_M1POST) + '</span>'), { w: 240, cls: 'card red hidden' }) +
      I('ddsc-p-rcmp', 540, 34, '<div class="hd">4 月と 3 月のコホート比較</div>' +
        fld('', '追加の登録数', '+' + fmt(R_XSIGN)) + fld('', 'M2 で増えた有料顧客', '+' + R_XPAY) +
        fld('', '無料ボックスのコスト', money(R_COST)) +
        fld('', '追加顧客 1 人あたり', '<span class="ddsc-p-bad">' + money(R_PER) + '</span>'), { w: 240, cls: 'card amber hidden' }) +
      I('ddsc-p-rrec', 540, 222, '<div class="hd">推奨</div>' +
        '<p class="ddsc-p-note">無料ボックスは中止。1 箱あたり月 $' + R_REV + ' の売上なので、 ' + money(R_PER) + ' の回収に <b>' + f1(R_PAYBACK) + ' か月</b>かかる。代わりに、より小さな特典を試そう。</p>',
        { w: 240, cls: 'card green hidden' }) +
      I('ddsc-p-rgd', 20, 314, '<b>行</b> = 1 つのコホートの推移 · <b>列</b> = 同じ経過月数 · <b>対角線</b> = 同じ暦月',
        { w: 500, cls: 'ddsc-p-guide hidden' }) +
      I('ddsc-p-rcz', 20, 300, '<div class="hd">4 月 1 日に何が変わったか</div>' +
        '<p class="ddsc-p-note">マーケティングが「最初のボックス無料」を開始。登録数は倍増したが、新規顧客の多くは無料ボックスだけが目当てだった。</p>',
        { w: 500, cls: 'card purple hidden' }) +
      moral('ddsc-p-rmo', '成長は登録数の合計ではなく、コホートで判断する'),
    steps: [
      { line: [0, 1, 2], say: '<b>Brightbox</b> はミールキットの定期購入を販売しています。グロースのダッシュボードは大喜びです：登録数は 1〜3 月の <b>' + fmt(R_SPRE) + '</b> から 4〜6 月の <b>' + fmt(R_SPOST) + '</b> に増えました (+' + pc(R_GROW) + ').', run: function (a) {
        a.show('ddsc-p-rtop');
      }, wait: 2800 },
      { line: [3, 4, 5, 6, 7, 8], say: '顧客を登録した月でグループ化します：これが<b>コホート</b>です。各行は、すべての登録者がそろう 0 か月目（M0）から始まります。', run: function (a) {
        a.show('ddsc-p-rhm');
        RC.forEach(function (c, i) { a.later(i * 120, function () { a.rm(rId(i, 0), 'ddsc-p-hold'); }); });
      }, wait: 2600 },
      { line: [9], say: 'まだ支払いを続けている顧客数をコホートの人数で割ると、<b>継続率の三角表</b>になります。新しいコホートほど経過月数が少ないので、表は三角形になります。', run: function (a) {
        a.rm(rCells(), 'ddsc-p-hold');
        if (!a.instant) rCells(function (i, j) { return j > 0; }).forEach(function (id, n) { a.later(n * 60, function () { a.flash(id, 'pulse'); }); });
      }, wait: 3000 },
      { line: [9], say: '<b>行</b>を読むと 1 つのコホートを追えます。1 月のコホートは 1 か月後に ' + pc(rRet(0, 1)) + ' が残り、5 か月目までに ' + pc(rRet(0, 5)) + ' 前後で落ち着きます。', run: function (a) {
        a.add(rCells(function (i) { return i === 0; }).concat('ddsc-p-rl0'), 'ddsc-p-on');
        a.show('ddsc-p-rgd');
      }, wait: 3000 },
      { line: [11], say: '<b>列</b>を読むと、同じ経過月数でコホートを比較できます。1 か月目の継続率は 3 月までは 61〜63% ですが、その後は次の値に下がります：<b>' + R_M1[3] + '</b>、<b>' + R_M1[4] + '</b>.', run: function (a) {
        a.rm(rCells().concat('ddsc-p-rl0'), 'ddsc-p-on');
        a.add(rCells(function (i, j) { return j === 1; }), 'ddsc-p-on');
        a.add(rCells(function (i, j) { return j === 1 && i >= R_PROMO; }), 'ddsc-p-badc');
        a.show('ddsc-p-rm1');
      }, wait: 3200 },
      { line: [12], say: '4 月に全員に影響する何かが壊れたのでしょうか？4 月の<b>対角線</b>を確認します：古いコホートはいつもの率（46%、52%、61%）を保っています。弱いのは新しいコホートだけです。', run: function (a) {
        a.rm(rCells(), 'ddsc-p-on');
        a.add(R_DIAG.map(function (d) { return rId(d[0], d[1]); }), 'ddsc-p-diag');
      }, wait: 3400 },
      { line: [12], say: 'つまり変化は製品ではなく、<b>誰が</b>登録したかにあります。4 月 1 日、マーケティングが「最初のボックス無料」を開始しました。', run: function (a) {
        a.rm(rCells(), 'ddsc-p-diag');
        a.add(R_POST.map(function (i) { return 'ddsc-p-rl' + i; }), 'ddsc-p-badl');
        a.hide('ddsc-p-rgd'); a.show('ddsc-p-rcz');
      }, wait: 3000 },
      { line: [14, 15, 16, 17], say: '金額に換算します。4 月は 3 月より登録が <b>' + R_XSIGN + '</b> 件多いのに、2 か月目の有料顧客は <b>' + R_XPAY + '</b> 人しか増えていません。無料ボックスのコストは合計 <b>' + money(R_COST) + '</b>: <b>' + money(R_PER) + '</b>（増えた顧客 1 人あたり）です。', run: function (a) {
        a.hide('ddsc-p-rtop ddsc-p-rm1'); a.show('ddsc-p-rcmp');
        a.add([rId(2, 2), rId(3, 2)], 'ddsc-p-on');
      }, wait: 3600 },
      { line: [17], say: '1 箱の売上は月 $' + R_REV + ' なので、 ' + money(R_PER) + ' の回収に <b>' + f1(R_PAYBACK) + ' か月</b>かかります。提言：無料ボックスを中止し、より小さな特典を試すこと。', run: function (a) {
        a.show('ddsc-p-rrec ddsc-p-rmo');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Case: Why Did the KPI Drop? ======================= */
  /* Conversion = orders / sessions, two weeks, two channels. Week 2: a paid social campaign. */
  var KC = [
    { k: 'search', s: [4000, 4000], o: [240, 260] },
    { k: 'social', s: [1000, 4000], o: [10, 48] }
  ];
  var K_S = [0, 1].map(function (w) { return sum(KC.map(function (c) { return c.s[w]; })); });
  var K_O = [0, 1].map(function (w) { return sum(KC.map(function (c) { return c.o[w]; })); });
  var K_CR = [0, 1].map(function (w) { return K_O[w] / K_S[w]; });
  var kCr = function (c, w) { return c.o[w] / c.s[w]; };
  var kSh = function (c, w) { return c.s[w] / K_S[w]; };
  var K_RATE = sum(KC.map(function (c) { return kSh(c, 0) * (kCr(c, 1) - kCr(c, 0)); }));
  var K_MIX = sum(KC.map(function (c) { return (kSh(c, 1) - kSh(c, 0)) * kCr(c, 1); }));
  var K_DIFF = K_CR[1] - K_CR[0];
  var p2 = function (v) { return (v * 100).toFixed(2) + '%'; };
  var pp = function (v) { return (v < 0 ? '−' : '+') + Math.abs(v * 100).toFixed(2) + ' pp'; };
  var K_SG = K_S[1] / K_S[0] - 1, K_OG = K_O[1] / K_O[0] - 1;
  if (p2(K_CR[0]) !== '5.00%' || p2(K_CR[1]) !== '3.85%' || pp(K_RATE) !== '+0.44 pp' || pp(K_MIX) !== '−1.59 pp' ||
      Math.abs(K_RATE + K_MIX - K_DIFF) > 1e-12 || pc(kSh(KC[1], 0)) !== '20%' || pc(kSh(KC[1], 1)) !== '50%' ||
      KC.some(function (c) { return kCr(c, 1) <= kCr(c, 0); }) || pc(K_SG) !== '60%' || pc(K_OG) !== '23%') {
    throw new Error('dsc-kpi-dashboard: data');
  }
  var tile = function (id, x, label, val, delta, t) {
    return I(id, x, 34, '<i class="ddsc-p-tl">' + label + '</i><b class="ddsc-p-tv">' + val + '</b><span class="ddsc-p-td">' + delta + '</span>',
      { w: 240, h: 88, cls: 'ddsc-p-tile ' + t + ' hidden' });
  };
  /* waterfall: horizontal positions for conversion values in % */
  var kx = function (v) { return Math.round(150 + (v * 100 - 3.6) * 170); };
  var K_MID = K_CR[0] + K_RATE;
  var kRow = function (k, label) { return ch('ddsc-p-kw' + k, 0, k * 30, '', 'ddsc-p-wrow hidden', 'width:510px;height:26px;') + ch('', 0, k * 30 + 6, label, 'ddsc-p-wlab'); };
  var kSeg = function (k, from, to, t, label) {
    var x0 = Math.min(kx(from), kx(to)), w = Math.abs(kx(to) - kx(from));
    return ch('ddsc-p-ks' + k, x0, k * 30 + 5, '', 'ddsc-p-wseg ' + t + ' hidden', 'width:' + w + 'px;height:16px;') +
      ch('ddsc-p-kl' + k, x0 - 76, k * 30 + 6, label, 'ddsc-p-wval ' + t + ' hidden', 'width:70px;text-align:right;');
  };
  var kDot = function (k, v, t) {
    return ch('ddsc-p-ks' + k, kx(v) - 7, k * 30 + 6, '', 'ddsc-p-wdot ' + t + ' hidden', 'width:14px;height:14px;') +
      ch('ddsc-p-kl' + k, kx(v) - 82, k * 30 + 6, p2(v), 'ddsc-p-wval ' + t + ' hidden', 'width:70px;text-align:right;');
  };
  var kWf = function () {
    var cx = [K_CR[0], K_MID, K_CR[1]];
    return lsvg(510, 120, cx.map(function (v, k) {
      return '<path id="ddsc-p-kc' + k + '" class="ddsc-p-conn ddsc-p-off" d="M ' + kx(v) + ' ' + (k * 30 + 21) + ' L ' + kx(v) + ' ' + (k * 30 + 35) + '"/>';
    }).join('')) +
      kRow(0, '第 1 週') + kRow(1, 'レート効果') + kRow(2, 'ミックス効果') + kRow(3, '2 週目') +
      kDot(0, K_CR[0], 'blue') + kSeg(1, K_CR[0], K_MID, 'green', pp(K_RATE)) + kSeg(2, K_MID, K_CR[1], 'red', pp(K_MIX)) + kDot(3, K_CR[1], 'purple');
  };
  var kRows = function (w) {
    return KC.map(function (c) { return (w ? [] : [c.k]).concat([fmt(c.s[w]), String(c.o[w]), p2(kCr(c, w))]); });
  };
  var kMixBar = function (w) {
    return '<div class="ddsc-p-mixr"><i>週 ' + (w + 1) + '</i><span class="ddsc-p-mixb">' + KC.map(function (c, k) {
      return '<u id="ddsc-p-km' + w + k + '" class="' + (k ? 'purple' : 'blue') + '" style="width:0%">' + pc(kSh(c, w)) + '</u>';
    }).join('') + '</span></div>';
  };

  S.push({
    level: 'pro', id: 'dsc-kpi-dashboard', title: '事例：KPI はなぜ下がったのか？', pillar: '分析', file: 'kpi_drop.py',
    tag: 'コンバージョン率は下がったのに、すべてのチャネルは改善していました。説明する前に、KPI の変化を<b>レート効果</b>と<b>ミックス効果</b>に分けましょう。',
    code: [
      'import pandas as pd',
      'df = pd.read_csv("sessions.csv")',
      '# columns: week, channel, sessions, orders',
      't = df.groupby("week").sum(numeric_only=True)',
      't["cr"] = t.orders / t.sessions  # ' + K_CR[0].toFixed(4).slice(1) + ' ' + K_CR[1].toFixed(4).slice(1),
      '',
      'c = df.set_index(["week", "channel"])',
      'c["cr"] = c.orders / c.sessions  # both up',
      'share = c.sessions.div(t.sessions, level=0)',
      'c["share"] = share  # social ' + pc(kSh(KC[1], 0)) + ' -> ' + pc(kSh(KC[1], 1)),
      'w1, w2 = c.loc[1], c.loc[2]',
      '',
      'rate = (w1.share * (w2.cr - w1.cr)).sum()',
      'mix = ((w2.share - w1.share) * w2.cr).sum()',
      'rate, mix   # ' + pp(K_RATE).replace('−', '-') + ', ' + pp(K_MIX).replace('−', '-'),
      'assert abs(rate + mix - t.cr.diff()[2]) < 1e-9'
    ].join('\n'),
    html:
      tile('ddsc-p-kt0', 20, 'コンバージョン率', p2(K_CR[0]) + ' → ' + p2(K_CR[1]), '▼ ' + pp(K_DIFF).slice(1), 'red') +
      tile('ddsc-p-kt1', 280, 'セッション', fmt(K_S[0]) + ' → ' + fmt(K_S[1]), '▲ ' + pc(K_SG), 'gray') +
      tile('ddsc-p-kt2', 540, '注文', K_O[0] + ' → ' + K_O[1], '▲ ' + pc(K_OG), 'gray') +
      I('ddsc-p-kal', 20, 132, '#growth：「購入手続きが壊れてる？」', { cls: 'chip big red hidden' }) +
      tbl('ddsc-p-ka', 20, 136, '第 1 週', [['チャネル', 84], ['セッション', 76], ['注文', 64], ['CR', 76]], kRows(0), 'blue hidden') +
      tbl('ddsc-p-kb', 330, 136, '2 週目', [['セッション', 76], ['注文', 64], ['CR', 86]], kRows(1), 'purple hidden') +
      I('ddsc-p-kmix', 576, 136, '<div class="hd">トラフィック構成</div>' + kMixBar(0) + kMixBar(1) +
        '<div class="ddsc-p-leg"><span class="blue"></span>search <span class="purple"></span>social</div>', { w: 204, cls: 'card gray hidden' }) +
      I('ddsc-p-kwf', 20, 266, kWf(), { w: 510, h: 120, cls: 'hidden' }) +
      I('ddsc-p-kv', 556, 266, '<div class="hd">診断</div>' +
        '<p class="ddsc-p-note">購入手続きのバグではない。有料のソーシャルキャンペーンが、購入意欲の低いセッションを ' + fmt(K_S[1] - K_S[0]) + ' 件追加した。構成比の隣にチャネル別の CR を表示しよう。</p>',
        { w: 224, cls: 'card green hidden' }) +
      moral('ddsc-p-kmo', 'すべてのセグメントが改善しても KPI は下がりうる：構成比を確認する'),
    steps: [
      { line: [3, 4], say: '<b>Brightbox</b> の月曜日：ダッシュボードによると、コンバージョン率が <b>' + p2(K_CR[0]) + '</b> から <b>' + p2(K_CR[1]) + '</b> に下がりました。購入手続きが壊れているのでは、と誰かが尋ねます。', run: function (a) {
        a.show('ddsc-p-kt0 ddsc-p-kal'); a.flash('ddsc-p-kt0', 'shake');
      }, wait: 2800 },
      { line: [3, 4], say: 'まず定義を確認します：注文数 ÷ セッション数。注文数は<b>増えています</b> ' + K_O[0] + ' → ' + K_O[1] + '。しかしセッション数は ' + fmt(K_S[0]) + ' → ' + fmt(K_S[1]) + 'と急増しました。下落の原因は分母です。', run: function (a) {
        a.show('ddsc-p-kt1 ddsc-p-kt2');
        tone(a, 'ddsc-p-kt2', 'green'); tone(a, 'ddsc-p-kt1', 'amber');
      }, wait: 3000 },
      { line: [6, 7], say: '同じ数値をチャネル別に分けます。第 1 週、検索のコンバージョン率は <b>' + p2(kCr(KC[0], 0)) + '</b>、ソーシャルは <b>' + p2(kCr(KC[1], 0)) + '</b>.', run: function (a) {
        a.hide('ddsc-p-kal'); a.show('ddsc-p-ka');
      }, wait: 2800 },
      { line: [7], say: '第 2 週：検索は <b>' + p2(kCr(KC[0], 1)) + '</b> に、ソーシャルは <b>' + p2(kCr(KC[1], 1)) + '</b> に上がりました。すべてのチャネルが改善したのに、全体は下がったのです。', run: function (a) {
        a.show('ddsc-p-kb');
        a.add('ddsc-p-kb-r0-c2 ddsc-p-kb-r1-c2', 'ds2-ok');
      }, wait: 3000 },
      { line: [8, 9], say: '理由は<b>構成比（ミックス）</b>です。有料のソーシャルキャンペーンで、セッションに占めるソーシャルの割合が <b>' + pc(kSh(KC[1], 0)) + '</b> から <b>' + pc(kSh(KC[1], 1)) + '</b> になりました。そしてソーシャルのコンバージョン率ははるかに低いのです。', run: function (a) {
        a.show('ddsc-p-kmix');
        [0, 1].forEach(function (w) { KC.forEach(function (c, k) { a.css('ddsc-p-km' + w + k, 'width', (kSh(c, w) * 100) + '%'); }); });
        a.add('ddsc-p-ka-r1 ddsc-p-kb-r1', 'ds2-tint'); tone(a, 'ddsc-p-ka', 'purple');
      }, wait: 3200 },
      { line: [10, 12], say: '変化を 2 つに分けます。<b>レート効果</b>：第 1 週のトラフィック構成比のまま新しい率を当てはめると <b>' + pp(K_RATE) + '</b>.', run: function (a) {
        a.rm('ddsc-p-ka-r1 ddsc-p-kb-r1', 'ds2-tint'); tone(a, 'ddsc-p-ka', 'blue');
        a.show('ddsc-p-kwf ddsc-p-kw0 ddsc-p-kw1 ddsc-p-ks0 ddsc-p-kl0');
        a.later(400, function () { a.show('ddsc-p-ks1 ddsc-p-kl1'); a.rm('ddsc-p-kc0', 'ddsc-p-off'); });
      }, wait: 3000 },
      { line: [13], say: '<b>ミックス効果</b>：第 2 週の率を構成比の変化に当てはめると <b>' + pp(K_MIX) + '</b>.', run: function (a) {
        a.show('ddsc-p-kw2 ddsc-p-ks2 ddsc-p-kl2'); a.rm('ddsc-p-kc1', 'ddsc-p-off');
      }, wait: 2800 },
      { line: [14, 15], say: '両者を足すとぴったり一致します： ' + p2(K_CR[0]) + ' ' + pp(K_RATE).replace(' pp', '') + ' ' + pp(K_MIX).replace(' pp', '') + ' = <b>' + p2(K_CR[1]) + '</b>。バグではありません。キャンペーンが安価で購入意欲の低いトラフィックを連れてきたのです。', run: function (a) {
        a.show('ddsc-p-kw3 ddsc-p-ks3 ddsc-p-kl3'); a.rm('ddsc-p-kc2', 'ddsc-p-off');
        a.show('ddsc-p-kv');
      }, wait: 3400 },
      { line: [14, 15], say: 'KPI の動きを説明する前に、レートとミックスに分け、両方をダッシュボードに表示しましょう。', run: function (a) {
        a.show('ddsc-p-kmo');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Case: A Data Quality Incident ======================= */
  var QD = ['水', '木', '金', '土', '日', '月', '火'];
  var QN = [1020, 1038, 998, 1058, 1015, 1030, 1040]; /* real orders per day */
  var Q_AVG = 40;                                     /* $ per order (fixed for the demo) */
  var Q_FAN2 = 210, Q_FAN3 = 20;                      /* Tuesday orders whose customer has 2 / 3 saved addresses */
  var Q_ROWS = QN[6] + Q_FAN2 * 1 + Q_FAN3 * 2;       /* rows after the join */
  var Q_REV = QN.map(function (n) { return n * Q_AVG; });
  var Q_BAD = Q_ROWS * Q_AVG;
  var Q_JUMP = Q_BAD / Q_REV[5] - 1, Q_LIMIT = 0.15;
  var kk = function (v) { return f1(v / 1000); };
  /* sample rows for the picture */
  var QO = [['1001', 'c7', 40], ['1002', 'c9', 55], ['1003', 'c4', 30], ['1004', 'c2', 25]];
  var QA = { c7: ['home'], c9: ['home', 'office'], c4: ['home'], c2: ['home', 'work'] };
  var QJ = [];
  QO.forEach(function (o) { QA[o[1]].forEach(function (ad, n) { QJ.push({ o: o, ad: ad, dup: n > 0 }); }); });
  var Q_S1 = sum(QO.map(function (o) { return o[2]; })), Q_S2 = sum(QJ.map(function (r) { return r.o[2]; }));
  if (Q_ROWS !== 1290 || Q_BAD !== 51600 || Q_REV[6] !== 41600 || Q_REV[5] !== 41200 || pc(Q_JUMP) !== '25%' ||
      QJ.length !== 6 || Q_S1 !== 150 || Q_S2 !== 230 || !(Q_JUMP > Q_LIMIT)) {
    throw new Error('dsc-data-quality: data');
  }
  var QX = function (k) { return 40 + k * 70; };
  var QY = function (v) { return Math.round((112 - (v / 1000 - 36) * 5.4) * 10) / 10; };
  var qChart = function () {
    var pts = Q_REV.slice(0, 6).map(function (v, k) { return [QX(k), QY(v)]; });
    var path = pts.map(function (p, k) { return (k ? 'L ' : 'M ') + p[0] + ' ' + p[1]; }).join(' ');
    var h = lsvg(500, 136,
      '<path class="ddsc-p-axis" d="M 14 118 L 490 118"/>' +
      '<path class="ddsc-p-line" d="' + path + '"/>' +
      '<path id="ddsc-p-qspk" class="ddsc-p-line red" d="M ' + QX(5) + ' ' + QY(Q_REV[5]) + ' L ' + QX(6) + ' ' + QY(Q_BAD) + '"/>' +
      '<path id="ddsc-p-qfix" class="ddsc-p-line green ddsc-p-off" d="M ' + QX(5) + ' ' + QY(Q_REV[5]) + ' L ' + QX(6) + ' ' + QY(Q_REV[6]) + '"/>' +
      pts.map(function (p) { return '<circle class="ddsc-p-pt" cx="' + p[0] + '" cy="' + p[1] + '" r="4"/>'; }).join('') +
      '<circle id="ddsc-p-qsp" class="ddsc-p-pt red" cx="' + QX(6) + '" cy="' + QY(Q_BAD) + '" r="6"/>' +
      '<circle id="ddsc-p-qfp" class="ddsc-p-pt green ddsc-p-off" cx="' + QX(6) + '" cy="' + QY(Q_REV[6]) + '" r="6"/>');
    h += ch('', 14, -2, 'ダッシュボード上の日次売上（$k）', 'ddsc-p-axl');
    QD.forEach(function (d, k) { h += ch('', QX(k) - 25, 123, d, 'ddsc-p-tick', 'width:50px;'); });
    Q_REV.slice(0, 6).forEach(function (v, k) { h += ch('', QX(k) - 25, QY(v) - 20, kk(v), 'ddsc-p-tick', 'width:50px;'); });
    h += ch('ddsc-p-qsl', QX(6) - 100, QY(Q_BAD) - 8, kk(Q_BAD) + ' ▲' + pc(Q_JUMP), 'ddsc-p-axl red', 'width:88px;text-align:right;');
    h += ch('ddsc-p-qfl', QX(6) + 10, QY(Q_REV[6]) - 8, kk(Q_REV[6]), 'ddsc-p-axl green ddsc-p-off');
    return h;
  };
  var SUS = ['duplicate rows', 'timezone shift', 'join fan-out'];
  var qSus = function (a, k, ok) {
    a.set('ddsc-p-qs' + k + 'v', ok ? '除外' : '発見');
    tone(a, 'ddsc-p-qs' + k + 'v', ok ? 'green' : 'red');
  };
  var qDetail = function (a, t, head, body) {
    a.text('ddsc-p-qdh', head); a.text('ddsc-p-qdb', body); tone(a, 'ddsc-p-qd', t); a.show('ddsc-p-qd');
  };

  S.push({
    level: 'pro', id: 'dsc-data-quality', title: '事例：データ品質インシデント', pillar: 'データ品質', file: 'revenue_check.py',
    tag: '何もリリースしていないのに、売上が一晩で 25% 跳ね上がりました。よくある容疑者を除外し、<b>結合のファンアウト</b>を見つけ、二度と気づかないうちに起きないようチェックを追加します。',
    code: [
      'import pandas as pd',
      'orders = pd.read_csv("orders_tue.csv")',
      'addr = pd.read_csv("addresses.csv")  # new',
      'df = orders.merge(addr, on="customer")',
      'df.amount.sum()            # ' + fmt(Q_BAD),
      '',
      'orders.order_id.is_unique  # True',
      'orders.ts.dt.tz            # UTC',
      'len(df), len(orders)       # ' + Q_ROWS + ', ' + QN[6],
      '',
      'main = addr[addr["is_default"]]',
      'df = orders.merge(main, on="customer",',
      '                  validate="many_to_one")',
      'df.amount.sum()            # ' + fmt(Q_REV[6]),
      '',
      'def check(df, prev_kpi):',
      '    assert df["order_id"].is_unique',
      '    kpi = df["amount"].sum()',
      '    assert abs(kpi / prev_kpi - 1) < ' + Q_LIMIT
    ].join('\n'),
    html:
      I('ddsc-p-qch', 20, 34, qChart(), { w: 500, h: 136, cls: 'hidden' }) +
      I('ddsc-p-qsu', 540, 34, '<div class="hd">疑わしい原因</div>' +
        SUS.map(function (s, k) { return '<div class="field"><i>' + s + '</i><b id="ddsc-p-qs' + k + 'v" class="ddsc-p-st amber">確認中</b></div>'; }).join(''),
        { w: 240, cls: 'card amber hidden' }) +
      I('ddsc-p-qd', 540, 176, '<div class="hd" id="ddsc-p-qdh"></div><div id="ddsc-p-qdb"></div>', { w: 240, cls: 'card gray hidden' }) +
      tbl('ddsc-p-qo', 20, 182, 'orders · ' + QO.length + ' 行 · $' + Q_S1, [['order_id', 70], ['customer', 74], ['amount', 66]],
        QO.map(function (o) { return [o[0], o[1], '$' + o[2]]; }), 'blue hidden') +
      tbl('ddsc-p-qj', 250, 182, 'orders ⋈ addr · ' + QJ.length + ' 行 · $' + Q_S2, [['order_id', 64], ['customer', 70], ['address', 74], ['amount', 62]],
        QJ.map(function (r) { return [r.o[0], r.o[1], r.ad, '$' + r.o[2]]; }), 'red hidden') +
      I('ddsc-p-qv', 540, 176, '<div class="hd">公開前のチェック</div>' +
        fld('', 'order_id が一意', '✓') + fld('', 'many_to_one join', '✓') + fld('', '前日比 &lt; ' + pc(Q_LIMIT), '✓') +
        '<p class="ddsc-p-note">火曜日の ' + pc(Q_JUMP) + ' の急増なら、公開を止めてアナリストを呼び出していたはず。</p>',
        { w: 240, cls: 'card green hidden' }) +
      moral('ddsc-p-qmo', 'KPI の急な跳ね上がりは、そうでないと証明されるまではデータのバグ'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: '<b>Brightbox</b> の火曜日の朝：売上ダッシュボードは <b>$' + kk(Q_BAD) + 'k</b> を示しています。月曜日比で ' + pc(Q_JUMP) + ' 増です。何もリリースしていません。まずはデータのバグの可能性として扱います。', run: function (a) {
        a.show('ddsc-p-qch'); a.flash('ddsc-p-qch', 'shake');
      }, wait: 3000 },
      { line: [3, 4], say: 'よくある容疑者を挙げます：<b>重複行</b>、注文を間違った日に移す<b>タイムゾーンのずれ</b>、行をコピーする<b>結合のファンアウト</b>。', run: function (a) {
        a.show('ddsc-p-qsu');
      }, wait: 2800 },
      { line: [6], say: '重複？元の注文テーブルは ' + fmt(QN[6]) + ' 行で、一意の注文 ID も ' + fmt(QN[6]) + ' 個です。除外。', run: function (a) {
        qSus(a, 0, true);
        qDetail(a, 'green', 'チェック 1 · 重複', fld('', '行数', fmt(QN[6])) + fld('', '一意な order_id', fmt(QN[6])));
      }, wait: 2800 },
      { line: [7], say: 'タイムゾーン？タイムスタンプは UTC のままで、火曜日の注文は ' + fmt(QN[6]) + ' 件、月曜日は ' + fmt(QN[5]) + ' 件で、普通の日です。除外。', run: function (a) {
        qSus(a, 1, true);
        qDetail(a, 'green', 'チェック 2 · タイムゾーン', fld('', 'タイムスタンプ', 'UTC') + fld('', '注文数 月 / 火', fmt(QN[5]) + ' / ' + fmt(QN[6])));
      }, wait: 2800 },
      { line: [8], say: 'しかし売上クエリが合計しているのは <b>' + fmt(Q_ROWS) + '</b> 行で、 ' + fmt(QN[6]) + '行ではありません。ソーステーブルの後で何かが行を増やしています。', run: function (a) {
        qDetail(a, 'red', 'チェック 3 · 行数', fld('', '注文テーブル', fmt(QN[6])) + fld('', '売上クエリ', '<span class="ddsc-p-bad">' + fmt(Q_ROWS) + '</span>'));
        a.show('ddsc-p-qo');
      }, wait: 2800 },
      { line: [2, 3], say: 'クエリは注文を住所と結合しています。新機能で顧客が複数の住所を保存できるようになったため、c9 と c2 の注文が<b>2 回</b>現れるようになりました。', run: function (a) {
        a.show('ddsc-p-qj'); qSus(a, 2, false);
        QJ.forEach(function (r, k) { if (r.dup) a.add('ddsc-p-qj-r' + k, 'ds2-warn'); });
      }, wait: 3200 },
      { line: [10, 11, 12, 13], say: '修正：既定の住所だけと結合し、<code>validate="many_to_one"</code> を使って、結合で行が増えたら pandas が失敗するようにします。火曜日の本当の値は <b>$' + kk(Q_REV[6]) + 'k</b>.', run: function (a) {
        QJ.forEach(function (r, k) { if (r.dup) a.add('ddsc-p-qj-r' + k, 'ds2-fold'); });
        a.text('ddsc-p-qj-n', '既定の住所 · ' + QO.length + ' 行 · $' + Q_S1); tone(a, 'ddsc-p-qj', 'green');
        a.add('ddsc-p-qspk ddsc-p-qsp ddsc-p-qsl', 'ddsc-p-faint');
        a.rm('ddsc-p-qfix ddsc-p-qfp ddsc-p-qfl', 'ddsc-p-off');
      }, wait: 3200 },
      { line: [15, 16, 17, 18], say: 'ダッシュボードの公開前に実行するチェックを追加します：一意の ID、多対一の結合、そして前日比の変動に対する停止ライン ' + pc(Q_LIMIT) + '.', run: function (a) {
        a.hide('ddsc-p-qd'); a.show('ddsc-p-qv');
      }, wait: 3200 },
      { line: [15, 16, 17, 18], say: '動きが大きすぎる、速すぎる数値は、たいていビジネスの変化ではなくパイプラインの変更です。', run: function (a) {
        a.show('ddsc-p-qmo');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Presenting Results ======================= */
  /* The same cohort case (section 1), turned into one decision slide. */
  var M2 = RC.slice(0, 4).map(function (c, i) { return rRet(i, 2); });
  var SIGN_ALL = sum(RC.map(function (c) { return c.a[0]; }));
  var CELLS = sum(RC.map(function (c) { return c.a.length; }));
  if (M2.map(pc).join() !== '51%,52%,50%,29%' || SIGN_ALL !== 3550 || CELLS !== 21) throw new Error('dsc-presenting: data');
  var RULES = ['結論から', '相手の単位で', '1 つのグラフに 1 つの主張',
    '確信度を伝える', '明確な依頼で締める', '詳細は付録へ'];
  var SX = function (k) { return 22 + k * 62; };
  var sChart = function () {
    var h = ch('', 0, 0, 'コホート別の 2 か月目継続率', 'ddsc-p-axl');
    h += lsvg(270, 172, '<path class="ddsc-p-axis" d="M 8 150 L 262 150"/>');
    M2.forEach(function (v, k) {
      var hh = Math.round(v * 200);
      h += ch('ddsc-p-sb' + k, SX(k), 150 - hh, '', 'ddsc-p-bar ' + (k === R_PROMO ? 'red' : 'blue'), 'width:38px;height:' + hh + 'px;');
      h += ch('ddsc-p-sv' + k, SX(k) - 12, 150 - hh - 18, pc(v), 'ddsc-p-tick ddsc-p-off', 'width:62px;');
      h += ch('', SX(k) - 12, 155, RC[k].m, 'ddsc-p-tick', 'width:62px;');
    });
    return h;
  };
  var sDraft = '<div class="ddsc-p-dt">Q2 コホート継続率分析</div><ul class="ddsc-p-ul">' +
    '<li>' + RC.length + ' コホート、 ' + fmt(SIGN_ALL) + ' 件の登録</li>' +
    '<li>継続率の三角表： ' + CELLS + ' セル</li>' +
    '<li>M1 継続率 ' + pc(R_M1PRE) + ' → ' + pc(R_M1POST) + '</li>' +
    '<li>pivot_table、nunique、対角線</li></ul>' +
    '<div class="ddsc-p-tri">' + RC.map(function (c) { return '<p>' + c.a.map(function () { return '<i></i>'; }).join('') + '</p>'; }).join('') + '</div>';

  S.push({
    level: 'pro', id: 'dsc-presenting', title: '意思決定者への結果の伝え方', pillar: 'コミュニケーション', file: 'slide.py',
    tag: '正しい分析でも、誰も行動しなければ無駄になります。<b>1 枚のスライド</b>を作りましょう：結論を先に、相手の単位で、1 つのグラフ、確信度、そして明確な依頼。',
    code: [
      'n = dict(Jan=400, Feb=500, Mar=400, Apr=800)',
      'p2 = dict(Jan=204, Feb=260, Mar=200, Apr=232)',
      'm2 = {c: p2[c] / n[c] for c in n}',
      'extra = p2["Apr"] - p2["Mar"]   # ' + R_XPAY,
      'per = n["Apr"] * ' + R_BOX + ' / extra     # ' + R_PER,
      '',
      'slide = dict(',
      '  headline=("Stop the free box: +400 signups,"',
      '    f" +{extra} payers, ${per:.0f} each"),',
      '  chart=bar(m2, "Month-2 retention"),',
      '  how_sure="Apr at M2; May at M1 agrees",',
      '  assumptions=["$20 a box", "$60 a month"],',
      '  ask="End the promo; test 50% off box 2",',
      '  appendix=["triangle", "sizes", "checks"],',
      ')',
      'render(slide)   # one slide, one message'
    ].join('\n'),
    html:
      I('ddsc-p-sl', 20, 34,
        ch('ddsc-p-sd', 16, 14, sDraft, 'ddsc-p-draft', 'width:466px;') +
        ch('ddsc-p-sh1', 16, 14, '初回無料ボックスを中止：1 か月目の継続率 ' + pc(R_M1PRE) + ' → ' + pc(R_M1POST) + '.', 'ddsc-p-hl hidden', 'width:466px;') +
        ch('ddsc-p-sh2', 16, 14, '初回無料ボックスを中止：登録は ' + R_XSIGN + ' 件増えたが、有料顧客は <b>' + R_XPAY + ' 人のみ</b>、1 人あたり <b>' + money(R_PER) + ' のコスト</b>。', 'ddsc-p-hl hidden', 'width:466px;') +
        ch('ddsc-p-sc', 16, 76, sChart(), 'hidden', 'width:270px;height:172px;') +
        ch('ddsc-p-sk1', 306, 76, '<b>確信度は？</b> 2 か月目に達した特典コホートは 1 つだけ。5 月の 1 か月目（' + R_M1[4] + '）も同じ傾向を示している。', 'ddsc-p-box hidden', 'width:176px;') +
        ch('ddsc-p-sk2', 306, 170, '<b>前提</b> $' + R_BOX + ' / 無料ボックス 1 個 · $' + R_REV + ' / 有料月あたりの売上', 'ddsc-p-box hidden', 'width:176px;') +
        ch('ddsc-p-sa', 16, 262, '決定：特典を今すぐ終了し、2 箱目 50% オフを試す', 'ddsc-p-ask hidden', 'width:466px;') +
        ch('ddsc-p-sx', 16, 314, '付録：継続率の三角表 · コホートの人数 · クエリとデータチェック', 'ddsc-p-app hidden', 'width:466px;'),
        { w: 500, h: 348, cls: 'ddsc-p-slide hidden' }) +
      I('ddsc-p-sr', 540, 34, '<div class="hd">6 つのルール</div>' +
        RULES.map(function (r, k) { return '<div class="ddsc-p-rule" id="ddsc-p-sr' + k + '"><b>' + (k + 1) + '</b><span>' + r + '</span></div>'; }).join(''),
        { w: 240, cls: 'card gray hidden' }) +
      I('ddsc-p-sq', 540, 276, '<div class="hd">グロース責任者</div><p class="ddsc-p-note" id="ddsc-p-sqt">「それで、無料ボックスの特典は続けるの？」</p>',
        { w: 240, cls: 'card amber hidden' }),
    steps: [
      { line: [0, 1], say: 'コホート事例でのアナリストの最初のスライド：コホートの人数、三角表、手法。すべて正しいのに、グロース責任者は尋ねます：<b>「それで、特典は続けるの？」</b>', run: function (a) {
        a.show('ddsc-p-sl ddsc-p-sr ddsc-p-sq');
      }, wait: 3200 },
      { line: [6, 7], say: 'ルール 1：<b>結論から始める</b>。見出しはテーマではなく提言にします。', run: function (a) {
        a.add('ddsc-p-sd', 'ddsc-p-gone'); a.show('ddsc-p-sh1');
        a.add('ddsc-p-sr0', 'ddsc-p-on');
      }, wait: 2800 },
      { line: [3, 4, 7, 8], say: 'ルール 2：<b>相手の単位を使う</b>。「継続率が 25 ポイント低下」は「登録 ' + R_XSIGN + ' 件、 ' + R_XPAY + ' 人の有料顧客、1 人あたり <b>' + money(R_PER) + '</b>」になります。', run: function (a) {
        a.hide('ddsc-p-sh1'); a.show('ddsc-p-sh2');
        a.add('ddsc-p-sr1', 'ddsc-p-on');
      }, wait: 3200 },
      { line: [2, 9], say: 'ルール 3：見出しを証明する<b>1 つのグラフ</b>：2 か月目の継続率は ' + M2.slice(0, 3).map(pc).join(', ') + '、そして特典コホートでは <b>' + pc(M2[3]) + '</b>。', run: function (a) {
        a.show('ddsc-p-sc');
        M2.forEach(function (v, k) { a.later(k * 200, function () { a.add('ddsc-p-sb' + k, 'on'); a.rm('ddsc-p-sv' + k, 'ddsc-p-off'); }); });
        a.add('ddsc-p-sr2', 'ddsc-p-on');
      }, wait: 3000 },
      { line: [10, 11], say: 'ルール 4：<b>確信度を伝える</b>。2 か月目に達した特典コホートは 1 つだけですが、5 月の 1 か月目も一致しています。金額の裏にある前提を明示しましょう。', run: function (a) {
        a.show('ddsc-p-sk1 ddsc-p-sk2');
        a.add('ddsc-p-sr3', 'ddsc-p-on');
      }, wait: 3200 },
      { line: [12], say: 'ルール 5：<b>明確な依頼で締める</b>：今日、何を決めてほしいのか。', run: function (a) {
        a.show('ddsc-p-sa'); a.flash('ddsc-p-sa', 'pulse');
        a.add('ddsc-p-sr4', 'ddsc-p-on');
      }, wait: 2800 },
      { line: [13], say: 'ルール 6：三角表、手法、チェックも依然として重要なので、尋ねる人のために<b>付録</b>に移します。', run: function (a) {
        a.show('ddsc-p-sx');
        a.add('ddsc-p-sr5', 'ddsc-p-on');
      }, wait: 2800 },
      { line: [15], say: 'これで会議は 2 分で終わります：決定が下され、テストの日程が決まりました。', run: function (a) {
        a.text('ddsc-p-sqt', '「了解。月曜日に終了して、テストを実施しよう。」'); tone(a, 'ddsc-p-sq', 'green');
        a.flash('ddsc-p-sq', 'pulse');
      }, wait: 3000 },
      { line: [15], say: '分析は、誰かがそれに基づいて行動できたときに初めて価値を生みます。', run: function (a) {
        a.show('ddsc-p-smo');
      }, wait: 3400 }
    ]
  });
  S[S.length - 1].html += moral('ddsc-p-smo', '結論から、相手の単位で、1 つのグラフと 1 つの明確な依頼で');

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dsc-cohort-retention': {
      facts: [
        ['コホート', '開始時期（登録月）でまとめた顧客のグループ。各グループを時間とともに追う'],
        ['継続率の三角表', '行 = コホート、列 = 開始からの月数。新しいコホートほどセルが少ない'],
        ['行、列、対角線', '行：1 つのコホートの経過。列：同じ経過月数でのコホート比較。対角線：1 つの暦月'],
        ['コホート効果とカレンダー効果', '新しい行だけの低下は、誰が加わったか（マーケティング、オンボーディング）を示す。対角線に沿った低下は、全員に影響した出来事を示す']
      ],
      pitfalls: [
        '登録数の合計やアクティブユーザーの合計を祝うこと：大きな新規コホートが、各コホートに残る人が減っていることを隠してしまいます。',
        '経過月数の異なるコホートを比べること（5 か月目の 1 月と 1 か月目の 5 月）。',
        'コホートの人数を見ずに割合を読むこと：40 人の 50% はノイズですが、4,000 人の 50% は発見です。'
      ],
      uses: [
        '特典、価格変更、新しいオンボーディングを、それが連れてくる顧客の質で評価する。',
        '売上予測：古いコホートの曲線から、新しいコホートがどう減衰するかを予測する。',
        '獲得チャネルごとの回収期間と顧客生涯価値（LTV）の推定。'
      ],
      interview: [
        { q: '登録数は倍増したのに、売上はほとんど動きませんでした。どう調査しますか？', a: '登録月ごとのコホート継続率表を作ります。同じ経過月数（列）でコホートを比べます。新しいコホートだけ継続率が悪ければ、変化は誰が加わったかにあるので、その時期の獲得施策で何が変わったかを調べます。' },
        { q: 'コホート効果とカレンダー効果はどう見分けますか？', a: 'コホート効果は、変化の後に始まった行全体に現れます。カレンダー効果は対角線に沿って現れます：経過月数に関係なく、すべてのコホートが同じ暦月に下がります。' },
        { q: '特典の効果をどう金額に換算しますか？', a: '特典コホートを通常のコホートと比べます：数か月後に増えた有料顧客数で特典のコストを割ると、増えた顧客 1 人あたりのコストが出ます。それを月間売上で割れば回収期間になります。' }
      ]
    },
    'dsc-kpi-dashboard': {
      facts: [
        ['比率の KPI', '比率を説明する前に、必ず分子と分母を別々に見る'],
        ['構成比の変化（ミックスシフト）', '各セグメントの割合が変わると、どのセグメントも変わらなくても全体が動く'],
        ['レート効果', 'Σ 旧構成比 × (新しい率 − 古い率)：トラフィックが変わらなかったら全体がどう動いたか'],
        ['ミックス効果', 'Σ (新構成比 − 旧構成比) × 新しい率。レート + ミックス = 全体の変化とぴったり一致']
      ],
      pitfalls: [
        'セグメントに分けずに全体を説明すること：シンプソンのパラドックスはこうしてチームをだまします。',
        '偶然に何かが「有意」になるまで、多くの切り口で同時にセグメント化すること。',
        '件数もセグメント別の表示もなく、混合した率だけを示すダッシュボード。'
      ],
      uses: [
        '週次のビジネスレビュー：誰かが動く前に、KPI の動きをすべてレートとミックスで説明する。',
        'マーケティング：新しいキャンペーンは購入意欲の低いトラフィックを連れてきて、全体のコンバージョン率を下げることが多い。',
        '価格と商品構成：すべての商品がより高い価格で売れていても、平均注文額は下がりうる。'
      ],
      interview: [
        { q: 'コンバージョン率が 5.0% から 3.9% に下がりました。最初に何をしますか？', a: '定義を確認し、分子と分母を見ます：注文が減ったのか、セッションが増えたのか。次にチャネル、デバイス、国でセグメント化し、変化をレート効果とミックス効果に分けます。' },
        { q: 'シンプソンのパラドックスとは何ですか？', a: 'すべてのグループに現れる傾向が、グループの大きさが変わったために、グループを合わせると逆転する（または消える）現象です。ここでは、すべてのチャネルが改善したのに全体は下がりました。' },
        { q: 'ダッシュボードをどう作り直しますか？', a: 'セグメント別の KPI をトラフィック構成比の隣に表示し、率だけでなく件数も示し、キャンペーンなどの既知の出来事を注記します。' }
      ]
    },
    'dsc-data-quality': {
      facts: [
        ['結合のファンアウト', 'キーごとに複数一致するテーブルと結合すると行がコピーされ、合計や件数が増える'],
        ['重複', '同じレコードが 2 回読み込まれる。たとえばパイプラインのジョブを再試行した後'],
        ['タイムゾーンのずれ', 'タイムスタンプが UTC と現地時間の間でずれ、注文が間違った日に入る'],
        ['pandas のガード', '<code>merge(..., validate="many_to_one")</code> は右側に重複したキーがあるとエラーを出す']
      ],
      pitfalls: [
        '行数を確認する前に、ビジネス上のストーリーで急な跳ね上がりを説明すること。',
        'パイプラインを直してテストを追加する代わりに、ダッシュボードで数値を手で直すこと。',
        '誰も読まない警告をログに出すだけのチェック。チェックは公開を止めるか、誰かを呼び出さなければなりません。'
      ],
      uses: [
        'パイプラインのデータ契約とテスト：一意キー、非 NULL、行数、範囲のチェック。',
        'KPI の異常アラート：設定した範囲を超える動きがあれば、人が確認するまでダッシュボードを保留する。',
        'インシデント後のレビュー：上流で何が変わったか（新しいテーブル、スキーマ変更、バックフィル）？'
      ],
      interview: [
        { q: 'リリースもないのに売上が一晩で 25% 増えました。どう調査しますか？', a: 'まずデータの問題を疑います。各段階の行数を比べ、キーの一意性、タイムゾーン、最近のスキーマやパイプラインの変更を確認し、行のサンプルで裏付けます。' },
        { q: '結合のファンアウトとは何で、どう防ぎますか？', a: 'キーごとに複数の行と一致し、左側の行を重複させてしまう結合です。先に重複を除くかキーごとに 1 行を選び、結合のカーディナリティ（1 対 1 または多対 1）を検証します。' },
        { q: '売上パイプラインにどんなデータチェックを追加しますか？', a: '一意の注文 ID、ソースと一致する行数、負でない金額、想定したタイムゾーンのタイムスタンプ、そして前日比の大きな変化へのアラートです。' }
      ]
    },
    'dsc-presenting': {
      facts: [
        ['結論から', '見出しは 1 文の提言。根拠はその後に続く'],
        ['相手の単位', '金額、顧客数、時間、リスク。AUC、p 値、モデル名ではない'],
        ['不確実性', '主張の裏にどれだけのデータがあり、何があれば考えを変えるかを伝える'],
        ['依頼', '1 つの明確な決定、担当者、期日']
      ],
      pitfalls: [
        'すべての指標を並べ、決定を聞き手に任せる「結果」スライド。',
        '不確かさを隠すこと：自信過剰な 1 つの数値は、初めて外れたときに信頼を失います。',
        'それぞれ別の主張をする複数のグラフ：聞き手は何も覚えていません。'
      ],
      uses: [
        '数分で決定を下さなければならない運営会議やビジネスレビュー。',
        '1 ページの文書メモ：同じ順序で、結論が先、付録が最後。',
        'あらゆる分析ノートブックやレポートの冒頭のエグゼクティブサマリー。'
      ],
      interview: [
        { q: '技術的な結果を、技術者でないリーダーにどう伝えますか？', a: '提言から始め、効果を金額や顧客数に換算し、それを裏付けるグラフを 1 つ示し、確信度を伝え、明確な依頼で締めくくります。手法の詳細は付録に置きます。' },
        { q: '聞き手を失わずに不確かさをどう伝えますか？', a: '範囲を示すか、主張を支えるデータの量を平易な言葉で伝え、確認のために何を見ていくかを伝えます。' },
        { q: '分析の結果、人気の特典は中止すべきだとわかりました。どう対処しますか？', a: '相手の単位で根拠を示し、特典が実際に達成したことも認め、単なる「ノー」ではなく、より安価なテストを提案します。' }
      ]
    }
  });
})();
