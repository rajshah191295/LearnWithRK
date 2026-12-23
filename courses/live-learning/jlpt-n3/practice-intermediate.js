/* JLPT N3 (original practice) track — "Check yourself" quizzes and Try-it tasks for the Intermediate lessons.
 * Unofficial practice: every sentence and question is original, written for this track. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n3-conditionals': {
    quiz: [
      {
        q: '「この道をまっすぐ行く＿＿、右に郵便局があります。」 (kono michi o massugu iku ___, migi ni yūbinkyoku ga arimasu) — giving directions.',
        o: ['と', 'なら', 'のに', 'ので'],
        a: 0,
        why: 'Directions describe what you will always find: と (automatic result).'
      },
      {
        q: 'A friend says 「週末、大阪に行くんだ。」 You reply with advice. Which fits?',
        o: [
          '大阪に行くと、たこ焼きを食べてみて。',
          '大阪に行くなら、たこ焼きを食べてみて。',
          '大阪に行けば、たこ焼きを食べてみて。',
          '大阪に行くので、たこ焼きを食べてみて。'
        ],
        a: 1,
        why: 'You pick up the friend’s topic and give advice → なら. と cannot be followed by a request.'
      },
      {
        q: 'What is the ば-form of 高い (takai, expensive)?',
        o: ['高いば', '高ければ', '高かれば', '高くば'],
        a: 1,
        why: 'い-adjectives: drop い and add ければ → 高ければ (takakereba).'
      },
      {
        q: 'What does 「家に帰ったら、荷物が届いていた。」 (ie ni kaettara, nimotsu ga todoite ita) express?',
        o: [
          'If I go home, a parcel will come.',
          'When I got home, I found the parcel had arrived.',
          'I must go home because a parcel is coming.',
          'Whenever I go home, a parcel arrives.'
        ],
        a: 1,
        why: 'たら + a past result reports a discovery: “When I got home, (I found) the parcel had arrived.”'
      }
    ],
    tryit: {
      task: '<b>Pick the “if”.</b> Complete each with と, ば, たら or なら and say why: (1) 春になる＿、桜が咲く。 (2) 仕事が終わっ＿、飲みに行こう。 (3) A:「パソコンを買いたいんです。」 B:「パソコン＿、駅前の店が安いですよ。」 (4) もっと練習す＿、上手になるのに。',
      hint: 'Automatic or natural → と. A plan or “let’s” after a one-time event → たら. Picking up someone’s topic → なら. A hypothetical “if only” → ば.',
      solution: [
        '# Model answer',
        '1. 春になると、桜が咲く。',
        '   (haru ni naru to, sakura ga saku)',
        '   nature, always → と',
        '2. 仕事が終わったら、飲みに行こう。',
        '   (shigoto ga owattara, nomi ni',
        '    ikō) one-time + “let’s” → たら',
        '3. パソコンなら、駅前の店が安いですよ。',
        '   (pasokon nara, ekimae no mise ga',
        '    yasui desu yo) their topic → なら',
        '4. もっと練習すれば、上手になるのに。',
        '   (motto renshū sureba, jōzu ni',
        '    naru noni) “if only” → ば'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'n3-passive-causative': {
    quiz: [
      {
        q: 'Choose the passive: 「わたしは知らない人に名前を＿＿。」 (watashi wa shiranai hito ni namae o ___) — “A stranger called my name.”',
        o: ['呼ばせた', '呼ばれた', '呼ばされた', '呼んだ'],
        a: 1,
        why: 'The stranger acts on me → passive 呼ばれた. 呼ばせた would be “I made them call”.'
      },
      {
        q: 'In 「母は弟に野菜を食べさせた。」 (haha wa otōto ni yasai o tabesaseta), who ate the vegetables?',
        o: ['the mother', 'the younger brother', 'both of them', 'nobody'],
        a: 1,
        why: 'Causative: the person marked with に does the action. The mother made (or let) the brother eat.'
      },
      {
        q: 'What is the causative-passive of 待つ (matsu, wait), short form?',
        o: ['待たれる', '待たせる', '待たされる', '待てる'],
        a: 2,
        why: '待つ → 待たせる (causative) → 待たせられる / short 待たされる: “be made to wait”.'
      },
      {
        q: 'Which sentence is a <b>suffering</b> passive?',
        o: [
          'この本は多くの人に読まれている。',
          '出かける前に、雨に降られた。',
          '会議は3階で行われます。',
          '先生に名前を覚えられた。'
        ],
        a: 1,
        why: '雨に降られた uses an intransitive verb (降る) to show the speaker was bothered. The others are neutral or direct passives.'
      }
    ],
    tryit: {
      task: '<b>Tell it three ways.</b> Rewrite 「店長がアルバイトのケンに倉庫を片付けさせた。」 (the manager made Ken, a part-timer, tidy the storeroom) from Ken’s side with the causative-passive. Then write one suffering-passive sentence about your own week, and one polite request with 〜させてください.',
      hint: 'Causative-passive: Ken は 店長 に … 片付けさせられた. Suffering passive: something happened to you (rain, a crying baby, someone stepping on your foot). Request: V-(さ)せてください.',
      solution: [
        '# Model answer',
        'ケンは店長に倉庫を片付けさせられた。',
        '(Ken wa tenchō ni sōko o',
        ' katazukesaserareta)',
        '  Ken did it; the manager made Ken.',
        '',
        '電車で隣の人に足を踏まれた。',
        '(densha de tonari no hito ni ashi o',
        ' fumareta) — I got stepped on.',
        '',
        'その仕事、わたしにやらせてください。',
        '(sono shigoto, watashi ni yarasete',
        ' kudasai) — please let me do it.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'n3-kanji': {
    quiz: [
      {
        q: 'You see an unknown kanji with 氵 on the left. What is the best first guess?',
        o: ['It is about speech', 'It is about water or liquid', 'It is read コウ', 'It is about hands'],
        a: 1,
        why: '氵 (さんずい) is the water radical: 海, 泳, 洗, 消 … It hints at meaning, not reading.'
      },
      {
        q: 'Which reading is the <b>on’yomi</b> in 乗車 (boarding)?',
        o: ['の', 'のり', 'じょう', 'のる'],
        a: 2,
        why: 'In the compound 乗車, 乗 is read じょう (on). The kun reading の(る) appears with okurigana.'
      },
      {
        q: '時, 持 and 待 share the part 寺. Which is NOT read ジ in common words?',
        o: ['時 (時間)', '持 (持参)', '待 (期待)', 'All three are ジ'],
        a: 2,
        why: '待 is read タイ (期待 kitai). Sound parts are hints, not rules.'
      },
      {
        q: 'You know about 300 kanji and aim for about 650. At 25 new kanji a week, roughly how many weeks?',
        o: ['7 weeks', '14 weeks', '26 weeks', '35 weeks'],
        a: 1,
        why: '650 − 300 = 350; 350 ÷ 25 = 14 weeks (plus review time).'
      }
    ],
    tryit: {
      task: '<b>Break it down.</b> For each kanji, name the meaning part and guess the topic, then write one word that uses it: 湖 · 読 · 拾 · 洗. Then plan your own gap: how many kanji do you know, what is your target, and how many weeks at your weekly pace?',
      hint: 'Left side first: 氵 = water, 言 = words, 扌 = hand. Use a word you can read aloud. For the plan: (target − known) ÷ per week.',
      solution: [
        '# Model answer',
        '湖 = 氵 water → lake',
        '  湖 みずうみ mizuumi (lake)',
        '読 = 言 words → read',
        '  読書 どくしょ dokusho (reading)',
        '拾 = 扌 hand → pick up',
        '  拾う ひろう hirou (pick up)',
        '洗 = 氵 water → wash',
        '  洗濯 せんたく sentaku (laundry)',
        '',
        '# My plan (example)',
        'known ~300, target ~650',
        '350 ÷ 25 a week = 14 weeks'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
