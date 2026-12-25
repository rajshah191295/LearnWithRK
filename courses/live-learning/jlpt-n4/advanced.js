/* JLPT N4 (original) track: Advanced lessons (level 'adv'): passive & causative, そう・よう・らしい,
 * and about 300 kanji grouped by theme. Uses the stage engine window.TJN4 from core.js (loaded first).
 * Japanese is always shown with a kana reading, Hepburn romaji (with macrons) and an English meaning.
 * Every example sentence is original, written for this track. Unofficial practice; not JLPT material.
 * The kanji set is a common N5 + N4 study set: the JLPT has published no official kanji list since 2010.
 * People, companies and figures are fictional examples.
 * CSS: core.css (shared) + advanced.css (every class and id starts with tjlptn4-). */
(function () {
  'use strict';
  var T = window.TJN4;
  if (!T) throw new Error('jlpt-n4 advanced: core.js must load first');
  var lesson = T.lesson, fail = T.fail;
  var S = [];
  var U = 'うくぐすつぬぶむる', A = 'わかがさたなばまら';

  /* ======================= 1. Passive & causative ======================= */
  /* Group 1 rows are checked: stem + a-sound + れる / せる */
  var PC_PASS = [['書く', 'kaku', '書かれる', 'kakareru', 'u → a + れる'], ['言う', 'iu', '言われる', 'iwareru', 'う → わ + れる'],
    ['読む', 'yomu', '読まれる', 'yomareru', 'u → a + れる'], ['食べる', 'taberu', '食べられる', 'taberareru', 'drop る + られる'],
    ['する', 'suru', 'される', 'sareru', 'irregular'], ['来る', 'kuru', '来られる', 'korareru', 'irregular']];
  var PC_CAUS = [['書く', 'kaku', '書かせる', 'kakaseru', 'u → a + せる'], ['行く', 'iku', '行かせる', 'ikaseru', 'u → a + せる'],
    ['待つ', 'matsu', '待たせる', 'mataseru', 'u → a + せる'], ['食べる', 'taberu', '食べさせる', 'tabesaseru', 'drop る + させる'],
    ['する', 'suru', 'させる', 'saseru', 'irregular'], ['来る', 'kuru', '来させる', 'kosaseru', 'irregular']];
  [[PC_PASS, 'れる'], [PC_CAUS, 'せる']].forEach(function (g) {
    g[0].forEach(function (r) {
      var i = U.indexOf(r[0].slice(-1));
      if (r[4].indexOf('u → a') === 0 || r[4].indexOf('う → わ') === 0) {
        if (i < 0 || r[0].slice(0, -1) + A[i] + g[1] !== r[2]) fail('n4-passive-causative', 'form data ' + r[2]);
      }
    });
  });
  var PEOPLE = { teacher: ['先生', 'teacher', 'purple', 1], me: ['私', 'me', 'blue'] };
  S.push(lesson({
    level: 'adv', key: 'a1', id: 'n4-passive-causative', title: 'Passive & Causative Basics', pillar: 'Grammar', file: 'n4-passive-causative.md',
    tag: 'The <b>passive</b> (done to me: ほめられた) and the <b>causative</b> (make or let: 書かせた), with the forms for each verb group.',
    moral: 'Passive: u → a + れる (done to me) · causative: u → a + せる (make / let)',
    code: [
      '# 受身 · passive = "is done (by someone)"',
      'Group 1: u → a + れる  書く → 書かれる',
      'Group 2: drop る + られる  食べる → 食べられる',
      'Group 3: する → される · 来る → 来られる (こられる)',
      'The doer takes に: 先生にほめられた',
      '',
      '# Suffering passive (迷惑の受身)',
      '雨に降られた: got caught in the rain (bad for me)',
      '',
      '# 使役 · causative = "make / let someone do"',
      'Group 1: u → a + せる  書く → 書かせる',
      'Group 2: drop る + させる  食べる → 食べさせる',
      'Group 3: する → させる · 来る → 来させる (こさせる)',
      'The person made / allowed takes に (or を)',
      '',
      '# Asking permission',
      '〜させてください: please let me …',
      '',
      '# Recognise: causative-passive (made to do)',
      '飲ませられる / 飲まされる: be made to drink'
    ],
    cast: [['Ms Kudo', 'team leader', 'purple', 1, 0], ['Ryo', 'new staff', 'blue', 0, 1]],
    steps: [
      { at: ['# 受身 · passive = "is done (by someone)"', '# 使役 · causative = "make / let someone do"'], head: ['受身と使役', 'うけみとしえき', 'ukemi to shieki', 'passive and causative'],
        say: 'Two new verb shapes: the <b>passive</b> (something is done to someone) and the <b>causative</b> (someone makes or lets someone do it).',
        v: 'cards', d: { items: [
          { h: 'active', t: 'gray', s: ['先生が私をほめた。', 'せんせいがわたしをほめた。', 'sensei ga watashi o hometa.', 'The teacher praised me.'] },
          { h: 'passive', t: 'blue', s: ['私は先生にほめられた。', 'わたしはせんせいにほめられた。', 'watashi wa sensei ni homerareta.', 'I was praised by the teacher.'] },
          { h: 'causative', t: 'amber', s: ['先生は私に作文を書かせた。', 'せんせいはわたしにさくぶんをかかせた。', 'sensei wa watashi ni sakubun o kakaseta.', 'The teacher made me write an essay.'] }] } },
      { at: ['The doer takes に: 先生にほめられた'], head: ['受身の視点', 'うけみのしてん', 'ukemi no shiten', 'the passive point of view'],
        say: 'The passive tells the event from the side of the person it <b>happens to</b>. The doer is marked with <b>に</b>.',
        v: 'give', d: { people: [PEOPLE.teacher, PEOPLE.me], side: [1], from: 0, to: 1, obj: '👏 ほめる', verb: ['ほめられた', 'homerareta'], t: 'blue',
          s: ['私は先生にほめられました。', 'わたしはせんせいにほめられました。', 'watashi wa sensei ni homeraremashita.', 'I was praised by the teacher.'],
          note: 'Same event as 先生が私をほめた — now <b>私</b> is the subject.' } },
      { at: ['Group 1: u → a + れる  書く → 書かれる', 'Group 2: drop る + られる  食べる → 食べられる', 'Group 3: する → される · 来る → 来られる (こられる)'], head: ['受身の形', 'うけみのかたち', 'ukemi no katachi', 'passive forms'],
        say: 'Group 1: u → <b>a + れる</b> (う → わ). Group 2: る → <b>られる</b> — the same as its potential form. する → される.',
        v: 'rows', d: { cols: ['verb', 'passive', 'rule'], ct: ['gray', 'blue', 'amber'], w: '1fr 1fr 200px',
          rows: PC_PASS.map(function (r) { return [[r[0], r[1]], [r[2], r[3]], r[4]]; }) } },
      { at: ['# Suffering passive (迷惑の受身)', '雨に降られた: got caught in the rain (bad for me)'], head: ['迷惑の受身', 'めいわくのうけみ', 'meiwaku no ukemi', 'the suffering passive'],
        say: 'Japanese can make even verbs with <b>no object</b> passive, to show that something <b>bothered</b> you: 雨に降られた.',
        v: 'flow', d: { from: ['雨が降った', 'あめがふった', 'ame ga futta', 'it rained'], via: ['suffering passive', 'bad for me'], to: ['雨に降られた。', 'あめにふられた。', 'ame ni furareta.', 'I got caught in the rain.'], t: 'red',
          chips: ['子どもに泣かれた (a crying child kept me up)', '友だちに来られた (a friend dropped in at a bad time)'] } },
      { at: ['# 使役 · causative = "make / let someone do"', 'Group 1: u → a + せる  書く → 書かせる', 'Group 2: drop る + させる  食べる → 食べさせる', 'Group 3: する → させる · 来る → 来させる (こさせる)'], head: ['使役の形', 'しえきのかたち', 'shieki no katachi', 'causative forms'],
        say: 'The causative uses the same a-sound: Group 1 u → <b>a + せる</b>, Group 2 る → <b>させる</b>, する → させる.',
        v: 'rows', d: { cols: ['verb', 'causative', 'rule'], ct: ['gray', 'amber', 'purple'], w: '1fr 1fr 200px',
          rows: PC_CAUS.map(function (r) { return [[r[0], r[1]], [r[2], r[3]], r[4]]; }) } },
      { at: ['# 使役 · causative = "make / let someone do"', 'The person made / allowed takes に (or を)'], head: ['させる・させてくれる', '', 'saseru · sasete kureru', 'make or let'],
        say: 'The causative means <b>make</b> or <b>let</b>. With てくれる or てあげる it clearly means “let” — a favour.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'make · against their wish', t: 'red', s: ['母は弟に野菜を食べさせた。', 'はははおとうとにやさいをたべさせた。', 'haha wa otōto ni yasai o tabesaseta.', 'My mother made my brother eat vegetables.'] },
          { h: 'let · a favour', t: 'green', s: ['父は私に好きな仕事をさせてくれた。', 'ちちはわたしにすきなしごとをさせてくれた。', 'chichi wa watashi ni suki na shigoto o sasete kureta.', 'My father let me do the job I wanted.'] }],
          note: 'Add <b>てくれる</b> and “make” becomes a kind “let”.' } },
      { at: ['# Asking permission', '〜させてください: please let me …'], head: ['〜させてください', '', 'sasete kudasai', 'please let me'],
        say: '<b>〜させてください</b> asks to be allowed to do something: a polite way to volunteer at work.',
        v: 'talk', d: { fresh: 3, lines: [
          [1, ['工藤さん、その資料、私に作らせてください。', 'くどうさん、そのしりょう、わたしにつくらせてください。', 'Kudō-san, sono shiryō, watashi ni tsukurasete kudasai.', 'Ms Kudo, please let me make that document.']],
          [0, ['いいですよ。じゃあ、お願いします。', 'いいですよ。じゃあ、おねがいします。', 'ii desu yo. jā, onegai shimasu.', 'Sure. Then I’ll leave it to you.'], 'hap'],
          [1, ['ありがとうございます。明日までに作ります。', 'ありがとうございます。あしたまでにつくります。', 'arigatō gozaimasu. ashita made ni tsukurimasu.', 'Thank you. I’ll have it done by tomorrow.']]] } },
      { at: ['The doer takes に: 先生にほめられた', 'The person made / allowed takes に (or を)'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common slips'],
        say: 'Particles are where most slips happen: the passive doer takes <b>に</b>, and so does the person made to act when there is already a を.',
        v: 'pairs', d: { items: [
          [['私は先生がほめられた。', 'わたしはせんせいがほめられた。', 'watashi wa sensei ga homerareta.'], ['私は先生にほめられた。', 'わたしはせんせいにほめられた。', 'watashi wa sensei ni homerareta.'], 'In the passive the doer takes <b>に</b>, not が.'],
          [['部長は私を資料を作らせた。', 'ぶちょうはわたしをしりょうをつくらせた。', 'buchō wa watashi o shiryō o tsukuraseta.'], ['部長は私に資料を作らせた。', 'ぶちょうはわたしにしりょうをつくらせた。', 'buchō wa watashi ni shiryō o tsukuraseta.'], 'With an object (を) already there, the person made to act takes <b>に</b>.']] } },
      { at: ['# Recognise: causative-passive (made to do)', '飲ませられる / 飲まされる: be made to drink'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5400,
        say: 'Try it. And one more shape to <b>recognise</b>: the causative-passive 飲ませられる / 飲まされる, “be made to drink”.',
        v: 'gap', d: { items: [
          ['電車の中で足を', '踏まれた', '。', 'でんしゃのなかであしを＿＿。', 'densha no naka de ashi o ___.', 'Someone stepped on my foot on the train. (passive)'],
          ['子どもに部屋を', '掃除させた', '。', 'こどもにへやを＿＿。', 'kodomo ni heya o ___.', 'I made my child clean the room. (causative)'],
          ['すみません、少し', '休ませて', 'ください。', 'すみません、すこし＿＿ください。', 'sumimasen, sukoshi ___ kudasai.', 'Excuse me, please let me rest a little.']] } }
    ]
  }));

  /* ======================= 2. そう・よう・らしい ======================= */
  /* そう forms: [word, romaji, そう form, romaji, meaning]; いい and ない are the two specials */
  var AP_SO = [['おいしい', 'oishii', 'おいしそう', 'oishisō', 'looks tasty'], ['高い', 'takai', '高そう', 'takasō', 'looks expensive'],
    ['元気', 'genki', '元気そう', 'genkisō', 'looks well'], ['便利', 'benri', '便利そう', 'benrisō', 'looks handy'],
    ['いい', 'ii', 'よさそう', 'yosasō', 'looks good'], ['ない', 'nai', 'なさそう', 'nasasō', 'seems there is none']];
  AP_SO.forEach(function (r, k) {
    var stem = r[0].slice(-1) === 'い' && k < 2 ? r[0].slice(0, -1) : r[0];
    if (k < 4 && stem + 'そう' !== r[2]) fail('n4-appearance', 'そう data ' + r[0]);
  });
  S.push(lesson({
    level: 'adv', key: 'a2', id: 'n4-appearance', title: 'Looks, Seems, I Hear: そう・よう・らしい', pillar: 'Grammar', file: 'n4-appearance.md',
    tag: 'Choose by your <b>evidence</b>: <b>そう</b> (what I see), <b>よう / みたい</b> (my guess from clues), <b>らしい</b> (what I heard).',
    moral: 'Eyes → そう · clues → よう / みたい · hearsay → らしい or plain + そうだ',
    code: [
      '# Three kinds of evidence',
      'そう: what I can see (looks …)',
      'よう / みたい: my guess from clues',
      'らしい: what I heard or read',
      '',
      '# 〜そう (appearance)',
      'い-adj: drop い + そう  おいしい → おいしそう',
      'な-adj: stem + そう  元気 → 元気そう',
      'Verb ます-stem + そう: about to  降りそう',
      'いい → よさそう · ない → なさそう',
      '',
      '# Hearsay そうだ (a different pattern!)',
      'Plain form + そうだ: 雨が降るそうだ (I heard)',
      '',
      '# 〜ようだ / 〜みたいだ',
      'Plain form + ようだ: 誰か来たようだ',
      'N + のようだ · N + みたいだ',
      'みたい is the casual version',
      '',
      '# 〜らしい',
      'Plain form + らしい: 休みらしい (I hear)',
      'N + らしい: 春らしい (typical of)'
    ],
    cast: [['Kana', 'colleague', 'blue', 0, 0], ['Dan', 'colleague', 'green', 0, 1]],
    steps: [
      { at: ['# Three kinds of evidence', 'そう: what I can see (looks …)', 'よう / みたい: my guess from clues', 'らしい: what I heard or read'], head: ['様子と推量', 'ようすとすいりょう', 'yōsu to suiryō', 'looks, guesses and hearsay'],
        say: 'Japanese marks <b>how you know</b> something. Pick the ending by your evidence: your eyes, clues, or what others said.',
        v: 'cards', d: { items: [
          { h: '👀 そう · I can see it', t: 'blue', s: ['おいしそう', '', 'oishisō', 'looks delicious'] },
          { h: '🔍 よう · I infer', t: 'green', s: ['誰か来たようだ', 'だれかきたようだ', 'dareka kita yō da', 'it seems someone came'] },
          { h: '👂 らしい · I heard', t: 'purple', s: ['休みらしい', 'やすみらしい', 'yasumi rashii', 'apparently it’s closed'] }],
          note: 'Same kind of guess, different <b>evidence</b>.' } },
      { at: ['# 〜そう (appearance)', 'い-adj: drop い + そう  おいしい → おいしそう'], head: ['〜そう', '', 'sō', 'it looks …'],
        say: '<b>そう</b> after an adjective stem means “it <b>looks</b> …” — judged by your own eyes before you know for sure.',
        v: 'flow', d: { from: ['おいしい', '', 'oishii', 'delicious'], via: ['drop い + そう', 'oishi + sō'], to: ['このケーキ、おいしそう！', '', 'kono kēki, oishisō!', 'This cake looks delicious!'], t: 'blue' } },
      { at: ['い-adj: drop い + そう  おいしい → おいしそう', 'な-adj: stem + そう  元気 → 元気そう', 'いい → よさそう · ない → なさそう'], head: ['そうの形', 'そうのかたち', 'sō no katachi', 'そう forms'],
        say: 'い-adjectives drop い; な-adjectives use the stem. Two specials: いい → <b>よさそう</b>, ない → <b>なさそう</b>.',
        v: 'rows', d: { cols: ['word', 'そう form', 'meaning'], ct: ['gray', 'blue', 'gray'], w: '1fr 1fr 200px', on: 4,
          rows: AP_SO.map(function (r) { return [[r[0], r[1]], [r[2], r[3]], r[4]]; }) } },
      { at: ['Verb ます-stem + そう: about to  降りそう'], head: ['〜そう（動詞）', '〜そう（どうし）', 'sō (dōshi)', 'about to happen'],
        say: 'After a verb’s <b>ます-stem</b>, そう means “about to”: 降りそう, 落ちそう.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'about to rain', t: 'amber', s: ['雨が降りそうです。', 'あめがふりそうです。', 'ame ga furisō desu.', 'It looks like it’s going to rain.'] },
          { h: 'about to fall', t: 'red', s: ['棚から箱が落ちそう！', 'たなからはこがおちそう！', 'tana kara hako ga ochisō!', 'That box is about to fall off the shelf!'] }] } },
      { at: ['# Hearsay そうだ (a different pattern!)', 'Plain form + そうだ: 雨が降るそうだ (I heard)'], head: ['伝聞の「そうだ」', 'でんぶんの「そうだ」', 'denbun no “sō da”', 'hearsay そうだ'],
        say: 'Careful: <b>plain form + そうだ</b> is hearsay — “I heard that …”. Only the verb form tells the two apart.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'looks like · ます-stem + そう', t: 'blue', s: ['雨が降りそうだ。', 'あめがふりそうだ。', 'ame ga furisō da.', 'It looks like rain.'] },
          { h: 'I heard · plain form + そうだ', t: 'purple', s: ['雨が降るそうだ。', 'あめがふるそうだ。', 'ame ga furu sō da.', 'I heard it will rain.'] }],
          note: 'One kana apart — 降<b>り</b>そう vs 降<b>る</b>そう — and a different meaning.' } },
      { at: ['# 〜ようだ / 〜みたいだ', 'Plain form + ようだ: 誰か来たようだ', 'N + のようだ · N + みたいだ'], head: ['〜ようだ', '', 'yō da', 'it seems (from clues)'],
        say: '<b>ようだ</b>: you put the clues together and reach your own conclusion. Nouns take の: 夢のようだ.',
        v: 'flow', d: { from: ['玄関に知らない靴がある', 'げんかんにしらないくつがある', 'genkan ni shiranai kutsu ga aru', 'strange shoes at the door'], via: ['clues → ようだ', 'yō da'], to: ['お客さんが来ているようだ。', 'おきゃくさんがきているようだ。', 'okyaku-san ga kite iru yō da.', 'It seems a guest has come.'], t: 'green',
          chips: ['声が聞こえる', '電気がついている'] } },
      { at: ['みたい is the casual version', 'N + のようだ · N + みたいだ'], head: ['〜みたい', '', 'mitai', 'casual “seems”'],
        say: '<b>みたい</b> is the casual twin of ようだ, and it joins nouns directly: 休みみたい.',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['課長、今日は休みみたいだよ。', 'かちょう、きょうはやすみみたいだよ。', 'kachō, kyō wa yasumi mitai da yo.', 'Looks like the section chief is off today.']],
          [1, ['あ、本当だ。机にかばんがないね。', 'あ、ほんとうだ。つくえにかばんがないね。', 'a, hontō da. tsukue ni kaban ga nai ne.', 'Oh, you’re right. There’s no bag on the desk.']]] } },
      { at: ['# 〜らしい', 'Plain form + らしい: 休みらしい (I hear)', 'N + らしい: 春らしい (typical of)'], head: ['〜らしい', '', 'rashii', 'I hear · typical of'],
        say: '<b>らしい</b> passes on what you heard or read. After a noun it can also mean “typical of”: 春らしい.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'I hear · a rumour', t: 'purple', s: ['駅前の本屋、来月閉まるらしい。', 'えきまえのほんや、らいげつしまるらしい。', 'ekimae no hon’ya, raigetsu shimaru rashii.', 'Apparently the bookshop by the station closes next month.'] },
          { h: 'typical of', t: 'green', s: ['今日は春らしい天気ですね。', 'きょうははるらしいてんきですね。', 'kyō wa haru rashii tenki desu ne.', 'Real spring weather today, isn’t it?'] }] } },
      { at: ['# Three kinds of evidence'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5200,
        say: 'Try it: ask yourself how the speaker knows — saw it, heard it on the news, or heard a rumour.',
        v: 'gap', d: { items: [
          ['空が暗くなってきた。雨が', '降りそう', 'だ。', 'そらがくらくなってきた。あめが＿＿だ。', 'sora ga kuraku natte kita. ame ga ___ da.', 'The sky is getting dark. It looks like rain.'],
          ['ニュースによると、明日は雪が', '降る', 'そうです。', 'ニュースによると、あしたはゆきが＿＿そうです。', 'nyūsu ni yoru to, ashita wa yuki ga ___ sō desu.', 'According to the news, it will snow tomorrow.'],
          ['山田さんは来月、会社をやめる', 'らしい', 'よ。', 'やまださんはらいげつ、かいしゃをやめる＿＿よ。', 'Yamada-san wa raigetsu, kaisha o yameru ___ yo.', 'I hear Mr Yamada is leaving the company next month.']] } }
    ]
  }));

  /* ======================= 3. Kanji by theme ======================= */
  /* 9 themes; each kanji: 'kanji on-reading kun-reading' (— = none in common use). Checked: 300 in total, no repeats. */
  var KJ = [
    { h: 'Numbers & time', jp: ['数と時間', 'かずとじかん', 'kazu to jikan', 'Numbers & time'], t: 'blue', k: '一 イチ ひとつ|二 ニ ふたつ|三 サン みっつ|四 シ よっつ|五 ゴ いつつ|六 ロク むっつ|七 シチ ななつ|八 ハチ やっつ|九 キュウ ここのつ|十 ジュウ とお|百 ヒャク —|千 セン —|万 マン —|円 エン まるい|半 ハン なかば|年 ネン とし|月 ゲツ・ガツ つき|日 ニチ ひ・か|時 ジ とき|分 フン・ブン わける|週 シュウ —|曜 ヨウ —|今 コン いま|毎 マイ —|朝 チョウ あさ|昼 チュウ ひる|夜 ヤ よる|晩 バン —|夕 セキ ゆう|午 ゴ —|前 ゼン まえ|後 ゴ・コウ あと|春 シュン はる|夏 カ なつ|秋 シュウ あき|冬 トウ ふゆ|何 カ なに|番 バン —|度 ド たび|去 キョ さる' },
    { h: 'People & body', jp: ['人と体', 'ひととからだ', 'hito to karada', 'People & body'], t: 'green', k: '人 ジン・ニン ひと|男 ダン おとこ|女 ジョ おんな|子 シ こ|父 フ ちち|母 ボ はは|兄 キョウ あに|弟 テイ・ダイ おとうと|姉 シ あね|妹 マイ いもうと|家 カ いえ|族 ゾク —|親 シン おや|友 ユウ とも|私 シ わたし|自 ジ みずから|主 シュ ぬし|名 メイ な|者 シャ もの|員 イン —|医 イ —|方 ホウ かた|口 コウ くち|目 モク め|耳 ジ みみ|手 シュ て|足 ソク あし|体 タイ からだ|頭 トウ あたま|顔 ガン かお|首 シュ くび|心 シン こころ|力 リョク ちから|声 セイ こえ|病 ビョウ やまい|院 イン —|薬 ヤク くすり|元 ゲン もと|死 シ しぬ|休 キュウ やすむ' },
    { h: 'Town & directions', jp: ['町と方向', 'まちとほうこう', 'machi to hōkō', 'Town & directions'], t: 'amber', k: '町 チョウ まち|村 ソン むら|市 シ いち|区 ク —|国 コク くに|京 キョウ —|都 ト みやこ|県 ケン —|駅 エキ —|道 ドウ みち|店 テン みせ|屋 オク や|銀 ギン —|館 カン —|図 ズ —|室 シツ —|場 ジョウ ば|所 ショ ところ|堂 ドウ —|工 コウ —|建 ケン たてる|門 モン —|住 ジュウ すむ|地 チ —|世 セ よ|界 カイ —|上 ジョウ うえ|下 カ した|左 サ ひだり|右 ウ みぎ|中 チュウ なか|外 ガイ そと|内 ナイ うち|東 トウ ひがし|西 セイ にし|南 ナン みなみ|北 ホク きた|間 カン あいだ|階 カイ —|台 ダイ —' },
    { h: 'Nature & weather', jp: ['自然と天気', 'しぜんとてんき', 'shizen to tenki', 'Nature & weather'], t: 'green', k: '天 テン —|気 キ —|雨 ウ あめ|雪 セツ ゆき|風 フウ かぜ|空 クウ そら|山 サン やま|川 セン かわ|海 カイ うみ|池 チ いけ|花 カ はな|木 モク き|林 リン はやし|森 シン もり|田 デン た|石 セキ いし|火 カ ひ|水 スイ みず|土 ド つち|金 キン かね|光 コウ ひかり|色 ショク いろ|犬 ケン いぬ|鳥 チョウ とり|魚 ギョ さかな|牛 ギュウ うし|野 ヤ の|虫 チュウ むし|草 ソウ くさ|晴 セイ はれる' },
    { h: 'Daily actions', jp: ['毎日の動作', 'まいにちのどうさ', 'mainichi no dōsa', 'Daily actions'], t: 'blue', k: '行 コウ いく|来 ライ くる|帰 キ かえる|出 シュツ でる|入 ニュウ はいる|見 ケン みる|聞 ブン きく|言 ゲン いう|話 ワ はなす|読 ドク よむ|書 ショ かく|食 ショク たべる|飲 イン のむ|買 バイ かう|売 バイ うる|使 シ つかう|作 サク つくる|待 タイ まつ|持 ジ もつ|立 リツ たつ|起 キ おきる|寝 シン ねる|着 チャク きる|知 チ しる|思 シ おもう|考 コウ かんがえる|教 キョウ おしえる|習 シュウ ならう|働 ドウ はたらく|洗 セン あらう|泳 エイ およぐ|歌 カ うた|遊 ユウ あそぶ|忘 ボウ わすれる' },
    { h: 'Moving & changing', jp: ['動きと変化', 'うごきとへんか', 'ugoki to henka', 'Moving & changing'], t: 'purple', k: '走 ソウ はしる|歩 ホ あるく|止 シ とまる|送 ソウ おくる|借 シャク かりる|貸 タイ かす|始 シ はじめる|終 シュウ おわる|開 カイ あける|運 ウン はこぶ|転 テン ころぶ|動 ドウ うごく|乗 ジョウ のる|答 トウ こたえる|集 シュウ あつめる|写 シャ うつす|急 キュウ いそぐ|通 ツウ とおる|回 カイ まわる|引 イン ひく|取 シュ とる|切 セツ きる|発 ハツ —|用 ヨウ もちいる|計 ケイ はかる|映 エイ うつる|合 ゴウ あう|代 ダイ かわる|返 ヘン かえす|説 セツ とく|注 チュウ そそぐ' },
    { h: 'Describing words', jp: ['ようすを表す字', 'ようすをあらわすじ', 'yōsu o arawasu ji', 'Describing words'], t: 'red', k: '大 ダイ おおきい|小 ショウ ちいさい|高 コウ たかい|安 アン やすい|長 チョウ ながい|新 シン あたらしい|古 コ ふるい|多 タ おおい|少 ショウ すくない|早 ソウ はやい|白 ハク しろい|黒 コク くろい|赤 セキ あかい|青 セイ あおい|広 コウ ひろい|太 タイ ふとい|強 キョウ つよい|弱 ジャク よわい|重 ジュウ おもい|軽 ケイ かるい|暑 ショ あつい|寒 カン さむい|暗 アン くらい|明 メイ あかるい|低 テイ ひくい|良 リョウ よい|悪 アク わるい|好 コウ すき|楽 ラク たのしい|正 セイ ただしい|便 ベン —|利 リ —|不 フ —|特 トク —|有 ユウ ある|近 キン ちかい|遠 エン とおい' },
    { h: 'Work & study', jp: ['仕事と勉強', 'しごととべんきょう', 'shigoto to benkyō', 'Work & study'], t: 'amber', k: '会 カイ あう|社 シャ —|仕 シ つかえる|事 ジ こと|学 ガク まなぶ|校 コウ —|先 セン さき|生 セイ いきる|同 ドウ おなじ|文 ブン —|字 ジ —|語 ゴ —|英 エイ —|漢 カン —|本 ホン もと|紙 シ かみ|問 モン とう|題 ダイ —|質 シツ —|試 シ ためす|験 ケン —|研 ケン —|究 キュウ —|意 イ —|部 ブ —|業 ギョウ —|以 イ —|別 ベツ わかれる' },
    { h: 'Things, food & travel', jp: ['物・食べ物・旅', 'もの・たべもの・たび', 'mono · tabemono · tabi', 'Things, food & travel'], t: 'purple', k: '料 リョウ —|理 リ —|品 ヒン しな|物 ブツ もの|車 シャ くるま|電 デン —|鉄 テツ —|画 ガ —|音 オン おと|服 フク —|肉 ニク —|茶 チャ —|飯 ハン めし|米 ベイ こめ|旅 リョ たび|洋 ヨウ —|和 ワ —|味 ミ あじ|産 サン うむ|真 シン ま' }
  ];
  var KJ_TOTAL = 300, seen = {}, run = 0;
  KJ.forEach(function (g) {
    g.list = g.k.split('|').map(function (x) {
      var p = x.split(' ');
      if (p.length !== 3 || seen[p[0]]) fail('n4-kanji', 'kanji data ' + x);
      seen[p[0]] = 1;
      return p;
    });
    run += g.list.length;
    g.upto = run;
  });
  if (run !== KJ_TOTAL || KJ.length !== 9) fail('n4-kanji', 'kanji total drifted: ' + run);
  var KJ_SAY = [
    'Start with <b>numbers and time</b>: dates, prices and schedules. Each tile shows the <b>on</b> reading (katakana) and the <b>kun</b> reading (hiragana).',
    '<b>People and the body</b>: family words come in pairs (兄・弟, 姉・妹). 医者 and 病院 share the medical kanji.',
    '<b>Town and directions</b>: station signs and maps. Compass kanji combine: 東口, 南口, 北海道.',
    '<b>Nature and weather</b>: these give the weekday names too — 月 火 水 木 金 土 日.',
    '<b>Daily actions</b>: most are verbs read with kun + okurigana (食べる), but in compounds they switch to on (食事).',
    '<b>Moving and changing</b>: many pair up as opposites — 始・終, 借・貸, 止まる・動く (開’s partner 閉 comes at N3).',
    '<b>Describing words</b>: adjectives come in pairs — 高・安, 強・弱, 重・軽, 暑・寒. Learn them two at a time.',
    '<b>Work and study</b>: the kanji of office and school life — 会社, 仕事, 試験, 質問.',
    '<b>Things, food and travel</b>: shopping and trips — 料理, 品物, 旅行, 和食. That makes <b>300</b>.'
  ];
  if (KJ_SAY.length !== KJ.length) fail('n4-kanji', 'captions');
  var kjCode = ['# About 300 kanji in 9 themes', 'No official list exists; this is a common N5 + N4 study set',
    'Tile: kanji · on reading (カタカナ) · kun reading (ひらがな)', ''];
  KJ.forEach(function (g, i) { kjCode.push('## ' + (i + 1) + ' ' + g.h + ' · ' + g.list.length); kjCode.push(g.list.map(function (p) { return p[0]; }).join('')); });
  kjCode.push('', '# Reading strategy', 'In compounds, usually on: 電車 でんしゃ', 'Alone or with okurigana, usually kun: 食べる',
    'Learn words, not lone kanji: 会 → 会社 · 会う', 'Group by theme; review a theme a day');
  var kjSteps = KJ.map(function (g, i) {
    return { at: ['## ' + (i + 1) + ' ' + g.h + ' · ' + g.list.length], head: g.jp, t: g.t, say: KJ_SAY[i], wait: 5000,
      v: 'tiles', d: { h: (i + 1) + ' · ' + g.h + ' · ' + g.list.length + ' kanji', t: g.t, count: [g.upto, KJ_TOTAL], countLabel: 'running total', k: g.list } };
  });
  kjSteps.push({ at: ['# Reading strategy', 'In compounds, usually on: 電車 でんしゃ', 'Alone or with okurigana, usually kun: 食べる', 'Learn words, not lone kanji: 会 → 会社 · 会う'], head: ['読み方の作戦', 'よみかたのさくせん', 'yomikata no sakusen', 'a reading strategy'], wait: 5600,
    say: 'All <b>300</b> in nine themes. One rule of thumb: in <b>compounds</b> read on (電車), <b>alone or with okurigana</b> read kun (食べる). Learn each kanji inside a word.',
    v: 'html', d: { html: '<div class="tjlptn4-sum">' + KJ.map(function (g, i) {
      return '<div class="' + g.t + ' tjlptn4-pop" style="--d:' + (i * 120) + 'ms"><b>' + (i + 1) + ' · ' + g.h + '</b><small>' + g.list.length + ' kanji · total ' + g.upto + '</small><span>' +
        g.list.slice(0, 10).map(function (p) { return p[0]; }).join('') + '…</span></div>';
    }).join('') + '</div><div class="tjlptn4-note tjlptn4-pop" style="--d:1300ms">電<b>車</b> でんしゃ (on + on) · <b>食</b>べる たべる (kun + okurigana) · 会社 かいしゃ / 会う あう</div>' } });
  S.push(lesson({
    level: 'adv', key: 'a3', id: 'n4-kanji', title: 'Kanji by Theme: About 300 for N4', pillar: 'Kanji', file: 'n4-kanji-themes.md',
    tag: 'About <b>300</b> N5 + N4 kanji in nine themes, each with its <b>on</b> and <b>kun</b> reading — and a rule for which reading to use.',
    moral: 'Learn kanji by theme and inside words: on in compounds, kun with okurigana',
    code: kjCode, steps: kjSteps
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n4-passive-causative': {
      facts: [['受身 ukemi', 'Passive: 書かれる, 食べられる, される, 来られる'], ['迷惑の受身', 'Suffering passive: 雨に降られた'],
        ['使役 shieki', 'Causative: 書かせる, 食べさせる, させる, 来させる'], ['〜させてください', 'Please let me …'], ['使役受身', 'Causative-passive: 飲ませられる / 飲まされる (be made to)']],
      pitfalls: ['Marking the doer of a passive with が instead of に.', 'Mixing up the Group 2 passive and potential (both 食べられる): read the context.',
        'Using the causative to a superior (部長に書かせる sounds like you are giving orders).'],
      uses: ['News and notices: 新しい駅が建てられました.', 'Complaints and bad luck: 電車で足を踏まれた.', 'Volunteering at work: 私にやらせてください.'],
      interview: [{ q: 'Why is 雨に降られた passive when 降る has no object?', a: 'It is the suffering passive: it shows the speaker was affected (usually badly) by the event, not that something was done to an object.' }]
    },
    'n4-appearance': {
      facts: [['〜そう (look)', 'い-adj − い / な-adj stem / ます-stem + そう'], ['よさそう · なさそう', 'The two specials'], ['Plain + そうだ', 'Hearsay: I heard that …'],
        ['〜ようだ / みたい', 'My inference from clues; みたい is casual'], ['〜らしい', 'I hear (rumour); N + らしい = typical of']],
      pitfalls: ['Mixing 降りそう (looks like) and 降るそう (I heard).', 'Using そう with adjectives you can’t see: ✗ きれいそう for a person standing in front of you (you can see she is きれい).',
        'Writing いいそう; it is よさそう.'],
      uses: ['Weather talk: 雨が降りそうですね.', 'Passing on news at work: 会議は三時からだそうです.', 'Reading people: 疲れているようですね.'],
      interview: [{ q: 'What is the difference between 雨が降るらしい and 雨が降るそうだ?', a: 'Both pass on information. そうだ reports what a source said more directly; らしい sounds more like a rumour or the speaker’s own reading of what they heard.' }]
    },
    'n4-kanji': {
      facts: [['音読み on’yomi', 'Chinese-derived reading, shown in katakana: 電 デン'], ['訓読み kun’yomi', 'Native Japanese reading, shown in hiragana: 食べる'],
        ['送り仮名 okurigana', 'Kana after a kanji in verbs and adjectives: 食べる, 高い'], ['熟語 jukugo', 'Compound words, usually read on: 電車, 会社'],
        ['Official list', 'None published since 2010; counts like “about 300” come from study sets']],
      pitfalls: ['Learning lone kanji without words: you need 会社 and 会う, not just 会.', 'Mixing look-alikes: 待・持, 体・休, 右・石.', 'Ignoring sound changes in compounds: 一本 いっぽん, 学校 がっこう.'],
      uses: ['Reading station signs (東口, 出口, 入口).', 'Reading notices and schedules (毎週月曜日, 午前九時).', 'Writing short emails and forms.'],
      interview: [{ q: 'How would you study 300 kanji in a month?', a: 'About ten a day by theme, each inside two or three words, with daily review of earlier themes and reading practice on real signs and notices.' }]
    }
  });
})();
