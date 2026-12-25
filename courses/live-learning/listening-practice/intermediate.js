/* Japanese Listening Practice track: Intermediate lessons (level 'mid'): station announcements, taking a phone
 * message, casual talk between friends. Uses the stage engine window.TLP from core.js (loaded first).
 * Japanese is shown with a kana reading, Hepburn romaji and an English meaning.
 * Every dialogue and announcement is original, written for this track. Not JLPT material.
 * People, companies, stations and phone numbers are fictional examples.
 * CSS: core.css (shared; every class and id starts with tlisteningp-). */
(function () {
  'use strict';
  var T = window.TLP;
  if (!T) throw new Error('listening-practice intermediate: core.js must load first');
  var lesson = T.lesson, fail = T.fail;
  var S = [];

  /* ======================= 1. Station announcements ======================= */
  (function () {
    var PA = ['駅の放送', 'Station PA', 'amber', 2, 0];
    var N1 = ['まもなく、2番線に、快速、星野町行きが参ります。', 'まもなく、にばんせんに、かいそく、ほしのちょうゆきがまいります。', 'mamonaku, ni-bansen ni, kaisoku, Hoshinochō-yuki ga mairimasu.', 'The rapid train for Hoshinochō will soon arrive at platform 2.'];
    var N2 = ['危ないですから、黄色い線の内側までお下がりください。', 'あぶないですから、きいろいせんのうちがわまでおさがりください。', 'abunai desu kara, kiiroi sen no uchigawa made osagari kudasai.', 'For your safety, please stand behind the yellow line.'];
    var N3 = ['ただいま、信号の確認を行っているため、電車が十分ほど遅れております。', 'ただいま、しんごうのかくにんをおこなっているため、でんしゃがじゅっぷんほどおくれております。', 'tadaima, shingō no kakunin o okonatte iru tame, densha ga juppun hodo okurete orimasu.', 'Trains are running about ten minutes late because of a signal check.'];
    var N4 = ['お急ぎのところ、ご迷惑をおかけしております。', 'おいそぎのところ、ごめいわくをおかけしております。', 'oisogi no tokoro, gomeiwaku o okake shite orimasu.', 'We apologise for the trouble when you are in a hurry.'];
    var W1 = [
      [['まもなく、', 'まもなく、', 'mamonaku', 'soon'], 'Soon', 'gray'],
      [['2番線に、', 'にばんせんに、', 'ni-bansen ni', 'at platform 2'], 'Platform 2', 'blue'],
      [['快速、星野町行きが', 'かいそく、ほしのちょうゆきが', 'kaisoku, Hoshinochō-yuki ga', 'the rapid for Hoshinochō'], 'Rapid · Hoshinochō', 'purple'],
      [['参ります。', 'まいります。', 'mairimasu', 'is coming'], 'Arrives', 'gray']];
    var W2 = [
      [['ただいま、', 'ただいま、', 'tadaima', 'right now'], 'Now', 'gray'],
      [['信号の確認を行っているため、', 'しんごうのかくにんをおこなっているため、', 'shingō no kakunin o okonatte iru tame', 'because of a signal check'], 'Reason: signal check', 'amber'],
      [['電車が十分ほど', 'でんしゃがじゅっぷんほど', 'densha ga juppun hodo', 'trains, about ten minutes'], 'About 10 min', 'red'],
      [['遅れております。', 'おくれております。', 'okurete orimasu', 'are late'], 'Late', 'gray']];
    if (W1.map(function (s) { return s[0][0]; }).join('') !== N1[0] || W2.map(function (s) { return s[0][0]; }).join('') !== N3[0]) fail('announcements', 'segments do not join into the announcement');
    var MEMO = [['Platform', '2番線'], ['Train', '快速 (rapid)'], ['Bound for', '星野町'], ['When', 'まもなく (soon)'], ['Delay', '約10分', 'red'], ['Reason', '信号の確認', 'amber']];
    var HEAD = ['駅のアナウンス', 'えきのアナウンス', 'eki no anaunsu', 'station announcements'];
    S.push(lesson({
      level: 'mid', key: 'm1', id: 'announcements', title: 'Station Announcements', pillar: 'Announcements', file: 'announcements.md',
      tag: 'Station announcements are fixed patterns. Catch four slots: <b>platform</b>, <b>train type</b>, <b>destination</b> and <b>status</b>.',
      moral: 'Fill four slots: platform, train, destination, status. The formal verbs are just packaging.',
      cast: [PA],
      code: [
        '# Four slots',
        'Platform 〜番線 · Train type 快速 · Destination 〜行き · Status 遅れ',
        '',
        '# Script · 駅の放送 (1)',
        N1[0],
        N2[0],
        '',
        '# Script · 駅の放送 (2)',
        N3[0],
        N4[0],
        '',
        '# Key words',
        'まもなく = soon · 〜番線 = platform no. · 〜行き = bound for',
        '参ります = formal “comes” · お下がりください = please step back',
        '',
        '# Train types (names vary by railway)',
        '各駅停車 = every stop · 快速 = rapid · 特急 = limited express',
        '',
        '# Formal verbs',
        '来ます → 参ります · 遅れています → 遅れております'
      ],
      steps: [
        { at: ['# Four slots', 'Platform 〜番線 · Train type 快速 · Destination 〜行き · Status 遅れ'], head: HEAD, t: 'amber',
          say: 'Station announcements follow a fixed pattern. Listen for four slots: <b>platform</b>, <b>train type</b>, <b>destination</b> and <b>status</b>.',
          v: 'cards', d: { items: [
            { h: 'Where', s: ['〜番線', '〜ばんせん', '-bansen', 'Platform number'], t: 'blue' },
            { h: 'Which train', s: ['快速', 'かいそく', 'kaisoku', 'Rapid'], t: 'purple' },
            { h: 'Going to', s: ['〜行き', '〜ゆき', '-yuki', 'Bound for …'], t: 'green' },
            { h: 'Status', s: ['遅れ', 'おくれ', 'okure', 'Delay'], t: 'red' }] } },
        { at: [N1[0]], head: HEAD, t: 'amber',
          say: 'First listen, no script: the announcement splits into chunks. <b>2番線</b>, <b>快速</b> and <b>星野町行き</b> fill three slots at once.',
          v: 'wave', d: { pass: 'Announcement · script hidden', segs: W1, caught: [[0, 'まもなく', 'gray'], [1, '2番線', 'blue'], [2, '快速', 'purple'], [2, '星野町行き', 'green']] } },
        { at: [N1[0]], head: HEAD, t: 'amber',
          say: 'Write the slots on your memo as soon as they come. <b>まもなく</b> (soon) tells you the train is about to arrive.',
          v: 'split', d: { lw: 440,
            l: { v: 'talk', d: { lines: [[0, N1, '', ['2番線', '快速', '星野町行き']]] } },
            r: { v: 'memo', d: { title: 'Station memo', fields: MEMO, filled: 4, fresh: 4 } } } },
        { at: ['# Key words', 'まもなく = soon · 〜番線 = platform no. · 〜行き = bound for', '参ります = formal “comes” · お下がりください = please step back'],
          head: ['キーワード', '', 'kīwādo', 'key words'], t: 'amber',
          say: 'Five words carry most station announcements. Learn them by ear and the rest becomes background.',
          v: 'rows', d: { cols: ['Word', 'Reading', 'Meaning'], ct: ['purple', 'gray', 'blue'], w: '190px 230px 1fr', rows: [
            ['まもなく', ['まもなく', 'mamonaku'], 'Soon'], ['〜番線', ['〜ばんせん', '-bansen'], 'Platform number'], ['〜行き', ['〜ゆき', '-yuki'], 'Bound for …'],
            ['参ります', ['まいります', 'mairimasu'], 'Comes (formal)'], ['お下がりください', ['おさがりください', 'osagari kudasai'], 'Please step back']] } },
        { at: [N2[0]], head: ['安全のお願い', 'あんぜんのおねがい', 'anzen no onegai', 'a safety request'], t: 'amber',
          say: 'This line follows almost every arrival. <b>黄色い線の内側</b> is the safe side of the line: step back.',
          v: 'talk', d: { lines: [[0, N2, '', ['黄色い線の内側', 'お下がりください']]],
            note: 'Some stations say <b>点字ブロック</b> (tactile paving) instead of 黄色い線. The meaning is the same.' } },
        { at: [N3[0]], head: ['遅れのお知らせ', 'おくれのおしらせ', 'okure no oshirase', 'a delay notice'], t: 'red',
          say: 'A delay notice has its own pattern: <b>reason</b> (〜ため) first, then <b>how long</b>, then <b>遅れております</b>.',
          v: 'wave', d: { pass: 'Delay notice · script hidden', segs: W2, caught: [[1, '信号', 'amber'], [2, '十分', 'red'], [3, '遅れて', 'gray']] } },
        { at: [N3[0], N4[0]], head: ['遅れのお知らせ', 'おくれのおしらせ', 'okure no oshirase', 'a delay notice'], t: 'red',
          say: 'Add the delay and its reason to the memo. The apology after it (<b>ご迷惑をおかけしております</b>) carries no new facts.',
          v: 'split', d: { lw: 440,
            l: { v: 'talk', d: { fresh: 2, lines: [[0, N3, '', ['十分ほど', '遅れております']], [0, N4, '', []]] } },
            r: { v: 'memo', d: { title: 'Station memo', fields: MEMO, filled: 6, fresh: 2 } } } },
        { at: ['# Train types (names vary by railway)', '各駅停車 = every stop · 快速 = rapid · 特急 = limited express'],
          head: ['電車の種類', 'でんしゃのしゅるい', 'densha no shurui', 'train types'], t: 'purple',
          say: 'The train type decides whether it stops at <b>your</b> station. A rapid or limited express skips stations.',
          v: 'cards', d: { on: 1, items: [
            { h: 'Every stop', s: ['各駅停車', 'かくえきていしゃ', 'kakueki teisha', 'Local train'], t: 'gray', n: 'Stops at every station.' },
            { h: 'Rapid', s: ['快速', 'かいそく', 'kaisoku', 'Rapid train'], t: 'purple', n: 'Skips some stations.' },
            { h: 'Limited express', s: ['特急', 'とっきゅう', 'tokkyū', 'Limited express'], t: 'amber', n: 'Few stops; often needs an extra ticket.' }],
            note: 'Names and rules differ between railway companies: check the board at your station.' } },
        { at: ['# Formal verbs', '来ます → 参ります · 遅れています → 遅れております'], head: ['丁寧な言い方', 'ていねいないいかた', 'teinei na iikata', 'formal wording'], t: 'amber',
          say: 'Announcements use <b>formal verbs</b>: 参ります for 来ます, 〜ております for 〜ています. Same meaning, more formal sound.',
          v: 'flow', d: { from: ['電車が来ます。', 'でんしゃがきます。', 'densha ga kimasu.', 'The train is coming.'], to: ['電車が参ります。', 'でんしゃがまいります。', 'densha ga mairimasu.', 'The train is coming (formal).'],
            fh: 'Everyday', th: 'Announcement', via: ['来ます → 参ります', 'formal'], t: 'amber', fm: ['来ます'], tm: ['参ります'], chips: ['遅れております', 'ございます', 'お下がりください'] } }
      ]
    }));
  })();

  /* ======================= 2. Taking a phone message ======================= */
  (function () {
    var YAMA = ['山下', 'Caller', 'purple', 1, 0], AOI = ['あおい', 'Reception', 'blue', 0, 1];
    var TEL = '03-5550-0142', TEL_KANA = 'ゼロさんの、ごーごーごーゼロの、ゼロいちよんに';
    var Y1 = ['お世話になっております。ミナト物流の山下と申します。', 'おせわになっております。ミナトぶつりゅうのやましたともうします。', 'osewa ni natte orimasu. Minato Butsuryū no Yamashita to mōshimasu.', 'Thank you for your business. This is Yamashita from Minato Logistics.'];
    var Y2 = ['営業部の木村様はいらっしゃいますか。', 'えいぎょうぶのきむらさまはいらっしゃいますか。', 'eigyō-bu no Kimura-sama wa irasshaimasu ka.', 'Is Mr Kimura of the sales team there?'];
    var A1 = ['申し訳ございません。木村はただいま席を外しております。', 'もうしわけございません。きむらはただいませきをはずしております。', 'mōshiwake gozaimasen. Kimura wa tadaima seki o hazushite orimasu.', 'I’m sorry, Kimura is away from his desk right now.'];
    var Y3 = ['では、明日の打ち合わせを、二時から三時半に変更していただきたいとお伝えください。', 'では、あしたのうちあわせを、にじからさんじはんにへんこうしていただきたいとおつたえください。', 'dewa, ashita no uchiawase o, niji kara sanji-han ni henkō shite itadakitai to otsutae kudasai.', 'Then please tell him I’d like to move tomorrow’s meeting from 2:00 to 3:30.'];
    var A2 = ['かしこまりました。念のため、お電話番号をいただけますか。', 'かしこまりました。ねんのため、おでんわばんごうをいただけますか。', 'kashikomarimashita. nen no tame, odenwa bangō o itadakemasu ka.', 'Certainly. Just in case, may I have your phone number?'];
    var Y4 = [TEL + 'です。', TEL_KANA + 'です。', 'zero-san no, gō-gō-gō-zero no, zero-ichi-yon-ni desu.', 'It’s ' + TEL + '.'];
    var A3 = ['復唱いたします。' + TEL + '、ミナト物流の山下様ですね。', 'ふくしょういたします。' + TEL_KANA + '、ミナトぶつりゅうのやましたさまですね。', 'fukushō itashimasu. zero-san no, gō-gō-gō-zero no, zero-ichi-yon-ni, Minato Butsuryū no Yamashita-sama desu ne.', 'Let me repeat: ' + TEL + ', Mr Yamashita of Minato Logistics.'];
    var A4 = ['木村が戻りましたら、申し伝えます。', 'きむらがもどりましたら、もうしつたえます。', 'Kimura ga modorimashitara, mōshitsutaemasu.', 'I will give Kimura the message when he is back.'];
    var DIG = '0142'.split('').map(function (d) { return { 0: 'ゼロ', 1: 'いち', 2: 'に', 4: 'よん' }[d]; }).join('');
    if (DIG !== 'ゼロいちよんに' || TEL_KANA.indexOf(DIG) < 0) fail('phone-message', 'phone number reading drifted');
    var MEMO = [['For', '木村さん (営業部)'], ['From', 'ミナト物流 · 山下様'], ['Message', '明日の打ち合わせ 2:00 → 3:30', 'amber'], ['Call back', TEL, 'blue'], ['Taken by', 'あおい']];
    var HEAD = ['電話の伝言', 'でんわのでんごん', 'denwa no dengon', 'a phone message'];
    S.push(lesson({
      level: 'mid', key: 'm2', id: 'phone-message', title: 'Taking a Phone Message', pillar: 'Phone', file: 'phone-message.md',
      tag: 'A business call for someone who is out: fill <b>five slots</b> on a message memo and read the number back.',
      moral: 'Five slots: for whom, from whom, what, a number, and you. Read the number back.',
      cast: [YAMA, AOI],
      code: [
        '# Message memo · 伝言メモ',
        'For · From · Message · Call back · Taken by',
        '',
        '# Script · 電話で',
        '山下: ' + Y1[0], '山下: ' + Y2[0], 'あおい: ' + A1[0], '山下: ' + Y3[0],
        'あおい: ' + A2[0], '山下: ' + Y4[0], 'あおい: ' + A3[0], 'あおい: ' + A4[0],
        '',
        '# My side, their side',
        'To an outside caller: 木村 (no さん) · their person: 木村様',
        '',
        '# Phone numbers',
        '0 = ゼロ · 2 = にー · 5 = ごー · “-” = の',
        '',
        '# Phrases',
        'お世話になっております · 席を外しております',
        '申し伝えます · 復唱いたします · 念のため'
      ],
      steps: [
        { at: ['# Message memo · 伝言メモ', 'For · From · Message · Call back · Taken by'], head: HEAD, t: 'blue',
          say: 'Before the call even starts, picture the memo. Five slots: <b>for whom</b>, <b>from whom</b>, the <b>message</b>, a <b>number</b>, and your name.',
          v: 'memo', d: { title: 'While you were out · 伝言メモ', fields: MEMO, filled: 0, note: 'Empty slots tell you what to listen for.' } },
        { at: ['山下: ' + Y1[0], '山下: ' + Y2[0]], head: HEAD, t: 'blue',
          say: 'The caller gives the <b>company</b> and <b>name</b> first, then the person they want. Write both at once.',
          v: 'talk', d: { fresh: 2, lines: [[0, Y1, '', ['ミナト物流', '山下']], [0, Y2, '', ['木村様']]] } },
        { at: ['あおい: ' + A1[0], 'To an outside caller: 木村 (no さん) · their person: 木村様'], head: ['ウチとソト', '', 'uchi to soto', 'my side, their side'], t: 'purple',
          say: 'Notice: the caller says <b>木村様</b>, but reception says just <b>木村</b>. To outsiders, you never add さん to your own colleague.',
          v: 'split', d: { lw: 440,
            l: { v: 'talk', d: { lines: [[1, A1, '', ['木村', '席を外しております']]] } },
            r: { v: 'memo', d: { title: '伝言メモ', fields: MEMO, filled: 2, fresh: 2 } } } },
        { at: ['山下: ' + Y3[0]], head: HEAD, t: 'amber',
          say: 'The message itself: a <b>change</b>. Two times are said, and the one after <b>から … に</b> is the new one.',
          v: 'split', d: { lw: 460,
            l: { v: 'talk', d: { lines: [[0, Y3, '', ['二時から', '三時半に', '変更']]] } },
            r: { v: 'track', d: { items: [['2:00', 'Old time', 'gray', 1], ['3:30', 'New time', 'green', 0]] } } } },
        { at: ['あおい: ' + A2[0], '山下: ' + Y4[0], '# Phone numbers', '0 = ゼロ · 2 = にー · 5 = ごー · “-” = の'], head: ['電話番号', 'でんわばんごう', 'denwa bangō', 'the phone number'], t: 'blue',
          say: 'On the phone, short digits are stretched: 2 becomes <b>にー</b>, 5 becomes <b>ごー</b>, and the hyphen is read <b>の</b>.',
          v: 'split', d: { lw: 450,
            l: { v: 'talk', d: { fresh: 2, lines: [[1, A2, '', ['お電話番号']], [0, Y4, '', [TEL]]] } },
            r: { v: 'rows', d: { cols: ['Digit', 'Said as'], ct: ['gray', 'blue'], w: '80px 1fr', rows: [['0', ['ゼロ', 'or れい']], ['2', ['にー', 'stretched']], ['5', ['ごー', 'stretched']], ['-', ['の', 'no']]] } } } },
        { at: ['あおい: ' + A3[0]], head: ['復唱', 'ふくしょう', 'fukushō', 'reading back'], t: 'green',
          say: '<b>復唱いたします</b>: read the number and name back. If one digit is wrong, the caller fixes it now, not tomorrow.',
          v: 'split', d: { lw: 440,
            l: { v: 'talk', d: { lines: [[1, A3, 'hap', ['復唱いたします']]] } },
            r: { v: 'memo', d: { title: '伝言メモ', fields: MEMO, filled: 4, fresh: 2 } } } },
        { at: ['あおい: ' + A4[0]], head: HEAD, t: 'green',
          say: '<b>申し伝えます</b> is the humble “I will pass it on”. Sign the memo with your name, and it is complete.',
          v: 'split', d: { lw: 440,
            l: { v: 'talk', d: { lines: [[1, A4, '', ['申し伝えます']]] } },
            r: { v: 'memo', d: { title: '伝言メモ', fields: MEMO, filled: 5, fresh: 1 } } } },
        { at: ['# Phrases', 'お世話になっております · 席を外しております', '申し伝えます · 復唱いたします · 念のため'], head: ['電話の決まり文句', 'でんわのきまりもんく', 'denwa no kimari monku', 'set phone phrases'], t: 'purple',
          say: 'Business calls reuse the same <b>set phrases</b>. Recognise them instantly and your attention is free for the facts.',
          v: 'rows', d: { cols: ['Phrase', 'Meaning'], ct: ['purple', 'blue'], w: '1.2fr 1fr', rows: [
            [['お世話になっております', 'osewa ni natte orimasu'], 'Standard business greeting'], [['席を外しております', 'seki o hazushite orimasu'], 'Away from the desk'],
            [['申し伝えます', 'mōshitsutaemasu'], 'I will pass it on'], [['復唱いたします', 'fukushō itashimasu'], 'Let me repeat'], [['念のため', 'nen no tame'], 'Just in case']] } },
        { at: ['# Message memo · 伝言メモ', 'For · From · Message · Call back · Taken by'], head: HEAD, t: 'green',
          say: 'The finished memo: five slots, one change of time, one number read back. Kimura can act on it without calling you.',
          v: 'memo', d: { title: 'While you were out · 伝言メモ', fields: MEMO, filled: 5, fresh: 0 } }
      ]
    }));
  })();

  /* ======================= 3. Casual talk between friends ======================= */
  (function () {
    var KEN = ['ケン', 'Friend', 'green', 0, 0], YUI = ['ユイ', 'Friend', 'amber', 0, 1];
    var K1 = ['ねえ、今週末ひま？', 'ねえ、こんしゅうまつひま？', 'nē, konshūmatsu hima?', 'Hey, are you free this weekend?'];
    var Y1 = ['うん、土曜なら空いてるよ。どうしたの？', 'うん、どようならあいてるよ。どうしたの？', 'un, doyō nara aiteru yo. dō shita no?', 'Yeah, I’m free on Saturday. What’s up?'];
    var K2 = ['駅前に新しいラーメン屋ができたんだって。行ってみない？', 'えきまえにあたらしいラーメンやができたんだって。いってみない？', 'ekimae ni atarashii rāmen-ya ga dekita n datte. itte minai?', 'I heard a new ramen shop opened by the station. Want to try it?'];
    var Y2 = ['いいね！でも、すごく混んでるんじゃない？', 'いいね！でも、すごくこんでるんじゃない？', 'ii ne! demo, sugoku konderu n ja nai?', 'Sounds good! But won’t it be really crowded?'];
    var K3 = ['開店前に並べば大丈夫だと思う。十一時に駅で待ち合わせしよう。', 'かいてんまえにならべばだいじょうぶだとおもう。じゅういちじにえきでまちあわせしよう。', 'kaiten-mae ni narabeba daijōbu da to omou. jūichi-ji ni eki de machiawase shiyō.', 'If we queue before it opens, we’ll be fine. Let’s meet at the station at 11.'];
    var Y3 = ['わかった。じゃ、土曜ね！', 'わかった。じゃ、どようね！', 'wakatta. ja, doyō ne!', 'Got it. Saturday, then!'];
    var TOK = [['あのー', 0, 'Um…'], ['えっと', 0, 'Er…'], ['土曜なら', 1, 'If it’s Saturday'], ['まあ', 0, 'Well'], ['空いてる', 1, 'I’m free'], ['けど', 1, 'But…']];
    var kept = TOK.filter(function (t) { return t[1]; }).length;
    if (kept !== 3 || TOK.length - kept !== 3) fail('casual-friends', 'filler split drifted');
    var HEAD = ['友だちとの会話', 'ともだちとのかいわ', 'tomodachi to no kaiwa', 'talking with friends'];
    S.push(lesson({
      level: 'mid', key: 'm3', id: 'casual-friends', title: 'Casual Talk Between Friends', pillar: 'Casual', file: 'casual-friends.md',
      tag: 'Friends drop です and か, use <b>fillers</b>, and pack meaning into short endings like <b>って</b> and <b>〜ない？</b>',
      moral: 'In casual talk the ending carries the meaning: って = I heard, rising 〜ない？ = an invitation.',
      cast: [KEN, YUI],
      code: [
        '# Polite → casual',
        '暇ですか。 → ひま？ (rising tone)',
        '',
        '# Script · 週末の約束',
        'ケン: ' + K1[0], 'ユイ: ' + Y1[0], 'ケン: ' + K2[0],
        'ユイ: ' + Y2[0], 'ケン: ' + K3[0], 'ユイ: ' + Y3[0],
        '',
        '# Fillers: let them go',
        'あのー · えっと · まあ',
        '',
        '# Endings',
        '〜んだって = I heard that … · 〜てみない？ = want to try …?',
        '〜んじゃない？ = isn’t it …? · 〜の？ = what / why …?',
        '',
        '# Reactions · あいづち',
        'うん · へえ · そうなんだ · なるほど'
      ],
      steps: [
        { at: ['# Polite → casual', '暇ですか。 → ひま？ (rising tone)'], head: HEAD, t: 'green',
          say: 'Between friends, <b>です and か drop</b>. A question is carried by a <b>rising tone</b> alone: ひま？',
          v: 'flow', d: { from: ['今週末、暇ですか。', 'こんしゅうまつ、ひまですか。', 'konshūmatsu, hima desu ka.', 'Are you free this weekend?'], to: K1,
            fh: 'Polite', th: 'Casual', via: ['です・か drop', 'rising tone ↗'], t: 'green', fm: ['暇ですか'], tm: ['ひま？'], chips: ['行く？', '食べた？', '大丈夫？'] } },
        { at: ['ケン: ' + K1[0], 'ユイ: ' + Y1[0]], head: HEAD, t: 'green',
          say: '<b>空いてる</b> is 空いている with the い dropped. <b>どうしたの？</b> asks “what’s up?”: the の softens the question.',
          v: 'talk', d: { fresh: 2, lines: [[0, K1, '', ['ひま？']], [1, Y1, 'hap', ['空いてる', 'どうしたの？']]] } },
        { at: ['# Fillers: let them go', 'あのー · えっと · まあ'], head: ['フィラー', '', 'firā', 'fillers'], t: 'gray',
          say: 'Real speech is full of <b>fillers</b>. Let them pass: the message is in the other pieces.',
          v: 'sort', d: { tokens: TOK, keep: 'Keep: the message', skip: 'Let go: fillers',
            note: 'あのー えっと 土曜なら まあ 空いてる けど → <b>土曜なら空いてるけど</b>' } },
        { at: ['ケン: ' + K2[0], 'ユイ: ' + Y2[0]], head: HEAD, t: 'green',
          say: 'Two endings change the meaning: <b>〜んだって</b> means “I heard”, and <b>〜んじゃない？</b> means “I think it is, isn’t it?”',
          v: 'talk', d: { fresh: 2, lines: [[0, K2, '', ['できたんだって', '行ってみない？']], [1, Y2, '', ['混んでるんじゃない？']]] } },
        { at: ['# Endings', '〜んだって = I heard that … · 〜てみない？ = want to try …?', '〜んじゃない？ = isn’t it …? · 〜の？ = what / why …?'], head: ['文末', 'ぶんまつ', 'bunmatsu', 'sentence endings'], t: 'purple',
          say: 'Listen to the <b>last two or three beats</b>. Casual Japanese puts the speaker’s attitude at the very end.',
          v: 'rows', d: { cols: ['Ending', 'Meaning', 'Example'], ct: ['purple', 'blue', 'gray'], w: '170px 1fr 1fr', rows: [
            ['〜んだって', 'I heard that …', ['できたんだって', 'dekita n datte']], ['〜てみない？', 'Want to try …?', ['行ってみない？', 'itte minai?']],
            ['〜んじゃない？', 'Isn’t it …? (I think so)', ['混んでるんじゃない？', 'konderu n ja nai?']], ['〜の？', 'Asking what or why', ['どうしたの？', 'dō shita no?']]] } },
        { at: ['ケン: ' + K2[0]], head: ['行ってみない', 'いってみない', 'itte minai', 'tone decides'], t: 'amber',
          say: 'Same words, two meanings. With a <b>rising tone</b>, 行ってみない？ is an invitation; falling, it is a flat “I won’t try it”.',
          v: 'flow', d: { from: ['行ってみない？ ↗', 'いってみない？', 'itte minai?', 'Want to try going?'], to: ['行ってみない。 ↘', 'いってみない。', 'itte minai.', 'I won’t try going.'],
            fh: 'Rising: an invitation', th: 'Falling: a plain no', via: ['Tone', 'decides'], t: 'amber' } },
        { at: ['ケン: ' + K3[0], 'ユイ: ' + Y3[0]], head: HEAD, t: 'green',
          say: 'The plan arrives in one line: <b>十一時</b>, <b>駅</b>, <b>待ち合わせしよう</b> (let’s meet). じゃ、土曜ね！ closes it.',
          v: 'talk', d: { fresh: 2, lines: [[0, K3, '', ['十一時', '駅', '待ち合わせしよう']], [1, Y3, 'hap', ['土曜']]] } },
        { at: ['ケン: ' + K3[0], 'ユイ: ' + Y3[0]], head: ['予定', 'よてい', 'yotei', 'the plan'], t: 'green',
          say: 'From a fast, casual chat, four facts: <b>day</b>, <b>time</b>, <b>place</b> and <b>what</b>. Everything else was friendly noise.',
          v: 'memo', d: { title: 'Weekend plan', fields: [['Day', '土曜 (Saturday)'], ['Time', '11:00'], ['Place', '駅 (the station)'], ['Plan', '新しいラーメン屋']], filled: 4, fresh: 4 } },
        { at: ['# Reactions · あいづち', 'うん · へえ · そうなんだ · なるほど'], head: ['あいづち', '', 'aizuchi', 'listening reactions'], t: 'green',
          say: 'Friends keep reacting while the other speaks. These <b>あいづち</b> say “I’m listening”; they are not answers.',
          v: 'cards', d: { cols: 4, items: [
            { s: ['うん', '', 'un', 'Yeah'], t: 'green' }, { s: ['へえ', '', 'hē', 'Oh, really?'], t: 'amber' },
            { s: ['そうなんだ', '', 'sō nan da', 'I see'], t: 'blue' }, { s: ['なるほど', '', 'naruhodo', 'That makes sense'], t: 'purple' }] } }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'announcements': {
      facts: [['まもなく', 'Soon: the train is about to arrive'], ['〜番線', 'Platform number: 2番線 = platform 2'], ['〜行き', 'Bound for: 星野町行き'],
        ['参ります', 'Formal “comes” (humble form used by staff)'], ['〜ております', 'Formal 〜ています: 遅れております'], ['各駅停車 · 快速 · 特急', 'Every stop · rapid · limited express']],
      pitfalls: ['Trying to understand every word instead of filling the four slots.', 'Hearing the destination and boarding a rapid that skips your stop.',
        'Taking the apology line as new information.'],
      uses: ['Catching a platform change at a busy station.', 'Understanding delay reasons and how long to wait.', 'Hearing airport and bus announcements, which use the same pattern.'],
      interview: [{ q: 'An announcement says 「3番線の電車は、二十分ほど遅れております」. What do you write down?', a: 'Platform 3, about 20 minutes late. If a reason (〜ため) is given, add it; the apology after it carries no new facts.' }]
    },
    'phone-message': {
      facts: [['伝言メモ', 'Message memo: for, from, message, number, taken by'], ['席を外しております', 'Away from the desk (humble)'], ['申し伝えます', 'I will pass it on (humble)'],
        ['復唱いたします', 'Let me read it back'], ['ウチ・ソト', 'To outsiders, your colleague takes no さん'], ['にー · ごー', '2 and 5 are stretched in phone numbers']],
      pitfalls: ['Saying 木村さん to an outside caller about your own colleague.', 'Writing the old time instead of the new one after 〜から〜に.',
        'Hanging up without reading the number back.'],
      uses: ['Reception and office phones in Japanese companies.', 'Taking messages for a manager who is in a meeting.', 'Confirming appointments with suppliers.'],
      interview: [{ q: 'Why does the receptionist say 木村は, not 木村さんは?', a: 'Speaking to someone outside the company, you treat your own colleagues as “my side” (ウチ) and drop honorifics, even for your boss.' }]
    },
    'casual-friends': {
      facts: [['Dropped です・か', 'ひま？ with a rising tone is a full question'], ['〜てる', 'Short for 〜ている: 空いてる'], ['〜んだって', 'I heard that …'],
        ['〜てみない？', 'Invitation: want to try …?'], ['〜んじゃない？', 'Isn’t it …? (the speaker thinks so)'], ['あいづち', 'Reactions: うん, へえ, そうなんだ']],
      pitfalls: ['Reading 行ってみない？ as a negative statement.', 'Taking あいづち like うん as agreement to everything.', 'Writing down fillers as if they were words.'],
      uses: ['Making plans with friends and classmates.', 'Understanding dramas, vlogs and podcasts.', 'Casual chat with colleagues at lunch.'],
      interview: [{ q: 'What does 混んでるんじゃない？ tell you about the speaker?', a: 'They think it will probably be crowded and are inviting you to agree: it is a soft opinion, not a real question.' }]
    }
  });
})();
