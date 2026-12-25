/* Idioms & Yojijukugo track: Advanced lessons (level 'adv'): positive or negative nuance, look-alike kanji
 * and common slips, and proverbs (ことわざ) with their four-character cousins. Uses window.TYJ from core.js.
 * Idioms and proverbs are shared language (facts); every explanation, example and dialogue is original.
 * People, companies and figures are fictional examples. CSS: advanced.css (prefix tyojijukugo-). */
(function () {
  'use strict';
  var T = window.TYJ, lesson = T.lesson, fail = T.fail;
  var S = [];

  /* ======================= 1. Positive, negative or neutral? ======================= */
  var NU = {
    happou: { k: '八方美人', r: ['はっ', 'ぽう', 'び', 'じん'], ro: 'happō bijin', lit: 'a beauty from all eight directions', mean: 'a <b>people-pleaser</b> who agrees with everyone (criticism)' },
    yuujuu: { k: '優柔不断', r: ['ゆう', 'じゅう', 'ふ', 'だん'], ro: 'yūjū fudan', lit: 'soft and gentle, not deciding', mean: '<b>indecisive</b>, cannot make up one’s mind (criticism)' },
    rinki: { k: '臨機応変', r: ['りん', 'き', 'おう', 'へん'], ro: 'rinki ōhen', lit: 'meet the moment, respond to change', mean: '<b>adapting flexibly</b> to the situation (praise)' },
    tantou: { k: '単刀直入', r: ['たん', 'とう', 'ちょく', 'にゅう'], ro: 'tantō chokunyū', lit: 'one sword, straight in', mean: '<b>getting straight to the point</b> (neutral)' }
  };
  Object.keys(NU).forEach(function (k) { T.checkY(NU[k], 'yj-nuance ' + k); });
  /* rough tone on a 0 (criticism) – 100 (praise) scale; sorted, alternating up / down so labels never overlap */
  var TONE = [[5, '我田引水', 'self-serving', 'red'], [20, '八方美人', 'people-pleaser', 'red'], [35, '優柔不断', 'indecisive', 'amber'],
    [55, '単刀直入', 'straight to the point', 'blue'], [78, '臨機応変', 'flexible', 'green'], [95, '公明正大', 'fair and open', 'green']];
  TONE.forEach(function (r, k) { if (k && r[0] <= TONE[k - 1][0]) fail('yj-nuance', 'tone scale must be sorted'); });
  for (var tk = 2; tk < TONE.length; tk++) if (TONE[tk][0] - TONE[tk - 2][0] < 25) fail('yj-nuance', 'labels on one side too close');
  S.push(lesson({
    level: 'adv', key: 'a1', id: 'yj-nuance', title: 'Positive, Negative or Neutral?', pillar: 'Nuance', file: 'yj-nuance.md', t: 'red',
    tag: 'Some idioms praise, some criticise, and some look kind but bite. Place each one on a <b>tone scale</b> before you use it about a real person.',
    moral: 'Check the tone before you use an idiom about a person: 八方美人 looks kind but criticises',
    code: [
      '# Every idiom has a tone',
      'praise · neutral · criticism',
      '',
      '# Looks kind, bites',
      '八方美人 = people-pleaser (not “beautiful”)',
      '優柔不断 = indecisive',
      '',
      '# Praise',
      '臨機応変 = adapts to the situation',
      '公明正大 = fair and open',
      '',
      '# Neutral, but a warning',
      '単刀直入に言うと = to be blunt…',
      '',
      '# About people',
      'Criticism idioms about a boss or client = risky',
      'Soften: 慎重な方ですね (a careful person)'
    ],
    cast: [['Mr Ono', 'manager', 'purple', 'O', 0], ['Emi', 'team member', 'blue', 'E', 1]],
    steps: [
      { at: ['# Every idiom has a tone', 'praise · neutral · criticism'], head: ['ほめる？けなす？', '', 'homeru? kenasu?', 'praise or criticise?'],
        say: 'Every idiom carries a <b>tone</b>. Before you use one about a real person, place it on the scale from criticism to praise.',
        v: 'meter', d: { left: 'criticism', mid: 'neutral', right: 'praise', items: TONE.map(function (r) { return r; }),
          note: 'A rough guide: context can shift the tone a little, but not from one end to the other.' } },
      { at: ['# Looks kind, bites', '八方美人 = people-pleaser (not “beautiful”)'], head: ['八方美人', 'はっぽうびじん', 'happō bijin', 'beautiful from every side?'],
        say: 'The trap: <b>八方美人</b> contains 美人 “beauty”, but it criticises someone who tries to please <b>everyone</b> and has no position of their own.',
        v: 'yoji', d: { y: NU.happou, pairs: ['eight directions', 'a beauty'], t: 'red', mark: [2, 3], markNote: '美人 is a trap: this is <b>not a compliment</b>' } },
      { at: ['優柔不断 = indecisive'], head: ['優柔不断', 'ゆうじゅうふだん', 'yūjū fudan', 'indecisive'],
        say: '<b>優柔不断</b> also starts with soft kanji (優 gentle, 柔 soft) and ends in 不断 “not deciding”. It is a clear criticism.',
        v: 'yoji', d: { y: NU.yuujuu, pairs: ['gentle, soft', 'not deciding'], t: 'amber',
          ex: ['優柔不断で、メニューがなかなか決められない。', 'ゆうじゅうふだんで、メニューがなかなかきめられない。', 'yūjū fudan de, menyū ga nakanaka kimerarenai.', 'I’m so indecisive I can never pick from a menu.'] } },
      { at: ['# Praise', '臨機応変 = adapts to the situation', '公明正大 = fair and open'], head: ['臨機応変', 'りんきおうへん', 'rinki ōhen', 'flexible'],
        say: '<b>臨機応変</b> is praise: you meet each situation as it comes. It is common in job ads and performance reviews.',
        v: 'yoji', d: { y: NU.rinki, pairs: ['facing the moment', 'responding to change'], t: 'green',
          ex: ['トラブルにも臨機応変に対応できる人です。', 'トラブルにもりんきおうへんにたいおうできるひとです。', 'toraburu ni mo rinki ōhen ni taiō dekiru hito desu.', 'She can handle even problems flexibly.'] } },
      { at: ['# Neutral, but a warning', '単刀直入に言うと = to be blunt…'], head: ['単刀直入', 'たんとうちょくにゅう', 'tantō chokunyū', 'straight to the point'],
        say: '<b>単刀直入に言うと</b> is neutral, but it works as a <b>warning light</b>: something blunt is coming next.',
        v: 'flow', d: { fh: 'signal', from: ['単刀直入に言うと、', 'たんとうちょくにゅうにいうと、', 'tantō chokunyū ni iu to,', 'to put it bluntly,'], via: ['→ next', 'a blunt message'],
          th: 'what follows', to: ['この案は予算オーバーです。', 'このあんはよさんオーバーです。', 'kono an wa yosan ōbā desu.', 'this plan is over budget.'], t: 'blue',
          note: 'Use it to <b>prepare</b> the listener, not to sound rude.' } },
      { at: ['# About people', 'Criticism idioms about a boss or client = risky', 'Soften: 慎重な方ですね (a careful person)'], head: ['言いかえ', 'いいかえ', 'iikae', 'saying it kindly'],
        say: 'Never label a boss or client with a criticism idiom. Turn the weakness into a <b>kind description</b> of the same trait.',
        v: 'pairs', d: { items: [
          [['部長は優柔不断ですね。', 'ぶちょうはゆうじゅうふだんですね。', 'buchō wa yūjū fudan desu ne.', 'The manager is indecisive.'], ['部長は慎重な方ですね。', 'ぶちょうはしんちょうなかたですね。', 'buchō wa shinchō na kata desu ne.', 'The manager is a careful person.'], 'Same trait, <b>kind wording</b>.'],
          [['彼女は八方美人だ。', 'かのじょははっぽうびじんだ。', 'kanojo wa happō bijin da.', 'She’s a people-pleaser.'], ['彼女は誰にでも親切だ。', 'かのじょはだれにでもしんせつだ。', 'kanojo wa dare ni demo shinsetsu da.', 'She’s kind to everyone.'], 'Describe the <b>good side</b> instead.']] } },
      { at: ['単刀直入に言うと = to be blunt…', '臨機応変 = adapts to the situation'], head: ['評価面談', 'ひょうかめんだん', 'hyōka mendan', 'a review meeting'],
        say: 'In a fictional review meeting, the manager uses a warning phrase, then praise. Notice he never uses a criticism idiom about Emi.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['単刀直入に言うと、締め切りが二回遅れました。', 'たんとうちょくにゅうにいうと、しめきりがにかいおくれました。', 'tantō chokunyū ni iu to, shimekiri ga nikai okuremashita.', 'To be direct: two deadlines slipped.']],
          [1, ['はい、申し訳ありません。', 'はい、もうしわけありません。', 'hai, mōshiwake arimasen.', 'Yes, I’m sorry.'], 'sad'],
          [0, ['でも、障害の時は臨機応変に動いてくれたね。', 'でも、しょうがいのときはりんきおうへんにうごいてくれたね。', 'demo, shōgai no toki wa rinki ōhen ni ugoite kureta ne.', 'But during the outage you adapted really well.']],
          [1, ['ありがとうございます。次は計画も守ります。', 'ありがとうございます。つぎはけいかくもまもります。', 'arigatō gozaimasu. tsugi wa keikaku mo mamorimasu.', 'Thank you. Next time I’ll keep to the plan too.'], 'hap']] } },
      { at: ['praise · neutral · criticism', '# About people'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Your turn: pick the idiom with the <b>right tone</b> for each sentence.',
        v: 'gap', d: { t: 'green', items: [
          ['急な変更にも', '臨機応変', 'に対応してくれて、助かりました。', 'きゅうなへんこうにも＿＿にたいおうしてくれて…', 'kyū na henkō ni mo ___ ni taiō shite kurete…', 'Thanks for adapting so well to the sudden change. (praise)'],
          ['', '単刀直入', 'に聞きますが、予算はいくらですか。', '＿＿にききますが、よさんはいくらですか。', '___ ni kikimasu ga, yosan wa ikura desu ka.', 'To ask directly: what is the budget? (neutral)'],
          ['自分の部署の得になる話ばかりで、', '我田引水', 'だ。', '…ばかりで、＿＿だ。', '…bakari de, ___ da.', 'He only argues for what helps his own team: self-serving. (criticism)']] } }
    ]
  }));

  /* ======================= 2. Look-alike kanji and common slips ======================= */
  var SL = {
    imi: { k: '意味深長', r: ['い', 'み', 'しん', 'ちょう'], ro: 'imi shinchō', lit: 'meaning deep and long', mean: '<b>full of hidden meaning</b>, suggestive' }
  };
  T.checkY(SL.imi, 'yj-slips imi');
  /* each slip: [right, wrong] differs in exactly one character */
  var SLIPS = [['絶体絶命', '絶対絶命'], ['危機一髪', '危機一発'], ['五里霧中', '五里夢中'], ['意味深長', '意味深重']];
  SLIPS.forEach(function (p) {
    var diff = 0;
    for (var i = 0; i < 4; i++) if (p[0][i] !== p[1][i]) diff++;
    if (p[0].length !== 4 || p[1].length !== 4 || diff !== 1) fail('yj-slips', 'slip pair must differ in one character: ' + p[0]);
  });
  S.push(lesson({
    level: 'adv', key: 'a2', id: 'yj-slips', title: 'Look-alike Kanji and Common Slips', pillar: 'Accuracy', file: 'yj-slips.md', t: 'amber',
    tag: 'Phone and PC input methods offer kanji with the <b>same sound</b>, so idioms get mistyped. Learn the four classic slips and how to proofread for them.',
    moral: 'Same sound, wrong kanji: check the meaning of every kanji before you send',
    code: [
      '# Why slips happen',
      'Same sound, different kanji · the input method guesses',
      '',
      '# Four classic slips (one kanji each)',
      '絶体絶命 ✓ · 絶対絶命 ✗',
      '危機一髪 ✓ · 危機一発 ✗',
      '五里霧中 ✓ · 五里夢中 ✗',
      '意味深長 ✓ · 意味深重 ✗',
      '',
      '# Mixed-up idioms',
      '汚名返上 (clear your name) + 名誉挽回 (win back honour)',
      '汚名挽回 = often flagged as a mix-up',
      '',
      '# Proofreading',
      'Read each kanji: does its meaning fit?',
      'Check unsure ones in a dictionary'
    ],
    steps: [
      { at: ['# Why slips happen', 'Same sound, different kanji · the input method guesses'], head: ['変換ミス', 'へんかんミス', 'henkan misu', 'input-method slips'],
        say: 'You type the <b>reading</b>, and the input method picks kanji. When two kanji share a sound, it can pick the wrong one — and it looks fine at a glance.',
        v: 'flow', d: { fh: 'you type', from: ['ぜったいぜつめい', '', 'zettai zetsumei', 'the reading'], via: ['変換', 'convert'], th: 'the input method offers',
          to: ['絶対絶命？ 絶体絶命？', 'ぜったいぜつめい', 'zettai zetsumei', 'two look-alikes: only one is right'], t: 'amber',
          chips: ['対 = opposite, absolute', '体 = body'] } },
      { at: ['絶体絶命 ✓ · 絶対絶命 ✗'], head: ['絶体絶命', 'ぜったいぜつめい', 'zettai zetsumei', 'a desperate situation'],
        say: 'Slip 1: <b>絶体絶命</b> uses 体 “body”, not 対 “absolute”: think of body and life both at the edge. 絶対 is so common that people type it by habit.',
        v: 'pairs', d: { items: [
          [['絶対絶命', 'ぜったいぜつめい', 'zettai zetsumei', '対 = absolute'], ['絶体絶命', 'ぜったいぜつめい', 'zettai zetsumei', '体 = body'], 'The idiom is <b>体</b>: no way out, with nowhere to turn.'],
          [['危機一発', 'ききいっぱつ', 'kiki ippatsu', '発 = shot, fire'], ['危機一髪', 'ききいっぱつ', 'kiki ippatsu', '髪 = a hair'], 'Slip 2: danger <b>a hair’s breadth</b> away — 髪, not a gunshot.']] } },
      { at: ['危機一髪 ✓ · 危機一発 ✗'], head: ['危機一髪', 'ききいっぱつ', 'kiki ippatsu', 'by a hair'],
        say: 'The picture helps you remember: danger hanging by <b>one hair</b> (髪). 一発 “one shot” is a common word, so it sneaks in.',
        v: 'yoji', d: { y: { k: '危機一髪', r: ['き', 'き', 'いっ', 'ぱつ'], ro: 'kiki ippatsu', lit: 'danger, one hair', mean: 'a <b>very narrow escape</b>' }, pairs: ['danger', 'one hair'], t: 'amber', mark: [3],
          markNote: '髪 = <b>hair</b> (not 発)', ex: ['危機一髪で電車に間に合った。', 'ききいっぱつででんしゃにまにあった。', 'kiki ippatsu de densha ni maniatta.', 'I caught the train by a hair.'] } },
      { at: ['五里霧中 ✓ · 五里夢中 ✗'], head: ['五里霧中', 'ごりむちゅう', 'gori muchū', 'lost in a fog'],
        say: 'Slip 3: <b>五里霧中</b> is lost in a fog (霧) five ri wide. 夢中 “absorbed” is a common word, so it sneaks in.',
        v: 'yoji', d: { y: { k: '五里霧中', r: ['ご', 'り', 'む', 'ちゅう'], ro: 'gori muchū', lit: 'inside a fog five ri wide', mean: '<b>completely lost</b>, no idea what to do next' }, pairs: ['five ri', 'in the fog'], t: 'amber', mark: [2],
          markNote: '霧 = <b>fog</b> (not 夢 dream)', ex: ['新しい事業は、まだ五里霧中だ。', 'あたらしいじぎょうは、まだごりむちゅうだ。', 'atarashii jigyō wa, mada gori muchū da.', 'We are still feeling our way in the new business.'] } },
      { at: ['意味深長 ✓ · 意味深重 ✗'], head: ['意味深長', 'いみしんちょう', 'imi shinchō', 'full of meaning'],
        say: 'Slip 4: <b>意味深長</b> ends in 長 (long), read ちょう. 深重 is wrong. In chat, people shorten it to 意味深.',
        v: 'yoji', d: { y: SL.imi, pairs: ['meaning', 'deep and long'], t: 'purple', mark: [3], markNote: '長 = <b>ちょう</b>, long (not 重)',
          ex: ['彼の笑顔は意味深長だった。', 'かれのえがおはいみしんちょうだった。', 'kare no egao wa imi shinchō datta.', 'His smile seemed to mean a lot.'] } },
      { at: ['# Mixed-up idioms', '汚名返上 (clear your name) + 名誉挽回 (win back honour)', '汚名挽回 = often flagged as a mix-up'], head: ['混ざった言い方', 'まざったいいかた', 'mazatta iikata', 'blended idioms'],
        say: 'Two idioms can blend into one. 汚名挽回 is often flagged as a mix of <b>汚名返上</b> and <b>名誉挽回</b>. In formal writing, use one of the two originals.',
        v: 'rows', d: { cols: ['idiom', 'parts', 'meaning'], ct: ['green', 'blue', 'gray'], w: '190px 240px 1fr', on: 2, rows: [
          [['汚名返上', 'omei henjō'], ['bad name · give back', ''], 'clear your name'],
          [['名誉挽回', 'meiyo bankai'], ['honour · win back', ''], 'win back your honour'],
          [['汚名挽回', 'omei bankai'], ['bad name · win back?', 'a blend'], ['often flagged as a mix-up', 'use one of the two above']]] } },
      { at: ['# Proofreading', 'Read each kanji: does its meaning fit?', 'Check unsure ones in a dictionary'], head: ['見直し', 'みなおし', 'minaoshi', 'proofreading'],
        say: 'A three-step check before you send: <b>read each kanji</b> for meaning, check the picture makes sense, and look up anything you are unsure of.',
        v: 'cards', d: { items: [
          { h: 'step 1', t: 'blue', big: '一字ずつ', n: 'read <b>each kanji</b>: does its meaning fit the idea?' },
          { h: 'step 2', t: 'green', big: '絵を見る', n: 'picture it: <b>fog</b> fits “lost”, a <b>dream</b> does not' },
          { h: 'step 3', t: 'purple', big: '辞書', n: 'unsure? <b>check a dictionary</b> before you send' }] } },
      { at: ['# Four classic slips (one kanji each)'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Your turn: fill in the missing kanji of each idiom.',
        v: 'gap', d: { t: 'amber', items: [
          ['財布を忘れて、絶', '体', '絶命だった。', 'さいふをわすれて、ぜっ＿＿ぜつめいだった。', 'saifu o wasurete, zet___ zetsumei datta.', 'I forgot my wallet: I was in a desperate spot.'],
          ['危機一', '髪', 'で事故を避けた。', 'ききいっ＿＿でじこをさけた。', 'kiki ip___ de jiko o saketa.', 'We avoided an accident by a hair.'],
          ['次に何をすべきか、五里', '霧', '中だ。', 'つぎに…ごり＿＿ちゅうだ。', 'tsugi ni… gori ___chū da.', 'I have no idea what to do next.']] } }
    ]
  }));

  /* ======================= 3. Proverbs and their four-character cousins ======================= */
  S.push(lesson({
    level: 'adv', key: 'a3', id: 'yj-proverbs', title: 'Proverbs and Their Four-Character Cousins', pillar: 'Proverbs', file: 'yj-proverbs.md', t: 'purple',
    tag: '<b>ことわざ</b> are short sentences; <b>四字熟語</b> squeeze an idea into four kanji. Some pairs say the same thing, and many proverbs have an English cousin — but not a word-for-word one.',
    moral: 'A proverb is a sentence, a 四字熟語 is a word: learn the meaning, not a word-for-word match',
    code: [
      '# Proverb vs four-kanji idiom',
      'ことわざ = a short sentence, often native words',
      '四字熟語 = four kanji, used like a word',
      '',
      '# Same idea, two shapes',
      '七転び八起き ↔ 七転八起',
      '',
      '# Proverbs with English cousins',
      '猿も木から落ちる ≈ even experts slip',
      '急がば回れ ≈ more haste, less speed',
      '石の上にも三年 ≈ patience pays off',
      '塵も積もれば山となる ≈ every little helps',
      '',
      '# From the classics',
      '温故知新 = learn from the old to understand the new',
      '',
      '# After trouble',
      '雨降って地固まる = things settle stronger after a conflict'
    ],
    cast: [['Riku', 'junior engineer', 'blue', 'R', 0], ['Ms Hara', 'his mentor', 'purple', 'H', 1]],
    steps: [
      { at: ['# Proverb vs four-kanji idiom', 'ことわざ = a short sentence, often native words', '四字熟語 = four kanji, used like a word'], head: ['ことわざと四字熟語', 'ことわざとよじじゅくご', 'kotowaza to yojijukugo', 'proverbs and idioms'],
        say: 'A <b>proverb</b> is a whole sentence, usually in native Japanese words. A <b>四字熟語</b> is four kanji that work like one word.',
        v: 'cards', d: { items: [
          { h: 'proverb · sentence', t: 'green', s: ['急がば回れ', 'いそがばまわれ', 'isogaba maware', 'if in a hurry, go the long way round'], n: 'native words, a full sentence' },
          { h: 'four-kanji idiom · word', t: 'purple', s: ['用意周到', 'よういしゅうとう', 'yōi shūtō', 'thoroughly prepared'], n: 'four kanji, used like a noun or な-word' }] } },
      { at: ['# Same idea, two shapes', '七転び八起き ↔ 七転八起'], head: ['同じ意味、二つの形', 'おなじいみ、ふたつのかたち', 'onaji imi, futatsu no katachi', 'one idea, two shapes'],
        say: 'Some ideas come in <b>both shapes</b>. 七転び八起き (proverb) and 七転八起 (four kanji) both mean getting up after every fall.',
        v: 'flow', d: { fh: 'proverb', from: ['七転び八起き', 'ななころびやおき', 'nanakorobi yaoki', 'fall seven times, get up eight'], via: ['ぎゅっと', 'squeeze'],
          th: 'four-kanji idiom', to: ['七転八起', 'しちてんはっき', 'shichiten hakki', 'the same idea in four kanji'], t: 'purple',
          note: 'Notice the readings change too: native なな・や in the proverb, on-readings しち・はっ in the idiom.' } },
      { at: ['# Proverbs with English cousins', '猿も木から落ちる ≈ even experts slip', '急がば回れ ≈ more haste, less speed', '石の上にも三年 ≈ patience pays off', '塵も積もれば山となる ≈ every little helps'], head: ['英語のいとこ', 'えいごのいとこ', 'eigo no itoko', 'English cousins'],
        say: 'Many proverbs have an English <b>cousin</b> with the same lesson and a different picture: monkeys instead of experts, a stone instead of time.',
        v: 'rows', d: { cols: ['proverb', 'literal picture', 'English cousin'], ct: ['green', 'gray', 'blue'], w: '230px 1fr 1fr', rows: [
          [['猿も木から落ちる', 'saru mo ki kara ochiru'], 'even monkeys fall from trees', 'even experts make mistakes'],
          [['急がば回れ', 'isogaba maware'], 'in a hurry? take the long way', 'more haste, less speed'],
          [['石の上にも三年', 'ishi no ue ni mo sannen'], 'three years on a cold stone', 'patience pays off'],
          [['塵も積もれば山となる', 'chiri mo tsumoreba yama to naru'], 'piled-up dust becomes a mountain', 'every little helps']] } },
      { at: ['猿も木から落ちる ≈ even experts slip'], head: ['使う相手に注意', 'つかうあいてにちゅうい', 'tsukau aite ni chūi', 'mind who you say it to'],
        say: 'Proverbs carry a tone too. <b>猿も木から落ちる</b> is a kind comfort for an expert’s mistake — but calling your boss a “monkey” is a risk. Use it about yourself or in general.',
        v: 'pairs', d: { items: [
          [['部長、猿も木から落ちるですね。', 'ぶちょう、さるもきからおちるですね。', 'buchō, saru mo ki kara ochiru desu ne.', 'To the boss: “Even monkeys fall from trees.”'], ['ベテランでもミスはありますよ。', 'ベテランでもミスはありますよ。', 'beteran demo misu wa arimasu yo.', 'Even experienced people make mistakes.'], 'With seniors, say the <b>idea in plain words</b>.']] } },
      { at: ['# From the classics', '温故知新 = learn from the old to understand the new'], head: ['温故知新', 'おんこちしん', 'onko chishin', 'old lessons, new ideas'],
        say: '<b>温故知新</b> comes from the Confucian Analects (論語): study the old to understand the new. It is popular in speeches and company mottoes.',
        v: 'yoji', d: { y: { k: '温故知新', r: ['おん', 'こ', 'ち', 'しん'], ro: 'onko chishin', lit: 'warm up the old, know the new', mean: '<b>learn from the past</b> to find new ideas' }, pairs: ['revisit the old', 'know the new'], t: 'purple',
          ex: ['古い設計書を読むのも、温故知新だ。', 'ふるいせっけいしょをよむのも、おんこちしんだ。', 'furui sekkeisho o yomu no mo, onko chishin da.', 'Reading old design documents is learning from the past too.'] } },
      { at: ['# After trouble', '雨降って地固まる = things settle stronger after a conflict'], head: ['雨降って地固まる', 'あめふってじかたまる', 'ame futte ji katamaru', 'after rain, firm ground'],
        say: '<b>雨降って地固まる</b>: after the rain, the ground sets harder. A conflict, once solved, can leave a team <b>stronger</b> than before.',
        v: 'flow', d: { fh: 'before', from: ['チームで大げんか', 'チームでおおげんか', 'chīmu de ōgenka', 'a big argument in the team'], via: ['雨 → 地', 'rain → ground'],
          th: 'after', to: ['前より信頼できる関係', 'まえよりしんらいできるかんけい', 'mae yori shinrai dekiru kankei', 'more trust than before'], t: 'green',
          chips: ['use it after the problem is solved', 'not in the middle of the fight'] } },
      { at: ['急がば回れ ≈ more haste, less speed', '石の上にも三年 ≈ patience pays off'], head: ['先輩と後輩', 'せんぱいとこうはい', 'senpai to kōhai', 'mentor and junior'],
        say: 'A fictional mentor uses two proverbs to slow down an impatient junior engineer.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['テストを飛ばして、早くリリースしたいです。', 'テストをとばして、はやくリリースしたいです。', 'tesuto o tobashite, hayaku rirīsu shitai desu.', 'I want to skip the tests and release quickly.']],
          [1, ['急がば回れ。テストのほうが結局早いよ。', 'いそがばまわれ。テストのほうがけっきょくはやいよ。', 'isogaba maware. tesuto no hō ga kekkyoku hayai yo.', 'More haste, less speed. Testing is faster in the end.']],
          [0, ['でも、まだ全然うまくできなくて…', 'でも、まだぜんぜんうまくできなくて…', 'demo, mada zenzen umaku dekinakute…', 'But I’m still not good at it at all…'], 'sad'],
          [1, ['石の上にも三年。続ければ大丈夫。', 'いしのうえにもさんねん。つづければだいじょうぶ。', 'ishi no ue ni mo sannen. tsuzukereba daijōbu.', 'Patience pays off. Keep going and you’ll be fine.'], 'hap']] } },
      { at: ['# Proverbs with English cousins'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Your turn: complete each proverb.',
        v: 'gap', d: { t: 'purple', items: [
          ['毎日百円でも、', '塵', 'も積もれば山となる。', 'まいにちひゃくえんでも、＿＿もつもればやまとなる。', 'mainichi hyakuen demo, ___ mo tsumoreba yama to naru.', 'Even 100 yen a day adds up: every little helps.'],
          ['名人でも失敗する。', '猿', 'も木から落ちる。', 'めいじんでもしっぱいする。＿＿もきからおちる。', 'meijin demo shippai suru. ___ mo ki kara ochiru.', 'Even masters fail: even monkeys fall from trees.'],
          ['近道より安全な道を。', '急がば', '回れ。', 'ちかみちよりあんぜんなみちを。＿＿まわれ。', 'chikamichi yori anzen na michi o. ___ maware.', 'Take the safe road, not the shortcut: more haste, less speed.']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'yj-nuance': {
      facts: [['八方美人', 'People-pleaser (criticism, despite 美人)'], ['優柔不断', 'Indecisive (criticism)'], ['我田引水', 'Self-serving (criticism)'],
        ['単刀直入', 'Straight to the point (neutral)'], ['臨機応変', 'Flexible (praise)'], ['公明正大', 'Fair and open (praise)']],
      pitfalls: ['Reading 八方美人 as a compliment because of 美人.', 'Labelling a boss or client with a criticism idiom.', 'Opening every sentence with 単刀直入に言うと: it starts to sound aggressive.'],
      uses: ['Performance reviews: 臨機応変に対応できる.', 'Job ads and self-PR: 臨機応変, 有言実行.', 'Softening feedback by describing the good side of a trait.'],
      interview: [{ q: 'Is 八方美人 a compliment?', a: 'No. It criticises someone who tries to please everyone and has no clear position, even though it contains 美人.' },
        { q: 'How would you describe an indecisive manager politely?', a: 'Describe the positive side of the same trait, for example 慎重な方 (a careful person), instead of 優柔不断.' }]
    },
    'yj-slips': {
      facts: [['絶体絶命', '体 = body (not 対)'], ['危機一髪', '髪 = hair (not 発)'], ['五里霧中', '霧 = fog (not 夢)'], ['意味深長', '長 = long, read ちょう (not 重)'],
        ['汚名返上 / 名誉挽回', 'The two originals behind the blend 汚名挽回']],
      pitfalls: ['Trusting the first kanji the input method offers.', 'Proofreading only for grammar and not for kanji meaning.', 'Copying an idiom from a casual website without checking.'],
      uses: ['Proofreading emails, slides and reports.', 'Checking subtitles and marketing copy.', 'Explaining a correction politely to a colleague.'],
      interview: [{ q: 'Why are idiom kanji slips so common?', a: 'People type the reading and the input method picks kanji; when two kanji share a sound (体/対, 髪/発), the wrong one can look natural.' },
        { q: 'How do you catch these slips?', a: 'Read each kanji for meaning and picture the idiom: fog fits “lost”, a dream does not. Then check a dictionary when unsure.' }]
    },
    'yj-proverbs': {
      facts: [['ことわざ', 'A proverb: a short sentence, often in native words'], ['七転び八起き ↔ 七転八起', 'The same idea as a proverb and a four-kanji idiom'],
        ['温故知新', 'From the Analects (論語): learn from the old to understand the new'], ['雨降って地固まる', 'After a conflict, things settle stronger'],
        ['急がば回れ', 'More haste, less speed']],
      pitfalls: ['Expecting a word-for-word English match: the pictures differ.', 'Using 猿も木から落ちる about a senior: it compares them to a monkey.', 'Saying 雨降って地固まる while the conflict is still going on.'],
      uses: ['Mentoring and coaching: 急がば回れ, 石の上にも三年.', 'Speeches and mottoes: 温故知新.', 'Closing a conflict on a positive note: 雨降って地固まる.'],
      interview: [{ q: 'What is the difference between a proverb and a 四字熟語?', a: 'A proverb is a short sentence, often in native words; a 四字熟語 is four kanji used like a single word. Some ideas exist in both shapes, like 七転び八起き and 七転八起.' },
        { q: 'When would you use 雨降って地固まる at work?', a: 'After a disagreement has been resolved, to say the team relationship is now stronger.' }]
    }
  });
})();
