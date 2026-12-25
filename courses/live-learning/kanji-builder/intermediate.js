/* Kanji Builder track: Intermediate lessons (level 'mid'): sound parts, memory hooks, on and kun readings.
 * Uses the stage engine from core.js (window.TKB). Every step paints its full end state.
 * Memory hooks are our own memory aids, not word history. Readings are standard dictionary readings.
 * CSS: core.css + intermediate.css (every class and id starts with tkanjibuild-). */
(function () {
  'use strict';
  var T = window.TKB, lesson = T.lesson, fail = T.fail;
  var S = [];

  /* ======================= 4. Sound parts ======================= */
  /* family data: [kanji, on reading, romaji, meaning, same sound as the part (1/0)] */
  var PH_SEI = [['晴', 'セイ', 'sei', 'clear sky', 1], ['清', 'セイ', 'sei', 'pure, clean', 1], ['精', 'セイ', 'sei', 'spirit, refined', 1],
    ['静', 'セイ', 'sei', 'quiet', 1], ['請', 'セイ', 'sei', 'request', 1]];
  var PH_HAN = [['坂', 'ハン', 'han', 'slope (さか)', 1], ['板', 'ハン・バン', 'han · ban', 'board (いた)', 1], ['飯', 'ハン', 'han', 'meal', 1],
    ['版', 'ハン', 'han', 'printing, edition', 1], ['販', 'ハン', 'han', 'sell', 1]];
  var PH_JI = [['時', 'ジ', 'ji', 'time', 1], ['持', 'ジ', 'ji', 'hold', 1], ['詩', 'シ', 'shi', 'poem', 0], ['待', 'タイ', 'tai', 'wait', 0], ['特', 'トク', 'toku', 'special', 0]];
  [[PH_SEI, 'セイ'], [PH_HAN, 'ハン'], [PH_JI, 'ジ']].forEach(function (f) {
    f[0].forEach(function (r) { if ((r[1].indexOf(f[1]) === 0) !== !!r[4]) fail('kb-phonetic', 'sound data ' + r[0]); });
  });
  var fam = function (rows) { return rows.map(function (r) { return [r[0], r[1], r[2], r[3]]; }); };
  var tones = function (rows) { return rows.map(function (r) { return r[4] ? 'green' : 'red'; }); };
  S.push(lesson({
    level: 'mid', key: 'm1', id: 'kb-phonetic', title: 'Sound Parts: Guess the On Reading', pillar: 'Readings', file: 'kb-phonetic.md',
    tag: 'Most kanji pair a <b>meaning part</b> with a <b>sound part</b>. Spot the sound part and you can often guess the on reading.',
    moral: 'Meaning part says what it is about; the sound part often says how it sounds',
    code: [
      '# Meaning part + sound part · 形声文字',
      'The biggest group of kanji is built this way',
      'meaning part: what it is about',
      'sound part: how the on reading (often) sounds',
      '',
      '# 青 · セイ',
      '晴 清 精 静 請 → セイ',
      'The meaning part picks the word: 日 weather, 氵 water, 言 words',
      '',
      '# 反 · ハン',
      '坂 板 飯 版 販 → ハン (板 is often バン)',
      '',
      '# 寺 · ジ',
      '時 持 → ジ · 詩 → シ · 待 → タイ · 特 → トク',
      '',
      '# How far to trust it',
      'Same sound · a close sound · no help',
      'Guess, then check the word'
    ],
    steps: [
      { at: ['# Meaning part + sound part · 形声文字', 'meaning part: what it is about', 'sound part: how the on reading (often) sounds'], head: ['形声文字', 'けいせいもじ', 'keisei moji', 'meaning + sound kanji'],
        say: '<b>晴</b> (clear weather) is 日 for the meaning, sun and weather, plus 青 for the <b>sound</b>: both are read <b>セイ</b>.',
        v: 'build', d: { parts: [['日', 'meaning · sun'], ['青', 'sound · セイ']], result: ['晴', 'セイ · はれる', 'sei · hareru', 'clear weather'], t: 'blue',
          hook: '日 tells you it is about the <b>sky</b>; 青 tells you it sounds like <b>セイ</b>.' } },
      { at: ['# 青 · セイ', '晴 清 精 静 請 → セイ'], head: ['青のなかま', 'あおのなかま', 'ao no nakama', 'the 青 family'],
        say: 'Five kanji share <b>青</b>, and all five can be read <b>セイ</b>. One sound part, five readings for free.',
        v: 'family', d: { center: ['青', 'sound · セイ'], t: 'blue', items: fam(PH_SEI), tt: tones(PH_SEI),
          note: 'Green = the reading matches the sound part.' } },
      { at: ['The meaning part picks the word: 日 weather, 氵 water, 言 words'], head: ['意味の部品が決める', 'いみのぶひんがきめる', 'imi no buhin ga kimeru', 'the meaning part decides'],
        say: 'Same sound, different words. The <b>meaning part</b> tells you which セイ you are looking at.',
        v: 'rows', d: { cols: ['kanji', 'meaning part', 'sound', 'word'], ct: ['blue', 'purple', 'green', 'gray'], w: '90px 1fr 110px 1.4fr', rows: [
          ['晴', ['日', 'sun, weather'], 'セイ', ['晴天 (せいてん)', 'clear weather']],
          ['清', ['氵', 'water'], 'セイ', ['清潔 (せいけつ)', 'clean']],
          ['精', ['米', 'rice'], 'セイ', ['精神 (せいしん)', 'mind, spirit']],
          ['請', ['言', 'words'], 'セイ', ['請求 (せいきゅう)', 'a bill, a claim']]],
          note: 'You will meet <b>請求書</b> (invoice) in the work email lesson.' } },
      { at: ['# 反 · ハン', '坂 板 飯 版 販 → ハン (板 is often バン)'], head: ['反のなかま', 'はんのなかま', 'han no nakama', 'the 反 family'],
        say: '<b>反</b> is read ハン, and so are slope, board, meal, printing and sell. In words, 板 often voices to <b>バン</b>.',
        v: 'family', d: { center: ['反', 'sound · ハン'], t: 'green', items: fam(PH_HAN), tt: tones(PH_HAN),
          note: 'ご<b>飯</b> (ごはん) · 出<b>版</b> (しゅっぱん) · <b>販</b>売 (はんばい) · 黒<b>板</b> (こくばん)' } },
      { at: ['# 寺 · ジ', '時 持 → ジ · 詩 → シ · 待 → タイ · 特 → トク'], head: ['寺のなかま', 'てらのなかま', 'tera no nakama', 'the 寺 family'],
        say: 'Not every family is tidy. <b>寺</b> (ジ) gives ジ in time and hold, a close シ in poem, and nothing useful in wait and special.',
        v: 'family', d: { center: ['寺', 'sound · ジ'], t: 'amber', items: fam(PH_JI), tt: tones(PH_JI),
          note: 'Red = the reading moved away from the sound part. Learn those as exceptions.' } },
      { at: ['# How far to trust it', 'Same sound · a close sound · no help'], head: ['どこまで信じる？', 'どこまでしんじる？', 'doko made shinjiru?', 'how far to trust it'],
        say: 'Sound parts give three kinds of result: the <b>same</b> sound, a <b>close</b> sound, or <b>no help</b>. Most of the time it is worth a guess.',
        v: 'cards', d: { items: [
          { h: 'same sound', t: 'green', big: '晴 · 時', n: '青 → <b>セイ</b>, 寺 → <b>ジ</b>: the reading matches.' },
          { h: 'close sound', t: 'amber', big: '詩 · 板', n: 'ジ → <b>シ</b>, ハン → <b>バン</b>: one sound changes.' },
          { h: 'no help', t: 'red', big: '待 · 特', n: 'タイ and トク: the sound part no longer fits.' }] } },
      { at: ['Guess, then check the word'], head: ['読みを当てよう', 'よみをあてよう', 'yomi o ateyō', 'guess the reading'], wait: 5200,
        say: 'Try it: look at the sound part, guess the on reading, then watch the answer drop in.',
        v: 'guess', d: { items: [
          ['銅', 'sound part <b>同</b> = ドウ', 'ドウ', 'copper (銅メダル)'],
          ['校', 'sound part <b>交</b> = コウ', 'コウ', 'school (学校)'],
          ['飯', 'sound part <b>反</b> = ハン', 'ハン', 'meal (ご飯)']] } },
      { at: ['# Meaning part + sound part · 形声文字', 'The biggest group of kanji is built this way'], head: ['まとめ', '', 'matome', 'summary'],
        say: 'Meaning + sound kanji are the <b>biggest group</b> of kanji. Reading both halves turns one new kanji into two clues.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'meaning part', t: 'purple', big: '日 氵 言 米', n: 'Tells you the <b>topic</b>: weather, water, words, rice.' },
          { h: 'sound part', t: 'green', big: '青 反 寺 同', n: 'Tells you the <b>likely on reading</b>: セイ, ハン, ジ, ドウ.' }],
          note: 'Two clues per kanji: <b>what</b> it means and <b>how</b> it probably sounds.' } }
    ]
  }));

  /* ======================= 5. Memory hooks ======================= */
  S.push(lesson({
    level: 'mid', key: 'm2', id: 'kb-hooks', title: 'Memory Hooks You Make Yourself', pillar: 'Memory', file: 'kb-hooks.md',
    tag: 'Turn the parts into a <b>short, odd scene</b> and the kanji sticks. Four steps, four of our own hooks, and how to make a weak hook strong.',
    moral: 'Odd, short and personal beats long and logical',
    code: [
      '# A memory hook',
      'parts → keyword → a small scene',
      '',
      '# Four steps',
      '1 Split it into parts you know',
      '2 Give each part one keyword',
      '3 Make a short, odd scene',
      '4 Test yourself the next day',
      '',
      '# Our hooks',
      '困 = a tree boxed in: stuck, in trouble',
      '鳴 = a mouth next to a bird: it sings',
      '岩 = a stone on a mountain: rock',
      '炎 = fire on fire: flame',
      '',
      '# Weak hook → strong hook',
      'Add movement, a feeling and you',
      '',
      '# Honest note',
      'Hooks are memory aids, not word history'
    ],
    steps: [
      { at: ['# Four steps', '1 Split it into parts you know', '2 Give each part one keyword', '3 Make a short, odd scene', '4 Test yourself the next day'], head: ['覚え方の4ステップ', 'おぼえかたの4ステップ', 'oboekata no 4 suteppu', 'four steps to a hook'],
        say: 'A hook has four steps: <b>split</b> the kanji into parts, give each part a <b>keyword</b>, make a short <b>scene</b>, and <b>test</b> it the next day.',
        v: 'cards', d: { cols: 4, items: [
          { h: '1 · split', t: 'blue', big: '口 + 鳥', n: 'Parts you already know.' },
          { h: '2 · keyword', t: 'purple', big: 'A · B', n: '口 = <b>mouth</b>, 鳥 = <b>bird</b>: one word per part, always the same.' },
          { h: '3 · scene', t: 'amber', big: '♪', n: 'A bird opens its mouth and sings.' },
          { h: '4 · test', t: 'green', big: '鳴', n: 'Tomorrow: see “sing”, write 鳴.' }] } },
      { at: ['困 = a tree boxed in: stuck, in trouble'], head: ['困る', 'こまる', 'komaru', 'to be in trouble'],
        say: 'Our hook for <b>困</b>: a tree planted inside a tight box. It cannot grow. It is <b>stuck</b>, in trouble.',
        v: 'build', d: { parts: [['囗', 'box'], ['木', 'tree']], result: ['困る', 'こまる', 'komaru', 'to be in trouble'], t: 'red',
          hook: 'A tree <b>boxed in</b> with no room to grow: <b>困った！</b> (I’m stuck!)' } },
      { at: ['鳴 = a mouth next to a bird: it sings'], head: ['鳴く', 'なく', 'naku', 'to sing, to call (animals)'],
        say: '<b>鳴</b>: a mouth next to a bird. The bird opens its mouth and <b>sings</b>. 鳴く is used for animal sounds.',
        v: 'build', d: { parts: [['口', 'mouth'], ['鳥', 'bird']], result: ['鳴く', 'なく', 'naku', 'to sing, to call (birds, animals)'], t: 'amber',
          hook: 'A bird with its <b>mouth wide open</b> at 5 a.m. outside your window.' } },
      { at: ['岩 = a stone on a mountain: rock'], head: ['岩', 'いわ', 'iwa', 'rock'],
        say: '<b>岩</b>: a stone sitting on a mountain. A stone that big is a <b>rock</b>.',
        v: 'build', d: { parts: [['山', 'mountain'], ['石', 'stone']], result: ['岩', 'いわ', 'iwa', 'rock, crag'], t: 'gray',
          hook: 'A <b>huge stone</b> balanced on a mountain top, waiting to roll.' } },
      { at: ['炎 = fire on fire: flame'], head: ['炎', 'ほのお', 'honoo', 'flame'],
        say: '<b>炎</b>: fire stacked on fire. Double fire is a <b>blaze</b>, a flame.',
        v: 'build', d: { parts: [['火', 'fire'], ['火', 'fire']], result: ['炎', 'ほのお', 'honoo', 'flame, blaze'], t: 'red',
          hook: 'A campfire so big it needs <b>two</b> fire signs.' } },
      { at: ['# Weak hook → strong hook', 'Add movement, a feeling and you'], head: ['弱いフックと強いフック', '', '', 'weak and strong hooks'],
        say: 'A weak hook just lists the parts. A strong hook adds <b>movement</b>, a <b>feeling</b>, and puts <b>you</b> in the scene.',
        v: 'pairs', d: { labels: ['weak', 'strong'], items: [
          ['<b>男</b> = rice field + power = man.', '<b>男</b>: you watch a man drag a plough through a muddy <b>rice field</b> (田), all <b>power</b> (力), sweat everywhere.', 'Same parts; the strong hook is a <b>scene</b> you can see.'],
          ['<b>畑</b> = fire + field = farm field.', '<b>畑</b>: you walk past a <b>field</b> (田) still warm after a <b>fire</b> (火), ready for planting vegetables.', '畑 is a dry farm field; 田 alone is a rice paddy.']] } },
      { at: ['# Honest note', 'Hooks are memory aids, not word history'], head: ['フックと字源', 'フックとじげん', 'fukku to jigen', 'hooks and origins'],
        say: 'Be honest with yourself: a hook is a <b>memory aid</b>. The real history of a kanji is often different, and that is fine.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'a hook', t: 'amber', big: 'remember', n: 'Any story that brings back the <b>meaning</b> fast. It only has to work for you.' },
          { h: 'word history · 字源', t: 'blue', big: 'origin', n: 'What scholars say about how the kanji formed. For that, check a <b>good dictionary</b>.' }],
          note: 'Use hooks to remember; do not quote them as facts.' } },
      { at: ['4 Test yourself the next day'], head: ['次の日にテスト', 'つぎのひにテスト', 'tsugi no hi ni tesuto', 'test the next day'],
        say: 'The real test is the <b>next day</b>: see the meaning, recall the scene, write the kanji. Fix any hook that fails.',
        v: 'rows', d: { cols: ['you see', 'you recall', 'you write', 'result'], ct: ['gray', 'amber', 'blue', 'green'], w: '1fr 1.6fr 0.8fr 1fr', rows: [
          ['in trouble', 'a tree boxed in', '困', ['✓ kept', 'hook works']],
          ['sing (bird)', 'a mouth + a bird', '鳴', ['✓ kept', 'hook works']],
          ['flame', '…?', '?', ['✗ redo', 'make it odder']]], on: 2,
          note: 'A hook that fails twice needs a <b>new scene</b>, not more staring.' } }
    ]
  }));

  /* ======================= 6. On and kun readings ======================= */
  S.push(lesson({
    level: 'mid', key: 'm3', id: 'kb-readings', title: 'On and Kun Readings', pillar: 'Readings', file: 'kb-readings.md',
    tag: 'Most kanji have a Chinese-based <b>on reading</b> and a native <b>kun reading</b>. Three rules of thumb tell you which to use.',
    moral: 'Learn readings inside words, not as lists',
    code: [
      '# Two kinds of reading',
      '音読み (on): from Chinese, katakana in dictionaries',
      '訓読み (kun): a native Japanese word, hiragana',
      '',
      '# Rules of thumb',
      'Two or more kanji together → usually on',
      'Kanji + kana ending (送り仮名) → usually kun',
      'A kanji on its own → usually kun',
      '',
      '# One kanji, many readings',
      '生: セイ ショウ い(きる) う(まれる) なま',
      '',
      '# Mixed words',
      '重箱 (じゅうばこ): on + kun',
      '湯桶 (ゆとう): kun + on',
      '',
      '# Special readings',
      '今日 (きょう) · 大人 (おとな) · 明日 (あした)'
    ],
    steps: [
      { at: ['# Two kinds of reading', '音読み (on): from Chinese, katakana in dictionaries', '訓読み (kun): a native Japanese word, hiragana'], head: ['音読みと訓読み', 'おんよみとくんよみ', "on'yomi to kun'yomi", 'on and kun readings'],
        say: 'When kanji came from China they kept a Chinese-style sound, the <b>on reading</b>, and were matched to Japanese words, the <b>kun reading</b>.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'on reading · 音読み', t: 'blue', big: '山 · サン', n: 'Chinese-based sound. Dictionaries write it in <b>katakana</b>.' },
          { h: 'kun reading · 訓読み', t: 'green', big: '山 · やま', n: 'The native word for mountain. Dictionaries write it in <b>hiragana</b>.' }] } },
      { at: ['Two or more kanji together → usually on'], head: ['熟語は音読み', 'じゅくごはおんよみ', 'jukugo wa on’yomi', 'compounds use on'],
        say: 'Rule 1: in a word of <b>two or more kanji</b>, each kanji usually takes its <b>on</b> reading.',
        v: 'rows', d: { cols: ['word', 'reading', 'meaning'], ct: ['blue', 'blue', 'gray'], w: '1fr 1.2fr 1.2fr', rows: [
          ['火山', ['かざん', 'ka + zan (on + on)'], 'volcano'],
          ['学校', ['がっこう', 'gak + kō (on + on)'], 'school'],
          ['電車', ['でんしゃ', 'den + sha (on + on)'], 'train']],
          note: 'Note 山 becomes <b>ざん</b> in 火山: sounds can voice inside words.' } },
      { at: ['Kanji + kana ending (送り仮名) → usually kun'], head: ['送り仮名は訓読み', 'おくりがなはくんよみ', 'okurigana wa kun’yomi', 'kana endings use kun'],
        say: 'Rule 2: a kanji followed by a <b>kana ending</b> (送り仮名) usually takes its <b>kun</b> reading.',
        v: 'rows', d: { cols: ['word', 'reading', 'meaning'], ct: ['green', 'green', 'gray'], w: '1fr 1.2fr 1.2fr', rows: [
          ['食べる', ['たべる', 'ta + beru'], 'eat'],
          ['高い', ['たかい', 'taka + i'], 'high, expensive'],
          ['山登り', ['やまのぼり', 'yama + nobori'], 'mountain climbing']],
          note: 'The kana ending is a signal: <b>native word ahead</b>.' } },
      { at: ['A kanji on its own → usually kun'], head: ['一字は訓読み', 'いちじはくんよみ', 'ichiji wa kun’yomi', 'single kanji use kun'],
        say: 'Rule 3: a kanji <b>standing alone</b> as a word is usually read with its <b>kun</b> reading.',
        v: 'cards', d: { cols: 4, items: [
          { h: 'water', t: 'green', big: '水', kj: 1, s: ['みず', '', 'mizu', 'water (スイ in 水道)'] },
          { h: 'flower', t: 'green', big: '花', kj: 1, s: ['はな', '', 'hana', 'flower (カ in 花瓶)'] },
          { h: 'person', t: 'green', big: '人', kj: 1, s: ['ひと', '', 'hito', 'person (ジン in 日本人)'] },
          { h: 'mountain', t: 'green', big: '山', kj: 1, s: ['やま', '', 'yama', 'mountain (サン in 富士山)'] }] } },
      { at: ['# One kanji, many readings', '生: セイ ショウ い(きる) う(まれる) なま'], head: ['生の読み方', 'せいのよみかた', 'sei no yomikata', 'the readings of 生'],
        say: 'Some kanji have many readings. <b>生</b> (life) has at least five. Learn each one <b>inside a word</b>.',
        v: 'family', d: { center: ['生', 'life · birth · raw'], t: 'purple', items: [
          ['先生', 'せんせい', 'sensei', 'teacher (セイ)'], ['一生', 'いっしょう', 'isshō', 'a whole life (ショウ)'],
          ['生きる', 'いきる', 'ikiru', 'to live (い)'], ['生まれる', 'うまれる', 'umareru', 'to be born (う)'],
          ['生野菜', 'なまやさい', 'namayasai', 'raw vegetables (なま)']], tt: ['blue', 'blue', 'green', 'green', 'green'],
          note: 'Blue = on readings, green = kun readings.' } },
      { at: ['# Mixed words', '重箱 (じゅうばこ): on + kun', '湯桶 (ゆとう): kun + on'], head: ['重箱読みと湯桶読み', '', 'jūbako-yomi · yutō-yomi', 'mixed readings'],
        say: 'Some words mix them. Japanese names the two patterns after example words: <b>重箱</b> (on + kun) and <b>湯桶</b> (kun + on).',
        v: 'rows', d: { cols: ['word', 'reading', 'pattern'], ct: ['purple', 'gray', 'amber'], w: '1fr 1.3fr 1.2fr', rows: [
          [['重箱', 'tiered lunch box'], ['じゅう + ばこ', 'jū + bako'], ['on + kun', '重箱読み']],
          [['本屋', 'bookshop'], ['ほん + や', 'hon + ya'], ['on + kun', '重箱読み']],
          [['湯桶', 'hot-water pail'], ['ゆ + とう', 'yu + tō'], ['kun + on', '湯桶読み']],
          [['手帳', 'pocket notebook'], ['て + ちょう', 'te + chō'], ['kun + on', '湯桶読み']]] } },
      { at: ['# Special readings', '今日 (きょう) · 大人 (おとな) · 明日 (あした)'], head: ['特別な読み方', 'とくべつなよみかた', 'tokubetsu na yomikata', 'special readings'],
        say: 'A few words are read <b>as a whole</b>, not kanji by kanji (熟字訓). Learn them as words.',
        v: 'cards', d: { items: [
          { h: 'today', t: 'amber', big: '今日', s: ['きょう', '', 'kyō', 'not いまひ'] },
          { h: 'adult', t: 'amber', big: '大人', s: ['おとな', '', 'otona', 'not だいじん'] },
          { h: 'tomorrow', t: 'amber', big: '明日', s: ['あした', '', 'ashita', 'also あす, みょうにち'] }],
          note: 'No rule gets you there: these are <b>vocabulary</b>, not kanji puzzles.' } },
      { at: ['Two or more kanji together → usually on', 'Kanji + kana ending (送り仮名) → usually kun', 'A kanji on its own → usually kun'], head: ['読んでみよう', 'よんでみよう', 'yonde miyō', 'your turn'], wait: 5200,
        say: 'Try it: use the three rules to read each word, then check the answer as it drops in.',
        v: 'guess', d: { items: [
          ['大学', 'two kanji → <b>on</b>', 'だいがく', 'university'],
          ['生きる', 'kana ending → <b>kun</b>', 'いきる', 'to live'],
          ['人口', 'two kanji → <b>on</b>', 'じんこう', 'population']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kb-phonetic': {
      facts: [['形声文字 (けいせいもじ)', 'Kanji with a meaning part and a sound part: the biggest group'], ['青 family', '晴 清 精 静 請: all セイ'],
        ['反 family', '坂 板 飯 版 販: ハン (板 often バン)'], ['寺 family', '時 持 ジ · 詩 シ · 待 タイ · 特 トク']],
      pitfalls: ['Trusting the sound part blindly: 待 is タイ, not ジ.', 'Forgetting that sounds voice inside words: 黒板 is こくばん.'],
      uses: ['Guessing how to read an unknown kanji in a compound, then checking it.', 'Learning a whole family of kanji with one shared reading.'],
      interview: [{ q: 'How can you guess the on reading of 銅?', a: 'Its sound part is 同 (ドウ), so guess ドウ. The meaning part 金 says it is a metal: 銅 (どう) is copper.' }]
    },
    'kb-hooks': {
      facts: [['Memory hook', 'A short scene that links the parts to the meaning'], ['Four steps', 'Split · keyword · scene · test the next day'],
        ['Our hooks', '困 boxed-in tree · 鳴 bird’s mouth · 岩 stone on a mountain · 炎 fire on fire'], ['字源 (じげん)', 'The scholarly origin of a kanji, often different from a hook']],
      pitfalls: ['Hooks that only list the parts: add movement, a feeling and yourself.', 'Changing a part’s keyword from kanji to kanji: one part, one keyword.'],
      uses: ['Remembering 10–20 new kanji a week without endless copying.', 'Fixing kanji you keep forgetting with a new, odder scene.'],
      interview: [{ q: 'What makes a memory hook strong?', a: 'It is short, odd and personal: it has movement and a feeling, uses fixed keywords for each part, and is tested the next day.' }]
    },
    'kb-readings': {
      facts: [['音読み (おんよみ)', 'On reading: Chinese-based, katakana in dictionaries'], ['訓読み (くんよみ)', 'Kun reading: native word, hiragana in dictionaries'],
        ['送り仮名 (おくりがな)', 'Kana ending after a kanji: a sign of a kun reading'], ['熟字訓 (じゅくじくん)', 'Words read as a whole: 今日, 大人, 明日']],
      pitfalls: ['Learning long reading lists with no words attached.', 'Applying the rules as laws: 重箱 and 湯桶 words mix readings.'],
      uses: ['Reading new compounds on signs and in emails with a good first guess.', 'Choosing the right reading when typing kanji with an input method.'],
      interview: [{ q: 'How do you usually read a kanji in a two-kanji word?', a: 'With its on reading, as in 火山 (かざん). There are exceptions, such as 重箱読み (on + kun) and 湯桶読み (kun + on).' }]
    }
  });
})();
