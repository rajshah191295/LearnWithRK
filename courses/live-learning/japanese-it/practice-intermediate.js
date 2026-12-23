/* Japanese for IT Work track — "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * All sentences are original; names, companies and projects are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'code-review-ja': {
    quiz: [
      {
        q: 'A reviewer writes 「リトライを3回にしている<b>意図</b>を教えてください」. What are they asking?',
        o: ['To delete the retry', 'To add more retries', 'To merge now', 'Why the retry count is 3'],
        a: 3,
        why: '意図 (ito) = intent. 「〜の意図を教えてください」 asks for the reason without judging yet.'
      },
      {
        q: 'Which comment is the softest way to suggest a change?',
        o: ['「ここ、直して。」', '「〜した方が読みやすいと思います。」', '「これは間違いです。」', '「なぜこうしたんですか。」'],
        a: 1,
        why: '〜した方が…と思います (“I think … would be better”) is a suggestion. The others sound like orders or blame.'
      },
      {
        q: 'A reviewer leaves an [IMO] point you agree with but which is outside this PR. What is a good reply?',
        o: ['Ignore it', '「それは違います。」', '「今回は対象外とし、別チケットで対応させてください。」', 'Close the PR'],
        a: 2,
        why: 'Agree, keep the PR small, and promise a separate ticket (別チケット). Every 指摘 deserves a reply.'
      },
      {
        q: 'What does 「期限のチェックが<b>漏れています</b>」 mean?',
        o: ['The deadline check is missing', 'The deadline check is too slow', 'The deadline check leaks memory', 'The deadline check is duplicated'],
        a: 0,
        why: '漏れる (moreru) here means “to be left out / missed”: チェック漏れ = a missed check.'
      }
    ],
    tryit: {
      task: '<b>Write three review comments.</b> In a fictional PR for a points app, you notice: (1) the code allows points to go below zero, but the spec says 0以上; (2) a function named <code>calc2</code>; (3) a 5-second timeout and you don’t know why. Write each comment in Japanese with a label, the reading and English.',
      hint: '(1) is a MUST with the reason from the spec (以上, 漏れ). (2) is a NITS with 〜にしませんか. (3) is a Q with 意図を教えてください.',
      solution: [
        '# Model answer',
        '[MUST] 仕様ではポイントは0以上です。',
        '  マイナスになるケースのチェックが',
        '  漏れています。',
        '  (… pointo wa zero ijō desu. mainasu',
        '   ni naru kēsu no chekku ga',
        '   morete imasu) — must fix',
        '[NITS] calc2 ではなく、処理が分かる',
        '  名前にしませんか。',
        '  (… shori ga wakaru namae ni',
        '   shimasen ka) — optional',
        '[Q] タイムアウトを5秒にしている',
        '  意図を教えてください。',
        '  (taimuauto o go-byō ni shite iru',
        '   ito o oshiete kudasai)'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'bug-reports': {
    quiz: [
      {
        q: 'Which is the best 件名 (title) for a bug report?',
        o: ['「バグです」', '「【会員登録画面】電話番号にハイフンを入れると登録できない」', '「至急対応お願いします！」', '「登録について」'],
        a: 1,
        why: 'Screen name in 【 】 + the trigger + the result. A developer knows the bug from the title alone.'
      },
      {
        q: 'What goes in 期待結果 (kitai kekka)?',
        o: ['What should happen according to the spec', 'What actually happened', 'How often it happens', 'Who found it'],
        a: 0,
        why: '期待結果 = expected result. 実際の結果 = actual result. The gap between them is the defect.'
      },
      {
        q: 'You tried 5 times and it failed twice. How do you write 発生頻度?',
        o: ['毎回', '1回のみ', '5回中2回（時々）', 'なし'],
        a: 2,
        why: 'Give the count: 5回中2回 (2 out of 5) — “sometimes”. 毎回 would mean every time.'
      },
      {
        q: 'A ticket is 差し戻し. What happened?',
        o: ['It was closed', 'It was duplicated', 'It was released', 'It was sent back, e.g. the retest failed or information was missing'],
        a: 3,
        why: '差し戻し (sashimodoshi) = sent back to the previous owner, usually back to 対応中.'
      }
    ],
    tryit: {
      task: '<b>Rewrite a bad report.</b> A teammate posts: 「ログインできないです。なんとかしてください。」 You check: on 検証環境, app v2.3.0, Chrome, a user whose password has 20 characters gets 「パスワードが正しくありません」 even with the right password; shorter passwords work; 3 tries out of 3. Write the 件名, 再現手順, 期待結果, 実際の結果 and 発生頻度.',
      hint: 'Title: 【画面名】〜と、〜. Steps: numbered, dictionary form. Think about the boundary: does the spec say 20文字以下 or 20文字未満?',
      solution: [
        '# Model answer',
        '件名：【ログイン画面】20文字のパスワード',
        '  でログインできない',
        '発生環境：検証環境 · Chrome · v2.3.0',
        '再現手順：',
        '1. パスワードが20文字のユーザーで',
        '   ログイン画面を開く',
        '2. ID と正しいパスワードを入力する',
        '3. 「ログイン」ボタンを押す',
        '期待結果：トップ画面が表示される',
        '実際の結果：「パスワードが正しく',
        '  ありません」と表示される',
        '発生頻度：3回中3回（毎回）',
        '備考：19文字以下では発生しない。',
        '  仕様（20文字以下？）を要確認'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'it-meetings': {
    quiz: [
      {
        q: 'In a 定例, what is a <b>宿題</b> (shukudai)?',
        o: ['Homework for a training course', 'The meeting agenda', 'An action item someone takes away from the meeting', 'The minutes'],
        a: 2,
        why: 'At work 宿題 means an action item: an owner, a task and a due date, checked at the next meeting.'
      },
      {
        q: 'A client says 「一度持ち帰らせてください」. What does it most often mean?',
        o: ['“No, we refuse.”', '“Please send it by email.”', '“We agree.”', '“We need to check internally before we answer.”'],
        a: 3,
        why: '持ち帰り (mochikaeri) = taking it back to decide inside their company. Log it with an owner and a date.'
      },
      {
        q: 'Which phrase is a 認識合わせ (aligning understanding)?',
        o: ['「上限は1日100件という理解で合っていますか。」', '「議事録は本日中に共有します。」', '「では、始めます。」', '「お疲れさまでした。」'],
        a: 0,
        why: 'Saying your understanding out loud — 〜という理解で合っていますか — lets the other side correct it now.'
      },
      {
        q: 'The issue list had 4 open items. In the meeting, 1 is closed and 2 new ones are added. How many are open now?',
        o: ['3', '4', '5', '6'],
        a: 2,
        why: '4 − 1 + 2 = 5 open items. Each new item needs a 担当 (owner) and a 期限 (due date).'
      }
    ],
    tryit: {
      task: '<b>Chair the last five minutes.</b> In a fictional 定例: issue No.21 (ログ保存期間) was answered by the client; No.22 (帳票のレイアウト) the client will check internally by 3/10; a new item came up — the client may want an English screen, Tanaka will estimate the impact by 3/12. Write what you say to close No.21, confirm No.22 and No.23 as 宿題, and promise the minutes.',
      hint: 'クローズでよろしいでしょうか · 持ち帰り · 本日の宿題を確認します · 担当 and 期限 for each · 議事録は本日中に共有します.',
      solution: [
        '# Model answer',
        '「No.21はご回答いただいたので、',
        '  クローズでよろしいでしょうか。」',
        '「最後に、本日の宿題を確認します。',
        '  No.22 帳票のレイアウトは、',
        '  久保様に持ち帰っていただき、',
        '  3/10までにご回答いただきます。',
        '  No.23 英語画面の追加は、新規課題',
        '  として、田中が3/12までに影響を',
        '  確認します。」',
        '「議事録は本日中に共有します。',
        '  ありがとうございました。」'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
