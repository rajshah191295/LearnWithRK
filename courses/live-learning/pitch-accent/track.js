/* Japanese Pronunciation & Pitch Accent track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. Pitch follows Tokyo-based standard Japanese; check an accent dictionary for any
 * word you are unsure of. Every example is original; names and companies are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Mora and rhythm',
      rows: [
        ['Mora (拍)', 'One equal beat: each kana is one; small ゃ ゅ ょ join the kana before'],
        ['ん', 'A full beat: に・ほ・ん = 3'],
        ['っ', 'A silent, held beat: き・っ・て (stamp) ≠ き・て (come)'],
        ['Long vowel', 'One more beat: ー in katakana; えい ≈ ee, おう ≈ oo'],
        ['Count it', 'がっこう 4 · とうきょう 4 · きょう 2 · びょういん 4 · びよういん 5']
      ]
    },
    {
      h: 'Pitch accent basics',
      rows: [
        ['High / low', 'Each mora is H or L; no extra loudness or length'],
        ['Accent', 'Where the pitch falls H → L; at most one fall per word'],
        ['First two morae', 'Differ in Tokyo speech: L-H, or H-L for accent [1]'],
        ['はし trio', '箸が H L L · 橋が L H L · 端が L H H'],
        ['Practise with particles', 'The particle shows odaka vs heiban: 花が drops, 鼻が stays high']
      ]
    },
    {
      h: 'The four patterns',
      rows: [
        ['[0] heiban', 'L H H … particle H: 桜, 友だち, 電話'],
        ['[1] atamadaka', 'H L L … particle L: 猫, 命, 京都'],
        ['[2]+ nakadaka', 'Falls inside the word: 日本 [2], 先生 [3]'],
        ['[n] odaka', 'Falls onto the particle: 花 [2], 山 [2], 男 [3]'],
        ['Verbs', 'Flat (行く) or falling (食べる); ます falls after ま; ない keeps the kind'],
        ['い-adjectives', 'Flat (赤い, 厚い) or falling before い (白い, 高い, 暑い)']
      ]
    },
    {
      h: 'Sounds and sentences',
      rows: [
        ['Devoicing', 'i / u between voiceless consonants is whispered: す(き), で(す); the beat stays'],
        ['ん sounds', 'm before p b m · n before t d n · ng before k g · soft nasal at the end'],
        ['Questions', 'Rise at the end: 行く？ 行きますか？ The word accent stays'],
        ['そうですか', '↘ I see · ↗ Really?'],
        ['Downstep', 'After a fall the next high is lower; flat words join; focus resets'],
        ['Loanwords', 'Added u (o after t, d), ッ before final stops, ー for long vowels']
      ]
    },
    {
      h: 'At work',
      rows: [
        ['Phone numbers', 'Two beats per digit: ゼロ いち にい さん よん ごお ろく なな はち きゅう; の for hyphens'],
        ['Read back', '復唱いたします。… ですね。'],
        ['Risky pairs', '予約 / 要約 · 書類 / 種類 · いちじ / しちじ (say ななじ) · 病院 / 美容院'],
        ['Confirm a kanji', '必要の「要」です · or reword with つまり'],
        ['Presentations', 'Key terms, numbers and the opening first; mark | and (す); shadow a native recording']
      ]
    }
  ],
  project: {
    title: 'My Pronunciation Profile and 4-Week Plan',
    intro: 'You build a one-page pronunciation profile for the Japanese you actually use: your self-introduction, 10 key work words and a phone number. Then you record, mark and fix them with a short daily plan.',
    steps: [
      '<b>Pick your material.</b> Write a 3-line self-introduction, 10 words you use at work or school, and a fictional phone number.',
      '<b>Count the beats.</b> Split every word into morae and mark each ん, っ and long vowel. Write the total.',
      '<b>Look up accents.</b> Write the accent number next to each of the 10 words from an accent dictionary; leave a blank where you cannot find one and ask a native speaker.',
      '<b>Draw the pitch.</b> For each word, write the H/L pattern with が, and name the pattern (heiban, atamadaka, nakadaka, odaka).',
      '<b>Mark the script.</b> Split the self-introduction into accent phrases with |, bracket the whispered vowels, and mark the sentence ends ↘ or ↗.',
      '<b>Record and compare.</b> Record yourself, compare with a native model (a colleague, a teacher or a trusted recording), and list your top 3 problems.',
      '<b>Plan four weeks.</b> Write a 5-days-a-week plan of 10–20 minutes a day, one focus per week, and total the minutes.'
    ],
    starter: [
      '# My pronunciation profile',
      '## Self-introduction (3 lines, marked)',
      'はじめまして。| ＿＿＿と | 申しま(す)。↘',
      '',
      '## Key words',
      'word | kana | morae | accent | H/L + が | pattern',
      '＿＿ | ＿＿ | ＿ | [ ] | ＿＿ | ＿＿',
      '',
      '## Phone number (fictional)',
      '0X-XXXX-XXXX → reading: ＿＿＿の＿＿＿の＿＿＿',
      '',
      '## Top 3 problems after recording',
      '1. ＿＿  2. ＿＿  3. ＿＿',
      '',
      '## 4-week plan (5 days a week)',
      'week | focus | min/day | min/week'
    ].join('\n'),
    done: [
      'All 10 key words have a mora count and a pitch pattern (or a marked blank with a question for a native speaker)',
      'The self-introduction is split into accent phrases, with whispered vowels and sentence ends marked',
      'The phone number is written in kana with two beats per digit and の at each hyphen',
      'You have one recording and a list of your top 3 problems',
      'The 4-week plan has a focus per week and a correct minute total'
    ],
    stretch: [
      'Record again after four weeks and compare with your first recording.',
      'Add the five risky word pairs from your own job and practise them in sentences.',
      'Shadow a 30-second native recording of a business greeting and mark its downsteps.'
    ]
  }
};
