/* Strategy & Business Models track: Real-world lessons (level 'pro'):
 * a one-page strategy for a ryokan group, entering the Japan market, and a price-increase decision.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of the notes in `code`.
 * Steps build on each other; a jump replays every earlier step with transitions off.
 * Every number on stage comes from the data at the top of each lesson and is checked (throws on drift).
 * People, companies and figures are fictional examples. Laws are named for orientation only: check the
 * official source. Every class and id starts with stm4- (CSS: realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];

  /* ======================= 11. A Strategy on One Page ======================= */
  var INNS = 5, ROOMS_EACH = 40, WD = 38, WE = 92, TARGET = 55, NIGHTS = 52 * 5, RATE = 15000;
  var ROOMS = INNS * ROOMS_EACH, EXTRA = ROOMS * (TARGET - WD) / 100, RN = EXTRA * NIGHTS, PRIZE = RN * RATE;
  if (ROOMS !== 200 || EXTRA !== 34 || NIGHTS !== 260 || RN !== 8840 || PRIZE !== 132600000) throw new Error('strategy-kernel: data drifted');
  var OCC_H = 110;
  var occBar = function (id, x, pct, label, cls) {
    return I(id, x, 50, '<div class="stm4-ob"><i id="' + id + '-f" class="' + cls + '"></i></div><b id="' + id + '-v">' + pct + '%</b><span>' + label + '</span>', { w: 110, cls: 'stm4-occ hidden' });
  };
  S.push({
    level: 'pro', id: 'strategy-kernel', title: '1 枚の戦略', pillar: '顧客事例', file: 'one-page-strategy.md',
    tag: 'スローガンを、<b>診断</b>、<b>基本方針</b>、<b>互いにかみ合う行動</b>に置き換えます。',
    code: [
      '# 事例：Yuzuki Ryokan Group',
      '群馬の 5 軒の旅館、客室 200',
      '社長が来年の戦略を求める',
      '',
      '# 最初の草案（悪い戦略）',
      '- 「おもてなしで No. 1」：スローガン',
      '- 「売上 20% 増」：目標',
      '- 「DX を推進」：流行語で、選択がない',
      '',
      '# 良い戦略のカーネル',
      '- 診断：本当は何が起きているか？',
      '- 基本方針：全体としての取り組み方',
      '- 互いに支え合う一貫した行動',
      '',
      '# 成果の大きさ（例の数字）',
      '- 平日稼働率 38% → 55% = 1 泊あたり 34 室増',
      '- 34 × 平日 260 泊 = 8,840 室泊',
      '- × ¥15,000 = 年 ¥132.6M',
      '',
      '# 承認を得る（日本）',
      '- 根回し：まず主要な人と 1 人ずつ話す',
      '- すると正式な稟議がすんなり通る',
      '',
      '# 出典',
      '- カーネルの考え方：Richard Rumelt、',
      '  『Good Strategy Bad Strategy』（2011）'
    ].join('\n'),
    html:
      I('stm4-sk-msg', 20, 16, '<div class="hd">差出人：佐藤社長</div><div class="stm4-txt">「来年の戦略を書いてください。1 枚で。」</div>',
        { w: 360, cls: 'card blue hidden' }) +
      I('stm4-sk-draft', 20, 100, '<div class="hd">草案 1</div>' +
        '<div class="stm4-dl" id="stm4-sk-d0">おもてなしで No. 1<em class="hidden" id="stm4-sk-e0">スローガン</em></div>' +
        '<div class="stm4-dl" id="stm4-sk-d1">売上 20% 増<em class="hidden" id="stm4-sk-e1">目標</em></div>' +
        '<div class="stm4-dl" id="stm4-sk-d2">DX を推進<em class="hidden" id="stm4-sk-e2">流行語</em></div>', { w: 360, cls: 'card gray hidden' }) +
      I('stm4-sk-occ', 400, 16, '<div class="hd">客室稼働率</div>', { w: 380, h: 190, cls: 'card gray hidden' }) +
      occBar('stm4-sk-wd', 470, WD, '平日', 'stm4-red') +
      occBar('stm4-sk-we', 610, WE, '週末', 'stm4-green') +
      I('stm4-sk-k0', 20, 100, '<div class="hd">1 · 診断</div><div class="stm4-txt">週末は満室、平日の客室は空いている。問題は需要ではなく平日。</div>',
        { w: 360, cls: 'card purple hidden' }) +
      I('stm4-sk-k1', 20, 192, '<div class="hd">2 · 基本方針</div><div class="stm4-txt">平日に旅行できるお客様で平日を埋める。</div>',
        { w: 360, cls: 'card purple hidden' }) +
      I('stm4-sk-k2', 20, 268, '<div class="hd">3 · 一貫した行動</div>' +
        '<div class="stm4-txt stm4-li hidden" id="stm4-sk-a0">ワーケーションプラン：机、高速 Wi-Fi、3 泊</div>' +
        '<div class="stm4-txt stm4-li hidden" id="stm4-sk-a1">海外のお客様向けの英語の予約ページ</div>' +
        '<div class="stm4-txt stm4-li hidden" id="stm4-sk-a2">平日料金を 15% 下げ、スタッフの休みは平日に</div>', { w: 360, cls: 'card purple hidden' }) +
      I('stm4-sk-prize', 400, 216, '<div class="hd">成果の大きさ</div>' +
        '<div class="stm4-eq">200 室 ×（55% − 38%）= 1 泊 34 室</div><div class="stm4-eq">34 × 260 泊 = 8,840</div>' +
        '<div class="stm4-eq"><b>8,840 × ¥15,000 = ¥132.6M</b></div>', { w: 380, cls: 'card green hidden' }) +
      I('stm4-sk-nema', 400, 324, '<div class="hd">会議の前に</div><div class="stm4-txt">各旅館の支配人に根回しし、それから稟議へ</div>',
        { w: 380, cls: 'card amber hidden' }) +
      moral('stm4-sk-moral', '診断し、方針を選び、一貫して行動する：1 枚で'),
    steps: [
      { line: [0, 1, 2], say: 'あなたは群馬で 5 軒の旅館を営む <b>Yuzuki Ryokan Group</b> に助言しています。社長は来年の戦略を<b>1 枚で</b>求めています。', run: function (a) {
        a.show('stm4-sk-msg');
      }, wait: 3600 },
      { line: [4, 5, 6, 7], say: '支配人たちの最初の草案は<b>スローガンと目標</b>の一覧です。聞こえは良いのですが、何も選んでいません。これが悪い戦略です。', run: function (a) {
        a.show('stm4-sk-draft');
        [0, 1, 2].forEach(function (k) { a.later(400 * k, function () { a.add('stm4-sk-d' + k, 'stm4-bad'); a.show('stm4-sk-e' + k); }); });
      }, wait: 4000 },
      { line: [9, 10], say: 'まず<b>診断</b>から。データでは週末は 92% 埋まっていますが、平日はわずか 38% です。', run: function (a) {
        a.show('stm4-sk-occ stm4-sk-wd stm4-sk-we');
        a.css('stm4-sk-wd-f', 'height', (WD / 100 * OCC_H) + 'px'); a.css('stm4-sk-we-f', 'height', (WE / 100 * OCC_H) + 'px');
      }, wait: 3600 },
      { line: [10], say: 'つまり本当の問題は<b>平日</b>です。週末の広告を増やしても、すでに満室の部屋を取り合うだけです。', run: function (a) {
        a.hide('stm4-sk-draft'); a.show('stm4-sk-k0'); a.flash('stm4-sk-k0');
      }, wait: 3800 },
      { line: [11], say: '<b>基本方針</b>は取り組み方です。平日に旅行できるお客様で平日を埋めます。', run: function (a) {
        a.show('stm4-sk-k1'); a.flash('stm4-sk-k1');
      }, wait: 3400 },
      { line: [12], say: '<b>一貫した行動</b>はすべて同じ方向を向きます。ワーケーションプラン、海外のお客様向けの英語予約、平日の値下げです。', run: function (a) {
        a.show('stm4-sk-k2');
        [0, 1, 2].forEach(function (k) { a.later(350 * k, function () { a.show('stm4-sk-a' + k); }); });
      }, wait: 4200 },
      { line: [14, 15, 16, 17], say: '成果の大きさ：平日を 38% から 55% に上げると 8,840 室泊増え、¥15,000 なら年約 <b>¥132.6M</b> です。', run: function (a) {
        a.show('stm4-sk-prize'); a.css('stm4-sk-wd-f', 'height', (TARGET / 100 * OCC_H) + 'px'); a.set('stm4-sk-wd-v', TARGET + '%'); a.rm('stm4-sk-wd-f', 'stm4-red'); a.add('stm4-sk-wd-f', 'stm4-amber');
      }, wait: 4200 },
      { line: [19, 20, 21], say: '日本の会社では、まず支配人<b>一人ひとりと話します</b>（根回し）。すると正式な稟議で驚きが起きません。', run: function (a) {
        a.show('stm4-sk-nema');
      }, wait: 4000 },
      { line: [23, 24, 25], say: '<b>診断</b>し、方針を選び、一貫して行動する：1 枚で。', run: function (a) {
        a.show('stm4-sk-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 12. Entering the Japan Market ======================= */
  var CRIT = [['最初の顧客までのスピード', 30], ['大企業からの信頼', 30], ['製品とブランドの管理', 20], ['コストとリスク', 20]];
  var OPT = [['直接販売', '自社の営業チーム', [2, 2, 5, 2]], ['パートナー', 'SIer 経由で販売', [4, 4, 3, 4]], ['合弁会社', '現地パートナーとの新会社', [3, 5, 2, 2]]];
  var TOT = OPT.map(function (o) { return o[2].reduce(function (s, v, k) { return s + v * CRIT[k][1]; }, 0) / 100; });
  var WSUM = CRIT.reduce(function (s, c) { return s + c[1]; }, 0);
  if (WSUM !== 100 || TOT.map(function (t) { return t.toFixed(1); }).join() !== '2.6,3.8,3.2') throw new Error('japan-market-entry: data drifted');
  var tblHtml = '<table class="stm4-tbl"><tr><th>基準</th><th>ウェイト</th>' +
    OPT.map(function (o, k) { return '<th class="stm4-oh hidden" id="stm4-je-h' + k + '"><b>' + o[0] + '</b><small>' + o[1] + '</small></th>'; }).join('') + '</tr>' +
    CRIT.map(function (c, r) {
      return '<tr class="hidden" id="stm4-je-r' + r + '"><td>' + c[0] + '</td><td class="stm4-w">' + c[1] + '%</td>' +
        OPT.map(function (o, k) { return '<td class="stm4-sc"><span class="hidden" id="stm4-je-s' + r + k + '">' + o[2][r] + '</span></td>'; }).join('') + '</tr>';
    }).join('') +
    '<tr class="stm4-totr hidden" id="stm4-je-tr"><td>加重スコア</td><td></td>' +
    TOT.map(function (t, k) { return '<td class="stm4-sc"><b id="stm4-je-t' + k + '">' + t.toFixed(1) + '</b></td>'; }).join('') + '</tr></table>';
  var FLOW = ['パイロット（PoC）', '稟議の承認', '契約', '導入'];
  S.push({
    level: 'pro', id: 'japan-market-entry', title: '日本市場への参入', pillar: '日本市場', file: 'japan-entry.md',
    tag: 'ローカライズし、<b>購買プロセス</b>に備え、<b>重みづけした基準</b>で参入ルートを選びます。',
    code: [
      '# 事例：Ledgerly の日本進出',
      '経費精算ソフト、本国では強い',
      '目標：2 年で日本の顧客 50 社',
      '',
      '# まずローカライズ',
      '- 日本語の画面、サポート、契約書',
      '- 適格請求書等保存方式（2023 年 10 月から）',
      '- 記録を電子的に保存するルール',
      '- 多くの会社は 3 月に決算を迎える',
      '- 公式情報を確認する（国税庁）',
      '',
      '# 大企業の買い方',
      '- まずパイロット、次に稟議の承認',
      '- 承認者が複数：長いサイクルを見込む',
      '',
      '# 3 つの参入ルート、1〜5 で採点',
      '- 直接：自社の営業チーム',
      '- パートナー：システムインテグレーター経由で販売',
      '- 日本企業との合弁会社',
      '- パートナーの勝ち：3.8 対 3.2 対 2.6',
      '',
      '# 計画',
      '- 1 年目：SIer パートナー 1 社、導入事例となる顧客 3 社',
      '- 2 年目：2 社目のパートナー、自社のサクセスチーム'
    ].join('\n'),
    html:
      I('stm4-je-co', 20, 16, '<div class="hd">Ledgerly</div><div class="stm4-txt">海外発の経費精算ソフト</div><div class="stm4-goal">目標：2 年で 50 社</div>',
        { w: 250, cls: 'card blue hidden' }) +
      I('stm4-je-loc', 290, 16, '<span class="chip">日本語の画面とサポート</span> <span class="chip">インボイス制度（2023 年 10 月）</span> <span class="chip">電子保存のルール</span> <span class="chip">3 月決算が多い</span>',
        { w: 490, cls: 'stm4-chips hidden' }) +
      I('stm4-je-flow', 20, 118, FLOW.map(function (f, k) { return '<span class="stm4-fs" id="stm4-je-f' + k + '">' + f + '</span>'; }).join('<i class="stm4-arr">→</i>') +
        '<span class="stm4-fn">承認者が複数：長いサイクルを見込む</span>', { w: 760, cls: 'stm4-flow hidden' }) +
      I('stm4-je-plan', 20, 118, '<span class="stm4-ph">1 年目</span> SIer パートナー 1 社、導入事例 3 社 <span class="stm4-ph">2 年目</span> 2 社目のパートナー、自社のサクセスチーム',
        { w: 760, cls: 'stm4-plan hidden' }) +
      I('stm4-je-tbl', 20, 160, tblHtml, { w: 760, cls: 'stm4-tblw hidden' }) +
      I('stm4-je-risk', 20, 360, '<span class="stm4-lbl">パートナーのリスク：</span> <span class="chip red">顧客との接点が減る</span> <span class="chip green">対策：共同の顧客計画 + 自社のサクセスチーム</span>',
        { w: 760, cls: 'stm4-chips hidden' }) +
      moral('stm4-je-moral', '日本では、信頼と導入事例が扉を開く'),
    steps: [
      { line: [0, 1, 2], say: '海外発の経費精算アプリ <b>Ledgerly</b> は、2 年で日本の顧客 50 社を目指しています。どこから始めるべきでしょうか？', run: function (a) {
        a.show('stm4-je-co');
      }, wait: 3400 },
      { line: [4, 5, 6, 7, 8, 9], say: 'まず<b>ローカライズ</b>：日本語の画面とサポート、請求書と記録保存のルール、そして 3 月に終わることが多い会計年度です。公式情報を確認しましょう。', run: function (a) {
        a.show('stm4-je-loc');
      }, wait: 4400 },
      { line: [11, 12, 13], say: '日本の大企業はたいてい<b>パイロット</b>から始め、次に<b>稟議</b>を通します。複数の管理職が承認する書面の提案です。', run: function (a) {
        a.show('stm4-je-flow');
        [0, 1, 2, 3].forEach(function (k) { a.later(450 * k, function () { a.add('stm4-je-f' + k, 'stm4-on'); }); });
      }, wait: 4200 },
      { line: [15, 16, 17, 18], say: '参入ルートは 3 つ：<b>自社の営業チーム</b>、システムインテグレーター（SIer）などの<b>パートナー</b>、または<b>合弁会社</b>です。', run: function (a) {
        a.show('stm4-je-tbl stm4-je-h0 stm4-je-h1 stm4-je-h2');
      }, wait: 3800 },
      { line: [15], say: '採点の前に<b>基準とウェイト</b>を合意します。お気に入りに合わせて数字をいじる人が出ないようにするためです。', run: function (a) {
        a.show('stm4-je-r0 stm4-je-r1 stm4-je-r2 stm4-je-r3');
      }, wait: 3600 },
      { line: [19], say: '1〜5 で採点し、重みをかけます。<b>パートナー経由が 3.8 で勝ち</b>：速く、大企業に信頼され、コストも低いからです。', run: function (a) {
        CRIT.forEach(function (c, r) { a.later(200 * r, function () { OPT.forEach(function (o, k) { a.show('stm4-je-s' + r + k); }); }); });
        a.later(900, function () { a.show('stm4-je-tr'); a.add('stm4-je-t1', 'stm4-win'); a.add('stm4-je-h1', 'stm4-win'); });
      }, wait: 4400 },
      { line: [17], say: 'どのルートにも代償があります。パートナーが顧客との接点を持つので、Ledgerly は<b>共同の顧客計画</b>と自社のサクセスチームを用意します。', run: function (a) {
        a.show('stm4-je-risk');
      }, wait: 4000 },
      { line: [21, 22, 23], say: '計画：1 年目は SIer パートナー 1 社と<b>導入事例となる顧客 3 社</b>。事例が次の扉を開きます。', run: function (a) {
        a.hide('stm4-je-flow'); a.show('stm4-je-plan');
      }, wait: 3800 },
      { say: '日本では<b>信頼と導入事例</b>が扉を開きます。製品だけでなく、購買プロセスに合わせて計画しましょう。', run: function (a) {
        a.show('stm4-je-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 13. A Price Increase Decision ======================= */
  var N = 2000, P = 5000, V = 1000, P2 = 5500;
  var C1 = (P - V) * N, CM2 = P2 - V, BEN = Math.ceil(C1 / CM2), MAXLOSS = N - BEN;
  var scen = function (lossPct) { var n = Math.round(N * (1 - lossPct / 100)); return { n: n, c: n * CM2 }; };
  var S4 = scen(4), S15 = scen(15);
  if (C1 !== 8000000 || CM2 !== 4500 || BEN !== 1778 || MAXLOSS !== 222 || (MAXLOSS / N * 100).toFixed(1) !== '11.1' ||
    S4.n !== 1920 || S4.c !== 8640000 || S4.c - C1 !== 640000 || S15.n !== 1700 || S15.c !== 7650000 || S15.c - C1 !== -350000) {
    throw new Error('price-increase: data drifted');
  }
  var BASE = 300, BH = 220 / 10000000;
  var BARS = [['現在', C1, '¥8.0M', 'blue'], ['4% 減', S4.c, '¥8.64M', 'green'], ['11% 減', BEN * CM2, '¥8.0M', 'amber'], ['15% 減', S15.c, '¥7.65M', 'red']];
  var barHtml = BARS.map(function (b, k) {
    return I('stm4-pi-b' + k, 430 + k * 88, BASE - 240, '<i id="stm4-pi-f' + k + '"></i>', { w: 64, h: 240, cls: 'stm4-bar ' + b[3] + ' hidden' }) +
      I('stm4-pi-x' + k, 420 + k * 88, BASE + 4, b[0] + '<b class="' + b[3] + '">' + b[2] + '</b>', { w: 84, cls: 'stm4-bx hidden' });
  }).join('');
  var grow = function (a, k) { a.show('stm4-pi-b' + k + ' stm4-pi-x' + k); a.css('stm4-pi-f' + k, 'height', (BARS[k][1] * BH).toFixed(1) + 'px'); };
  S.push({
    level: 'pro', id: 'price-increase', title: '値上げの判断', pillar: '価格設定', file: 'price-increase.md',
    tag: '値上げの前に、<b>何社まで失っても</b>得をするかを計算します。',
    code: [
      '# 事例：Kumo Shift は値上げすべきか？',
      '飲食店向けのシフト作成アプリ',
      '顧客 2,000 社 × 月 ¥5,000；提供コスト ¥1,000',
      '',
      '# 現在',
      '- 貢献利益：2,000 × ¥4,000 = 月 ¥8.0M',
      '',
      '# 提案：10% 上げて ¥5,500',
      '- 顧客 1 社あたりの貢献利益：¥4,500',
      '- 損益分岐点：¥8,000,000 ÷ ¥4,500 = 1,778 社',
      '- 222 社（11.1%）まで失っても得をする',
      '',
      '# 証拠とリスク',
      '- パイロット地域：4% が離脱 → ¥8.64M（+¥640k）',
      '- 15% が離脱したら → ¥7.65M（−¥350k）',
      '',
      '# 顧客を守る',
      '- 理由を説明し、2 か月前に予告する',
      '- 年間プランは 6 か月間旧価格のまま',
      '- 改定と一緒に要望の多い機能を出す',
      '- 日本では：正式な価格改定のお知らせ',
      '',
      '# 決定',
      '- ¥5,500 に上げ、解約率を毎月確認する'
    ].join('\n'),
    html:
      I('stm4-pi-co', 20, 16, '<div class="hd">Kumo Shift</div><div class="stm4-txt">飲食店向けのシフト作成アプリ</div>' +
        '<div class="field"><i>顧客数</i><b>2,000</b></div><div class="field"><i>月額</i><b id="stm4-pi-p">¥5,000</b></div>' +
        '<div class="field"><i>1 社の貢献利益</i><b id="stm4-pi-cm">¥4,000</b></div>', { w: 360, cls: 'card blue hidden' }) +
      I('stm4-pi-math', 20, 196, '<div class="hd">¥5,500 での損益分岐点</div>' +
        '<div class="stm4-eq">¥8,000,000 ÷ ¥4,500 = <b>1,778</b></div><div class="stm4-eq">最大 <b>222 社（11.1%）</b>まで失える</div>', { w: 360, cls: 'card purple hidden' }) +
      I('stm4-pi-keep', 20, 196, '<div class="hd">顧客を守る</div>' +
        '<div class="stm4-txt stm4-li">理由を 2 か月前に説明</div><div class="stm4-txt stm4-li">年間プラン：6 か月旧価格</div>' +
        '<div class="stm4-txt stm4-li">要望の多い機能を同時に提供</div><div class="stm4-txt stm4-li hidden" id="stm4-pi-jp">日本：正式な価格改定のお知らせ</div>', { w: 360, cls: 'card green hidden' }) +
      I('stm4-pi-chart', 400, 16, '<div class="hd">月間貢献利益</div>', { w: 380, h: 320, cls: 'card gray stm4-ch hidden' }) +
      barHtml +
      svg(wire('stm4-pi-be', 'M 416 ' + (BASE - C1 * BH).toFixed(1) + ' L 772 ' + (BASE - C1 * BH).toFixed(1), { cls: 'stm4-beline dashed', marker: 'none' })) +
      I('stm4-pi-memo', 400, 340, '<b>推奨：</b>予告のうえ ¥5,500 に値上げし、解約率を毎月確認', { w: 380, cls: 'stm4-memo hidden' }) +
      moral('stm4-pi-moral', '値上げの前に、何社まで失えるかを知る'),
    steps: [
      { line: [0, 1, 2, 4, 5], say: '<b>Kumo Shift</b> には月 ¥5,000 の飲食店の顧客が 2,000 社あります。1 社の提供コストは ¥1,000 なので、毎月 <b>¥8.0M</b> が残ります。', run: function (a) {
        a.show('stm4-pi-co stm4-pi-chart'); grow(a, 0);
      }, wait: 4000 },
      { line: [7, 8], say: 'コストが上がり、CEO は <b>10%</b> の値上げで ¥5,500 にすることを提案します。すると 1 社あたり ¥4,000 ではなく ¥4,500 が残ります。', run: function (a) {
        a.set('stm4-pi-p', '¥5,500'); a.set('stm4-pi-cm', '¥4,500');
      }, wait: 3800 },
      { line: [9, 10], say: '今の ¥8.0M を保つのに必要なのは ¥8,000,000 ÷ ¥4,500 = <b>1,778</b> 社だけです。222 社（11.1%）まで失っても得をします。', run: function (a) {
        a.show('stm4-pi-math'); a.draw('stm4-pi-be'); grow(a, 2);
      }, wait: 4400 },
      { line: [12, 13], say: '意見より証拠です。ある地域でのパイロットでは顧客の <b>4%</b> が離れました。全体に当てはめると ¥8.64M、<b>月 +¥640k</b> です。', run: function (a) {
        grow(a, 1);
      }, wait: 4000 },
      { line: [14], say: '下振れ：<b>15%</b> が離れると月 ¥7.65M で、¥350k の悪化です。だから計画は解約を低く抑える必要があります。', run: function (a) {
        grow(a, 3);
      }, wait: 3800 },
      { line: [16, 17, 18, 19], say: '顧客を守る：理由を説明し、<b>2 か月前に予告</b>し、年間プランを守り、要望のあった機能を出します。', run: function (a) {
        a.hide('stm4-pi-math'); a.show('stm4-pi-keep');
      }, wait: 4000 },
      { line: [20], say: '日本では、理由と開始日を伝える正式な<b>価格改定のお知らせ</b>が標準的な商習慣です。', run: function (a) {
        a.show('stm4-pi-jp'); a.flash('stm4-pi-jp');
      }, wait: 3600 },
      { line: [22, 23], say: '推奨：予告のうえ ¥5,500 に上げ、11.1% の限度と比べて<b>解約率を毎月確認</b>します。', run: function (a) {
        a.show('stm4-pi-memo');
      }, wait: 3800 },
      { say: '値上げの前に、<b>何社まで失えるか</b>を知りましょう。', run: function (a) {
        a.show('stm4-pi-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'strategy-kernel': {
      facts: [
        ['カーネル', '診断 + 基本方針 + 一貫した行動（Richard Rumelt、2011）'],
        ['診断', '最も重要な課題を、証拠に基づいて明確に述べたもの'],
        ['基本方針', 'ある選択肢を採り、別の選択肢を外す全体の取り組み方'],
        ['一貫した行動', '互いに、そして方針を支え合う手順'],
        ['根回し', '意思決定の会議の前に、1 対 1 の非公式な話し合いで合意を作ること'],
        ['稟議', '書面の提案を回して、複数の管理職の承認を得ること']
      ],
      pitfalls: [
        '問題を理解する前に目標（「+20%」）から始める。',
        '「市場が厳しい」のように、何の行動も示さないあいまいな診断。',
        '問題は平日なのに週末の広告を打つなど、ばらばらの方向を向いた行動。',
        '日本で根回しなしに、会議でいきなり大きな提案をする。'
      ],
      uses: [
        '顧客、事業部門、チームのための 1 枚の戦略。',
        '他の人が書いた計画を見直す：診断、方針、つながりを探す。',
        '決定を明確にすべき取締役会や経営会議の準備。'
      ],
      interview: [
        { q: 'Rumelt の言う「悪い戦略」とは何ですか？', a: '中身のない美辞麗句、課題の明確な診断がないこと、目標を戦略と取り違えること、行動につながらない目的です。良い戦略には診断、基本方針、一貫した行動があります。' },
        { q: '空いている平日の客室を埋めることの成果の大きさを、どう見積もりますか？', a: '客室数 × 稼働率の上昇 × 平日の夜の数 × 平均客室単価です。ここでは 200 × 17% = 34 室、× 260 泊 = 8,840 室泊、× ¥15,000 ≈ 年 ¥132.6M（費用控除前）です。' }
      ]
    },
    'japan-market-entry': {
      facts: [
        ['SIer', 'システムインテグレーター：顧客の IT システムを構築・運用する会社。多くの日本企業はソフトウェアを SIer 経由で購入する'],
        ['PoC', '概念実証：本契約の前に行う、有償または無償の小さなパイロット'],
        ['稟議', '書面の提案を複数の管理職に回して得る集団での承認'],
        ['適格請求書等保存方式（インボイス制度）', '2023 年 10 月に始まった日本の消費税の請求書ルール（国税庁で確認）'],
        ['加重スコアリング', '合意した基準で選択肢を評価し、ウェイトをかけて合計を比べる']
      ],
      pitfalls: [
        '画面は翻訳しても、契約書、サポート時間、書類は翻訳しない。',
        'すぐ売れると期待する：パイロットと承認には時間がかかるので、長いサイクルに備えて資金を計画する。',
        '点数を見てからウェイトを選び、お気に入りを追認するだけになる。',
        'すべてをパートナーに任せ、顧客についての直接の知識を失う。'
      ],
      uses: [
        '海外のソフトウェア・サービス企業の日本進出を計画する。',
        '営業チームを作るか、提携するか、合弁会社を作るかを選ぶ。',
        '複数の選択肢と基準がある判断全般：ベンダー、オフィスの場所、採用。'
      ],
      interview: [
        { q: '多くの海外ソフトウェア企業がパートナー経由で日本に進出するのはなぜですか？', a: '日本の大企業は、取引のあるシステムインテグレーターや販売代理店を信頼し、そこを通じて購入することが多いからです。パートナーは早い接点、現地のサポート、信用をもたらしますが、利益の一部と顧客との接点の一部を失います。' },
        { q: '加重スコアリングを公正に保つにはどうしますか？', a: '採点の前に関係者と基準とウェイトを合意し、各点数の根拠を書き残し、ウェイトを少し動かしても勝者が変わらないかを確かめます。' }
      ]
    },
    'price-increase': {
      facts: [
        ['値上げの損益分岐点', '現在の貢献利益 ÷ 新しい 1 社あたり貢献利益 = 残す必要がある顧客数'],
        ['許容できる離脱', '1 −（旧利益 ÷ 新利益）；ここでは 1 − 4,000 ÷ 4,500 ≈ 11.1%'],
        ['価格弾力性', '価格が変わったとき、需要がどれだけ強く変わるか'],
        ['旧価格の据え置き（グランドファザリング）', '既存顧客にしばらく旧価格を認めること'],
        ['価格改定のお知らせ', '新価格、理由、開始日を説明する正式な文書（価格改定のお知らせ）']
      ],
      pitfalls: [
        '貢献利益ではなく売上だけを見る。どれだけの離脱に耐えられるかは利益で決まる。',
        '予告も、顧客が納得できる理由もなく値上げする。',
        '実際の顧客での本当のテストより、アンケート（「もっと払いますか？」）を信じる。',
        '改定後に解約率を見ること、限度を超えたときの計画を用意することを忘れる。'
      ],
      uses: [
        'クラウド、人件費、材料費の上昇を価格に転嫁する。',
        '発売時の価格から、続けられる価格に移る。',
        'ヘビーユーザーが多く払い、ライトユーザーが残るようにプランを組み直す。'
      ],
      interview: [
        { q: '価格 ¥5,000、変動費 ¥1,000、¥5,500 に値上げ。何社まで失えますか？', a: '利益は ¥4,000 から ¥4,500 になります。1 − 4,000 ÷ 4,500 ≈ 11.1% の顧客を失っても、同じ貢献利益を得られます。' },
        { q: '値上げによる解約をどう減らしますか？', a: '明確な理由と十分な予告を示し、長期顧客をしばらく守り、同時に目に見える価値を加え、担当者に問い合わせ対応の台本を用意します。' }
      ]
    }
  });
})();
