/* Marketing Basics & Digital Marketing track: Foundations lessons (level 'core').
 * 1. What marketing really does (need, 4Ps, exchange)  2. Segment, target, position  3. The customer funnel.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; step `line` numbers are 0-indexed note lines.
 * Steps build on each other and every step sets its own end state (a.later runs at once while jumping),
 * so a deep link lands on the same picture as playback. Every number on stage comes from the data arrays
 * at the top of each lesson, checked by a throw. Ids start with mkb1-, shared classes with mkb- (core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var card = function (id, x, y, w, hd, body, t, extra) {
    return I(id, x, y, (hd ? '<div class="hd">' + hd + '</div>' : '') + body, { w: w, cls: 'card ' + (t || 'gray') + ' hidden ' + (extra || '') });
  };
  var ln = function (html, id) { return '<div class="mkb-ln"' + (id ? ' id="' + id + '"' : '') + '>' + html + '</div>'; };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var S = [];

  /* ======================= 1. What Marketing Really Does ======================= */
  var PRICE = 1800, SUB = 1600;
  var DISC = PRICE - SUB;
  if (DISC !== 200 || Math.round(DISC / PRICE * 100) !== 11) throw new Error('marketing-value: data drifted');
  S.push({
    level: 'core', id: 'marketing-value', title: 'マーケティングが本当にすること', pillar: '基礎', file: 'marketing-value.md',
    tag: 'マーケティングは<b>顧客のニーズ</b>から始まり、製品・価格・流通・販促をそれに合わせて形づくります。',
    code: [
      '# マーケティングが本当にすること',
      'ニーズを見つけ、価値を届ける',
      '人が選んでお金を払う価値を',
      '',
      '# 顧客から始める',
      '- 誰なのか？ どんな問題を抱えているか？',
      '- 販売は一部。マーケティングはもっと前から始まる',
      '',
      '# 4P（マーケティング・ミックス）',
      '- Product（製品）：ニーズを解決するもの',
      '- Price（価格）：相手にとっての価値',
      '- Place（流通）：どこで、どう買うか',
      '- Promotion（販促）：どう知ってもらうか',
      '',
      '# 交換',
      '- 価値が顧客へ、お金が戻ってくる',
      '- フィードバックが改善点を教える',
      '',
      '# まとめ',
      '- ニーズが先、製品とメッセージは後'
    ].join('\n'),
    html:
      svg(wire('mkb1-mv-w1', 'M590 262 L214 262', { marker: 'm-arrow' }) + wire('mkb1-mv-w2', 'M214 302 L590 302', { marker: 'm-arrow' })) +
      card('mkb1-mv-aya', 20, 40, 190, '顧客：Aya',
        ln('29 歳、会社員、大阪') + ln('<b>ニーズ：</b>家でおいしいコーヒー', 'mkb1-mv-need') + ln('<b>悩み：</b>カフェに行く時間がない', 'mkb1-mv-pain'), 'blue') +
      card('mkb1-mv-kumo', 590, 40, 190, 'Kumo Roasters',
        ln('大阪の小さな焙煎所') + ln('毎週焙煎する豆') + ln('<b>課題：</b>売上が少ない', 'mkb1-mv-few'), 'amber') +
      card('mkb1-mv-sell', 240, 60, 330, '2 つの始め方',
        ln('<span class="mkb-x">販売：「豆を買って！」</span>', 'mkb1-mv-s0') + ln('<b>マーケティング：</b>「Aya は何が必要で、どう合わせられる？」', 'mkb1-mv-s1'), 'purple') +
      card('mkb1-mv-p0', 232, 40, 165, '製品', ln('200 g の袋、発送 3 日以内に焙煎'), 'green', 'mkb1-p') +
      card('mkb1-mv-p1', 413, 40, 165, '価格', ln(yen(PRICE) + ' ／袋、 ' + yen(SUB) + ' （定期便）'), 'green', 'mkb1-p') +
      card('mkb1-mv-p2', 232, 148, 165, '流通', ln('ネットショップ、郵便受けに入る'), 'green', 'mkb1-p') +
      card('mkb1-mv-p3', 413, 148, 165, '販促', ln('Instagram で淹れ方のコツ + お試し袋'), 'green', 'mkb1-p') +
      I('mkb1-mv-val', 320, 249, '価値：新鮮なコーヒー、外出不要', { cls: 'chip green mkb1-ex hidden' }) +
      I('mkb1-mv-pay', 345, 289, yen(SUB) + ' ／月', { cls: 'chip amber mkb1-ex hidden' }) +
      I('mkb1-mv-fb', 110, 338, '<span class="chip purple">レビュー：「挽いてもらえますか？」</span> <span class="chip green">→ 挽いた豆も用意</span>', { w: 580, cls: 'mkb-chips hidden' }) +
      moral('mkb1-mv-moral', 'ニーズが先、製品とメッセージは後'),
    steps: [
      { line: [0, 1, 2], say: 'Kumo Roasters の豆はおいしいのに、<b>売上が少ない</b>状態です。マーケティングは広告からではなく、<b>誰がこれを必要としているか</b>という問いから始まります。', run: function (a) {
        a.show('mkb1-mv-kumo'); a.flash('mkb1-mv-few');
      }, wait: 3600 },
      { line: [4, 5], say: 'Aya を紹介します。<b>ニーズ</b>は家でおいしいコーヒーを飲むこと、<b>悩み</b>はカフェに行く時間がないことです。', run: function (a) {
        a.show('mkb1-mv-aya'); a.flash('mkb1-mv-need mkb1-mv-pain');
      }, wait: 3400 },
      { line: [6], say: '<b>販売</b>は今あるものを押し出します。<b>マーケティング</b>はもっと前に始まり、提供するものをニーズに合うよう形づくります。', run: function (a) {
        a.show('mkb1-mv-sell'); a.flash('mkb1-mv-s1');
      }, wait: 3600 },
      { line: [8, 9], say: '<b>4P</b> は提供内容を形づくる選択です。<b>製品</b>：発送の直前に焙煎する小さな袋なので、いつも新鮮です。', run: function (a) {
        a.hide('mkb1-mv-sell'); a.show('mkb1-mv-p0'); a.flash('mkb1-mv-p0');
      }, wait: 3600 },
      { line: [10], say: '<b>価格</b>： ' + yen(PRICE) + ' ／袋、定期便なら ' + yen(SUB) + ' 。 ' + yen(DISC) + ' の割引が続けてくれる人へのお礼になります。', run: function (a) {
        a.show('mkb1-mv-p1'); a.flash('mkb1-mv-p1');
      }, wait: 3400 },
      { line: [11], say: '<b>流通</b>：ネットショップと、郵便受けに入る袋。Aya が家にいなくても受け取れるので、悩みが解決します。', run: function (a) {
        a.show('mkb1-mv-p2'); a.flash('mkb1-mv-p2'); a.add('mkb1-mv-pain', 'mkb-good');
      }, wait: 3600 },
      { line: [12], say: '<b>販促</b>：Instagram の淹れ方のコツとお試し袋。Aya のような人が Kumo を見つけ、気軽に試せます。', run: function (a) {
        a.show('mkb1-mv-p3'); a.flash('mkb1-mv-p3'); a.add('mkb1-mv-need', 'mkb-good');
      }, wait: 3600 },
      { line: [14, 15], say: 'ここで<b>交換</b>が起こります。価値が Aya へ届き、毎月お金が Kumo に戻ります。', run: function (a) {
        a.draw('mkb1-mv-w1 mkb1-mv-w2'); a.show('mkb1-mv-val mkb1-mv-pay');
        a.send('mkb1-mv-kumo', 'mkb1-mv-aya', 'コーヒー'); a.later(500, function () { a.send('mkb1-mv-aya', 'mkb1-mv-kumo', yen(SUB), 'ok'); });
      }, wait: 3600 },
      { line: [16], say: '<b>フィードバック</b>が輪を閉じます。レビューが次に直すべき点を教えてくれるので、マーケティングに終わりはありません。', run: function (a) {
        a.show('mkb1-mv-fb'); a.flash('mkb1-mv-fb');
      }, wait: 3400 },
      { line: [18, 19], say: '<b>ニーズ</b>から始めましょう。製品とメッセージはその後です。', run: function (a) {
        a.show('mkb1-mv-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Segment, Target, Position ======================= */
  /* segments: people (thousands), spend a month (yen), tone; one dot = 1,000 buyers */
  var SEG = [
    { n: 12, spend: 1500, t: 'blue', name: '忙しい通勤者', fit: '強い：定期便が合う', cls: 'mkb-good' },
    { n: 5, spend: 3000, t: 'purple', name: 'コーヒー愛好家', fit: '中：珍しい豆が少ない', cls: '' },
    { n: 9, spend: 800, t: 'amber', name: '節約したい学生', fit: '弱い：価格で勝てない', cls: 'mkb-bad' }
  ];
  var MIX = 'CHSCCSHCSCCSHCSCCSCHSCCSHS';
  var KEY = { C: 0, H: 1, S: 2 };
  var cnt = [0, 0, 0];
  MIX.split('').forEach(function (c) { cnt[KEY[c]]++; });
  var market = SEG.map(function (s) { return s.n * 1000 * s.spend; });
  if (MIX.length !== 26 || cnt[0] !== SEG[0].n || cnt[1] !== SEG[1].n || cnt[2] !== SEG[2].n ||
      market[0] !== 18000000 || market[1] !== 15000000 || market[2] !== 7200000) throw new Error('stp-positioning: data drifted');
  var mYen = function (v) { return '¥' + (v / 1e6).toFixed(1) + 'M'; };
  /* dot start positions (mixed grid) and cluster positions per segment */
  var seen = [0, 0, 0];
  var DOTS = MIX.split('').map(function (c, i) {
    var g = KEY[c], k = seen[g]++;
    var cols = g === 0 ? 4 : 3, x0 = [36, 142, 226][g];
    return { g: g, x: 36 + (i % 7) * 38, y: 84 + Math.floor(i / 7) * 34, cx: x0 + (k % cols) * 22, cy: 84 + Math.floor(k / cols) * 22 };
  });
  var dotIds = DOTS.map(function (d, i) { return 'mkb1-sp-d' + i; });
  /* positioning map: convenience (x) and quality (y), 0..10 */
  var RIV = [
    { name: 'インスタントコーヒー', x: 9, y: 2 },
    { name: 'スーパーの豆', x: 7, y: 4 },
    { name: '専門カフェ', x: 2, y: 9 },
    { name: 'カフェチェーンの豆', x: 4, y: 6 }
  ];
  var ME = { x: 8.5, y: 8.5 };
  var px = function (p) { return { l: 46 + p.x * 38, t: 40 + (10 - p.y) * 26 }; };
  var mapPts = RIV.map(function (r, i) {
    var q = px(r);
    return '<i class="mkb1-pt gray" style="left:' + q.l + 'px;top:' + q.t + 'px"></i>' +
      '<span class="mkb1-pl" style="' + (r.x > 6 ? 'right:' + (458 - q.l) + 'px' : 'left:' + (q.l + 12) + 'px') + ';top:' + (q.t - 22) + 'px">' + r.name + '</span>';
  }).join('');
  var mq = px(ME);
  S.push({
    level: 'core', id: 'stp-positioning', title: 'セグメント・ターゲット・ポジション', pillar: '戦略', file: 'stp.md',
    tag: '市場をグループに分け、いちばんうまく応えられるグループを選び、<b>相手の心の中にはっきりした位置</b>を持ちましょう。',
    code: [
      '# セグメント・ターゲット・ポジション',
      '全員が顧客なわけではない',
      '',
      '# 1. セグメント',
      '- 共通のニーズで市場をグループに分ける',
      '- 年齢だけでなく、ニーズと行動で分ける',
      '',
      '# 2. ターゲット',
      '- 規模：何人いて、いくら使うか',
      '- 適合：他社よりうまく応えられるか？',
      '',
      '# 3. ポジション',
      '- 顧客の心の中にはっきりした位置を選ぶ',
      '- マップを描くと競合が残した空白が見える',
      '',
      '# ポジショニング・ステートメント',
      '- [ターゲット] で [ニーズ] の人に、[ブランド] は [カテゴリー]',
      '- [主なベネフィット] を届ける。[代わりの選択肢] とは違う',
      '',
      '# まとめ',
      '- 誰に応えるかを選び、はっきり違いを出す'
    ].join('\n'),
    html:
      card('mkb1-sp-box', 20, 40, 290, '家でコーヒーを買う人', '<div class="mkb-sm">1 点 = Kumo の近くの 1,000 人</div>', 'gray', 'mkb1-box') +
      DOTS.map(function (d, i) { return I(dotIds[i], d.x, d.y + 10, '', { cls: 'mkb1-dot gray hidden' }); }).join('') +
      SEG.map(function (s, g) {
        return I('mkb1-sp-l' + g, [22, 128, 210][g], 166, s.name + '<small>' + s.n + ',000</small>', { w: [100, 80, 96][g], cls: 'mkb1-cl ' + s.t + ' hidden' });
      }).join('') +
      card('mkb1-sp-tab', 330, 40, 450, 'どのグループに応える？',
        '<div class="mkb-tr mkb-th"><span>グループ</span><span>人数</span><span>月の支出</span><span>月の市場</span><span id="mkb1-sp-fh">Kumo との適合</span></div>' +
        SEG.map(function (s, g) {
          return '<div class="mkb-tr ' + s.t + '" id="mkb1-sp-r' + g + '"><span><b>' + s.name + '</b></span><span>' + s.n + ',000</span><span>' + yen(s.spend) +
            '</span><span><b>' + mYen(market[g]) + '</b></span><span class="mkb1-fit" id="mkb1-sp-f' + g + '">' + s.fit + '</span></div>';
        }).join('') +
        '<div class="mkb-sm" id="mkb1-sp-why">市場 = 人数 × 支出。いちばん大きいだけでは不十分で、そこで勝てる必要がある。</div>', 'gray', 'mkb1-tab') +
      card('mkb1-sp-map', 330, 40, 450, 'ポジショニングマップ',
        '<div class="mkb1-plane"></div><span class="mkb1-ax mkb1-axx">より便利 →</span><span class="mkb1-ax mkb1-axy">より高品質 →</span>' + mapPts +
        '<i class="mkb1-gap hidden" id="mkb1-sp-gap" style="left:' + mq.l + 'px;top:' + mq.t + 'px"></i>' +
        '<i class="mkb1-pt mkb1-me green hidden" id="mkb1-sp-me" style="left:' + mq.l + 'px;top:' + mq.t + 'px"></i>' +
        '<span class="mkb1-pl hidden" id="mkb1-sp-mel" style="right:' + (412 - mq.l + 14) + 'px;top:' + (mq.t + 16) + 'px"><b>Kumo 定期便</b></span>', 'purple', 'mkb1-map') +
      card('mkb1-sp-st', 20, 40, 290, 'ポジショニング・ステートメント',
        ln('家でカフェ品質のコーヒーを飲みたい<b>忙しい通勤者</b>に、') +
        ln('<b>Kumo</b> は焙煎 3 日以内の豆を郵便受けに届ける定期便です。') +
        ln('棚に何週間も置かれることがある<b>スーパーの袋</b>とは違います。'), 'green', 'mkb1-st') +
      moral('mkb1-sp-moral', '誰に応えるかを選び、はっきり違いを出す'),
    steps: [
      { line: [0, 1], say: 'Kumo は全員を満足させることはできません。これが買ってくれそうな人たちです：<b>26 個の点</b>、1 点が 1,000 人です。', run: function (a) {
        a.show('mkb1-sp-box'); a.show(dotIds.join(' '));
      }, wait: 3200 },
      { line: [3, 4, 5], say: '<b>セグメント</b>：共通のニーズと行動で人を分けます。それぞれ違うものを求める 3 つのグループが現れます。', run: function (a) {
        DOTS.forEach(function (d, i) { a.move(dotIds[i], d.cx, d.cy + 10); tone(a, dotIds[i], SEG[d.g].t); });
        a.show('mkb1-sp-l0 mkb1-sp-l1 mkb1-sp-l2');
      }, wait: 3600 },
      { line: [7, 8], say: '各グループの<b>規模</b>を測ります：人数 × 月の支出。通勤者がいちばん大きな市場で、月 <b>' + mYen(market[0]) + '</b> です。', run: function (a) {
        a.show('mkb1-sp-tab'); a.add('mkb1-sp-f0 mkb1-sp-f1 mkb1-sp-f2 mkb1-sp-fh', 'hidden');
      }, wait: 3600 },
      { line: [9], say: '規模だけでは足りません。<b>適合</b>とは、Kumo が他社よりうまく応えられるか、です。定期便は通勤者によく合います。', run: function (a) {
        a.rm('mkb1-sp-f0 mkb1-sp-f1 mkb1-sp-f2 mkb1-sp-fh', 'hidden'); a.flash('mkb1-sp-f0 mkb1-sp-f1 mkb1-sp-f2');
      }, wait: 3600 },
      { line: [7, 8, 9], say: '<b>ターゲット</b>：Kumo は、うまく応えられる大きなグループである忙しい通勤者を選びます。他のグループが間違いなのではなく、最初ではないだけです。', run: function (a) {
        a.add('mkb1-sp-r0', 'mkb-good'); a.add('mkb1-sp-r1 mkb1-sp-r2', 'mkb-dim');
        DOTS.forEach(function (d, i) { if (d.g) a.add(dotIds[i], 'mkb-dim'); });
        a.add('mkb1-sp-l1 mkb1-sp-l2', 'mkb-dim');
      }, wait: 3600 },
      { line: [11, 12], say: '<b>ポジション</b>：顧客の心の中でどこに立つか？ 2 つのニーズの地図で、競合がどこにいるかが見えます。', run: function (a) {
        a.hide('mkb1-sp-tab'); a.show('mkb1-sp-map');
      }, wait: 3600 },
      { line: [13], say: '右上が空いています。<b>高品質で便利</b>なものを誰も提供していません。この空白が Kumo の居場所になります。', run: function (a) {
        a.show('mkb1-sp-gap'); a.later(700, function () { a.show('mkb1-sp-me mkb1-sp-mel'); });
      }, wait: 3800 },
      { line: [15, 16, 17], say: '<b>ポジショニング・ステートメント</b>は 1 文で表します：ターゲット、ニーズ、カテゴリー、主なベネフィット、代わりの選択肢。', run: function (a) {
        a.hide('mkb1-sp-box mkb1-sp-l0 mkb1-sp-l1 mkb1-sp-l2'); a.hide(dotIds.join(' ')); a.show('mkb1-sp-st');
      }, wait: 4000 },
      { line: [19, 20], say: '<b>誰に応えるか</b>を選び、その人たちに<b>はっきり違い</b>を出しましょう。', run: function (a) {
        a.show('mkb1-sp-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. The Customer Funnel ======================= */
  var STG = ['認知', '興味', '検討', '購入', 'リピート'];
  var N0 = [40000, 2000, 300, 120, 48];
  var GOAL = [4, 15, 65, 40];   /* target conversion % from each stage to the next */
  var FIXED_BUY = 60;           /* cart -> buy % after the fix */
  var rate = function (arr, k) { return Math.round(arr[k + 1] / arr[k] * 100); };
  var N1 = N0.slice(); N1[3] = N0[2] * FIXED_BUY / 100; N1[4] = N1[3] * rate(N0, 3) / 100;
  var EXTRA = N1[3] - N0[3];
  var REACH_NEEDED = N0[0] * N1[3] / N0[3];
  if (rate(N0, 0) !== 5 || rate(N0, 1) !== 15 || rate(N0, 2) !== 40 || rate(N0, 3) !== 40 ||
      N1[3] !== 180 || N1[4] !== 72 || EXTRA !== 60 || REACH_NEEDED !== 60000) throw new Error('customer-funnel: data drifted');
  var fw = function (n) { return Math.round(120 + 55 * Math.log10(n)); };
  var fx = function (n) { return 230 - fw(n) / 2; };
  var fy = function (k) { return 40 + k * 54; };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var bar = function (k, n) { return STG[k] + ' <b id="mkb1-fn-n' + k + '">' + num(n) + '</b>'; };
  var rt = function (k, arr) { return '→ ' + rate(arr, k) + '% <i>目標 ' + GOAL[k] + '%</i>'; };
  S.push({
    level: 'core', id: 'customer-funnel', title: 'カスタマーファネル', pillar: '顧客の旅', file: 'funnel.md',
    tag: '人は段階を進み、各段階で多くが離れます。<b>いちばん悪い段階</b>を見つけて、先に直しましょう。',
    code: [
      '# カスタマーファネル',
      '人は段階を進み、各段階で多くが離れる',
      '',
      '# 段階',
      '- 認知：あなたを目にする',
      '- 興味：サイトを訪れる、フォローする',
      '- 検討：比べる、カートに入れる',
      '- 購入：お金を払う',
      '- リピート：また買い、友人に話す',
      '',
      '# ファネルを読む',
      '- コンバージョン率 = 次の段階 ÷ この段階',
      '- 各率を目標と比べる',
      '',
      '# 漏れを直す',
      '- 上からではなく、いちばん悪い段階から',
      '- リーチを買い足すより安いことが多い',
      '',
      '# まとめ',
      '- 人が離れる所を見つけ、その段階を直す'
    ].join('\n'),
    html:
      STG.map(function (s, k) {
        return I('mkb1-fn-b' + k, fx(N0[k]), fy(k), bar(k, N0[k]), { w: fw(N0[k]), cls: 'mkb1-fb ' + ['blue', 'blue', 'purple', 'green', 'amber'][k] + ' hidden' });
      }).join('') +
      [0, 1, 2, 3].map(function (k) {
        return I('mkb1-fn-r' + k, 430, fy(k) + 34, rt(k, N0), { cls: 'mkb1-rt mkb1-nogoal hidden' });
      }).join('') +
      I('mkb1-fn-log', 20, 312, '棒の幅：対数目盛 · Kumo のショップの 1 か月', { w: 420, cls: 'mkb-sm hidden' }) +
      card('mkb1-fn-sv', 590, 40, 190, '購入手続きアンケート', ln('「送料 <b>¥800</b> が最後の画面で初めて出てきた。」') + '<div class="mkb-sm">離脱理由でいちばん多い</div>', 'red') +
      card('mkb1-fn-fx', 590, 186, 190, '対策', ln('商品ページに送料を表示') + ln('¥3,000 以上で送料無料'), 'green') +
      card('mkb1-fn-ad', 470, 318, 310, 'それともリーチを買う？',
        '<div class="mkb-sm">+' + EXTRA + ' 人を広告だけで増やすには、リーチが ' + num(REACH_NEEDED) + ' (+' + num(REACH_NEEDED - N0[0]) + ')</div>', 'amber') +
      moral('mkb1-fn-moral', '人が離れる所を見つけ、その段階を直す'),
    steps: [
      { line: [0, 1], say: '1 か月で <b>' + num(N0[0]) + '</b> 人が Kumo の投稿や広告を見ました。これがファネルの入り口です。', run: function (a) {
        a.show('mkb1-fn-b0 mkb1-fn-log');
      }, wait: 3200 },
      { line: [3, 4, 5, 6, 7, 8], say: '各段階で一部の人が離れます：認知、興味、検討、購入、<b>リピート</b>。翌月また来たのは ' + N0[4] + ' 人だけです。', run: function (a) {
        [1, 2, 3, 4].forEach(function (k) { a.later(300 * k, function () { a.show('mkb1-fn-b' + k); }); });
      }, wait: 3800 },
      { line: [10, 11], say: '<b>コンバージョン率</b>は 次の段階 ÷ この段階 です。たとえば ' + num(N0[1]) + ' ÷ ' + num(N0[0]) + ' = <b>' + rate(N0, 0) + '%</b> が訪問しました。', run: function (a) {
        a.show('mkb1-fn-r0 mkb1-fn-r1 mkb1-fn-r2 mkb1-fn-r3');
      }, wait: 3800 },
      { line: [12], say: '各率を<b>目標</b>と比べます。カートから購入は ' + rate(N0, 2) + '% で、目標は ' + GOAL[2] + '%。ここが<b>漏れ</b>です。', run: function (a) {
        a.rm('mkb1-fn-r0 mkb1-fn-r1 mkb1-fn-r2 mkb1-fn-r3', 'mkb1-nogoal'); a.add('mkb1-fn-r0 mkb1-fn-r1 mkb1-fn-r3', 'mkb-good'); a.add('mkb1-fn-r2', 'mkb-bad'); a.add('mkb1-fn-b2', 'shake');
      }, wait: 3800 },
      { line: [14], say: 'カートに入れたのに、なぜ離れるのか？ <b>購入手続きアンケート</b>によると、送料が最後の最後に出てきたからです。', run: function (a) {
        a.show('mkb1-fn-sv'); a.flash('mkb1-fn-sv');
      }, wait: 3600 },
      { line: [15], say: '<b>いちばん悪い段階から</b>直します。送料を早めに見せ、¥3,000 以上は無料に。新しい広告はいりません。', run: function (a) {
        a.show('mkb1-fn-fx'); a.flash('mkb1-fn-fx');
      }, wait: 3400 },
      { line: [15], say: 'カートから購入は <b>' + FIXED_BUY + '%</b> に上がります。購入者： ' + N0[3] + ' → <b>' + N1[3] + '</b> 人、リピーター： ' + N0[4] + ' → ' + N1[4] + '.', run: function (a) {
        a.rm('mkb1-fn-r2', 'mkb-bad'); a.add('mkb1-fn-r2', 'mkb-good'); a.text('mkb1-fn-r2', rt(2, N1));
        [3, 4].forEach(function (k) {
          a.text('mkb1-fn-n' + k, num(N1[k])); a.css('mkb1-fn-b' + k, 'width', fw(N1[k]) + 'px'); a.css('mkb1-fn-b' + k, 'left', fx(N1[k]) + 'px');
        });
        a.flash('mkb1-fn-b3 mkb1-fn-b4');
      }, wait: 3800 },
      { line: [16], say: '広告だけで同じ +' + EXTRA + ' 人の購入者を得るには、<b>' + num(REACH_NEEDED) + '</b> 人へのリーチが必要です。漏れを直すほうがずっと安上がりです。', run: function (a) {
        a.show('mkb1-fn-ad'); a.flash('mkb1-fn-ad');
      }, wait: 3800 },
      { line: [18, 19], say: '<b>人が離れる所</b>を見つけ、その段階を先に直しましょう。', run: function (a) {
        a.show('mkb1-fn-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'marketing-value': {
      facts: [
        ['マーケティング', '人が何を必要としているかを知り、選んでお金を払いたくなる価値を提供すること'],
        ['4P', '製品・価格・流通・販促：マーケティング・ミックス。E. ジェローム・マッカーシー（1960 年）の枠組み'],
        ['価値', '顧客が得るベネフィットを、お金・時間・手間というコストと比べたもの'],
        ['交換', '価値が顧客へ、お金（または注目、データ）が戻ってくる'],
        ['フィードバックの輪', 'レビュー、返品、質問が次に変えるべき点を教えてくれる']
      ],
      pitfalls: [
        '提供内容が本当のニーズに合っているかを確かめる前に「もっと広告を」と始める。',
        'マーケティングを販促だけだと考え、製品・価格・流通を無視する。',
        '顧客にとってのベネフィットではなく、特徴（「200 g、中煎り」）を並べる。',
        'いちばん安い市場調査であるレビューや問い合わせを読まない。'
      ],
      uses: [
        '新しい製品やサービスの企画：ニーズを確かめ、4P をまとめて決める。',
        '売上が低い理由をチームに説明する：製品か、価格か、流通か、販促か？',
        '顧客の問題から始まるウェブサイトやショップページを書く。'
      ],
      interview: [
        { q: 'マーケティングと販売の違いは何ですか？', a: '販売は、手元にあるものを買うよう人を説得することです。マーケティングはもっと前に始まり、ニーズを見つけて製品・価格・流通・販促をそれに合わせるので、販売が楽になります。' },
        { q: '4P を挙げ、それぞれ 1 つずつ例を出してください。', a: '製品（新鮮な 200 g の袋）、価格（安い定期便価格）、流通（ネットショップ、郵便受けへの配送）、販促（Instagram の淹れ方のコツとお試し袋）。' }
      ]
    },
    'stp-positioning': {
      facts: [
        ['セグメンテーション', '共通のニーズや行動で市場をグループに分けること'],
        ['ターゲティング', '規模・成長・適合・競合を見て、どのグループに応えるかを選ぶこと'],
        ['ポジショニング', 'ターゲットの心の中に持ちたい、はっきりした違いのある位置'],
        ['ポジショニングマップ', '買い手が重視する 2 つの軸の図。競合と空白が見える'],
        ['市場規模', '簡単な見積もり：人数 × 1 人が期間中に使う額']
      ],
      pitfalls: [
        'ニーズや行動のほうが購買をよく説明するのに、年齢や性別だけで分ける。',
        '強い競合がすでに押さえているのに、いちばん大きなセグメントを選ぶ。',
        '「最高品質を最安値で」というポジショニング：信じてもらえず、違いにもならない。',
        '誰も欲しがっていないから空いている空白を、マップの上で見つける。'
      ],
      uses: [
        '小さな会社が最初にどの顧客に話しかけるかを決める。',
        '広告、ウェブサイト、営業でチーム全員が使うポジショニング・ステートメントを 1 つ書く。',
        'お金をかける前に、新しいアイデアを競合と比べて確かめる。'
      ],
      interview: [
        { q: 'ターゲットセグメントをどう選びますか？', a: 'セグメントを規模（人数 × 支出）、成長、競合と比べてどれだけうまく応えられるか、届けやすさで比べます。いちばん大きいものではなく、勝てるものを選びます。' },
        { q: 'よいポジショニング・ステートメントの条件は？', a: 'ターゲットとそのニーズ、カテゴリー、本当で違いのある主なベネフィット 1 つ、そして勝つべき代わりの選択肢を名指しすることです。' }
      ]
    },
    'customer-funnel': {
      facts: [
        ['ファネル', '人が通る段階：認知、興味、検討、購入、リピート'],
        ['コンバージョン率', '次の段階に進んだ人 ÷ この段階の人'],
        ['離脱', '2 つの段階の間で離れる人。1 − コンバージョン率'],
        ['カート放棄', 'カートに入れたのに支払わない人。思わぬ費用がよくある理由'],
        ['リテンション（継続）', 'また買ってくれる顧客。いちばん安い成長であることが多い']
      ],
      pitfalls: [
        '下の段階の漏れで大半が無駄になっているのに、入り口に人を押し込むだけ。',
        '目標や比べる過去の月なしに段階を評価する。',
        '顧客に聞いたり録画を見たりせず、漏れの理由を推測する。',
        'リピートの段階を忘れる：リピーターと紹介がファネルを安くする。'
      ],
      uses: [
        '各段階、各率と目標を示す月次レポート。',
        '「広告を増やす」か「購入手続きを直す」かを数字で選ぶ。',
        '新しいキャンペーンの目標を、売上だけでなく段階ごとに決める。'
      ],
      interview: [
        { q: 'アクセスは増えたのに売上が横ばい。どこを見ますか？', a: 'ファネルを上から順に見ます。各コンバージョン率を先月と目標と比べ、悪化した段階を見つけ、何かを変える前に理由を探します（アンケート、録画、トラッキング）。' },
        { q: '購入手続きを直すほうが広告を増やすより効くのはなぜ？', a: 'すでにお金を払って集めた訪問者は全員、購入手続きを通ります。その率を上げれば、追加の広告費なしで全トラフィックの売上が一度に上がります。' }
      ]
    }
  });
})();
