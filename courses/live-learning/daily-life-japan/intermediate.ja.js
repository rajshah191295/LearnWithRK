/* Japanese for Daily Life in Japan track: Intermediate lessons (level 'mid'): bank account, ATM and
 * transfers, garbage rules, phone contracts. Uses the scene kit window.TDLJ from core.js (loaded first).
 * Stage is 800 x 450 px. Every class and id starts with tdailylifej- (CSS: core.css + intermediate.css).
 * People, banks, carriers, cities and all prices are fictional examples; real fees and rules differ. */
(function () {
  'use strict';
  var K = window.TDLJ;
  var jp = K.jp, hd = K.hd, fd = K.fd, sm = K.sm, li = K.li, yen = K.yen;
  var S = [];

  /* ======================= 4. Opening a bank account ======================= */
  var ACC = { bank: '星見銀行', branch: '青葉支店 (123)', type: '普通', no: '1234567', kana: 'ナイル プリヤ' };
  if (!/^\d{7}$/.test(ACC.no)) throw new Error('bank-account: account number should have 7 digits');
  var CARD_DAYS = 10;
  var form = function (n) {
    var rows = [
      ['お名前', 'NAIR PRIYA'], ['フリガナ', ACC.kana], ['ご住所', '星見市青葉町1-2-3'],
      ['お電話', '090-0000-1234'], ['ご職業', '会社員'], ['取引目的', '給与受取'], ['お届け印', 'サイン']
    ];
    return hd('口座開設申込書') + rows.map(function (r, k) { return fd(r[0], k < n ? r[1] : '…'); }).join('');
  };
  var docs = function (n) {
    var d = ['在留カード', '電話番号', '印鑑またはサイン', 'マイナンバー（求められることが多い）'];
    return hd('持ち物') + d.map(function (x, k) { return K.li((k < n ? '✓ ' : '□ ') + x); }).join('');
  };
  var it4 = [
    K.card('fm', 16, 14, 380, '', 'blue'),
    K.card('dc', 412, 14, 372, '', 'green'),
    K.bub('tb', 412, 196, 372, 'br', 'purple'),
    K.fig('tel', 712, 298, '銀行員', '窓口', 'purple'),
    K.card('pin', 412, 196, 372, hd('暗証番号') + '<div class="tdailylifej-big">＊ ＊ ＊ ＊</div>' + sm('4桁。誕生日や1234は避ける。'), 'amber'),
    K.box('tlb', 30, 300, 640, '', 'tdailylifej-bar', 'gray', 10),
    K.box('tlf', 30, 300, 0, '', 'tdailylifej-bar', 'green', 10),
    K.tag('t0', 10, 322, 140, '0日目 · 通帳', 'green'),
    K.tag('t1', 30 + Math.round(640 * CARD_DAYS / 14) - 100, 322, 200, '' + CARD_DAYS + ' · キャッシュカード', 'amber'),
    K.card('hr', 16, 290, 768, '', 'blue')
  ];
  var hrInfo = hd('人事へ · 給与振込口座') +
    '<div class="tdailylifej-row4">' + fd('銀行名', ACC.bank) + fd('支店', ACC.branch) + fd('種別', ACC.type + ' (ordinary)') + fd('口座番号', ACC.no) + fd('口座名義', ACC.kana) + '</div>';
  S.push(K.lesson({
    level: 'mid', id: 'dlj-bank-account', short: 'm1', title: '銀行口座を作る', pillar: '銀行',
    tag: '申込書、必要書類、そしてすべての振込で使う<b>カタカナの名前</b>。',
    notes: [
      { key: 'h', t: '# 口座開設（こうざかいせつ）' },
      { key: 'p1', t: '口座を開きたいんですが。（用件を伝える）' },
      { t: '' },
      { key: 'd', t: '# 持ち物' },
      { key: 'd1', t: '- 住所が書かれた在留カード、電話番号' },
      { key: 'd2', t: '- 日本に住んでいる期間を聞く銀行もある' },
      { t: '' },
      { key: 'f', t: '# 申込書' },
      { key: 'f1', t: 'フリガナ · 名前のカタカナ表記' },
      { key: 'f2', t: '取引目的 · 目的: 給与受取' },
      { key: 'f3', t: '印鑑（いんかん）またはサイン' },
      { key: 'f4', t: '暗証番号 · 4桁' },
      { t: '' },
      { key: 'a', t: '# その後' },
      { key: 'a1', t: '通帳は当日、キャッシュカードは郵送' },
      { key: 'a2', t: '人事へ: 銀行名 · 支店 · 普通 · 口座番号 · 名義' },
      { t: '' },
      { key: 't', t: '# まとめ' },
      { key: 't1', t: '- カタカナの名前は毎回同じ書き方で' }
    ],
    items: it4,
    moral: 'カタカナの名前は1つ、暗証番号は4桁、口座情報は人事へ',
    steps: [
      { at: 'h p1', on: 'tb tel', text: { tb: jp('口座を開きたいんですが。', 'kōza o hirakitai n desu ga', '「口座を開きたいんですが。」→ いらっしゃいませ。こちらの番号札をどうぞ。') },
        say: '市役所と同じ型です: 用件 + <b>〜たいんですが</b>。口座は銀行のアカウントのことです。' },
      { at: 'd d1 d2', add: 'dc', off: 'tb tel', text: { dc: docs(4) },
        say: '登録住所が書かれた<b>在留カード</b>と電話番号を持っていきます。日本に住んでいる期間を聞く銀行もあります。' },
      { at: 'f f1', add: 'fm', text: { fm: form(2) },
        say: '申込書には<b>フリガナ</b>（名前のカタカナ）の欄があります。振込や給与はこの名前を使うので、どこでも同じにしましょう。' },
      { at: 'f2', text: { fm: form(6) },
        say: '銀行は職業と<b>取引目的</b>（例: 給与受取）を聞きます。法律で決まった確認で、疑っているわけではありません。' },
      { at: 'f3', text: { fm: form(7) },
        say: '口座には昔から<b>印鑑</b>を使いますが、外国人には<b>サイン</b>で作れる銀行も多いです。' },
      { at: 'f4', add: 'pin', off: 'dc', flash: 'pin',
        say: 'キーパッドで4桁の<b>暗証番号</b>を決めます。誕生日はカードに書いてあるので避けましょう。' },
      { at: 'a1', on: 'fm tlb tlf t0 t1', css: { tlf: { width: '640px' } }, flash: 't1',
        say: '<b>通帳</b>は当日もらえることがあります。キャッシュカードは後で郵送されることが多く、この例では ' + CARD_DAYS + ' 日後に届きます。' },
      { at: 'a2', on: 'fm hr', text: { hr: hrInfo },
        say: '給与の振込に人事が必要な情報は5つ: 銀行、支店、種別（普通）、7桁の口座番号、カタカナの名義です。' },
      { at: 't t1', add: 'moral',
        say: 'カタカナの書き方を1つに決め、暗証番号を守り、人事に口座情報5つを伝えましょう。' }
    ]
  }));

  /* ======================= 5. ATM and transfers ======================= */
  /* fictional Hoshimi Bank fee table (yen per withdrawal) */
  var FEE = { day: 0, night: 110, conv: 220 };
  var DAY_FROM = 8.75, DAY_TO = 18;
  var WD = [ /* [label, hour, where] */
    ['月', 9, 'bank'], ['水', 20, 'bank'], ['木', 15, 'bank'], ['金', 23, 'conv']
  ];
  var WEEKEND = ['土', '日'];
  var feeOf = function (w) {
    if (w[2] === 'conv') return FEE.conv;
    return WEEKEND.indexOf(w[0]) < 0 && w[1] >= DAY_FROM && w[1] < DAY_TO ? FEE.day : FEE.night;
  };
  var WD_TOTAL = WD.reduce(function (s, w) { return s + feeOf(w); }, 0);
  if (WD_TOTAL !== 330) throw new Error('atm: fee data drifted');
  var RENT = 78000, XFER = 330, ONLINE = 0, YEAR_XFER = 12 * XFER;
  if (YEAR_XFER !== 3960) throw new Error('atm: transfer data drifted');
  var MENU = [['お引き出し', 'o-hikidashi', '引き出す'], ['お預け入れ', 'o-azukeire', '預ける'], ['お振込み', 'o-furikomi', '送金'],
    ['残高照会', 'zandaka shōkai', '残高'], ['通帳記入', 'tsūchō kinyū', '通帳を更新'], ['お振替', 'o-furikae', '口座間の移動']];
  var it5 = [K.box('scr', 16, 14, 470, '', 'tdailylifej-atm', 'blue', 270)];
  MENU.forEach(function (m, k) {
    it5.push(K.box('mb' + k, 34 + (k % 2) * 222, 64 + Math.floor(k / 2) * 70, 210, jp(m[0], m[1], m[2]), 'tdailylifej-atmb', 'blue', 60));
  });
  var KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '万', '円'];
  it5.push(K.box('kp', 504, 14, 280, '<div class="tdailylifej-keys">' + KEYS.map(function (k, i) {
    return '<span id="tdailylifej-m2-k' + i + '">' + k + '</span>';
  }).join('') + '</div>', 'tdailylifej-kpad', 'gray', 270));
  it5.push(K.box('amt', 34, 64, 432, '', 'tdailylifej-amt', 'blue'));
  it5.push(K.box('day', 16, 300, 768, '', 'tdailylifej-day', '', 40));
  it5.push(K.box('dfree', 16 + Math.round(768 * DAY_FROM / 24), 300, Math.round(768 * (DAY_TO - DAY_FROM) / 24), sm('¥0 · 8:45–18:00'), 'tdailylifej-free', 'green', 40));
  WD.forEach(function (w, k) {
    it5.push(K.tag('w' + k, 16 + Math.round(768 * w[1] / 24) - 44, 348, 88, w[0] + ' ' + w[1] + ':00<br>' + yen(feeOf(w)), feeOf(w) ? 'red' : 'green'));
  });
  it5.push(K.card('tf', 16, 14, 470, '', 'purple', 270));
  it5.push(K.card('cmp', 504, 14, 280, '', 'amber', 270));
  var xferForm = hd('お振込み') + fd('振込先', 'みどり銀行 本町支店') + fd('種別', '普通') + fd('口座番号', '7654321') +
    fd('受取人名', 'ホシミフドウサン') + fd('金額', yen(RENT));
  S.push(K.lesson({
    level: 'mid', id: 'dlj-atm-transfer', short: 'm2', title: 'ATM、手数料、家賃の支払い', pillar: '銀行',
    tag: 'ATMのメニューを読み、<b>万</b>キーで金額を入れ、払わなくていい手数料をなくします。',
    notes: [
      { key: 'h', t: '# ATMのメニュー' },
      { key: 'm1', t: 'お引き出し · お預け入れ' },
      { key: 'm2', t: 'お振込み · 残高照会' },
      { key: 'm3', t: '通帳記入' },
      { t: '' },
      { key: 'k', t: '# 金額' },
      { key: 'k1', t: '万 = 10,000 · 3万円 = ¥30,000' },
      { t: '' },
      { key: 'f', t: '# 手数料（例の銀行）' },
      { key: 'f1', t: '- 平日8:45〜18:00、自分の銀行のATM: ¥0' },
      { key: 'f2', t: '- 夜間・週末: ¥110 · コンビニ: ¥220' },
      { t: '' },
      { key: 'x', t: '# 家賃の支払い' },
      { key: 'x1', t: '振込 · 受取人名はカタカナ' },
      { key: 'x2', t: '口座振替 · 自動引き落とし' },
      { key: 'x3', t: '引き落とし · 決まった日に引かれるお金' },
      { t: '' },
      { key: 't', t: '# まとめ' },
      { key: 't1', t: '- 現金は無料の時間帯に。家賃や料金は自動に' }
    ],
    items: it5,
    moral: '無料の時間帯に引き出し、決まった支払いは自動に',
    steps: [
      { at: 'h m1 m2 m3', on: 'scr mb0 mb1 mb2 mb3 mb4 mb5',
        say: '日本のATMは大きなボタンのメニューです。多くは英語ボタンもありますが、言葉を知っておくと便利です。' },
      { at: 'm1', cls: { mb0: 'tdailylifej-on', mb1: 'tdailylifej-dim', mb2: 'tdailylifej-dim', mb3: 'tdailylifej-dim', mb4: 'tdailylifej-dim', mb5: 'tdailylifej-dim' },
        say: '<b>お引き出し</b>は現金を出す、お預け入れは入れることです。その後カードを入れ、暗証番号を押します。' },
      { at: 'k k1', on: 'scr amt kp', text: { amt: jp('3万円', 'san-man en', '¥30,000 · キー: 3 → 万 → 円') }, cls: { mb0: '' },
        fx: function (a) { [2, 10, 11].forEach(function (i, n) { a.later(300 + n * 500, function () { a.flash('tdailylifej-m2-k' + i); }); }); },
        say: '金額は<b>万</b>（10,000）を使います。¥30,000なら<b>3</b>、<b>万</b>、<b>円</b>の順に押します。' },
      { at: 'f f1', on: 'day dfree',
        say: '手数料は時間で変わります。この例の銀行では、平日8:45〜18:00に自分の銀行のATMなら<b>無料</b>です。' },
      { at: 'f2', add: 'w0 w1 w2 w3',
        say: 'プリヤさんは今週4回引き出しました: ' + WD.map(function (w) { return yen(feeOf(w)); }).join(' + ') + ' = <b>' + yen(WD_TOTAL) + '</b> の手数料です。' },
      { at: 'x x1', on: 'tf', text: { tf: xferForm },
        say: '家賃は<b>振込</b>で払うことが多いです。受取人名はカタカナで、正確に一致しなければなりません。' },
      { at: 'x1', add: 'cmp', text: { cmp: hd('1年間の費用') + li('ATMで他の銀行へ振込: ' + yen(XFER) + ' × 12 = <b>' + yen(YEAR_XFER) + '</b>') + li('この銀行のネットバンキング: ' + yen(ONLINE)) + sm('手数料は例です。自分の銀行で確認してください。') },
        say: 'ATMで他の銀行へ振り込むと、ここでは ' + yen(XFER) + ' かかります。1年で <b>' + yen(YEAR_XFER) + '</b> です。ネットバンキングのほうが安いことが多いです。' },
      { at: 'x2 x3', text: { cmp: hd('口座振替 · 自動引き落とし') + li('携帯、電気、ガス: 決まった日に引き落とし') + li('残高不足 = お金が足りない → 支払いができない') + sm('引き落とし日の前に残高を確認しておく。') },
        say: '料金は<b>口座振替</b>にできます。決まった日に自動で引き落とされます。口座に十分なお金を入れておきましょう。' },
      { at: 't t1', on: 'day dfree w0 w1 w2 w3 moral',
        say: '現金は無料の時間帯に、決まった料金は自動にしましょう。プリヤさんの週 ' + yen(WD_TOTAL) + ' が¥0になります。' }
    ]
  }));

  /* ======================= 6. Garbage rules ======================= */
  /* fictional Hoshimi City, Aoba district schedule */
  var BINS = [
    ['燃えるごみ', 'moeru gomi', '燃やせる', 'red'],
    ['プラ', 'pura', '容器包装', 'blue'],
    ['資源', 'shigen', '缶 · びん · ペットボトル', 'green'],
    ['燃えないごみ', 'moenai gomi', '燃やせない', 'amber']
  ];
  var WEEK = [['月', 0], ['火', 1], ['水', 2], ['木', 0], ['金', -1], ['土', 3]];
  var ITEMS = [ /* [label, bin, note] */
    ['生ごみ', 0, '先に水を切る'],
    ['ペットボトル', 2, 'キャップ + ラベル → プラ'],
    ['缶', 2, '洗う'],
    ['こわれた傘', 3, '第2・第4土曜'],
    ['ソファ', -1, '粗大ごみ: 予約する']
  ];
  if (WEEK.filter(function (d) { return d[1] === 0; }).length !== 2) throw new Error('garbage: burnable should be twice a week');
  var STICKER = 1200;
  var bx = function (k) { return 20 + k * 192; };
  var it6 = BINS.map(function (b, k) {
    return K.card('b' + k, bx(k), 210, 180, '<div class="tdailylifej-bin">' + jp(b[0], b[1], b[2]) + '</div>', b[3], 120);
  });
  ITEMS.forEach(function (it, k) { it6.push(K.box('i' + k, 300, 30, 170, '<b>' + it[0] + '</b><br>' + it[2], 'tdailylifej-chip', 'gray')); });
  it6.push(K.card('cal', 20, 14, 760, hd('星見市 青葉地区 · 収集日（例）') + '<div class="tdailylifej-week">' + WEEK.map(function (d) {
    return '<div><b>' + d[0] + '</b>' + (d[1] < 0 ? '<i>—</i>' : '<i class="' + BINS[d[1]][3] + '">' + BINS[d[1]][0] + '</i>') + '</div>';
  }).join('') + '</div>', 'gray'));
  it6.push(K.card('rule', 20, 210, 760, '', 'purple', 120));
  it6.push(K.card('big', 20, 14, 760, '', 'amber'));
  var ix = function (k) { return bx(k) + 5; };
  S.push(K.lesson({
    level: 'mid', id: 'dlj-garbage', short: 'm3', title: 'ごみのルール: 分別、曜日、時間', pillar: '住まい',
    tag: 'ごみの<b>分別</b>ルールは市ごとに違います。4つの種類、カレンダー、朝8時のルールを覚えましょう。',
    notes: [
      { key: 'h', t: '# ごみの分別' },
      { key: 'b1', t: '燃えるごみ' },
      { key: 'b2', t: 'プラ · プラスチック製容器包装（プラマーク）' },
      { key: 'b3', t: '資源 · 缶、びん、ペットボトル' },
      { key: 'b4', t: '燃えないごみ' },
      { key: 'b5', t: '粗大ごみ · 大きなもの、予約制' },
      { t: '' },
      { key: 'r', t: '# いつ、どこに' },
      { key: 'r1', t: '- 収集日の当日だけ: 朝8時までに' },
      { key: 'r2', t: '- ごみ集積所（しゅうせきじょ）に出す' },
      { key: 'r3', t: '- 間違った袋はシールを貼られて残される' },
      { t: '' },
      { key: 't', t: '# まとめ' },
      { key: 't1', t: '- 1日目に市の分別ガイド（またはアプリ）をもらう' }
    ],
    items: it6,
    moral: '正しい分別、正しい曜日、朝8時まで — 決めるのは市のガイド',
    steps: [
      { at: 'h b1 b2 b3 b4', on: 'b0 b1 b2 b3',
        say: 'ルールは市によって違いますが、多くはこのような種類です。この例の市では、ふだんのごみは<b>4種類</b>です。' },
      { at: 'b1', add: 'i0', pos: { i0: [ix(0), 156] }, tone: { i0: 'red' }, flash: 'b0',
        say: '生ごみや汚れた紙は<b>燃えるごみ</b>です。先に水を切りましょう。' },
      { at: 'b2 b3', add: 'i1', pos: { i1: [ix(2), 156] }, tone: { i1: 'green' }, flash: 'b1 b2',
        say: 'ペットボトルは分けます: キャップとラベルは<b>プラ</b>、洗ったボトルは<b>資源</b>へ。' },
      { at: 'b3', add: 'i2', pos: { i2: [ix(2), 108] }, tone: { i2: 'green' },
        say: '缶とびんも資源です。洗ってから出します。多くの市ではコンテナやネットで集めます。' },
      { at: 'b4', add: 'i3', pos: { i3: [ix(3), 156] }, tone: { i3: 'amber' },
        say: 'こわれた傘は金属なので<b>燃えないごみ</b>です。この市では第2・第4土曜だけです。' },
      { at: 'r', on: 'cal b0 b1 b2 b3', flash: 'cal',
        say: 'だからカレンダーが大事です。燃えるごみは週2回、ほかは週1回。冷蔵庫に貼っておきましょう。' },
      { at: 'r1 r2 r3', on: 'cal rule', text: { rule: hd('出し方') + li('当日の朝8時までに（前の晩は×）') + li('ごみ集積所 · 建物の収集場所') + li('曜日や分別の間違い → 注意シールを貼られて残される') },
        say: '収集日の<b>朝</b>、8時までに集積所に出します。間違った袋はシールを貼られて残されます。' },
      { at: 'b5', on: 'big i4', pos: { i4: [315, 200] }, tone: { i4: 'amber' },
        text: { big: hd('粗大ごみ（例）') + li('1. 電話かネットで予約: 日付 + 受付番号') + li('2. コンビニで処理券（シール）を買う: ' + yen(STICKER)) + li('3. 貼って、その日の朝に出す') },
        say: 'ソファのような大きなものは<b>粗大ごみ</b>です。日付を予約し、処理券を買い（ここでは' + yen(STICKER) + ' ）、その日の朝に出します。' },
      { at: 't t1', on: 'b0 b1 b2 b3 i0 i1 i2 i3 moral',
        say: '1日目に市役所か不動産会社で分別ガイドをもらいましょう。カレンダー付きのアプリがある市も多いです。' }
    ]
  }));

  /* ======================= 7. Phone contracts ======================= */
  /* fictional plans: [name, GB, monthly yen, kind] */
  var PLANS = [
    ['Sora Mobile · ショップのプラン', 30, 7480, '大手'],
    ['Sora Online · ウェブのプラン', 20, 2970, 'オンライン'],
    ['Kumo SIM · 格安', 10, 1650, '格安SIM'],
    ['Kumo SIM · ミニ', 3, 990, '格安SIM']
  ];
  var NEED = 8, MONTHS = 24;
  var fits = PLANS.filter(function (p) { return p[1] >= NEED; });
  var tot = function (p) { return p[2] * MONTHS; };
  var BEST = fits.reduce(function (b, p) { return p[2] < b[2] ? p : b; });
  if (fits.length !== 3 || BEST !== PLANS[2] || tot(PLANS[0]) - tot(BEST) !== 139920) throw new Error('phone: plan data drifted');
  var DEV = 96000, PAY = DEV / MONTHS;
  if (PAY !== 4000) throw new Error('phone: device data drifted');
  var MAXY = 7480;
  var it7 = [];
  PLANS.forEach(function (p, k) {
    var y = 24 + k * 62;
    it7.push(K.box('pl' + k, 20, y, 200, '<b>' + p[0] + '</b><br>' + p[1] + 'GB · ' + p[3], 'tdailylifej-chip', 'gray', 52));
    it7.push(K.box('br' + k, 232, y + 14, Math.round(170 * p[2] / MAXY), '', 'tdailylifej-bar', 'blue'));
    it7.push(K.box('bv' + k, 232 + Math.round(170 * p[2] / MAXY) + 8, y + 14, 150, '<span class="tdailylifej-bar-l">' + yen(p[2]) + '/月</span>', ''));
  });
  it7.push(K.box('need', 20, 278, 520, '', 'tdailylifej-tag', 'amber'));
  it7.push(K.card('side', 560, 24, 224, '', 'blue', 300));
  it7.push(K.bub('ub', 20, 226, 520, 'bl', 'blue'));
  it7.push(K.fig('you', 40, 308, 'Priya', '', 'blue'));
  var priceOn = function (mode) {
    var t = {};
    PLANS.forEach(function (p, k) { t['bv' + k] = '<span class="tdailylifej-bar-l">' + (mode === 'tot' ? yen(tot(p)) + ' / ' + MONTHS + ' か月' : yen(p[2]) + '/月') + '</span>'; });
    return t;
  };
  var dimNo = function () { var c = {}; PLANS.forEach(function (p, k) { c['pl' + k] = p[1] >= NEED ? '' : 'tdailylifej-dim'; c['br' + k] = c['pl' + k]; c['bv' + k] = c['pl' + k]; }); return c; };
  var allOn = 'pl0 br0 bv0 pl1 br1 bv1 pl2 br2 bv2 pl3 br3 bv3';
  S.push(K.lesson({
    level: 'mid', id: 'dlj-phone-plan', short: 'm4', title: '携帯の契約を選ぶ', pillar: '携帯',
    tag: '大手、オンラインプラン、<b>格安SIM</b>: 実際のデータ使用量から考え、2年間の合計で比べます。',
    notes: [
      { key: 'h', t: '# 携帯の契約' },
      { key: 'w1', t: '大手 · 大手キャリア、どこにでもショップ' },
      { key: 'w2', t: '格安SIM · 安いプラン、主にオンライン' },
      { key: 'w3', t: 'ギガ · 1か月のデータ量（GB）' },
      { t: '' },
      { key: 'c', t: '# 比べる' },
      { key: 'c1', t: '- 自分の使用量から（直近3か月を確認）' },
      { key: 'c2', t: '- 月額 × 24 = 本当の差' },
      { t: '' },
      { key: 'd', t: '# 端末（たんまつ）' },
      { key: 'd1', t: '一括（いっかつ）または分割（ぶんかつ、24回）' },
      { key: 'd2', t: '- 分割には審査がある。来日したばかりだと通らないことも' },
      { t: '' },
      { key: 's', t: '# ショップで' },
      { key: 's1', t: '本人確認 · 在留カードで確認' },
      { key: 's2', t: '契約期間の縛りはありますか。（最低利用期間を聞く）' },
      { key: 's3', t: 'MNP · 乗り換えても番号はそのまま' },
      { t: '' },
      { key: 't', t: '# まとめ' },
      { key: 't1', t: '- 使用量 → 足りる中でいちばん安いプラン → 2年間の合計' }
    ],
    items: it7,
    moral: '実際のデータ使用量 → 足りる中でいちばん安いプラン → 2年間の合計',
    steps: [
      { at: 'h w1 w2 w3', on: allOn, text: priceOn('mo'),
        say: '例のプランが4つ。<b>大手</b>キャリアにはショップがあり、オンラインプランや<b>格安SIM</b>はずっと安いです。' },
      { at: 'c c1', add: 'need', text: { need: 'プリヤさんの使用量: 約 ' + NEED + 'GB/月（直近3か月）' },
        say: 'いちばん大きい数字ではなく、自分の使用量から考えます。プリヤさんは月に約 <b>' + NEED + 'GB</b> 使います。' },
      { at: 'c1', cls: dimNo(),
        say: PLANS[3][1] + 'GBでは足りません。残りは ' + fits.length + ' プランです。' },
      { at: 'c2', text: priceOn('tot'),
        say: MONTHS + ' か月分で比べると、ショップのプランは格安プランより <b>' + yen(tot(PLANS[0]) - tot(BEST)) + '</b> 高くなります。' },
      { at: 'c2', add: 'side', text: { side: hd('メリットとデメリット') + li('ショップのプラン: 店頭で日本語のサポート') + li('格安SIM: オンラインで設定、チャットサポート') + sm('APNやeSIMを自分で設定できるなら、安いプランで十分です。') },
        say: '払っているのはショップとサポートの分です。eSIMを自分で設定できるなら、格安プランで十分です。' },
      { at: 'd d1 d2', text: { side: hd('端末 · 携帯電話本体') + li('一括: ' + yen(DEV) + ' 一括') + li('分割: ' + yen(PAY) + ' × ' + MONTHS) + sm('分割には審査があります。信用の記録がまだないなら、手持ちの端末を使うか一括で払いましょう。') },
        say: '新しい端末は一度に払う（<b>一括</b>）か、 ' + MONTHS + ' 回の分割（<b>分割</b>）で払います。分割には審査があり、来日したばかりの人は通らないこともあります。' },
      { at: 's s1', on: 'ub you need', off: 'side', text: { ub: jp('在留カードで契約できますか。', 'zairyū kādo de keiyaku dekimasu ka', '「在留カードで契約できますか。」') },
        say: 'ショップでは<b>本人確認</b>があります。住所が書かれた在留カードと、支払い用のカードを持っていきましょう。' },
      { at: 's2 s3', text: { ub: jp('契約期間の縛りはありますか。', 'keiyaku kikan no shibari wa arimasu ka', '「契約期間の縛りはありますか。」') },
        say: '最低利用期間（<b>縛り</b>）と解約時の費用は必ず聞きましょう。<b>MNP</b>なら乗り換えても番号はそのままです。' },
      { at: 't t1', on: allOn + ' moral', text: priceOn('mo'), cls: dimNo(),
        say: '使用量、足りる中でいちばん安いプラン、2年間の合計の順に考えます。ここでは: ' + BEST[0] + ' 、' + yen(BEST[2]) + ' /月です。' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dlj-bank-account': {
      facts: [['口座', '銀行口座。普通預金はふつうの口座'], ['フリガナ', 'カタカナで書いた名前。振込で使う'],
        ['通帳', '通帳。通帳なしのアプリだけの銀行もある'], ['暗証番号', 'キャッシュカードの4桁の番号']],
      pitfalls: ['申込書ごとにカタカナの名前の書き方が違い、給与の振込ができなくなる。', '口座を誰かに売ったり貸したりする: 日本では犯罪で、口座は凍結されます。'],
      uses: ['人事、大家さん、携帯会社はみんな口座情報を聞きます。', '日本を離れる前に口座を解約しておくと、お金が凍結されたり、未払いの引き落としが残ったりしません。'],
      interview: [{ q: '給与の振込のために人事が必要な5つの情報は何ですか。', a: '銀行名、支店名か支店番号、種別（普通）、7桁の口座番号、カタカナの口座名義です。' }]
    },
    'dlj-atm-transfer': {
      facts: [['手数料', '手数料'], ['振込', '別の口座へお金を送ること'], ['口座振替', '料金の支払いのために設定する自動引き落とし'], ['万（まん）', '10,000。ATMのキーパッドには万のキーがあることが多い']],
      pitfalls: ['毎回夜間やコンビニで引き出し、毎週手数料を払う。', '受取人のカタカナ名を打ち間違え、振込が戻ってくる。'],
      uses: ['毎月、不動産会社の口座に家賃を払う。', '携帯、ガス、電気を口座振替にする。'],
      interview: [{ q: '日本のATMで¥50,000はどう入力しますか。', a: '5、万、円の順に押します: 1万が5つです。' }]
    },
    'dlj-garbage': {
      facts: [['分別', 'ごみを種類ごとに分けること'], ['ごみ集積所', '建物や通りのごみの収集場所'],
        ['粗大ごみ', '大きなもの: 収集を予約し、シールで払う'], ['処理券', '店（よくコンビニ）で買う手数料のシール']],
      pitfalls: ['前の晩にごみを出す: カラスや猫が来て、近所の人も気づきます。', '前の市のルールのままだと思う: 市が変わればルールも変わります。'],
      uses: ['建物の管理会社は集積所の近くにカレンダーを貼っています。', '退去するときは、繁忙期（3月）には数週間前に粗大ごみを予約します。'],
      interview: [{ q: '日本のふつうの市で、ペットボトルはどう捨てますか。', a: 'キャップとラベルを外し（ふつうはプラへ）、ボトルを洗って、ペットボトルか資源の日に出します。市のガイドで確認しましょう。' }]
    },
    'dlj-phone-plan': {
      facts: [['格安SIM', '安い携帯プラン。主にオンライン'], ['MNP', '番号ポータビリティ: 携帯会社を変えても番号はそのまま'],
        ['分割', '端末代を分割で払うこと。審査が必要'], ['eSIM', 'アプリやQRコードで設定する内蔵型のSIM']],
      pitfalls: ['「念のため」いちばん大きなプランにして、使わないデータの分まで払う。', '端末を分割で契約し、支払いを忘れる: 信用の記録に傷がつくことがあります。'],
      uses: ['まずクレジットカード払いの格安SIMで始め、銀行口座ができてから乗り換える人も多いです。', '電話番号は銀行、配達、仕事の書類で必要です。'],
      interview: [{ q: '新しい同僚のプランをどう選びますか。', a: '実際のデータ使用量を確認し、足りるプランにしぼり、24か月の合計で比べ、最低利用期間や端末の費用を聞きます。' }]
    }
  });
})();
