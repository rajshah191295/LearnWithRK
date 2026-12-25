/* English for Japanese Speakers track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * All sentences are original; names and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'be-katakana': {
    quiz: [
      { q: '普通の集合住宅に住んでいます。ロンドンの同僚に何と言いますか？', o: ['I live in a mansion.', 'I live in a flat near the station.', 'I live in a mansion room.', 'I live in a condominium house.'], a: 1,
        why: '英語の<b>mansion</b>はとても大きく高価な家です。集合住宅の住まいは<b>flat</b>（英）または<b>apartment</b>（米）です。' },
      { q: '配達の遅れで顧客が怒っています。どう報告しますか？', o: ['We got a claim from the customer.', 'The customer made a claim call.', 'The customer is claiming.', 'We got a complaint from the customer.'], a: 3,
        why: '不満のある顧客がするのは<b>complaint</b>です。<b>claim</b>は何かが本当だと主張すること、または保険などでお金を請求することです。' },
      { q: '同じ意味の普通の英語でもあるカタカナ語はどれ？', o: ['スケジュール (schedule)', 'スキルアップ (skill up)', 'コンセント (consent)', 'アポ (apo)'], a: 0,
        why: '<b>Schedule</b>は本物の英語です。“Skill up” は英語の表現ではなく、<b>consent</b>は許可という意味、“apo” は appointment の日本だけの短縮形です。' },
      { q: 'カタカナ語が本当の英語か分かりません。最も安全な方法は？', o: ['使ったうえで “in Japanese English” と付け足す。', 'カタカナの音でゆっくりつづる。', '平易な言葉で考えを説明する。', 'その話題を避ける。'], a: 2,
        why: '平易な説明（“I want to improve my English skills”）は必ず通じます。和製英語をゆっくり言っても英語にはなりません。' }
    ],
    tryit: {
      task: '<b>カタカナ英語を直しましょう。</b>海外の同僚向けに書き直してください：(1)“I will take an apo with the client.” (2)“My note PC is broken, so I need a new one.” (3)“This year I want to skill up.” (4)“Our office had a reform last month.”',
      hint: '日本にしかない単語を探し、完全な英語に置き換えるか、言いたいことを説明します。',
      solution: [
        '# 解答例',
        '1. I will make an appointment with the client.',
        '2. My laptop is broken, so I need a new one.',
        '3. This year I want to improve my skills.',
        '   (or: learn new skills / get better at …)',
        '4. Our office was renovated last month.',
        '   (reform = 法律や制度を変えること)'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'be-sounds': {
    quiz: [
      { q: '英語の<b>desk</b>は何拍（何音節）ですか？', o: ['3拍：de-su-ku', '2拍：des-ku', '1拍：desk', '4拍：de-e-su-ku'], a: 2,
        why: '<b>desk</b>は1音節です。デスクが3拍なのは、日本語が s と k の後に母音 u を足すからです。' },
      { q: 'レッスンでは5語でカタカナ22拍でした。英語では何拍でしたか？', o: ['7', '10', '15', '22'], a: 0,
        why: 'desk、strike、test（各1）＋ deadline、schedule（各2）= <b>7</b>。10 は足した母音の数です。' },
      { q: '<b>develop</b>で強く言う音節はどれ？', o: ['DE-vel-op', 'de-VEL-op', 'de-vel-OP', '3つとも同じ'], a: 1,
        why: '英語は1語につき1つの音節を強く言います：de-<b>VEL</b>-op。すべて同じ重さで言うと、単語が聞き取りにくくなります。' },
      { q: '電話で L と R を含むサーバー名を伝えます。最も良い方法は？', o: ['大きな声で言う。', 'カタカナで言う。', '飛ばして、相手が見つけてくれることを願う。', 'コードワード（L as in Lima）でつづり、チャットにも貼る。'], a: 3,
        why: 'コードワードと文字の記録で r/l の問題は完全になくなります。聞き分けられない音は、声を大きくしても解決しません。' }
    ],
    tryit: {
      task: '<b>数えて印を付けましょう。</b>各単語のカタカナ表記を書き、カタカナの拍数と英語の音節数を数え、強く言う音節に印を付けてください：<b>meeting</b>、<b>release</b>、<b>project</b>（名詞）、<b>update</b>（名詞）。',
      hint: 'カタカナの1拍はかな1文字です（小さい ッ や ー も数えます）。英語の1音節には母音の音が1つあります。2音節の名詞は最初を強く言うことが多いです。',
      solution: [
        '# 解答例',
        'meeting  ミーティング 5拍 · 2音節 · MEET-ing',
        'release  リリース     4拍 · 2音節 · re-LEASE',
        'project  プロジェクト 5拍 · 2音節 · PROJ-ect（名詞）',
        'update   アップデート 6拍 · 2音節 · UP-date（名詞）',
        '',
        '英語の拍は常に少ない：足した母音を落とします。'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'be-polite': {
    quiz: [
      { q: '顧客に対して安全な基本の依頼はどれ？', o: ['Send me the file.', 'Please send me the file.', 'Could you send me the file by Friday?', 'You must send me the file.'], a: 2,
        why: '<b>Could you …?</b>は丁寧な質問で、日付で明確になります。“Please” ＋命令はやはり指示です。' },
      { q: '“Would you mind checking this today?” と頼むと、同僚が “Not at all.” と答えました。意味は？', o: ['いいえ、やりません。', 'はい、やります。', '分かりません。', 'また後で。'], a: 1,
        why: '<b>Mind</b>は「嫌だと思う」という意味です。“Not at all” = 「全然嫌ではない」、つまり<b>はい</b>、やってくれます。' },
      { q: '<b>Would you mind</b>の後の正しい形は？', o: ['Would you mind to send it?', 'Would you mind send it?', 'Would you mind sent it?', 'Would you mind sending it?'], a: 3,
        why: '<b>mind</b>の後は -ing 形です：Would you mind <b>sending</b> it?' },
      { q: '依頼のあとでメールを締めます。よろしくお願いしますに最も合う一文は？', o: ['Thanks in advance.', 'Please be kind to me.', 'I humbly request.', 'Please treat me well.'], a: 0,
        why: '直訳はありません。依頼のあとなら<b>Thanks in advance</b>や<b>Thank you for your help</b>が役目を果たします。' }
    ],
    tryit: {
      task: '<b>丁寧にしましょう。</b>それぞれの相手に合わせて書き直してください：(1) 上司へ：“Review my PR.” (2) 顧客へ：“Send the test data.” (3) 別チームの仲間へ、大きなお願い：“Help me with the demo on Saturday.” (4) 退社するとき：お疲れ様です。',
      hint: '相手と依頼の大きさで Can / Could / Would you mind を選び、理由か日付を添えます。お疲れ様ですは、帰るときに本当に言いたいことを考えます。',
      solution: [
        '# 解答例',
        '1. Could you review my pull request today?',
        '   It blocks the release.',
        '2. Could you send us the test data by Thursday?',
        '3. Would you mind helping me with the demo',
        '   on Saturday? I know it’s your day off.',
        '4. Thanks for today. See you tomorrow!'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
