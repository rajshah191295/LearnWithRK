/* Japanese Through Tech track: "Check yourself" quizzes and Try-it tasks for the Practice lessons.
 * Every doc, table and log is original, written for this track. Products and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tjr-docs': {
    quiz: [
      { q: 'Under which heading do you find what must be installed before you start?', o: ['概要', '前提条件', '参考', '注意事項'], a: 1,
        why: '前提条件 (ぜんていじょうけん) means prerequisites. 概要 is the overview and 参考 is see-also.' },
      { q: 'Which sentence is a requirement, not a suggestion?', o: ['最新版を使うことを推奨します。', '設定を変更できます。', 'APIキーを設定する必要があります。', 'ログを確認するとよいでしょう。'], a: 2,
        why: '〜する必要があります = you must. 推奨します is a recommendation and できます only says it is possible.' },
      { q: 'What does 「以下の手順で設定します」 mean?', o: ['Configure it with the following steps', 'Configure it in fewer steps', 'Configure it below the minimum', 'Configure it after the steps'], a: 0,
        why: 'Before の + a noun, 以下 means “the following”. After a number it would mean “or less”.' },
      { q: 'A doc line starts with ※. What should you do?', o: ['Skip it: it is decoration', 'Read it: it is a note or condition', 'Run it as a command', 'Treat it as a heading'], a: 1,
        why: '※ (kome) marks a note. Limits, costs and special conditions often hide there.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Translate this doc excerpt and list what you must do before step 1: 「前提条件：Python 3.11以上が必要です。※ Windowsの場合は、あらかじめ環境変数を設定してください。」',
      hint: 'Find 以上, 必要です, 〜の場合 and あらかじめ. Two of them limit or order the action.',
      solution: '“Prerequisites: Python 3.11 or later is required. Note: on Windows, set the environment variables beforehand.” Before step 1: install Python 3.11 or newer; if on Windows, set the environment variables first.',
      lang: 'notes'
    }
  },
  'tjr-param-tables': {
    quiz: [
      { q: 'In a parameter table, what does 必須 ○ mean?', o: ['The field is optional', 'The field is deprecated', 'The field has a default', 'The field is required'], a: 3,
        why: '必須 (ひっす) means required; ○ marks yes. Leave it out and the request fails.' },
      { q: 'What is the type 真偽値?', o: ['boolean', 'string', 'integer', 'date-time'], a: 0,
        why: '真偽値 (しんぎち) is a true or false value: a boolean.' },
      { q: 'The description says 取得件数 (1〜100). Which value is valid?', o: ['0', '100', '101', '150'], a: 1,
        why: '1〜100 means from 1 to 100, with both ends included, so 100 is valid. 0 and anything above 100 are out of range.' },
      { q: 'A form shows 「全角文字は使用できません」. You typed ＡＢＣ１２３. What do you do?', o: ['Add more characters', 'Use a stronger password', 'Retype it in half-width ASCII: ABC123', 'Wait and try again later'], a: 2,
        why: '全角 characters are full-width forms. The field accepts only 半角 (half-width) characters, so retype them in ASCII.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A table row reads: 「項目名: timeout · 型: 整数 · 必須: — · 既定値: 30 · 説明: 秒数 (1〜300)。省略時は既定値を使用」. Write what the field is, whether you must send it, and which of 0, 30, 300, 301 are valid.',
      hint: '— in 必須 means optional. 秒数 means a number of seconds. 省略時 means “when omitted”.',
      solution: 'timeout is an integer number of seconds, optional (default 30 when omitted). Valid range 1 to 300, both included: 30 and 300 are valid; 0 and 301 are not.',
      lang: 'notes'
    }
  },
  'tjr-logs': {
    quiz: [
      { q: 'A status page shows データベース 異常. What does it mean?', o: ['The database is normal', 'The database has a problem', 'The database is being upgraded', 'The database is disabled on purpose'], a: 1,
        why: '異常 (いじょう) means abnormal: something is wrong. Normal would be 正常.' },
      { q: 'What is the pair of 開始 (start)?', o: ['終了', '完了', '中断', '成功'], a: 0,
        why: '開始 and 終了 are start and end. 完了 is done, 中断 is stopped part-way and 成功 is success.' },
      { q: 'A log says 「接続がタイムアウトしました。再試行します (1/3)」. What is happening?', o: ['The job has failed for good', 'The job finished early', 'The job lost its connection and will try again', 'The job skipped a record'], a: 2,
        why: '再試行します = will retry. (1/3) is the first of three attempts; look for a later 成功 or 失敗 line.' },
      { q: 'The final line says 対象 500件 · 成功 497件 · 失敗 2件. What should you notice?', o: ['Nothing, it all worked', 'Only the failures matter', 'Two records were skipped on purpose', 'The counts do not add up: one record is unaccounted for'], a: 3,
        why: '497 + 2 = 499, not 500. One record is missing from both counts, so check the log for it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Read this log and write a two-line summary in English for your team: 「03:00:00 INFO 請求データ連携を開始します / 03:05:12 WARN 応答が遅延しています / 03:20:40 ERROR 処理を中断しました (完了 800件 / 未処理 400件)」.',
      hint: '連携 means integration or sync, 遅延 means delay and 未処理 means not yet processed.',
      solution: 'The billing data sync started at 03:00; responses were slow from 03:05, and at 03:20 the job stopped part-way. 800 records were done and 400 are still unprocessed, so it needs a re-run for the remaining 400.',
      lang: 'notes'
    }
  }
});
