/* Experimentation & A/B Testing track: Intermediate lessons (level 'mid').
 * Reading a result (p-values, intervals) · sample size and power · the peeking problem · A/A tests and SRM.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with match()).
 * Every step paints its full end state (vis() + state()), so jumping lands on the same picture as playback.
 * Every class and id starts with abx- (shared CSS: core.css; this level: intermediate.css).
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
  /* standard normal CDF (Abramowitz-Stegun erf, error < 2e-7): enough for the p-values shown */
  var Phi = function (z) {
    var s = z < 0 ? -1 : 1, x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return 0.5 * (1 + s * y);
  };
  /* horizontal bar row: label · track · value; fill id = id + 'f', value id = id + 'v' */
  var hrow = function (id, x, y, w, label, t) {
    return I(id, x, y, '<span class="abx-hn">' + label + '</span><span class="abx-ht"><i id="' + id + 'f"></i></span><b class="abx-hv" id="' + id + 'v">–</b>',
      { w: w, h: 38, cls: 'abx-row ' + t + ' hidden' });
  };
  var hset = function (a, id, frac, txt) {
    a.css(id + 'f', 'width', (100 * Math.max(0, Math.min(1, frac))).toFixed(1) + '%');
    a.text(id + 'v', txt);
  };

  var S = [];

  /* ======================= 1. p-values and confidence intervals ======================= */
  var G_N = 10000, G_CA = 500, G_CB = 560, G_N4 = 40000;
  var G_PA = G_CA / G_N, G_PB = G_CB / G_N, G_D = G_PB - G_PA;
  var gSe = function (n) { return Math.sqrt(G_PA * (1 - G_PA) / n + G_PB * (1 - G_PB) / n); };
  var G_SE = gSe(G_N), G_Z = G_D / G_SE, G_P = 2 * (1 - Phi(G_Z)), G_LO = G_D - 1.96 * G_SE, G_HI = G_D + 1.96 * G_SE;
  var G_SE4 = gSe(G_N4), G_Z4 = G_D / G_SE4, G_P4 = 2 * (1 - Phi(G_Z4)), G_LO4 = G_D - 1.96 * G_SE4, G_HI4 = G_D + 1.96 * G_SE4;
  var pt2 = function (v) { return (v >= 0 ? '+' : '−') + Math.abs(100 * v).toFixed(2); };
  if (pt2(G_D) !== '+0.60' || (100 * G_SE).toFixed(2) !== '0.32' || G_Z.toFixed(2) !== '1.89' || G_P.toFixed(3) !== '0.058' ||
    pt2(G_LO) !== '−0.02' || pt2(G_HI) !== '+1.22' || (100 * G_SE4).toFixed(2) !== '0.16' || G_Z4.toFixed(2) !== '3.79' ||
    G_P4.toFixed(4) !== '0.0002' || pt2(G_LO4) !== '+0.29' || pt2(G_HI4) !== '+0.91' || Math.round(100 * (G_PB / G_PA - 1)) !== 12) throw new Error('significance-ci: data');
  var gX = function (v) { return 410 + (100 * v + 0.5) * 180; };   /* -0.5 .. +1.5 points across 360 px */
  var G_CODE = [
    '# Komorebi Market · new product page · example data',
    'n_a, conv_a = 10_000, 500        # control',
    'n_b, conv_b = 10_000, 560        # treatment',
    'p_a, p_b = conv_a / n_a, conv_b / n_b       # 5.0%, 5.6%',
    'diff = p_b - p_a                            # +0.60 points',
    'se = (p_a*(1-p_a)/n_a + p_b*(1-p_b)/n_b) ** 0.5   # 0.32 points',
    'z = diff / se                               # 1.89',
    'from statistics import NormalDist',
    'p = 2 * (1 - NormalDist().cdf(abs(z)))      # 0.058',
    'lo, hi = diff - 1.96 * se, diff + 1.96 * se # -0.02 .. +1.22 points',
    'print(f"{diff:+.2%} p={p:.3f} CI [{lo:+.2%}, {hi:+.2%}]")',
    '# 4x the users, same rates:',
    'n_a = n_b = 40_000   # se 0.16, z 3.79, p 0.0002, CI +0.29..+0.91'
  ];
  var gTicks = [-0.005, 0, 0.005, 0.010, 0.015].map(function (v, i) {
    return I('abx-s-t' + i, gX(v) - 22, 160, (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(100 * v).toFixed(1), { w: 44, cls: 'abx-tick hidden' });
  });
  var gTickIds = gTicks.map(function (t, i) { return 'abx-s-t' + i; });
  S.push({
    level: 'mid', id: 'significance-ci', title: 'Reading a Result: p-values & Intervals', pillar: 'Statistics', file: 'read_result.py',
    tag: 'A gap between arms is only news if it is bigger than chance would make. The <b>confidence interval</b> shows the size and the doubt at once; the <b>p-value</b> only says how surprising the gap is.',
    code: G_CODE.join('\n'),
    html: svg(wire('abx-s-ax', 'M 410 150 L 770 150', { marker: 'none', cls: 'drawn hidden' }) +
        wire('abx-s-zero', 'M ' + gX(0) + ' 92 L ' + gX(0) + ' 150', { marker: 'none', cls: 'drawn dashed hidden' })) +
      I('abx-s-rl', 20, 10, '<span class="region-l" id="abx-s-rlt">10,000 users per arm</span>', { w: 370, h: 222, cls: 'region hidden' }) +
      I('abx-s-bars', 50, 34, vbars('abx-s-b', [['A · control', 'gray'], ['B · new page', 'green']], 190), { w: 310, h: 190, cls: 'hidden' }) +
      I('abx-s-se', 20, 242, '<span class="abx-hk">SE</span><span class="abx-hl">Chance wobble of the gap</span><b class="abx-hv" id="abx-s-sev">0.32 pts</b>', { w: 370, cls: 'abx-row blue hidden' }) +
      I('abx-s-z', 20, 286, '<span class="abx-hk">z</span><span class="abx-hl">Gap ÷ SE</span><b class="abx-hv" id="abx-s-zv">1.89</b>', { w: 370, cls: 'abx-row purple hidden' }) +
      I('abx-s-p', 20, 330, '<span class="abx-hk">p</span><span class="abx-hl">Gap this big if B did nothing</span><b class="abx-hv" id="abx-s-pv">0.058</b>', { w: 370, cls: 'abx-row amber hidden' }) +
      I('abx-s-gap', 410, 10, '<span class="abx-hk">Gap</span><span class="abx-hl">B − A</span><b class="abx-hv">+0.60 pts · +12%</b>', { w: 352, cls: 'abx-row green hidden' }) +
      I('abx-s-cil', 410, 62, '95% CI: <b id="abx-s-cilv">−0.02 to +1.22</b> points', { w: 370, cls: 'label abx-center hidden' }) +
      I('abx-s-ci', gX(G_LO), 116, '', { w: gX(G_HI) - gX(G_LO), h: 12, cls: 'abx-cibar amber hidden' }) +
      I('abx-s-pt', gX(G_D) - 8, 114, '', { w: 16, h: 16, cls: 'abx-cipt hidden' }) +
      gTicks.join('') +
      I('abx-s-myth', 410, 196, 'A p-value is <b>not</b> the chance that B is better, and not the size of the effect. It says how surprising this gap would be <b>if B changed nothing</b>.', { w: 370, cls: 'abx-note red hidden' }) +
      I('abx-s-big', 410, 196, 'Same rates, <b>40,000</b> users per arm: the wobble halves, the interval shrinks to <b>+0.29 to +0.91</b> points and clears zero.', { w: 370, cls: 'abx-note green hidden' }) +
      moral('abx-s-moral', 398, 'Report the interval: the size of the effect and the doubt'),
    steps: steps({
      spec: [
        [0, 9, 'abx-s-rl abx-s-bars'], [1, 9, 'abx-s-gap'], [2, 9, 'abx-s-se'], [3, 9, 'abx-s-z'], [4, 9, 'abx-s-p'],
        [5, 9, ['abx-s-ax', 'abx-s-zero', 'abx-s-cil', 'abx-s-ci', 'abx-s-pt'].concat(gTickIds)], [6, 7, 'abx-s-myth'], [7, 9, 'abx-s-big'], [8, 9, 'abx-s-moral']
      ],
      lines: [match(G_CODE, 'n_a, conv_a', 'n_b, conv_b', 'p_a, p_b'), match(G_CODE, 'diff = p_b'), match(G_CODE, 'se = ('), match(G_CODE, 'z = diff'),
        match(G_CODE, 'from statistics', 'p = 2 *'), match(G_CODE, 'lo, hi', 'print(f'), match(G_CODE, 'p = 2 *'), match(G_CODE, '# 4x', 'n_a = n_b'), match(G_CODE, 'lo, hi')],
      says: [
        'Komorebi tests a new product page on <b>10,000</b> users per arm. Control converts at <b>5.0%</b> (500 orders), the new page at <b>5.6%</b> (560).',
        'The gap is <b>+0.60 points</b>, a 12% relative lift. The real question: is that the page, or the luck of who happened to land in each arm?',
        'The <b>standard error</b> measures how much the gap would wobble if we reran the same test with new users. Here it is <b>0.32 points</b>.',
        '<b>z</b> = gap ÷ standard error = <b>1.89</b>. The gap is under two wobbles from zero, and that is not much.',
        'The <b>p-value</b> is <b>0.058</b>: if the page did nothing, a gap this big or bigger would still appear about 6% of the time. Above the usual 0.05 line.',
        'The <b>95% confidence interval</b> says more: −0.02 to +1.22 points. The data fit anything from “no effect” to a big win. It touches zero, so it is not significant.',
        'A classic mistake: “p = 0.058 means a 94% chance B is better”. No. The p-value assumes B does nothing and asks how odd the data look.',
        'With <b>four times</b> the users and the same rates, the standard error halves to 0.16. z = 3.79, p = 0.0002, and the interval <b>+0.29 to +0.91</b> clears zero.',
        'Same gap, different certainty. Always report the interval: it shows how big the effect could be and how sure you are.'
      ],
      waits: [3800, 3600, 3800, 3400, 4000, 4200, 3800, 4200, 3400],
      state: function (a, k) {
        var big = k >= 7;
        bar(a, 'abx-s-b0', G_PA / 0.07, pc(G_PA));
        bar(a, 'abx-s-b1', G_PB / 0.07, pc(G_PB));
        a.text('abx-s-rlt', big ? '40,000 users per arm' : '10,000 users per arm');
        a.text('abx-s-sev', (100 * (big ? G_SE4 : G_SE)).toFixed(2) + ' pts');
        a.text('abx-s-zv', (big ? G_Z4 : G_Z).toFixed(2));
        a.text('abx-s-pv', big ? G_P4.toFixed(4) : G_P.toFixed(3));
        a.text('abx-s-cilv', big ? '+0.29 to +0.91' : '−0.02 to +1.22');
        var lo = big ? G_LO4 : G_LO, hi = big ? G_HI4 : G_HI;
        a.css('abx-s-ci', 'left', gX(lo).toFixed(1) + 'px');
        a.css('abx-s-ci', 'width', (gX(hi) - gX(lo)).toFixed(1) + 'px');
        tone(a, 'abx-s-ci', big ? 'green' : 'amber');
        tone(a, 'abx-s-p', big ? 'green' : 'amber');
        a.rm('abx-s-se abx-s-z abx-s-p abx-s-ci', 'glow');
        if (k === 2) a.add('abx-s-se', 'glow');
        if (k === 3) a.add('abx-s-z', 'glow');
        if (k === 4) a.add('abx-s-p', 'glow');
        if (k === 5) a.flash('abx-s-ci');
        if (k === 7) a.flash('abx-s-big');
      }
    })
  });

  /* ======================= 2. Sample size, power and MDE ======================= */
  var Z975 = 1.959964, Z80 = 0.841621, N_BASE = 0.05, N_DAILY = 4000;
  var nArm = function (base, rel) { var p2 = base * (1 + rel); return Math.pow(Z975 + Z80, 2) * (base * (1 - base) + p2 * (1 - p2)) / Math.pow(p2 - base, 2); };
  var N_MDES = [0.20, 0.10, 0.05], N_N = N_MDES.map(function (m) { return Math.round(nArm(N_BASE, m)); });
  var N_DAYS = 2 * N_N[1] / N_DAILY, N_WEEKS = Math.ceil(N_DAYS / 7);
  var N_V = 0.05 * 0.95 + 0.055 * 0.945, N_POW1W = Phi(0.005 / Math.sqrt(N_V / (7 * N_DAILY / 2)) - Z975);
  if (N_N.join() !== '8155,31231,122121' || N_DAYS.toFixed(1) !== '15.6' || N_WEEKS !== 3 || Math.round(100 * N_POW1W) !== 47) throw new Error('sample-size: data');
  var N_CODE = [
    'from statistics import NormalDist',
    'z = NormalDist().inv_cdf',
    'def n_per_arm(base, rel_mde, alpha=0.05, power=0.80):',
    '    p1, p2 = base, base * (1 + rel_mde)',
    '    k = (z(1 - alpha / 2) + z(power)) ** 2    # (1.96 + 0.84)^2',
    '    return k * (p1*(1-p1) + p2*(1-p2)) / (p2 - p1) ** 2',
    'for mde in (0.20, 0.10, 0.05):',
    '    print(mde, round(n_per_arm(0.05, mde)))',
    '# 0.2 8155 · 0.1 31231 · 0.05 122121',
    'DAILY = 4_000                     # visitors a day, both arms',
    'days = 2 * 31_231 / DAILY         # 15.6 days',
    'weeks = -(-days // 7)             # whole weeks: 3'
  ];
  var nDials = [
    ['abx-n-d0', 'Baseline', 'Conversion today', '5.0%', 'gray'],
    ['abx-n-d1', 'MDE', 'Smallest lift worth finding', '+10% → 5.5%', 'blue'],
    ['abx-n-d2', 'α', 'False alarm if no effect', '5%', 'amber'],
    ['abx-n-d3', 'Power', 'Chance to catch a real MDE', '80%', 'green']
  ];
  var nCells = [];
  for (var nc = 0; nc < 21; nc++) nCells.push('abx-n-c' + nc);
  S.push({
    level: 'mid', id: 'sample-size-power', title: 'Sample Size, Power & MDE', pillar: 'Planning', file: 'sample_size.py',
    tag: 'Decide the <b>smallest effect worth finding</b>, the false-alarm rate and the power first; they fix how many users you need, and so how many <b>weeks</b> the test must run.',
    code: N_CODE.join('\n'),
    html:
      nDials.map(function (d, i) {
        return I(d[0], 20, 12 + i * 48, '<span class="abx-hk">' + d[1] + '</span><span class="abx-hl">' + d[2] + '</span><b class="abx-hv">' + d[3] + '</b>', { w: 370, h: 40, cls: 'abx-row ' + d[4] + ' hidden' });
      }).join('') +
      I('abx-n-miss', 20, 210, 'Power 80% means a real +10% lift is <b>missed 1 time in 5</b>. That is β, the false-negative rate.', { w: 370, cls: 'abx-note green hidden' }) +
      I('abx-n-hl', 410, 12, 'Users per arm (baseline 5.0%)', { cls: 'label hidden' }) +
      hrow('abx-n-h0', 410, 38, 370, 'MDE +20%', 'gray') +
      hrow('abx-n-h1', 410, 84, 370, 'MDE +10%', 'blue') +
      hrow('abx-n-h2', 410, 130, 370, 'MDE +5%', 'purple') +
      I('abx-n-x4', 410, 180, 'Half the MDE needs about <b>four times</b> the users: n grows with 1 ÷ MDE².', { w: 370, cls: 'abx-note purple hidden' }) +
      I('abx-n-cl', 20, 262, '<span id="abx-n-clt">4,000 visitors a day → 15.6 days</span>', { cls: 'label hidden' }) +
      I('abx-n-cal', 20, 286, nCells.map(function (id, i) {
        return '<i class="abx-cell" id="' + id + '">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'][i % 7] + '</i>';
      }).join(''), { w: 370, h: 96, cls: 'abx-cal hidden' }) +
      I('abx-n-wk', 410, 262, 'Round up to <b>3 whole weeks</b>: every weekday and weekend counted equally, and a margin for missing data.', { w: 370, cls: 'abx-note blue hidden' }) +
      I('abx-n-low', 410, 262, 'Stop after <b>1 week</b> (14,000 per arm) and power falls to about <b>47%</b>: a real +10% is missed about half the time.', { w: 370, cls: 'abx-note red hidden' }) +
      moral('abx-n-moral', 398, 'Fix the MDE, α and power first; they decide the run time'),
    steps: steps({
      spec: [
        [0, 10, 'abx-n-d0'], [1, 10, 'abx-n-d1'], [2, 10, 'abx-n-d2'], [3, 10, 'abx-n-d3'], [3, 4, 'abx-n-miss'],
        [4, 10, 'abx-n-hl abx-n-h1'], [5, 10, 'abx-n-h0 abx-n-h2'], [5, 6, 'abx-n-x4'], [6, 10, 'abx-n-cl abx-n-cal'], [7, 8, 'abx-n-wk'], [8, 9, 'abx-n-low'], [9, 10, 'abx-n-moral']
      ],
      lines: [match(N_CODE, 'def n_per_arm'), match(N_CODE, 'p1, p2'), match(N_CODE, 'k = ('), match(N_CODE, 'k = ('), match(N_CODE, 'return k *'),
        match(N_CODE, 'for mde', 'print(mde', '# 0.2'), match(N_CODE, 'DAILY =', 'days ='), match(N_CODE, 'weeks ='), match(N_CODE, 'days ='), match(N_CODE, 'def n_per_arm')],
      says: [
        'How many users does a test need? Start from what you have: Komorebi’s checkout converts at <b>5.0%</b>.',
        'Choose the <b>MDE</b>, the minimum detectable effect: the smallest lift worth finding. Here <b>+10%</b> relative, from 5.0% to 5.5%.',
        'Choose <b>α</b>, the false-alarm rate you accept when the change does nothing. The usual choice is <b>5%</b>.',
        'Choose the <b>power</b>: the chance to detect the MDE if it is real. <b>80%</b> is common, so 1 real win in 5 is missed.',
        'Put them into the formula: <b>31,231 users per arm</b>. The variance of the metric is on top; the squared MDE is underneath.',
        'That square matters. A +20% MDE needs only 8,155 per arm; a +5% MDE needs <b>122,121</b>. Halve the effect, quadruple the users.',
        'Komorebi gets <b>4,000</b> visitors a day across both arms: 62,462 ÷ 4,000 = <b>15.6 days</b>.',
        'Round up to <b>whole weeks</b>, so Mondays and Saturdays are counted equally: <b>3 weeks</b>. Write that date in the plan.',
        'The temptation is to stop after one week. Then each arm has 14,000 users and power is only <b>47%</b>: a coin flip for a real effect.',
        'MDE, α and power are business decisions. Make them first; the sample size and the end date follow.'
      ],
      waits: [3200, 3800, 3400, 3800, 3800, 4000, 3600, 3800, 4000, 3400],
      state: function (a, k) {
        hset(a, 'abx-n-h0', N_N[0] / N_N[2], comma(N_N[0]));
        hset(a, 'abx-n-h1', N_N[1] / N_N[2], comma(N_N[1]));
        hset(a, 'abx-n-h2', 1, comma(N_N[2]));
        a.text('abx-n-clt', k >= 7 ? '3 weeks = 21 days, 84,000 visitors' : k === 8 ? '' : '4,000 visitors a day → 15.6 days');
        if (k === 8) a.text('abx-n-clt', 'Stopped after 7 days');
        var fill = k === 8 ? 7 : k >= 7 ? 21 : 16;
        nCells.forEach(function (id, i) { tone(a, id, i < fill ? (i < 16 || k === 8 ? 'blue' : 'green') : 'gray'); a.rm(id, 'abx-on'); if (i < fill) a.add(id, 'abx-on'); });
        a.rm('abx-n-d1 abx-n-d2 abx-n-d3 abx-n-h1', 'glow');
        if (k >= 1 && k <= 3) a.add(nDials[k][0], 'glow');
        if (k === 4) a.add('abx-n-h1', 'glow');
      }
    })
  });

  /* ======================= 3. The peeking problem ======================= */
  var K_Z = [0.4, 1.1, 1.5, 1.8, 2.05, 1.7, 1.3, 1.0, 1.2, 0.9, 0.6, 0.8, 0.5, 0.7];
  var K_FIRST = 0; for (var kz = 0; kz < K_Z.length; kz++) if (Math.abs(K_Z[kz]) > 1.96) { K_FIRST = kz + 1; break; }
  var K_P5 = 2 * (1 - Phi(K_Z[4]));
  var K_LOOKS = [[1, 0.05], [5, 0.14], [10, 0.19], [20, 0.25]];
  if (K_FIRST !== 5 || K_P5.toFixed(2) !== '0.04' || K_Z.length !== 14) throw new Error('peeking: data');
  var kx = function (d) { return 50 + (d - 1) * 25; }, ky = function (z) { return 330 - z * 100; };
  var kDots = K_Z.map(function (z, i) { return 'abx-k-d' + i; });
  var K_CODE = [
    '# A/A test: both arms identical, checked every day',
    'Z_BY_DAY = [0.4, 1.1, 1.5, 1.8, 2.05, 1.7, 1.3,',
    '            1.0, 1.2, 0.9, 0.6, 0.8, 0.5, 0.7]',
    'first = next(d for d, z in enumerate(Z_BY_DAY, 1)',
    '             if abs(z) > 1.96)',
    'print(first)    # day 5: "significant" by pure chance',
    '# chance of at least one false alarm, alpha 5% per look',
    'LOOKS = {1: 0.05, 5: 0.14, 10: 0.19, 20: 0.25}',
    '# fix 1: fix n in advance and read the result once',
    '# fix 2: a sequential test with bounds made for many looks',
    '# always allowed: stop early for harm (guardrails, bugs)'
  ];
  S.push({
    level: 'mid', id: 'peeking', title: 'The Peeking Problem', pillar: 'Statistics', file: 'peeking.py',
    tag: 'Check a fixed-sample test every day and stop at the first “significant” result, and false alarms climb far above 5%. <b>Fix the sample size</b> or use a <b>sequential</b> test built for many looks.',
    code: K_CODE.join('\n'),
    html: svg(wire('abx-k-thr', 'M 40 ' + ky(1.96) + ' L 380 ' + ky(1.96), { marker: 'none', cls: 'drawn dashed hidden' }) +
        wire('abx-k-base', 'M 40 ' + ky(0) + ' L 380 ' + ky(0), { marker: 'none', cls: 'drawn hidden' }) +
        wire('abx-k-path', 'M ' + K_Z.map(function (z, i) { return (kx(i + 1)) + ' ' + ky(z); }).join(' L '), { marker: 'none', cls: 'abx-kpath drawn hidden' })) +
      I('abx-k-rl', 20, 10, '<span class="region-l">A/A test · z by day</span>', { w: 370, h: 350, cls: 'region hidden' }) +
      I('abx-k-tl', 286, ky(1.96) - 24, 'z = 1.96', { cls: 'label hidden' }) +
      kDots.map(function (id, i) { return I(id, kx(i + 1) - 7, ky(K_Z[i]) - 7, '', { w: 14, h: 14, cls: 'abx-kdot hidden' }); }).join('') +
      I('abx-k-day', 40, 334, 'Day 1 → day 14', { cls: 'label hidden' }) +
      I('abx-k-stop', 410, 12, '<div class="hd">Day 5: z = 2.05, p = 0.04</div><div class="abx-small">“Significant! Stop and ship B.” But B is the <b>same page</b> as A.</div>', { w: 370, cls: 'card red hidden' }) +
      I('abx-k-why', 410, 116, 'Each look is another 5% chance. The z line wanders, and over many looks it crosses the line <b>at least once</b> far more often than 5%.', { w: 370, cls: 'abx-note amber hidden' }) +
      I('abx-k-tbl', 410, 116, 'False alarms in A/A tests, by number of looks', { cls: 'label hidden' }) +
      K_LOOKS.map(function (l, i) { return hrow('abx-k-l' + i, 410, 140 + i * 44, 370, l[0] + (l[0] === 1 ? ' look' : ' looks'), i ? 'red' : 'green'); }).join('') +
      I('abx-k-fix', 410, 116, '<div class="hd">Two honest fixes</div><div class="abx-small"><b>1.</b> Fix the sample size and read once, at the end.</div>' +
        '<div class="abx-small"><b>2.</b> A <b>sequential</b> test: stricter bounds at early looks, so the total false-alarm rate stays at 5%.</div>', { w: 370, cls: 'card blue hidden' }) +
      I('abx-k-harm', 410, 268, 'Looking for <b>harm</b> is always fine: stop at once if errors or a guardrail break. Never stop early for a <b>win</b> on a fixed-sample test.', { w: 370, cls: 'abx-note green hidden' }) +
      moral('abx-k-moral', 398, 'Decide when to look before you look'),
    steps: steps({
      spec: [
        [0, 10, 'abx-k-rl abx-k-thr abx-k-base abx-k-tl abx-k-day'], [0, 10, kDots.slice(0, 3)], [1, 10, kDots.slice(3, 4)], [2, 10, kDots.slice(4, 5)],
        [2, 4, 'abx-k-stop'], [3, 10, kDots.slice(5).concat(['abx-k-path'])], [4, 5, 'abx-k-why'], [5, 7, ['abx-k-tbl'].concat(K_LOOKS.map(function (l, i) { return 'abx-k-l' + i; }))],
        [7, 10, 'abx-k-fix'], [8, 10, 'abx-k-harm'], [9, 10, 'abx-k-moral']
      ],
      lines: [match(K_CODE, '# A/A test', 'Z_BY_DAY'), match(K_CODE, 'Z_BY_DAY'), match(K_CODE, 'first =', 'if abs(z)', 'print(first)'), match(K_CODE, '1.0, 1.2'),
        match(K_CODE, '# chance of'), match(K_CODE, 'LOOKS ='), match(K_CODE, 'LOOKS ='), match(K_CODE, '# fix 1', '# fix 2'), match(K_CODE, '# always allowed'), match(K_CODE, '# fix 1')],
      says: [
        'An <b>A/A test</b>: both arms get the same page, so any “effect” is pure chance. The team checks the dashboard every morning.',
        'Days 1 to 4: z drifts upward, 1.1, 1.5, 1.8. Nothing real is happening; random gaps simply wander.',
        'Day 5: z = <b>2.05</b>, p = 0.04. Below 0.05! Somebody says “significant, ship it”.',
        'Wait two more weeks and the line drifts back down to <b>0.7</b> on day 14. There was never anything there.',
        'Why it fools us: the 5% promise holds for <b>one</b> look at a fixed sample. Every extra look is another chance for the wandering line to cross.',
        'Classic results for repeated looks at growing data: 1 look keeps 5%; 5 looks give about <b>14%</b>; 10 looks <b>19%</b>; 20 looks <b>25%</b>.',
        'Check daily for three weeks and roughly <b>one A/A test in four</b> would “win” at some point. Real tests pick up the same false wins.',
        'Fix 1: compute the sample size, run to the end date, read once. Fix 2: a <b>sequential</b> test whose bounds are stricter early, so you may look often and still keep 5%.',
        'Watching is not the sin. Stop at once for <b>harm</b>: crashes, broken guardrails. Just never stop a fixed-sample test early because it looks like a win.',
        'Peeking turns 5% into 25%. Decide how and when you will look before the test starts.'
      ],
      waits: [3600, 3400, 3400, 3600, 4000, 4000, 3800, 4200, 4000, 3200],
      state: function (a, k) {
        kDots.forEach(function (id, i) { tone(a, id, Math.abs(K_Z[i]) > 1.96 ? 'red' : 'blue'); a.rm(id, 'glow'); });
        if (k === 2) a.add(kDots[4], 'glow');
        K_LOOKS.forEach(function (l, i) { hset(a, 'abx-k-l' + i, l[1] / 0.30, Math.round(100 * l[1]) + '%'); });
        a.rm('abx-k-l3', 'glow');
        if (k === 6) a.add('abx-k-l3', 'glow');
      }
    })
  });

  /* ======================= 4. A/A tests and sample ratio mismatch ======================= */
  var Q_A = 50000, Q_B = 48600, Q_E = (Q_A + Q_B) / 2, Q_CHI = (Math.pow(Q_A - Q_E, 2) + Math.pow(Q_B - Q_E, 2)) / Q_E, Q_P = 2 * (1 - Phi(Math.sqrt(Q_CHI)));
  var Q_A2 = 49450, Q_B2 = 49150, Q_E2 = (Q_A2 + Q_B2) / 2, Q_CHI2 = (Math.pow(Q_A2 - Q_E2, 2) + Math.pow(Q_B2 - Q_E2, 2)) / Q_E2, Q_P2 = 2 * (1 - Phi(Math.sqrt(Q_CHI2)));
  var Q_AA = 20, Q_AAHIT = [13];   /* one example batch of 20 A/A tests: 1 false alarm = 5% */
  if (Q_E !== 49300 || Q_CHI.toFixed(1) !== '19.9' || Q_P.toFixed(6) !== '0.000008' || Math.round(1 / Q_P / 1000) !== 121 ||
    Q_CHI2.toFixed(1) !== '0.9' || Q_P2.toFixed(2) !== '0.34' || Q_AAHIT.length / Q_AA !== 0.05) throw new Error('aa-srm: data');
  var qAA = []; for (var qa = 0; qa < Q_AA; qa++) qAA.push('abx-q-a' + qa);
  var Q_CODE = [
    '# Planned 50/50. What the logs say:',
    'A, B = 50_000, 48_600',
    'expected = (A + B) / 2                        # 49,300',
    'chi2 = ((A - expected) ** 2',
    '        + (B - expected) ** 2) / expected',
    'print(round(chi2, 1))                         # 19.9',
    'from statistics import NormalDist',
    'p = 2 * (1 - NormalDist().cdf(chi2 ** 0.5))   # 1 degree of freedom',
    'print(f"{p:.6f}")                             # 0.000008 -> SRM',
    '# rule of thumb: p < 0.001 -> stop, do not read the metrics',
    '# healthy: 49,450 vs 49,150 -> chi2 0.9, p 0.34'
  ];
  S.push({
    level: 'mid', id: 'aa-srm', title: 'A/A Tests & Sample Ratio Mismatch', pillar: 'Trust', file: 'srm_check.py',
    tag: 'Before reading any metric, check the plumbing: <b>A/A tests</b> should “win” only about 5% of the time, and the arms must split as planned. A <b>sample ratio mismatch</b> means the result cannot be trusted.',
    code: Q_CODE.join('\n'),
    html:
      I('abx-q-rl', 20, 10, '<span class="region-l">20 A/A tests · same page both arms</span>', { w: 370, h: 150, cls: 'region hidden' }) +
      I('abx-q-grid', 36, 44, qAA.map(function (id) { return '<i class="abx-dot" id="' + id + '"></i>'; }).join(''), { w: 350, h: 62, cls: 'abx-grid hidden' }) +
      I('abx-q-aan', 36, 124, '1 of 20 “significant” = 5%: as expected', { cls: 'label hidden' }) +
      I('abx-q-sl', 20, 172, '<span id="abx-q-slt">Real test · planned 50/50</span>', { cls: 'label hidden' }) +
      hrow('abx-q-ha', 20, 196, 370, 'A · control', 'gray') +
      hrow('abx-q-hb', 20, 240, 370, 'B · treatment', 'green') +
      I('abx-q-gap', 20, 288, 'Expected <b>49,300</b> each. B is short by <b>700</b>, A over by 700.', { w: 370, cls: 'abx-note amber hidden' }) +
      I('abx-q-chi', 410, 12, '<span class="abx-hk">χ²</span><span class="abx-hl">Gap² ÷ expected, both arms</span><b class="abx-hv" id="abx-q-chiv">19.9</b>', { w: 352, cls: 'abx-row purple hidden' }) +
      I('abx-q-p', 410, 56, '<span class="abx-hk">p</span><span class="abx-hl">Split this uneven by luck</span><b class="abx-hv" id="abx-q-pv">0.000008</b>', { w: 370, cls: 'abx-row red hidden' }) +
      I('abx-q-vd', 410, 104, '<b>SRM.</b> p is far below 0.001: something removed users from one arm. Do not read the metrics.', { w: 370, cls: 'abx-note red hidden' }) +
      I('abx-q-cause', 410, 172, '<div class="hd">Usual suspects</div><div class="abx-chips">' +
        '<span class="chip red">B loads slower</span><span class="chip red">redirect in one arm</span><span class="chip amber">bot filter</span>' +
        '<span class="chip amber">crash in B</span><span class="chip purple">logging bug</span></div>', { w: 370, cls: 'card gray hidden' }) +
      I('abx-q-bias', 410, 290, 'The lost users are not random: if impatient visitors on slow phones drop out of B, B looks <b>better</b> than it is.', { w: 370, cls: 'abx-note red hidden' }) +
      I('abx-q-ok', 410, 104, 'Healthy split: 49,450 vs 49,150 gives χ² 0.9, p 0.34. Normal noise; go on to the metrics.', { w: 370, cls: 'abx-note green hidden' }) +
      moral('abx-q-moral', 398, 'Check the split before the metrics'),
    steps: steps({
      spec: [
        [0, 10, 'abx-q-rl abx-q-grid'], [1, 10, 'abx-q-aan'], [2, 10, 'abx-q-sl abx-q-ha abx-q-hb'], [3, 10, 'abx-q-gap'], [4, 10, 'abx-q-chi abx-q-p'],
        [5, 8, 'abx-q-vd'], [6, 8, 'abx-q-cause'], [7, 8, 'abx-q-bias'], [8, 10, 'abx-q-ok'], [9, 10, 'abx-q-moral']
      ],
      lines: [match(Q_CODE, '# Planned'), match(Q_CODE, '# Planned'), match(Q_CODE, 'A, B ='), match(Q_CODE, 'expected ='), match(Q_CODE, 'chi2 = ((A', '+ (B', 'print(round', 'p = 2', 'print(f'),
        match(Q_CODE, '# rule of thumb'), match(Q_CODE, '# rule of thumb'), match(Q_CODE, '# rule of thumb'), match(Q_CODE, '# healthy'), match(Q_CODE, 'chi2 = ((A')],
      says: [
        'First test the test. In an <b>A/A test</b> both arms get the same page. The platform runs it end to end: assignment, logging, metrics.',
        'Run many A/A tests and about <b>5%</b> should look “significant” by chance. Here 1 of 20. Many more means the pipeline is broken.',
        'Now a real test, planned as a 50/50 split. The logs show <b>50,000</b> users in A and <b>48,600</b> in B.',
        'With 98,600 users, a fair coin gives about <b>49,300</b> each. B is 700 short.',
        'A chi-square test asks how likely a split this uneven is by luck: χ² = <b>19.9</b>, p = <b>0.000008</b>, about 1 in 120,000.',
        'That is a <b>sample ratio mismatch</b> (SRM). A common rule: if the SRM check gives p below 0.001, stop. The metrics are not safe to read.',
        'Something removed users from one arm: a slower page, a redirect, a bot filter that treats the arms differently, a crash, a logging bug.',
        'The danger: the lost users are not random. If impatient users on slow phones vanish from B, B’s conversion looks <b>higher</b> than the truth.',
        'Compare a healthy split: 49,450 vs 49,150 gives χ² 0.9 and p 0.34. Normal noise; now read the metrics.',
        'A/A tests and an automatic SRM check on every experiment catch broken tests before they become wrong decisions.'
      ],
      waits: [3600, 3600, 3400, 3200, 4000, 4000, 3800, 4000, 3600, 3400],
      state: function (a, k) {
        qAA.forEach(function (id, i) { tone(a, id, k >= 1 && Q_AAHIT.indexOf(i) >= 0 ? 'red' : 'blue'); });
        var ok = k >= 8;
        a.text('abx-q-slt', ok ? 'Another test · planned 50/50' : 'Real test · planned 50/50');
        hset(a, 'abx-q-ha', (ok ? Q_A2 : Q_A) / 52000, comma(ok ? Q_A2 : Q_A));
        hset(a, 'abx-q-hb', (ok ? Q_B2 : Q_B) / 52000, comma(ok ? Q_B2 : Q_B));
        a.text('abx-q-chiv', (ok ? Q_CHI2 : Q_CHI).toFixed(1));
        a.text('abx-q-pv', ok ? Q_P2.toFixed(2) : Q_P.toFixed(6));
        tone(a, 'abx-q-p', ok ? 'green' : 'red');
        a.text('abx-q-gap', ok ? 'Expected <b>49,300</b> each. Off by <b>150</b>: well within chance.' : 'Expected <b>49,300</b> each. B is short by <b>700</b>, A over by 700.');
        tone(a, 'abx-q-gap', ok ? 'green' : 'amber');
        a.rm('abx-q-hb', 'glow');
        if (k === 3) a.add('abx-q-hb', 'glow');
        if (k === 5) a.flash('abx-q-vd');
      }
    })
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'significance-ci': {
      facts: [['Standard error', 'How much an estimate would vary across repeated samples of the same size'],
        ['z-statistic', 'Observed difference divided by its standard error'],
        ['p-value', 'Probability of a result at least this extreme if the true effect were zero'],
        ['95% confidence interval', 'Estimate ± 1.96 standard errors; the range of effects the data are consistent with'],
        ['Statistical vs practical significance', 'A tiny effect can be significant with huge samples; ask whether it is worth shipping']],
      pitfalls: ['Reading p = 0.04 as “96% chance B is better”.',
        'Treating p = 0.051 and p = 0.049 as opposite results.',
        'Reporting only the p-value, so nobody sees that the interval runs from almost nothing to a large win.',
        'Calling a non-significant result “no effect” when the interval is wide: it means “not enough evidence”.'],
      uses: ['Experiment scorecards show each metric’s change with its interval, colour-coded by significance.',
        'Decision reviews compare the interval with the smallest effect that would pay for the change.',
        'Analysts quote relative lift with an interval, e.g. “+12% (−0.4% to +24%)”.'],
      interview: [{ q: 'What does a p-value of 0.03 mean?', a: 'If the change truly had no effect, a difference at least this large would appear about 3% of the time by chance. It is not the probability that the change works, and it says nothing about the size of the effect.' },
        { q: 'Why prefer confidence intervals to p-values?', a: 'An interval shows both the likely size of the effect and the uncertainty, in the metric’s own units, so people can judge practical value. Whether it excludes zero carries the same information as the significance test.' }]
    },
    'sample-size-power': {
      facts: [['MDE', 'Minimum detectable effect: the smallest true effect the test is designed to detect'],
        ['α (alpha)', 'False-positive rate when there is no effect; often 5% two-sided'],
        ['Power (1 − β)', 'Probability of detecting the MDE if it is real; often 80%'],
        ['n per arm', 'About (z₁₋α/₂ + z_power)² × variance ÷ MDE²'],
        ['Run time', 'Required users ÷ daily eligible traffic, rounded up to whole weeks']],
      pitfalls: ['Picking the MDE to fit the traffic you have, instead of what would matter to the business.',
        'Stopping when “enough data” feels right, which lowers power and invites peeking.',
        'Using page views as n when you randomised users.',
        'Forgetting that only users who reach the changed page count as eligible traffic.'],
      uses: ['Experiment briefs list baseline, MDE, α, power, sample size and end date before launch.',
        'Teams with little traffic choose bolder changes or bigger MDEs rather than run tests for months.',
        'Platforms show a live power estimate so owners know whether a test can ever conclude.'],
      interview: [{ q: 'Your test needs 120,000 users per arm and you get 5,000 a day. What do you do?', a: 'That is about 48 days. Options: target a bigger MDE (a bolder change), use a more sensitive metric or variance reduction such as CUPED, run on more surfaces, or accept a long test. Do not just run it for two weeks and hope.' },
        { q: 'Why does sample size grow with the square of 1/MDE?', a: 'The standard error shrinks with the square root of n. To detect an effect half as large you need the standard error halved, which takes four times the users.' }]
    },
    'peeking': {
      facts: [['Peeking', 'Repeatedly testing a fixed-sample experiment and stopping at the first significant result'],
        ['Inflated false-positive rate', 'Five looks give about 14%, ten about 19%, twenty about 25% (nominal 5% each)'],
        ['Sequential testing', 'Designs that allow interim looks while controlling the overall error rate'],
        ['Alpha spending', 'Splitting the total α across planned looks, stricter early (O’Brien–Fleming style)'],
        ['Always-valid inference', 'Methods (e.g. mixture sequential tests) whose p-values stay valid at any stopping time']],
      pitfalls: ['A dashboard that turns green the first day p dips below 0.05.',
        'Extending a test “a few more days” because it is almost significant.',
        'Stopping early for a win, which also exaggerates the size of the effect.'],
      uses: ['Experiment platforms offer sequential modes so owners can monitor safely.',
        'Guardrail alerts stop tests early for harm without touching the decision metric.',
        'Pre-registered end dates in the experiment brief.'],
      interview: [{ q: 'A PM wants to stop a test on day 3 because p = 0.02. What do you say?', a: 'With repeated daily looks the false-positive rate is far above 5%, and early wins also overstate the effect. Unless the test was designed as sequential, run it to the planned sample size. Stopping early is right only for harm.' },
        { q: 'How can you monitor a test continuously without inflating errors?', a: 'Use a sequential design: group-sequential boundaries with alpha spending, or always-valid methods. They widen the early thresholds so the total false-positive rate stays at the chosen α.' }]
    },
    'aa-srm': {
      facts: [['A/A test', 'Both arms get the identical experience; checks the platform end to end'],
        ['Sample ratio mismatch (SRM)', 'Observed split differs from the planned split more than chance allows'],
        ['Chi-square goodness-of-fit', 'Σ (observed − expected)² ÷ expected; used to test the split'],
        ['SRM threshold', 'Many teams treat p < 0.001 as a failed check'],
        ['Survivorship in arms', 'Users lost from one arm are usually not random, so they bias every metric']],
      pitfalls: ['Reading the metrics of a test that failed its SRM check “just to see”.',
        'Running one A/A test and declaring the platform trustworthy.',
        'Fixing SRM by re-weighting arms instead of finding the cause.',
        'Counting users only after a step that the treatment itself changes (e.g. after a slower page loads).'],
      uses: ['Platforms run an SRM check on every experiment and hide results when it fails.',
        'New metrics are validated with batches of A/A tests: about 5% false positives expected.',
        'SRM investigations look at the split by browser, country, day and app version to find the leak.'],
      interview: [{ q: 'Your 50/50 test shows 50,000 vs 48,600 users. Is that a problem?', a: 'Yes: χ² ≈ 19.9, p ≈ 0.00001, far beyond chance. It is a sample ratio mismatch, so I would not read the metrics. I would look for what removes users from B: performance, redirects, bot filtering, crashes, or logging.' },
        { q: 'What does an A/A test tell you?', a: 'Whether randomisation, logging and the statistics behave: the split should match the plan and about 5% of metrics should look significant by chance. Too many “wins” point to a bug or a wrong variance formula.' }]
    }
  });
})();
