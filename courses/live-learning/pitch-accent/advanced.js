/* Japanese Pronunciation & Pitch Accent track: Advanced lessons (level 'adv'): sentence intonation,
 * accent phrases and downstep, and the rhythm of loanwords.
 * Uses the stage engine window.TPA from core.js (loaded first). Tokyo-based standard pitch; mora counts
 * and H/L levels are computed and checked in code. Every example is original. CSS: core.css + advanced.css. */
(function () {
  'use strict';
  var T = window.TPA;
  if (!T) throw new Error('pitch-accent advanced: core.js must load first');
  var lesson = T.lesson, fail = T.fail, count = T.count, mini = T.mini;
  var S = [];

  /* ======================= 7. Intonation ======================= */
  S.push(lesson({
    level: 'adv', key: 'a1', id: 'pa-intonation', title: 'Intonation: Questions, Answers and Feelings', pillar: 'Sentences', file: 'pa-intonation.md',
    tag: 'Word accent stays fixed; <b>intonation</b> is added at the end of the sentence to ask, confirm or react.',
    moral: 'Keep the word accent, then add the rise or fall at the very end',
    code: [
      '# Two layers',
      'Word accent: fixed for each word',
      'Intonation: the tune at the end of the sentence',
      '',
      '# Questions rise at the end',
      'Casual: 行く？ the last mora rises',
      'Polite: 行きますか？ the か rises',
      'The word fall stays: 雨ですか？',
      '',
      '# Statements stay level or fall',
      '行きます。 no rise at the end',
      '',
      '# そうですか two ways',
      'Falling: I see (accepting)',
      'Rising: Really? (surprised)',
      '',
      '# Takeaway',
      'Keep the word accent, add the rise or fall at the end'
    ],
    steps: [
      { at: ['# Two layers', 'Word accent: fixed for each word', 'Intonation: the tune at the end of the sentence'], head: ['アクセントとイントネーション', '', 'akusento to intonēshon', 'accent and intonation'],
        say: 'Two layers sit on top of each other: the <b>word accent</b>, fixed in the dictionary, and the <b>intonation</b>, a tune you add at the end.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'word accent', t: 'blue', big: mini(2, 1), n: 'Belongs to the word. 雨 always falls after あ.' },
          { h: 'intonation', t: 'green', big: '↗ ↘', n: 'Belongs to the sentence: asking, confirming, reacting.' }],
          note: 'Intonation changes the <b>end</b>; it does not rewrite the word.' } },
      { at: ['# Questions rise at the end', 'Casual: 行く？ the last mora rises'], head: ['質問は上がる', 'しつもんはあがる', 'shitsumon wa agaru', 'questions rise'],
        say: 'A casual yes/no question is just the plain form with a <b>rise</b> on the last mora. No か needed.',
        v: 'line', d: { ph: [{ k: 'いく', ro: 'i-ku', n: 2, a: 0 }], end: 'rise', s: ['行く？', 'いく？', 'iku?', 'Are you going?'], t: 'green',
          note: 'The green arrow is the question rise.' } },
      { at: ['Polite: 行きますか？ the か rises'], head: ['「か」で上がる', 'かであがる', 'ka de agaru', 'rising on か'],
        say: 'In polite speech, 行きます falls after ま as usual, then the question particle <b>か</b> rises.',
        v: 'line', d: { ph: [{ k: 'いきますか', ro: 'i-ki-ma-su-ka', n: 4, a: 3 }], end: 'rise', s: ['行きますか。', 'いきますか。', 'ikimasu ka.', 'Will you go?'], t: 'green',
          note: 'Red = the word’s own fall. Green = the question.' } },
      { at: ['The word fall stays: 雨ですか？'], head: ['雨ですか・飴ですか', 'あめですか・あめですか', 'ame desu ka · ame desu ka', 'rain? · candy?'],
        say: 'The rise does not erase the accent. <b>雨</b>ですか still falls after あ before rising; <b>飴</b>ですか stays high, then rises.',
        v: 'line', d: { ph: [{ k: 'あめですか', ro: 'a-me-de-su-ka', n: 2, a: 1 }, { k: 'あめですか', ro: 'a-me-de-su-ka', n: 2, a: 0 }], end: 'rise',
          note: 'Left: 雨ですか (rain?). Right: 飴ですか (candy?). Both end with the same rise.' } },
      { at: ['# Statements stay level or fall', '行きます。 no rise at the end'], head: ['平叙文', 'へいじょぶん', 'heijobun', 'statements'],
        say: 'A statement has <b>no final rise</b>. The voice settles down at the end, and listeners hear “this is information”.',
        v: 'line', d: { ph: [{ k: 'いきます', ro: 'i-ki-ma-su', n: 4, a: 3 }], end: 'fall', s: ['行きます。', 'いきます。', 'ikimasu.', 'I will go.'], t: 'purple',
          note: 'Rising here by habit can sound unsure, as if you were asking.' } },
      { at: ['# そうですか two ways', 'Falling: I see (accepting)'], head: ['そうですか↘', 'そうですか', 'sō desu ka', 'I see'],
        say: 'そうですか with a <b>falling</b> end means “I see”: you accept the information. It is not a question at all.',
        v: 'line', d: { ph: [{ k: 'そうですか', ro: 'so-o-de-su-ka', n: 2, a: 1 }], end: 'fall', s: ['そうですか。', '', 'sō desu ka.', 'I see.'], t: 'purple' } },
      { at: ['Rising: Really? (surprised)'], head: ['そうですか↗', 'そうですか', 'sō desu ka', 'Really?'],
        say: 'The same words with a <b>rising</b> end mean “Really?”: surprise, or a request to confirm.',
        v: 'line', d: { ph: [{ k: 'そうですか', ro: 'so-o-de-su-ka', n: 2, a: 1 }], end: 'rise', s: ['そうですか？', '', 'sō desu ka?', 'Really?'], t: 'green',
          note: 'Same words, same accent, opposite meaning: only the end differs.' } },
      { at: ['Keep the word accent, add the rise or fall at the end'], head: ['会議で', 'かいぎで', 'kaigi de', 'in a meeting'],
        say: 'In a meeting, a flat “I see” after a colleague’s update sounds calm. A sharp rise sounds like you doubt them.',
        v: 'rows', d: { cols: ['you say', 'end', 'heard as'], ct: ['blue', 'amber', 'green'], w: '1.3fr 0.6fr 1.6fr', rows: [
          [['そうですか', 'sō desu ka'], '↘', ['I see, thanks', 'accepting']],
          [['そうですか', 'sō desu ka'], '↗', ['Really? Are you sure?', 'surprise or doubt']],
          [['行きます', 'ikimasu'], '↘', ['I will go', 'a decision']],
          [['行きますか', 'ikimasu ka'], '↗', ['Will you go?', 'a question']]] } }
    ]
  }));

  /* ======================= 8. Accent phrases and downstep ======================= */
  /* phrase data, reused by the checks: 青い [2] · 屋根 [1] · 家 [2] ; 赤い [0] · 車 [0] · 窓 [1] */
  var BLUE = [{ k: 'あおい', ro: 'a-o-i', n: 3, a: 2 }, { k: 'やねの', ro: 'ya-ne-no', n: 2, a: 1 }, { k: 'いえ', ro: 'i-e', n: 2, a: 2 }];
  var RED = [{ k: 'あかい', ro: 'a-ka-i', n: 3, a: 0 }, { k: 'くるまの', ro: 'ku-ru-ma-no', n: 3, a: 0, c: 1 }, { k: 'まど', ro: 'ma-do', n: 2, a: 1, c: 1 }];
  if (BLUE.concat(RED).some(function (q) { return count(q.k) < q.n; })) fail('pa-downstep', 'phrase data');
  var withFocus = BLUE.map(function (q, i) { var o = {}; for (var k in q) o[k] = q[k]; if (i === 2) o.f = 1; return o; });
  S.push(lesson({
    level: 'adv', key: 'a2', id: 'pa-downstep', title: 'Accent Phrases and Downstep', pillar: 'Sentences', file: 'pa-downstep.md',
    tag: 'Speech comes in <b>accent phrases</b>, each with one rise. After a fall, the next phrase starts <b>lower</b>: that is downstep.',
    moral: 'One rise per phrase; each fall lowers the ceiling for what follows',
    code: [
      '# Accent phrase',
      'A word plus its particles: one rise, at most one fall',
      'Flat words can join into one long phrase',
      '',
      '# Downstep · ダウンステップ',
      'After a phrase with a fall, the next high is lower',
      '青い屋根の家: three steps down',
      '赤い車の窓: flat words stay high',
      '',
      '# Focus resets the ceiling',
      'The word you stress for meaning starts high again',
      '',
      '# Why it matters',
      'Pitch shows where words begin and end',
      'Flat, one-level speech sounds robotic',
      '',
      '# Takeaway',
      'One rise per phrase; each fall lowers the next'
    ],
    steps: [
      { at: ['# Accent phrase', 'A word plus its particles: one rise, at most one fall'], head: ['アクセント句', 'アクセントく', 'akusento ku', 'the accent phrase'],
        say: 'Japanese is spoken in <b>accent phrases</b>: a word plus the particles after it. Each phrase rises once and falls at most once.',
        v: 'line', d: { ph: [BLUE[0]], s: ['青い', 'あおい', 'aoi', 'blue'],
          note: 'あお＼い: rise after あ, fall after お. One phrase, one shape.' } },
      { at: ['Flat words can join into one long phrase'], head: ['平板はつながる', 'へいばんはつながる', 'heiban wa tsunagaru', 'flat words join'],
        say: 'Flat words do not fall, so a string of them can run together as <b>one long phrase</b> that stays high.',
        v: 'line', d: { ph: [{ k: 'わたしのなまえは', ro: 'wa-ta-shi-no-na-ma-e-wa', n: 8, a: 0 }], s: ['私の名前は', 'わたしのなまえは', 'watashi no namae wa', 'my name is'],
          note: '私 [0] and 名前 [0]: one rise at the start, then level to the end.' } },
      { at: ['# Downstep · ダウンステップ', 'After a phrase with a fall, the next high is lower'], head: ['ダウンステップ', '', 'daunsuteppu', 'downstep'],
        say: 'After a phrase with a fall, the next phrase cannot climb back to the old height. Its high is <b>a step lower</b>.',
        v: 'line', d: { ph: BLUE.slice(0, 2), note: 'The dashed line is the first ceiling. やねの peaks below it.' } },
      { at: ['青い屋根の家: three steps down'], head: ['青い屋根の家', 'あおいやねのいえ', 'aoi yane no ie', 'a house with a blue roof'], wait: 5400,
        say: 'Three accented words, three steps: 青い, 屋根の, 家. Each high is lower than the one before, like walking <b>down stairs</b>.',
        v: 'line', d: { ph: BLUE, s: ['青い屋根の家', 'あおいやねのいえ', 'aoi yane no ie', 'a house with a blue roof'] } },
      { at: ['赤い車の窓: flat words stay high'], head: ['赤い車の窓', 'あかいくるまのまど', 'akai kuruma no mado', 'the window of the red car'], wait: 5400,
        say: 'Compare flat words: 赤い [0] and 車 [0] never fall, so nothing pushes the ceiling down until 窓 falls at the end.',
        v: 'line', d: { ph: RED, s: ['赤い車の窓', 'あかいくるまのまど', 'akai kuruma no mado', 'the window of the red car'], t: 'green',
          note: 'Same grammar, different melody: the accents decide the stairs.' } },
      { at: ['# Focus resets the ceiling', 'The word you stress for meaning starts high again'], head: ['フォーカス', '', 'fōkasu', 'focus'],
        say: 'If you want to stress a word (“the <b>house</b>, not the shed”), it jumps back up. Focus <b>resets</b> the ceiling.',
        v: 'line', d: { ph: withFocus, s: ['青い屋根の家です。', 'あおいやねのいえです。', 'aoi yane no ie desu.', 'It is the house with the blue roof.'], t: 'amber',
          note: 'The amber phrase carries the focus, so it starts high again.' } },
      { at: ['# Why it matters', 'Pitch shows where words begin and end'], head: ['なぜ大事？', 'なぜだいじ？', 'naze daiji?', 'why it matters'],
        say: 'Listeners use the rises to find where each phrase <b>begins</b>. Chunk your sentence into phrases and the meaning gets easier to follow.',
        v: 'cards', d: { cols: 2, items: [
          { h: 'one rise per phrase', t: 'green', s: ['あおい｜やねの｜いえ', '', 'aoi | yane no | ie', 'three phrases, three starts'] },
          { h: 'no phrase edges', t: 'red', s: ['あおいやねのいえ', '', 'aoiyanenoie', 'one level line: hard to parse'] }],
          note: 'Phrases are the units to practise, not single words or whole sentences.' } },
      { at: ['Flat, one-level speech sounds robotic', 'One rise per phrase; each fall lowers the next'], head: ['まとめ', 'まとめ', 'matome', 'summary'],
        say: 'Summary: speak in phrases, rise once in each, and let every fall <b>lower</b> what comes next, unless you want focus.',
        v: 'rows', d: { cols: ['rule', 'what you hear'], ct: ['blue', 'green'], w: '1fr 1.4fr', rows: [
          [['accent phrase', 'word + particles'], ['one rise, at most one fall', 'の, は, が belong to the word before']],
          [['flat words join', 'heiban'], ['one long level line', '私の名前は']],
          [['downstep', 'after a fall'], ['the next high is lower', '青い屋根の家']],
          [['focus', 'meaning stress'], ['the ceiling resets', 'the key word jumps up']]] } }
    ]
  }));

  /* ======================= 9. Loanword rhythm ======================= */
  /* [English, syllables, katakana, romaji by mora] — morae are counted from the katakana */
  var LW = [['strike', 1, 'ストライク', 'su-to-ra-i-ku'], ['bed', 1, 'ベッド', 'be-d-do'], ['cheese', 1, 'チーズ', 'chi-i-zu'],
    ['computer', 3, 'コンピューター', 'ko-n-pyu-u-ta-a'], ['McDonald’s', 3, 'マクドナルド', 'ma-ku-do-na-ru-do']];
  var LW_M = { strike: 5, bed: 3, cheese: 3, computer: 6, 'McDonald’s': 6 };
  LW.forEach(function (r) { if (count(r[2]) !== LW_M[r[0]] || r[3].split('-').length !== LW_M[r[0]]) fail('pa-loanwords', 'mora data ' + r[0]); });
  S.push(lesson({
    level: 'adv', key: 'a3', id: 'pa-loanwords', title: 'Loanwords: English Words, Japanese Rhythm', pillar: 'Rhythm', file: 'pa-loanwords.md',
    tag: 'Katakana loanwords follow <b>Japanese rhythm</b>: extra vowels, small っ and long vowels turn one English syllable into several morae.',
    moral: 'Say katakana words in even morae, not with English stress',
    code: [
      '# Same word, new rhythm',
      'Loanwords are counted in morae, like any Japanese word',
      '',
      '# Extra vowels',
      'Most lone consonants get u: strike → su-to-ra-i-ku',
      't and d get o: bed → be-d-do',
      '',
      '# Small ッ before a final stop',
      'bed → ベッド · bag → バッグ · cup → カップ',
      '',
      '# Long vowels',
      'cheese → チーズ · -er → ー: computer → コンピューター',
      '',
      '# Count them',
      'One English syllable can become 3 to 5 morae',
      '',
      '# Takeaway',
      'Say katakana in even morae, not with English stress'
    ],
    steps: [
      { at: ['# Same word, new rhythm', 'Loanwords are counted in morae, like any Japanese word'], head: ['外来語', 'がいらいご', 'gairaigo', 'loanwords'],
        say: '“Strike” is one English syllable. In Japanese, ストライク is <b>five</b> even beats. Say it the English way and many listeners miss it.',
        v: 'beats', d: { rows: [{ k: 'ストライク', ro: 'su-to-ra-i-ku', en: 'strike', t: 'blue', lbl: '1' }],
          note: 'The small label is the English syllable count; the right number is the morae.' } },
      { at: ['# Extra vowels', 'Most lone consonants get u: strike → su-to-ra-i-ku'], head: ['母音を足す', 'ぼいんをたす', 'boin o tasu', 'adding vowels'],
        say: 'Japanese syllables end in a vowel or ん, so a lone consonant gets a vowel added, most often <b>u</b>: s → ス, k → ク.',
        v: 'beats', d: { rows: [
          { k: 'ストライク', ro: 'su-to-ra-i-ku', en: 'strike', t: 'blue', lbl: '1' },
          { k: 'クリスマス', ro: 'ku-ri-su-ma-su', en: 'Christmas', t: 'green', lbl: '2' }],
          note: 'The u after s and k is often whispered, but the beat stays.' } },
      { at: ['t and d get o: bed → be-d-do'], head: ['t・d には o', 't・d にはお', 't · d ni wa o', 't and d take o'],
        say: 'After <b>t</b> and <b>d</b> the added vowel is <b>o</b> (ト, ド), because tu and du would change the consonant.',
        v: 'beats', d: { rows: [
          { k: 'ベッド', ro: 'be-d-do', en: 'bed', t: 'blue', lbl: '1' },
          { k: 'ホテル', ro: 'ho-te-ru', en: 'hotel', t: 'green', lbl: '2' },
          { k: 'マクドナルド', ro: 'ma-ku-do-na-ru-do', en: 'McDonald’s', t: 'purple', lbl: '3' }] } },
      { at: ['# Small ッ before a final stop', 'bed → ベッド · bag → バッグ · cup → カップ'], head: ['小さい「ッ」', 'ちいさいッ', 'chiisai tsu', 'the small ッ'],
        say: 'A short vowel before a final p, t, k, b, d or g often gets a <b>ッ</b>: the silent beat keeps the vowel short and the stop crisp.',
        v: 'beats', d: { rows: [
          { k: 'バッグ', ro: 'ba-g-gu', en: 'bag', t: 'blue', lbl: '1' },
          { k: 'カップ', ro: 'ka-p-pu', en: 'cup', t: 'green', lbl: '1' },
          { k: 'ネット', ro: 'ne-t-to', en: 'net · internet', t: 'purple', lbl: '1' }],
          note: 'Not every word does it: “bus” is バス. Check new words in a dictionary.' } },
      { at: ['# Long vowels', 'cheese → チーズ · -er → ー: computer → コンピューター'], head: ['長音「ー」', 'ちょうおん', 'chōon', 'the long mark'],
        say: 'English long vowels become <b>ー</b>, and a final “-er” is usually ー too: コンピューター. In IT, some writers drop that last ー: コンピュータ.',
        v: 'beats', d: { rows: [
          { k: 'チーズ', ro: 'chi-i-zu', en: 'cheese', t: 'blue', lbl: '1' },
          { k: 'コンピューター', ro: 'ko-n-pyu-u-ta-a', en: 'computer', t: 'green', lbl: '3' },
          { k: 'サーバー', ro: 'sa-a-ba-a', en: 'server', t: 'purple', lbl: '2' }],
          note: 'Both spellings appear in documents; follow your company or client style guide.' } },
      { at: ['# Count them', 'One English syllable can become 3 to 5 morae'], head: ['数えてみよう', 'かぞえてみよう', 'kazoete miyō', 'let’s count'],
        say: 'Count side by side: English syllables on the left, Japanese morae on the right. The ratio is often <b>two to five</b> times.',
        v: 'rows', d: { cols: ['English', 'syllables', 'katakana', 'morae'], ct: ['gray', 'gray', 'blue', 'green'], w: '1.2fr 0.8fr 1.6fr 0.7fr', on: 0,
          rows: LW.map(function (r) { return [r[0], String(r[1]), [r[2], r[3]], String(count(r[2]))]; }) } },
      { at: ['Say katakana in even morae, not with English stress'], head: ['英語読みに注意', 'えいごよみにちゅうい', 'eigoyomi ni chūi', 'watch the English habit'],
        say: 'At work, say product and tool names the <b>Japanese</b> way when you speak Japanese. English stress inside a Japanese sentence is hard to catch.',
        v: 'cards', d: { cols: 2, items: [
          { h: '✗ English rhythm', t: 'red', s: ['“com-PU-ter”', '', 'one loud syllable', 'listeners wait for a word they know'] },
          { h: '✓ Japanese rhythm', t: 'green', s: ['コ・ン・ピュ・ー・タ・ー', '', 'ko-n-pyu-u-ta-a', 'six even beats'] }],
          note: 'In an English meeting, English pronunciation is fine. Match the language you are speaking.' } },
      { at: ['Loanwords are counted in morae, like any Japanese word'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'],
        say: 'Your turn: clap each word, one clap per box. The fictional tool name <b>クラウドボックス</b> has eight beats.',
        v: 'beats', d: { rows: [
          { k: 'クラウド', ro: 'ku-ra-u-do', en: 'cloud', t: 'blue', lbl: '1' },
          { k: 'クラウドボックス', ro: 'ku-ra-u-do-bo-k-ku-su', en: 'Cloud Box (fictional product)', t: 'green', lbl: '2' }],
          note: 'クラウド = 4, ボックス = 4: 8 morae in all. Count the boxes, not the letters.' } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pa-intonation': {
      facts: [['Word accent', 'Fixed per word: where the pitch falls'], ['Intonation', 'The tune added at the end of a phrase or sentence'],
        ['Question rise', 'The last mora (or か) goes up'], ['そうですか↘ / ↗', 'I see (accepting) / Really? (surprised)']],
      pitfalls: ['Letting a question rise erase the word accent: 雨ですか still falls after あ.', 'Rising at the end of statements by habit, which sounds unsure.', 'Saying そうですか with a sharp rise to a manager’s update, which can sound like doubt.'],
      uses: ['Casual questions without か: 行く？ 食べた？', 'Polite back-channel in meetings: そうですか↘, なるほど.', 'Confirming details on the phone with a light rise.'],
      interview: [{ q: 'How does そうですか change meaning with intonation?', a: 'Falling means “I see”, accepting the information. Rising means “Really?”, surprise or a request to confirm.' }]
    },
    'pa-downstep': {
      facts: [['Accent phrase', 'A word plus its particles; one rise, at most one fall'], ['Downstep', 'After a fall, the next phrase’s high is lower (also called catathesis)'],
        ['Flat words', 'Can join into one long level phrase'], ['Focus', 'Resets the ceiling for the stressed word']],
      pitfalls: ['Starting every phrase at the same height, which sounds like a list of separate words.', 'Speaking a whole sentence on one level, so phrase edges disappear.', 'Breaking a phrase between a word and its particle: 屋根｜の is wrong.'],
      uses: ['Reading reports aloud so listeners can follow the structure.', 'Making the key word stand out in a presentation by resetting the pitch.', 'Shadowing practice: copy the stair shape of a model sentence.'],
      interview: [{ q: 'Why does 青い屋根の家 sound like stairs going down?', a: 'Each word is accented, and after every fall the next phrase starts lower: downstep.' }]
    },
    'pa-loanwords': {
      facts: [['外来語 gairaigo', 'Words borrowed from other languages, mostly written in katakana'], ['Added vowel', 'Usually u; o after t and d'],
        ['Small ッ', 'Often before a final stop after a short vowel: ベッド, カップ'], ['ー', 'English long vowels and many -er endings']],
      pitfalls: ['Using English stress inside a Japanese sentence.', 'Assuming every word gets ッ: バス, not バッス.', 'Dropping added vowels: “strike” said in one beat.'],
      uses: ['Saying product, service and tool names so Japanese colleagues catch them.', 'Writing katakana for your name and company.', 'Following a client’s katakana style (コンピュータ vs コンピューター).'],
      interview: [{ q: 'How many morae is ストライク, and why?', a: 'Five: su-to-ra-i-ku. Each lone consonant gets a vowel, so one English syllable becomes five beats.' }]
    }
  });
})();
