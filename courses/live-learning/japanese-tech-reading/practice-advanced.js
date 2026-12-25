/* Japanese Through Tech track: "Check yourself" quizzes and Try-it tasks for the Depth lessons.
 * Every spec, ticket and comment is original, written for this track. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tjr-spec-rules': {
    quiz: [
      { q: 'The spec says ユーザー名は20文字以下とすること. Is a 20-character name allowed?', o: ['No, it must be under 20', 'Yes, 以下 includes 20', 'Only for admins', 'Only if it has no digits'], a: 1,
        why: '以下 means “or less” and includes the number itself, so 20 characters is allowed. “Under 20” would be 20文字未満.' },
      { q: 'Which ending means “must not”?', o: ['〜すること', '〜が望ましい', '〜とする', '〜しないこと'], a: 3,
        why: '〜しないこと is a ban: must not. 〜すること is must, 〜とする is a decision and 〜が望ましい is only desirable.' },
      { q: 'A rule applies to 18歳未満の利用者. Who is covered?', o: ['Users aged 17 or younger', 'Users aged 18 or younger', 'Users aged 18 or older', 'Users older than 18'], a: 0,
        why: '未満 means “under” and leaves the number out: under 18, so 17 or younger.' },
      { q: 'A rule is followed by 「ただし、管理者を除く」. What does that line do?', o: ['Makes the rule stricter for admins', 'Exempts admins from the rule', 'Applies the rule only to admins', 'Asks admins to review the rule'], a: 1,
        why: 'ただし introduces an exception and 除く means excluding: admins are outside the rule.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write boundary test cases for: 「添付ファイルは1件あたり10MB以下とし、合計で5件を超えないこと。」 List each value you would test and whether it should pass.',
      hint: '以下 includes the number. 超えない (does not exceed) means 5 is still allowed. Test each edge and one step past it.',
      solution: 'Size per file: 10MB passes, just over 10MB (e.g. 10.1MB) fails. Count: 5 files pass, 6 files fail. Add a normal case such as 3 files of 2MB each (pass).',
      lang: 'notes'
    }
  },
  'tjr-bug-tickets': {
    quiz: [
      { q: 'Which field holds what should have happened?', o: ['実際の結果', '再現手順', '期待結果', '発生環境'], a: 2,
        why: '期待結果 (きたいけっか) is the expected result. 実際の結果 is what actually happened.' },
      { q: 'A ticket says 再現率: 10回中3回. What does that tell you?', o: ['It happens every time', 'It was reported by three people', 'It happens about 30% of the time', 'It took three days to find'], a: 2,
        why: 'N回中M回 = M times out of N tries: 3 of 10, about 30%. It is intermittent.' },
      { q: 'What is the difference between 修正済み and 確認済み?', o: ['修正済み: fixed by the developer; 確認済み: checked by the tester', 'They mean the same thing', '修正済み: on hold; 確認済み: closed', '修正済み: reopened; 確認済み: rejected'], a: 0,
        why: '済み means done. 修正 is fixing and 確認 is checking, so the ticket moves from fixed to verified.' },
      { q: 'A bug comes back after release. Which word goes in the comment?', o: ['保留', '軽微', '完了', '再発'], a: 3,
        why: '再発 (さいはつ) means it happened again. 保留 is on hold and 軽微 is minor.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a short Japanese bug ticket with the standard labels (件名, 再現手順, 期待結果, 実際の結果, 再現率) for this case: on the settings page, the save button shows “saved” but the change is lost after reloading, every time.',
      hint: 'Use 保存, 設定画面 and 再読み込み (reload). Keep the title to one line.',
      solution: '件名：設定画面で保存した内容が再読み込み後に消える / 再現手順：①設定画面を開く ②通知をオフにして保存する ③画面を再読み込みする / 期待結果：通知はオフのまま / 実際の結果：通知がオンに戻る / 再現率：5回中5回',
      lang: 'notes'
    }
  },
  'tjr-review-comments': {
    quiz: [
      { q: 'Which comment must be addressed before approval?', o: ['細かいですが、インデントがずれています。', 'ここは定数にしてはいかがでしょうか。', 'エラー処理が抜けているため、修正をお願いします。', '念のため確認ですが、これは意図通りでしょうか。'], a: 2,
        why: '修正をお願いします is a clear request: please fix it. The others are a nit, a suggestion and a question.' },
      { q: 'What does 「細かいですが」 at the start of a comment signal?', o: ['A minor, optional point', 'A blocking problem', 'A security issue', 'A question for the author'], a: 0,
        why: '細かいですが means “this is a small detail, but…”: a nit you may fix quickly or skip.' },
      { q: 'You will not apply a suggestion now. What is the best reply?', o: ['いいえ。', '修正しました。', 'LGTMです。', '今回は見送ります。別チケットで対応します。'], a: 3,
        why: 'Say you will skip it this time and give a plan. 修正しました would be false, and a bare いいえ sounds abrupt.' },
      { q: 'What does 「〜した方がよいと思います」 express?', o: ['A ban', 'A firm suggestion: I think you should', 'Approval', 'A question about intent'], a: 1,
        why: '〜した方がいい means “it is better to ~”; と思います softens it. It is a should, open to discussion.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your reviewer wrote: 「[必須] 例外発生時にログが出ていないため、修正をお願いします。」 and 「[nits] 関数名は getUser の方が自然かもしれません。」 Write a short Japanese reply to each.',
      hint: 'Fix the 必須 one and say so with thanks. For the nit you may apply it or politely skip it.',
      solution: '1) 修正しました。例外発生時にエラーログを出すようにしました。ご指摘ありがとうございます。 2) 対応しました。getUser に変更しました。 (or: ご提案ありがとうございます。今回は見送ります。)',
      lang: 'notes'
    }
  }
});
