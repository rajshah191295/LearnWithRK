/* Strategy & Business Models track: Foundations lessons (level 'core'):
 * strategy as choices, the business model canvas, unit economics and break-even, revenue models.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; step `line` numbers are 0-indexed lines of `code`
 * (each note line is translated one-to-one, so the indexes hold in Japanese too).
 * Steps build on each other; a jump replays every earlier step with transitions off, and `a.later`
 * runs at once while jumping, so a deep link lands on the same picture as playback.
 * Every number on stage comes from the data at the top of each lesson and is checked (throws on drift).
 * People, companies and figures are fictional examples. Every class and id starts with stm1- (CSS: core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var S = [];

  /* ======================= 1. Strategy Is Choosing ======================= */
  /* [name, cost in ¥M, chosen?] */
  var OPTS = [
    ['事前注文アプリ', 12, 1], ['オフィス向けコーヒーサービス', 8, 1], ['駅近くに 2 店舗', 10, 1], ['ソウルに進出', 40, 0],
    ['夜のバー営業', 15, 0], ['20% 値下げ', 20, 0], ['豆のネット販売', 5, 0], ['高級シングルオリジンのメニュー', 10, 0]
  ];
  var BUDGET = 30;
  var ALLCOST = OPTS.reduce(function (s, o) { return s + o[1]; }, 0);
  var PICKED = OPTS.reduce(function (s, o) { return s + (o[2] ? o[1] : 0); }, 0);
  if (ALLCOST !== 120 || PICKED !== BUDGET || ALLCOST / BUDGET !== 4) throw new Error('strategy-choices: data drifted');
  var CASCADE = [
    ['1 · 目指す勝利', '福岡のオフィスワーカーの定番コーヒーになる'],
    ['2 · どこで戦うか', 'オフィス街、平日の朝'],
    ['3 · どう勝つか', '2 分でおいしいコーヒー：事前注文して受け取るだけ'],
    ['4 · 必要な能力', 'モバイル注文と速いカウンター作業'],
    ['5 · 仕組み', '週次レポート：受け取り時間、再来店']
  ];
  var chHtml = OPTS.map(function (o, k) {
    return I('stm1-sc-o' + k, 340 + (k % 2) * 225, 110 + Math.floor(k / 2) * 38,
      '<b>' + o[0] + '</b><i>¥' + o[1] + 'M</i>', { w: 215, cls: 'stm1-opt hidden' });
  }).join('');
  var cascHtml = CASCADE.map(function (c, k) {
    return I('stm1-sc-c' + k, 20, 30 + k * 72, '<div class="hd">' + c[0] + '</div><div class="stm1-ct hidden" id="stm1-sc-t' + k + '">' + c[1] + '</div>',
      { w: 300, cls: 'card gray stm1-casc hidden' });
  }).join('');
  var scSort = function (a) {
    var d = 0, n = 0;
    OPTS.forEach(function (o, k) {
      var id = 'stm1-sc-o' + k;
      if (o[2]) { a.move(id, 340, 140 + d * 38); tone(a, id, 'green'); a.rm(id, 'stm1-no'); d++; }
      else { a.move(id, 565, 140 + n * 38); tone(a, id, 'gray'); a.add(id, 'stm1-no'); n++; }
    });
  };
  S.push({
    level: 'core', id: 'strategy-choices', title: '戦略とは選ぶこと', pillar: '基本', file: 'strategy-choices.md',
    tag: '戦略とは<b>互いにつながった選択の組み合わせ</b>であり、「やらない」と言うこともその一部です。',
    code: [
      '# 戦略とは選ぶこと',
      '戦略とは、互いに支え合う選択の組み合わせ',
      '',
      '# すべてをやろうとすると',
      '- 8 つのアイデアで ¥120M；予算は ¥30M',
      '- 薄く広げると、どこでも勝てない',
      '',
      '# 選択のカスケード',
      '- 目指す勝利：勝つとはどういうことか',
      '- どこで戦うか：どの顧客と場所か',
      '- どう勝つか：顧客がなぜ選ぶか',
      '- 必要な能力：何に秀でる必要があるか',
      '- 仕組み：どう追跡し、支えるか',
      '',
      '# トレードオフ',
      '- 「やらない」と言うことも戦略の一部',
      '- テスト：競合が逆を選ぶのは理にかなうか？',
      '',
      '# 出典',
      '- カスケードの考え方：A.G. Lafley & Roger Martin、',
      '  『Playing to Win』（2013）'
    ].join('\n'),
    html:
      cascHtml + chHtml +
      I('stm1-sc-bud', 340, 26, '<div class="hd">アイデアの費用と予算</div>' +
        '<div class="stm1-track"><i id="stm1-sc-fill"></i><em style="left:' + (BUDGET / ALLCOST * 100) + '%"></em></div>' +
        '<div class="stm1-cap"><b id="stm1-sc-sum">¥0M</b><span>予算 ¥30M</span></div>', { w: 440, cls: 'card gray hidden' }) +
      I('stm1-sc-h0', 340, 116, 'やる ✓', { w: 215, cls: 'stm1-colh green hidden' }) +
      I('stm1-sc-h1', 565, 116, 'やらない ✗', { w: 215, cls: 'stm1-colh gray hidden' }) +
      I('stm1-sc-test', 340, 334, '<div class="hd">本当の選択か？</div>' +
        '<div class="stm1-tr"><span class="stm1-x">✗</span>「おいしいコーヒーを出す」：逆を選ぶ人はいない</div>' +
        '<div class="stm1-tr"><span class="stm1-v">✓</span>「朝に集中、夜のバーはしない」：逆もあり得る</div>', { w: 440, cls: 'card purple stm1-test hidden' }) +
      moral('stm1-sc-moral', '戦略とは、やることとやらないことを選ぶこと'),
    steps: [
      { line: [0, 1], say: '<b>Komorebi Coffee</b> は福岡で 6 店のカフェを営んでいます。来年は ¥30M を投資でき、<b>8 つの良いアイデア</b>があります。', run: function (a) {
        a.show(ids('stm1-sc-o', 8));
        range(8).forEach(function (k) { a.later(90 * k, function () { a.flash('stm1-sc-o' + k); }); });
      }, wait: 3200 },
      { line: [3, 4, 5], say: 'アイデアを全部合わせると <b>¥120M</b>、予算の 4 倍です。何でも少しずつやると、<b>どこでも勝てません</b>。', run: function (a) {
        a.show('stm1-sc-bud'); a.css('stm1-sc-fill', 'width', '100%'); tone(a, 'stm1-sc-bud', 'red');
        a.text('stm1-sc-sum', '¥' + ALLCOST + 'M');
      }, wait: 3600 },
      { line: [7], say: '戦略とは<b>互いにつながった選択</b>です。選択のカスケードは 5 つの問いを順に投げかけます。', run: function (a) {
        a.show(ids('stm1-sc-c', 5));
      }, wait: 3200 },
      { line: [8, 9], say: '<b>目指す勝利</b>：勝つとはどういうことか？ <b>どこで戦うか</b>：誰にでもどこでもではなく、平日の朝のオフィス街です。', run: function (a) {
        a.show('stm1-sc-t0 stm1-sc-t1'); tone(a, 'stm1-sc-c0 stm1-sc-c1', 'blue');
      }, wait: 3800 },
      { line: [10], say: '<b>どう勝つか</b>：オフィスワーカーはなぜ Komorebi を選ぶのか？ 事前注文で、2 分でおいしいコーヒーが手に入るからです。', run: function (a) {
        a.show('stm1-sc-t2'); tone(a, 'stm1-sc-c2', 'blue'); a.flash('stm1-sc-c2');
      }, wait: 3600 },
      { line: [14, 15], say: 'するとアイデアは自然に分かれます。選択に合う 3 つで、費用はちょうど ¥30M。残りの 5 つにははっきり<b>「やらない」</b>と言います。', run: function (a) {
        a.show('stm1-sc-h0 stm1-sc-h1'); scSort(a);
        a.css('stm1-sc-fill', 'width', (PICKED / ALLCOST * 100) + '%'); tone(a, 'stm1-sc-bud', 'green');
        a.text('stm1-sc-sum', '¥' + PICKED + 'M');
      }, wait: 4000 },
      { line: [11, 12], say: '<b>必要な能力</b>と<b>仕組み</b>が戦略を現実にします。チームが何に秀でるべきか、そして毎週どう進捗を追うかです。', run: function (a) {
        a.show('stm1-sc-t3 stm1-sc-t4'); tone(a, 'stm1-sc-c3 stm1-sc-c4', 'blue');
      }, wait: 3600 },
      { line: [16], say: '簡単なテスト：競合が<b>逆</b>を選ぶのは理にかなうか？ そうでなければ、それは選択ではなく願望です。', run: function (a) {
        a.show('stm1-sc-test');
      }, wait: 3800 },
      { line: [18, 19, 20], say: '戦略とは、<b>やること</b>と<b>やらないこと</b>を選ぶことです。', run: function (a) {
        a.hide('stm1-sc-test'); a.show('stm1-sc-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. The Business Model Canvas ======================= */
  var PRICE = 900, VOL = 9000, VAR = 540, FIXED = 2880000;
  var REV = PRICE * VOL, VARTOT = VAR * VOL, COST = VARTOT + FIXED, PROFIT = REV - COST;
  if (REV !== 8100000 || VARTOT !== 4860000 || COST !== 7740000 || PROFIT !== 360000) throw new Error('business-model-canvas: data drifted');
  /* [header, content, x, y, w, h, side] side: L = efficiency, V = value proposition, R = customer side */
  var CX = function (c) { return 20 + c * 152; };
  var BLOCKS = [
    ['顧客', '大阪の 20〜200 人のオフィスチーム。支払うのは人事部', CX(4), 20, 146, 250, 'R'],
    ['価値', '12 時までに全員の席に健康的なお弁当。注文の手間なし', CX(2), 20, 146, 250, 'V'],
    ['チャネル', '営業訪問とウェブ注文フォーム', CX(3), 148, 146, 122, 'R'],
    ['顧客との関係', '専任の担当者 1 人と毎週のメニューメール', CX(3), 20, 146, 122, 'R'],
    ['収益', '1 食 ¥900、月末にまとめて請求 · 月 9,000 食 = ¥8.1M', 403, 276, 377, 84, 'R'],
    ['リソース', 'セントラルキッチンと配送用バン 6 台', CX(1), 148, 146, 122, 'L'],
    ['活動', '調理、配送ルート、メニュー作り', CX(1), 20, 146, 122, 'L'],
    ['パートナー', '地元の農家とバンのリース会社', CX(0), 20, 146, 250, 'L'],
    ['コスト', '食材・容器・配送 ¥4.86M · 厨房・人件費・バン ¥2.88M', 20, 276, 377, 84, 'L']
  ];
  var bcHtml = BLOCKS.map(function (b, k) {
    return I('stm1-bc-b' + k, b[2], b[3], '<div class="hd">' + b[0] + '</div><div class="stm1-bct hidden" id="stm1-bc-t' + k + '">' + b[1] + '</div>',
      { w: b[4], h: b[5], cls: 'card gray stm1-blk hidden' });
  }).join('');
  var fill = function (a, list, t) {
    list.forEach(function (k) { a.show('stm1-bc-t' + k); tone(a, 'stm1-bc-b' + k, t); a.flash('stm1-bc-b' + k); });
  };
  S.push({
    level: 'core', id: 'business-model-canvas', title: 'ビジネスモデル・キャンバス', pillar: 'ビジネスモデル', file: 'canvas.md',
    tag: '1 枚に 9 つのブロック：<b>誰に</b>、<b>何を</b>届け、お金がどう回るのか。',
    code: [
      '# ビジネスモデル・キャンバス',
      '1 枚、9 つのブロック：ビジネスが',
      '価値を生み、届け、受け取る方法',
      '',
      '# 右側：価値とお金',
      '- 顧客：具体的に誰か、誰が払うか',
      '- 価値：顧客のために片づける用事',
      '- チャネル＋関係：届け方とつなぎ止め方',
      '- 収益：何をどう払ってもらうか',
      '',
      '# 左側：必要なもの',
      '- リソース＋活動：持つもの、すること',
      '- パートナー：他社にやってもらうこと',
      '- コスト：そのすべてにかかる費用',
      '',
      '# 整合性を確認',
      '- 収益 − コスト = 利益（月 ¥360k）',
      '- すべてのブロックが価値を支えるべき',
      '',
      '# 出典',
      '- キャンバス：Alexander Osterwalder & Yves Pigneur、',
      '  『Business Model Generation』（2010）'
    ].join('\n'),
    html:
      bcHtml +
      I('stm1-bc-fit', 20, 362, '<span class="chip amber">← 効率の側</span><b class="stm1-profit" id="stm1-bc-pr">¥8.1M − ¥7.74M = 月 ¥360k の利益</b><span class="chip blue">価値の側 →</span>',
        { w: 760, cls: 'stm1-fit hidden' }) +
      moral('stm1-bc-moral', '顧客から始め、左側でそれを支えて採算をとる'),
    steps: [
      { line: [0, 1, 2], say: '<b>Bento Hop</b> は大阪のオフィスに健康的なお弁当を届けています。キャンバスは事業全体を<b>1 枚</b>にまとめます。', run: function (a) {
        a.show(ids('stm1-bc-b', 9));
      }, wait: 3400 },
      { line: [4, 5], say: '右側の<b>顧客</b>から始めます。具体的に：20〜200 人のオフィスチームで、食べる人ではなく<b>人事部が払います</b>。', run: function (a) {
        fill(a, [0], 'blue');
      }, wait: 3800 },
      { line: [6], say: '<b>価値</b>とは顧客のために片づける用事です。正午までに全員の席に健康的な昼食が届き、手配は何もいりません。', run: function (a) {
        fill(a, [1], 'purple');
      }, wait: 3600 },
      { line: [7], say: '<b>チャネル</b>で顧客に届き、<b>関係</b>でつなぎ止めます。専任の担当者と毎週のメニューです。', run: function (a) {
        fill(a, [2, 3], 'blue');
      }, wait: 3600 },
      { line: [8], say: '<b>収益</b>：1 食 ¥900 で、会社に月ごとに請求します。月 9,000 食で ¥8.1M です。', run: function (a) {
        fill(a, [4], 'green');
      }, wait: 3600 },
      { line: [10, 11], say: '次は左側、必要なものです。セントラルキッチンとバン（<b>リソース</b>）、調理と配送ルート（<b>活動</b>）。', run: function (a) {
        fill(a, [5, 6], 'amber');
      }, wait: 3800 },
      { line: [12], say: '<b>パートナー</b>は Bento Hop がやるべきでないことを担います。農家が食材を育て、リース会社がバンを持ちます。', run: function (a) {
        fill(a, [7], 'amber');
      }, wait: 3400 },
      { line: [13], say: 'そのすべてに<b>コスト</b>がかかります。お弁当 1 食ごとに増える ¥4.86M と、増えない ¥2.88M です。', run: function (a) {
        fill(a, [8], 'red');
      }, wait: 3600 },
      { line: [15, 16, 17], say: '整合性を確認します。収益からコストを引くと<b>月 ¥360k</b> が残ります。すべてのブロックが中央の価値を支えるべきです。', run: function (a) {
        a.show('stm1-bc-fit'); a.flash('stm1-bc-pr'); a.add('stm1-bc-b1', 'glow');
      }, wait: 4000 },
      { line: [19, 20, 21], say: '<b>顧客</b>から始め、左側でそれを支えて採算をとります。', run: function (a) {
        a.show('stm1-bc-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Unit Economics and Break-even ======================= */
  /* one bento: price and variable costs (yen); fixed costs per month (yen) */
  var UP = 900, PARTS = [['食材', 360], ['容器', 60], ['配送', 120]];
  var UVAR = PARTS.reduce(function (s, p) { return s + p[1]; }, 0);
  var UCM = UP - UVAR, UFIX = 2880000, NOW = 9000;
  var BE = UFIX / UCM, NOWPROFIT = (NOW - BE) * UCM;
  var UP2 = 800, UCM2 = UP2 - UVAR, BE2 = Math.round(UFIX / UCM2), BEUP = Math.round((BE2 / BE - 1) * 100);
  if (UVAR !== 540 || UCM !== 360 || UCM / UP !== 0.4 || BE !== 8000 || NOWPROFIT !== 360000 || UCM2 !== 260 || BE2 !== 11077 || BEUP !== 38) {
    throw new Error('unit-economics: data drifted');
  }
  /* chart: origin (440, 350); x 0..12,000 bentos -> 320 px; y ¥0..¥12M -> 300 px */
  var OX = 440, OY = 350, XS = 320 / 12000, YS = 300 / 12000000;
  var px = function (q) { return +(OX + q * XS).toFixed(1); };
  var py = function (v) { return +(OY - v * YS).toFixed(1); };
  var line = function (v0, perUnit) { return 'M ' + px(0) + ' ' + py(v0) + ' L ' + px(12000) + ' ' + py(v0 + perUnit * 12000); };
  var barW = 320 / UP;
  var seg = function (id, w, cls) { return '<i id="' + id + '" class="stm1-dim ' + cls + '" style="width:' + (w * barW).toFixed(1) + 'px"></i>'; };
  var dot = function (id, q, v, cls) { return I(id, px(q) - 6, py(v) - 6, '', { w: 12, h: 12, cls: 'stm1-dot ' + cls + ' hidden' }); };
  S.push({
    level: 'core', id: 'unit-economics', title: 'ユニットエコノミクスと損益分岐点', pillar: 'お金', file: 'unit-economics.md',
    tag: '<b>1 単位</b>がいくら稼ぐか、そして<b>固定費を回収する</b>には何個売る必要があるかを知ります。',
    code: [
      '# ユニットエコノミクス',
      'まず 1 単位を見る：1 食 ¥900 のお弁当',
      '',
      '# 変動費（1 単位ごとに増える）',
      '- 食材 ¥360、容器 ¥60、配送 ¥120',
      '- 貢献利益：¥900 − ¥540 = ¥360（40%）',
      '',
      '# 固定費（毎月同じ）',
      '- 厨房の家賃、正社員の給与、バン：¥2.88M',
      '',
      '# 損益分岐点',
      '- 数量 = 固定費 ÷ 貢献利益',
      '- ¥2,880,000 ÷ ¥360 = 月 8,000 食',
      '- 9,000 食なら：1,000 × ¥360 = ¥360k の利益',
      '',
      '# 価格を ¥800 に下げたら？',
      '- 貢献利益は ¥260 に下がる',
      '- 損益分岐点は 11,077 に跳ね上がる（+38%）',
      '',
      '# ルール',
      '- 小さな値下げには大きな販売増が必要'
    ].join('\n'),
    html:
      I('stm1-ue-unit', 20, 24, '<div class="hd">お弁当 1 食：<span id="stm1-ue-price">¥900</span></div>' +
        '<div class="stm1-bar" id="stm1-ue-bar">' + seg('stm1-ue-s0', 360, 'stm1-food') + seg('stm1-ue-s1', 60, 'stm1-pack') + seg('stm1-ue-s2', 120, 'stm1-deli') +
        seg('stm1-ue-s3', 360, 'stm1-cm') + '</div>' +
        '<div class="field stm1-lg hidden" id="stm1-ue-l0"><i>食材</i><b>¥360</b></div>' +
        '<div class="field stm1-lg hidden" id="stm1-ue-l1"><i>容器</i><b>¥60</b></div>' +
        '<div class="field stm1-lg hidden" id="stm1-ue-l2"><i>配送</i><b>¥120</b></div>' +
        '<div class="field stm1-lg stm1-lgcm hidden" id="stm1-ue-l3"><i>貢献利益</i><b id="stm1-ue-cm">¥360 · 40%</b></div>',
        { w: 360, cls: 'card gray hidden' }) +
      I('stm1-ue-f', 20, 254, '<div class="hd">損益分岐点</div>' +
        '<div class="stm1-eq">固定費 ÷ 貢献利益</div>' +
        '<div class="stm1-eq hidden" id="stm1-ue-e1"><b>¥2,880,000 ÷ ¥360 = 8,000</b></div>' +
        '<div class="stm1-eq stm1-warn hidden" id="stm1-ue-e2"><b>¥2,880,000 ÷ ¥260 = 11,077 (+38%)</b></div>',
        { w: 360, cls: 'card purple hidden' }) +
      I('stm1-ue-chart', 400, 20, '', { w: 380, h: 370, cls: 'stm1-chart hidden' }) +
      svg(
        wire('stm1-ue-ax', 'M ' + OX + ' 44 L ' + OX + ' ' + OY + ' L 770 ' + OY, { cls: 'stm1-axis', marker: 'none' }) +
        wire('stm1-ue-fix', line(UFIX, 0), { cls: 'stm1-l-fix', marker: 'none' }) +
        wire('stm1-ue-tc', line(UFIX, UVAR), { cls: 'stm1-l-tc', marker: 'none' }) +
        wire('stm1-ue-rev', line(0, UP), { cls: 'stm1-l-rev', marker: 'none' }) +
        wire('stm1-ue-rev2', line(0, UP2), { cls: 'stm1-l-rev2', marker: 'none' }) +
        wire('stm1-ue-now', 'M ' + px(NOW) + ' ' + OY + ' L ' + px(NOW) + ' ' + (py(NOW * UP) - 14), { cls: 'stm1-l-now dashed', marker: 'none' })
      ) +
      I('stm1-ue-x0', OX - 10, OY + 6, '0', { w: 20, cls: 'stm1-tick hidden' }) +
      I('stm1-ue-x1', px(4000) - 30, OY + 6, '4,000', { w: 60, cls: 'stm1-tick hidden' }) +
      I('stm1-ue-x2', px(8000) - 30, OY + 6, '8,000', { w: 60, cls: 'stm1-tick hidden' }) +
      I('stm1-ue-x3', px(12000) - 44, OY + 6, '12,000', { w: 60, cls: 'stm1-tick hidden' }) +
      I('stm1-ue-y1', OX - 44, py(4e6) - 8, '¥4M', { w: 40, cls: 'stm1-tick stm1-tr hidden' }) +
      I('stm1-ue-y2', OX - 44, py(8e6) - 8, '¥8M', { w: 40, cls: 'stm1-tick stm1-tr hidden' }) +
      I('stm1-ue-y3', OX - 44, py(12e6) - 8, '¥12M', { w: 40, cls: 'stm1-tick stm1-tr hidden' }) +
      I('stm1-ue-xl', 560, OY + 22, '月の販売数（食）', { w: 210, cls: 'stm1-axl hidden' }) +
      I('stm1-ue-lg', 452, 30, '<div class="stm1-c-fix hidden" id="stm1-ue-g0">固定費</div><div class="stm1-c-tc hidden" id="stm1-ue-g1">総コスト</div>' +
        '<div class="stm1-c-rev hidden" id="stm1-ue-g2">売上（¥900）</div><div class="stm1-c-rev2 hidden" id="stm1-ue-g3">売上（¥800）</div>', { w: 150, cls: 'stm1-legend' }) +
      dot('stm1-ue-be', BE, BE * UP, 'purple') +
      I('stm1-ue-bel', 480, 140, '損益分岐点：8,000', { w: 140, cls: 'stm1-ll stm1-c-be stm1-tr hidden' }) +
      I('stm1-ue-nl', 688, 160, '現在 9,000<br>+¥360k', { w: 92, cls: 'stm1-ll stm1-c-rev hidden' }) +
      dot('stm1-ue-be2', BE2, BE2 * UP2, 'red') +
      I('stm1-ue-b2l', 596, 92, '¥800 なら：11,077', { w: 120, cls: 'stm1-ll stm1-c-rev2 hidden' }) +
      moral('stm1-ue-moral', '販売量を追う前に、1 単位の利益を知る'),
    steps: [
      { line: [0, 1], say: 'Bento Hop に戻ります。ユニットエコノミクスは小さく始めます。¥900 で売る<b>お弁当 1 食</b>を見ます。', run: function (a) {
        a.show('stm1-ue-unit');
      }, wait: 3200 },
      { line: [3, 4], say: '<b>変動費</b>はお弁当 1 食ごとに増えます。食材 ¥360、容器 ¥60、配送 ¥120。合計 ¥540 です。', run: function (a) {
        a.rm('stm1-ue-s0 stm1-ue-s1 stm1-ue-s2', 'stm1-dim'); a.show('stm1-ue-l0 stm1-ue-l1 stm1-ue-l2');
      }, wait: 3600 },
      { line: [5], say: '残る <b>¥360（40%）</b>が貢献利益です。これで固定費をまかない、その後が利益になります。', run: function (a) {
        a.show('stm1-ue-l3'); a.rm('stm1-ue-s3', 'stm1-dim'); a.flash('stm1-ue-s3');
      }, wait: 3600 },
      { line: [7, 8], say: '<b>固定費</b>は何食売っても変わりません。厨房、スタッフ、バンで月 ¥2.88M です。', run: function (a) {
        a.show('stm1-ue-chart stm1-ue-x0 stm1-ue-x1 stm1-ue-x2 stm1-ue-x3 stm1-ue-y1 stm1-ue-y2 stm1-ue-y3 stm1-ue-xl stm1-ue-g0');
        a.draw('stm1-ue-ax stm1-ue-fix');
      }, wait: 3600 },
      { line: [8], say: '固定費の上に 1 食ごとに ¥540 を足すと、<b>総コスト</b>の線になります。', run: function (a) {
        a.draw('stm1-ue-tc'); a.show('stm1-ue-g1');
      }, wait: 3200 },
      { line: [10, 11, 12], say: '売上は 1 食ごとに ¥900 増えます。2 本の線が交わる点が<b>損益分岐点</b>：¥2,880,000 ÷ ¥360 = 月 <b>8,000 食</b>です。', run: function (a) {
        a.draw('stm1-ue-rev'); a.show('stm1-ue-g2 stm1-ue-f stm1-ue-e1');
        a.later(700, function () { a.show('stm1-ue-be stm1-ue-bel'); a.flash('stm1-ue-be'); });
      }, wait: 4000 },
      { line: [13], say: 'Bento Hop は 9,000 食売っています。利益を生むのは<b>損益分岐点を超えた分</b>だけです：1,000 × ¥360 = ¥360k。', run: function (a) {
        a.draw('stm1-ue-now'); a.show('stm1-ue-nl');
      }, wait: 3600 },
      { line: [15, 16, 17], say: '競合に対抗して ¥800 に値下げしたくなります。貢献利益は ¥260 に下がり、損益分岐点は <b>11,077</b> に跳ね上がります。38% 多く売る必要があります。', run: function (a) {
        a.text('stm1-ue-price', '¥800'); a.css('stm1-ue-s3', 'width', (UCM2 * barW).toFixed(1) + 'px');
        a.text('stm1-ue-cm', '¥260 · 33%'); a.show('stm1-ue-e2');
        a.draw('stm1-ue-rev2'); a.show('stm1-ue-g3 stm1-ue-be2 stm1-ue-b2l'); a.flash('stm1-ue-e2');
      }, wait: 4200 },
      { line: [19, 20], say: '11% の値下げには 38% の販売増が必要です。販売量を追う前に<b>1 単位の利益</b>を知りましょう。', run: function (a) {
        a.show('stm1-ue-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Ways to Make Money ======================= */
  /* 1,000 users of a photo app, cumulative revenue (yen) over 12 months under three models */
  var USERS = 1000, MONTHS = 12;
  var ONE_P = 4800, ONE_RATE = 0.10;
  var SUB_P = 500, SUB_RATE = 0.15, CHURN = 0.05, CHURN_HI = 0.10;
  var AD_ARPU = 30;
  var cumOne = range(MONTHS).map(function () { return USERS * ONE_RATE * ONE_P; });
  var cumSub = function (churn) {
    var t = 0, out = [];
    range(MONTHS).forEach(function (m) { t += USERS * SUB_RATE * Math.pow(1 - churn, m) * SUB_P; out.push(t); });
    return out;
  };
  var SUB5 = cumSub(CHURN), SUB10 = cumSub(CHURN_HI);
  var cumAd = range(MONTHS).map(function (m) { return USERS * AD_ARPU * (m + 1); });
  var passMonth = function (sub) { for (var m = 0; m < MONTHS; m++) if (sub[m] > cumOne[m]) return m + 1; return 0; };
  var k = function (v) { return Math.round(v / 1000); };
  if (cumOne[11] !== 480000 || k(SUB5[11]) !== 689 || k(SUB10[11]) !== 538 || cumAd[11] !== 360000 ||
    passMonth(SUB5) !== 8 || passMonth(SUB10) !== 10) throw new Error('revenue-models: data drifted');
  var RMAX = 700000, RH = 74;
  var ROWS = [
    ['買い切り', '¥4,800 を 1 回 · 10% が購入', 44, '¥480k'],
    ['サブスクリプション', '月 ¥500 · 15% が加入', 134, '¥689k'],
    ['広告', '無料 · 1 人月 ¥30', 224, '¥360k']
  ];
  var bars = function (r) {
    return range(MONTHS).map(function (m) {
      return I('stm1-rm-c' + r + '-' + m, 4 + m * 30, 0, '<i id="stm1-rm-b' + r + '-' + m + '"></i>', { w: 22, h: 80, cls: 'stm1-col' });
    }).join('');
  };
  var setBars = function (a, r, vals) {
    vals.forEach(function (v, m) { a.css('stm1-rm-b' + r + '-' + m, 'height', (v / RMAX * RH).toFixed(1) + 'px'); });
  };
  var rmHtml = ROWS.map(function (row, r) {
    return I('stm1-rm-l' + r, 20, row[2], '<div class="hd">' + row[0] + '</div><div class="stm1-sub">' + row[1] + '</div>', { w: 170, h: 80, cls: 'card gray stm1-rml hidden' }) +
      I('stm1-rm-r' + r, 200, row[2], bars(r), { w: 360, h: 80, cls: 'stm1-rmrow hidden' }) +
      I('stm1-rm-t' + r, 578, row[2] + 14, '<b id="stm1-rm-v' + r + '">' + row[3] + '</b><small>12 か月後</small>', { w: 200, cls: 'stm1-tot hidden' });
  }).join('');
  S.push({
    level: 'core', id: 'revenue-models', title: '収益の上げ方', pillar: 'ビジネスモデル', file: 'revenue-models.md',
    tag: '同じ製品でも、<b>買い切り</b>、<b>サブスクリプション</b>、<b>広告</b>のどれにするかで稼ぎ方は大きく変わります。',
    code: [
      '# 収益モデル',
      '同じアプリ、同じ 1,000 人、12 か月',
      '',
      '# 買い切り',
      '- ¥4,800 を 1 回；10% が購入 = 1 か月目に ¥480k',
      '- その後は新しい買い手を探し続ける必要がある',
      '',
      '# サブスクリプション',
      '- 月 ¥500；15% が加入；毎月 5% が解約',
      '- 8 か月目に買い切りを上回る（¥689k）',
      '- 解約率 10% なら：¥538k、10 か月目に上回る',
      '',
      '# 広告',
      '- 無料；1 人月 ¥30 = ¥360k',
      '- 巨大な規模が必要；注目そのものが商品',
      '',
      '# その他のモデル',
      '- フリーミアム、従量課金、手数料、ライセンス',
      '',
      '# 選び方',
      '- 顧客が時間とともにどう価値を得るか',
      '- 誰が払うか：利用者、企業、広告主'
    ].join('\n'),
    html:
      I('stm1-rm-hd', 20, 10, '1,000 人からの累計売上、1 か月目 → 12 か月目', { w: 560, cls: 'stm1-cap2 hidden' }) +
      rmHtml +
      I('stm1-rm-pass', 200 + 7 * 30 - 4, 128, '', { w: 30, h: 92, cls: 'stm1-pass hidden' }) +
      I('stm1-rm-pl', 578, 194, '<b id="stm1-rm-pm">8</b> か月目に買い切りを上回る', { w: 200, cls: 'stm1-ptag hidden' }) +
      I('stm1-rm-other', 20, 320, '<span class="stm1-lbl">他にも：</span> <span class="chip">フリーミアム</span> <span class="chip">従量課金</span> <span class="chip">手数料</span> <span class="chip">ライセンス</span>',
        { w: 760, cls: 'stm1-chips hidden' }) +
      I('stm1-rm-ask', 20, 356, '<span class="stm1-lbl">問い：</span> <span class="chip purple">価値は 1 回か、毎月か？</span> <span class="chip purple">誰が払う？</span>',
        { w: 760, cls: 'stm1-chips hidden' }) +
      moral('stm1-rm-moral', '顧客が価値を得る形に合わせて課金する'),
    steps: [
      { line: [0, 1], say: '写真編集アプリ <b>PixelNori</b> には 1,000 人の利用者がいます。どう<b>課金</b>するかですべてが変わります。', run: function (a) {
        a.show('stm1-rm-hd stm1-rm-l0 stm1-rm-l1 stm1-rm-l2');
        [0, 1, 2].forEach(function (r) { setBars(a, r, range(MONTHS).map(function () { return 0; })); });
      }, wait: 3200 },
      { line: [3, 4, 5], say: '<b>買い切り</b>：1 か月目に 100 人が ¥4,800 を払います。お金はすぐ入りますが、その後線は<b>横ばい</b>です。', run: function (a) {
        a.show('stm1-rm-r0 stm1-rm-t0'); tone(a, 'stm1-rm-l0', 'amber'); setBars(a, 0, cumOne);
      }, wait: 3600 },
      { line: [7, 8], say: '<b>サブスクリプション</b>：150 人が毎月 ¥500 を払い、毎月 5% が解約します。売上は<b>積み上がり続けます</b>。', run: function (a) {
        a.show('stm1-rm-r1 stm1-rm-t1'); tone(a, 'stm1-rm-l1', 'blue'); setBars(a, 1, SUB5);
      }, wait: 3800 },
      { line: [9], say: '8 か月目に買い切りを<b>上回り</b>、1 年を約 ¥689k で終えます。', run: function (a) {
        a.show('stm1-rm-pass stm1-rm-pl');
      }, wait: 3400 },
      { line: [10], say: 'でも解約は大敵です。毎月 <b>10%</b> が解約すると、1 年で ¥538k にとどまり、逆転は 10 か月目にずれます。', run: function (a) {
        setBars(a, 1, SUB10); a.set('stm1-rm-v1', '¥538k'); a.move('stm1-rm-pass', 200 + 9 * 30 - 4, 128); a.text('stm1-rm-pm', '10'); tone(a, 'stm1-rm-l1', 'red');
      }, wait: 4000 },
      { line: [12, 13, 14], say: '解約率 5% に戻します。<b>広告</b>：全員が無料で使い、広告で 1 人月 ¥30 を稼ぎます。合計 ¥360k。広告には<b>巨大な規模</b>が必要です。', run: function (a) {
        setBars(a, 1, SUB5); a.text('stm1-rm-v1', '¥689k'); a.move('stm1-rm-pass', 200 + 7 * 30 - 4, 128); a.text('stm1-rm-pm', '8'); tone(a, 'stm1-rm-l1', 'blue');
        a.show('stm1-rm-r2 stm1-rm-t2'); tone(a, 'stm1-rm-l2', 'green'); setBars(a, 2, cumAd);
      }, wait: 4000 },
      { line: [16, 17], say: '他にもあります。<b>フリーミアム</b>（基本無料、追加機能が有料）、従量課金、販売ごとの手数料、ライセンスです。', run: function (a) {
        a.show('stm1-rm-other');
      }, wait: 3400 },
      { line: [19, 20, 21], say: '選ぶときは 2 つを問います。顧客が価値を得るのは<b>1 回か、毎月か</b>？ そして<b>誰が払うか</b>？', run: function (a) {
        a.show('stm1-rm-ask');
      }, wait: 3600 },
      { say: '顧客が<b>価値を得る形</b>に合わせて課金しましょう。', run: function (a) {
        a.show('stm1-rm-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'strategy-choices': {
      facts: [
        ['戦略', '事業が勝つための位置を決める、一貫した選択の組み合わせ'],
        ['どこで戦うか', '競争する顧客、製品、地域、チャネル'],
        ['どう勝つか', 'その場で顧客が他の選択肢よりあなたを選ぶ理由'],
        ['トレードオフ', '1 つの道を選ぶと別の道が閉じる。まねする競合は何かを手放す必要がある'],
        ['目標と戦略', '「20% 成長」は目標。そこへ至る選択が戦略']
      ],
      pitfalls: [
        '目標やプロジェクトの一覧を戦略と呼ぶ。',
        '全員を満足させようと「やらない」を避け、予算と人が薄く広がる。',
        '「品質」「顧客第一」など、どの競合も反対しない言葉を選ぶ。',
        'カスケードを一度書いたきりで、能力や仕組みが合っているか確認しない。'
      ],
      uses: [
        '年間計画：選んだ「どこで戦うか」「どう勝つか」への適合度でプロジェクトを順位づける。',
        'チームの憲章：同じ 5 つの問いは、会社だけでなく部門にも使える。',
        'チームを重点から引き離す顧客の依頼に「やらない」と答える。'
      ],
      interview: [
        { q: '本当の戦略と目標の一覧をどう見分けますか？', a: '戦略は代償のある選択をします。どこで戦い、どこで戦わないか、顧客がなぜ選ぶかを示します。目標は結果を示すだけです。理にかなった競合が逆を選びうるかを問うて確かめます。' },
        { q: 'チームに 8 つのプロジェクトがあり、予算は 3 つ分です。どう選びますか？', a: 'まず「どこで戦うか」「どう勝つか」を合意します。次に各プロジェクトを適合度と費用で採点し、同じ優位を強めるものを選び、残りには理由を添えてはっきり「やらない」と伝えます。' }
      ]
    },
    'business-model-canvas': {
      facts: [
        ['ビジネスモデル', '組織が価値を生み、届け、受け取る方法'],
        ['顧客セグメント', '同じニーズを持つグループ。利用者と支払者は違うことがある'],
        ['価値提案', '顧客の用事や悩みを解決する便益のまとまり'],
        ['固定費', '短期的には数量で変わらない費用（家賃、給与）'],
        ['変動費', '1 単位売るごとに増える費用（食材、容器）']
      ],
      pitfalls: [
        '左側から埋め、手持ちのものに合わせて顧客をでっち上げる。',
        '顧客セグメントに「全員」と書く。',
        '利用者と購入者が違うのに、実際に誰が払うかを書かない。',
        'キャンバスを顧客で検証する仮説ではなく、一度きりの書類として扱う。'
      ],
      uses: [
        '新しい事業アイデアを最初に話し合うための 1 枚の要約。',
        '自社と競合のモデルをブロックごとに比べ、どこが違うかを見る。',
        '変化の計画：今のキャンバスと目指すキャンバスを並べて描く。'
      ],
      interview: [
        { q: 'ビジネスモデル・キャンバスはどこから埋めますか？ なぜですか？', a: '顧客セグメントと価値提案からです。左側のブロックはすべてそれに奉仕するためにあるからです。次にチャネル、関係、収益、最後にリソース、活動、パートナー、コストです。' },
        { q: 'キャンバスがうまく示せないことは何ですか？', a: '競争、時間に沿った数字、手順の順番です。決める前に、簡単な利益モデルと競合の分析を組み合わせます。' }
      ]
    },
    'unit-economics': {
      facts: [
        ['ユニットエコノミクス', '1 単位（1 製品、1 注文、1 顧客）あたりの売上とコスト'],
        ['貢献利益', '価格 − 1 単位の変動費。1 件の販売が固定費の回収にどれだけ貢献するか'],
        ['貢献利益率', '貢献利益 ÷ 価格（ここでは ¥360 ÷ ¥900 = 40%）'],
        ['損益分岐点の数量', '固定費 ÷ 1 単位の貢献利益'],
        ['オペレーティング・レバレッジ', '固定費が大きいと、損益分岐点を超えると利益が急増し、下回ると急減する']
      ],
      pitfalls: [
        '価格を食材費だけと比べ、容器、配送、決済手数料を忘れる。',
        'すべての費用を固定費、またはすべてを変動費として扱う。',
        '利益の減少を補うのにどれだけ販売増が必要かを確かめずに値下げする。',
        '損益分岐点を一度だけ計算する。価格、コスト、商品構成が変わるたびに動く。'
      ],
      uses: [
        '割引キャンペーンが元を取れるかを判断する。',
        '配達の最低注文額を決め、1 件ごとに費用を回収する。',
        '固定設備に投資する前に新しい製品ラインを確認する。'
      ],
      interview: [
        { q: '価格 ¥900、変動費 ¥540、固定費が月 ¥2.88M の製品の損益分岐点は？', a: '貢献利益は 1 単位 ¥360 なので、損益分岐点は ¥2,880,000 ÷ ¥360 = 月 8,000 単位です。' },
        { q: '10% の値下げが危険なことがあるのはなぜですか？', a: '値下げ分はそのまま貢献利益から引かれるからです。利益率 40% で ¥900 から ¥100 下げると貢献利益の 28% が消え、同じだけ稼ぐには約 38% 多く売る必要があります。' }
      ]
    },
    'revenue-models': {
      facts: [
        ['買い切り販売', '顧客が 1 回払って製品を所有する'],
        ['サブスクリプション', '継続利用のための定期的な支払い。継続収益'],
        ['解約率（チャーン）', '一定期間（多くは 1 か月）に離れる顧客の割合'],
        ['フリーミアム', '基本版は無料で、アップグレードが有料。通常、払うのは一部'],
        ['従量課金', '使った量に応じた価格（呼び出し、GB、乗車ごと）'],
        ['手数料率（テイクレート）', 'マーケットプレイスが各取引から受け取る手数料']
      ],
      pitfalls: [
        '顧客が製品を 1 回しか必要としないのに、サブスクリプションをまねる。',
        '解約を無視する：解約率が高いサブスクリプションは買い切りより稼げないことがある。',
        '1 人あたり広告収入を確かめずに、広告モデルで無料利用者を顧客として数える。',
        '既存顧客のモデルを、予告も納得できる理由もなく変える。'
      ],
      uses: [
        '安定して予測しやすい収益のため、ソフトウェアがライセンスからサブスクリプションに移る。',
        '小さな顧客が安く始められるよう、クラウドサービスが使用量で課金する。',
        'マーケットプレイスが、販売が成立したときだけ手数料を取る。'
      ],
      interview: [
        { q: 'サブスクリプションが合わないのはどんなときですか？', a: '顧客が価値を 1 回だけ得る（結婚式のアルバム、一度きりの修理）か、めったに使わないときです。すぐ解約され、解約が売上を食います。買い切りや従量課金の方が合います。' },
        { q: '投資家が継続収益を高く評価することが多いのはなぜですか？', a: '予測しやすいからです。毎月、前月の売上の大部分を持って始められるので、支出を計画できます。ただし解約率が低い場合に限ります。' }
      ]
    }
  });
})();
