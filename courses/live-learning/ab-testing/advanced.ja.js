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
    level: 'adv', id: 'cuped', title: 'CUPED：事前データでノイズを減らす', pillar: '感度', file: 'cuped.py',
    tag: '指標のばらつきの多くは、テストの<b>前</b>からありました。先月の行動から予測できる部分を差し引くと、同じテストに必要な<b>ユーザー数</b>がずっと少なくなります。',
    code: C_CODE.join('\n'),
    html: svg(wire('abx-c-fit', 'M ' + cpx(0) + ' ' + cpy(C_MY - C_TH * C_MX).toFixed(1) + ' L ' + cpx(6000) + ' ' + cpy(C_MY + C_TH * (6000 - C_MX)).toFixed(1), { marker: 'none', cls: 'abx-fit drawn hidden' })) +
      I('abx-c-rl', 20, 10, '<span class="region-l">1つの点が1人のユーザー</span>', { w: 370, h: 362, cls: 'region hidden' }) +
      I('abx-c-ax', 40, 340, '前月の購入額 → ¥6,000', { cls: 'label hidden' }) +
      I('abx-c-ay', 36, 34, '↑ テスト月の購入額', { cls: 'label hidden' }) +
      cDots.map(function (id, i) { return I(id, cpx(C_X[i]) - 8, cpy(C_Y[i]) - 8, '', { w: 16, h: 16, cls: 'abx-cdot blue hidden' }); }).join('') +
      I('abx-c-l1', 410, 12, 'テスト月の購入額 · そのまま', { cls: 'label hidden' }) +
      I('abx-c-s1', 410, 34, '', { w: 370, h: 40, cls: 'abx-strip hidden' }) +
      cRaw.map(function (id, i) { return I(id, csx(C_Y[i]) - 7, 47, '', { w: 14, h: 14, cls: 'abx-cdot blue hidden' }); }).join('') +
      I('abx-c-l2', 410, 88, '先月の分を調整後', { cls: 'label hidden' }) +
      I('abx-c-s2', 410, 110, '', { w: 370, h: 40, cls: 'abx-strip hidden' }) +
      cAdj.map(function (id, i) { return I(id, csx(C_ADJ[i]) - 7, 123, '', { w: 14, h: 14, cls: 'abx-cdot green hidden' }); }).join('') +
      I('abx-c-th', 410, 166, '<span class="abx-hk">θ</span><span class="abx-hl">cov(X, Y) ÷ var(X)：傾き</span><b class="abx-hv">0.30</b>', { w: 370, cls: 'abx-row purple hidden' }) +
      I('abx-c-fm', 410, 210, '<span class="abx-mono">調整値 = Y − θ × (X − Xの平均)</span>', { w: 370, cls: 'abx-note purple hidden' }) +
      hrow('abx-c-v0', 410, 210, 370, '分散（元）', 'blue') +
      hrow('abx-c-v1', 410, 254, 370, 'CUPED後', 'green') +
      I('abx-c-n', 410, 304, '同じ検出力で<b>ユーザーが43%少なく</b>済みます：1群 31,231 → <b>17,664</b>。', { w: 370, cls: 'abx-note green hidden' }) +
      I('abx-c-rule', 410, 210, '<div class="hd">2つのルール</div><div class="abx-small"><b>事前：</b>X は割り当て前に測るので、テストで動くことはありません。</div>' +
        '<div class="abx-small"><b>同じθ：</b>両群に同じθを使います。X は偶然で均等になるので、差に偏りは出ません。</div>', { w: 370, cls: 'card amber hidden' }) +
      moral('abx-c-moral', 398, '予測できる分を引き、テストが変えた分を残す'),
    steps: steps({
      spec: [
        [0, 10, 'abx-c-l1 abx-c-s1'], [0, 10, cRaw], [1, 10, ['abx-c-rl', 'abx-c-ax', 'abx-c-ay'].concat(cDots)], [2, 10, 'abx-c-fit'], [3, 10, 'abx-c-th'],
        [4, 5, 'abx-c-fm'], [4, 10, ['abx-c-l2', 'abx-c-s2'].concat(cAdj)], [5, 7, 'abx-c-v0 abx-c-v1'], [6, 7, 'abx-c-n'], [7, 9, 'abx-c-rule'], [9, 10, 'abx-c-moral']
      ],
      lines: [match(C_CODE, 'Y = ['), match(C_CODE, 'X = ['), match(C_CODE, 'rho ='), match(C_CODE, 'theta ='), match(C_CODE, 'mx =', 'adj ='),
        match(C_CODE, 'print(round', '# 465714'), match(C_CODE, 'n_needed'), match(C_CODE, '# X must'), match(C_CODE, '# X must'), match(C_CODE, 'adj =')],
      says: [
        '1人あたりの購入額はばらつきが大きく、月¥2,100の人もいれば¥3,900の人もいます。このばらつきが小さな効果を隠し、大きなサンプルを必要にします。',
        'しかし、その大半はテストの<b>前</b>からありました。各ユーザーのテスト月の購入額を、前月の購入額に対してプロットします。',
        '2つは関係しています：相関は<b>0.66</b>。先月よく買った人は、今月もよく買う傾向があります。',
        '傾き<b>θ</b> = cov(X, Y) ÷ var(X) = <b>0.30</b>：先月の購入が¥1,000多いと、今月はおよそ¥300多くなります。',
        '予測できる部分を取り除きます：調整値 = Y − θ × (X − Xの平均)。調整後の値はずっと近くに集まります。',
        '分散は465,714から263,405へ、<b>43%</b>減ります。これはρ² = 0.66²で、これがCUPEDの仕組みのすべてです。',
        'サンプルサイズは分散に比例するので、1群31,231人だったテストは約<b>17,664</b>人で済みます。人数をそのままにすれば、区間が狭くなります。',
        'ルールは2つ。X は割り当ての<b>前</b>に測ること。そうすれば処置が X を変えることはありません。そして両群に同じθを使うことです。',
        'ランダム化で X は両群に均等に分かれるので、調整しても差の期待値は変わりません。履歴のないユーザーは、単に分散が減らないだけです。',
        'CUPEDは多くの実験基盤で標準になっています。手元にあるデータから、ただで感度が上がります。'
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
    level: 'adv', id: 'multiple-testing', title: '指標が多いほど偶然も増える', pillar: '統計', file: 'multiple.py',
    tag: '指標・バリアント・セグメントを1つ増やすたびに、5%のくじをもう1枚引くことになります。20個あれば、偽の「勝ち」が出るほうがふつうです。<b>主要指標を1つ</b>にするか、<b>Bonferroni</b>や<b>Benjamini–Hochberg</b>で補正します。',
    code: M_CODE.join('\n'),
    html:
      I('abx-m-rl', 20, 10, '<span class="region-l">指標20個 · 本当の効果なし</span>', { w: 370, h: 106, cls: 'region hidden' }) +
      I('abx-m-grid', 36, 40, mTiles.map(function (id, i) { return '<i class="abx-tile" id="' + id + '">' + (i + 1) + '</i>'; }).join(''), { w: 340, h: 64, cls: 'abx-tiles hidden' }) +
      I('abx-m-bl', 20, 126, '偽の勝ちが1つ以上出る確率', { cls: 'label hidden' }) +
      M_LOOK.map(function (l, i) { return hrow('abx-m-b' + i, 20, 148 + i * 44, 370, l[0] + (l[0] === 1 ? '個の指標' : '個の指標'), i ? 'red' : 'green'); }).join('') +
      I('abx-m-var', 20, 330, 'バリアントも同じ：A 対 B・C・D は<b>3つ</b>の比較、くじ3枚です。', { w: 370, cls: 'abx-note amber hidden' }) +
      I('abx-m-pri', 20, 330, '対策1：<b>主要指標1つ</b>で決めます。残りは説明用で、慎重に読みます。', { w: 370, cls: 'abx-note green hidden' }) +
      I('abx-m-when', 20, 316, '<b>Bonferroni</b>：偽の勝ちが1つでも高くつく少数の判断に。<b>BH</b>：多くの指標のふるい分けに。偽の発見を発見全体の約5%に抑えます。', { w: 370, cls: 'abx-note blue hidden' }) +
      I('abx-m-seg', 20, 316, '30通りに切り分けた後の「大阪のiPhoneユーザーには効く！」も同じ罠です。<b>新しい仮説</b>として、もう一度テストします。', { w: 370, cls: 'abx-note red hidden' }) +
      M_P.map(function (r, i) {
        return I(mRows[i], 410, 12 + i * 44, '<span class="abx-hn">' + r[0] + '</span><span class="abx-hl abx-mono">p = ' + r[1].toFixed(3) + '</span>' +
          '<span class="abx-mth" id="' + mRows[i] + 't"></span><b class="abx-mk" id="' + mRows[i] + 'k">–</b>', { w: 356, h: 38, cls: 'abx-row gray hidden' });
      }).join('') +
      I('abx-m-meth', 410, 284, '<span class="abx-hk" id="abx-m-mk">補正なし</span><span class="abx-hl" id="abx-m-ml">各指標で p &lt; 0.05</span><b class="abx-hv" id="abx-m-mv">4件勝ち</b>', { w: 370, cls: 'abx-row amber hidden' }) +
      moral('abx-m-moral', 398, '問いが多いほど、1問あたり強い証拠が要る'),
    steps: steps({
      spec: [
        [0, 10, 'abx-m-rl abx-m-grid'], [1, 10, ['abx-m-bl'].concat(M_LOOK.map(function (l, i) { return 'abx-m-b' + i; }))], [2, 3, 'abx-m-var'], [3, 4, 'abx-m-pri'],
        [4, 10, mRows.concat(['abx-m-meth'])], [7, 8, 'abx-m-when'], [8, 9, 'abx-m-seg'], [9, 10, 'abx-m-moral']
      ],
      lines: [match(M_CODE, 'ALPHA, M'), match(M_CODE, 'print(1 -'), match(M_CODE, 'print(1 -'), match(M_CODE, 'ALPHA, M'), match(M_CODE, 'P = {', '"clicks"', 'raw ='),
        match(M_CODE, 'bonferroni =', '# orders, basket'), match(M_CODE, 'ranked =', 'k = max', 'if p <=', 'bh ='), match(M_CODE, 'bonferroni =', 'bh ='), match(M_CODE, '# a segment'), match(M_CODE, 'bh =')],
      says: [
        '<b>指標が20個</b>あるテストで、変更には本当に何の効果もないとします。それでも各指標には、有意に見える確率が5%あります。',
        '確率は積み上がります：指標1個で5%、5個で<b>23%</b>、10個で<b>40%</b>、20個で<b>64%</b>。どこかで偽の「勝ち」が出るほうがふつうです。',
        'バリアントも同じです。A 対 B、A 対 C、A 対 D は3つの比較。バリアントが10個なら、くじは10枚です。',
        '対策1は基礎編のとおり：<b>主要指標1つ</b>で決めます。ほかの指標は結果の説明に使い、勝者探しには使いません。',
        '複数の指標が本当に重要なら、補正します。6つの指標とp値：補正なしの0.05の線では、<b>4つ</b>が勝ちに見えます。',
        '<b>Bonferroni</b>はαを検定の数で割ります：0.05 ÷ 6 = 0.0083。通るのは<b>2つ</b>だけ。単純で厳しく、偽の勝ちが<b>1つでも</b>出る確率を5%に抑えます。',
        '<b>Benjamini–Hochberg</b>：p値を小さい順に並べ、i番目を i ÷ 6 × 0.05 と比べます。3番目（0.020 ≤ 0.025）は通り、4番目（0.041 > 0.033）は通りません：勝ちは<b>3つ</b>。',
        'BHが抑えるのは<b>偽発見率</b>、つまり発見のうち偽の勝ちが占める割合です。高くつく少数の判断にはBonferroni、多くの指標のふるい分けにはBHを使います。',
        'セグメントも同じ罠です。30個のセグメントに分ければ、1つは偶然で光ります。セグメントの結果は、新しいテストのための新しい仮説です。',
        '1つのテストに多くを問うほど、1つ1つの答えには強い証拠が必要です。'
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
        a.text('abx-m-mk', mode === 'raw' ? '補正なし' : mode === 'bon' ? 'Bonferroni' : 'BH');
        a.text('abx-m-ml', mode === 'raw' ? '各指標で p &lt; 0.05' : mode === 'bon' ? 'p &lt; 0.05 ÷ 6' : 'i番目の p ≤ i ÷ 6 × 0.05');
        a.text('abx-m-mv', (mode === 'raw' ? M_RAW : mode === 'bon' ? M_BON : M_BH) + '件勝ち');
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
    level: 'adv', id: 'novelty-effects', title: '新奇効果・初頭効果と長期の効果', pillar: '時間', file: 'novelty.py',
    tag: '1週目の上昇は薄れていく好奇心（<b>新奇効果</b>）かもしれず、1週目の低下は戻っていく習慣（<b>初頭効果</b>）かもしれません。効果を<b>時間の流れ</b>で見て、新規と既存ユーザーを比べます。',
    code: V_CODE.join('\n'),
    html: svg(wire('abx-v-zero', 'M 40 ' + V0 + ' L 380 ' + V0, { marker: 'none', cls: 'drawn hidden' })) +
      I('abx-v-rl', 20, 10, '<span class="region-l" id="abx-v-rlt">週ごとのクリック上昇率</span>', { w: 370, h: 362, cls: 'region hidden' }) +
      I('abx-v-lg', 36, 36, '<span class="chip blue">returning users</span><span class="chip green">new users</span>', { w: 340, cls: 'abx-chips hidden' }) +
      I('abx-v-lg2', 36, 36, '<span class="chip amber">新しい購入画面 · 全ユーザー</span>', { w: 340, cls: 'abx-chips hidden' }) +
      vIds('r').map(function (id, w) { return vBar(id, vgx(w), 'blue'); }).join('') +
      vIds('n').map(function (id, w) { return vBar(id, vgx(w) + 38, 'green'); }).join('') +
      vIds('p').map(function (id, w) { return vBar(id, vgx(w) + 19, 'amber'); }).join('') +
      V_RET.map(function (v, w) { return I('abx-v-w' + w, vgx(w) - 1, 318, ['1週目', '2週目', '3週目', '4週目'][w], { w: 64, cls: 'abx-tick hidden' }); }).join('') +
      I('abx-v-k0', 410, 12, '<div class="hd">1週目の結果</div><div class="field"><i>既存ユーザー</i><b>+9.0%</b></div><div class="abx-small">「リリースして、計画に+9%を入れよう！」</div>', { w: 352, cls: 'card blue hidden' }) +
      I('abx-v-k1', 410, 128, '<b>新奇効果：</b>既存ユーザーはカルーセルが<b>新しい</b>からクリックします。好奇心は週ごとに薄れます。', { w: 370, cls: 'abx-note amber hidden' }) +
      I('abx-v-k2', 410, 210, '新規ユーザーは古いカルーセルを見ていないので、何も新しくありません：初日から約<b>+1.9%</b>。これが続く効果です。', { w: 370, cls: 'abx-note green hidden' }) +
      I('abx-v-k4', 410, 12, '<div class="hd">初頭効果：新しい購入画面</div><div class="field"><i>1週目</i><b>−3.0%</b></div><div class="field"><i>4週目</i><b>+1.2%</b></div>' +
        '<div class="abx-small">常連は配置を覚え直し、その後で伸びます。</div>', { w: 352, cls: 'card amber hidden' }) +
      I('abx-v-k5', 410, 160, '上昇率は<b>初回接触からの週数</b>でプロットし、習慣が関わるなら少なくとも丸2週間は走らせます。', { w: 370, cls: 'abx-note blue hidden' }) +
      I('abx-v-k6', 410, 12, '<div class="hd">通知を2倍に</div><div class="field"><i>セッション 1週目</i><b>+6%</b></div><div class="field"><i>通知オフ 1週目</i><b>+40%</b></div>' +
        '<div class="field"><i>セッション 8週目</i><b>−2%</b></div><div class="abx-small">短期の勝ちを、長期の到達で支払っています。</div>', { w: 352, cls: 'card red hidden' }) +
      I('abx-v-k7', 410, 12, '<div class="hd">チェックリスト</div><div class="abx-small">✓ 丸1週単位、習慣が関わるなら2週以上</div><div class="abx-small">✓ 合計1つでなく、接触週ごとの上昇率</div>' +
        '<div class="abx-small">✓ 新規と既存ユーザーを並べて比べる</div><div class="abx-small">✓ 長期の害にガードレール：通知オフ、解約</div>', { w: 352, cls: 'card purple hidden' }) +
      moral('abx-v-moral', 398, '1週だけでなく、効果を時間で追う'),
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
        'Komorebiが新しいレシピのカルーセルを出しました。1週間後、既存ユーザーの1人あたりクリックは<b>+9.0%</b>。チームはリリースして+9%で計画したいと考えます。',
        '見続けます。2週目 +4.5%、3週目 +2.0%、4週目 +1.8%。既存ユーザーは最初、カルーセルが<b>新しい</b>からクリックしていました。これが新奇効果です。',
        '次に、古いカルーセルを見たことのない<b>新規ユーザー</b>と比べます。彼らには何も新しくなく、上昇率は毎週約<b>+1.9%</b>です。',
        '4週目には既存ユーザーも新規ユーザーの水準まで下がりました。続く効果は+9%ではなく、約<b>+1.9%</b>です。',
        '逆も起こります。新しい購入画面は<b>−3.0%</b>から始まります：常連が覚え直す必要があるからです。4週目には<b>+1.2%</b>。これが初頭効果、または変化への抵抗です。',
        'だから合計1つを読まないこと。上昇率を<b>初回接触からの週数</b>でプロットし、習慣が関わるなら少なくとも丸2週間は走らせます。',
        '短期の指標も誤解を招きます。通知を2倍にすると、1週目のセッションは<b>+6%</b>でも通知オフが<b>+40%</b>、8週目にはセッションが<b>−2%</b>になります。',
        'チェックリスト：丸1週単位、接触週ごとの上昇率、新規と既存を並べる、そして通知オフや解約など長期の害へのガードレール。',
        '判断が大きく、効果が数か月で変わりうるなら、小さなグループを古い版に長めに残して、もう一度測ります。',
        '1週目の数字はスナップショットです。判断にはトレンドが必要です。'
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
        a.text('abx-v-rlt', k === 4 || k === 5 ? '週ごとのコンバージョン上昇率' : '週ごとのクリック上昇率');
        a.rm(vIds('r').concat(vIds('n')), 'glow');
        if (k === 3) { a.add('abx-v-r3 abx-v-n3', 'glow'); }
      }
    })
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cuped': {
      facts: [['CUPED', 'Controlled-experiment Using Pre-Experiment Data：事前期間の共変量で指標を調整する手法'],
        ['共変量 X', 'ふつうはテスト開始前に測った同じ指標'],
        ['θ', 'cov(X, Y) ÷ var(X)。両群をまとめて推定し、両群で同じ値を使う'],
        ['分散の削減', '分散のおよそρ²。ρは X と Y の相関'],
        ['回帰による調整', 'CUPEDはその特別な場合。事前期間の共変量を複数使うモデルはさらに減らせる']],
      pitfalls: ['割り当て後に測った、処置で変わったかもしれない共変量を使う。',
        '群ごとに別のθを推定して、偏りを持ち込む。',
        '役立つ履歴のない新規ユーザーや、まれにしか動かない指標で大きな効果を期待する。',
        'CUPEDで調整した平均を、元のビジネスの数字のように報告する。'],
      uses: ['実験基盤は、売上やエンゲージメントの指標にCUPEDを標準で適用している。',
        'トラフィックの少ないチームは、数週間でテストを終えられるように使う。',
        'アナリストは事前期間の指標を複数、回帰に入れてさらに感度を上げる。'],
      interview: [{ q: 'CUPEDは、結果に偏りを入れずにどう分散を減らすのですか？', a: 'θ × (X − Xの平均) を引きます。X は実験前の共変量です。割り当て前に測るので、ランダム化によって両群の平均は期待値で等しくなり、処置の差は平均的に変わりません。一方で X で説明できるノイズは取り除かれます。' },
        { q: '事前期間の相関が0.3です。CUPEDを使う価値はありますか？', a: '分散を約ρ² = 9%減らすので、必要なユーザーもおよそ9%減ります。役には立ちますが小さいです。ρが0.7前後なら、節約は約半分になります。' }]
    },
    'multiple-testing': {
      facts: [['ファミリーワイズエラー率', 'すべての検定で偽陽性が1つ以上出る確率'],
        ['Bonferroni', '検定ごとに α ÷ m を使う。ファミリーワイズエラー率を抑える。保守的'],
        ['偽発見率', '有意とした結果のうち、偽陽性が占める割合の期待値'],
        ['Benjamini–Hochberg', 'p値を並べ、p(i) ≤ i ÷ m × q となる最大の i を探し、その i 個を有意とする'],
        ['1 − 0.95^m', '独立な m 個の検定（5%）で、偽の勝ちが1つ以上出る確率']],
      pitfalls: ['何十もの指標を眺めて、動いたものを祝う。',
        '事後に多くのセグメントで切り分け、1つのセグメントのためにリリースする。',
        '補正せずに「一度に多くのアイデアを試す」ためにバリアントを足す。',
        'ガードレールの数で主要指標を補正し、判断を弱めるだけになる。'],
      uses: ['副次指標をFDR補正した有意性で示すスコアカード。',
        '事前登録した主要指標と、短いガードレールのリスト。',
        'セグメントの発見は、追試のための仮説として記録する。'],
      interview: [{ q: 'テストで40指標のうち3つが5%で有意でした。期待できますか？', a: 'それだけでは何とも言えません。40指標あれば、効果がなくても偶然で約2つは出ます。主要指標を確かめ、残りにはFDR補正をかけ、意外な発見は追試します。' },
        { q: 'BonferroniとBenjamini–Hochberg、どちらを使いますか？', a: '偽陽性が1つでも高くつき、検定が少ないならBonferroni。多くの指標やセグメントをふるい分けるならBH。偽の発見を少し許す代わりに、検出力がずっと上がります。' }]
    },
    'novelty-effects': {
      facts: [['新奇効果', '好奇心による初期の上昇。変更に慣れると薄れる'],
        ['初頭効果', '習慣が崩れたことによる初期の低下。ユーザーが慣れると戻る（変化への抵抗）'],
        ['接触期間', 'ユーザーが初めて変更を見てからの日数や週数'],
        ['コホート別の分割', '新規ユーザーには古い習慣がないので、その上昇率が長期の効果の手がかりになる'],
        ['長期ホールドアウト', '続く効果を測るため、数か月間古い版に残す小さなグループ']],
      pitfalls: ['なじみのある機能の変更を、最初の数日で判断する。',
        '効果が時間で変わっているのに、まとめた数字を1つだけ読む。',
        '長期の指標（通知オフ、解約）を損なう短期の指標（クリック、セッション）を最適化する。',
        '週の途中で区切り、平日と週末のユーザーが偏って混ざる。'],
      uses: ['実験レポートに載せる、初回接触からの日数ごとの上昇率のグラフ。',
        '通知やメールのチームは、通知オフと長期の活動をガードレールとして追う。',
        '大きなリニューアルは長めに走らせ、リリース後もホールドアウトを残す。'],
      interview: [{ q: 'リニューアルで1週目 +8%、3週目 +2% でした。何を報告しますか？', a: 'おそらく新奇効果です。接触週ごとの上昇率を示し、新規と既存ユーザーを比べ、1週目の数字ではなく安定した水準（約+2%）で計画します。' },
        { q: '良い変更が、最初は悪く見えるのはなぜですか？', a: '初頭効果、つまり変化への抵抗です。慣れたユーザーは新しい画面を覚え直すまで遅くなります。長めに走らせ、古い習慣のない新規ユーザーを確かめれば、本当の損失と区別できます。' }]
    }
  });
})();
