/* Hiragana & Katakana in 7 Days track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 14 lessons. Every example is original; romaji is Hepburn. People and companies are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The three scripts and the chart',
      rows: [
        ['Hiragana', 'Rounded; grammar endings, particles, native words: ありがとう'],
        ['Katakana', 'Angular; loanwords, foreign names, sound effects: テレビ, エマ, ドキドキ'],
        ['Kanji', 'Characters with meaning; every kanji can also be written in kana'],
        ['Beat (mora)', 'Each kana is one beat: さ・く・ら = 3; ん is a full beat'],
        ['Chart (gojūon)', 'Rows a k s t n h m y r w + ん; vowels a i u e o; same chart for both kana'],
        ['Stroke order', 'Top to bottom, left to right; across before down when they cross']
      ]
    },
    {
      h: 'Sounds that break the pattern',
      rows: [
        ['し · ち · つ · ふ', 'shi · chi · tsu · fu (not si, ti, tu, hu)'],
        ['じ / ぢ · ず / づ', 'Both ji · both zu; じ and ず are the usual ones'],
        ['Particle は', 'Read wa: これは (kore wa)'],
        ['Particle へ', 'Read e: うちへ (uchi e)'],
        ['Particle を', 'Read o; only used as the object marker: ほんを よむ'],
        ['ら row', 'One light tap of the tongue, no rolling']
      ]
    },
    {
      h: 'Marks, combos and timing',
      rows: [
        ['゛ dakuten', 'k → g, s → z, t → d, h → b: か → が, は → ば'],
        ['゜ handakuten', 'h → p: は → ぱ'],
        ['Small ゃ ゅ ょ', 'i-column kana + small y-kana = one beat: きゃ kya, しゃ sha, ちょ cho, じゅ ju'],
        ['Long vowel', 'Hiragana adds a vowel kana (おかあさん, せんせい, とうきょう); katakana uses ー'],
        ['Small っ / ッ', 'A silent beat, doubled consonant in romaji: きって kitte, ベッド beddo'],
        ['Small ァ ィ ェ ォ', 'New sounds in loanwords: ファ fa, ティ ti, ウェ we']
      ]
    },
    {
      h: 'Look-alikes',
      rows: [
        ['さ / ち', 'Bottom curve bulges left / right'],
        ['ぬ / め · る / ろ', 'Loop at the end / no loop'],
        ['ね / れ / わ', 'Second stroke ends in a loop / kicks out / curves back'],
        ['は / ほ', 'One / two lines across'],
        ['シ / ツ · ン / ソ', 'Short strokes on the left, line goes up / on top, line comes down'],
        ['ク / ケ / タ · ス / ヌ', 'Bend / cross / bend + inner stroke · short kick / cut across']
      ]
    },
    {
      h: 'Real world: signs, typing, forms',
      rows: [
        ['Signs', 'でぐち exit · いりぐち entrance · のりば platform · トイレ toilet'],
        ['Shops', 'セール sale · オフ off · 税込 tax included · 税抜 before tax'],
        ['Typing', 'nn → ん · double consonant → っ · x/l + kana → small kana · - → ー · wo → を · du → づ'],
        ['Convert', 'Space shows kanji choices, Enter accepts, F7 → katakana (Windows IME)'],
        ['Flick input', 'Tap = a-sound; flick left i, up u, right e, down o'],
        ['Forms', 'フリガナ → reading in katakana · ふりがな → in hiragana · one spelling of your name everywhere']
      ]
    }
  ],
  project: {
    title: 'Your 7-Day Kana Pack',
    intro: 'Build a small personal kit that proves you can read and write both kana: a handwritten chart, a deck of word cards, your name in katakana and a set of real-world readings. At the end of day 7 you should read any kana word aloud without romaji.',
    steps: [
      '<b>Write the charts.</b> On days 1–2 and 5–6, write the full hiragana and katakana charts by hand in stroke order, row by row, from memory.',
      '<b>Make 40 word cards.</b> Kana on the front, romaji and English on the back: 20 hiragana words (ねこ, きょう, がっこう ...) and 20 katakana loanwords (コーヒー, ホテル, パソコン ...).',
      '<b>Mark the timing.</b> For each card, write the number of beats and circle any long vowel, small っ or small ゃゅょ.',
      '<b>Keep a hard pile.</b> Every kana you miss goes on a list. Start each daily review with it, and add the look-alike pairs from days 4 and 6.',
      '<b>Write your name.</b> Turn your name into katakana by sound, split it into beats, and fill in a フリガナ field and a ふりがな field.',
      '<b>Read the real world.</b> Find (or invent) five signs, menus or labels and read every kana on them. Write the reading and the meaning.',
      '<b>Type it.</b> Type ten of your cards with a Japanese input method or a phone flick keyboard, including one with ん, one with っ and one katakana word with ー.'
    ],
    starter: [
      '# My 7-day kana pack',
      '',
      '## Charts',
      '- Hiragana chart (46) written from memory: day __',
      '- Katakana chart (46) written from memory: day __',
      '',
      '## Word cards (kana · romaji · English · beats)',
      '- ねこ · neko · cat · 2',
      '- コーヒー · kōhī · coffee · 4',
      '- ...',
      '',
      '## Hard pile',
      '- さ / ち',
      '- シ / ツ',
      '',
      '## My name',
      '- Katakana: ',
      '- Beats: ',
      '- フリガナ: ',
      '- ふりがな: ',
      '',
      '## Real-world readings',
      '1. Sign: ______ → reading ______ → meaning ______',
      '',
      '## Typed (keys I pressed)',
      '- こんにちは → konnnichiha'
    ].join('\n'),
    done: [
      'Both charts written from memory with no more than 3 mistakes each.',
      '40 word cards, each with romaji, English and a correct beat count.',
      'Your name in katakana, split into beats, in both a フリガナ and a ふりがな field.',
      'Five real-world items read and explained.',
      'Ten words typed correctly, including ん, っ and ー.',
      'A timed run through all 92 basic kana in under 4 minutes.'
    ],
    stretch: [
      'Add all 25 marked kana and the 33 small-ゃゅょ combos of each script to your cards.',
      'Read a children’s picture book written mostly in hiragana, out loud.',
      'Write five katakana words with the newer combos (ファ, ティ, ウェ, ディ, フォ).',
      'Teach the シ / ツ / ソ / ン rule to someone else in under one minute.'
    ]
  }
};
