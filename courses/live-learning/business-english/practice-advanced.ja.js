/* English for Japanese Speakers track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * All sentences are original; names and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'be-review': {
    quiz: [
      { q: '明確でやさしいコメントはどれですか？', o: ['Wrong. Why did you do this?', 'This is bad code.', 'issue: this loop skips the last item. Could we use <code>for item in items:</code>?', 'Fix it.'], a: 2,
        why: 'ラベル、<b>何が問題か</b>、そして<b>質問の形の提案</b>。人ではなく、コードについて話しています。' },
      { q: 'レビューでの<b>nit</b>の意味は？', o: ['小さく、任意の指摘', '重大なバグ', 'セキュリティの問題', '承認'], a: 0,
        why: 'nit は名前やタイプミスのような小さな指摘で、マージを止めません。' },
      { q: 'ブロッキング1、nit 1、質問1、称賛1のレビューです。判定は？', o: ['Approve', 'Comment only', 'Close the PR', 'Request changes'], a: 3,
        why: '<b>ブロッキング</b>の指摘が1つでもあれば Request changes です。nit と質問だけなら止めません。' },
      { q: '<b>PTAL</b>の意味は？', o: ['Pull the actual log', 'Please take a look', 'Passed the automated linter', 'Pending tests and logs'], a: 1,
        why: 'PTAL = <b>please take a look</b>（確認をお願いします）。PR を更新したあとによく書きます。LGTM = looks good to me。' }
    ],
    tryit: {
      task: '<b>レビューを書き直しましょう。</b>同僚の PR へのあなたの下書き：(1)“Why no error handling?” (2)“Bad name.” (3)“This is slow.”（その関数はユーザーごとにテーブル全体を読み込みます）。それぞれラベル、何がなぜ問題か、提案を付けて書き直してください。',
      hint: 'issue、suggestion、nit、question などのラベルを使います。何が起こりうるかを書き、自分の考えを “Could we …?” に変えます。',
      solution: [
        '# 解答例',
        '1. question: what happens if the API times out?',
        '   Could we catch the error and show a message?',
        '2. nit: maybe user_count instead of n?',
        '   Not blocking.',
        '3. issue (blocking): this reads the whole table',
        '   for each user, so it gets slow as users grow.',
        '   Could we load the table once before the loop?'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'be-no': {
    quiz: [
      { q: '米国の顧客が “That might be a little difficult.” と聞きました。どう受け取ることが多いでしょう？', o: ['はっきりしたノー', '難しいが可能：頑張ってくれる', '怒っている', 'もっとお金が必要'], a: 1,
        why: '日本語ではやわらかいノーですが、多くの英語話者には<b>“hard, but possible”</b>と聞こえます。' },
      { q: '明確でやさしいノーの4つの部分は？', o: ['Sorry, sorry, sorry, maybe', 'Yes, but, maybe, later', 'ノー、理由、選択肢、質問', '理由、理由、理由、ノー'], a: 2,
        why: '<b>ノー</b>＋短い<b>理由</b>＋<b>選択肢</b>＋<b>質問</b>で、相手が決められます。' },
      { q: '3月リリースには40ポイント中38ポイントが計画済みです。ダークモードは8ポイント。8ポイントのエクスポート機能と入れ替えると、合計はいくつ？', o: ['38', '46', '30', '40'], a: 0,
        why: '38 − 8 + 8 = <b>38</b> なので、3月は 40 に収まります。' },
      { q: '丁寧で、かつはっきりしたノーはどれですか？', o: ['We will consider it.', 'It is a little difficult.', 'Maybe we can try.', 'I’m afraid we can’t add it to the March release.'], a: 3,
        why: '<b>I’m afraid</b> で丁寧になり、内容ははっきりノーのままです。' }
    ],
    tryit: {
      task: '<b>はっきりノーと言いましょう。</b>顧客の依頼：“Can you translate the whole app into French by the end of this month?” チームは今月メニュー（約200文字列）はできますが、ヘルプページ（約2,000文字列）はできません。返信を書いてください。',
      hint: 'ノー、理由（数字つき）、選択肢、質問。短く、感じよく。',
      solution: [
        '# 解答例',
        'I’m afraid we can’t translate the whole app by the',
        'end of this month. The help pages alone have about',
        '2,000 strings.',
        'We can do the menus (about 200 strings) this month,',
        'and the help pages next month. Or we can start with',
        'the five most-used help pages.',
        'Which option works better for you?'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'be-clarify': {
    quiz: [
      { q: '英国の取引先が 03/04/2027 と書きました。おそらくどの日付ですか？', o: ['4 March 2027', '3 April 2027', '2027 March 4', '日付ではない'], a: 1,
        why: '英国や欧州の多くは<b>日が先</b>：4月3日です。米国では 03/04 は3月4日です。' },
      { q: '通話は1月12日（火）10:00 JST です。ニューヨーク（EST、UTC−5）では何時？', o: ['火曜 20:00', '火曜 01:00', '月曜 20:00', '月曜 10:00'], a: 2,
        why: '10:00 JST = 火曜 01:00 UTC。そこから5時間引いて<b>月曜 20:00</b>です。' },
      { q: '3,500万円を英語で言うと？', o: ['35 million yen', '3,500 man yen', '35 thousand yen', '350 million yen'], a: 0,
        why: '3,500 × 10,000 = 35,000,000 = <b>35 million</b> yen。日本語は4桁、英語は3桁で区切ります。' },
      { q: '誰も読み間違えない日付の書き方はどれ？', o: ['03/04/27', '3.4.27', '4/3', '4 March 2027'], a: 3,
        why: '月を単語で書く（<b>4 March 2027</b>）か、ISO 8601（2027-03-04）を使います。' }
    ],
    tryit: {
      task: '<b>招待を直しましょう。</b>東京、ロンドン、ニューヨークのチームが読み間違えないように書き直してください：“Kick-off on 02/03 at 9:00. Budget is 1億2千万円.” キックオフは2027年2月3日（水）東京時間 9:00 です。',
      hint: '月の名前を書き、時刻にタイムゾーンと UTC を付け、1億 = 100 million を使って 1億2千万を換算します。',
      solution: [
        '# 解答例',
        'Kick-off: Wednesday, 3 February 2027,',
        '09:00 JST (00:00 UTC).',
        'London: 00:00 Wed 3 Feb (GMT).',
        'New York: 19:00 Tue 2 Feb (EST).',
        'Budget: 120 million yen (1億2千万円).',
        'Just to confirm: does this time work for everyone?'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
