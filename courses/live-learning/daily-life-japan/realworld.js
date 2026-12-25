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
  var PAY = [['基本給', 'kihonkyū', 'base pay', 280000], ['残業手当', 'zangyō teate', 'overtime', 18000], ['通勤手当', 'tsūkin teate', 'commuting', 12000]];
  var DED = [
    ['健康保険', 'kenkō hoken', 'health insurance', 15000],
    ['厚生年金', 'kōsei nenkin', 'employee pension', 27450],
    ['雇用保険', 'koyō hoken', 'employment insurance', 1860],
    ['所得税', 'shotokuzei', 'income tax', 7000],
    ['住民税', 'jūminzei', 'resident tax', 0]
  ];
  var sum = function (a) { return a.reduce(function (s, r) { return s + r[3]; }, 0); };
  var GROSS = sum(PAY), DSUM = sum(DED), NET = GROSS - DSUM, RES2 = 14000, NET2 = NET - RES2;
  if (GROSS !== 310000 || DSUM !== 51310 || NET !== 258690 || NET2 !== 244690) throw new Error('payslip: data drifted');
  var PCT = Math.round(DSUM / GROSS * 1000) / 10;
  var row = function (r, show) { return '<div class="tdailylifej-ps"><span>' + r[0] + '<small>' + r[1] + ' · ' + r[2] + '</small></span><b>' + (show ? yen(r[3]) : '') + '</b></div>'; };
  var slipL = function (n) { return hd('支給 shikyū · paid') + PAY.map(function (r, k) { return row(r, k < n); }).join('') + (n >= 3 ? '<div class="tdailylifej-ps tdailylifej-sum"><span>総支給額 · gross</span><b>' + yen(GROSS) + '</b></div>' : ''); };
  var slipR = function (n, res) {
    return hd('控除 kōjo · deducted') + DED.map(function (r, k) { var x = k === 4 && res ? [r[0], r[1], r[2], res] : r; return row(x, k < n); }).join('') +
      (n >= 5 ? '<div class="tdailylifej-ps tdailylifej-sum"><span>控除合計 · total</span><b>' + yen(DSUM + (res || 0)) + '</b></div>' : '');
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
    level: 'pro', id: 'dlj-payslip', short: 'p1', title: 'Reading Your First Payslip', pillar: 'Work',
    tag: 'From <b>総支給額</b> to <b>差引支給額</b>: what each deduction is, and why resident tax starts in year two.',
    notes: [
      { key: 'h', t: '# 給与明細 kyūyo meisai · payslip' },
      { key: 'p1', t: '支給 · 基本給 + 手当 (allowances) = 総支給額' },
      { key: 'p2', t: '通勤手当 · commuting, usually tax-free up to a limit' },
      { t: '' },
      { key: 'd', t: '# 控除 kōjo · deductions' },
      { key: 'd1', t: '健康保険 · 厚生年金: you and the employer split them' },
      { key: 'd2', t: '雇用保険 · employment insurance' },
      { key: 'd3', t: '所得税 · income tax, fixed in 年末調整 (Dec)' },
      { key: 'd4', t: '住民税 · resident tax, from last year’s income' },
      { t: '' },
      { key: 'n', t: '# 差引支給額 sashihiki shikyūgaku · take-home' },
      { key: 'n1', t: '- Year 2: resident tax starts in June → less take-home' },
      { t: '' },
      { key: 'q', t: '# Ask HR' },
      { key: 'q1', t: '給与明細の見方を教えていただけますか。' },
      { t: '' },
      { key: 't', t: '# Takeaway' },
      { key: 't1', t: '- Budget on take-home, and plan for year 2' }
    ],
    items: it11,
    moral: 'Budget on take-home pay, and expect resident tax from year two',
    steps: [
      { at: 'h p1', on: 'L', text: { L: slipL(1) },
        say: 'Priya’s first 給与明細 (payslip, example figures). The left side is <b>支給</b>: what the company pays. Base pay first.' },
      { at: 'p1 p2', text: { L: slipL(3) },
        say: 'Allowances (<b>手当</b>, teate) are added: overtime and commuting. Together they make the <b>総支給額</b> (gross): ' + yen(GROSS) + '.' },
      { at: 'd d1', add: 'R', text: { R: slipR(2) },
        say: 'The right side is <b>控除</b> (deductions). Health insurance and the employee pension: the company pays a matching share on top.' },
      { at: 'd2', text: { R: slipR(3) },
        say: '<b>雇用保険</b> (employment insurance) is small. It funds support if you lose your job and some training.' },
      { at: 'd3', text: { R: slipR(4) },
        say: '<b>所得税</b> (income tax) is taken each month as an estimate. In December the 年末調整 (year-end adjustment) settles it.' },
      { at: 'd4', text: { R: slipR(5) }, flash: 'R',
        say: '<b>住民税</b> (resident tax) is ¥0 now. It is based on <b>last year’s</b> income in Japan, so a newcomer usually pays none at first.' },
      { at: 'n', add: 'g d nl', text: { nl: '差引支給額 take-home: ' + yen(GROSS) + ' − ' + yen(DSUM) + ' = <b>' + yen(NET) + '</b> (' + PCT + '% deducted)' },
        say: 'Take-home (<b>差引支給額</b>): ' + yen(NET) + '. About ' + PCT + '% went to insurance, pension and tax.' },
      { at: 'n1', add: 'd2', text: { R: slipR(5, RES2), nl: 'Year 2 from June: resident tax ' + yen(RES2) + ' → take-home <b>' + yen(NET2) + '</b>' },
        say: 'From June of year two, resident tax starts: here ' + yen(RES2) + ' a month. Take-home falls to <b>' + yen(NET2) + '</b>. Plan for it.' },
      { at: 'q q1 t t1', on: 'L ex g d d2 nl moral',
        text: { ex: hd('Ask HR') + jp('給与明細の見方を教えていただけますか。', 'kyūyo meisai no mikata o oshiete itadakemasu ka', '“Could you show me how to read my payslip?”') + sm('Amounts here are examples. Real ones depend on pay, place and year.') },
        say: 'Unsure about a line? Ask HR politely. Budget on take-home, and keep room for year-two resident tax.' }
    ]
  }));

  /* ======================= 12. Relocation plan for a client ======================= */
  var HIRES = 3, TEMP = 190000, INIT = 399300;
  var PER = TEMP + INIT, ALLC = PER * HIRES;
  if (PER !== 589300 || ALLC !== 1767900) throw new Error('relocation: budget drifted');
  /* tasks: [label, start week, length, tone] (weeks 1..6) */
  var TASK = [
    ['Temp flat · マンスリー', 1, 4, 'gray'],
    ['City hall · 転入届 + 保険', 1, 1, 'blue'],
    ['Budget SIM (credit card)', 1, 1, 'blue'],
    ['Bank account', 2, 1, 'green'],
    ['Flat search + 審査', 2, 2, 'amber'],
    ['Contract, move · 転居届', 4, 1, 'purple'],
    ['Settle in: utilities, garbage', 5, 2, 'green']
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
    level: 'pro', id: 'dlj-relocation-plan', short: 'p2', title: 'Planning a Relocation for New Hires', pillar: 'Client case',
    tag: 'A client brings ' + HIRES + ' engineers to Tokyo. Break the <b>address → bank → phone</b> loop and plan six weeks.',
    notes: [
      { key: 'h', t: '# Case · Kumo Robotics, 3 engineers to Tokyo' },
      { key: 'h1', t: '- You: relocation coordinator, Hoshizora Relocation' },
      { t: '' },
      { key: 'l', t: '# The loop to break' },
      { key: 'l1', t: '- A flat wants a phone and bank; the bank wants an address' },
      { key: 'l2', t: '- Fix: a temporary flat (マンスリーマンション) first' },
      { t: '' },
      { key: 'p', t: '# Six-week plan' },
      { key: 'p1', t: 'W1 city hall, insurance, budget SIM' },
      { key: 'p2', t: 'W2 bank · W2–3 flat search and 審査 shinsa (screening)' },
      { key: 'p3', t: 'W4 contract, move, 転居届 within 14 days' },
      { t: '' },
      { key: 'r', t: '# Risks' },
      { key: 'r1', t: '- Screening fails → 法人契約 hōjin keiyaku (company lease)' },
      { key: 'r2', t: '- Feb–Apr is peak moving season: start early' },
      { t: '' },
      { key: 'b', t: '# Budget per person (example)' },
      { key: 'b1', t: 'temp flat + move-in costs' },
      { t: '' },
      { key: 't', t: '# Takeaway' },
      { key: 't1', t: '- Sequence first, then budget, then risks' }
    ],
    items: it12,
    moral: 'Temp flat first, then city hall → bank → flat; budget and a fallback',
    steps: [
      { at: 'h h1', on: 'brief', text: { brief: hd('Client brief · Kumo Robotics') + li('3 engineers from abroad, start on 1 April') + li('Ask: housing, bank, phone and city hall done in 6 weeks') + sm('You are the coordinator at Hoshizora Relocation. Names are fictional.') },
        say: 'A client, Kumo Robotics, hires ' + HIRES + ' engineers from abroad. You plan their first six weeks.' },
      { at: 'l l1', text: { brief: hd('The loop') + li('Landlord: “phone number and bank account, please”') + li('Bank: “registered address, please”') + li('City hall: “where do you live?”') },
        flash: 'brief', say: 'The classic trap: the landlord wants a phone and bank, the bank wants an address, city hall wants a home.' },
      { at: 'l2', on: WEEKS + ' ' + rowOn(1),
        say: 'Break the loop with a <b>temporary furnished flat</b> (マンスリーマンション) for four weeks: an address from day one.' },
      { at: 'p1', on: WEEKS + ' ' + rowOn(3),
        say: 'Week 1: city hall (転入届, insurance) at the temporary address, plus a budget SIM paid by credit card.' },
      { at: 'p2', on: WEEKS + ' ' + rowOn(5),
        say: 'Week 2: bank accounts. Weeks 2–3: flat search and the guarantor <b>審査</b> (shinsa, screening).' },
      { at: 'p3', on: WEEKS + ' ' + rowOn(7),
        say: 'Week 4: sign and move. Moving inside the same city means a <b>転居届</b> within 14 days. Weeks 5–6: settle in.' },
      { at: 'r r1 r2', add: 'risk', text: { risk: hd('Risks and fallbacks') + li('Screening fails (no credit history) → the client signs a 法人契約 (company lease)') + li('Feb–Apr peak season → book temp flats and viewings early') },
        say: 'Plan the fallback: if screening fails, the client signs a <b>法人契約</b> (company lease). Avoid surprises in the spring peak.' },
      { at: 'b b1', off: 'risk', add: 'bud', text: { bud: hd('Budget (example)') + li('Per person: temp flat ' + yen(TEMP) + ' + move-in ' + yen(INIT) + ' = <b>' + yen(PER) + '</b>') + li('× ' + HIRES + ' engineers = <b>' + yen(ALLC) + '</b>') },
        say: 'Budget: ' + yen(TEMP) + ' for the temporary flat plus about ' + yen(INIT) + ' to move in: ' + yen(PER) + ' each; for ' + HIRES + ' engineers, <b>' + yen(ALLC) + '</b>.' },
      { at: 't t1', on: WEEKS + ' ' + rowOn(7) + ' moral',
        say: 'Good relocation plans start from the sequence, then add the budget and a fallback for each risk.' }
    ]
  }));

  /* ======================= 13. Reporting a water leak ======================= */
  var CHECK = ['部屋番号・名前 room, name', '何が what', 'どこで where', 'いつから since when', 'どのくらい how bad', '写真 photo', '訪問日時 visit time'];
  if (CHECK.length !== 7) throw new Error('leak-call: checklist');
  var ck = function (n) { return hd('Report checklist') + CHECK.map(function (c, k) { return li((k < n ? '✓ ' : '□ ') + c); }).join(''); };
  var it13 = [
    K.card('ck', 556, 14, 228, '', 'green'),
    K.fig('you', 40, 306, 'Priya', 'room 305', 'blue'),
    K.fig('mg', 470, 306, 'Sato', '管理会社', 'purple'),
    K.bub('yb', 16, 196, 400, 'bl', 'blue'),
    K.bub('mb', 140, 100, 400, 'br', 'purple'),
    K.card('room', 16, 14, 520, '<div class="tdailylifej-drip"><i></i><i></i><i></i></div>' + sm('浴室 bathroom · water from the ceiling'), 'blue', 70),
    K.card('note', 16, 14, 520, '', 'amber')
  ];
  var call = function (n, y, m) { return { ck: ck(n), yb: y, mb: m }; };
  S.push(K.lesson({
    level: 'pro', id: 'dlj-leak-call', short: 'p3', title: 'Calling the Management Company About a Leak', pillar: 'Home',
    tag: 'A real phone call in Japanese: say <b>who, what, where, since when</b>, then repeat the visit time back.',
    notes: [
      { key: 'h', t: '# 水漏れ mizumore · a water leak' },
      { key: 'h1', t: '- Call the 管理会社 kanri gaisha (management company)' },
      { t: '' },
      { key: 'c', t: '# The call' },
      { key: 'c1', t: 'ひかりハイツ305号室のナイルです。' },
      { key: 'c2', t: '浴室の天井から水が漏れています。' },
      { key: 'c3', t: '1時間ほど前からです。ポタポタ落ちています。' },
      { key: 'c4', t: 'はい、すぐ写真を送ります。' },
      { key: 'c5', t: '明日の10時ですね。承知しました。' },
      { t: '' },
      { key: 'w', t: '# Words' },
      { key: 'w1', t: 'ポタポタ drip · ジャージャー pouring · 業者 gyōsha (repair company)' },
      { t: '' },
      { key: 'a', t: '# After the call' },
      { key: 'a1', t: '- Note date, time, staff name, what was agreed' },
      { key: 'a2', t: '- Damaged things? Ask if your 火災保険 covers them' },
      { t: '' },
      { key: 't', t: '# Takeaway' },
      { key: 't1', t: '- Who → what → where → since when → repeat back' }
    ],
    items: it13,
    moral: 'Who → what → where → since when → photo → repeat the time back',
    steps: [
      { at: 'h h1', on: 'room you', flash: 'room',
        say: 'Saturday evening: water drips from Priya’s bathroom ceiling. Put a bucket under it, take a photo, then call the <b>管理会社</b>.' },
      { at: 'c c1', say: 'Start with <b>who you are</b>: building, room number (号室, gōshitsu) and name. The company manages many buildings.', on: 'ck you mg yb', text: call(1, jp('ひかりハイツ305号室のナイルです。', 'Hikari Haitsu sanmaru-go gōshitsu no Nairu desu', '“This is Nair in room 305, Hikari Heights.”'), '') },
      { at: 'c2', say: 'Then <b>what and where</b>: 浴室 (bathroom), 天井 (ceiling), 水が漏れています (water is leaking).', text: call(3, jp('浴室の天井から水が漏れています。', 'yokushitsu no tenjō kara mizu ga morete imasu', '“Water is leaking from the bathroom ceiling.”'), '') },
      { at: 'c3', say: 'They ask <b>since when</b> and <b>how much</b>. 〜ほど前から means “since about … ago”.', add: 'mb', text: call(5, jp('1時間ほど前からです。ポタポタ落ちています。', 'ichi-jikan hodo mae kara desu. potapota ochite imasu', '“Since about an hour ago. It is dripping.”'),
        jp('いつ頃からですか。量はどのくらいですか。', 'itsu goro kara desu ka. ryō wa dono kurai desu ka', '“Since when? How much water?”')) },
      { at: 'c4', say: 'A photo saves a visit or speeds it up. 〜ていただけますか is their polite “could you…?”.', text: call(6, jp('はい、すぐ写真を送ります。', 'hai, sugu shashin o okurimasu', '“Yes, I’ll send a photo right away.”'),
        jp('お写真を送っていただけますか。', 'o-shashin o okutte itadakemasu ka', '“Could you send us a photo?”')) },
      { at: 'c5', say: 'They book a repair company (<b>業者</b>). Always <b>repeat the time back</b>: 〜ですね checks you heard right.', text: call(7, jp('明日の10時ですね。承知しました。', 'ashita no jū-ji desu ne. shōchi shimashita', '“Tomorrow at 10, right? Understood.”'),
        jp('明日の午前10時に業者が伺います。', 'ashita no gozen jū-ji ni gyōsha ga ukagaimasu', '“A repair company will come tomorrow at 10 a.m.”')) },
      { at: 'w w1', on: 'ck note', text: { note: hd('Sound words · 擬音語') + li('ポタポタ potapota · slow drips') + li('ジャージャー jājā · pouring') + li('じわじわ jiwajiwa · slowly spreading (a wet stain)') + sm('They tell the company how urgent it is.') },
        say: 'Sound words say how bad it is: <b>ポタポタ</b> is dripping, <b>ジャージャー</b> is pouring. Pouring water needs the 24-hour line.' },
      { at: 'a a1 a2', text: { note: hd('Call record') + li('Sat 19:40 · Sato (管理会社) · leak in bathroom ceiling') + li('Photo sent 19:45 · 業者 visit Sun 10:00') + li('Wet towels and a rug: ask if 火災保険 (tenant insurance) covers them') },
        say: 'Write down the time, the name and what was agreed. If your things were damaged, ask whether your insurance covers them.' },
      { at: 't t1', on: 'ck you mg moral', text: { ck: ck(7) },
        say: 'Who, what, where, since when, how bad, a photo, and the visit time said back: the same order works for any home problem.' }
    ]
  }));
  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dlj-payslip': {
      facts: [['総支給額 sōshikyūgaku', 'Gross pay before deductions'], ['差引支給額 sashihiki shikyūgaku', 'Take-home pay'],
        ['年末調整 nenmatsu chōsei', 'Year-end income tax adjustment done by the employer'], ['住民税 jūminzei', 'Resident tax, based on the previous year’s income, usually deducted June to May']],
      pitfalls: ['Budgeting on gross pay, then running short every month.', 'Spending all of year one’s pay and being surprised when resident tax starts.'],
      uses: ['HR explains payslips to new foreign hires in their first month.', 'Leaving Japan mid-year? Ask how remaining resident tax will be paid.'],
      interview: [{ q: 'Why does a newcomer’s take-home pay often drop in their second year?', a: 'Resident tax is based on the previous year’s income. In the first year there is no Japanese income to tax, so it starts from June of the second year.' }]
    },
    'dlj-relocation-plan': {
      facts: [['マンスリーマンション', 'Furnished flat rented by the month, often used as a first address'], ['審査 shinsa', 'Screening by the landlord or guarantor company'],
        ['法人契約 hōjin keiyaku', 'A lease signed by the company for an employee'], ['転居届 tenkyo todoke', 'Notice of a move within the same city, within 14 days']],
      pitfalls: ['Booking a long-term flat before the hire has a phone, a bank account or income proof.', 'Forgetting the spring peak (Feb–Apr), when flats and movers are scarce.'],
      uses: ['Relocation firms and HR teams run this sequence for every international hire.', 'Company housing (社宅) and company leases avoid the screening problem.'],
      interview: [{ q: 'A new hire cannot open a bank account without an address, nor rent a flat without one. What do you do?', a: 'Give them a first address with a short-term furnished flat, register it at city hall, then open the bank account and search for the long-term flat with a company lease as a fallback.' }]
    },
    'dlj-leak-call': {
      facts: [['管理会社 kanri gaisha', 'Property management company that handles repairs'], ['業者 gyōsha', 'Contractor or repair company'],
        ['号室 gōshitsu', 'Room number in a building'], ['承知しました shōchi shimashita', 'Polite “understood”']],
      pitfalls: ['Calling the landlord or a random plumber first, then not getting the cost covered.', 'Agreeing a time you did not catch; always repeat it back.'],
      uses: ['The same order works for a broken water heater, a noisy neighbour or a lost key.', 'Many management companies have a 24-hour line for emergencies after hours.'],
      interview: [{ q: 'In what order do you report a problem by phone?', a: 'Who and which room, what is wrong, where, since when, how bad, offer a photo, then repeat back the visit date and time.' }]
    }
  });
})();
