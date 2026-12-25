/* Japanese Through Tech track: "Check yourself" quizzes and Try-it tasks for the Foundations lessons.
 * Every question, message and screen is original, written for this track. Names and products are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tjr-katakana': {
    quiz: [
      { q: 'A Japanese dashboard shows キャッシュ. What is it?', o: ['cash', 'catch', 'cache', 'cashier'], a: 2,
        why: 'キャッシュ (kyasshu) is “cache” in a tech context. The same katakana is also used for “cash”, so the screen around it decides; on a dashboard it is the cache.' },
      { q: 'What does the bar ー do in サーバー?', o: ['It lengthens the vowel before it', 'It doubles the next consonant', 'It marks a pause between words', 'It turns the word into a verb'], a: 0,
        why: 'ー is the long-vowel mark: サーバー is sā-bā. The small ッ is what doubles a consonant.' },
      { q: 'A user writes: 「アプリがフリーズしました」. What happened?', o: ['The app was frozen in a backup', 'The app hung and stopped responding', 'The app was deleted', 'The app was moved to cold storage'], a: 1,
        why: 'フリーズする means the screen or program hangs. It has nothing to do with temperature or storage.' },
      { q: 'Which word is a shortened loanword?', o: ['データベース', 'リポジトリ', 'セキュリティ', 'インフラ'], a: 3,
        why: 'インフラ is cut down from インフラストラクチャー (infrastructure). The others are written in full.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A Japanese teammate posts: 「ブランチをマージしてから、サーバーにデプロイします」. Sound out each katakana word, give its English, and write the whole sentence in English.',
      hint: 'There are three katakana nouns. Remember ー (long vowel), and that 〜してから means “after doing ~”.',
      solution: 'ブランチ = branch, マージ = merge, サーバー = server, デプロイ = deploy. “After merging the branch, I will deploy to the server.”',
      lang: 'notes'
    }
  },
  'tjr-ui-kanji': {
    quiz: [
      { q: 'Which button deletes the record?', o: ['保存', '編集', '削除', '検索'], a: 2,
        why: '削除 (さくじょ) is delete. 保存 is save, 編集 is edit and 検索 is search.' },
      { q: 'A dialog says 「この操作は元に戻せません」. What does it warn you about?', o: ['The operation cannot be undone', 'The operation will run later', 'You need to go back to the start', 'The original file is missing'], a: 0,
        why: '元に戻せません = cannot be put back to the original: the action cannot be undone.' },
      { q: 'What does 一括更新 do?', o: ['Updates one record', 'Updates all selected records at once', 'Cancels all updates', 'Shows the update history'], a: 1,
        why: '一括 means all at once and 更新 means update, so 一括更新 updates every selected record in one go.' },
      { q: 'You want to change your notification settings. Which menu do you open?', o: ['一覧', '詳細', '登録', '設定'], a: 3,
        why: '設定 (せってい) is settings. 一覧 is a list view, 詳細 a details page and 登録 registration.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A Japanese admin screen has five buttons: 新規作成 · 編集 · 一括削除 · 送信 · 取消. Write what each one does in English, and mark the one you would double-check before pressing.',
      hint: 'Split four-kanji labels into 2 + 2. Look for the word that means “delete”.',
      solution: '新規作成 = create new; 編集 = edit; 一括削除 = delete all selected at once (double-check this one: it removes many records, often with no undo); 送信 = send / submit; 取消 = cancel.',
      lang: 'notes'
    }
  },
  'tjr-error-messages': {
    quiz: [
      { q: 'What does 「接続に失敗しました」 mean?', o: ['The connection was successful', 'Connecting failed', 'The connection is slow', 'Please connect later'], a: 1,
        why: '〜に失敗しました = failed to ~. 接続 is connection, so connecting failed. Success would be 成功しました.' },
      { q: 'A message says 「ファイルが見つかりません」. What is wrong?', o: ['The file is too large', 'The file is open elsewhere', 'The file cannot be found', 'The file is read-only'], a: 2,
        why: '見つかりません = cannot be found. Check the path or file name.' },
      { q: 'Which line tells you what to do next?', o: ['権限がありません。', '入力内容に誤りがあります。', 'タイムアウトしました。', 'もう一度お試しください。'], a: 3,
        why: 'お試しください ends in ください, the polite request form: “please try again”. The others describe what happened.' },
      { q: 'A user sees 「この操作を行う権限がありません」. What is the most likely fix?', o: ['Ask an admin to grant the right permission', 'Restart the server', 'Clear the browser cache', 'Fix the network cable'], a: 0,
        why: '権限 (けんげん) is permission. The user lacks the rights for that action, so an admin needs to grant them.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A Japanese customer sends a screenshot: 「認証に失敗しました。しばらくしてから、もう一度お試しください。（E401）」. Split it into WHAT, WHAT HAPPENED and WHAT TO DO, translate it, and write one line on where you would look first.',
      hint: '認証 is a key noun from the lesson. The code in brackets is searchable.',
      solution: 'WHAT: 認証 (authentication). WHAT HAPPENED: 失敗しました (failed). WHAT TO DO: しばらくしてから、もう一度お試しください (wait a while and try again). “Authentication failed. Please wait a moment and try again (E401).” Look first at the login or token service and the logs for E401.',
      lang: 'notes'
    }
  }
});
