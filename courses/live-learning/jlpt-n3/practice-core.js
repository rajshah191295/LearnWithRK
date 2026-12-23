/* JLPT N3 (original practice) track — "Check yourself" quizzes and Try-it tasks for the Foundations lessons.
 * Unofficial practice: every sentence and question is original, written for this track. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n3-cause': {
    quiz: [
      {
        q: '「先生が丁寧に説明してくれた＿＿、よくわかった。」 (sensei ga teinei ni setsumei shite kureta ___, yoku wakatta) — which fits best?',
        o: ['せいで', 'おかげで', 'ため', 'のに'],
        a: 1,
        why: 'The result (understanding well) is good and the speaker is grateful → おかげで. せいで is for bad results; のに means “even though”.'
      },
      {
        q: 'Which sentence is <b>unnatural</b>?',
        o: [
          '雨なので、家にいます。',
          '台風のため、学校は休みです。',
          '時間がないため、早く来てください。',
          '道が混んでいたので、遅れました。'
        ],
        a: 2,
        why: 'ため is formal and is not followed by a request. Use 時間がないので、早く来てください。'
      },
      {
        q: 'Complete with the right connection: 「明日は休み＿＿、ゆっくり寝られる。」 (ashita wa yasumi ___, yukkuri nerareru)',
        o: ['ので', 'なので', 'のので', 'だので'],
        a: 1,
        why: 'A noun before ので takes な: 休みなので. (In casual speech, 休みだから is also common.)'
      },
      {
        q: 'A station screen says 「強風のため、運転を見合わせています。」 (kyōfū no tame, unten o miawasete imasu). What does it mean?',
        o: [
          'Trains are running faster because of strong wind.',
          'Because of strong wind, services are suspended for now.',
          'Strong wind is expected, so please hurry.',
          'Thanks to the wind, the trains are on time.'
        ],
        a: 1,
        why: '強風 = strong wind; のため = due to (formal); 運転を見合わせる = to suspend services for now.'
      }
    ],
    tryit: {
      task: '<b>Choose and write.</b> Join each pair with the best “because” (から・ので・ため・せいで・おかげで) and say why: (1) 薬を飲んだ / 熱が下がった (2) 道を間違えた / 30分も遅れた (3) 工事 / この入口は使えません (on a sign) (4) もう遅い / 帰ろう (to a friend)',
      hint: 'Look at the result first: good (thanks) or bad (blame)? Is it a formal sign? Does an invitation like 帰ろう follow?',
      solution: [
        '# Model answer',
        '1. 薬を飲んだおかげで、熱が下がった。',
        '   (kusuri o nonda okage de,',
        '    netsu ga sagatta) good result',
        '2. 道を間違えたせいで、30分も遅れた。',
        '   (michi o machigaeta sei de,',
        '    sanjuppun mo okureta) bad result',
        '3. 工事のため、この入口は使えません。',
        '   (kōji no tame, kono iriguchi wa',
        '    tsukaemasen) formal notice',
        '4. もう遅いから、帰ろう。',
        '   (mō osoi kara, kaerō) casual,',
        '   and “let’s” follows → から'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'n3-change': {
    quiz: [
      {
        q: 'Your manager decided you will join a project in April. Which do you say?',
        o: [
          '4月からプロジェクトに入ることにしました。',
          '4月からプロジェクトに入ることになりました。',
          '4月からプロジェクトに入るようにしました。',
          '4月からプロジェクトに入るようになりました。'
        ],
        a: 1,
        why: 'Someone else decided → ことになる. ことにする would mean you chose it yourself.'
      },
      {
        q: '「毎日練習して、ギターが＿＿。」 (mainichi renshū shite, gitā ga ___) — “I can now play the guitar.”',
        o: ['弾くことになった', '弾けるようになった', '弾くことにした', '弾けるになった'],
        a: 1,
        why: 'A skill that grew over time: potential verb + ようになる → 弾けるようになった. 弾けるになった is not grammatical.'
      },
      {
        q: 'What does 「夜10時以降は、音楽を流さないことになっています。」 mean?',
        o: [
          'I have decided to stop playing music after 10 p.m.',
          'The rule is that no music is played after 10 p.m.',
          'Music has slowly become quieter after 10 p.m.',
          'Please play music after 10 p.m.'
        ],
        a: 1,
        why: 'ことになっている = a rule or arrangement set by others (here, the building or the shop).'
      },
      {
        q: 'Which sentence is correct?',
        o: ['部屋が静かくなった。', '部屋が静かになった。', '部屋が静かなになった。', '部屋が静かいになった。'],
        a: 1,
        why: '静か is a な-adjective, so it changes with に + なる: 静かになった.'
      }
    ],
    tryit: {
      task: '<b>Your news.</b> Write four short sentences about yourself: (1) something you <b>can now do</b> (ようになった) (2) something you <b>no longer do</b> (〜なくなった) (3) a decision <b>you</b> made (ことにした) (4) a personal rule (ことにしている).',
      hint: 'Use a potential verb in (1): 読める, 話せる, 作れる. In (2) change ない to なく + なった. Add a time word (最近, 去年から, 毎朝) to make it natural.',
      solution: [
        '# Model answer (one possible set)',
        '1. 日本語でメールが書けるようになった。',
        '   (nihongo de mēru ga kakeru yō ni',
        '    natta) I can write emails now',
        '2. 最近、甘い物を食べなくなった。',
        '   (saikin, amai mono o tabenaku',
        '    natta) no more sweets',
        '3. 来年、N3を受けることにした。',
        '   (rainen, enu-san o ukeru koto ni',
        '    shita) my own decision',
        '4. 毎朝15分、日本語を聞くことにしている。',
        '   (maiasa jūgo-fun, nihongo o kiku',
        '    koto ni shite iru) my rule'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'n3-compound-verbs': {
    quiz: [
      {
        q: 'What does 書き直す (kakinaosu) mean?',
        o: ['to start writing', 'to rewrite', 'to forget to write', 'to keep writing'],
        a: 1,
        why: '書く (write) + 直す (do again) → rewrite.'
      },
      {
        q: 'Which form is correct for “I started reading”?',
        o: ['読む始めた', '読んで始めた', '読み始めた', '読みを始めた'],
        a: 2,
        why: 'Use the ます-stem (読み) + the second verb, and conjugate the second verb: 読み始めた.'
      },
      {
        q: '「突然、赤ちゃんが泣き＿＿。」 (totsuzen, akachan ga naki ___) — “Suddenly the baby burst into tears.”',
        o: ['出した', '込んだ', '合った', '過ぎた'],
        a: 0,
        why: '〜出す marks a sudden start: 泣き出す = burst out crying.'
      },
      {
        q: 'Which compound has a meaning you should learn as a <b>whole word</b>, because the parts only hint?',
        o: ['食べ過ぎる', '話し合う', '落ち着く', '歩き続ける'],
        a: 2,
        why: '落ち着く (fall + arrive) means “calm down, settle”. The other three are easy to guess from their parts.'
      }
    ],
    tryit: {
      task: '<b>Split and guess.</b> Split each compound into its two verbs and guess the meaning, then use two of them in a sentence: 見直す · 助け合う · 呼び出す · 使い過ぎる · 売り切れる.',
      hint: 'Find the ます-stem, then the second verb. 直す = again, 合う = each other, 出す = out, 過ぎる = too much, 切れる = run out / be cut.',
      solution: [
        '# Model answer',
        '見直す minaosu = 見る + 直す',
        '  → look over again, re-check',
        '助け合う tasukeau = 助ける + 合う',
        '  → help each other',
        '呼び出す yobidasu = 呼ぶ + 出す',
        '  → call someone out / page',
        '使い過ぎる tsukaisugiru',
        '  = 使う + 過ぎる → overuse',
        '売り切れる urikireru',
        '  = 売る + 切れる → sell out',
        '',
        '出す前に、もう一度見直してください。',
        '(dasu mae ni, mō ichido minaoshite',
        ' kudasai) check it again first',
        'パンはもう売り切れました。',
        '(pan wa mō urikiremashita)'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
