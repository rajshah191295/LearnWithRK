/* JLPT N3 (original practice) track — "Check yourself" quizzes and Try-it tasks for the Advanced lessons.
 * Unofficial practice: every passage, script, sentence and question is original, written for this track.
 * Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n3-reading': {
    quiz: [
      {
        q: 'The question is 「筆者が一番言いたいことは何か」 (hissha ga ichiban iitai koto wa nani ka). Where should you look hardest?',
        o: [
          'The first sentence, because it introduces the topic',
          'Any sentence that has a number or a date in it',
          'Near the end, and right after a turn word like しかし',
          'The longest sentence in the passage'
        ],
        a: 2,
        why: 'The main point is usually near the end, often after a turn (しかし, ところが) and marked by words like こそ, 〜のではないか or 〜かもしれない.'
      },
      {
        q: 'Which signal word usually introduces an <b>example</b> (a detail, not the main point)?',
        o: ['つまり (tsumari)', 'たとえば (tatoeba)', 'しかし (shikashi)', 'そのため (sono tame)'],
        a: 1,
        why: 'たとえば = “for example”. つまり sums up, しかし turns the story, そのため gives a result.'
      },
      {
        q: 'An option uses three words that also appear in the passage. What is the safest conclusion?',
        o: [
          'It is probably the right answer',
          'It is probably wrong — right answers never reuse words',
          'Nothing yet: check whether the passage says the same thing about those words',
          'Choose it if you are short of time'
        ],
        a: 2,
        why: 'Wrong options often reuse words from the text but change the meaning. Judge the meaning, not the vocabulary.'
      },
      {
        q: 'Read: 「駅前の図書館は、去年から夜9時まで開くようになった。ただ、土曜日は午後5時に閉まる。」 (ekimae no toshokan wa, kyonen kara yoru ku-ji made aku yō ni natta. tada, doyōbi wa gogo go-ji ni shimaru.) Can you use it at 7 p.m. on a Saturday?',
        o: [
          'Yes — it is open until 9 p.m. now',
          'No — on Saturdays it closes at 5 p.m.',
          'Yes — but only since last year',
          'The text does not say'
        ],
        a: 1,
        why: 'ただ (tada, “however / but note”) adds an exception: 土曜日は午後5時に閉まる — on Saturdays it closes at 5 p.m. Exceptions after ただ are a common trap.'
      }
    ],
    tryit: {
      task: '<b>Read and explain.</b> Read this original passage once:<br>「最近、近所の公園の朝の掃除に参加している。最初は、早起きするのがつらかった。しかし、続けているうちに、近所の人と話す機会が増えた。名前を知っている人が多くなると、町が前より安心できる場所に感じられる。小さな活動でも、人と人をつなぐ力があるのだと思う。」<br>(1) Which word marks the turn? (2) Write the writer’s main point in one English sentence. (3) Why would 「早起きは体にいい」 (“getting up early is good for your health”) be a wrong option?',
      hint: 'Look for しかし. The last sentence holds the writer’s view (〜のだと思う). Is anything about health actually said?',
      solution: [
        '# 1 The turn',
        'しかし (shikashi) — before it: getting up was hard; after it: good things happened.',
        '',
        '# 2 The main point',
        '小さな活動でも、人と人をつなぐ力があるのだと思う。',
        'ちいさな かつどうでも、ひとと ひとを つなぐ ちからが ある のだと おもう。',
        'chiisana katsudō de mo, hito to hito o tsunagu chikara ga aru no da to omou.',
        '“Even a small activity has the power to connect people.”',
        '',
        '# 3 Why 「早起きは体にいい」 is wrong',
        'Not in the text: the passage only says getting up early was hard (つらかった).',
        'It reuses a detail (早起き) but adds a new idea (health) — a typical wrong option.',
        '',
        '# Key readings',
        '参加 さんか sanka · join · 機会 きかい kikai · chance',
        '続けているうちに つづけて いる うちに · while I kept doing it',
        '安心できる あんしん できる anshin dekiru · feel safe'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'n3-listening': {
    quiz: [
      {
        q: 'In a script you read: 「会議室は、もう予約してあります。」 (kaigishitsu wa, mō yoyaku shite arimasu). What does it tell you?',
        o: [
          'The speaker will book the room later',
          'The room is already booked — it is done',
          'The speaker wants someone else to book it',
          'The room could not be booked'
        ],
        a: 1,
        why: 'もう + 〜てあります = something has already been done and stays done. In “what to do first” questions, done tasks are a classic wrong option.'
      },
      {
        q: 'Which casual spoken form means the same as 〜ておく (do in advance)?',
        o: ['〜てる', '〜ちゃう', '〜とく', '〜てく'],
        a: 2,
        why: '〜ておく → 〜とく (送っておく → 送っとく). 〜てる = 〜ている, 〜ちゃう = 〜てしまう, 〜てく = 〜ていく.'
      },
      {
        q: 'A speaker says: 「あ、その前に、田中さんに電話してくれる？」 (a, sono mae ni, Tanaka-san ni denwa shite kureru?). What usually follows in the answer?',
        o: [
          'The plan stays the same',
          'Calling Tanaka comes first, before the earlier plan',
          'Calling Tanaka is already done',
          'Nobody will call Tanaka'
        ],
        a: 1,
        why: 'あ、その前に… changes the order: the new task comes before the old plan. Listen to the end before choosing.'
      },
      {
        q: 'Quick response. A colleague says: 「お先に失礼します。」 (osaki ni shitsurei shimasu — “I’m leaving before you”). Which reply is natural?',
        o: ['お疲れさまでした。', 'おかえりなさい。', 'いただきます。', '失礼しました。'],
        a: 0,
        why: 'お疲れさまでした (otsukaresama deshita) is the usual reply when a colleague leaves work. おかえりなさい welcomes someone home; いただきます is before eating.'
      }
    ],
    tryit: {
      task: '<b>Listen (by reading) and order.</b> Read this original script once, at speaking speed, then cover it.<br>ユキ: ねえ、明日の発表の準備、どこまでできた？<br>アミン: スライドはもうできてるよ。あとは原稿を書くだけ。<br>ユキ: そうなんだ。じゃ、原稿を書く前に、先生にスライドを見てもらったら？<br>アミン: そうだね。今日の午後、先生の部屋に行ってみる。<br>ユキ: 原稿は夜書けばいいよね。<br>Question: アミンさんは、このあとまず何をしますか。 Write (1) your memo keywords, (2) Amin’s to-do list in order, (3) the answer.',
      hint: 'できてる = できている (already done). 〜前に changes the order. 見てもらう = have someone look at it.',
      solution: [
        '# 1 Memo keywords',
        'スライド ✓ もう · 原稿 → 前に 先生 · 午後 / 夜',
        '',
        '# 2 To-do list in order',
        '✓ スライド (done: もうできてる)',
        '1 先生にスライドを見てもらう — this afternoon',
        '2 原稿を書く — tonight',
        '',
        '# 3 Answer',
        '先生にスライドを見てもらう。',
        'せんせいに スライドを みて もらう。',
        'sensei ni suraido o mite morau.',
        '“Have the teacher look at the slides.”',
        '',
        '# Casual sounds in this script',
        'できてる = できている · 書けばいい = it’s fine to write'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'n3-hearsay': {
    quiz: [
      {
        q: 'Looking at a dark sky, you want to say “It looks like it’s about to rain.” Which is right?',
        o: ['雨が降るそうだ。', '雨が降りそうだ。', '雨そうだ。', '雨が降ったそうだ。'],
        a: 1,
        why: 'Appearance = stem + そうだ: 降り + そうだ (furisō da). 降るそうだ means “I heard it will rain”; 雨そうだ is not possible.'
      },
      {
        q: '「ニュースによると、来年この町に新しい駅が＿＿。」 (nyūsu ni yoru to, rainen kono machi ni atarashii eki ga ___)',
        o: ['できそうだ', 'できるそうだ', 'できるようにする', 'できることにする'],
        a: 1,
        why: '〜によると names a source, so this is hearsay: plain form + そうだ → できるそうだ (dekiru sō da), “I hear a new station will open”.'
      },
      {
        q: 'You see a restaurant with a long line. How do you say “This place looks good”?',
        o: ['この店、いいそうだ。', 'この店、よさそうだ。', 'この店、いいらしいだ。', 'この店、よいそうだ。'],
        a: 1,
        why: 'いい is irregular: looks good = よさそうだ (yosasō da). いいそうだ / よいそうだ mean “I hear it’s good”; らしいだ is not a form.'
      },
      {
        q: 'In which sentence does らしい mean “typical of”, not “it seems”?',
        o: [
          '山田さんは会社をやめるらしい。',
          '今日は夏らしい天気ですね。',
          '道がぬれている。雨が降ったらしい。',
          '新しい店は安いらしいよ。'
        ],
        a: 1,
        why: '夏らしい天気 (natsurashii tenki) = “typical summer weather”. In the others, らしい passes on information: “it seems / I hear”.'
      }
    ],
    tryit: {
      task: '<b>How do you know?</b> Write one Japanese sentence for each situation, with a reading and the English: (1) A friend told you the new café opens next week. (2) You see a heavy box and think it looks heavy. (3) Your colleague’s coat and bag are gone, so you guess they went home. (4) You read online, not sure if it’s true, that a singer is coming to your town.',
      hint: '(1) heard → plain + そうだ (2) looks like → stem + そうだ; 重い → 重そう (3) clues → ようだ / みたい (4) second-hand, not sure → らしい',
      solution: [
        '# 1 Heard it → そうだ',
        '新しいカフェは来週オープンするそうだ。',
        'あたらしい カフェは らいしゅう オープン する そうだ。',
        'atarashii kafe wa raishū ōpun suru sō da. · “I hear the new café opens next week.”',
        '',
        '# 2 It looks like → stem + そうだ',
        'この箱は重そうだ。',
        'この はこは おもそうだ。',
        'kono hako wa omosō da. · “This box looks heavy.”',
        '',
        '# 3 From clues → ようだ',
        'コートもかばんもない。もう帰ったようだ。',
        'コートも かばんも ない。もう かえった ようだ。',
        'kōto mo kaban mo nai. mō kaetta yō da. · “The coat and bag are gone. It seems they have gone home.”',
        '',
        '# 4 Second-hand, not sure → らしい',
        'あの歌手が、この町にコンサートに来るらしい。',
        'あの かしゅが、この まちに コンサートに くる らしい。',
        'ano kashu ga, kono machi ni konsāto ni kuru rashii. · “Apparently that singer is coming to our town for a concert.”'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
