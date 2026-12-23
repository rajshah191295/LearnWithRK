/* Business Japanese & Keigo track — "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * All sentences are original; people and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'apologies': {
    quiz: [
      {
        q: 'You sent a client a quote with a wrong price. Which apology fits best on the phone?',
        o: [
          'すみません。(sumimasen)',
          '失礼しました。(shitsurei shimashita)',
          '大変申し訳ございません。(taihen mōshiwake gozaimasen)',
          'ごめんなさい。(gomen nasai)'
        ],
        a: 2,
        why: 'A real mistake that affects a client needs a heavy, formal apology. すみません and ごめんなさい are too light; 失礼しました is for small manners slips.'
      },
      {
        q: 'What is the usual <b>order</b> of a work apology?',
        o: [
          'Cause → apology → fix',
          'Apology → facts → cause → fix → prevention',
          'Fix → apology, and skip the cause',
          'Facts → who was to blame → apology'
        ],
        a: 1,
        why: 'Apologise first, then the facts, then the cause (owned by you), then the fix with a time, then what you will change so it does not happen again.'
      },
      {
        q: 'Which line <b>takes responsibility</b> instead of sounding like an excuse?',
        o: [
          '新人が入力したもので…',
          'システムが自動で作成したもので…',
          '確認が不十分だったのは私の責任です。',
          '先方の指示がわかりにくかったので…'
        ],
        a: 2,
        why: '「確認が不十分だったのは私の責任です」 (kakunin ga fujūbun datta no wa watashi no sekinin desu) owns the mistake. The others point at someone or something else.'
      },
      {
        q: 'When is <b>深くお詫び申し上げます</b> (fukaku owabi mōshiagemasu) most natural?',
        o: [
          'When you are a minute late to a team stand-up',
          'In a formal written apology for a serious problem',
          'When you bump into a colleague in the corridor',
          'When you thank a client for a gift'
        ],
        a: 1,
        why: 'It is very formal and mostly written — letters, official emails, public notices. In everyday speech it would sound out of proportion.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You work at Aoba System (fictional). Yesterday you emailed a client, Ishida-sama at Hikari Shōji, the meeting slides — but you attached last month’s version. Ishida-sama has just replied asking about numbers that look wrong. Write a short reply email in Japanese (with English notes) that contains all five parts of a work apology.',
      hint: 'Apologise first (申し訳ございません), state the facts (which file was wrong, which is right), own the cause (確認不足), give the fix with a time (本日中に / 添付いたします), and say how you will prevent it.',
      solution: [
        '件名:【お詫び】資料の差し替えについて',
        '',
        '株式会社ヒカリ商事 石田様',
        '',
        'いつもお世話になっております。',
        'アオバシステムのプリヤです。',
        '',
        '# 1 Apologise',
        'この度はご迷惑をおかけし、大変申し訳ございません。',
        '# 2 Facts',
        '昨日お送りした資料は、先月の版でございました。',
        '# 3 Cause (own it)',
        '送付前の確認が不十分でした。私の確認不足です。',
        '# 4 Fix, with a time',
        '正しい資料を本メールに添付いたしました。',
        'お手数ですが、こちらに差し替えていただけますでしょうか。',
        '# 5 Prevent',
        '今後は、送付前にファイル名と日付を必ず確認いたします。',
        '',
        '重ねてお詫び申し上げます。',
        'よろしくお願いいたします。',
        '',
        '(Notes: 差し替え sashikae = replace · 重ねて = once again)'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'cushion-words': {
    quiz: [
      {
        q: 'You need a client to fill in an extra form. Which cushion fits best?',
        o: [
          'お手数ですが (otesū desu ga)',
          'お言葉ですが (okotoba desu ga)',
          'せっかくですが (sekkaku desu ga)',
          'あいにく (ainiku)'
        ],
        a: 0,
        why: 'お手数ですが means “sorry for the trouble” — right when your request makes extra work for them. お言葉ですが is for disagreeing; せっかく and あいにく come before a “no”.'
      },
      {
        q: 'A client invites your team to an event you cannot attend. Which opening is most natural?',
        o: [
          'お手数ですが、行きません。',
          'せっかくですが、今回は見送らせていただきます。',
          '失礼ですが、行けません。',
          'お言葉ですが、無理です。'
        ],
        a: 1,
        why: 'せっかくですが (“it’s kind of you, but…”) recognises their kindness before declining. The others pair the wrong cushion with a blunt ending.'
      },
      {
        q: 'Which request sounds <b>softest</b> to a client?',
        o: [
          '確認してください。',
          '確認してもらえますか。',
          'ご確認いただけますか。',
          'お手数ですが、ご確認いただけますでしょうか。'
        ],
        a: 3,
        why: 'A cushion (お手数ですが) plus a soft ending (〜いただけますでしょうか) is the most polite of the four.'
      },
      {
        q: 'Why is “恐れ入りますが、お手数ですが、お忙しいところ恐縮ですが…” a poor choice?',
        o: [
          'Cushion words are only for written Japanese',
          'Stacking several cushions sounds stiff or even sarcastic',
          '恐れ入ります is rude to clients',
          'Cushions must come at the end of the sentence'
        ],
        a: 1,
        why: 'One cushion is enough. Three in a row sounds unnatural, and can feel like you are being sarcastic.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rewrite these three blunt lines for a client, Mori-sama, adding <b>one</b> suitable cushion word and a soft ending to each. Give the Japanese, a reading and the English. (1) 明日までに見積もりを送ってください。 (2) 来週の月曜日は無理です。 (3) ご予算はいくらですか。',
      hint: '(1) a request that creates work → お手数ですが / お忙しいところ恐縮ですが + 〜いただけますでしょうか. (2) a “no” → あいにく + 〜がございまして, then offer another day. (3) a sensitive question → 差し支えなければ / 失礼ですが + 教えていただけますか.',
      solution: [
        '# 1 A request',
        'お忙しいところ恐縮ですが、明日までにお見積もりをお送りいただけますでしょうか。',
        'o-isogashii tokoro kyōshuku desu ga, ashita made ni o-mitsumori o o-okuri itadakemasu deshō ka',
        '“I know you are busy, but could you possibly send the quote by tomorrow?”',
        '',
        '# 2 A “no” + an alternative',
        'あいにく、来週の月曜日は先約がございまして…',
        '火曜日の午後でしたら、いかがでしょうか。',
        'ainiku, raishū no getsuyōbi wa sen’yaku ga gozaimashite… kayōbi no gogo deshitara, ikaga deshō ka',
        '“Unfortunately I have a prior appointment next Monday… would Tuesday afternoon suit you?”',
        '',
        '# 3 A sensitive question',
        '差し支えなければ、ご予算を教えていただけますか。',
        'sashitsukae nakereba, go-yosan o oshiete itadakemasu ka',
        '“If you don’t mind, could you tell me your budget?”'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'keigo-mistakes': {
    quiz: [
      {
        q: 'Which is <b>double keigo</b> (two honorifics on one verb)?',
        o: ['おっしゃいました', 'おっしゃられました', '申しました', '言いました'],
        a: 1,
        why: 'おっしゃる is already respectful; adding 〜られる stacks a second honorific. Use おっしゃいました.'
      },
      {
        q: 'A client asks what your manager Tanaka said. Which reply is correct?',
        o: [
          '田中部長がおっしゃっていました。',
          '田中さんがおっしゃっていました。',
          '部長の田中が申しておりました。',
          '田中部長様が申されました。'
        ],
        a: 2,
        why: 'To a client, your own manager is on your side: title before the name, no -san, and a humble verb (申す).'
      },
      {
        q: 'You are guiding a visitor. Which sentence is correct?',
        o: [
          '受付で伺ってください。',
          '受付でお尋ねください。',
          '受付で拝見してください。',
          '受付で申してください。'
        ],
        a: 1,
        why: 'The visitor’s action needs a respectful form: お尋ねください. 伺う, 拝見する and 申す are humble verbs for your own actions.'
      },
      {
        q: 'At the end of the day you leave before your manager. What is the safe phrase?',
        o: ['ご苦労様です。', '了解です。', 'お疲れ様です。お先に失礼します。', 'お世話様です。'],
        a: 2,
        why: 'お疲れ様です + お先に失礼します is the standard. Many people hear ご苦労様 as something said downward, to juniors.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new colleague at Aoba System (fictional) wrote this email to a client. Find and fix the four keigo mistakes, and say why each is wrong:<br>「小林様、昨日おっしゃられた件ですが、弊社の中村部長がご覧になられて、了解しましたとおっしゃっていました。こちらが資料になります。」',
      hint: 'Look for: a double honorific, raising your own boss to a client (twice), a casual “understood”, and shop-counter keigo.',
      solution: [
        '# Fixed',
        '小林様、昨日おっしゃった件ですが、',
        '部長の中村が拝見し、承知しましたと申しておりました。',
        'こちらが資料でございます。',
        '',
        '# Why',
        '1 おっしゃられた → おっしゃった: double keigo',
        '2 中村部長がご覧になられて → 部長の中村が拝見し:',
        '  own boss to a client = humble verb, no honorific',
        '  (ご覧になられる was also double keigo)',
        '3 了解しました → 承知しました: safer toward clients',
        '  おっしゃっていました → 申しておりました (own side)',
        '4 資料になります → 資料でございます: shop-counter keigo'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
