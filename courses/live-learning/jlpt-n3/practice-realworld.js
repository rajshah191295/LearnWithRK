/* JLPT N3 (original practice) track — "Check yourself" quizzes and Try-it tasks for the Real-world lessons.
 * Unofficial practice: every item, notice and table is original, written for this track. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n3-mock-grammar': {
    quiz: [
      {
        q: '「来月から、東京の本社で働く＿＿。会社が決めたことだ。」 (raigetsu kara, Tōkyō no honsha de hataraku ___. kaisha ga kimeta koto da.)',
        o: ['ことにした', 'ことになった', 'ようにした', 'ようになった'],
        a: 1,
        why: 'The company decided, not the speaker → <b>ことになった</b> (koto ni natta, “it has been decided that…”). ことにした = I decided.'
      },
      {
        q: '「となりの犬に一晩中ほえ＿＿、眠れなかった。」 (tonari no inu ni hitoban-jū hoe ___, nemurenakatta.)',
        o: ['させて', 'られて', 'させられて', 'てくれて'],
        a: 1,
        why: 'The dog barked and it bothered me → suffering passive: ほえ<b>られて</b> (hoerarete). The doer (the dog) takes に.'
      },
      {
        q: '「子どものころ、毎日ピアノを練習＿＿。本当はいやだった。」 (kodomo no koro, mainichi piano o renshū ___. hontō wa iya datta.)',
        o: ['させた', 'された', 'させられた', 'してもらった'],
        a: 2,
        why: '“I was made to practise (and didn’t want to)” → causative-passive <b>させられた</b> (saserareta).'
      },
      {
        q: '★ item: 「この本は、＿＿ ★ ＿＿ ＿＿ ので、人気がある。」 Pieces: 1 ように 2 子どもにも 3 書かれている 4 わかる. Which piece goes on ★?',
        o: ['1 ように', '2 子どもにも', '3 書かれている', '4 わかる'],
        a: 3,
        why: 'Build it first: 子どもにも → <b>わかる</b> → ように → 書かれている (kodomo ni mo wakaru yō ni kakarete iru, “written so that even children understand”). ★ is the 2nd slot: わかる.'
      }
    ],
    tryit: {
      task: '<b>Write your own items.</b> Pick one grammar point from this track (for example おかげで / せいで, or 降るそうだ / 降りそうだ). Write two original fill-in-the-blank items with four options each, mark the answer, and write one line explaining why each wrong option is wrong. Add a reading (kana or romaji) and the English for each full sentence.',
      hint: 'Make every option a real Japanese form. Good wrong options are close in shape (降るそうだ / 降りそうだ) or in meaning (おかげで / せいで). The context — a source like 〜によると, or a good or bad result — must decide the answer.',
      solution: [
        '# Item 1 · cause',
        'かぜをひいた（　）、旅行に行けなかった。',
        '1 おかげで  2 せいで ✓  3 ように  4 くせに',
        'かぜを ひいた せいで、りょこうに いけなかった。',
        'kaze o hiita sei de, ryokō ni ikenakatta. · “Because I caught a cold, I couldn’t go on the trip.”',
        '✗ おかげで: the result is bad, not something to be thankful for',
        '✗ ように: purpose / “so that” — does not give a cause',
        '✗ くせに: criticises someone — “even though”',
        '',
        '# Item 2 · hearsay vs appearance',
        '天気予報によると、午後から雪が（　）。',
        '1 降りそうだ  2 降るそうだ ✓  3 降るようにする  4 降ることにする',
        'てんき よほうに よると、ごごから ゆきが ふる そうだ。',
        'tenki yohō ni yoru to, gogo kara yuki ga furu sō da. · “According to the forecast, it will snow from the afternoon.”',
        '✗ 降りそうだ: “looks like” — but the source is the forecast',
        '✗ 降るようにする / 降ることにする: a person’s effort or decision — weather cannot decide'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'n3-mock-reading': {
    quiz: [
      {
        q: 'A notice says: 「申し込みは5月10日までにお願いします。」 (mōshikomi wa go-gatsu tōka made ni onegai shimasu). What does it mean?',
        o: [
          'You can apply every day until May 10',
          'Apply by May 10 at the latest',
          'Applications start on May 10',
          'You can only apply on May 10'
        ],
        a: 1,
        why: '〜までに (made ni) = “by” a deadline. 〜まで (made) = “until” — an action that continues up to that point.'
      },
      {
        q: 'In an information-search question with a table, what should you do <b>first</b>?',
        o: [
          'Read every row of the table carefully',
          'List the conditions given in the question',
          'Look for the cheapest option',
          'Read the notes at the bottom'
        ],
        a: 1,
        why: 'List the conditions first (day, time, member or not, first time…). Then cross out rows one condition at a time, and finally add the notes and fees.'
      },
      {
        q: 'A notice says: 「雨の場合、イベントは翌日に行います。」 (ame no baai, ibento wa yokujitsu ni okonaimasu). What happens if it rains?',
        o: [
          'The event is cancelled',
          'The event moves indoors',
          'The event is held the next day',
          'The event starts later the same day'
        ],
        a: 2,
        why: '〜場合 (baai) = “in the case of”; 翌日 (yokujitsu) = “the next day”; 行います = “will hold”.'
      },
      {
        q: 'A price list says: 「会員の方は500円引きです。」 (kaiin no kata wa gohyaku-en biki desu). A class costs 2,000円. What does a member pay?',
        o: ['500円', '1,500円', '2,000円', '2,500円'],
        a: 1,
        why: '〜円引き (en-biki) = “… yen off”. 2,000円 − 500円 = 1,500円.'
      }
    ],
    tryit: {
      task: '<b>Information search.</b> An original price list for a city pool (市民プール): 大人 (adults) 600円 · 中学生以下 (junior-high age and under) 300円 · 夜間 18:00–21:00 は大人400円 (adults 400 yen in the evening) · ※ 土曜・日曜は夜間割引がありません (no evening discount on Saturdays and Sundays). <br>Question: 大人2人と小学生1人が、土曜日の19時にプールに行く。全部でいくらか。 (Two adults and one primary-school child go on Saturday at 7 p.m. How much in total?) Write the conditions, cross out what does not apply, and give the total.',
      hint: 'Which day is it? Does the evening price apply on that day? A primary-school child counts as 中学生以下.',
      solution: [
        '# 1 Conditions',
        '大人2人 · 小学生1人 (= 中学生以下) · 土曜日 · 19時 (evening)',
        '',
        '# 2 Cross out',
        '夜間 400円: ✗ — the note says no evening discount on Saturday (土曜・日曜は夜間割引がありません)',
        '',
        '# 3 Total',
        '大人 600円 × 2 = 1,200円',
        '子ども 300円 × 1 = 300円',
        '合計 (gōkei, total) = 1,500円',
        '',
        '# Trap',
        '400円 × 2 + 300円 = 1,100円 — this ignores the ※ note.',
        '',
        '# Key words',
        '以下 いか ika · or under · 夜間 やかん yakan · evening/night',
        '割引 わりびき waribiki · discount · ※ = read this note!'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'n3-plan': {
    quiz: [
      {
        q: 'You missed two study days this week. What does the plan suggest?',
        o: [
          'Do double sessions for the next two days',
          'Start the week again from Monday',
          'Continue as planned; adjust targets in the Sunday check if needed',
          'Skip the reviews to catch up on new kanji'
        ],
        a: 2,
        why: 'Doubling up often leads to burnout. Keep going, and use the 10-minute Sunday check to adjust next week’s targets.'
      },
      {
        q: 'Why start with a baseline mock set in week 0?',
        o: [
          'To get used to the official answer sheet',
          'To find your weak types, so the plan spends time where it matters',
          'Because the score predicts your final result exactly',
          'To decide which test level to take'
        ],
        a: 1,
        why: 'The error log from the baseline shows which grammar types or reading causes cost you most, so you can weight the weeks toward them.'
      },
      {
        q: 'What is the main job of weeks 9–11 in this plan?',
        o: [
          'Learning as many new kanji as possible',
          'A timed mock set each weekend, then fixing the top two error types',
          'Resting before the test',
          'Only listening practice'
        ],
        a: 1,
        why: 'These weeks turn knowledge into test skill: mock, log misses by type, and fix the two weakest types the following week.'
      },
      {
        q: 'Which is the best way to learn the kanji 予?',
        o: [
          'Write it 50 times on one day',
          'Memorise all its readings as a list',
          'Learn it inside words (予定・予約・予報) and review them on spaced days',
          'Skip it until the final week'
        ],
        a: 2,
        why: 'Kanji stick better inside real words, read in sentences, and reviewed at growing gaps (for example day 1, 3 and 7).'
      }
    ],
    tryit: {
      task: '<b>Plan your first week.</b> Using this lesson, write week 1 of your own plan: which days you study, the four daily blocks, the week’s targets (kanji, words, grammar, reading, listening) and what you will do on the rest day and in the Sunday check. Assume about 60 minutes a day, or adjust to your real time.',
      hint: 'Week 1 is the foundation phase: about 30 kanji (in words), 100 words, one grammar group (for example cause & reason), 3 short passages and 3 listening scripts. Keep one day free.',
      solution: [
        '# Week 1 · 土台 foundation (example)',
        'Mon–Sat · 60 min · 7:00–8:00 before work · Sun: rest + 10-min check',
        '',
        '# Daily blocks (15 min each)',
        '漢字 kanji: 5 new in words + reviews (Mon–Sat = 30)',
        '語彙 words: about 17 new a day (Mon–Sat ≈ 100)',
        '文法 grammar: cause & reason — から・ので・ため・せいで・おかげで',
        '読解・聴解: Mon/Wed/Fri a short passage · Tue/Thu/Sat a script to shadow',
        '',
        '# Targets for the week',
        'kanji 30 · words 100 · grammar 6 · passages 3 · scripts 3',
        '',
        '# Sunday check (10 min)',
        'Days done: _ / 6 · hardest block: _',
        'Error log from the week: _',
        'Next week: change & decisions (ようになる・ことにする)'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
