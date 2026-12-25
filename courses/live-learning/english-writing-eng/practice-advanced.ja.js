/* English Writing for Engineers track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons (advanced.js). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ewr-design-doc': {
    quiz: [
      { q: '重みが運用 ×4、コスト ×3、スキル ×3 で、案 B のスコアが 5、3、4 のとき、合計は?', o: ['12', '35', '41', '50'], a: 2,
        why: '5×4 + 3×3 + 4×3 = 20 + 9 + 12 = 50 点満点中 41 点。A は 29、C は 35 なので B がトップです。' },
      { q: 'レッスンが勧める書き方の Decision はどれ?', o: ['We will use a managed cloud queue (option B) for all webhook events.', 'We might consider possibly using a managed queue.', 'A queue was chosen.', 'Option B seems nice.'], a: 0,
        why: '言い切り(“We will”)、能動態で、何をどこで使うかが具体的。ほかはぼかしているか、誰が決めたかを隠しています。' },
      { q: 'ADR に<b>マイナス</b>の結果(例: 月 ¥40,000 の増加)も書くのはなぜ?', o: ['決定を弱く見せるため', '読み手が本当のトレードオフを知り、記録を信頼できるようにするため', 'テンプレートがちょうど 2 つ要求するから', 'あとでチームを責めるため'], a: 1,
        why: 'どんな選択にも代償があります。書いておけば検討した証拠になり、次のチームがいつ見直すべきかを判断しやすくなります。' },
      { q: '1 年後、チームはマネージドキューをやめます。ADR-014 はどうなる?', o: ['削除する', '新しい決定に合わせて書き換える', '非公開フォルダへ移す', '書いたまま残し、新しい ADR に置き換えられた(Superseded)と記す'], a: 3,
        why: 'ADR は歴史です。新しい ADR が新しい決定を記録し、古い ADR はそれを Superseded として指します。' }
    ],
    tryit: {
      task: '<b>ミニ ADR を書く。</b>ユーザーがアップロードした画像の保存先を選びます: (A) アプリサーバーのディスク、(B) オブジェクトストレージ、(C) データベースにバイナリで。画像は 200 万枚の見込みで、ロードバランサーの後ろにアプリサーバーが 2 台あります。Title、Status、Context、Options(各 1 行で長所と短所)、Decision、Consequences を英語で書いてください。',
      hint: 'Context: なぜ重要か(200 万ファイル、2 台のサーバーが両方とも全ファイルを読める必要)。Decision: “We will…”。Consequences: プラスとマイナスを最低 1 つずつ。',
      solution: [
        'Title: ADR-015 Store user images in object storage',
        'Status: Proposed',
        'Context: We expect about 2 million images. Two app servers sit behind a load balancer, so every server must read every file.',
        'Options:',
        '- A · App server disk: simple; but files on one server are missing on the other.',
        '- B · Object storage: shared, durable, scales; but a new service and per-request cost.',
        '- C · Database blobs: one backup; but large rows slow queries and backups.',
        'Decision: We will store images in object storage (option B) and keep only the file key in the database.',
        'Consequences: + both servers see all files; + no disk to grow; − storage and request costs; − local development needs an emulator.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ewr-docs-types': {
    quiz: [
      { q: '“How to restore a backup to staging” はどの種類のドキュメント?', o: ['チュートリアル', 'ハウツーガイド', 'リファレンス', '解説(Explanation)'], a: 1,
        why: '基本を知っている人が 1 つの実作業を終えるのを助けます。チュートリアルは初心者に教え、リファレンスは事実を並べ、解説は理由を伝えます。' },
      { q: '全 CLI フラグを型とデフォルト値つきで並べたページはどの種類?', o: ['リファレンス', 'チュートリアル', '解説(Explanation)', 'ハウツーガイド'], a: 0,
        why: 'リファレンスは網羅的で正確、上から順に読むのではなく調べるために作られています。' },
      { q: 'README のクイックスタートの最後には何を書く?', o: ['プロジェクトの経緯', '貢献者の一覧', '成功時の見え方。例 “Listening on :8080”', 'ライセンス文'], a: 2,
        why: '期待される出力を示せば、読み手は誰にも聞かずにセットアップの成功を確認できます。' },
      { q: '最も良い書き方の手順はどれ?', o: ['Install and configure the agent, then restart and check it.', 'You might want to install the agent at some point.', 'The agent should be installed by the user.', '3. Run make install. You should see “agent installed”.'], a: 3,
        why: '1 操作、番号付き、命令形、期待される結果つき。1 つ目は 1 ステップに 4 つの操作を隠しています。' }
    ],
    tryit: {
      task: '<b>README の冒頭を書く。</b>社内ツール “slackbell” は夜間バッチが失敗すると Slack に投稿します。セットアップ: リポジトリを clone、.env.example を .env にコピーして webhook URL を追加、“make run” を実行すると “Watching 12 jobs” と表示されます。名前の行、1 行の説明、そして成功時の見え方で終わる番号付きクイックスタートを英語で書いてください。',
      hint: '何をするもので誰向けかを 1 行で。1 ステップ = 1 操作。最後のステップで正確な出力を示します。',
      solution: [
        '# slackbell',
        'Posts a Slack alert when a nightly batch job fails, for the data platform team.',
        '',
        '## Quick start',
        '1. git clone … && cd slackbell',
        '2. cp .env.example .env',
        '3. Put your Slack webhook URL in .env (SLACK_WEBHOOK=…)',
        '4. make run',
        'You should see: “Watching 12 jobs”.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ewr-tone': {
    quiz: [
      { q: 'エラーが毎分 <b>30</b> 件から <b>180</b> 件に増えました。レッスンに沿ったメッセージはどれ?', o: ['I think maybe we could possibly roll back?', 'I recommend rolling back the release now: errors are up 6× since 14:20 JST.', 'Roll back!!!', 'Perhaps someone should look at this when they can.'], a: 1,
        why: '理由と確認できる数字(180 ÷ 30 = 6)を添えた、明確な推奨が 1 つ。1 つ目はぼかし、3 つ目は叫び、最後は誰にも頼んでいません。' },
      { q: 'リリース日はまだ実行中のテスト次第です。誠実な言葉はどれ?', o: ['will', 'definitely', 'should', 'never'], a: 2,
        why: '“Should” は見込みであって保証ではありません。“will” と約束するのは確実なときだけです。' },
      { q: '人ではなくコードを描写しているコードレビューのコメントはどれ?', o: ['You always forget null checks.', 'Why would you write it like this?', 'This is wrong.', 'This crashes when user is null (line 42). Could we return early here?'], a: 3,
        why: '問題、場所、提案を丁寧に示しています。ほかは人を評価しているか、情報がありません。' },
      { q: '“Please review ASAP” の何が問題?', o: ['時刻もタイムゾーンも理由もない', '“Please” が丁寧すぎる', '受動態にすべき', '何もない。明確である'], a: 0,
        why: 'ASAP の意味は読み手によって違います。“Could you review by 15:00 JST? It blocks today’s release.” なら丁寧で明確です。' }
    ],
    tryit: {
      task: '<b>トーンを直す。</b>次の 2 つのメッセージを英語で書き直してください。(1) “Hmm, I am not sure, but maybe the cache could possibly be a bit too small? Just a thought.”(事実: トラフィックが倍になった後、ヒット率が 92% から 61% に低下。)(2) “Kenji, you deleted the staging data again. Fix it ASAP.”(事実: 11:05 JST に実行したクリーンアップジョブがステージングのデータを削除。デモは 16:00 JST。)',
      hint: '(1) 推奨を 1 つ + 数字。(2) 誰がではなく何が起きたかを書き、時刻・タイムゾーン・理由を添えて丁寧に頼みます。',
      solution: [
        '(1) I recommend doubling the cache size: the hit rate fell from 92% to 61% after traffic doubled.',
        '(2) Kenji, the cleanup job run at 11:05 JST removed the staging data. Could you restore it by 15:00 JST? We demo on staging at 16:00.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
