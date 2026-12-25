/* Japanese Conversation Scenes track: Real-world lessons (level 'pro'): hosting a client dinner, a business
 * trip (shinkansen + hotel), and working the register as shop staff. Uses window.TCONV from core.js.
 * Japanese is shown with a Hepburn romaji reading and an English meaning. Every sentence is original.
 * Prices, fares and company rules are example figures; people, companies, shops and hotels are fictional.
 * CSS: core.css (shared) + realworld.css (every class and id starts with tconversati-). */
(function () {
  'use strict';
  var T = window.TCONV;
  if (!T) throw new Error('conversation-scenes realworld: core.js must load first');
  var lesson = T.lesson, fail = T.fail, yen = T.yen;
  var S = [];

  /* ======================= 1. Hosting a client dinner ======================= */
  var CD_N = 4, CD_COURSE = 6000, CD_DRINK = 2000, CD_HEAD = CD_COURSE + CD_DRINK, CD_TOTAL = CD_N * CD_HEAD, CD_LIMIT = 10000;
  if (CD_TOTAL !== 32000 || CD_HEAD > CD_LIMIT) fail('cs-client-dinner', 'budget drifted: ' + CD_TOTAL);
  var cdCode = [
    '# Hosting a client dinner · 会食',
    'Fictional case: Hoshizora Tech hosts Aoba Foods',
    'Budget (example rule): up to 10,000 yen a head',
    '',
    '# Booking',
    '個室 = private room · 飲み放題 = all-you-can-drink',
    '接待で使いたいんですが = it’s for a client dinner',
    '',
    '# Seating',
    '上座 = seat of honour, farthest from the door',
    '下座 = host’s seat, nearest the door',
    '',
    '# At the table',
    'とりあえずビールでいいですか = beer to start?',
    '乾杯 = cheers · お疲れさまです',
    '',
    '# Paying discreetly',
    'Pay before the end, away from the table',
    '領収書 made out to your company',
    '',
    '# Next morning',
    '昨日はありがとうございました = thanks for yesterday'
  ];
  S.push(lesson({
    level: 'pro', key: 'p1', id: 'cs-client-dinner', title: 'Hosting a Client Dinner', pillar: 'Work', file: 'cs-client-dinner.md',
    tag: 'Book a <b>private room</b> within budget, seat the guests by rank, start the drinks, pay <b>discreetly</b>, and follow up the next morning.',
    moral: 'Guests sit far from the door, the bill is settled out of sight, thanks come the next morning',
    code: cdCode,
    cast: [['Sam', 'host', 'blue'], ['Staff', 'restaurant', 'green', 1], ['Ms Aoki', 'client', 'purple', 1, 1], ['Mr Kato', 'manager', 'amber', 1, 0]],
    steps: [
      { at: ['# Hosting a client dinner · 会食', 'Fictional case: Hoshizora Tech hosts Aoba Foods', 'Budget (example rule): up to 10,000 yen a head'], head: ['会食の準備', 'kaishoku no junbi', 'planning the dinner'],
        say: 'Sam’s manager asks him to host two people from a client, Aoba Foods. Company rules (example) allow <b>10,000円</b> a head. Four diners in all.',
        v: 'cards', d: { cols: 3, items: [
          { h: 'who · 4名', t: 'blue', big: '2 + 2', s: ['先方が2名、こちらが2名です。', 'senpō ga nimei, kochira ga nimei desu.', 'Two from the client, two from us.'] },
          { h: 'budget · 予算', t: 'amber', big: yen(CD_LIMIT), s: ['一人1万円までです。', 'hitori ichiman-en made desu.', 'Up to 10,000 yen a person.'] },
          { h: 'room · 個室', t: 'purple', big: '個室', s: ['個室があるお店がいいです。', 'koshitsu ga aru omise ga ii desu.', 'A place with a private room is best.'] }],
          note: '先方 (senpō) = the other company, a word used constantly at work.' } },
      { at: ['# Booking', '個室 = private room · 飲み放題 = all-you-can-drink', '接待で使いたいんですが = it’s for a client dinner'], head: ['予約する', 'yoyaku suru', 'booking'],
        say: 'Tell the restaurant it is a <b>client dinner</b> (接待): they will suggest a quiet room and a suitable course.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['来週の木曜日、接待で使いたいんですが、個室はありますか。', 'raishū no mokuyōbi, settai de tsukaitai n desu ga, koshitsu wa arimasu ka.', 'Next Thursday is a client dinner; do you have a private room?']],
          [1, ['はい、4名様の個室がございます。', 'hai, yonmei-sama no koshitsu ga gozaimasu.', 'Yes, we have a private room for four.']],
          [0, ['6,000円のコースに、飲み放題をつけてください。', 'rokusen-en no kōsu ni, nomihōdai o tsukete kudasai.', 'The 6,000-yen course, with all-you-can-drink, please.']],
          [1, ['かしこまりました。', 'kashikomarimashita.', 'Certainly.'], 'hap']] } },
      { at: ['Budget (example rule): up to 10,000 yen a head', '個室 = private room · 飲み放題 = all-you-can-drink'], head: ['予算の確認', 'yosan no kakunin', 'checking the budget'],
        say: 'Course 6,000円 + drinks 2,000円 = <b>8,000円</b> a head, under the 10,000円 limit. Four people: <b>32,000円</b>.',
        v: 'bill', d: { title: '会食の見積もり (example)',
          rows: [['コース 6,000円 × ' + CD_N, CD_N * CD_COURSE], ['飲み放題 2,000円 × ' + CD_N, CD_N * CD_DRINK], ['一人あたり', CD_HEAD, 'green']], total: ['合計（税込）', CD_TOTAL],
          side: { h: 'report to your manager', t: 'amber', s: ['一人8,000円で、予算内です。', 'hitori hassen-en de, yosan-nai desu.', 'It’s 8,000 yen a head, within budget.'],
            chips: ['予算内 = within budget', '一人あたり = per person'] } } },
      { at: ['# Seating', '上座 = seat of honour, farthest from the door', '下座 = host’s seat, nearest the door'], head: ['席次', 'sekiji', 'seating order'],
        say: 'Guests take the <b>上座</b>, the seats farthest from the door; hosts sit nearest the door (<b>下座</b>), where they can call staff and order.',
        v: 'board', d: { title: '個室の席（奥 → 入口）',
          lines: [[['① 青木様', 'top'], '　', ['② 先方の方', 'top']], ['── テーブル ──'], [['③ 加藤（部長）', 'mgr'], '　', ['④ サム', 'low']], [['▼ 入口', 'door']]],
          keys: { top: ['上座 kamiza', 'purple', 'guests: far from the door'], mgr: ['上司 jōshi', 'amber', 'your manager faces the main guest'],
            low: ['下座 shimoza', 'blue', 'the most junior host, nearest the door'], door: ['入口 iriguchi', 'gray', 'the door: rank goes down toward it'] },
          on: ['top', 'mgr', 'low', 'door'] } },
      { at: ['# At the table', 'とりあえずビールでいいですか = beer to start?', '乾杯 = cheers · お疲れさまです'], head: ['乾杯', 'kanpai', 'the toast'],
        say: 'Offer the guests a drink choice first, and wait to drink until the <b>乾杯</b>. Often the senior host gives a short toast.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['お飲み物はいかがなさいますか。', 'o-nomimono wa ikaga nasaimasu ka.', 'What would you like to drink?']],
          [2, ['じゃあ、ビールをお願いします。', 'jā, bīru o onegai shimasu.', 'Beer, then, please.']],
          [3, ['本日はありがとうございます。では、乾杯！', 'honjitsu wa arigatō gozaimasu. dewa, kanpai!', 'Thank you for coming today. Cheers!'], 'hap'],
          [2, ['乾杯！', 'kanpai!', 'Cheers!'], 'hap']] } },
      { at: ['Pay before the end, away from the table', '領収書 made out to your company'], head: ['会計はこっそり', 'kaikei wa kossori', 'paying discreetly'],
        say: 'Near the end, slip out and pay at the register, so the bill never appears at the table. Ask for a <b>領収書</b> in the company’s name.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['すみません、先にお会計をお願いできますか。', 'sumimasen, saki ni o-kaikei o onegai dekimasu ka.', 'Excuse me, could I settle the bill now?']],
          [1, ['はい、' + yen(CD_TOTAL) + 'でございます。', 'hai, sanman nisen-en de gozaimasu.', 'Yes, that comes to 32,000 yen.']],
          [0, ['領収書を「株式会社ホシゾラテック」でお願いします。', 'ryōshūsho o “kabushiki-gaisha Hoshizora Tekku” de onegai shimasu.', 'A receipt to Hoshizora Tech Co., Ltd., please.']],
          [1, ['かしこまりました。', 'kashikomarimashita.', 'Certainly.']]] } },
      { at: ['# Next morning', '昨日はありがとうございました = thanks for yesterday'], head: ['翌朝のお礼', 'yokuasa no orei', 'thanks the next morning'],
        say: 'The dinner is not over until the <b>next morning</b>: a short thank-you email or call. The client usually thanks you back.',
        v: 'flow', d: { from: ['昨日', 'kinō', 'yesterday'], via: ['+ は + お礼', 'wa + thanks'], to: ['昨日はありがとうございました。', 'kinō wa arigatō gozaimashita.', 'Thank you for yesterday.'], t: 'green',
          chips: ['楽しい時間でした', '今後ともよろしくお願いいたします'] } },
      { at: ['上座 = seat of honour, farthest from the door', 'Pay before the end, away from the table', 'とりあえずビールでいいですか = beer to start?'], head: ['よくある間違い', 'yoku aru machigai', 'common slips'], wait: 5600,
        say: 'Three slips that clients notice even when they are too polite to say so.',
        v: 'pairs', d: { items: [
          [['青木様、こちらへどうぞ。（入口の席）', 'Aoki-sama, kochira e dōzo. (iriguchi no seki)', '(guest seated by the door)'], ['青木様、どうぞ奥へ。', 'Aoki-sama, dōzo oku e.', 'Ms Aoki, please take the inner seat.'], 'Guide the guest to <b>奥</b>, the inner side, far from the door.'],
          [['お会計、割り勘で。', 'o-kaikei, warikan de.', '(splitting the bill with a client)'], ['先にお会計をお願いできますか。', 'saki ni o-kaikei o onegai dekimasu ka.', 'Could I settle the bill now?'], 'At a dinner you host, the host pays, out of sight.'],
          [['（先に飲み始める）', '(saki ni nomihajimeru)', '(drinking before the toast)'], ['では、乾杯！', 'dewa, kanpai!', 'Well then, cheers!'], 'Wait for the <b>乾杯</b> before your first sip.']] } }
    ]
  }));

  /* ======================= 2. A business trip ======================= */
  var BT_FARE = 13500, BT_HOTEL = 9800, BT_ITEMS = [['新幹線 往路 (example)', BT_FARE], ['新幹線 復路 (example)', BT_FARE], ['ホテル 1泊 (example)', BT_HOTEL]];
  var BT_TOTAL = BT_ITEMS.reduce(function (s, x) { return s + x[1]; }, 0);
  if (BT_TOTAL !== 36800) fail('cs-business-trip', 'trip total drifted: ' + BT_TOTAL);
  var btCode = [
    '# A business trip · 出張',
    'Fictional case: a client visit in Osaka, one night',
    '',
    '# Buying a shinkansen ticket',
    '指定席 = reserved seat · 自由席 = unreserved',
    'グリーン車 = first-class car',
    '窓側 / 通路側 = window / aisle',
    '新大阪まで、指定席を一枚お願いします',
    '',
    '# Hotel check-in',
    '予約しているリーです = I have a booking; Lee',
    'チェックアウトは何時ですか = check-out time?',
    '荷物を預かってもらえますか = keep my bags?',
    '',
    '# Expenses (example fares)',
    '往復 = round trip · 精算 = expense claim',
    'Keep every receipt for the claim'
  ];
  S.push(lesson({
    level: 'pro', key: 'p2', id: 'cs-business-trip', title: 'A Business Trip: Shinkansen and Hotel', pillar: 'Work', file: 'cs-business-trip.md',
    tag: 'Buy a <b>reserved shinkansen seat</b>, choose window or aisle, check in at the <b>hotel</b>, leave your bags, and file the <b>expense claim</b>.',
    moral: 'Ticket: where + seat type + how many. Hotel: 予約している〜です. Claim: keep every receipt',
    code: btCode,
    cast: [['Sam', 'traveller', 'blue'], ['Ticket office', 'station', 'purple', 1], ['Front desk', 'hotel', 'green', 1]],
    steps: [
      { at: ['# A business trip · 出張', 'Fictional case: a client visit in Osaka, one night'], head: ['出張の流れ', 'shutchō no nagare', 'the trip'],
        say: 'Sam goes from Tokyo to a client in Osaka for one night. Five stages, and Japanese is needed at almost every one.',
        v: 'path', d: { who: 0, on: 0, items: [['切符', 'kippu', 'ticket', 'purple'], ['新幹線', 'shinkansen', 'the train', 'blue'], ['ホテル', 'hoteru', 'hotel', 'green'],
          ['客先', 'kyakusaki', 'client visit', 'amber'], ['精算', 'seisan', 'expense claim', 'gray']],
          s: ['来週、大阪に出張します。', 'raishū, Ōsaka ni shutchō shimasu.', 'I’m going on a business trip to Osaka next week.'] } },
      { at: ['# Buying a shinkansen ticket', '指定席 = reserved seat · 自由席 = unreserved', 'グリーン車 = first-class car'], head: ['席の種類', 'seki no shurui', 'seat types'],
        say: 'A <b>指定席</b> guarantees a seat; <b>自由席</b> is cheaper but you may stand at busy times; <b>グリーン車</b> is first class and costs more.',
        v: 'rows', d: { cols: ['seat', 'meaning', 'good for'], ct: ['purple', 'blue', 'gray'], w: '200px 1fr 230px', rows: [
          [['指定席', 'shiteiseki'], 'reserved seat', 'business trips: a sure seat'],
          [['自由席', 'jiyūseki'], 'unreserved, first come', 'off-peak, flexible plans'],
          [['グリーン車', 'gurīnsha'], 'first-class car', 'if company rules allow']],
          note: 'Many companies set which seat class staff may book: check your travel rules.' } },
      { at: ['窓側 / 通路側 = window / aisle', '新大阪まで、指定席を一枚お願いします'], head: ['切符を買う', 'kippu o kau', 'buying the ticket'],
        say: 'At the ticket office: <b>where まで</b> + <b>seat type</b> + <b>how many</b>. Then choose <b>窓側</b> (window) or <b>通路側</b> (aisle).',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['新大阪まで、9時台の指定席を一枚お願いします。', 'Shin-Ōsaka made, kuji-dai no shiteiseki o ichimai onegai shimasu.', 'One reserved seat to Shin-Osaka, around 9:00, please.']],
          [1, ['9時30分発がございます。窓側と通路側、どちらがよろしいですか。', 'kuji sanjuppun hatsu ga gozaimasu. madogawa to tsūrogawa, dochira ga yoroshii desu ka.', 'There’s one at 9:30. Window or aisle?']],
          [0, ['通路側でお願いします。', 'tsūrogawa de onegai shimasu.', 'Aisle, please.']],
          [1, ['7号車の12番C席です。', 'nanagōsha no jūniban shī-seki desu.', 'Car 7, seat 12C.']]] } },
      { at: ['指定席 = reserved seat · 自由席 = unreserved', '窓側 / 通路側 = window / aisle'], head: ['切符を読む', 'kippu o yomu', 'reading the ticket'],
        say: 'A reserved ticket shows the <b>train</b>, the <b>car number</b> (号車) and the <b>seat</b> (番 + letter). Platforms mark where each car stops.',
        v: 'board', d: { title: '新幹線 指定券 (example)',
          lines: [['東京 → 新大阪'], [['9:30発', 'time'], ' · ', ['7号車', 'car']], [['12番C席', 'st'], '（通路側）'], ['指定席']],
          keys: { time: ['〜発 -hatsu', 'blue', 'departs at 9:30'], car: ['号車 gōsha', 'purple', 'car 7: find the 7 sign on the platform'],
            st: ['番 + 席', 'green', 'row 12, seat C'] },
          on: ['time', 'car', 'st'] } },
      { at: ['# Hotel check-in', '予約しているリーです = I have a booking; Lee'], head: ['チェックイン', 'chekkuin', 'checking in'],
        say: 'At the desk: <b>予約している〜です</b>. Staff usually ask you to fill in a card and may ask for ID.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['チェックインをお願いします。予約しているリーです。', 'chekkuin o onegai shimasu. yoyaku shite iru Rī desu.', 'I’d like to check in. I have a booking under Lee.']],
          [2, ['リー様、1泊でご予約いただいております。', 'Rī-sama, ippaku de go-yoyaku itadaite orimasu.', 'Mr Lee, we have you for one night.']],
          [2, ['こちらにご記入をお願いいたします。', 'kochira ni go-kinyū o onegai itashimasu.', 'Please fill this in.']],
          [0, ['はい。', 'hai.', 'Sure.']]] } },
      { at: ['チェックアウトは何時ですか = check-out time?', '荷物を預かってもらえますか = keep my bags?'], head: ['ホテルで聞くこと', 'hoteru de kiku koto', 'questions at the hotel'],
        say: 'Three questions cover most stays. <b>〜てもらえますか</b> asks someone to do something for you: 荷物を預かってもらえますか.',
        v: 'rows', d: { cols: ['you want', 'ask', 'meaning'], ct: ['gray', 'blue', 'green'], w: '140px 1fr 220px', rows: [
          ['check-out', ['チェックアウトは何時ですか。', 'chekkuauto wa nanji desu ka.'], 'what time is check-out?'],
          ['breakfast', ['朝食は何時からですか。', 'chōshoku wa nanji kara desu ka.'], 'from what time is breakfast?'],
          ['bags', ['荷物を預かってもらえますか。', 'nimotsu o azukatte moraemasu ka.'], 'could you keep my bags?'],
          ['receipt', ['領収書を会社名でお願いします。', 'ryōshūsho o kaishamei de onegai shimasu.'], 'receipt in the company name']] } },
      { at: ['# Expenses (example fares)', '往復 = round trip · 精算 = expense claim', 'Keep every receipt for the claim'], head: ['出張精算', 'shutchō seisan', 'the expense claim'],
        say: 'Back at work, file the claim (<b>精算</b>). Round-trip fares + one hotel night = <b>36,800円</b> in this example. Fares change, so use the real receipts.',
        v: 'bill', d: { title: '出張精算書 (example)',
          rows: BT_ITEMS, total: ['合計', BT_TOTAL],
          side: { h: 'telling accounting', t: 'amber', s: ['出張の精算をお願いします。', 'shutchō no seisan o onegai shimasu.', 'I’d like to submit my trip expenses.'],
            chips: ['往復 = round trip', '領収書 = receipts', '精算 = claim'] } } },
      { at: ['新大阪まで、指定席を一枚お願いします', '予約しているリーです = I have a booking; Lee', '荷物を預かってもらえますか = keep my bags?'], head: ['よくある間違い', 'yoku aru machigai', 'common slips'], wait: 5600,
        say: 'Three slips that slow you down at a ticket office or front desk.',
        v: 'pairs', d: { items: [
          [['大阪、一枚。', 'Ōsaka, ichimai.', '(which station? which seat?)'], ['新大阪まで、指定席を一枚お願いします。', 'Shin-Ōsaka made, shiteiseki o ichimai onegai shimasu.', 'One reserved seat to Shin-Osaka.'], 'The shinkansen stops at <b>新大阪</b>, not 大阪: name the station and the seat type.'],
          [['予約します。', 'yoyaku shimasu.', 'I will book.'], ['予約しているリーです。', 'yoyaku shite iru Rī desu.', 'I have a booking: Lee.'], '<b>予約している</b> = already booked; 予約します means you are booking now.'],
          [['荷物、置いて。', 'nimotsu, oite.', '(an order)'], ['荷物を預かってもらえますか。', 'nimotsu o azukatte moraemasu ka.', 'Could you keep my bags?'], '<b>〜てもらえますか</b> turns it into a polite request.']] } },
      { at: ['新大阪まで、指定席を一枚お願いします', 'チェックアウトは何時ですか = check-out time?', '往復 = round trip · 精算 = expense claim'], head: ['やってみよう', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Try it: fill each gap, then check as the answer drops in.',
        v: 'gap', d: { items: [
          ['新大阪まで、', '指定席', 'を一枚お願いします。', 'Shin-Ōsaka made, ___ o ichimai onegai shimasu.', 'One reserved seat to Shin-Osaka, please.'],
          ['', 'チェックアウト', 'は何時ですか。', '___ wa nanji desu ka.', 'What time is check-out?'],
          ['出張の', '精算', 'をお願いします。', 'shutchō no ___ o onegai shimasu.', 'I’d like to submit my trip expenses.']] } }
    ]
  }));

  /* ======================= 3. Working the register as staff ======================= */
  var SF_TOTAL = 1280, SF_PAID = 2000, SF_CHANGE = SF_PAID - SF_TOTAL;
  if (SF_CHANGE !== 720) fail('cs-shop-staff', 'change drifted: ' + SF_CHANGE);
  var sfCode = [
    '# On the other side of the counter',
    'Fictional case: Sam works weekends at a café',
    '',
    '# The register script',
    'いらっしゃいませ = welcome',
    'お待たせいたしました = sorry to keep you waiting',
    '〇〇円でございます = that is ~ yen',
    '〇〇円お預かりします = I take ~ yen from you',
    '〇〇円のお返しです = here is your change',
    'ありがとうございました = thank you',
    '',
    '# “Part-time job keigo” to avoid',
    '〜になります → 〜でございます',
    '〜からお預かりします → 〜お預かりします',
    'よろしかったでしょうか → よろしいでしょうか',
    '',
    '# When you cannot answer',
    '少々お待ちください。確認いたします',
    '申し訳ございません = I am very sorry'
  ];
  S.push(lesson({
    level: 'pro', key: 'p3', id: 'cs-shop-staff', title: 'Working the Register as Staff', pillar: 'Work', file: 'cs-shop-staff.md',
    tag: 'Switch sides: run the <b>register script</b> at a part-time job, give change correctly, avoid “part-time job keigo”, and handle a question you cannot answer.',
    moral: 'Total → お預かりします → お返しです → ありがとうございました; unsure? 確認いたします',
    code: sfCode,
    cast: [['Customer', 'café', 'gray', 0, 0], ['Sam', 'staff', 'blue', 1, 1], ['Manager', 'café', 'amber', 1, 0]],
    steps: [
      { at: ['# On the other side of the counter', 'Fictional case: Sam works weekends at a café', '# The register script'], head: ['レジの流れ', 'reji no nagare', 'the register script'],
        say: 'Now Sam is the one in uniform. Café registers follow a set <b>script</b>: learn its five lines and every customer is the same pattern.',
        v: 'path', d: { who: 1, on: 0, items: [['挨拶', 'aisatsu', 'greet', 'blue'], ['金額', 'kingaku', 'say the total', 'purple'], ['お預かり', 'o-azukari', 'take the money', 'amber'],
          ['お返し', 'o-kaeshi', 'give change', 'green'], ['お礼', 'orei', 'thank', 'gray']],
          s: ['いらっしゃいませ。ご注文はお決まりですか。', 'irasshaimase. go-chūmon wa o-kimari desu ka.', 'Welcome. Are you ready to order?'] } },
      { at: ['〇〇円でございます = that is ~ yen', '〇〇円お預かりします = I take ~ yen from you', '〇〇円のお返しです = here is your change'], head: ['お会計', 'o-kaikei', 'taking payment'],
        say: 'Say the total, then name the money you <b>receive</b> (お預かりします) and the <b>change</b> you hand back (お返しです). Saying each amount aloud prevents disputes.',
        v: 'talk', d: { fresh: 4, lines: [
          [1, ['お会計、' + yen(SF_TOTAL) + 'でございます。', 'o-kaikei, sen nihyaku hachijū-en de gozaimasu.', 'Your total is 1,280 yen.']],
          [0, ['じゃあ、これで。', 'jā, kore de.', 'Here you go.']],
          [1, [yen(SF_PAID) + 'お預かりします。', 'nisen-en o-azukari shimasu.', 'Out of 2,000 yen.']],
          [1, [yen(SF_CHANGE) + 'のお返しです。ありがとうございました。', 'nanahyaku nijū-en no o-kaeshi desu. arigatō gozaimashita.', 'Here is 720 yen change. Thank you.'], 'hap']] } },
      { at: ['〇〇円お預かりします = I take ~ yen from you', '〇〇円のお返しです = here is your change'], head: ['おつりの計算', 'otsuri no keisan', 'working out change'],
        say: 'Change = paid − total: 2,000円 − 1,280円 = <b>720円</b>. Hand back notes first, then coins and the receipt.',
        v: 'bill', d: { title: 'レジ · カフェ こもれび',
          rows: [['カフェラテ', 580], ['サンドイッチ', 700], ['合計', SF_TOTAL, 'blue'], ['お預かり', SF_PAID, 'gray']], total: ['おつり', SF_CHANGE],
          side: { h: 'say it as you hand it over', t: 'green', s: [yen(SF_CHANGE) + 'のお返しです。', 'nanahyaku nijū-en no o-kaeshi desu.', 'Here is 720 yen change.'],
            chips: ['おつり = change', 'レシート = receipt'] } } },
      { at: ['# “Part-time job keigo” to avoid', '〜になります → 〜でございます', '〜からお預かりします → 〜お預かりします', 'よろしかったでしょうか → よろしいでしょうか'], head: ['バイト敬語', 'baito keigo', '“part-time job keigo”'],
        say: 'Some phrases are common at registers but often criticised as odd Japanese. Customers rarely complain, but training manuals usually prefer the standard forms.',
        v: 'pairs', d: { items: [
          [['1,280円になります。', 'sen nihyaku hachijū-en ni narimasu.', '(“becomes” 1,280 yen)'], ['1,280円でございます。', 'sen nihyaku hachijū-en de gozaimasu.', 'That is 1,280 yen.'], 'Nothing is <b>becoming</b> anything: use でございます (or です).'],
          [['2,000円からお預かりします。', 'nisen-en kara o-azukari shimasu.', '(from 2,000 yen…)'], ['2,000円お預かりします。', 'nisen-en o-azukari shimasu.', 'I take 2,000 yen.'], 'Drop the extra <b>から</b>.'],
          [['ご注文は以上でよろしかったでしょうか。', 'go-chūmon wa ijō de yoroshikatta deshō ka.', '(past tense for a present question)'], ['ご注文は以上でよろしいでしょうか。', 'go-chūmon wa ijō de yoroshii deshō ka.', 'Will that be all?'], 'The order is <b>now</b>: use the present よろしい.']] } },
      { at: ['お待たせいたしました = sorry to keep you waiting', 'ありがとうございました = thank you'], head: ['決まり文句', 'kimarimonku', 'set phrases'],
        say: 'A few more lines you will say a hundred times a day. Each fits one moment in the flow.',
        v: 'rows', d: { cols: ['moment', 'say', 'meaning'], ct: ['gray', 'blue', 'green'], w: '150px 1fr 230px', rows: [
          ['the order is ready', ['お待たせいたしました。', 'o-matase itashimashita.'], 'sorry to keep you waiting'],
          ['eat in or take away', ['店内でお召し上がりですか。', 'tennai de o-meshiagari desu ka.'], 'will you eat here?'],
          ['handing it over', ['こちら、カフェラテです。', 'kochira, kafe rate desu.'], 'here is your caffè latte'],
          ['as they leave', ['またお越しくださいませ。', 'mata o-koshi kudasaimase.'], 'please come again']],
          note: 'Eat in or take away matters: the consumption tax is 10% to eat in and 8% to take away.' } },
      { at: ['# When you cannot answer', '少々お待ちください。確認いたします'], head: ['わからないとき', 'wakaranai toki', 'when you do not know'],
        say: 'A customer asks something you do not know. Never guess: say <b>確認いたします</b>, ask your manager, and come back with the answer.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['このケーキ、卵は入っていますか。', 'kono kēki, tamago wa haitte imasu ka.', 'Does this cake have egg in it?']],
          [1, ['少々お待ちください。確認いたします。', 'shōshō o-machi kudasai. kakunin itashimasu.', 'One moment, please. I’ll check.']],
          [2, ['入っていますよ。表示を見せてあげて。', 'haitte imasu yo. hyōji o misete agete.', 'It does. Show them the label.']],
          [1, ['お待たせいたしました。卵が入っております。', 'o-matase itashimashita. tamago ga haitte orimasu.', 'Sorry to keep you waiting. It does contain egg.']]] } },
      { at: ['申し訳ございません = I am very sorry', '少々お待ちください。確認いたします'], head: ['謝る', 'ayamaru', 'apologising'],
        say: 'When something goes wrong, apologise first with <b>申し訳ございません</b>, then fix it. Use <b>すぐに</b> (right away) to show action.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['すみません、これ、注文と違うんですが。', 'sumimasen, kore, chūmon to chigau n desu ga.', 'Excuse me, this isn’t what I ordered.'], 'sad'],
          [1, ['大変申し訳ございません。', 'taihen mōshiwake gozaimasen.', 'I’m very sorry.']],
          [1, ['すぐにお作り直しいたします。', 'sugu ni o-tsukurinaoshi itashimasu.', 'I’ll make it again right away.']],
          [0, ['ありがとうございます。', 'arigatō gozaimasu.', 'Thank you.'], 'hap']] } },
      { at: ['〇〇円でございます = that is ~ yen', '〇〇円お預かりします = I take ~ yen from you', '少々お待ちください。確認いたします'], head: ['やってみよう', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Try it: fill each gap with the standard staff phrase, then check as the answer drops in.',
        v: 'gap', d: { items: [
          ['お会計、1,280円', 'でございます', '。', 'o-kaikei, sen nihyaku hachijū-en ___.', 'Your total is 1,280 yen.'],
          ['2,000円', 'お預かり', 'します。', 'nisen-en ___ shimasu.', 'I take 2,000 yen.'],
          ['少々お待ちください。', '確認', 'いたします。', 'shōshō o-machi kudasai. ___ itashimasu.', 'One moment, please. I’ll check.']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cs-client-dinner': {
      facts: [['会食 / 接待', 'Business meal / entertaining a client'], ['上座 / 下座', 'Seat of honour far from the door / host seat near the door'],
        ['個室', 'Private room, usual for client dinners'], ['先方', 'The other company, the client side']],
      pitfalls: ['Letting the bill arrive at the table: settle it quietly before the end.', 'Seating the guest by the door.',
        'Forgetting the next-morning thank-you, which clients often expect.'],
      uses: ['Client dinners after a deal or a project kickoff.', 'Team dinners where you book and handle the bill.'],
      interview: [{ q: 'Where should the main guest sit?', a: 'At the 上座, the seat farthest from the door; the most junior host sits nearest the door.' }]
    },
    'cs-business-trip': {
      facts: [['指定席 / 自由席', 'Reserved / unreserved seats'], ['号車 / 番 + letter', 'Car number / row + seat letter on the ticket'],
        ['予約している〜です', 'How you announce your booking'], ['精算', 'Expense claim after the trip']],
      pitfalls: ['Asking for 大阪 when the shinkansen stops at 新大阪.', 'Losing receipts: most expense claims need them.',
        'Booking a seat class the company does not allow.'],
      uses: ['Client visits, conferences and site visits in other cities.', 'Hotel check-in and leaving bags before a meeting.'],
      interview: [{ q: 'How do you ask the hotel to keep your bags?', a: '荷物を預かってもらえますか. 〜てもらえますか makes it a polite request.' }]
    },
    'cs-shop-staff': {
      facts: [['お預かりします', 'Said when you take the customer’s money'], ['〜のお返しです', 'Said when you hand back the change'],
        ['バイト敬語', '“Part-time job keigo”: common register phrases often criticised as non-standard'], ['確認いたします', 'I will check: the safe answer when you do not know']],
      pitfalls: ['Guessing about allergens: always check the label or ask a manager.', 'Handing change without saying the amount.',
        'Using になります for a price; でございます or です is standard.'],
      uses: ['Part-time jobs in cafés, convenience stores and shops.', 'Any customer-facing role where you take payment.'],
      interview: [{ q: 'A customer asks something you do not know. What do you do?', a: '少々お待ちください。確認いたします — then check with a manager and return with the answer.' }]
    }
  });
})();
