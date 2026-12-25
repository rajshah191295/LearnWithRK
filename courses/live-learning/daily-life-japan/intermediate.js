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
      ['お電話', '090-0000-1234'], ['ご職業', '会社員 (office worker)'], ['取引目的', '給与受取 (salary)'], ['お届け印', 'サイン (signature)']
    ];
    return hd('口座開設申込書 · account form') + rows.map(function (r, k) { return fd(r[0], k < n ? r[1] : '…'); }).join('');
  };
  var docs = function (n) {
    var d = ['在留カード residence card', '電話番号 phone number', '印鑑 or サイン seal or signature', 'マイナンバー (often asked)'];
    return hd('持ち物 · bring') + d.map(function (x, k) { return K.li((k < n ? '✓ ' : '□ ') + x); }).join('');
  };
  var it4 = [
    K.card('fm', 16, 14, 380, '', 'blue'),
    K.card('dc', 412, 14, 372, '', 'green'),
    K.bub('tb', 412, 196, 372, 'br', 'purple'),
    K.fig('tel', 712, 298, 'Teller', '窓口', 'purple'),
    K.card('pin', 412, 196, 372, hd('暗証番号 · PIN') + '<div class="tdailylifej-big">＊ ＊ ＊ ＊</div>' + sm('4 digits. Not your birth date, not 1234.'), 'amber'),
    K.box('tlb', 30, 300, 640, '', 'tdailylifej-bar', 'gray', 10),
    K.box('tlf', 30, 300, 0, '', 'tdailylifej-bar', 'green', 10),
    K.tag('t0', 10, 322, 140, 'day 0 · 通帳', 'green'),
    K.tag('t1', 30 + Math.round(640 * CARD_DAYS / 14) - 100, 322, 200, 'day ' + CARD_DAYS + ' · キャッシュカード', 'amber'),
    K.card('hr', 16, 290, 768, '', 'blue')
  ];
  var hrInfo = hd('Give HR · 給与振込口座 (salary account)') +
    '<div class="tdailylifej-row4">' + fd('銀行名', ACC.bank) + fd('支店', ACC.branch) + fd('種別', ACC.type + ' (ordinary)') + fd('口座番号', ACC.no) + fd('口座名義', ACC.kana) + '</div>';
  S.push(K.lesson({
    level: 'mid', id: 'dlj-bank-account', short: 'm1', title: 'Opening a Bank Account', pillar: 'Bank',
    tag: 'The form, the documents and the <b>katakana name</b> that every transfer will use.',
    notes: [
      { key: 'h', t: '# 口座開設 kōza kaisetsu · opening an account' },
      { key: 'p1', t: '口座を開きたいんですが。 (I’d like to open…)' },
      { t: '' },
      { key: 'd', t: '# Bring · 持ち物 mochimono' },
      { key: 'd1', t: '- 在留カード with your address, a phone number' },
      { key: 'd2', t: '- Some banks ask how long you have lived here' },
      { t: '' },
      { key: 'f', t: '# The form' },
      { key: 'f1', t: 'フリガナ furigana · your name in katakana' },
      { key: 'f2', t: '取引目的 torihiki mokuteki · purpose: 給与受取' },
      { key: 'f3', t: '印鑑 inkan (seal) or サイン (signature)' },
      { key: 'f4', t: '暗証番号 anshō bangō · 4-digit PIN' },
      { t: '' },
      { key: 'a', t: '# After' },
      { key: 'a1', t: '通帳 tsūchō (passbook) today; card by mail' },
      { key: 'a2', t: 'For HR: 銀行名 · 支店 · 普通 · 口座番号 · 名義' },
      { t: '' },
      { key: 't', t: '# Takeaway' },
      { key: 't1', t: '- Write your katakana name the same way every time' }
    ],
    items: it4,
    moral: 'One katakana name, one 4-digit PIN, account details to HR',
    steps: [
      { at: 'h p1', on: 'tb tel', text: { tb: jp('口座を開きたいんですが。', 'kōza o hirakitai n desu ga', '“I’d like to open an account.” → いらっしゃいませ。こちらの番号札をどうぞ。') },
        say: 'Same pattern as at city hall: name the thing + <b>〜たいんですが</b>. 口座 (kōza) is an account.' },
      { at: 'd d1 d2', add: 'dc', off: 'tb tel', text: { dc: docs(4) },
        say: 'Bring the <b>residence card</b> with your registered address and a phone number. Some banks also ask how long you have lived in Japan.' },
      { at: 'f f1', add: 'fm', text: { fm: form(2) },
        say: 'The form asks for <b>フリガナ</b>: your name in katakana. Transfers and salary use this name, so keep it identical everywhere.' },
      { at: 'f2', text: { fm: form(6) },
        say: 'Banks ask your job and the <b>取引目的</b> (purpose), such as 給与受取 (receiving salary). It is a legal check, not suspicion.' },
      { at: 'f3', text: { fm: form(7) },
        say: 'Traditionally an account uses an <b>印鑑</b> (inkan, seal). Many banks let foreign residents use a <b>サイン</b> (signature) instead.' },
      { at: 'f4', add: 'pin', off: 'dc', flash: 'pin',
        say: 'You choose a 4-digit <b>暗証番号</b> (anshō bangō, PIN) on a keypad. Avoid your birth date: it is on your card.' },
      { at: 'a1', on: 'fm tlb tlf t0 t1', css: { tlf: { width: '640px' } }, flash: 't1',
        say: 'You may get a <b>通帳</b> (passbook) the same day. The cash card often comes by mail later, in this example ' + CARD_DAYS + ' days later.' },
      { at: 'a2', on: 'fm hr', text: { hr: hrInfo },
        say: 'HR needs five things for your salary: bank, branch, type (普通), the 7-digit account number and the name in katakana.' },
      { at: 't t1', add: 'moral',
        say: 'Keep one katakana spelling, guard the PIN, and give HR the five account details.' }
    ]
  }));

  /* ======================= 5. ATM and transfers ======================= */
  /* fictional Hoshimi Bank fee table (yen per withdrawal) */
  var FEE = { day: 0, night: 110, conv: 220 };
  var DAY_FROM = 8.75, DAY_TO = 18;
  var WD = [ /* [label, hour, where] */
    ['Mon', 9, 'bank'], ['Wed', 20, 'bank'], ['Thu', 15, 'bank'], ['Fri', 23, 'conv']
  ];
  var WEEKEND = ['Sat', 'Sun'];
  var feeOf = function (w) {
    if (w[2] === 'conv') return FEE.conv;
    return WEEKEND.indexOf(w[0]) < 0 && w[1] >= DAY_FROM && w[1] < DAY_TO ? FEE.day : FEE.night;
  };
  var WD_TOTAL = WD.reduce(function (s, w) { return s + feeOf(w); }, 0);
  if (WD_TOTAL !== 330) throw new Error('atm: fee data drifted');
  var RENT = 78000, XFER = 330, ONLINE = 0, YEAR_XFER = 12 * XFER;
  if (YEAR_XFER !== 3960) throw new Error('atm: transfer data drifted');
  var MENU = [['お引き出し', 'o-hikidashi', 'withdraw'], ['お預け入れ', 'o-azukeire', 'deposit'], ['お振込み', 'o-furikomi', 'transfer'],
    ['残高照会', 'zandaka shōkai', 'balance'], ['通帳記入', 'tsūchō kinyū', 'update book'], ['お振替', 'o-furikae', 'move money']];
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
  var xferForm = hd('お振込み · transfer') + fd('振込先', 'みどり銀行 本町支店') + fd('種別', '普通') + fd('口座番号', '7654321') +
    fd('受取人名', 'ホシミフドウサン') + fd('金額', yen(RENT));
  S.push(K.lesson({
    level: 'mid', id: 'dlj-atm-transfer', short: 'm2', title: 'ATM, Fees and Paying Rent', pillar: 'Bank',
    tag: 'Read the ATM menu, type amounts with the <b>万</b> key, and stop paying fees you do not need.',
    notes: [
      { key: 'h', t: '# ATM menu' },
      { key: 'm1', t: 'お引き出し withdraw · お預け入れ deposit' },
      { key: 'm2', t: 'お振込み transfer · 残高照会 balance' },
      { key: 'm3', t: '通帳記入 update passbook' },
      { t: '' },
      { key: 'k', t: '# Amounts' },
      { key: 'k1', t: '万 man = 10,000 · 3万円 = ¥30,000' },
      { t: '' },
      { key: 'f', t: '# 手数料 tesūryō · fees (example bank)' },
      { key: 'f1', t: '- Weekday 8:45–18:00 at own bank: ¥0' },
      { key: 'f2', t: '- Night, weekend: ¥110 · convenience store: ¥220' },
      { t: '' },
      { key: 'x', t: '# Paying rent' },
      { key: 'x1', t: '振込 furikomi · name of receiver in katakana' },
      { key: 'x2', t: '口座振替 kōza furikae · automatic debit' },
      { key: 'x3', t: '引き落とし hikiotoshi · money taken on a date' },
      { t: '' },
      { key: 't', t: '# Takeaway' },
      { key: 't1', t: '- Plan cash in the free window; automate rent and bills' }
    ],
    items: it5,
    moral: 'Withdraw in the free window, automate fixed payments',
    steps: [
      { at: 'h m1 m2 m3', on: 'scr mb0 mb1 mb2 mb3 mb4 mb5',
        say: 'Japanese ATMs show a menu of big buttons. Most have an English button, but the words are worth knowing.' },
      { at: 'm1', cls: { mb0: 'tdailylifej-on', mb1: 'tdailylifej-dim', mb2: 'tdailylifej-dim', mb3: 'tdailylifej-dim', mb4: 'tdailylifej-dim', mb5: 'tdailylifej-dim' },
        say: '<b>お引き出し</b> (o-hikidashi) takes cash out; お預け入れ puts it in. Then insert the card and type the PIN.' },
      { at: 'k k1', on: 'scr amt kp', text: { amt: jp('3万円', 'san-man en', '¥30,000 · keys: 3 → 万 → 円') }, cls: { mb0: '' },
        fx: function (a) { [2, 10, 11].forEach(function (i, n) { a.later(300 + n * 500, function () { a.flash('tdailylifej-m2-k' + i); }); }); },
        say: 'Amounts use <b>万</b> (man, ten thousand). For ¥30,000 press <b>3</b>, <b>万</b>, then <b>円</b>.' },
      { at: 'f f1', on: 'day dfree',
        say: 'The fee depends on the time. At this example bank, weekdays 8:45–18:00 at its own ATM are <b>free</b>.' },
      { at: 'f2', add: 'w0 w1 w2 w3',
        say: 'Priya withdrew four times this week: ' + WD.map(function (w) { return yen(feeOf(w)); }).join(' + ') + ' = <b>' + yen(WD_TOTAL) + '</b> in fees.' },
      { at: 'x x1', on: 'tf', text: { tf: xferForm },
        say: 'Rent is often paid by <b>振込</b> (furikomi, bank transfer). The receiver name is in katakana and must match exactly.' },
      { at: 'x1', add: 'cmp', text: { cmp: hd('Cost per year') + li('ATM transfer to another bank: ' + yen(XFER) + ' × 12 = <b>' + yen(YEAR_XFER) + '</b>') + li('Net banking at this bank: ' + yen(ONLINE)) + sm('Example fees; check your bank.') },
        say: 'An ATM transfer to another bank costs ' + yen(XFER) + ' here: <b>' + yen(YEAR_XFER) + '</b> a year. Net banking is often cheaper.' },
      { at: 'x2 x3', text: { cmp: hd('口座振替 · auto debit') + li('Phone, electricity, gas: taken on a fixed date') + li('残高不足 zandaka fusoku = not enough money → payment fails') + sm('Keep the balance up before the 引き落とし date.') },
        say: 'Bills can be set up as <b>口座振替</b>: money is taken automatically on a date. Keep enough in the account.' },
      { at: 't t1', on: 'day dfree w0 w1 w2 w3 moral',
        say: 'Move your cash runs into the free window and automate fixed bills: Priya’s ' + yen(WD_TOTAL) + ' a week becomes ¥0.' }
    ]
  }));

  /* ======================= 6. Garbage rules ======================= */
  /* fictional Hoshimi City, Aoba district schedule */
  var BINS = [
    ['燃えるごみ', 'moeru gomi', 'burnable', 'red'],
    ['プラ', 'pura', 'plastic packaging', 'blue'],
    ['資源', 'shigen', 'cans · bottles · PET', 'green'],
    ['燃えないごみ', 'moenai gomi', 'non-burnable', 'amber']
  ];
  var WEEK = [['月', 0], ['火', 1], ['水', 2], ['木', 0], ['金', -1], ['土', 3]];
  var ITEMS = [ /* [label, bin, note] */
    ['生ごみ food waste', 0, 'drain water first'],
    ['ペットボトル PET bottle', 2, 'cap + label → プラ'],
    ['缶 can', 2, 'rinse'],
    ['こわれた傘 broken umbrella', 3, '2nd & 4th Sat'],
    ['ソファ sofa', -1, '粗大ごみ: book it']
  ];
  if (WEEK.filter(function (d) { return d[1] === 0; }).length !== 2) throw new Error('garbage: burnable should be twice a week');
  var STICKER = 1200;
  var bx = function (k) { return 20 + k * 192; };
  var it6 = BINS.map(function (b, k) {
    return K.card('b' + k, bx(k), 210, 180, '<div class="tdailylifej-bin">' + jp(b[0], b[1], b[2]) + '</div>', b[3], 120);
  });
  ITEMS.forEach(function (it, k) { it6.push(K.box('i' + k, 300, 30, 170, '<b>' + it[0] + '</b><br>' + it[2], 'tdailylifej-chip', 'gray')); });
  it6.push(K.card('cal', 20, 14, 760, hd('星見市 青葉地区 · collection days (example)') + '<div class="tdailylifej-week">' + WEEK.map(function (d) {
    return '<div><b>' + d[0] + '</b>' + (d[1] < 0 ? '<i>—</i>' : '<i class="' + BINS[d[1]][3] + '">' + BINS[d[1]][0] + '</i>') + '</div>';
  }).join('') + '</div>', 'gray'));
  it6.push(K.card('rule', 20, 210, 760, '', 'purple', 120));
  it6.push(K.card('big', 20, 14, 760, '', 'amber'));
  var ix = function (k) { return bx(k) + 5; };
  S.push(K.lesson({
    level: 'mid', id: 'dlj-garbage', short: 'm3', title: 'Garbage Rules: Sort, Day, Time', pillar: 'Home',
    tag: 'Each city has its own <b>分別</b> (sorting) rules. Learn the four bins, the calendar and the 8 a.m. rule.',
    notes: [
      { key: 'h', t: '# ごみの分別 gomi no bunbetsu · sorting' },
      { key: 'b1', t: '燃えるごみ moeru gomi · burnable' },
      { key: 'b2', t: 'プラ pura · plastic packaging (プラマーク)' },
      { key: 'b3', t: '資源 shigen · cans, glass bottles, PET bottles' },
      { key: 'b4', t: '燃えないごみ moenai gomi · non-burnable' },
      { key: 'b5', t: '粗大ごみ sodai gomi · large items, booked' },
      { t: '' },
      { key: 'r', t: '# When and where' },
      { key: 'r1', t: '- Only on the day: 朝8時までに by 8 a.m.' },
      { key: 'r2', t: '- At your ごみ集積所 shūsekijo (collection point)' },
      { key: 'r3', t: '- Wrong bag? It gets a sticker and stays' },
      { t: '' },
      { key: 't', t: '# Takeaway' },
      { key: 't1', t: '- Get your city’s guide (or app) on day one' }
    ],
    items: it6,
    moral: 'Right bin, right day, by 8 a.m. — your city’s guide decides',
    steps: [
      { at: 'h b1 b2 b3 b4', on: 'b0 b1 b2 b3',
        say: 'Rules differ by city, but most use bins like these. This example city has <b>four</b> regular kinds.' },
      { at: 'b1', add: 'i0', pos: { i0: [ix(0), 156] }, tone: { i0: 'red' }, flash: 'b0',
        say: 'Food waste and dirty paper are <b>燃えるごみ</b> (moeru gomi, burnable). Drain the water first.' },
      { at: 'b2 b3', add: 'i1', pos: { i1: [ix(2), 156] }, tone: { i1: 'green' }, flash: 'b1 b2',
        say: 'A PET bottle splits up: cap and label go to <b>プラ</b>, the rinsed bottle to <b>資源</b> (recycling).' },
      { at: 'b3', add: 'i2', pos: { i2: [ix(2), 108] }, tone: { i2: 'green' },
        say: 'Cans and glass bottles are 資源 too. Rinse them; many cities collect them in a crate or a net bag.' },
      { at: 'b4', add: 'i3', pos: { i3: [ix(3), 156] }, tone: { i3: 'amber' },
        say: 'A broken umbrella is metal: <b>燃えないごみ</b> (moenai gomi). In this city that is only the 2nd and 4th Saturday.' },
      { at: 'r', on: 'cal b0 b1 b2 b3', flash: 'cal',
        say: 'So the calendar matters: burnable twice a week, the others once. Put it on the fridge.' },
      { at: 'r1 r2 r3', on: 'cal rule', text: { rule: hd('出し方 · how to put it out') + li('当日の朝8時までに · on the day, by 8 a.m. (not the night before)') + li('ごみ集積所 · your building’s collection point') + li('Wrong day or bin → a warning sticker, and it stays there') },
        say: 'Put it out <b>on the morning</b> of the day, by 8 a.m., at your collection point. Wrong bags get a sticker and are left behind.' },
      { at: 'b5', on: 'big i4', pos: { i4: [315, 200] }, tone: { i4: 'amber' },
        text: { big: hd('粗大ごみ · large item (example)') + li('1. Book by phone or online: date + number') + li('2. Buy a 処理券 (sticker) at a convenience store: ' + yen(STICKER)) + li('3. Stick it on, put it out on that morning') },
        say: 'Large items like a sofa are <b>粗大ごみ</b> (sodai gomi): book a date, buy a sticker (' + yen(STICKER) + ' here), and put it out that morning.' },
      { at: 't t1', on: 'b0 b1 b2 b3 i0 i1 i2 i3 moral',
        say: 'Ask city hall or your agent for the sorting guide on day one. Many cities also have an app with the calendar.' }
    ]
  }));

  /* ======================= 7. Phone contracts ======================= */
  /* fictional plans: [name, GB, monthly yen, kind] */
  var PLANS = [
    ['Sora Mobile · shop plan', 30, 7480, '大手 major'],
    ['Sora Online · web plan', 20, 2970, 'オンライン online'],
    ['Kumo SIM · budget', 10, 1650, '格安SIM budget'],
    ['Kumo SIM · mini', 3, 990, '格安SIM budget']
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
    it7.push(K.box('bv' + k, 232 + Math.round(170 * p[2] / MAXY) + 8, y + 14, 150, '<span class="tdailylifej-bar-l">' + yen(p[2]) + '/mo</span>', ''));
  });
  it7.push(K.box('need', 20, 278, 520, '', 'tdailylifej-tag', 'amber'));
  it7.push(K.card('side', 560, 24, 224, '', 'blue', 300));
  it7.push(K.bub('ub', 20, 226, 520, 'bl', 'blue'));
  it7.push(K.fig('you', 40, 308, 'Priya', '', 'blue'));
  var priceOn = function (mode) {
    var t = {};
    PLANS.forEach(function (p, k) { t['bv' + k] = '<span class="tdailylifej-bar-l">' + (mode === 'tot' ? yen(tot(p)) + ' / ' + MONTHS + ' mo' : yen(p[2]) + '/mo') + '</span>'; });
    return t;
  };
  var dimNo = function () { var c = {}; PLANS.forEach(function (p, k) { c['pl' + k] = p[1] >= NEED ? '' : 'tdailylifej-dim'; c['br' + k] = c['pl' + k]; c['bv' + k] = c['pl' + k]; }); return c; };
  var allOn = 'pl0 br0 bv0 pl1 br1 bv1 pl2 br2 bv2 pl3 br3 bv3';
  S.push(K.lesson({
    level: 'mid', id: 'dlj-phone-plan', short: 'm4', title: 'Choosing a Phone Contract', pillar: 'Phone',
    tag: 'Major carrier, online plan or <b>格安SIM</b>: start from your real data use and compare the 2-year total.',
    notes: [
      { key: 'h', t: '# 携帯の契約 keitai no keiyaku · phone contract' },
      { key: 'w1', t: '大手 ōte · major carrier, shops everywhere' },
      { key: 'w2', t: '格安SIM kakuyasu shimu · budget SIM, mostly online' },
      { key: 'w3', t: 'ギガ giga · data, in GB per month' },
      { t: '' },
      { key: 'c', t: '# Compare' },
      { key: 'c1', t: '- Start from your use (check last 3 months)' },
      { key: 'c2', t: '- Monthly price × 24 = the real difference' },
      { t: '' },
      { key: 'd', t: '# The phone itself · 端末 tanmatsu' },
      { key: 'd1', t: '一括 ikkatsu (pay now) or 分割 bunkatsu (24 parts)' },
      { key: 'd2', t: '- 分割 needs a credit check; new arrivals can fail' },
      { t: '' },
      { key: 's', t: '# At the shop' },
      { key: 's1', t: '本人確認 honnin kakunin · ID check: 在留カード' },
      { key: 's2', t: '契約期間の縛りはありますか。 (Any minimum term?)' },
      { key: 's3', t: 'MNP · keep your number when you switch' },
      { t: '' },
      { key: 't', t: '# Takeaway' },
      { key: 't1', t: '- Your use → cheapest plan that fits → 2-year total' }
    ],
    items: it7,
    moral: 'Your real data use → the cheapest plan that fits → the 2-year total',
    steps: [
      { at: 'h w1 w2 w3', on: allOn, text: priceOn('mo'),
        say: 'Four example plans. <b>大手</b> (ōte) carriers have shops; online plans and <b>格安SIM</b> (kakuyasu SIM) cost much less.' },
      { at: 'c c1', add: 'need', text: { need: 'Priya’s use: about ' + NEED + 'GB a month (last 3 months)' },
        say: 'Start from your own use, not the biggest number. Priya uses about <b>' + NEED + 'GB</b> a month.' },
      { at: 'c1', cls: dimNo(),
        say: PLANS[3][1] + 'GB is too small for her. ' + fits.length + ' plans are left.' },
      { at: 'c2', text: priceOn('tot'),
        say: MONTHS + ' months of payments: the shop plan costs <b>' + yen(tot(PLANS[0]) - tot(BEST)) + '</b> more than the budget plan over two years.' },
      { at: 'c2', add: 'side', text: { side: hd('Trade-off') + li('Shop plan: help in person, in Japanese') + li('Budget SIM: online setup, chat support') + sm('Cheap is fine if you can set up an APN or eSIM yourself.') },
        say: 'What you pay for: shops and support. If you can set up an eSIM yourself, the budget plan is enough.' },
      { at: 'd d1 d2', text: { side: hd('端末 · the phone') + li('一括: ' + yen(DEV) + ' now') + li('分割: ' + yen(PAY) + ' × ' + MONTHS) + sm('Installments need a credit check. With no credit history yet, bring your own phone or pay at once.') },
        say: 'A new phone: pay at once (<b>一括</b>) or in ' + MONTHS + ' parts (<b>分割</b>). Installments need a credit check, which newcomers can fail.' },
      { at: 's s1', on: 'ub you need', off: 'side', text: { ub: jp('在留カードで契約できますか。', 'zairyū kādo de keiyaku dekimasu ka', '“Can I sign up with my residence card?”') },
        say: 'The shop does a <b>本人確認</b> (honnin kakunin, ID check). Bring the residence card with your address and your payment card.' },
      { at: 's2 s3', text: { ub: jp('契約期間の縛りはありますか。', 'keiyaku kikan no shibari wa arimasu ka', '“Is there a minimum contract period?”') },
        say: 'Always ask about a minimum term (<b>縛り</b>, shibari) and fees for leaving. With <b>MNP</b> you keep your number when you switch.' },
      { at: 't t1', on: allOn + ' moral', text: priceOn('mo'), cls: dimNo(),
        say: 'Your use, then the cheapest plan that fits, then the two-year total. Here: ' + BEST[0] + ' at ' + yen(BEST[2]) + ' a month.' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dlj-bank-account': {
      facts: [['口座 kōza', 'Bank account; 普通預金 futsū yokin is an ordinary savings account'], ['フリガナ', 'Name written in katakana; used on transfers'],
        ['通帳 tsūchō', 'Passbook; some banks are passbook-free and app-only'], ['暗証番号 anshō bangō', 'PIN, 4 digits for cash cards']],
      pitfalls: ['Writing your katakana name differently on different forms, so a salary transfer fails.', 'Selling or lending your account to anyone: it is a crime in Japan and accounts are closed.'],
      uses: ['HR, the landlord and the phone company all ask for your account details.', 'Closing the account before you leave Japan avoids frozen money and unpaid debits.'],
      interview: [{ q: 'Which five details does HR need to pay your salary?', a: 'Bank name, branch name or number, account type (普通), the 7-digit account number and the account name in katakana.' }]
    },
    'dlj-atm-transfer': {
      facts: [['手数料 tesūryō', 'Fee'], ['振込 furikomi', 'Bank transfer to another account'], ['口座振替 kōza furikae', 'Automatic debit set up for bills'], ['万 man', '10,000; ATM keypads often have a 万 key']],
      pitfalls: ['Withdrawing at night or at a convenience store every time and paying fees each week.', 'Typing the receiver’s katakana name wrong, so the transfer bounces.'],
      uses: ['Paying rent to the agent’s account each month.', 'Setting up 口座振替 for phone, gas and electricity.'],
      interview: [{ q: 'How do you type ¥50,000 on a Japanese ATM keypad?', a: 'Press 5, then 万, then 円: five ten-thousands.' }]
    },
    'dlj-garbage': {
      facts: [['分別 bunbetsu', 'Sorting garbage by kind'], ['ごみ集積所 shūsekijo', 'Collection point for your building or street'],
        ['粗大ごみ sodai gomi', 'Large items: book a pickup, pay with a sticker'], ['処理券 shoriken', 'Fee sticker bought at a store, often a convenience store']],
      pitfalls: ['Putting garbage out the night before: crows and cats, and neighbours notice.', 'Assuming the rules from your last city: they change at the city border.'],
      uses: ['Building managers post the calendar near the collection point.', 'Moving out means booking 粗大ごみ weeks ahead in busy seasons (March).'],
      interview: [{ q: 'How do you throw away a PET bottle in a typical Japanese city?', a: 'Cap and label off (usually to plastic packaging), rinse the bottle, and put it out on the PET or recycling day. Check your city’s guide.' }]
    },
    'dlj-phone-plan': {
      facts: [['格安SIM kakuyasu SIM', 'Budget mobile plans, usually online'], ['MNP', 'Mobile number portability: keep your number when changing carrier'],
        ['分割 bunkatsu', 'Paying the phone in installments; needs a credit check'], ['eSIM', 'A built-in SIM you set up by app or QR code']],
      pitfalls: ['Buying the biggest data plan “to be safe” and paying for data you never use.', 'Signing a device installment and missing a payment: it can hurt your credit record.'],
      uses: ['Many people start with a budget SIM paid by credit card, then switch after they have a bank account.', 'Your phone number is needed for bank, delivery and job forms.'],
      interview: [{ q: 'How would you choose a plan for a new colleague?', a: 'Check their real data use, filter plans that fit, compare the 24-month total, and ask about minimum terms and fees for the phone.' }]
    }
  });
})();
