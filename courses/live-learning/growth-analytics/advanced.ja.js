/* Growth & Product Analytics track: Advanced lessons (level 'adv').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one paint(a, k) that sets the whole picture for step k (toolkit TGRA from core.js).
 * Every class and id starts with tgrowthanal- (CSS: advanced.css + shared pieces in core.css).
 * People, companies and figures are fictional examples; prices are example prices. */
(function () {
  'use strict';
  var T = window.TGRA, PFX = 'tgrowthanal-';
  var lesson = T.lesson, steps = T.steps, cell = T.cell, pct = T.pct, comma = T.comma, yen = T.yen;
  var S = [];

  /* ======================= 9. A/B tests ======================= */
  (function () {
    var L = lesson('ab');
    var nA = 4000, cA = 400, nB = 4000, cB = 460;
    var pA = cA / nA, pB = cB / nB, p = (cA + cB) / (nA + nB);
    var se = Math.sqrt(p * (1 - p) * (1 / nA + 1 / nB)), z = (pB - pA) / se;
    /* erfc via Abramowitz & Stegun 7.1.26 (error < 1.5e-7) */
    var erfc = function (x) {
      var t = 1 / (1 + 0.3275911 * x);
      return t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x);
    };
    var pv = erfc(Math.abs(z) / Math.SQRT2);
    var seD = Math.sqrt(pA * (1 - pA) / nA + pB * (1 - pB) / nB);
    var lo = pB - pA - 1.96 * seD, hi = pB - pA + 1.96 * seD;
    var N = Math.round(Math.pow(1.96 + 0.8416, 2) * (0.10 * 0.90 + 0.11 * 0.89) / (0.01 * 0.01));
    if (p !== 0.1075 || z.toFixed(2) !== '2.17' || pv.toFixed(3) !== '0.030' || (100 * se).toFixed(2) !== '0.69' ||
      pct(lo, 2) !== '0.14%' || pct(hi, 2) !== '2.86%' || N !== 14748) throw new Error('ga-ab-test: data');
    /* illustrative daily p-values of an A/A test (no real difference) */
    var PK = [0.38, 0.21, 0.04, 0.09, 0.17, 0.12, 0.10, 0.16, 0.24, 0.20, 0.28, 0.25, 0.33, 0.30];
    if (PK.filter(function (v) { return v < 0.05; }).length !== 1 || PK[2] >= 0.05) throw new Error('ga-ab-test: peek');
    /* number line for the difference: -1 .. +4 points */
    var NX = function (v) { return Math.round(50 + (v + 0.01) / 0.05 * 330); }, NY = 214;
    var GX = function (d) { return Math.round(462 + d * 23); }, GY = function (v) { return Math.round(300 - Math.min(v, 0.4) / 0.4 * 120); };
    var pk = PK.map(function (v, d) { return (d ? 'L ' : 'M ') + GX(d) + ' ' + GY(v); }).join(' ');

    S.push({
      level: 'adv', id: 'ga-ab-test', title: 'A/B テストと有意性', pillar: '実験', file: 'ab_test.py',
      tag: '<b>A/B テスト</b>は、差が偶然より大きいかを確かめます。<b>p 値</b>と<b>信頼区間</b>を読み、開始する<b>前に</b>規模を決め、調子のよい日で止めないことが大切です。',
      code: [
        '# TabiLog: new onboarding (B) vs current (A)',
        'from math import sqrt, erfc',
        'nA, cA = 4000, 400      # 10.0%',
        'nB, cB = 4000, 460      # 11.5%',
        'pA, pB = cA / nA, cB / nB',
        'p = (cA + cB) / (nA + nB)                   # pooled 0.1075',
        'se = sqrt(p * (1 - p) * (1 / nA + 1 / nB))  # 0.0069',
        'z = (pB - pA) / se',
        'p_value = erfc(abs(z) / sqrt(2))            # two-sided',
        'print(round(z, 2), round(p_value, 3))       # 2.17 0.03',
        'se_d = sqrt(pA * (1 - pA) / nA + pB * (1 - pB) / nB)',
        'lo, hi = pB - pA - 1.96 * se_d, pB - pA + 1.96 * se_d',
        'print(f"{lo:.2%} to {hi:.2%}")              # 0.14% to 2.86%',
        '# plan the size BEFORE starting: detect 10% -> 11%',
        'za, zb = 1.96, 0.8416                       # alpha 0.05, power 80%',
        'n = (za + zb) ** 2 * (0.10 * 0.90 + 0.11 * 0.89) / 0.01 ** 2',
        'print(round(n))                             # 14748 users per group'
      ].join('\n'),
      html: LL.svg(
        L.W('nl', 'M ' + NX(-0.01) + ' ' + NY + ' L ' + NX(0.04) + ' ' + NY, PFX + 'ax') +
        L.W('zero', 'M ' + NX(0) + ' ' + (NY - 26) + ' L ' + NX(0) + ' ' + (NY + 14), PFX + 'ln red') +
        L.W('ci', 'M ' + NX(lo) + ' ' + NY + ' L ' + NX(hi) + ' ' + NY, PFX + 'ln green ' + PFX + 'thick') +
        L.W('gax', 'M 462 176 L 462 300 L 770 300', PFX + 'ax') +
        L.W('th', 'M 462 ' + GY(0.05) + ' L 770 ' + GY(0.05), PFX + 'ln red ' + PFX + 'dash') +
        L.W('pk', pk, PFX + 'ln purple')) +
        L.I('ga', 20, 36, '<b class="' + PFX + 'bl" style="width:120px">A · 現行</b><span class="' + PFX + 'bt"><i id="' + L.id('ga') + '-f"></i></span><b class="' + PFX + 'bv" id="' + L.id('ga') + '-v" style="min-width:110px">–</b>', { w: 400, h: 40, cls: PFX + 'bar gray hidden' }) +
        L.I('gb', 20, 84, '<b class="' + PFX + 'bl" style="width:120px">B · 新案</b><span class="' + PFX + 'bt"><i id="' + L.id('gb') + '-f"></i></span><b class="' + PFX + 'bv" id="' + L.id('gb') + '-v" style="min-width:110px">–</b>', { w: 400, h: 40, cls: PFX + 'bar blue hidden' }) +
        T.label(L, 'nll', 20, 150, 'B − A（ポイント）· 95% 区間') +
        [-1, 0, 1, 2, 3, 4].map(function (v) { return L.I('t' + (v + 1), NX(v / 100) - 20, NY + 18, (v > 0 ? '+' : '') + v, { w: 40, cls: PFX + 'tick c hidden' }); }).join('') +
        T.dot(L, 'est', NX(pB - pA), NY, 'blue') +
        L.I('cil', NX(lo) - 30, NY - 40, '+0.14 … +2.86', { w: NX(hi) - NX(lo) + 60, cls: PFX + 'val green hidden' }) +
        T.kpi(L, 'kz', 440, 36, 164, 'z（差 ÷ SE）', 'purple', 60) +
        T.kpi(L, 'kp', 616, 36, 164, 'p 値', 'purple', 60) +
        T.label(L, 'gl', 462, 152, '日ごとの p 値、A/A テスト（例示）') +
        L.I('thl', 700, GY(0.05) - 20, 'p = 0.05', { w: 70, cls: PFX + 'tick r hidden' }) +
        T.dot(L, 'pd', GX(2), GY(PK[2]), 'red') +
        T.kpi(L, 'kn', 440, 176, 340, '1 グループに必要な人数（10% → 11%）', 'amber', 64) +
        T.note(L, 'n', 20, 316, 760, 'gray') +
        T.moral(L, 'moral', '規模を決め、最後まで回し、区間を読む'),
      steps: steps([
        [[0, 1, 2, 3], '新規ユーザーをランダムに分けます。<b>4,000</b> 人が現行のオンボーディング（A）を、<b>4,000</b> 人が新しいもの（B）を見ます。'],
        [[2, 3, 4], '2 週間後、A の転換率は <b>10.0%</b>（400 人）、B は <b>11.5%</b>（460 人）。+1.5 ポイント、つまり +15% です。'],
        [[5, 6], 'この差は偶然でしょうか。両グループをまとめた率（10.75%）から、差が偶然でどれだけ揺れるかを見積もります。これが<b>標準誤差</b>で、約 0.69 ポイントです。'],
        [[7, 8, 9], '差は標準誤差の <b>2.17</b> 倍です。B に本当は効果がなければ、これほどの差が出るのは約 <b>3%</b> の確率だけ。p ≈ 0.03 です。'],
        [[10, 11, 12], '<b>95% 信頼区間</b>は +0.14 から +2.86 ポイントです。ゼロは含みませんが、本当の改善はごく小さいかもしれません。'],
        [[9], '危険なのは<b>のぞき見</b>です。毎日確認して最初に p < 0.05 になった日に止めると、偽の勝者を選びます。本当の差がないこの A/A テストでも、3 日目に下回っています。'],
        [[13, 14, 15, 16], 'サンプルサイズは開始する<b>前に</b>決めます。α = 0.05、検出力 80% で 10% → 11% を見つけるには、1 グループあたり約 <b>14,748</b> 人が必要です。'],
        [[0], '割り付けも確認します。50/50 の予定なのに 4,300 対 3,700 なら<b>サンプル比率のずれ</b>で、バグのサインです。ガードレールも見ておきます。'],
        [[0], '主要指標は 1 つ、規模は事前に決め、結果を見る前に判断基準を書いておきます。', 3400]
      ], function (a, k) {
        var on = ['ga', 'gb'];
        if (k >= 2) on.push('kz', 'kp');
        if (k >= 4) on.push('nll', 'nl', 'zero', 't0', 't1', 't2', 't3', 't4', 't5', 'est', 'ci', 'cil');
        if (k === 5) on.push('gl', 'gax', 'th', 'thl', 'pk', 'pd');
        if (k >= 6) on.push('kn');
        if (k >= 1) on.push('n');
        if (k === 8) on.push('moral');
        L.only(a, on);
        T.setBar(a, L, 'ga', k >= 1 ? pA / 0.15 : 0, k >= 1 ? '10.0% · 400' : '4,000 人');
        T.setBar(a, L, 'gb', k >= 1 ? pB / 0.15 : 0, k >= 1 ? '11.5% · 460' : '4,000 人');
        L.t(a, 'kz-v', k >= 3 ? '2.17' : '?');
        L.t(a, 'kp-v', k >= 3 ? '≈ 0.03' : '?');
        L.t(a, 'kn-v', '≈ 14,748');
        if (k === 1) T.setNote(a, L, 'n', 'blue', '改善幅：11.5% − 10.0% = <b>+1.5 ポイント</b>（相対：1.5 ÷ 10 = <b>+15%</b>）。');
        if (k === 2) T.setNote(a, L, 'n', 'gray', '統合した率 860 ÷ 8,000 = 10.75% · 差の標準誤差 ≈ <b>0.69 ポイント</b>');
        if (k === 3) T.setNote(a, L, 'n', 'purple', 'z = 1.5 ÷ 0.69 ≈ <b>2.17</b> · 両側 p ≈ <b>0.03</b> · よく使う 0.05 の線より下');
        if (k === 4) T.setNote(a, L, 'n', 'green', 'ありうる本当の改善：<b>+0.14 〜 +2.86 ポイント</b>。+0.14 ポイントでも変更する価値はある？ それは事前に決めておきます。');
        if (k === 5) T.setNote(a, L, 'n', 'red', '14 回のぞくと、偽の「勝ち」が出る確率は 5% をはるかに超えます。期間を固定するか、逐次検定向けの方法を使います。');
        if (k === 6) T.setNote(a, L, 'n', 'amber', 'n ≈ (1.96 + 0.84)² × (0.10 × 0.90 + 0.11 × 0.89) ÷ 0.01² ≈ 1 グループ <b>14,748</b> 人。小さな改善ほど、はるかに多くの人数が必要です。');
        if (k === 7) T.setNote(a, L, 'n', 'red', 'サンプル比率のずれ：割り付け自体がおかしいので、原因がわかるまで結果は信用できません。');
        if (k === 3) L.flash(a, 'kz kp');
      })
    });
  })();

  /* ======================= 10. LTV, CAC and payback ======================= */
  (function () {
    var L = lesson('lv');
    var PRICE = 600, MARGIN = 0.80, CHURN = 0.05;
    var CONTRIB = PRICE * MARGIN, LIFE = 1 / CHURN, LTV = CONTRIB * LIFE;
    var CH = [['検索広告', 3000], ['インフルエンサー', 7200], ['紹介', 1200]];
    var RATIO = CH.map(function (c) { return Math.round(LTV / c[1] * 100) / 100; });
    var PAY = CH.map(function (c) { return Math.round(c[1] / CONTRIB * 100) / 100; });
    if (Math.round(CONTRIB) !== 480 || Math.round(LIFE) !== 20 || Math.round(LTV) !== 9600 || RATIO.join() !== '3.2,1.33,8' || PAY.join() !== '6.25,15,2.5' ||
      Math.round(CONTRIB / 0.04) !== 12000 || Math.round(CONTRIB / 0.08) !== 6000) throw new Error('ga-ltv-cac: data');
    var MB = [];
    for (var m = 0; m < 24; m++) MB.push(CONTRIB * Math.pow(1 - CHURN, m));
    var TONE = ['green', 'red', 'green'];
    var RATIO_S = ['3.2', '1.33', '8.0'];
    if (RATIO_S.map(Number).join() !== RATIO.join()) throw new Error('ga-ltv-cac: labels');
    var W = [100, 64, 82, 74];

    S.push({
      level: 'adv', id: 'ga-ltv-cac', title: 'LTV・CAC・回収期間', pillar: 'ユニットエコノミクス', file: 'ltv_cac.py',
      tag: '<b>LTV</b> は顧客が生涯にもたらす利益、<b>CAC</b> はその顧客を獲得する費用、<b>回収期間</b>は元が取れるまでの月数です。',
      code: [
        '# TabiLog Premium · example prices in JPY',
        'price, margin, churn = 600, 0.80, 0.05   # per month',
        'contrib = price * margin                 # ¥480 per month',
        'lifetime = 1 / churn                     # 20 months',
        'ltv = contrib * lifetime                 # ¥9,600',
        'CAC = {"search_ads": 3000, "influencer": 7200, "referral": 1200}',
        'for ch, cac in CAC.items():',
        '    print(ch, round(ltv / cac, 2), round(cac / contrib, 2))',
        '# search_ads 3.2 6.25 | influencer 1.33 15.0 | referral 8.0 2.5',
        'for c in (0.04, 0.08):',
        '    print(c, round(contrib / c))         # 12000, 6000'
      ].join('\n'),
      html:
        T.kpi(L, 'kp', 20, 34, 112, '月額料金', 'gray', 56) +
        T.kpi(L, 'km', 142, 34, 112, '利益率', 'gray', 56) +
        T.kpi(L, 'kc', 264, 34, 116, '月あたり', 'blue', 56) +
        T.label(L, 'bl', 20, 104, '期待利益（1〜24 か月目）· 解約率 5%') +
        MB.map(function (v, i) {
          return L.I('m' + i, 20 + i * 15, 236 - Math.round(v / CONTRIB * 106), '', { w: 11, h: Math.round(v / CONTRIB * 106), cls: PFX + 'mbar hidden' });
        }).join('') +
        L.I('base', 20, 237, '', { w: 360, h: 2, cls: PFX + 'lane hidden' }) +
        T.kpi(L, 'kl', 20, 246, 360, '顧客生涯価値（LTV）', 'green', 58) +
        T.head(L, 'hd', 400, 34, 380, cell(W[0], 'チャネル') + cell(W[1], 'CAC', 'r') + cell(W[2], 'LTV ÷ CAC', 'r') + cell(W[3], '回収期間', 'r')) +
        CH.map(function (c, i) {
          return T.row(L, 'c' + i, 400, 60 + i * 46, 380, cell(W[0], '<b>' + c[0] + '</b>') + cell(W[1], yen(c[1]), 'r m') +
            cell(W[2], '<span id="' + L.id('c' + i) + '-r">–</span>', 'r m b') + cell(W[3], '<span id="' + L.id('c' + i) + '-p">–</span>', 'r m'), 'gray', 38);
        }).join('') +
        T.note(L, 's', 400, 206, 380, 'amber') +
        T.note(L, 'n', 20, 318, 760, 'gray') +
        T.moral(L, 'moral', 'ユーザーの価値、獲得費用、回収の速さを知る'),
      steps: steps([
        [[0, 1, 2], 'TabiLog Premium は月額 <b>¥600</b>（例の価格）。決済手数料、ホスティング、サポートを引くと <b>80%</b> が利益で、会員 1 人あたり月 <b>¥480</b> です。'],
        [[1, 3], '毎月 <b>5%</b> の会員が解約するので、平均の継続期間は 1 ÷ 5% = <b>20 か月</b>。棒グラフは期待利益が月ごとに減っていく様子です。'],
        [[4], 'すべて足すと<b>顧客生涯価値</b>になります。¥480 × 20 = 会員 1 人あたり <b>¥9,600</b> の利益です。'],
        [[5], '次に、会員 1 人を獲得する費用 <b>CAC</b> をチャネル別に見ます。検索広告 ¥3,000、インフルエンサー ¥7,200、紹介 ¥1,200 です。'],
        [[6, 7, 8], '<b>LTV ÷ CAC</b> は検索 3.2、インフルエンサー 1.33、紹介 8.0。多くのチームは 3 以上を目安にしますが、経験則であって法則ではありません。'],
        [[7, 8], '<b>回収期間</b>は CAC ÷ 月あたり利益で、6.25、15、2.5 か月。回収が長いと、LTV がよく見えても現金が寝てしまいます。'],
        [[9, 10], '最大のレバーは解約率です。月 4% なら LTV は <b>¥12,000</b>、8% なら <b>¥6,000</b> にとどまります。'],
        [[3], '単純な式は解約率が一定だと仮定しています。実際は最初の数か月の解約が多いので、コホートのデータで確かめ、期間に上限を設けます。'],
        [[0], 'LTV・CAC・回収期間は、まとめた 1 つの数字ではなく、チャネル別・コホート別に追います。', 3400]
      ], function (a, k) {
        var on = ['kp', 'km', 'kc'];
        if (k >= 1) { on.push('bl', 'base'); MB.forEach(function (v, i) { on.push('m' + i); }); }
        if (k >= 2) on.push('kl');
        if (k >= 3) on.push('hd', 'c0', 'c1', 'c2');
        if (k >= 6) on.push('s');
        if (k >= 1 && k !== 8) on.push('n');
        if (k === 8) on.push('moral');
        L.only(a, on);
        L.t(a, 'kp-v', '¥600');
        L.t(a, 'km-v', '80%');
        L.t(a, 'kc-v', '¥480');
        L.t(a, 'kl-v', k === 6 ? '¥12,000 / ¥6,000' : '¥480 × 20 = ¥9,600');
        CH.forEach(function (c, i) {
          L.t(a, 'c' + i + '-r', k >= 4 ? RATIO_S[i] : '–');
          L.t(a, 'c' + i + '-p', k >= 5 ? '{n} か月'.replace('{n}', PAY[i]) : '–');
          L.tone(a, 'c' + i, k >= 4 ? TONE[i] : 'gray');
        });
        if (k >= 6) T.setNote(a, L, 's', 'amber', 'LTV = ¥480 ÷ 解約率<br>解約率 4% → <b>¥12,000</b> · 5% → ¥9,600 · 8% → <b>¥6,000</b>');
        if (k === 1) T.setNote(a, L, 'n', 'blue', '1 か月目：¥480 · 12 か月目：約 ¥270 · 24 か月目：約 ¥140（毎月、前月の 95% が残る）。');
        if (k === 2) T.setNote(a, L, 'n', 'green', 'LTV = 月あたり利益 ÷ 月次解約率 = ¥480 ÷ 0.05 = <b>¥9,600</b>');
        if (k === 3) T.setNote(a, L, 'n', 'gray', 'CAC = チャネルの費用 ÷ そのチャネルからの新規会員数（例の数字）。');
        if (k === 4) T.setNote(a, L, 'n', 'red', 'インフルエンサー：¥9,600 ÷ ¥7,200 = <b>1.33</b>。間接費やミスに使える余裕はほとんどありません。');
        if (k === 5) T.setNote(a, L, 'n', 'amber', 'インフルエンサー：¥7,200 ÷ ¥480 = <b>15 か月</b>。新規会員が獲得費用を回収するまでの期間です。');
        if (k === 6) T.setNote(a, L, 'n', 'green', '解約率を 5% から 4% に下げると、すべてのチャネルで LTV が一度に +25% になります。');
        if (k === 7) T.setNote(a, L, 'n', 'purple', 'よりよい方法：コホートの実際の月次利益を 24〜36 か月分合計し、有料の CAC は全ユーザーではなく有料チャネルのユーザーと比べます。');
        if (k === 2) L.flash(a, 'kl');
      })
    });
  })();

  /* ======================= 11. Simpson's paradox ======================= */
  (function () {
    var L = lesson('sp');
    var NOV = [[1000, 200], [1000, 50]], DEC = [[1800, 342], [200, 8]];
    var rate = function (d) { return (d[0][1] + d[1][1]) / (d[0][0] + d[1][0]); };
    var mixAdj = 0.5 * (DEC[0][1] / DEC[0][0]) + 0.5 * (DEC[1][1] / DEC[1][0]);
    if (pct(rate(NOV), 1) !== '12.5%' || pct(rate(DEC), 1) !== '17.5%' || pct(NOV[0][1] / NOV[0][0]) !== '20%' || pct(DEC[0][1] / DEC[0][0]) !== '19%' ||
      pct(NOV[1][1] / NOV[1][0]) !== '5%' || pct(DEC[1][1] / DEC[1][0]) !== '4%' || pct(mixAdj, 1) !== '11.5%' ||
      NOV[0][0] / 2000 !== 0.5 || DEC[0][0] / 2000 !== 0.9) throw new Error('ga-simpson: data');
    var SCALE = 0.25;

    S.push({
      level: 'adv', id: 'ga-simpson', title: 'セグメントとシンプソンのパラドックス', pillar: '分析', file: 'simpson.py',
      tag: 'ユーザーの<b>構成</b>が変わると、<b>どのセグメントも下がった</b>のに合計が上がることがあります。まず分けて、同じ条件で比べます。',
      code: [
        '# TabiLog sign-up → trip conversion by channel',
        'NOV = {"organic": (1000, 200), "paid": (1000, 50)}',
        'DEC = {"organic": (1800, 342), "paid": (200, 8)}',
        'def rate(d):',
        '    users = sum(n for n, _ in d.values())',
        '    conv = sum(c for _, c in d.values())',
        '    return conv / users',
        'print(f"{rate(NOV):.1%} -> {rate(DEC):.1%}")    # 12.5% -> 17.5%',
        'for ch in NOV:',
        '    (n1, c1), (n2, c2) = NOV[ch], DEC[ch]',
        '    print(ch, f"{c1 / n1:.0%} -> {c2 / n2:.0%}")',
        '# organic 20% -> 19% | paid 5% -> 4%',
        'print(NOV["organic"][0] / 2000, DEC["organic"][0] / 2000)  # 0.5 0.9',
        '# fair: December rates on November mix',
        'print(f"{0.5 * 0.19 + 0.5 * 0.04:.1%}")         # 11.5%'
      ].join('\n'),
      html:
        T.label(L, 'l0', 20, 12, '全ユーザー') +
        T.bar(L, 'tn', 20, 36, 370, '11 月', 'gray', { lw: 90, vw: 56, h: 36 }) +
        T.bar(L, 'td', 20, 78, 370, '12 月', 'blue', { lw: 90, vw: 56, h: 36 }) +
        T.label(L, 'l1', 410, 12, 'チャネル別') +
        T.bar(L, 'on', 410, 36, 370, 'オーガニック · 11 月', 'gray', { lw: 110, vw: 44, h: 32 }) +
        T.bar(L, 'od', 410, 72, 370, 'オーガニック · 12 月', 'green', { lw: 110, vw: 44, h: 32 }) +
        T.bar(L, 'pn', 410, 116, 370, '有料 · 11 月', 'gray', { lw: 110, vw: 44, h: 32 }) +
        T.bar(L, 'pd', 410, 152, 370, '有料 · 12 月', 'amber', { lw: 110, vw: 44, h: 32 }) +
        T.label(L, 'l2', 20, 136, '登録者の構成') +
        ['mn', 'md'].map(function (s, i) {
          return L.I(s, 20, 160 + i * 42, '<b class="' + PFX + 'mixl">' + (i ? '12 月' : '11 月') + '</b><span class="' + PFX + 'mix"><i class="' + PFX + 'mo" id="' + L.id(s) + '-o"></i><i class="' + PFX + 'mp"></i></span>' +
            '<b class="' + PFX + 'mixv" id="' + L.id(s) + '-v">–</b>', { w: 370, h: 34, cls: PFX + 'mixrow hidden' });
        }).join('') +
        L.I('lg', 20, 248, '<span class="' + PFX + 'key green">オーガニック</span><span class="' + PFX + 'key amber">有料</span>', { w: 370, cls: PFX + 'legend hidden' }) +
        T.kpi(L, 'ka', 410, 200, 370, '12 月の率を 11 月の構成で', 'purple', 62) +
        T.note(L, 'n', 20, 286, 760, 'gray') +
        T.moral(L, 'moral', '合計を信じる前にセグメントを確認する'),
      steps: steps([
        [[1, 2, 3, 4, 5, 6, 7], '12 月のダッシュボード：登録 → 旅行作成の転換率が <b>12.5%</b> から <b>17.5%</b> に上がりました。チームはお祝いムードです。'],
        [[8, 9, 10, 11], 'チャネル別に分けます。オーガニックは <b>20% から 19%</b> に、有料は <b>5% から 4%</b> に下がりました。どちらも悪化しています！'],
        [[12], '原因は<b>構成</b>です。有料広告の予算が削られ、登録者に占めるオーガニックの割合が <b>50%</b> から <b>90%</b> になりました。'],
        [[1, 2], 'オーガニックのユーザーは有料の約 4 倍よく転換します。その割合が増えると、各グループが少し下がっても平均は上がります。'],
        [[13, 14], '公平な比較：12 月の率を 11 月の構成に当てはめると <b>11.5%</b>。同じ条件では、転換率は 1 ポイント下がっています。'],
        [[7, 11], 'これが<b>シンプソンのパラドックス</b>です。各グループの中の傾向が、重みの変わる合計では逆転することがあります。'],
        [[8], 'だから構成を動かす要因で分けます。チャネル、プラットフォーム、国、新規かリピーターか。勝利を発表する前に確認しましょう。'],
        [[7, 14], '両方の数字を報告します。見出しの 17.5% と、プロダクト自体はやや悪化したことを示す構成調整後の 11.5% です。'],
        [[0], '合計が動いたら、まず問います。率が変わったのか、構成が変わったのか。', 3400]
      ], function (a, k) {
        var on = ['l0', 'tn', 'td'];
        if (k >= 1) on.push('l1', 'on', 'od', 'pn', 'pd');
        if (k >= 2) on.push('l2', 'mn', 'md', 'lg');
        if (k >= 4) on.push('ka');
        if (k !== 8) on.push('n');
        if (k === 8) on.push('moral');
        L.only(a, on);
        T.setBar(a, L, 'tn', rate(NOV) / SCALE, '12.5%');
        T.setBar(a, L, 'td', rate(DEC) / SCALE, '17.5%');
        T.setBar(a, L, 'on', 0.20 / SCALE, '20%');
        T.setBar(a, L, 'od', 0.19 / SCALE, '19%');
        T.setBar(a, L, 'pn', 0.05 / SCALE, '5%');
        T.setBar(a, L, 'pd', 0.04 / SCALE, '4%');
        L.css(a, 'mn-o', 'width', '50%');
        L.css(a, 'md-o', 'width', '90%');
        L.t(a, 'mn-v', '50 / 50');
        L.t(a, 'md-v', '90 / 10');
        L.t(a, 'ka-v', '11.5%（11 月は 12.5%）');
        L.on(a, 'td', PFX + 'hot', k === 0);
        L.on(a, 'od', PFX + 'hot', k === 1);
        L.on(a, 'pd', PFX + 'hot', k === 1);
        L.on(a, 'md', PFX + 'hot', k === 2);
        if (k === 0) T.setNote(a, L, 'n', 'green', '合計：11 月 2,000 人中 250 人 → 12 月 2,000 人中 350 人。<b>+5 ポイント。</b>');
        if (k === 1) T.setNote(a, L, 'n', 'red', 'オーガニック 200/1,000 → 342/1,800 · 有料 50/1,000 → 8/200。どのセグメントも <b>1 ポイント低下</b>。');
        if (k === 2) T.setNote(a, L, 'n', 'amber', '登録者に占めるオーガニック：2,000 人中 1,000 人 = <b>50%</b> → 2,000 人中 1,800 人 = <b>90%</b>。');
        if (k === 3) T.setNote(a, L, 'n', 'amber', 'オーガニック約 20% 対 有料約 5%。重みがよいグループに移ると平均が上がります。');
        if (k === 4) T.setNote(a, L, 'n', 'purple', '0.5 × 19% + 0.5 × 4% = <b>11.5%</b>、12.5% から低下。プロダクトはよくなっておらず、利用者層が変わっただけです。');
        if (k === 5) T.setNote(a, L, 'n', 'purple', '<b>シンプソンのパラドックス</b>：合計の傾向が、各グループの中の傾向と逆になること。');
        if (k === 6) T.setNote(a, L, 'n', 'blue', '構成を動かす主な要因：<b>チャネル</b> · <b>プラットフォーム</b> · <b>国</b> · <b>新規かリピーターか</b> · <b>プラン</b>。');
        if (k === 7) T.setNote(a, L, 'n', 'green', '見出し：17.5%（オーガニックが増えた）。同じ条件では：<b>11.5%</b>（調べるべき 1 ポイントの低下）。');
        if (k === 4) L.flash(a, 'ka');
      })
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ga-ab-test': {
      facts: [['p 値', '本当の差がないとき、これ以上の差がどれくらいの頻度で出るか'], ['信頼区間', 'データと矛盾しない本当の効果の範囲（ここでは 95%）'],
        ['検出力', '計画した大きさの本当の効果を見つけられる確率（よく 80%）'], ['サンプル比率のずれ（SRM）', 'グループの人数が計画どおりでない：バグのサイン']],
      pitfalls: ['毎日のぞいて、最初に有意になった時点で止める。', '多くの指標をテストし、「勝った」ものだけを報告する。',
        '小さすぎて差を見つけられないテストの非有意な結果を「効果なしの証拠」と呼ぶ。'],
      uses: ['オンボーディング、料金ページ、通知の変更は、統制されたテストの後にだけリリースする。', 'テストの規模を事前に決め、それぞれ何日回すかをチームが把握する。'],
      interview: [{ q: '3 日でテストが p = 0.03 になりました。リリースしますか？', a: '計画が 2 週間ならまだです。早く止めると偽陽性が増えます。サンプル比率、ガードレール、信頼区間を確認し、逐次検定を設定していない限り、予定どおり最後まで回します。' }]
    },
    'ga-ltv-cac': {
      facts: [['LTV', '顧客が生涯にもたらす利益'], ['CAC', '新規顧客 1 人を獲得する費用'],
        ['回収期間', '利益が CAC を回収するまでの月数'], ['単純な LTV', '月あたり利益 ÷ 月次解約率（解約率一定を仮定）']],
      pitfalls: ['LTV に利益ではなく売上を使う。', '無料のオーガニックユーザーを CAC に混ぜて、有料チャネルを安く見せる。',
        '初期の解約がずっと多いのに、解約率一定の式を信じる。'],
      uses: ['チャネル別に広告の入札額を決める。', '取締役会や投資家へのユニットエコノミクス報告。'],
      interview: [{ q: 'LTV/CAC は 3 なのに、会社の現金が足りません。なぜ？', a: '回収期間が長いからです。CAC は先に払い、利益は何か月もかけて入ります。回収の長い急成長は、生涯の数字が健全でも現金を燃やします。' }]
    },
    'ga-simpson': {
      facts: [['シンプソンのパラドックス', '各グループの傾向が、まとめると逆転すること'], ['構成の変化', '期間ごとに各セグメントの割合が変わること'],
        ['構成調整後の率', '新しい率を古い構成で重み付けした、同じ条件での比較'], ['セグメント', 'チャネル、プラットフォーム、国、プランなどで切り分けたユーザー']],
      pitfalls: ['セグメントを確かめずに合計で勝利を発表する。', '流入元が大きく違う期間どうしを比べる。',
        '細かく分けすぎて、どの差もノイズになる。'],
      uses: ['月次の事業レビューで KPI が動いた理由を説明する。', 'プロダクトの効果とマーケティング構成の効果を切り分ける。'],
      interview: [{ q: '転換率は上がったのに、どのチャネルも下がりました。説明してください。', a: '転換率の高いチャネルへ構成が移ったからです。合計は加重平均なので、重みが変わると各率が下がっても上がることがあります。構成を固定して比べると本当の変化が見えます。' }]
    }
  });
})();
