/* English for Japanese Speakers track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * All sentences are original; names and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'be-email': {
    quiz: [
      { q: '英語の仕事のメールで、依頼はどこに書きますか？', o: ['背景の後、最後の段落', 'あいさつの直後の1行目', '件名だけ', '最後の追伸'], a: 1,
        why: '読み手は冒頭を流し読みします。依頼（または目的）を<b>1行目</b>に書き、その後に詳細を書きます。' },
      { q: '英語のメールで、いつもお世話になっておりますはどうなりますか？', o: ['“Thank you for always being in your care.” と訳す。', '件名に入れる。', '普通は省くか、短く “Hope you’re well.” を使う。', '署名に移す。'], a: 2,
        why: '英語では役目がありません。ほとんどの人は省き、短い親しみのある一文は任意です。' },
      { q: '最も良い件名はどれ？', o: ['Review by Thu 14 Jan: login screen design', 'Hello', 'About the screen', 'Request (important!!)'], a: 0,
        why: '良い件名には<b>行動と日付</b>があり、読み手は開く前に何をすべきか分かります。' },
      { q: 'レッスンでは直訳のメールは66語でした。英語版は何語でしたか？', o: ['66', '58', '51', '43'], a: 3,
        why: '書き直しは<b>43</b>語でした。決まり文句を省き、背景を具体的な1点にまとめました。' }
    ],
    tryit: {
      task: '<b>メールを書き直しましょう。</b>ケンタから顧客ローラへの下書き：“Thank you as always for your support. This is Kenta from Hoshino Digital. Sorry to bother you when you are busy. Regarding the test environment, we prepared it. If possible, could you kindly tell us your available time for the demo? Thank you for your consideration.” 件名と短い英語のメールを書いてください。',
      hint: 'ケンタはローラに何を、いつまでに求めていますか？それを最初に。具体的な1点を残し、決まり文句は省きます。',
      solution: [
        '# 解答例',
        'Subject: Demo time by Wed 20 Jan: test environment ready',
        '',
        'Hi Laura,',
        '',
        'Could you tell us a good time for the demo',
        'by Wednesday, 20 January?',
        '',
        'The test environment is ready, and the demo',
        'takes about 30 minutes.',
        '',
        'Best regards,',
        'Kenta Mori · Hoshino Digital'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'be-meetings': {
    quiz: [
      { q: '英語圏の多くのチームで、“Any objections?” の後の沈黙は普通どういう意味ですか？', o: ['“I need time to think.”（考える時間がほしい）', '“I agree” または “no objection”（賛成・異議なし）', '“I disagree strongly.”（強く反対）', '“Please repeat.”（もう一度）'], a: 1,
        why: '沈黙はしばしば<b>賛成</b>と受け取られます。懸念があれば、その場で言いましょう。' },
      { q: '丁寧に発言の番を得られるフレーズはどれ？', o: ['Wait, wait, wait.', 'You are wrong.', 'Sorry to jump in. Could I add something?', 'Please be quiet.'], a: 2,
        why: '短いおわびと質問は丁寧で普通です：<b>Sorry to jump in. Could I add something?</b>' },
      { q: '議論中の “the API” が何を指すか分かりません。何と言いますか？', o: ['Just to check: do you mean the public API or the admin API?', 'I understand.', '何も言わず、後で調べる。', 'What?'], a: 0,
        why: '2つの選択肢を示すと答えやすくなります。分からないのにうなずくと賛成と受け取られます。' },
      { q: 'レッスンでは API の上限は毎分100回でした。なぜ案Aはリスクだったのですか？', o: ['計画では50回しか必要なかった。', '上限が高すぎた。', 'API が無料だった。', '計画では毎分約150回必要だった。'], a: 3,
        why: '150 は上限の 100 を超えています。<b>数字つきの</b>意見が決定を変えました。' }
    ],
    tryit: {
      task: '<b>4つの一文を準備しましょう。</b>明日の通話でリリース日が決まります。60件中20件のテストがまだ失敗しているので、金曜日は早すぎると思っています。各フレーズの種類（発言の機会を得る、意味を確認する、意見＋理由、話をまとめる）ごとに1文ずつ書いてください。',
      hint: 'ノートの4つの型を使います。理由に数字（60件中20件）を入れ、自分の行動に日付を付けます。',
      solution: [
        '# 解答例',
        '1. Sorry to jump in. Could I add something?',
        '2. Just to check: do you mean Friday in Tokyo',
        '   time or US time?',
        '3. I see a risk with Friday: 20 of 60 test cases',
        '   still fail. Could we move it to Tuesday?',
        '4. So, to confirm: we release on Tuesday, and',
        '   I’ll share the test results on Monday.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'be-standup': {
    quiz: [
      { q: '正しい文はどれ？', o: ['I have finished the API yesterday.', 'I finished the API yesterday.', 'I am finished the API yesterday.', 'I finish the API yesterday.'], a: 1,
        why: '終わった時点を表す語（<b>yesterday</b>）には<b>過去形</b>を使います。現在完了形は終わった時点とは一緒に使いません。' },
      { q: '今日の午後に PR を出すことをすでに決めています。何と言いますか？', o: ['I open a PR this afternoon.', 'I opened a PR this afternoon.', 'I’m going to open a PR this afternoon.', 'I have opened a PR this afternoon.'], a: 2,
        why: '<b>going to</b>はすでに決めた予定に使います。' },
      { q: '10件中7件のテストが通過。どう報告しますか？', o: ['The tests are about 70% done.', 'The tests are 7% done.', 'The tests are finished.', 'The tests are 10 of 7.'], a: 0,
        why: '7 / 10 = 70%。<b>about</b>で見積もりだと示せます。' },
      { q: '申請した権限を待っています。はっきり伝えている文はどれ？', o: ['Access is maybe coming.', 'I got access yesterday.', 'I will have no access.', 'I still haven’t got access to staging. Could someone from Ops help?'], a: 3,
        why: '<b>still haven’t</b> = まだで、待っている状態。名前かチームを挙げて助けを求めます。' }
    ],
    tryit: {
      task: '<b>スタンドアップを書きましょう。</b>昨日はログインのバグ（LOG-88）を直しました。今日はテストを追加中で、午後4時にステージングへデプロイする予定です。顧客からのテストデータが届かず、作業が止まっています。3〜4文で報告を書いてください。',
      hint: '昨日は過去形、今は現在進行形、予定は going to、ブロッカーは still haven’t。誰かに助けを求めます。',
      solution: [
        '# 解答例',
        'Yesterday I fixed the login bug, LOG-88.',
        'Today I’m adding tests, and I’m going to deploy',
        'to staging at 4 p.m.',
        'I’m blocked: we still haven’t received the test',
        'data from the client. Mike, could you ask them',
        'about it today?'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
