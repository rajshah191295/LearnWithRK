/* Kanji Builder track: "Check yourself" quizzes and Try-it tasks for the Intermediate lessons.
 * Every question, hook and example is original, written for this track. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'kb-phonetic': {
    quiz: [
      { q: 'In 晴 (clear weather), what does 青 do?', o: ['It gives the meaning “blue”', 'It hints at the on reading セイ', 'It is the radical', 'Nothing, it is decoration'], a: 1,
        why: '日 is the meaning part (weather); 青 is the sound part, so 晴 is read セイ (晴天 せいてん).' },
      { q: 'Using the sound part, what is the best guess for the on reading of 板?', o: ['ハン (often バン)', 'モク', 'イタ', 'ジ'], a: 0,
        why: '反 is ハン, so 板 is ハン, and inside words it often voices to バン (黒板 こくばん). いた is its kun reading.' },
      { q: 'Which kanji does NOT follow the ジ reading of its sound part 寺?', o: ['時', '持', '寺', '待'], a: 3,
        why: '待 is read タイ. 時 and 持 keep ジ; 詩 shifts to シ.' },
      { q: '清, 晴 and 請 are all セイ. What tells them apart?', o: ['The stroke count', 'Nothing, they are the same word', 'The meaning part: 氵, 日, 言', 'The kun reading'], a: 2,
        why: 'Same sound part, different meaning parts: 氵 water (清 clean), 日 weather (晴 clear), 言 words (請 request).' }
    ],
    tryit: {
      task: '<b>Guess, then check.</b> Use the sound part to guess the on reading of <b>銅</b>, <b>販</b> and <b>精</b>, and use the meaning part to guess what each is about.',
      hint: 'Sound parts: 同 ドウ, 反 ハン, 青 セイ. Meaning parts: 金 metal, 貝 money (shells were once money), 米 rice.',
      solution: '銅: ドウ, a metal: copper (銅メダル). 販: ハン, about money: selling (販売 はんばい). 精: セイ, about rice: refined, spirit (精神 せいしん).',
      lang: 'notes'
    }
  },
  'kb-hooks': {
    quiz: [
      { q: 'What is the right order to build a memory hook?', o: ['Scene, keyword, split, test', 'Split into parts, keyword per part, short scene, test the next day', 'Copy it 50 times', 'Keyword, test, split, scene'], a: 1,
        why: 'Split into parts, give each part one fixed keyword, make a short odd scene, then test it the next day.' },
      { q: 'Which hook is strongest for 男 (man: 田 + 力)?', o: ['田 plus 力 equals man.', 'Field. Power. Man.', 'You watch a man drag a plough through a muddy field, all power and sweat.', 'It is a common kanji.'], a: 2,
        why: 'A strong hook is a scene with movement and feeling that you can picture.' },
      { q: 'What is the honest way to treat a memory hook?', o: ['As a memory aid, not as word history', 'As the true origin of the kanji', 'As something to quote in an essay', 'As a rule for stroke order'], a: 0,
        why: 'Hooks help you remember. The real origin (字源) is often different: check a good dictionary for that.' },
      { q: 'A hook for 炎 has failed twice in review. What should you do?', o: ['Stare at it longer', 'Skip it forever', 'Copy it 20 times', 'Make a new, odder scene'], a: 3,
        why: 'A hook that keeps failing needs a new scene, not more staring.' }
    ],
    tryit: {
      task: '<b>Make your own hooks.</b> Write a short, odd scene for each: <b>好</b> (like: 女 woman + 子 child), <b>畑</b> (farm field: 火 fire + 田 field) and <b>岩</b> (rock: 山 + 石).',
      hint: 'One fixed keyword per part, then add movement, a feeling and yourself.',
      solution: '好: a woman lifts a laughing child into the air: she loves it, like. 畑: you walk past a field still warm after a fire, ready for vegetables: a farm field. 岩: a stone so big it sits on a mountain top like a crown: rock.',
      lang: 'notes'
    }
  },
  'kb-readings': {
    quiz: [
      { q: 'In a word of two kanji such as 学校, which reading is usually used?', o: ['Kun, kun', 'On, on', 'Kun, on', 'No reading'], a: 1,
        why: 'Compounds usually take on readings: がっこう (gak + kō).' },
      { q: 'How is 高い read?', o: ['コウい', 'たかい', 'こうい', 'たか'], a: 1,
        why: 'A kana ending (送り仮名) signals the kun reading: たか + い.' },
      { q: 'Which word is read as a whole, not kanji by kanji?', o: ['今日 (きょう)', '火山 (かざん)', '電車 (でんしゃ)', '山登り (やまのぼり)'], a: 0,
        why: '今日 is a 熟字訓: read きょう as a whole word.' },
      { q: '本屋 (ほんや, bookshop) is on + kun. What is this pattern called?', o: ['湯桶読み', '熟字訓', '重箱読み', '送り仮名'], a: 2,
        why: '重箱読み is on + kun, named after 重箱 (じゅうばこ). 湯桶読み is kun + on.' }
    ],
    tryit: {
      task: '<b>Read with the rules.</b> Read each word and say which rule you used: <b>火山</b>, <b>生まれる</b>, <b>水</b>, <b>人口</b>, <b>大人</b>.',
      hint: 'Two kanji → on. Kana ending → kun. Alone → kun. And watch for a word read as a whole.',
      solution: '火山 かざん (two kanji → on) · 生まれる うまれる (kana ending → kun) · 水 みず (alone → kun) · 人口 じんこう (two kanji → on) · 大人 おとな (read as a whole: 熟字訓).',
      lang: 'notes'
    }
  }
});
