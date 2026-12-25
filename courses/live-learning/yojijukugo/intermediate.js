/* Idioms & Yojijukugo track: Intermediate lessons (level 'mid'): how the four characters pair up,
 * reading traps, and using idioms inside sentences. Uses the shared engine window.TYJ from core.js.
 * Idioms are shared language (facts); every explanation, example sentence and dialogue is original.
 * People, companies and figures are fictional examples. CSS: intermediate.css (prefix tyojijukugo-). */
(function () {
  'use strict';
  var T = window.TYJ, lesson = T.lesson, Y = T.Y, fail = T.fail;
  var S = [];

  /* ======================= 1. How the four characters pair up ======================= */
  var PAT = {
    hanshin: Y.hanshin,
    jiyuu: { k: '自由自在', r: ['じ', 'ゆう', 'じ', 'ざい'], ro: 'jiyū jizai', lit: 'free and at will', mean: 'doing something <b>freely, exactly as you like</b>' },
    ikitougou: { k: '意気投合', r: ['い', 'き', 'とう', 'ごう'], ro: 'iki tōgō', lit: 'spirits throw together', mean: '<b>hitting it off</b> with someone at once' },
    inga: { k: '因果応報', r: ['いん', 'が', 'おう', 'ほう'], ro: 'inga ōhō', lit: 'cause and effect, fitting return', mean: '<b>you reap what you sow</b> (often said of bad deeds)' },
    taiki: { k: '大器晩成', r: ['たい', 'き', 'ばん', 'せい'], ro: 'taiki bansei', lit: 'a great vessel is finished late', mean: '<b>great talents bloom late</b>' }
  };
  Object.keys(PAT).forEach(function (k) { T.checkY(PAT[k], 'yj-structure ' + k); });
  S.push(lesson({
    level: 'mid', key: 'm1', id: 'yj-structure', title: 'How the Four Characters Pair Up', pillar: 'Structure', file: 'yj-structure.md', t: 'blue',
    tag: 'Most four-kanji idioms are <b>two pairs</b>. Once you see how the pairs relate — opposites, twins, subject + action, cause + result — you can guess new ones.',
    moral: 'Split 2 + 2, then ask how the halves relate: opposites, twins, who-does-what, or cause and result',
    code: [
      '# The 2 + 2 rule',
      'Most idioms = pair A + pair B',
      '',
      '# Four common patterns',
      'Opposites: 半信半疑 (believe ↔ doubt)',
      'Twins (same idea twice): 自由自在',
      'Subject + action: 意気投合 (spirits → match)',
      'Cause + result: 因果応報',
      '',
      '# Mirror pattern: X A X B',
      '一長一短 · 半信半疑 · 自業自得',
      '',
      '# Guessing a new one',
      'Split, read each pair, link them, then check',
      '大器晩成 = great talents bloom late'
    ],
    steps: [
      { at: ['# The 2 + 2 rule', 'Most idioms = pair A + pair B'], head: ['二字＋二字', 'にじ＋にじ', 'niji + niji', 'two plus two'],
        say: 'Almost every four-kanji idiom is <b>two two-kanji words</b> side by side. The meaning comes from how the two halves relate.',
        v: 'cards', d: { cols: 4, items: [
          { h: 'opposites', t: 'red', big: '半信 ↔ 半疑', n: 'half believe · half doubt' },
          { h: 'twins', t: 'blue', big: '自由 = 自在', n: 'free · at will' },
          { h: 'subject + action', t: 'green', big: '意気 → 投合', n: 'spirits · match up' },
          { h: 'cause + result', t: 'purple', big: '因果 → 応報', n: 'cause · fitting return' }] } },
      { at: ['Opposites: 半信半疑 (believe ↔ doubt)'], head: ['対になる', 'ついになる', 'tsui ni naru', 'opposites'],
        say: '<b>Opposites</b>: 半信 “half belief” against 半疑 “half doubt”. The tension between them is the meaning: you cannot decide.',
        v: 'yoji', d: { y: PAT.hanshin, pairs: ['half belief', 'half doubt'], t: 'red',
          ex: ['その話を半信半疑で聞いていた。', 'そのはなしをはんしんはんぎできいていた。', 'sono hanashi o hanshin hangi de kiite ita.', 'I listened to the story, half doubting it.'] } },
      { at: ['Twins (same idea twice): 自由自在'], head: ['同じ意味を重ねる', 'おなじいみをかさねる', 'onaji imi o kasaneru', 'the same idea twice'],
        say: '<b>Twins</b>: 自由 “free” and 自在 “at will” mean nearly the same. Saying it twice makes it <b>stronger</b>.',
        v: 'yoji', d: { y: PAT.jiyuu, pairs: ['free', 'at will'], t: 'blue',
          ex: ['彼女は三か国語を自由自在に話す。', 'かのじょはさんかこくごをじゆうじざいにはなす。', 'kanojo wa sankakokugo o jiyū jizai ni hanasu.', 'She speaks three languages with total ease.'] } },
      { at: ['Subject + action: 意気投合 (spirits → match)'], head: ['主語と動き', 'しゅごとうごき', 'shugo to ugoki', 'who does what'],
        say: '<b>Subject + action</b>: 意気 “spirits” 投合 “match up”. Read it like a tiny sentence: our spirits matched.',
        v: 'yoji', d: { y: PAT.ikitougou, pairs: ['spirits', 'match up'], t: 'green',
          ex: ['初めて会った日に、すぐ意気投合した。', 'はじめてあったひに、すぐいきとうごうした。', 'hajimete atta hi ni, sugu iki tōgō shita.', 'We hit it off the very day we met.'] } },
      { at: ['Cause + result: 因果応報'], head: ['原因と結果', 'げんいんとけっか', 'gen’in to kekka', 'cause and result'],
        say: '<b>Cause + result</b>: 因果 “cause and effect” then 応報 “a fitting return”. Your actions come back to you — usually said about bad ones.',
        v: 'yoji', d: { y: PAT.inga, pairs: ['cause and effect', 'fitting return'], t: 'purple',
          ex: ['ずるをして失敗したのは、因果応報だ。', 'ずるをしてしっぱいしたのは、いんがおうほうだ。', 'zuru o shite shippai shita no wa, inga ōhō da.', 'He cheated and failed: he reaped what he sowed.'] } },
      { at: ['# Mirror pattern: X A X B', '一長一短 · 半信半疑 · 自業自得'], head: ['くり返しの形', 'くりかえしのかたち', 'kurikaeshi no katachi', 'the mirror pattern'],
        say: 'Watch for the <b>mirror pattern</b> X-A-X-B: the 1st and 3rd kanji repeat, and the 2nd and 4th carry the contrast or the pair.',
        v: 'rows', d: { cols: ['idiom', 'X A · X B', 'meaning'], ct: ['blue', 'amber', 'gray'], w: '200px 210px 1fr', rows: [
          [['一長一短', 'itchō ittan'], ['一 長 · 一 短', 'strength ↔ weakness'], 'pros and cons'],
          [['半信半疑', 'hanshin hangi'], ['半 信 · 半 疑', 'belief ↔ doubt'], 'unsure'],
          [['自業自得', 'jigō jitoku'], ['自 業 · 自 得', 'own deeds → own result'], 'your own fault'],
          [['十人十色', 'jūnin toiro'], ['十 人 · 十 色', 'people → colours'], 'everyone differs']] } },
      { at: ['# Guessing a new one', 'Split, read each pair, link them, then check', '大器晩成 = great talents bloom late'], head: ['意味を当てる', 'いみをあてる', 'imi o ateru', 'guess the meaning'],
        say: 'A new one: <b>大器晩成</b>. Split it: 大器 “a great vessel”, 晩成 “finished late”. Link them: big talents take longer — they <b>bloom late</b>.',
        v: 'yoji', d: { y: PAT.taiki, pairs: ['great vessel', 'finished late'], t: 'amber',
          note: 'Always <b>check a dictionary</b> after guessing: some idioms have a twist you cannot see.' } },
      { at: ['# Four common patterns'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Your turn: which idiom fits? Think about the pattern of each one.',
        v: 'gap', d: { t: 'blue', items: [
          ['新しい同僚とは趣味が同じで、すぐ', '意気投合', 'した。', 'あたらしいどうりょうとは…すぐ＿＿した。', 'atarashii dōryō to wa… sugu ___ shita.', 'I hit it off with my new colleague right away: same hobbies.'],
          ['その安すぎる話には', '半信半疑', 'だった。', 'そのやすすぎるはなしには＿＿だった。', 'sono yasusugiru hanashi ni wa ___ datta.', 'I half doubted that too-cheap offer.'],
          ['祖父は六十歳で画家になった。', '大器晩成', 'の人だ。', 'そふは…＿＿のひとだ。', 'sofu wa… ___ no hito da.', 'My grandfather became a painter at 60: a late bloomer.']] } }
    ]
  }));

  /* ======================= 2. Reading traps ======================= */
  var TRAP = {
    iku: { k: '異口同音', r: ['い', 'く', 'どう', 'おん'], ro: 'iku dōon', lit: 'different mouths, same sound', mean: 'many people <b>saying the same thing</b> at once' },
    gongo: { k: '言語道断', r: ['ごん', 'ご', 'どう', 'だん'], ro: 'gongo dōdan', lit: 'beyond words', mean: '<b>outrageous</b>, completely unacceptable' }
  };
  Object.keys(TRAP).forEach(function (k) { T.checkY(TRAP[k], 'yj-reading-traps ' + k); });
  /* the small っ: いち + せき -> いっせき; check the reading data shows it */
  if (Y.issekinicho.r[0] !== 'いっ' || Y.juunintoiro.r[3] !== 'いろ' || Y.ichigoichie.r[1] !== 'ご') fail('yj-reading-traps', 'reading data drifted');
  S.push(lesson({
    level: 'mid', key: 'm2', id: 'yj-reading-traps', title: 'Reading Traps', pillar: 'Reading', file: 'yj-reading-traps.md', t: 'amber',
    tag: 'Even native speakers misread some idioms. Learn the three traps: the <b>small っ</b>, an <b>older on-reading</b> and a <b>native reading</b> hiding in the middle.',
    moral: 'Three traps: the small っ, older readings like ご and ごん, and a native reading inside',
    code: [
      '# Three reading traps',
      '1. Small っ: いち + せき → いっせき',
      '2. Older on-reading: 期 = ご, 言 = ごん, 口 = く',
      '3. A native (kun) reading inside: 色 = いろ',
      '',
      '# Trap 1 · small っ',
      '一石二鳥 = いっせきにちょう',
      '',
      '# Trap 3 · native reading',
      '十人十色 = じゅうにんといろ (not じゅうにんじゅっしょく)',
      '',
      '# Trap 2 · older readings',
      '一期一会 = いちごいちえ (not いっきいっかい)',
      '異口同音 = いくどうおん (not いこうどうおん)',
      '言語道断 = ごんごどうだん (not げんごどうだん)',
      '',
      '# More to watch',
      '自業自得 じごうじとく · 百発百中 ひゃっぱつひゃくちゅう',
      '八方美人 はっぽうびじん · 有言実行 ゆうげんじっこう'
    ],
    steps: [
      { at: ['# Three reading traps', '1. Small っ: いち + せき → いっせき', '2. Older on-reading: 期 = ご, 言 = ごん, 口 = く', '3. A native (kun) reading inside: 色 = いろ'], head: ['読みのわな', 'よみのわな', 'yomi no wana', 'reading traps'],
        say: 'Idioms keep <b>old readings</b> that you rarely see elsewhere. Three traps cover most mistakes.',
        v: 'cards', d: { items: [
          { h: 'trap 1 · small っ', t: 'amber', big: 'いち → いっ', n: 'sounds squeeze together: <b>一石</b> いっせき' },
          { h: 'trap 2 · older reading', t: 'red', big: 'ご · ごん · く', n: 'not the reading you know: <b>一期</b> いちご' },
          { h: 'trap 3 · native reading', t: 'purple', big: 'いろ', n: 'a kun-reading in an on-reading idiom: <b>十色</b>' }] } },
      { at: ['# Trap 1 · small っ', '一石二鳥 = いっせきにちょう', '1. Small っ: いち + せき → いっせき'], head: ['小さい「っ」', 'ちいさい「っ」', 'chiisai “tsu”', 'the small tsu'],
        say: 'Trap 1: <b>一</b> is いち, but before the s-sound of 石 it squeezes to <b>いっ</b>. いちせき sounds wrong to a native ear.',
        v: 'yoji', d: { y: Y.issekinicho, mark: [0], markNote: 'いち + せき → <b>いっせき</b> (a small っ, a short pause)', t: 'amber' } },
      { at: ['# Trap 3 · native reading', '十人十色 = じゅうにんといろ (not じゅうにんじゅっしょく)', '3. A native (kun) reading inside: 色 = いろ'], head: ['訓読みが入る', 'くんよみがはいる', 'kun’yomi ga hairu', 'a native reading inside'],
        say: 'Trap 3: <b>十人十色</b> mixes readings. The second 十 is と, and 色 is the native word <b>いろ</b>, not しょく.',
        v: 'yoji', d: { y: Y.juunintoiro, mark: [2, 3], markNote: 'the second half is native Japanese: <b>と・いろ</b>', t: 'purple' } },
      { at: ['# Trap 2 · older readings', '一期一会 = いちごいちえ (not いっきいっかい)'], head: ['古い音読み', 'ふるいおんよみ', 'furui on’yomi', 'older on-readings'],
        say: 'Trap 2: <b>期</b> is usually き and <b>会</b> is usually かい — but here they are the older readings <b>ご</b> and <b>え</b>.',
        v: 'yoji', d: { y: Y.ichigoichie, mark: [1, 3], markNote: '期 = <b>ご</b> (not き) · 会 = <b>え</b> (not かい)', t: 'red' } },
      { at: ['異口同音 = いくどうおん (not いこうどうおん)'], head: ['異口同音', 'いくどうおん', 'iku dōon', 'with one voice'],
        say: '<b>口</b> is usually こう in compounds, but in this idiom it is <b>く</b>: いくどうおん.',
        v: 'yoji', d: { y: TRAP.iku, mark: [1], markNote: '口 = <b>く</b> here (not こう)', t: 'red',
          ex: ['参加者は異口同音に「楽しかった」と言った。', 'さんかしゃはいくどうおんに「たのしかった」といった。', 'sankasha wa iku dōon ni “tanoshikatta” to itta.', 'The participants all said, “That was fun.”'] } },
      { at: ['言語道断 = ごんごどうだん (not げんごどうだん)'], head: ['言語道断', 'ごんごどうだん', 'gongo dōdan', 'outrageous'],
        say: '<b>言語</b> “language” is normally げんご. In this idiom it is <b>ごんご</b>. The idiom means something is too outrageous for words.',
        v: 'yoji', d: { y: TRAP.gongo, mark: [0], markNote: '言 = <b>ごん</b> here (not げん)', t: 'red',
          ex: ['飲酒運転は言語道断だ。', 'いんしゅうんてんはごんごどうだんだ。', 'inshu unten wa gongo dōdan da.', 'Drink-driving is completely unacceptable.'] } },
      { at: ['# More to watch', '自業自得 じごうじとく · 百発百中 ひゃっぱつひゃくちゅう', '八方美人 はっぽうびじん · 有言実行 ゆうげんじっこう'], head: ['ほかにも', '', 'hoka ni mo', 'more to watch'],
        say: 'Four more to say aloud: 業 is <b>ごう</b>, and 百発 and 八方 squeeze with a small っ and a <b>p-sound</b>.',
        v: 'rows', d: { cols: ['idiom', 'reading', 'the trap'], ct: ['amber', 'blue', 'gray'], w: '170px 260px 1fr', rows: [
          [['自業自得', 'jigō jitoku'], ['じごうじとく', 'your own fault'], '業 = ごう (not ぎょう)'],
          [['百発百中', 'hyappatsu hyakuchū'], ['ひゃっぱつひゃくちゅう', 'never misses'], 'ひゃく + はつ → ひゃっぱつ'],
          [['八方美人', 'happō bijin'], ['はっぽうびじん', 'people-pleaser'], 'はち + ほう → はっぽう'],
          [['有言実行', 'yūgen jikkō'], ['ゆうげんじっこう', 'do what you say'], '実 + 行 → じっこう']] } },
      { at: ['# Three reading traps'], head: ['どっち？', '', 'dotchi?', 'which one?'], wait: 5600,
        say: 'Check yourself: the crossed-out reading is the common mistake, the green one is right.',
        v: 'pairs', d: { items: [
          [['一期一会 · いっきいっかい', '', 'ikki ikkai', 'everyday readings'], ['一期一会 · いちごいちえ', '', 'ichigo ichie', 'older readings'], 'Older on-readings: 期 = ご, 会 = え.'],
          [['言語道断 · げんごどうだん', '', 'gengo dōdan', 'the usual 言語'], ['言語道断 · ごんごどうだん', '', 'gongo dōdan', 'the idiom reading'], 'In this idiom, 言 is ごん.'],
          [['十人十色 · じゅうにんじゅっしょく', '', 'jūnin jusshoku', 'all on-readings'], ['十人十色 · じゅうにんといろ', '', 'jūnin toiro', 'native second half'], 'The second half is native: と・いろ.']] } }
    ]
  }));

  /* ======================= 3. Using idioms in sentences ======================= */
  var SLOT = ['だ / です', 'の / な', 'に / で', 'する'];
  if (SLOT.length !== 4) fail('yj-in-sentences', 'four slots expected');
  S.push(lesson({
    level: 'mid', key: 'm3', id: 'yj-in-sentences', title: 'Using Them in Sentences', pillar: 'Grammar', file: 'yj-in-sentences.md', t: 'green',
    tag: 'A four-kanji idiom is a word, so it needs grammar. Learn the four slots: <b>だ</b>, <b>の / な</b>, <b>に / で</b> and <b>する</b> — and which idiom takes which.',
    moral: 'Learn each idiom with its slot: 一石二鳥だ · 臨機応変な · 一生懸命に · 意気投合する',
    code: [
      '# Four grammar slots',
      'Noun + だ / です: 一石二鳥だ',
      'Before a noun + の / な: 前代未聞の事件 · 臨機応変な対応',
      'Adverb + に / で: 一生懸命に働く · 半信半疑で聞く',
      'Verb + する: 意気投合する',
      '',
      '# Not every slot fits every idiom',
      'Learn each idiom with an example sentence',
      '',
      '# Polite and casual',
      'Casual: 一石二鳥だね',
      'Polite: 一石二鳥ですね'
    ],
    cast: [['Kai', 'shop owner', 'amber', 'K', 0], ['Nao', 'part-timer', 'blue', 'N', 1]],
    steps: [
      { at: ['# Four grammar slots', 'Noun + だ / です: 一石二鳥だ', 'Before a noun + の / な: 前代未聞の事件 · 臨機応変な対応', 'Adverb + に / で: 一生懸命に働く · 半信半疑で聞く', 'Verb + する: 意気投合する'], head: ['文の中の四字熟語', 'ぶんのなかのよじじゅくご', 'bun no naka no yojijukugo', 'idioms inside a sentence'],
        say: 'Idioms fit into <b>four slots</b>. The slot decides the little word that follows: だ, の or な, に or で, or する.',
        v: 'rows', d: { cols: ['slot', 'example', 'meaning'], ct: ['green', 'blue', 'gray'], w: '150px 1fr 1fr', rows: [
          [[SLOT[0], 'like a noun'], ['それは一石二鳥だ。', 'sore wa isseki nichō da.'], 'That kills two birds.'],
          [[SLOT[1], 'before a noun'], ['臨機応変な対応', 'rinki ōhen na taiō'], 'a flexible response'],
          [[SLOT[2], 'how it is done'], ['一生懸命に働く', 'isshō kenmei ni hataraku'], 'work as hard as you can'],
          [[SLOT[3], 'as a verb'], ['すぐ意気投合した。', 'sugu iki tōgō shita.'], 'We hit it off at once.']] } },
      { at: ['Noun + だ / です: 一石二鳥だ', 'Casual: 一石二鳥だね', 'Polite: 一石二鳥ですね'], head: ['だ・です', '', 'da · desu', 'like a noun'],
        say: 'The simplest slot: treat the idiom as a <b>noun</b> and add だ or です. Casual だね, polite ですね.',
        v: 'flow', d: { from: ['一石二鳥', 'いっせきにちょう', 'isseki nichō', 'two birds, one stone'], via: ['＋ ですね', 'polite'], to: ['それは一石二鳥ですね。', 'それはいっせきにちょうですね。', 'sore wa isseki nichō desu ne.', 'That kills two birds with one stone.'], t: 'green',
          chips: ['十人十色だ', '自業自得だ', '因果応報だ'] } },
      { at: ['Adverb + に / で: 一生懸命に働く · 半信半疑で聞く'], head: ['に', '', 'ni', 'how it is done'],
        say: '<b>一生懸命</b> + に describes <b>how</b> you do something. The に is often dropped in speech: 一生懸命働く.',
        v: 'flow', d: { from: ['一生懸命', 'いっしょうけんめい', 'isshō kenmei', 'with all your effort'], via: ['＋ に', 'adverb'], to: ['毎日一生懸命に練習する。', 'まいにちいっしょうけんめいにれんしゅうする。', 'mainichi isshō kenmei ni renshū suru.', 'I practise as hard as I can every day.'], t: 'blue',
          chips: ['自由自在に話す', '臨機応変に動く'] } },
      { at: ['Adverb + に / で: 一生懸命に働く · 半信半疑で聞く'], head: ['で', '', 'de', 'in what state'],
        say: 'Some idioms take <b>で</b> to show the state you are in: 半信半疑で “while half doubting”.',
        v: 'flow', d: { from: ['半信半疑', 'はんしんはんぎ', 'hanshin hangi', 'half believing'], via: ['＋ で', 'in that state'], to: ['半信半疑でボタンを押した。', 'はんしんはんぎでボタンをおした。', 'hanshin hangi de botan o oshita.', 'I pressed the button, half doubting it would work.'], t: 'amber' } },
      { at: ['Verb + する: 意気投合する'], head: ['する', '', 'suru', 'as a verb'],
        say: 'Action idioms become verbs with <b>する</b>: 意気投合する, 試行錯誤する. Then they conjugate like any する verb.',
        v: 'rows', d: { cols: ['form', 'example', 'meaning'], ct: ['purple', 'blue', 'gray'], w: '150px 1fr 1fr', rows: [
          [['dictionary', ''], ['意気投合する', 'iki tōgō suru'], 'hit it off'],
          [['past', ''], ['意気投合した', 'iki tōgō shita'], 'hit it off (past)'],
          [['て form', ''], ['試行錯誤して作った', 'shikō sakugo shite tsukutta'], 'made it by trial and error'],
          [['polite', ''], ['試行錯誤しています', 'shikō sakugo shite imasu'], 'we are still experimenting']] } },
      { at: ['Before a noun + の / な: 前代未聞の事件 · 臨機応変な対応', '# Not every slot fits every idiom', 'Learn each idiom with an example sentence'], head: ['の・な', '', 'no · na', 'before a noun'],
        say: 'Before a noun, some idioms take <b>の</b> (前代未聞の事件) and some take <b>な</b> (臨機応変な対応). Learn each one with a real example.',
        v: 'cards', d: { items: [
          { h: '＋ の', t: 'purple', s: ['前代未聞の出来事', 'ぜんだいみもんのできごと', 'zendai mimon no dekigoto', 'an unheard-of event'] },
          { h: '＋ な', t: 'green', s: ['臨機応変な対応', 'りんきおうへんなたいおう', 'rinki ōhen na taiō', 'a flexible response'] },
          { h: '＋ の', t: 'blue', s: ['試行錯誤の結果', 'しこうさくごのけっか', 'shikō sakugo no kekka', 'the result of trial and error'] }],
          note: 'When unsure, check an example sentence in a dictionary before you write.' } },
      { at: ['Noun + だ / です: 一石二鳥だ', 'Verb + する: 意気投合する', 'Adverb + に / で: 一生懸命に働く · 半信半疑で聞く'], head: ['お店で', 'おみせで', 'omise de', 'at the shop'],
        say: 'A fictional café owner and a new part-timer use three slots in one short talk.',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['新メニュー、試行錯誤してやっとできたよ。', 'しんメニュー、しこうさくごしてやっとできたよ。', 'shin menyū, shikō sakugo shite yatto dekita yo.', 'After lots of trial and error, the new menu is ready.']],
          [1, ['すごい！地元の野菜を使うんですね。', 'すごい！じもとのやさいをつかうんですね。', 'sugoi! jimoto no yasai o tsukau n desu ne.', 'Great! You use local vegetables.']],
          [0, ['うん。新鮮だし、農家さんも喜ぶ。', 'うん。しんせんだし、のうかさんもよろこぶ。', 'un. shinsen da shi, nōka-san mo yorokobu.', 'Yes. They’re fresh, and the farmers are happy too.']],
          [1, ['一石二鳥ですね。一生懸命売ります！', 'いっせきにちょうですね。いっしょうけんめいうります！', 'isseki nichō desu ne. isshō kenmei urimasu!', 'Two birds with one stone. I’ll sell it with all I’ve got!'], 'hap']] } },
      { at: ['# Four grammar slots'], head: ['やってみよう', '', 'yatte miyō', 'your turn'], wait: 5600,
        say: 'Your turn: add the right little word after each idiom.',
        v: 'gap', d: { items: [
          ['お客様の要望に臨機応変', 'な', '対応をした。', 'おきゃくさまのようぼうにりんきおうへん＿＿たいおうをした。', 'okyakusama no yōbō ni rinki ōhen ___ taiō o shita.', 'We responded flexibly to the customer’s request.'],
          ['初めての会議で、相手とすぐ意気投合', 'した', '。', 'はじめてのかいぎで…いきとうごう＿＿。', 'hajimete no kaigi de… iki tōgō ___.', 'We hit it off at our very first meeting.'],
          ['その知らせを半信半疑', 'で', '聞いた。', 'そのしらせをはんしんはんぎ＿＿きいた。', 'sono shirase o hanshin hangi ___ kiita.', 'I heard the news half doubting it.']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'yj-structure': {
      facts: [['対義 (opposites)', '半信半疑, 一長一短'], ['類義 (twins)', '自由自在, 公明正大'], ['主述 (subject + action)', '意気投合'],
        ['因果 (cause + result)', '因果応報'], ['Mirror pattern', 'X A X B: 一長一短, 自業自得, 十人十色']],
      pitfalls: ['Guessing and never checking: some idioms have a twist the kanji do not show.', 'Splitting 1 + 3 or 3 + 1: almost all split 2 + 2.',
        'Using 因果応報 for a good result: it is mostly said of bad deeds coming back.'],
      uses: ['Reading news and essays: guess first, then confirm.', 'Remembering idioms as two familiar words instead of four loose kanji.', 'Explaining an idiom to a learner.'],
      interview: [{ q: 'How would you guess the meaning of 大器晩成?', a: 'Split it into 大器 (a great vessel) and 晩成 (completed late), then link them: great talents develop late. Then confirm in a dictionary.' },
        { q: 'Why do some idioms say the same idea twice?', a: 'Repeating a near-synonym, as in 自由自在, makes the meaning stronger and gives the phrase a balanced rhythm.' }]
    },
    'yj-reading-traps': {
      facts: [['一石二鳥', 'いっせきにちょう'], ['十人十色', 'じゅうにんといろ'], ['一期一会', 'いちごいちえ'], ['異口同音', 'いくどうおん'],
        ['言語道断', 'ごんごどうだん'], ['自業自得', 'じごうじとく']],
      pitfalls: ['Reading 一期一会 as いっきいっかい.', 'Reading 言語道断 as げんごどうだん.', 'Dropping the small っ: いちせき instead of いっせき.'],
      uses: ['Reading a speech or announcement aloud.', 'Typing on a phone: the input method only finds the idiom with the right reading.', 'Sounding natural in meetings.'],
      interview: [{ q: 'Why are some idiom readings unusual?', a: 'Many idioms keep older on-readings (ご, ごん, く) or mix in a native reading, so they do not follow the reading you know from modern words.' },
        { q: 'How can you check a reading quickly?', a: 'Type the reading you expect: if the input method does not offer the idiom, the reading is probably wrong; then confirm in a dictionary.' }]
    },
    'yj-in-sentences': {
      facts: [['だ / です', 'Use the idiom like a noun: 一石二鳥だ'], ['の / な', 'Before a noun: 前代未聞の, 臨機応変な'], ['に / で', 'How or in what state: 一生懸命に, 半信半疑で'],
        ['する', 'As a verb: 意気投合する, 試行錯誤する']],
      pitfalls: ['Adding する to an idiom that is not an action (一石二鳥する ✗).', 'Guessing の or な without checking an example.', 'Using a heavy idiom where a plain verb is clearer.'],
      uses: ['Reports: 試行錯誤の結果…', 'Customer service: 臨機応変に対応いたします。', 'Everyday talk: 一石二鳥だね。'],
      interview: [{ q: 'How do you know whether an idiom takes する?', a: 'It must describe an action or process (意気投合, 試行錯誤). Check a dictionary example: if it shows 〜する, you can use it as a verb.' },
        { q: 'What is the difference between 一生懸命に and 半信半疑で?', a: 'に describes how you do the action; で describes the state you are in while doing it.' }]
    }
  });
})();
