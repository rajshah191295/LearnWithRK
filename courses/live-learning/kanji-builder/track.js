/* Kanji Builder track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. Memory hooks are our own memory aids, not word history; readings and the 常用漢字
 * count are general knowledge. Check the official JLPT website for test details. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Parts and radicals',
      rows: [
        ['Parts', 'Most kanji = 2–3 parts: 林 = 木 + 木 · 休 = 亻 + 木 · 明 = 日 + 月'],
        ['Side forms', '人 → 亻 · 水 → 氵 · 手 → 扌 · 心 → 忄'],
        ['Radical · 部首', 'The part a dictionary files a kanji under; often hints at the meaning'],
        ['Seven positions', 'へん left · つくり right · かんむり top · あし bottom · たれ top + left · にょう left + bottom · かまえ around'],
        ['Families', '氵 water (海 池 泳) · 言 words (話 語 読) · 艹 plants (花 茶 薬)'],
        ['Careful', 'A hint, not a rule: 洋 also means Western; 問 is filed under 口']
      ]
    },
    {
      h: 'Stroke order',
      rows: [
        ['1 · top → bottom', '三'],
        ['2 · left → right', '川'],
        ['3 · across before down', '十 · 木'],
        ['4 · outside, inside, close', '口 · 日: the bottom line closes the box'],
        ['5 · piercing line last', '中'],
        ['Trap', '右 starts with ノ · 左 starts with 一']
      ]
    },
    {
      h: 'Readings',
      rows: [
        ['Sound part', '晴 清 精 静 請 → セイ (青) · 坂 板 飯 → ハン (反) · not always: 待 タイ'],
        ['On · 音読み', 'Chinese-based, katakana in dictionaries; usual in compounds: 火山 かざん'],
        ['Kun · 訓読み', 'Native word, hiragana; with a kana ending or alone: 高い · 水'],
        ['Mixed', '重箱読み on + kun (本屋) · 湯桶読み kun + on (手帳)'],
        ['Whole-word readings', '今日 きょう · 大人 おとな · 明日 あした']
      ]
    },
    {
      h: 'Hooks, compounds, look-alikes',
      rows: [
        ['Hook in 4 steps', 'Split · one keyword per part · short odd scene · test the next day'],
        ['Our hooks', '困 tree boxed in · 鳴 bird’s open mouth · 岩 stone on a mountain · 炎 fire on fire'],
        ['Compound patterns', 'Similar (森林) · opposite (売買) · describer + thing (青空) · action + object (読書) · negative first (無料)'],
        ['Negative kanji', '不 not · 無 without · 未 not yet · 非 non-'],
        ['Look-alikes', '未 / 末 · 土 / 士 · 大 / 太 / 犬 · 人 / 入 · 待 / 持 / 時']
      ]
    },
    {
      h: 'Review and real life',
      rows: [
        ['Spaced review', 'Gaps 1 → 3 → 7 → 14 → 30 days: reviews on days 1, 4, 11, 25, 55'],
        ['Daily load', 'New a day × 5 ≈ settled reviews a day (10 new → about 50)'],
        ['After a miss', 'Back to a 1-day gap, then climb again'],
        ['Station and shop signs', '出口 入口 改札 乗り換え 北口 南口 東口 西口 営業中 準備中 押 引 非常口 禁煙'],
        ['Work email', '件名 · 御中 (company) or 様 (person) · 添付 · 見積書 · 請求書 · 納期 · 締切 · ご確認'],
        ['Long-term goal', '常用漢字: 2,136 kanji (2010 list); the JLPT has no official kanji list']
      ]
    }
  ],
  project: {
    title: 'Build a 30-Kanji Starter Deck With Your Own Hooks',
    intro: 'You build a small, personal deck of 30 kanji you really meet: signs, your job and daily life. Each card gets its parts, a reading inside a real word and your own memory hook, and you test it on a spaced schedule for two weeks.',
    steps: [
      '<b>Pick 30 kanji.</b> 10 from station and shop signs, 10 from your job or studies, 10 from daily life (food, shops, your area).',
      '<b>Split each one.</b> Write its parts and its radical, and mark the radical’s position (へん, かんむり …).',
      '<b>Add a word.</b> For each kanji, one real word with its reading and meaning, e.g. 出 → 出口 (でぐち) exit.',
      '<b>Write your hook.</b> A short, odd scene with fixed keywords for each part. Mark any hook you adapted from this track.',
      '<b>Group the families.</b> Find kanji that share a radical or a sound part and put them side by side.',
      '<b>Schedule reviews.</b> Learn 6 a day for 5 days; review each on days 1, 4 and 11 after learning. Recall first, then check.',
      '<b>Measure.</b> On day 14, take one real page (a notice, a menu, an email) and count the kanji from your deck that you can now read.'
    ],
    starter: 'A deck of 30 cards (paper or a flashcard app). Each card: kanji · parts and radical · one word with reading and meaning · your hook · review dates. Plus a short note with your day-14 count.',
    done: [
      'All 30 cards have parts, a radical with its position, one word with reading and meaning, and a hook',
      'At least 3 families (shared radical or shared sound part) are grouped',
      'Every card has its review dates (days 1, 4 and 11 after learning) and misses are marked honestly',
      'Hooks are your own scenes; none is presented as word history',
      'The day-14 note gives the count of deck kanji you could read on one real page'
    ],
    stretch: [
      'Add stroke order for the 10 sign kanji and check your counts against a dictionary.',
      'Add 5 look-alike pairs from your deck and write the one difference for each.',
      'Extend the deck to 100 kanji at a pace you can keep, and plan the settled daily review load.'
    ]
  }
};
