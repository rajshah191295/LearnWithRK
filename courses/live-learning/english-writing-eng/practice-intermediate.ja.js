/* English Writing for Engineers track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons (intermediate.js). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ewr-pr-description': {
    quiz: [
      { q: 'いちばん良い PR タイトルはどれ?', o: ['Update', 'Fix stuff in webhook', 'Add retry limit to payment webhook (TCK-3150)', 'PR for the ticket'], a: 2,
        why: '動詞 + 何を + チケット。一覧、通知、リリースノートで読みやすくなります。' },
      { q: 'レビュアーが “How do we undo this if it goes wrong?” と質問しました。どのセクションが答えておくべきだった?', o: ['Summary', 'Risk · rollback', 'Review guide', 'Why'], a: 1,
        why: 'Risk と rollback は何が壊れうるか、どう戻すかを書く場所です。今回は PR を revert すればよく、データの変更もありません。' },
      { q: '最も役に立つ <b>Testing</b> の行はどれ?', o: ['Tested.', 'Works on my machine.', 'Should be fine.', '6 new unit tests; replayed 200 staging events: 0 duplicates, 0 lost.'], a: 3,
        why: '何を実行して結果がどうだったかを数字で示しています。ほかはレビュアーに質問させてしまいます。' },
      { q: '“Start with webhook/retry.py” のような<b>レビューガイド</b>の行を足すのはなぜ?', o: ['どこから読めばよいかが分かり、レビュアーの時間を節約できる', 'Git が必須としている', 'Summary の代わりになる', '誰が承認すべきかを示す'], a: 0,
        why: '大きな差分では、どのファイルに中心の変更があるか(どれがテストだけか)が分かるだけで、レビューがずっと速くなります。' }
    ],
    tryit: {
      task: '<b>PR の説明を書く。</b>公開検索 API にレート制限(API キーごとに毎分 100 リクエスト)を追加しました。先週火曜にあるクライアントが 1 分間に 30,000 リクエストを送ったためです(TCK-3302)。ユニットテストを 4 つ追加し、ステージングで負荷テストを実施しました。タイトルと 5 つのセクション(Summary、Why、Testing、Risk · rollback、Review guide)を英語で書いてください。',
      hint: 'タイトル: 動詞 + 何を + チケット。各セクションは 1〜2 行に。Risk では、大量のリクエストを送る正当なクライアントを考えます。Review guide ではメインのファイルを挙げます。',
      solution: [
        'Title: Add per-key rate limit to search API (TCK-3302)',
        '',
        'Summary: Limit each API key to 100 requests per minute; extra requests get HTTP 429.',
        'Why: One client sent 30,000 requests in a minute last Tuesday and slowed search for everyone.',
        'Testing: 4 new unit tests; staging load test at 150 req/min per key: 429s from request 101, other keys unaffected.',
        'Risk · rollback: Heavy but legitimate clients may hit 429; the limit is a config value. Rollback: set the limit to 0 (off) or revert.',
        'Review guide: Start with api/ratelimit.py; the rest is config and tests.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ewr-bug-report': {
    quiz: [
      { q: '<b>領域: 何が失敗するか when(条件)</b> の型に沿ったバグのタイトルはどれ?', o: ['Login broken!!!', 'Login: HTTP 500 when the email contains “+”', 'Please fix login ASAP', 'Bug in the system'], a: 1,
        why: '領域、失敗、正確な条件が書かれているので、開発者はタイトルだけで作業を始められます。' },
      { q: 'レッスンでは、曖昧なチケットが <b>3</b> つの質問を生みました。タイムゾーンをまたいで 1 往復に約 1 日かかるとすると、作業開始までどれくらい?', o: ['数時間', '1 日', '3 日', '1 週間'], a: 2,
        why: '質問 3 つ × 約 1 日 = 約 3 日。報告者がすでに知っていた事実を集めるためだけにです。' },
      { q: '<b>重大度</b>と<b>優先度</b>の違いは?', o: ['同じもの', '重大度は報告者が、優先度は QA が決める', '重大度は原因について、優先度は修正について', '重大度は影響の深刻さ、優先度は修正の早さ'], a: 3,
        why: 'トップページの誤字は重大度は低くても優先度は高いことがあります。古い管理ツールでのまれなクラッシュは重大度が高くても優先度は低めかもしれません。' },
      { q: '最も良い<b>根拠(evidence)</b>の行はどれ?', o: ['request id req-7f3a91 · screenshot attached · 5 of 5 tries', 'It happens a lot.', 'Users are angry.', 'Same as last time.'], a: 0,
        why: 'リクエスト ID があれば開発者は該当するログ行を探せ、“5 of 5” で毎回起きることが分かります。' }
    ],
    tryit: {
      task: '<b>このチケットを書き直す。</b>“Export is broken again, customers complaining, pls check!!” 分かっている事実: 本番、ビルド 2027.02.01-1、Orders ページで日付フィルターを 31 日超にして Export CSV を押すと “Export failed” と表示。31 日以下なら動く。リクエスト ID req-55c0de。今日のサポート問い合わせは約 40 件。タイトル、環境、手順、期待結果、実際の結果、根拠、重大度を英語で書いてください。',
      hint: '条件(31 日超)はタイトルに入れます。手順には正確なフィルター値を入れます。感情は書かず、影響は 40 件の問い合わせで示します。',
      solution: [
        'Title: Orders export: “Export failed” when the date range is over 31 days',
        'Environment: production · build 2027.02.01-1',
        'Steps: 1. Open Orders  2. Set the date filter to 2027-01-01 – 2027-02-15 (46 days)  3. Click Export CSV',
        'Expected: A CSV file downloads',
        'Actual: “Export failed” message; no file. With 31 days or fewer it works.',
        'Evidence: request id req-55c0de · about 40 support tickets today',
        'Severity: S2: customers cannot export long ranges; workaround: export month by month'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ewr-precise-numbers': {
    quiz: [
      { q: 'p95 レイテンシが <b>840 ms</b> から <b>210 ms</b> になりました。何倍速くなった?', o: ['2×', '3×', '4×', '630×'], a: 2,
        why: '840 ÷ 210 = 4。両方の数字と比率を書けば、誰でも主張を確かめられます。' },
      { q: '<b>p95 latency = 210 ms</b> の意味は?', o: ['リクエストの 95% が 210 ms 以内に終わる', 'リクエストの平均が 210 ms', '95 件のリクエストが 210 ms かかった', '最も速い 5% が 210 ms'], a: 0,
        why: 'p95 は 95 パーセンタイル: これより時間がかかるのは最も遅い 5% のリクエストだけです。' },
      { q: '英国の同僚が “deploy on <b>03/04</b>” を読みました。たぶんどの日付だと思う?', o: ['3 月 4 日', '4 月 3 日', '3 月 3 日', '2027-03-04 だと分かる'], a: 1,
        why: '英国は日/月で書くので、03/04 は 4 月 3 日です。米国と日本は月/日で 3 月 4 日と読みます。ISO 8601(2027-03-04)なら迷いません。' },
      { q: '今は <b>10:00 JST</b> です。UTC では何時?', o: ['前日の 19:00', '10:00', '07:00', '01:00'], a: 3,
        why: 'JST は UTC+9 なので 9 時間引きます: 10:00 − 9:00 = 01:00 UTC。日本には夏時間がないので一年中同じです。' }
    ],
    tryit: {
      task: '<b>正確にする。</b>次の文を英語で書き直してください: “The new image server is way faster, lots of pages got better. We had a short outage this morning, but it’s fixed. Next release will be early next week, around 02/03.” 事実: 読み込み時間の中央値 1.6 s → 0.4 s、150 ページ中 120 ページが改善、障害 07:40–07:52 JST、リリース予定 2027-02-03 (Wed) 10:00 JST。',
      hint: '曖昧な言葉をそれぞれ数字にします: 比率つきの前後比較、件数と割合、2 つのタイムスタンプからの所要時間、曜日つきの ISO 日付、タイムゾーンつきの時刻(グローバルなチームなら UTC も)。',
      solution: [
        'The new image server cut median page load from 1.6 s to 0.4 s (4× faster); 120 of 150 pages (80%) improved.',
        'This morning we had a 12-minute outage (07:40–07:52 JST); it is fixed.',
        'The next release is planned for 2027-02-03 (Wed) at 10:00 JST (01:00 UTC).'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
