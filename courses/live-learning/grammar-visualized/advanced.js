/* Japanese Grammar Visualized track: Advanced lessons (level 'adv'): the four conditionals as arrows,
 * giving and receiving around your circle, passive and causative as who-pushes-whom arrows.
 * Uses the engine in core.js (window.TGV). Every example sentence is original, written for this track.
 * People, companies and figures are fictional examples. CSS: core.css (every class and id starts with tgrammarvis-). */
(function () {
  'use strict';
  var T = window.TGV, lesson = T.lesson, fail = T.fail;
  var S = [];

  /* ======================= 1. Four ifs ======================= */
  /* ば forms: [dictionary, ば form, kind] — checked: Group 1 e-row + ば, い-adjective い → ければ */
  var BA = [['行く', '行けば', 'g1'], ['飲む', '飲めば', 'g1'], ['安い', '安ければ', 'i'], ['寒い', '寒ければ', 'i']];
  var E_ROW = { 'く': 'け', 'む': 'め' };
  BA.forEach(function (r) {
    var ok = r[2] === 'g1' ? r[0].slice(0, -1) + E_ROW[r[0].slice(-1)] + 'ば' === r[1] : r[0].slice(0, -1) + 'ければ' === r[1];
    if (!ok) fail('gv-conditionals', 'ば form ' + r[0]);
  });
  S.push(lesson({
    level: 'adv', key: 'a1', id: 'gv-conditionals', title: 'Four Ifs: と, ば, たら, なら', pillar: 'Conditionals', file: 'conditionals.md',
    tag: 'Japanese has four ways to say “if”. Draw the arrow between A and B, and the shape tells you which one fits: <b>always</b>, <b>only if</b>, <b>once</b>, or <b>given that</b>.',
    moral: 'と always · ば only if · たら once it happens · なら given that',
    code: [
      '# Four ways to say “if”',
      'と: A always brings B (machines, nature, directions)',
      '  ボタンを押すと、ドアが開く',
      'ば: B happens on condition A (the requirement)',
      '  急げば、間に合う',
      'たら: once A has happened, B (the all-rounder)',
      '  駅に着いたら、電話してください',
      'なら: given A (what you just said), my advice is B',
      '  パソコンを買うなら、秋がいい',
      '',
      '# Rules of thumb',
      'と / ば: no request or invitation in B after an action verb',
      'たら: A finishes first, then B',
      'なら: B can come before A in time',
      '',
      '# Forms',
      'ば: 行けば · 安ければ · 静かなら(ば) · 雨なら(ば)',
      'たら: 行ったら · 安かったら · 雨だったら'
    ],
    steps: [
      { at: ['# Four ways to say “if”', 'と: A always brings B (machines, nature, directions)', '  ボタンを押すと、ドアが開く'], head: ['と ＝ いつも', 'と ＝ いつも', 'to = itsumo', 'と = every time'],
        say: '<b>と</b> is a solid, automatic arrow: every time A happens, B follows. Machines, nature, habits.',
        v: 'cond', d: { a: ['ボタンを押す', 'press the button'], b: ['ドアが開く', 'the door opens'], p: 'と', lab: 'every time', mode: 'auto', t: 'blue',
          s: ['このボタンを押すと、ドアが開きます。', 'このボタンをおすと、ドアがあきます。', 'kono botan o osu to, doa ga akimasu.', 'When you press this button, the door opens.'] } },
      { at: ['と: A always brings B (machines, nature, directions)'], head: ['道案内の と', 'みちあんないの と', 'michiannai no to', 'と in directions'],
        say: 'Directions use the same automatic arrow: do A and you <b>will find</b> B. You do not choose the result; it is just there.',
        v: 'cond', d: { a: ['まっすぐ行く', 'go straight'], b: ['右に銀行がある', 'a bank is on the right'], p: 'と', lab: 'you will find', mode: 'auto', t: 'blue',
          s: ['まっすぐ行くと、右に銀行があります。', 'まっすぐいくと、みぎにぎんこうがあります。', 'massugu iku to, migi ni ginkō ga arimasu.', 'Go straight and you’ll see a bank on the right.'] } },
      { at: ['ば: B happens on condition A (the requirement)', '  急げば、間に合う'], head: ['ば ＝ 条件', 'ば ＝ じょうけん', 'ba = jōken', 'ば = the requirement'],
        say: '<b>ば</b> puts a gate on the arrow: B happens <b>only if</b> A is met. The focus is on the condition itself.',
        v: 'cond', d: { a: ['急ぐ', 'hurry'], b: ['間に合う', 'make it in time'], p: 'ば', lab: 'only if', mode: 'gate', t: 'amber',
          s: ['急げば、間に合います。', 'いそげば、まにあいます。', 'isogeba, ma ni aimasu.', 'If you hurry, you’ll make it.'], note: 'Often in advice: どうすれば<b>いい</b>ですか, what should I do?' } },
      { at: ['# Forms', 'ば: 行けば · 安ければ · 静かなら(ば) · 雨なら(ば)'], head: ['ば形の作り方', 'ばけいのつくりかた', 'ba-kei no tsukurikata', 'making the ば form'],
        say: 'Verbs use the <b>e-row + ば</b>; い-adjectives swap い for <b>ければ</b>; nouns and な-adjectives use <b>なら(ば)</b>.',
        v: 'rows', d: { cols: ['word', 'rule', 'ば form'], ct: ['gray', 'amber', 'green'], w: '1fr 1.2fr 1fr', rows: [
          [[BA[0][0], 'G1 verb · go'], 'e-row + ば', [BA[0][1], 'ikeba']],
          [['食べる', 'G2 verb · eat'], 'drop る + れば', ['食べれば', 'tabereba']],
          [[BA[2][0], 'い-adj · cheap'], 'い → ければ', [BA[2][1], 'yasukereba']],
          [['静か', 'な-adj · quiet'], '+ なら(ば)', ['静かなら', 'shizuka nara']],
          [['雨', 'noun · rain'], '+ なら(ば)', ['雨なら', 'ame nara']]] } },
      { at: ['たら: once A has happened, B (the all-rounder)', '  駅に着いたら、電話してください', 'たら: A finishes first, then B'], head: ['たら ＝ 〜したら', 'たら ＝ 〜したら', 'tara = … shitara', 'たら = once it happens'],
        say: '<b>たら</b> is a timeline: A <b>finishes</b> (✓), then B starts. It is the safest all-round “if / when”.',
        v: 'cond', d: { a: ['駅に着く', 'arrive at the station'], b: ['電話してください', 'please call me'], p: 'たら', lab: 'once A is done', mode: 'after', t: 'green', tl: ['arrive', 'call'],
          s: ['駅に着いたら、電話してください。', 'えきについたら、でんわしてください。', 'eki ni tsuitara, denwa shite kudasai.', 'When you get to the station, please call me.'] } },
      { at: ['と / ば: no request or invitation in B after an action verb'], head: ['お願いは たら で', 'おねがいは たら で', 'onegai wa tara de', 'requests take たら'],
        say: 'An automatic と cannot carry a <b>request</b>: the speaker’s wish is not automatic. After an action verb, use <b>たら</b>.',
        v: 'pairs', d: { items: [
          [['駅に着くと、電話してください。', 'えきにつくと、でんわしてください。', 'eki ni tsuku to, denwa shite kudasai.', 'and automatically, please call (wrong)'], ['駅に着いたら、電話してください。', 'えきについたら、でんわしてください。', 'eki ni tsuitara, denwa shite kudasai.', 'When you arrive, please call.'], 'と + request does not work.'],
          [['仕事が終わると、飲みに行きましょう。', 'しごとがおわると、のみにいきましょう。', 'shigoto ga owaru to, nomi ni ikimashō.', 'and automatically, let’s go for a drink (wrong)'], ['仕事が終わったら、飲みに行きましょう。', 'しごとがおわったら、のみにいきましょう。', 'shigoto ga owattara, nomi ni ikimashō.', 'Let’s go for a drink when work is over.'], 'Invitations too. (ば + request is fine after a state: 時間があれば、手伝ってください.)']] } },
      { at: ['なら: given A (what you just said), my advice is B', '  パソコンを買うなら、秋がいい', 'なら: B can come before A in time'], head: ['なら ＝ それなら', 'なら ＝ それなら', 'nara = sore nara', 'なら = given that'],
        say: '<b>なら</b> picks up what the other person said and gives advice about it. The arrow points <b>back</b>: B may even happen first.',
        v: 'cond', d: { a: ['京都に行く', 'go to Kyoto (your plan)'], b: ['ホテルを早く予約する', 'book a hotel early'], p: 'なら', lab: 'given that plan', mode: 'given', t: 'purple', tl: ['go to Kyoto', 'book'],
          s: ['京都に行くなら、ホテルを早く予約したほうがいいですよ。', 'きょうとにいくなら、ホテルをはやくよやくしたほうがいいですよ。', 'Kyōto ni iku nara, hoteru o hayaku yoyaku shita hō ga ii desu yo.', 'If you’re going to Kyoto, you’d better book a hotel early.'],
          note: 'Booking (B) comes <b>before</b> the trip (A): only なら allows this.' } },
      { at: ['# Rules of thumb', 'と / ば: no request or invitation in B after an action verb', 'たら: A finishes first, then B', 'なら: B can come before A in time'], head: ['どれを使う？', 'どれをつかう？', 'dore o tsukau?', 'which one?'],
        say: 'Pick by the <b>shape of the arrow</b>. When in doubt in conversation, たら is usually safe.',
        v: 'rows', d: { cols: ['the arrow', 'use', 'example'], ct: ['gray', 'amber', 'blue'], w: '1.3fr 80px 1.5fr', rows: [
          ['automatic, every time', ['と', 'to'], ['春になると、桜が咲く', 'when spring comes, cherries bloom']],
          ['only if this condition', ['ば', 'ba'], ['安ければ、買う', 'I’ll buy it if it is cheap']],
          ['once A has happened', ['たら', 'tara'], ['終わったら、帰ろう', 'let’s go home when we’re done']],
          ['given what you said', ['なら', 'nara'], ['寿司なら、あの店がいい', 'for sushi, that place is good']]] } },
      { at: ['と: A always brings B (machines, nature, directions)', 'たら: once A has happened, B (the all-rounder)', 'なら: given A (what you just said), my advice is B'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5800,
        say: 'Your turn: draw the arrow in your head, then choose.',
        v: 'gap', d: { items: [
          ['春に', 'なると', '、暖かくなる。', 'はるに＿＿、あたたかくなる。', 'haru ni ___, atatakaku naru.', 'When spring comes, it gets warm. (always)'],
          ['仕事が', '終わったら', '、飲みに行きませんか。', 'しごとが＿＿、のみにいきませんか。', 'shigoto ga ___, nomi ni ikimasen ka.', 'Shall we go for a drink when work is over? (invitation)'],
          ['A: 日本語を勉強したい。B: 勉強する', 'なら', '、このアプリがいいよ。', 'べんきょうする＿＿、このアプリがいいよ。', 'benkyō suru ___, kono apuri ga ii yo.', 'If you want to study, this app is good. (advice on a plan)']] } }
    ]
  }));

  /* ======================= 2. Giving and receiving ======================= */
  var ME = ['私', 'me', 'blue'], AIKO = ['アイコ', 'friend', 'amber'], SIS = ['妹', 'my sister', 'blue'], KEN = ['ケン', 'classmate', 'purple'];
  S.push(lesson({
    level: 'adv', key: 'a2', id: 'gv-giving', title: 'Giving and Receiving: Arrows Around Your Circle', pillar: 'Verb pairs', file: 'giving-receiving.md',
    tag: 'あげる, くれる and もらう describe the same handover from different seats. Draw a <b>circle</b> around you and your people: the verb depends on which way the arrow crosses it.',
    moral: 'Away from my circle あげる · into my circle くれる · I receive もらう',
    code: [
      '# Three verbs, one question: which way?',
      'あげる: giving away from me / my side',
      'くれる: giving toward me / my side',
      'もらう: I (or my side) receive · from = に / から',
      '',
      '# The circle (ウチ) = me + my people',
      'family, my team, close friends',
      'Outsider to outsider: あげる',
      '',
      '# Favours: add a て form',
      '〜てあげる · 〜てくれる · 〜てもらう',
      '',
      '# Polite versions',
      'さしあげる · くださる · いただく',
      '',
      '# Careful',
      '〜てあげる to a senior sounds pushy: offer with 〜ましょうか'
    ],
    steps: [
      { at: ['# Three verbs, one question: which way?', 'あげる: giving away from me / my side'], head: ['あげる', 'あげる', 'ageru', 'give (away from me)'],
        say: 'The gift leaves <b>my circle</b> and goes out to Aiko: <b>あげる</b>.',
        v: 'arrows', d: { ppl: [ME, AIKO], zone: [0], zl: 'my circle', ar: [[0, 1, 'あげる', 'amber']], obj: '本', hap: [1],
          s: ['私はアイコさんに本をあげました。', 'わたしはアイコさんにほんをあげました。', 'watashi wa Aiko-san ni hon o agemashita.', 'I gave Aiko a book.'] } },
      { at: ['くれる: giving toward me / my side'], head: ['くれる', 'くれる', 'kureru', 'give (to me)'],
        say: 'Reverse the arrow: the gift <b>comes into</b> my circle. Now the verb is <b>くれる</b>, and 私に can be left out.',
        v: 'arrows', d: { ppl: [ME, AIKO], zone: [0], zl: 'my circle', ar: [[1, 0, 'くれる', 'green']], obj: '本', hap: [0],
          s: ['アイコさんが（私に）本をくれました。', 'アイコさんが（わたしに）ほんをくれました。', 'Aiko-san ga (watashi ni) hon o kuremashita.', 'Aiko gave me a book.'] } },
      { at: ['もらう: I (or my side) receive · from = に / から'], head: ['もらう', 'もらう', 'morau', 'receive'],
        say: 'Same handover, told from the <b>receiver’s seat</b>: <b>もらう</b>. The giver takes に or から.',
        v: 'arrows', d: { ppl: [ME, AIKO], zone: [0], zl: 'my circle', ar: [[1, 0, 'もらう ← I receive', 'blue', 1]], obj: '本', hap: [0],
          s: ['私はアイコさんに本をもらいました。', 'わたしはアイコさんにほんをもらいました。', 'watashi wa Aiko-san ni hon o moraimashita.', 'I got a book from Aiko.'], note: 'くれる and もらう describe the <b>same event</b>; the topic changes.' } },
      { at: ['# The circle (ウチ) = me + my people', 'family, my team, close friends'], head: ['ウチの人', 'ウチのひと', 'uchi no hito', 'my people'],
        say: 'My sister is <b>inside</b> my circle. So when Ken gives her something, it still comes <b>toward</b> my side: くれる.',
        v: 'arrows', d: { ppl: [ME, SIS, KEN], zone: [0, 1], zl: 'my circle (ウチ)', ar: [[2, 1, 'くれる', 'green']], obj: 'お菓子', hap: [1],
          s: ['ケンさんが妹にお菓子をくれました。', 'ケンさんがいもうとにおかしをくれました。', 'Ken-san ga imōto ni okashi o kuremashita.', 'Ken gave my sister some sweets.'] } },
      { at: ['Outsider to outsider: あげる'], head: ['ソトからソトへ', 'ソトからソトへ', 'soto kara soto e', 'outsider to outsider'],
        say: 'If the arrow never touches my circle, use the neutral <b>あげる</b>.',
        v: 'arrows', d: { ppl: [ME, KEN, AIKO], zone: [0], zl: 'my circle', ar: [[1, 2, 'あげる', 'amber']], obj: '花', dim: [0], hap: [2],
          s: ['ケンさんがアイコさんに花をあげました。', 'ケンさんがアイコさんにはなをあげました。', 'Ken-san ga Aiko-san ni hana o agemashita.', 'Ken gave Aiko flowers.'] } },
      { at: ['# Favours: add a て form', '〜てあげる · 〜てくれる · 〜てもらう'], head: ['〜てくれる', '〜てくれる', '… te kureru', 'a favour for me'],
        say: 'Actions can be gifts too. Attach the verb in <b>て form</b>: Mum helped (as a favour to me) = 手伝って<b>くれた</b>.',
        v: 'arrows', d: { ppl: [ME, ['母', 'my mother', 'blue']], zone: [0, 1], zl: 'my circle', ar: [[1, 0, '手伝ってくれた', 'green']], hap: [0],
          s: ['母が引っ越しを手伝ってくれました。', 'ははがひっこしをてつだってくれました。', 'haha ga hikkoshi o tetsudatte kuremashita.', 'My mother helped me move.'], note: 'Without くれた, the sentence is a bare fact with no thanks in it.' } },
      { at: ['〜てあげる · 〜てくれる · 〜てもらう'], head: ['〜てもらう', '〜てもらう', '… te morau', 'getting someone to do it'],
        say: '<b>〜てもらう</b> = I receive the action: I had a friend take my photo. It often means you asked for it.',
        v: 'arrows', d: { ppl: [ME, AIKO], zone: [0], zl: 'my circle', ar: [[1, 0, '撮ってもらった', 'blue', 1]], hap: [0],
          s: ['友だちに写真を撮ってもらいました。', 'ともだちにしゃしんをとってもらいました。', 'tomodachi ni shashin o totte moraimashita.', 'I had a friend take a photo of me.'] } },
      { at: ['# Polite versions', 'さしあげる · くださる · いただく', '# Careful', '〜てあげる to a senior sounds pushy: offer with 〜ましょうか'], head: ['丁寧な形', 'ていねいなかたち', 'teinei na katachi', 'polite forms'],
        say: 'With seniors and customers each verb has a <b>polite twin</b>. And never say 〜てあげる to a senior; offer instead.',
        v: 'rows', d: { cols: ['plain', 'polite', 'when'], ct: ['gray', 'purple', 'blue'], w: '1fr 1fr 1.6fr', rows: [
          [['あげる', 'ageru'], ['さしあげる', 'sashiageru'], 'I give to a senior or customer'],
          [['くれる', 'kureru'], ['くださる', 'kudasaru'], 'a senior gives to me'],
          [['もらう', 'morau'], ['いただく', 'itadaku'], 'I receive from a senior'],
          [['手伝ってあげます', 'sounds pushy'], ['お手伝いしましょうか', 'shall I help?'], 'offering help to your manager']] } },
      { at: ['あげる: giving away from me / my side', 'くれる: giving toward me / my side'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Your turn: which way does the arrow cross the circle?',
        v: 'gap', d: { items: [
          ['誕生日に父が時計を', 'くれました', '。', 'たんじょうびにちちがとけいを＿＿。', 'tanjōbi ni chichi ga tokei o ___.', 'My father gave me a watch for my birthday.'],
          ['私は弟に古いゲームを', 'あげました', '。', 'わたしはおとうとにふるいゲームを＿＿。', 'watashi wa otōto ni furui gēmu o ___.', 'I gave my younger brother an old game.'],
          ['先生に推薦状を書いて', 'いただきました', '。', 'せんせいにすいせんじょうをかいて＿＿。', 'sensei ni suisenjō o kaite ___.', 'My teacher kindly wrote me a reference letter.']] } }
    ]
  }));

  /* ======================= 3. Passive and causative ======================= */
  /* [dictionary, causative, passive, causative-passive] for Group 1 verbs: a-row + せる / れる / せられる */
  var PC = [['書く', '書かせる', '書かれる', '書かせられる'], ['読む', '読ませる', '読まれる', '読ませられる'], ['歌う', '歌わせる', '歌われる', '歌わせられる']];
  var A_ROW = { 'く': 'か', 'む': 'ま', 'う': 'わ' };
  PC.forEach(function (r) {
    var a = r[0].slice(0, -1) + A_ROW[r[0].slice(-1)];
    if (a + 'せる' !== r[1] || a + 'れる' !== r[2] || a + 'せられる' !== r[3]) fail('gv-passive-causative', 'forms ' + r[0]);
  });
  var BOSS = ['部長', 'manager', 'purple'], TANAKA = ['田中', 'staff', 'blue'];
  S.push(lesson({
    level: 'adv', key: 'a3', id: 'gv-passive-causative', title: 'Passive and Causative: Who Pushes Whom', pillar: 'Voice', file: 'passive-causative.md',
    tag: 'The <b>causative</b> adds a pusher (make or let someone do); the <b>passive</b> turns the arrow so the one it lands on becomes the topic.',
    moral: 'Causative adds a pusher; passive puts the one who is hit on stage',
    code: [
      '# Causative: someone makes or lets another act',
      'G1: a-row + せる  書かせる · 読ませる',
      'G2: drop る + させる  食べさせる',
      'G3: させる · 来させる (こさせる)',
      'The one made to act takes に (or を)',
      '',
      '# Passive: the arrow lands on the topic',
      'G1: a-row + れる  書かれる · 読まれる',
      'G2: drop る + られる  食べられる',
      'G3: される · 来られる (こられる)',
      'The doer takes に',
      '',
      '# Suffering passive: it happened to me',
      '雨に降られた · 弟にケーキを食べられた',
      '',
      '# Causative-passive: made to do',
      '書かせられる · 歌わされる',
      '',
      '# At work',
      '〜させていただけますか = may I please …'
    ],
    steps: [
      { at: ['# Causative: someone makes or lets another act', 'The one made to act takes に (or を)'], head: ['使役 ＝ させる', 'しえき ＝ させる', 'shieki = saseru', 'causative = make do'],
        say: 'The <b>causative</b> adds a pusher. The manager pushes, Tanaka writes: 部長は田中さんに報告書を<b>書かせた</b>.',
        v: 'arrows', d: { ppl: [BOSS, TANAKA], ar: [[0, 1, 'makes · させる', 'purple']], act: [[1, 'writes · 書く', 'blue']],
          s: ['部長は田中さんに報告書を書かせました。', 'ぶちょうはたなかさんにほうこくしょをかかせました。', 'buchō wa Tanaka-san ni hōkokusho o kakasemashita.', 'The manager had Tanaka write the report.'] } },
      { at: ['# Causative: someone makes or lets another act'], head: ['許可の させる', 'きょかの させる', 'kyoka no saseru', 'let someone do'],
        say: 'The same form can mean <b>let</b>: the parent allows the child to play as long as she likes. Context decides make or let.',
        v: 'arrows', d: { ppl: [['父', 'father', 'purple'], ['ハナ', 'daughter', 'green']], ar: [[0, 1, 'lets · させる', 'green']], act: [[1, 'plays · 遊ぶ', 'green']], hap: [1],
          s: ['父はハナを公園で好きなだけ遊ばせました。', 'ちちはハナをこうえんですきなだけあそばせました。', 'chichi wa Hana o kōen de suki na dake asobasemashita.', 'Dad let Hana play in the park as long as she liked.'] } },
      { at: ['G1: a-row + せる  書かせる · 読ませる', 'G2: drop る + させる  食べさせる', 'G3: させる · 来させる (こさせる)'], head: ['使役形の作り方', 'しえきけいのつくりかた', 'shiekikei no tsukurikata', 'making the causative'],
        say: 'Group 1: <b>a-row + せる</b>. Group 2: drop る + <b>させる</b>. する → させる, 来る → こさせる.',
        v: 'machine', d: { a: ['書', 'く', 'kaku', 'write'], rule: ['a-row + せる', 'Group 1'], b: ['書', 'かせる', 'kakaseru', 'make / let write'], t: 'purple',
          chips: ['食べる → 食べさせる', 'する → させる', '来る → 来させる'] } },
      { at: ['# Passive: the arrow lands on the topic', 'The doer takes に'], head: ['受身 ＝ られる', 'うけみ ＝ られる', 'ukemi = rareru', 'passive'],
        say: 'Now flip the camera. The teacher praised me → <b>I was praised</b> by the teacher. The one the arrow lands on becomes the topic.',
        v: 'arrows', d: { ppl: [['先生', 'teacher', 'purple'], ME], ar: [[0, 1, 'praises · ほめる', 'amber']], hap: [1],
          s: ['私は先生にほめられました。', 'わたしはせんせいにほめられました。', 'watashi wa sensei ni homeraremashita.', 'I was praised by the teacher.'], note: 'The doer (先生) takes <b>に</b>.' } },
      { at: ['G1: a-row + れる  書かれる · 読まれる', 'G2: drop る + られる  食べられる', 'G3: される · 来られる (こられる)'], head: ['受身形の作り方', 'うけみけいのつくりかた', 'ukemikei no tsukurikata', 'making the passive'],
        say: 'Group 1: <b>a-row + れる</b>. Group 2: drop る + <b>られる</b> (the same shape as the potential). する → される.',
        v: 'machine', d: { a: ['読', 'む', 'yomu', 'read'], rule: ['a-row + れる', 'Group 1'], b: ['読', 'まれる', 'yomareru', 'be read'], t: 'amber',
          chips: ['この本は世界中で読まれている', '食べる → 食べられる', 'する → される'] } },
      { at: ['# Suffering passive: it happened to me', '雨に降られた · 弟にケーキを食べられた'], head: ['迷惑の受身', 'めいわくのうけみ', 'meiwaku no ukemi', 'the suffering passive'],
        say: 'Japanese can make a passive even when <b>you</b> were not the object: my brother ate the cake, and it <b>landed on me</b>. It shows you were bothered.',
        v: 'arrows', d: { ppl: [['弟', 'brother', 'green'], ME], ar: [[0, 1, 'eats my cake', 'red']], act: [[1, 'it lands on me', 'red']], sad: [1],
          s: ['弟にケーキを食べられました。', 'おとうとにケーキをたべられました。', 'otōto ni kēki o taberaremashita.', 'My brother ate my cake (and I am not happy).'], note: 'Also: 雨に<b>降られた</b>, I got caught in the rain.' } },
      { at: ['# Causative-passive: made to do', '書かせられる · 歌わされる'], head: ['使役受身', 'しえきうけみ', 'shieki ukemi', 'made to do'],
        say: 'Combine both: someone made me do it, told from <b>my</b> side. Causative + passive = <b>させられる</b>; spoken Group 1 often shortens to 〜される.',
        v: 'arrows', d: { ppl: [BOSS, ME], ar: [[0, 1, 'makes · させる', 'purple']], act: [[1, 'I had to sing', 'blue']], sad: [1],
          s: ['飲み会で部長にカラオケを歌わされました。', 'のみかいでぶちょうにカラオケをうたわされました。', 'nomikai de buchō ni karaoke o utawasaremashita.', 'At the work party, the manager made me sing karaoke.'] } },
      { at: ['# At work', '〜させていただけますか = may I please …'], head: ['仕事の させていただく', 'しごとの させていただく', 'shigoto no sasete itadaku', 'asking permission at work'],
        say: 'Causative + いただく = “please <b>let me</b> do it”. It is a standard, humble way to ask for permission at work.',
        v: 'cards', d: { items: [
          { h: 'ask permission', t: 'purple', s: ['資料を確認させていただけますか。', 'しりょうをかくにんさせていただけますか。', 'shiryō o kakunin sasete itadakemasu ka.', 'May I check the documents?'] },
          { h: 'announce politely', t: 'blue', s: ['本日は早めに失礼させていただきます。', 'ほんじつははやめにしつれいさせていただきます。', 'honjitsu wa hayame ni shitsurei sasete itadakimasu.', 'I will leave a little early today.'] }],
          note: 'Do not overuse it: too many させていただきます sound stiff.' } },
      { at: ['G1: a-row + せる  書かせる · 読ませる', 'G1: a-row + れる  書かれる · 読まれる'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Your turn: who pushes, and where does the arrow land?',
        v: 'gap', d: { items: [
          ['先生は学生に作文を', '書かせた', '。', 'せんせいはがくせいにさくぶんを＿＿。', 'sensei wa gakusei ni sakubun o ___.', 'The teacher had the students write an essay. (causative)'],
          ['電車で足を', '踏まれた', '。', 'でんしゃであしを＿＿。', 'densha de ashi o ___.', 'Someone stepped on my foot on the train. (passive)'],
          ['子どもの時、母に野菜を', '食べさせられた', '。', 'こどものとき、ははにやさいを＿＿。', 'kodomo no toki, haha ni yasai o ___.', 'As a child, my mother made me eat vegetables. (made to)']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gv-conditionals': {
      facts: [['と', 'Automatic or habitual result; also “when I did A, I found B” in stories'],
        ['ば', 'Condition-focused “if”; common in advice (〜ばいい) and fixed phrases'],
        ['たら', 'Completed condition; the widest use, fine with requests and invitations'],
        ['なら', 'Picks up a topic or plan and comments on it; result can come first in time']],
      pitfalls: ['Using と or ば with a request after an action verb: 着くと電話してください.',
        'Using たら when B must happen before A (booking before travelling): use なら.',
        'Forgetting the い-adjective ば form: 安ければ, not 安いば.'],
      uses: ['Instructions and manuals: このボタンを押すと、電源が入ります.',
        'Advice to colleagues: 急ぐなら、タクシーのほうが早いですよ.',
        'Plans: 会議が終わったら、資料を送ります.'],
      interview: [{ q: 'Why is 駅に着くと、電話してください unnatural?', a: 'と expresses an automatic result; a request expresses the speaker’s will, which is not automatic. Use たら.' },
        { q: 'When can only なら be used?', a: 'When B is advice about A and happens before it in time: 旅行に行くなら、パスポートを確認して.' }]
    },
    'gv-giving': {
      facts: [['ウチ / ソト', 'Insiders (me, family, my team) vs outsiders; decides the giving verb'],
        ['あげる / くれる / もらう', 'Give away / give to me / receive'],
        ['〜てくれる', 'Someone did something for me: shows thanks'],
        ['Polite twins', 'さしあげる · くださる · いただく']],
      pitfalls: ['Saying アイコさんが私にあげた: toward me is くれる.',
        'Offering 〜てあげます to a manager or customer: it sounds condescending; use お〜しましょうか.',
        'Leaving out 〜てくれる when telling about a kindness: the sentence sounds cold.'],
      uses: ['Thanking at work: 先日は資料を送っていただき、ありがとうございました.',
        'Telling a story about family: 祖母がセーターを編んでくれた.'],
      interview: [{ q: 'Ken gave my sister a present. Which verb, and why?', a: 'くれる, because my sister is inside my circle, so the gift comes toward my side.' },
        { q: 'What is the difference between 〜てくれる and 〜てもらう?', a: 'Both describe a favour to me. てくれる makes the giver the subject; てもらう makes me the subject and often implies I asked.' }]
    },
    'gv-passive-causative': {
      facts: [['使役 (shieki)', 'Causative: make or let someone do (せる / させる)'],
        ['受身 (ukemi)', 'Passive: be done to (れる / られる)'],
        ['迷惑の受身', 'Suffering passive: an event that troubled you'],
        ['使役受身', 'Causative-passive: be made to do (させられる; spoken G1: 〜される)']],
      pitfalls: ['Confusing Group 2 passive 食べられる with the potential 食べられる: decide by context.',
        'Using the causative toward a senior: 部長に説明させる is rude; ask with 〜ていただけますか.',
        'Overusing させていただきます in every sentence.'],
      uses: ['News and reports: 新しい駅が建設された.',
        'Work requests: 確認させていただけますか.',
        'Complaining politely about a bad day: 雨に降られて、遅れてしまいました.'],
      interview: [{ q: 'In 私は弟にケーキを食べられた, who ate the cake and how does the speaker feel?', a: 'The younger brother ate it; the passive shows the speaker was affected and unhappy.' },
        { q: 'How do you make the causative of a Group 1 verb?', a: 'Move the last sound to the a-row and add せる: 書く → 書かせる, 歌う → 歌わせる.' }]
    }
  });
})();
