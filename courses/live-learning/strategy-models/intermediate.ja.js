/* Strategy & Business Models track: Intermediate lessons (level 'mid'):
 * Porter's five forces, generic strategies on a value map, SWOT turned into actions (TOWS).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of the notes in `code`.
 * Steps build on each other; a jump replays every earlier step with transitions off.
 * Every number on stage comes from the data at the top of each lesson and is checked (throws on drift).
 * People, companies and figures are fictional examples. Every class and id starts with stm2- (CSS: intermediate.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];

  /* ======================= 5. Five Forces ======================= */
  /* [title, score central Tokyo, reason, score suburban stations, reason, x, y] score 1 (weak) .. 5 (strong) */
  var FF = [
    ['競合間の競争', 5, '事業者が数十社、価格競争', 2, '各駅の近くには事業者が数社だけ', 290, 150],
    ['新規参入', 3, 'フロアは借りやすいが、内装に費用がかかる', 3, '同じ：参入は依然として容易', 290, 14],
    ['代替品', 4, 'カフェ、在宅勤務、オフィスの空き席', 3, '住まいが狭く、在宅勤務がしにくい', 290, 286],
    ['買い手の交渉力', 3, '会員は毎月乗り換えられ、大企業は値切る', 3, '月額の小口会員が多い', 560, 150],
    ['売り手の交渉力', 4, '一等地の家主が高い賃料を決める', 2, '空き店舗が多く、賃料は低め', 20, 150]
  ];
  var avg = function (col) { return FF.reduce(function (s, f) { return s + f[col]; }, 0) / FF.length; };
  var AVG1 = avg(1), AVG2 = avg(3);
  if (Math.abs(AVG1 - 3.8) > 1e-9 || Math.abs(AVG2 - 2.6) > 1e-9) throw new Error('five-forces: data drifted');
  var mTone = function (n) { return n >= 4 ? 'red' : n === 3 ? 'amber' : 'green'; };
  var ffCard = function (f, k) {
    return I('stm2-ff-c' + k, f[5], f[6], '<div class="hd">' + f[0] + '</div>' +
      (k === 0 ? '<div class="stm2-ind">東京のコワーキングスペース</div>' : '') +
      '<div class="stm2-meter"><i id="stm2-ff-m' + k + '"></i></div>' +
      '<div class="stm2-why hidden" id="stm2-ff-w' + k + '">' + f[2] + '</div>' +
      '<div class="stm2-why stm2-off" id="stm2-ff-v' + k + '">' + f[4] + '</div>', { w: 220, cls: 'card gray stm2-ff hidden' });
  };
  var setF = function (a, k, n) {
    a.css('stm2-ff-m' + k, 'width', (n * 20) + '%'); tone(a, 'stm2-ff-c' + k, mTone(n));
  };
  var ffShow = function (a, k) { a.show('stm2-ff-c' + k + ' stm2-ff-w' + k); setF(a, k, FF[k][1]); a.flash('stm2-ff-c' + k); };
  S.push({
    level: 'mid', id: 'five-forces', title: '5 つの力：その業界はどれほど厳しいか？', pillar: '分析', file: 'five-forces.md',
    tag: '5 つの力が、業界が<b>参加企業に残す利益</b>の大きさを決めます。',
    code: [
      '# 5 つの力',
      'なぜ業界によって利益に差があるのか？',
      'Michael Porter（1979）：5 つの力が利益を圧迫する',
      '',
      '# 5 つの力（1 = 弱い、5 = 強い）',
      '- 既存の競合間の競争',
      '- 新規参入の脅威',
      '- 代替品の脅威',
      '- 買い手の交渉力',
      '- 売り手（供給者）の交渉力',
      '',
      '# 東京都心のコワーキング',
      '- 平均圧力 5 点中 3.8：厳しい場所',
      '',
      '# セグメントを変える',
      '- 郊外の駅近くのブース：5 点中 2.6',
      '- 同じ業界でも、力は弱い',
      '',
      '# 使い方',
      '- 感覚ではなく証拠で各力を採点する',
      '- 力が弱いセグメントを探す'
    ].join('\n'),
    html:
      svg(
        wire('stm2-ff-a1', 'M 400 104 L 400 146', {}) +
        wire('stm2-ff-a2', 'M 400 284 L 400 246', {}) +
        wire('stm2-ff-a3', 'M 556 196 L 514 196', {}) +
        wire('stm2-ff-a4', 'M 244 196 L 286 196', {})
      ) +
      FF.map(ffCard).join('') +
      I('stm2-ff-score', 20, 14, '<div class="hd">利益への圧力</div><div class="stm2-big"><b id="stm2-ff-avg">3.8</b> / 5</div>' +
        '<div class="stm2-meter"><i id="stm2-ff-am"></i></div>', { w: 220, cls: 'card gray hidden' }) +
      I('stm2-ff-seg', 560, 14, '<div class="hd">セグメント</div><div class="stm2-ind" id="stm2-ff-sn">東京都心、すべての客層</div>',
        { w: 220, cls: 'card blue hidden' }) +
      moral('stm2-ff-moral', '力が弱い場所を選ぶ'),
    steps: [
      { line: [0, 1, 2], say: '<b>東京のコワーキングスペース</b>：参入する価値のある業界でしょうか？ Porter の<b>5 つの力</b>がそれに答えます。', run: function (a) {
        a.show('stm2-ff-c0 stm2-ff-seg'); a.css('stm2-ff-m0', 'width', '0%');
      }, wait: 3400 },
      { line: [4, 5], say: '<b>競合間の競争</b>は激しく、数十の事業者が価格で戦っています。強い力：<b>5 点中 5</b>。', run: function (a) {
        ffShow(a, 0);
      }, wait: 3400 },
      { line: [6], say: '<b>新規参入</b>：誰でもフロアを借りられますが、内装には費用がかかります。中程度の力：3。', run: function (a) {
        ffShow(a, 1); a.draw('stm2-ff-a1');
      }, wait: 3400 },
      { line: [7], say: '<b>代替品</b>は同じ用事を別の方法で満たします。カフェ、在宅勤務、オフィスの空き席です。強い：4。', run: function (a) {
        ffShow(a, 2); a.draw('stm2-ff-a2');
      }, wait: 3600 },
      { line: [8], say: '<b>買い手</b>は毎月解約でき、大企業は強く値切ります。中程度の力：3。', run: function (a) {
        ffShow(a, 3); a.draw('stm2-ff-a3');
      }, wait: 3400 },
      { line: [9], say: '<b>売り手</b>：一等地の家主が最大のコストである賃料を決めます。強い：4。', run: function (a) {
        ffShow(a, 4); a.draw('stm2-ff-a4');
      }, wait: 3400 },
      { line: [11, 12], say: '平均圧力：<b>5 点中 3.8</b>。事業者の手に渡る前に、5 つの力が利益の大半を持っていきます。', run: function (a) {
        a.show('stm2-ff-score'); a.css('stm2-ff-am', 'width', (AVG1 * 20) + '%'); tone(a, 'stm2-ff-score', 'red');
      }, wait: 3800 },
      { line: [14, 15, 16], say: '次に<b>セグメント</b>を見ます。郊外の駅近くの小さなブースです。競合が少なく賃料が安いので、圧力は <b>2.6</b> に下がります。', run: function (a) {
        a.set('stm2-ff-sn', '郊外の駅近くのブース');
        FF.forEach(function (f, k) { a.add('stm2-ff-w' + k, 'stm2-off'); a.rm('stm2-ff-v' + k, 'stm2-off'); setF(a, k, f[3]); });
        a.text('stm2-ff-avg', '2.6'); a.css('stm2-ff-am', 'width', (AVG2 * 20) + '%'); tone(a, 'stm2-ff-score', 'amber');
      }, wait: 4400 },
      { line: [18, 19, 20], say: '各力を証拠で採点し、力が<b>弱い</b>場所を選びましょう。', run: function (a) {
        a.show('stm2-ff-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. Cost, Difference or Focus ======================= */
  /* [name, price ¥, value score 0-10, cost per bowl ¥] */
  var RA = [
    ['Men-Ya Quick', 500, 4, 380],
    ['Kumo Ramen', 1400, 9, 900],
    ['Hana Vegan Ramen', 1200, 8, 800],
    ['Midway Ramen', 950, 4.5, 820]
  ];
  var fair = function (p) { return (p - 400) / 120; };          /* fair-value line: value 0 at ¥400, 10 at ¥1,600 */
  var mx = function (p) { return 60 + (p - 400) / 1200 * 400; };
  var my = function (v) { return 340 - v * 30; };
  var MARG = RA.map(function (r) { return r[1] - r[3]; });
  var PCT = RA.map(function (r, k) { return Math.round(MARG[k] / r[1] * 100); });
  var ABOVE = RA.map(function (r) { return r[2] > fair(r[1]); });
  if (MARG.join() !== '120,500,400,130' || PCT.join() !== '24,36,33,14' || ABOVE.join() !== 'true,true,true,false') throw new Error('generic-strategies: data drifted');
  var RT = ['blue', 'purple', 'green', 'red'];
  var BS = 165 / 1400;
  var raDots = RA.map(function (r, k) {
    return I('stm2-gs-d' + k, mx(r[1]) - 7, my(r[2]) - 7, '', { w: 14, h: 14, cls: 'stm2-dot ' + RT[k] + ' hidden' }) +
      I('stm2-gs-n' + k, mx(r[1]) + (k === 0 || k === 3 ? 12 : -150), my(r[2]) - 8, r[0], { w: 140, cls: 'stm2-dl ' + RT[k] + (k === 0 || k === 3 ? '' : ' stm2-r') + ' hidden' });
  }).join('');
  var raBars = RA.map(function (r, k) {
    return I('stm2-gs-b' + k, 510, 36 + k * 48, '<div class="stm2-bl"><b>' + r[0] + '</b><span>¥' + r[1].toLocaleString('en-US') + '</span></div>' +
      '<div class="stm2-mb"><i class="stm2-cost" style="width:' + (r[3] * BS).toFixed(1) + 'px"></i><i class="stm2-marg" style="width:' + (MARG[k] * BS).toFixed(1) + 'px"></i>' +
      '<em>+¥' + MARG[k] + ' · ' + PCT[k] + '%</em></div>', { w: 252, cls: 'stm2-brow ' + RT[k] + ' hidden' });
  }).join('');
  S.push({
    level: 'mid', id: 'generic-strategies', title: 'コスト、差別化、集中', pillar: 'ポジショニング', file: 'generic-strategies.md',
    tag: '<b>最低コスト</b>で勝つか、<b>違い</b>で勝つか、ニッチに<b>集中</b>して勝つか。中途半端は危険です。',
    code: [
      '# 競争の基本戦略',
      '顧客は価格と価値を比べる',
      '適正価値線より上 = お得',
      '',
      '# コスト・リーダーシップ',
      '- 最安値なので、最低コストが必要',
      '- 1 杯あたりの利益は薄く、量で稼ぐ',
      '',
      '# 差別化',
      '- 高くても払いたくなる独自の価値',
      '- 高価格で高いコストをまかなう',
      '',
      '# 集中',
      '- 1 つの狭いセグメントにとことん応える',
      '- 低コストでも、違いでもよい',
      '',
      '# 中途半端（スタック・イン・ザ・ミドル）',
      '- 最安でも最良でもない：線より下',
      '- 利益は薄く、選ばれる理由もない',
      '',
      '# 出典',
      '- Michael Porter、『Competitive Strategy』（1980）',
      '- 両方で勝つ企業もあるが、本物の強みが必要'
    ].join('\n'),
    html:
      I('stm2-gs-map', 20, 14, '', { w: 470, h: 372, cls: 'stm2-map hidden' }) +
      svg(
        wire('stm2-gs-ax', 'M 60 34 L 60 340 L 470 340', { cls: 'stm2-axis', marker: 'none' }) +
        wire('stm2-gs-fv', 'M ' + mx(400) + ' ' + my(0) + ' L ' + mx(1600) + ' ' + my(10), { cls: 'stm2-fv dashed', marker: 'none' }) +
        wire('stm2-gs-up', 'M ' + mx(950) + ' ' + (my(4.5) - 10) + ' L ' + mx(950) + ' ' + my(7.2), { cls: 'stm2-esc' }) +
        wire('stm2-gs-lf', 'M ' + (mx(950) - 10) + ' ' + my(4.5) + ' L ' + mx(700) + ' ' + my(4.5), { cls: 'stm2-esc' })
      ) +
      I('stm2-gs-yl', 24, 30, '価値 ↑', { w: 80, cls: 'stm2-axl hidden' }) +
      I('stm2-gs-xl', 300, 348, '価格 →', { w: 170, cls: 'stm2-axl stm2-r hidden' }) +
      I('stm2-gs-fl', 372, 124, '適正価値', { w: 100, cls: 'stm2-fvl hidden' }) +
      I('stm2-gs-ring', mx(1200) - 30, my(8) - 30, '', { w: 60, h: 60, cls: 'stm2-ring hidden' }) +
      raDots + raBars +
      I('stm2-gs-stuck', 250, 224, '中途半端', { w: 150, cls: 'stm2-tag red hidden' }) +
      I('stm2-gs-grid', 510, 236, '<div class="stm2-g stm2-g0"><b>コスト・リーダーシップ</b><span>Men-Ya Quick</span></div>' +
        '<div class="stm2-g stm2-g1"><b>差別化</b><span>Kumo Ramen</span></div>' +
        '<div class="stm2-g stm2-g2"><b>コスト集中</b><span>—</span></div>' +
        '<div class="stm2-g stm2-g3"><b>差別化集中</b><span>Hana Vegan</span></div>' +
        '', { w: 270, h: 150, cls: 'stm2-grid hidden' }) +
      I('stm2-gs-hy', 110, 20, '両方を狙うには、規模や技術などの本物の強みが必要', { w: 400, cls: 'stm2-note hidden' }) +
      moral('stm2-gs-moral', '最安になるか、違いを出すか、ニッチを押さえるか'),
    steps: [
      { line: [0, 1, 2], say: 'ある街の 4 つのラーメンチェーン。顧客は<b>価格</b>と<b>価値</b>を比べます。点線より上ならお得です。', run: function (a) {
        a.show('stm2-gs-map stm2-gs-yl stm2-gs-xl stm2-gs-fl'); a.draw('stm2-gs-ax stm2-gs-fv');
      }, wait: 3600 },
      { line: [4, 5, 6], say: '<b>Men-Ya Quick</b> はコストリーダーで、1 杯 ¥500。手元に残るのは ¥120 だけなので、<b>最低のコスト</b>と大きな販売量が必要です。', run: function (a) {
        a.show('stm2-gs-d0 stm2-gs-n0 stm2-gs-b0'); a.flash('stm2-gs-d0');
      }, wait: 4000 },
      { line: [8, 9, 10], say: '<b>Kumo Ramen</b> は差別化します。濃厚なスープと有名シェフ。客は ¥1,400 を払い、<b>1 杯 ¥500</b> が残ります。', run: function (a) {
        a.show('stm2-gs-d1 stm2-gs-n1 stm2-gs-b1'); a.flash('stm2-gs-d1');
      }, wait: 3800 },
      { line: [12, 13, 14], say: '<b>Hana Vegan Ramen</b> はヴィーガンという狭いグループに集中し、誰よりもよく応えます。利益率は 33%。', run: function (a) {
        a.show('stm2-gs-d2 stm2-gs-n2 stm2-gs-b2 stm2-gs-ring'); a.flash('stm2-gs-d2');
      }, wait: 3800 },
      { line: [16, 17, 18], say: '<b>Midway Ramen</b> は最安でも最良でもありません。線の下にいて、残るのは <b>¥130</b> だけ。中途半端です。', run: function (a) {
        a.show('stm2-gs-d3 stm2-gs-n3 stm2-gs-b3 stm2-gs-stuck'); a.flash('stm2-gs-d3');
      }, wait: 4000 },
      { line: [21], say: 'Porter のマトリクス：<b>コスト</b>か<b>違い</b>での優位を、広い市場か<b>狭い</b>市場に向けます。', run: function (a) {
        a.show('stm2-gs-grid');
      }, wait: 3800 },
      { line: [18], say: 'Midway の出口は 2 つ。本物の価値を足して<b>上</b>へ動くか、コストを削って<b>左</b>の低価格へ動くかです。', run: function (a) {
        a.draw('stm2-gs-up stm2-gs-lf'); a.flash('stm2-gs-d3');
      }, wait: 3600 },
      { line: [22], say: 'コストと価値の両方で勝つ企業もありますが、規模やより優れた技術のような<b>本物の強み</b>がある場合だけです。', run: function (a) {
        a.show('stm2-gs-hy');
      }, wait: 3400 },
      { say: '<b>最安</b>になるか、<b>違い</b>を出すか、<b>ニッチ</b>を押さえましょう。', run: function (a) {
        a.show('stm2-gs-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 7. From SWOT to Actions ======================= */
  var SW = [
    ['強み', '内部 · プラス', ['S1 静かで航続距離の長いモーター', 'S2 忠実な自転車店 140 店'], 20, 40, 'green'],
    ['弱み', '内部 · マイナス', ['W1 ネットでの知名度が低い', 'W2 価格が競合より 20% 高い'], 205, 40, 'red'],
    ['機会', '外部 · プラス', ['O1 サイクルツーリズムが拡大', 'O2 高齢の利用者が電動アシストを求める'], 20, 200, 'blue'],
    ['脅威', '外部 · マイナス', ['T1 安い輸入 e バイク', 'T2 バッテリー価格の上昇'], 205, 200, 'amber']
  ];
  /* [label, action, impact 1-5, ease 1-5, items it links: [cell, item]] */
  var TW = [
    ['SO · 強み × 機会', '観光地向けのレンタル車両', 5, 3, [[0, 0], [2, 0]]],
    ['ST · 強み × 脅威', '販売店での 3 年保守プラン', 4, 5, [[0, 1], [3, 0]]],
    ['WO · 弱み × 機会', 'シニアのサイクリングクラブと試乗会', 4, 4, [[1, 0], [2, 1]]],
    ['WT · 弱み × 脅威', 'バッテリーのリースで初期価格を下げる', 3, 2, [[1, 1], [3, 1]]]
  ];
  var SC = TW.map(function (t) { return t[2] * t[3]; });
  var ORDER = SC.map(function (s, k) { return k; }).sort(function (x, y) { return SC[y] - SC[x]; });
  if (SC.join() !== '15,20,16,6' || ORDER[0] !== 1 || ORDER[1] !== 2) throw new Error('swot-tows: data drifted');
  var swHtml = SW.map(function (c, k) {
    return I('stm2-sw-c' + k, c[3], c[4], '<div class="hd">' + c[0] + '</div><div class="stm2-swsub">' + c[1] + '</div>' +
      c[2].map(function (t, j) { return '<div class="stm2-it hidden" id="stm2-sw-i' + k + j + '">' + t + '</div>'; }).join(''),
      { w: 175, h: 150, cls: 'card gray stm2-sw hidden' });
  }).join('');
  var twHtml = TW.map(function (t, k) {
    return I('stm2-sw-t' + k, 400, 40 + k * 78, '<div class="hd">' + t[0] + '</div><div class="stm2-act">' + t[1] + '</div>' +
      '<div class="stm2-score hidden" id="stm2-sw-s' + k + '">インパクト ' + t[2] + ' × 実行しやすさ ' + t[3] + ' = <b>' + SC[k] + '</b></div>' +
      '<span class="stm2-first hidden" id="stm2-sw-f' + k + '">最優先</span>', { w: 380, cls: 'card gray stm2-tw hidden' });
  }).join('');
  var link = function (a, k) {
    a.rm('stm2-sw-i00 stm2-sw-i01 stm2-sw-i10 stm2-sw-i11 stm2-sw-i20 stm2-sw-i21 stm2-sw-i30 stm2-sw-i31', 'stm2-hi');
    TW[k][4].forEach(function (p) { a.add('stm2-sw-i' + p[0] + p[1], 'stm2-hi'); });
    a.show('stm2-sw-t' + k); tone(a, 'stm2-sw-t' + k, 'purple'); a.flash('stm2-sw-t' + k);
  };
  S.push({
    level: 'mid', id: 'swot-tows', title: 'SWOT から行動へ', pillar: '分析', file: 'swot-tows.md',
    tag: 'SWOT の一覧は出発点にすぎません。箱を<b>組み合わせて</b>行動を作り、<b>順位</b>をつけます。',
    code: [
      '# SWOT',
      'Hikari Bikes：静岡の e バイクメーカー',
      '',
      '# 社内',
      '- 強み：他社よりうまくできること',
      '- 弱み：足りないところ',
      '',
      '# 社外',
      '- 機会：活かせる変化',
      '- 脅威：害になりうる変化',
      '',
      '# TOWS：箱を組み合わせる',
      '- SO：強みで機会をつかむ',
      '- ST：強みで脅威を防ぐ',
      '- WO：機会を使って弱みを補う',
      '- WT：両方が重なる所で被害を抑える',
      '',
      '# 順位づけ',
      '- インパクト（1〜5）× 実行しやすさ（1〜5）',
      '- 上位 2 つを先に：20 と 16'
    ].join('\n'),
    html:
      I('stm2-sw-hd', 20, 12, 'Hikari Bikes · SWOT', { w: 360, cls: 'stm2-cap hidden' }) +
      I('stm2-sw-th', 400, 12, 'TOWS · 行動', { w: 380, cls: 'stm2-cap hidden' }) +
      swHtml + twHtml +
      moral('stm2-sw-moral', '箱を組み合わせ、行動に順位をつける'),
    steps: [
      { line: [0, 1], say: '<b>Hikari Bikes</b> は静岡で e バイクを作っています。SWOT には 4 つの箱があり、2 つは社<b>内</b>、2 つは社<b>外</b>です。', run: function (a) {
        a.show('stm2-sw-hd stm2-sw-c0 stm2-sw-c1 stm2-sw-c2 stm2-sw-c3');
      }, wait: 3600 },
      { line: [3, 4, 5], say: '社内：<b>強み</b>は静かで航続距離の長いモーターと、忠実な自転車店 140 店。<b>弱み</b>はネットでの知名度の低さと、競合より 20% 高い価格です。', run: function (a) {
        a.show('stm2-sw-i00 stm2-sw-i01'); tone(a, 'stm2-sw-c0', 'green');
        a.later(600, function () { a.show('stm2-sw-i10 stm2-sw-i11'); tone(a, 'stm2-sw-c1', 'red'); });
      }, wait: 4400 },
      { line: [7, 8], say: '<b>機会</b>は外からやって来ます。サイクルツーリズムの拡大と、坂道で電動の助けがほしい高齢の利用者です。', run: function (a) {
        a.show('stm2-sw-i20 stm2-sw-i21'); tone(a, 'stm2-sw-c2', 'blue');
      }, wait: 3600 },
      { line: [9], say: '<b>脅威</b>：安い輸入 e バイクと、上がり続けるバッテリー価格です。', run: function (a) {
        a.show('stm2-sw-i30 stm2-sw-i31'); tone(a, 'stm2-sw-c3', 'amber');
      }, wait: 3400 },
      { line: [11, 12], say: '一覧は計画ではありません。<b>TOWS</b> は箱を組み合わせます。SO：航続距離の長いモーターを<b>観光地のレンタル車両</b>に使います。', run: function (a) {
        a.show('stm2-sw-th'); link(a, 0);
      }, wait: 4000 },
      { line: [13], say: 'ST：140 の販売店は<b>3 年保守プラン</b>を提供できます。安い輸入品にはまねできません。', run: function (a) {
        link(a, 1);
      }, wait: 3600 },
      { line: [14], say: 'WO：シニアのサイクリングクラブとの<b>試乗会</b>で、買い手がすでにいる場所でブランドを育てます。', run: function (a) {
        link(a, 2);
      }, wait: 3400 },
      { line: [15], say: 'WT：<b>バッテリーのリース</b>で初期価格を下げ、バッテリーのリスクを利用者から移します。', run: function (a) {
        link(a, 3);
      }, wait: 3400 },
      { line: [17, 18, 19], say: '<b>インパクト × 実行しやすさ</b>で順位をつけます。保守プラン（20）と試乗会（16）が先、残りは後回しです。', run: function (a) {
        a.rm('stm2-sw-i00 stm2-sw-i01 stm2-sw-i10 stm2-sw-i11 stm2-sw-i20 stm2-sw-i21 stm2-sw-i30 stm2-sw-i31', 'stm2-hi');
        TW.forEach(function (t, k) { a.show('stm2-sw-s' + k); tone(a, 'stm2-sw-t' + k, 'gray'); });
        [ORDER[0], ORDER[1]].forEach(function (k) { tone(a, 'stm2-sw-t' + k, 'green'); a.show('stm2-sw-f' + k); });
      }, wait: 4000 },
      { say: '箱を<b>組み合わせ</b>、行動に<b>順位</b>をつけましょう。', run: function (a) {
        a.show('stm2-sw-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'five-forces': {
      facts: [
        ['5 つの力', '競合間の競争、新規参入、代替品、買い手の交渉力、売り手の交渉力（Michael Porter、1979）'],
        ['参入障壁', '新規参入を難しくするもの：規模、許認可、ブランド、ネットワーク、資本'],
        ['代替品', '同じ用事を満たす別の製品（出張の代わりのビデオ会議）'],
        ['買い手の交渉力', '買い手が少ない、大きい、または安く乗り換えられるときに強い'],
        ['売り手の交渉力', '供給者が少ない、またはその投入物が重要で替えがきかないときに強い']
      ],
      pitfalls: [
        '競合の数、スイッチングコスト、価格の推移などの証拠ではなく、感覚で力を採点する。',
        '業界を広く（「食品」）または狭く（「1 本の通りのヴィーガンラーメン」）とりすぎる。',
        '結果を固定したものとみなす：規制、技術、新しいプレーヤーが力を変える。',
        '分析対象は業界だと忘れる。自社の強みはその後で考える。'
      ],
      uses: [
        '事業計画を書く前に、新しい市場に参入する価値があるか確かめる。',
        'ある業界の利益率がなぜ高い（低い）かを投資家に説明する。',
        '競合が少なく供給者が弱いセグメントを見つける。'
      ],
      interview: [
        { q: 'フードデリバリーアプリなら、まずどの力を見ますか？', a: '競合間の競争と買い手の交渉力です。複数のアプリが割引で競い、顧客も飲食店も簡単に乗り換えます。労働ルールが変わるにつれ、配達員の交渉力も重要になります。' },
        { q: '会社は強い力をどう弱められますか？', a: 'スイッチングコストを上げて買い手の力を弱める、長期契約を結ぶか供給者を増やす、新規参入者がまねできない規模やネットワークを築く、または力が弱いセグメントに移ることです。' }
      ]
    },
    'generic-strategies': {
      facts: [
        ['コスト・リーダーシップ', '最も低いコストで生産し、低価格でも利益を出すこと'],
        ['差別化', '顧客が高い価格を払うほど価値を感じるものを提供すること'],
        ['集中', '狭いセグメントに、コストか違いの優位で応えること'],
        ['中途半端', 'コストでも違いでも明確な優位がない企業への Porter の警告'],
        ['バリューマップ', '価格と知覚価値の図。適正価値線は釣り合った取引を示す']
      ],
      pitfalls: [
        'コストが低くないのに値下げする：利益が消え、競合も同じ価格に合わせる。',
        '顧客が気づかない、またはお金を払わないのに「差別化している」と言う。',
        '事業を支えるには小さすぎるニッチを選ぶ。',
        '強い地位が続くと考える：競合は時間とともに機能やコストの工夫をまねる。'
      ],
      uses: [
        '低価格の競合が市場に入ってきたときの対応を決める。',
        '新製品の価格を、顧客が感じる価値と照らし合わせる。',
        '会社が高級ブランドを残す（やめる）理由を説明する。'
      ],
      interview: [
        { q: 'ある市場で最安でも最良でもないチェーンに、どう助言しますか？', a: '方向を決めることです。顧客がお金を払う価値を見つけて投資するか、業務を見直してコストを下げ、低価格にするか。あるいは一番よく応えられるセグメントに集中します。中途半端なままでは利益は薄いままです。' },
        { q: '低コストと差別化を両立できますか？', a: 'ときにはできます。規模、優れた技術、コストを下げつつ価値を足す賢いプロセスなど、本物の強みがある場合です。それがなければ、両方を狙うとどちらも中途半端になりがちです。' }
      ]
    },
    'swot-tows': {
      facts: [
        ['SWOT', '強みと弱み（内部）、機会と脅威（外部）'],
        ['TOWS マトリクス', 'SWOT の箱を組み合わせ、SO・ST・WO・WT の 4 種類の行動を作る'],
        ['内部要因', '会社がコントロールできるもの：スキル、資産、コスト、ブランド'],
        ['外部要因', '会社がコントロールできないもの：市場、競合、法律、技術'],
        ['インパクト × 実行しやすさ', '行動を手早く順位づける方法。上位は実データで確認する']
      ],
      pitfalls: [
        '何も決められない、あいまいな項目（「良い人材」）の長い一覧。',
        '「アプリを作れる」のような内部の項目を機会に入れる。',
        '一覧で止まり、行動と担当者に落とし込まない。',
        'インパクトと手間の証拠ではなく、熱意で順位をつける。'
      ],
      uses: [
        '計画ワークショップ：20 分で SWOT、次に TOWS の組み合わせで行動を探す。',
        '顧客との打ち合わせ準備：顧客の SWOT で自社が役立てる所がわかる。',
        '個人のキャリア計画：自分の強みと求人市場のチャンスを照らし合わせる。'
      ],
      interview: [
        { q: 'SWOT の主な弱点は何ですか？', a: '状況を描くだけで、決めないことです。項目はあいまいで順位もないことが多い。箱を組み合わせて行動にし（TOWS）、証拠を足し、インパクトと実行しやすさで順位をつけて補います。' },
        { q: 'ST の行動の例を挙げてください。', a: '強みで脅威を防ぐことです。例えば、広い修理網を持つメーカーが、安い輸入品が来たときに長期保守プランを出すことです。' }
      ]
    }
  });
})();
