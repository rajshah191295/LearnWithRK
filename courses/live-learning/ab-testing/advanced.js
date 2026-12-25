/* Experimentation & A/B Testing track: Advanced lessons (level 'adv').
 * CUPED variance reduction · multiple testing (Bonferroni, Benjamini-Hochberg) · novelty and primacy effects.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with match()).
 * Every step paints its full end state (vis() + state()), so jumping lands on the same picture as playback.
 * Every class and id starts with abx- (shared CSS: core.css, intermediate.css; this level: advanced.css).
 * People, companies and figures are fictional examples (Komorebi Market is an invented online grocer). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var pc = function (v, d) { return (100 * v).toFixed(d === undefined ? 1 : d) + '%'; };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* match(lines, text...) -> indexes of the code lines that contain each text (code is never translated) */
  var match = function (lines) {
    var out = [];
    for (var i = 1; i < arguments.length; i++) {
      var k = -1;
      for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[i]) >= 0) { k = j; break; }
      if (k < 0) throw new Error('abx: code line not found: ' + arguments[i]);
      out.push(k);
    }
    return out;
  };
  /* spec: [from, to, ids] with `to` exclusive -> ids visible at step k */
  var vis = function (k, spec) {
    var on = [];
    spec.forEach(function (s) { if (k >= s[0] && k < s[1]) on = on.concat(Array.isArray(s[2]) ? s[2] : s[2].split(' ')); });
    return on;
  };
  var allOf = function (spec) {
    var all = [];
    spec.forEach(function (s) { (Array.isArray(s[2]) ? s[2] : s[2].split(' ')).forEach(function (id) { if (all.indexOf(id) < 0) all.push(id); }); });
    return all;
  };
  var steps = function (o) {
    var all = allOf(o.spec);
    return o.says.map(function (say, k) {
      return {
        line: o.lines[k], say: say, wait: (o.waits && o.waits[k]) || 3600,
        run: function (a) {
          var on = vis(k, o.spec);
          var off = all.filter(function (id) { return on.indexOf(id) < 0; });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          if (o.state) o.state(a, k);
        }
      };
    });
  };
  /* vertical bars: items = [[caption, tone], ...]; bar k has ids pre+k+'f' (fill) and pre+k+'v' (value) */
  var vbars = function (pre, items, h) {
    return '<div class="abx-vbs" style="height:' + h + 'px">' + items.map(function (it, k) {
      return '<div class="abx-vb ' + it[1] + '"><b class="abx-vv" id="' + pre + k + 'v">–</b>' +
        '<span class="abx-vt"><i id="' + pre + k + 'f"></i></span><small class="abx-vc">' + it[0] + '</small></div>';
    }).join('') + '</div>';
  };
  var bar = function (a, id, frac, txt) {
    a.css(id + 'f', 'height', (100 * Math.max(0, Math.min(1, frac))).toFixed(1) + '%');
    a.text(id + 'v', txt);
  };

  var wire = LL.wire;
  var hrow = function (id, x, y, w, label, t) {
    return I(id, x, y, '<span class="abx-hn">' + label + '</span><span class="abx-ht"><i id="' + id + 'f"></i></span><b class="abx-hv" id="' + id + 'v">–</b>',
      { w: w, h: 38, cls: 'abx-row ' + t + ' hidden' });
  };
  var hset = function (a, id, frac, txt) {
    a.css(id + 'f', 'width', (100 * Math.max(0, Math.min(1, frac))).toFixed(1) + '%');
    a.text(id + 'v', txt);
  };
  var mean = function (v) { return v.reduce(function (s, x) { return s + x; }, 0) / v.length; };
  var svar = function (v) { var m = mean(v); return v.reduce(function (s, x) { return s + (x - m) * (x - m); }, 0) / (v.length - 1); };

  var S = [];

  /* ======================= 1. CUPED ======================= */
  var C_X = [1200, 3400, 800, 5200, 2600, 4100, 1800, 2900];   /* yen spent the month before the test */
  var C_Y = [2700, 2300, 2100, 3900, 3800, 3300, 2500, 2600];   /* yen spent in the test month */
  var C_MX = mean(C_X), C_MY = mean(C_Y);
  var C_COV = C_X.reduce(function (s, x, i) { return s + (x - C_MX) * (C_Y[i] - C_MY); }, 0) / (C_X.length - 1);
  var C_TH = C_COV / svar(C_X), C_RHO = C_COV / Math.sqrt(svar(C_X) * svar(C_Y));
  var C_ADJ = C_Y.map(function (y, i) { return y - C_TH * (C_X[i] - C_MX); });
  var C_VY = svar(C_Y), C_VA = svar(C_ADJ), C_CUT = 1 - C_VA / C_VY, C_N = Math.round(31231 * C_VA / C_VY);
  if (C_MX !== 2750 || C_MY !== 2900 || C_TH.toFixed(2) !== '0.30' || C_RHO.toFixed(2) !== '0.66' || Math.round(C_VY) !== 465714 ||
    Math.round(C_VA) !== 263405 || Math.round(100 * C_CUT) !== 43 || C_N !== 17664 || Math.abs(C_CUT - C_RHO * C_RHO) > 1e-9 ||
    C_ADJ.map(Math.round).join() !== '3170,2103,2691,3157,3845,2891,2788,2555') throw new Error('cuped: data');
  var cpx = function (x) { return 40 + x / 6000 * 330; }, cpy = function (y) { return 320 - (y - 1500) / 3000 * 250; };
  var csx = function (v) { return 430 + (v - 1500) / 3000 * 320; };
  var cDots = C_X.map(function (x, i) { return 'abx-c-p' + i; });
  var cRaw = C_X.map(function (x, i) { return 'abx-c-r' + i; });
  var cAdj = C_X.map(function (x, i) { return 'abx-c-a' + i; });
  var C_CODE = [
    '# Komorebi · spend per user (yen) · 8 example users',
    'X = [1200, 3400, 800, 5200, 2600, 4100, 1800, 2900]  # month before',
    'Y = [2700, 2300, 2100, 3900, 3800, 3300, 2500, 2600]  # test month',
    'from statistics import mean, variance, covariance, correlation',
    'rho = correlation(X, Y)                    # 0.66',
    'theta = covariance(X, Y) / variance(X)     # 0.30',
    'mx = mean(X)                               # 2750',
    'adj = [y - theta * (x - mx) for x, y in zip(X, Y)]',
    'print(round(variance(Y)), round(variance(adj)))',
    '# 465714 263405 -> 43% less variance = rho ** 2',
    'n_needed = round(31_231 * variance(adj) / variance(Y))  # 17664',
    '# X must be measured BEFORE assignment; same theta for both arms'
  ];
  S.push({
    level: 'adv', id: 'cuped', title: 'CUPED: Less Noise from Pre-Test Data', pillar: 'Sensitivity', file: 'cuped.py',
    tag: 'Much of the spread in a metric was there <b>before</b> the test. Subtract the part that last month’s behaviour predicts, and the same test needs far <b>fewer users</b>.',
    code: C_CODE.join('\n'),
    html: svg(wire('abx-c-fit', 'M ' + cpx(0) + ' ' + cpy(C_MY - C_TH * C_MX).toFixed(1) + ' L ' + cpx(6000) + ' ' + cpy(C_MY + C_TH * (6000 - C_MX)).toFixed(1), { marker: 'none', cls: 'abx-fit drawn hidden' })) +
      I('abx-c-rl', 20, 10, '<span class="region-l">Each dot is one user</span>', { w: 370, h: 362, cls: 'region hidden' }) +
      I('abx-c-ax', 40, 340, 'Spent the month before → ¥6,000', { cls: 'label hidden' }) +
      I('abx-c-ay', 36, 34, '↑ Spent in the test month', { cls: 'label hidden' }) +
      cDots.map(function (id, i) { return I(id, cpx(C_X[i]) - 8, cpy(C_Y[i]) - 8, '', { w: 16, h: 16, cls: 'abx-cdot blue hidden' }); }).join('') +
      I('abx-c-l1', 410, 12, 'Test-month spend · raw', { cls: 'label hidden' }) +
      I('abx-c-s1', 410, 34, '', { w: 370, h: 40, cls: 'abx-strip hidden' }) +
      cRaw.map(function (id, i) { return I(id, csx(C_Y[i]) - 7, 47, '', { w: 14, h: 14, cls: 'abx-cdot blue hidden' }); }).join('') +
      I('abx-c-l2', 410, 88, 'Adjusted for last month', { cls: 'label hidden' }) +
      I('abx-c-s2', 410, 110, '', { w: 370, h: 40, cls: 'abx-strip hidden' }) +
      cAdj.map(function (id, i) { return I(id, csx(C_ADJ[i]) - 7, 123, '', { w: 14, h: 14, cls: 'abx-cdot green hidden' }); }).join('') +
      I('abx-c-th', 410, 166, '<span class="abx-hk">θ</span><span class="abx-hl">cov(X, Y) ÷ var(X): the slope</span><b class="abx-hv">0.30</b>', { w: 370, cls: 'abx-row purple hidden' }) +
      I('abx-c-fm', 410, 210, '<span class="abx-mono">adjusted = Y − θ × (X − mean X)</span>', { w: 370, cls: 'abx-note purple hidden' }) +
      hrow('abx-c-v0', 410, 210, 370, 'Variance raw', 'blue') +
      hrow('abx-c-v1', 410, 254, 370, 'With CUPED', 'green') +
      I('abx-c-n', 410, 304, 'Same power with <b>43% fewer users</b>: 31,231 → <b>17,664</b> per arm.', { w: 370, cls: 'abx-note green hidden' }) +
      I('abx-c-rule', 410, 210, '<div class="hd">Two rules</div><div class="abx-small"><b>Before:</b> X is measured before assignment, so the test cannot move it.</div>' +
        '<div class="abx-small"><b>Same θ:</b> one θ for both arms. X balances by chance, so the difference stays unbiased.</div>', { w: 370, cls: 'card amber hidden' }) +
      moral('abx-c-moral', 398, 'Subtract what you could predict, keep what the test changed'),
    steps: steps({
      spec: [
        [0, 10, 'abx-c-l1 abx-c-s1'], [0, 10, cRaw], [1, 10, ['abx-c-rl', 'abx-c-ax', 'abx-c-ay'].concat(cDots)], [2, 10, 'abx-c-fit'], [3, 10, 'abx-c-th'],
        [4, 5, 'abx-c-fm'], [4, 10, ['abx-c-l2', 'abx-c-s2'].concat(cAdj)], [5, 7, 'abx-c-v0 abx-c-v1'], [6, 7, 'abx-c-n'], [7, 9, 'abx-c-rule'], [9, 10, 'abx-c-moral']
      ],
      lines: [match(C_CODE, 'Y = ['), match(C_CODE, 'X = ['), match(C_CODE, 'rho ='), match(C_CODE, 'theta ='), match(C_CODE, 'mx =', 'adj ='),
        match(C_CODE, 'print(round', '# 465714'), match(C_CODE, 'n_needed'), match(C_CODE, '# X must'), match(C_CODE, '# X must'), match(C_CODE, 'adj =')],
      says: [
        'Spend per user is noisy: some customers buy ¥2,100 a month, others ¥3,900. That spread hides small effects and forces big samples.',
        'But most of it was there <b>before</b> the test. Plot each user’s test-month spend against what they spent the month before.',
        'The two are related: correlation <b>0.66</b>. Big spenders last month tend to be big spenders now.',
        'The slope <b>θ</b> = cov(X, Y) ÷ var(X) = <b>0.30</b>: for every extra ¥1,000 last month, about ¥300 more this month.',
        'Remove the predictable part: adjusted = Y − θ × (X − mean X). The adjusted values sit much closer together.',
        'Variance drops from 465,714 to 263,405: <b>43%</b> less. That is ρ² = 0.66², and that is the whole trick: CUPED.',
        'Sample size grows with variance, so the earlier 31,231 users per arm becomes about <b>17,664</b>. Or keep the users and get a narrower interval.',
        'Two rules. X must be measured <b>before</b> assignment, so the treatment cannot change it. Use the same θ for both arms.',
        'Because randomisation balances X across arms, the adjustment leaves the expected difference unchanged. Users with no history simply get no reduction.',
        'CUPED is standard on many experimentation platforms: free sensitivity from data you already have.'
      ],
      waits: [3600, 3600, 3400, 3800, 3800, 4000, 4000, 3800, 4000, 3400],
      state: function (a, k) {
        hset(a, 'abx-c-v0', 1, comma(C_VY));
        hset(a, 'abx-c-v1', C_VA / C_VY, comma(C_VA));
        a.rm(cDots, 'glow');
        if (k === 1) a.flash('abx-c-rl');
        if (k === 4) a.flash('abx-c-s2');
      }
    })
  });

  /* ======================= 2. Multiple testing ======================= */
  var M_LOOK = [1, 5, 10, 20].map(function (m) { return [m, 1 - Math.pow(0.95, m)]; });
  var M_P = [['orders', 0.001], ['basket', 0.008], ['repeat', 0.020], ['clicks', 0.041], ['reviews', 0.30], ['refunds', 0.62]];
  var M_RAW = M_P.filter(function (r) { return r[1] < 0.05; }).length;
  var M_BON = M_P.filter(function (r) { return r[1] < 0.05 / M_P.length; }).length;
  var M_BH = 0; M_P.forEach(function (r, i) { if (r[1] <= (i + 1) / M_P.length * 0.05) M_BH = i + 1; });
  if (M_LOOK.map(function (l) { return Math.round(100 * l[1]); }).join() !== '5,23,40,64' || M_RAW !== 4 || M_BON !== 2 || M_BH !== 3) throw new Error('multiple-testing: data');
  var M_FALSE = 7;   /* one example: tile 7 is the chance "winner" */
  var mTiles = []; for (var mt = 0; mt < 20; mt++) mTiles.push('abx-m-t' + mt);
  var mRows = M_P.map(function (r, i) { return 'abx-m-r' + i; });
  var M_CODE = [
    'ALPHA, M = 0.05, 20',
    'print(1 - (1 - ALPHA) ** M)      # 0.64: chance of >= 1 false win',
    'P = {"orders": 0.001, "basket": 0.008, "repeat": 0.020,',
    '     "clicks": 0.041, "reviews": 0.30, "refunds": 0.62}',
    'raw = [m for m, p in P.items() if p < ALPHA]          # 4 winners',
    'bonferroni = [m for m, p in P.items() if p < ALPHA / len(P)]',
    '# orders, basket          (threshold 0.0083)',
    'ranked = sorted(P.items(), key=lambda kv: kv[1])',
    'k = max(i for i, (m, p) in enumerate(ranked, 1)',
    '        if p <= i / len(P) * ALPHA)',
    'bh = [m for m, p in ranked[:k]]  # orders, basket, repeat',
    '# a segment found by slicing 30 ways: confirm in a new test'
  ];
  S.push({
    level: 'adv', id: 'multiple-testing', title: 'Many Metrics, Many Chances', pillar: 'Statistics', file: 'multiple.py',
    tag: 'Every extra metric, variant or segment is another 5% lottery ticket. With 20 of them a false “win” is more likely than not. Fix it with <b>one primary metric</b>, or correct with <b>Bonferroni</b> or <b>Benjamini–Hochberg</b>.',
    code: M_CODE.join('\n'),
    html:
      I('abx-m-rl', 20, 10, '<span class="region-l">20 metrics · no real effect</span>', { w: 370, h: 106, cls: 'region hidden' }) +
      I('abx-m-grid', 36, 40, mTiles.map(function (id, i) { return '<i class="abx-tile" id="' + id + '">' + (i + 1) + '</i>'; }).join(''), { w: 340, h: 64, cls: 'abx-tiles hidden' }) +
      I('abx-m-bl', 20, 126, 'Chance of at least one false win', { cls: 'label hidden' }) +
      M_LOOK.map(function (l, i) { return hrow('abx-m-b' + i, 20, 148 + i * 44, 370, l[0] + (l[0] === 1 ? ' metric' : ' metrics'), i ? 'red' : 'green'); }).join('') +
      I('abx-m-var', 20, 330, 'Variants too: A vs B, C and D is <b>three</b> comparisons, three tickets.', { w: 370, cls: 'abx-note amber hidden' }) +
      I('abx-m-pri', 20, 330, 'Fix 1: <b>one primary metric</b> decides. The rest explain, and are read with care.', { w: 370, cls: 'abx-note green hidden' }) +
      I('abx-m-when', 20, 316, '<b>Bonferroni</b>: few decisions where any false win is costly. <b>BH</b>: screening many metrics, keeping false finds near 5% of finds.', { w: 370, cls: 'abx-note blue hidden' }) +
      I('abx-m-seg', 20, 316, '“It works for iPhone users in Osaka!” after slicing 30 ways is the same trap. Treat it as a <b>new hypothesis</b> and test it again.', { w: 370, cls: 'abx-note red hidden' }) +
      M_P.map(function (r, i) {
        return I(mRows[i], 410, 12 + i * 44, '<span class="abx-hn">' + r[0] + '</span><span class="abx-hl abx-mono">p = ' + r[1].toFixed(3) + '</span>' +
          '<span class="abx-mth" id="' + mRows[i] + 't"></span><b class="abx-mk" id="' + mRows[i] + 'k">–</b>', { w: 356, h: 38, cls: 'abx-row gray hidden' });
      }).join('') +
      I('abx-m-meth', 410, 284, '<span class="abx-hk" id="abx-m-mk">Raw</span><span class="abx-hl" id="abx-m-ml">p &lt; 0.05 for each metric</span><b class="abx-hv" id="abx-m-mv">4 wins</b>', { w: 370, cls: 'abx-row amber hidden' }) +
      moral('abx-m-moral', 398, 'More questions need stronger evidence per question'),
    steps: steps({
      spec: [
        [0, 10, 'abx-m-rl abx-m-grid'], [1, 10, ['abx-m-bl'].concat(M_LOOK.map(function (l, i) { return 'abx-m-b' + i; }))], [2, 3, 'abx-m-var'], [3, 4, 'abx-m-pri'],
        [4, 10, mRows.concat(['abx-m-meth'])], [7, 8, 'abx-m-when'], [8, 9, 'abx-m-seg'], [9, 10, 'abx-m-moral']
      ],
      lines: [match(M_CODE, 'ALPHA, M'), match(M_CODE, 'print(1 -'), match(M_CODE, 'print(1 -'), match(M_CODE, 'ALPHA, M'), match(M_CODE, 'P = {', '"clicks"', 'raw ='),
        match(M_CODE, 'bonferroni =', '# orders, basket'), match(M_CODE, 'ranked =', 'k = max', 'if p <=', 'bh ='), match(M_CODE, 'bonferroni =', 'bh ='), match(M_CODE, '# a segment'), match(M_CODE, 'bh =')],
      says: [
        'A test with <b>20 metrics</b>, and suppose the change truly does nothing. Each metric still has a 5% chance to look significant.',
        'The chances add up: 1 metric 5%, 5 metrics <b>23%</b>, 10 metrics <b>40%</b>, 20 metrics <b>64%</b>. A false “win” somewhere is more likely than not.',
        'Variants work the same way. A vs B, A vs C, A vs D is three comparisons; ten variants, ten tickets.',
        'Fix 1 is from the Foundations: <b>one primary metric</b> decides. The others explain the result and are not hunted for winners.',
        'When several metrics really matter, correct for it. Six metrics with their p-values: at the raw 0.05 line, <b>four</b> look like wins.',
        '<b>Bonferroni</b> divides α by the number of tests: 0.05 ÷ 6 = 0.0083. Only <b>two</b> pass. Simple and strict: it keeps the chance of <b>any</b> false win at 5%.',
        '<b>Benjamini–Hochberg</b>: sort the p-values and compare the i-th smallest with i ÷ 6 × 0.05. The third (0.020 ≤ 0.025) passes, the fourth (0.041 > 0.033) fails: <b>three</b> wins.',
        'BH controls the <b>false discovery rate</b>, the share of false wins among your finds. Use Bonferroni for a few costly decisions, BH for screening many metrics.',
        'Segments are the same trap. Slice by 30 segments and one will shine by chance. A segment result is a new hypothesis for a new test.',
        'The more questions you ask of one test, the stronger the evidence each answer needs.'
      ],
      waits: [3400, 4000, 3400, 3600, 3800, 4200, 4600, 4200, 4000, 3200],
      state: function (a, k) {
        mTiles.forEach(function (id, i) { tone(a, id, k >= 1 && i === M_FALSE ? 'red' : 'blue'); });
        M_LOOK.forEach(function (l, i) { hset(a, 'abx-m-b' + i, l[1] / 0.7, Math.round(100 * l[1]) + '%'); });
        var mode = k <= 4 ? 'raw' : k === 5 ? 'bon' : 'bh';
        M_P.forEach(function (r, i) {
          var thr = mode === 'raw' ? 0.05 : mode === 'bon' ? 0.05 / M_P.length : (i + 1) / M_P.length * 0.05;
          var win = mode === 'bh' ? i < M_BH : r[1] < thr;
          a.text(mRows[i] + 't', (mode === 'raw' ? '< ' : '≤ ') + (thr < 0.01 ? thr.toFixed(4) : thr.toFixed(3)));
          a.text(mRows[i] + 'k', win ? '✓' : '✗');
          tone(a, mRows[i], win ? 'green' : 'gray');
        });
        a.text('abx-m-mk', mode === 'raw' ? 'Raw' : mode === 'bon' ? 'Bonferroni' : 'BH');
        a.text('abx-m-ml', mode === 'raw' ? 'p &lt; 0.05 for each metric' : mode === 'bon' ? 'p &lt; 0.05 ÷ 6' : 'i-th p ≤ i ÷ 6 × 0.05');
        a.text('abx-m-mv', (mode === 'raw' ? M_RAW : mode === 'bon' ? M_BON : M_BH) + ' wins');
        tone(a, 'abx-m-meth', mode === 'raw' ? 'amber' : mode === 'bon' ? 'purple' : 'blue');
        a.rm('abx-m-b3', 'glow');
        if (k === 1) a.add('abx-m-b3', 'glow');
      }
    })
  });

  /* ======================= 3. Novelty, primacy, long-term effects ======================= */
  var V_RET = [9.0, 4.5, 2.0, 1.8], V_NEW = [1.9, 2.0, 1.8, 1.9], V_PRI = [-3.0, -1.0, 0.5, 1.2];
  if (V_RET[0] / V_RET[3] !== 5 || Math.abs(V_RET[3] - V_NEW[3]) > 0.15 || V_PRI[0] >= 0 || V_PRI[3] <= 0) throw new Error('novelty: data');
  var V0 = 230, VS = 13;   /* zero line y, px per percentage point */
  var vgx = function (w) { return 56 + w * 80; };
  var vIds = function (p) { return V_RET.map(function (v, w) { return 'abx-v-' + p + w; }); };
  var vBar = function (id, x, cls) { return I(id, x, V0, '', { w: 24, h: 1, cls: 'abx-col ' + cls + ' hidden' }) + I(id + 'v', x - 6, V0, '', { w: 36, cls: 'abx-colv hidden' }); };
  var V_CODE = [
    '# Komorebi · new recipe carousel · lift in clicks per user, by week',
    'RETURNING = [9.0, 4.5, 2.0, 1.8]   # saw the old carousel',
    'NEW_USERS = [1.9, 2.0, 1.8, 1.9]   # never saw the old one',
    '# returning users fall toward new users: a novelty effect',
    'lasting = NEW_USERS[-1]            # about +1.9%',
    '# new checkout layout: the opposite, a primacy effect',
    'CHECKOUT = [-3.0, -1.0, 0.5, 1.2]  # people relearn, then gain',
    '# short-term metric up, long-term metric down:',
    'NOTIFY = {"sessions_w1": +6, "optouts_w1": +40, "sessions_w8": -2}',
    '# run whole weeks, plot lift by week of exposure,',
    '# split new vs returning, guard long-term metrics'
  ];
  S.push({
    level: 'adv', id: 'novelty-effects', title: 'Novelty, Primacy & Long-Term Effects', pillar: 'Time', file: 'novelty.py',
    tag: 'A week-one lift can be curiosity that fades (<b>novelty</b>), and a week-one dip can be habit that recovers (<b>primacy</b>). Watch the effect <b>over time</b> and compare new with returning users.',
    code: V_CODE.join('\n'),
    html: svg(wire('abx-v-zero', 'M 40 ' + V0 + ' L 380 ' + V0, { marker: 'none', cls: 'drawn hidden' })) +
      I('abx-v-rl', 20, 10, '<span class="region-l" id="abx-v-rlt">Lift in clicks by week</span>', { w: 370, h: 362, cls: 'region hidden' }) +
      I('abx-v-lg', 36, 36, '<span class="chip blue">returning users</span><span class="chip green">new users</span>', { w: 340, cls: 'abx-chips hidden' }) +
      I('abx-v-lg2', 36, 36, '<span class="chip amber">new checkout · all users</span>', { w: 340, cls: 'abx-chips hidden' }) +
      vIds('r').map(function (id, w) { return vBar(id, vgx(w), 'blue'); }).join('') +
      vIds('n').map(function (id, w) { return vBar(id, vgx(w) + 38, 'green'); }).join('') +
      vIds('p').map(function (id, w) { return vBar(id, vgx(w) + 19, 'amber'); }).join('') +
      V_RET.map(function (v, w) { return I('abx-v-w' + w, vgx(w) - 1, 318, ['Week 1', 'Week 2', 'Week 3', 'Week 4'][w], { w: 64, cls: 'abx-tick hidden' }); }).join('') +
      I('abx-v-k0', 410, 12, '<div class="hd">Week 1 readout</div><div class="field"><i>Returning users</i><b>+9.0%</b></div><div class="abx-small">“Ship it, and put +9% in the plan!”</div>', { w: 352, cls: 'card blue hidden' }) +
      I('abx-v-k1', 410, 128, '<b>Novelty effect:</b> returning users click because the carousel is <b>new</b>. Curiosity fades week by week.', { w: 370, cls: 'abx-note amber hidden' }) +
      I('abx-v-k2', 410, 210, 'New users never saw the old carousel, so nothing is new to them: about <b>+1.9%</b> from day one. That is the lasting effect.', { w: 370, cls: 'abx-note green hidden' }) +
      I('abx-v-k4', 410, 12, '<div class="hd">Primacy: new checkout</div><div class="field"><i>Week 1</i><b>−3.0%</b></div><div class="field"><i>Week 4</i><b>+1.2%</b></div>' +
        '<div class="abx-small">Regulars must relearn where things are, then gain.</div>', { w: 352, cls: 'card amber hidden' }) +
      I('abx-v-k5', 410, 160, 'Plot the lift by <b>week since first exposure</b>, and run long enough for habits: at least two whole weeks when they matter.', { w: 370, cls: 'abx-note blue hidden' }) +
      I('abx-v-k6', 410, 12, '<div class="hd">Twice the notifications</div><div class="field"><i>Sessions, week 1</i><b>+6%</b></div><div class="field"><i>Opt-outs, week 1</i><b>+40%</b></div>' +
        '<div class="field"><i>Sessions, week 8</i><b>−2%</b></div><div class="abx-small">A short-term win paid for with long-term reach.</div>', { w: 352, cls: 'card red hidden' }) +
      I('abx-v-k7', 410, 12, '<div class="hd">Checklist</div><div class="abx-small">✓ Whole weeks, two or more when habits matter</div><div class="abx-small">✓ Lift by week of exposure, not one total</div>' +
        '<div class="abx-small">✓ New vs returning users side by side</div><div class="abx-small">✓ Guardrails for long-term harm: opt-outs, churn</div>', { w: 352, cls: 'card purple hidden' }) +
      moral('abx-v-moral', 398, 'Watch the effect over time, not one week'),
    steps: steps({
      spec: [
        [0, 4, ['abx-v-rl', 'abx-v-zero', 'abx-v-lg', 'abx-v-r0', 'abx-v-r0v', 'abx-v-w0', 'abx-v-k0']], [1, 4, ['abx-v-k1', 'abx-v-w1', 'abx-v-w2', 'abx-v-w3'].concat(vIds('r').slice(1)).concat(vIds('r').slice(1).map(function (id) { return id + 'v'; }))],
        [2, 4, ['abx-v-k2'].concat(vIds('n')).concat(vIds('n').map(function (id) { return id + 'v'; }))],
        [4, 6, ['abx-v-rl', 'abx-v-zero', 'abx-v-lg2', 'abx-v-w0', 'abx-v-w1', 'abx-v-w2', 'abx-v-w3', 'abx-v-k4'].concat(vIds('p')).concat(vIds('p').map(function (id) { return id + 'v'; }))],
        [5, 6, 'abx-v-k5'], [6, 10, ['abx-v-rl', 'abx-v-zero', 'abx-v-lg', 'abx-v-w0', 'abx-v-w1', 'abx-v-w2', 'abx-v-w3'].concat(vIds('r'), vIds('n'), vIds('r').map(function (id) { return id + 'v'; }), vIds('n').map(function (id) { return id + 'v'; }))],
        [6, 7, 'abx-v-k6'], [7, 10, 'abx-v-k7'], [9, 10, 'abx-v-moral']
      ],
      lines: [match(V_CODE, 'RETURNING ='), match(V_CODE, 'RETURNING ='), match(V_CODE, 'NEW_USERS ='), match(V_CODE, '# returning users', 'lasting ='), match(V_CODE, '# new checkout', 'CHECKOUT ='),
        match(V_CODE, 'CHECKOUT ='), match(V_CODE, '# short-term', 'NOTIFY ='), match(V_CODE, '# run whole', '# split new'), match(V_CODE, '# split new'), match(V_CODE, '# run whole')],
      says: [
        'Komorebi launches a new recipe carousel. After one week: clicks per user <b>+9.0%</b> among returning users. The team wants to ship and plan on +9%.',
        'Keep watching. Week 2: +4.5%. Week 3: +2.0%. Week 4: +1.8%. Returning users clicked at first because the carousel was <b>new</b>. That is a novelty effect.',
        'Now compare <b>new users</b>, who never saw the old carousel. Nothing is new to them, and their lift is about <b>+1.9%</b> every week.',
        'By week 4 the returning users have come down to the new users’ level. The lasting effect is about <b>+1.9%</b>, not +9%.',
        'The opposite happens too. A new checkout layout starts at <b>−3.0%</b>: regulars must relearn it. By week 4 it is <b>+1.2%</b>. That is a primacy effect, or change aversion.',
        'So do not read one total. Plot the lift by <b>week since first exposure</b>, and run at least two whole weeks when habits matter.',
        'Short-term metrics can also mislead. Twice the notifications: sessions <b>+6%</b> in week 1, but opt-outs <b>+40%</b>, and by week 8 sessions are <b>−2%</b>.',
        'The checklist: whole weeks, lift by week of exposure, new vs returning side by side, and guardrails for long-term harm such as opt-outs and churn.',
        'When the decision is big and the effect may change over months, keep a small group on the old version for longer and measure again.',
        'A week-one number is a snapshot. The decision needs the trend.'
      ],
      waits: [3800, 4200, 3800, 3600, 4200, 3800, 4200, 4000, 3800, 3200],
      state: function (a, k) {
        var put = function (p, vals) {
          vIds(p).forEach(function (id, w) {
            var v = vals[w], h = Math.max(2, Math.abs(v) * VS);
            a.css(id, 'top', (v >= 0 ? V0 - h : V0) + 'px');
            a.css(id, 'height', h + 'px');
            a.css(id + 'v', 'top', (v >= 0 ? V0 - h - 18 : V0 + h + 4) + 'px');
            a.text(id + 'v', (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1));
          });
        };
        put('r', V_RET); put('n', V_NEW); put('p', V_PRI);
        a.text('abx-v-rlt', k === 4 || k === 5 ? 'Lift in conversion by week' : 'Lift in clicks by week');
        a.rm(vIds('r').concat(vIds('n')), 'glow');
        if (k === 3) { a.add('abx-v-r3 abx-v-n3', 'glow'); }
      }
    })
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cuped': {
      facts: [['CUPED', 'Controlled-experiment Using Pre-Experiment Data: adjust the metric with a pre-period covariate'],
        ['Covariate X', 'Usually the same metric measured before the test starts'],
        ['θ', 'cov(X, Y) ÷ var(X), estimated on pooled data, the same for both arms'],
        ['Variance reduction', 'About ρ² of the variance, where ρ is the correlation of X and Y'],
        ['Regression adjustment', 'CUPED is a special case; models with several pre-period covariates go further']],
      pitfalls: ['Using a covariate measured after assignment, which the treatment may have changed.',
        'Estimating a separate θ in each arm and adding bias.',
        'Expecting big gains for new users or rarely active metrics with no useful history.',
        'Reporting CUPED-adjusted means as if they were the raw business numbers.'],
      uses: ['Experimentation platforms apply CUPED by default to revenue and engagement metrics.',
        'Low-traffic teams use it to make tests feasible within a few weeks.',
        'Analysts add several pre-period metrics in a regression for extra sensitivity.'],
      interview: [{ q: 'How does CUPED reduce variance without biasing the result?', a: 'It subtracts θ × (X − mean X), where X is a pre-experiment covariate. Because X is measured before assignment, randomisation makes its mean equal across arms in expectation, so the treatment difference is unchanged on average, while the noise explained by X is removed.' },
        { q: 'Your pre-period correlation is 0.3. Is CUPED worth it?', a: 'It removes about ρ² = 9% of the variance, so roughly 9% fewer users. Helpful but small; with ρ around 0.7 the saving is about half.' }]
    },
    'multiple-testing': {
      facts: [['Family-wise error rate', 'Chance of at least one false positive across all tests'],
        ['Bonferroni', 'Use α ÷ m per test; controls the family-wise error rate; conservative'],
        ['False discovery rate', 'Expected share of false positives among the results called significant'],
        ['Benjamini–Hochberg', 'Sort p-values; find the largest i with p(i) ≤ i ÷ m × q; call those i significant'],
        ['1 − 0.95^m', 'Chance of ≥ 1 false win across m independent tests at 5%']],
      pitfalls: ['Scanning dozens of metrics and celebrating whichever moved.',
        'Slicing results by many segments after the fact and shipping for one segment.',
        'Adding variants to “try more ideas at once” without adjusting.',
        'Correcting the primary metric for the number of guardrails, which only weakens the decision.'],
      uses: ['Scorecards that mark secondary metrics with FDR-adjusted significance.',
        'Pre-registered primary metric plus a short list of guardrails.',
        'Segment findings logged as hypotheses for follow-up tests.'],
      interview: [{ q: 'A test shows 3 of 40 metrics significant at 5%. Exciting?', a: 'Not by itself: with 40 metrics you expect about 2 by chance even with no effect. Check the primary metric, apply an FDR correction to the rest, and replicate any surprising finding.' },
        { q: 'Bonferroni or Benjamini–Hochberg?', a: 'Bonferroni when any single false positive is costly and there are few tests; BH when screening many metrics or segments, where accepting a small share of false finds buys much more power.' }]
    },
    'novelty-effects': {
      facts: [['Novelty effect', 'An early lift from curiosity that fades as the change becomes familiar'],
        ['Primacy effect', 'An early dip from broken habits that recovers as users learn (change aversion)'],
        ['Exposure time', 'Days or weeks since a user first saw the change'],
        ['Cohort split', 'New users have no old habits, so their lift hints at the long-run effect'],
        ['Long-term holdout', 'A small group kept on the old version for months to measure lasting impact']],
      pitfalls: ['Deciding on the first few days of a change to a familiar feature.',
        'Reading one pooled number when the effect trends over time.',
        'Optimising a short-term metric (clicks, sessions) that harms long-term ones (opt-outs, churn).',
        'Running partial weeks, so weekday and weekend users are mixed unevenly.'],
      uses: ['Plots of lift by day since first exposure in experiment reports.',
        'Notification and email teams track opt-outs and long-term activity as guardrails.',
        'Large redesigns run longer, with a holdout kept after launch.'],
      interview: [{ q: 'A redesign shows +8% in week 1 and +2% in week 3. What do you report?', a: 'A likely novelty effect. I would show the lift by week of exposure, compare new and returning users, and plan on the stable level (about +2%) rather than the week-1 number.' },
        { q: 'Why might a good change look bad at first?', a: 'Primacy or change aversion: experienced users are slower with a new layout until they relearn it. Running longer, and checking new users who have no old habits, separates this from a real loss.' }]
    }
  });
})();
