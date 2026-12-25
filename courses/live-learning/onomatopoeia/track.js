/* Japanese Onomatopoeia track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Every example is original. People and companies are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Three families',
      rows: [
        ['擬音語 giongo', 'Real sounds: ザーザー (pouring rain), トントン (a knock), ガチャン (a crash)'],
        ['擬声語 giseigo', 'Voices of people and animals, part of 擬音語: ワンワン, ニャー'],
        ['擬態語 gitaigo', 'Looks and states with no sound: きらきら, にこにこ, ぐったり'],
        ['擬情語 gijōgo', 'Feelings inside, often counted as 擬態語: どきどき, わくわく, いらいら'],
        ['Script', 'Sounds often in katakana, looks and feelings often in hiragana: a habit, not a rule']
      ]
    },
    {
      h: 'Shapes and sound',
      rows: [
        ['ABAB ころころ', 'Repeats or keeps going'],
        ['ABっ ころっ', 'Sudden, once, a quick stop; takes と'],
        ['ABん ころん', 'Once, with a small bounce or echo'],
        ['ABり ころり', 'Once, slow and soft'],
        ['AっBり ぐっすり', 'A strong, settled manner'],
        ['゛ voiced', 'Heavier, bigger, rougher: きらきら → ぎらぎら, さらさら → ざらざら']
      ]
    },
    {
      h: 'Glue words',
      rows: [
        ['〜と + verb', 'How it happens: ふわふわと舞う, ちらっと見る'],
        ['〜する', 'An action or feeling: どきどきする, ほっとする'],
        ['〜だ・です', 'A state: お腹がぺこぺこだ'],
        ['〜の / 〜した + noun', 'Describes a thing: ふわふわのパン, ざらざらした手'],
        ['〜に + なる', 'A result: びしょびしょになる']
      ]
    },
    {
      h: 'Words by topic',
      rows: [
        ['Feelings', 'わくわく excited · どきどき heart racing · いらいら irritated · もやもや unsettled · ほっと relieved'],
        ['Weather', 'ぽつぽつ → しとしと → ザーザー · そよそよ / ビュービュー · ぽかぽか / じりじり · じめじめ / からっと'],
        ['Food texture', 'カリカリ · パリパリ · サクサク · シャキシャキ · ふわふわ · もちもち · ぷるぷる · とろとろ · ねばねば'],
        ['Body', 'ずきずき throbbing · がんがん pounding · きりきり sharp · しくしく dull · ひりひり stinging · くらくら dizzy'],
        ['Into English', 'じろじろ見る stare · ちらっと見る glance · くすくす笑う giggle · とぼとぼ歩く trudge']
      ]
    },
    {
      h: 'At work',
      rows: [
        ['バタバタ → 立て込んでおります', 'Busy, in client mail'],
        ['ざっくり → 概算', 'A rough estimate'],
        ['ぎりぎり → 期限までに', 'Promise the deadline, not the risk'],
        ['サクッと → 手短に / 簡潔に', 'Briefly, in a meeting / in writing'],
        ['ばっちり → 問題ありません / 万全です', 'All set'],
        ['Always fine', 'しっかり · きちんと · はっきり · ゆっくり']
      ]
    }
  ],
  project: {
    title: 'My Onomatopoeia Field Notebook',
    intro: 'Build your own notebook of 30 onomatopoeia you meet in real life: menus, packaging, manga, the weather report, conversations. For each word you record its family, shape, glue and a sentence of your own, so the words become yours rather than a list.',
    steps: [
      '<b>Collect.</b> Over one week, note 30 onomatopoeia from real sources: a menu, a snack bag, a manga page, a forecast, a chat with a friend. Write where you saw each one.',
      '<b>Sort.</b> Tag each word: sound (擬音語), look (擬態語) or feeling (擬情語). Mark the shape (ABAB, ABっ, ABん, ABり, AっBり) and whether it is voiced.',
      '<b>Find the glue.</b> For each word, write which glue it uses in your source (と, する, だ, の/した, に).',
      '<b>Write your own.</b> Make one new sentence per word about your own life, with reading and English meaning.',
      '<b>Map two groups.</b> Draw a mood map for the feeling words and a hardness × moisture map for any food words.',
      '<b>Work check.</b> Pick five casual words and write their formal partners for a client email.',
      '<b>Review.</b> Read the notebook aloud once a week. Cross out words you know cold; add new ones.'
    ],
    starter: [
      '# My onomatopoeia field notebook',
      '',
      '| # | Word | Reading | Where I saw it | Family | Shape | Glue | My sentence | English |',
      '|---|------|---------|----------------|--------|-------|------|-------------|---------|',
      '| 1 | もちもち | mochi-mochi | bakery shelf card | look (擬態語) | ABAB | の | もちもちのパンが好き。 | I love chewy bread. |',
      '| 2 |  |  |  |  |  |  |  |  |',
      '',
      '## Formal partners (for client email)',
      '- バタバタ → 立て込んでおります',
      '- ',
      '',
      '## Mood map (feelings)    ## Texture map (food)'
    ].join('\n'),
    done: [
      'The notebook has 30 words, each with a real source',
      'Every word is tagged with family, shape and glue',
      'Every word has your own sentence with reading and English',
      'You drew one mood map and one texture map',
      'You wrote five casual → formal pairs for work'
    ],
    stretch: [
      'Record yourself reading ten sentences and compare with a native speaker friend.',
      'Translate one manga page’s sound effects and write a small SFX glossary.',
      'Write a shelf card for an imaginary product using a customer word, and explain your choice.'
    ]
  }
};
