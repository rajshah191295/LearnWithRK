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
      level: 'adv', id: 'ga-ab-test', title: 'A/B Tests and Significance', pillar: 'Experiments', file: 'ab_test.py',
      tag: 'An <b>A/B test</b> asks whether a gap is bigger than chance. Read the <b>p-value</b> and the <b>confidence interval</b>, size the test <b>before</b> you start, and never stop at the first good day.',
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
        L.I('ga', 20, 36, '<b class="' + PFX + 'bl" style="width:120px">A · current</b><span class="' + PFX + 'bt"><i id="' + L.id('ga') + '-f"></i></span><b class="' + PFX + 'bv" id="' + L.id('ga') + '-v" style="min-width:110px">–</b>', { w: 400, h: 40, cls: PFX + 'bar gray hidden' }) +
        L.I('gb', 20, 84, '<b class="' + PFX + 'bl" style="width:120px">B · new</b><span class="' + PFX + 'bt"><i id="' + L.id('gb') + '-f"></i></span><b class="' + PFX + 'bv" id="' + L.id('gb') + '-v" style="min-width:110px">–</b>', { w: 400, h: 40, cls: PFX + 'bar blue hidden' }) +
        T.label(L, 'nll', 20, 150, 'B − A, in points · 95% interval') +
        [-1, 0, 1, 2, 3, 4].map(function (v) { return L.I('t' + (v + 1), NX(v / 100) - 20, NY + 18, (v > 0 ? '+' : '') + v, { w: 40, cls: PFX + 'tick c hidden' }); }).join('') +
        T.dot(L, 'est', NX(pB - pA), NY, 'blue') +
        L.I('cil', NX(lo) - 30, NY - 40, '+0.14 … +2.86', { w: NX(hi) - NX(lo) + 60, cls: PFX + 'val green hidden' }) +
        T.kpi(L, 'kz', 440, 36, 164, 'z (gap ÷ SE)', 'purple', 60) +
        T.kpi(L, 'kp', 616, 36, 164, 'p-value', 'purple', 60) +
        T.label(L, 'gl', 462, 152, 'Daily p-value, A/A test (illustrative)') +
        L.I('thl', 700, GY(0.05) - 20, 'p = 0.05', { w: 70, cls: PFX + 'tick r hidden' }) +
        T.dot(L, 'pd', GX(2), GY(PK[2]), 'red') +
        T.kpi(L, 'kn', 440, 176, 340, 'Users needed per group (10% → 11%)', 'amber', 64) +
        T.note(L, 'n', 20, 316, 760, 'gray') +
        T.moral(L, 'moral', 'Plan the size, run to the end, then read the interval'),
      steps: steps([
        [[0, 1, 2, 3], 'Split new users at random: <b>4,000</b> see the current onboarding (A) and <b>4,000</b> see the new one (B).'],
        [[2, 3, 4], 'After two weeks A converts at <b>10.0%</b> (400 users) and B at <b>11.5%</b> (460). That is +1.5 points, or +15%.'],
        [[5, 6], 'Could the gap be luck? Pool both groups (10.75%) to estimate how much the gap wobbles by chance: the <b>standard error</b>, about 0.69 points.'],
        [[7, 8, 9], 'The gap is <b>2.17</b> standard errors wide. If B truly changed nothing, a gap this big would appear only about <b>3%</b> of the time: p ≈ 0.03.'],
        [[10, 11, 12], 'The <b>95% confidence interval</b> runs from +0.14 to +2.86 points. It excludes zero, but the real lift could be tiny.'],
        [[9], 'Danger: <b>peeking</b>. Checking daily and stopping at the first p < 0.05 finds false winners. This A/A test, with no real difference, dips below on day 3.'],
        [[13, 14, 15, 16], 'Fix the sample size <b>before</b> you start. To detect 10% → 11% with 80% power at α = 0.05 you need about <b>14,748</b> users per group.'],
        [[0], 'Check the split too: you planned 50/50, so 4,300 vs 3,700 would be a <b>sample ratio mismatch</b>, a sign of a bug. And watch the guardrails.'],
        [[0], 'One primary metric, a size fixed in advance, and a decision written down before you look.', 3400]
      ], function (a, k) {
        var on = ['ga', 'gb'];
        if (k >= 2) on.push('kz', 'kp');
        if (k >= 4) on.push('nll', 'nl', 'zero', 't0', 't1', 't2', 't3', 't4', 't5', 'est', 'ci', 'cil');
        if (k === 5) on.push('gl', 'gax', 'th', 'thl', 'pk', 'pd');
        if (k >= 6) on.push('kn');
        if (k >= 1) on.push('n');
        if (k === 8) on.push('moral');
        L.only(a, on);
        T.setBar(a, L, 'ga', k >= 1 ? pA / 0.15 : 0, k >= 1 ? '10.0% · 400' : '4,000 users');
        T.setBar(a, L, 'gb', k >= 1 ? pB / 0.15 : 0, k >= 1 ? '11.5% · 460' : '4,000 users');
        L.t(a, 'kz-v', k >= 3 ? '2.17' : '?');
        L.t(a, 'kp-v', k >= 3 ? '≈ 0.03' : '?');
        L.t(a, 'kn-v', '≈ 14,748');
        if (k === 1) T.setNote(a, L, 'n', 'blue', 'Lift: 11.5% − 10.0% = <b>+1.5 points</b> (relative: 1.5 ÷ 10 = <b>+15%</b>).');
        if (k === 2) T.setNote(a, L, 'n', 'gray', 'Pooled rate 860 ÷ 8,000 = 10.75% · standard error of the gap ≈ <b>0.69 points</b>');
        if (k === 3) T.setNote(a, L, 'n', 'purple', 'z = 1.5 ÷ 0.69 ≈ <b>2.17</b> · two-sided p ≈ <b>0.03</b> · below the usual 0.05 line');
        if (k === 4) T.setNote(a, L, 'n', 'green', 'Plausible true lift: <b>+0.14 to +2.86 points</b>. Is a +0.14 point lift worth the change? Decide that up front.');
        if (k === 5) T.setNote(a, L, 'n', 'red', 'Look 14 times and the chance of a false "win" is far above 5%. Use a fixed horizon or a method built for sequential looks.');
        if (k === 6) T.setNote(a, L, 'n', 'amber', 'n ≈ (1.96 + 0.84)² × (0.10 × 0.90 + 0.11 × 0.89) ÷ 0.01² ≈ <b>14,748</b> per group. Smaller lifts need far more users.');
        if (k === 7) T.setNote(a, L, 'n', 'red', 'Sample ratio mismatch: the split itself is off, so the result cannot be trusted until you find out why.');
        if (k === 3) L.flash(a, 'kz kp');
      })
    });
  })();

  /* ======================= 10. LTV, CAC and payback ======================= */
  (function () {
    var L = lesson('lv');
    var PRICE = 600, MARGIN = 0.80, CHURN = 0.05;
    var CONTRIB = PRICE * MARGIN, LIFE = 1 / CHURN, LTV = CONTRIB * LIFE;
    var CH = [['Search ads', 3000], ['Influencers', 7200], ['Referrals', 1200]];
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
      level: 'adv', id: 'ga-ltv-cac', title: 'LTV, CAC and Payback', pillar: 'Unit economics', file: 'ltv_cac.py',
      tag: '<b>LTV</b> is the margin a customer brings over their lifetime, <b>CAC</b> what it costs to win them, and <b>payback</b> how many months until you are even.',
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
        T.kpi(L, 'kp', 20, 34, 112, 'Price / month', 'gray', 56) +
        T.kpi(L, 'km', 142, 34, 112, 'Margin', 'gray', 56) +
        T.kpi(L, 'kc', 264, 34, 116, 'Per month', 'blue', 56) +
        T.label(L, 'bl', 20, 104, 'Expected margin, month 1 to 24 · churn 5%') +
        MB.map(function (v, i) {
          return L.I('m' + i, 20 + i * 15, 236 - Math.round(v / CONTRIB * 106), '', { w: 11, h: Math.round(v / CONTRIB * 106), cls: PFX + 'mbar hidden' });
        }).join('') +
        L.I('base', 20, 237, '', { w: 360, h: 2, cls: PFX + 'lane hidden' }) +
        T.kpi(L, 'kl', 20, 246, 360, 'Lifetime value (LTV)', 'green', 58) +
        T.head(L, 'hd', 400, 34, 380, cell(W[0], 'channel') + cell(W[1], 'CAC', 'r') + cell(W[2], 'LTV ÷ CAC', 'r') + cell(W[3], 'payback', 'r')) +
        CH.map(function (c, i) {
          return T.row(L, 'c' + i, 400, 60 + i * 46, 380, cell(W[0], '<b>' + c[0] + '</b>') + cell(W[1], yen(c[1]), 'r m') +
            cell(W[2], '<span id="' + L.id('c' + i) + '-r">–</span>', 'r m b') + cell(W[3], '<span id="' + L.id('c' + i) + '-p">–</span>', 'r m'), 'gray', 38);
        }).join('') +
        T.note(L, 's', 400, 206, 380, 'amber') +
        T.note(L, 'n', 20, 318, 760, 'gray') +
        T.moral(L, 'moral', 'Know what a user is worth, what they cost, and how fast you get it back'),
      steps: steps([
        [[0, 1, 2], 'TabiLog Premium costs <b>¥600</b> a month (example price). After payment fees, hosting and support, <b>80%</b> is margin: <b>¥480</b> per subscriber per month.'],
        [[1, 3], 'Each month <b>5%</b> of subscribers cancel, so on average one stays 1 ÷ 5% = <b>20 months</b>. The bars show the expected margin fading month by month.'],
        [[4], 'Add it all up for the <b>lifetime value</b>: ¥480 × 20 = <b>¥9,600</b> of margin per subscriber.'],
        [[5], 'Now the cost to win one subscriber, the <b>CAC</b>, per channel: search ads ¥3,000, influencers ¥7,200, referrals ¥1,200.'],
        [[6, 7, 8], '<b>LTV ÷ CAC</b> is 3.2 for search, 1.33 for influencers and 8.0 for referrals. Many teams aim for about 3 or more; it is a rule of thumb, not a law.'],
        [[7, 8], '<b>Payback</b> is CAC ÷ monthly margin: 6.25, 15 and 2.5 months. A long payback ties up cash even when the LTV looks fine.'],
        [[9, 10], 'Churn is the strongest lever: at 4% a month the LTV becomes <b>¥12,000</b>, at 8% only <b>¥6,000</b>.'],
        [[3], 'The simple formula assumes churn stays flat. Real churn is higher in the first months, so check against cohort data and cap the horizon.'],
        [[0], 'Track LTV, CAC and payback per channel and per cohort, not as one blended number.', 3400]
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
          L.t(a, 'c' + i + '-p', k >= 5 ? '{n} mo'.replace('{n}', PAY[i]) : '–');
          L.tone(a, 'c' + i, k >= 4 ? TONE[i] : 'gray');
        });
        if (k >= 6) T.setNote(a, L, 's', 'amber', 'LTV = ¥480 ÷ churn<br>churn 4% → <b>¥12,000</b> · 5% → ¥9,600 · 8% → <b>¥6,000</b>');
        if (k === 1) T.setNote(a, L, 'n', 'blue', 'Month 1: ¥480 · month 12: about ¥270 · month 24: about ¥140 (each month keeps 95% of the last).');
        if (k === 2) T.setNote(a, L, 'n', 'green', 'LTV = monthly margin ÷ monthly churn = ¥480 ÷ 0.05 = <b>¥9,600</b>');
        if (k === 3) T.setNote(a, L, 'n', 'gray', 'CAC = channel spend ÷ new subscribers from that channel (example figures).');
        if (k === 4) T.setNote(a, L, 'n', 'red', 'Influencers: ¥9,600 ÷ ¥7,200 = <b>1.33</b>. Little room left for overheads or mistakes.');
        if (k === 5) T.setNote(a, L, 'n', 'amber', 'Influencers: ¥7,200 ÷ ¥480 = <b>15 months</b> before a new subscriber has paid back their cost.');
        if (k === 6) T.setNote(a, L, 'n', 'green', 'Cutting churn from 5% to 4% is worth +25% LTV on every channel at once.');
        if (k === 7) T.setNote(a, L, 'n', 'purple', 'Better: sum real monthly margin from cohort data over 24–36 months, and compare paid CAC with paid users, not with all users.');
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
      level: 'adv', id: 'ga-simpson', title: 'Segments and Simpson\'s Paradox', pillar: 'Analysis', file: 'simpson.py',
      tag: 'A total can rise while <b>every segment falls</b>, because the <b>mix</b> of users changed. Segment first, then compare like for like.',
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
        T.label(L, 'l0', 20, 12, 'All users') +
        T.bar(L, 'tn', 20, 36, 370, 'November', 'gray', { lw: 90, vw: 56, h: 36 }) +
        T.bar(L, 'td', 20, 78, 370, 'December', 'blue', { lw: 90, vw: 56, h: 36 }) +
        T.label(L, 'l1', 410, 12, 'By channel') +
        T.bar(L, 'on', 410, 36, 370, 'Organic · Nov', 'gray', { lw: 110, vw: 44, h: 32 }) +
        T.bar(L, 'od', 410, 72, 370, 'Organic · Dec', 'green', { lw: 110, vw: 44, h: 32 }) +
        T.bar(L, 'pn', 410, 116, 370, 'Paid · Nov', 'gray', { lw: 110, vw: 44, h: 32 }) +
        T.bar(L, 'pd', 410, 152, 370, 'Paid · Dec', 'amber', { lw: 110, vw: 44, h: 32 }) +
        T.label(L, 'l2', 20, 136, 'Who signed up (mix)') +
        ['mn', 'md'].map(function (s, i) {
          return L.I(s, 20, 160 + i * 42, '<b class="' + PFX + 'mixl">' + (i ? 'Dec' : 'Nov') + '</b><span class="' + PFX + 'mix"><i class="' + PFX + 'mo" id="' + L.id(s) + '-o"></i><i class="' + PFX + 'mp"></i></span>' +
            '<b class="' + PFX + 'mixv" id="' + L.id(s) + '-v">–</b>', { w: 370, h: 34, cls: PFX + 'mixrow hidden' });
        }).join('') +
        L.I('lg', 20, 248, '<span class="' + PFX + 'key green">organic</span><span class="' + PFX + 'key amber">paid</span>', { w: 370, cls: PFX + 'legend hidden' }) +
        T.kpi(L, 'ka', 410, 200, 370, 'December, on November\'s mix', 'purple', 62) +
        T.note(L, 'n', 20, 286, 760, 'gray') +
        T.moral(L, 'moral', 'Check the segments before you trust the total'),
      steps: steps([
        [[1, 2, 3, 4, 5, 6, 7], 'December\'s dashboard: sign-up → trip conversion rose from <b>12.5%</b> to <b>17.5%</b>. The team is ready to celebrate.'],
        [[8, 9, 10, 11], 'Split by channel. Organic fell from <b>20% to 19%</b>. Paid fell from <b>5% to 4%</b>. Both segments got worse!'],
        [[12], 'The cause is the <b>mix</b>. The paid-ads budget was cut, so organic users went from <b>50%</b> to <b>90%</b> of sign-ups.'],
        [[1, 2], 'Organic users convert about four times better than paid ones. More of them lifts the average, even while each group slips.'],
        [[13, 14], 'Fair comparison: December\'s rates on November\'s mix give <b>11.5%</b>. Like for like, conversion fell by one point.'],
        [[7, 11], 'This is <b>Simpson\'s paradox</b>: a trend inside every group can flip when the groups are added up with changing weights.'],
        [[8], 'So segment by whatever drives the mix: channel, platform, country, new vs returning users. Look before you announce a win.'],
        [[7, 14], 'Report both numbers: the headline 17.5%, and the mix-adjusted 11.5% that says the product itself got slightly worse.'],
        [[0], 'Whenever a total moves, ask first: did the rates change, or did the mix?', 3400]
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
        L.t(a, 'ka-v', '11.5%  (vs 12.5% in Nov)');
        L.on(a, 'td', PFX + 'hot', k === 0);
        L.on(a, 'od', PFX + 'hot', k === 1);
        L.on(a, 'pd', PFX + 'hot', k === 1);
        L.on(a, 'md', PFX + 'hot', k === 2);
        if (k === 0) T.setNote(a, L, 'n', 'green', 'Total: 250 of 2,000 in November → 350 of 2,000 in December. <b>+5 points.</b>');
        if (k === 1) T.setNote(a, L, 'n', 'red', 'Organic 200/1,000 → 342/1,800 · Paid 50/1,000 → 8/200. Every segment is <b>down 1 point</b>.');
        if (k === 2) T.setNote(a, L, 'n', 'amber', 'Organic share of sign-ups: 1,000 of 2,000 = <b>50%</b> → 1,800 of 2,000 = <b>90%</b>.');
        if (k === 3) T.setNote(a, L, 'n', 'amber', 'Organic ~20% vs paid ~5%. Shift the weight toward the better group and the average climbs.');
        if (k === 4) T.setNote(a, L, 'n', 'purple', '0.5 × 19% + 0.5 × 4% = <b>11.5%</b>, down from 12.5%. The product did not improve; the audience changed.');
        if (k === 5) T.setNote(a, L, 'n', 'purple', '<b>Simpson\'s paradox</b>: the combined trend reverses the trend inside every group.');
        if (k === 6) T.setNote(a, L, 'n', 'blue', 'Usual mix drivers: <b>channel</b> · <b>platform</b> · <b>country</b> · <b>new vs returning</b> · <b>plan</b>.');
        if (k === 7) T.setNote(a, L, 'n', 'green', 'Headline: 17.5% (more organic users). Like for like: <b>11.5%</b> (a 1-point drop to investigate).');
        if (k === 4) L.flash(a, 'ka');
      })
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ga-ab-test': {
      facts: [['p-value', 'How often a gap at least this big would appear if there were no real difference'], ['Confidence interval', 'The range of true effects that fit the data (here 95%)'],
        ['Power', 'Chance of detecting a real effect of the planned size (often 80%)'], ['Sample ratio mismatch (SRM)', 'The groups are not the size you planned: a sign of a bug']],
      pitfalls: ['Peeking every day and stopping at the first significant result.', 'Testing many metrics and reporting whichever one "won".',
        'Calling a non-significant result "proof of no effect" when the test was too small to see it.'],
      uses: ['Shipping onboarding, pricing-page and notification changes only after a controlled test.', 'Sizing tests up front so the team knows how long each one must run.'],
      interview: [{ q: 'Your test shows p = 0.03 after three days. Do you ship?', a: 'Not yet if the plan said two weeks: early stopping inflates false positives. I would check the sample ratio, guardrails and the confidence interval, and finish the planned run unless a sequential method was set up.' }]
    },
    'ga-ltv-cac': {
      facts: [['LTV', 'Margin a customer brings over their lifetime'], ['CAC', 'Cost to acquire one new customer'],
        ['Payback period', 'Months until margin covers the CAC'], ['Simple LTV', 'Monthly margin ÷ monthly churn (assumes flat churn)']],
      pitfalls: ['Using revenue instead of margin in LTV.', 'Blending free organic users into CAC so paid channels look cheap.',
        'Trusting a flat-churn formula when early churn is much higher.'],
      uses: ['Deciding how much to bid on ads per channel.', 'Board and investor updates on unit economics.'],
      interview: [{ q: 'LTV/CAC is 3 but the company is short of cash. How?', a: 'A long payback: the margin arrives over many months while the CAC is paid up front. Fast growth with long payback burns cash even when lifetime numbers look healthy.' }]
    },
    'ga-simpson': {
      facts: [['Simpson\'s paradox', 'A trend in every group reverses when the groups are combined'], ['Mix shift', 'The share of each segment changes between periods'],
        ['Mix-adjusted rate', 'New rates weighted by the old mix, for a like-for-like view'], ['Segment', 'A slice of users by channel, platform, country, plan and so on']],
      pitfalls: ['Announcing a win on a total without checking segments.', 'Comparing periods with very different traffic sources.',
        'Slicing into so many segments that every gap is noise.'],
      uses: ['Explaining why a KPI moved during monthly business reviews.', 'Separating product effects from marketing-mix effects.'],
      interview: [{ q: 'Conversion went up but every channel went down. Explain.', a: 'The mix shifted toward a higher-converting channel. The total is a weighted average, so changing weights can raise it while each rate falls. Compare on a fixed mix to see the true change.' }]
    }
  });
})();
