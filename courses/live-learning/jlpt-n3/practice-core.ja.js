/* JLPT N3 (original practice) track — "Check yourself" quizzes and Try-it tasks for the Foundations lessons.
 * Unofficial practice: every sentence and question is original, written for this track. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n3-cause': {
    quiz: [
      {
        q: '「先生が丁寧に説明してくれた＿＿、よくわかった。」 (sensei ga teinei ni setsumei shite kureta ___, yoku wakatta)：最も適切なのはどれですか？',
        o: ['せいで', 'おかげで', 'ため', 'のに'],
        a: 1,
        why: '結果（よくわかった）が良く、話し手は感謝している → おかげで。せいで は悪い結果に使い、のに は「〜にもかかわらず」の意味です。'
      },
      {
        q: '<b>不自然な</b>文はどれですか？',
        o: [
          '雨なので、家にいます。',
          '台風のため、学校は休みです。',
          '時間がないため、早く来てください。',
          '道が混んでいたので、遅れました。'
        ],
        a: 2,
        why: 'ため は改まった表現で、後に依頼は続きません。時間がないので、早く来てください。を使います。'
      },
      {
        q: '正しいつなぎ方で完成させてください：「明日は休み＿＿、ゆっくり寝られる。」 (ashita wa yasumi ___, yukkuri nerareru)',
        o: ['ので', 'なので', 'のので', 'だので'],
        a: 1,
        why: 'ので の前の名詞には な が付きます：休みなので。（くだけた会話では 休みだから もよく使われます。）'
      },
      {
        q: '駅の画面に「強風のため、運転を見合わせています。」 (kyōfū no tame, unten o miawasete imasu) と表示されています。どういう意味ですか？',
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
      task: '<b>選んで書く。</b> 各ペアを最も適切な「なぜなら」（から・ので・ため・せいで・おかげで）でつなぎ、理由を述べてください：(1) 薬を飲んだ / 熱が下がった (2) 道を間違えた / 30分も遅れた (3) 工事 / この入口は使えません（掲示） (4) もう遅い / 帰ろう（友だちに）',
      hint: 'まず結果を見ます：良い（感謝）か悪い（非難）か？ 改まった掲示か？ 帰ろう のような誘いが続くか？',
      solution: [
        '# 模範解答',
        '1. 薬を飲んだおかげで、熱が下がった。',
        '   (kusuri o nonda okage de,',
        '    netsu ga sagatta) 良い結果',
        '2. 道を間違えたせいで、30分も遅れた。',
        '   (michi o machigaeta sei de,',
        '    sanjuppun mo okureta) 悪い結果',
        '3. 工事のため、この入口は使えません。',
        '   (kōji no tame, kono iriguchi wa',
        '    tsukaemasen) 改まった掲示',
        '4. もう遅いから、帰ろう。',
        '   (mō osoi kara, kaerō) くだけた会話で、',
        '   誘い（「〜よう」）が続く → から'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'n3-change': {
    quiz: [
      {
        q: '上司が、あなたが 4 月からプロジェクトに参加することを決めました。どちらを言いますか？',
        o: [
          '4月からプロジェクトに入ることにしました。',
          '4月からプロジェクトに入ることになりました。',
          '4月からプロジェクトに入るようにしました。',
          '4月からプロジェクトに入るようになりました。'
        ],
        a: 1,
        why: '他の人が決めた → ことになる。ことにする だと自分で選んだという意味になります。'
      },
      {
        q: '「毎日練習して、ギターが＿＿。」 (mainichi renshū shite, gitā ga ___) — “I can now play the guitar.”',
        o: ['弾くことになった', '弾けるようになった', '弾くことにした', '弾けるになった'],
        a: 1,
        why: '時間をかけて身についた能力：可能形 + ようになる → 弾けるようになった。弾けるになった は文法的に誤りです。'
      },
      {
        q: '「夜10時以降は、音楽を流さないことになっています。」はどういう意味ですか？',
        o: [
          'I have decided to stop playing music after 10 p.m.',
          'The rule is that no music is played after 10 p.m.',
          'Music has slowly become quieter after 10 p.m.',
          'Please play music after 10 p.m.'
        ],
        a: 1,
        why: 'ことになっている = 他の人（ここでは建物や店）が決めた決まりや取り決め。'
      },
      {
        q: '正しい文はどれですか？',
        o: ['部屋が静かくなった。', '部屋が静かになった。', '部屋が静かなになった。', '部屋が静かいになった。'],
        a: 1,
        why: '静か は な形容詞なので、に + なる で変化します：静かになった。'
      }
    ],
    tryit: {
      task: '<b>あなたのニュース。</b> 自分について短い文を 4 つ書いてください：(1) <b>できるようになった</b>こと（ようになった） (2) <b>もうしなくなった</b>こと（〜なくなった） (3) <b>自分で</b>決めたこと（ことにした） (4) 自分のルール（ことにしている）。',
      hint: '(1) では可能形を使います：読める、話せる、作れる。(2) では ない を なく + なった に変えます。時を表す言葉（最近、去年から、毎朝）を加えると自然になります。',
      solution: [
        '# 模範解答（一例）',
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
        q: '書き直す (kakinaosu) はどういう意味ですか？',
        o: ['to start writing', 'to rewrite', 'to forget to write', 'to keep writing'],
        a: 1,
        why: '書く (write) + 直す (do again) → rewrite.'
      },
      {
        q: '“I started reading” を表す正しい形はどれですか？',
        o: ['読む始めた', '読んで始めた', '読み始めた', '読みを始めた'],
        a: 2,
        why: '連用形（読み）+ 後ろの動詞にして、後ろの動詞を活用させます：読み始めた。'
      },
      {
        q: '「突然、赤ちゃんが泣き＿＿。」 (totsuzen, akachan ga naki ___) — “Suddenly the baby burst into tears.”',
        o: ['出した', '込んだ', '合った', '過ぎた'],
        a: 0,
        why: '〜出す は突然の始まりを表します：泣き出す = burst out crying。'
      },
      {
        q: '部分はヒントにすぎないので、<b>1 つの単語として</b>意味を覚えるべき複合動詞はどれですか？',
        o: ['食べ過ぎる', '話し合う', '落ち着く', '歩き続ける'],
        a: 2,
        why: '落ち着く (fall + arrive) は “calm down, settle” の意味です。ほかの 3 つは部分から簡単に推測できます。'
      }
    ],
    tryit: {
      task: '<b>分けて推測。</b> それぞれの複合動詞を 2 つの動詞に分けて意味を推測し、そのうち 2 つを使って文を作ってください：見直す · 助け合う · 呼び出す · 使い過ぎる · 売り切れる。',
      hint: '連用形を見つけ、次に後ろの動詞を見ます。直す = again、合う = each other、出す = out、過ぎる = too much、切れる = run out / be cut。',
      solution: [
        '# 模範解答',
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
