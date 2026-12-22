/* Applied AI track — real-world lessons: proving impact with A/B tests, build vs buy & ROI,
 * and one AI product end to end.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (the same values the Python code
 * would produce), with a check that throws if it drifts. Every step sets its end state explicitly,
 * so fast-forward (a.instant) lands on the same picture as live playback.
 * CSS: realworld.css. Every class and element id is prefixed ap4-. */
(function () {
  'use strict';
  var AND_J = ' と ';   /* list joiner; translated via force.json */
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var wire = function (id, d, cls, mk) {
    return '<path id="' + id + '" class="wire ' + (cls || '') + '" d="' + d + '" pathLength="1"' +
      (mk ? ' marker-end="url(#m-arrow)"' : '') + '/>';
  };
  /* 12345.6 -> "12,346" */
  var commas = function (v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var money = function (v) { return (v < 0 ? '−$' : '$') + commas(Math.abs(v)); };
  var kusd = function (v) { return (v < 0 ? '−$' : '+$') + Math.round(Math.abs(v) / 1000) + 'k'; };
  var pc = function (v, d) { return (100 * v).toFixed(d === undefined ? 2 : d) + '%'; };
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
  var w100 = function (v) { return (100 * clamp(v)).toFixed(1) + '%'; };
  /* erfc via Abramowitz & Stegun 7.1.26 (error < 1.5e-7) — what Python's math.erfc returns */
  var erfc = function (x) {
    var t = 1 / (1 + 0.3275911 * x);
    var y = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
    return y * Math.exp(-x * x);
  };

  var S = [];

  /* ======================= 1. Proving impact with A/B tests ======================= */
  var AB = { A: { v: 12000, o: 504 }, B: { v: 12000, o: 588 } };
  var AB_RA = AB.A.o / AB.A.v, AB_RB = AB.B.o / AB.B.v;
  var AB_DIFF = AB_RB - AB_RA, AB_LIFT = AB_DIFF / AB_RA;
  var AB_P = (AB.A.o + AB.B.o) / (AB.A.v + AB.B.v);
  var AB_SE = Math.sqrt(AB_P * (1 - AB_P) * (1 / AB.A.v + 1 / AB.B.v));
  var AB_Z = AB_DIFF / AB_SE;
  var AB_PV = erfc(AB_Z / Math.SQRT2);
  var AB_BASE = 0.042, AB_MDE = 0.008;           /* planned: last month's rate, smallest gap worth finding */
  var AB_N = 16 * AB_BASE * (1 - AB_BASE) / (AB_MDE * AB_MDE);
  var AB_TRAFFIC = 300000, AB_AOV = 40;          /* visitors per month, average order value */
  var AB_VALUE = AB_DIFF * AB_TRAFFIC * AB_AOV;
  var AB_AUC = [0.86, 0.91];
  if (pc(AB_RA) !== '4.20%' || pc(AB_RB) !== '4.90%' || pc(AB_LIFT, 1) !== '16.7%' || AB_Z.toFixed(2) !== '2.60' ||
    AB_PV.toFixed(3) !== '0.009' || !(AB_PV < 0.05) || Math.round(AB_N) !== 10059 || AB.A.v < AB_N ||
    Math.round(AB_VALUE) !== 84000 || pc(AB_P) !== '4.55%') throw new Error('ab-testing: data');
  var AB_SCALE = 0.06;                           /* bar = rate / 6% */

  var abCard = function (g, x, title, tn) {
    var p = 'ap4-ab-' + g;
    return I(p, x, 84, '<div class="hd">' + title + '</div>' +
      '<div class="field"><i>訪問者数</i><b id="' + p + 'v">–</b></div>' +
      '<div class="field"><i>注文数</i><b id="' + p + 'o">–</b></div>' +
      '<div class="field"><i>コンバージョン率</i><span class="ap4-bar"><i id="' + p + 'b"></i></span><b id="' + p + 'r">–</b></div>',
      { w: 360, cls: 'card ' + tn + ' hidden' });
  };

  S.push({
    level: 'pro', id: 'ab-testing', title: 'A/B テストで効果を証明する', pillar: '実験', file: 'ab_test.py',
    tag: '実際のユーザーをランダムに分けて<b>コンバージョン</b>を比較し、AI が利益を生んだと主張する前に、その差が偶然より大きいかを確かめます。',
    code: [
      'import math',
      '',
      '# ShopCo: old recommender (A) vs new model (B)',
      'def group(user_id):',
      '    return "AB"[hash_id(user_id) % 2]  # 50/50',
      '',
      'A = {"visitors": 12000, "orders": 504}',
      'B = {"visitors": 12000, "orders": 588}',
      'rate = lambda g: g["orders"] / g["visitors"]',
      'lift = (rate(B) - rate(A)) / rate(A)  # +16.7%',
      '',
      '# two-proportion z-test: bigger than luck?',
      'p = (504 + 588) / 24000     # pooled rate',
      'se = math.sqrt(p * (1 - p) * (2 / 12000))',
      'z = (rate(B) - rate(A)) / se          # 2.60',
      'p_value = math.erfc(z / math.sqrt(2)) # .009',
      'significant = p_value < 0.05          # True',
      '',
      '# plan BEFORE the test (80% power, 5% alpha)',
      'base, mde = 0.042, 0.008  # rate, gap to find',
      'n = 16 * base * (1 - base) / mde**2   # 10,059',
      '',
      '# value: extra orders x average order value',
      'extra = (rate(B) - rate(A)) * 300_000 * 40'
    ].join('\n'),
    html: svg(
      wire('ap4-ab-wa', 'M360,48 L210,82', '', true) +
      wire('ap4-ab-wb', 'M440,48 L590,82', '', true)
    ) +
      I('ap4-ab-src', 235, 14, 'ShopCo · <b>' + commas(AB.A.v + AB.B.v) + '</b> 人の訪問者 · ランダムに 50 / 50', { w: 330, cls: 'chip blue ap4-cc hidden' }) +
      abCard('a', 30, 'A · 対照群 — 現行のレコメンダー', 'gray') +
      abCard('b', 410, 'B · 処置群 — 新しい AI モデル', 'blue') +
      I('ap4-ab-lift', 30, 240, '<div class="hd">リフト</div>' +
        '<div class="field"><i>B − A</i><b>+' + (100 * AB_DIFF).toFixed(2) + ' pp</b></div>' +
        '<div class="field"><i>相対</i><b>+' + pc(AB_LIFT, 1) + '</b></div>', { w: 230, cls: 'card purple hidden' }) +
      I('ap4-ab-z', 275, 240, '<div class="hd">偶然か？ z 検定</div>' +
        '<div class="field"><i>統合した率</i><b>' + pc(AB_P) + '</b></div>' +
        '<div class="field"><i>z = 差 / SE</i><b>' + AB_Z.toFixed(2) + '</b></div>' +
        '<div class="field"><i>p 値</i><b id="ap4-ab-pv">?</b></div>', { w: 250, cls: 'card amber hidden' }) +
      I('ap4-ab-n', 540, 240, '<div class="hd">サンプルサイズ</div>' +
        '<div class="field"><i>必要数 / グループ</i><b>' + commas(AB_N) + '</b></div>' +
        '<div class="field"><i>実施数</i><b>' + commas(AB.A.v) + ' ✓</b></div>', { w: 230, cls: 'card green hidden' }) +
      I('ap4-ab-off', 30, 240, '<div class="ap4-two">' +
        '<div><div class="hd">オフライン · テストセット</div>' +
        '<div class="field"><i>モデルの AUC</i><b>' + AB_AUC[0].toFixed(2) + ' → ' + AB_AUC[1].toFixed(2) + '</b></div>' +
        '<p class="ap4-p">過去のデータでのスコアが上がっただけ。証拠ではなくヒントです。以前のモデルはオフラインで AUC が上がっても、売上は増えませんでした。</p></div>' +
        '<div><div class="hd">オンライン · A/B テスト</div>' +
        '<div class="field"><i>注文数</i><b>+' + pc(AB_LIFT, 1) + ' · p = ' + AB_PV.toFixed(3) + '</b></div>' +
        '<div class="field"><i>追加売上</i><b>' + money(AB_VALUE) + ' / 月</b></div>' +
        '<p class="ap4-p">+' + (100 * AB_DIFF).toFixed(2) + ' pp × ' + commas(AB_TRAFFIC) + ' 訪問 × $' + AB_AOV + ' / 注文</p></div>' +
        '</div>', { w: 740, cls: 'card green hidden' }) +
      moral('ap4-ab-moral', 398, 'オフラインの精度はヒント。統制されたテストこそが証拠'),
    steps: [
      { line: [2, 3, 4], say: 'ShopCo は新しいレコメンドモデルを作りました。テストのため、実際のトラフィックを<b>ランダムに</b>分けます。半分は旧モデル（A）、半分は新モデル（B）を見ます。', run: function (a) {
        a.show('ap4-ab-src ap4-ab-a ap4-ab-b');
        a.draw('ap4-ab-wa ap4-ab-wb');
      }, wait: 2800 },
      { line: [6, 7], say: '2 週間後、各グループの訪問者は <b>' + commas(AB.A.v) + '</b> 人です。A の注文は <b>' + AB.A.o + '</b> 件、B の注文は <b>' + AB.B.o + '</b>。', run: function (a) {
        a.set('ap4-ab-av', commas(AB.A.v)); a.set('ap4-ab-bv', commas(AB.B.v));
        a.set('ap4-ab-ao', String(AB.A.o)); a.set('ap4-ab-bo', String(AB.B.o));
      }, wait: 2600 },
      { line: 8, say: '<b>コンバージョン率</b> = 注文数 ÷ 訪問者数。A は <b>' + pc(AB_RA) + '</b>、B は <b>' + pc(AB_RB) + '</b> です。', run: function (a) {
        a.css('ap4-ab-ab', 'width', w100(AB_RA / AB_SCALE)); a.css('ap4-ab-bb', 'width', w100(AB_RB / AB_SCALE));
        a.set('ap4-ab-ar', pc(AB_RA)); a.set('ap4-ab-br', pc(AB_RB));
      }, wait: 2600 },
      { line: 9, say: '<b>リフト</b>：B は A より ' + (100 * AB_DIFF).toFixed(2) + ' ポイント高く、相対で <b>+' + pc(AB_LIFT, 1) + '</b> の向上です。でも、これは単なる偶然ではないでしょうか？', run: function (a) {
        a.show('ap4-ab-lift');
      }, wait: 2800 },
      { line: [11, 12, 13, 14], say: '<b>z 検定</b>では、差を標準誤差（偶然で生じると予想されるばらつき）で割ります。ここでは <b>z = ' + AB_Z.toFixed(2) + '</b>。', run: function (a) {
        a.show('ap4-ab-z');
      }, wait: 3000 },
      { line: [15, 16], say: 'p 値 = <b>' + AB_PV.toFixed(3) + '</b>。これほど大きな差が偶然に現れる確率は 1% 未満です。0.05 未満なので<b>有意</b>です。', run: function (a) {
        a.set('ap4-ab-pv', AB_PV.toFixed(3) + ' ✓');
        tone(a, 'ap4-ab-z', 'green');
        a.add('ap4-ab-b', 'glow');
      }, wait: 3000 },
      { line: [18, 19, 20], say: 'サンプルサイズはテストの<b>前に</b>決めておきました。4.2% から +0.8 ポイントの差を検出するには、1 グループあたり約 <b>' + commas(AB_N) + '</b> 人の訪問者が必要です。良さそうに見えても、途中で止めてはいけません。', run: function (a) {
        a.rm('ap4-ab-b', 'glow');
        a.show('ap4-ab-n');
      }, wait: 3200 },
      { line: [22, 23], say: 'オフラインでは、モデルの AUC が ' + AB_AUC[0].toFixed(2) + ' → ' + AB_AUC[1].toFixed(2) + 'に上がりました。それをお金に換算できるのは A/B テストだけです。月 <b>' + money(AB_VALUE) + '</b> の売上増です。', run: function (a) {
        a.hide('ap4-ab-lift ap4-ab-z ap4-ab-n');
        a.show('ap4-ab-off');
      }, wait: 3400 },
      { line: [14, 15, 16], say: '報告すべきはモデルの精度ではなく、リフト、p 値、そして金額です。', run: function (a) {
        a.show('ap4-ab-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Build vs buy & ROI ======================= */
  var BB_BEN = 250000, BB_MONTHS = 36;
  /* upfront $, run $/year, months to go live; control and delivery risk are judgement calls */
  var BB = [
    { name: 'build', s: 'build', up: 300000, run: 60000, live: 9, ctl: ['high', 'green'], risk: ['high', 'red'], tn: 'purple' },
    { name: '購入（SaaS / API）', s: 'buy', up: 20000, run: 120000, live: 1, ctl: ['low', 'red'], risk: ['低 · ロックイン', 'amber'], tn: 'blue' },
    { name: 'fine-tune', s: 'fine-tune', up: 120000, run: 60000, live: 4, ctl: ['medium', 'amber'], risk: ['medium', 'amber'], tn: 'green' }
  ];
  BB.forEach(function (o) {
    var live = BB_MONTHS - o.live;
    o.benefit = BB_BEN * live / 12;
    o.cost = o.up + o.run * live / 12;
    o.roi = (o.benefit - o.cost) / o.cost;
    o.net = (BB_BEN - o.run) / 12;
    o.payback = o.live + Math.ceil(o.up / o.net);
    o.cum = [-o.up];
    for (var m = 1; m <= BB_MONTHS; m++) o.cum.push(o.cum[m - 1] + (m > o.live ? o.net : 0));
    /* the curve's first month at or above zero must equal the formula's payback month */
    o.firstPos = o.cum.findIndex(function (v) { return v >= -1e-6; });
  });
  var bbRoi = function (o) { return Math.round(o.roi * 100) + '%'; };
  if (BB.map(bbRoi).join() !== '29%,97%,138%' || BB.map(function (o) { return o.payback; }).join() !== '28,3,12' ||
    BB.some(function (o) { return o.firstPos !== o.payback; }) || Math.round(BB[2].cum[BB_MONTHS]) !== 386667 ||
    Math.round(BB[0].net) !== 15833) throw new Error('build-vs-buy-roi: data');
  /* chart geometry: months 0..36 across, -$300k..+$400k up */
  var BB_X0 = 92, BB_X1 = 520, BB_YT = 216, BB_YB = 352, BB_HI = 400000, BB_LO = -300000;
  var bbX = function (m) { return Math.round(BB_X0 + (BB_X1 - BB_X0) * m / BB_MONTHS); };
  var bbY = function (v) { return Math.round(BB_YT + (BB_YB - BB_YT) * (BB_HI - v) / (BB_HI - BB_LO)); };
  var bbPath = function (o) {
    return 'M' + o.cum.map(function (v, m) { return bbX(m) + ',' + bbY(v); }).join(' L');
  };
  var BB_COLS = '150px 86px 86px 80px 80px 1fr';
  var bbRow = function (k) {
    var o = BB[k], p = 'ap4-bb-r' + k;
    return I(p, 30, 38 + k * 30, '<span class="ap4-tn"><i></i>' + o.name + '</span><span>' + money(o.up) + '</span><span>' + money(o.run) +
      '</span><span>稼働 ' + o.live + '</span><span id="' + p + 'c"></span><span id="' + p + 'k"></span>',
      { w: 660, h: 26, cls: 'ap4-tr ' + o.tn + ' hidden', style: 'grid-template-columns:' + BB_COLS + ';' });
  };
  var bbTag = function (t) { return '<span class="ap4-tag ' + t[1] + '">' + t[0] + '</span>'; };
  var bbLine = function (a, k) {
    a.draw('ap4-bb-l' + k);
    a.show('ap4-bb-d' + k + ' ap4-bb-dl' + k + ' ap4-bb-lg' + k);
  };

  S.push({
    level: 'pro', id: 'build-vs-buy-roi', title: '自社開発か購入か、そして ROI', pillar: '戦略', file: 'roi.py',
    tag: '<b>自社開発</b>、<b>購入</b>、<b>ファインチューニング</b>をコスト、価値実現までの時間、コントロール、リスクで比較し、3 年間の <b>ROI</b> と<b>投資回収</b>を計算します。',
    code: [
      'import math',
      '',
      '# LogiCo: automate invoice data entry',
      'BENEFIT = 250_000  # $ saved per year once live',
      '',
      'options = {  # upfront $, run $/yr, live month',
      '    "build":     (300_000,  60_000, 9),',
      '    "buy":       ( 20_000, 120_000, 1),',
      '    "fine-tune": (120_000,  60_000, 4),',
      '}',
      '# control: build > fine-tune > buy',
      '# risk: build high, buy = vendor lock-in',
      '',
      'def three_years(up, run, live_at, months=36):',
      '    live = months - live_at    # in production',
      '    benefit = BENEFIT * live / 12',
      '    cost = up + run * live / 12',
      '    roi = (benefit - cost) / cost',
      '    net = (BENEFIT - run) / 12  # per live month',
      '    payback = live_at + math.ceil(up / net)',
      '    return roi, payback',
      '',
      'for name, opt in options.items():',
      '    print(name, three_years(*opt))',
      '# build 29%/m28 buy 97%/m3 fine-tune 138%/m12'
    ].join('\n'),
    html: svg(
      wire('ap4-bb-ax', 'M' + BB_X0 + ',' + (BB_YT - 6) + ' L' + BB_X0 + ',' + (BB_YB + 4), 'ap4-axis', false) +
      wire('ap4-bb-zero', 'M' + BB_X0 + ',' + bbY(0) + ' L' + BB_X1 + ',' + bbY(0), 'ap4-axis ap4-zero', false) +
      BB.map(function (o, k) { return wire('ap4-bb-l' + k, bbPath(o), 'ap4-ln ' + o.tn, false); }).join('')
    ) +
      I('ap4-bb-hd', 30, 12, '<span>選択肢</span><span>初期費用</span><span>運用費 / 年</span><span>稼働開始</span><span>コントロール</span><span>リスク</span>',
        { w: 660, h: 22, cls: 'ap4-th hidden', style: 'grid-template-columns:' + BB_COLS + ';' }) +
      range(BB.length).map(bbRow).join('') +
      I('ap4-bb-ben', 30, 138, '稼働後の価値：<b>' + money(BB_BEN) + ' / 年</b>', { cls: 'chip amber hidden' }) +
      I('ap4-bb-ch', 30, 176, '<span class="region-l">累積の正味キャッシュ · 36 か月</span>', { w: 510, h: 210, cls: 'region hidden' }) +
      BB.map(function (o, k) {
        return I('ap4-bb-lg' + k, [330, 392, 446][k], 182, '<i></i>' + o.s, { cls: 'ap4-lg ' + o.tn + ' hidden' });
      }).join('') +
      I('ap4-bb-yh', 34, bbY(BB_HI) - 7, '+$400k', { w: 52, cls: 'ap4-ax hidden' }) +
      I('ap4-bb-y0', 34, bbY(0) - 7, '$0', { w: 52, cls: 'ap4-ax hidden' }) +
      I('ap4-bb-yl', 34, bbY(BB_LO) - 7, '−$300k', { w: 52, cls: 'ap4-ax hidden' }) +
      [0, 12, 24, 36].map(function (m, k) {
        return I('ap4-bb-x' + k, bbX(m) - 20, BB_YB + 10, 'm' + m, { w: 40, cls: 'ap4-ax ap4-axc hidden' });
      }).join('') +
      BB.map(function (o, k) {
        var x = bbX(o.payback), y = bbY(o.cum[o.payback]);
        return I('ap4-bb-d' + k, x - 6, y - 6, '', { w: 12, h: 12, cls: 'ap4-dot ' + o.tn + ' hidden' }) +
          I('ap4-bb-dl' + k, x - 22, y - 30, 'm' + o.payback, { w: 44, cls: 'ap4-dl ' + o.tn + ' hidden' });
      }).join('') +
      I('ap4-bb-roi', 556, 176, '<div class="hd">3 年間の ROI · 投資回収</div>' +
        '<div class="ap4-eq">(便益 − コスト) / コスト</div>' +
        BB.map(function (o, k) {
          return '<div class="field"><i>' + o.s + '</i><b id="ap4-bb-v' + k + '">–</b></div>';
        }).join(''), { w: 214, cls: 'card purple hidden' }) +
      I('ap4-bb-dec', 400, 130, '今すぐ必要 → <b>購入</b>。3 年間の価値が最大 → <b>ファインチューニング</b>。<b>自社開発</b>は AI が自社の強みである場合だけ。',
        { w: 370, cls: 'ap4-note green hidden' }) +
      moral('ap4-bb-moral', 398, 'コストだけでなく、価値実現までの時間も値付けする'),
    steps: [
      { line: [2, 3], say: 'LogiCo では、スタッフが請求書データを手入力しています。自動化の価値は <b>' + money(BB_BEN) + ' / 年</b>です。ただし、それは稼働を開始した日からです。', run: function (a) {
        a.show('ap4-bb-ben ap4-bb-hd');
      }, wait: 2600 },
      { line: [5, 6, 7, 8, 9], say: '選択肢は 3 つです。社内で<b>自社開発</b>する、SaaS / API 製品を<b>購入</b>する、オープンモデルを<b>ファインチューニング</b>する。それぞれに初期費用、運用コスト、稼働開始日があります。', run: function (a) {
        a.show(ids('ap4-bb-r', BB.length));
      }, wait: 3000 },
      { line: [10, 11], say: 'お金がすべてではありません。自社開発は最も<b>コントロール</b>しやすい反面、納期の<b>リスク</b>も最大です。購入は安全ですが、ベンダーに縛られます。', run: function (a) {
        BB.forEach(function (o, k) { a.set('ap4-bb-r' + k + 'c', bbTag(o.ctl)); a.set('ap4-bb-r' + k + 'k', bbTag(o.risk)); });
      }, wait: 3000 },
      { line: [13, 14, 15, 16], say: 'キャッシュをモデル化します。0 か月目に初期費用を払い、その後は稼働中の毎月、便益 − 運用コストを得ます。<b>自社開発</b>は ' + kusd(-BB[0].up) +
        ' のまま ' + BB[0].live + ' か月間、何も生み出しません。', run: function (a) {
        a.show('ap4-bb-ch ap4-bb-yh ap4-bb-y0 ap4-bb-yl');
        a.show(ids('ap4-bb-x', 4));
        a.draw('ap4-bb-ax ap4-bb-zero');
        a.later(400, function () { bbLine(a, 0); });
      }, wait: 3200 },
      { line: [7, 18, 19], say: '<b>購入</b>は ' + BB[1].live + ' か月目に稼働し、<b>第 ' + BB[1].payback + '</b> か月目までに回収しますが、料金が高いため線の上昇は緩やかです。', run: function (a) {
        bbLine(a, 1);
      }, wait: 2800 },
      { line: [8, 18, 19], say: '<b>ファインチューニング</b>は <b>第 ' + BB[2].payback + '</b> か月目に回収し、その後は急速に伸びます。自社開発が回収するのは <b>第 ' + BB[0].payback + '</b>。', run: function (a) {
        bbLine(a, 2);
      }, wait: 2800 },
      { line: [15, 16, 17, 20], say: '3 年間の <b>ROI</b> = (便益 − コスト) ÷ コスト。自社開発 <b>' + bbRoi(BB[0]) + '</b>、購入 <b>' + bbRoi(BB[1]) + '</b>、ファインチューニング <b>' + bbRoi(BB[2]) + '</b>。', run: function (a) {
        a.show('ap4-bb-roi');
        BB.forEach(function (o, k) { a.set('ap4-bb-v' + k, bbRoi(o) + ' · m' + o.payback); });
      }, wait: 3000 },
      { line: [22, 23, 24], say: '目的によって勝者は異なります。スピードなら<b>購入</b>、3 年間の価値なら<b>ファインチューニング</b>。自社開発は AI <b>そのもの</b>が製品である場合だけです。', run: function (a) {
        a.show('ap4-bb-dec');
        a.add('ap4-bb-r2', 'glow');
      }, wait: 3200 },
      { line: 19, say: '安くても稼働が 1 年遅れる選択肢は、高くても今すぐ使える選択肢に負けることがあります。', run: function (a) {
        a.show('ap4-bb-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. An AI product, end to end ======================= */
  var CS_STORES = 200, CS_SALES = 4000000;       /* fresh-food sales per store per year */
  var CS_PILOT = { before: 6.0, after: 4.8 }, CS_CTRL = { before: 6.0, after: 6.0 };
  var CS_EFFECT = (CS_PILOT.before - CS_PILOT.after) - (CS_CTRL.before - CS_CTRL.after);   /* points of sales */
  var CS_VALUE = CS_STORES * CS_SALES * CS_EFFECT / 100;
  var CS_ACC = [35, 82];                         /* % of suggestions accepted, week 1 and week 8 */
  var CS_MAPE = [12, 11, 12, 13, 12, 16, 19, 12];/* weekly forecast error %, week 8 after retraining */
  var CS_THR = 15, CS_MAX = 25;
  var CS_ALERT = CS_MAPE.slice(0, 7).map(function (v, i) { return v > CS_THR ? i + 1 : 0; }).filter(Boolean);
  var CS_WAVES = [5, 40, 200];
  var CS_KPI = { waste: CS_PILOT.after, stockBefore: 2.3, stockAfter: 2.0, override: 100 - CS_ACC[1] };
  if (CS_EFFECT.toFixed(1) !== '1.2' || Math.round(CS_VALUE) !== 9600000 || CS_ALERT.join() !== '6,7' || CS_KPI.override !== 18 ||
    CS_MAPE[7] > CS_THR || CS_WAVES[2] !== CS_STORES) throw new Error('ai-case-study: data');
  var csM = function (v) { return '$' + (v / 1e6).toFixed(1) + 'M'; };

  var CS_PH = ['1 · パイロット', '2 · 本番運用', '3 · 監視', '4 · 拡大'];
  var csPhases = ids('ap4-cs-ph', 4);
  var csPhase = function (a, k) {
    csPhases.forEach(function (id, i) {
      a.rm(id, 'glow');
      tone(a, id, i < k ? 'green' : i === k ? 'amber' : 'gray');
      if (i === k) a.add(id, 'glow');
    });
  };
  /* pilot bars */
  var CS_BARS = [['パイロット · 導入前', CS_PILOT.before, 'gray'], ['パイロット · AI 導入後', CS_PILOT.after, 'green'],
    ['対照群 · 導入前', CS_CTRL.before, 'gray'], ['対照群 · 導入後', CS_CTRL.after, 'gray']];
  var csBarRow = function (k) {
    var b = CS_BARS[k];
    return I('ap4-cs-pb' + k, 44, 136 + k * 38, '<span class="ap4-bl">' + b[0] + '</span><span class="ap4-bar"><i id="ap4-cs-pb' + k + 'b"></i></span>' +
      '<b class="ap4-bv">' + b[1].toFixed(1) + '%</b>', { w: 442, h: 30, cls: 'ap4-prow ' + b[2] + ' hidden' });
  };
  /* production pipeline */
  var CS_SRC = ['POS 売上', 'weather', 'promotions'];
  var CS_NODE_Y = 150;
  /* monitoring chart: bars from y 290 up, 140 px = 25% */
  var CS_MB = 288, CS_MH = 130;
  var csMx = function (i) { return 56 + i * 48; };
  var csMh = function (v) { return Math.round(CS_MH * v / CS_MAX); };
  var CS_P = {
    pilot: ['ap4-cs-pil', 'ap4-cs-pnote'].concat(ids('ap4-cs-pb', 4)),
    prod: ['ap4-cs-n0', 'ap4-cs-n1', 'ap4-cs-n2', 'ap4-cs-mgr', 'ap4-cs-fbl', 'ap4-cs-a0', 'ap4-cs-a1', 'ap4-cs-cm'].concat(ids('ap4-cs-s', 3)),
    prodW: ['ap4-cs-w0', 'ap4-cs-w1', 'ap4-cs-w2', 'ap4-cs-w3', 'ap4-cs-w4', 'ap4-cs-w5', 'ap4-cs-fb'],
    mon: ['ap4-cs-mch', 'ap4-cs-thr', 'ap4-cs-mal', 'ap4-cs-k0', 'ap4-cs-k1', 'ap4-cs-k2'].concat(ids('ap4-cs-m', 8), ids('ap4-cs-mv', 8), ids('ap4-cs-mw', 8)),
    scale: ['ap4-cs-val', 'ap4-cs-why'].concat(ids('ap4-cs-wv', 3))
  };
  var csOnly = function (a, keep) {
    Object.keys(CS_P).forEach(function (k) {
      if (keep.indexOf(k) !== -1) return;
      if (k === 'prodW') a.rm(CS_P[k], 'drawn'); else a.hide(CS_P[k]);
    });
  };
  var csMape = function (a, n) {
    range(8).forEach(function (i) {
      var on = i < n;
      a.css('ap4-cs-m' + i + 'b', 'height', on ? csMh(CS_MAPE[i]) + 'px' : '0px');
      if (on) a.show(['ap4-cs-mv' + i]); else a.hide(['ap4-cs-mv' + i]);
      tone(a, 'ap4-cs-m' + i, CS_MAPE[i] > CS_THR ? 'red' : i === 7 ? 'green' : 'blue');
    });
  };
  var csKpi = function (id, y, label, val, note, tn) {
    return I(id, 520, y, '<span class="ap4-kl">' + label + '</span><b class="ap4-kv">' + val + '</b><small>' + note + '</small>',
      { w: 250, h: 64, cls: 'ap4-tile ' + tn + ' hidden' });
  };

  S.push({
    level: 'pro', id: 'ai-case-study', title: 'AI プロダクトを最初から最後まで', pillar: 'ケーススタディ', file: 'freshcart.py',
    tag: 'FreshCart の食品廃棄削減 AI を、<b>パイロット</b>から<b>本番運用</b>、<b>監視</b>、<b>拡大</b>まで追いかけます。そして、それを取り巻く人々がモデルと同じくらい重要だった理由を見ていきます。',
    code: [
      '# FreshCart: AI orders to cut food waste',
      '# 1. Pilot: 5 stores, 8 weeks, vs 5 similar',
      'pilot   = {"before": 6.0, "after": 4.8}',
      'control = {"before": 6.0, "after": 6.0}',
      '',
      '# 2. Production: pipeline -> model -> workflow',
      'def nightly(store):',
      '    feats = features(sales, weather, promos)',
      '    forecast = model.predict(feats)  # per item',
      '    suggest = forecast - stock_on_hand(store)',
      '    final = manager_review(suggest)  # human',
      '    save_overrides(suggest, final)   # feedback',
      '',
      '# 3. Monitoring: drift + business KPIs, weekly',
      'def weekly_check(stores):',
      '    if mape(stores) > 0.15:          # alert',
      '        retrain(model, last_weeks=12)',
      '    report(waste, stockouts, override_rate)',
      '',
      '# 4. Scale in waves; move on only if KPIs hold',
      'for n in [5, 40, 200]:',
      '    roll_out(n); hold_kpis(weeks=4)',
      '',
      'value = 200 * 4_000_000 * 1.2 / 100  # $/yr'
    ].join('\n'),
    html: svg(
      range(3).map(function (k) {
        return wire('ap4-cs-ph-w' + k, 'M' + (178 + k * 166) + ',30 L' + (194 + k * 166) + ',30', '', true);
      }).join('') +
      range(3).map(function (k) {
        return wire('ap4-cs-w' + k, 'M150,' + (122 + k * 46) + ' L196,' + (CS_NODE_Y + 25), '', true);
      }).join('') +
      wire('ap4-cs-w3', 'M326,' + (CS_NODE_Y + 25) + ' L366,' + (CS_NODE_Y + 25), '', true) +
      wire('ap4-cs-w4', 'M496,' + (CS_NODE_Y + 25) + ' L546,' + (CS_NODE_Y + 25), '', true) +
      wire('ap4-cs-w5', 'M660,' + (CS_NODE_Y + 52) + ' L660,' + 240, '', true) +
      wire('ap4-cs-fb', 'M548,268 L431,268 L431,' + (CS_NODE_Y + 54), 'ap4-fb', true)
    ) +
      CS_PH.map(function (t, k) {
        return I('ap4-cs-ph' + k, 30 + k * 166, 12, t, { w: 148, h: 36, cls: 'ap4-phase gray hidden' });
      }).join('') +
      I('ap4-cs-goal', 30, 60, 'FreshCart · ' + CS_STORES + ' 店舗 · 生鮮食品の <b>' + CS_PILOT.before.toFixed(1) + '%</b> を廃棄 · 目標：廃棄を減らし、棚は満たす',
        { cls: 'chip red hidden' }) +
      /* pilot */
      I('ap4-cs-pil', 30, 100, '<span class="region-l">廃棄率（売上比 %） · 8 週間</span>', { w: 470, h: 190, cls: 'region hidden' }) +
      range(4).map(csBarRow).join('') +
      I('ap4-cs-pnote', 520, 100, '<b>パイロット店舗：−' + (CS_PILOT.before - CS_PILOT.after).toFixed(1) + ' pp。</b>似た対照店舗：変化なし。つまり、減少は季節ではなく AI によるものです。<br><br>効果：売上の <b>' +
        CS_EFFECT.toFixed(1) + ' ポイント</b>。', { w: 250, cls: 'ap4-note green hidden' }) +
      /* production */
      CS_SRC.map(function (t, k) { return I('ap4-cs-s' + k, 30, 106 + k * 46, t, { w: 120, h: 32, cls: 'ap4-node blue hidden' }); }).join('') +
      I('ap4-cs-n0', 200, CS_NODE_Y, '<b>特徴量</b><small>毎晩作成</small>', { w: 126, h: 50, cls: 'ap4-node purple hidden' }) +
      I('ap4-cs-n1', 370, CS_NODE_Y, '<b>予測モデル</b><small>商品ごとの数量</small>', { w: 126, h: 50, cls: 'ap4-node amber hidden' }) +
      I('ap4-cs-n2', 550, CS_NODE_Y, '<b>発注画面</b><small>理由付きの発注提案</small>', { w: 220, h: 50, cls: 'ap4-node green hidden' }) +
      I('ap4-cs-mgr', 550, 244, '<b>店長</b><small>各行を採用または修正</small>', { w: 220, h: 48, cls: 'ap4-node gray hidden' }) +
      I('ap4-cs-fbl', 200, 276, '修正が学習データになる ↻', { w: 226, cls: 'label ap4-right hidden' }) +
      I('ap4-cs-a0', 30, 314, '<span class="ap4-bl">1 週目 · 採用率</span><span class="ap4-bar"><i id="ap4-cs-a0b"></i></span><b class="ap4-bv">' + CS_ACC[0] + '%</b>',
        { w: 470, h: 30, cls: 'ap4-prow red hidden' }) +
      I('ap4-cs-a1', 30, 352, '<span class="ap4-bl">8 週目 · 採用率</span><span class="ap4-bar"><i id="ap4-cs-a1b"></i></span><b class="ap4-bv">' + CS_ACC[1] + '%</b>',
        { w: 470, h: 30, cls: 'ap4-prow green hidden' }) +
      I('ap4-cs-cm', 520, 310, '<b>チェンジマネジメント：</b>2 時間の研修、各数値の横に理由（「雨 + 販促」）を表示、最終判断は店長が行う。',
        { w: 250, cls: 'ap4-note purple hidden' }) +
      /* monitoring */
      I('ap4-cs-mch', 30, 100, '<span class="region-l">週ごとの予測誤差（MAPE）</span>', { w: 470, h: 236, cls: 'region hidden' }) +
      I('ap4-cs-thr', 46, CS_MB - csMh(CS_THR), '<span>アラート ' + CS_THR + '%</span>', { w: 440, h: 0, cls: 'ap4-thr hidden' }) +
      CS_MAPE.map(function (v, i) {
        return I('ap4-cs-m' + i, csMx(i), CS_MB - CS_MH, '<i id="ap4-cs-m' + i + 'b"></i>', { w: 34, h: CS_MH, cls: 'ap4-col blue hidden' }) +
          I('ap4-cs-mv' + i, csMx(i) - 8, CS_MB + 21, v + '%', { w: 50, cls: 'ap4-ax ap4-axc hidden' }) +
          I('ap4-cs-mw' + i, csMx(i) - 8, CS_MB + 6, 'w' + (i + 1), { w: 50, cls: 'ap4-ax ap4-axc hidden' });
      }).join('') +
      I('ap4-cs-mal', 30, 346, '第 ' + CS_ALERT.join(AND_J) + '週：夏の新商品と熱波で、データが<b>ドリフト</b>しました。誤差が ' + CS_THR + '% を超過 → アラート → 再学習。',
        { w: 470, cls: 'ap4-note red hidden' }) +
      csKpi('ap4-cs-k0', 100, 'waste', CS_KPI.waste.toFixed(1) + '%', '以前 ' + CS_PILOT.before.toFixed(1) + '% · 目標達成', 'green') +
      csKpi('ap4-cs-k1', 174, '欠品', CS_KPI.stockAfter.toFixed(1) + '%', '以前 ' + CS_KPI.stockBefore.toFixed(1) + '% · ガードレール維持', 'green') +
      csKpi('ap4-cs-k2', 248, '修正率', CS_KPI.override + '%', '店長は今も修正する。それで問題ない', 'amber') +
      /* scale */
      CS_WAVES.map(function (n, k) {
        return I('ap4-cs-wv' + k, 30, 108 + k * 44, '<span class="ap4-bl">展開 ' + (k + 1) + ' · ' + n + ' 店舗</span><span class="ap4-bar"><i id="ap4-cs-wv' + k + 'b"></i></span>' +
          '<b class="ap4-bv">KPI 維持 ✓</b>', { w: 470, h: 34, cls: 'ap4-prow blue hidden' });
      }).join('') +
      I('ap4-cs-val', 520, 100, '<div class="hd">' + CS_STORES + ' 店舗での価値</div>' +
        '<div class="ap4-eq">' + CS_STORES + ' × 売上 $4M × ' + CS_EFFECT.toFixed(1) + '%</div>' +
        '<div class="ap4-big">' + csM(CS_VALUE) + ' <small>/ 年</small></div>', { w: 250, cls: 'card green hidden' }) +
      I('ap4-cs-why', 30, 252, '<div class="hd">うまくいった理由</div><ul class="ap4-ul">' +
        '<li>拡大前に対照群で効果を証明した</li>' +
        '<li>店長が普段使う発注画面に組み込んだ</li>' +
        '<li>ヒューマンインザループ：最終判断は店長が持つ</li>' +
        '<li>ドリフトアラート、再学習、KPI ガードレール</li></ul>', { w: 740, cls: 'card purple hidden' }) +
      moral('ap4-cs-moral', 398, 'モデルが価値を生むのは、人が信頼するワークフローの中だけ'),
    steps: [
      { line: 0, say: '食品スーパーチェーンの FreshCart は、生鮮食品の <b>' + CS_PILOT.before.toFixed(1) + '%</b> を廃棄しています。店長は勘で発注しています。計画は 4 つのフェーズで進めます。', run: function (a) {
        a.show(csPhases); a.show('ap4-cs-goal');
        a.draw(ids('ap4-cs-ph-w', 3));
        csPhase(a, -1);
      }, wait: 2800 },
      { line: [1, 2, 3], say: '<b>パイロット</b>：5 店舗が 8 週間 AI の発注提案を受け、似た 5 店舗は受けません。廃棄率はパイロットで ' + CS_PILOT.before.toFixed(1) + '% → <b>' +
        CS_PILOT.after.toFixed(1) + '%</b> に下がり、対照群では横ばいです。', run: function (a) {
        csOnly(a, ['pilot']); csPhase(a, 0);
        a.show(CS_P.pilot);
        a.later(300, function () { CS_BARS.forEach(function (b, k) { a.css('ap4-cs-pb' + k + 'b', 'width', w100(b[1] / 8)); }); });
      }, wait: 3200 },
      { line: [5, 6, 7, 8, 9], say: '<b>本番運用</b>：毎晩、パイプラインが売上、天気、販促を結合して特徴量を作ります。モデルが商品ごとに予測し、発注画面に提案を表示します。', run: function (a) {
        csOnly(a, ['prod', 'prodW']); csPhase(a, 1);
        a.hide('ap4-cs-mgr ap4-cs-fbl ap4-cs-a0 ap4-cs-a1 ap4-cs-cm'); a.rm('ap4-cs-w5 ap4-cs-fb', 'drawn');
        a.show(ids('ap4-cs-s', 3)); a.show('ap4-cs-n0 ap4-cs-n1 ap4-cs-n2');
        a.draw('ap4-cs-w0 ap4-cs-w1 ap4-cs-w2 ap4-cs-w3 ap4-cs-w4');
      }, wait: 3200 },
      { line: [10, 11], say: '<b>ヒューマンインザループ</b>：店長は各行を採用するか修正します。修正はすべて保存され、次のモデルの学習データになります。', run: function (a) {
        a.show('ap4-cs-mgr ap4-cs-fbl');
        a.draw('ap4-cs-w5');
        a.later(400, function () { a.draw('ap4-cs-fb'); });
      }, wait: 3000 },
      { line: 10, say: '1 週目、店長が採用した提案は <b>' + CS_ACC[0] + '%</b> だけでした。研修と、各数値に見える形で理由を示したことで、8 週目には <b>' + CS_ACC[1] + '%</b> まで上がりました。', run: function (a) {
        a.show('ap4-cs-a0 ap4-cs-a1 ap4-cs-cm');
        a.later(300, function () { a.css('ap4-cs-a0b', 'width', CS_ACC[0] + '%'); a.css('ap4-cs-a1b', 'width', CS_ACC[1] + '%'); });
      }, wait: 3200 },
      { line: [13, 14, 15], say: '<b>監視</b>：予測誤差を毎週追跡します。第 ' + CS_ALERT.join(AND_J) + ' 週に、新しい商品群と熱波で誤差が <b>' + CS_THR + '%</b> を超えました。データドリフトです。', run: function (a) {
        csOnly(a, ['mon']); csPhase(a, 2);
        a.hide('ap4-cs-k0 ap4-cs-k1 ap4-cs-k2');
        a.show(['ap4-cs-mch', 'ap4-cs-thr', 'ap4-cs-mal'].concat(ids('ap4-cs-m', 8), ids('ap4-cs-mw', 8)));
        csMape(a, 7);
      }, wait: 3200 },
      { line: [16, 17], say: '直近 12 週間のデータで再学習すると、誤差は <b>' + CS_MAPE[7] + '%</b> に戻ります。重要な KPI は、廃棄率 <b>' + CS_KPI.waste.toFixed(1) +
        '%</b>、欠品は増えず、上書き率 <b>' + CS_KPI.override + '%</b>。', run: function (a) {
        csMape(a, 8);
        a.show('ap4-cs-k0 ap4-cs-k1 ap4-cs-k2');
      }, wait: 3400 },
      { line: [19, 20, 21], say: '<b>拡大</b>は段階的に、5 → 40 → 200 店舗と進めます。各段階で 4 週間 KPI を維持できてから、次の段階に移ります。', run: function (a) {
        csOnly(a, ['scale']); csPhase(a, 3);
        a.hide('ap4-cs-val ap4-cs-why');
        CS_WAVES.forEach(function (n, k) {
          a.show('ap4-cs-wv' + k);
          a.later(350 * k, function () { a.css('ap4-cs-wv' + k + 'b', 'width', w100(n / CS_STORES)); });
        });
      }, wait: 3200 },
      { line: 23, say: '全 ' + CS_STORES + ' 店舗で廃棄が ' + CS_EFFECT.toFixed(1) + ' ポイント減ると（各店の生鮮売上 $4M に対して）、その価値は <b>' + csM(CS_VALUE) + ' / 年</b>です。', run: function (a) {
        a.show('ap4-cs-val ap4-cs-why');
        csPhase(a, 4);
      }, wait: 3400 },
      { line: [10, 11], say: 'モデルは簡単な部分でした。利益につながったのは、信頼、ワークフロー、そして監視のおかげです。', run: function (a) {
        a.show('ap4-cs-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ab-testing': {
      facts: [
        ['リフト', '<code>(rate_B − rate_A) / rate_A</code>。ポイント単位の絶対差も報告する'],
        ['z-test', '<code>z = (p_B − p_A) / √(p(1−p)(1/n_A + 1/n_B))</code>（p はプールした率）'],
        ['p-value', 'B が実際には優れていない場合に、少なくともこれほど大きな差が出る確率。通常は 0.05 未満が基準'],
        ['サンプルサイズ', '有意水準 5%、検出力 80% なら 1 グループあたり約 <code>16 · p(1−p) / δ²</code>'],
        ['ガードレール指標', '悪化してはいけないもの：返金、ページ速度、苦情、配信停止']
      ],
      pitfalls: [
        '<b>途中のぞき見（peeking）</b>：毎日確認して p &lt; 0.05 になった瞬間に止めると、偽の勝利がはるかに起きやすくなります。サンプルサイズを先に決めましょう。',
        '偶然以外の基準で分ける（新規ユーザーと既存ユーザー、先に 1 か国だけなど）。テスト開始前からグループに差があります。',
        'オフラインの精度を喜ぶ。先月のデータで AUC が上がっても、売上が増えるとは限りません。',
        '10 個の指標をテストして「勝った」ものだけを報告する。主要指標は事前に決めましょう。'
      ],
      uses: [
        'EC サイトの新しいレコメンド、ランキング、検索モデル。',
        '価格、不正検知ルール、与信枠の変更を、金額と損失で測定。',
        'アプリの AI 機能（スマートリプライ、要約）を、継続率とタスク完了率で測定。'
      ],
      interview: [
        { q: 'オフライン精度の高いモデルが A/B テストで失敗することがあるのはなぜですか？', a: 'テストセットは過去のデータで、指標は代理指標にすぎません。ユーザーは目にしたものに反応し、フィードバックループが生じることもあり、レイテンシが悪影響を与えることもあります。ビジネス指標（注文数、売上）は精度と連動して動くとは限りません。' },
        { q: '統計的検出力とは何で、なぜサンプルサイズを先に計画するのですか？', a: '検出力とは、ある大きさの本当の効果を検出できる確率です。サンプルサイズを先に計画すれば、効果を確認するのに十分なデータが得られ、たまたま良い結果が続いたところでテストを早く打ち切ることを防げます。' },
        { q: 'ガードレール指標とは何ですか？', a: '主要指標を最適化する間に悪化してはいけない指標です。たとえば返品、レイテンシ、苦情などです。コンバージョンが改善しても返金が急増していれば、勝ちではありません。' }
      ]
    },

    'build-vs-buy-roi': {
      facts: [
        ['ROI', '一定期間（多くは 3 年）での <code>(total benefit − total cost) / total cost</code>'],
        ['投資回収期間', '累積の正味キャッシュが初めてプラスになる月'],
        ['価値実現までの時間', '便益が発生するまでの月数。1 か月遅れるごとに便益を失う'],
        ['総保有コスト（TCO）', '初期構築費 + ライセンスまたは API 料金 + インフラ + 運用・監視・再学習の人員'],
        ['NPV（正味現在価値）', '将来のキャッシュを割り引く（例：年 8～10%）、より厳密な指標']
      ],
      pitfalls: [
        '初期費用だけを比べ、運用コスト、監視、再学習を無視する。',
        '便益が初日から発生すると想定する。実際には稼働開始から始まり、定着とともに増えていきます。',
        'ベンダーリスクを忘れる：値上げ、ロックイン、データの社外流出。',
        'ベンダーがすでにうまく提供している汎用機能（OCR、翻訳）を自社開発する。'
      ],
      uses: [
        'SaaS のドキュメント AI 製品と社内モデルのどちらを選ぶか。',
        'AI プロジェクトのビジネスケースと予算申請。',
        '処理量の増加に伴い、有料 API からファインチューニングしたオープンモデルへ移行する時期の判断。'
      ],
      interview: [
        { q: '購入ではなく自社開発を選ぶのはどんなときですか？', a: 'AI が中核的な差別化要因であるとき、データが独自で機密性が高いとき、処理量が多く API 料金が大半を占めるとき、または要件を満たすベンダーがいないときです。それ以外は、まず購入して早く学びましょう。' },
        { q: '安い選択肢の方が ROI が悪くなることがあるのはなぜですか？', a: '便益は稼働開始から始まるからです。安くても提供までに 1 年かかる選択肢は 1 年分の便益を失い、それが節約分を上回ることがあります。' },
        { q: 'AI システムのコストには何が含まれますか？', a: '構築費またはライセンス費、API または計算リソースの料金、データのラベル付け、システム統合、監視、再学習、サポート人員、そして誤りによるコストです。' }
      ]
    },

    'ai-case-study': {
      facts: [
        ['パイロットの設計', '少数のユーザーまたは拠点に、条件をそろえた対照群と 1 つの主要 KPI を設定'],
        ['本番パイプライン', 'データ取り込み → 特徴量 → モデル → 既存ワークフローへの統合'],
        ['データドリフト', '入力の変化（新商品、季節、行動）で精度が落ちる。毎週の誤差と入力のチェックで検知する'],
        ['ヒューマンインザループ', '人が AI の出力を承認または修正し、その修正がラベル付きの学習データになる'],
        ['定着度の KPI', '採用率や上書き率で、人がシステムを信頼し使っているかがわかる']
      ],
      pitfalls: [
        'データパイプラインやシステム統合を誰も計画しておらず、素晴らしいパイロットが本番に至らない。',
        'AI の出力を、わざわざ開く必要がある別ツールに表示する。定着は進みません。',
        'モデルの精度だけを監視し、ビジネス KPI とガードレールを監視しない。',
        '全体に一度に展開し、1 つの問題がすべての店舗やユーザーに影響する。'
      ],
      uses: [
        '小売の需要予測と自動補充。',
        '保険の請求トリアージ。AI の判断を査定担当者が承認。',
        '予知保全。作業指示の前にエンジニアがアラートを確認。'
      ],
      interview: [
        { q: '多くの AI パイロットが本番に至らないのはなぜですか？', a: '明確なビジネス KPI、データパイプライン、オーナーがなく、日常業務に組み込まれていないからです。パイロットはアイデアを証明するものですが、本番運用にはエンジニアリング、監視、チェンジマネジメントが必要です。' },
        { q: '本番環境のモデルをどう監視しますか？', a: '入力のドリフトと予測誤差に加え、ビジネス KPI とガードレールを追跡します。アラートのしきい値を設定し、再学習とロールバックの計画を用意します。' },
        { q: 'AI プロダクトにとってチェンジマネジメントとは何を意味しますか？', a: '人々が使いこなせるよう支援することです。研修、出力の説明、上書きの許可、フィードバックの収集、定着度の測定などです。単にモデルをリリースすることではありません。' }
      ]
    }
  });
})();
