/* Japanese for IT Work track — "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * All sentences are original; names, companies and projects are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'it-vocabulary': {
    quiz: [
      {
        q: 'A teammate writes 「検証環境に反映しました」. What happened?',
        o: ['The change was released to production', 'The change is now applied on the staging / test environment', 'The change was rolled back', 'A defect was filed'],
        a: 1,
        why: '検証環境 (kenshō kankyō) is staging / test, and 反映 (han’ei) means the change is now applied there. Production would be 本番環境 or 本番反映.'
      },
      {
        q: 'Which word fits a small defect found in testing, not an outage?',
        o: ['障害 (shōgai)', '切り戻し (kirimodoshi)', '保留 (horyū)', '不具合 (fuguai)'],
        a: 3,
        why: '不具合 is a defect in the product. 障害 is a failure users feel, such as an outage — too strong for a small bug.'
      },
      {
        q: 'In Japanese IT, what does <b>エビデンス</b> usually mean?',
        o: ['Proof that a test passed: screenshots, logs', 'A legal document', 'A design review', 'A user complaint'],
        a: 0,
        why: 'エビデンス (ebidensu) is the proof kept for each test: screenshots, logs or output files.'
      },
      {
        q: 'A ticket says <b>確認中</b>. A day later it says <b>確認済み</b>. What changed?',
        o: ['It went from “checked” to “being checked”', 'It was put on hold', 'It went from “being checked” to “checked”', 'It was reopened'],
        a: 2,
        why: '〜中 (-chū) means in progress; 〜済み (-zumi) means already done.'
      }
    ],
    tryit: {
      task: '<b>Decode the stand-up.</b> A colleague, Sasaki, says: 「昨日は不具合の切り分けをしていました。原因はマスタの設定でした。今日は修正して、検証環境に反映します。」 Write what Sasaki did yesterday, what the cause was, and what Sasaki will do today — in English, with the key words.',
      hint: 'Find the families: 不具合 / 切り分け / 原因 (problems), マスタ (katakana twist), 修正 / 反映 (work verbs), 検証環境 (environment).',
      solution: [
        '# Model answer',
        'Yesterday: isolating the cause',
        '  (切り分け kiriwake) of a defect',
        '  (不具合 fuguai).',
        'Cause (原因 gen’in): a setting in',
        '  the master data (マスタ masuta).',
        'Today: fix it (修正 shūsei) and',
        '  apply it to staging',
        '  (検証環境に反映 kenshō kankyō',
        '  ni han’ei).',
        'Not production yet: that would be',
        '  本番反映 (honban han’ei).'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'reading-specs': {
    quiz: [
      {
        q: 'A spec says 「パスワードは8文字以上、20文字<b>未満</b>とすること」. Is a 20-character password allowed?',
        o: ['Yes, 未満 includes 20', 'Only if it is half-width', 'No, 未満 means “fewer than”, so 19 is the maximum', 'The spec does not say'],
        a: 2,
        why: '未満 (miman) excludes the number: 20未満 = up to 19. 以下 (ika) would include 20.'
      },
      {
        q: 'In the item table, what does 必須 (hissu) mark?',
        o: ['A required field', 'An optional field', 'A field that is out of scope', 'A field still to be decided'],
        a: 0,
        why: '必須 = required; 任意 (nin’i) = optional; 対象外 = out of scope; 未定 = not decided.'
      },
      {
        q: 'A postcode field is 「半角数字 7桁」. Which input should pass?',
        o: ['１２３４５６７', '123-4567', '１２３-４５６７', '1234567'],
        a: 3,
        why: '半角数字 means half-width digits, and 7桁 means 7 digits. Full-width digits and the hyphen are different characters.'
      },
      {
        q: 'Which spec ending reads as a requirement (“must”)?',
        o: ['〜かもしれない', '〜こと', '〜でしょう', '〜みたい'],
        a: 1,
        why: '〜こと at the end of a spec sentence states a requirement: 「E001を表示すること」 = must show E001. 〜とする states a decision (“shall be”).'
      }
    ],
    tryit: {
      task: '<b>Read and test.</b> A spec for a fictional parcel app says: 「お届け希望日は、翌日以降、30日以内とすること。年末年始（12/30〜1/3）を除く。」 (1) Explain the rule in English. (2) Today is 12/10. List boundary dates you would test and whether each should pass.',
      hint: '以降 (ikō) = from … on, including it. 以内 (inai) includes the number. 〜を除く = excluding. Test just inside and just outside each edge.',
      solution: [
        '# Model answer',
        '(1) The delivery date must be from',
        '  tomorrow up to 30 days ahead,',
        '  excluding 12/30–1/3.',
        '(2) Today = 12/10',
        '- 12/10 today      → NG (翌日以降)',
        '- 12/11 tomorrow   → OK',
        '- 12/29            → OK',
        '- 12/30, 1/3       → NG (除く)',
        '- 1/4              → OK',
        '- 1/9  (30 days)   → OK (以内)',
        '- 1/10 (31 days)   → NG',
        'Flag to ask (確認事項): are the',
        '  30 days counted from today or',
        '  from tomorrow?'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'status-updates': {
    quiz: [
      {
        q: 'What goes <b>first</b> in a good 進捗報告?',
        o: ['全体状況: the overall status in one line', 'Background on every task', 'An apology', 'The plan for next month'],
        a: 0,
        why: 'Bottom line first: the mark (〇△×), the size of any delay, and whether the milestone moves.'
      },
      {
        q: 'Tasks: A = 4 人日 at 100%, B = 6 人日 at 50%. What is the weighted progress (進捗率)?',
        o: ['75%', '60%', '70%', '50%'],
        a: 2,
        why: '(4×100 + 6×50) / (4+6) = 700 / 10 = 70%. A simple average (75%) ignores the size of each task.'
      },
      {
        q: 'Which phrase gives a forecast based on the current facts?',
        o: ['完了しました', '完了する見込みです', '完了してください', '完了しませんでした'],
        a: 1,
        why: '見込み (mikomi) = what we now expect. 完了しました is a past fact.'
      },
      {
        q: 'You are behind. What should come right after the reason?',
        o: ['「頑張ります」', 'Nothing — wait for the client to ask', 'A list of who caused it', 'A recovery plan (リカバリ策)'],
        a: 3,
        why: 'Reason as a fact, then the recovery plan: e.g. 「リカバリ策として、来週から1名追加します。」 “I’ll try hard” is not a plan.'
      }
    ],
    tryit: {
      task: '<b>Write the top of a report.</b> Your fictional project: the CSV export task (5 人日) is at 40% but should be at 80%; everything else is on plan. The release on 2/14 can still hold if you move one tester to help. Write the 全体状況 line and the 課題・リスク line in Japanese, with the reading and English.',
      hint: 'Gap = (80 − 40)% × 5 人日 = 2 人日. Use △, 〜遅れ, 見込み, 〜ため and リカバリ策として.',
      solution: [
        '# Model answer',
        '全体状況：',
        '全体：△ 約2人日の遅れ。2/14のリリースは',
        '予定通りの見込みです。',
        '(zentai: sankaku. yaku ni-ninnichi',
        ' no okure. … yotei dōri no mikomi',
        ' desu) — about 2 person-days',
        ' behind; release still expected.',
        '',
        '課題・リスク：',
        'CSV出力の実装に時間がかかっているため、',
        '遅れが出ています。リカバリ策として、',
        'テスト担当1名が支援します。',
        '(… jikan ga kakatte iru tame …',
        ' rikabari-saku to shite, tesuto',
        ' tantō ichi-mei ga shien shimasu)'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
