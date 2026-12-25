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
    level: 'mid', id: 'significance-ci', title: '結果の読み方：p値と信頼区間', pillar: '統計', file: 'read_result.py',
    tag: '群の差がニュースになるのは、偶然で生じる差より大きいときだけです。<b>信頼区間</b>は大きさと不確かさを同時に示し、<b>p値</b>は差がどれだけ意外かを言うだけです。',
    code: G_CODE.join('\n'),
    html: svg(wire('abx-s-ax', 'M 410 150 L 770 150', { marker: 'none', cls: 'drawn hidden' }) +
        wire('abx-s-zero', 'M ' + gX(0) + ' 92 L ' + gX(0) + ' 150', { marker: 'none', cls: 'drawn dashed hidden' })) +
      I('abx-s-rl', 20, 10, '<span class="region-l" id="abx-s-rlt">1群10,000人</span>', { w: 370, h: 222, cls: 'region hidden' }) +
      I('abx-s-bars', 50, 34, vbars('abx-s-b', [['A · 対照', 'gray'], ['B · 新ページ', 'green']], 190), { w: 310, h: 190, cls: 'hidden' }) +
      I('abx-s-se', 20, 242, '<span class="abx-hk">SE</span><span class="abx-hl">差の偶然の揺れ</span><b class="abx-hv" id="abx-s-sev">0.32 pts</b>', { w: 370, cls: 'abx-row blue hidden' }) +
      I('abx-s-z', 20, 286, '<span class="abx-hk">z</span><span class="abx-hl">差 ÷ SE</span><b class="abx-hv" id="abx-s-zv">1.89</b>', { w: 370, cls: 'abx-row purple hidden' }) +
      I('abx-s-p', 20, 330, '<span class="abx-hk">p</span><span class="abx-hl">Bに効果がなくてもこの差が出る確率</span><b class="abx-hv" id="abx-s-pv">0.058</b>', { w: 370, cls: 'abx-row amber hidden' }) +
      I('abx-s-gap', 410, 10, '<span class="abx-hk">差</span><span class="abx-hl">B − A</span><b class="abx-hv">+0.60 pts · +12%</b>', { w: 352, cls: 'abx-row green hidden' }) +
      I('abx-s-cil', 410, 62, '95%信頼区間：<b id="abx-s-cilv">−0.02 to +1.22</b> ポイント', { w: 370, cls: 'label abx-center hidden' }) +
      I('abx-s-ci', gX(G_LO), 116, '', { w: gX(G_HI) - gX(G_LO), h: 12, cls: 'abx-cibar amber hidden' }) +
      I('abx-s-pt', gX(G_D) - 8, 114, '', { w: 16, h: 16, cls: 'abx-cipt hidden' }) +
      gTicks.join('') +
      I('abx-s-myth', 410, 196, 'p値はBのほうが良い確率では<b>なく</b>、効果の大きさでもありません。<b>Bが何も変えなかったとしたら</b>、この差がどれだけ意外かを言っています。', { w: 370, cls: 'abx-note red hidden' }) +
      I('abx-s-big', 410, 196, '同じ率で1群<b>40,000</b>人なら：揺れは半分になり、区間は<b>+0.29 to +0.91</b>ポイントに縮んでゼロから離れます。', { w: 370, cls: 'abx-note green hidden' }) +
      moral('abx-s-moral', 398, '区間を報告する：効果の大きさと不確かさ'),
    steps: steps({
      spec: [
        [0, 9, 'abx-s-rl abx-s-bars'], [1, 9, 'abx-s-gap'], [2, 9, 'abx-s-se'], [3, 9, 'abx-s-z'], [4, 9, 'abx-s-p'],
        [5, 9, ['abx-s-ax', 'abx-s-zero', 'abx-s-cil', 'abx-s-ci', 'abx-s-pt'].concat(gTickIds)], [6, 7, 'abx-s-myth'], [7, 9, 'abx-s-big'], [8, 9, 'abx-s-moral']
      ],
      lines: [match(G_CODE, 'n_a, conv_a', 'n_b, conv_b', 'p_a, p_b'), match(G_CODE, 'diff = p_b'), match(G_CODE, 'se = ('), match(G_CODE, 'z = diff'),
        match(G_CODE, 'from statistics', 'p = 2 *'), match(G_CODE, 'lo, hi', 'print(f'), match(G_CODE, 'p = 2 *'), match(G_CODE, '# 4x', 'n_a = n_b'), match(G_CODE, 'lo, hi')],
      says: [
        'Komorebiは1群<b>10,000</b>人で新しい商品ページを試します。対照のコンバージョンは<b>5.0%</b>（500件）、新ページは<b>5.6%</b>（560件）。',
        '差は<b>+0.60ポイント</b>、相対で12%の上昇です。本当の問い：それはページのおかげか、たまたまどちらの群に誰が入ったかの運か？',
        '<b>標準誤差</b>は、新しいユーザーで同じテストをやり直したら差がどれだけ揺れるかを測ります。ここでは<b>0.32ポイント</b>です。',
        '<b>z</b> = 差 ÷ 標準誤差 = <b>1.89</b>。差はゼロから揺れ2つ分にも届かず、大したことはありません。',
        '<b>p値</b>は<b>0.058</b>：ページに効果がなくても、この大きさ以上の差がおよそ6%の確率で出ます。ふつう使う0.05の線より上です。',
        '<b>95%信頼区間</b>はもっと多くを語ります：−0.02から+1.22ポイント。データは「効果なし」から大きな勝ちまで、どれとも合います。ゼロにかかっているので有意ではありません。',
        'よくある誤り：「p = 0.058 だからBのほうが良い確率は94%」。違います。p値はBに効果がないと仮定して、データがどれだけ変かを問うものです。',
        '同じ率でユーザーが<b>4倍</b>なら、標準誤差は半分の0.16になります。z = 3.79、p = 0.0002、区間<b>+0.29 to +0.91</b>はゼロから離れます。',
        '同じ差でも確かさは違います。いつも区間を報告しましょう：効果がどれだけ大きくありうるか、どれだけ確かかを示します。'
      ],
      waits: [3800, 3600, 3800, 3400, 4000, 4200, 3800, 4200, 3400],
      state: function (a, k) {
        var big = k >= 7;
        bar(a, 'abx-s-b0', G_PA / 0.07, pc(G_PA));
        bar(a, 'abx-s-b1', G_PB / 0.07, pc(G_PB));
        a.text('abx-s-rlt', big ? '1群40,000人' : '1群10,000人');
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
    ['abx-n-d0', '基準値', '現在のコンバージョン', '5.0%', 'gray'],
    ['abx-n-d1', 'MDE', '見つける価値のある最小の上昇', '+10% → 5.5%', 'blue'],
    ['abx-n-d2', 'α', '効果がないときの誤検出', '5%', 'amber'],
    ['abx-n-d3', '検出力', '本当のMDEを捉える確率', '80%', 'green']
  ];
  var nCells = [];
  for (var nc = 0; nc < 21; nc++) nCells.push('abx-n-c' + nc);
  S.push({
    level: 'mid', id: 'sample-size-power', title: 'サンプルサイズ・検出力・MDE', pillar: '計画', file: 'sample_size.py',
    tag: 'まず<b>見つける価値のある最小の効果</b>、誤検出率、検出力を決めます。それで必要なユーザー数が決まり、テストを何<b>週間</b>走らせるかが決まります。',
    code: N_CODE.join('\n'),
    html:
      nDials.map(function (d, i) {
        return I(d[0], 20, 12 + i * 48, '<span class="abx-hk">' + d[1] + '</span><span class="abx-hl">' + d[2] + '</span><b class="abx-hv">' + d[3] + '</b>', { w: 370, h: 40, cls: 'abx-row ' + d[4] + ' hidden' });
      }).join('') +
      I('abx-n-miss', 20, 210, '検出力80%とは、本当の+10%の上昇を<b>5回に1回見逃す</b>ということです。これがβ、偽陰性率です。', { w: 370, cls: 'abx-note green hidden' }) +
      I('abx-n-hl', 410, 12, '1群あたりのユーザー数（基準値 5.0%）', { cls: 'label hidden' }) +
      hrow('abx-n-h0', 410, 38, 370, 'MDE +20%', 'gray') +
      hrow('abx-n-h1', 410, 84, 370, 'MDE +10%', 'blue') +
      hrow('abx-n-h2', 410, 130, 370, 'MDE +5%', 'purple') +
      I('abx-n-x4', 410, 180, 'MDEを半分にすると、ユーザーは約<b>4倍</b>必要です：n は 1 ÷ MDE² に比例します。', { w: 370, cls: 'abx-note purple hidden' }) +
      I('abx-n-cl', 20, 262, '<span id="abx-n-clt">1日4,000人 → 15.6日</span>', { cls: 'label hidden' }) +
      I('abx-n-cal', 20, 286, nCells.map(function (id, i) {
        return '<i class="abx-cell" id="' + id + '">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'][i % 7] + '</i>';
      }).join(''), { w: 370, h: 96, cls: 'abx-cal hidden' }) +
      I('abx-n-wk', 410, 262, '<b>丸3週間</b>に切り上げます：平日も週末も同じだけ数え、欠けたデータの余裕も持たせます。', { w: 370, cls: 'abx-note blue hidden' }) +
      I('abx-n-low', 410, 262, '<b>1週間</b>で止めると（1群14,000人）、検出力は約<b>47%</b>に落ちます：本当の+10%を半分ほど見逃します。', { w: 370, cls: 'abx-note red hidden' }) +
      moral('abx-n-moral', 398, 'まずMDE・α・検出力を決める。それが期間を決める'),
    steps: steps({
      spec: [
        [0, 10, 'abx-n-d0'], [1, 10, 'abx-n-d1'], [2, 10, 'abx-n-d2'], [3, 10, 'abx-n-d3'], [3, 4, 'abx-n-miss'],
        [4, 10, 'abx-n-hl abx-n-h1'], [5, 10, 'abx-n-h0 abx-n-h2'], [5, 6, 'abx-n-x4'], [6, 10, 'abx-n-cl abx-n-cal'], [7, 8, 'abx-n-wk'], [8, 9, 'abx-n-low'], [9, 10, 'abx-n-moral']
      ],
      lines: [match(N_CODE, 'def n_per_arm'), match(N_CODE, 'p1, p2'), match(N_CODE, 'k = ('), match(N_CODE, 'k = ('), match(N_CODE, 'return k *'),
        match(N_CODE, 'for mde', 'print(mde', '# 0.2'), match(N_CODE, 'DAILY =', 'days ='), match(N_CODE, 'weeks ='), match(N_CODE, 'days ='), match(N_CODE, 'def n_per_arm')],
      says: [
        'テストに何人必要でしょうか？手元の数字から始めます：Komorebiの購入画面のコンバージョンは<b>5.0%</b>です。',
        '<b>MDE</b>（最小検出効果）を選びます：見つける価値のある最小の上昇です。ここでは相対<b>+10%</b>、5.0%から5.5%へ。',
        '<b>α</b>を選びます：変更に効果がないときに受け入れる誤検出率です。ふつうは<b>5%</b>。',
        '<b>検出力</b>を選びます：MDEが本当にあるとき、それを検出する確率です。<b>80%</b>がよく使われ、本当の勝ちの5回に1回は見逃します。',
        '公式に入れると：<b>1群31,231人</b>。分子に指標の分散、分母にMDEの2乗が来ます。',
        'この2乗が効きます。MDE +20%なら1群8,155人で済みますが、+5%なら<b>122,121</b>人。効果を半分にすると、ユーザーは4倍です。',
        'Komorebiには両群合わせて1日<b>4,000</b>人が来ます：62,462 ÷ 4,000 = <b>15.6日</b>。',
        '<b>丸1週単位</b>に切り上げ、月曜も土曜も同じだけ数えます：<b>3週間</b>。その終了日を計画に書きます。',
        '1週間で止めたくなります。すると各群14,000人で、検出力はわずか<b>47%</b>：本当の効果に対してコイン投げです。',
        'MDE・α・検出力はビジネスの判断です。先に決めれば、サンプルサイズと終了日は後からついてきます。'
      ],
      waits: [3200, 3800, 3400, 3800, 3800, 4000, 3600, 3800, 4000, 3400],
      state: function (a, k) {
        hset(a, 'abx-n-h0', N_N[0] / N_N[2], comma(N_N[0]));
        hset(a, 'abx-n-h1', N_N[1] / N_N[2], comma(N_N[1]));
        hset(a, 'abx-n-h2', 1, comma(N_N[2]));
        a.text('abx-n-clt', k >= 7 ? '3週間 = 21日、訪問者84,000人' : k === 8 ? '' : '1日4,000人 → 15.6日');
        if (k === 8) a.text('abx-n-clt', '7日で停止');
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
    level: 'mid', id: 'peeking', title: 'のぞき見の問題', pillar: '統計', file: 'peeking.py',
    tag: 'サンプル数を固定したテストを毎日チェックし、最初に「有意」になったところで止めると、誤検出は5%をはるかに超えます。<b>サンプルサイズを固定</b>するか、何度も見る前提の<b>逐次</b>検定を使います。',
    code: K_CODE.join('\n'),
    html: svg(wire('abx-k-thr', 'M 40 ' + ky(1.96) + ' L 380 ' + ky(1.96), { marker: 'none', cls: 'drawn dashed hidden' }) +
        wire('abx-k-base', 'M 40 ' + ky(0) + ' L 380 ' + ky(0), { marker: 'none', cls: 'drawn hidden' }) +
        wire('abx-k-path', 'M ' + K_Z.map(function (z, i) { return (kx(i + 1)) + ' ' + ky(z); }).join(' L '), { marker: 'none', cls: 'abx-kpath drawn hidden' })) +
      I('abx-k-rl', 20, 10, '<span class="region-l">A/Aテスト · 日ごとのz</span>', { w: 370, h: 350, cls: 'region hidden' }) +
      I('abx-k-tl', 286, ky(1.96) - 24, 'z = 1.96', { cls: 'label hidden' }) +
      kDots.map(function (id, i) { return I(id, kx(i + 1) - 7, ky(K_Z[i]) - 7, '', { w: 14, h: 14, cls: 'abx-kdot hidden' }); }).join('') +
      I('abx-k-day', 40, 334, '1日目 → 14日目', { cls: 'label hidden' }) +
      I('abx-k-stop', 410, 12, '<div class="hd">5日目：z = 2.05、p = 0.04</div><div class="abx-small">「有意だ！止めてBをリリース」。でもBはAと<b>同じページ</b>です。</div>', { w: 370, cls: 'card red hidden' }) +
      I('abx-k-why', 410, 116, '見るたびに5%の確率がもう1つ増えます。zの線はさまよい、何度も見れば<b>少なくとも1回</b>線を越えることは5%よりずっと多くなります。', { w: 370, cls: 'abx-note amber hidden' }) +
      I('abx-k-tbl', 410, 116, 'A/Aテストの誤検出率（見た回数別）', { cls: 'label hidden' }) +
      K_LOOKS.map(function (l, i) { return hrow('abx-k-l' + i, 410, 140 + i * 44, 370, l[0] + (l[0] === 1 ? '回見る' : '回見る'), i ? 'red' : 'green'); }).join('') +
      I('abx-k-fix', 410, 116, '<div class="hd">2つの正直な対策</div><div class="abx-small"><b>1.</b> サンプルサイズを固定し、最後に1回だけ読む。</div>' +
        '<div class="abx-small"><b>2.</b> <b>逐次</b>検定：早い時点の基準を厳しくし、全体の誤検出率を5%に保つ。</div>', { w: 370, cls: 'card blue hidden' }) +
      I('abx-k-harm', 410, 268, '<b>害</b>を探して見るのはいつでも大丈夫：エラーやガードレールが壊れたらすぐ止めます。固定サンプルのテストを<b>勝ち</b>で早く止めてはいけません。', { w: 370, cls: 'abx-note green hidden' }) +
      moral('abx-k-moral', 398, '見る前に、いつ見るかを決める'),
    steps: steps({
      spec: [
        [0, 10, 'abx-k-rl abx-k-thr abx-k-base abx-k-tl abx-k-day'], [0, 10, kDots.slice(0, 3)], [1, 10, kDots.slice(3, 4)], [2, 10, kDots.slice(4, 5)],
        [2, 4, 'abx-k-stop'], [3, 10, kDots.slice(5).concat(['abx-k-path'])], [4, 5, 'abx-k-why'], [5, 7, ['abx-k-tbl'].concat(K_LOOKS.map(function (l, i) { return 'abx-k-l' + i; }))],
        [7, 10, 'abx-k-fix'], [8, 10, 'abx-k-harm'], [9, 10, 'abx-k-moral']
      ],
      lines: [match(K_CODE, '# A/A test', 'Z_BY_DAY'), match(K_CODE, 'Z_BY_DAY'), match(K_CODE, 'first =', 'if abs(z)', 'print(first)'), match(K_CODE, '1.0, 1.2'),
        match(K_CODE, '# chance of'), match(K_CODE, 'LOOKS ='), match(K_CODE, 'LOOKS ='), match(K_CODE, '# fix 1', '# fix 2'), match(K_CODE, '# always allowed'), match(K_CODE, '# fix 1')],
      says: [
        '<b>A/Aテスト</b>：両群に同じページを出すので、「効果」はすべて純粋な偶然です。チームは毎朝ダッシュボードを見ます。',
        '1〜4日目：zは1.1、1.5、1.8と上がっていきます。本当は何も起きていません。偶然の差がさまよっているだけです。',
        '5日目：z = <b>2.05</b>、p = 0.04。0.05未満！誰かが「有意だ、リリースしよう」と言います。',
        'さらに2週間待つと、線は14日目に<b>0.7</b>まで戻ります。最初から何もなかったのです。',
        'だまされる理由：5%という約束は、固定サンプルを<b>1回</b>見たときのものです。見るたびに、さまよう線が越えるチャンスが増えます。',
        '増えていくデータを繰り返し見たときの古典的な結果：1回なら5%のまま、5回で約<b>14%</b>、10回で<b>19%</b>、20回で<b>25%</b>。',
        '3週間毎日チェックすると、およそ<b>A/Aテスト4つに1つ</b>がどこかで「勝ち」ます。本物のテストも同じ偽の勝ちを拾います。',
        '対策1：サンプルサイズを計算し、終了日まで走らせ、1回だけ読む。対策2：早い時点の基準が厳しい<b>逐次</b>検定。何度見ても5%を保てます。',
        '見ること自体は罪ではありません。<b>害</b>があればすぐ止めます：クラッシュ、壊れたガードレール。勝ちに見えるからといって、固定サンプルのテストを早く止めないことです。',
        'のぞき見は5%を25%に変えます。テストの前に、どう、いつ見るかを決めましょう。'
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
    level: 'mid', id: 'aa-srm', title: 'A/Aテストとサンプル比率のずれ', pillar: '信頼性', file: 'srm_check.py',
    tag: '指標を読む前に配管を確かめます：<b>A/Aテスト</b>の「勝ち」は約5%だけのはずで、群は計画どおりに分かれていなければなりません。<b>サンプル比率のずれ</b>があれば、結果は信用できません。',
    code: Q_CODE.join('\n'),
    html:
      I('abx-q-rl', 20, 10, '<span class="region-l">A/Aテスト20回 · 両群同じページ</span>', { w: 370, h: 150, cls: 'region hidden' }) +
      I('abx-q-grid', 36, 44, qAA.map(function (id) { return '<i class="abx-dot" id="' + id + '"></i>'; }).join(''), { w: 350, h: 62, cls: 'abx-grid hidden' }) +
      I('abx-q-aan', 36, 124, '20回中1回「有意」= 5%：想定どおり', { cls: 'label hidden' }) +
      I('abx-q-sl', 20, 172, '<span id="abx-q-slt">本番テスト · 計画 50/50</span>', { cls: 'label hidden' }) +
      hrow('abx-q-ha', 20, 196, 370, 'A · 対照', 'gray') +
      hrow('abx-q-hb', 20, 240, 370, 'B · 処置', 'green') +
      I('abx-q-gap', 20, 288, '期待値は各<b>49,300</b>人。Bが<b>700</b>人少なく、Aが700人多い。', { w: 370, cls: 'abx-note amber hidden' }) +
      I('abx-q-chi', 410, 12, '<span class="abx-hk">χ²</span><span class="abx-hl">差² ÷ 期待値、両群の合計</span><b class="abx-hv" id="abx-q-chiv">19.9</b>', { w: 352, cls: 'abx-row purple hidden' }) +
      I('abx-q-p', 410, 56, '<span class="abx-hk">p</span><span class="abx-hl">偶然でここまで偏る確率</span><b class="abx-hv" id="abx-q-pv">0.000008</b>', { w: 370, cls: 'abx-row red hidden' }) +
      I('abx-q-vd', 410, 104, '<b>SRM。</b>pは0.001をはるかに下回ります：何かが片方の群からユーザーを消しました。指標を読んではいけません。', { w: 370, cls: 'abx-note red hidden' }) +
      I('abx-q-cause', 410, 172, '<div class="hd">よくある原因</div><div class="abx-chips">' +
        '<span class="chip red">Bの表示が遅い</span><span class="chip red">片方だけリダイレクト</span><span class="chip amber">ボット除外</span>' +
        '<span class="chip amber">Bでクラッシュ</span><span class="chip purple">ログのバグ</span></div>', { w: 370, cls: 'card gray hidden' }) +
      I('abx-q-bias', 410, 290, '消えたユーザーはランダムではありません：遅いスマホのせっかちな訪問者がBから抜けると、Bは実際より<b>良く</b>見えます。', { w: 370, cls: 'abx-note red hidden' }) +
      I('abx-q-ok', 410, 104, '健全な分かれ方：49,450 対 49,150 なら χ² 0.9、p 0.34。ふつうのノイズなので、指標に進みます。', { w: 370, cls: 'abx-note green hidden' }) +
      moral('abx-q-moral', 398, '指標の前に、分かれ方を確かめる'),
    steps: steps({
      spec: [
        [0, 10, 'abx-q-rl abx-q-grid'], [1, 10, 'abx-q-aan'], [2, 10, 'abx-q-sl abx-q-ha abx-q-hb'], [3, 10, 'abx-q-gap'], [4, 10, 'abx-q-chi abx-q-p'],
        [5, 8, 'abx-q-vd'], [6, 8, 'abx-q-cause'], [7, 8, 'abx-q-bias'], [8, 10, 'abx-q-ok'], [9, 10, 'abx-q-moral']
      ],
      lines: [match(Q_CODE, '# Planned'), match(Q_CODE, '# Planned'), match(Q_CODE, 'A, B ='), match(Q_CODE, 'expected ='), match(Q_CODE, 'chi2 = ((A', '+ (B', 'print(round', 'p = 2', 'print(f'),
        match(Q_CODE, '# rule of thumb'), match(Q_CODE, '# rule of thumb'), match(Q_CODE, '# rule of thumb'), match(Q_CODE, '# healthy'), match(Q_CODE, 'chi2 = ((A')],
      says: [
        'まずテストをテストします。<b>A/Aテスト</b>では両群に同じページを出し、割り当て・ログ・指標まで基盤を端から端まで動かします。',
        'A/Aテストをたくさん走らせると、約<b>5%</b>が偶然「有意」に見えるはずです。ここでは20回中1回。それよりずっと多ければ、パイプラインが壊れています。',
        '次は本番のテストで、50/50で計画しました。ログではAが<b>50,000</b>人、Bが<b>48,600</b>人です。',
        '98,600人なら、公平なコインで各約<b>49,300</b>人。Bは700人足りません。',
        'カイ二乗検定は、偶然でここまで偏る確率を問います：χ² = <b>19.9</b>、p = <b>0.000008</b>、およそ12万分の1です。',
        'これが<b>サンプル比率のずれ</b>（SRM）です。よくあるルール：SRMチェックのpが0.001未満なら止める。指標は安心して読めません。',
        '何かが片方の群からユーザーを消しました：遅いページ、リダイレクト、群で扱いの違うボット除外、クラッシュ、ログのバグ。',
        '危険なのは、消えたユーザーがランダムではないことです。遅いスマホのせっかちなユーザーがBから消えると、Bのコンバージョンは実際より<b>高く</b>見えます。',
        '健全な分かれ方と比べます：49,450 対 49,150 なら χ² 0.9、p 0.34。ふつうのノイズなので、ここで指標を読みます。',
        'A/Aテストと、すべての実験での自動SRMチェックが、壊れたテストを誤った判断になる前に捕まえます。'
      ],
      waits: [3600, 3600, 3400, 3200, 4000, 4000, 3800, 4000, 3600, 3400],
      state: function (a, k) {
        qAA.forEach(function (id, i) { tone(a, id, k >= 1 && Q_AAHIT.indexOf(i) >= 0 ? 'red' : 'blue'); });
        var ok = k >= 8;
        a.text('abx-q-slt', ok ? '別のテスト · 計画 50/50' : '本番テスト · 計画 50/50');
        hset(a, 'abx-q-ha', (ok ? Q_A2 : Q_A) / 52000, comma(ok ? Q_A2 : Q_A));
        hset(a, 'abx-q-hb', (ok ? Q_B2 : Q_B) / 52000, comma(ok ? Q_B2 : Q_B));
        a.text('abx-q-chiv', (ok ? Q_CHI2 : Q_CHI).toFixed(1));
        a.text('abx-q-pv', ok ? Q_P2.toFixed(2) : Q_P.toFixed(6));
        tone(a, 'abx-q-p', ok ? 'green' : 'red');
        a.text('abx-q-gap', ok ? '期待値は各<b>49,300</b>人。ずれは<b>150</b>人：十分に偶然の範囲です。' : '期待値は各<b>49,300</b>人。Bが<b>700</b>人少なく、Aが700人多い。');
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
      facts: [['標準誤差', '同じ大きさのサンプルを繰り返し取ったとき、推定値がどれだけばらつくか'],
        ['z-statistic', '観測された差を、その標準誤差で割ったもの'],
        ['p-value', '本当の効果がゼロのとき、少なくともこれほど極端な結果が出る確率'],
        ['95%信頼区間', '推定値 ± 1.96 標準誤差。データと矛盾しない効果の範囲'],
        ['統計的な有意と実務上の意味', 'サンプルが巨大なら小さな効果も有意になる。リリースする価値があるかを問う']],
      pitfalls: ['p = 0.04 を「Bのほうが良い確率は96%」と読む。',
        'p = 0.051 と p = 0.049 を正反対の結果として扱う。',
        'p値だけを報告し、区間がほぼゼロから大きな勝ちまで広がっていることを誰も知らない。',
        '区間が広いのに、有意でない結果を「効果なし」と呼ぶ：意味は「証拠が足りない」。'],
      uses: ['実験のスコアカードは、各指標の変化を区間とともに示し、有意性で色分けする。',
        '判断のレビューでは、区間を変更の元が取れる最小の効果と比べる。',
        'アナリストは相対上昇を区間付きで伝える。例：「+12%（−0.4%〜+24%）」。'],
      interview: [{ q: 'p値0.03とはどういう意味ですか？', a: '変更に本当に効果がなければ、少なくともこれほどの差が偶然で約3%の確率で出る、という意味です。変更が効く確率ではなく、効果の大きさについても何も言いません。' },
        { q: 'なぜp値より信頼区間を好むのですか？', a: '区間は効果のありそうな大きさと不確かさの両方を、指標そのものの単位で示すので、実務上の価値を判断できます。ゼロを含むかどうかは、有意性検定と同じ情報です。' }]
    },
    'sample-size-power': {
      facts: [['MDE', '最小検出効果：テストが検出できるように設計した、最小の本当の効果'],
        ['α（アルファ）', '効果がないときの偽陽性率。両側5%が多い'],
        ['検出力 (1 − β)', 'MDEが本当にあるとき、それを検出する確率。80%が多い'],
        ['n per arm', 'およそ (z₁₋α/₂ + z_power)² × 分散 ÷ MDE²'],
        ['期間', '必要なユーザー数 ÷ 1日の対象トラフィック。丸1週単位に切り上げる']],
      pitfalls: ['ビジネスにとって意味のある大きさではなく、手元のトラフィックに合わせてMDEを選ぶ。',
        '「データが十分」と感じたところで止め、検出力を下げてのぞき見を招く。',
        'ユーザーでランダム化したのに、ページビューを n として使う。',
        '変更したページに来たユーザーだけが対象トラフィックだということを忘れる。'],
      uses: ['実験ブリーフには、リリース前に基準値・MDE・α・検出力・サンプルサイズ・終了日を書く。',
        'トラフィックの少ないチームは、何か月も走らせる代わりに大胆な変更や大きなMDEを選ぶ。',
        '基盤は検出力の見込みをリアルタイムで示し、テストがそもそも結論に届くかを担当者に知らせる。'],
      interview: [{ q: 'テストに1群120,000人が必要で、1日5,000人しか来ません。どうしますか？', a: '約48日かかります。選択肢：より大きなMDE（より大胆な変更）を狙う、感度の高い指標やCUPEDのような分散削減を使う、より多くの画面で走らせる、または長いテストを受け入れる。2週間だけ走らせて祈るのはやめましょう。' },
        { q: 'サンプルサイズが 1/MDE の2乗で増えるのはなぜですか？', a: '標準誤差は n の平方根で小さくなります。半分の大きさの効果を検出するには標準誤差を半分にする必要があり、それには4倍のユーザーが要ります。' }]
    },
    'peeking': {
      facts: [['のぞき見', '固定サンプルの実験を何度も検定し、最初に有意になったところで止めること'],
        ['膨らんだ偽陽性率', '5回見ると約14%、10回で約19%、20回で約25%（各回は名目5%）'],
        ['逐次検定', '途中で見ることを許しつつ、全体の誤り率を抑える設計'],
        ['アルファ消費', '全体のαを計画した各回に配分し、早い時点ほど厳しくする（O’Brien–Fleming型）'],
        ['常に有効な推論', 'どの時点で止めてもp値が有効なままの手法（例：混合逐次検定）']],
      pitfalls: ['pが0.05を下回った最初の日に緑になるダッシュボード。',
        'もう少しで有意だからと、テストを「あと数日」延ばす。',
        '勝ちで早く止め、効果の大きさまで誇張してしまう。'],
      uses: ['実験基盤は逐次モードを用意し、担当者が安全に見守れるようにしている。',
        'ガードレールのアラートは、判断の指標に触れずに害でテストを早く止める。',
        '実験ブリーフに事前登録した終了日。'],
      interview: [{ q: 'pが0.02なので、PMが3日目にテストを止めたいと言います。何と答えますか？', a: '毎日繰り返し見ていれば偽陽性率は5%をはるかに超え、早い勝ちは効果も大きく見せます。逐次検定として設計していないなら、計画したサンプルサイズまで走らせます。早く止めてよいのは害があるときだけです。' },
        { q: '誤りを膨らませずに、テストを常に見守るには？', a: '逐次設計を使います：アルファ消費による群逐次の境界か、常に有効な手法です。早い時点の基準を広げることで、全体の偽陽性率を選んだαに保ちます。' }]
    },
    'aa-srm': {
      facts: [['A/Aテスト', '両群がまったく同じ体験をする。基盤を端から端まで確かめる'],
        ['サンプル比率のずれ（SRM）', '観測された分かれ方が、偶然で説明できる以上に計画とずれている'],
        ['カイ二乗適合度検定', 'Σ (観測 − 期待)² ÷ 期待。分かれ方の検定に使う'],
        ['SRMのしきい値', '多くのチームは p < 0.001 をチェック失敗とみなす'],
        ['群ごとの生き残り', '片方の群から消えたユーザーはふつうランダムではなく、すべての指標を偏らせる']],
      pitfalls: ['SRMチェックに失敗したテストの指標を「ちょっと見るだけ」と読む。',
        'A/Aテストを1回だけ走らせ、基盤は信頼できると宣言する。',
        '原因を探さず、群に重みを付け直してSRMを「直す」。',
        '処置そのものが変えるステップの後でだけユーザーを数える（例：遅いページが読み込まれた後）。'],
      uses: ['基盤はすべての実験でSRMチェックを行い、失敗したら結果を隠す。',
        '新しい指標はA/Aテストをまとめて走らせて検証する：偽陽性は約5%のはず。',
        'SRMの調査では、ブラウザ・国・日・アプリのバージョン別に分かれ方を見て漏れを探す。'],
      interview: [{ q: '50/50のテストで 50,000 対 48,600 人でした。問題ですか？', a: 'はい。χ² ≈ 19.9、p ≈ 0.00001 で、偶然の範囲をはるかに超えています。サンプル比率のずれなので指標は読みません。Bからユーザーを消しているものを探します：性能、リダイレクト、ボット除外、クラッシュ、ログ。' },
        { q: 'A/Aテストで何がわかりますか？', a: 'ランダム化・ログ・統計が正しく動いているかです：分かれ方は計画どおりで、指標の約5%が偶然有意に見えるはずです。「勝ち」が多すぎるなら、バグか分散の式の誤りを示しています。' }]
    }
  });
})();
