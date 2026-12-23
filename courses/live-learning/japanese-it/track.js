/* Japanese for IT Work track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. All example sentences are original; companies and people are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Core IT vocabulary',
      rows: [
        ['Phases', '要件定義 yōken teigi → 基本設計 kihon sekkei → 詳細設計 shōsai sekkei → 実装 jissō → 単体・結合・総合テスト'],
        ['Environments', '開発環境 · 検証環境 kenshō kankyō (staging) · 本番環境 honban kankyō (production)'],
        ['Japan-IT katakana', 'エビデンス (proof a test passed) · マスタ (master data) · ベンダー (contracted dev company) · リスケ (reschedule)'],
        ['Daily words', '動作確認 dōsa kakunin (check it works) · 起票 kihyō (file a ticket) · 課題管理表 (issue list)'],
        ['〜中 / 〜済み', 'in progress / done: 確認中 · 対応中 · 修正済み · 確認済み']
      ]
    },
    {
      h: 'Specs & questions (仕様書 · 確認事項)',
      rows: [
        ['Read first', '版数 hansū (version) · 改訂履歴 (revision history) · 備考 bikō (remarks — read them)'],
        ['Item table', '必須 hissu / 任意 nin’i · 型 kata · 桁数 ketasū · 全角 / 半角'],
        ['Boundaries', '以上 ≥ · 以下 ≤ · 未満 < (not incl.) · 超 > (not incl.) · 以内 (incl.)'],
        ['Spec endings', '〜とする “shall be” · 〜こと “must”'],
        ['Four questions', '〜という理解でよろしいでしょうか · 〜の場合、どのような動作を想定されていますか · A案とB案のどちらが… + 推奨 · 3.4節では〜、5.2節では〜。どちらが正しいでしょうか'],
        ['QA表', 'No · 箇所 · 確認内容 · 当方の想定 · 期限 · 状態 (未回答 → 回答済 → クローズ); ご回答をいただくまでは、〜で進めます']
      ]
    },
    {
      h: 'Status updates & meetings (進捗報告 · 定例)',
      rows: [
        ['Report order', '全体状況 → 今週の実績 → 来週の予定 → 課題・リスク → 相談事項'],
        ['Marks', '〇 on track · △ at risk · × serious'],
        ['Progress words', '進捗率 · 予定通り · 〜遅れています · 前倒し · 〜見込みです · 懸念 kenen'],
        ['Bad news', 'Early, with reason + recovery: 〜に時間がかかったため… リカバリ策として…'],
        ['定例', '朝会 asakai (daily) · 週次定例 (weekly, with client): 前回の宿題 → 進捗 → 課題・QA → 仕様確認 → 宿題の確認'],
        ['Meeting phrases', '〜はクローズでよろしいでしょうか · 一度持ち帰らせてください · 議事録は本日中に共有します']
      ]
    },
    {
      h: 'Code review & bug reports (レビュー · 不具合報告)',
      rows: [
        ['Labels', '[MUST] fix before merge · [Q] question · [IMO] suggestion · [NITS] tiny (team rules vary)'],
        ['Comments', '〜が漏れています · 〜の意図を教えてください · 〜にしませんか — and say why'],
        ['Replies', 'ご指摘ありがとうございます · 修正しました · コメントを追記しました'],
        ['Bug fields', '件名 【画面名】+ what happens · 発生環境 · 再現手順 · 期待結果 · 実際の結果 · 発生頻度 · 重要度 · エビデンス'],
        ['Ticket life', '起票 → 対応中 → 修正済み → 確認中 → 完了 (差し戻し = sent back)'],
        ['Replies you’ll see', '再現しませんでした (could not reproduce) · 仕様どおりの動作です (works as specified)']
      ]
    },
    {
      h: 'Estimates & schedules (見積もり)',
      rows: [
        ['Units', '工数 kōsū (effort) · 人日 ninnichi · 人月 ningetsu (often 20 人日 — state your rule)'],
        ['概算 vs 詳細', 'Rough → a range: 概算ですが、8〜14人日程度を想定しております · detailed → task by task'],
        ['Say it openly', '予備として15%を含めております'],
        ['Assumptions / exclusions', '〜を前提としております · 〜は今回の対象外とさせていただきます'],
        ['Schedule', '営業日 (business days); 〇月〇日(〇)に着手し、〇月〇日(〇)の完了を予定しております'],
        ['Asked to cut', 'Trade scope, not tests: 〜を絞る案でしたら、〇人日ほど削減できます']
      ]
    },
    {
      h: 'Releases & incidents (リリース · 障害報告)',
      rows: [
        ['Release notice', '件名【リリースのお知らせ】· 日時 (date + weekday + time) · 内容 · 影響 (計画停止 〇分) · お問い合わせ先'],
        ['Rollback', '切り戻し kirimodoshi — plan and time it before every release'],
        ['Timeline', '発生 → 検知 → 第一報 → 暫定対応 → 復旧 → 恒久対応'],
        ['第一報', '事象 · 発生日時 · 影響範囲 (incl. what still works) · 原因は調査中です · 次回のご報告:〜時までに'],
        ['Facts vs guesses', '✓ 〜の可能性がございます · ✓ 〜との関連を確認しております · ✗ たぶん大丈夫です'],
        ['Afterwards', '障害報告書: 発生/復旧 · 影響範囲 (numbers) · 原因 · 暫定/恒久対応 · 再発防止策 (concrete, checkable)']
      ]
    },
    {
      h: 'Cases: first week · incident · change request',
      rows: [
        ['First week', '〜は、どなたにお願いすればよろしいでしょうか · 資料の格納場所を教えていただけますか · keep a 用語集 · 完了条件を確認させてください · ask after ~30 min stuck · 週報'],
        ['Incident', 'Tell the PM first (至急ご相談です) → 第一報 fast → 取り急ぎ phone → 切り戻しを実施してもよろしいでしょうか → 復旧報告 with numbers → なぜなぜ分析 → 障害報告書'],
        ['Change request', 'Hold (影響を確認のうえ、〜までにご回答いたします) → 不具合 / 仕様変更 / 追加要件 → 影響調査 → options with dates + cost → 変更依頼書 → ご承認をお願いいたします → 変更管理表'],
        ['Never', '“簡単です” in the meeting · 今後は十分注意いたします as prevention · work on a verbal OK only']
      ]
    }
  ],
  project: {
    title: 'Write a 進捗報告, a 不具合報告 and a 確認事項 list for a fictional project',
    intro: 'Invent a small project (for example, a booking app for a fictional clinic, built by your fictional company for a fictional client) and write the three documents that fill a typical week on a Japanese IT project. Use only made-up names and data. The starter below is a fill-in template; replace every <code>[ ]</code>. Show the dates with their weekdays and keep sentences short.',
    steps: [
      '<b>Set the scene.</b> One line each: project, client company + contact (様), your company, the current phase (e.g. 結合テスト), and this week’s dates.',
      '<b>進捗報告.</b> Use the five sections in order. Give an overall mark (〇 / △ / ×), progress as numbers (進捗率, 人日), one delay with its reason and recovery plan, and one 相談事項 that needs the client’s decision.',
      '<b>不具合報告.</b> Pick one defect. Write the 件名 as 【画面名】+ what happens, then 発生環境, numbered 再現手順 (one action each, dictionary form), 期待結果, 実際の結果, 発生頻度 (e.g. 5回中2回), 重要度 and the エビデンス you attach.',
      '<b>確認事項.</b> Write four questions about an unclear spec, one of each kind: check understanding, an edge case, options with a recommendation, and a contradiction between two sections. Fill 当方の想定 and a reply date for every row.',
      '<b>Check.</b> Reread against the cheat sheet: facts vs guesses, numbers, weekdays, one point per row, and no blame. If you can, ask a Japanese-speaking colleague to read one document.'
    ],
    starter: [
      '# 0 Scene',
      'Project: [ ] · Client: [会社] [名前]様',
      'Phase: [ ] · Week: [〇/〇(〇)〜〇/〇(〇)]',
      '',
      '# 1 進捗報告',
      '件名:【進捗報告】[project] [week]',
      '■ 全体状況:[〇/△/×] [one line]',
      '■ 今週の実績',
      '・[task] 完了 / 進捗率 [ ]%',
      '■ 来週の予定',
      '・[task] に着手します',
      '■ 課題・リスク',
      '・[task]が[ ]日遅れています。',
      '  [reason]に時間がかかったためです。',
      '  リカバリ策:[ ]',
      '■ 相談事項',
      '・[ ]について、ご判断をお願いいたします。',
      '',
      '# 2 不具合報告',
      '件名:【[画面名]】[what happens]',
      '発生環境:[検証環境 · browser]',
      '再現手順:1. [ ] 2. [ ] 3. [ ]',
      '期待結果:[ ]',
      '実際の結果:[ ]',
      '発生頻度:[毎回 / 5回中〇回]',
      '重要度:[高 / 中 / 低] · エビデンス:[ ]',
      '',
      '# 3 確認事項一覧',
      'No | 箇所 | 確認内容 | 当方の想定 | 期限',
      '1 | [ ] | 〜という理解でよろしいでしょうか',
      '2 | [ ] | 〜の場合、どのような動作を…',
      '3 | [ ] | A案とB案のどちらが… + 推奨',
      '4 | [ ] | 〇節では〜、〇節では〜。どちらが…',
      '期限:[〇月〇日(〇)]までにご回答いただけますと',
      '幸いです。それまでは、[ ]で進めます。'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Add a fourth document:</b> a 第一報 for an incident on the same project — 事象, 影響範囲, 原因は調査中です, and the next update time.',
      '<b>Turn one question into a change request:</b> if the answer to your 確認事項 adds work, write the 影響調査 in 人日 and two options with dates.',
      '<b>Two readers:</b> rewrite the 進捗報告 once for your own team lead (shorter, お疲れ様です) and once for the client.',
      '<b>Speak it:</b> read the 進捗報告 out loud as if in a 週次定例, in under two minutes.'
    ]
  }
};
