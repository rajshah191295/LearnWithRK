/* Japanese Conversation Scenes track: Advanced lessons (level 'adv'): booking by phone, renting a flat,
 * emergencies and lost property. Uses the stage engine window.TCONV from core.js (loaded first).
 * Japanese is shown with a Hepburn romaji reading and an English meaning. Every sentence is original.
 * Money and emergency lines are general education: prices are example prices, and rules change, so learners
 * are told to check the official source. People, shops, agencies and figures are fictional.
 * CSS: core.css (shared) + advanced.css (every class and id starts with tconversati-). */
(function () {
  'use strict';
  var T = window.TCONV;
  if (!T) throw new Error('conversation-scenes advanced: core.js must load first');
  var lesson = T.lesson, fail = T.fail, yen = T.yen;
  var S = [];

  /* ======================= 1. Booking a table by phone ======================= */
  var PB_PEOPLE = 4, PB_COURSE = 5000, PB_TOTAL = PB_PEOPLE * PB_COURSE, PB_CANCEL = 0.5, PB_FEE = PB_TOTAL * PB_CANCEL;
  if (PB_TOTAL !== 20000 || PB_FEE !== 10000) fail('cs-phone-booking', 'numbers drifted');
  var pbCode = [
    '# Booking by phone · 電話で予約',
    'Shop: はい、〇〇でございます = hello, this is ~',
    'You: 予約をお願いしたいんですが = I’d like to book',
    '',
    '# The three facts: day · time · people',
    '金曜日の7時から4名でお願いします',
    '',
    '# When it is full',
    'あいにく満席でございます = sorry, we are full',
    '8時でしたらご用意できます = we can do 8:00',
    '',
    '# Name and number',
    'お名前をカタカナでお願いします',
    '090-1234-5678 = zero kyū zero no …',
    '',
    '# Extras',
    'コース = set course · アレルギー = allergy',
    'キャンセル料 = cancellation fee',
    '',
    '# Close',
    '復唱いたします = let me repeat that back',
    'よろしくお願いします = thank you (closing)'
  ];
  S.push(lesson({
    level: 'adv', key: 'a1', id: 'cs-phone-booking', title: 'Booking a Table by Phone', pillar: 'Phone', file: 'cs-phone-booking.md',
    tag: 'No menu to point at, no gestures: book by <b>phone</b> with day, time and people, handle “we are full”, spell your name and confirm the details.',
    moral: 'Give day · time · people in one sentence, then listen for the repeat-back (復唱)',
    code: pbCode,
    cast: [['Sam', 'caller', 'blue'], ['Shop', 'restaurant', 'green', 1]],
    steps: [
      { at: ['# Booking by phone · 電話で予約', 'Shop: はい、〇〇でございます = hello, this is ~', 'You: 予約をお願いしたいんですが = I’d like to book'], head: ['電話をかける', 'denwa o kakeru', 'making the call'],
        say: 'Shops answer with their name + <b>でございます</b>. Start with <b>予約をお願いしたいんですが</b>: the soft んですが lets them lead.',
        v: 'talk', d: { fresh: 3, lines: [
          [1, ['お電話ありがとうございます。和食いろはでございます。', 'o-denwa arigatō gozaimasu. washoku Iroha de gozaimasu.', 'Thank you for calling. This is Washoku Iroha.']],
          [0, ['すみません、予約をお願いしたいんですが。', 'sumimasen, yoyaku o onegai shitai n desu ga.', 'Hello, I’d like to make a booking.']],
          [1, ['ありがとうございます。何日のご予約でしょうか。', 'arigatō gozaimasu. nannichi no go-yoyaku deshō ka.', 'Thank you. For which day?']]] } },
      { at: ['# The three facts: day · time · people', '金曜日の7時から4名でお願いします'], head: ['日にち・時間・人数', 'hinichi · jikan · ninzū', 'day · time · people'],
        say: 'Pack the three facts into one sentence: <b>day の time から number で</b>. On the phone, 名 (mei) sounds more polite than 人.',
        v: 'cards', d: { cols: 3, items: [
          { h: 'day · 日にち', t: 'blue', big: '金曜日', s: ['金曜日の', 'kin’yōbi no', 'on Friday'] },
          { h: 'time · 時間', t: 'purple', big: '7時', s: ['7時から', 'shichiji kara', 'from 7:00'] },
          { h: 'people · 人数', t: 'green', big: '4名', s: ['4名でお願いします。', 'yonmei de onegai shimasu.', 'for four, please.'] }],
          note: 'All together: <b>金曜日の7時から4名でお願いします</b>.' } },
      { at: ['# When it is full', 'あいにく満席でございます = sorry, we are full', '8時でしたらご用意できます = we can do 8:00'], head: ['満席のとき', 'manseki no toki', 'when it is full'],
        say: '<b>あいにく</b> warns that bad news is coming. Listen for the offer after it: <b>8時でしたら</b> = “if it is 8:00…”.',
        v: 'talk', d: { fresh: 4, lines: [
          [1, ['あいにく7時は満席でございます。', 'ainiku shichiji wa manseki de gozaimasu.', 'I’m afraid 7:00 is fully booked.']],
          [1, ['8時でしたらご用意できますが…。', 'hachiji deshitara go-yōi dekimasu ga….', 'We could do 8:00, though…']],
          [0, ['じゃあ、8時でお願いします。', 'jā, hachiji de onegai shimasu.', 'Then 8:00, please.']],
          [1, ['かしこまりました。', 'kashikomarimashita.', 'Certainly.'], 'hap']] } },
      { at: ['# Name and number', 'お名前をカタカナでお願いします', '090-1234-5678 = zero kyū zero no …'], head: ['名前と電話番号', 'namae to denwa bangō', 'name and number'],
        say: 'Phone numbers are read <b>digit by digit</b>, with <b>の</b> for the dash. 4 is <b>yon</b>, 7 is <b>nana</b> and 9 is <b>kyū</b>, so they are not misheard.',
        v: 'board', d: { title: '電話番号の読み方',
          lines: [[['090', 'a'], '-', ['1234', 'b'], '-', ['5678', 'c']], ['ゼロ・キュー・ゼロ の'], ['イチ・ニー・サン・ヨン の'], ['ゴー・ロク・ナナ・ハチ']],
          keys: { a: ['zero kyū zero', 'blue', 'mobile numbers start 090, 080 or 070'], b: ['ichi nī san yon', 'purple', '2 and 5 are stretched: nī, gō'],
            c: ['gō roku nana hachi', 'green', '7 = nana, not shichi; 4 = yon'] },
          on: ['a', 'b', 'c'] } },
      { at: ['コース = set course · アレルギー = allergy'], head: ['コースとアレルギー', 'kōsu to arerugī', 'courses and allergies'],
        say: 'Many places ask about a <b>course</b> (set menu) and <b>allergies</b> when you book. Say the allergy now, not at the table.',
        v: 'talk', d: { fresh: 4, lines: [
          [1, ['コースはお決まりですか。', 'kōsu wa o-kimari desu ka.', 'Have you chosen a course?']],
          [0, ['5,000円のコースでお願いします。', 'gosen-en no kōsu de onegai shimasu.', 'The 5,000-yen course, please.']],
          [1, ['アレルギーのある方はいらっしゃいますか。', 'arerugī no aru kata wa irasshaimasu ka.', 'Does anyone have allergies?']],
          [0, ['一人、えびのアレルギーがあります。', 'hitori, ebi no arerugī ga arimasu.', 'One person is allergic to shrimp.']]] } },
      { at: ['キャンセル料 = cancellation fee'], head: ['キャンセル料', 'kyanseru-ryō', 'the cancellation fee'],
        say: 'Course bookings often carry a <b>cancellation fee</b>. Here: 4 × 5,000円 = 20,000円; a same-day cancel costs 50%, <b>10,000円</b>. (Example policy: each shop sets its own.)',
        v: 'bill', d: { title: 'ご予約内容 (example)',
          rows: [['5,000円コース × ' + PB_PEOPLE + '名', PB_TOTAL], ['前日まで', '0円', 'green'], ['当日キャンセル 50%', PB_FEE, 'red']], total: ['コース合計', PB_TOTAL],
          side: { h: 'ask before you hang up', t: 'amber', s: ['キャンセル料はかかりますか。', 'kyanseru-ryō wa kakarimasu ka.', 'Is there a cancellation fee?'],
            chips: ['当日 = the same day', '前日 = the day before'] } } },
      { at: ['# Close', '復唱いたします = let me repeat that back', 'よろしくお願いします = thank you (closing)'], head: ['復唱', 'fukushō', 'the repeat-back'],
        say: 'Staff end by <b>repeating the booking back</b>. Check every fact; this is your chance to fix a mistake. Close with <b>よろしくお願いします</b>.',
        v: 'talk', d: { fresh: 4, lines: [
          [1, ['復唱いたします。金曜日、8時から4名様、リー様ですね。', 'fukushō itashimasu. kin’yōbi, hachiji kara yonmei-sama, Rī-sama desu ne.', 'Let me repeat: Friday, 8:00, four people, Mr Lee.']],
          [0, ['はい、そうです。', 'hai, sō desu.', 'Yes, that’s right.']],
          [1, ['お待ちしております。', 'o-machi shite orimasu.', 'We look forward to seeing you.']],
          [0, ['よろしくお願いします。失礼します。', 'yoroshiku onegai shimasu. shitsurei shimasu.', 'Thank you. Goodbye.'], 'hap']] } },
      { at: ['金曜日の7時から4名でお願いします', '090-1234-5678 = zero kyū zero no …', 'お名前をカタカナでお願いします'], head: ['よくある間違い', 'yoku aru machigai', 'common slips'], wait: 5600,
        say: 'On the phone nobody can see you point or nod. Small slips that are fine face to face cause wrong bookings here.',
        v: 'pairs', d: { items: [
          [['4時から7名で。', 'yoji kara nanamei de.', '(time and people swapped)'], ['7時から4名で。', 'shichiji kara yonmei de.', 'From 7:00, for four.'], 'Keep the order <b>time から, people で</b> and check the repeat-back.'],
          [['ゼロキューゼロ、イチニサンシ…', 'zero kyū zero, ichi ni san shi…', '(shi and ichi are easy to mishear)'], ['ゼロキューゼロの、イチニーサンヨンの…', 'zero kyū zero no, ichi nī san yon no…', 'with の at each dash'], 'Say 4 as <b>yon</b>, stretch 2 to <b>nī</b>, and pause with <b>の</b>.'],
          [['リーです。', 'Rī desu.', '(Ri? Rii? Lee?)'], ['カタカナで、リに伸ばし棒です。', 'katakana de, ri ni nobashibō desu.', 'In katakana: ri plus the long-vowel bar.'], 'Spell a foreign name: the long mark ー is called <b>伸ばし棒</b> (nobashibō).']] } },
      { at: ['You: 予約をお願いしたいんですが = I’d like to book', '8時でしたらご用意できます = we can do 8:00', 'キャンセル料 = cancellation fee'], head: ['やってみよう', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Try it: fill each gap, then check as the answer drops in.',
        v: 'gap', d: { items: [
          ['予約を', 'お願いしたい', 'んですが。', 'yoyaku o ___ n desu ga.', 'I’d like to make a booking.'],
          ['', 'あいにく', '7時は満席でございます。', '___ shichiji wa manseki de gozaimasu.', 'I’m afraid 7:00 is fully booked.'],
          ['キャンセル料は', 'かかります', 'か。', 'kyanseru-ryō wa ___ ka.', 'Is there a cancellation fee?']] } }
    ]
  }));

  /* ======================= 2. Renting a flat ======================= */
  /* example move-in costs; agent fee = one month + 10% tax */
  var RN_RENT = 80000, RN_MGMT = 5000;
  var RN_COSTS = [['敷金 (1か月)', RN_RENT], ['礼金 (1か月)', RN_RENT], ['仲介手数料 (1か月+税)', Math.round(RN_RENT * 1.1)], ['前家賃 + 管理費', RN_RENT + RN_MGMT]];
  var RN_TOTAL = RN_COSTS.reduce(function (s, c) { return s + c[1]; }, 0);
  if (RN_TOTAL !== 333000) fail('cs-renting', 'move-in total drifted: ' + RN_TOTAL);
  var rnCode = [
    '# At a real estate agency · 不動産屋で',
    '部屋を探しているんですが = I’m looking for a flat',
    '予算 = budget · 駅から徒歩10分 = 10 min walk',
    '',
    '# Reading a listing',
    '1K / 1LDK = layout (rooms + kitchen)',
    '家賃 = rent · 管理費 = maintenance fee',
    '敷金 = deposit · 礼金 = key money (not returned)',
    '',
    '# Move-in costs (example)',
    '仲介手数料 = agent fee · 前家賃 = first rent',
    '',
    '# The viewing · 内見',
    '日当たりはどうですか = how is the sunlight?',
    'ペットは大丈夫ですか = are pets OK?',
    '',
    '# Not deciding yet',
    '少し考えさせてください = let me think about it',
    'Example prices; read the contract with care'
  ];
  S.push(lesson({
    level: 'adv', key: 'a2', id: 'cs-renting', title: 'Renting a Flat', pillar: 'Housing', file: 'cs-renting.md',
    tag: 'Tell an agent what you want, read a <b>listing</b> (間取り, 敷金, 礼金), add up the <b>move-in costs</b>, ask good questions at the viewing, and hold off politely.',
    moral: 'Read the listing’s money lines first, then say 少し考えさせてください before you sign',
    code: rnCode,
    cast: [['Sam', 'renter', 'blue'], ['Agent', 'agency', 'amber', 1]],
    steps: [
      { at: ['# At a real estate agency · 不動産屋で', '部屋を探しているんですが = I’m looking for a flat', '予算 = budget · 駅から徒歩10分 = 10 min walk'], head: ['希望を伝える', 'kibō o tsutaeru', 'saying what you want'],
        say: 'Agents ask for three things: <b>area or line</b>, <b>budget</b> and <b>walking time</b> from the station. Have them ready.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['すみません、部屋を探しているんですが。', 'sumimasen, heya o sagashite iru n desu ga.', 'Excuse me, I’m looking for a flat.']],
          [1, ['ご予算はおいくらぐらいですか。', 'go-yosan wa o-ikura gurai desu ka.', 'About what is your budget?']],
          [0, ['家賃は8万円ぐらいで、駅から徒歩10分以内がいいです。', 'yachin wa hachiman-en gurai de, eki kara toho juppun inai ga ii desu.', 'Around 80,000 yen rent, within a 10-minute walk of a station.']],
          [1, ['かしこまりました。お探ししますね。', 'kashikomarimashita. o-sagashi shimasu ne.', 'Certainly. Let me look.'], 'hap']] } },
      { at: ['# Reading a listing', '1K / 1LDK = layout (rooms + kitchen)', '家賃 = rent · 管理費 = maintenance fee', '敷金 = deposit · 礼金 = key money (not returned)'], head: ['物件情報', 'bukken jōhō', 'the listing'],
        say: 'A listing packs the key facts into a few lines. Read the <b>money lines</b> first: rent, maintenance fee, deposit and key money.',
        v: 'board', d: { title: 'メゾン桜台 203号室', small: true,
          lines: [[['家賃 8万円', 'rent'], ' / ', ['管理費 5千円', 'mgmt']], [['敷金 1か月', 'dep'], ' / ', ['礼金 1か月', 'key']], [['1K', 'lay'], ' · 25㎡ · 3階'], ['桜台駅 徒歩8分'], ['築12年 · 南向き']],
          keys: { rent: ['家賃 yachin', 'blue', 'monthly rent'], mgmt: ['管理費 kanrihi', 'gray', 'monthly fee for shared areas'],
            dep: ['敷金 shikikin', 'green', 'deposit: mostly returned, minus repairs'], key: ['礼金 reikin', 'red', 'key money: a gift to the owner, not returned'],
            lay: ['1K', 'purple', 'one room + a separate kitchen'] },
          on: ['rent', 'dep', 'key', 'lay'] } },
      { at: ['1K / 1LDK = layout (rooms + kitchen)'], head: ['間取り', 'madori', 'layouts'],
        say: 'Layouts count the rooms, then add letters: <b>K</b> kitchen, <b>DK</b> dining-kitchen, <b>LDK</b> living-dining-kitchen.',
        v: 'rows', d: { cols: ['layout', 'means', 'typical for'], ct: ['purple', 'blue', 'gray'], w: '160px 1fr 200px', rows: [
          [['1R', 'wan rūmu'], 'one room, kitchen inside it', 'students'],
          [['1K', 'wan kē'], 'one room + separate kitchen', 'one person'],
          [['1LDK', 'wan eru dī kē'], 'one bedroom + living-dining-kitchen', 'one or two people'],
          [['2LDK', 'tsū eru dī kē'], 'two bedrooms + LDK', 'couples, small families']],
          note: 'Room size is often given in <b>畳</b> (jō, tatami mats) as well as ㎡.' } },
      { at: ['# Move-in costs (example)', '仲介手数料 = agent fee · 前家賃 = first rent', '敷金 = deposit · 礼金 = key money (not returned)'], head: ['初期費用', 'shoki hiyō', 'move-in costs'],
        say: 'Moving in costs far more than one month’s rent. In this example: <b>333,000円</b>, about four months of rent, before insurance or a guarantor company.',
        v: 'bill', d: { title: '初期費用の見積もり (example)',
          rows: RN_COSTS, total: ['合計', RN_TOTAL],
          side: { h: 'ask for the full estimate', t: 'amber', s: ['初期費用はいくらぐらいですか。', 'shoki hiyō wa ikura gurai desu ka.', 'About how much are the move-in costs?'],
            chips: ['見積もり = estimate', '保証会社 = guarantor company'] },
          note: 'Example figures. Fees differ by property and region: read the estimate line by line.' } },
      { at: ['# The viewing · 内見', '日当たりはどうですか = how is the sunlight?', 'ペットは大丈夫ですか = are pets OK?'], head: ['内見', 'naiken', 'the viewing'],
        say: 'Always view before signing. Ask about <b>sunlight</b>, <b>noise</b>, <b>rules</b> such as pets, and what the deposit covers when you leave.',
        v: 'rows', d: { cols: ['check', 'ask', 'meaning'], ct: ['gray', 'blue', 'green'], w: '130px 1fr 220px', rows: [
          ['sunlight', ['日当たりはどうですか。', 'hiatari wa dō desu ka.'], 'how is the sunlight?'],
          ['noise', ['夜は静かですか。', 'yoru wa shizuka desu ka.'], 'is it quiet at night?'],
          ['pets', ['ペットは大丈夫ですか。', 'petto wa daijōbu desu ka.'], 'are pets allowed?'],
          ['leaving', ['退去のとき、何がかかりますか。', 'taikyo no toki, nani ga kakarimasu ka.'], 'what costs come when I leave?']] } },
      { at: ['日当たりはどうですか = how is the sunlight?', 'ペットは大丈夫ですか = are pets OK?'], head: ['部屋で', 'heya de', 'in the flat'],
        say: 'In the flat itself, ask and check. <b>〜てもいいですか</b> asks to open a cupboard or take photos.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['写真を撮ってもいいですか。', 'shashin o totte mo ii desu ka.', 'May I take photos?']],
          [1, ['はい、どうぞ。', 'hai, dōzo.', 'Yes, go ahead.']],
          [0, ['日当たりはどうですか。', 'hiatari wa dō desu ka.', 'How is the sunlight?']],
          [1, ['南向きなので、昼はとても明るいですよ。', 'minamimuki na node, hiru wa totemo akarui desu yo.', 'It faces south, so it’s very bright in the day.'], 'hap']] } },
      { at: ['# Not deciding yet', '少し考えさせてください = let me think about it'], head: ['すぐに決めない', 'sugu ni kimenai', 'not deciding yet'],
        say: 'Agents may push you to decide today. <b>少し考えさせてください</b> is polite and firm; it asks for time without saying no.',
        v: 'talk', d: { fresh: 4, lines: [
          [1, ['人気の部屋なので、今日お申し込みはいかがですか。', 'ninki no heya na node, kyō o-mōshikomi wa ikaga desu ka.', 'It’s a popular flat; would you like to apply today?']],
          [0, ['ありがとうございます。少し考えさせてください。', 'arigatō gozaimasu. sukoshi kangaesasete kudasai.', 'Thank you. Let me think about it a little.']],
          [0, ['明日までにお返事します。', 'ashita made ni o-henji shimasu.', 'I’ll reply by tomorrow.']],
          [1, ['承知しました。お待ちしております。', 'shōchi shimashita. o-machi shite orimasu.', 'Understood. I’ll wait for your reply.']]] } },
      { at: ['敷金 = deposit · 礼金 = key money (not returned)', '予算 = budget · 駅から徒歩10分 = 10 min walk', '少し考えさせてください = let me think about it'], head: ['よくある間違い', 'yoku aru machigai', 'common slips'], wait: 5600,
        say: 'Three mix-ups that cost money or goodwill: 敷金 vs 礼金, walking time vs distance, and a hard no.',
        v: 'pairs', d: { items: [
          [['礼金は返ってきますよね。', 'reikin wa kaette kimasu yo ne.', 'Key money comes back, right?'], ['敷金は返ってきますか。', 'shikikin wa kaette kimasu ka.', 'Will the deposit come back?'], '<b>礼金</b> is never returned; <b>敷金</b> mostly is, minus repairs.'],
          [['駅から10キロ以内。', 'eki kara jukkiro inai.', '(listings use minutes, not km)'], ['駅から徒歩10分以内。', 'eki kara toho juppun inai.', 'Within a 10-minute walk.'], 'Listings give <b>徒歩〜分</b>, minutes on foot.'],
          [['いりません。', 'irimasen.', 'I don’t want it.'], ['少し考えさせてください。', 'sukoshi kangaesasete kudasai.', 'Let me think about it.'], 'Buy time politely; you can still say no later by phone.']] } },
      { at: ['部屋を探しているんですが = I’m looking for a flat', '日当たりはどうですか = how is the sunlight?', '少し考えさせてください = let me think about it'], head: ['やってみよう', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Try it: fill each gap, then check as the answer drops in.',
        v: 'gap', d: { items: [
          ['部屋を', '探している', 'んですが。', 'heya o ___ n desu ga.', 'I’m looking for a flat.'],
          ['', '日当たり', 'はどうですか。', '___ wa dō desu ka.', 'How is the sunlight?'],
          ['少し', '考えさせて', 'ください。', 'sukoshi ___ kudasai.', 'Let me think about it a little.']] } }
    ]
  }));

  /* ======================= 3. Emergencies and lost property ======================= */
  var emCode = [
    '# Emergency numbers in Japan',
    '110 = police (事件・事故)',
    '119 = fire and ambulance (火事・救急)',
    '',
    '# Calling 119',
    '火事ですか、救急ですか = fire or ambulance?',
    '救急です = ambulance, please',
    '住所は〜です = the address is ~',
    '友達が倒れました = my friend collapsed',
    '',
    '# Shouting for help',
    '助けて！ = help! · 救急車を呼んでください',
    '',
    '# Lost property · 落とし物',
    '交番 = police box',
    '財布をなくしました = I lost my wallet',
    '黒くて、長い財布です = black, long wallet',
    '電車の忘れ物 → ask the railway',
    '',
    'Education only: check official guidance'
  ];
  S.push(lesson({
    level: 'adv', key: 'a3', id: 'cs-emergency', title: 'Emergencies and Lost Property', pillar: 'Safety', file: 'cs-emergency.md',
    tag: 'Know <b>110</b> and <b>119</b>, answer the dispatcher’s first questions, ask people nearby for help, and report a <b>lost wallet</b> at a police box.',
    moral: '119: say 救急です, then where and what happened. Lost item: go to a 交番',
    code: emCode,
    cast: [['Sam', 'caller', 'blue'], ['119', 'dispatcher', 'red', 1], ['Officer', 'police box', 'purple', 1, 1]],
    steps: [
      { at: ['# Emergency numbers in Japan', '110 = police (事件・事故)', '119 = fire and ambulance (火事・救急)'], head: ['緊急の番号', 'kinkyū no bangō', 'emergency numbers'],
        say: 'Japan has two numbers to know. <b>110</b> is the police; <b>119</b> is both the fire service and the ambulance. Calls are free.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'police · 警察', t: 'blue', big: '110', s: ['事故です。警察をお願いします。', 'jiko desu. keisatsu o onegai shimasu.', 'There’s been an accident. Police, please.'], n: 'crimes, traffic accidents' },
          { h: 'fire and ambulance · 消防', t: 'red', big: '119', s: ['救急です。', 'kyūkyū desu.', 'It’s a medical emergency.'], n: 'fires, injuries, sudden illness' }],
          note: 'Read it as <b>hyaku tōban</b> (110) and <b>hyaku jūkyū ban</b> (119).' } },
      { at: ['# Calling 119', '火事ですか、救急ですか = fire or ambulance?', '救急です = ambulance, please'], head: ['119番', 'hyaku jūkyū ban', 'calling 119'],
        say: 'The dispatcher first asks <b>火事ですか、救急ですか</b>. Answer with one word: <b>救急です</b> for an ambulance, <b>火事です</b> for a fire.',
        v: 'talk', d: { fresh: 3, lines: [
          [1, ['119番です。火事ですか、救急ですか。', 'hyaku jūkyū ban desu. kaji desu ka, kyūkyū desu ka.', 'This is 119. Fire or ambulance?']],
          [0, ['救急です。', 'kyūkyū desu.', 'Ambulance.']],
          [1, ['住所を教えてください。', 'jūsho o oshiete kudasai.', 'Please tell me the address.']]] } },
      { at: ['住所は〜です = the address is ~', '友達が倒れました = my friend collapsed'], head: ['場所と様子', 'basho to yōsu', 'where and what'],
        say: 'Then <b>where</b> and <b>what happened</b>. If you do not know the address, give a <b>landmark</b>: a station exit, a shop name, a sign on a pole.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['住所はわかりません。桜台駅の東口の前です。', 'jūsho wa wakarimasen. Sakuradai-eki no higashiguchi no mae desu.', 'I don’t know the address. It’s in front of Sakuradai Station, east exit.'], 'sad'],
          [1, ['どうしましたか。', 'dō shimashita ka.', 'What happened?']],
          [0, ['友達が急に倒れました。意識がありません。', 'tomodachi ga kyū ni taoremashita. ishiki ga arimasen.', 'My friend suddenly collapsed. He isn’t conscious.'], 'sad'],
          [1, ['すぐに救急車が向かいます。', 'sugu ni kyūkyūsha ga mukaimasu.', 'An ambulance is on its way.']]] } },
      { at: ['住所は〜です = the address is ~', '友達が倒れました = my friend collapsed'], head: ['伝えること', 'tsutaeru koto', 'what to tell them'],
        say: 'Have these four facts ready. Short, plain sentences are best: the dispatcher will ask follow-up questions.',
        v: 'rows', d: { cols: ['fact', 'say', 'meaning'], ct: ['gray', 'red', 'blue'], w: '120px 1fr 230px', rows: [
          ['what', ['救急です。 / 火事です。', 'kyūkyū desu. / kaji desu.'], 'ambulance / fire'],
          ['where', ['〜駅の東口の前です。', '~-eki no higashiguchi no mae desu.'], 'in front of ~ station, east exit'],
          ['who', ['30代の男性です。', 'sanjūdai no dansei desu.'], 'a man in his thirties'],
          ['state', ['意識がありません。', 'ishiki ga arimasen.'], 'he is not conscious']],
          note: 'Some areas also have <b>#7119</b> for advice on whether you need an ambulance.' } },
      { at: ['# Shouting for help', '助けて！ = help! · 救急車を呼んでください'], head: ['まわりの人に頼む', 'mawari no hito ni tanomu', 'asking people nearby'],
        say: 'Ask one person directly, so they know you mean them. Point and ask: <b>救急車を呼んでください</b>; ask another to find an <b>AED</b>.',
        v: 'cards', d: { cols: 3, items: [
          { h: 'get attention', t: 'red', big: '助けて！', s: ['誰か、助けてください！', 'dareka, tasukete kudasai!', 'Somebody, please help!'] },
          { h: 'one person, one job', t: 'amber', big: '119', s: ['あなた、救急車を呼んでください。', 'anata, kyūkyūsha o yonde kudasai.', 'You, please call an ambulance.'] },
          { h: 'the defibrillator', t: 'green', big: 'AED', s: ['AEDを持ってきてください。', 'ēīdī o motte kite kudasai.', 'Please bring an AED.'] }],
          note: 'AEDs are common in stations, offices and convenience stores.' } },
      { at: ['# Lost property · 落とし物', '交番 = police box', '財布をなくしました = I lost my wallet'], head: ['交番で', 'kōban de', 'at the police box'],
        say: 'Lost something in the street? Go to a <b>交番</b>, the small local police box. Start with what you lost + <b>なくしました</b>.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['すみません、財布をなくしました。', 'sumimasen, saifu o nakushimashita.', 'Excuse me, I’ve lost my wallet.'], 'sad'],
          [2, ['どこでなくしましたか。', 'doko de nakushimashita ka.', 'Where did you lose it?']],
          [0, ['たぶん駅から会社までの道です。', 'tabun eki kara kaisha made no michi desu.', 'Probably on the way from the station to my office.']],
          [2, ['では、遺失届を書いてください。', 'dewa, ishitsu todoke o kaite kudasai.', 'Then please fill in a lost-property report.']]] } },
      { at: ['黒くて、長い財布です = black, long wallet'], head: ['特徴を言う', 'tokuchō o iu', 'describing the item'],
        say: 'Describe it by joining adjectives with <b>くて</b>: 黒くて、長い財布. Then say what was <b>inside</b>; the contents prove it is yours.',
        v: 'board', d: { title: '遺失届 · 落とし物の特徴',
          lines: [['品物：', ['財布', 'item']], ['色・形：', ['黒くて、長い', 'look']], ['中身：', ['現金 約5千円、在留カード', 'in']], ['日時：', ['6月3日 夕方', 'when']]],
          keys: { item: ['品物 shinamono', 'blue', 'the item: 財布 = wallet'], look: ['色・形 iro · katachi', 'purple', 'colour and shape: 黒くて、長い'],
            in: ['中身 nakami', 'green', 'what was inside: cash, cards'], when: ['日時 nichiji', 'amber', 'date and time you lost it'] },
          on: ['item', 'look', 'in', 'when'] } },
      { at: ['電車の忘れ物 → ask the railway', 'Education only: check official guidance'], head: ['電車の忘れ物', 'densha no wasuremono', 'left on a train'], wait: 5200,
        say: 'Left something on a train? Tell station staff at once: the <b>train time</b>, <b>direction</b> and <b>car number</b> help them find it fast.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['電車にかばんを忘れました。', 'densha ni kaban o wasuremashita.', 'I left my bag on the train.'], 'sad'],
          [0, ['10時5分の快速で、前から3両目です。', 'jūji gofun no kaisoku de, mae kara sanryōme desu.', 'The 10:05 rapid, the third car from the front.']],
          [1, ['確認しますので、少々お待ちください。', 'kakunin shimasu node, shōshō o-machi kudasai.', 'We’ll check, so please wait a moment.']],
          [0, ['よろしくお願いします。', 'yoroshiku onegai shimasu.', 'Thank you very much.']]] } },
      { at: ['救急です = ambulance, please', '財布をなくしました = I lost my wallet', '黒くて、長い財布です = black, long wallet'], head: ['やってみよう', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Try it: fill each gap, then check as the answer drops in.',
        v: 'gap', d: { items: [
          ['火事ですか、', '救急', 'ですか。', 'kaji desu ka, ___ desu ka.', 'Fire or ambulance?'],
          ['財布を', 'なくしました', '。', 'saifu o ___.', 'I’ve lost my wallet.'],
          ['', '黒くて', '、長い財布です。', '___, nagai saifu desu.', 'It’s a long, black wallet.']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cs-phone-booking': {
      facts: [['〜でございます', 'How shops name themselves on the phone'], ['日にち・時間・人数', 'Day の time から number で: the booking sentence'],
        ['あいにく', 'Signals bad news: listen for the offer after it'], ['復唱', 'The repeat-back of your booking: check every fact']],
      pitfalls: ['Reading 4 as shi and 7 as shichi on the phone: yon and nana are clearer.', 'Mentioning an allergy only at the table: say it when you book.',
        'Hanging up without asking about the cancellation fee on a course booking.'],
      uses: ['Booking dinners, hair salons and clinics by phone.', 'Changing or cancelling a booking: 予約を変更したいんですが.'],
      interview: [{ q: 'How do you book a table for four at 7:00 on Friday?', a: '金曜日の7時から4名で予約をお願いしたいんですが.' }]
    },
    'cs-renting': {
      facts: [['敷金', 'Deposit; mostly returned when you leave, minus repair costs'], ['礼金', 'Key money: a one-off payment to the owner, not returned'],
        ['仲介手数料', 'Agent fee, commonly up to one month’s rent plus tax'], ['1K / 1LDK', 'Number of rooms + K, DK or LDK']],
      pitfalls: ['Budgeting only for the first month’s rent: move-in costs are often several months of rent.', 'Signing without a viewing (内見).',
        'Mixing up 敷金 and 礼金 when you ask what comes back.'],
      uses: ['Finding a flat when you move to Japan or change jobs.', 'Reading listings on property sites and agency windows.'],
      interview: [{ q: 'An agent pushes you to apply today. What do you say?', a: 'ありがとうございます。少し考えさせてください。明日までにお返事します.' }]
    },
    'cs-emergency': {
      facts: [['110', 'Police: crimes and traffic accidents'], ['119', 'Fire service and ambulance; the first question is 火事ですか、救急ですか'],
        ['交番', 'Small local police box; handles lost property'], ['遺失届', 'Lost-property report']],
      pitfalls: ['Calling 110 for an ambulance: ambulances come through 119.', 'Not knowing where you are: note a landmark or station exit.',
        'Shouting “someone call an ambulance” to a crowd: ask one person directly.'],
      uses: ['Helping someone who collapses in the street or on a platform.', 'Reporting a lost wallet or a bag left on a train.'],
      interview: [{ q: 'What are the first things to say on a 119 call?', a: '救急です (or 火事です), then where you are, then what happened.' }]
    }
  });
})();
