/* Hiragana & Katakana in 7 Days track: Intermediate lessons (level 'mid', days 3-4): sound marks, combined sounds,
 * long vowels and the small っ, and look-alike kana. Uses the shared engine from core.js (window.TKANA).
 * Every step paints its full end state. Every word is original; romaji is Hepburn. Combined-sound tables
 * are computed from the engine's sound chart, so they cannot drift from it.
 * CSS: intermediate.css (every class and id starts with tkana7days-). */
(function () {
  'use strict';
  var T = window.TKANA, lesson = T.lesson, R = T.ROMA;
  var S = [];

  /* ======================= 5. Sound marks ======================= */
  var MARKS = [['か', 'が'], ['さ', 'ざ'], ['た', 'だ'], ['は', 'ば'], ['は', 'ぱ']];
  MARKS.forEach(function (m) { if (!R[m[0]] || !R[m[1]]) T.fail('kana-dakuten', 'mark data ' + m[1]); });
  S.push(lesson({
    level: 'mid', key: 'm1', id: 'kana-dakuten', title: 'Day 3: Sound Marks ゛ and ゜', pillar: 'Sound marks', file: 'kana-marks.md',
    tag: 'Two small marks give <b>25 new sounds</b>: two dots ゛ make k → g, s → z, t → d, h → b, and a small circle ゜ makes h → p.',
    moral: 'Two dots voice the sound; a circle turns h into p',
    code: [
      '# Dakuten ゛ (two dots)',
      'k → g: か → が',
      's → z: さ → ざ (but し → じ ji)',
      't → d: た → だ (ぢ ji, づ zu: rare)',
      'h → b: は → ば',
      '',
      '# Handakuten ゜ (small circle)',
      'h → p: は → ぱ',
      '',
      '# Same marks in katakana',
      'カ → ガ · ハ → バ → パ',
      '',
      '# A mark changes the word',
      'かき persimmon · かぎ key',
      'てんき weather · でんき electricity'
    ],
    steps: [
      { at: ['# Dakuten ゛ (two dots)', 'k → g: か → が'], head: ['濁点', 'だくてん', 'dakuten', 'the two dots'],
        say: 'Add two small dots, <b>゛</b>, to the top right of か and the sound becomes <b>ga</b>. Your throat buzzes: the sound is “voiced”.',
        v: 'flow', d: { from: ['か', '', 'ka', 'no buzz'], via: ['+ ゛', 'dakuten'], to: ['が', '', 'ga', 'voiced: the throat buzzes'], t: 'blue',
          chips: ['き → ぎ gi', 'く → ぐ gu', 'け → げ ge', 'こ → ご go'] } },
      { at: ['k → g: か → が', 's → z: さ → ざ (but し → じ ji)', 't → d: た → だ (ぢ ji, づ zu: rare)', 'h → b: は → ば'], head: ['濁音', 'だくおん', 'dakuon', 'voiced rows'],
        say: 'Four rows take the dots: <b>k → g</b>, <b>s → z</b>, <b>t → d</b> and <b>h → b</b>. The h → b jump is the surprising one.',
        v: 'rows', d: { cols: ['row', 'plain', '+ ゛', 'sounds'], ct: ['purple', 'gray', 'blue', 'green'], w: '110px 1fr 1fr 1.2fr', rows: [
          ['k → g', 'かきくけこ', 'がぎぐげご', 'ga gi gu ge go'], ['s → z', 'さしすせそ', 'ざじずぜぞ', 'za ji zu ze zo'],
          ['t → d', 'たちつてと', 'だぢづでど', 'da ji zu de do'], ['h → b', 'はひふへほ', 'ばびぶべぼ', 'ba bi bu be bo']] } },
      { at: ['s → z: さ → ざ (but し → じ ji)', 't → d: た → だ (ぢ ji, づ zu: rare)'], head: ['じ・ぢ・ず・づ', '', 'ji, ji, zu, zu', 'two sounds, four kana'],
        say: 'じ and ぢ both say <b>ji</b>; ず and づ both say <b>zu</b>. Use じ and ず almost always: ぢ and づ appear in a few words only.',
        v: 'cards', d: { cols: 4, items: [
          { h: 'ji · usual', t: 'blue', big: 'じ', s: ['じかん', '', 'jikan', 'time'] },
          { h: 'zu · usual', t: 'blue', big: 'ず', s: ['みず', '', 'mizu', 'water'] },
          { h: 'ji · rare', t: 'amber', big: 'ぢ', s: ['ちぢむ', '', 'chijimu', 'to shrink'] },
          { h: 'zu · rare', t: 'amber', big: 'づ', s: ['つづく', '', 'tsuzuku', 'to continue'] }],
          note: 'ぢ and づ mostly come from a doubled ち or つ, as in ちぢむ and つづく.' } },
      { at: ['# Handakuten ゜ (small circle)', 'h → p: は → ぱ'], head: ['半濁点', 'はんだくてん', 'handakuten', 'the small circle'],
        say: 'The small circle <b>゜</b> works on one row only: the h row becomes <b>p</b>. ぱ ぴ ぷ ぺ ぽ.',
        v: 'flow', d: { from: ['は', '', 'ha', 'breath'], via: ['+ ゜', 'handakuten'], to: ['ぱ', '', 'pa', 'lips pop'], t: 'red',
          chips: ['ひ → ぴ pi', 'ふ → ぷ pu', 'へ → ぺ pe', 'ほ → ぽ po'] } },
      { at: ['h → b: は → ば', 'h → p: は → ぱ'], head: ['は・ば・ぱ', '', 'ha, ba, pa', 'one kana, three sounds'],
        say: 'One base kana, three sounds: <b>は</b> ha, <b>ば</b> ba with dots, <b>ぱ</b> pa with a circle. Look at the top right corner first.',
        v: 'cards', d: { items: [
          { h: 'plain', t: 'gray', big: 'は', n: '<b>ha</b> · just breath' },
          { h: '+ ゛ dakuten', t: 'blue', big: 'ば', n: '<b>ba</b> · lips closed, voice on' },
          { h: '+ ゜ handakuten', t: 'red', big: 'ぱ', n: '<b>pa</b> · lips pop, no voice' }] } },
      { at: ['# A mark changes the word', 'かき persimmon · かぎ key', 'てんき weather · でんき electricity'], head: ['意味が変わる', 'いみがかわる', 'imi ga kawaru', 'the meaning changes'],
        say: 'The marks are not decoration: drop them and you get <b>another word</b>. かき is a persimmon, かぎ is a key.',
        v: 'pairs', d: { items: [
          [['かき', '', 'kaki', 'persimmon'], ['かぎ', '', 'kagi', 'key'], 'Only the dots differ: check the <b>top right</b> of each kana.'],
          [['てんき', '', 'tenki', 'weather'], ['でんき', '', 'denki', 'electricity, the lights'], 'て → で: one pair of dots, a new word.']] } },
      { at: ['k → g: か → が', 's → z: さ → ざ (but し → じ ji)', 't → d: た → だ (ぢ ji, づ zu: rare)', 'h → b: は → ば', 'h → p: は → ぱ'], head: ['濁音・半濁音', 'だくおん・はんだくおん', 'dakuon, handakuon', 'all 25'],
        say: 'All <b>25 marked kana</b> in one chart. You learnt none of these shapes from scratch: each is a kana you already know plus a mark.',
        v: 'grid', d: { keys: ['g', 'z', 'd', 'b', 'p'], script: 'h', note: '20 with dakuten (two dots) and 5 with handakuten (circle): 25 new sounds for two tiny marks.' } },
      { at: ['# Same marks in katakana', 'カ → ガ · ハ → バ → パ'], head: ['カタカナも同じ', 'カタカナもおなじ', 'katakana mo onaji', 'katakana works the same'],
        say: 'Katakana takes the <b>same marks</b> in the same place. A first look at loanwords you will meet on day 6.',
        v: 'cards', d: { items: [
          { h: 'bread', t: 'green', s: ['パン', '', 'pan', 'bread'] },
          { h: 'bus', t: 'green', s: ['バス', '', 'basu', 'bus'] },
          { h: 'pizza', t: 'green', s: ['ピザ', '', 'piza', 'pizza'] }],
          note: 'パ = ハ + ゜ · バ = ハ + ゛ · ザ = サ + ゛' } },
      { at: ['# Dakuten ゛ (two dots)', '# Handakuten ゜ (small circle)'], head: ['クイックゲーム', '', 'kuikku gēmu', 'quick game'],
        say: 'Quick game: dots or circle? Say each sound before the romaji appears.',
        v: 'flash', d: { items: [['が', 'ga'], ['ぜ', 'ze'], ['ど', 'do'], ['ぶ', 'bu'], ['ぽ', 'po'], ['じ', 'ji'], ['ぎ', 'gi'], ['ぱ', 'pa'], ['ず', 'zu'], ['べ', 'be'], ['で', 'de'], ['ご', 'go'], ['ぴ', 'pi'], ['ば', 'ba'], ['だ', 'da']] } }
    ]
  }));

  /* ======================= 6. Combined sounds ======================= */
  var combo = function (c) { return [[c, R[c]], [c + 'ゃ', R[c + 'ゃ']], [c + 'ゅ', R[c + 'ゅ']], [c + 'ょ', R[c + 'ょ']]]; };
  var Y1 = ['き', 'に', 'ひ', 'み', 'り'].map(combo), Y2 = ['し', 'ち', 'じ'].map(combo), Y3 = ['ぎ', 'び', 'ぴ'].map(combo);
  [Y1, Y2, Y3].forEach(function (t) { t.forEach(function (r) { r.forEach(function (c) { if (!c[1]) T.fail('kana-yoon', 'no romaji for ' + c[0]); }); }); });
  if (Y2[0][1][1] !== 'sha' || Y2[1][3][1] !== 'cho' || Y1[0][1][1] !== 'kya') T.fail('kana-yoon', 'combo table');
  S.push(lesson({
    level: 'mid', key: 'm2', id: 'kana-yoon', title: 'Day 3: Combined Sounds (きゃ, しゅ, ちょ)', pillar: 'Combos', file: 'kana-combos.md',
    tag: 'A kana from the i-column plus a <b>small</b> ゃ, ゅ or ょ makes one blended sound: き + ゃ = きゃ <b>kya</b>, in a single beat.',
    moral: 'Small ゃ ゅ ょ blend into the kana before them: one beat, not two',
    code: [
      '# Small ゃ ゅ ょ',
      'i-column kana + small ya / yu / yo',
      'き + ゃ = きゃ kya (one beat)',
      '',
      '# Size matters',
      'Big や: two beats · small ゃ: one beat',
      'びよういん beauty salon · びょういん hospital',
      '',
      '# Special spellings',
      'しゃ sha · しゅ shu · しょ sho',
      'ちゃ cha · ちゅ chu · ちょ cho',
      'じゃ ja · じゅ ju · じょ jo',
      '',
      '# Everyday words',
      'きょう today · しゃしん photo · おちゃ tea',
      'りょこう trip · じゅぎょう class'
    ],
    steps: [
      { at: ['# Small ゃ ゅ ょ', 'i-column kana + small ya / yu / yo', 'き + ゃ = きゃ kya (one beat)'], head: ['拗音', 'ようおん', 'yōon', 'combined sounds'],
        say: 'Take a kana from the <b>i column</b> (き, し, ち ...) and write a <b>small</b> ゃ, ゅ or ょ after it. The two glide into one sound.',
        v: 'flow', d: { from: ['き + ゃ', '', 'ki + ya', 'an i-column kana and a small ya'], via: ['blend', 'one beat'], to: ['きゃ', '', 'kya', 'one sound'], t: 'blue',
          chips: ['きゅ kyu', 'きょ kyo'] } },
      { at: ['# Size matters', 'Big や: two beats · small ゃ: one beat', 'びよういん beauty salon · びょういん hospital'], head: ['大きさが大事', 'おおきさがだいじ', 'ōkisa ga daiji', 'size matters'],
        say: 'Size changes the word. A <b>big</b> よ is its own beat; a <b>small</b> ょ melts into the kana before it. Count the boxes.',
        v: 'beats', d: { words: [[['び', 'よ', 'う', 'い', 'ん'], 'biyōin', 'beauty salon', [1]], [['びょ', 'う', 'い', 'ん'], 'byōin', 'hospital', [0]]],
          note: 'Five beats or four: say the wrong one and you may end up at the hairdresser.' } },
      { at: ['i-column kana + small ya / yu / yo'], head: ['拗音の表', 'ようおんのひょう', 'yōon no hyō', 'the combo table'],
        say: 'The pattern is regular: drop the i, add <b>ya, yu, yo</b>. き → kya kyu kyo, に → nya nyu nyo.',
        v: 'rows', d: { cols: ['base', '+ ゃ', '+ ゅ', '+ ょ'], ct: ['gray', 'blue', 'green', 'amber'], rows: Y1 } },
      { at: ['# Special spellings', 'しゃ sha · しゅ shu · しょ sho', 'ちゃ cha · ちゅ chu · ちょ cho', 'じゃ ja · じゅ ju · じょ jo'], head: ['特別なつづり', 'とくべつなつづり', 'tokubetsu na tsuzuri', 'special spellings'],
        say: 'Three rows are spelt differently in romaji because し, ち and じ are already shi, chi, ji: so <b>sha</b>, <b>cha</b>, <b>ja</b>, never “shya”.',
        v: 'rows', d: { cols: ['base', '+ ゃ', '+ ゅ', '+ ょ'], ct: ['gray', 'blue', 'green', 'amber'], rows: Y2, on: 0 } },
      { at: ['i-column kana + small ya / yu / yo'], head: ['濁音の拗音', 'だくおんのようおん', 'dakuon no yōon', 'marked combos'],
        say: 'Marked kana combine too: ぎゃ <b>gya</b>, びゅ <b>byu</b>, ぴょ <b>pyo</b>. Day 3’s two lessons stack.',
        v: 'rows', d: { cols: ['base', '+ ゃ', '+ ゅ', '+ ょ'], ct: ['gray', 'blue', 'green', 'amber'], rows: Y3 } },
      { at: ['# Everyday words', 'きょう today · しゃしん photo · おちゃ tea', 'りょこう trip · じゅぎょう class'], head: ['よく使うことば', 'よくつかうことば', 'yoku tsukau kotoba', 'everyday words'],
        say: 'Combined sounds are everywhere: <b>きょう</b> today, <b>しゃしん</b> photo, <b>おちゃ</b> tea, <b>りょこう</b> trip.',
        v: 'cards', d: { cols: 4, items: [
          { h: 'today', t: 'blue', s: ['きょう', '', 'kyō', 'today'] },
          { h: 'photo', t: 'green', s: ['しゃしん', '', 'shashin', 'photo'] },
          { h: 'tea', t: 'amber', s: ['おちゃ', '', 'ocha', 'tea'] },
          { h: 'trip', t: 'purple', s: ['りょこう', '', 'ryokō', 'trip, travel'] }] } },
      { at: ['き + ゃ = きゃ kya (one beat)', 'Big や: two beats · small ゃ: one beat'], head: ['書くときは', 'かくときは', 'kaku toki wa', 'when you write'],
        say: 'When you write, make the small kana clearly <b>smaller</b> and sit it low in its square. A full-size や would change the word.',
        v: 'pairs', d: { items: [
          [['しやしん', '', 'shi-ya-shin', 'big や: four beats, not a word'], ['しゃしん', '', 'shashin', 'photo, three beats'], 'Write ゃ at about half size, low and to the left of its square.'],
          [['きよう', '', 'kiyō', 'skilful (a different word)'], ['きょう', '', 'kyō', 'today'], 'One size change, one different word.']] } },
      { at: ['しゃ sha · しゅ shu · しょ sho', 'ちゃ cha · ちゅ chu · ちょ cho', 'じゃ ja · じゅ ju · じょ jo'], head: ['クイックゲーム', '', 'kuikku gēmu', 'quick game'],
        say: 'Quick game: read each combo as one beat. Watch out for the sh, ch and j spellings.',
        v: 'flash', d: { items: [['きゃ', 'kya'], ['しゅ', 'shu'], ['ちょ', 'cho'], ['にゃ', 'nya'], ['ひゅ', 'hyu'], ['みょ', 'myo'], ['りゃ', 'rya'], ['ぎゅ', 'gyu'], ['じょ', 'jo'], ['びゃ', 'bya'], ['ぴょ', 'pyo'], ['しゃ', 'sha'], ['ちゅ', 'chu'], ['りょ', 'ryo'], ['きょ', 'kyo']] } },
      { at: ['# Everyday words', 'りょこう trip · じゅぎょう class'], head: ['読んでみよう', 'よんでみよう', 'yonde miyō', 'read these'],
        say: 'Read these before the answers appear. Some have a long vowel too: that is tomorrow’s topic.',
        v: 'flash', d: { items: [['とうきょう', 'tōkyō · Tokyo'], ['じゅぎょう', 'jugyō · class'], ['しゅくだい', 'shukudai · homework'], ['ちゃいろ', 'chairo · brown'], ['ぎゅうにゅう', 'gyūnyū · milk'], ['じしょ', 'jisho · dictionary']] } }
    ]
  }));

  /* ======================= 7. Long vowels and the small っ ======================= */
  S.push(lesson({
    level: 'mid', key: 'm3', id: 'kana-long-tsu', title: 'Day 4: Long Vowels and the Small っ', pillar: 'Timing', file: 'kana-timing.md',
    tag: 'Japanese keeps an even beat. A <b>long vowel</b> adds a beat, and a <b>small っ</b> adds a silent one: both change the meaning of words.',
    moral: 'Count beats: a long vowel or a small っ is a full beat of its own',
    code: [
      '# Every kana is one beat',
      'Japanese keeps an even rhythm: count the beats',
      '',
      '# Long vowels (hiragana)',
      'Add a vowel kana: ああ · いい · うう · えい · おう',
      'おばさん aunt · おばあさん grandmother',
      '',
      '# Small っ: a one-beat pause',
      'Double the next consonant: きって kitte',
      'きて come · きって stamp',
      '',
      '# Katakana long mark ー',
      'コーヒー kōhī · ケーキ kēki',
      '',
      '# Romaji',
      'Long vowels: ō or ou · っ: double letter'
    ],
    steps: [
      { at: ['# Every kana is one beat', 'Japanese keeps an even rhythm: count the beats'], head: ['拍を数える', 'はくをかぞえる', 'haku o kazoeru', 'count the beats'],
        say: 'Japanese is timed in <b>beats</b>: every kana gets about the same length. Tap the table once per box.',
        v: 'beats', d: { words: [[['い', 'ぬ'], 'inu', 'dog'], [['さ', 'か', 'な'], 'sakana', 'fish'], [['た', 'ま', 'ご'], 'tamago', 'egg']] } },
      { at: ['# Long vowels (hiragana)', 'おばさん aunt · おばあさん grandmother'], head: ['長い音', 'ながいおと', 'nagai oto', 'long vowels'],
        say: 'A <b>long vowel</b> is one extra beat. おばさん is an aunt; stretch the ba and おばあさん is a grandmother.',
        v: 'beats', d: { words: [[['お', 'ば', 'さ', 'ん'], 'obasan', 'aunt, a middle-aged woman'], [['お', 'ば', 'あ', 'さ', 'ん'], 'obāsan', 'grandmother, an elderly woman', [2]]],
          note: 'Same letters, one extra beat, a different person.' } },
      { at: ['Add a vowel kana: ああ · いい · うう · えい · おう'], head: ['長音の書き方', 'ちょうおんのかきかた', 'chōon no kakikata', 'how to spell long vowels'],
        say: 'In hiragana you add a vowel kana. Watch two habits: long <b>e</b> is usually written <b>えい</b>, and long <b>o</b> usually <b>おう</b>.',
        v: 'rows', d: { cols: ['sound', 'add', 'example', 'meaning'], ct: ['purple', 'blue', 'green', 'gray'], w: '80px 190px 1fr 1fr', rows: [
          ['ā', 'あ', ['おかあさん', 'okāsan'], 'mother'], ['ī', 'い', ['おにいさん', 'onīsan'], 'older brother'], ['ū', 'う', ['くうき', 'kūki'], 'air'],
          ['ē', 'い (sometimes え)', ['せんせい', 'sensei'], 'teacher'], ['ō', 'う (sometimes お)', ['ありがとう', 'arigatō'], 'thank you']],
          note: 'Exceptions such as おおきい (ōkii, big) use お: learn them word by word.' } },
      { at: ['# Small っ: a one-beat pause', 'Double the next consonant: きって kitte', 'きて come · きって stamp'], head: ['小さい「っ」', 'ちいさい「っ」', 'chiisai “tsu”', 'the small tsu'],
        say: 'A <b>small っ</b> is not said as tsu. It is a <b>silent beat</b>: you hold your mouth ready for the next sound, then release it.',
        v: 'beats', d: { words: [[['き', 'て'], 'kite', 'come (please)'], [['き', 'っ', 'て'], 'kitte', 'postage stamp', [1]]],
          note: 'In romaji the pause shows as a <b>double consonant</b>: kitte.' } },
      { at: ['Double the next consonant: きって kitte'], head: ['「っ」のことば', '「っ」のことば', '“tsu” no kotoba', 'words with っ'],
        say: 'More small っ words. Feel the little gap before the next consonant: zas-shi, kip-pu, gak-kō.',
        v: 'beats', d: { words: [[['ざ', 'っ', 'し'], 'zasshi', 'magazine', [1]], [['き', 'っ', 'ぷ'], 'kippu', 'ticket', [1]], [['が', 'っ', 'こ', 'う'], 'gakkō', 'school', [1, 3]]] } },
      { at: ['# Katakana long mark ー', 'コーヒー kōhī · ケーキ kēki'], head: ['長音符「ー」', 'ちょうおんぷ「ー」', 'chōonpu “ー”', 'the long mark'],
        say: 'Katakana uses a simple bar, <b>ー</b>, for every long vowel. In vertical writing the bar turns vertical too.',
        v: 'flow', d: { from: ['コ + ー', '', 'ko + long', 'add one beat'], via: ['ー', 'long mark'], to: ['コー', '', 'kō', 'a long o'], t: 'green',
          chips: ['コーヒー kōhī · coffee', 'ケーキ kēki · cake', 'ビール bīru · beer', 'スーパー sūpā · supermarket'] } },
      { at: ['# Romaji', 'Long vowels: ō or ou · っ: double letter'], head: ['ローマ字の書き方', 'ローマじのかきかた', 'rōmaji no kakikata', 'romaji spelling'],
        say: 'Romaji shows long vowels with a <b>macron</b> (ō) or a doubled letter, and っ as a <b>doubled consonant</b>. Before ch it becomes <b>tch</b>.',
        v: 'rows', d: { cols: ['kana', 'romaji', 'rule'], ct: ['blue', 'purple', 'gray'], w: '1fr 1fr 1.4fr', rows: [
          ['とうきょう', 'Tōkyō / Tokyo', 'macron; signs often drop it'], ['おかあさん', 'okāsan', 'macron on the long a'],
          ['がっこう', 'gakkō', 'っ doubles the k'], ['まっちゃ', 'matcha', 'っ before ch → tch']] } },
      { at: ['Long vowels: ō or ou · っ: double letter', 'きて come · きって stamp'], head: ['クイックゲーム', '', 'kuikku gēmu', 'quick game'],
        say: 'Quick game: read each word with the right <b>timing</b>. Long vowels and pauses count.',
        v: 'flash', d: { items: [['がっこう', 'gakkō'], ['せんせい', 'sensei'], ['きって', 'kitte'], ['おばあさん', 'obāsan'], ['コーヒー', 'kōhī'], ['ざっし', 'zasshi']] } },
      { at: ['# Every kana is one beat', '# Small っ: a one-beat pause'], head: ['まとめ', '', 'matome', 'summary'],
        say: 'Three timing rules: every kana is a beat, a long vowel adds a beat, and a small っ adds a <b>silent</b> beat.',
        v: 'cards', d: { items: [
          { h: 'one kana', t: 'blue', big: '1', n: 'Every normal kana, ん included, is <b>one beat</b>.' },
          { h: 'long vowel', t: 'amber', big: '+1', n: 'あ い う え お or ー after a kana: <b>one more beat</b>.' },
          { h: 'small っ', t: 'red', big: '+1', n: 'A <b>silent</b> beat before a doubled consonant.' }] } }
    ]
  }));

  /* ======================= 8. Look-alikes ======================= */
  S.push(lesson({
    level: 'mid', key: 'm4', id: 'kana-lookalikes', title: 'Day 4: Look-alike Hiragana', pillar: 'Review', file: 'kana-lookalikes.md',
    tag: 'The pairs that trip everyone: さ/ち, ぬ/め, ね/れ/わ, る/ろ, は/ほ and い/り, and the <b>one detail</b> that tells each apart.',
    moral: 'Look at how the last stroke ends: that one detail separates most pairs',
    code: [
      '# Pairs that trip everyone',
      'さ / ち: mirror images',
      'ぬ / め: ぬ ends in a small loop',
      'ね / れ / わ: look at the last stroke',
      'る / ろ: る curls into a loop',
      'は / ほ: ほ has a closed top line',
      'い / り: り has a long right stroke',
      '',
      '# How to tell them apart',
      'Find the one detail that differs',
      'Give each one a hook word: さかな / ちず',
      '',
      '# Spaced review',
      'Review on day 1, day 2, day 4 and day 7',
      'Put the hard pairs at the front of every review'
    ],
    steps: [
      { at: ['# Pairs that trip everyone', 'さ / ち: mirror images'], head: ['さ と ち', '', 'sa to chi', 'sa and chi'],
        say: '<b>さ</b> and <b>ち</b> are near mirror images. The lower curve of さ bulges to the <b>left</b>; the curve of ち bulges to the <b>right</b>.',
        v: 'vs', d: { g: [['さ', 'sa', 'さかな · fish'], ['ち', 'chi', 'ちず · map']], tip: 'さ: the bottom curve bulges <b>left</b>, like a letter c. ち: it bulges <b>right</b>, like a round chin.' } },
      { at: ['ぬ / め: ぬ ends in a small loop'], head: ['ぬ と め', '', 'nu to me', 'nu and me'],
        say: '<b>ぬ</b> and <b>め</b> share the same body. Only ぬ finishes with a <b>small loop</b> at the bottom right.',
        v: 'vs', d: { g: [['ぬ', 'nu', 'いぬ · dog'], ['め', 'me', 'あめ · rain']], tip: 'Loop at the end = ぬ, like a noodle curling at the end. No loop = め.' } },
      { at: ['ね / れ / わ: look at the last stroke'], head: ['ね・れ・わ', '', 'ne, re, wa', 'three in a row'],
        say: 'All three start with the same vertical line. Then: <b>ね</b> ends in a loop, <b>れ</b> kicks out to the right, <b>わ</b> curves back round.',
        v: 'vs', d: { g: [['ね', 'ne', 'loop'], ['れ', 're', 'kick out'], ['わ', 'wa', 'round back']], tip: 'Read the <b>ending</b> of the second stroke: loop (ね), kick (れ) or round (わ).' } },
      { at: ['る / ろ: る curls into a loop'], head: ['る と ろ', '', 'ru to ro', 'ru and ro'],
        say: '<b>る</b> and <b>ろ</b> are one stroke each and identical until the end, where る ties a <b>small loop</b>.',
        v: 'vs', d: { g: [['る', 'ru', 'よる · night'], ['ろ', 'ro', 'いろ · colour']], tip: 'る has a loop like a <b>ru</b>by ring; ろ is an open road.' } },
      { at: ['は / ほ: ほ has a closed top line'], head: ['は と ほ', '', 'ha to ho', 'ha and ho'],
        say: '<b>ほ</b> is は with one more line across the top, so its right part is <b>closed</b> at the top. Four strokes against three.',
        v: 'vs', d: { g: [['は', 'ha', 'はな · flower'], ['ほ', 'ho', 'ほし · star']], tip: 'Count the lines across: one for は, <b>two</b> for ほ.' } },
      { at: ['い / り: り has a long right stroke'], head: ['い と り', '', 'i to ri', 'i and ri'],
        say: 'In <b>い</b> both strokes are short and side by side. In <b>り</b> the right stroke is long and <b>sweeps down</b> past the left one.',
        v: 'vs', d: { g: [['い', 'i', 'いえ · house'], ['り', 'ri', 'りす · squirrel']], tip: 'り has a long tail on the right, like a <b>ri</b>bbon hanging down.' } },
      { at: ['# How to tell them apart', 'Find the one detail that differs', 'Give each one a hook word: さかな / ちず'], head: ['見分け方', 'みわけかた', 'miwakekata', 'telling them apart'],
        say: 'For every pair, name the <b>one detail</b> that differs and tie each kana to a word you already know.',
        v: 'rows', d: { cols: ['pair', 'the detail', 'hook words'], ct: ['purple', 'blue', 'green'], w: '130px 1fr 1fr', rows: [
          ['さ / ち', 'curve bulges left / right', ['さかな / ちず', 'sakana / chizu']], ['ぬ / め', 'end loop / no loop', ['いぬ / あめ', 'inu / ame']],
          ['ね / れ / わ', 'loop / kick / round', ['ねこ / これ / わたし', 'neko / kore / watashi']], ['る / ろ', 'loop / open', ['よる / いろ', 'yoru / iro']],
          ['は / ほ', 'one / two lines across', ['はな / ほし', 'hana / hoshi']]] } },
      { at: ['# Pairs that trip everyone'], head: ['クイックゲーム', '', 'kuikku gēmu', 'quick game'],
        say: 'Hard mode: only look-alikes, all mixed. Say each one before its romaji drops in.',
        v: 'flash', d: { items: [['ち', 'chi'], ['め', 'me'], ['わ', 'wa'], ['ろ', 'ro'], ['ほ', 'ho'], ['り', 'ri'], ['さ', 'sa'], ['ね', 'ne'], ['る', 'ru'], ['ぬ', 'nu'], ['は', 'ha'], ['れ', 're'], ['い', 'i'], ['き', 'ki'], ['こ', 'ko']] } },
      { at: ['# Spaced review', 'Review on day 1, day 2, day 4 and day 7', 'Put the hard pairs at the front of every review'], head: ['復習の計画', 'ふくしゅうのけいかく', 'fukushū no keikaku', 'review plan'],
        say: '<b>Spaced review</b>: meet each kana again after one day, then two, then three. Each gap is a little longer, so memory sets.',
        v: 'rows', d: { cols: ['day', 'new', 'review'], ct: ['purple', 'blue', 'green'], w: '110px 1fr 1fr', rows: [
          ['Day 1', 'あ → そ', '—'], ['Day 2', 'た → ん', 'あ → そ'], ['Day 4', 'timing, look-alikes', 'all hiragana, hard pairs first'], ['Day 7', 'real world', 'everything: hiragana and katakana']],
          note: 'Keep a “hard pile” of the kana you miss, and start every review with it.' } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kana-dakuten': {
      facts: [['濁点 dakuten', 'Two dots ゛: k → g, s → z, t → d, h → b'], ['半濁点 handakuten', 'Small circle ゜: h → p only'],
        ['じ / ぢ', 'Both ji; じ is the usual one'], ['ず / づ', 'Both zu; ず is the usual one'], ['25', 'Marked kana in each script: 20 with ゛, 5 with ゜']],
      pitfalls: ['Reading ば as “ha” because the dots are small: always check the top right corner.', 'Writing ぢ or づ where じ or ず is normal.',
        'Expecting h → b to sound like h: ば is a full b.', 'Leaving the marks off in handwriting: かぎ becomes かき.'],
      uses: ['Reading everyday words such as かぎ, でんき, みず and じかん.', 'Reading katakana loanwords such as パン, バス and ピザ.'],
      interview: [{ q: 'Which row takes both ゛ and ゜?', a: 'The h row: は → ば (ba) with dakuten and は → ぱ (pa) with handakuten.' },
        { q: 'When do you use づ instead of ず?', a: 'Rarely: mainly in words that double つ, such as つづく (tsuzuku), or where a word starting with つ joins another word.' }]
    },
    'kana-yoon': {
      facts: [['拗音 yōon', 'Combined sound: i-column kana + small ゃ ゅ ょ'], ['Beats', 'きゃ is one beat, きや is two'],
        ['sh · ch · j', 'しゃ sha, ちゃ cha, じゃ ja: no extra y in romaji'], ['Size', 'Small kana sit low and take about half a square']],
      pitfalls: ['Writing the small kana full size: しやしん is not a word.', 'Spelling しゃ as “shya” or ちゃ as “chya”.',
        'Saying びょういん with five beats and asking for a beauty salon instead of a hospital.'],
      uses: ['Everyday words: きょう, しゃしん, おちゃ, りょこう.', 'Place names: とうきょう, きょうと.', 'Menus: ぎゅうにゅう (milk), ちゃ (tea).'],
      interview: [{ q: 'How many beats in とうきょう?', a: 'Four: と・う・きょ・う. きょ is one beat and each long vowel adds one.' }]
    },
    'kana-long-tsu': {
      facts: [['長音 chōon', 'Long vowel: one extra beat'], ['えい / おう', 'Usual hiragana spelling of long e and long o'],
        ['促音 sokuon', 'Small っ: a silent beat, a doubled consonant in romaji'], ['ー', 'Katakana long mark'], ['Macron', 'ō, ū: Hepburn mark for long vowels']],
      pitfalls: ['Saying the small っ as “tsu”.', 'Shortening long vowels: おばあさん becomes おばさん.',
        'Using ー in hiragana words; normal hiragana writes the vowel instead.', 'Dropping the doubled letter in romaji (kite for きって).'],
      uses: ['Ordering at a café: コーヒー, ケーキ.', 'Buying tickets (きっぷ) and stamps (きって).', 'Names of family members: おかあさん, おばあさん.'],
      interview: [{ q: 'How do you write a small っ before ch in Hepburn romaji?', a: 'As t: まっちゃ is matcha, not maccha.' }]
    },
    'kana-lookalikes': {
      facts: [['さ / ち', 'Bottom curve bulges left / right'], ['ぬ / め', 'End loop / no loop'], ['ね / れ / わ', 'Loop / kick / round back'],
        ['る / ろ', 'Loop / open'], ['は / ほ', 'One / two lines across'], ['い / り', 'Short pair / long right tail']],
      pitfalls: ['Studying look-alikes on different days so you never compare them.', 'Writing れ and わ the same way in fast handwriting.',
        'Reviewing only in chart order: you then recognise the position, not the shape.'],
      uses: ['Reading handwriting, where small differences get smaller.', 'Reading signs and screens at a glance.'],
      interview: [{ q: 'How do you tell ね, れ and わ apart?', a: 'Same first stroke; look at how the second stroke ends: a loop is ね, a kick out is れ, a curve back round is わ.' }]
    }
  });
})();
