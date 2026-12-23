/* Japanese for IT Work track — "Check yourself" quizzes and "What would you do?" tasks for the Real world cases.
 * All sentences are original; people and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'jt-first-week': {
    quiz: [
      {
        q: 'You need a VPN account and don’t know the process. What do you ask?',
        o: [
          'VPNをください。',
          'VPNのアカウント申請は、どなたにお願いすればよろしいでしょうか。',
          'VPNがないので仕事ができません。',
          'VPNは誰の責任ですか。'
        ],
        a: 1,
        why: 'Ask <b>who</b> handles the request, politely. Every company has its own route and approver.'
      },
      {
        q: 'A colleague says 「締め処理でエラーが出ています」 and you are not sure what 締め処理 means on this project. What do you do?',
        o: [
          'Guess from the kanji and carry on',
          'Ask: 「締め処理」とは、具体的にどの処理を指しますか。— and add it to your glossary',
          'Say nothing until the end of the week',
          'Search the internet for a general definition only'
        ],
        a: 1,
        why: 'Business words often have a project-specific meaning (daily? monthly? per depot?). Ask what it means here and keep a personal 用語集.'
      },
      {
        q: 'You are given your first ticket. What should you confirm before starting?',
        o: ['Who wrote the ticket', 'The 完了条件 (what counts as done) and the due date', 'The colour of the screen', 'Nothing — just start'],
        a: 1,
        why: '完了条件 (kanryō jōken): e.g. 「単体テストとレビューまで、という認識で合っていますか。」 Confirm it once, at the start.'
      },
      {
        q: 'Which 週報 heading tells your lead what is blocking you?',
        o: ['今週の実績', '来週の予定', '課題・相談事項', '件名'],
        a: 2,
        why: '課題・相談事項 (kadai · sōdan jikō) lists issues and questions — e.g. an access request still waiting — so someone can act.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> It is your first Monday on a project for Tsubame Clinic Systems (fictional). Write in Japanese: (1) a 2-sentence self-introduction for the 朝会 that mentions your last project, (2) a question asking where the design documents are stored, and (3) a Friday 週報 with the three headings, including one 課題 (your test-environment account is still not issued).',
      hint: 'Use 本日からこのプロジェクトに参加しました, 〜を担当しておりました, 資料の格納場所を教えていただけますか, and the headings ■ 今週の実績 / ■ 来週の予定 / ■ 課題・相談事項.',
      solution: [
        '# 1 朝会 intro',
        '本日からこのプロジェクトに参加しました、',
        '〇〇と申します。前のプロジェクトでは、',
        'Reactでの画面開発を担当しておりました。',
        'よろしくお願いいたします。',
        '',
        '# 2 Where are the documents?',
        '設計書の格納場所を',
        '教えていただけますか。',
        '',
        '# 3 週報',
        '件名:【週報】〇〇 〇/〇〜〇/〇',
        '■ 今週の実績',
        '・開発環境の構築、設計書の読み込み',
        '・チケット#〇〇 → 完了(レビュー済み)',
        '■ 来週の予定',
        '・チケット#〇〇に着手',
        '■ 課題・相談事項',
        '・テスト環境のアカウントが未発行のため、',
        '  結合テストの準備ができておりません'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'jt-incident': {
    quiz: [
      {
        q: 'You find a production incident. Who do you usually tell first?',
        o: ['The client directly, before anyone else', 'Your PM or team lead, with the facts and the start time', 'Nobody until you know the cause', 'Only the people who use the system'],
        a: 1,
        why: 'Tell your own PM / lead first (相談). Usually the PM owns the message to the client and decides the next steps with you.'
      },
      {
        q: 'Detected at 08:52, first report sent at 09:10. How long did the first report take?',
        o: ['8 minutes', '18 minutes', '28 minutes', '38 minutes'],
        a: 1,
        why: '09:10 − 08:52 = 18 minutes. Many teams aim for about 30 minutes — check your contract or SLA.'
      },
      {
        q: 'Why ask the client before rolling back?',
        o: [
          'Because rolling back is always forbidden',
          'Because it also removes the new features they may rely on — they should agree',
          'Because the client must do the rollback',
          'You don’t need to ask'
        ],
        a: 1,
        why: '「切り戻しを実施してもよろしいでしょうか」 — and say what will be lost until the fix.'
      },
      {
        q: 'Which is a good 再発防止策?',
        o: [
          '今後は十分注意いたします。',
          '担当者を注意しました。',
          'リリース前チェックに「環境差分の確認」を追加いたしました。',
          '同じことが起きないように頑張ります。'
        ],
        a: 2,
        why: 'Prevention must be concrete and checkable, and fix the process gap from the why-why analysis — not “be careful” or blame a person.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A nightly batch at Hibari Bank Services (fictional) failed, so 3,200 customers did not receive their monthly statement email at 07:00. It was found at 08:10, fixed by re-running the batch at 09:30. Cause: a new password for the mail server was set in production but not in the batch settings. Do a short why-why analysis (3–4 levels) and write the 再発防止策 and the 障害報告書 lines for 影響範囲 and 原因 in Japanese.',
      hint: 'Keep asking なぜ? until you reach a process gap (e.g. no list of where the password is used). Prevention: something anyone can check. Use numbers in the 影響範囲.',
      solution: [
        '# なぜなぜ分析',
        '事象:明細メールが送信されなかった',
        'なぜ1:バッチがメールサーバーに接続できない',
        'なぜ2:バッチの設定が古いパスワードのまま',
        'なぜ3:変更時に、バッチ側の更新が漏れた',
        'なぜ4:パスワードの利用箇所の一覧がなかった',
        '',
        '# 障害報告書',
        '影響範囲:お客様3,200名に、',
        '  明細メールが約2時間半遅れて送信',
        '原因:メールサーバーのパスワード変更時に、',
        '  バッチ設定の更新が漏れていたため',
        '',
        '# 再発防止策',
        '・パスワードの利用箇所一覧を作成',
        '・変更手順に一覧の確認を追加',
        '・バッチ失敗時に即時通知する監視を追加'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'jt-change-request': {
    quiz: [
      {
        q: 'In a meeting, the client asks for “a small change” in this release. What do you say?',
        o: [
          '簡単なので大丈夫です。',
          'できません。',
          'ご要望ありがとうございます。影響を確認のうえ、6月4日(金)までにご回答いたします。',
          '後で考えます。'
        ],
        a: 2,
        why: 'Thank them, don’t promise or refuse on the spot, and commit to an answer date with the weekday.'
      },
      {
        q: 'The requested feature is not in the 要件定義書 or the 基本設計書. What kind of request is it?',
        o: ['不具合 (a bug)', '追加要件 (a new requirement)', '障害 (an incident)', '宿題 (an action item)'],
        a: 1,
        why: 'Not in any agreed document → 追加要件. It goes through change control, like a 仕様変更. A 不具合 is when the system differs from the spec.'
      },
      {
        q: 'The impact is 5.0 人日 at a (fictional) rate of 50,000円 per 人日. What is the added cost?',
        o: ['50,000円', '100,000円', '250,000円', '500,000円'],
        a: 2,
        why: '5.0 × 50,000 = 250,000円 (25万円). Say it with 税抜 or 税込 to be clear.'
      },
      {
        q: 'The client agrees to option B in the meeting. What next?',
        o: [
          'Start coding at once — they said yes',
          'Record it in the minutes and the 変更依頼書, send them, and ask for approval (ご承認をお願いいたします)',
          'Wait until the next meeting to mention it',
          'Tell only your own team'
        ],
        a: 1,
        why: 'Agreement in writing protects both sides; then add the request to the 変更管理表.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> During UAT for Asagiri Hotels (fictional), Kudo-sama asks: 「予約一覧に、CSVダウンロードのボタンを付けてもらえませんか。すぐできますよね?」 Your impact analysis: screen 0.5, API 1.0, tests 1.5, documents 0.5 人日. Release is Wed Nov 10, 2027. Write in Japanese: (1) your reply in the meeting, (2) two options with dates (include in this release and move it by the effort in business days, or do it in the next release on Wed Dec 8), (3) your recommendation with a reason.',
      hint: 'Total 3.5 人日 → round up to 4 business days: Nov 10 + 4 business days = Tue Nov 16 (no public holidays in between — always check). Use 影響を確認のうえ, A案 / B案, 弊社としては〜をおすすめいたします.',
      solution: [
        '# 1 In the meeting',
        'ご要望ありがとうございます。影響を確認のうえ、',
        '〇月〇日(〇)までにご回答いたします。',
        '',
        '# 2 Options',
        '影響:3.5人日(画面・API・テスト・設計書)',
        'A案:今回のリリースに含める',
        '  → リリース日が11月16日(火)に変更',
        'B案:次回リリース(12月8日(水))で対応',
        '  → 今回のリリース日は変更なし',
        '',
        '# 3 Recommendation',
        '弊社としては、B案をおすすめいたします。',
        '今回のリリース日を守りつつ、',
        '十分にテストできるためです。',
        '追加費用は変更依頼書に記載しております。'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
