/* Japanese Pronunciation & Pitch Accent track: Intermediate lessons (level 'mid'): the four accent
 * patterns, verbs and adjectives, devoiced vowels and the sounds of ん.
 * Uses the stage engine window.TPA from core.js (loaded first). Tokyo-based standard pitch; accent numbers
 * as in common accent dictionaries; H/L patterns and mora counts are computed and checked in code.
 * Every example is original; people and companies are fictional. CSS: core.css (every class starts with tpitchaccen-). */
(function () {
  'use strict';
  var T = window.TPA;
  if (!T) throw new Error('pitch-accent intermediate: core.js must load first');
  var lesson = T.lesson, fail = T.fail, count = T.count, hl = T.hl, mini = T.mini;
  var S = [];
  var shape = function (W) { var p = hl(count(W[1]), W[4]); return p.word.join('') + (W[5] ? p.p : ''); };

  /* ======================= 4. The four patterns ======================= */
  var FP_ROWS = [
    ['桜', 'さくら', 0], ['猫', 'ねこ', 1], ['先生', 'せんせい', 3], ['日本', 'にほん', 2], ['男', 'おとこ', 3], ['花', 'はな', 2]
  ];
  var FP_SHAPE = { '桜': 'LHHH', '猫': 'HLL', '先生': 'LHHLL', '日本': 'LHLL', '男': 'LHHL', '花': 'LHL' };
  FP_ROWS.forEach(function (r) { if (shape([r[0], r[1], '', '', r[2], 'が']) !== FP_SHAPE[r[0]]) fail('pa-four-patterns', 'shape ' + r[0]); });
  S.push(lesson({
    level: 'mid', key: 'm1', id: 'pa-four-patterns', title: 'The Four Accent Patterns', pillar: 'Pitch', file: 'pa-four-patterns.md',
    tag: 'Every word fits one of <b>four patterns</b>, and one number tells you which: the mora after which the pitch falls.',
    moral: 'Learn each word with its accent number, the way you learn its kanji',
    code: [
      '# Four patterns, one number',
      'The number says after which mora the pitch falls',
      '[0] heiban 平板: no fall, particle stays high',
      '[1] atamadaka 頭高: high first mora, then low',
      '[2]+ nakadaka 中高: falls inside the word',
      '[n] odaka 尾高: falls right after the last mora',
      '',
      '# Heiban vs odaka',
      'Alone they sound the same: L H',
      'The particle shows the difference',
      '鼻が [0] stays high · 花が [2] drops',
      '',
      '# Reading the number',
      'Count the morae, then find the fall',
      'Accent dictionaries and apps show the number',
      '',
      '# Takeaway',
      'Learn each word with its number, like its kanji'
    ],
    steps: [
      { at: ['# Four patterns, one number', 'The number says after which mora the pitch falls'], head: ['四つの型', 'よっつのかた', 'yottsu no kata', 'the four patterns'],
        say: 'Tokyo Japanese has <b>four</b> accent patterns. A single number names each one: it is the mora <b>after which the pitch falls</b>.',
        v: 'cards', d: { cols: 4, items: [
          { h: '[0] heiban', t: 'blue', big: mini(3, 0), n: 'No fall: the particle stays high.' },
          { h: '[1] atamadaka', t: 'red', big: mini(3, 1), n: 'High first mora, then low.' },
          { h: '[2] nakadaka', t: 'green', big: mini(3, 2), n: 'Falls inside the word.' },
          { h: '[3] odaka', t: 'purple', big: mini(3, 3), n: 'Falls after the last mora.' }],
          note: 'Shown for a 3-mora word. The last, hollow dot is a particle like が.' } },
      { at: ['[0] heiban 平板: no fall, particle stays high'], head: ['平板型', 'へいばんがた', 'heibangata', 'flat pattern'],
        say: '<b>Heiban</b> [0]: low on the first mora, then high to the end, and the particle stays high too. It is a very common pattern.',
        v: 'pitch', d: { words: [['桜', 'さくら', 'sa-ku-ra', 'cherry blossom', 0, 'が', 'ga'], ['友だち', 'ともだち', 'to-mo-da-chi', 'friend', 0, 'が', 'ga'], ['電話', 'でんわ', 'de-n-wa', 'telephone', 0, 'が', 'ga']],
          note: 'No red line anywhere: heiban words <b>never fall</b>.' } },
      { at: ['[1] atamadaka 頭高: high first mora, then low'], head: ['頭高型', 'あたまだかがた', 'atamadakagata', 'head-high pattern'],
        say: '<b>Atamadaka</b> [1]: the first mora is high and everything after it is low, including the particle.',
        v: 'pitch', d: { words: [['猫', 'ねこ', 'ne-ko', 'cat', 1, 'が', 'ga'], ['命', 'いのち', 'i-no-chi', 'life', 1, 'が', 'ga'], ['京都', 'きょうと', 'kyo-o-to', 'Kyoto', 1, 'が', 'ga']],
          note: 'きょ is one mora, so 京都 falls right after きょ.' } },
      { at: ['[2]+ nakadaka 中高: falls inside the word'], head: ['中高型', 'なかだかがた', 'nakadakagata', 'middle-high pattern'],
        say: '<b>Nakadaka</b>: up after the first mora, then a fall <b>inside</b> the word. 日本 [2] falls after ほ, 先生 [3] after the first せ of せい.',
        v: 'pitch', d: { words: [['日本', 'にほん', 'ni-ho-n', 'Japan', 2, 'が', 'ga'], ['先生', 'せんせい', 'se-n-se-e', 'teacher', 3, 'が', 'ga']],
          note: 'Only words of 3 or more morae can be nakadaka.' } },
      { at: ['[n] odaka 尾高: falls right after the last mora'], head: ['尾高型', 'おだかがた', 'odakagata', 'tail-high pattern'],
        say: '<b>Odaka</b>: the word rises and stays high to its last mora, then the <b>particle</b> drops. The number equals the mora count.',
        v: 'pitch', d: { words: [['花', 'はな', 'ha-na', 'flower', 2, 'が', 'ga'], ['山', 'やま', 'ya-ma', 'mountain', 2, 'が', 'ga'], ['男', 'おとこ', 'o-to-ko', 'man', 3, 'が', 'ga']],
          note: 'The red line falls <b>onto the particle</b>, not inside the word.' } },
      { at: ['# Heiban vs odaka', 'Alone they sound the same: L H', 'The particle shows the difference', '鼻が [0] stays high · 花が [2] drops'], head: ['鼻と花', 'はなとはな', 'hana to hana', 'nose and flower'], wait: 5400,
        say: '鼻 (nose) [0] and 花 (flower) [2] are both low-high alone. Add が: <b>鼻が</b> stays up, <b>花が</b> drops.',
        v: 'pitch', d: { words: [['鼻', 'はな', 'ha-na', 'nose', 0, 'が', 'ga'], ['花', 'はな', 'ha-na', 'flower', 2, 'が', 'ga']],
          note: 'This is why learners should practise <b>word + particle</b>, never the bare word.' } },
      { at: ['# Reading the number', 'Count the morae, then find the fall'], head: ['番号を読む', 'ばんごうをよむ', 'bangō o yomu', 'reading the number'],
        say: 'From the number you can draw any word: count the morae, rise after mora 1 (unless it is [1]), and fall after mora <b>n</b>.',
        v: 'rows', d: { cols: ['word', 'morae', 'number', 'H / L + が', 'pattern'], ct: ['blue', 'gray', 'amber', 'green', 'purple'], w: '1.2fr 0.6fr 0.7fr 1.2fr 1.1fr', on: 2,
          rows: FP_ROWS.map(function (r) {
            var n = count(r[1]);
            return [[r[0], r[1]], String(n), '[' + r[2] + ']', shape([r[0], r[1], '', '', r[2], 'が']).split('').join(' '), r[2] === 0 ? 'heiban' : r[2] === 1 ? 'atamadaka' : r[2] === n ? 'odaka' : 'nakadaka'];
          }) } },
      { at: ['Accent dictionaries and apps show the number', 'Learn each word with its number, like its kanji'], head: ['どこで調べる？', 'どこでしらべる？', 'doko de shiraberu?', 'where to look it up'],
        say: 'Accent dictionaries print the number next to each word, and some online tools draw the pitch line for you. Note it in your word list.',
        v: 'cards', d: { cols: 3, items: [
          { h: 'accent dictionary', t: 'blue', big: '[2]', n: 'Printed after the reading: はな [2]. Some mark the fall with a line or a ＼ instead.' },
          { h: 'online tools', t: 'green', big: mini(4, 0), n: 'Some draw the line over a whole sentence. Check that they follow Tokyo pitch.' },
          { h: 'your word list', t: 'amber', big: '花 はな²', n: 'Write the number with each new word, like its kanji.' }],
          note: 'Some words have two accepted accents; dictionaries list both.' } }
    ]
  }));

  /* ======================= 5. Verbs and adjectives ======================= */
  var VB = [['行く', 'いく', 'i-ku', 'go', 0], ['遊ぶ', 'あそぶ', 'a-so-bu', 'play', 0], ['聞く', 'きく', 'ki-ku', 'listen', 0],
    ['食べる', 'たべる', 'ta-be-ru', 'eat', 2], ['見る', 'みる', 'mi-ru', 'see', 1], ['話す', 'はなす', 'ha-na-su', 'speak', 2]];
  /* ます forms always fall after ま (ません after せ): accent = morae - 1 for ます, - 2 for ました, - 1 for ません */
  var MASU = [['行きます', 'いきます', 'i-ki-ma-su', 'go (polite)', 3], ['食べます', 'たべます', 'ta-be-ma-su', 'eat (polite)', 3], ['書きます', 'かきます', 'ka-ki-ma-su', 'write (polite)', 3]];
  MASU.forEach(function (r) { if (r[1].slice(-2) !== 'ます' || r[4] !== count(r[1]) - 1) fail('pa-verbs-adjectives', 'masu ' + r[0]); });
  var ADJ = [['赤い', 'あかい', 'a-ka-i', 'red', 0], ['白い', 'しろい', 'shi-ro-i', 'white', 2], ['高い', 'たかい', 'ta-ka-i', 'high · expensive', 2]];
  S.push(lesson({
    level: 'mid', key: 'm2', id: 'pa-verbs-adjectives', title: 'Verbs and Adjectives: Flat or Falling', pillar: 'Pitch', file: 'pa-verbs-adjectives.md',
    tag: 'Verbs and い-adjectives come in two kinds: <b>flat</b> or <b>falling</b>. Know which, and their other forms follow.',
    moral: 'Learn one fact per verb: flat or falling. ます always falls on ま',
    code: [
      '# Two kinds of verb',
      'Flat (heiban): 行く 遊ぶ 聞く',
      'Falling (accented): 食べる 見る 話す',
      '',
      '# ます forms fall on ま',
      '行きます i-ki-MA-su: falls after ま',
      'ました falls after ま: 食べました',
      'ません falls after せ: 食べません',
      '',
      '# ない forms keep the kind',
      'Flat stays flat: 行かない',
      'Falling drops before ない: 食べない',
      '',
      '# い-adjectives',
      'Flat: 赤い 甘い 厚い',
      'Falling before い: 白い 高い 暑い',
      '暑い (hot) vs 厚い (thick): same sounds',
      '',
      '# Takeaway',
      'Learn one fact per verb: flat or falling'
    ],
    steps: [
      { at: ['# Two kinds of verb', 'Flat (heiban): 行く 遊ぶ 聞く'], head: ['平板の動詞', 'へいばんのどうし', 'heiban no dōshi', 'flat verbs'],
        say: 'Many verbs are <b>flat</b>: they rise after the first mora and never fall. 行く, 遊ぶ and 聞く are flat.',
        v: 'pitch', d: { words: VB.slice(0, 3), note: 'A flat verb keeps a following よ or ね high as well.' } },
      { at: ['Falling (accented): 食べる 見る 話す'], head: ['起伏の動詞', 'きふくのどうし', 'kifuku no dōshi', 'falling verbs'],
        say: 'The others <b>fall</b>. In the dictionary form they usually fall after the <b>second-to-last</b> mora: たべ｜る, はな｜す, and 見る falls after み.',
        v: 'pitch', d: { words: VB.slice(3), note: 'For 2-mora falling verbs like 見る, the fall is after mora 1.' } },
      { at: ['# ます forms fall on ま', '行きます i-ki-MA-su: falls after ま'], head: ['ます形', 'ますけい', 'masu-kei', 'the ます form'],
        say: 'Good news: every <b>ます</b> form falls right after <b>ま</b>, flat verb or not. 行きます, 食べます, 書きます all sound alike at the end.',
        v: 'pitch', d: { words: MASU, note: 'The polite ending sets the pitch, so the verb’s own kind does not matter here.' } },
      { at: ['ました falls after ま: 食べました', 'ません falls after せ: 食べません'], head: ['ました・ません', 'ました・ません', 'mashita · masen', 'past and negative'],
        say: 'The past <b>ました</b> still falls after ま; the negative <b>ません</b> falls after せ.',
        v: 'pitch', d: { words: [['食べました', 'たべました', 'ta-be-ma-shi-ta', 'ate', 3], ['食べません', 'たべません', 'ta-be-ma-se-n', 'do not eat', 4]],
          note: 'In ました the し is often whispered (next lesson).' } },
      { at: ['# ない forms keep the kind', 'Flat stays flat: 行かない', 'Falling drops before ない: 食べない'], head: ['ない形', 'ないけい', 'nai-kei', 'the ない form'],
        say: 'The <b>ない</b> form keeps the verb’s kind: flat 行かない stays flat, while 食べない and 見ない fall <b>just before ない</b>.',
        v: 'pitch', d: { words: [['行かない', 'いかない', 'i-ka-na-i', 'do not go', 0], ['食べない', 'たべない', 'ta-be-na-i', 'do not eat', 2], ['見ない', 'みない', 'mi-na-i', 'do not see', 1]],
          note: 'One fact per verb, flat or falling, predicts its other forms.' } },
      { at: ['# い-adjectives', 'Flat: 赤い 甘い 厚い', 'Falling before い: 白い 高い 暑い'], head: ['い形容詞', 'いけいようし', 'i-keiyōshi', 'い-adjectives'],
        say: 'い-adjectives work the same way. Flat ones (赤い) stay high; falling ones (白い, 高い) drop <b>before the final い</b>.',
        v: 'pitch', d: { words: ADJ, note: 'For a 3-mora adjective, “falls before い” is accent <b>[2]</b>.' } },
      { at: ['暑い (hot) vs 厚い (thick): same sounds'], head: ['暑いと厚い', 'あついとあつい', 'atsui to atsui', 'hot and thick'],
        say: 'A minimal pair: <b>暑い</b> (hot weather) falls before い, <b>厚い</b> (thick) is flat. Context almost always tells them apart.',
        v: 'pitch', d: { words: [['暑い', 'あつい', 'a-tsu-i', 'hot (weather)', 2], ['厚い', 'あつい', 'a-tsu-i', 'thick', 0]],
          note: '今日は暑いですね。 Here only “hot” makes sense, so a slip is easy to forgive.' } },
      { at: ['Learn one fact per verb: flat or falling'], head: ['まとめ', 'まとめ', 'matome', 'summary'],
        say: 'Summary: learn whether each verb or adjective is <b>flat</b> or <b>falling</b>; ます forms always fall on ま.',
        v: 'rows', d: { cols: ['word', 'kind', 'dictionary', 'ます form'], ct: ['blue', 'amber', 'green', 'purple'], w: '1fr 0.9fr 1.1fr 1.2fr',
          rows: VB.map(function (r) {
            return [[r[0], r[1]], r[4] === 0 ? 'flat' : 'falling', shape(r).split('').join(' '), 'falls after ま'];
          }) } }
    ]
  }));

  /* ======================= 6. Devoicing and ん ======================= */
  var VOICELESS = 'k s sh t ch ts h f p'.split(' ');
  if (VOICELESS.length !== 9) fail('pa-devoicing', 'voiceless list');
  var NN = [['さんぽ', 'walk', 'sampo', 'm', 'lips close'], ['しんぶん', 'newspaper', 'shimbun', 'm', 'lips close'],
    ['あんない', 'guidance', 'annai', 'n', 'tongue tip'], ['ぎんこう', 'bank', 'ginkō', 'ng', 'back of tongue'], ['ほん', 'book', 'hon', 'N', 'soft, open']];
  S.push(lesson({
    level: 'mid', key: 'm3', id: 'pa-devoicing', title: 'Whispered Vowels and the Sounds of ん', pillar: 'Sounds', file: 'pa-devoicing.md',
    tag: 'In everyday Tokyo speech some <b>i</b> and <b>u</b> sounds are whispered, and <b>ん</b> changes shape with the next sound. The beat stays.',
    moral: 'Whisper the vowel, keep the beat; let ん follow the next sound',
    code: [
      '# Devoicing · 無声化',
      'i and u go quiet between voiceless consonants',
      'Voiceless consonants: k s sh t ch ts h f p',
      'すき su-ki: the u is whispered',
      'ひと hi-to: the i is whispered',
      '',
      '# At the end of です and ます',
      'です → des · ます → mas',
      'The beat stays: still two morae',
      '',
      '# ん changes with the next sound',
      'Before p b m → m: さんぽ · しんぶん',
      'Before t d n → n: あんない',
      'Before k g → ng: ぎんこう',
      'At the end → a soft nasal: ほん',
      '',
      '# Takeaway',
      'Whisper the vowel, keep the beat'
    ],
    steps: [
      { at: ['# Devoicing · 無声化', 'i and u go quiet between voiceless consonants', 'すき su-ki: the u is whispered'], head: ['無声化', 'むせいか', 'museika', 'devoicing'],
        say: 'Say 好き: most Tokyo speakers say “s’ki”. The <b>u</b> is whispered, but its beat is still there: two boxes.',
        v: 'beats', d: { rows: [
          { k: 'すき', jp: '好き', ro: 'su-ki', en: 'like', t: 'blue', dv: [0] },
          { k: 'すし', jp: '寿司', ro: 'su-shi', en: 'sushi', t: 'blue', dv: [0] },
          { k: 'すぐ', ro: 'su-gu', en: 'right away', t: 'green' }],
          note: 'すぐ keeps a full u: the g after it is <b>voiced</b>.' } },
      { at: ['Voiceless consonants: k s sh t ch ts h f p'], head: ['無声子音', 'むせいしいん', 'musei shiin', 'voiceless consonants'],
        say: 'The rule: <b>i</b> or <b>u</b> between two <b>voiceless</b> consonants (k s sh t ch ts h f p) tends to be whispered.',
        v: 'rows', d: { cols: ['', 'consonants', 'touch your throat'], ct: ['gray', 'blue', 'green'], w: '0.9fr 1.6fr 1.5fr', rows: [
          [['voiceless', '無声'], VOICELESS.join(' '), ['no buzz', 'i / u can be whispered']],
          [['voiced', '有声'], 'g z j d b m n r w y', ['buzz', 'i / u stay clear']]],
          note: 'Put a finger on your throat: “sss” has no buzz, “zzz” does.' } },
      { at: ['ひと hi-to: the i is whispered'], head: ['もっと例', 'もっとれい', 'motto rei', 'more examples'],
        say: 'More words with a whispered vowel: <b>ひと</b> (person), <b>した</b> (below), <b>つくえ</b> (desk), <b>ちかてつ</b> (subway).',
        v: 'beats', d: { rows: [
          { k: 'ひと', jp: '人', ro: 'hi-to', en: 'person', t: 'blue', dv: [0] },
          { k: 'した', jp: '下', ro: 'shi-ta', en: 'below', t: 'blue', dv: [0] },
          { k: 'つくえ', jp: '机', ro: 'tsu-ku-e', en: 'desk', t: 'green', dv: [0] },
          { k: 'ちかてつ', jp: '地下鉄', ro: 'chi-ka-te-tsu', en: 'subway', t: 'purple', dv: [0] }],
          note: 'Dashed box = whispered, but still one full beat.' } },
      { at: ['# At the end of です and ます', 'です → des · ます → mas'], head: ['です・ます', 'です・ます', 'desu · masu', 'the polite endings'],
        say: 'The final <b>u</b> of です and ます is usually whispered: “des”, “mas”. A loud, full “de-su” sounds stiff.',
        v: 'beats', d: { rows: [
          { k: 'です', ro: 'de-su', en: 'is (polite)', t: 'blue', dv: [1] },
          { k: 'わかります', ro: 'wa-ka-ri-ma-su', en: 'I understand', t: 'green', dv: [4] },
          { k: 'ました', ro: 'ma-shi-ta', en: 'did (polite past)', t: 'purple', dv: [1] }] } },
      { at: ['The beat stays: still two morae'], head: ['拍は残る', 'はくはのこる', 'haku wa nokoru', 'the beat stays'],
        say: 'Whispering is not deleting. です is still <b>two beats</b>: the second one is just quiet breath.',
        v: 'cards', d: { cols: 3, items: [
          { h: '✗ too full', t: 'red', s: ['で・す', '', 'de-SU', 'a loud final u'] },
          { h: '✓ natural', t: 'green', s: ['で・(す)', '', 'de-s(u)', 'whispered, same length'] },
          { h: '✗ too short', t: 'red', s: ['で', '', 'de', 'the beat is lost'] }],
          note: 'Kansai and some other regions whisper less: both are correct Japanese.' } },
      { at: ['# ん changes with the next sound', 'Before p b m → m: さんぽ · しんぶん'], head: ['「ん」の発音', 'んのはつおん', 'n no hatsuon', 'how ん sounds'],
        say: '<b>ん</b> takes the mouth shape of the next sound. Before p, b or m your lips close, so さんぽ is said “sampo”.',
        v: 'rows', d: { cols: ['word', 'sounds like', 'ん becomes', 'mouth'], ct: ['blue', 'gray', 'amber', 'green'], w: '1.3fr 1fr 0.8fr 1.2fr', on: 0,
          rows: NN.slice(0, 2).map(function (r) { return [[r[0], r[1]], r[2], r[3], r[4]]; }) } },
      { at: ['Before t d n → n: あんない', 'Before k g → ng: ぎんこう', 'At the end → a soft nasal: ほん'], head: ['「ん」の五つの顔', 'んのいつつのかお', 'n no itsutsu no kao', 'the faces of ん'],
        say: 'Before t, d, n it is an “n”; before k, g it is “ng” as in sing; at the end of a word it is a soft nasal with the mouth open.',
        v: 'rows', d: { cols: ['word', 'sounds like', 'ん becomes', 'mouth'], ct: ['blue', 'gray', 'amber', 'green'], w: '1.3fr 1fr 0.8fr 1.2fr', on: 3,
          rows: NN.map(function (r) { return [[r[0], r[1]], r[2], r[3], r[4]]; }),
          note: 'You never need to think about it: just let ん glide into the next sound.' } },
      { at: ['Whisper the vowel, keep the beat'], head: ['まとめ', 'まとめ', 'matome', 'summary'],
        say: 'Put it together: 新聞です. ん closes to “m”, the last u is whispered, and all <b>six beats</b> keep their length.',
        v: 'beats', d: { rows: [
          { k: 'しんぶんです', jp: '新聞です', ro: 'shi-m-bu-n-de-su', en: 'it is a newspaper', t: 'green', dv: [5] }],
          note: 'しんぶんです = 6 morae: し・ん・ぶ・ん・で・(す).' } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pa-four-patterns': {
      facts: [['平板 heiban [0]', 'Low first mora, then high; the particle stays high'], ['頭高 atamadaka [1]', 'High first mora, then low'],
        ['中高 nakadaka', 'Falls inside the word (3+ morae)'], ['尾高 odaka [n]', 'High to the end, the particle drops']],
      pitfalls: ['Treating heiban as “no accent, so anything goes”: it has a clear low-high start.', 'Checking only the bare word, so odaka and heiban look the same.', 'Mixing up the number with the high mora: [2] means the fall comes after mora 2.'],
      uses: ['Reading accent marks in dictionaries and learner apps.', 'Keeping a word list with accent numbers for new vocabulary.', 'Explaining to a learner why 花が and 鼻が sound different.'],
      interview: [{ q: 'What does the accent number [3] mean for a 4-mora word?', a: 'The pitch rises after mora 1, stays high to mora 3 and falls after it: L H H L (nakadaka), as in せんせい.' }]
    },
    'pa-verbs-adjectives': {
      facts: [['Flat verb', 'Never falls: 行く, 遊ぶ, 聞く'], ['Falling verb', 'Has a fall: 食べる [2], 見る [1], 話す [2]'],
        ['ます form', 'Always falls after ま (ません after せ)'], ['い-adjective', 'Flat (赤い) or falls before い (白い, 高い)']],
      pitfalls: ['Making a flat verb fall in the dictionary form: いく said as I-ku.', 'Forgetting the ま fall and saying ます forms flat.', 'Over-worrying about adjective forms like 高かった, where speakers vary: check a dictionary.'],
      uses: ['Polite speech at work is full of ます forms, so one rule covers most verbs.', 'Telling 暑い and 厚い apart in product or weather talk.', 'Building flashcards with a “flat / falling” tag per verb.'],
      interview: [{ q: 'Where does 食べます fall, and why is that easy?', a: 'After ま: たべま＼す. Every ます form falls after ま, whatever the verb.' }]
    },
    'pa-devoicing': {
      facts: [['無声化 museika', 'i or u whispered between voiceless consonants'], ['Voiceless', 'k s sh t ch ts h f p'],
        ['です・ます', 'The final u is usually whispered: des, mas'], ['ん', 'm before p b m · n before t d n · ng before k g']],
      pitfalls: ['Deleting the whispered mora completely, so the rhythm breaks.', 'Pronouncing a full, loud u in です at every sentence end.', 'Thinking whispering is required: many regions whisper less, and both are fine.'],
      uses: ['Sounding relaxed and natural in polite speech.', 'Hearing です and ます in fast speech even when the u is silent.', 'Reading station and street names like 新橋 (shimbashi) naturally.'],
      interview: [{ q: 'Why is the u in すき whispered but not the u in すぐ?', a: 'In すき the u sits between s and k, both voiceless. In すぐ it is followed by g, which is voiced, so it stays clear.' }]
    }
  });
})();
