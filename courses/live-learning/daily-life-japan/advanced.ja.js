/* Japanese for Daily Life in Japan track: Advanced lessons (level 'adv'): the real cost of moving in,
 * comparing two listings, moving out and the deposit. Uses the scene kit window.TDLJ from core.js.
 * Stage is 800 x 450 px. Every class and id starts with tdailylifej- (CSS: core.css + advanced.css).
 * Flats, agents, people and every price are fictional examples. General education, not legal advice:
 * read your own contract and check official sources. */
(function () {
  'use strict';
  var K = window.TDLJ;
  var jp = K.jp, hd = K.hd, fd = K.fd, sm = K.sm, li = K.li, yen = K.yen;
  var S = [];

  /* ======================= 8. The real cost of moving in ======================= */
  var RENT = 78000, MGMT = 4000, MONTHLY = RENT + MGMT;
  /* [key, kanji, reading, English, amount, tone, back?] */
  var COST = [
    ['shiki', '敷金', 'shikikin', '敷金（1か月分）', RENT, 'green', true],
    ['rei', '礼金', 'reikin', '礼金（1か月分）', RENT, 'red', false],
    ['chu', '仲介手数料', 'chūkai tesūryō', '仲介手数料（1か月分＋税）', Math.round(RENT * 1.1), 'amber', false],
    ['mae', '前家賃', 'mae-yachin', '翌月分の家賃を前払い', MONTHLY, 'blue', false],
    ['hosho', '保証会社', 'hoshō gaisha', '保証会社（50%）', MONTHLY * 0.5, 'purple', false],
    ['kasai', '火災保険', 'kasai hoken', '火災保険（2年）', 18000, 'gray', false],
    ['kagi', '鍵交換', 'kagi kōkan', '鍵の交換', 16500, 'gray', false]
  ];
  var TOTAL = COST.reduce(function (s, c) { return s + c[4]; }, 0);
  var BACK = COST.filter(function (c) { return c[6]; }).reduce(function (s, c) { return s + c[4]; }, 0);
  if (Math.round(TOTAL) !== 399300 || BACK !== 78000 || TOTAL - RENT !== 321300) throw new Error('move-in: cost data drifted');
  var RATIO = (TOTAL / RENT).toFixed(1);
  var BW = 760, sc = BW / TOTAL;
  var xs = []; COST.reduce(function (x, c) { xs.push(x); return x + c[4]; }, 0);
  var it8 = [K.card('mo', 20, 14, 360, hd('毎月 · 毎月の支払い') + fd('家賃 · 賃料', yen(RENT)) + fd('管理費 · 建物の管理費', yen(MGMT)) + fd('合計', '<b>' + yen(MONTHLY) + '</b>'), 'blue')];
  COST.forEach(function (c, k) {
    var x = 20 + Math.round(xs[k] * sc), w = Math.round(c[4] * sc) - 2;
    it8.push(K.box('s' + k, x, 176, w, '', 'tdailylifej-seg', c[5], 46));
    it8.push(K.box('l' + k, 400, 14, 380, hd(c[1] + ' · ' + c[2]) + '<div class="tdailylifej-big">' + yen(c[4]) + '</div>' + sm(c[3] + (c[6] ? ' · 通常は修繕費を引いて返金' : ' · 返金なし')), 'card tdailylifej-box', c[5]));
  });
  it8.push(K.box('tot', 20, 236, 760, '', 'tdailylifej-tag', 'amber'));
  it8.push(K.card('neg', 20, 276, 760, '', 'green'));
  var segsTo = function (n) { var r = []; for (var k = 0; k < n; k++) r.push('s' + k); return r.join(' '); };
  var runTot = function (n) { var s = 0; for (var k = 0; k < n; k++) s += COST[k][4]; return 'ここまで: ' + yen(Math.round(s)); };
  var lab = function (k) { return { on: 'mo ' + segsTo(k + 1) + ' tot l' + k, text: { tot: runTot(k + 1) } }; };
  var step = function (k, at, say) { var o = lab(k); o.at = at; o.say = say; o.flash = 's' + k; return o; };
  S.push(K.lesson({
    level: 'adv', id: 'dlj-move-in-cost', short: 'a1', title: '入居にかかる本当の費用', pillar: '賃貸',
    tag: '' + yen(RENT) + ' の部屋なら、入居時に家賃の約 <b>' + RATIO + ' か月分</b>が必要になることも。初期費用を1行ずつ読みましょう。',
    notes: [
      { key: 'h', t: '# 初期費用 · 入居時の費用' },
      { key: 'm', t: '家賃 + 管理費 = 毎月実際に払う額' },
      { t: '' },
      { key: 'c1', t: '敷金 · 預け金、修繕費を引いて返金' },
      { key: 'c2', t: '礼金 · 大家へのお礼、返金なし' },
      { key: 'c3', t: '仲介手数料 · 上限は家賃1か月分＋税' },
      { key: 'c4', t: '前家賃 · 前払いの家賃' },
      { key: 'c5', t: '保証会社 · 家賃を保証する会社' },
      { key: 'c6', t: '火災保険 · 鍵交換 · 新しい鍵' },
      { t: '' },
      { key: 's', t: '# 合計' },
      { key: 's1', t: '- 家賃の4〜6か月分が多い。戻る可能性があるのは敷金だけ' },
      { t: '' },
      { key: 'n', t: '# 安くするには' },
      { key: 'n1', t: '- 「礼金なし」「フリーレント」で探す' },
      { key: 'n2', t: '礼金の交渉はできますか。（交渉できるか聞く）' },
      { t: '' },
      { key: 't', t: '# まとめ' },
      { key: 't1', t: '- まず見積もりをもらう' }
    ],
    items: it8,
    moral: '契約前に見積もりの全体を確認：家賃の約5か月分',
    steps: [
      { at: 'h m', on: 'mo', say: '家賃は ' + yen(RENT) + '、それに<b>管理費</b>がかかります。実際の支払いは毎月 <b>' + yen(MONTHLY) + '</b> です。' },
      step(0, 'c1', '<b>敷金</b>は預け金で、1か月分が多いです。退去時に修繕費を引いて戻ってきます。'),
      step(1, 'c2', '<b>礼金</b>は大家さんへのお礼のお金です。戻ってきません。'),
      step(2, 'c3', '<b>仲介手数料</b>は上限が家賃1か月分＋消費税10%です: ' + yen(Math.round(RENT * 1.1)) + '.'),
      step(3, 'c4', '翌月分を前払いします（<b>前家賃</b>）。家賃と管理費の両方です。'),
      step(4, 'c5', '今は多くの大家さんが<b>保証会社</b>の利用を求めます。ここでは1か月分の50%で、後から年間の更新料もかかります。'),
      { at: 'c6', on: 'mo ' + segsTo(7) + ' tot', text: { tot: runTot(7) }, flash: 's5 s6',
        say: '<b>火災保険</b>と<b>鍵交換</b>は小さい額ですが、この例では必須です。' },
      { at: 's s1', on: 'mo ' + segsTo(7) + ' tot', text: { tot: '合計: <b>' + yen(TOTAL) + '</b> = ' + RATIO + ' × 家賃 · 後で戻る可能性: 最大 ' + yen(BACK) }, cls: { s1: 'tdailylifej-dim', s2: 'tdailylifej-dim', s3: 'tdailylifej-dim', s4: 'tdailylifej-dim', s5: 'tdailylifej-dim', s6: 'tdailylifej-dim' },
        say: '合計: <b>' + yen(TOTAL) + '</b>、家賃の約 ' + RATIO + ' か月分です。戻る可能性があるのは敷金（' + yen(BACK) + '）だけです。' },
      { at: 'n n1 n2 t t1', add: 'neg moral', cls: { s1: '', s2: '', s3: '', s4: '', s5: '', s6: '' },
        text: { neg: hd('安くするには') + li('礼金なしの物件: ' + yen(TOTAL) + ' − ' + yen(RENT) + ' = <b>' + yen(TOTAL - RENT) + '</b>') + li('聞き方: 礼金の交渉はできますか。(reikin no kōshō wa dekimasu ka)') },
        say: '<b>礼金なし</b>の物件なら ' + yen(RENT) + '安くなります。交渉できるか丁寧に聞くこともできます。' }
    ]
  }));

  /* ======================= 9. Comparing two listings ======================= */
  var TSUBO = 1.62, WALK = 80;
  var L = [ /* [name, layout, m2, walk min, built, rent, fee, renewal months, lease] */
    ['A', '1K', 22.0, 4, 1996, 72000, 3000, 1, '普通借家 futsū shakuya'],
    ['B', '1LDK', 35.2, 13, 2020, 86000, 5000, 0, '定期借家 teiki shakuya · 2年']
  ];
  var per = function (l) { return l[5] + l[6]; };
  var two = function (l) { return per(l) * 24 + l[7] * l[5]; };
  if (two(L[0]) !== 1872000 || two(L[1]) !== 2184000 || L[1][3] * WALK !== 1040 || L[0][3] * WALK !== 320) throw new Error('listings: data drifted');
  var ROOM6 = (6 * TSUBO).toFixed(1);
  var OLD = 1981;
  var card = function (l) {
    return hd('物件 ' + l[0]) + fd('間取り', l[1]) + fd('専有面積', l[2].toFixed(1) + 'm²') + fd('駅徒歩', l[3] + '分') + fd('築年', l[4] + '年') +
      fd('賃料', yen(l[5])) + fd('管理費', yen(l[6])) + fd('更新料', l[7] ? l[7] + 'ヶ月' : '—');
  };
  var it9 = [
    K.card('A', 20, 14, 240, card(L[0]), 'blue'),
    K.card('B', 540, 14, 240, card(L[1]), 'purple'),
    K.box('pA', 290, 20, 220, '<div class="tdailylifej-plan tdailylifej-p1k"><span class="tdailylifej-r1">洋室 7帖</span><span class="tdailylifej-k">K</span><span class="tdailylifej-ub">UB</span></div>', '', 'blue', 160),
    K.box('pB', 290, 196, 220, '<div class="tdailylifej-plan tdailylifej-p1l"><span class="tdailylifej-r1">洋室 6帖</span><span class="tdailylifej-ldk">LDK 11帖</span><span class="tdailylifej-ub">UB</span></div>', '', 'purple', 180),
    K.card('ex', 290, 20, 230, '', 'amber', 360),
    K.card('res', 20, 286, 760, '', 'green')
  ];
  var exT = function (h, body) { return hd(h) + body; };
  S.push(K.lesson({
    level: 'adv', id: 'dlj-listing-compare', short: 'a2', title: '2つの物件情報を読んで比べる', pillar: '賃貸',
    tag: '<b>1K</b>、帖、駅徒歩、築年を読み解き、表示の家賃ではなく2年間の費用で比べます。',
    notes: [
      { key: 'h', t: '# 物件情報 · 物件の情報' },
      { key: 'l1', t: '間取り · 1K、1DK、1LDK' },
      { key: 'l2', t: '  K キッチン · D ダイニング · L リビング · 数字 = 部屋数' },
      { key: 'a1', t: '専有面積 · m²で表示。1帖 ≥ 1.62m²' },
      { key: 'w1', t: '駅徒歩 · 広告では1分 = 80m' },
      { key: 'b1', t: '築年 · 建てた年。1981年以前の建物は要確認' },
      { t: '' },
      { key: 'c', t: '# 契約の言葉' },
      { key: 'c1', t: '更新料 · 更新時の費用、2年ごとが多い' },
      { key: 'c2', t: '普通借家 · 通常は更新できる' },
      { key: 'c3', t: '定期借家 · 期間が決まっていて、更新の権利なし' },
      { t: '' },
      { key: 'x', t: '# 比べる' },
      { key: 'x1', t: '- (家賃 + 管理費) × 24 + 更新料 = 2年間の費用' },
      { t: '' },
      { key: 't', t: '# まとめ' },
      { key: 't1', t: '- 広さと築年数か、費用・徒歩・安定か' }
    ],
    items: it9,
    moral: '表示の家賃ではなく、2年間の費用と契約の種類で比べる',
    steps: [
      { at: 'h', on: 'A B', say: '同じ駅の近くにある2つの例の物件です。数字は似ていますが、中身は違います。' },
      { at: 'l1 l2', add: 'pA pB',
        say: '<b>1K</b>は1部屋とキッチン。<b>1LDK</b>は寝室1つとリビング・ダイニング・キッチンです。UBはユニットバスです。' },
      { at: 'a1', on: 'A B ex', text: { ex: exT('面積 · 帖 jō', li('広告では1帖を最低 ' + TSUBO + 'm²') + li('6帖 ≈ ' + ROOM6 + 'm²') + li('' + L[0][2].toFixed(1) + 'm² · B ' + L[1][2].toFixed(1) + 'm²')) },
        say: '部屋の広さは<b>帖</b>（畳の数）で表します。広告では1帖は最低 ' + TSUBO + 'm²。つまり6帖は約 ' + ROOM6 + 'm².' },
      { at: 'w1', text: { ex: exT('駅徒歩 · 歩く時間', li('広告は1分 = 80mで計算') + li('A: ' + L[0][3] + '分 = ' + L[0][3] * WALK + 'm') + li('B: ' + L[1][3] + '分 = ' + L[1][3] * WALK + 'm') + sm('Bは1日に ' + (L[1][3] - L[0][3]) * 2 + ' 分多く歩きます（往復）。')) },
        say: '<b>駅徒歩</b>は1分80mで計算し、信号待ちは入りません。Bは1日の歩く時間が ' + (L[1][3] - L[0][3]) * 2 + ' 分増えます。' },
      { at: 'b1', text: { ex: exT('築年 · 建物の年数', li('Aの築年 ' + L[0][4] + ' · Bの築年 ' + L[1][4]) + li('建築確認が ' + OLD + ' 年6月以降の建物は新しい耐震基準') + sm('どちらも ' + OLD + '年より後。古い建物は不動産会社に確認。')) },
        say: '築年は地震対策に関係します。建築確認が ' + OLD + ' 年6月以降の建物は新しい基準です。ここでは両方とも合格です。' },
      { at: 'c c1 c2 c3', text: { ex: exT('契約', li('A: ' + L[0][8] + '、更新料は2年ごとに1か月分') + li('B: ' + L[1][8]) + sm('定期借家: 2年後に大家さんは更新しなくてもかまいません。')) },
        say: 'Aは<b>更新料</b>がかかります。Bは<b>定期借家</b>で、期間が決まっていて更新の権利がありません。' },
      { at: 'x x1', on: 'A B res', cls: { A: 'tdailylifej-on' },
        text: { res: hd('2年間の費用') + li('A: ' + yen(per(L[0])) + ' × 24 + ' + yen(L[0][5]) + ' = <b>' + yen(two(L[0])) + '</b>') + li('B: ' + yen(per(L[1])) + ' × 24 = <b>' + yen(two(L[1])) + '</b> · 差額 ' + yen(two(L[1]) - two(L[0]))) },
        say: '2年間で、Aは更新料を入れても ' + yen(two(L[0])) + ' です。Bは <b>' + yen(two(L[1]) - two(L[0])) + '</b> 高くなります。' },
      { at: 't t1', on: 'A B pA pB moral', cls: { A: '' },
        say: 'Bは広さと新しさ、Aは駅の近さ・安さ・住み続ける権利。目的を持って選びましょう。' }
    ]
  }));

  /* ======================= 10. Moving out and the deposit ======================= */
  var DEPOSIT = 78000;
  /* [label, cost to tenant, who pays, tone] */
  var MARKS = [
    ['日焼け（床の色あせ）', 0, '大家 · 通常損耗', 'green'],
    ['画びょうの穴', 0, '大家 · 通常損耗', 'green'],
    ['ネジ穴（棚の取り付け）', 15400, '入居者 · 損傷', 'red'],
    ['クリーニング（特約）', 33000, '入居者 · 契約の特約', 'amber']
  ];
  var DED = MARKS.reduce(function (s, m) { return s + m[1]; }, 0);
  var REFUND = DEPOSIT - DED;
  if (DED !== 48400 || REFUND !== 29600) throw new Error('moving-out: deposit data drifted');
  var TL = [ /* [days before, label, reading, English] */
    [-30, '解約通知', 'kaiyaku tsūchi', '退去の通知'],
    [-21, '粗大ごみ予約', 'sodai gomi yoyaku', '大型ごみの予約'],
    [-14, '転出届', 'tenshutsu todoke', '転出の届け'],
    [-7, '電気・ガス・水道', 'denki · gasu · suidō', '公共料金の停止'],
    [0, '立ち会い', 'tachiai', '立ち会い、鍵の返却'],
    [30, '敷金精算', 'shikikin seisan', '敷金の精算']
  ];
  var it10 = TL.map(function (t, k) {
    return K.card('t' + k, 20 + k * 128, 40, 120, '<div class="tdailylifej-node"><span class="tdailylifej-n">' + (t[0] > 0 ? '+' : '') + t[0] + '</span>' + jp(t[1], t[2], t[3]) + '</div>', 'gray');
  });
  it10.push(K.box('axis', 20, 20, 760, '', 'tdailylifej-bar', 'gray', 6));
  it10.push(K.bub('ub', 20, 240, 470, 'bl', 'blue'));
  it10.push(K.fig('you', 40, 312, 'Priya', '', 'blue'));
  it10.push(K.box('room', 20, 20, 340, '<div class="tdailylifej-room"></div>', '', 'gray', 260));
  MARKS.forEach(function (m, k) {
    it10.push(K.box('m' + k, 380, 20 + k * 62, 400, '<b>' + m[0] + '</b><br>' + m[2] + ' · ' + yen(m[1]), 'tdailylifej-chip', 'gray', 54));
  });
  [[40, 40], [250, 120], [150, 190], [60, 230]].forEach(function (p, k) {
    it10.push(K.box('d' + k, 20 + p[0], 20 + p[1], 26, String(k + 1), 'tdailylifej-dot', MARKS[k][3]));
  });
  it10.push(K.box('dep', 20, 300, Math.round(760), '', 'tdailylifej-bar', 'green', 30));
  it10.push(K.box('ded', 20 + Math.round(760 * REFUND / DEPOSIT), 300, Math.round(760 * DED / DEPOSIT), '', 'tdailylifej-bar', 'red', 30));
  it10.push(K.box('depl', 20, 340, 760, '', 'tdailylifej-tag', 'green'));
  var markTone = function (n) { var t = {}; MARKS.forEach(function (m, k) { t['m' + k] = k < n ? m[3] : 'gray'; }); return t; };
  var allM = 'room m0 m1 m2 m3 d0 d1 d2 d3';
  S.push(K.lesson({
    level: 'adv', id: 'dlj-moving-out', short: 'a3', title: '退去と敷金の返還', pillar: '賃貸',
    tag: '期限どおりに連絡し、順番に手続きを終え、どの傷が<b>通常損耗</b>かを知りましょう。',
    notes: [
      { key: 'h', t: '# 退去 · 部屋を出る' },
      { key: 'n1', t: '解約通知 · 1か月前が多い。契約書を確認' },
      { key: 'n2', t: '〇月末で退去したいのですが。（退去の連絡）' },
      { key: 'n3', t: '粗大ごみ · 早めに予約（3月は混む）' },
      { key: 'n4', t: '転出届 · 他の市へ移るなら引っ越し前に' },
      { key: 'n5', t: '電気・ガス・水道・ネット · 停止の連絡' },
      { t: '' },
      { key: 'r', t: '# 原状回復 · 部屋を元に戻す' },
      { key: 'r1', t: '- 通常損耗 → 大家が負担' },
      { key: 'r2', t: '- 自分が付けた傷 → 自分が負担' },
      { key: 'r3', t: '- 特約 · 契約の追加条項（例: クリーニング）' },
      { t: '' },
      { key: 'd', t: '# 敷金精算 · 敷金の明細' },
      { key: 'd1', t: '明細をいただけますか。（内訳をもらう）' },
      { key: 'd2', t: '- 納得できないときは消費者ホットライン188' },
      { t: '' },
      { key: 't', t: '# まとめ' },
      { key: 't1', t: '- 入居日と退去日に写真を撮る' }
    ],
    items: it10,
    moral: '期限どおりに連絡、入退去時に写真、明細をもらう',
    steps: [
      { at: 'h', on: 't0 t1 t2 t3 t4 t5 axis', say: '退去は<b>スケジュール</b>で進みます。鍵を返す日から逆算しましょう。' },
      { at: 'n1 n2', add: 'ub you', cls: { t0: 'tdailylifej-on' }, tone: { t0: 'blue' },
        text: { ub: jp('3月末で退去したいのですが。', 'san-gatsu-matsu de taikyo shitai no desu ga', '「3月末で退去したいです。」') },
        say: '不動産会社か管理会社に早めに伝えます。<b>1か月前</b>が多いですが、契約書しだいです。書面で残しましょう。' },
      { at: 'n3 n4', cls: { t0: '', t1: 'tdailylifej-on', t2: 'tdailylifej-on' }, tone: { t1: 'blue', t2: 'blue' },
        text: { ub: jp('転出届を出したいんですが。', 'tenshutsu todoke o dashitai n desu ga', '「転出届を出したいです。」') },
        say: '粗大ごみは早めに予約。他の市に引っ越すなら、まず前の市役所で<b>転出届</b>、次に新しい市で転入届です。' },
      { at: 'n5', cls: { t1: '', t2: '', t3: 'tdailylifej-on' }, tone: { t3: 'blue' },
        text: { ub: jp('3月31日で解約をお願いします。', 'san-gatsu sanjūichi-nichi de kaiyaku o onegai shimasu', '「3月31日で解約をお願いします。」') },
        say: '電気・ガス・水道・ネットに連絡し、最終日で止めてもらいます。解約は「契約をやめる」ことです。' },
      { at: 'r', on: allM, tone: markTone(0),
        say: '最終日に不動産会社と一緒に部屋を確認します。これが<b>立ち会い</b>です。見つかった傷はこちらです。' },
      { at: 'r1', tone: markTone(2),
        say: '日焼けや小さな画びょうの穴は<b>通常損耗</b>です。国のガイドラインでは、ふつう大家さんの負担です。' },
      { at: 'r2 r3', tone: markTone(4),
        say: '棚のネジ穴は損傷なので自分の負担です。クリーニング代は、この契約に<b>特約</b>があるため請求されます。' },
      { at: 'd', on: 'dep ded depl', text: { depl: '敷金 ' + yen(DEPOSIT) + ' − ' + yen(DED) + ' = 返金 <b>' + yen(REFUND) + '</b>' },
        say: '精算書: 敷金 ' + yen(DEPOSIT) + ' − ' + yen(DED) + '。プリヤさんには <b>' + yen(REFUND) + '</b> 戻ります。' },
      { at: 'd1 d2 t t1', add: 'ub you moral', text: { ub: jp('明細をいただけますか。', 'meisai o itadakemasu ka', '「明細をいただけますか。」') },
        say: '必ず<b>明細</b>をもらいましょう。納得できないときは消費者ホットライン<b>188</b>に相談できます。写真がいちばん役に立ちます。' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dlj-move-in-cost': {
      facts: [['初期費用', '鍵を受け取る前に払う入居費用'], ['敷金', '預け金。修繕費を引いて返金'],
        ['礼金', '大家さんに払う、返金されないお金'], ['保証会社', '手数料をもらって家賃の支払いを大家さんに保証する会社']],
      pitfalls: ['最初の家賃だけを予算にして、見積もりがその5倍だと気づく。', '保証会社の年間更新料や、2年ごとの更新料を忘れる。'],
      uses: ['人事の転勤・赴任チームは、採用者ごとに初期費用の予算を立てます。', '不動産会社は見積もりを送ってくれるので、契約前に1行ずつ質問できます。'],
      interview: [{ q: '入居費用のうち、戻ってくるものはどれですか。', a: 'ふつうは敷金だけで、通常損耗を超える傷の修繕費が引かれます。礼金、仲介手数料、保険、鍵交換は戻りません。' }]
    },
    'dlj-listing-compare': {
      facts: [['間取り', '部屋の配置: 1R、1K、1DK、1LDK…'], ['帖 jō', '畳の数で表す部屋の広さ。広告では1帖あたり最低1.62m²'],
        ['駅徒歩', '駅からの徒歩時間。1分80mで計算'], ['定期借家', '期間が決まっていて、更新の権利がない賃貸借契約']],
      pitfalls: ['管理費や更新料を入れずに、表示の家賃だけで比べる。', '何年も住むつもりなのに定期借家で契約する。'],
      uses: ['転勤・赴任チームは、新入社員向けの物件を同じ2年間の基準で比べます。', '海外にいる人向けに、オンライン内見やオンラインでの重要事項説明を手配できる不動産会社もあります。'],
      interview: [{ q: '安くて古い部屋と、新しくて広い部屋はどう比べますか。', a: '両方を2年間の費用（家賃 + 管理費 × 24 + 更新料）にし、広さ、築年数、徒歩時間、契約の種類を比べます。' }]
    },
    'dlj-moving-out': {
      facts: [['退去', '賃貸の部屋を出ること'], ['原状回復', '部屋を元に戻すこと。通常損耗は入居者の負担ではない'],
        ['特約', '契約に追加された条項（例: クリーニング代）'], ['188', '日本の消費者ホットラインの番号。トラブルの相談先']],
      pitfalls: ['退去の連絡が遅れて、家賃を1か月余分に払う。', '写真を撮らずに退去し、高い修繕費に反論できない。'],
      uses: ['日本を離れる人は、最後の数週間で銀行口座、携帯、公共料金を解約します。', '社宅のある会社なら、立ち会いを会社が対応してくれます。'],
      interview: [{ q: '不動産会社が日焼けした床の費用を請求してきました。何と言いますか。', a: '丁寧に明細を求め、日焼けは通常損耗で、国のガイドラインではふつう大家さんの負担だと伝えます。解決しなければ188に相談します。' }]
    }
  });
})();
