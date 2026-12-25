/* Hiragana & Katakana in 7 Days track: Advanced lessons (level 'adv', days 5-6): katakana shapes, the famous
 * katakana traps (シ ツ ソ ン and friends) and how loanwords are written. Uses the shared engine from core.js (window.TKANA).
 * Every step paints its full end state. Every word is original or a common loanword; romaji is Hepburn.
 * CSS: advanced.css (every class and id starts with tkana7days-). */
(function () {
  'use strict';
  var T = window.TKANA, lesson = T.lesson, R = T.ROMA;
  var S = [];

  /* ======================= 9. Katakana basics ======================= */
  var KIN = [['か', 'カ'], ['き', 'キ'], ['へ', 'ヘ'], ['り', 'リ'], ['も', 'モ'], ['せ', 'セ']];
  KIN.forEach(function (p) { if (R[p[0]] !== R[p[1]]) T.fail('kata-basics', 'pair ' + p[0] + p[1]); });
  S.push(lesson({
    level: 'adv', key: 'a1', id: 'kata-basics', title: 'Day 5: Katakana, Same Sounds, Sharper Lines', pillar: 'Katakana', file: 'kata-basics.md',
    tag: 'Katakana has the <b>same 46 sounds</b> as hiragana in straight, angular strokes. Learn the first 30 by row, with stroke order and look-alike helpers.',
    moral: 'Same sounds, new shapes: borrow what you know from hiragana',
    code: [
      '# Same 46 sounds, new shapes',
      'Katakana: straight lines and sharp corners',
      'Each one grew from part of a kanji',
      '',
      '# Shapes you already know',
      'か カ · き キ · へ ヘ · り リ · も モ · せ セ',
      '',
      '# Rows for today',
      'ア イ ウ エ オ · カ キ ク ケ コ',
      'サ シ ス セ ソ · タ チ ツ テ ト',
      'ナ ニ ヌ ネ ノ · ハ ヒ フ ヘ ホ',
      '',
      '# What katakana is for',
      'Loanwords: テレビ · foreign names: エマ',
      'Sound effects and emphasis: ドキドキ'
    ],
    steps: [
      { at: ['# Same 46 sounds, new shapes', 'Katakana: straight lines and sharp corners', 'Each one grew from part of a kanji'], head: ['カタカナ', '', 'katakana', 'katakana'],
        say: 'Same sound, new shape: <b>あ</b> and <b>ア</b> are both a. Katakana grew from <b>pieces of kanji</b>, so it is built from short, straight strokes.',
        v: 'cards', d: { items: [
          { h: 'hiragana · a', t: 'blue', big: 'あ', n: 'rounded, flowing' },
          { h: 'katakana · a', t: 'green', big: 'ア', n: 'straight, angular' },
          { h: 'hiragana · ka', t: 'blue', big: 'か', n: 'three strokes' },
          { h: 'katakana · ka', t: 'green', big: 'カ', n: 'two strokes, no extra dot' }] } },
      { at: ['# Shapes you already know', 'か カ · き キ · へ ヘ · り リ · も モ · せ セ'], head: ['似ている形', 'にているかたち', 'nite iru katachi', 'shapes you know'],
        say: 'Free wins: these katakana look like <b>straightened</b> versions of their hiragana. Six kana learnt in one look.',
        v: 'rows', d: { cols: ['hiragana', 'katakana', 'sound', 'the change'], ct: ['blue', 'green', 'purple', 'gray'], w: '1fr 1fr 90px 2fr', rows: [
          ['か', 'カ', 'ka', 'drop the small stroke'], ['き', 'キ', 'ki', 'drop the bottom curve'], ['へ', 'ヘ', 'he', 'almost the same'],
          ['り', 'リ', 'ri', 'straight strokes'], ['も', 'モ', 'mo', 'the hook becomes a corner'], ['せ', 'セ', 'se', 'squarer, two strokes']] } },
      { at: ['ア イ ウ エ オ · カ キ ク ケ コ'], head: ['ア行', 'アぎょう', 'a-gyō', 'the vowels'],
        say: 'The katakana <b>vowels</b>. Stroke order follows the same rules: top to bottom, left to right, horizontal before vertical when they cross.',
        v: 'strokes', d: { t: 'green', ch: [['ア', 'a', 'an axe'], ['イ', 'i', 'an easel'], ['ウ', 'u', 'う made sharp'], ['エ', 'e', 'an elevator: floors'], ['オ', 'o', 'お made sharp']] } },
      { at: ['ア イ ウ エ オ · カ キ ク ケ コ'], head: ['カ行', 'カぎょう', 'ka-gyō', 'the K row'],
        say: 'The <b>K row</b>. Watch ク and ケ: both start with the same short slant, then ク bends round and ケ crosses.',
        v: 'strokes', d: { t: 'green', ch: [['カ', 'ka', 'か without the spark'], ['キ', 'ki', 'き made straight'], ['ク', 'ku', 'a cook’s hat'], ['ケ', 'ke', 'a keg on its side'], ['コ', 'ko', 'a corner']] } },
      { at: ['サ シ ス セ ソ · タ チ ツ テ ト'], head: ['サ行', 'サぎょう', 'sa-gyō', 'the S row'],
        say: 'The <b>S row</b> holds two famous traps, シ and ソ. Watch the direction of each last stroke: tomorrow is all about it.',
        v: 'strokes', d: { t: 'green', ch: [['サ', 'sa', 'a sign with two posts'], ['シ', 'shi', 'dots left, line up'], ['ス', 'su', 'a sumo stance'], ['セ', 'se', 'せ made sharp'], ['ソ', 'so', 'dot on top, line down']] } },
      { at: ['サ シ ス セ ソ · タ チ ツ テ ト'], head: ['タ行', 'タぎょう', 'ta-gyō', 'the T row'],
        say: 'The <b>T row</b>: タ is ク with an extra stroke inside, and ツ is the twin of シ. Same odd sounds as hiragana: chi and tsu.',
        v: 'strokes', d: { t: 'green', ch: [['タ', 'ta', 'ク with a stroke inside'], ['チ', 'chi', 'a cheerleader'], ['ツ', 'tsu', 'dots on top, line down'], ['テ', 'te', 'a telephone pole'], ['ト', 'to', 'a totem with a branch']] } },
      { at: ['ナ ニ ヌ ネ ノ · ハ ヒ フ ヘ ホ'], head: ['ナ行', 'ナぎょう', 'na-gyō', 'the N row'],
        say: 'The <b>N row</b>. ノ is a single sweep, and ニ is just two lines, a short one on top.',
        v: 'strokes', d: { t: 'green', ch: [['ナ', 'na', 'a cross'], ['ニ', 'ni', 'two lines: “ni” = 2'], ['ヌ', 'nu', 'chopsticks in noodles'], ['ネ', 'ne', 'a necktie'], ['ノ', 'no', 'one sweep: “no”']] } },
      { at: ['ナ ニ ヌ ネ ノ · ハ ヒ フ ヘ ホ'], head: ['ハ行', 'ハぎょう', 'ha-gyō', 'the H row'],
        say: 'The <b>H row</b>. ハ is two strokes that spread apart, and フ is one stroke: across, then down to the left.',
        v: 'strokes', d: { t: 'green', ch: [['ハ', 'ha', 'a laughing “ha”'], ['ヒ', 'hi', 'a heel'], ['フ', 'fu', 'a hook: “fu”'], ['ヘ', 'he', 'a hill top'], ['ホ', 'ho', 'a cross with arms']] } },
      { at: ['# What katakana is for', 'Loanwords: テレビ · foreign names: エマ', 'Sound effects and emphasis: ドキドキ'], head: ['カタカナの使い方', 'カタカナのつかいかた', 'katakana no tsukaikata', 'what katakana is for'],
        say: 'Katakana marks words that feel <b>foreign or special</b>: loanwords, foreign names, sound effects, and words written for emphasis.',
        v: 'cards', d: { items: [
          { h: 'loanword', t: 'green', s: ['テレビ', '', 'terebi', 'TV, from “television”'] },
          { h: 'foreign name', t: 'blue', s: ['エマ', '', 'Ema', 'Emma'] },
          { h: 'sound effect', t: 'amber', s: ['ドキドキ', '', 'dokidoki', 'heart pounding'] }],
          note: 'Animal and plant names in science are often in katakana too: ネコ for cat.' } },
      { at: ['ア イ ウ エ オ · カ キ ク ケ コ', 'サ シ ス セ ソ · タ チ ツ テ ト', 'ナ ニ ヌ ネ ノ · ハ ヒ フ ヘ ホ'], head: ['クイックゲーム', '', 'kuikku gēmu', 'quick game'],
        say: 'Quick game with today’s 30 katakana. Say the sound before it drops in.',
        v: 'flash', d: { t: 'green', items: [['ケ', 'ke'], ['ア', 'a'], ['ホ', 'ho'], ['セ', 'se'], ['ヌ', 'nu'], ['チ', 'chi'], ['ウ', 'u'], ['ヒ', 'hi'], ['コ', 'ko'], ['テ', 'te'], ['ネ', 'ne'], ['ス', 'su'], ['フ', 'fu'], ['オ', 'o'], ['タ', 'ta']] } }
    ]
  }));

  /* ======================= 10. Katakana traps ======================= */
  var KATA_ALL = ['a', 'k', 's', 't', 'n', 'h', 'm', 'y', 'r', 'w', 'nn'];
  S.push(lesson({
    level: 'adv', key: 'a2', id: 'kata-traps', title: 'Day 6: シ ツ ソ ン and Other Katakana Traps', pillar: 'Katakana', file: 'kata-traps.md',
    tag: 'Stroke <b>direction</b> is the key to シ, ツ, ソ and ン. Then ク/ケ/タ, ス/ヌ, ア/マ and ワ/ウ/フ, and the rest of the katakana chart.',
    moral: 'Watch the direction of the last stroke: up for シ and ン, down for ツ and ソ',
    code: [
      '# The famous four',
      'シ shi: dots stacked on the left, last stroke goes up',
      'ツ tsu: dots side by side on top, last stroke goes down',
      'ン n: one dot, last stroke goes up',
      'ソ so: one dot, last stroke goes down',
      '',
      '# More traps',
      'ク ku · ケ ke · タ ta',
      'ス su · ヌ nu',
      'ア a · マ ma',
      'ワ wa · ウ u · フ fu',
      '',
      '# The rest of the chart',
      'マ ミ ム メ モ · ヤ ユ ヨ',
      'ラ リ ル レ ロ · ワ ヲ ン'
    ],
    steps: [
      { at: ['# The famous four', 'シ shi: dots stacked on the left, last stroke goes up'], head: ['シ', '', 'shi', 'shi'],
        say: '<b>シ</b>: two short strokes stacked on the <b>left</b>, then the long stroke sweeps <b>up</b> from the bottom left.',
        v: 'big', d: { ch: 'シ', ro: 'shi', t: 'green', hook: 'A smiling face turned sideways: the eyes on the left, the mouth sweeps up into a <b>she</b>-smile',
          notes: ['① ② short strokes, one above the other, on the left', '③ starts low and rises to the top right'] } },
      { at: ['ツ tsu: dots side by side on top, last stroke goes down'], head: ['ツ', '', 'tsu', 'tsu'],
        say: '<b>ツ</b>: two short strokes side by side along the <b>top</b>, then the long stroke falls <b>down</b> from the top right.',
        v: 'big', d: { ch: 'ツ', ro: 'tsu', t: 'red', hook: 'Rain drops falling from the top: a <b>tsu</b>nami of water coming down',
          notes: ['① ② short strokes side by side, along the top', '③ starts at the top right and falls down to the left'] } },
      { at: ['シ shi: dots stacked on the left, last stroke goes up', 'ツ tsu: dots side by side on top, last stroke goes down'], head: ['シ と ツ', '', 'shi to tsu', 'shi and tsu'],
        say: 'Side by side: in <b>シ</b> the dots stack on the left and the line rises; in <b>ツ</b> they sit on top and the line falls.',
        v: 'vs', d: { g: [['シ', 'shi', 'dots left · line up'], ['ツ', 'tsu', 'dots on top · line down']], tip: 'Ask two questions: where are the dots (<b>left</b> or <b>top</b>)? Which way does the long line go (<b>up</b> or <b>down</b>)?' } },
      { at: ['ン n: one dot, last stroke goes up', 'ソ so: one dot, last stroke goes down'], head: ['ン と ソ', '', 'n to so', 'n and so'],
        say: 'The one-dot pair works the same way: <b>ン</b> has its dot on the left and the line goes <b>up</b>; <b>ソ</b> has its dot on top and the line comes <b>down</b>.',
        v: 'vs', d: { g: [['ン', 'n', 'dot left · line up'], ['ソ', 'so', 'dot on top · line down']], tip: 'Same rule as シ / ツ: <b>left + up</b> (シ, ン) against <b>top + down</b> (ツ, ソ).' } },
      { at: ['# More traps', 'ク ku · ケ ke · タ ta'], head: ['ク・ケ・タ', '', 'ku, ke, ta', 'ku, ke and ta'],
        say: '<b>ク</b>, <b>ケ</b> and <b>タ</b> all start with the same slant. ク bends round, ケ crosses straight, タ is ク with a stroke inside.',
        v: 'vs', d: { g: [['ク', 'ku', 'bends round'], ['ケ', 'ke', 'crosses'], ['タ', 'ta', 'ク + inner stroke']], tip: 'Look at the <b>second stroke</b>: a bend (ク), a straight cross (ケ); then check for a stroke inside (タ).' } },
      { at: ['ス su · ヌ nu'], head: ['ス と ヌ', '', 'su to nu', 'su and nu'],
        say: '<b>ス</b> and <b>ヌ</b> share the first stroke. The second stroke of ス is a short kick at the bottom; in ヌ it <b>cuts across</b> the first.',
        v: 'vs', d: { g: [['ス', 'su', 'short kick'], ['ヌ', 'nu', 'long cut across']], tip: 'ヌ is crossed through, like noodles held by chopsticks: <b>nu</b>.' } },
      { at: ['ア a · マ ma'], head: ['ア と マ', '', 'a to ma', 'a and ma'],
        say: 'In <b>ア</b> the second stroke falls down to the <b>left</b>. In <b>マ</b> it is a short stroke going down to the <b>right</b>.',
        v: 'vs', d: { g: [['ア', 'a', 'tail down-left'], ['マ', 'ma', 'short tail down-right']], tip: 'ア has a long leg; マ has a little foot pointing <b>right</b>.' } },
      { at: ['ワ wa · ウ u · フ fu'], head: ['ワ・ウ・フ', '', 'wa, u, fu', 'wa, u and fu'],
        say: 'Count the strokes: <b>フ</b> is one, <b>ワ</b> adds a short left side, and <b>ウ</b> adds a tick on top as well.',
        v: 'vs', d: { g: [['フ', 'fu', '1 stroke'], ['ワ', 'wa', '2 strokes'], ['ウ', 'u', '3: tick on top']], tip: 'Build up: フ → add a left side = <b>ワ</b> → add a top tick = <b>ウ</b>.' } },
      { at: ['# The rest of the chart', 'マ ミ ム メ モ · ヤ ユ ヨ', 'ラ リ ル レ ロ · ワ ヲ ン'], head: ['カタカナの五十音図', 'カタカナのごじゅうおんず', 'katakana no gojūonzu', 'the full katakana chart'],
        say: 'The last rows: <b>M, Y, R, W</b> and ン. ヲ is rare outside of old texts; ン you will see in almost every loanword.',
        v: 'grid', d: { keys: KATA_ALL, script: 'k', on: ['m', 'y', 'r', 'w', 'nn'], note: 'ミ is three slanted lines, レ one stroke, ロ a box drawn in three.' } },
      { at: ['# The famous four', '# More traps'], head: ['クイックゲーム', '', 'kuikku gēmu', 'quick game'],
        say: 'Trap game: only look-alike katakana, all mixed. Ask “dots where, line which way?” for each.',
        v: 'flash', d: { t: 'green', items: [['ツ', 'tsu'], ['ン', 'n'], ['シ', 'shi'], ['ソ', 'so'], ['ケ', 'ke'], ['ヌ', 'nu'], ['マ', 'ma'], ['ワ', 'wa'], ['ク', 'ku'], ['ス', 'su'], ['ア', 'a'], ['フ', 'fu'], ['タ', 'ta'], ['ウ', 'u'], ['ミ', 'mi']] } }
    ]
  }));

  /* ======================= 11. Loanwords ======================= */
  var NEWS = [['ファ', 'fa', 'ファイル', 'fairu', 'file'], ['フォ', 'fo', 'フォーク', 'fōku', 'fork'], ['ティ', 'ti', 'パーティー', 'pātī', 'party'],
    ['ディ', 'di', 'ディナー', 'dinā', 'dinner'], ['ウェ', 'we', 'ウェブ', 'webu', 'web']];
  NEWS.forEach(function (n) { if (n[2].indexOf(n[0]) < 0) T.fail('kata-loanwords', 'combo not in word ' + n[2]); });
  S.push(lesson({
    level: 'adv', key: 'a3', id: 'kata-loanwords', title: 'Day 6: Loanwords, ー and New Sound Combos', pillar: 'Katakana', file: 'kata-loanwords.md',
    tag: 'How English words become katakana: every consonant gets a vowel, long sounds take <b>ー</b>, and small ァ ィ ェ ォ make new sounds like <b>fa</b> and <b>ti</b>.',
    moral: 'Say the word the Japanese way: a vowel after every consonant',
    code: [
      '# English becomes Japanese sounds',
      'Every consonant gets a vowel: test → テスト',
      'Clusters break up: street → ストリート',
      '',
      '# The long mark ー',
      'computer → コンピューター',
      '',
      '# Small vowels for new sounds',
      'ファ fa · フィ fi · フェ fe · フォ fo',
      'ティ ti · ディ di · ウィ wi · ウェ we',
      'ヴ v: often written with バ instead',
      '',
      '# Small ッ',
      'bed → ベッド · cup → カップ',
      '',
      '# Short forms',
      'Long loanwords get clipped: スマホ, パソコン',
      '',
      '# Read it aloud, then guess the English'
    ],
    steps: [
      { at: ['# English becomes Japanese sounds', 'Every consonant gets a vowel: test → テスト'], head: ['外来語', 'がいらいご', 'gairaigo', 'loanwords'],
        say: 'Japanese syllables end in a vowel (or ん), so English consonants get a <b>vowel added</b>: test becomes te-su-to, テスト.',
        v: 'flow', d: { from: ['test', '', '', 'English: one syllable'], via: ['add vowels', 't-e-s-u-t-o'], to: ['テスト', '', 'tesuto', 'three beats'], t: 'green',
          chips: ['テ te', 'ス su', 'ト to'], note: 'After t and d the added vowel is usually <b>o</b>; after most others it is <b>u</b>.' } },
      { at: ['Clusters break up: street → ストリート'], head: ['子音のかたまり', 'しいんのかたまり', 'shiin no katamari', 'consonant clusters'],
        say: 'A cluster like <b>str</b> breaks into three beats: su-to-ri. Add the long ee and the final t, and one English syllable becomes <b>five</b> beats.',
        v: 'beats', d: { words: [[['ス', 'ト', 'リ', 'ー', 'ト'], 'sutorīto', 'street', [3]], [['ク', 'ラ', 'ス'], 'kurasu', 'class (school)']] } },
      { at: ['# The long mark ー', 'computer → コンピューター'], head: ['長音符', 'ちょうおんぷ', 'chōonpu', 'the long mark'],
        say: 'Long English vowels and many final “-er” sounds take <b>ー</b>: computer → コンピューター. Notice the combo ピュ (pyu) as well.',
        v: 'beats', d: { words: [[['コ', 'ン', 'ピュ', 'ー', 'タ', 'ー'], 'konpyūtā', 'computer', [3, 5]], [['ケ', 'ー', 'キ'], 'kēki', 'cake', [1]]] } },
      { at: ['# Small vowels for new sounds', 'ファ fa · フィ fi · フェ fe · フォ fo', 'ティ ti · ディ di · ウィ wi · ウェ we'], head: ['新しい音', 'あたらしいおと', 'atarashii oto', 'new sounds'],
        say: 'Small <b>ァ ィ ゥ ェ ォ</b> build sounds Japanese did not have: ファ fa, ティ ti, ウェ we. They work like small ャ: one blended beat.',
        v: 'rows', d: { cols: ['combo', 'sound', 'word', 'meaning'], ct: ['green', 'purple', 'blue', 'gray'], w: '100px 90px 1.3fr 1fr',
          rows: NEWS.map(function (n) { return [n[0], n[1], [n[2], n[3]], n[4]]; }) } },
      { at: ['ヴ v: often written with バ instead'], head: ['ヴ', '', 'vu', 'the v sound'],
        say: 'ウ with dots, <b>ヴ</b>, can write a v sound, but most people say b. You will see <b>both spellings</b> of the same word.',
        v: 'cards', d: { items: [
          { h: 'with ヴ', t: 'amber', s: ['ヴァイオリン', '', 'vaiorin', 'violin (less common spelling)'] },
          { h: 'with バ', t: 'green', s: ['バイオリン', '', 'baiorin', 'violin (common spelling)'] }],
          note: 'When a company or a document already uses one spelling, copy it exactly.' } },
      { at: ['# Small ッ', 'bed → ベッド · cup → カップ'], head: ['小さい「ッ」', 'ちいさい「ッ」', 'chiisai “tsu”', 'the small tsu'],
        say: 'A short, sharp English vowel before a consonant often brings a <b>small ッ</b>: bed → ベッド, cup → カップ.',
        v: 'beats', d: { words: [[['ベ', 'ッ', 'ド'], 'beddo', 'bed', [1]], [['カ', 'ッ', 'プ'], 'kappu', 'cup', [1]], [['チ', 'ケ', 'ッ', 'ト'], 'chiketto', 'ticket', [2]]] } },
      { at: ['# Short forms', 'Long loanwords get clipped: スマホ, パソコン'], head: ['短くする', 'みじかくする', 'mijikaku suru', 'clipped words'],
        say: 'Long loanwords are often <b>clipped</b> and joined: the first beats of each part. These short forms are what people actually say.',
        v: 'rows', d: { cols: ['short form', 'from', 'meaning'], ct: ['green', 'gray', 'blue'], w: '1fr 1.4fr 1fr', rows: [
          [['スマホ', 'sumaho'], 'スマートフォン · smartphone', 'smartphone'], [['パソコン', 'pasokon'], 'パーソナルコンピューター', 'PC'],
          [['コンビニ', 'konbini'], 'コンビニエンスストア', 'convenience store'], [['エアコン', 'eakon'], 'エアコンディショナー', 'air conditioner']] } },
      { at: ['# Read it aloud, then guess the English'], head: ['クイックゲーム', '', 'kuikku gēmu', 'quick game'],
        say: 'Guessing game: read each word <b>aloud</b>, slowly, and the English often jumps out. Then check.',
        v: 'flash', d: { t: 'green', items: [['ホテル', 'hoteru · hotel'], ['タクシー', 'takushī · taxi'], ['メール', 'mēru · email'], ['ミルク', 'miruku · milk'], ['サラダ', 'sarada · salad'], ['ニュース', 'nyūsu · news']] } },
      { at: ['Every consonant gets a vowel: test → テスト', 'computer → コンピューター', 'ティ ti · ディ di · ウィ wi · ウェ we', 'bed → ベッド · cup → カップ'], head: ['まとめ', '', 'matome', 'summary'],
        say: 'Four rules turn English into katakana: add <b>vowels</b>, use <b>ー</b> for long sounds, small vowels for <b>new sounds</b>, and <b>ッ</b> for short, sharp ones.',
        v: 'cards', d: { cols: 4, items: [
          { h: 'vowels', t: 'green', big: 'ト', n: 'test → テス<b>ト</b>' },
          { h: 'long mark', t: 'blue', big: 'ー', n: 'cake → ケ<b>ー</b>キ' },
          { h: 'new sounds', t: 'amber', big: 'ティ', n: 'party → パー<b>ティ</b>ー' },
          { h: 'small ッ', t: 'red', big: 'ッ', n: 'bed → ベ<b>ッ</b>ド' }] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kata-basics': {
      facts: [['カタカナ', 'Same 46 sounds as hiragana, angular shapes'], ['Origin', 'Each katakana grew from part of a kanji'],
        ['Look-alikes', 'か/カ, き/キ, へ/ヘ, り/リ, も/モ, せ/セ'], ['Uses', 'Loanwords, foreign names, sound effects, emphasis']],
      pitfalls: ['Learning katakana as new sounds instead of new shapes for known sounds.', 'Mixing ク, ケ and タ, which share a first stroke.',
        'Assuming へ and ヘ are always told apart by shape: context decides.', 'Leaving katakana until “later” and then struggling with every menu.'],
      uses: ['Menus, packaging and shop signs are full of katakana loanwords.', 'Foreign names on forms, name tags and business cards.', 'Manga and ads use katakana for sound effects.'],
      interview: [{ q: 'Why does katakana look so angular?', a: 'Each katakana comes from a fragment of a kanji, written with short straight strokes, while hiragana comes from cursive forms of whole kanji.' }]
    },
    'kata-traps': {
      facts: [['シ shi', 'Dots stacked left, line goes up'], ['ツ tsu', 'Dots on top, line comes down'], ['ン n', 'Dot left, line goes up'],
        ['ソ so', 'Dot on top, line comes down'], ['ク / ケ / タ', 'Bend / cross / bend + inner stroke']],
      pitfalls: ['Writing シ and ツ with the same last-stroke direction, so readers cannot tell them apart.', 'Reading ソ as ン in fonts where the dot is low.',
        'Drawing ヌ like ス with a short kick.', 'Forgetting the top tick of ウ.'],
      uses: ['Reading loanwords with ン and ツ, such as パン and シャツ (shirt).', 'Writing your name and address on forms in katakana.'],
      interview: [{ q: 'How do you tell シ from ツ in handwriting?', a: 'In シ the two short strokes stack on the left and the long stroke rises from bottom left; in ツ they sit on top and the long stroke comes down from the top right.' }]
    },
    'kata-loanwords': {
      facts: [['外来語 gairaigo', 'Loanwords, written in katakana'], ['ー', 'Long mark for long vowels and many “-er” endings'],
        ['ファ ティ ウェ', 'Small vowels for sounds Japanese lacked'], ['ヴ', 'v; many words also use バ (バイオリン)'], ['Clipping', 'スマホ, パソコン, コンビニ, エアコン']],
      pitfalls: ['Expecting the English spelling to decide the katakana; the sound decides.', 'Reading テスト as “test” with one beat: it is three.',
        'Mixing two spellings of the same word in one document (ヴァ and バ).', 'Assuming every katakana word means the same as in English.'],
      uses: ['Reading menus: サラダ, ミルク, ケーキ.', 'IT and office words: メール, ファイル, パソコン.', 'Travel: ホテル, タクシー, チケット.'],
      interview: [{ q: 'Why does “street” take five beats in Japanese?', a: 'Each consonant needs a vowel: su-to-ri-ー-to. The cluster str becomes three beats, and the long ee adds a beat with ー.' }]
    }
  });
})();
