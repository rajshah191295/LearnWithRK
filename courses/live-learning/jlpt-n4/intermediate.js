/* JLPT N4 (original) track: Intermediate lessons (level 'mid'): giving & receiving, conditionals,
 * 〜ている, volitional. Uses the stage engine window.TJN4 from core.js (loaded first).
 * Japanese is always shown with a kana reading, Hepburn romaji (with macrons) and an English meaning.
 * Every example sentence is original, written for this track. Unofficial practice; not JLPT material.
 * People, companies and figures are fictional examples.
 * CSS: core.css (shared) + intermediate.css (every class and id starts with tjlptn4-). */
(function () {
  'use strict';
  var T = window.TJN4;
  if (!T) throw new Error('jlpt-n4 intermediate: core.js must load first');
  var lesson = T.lesson, fail = T.fail;
  var S = [];

  /* people for the giving scenes: [name, role, tone, manager] */
  var ME = ['私', 'me', 'blue'], LENA = ['レナ', 'friend · Lena', 'green'], BRO = ['弟', 'my brother', 'blue'],
    KAI = ['カイ', 'friend · Kai', 'amber'], HARA = ['原さん', 'senior · Mr Hara', 'purple', 1];

  /* ======================= 1. Giving & receiving ======================= */
  S.push(lesson({
    level: 'mid', key: 'm1', id: 'n4-give-receive', title: 'Giving & Receiving: あげる・くれる・もらう', pillar: 'Grammar', file: 'n4-give-receive.md',
    tag: 'Three verbs for one gift: <b>あげる</b> (away from me), <b>くれる</b> (toward me) and <b>もらう</b> (I received) — and the same verbs for favours.',
    moral: 'Follow the arrow: away from me → あげる · toward me → くれる · I received → もらう',
    code: [
      '# やりもらい · giving and receiving',
      'あげる: I / my side → someone else',
      'くれる: someone → me / my side',
      'もらう: I receive from someone (に or から)',
      '',
      '# Point of view',
      'くれる always moves toward ME (or my family, my team)',
      'Between two other people → あげる',
      '✗ 友だちが私にあげた → ✓ 友だちが私にくれた',
      '',
      '# Favours: V-て + the same verbs',
      '〜てあげる: I do it for someone',
      '〜てくれる: someone does it for me',
      '〜てもらう: I get someone to do it',
      '',
      '# Polite partners',
      'さしあげる (humble あげる)',
      'くださる (honorific くれる)',
      'いただく (humble もらう)'
    ],
    steps: [
      { at: ['# やりもらい · giving and receiving', 'あげる: I / my side → someone else'], head: ['あげる', '', 'ageru', 'give (away from me)'],
        say: '<b>あげる</b>: the thing moves <b>away</b> from me, or from my side, to someone else.',
        v: 'give', d: { people: [ME, LENA], side: [0], from: 0, to: 1, obj: '📘 本', verb: ['あげる', 'ageru'], t: 'blue',
          s: ['私はレナさんに本をあげました。', 'わたしはレナさんにほんをあげました。', 'watashi wa Rena-san ni hon o agemashita.', 'I gave Lena a book.'] } },
      { at: ['くれる: someone → me / my side'], head: ['くれる', '', 'kureru', 'give (toward me)'],
        say: '<b>くれる</b>: the thing moves <b>toward</b> me. The giver is the subject, marked with が.',
        v: 'give', d: { people: [ME, LENA], side: [0], from: 1, to: 0, obj: '💐 花', verb: ['くれる', 'kureru'], t: 'green',
          s: ['レナさんが私に花をくれました。', 'レナさんがわたしにはなをくれました。', 'Rena-san ga watashi ni hana o kuremashita.', 'Lena gave me flowers.'] } },
      { at: ['もらう: I receive from someone (に or から)'], head: ['もらう', '', 'morau', 'receive'],
        say: '<b>もらう</b> tells the <b>same event</b> from the receiver’s side: I received. The giver takes に or から.',
        v: 'give', d: { people: [ME, LENA], side: [0], from: 1, to: 0, obj: '💐 花', verb: ['もらう', 'morau'], t: 'purple',
          s: ['私はレナさんに花をもらいました。', 'わたしはレナさんにはなをもらいました。', 'watashi wa Rena-san ni hana o moraimashita.', 'I received flowers from Lena.'],
          note: 'The giver takes <b>に</b> or <b>から</b>: レナさんから花をもらった.' } },
      { at: ['あげる: I / my side → someone else', 'くれる: someone → me / my side', 'もらう: I receive from someone (に or から)'], head: ['三つの動詞', 'みっつのどうし', 'mittsu no dōshi', 'three verbs'],
        say: 'Two things decide the verb: <b>which way</b> the gift moves, and <b>who is the subject</b> of the sentence.',
        v: 'rows', d: { cols: ['verb', 'direction', 'subject', 'example'], ct: ['purple', 'amber', 'gray', 'blue'], w: '120px 140px 130px 1fr', rows: [
          [['あげる', 'ageru'], 'me → others', 'giver', ['私は友だちにペンをあげた。', 'watashi wa tomodachi ni pen o ageta']],
          [['くれる', 'kureru'], 'others → me', 'giver', ['友だちが私にペンをくれた。', 'tomodachi ga watashi ni pen o kureta']],
          [['もらう', 'morau'], 'others → me', 'receiver', ['私は友だちにペンをもらった。', 'watashi wa tomodachi ni pen o moratta']]] } },
      { at: ['# Point of view', 'くれる always moves toward ME (or my family, my team)'], head: ['ウチとソト', '', 'uchi to soto', 'my side and outside'],
        say: 'My family is on <b>my side</b> (ウチ). A gift to my brother still moves toward my side, so it is <b>くれる</b>.',
        v: 'give', d: { people: [ME, BRO, LENA], side: [0, 1], from: 2, to: 1, obj: '🍫 チョコ', verb: ['くれる', 'kureru'], t: 'green',
          s: ['レナさんが弟にチョコをくれました。', 'レナさんがおとうとにチョコをくれました。', 'Rena-san ga otōto ni choko o kuremashita.', 'Lena gave my little brother some chocolate.'] } },
      { at: ['Between two other people → あげる'], head: ['ほかの人どうし', 'ほかのひとどうし', 'hoka no hito dōshi', 'between two other people'],
        say: 'Between two other people, the gift moves away from the giver: use <b>あげる</b>. くれる needs me or my side as the receiver.',
        v: 'give', d: { people: [ME, LENA, KAI], side: [0], from: 1, to: 2, obj: '☂ 傘', verb: ['あげる', 'ageru'], t: 'blue', dim: [0],
          s: ['レナさんはカイさんに傘をあげました。', 'レナさんはカイさんにかさをあげました。', 'Rena-san wa Kai-san ni kasa o agemashita.', 'Lena gave Kai an umbrella.'] } },
      { at: ['✗ 友だちが私にあげた → ✓ 友だちが私にくれた'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common slips'],
        say: 'The classic slip: あげる for a gift that comes <b>to me</b>. Check the direction of the arrow before you pick the verb.',
        v: 'pairs', d: { items: [
          [['友だちが私にプレゼントをあげた。', 'ともだちがわたしにプレゼントをあげた。', 'tomodachi ga watashi ni purezento o ageta.'], ['友だちが私にプレゼントをくれた。', 'ともだちがわたしにプレゼントをくれた。', 'tomodachi ga watashi ni purezento o kureta.'], 'Toward me → <b>くれる</b>.'],
          [['私は先生に本をくれました。', 'わたしはせんせいにほんをくれました。', 'watashi wa sensei ni hon o kuremashita.'], ['私は先生に本をあげました。', 'わたしはせんせいにほんをあげました。', 'watashi wa sensei ni hon o agemashita.'], 'Away from me → <b>あげる</b> (to a teacher, politer: さしあげました).']] } },
      { at: ['# Favours: V-て + the same verbs', '〜てあげる: I do it for someone', '〜てくれる: someone does it for me', '〜てもらう: I get someone to do it'], head: ['〜てあげる・くれる・もらう', '', 'te ageru · kureru · morau', 'doing favours'],
        say: 'Add the same verbs after a <b>て form</b> and you are giving or receiving a <b>favour</b>, not a thing.',
        v: 'rows', d: { cols: ['pattern', 'meaning', 'example'], ct: ['purple', 'gray', 'blue'], w: '150px 170px 1fr', rows: [
          [['〜てあげる', 'te ageru'], 'I do it for someone', ['妹に宿題を教えてあげた。', 'imōto ni shukudai o oshiete ageta']],
          [['〜てくれる', 'te kureru'], 'someone does it for me', ['先輩が駅まで送ってくれた。', 'senpai ga eki made okutte kureta']],
          [['〜てもらう', 'te morau'], 'I get someone to do it', ['友だちに写真を撮ってもらった。', 'tomodachi ni shashin o totte moratta']]] } },
      { at: ['〜てくれる: someone does it for me'], head: ['手伝ってくれた', 'てつだってくれた', 'tetsudatte kureta', 'he helped me'],
        say: 'The same arrows work for actions. <b>〜てくれる</b> shows the help came to me — and that I am grateful.',
        v: 'give', d: { people: [ME, HARA], side: [0], from: 1, to: 0, obj: '🤝 手伝う', verb: ['てくれる', 'te kureru'], t: 'green',
          s: ['原さんが引っ越しを手伝ってくれました。', 'はらさんがひっこしをてつだってくれました。', 'Hara-san ga hikkoshi o tetsudatte kuremashita.', 'Mr Hara helped me move house.'],
          note: 'Saying てくれる also says <b>thank you</b>.' } },
      { at: ['# Polite partners', 'さしあげる (humble あげる)', 'くださる (honorific くれる)', 'いただく (humble もらう)'], head: ['丁寧な形', 'ていねいなかたち', 'teinei na katachi', 'polite partners'],
        say: 'With people above you, each verb has a polite partner: <b>さしあげる</b>, <b>くださる</b> and <b>いただく</b>. Recognise them now; you will use them at work.',
        v: 'cards', d: { items: [
          { h: 'humble あげる', t: 'blue', s: ['先生にお土産をさしあげました。', 'せんせいにおみやげをさしあげました。', 'sensei ni omiyage o sashiagemashita.', 'I gave my teacher a souvenir.'] },
          { h: 'honorific くれる', t: 'green', s: ['社長がお菓子をくださいました。', 'しゃちょうがおかしをくださいました。', 'shachō ga okashi o kudasaimashita.', 'The president gave us sweets.'] },
          { h: 'humble もらう', t: 'purple', s: ['部長にアドバイスをいただきました。', 'ぶちょうにアドバイスをいただきました。', 'buchō ni adobaisu o itadakimashita.', 'I received advice from my manager.'] }] } }
    ]
  }));

  /* ======================= 2. Conditionals ======================= */
  /* ば forms: [word, romaji, ば form, romaji, rule] */
  var CD_BA = [['行く', 'iku', '行けば', 'ikeba', 'u → e + ば'], ['食べる', 'taberu', '食べれば', 'tabereba', 'る → れば'],
    ['する', 'suru', 'すれば', 'sureba', 'irregular'], ['安い', 'yasui', '安ければ', 'yasukereba', 'い → ければ'], ['いい', 'ii', 'よければ', 'yokereba', 'いい → よければ']];
  CD_BA.forEach(function (r) { if (r[2].slice(-1) !== 'ば' || r[3].slice(-2) !== 'ba') fail('n4-conditionals', 'ば data ' + r[0]); });
  S.push(lesson({
    level: 'mid', key: 'm2', id: 'n4-conditionals', title: 'Conditionals: と・ば・たら・なら', pillar: 'Grammar', file: 'n4-conditionals.md',
    tag: 'Four ways to say “if”: <b>と</b> (always), <b>ば</b> (general), <b>たら</b> (the safe default) and <b>なら</b> (advice on your topic).',
    moral: 'Not sure? Use たら — と for “always”, なら for advice on their plan',
    code: [
      '# 条件 · four ways to say "if"',
      'と: always / an automatic result',
      'ば: a general "if"; focus on the condition',
      'たら: "if" or "when" — the safe default',
      'なら: "if that is the case" (your topic)',
      '',
      '# Forms (行く · 安い · 雨)',
      'と: 行くと · 安いと · 雨だと',
      'ば: 行けば · 安ければ · 雨なら',
      'たら: 行ったら · 安かったら · 雨だったら',
      'なら: 行くなら · 安いなら · 雨なら',
      '',
      '# Use',
      'と: machines, nature, directions',
      '- No request or invitation after と',
      'たら: a request or plan can follow',
      'たら + past: "when I did A, I found B"',
      'なら: advice about the other person’s plan',
      '〜ばいい: you only need to …'
    ],
    cast: [['Sara', 'visitor', 'blue', 0, 0], ['Mr Ito', 'shop owner', 'green', 0, 1]],
    steps: [
      { at: ['# 条件 · four ways to say "if"', 'と: always / an automatic result', 'ば: a general "if"; focus on the condition', 'たら: "if" or "when" — the safe default', 'なら: "if that is the case" (your topic)'], head: ['条件', 'じょうけん', 'jōken', 'conditions'],
        say: 'Japanese has <b>four</b> common ways to say “if”. They overlap, but each has a home ground.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'と · always', t: 'blue', s: ['春になると、暖かくなる。', 'はるになると、あたたかくなる。', 'haru ni naru to, atatakaku naru.', 'When spring comes, it gets warm.'] },
          { h: 'ば · general if', t: 'green', s: ['安ければ、買う。', 'やすければ、かう。', 'yasukereba, kau.', 'If it’s cheap, I’ll buy it.'] },
          { h: 'たら · if / when', t: 'amber', s: ['駅に着いたら、電話する。', 'えきについたら、でんわする。', 'eki ni tsuitara, denwa suru.', 'When I get to the station, I’ll call.'] },
          { h: 'なら · if that’s so', t: 'purple', s: ['京都に行くなら、秋がいい。', 'きょうとにいくなら、あきがいい。', 'Kyōto ni iku nara, aki ga ii.', 'If you’re going to Kyoto, autumn is best.'] }] } },
      { at: ['と: always / an automatic result', 'と: machines, nature, directions'], head: ['と', '', 'to', 'every time'],
        say: '<b>と</b>: whenever A happens, B follows <b>automatically</b> — machines, nature, habits.',
        v: 'flow', d: { from: ['このボタンを押す', 'このボタンをおす', 'kono botan o osu', 'press this button'], via: ['と', 'to · every time'], to: ['ドアが開きます。', 'ドアがあきます。', 'doa ga akimasu.', 'the door opens.'], t: 'blue',
          chips: ['お酒を飲むと、顔が赤くなる', '冬になると、雪が降る'] } },
      { at: ['と: machines, nature, directions'], head: ['道案内', 'みちあんない', 'michi annai', 'giving directions'],
        say: 'Directions are a classic use of と: do A, and B is <b>always</b> there.',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['すみません、駅はどこですか。', 'すみません、えきはどこですか。', 'sumimasen, eki wa doko desu ka.', 'Excuse me, where is the station?']],
          [1, ['この道をまっすぐ行くと、右にありますよ。', 'このみちをまっすぐいくと、みぎにありますよ。', 'kono michi o massugu iku to, migi ni arimasu yo.', 'Go straight along this road and it’s on the right.']],
          [0, ['ありがとうございます。', '', 'arigatō gozaimasu.', 'Thank you very much.'], 'hap']] } },
      { at: ['ば: a general "if"; focus on the condition', 'ば: 行けば · 安ければ · 雨なら', '〜ばいい: you only need to …'], head: ['ば形', 'ばけい', 'ba-kei', 'the ば form'],
        say: '<b>ば</b>: verbs change u → <b>e + ば</b>; い-adjectives take <b>ければ</b>; いい becomes よければ. 〜ばいい means “you only need to”.',
        v: 'rows', d: { cols: ['word', 'ば form', 'rule'], ct: ['gray', 'green', 'amber'], w: '1fr 1fr 190px',
          rows: CD_BA.map(function (r) { return [[r[0], r[1]], [r[2], r[3]], r[4]]; }) } },
      { at: ['たら: "if" or "when" — the safe default', 'たら: a request or plan can follow'], head: ['たら', '', 'tara', 'if / once'],
        say: '<b>たら</b> = た form + ら. It means “if” or “once”, and a request or a plan can follow it.',
        v: 'flow', d: { from: ['駅に着く', 'えきにつく', 'eki ni tsuku', 'arrive at the station'], via: ['た form + ら', 'tsuita + ra'], to: ['駅に着いたら、電話してください。', 'えきについたら、でんわしてください。', 'eki ni tsuitara, denwa shite kudasai.', 'When you get there, please call me.'], t: 'amber',
          note: 'A request after it is fine: たら is the <b>safe default</b>.' } },
      { at: ['たら + past: "when I did A, I found B"'], head: ['たら + 過去', 'たら + かこ', 'tara + kako', 'たら with a past ending'],
        say: 'With a past ending, たら means “when I did A, I found B” — a <b>discovery</b>.',
        v: 'flow', d: { from: ['窓を開けたら', 'まどをあけたら', 'mado o aketara', 'when I opened the window'], via: ['たら + past', 'discovery'], to: ['雪が降っていた。', 'ゆきがふっていた。', 'yuki ga futte ita.', 'it was snowing! (a surprise)'], t: 'amber' } },
      { at: ['なら: advice about the other person’s plan'], head: ['なら', '', 'nara', 'if that’s your plan'],
        say: '<b>なら</b> picks up <b>the other person’s topic</b> and gives advice about it. The advice can even come before the action.',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['来月、北海道に行きます。', 'らいげつ、ほっかいどうにいきます。', 'raigetsu, Hokkaidō ni ikimasu.', 'I’m going to Hokkaido next month.']],
          [1, ['北海道に行くなら、暖かいコートを持っていったほうがいいですよ。', 'ほっかいどうにいくなら、あたたかいコートをもっていったほうがいいですよ。', 'Hokkaidō ni iku nara, atatakai kōto o motte itta hō ga ii desu yo.', 'If you’re going to Hokkaido, you should take a warm coat.']]] } },
      { at: ['# Forms (行く · 安い · 雨)', 'と: 行くと · 安いと · 雨だと', 'ば: 行けば · 安ければ · 雨なら', 'たら: 行ったら · 安かったら · 雨だったら', 'なら: 行くなら · 安いなら · 雨なら'], head: ['形のまとめ', 'かたちのまとめ', 'katachi no matome', 'all the forms'],
        say: 'The four forms side by side. Nouns are the odd ones out: 雨<b>だと</b>, 雨<b>なら</b>, 雨<b>だったら</b>.',
        v: 'rows', d: { cols: ['', '行く · go', '安い · cheap', '雨 · rain'], ct: ['purple', 'blue', 'green', 'amber'], w: '90px 1fr 1fr 1fr', rows: [
          ['と', ['行くと', 'iku to'], ['安いと', 'yasui to'], ['雨だと', 'ame da to']],
          ['ば', ['行けば', 'ikeba'], ['安ければ', 'yasukereba'], ['雨なら', 'ame nara']],
          ['たら', ['行ったら', 'ittara'], ['安かったら', 'yasukattara'], ['雨だったら', 'ame dattara']],
          ['なら', ['行くなら', 'iku nara'], ['安いなら', 'yasui nara'], ['雨なら', 'ame nara']]] } },
      { at: ['- No request or invitation after と', 'なら: advice about the other person’s plan'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common slips'],
        say: 'Two slips the test loves: a request after <b>と</b>, and たら for advice about a trip that has not happened yet.',
        v: 'pairs', d: { items: [
          [['駅に着くと、電話してください。', 'えきにつくと、でんわしてください。', 'eki ni tsuku to, denwa shite kudasai.'], ['駅に着いたら、電話してください。', 'えきについたら、でんわしてください。', 'eki ni tsuitara, denwa shite kudasai.'], 'No request after <b>と</b> — use たら.'],
          [['東京に行ったら、新幹線が便利ですよ。', 'とうきょうにいったら、しんかんせんがべんりですよ。', 'Tōkyō ni ittara, shinkansen ga benri desu yo.'], ['東京に行くなら、新幹線が便利ですよ。', 'とうきょうにいくなら、しんかんせんがべんりですよ。', 'Tōkyō ni iku nara, shinkansen ga benri desu yo.'], 'The advice is about <b>getting there</b>, before the trip → なら.']] } },
      { at: ['# Use', 'たら: a request or plan can follow', 'なら: advice about the other person’s plan'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5200,
        say: 'Try it: “always” → と, a request after it → たら, advice on their plan → なら.',
        v: 'gap', d: { items: [
          ['春に', 'なると', '、桜が咲きます。', 'はるに＿＿、さくらがさきます。', 'haru ni ___, sakura ga sakimasu.', 'When spring comes, the cherry trees bloom. (always)'],
          ['家に', '帰ったら', '、メールしてください。', 'いえに＿＿、メールしてください。', 'ie ni ___, mēru shite kudasai.', 'When you get home, please send me a message.'],
          ['カメラを買う', 'なら', '、この店が安いですよ。', 'カメラをかう＿＿、このみせがやすいですよ。', 'kamera o kau ___, kono mise ga yasui desu yo.', 'If you’re buying a camera, this shop is cheap.']] } }
    ]
  }));

  /* ======================= 3. 〜ている ======================= */
  S.push(lesson({
    level: 'mid', key: 'm3', id: 'n4-te-iru', title: '〜ている: Doing Now or Done State', pillar: 'Grammar', file: 'n4-te-iru.md',
    tag: '<b>〜ている</b> means an action in progress <b>or</b> the state after a change — the verb decides which.',
    moral: 'Action verb + ている = doing now · change verb + ている = the result is there',
    code: [
      '# 〜ている · two main meanings',
      '1 Action in progress: 雨が降っている',
      '2 State after a change: 窓が開いている',
      '',
      '# Which one? Look at the verb',
      'Lasting actions: 食べる 読む 降る 待つ',
      'Instant changes: 結婚する 開く 着る 来る',
      '',
      '# Habits and jobs',
      '毎朝ジョギングしている',
      '銀行で働いている',
      '',
      '# Special verbs',
      '知っている (know) ↔ 知らない (don’t know)',
      '住んでいる · 持っている · 結婚している',
      '',
      '# Casual: 〜てる',
      '食べてる · 寝てる · 何してる？',
      '',
      '# 〜てある (first look)',
      '窓が開けてある: someone opened it on purpose'
    ],
    cast: [['Yui', 'friend', 'blue'], ['Sho', 'friend', 'green']],
    steps: [
      { at: ['# 〜ている · two main meanings', '1 Action in progress: 雨が降っている', '2 State after a change: 窓が開いている'], head: ['〜ている', '', 'te iru', 'two meanings'],
        say: 'The same ending, <b>〜ている</b>, has two main meanings. The verb in front decides which one you get.',
        v: 'cards', d: { cols: 2, items: [
          { h: '1 · in progress', t: 'blue', s: ['今、雨が降っています。', 'いま、あめがふっています。', 'ima, ame ga futte imasu.', 'It is raining now.'] },
          { h: '2 · state after a change', t: 'green', s: ['窓が開いています。', 'まどがあいています。', 'mado ga aite imasu.', 'The window is open.'] }],
          note: 'Same ending, two meanings — the <b>verb</b> decides.' } },
      { at: ['1 Action in progress: 雨が降っている', 'Lasting actions: 食べる 読む 降る 待つ'], head: ['進行中', 'しんこうちゅう', 'shinkōchū', 'in progress'],
        say: 'With a lasting action, ている is like “-ing”: the action has started and is <b>still going</b>.',
        v: 'time', d: { ticks: [[20, 'it started'], [86, 'it will stop']], now: 58, bars: [[20, 86, 'blue', '降っている · raining']],
          s: ['外は雨が降っています。', 'そとはあめがふっています。', 'soto wa ame ga futte imasu.', 'It is raining outside.'], t: 'blue' } },
      { at: ['2 State after a change: 窓が開いている', 'Instant changes: 結婚する 開く 着る 来る'], head: ['結果の状態', 'けっかのじょうたい', 'kekka no jōtai', 'the resulting state'],
        say: 'With a change verb, ている is the <b>state after</b> the change: she married once and is married now — not “getting married”.',
        v: 'time', d: { ticks: [[22, 'the wedding']], now: 78, dots: [[22, 'green', '結婚した · married']], bars: [[22, 100, 'green', '結婚している · is married']],
          s: ['姉は結婚しています。', 'あねはけっこんしています。', 'ane wa kekkon shite imasu.', 'My older sister is married.'], t: 'green' } },
      { at: ['# Which one? Look at the verb', 'Lasting actions: 食べる 読む 降る 待つ', 'Instant changes: 結婚する 開く 着る 来る'], head: ['動詞を見る', 'どうしをみる', 'dōshi o miru', 'look at the verb'],
        say: 'Ask: does the action <b>last</b>, or does it happen <b>at once</b>? 着ている is “is wearing”, not “is putting on”.',
        v: 'rows', d: { cols: ['verb type', 'examples', 'ている means'], ct: ['purple', 'blue', 'green'], w: '170px 1fr 1fr', rows: [
          [['lasting action', 'continues'], ['食べている・読んでいる', 'tabete iru · yonde iru'], ['is eating · is reading', 'in progress']],
          [['instant change', 'happens at once'], ['開いている・着ている', 'aite iru · kite iru'], ['is open · is wearing', 'resulting state']],
          [['instant change', 'arrival'], ['来ている', 'kite iru'], ['has come · is here', 'resulting state']]] } },
      { at: ['# Habits and jobs', '毎朝ジョギングしている', '銀行で働いている'], head: ['習慣と仕事', 'しゅうかんとしごと', 'shūkan to shigoto', 'habits and jobs'],
        say: 'Repeated actions and jobs use ている too: a <b>habit</b> that runs through this period of your life.',
        v: 'time', d: { ticks: [[14, 'Mon'], [30, 'Tue'], [46, 'Wed'], [62, 'Thu'], [78, 'Fri']], now: 90,
          dots: [[14, 'purple', ''], [30, 'purple', ''], [46, 'purple', ''], [62, 'purple', ''], [78, 'purple', '']],
          s: ['父は毎朝ジョギングしています。', 'ちちはまいあさジョギングしています。', 'chichi wa maiasa jogingu shite imasu.', 'My father jogs every morning.'], t: 'purple',
          note: '<b>銀行で働いています</b> — I work at a bank (my job now).' } },
      { at: ['# Special verbs', '知っている (know) ↔ 知らない (don’t know)', '住んでいる · 持っている · 結婚している'], head: ['特別な動詞', 'とくべつなどうし', 'tokubetsu na dōshi', 'special verbs'],
        say: 'Some verbs nearly always come with ている: 知っている, 住んでいる, 持っている. Watch the negative of 知る.',
        v: 'pairs', d: { items: [
          [['田中さんの住所を知っていません。', 'たなかさんのじゅうしょをしっていません。', 'Tanaka-san no jūsho o shitte imasen.'], ['田中さんの住所を知りません。', 'たなかさんのじゅうしょをしりません。', 'Tanaka-san no jūsho o shirimasen.'], '“Know” is <b>知っている</b>, but “don’t know” is <b>知らない / 知りません</b>.'],
          [['私は大阪に住みます。', 'わたしはおおさかにすみます。', 'watashi wa Ōsaka ni sumimasu.'], ['私は大阪に住んでいます。', 'わたしはおおさかにすんでいます。', 'watashi wa Ōsaka ni sunde imasu.'], 'Where you live now is a state: <b>住んでいる</b>. 住みます sounds like a future plan.']] } },
      { at: ['# Casual: 〜てる', '食べてる · 寝てる · 何してる？'], head: ['〜てる', '', 'teru', 'the casual short form'],
        say: 'In speech the い drops: 食べて<b>る</b>, 何して<b>る</b>？ You will hear てる far more often than ている.',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['今、何してる？', 'いま、なにしてる？', 'ima, nani shiteru?', 'What are you doing now?']],
          [1, ['晩ご飯食べてる。どうしたの？', 'ばんごはんたべてる。どうしたの？', 'bangohan tabeteru. dō shita no?', 'I’m eating dinner. What’s up?']],
          [0, ['あとで電話してもいい？', 'あとででんわしてもいい？', 'ato de denwa shite mo ii?', 'Can I call you later?']]] } },
      { at: ['# 〜てある (first look)', '窓が開けてある: someone opened it on purpose'], head: ['〜てある', '', 'te aru', 'done on purpose'],
        say: 'A first look at <b>〜てある</b>: someone did it on purpose and the result is still there — say, a window opened to air the room before guests come.',
        v: 'cards', d: { cols: 2, items: [
          { h: '開いている · just a state', t: 'blue', s: ['窓が開いています。', 'まどがあいています。', 'mado ga aite imasu.', 'The window is open.'] },
          { h: '開けてある · done on purpose', t: 'amber', s: ['窓が開けてあります。', 'まどがあけてあります。', 'mado ga akete arimasu.', 'The window has been opened (for a reason).'] }],
          note: '〜てある uses a verb someone <b>does</b> (開ける) and hints at the purpose.' } },
      { at: ['1 Action in progress: 雨が降っている', '2 State after a change: 窓が開いている', '知っている (know) ↔ 知らない (don’t know)'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5200,
        say: 'Try it: put each verb in the て form before いる, and decide whether it is an action or a state.',
        v: 'gap', d: { items: [
          ['兄は今、部屋でテレビを', '見て', 'います。', 'あにはいま、へやでテレビを＿＿います。', 'ani wa ima, heya de terebi o ___ imasu.', 'My brother is watching TV in his room now. (action)'],
          ['すみません、駅までの道を', '知って', 'いますか。', 'すみません、えきまでのみちを＿＿いますか。', 'sumimasen, eki made no michi o ___ imasu ka.', 'Excuse me, do you know the way to the station?'],
          ['あれ？ドアが', '閉まって', 'いますね。', 'あれ？ドアが＿＿いますね。', 'are? doa ga ___ imasu ne.', 'Huh? The door is closed. (state)']] } }
    ]
  }));

  /* ======================= 4. Volitional ======================= */
  var VO_U = 'うくぐすつぬぶむる', VO_O = 'おこごそとのぼもろ';
  var VO_G1 = [['行く', 'iku', '行こう', 'ikō'], ['飲む', 'nomu', '飲もう', 'nomō'], ['話す', 'hanasu', '話そう', 'hanasō'],
    ['待つ', 'matsu', '待とう', 'matō'], ['買う', 'kau', '買おう', 'kaō'], ['帰る', 'kaeru', '帰ろう', 'kaerō']];
  VO_G1.forEach(function (r) {
    var i = VO_U.indexOf(r[0].slice(-1));
    if (i < 0 || r[0].slice(0, -1) + VO_O[i] + 'う' !== r[2]) fail('n4-volitional', 'group 1 data ' + r[0]);
  });
  S.push(lesson({
    level: 'mid', key: 'm4', id: 'n4-volitional', title: 'Volitional: Let’s and I’m Going To', pillar: 'Grammar', file: 'n4-volitional.md',
    tag: 'The <b>volitional form</b> (行こう, 食べよう): casual “let’s”, polite ましょう, and plans with <b>〜ようと思う</b>.',
    moral: 'G1 → o-sound + う · G2 → よう · する → しよう · 来る → こよう',
    code: [
      '# 意向形 · volitional form',
      'Casual "let’s": 行こう',
      'Polite "let’s": 行きましょう',
      'A plan: 行こうと思う / 思っている',
      '',
      '# Forms',
      'Group 1: u → o + う  行く→行こう · 飲む→飲もう',
      'Group 2: drop る + よう  食べる→食べよう',
      'Group 3: する→しよう · 来る→来よう (こよう)',
      '',
      '# Inviting (polite)',
      '〜ませんか: would you like to? (asks)',
      '〜ましょうか: shall we? / shall I?',
      '〜ましょう: let’s (agreed)',
      '',
      '# Intention',
      '〜ようと思う: I’m thinking of …',
      '〜ようと思っている: I’ve been planning to …',
      'V-る + つもりだ: I intend to (firmer)'
    ],
    cast: [['Nao', 'colleague', 'blue', 0, 0], ['Emi', 'Nao’s friend', 'green', 0, 1], ['Ms Saito', 'colleague', 'purple', 0, 1]],
    steps: [
      { at: ['# 意向形 · volitional form', 'Casual "let’s": 行こう'], head: ['意向形', 'いこうけい', 'ikōkei', 'volitional form'],
        say: 'The <b>volitional form</b> is the casual “let’s”: 休もう, 入ろう. Said to yourself, it means “I’ll …”.',
        v: 'talk', d: { fresh: 2, lines: [
          [0, ['疲れたね。少し休もう。', 'つかれたね。すこしやすもう。', 'tsukareta ne. sukoshi yasumō.', 'I’m tired. Let’s take a short break.']],
          [1, ['うん、休もう。あのカフェに入ろう。', 'うん、やすもう。あのカフェにはいろう。', 'un, yasumō. ano kafe ni hairō.', 'Yes, let’s. Let’s go into that café.'], 'hap']] } },
      { at: ['Group 1: u → o + う  行く→行こう · 飲む→飲もう'], head: ['グループ1', '', 'gurūpu ichi', 'Group 1'],
        say: 'Group 1: move the last sound to the <b>o-row</b> and add う. 帰る looks like Group 2 but gives 帰<b>ろう</b>.',
        v: 'rows', d: { cols: ['dictionary', 'u → o', 'volitional'], ct: ['gray', 'amber', 'blue'], w: '1fr 140px 1fr', on: 5,
          rows: VO_G1.map(function (r) {
            var i = VO_U.indexOf(r[0].slice(-1));
            return [[r[0], r[1]], VO_U[i] + ' → ' + VO_O[i], [r[2], r[3]]];
          }) } },
      { at: ['Group 2: drop る + よう  食べる→食べよう', 'Group 3: する→しよう · 来る→来よう (こよう)'], head: ['グループ2と3', '', 'gurūpu ni to san', 'Groups 2 and 3'],
        say: 'Group 2 drops る and adds <b>よう</b>. する → <b>しよう</b>, 来る → <b>こよう</b>.',
        v: 'rows', d: { cols: ['dictionary', 'rule', 'volitional'], ct: ['gray', 'amber', 'green'], w: '1fr 170px 1fr', rows: [
          [['食べる', 'taberu'], 'drop る + よう', ['食べよう', 'tabeyō']],
          [['見る', 'miru'], 'drop る + よう', ['見よう', 'miyō']],
          [['起きる', 'okiru'], 'drop る + よう', ['起きよう', 'okiyō']],
          [['する', 'suru'], 'irregular', ['しよう', 'shiyō']],
          [['来る', 'kuru'], 'irregular', ['来よう', 'koyō']]] } },
      { at: ['# Inviting (polite)', '〜ませんか: would you like to? (asks)', '〜ましょうか: shall we? / shall I?', '〜ましょう: let’s (agreed)'], head: ['誘う', 'さそう', 'sasou', 'inviting politely'],
        say: 'Polite invitations: <b>〜ませんか</b> asks and leaves room to say no; <b>〜ましょう</b> fits once the plan is agreed.',
        v: 'cards', d: { items: [
          { h: '〜ませんか · would you like to?', t: 'blue', s: ['一緒に行きませんか。', 'いっしょにいきませんか。', 'issho ni ikimasen ka.', 'Would you like to go together?'] },
          { h: '〜ましょうか · shall we?', t: 'amber', s: ['一緒に行きましょうか。', 'いっしょにいきましょうか。', 'issho ni ikimashō ka.', 'Shall we go together?'] },
          { h: '〜ましょう · let’s', t: 'green', s: ['一緒に行きましょう。', 'いっしょにいきましょう。', 'issho ni ikimashō.', 'Let’s go together.'] }],
          note: 'Ask with <b>ませんか</b>; once they agree, say <b>ましょう</b>.' } },
      { at: ['〜ませんか: would you like to? (asks)', '〜ましょう: let’s (agreed)'], head: ['昼休み', 'ひるやすみ', 'hiruyasumi', 'lunch break'],
        say: 'At work: one person invites with ませんか, the other accepts with ましょう, and <b>ましょうか</b> suggests the details.',
        v: 'talk', d: { fresh: 3, lines: [
          [2, ['昼ご飯、一緒に食べませんか。', 'ひるごはん、いっしょにたべませんか。', 'hirugohan, issho ni tabemasen ka.', 'Would you like to have lunch together?']],
          [0, ['いいですね。食べましょう。', 'いいですね。たべましょう。', 'ii desu ne. tabemashō.', 'Sounds good. Let’s.'], 'hap'],
          [2, ['駅前の店に行きましょうか。', 'えきまえのみせにいきましょうか。', 'ekimae no mise ni ikimashō ka.', 'Shall we go to the place by the station?']]] } },
      { at: ['# Intention', '〜ようと思う: I’m thinking of …', '〜ようと思っている: I’ve been planning to …'], head: ['〜ようと思う', '', 'yō to omou', 'I’m thinking of …'],
        say: 'Volitional + <b>と思う</b> = “I’m thinking of doing”. と思っている shows a plan you have had for a while.',
        v: 'flow', d: { from: ['引っ越す', 'ひっこす', 'hikkosu', 'move house'], via: ['volitional + と思う', 'hikkosō + to omou'], to: ['引っ越そうと思っています。', 'ひっこそうとおもっています。', 'hikkosō to omotte imasu.', 'I’m thinking of moving house.'], t: 'purple',
          chips: ['試験を受けようと思う', '車を買おうと思っている'] } },
      { at: ['V-る + つもりだ: I intend to (firmer)', '〜ようと思う: I’m thinking of …'], head: ['つもり', '', 'tsumori', 'a firm intention'],
        say: '<b>つもり</b> sounds firmer: the decision is made. ようと思う is softer — you are still thinking.',
        v: 'cards', d: { cols: 2, items: [
          { h: '〜ようと思っています · thinking about it', t: 'blue', s: ['来年、留学しようと思っています。', 'らいねん、りゅうがくしようとおもっています。', 'rainen, ryūgaku shiyō to omotte imasu.', 'I’m thinking of studying abroad next year.'] },
          { h: '〜つもりです · firm intention', t: 'purple', s: ['来年、留学するつもりです。', 'らいねん、りゅうがくするつもりです。', 'rainen, ryūgaku suru tsumori desu.', 'I intend to study abroad next year.'] }],
          note: 'つもり follows the <b>dictionary form</b>, not the volitional.' } },
      { at: ['Group 1: u → o + う  行く→行こう · 飲む→飲もう', 'Group 2: drop る + よう  食べる→食べよう'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common slips'],
        say: 'Most slips come from the wrong verb group: 起きる is Group 2, 帰る is Group 1.',
        v: 'pairs', d: { items: [
          [['明日は早く起きろうと思う。', 'あしたははやくおきろうとおもう。', 'ashita wa hayaku okirō to omou.'], ['明日は早く起きようと思う。', 'あしたははやくおきようとおもう。', 'ashita wa hayaku okiyō to omou.'], '起きる is Group 2: drop る + <b>よう</b>.'],
          [['そろそろ帰りよう。', 'そろそろかえりよう。', 'sorosoro kaeriyō.'], ['そろそろ帰ろう。', 'そろそろかえろう。', 'sorosoro kaerō.'], '帰る is Group 1: る → <b>ろう</b>.']] } },
      { at: ['# Forms', '# Intention'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5200,
        say: 'Try it: find the verb group first, then build the volitional form.',
        v: 'gap', d: { items: [
          ['雨がやんだら、散歩', 'しよう', '。', 'あめがやんだら、さんぽ＿＿。', 'ame ga yandara, sanpo ___.', 'When the rain stops, let’s go for a walk.'],
          ['夏休みに国へ', '帰ろう', 'と思っています。', 'なつやすみにくにへ＿＿とおもっています。', 'natsuyasumi ni kuni e ___ to omotte imasu.', 'I’m thinking of going home for the summer holidays.'],
          ['もう遅いから、', '寝よう', 'か。', 'もうおそいから、＿＿か。', 'mō osoi kara, ___ ka.', 'It’s late — shall we go to bed?']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n4-give-receive': {
      facts: [['あげる', 'Give: me / my side → others'], ['くれる', 'Give: others → me / my side'], ['もらう', 'Receive: I get from someone (に / から)'],
        ['ウチ / ソト', 'My side (me, family, my team) / outside'], ['さしあげる · くださる · いただく', 'Polite partners of あげる · くれる · もらう']],
      pitfalls: ['Using あげる when the thing comes to you (友だちが私にあげた ✗).', 'Using くれる between two other people.',
        'Saying 〜てあげる to a superior; it can sound like doing them a big favour. Offer with お手伝いしましょうか instead.'],
      uses: ['Thanking colleagues: 資料を送ってくれてありがとう.', 'Reporting help: 先輩に教えてもらいました.', 'Gifts and souvenirs (お土産) at the office.'],
      interview: [{ q: 'What is the difference between 先生が教えてくれた and 先生に教えてもらった?', a: 'Same event. くれた makes the teacher the subject (they did it for me); もらった makes me the subject (I received the favour, often because I asked).' }]
    },
    'n4-conditionals': {
      facts: [['と', 'Always / automatic: 押すと開く'], ['ば', 'General “if”: 安ければ買う; 〜ばいい = you only need to'], ['たら', '“If / once”; the most flexible; たら + past = discovery'],
        ['なら', '“If that is so”: advice on the other person’s topic'], ['Nouns', '雨だと · 雨なら · 雨だったら']],
      pitfalls: ['A request or invitation after と.', 'Using たら for advice about a trip that has not started (東京に行ったら、新幹線が便利 ✗).', 'Forgetting いい → よければ.'],
      uses: ['Directions: まっすぐ行くと、右にあります.', 'Instructions at work: 終わったら、教えてください.', 'Recommendations: 京都に行くなら、秋がいいですよ.'],
      interview: [{ q: 'If you are unsure which conditional to use, which is safest?', a: 'たら. It covers “if” and “when” and allows a request or plan after it; と and なら have narrower uses.' }]
    },
    'n4-te-iru': {
      facts: [['Action + ている', 'In progress: 食べている'], ['Change + ている', 'Resulting state: 開いている, 結婚している'], ['Habit / job', '毎朝走っている, 銀行で働いている'],
        ['知っている / 知らない', 'Know / don’t know'], ['〜てる', 'Casual short form'], ['〜てある', 'State left on purpose by someone']],
      pitfalls: ['Reading 結婚している as “is getting married”.', 'Saying 知っていない for “don’t know”.', 'Using 住みます for where you live now.'],
      uses: ['Describing what people are doing: 今、会議をしています.', 'Describing states: 電気がついています.', 'Introducing yourself: 東京に住んでいます.'],
      interview: [{ q: 'Why does 着ている mean “is wearing” and not “is putting on”?', a: '着る is an instant change verb; ている shows the state after the change, so the clothes are on now.' }]
    },
    'n4-volitional': {
      facts: [['意向形', 'Volitional form: 行こう, 食べよう, しよう, こよう'], ['〜ましょう', 'Polite “let’s”'], ['〜ませんか', 'Polite invitation (asks)'],
        ['〜ようと思う', 'I’m thinking of …'], ['〜つもりだ', 'I intend to … (dictionary form + つもり)']],
      pitfalls: ['Using the Group 2 rule on Group 1 verbs (帰よう ✗ → 帰ろう).', 'Reading 来よう as きよう; it is こよう.', 'Putting the volitional before つもり (行こうつもり ✗).'],
      uses: ['Inviting colleagues: 一緒に帰りませんか.', 'Talking about plans: 来年、資格を取ろうと思っています.', 'Agreeing on plans in chat: じゃあ、7時に会おう.'],
      interview: [{ q: 'Why invite a senior with 〜ませんか rather than 〜ましょう?', a: '〜ませんか asks and leaves room to refuse; 〜ましょう assumes they already agree.' }]
    }
  });
})();
