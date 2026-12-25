/* JLPT N4 (original) track: Real world lessons (level 'pro'): phone calls, making plans with colleagues,
 * reading notices, polite requests at work. Uses the stage engine window.TJN4 from core.js (loaded first).
 * Japanese is always shown with a kana reading, Hepburn romaji (with macrons) and an English meaning.
 * Every dialogue, notice and sentence is original, written for this track. Unofficial practice; not JLPT material.
 * People and companies (Sakura Systems, Midori Printing) are fictional examples.
 * CSS: core.css (shared) + realworld.css (every class and id starts with tjlptn4-). */
(function () {
  'use strict';
  var T = window.TJN4;
  if (!T) throw new Error('jlpt-n4 realworld: core.js must load first');
  var lesson = T.lesson, fail = T.fail;
  var S = [];

  /* ======================= 1. Phone calls ======================= */
  var PH_FLOW = [
    [['answer', ''], ['はい、〜でございます', 'hai, … de gozaimasu'], 'the company name (recognise)'],
    [['ask for', ''], ['〜さんをお願いします', '… -san o onegai shimasu'], 'may I speak to …'],
    [['hold', ''], ['少々お待ちください', 'shōshō omachi kudasai'], 'one moment, please'],
    [['away', ''], ['席を外しております', 'seki o hazushite orimasu'], 'away from the desk (recognise)'],
    [['message', ''], ['〜と伝えていただけますか', '… to tsutaete itadakemasu ka'], 'could you tell …'],
    [['close', ''], ['失礼します', 'shitsurei shimasu'], 'goodbye (polite)']];
  if (PH_FLOW.length !== 6) fail('n4-phone-calls', 'call stages');
  var PH_L = {
    open: [0, ['はい、さくらシステムでございます。', 'はい、さくらシステムでございます。', 'hai, Sakura Shisutemu de gozaimasu.', 'Hello, Sakura Systems.']],
    who: [1, ['ミドリ印刷のリーと申します。', 'ミドリいんさつのリーともうします。', 'Midori Insatsu no Rī to mōshimasu.', 'This is Lee from Midori Printing.']],
    ask: [1, ['営業部の木村さんをお願いします。', 'えいぎょうぶのきむらさんをおねがいします。', 'eigyōbu no Kimura-san o onegai shimasu.', 'May I speak to Ms Kimura in Sales?']],
    hold: [0, ['木村ですね。少々お待ちください。', 'きむらですね。しょうしょうおまちください。', 'Kimura desu ne. shōshō omachi kudasai.', 'Kimura, yes. One moment, please.']]
  };
  S.push(lesson({
    level: 'pro', key: 'p1', id: 'n4-phone-calls', title: 'Phone Calls at Work', pillar: 'Work Japanese', file: 'n4-phone-calls.md',
    tag: 'A business call in six set phrases — answering, asking for someone, holding, taking a message and closing — plus the <b>inside / outside</b> rule.',
    moral: 'Learn the call as six set phrases, and drop さん for your own colleagues',
    code: [
      '# 電話 · a business phone call',
      '1 Answer: はい、〜でございます (recognise)',
      '2 Caller: 〜の〜と申します / 〜です',
      '3 Ask for someone: 〜さんをお願いします',
      '4 Hold: 少々お待ちください',
      '5 Away: 席を外しております (recognise)',
      '6 Message: 〜と伝えていただけますか',
      '7 Repeat: もう一度お願いできますか',
      '8 Close: 失礼します',
      '',
      '# Inside vs outside',
      'To callers, your own colleagues lose さん: 木村は今…',
      'Callers get 様 (さま): リー様',
      '',
      '# Tips',
      '- Write down names and numbers as you hear them',
      '- Repeat them back to check',
      '- もしもし is for personal calls, not for answering at work'
    ],
    cast: [['Ms Sato', 'Sakura Systems', 'purple', 0, 0], ['Mr Lee', 'Midori Printing', 'blue', 0, 1]],
    steps: [
      { at: ['# 電話 · a business phone call', '1 Answer: はい、〜でございます (recognise)', '2 Caller: 〜の〜と申します / 〜です'], head: ['電話に出る', 'でんわにでる', 'denwa ni deru', 'answering the phone'],
        say: 'A business call opens with set phrases. <b>でございます</b> and <b>と申します</b> are high-level keigo: just recognise them for now.',
        v: 'talk', d: { fresh: 2, lines: [PH_L.open, PH_L.who] } },
      { at: ['3 Ask for someone: 〜さんをお願いします', '4 Hold: 少々お待ちください'], head: ['取り次ぎ', 'とりつぎ', 'toritsugi', 'putting a call through'],
        say: 'Ask for a person with <b>〜をお願いします</b>. <b>少々お待ちください</b> means “one moment, please”.',
        v: 'talk', d: { fresh: 2, lines: [PH_L.open, PH_L.who, PH_L.ask, PH_L.hold] } },
      { at: ['# Inside vs outside', 'To callers, your own colleagues lose さん: 木村は今…'], head: ['ウチとソト', '', 'uchi to soto', 'inside and outside'],
        say: 'Notice Ms Sato said <b>木村</b>, not 木村さん. To outsiders your own company is “my side”, so colleagues — even your boss — lose さん.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'to a colleague · inside', t: 'green', s: ['木村さんは今、会議中です。', 'きむらさんはいま、かいぎちゅうです。', 'Kimura-san wa ima, kaigichū desu.', 'Ms Kimura is in a meeting now.'] },
          { h: 'to a caller · outside', t: 'purple', s: ['木村は今、会議中です。', 'きむらはいま、かいぎちゅうです。', 'Kimura wa ima, kaigichū desu.', 'Kimura is in a meeting now.'] }],
          note: 'Outside callers get the respect: <b>リー様</b> (さま).' } },
      { at: ['5 Away: 席を外しております (recognise)'], head: ['不在', 'ふざい', 'fuzai', 'not at the desk'],
        say: '<b>席を外しております</b> = away from the desk. Your N4 tools work here too: 何時ごろ, 〜と思います.',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['申し訳ありません。木村は今、席を外しております。', 'もうしわけありません。きむらはいま、せきをはずしております。', 'mōshiwake arimasen. Kimura wa ima, seki o hazushite orimasu.', 'I’m sorry, Kimura is away from her desk.']],
          [1, ['そうですか。何時ごろ戻りますか。', 'そうですか。なんじごろもどりますか。', 'sō desu ka. nanji goro modorimasu ka.', 'I see. Around what time will she be back?']],
          [0, ['三時ごろ戻ると思います。', 'さんじごろもどるとおもいます。', 'sanji goro modoru to omoimasu.', 'I think she’ll be back around three.']]] } },
      { at: ['6 Message: 〜と伝えていただけますか'], head: ['伝言', 'でんごん', 'dengon', 'leaving a message'],
        say: 'Leave a message with <b>〜と伝えていただけますか</b>: plain form + と + a polite request. かしこまりました = “certainly”.',
        v: 'talk', d: { fresh: 2, lines: [
          [1, ['では、リーから電話があったと伝えていただけますか。', 'では、リーからでんわがあったとつたえていただけますか。', 'dewa, Rī kara denwa ga atta to tsutaete itadakemasu ka.', 'Then could you tell her that Lee called?']],
          [0, ['はい、かしこまりました。', '', 'hai, kashikomarimashita.', 'Certainly.']]] } },
      { at: ['7 Repeat: もう一度お願いできますか', '- Repeat them back to check'], head: ['聞き直す', 'ききなおす', 'kikinaosu', 'asking again'],
        say: 'Didn’t catch it? <b>もう一度お願いできますか</b>. Then repeat it back to check — and the caller gets <b>様</b>.',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['すみません、お名前をもう一度お願いできますか。', 'すみません、おなまえをもういちどおねがいできますか。', 'sumimasen, onamae o mō ichido onegai dekimasu ka.', 'Sorry, could I have your name once more?']],
          [1, ['リーです。ミドリ印刷のリーです。', 'リーです。ミドリいんさつのリーです。', 'Rī desu. Midori Insatsu no Rī desu.', 'It’s Lee. Lee from Midori Printing.']],
          [0, ['ミドリ印刷のリー様ですね。', 'ミドリいんさつのリーさまですね。', 'Midori Insatsu no Rī-sama desu ne.', 'Mr Lee of Midori Printing — thank you.']]] } },
      { at: ['1 Answer: はい、〜でございます (recognise)', '3 Ask for someone: 〜さんをお願いします', '4 Hold: 少々お待ちください', '5 Away: 席を外しております (recognise)', '6 Message: 〜と伝えていただけますか', '8 Close: 失礼します'], head: ['電話の流れ', 'でんわのながれ', 'denwa no nagare', 'the call in six moves'],
        say: 'The whole call in six moves. Learn the phrases as <b>fixed blocks</b>; you don’t have to build them each time.',
        v: 'rows', d: { cols: ['stage', 'phrase', 'meaning'], ct: ['purple', 'blue', 'gray'], w: '130px 1fr 220px', rows: PH_FLOW } },
      { at: ['- もしもし is for personal calls, not for answering at work', 'To callers, your own colleagues lose さん: 木村は今…'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common slips'],
        say: 'Two easy slips: もしもし when answering at work, and さん for your own colleague.',
        v: 'pairs', d: { items: [
          [['もしもし、さくらシステムです。', '', 'moshimoshi, Sakura Shisutemu desu.'], ['はい、さくらシステムでございます。', '', 'hai, Sakura Shisutemu de gozaimasu.'], 'When answering at work, skip <b>もしもし</b>.'],
          [['木村さんは今いません。', 'きむらさんはいまいません。', 'Kimura-san wa ima imasen.'], ['木村は今、席を外しております。', 'きむらはいま、せきをはずしております。', 'Kimura wa ima, seki o hazushite orimasu.'], 'No <b>さん</b> for your own colleague, and a softer phrase than いません.']] } },
      { at: ['4 Hold: 少々お待ちください', '3 Ask for someone: 〜さんをお願いします', '8 Close: 失礼します'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5200,
        say: 'Try it: fill in the set phrases of the call.',
        v: 'gap', d: { items: [
          ['少々お', '待ち', 'ください。', 'しょうしょうお＿＿ください。', 'shōshō o___ kudasai.', 'One moment, please.'],
          ['営業部の木村さんを', 'お願いします', '。', 'えいぎょうぶのきむらさんを＿＿。', 'eigyōbu no Kimura-san o ___.', 'May I speak to Ms Kimura in Sales?'],
          ['では、', '失礼します', '。', 'では、＿＿。', 'dewa, ___.', 'Well then, goodbye.']] } }
    ]
  }));

  /* ======================= 2. Making plans ======================= */
  S.push(lesson({
    level: 'pro', key: 'p2', id: 'n4-making-plans', title: 'Making Plans with Colleagues', pillar: 'Work Japanese', file: 'n4-making-plans.md',
    tag: 'Invite, check times, say no softly and fix the details — casual with peers, polite with a senior.',
    moral: 'Invite with ませんか, soften a no with ちょっと…, and fix when and where',
    code: [
      '# 予定を立てる · making plans',
      'Invite (casual): 行かない？ · 行こう！',
      'Invite (polite): 行きませんか · 行きましょう',
      '',
      '# Checking times',
      '〜はどう？ / 〜はどうですか',
      '〜は都合がいいですか',
      '〜なら大丈夫です: … is fine for me',
      '',
      '# Saying no softly',
      '〜はちょっと…',
      '〜はちょっと都合が悪くて…',
      'Offer another time: 〜なら行けます',
      '',
      '# Fixing the details',
      'いつ · どこで · 何をする',
      'Time + に · place + で: 六時に東口で会いましょう',
      '',
      '# Confirming in chat',
      'じゃあ、〜で！ · 了解！ · 遅れたら連絡してね'
    ],
    cast: [['Yuta', 'colleague', 'blue', 0, 0], ['Nina', 'colleague', 'green', 0, 1], ['Mr Ono', 'section chief', 'purple', 1, 1]],
    steps: [
      { at: ['Invite (casual): 行かない？ · 行こう！', '〜はどう？ / 〜はどうですか'], head: ['同僚と', 'どうりょうと', 'dōryō to', 'with a peer'],
        say: 'Between peers: <b>〜ない？</b> invites, the volitional <b>行こう</b> accepts, and <b>〜はどう？</b> suggests a time.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['今週の金曜日、飲みに行かない？', 'こんしゅうのきんようび、のみにいかない？', 'konshū no kin’yōbi, nomi ni ikanai?', 'Want to go for drinks this Friday?']],
          [1, ['いいね、行こう！', 'いいね、いこう！', 'ii ne, ikō!', 'Sounds good, let’s go!'], 'hap'],
          [0, ['何時がいい？', 'なんじがいい？', 'nanji ga ii?', 'What time works?']],
          [1, ['七時はどう？', 'しちじはどう？', 'shichiji wa dō?', 'How about seven?']]] } },
      { at: ['Invite (polite): 行きませんか · 行きましょう', '〜は都合がいいですか', '〜なら大丈夫です: … is fine for me'], head: ['上司と', 'じょうしと', 'jōshi to', 'with a senior'],
        say: 'With a senior, ask about their schedule: <b>都合がいいですか</b>. <b>〜なら大丈夫です</b> answers with a condition.',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['小野さん、金曜日の夜は都合がいいですか。', 'おのさん、きんようびのよるはつごうがいいですか。', 'Ono-san, kin’yōbi no yoru wa tsugō ga ii desu ka.', 'Mr Ono, does Friday evening suit you?']],
          [2, ['金曜日ですか。七時半からなら大丈夫ですよ。', 'きんようびですか。しちじはんからならだいじょうぶですよ。', 'kin’yōbi desu ka. shichiji han kara nara daijōbu desu yo.', 'Friday? From seven-thirty is fine.']],
          [0, ['では、七時半にしましょう。', 'では、しちじはんにしましょう。', 'dewa, shichiji han ni shimashō.', 'Then let’s make it seven-thirty.'], 'hap']] } },
      { at: ['Invite (casual): 行かない？ · 行こう！', 'Invite (polite): 行きませんか · 行きましょう', '〜はどう？ / 〜はどうですか'], head: ['普通と丁寧', 'ふつうとていねい', 'futsū to teinei', 'casual and polite'],
        say: 'Every planning phrase has a casual and a polite version. Choose by the listener, not by the plan.',
        v: 'rows', d: { cols: ['casual', 'polite', 'use'], ct: ['green', 'blue', 'gray'], w: '1fr 1fr 170px', rows: [
          [['行かない？', 'ikanai?'], ['行きませんか', 'ikimasen ka'], 'invite'],
          [['行こう', 'ikō'], ['行きましょう', 'ikimashō'], 'agree'],
          [['七時はどう？', 'shichiji wa dō?'], ['七時はどうですか', 'shichiji wa dō desu ka'], 'suggest a time'],
          [['大丈夫', 'daijōbu'], ['大丈夫です', 'daijōbu desu'], 'it works for me']] } },
      { at: ['# Saying no softly', '〜はちょっと…'], head: ['断る', 'ことわる', 'kotowaru', 'saying no'],
        say: 'Japanese rarely says a flat “no”. <b>〜はちょっと…</b>, trailing off, is enough — everyone understands.',
        v: 'talk', d: { fresh: 2, lines: [
          [1, ['ごめん、金曜日はちょっと…。', 'ごめん、きんようびはちょっと…。', 'gomen, kin’yōbi wa chotto….', 'Sorry, Friday is a bit…'], 'sad'],
          [0, ['そっか。じゃあ、また今度ね。', 'そっか。じゃあ、またこんどね。', 'sokka. jā, mata kondo ne.', 'I see. Next time, then.']]] } },
      { at: ['〜はちょっと都合が悪くて…', 'Offer another time: 〜なら行けます'], head: ['別の日を出す', 'べつのひをだす', 'betsu no hi o dasu', 'offering another day'],
        say: 'A kinder no: a reason with <b>都合が悪くて</b>, then another time with <b>なら</b> + the potential form.',
        v: 'talk', d: { fresh: 3, lines: [
          [2, ['金曜日はちょっと都合が悪くて…。', 'きんようびはちょっとつごうがわるくて…。', 'kin’yōbi wa chotto tsugō ga warukute….', 'Friday doesn’t really suit me…']],
          [2, ['土曜日なら行けますよ。', 'どようびならいけますよ。', 'doyōbi nara ikemasu yo.', 'But I could go on Saturday.']],
          [0, ['では、土曜日にしましょう。', 'では、どようびにしましょう。', 'dewa, doyōbi ni shimashō.', 'Then let’s make it Saturday.'], 'hap']] } },
      { at: ['# Fixing the details', 'いつ · どこで · 何をする', 'Time + に · place + で: 六時に東口で会いましょう'], head: ['いつ・どこで', '', 'itsu · doko de', 'when and where'],
        say: 'Pin down <b>when</b>, <b>where</b> and <b>what</b>. The time takes <b>に</b>; the meeting place takes <b>で</b>.',
        v: 'rows', d: { cols: ['question', 'answer'], ct: ['purple', 'green'], w: '230px 1fr', rows: [
          [['いつ？', 'itsu? · when'], ['土曜日の六時', 'doyōbi no rokuji · Saturday at six']],
          [['どこで？', 'doko de? · where'], ['駅の東口で', 'eki no higashiguchi de · at the east exit']],
          [['何をする？', 'nani o suru? · what'], ['焼き鳥を食べる', 'yakitori o taberu · eat yakitori']]],
          note: '→ <b>土曜日の六時に、駅の東口で会いましょう。</b>' } },
      { at: ['# Confirming in chat', 'じゃあ、〜で！ · 了解！ · 遅れたら連絡してね'], head: ['チャットで確認', 'チャットでかくにん', 'chatto de kakunin', 'confirming in chat'],
        say: 'In a group chat the plan shrinks to a few words. <b>了解</b> = got it; <b>遅れたら連絡して</b> is a たら request.',
        v: 'talk', d: { fresh: 2, lines: [
          [1, ['じゃあ、土曜日六時に東口で！', 'じゃあ、どようびろくじにひがしぐちで！', 'jā, doyōbi rokuji ni higashiguchi de!', 'OK — Saturday, six, east exit!']],
          [0, ['了解！遅れたら連絡してね。', 'りょうかい！おくれたられんらくしてね。', 'ryōkai! okuretara renraku shite ne.', 'Got it! Message me if you’re running late.'], 'hap']] } },
      { at: ['Invite (polite): 行きませんか · 行きましょう', '# Saying no softly'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common slips'],
        say: 'Two slips that sound rude: a casual invitation to a senior, and a flat 行けません.',
        v: 'pairs', d: { items: [
          [['小野さん、金曜日、飲みに行かない？', 'おのさん、きんようび、のみにいかない？', 'Ono-san, kin’yōbi, nomi ni ikanai?'], ['小野さん、金曜日、飲みに行きませんか。', 'おのさん、きんようび、のみにいきませんか。', 'Ono-san, kin’yōbi, nomi ni ikimasen ka.'], 'Invite a senior with <b>〜ませんか</b>, not the casual 〜ない？'],
          [['行けません。', 'いけません。', 'ikemasen.'], ['すみません、その日はちょっと…。', 'すみません、そのひはちょっと…。', 'sumimasen, sono hi wa chotto….'], 'A flat 行けません sounds cold — soften it with <b>ちょっと…</b>.']] } },
      { at: ['Invite (polite): 行きませんか · 行きましょう', '〜なら大丈夫です: … is fine for me', 'Invite (casual): 行かない？ · 行こう！'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5200,
        say: 'Try it: invite politely, accept a time, and confirm casually.',
        v: 'gap', d: { items: [
          ['一緒に昼ご飯を食べ', 'ません', 'か。', 'いっしょにひるごはんをたべ＿＿か。', 'issho ni hirugohan o tabe___ ka.', 'Would you like to have lunch together?'],
          ['三時からなら', '大丈夫', 'です。', 'さんじからなら＿＿です。', 'sanji kara nara ___ desu.', 'From three o’clock is fine.'],
          ['じゃあ、駅で', '会おう', '！', 'じゃあ、えきで＿＿！', 'jā, eki de ___!', 'OK, let’s meet at the station! (casual)']] } }
    ]
  }));

  /* ======================= 3. Reading notices ======================= */
  /* notice lines: segments [text, key]; keys explain what to scan for */
  var NT_LIFT = {
    title: '【お知らせ】エレベーター点検',
    lines: [
      [['日時：'], ['6月12日（金）10時〜12時', 'w']],
      [['点検のため', 'y'], ['、エレベーターは'], ['使えません', 'x'], ['。']],
      [['階段を使ってください', 'd'], ['。']],
      [['ご迷惑をおかけします。']],
      [['総務部', 'f']]
    ],
    keys: {
      x: ['what · 何が', 'red', '使えません = cannot be used (potential + negative)'],
      w: ['when · いつ', 'amber', '6月12日（金）10時〜12時 = Friday 12 June, 10:00–12:00'],
      y: ['why · なぜ', 'purple', '点検のため = because of an inspection (N + のため)'],
      d: ['what to do · どうする', 'green', '階段を使ってください = please use the stairs'],
      f: ['from · だれから', 'blue', '総務部 = the General Affairs department']
    }
  };
  var NT_KITCHEN = {
    title: '【キッチンのルール】',
    lines: [
      [['・使ったカップは'], ['洗ってください', 'd'], ['。']],
      [['・冷蔵庫の物には名前を'], ['書いてください', 'd'], ['。']],
      [['・'], ['金曜日の5時までに', 't'], ['冷蔵庫を片付けてください。']],
      [['・ここでたばこを'], ['吸わないでください', 'n'], ['。']]
    ],
    keys: {
      n: ['don’t · 〜ないでください', 'red', '吸わないでください = please don’t smoke'],
      d: ['do · 〜てください', 'green', '洗ってください · 書いてください = please wash · please write'],
      t: ['deadline · までに', 'amber', '金曜日の5時までに = by 5:00 on Friday']
    }
  };
  var board = function (n, on, note) { return { title: n.title, lines: n.lines, keys: n.keys, on: on, note: note }; };
  S.push(lesson({
    level: 'pro', key: 'p3', id: 'n4-notices', title: 'Reading Simple Notices', pillar: 'Reading', file: 'n4-notices.md',
    tag: 'Scan an office notice for <b>what</b>, <b>when</b>, <b>why</b> and <b>what to do</b> — and spot 禁止, 〜中, ないでください and までに.',
    moral: 'Scan for what, when, why and what to do — then check ない and までに',
    code: [
      '# お知らせ · reading a notice',
      'Scan in this order:',
      '1 What is happening?  使えません · 休み · 中止',
      '2 When?  6月12日（金）10時〜12時',
      '3 Why?  N + のため: 点検のため',
      '4 What should I do?  〜てください',
      '5 Who wrote it?  総務部',
      '',
      '# Sign words',
      '禁止 forbidden · 立入禁止 keep out',
      '〜中: 工事中 · 使用中 · 準備中 · 営業中',
      '',
      '# Rules lists',
      '〜てください: do',
      '〜ないでください: don’t',
      '',
      '# まで vs までに',
      'まで: until (it continues)',
      'までに: by (a deadline)'
    ],
    steps: [
      { at: ['# お知らせ · reading a notice', 'Scan in this order:'], head: ['お知らせを読む', 'おしらせをよむ', 'oshirase o yomu', 'reading a notice'],
        say: 'Office notices follow a pattern. Don’t read word by word: <b>scan</b> for what, when, why and what to do.',
        v: 'board', d: board(NT_LIFT, [], '') },
      { at: ['1 What is happening?  使えません · 休み · 中止'], head: ['何が？', 'なにが？', 'nani ga?', 'what is happening?'],
        say: 'First find <b>what</b> is happening: エレベーターは<b>使えません</b> — the lift can’t be used.',
        v: 'board', d: board(NT_LIFT, ['x']) },
      { at: ['2 When?  6月12日（金）10時〜12時'], head: ['いつ？', '', 'itsu?', 'when?'],
        say: 'Then <b>when</b>: the date, the day of the week in brackets — （金） is Friday — and 〜 for “from … to”.',
        v: 'board', d: board(NT_LIFT, ['x', 'w']) },
      { at: ['3 Why?  N + のため: 点検のため'], head: ['なぜ？', '', 'naze?', 'why?'],
        say: 'Then <b>why</b>: <b>noun + のため</b> gives the reason in notices — 点検のため, “because of an inspection”.',
        v: 'board', d: board(NT_LIFT, ['x', 'w', 'y']) },
      { at: ['4 What should I do?  〜てください', '5 Who wrote it?  総務部'], head: ['どうする？', '', 'dō suru?', 'what should I do?'],
        say: 'Finally, <b>what to do</b> — usually 〜てください — and who wrote it, in case you have a question.',
        v: 'board', d: board(NT_LIFT, ['x', 'w', 'y', 'd', 'f']) },
      { at: ['# Sign words', '禁止 forbidden · 立入禁止 keep out', '〜中: 工事中 · 使用中 · 準備中 · 営業中'], head: ['掲示の言葉', 'けいじのことば', 'keiji no kotoba', 'sign words'],
        say: 'Short signs pack a lot into a few kanji: <b>禁止</b> (forbidden) and <b>〜中</b> (in the middle of …).',
        v: 'rows', d: { cols: ['sign', 'reading', 'meaning'], ct: ['red', 'gray', 'gray'], w: '170px 200px 1fr', rows: [
          ['禁止', 'kinshi', 'forbidden'], ['立入禁止', 'tachiiri kinshi', 'keep out'], ['工事中', 'kōjichū', 'under construction'],
          ['使用中', 'shiyōchū', 'in use · occupied'], ['準備中', 'junbichū', 'getting ready (not open yet)'], ['営業中', 'eigyōchū', 'open for business']] } },
      { at: ['# Rules lists', '〜てください: do', '〜ないでください: don’t'], head: ['ルールの紙', 'ルールのかみ', 'rūru no kami', 'a list of rules'],
        say: 'Rules lists mix <b>〜てください</b> (do) and <b>〜ないでください</b> (don’t). Spot the negatives first.',
        v: 'board', d: board(NT_KITCHEN, ['n', 'd', 't']) },
      { at: ['# まで vs までに', 'まで: until (it continues)', 'までに: by (a deadline)'], head: ['まで と までに', '', 'made to made ni', 'until and by'],
        say: 'Deadlines hide in one small particle: <b>まで</b> means “until”, <b>までに</b> means “by”.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'まで · until', t: 'blue', s: ['5時まで会議室を使います。', 'ごじまでかいぎしつをつかいます。', 'goji made kaigishitsu o tsukaimasu.', 'We’ll use the meeting room until five.'] },
          { h: 'までに · by', t: 'amber', s: ['5時までに片付けてください。', 'ごじまでにかたづけてください。', 'goji made ni katazukete kudasai.', 'Please tidy up by five.'] }],
          note: '<b>まで</b>: it goes on up to that time. <b>までに</b>: do it once, before that time.' } },
      { at: ['〜中: 工事中 · 使用中 · 準備中 · 営業中', '〜ないでください: don’t', 'までに: by (a deadline)'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5200,
        say: 'Try it: complete three short notices.',
        v: 'gap', d: { items: [
          ['工事', '中', '：入らないでください。', 'こうじ＿＿：はいらないでください。', 'kōji___: hairanaide kudasai.', 'Under construction: please keep out.'],
          ['ここでたばこを吸わ', 'ないで', 'ください。', 'ここでたばこをすわ＿＿ください。', 'koko de tabako o suwa___ kudasai.', 'Please don’t smoke here.'],
          ['書類は金曜日', 'までに', '出してください。', 'しょるいはきんようび＿＿だしてください。', 'shorui wa kin’yōbi ___ dashite kudasai.', 'Please hand in the papers by Friday.']] } }
    ]
  }));

  /* ======================= 4. Polite requests at work ======================= */
  var RQ_LAD = [
    [['見てください', 'みてください', 'mite kudasai', 'please look (an instruction)'], 'instruction', 'red'],
    [['見てくれませんか', 'みてくれませんか', 'mite kuremasen ka', 'won’t you look?'], 'peers', 'amber'],
    [['見てもらえませんか', 'みてもらえませんか', 'mite moraemasen ka', 'could I get you to look?'], 'polite', 'blue'],
    [['見てくださいませんか', 'みてくださいませんか', 'mite kudasaimasen ka', 'would you kindly look?'], 'more polite', 'green'],
    [['見ていただけませんか', 'みていただけませんか', 'mite itadakemasen ka', 'could I ask you to look?'], 'most polite', 'purple']];
  if (RQ_LAD.some(function (r) { return r[0][0].indexOf('見て') !== 0; })) fail('n4-work-requests', 'ladder data');
  S.push(lesson({
    level: 'pro', key: 'p4', id: 'n4-work-requests', title: 'Polite Requests at Work', pillar: 'Work Japanese', file: 'n4-work-requests.md',
    tag: 'From 〜てください to <b>〜ていただけませんか</b>: cushion words, asking permission, replies, and saying no to a request.',
    moral: 'Cushion first, ask as a question (〜ていただけませんか), offer another option if you say no',
    code: [
      '# お願い · asking for things at work',
      '〜てください: please do (an instruction)',
      '〜てくれませんか: won’t you … ? (peers)',
      '〜てもらえませんか: could I get you to … ?',
      '〜てくださいませんか: would you kindly … ?',
      '〜ていただけませんか: could I ask you to … ?',
      '',
      '# Cushion words',
      'すみませんが · お忙しいところすみません',
      '今、ちょっとよろしいですか',
      '',
      '# Asking permission',
      '〜てもいいですか: may I … ?',
      '〜させていただけませんか: may I please … ? (recognise)',
      '',
      '# Replies',
      'はい、わかりました · いいですよ',
      'かしこまりました (staff to customers)',
      'すみません、〜はちょっと… (a soft no)',
      '',
      '# Avoid',
      '〜てあげましょうか to a senior'
    ],
    cast: [['Aya', 'new staff', 'blue', 0, 0], ['Mr Hara', 'senior', 'purple', 1, 1]],
    steps: [
      { at: ['〜てください: please do (an instruction)'], head: ['お願いする', 'おねがいする', 'onegai suru', 'asking for something'],
        say: '<b>〜てください</b> is polite in form, but it is an <b>instruction</b>. Said to a senior, it sounds like an order.',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['原さん、この資料を見てください。', 'はらさん、このしりょうをみてください。', 'Hara-san, kono shiryō o mite kudasai.', 'Mr Hara, look at this document.']],
          [1, ['…あ、はい。', '', '… a, hai.', '…Oh. OK.'], 'sad']] } },
      { at: ['# お願い · asking for things at work', '〜てくれませんか: won’t you … ? (peers)', '〜てもらえませんか: could I get you to … ?', '〜てくださいませんか: would you kindly … ?', '〜ていただけませんか: could I ask you to … ?'], head: ['丁寧さの階段', 'ていねいさのかいだん', 'teineisa no kaidan', 'the politeness ladder'],
        say: 'Climb the ladder: requests asked as a <b>negative question</b> (〜もらえませんか, 〜いただけませんか) leave the other person free to say no — that is what makes them polite.',
        v: 'ladder', d: { items: RQ_LAD, on: 4 } },
      { at: ['# Cushion words', 'すみませんが · お忙しいところすみません', '今、ちょっとよろしいですか'], head: ['クッション言葉', 'クッションことば', 'kusshon kotoba', 'cushion words'],
        say: 'Before the request comes a <b>cushion</b>: it shows you know you are taking their time.',
        v: 'cards', d: { items: [
          { h: 'すみませんが', t: 'blue', s: ['すみませんが、…', '', 'sumimasen ga, …', 'Sorry to bother you, but …'] },
          { h: 'お忙しいところ', t: 'green', s: ['お忙しいところすみません。', 'おいそがしいところすみません。', 'oisogashii tokoro sumimasen.', 'Sorry to interrupt when you’re busy.'] },
          { h: 'ちょっとよろしいですか', t: 'amber', s: ['今、ちょっとよろしいですか。', 'いま、ちょっとよろしいですか。', 'ima, chotto yoroshii desu ka.', 'Do you have a moment?'] }],
          note: 'Cushion first, request second.' } },
      { at: ['# Cushion words', '〜ていただけませんか: could I ask you to … ?'], head: ['もう一度', 'もういちど', 'mō ichido', 'try again'],
        say: 'The same request, rebuilt: cushion → check they have time → <b>〜ていただけませんか</b>. Now Mr Hara is happy to help.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['原さん、お忙しいところすみません。今、よろしいですか。', 'はらさん、おいそがしいところすみません。いま、よろしいですか。', 'Hara-san, oisogashii tokoro sumimasen. ima, yoroshii desu ka.', 'Mr Hara, sorry to bother you. Do you have a moment?']],
          [1, ['はい、何ですか。', 'はい、なんですか。', 'hai, nan desu ka.', 'Sure, what is it?']],
          [0, ['この資料、見ていただけませんか。', 'このしりょう、みていただけませんか。', 'kono shiryō, mite itadakemasen ka.', 'Could you take a look at this document?']],
          [1, ['いいですよ。', '', 'ii desu yo.', 'Of course.'], 'hap']] } },
      { at: ['# Asking permission', '〜てもいいですか: may I … ?', '〜させていただけませんか: may I please … ? (recognise)'], head: ['許可をもらう', 'きょかをもらう', 'kyoka o morau', 'asking permission'],
        say: 'To ask <b>permission</b>, use <b>〜てもいいですか</b>. The very polite version joins the causative and いただく: 帰らせていただけませんか.',
        v: 'cards', d: { items: [
          { h: 'may I? · 〜てもいいですか', t: 'blue', s: ['窓を開けてもいいですか。', 'まどをあけてもいいですか。', 'mado o akete mo ii desu ka.', 'May I open the window?'] },
          { h: 'may I? · 〜てもいいですか', t: 'green', s: ['今日は早く帰ってもいいですか。', 'きょうははやくかえってもいいですか。', 'kyō wa hayaku kaette mo ii desu ka.', 'May I go home early today?'] },
          { h: 'recognise · very polite', t: 'purple', s: ['早めに帰らせていただけませんか。', 'はやめにかえらせていただけませんか。', 'hayame ni kaerasete itadakemasen ka.', 'Might I leave a little early?'] }] } },
      { at: ['# Replies', 'はい、わかりました · いいですよ', 'かしこまりました (staff to customers)', 'すみません、〜はちょっと… (a soft no)'], head: ['返事', 'へんじ', 'henji', 'replies'],
        say: 'Replies also have levels. <b>かしこまりました</b> is for customers; between colleagues, <b>わかりました</b> is right.',
        v: 'rows', d: { cols: ['reply', 'meaning', 'who says it'], ct: ['blue', 'gray', 'purple'], w: '1fr 180px 220px', rows: [
          [['はい、わかりました', 'hai, wakarimashita'], 'yes, understood', 'anyone at work'],
          [['いいですよ', 'ii desu yo'], 'sure', 'a senior to a junior'],
          [['かしこまりました', 'kashikomarimashita'], 'certainly', 'staff to customers'],
          [['すみません、ちょっと…', 'sumimasen, chotto…'], 'I’m afraid not', 'a soft no']] } },
      { at: ['すみません、〜はちょっと… (a soft no)'], head: ['断り方', 'ことわりかた', 'kotowarikata', 'saying no to a request'],
        say: 'Saying no to a request? Apologise, use <b>ちょっと難しい</b>, and <b>offer another option</b> with 〜でもいいですか.',
        v: 'talk', d: { fresh: 4, lines: [
          [1, ['明日までにこれ、お願いできますか。', 'あしたまでにこれ、おねがいできますか。', 'ashita made ni kore, onegai dekimasu ka.', 'Could you do this by tomorrow?']],
          [0, ['すみません、明日はちょっと難しいです。', 'すみません、あしたはちょっとむずかしいです。', 'sumimasen, ashita wa chotto muzukashii desu.', 'I’m sorry, tomorrow would be difficult.'], 'sad'],
          [0, ['金曜日まででもいいですか。', 'きんようびまででもいいですか。', 'kin’yōbi made demo ii desu ka.', 'Would Friday be all right?']],
          [1, ['いいですよ。金曜日でお願いします。', 'いいですよ。きんようびでおねがいします。', 'ii desu yo. kin’yōbi de onegai shimasu.', 'That’s fine. Friday, then.'], 'hap']] } },
      { at: ['# Avoid', '〜てあげましょうか to a senior'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common slips'],
        say: 'Two slips with seniors: a blunt <b>〜てくれ</b>, and offering help with <b>〜てあげる</b>, which sounds like a big favour.',
        v: 'pairs', d: { items: [
          [['部長、これを見てくれ。', 'ぶちょう、これをみてくれ。', 'buchō, kore o mite kure.'], ['部長、これを見ていただけませんか。', 'ぶちょう、これをみていただけませんか。', 'buchō, kore o mite itadakemasen ka.'], '見てくれ is a blunt command — never to a superior.'],
          [['原さん、手伝ってあげましょうか。', 'はらさん、てつだってあげましょうか。', 'Hara-san, tetsudatte agemashō ka.'], ['原さん、手伝いましょうか。', 'はらさん、てつだいましょうか。', 'Hara-san, tetsudaimashō ka.'], 'Just offer: <b>手伝いましょうか</b>.']] } },
      { at: ['〜ていただけませんか: could I ask you to … ?', '〜てもいいですか: may I … ?', 'すみませんが · お忙しいところすみません'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5200,
        say: 'Try it: a polite request, a permission question and a cushion.',
        v: 'gap', d: { items: [
          ['すみませんが、この資料をコピーして', 'いただけません', 'か。', 'すみませんが、このしりょうをコピーして＿＿か。', 'sumimasen ga, kono shiryō o kopī shite ___ ka.', 'Excuse me, could you copy this document for me?'],
          ['ここに座っても', 'いい', 'ですか。', 'ここにすわっても＿＿ですか。', 'koko ni suwatte mo ___ desu ka.', 'May I sit here?'],
          ['', 'お忙しい', 'ところすみません。', '＿＿ところすみません。', '___ tokoro sumimasen.', 'Sorry to bother you when you’re busy.']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n4-phone-calls': {
      facts: [['でございます', 'Very polite です (recognise)'], ['と申します', 'Humble “my name is” (recognise)'], ['少々お待ちください', 'One moment, please'],
        ['席を外しております', 'Away from the desk (recognise)'], ['失礼します', 'The polite way to end a call'], ['様 (さま)', 'Respectful title for callers and customers']],
      pitfalls: ['Answering a work call with もしもし.', 'Calling your own colleague 〜さん when speaking to an outsider.', 'Not repeating names and numbers back to check them.'],
      uses: ['Taking calls for colleagues at a Japanese office.', 'Calling a client to ask for a person.', 'Leaving a message when someone is out.'],
      interview: [{ q: 'A client calls for your manager, Mr Ito, who is out. What do you say?', a: '申し訳ありません。伊藤は今、席を外しております。 — no さん for your own manager, then offer to take a message.' }]
    },
    'n4-making-plans': {
      facts: [['〜ない？ / 〜ませんか', 'Casual / polite invitation'], ['行こう / 行きましょう', 'Casual / polite “let’s”'], ['都合がいい・悪い', 'Convenient / not convenient'],
        ['〜はちょっと…', 'A soft no'], ['了解', 'Got it (casual, in chat)']],
      pitfalls: ['A casual invitation to a senior.', 'A flat 行けません without a softener.', 'Using で with the time (六時で会う ✗ → 六時に会う).'],
      uses: ['After-work dinners (飲み会) and team lunches.', 'Fixing meeting times with clients.', 'Group chats about weekend plans.'],
      interview: [{ q: 'How do you decline your section chief’s invitation without being rude?', a: 'Apologise and soften: 申し訳ありません、その日はちょっと都合が悪くて…。 Then offer another day: 来週なら行けます。' }]
    },
    'n4-notices': {
      facts: [['N + のため', 'Because of … (formal, notices)'], ['禁止', 'Forbidden'], ['〜中', 'In the middle of: 工事中, 使用中'],
        ['〜ないでください', 'Please don’t'], ['まで / までに', 'Until / by (deadline)'], ['（月）〜（日）', 'Days of the week in brackets on dates']],
      pitfalls: ['Missing the ない in 〜ないでください and doing the opposite.', 'Reading までに as “until”.', 'Taking 準備中 (getting ready) to mean the shop is open.'],
      uses: ['Lift, power and fire-drill notices at the office.', 'Kitchen and meeting-room rules.', 'Shop signs and station boards.'],
      interview: [{ q: 'What four things do you scan for in a notice?', a: 'What is happening, when, why (often N + のため) and what you should do (〜てください / 〜ないでください).' }]
    },
    'n4-work-requests': {
      facts: [['〜てください', 'Polite instruction'], ['〜てくれませんか', 'Request to a peer'], ['〜ていただけませんか', 'Most polite request at N4'],
        ['〜てもいいですか', 'Asking permission'], ['クッション言葉', 'Cushion words: すみませんが, お忙しいところ']],
      pitfalls: ['Using 〜てください to a senior.', 'Offering help with 〜てあげましょうか to a superior.', 'Refusing with a flat いいえ instead of ちょっと難しいです.'],
      uses: ['Asking a senior to check your work.', 'Asking to leave early or take a day off.', 'Negotiating a deadline.'],
      interview: [{ q: 'Why is 〜ていただけませんか more polite than 〜てください?', a: 'It is a question in the negative potential, so it leaves the other person free to refuse, and いただく humbly puts you in the receiving position.' }]
    }
  });
})();
