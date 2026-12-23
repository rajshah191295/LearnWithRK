/* JLPT N1 (original practice) track — "Check yourself" quizzes and Try-it tasks for the Advanced lessons.
 * Every sentence, passage and question is original practice material (not from any textbook or past paper).
 * Unofficial practice; people are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n1-long-reading': {
    quiz: [
      {
        q: 'A paragraph begins 「確かに、…」. What is it most likely doing?',
        o: [
          'Stating the author’s final claim',
          'Granting a point the author will then push back on',
          'Giving the conclusion of a survey',
          'Changing the topic completely'
        ],
        a: 1,
        why: '確かに (たしかに) introduces a concession. Expect しかし or ところが next; the claim comes after the push-back.'
      },
      {
        q: 'Which sentence ending most strongly signals the <b>author’s own claim</b>?',
        o: [
          '〜とみなされている',
          '〜と言われている',
          '〜べきではないだろうか',
          '〜という調査もある'
        ],
        a: 2,
        why: '〜べきではないだろうか is a soft but clear “we should”. The other three report what others think or found.'
      },
      {
        q: 'An option copies a whole sentence from paragraph 2 word for word. Paragraph 2 starts with もちろん. What should you suspect?',
        o: [
          'It is the answer, because it matches the text exactly',
          'It is a trap that repeats a concession, not the claim',
          'The question is about vocabulary',
          'The passage has no claim'
        ],
        a: 1,
        why: 'もちろん, like 確かに, marks a concession. An exact copy of a conceded point is a classic distractor; real answers usually paraphrase the claim.'
      },
      {
        q: 'You read a 1,200-character passage in 4 minutes. What is your pace?',
        o: ['300 characters a minute', '400 characters a minute', '480 characters a minute', '240 characters a minute'],
        a: 0,
        why: '1,200 ÷ 4 = 300 characters a minute. At the 450 practice target the same passage would take about 2 minutes 40 seconds.'
      }
    ],
    tryit: {
      task: '<b>Your turn.</b> Read this original short opinion paragraph set and (1) label each sentence’s role, (2) write the author’s claim in one Japanese sentence.<br><br>' +
        '①「最近、会議をすべてオンラインで行う会社が増えている。」<br>' +
        '②「確かに、移動の時間がなくなるのは大きな利点だ。」<br>' +
        '③「しかし、画面越しでは、発言の合間にある小さな反応が伝わりにくい。」<br>' +
        '④「新しい案は、そうした何気ない反応から生まれることが多い。」<br>' +
        '⑤「だとすれば、何を話し合うかによって、会う場とオンラインを使い分けるべきだろう。」',
      hint: 'Find the concession word (確かに), the turn (しかし), and the sentence with 〜べきだ. Readings: 利点 りてん advantage · 合間 あいま gap · 何気ない なにげない casual · 使い分ける つかいわける use each for its purpose.',
      solution: [
        '# 1 Roles',
        '① topic (問題提起): online meetings grow',
        '② concession (譲歩): no travel time — granted',
        '③ turn (転換): small reactions get lost',
        '④ development (展開): ideas need them',
        '⑤ claim (主張): choose the format by purpose',
        '',
        '# 2 The claim in one sentence',
        '話し合う内容に応じて、対面とオンラインを',
        '使い分けるべきだ。',
        '(We should choose in-person or online',
        ' depending on what we are discussing.)',
        '',
        '# Check',
        'Not it: “online is handy” (that is ②)',
        'Not it: “stop online meetings” (too strong)'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'n1-integrated-listening': {
    quiz: [
      {
        q: 'A speaker says: 「Aにしようかな。…と思ったけど、やっぱりBかな。」 What do they choose?',
        o: ['A', 'B', 'Both A and B', 'Neither — they are still undecided'],
        a: 1,
        why: '〜にしようかな is tentative; と思ったけど cancels it; やっぱり introduces the final choice, B.'
      },
      {
        q: 'What is the most useful way to take notes on a four-option announcement?',
        o: [
          'Write every sentence in full',
          'A small grid: one row per option with day, time and any catch',
          'Write nothing and rely on memory',
          'Write only the first and last options'
        ],
        a: 1,
        why: 'A grid with short codes (土AM, +2千, 8名) is fast and lets you cross out options as each speaker reveals limits.'
      },
      {
        q: 'In the announcement, 「カメラはご自身でご用意ください」 means…',
        o: [
          'Cameras are provided',
          'Cameras are not allowed',
          'Please bring your own camera',
          'You can borrow a camera for a fee'
        ],
        a: 2,
        why: 'ご自身で (ごじしん) = by yourself; ご用意ください (ごよういください) = please prepare. So participants must bring their own.'
      },
      {
        q: 'Which phrase shows a speaker is <b>free</b> at that time?',
        o: ['〜はアルバイトがあるから無理', '〜なら空いてる', '〜は持ってない', '〜は続かない気がする'],
        a: 1,
        why: '空いてる (あいてる, casual 空いている) = free / available. The others are limits that cross options out.'
      }
    ],
    tryit: {
      task: '<b>Write your own integrated-listening item.</b> Create an original announcement with <b>three</b> options (e.g. three apartments, three tours or three plans), then a short conversation between two people (use names, e.g. 川口 and 原) in which one person changes their mind once. Add the two questions and answers.',
      hint: 'Give each option a time or price and one catch (deposit, far from the station, online only…). Put a reversal phrase (…と思ったけど / やっぱり) in one person’s last line. Check that each answer is the only option that fits.',
      solution: [
        '# Announcement (original)',
        '駅前不動産から、三つの物件のご案内です。',
        '一つ目は駅から徒歩三分、家賃は八万円です。',
        '二つ目は徒歩十五分ですが、家賃は六万円です。',
        '三つ目は家賃七万円、ペットと暮らせます。',
        '',
        '# Conversation',
        '川口「通勤は電車だから、駅に近いのがいいな。」',
        '原「でも八万円は高くない？」',
        '川口「毎日のことだし、そこは譲れないよ。」',
        '原「私は安い二つ目かな…と思ったけど、',
        '　やっぱり猫と暮らしたいから三つ目にする。」',
        '',
        '# Questions',
        'Q1 川口さんはどれにしますか → 一つ目',
        'Q2 原さんはどれにしますか → 三つ目',
        '',
        '# Readings',
        '物件 ぶっけん property · 徒歩 とほ on foot',
        '家賃 やちん rent · 譲れない ゆずれない',
        "  can't give up"
      ].join('\n'),
      lang: 'notes'
    }
  },

  'n1-nuance': {
    quiz: [
      {
        q: 'Choose the more natural form: 「森さんは、物事を悲観的に考える（　）。」 (悲観的 ひかんてき = pessimistic)',
        o: ['きらいがある', 'とあって', 'までもない', 'ずにはおかない'],
        a: 0,
        why: 'A person’s bad habit, said critically → きらいがある. 傾向がある would also be grammatical but sounds neutral; the other options do not fit.'
      },
      {
        q: 'Which sentence uses ずにはおかない naturally?',
        o: [
          '試験に落ちて、泣かずにはおかなかった。',
          'その映画の結末は、観客を驚かせずにはおかない。',
          '疲れていたので、寝ずにはおかなかった。',
          'お腹がすいて、食べずにはおかなかった。'
        ],
        a: 1,
        why: 'ずにはおかない takes a thing or event as subject that is bound to cause a reaction in others (結末 けつまつ = the ending). The others describe the speaker’s own reactions → ずにはいられない.'
      },
      {
        q: '「（　）、会場は朝から大勢の人でにぎわった。」 Which fits best?',
        o: ['入場無料の初日とあって', '入場無料の初日だけあって', '入場無料の初日にもかかわらず', '入場無料の初日にひきかえ'],
        a: 0,
        why: 'A special occasion (free entry, first day) → a natural result (crowds), reported objectively → とあって. だけあって would praise a fitting status, which is not the point here.'
      },
      {
        q: 'A client offers to come to your office just to sign a form. Which reply is most natural?',
        o: [
          'わざわざお越しいただくまでもありません。',
          'わざわざお越しいただくには及びません。',
          'わざわざお越しいただくきらいがあります。',
          'わざわざお越しいただかずにはおきません。'
        ],
        a: 1,
        why: '〜には及びません politely tells the other person they need not trouble themselves. 〜までもありません judges something as too obvious or minor — it can sound dismissive here.'
      }
    ],
    tryit: {
      task: '<b>Make your own minimal pairs.</b> For each pair, write one original sentence where only A fits and one where only B fits, then explain the difference in one English line: (1) きらいがある / 傾向がある, (2) だけあって / とあって. Bonus: にひきかえ / に対して.',
      hint: 'Use the three questions: whose view? good or bad? formal or spoken? Change only the context, not the grammar point.',
      solution: [
        '# 1 きらいがある / 傾向がある',
        'A 部長は、結論を急ぐきらいがある。',
        '  (critical: a person’s bad habit)',
        'B 雨の日は来店客が減る傾向がある。',
        '  (neutral: a trend in data)',
        '',
        '# 2 だけあって / とあって',
        'A プロの料理人だけあって、包丁さばきが速い。',
        '  (praise: the skill fits the status)',
        'B 年に一度の祭りとあって、町は人であふれた。',
        '  (special occasion → result, reported)',
        '',
        '# Bonus にひきかえ / に対して',
        'A 去年の活気にひきかえ、今年は静かだ。',
        '  (contrast + the speaker’s judgement)',
        'B 東では増加したのに対して、西では減少した。',
        '  (neutral contrast)',
        '',
        '# Readings',
        '包丁さばき ほうちょうさばき knife work',
        '活気 かっき liveliness'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
