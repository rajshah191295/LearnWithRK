/* Japanese for Daily Life in Japan track: Real world lessons (level 'pro'): reading your first payslip,
 * planning a relocation for a client's new hires, and reporting a water leak by phone.
 * Uses the scene kit window.TDLJ from core.js. Stage is 800 x 450 px.
 * Every class and id starts with tdailylifej- (CSS: core.css + realworld.css).
 * Companies, people and all amounts are fictional examples. Tax and insurance amounts depend on pay,
 * place and year: general education only, check your HR team and the official source. */
(function () {
  'use strict';
  var K = window.TDLJ;
  var jp = K.jp, hd = K.hd, fd = K.fd, sm = K.sm, li = K.li, yen = K.yen;
  var S = [];

  /* ======================= 11. Your first payslip ======================= */
  var PAY = [['基本給', 'kihonkyū', '基本の給与', 280000], ['残業手当', 'zangyō teate', '時間外', 18000], ['通勤手当', 'tsūkin teate', '通勤の費用', 12000]];
  var DED = [
    ['健康保険', 'kenkō hoken', '医療の保険', 15000],
    ['厚生年金', 'kōsei nenkin', '会社員の年金', 27450],
    ['雇用保険', 'koyō hoken', '失業などの保険', 1860],
    ['所得税', 'shotokuzei', '所得への税', 7000],
    ['住民税', 'jūminzei', '市区町村の税', 0]
  ];
  var sum = function (a) { return a.reduce(function (s, r) { return s + r[3]; }, 0); };
  var GROSS = sum(PAY), DSUM = sum(DED), NET = GROSS - DSUM, RES2 = 14000, NET2 = NET - RES2;
  if (GROSS !== 310000 || DSUM !== 51310 || NET !== 258690 || NET2 !== 244690) throw new Error('payslip: data drifted');
  var PCT = Math.round(DSUM / GROSS * 1000) / 10;
  var row = function (r, show) { return '<div class="tdailylifej-ps"><span>' + r[0] + '<small>' + r[1] + ' · ' + r[2] + '</small></span><b>' + (show ? yen(r[3]) : '') + '</b></div>'; };
  var slipL = function (n) { return hd('支給 · 支払われる額') + PAY.map(function (r, k) { return row(r, k < n); }).join('') + (n >= 3 ? '<div class="tdailylifej-ps tdailylifej-sum"><span>総支給額</span><b>' + yen(GROSS) + '</b></div>' : ''); };
  var slipR = function (n, res) {
    return hd('控除 · 引かれる額') + DED.map(function (r, k) { var x = k === 4 && res ? [r[0], r[1], r[2], res] : r; return row(x, k < n); }).join('') +
      (n >= 5 ? '<div class="tdailylifej-ps tdailylifej-sum"><span>控除合計</span><b>' + yen(DSUM + (res || 0)) + '</b></div>' : '');
  };
  var BW = 760;
  var it11 = [
    K.card('L', 16, 14, 372, '', 'green'),
    K.card('R', 404, 14, 380, '', 'red'),
    K.box('g', 20, 318, BW, '', 'tdailylifej-bar', 'green', 30),
    K.box('d', 20 + Math.round(BW * NET / GROSS), 318, Math.round(BW * DSUM / GROSS), '', 'tdailylifej-bar', 'red', 30),
    K.box('d2', 20 + Math.round(BW * NET2 / GROSS), 318, Math.round(BW * RES2 / GROSS), '', 'tdailylifej-bar', 'amber', 30),
    K.box('nl', 20, 356, BW, '', 'tdailylifej-tag', 'green'),
    K.card('ex', 404, 14, 380, '', 'blue', 270)
  ];
  S.push(K.lesson({
    level: 'pro', id: 'dlj-payslip', short: 'p1', title: '最初の給与明細を読む', pillar: '仕事',
    tag: '<b>総支給額</b>から<b>差引支給額</b>まで: それぞれの控除の意味と、住民税が2年目から始まる理由。',
    notes: [
      { key: 'h', t: '# 給与明細（きゅうよめいさい）' },
      { key: 'p1', t: '支給 · 基本給 + 手当 = 総支給額' },
      { key: 'p2', t: '通勤手当 · ふつう上限まで非課税' },
      { t: '' },
      { key: 'd', t: '# 控除（こうじょ）' },
      { key: 'd1', t: '健康保険 · 厚生年金: 本人と会社で分けて負担' },
      { key: 'd2', t: '雇用保険 · 失業や教育訓練のための保険' },
      { key: 'd3', t: '所得税 · 年末調整（12月）で確定' },
      { key: 'd4', t: '住民税 · 前の年の所得から計算' },
      { t: '' },
      { key: 'n', t: '# 差引支給額 · 手取り' },
      { key: 'n1', t: '- 2年目: 6月から住民税 → 手取りが減る' },
      { t: '' },
      { key: 'q', t: '# 人事に聞く' },
      { key: 'q1', t: '給与明細の見方を教えていただけますか。' },
      { t: '' },
      { key: 't', t: '# まとめ' },
      { key: 't1', t: '- 手取りで予算を立て、2年目に備える' }
    ],
    items: it11,
    moral: '手取りで予算を立て、2年目からの住民税に備える',
    steps: [
      { at: 'h p1', on: 'L', text: { L: slipL(1) },
        say: 'プリヤさんの最初の給与明細（金額は例）。左は<b>支給</b>、会社が払う額です。まず基本給。' },
      { at: 'p1 p2', text: { L: slipL(3) },
        say: '<b>手当</b>（残業と通勤）が加わります。合わせて<b>総支給額</b>になります: ' + yen(GROSS) + '.' },
      { at: 'd d1', add: 'R', text: { R: slipR(2) },
        say: '右は<b>控除</b>です。健康保険と厚生年金は、会社も同じくらいの額を上乗せして払います。' },
      { at: 'd2', text: { R: slipR(3) },
        say: '<b>雇用保険</b>は少額です。仕事を失ったときの支援や、一部の教育訓練に使われます。' },
      { at: 'd3', text: { R: slipR(4) },
        say: '<b>所得税</b>は毎月、見込みで引かれます。12月の年末調整で精算されます。' },
      { at: 'd4', text: { R: slipR(5) }, flash: 'R',
        say: '<b>住民税</b>は今は¥0です。日本での<b>前の年</b>の所得にかかるので、来日したばかりの人はふつう最初は払いません。' },
      { at: 'n', add: 'g d nl', text: { nl: '差引支給額（手取り）: ' + yen(GROSS) + ' − ' + yen(DSUM) + ' = <b>' + yen(NET) + '</b> (' + PCT + '% が控除）' },
        say: '手取り（<b>差引支給額</b>）: ' + yen(NET) + '。約 ' + PCT + '% が保険、年金、税金になりました。' },
      { at: 'n1', add: 'd2', text: { R: slipR(5, RES2), nl: '2年目の6月から: 住民税 ' + yen(RES2) + ' → 手取り <b>' + yen(NET2) + '</b>' },
        say: '2年目の6月から住民税が始まります: ここでは月 ' + yen(RES2) + ' 。手取りは <b>' + yen(NET2) + '</b> に減ります。備えておきましょう。' },
      { at: 'q q1 t t1', on: 'L ex g d d2 nl moral',
        text: { ex: hd('人事に聞く') + jp('給与明細の見方を教えていただけますか。', 'kyūyo meisai no mikata o oshiete itadakemasu ka', '「給与明細の見方を教えていただけますか。」') + sm('ここの金額は例です。実際の金額は給与、住む場所、年によって違います。') },
        say: 'わからない行があれば、人事に丁寧に聞きましょう。手取りで予算を立て、2年目の住民税の分を残しておきます。' }
    ]
  }));

  /* ======================= 12. Relocation plan for a client ======================= */
  var HIRES = 3, TEMP = 190000, INIT = 399300;
  var PER = TEMP + INIT, ALLC = PER * HIRES;
  if (PER !== 589300 || ALLC !== 1767900) throw new Error('relocation: budget drifted');
  /* tasks: [label, start week, length, tone] (weeks 1..6) */
  var TASK = [
    ['仮住まい · マンスリー', 1, 4, 'gray'],
    ['市役所 · 転入届 + 保険', 1, 1, 'blue'],
    ['格安SIM（クレジットカード払い）', 1, 1, 'blue'],
    ['銀行口座', 2, 1, 'green'],
    ['部屋探し + 審査', 2, 2, 'amber'],
    ['契約、引っ越し · 転居届', 4, 1, 'purple'],
    ['生活を整える: 公共料金、ごみ', 5, 2, 'green']
  ];
  if (TASK.some(function (t) { return t[1] + t[2] - 1 > 6; })) throw new Error('relocation: task past week 6');
  var WX = 250, WW = 86, RH = 34;
  var it12 = [K.card('brief', 16, 14, 768, '', 'blue')];
  for (var w = 1; w <= 6; w++) it12.push(K.box('wk' + w, WX + (w - 1) * WW, 14, WW - 4, '<b>W' + w + '</b>', 'tdailylifej-wk', 'gray'));
  TASK.forEach(function (t, k) {
    var y = 48 + k * RH;
    it12.push(K.box('tl' + k, 16, y, 228, t[0], 'tdailylifej-tl', 'gray'));
    it12.push(K.box('tb' + k, WX + (t[1] - 1) * WW, y + 3, t[2] * WW - 4, '', 'tdailylifej-bar', t[3]));
  });
  it12.push(K.card('risk', 16, 296, 768, '', 'red'));
  it12.push(K.card('bud', 16, 296, 768, '', 'green'));
  var rowOn = function (n) { var r = []; for (var k = 0; k < n; k++) r.push('tl' + k, 'tb' + k); return r.join(' '); };
  var WEEKS = 'wk1 wk2 wk3 wk4 wk5 wk6';
  S.push(K.lesson({
    level: 'pro', id: 'dlj-relocation-plan', short: 'p2', title: '新入社員の赴任を計画する', pillar: 'クライアント案件',
    tag: 'クライアントが ' + HIRES + ' 人のエンジニアを東京に呼びます。<b>住所 → 銀行 → 携帯</b>のループを断ち、6週間の計画を立てます。',
    notes: [
      { key: 'h', t: '# 案件 · Kumo Robotics、エンジニア3人が東京へ' },
      { key: 'h1', t: '- あなた: Hoshizora Relocationの赴任コーディネーター' },
      { t: '' },
      { key: 'l', t: '# 断つべきループ' },
      { key: 'l1', t: '- 部屋には携帯と銀行が必要、銀行には住所が必要' },
      { key: 'l2', t: '- 解決: まず仮住まい（マンスリーマンション）' },
      { t: '' },
      { key: 'p', t: '# 6週間の計画' },
      { key: 'p1', t: 'W1 市役所、保険、格安SIM' },
      { key: 'p2', t: 'W2 銀行 · W2〜3 部屋探しと審査（しんさ）' },
      { key: 'p3', t: 'W4 契約、引っ越し、14日以内に転居届' },
      { t: '' },
      { key: 'r', t: '# リスク' },
      { key: 'r1', t: '- 審査に落ちる → 法人契約（ほうじんけいやく）' },
      { key: 'r2', t: '- 2〜4月は引っ越しの繁忙期: 早めに始める' },
      { t: '' },
      { key: 'b', t: '# 1人あたりの予算（例）' },
      { key: 'b1', t: '仮住まい + 入居費用' },
      { t: '' },
      { key: 't', t: '# まとめ' },
      { key: 't1', t: '- まず順番、次に予算、最後にリスク' }
    ],
    items: it12,
    moral: 'まず仮住まい、次に市役所 → 銀行 → 部屋。予算と代わりの手も',
    steps: [
      { at: 'h h1', on: 'brief', text: { brief: hd('クライアントの依頼 · Kumo Robotics') + li('海外からエンジニア3人、4月1日入社') + li('依頼: 住まい、銀行、携帯、市役所を6週間で') + sm('あなたはHoshizora Relocationのコーディネーターです。名前は架空です。') },
        say: 'クライアントのKumo Roboticsが、海外から ' + HIRES + ' 人のエンジニアを採用しました。あなたが最初の6週間を計画します。' },
      { at: 'l l1', text: { brief: hd('ループ') + li('大家さん: 「電話番号と銀行口座をお願いします」') + li('銀行: 「登録住所をお願いします」') + li('市役所: 「どこに住んでいますか」') },
        flash: 'brief', say: 'よくある落とし穴: 大家さんは携帯と銀行を、銀行は住所を、市役所は住まいを求めます。' },
      { at: 'l2', on: WEEKS + ' ' + rowOn(1),
        say: '4週間の<b>家具付きの仮住まい</b>（マンスリーマンション）でループを断ちます。1日目から住所ができます。' },
      { at: 'p1', on: WEEKS + ' ' + rowOn(3),
        say: '1週目: 仮住まいの住所で市役所（転入届、保険）、それにクレジットカード払いの格安SIM。' },
      { at: 'p2', on: WEEKS + ' ' + rowOn(5),
        say: '2週目: 銀行口座。2〜3週目: 部屋探しと保証会社の<b>審査</b>。' },
      { at: 'p3', on: WEEKS + ' ' + rowOn(7),
        say: '4週目: 契約して引っ越し。同じ市内なら14日以内に<b>転居届</b>です。5〜6週目: 生活を整えます。' },
      { at: 'r r1 r2', add: 'risk', text: { risk: hd('リスクと代わりの手') + li('審査に落ちる（信用の記録がない）→ クライアントが法人契約をする') + li('2〜4月の繁忙期 → 仮住まいと内見を早めに予約') },
        say: '代わりの手を用意します: 審査に落ちたら、クライアントが<b>法人契約</b>をします。春の繁忙期にあわてないようにしましょう。' },
      { at: 'b b1', off: 'risk', add: 'bud', text: { bud: hd('予算（例）') + li('1人あたり: 仮住まい ' + yen(TEMP) + ' + 入居費用 ' + yen(INIT) + ' = <b>' + yen(PER) + '</b>') + li('× ' + HIRES + ' 人 = <b>' + yen(ALLC) + '</b>') },
        say: '予算: 仮住まいに ' + yen(TEMP) + ' 、入居に約 ' + yen(INIT) + ' 。1人 ' + yen(PER) + ' 、 ' + HIRES + ' 人で <b>' + yen(ALLC) + '</b>.' },
      { at: 't t1', on: WEEKS + ' ' + rowOn(7) + ' moral',
        say: 'よい赴任計画は順番から始め、予算と、リスクごとの代わりの手を加えます。' }
    ]
  }));

  /* ======================= 13. Reporting a water leak ======================= */
  var CHECK = ['部屋番号・名前', '何が', 'どこで', 'いつから', 'どのくらい', '写真', '訪問日時'];
  if (CHECK.length !== 7) throw new Error('leak-call: checklist');
  var ck = function (n) { return hd('報告のチェックリスト') + CHECK.map(function (c, k) { return li((k < n ? '✓ ' : '□ ') + c); }).join(''); };
  var it13 = [
    K.card('ck', 556, 14, 228, '', 'green'),
    K.fig('you', 40, 306, 'Priya', '305号室', 'blue'),
    K.fig('mg', 470, 306, '佐藤', '管理会社', 'purple'),
    K.bub('yb', 16, 196, 400, 'bl', 'blue'),
    K.bub('mb', 140, 100, 400, 'br', 'purple'),
    K.card('room', 16, 14, 520, '<div class="tdailylifej-drip"><i></i><i></i><i></i></div>' + sm('浴室 · 天井から水が落ちる'), 'blue', 70),
    K.card('note', 16, 14, 520, '', 'amber')
  ];
  var call = function (n, y, m) { return { ck: ck(n), yb: y, mb: m }; };
  S.push(K.lesson({
    level: 'pro', id: 'dlj-leak-call', short: 'p3', title: '水漏れを管理会社に電話で伝える', pillar: '住まい',
    tag: '日本語の本当の電話: <b>誰が、何が、どこで、いつから</b>を伝え、訪問時間をくり返します。',
    notes: [
      { key: 'h', t: '# 水漏れ（みずもれ）' },
      { key: 'h1', t: '- 管理会社（かんりがいしゃ）に電話する' },
      { t: '' },
      { key: 'c', t: '# 電話' },
      { key: 'c1', t: 'ひかりハイツ305号室のナイルです。' },
      { key: 'c2', t: '浴室の天井から水が漏れています。' },
      { key: 'c3', t: '1時間ほど前からです。ポタポタ落ちています。' },
      { key: 'c4', t: 'はい、すぐ写真を送ります。' },
      { key: 'c5', t: '明日の10時ですね。承知しました。' },
      { t: '' },
      { key: 'w', t: '# 言葉' },
      { key: 'w1', t: 'ポタポタ しずく · ジャージャー 勢いよく · 業者（ぎょうしゃ）修理の会社' },
      { t: '' },
      { key: 'a', t: '# 電話の後' },
      { key: 'a1', t: '- 日付、時間、担当者名、決まったことをメモ' },
      { key: 'a2', t: '- 物がぬれたら火災保険で補償されるか聞く' },
      { t: '' },
      { key: 't', t: '# まとめ' },
      { key: 't1', t: '- 誰 → 何 → どこ → いつから → くり返す' }
    ],
    items: it13,
    moral: '誰 → 何 → どこ → いつから → 写真 → 時間をくり返す',
    steps: [
      { at: 'h h1', on: 'room you', flash: 'room',
        say: '土曜の夜、プリヤさんの浴室の天井から水がたれてきました。バケツを置き、写真を撮ってから<b>管理会社</b>に電話します。' },
      { at: 'c c1', say: 'まず<b>自分が誰か</b>: 建物名、部屋番号（号室）、名前。管理会社はたくさんの建物を管理しています。', on: 'ck you mg yb', text: call(1, jp('ひかりハイツ305号室のナイルです。', 'Hikari Haitsu sanmaru-go gōshitsu no Nairu desu', '「ひかりハイツ305号室のナイルです。」'), '') },
      { at: 'c2', say: '次に<b>何が、どこで</b>: 浴室、天井、水が漏れています。', text: call(3, jp('浴室の天井から水が漏れています。', 'yokushitsu no tenjō kara mizu ga morete imasu', '「浴室の天井から水が漏れています。」'), '') },
      { at: 'c3', say: '<b>いつから</b>、<b>どのくらい</b>かを聞かれます。〜ほど前からは「だいたい〜前から」という意味です。', add: 'mb', text: call(5, jp('1時間ほど前からです。ポタポタ落ちています。', 'ichi-jikan hodo mae kara desu. potapota ochite imasu', '「1時間ほど前からです。ポタポタ落ちています。」'),
        jp('いつ頃からですか。量はどのくらいですか。', 'itsu goro kara desu ka. ryō wa dono kurai desu ka', '「いつ頃からですか。量はどのくらいですか。」')) },
      { at: 'c4', say: '写真があれば訪問しなくて済んだり、早く来てもらえたりします。〜ていただけますかは丁寧なお願いです。', text: call(6, jp('はい、すぐ写真を送ります。', 'hai, sugu shashin o okurimasu', '「はい、すぐ写真を送ります。」'),
        jp('お写真を送っていただけますか。', 'o-shashin o okutte itadakemasu ka', '「お写真を送っていただけますか。」')) },
      { at: 'c5', say: '修理の<b>業者</b>を手配してくれます。必ず<b>時間をくり返しましょう</b>: 〜ですねで聞き間違いがないか確認できます。', text: call(7, jp('明日の10時ですね。承知しました。', 'ashita no jū-ji desu ne. shōchi shimashita', '「明日の10時ですね。承知しました。」'),
        jp('明日の午前10時に業者が伺います。', 'ashita no gozen jū-ji ni gyōsha ga ukagaimasu', '「明日の午前10時に業者が伺います。」')) },
      { at: 'w w1', on: 'ck note', text: { note: hd('擬音語') + li('ポタポタ · しずくが落ちる') + li('ジャージャー · 勢いよく流れる') + li('じわじわ · ゆっくり広がる（ぬれたしみ）') + sm('緊急度を管理会社に伝えられます。') },
        say: '擬音語で程度を伝えます: <b>ポタポタ</b>はしずく、<b>ジャージャー</b>は勢いよく流れる様子。勢いよく流れているなら24時間窓口へ。' },
      { at: 'a a1 a2', text: { note: hd('電話の記録') + li('土 19:40 · 佐藤さん（管理会社）· 浴室の天井から水漏れ') + li('19:45 写真送信 · 業者の訪問 日 10:00') + li('ぬれたタオルとじゅうたん: 火災保険（入居者の保険）で補償されるか聞く') },
        say: '時間、名前、決まったことを書いておきます。物がぬれたら、保険で補償されるか聞きましょう。' },
      { at: 't t1', on: 'ck you mg moral', text: { ck: ck(7) },
        say: '誰が、何が、どこで、いつから、どのくらい、写真、訪問時間のくり返し: この順番は家のどんなトラブルにも使えます。' }
    ]
  }));
  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dlj-payslip': {
      facts: [['総支給額', '控除される前の給与の総額'], ['差引支給額', '手取り'],
        ['年末調整', '会社が行う年末の所得税の精算'], ['住民税', '前の年の所得にかかる税。ふつう6月から翌年5月まで給与から引かれる']],
      pitfalls: ['総支給額で予算を立て、毎月お金が足りなくなる。', '1年目の給料を全部使い、住民税が始まって驚く。'],
      uses: ['人事は、外国人の新入社員に最初の月に給与明細を説明します。', '年の途中で日本を離れる？ 残りの住民税をどう払うか聞きましょう。'],
      interview: [{ q: '来日したばかりの人の手取りが、2年目に減ることが多いのはなぜですか。', a: '住民税は前の年の所得にかかります。1年目は課税される日本の所得がないので、2年目の6月から始まります。' }]
    },
    'dlj-relocation-plan': {
      facts: [['マンスリーマンション', '月単位で借りる家具付きの部屋。最初の住所としてよく使われる'], ['審査', '大家さんや保証会社による審査'],
        ['法人契約', '会社が社員のために結ぶ賃貸借契約'], ['転居届', '同じ市内での引っ越しの届け。14日以内']],
      pitfalls: ['まだ携帯、銀行口座、収入の証明がないのに長期の部屋を予約する。', '部屋や引っ越し業者が少なくなる春の繁忙期（2〜4月）を忘れる。'],
      uses: ['赴任サポート会社や人事は、海外からの採用者ごとにこの順番で進めます。', '社宅や法人契約なら審査の問題を避けられます。'],
      interview: [{ q: '新入社員は住所がないと銀行口座が作れず、部屋も借りられません。どうしますか。', a: '短期の家具付きの部屋で最初の住所を用意し、市役所で届け出て、銀行口座を作り、法人契約を代わりの手にして長期の部屋を探します。' }]
    },
    'dlj-leak-call': {
      facts: [['管理会社', '修理などを担当する物件の管理会社'], ['業者', '工事や修理の会社'],
        ['号室', '建物の中の部屋番号'], ['承知しました', '丁寧な「わかりました」']],
      pitfalls: ['先に大家さんや知らない水道業者に電話して、費用が補償されない。', '聞き取れなかった時間に同意する。必ずくり返しましょう。'],
      uses: ['同じ順番で、給湯器の故障、近所の騒音、鍵の紛失にも使えます。', '多くの管理会社には、営業時間外の緊急用に24時間の窓口があります。'],
      interview: [{ q: '電話でトラブルを伝えるときは、どの順番で話しますか。', a: '誰でどの部屋か、何が問題か、どこで、いつから、どのくらいか、写真を送れると伝え、最後に訪問日時をくり返します。' }]
    }
  });
})();
