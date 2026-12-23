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
    var h = ch('', 0, 0, 'cohort · signups', 'ddsc-p-axl', 'width:116px;');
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
    h += ch('', R_X0, R_Y0 + 6 * 36 + 4, 'months since signup →', 'ddsc-p-axl', 'width:356px;text-align:center;');
    return h;
  };

  S.push({
    level: 'pro', id: 'dsc-cohort-retention', title: 'Case: Cohort Retention Analysis', pillar: 'Analysis', file: 'cohorts.py',
    tag: 'Signups doubled, so is the business growing? Split customers into <b>signup cohorts</b> and the retention triangle tells the real story.',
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
      I('ddsc-p-rtop', 540, 34, '<div class="hd">dashboard: signups</div>' +
        fld('', 'Jan–Mar', fmt(R_SPRE)) + fld('', 'Apr–Jun', fmt(R_SPOST)) + fld('', 'change', '+' + pc(R_GROW)), { w: 240, cls: 'card blue hidden' }) +
      I('ddsc-p-rm1', 540, 190, '<div class="hd">month-1 retention</div>' +
        fld('', 'Jan–Mar cohorts', pc(R_M1PRE)) + fld('', 'Apr–May cohorts', '<span class="ddsc-p-bad">' + pc(R_M1POST) + '</span>'), { w: 240, cls: 'card red hidden' }) +
      I('ddsc-p-rcmp', 540, 34, '<div class="hd">April vs March cohort</div>' +
        fld('', 'extra signups', '+' + fmt(R_XSIGN)) + fld('', 'extra paying at M2', '+' + R_XPAY) +
        fld('', 'free-box cost', money(R_COST)) +
        fld('', 'per extra customer', '<span class="ddsc-p-bad">' + money(R_PER) + '</span>'), { w: 240, cls: 'card amber hidden' }) +
      I('ddsc-p-rrec', 540, 222, '<div class="hd">recommendation</div>' +
        '<p class="ddsc-p-note">Stop the free box. At $' + R_REV + ' a month, ' + money(R_PER) + ' takes <b>' + f1(R_PAYBACK) + ' months</b> to pay back. Test a smaller offer instead.</p>',
        { w: 240, cls: 'card green hidden' }) +
      I('ddsc-p-rgd', 20, 314, '<b>row</b> = one cohort over time · <b>column</b> = same age · <b>diagonal</b> = same calendar month',
        { w: 500, cls: 'ddsc-p-guide hidden' }) +
      I('ddsc-p-rcz', 20, 300, '<div class="hd">what changed on 1 April</div>' +
        '<p class="ddsc-p-note">Marketing launched “first box free”. Signups doubled, but many new customers only wanted the free box.</p>',
        { w: 500, cls: 'card purple hidden' }) +
      moral('ddsc-p-rmo', 'Judge growth by cohorts, not by the signup total'),
    steps: [
      { line: [0, 1, 2], say: '<b>Brightbox</b> sells meal-kit subscriptions. The growth dashboard celebrates: signups went from <b>' + fmt(R_SPRE) + '</b> in Jan–Mar to <b>' + fmt(R_SPOST) + '</b> in Apr–Jun (+' + pc(R_GROW) + ').', run: function (a) {
        a.show('ddsc-p-rtop');
      }, wait: 2800 },
      { line: [3, 4, 5, 6, 7, 8], say: 'Group customers by the month they signed up: a <b>cohort</b>. Each row starts at month 0 (M0) with all of its signups.', run: function (a) {
        a.show('ddsc-p-rhm');
        RC.forEach(function (c, i) { a.later(i * 120, function () { a.rm(rId(i, 0), 'ddsc-p-hold'); }); });
      }, wait: 2600 },
      { line: [9], say: 'Divide the customers still paying by the cohort size: the <b>retention triangle</b>. Newer cohorts have fewer months, so the table is a triangle.', run: function (a) {
        a.rm(rCells(), 'ddsc-p-hold');
        if (!a.instant) rCells(function (i, j) { return j > 0; }).forEach(function (id, n) { a.later(n * 60, function () { a.flash(id, 'pulse'); }); });
      }, wait: 3000 },
      { line: [9], say: 'Read a <b>row</b> to follow one cohort. January keeps ' + pc(rRet(0, 1)) + ' after one month and settles near ' + pc(rRet(0, 5)) + ' by month 5.', run: function (a) {
        a.add(rCells(function (i) { return i === 0; }).concat('ddsc-p-rl0'), 'ddsc-p-on');
        a.show('ddsc-p-rgd');
      }, wait: 3000 },
      { line: [11], say: 'Read a <b>column</b> to compare cohorts at the same age. Month-1 retention is 61–63% until March, then falls to <b>' + R_M1[3] + '</b> and <b>' + R_M1[4] + '</b>.', run: function (a) {
        a.rm(rCells().concat('ddsc-p-rl0'), 'ddsc-p-on');
        a.add(rCells(function (i, j) { return j === 1; }), 'ddsc-p-on');
        a.add(rCells(function (i, j) { return j === 1 && i >= R_PROMO; }), 'ddsc-p-badc');
        a.show('ddsc-p-rm1');
      }, wait: 3200 },
      { line: [12], say: 'Was something broken for everyone in April? Check the April <b>diagonal</b>: older cohorts kept their normal rates (46%, 52%, 61%). Only the new cohorts are weak.', run: function (a) {
        a.rm(rCells(), 'ddsc-p-on');
        a.add(R_DIAG.map(function (d) { return rId(d[0], d[1]); }), 'ddsc-p-diag');
      }, wait: 3400 },
      { line: [12], say: 'So the change is in <b>who</b> signed up, not in the product. On 1 April marketing launched “first box free”.', run: function (a) {
        a.rm(rCells(), 'ddsc-p-diag');
        a.add(R_POST.map(function (i) { return 'ddsc-p-rl' + i; }), 'ddsc-p-badl');
        a.hide('ddsc-p-rgd'); a.show('ddsc-p-rcz');
      }, wait: 3000 },
      { line: [14, 15, 16, 17], say: 'Put a price on it. April brought <b>' + R_XSIGN + '</b> more signups than March but only <b>' + R_XPAY + '</b> more paying customers at month 2. The free boxes cost <b>' + money(R_COST) + '</b>: <b>' + money(R_PER) + '</b> per extra customer.', run: function (a) {
        a.hide('ddsc-p-rtop ddsc-p-rm1'); a.show('ddsc-p-rcmp');
        a.add([rId(2, 2), rId(3, 2)], 'ddsc-p-on');
      }, wait: 3600 },
      { line: [17], say: 'A box earns $' + R_REV + ' a month, so ' + money(R_PER) + ' takes <b>' + f1(R_PAYBACK) + ' months</b> to pay back. The recommendation: stop the free box and test a smaller offer.', run: function (a) {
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
      kRow(0, 'week 1') + kRow(1, 'rate effect') + kRow(2, 'mix effect') + kRow(3, 'week 2') +
      kDot(0, K_CR[0], 'blue') + kSeg(1, K_CR[0], K_MID, 'green', pp(K_RATE)) + kSeg(2, K_MID, K_CR[1], 'red', pp(K_MIX)) + kDot(3, K_CR[1], 'purple');
  };
  var kRows = function (w) {
    return KC.map(function (c) { return (w ? [] : [c.k]).concat([fmt(c.s[w]), String(c.o[w]), p2(kCr(c, w))]); });
  };
  var kMixBar = function (w) {
    return '<div class="ddsc-p-mixr"><i>week ' + (w + 1) + '</i><span class="ddsc-p-mixb">' + KC.map(function (c, k) {
      return '<u id="ddsc-p-km' + w + k + '" class="' + (k ? 'purple' : 'blue') + '" style="width:0%">' + pc(kSh(c, w)) + '</u>';
    }).join('') + '</span></div>';
  };

  S.push({
    level: 'pro', id: 'dsc-kpi-dashboard', title: 'Case: Why Did the KPI Drop?', pillar: 'Analysis', file: 'kpi_drop.py',
    tag: 'Conversion fell, yet every channel got better. Split a KPI change into a <b>rate effect</b> and a <b>mix effect</b> before you explain it.',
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
      tile('ddsc-p-kt0', 20, 'conversion rate', p2(K_CR[0]) + ' → ' + p2(K_CR[1]), '▼ ' + pp(K_DIFF).slice(1), 'red') +
      tile('ddsc-p-kt1', 280, 'sessions', fmt(K_S[0]) + ' → ' + fmt(K_S[1]), '▲ ' + pc(K_SG), 'gray') +
      tile('ddsc-p-kt2', 540, 'orders', K_O[0] + ' → ' + K_O[1], '▲ ' + pc(K_OG), 'gray') +
      I('ddsc-p-kal', 20, 132, '#growth: “Is checkout broken?”', { cls: 'chip big red hidden' }) +
      tbl('ddsc-p-ka', 20, 136, 'week 1', [['channel', 84], ['sessions', 76], ['orders', 64], ['CR', 76]], kRows(0), 'blue hidden') +
      tbl('ddsc-p-kb', 330, 136, 'week 2', [['sessions', 76], ['orders', 64], ['CR', 86]], kRows(1), 'purple hidden') +
      I('ddsc-p-kmix', 576, 136, '<div class="hd">traffic mix</div>' + kMixBar(0) + kMixBar(1) +
        '<div class="ddsc-p-leg"><span class="blue"></span>search <span class="purple"></span>social</div>', { w: 204, cls: 'card gray hidden' }) +
      I('ddsc-p-kwf', 20, 266, kWf(), { w: 510, h: 120, cls: 'hidden' }) +
      I('ddsc-p-kv', 556, 266, '<div class="hd">diagnosis</div>' +
        '<p class="ddsc-p-note">Not a checkout bug. A paid social campaign added ' + fmt(K_S[1] - K_S[0]) + ' low-intent sessions. Show CR by channel next to the mix.</p>',
        { w: 224, cls: 'card green hidden' }) +
      moral('ddsc-p-kmo', 'A KPI can fall while every segment improves: check the mix'),
    steps: [
      { line: [3, 4], say: 'Monday at <b>Brightbox</b>: the dashboard says conversion fell from <b>' + p2(K_CR[0]) + '</b> to <b>' + p2(K_CR[1]) + '</b>. Someone asks if checkout is broken.', run: function (a) {
        a.show('ddsc-p-kt0 ddsc-p-kal'); a.flash('ddsc-p-kt0', 'shake');
      }, wait: 2800 },
      { line: [3, 4], say: 'First check the definition: orders ÷ sessions. Orders <b>rose</b> ' + K_O[0] + ' → ' + K_O[1] + ', but sessions jumped ' + fmt(K_S[0]) + ' → ' + fmt(K_S[1]) + '. The drop comes from the denominator.', run: function (a) {
        a.show('ddsc-p-kt1 ddsc-p-kt2');
        tone(a, 'ddsc-p-kt2', 'green'); tone(a, 'ddsc-p-kt1', 'amber');
      }, wait: 3000 },
      { line: [6, 7], say: 'Split the same numbers by channel. In week 1, search converts at <b>' + p2(kCr(KC[0], 0)) + '</b> and social at <b>' + p2(kCr(KC[1], 0)) + '</b>.', run: function (a) {
        a.hide('ddsc-p-kal'); a.show('ddsc-p-ka');
      }, wait: 2800 },
      { line: [7], say: 'Week 2: search rose to <b>' + p2(kCr(KC[0], 1)) + '</b> and social to <b>' + p2(kCr(KC[1], 1)) + '</b>. Every channel got better, yet the total fell.', run: function (a) {
        a.show('ddsc-p-kb');
        a.add('ddsc-p-kb-r0-c2 ddsc-p-kb-r1-c2', 'ds2-ok');
      }, wait: 3000 },
      { line: [8, 9], say: 'The reason is the <b>mix</b>. A paid social campaign moved social from <b>' + pc(kSh(KC[1], 0)) + '</b> to <b>' + pc(kSh(KC[1], 1)) + '</b> of sessions, and social converts far less.', run: function (a) {
        a.show('ddsc-p-kmix');
        [0, 1].forEach(function (w) { KC.forEach(function (c, k) { a.css('ddsc-p-km' + w + k, 'width', (kSh(c, w) * 100) + '%'); }); });
        a.add('ddsc-p-ka-r1 ddsc-p-kb-r1', 'ds2-tint'); tone(a, 'ddsc-p-ka', 'purple');
      }, wait: 3200 },
      { line: [10, 12], say: 'Split the change in two. <b>Rate effect</b>: keep week 1 traffic shares and apply the new rates: <b>' + pp(K_RATE) + '</b>.', run: function (a) {
        a.rm('ddsc-p-ka-r1 ddsc-p-kb-r1', 'ds2-tint'); tone(a, 'ddsc-p-ka', 'blue');
        a.show('ddsc-p-kwf ddsc-p-kw0 ddsc-p-kw1 ddsc-p-ks0 ddsc-p-kl0');
        a.later(400, function () { a.show('ddsc-p-ks1 ddsc-p-kl1'); a.rm('ddsc-p-kc0', 'ddsc-p-off'); });
      }, wait: 3000 },
      { line: [13], say: '<b>Mix effect</b>: apply the week 2 rates to the change in traffic shares: <b>' + pp(K_MIX) + '</b>.', run: function (a) {
        a.show('ddsc-p-kw2 ddsc-p-ks2 ddsc-p-kl2'); a.rm('ddsc-p-kc1', 'ddsc-p-off');
      }, wait: 2800 },
      { line: [14, 15], say: 'They add up exactly: ' + p2(K_CR[0]) + ' ' + pp(K_RATE).replace(' pp', '') + ' ' + pp(K_MIX).replace(' pp', '') + ' = <b>' + p2(K_CR[1]) + '</b>. Not a bug: the campaign brought cheaper, low-intent traffic.', run: function (a) {
        a.show('ddsc-p-kw3 ddsc-p-ks3 ddsc-p-kl3'); a.rm('ddsc-p-kc2', 'ddsc-p-off');
        a.show('ddsc-p-kv');
      }, wait: 3400 },
      { line: [14, 15], say: 'Before you explain a KPI move, split it into rate and mix, and show both on the dashboard.', run: function (a) {
        a.show('ddsc-p-kmo');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Case: A Data Quality Incident ======================= */
  var QD = ['Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue'];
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
    h += ch('', 14, -2, 'daily revenue on the dashboard, $k', 'ddsc-p-axl');
    QD.forEach(function (d, k) { h += ch('', QX(k) - 25, 123, d, 'ddsc-p-tick', 'width:50px;'); });
    Q_REV.slice(0, 6).forEach(function (v, k) { h += ch('', QX(k) - 25, QY(v) - 20, kk(v), 'ddsc-p-tick', 'width:50px;'); });
    h += ch('ddsc-p-qsl', QX(6) - 100, QY(Q_BAD) - 8, kk(Q_BAD) + ' ▲' + pc(Q_JUMP), 'ddsc-p-axl red', 'width:88px;text-align:right;');
    h += ch('ddsc-p-qfl', QX(6) + 10, QY(Q_REV[6]) - 8, kk(Q_REV[6]), 'ddsc-p-axl green ddsc-p-off');
    return h;
  };
  var SUS = ['duplicate rows', 'timezone shift', 'join fan-out'];
  var qSus = function (a, k, ok) {
    a.set('ddsc-p-qs' + k + 'v', ok ? 'ruled out' : 'found');
    tone(a, 'ddsc-p-qs' + k + 'v', ok ? 'green' : 'red');
  };
  var qDetail = function (a, t, head, body) {
    a.text('ddsc-p-qdh', head); a.text('ddsc-p-qdb', body); tone(a, 'ddsc-p-qd', t); a.show('ddsc-p-qd');
  };

  S.push({
    level: 'pro', id: 'dsc-data-quality', title: 'Case: A Data Quality Incident', pillar: 'Data quality', file: 'revenue_check.py',
    tag: 'Revenue jumped 25% overnight and nothing launched. Rule out the usual suspects, find the <b>join fan-out</b>, then add checks so it cannot happen silently again.',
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
      I('ddsc-p-qsu', 540, 34, '<div class="hd">suspects</div>' +
        SUS.map(function (s, k) { return '<div class="field"><i>' + s + '</i><b id="ddsc-p-qs' + k + 'v" class="ddsc-p-st amber">to check</b></div>'; }).join(''),
        { w: 240, cls: 'card amber hidden' }) +
      I('ddsc-p-qd', 540, 176, '<div class="hd" id="ddsc-p-qdh"></div><div id="ddsc-p-qdb"></div>', { w: 240, cls: 'card gray hidden' }) +
      tbl('ddsc-p-qo', 20, 182, 'orders · ' + QO.length + ' rows · $' + Q_S1, [['order_id', 70], ['customer', 74], ['amount', 66]],
        QO.map(function (o) { return [o[0], o[1], '$' + o[2]]; }), 'blue hidden') +
      tbl('ddsc-p-qj', 250, 182, 'orders ⋈ addr · ' + QJ.length + ' rows · $' + Q_S2, [['order_id', 64], ['customer', 70], ['address', 74], ['amount', 62]],
        QJ.map(function (r) { return [r.o[0], r.o[1], r.ad, '$' + r.o[2]]; }), 'red hidden') +
      I('ddsc-p-qv', 540, 176, '<div class="hd">checks before publishing</div>' +
        fld('', 'order_id unique', '✓') + fld('', 'many_to_one join', '✓') + fld('', 'day-on-day &lt; ' + pc(Q_LIMIT), '✓') +
        '<p class="ddsc-p-note">Tuesday’s ' + pc(Q_JUMP) + ' jump would have stopped the publish and paged the analyst.</p>',
        { w: 240, cls: 'card green hidden' }) +
      moral('ddsc-p-qmo', 'A sudden KPI jump is a data bug until proven otherwise'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'Tuesday morning at <b>Brightbox</b>: the revenue dashboard shows <b>$' + kk(Q_BAD) + 'k</b>, up ' + pc(Q_JUMP) + ' on Monday. Nothing launched. Treat it as a possible data bug first.', run: function (a) {
        a.show('ddsc-p-qch'); a.flash('ddsc-p-qch', 'shake');
      }, wait: 3000 },
      { line: [3, 4], say: 'List the usual suspects: <b>duplicate rows</b>, a <b>timezone shift</b> that moves orders into the wrong day, or a <b>join fan-out</b> that copies rows.', run: function (a) {
        a.show('ddsc-p-qsu');
      }, wait: 2800 },
      { line: [6], say: 'Duplicates? The raw orders table has ' + fmt(QN[6]) + ' rows and ' + fmt(QN[6]) + ' unique order ids. Ruled out.', run: function (a) {
        qSus(a, 0, true);
        qDetail(a, 'green', 'check 1 · duplicates', fld('', 'rows', fmt(QN[6])) + fld('', 'unique order_id', fmt(QN[6])));
      }, wait: 2800 },
      { line: [7], say: 'Timezone? Timestamps are still UTC, and Tuesday has ' + fmt(QN[6]) + ' orders against ' + fmt(QN[5]) + ' on Monday: a normal day. Ruled out.', run: function (a) {
        qSus(a, 1, true);
        qDetail(a, 'green', 'check 2 · timezone', fld('', 'timestamps', 'UTC') + fld('', 'orders Mon / Tue', fmt(QN[5]) + ' / ' + fmt(QN[6])));
      }, wait: 2800 },
      { line: [8], say: 'But the revenue query sums <b>' + fmt(Q_ROWS) + '</b> rows, not ' + fmt(QN[6]) + '. Something adds rows after the source table.', run: function (a) {
        qDetail(a, 'red', 'check 3 · row counts', fld('', 'orders table', fmt(QN[6])) + fld('', 'revenue query', '<span class="ddsc-p-bad">' + fmt(Q_ROWS) + '</span>'));
        a.show('ddsc-p-qo');
      }, wait: 2800 },
      { line: [2, 3], say: 'The query joins orders to addresses. A new feature lets customers save several addresses, so the orders of c9 and c2 now appear <b>twice</b>.', run: function (a) {
        a.show('ddsc-p-qj'); qSus(a, 2, false);
        QJ.forEach(function (r, k) { if (r.dup) a.add('ddsc-p-qj-r' + k, 'ds2-warn'); });
      }, wait: 3200 },
      { line: [10, 11, 12, 13], say: 'Fix: join only the default address, and use <code>validate="many_to_one"</code> so pandas fails if a join ever multiplies rows. Tuesday is really <b>$' + kk(Q_REV[6]) + 'k</b>.', run: function (a) {
        QJ.forEach(function (r, k) { if (r.dup) a.add('ddsc-p-qj-r' + k, 'ds2-fold'); });
        a.text('ddsc-p-qj-n', 'default addr · ' + QO.length + ' rows · $' + Q_S1); tone(a, 'ddsc-p-qj', 'green');
        a.add('ddsc-p-qspk ddsc-p-qsp ddsc-p-qsl', 'ddsc-p-faint');
        a.rm('ddsc-p-qfix ddsc-p-qfp ddsc-p-qfl', 'ddsc-p-off');
      }, wait: 3200 },
      { line: [15, 16, 17, 18], say: 'Add checks that run before the dashboard publishes: unique ids, a many-to-one join, and a stop on any day-on-day move over ' + pc(Q_LIMIT) + '.', run: function (a) {
        a.hide('ddsc-p-qd'); a.show('ddsc-p-qv');
      }, wait: 3200 },
      { line: [15, 16, 17, 18], say: 'Numbers that move too much, too fast, are usually a pipeline change, not a business change.', run: function (a) {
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
  var RULES = ['Answer first', 'Use their units', 'One chart, one point',
    'Say how sure you are', 'End with a clear ask', 'Details to the appendix'];
  var SX = function (k) { return 22 + k * 62; };
  var sChart = function () {
    var h = ch('', 0, 0, 'month-2 retention by cohort', 'ddsc-p-axl');
    h += lsvg(270, 172, '<path class="ddsc-p-axis" d="M 8 150 L 262 150"/>');
    M2.forEach(function (v, k) {
      var hh = Math.round(v * 200);
      h += ch('ddsc-p-sb' + k, SX(k), 150 - hh, '', 'ddsc-p-bar ' + (k === R_PROMO ? 'red' : 'blue'), 'width:38px;height:' + hh + 'px;');
      h += ch('ddsc-p-sv' + k, SX(k) - 12, 150 - hh - 18, pc(v), 'ddsc-p-tick ddsc-p-off', 'width:62px;');
      h += ch('', SX(k) - 12, 155, RC[k].m, 'ddsc-p-tick', 'width:62px;');
    });
    return h;
  };
  var sDraft = '<div class="ddsc-p-dt">Q2 cohort retention analysis</div><ul class="ddsc-p-ul">' +
    '<li>' + RC.length + ' cohorts, ' + fmt(SIGN_ALL) + ' signups</li>' +
    '<li>retention triangle: ' + CELLS + ' cells</li>' +
    '<li>M1 retention ' + pc(R_M1PRE) + ' → ' + pc(R_M1POST) + '</li>' +
    '<li>pivot_table, nunique, diagonals</li></ul>' +
    '<div class="ddsc-p-tri">' + RC.map(function (c) { return '<p>' + c.a.map(function () { return '<i></i>'; }).join('') + '</p>'; }).join('') + '</div>';

  S.push({
    level: 'pro', id: 'dsc-presenting', title: 'Presenting Results to Decision Makers', pillar: 'Communication', file: 'slide.py',
    tag: 'A correct analysis that nobody acts on is wasted. Build <b>one slide</b>: the answer first, in their units, with one chart, how sure you are, and a clear ask.',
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
        ch('ddsc-p-sh1', 16, 14, 'Stop the free first box: month-1 retention fell from ' + pc(R_M1PRE) + ' to ' + pc(R_M1POST) + '.', 'ddsc-p-hl hidden', 'width:466px;') +
        ch('ddsc-p-sh2', 16, 14, 'Stop the free first box: it added ' + R_XSIGN + ' signups but only <b>' + R_XPAY + ' paying customers</b>, at <b>' + money(R_PER) + ' each</b>.', 'ddsc-p-hl hidden', 'width:466px;') +
        ch('ddsc-p-sc', 16, 76, sChart(), 'hidden', 'width:270px;height:172px;') +
        ch('ddsc-p-sk1', 306, 76, '<b>How sure?</b> One promo cohort at month 2. May at month 1 (' + R_M1[4] + ') points the same way.', 'ddsc-p-box hidden', 'width:176px;') +
        ch('ddsc-p-sk2', 306, 170, '<b>Assumptions</b> $' + R_BOX + ' per free box · $' + R_REV + ' revenue per paying month', 'ddsc-p-box hidden', 'width:176px;') +
        ch('ddsc-p-sa', 16, 262, 'Decision: end the promo now; test 50% off the second box', 'ddsc-p-ask hidden', 'width:466px;') +
        ch('ddsc-p-sx', 16, 314, 'Appendix: retention triangle · cohort sizes · query and data checks', 'ddsc-p-app hidden', 'width:466px;'),
        { w: 500, h: 348, cls: 'ddsc-p-slide hidden' }) +
      I('ddsc-p-sr', 540, 34, '<div class="hd">six rules</div>' +
        RULES.map(function (r, k) { return '<div class="ddsc-p-rule" id="ddsc-p-sr' + k + '"><b>' + (k + 1) + '</b><span>' + r + '</span></div>'; }).join(''),
        { w: 240, cls: 'card gray hidden' }) +
      I('ddsc-p-sq', 540, 276, '<div class="hd">Head of Growth</div><p class="ddsc-p-note" id="ddsc-p-sqt">“So do we keep the free-box promo?”</p>',
        { w: 240, cls: 'card amber hidden' }),
    steps: [
      { line: [0, 1], say: 'The analyst’s first slide for the cohort case: cohort counts, a triangle, the method. All correct, and the Head of Growth asks: <b>“So do we keep the promo?”</b>', run: function (a) {
        a.show('ddsc-p-sl ddsc-p-sr ddsc-p-sq');
      }, wait: 3200 },
      { line: [6, 7], say: 'Rule 1: <b>lead with the answer</b>. The headline is the recommendation, not the topic.', run: function (a) {
        a.add('ddsc-p-sd', 'ddsc-p-gone'); a.show('ddsc-p-sh1');
        a.add('ddsc-p-sr0', 'ddsc-p-on');
      }, wait: 2800 },
      { line: [3, 4, 7, 8], say: 'Rule 2: <b>use their units</b>. “Retention fell 25 points” becomes ' + R_XSIGN + ' signups, ' + R_XPAY + ' paying customers and <b>' + money(R_PER) + '</b> each.', run: function (a) {
        a.hide('ddsc-p-sh1'); a.show('ddsc-p-sh2');
        a.add('ddsc-p-sr1', 'ddsc-p-on');
      }, wait: 3200 },
      { line: [2, 9], say: 'Rule 3: <b>one chart</b> that proves the headline: month-2 retention, ' + M2.slice(0, 3).map(pc).join(', ') + ', then <b>' + pc(M2[3]) + '</b> for the promo cohort.', run: function (a) {
        a.show('ddsc-p-sc');
        M2.forEach(function (v, k) { a.later(k * 200, function () { a.add('ddsc-p-sb' + k, 'on'); a.rm('ddsc-p-sv' + k, 'ddsc-p-off'); }); });
        a.add('ddsc-p-sr2', 'ddsc-p-on');
      }, wait: 3000 },
      { line: [10, 11], say: 'Rule 4: <b>say how sure you are</b>. Only one promo cohort has reached month 2, but May’s month 1 agrees. Name the assumptions behind the money.', run: function (a) {
        a.show('ddsc-p-sk1 ddsc-p-sk2');
        a.add('ddsc-p-sr3', 'ddsc-p-on');
      }, wait: 3200 },
      { line: [12], say: 'Rule 5: <b>end with a clear ask</b>: what you want decided, today.', run: function (a) {
        a.show('ddsc-p-sa'); a.flash('ddsc-p-sa', 'pulse');
        a.add('ddsc-p-sr4', 'ddsc-p-on');
      }, wait: 2800 },
      { line: [13], say: 'Rule 6: the triangle, the method and the checks still matter, so they move to the <b>appendix</b> for anyone who asks.', run: function (a) {
        a.show('ddsc-p-sx');
        a.add('ddsc-p-sr5', 'ddsc-p-on');
      }, wait: 2800 },
      { line: [15], say: 'Now the meeting takes two minutes: the decision is made and the test is scheduled.', run: function (a) {
        a.text('ddsc-p-sqt', '“Agreed. End it on Monday and run the test.”'); tone(a, 'ddsc-p-sq', 'green');
        a.flash('ddsc-p-sq', 'pulse');
      }, wait: 3000 },
      { line: [15], say: 'The analysis earns its value only when someone can act on it.', run: function (a) {
        a.show('ddsc-p-smo');
      }, wait: 3400 }
    ]
  });
  S[S.length - 1].html += moral('ddsc-p-smo', 'Answer first, in their units, with one chart and one clear ask');

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dsc-cohort-retention': {
      facts: [
        ['Cohort', 'Customers grouped by when they started (signup month); you follow each group over time'],
        ['Retention triangle', 'Rows = cohorts, columns = months since start; newer cohorts have fewer cells'],
        ['Row, column, diagonal', 'Row: one cohort ageing. Column: cohorts compared at the same age. Diagonal: one calendar month'],
        ['Cohort vs calendar effect', 'A drop in new rows only points to who joined (marketing, onboarding); a drop along a diagonal points to an event that hit everyone']
      ],
      pitfalls: [
        'Celebrating total signups or total active users: a big new cohort hides that each cohort keeps fewer people.',
        'Comparing cohorts at different ages (January at month 5 vs May at month 1).',
        'Reading a percentage without the cohort size: 50% of 40 people is noise, 50% of 4,000 is a finding.'
      ],
      uses: [
        'Judging a promotion, a pricing change or a new onboarding flow by the quality of the customers it brings.',
        'Forecasting revenue: older cohorts’ curves predict how newer cohorts will decay.',
        'Payback and customer lifetime value (LTV) estimates per acquisition channel.'
      ],
      interview: [
        { q: 'Signups doubled but revenue barely moved. How would you investigate?', a: 'Build a cohort retention table by signup month. Compare cohorts at the same age (columns). If only the new cohorts retain worse, the change is in who joined, so look at what changed in acquisition at that time.' },
        { q: 'How do you tell a cohort effect from a calendar effect?', a: 'A cohort effect shows up in whole rows that start after a change. A calendar effect shows up along a diagonal: every cohort drops in the same calendar month, whatever its age.' },
        { q: 'How would you put a price on a promotion?', a: 'Compare the promo cohort with a normal one: extra paying customers after a few months, divided into the promo cost, gives cost per extra customer; divide by monthly revenue for the payback time.' }
      ]
    },
    'dsc-kpi-dashboard': {
      facts: [
        ['Ratio KPI', 'Always look at the numerator and the denominator separately before explaining the ratio'],
        ['Mix shift', 'The share of each segment changes, which moves the total even when no segment changes'],
        ['Rate effect', 'Σ old share × (new rate − old rate): what the total would do if traffic were unchanged'],
        ['Mix effect', 'Σ (new share − old share) × new rate; rate + mix = the total change exactly']
      ],
      pitfalls: [
        'Explaining a total without segmenting it: this is how Simpson’s paradox fools teams.',
        'Segmenting by many dimensions at once until something “significant” appears by chance.',
        'Dashboards that show only the blended rate, with no counts and no segment view.'
      ],
      uses: [
        'Weekly business reviews: explain every KPI move as rate vs mix before anyone acts.',
        'Marketing: new campaigns often bring lower-intent traffic that lowers blended conversion.',
        'Pricing and product mix: average order value can fall while every product sells at a higher price.'
      ],
      interview: [
        { q: 'Conversion dropped from 5.0% to 3.9%. What do you do first?', a: 'Check the definition and look at numerator and denominator: did orders fall or did sessions grow? Then segment by channel, device and country, and split the change into rate and mix effects.' },
        { q: 'What is Simpson’s paradox?', a: 'A trend that appears in every group reverses (or disappears) when the groups are combined, because the group sizes changed. Here every channel improved but the total fell.' },
        { q: 'How would you redesign the dashboard?', a: 'Show the KPI by segment next to the traffic mix, show counts as well as rates, and annotate known events such as campaigns.' }
      ]
    },
    'dsc-data-quality': {
      facts: [
        ['Join fan-out', 'A join to a table with several matches per key copies rows, so sums and counts grow'],
        ['Duplicates', 'The same record loaded twice, for example after a retried pipeline job'],
        ['Timezone shift', 'Timestamps moved between UTC and local time, so orders land on the wrong day'],
        ['pandas guard', '<code>merge(..., validate="many_to_one")</code> raises an error when the right side has duplicate keys']
      ],
      pitfalls: [
        'Explaining a sudden jump with a business story before checking row counts.',
        'Fixing the number by hand in the dashboard instead of fixing the pipeline and adding a test.',
        'Checks that only log a warning nobody reads; a check must stop the publish or page someone.'
      ],
      uses: [
        'Data contracts and tests in pipelines: unique keys, not-null, row-count and range checks.',
        'Anomaly alerts on KPIs: any move beyond a set band holds the dashboard until a human looks.',
        'Post-incident reviews: what changed upstream (a new table, a schema change, a backfill)?'
      ],
      interview: [
        { q: 'Revenue is up 25% overnight with no launch. How do you investigate?', a: 'Assume a data issue first. Compare row counts at each step, check key uniqueness, timezones and recent schema or pipeline changes, then confirm with a sample of rows.' },
        { q: 'What is a join fan-out and how do you prevent it?', a: 'A join that matches several rows per key and so duplicates the left rows. Deduplicate or pick one row per key first, and validate the join cardinality (one-to-one or many-to-one).' },
        { q: 'Which data checks would you add to a revenue pipeline?', a: 'Unique order ids, a row count that matches the source, non-negative amounts, timestamps in the expected timezone, and an alert on large day-on-day changes.' }
      ]
    },
    'dsc-presenting': {
      facts: [
        ['Answer first', 'The headline is the recommendation in one sentence; the evidence follows'],
        ['Their units', 'Money, customers, hours or risk; not AUC, p-values or model names'],
        ['Uncertainty', 'Say how much data stands behind the claim and what would change your mind'],
        ['The ask', 'One clear decision, an owner and a date']
      ],
      pitfalls: [
        'A “results” slide that lists every metric and leaves the decision to the audience.',
        'Hiding uncertainty: one over-confident number loses trust the first time it misses.',
        'Several charts that each make a different point; the audience remembers none.'
      ],
      uses: [
        'Steering meetings and business reviews where a decision has to be made in minutes.',
        'Written one-page memos: same order, answer first, appendix last.',
        'Executive summaries at the top of any analysis notebook or report.'
      ],
      interview: [
        { q: 'How do you present a technical result to non-technical leaders?', a: 'Lead with the recommendation, translate the effect into money or customers, show one chart that supports it, state how sure you are, and finish with a clear ask. Keep method details in an appendix.' },
        { q: 'How do you communicate uncertainty without losing the audience?', a: 'Give a range or say how much data supports the claim, in plain words, and what you will watch to confirm it.' },
        { q: 'Your analysis says the popular promo should stop. How do you handle it?', a: 'Show the evidence in their units, acknowledge what the promo did achieve, and propose a cheaper test rather than only a “no”.' }
      ]
    }
  });
})();
