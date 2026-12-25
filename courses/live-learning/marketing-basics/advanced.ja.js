/* Marketing Basics & Digital Marketing track: Advanced lessons (level 'adv').
 * 7. Do your ads make money? (CPC, CVR, CPA, ROAS, break-even)  8. Measuring results (UTM, attribution)
 * 9. A/B testing without fooling yourself (two-proportion z-test).
 * Stage is 800 x 450 px; the right panel is a NOTES panel and step `line` numbers are 0-indexed note lines.
 * Steps build on each other and each sets its own end state, so a deep link matches playback.
 * Every number is computed from the data at the top of each lesson and checked by a throw.
 * Ids start with mkb3- (advanced.css); shared mkb- classes live in core.css.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var card = function (id, x, y, w, hd, body, t, extra) {
    return I(id, x, y, (hd ? '<div class="hd">' + hd + '</div>' : '') + body, { w: w, cls: 'card ' + (t || 'gray') + ' hidden ' + (extra || '') });
  };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + Math.abs(n).toLocaleString('en-US'); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var S = [];

  /* ======================= 7. Do Your Ads Make Money? ======================= */
  var SPEND = 300000, CPC = 120, CVR = 3, AOV = 9000, MARGIN = 40, CVR2 = 3.6;
  var calc = function (cvr) {
    var clicks = SPEND / CPC, orders = Math.round(clicks * cvr / 100), rev = orders * AOV, gp = rev * MARGIN / 100;
    return { clicks: clicks, orders: orders, rev: rev, cpa: SPEND / orders, roas: Math.round(rev / SPEND * 100), gp: gp, profit: gp - SPEND };
  };
  var A0 = calc(CVR), A1 = calc(CVR2);
  var BE = Math.round(100 / MARGIN * 100);
  if (A0.clicks !== 2500 || A0.orders !== 75 || A0.rev !== 675000 || A0.cpa !== 4000 || A0.roas !== 225 || A0.gp !== 270000 || A0.profit !== -30000 ||
      BE !== 250 || A1.orders !== 90 || A1.rev !== 810000 || A1.roas !== 270 || A1.profit !== 24000) throw new Error('ad-unit-economics: data drifted');
  var MAXV = A1.rev;
  var w = function (v) { return (v / MAXV * 100).toFixed(1) + '%'; };
  var tile = function (id, x, small, big, sub, t) {
    return I(id, x, 40, '<small>' + small + '</small><b id="' + id + '-b">' + big + '</b><i id="' + id + '-i">' + sub + '</i>', { w: 170, cls: 'card mkb-tile mkb3-tl ' + t + ' hidden' });
  };
  var pbar = function (id, label, v, t) {
    return '<div class="mkb-bar"><span>' + label + '</span><div class="mkb-trk"><i class="mkb-fill ' + t + '" id="' + id + '"></i></div><b id="' + id + '-v">' + yen(v) + '</b></div>';
  };
  var setBars = function (a, r) {
    a.css('mkb3-ue-f0', 'width', w(r.rev)); a.text('mkb3-ue-f0-v', yen(r.rev));
    a.css('mkb3-ue-f1', 'width', w(r.gp)); a.text('mkb3-ue-f1-v', yen(r.gp));
    a.css('mkb3-ue-f2', 'width', w(SPEND));
  };
  S.push({
    level: 'adv', id: 'ad-unit-economics', title: '広告は利益を生んでいるか？', pillar: '広告の計算', file: 'ad-math.md',
    tag: '予算をクリック、注文、そして<b>利益</b>まで追いかけます。見た目のよい ROAS でも赤字になることがあります。',
    code: [
      '# 広告は利益を生んでいるか？',
      '1 つのキャンペーンをクリックから利益まで追う',
      '',
      '# つながり',
      '- クリック数 = 予算 ÷ CPC（クリック単価）',
      '- 注文数 = クリック数 × CVR（コンバージョン率）',
      '- 売上 = 注文数 × AOV（平均注文額）',
      '',
      '# よく使う 2 つの指標',
      '- CPA = 広告費 ÷ 注文数',
      '- ROAS = 売上 ÷ 広告費',
      '',
      '# 落とし穴',
      '- ROAS が 100% を超えても赤字になりうる',
      '- 損益分岐 ROAS = 1 ÷ 粗利率',
      '',
      '# いちばん弱い所を直す',
      '- よりよいランディングページ → CVR が上がる',
      '',
      '# まとめ',
      '- 広告は売上ではなく利益で判断する'
    ].join('\n'),
    html:
      tile('mkb3-ue-t0', 20, '広告予算', yen(SPEND), '1 か月', 'gray') +
      tile('mkb3-ue-t1', 215, 'クリック', num(A0.clicks), 'CPC ' + yen(CPC), 'blue') +
      tile('mkb3-ue-t2', 410, '注文', num(A0.orders), 'CVR ' + CVR + '%', 'purple') +
      tile('mkb3-ue-t3', 605, '売上', yen(A0.rev), 'AOV ' + yen(AOV), 'green') +
      [0, 1, 2].map(function (k) { return I('mkb3-ue-a' + k, 194 + k * 195, 68, '→', { cls: 'mkb3-arrow hidden' }); }).join('') +
      card('mkb3-ue-cpa', 20, 150, 240, 'CPA = 広告費 ÷ 注文数', '<div class="mkb-big" id="mkb3-ue-cpa-v">' + yen(A0.cpa) + '</div><div class="mkb-sm">注文 1 件を得る費用</div>', 'blue', 'mkb3-sc') +
      card('mkb3-ue-roas', 280, 150, 240, 'ROAS = 売上 ÷ 広告費', '<div class="mkb-big" id="mkb3-ue-roas-v">' + A0.roas + '%</div><div class="mkb-sm" id="mkb3-ue-roas-s">¥1 ごとに戻る額 ¥' + (A0.roas / 100).toFixed(2) + '</div>', 'green', 'mkb3-sc') +
      card('mkb3-ue-be', 540, 150, 240, '損益分岐 ROAS', '<div class="mkb-big">' + BE + '%</div><div class="mkb-sm">1 ÷ ' + MARGIN + '%（粗利率）</div>', 'amber', 'mkb3-sc') +
      card('mkb3-ue-pf', 20, 262, 500, '利益チェック（粗利率 ' + MARGIN + '%)',
        pbar('mkb3-ue-f0', '売上', A0.rev, 'green') + pbar('mkb3-ue-f1', '粗利', A0.gp, 'blue') + pbar('mkb3-ue-f2', '広告費', SPEND, 'red'),
        'gray', 'mkb3-pf') +
      I('mkb3-ue-res', 540, 262, '結果：<b id="mkb3-ue-res-v">' + yen(A0.profit) + '</b>／月', { w: 240, cls: 'card red mkb3-res hidden' }) +
      I('mkb3-ue-fix', 540, 318, 'LP テスト：CVR ' + CVR + '% → ' + CVR2 + '%', { w: 240, cls: 'chip green mkb-wrap2 hidden' }) +
      moral('mkb3-ue-moral', '広告は売上ではなく利益で判断する'),
    steps: [
      { line: [0, 1], say: 'Mori Outdoor はキャンプ用品をネットで売り、検索広告に月 <b>' + yen(SPEND) + '</b> を使っています。利益は出ているでしょうか？', run: function (a) {
        a.show('mkb3-ue-t0');
      }, wait: 3200 },
      { line: [3, 4], say: '1 クリックの費用は ' + yen(CPC) + ' （<b>CPC</b>）。予算で買えるクリック数は ' + num(SPEND) + ' ÷ ' + CPC + ' = <b>' + num(A0.clicks) + '</b> 回です。', run: function (a) {
        a.show('mkb3-ue-t1 mkb3-ue-a0'); a.send('mkb3-ue-t0', 'mkb3-ue-t1', '¥');
      }, wait: 3600 },
      { line: [5], say: CVR + '% の訪問者が購入します（<b>CVR</b>）： ' + num(A0.clicks) + ' × ' + CVR + '% = <b>' + A0.orders + '</b> 件の注文です。', run: function (a) {
        a.show('mkb3-ue-t2 mkb3-ue-a1');
      }, wait: 3400 },
      { line: [6], say: '平均注文額は ' + yen(AOV) + ' （<b>AOV</b>）なので、売上は ' + A0.orders + ' × ' + yen(AOV) + ' = <b>' + yen(A0.rev) + '</b>.', run: function (a) {
        a.show('mkb3-ue-t3 mkb3-ue-a2');
      }, wait: 3400 },
      { line: [8, 9, 10], say: '<b>CPA</b> は注文 1 件あたり ' + yen(A0.cpa) + ' 、<b>ROAS</b> は ' + A0.roas + '% です。広告 ¥1 ごとに戻るのは ¥' + (A0.roas / 100).toFixed(2) + '。よさそうに見えますか？', run: function (a) {
        a.show('mkb3-ue-cpa mkb3-ue-roas');
      }, wait: 3800 },
      { line: [12, 13], say: '売上は利益ではありません。粗利率 ' + MARGIN + '% では、残るのは ' + yen(A0.gp) + ' だけで、 ' + yen(SPEND) + ' の広告費を払うと <b> ' + yen(-A0.profit) + '</b>.', run: function (a) {
        a.show('mkb3-ue-pf'); setBars(a, A0); a.show('mkb3-ue-res'); a.add('mkb3-ue-roas', 'shake');
      }, wait: 4000 },
      { line: [14], say: '<b>損益分岐 ROAS</b> は 1 ÷ 粗利率 = 1 ÷ ' + MARGIN + '% = <b>' + BE + '%</b> です。これを下回ると、売れるほど赤字になります。', run: function (a) {
        a.show('mkb3-ue-be'); a.flash('mkb3-ue-be');
      }, wait: 3800 },
      { line: [16, 17], say: 'いちばん弱い所を直します。わかりやすいランディングページで CVR が ' + CVR2 + '% に上がり、注文は ' + A1.orders + '件、ROAS は ' + A1.roas + '%、利益は <b>+' + yen(A1.profit) + '</b>.', run: function (a) {
        a.show('mkb3-ue-fix');
        a.text('mkb3-ue-t2-b', String(A1.orders)); a.text('mkb3-ue-t2-i', 'CVR ' + CVR2 + '%'); a.text('mkb3-ue-t3-b', yen(A1.rev));
        a.text('mkb3-ue-cpa-v', yen(Math.round(A1.cpa))); a.text('mkb3-ue-roas-v', A1.roas + '%'); a.text('mkb3-ue-roas-s', '¥1 ごとに戻る額 ¥' + (A1.roas / 100).toFixed(2));
        setBars(a, A1); a.text('mkb3-ue-res-v', '+' + yen(A1.profit)); tone(a, 'mkb3-ue-res', 'green');
        a.flash('mkb3-ue-t2 mkb3-ue-t3 mkb3-ue-res');
      }, wait: 4200 },
      { line: [19, 20], say: '広告は売上ではなく<b>利益</b>で判断しましょう。', run: function (a) {
        a.show('mkb3-ue-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 8. Measuring Results: UTM and Attribution ======================= */
  var SALE = 12000;
  var TP = [
    { hd: 'Instagram 広告', sub: '1 日目 · SNS', t: 'purple' },
    { hd: 'ブログ記事', sub: '3 日目 · 自然検索', t: 'blue' },
    { hd: 'メール', sub: '6 日目 · メルマガ', t: 'green' },
    { hd: '検索広告', sub: '8 日目 · 購入 ' + yen(SALE), t: 'amber' }
  ];
  var MODELS = [
    { name: 'ラストクリック', share: [0, 0, 0, 100] },
    { name: 'ファーストクリック', share: [100, 0, 0, 0] },
    { name: '線形', share: [25, 25, 25, 25] },
    { name: '接点ベース', share: [40, 10, 10, 40] }
  ];
  MODELS.forEach(function (m) {
    var tot = m.share.reduce(function (x, y) { return x + y; }, 0);
    if (tot !== 100) throw new Error('attribution-utm: shares drifted');
  });
  if (SALE * MODELS[3].share[0] / 100 !== 4800 || SALE * MODELS[2].share[1] / 100 !== 3000) throw new Error('attribution-utm: data drifted');
  var setModel = function (a, mi) {
    var m = MODELS[mi];
    m.share.forEach(function (p, k) {
      a.text('mkb3-at-v' + k, yen(SALE * p / 100)); a.text('mkb3-at-p' + k, p + '%'); a.css('mkb3-at-f' + k, 'width', p + '%');
      a.rm('mkb3-at-c' + k, 'mkb-dim'); if (!p) a.add('mkb3-at-c' + k, 'mkb-dim');
    });
    MODELS.forEach(function (x, j) { a.rm('mkb3-at-m' + j, 'mkb3-act'); });
    a.add('mkb3-at-m' + mi, 'mkb3-act');
    a.show('mkb3-at-c0 mkb3-at-c1 mkb3-at-c2 mkb3-at-c3 mkb3-at-mods');
    a.flash('mkb3-at-c0 mkb3-at-c1 mkb3-at-c2 mkb3-at-c3');
  };
  S.push({
    level: 'adv', id: 'attribution-utm', title: '成果の測り方：UTM とアトリビューション', pillar: '計測', file: 'measure.md',
    tag: 'すべてのリンクにタグを付けて訪問の出どころを知り、どの<b>アトリビューションモデル</b>で見ているかを意識しましょう。',
    code: [
      '# 成果の測り方',
      'どの施策が売上を生んだかを知る',
      '',
      '# リンクにタグを付ける（UTM）',
      '- utm_source：どこから（instagram、newsletter）',
      '- utm_medium：どんな種類（social、email、cpc）',
      '- utm_campaign：どのキャンペーン（spring_sale）',
      '',
      '# 1 つの売上、多くの接点',
      '- 広告 → ブログ → メール → 検索、そして購入',
      '',
      '# アトリビューションモデル',
      '- ラストクリック：最後の接点に全部の貢献',
      '- ファーストクリック：最初の接点に全部の貢献',
      '- 線形：均等に分ける',
      '- 接点ベース：最初 40%、最後 40%、中間 20%',
      '',
      '# 上手な使い方',
      '- どのモデルも完全な真実ではない。1 つに決めて時系列で比べる',
      '- 大きな判断はホールドアウト実験で確かめる',
      '',
      '# まとめ',
      '- すべてのリンクにタグを付け、どのモデルで見ているかを知る'
    ].join('\n'),
    html:
      card('mkb3-at-url', 20, 40, 760, 'Instagram 広告に付けたタグ付きリンク',
        '<div class="mkb3-url">https://mori-outdoor.jp/sale?<span id="mkb3-at-u0">utm_source=instagram</span>&amp;<span id="mkb3-at-u1">utm_medium=social</span>&amp;<span id="mkb3-at-u2">utm_campaign=spring_sale</span></div>' +
        '<div class="mkb-chips" style="margin-top:6px">' +
        '<span class="chip amber hidden" id="mkb3-at-k0">source = どこから来たか</span>' +
        '<span class="chip amber hidden" id="mkb3-at-k1">medium = チャネルの種類</span>' +
        '<span class="chip amber hidden" id="mkb3-at-k2">campaign = どのキャンペーンか</span></div>', 'gray') +
      TP.map(function (p, k) {
        return card('mkb3-at-t' + k, 20 + k * 195, 162, 175, p.hd, '<div class="mkb-sm">' + p.sub + '</div>', p.t, 'mkb3-tp');
      }).join('') +
      TP.map(function (p, k) {
        return I('mkb3-at-c' + k, 20 + k * 195, 238, '<b id="mkb3-at-v' + k + '">¥0</b><i id="mkb3-at-p' + k + '">0%</i>' +
          '<div class="mkb-trk"><i class="mkb-fill ' + p.t + '" id="mkb3-at-f' + k + '"></i></div>', { w: 175, cls: 'card mkb3-cr ' + p.t + ' hidden' });
      }).join('') +
      I('mkb3-at-mods', 20, 316, MODELS.map(function (m, j) { return '<span class="chip" id="mkb3-at-m' + j + '">' + m.name + '</span>'; }).join(''), { w: 760, cls: 'mkb-chips mkb3-mods hidden' }) +
      I('mkb3-at-use', 20, 356, '<span class="chip green">モデルを 1 つに決めて月ごとに比べる</span><span class="chip green">ホールドアウト：10% の人に広告を出さず売上を比べる</span>',
        { w: 760, cls: 'mkb-chips hidden' }) +
      moral('mkb3-at-moral', 'すべてのリンクにタグを付け、どのモデルで見ているかを知る'),
    steps: [
      { line: [0, 1, 3], say: 'あるお客様が Mori Outdoor で ' + yen(SALE) + ' のテントを買いました。どの施策の成果でしょう？ まず<b>すべてのリンクにタグを付けて</b>、訪問に出どころを持たせます。', run: function (a) {
        a.show('mkb3-at-url');
      }, wait: 3800 },
      { line: [4, 5, 6], say: '<b>UTM</b> タグはリンクに付けるラベルです。<b>source</b>（どこから）、<b>medium</b>（種類）、<b>campaign</b>（どのキャンペーン）。分析ツールがこれを読み取ります。', run: function (a) {
        [0, 1, 2].forEach(function (k) { a.later(400 * k, function () { a.add('mkb3-at-u' + k, 'mkb3-on'); a.show('mkb3-at-k' + k); }); });
      }, wait: 4200 },
      { line: [8, 9], say: '実際の購入者は<b>多くのチャネル</b>に触れます。Instagram 広告、ブログ記事、メール、検索広告を経て、ようやく購入します。', run: function (a) {
        [0, 1, 2, 3].forEach(function (k) { a.later(300 * k, function () { a.show('mkb3-at-t' + k); }); });
        a.later(1200, function () { a.send('mkb3-at-t0', 'mkb3-at-t3', '顧客'); });
      }, wait: 3800 },
      { line: [11, 12], say: '<b>ラストクリック</b>では ' + yen(SALE) + ' 全部が検索広告の貢献になります。Instagram とブログは価値がないように見えます。', run: function (a) {
        setModel(a, 0);
      }, wait: 3600 },
      { line: [13], say: '<b>ファーストクリック</b>では、逆に全部が Instagram 広告の貢献です。同じ売上でも正反対の話になります。', run: function (a) {
        setModel(a, 1);
      }, wait: 3400 },
      { line: [14], say: '<b>線形</b>は貢献を均等に分けます。4 つの接点に ' + yen(SALE / 4) + ' ずつです。', run: function (a) {
        setModel(a, 2);
      }, wait: 3400 },
      { line: [15], say: '<b>接点ベース</b>は最初と最後に 40% ずつ、中間に 20% を分けます： ' + yen(SALE * 4 / 10) + ', ' + yen(SALE / 10) + ', ' + yen(SALE / 10) + ', ' + yen(SALE * 4 / 10) + '.', run: function (a) {
        setModel(a, 3);
      }, wait: 3800 },
      { line: [17, 18, 19], say: 'どのモデルも完全な真実ではありません。比較用に<b>モデルを 1 つ</b>に決め、大きな判断は<b>ホールドアウト</b>で確かめます。一部の人に広告を出さずに比べる方法です。', run: function (a) {
        a.show('mkb3-at-use');
      }, wait: 4000 },
      { line: [21, 22], say: 'すべてのリンクにタグを付け、<b>どのモデル</b>で見ているかを知りましょう。', run: function (a) {
        a.show('mkb3-at-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 9. A/B Testing ======================= */
  var PEEK = { a: [20, 600], b: [27, 600] }, FULL = { a: [150, 5000], b: [190, 5000] };
  var zval = function (r) {
    var p = (r.a[0] + r.b[0]) / (r.a[1] + r.b[1]);
    return (r.b[0] / r.b[1] - r.a[0] / r.a[1]) / Math.sqrt(p * (1 - p) * (1 / r.a[1] + 1 / r.b[1]));
  };
  var Z1 = zval(PEEK), Z2 = zval(FULL), ZC = 1.96;
  var pc = function (x) { return (x[0] / x[1] * 100).toFixed(1) + '%'; };
  var LIFT = ((FULL.b[0] / FULL.b[1]) / (FULL.a[0] / FULL.a[1]) - 1) * 100;
  if (Z1.toFixed(2) !== '1.04' || Z2.toFixed(2) !== '2.21' || LIFT.toFixed(1) !== '26.7' || !(Z1 < ZC && Z2 > ZC)) throw new Error('ab-testing: data drifted');
  var abw = function (x) { return (x[0] / x[1] * 100 / 5 * 100).toFixed(1) + '%'; };   /* bar scale: 0..5% */
  var abBar = function (k, label, t) {
    return '<div class="mkb-bar"><span>' + label + '</span><div class="mkb-trk"><i class="mkb-fill ' + t + '" id="mkb3-ab-f' + k + '"></i></div><b id="mkb3-ab-v' + k + '"></b></div>';
  };
  var setAB = function (a, r, title) {
    a.text('mkb3-ab-res-h', title);
    a.css('mkb3-ab-f0', 'width', abw(r.a)); a.text('mkb3-ab-v0', r.a[0] + ' / ' + num(r.a[1]) + ' · ' + pc(r.a));
    a.css('mkb3-ab-f1', 'width', abw(r.b)); a.text('mkb3-ab-v1', r.b[0] + ' / ' + num(r.b[1]) + ' · ' + pc(r.b));
  };
  var page = function (id, x, hd, hero, t) {
    return card(id, x, 40, 180, hd, '<div class="mkb3-img"></div><div class="mkb3-hero">' + hero + '</div><span class="mkb3-btn ' + t + '">テントを見る</span>', t, 'mkb3-page');
  };
  S.push({
    level: 'adv', id: 'ab-testing', title: '自分をだまさない A/B テスト', pillar: '実験', file: 'ab-test.md',
    tag: '2 つの版をランダムに見せ、サンプル数を先に決め、<b>偶然より大きな差</b>だけを信じましょう。',
    code: [
      '# A/B テスト',
      'お客様のクリックで投票してもらう',
      '',
      '# 1. はっきりした仮説',
      '- X を変えれば指標 Y がよくなる。理由は Z',
      '',
      '# 2. トラフィックをランダムに分ける',
      '- 半分は A、半分は B を同じ期間に見る',
      '',
      '# 3. 途中で見て止めない',
      '- 初期の差はたいてい偶然',
      '',
      '# 4. サンプル数を先に決める',
      '- 週単位で回し、変えるのは 1 つだけ',
      '',
      '# 5. 結果を読む',
      '- 差は偶然より大きいか？（z > 1.96 ≈ 95%）',
      '',
      '# 6. 実行して学ぶ',
      '- 勝った版を出し、記録し、次の案を試す',
      '',
      '# まとめ',
      '- ルールを先に決め、判断はデータに任せる'
    ].join('\n'),
    html:
      page('mkb3-ab-pa', 20, 'A 案', '品質の高いキャンプ用品', 'blue') +
      page('mkb3-ab-pb', 220, 'B 案', '5 分でキャンプの設営', 'purple') +
      card('mkb3-ab-hy', 420, 40, 360, '仮説',
        '<div class="mkb-ln">見出しで<b>ベネフィット</b>（すぐ設営できる）を見せれば購入が増える。初心者は設営を心配しているから。</div>' +
        '<div class="mkb-sm">指標：購入率</div>', 'amber') +
      I('mkb3-ab-split', 20, 206, '訪問者 → A 50% · B 50%（ランダム）', { w: 380, cls: 'chip gray mkb-wrap2 hidden' }) +
      card('mkb3-ab-res', 420, 168, 360, '<span id="mkb3-ab-res-h"></span>',
        abBar(0, 'A', 'blue') + abBar(1, 'B', 'purple') + '<div class="mkb3-z" id="mkb3-ab-z"></div>', 'gray', 'mkb3-ab') +
      I('mkb3-ab-rules', 20, 252, '<span class="chip amber">サンプル数を先に決定</span><span class="chip amber">丸 2 週間</span><span class="chip amber">変更は 1 つだけ</span>',
        { w: 380, cls: 'mkb-chips hidden' }) +
      I('mkb3-ab-next', 20, 340, '<span class="chip green">✓ B を全員に公開</span><span class="chip green">✓ 結果を記録</span><span class="chip purple">次：写真をテスト</span>',
        { w: 760, cls: 'mkb-chips hidden' }) +
      moral('mkb3-ab-moral', 'ルールを先に決め、判断はデータに任せる'),
    steps: [
      { line: [0, 1], say: 'Mori Outdoor はランディングページからのテント販売を増やしたいと考えています。議論する代わりに、お客様に<b>クリックで投票</b>してもらいます。', run: function (a) {
        a.show('mkb3-ab-pa mkb3-ab-pb');
      }, wait: 3400 },
      { line: [3, 4], say: 'まず<b>仮説</b>を立てます。何を変えるか、どの数字が動くはずか、なぜそう考えるか。', run: function (a) {
        a.show('mkb3-ab-hy');
      }, wait: 3400 },
      { line: [6, 7], say: '訪問者を<b>ランダム</b>に分けます。半分は A、半分は B を同じ期間に見るので、違いは見出しだけです。', run: function (a) {
        a.show('mkb3-ab-split');
        a.send('mkb3-ab-split', 'mkb3-ab-pa', 'A'); a.later(300, function () { a.send('mkb3-ab-split', 'mkb3-ab-pb', 'B'); });
      }, wait: 3600 },
      { line: [9], say: '2 日目：B の購入率は ' + pc(PEEK.b) + ' 、A は ' + pc(PEEK.a) + '。みんな<b>止めて B を出したく</b>なりますが…', run: function (a) {
        a.show('mkb3-ab-res'); setAB(a, PEEK, '2 日目の途中確認'); a.text('mkb3-ab-z', 'B の勝ち？'); tone(a, 'mkb3-ab-res', 'gray');
      }, wait: 3600 },
      { line: [10, 16], say: '…各 ' + PEEK.a[1] + ' 人しかいないので z = ' + Z1.toFixed(2) + '、 ' + ZC + 'を下回ります。この程度の差は<b>偶然</b>でもよく起こります。', run: function (a) {
        a.text('mkb3-ab-z', 'z = ' + Z1.toFixed(2) + ' < ' + ZC + ' → 偶然かもしれない'); tone(a, 'mkb3-ab-res', 'red'); a.flash('mkb3-ab-z');
      }, wait: 4000 },
      { line: [12, 13], say: 'そこで<b>サンプル数を先に決めます</b>： ' + num(FULL.a[1]) + ' 人ずつ、丸 2 週間、変更は 1 つだけ。', run: function (a) {
        a.show('mkb3-ab-rules'); setAB(a, { a: [0, FULL.a[1]], b: [0, FULL.b[1]] }, '予定： ' + num(FULL.a[1]) + ' 人ずつ'); a.text('mkb3-ab-z', '実施中…'); tone(a, 'mkb3-ab-res', 'gray');
      }, wait: 3800 },
      { line: [15, 16], say: '最終：A ' + pc(FULL.a) + ', B ' + pc(FULL.b) + ', a <b>' + LIFT.toFixed(1) + '% の向上</b>。z = ' + Z2.toFixed(2) + ' は ' + ZC + 'を上回るので、この差が偶然である可能性はとても低いです。', run: function (a) {
        setAB(a, FULL, '最終： ' + num(FULL.a[1]) + ' 人ずつ'); a.text('mkb3-ab-z', 'z = ' + Z2.toFixed(2) + ' > ' + ZC + ' → B の勝ち、+' + LIFT.toFixed(1) + '%');
        tone(a, 'mkb3-ab-res', 'green'); a.flash('mkb3-ab-res');
      }, wait: 4200 },
      { line: [18, 19], say: '<b>実行して学ぶ</b>：B を公開し、学んだことを記録し、次に試す案を選びます。', run: function (a) {
        a.show('mkb3-ab-next'); a.add('mkb3-ab-pb', 'glow');
      }, wait: 3600 },
      { line: [21, 22], say: '<b>ルールを先に</b>決め、判断はデータに任せましょう。', run: function (a) {
        a.show('mkb3-ab-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ad-unit-economics': {
      facts: [
        ['CPC', 'クリック単価：広告費 ÷ クリック数'],
        ['CVR', 'コンバージョン率：注文（または登録）数 ÷ 訪問数'],
        ['CPA', '顧客獲得単価：広告費 ÷ 注文数'],
        ['ROAS', '広告費用対効果：売上 ÷ 広告費。% や 2.25 のような比率で表すことが多い'],
        ['損益分岐 ROAS', '1 ÷ 粗利率。粗利率 40% なら、広告費を回収するだけで ROAS 250% が必要']
      ],
      pitfalls: [
        '粗利率を確かめずに売上や ROAS だけを報告する。',
        '価格が大きく違う商品どうしで CPA を比べる。',
        'リピート購入を無視する。初回注文は赤字でも、顧客としては利益になることがある（顧客生涯価値を参照）。',
        'つながりのどこが弱いかを確かめずに、キャンペーンの予算を削る。'
      ],
      uses: [
        'キャンペーン開始前に上限 CPA を決める：注文 1 件あたり使える粗利の額。',
        'クリック数ではなく利益で終わる週次の広告レポート。',
        'ランディングページを直すか（CVR）、入札を下げるか（CPC）を決める。'
      ],
      interview: [
        { q: 'ROAS 200% のキャンペーン。よい結果ですか？', a: '粗利率しだいです。粗利率 40% なら損益分岐 ROAS は 250% なので、200% では初回注文で赤字です。粗利率 60%（損益分岐は約 167%）なら利益が出ます。' },
        { q: 'CPA を下げる方法を 3 つ挙げてください。', a: 'コンバージョン率を上げる（よりよい LP、わかりやすいオファー）、クリック単価を下げる（ターゲティングと広告の質の改善）、成果の出ないキーワードやオーディエンスへの出稿をやめる。' }
      ]
    },
    'attribution-utm': {
      facts: [
        ['UTM パラメータ', 'リンクに付けるタグ（utm_source、utm_medium、utm_campaign、任意で utm_term と utm_content）'],
        ['接点（タッチポイント）', '購入前のブランドとのあらゆる接触：広告、投稿、メール、検索'],
        ['アトリビューションモデル', '売上の貢献を接点どうしでどう分けるかのルール'],
        ['データドリブン アトリビューション', '自社データから貢献の配分を学ぶモデル。Google アナリティクス 4 の既定（最新のドキュメントを確認）'],
        ['ホールドアウトテスト', 'ランダムなグループに施策を見せずに比べる。その差が本当の上乗せ効果（インクリメンタリティ）']
      ],
      pitfalls: [
        'メールや SNS のリンクにタグがなく、訪問が「direct」になってチャネルが役に立たないように見える。',
        '表記がばらばら（Instagram、instagram、IG）で、1 つの参照元が 3 行に分かれる。',
        'ラストクリックで貢献ゼロのチャネルを止め、その後売上が落ちる。',
        'アトリビューションモデルを変えたのに、新しい数字を古いレポートと比べる。'
      ],
      uses: [
        'チーム共通の UTM 命名シート（小文字、参照元とメディアは決まったリストから）。',
        '毎月同じモデルで読むチャネル別レポート。',
        '1 つのチャネルの予算を大きく増やす前のホールドアウトテスト。'
      ],
      interview: [
        { q: 'ラストクリックで SNS 広告が過小評価されやすいのはなぜですか？', a: 'SNS 広告は旅の入り口になることが多いからです。見た人が後で検索やメールから戻ってきて買うと、ラストクリックは最後の接点に全部の貢献を与え、最初の接点は価値がないように見えます。' },
        { q: 'あるチャネルが本当に売上を増やしているか、どう確かめますか？', a: '実験をします。一部の人や地域に広告を出さないホールドアウトや地域テストをして、売上を比べます。アトリビューションは貢献を分けるだけで、上乗せ効果を測るのは実験です。' }
      ]
    },
    'ab-testing': {
      facts: [
        ['A/B テスト', '対照実験：ランダムな訪問者に A か B を見せ、1 つの指標を比べる'],
        ['仮説', '「X を変えれば指標 Y がよくなる。理由は Z」：テストの前に書く'],
        ['統計的有意性', '本当は差がない場合に、その差がどれほど起こりにくいか。95% がよく使われる基準'],
        ['2 つの率の z 検定', 'z = (B の率 − A の率) ÷ 標準誤差。|z| > 1.96 で約 95% の信頼度'],
        ['サンプル数', '基準の率と、見つけたい最小の向上幅から事前に決める。小さな向上ほど多くの訪問者が必要']
      ],
      pitfalls: [
        '毎日のぞいて、片方がリードした瞬間に止める（偽の勝ちが増える）。',
        '一度に複数を変えて、どれが効いたかわからなくなる。',
        '平日だけ、またはセール中だけ実施して、普通の週には当てはまらない。',
        '数百人の訪問者で、わずかな差を「勝ち」と呼ぶ。'
      ],
      uses: [
        'ランディングページの見出し、オファー、レイアウトのテスト。',
        '全員に送る前に、リストの一部でメールの件名をテストする。',
        'チームが過去のテストを繰り返さないよう、テスト記録を残す。'
      ],
      interview: [
        { q: '2 日で B がリード。テストを止めますか？', a: '止めません。初期の差はたいてい偶然です。事前に決めたサンプル数と期間（週単位）まで続け、それから差が有意かを確かめます。' },
        { q: 'テストが有意になりませんでした。無駄でしたか？', a: 'いいえ。その変更に大きな効果がないとわかり、勘で公開するのを防げました。記録して、次はもっと大胆な案を試します。' }
      ]
    }
  });
})();
