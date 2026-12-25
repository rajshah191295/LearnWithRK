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
    ['shiki', '敷金', 'shikikin', 'deposit (1 month)', RENT, 'green', true],
    ['rei', '礼金', 'reikin', 'key money (1 month)', RENT, 'red', false],
    ['chu', '仲介手数料', 'chūkai tesūryō', 'agent fee (1 month + tax)', Math.round(RENT * 1.1), 'amber', false],
    ['mae', '前家賃', 'mae-yachin', 'next month in advance', MONTHLY, 'blue', false],
    ['hosho', '保証会社', 'hoshō gaisha', 'guarantor company (50%)', MONTHLY * 0.5, 'purple', false],
    ['kasai', '火災保険', 'kasai hoken', 'fire insurance (2 years)', 18000, 'gray', false],
    ['kagi', '鍵交換', 'kagi kōkan', 'lock change', 16500, 'gray', false]
  ];
  var TOTAL = COST.reduce(function (s, c) { return s + c[4]; }, 0);
  var BACK = COST.filter(function (c) { return c[6]; }).reduce(function (s, c) { return s + c[4]; }, 0);
  if (Math.round(TOTAL) !== 399300 || BACK !== 78000 || TOTAL - RENT !== 321300) throw new Error('move-in: cost data drifted');
  var RATIO = (TOTAL / RENT).toFixed(1);
  var BW = 760, sc = BW / TOTAL;
  var xs = []; COST.reduce(function (x, c) { xs.push(x); return x + c[4]; }, 0);
  var it8 = [K.card('mo', 20, 14, 360, hd('毎月 · every month') + fd('家賃 yachin · rent', yen(RENT)) + fd('管理費 kanrihi · building fee', yen(MGMT)) + fd('合計 · total', '<b>' + yen(MONTHLY) + '</b>'), 'blue')];
  COST.forEach(function (c, k) {
    var x = 20 + Math.round(xs[k] * sc), w = Math.round(c[4] * sc) - 2;
    it8.push(K.box('s' + k, x, 176, w, '', 'tdailylifej-seg', c[5], 46));
    it8.push(K.box('l' + k, 400, 14, 380, hd(c[1] + ' · ' + c[2]) + '<div class="tdailylifej-big">' + yen(c[4]) + '</div>' + sm(c[3] + (c[6] ? ' · usually returned, minus repairs' : ' · not returned')), 'card tdailylifej-box', c[5]));
  });
  it8.push(K.box('tot', 20, 236, 760, '', 'tdailylifej-tag', 'amber'));
  it8.push(K.card('neg', 20, 276, 760, '', 'green'));
  var segsTo = function (n) { var r = []; for (var k = 0; k < n; k++) r.push('s' + k); return r.join(' '); };
  var runTot = function (n) { var s = 0; for (var k = 0; k < n; k++) s += COST[k][4]; return 'so far: ' + yen(Math.round(s)); };
  var lab = function (k) { return { on: 'mo ' + segsTo(k + 1) + ' tot l' + k, text: { tot: runTot(k + 1) } }; };
  var step = function (k, at, say) { var o = lab(k); o.at = at; o.say = say; o.flash = 's' + k; return o; };
  S.push(K.lesson({
    level: 'adv', id: 'dlj-move-in-cost', short: 'a1', title: 'The Real Cost of Moving In', pillar: 'Renting',
    tag: 'A ' + yen(RENT) + ' flat can need about <b>' + RATIO + ' months of rent</b> on day one. Read the 初期費用 line by line.',
    notes: [
      { key: 'h', t: '# 初期費用 shoki hiyō · move-in costs' },
      { key: 'm', t: '家賃 + 管理費 = what you really pay each month' },
      { t: '' },
      { key: 'c1', t: '敷金 shikikin · deposit, returned minus repairs' },
      { key: 'c2', t: '礼金 reikin · key money, a gift, not returned' },
      { key: 'c3', t: '仲介手数料 · agent fee, up to 1 month + tax' },
      { key: 'c4', t: '前家賃 mae-yachin · rent paid in advance' },
      { key: 'c5', t: '保証会社 hoshō gaisha · guarantor company' },
      { key: 'c6', t: '火災保険 · fire insurance · 鍵交換 · new lock' },
      { t: '' },
      { key: 's', t: '# Total' },
      { key: 's1', t: '- Often 4–6 months of rent; only 敷金 may come back' },
      { t: '' },
      { key: 'n', t: '# Lower it' },
      { key: 'n1', t: '- Search 礼金なし (no key money), フリーレント' },
      { key: 'n2', t: '礼金の交渉はできますか。 (Can we negotiate…?)' },
      { t: '' },
      { key: 't', t: '# Takeaway' },
      { key: 't1', t: '- Ask for the 見積もり mitsumori (estimate) first' }
    ],
    items: it8,
    moral: 'Ask for the full estimate before you sign: about 5 months of rent',
    steps: [
      { at: 'h m', on: 'mo', say: 'Rent is ' + yen(RENT) + ', plus a <b>管理費</b> (kanrihi, building fee). You really pay <b>' + yen(MONTHLY) + '</b> a month.' },
      step(0, 'c1', '<b>敷金</b> (shikikin) is a deposit, often one month. It comes back when you leave, minus repair costs.'),
      step(1, 'c2', '<b>礼金</b> (reikin) is “key money”: a thank-you gift to the landlord. It never comes back.'),
      step(2, 'c3', 'The agent fee (<b>仲介手数料</b>) is at most one month’s rent plus 10% tax: ' + yen(Math.round(RENT * 1.1)) + '.'),
      step(3, 'c4', 'You pay the next month in advance (<b>前家賃</b>), rent and building fee together.'),
      step(4, 'c5', 'Most landlords now want a <b>保証会社</b> (guarantor company). Here it costs 50% of a month, plus a yearly fee later.'),
      { at: 'c6', on: 'mo ' + segsTo(7) + ' tot', text: { tot: runTot(7) }, flash: 's5 s6',
        say: 'Fire insurance (<b>火災保険</b>) and a new lock (<b>鍵交換</b>) are small but required in this example.' },
      { at: 's s1', on: 'mo ' + segsTo(7) + ' tot', text: { tot: '合計 total: <b>' + yen(TOTAL) + '</b> = ' + RATIO + ' × rent · returned later: up to ' + yen(BACK) }, cls: { s1: 'tdailylifej-dim', s2: 'tdailylifej-dim', s3: 'tdailylifej-dim', s4: 'tdailylifej-dim', s5: 'tdailylifej-dim', s6: 'tdailylifej-dim' },
        say: 'Total: <b>' + yen(TOTAL) + '</b>, about ' + RATIO + ' months of rent. Only the deposit (' + yen(BACK) + ') may come back.' },
      { at: 'n n1 n2 t t1', add: 'neg moral', cls: { s1: '', s2: '', s3: '', s4: '', s5: '', s6: '' },
        text: { neg: hd('Lower it') + li('礼金なし listing: ' + yen(TOTAL) + ' − ' + yen(RENT) + ' = <b>' + yen(TOTAL - RENT) + '</b>') + li('Ask: 礼金の交渉はできますか。(reikin no kōshō wa dekimasu ka)') },
        say: 'A listing with <b>礼金なし</b> (no key money) saves ' + yen(RENT) + '. You can also ask politely if it is negotiable.' }
    ]
  }));

  /* ======================= 9. Comparing two listings ======================= */
  var TSUBO = 1.62, WALK = 80;
  var L = [ /* [name, layout, m2, walk min, built, rent, fee, renewal months, lease] */
    ['A', '1K', 22.0, 4, 1996, 72000, 3000, 1, '普通借家 futsū shakuya'],
    ['B', '1LDK', 35.2, 13, 2020, 86000, 5000, 0, '定期借家 teiki shakuya · 2 years']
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
    K.box('pA', 290, 20, 220, '<div class="tdailylifej-plan tdailylifej-p1k"><span class="tdailylifej-r1">洋室 room 7帖</span><span class="tdailylifej-k">K</span><span class="tdailylifej-ub">UB</span></div>', '', 'blue', 160),
    K.box('pB', 290, 196, 220, '<div class="tdailylifej-plan tdailylifej-p1l"><span class="tdailylifej-r1">洋室 6帖</span><span class="tdailylifej-ldk">LDK 11帖</span><span class="tdailylifej-ub">UB</span></div>', '', 'purple', 180),
    K.card('ex', 290, 20, 230, '', 'amber', 360),
    K.card('res', 20, 286, 760, '', 'green')
  ];
  var exT = function (h, body) { return hd(h) + body; };
  S.push(K.lesson({
    level: 'adv', id: 'dlj-listing-compare', short: 'a2', title: 'Reading and Comparing Two Listings', pillar: 'Renting',
    tag: 'Decode <b>1K</b>, 帖, 駅徒歩 and 築年, then compare the two-year cost, not the headline rent.',
    notes: [
      { key: 'h', t: '# 物件情報 bukken jōhō · a listing' },
      { key: 'l1', t: '間取り madori · layout: 1K, 1DK, 1LDK' },
      { key: 'l2', t: '  K kitchen · D dining · L living · number = rooms' },
      { key: 'a1', t: '専有面積 · floor area in m²; 1帖 ≥ 1.62m²' },
      { key: 'w1', t: '駅徒歩 eki toho · 1 minute = 80m in ads' },
      { key: 'b1', t: '築年 · year built; check pre-1981 buildings' },
      { t: '' },
      { key: 'c', t: '# Contract words' },
      { key: 'c1', t: '更新料 kōshinryō · renewal fee, often every 2 years' },
      { key: 'c2', t: '普通借家 · you can normally renew' },
      { key: 'c3', t: '定期借家 · fixed term, no right to renew' },
      { t: '' },
      { key: 'x', t: '# Compare' },
      { key: 'x1', t: '- (rent + fee) × 24 + renewal = 2-year cost' },
      { t: '' },
      { key: 't', t: '# Takeaway' },
      { key: 't1', t: '- Space and age vs cost, walk and stability' }
    ],
    items: it9,
    moral: 'Compare the two-year cost and the contract type, not the headline rent',
    steps: [
      { at: 'h', on: 'A B', say: 'Two example listings near the same station. The numbers look similar; the details are not.' },
      { at: 'l1 l2', add: 'pA pB',
        say: '<b>1K</b> is one room plus a kitchen. <b>1LDK</b> is one bedroom plus a living-dining-kitchen. UB is a unit bath.' },
      { at: 'a1', on: 'A B ex', text: { ex: exT('面積 · 帖 jō', li('Ads count 1帖 as at least ' + TSUBO + 'm²') + li('6帖 ≈ ' + ROOM6 + 'm²') + li('A ' + L[0][2].toFixed(1) + 'm² · B ' + L[1][2].toFixed(1) + 'm²')) },
        say: 'Rooms are measured in <b>帖</b> (jō, tatami mats). In ads one 帖 is at least ' + TSUBO + 'm², so 6帖 is about ' + ROOM6 + 'm².' },
      { at: 'w1', text: { ex: exT('駅徒歩 · walk', li('Ads use 80m per minute') + li('A: ' + L[0][3] + '分 = ' + L[0][3] * WALK + 'm') + li('B: ' + L[1][3] + '分 = ' + L[1][3] * WALK + 'm') + sm('B adds ' + (L[1][3] - L[0][3]) * 2 + ' minutes a day, there and back.')) },
        say: '<b>駅徒歩</b> times use 80m per minute, no traffic lights. B adds ' + (L[1][3] - L[0][3]) * 2 + ' minutes of walking a day.' },
      { at: 'b1', text: { ex: exT('築年 · age', li('A built ' + L[0][4] + ' · B built ' + L[1][4]) + li('Buildings permitted from June ' + OLD + ' follow the newer quake standard') + sm('Both are after ' + OLD + '. For older ones, ask the agent.')) },
        say: 'Year built matters for earthquakes: buildings permitted from June ' + OLD + ' follow the newer standard. Both pass here.' },
      { at: 'c c1 c2 c3', text: { ex: exT('契約 · contract', li('A: ' + L[0][8] + ', 更新料 1 month every 2 years') + li('B: ' + L[1][8]) + sm('Fixed term: the landlord need not renew after 2 years.')) },
        say: 'A charges a <b>更新料</b> (renewal fee). B is <b>定期借家</b>: a fixed term with no right to renew.' },
      { at: 'x x1', on: 'A B res', cls: { A: 'tdailylifej-on' },
        text: { res: hd('2-year cost') + li('A: ' + yen(per(L[0])) + ' × 24 + ' + yen(L[0][5]) + ' = <b>' + yen(two(L[0])) + '</b>') + li('B: ' + yen(per(L[1])) + ' × 24 = <b>' + yen(two(L[1])) + '</b> · difference ' + yen(two(L[1]) - two(L[0]))) },
        say: 'Two years: A costs ' + yen(two(L[0])) + ' even with renewal. B costs <b>' + yen(two(L[1]) - two(L[0])) + '</b> more.' },
      { at: 't t1', on: 'A B pA pB moral', cls: { A: '' },
        say: 'B buys space and a newer building; A buys a short walk, a lower cost and the right to stay. Choose on purpose.' }
    ]
  }));

  /* ======================= 10. Moving out and the deposit ======================= */
  var DEPOSIT = 78000;
  /* [label, cost to tenant, who pays, tone] */
  var MARKS = [
    ['日焼け sun fading', 0, 'landlord · normal wear', 'green'],
    ['画びょうの穴 pin holes', 0, 'landlord · normal wear', 'green'],
    ['ネジ穴 screw holes (shelf)', 15400, 'tenant · damage', 'red'],
    ['クリーニング cleaning (特約)', 33000, 'tenant · contract clause', 'amber']
  ];
  var DED = MARKS.reduce(function (s, m) { return s + m[1]; }, 0);
  var REFUND = DEPOSIT - DED;
  if (DED !== 48400 || REFUND !== 29600) throw new Error('moving-out: deposit data drifted');
  var TL = [ /* [days before, label, reading, English] */
    [-30, '解約通知', 'kaiyaku tsūchi', 'notice'],
    [-21, '粗大ごみ予約', 'sodai gomi yoyaku', 'book large trash'],
    [-14, '転出届', 'tenshutsu todoke', 'moving-out notice'],
    [-7, '電気・ガス・水道', 'denki · gasu · suidō', 'stop utilities'],
    [0, '立ち会い', 'tachiai', 'inspection, keys'],
    [30, '敷金精算', 'shikikin seisan', 'deposit statement']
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
    level: 'adv', id: 'dlj-moving-out', short: 'a3', title: 'Moving Out and Getting the Deposit Back', pillar: 'Renting',
    tag: 'Give notice on time, close everything in order, and know which marks are <b>normal wear</b>.',
    notes: [
      { key: 'h', t: '# 退去 taikyo · moving out' },
      { key: 'n1', t: '解約通知 · notice, often 1 month: check contract' },
      { key: 'n2', t: '〇月末で退去したいのですが。 (I’d like to leave…)' },
      { key: 'n3', t: '粗大ごみ · book early (March is busy)' },
      { key: 'n4', t: '転出届 · to another city, file before you move' },
      { key: 'n5', t: '電気・ガス・水道・ネット · call to stop' },
      { t: '' },
      { key: 'r', t: '# 原状回復 genjō kaifuku · restoring the flat' },
      { key: 'r1', t: '- Normal wear (通常損耗) → landlord pays' },
      { key: 'r2', t: '- Damage by you → you pay' },
      { key: 'r3', t: '- 特約 tokuyaku · extra clauses, e.g. cleaning' },
      { t: '' },
      { key: 'd', t: '# 敷金精算 · deposit statement' },
      { key: 'd1', t: '明細をいただけますか。 (May I have the breakdown?)' },
      { key: 'd2', t: '- Disagree? Consumer hotline 188' },
      { t: '' },
      { key: 't', t: '# Takeaway' },
      { key: 't1', t: '- Photos on day one and on the last day' }
    ],
    items: it10,
    moral: 'Notice on time, photos in and out, ask for the breakdown',
    steps: [
      { at: 'h', on: 't0 t1 t2 t3 t4 t5 axis', say: 'Moving out runs on a <b>timeline</b>. Count back from the day you hand over the keys.' },
      { at: 'n1 n2', add: 'ub you', cls: { t0: 'tdailylifej-on' }, tone: { t0: 'blue' },
        text: { ub: jp('3月末で退去したいのですが。', 'san-gatsu-matsu de taikyo shitai no desu ga', '“I’d like to move out at the end of March.”') },
        say: 'Tell the agent or 管理会社 in time: often <b>one month</b> before, but your contract decides. Get it in writing.' },
      { at: 'n3 n4', cls: { t0: '', t1: 'tdailylifej-on', t2: 'tdailylifej-on' }, tone: { t1: 'blue', t2: 'blue' },
        text: { ub: jp('転出届を出したいんですが。', 'tenshutsu todoke o dashitai n desu ga', '“I’d like to file a moving-out notice.”') },
        say: 'Book large trash early. Moving to another city? File a <b>転出届</b> at the old city hall first, then a 転入届 at the new one.' },
      { at: 'n5', cls: { t1: '', t2: '', t3: 'tdailylifej-on' }, tone: { t3: 'blue' },
        text: { ub: jp('3月31日で解約をお願いします。', 'san-gatsu sanjūichi-nichi de kaiyaku o onegai shimasu', '“Please cancel the contract on 31 March.”') },
        say: 'Call electricity, gas, water and internet to stop on your last day. 解約 (kaiyaku) is “cancel a contract”.' },
      { at: 'r', on: allM, tone: markTone(0),
        say: 'On the last day the agent inspects the flat with you: the <b>立ち会い</b> (tachiai). These are the marks they find.' },
      { at: 'r1', tone: markTone(2),
        say: 'Sun fading and small pin holes are <b>normal wear</b>. Under the national guideline, the landlord usually pays for them.' },
      { at: 'r2 r3', tone: markTone(4),
        say: 'Screw holes from a shelf are damage: you pay. Cleaning is charged because this contract has a <b>特約</b> (special clause).' },
      { at: 'd', on: 'dep ded depl', text: { depl: '敷金 ' + yen(DEPOSIT) + ' − ' + yen(DED) + ' = returned <b>' + yen(REFUND) + '</b>' },
        say: 'The statement: deposit ' + yen(DEPOSIT) + ' minus ' + yen(DED) + '. Priya gets <b>' + yen(REFUND) + '</b> back.' },
      { at: 'd1 d2 t t1', add: 'ub you moral', text: { ub: jp('明細をいただけますか。', 'meisai o itadakemasu ka', '“May I have the itemized breakdown?”') },
        say: 'Always ask for the breakdown (<b>明細</b>). If you disagree, the consumer hotline <b>188</b> can advise. Photos help most.' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dlj-move-in-cost': {
      facts: [['初期費用 shoki hiyō', 'Move-in costs paid before you get the keys'], ['敷金 shikikin', 'Deposit, returned minus repair costs'],
        ['礼金 reikin', 'Key money: a non-refundable payment to the landlord'], ['保証会社 hoshō gaisha', 'A company that guarantees your rent to the landlord, for a fee']],
      pitfalls: ['Budgeting only the first month’s rent and finding the estimate is five times that.', 'Forgetting the yearly guarantor renewal and the 2-yearly renewal fee.'],
      uses: ['HR relocation teams budget initial costs per hire.', 'Agents send a 見積もり (estimate) you can question line by line before signing.'],
      interview: [{ q: 'Which move-in costs can you get back?', a: 'Usually only the 敷金 (deposit), minus the cost of damage beyond normal wear. Key money, agent fee, insurance and lock change are not returned.' }]
    },
    'dlj-listing-compare': {
      facts: [['間取り madori', 'Floor plan: 1R, 1K, 1DK, 1LDK…'], ['帖 jō', 'Room size in tatami mats; at least 1.62m² each in ads'],
        ['駅徒歩 eki toho', 'Walk time from the station at 80m per minute'], ['定期借家 teiki shakuya', 'Fixed-term lease with no right to renew']],
      pitfalls: ['Comparing headline rent without the building fee and renewal fee.', 'Signing a fixed-term lease when you plan to stay for years.'],
      uses: ['Relocation teams compare listings for new hires on the same 2-year basis.', 'Agents can arrange online viewings and online explanations for people still abroad.'],
      interview: [{ q: 'How do you compare a cheaper old flat with a newer bigger one?', a: 'Put both on a 2-year cost (rent + fee × 24 + renewal), then weigh space, age, walk time and the lease type.' }]
    },
    'dlj-moving-out': {
      facts: [['退去 taikyo', 'Moving out of a rented flat'], ['原状回復 genjō kaifuku', 'Restoring the flat; normal wear is not the tenant’s cost'],
        ['特約 tokuyaku', 'An extra clause in the contract, such as a cleaning fee'], ['188', 'Japan’s consumer hotline number, for advice on disputes']],
      pitfalls: ['Giving notice too late and paying an extra month of rent.', 'Leaving without photos, then having no proof against a high repair bill.'],
      uses: ['People leaving Japan close the bank account, phone and utilities in the last weeks.', 'Companies with 社宅 (company housing) handle the inspection for you.'],
      interview: [{ q: 'The agent charges you for sun-faded flooring. What do you say?', a: 'Politely ask for the itemized statement and point out that sun fading is normal wear, which the national guideline usually puts on the landlord. If it is not resolved, call 188 for advice.' }]
    }
  });
})();
