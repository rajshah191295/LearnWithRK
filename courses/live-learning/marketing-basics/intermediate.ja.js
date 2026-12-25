/* Marketing Basics & Digital Marketing track: Intermediate lessons (level 'mid').
 * 4. Owned, earned and paid channels  5. Content marketing  6. How search engines find you (SEO).
 * Stage is 800 x 450 px; the right panel is a NOTES panel and step `line` numbers are 0-indexed note lines.
 * Steps build on each other and each sets its own end state, so a deep link matches playback.
 * Numbers come from the data at the top of each lesson and are checked by a throw.
 * Ids start with mkb2- (intermediate.css); shared mkb- classes live in core.css.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var card = function (id, x, y, w, hd, body, t, extra) {
    return I(id, x, y, (hd ? '<div class="hd">' + hd + '</div>' : '') + body, { w: w, cls: 'card ' + (t || 'gray') + ' hidden ' + (extra || '') });
  };
  var ln = function (html, id, cls) { return '<div class="mkb-ln' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + html + '</div>'; };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var S = [];

  /* ======================= 4. Owned, Earned and Paid ======================= */
  var COLS = [
    { t: 'green', hd: 'オウンド', chips: ['ウェブサイト', 'メールリスト', 'LINE 公式アカウント'], traits: ['<b>管理：</b>しやすい', '<b>費用：</b>再利用は安い', '<b>速さ：</b>育つのは遅い'] },
    { t: 'purple', hd: 'アーンド', chips: ['レビュー', '記事掲載', 'シェア'], traits: ['<b>信頼：</b>いちばん高い', '<b>管理：</b>しにくい', '<b>費用：</b>媒体費でなく手間'] },
    { t: 'blue', hd: 'ペイド', chips: ['検索広告', 'SNS 広告', 'スポンサー投稿'], traits: ['<b>速さ：</b>速く、拡大できる', '<b>費用：</b>表示やクリックごと', '払うのをやめると<b>止まる</b>'] }
  ];
  var BUDGET = 500000, SPLIT = [30, 10, 60];   /* owned, earned, paid (%) */
  var PART = SPLIT.map(function (p) { return BUDGET * p / 100; });
  if (SPLIT[0] + SPLIT[1] + SPLIT[2] !== 100 || PART[2] !== 300000 || PART[0] !== 150000 || PART[1] !== 50000) throw new Error('owned-earned-paid: data drifted');
  var colHtml = function (c, k) {
    return '<div class="mkb-chips">' + c.chips.map(function (x, j) { return '<span class="chip ' + c.t + ' hidden" id="mkb2-oe-c' + k + j + '">' + x + '</span>'; }).join('') + '</div>' +
      c.traits.map(function (x, j) { return ln(x, 'mkb2-oe-t' + k + j, 'hidden'); }).join('');
  };
  var flow = ['ペイド広告で訪問者が来る', 'メールリストに登録', '満足した会員がレビューを投稿', 'レビューが新しい人を呼ぶ'];
  S.push({
    level: 'mid', id: 'owned-earned-paid', title: 'オウンド・アーンド・ペイドのチャネル', pillar: 'チャネル', file: 'channels.md',
    tag: '3 種類のチャネル、3 つの役割：ペイドでリーチを<b>借り</b>、オウンドで人を<b>つなぎ止め</b>、信頼を<b>得る</b>。',
    code: [
      '# オウンド・アーンド・ペイド',
      '3 種類のチャネル、それぞれ役割が違う',
      '',
      '# オウンド：自分で管理できる',
      '- ウェブサイト、メールリスト、LINE 公式アカウント',
      '- 再利用は安いが、育つのは遅い',
      '',
      '# アーンド：他の人が選んで広める',
      '- レビュー、記事掲載、口コミ、シェア',
      '- いちばん信頼され、いちばん管理しにくい',
      '',
      '# ペイド：注目を借りる',
      '- 検索広告、SNS 広告、スポンサー投稿',
      '- 速く拡大できるが、払うのをやめると止まる',
      '',
      '# 組み合わせて使う',
      '- ペイドで人を呼び、オウンドでつなぎ止める',
      '- 満足した会員がアーンドのリーチを生む',
      '- 例：月 ¥500k、ペイド 60%、オウンド 30%、アーンド 10%',
      '',
      '# まとめ',
      '- リーチは借りても、自分のものを育てる'
    ].join('\n'),
    html:
      COLS.map(function (c, k) { return card('mkb2-oe-k' + k, 20 + k * 260, 40, 240, c.hd, colHtml(c, k), c.t, 'mkb2-col'); }).join('') +
      I('mkb2-oe-flow', 20, 258, flow.map(function (f, j) { return '<span class="chip ' + ['blue', 'green', 'purple', 'purple'][j] + '">' + f + '</span>'; }).join('<em>→</em>'),
        { w: 760, cls: 'mkb2-flow hidden' }) +
      card('mkb2-oe-bud', 20, 314, 760, 'Hanabi Yoga： ' + yen(BUDGET) + ' ／月',
        '<div class="mkb2-stack">' +
        '<span class="blue" style="flex-basis:' + SPLIT[2] + '%">ペイド ' + SPLIT[2] + '% · ' + yen(PART[2]) + '</span>' +
        '<span class="green" style="flex-basis:' + SPLIT[0] + '%">オウンド ' + SPLIT[0] + '% · ' + yen(PART[0]) + '</span>' +
        '<span class="purple" style="flex-basis:' + SPLIT[1] + '%">' + SPLIT[1] + '%</span></div>' +
        '<div class="mkb-sm">アーンド ' + SPLIT[1] + '% · ' + yen(PART[1]) + '：コミュニティイベントと PR</div>', 'gray') +
      moral('mkb2-oe-moral', 'リーチは借りても、自分のものを育てる'),
    steps: [
      { line: [0, 1], say: 'Hanabi Yoga はオンラインのクラスを運営しています。使うチャネルはすべて 3 種類のどれかに入ります：<b>オウンド、アーンド、ペイド</b>。', run: function (a) {
        a.show('mkb2-oe-k0 mkb2-oe-k1 mkb2-oe-k2');
      }, wait: 3400 },
      { line: [3, 4], say: '<b>オウンド</b>チャネルは自分のものです：ウェブサイト、メールリスト、LINE 公式アカウント。', run: function (a) {
        [0, 1, 2].forEach(function (j) { a.later(220 * j, function () { a.show('mkb2-oe-c0' + j); }); });
      }, wait: 3200 },
      { line: [5], say: '自分で<b>管理</b>でき、ほぼ無料で何度も使えますが、育つのは遅いです。登録者は 1 人ずつ得るしかありません。', run: function (a) {
        a.show('mkb2-oe-t00 mkb2-oe-t01 mkb2-oe-t02');
      }, wait: 3600 },
      { line: [7, 8], say: '<b>アーンド</b>チャネルは、他の人が選んであなたについて話すものです：レビュー、記事掲載、投稿のシェア。', run: function (a) {
        [0, 1, 2].forEach(function (j) { a.later(220 * j, function () { a.show('mkb2-oe-c1' + j); }); });
      }, wait: 3400 },
      { line: [9], say: 'アーンドのリーチはお金を払っていないので<b>いちばん信頼</b>されますが、いちばん管理できません。', run: function (a) {
        a.show('mkb2-oe-t10 mkb2-oe-t11 mkb2-oe-t12');
      }, wait: 3400 },
      { line: [11, 12], say: '<b>ペイド</b>チャネルは注目を借ります：検索広告、SNS 広告、スポンサー投稿。', run: function (a) {
        [0, 1, 2].forEach(function (j) { a.later(220 * j, function () { a.show('mkb2-oe-c2' + j); }); });
      }, wait: 3200 },
      { line: [13], say: 'ペイドは<b>速く拡大</b>できますが、予算を止めた日に訪問者も<b>止まります</b>。', run: function (a) {
        a.show('mkb2-oe-t20 mkb2-oe-t21 mkb2-oe-t22'); a.add('mkb2-oe-t22', 'mkb-bad'); a.flash('mkb2-oe-t22');
      }, wait: 3400 },
      { line: [15, 16, 17], say: '3 つは<b>組み合わせる</b>とよく働きます。ペイドで人を呼び、オウンドでつなぎ止め、満足した会員がアーンドのリーチを生みます。', run: function (a) {
        a.show('mkb2-oe-flow');
        a.send('mkb2-oe-k2', 'mkb2-oe-k0', '訪問者'); a.later(700, function () { a.send('mkb2-oe-k0', 'mkb2-oe-k1', 'レビュー', 'ok'); });
      }, wait: 3800 },
      { line: [18], say: '予算 ' + yen(BUDGET) + ' ／月の配分の例：<b>' + SPLIT[2] + '%</b> をリーチのためのペイドに、 ' + SPLIT[0] + '% をオウンドのコンテンツに、 ' + SPLIT[1] + '% をコミュニティと PR に。', run: function (a) {
        a.show('mkb2-oe-bud');
      }, wait: 3600 },
      { line: [20, 21], say: '必要なときはリーチを<b>借り</b>、自分のものを<b>育てましょう</b>。', run: function (a) {
        a.show('mkb2-oe-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. Content Marketing ======================= */
  var VIEWS = 6000, R_SIGN = 3, R_TRIAL = 20, R_JOIN = 25;
  var SIGN = VIEWS * R_SIGN / 100, TRIAL = SIGN * R_TRIAL / 100, JOIN = TRIAL * R_JOIN / 100;
  if (SIGN !== 180 || TRIAL !== 36 || JOIN !== 9) throw new Error('content-marketing: data drifted');
  var PIECES = [
    { t: 'purple', f: '記事', title: 'デスクワークの背中に効く 5 つのストレッチ' },
    { t: 'blue', f: 'ショート動画', title: '60 秒ストレッチ' },
    { t: 'green', f: 'ガイド（PDF）', title: '7 日間スタートプラン' }
  ];
  var CH = ['検索 → ブログ', 'Instagram リール', 'メールリスト'];
  var tile = function (id, x, small, big, sub, t) {
    return I(id, x, 268, '<small>' + small + '</small><b>' + big + '</b><i>' + sub + '</i>', { w: 160, cls: 'card mkb-tile mkb2-tl ' + t + ' hidden' });
  };
  var CAL = [
    ['記事', 'デスク背中ストレッチ', '', '朝のルーティン', ''],
    ['ショート動画', 'そこから 3 本', 'そこから 3 本', 'そこから 3 本', 'そこから 3 本'],
    ['メール', 'コツ + ガイドのリンク', '会員の体験談', 'コツ + ガイドのリンク', '体験レッスンの案内']
  ];
  S.push({
    level: 'mid', id: 'content-marketing', title: '注目を集めるコンテンツ', pillar: 'コンテンツ', file: 'content.md',
    tag: '<b>まず助け、売るのは後</b>：本当の質問に答え、読者を次のステップへ誘いましょう。',
    code: [
      '# コンテンツマーケティング',
      'まず助け、売るのは後',
      '',
      '# 本当の質問から始める',
      '- 営業のやりとり、コメント、検索語から',
      '- 1 つの質問 = 1 つのコンテンツ',
      '',
      '# 形式を選ぶ',
      '- 検索には記事、SNS にはショート動画、メールにはガイド',
      '',
      '# 次のステップへ誘う',
      '- メールアドレスと引き換えに役立つものを渡す',
      '- その後ナーチャリング：コツ、体験談、体験の案内',
      '',
      '# 計画して再利用する',
      '- 1 本の柱コンテンツから小さく切り出す',
      '- 一定のリズムで公開する',
      '',
      '# まとめ',
      '- 本当の質問に答え、次のステップへ誘う'
    ].join('\n'),
    html:
      svg(PIECES.map(function (p, k) { return wire('mkb2-cm-w' + k, 'M512 ' + (68 + k * 74) + ' L548 ' + (68 + k * 74), { marker: 'm-arrow' }); }).join('')) +
      card('mkb2-cm-q', 20, 40, 240, 'よく聞かれる質問',
        ln('「デスクワークで固まった背中にヨガは効く？」', 'mkb2-cm-q0') + ln('「体が硬くても始められる？」', 'mkb2-cm-q1') +
        ln('「10 分でできる朝のルーティンは？」', 'mkb2-cm-q2') + '<div class="mkb-sm">チャット、コメント、検索語から</div>', 'amber', 'mkb2-q') +
      PIECES.map(function (p, k) {
        return card('mkb2-cm-p' + k, 290, 40 + k * 74, 220, '<span id="mkb2-cm-f' + k + '" class="hidden">' + p.f + '</span>', ln(p.title), p.t, 'mkb2-pc');
      }).join('') +
      CH.map(function (c, k) { return I('mkb2-cm-c' + k, 556, 54 + k * 74, c, { w: 200, cls: 'chip big ' + PIECES[k].t + ' hidden' }); }).join('') +
      tile('mkb2-cm-n0', 20, '記事の閲覧', num(VIEWS), '／月', 'purple') +
      tile('mkb2-cm-n1', 220, 'ガイド登録', num(SIGN), R_SIGN + '%（閲覧数比）', 'green') +
      tile('mkb2-cm-n2', 420, '体験レッスン', num(TRIAL), R_TRIAL + '%（登録者比）', 'blue') +
      tile('mkb2-cm-n3', 620, '新規会員', num(JOIN), R_JOIN + '%（体験者比）', 'amber') +
      [0, 1, 2].map(function (k) { return I('mkb2-cm-a' + k, 189 + k * 200, 296, '→', { cls: 'mkb2-arrow hidden' }); }).join('') +
      card('mkb2-cm-cal', 20, 40, 760, '4 週間のコンテンツ計画',
        '<div class="mkb2-cal"><span class="mkb2-ch"></span><span class="mkb2-ch">1 週目</span><span class="mkb2-ch">2 週目</span><span class="mkb2-ch">3 週目</span><span class="mkb2-ch">4 週目</span>' +
        CAL.map(function (r, i) {
          return r.map(function (c, j) { return '<span class="' + (j ? (c ? 'mkb2-c' + i : '') : 'mkb2-ch') + '">' + c + '</span>'; }).join('');
        }).join('') + '</div>' +
        '<div class="mkb-sm hidden" id="mkb2-cm-rh">リズム：記事は 2 週に 1 本 · 動画は週 3 本 · メールは週 1 通</div>', 'gray') +
      moral('mkb2-cm-moral', '本当の質問に答え、次のステップへ誘う'),
    steps: [
      { line: [0, 1], say: '人は広告ではなく<b>答え</b>を求めています。コンテンツマーケティングはまず助け、売るのは後です。', run: function (a) {
        a.show('mkb2-cm-q');
      }, wait: 3200 },
      { line: [3, 4, 5], say: 'Hanabi はチャット、コメント、検索語から<b>本当の質問</b>を集めます。1 つの質問が 1 つのコンテンツになります。', run: function (a) {
        [0, 1, 2].forEach(function (k) {
          a.later(350 * k, function () { a.show('mkb2-cm-p' + k); a.send('mkb2-cm-q' + k, 'mkb2-cm-p' + k, '?'); });
        });
      }, wait: 3800 },
      { line: [7, 8], say: '人が探す場所に合わせて<b>形式</b>を選びます：検索には記事、SNS にはショート動画、メールにはガイド。', run: function (a) {
        a.show('mkb2-cm-f0 mkb2-cm-f1 mkb2-cm-f2');
        a.draw('mkb2-cm-w0 mkb2-cm-w1 mkb2-cm-w2'); a.show('mkb2-cm-c0 mkb2-cm-c1 mkb2-cm-c2');
      }, wait: 3800 },
      { line: [10, 11], say: '記事では、メールアドレスと引き換えに無料の<b>7 日間プラン</b>を渡します。 ' + num(VIEWS) + ' 回の閲覧のうち ' + R_SIGN + '% が登録：<b>' + SIGN + '</b> 人です。', run: function (a) {
        a.show('mkb2-cm-n0 mkb2-cm-n1 mkb2-cm-a0'); a.add('mkb2-cm-p2', 'glow');
      }, wait: 3800 },
      { line: [12], say: 'メールで<b>ナーチャリング</b>します：コツ、会員の体験談、そして体験レッスン。 ' + TRIAL + ' 人が体験し、<b>' + JOIN + '</b> 人が会員になります。', run: function (a) {
        a.later(0, function () { a.show('mkb2-cm-n2 mkb2-cm-a1'); });
        a.later(500, function () { a.show('mkb2-cm-n3 mkb2-cm-a2'); });
      }, wait: 3800 },
      { line: [12], say: '1 本の記事から ' + JOIN + ' 人の会員。しかも閲覧ごとにお金を払わず、毎月働き続けます。', run: function (a) {
        a.flash('mkb2-cm-n3'); a.add('mkb2-cm-n3', 'glow');
      }, wait: 3400 },
      { line: [14, 15], say: '先に計画して<b>再利用</b>します：1 本の柱記事が 3 本のショート動画と 1 通のメールになります。', run: function (a) {
        a.hide('mkb2-cm-q mkb2-cm-p0 mkb2-cm-p1 mkb2-cm-p2 mkb2-cm-c0 mkb2-cm-c1 mkb2-cm-c2 mkb2-cm-w0 mkb2-cm-w1 mkb2-cm-w2');
        a.show('mkb2-cm-cal');
      }, wait: 3800 },
      { line: [16], say: '<b>一定のリズム</b>は単発の集中に勝ります。人も検索エンジンも、いつ来るかを覚えてくれます。', run: function (a) {
        a.show('mkb2-cm-rh'); a.flash('mkb2-cm-rh');
      }, wait: 3400 },
      { line: [18, 19], say: '<b>本当の質問</b>に答え、<b>次のステップ</b>へ誘いましょう。', run: function (a) {
        a.show('mkb2-cm-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. How Search Engines Find You ======================= */
  var IMP = 8000, CTR_BEFORE = 1.5, CTR_AFTER = 9, POS_BEFORE = 6, POS_AFTER = 2;
  var CLK_B = IMP * CTR_BEFORE / 100, CLK_A = IMP * CTR_AFTER / 100;
  if (CLK_B !== 120 || CLK_A !== 720 || CLK_A / CLK_B !== 6) throw new Error('seo-basics: data drifted');
  var RES = ['デスクストレッチ入門 · OfficeLife', '仕事中の腰痛 · FitNote', 'ストレッチガイド · Kenko Clinic', '初心者のヨガ · ZenDaily', '正しく座る · ChairCo ブログ'];
  var ME_T = 'デスク背中ストレッチ 5 選 · Hanabi';
  var ry = function (pos) { return 104 + (pos - 1) * 32; };
  /* result order before and after: index into RES, -1 = our page */
  var BEFORE = [0, 1, 2, 3, 4, -1], AFTER = [0, -1, 1, 2, 3, 4];
  if (BEFORE.indexOf(-1) + 1 !== POS_BEFORE || AFTER.indexOf(-1) + 1 !== POS_AFTER) throw new Error('seo-basics: order drifted');
  var placeRes = function (a, order) {
    order.forEach(function (r, k) {
      var el = r < 0 ? 'mkb2-se-me' : 'mkb2-se-r' + r;
      a.move(el, 540, ry(k + 1)); a.text(el + '-n', String(k + 1));
    });
  };
  var PG = [
    { id: 'mkb2-se-g0', x: 95, y: 78, w: 100, t: 'ホーム' },
    { id: 'mkb2-se-g1', x: 36, y: 146, w: 100, t: 'ブログ' },
    { id: 'mkb2-se-g2', x: 156, y: 146, w: 100, t: 'クラス' },
    { id: 'mkb2-se-g3', x: 36, y: 206, w: 220, t: '記事：デスク背中ストレッチ 5 選' }
  ];
  var FX = ['✓ 質問に答えている', '✓ わかりやすいタイトルと見出し', '✓ 役立つ、オリジナル', '✓ スマホで速い', '✓ 他のページからリンク'];
  S.push({
    level: 'mid', id: 'seo-basics', title: '検索エンジンに見つけてもらう', pillar: 'SEO', file: 'seo.md',
    tag: '検索は<b>クロール、インデックス、ランキング</b>の 3 段階で動きます。見つけてもらいやすくし、いちばんよい答えになりましょう。',
    code: [
      '# 検索エンジンに見つけてもらう',
      'クロール → インデックス → ランキング',
      '',
      '# 1. クロール',
      '- ボットがリンクとサイトマップをたどってページを見つける',
      '',
      '# 2. インデックス',
      '- ページが保存され、トピックごとに整理される',
      '- noindex タグやブロックされたページは載らない',
      '',
      '# 3. ランキング',
      '- 検索した人の意図に合わせる',
      '- 役立つ明確な内容。タイトルと見出しでトピックを示す',
      '- 速い、スマホ対応、他のページからリンクされている',
      '',
      '# 測る',
      '- 表示回数 → クリック（CTR）→ 成果につながる訪問',
      '',
      '# まとめ',
      '- 検索する人にとっていちばんよい答えを書く'
    ].join('\n'),
    html:
      svg(wire('mkb2-se-l0', 'M128 110 L92 146', { marker: 'm-arrow' }) + wire('mkb2-se-l1', 'M162 110 L200 146', { marker: 'm-arrow' }) +
        wire('mkb2-se-l2', 'M86 178 L86 206', { marker: 'm-arrow' })) +
      card('mkb2-se-site', 20, 40, 252, 'hanabi-yoga.jp', '', 'gray', 'mkb2-site') +
      PG.map(function (g) { return I(g.id, g.x, g.y, g.t, { w: g.w, cls: 'mkb2-pg gray hidden' }); }).join('') +
      card('mkb2-se-idx', 290, 40, 222, 'インデックス',
        ln('デスク 背中 ストレッチ → /blog/desk-back', 'mkb2-se-i0', 'hidden') + ln('ヨガ クラス オンライン → /classes', 'mkb2-se-i1', 'hidden') +
        ln('noindex：/cart（載せない）', 'mkb2-se-i2', 'hidden mkb-bad'), 'purple', 'mkb2-idx') +
      card('mkb2-se-serp', 530, 40, 250, '検索結果', '', 'blue', 'mkb2-serp') +
      I('mkb2-se-qq', 540, 70, '⌕ デスクワーク 背中 ストレッチ ヨガ', { w: 230, cls: 'mkb2-q2 hidden' }) +
      RES.map(function (r, k) { return I('mkb2-se-r' + k, 540, ry(BEFORE.indexOf(k) + 1), '<i id="mkb2-se-r' + k + '-n">' + (BEFORE.indexOf(k) + 1) + '</i>' + r, { w: 230, cls: 'mkb2-res hidden' }); }).join('') +
      I('mkb2-se-me', 540, ry(POS_BEFORE), '<i id="mkb2-se-me-n">' + POS_BEFORE + '</i>' + ME_T, { w: 230, cls: 'mkb2-res mkb2-me hidden' }) +
      I('mkb2-se-int', 290, 226, '検索意図：やり方を知りたい（情報収集）', { w: 222, cls: 'chip amber mkb2-wrap hidden' }) +
      I('mkb2-se-fx', 20, 276, FX.map(function (f, k) { return '<span class="chip green hidden" id="mkb2-se-x' + k + '">' + f + '</span>'; }).join(''), { w: 492, cls: 'mkb-chips hidden' }) +
      card('mkb2-se-m', 530, 322, 250, '',
        '<div class="mkb-sm" id="mkb2-se-m0">#' + POS_BEFORE + ' · CTR ' + CTR_BEFORE + '% → <b>' + CLK_B + ' クリック</b></div>' +
        '<div class="mkb-sm hidden" id="mkb2-se-m1">#' + POS_AFTER + ' · CTR ' + CTR_AFTER + '% → <b>' + CLK_A + ' クリック</b></div>', 'green') +
      moral('mkb2-se-moral', '検索する人にとっていちばんよい答えを書く'),
    steps: [
      { line: [0, 1], say: 'Hanabi のサイトには、<b>リンク</b>でつながった数ページがあります。検索エンジンは 3 つの段階でページを見つけ、保存し、順位をつけます。', run: function (a) {
        a.show('mkb2-se-site mkb2-se-g0 mkb2-se-g1 mkb2-se-g2 mkb2-se-g3'); a.draw('mkb2-se-l0 mkb2-se-l1 mkb2-se-l2');
      }, wait: 3400 },
      { line: [3, 4], say: '<b>クロール</b>：ボットが既知のページから始め、リンク（とサイトマップ）をたどって新しいページを見つけます。', run: function (a) {
        a.send('mkb2-se-g0', 'mkb2-se-g1', 'ボット'); a.later(700, function () { a.send('mkb2-se-g1', 'mkb2-se-g3', 'ボット'); });
        PG.forEach(function (g, k) { a.later(250 * k, function () { a.rm(g.id, 'gray'); a.add(g.id, 'blue'); }); });
      }, wait: 3600 },
      { line: [6, 7], say: '<b>インデックス</b>：見つかったページは、図書館の目録のようにトピックごとに保存・整理されます。', run: function (a) {
        a.show('mkb2-se-idx mkb2-se-i0 mkb2-se-i1');
      }, wait: 3400 },
      { line: [8], say: '<b>noindex</b> タグのあるページや、ボットがブロックされたページは載りません。カートのページは検索に出るべきではありません。', run: function (a) {
        a.show('mkb2-se-i2'); a.flash('mkb2-se-i2');
      }, wait: 3400 },
      { line: [10, 11], say: '<b>ランキング</b>：検索ごとに、どれだけよく答えているかでページを並べます。この人は<b>やり方を知りたい</b>のに、Hanabi の記事はまだ #' + POS_BEFORE + '.', run: function (a) {
        a.show('mkb2-se-serp mkb2-se-qq mkb2-se-me mkb2-se-int'); RES.forEach(function (r, k) { a.show('mkb2-se-r' + k); });
        a.flash('mkb2-se-me');
      }, wait: 3800 },
      { line: [12], say: 'Hanabi は記事を書き直します。最初の数行で<b>質問に答え</b>、わかりやすいタイトルと見出し、オリジナルの写真を付けます。', run: function (a) {
        a.show('mkb2-se-fx mkb2-se-x0 mkb2-se-x1 mkb2-se-x2');
      }, wait: 3800 },
      { line: [13], say: 'さらにページを<b>スマホで速く</b>し、他のページからリンクします。数週間後、記事は <b>#' + POS_AFTER + '</b>.', run: function (a) {
        a.show('mkb2-se-x3 mkb2-se-x4'); placeRes(a, AFTER); a.add('mkb2-se-me', 'glow');
      }, wait: 3800 },
      { line: [15, 16], say: '測ってみましょう： ' + num(IMP) + ' 人が検索結果でこの記事を見ました。クリック率は ' + CTR_BEFORE + '% から ' + CTR_AFTER + '% に上がり、クリック数は ' + CLK_B + ' → <b>' + CLK_A + '</b>.', run: function (a) {
        a.show('mkb2-se-m mkb2-se-m1'); a.flash('mkb2-se-m1');
      }, wait: 3800 },
      { line: [18, 19], say: '見つけてもらいやすくし、検索する人にとって<b>いちばんよい答え</b>を書きましょう。', run: function (a) {
        a.show('mkb2-se-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'owned-earned-paid': {
      facts: [
        ['オウンドメディア', '自分で管理するチャネル：ウェブサイト、ブログ、メールリスト、アプリ、LINE 公式アカウント、自社の SNS アカウント'],
        ['アーンドメディア', 'お金を払わずに得た注目：レビュー、記事掲載、口コミ、シェア、自然検索の結果'],
        ['ペイドメディア', '買う注目：検索広告、SNS 広告、ディスプレイ広告、スポンサー投稿'],
        ['シェアードメディア', 'SNS 投稿を 4 つ目の種類とするチームもある。種類の境目はあいまい'],
        ['ファーストパーティデータ', 'メール登録のように顧客が直接渡してくれる情報。自分のものとして残る']
      ],
      pitfalls: [
        '予算を全部ペイドに入れ、広告を止めた週に売上がゼロになる。',
        'メールリストを持たず、1 つの SNS アカウントのような管理できない場所だけに頼る。',
        '偽のレビューでアーンドメディアを「買おう」とする。不誠実で、法律に反することも多い。',
        'つながりを保つ手段（登録、フォロー）のないページにペイドの訪問者を送る。'
      ],
      uses: [
        '3 種類に年間予算を配分し、それぞれの割合に理由をつける。',
        '役立つ登録特典で、ペイドの訪問者をオウンドの連絡先に変える。',
        'よいレッスンの後など、ちょうどよいタイミングで満足した顧客にレビューをお願いする。'
      ],
      interview: [
        { q: 'ペイド広告が効くなら、全部ペイドに使えばよいのでは？', a: 'ペイドのリーチは支出を止めると止まり、規模を広げるほど高くなります。オウンドはお金を払って集めた人をつなぎ止め、アーンドは広告では買えない信頼を加えます。' },
        { q: 'LINE 公式アカウントはオウンド？ペイド？', a: 'オウンドです。アカウントを自分で管理し、友だち追加した人にメッセージを送れます。アカウントやメッセージの宣伝にお金を払う部分はペイドメディアです。' }
      ]
    },
    'content-marketing': {
      facts: [
        ['コンテンツマーケティング', '役立つ素材をつくり、ふさわしい人に見つけてもらい、買う前に信頼してもらうこと'],
        ['リードマグネット', 'メールアドレスと引き換えに渡す無料で役立つもの（ガイド、チェックリスト、テンプレート）'],
        ['ナーチャリング', '新しい連絡先が購入へ進めるよう計画した一連のメッセージ'],
        ['柱（ピラー）コンテンツ', '1 つのトピックを深く扱う大きなコンテンツ。小さなコンテンツがそこへリンクしたり、そこから切り出されたりする'],
        ['再利用（リパーパス）', '1 つのコンテンツを複数の形式にする：動画、投稿、メール、スライド']
      ],
      pitfalls: [
        '顧客が聞くことではなく、会社が言いたいことを書く。',
        '1 か月だけたくさん公開して、その後 3 か月何もしない。',
        '次のステップがない：登録もリンクもオファーもない素晴らしい記事。',
        '他人の記事をまねる。検索エンジンも読者も、オリジナルで実体験に基づく内容を評価する。'
      ],
      uses: [
        '顧客によくある質問トップ 10 を集め、それぞれに 1 本ずつ計画する。',
        'ブログの無料ガイドで、毎月メールリストを増やす。',
        'マーケティング、営業、サポートが、いつ何が出るかを共有するカレンダー。'
      ],
      interview: [
        { q: 'どのコンテンツをつくるか、どう決めますか？', a: '営業のやりとり、問い合わせ、コメント、検索語の本当の質問から始め、購入につながるものを選び、その人たちが探す場所に合わせて形式を決めます。' },
        { q: 'コンテンツはどう測りますか？', a: '閲覧数だけでなく、各コンテンツが起こすはずの次のステップ（登録、体験、購入）と、それをどれだけ長く生み続けるかを追います。' }
      ]
    },
    'seo-basics': {
      facts: [
        ['SEO', '検索エンジン最適化：ページを見つけやすく、いちばんよい答えにして、無料（自然検索）の訪問を得ること'],
        ['クロール · インデックス · ランキング', 'リンクとサイトマップでページを見つけ、保存し、検索ごとに並べる'],
        ['検索意図', '検索する人が求めるもの：知りたい（情報収集）、サイトへ行きたい（案内）、比べたい（比較検討）、買いたい（取引）'],
        ['タイトルタグとメタディスクリプション', '検索結果に表示されることが多い。検索エンジンが書き換えることもある'],
        ['日本', 'Yahoo! JAPAN の検索は 2010 年から Google の検索技術を使っているので、同じ基本が両方に当てはまる']
      ],
      pitfalls: [
        'すべての文にキーワードを詰め込む。読みにくく、役に立たない。',
        'うっかりページをブロックする（公開後も noindex が残る、robots.txt のルール）。',
        '本当のオリジナルの答えではなく、他サイトの繰り返しの薄いページ。',
        '数日で結果を期待する。順位の変化にはふつう数週間かかる。'
      ],
      uses: [
        'Google Search Console のような無料ツールで、検索語、クリック、インデックスの問題を確かめる。',
        '人が実際に入力する質問を軸にブログ記事を計画する。',
        '遅いスマホページや切れた内部リンクを直す。'
      ],
      interview: [
        { q: '検索エンジンのしくみを 3 段階で説明してください。', a: 'リンクとサイトマップをたどってウェブをクロールし、見つけたページをトピックごとにインデックスし、検索ごとに検索者のニーズへの合い方でインデックス済みのページを順位づけします。' },
        { q: 'ページは上位に出るのに誰もクリックしません。何を確かめますか？', a: '検索結果に出るタイトルと説明文が、意図に合い、はっきりした答えを約束しているか。順位も確かめます。上位数件より下ではクリックが大きく減ります。公式の案内：Google 検索セントラル。' }
      ]
    }
  });
})();
