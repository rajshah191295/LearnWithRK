/* Keigo Deep Dive track: Real world lessons (level 'pro'): three cases from Japanese work life — a first visit
 * to a client, a late delivery apologised for by phone and email, an angry customer on a support line.
 * Uses the stage engine window.TKDD from core.js (loaded first).
 * Japanese is shown with a reading (Hepburn romaji with macrons; kana for headings) and an English meaning.
 * Every dialogue and email is original, written for this track. Business-card and seating customs are common
 * practice, and they vary by company.
 * People and companies (Aoba Logistics, Kawase Foods, Midorino Online) and every figure are fictional.
 * CSS: core.css (shared) + realworld.css (every class and id starts with tkeigodeepd-). */
(function () {
  'use strict';
  var T = window.TKDD;
  if (!T) throw new Error('keigo-deep-dive realworld: core.js must load first');
  var lesson = T.lesson, fail = T.fail, C = T.CAST;
  var S = [];

  /* ======================= 1. Case: first visit to a client ======================= */
  var RECEP = ['Reception', 'Kawase Foods', 'green', 0, 1];
  var ALEX = C.alex.concat([0, 0]), MORI = [C.mori[0], C.mori[1], C.mori[2], 1, 0], SAEKI = C.saeki.concat([0, 1]);
  S.push(lesson({
    level: 'pro', key: 'p1', id: 'kdd-first-visit', title: 'Case: First Visit to a Client', pillar: 'Case', file: 'first-visit.md',
    tag: 'Alex and his department head Mori visit Kawase Foods for the first time. Reception, <b>business cards</b>, introducing your boss <b>humbly</b>, and the thank-yous.',
    moral: 'Appointment, cards, introduce your side humbly, thank them for their time',
    code: [
      '# Case · first visit to Kawase Foods',
      'Alex and Mori (Aoba Logistics) visit Ms Saeki',
      '',
      '# At reception',
      '本日14時に佐伯様とお約束をいただいております',
      '',
      '# Business cards (名刺交換)',
      '- Stand up and face the person',
      '- Hold the card with both hands, text facing them',
      '- Say company and name; the visitor usually offers first',
      '- When receiving: 頂戴いたします',
      '- Keep their card on the table during the meeting',
      '',
      '# Introducing your boss',
      'こちらは弊社部長の森でございます',
      '',
      '# Seats',
      '上座 kamiza · far from the door, for guests',
      '下座 shimoza · near the door, for hosts',
      'Wait until you are shown a seat',
      '',
      '# Opening and closing',
      '本日はお時間をいただき、ありがとうございます',
      '今後ともよろしくお願いいたします',
      '',
      '# Takeaway',
      '- Appointment, cards, humble introduction, thanks'
    ],
    cast: [ALEX, RECEP, MORI, SAEKI],
    steps: [
      { at: ['# Case · first visit to Kawase Foods', 'Alex and Mori (Aoba Logistics) visit Ms Saeki', '# At reception', '本日14時に佐伯様とお約束をいただいております'],
        head: ['受付で', 'うけつけで', 'uketsuke de', 'at reception'],
        say: 'At reception, give your company, your name, the <b>time</b> and <b>who</b> you are meeting. お約束をいただいております = we have an appointment.',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['青葉ロジスティクスのアレックスと申します。本日14時に佐伯様とお約束をいただいております。', '', 'Aoba Rojisutikusu no Arekkusu to mōshimasu. honjitsu jūyo-ji ni Saeki-sama to o-yakusoku o itadaite orimasu.', 'I am Alex from Aoba Logistics. We have a 2 pm appointment with Ms Saeki.']],
          [1, ['青葉ロジスティクスのアレックス様ですね。少々お待ちくださいませ。', '', 'Aoba Rojisutikusu no Arekkusu-sama desu ne. shōshō o-machi kudasaimase.', 'Mr Alex of Aoba Logistics. One moment, please.']]] } },
      { at: ['# Business cards (名刺交換)', '- Stand up and face the person', '- Hold the card with both hands, text facing them', '- Say company and name; the visitor usually offers first'],
        head: ['名刺交換', 'めいしこうかん', 'meishi kōkan', 'exchanging business cards'],
        say: 'Business cards are part of the greeting. The visitor usually offers first, standing, with both hands, the text turned to face the other person.',
        v: 'cards', d: { cols: 4, items: [
          { h: 'stand up', num: '1', t: 'blue', big: '立つ', n: 'never across a desk, never seated' },
          { h: 'both hands', num: '2', t: 'green', big: '両手で', n: 'text facing them' },
          { h: 'name yourself', num: '3', t: 'amber', big: '名乗る', n: 'company, then name' },
          { h: 'card on the table', num: '4', t: 'purple', big: '机の上', n: 'during the meeting, never in a pocket' }] } },
      { at: ['- Say company and name; the visitor usually offers first', '- When receiving: 頂戴いたします'], head: ['名刺を渡す・受け取る', 'めいしをわたす・うけとる', 'meishi o watasu · uketoru', 'giving and receiving'],
        say: 'Alex offers his card with his name; Ms Saeki gives hers. He receives it with <b>頂戴いたします</b>, a humble “I gratefully accept”.',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['青葉ロジスティクスのアレックスと申します。よろしくお願いいたします。', '', 'Aoba Rojisutikusu no Arekkusu to mōshimasu. yoroshiku onegai itashimasu.', 'I am Alex from Aoba Logistics. Pleased to meet you.']],
          [3, ['川瀬フーズの佐伯と申します。よろしくお願いいたします。', '', 'Kawase Fūzu no Saeki to mōshimasu. yoroshiku onegai itashimasu.', 'I am Saeki from Kawase Foods. Pleased to meet you.']],
          [0, ['頂戴いたします。', 'ちょうだいいたします。', 'chōdai itashimasu.', 'Thank you. (I gratefully accept it.)'], 'hap']] } },
      { at: ['# Introducing your boss', 'こちらは弊社部長の森でございます'], head: ['上司を紹介する', 'じょうしをしょうかいする', 'jōshi o shōkai suru', 'introducing your boss'],
        say: 'Now Alex introduces his own boss to the client. Mori is on <b>Alex’s side</b>: title first, bare name, でございます.',
        v: 'zones', d: { left: ['ウチ · Aoba Logistics', [C.alex, C.mori]], right: ['ソト · Kawase Foods', [C.saeki]], mid: ['raise theirs →', '← lower mine'], t: 'amber',
          s: ['こちらは弊社部長の森でございます。', '', 'kochira wa heisha buchō no Mori de gozaimasu.', 'This is Mori, our department head.'] } },
      { at: ['本日はお時間をいただき、ありがとうございます'], head: ['お礼から始める', 'おれいからはじめる', 'o-rei kara hajimeru', 'opening with thanks'],
        say: 'Mori thanks her for her <b>time</b>; she thanks them for <b>coming all this way</b>. Each side raises the other.',
        v: 'talk', d: { fresh: 2, lines: [
          [2, ['森でございます。本日はお時間をいただき、ありがとうございます。', '', 'Mori de gozaimasu. honjitsu wa o-jikan o itadaki, arigatō gozaimasu.', 'I am Mori. Thank you for your time today.']],
          [3, ['こちらこそ、遠いところをお越しいただき、ありがとうございます。', '', 'kochira koso, tōi tokoro o o-koshi itadaki, arigatō gozaimasu.', 'Thank you for coming all this way.'], 'hap']] } },
      { at: ['# Seats', '上座 kamiza · far from the door, for guests', '下座 shimoza · near the door, for hosts', 'Wait until you are shown a seat'],
        head: ['上座と下座', 'かみざとしもざ', 'kamiza to shimoza', 'the seat of honour'],
        say: 'Seats have rank too. Guests are usually given the seats <b>far from the door</b>. Wait to be shown; the host will say 奥へどうぞ.',
        v: 'rows', d: { cols: ['seat', 'where', 'who'], ct: ['purple', 'gray', 'blue'], w: '200px 1fr 1fr', rows: [
          [['上座', 'kamiza'], 'far from the door', 'guests, the most senior first'],
          [['下座', 'shimoza'], 'near the door', 'hosts, the most junior nearest'],
          [['奥へどうぞ', 'oku e dōzo'], 'the host’s cue', '“please, take the far seats”']] } },
      { at: ['本日はお時間をいただき、ありがとうございます'], head: ['本題へ', 'ほんだいへ', 'hondai e', 'down to business'],
        say: 'Alex starts the main topic with a humble <b>ご説明いたします</b>: explaining is his side’s action.',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['本日は、新しい配送プランについてご説明いたします。', '', 'honjitsu wa, atarashii haisō puran ni tsuite go-setsumei itashimasu.', 'Today I will explain our new delivery plan.']],
          [3, ['はい、よろしくお願いします。', '', 'hai, yoroshiku onegai shimasu.', 'Yes, please go ahead.']]] } },
      { at: ['今後ともよろしくお願いいたします', '- When receiving: 頂戴いたします', 'こちらは弊社部長の森でございます'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common slips'],
        say: 'Two slips from first visits: raising your own boss, and a casual word when taking a card.',
        v: 'pairs', d: { items: [
          [['森部長がご説明なさいます。', '', 'Mori-buchō ga go-setsumei nasaimasu.'], ['部長の森がご説明いたします。', '', 'buchō no Mori ga go-setsumei itashimasu.'], 'Your boss is on <b>your side</b>: humble いたします.'],
          [['(taking a card) どうも。', '', 'dōmo.'], ['頂戴いたします。', '', 'chōdai itashimasu.'], 'Take the card with both hands and <b>頂戴いたします</b>.']] } },
      { at: ['# Opening and closing', '今後ともよろしくお願いいたします', '- Appointment, cards, humble introduction, thanks'], head: ['締めくくり', 'しめくくり', 'shimekukuri', 'closing the visit'],
        say: 'Close with thanks for the day and <b>今後とも</b>, “from now on too”: the relationship is the real goal of a first visit.',
        v: 'talk', d: { fresh: 2, lines: [
          [2, ['本日はありがとうございました。今後ともよろしくお願いいたします。', '', 'honjitsu wa arigatō gozaimashita. kongo tomo yoroshiku onegai itashimasu.', 'Thank you for today. We look forward to working with you.']],
          [3, ['こちらこそ、よろしくお願いいたします。', '', 'kochira koso, yoroshiku onegai itashimasu.', 'The pleasure is ours. Thank you.'], 'hap']] } }
    ]
  }));

  /* ======================= 2. Case: a late delivery ======================= */
  var ORDERED = 1200, DELIVERED = 1000, LATE = ORDERED - DELIVERED;
  if (LATE !== 200) fail('kdd-late-delivery', 'numbers drifted');
  var N = function (n) { return n.toLocaleString('en-US'); };
  var LMAIL_KEYS = {
    sub: ['件名 · subject', 'amber', '【お詫び】 so it is opened first'],
    apo: ['apology', 'red', 'the apology comes first'],
    why: ['cause', 'gray', 'a fact, on our side'],
    fx: ['fix', 'green', 'what and when'],
    pre: ['prevention', 'blue', 'a concrete change'],
    end: ['closing', 'purple', 'apologise again, formally']
  };
  var LMAIL = [
    [['株式会社川瀬フーズ 購買部 佐伯様', '']],
    [['このたびは納品の遅延により、', 'apo']],
    [['大変ご迷惑をおかけしております。', 'apo']],
    [['原因は弊社倉庫のシステム不具合です。', 'why']],
    [['残りの200ケースは12月6日午前に', 'fx']],
    [['お届けいたします。', 'fx']],
    [['出荷前の数量確認を二名体制にいたしました。', 'pre']],
    [['重ねて深くお詫び申し上げます。', 'end']]
  ];
  if (LMAIL[4][0][0].indexOf(String(LATE)) < 0) fail('kdd-late-delivery', 'email number drifted');
  var lmail = function (on) {
    return { mail: 'To: Kawase Foods', title: '件名：<span class="tkeigodeepd-mk amber' + (on.indexOf('sub') >= 0 ? ' tkeigodeepd-on' : '') + '">【お詫び】12月5日納品分の遅延について</span>',
      lines: LMAIL, keys: LMAIL_KEYS, on: on };
  };
  S.push(lesson({
    level: 'pro', key: 'p2', id: 'kdd-late-delivery', title: 'Case: A Late Delivery', pillar: 'Case', file: 'late-delivery.md',
    tag: 'Kawase Foods ordered 1,200 cases; only 1,000 arrived. Alex <b>phones first</b>, gives the facts and the fix, then sends a written <b>お詫び</b> email the same day.',
    moral: 'Phone first, facts and fix, a written apology the same day, a real prevention step',
    code: [
      '# Case · 200 cases arrive late',
      'Order 1,200 cases · delivered 1,000 · late 200',
      'Cause: a warehouse system error (our side)',
      '',
      '# 1 Phone first, fast',
      '大変ご迷惑をおかけしており、誠に申し訳ございません',
      '',
      '# 2 Facts and the fix',
      'おっしゃるとおりです · you are quite right',
      '残りの200ケースは明日午前中にお届けいたします',
      '',
      '# 3 Email the same day',
      '件名：【お詫び】12月5日納品分の遅延について',
      '',
      '# 4 A real prevention step',
      '出荷前の数量確認を二名体制にいたしました',
      '',
      '# Takeaway',
      '- Phone first, fix with a time, email the same day, a real change'
    ],
    cast: [C.alex, C.saeki],
    steps: [
      { at: ['# Case · 200 cases arrive late', 'Order 1,200 cases · delivered 1,000 · late 200', 'Cause: a warehouse system error (our side)'],
        head: ['何が起きたか', 'なにがおきたか', 'nani ga okita ka', 'what happened'],
        say: 'The facts first. Kawase Foods ordered <b>' + N(ORDERED) + '</b> cases for a store campaign; <b>' + N(DELIVERED) + '</b> arrived, and <b>' + N(LATE) + '</b> are missing because of a warehouse system error.',
        v: 'cards', d: { items: [
          { h: 'ordered', t: 'blue', big: N(ORDERED), n: 'cases, for 12月5日' },
          { h: 'delivered', t: 'green', big: N(DELIVERED), n: 'cases, on time' },
          { h: 'late', t: 'red', big: N(LATE), n: 'cases, our error' }] } },
      { at: ['# 1 Phone first, fast', '大変ご迷惑をおかけしており、誠に申し訳ございません'], head: ['まず電話で', 'まずでんわで', 'mazu denwa de', 'phone first'],
        say: 'Bad news goes by <b>phone first</b>, before the client finds out. Alex confirms who he is speaking to, then apologises at the top rung.',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['川瀬フーズの佐伯様でいらっしゃいますか。青葉ロジスティクスのアレックスでございます。', '', 'Kawase Fūzu no Saeki-sama de irasshaimasu ka. Aoba Rojisutikusu no Arekkusu de gozaimasu.', 'Is this Ms Saeki of Kawase Foods? This is Alex from Aoba Logistics.']],
          [0, ['このたびは納品の遅れで大変ご迷惑をおかけしており、誠に申し訳ございません。', '', 'kono tabi wa nōhin no okure de taihen go-meiwaku o okake shite ori, makoto ni mōshiwake gozaimasen.', 'I am truly sorry for the serious trouble the late delivery is causing you.']]] } },
      { at: ['# 2 Facts and the fix', 'おっしゃるとおりです · you are quite right'], head: ['相手の言葉を受け止める', 'あいてのことばをうけとめる', 'aite no kotoba o uketomeru', 'accepting her point'],
        say: 'She is upset. Alex <b>agrees</b> with her first (おっしゃるとおりです), then states the cause as a fact on his side.',
        v: 'talk', d: { fresh: 2, lines: [
          [1, ['店頭に並べる予定だったので、本当に困っています。', '', 'tentō ni naraberu yotei datta node, hontō ni komatte imasu.', 'We planned to put them on the shelves, so this is a real problem.'], 'sad'],
          [0, ['おっしゃるとおりです。原因は弊社倉庫のシステム不具合でございます。', '', 'ossharu tōri desu. gen’in wa heisha sōko no shisutemu fuguai de gozaimasu.', 'You are quite right. The cause was a system error at our warehouse.']]] } },
      { at: ['残りの200ケースは明日午前中にお届けいたします'], head: ['対応を約束する', 'たいおうをやくそくする', 'taiō o yakusoku suru', 'promising the fix'],
        say: 'Then the fix, with a <b>time</b>, and a promise to call again once it is done.',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['残りの200ケースは、明日の午前中にお届けいたします。', '', 'nokori no nihyaku kēsu wa, ashita no gozen-chū ni o-todoke itashimasu.', 'We will deliver the remaining 200 cases tomorrow morning.']],
          [1, ['必ずお願いしますね。', '', 'kanarazu onegai shimasu ne.', 'Please make sure you do.']],
          [0, ['承知いたしました。お届け後、改めてご連絡いたします。', '', 'shōchi itashimashita. o-todoke go, aratamete go-renraku itashimasu.', 'Certainly. I will call you again after delivery.']]] } },
      { at: ['# 3 Email the same day', '件名：【お詫び】12月5日納品分の遅延について'], head: ['お詫びメール', 'おわびめーる', 'owabi mēru', 'the apology email'],
        say: 'The same day, put it <b>in writing</b>. The subject starts with 【お詫び】 so it is opened first, and the body opens with the apology.',
        v: 'board', d: lmail(['sub', 'apo']) },
      { at: ['# 4 A real prevention step', '出荷前の数量確認を二名体制にいたしました'], head: ['原因・対応・再発防止', 'げんいん・たいおう・さいはつぼうし', 'gen’in · taiō · saihatsu bōshi', 'cause, fix, prevention'],
        say: 'Then the cause, the fix with a date, and the <b>prevention</b> step (再発防止). It closes with a formal apology again.',
        v: 'board', d: lmail(['why', 'fx', 'pre', 'end']) },
      { at: ['# Takeaway', '- Phone first, fix with a time, email the same day, a real change'], head: ['時系列', 'じけいれつ', 'jikeiretsu', 'the timeline'],
        say: 'Speed is part of the apology. The whole response, from finding the problem to the follow-up call, fits in about a day.',
        v: 'rows', d: { cols: ['when', 'what Alex does'], ct: ['gray', 'purple'], w: '170px 1fr', rows: [
          ['5th · 10:00', 'finds the shortfall of 200 cases'],
          ['5th · 10:15', 'phones Ms Saeki: apology, cause, fix'],
          ['5th · 12:00', 'sends the 【お詫び】 email'],
          ['6th · morning', 'the 200 cases are delivered'],
          ['6th · 13:00', 'calls again to confirm']] } },
      { at: ['Cause: a warehouse system error (our side)', '出荷前の数量確認を二名体制にいたしました'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common slips'],
        say: 'Two slips: blaming the system like an outsider, and a vague promise instead of a real change.',
        v: 'pairs', d: { items: [
          [['システムのせいで遅れました。', '', 'shisutemu no sei de okuremashita.'], ['弊社システムの不具合により、遅延が発生いたしました。', '', 'heisha shisutemu no fuguai ni yori, chien ga hassei itashimashita.'], 'It is <b>your</b> system: own it, as a fact.'],
          [['今後は気をつけます。', '', 'kongo wa ki o tsukemasu.'], ['出荷前の数量確認を二名体制にいたしました。', '', 'shukka mae no sūryō kakunin o nimei taisei ni itashimashita.'], 'A <b>concrete step</b>, not a promise to be careful.']] } },
      { at: ['- Phone first, fix with a time, email the same day, a real change'], head: ['四つの要素', 'よっつのようそ', 'yottsu no yōso', 'the four parts, in this case'],
        say: 'The four parts of an apology from the Advanced level, now in a real case.',
        v: 'cards', d: { cols: 4, items: [
          { h: 'apologise', num: '1', t: 'red', s: ['誠に申し訳ございません', '', 'makoto ni mōshiwake gozaimasen'] },
          { h: 'own it', num: '2', t: 'gray', s: ['弊社倉庫の不具合', '', 'heisha sōko no fuguai'] },
          { h: 'fix it', num: '3', t: 'green', s: ['明日午前にお届け', '', 'ashita gozen ni o-todoke'] },
          { h: 'prevent it', num: '4', t: 'blue', s: ['二名体制で確認', '', 'nimei taisei de kakunin'] }] } }
    ]
  }));

  /* ======================= 3. Case: an angry customer on the phone ======================= */
  var ORDER_NO = 'A-2041', SIZE_ORDERED = 26.5, SIZE_SENT = 27;
  if (SIZE_ORDERED === SIZE_SENT) fail('kdd-angry-customer', 'sizes must differ');
  var AGENT = ['Alex', 'Midorino Online · support', 'blue', 0, 0], CUST = ['Mr Ishida', 'customer', 'amber', 0, 1];
  S.push(lesson({
    level: 'pro', key: 'p3', id: 'kdd-angry-customer', title: 'Case: An Angry Customer on the Phone', pillar: 'Case', file: 'angry-customer.md',
    tag: 'Mr Ishida ordered shoes in 26.5 cm from an online shop and got 27 cm. Alex on the support line <b>listens</b>, apologises for the trouble, <b>confirms</b>, fixes, and escalates honestly.',
    moral: 'Listen, apologise for the trouble, confirm, fix, and escalate honestly',
    code: [
      '# Case · the wrong size arrived',
      'Caller: Mr Ishida, an online-shop customer',
      'Ordered 26.5 cm, received 27 cm · order A-2041',
      '',
      '# 1 Listen and acknowledge',
      'さようでございますか · I see (formal)',
      'ご不便をおかけし、申し訳ございません',
      '',
      '# 2 Confirm the facts',
      'ご注文番号をお伺いしてもよろしいでしょうか',
      '',
      '# 3 Offer the fix',
      '正しいサイズを本日発送いたします',
      'お手元の商品は着払いでご返送いただけますでしょうか',
      '',
      '# 4 When you cannot decide',
      '私の一存では決めかねます',
      '上の者に確認し、本日中に折り返しご連絡いたします',
      '',
      '# 5 Close warmly',
      '貴重なご意見をありがとうございます',
      '',
      '# Takeaway',
      '- Listen, apologise, confirm, fix, escalate honestly'
    ],
    cast: [AGENT, CUST],
    steps: [
      { at: ['# Case · the wrong size arrived', 'Caller: Mr Ishida, an online-shop customer', '# 1 Listen and acknowledge', 'さようでございますか · I see (formal)', 'ご不便をおかけし、申し訳ございません'],
        head: ['受け止める', 'うけとめる', 'uketomeru', 'listen and acknowledge'],
        say: 'The customer is angry. Alex does not argue or explain yet: he acknowledges (<b>さようでございますか</b>) and apologises for the <b>trouble</b>.',
        v: 'talk', d: { fresh: 2, lines: [
          [1, ['届いた靴のサイズが違うんですけど！', '', 'todoita kutsu no saizu ga chigau n desu kedo!', 'The shoes you sent are the wrong size!'], 'sad'],
          [0, ['さようでございますか。ご不便をおかけし、大変申し訳ございません。', '', 'sayō de gozaimasu ka. go-fuben o okake shi, taihen mōshiwake gozaimasen.', 'I see. I am truly sorry for the trouble this has caused.']]] } },
      { at: ['さようでございますか · I see (formal)'], head: ['相づち', 'あいづち', 'aizuchi', 'listening words'],
        say: 'On the phone, silence sounds like you are not listening. Short <b>listening words</b> show you are with them.',
        v: 'cards', d: { items: [
          { h: 'yes, I am listening', t: 'blue', big: 'はい', n: 'hai · short and often' },
          { h: 'I see (formal)', t: 'green', big: 'さようでございますか', n: 'sayō de gozaimasu ka' },
          { h: 'you are quite right', t: 'purple', big: 'おっしゃるとおりです', n: 'ossharu tōri desu · when they are' }] } },
      { at: ['# 2 Confirm the facts', 'ご注文番号をお伺いしてもよろしいでしょうか', 'Ordered 26.5 cm, received 27 cm · order A-2041'], head: ['事実を確認する', 'じじつをかくにんする', 'jijitsu o kakunin suru', 'confirming the facts'],
        say: 'Now the facts: ask for the <b>order number</b>, then repeat back what happened so he knows you understood.',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['恐れ入りますが、ご注文番号をお伺いしてもよろしいでしょうか。', '', 'osoreirimasu ga, go-chūmon bangō o o-ukagai shite mo yoroshii deshō ka.', 'Excuse me, may I ask your order number?']],
          [1, ['A-2041です。', '', 'ē, ni-zero-yon-ichi desu.', 'It is A-2041.']],
          [0, ['A-2041、26.5センチのご注文で、27センチが届いたということですね。', '', '… nijūroku-ten-go senchi no go-chūmon de, nijūnana senchi ga todoita to iu koto desu ne.', 'So for order A-2041 you ordered 26.5 cm, and 27 cm arrived.']]] } },
      { at: ['# 3 Offer the fix', '正しいサイズを本日発送いたします', 'お手元の商品は着払いでご返送いただけますでしょうか'], head: ['解決策', 'かいけつさく', 'kaiketsusaku', 'the fix'],
        say: 'Offer the fix right away: the right size <b>today</b>, and the wrong pair back <b>at the shop’s cost</b> (着払い = the receiver pays shipping).',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['正しいサイズを本日発送いたします。', '', 'tadashii saizu o honjitsu hassō itashimasu.', 'We will send the correct size today.']],
          [0, ['お手元の商品は、着払いでご返送いただけますでしょうか。', '', 'o-temoto no shōhin wa, chakubarai de go-hensō itadakemasu deshō ka.', 'Could you return the pair you have, with shipping paid by us?']]] } },
      { at: ['# 4 When you cannot decide', '私の一存では決めかねます', '上の者に確認し、本日中に折り返しご連絡いたします'], head: ['判断できないとき', 'はんだんできないとき', 'handan dekinai toki', 'when you cannot decide'],
        say: 'He asks for compensation. Alex cannot decide that alone, so he says so <b>honestly</b>, names who will decide, and gives a <b>time</b>.',
        v: 'talk', d: { fresh: 2, lines: [
          [1, ['時間を無駄にしたんだから、何かしてもらえないんですか。', '', 'jikan o muda ni shita n da kara, nanika shite moraenai n desu ka.', 'I wasted my time. Can’t you do something for me?'], 'sad'],
          [0, ['お気持ちはごもっともです。私の一存では決めかねますので、上の者に確認し、本日中に折り返しご連絡いたします。', '', 'o-kimochi wa gomottomo desu. watakushi no ichizon de wa kimekanemasu node, ue no mono ni kakunin shi, honjitsu-chū ni orikaeshi go-renraku itashimasu.', 'I completely understand. I cannot decide that on my own, so I will check with my manager and call you back today.']]] } },
      { at: ['上の者に確認し、本日中に折り返しご連絡いたします'], head: ['上の者', 'うえのもの', 'ue no mono', 'my superior (humble)'],
        say: '“I don’t know” becomes a clear plan. <b>上の者</b> is the humble way to name your manager to a customer.',
        v: 'flow', d: { from: ['わかりません。', '', 'wakarimasen.', 'I do not know.'], via: ['who · what · when', 'a plan, not a wall'],
          to: ['上の者に確認し、本日中に折り返しご連絡いたします。', '', 'ue no mono ni kakunin shi, honjitsu-chū ni orikaeshi go-renraku itashimasu.', 'I will check with my manager and call you back today.'], t: 'green',
          chips: ['上の者 = my superior (humble)', '本日中 = today, a time promise'] } },
      { at: ['ご不便をおかけし、申し訳ございません', 'ご注文番号をお伺いしてもよろしいでしょうか'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common slips'],
        say: 'Two slips that turn an angry call into a complaint: blaming the customer, and naming your boss casually.',
        v: 'pairs', d: { items: [
          [['お客様の勘違いだと思います。', '', 'o-kyakusama no kanchigai da to omoimasu.'], ['念のため、ご注文内容を一緒に確認させていただけますか。', '', 'nen no tame, go-chūmon naiyō o issho ni kakunin sasete itadakemasu ka.'], 'Even if he is wrong, <b>check together</b>; never blame.'],
          [['上司の森さんに聞いてみます。', '', 'jōshi no Mori-san ni kiite mimasu.'], ['上の者に確認いたします。', '', 'ue no mono ni kakunin itashimasu.'], 'To a customer, your boss is <b>上の者</b>, with a humble verb.']] } },
      { at: ['# 5 Close warmly', '貴重なご意見をありがとうございます'], head: ['感謝で締める', 'かんしゃでしめる', 'kansha de shimeru', 'closing with thanks'],
        say: 'Close by <b>thanking</b> him for telling you, and with a promise to do better. A heard customer often stays a customer.',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['貴重なご意見をありがとうございます。今後このようなことがないよう努めてまいります。', '', 'kichō na go-iken o arigatō gozaimasu. kongo kono yō na koto ga nai yō tsutomete mairimasu.', 'Thank you for telling us. We will work to make sure this does not happen again.']],
          [1, ['わかりました。じゃあ、連絡を待っています。', '', 'wakarimashita. jā, renraku o matte imasu.', 'All right. I will wait for your call.']]] } },
      { at: ['- Listen, apologise, confirm, fix, escalate honestly'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5400,
        say: 'Try it: complete the key lines of the call.',
        v: 'gap', d: { items: [
          ['ご不便をおかけし、', '申し訳', 'ございません。', 'ごふべんをおかけし、＿＿ございません。', 'go-fuben o okake shi, ___ gozaimasen.', 'I am sorry for the trouble.'],
          ['ご注文番号を', 'お伺い', 'してもよろしいでしょうか。', 'ごちゅうもんばんごうを＿＿してもよろしいでしょうか。', 'go-chūmon bangō o ___ shite mo yoroshii deshō ka.', 'May I ask your order number?'],
          ['', '上の者', 'に確認し、折り返しご連絡いたします。', '＿＿にかくにんし、おりかえしごれんらくいたします。', '___ ni kakunin shi, orikaeshi go-renraku itashimasu.', 'I will check with my manager and call you back.']] } }
    ]
  }));
  /* the dialogue repeats the order data: check it did not drift */
  if ([ORDER_NO, String(SIZE_ORDERED), String(SIZE_SENT)].some(function (v) { return S[2].code.indexOf(v) < 0; })) fail('kdd-angry-customer', 'order data drifted');

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kdd-first-visit': {
      facts: [['お約束をいただいております', 'We have an appointment (humble)'], ['頂戴いたします', 'Said when you receive a business card'],
        ['弊社部長の森でございます', 'Introducing your own boss to a client'], ['上座 / 下座', 'Seat of honour far from the door / seats near the door']],
      pitfalls: ['Introducing your boss as 森部長 with sonkeigo.', 'Putting a received card straight into your pocket.', 'Sitting down before the host shows you a seat.'],
      uses: ['First sales visits.', 'Project kick-off meetings at a client.', 'Hosting visitors in your own office (you take the 下座).'],
      interview: [{ q: 'How do you introduce your department head, Mr Mori, to a client?', a: 'こちらは弊社部長の森でございます. Title before the name, no さん, and でございます, because he is on your side.' }]
    },
    'kdd-late-delivery': {
      facts: [['【お詫び】', 'Subject tag for an apology email'], ['ご迷惑をおかけし', 'Names the trouble you caused'],
        ['再発防止', 'Prevention of recurrence: the concrete change'], ['おっしゃるとおりです', 'You are quite right: accept the point first']],
      pitfalls: ['Emailing first and calling only if they complain.', 'A promise to “be careful” instead of a change.', 'Talking about the system as if it were someone else’s.'],
      uses: ['Logistics and supply delays.', 'Service outages at an IT vendor.', 'Wrong or missing items in a B2B order.'],
      interview: [{ q: 'A shipment to a Japanese client is late because of your error. What do you do first?', a: 'Phone the client before they find out: apologise, give the cause as a fact, the fix with a time, then send a 【お詫び】 email the same day with a concrete prevention step.' }]
    },
    'kdd-angry-customer': {
      facts: [['さようでございますか', 'Formal “I see”: shows you are listening'], ['着払い', 'Shipping paid by the receiver; the shop pays for a return'],
        ['一存では決めかねます', 'I cannot decide that on my own'], ['上の者', 'Humble way to refer to your superior to a customer']],
      pitfalls: ['Explaining or defending before acknowledging.', 'Promising compensation you cannot approve.', 'Saying わかりません with no next step.'],
      uses: ['Customer support desks and call centres.', 'E-commerce returns.', 'Any front-line role in Japan.'],
      interview: [{ q: 'A customer demands compensation you are not allowed to give. What do you say?', a: 'Acknowledge, then be honest and give a plan: お気持ちはごもっともです。私の一存では決めかねますので、上の者に確認し、本日中に折り返しご連絡いたします。' }]
    }
  });
})();
