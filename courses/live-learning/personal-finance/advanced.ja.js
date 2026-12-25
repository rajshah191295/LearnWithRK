/* Personal Finance Basics track: Advanced lessons (level 'adv'): income tax brackets, NISA and iDeCo, investing basics.
 * Stage is 800 x 450 px. Notes panel; steps name their note lines by key (make() throws if one is missing).
 * Every step paints its full end state (make() + paint(a, k)), so a deep link matches playback.
 * Every class and id starts with pfb- (shared kit CSS in core.css, level visuals in advanced.css).
 * Japan tax figures as of 2026: education only, check the National Tax Agency / FSA for current rules.
 * People, companies and figures are fictional examples. Rates are example rates. Not financial advice. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + Math.abs(Math.round(n)).toLocaleString('en-US'); };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var check = function (ok, id) { if (!ok) throw new Error(id + ': data drifted'); };
  var moral = function (id, html) { return I(id, 0, 398, '<span>' + html + '</span>', { w: 800, cls: 'moral hidden' }); };
  var row = function (id, label, t) {
    return '<div class="pfb-row"><span>' + label + '</span><div class="pfb-track"><i class="pfb-fill ' + t + '" id="' + id + '"></i>' +
      '<em class="pfb-mark hidden" id="' + id + '-m"></em></div><b id="' + id + '-v"></b></div>';
  };
  var field = function (label, val, id) { return '<div class="field"><i>' + label + '</i><b' + (id ? ' id="' + id + '"' : '') + '>' + val + '</b></div>'; };
  /* L: { level, id, title, pillar, tag, notes: [[key, line]], html, show: { itemId: fromStep | [from, to) }, paint(a, k), steps: [[keys, say, wait]] } */
  var make = function (L) {
    var keys = L.notes.map(function (n) { return n[0]; });
    var at = function (ks) {
      return ks.map(function (k) { var i = keys.indexOf(k); if (i < 0) throw new Error(L.id + ': no note ' + k); return i; });
    };
    var items = Object.keys(L.show);
    return {
      level: L.level, id: L.id, title: L.title, pillar: L.pillar, file: L.id + '.md', tag: L.tag,
      code: L.notes.map(function (n) { return n[1]; }).join('\n'),
      html: L.html,
      steps: L.steps.map(function (st, k) {
        var step = { say: st[1], wait: st[2] || 3600, run: function (a) {
          var on = [], off = [];
          items.forEach(function (id) {
            var r = [].concat(L.show[id]);
            (k >= r[0] && (r.length < 2 || k < r[1]) ? on : off).push(id);
          });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          if (L.paint) L.paint(a, k);
        } };
        if (st[0] && st[0].length) step.line = at(st[0]);
        return step;
      })
    };
  };
  var S = [];

  /* ======================= 7. How Income Tax Works ======================= */
  /* Japan national income tax brackets on taxable income (as of 2026; check the National Tax Agency for changes) */
  var TX_B = [[1950000, 5], [3300000, 10], [6950000, 20], [9000000, 23], [18000000, 33], [40000000, 40], [Infinity, 45]];
  var TX = { income: 5000000, ded: 100000, x0: 40, sx: 500 / 7000000, base: 330, sy: 8 };
  var taxOn = function (x) {
    var t = 0, lo = 0;
    TX_B.forEach(function (b) { if (x > lo) t += (Math.min(x, b[0]) - lo) * b[1] / 100; lo = b[0]; });
    return t;
  };
  var txSlice = [0, 1, 2].map(function (i) { var lo = i ? TX_B[i - 1][0] : 0; return (Math.min(TX.income, TX_B[i][0]) - lo) * TX_B[i][1] / 100; });
  var txTotal = taxOn(TX.income), txAvg = txTotal / TX.income * 100, txAfter = taxOn(TX.income - TX.ded), txSave = txTotal - txAfter;
  check(txSlice[0] === 97500 && txSlice[1] === 135000 && txSlice[2] === 340000 && txTotal === 572500 && txTotal === TX.income * 0.2 - 427500 &&
    Math.abs(txAvg - 11.45) < 1e-9 && txAfter === 552500 && txSave === 20000, 'pf-income-tax');
  var txX = function (v) { return Math.round(TX.x0 + v * TX.sx); };
  var slab = function (id, lo, hi, rate, t, html) {
    return I(id, txX(lo), TX.base - rate * TX.sy, html, { w: txX(hi) - txX(lo) - 3, h: rate * TX.sy, cls: 'pfb-slab ' + t + ' hidden' });
  };
  var txM = function (v) { return '¥' + (v / 1000000) + 'M'; };
  S.push(make({
    level: 'adv', id: 'pf-income-tax', title: '所得税のしくみ', pillar: '税金',
    tag: '税率の区分は所得の<b>各部分</b>にそれぞれの税率をかけます。限界税率と平均税率、控除の価値を見ます。',
    notes: [
      ['h1', '# 累進課税の所得税'],
      ['def', '所得の高い部分ほど高い税率'],
      ['', ''],
      ['h2', '# 給与から課税所得へ'],
      ['gt', '- 収入 − 給与所得控除 − 所得控除'],
      ['', ''],
      ['h3', '# 部分ごとに計算(日本・国税)'],
      ['b1', '- 最初の¥1.95M: 5%'],
      ['b2', '- ¥1.95M〜¥3.3M: 10%'],
      ['b3', '- ¥3.3M〜¥6.95M: 20%、以降は最高45%まで'],
      ['', ''],
      ['h4', '# 2つの税率'],
      ['avg', '- 平均税率 = 税額の合計 ÷ 課税所得'],
      ['marg', '- 限界税率 = 次の1円にかかる税率'],
      ['myth', '- 昇給で手取りは減らない: 増えるのは一番上の部分だけ'],
      ['', ''],
      ['h5', '# 所得控除'],
      ['ded', '- 控除で減る税 = 控除額 × 限界税率'],
      ['', ''],
      ['h6', '# そのほか'],
      ['res', '- 住民税: 約10%、翌年にかかる'],
      ['sur', '- 復興特別所得税: 所得税の2.1%(2026年時点)'],
      ['src', '- 変更は国税庁で確認']
    ],
    html:
      I('pfb-tx-chain', 30, 44, '<div class="pfb-chips"><span class="chip blue">収入</span><span class="chip gray">− 給与所得控除</span>' +
        '<span class="chip gray">− 基礎・社会保険料などの控除</span><span class="chip purple">= 課税所得' + txM(TX.income) + '</span></div>', { w: 520, cls: 'hidden' }) +
      I('pfb-tx-tot', 30, 44, '<div class="pfb-chips"><span class="pfb-tag purple">税額' + yen(txTotal) + '</span><span class="pfb-tag blue">平均' + txAvg.toFixed(2) + '%</span>' +
        '<span class="pfb-tag red" id="pfb-tx-mg">限界 20%</span></div>', { w: 520, cls: 'hidden' }) +
      slab('pfb-tx-s0', 0, TX_B[0][0], 5, 'blue', '5% · ' + yen(txSlice[0])) +
      slab('pfb-tx-s1', TX_B[0][0], TX_B[1][0], 10, 'green', '10%<br>' + yen(txSlice[1])) +
      slab('pfb-tx-s2', TX_B[1][0], TX.income, 20, 'amber', '20%<br>' + yen(txSlice[2])) +
      slab('pfb-tx-gh', TX.income, TX_B[2][0], 20, 'gray pfb-ghost', '未使用') +
      I('pfb-tx-axis', TX.x0, TX.base + 2, '', { w: 500, cls: 'pfb-axis' }) +
      [0, TX_B[0][0], TX_B[1][0], TX.income, TX_B[2][0]].map(function (v, i) {
        return I('pfb-tx-t' + i, txX(v) - 30, TX.base + 8, txM(v), { w: 60, cls: 'pfb-tick hidden' });
      }).join('') +
      I('pfb-tx-mk', txX(TX.income) - 1, 120, '<span>あなた</span>', { h: TX.base - 120, cls: 'pfb-vmark hidden' }) +
      I('pfb-tx-tab', 584, 100, '<div class="hd">税率区分(国税)</div>' + TX_B.map(function (b, i) {
        var lo = i ? TX_B[i - 1][0] : 0;
        return '<div class="pfb-brk" id="pfb-tx-k' + i + '"><span>' + (b[0] === Infinity ? '> ' + txM(lo) : '≤ ' + txM(b[0])) + '</span><b>' + b[1] + '%</b></div>';
      }).join(''), { w: 196, cls: 'card gray pfb-card hidden' }) +
      I('pfb-tx-ded', 584, 100, '<div class="hd">¥100,000の控除</div>' + field('課税所得', yen(TX.income - TX.ded)) + field('税金', yen(txAfter)) +
        '<div class="pfb-big green">−' + yen(txSave).slice(1) + '</div><div class="pfb-sm">= ¥100,000 × 限界税率20%</div>', { w: 196, cls: 'card green pfb-card hidden' }) +
      I('pfb-tx-also', 584, 100, '<div class="hd">給与にかかるほかの税</div><div class="pfb-step"><i>+</i>住民税 ≈ 10%</div><div class="pfb-step"><i>+</i>復興税 所得税の2.1%</div>' +
        '<div class="pfb-sm">制度は変わります: 国税庁で確認を。</div>', { w: 196, cls: 'card blue pfb-card hidden' }) +
      moral('pfb-tx-moral', '最高税率がかかるのは一番上の部分だけ'),
    show: { 'pfb-tx-tab': [0, 7], 'pfb-tx-chain': [1, 5], 'pfb-tx-s0': 2, 'pfb-tx-t0': 2, 'pfb-tx-t1': 2, 'pfb-tx-s1': 3, 'pfb-tx-t2': 3,
      'pfb-tx-s2': 4, 'pfb-tx-gh': 4, 'pfb-tx-t3': 4, 'pfb-tx-t4': 4, 'pfb-tx-mk': 4, 'pfb-tx-tot': 5, 'pfb-tx-ded': [7, 8], 'pfb-tx-also': 8, 'pfb-tx-moral': 8 },
    paint: function (a, k) {
      for (var i = 0; i < TX_B.length; i++) a.rm('pfb-tx-k' + i, 'pfb-on');
      if (k >= 2 && k <= 4) a.add('pfb-tx-k' + (k - 2), 'pfb-on');
      if (k === 6) a.add('pfb-tx-k2', 'pfb-on');
      a.rm('pfb-tx-mg pfb-tx-s2', 'pfb-on'); if (k === 6) a.add('pfb-tx-mg pfb-tx-s2', 'pfb-on');
    },
    steps: [
      [['h1', 'def'], '日本の所得税(国税)は<b>累進課税</b>です。所得をいくつかの部分に分け、高い部分ほど5%から45%の高い税率がかかります。', 4000],
      [['h2', 'gt'], '税金は<b>課税所得</b>にかかります。収入から給与所得控除とほかの所得控除を引いた額で、ここでは¥5,000,000です。', 4200],
      [['h3', 'b1'], '最初の部分(¥1.95Mまで)は<b>5%</b>で¥97,500です。', 3400],
      [['b2'], '次の部分(¥1.95M〜¥3.3M)は<b>10%</b>で¥135,000です。', 3400],
      [['b3'], '¥3.3Mから¥5Mまでの部分だけが<b>20%</b>で¥340,000です。その区分の残りは使われません。', 3800],
      [['h4', 'avg'], '税額の合計は<b>¥572,500</b>です。<b>平均税率</b>は572,500 ÷ 5,000,000 = 11.45%で、20%よりずっと低くなります。', 4000],
      [['marg', 'myth'], '<b>限界税率</b>は20%です。次に稼ぐ¥10,000には¥2,000の税がかかります。昇給で手取りが減ることはありません。', 4200],
      [['h5', 'ded'], '<b>¥100,000の控除</b>は一番上の部分から引かれるので、¥100,000 × 20% = ¥20,000の節税になります。', 3800],
      [['h6', 'res', 'sur', 'src'], 'さらに<b>住民税</b>(約10%)と2.1%の復興税がかかります。最高税率がかかるのは一番上の部分だけです。', 4000]
    ]
  }));

  /* ======================= 8. NISA and iDeCo ======================= */
  var NI = { gain: 1000000, rate: 20.315, tsumitate: 1200000, growth: 2400000, life: 18000000, growthLife: 12000000, ideco: 20000, marg: 20, res: 10 };
  var niTax = Math.round(NI.gain * NI.rate / 100), niKeep = NI.gain - niTax, niYear = NI.tsumitate + NI.growth;
  var idYear = NI.ideco * 12, idSave = idYear * (NI.marg + NI.res) / 100;
  check(niTax === 203150 && niKeep === 796850 && niYear === 3600000 && idYear === 240000 && idSave === 72000, 'pf-nisa-ideco');
  var NB = 330, NS = 220 / NI.gain;
  var nbar = function (id, x, v, top, t, txt) {
    return '<div class="pfb-bar ' + t + (v * NS < 30 ? ' pfb-low' : '') + '" id="' + id + '" style="top:' + Math.round(NB - top * NS) + 'px;height:' + Math.round(v * NS) + 'px">' + txt + '</div>';
  };
  S.push(make({
    level: 'adv', id: 'pf-nisa-ideco', title: '非課税口座: NISAとiDeCo', pillar: '税金',
    tag: '日本の<b>NISA</b>は運用益が非課税、<b>iDeCo</b>は今の税金を減らせますが60歳まで引き出せません。',
    notes: [
      ['h1', '# 運用益にかかる税'],
      ['def', '- 通常の口座: 利益に20.315%の税'],
      ['', ''],
      ['h2', '# NISA(2024年からの新NISA)'],
      ['nisa', '- 売却益も配当も非課税'],
      ['lim', '- 年間: つみたて¥1.2M + 成長¥2.4M'],
      ['life', '- 生涯¥18M。売ると枠が戻る'],
      ['', ''],
      ['h3', '# iDeCo(個人型の私的年金)'],
      ['ideco', '- 掛金は課税所得から控除される'],
      ['lock', '- 原則60歳まで引き出せない。手数料あり'],
      ['vary', '- 上限は働き方で違う: 公式情報で確認'],
      ['', ''],
      ['h4', '# よい順番'],
      ['order', '- 生活防衛資金 → NISA → iDeCo、必要に合わせて']
    ],
    html:
      I('pfb-ni-chart', 30, 0, '<div class="pfb-axis" style="position:absolute;left:0;right:0;top:' + (NB + 1) + 'px"></div>' +
        '<div class="pfb-nc" style="left:20px">' + nbar('pfb-ni-k', 0, niKeep, niKeep, 'green', yen(niKeep)) + nbar('pfb-ni-t', 0, niTax, NI.gain, 'red pfb-neg', '−' + yen(niTax).slice(1)) +
        '<div class="pfb-lab" style="top:' + (NB + 8) + 'px">通常の口座<small>税 20.315%</small></div></div>' +
        '<div class="pfb-nc" style="left:180px" id="pfb-ni-n">' + nbar('pfb-ni-nk', 0, NI.gain, NI.gain, 'green', yen(NI.gain)) +
        '<div class="pfb-lab" style="top:' + (NB + 8) + 'px">NISA<small>税 ¥0</small></div></div>' +
        '<div class="pfb-sm" style="position:absolute;left:0;top:64px;width:320px">同じ' + yen(NI.gain) + ' の利益</div>', { w: 330, h: NB, cls: 'hidden' }) +
      I('pfb-ni-lim', 390, 44, '<div class="hd">新NISAの上限</div>' + field('つみたて / 年', yen(NI.tsumitate)) + field('成長 / 年', yen(NI.growth)) +
        field('合計 / 年', yen(niYear)) + '<div class="field" id="pfb-ni-lf"><i>生涯(成長は ≤ ¥12M)</i><b>' + yen(NI.life) + '</b></div>' + field('非課税期間', '無期限'),
        { w: 390, cls: 'card green pfb-card hidden' }) +
      I('pfb-ni-id', 390, 44, '<div class="hd">iDeCoの例</div>' + field('掛金', yen(NI.ideco) + ' / 月') + field('年間の控除額', yen(idYear)) +
        field('減る税(20% + 10%)', '≈ ' + yen(idSave)) + '<div class="field" id="pfb-ni-lk"><i>受け取り</i><b>原則60歳から</b></div>',
        { w: 390, cls: 'card blue pfb-card hidden' }) +
      I('pfb-ni-ord', 390, 44, '<div class="hd">よい順番</div><div class="pfb-step green"><i>1</i>現金で生活防衛資金</div>' +
        '<div class="pfb-step green"><i>2</i>NISA: 自由、いつでも売れる</div><div class="pfb-step blue"><i>3</i>iDeCo: 節税は大きいが60歳まで固定</div>',
        { w: 390, cls: 'card purple pfb-card hidden' }) +
      I('pfb-ni-src', 390, 300, '<span class="pfb-tag amber">制度と上限は変わります: 公式情報で確認</span>', { cls: 'hidden' }) +
      moral('pfb-ni-moral', '非課税枠を使う。でも安全網が先'),
    show: { 'pfb-ni-chart': 0, 'pfb-ni-t': 1, 'pfb-ni-n': 2, 'pfb-ni-lim': [3, 5], 'pfb-ni-id': [5, 7], 'pfb-ni-ord': 7, 'pfb-ni-src': 6, 'pfb-ni-moral': 8 },
    paint: function (a, k) {
      a.rm('pfb-ni-lf pfb-ni-lk', 'pfb-on');
      if (k === 4) a.add('pfb-ni-lf', 'pfb-on');
      if (k === 6) a.add('pfb-ni-lk', 'pfb-on');
    },
    steps: [
      [['h1', 'def'], '<b>通常の口座</b>では運用益に税金がかかります。¥1,000,000の利益で考えます。', 3400],
      [['def'], '税率は<b>20.315%</b>(復興税を含む所得税と住民税)です。¥203,150が税金になり、残るのは¥796,850です。', 3800],
      [['h2', 'nisa'], '<b>NISA</b>の中なら同じ利益が非課税で、¥1,000,000がまるごと残ります。', 3400],
      [['lim'], '新NISA(2024年から)は<b>年間¥3.6M</b>まで。つみたて投資枠¥1.2Mと成長投資枠¥2.4Mです。', 4000],
      [['life'], '<b>生涯の上限</b>は取得価格で¥18Mです。売れば翌年に枠が戻ります。期限はありません。', 4000],
      [['h3', 'ideco'], '<b>iDeCo</b>は私的年金です。月¥20,000なら年¥240,000が課税所得から引かれ、20% + 10%で約¥72,000の節税です。', 4400],
      [['lock', 'vary'], '注意点: お金は原則<b>60歳まで引き出せず</b>、口座の手数料があり、上限は働き方で違います。公式情報で確認しましょう。', 4200],
      [['h4', 'order'], 'よい<b>順番</b>: まず生活防衛資金、次に自由に使えるNISA、そして老後に向けたiDeCo。', 3800],
      [[], '<b>非課税枠</b>を使いましょう。でも安全網が先です。', 3200]
    ]
  }));

  /* ======================= 9. Investing: Diversify, Average In, Keep Costs Low ======================= */
  var IV = { monthly: 30000, prices: [10000, 8000, 12000, 6000, 10000], fees: [0.1, 1.5], gross: 5, years: 20, firms: 1000, drop: 60 };
  var ivUnits = IV.prices.map(function (p) { return IV.monthly / p; });
  var ivTotalU = sum(ivUnits), ivPaid = IV.monthly * IV.prices.length, ivCost = ivPaid / ivTotalU, ivAvgP = sum(IV.prices) / IV.prices.length;
  var fv = function (P, annual, n) { var r = annual / 12; return P * (Math.pow(1 + r, n) - 1) / r; };
  var ivF = IV.fees.map(function (f) { return Math.round(fv(IV.monthly, (IV.gross - f) / 100, IV.years * 12)); });
  var ivFeeGap = ivF[0] - ivF[1], ivOne = IV.drop / IV.firms;
  check(ivTotalU === 17.25 && ivPaid === 150000 && Math.round(ivCost) === 8696 && ivAvgP === 9200 && ivF[0] === 12189636 && ivF[1] === 10406078 &&
    ivFeeGap === 1783558 && ivOne === 0.06, 'pf-invest-basics');
  var VB = 300, VS = 190 / 12000, VX = 50, VW = 62, VG = 14;
  var vcol = function (i) {
    var p = IV.prices[i], h = Math.round(p * VS);
    return I('pfb-iv-c' + i, VX + i * (VW + VG), 0,
      '<div class="pfb-bar blue" style="top:' + (VB - h) + 'px;height:' + h + 'px">' + (Math.round(ivUnits[i] * 100) / 100) + '</div>' +
      '<div class="pfb-lab" style="top:' + (VB + 8) + 'px">' + (i + 1) + '<small>' + yen(p) + '</small></div>', { w: VW, h: VB, cls: 'pfb-col hidden' });
  };
  var vline = function (id, v, t, label) {
    return I(id, VX - 10, VB - Math.round(v * VS), '', { w: 5 * (VW + VG) + 6, cls: 'pfb-hline ' + t + ' hidden' });
  };
  S.push(make({
    level: 'adv', id: 'pf-invest-basics', title: '投資: 分散し、少しずつ買い、コストを抑える', pillar: '投資',
    tag: '毎月少しずつ買い、多くの会社にリスクを分け、<b>手数料</b>に注意。手数料も複利で効きます。',
    notes: [
      ['h1', '# 投資'],
      ['def', '増えることも減ることもある資産を持つこと'],
      ['', ''],
      ['h2', '# 少しずつ買う(ドル・コスト平均法)'],
      ['dca', '- 毎月同じ金額'],
      ['low', '- 安いときは多く、高いときは少なく買える'],
      ['avg', '- 平均取得単価は平均価格より低くなる'],
      ['note', '- タイミングの悩みは消えるが、利益の約束ではない'],
      ['', ''],
      ['h3', '# 手数料も複利で効く'],
      ['fee', '- 年間の手数料は毎年のリターンから引かれる'],
      ['', ''],
      ['h4', '# 分散する'],
      ['div', '- 1社は60%下がることも。幅広いファンドなら分散される'],
      ['', ''],
      ['h5', '# シンプルな計画'],
      ['plan', '- 低コストで幅広いインデックスファンドを、毎月、何年も']
    ],
    html:
      I('pfb-iv-axis', VX - 10, VB + 1, '', { w: 5 * (VW + VG) + 6, cls: 'pfb-axis hidden' }) +
      [0, 1, 2, 3, 4].map(vcol).join('') +
      vline('pfb-iv-lp', ivAvgP, 'gray') +
      vline('pfb-iv-lc', ivCost, 'green') +
      I('pfb-iv-leg', 40, 354, '<div class="pfb-chips"><span class="chip gray">- - 平均価格' + yen(ivAvgP) + '</span><span class="chip green">- - あなたの平均取得単価' + yen(ivCost) + '</span></div>', { w: 420, cls: 'hidden' }) +
      I('pfb-iv-hd', 40, 44, '<span class="pfb-tag blue">' + yen(IV.monthly) + ' を毎月 · 棒 = 買えた口数</span>', { cls: 'hidden' }) +
      I('pfb-iv-sum', 460, 44, '<div class="hd">5か月後</div>' + field('払い込み', yen(ivPaid)) + field('口数', String(ivTotalU)) +
        field('平均価格', yen(ivAvgP)) + '<div class="field" id="pfb-iv-ac"><i>あなたの平均取得単価</i><b>' + yen(ivCost) + '</b></div>', { w: 320, cls: 'card green pfb-card hidden' }) +
      I('pfb-iv-dcan', 460, 230, '<div class="hd">正直な限界</div>価格が上がり続けるなら、最初に一括で買う方が有利でした。少しずつ買うと<b>タイミングの悩み</b>は消えますが、利益の約束ではありません。', { w: 320, cls: 'card amber pfb-card hidden' }) +
      I('pfb-iv-fee', 460, 44, '<div class="hd">' + yen(IV.monthly) + '/月・20年・手数料前5%</div>' +
        row('pfb-iv-f0', '手数料 0.1%', 'green') + row('pfb-iv-f1', '手数料 1.5%', 'red') +
        '<div class="pfb-sm" id="pfb-iv-fg">高い手数料で減る額:' + yen(ivFeeGap) + '.</div>', { w: 320, cls: 'card gray pfb-card pfb-narrow hidden' }) +
      I('pfb-iv-div', 460, 230, '<div class="hd">1社が60%下落</div>' + field('その1社に全額', '−60%') + field('1,000社に均等のファンド', '−' + ivOne + '%'),
        { w: 320, cls: 'card purple pfb-card hidden' }) +
      moral('pfb-iv-moral', '幅広く、こつこつ、低コストで'),
    show: { 'pfb-iv-axis': 0, 'pfb-iv-hd': [1, 5], 'pfb-iv-c0': 0, 'pfb-iv-c1': 1, 'pfb-iv-c2': 1, 'pfb-iv-c3': 2, 'pfb-iv-c4': 2, 'pfb-iv-lp': 3, 'pfb-iv-lc': 3, 'pfb-iv-leg': [3, 8],
      'pfb-iv-sum': [3, 5], 'pfb-iv-dcan': [4, 5], 'pfb-iv-fee': 5, 'pfb-iv-fg': 6, 'pfb-iv-div': 7, 'pfb-iv-moral': 8 },
    paint: function (a, k) {
      a.rm('pfb-iv-c3', 'pfb-on'); if (k === 2) a.add('pfb-iv-c3', 'pfb-on');
      a.rm('pfb-iv-ac', 'pfb-on'); if (k === 3) a.add('pfb-iv-ac', 'pfb-on');
      [0, 1].forEach(function (i) {
        a.css('pfb-iv-f' + i, 'width', k >= 5 ? (ivF[i] / 13000000 * 100).toFixed(1) + '%' : '0%');
        a.text('pfb-iv-f' + i + '-v', k >= 5 ? '¥' + (ivF[i] / 1000000).toFixed(2) + 'M' : '');
      });
    },
    steps: [
      [['h1', 'def'], '<b>投資</b>とは、会社の株のように増える可能性があり、下がることもあるものを持つことです。1か月目: 価格¥10,000。', 4000],
      [['h2', 'dca'], 'ミカは価格に関係なく、毎月<b>同じ¥30,000</b>を投資します。2か月目は安く、3か月目は高くなりました。', 3800],
      [['low'], '4か月目は価格が¥6,000に下がり、¥30,000で3口ではなく<b>5口</b>買えます。', 3600],
      [['avg'], '5か月後: ¥150,000で17.25口。<b>平均取得単価</b>は約¥8,696で、平均価格¥9,200より低くなります。', 4000],
      [['note'], '正直な限界: 少しずつ買うと<b>タイミングの悩み</b>は消えますが、利益の約束ではありません。', 3600],
      [['h3', 'fee'], '<b>手数料</b>は毎年引かれるので、複利で効きます。同じ計画で、手数料前5%、20年間で比べます。', 3800],
      [['fee'], '手数料が0.1%でなく1.5%だと、約¥12.19Mが約¥10.41Mになり、<b>¥1,783,558少なく</b>なります。', 4000],
      [['h4', 'div'], '1社は60%下がることがあります。1,000社に均等のファンドなら、同じ下落の影響は<b>0.06%</b>だけです。', 4000],
      [['h5', 'plan'], 'シンプルな計画: <b>低コストで幅広いインデックスファンド</b>を毎月買い、何年も持つ。幅広く、こつこつ、低コストで。', 4200]
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pf-income-tax': {
      facts: [
        ['累進課税', '所得を区分に分け、各部分にそれぞれの税率をかける'],
        ['課税所得', '給与所得控除とほかの所得控除(所得控除)を引いた後の所得'],
        ['限界税率', '次に稼ぐ1円にかかる税率。日本では課税所得¥3.3M〜¥6.95Mで20%'],
        ['平均税率', '税額の合計 ÷ 課税所得。常に限界税率以下'],
        ['住民税', '住民税: 前年の所得の約10%、6月から徴収'],
        ['復興特別所得税', '2026年時点で所得税の2.1%。改正で変わることがあるので国税庁で確認']
      ],
      pitfalls: [
        '高い区分に入る昇給で手取りが減ると思い込む。高い税率は一番上の部分だけ。',
        '平均税率がずっと低いのに、限界税率を「自分の税率」と言う。',
        '手取りを見積もるとき、住民税と社会保険料を忘れる。',
        '控除を過大評価する: 減るのは控除額 × 限界税率で、控除額そのものではない。'
      ],
      uses: [
        '昇給・副業・ボーナスが税引き後に実際いくら増えるかを見積もる。',
        'iDeCoの掛金などの控除を限界税率で評価する。',
        '年末に源泉徴収票を読む。'
      ],
      interview: [
        { q: '課税所得¥5M: 国税の区分で所得税はいくら?', a: '¥97,500 + ¥135,000 + ¥340,000 = ¥572,500(または5,000,000 × 20% − 427,500)。2.1%の復興税の前の額です。' },
        { q: '限界税率と平均税率の違いは?', a: '限界税率は次の1円にかかる率(ここでは20%)、平均税率は税額の合計 ÷ 所得(ここでは11.45%)です。' },
        { q: '限界税率20%のとき、¥100,000の控除の価値は?', a: '所得税が約¥20,000減り、住民税も少し減ります。' }
      ]
    },
    'pf-nisa-ideco': {
      facts: [
        ['NISA', '日本の非課税の投資口座。新NISAは2024年1月に始まった'],
        ['つみたて投資枠', 'つみたて投資枠: 選ばれた長期向けファンドに年¥1.2Mまで'],
        ['成長投資枠', '成長投資枠: より幅広い株やファンドに年¥2.4Mまで'],
        ['生涯投資枠', '取得価格で¥18M、うち成長投資枠は¥12Mまで。売った翌年に枠が戻る'],
        ['iDeCo', '個人型確定拠出年金。掛金は課税所得から控除される'],
        ['20.315%', '通常の口座の利益にかかる税: 所得税15.315%(復興税込み)+ 住民税5%']
      ],
      pitfalls: [
        '生活防衛資金をiDeCoに入れてしまい、ほぼ60歳まで引き出せない。',
        'NISAを手数料の高い商品や短期売買で埋める。',
        'NISAの中の損失は、ほかの口座の利益と相殺できないことを忘れる。',
        '上限は変わらないと思い込む: 計画の前に公式情報で確認を。'
      ],
      uses: [
        '低コストのインデックスファンドで毎月のつみたてを設定する。',
        'iDeCoで所得税と住民税を減らしながら老後に備える。',
        'お金が限られるとき、どの口座から始めるか決める。'
      ],
      interview: [
        { q: '¥1,000,000の利益で、NISAは何を変える?', a: '通常の口座では約¥203,150が税金になり、NISAなら全額が残ります。' },
        { q: 'iDeCoよりNISAを先に選ぶ理由は?', a: 'NISAのお金はいつでも引き出せるので老後前の目標に合います。iDeCoは原則60歳まで引き出せません。' },
        { q: 'iDeCoの一番の税のメリットは?', a: '掛金が課税所得から控除されるので、払い込む年ごとに限界税率分と住民税分の税が減ります。' }
      ]
    },
    'pf-invest-basics': {
      facts: [
        ['インデックスファンド', '市場の指数に連動し、多くの会社を低コストで持つファンド'],
        ['ドル・コスト平均法', 'ドル・コスト平均法: 決まった時期に同じ金額を投資すること'],
        ['分散', '多くの資産にお金を分け、1つの失敗による痛手を小さくすること'],
        ['信託報酬', '信託報酬: ファンドの年間の手数料。資産から差し引かれる'],
        ['ボラティリティ', '価格がどれだけ上下に動くか'],
        ['投資期間', 'お金が必要になるまでの期間。短いならリスクを抑える']
      ],
      pitfalls: [
        '下落の後にあわてて売り、含み損を本当の損にする。',
        'お金の大半を1社(よく自分の勤め先)に入れる。',
        '年1〜2%の手数料を小さく見えるからと無視する。',
        '数年以内に使うお金を投資する。'
      ],
      uses: [
        '幅広いインデックスファンドの毎月の自動購入を設定する。',
        '2つのファンドを手数料・保有銘柄の広さ・連動する指数で比べる。',
        '自分の投資期間に合うリスクの大きさを決める。'
      ],
      interview: [
        { q: '少しずつ買うと、平均取得単価が平均価格より低くなるのはなぜ?', a: '同じ金額で、価格が低いときは多く、高いときは少なく買うからです。' },
        { q: '20年間で手数料がこれほど効くのはなぜ?', a: '毎年のリターンから引かれるので、損失も複利で増えます。この例では同じ計画で¥1.78Mの差です。' },
        { q: '分散が守ってくれるもの、守れないものは?', a: '1社の破綻による損害を小さくします。市場全体の下落は防げません。' }
      ]
    }
  });
})();
