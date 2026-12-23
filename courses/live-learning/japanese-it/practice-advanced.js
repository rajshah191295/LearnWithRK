/* Japanese for IT Work track — "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons
 * (estimates, spec questions, incidents & releases). All sentences are original; people and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'estimates-ja': {
    quiz: [
      {
        q: 'The spec is not fixed yet and the client asks “how long?”. Which answer fits best?',
        o: [
          '10人日です。',
          '概算ですが、8〜14人日程度を想定しております。',
          'まだ分かりません。',
          'たぶん大丈夫です。'
        ],
        a: 1,
        why: 'Early on, give a 概算 (rough estimate) as a range and say it is rough. A single number will be remembered as a promise; “I don’t know” gives the client nothing to plan with.'
      },
      {
        q: 'Your team counts 1 人月 as 20 人日. The estimate is 30 人日. How many 人月 is that?',
        o: ['0.5 人月', '1.0 人月', '1.5 人月', '3.0 人月'],
        a: 2,
        why: '30 ÷ 20 = 1.5 人月. Always state the rule you used — some teams count 21 days or more.'
      },
      {
        q: 'What does <b>前提条件</b> mean in an estimate?',
        o: ['The price', 'The assumptions the number depends on', 'The items out of scope', 'The finish date'],
        a: 1,
        why: '前提条件 (zentei jōken) are the assumptions, e.g. 「仕様確定後の着手を前提としております」. What is left out is 対象外 (taishōgai).'
      },
      {
        q: 'The client asks you to lower the estimate. What is the best reply?',
        o: [
          'テストを省略すれば、すぐに下げられます。',
          '承知しました。半分にします。',
          'テストを減らすことはおすすめできませんが、出力項目を絞る案でしたら、2人日ほど削減できます。',
          '見積もりは変えられません。'
        ],
        a: 2,
        why: 'Trade scope, not quality: keep the tests, offer a smaller scope with a concrete saving.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Mori-sama at Nishikaze Foods (fictional) asks for an estimate to add a “password reset by email” feature. You think: design 1 人日, build 3, unit test 1.5, integration test 1, review 0.5, plus 10% contingency. One person, starting Mon Apr 5, 2027. Write the key lines of your email in Japanese: the total effort (人日), one 前提条件, one 対象外 item, and the finish date with the weekday.',
      hint: 'Add the tasks (7 人日), add 10% (0.7), round the working days up (8). Count business days from Mon Apr 5: the 8th is Wed Apr 14. Use 〜を前提としております and 〜は今回の対象外とさせていただきます.',
      solution: [
        '# Numbers',
        '1 + 3 + 1.5 + 1 + 0.5 = 7.0 人日',
        '予備 10% = 0.7 → 合計 7.7 人日',
        '1名 · 8営業日 → 4/5(月)〜4/14(水)',
        '',
        '# Email lines',
        '件名:【お見積もり】パスワード再設定機能の追加',
        '西風フーズ株式会社 森様',
        'いつもお世話になっております。〇〇の〇〇です。',
        '標記の件、お見積もりを添付いたしましたので、',
        'ご査収ください。',
        '工数:7.7人日(予備を含む)',
        '4月5日(月)に着手し、',
        '4月14日(水)の完了を予定しております。',
        'メール送信の仕組みは、既存のものを',
        '利用することを前提としております。',
        'SMSでの再設定は、今回の対象外と',
        'させていただきます。',
        'ご不明な点がございましたら、お知らせください。'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'spec-questions': {
    quiz: [
      {
        q: 'Which question is easiest for a busy client to answer?',
        o: [
          '検索画面について説明していただけますか。',
          '出荷日の検索は、期間での指定という理解でよろしいでしょうか。',
          '検索画面はどうしますか。',
          '仕様書がよく分かりません。'
        ],
        a: 1,
        why: 'A closed question that states your understanding: the client can answer with one word. Open questions take a long time and often get vague answers.'
      },
      {
        q: 'Section 3.4 says 50 rows and section 5.2 says 100 rows. How do you ask?',
        o: [
          '仕様書が間違っています。',
          '100件で作ります。',
          '一覧の最大件数について、3.4節では50件、5.2節では100件となっております。どちらが正しいでしょうか。',
          'どちらでもいいですか。'
        ],
        a: 2,
        why: 'Quote both places and ask which is correct — no blame, and the client can answer quickly.'
      },
      {
        q: 'What goes in the 「当方の想定」 column of a QA list?',
        o: ['The client’s name', 'Your own assumption or proposal', 'The answer date', 'The section number'],
        a: 1,
        why: '当方の想定 (tōhō no sōtei) is your assumption. The client can simply agree, and you can keep working with it until they answer.'
      },
      {
        q: 'The answer has not come yet. Which sentence keeps work moving?',
        o: [
          'ご回答をいただくまで、作業を止めます。',
          'ご回答をいただくまでは、A案で進めさせていただきます。',
          '早く回答してください。',
          '回答がなければ、何もしません。'
        ],
        a: 1,
        why: 'Say how you will proceed until the answer comes. It is polite and protects the schedule.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A spec line for a booking screen says: 「予約日は当日以降を入力できること。キャンセルは前日まで可能とする。」 Write two questions for the QA list in Japanese: (1) check whether “the day before” means until 23:59 of the previous day, and (2) ask what should happen when a user tries to cancel on the day itself — offer two options and recommend one. Add a reply date (Fri Jun 4, 2027).',
      hint: 'Use 〜という理解でよろしいでしょうか for (1), and A案 / B案 + 弊社としては〜を推奨いたします for (2). Dates: 6月4日(金).',
      solution: [
        '# Q1 · check understanding',
        '「前日まで」は、前日の23時59分までに',
        'キャンセル操作が完了した場合、',
        'という理解でよろしいでしょうか。',
        '',
        '# Q2 · edge case + options',
        '当日にキャンセルしようとした場合、',
        'A案:キャンセルボタンを非表示にする',
        'B案:エラーメッセージを表示する',
        'のどちらがよろしいでしょうか。',
        '弊社としてはB案を推奨いたします。',
        '(理由が分かるため)',
        '',
        '# Reply date',
        '6月4日(金)までにご回答いただけますと',
        '幸いです。それまでは、B案で',
        '進めさせていただきます。'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'incident-reports': {
    quiz: [
      {
        q: 'What is the difference between <b>障害</b> and <b>不具合</b>?',
        o: [
          'They mean exactly the same',
          '障害: users are affected now (outage, slowness); 不具合: a defect in the product',
          '障害 is a small bug; 不具合 is a large outage',
          '障害 is only for hardware'
        ],
        a: 1,
        why: 'A 障害 (shōgai) hits the service now; a 不具合 (fuguai) is a defect that may or may not be hurting anyone yet.'
      },
      {
        q: 'Which sentence belongs in a 第一報 (first report) when the cause is unknown?',
        o: [
          'たぶんネットワークの問題だと思います。',
          'すぐ直ります。',
          '原因は調査中です。次回は10時までにご報告いたします。',
          '原因が分かったらご連絡します。'
        ],
        a: 2,
        why: 'State that the cause is under investigation and give the next update time. Guesses and “soon” without a time cause trouble later.'
      },
      {
        q: 'Rolling back to the previous version to stop the harm quickly is a …',
        o: ['恒久対応', '暫定対応', '再発防止策', '計画停止'],
        a: 1,
        why: '暫定対応 (zantei taiō) is the quick workaround. 恒久対応 removes the cause; 再発防止策 prevents it happening again.'
      },
      {
        q: 'A release runs 22:00–23:30. What should the notice say about impact?',
        o: [
          'Nothing — users will notice',
          '作業中(約90分間)は、システムをご利用いただけません。',
          'システムが少し止まります。',
          '夜なので影響はありません。'
        ],
        a: 1,
        why: 'Give the impact in the users’ words with the length: about 90 minutes in which the system cannot be used.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> At 13:05 your monitoring shows that the login screen of a client’s staff portal returns errors for about half the users. You detected it at 13:15. The cause is unknown; the release yesterday changed the login library. Write a 第一報 in Japanese with: subject, 事象, 発生日時, 影響範囲 (what works, what doesn’t), 原因 (honestly), what you are doing now, and the next update time (14:00).',
      hint: 'Use 【障害報告・第一報】 in the subject, 〜事象が発生しております, 原因は調査中です, 〜との関連を確認しております, and 次回のご報告:14時までに….',
      solution: [
        '件名:【障害報告・第一報】',
        'ログインできない事象について',
        '',
        '現在、スタッフポータルにログインできない',
        '事象が発生しております。',
        '発生日時:〇月〇日(〇) 13時5分ごろ',
        '影響範囲:約半数の利用者がログイン不可',
        '(ログイン済みの方は、そのままご利用可能)',
        '原因:調査中です。昨日のリリースとの',
        '関連を確認しております。',
        '対応状況:切り戻しの準備を進めております。',
        '次回のご報告:14時までにご連絡いたします。',
        '',
        'ご迷惑をおかけし、申し訳ございません。'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
