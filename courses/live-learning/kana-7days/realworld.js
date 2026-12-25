/* Hiragana & Katakana in 7 Days track: Real world lessons (level 'pro', day 7): reading signs and menus in Japan,
 * typing kana on a computer and a phone, and writing your name and readings on forms at work.
 * Uses the shared engine from core.js (window.TKANA). Every step paints its full end state.
 * The station, café, shop, company and people are fictional; prices are example figures checked below.
 * Keyboard notes describe the common romaji input of Japanese IMEs (Microsoft IME, Google Japanese Input) and
 * the standard 12-key flick layout on phones.
 * CSS: realworld.css (every class and id starts with tkana7days-). */
(function () {
  'use strict';
  var T = window.TKANA, lesson = T.lesson;
  var S = [];

  /* ======================= 12. Signs and menus ======================= */
  var MENU = [['コーヒー', 'kōhī', 'coffee', 400], ['カフェラテ', 'kafe rate', 'café latte', 480], ['チーズケーキ', 'chīzu kēki', 'cheesecake', 520], ['サンドイッチ', 'sandoitchi', 'sandwich', 650]];
  var ORDER = MENU[0][3] + MENU[2][3];
  if (ORDER !== 920) T.fail('kana-real-signs', 'order total drifted');
  var SALE = { was: 2000, off: 30 };
  SALE.now = SALE.was * (100 - SALE.off) / 100;
  if (SALE.now !== 1400) T.fail('kana-real-signs', 'sale price drifted');
  var yen = function (n) { return n.toLocaleString('en-US') + '円'; };
  var STATION = {
    title: '駅 · Station', dark: true,
    lines: [[['こもれび', 'name']], [['木漏れ日 · Komorebi', '']], [['← ', ''], ['みなと', 'prev'], ['　　·　　', ''], ['さかした', 'next'], [' →', '']]],
    keys: { name: ['Station name', 'blue', 'The big line is <b>hiragana</b>: こ・も・れ・び, komorebi. Kanji and romaji sit under it.'],
      prev: ['Previous station', 'green', 'みなと (minato): the stop on the left.'], next: ['Next station', 'amber', 'さかした (sakashita): the stop on the right.'] }
  };
  var CAFE = {
    title: 'カフェ こもれび · メニュー',
    lines: MENU.map(function (m, k) { return [[m[0], 'm' + k], ['　' + yen(m[3]), '']]; }).concat([[['ホット', 'hot'], [' / ', ''], ['アイス', 'ice']]]),
    keys: { m0: ['コーヒー', 'blue', 'kō-hī: <b>coffee</b>. ー marks the long vowels.'], m1: ['カフェラテ', 'green', 'ka-fe ra-te: <b>café latte</b>. フェ is a small-vowel combo.'],
      m2: ['チーズケーキ', 'amber', 'chī-zu kē-ki: <b>cheesecake</b>.'], m3: ['サンドイッチ', 'purple', 'san-do-it-chi: <b>sandwich</b>. ッ before チ.'],
      hot: ['ホット', 'red', 'hotto: <b>hot</b>.'], ice: ['アイス', 'blue', 'aisu: <b>iced</b> (also ice cream on its own).'] }
  };
  S.push(lesson({
    level: 'pro', key: 'p1', id: 'kana-real-signs', title: 'Day 7: Reading Real Signs and Menus', pillar: 'Real world', file: 'kana-signs.md',
    tag: 'Put the week to work on a <b>station sign</b>, a <b>café menu</b> and a <b>sale notice</b>: read the kana, skip the kanji, and use context for the rest.',
    moral: 'Read the kana you know, skip the kanji, and let context do the rest',
    code: [
      '# Use what you know',
      'Read the kana, skip the kanji, guess from context',
      '',
      '# Station signs',
      'The station name is shown big in hiragana',
      'Arrows point to the previous and next stations',
      'でぐち exit · いりぐち entrance · のりば boarding area',
      '',
      '# Café menu',
      'Most items are katakana loanwords',
      'ホット hot · アイス iced',
      'Add up: コーヒー 400円 + チーズケーキ 520円 = 920円',
      '',
      '# Shop notices',
      'セール sale · 30%オフ 30% off',
      'ぜいこみ (税込): tax included in the price',
      '',
      '# When you are stuck',
      'Ask: これは なんですか (What is this?)'
    ],
    steps: [
      { at: ['# Station signs', 'The station name is shown big in hiragana'], head: ['駅の看板', 'えきのかんばん', 'eki no kanban', 'a station sign'],
        say: 'On many station name boards the <b>biggest</b> line is hiragana. Two days of study and you can read the name: こ・も・れ・び.',
        v: 'board', d: { title: STATION.title, dark: true, lines: STATION.lines, keys: STATION.keys, on: ['name'] } },
      { at: ['Arrows point to the previous and next stations'], head: ['となりの駅', 'となりのえき', 'tonari no eki', 'the stations either side'],
        say: 'Under the name, arrows show the <b>stations either side</b>, also in kana. Handy for checking you are going the right way.',
        v: 'board', d: { title: STATION.title, dark: true, lines: STATION.lines, keys: STATION.keys, on: ['name', 'prev', 'next'] } },
      { at: ['でぐち exit · いりぐち entrance · のりば boarding area'], head: ['よく見ることば', 'よくみることば', 'yoku miru kotoba', 'words you see everywhere'],
        say: 'Signs usually print these in kanji, often with English. Learn their <b>kana readings</b> and you can ask for them out loud.',
        v: 'rows', d: { cols: ['on the sign', 'reading', 'meaning'], ct: ['gray', 'blue', 'green'], w: '1fr 1.2fr 1.2fr', rows: [
          ['出口', ['でぐち', 'deguchi'], 'exit'], ['入口', ['いりぐち', 'iriguchi'], 'entrance'], ['乗り場', ['のりば', 'noriba'], 'boarding area, platform'],
          ['トイレ', ['トイレ', 'toire'], 'toilet'], ['お手洗い', ['おてあらい', 'otearai'], 'restroom (polite)']] } },
      { at: ['# Café menu', 'Most items are katakana loanwords'], head: ['カフェのメニュー', '', 'kafe no menyū', 'a café menu'],
        say: 'A café menu is <b>mostly katakana</b>. Sound each item out slowly and the English is right there.',
        v: 'board', d: { title: CAFE.title, lines: CAFE.lines, keys: CAFE.keys, on: ['m0', 'm2'] } },
      { at: ['Most items are katakana loanwords', 'ホット hot · アイス iced'], head: ['メニューを読む', 'メニューをよむ', 'menyū o yomu', 'reading the menu'],
        say: 'Two more items, and the question every café asks: <b>ホット</b> or <b>アイス</b>, hot or iced?',
        v: 'board', d: { title: CAFE.title, lines: CAFE.lines, keys: CAFE.keys, on: ['m1', 'm3', 'hot', 'ice'] } },
      { at: ['Add up: コーヒー 400円 + チーズケーキ 520円 = 920円'], head: ['注文する', 'ちゅうもんする', 'chūmon suru', 'ordering'],
        say: 'You order a coffee and a cheesecake. Read the prices and add them up: <b>920円</b>.',
        v: 'rows', d: { cols: ['item', 'reading', 'price (yen)'], ct: ['green', 'purple', 'amber'], w: '1.3fr 1fr 120px', rows: [
          [MENU[0][0], MENU[0][1], yen(MENU[0][3])], [MENU[2][0], MENU[2][1], yen(MENU[2][3])], [['合計', 'gōkei · total'], '—', yen(ORDER)]], on: 2,
          note: 'To order, point and say: <b>これを ください</b> (kore o kudasai, this one, please).' } },
      { at: ['# Shop notices', 'セール sale · 30%オフ 30% off', 'ぜいこみ (税込): tax included in the price'], head: ['セールのお知らせ', 'セールのおしらせ', 'sēru no oshirase', 'a sale notice'],
        say: 'A shop notice: <b>セール</b> sale, <b>30%オフ</b>, and a price with 税込 (zeikomi), meaning tax is <b>included</b>.',
        v: 'board', d: { title: 'セール · 30%オフ', lines: [[['セール', 'sale'], ['　', ''], [SALE.off + '%オフ', 'off']], [['ジャケット　', ''], [yen(SALE.was) + ' → ' + yen(SALE.now), 'price']], [['(税込)', 'tax']], [['ポイントカード', 'card'], [' あります', '']]],
          keys: { sale: ['セール', 'red', 'sēru: <b>sale</b>.'], off: ['オフ', 'amber', 'ofu: <b>off</b>. 30% off 2,000円 is 1,400円.'],
            price: ['Price', 'blue', yen(SALE.was) + ' → ' + yen(SALE.now) + '.'], tax: ['税込 zeikomi', 'green', 'Tax <b>included</b>. 税抜 (zeinuki) means tax is added at the till.'],
            card: ['ポイントカード', 'purple', 'pointo kādo: a <b>points card</b>. The till will ask if you have one.'] }, on: ['sale', 'off', 'tax', 'card'] } },
      { at: ['# Use what you know', 'Read the kana, skip the kanji, guess from context', '# When you are stuck', 'Ask: これは なんですか (What is this?)'], head: ['読み方のコツ', 'よみかたのコツ', 'yomikata no kotsu', 'reading strategy'],
        say: 'A strategy for real life: read every kana, <b>skip</b> the kanji, guess from the place and the pictures, and <b>ask</b> when you need to.',
        v: 'cards', d: { cols: 4, items: [
          { h: '1 · read', t: 'blue', big: 'カナ', n: 'Sound out <b>every</b> kana, slowly.' },
          { h: '2 · skip', t: 'gray', big: '漢字', n: 'Do not stop at kanji: <b>keep going</b>.' },
          { h: '3 · guess', t: 'amber', big: '?', n: 'Use the place, the price, the picture.' },
          { h: '4 · ask', t: 'green', s: ['これは なんですか', '', 'kore wa nan desu ka', 'What is this?'] }] } },
      { at: ['でぐち exit · いりぐち entrance · のりば boarding area', 'セール sale · 30%オフ 30% off'], head: ['クイックゲーム', '', 'kuikku gēmu', 'quick game'],
        say: 'Quick game: words from today’s signs and menus. Read, then check the meaning.',
        v: 'flash', d: { items: [['でぐち', 'deguchi · exit'], ['いりぐち', 'iriguchi · entrance'], ['のりば', 'noriba · platform'], ['セール', 'sēru · sale'], ['メニュー', 'menyū · menu'], ['アイス', 'aisu · iced']] } }
    ]
  }));

  /* ======================= 13. Typing kana ======================= */
  S.push(lesson({
    level: 'pro', key: 'p2', id: 'kana-typing', title: 'Typing Kana on a Keyboard and a Phone', pillar: 'Real world', file: 'kana-typing.md',
    tag: 'How people really type Japanese at work: <b>romaji input</b> on a computer, the keys for ん, っ and ー, kanji conversion, and <b>flick input</b> on a phone.',
    moral: 'Type the kana spelling, not the sound: nn for ん, double letters for っ',
    code: [
      '# Romaji input on a computer',
      'Switch the input method (IME) to Japanese',
      'Type romaji: s u → す · s h i (or s i) → し',
      '',
      '# Tricky keys',
      'n n → ん (needed before a vowel or n)',
      'Double consonant → っ: k i t t e → きって',
      'x or l + kana → small: x t u → っ · l y a → ゃ',
      '- → ー (the long mark)',
      'F7 turns the line into katakana (Windows)',
      '',
      '# Convert',
      'Space: show kanji choices · Enter: accept',
      '',
      '# Phones: flick input',
      'Tap あ = あ · flick left い · up う · right え · down お',
      'A separate key adds ゛ ゜ or makes a kana small',
      '',
      '# Spell it the kana way',
      'Particles: は → h a · を → w o · へ → h e',
      'ぢ → d i · づ → d u · long o → o u'
    ],
    steps: [
      { at: ['# Romaji input on a computer', 'Switch the input method (IME) to Japanese', 'Type romaji: s u → す · s h i (or s i) → し'], head: ['ローマ字入力', 'ローマじにゅうりょく', 'rōmaji nyūryoku', 'romaji input'],
        say: 'Switch the input method to Japanese and type <b>romaji</b>: each finished syllable turns into a kana as you type.',
        v: 'keys', d: { groups: [[['s', 'u'], 'す'], [['s', 'h', 'i'], 'し']], screen: 'すし', note: 'し also comes from <b>si</b>, and ち from <b>ti</b>: fewer keys.' } },
      { at: ['n n → ん (needed before a vowel or n)'], head: ['「ん」の入力', '「ん」のにゅうりょく', '“n” no nyūryoku', 'typing ん'],
        say: 'Type <b>nn</b> for ん. A single n before a vowel joins it: konichiha gives こにちは. In こんにちは the ん comes before に, so you need nn.',
        v: 'keys', d: { groups: [[['k', 'o'], 'こ'], [['n', 'n'], 'ん'], [['n', 'i'], 'に'], [['t', 'i'], 'ち'], [['h', 'a'], 'は']], screen: 'こんにちは',
          note: 'Greeting: こんにちは ends in the particle は, so type <b>ha</b>, not wa.' } },
      { at: ['Double consonant → っ: k i t t e → きって', 'x or l + kana → small: x t u → っ · l y a → ゃ'], head: ['「っ」と小さい字', '「っ」とちいさいじ', '“tsu” to chiisai ji', 'っ and small kana'],
        say: '<b>Double the consonant</b> for っ: kitte → きって. Combos type as one: sha → しゃ. For a lone small kana, put <b>x</b> or <b>l</b> first.',
        v: 'keys', d: { groups: [[['k', 'i'], 'き'], [['t', 't', 'e'], 'って'], [['s', 'h', 'a'], 'しゃ'], [['x', 't', 'u'], 'っ']], screen: 'きって · しゃ · っ' } },
      { at: ['- → ー (the long mark)', 'F7 turns the line into katakana (Windows)'], head: ['カタカナの入力', 'カタカナのにゅうりょく', 'katakana no nyūryoku', 'typing katakana'],
        say: 'The <b>minus key</b> gives ー. Type the word in kana, then press <b>F7</b> on Windows or pick the katakana from the choices.',
        v: 'keys', d: { groups: [[['k', 'o'], 'こ'], [['-'], 'ー'], [['h', 'i'], 'ひ'], [['-'], 'ー'], [['F7'], 'コーヒー']], screen: 'コーヒー' } },
      { at: ['# Convert', 'Space: show kanji choices · Enter: accept'], head: ['変換', 'へんかん', 'henkan', 'conversion'],
        say: 'Press <b>Space</b> to turn kana into kanji. Several words can share a reading, so check the choice before you press <b>Enter</b>.',
        v: 'flow', d: { from: ['かいぎ', '', 'kaigi', 'typed in kana'], via: ['Space', 'convert'], to: ['会議', 'かいぎ', 'kaigi', 'meeting'], t: 'blue',
          chips: ['会議 · meeting', '懐疑 · doubt', 'かいぎ · keep kana'], note: 'Most people type kana and convert: you never need to “draw” a kanji.' } },
      { at: ['# Phones: flick input', 'Tap あ = あ · flick left い · up う · right え · down お'], head: ['フリック入力', 'フリックにゅうりょく', 'furikku nyūryoku', 'flick input'],
        say: 'Phone keyboards have one key per row. <b>Tap</b> for the a-sound, or <b>flick</b> left, up, right or down for i, u, e, o.',
        v: 'flick', d: { ring: ['あ', 'い', 'う', 'え', 'お'], on: 2, out: 'う', note: 'Same order every time: left i, up u, right e, down o.' } },
      { at: ['Tap あ = あ · flick left い · up う · right え · down お', 'A separate key adds ゛ ゜ or makes a kana small'], head: ['か行のキー', 'かぎょうのキー', 'ka-gyō no kī', 'the K key'],
        say: 'Every row key works the same way: on the か key, flick <b>left</b> for き. Then a separate key adds ゛ to make ぎ, or shrinks a kana.',
        v: 'flick', d: { ring: ['か', 'き', 'く', 'け', 'こ'], on: 1, out: 'き → ぎ', note: 'Learn one key and you know them all: the chart order is the keyboard.' } },
      { at: ['# Spell it the kana way', 'Particles: は → h a · を → w o · へ → h e', 'ぢ → d i · づ → d u · long o → o u'], head: ['よくある入力ミス', 'よくあるにゅうりょくミス', 'yoku aru nyūryoku misu', 'common typing slips'],
        say: 'The keyboard wants the <b>kana spelling</b>, not the sound: wo for を, du for づ, and ou for a long o such as とうきょう.',
        v: 'pairs', d: { items: [
          [['こにちは', '', 'typed konichiha', 'missing ん'], ['こんにちは', '', 'typed konnnichiha', 'hello'], 'Type <b>nn</b> when ん comes before a vowel or n.'],
          [['ほんお よむ', '', 'typed hon o yomu', 'お instead of を'], ['ほんを よむ', '', 'typed hon wo yomu', 'read a book'], 'The particle を is typed <b>wo</b>.'],
          [['つずく', '', 'typed tsuzuku', 'ず instead of づ'], ['つづく', '', 'typed tsuduku', 'to continue'], 'づ is typed <b>du</b>, ぢ is <b>di</b>.']] } },
      { at: ['ぢ → d i · づ → d u · long o → o u'], head: ['仕事のチャット', 'しごとのチャット', 'shigoto no chatto', 'work chat'],
        say: 'Three phrases you will type every day at work. Notice the long vowels typed as <b>ou</b>.',
        v: 'cards', d: { items: [
          { h: 'otsukaresamadesu', t: 'blue', s: ['おつかれさまです', '', 'otsukaresama desu', 'Thanks for your hard work (greeting at work)'] },
          { h: 'ryoukaidesu', t: 'green', s: ['りょうかいです', '', 'ryōkai desu', 'Understood.'] },
          { h: 'yoroshikuonegaishimasu', t: 'amber', s: ['よろしくおねがいします', '', 'yoroshiku onegai shimasu', 'Thank you in advance; I look forward to working with you.'] }],
          note: 'Type <b>ryoukai</b>, not ryōkai: the keyboard needs the vowel kana う.' } }
    ]
  }));

  /* ======================= 14. Names and forms at work ======================= */
  var NAMES = [['Emma Clark', 'エマ・クラーク', 'e-ma · ku-ra-ー-ku'], ['Tom Baker', 'トム・ベーカー', 'to-mu · be-ー-ka-ー'],
    ['Sofia Rossi', 'ソフィア・ロッシ', 'so-fi-a · ro-ッ-shi'], ['Lucas Martin', 'ルーカス・マーティン', 'ru-ー-ka-su · ma-ー-ti-n']];
  NAMES.forEach(function (n) { if (n[1].indexOf('・') < 0) T.fail('kana-at-work', 'name needs a middle dot: ' + n[0]); });
  S.push(lesson({
    level: 'pro', key: 'p3', id: 'kana-at-work', title: 'Your Name, Forms and Readings at Work', pillar: 'Real world', file: 'kana-at-work.md',
    tag: 'Write your <b>name in katakana</b>, fill in フリガナ fields on Japanese forms, and keep one spelling on cards, emails and chat.',
    moral: 'Pick one katakana spelling for your name and use it everywhere',
    code: [
      '# Your name in katakana',
      'Foreign names are written in katakana',
      'Follow the sound, not the spelling',
      'Emma Clark → エマ・クラーク',
      'The dot ・ separates the given name and family name',
      '',
      '# Forms: reading fields',
      'フリガナ: write the reading in katakana',
      'ふりがな: write the reading in hiragana',
      'Japanese names need a reading too: 佐藤 健 → サトウ ケン',
      '',
      '# Business cards and email',
      'Card: name in katakana and English',
      'Use the same spelling every time',
      '',
      '# Ask, do not guess',
      'Check the spelling your company already uses'
    ],
    steps: [
      { at: ['# Your name in katakana', 'Foreign names are written in katakana', 'Emma Clark → エマ・クラーク'], head: ['名前をカタカナで', 'なまえをカタカナで', 'namae o katakana de', 'your name in katakana'],
        say: 'Foreign names go into <b>katakana</b> by sound. Emma Clark (a fictional new hire) becomes <b>エマ・クラーク</b>.',
        v: 'flow', d: { from: ['Emma Clark', '', '', 'English spelling'], via: ['by sound', 'add vowels, ー'], to: ['エマ・クラーク', '', 'Ema Kurāku', 'katakana'], t: 'green',
          chips: ['エ・マ', 'ク・ラ・ー・ク'], note: 'The dot <b>・</b> separates the given name from the family name.' } },
      { at: ['Follow the sound, not the spelling'], head: ['音で考える', 'おとでかんがえる', 'oto de kangaeru', 'think in sounds'],
        say: 'Follow the <b>sound</b>: the c in Clark is a k sound, the l becomes r, and the long ar becomes <b>ー</b>.',
        v: 'rows', d: { cols: ['sound in Clark', 'katakana', 'why'], ct: ['gray', 'green', 'blue'], w: '1fr 1fr 1.6fr', rows: [
          ['cl-', 'クラ', 'k + vowel u, then l → r with a'], ['-ar-', 'ー', 'long vowel → long mark'], ['-k', 'ク', 'final consonant + u']] } },
      { at: ['Follow the sound, not the spelling', 'The dot ・ separates the given name and family name'], head: ['名前の例', 'なまえのれい', 'namae no rei', 'more names'],
        say: 'More fictional colleagues. Notice <b>ー</b> for long sounds, <b>ッ</b> for the double s in Rossi, and ティ for the ti in Martin.',
        v: 'rows', d: { cols: ['name (English)', 'katakana', 'beats'], ct: ['gray', 'green', 'purple'], w: '1fr 1.2fr 1.4fr',
          rows: NAMES.map(function (n) { return [n[0], n[1], n[2]]; }) } },
      { at: ['# Forms: reading fields', 'フリガナ: write the reading in katakana'], head: ['申込書', 'もうしこみしょ', 'mōshikomisho', 'a sign-up form'],
        say: 'Japanese forms ask for the <b>reading</b> of your name in a field labelled フリガナ. Emma writes her name in katakana there.',
        v: 'form', d: { title: '会員登録 · Member sign-up (Komorebi Co-working)', on: 1, fields: [
          ['お名前 · Name', 'Emma Clark', ''], ['フリガナ', 'エマ クラーク', 'the reading, in katakana'], ['会社名 · Company', 'ミナモシステムズ', 'Minamo Systems']] } },
      { at: ['フリガナ: write the reading in katakana', 'ふりがな: write the reading in hiragana'], head: ['フリガナとふりがな', '', 'furigana to furigana', 'which script?'],
        say: 'The label tells you the script: <b>フリガナ</b> in katakana means answer in katakana; <b>ふりがな</b> in hiragana means answer in hiragana.',
        v: 'cards', d: { items: [
          { h: 'label in katakana', t: 'green', big: 'フリガナ', n: 'Write <b>エマ クラーク</b>' },
          { h: 'label in hiragana', t: 'blue', big: 'ふりがな', n: 'Write <b>えま くらーく</b>' }],
          note: 'Match the script of the label: a small detail that shows care.' } },
      { at: ['Japanese names need a reading too: 佐藤 健 → サトウ ケン'], head: ['日本人の名前', 'にほんじんのなまえ', 'nihonjin no namae', 'Japanese names'],
        say: 'Japanese colleagues fill in the same field, because kanji names can have <b>several readings</b>. The reading field removes the guesswork.',
        v: 'form', d: { title: '会員登録 · Member sign-up (Komorebi Co-working)', on: 1, fields: [
          ['お名前 · Name', '佐藤 健', 'a fictional colleague'], ['フリガナ', 'サトウ ケン', 'satō ken'], ['会社名 · Company', 'ミナモシステムズ', 'same company']],
          note: 'When you file contacts, sort by the <b>reading</b>, not the kanji.' } },
      { at: ['# Business cards and email', 'Card: name in katakana and English'], head: ['名刺', 'めいし', 'meishi', 'a business card'],
        say: 'On a Japanese <b>business card</b> (名刺, meishi) your name appears in katakana and in English, so people can read and say it.',
        v: 'board', d: { title: 'ミナモシステムズ株式会社', lines: [[['営業部', 'dept'], [' · Sales', '']], [['エマ・クラーク', 'kana']], [['Emma Clark', 'en']], [['emma.clark@minamo.example', '']]],
          keys: { kana: ['Katakana name', 'green', 'How colleagues will <b>read and say</b> your name.'], en: ['English name', 'blue', 'For email and overseas partners.'],
            dept: ['営業部 eigyōbu', 'amber', 'The sales department.'] }, on: ['kana', 'en', 'dept'] } },
      { at: ['Use the same spelling every time'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common mistakes'],
        say: 'Small slips cause real problems: a missing <b>ー</b>, the wrong script in a reading field, or two spellings of one name across systems.',
        v: 'pairs', d: { items: [
          [['クラク', '', 'kuraku', 'long mark missing'], ['クラーク', '', 'kurāku', 'Clark'], 'The long ar needs <b>ー</b>: without it the name sounds clipped.'],
          [['フリガナ: えま', '', 'hiragana in a katakana field', ''], ['フリガナ: エマ', '', 'katakana, as the label asks', ''], 'Match the script of the label.'],
          [['デビッド / デイビッド', '', 'two spellings in two systems', ''], ['デイビッド', '', 'one spelling everywhere', ''], 'Pick one and use it on the card, email and HR system.']] } },
      { at: ['# Ask, do not guess', 'Check the spelling your company already uses'], head: ['聞いてみよう', 'きいてみよう', 'kiite miyō', 'just ask'],
        say: 'Not sure how a colleague writes their name? <b>Ask</b>. And check what HR and your card already say before you choose.',
        v: 'cards', d: { items: [
          { h: 'ask about a name', t: 'blue', s: ['お名前はカタカナでどう書きますか', 'おなまえはカタカナでどうかきますか', 'onamae wa katakana de dō kakimasu ka', 'How do you write your name in katakana?'] },
          { h: 'confirm a reading', t: 'green', s: ['この読み方で合っていますか', 'このよみかたであっていますか', 'kono yomikata de atte imasu ka', 'Is this reading correct?'] }],
          note: 'People are glad you asked: a correct name builds trust from day one.' } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kana-real-signs': {
      facts: [['駅名標 ekimeihyō', 'Station name board; the name is often biggest in hiragana'], ['でぐち · いりぐち', 'Exit · entrance (出口 · 入口)'],
        ['のりば', 'Boarding area or platform (乗り場)'], ['税込 zeikomi', 'Tax included in the price'], ['税抜 zeinuki', 'Price before tax']],
      pitfalls: ['Stopping at the first kanji instead of reading the kana around it.', 'Reading katakana letter by letter in English instead of sound by sound.',
        'Assuming a price without 税込 already includes tax: check the label or ask.'],
      uses: ['Finding exits, platforms and toilets in stations.', 'Ordering in cafés and restaurants from katakana menus.', 'Reading sale notices and price tags in shops.'],
      interview: [{ q: 'You see 30%オフ on a 2,000円 item. What do you pay?', a: '1,400円: 30% of 2,000 is 600, so 2,000 − 600 = 1,400 (check whether the price includes tax).' }]
    },
    'kana-typing': {
      facts: [['IME', 'Input method editor: turns romaji keystrokes into kana and kanji'], ['nn', 'Types ん'], ['x / l', 'Prefix for a small kana: xtu → っ, lya → ゃ'],
        ['Space · Enter', 'Convert to kanji · accept'], ['F7', 'Convert to full-width katakana (Windows IME)'], ['Flick', 'Phone input: tap = a, left i, up u, right e, down o']],
      pitfalls: ['Typing konichiha and getting こにちは.', 'Typing o for the particle を (use wo).', 'Typing a macron long vowel; type the vowel kana (ou, ei).',
        'Accepting the first kanji choice without checking it.'],
      uses: ['Writing work chat and email in Japanese.', 'Searching in Japanese on websites and maps.', 'Typing names and addresses on Japanese forms.'],
      interview: [{ q: 'How do you type とうきょう on a romaji keyboard?', a: 'toukyou: the long vowels are typed as the kana う, not as a macron.' }]
    },
    'kana-at-work': {
      facts: [['フリガナ / ふりがな', 'Reading field: answer in the script of the label'], ['・', 'Middle dot between given name and family name in katakana'],
        ['名刺 meishi', 'Business card; name in katakana and English for foreign staff'], ['Reading', 'Kanji names need one too: 佐藤 → サトウ']],
      pitfalls: ['Spelling your name differently on your card, in email and in HR systems.', 'Writing hiragana in a フリガナ field.',
        'Copying English spelling letter by letter (クラク for Clark).', 'Guessing a colleague’s reading instead of asking.'],
      uses: ['Onboarding forms, bank and phone contracts in Japan.', 'Business cards and email signatures.', 'Contact lists sorted by reading.'],
      interview: [{ q: 'A form says ふりがな. Which script do you use?', a: 'Hiragana, to match the label. フリガナ in katakana asks for katakana.' }]
    }
  });
})();
