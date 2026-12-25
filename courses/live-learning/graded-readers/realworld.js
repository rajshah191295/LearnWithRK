/* Japanese Through Stories track: Real world lessons (level 'pro'): stories as a work tool.
 * 1. an office story about a missed deadline (報連相), 2. a family sweet shop on a shopping street (reading a
 * business story with numbers), 3. writing a level-controlled story for new staff at a hotel.
 * Uses the story engine window.TGR from core.js (loaded first).
 * Every story and figure is original and fictional (Tsubaki-ya, Hotel Kazamidori and all people are made up);
 * the sales figures are checked below. Unofficial practice; not JLPT material.
 * CSS: core.css (shared) + realworld.css (every class and id starts with tgradedread-). */
(function () {
  'use strict';
  var T = window.TGR;
  if (!T) throw new Error('graded-readers realworld: core.js must load first');
  var lesson = T.lesson, fail = T.fail;
  var S = [];

  /* ======================= 1. The missed deadline (N3–N2) ======================= */
  var OF = [
    ['新人の陳さんは、金曜日までに見積書を作るよう頼まれていた。', 'しんじんのちんさんは、きんようびまでにみつもりしょをつくるようたのまれていた。', '', 'Chen, a new hire, had been asked to prepare a quote by Friday.'],
    ['ところが、木曜日の夜になっても、取引先からの数字がそろわなかった。', 'ところが、もくようびのよるになっても、とりひきさきからのすうじがそろわなかった。', '', 'But even by Thursday night, the figures from the client were still not all in.'],
    ['陳さんは一人で何とかしようと、だれにも言わずに残業を続けた。', 'ちんさんはひとりでなんとかしようと、だれにもいわずにざんぎょうをつづけた。', '', 'Trying to manage on his own, Chen kept working late without telling anyone.'],
    ['金曜日の朝、課長は「進み具合はどう？」とだけ聞いた。', 'きんようびのあさ、かちょうは「すすみぐあいはどう？」とだけきいた。', '', 'On Friday morning, the section manager only asked, “How’s it going?”'],
    ['正直に事情を話すと、課長はすぐ取引先に電話をかけ、締め切りを月曜日に延ばしてもらった。', 'しょうじきにじじょうをはなすと、かちょうはすぐとりひきさきにでんわをかけ、しめきりをげつようびにのばしてもらった。', '', 'When Chen explained honestly, the manager phoned the client at once and got the deadline moved to Monday.'],
    ['「困ったときは、早めに相談してね。それも仕事のうちだから。」', '「こまったときは、はやめにそうだんしてね。それもしごとのうちだから。」', '', '“When you’re stuck, talk to me early. That’s part of the job too.”']
  ];
  if (OF.length !== 6) fail('gr-pro-deadline', 'story length');
  S.push(lesson({
    level: 'pro', key: 'p1', id: 'gr-pro-deadline', title: 'Office Story: The Missed Deadline', pillar: 'Work story', stitle: '締め切り', wide: true, win: 5,
    tag: 'An N3–N2 office story about a new hire who works alone instead of asking for help. Read the workplace Japanese, then the unwritten rule behind it: <b>報連相</b>, report, inform, consult.',
    moral: 'At a Japanese workplace, an early 相談 beats a silent all-nighter',
    story: OF,
    notes: [
      '# Reading notes',
      '- 〜よう頼まれていた = had been asked to … (reported request)',
      '- ところが = however (something unexpected)',
      '- 何とかしよう = try to manage somehow',
      '- 〜とだけ聞いた = asked only …',
      '- 延ばしてもらった = got (the client) to extend it',
      '- それも仕事のうち = that is part of the job too',
      '',
      '# 報連相 (ho-ren-so)',
      '報告: report results and progress to your manager',
      '連絡: share facts with the people affected',
      '相談: ask for advice before a problem grows'
    ],
    steps: [
      { at: [1, '- 〜よう頼まれていた = had been asked to … (reported request)'], head: ['仕事の依頼', 'しごとのいらい', 'shigoto no irai', 'the request'],
        say: '<b>〜よう頼まれていた</b>: he had been asked to make a quote. The passive hides the asker, but in an office story it is almost always the boss.',
        v: 'page', d: { upto: 1, on: 1, words: [['新人', 'しんじん', 'shinjin', 'new hire'], ['見積書', 'みつもりしょ', 'mitsumorisho', 'a quote'], ['よう頼まれていた', 'ようたのまれていた', 'yō tanomarete ita', 'had been asked to']] } },
      { at: [2, 3, '- ところが = however (something unexpected)', '- 何とかしよう = try to manage somehow'], head: ['問題と判断', 'もんだいとはんだん', 'mondai to handan', 'the problem and the choice'],
        say: '<b>ところが</b> brings the problem: the client’s figures are late. Then the key choice: he decides to cope <b>alone</b>, without telling anyone.',
        v: 'page', d: { upto: 3, on: 3, words: [['取引先', 'とりひきさき', 'torihikisaki', 'client, business partner'], ['そろわない', '', 'sorowanai', 'not all in'], ['だれにも言わずに', 'だれにもいわずに', 'dare ni mo iwazu ni', 'without telling anyone']] } },
      { at: ['# 報連相 (ho-ren-so)', '報告: report results and progress to your manager', '連絡: share facts with the people affected', '相談: ask for advice before a problem grows'], head: ['報連相', 'ほうれんそう', 'hōrensō', 'report, inform, consult'],
        say: 'Japanese workplaces teach <b>報連相</b> to every new hire. Chen skipped the third one, <b>相談</b>: ask early, while there is still time to fix things.',
        v: 'cards', d: { on: 2, items: [
          { h: 'report', t: 'blue', big: '報告', n: 'Tell your manager the progress and results.' },
          { h: 'inform', t: 'green', big: '連絡', n: 'Share facts with everyone affected.' },
          { h: 'consult', t: 'red', big: '相談', n: 'Ask for advice <b>before</b> a problem grows.' }] } },
      { at: [4, '- 〜とだけ聞いた = asked only …'], head: ['短い質問の意味', 'みじかいしつもんのいみ', 'mijikai shitsumon no imi', 'what the short question means'],
        say: 'The manager only asks 「進み具合はどう？」. In context it means more: <b>is there anything you should tell me?</b> Reading a story trains this kind of listening.',
        v: 'page', d: { upto: 4, on: 4, words: [['課長', 'かちょう', 'kachō', 'section manager'], ['進み具合', 'すすみぐあい', 'susumiguai', 'progress'], ['とだけ聞いた', 'とだけきいた', 'to dake kiita', 'only asked']] } },
      { at: [5, '- 延ばしてもらった = got (the client) to extend it'], head: ['解決', 'かいけつ', 'kaiketsu', 'the fix'],
        say: 'One honest talk, one phone call, and the deadline moves to Monday. 延ばして<b>もらった</b>: the client did the favour, at the manager’s request.',
        v: 'page', d: { upto: 5, on: 5, words: [['正直に', 'しょうじきに', 'shōjiki ni', 'honestly'], ['事情', 'じじょう', 'jijō', 'the situation'], ['延ばしてもらった', 'のばしてもらった', 'nobashite moratta', 'got it extended']] } },
      { at: [2, 3, 4, 5], head: ['いつ相談するか', 'いつそうだんするか', 'itsu sōdan suru ka', 'when to consult'],
        say: 'Put the story on a timeline. The best moment to consult was <b>Thursday</b>, when the figures did not arrive, not Friday morning.',
        v: 'time', d: { ticks: ['Mon', 'Thu', 'Fri', 'next Mon'], marks: [
          [0, 'blue', 'asked to make the quote'], [1, 'red', 'figures missing: consult now'], [2, 'amber', 'deadline: the manager asks'], [3, 'green', 'new deadline']] } },
      { at: [6, '- それも仕事のうち = that is part of the job too'], head: ['先輩のことば', 'せんぱいのことば', 'senpai no kotoba', 'the manager’s words'],
        say: 'The story ends with the lesson in the manager’s own words: asking for help <b>is part of the job</b>. No scolding; the rule is shown, not preached.',
        v: 'page', d: { upto: 6, on: 6, words: [['困ったとき', 'こまったとき', 'komatta toki', 'when you are stuck'], ['早めに', 'はやめに', 'hayame ni', 'early, in good time'], ['仕事のうち', 'しごとのうち', 'shigoto no uchi', 'part of the job']] } },
      { at: [6], head: ['内容チェック', 'ないようチェック', 'naiyō chekku', 'comprehension check'],
        say: 'The question asks what the story teaches, not just what happened.',
        v: 'ask', d: { q: ['陳さんはどうすればよかったと考えられるか。', 'ちんさんはどうすればよかったとかんがえられるか。', '', 'What should Chen have done?'],
          o: [['週末も一人で残業を続ける', '', '', 'Keep working alone over the weekend'], ['取引先に直接文句を言う', '', '', 'Complain to the client directly'],
            ['数字がそろわないとわかった時点で課長に相談する', '', '', 'Consult the manager as soon as he knew the figures were late'], ['見積書を作らずに帰る', '', '', 'Go home without making the quote']], a: 2, ev: 6 } }
    ]
  }));

  /* ======================= 2. The sweet shop on the shopping street ======================= */
  var SH = [
    ['駅前に大きなコンビニができてから、「つばき屋」の客足は少しずつ減っていった。', 'えきまえにおおきなコンビニができてから、「つばきや」のきゃくあしはすこしずつへっていった。', '', 'Ever since a big convenience store opened by the station, fewer and fewer customers came to Tsubaki-ya.'],
    ['三代目の美咲は、売上の記録を見直して、あることに気づいた。', 'さんだいめのみさきは、うりあげのきろくをみなおして、あることにきづいた。', '', 'Misaki, the third-generation owner, went back over the sales records and noticed something.'],
    ['平日の売上は減っているが、週末の贈答用の注文はむしろ増えていたのだ。', 'へいじつのうりあげはへっているが、しゅうまつのぞうとうようのちゅうもんはむしろふえていたのだ。', '', 'Weekday sales were falling, but weekend orders for gifts had actually been rising.'],
    ['そこで美咲は、平日の営業時間を短くし、季節の詰め合わせに力を入れることにした。', 'そこでみさきは、へいじつのえいぎょうじかんをみじかくし、きせつのつめあわせにちからをいれることにした。', '', 'So Misaki decided to shorten weekday opening hours and focus on seasonal gift boxes.'],
    ['半年後、店の売上は以前の水準に戻り、ネット注文も始まった。', 'はんとしご、みせのうりあげはいぜんのすいじゅんにもどり、ネットちゅうもんもはじまった。', '', 'Six months later, sales were back to their earlier level, and online orders had started too.']
  ];
  /* monthly sales in 10,000 yen (fictional): [weekday, weekend] */
  var SALES = { before: [120, 60], after: [80, 75], now: [55, 125] };
  var tot = function (k) { return SALES[k][0] + SALES[k][1]; };
  if (tot('before') !== 180 || tot('after') !== 155 || tot('now') !== 180) fail('gr-pro-sweet-shop', 'sales data drifted');
  var TOTAL = 'total ';
  var DROP = Math.round((tot('before') - tot('after')) / tot('before') * 100);
  if (DROP !== 14) fail('gr-pro-sweet-shop', 'drop drifted');
  S.push(lesson({
    level: 'pro', key: 'p2', id: 'gr-pro-sweet-shop', title: 'The Sweet Shop on the Shopping Street', pillar: 'Business story', stitle: '商店街の和菓子屋', wide: true, win: 5,
    tag: 'A business story from a Japanese <b>shopping street</b> (商店街): a family sweet shop, a new convenience store and a sales record. Read the data words (<b>減る・増える・むしろ</b>) and check the story against the numbers.',
    moral: 'Business stories turn on data words: 減る, 増える, むしろ. Check them against the numbers',
    story: SH,
    notes: [
      '# Reading notes',
      '- 客足 = customer traffic, how many people come in',
      '- 〜ていった = kept changing over time',
      '- 三代目 = third generation (of a family business)',
      '- むしろ = rather, on the contrary',
      '- 〜のだ = explains a discovery: “that was it”',
      '- そこで = so, therefore (a decision follows)',
      '- 〜に力を入れる = put effort into, focus on',
      '',
      '# The numbers (monthly sales, ¥10,000)',
      'before: weekday 120 + weekend 60 = 180',
      'after the store: 80 + 75 = 155 (about 14% down)',
      'six months on: 55 + 125 = 180'
    ],
    steps: [
      { at: [1, '- 客足 = customer traffic, how many people come in', '- 〜ていった = kept changing over time'], head: ['商店街の変化', 'しょうてんがいのへんか', 'shōtengai no henka', 'a changing shopping street'],
        say: 'A familiar Japanese story: a convenience store opens by the station, and the old shop’s <b>客足</b> (foot traffic) slowly falls. 減って<b>いった</b> = kept falling.',
        v: 'page', d: { upto: 1, on: 1, words: [['駅前', 'えきまえ', 'ekimae', 'in front of the station'], ['客足', 'きゃくあし', 'kyakuashi', 'customer traffic'], ['減っていった', 'へっていった', 'hette itta', 'kept falling']] } },
      { at: [2, '- 三代目 = third generation (of a family business)'], head: ['記録を見直す', 'きろくをみなおす', 'kiroku o minaosu', 'going back to the records'],
        say: 'The heroine is the <b>third generation</b> (三代目) of the family. Instead of guessing, she goes back to the sales records.',
        v: 'page', d: { upto: 2, on: 2, words: [['三代目', 'さんだいめ', 'sandaime', 'third generation'], ['売上', 'うりあげ', 'uriage', 'sales'], ['見直して', 'みなおして', 'minaoshite', 'looking again']] } },
      { at: ['# The numbers (monthly sales, ¥10,000)', 'before: weekday 120 + weekend 60 = 180', 'after the store: 80 + 75 = 155 (about 14% down)'], head: ['数字を見る', 'すうじをみる', 'sūji o miru', 'looking at the numbers'],
        say: 'Total sales fell from 180 to 155, about <b>14%</b>. But split by day type, the picture changes: weekdays dropped, weekends <b>grew</b>.',
        v: 'bars', d: { max: 130, unit: '', groups: [
          { h: 'before the store', bars: [['weekday', SALES.before[0], 'blue'], ['weekend', SALES.before[1], 'amber']], total: TOTAL + tot('before') },
          { h: 'after the store', bars: [['weekday', SALES.after[0], 'blue'], ['weekend', SALES.after[1], 'amber']], total: TOTAL + tot('after') }],
          note: 'Monthly sales, ¥10,000 (fictional figures).' } },
      { at: [3, '- むしろ = rather, on the contrary', '- 〜のだ = explains a discovery: “that was it”'], head: ['むしろ · 発見', 'むしろ · はっけん', 'mushiro · hakken', 'むしろ: the discovery'],
        say: 'Line 3 says it in words: weekday sales fall, but gift orders <b>むしろ</b> (on the contrary) rise. The closing <b>のだ</b> marks it as the discovery.',
        v: 'page', d: { upto: 3, on: 3, words: [['平日', 'へいじつ', 'heijitsu', 'weekdays'], ['贈答用', 'ぞうとうよう', 'zōtō-yō', 'for gifts'], ['むしろ', '', 'mushiro', 'rather, on the contrary']] } },
      { at: [4, '- そこで = so, therefore (a decision follows)', '- 〜に力を入れる = put effort into, focus on'], head: ['決断', 'けつだん', 'ketsudan', 'the decision'],
        say: '<b>そこで</b> signals a decision based on what came before: shorter weekday hours, and more effort on <b>seasonal gift boxes</b>. 〜ことにした = decided to.',
        v: 'page', d: { upto: 4, on: 4, words: [['営業時間', 'えいぎょうじかん', 'eigyō jikan', 'opening hours'], ['詰め合わせ', 'つめあわせ', 'tsumeawase', 'assorted gift box'], ['力を入れる', 'ちからをいれる', 'chikara o ireru', 'focus on']] } },
      { at: [5, 'six months on: 55 + 125 = 180'], head: ['半年後', 'はんとしご', 'hantoshi go', 'six months later'],
        say: 'Six months on, sales are back at <b>180</b>. The mix is new: weekends now bring most of the money. 以前の水準 = the earlier level.',
        v: 'bars', d: { max: 130, unit: '', groups: [
          { h: 'after the store', bars: [['weekday', SALES.after[0], 'blue'], ['weekend', SALES.after[1], 'amber']], total: TOTAL + tot('after') },
          { h: 'six months on', bars: [['weekday', SALES.now[0], 'blue'], ['weekend', SALES.now[1], 'amber']], total: TOTAL + tot('now') }],
          note: 'Same total as before, built in a different way.' } },
      { at: ['- 客足 = customer traffic, how many people come in', '- 〜に力を入れる = put effort into, focus on'], head: ['商売の言葉', 'しょうばいのことば', 'shōbai no kotoba', 'shop and business words'],
        say: 'Business stories reuse a small set of words. Learn them once and news about Japanese shops and companies gets much easier.',
        v: 'words', d: { t: 'amber', items: [
          ['売上', 'うりあげ', 'uriage', 'sales'], ['客足', 'きゃくあし', 'kyakuashi', 'customer traffic'], ['常連客', 'じょうれんきゃく', 'jōrenkyaku', 'regular customer'], ['贈答用', 'ぞうとうよう', 'zōtō-yō', 'for gifts'],
          ['商店街', 'しょうてんがい', 'shōtengai', 'shopping street'], ['老舗', 'しにせ', 'shinise', 'long-established shop'], ['営業時間', 'えいぎょうじかん', 'eigyō jikan', 'opening hours'], ['水準', 'すいじゅん', 'suijun', 'level, standard']] } },
      { at: [3], head: ['内容チェック', 'ないようチェック', 'naiyō chekku', 'comprehension check'],
        say: 'What exactly did Misaki notice? The answer is in line 3, and the bar chart agrees with it.',
        v: 'ask', d: { q: ['美咲が気づいたことは何か。', 'みさきがきづいたことはなにか。', '', 'What did Misaki notice?'],
          o: [['コンビニの売上が減っていた', '', '', 'The convenience store’s sales were falling'], ['平日の客が増えていた', '', '', 'Weekday customers were increasing'],
            ['ネット注文が一番多かった', '', '', 'Online orders were the biggest'], ['週末の贈答用の注文が増えていた', '', '', 'Weekend gift orders were rising']], a: 3, ev: 3 } }
    ]
  }));

  /* ======================= 3. Writing a graded story for new staff ======================= */
  var HT = [
    ['アナさんは、今日からホテルで働きます。', 'アナさんは、きょうからホテルではたらきます。', 'Ana-san wa, kyō kara hoteru de hatarakimasu.', 'Ana starts working at the hotel today.'],
    ['先輩の森さんが、ホテルの中を案内してくれました。', 'せんぱいのもりさんが、ホテルのなかをあんないしてくれました。', 'Senpai no Mori-san ga, hoteru no naka o annai shite kuremashita.', 'Her senior colleague Mr Mori showed her around the hotel.'],
    ['「ここが非常口です。火事のときは、ここから出ます。」', '「ここがひじょうぐちです。かじのときは、ここからでます。」', '“Koko ga hijōguchi desu. Kaji no toki wa, koko kara demasu.”', '“This is an emergency exit. In a fire, we go out here.”'],
    ['「火事のときは、エレベーターを使いません。階段を使います。」', '「かじのときは、エレベーターをつかいません。かいだんをつかいます。」', '“Kaji no toki wa, erebētā o tsukaimasen. Kaidan o tsukaimasu.”', '“In a fire, we don’t use the lift. We use the stairs.”'],
    ['アナさんはメモを取って、もう一度一人で歩いてみました。', 'アナさんはメモをとって、もういちどひとりであるいてみました。', 'Ana-san wa memo o totte, mō ichido hitori de aruite mimashita.', 'Ana took notes and walked the route once more on her own.']
  ];
  /* known-word coverage of two drafts (fictional counts): [words, unknown words] */
  var DRAFTS = { first: [150, 12], second: [150, 3] };
  var cov = function (k) { return Math.round((DRAFTS[k][0] - DRAFTS[k][1]) / DRAFTS[k][0] * 100); };
  if (cov('first') !== 92 || cov('second') !== 98) fail('gr-pro-write-story', 'coverage drifted');
  if (DRAFTS.first.join() !== '150,12' || DRAFTS.second.join() !== '150,3') fail('gr-pro-write-story', 'draft counts drifted');
  S.push(lesson({
    level: 'pro', key: 'p3', id: 'gr-pro-write-story', title: 'Writing a Graded Story for New Staff', pillar: 'Work project', stitle: 'ホテルの一日目',
    tag: 'A real task: a fictional hotel, Hotel Kazamidori, needs a short safety story for new staff at about N4. Rewrite manual Japanese into <b>level-controlled</b> Japanese, check the <b>known-word coverage</b>, and test it with readers.',
    moral: 'Control the level, repeat the key words, and test the story on real readers',
    story: HT,
    notes: [
      '# The brief',
      'Reader: new staff at about N4 · Goal: know the fire exits',
      'Length: one page · New words: as few as possible',
      '',
      '# Level-control checklist',
      '- One idea per sentence, short sentences',
      '- Grammar from the target level only',
      '- Furigana on kanji above the level',
      '- Repeat key words: 非常口, 火事のとき',
      '- Aim for about 98% known words',
      '- Test with two or three real readers'
    ],
    steps: [
      { at: ['# The brief', 'Reader: new staff at about N4 · Goal: know the fire exits', 'Length: one page · New words: as few as possible'], head: ['依頼', 'いらい', 'irai', 'the brief'],
        say: 'The job: Hotel Kazamidori (fictional) hires staff from abroad. The safety manual is written at about N2. They need a <b>one-page story</b> new staff can read on day one.',
        v: 'cards', d: { items: [
          { h: 'reader', t: 'blue', big: 'N4', n: 'New staff, about N4 level' },
          { h: 'goal', t: 'green', big: '非常口', n: 'Know where the fire exits are' },
          { h: 'limit', t: 'amber', big: '1 page', n: 'Short, few new words' }] } },
      { at: ['- One idea per sentence, short sentences', '- Grammar from the target level only'], head: ['書き直す', 'かきなおす', 'kakinaosu', 'rewriting'],
        say: 'Manual style packs everything into one formal noun phrase. Rewrite it as a short, friendly sentence with <b>N4 grammar</b>: どこにあるか, 〜ておきましょう.',
        v: 'flow', d: { fh: 'manual (about N2)', from: ['非常口の位置を事前に確認しておくこと。', 'ひじょうぐちのいちをじぜんにかくにんしておくこと。', '', 'Confirm the location of the emergency exits in advance.'],
          via: ['short + friendly', 'N4 grammar'], th: 'story (about N4)', to: ['仕事の前に、非常口がどこにあるか見ておきましょう。', 'しごとのまえに、ひじょうぐちがどこにあるかみておきましょう。', '', 'Before work, let’s go and see where the emergency exits are.'], t: 'green' } },
      { at: ['# Level-control checklist', '- One idea per sentence, short sentences', '- Grammar from the target level only', '- Furigana on kanji above the level', '- Repeat key words: 非常口, 火事のとき'], head: ['レベル調整', 'レベルちょうせい', 'reberu chōsei', 'level control'],
        say: 'Four controls decide the level of a text. Writers of graded readers adjust all four at once, not only the vocabulary.',
        v: 'rows', d: { cols: ['control', 'for N4 readers'], ct: ['purple', 'gray'], w: '240px 1fr', rows: [
          ['Sentence length', 'One idea per sentence; split long ones'],
          ['Grammar', 'です・ます, て form, 〜とき, 〜てみる'],
          ['Kanji', 'Furigana on anything above N4 (非常口)'],
          ['Vocabulary', 'Few new words, each repeated several times']] } },
      { at: ['- Aim for about 98% known words'], head: ['既知語率', 'きちごりつ', 'kichigoritsu', 'known-word coverage'],
        say: 'Count unknown words. Reading research often puts comfortable reading at about <b>98%</b> known words. Draft 1 is at 92%: too many new words.',
        v: 'bars', d: { max: 100, unit: '%', groups: [
          { h: 'draft 1 · 12 new words in 150', bars: [['known', cov('first'), 'amber']] },
          { h: 'draft 2 · 3 new words in 150', bars: [['known', cov('second'), 'green']] }],
          note: 'Draft 2 cut nine new words: easy words in, one key word (<b>非常口</b>) kept and repeated.' } },
      { at: [1, 2], head: ['完成した話', 'かんせいしたはなし', 'kansei shita hanashi', 'the finished story'],
        say: 'The result reads like a story, not a rule list: a <b>person</b> (Ana), a <b>guide</b> (Mr Mori) and a walk through the hotel. People remember stories better than rules.',
        v: 'page', d: { upto: 2, on: 2, words: [['先輩', 'せんぱい', 'senpai', 'senior colleague'], ['案内してくれました', 'あんないしてくれました', 'annai shite kuremashita', 'showed (her) around']] } },
      { at: [3, 4, '- Repeat key words: 非常口, 火事のとき'], head: ['大事な言葉をくり返す', 'だいじなことばをくりかえす', 'daiji na kotoba o kurikaesu', 'repeating the key words'],
        say: 'The safety rules come in dialogue, and the key phrase <b>火事のときは</b> appears twice. Repetition teaches the new word without a glossary.',
        v: 'page', d: { upto: 4, on: 4, words: [['非常口', 'ひじょうぐち', 'hijōguchi', 'emergency exit'], ['火事のとき', 'かじのとき', 'kaji no toki', 'in a fire'], ['階段', 'かいだん', 'kaidan', 'stairs']] } },
      { at: [5, '- Test with two or three real readers'], head: ['読者で試す', 'どくしゃでためす', 'dokusha de tamesu', 'testing with readers'],
        say: 'The story ends with Ana practising alone, the behaviour the hotel wants. Last step for the writer: give it to <b>two or three real readers</b> and ask what they would do in a fire.',
        v: 'page', d: { upto: 5, on: 5, words: [['メモを取って', 'メモをとって', 'memo o totte', 'taking notes'], ['歩いてみました', 'あるいてみました', 'aruite mimashita', 'tried walking it']] } },
      { at: ['- Grammar from the target level only'], head: ['レベル判定', 'レベルはんてい', 'reberu hantei', 'which version fits N4?'],
        say: 'A quick check like the ones you would run on a draft: which sentence fits <b>N4 readers</b> best?',
        v: 'ask', d: { q: ['N4の新人スタッフに一番合う文はどれか。', 'エヌよんのしんじんスタッフにいちばんあうぶんはどれか。', '', 'Which sentence best suits new staff at N4?'],
          o: [['非常時には昇降機の使用を禁ずる。', '', '', 'Use of the lift is prohibited in an emergency (very formal).'], ['火事のときは、エレベーターを使いません。', '', '', 'In a fire, we don’t use the lift.'],
            ['火災発生時におけるエレベーターの使用は控えること。', '', '', 'Refrain from using the lift in a fire (manual style).'], ['エレベーター使用不可（火災時）', '', '', 'Lift: no use (in a fire) (a notice label).']], a: 1, ev: 4 } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gr-pro-deadline': {
      facts: [['報連相 (hōrensō)', 'Report, inform, consult: a basic habit taught to new employees in many Japanese companies'],
        ['見積書', 'A quote (estimate) sent to a client before an order'],
        ['取引先', 'A business partner or client company'],
        ['課長 / 部長', 'Section manager / department head: common titles, used instead of names']],
      pitfalls: ['Trying to fix everything alone to look capable. In many Japanese teams, a late surprise hurts trust more than an early question.',
        'Reading 「進み具合はどう？」 as small talk. From a manager near a deadline it is a real request for a status update.'],
      uses: ['Onboarding: short office stories are a common way to teach workplace habits to new hires.',
        'Status messages: 〜の件でご相談があります (I would like to consult you about …) opens an early 相談.'],
      interview: [{ q: 'What does 報連相 mean, and which part did Chen miss?', a: '報告 is reporting progress, 連絡 is sharing facts, 相談 is asking for advice. Chen missed 相談: he should have raised the late figures on Thursday, while the manager could still act.' }]
    },
    'gr-pro-sweet-shop': {
      facts: [['商店街 (shōtengai)', 'A shopping street of small local shops, often near a station'],
        ['和菓子屋', 'A shop selling Japanese sweets such as daifuku, dorayaki and seasonal sweets'],
        ['贈答 (zōtō)', 'Gift-giving; seasonal gifts such as お中元 (summer) and お歳暮 (year end) are a long-standing custom'],
        ['三代目', 'The third generation running a family business']],
      pitfalls: ['Reading only the total. The story turns on the split between weekdays and weekends.',
        'Missing むしろ. It reverses what you expect: not “also falling” but “actually rising”.'],
      uses: ['Business news and case studies about Japanese companies use the same words: 売上, 客足, 水準, 力を入れる.',
        'Market research: small shops in Japan often compete with convenience stores by focusing on gifts and seasonal products.'],
      interview: [{ q: 'Total sales fell about 14%. Why did Misaki not simply try to win back weekday customers?', a: 'Because the records showed where demand was growing: weekend gift orders. She moved effort there, cut costly weekday hours and got back to the old total with a new mix.' }]
    },
    'gr-pro-write-story': {
      facts: [['Known-word coverage', 'The share of words in a text the reader already knows; reading research often cites about 98% for comfortable reading'],
        ['Level control', 'Choosing sentence length, grammar, kanji and vocabulary for one reader level'],
        ['ふりがな', 'Small kana written over (or after) kanji to show the reading'],
        ['Readability test', 'Checking a draft with real readers: can they answer what to do?']],
      pitfalls: ['Simplifying only the words but keeping manual-style grammar (〜における, 〜こと). The sentence stays hard.',
        'Leaving safety content vague to keep it easy. Keep the key action exact: use the stairs, not the lift. For real safety rules, check your building’s official procedures.'],
      uses: ['Onboarding and safety training for staff from abroad in hotels, factories, care homes and shops in Japan.',
        'Writing easy Japanese (やさしい日本語) versions of notices, emails and manuals.'],
      interview: [{ q: 'How would you check that a graded story really fits N4?', a: 'Compare the grammar and kanji with an N4 list, count unknown words and aim for about 98% coverage, add furigana above the level, then test with two or three N4 readers and fix anything they misread.' }]
    }
  });
})();
