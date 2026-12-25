/* Japanese Through Tech track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. Every example is original; products and figures are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Katakana and screen words',
      rows: [
        ['ー · ッ', 'ー lengthens a vowel (サーバー server) · ッ doubles a consonant (アップデート update)'],
        ['Short forms', 'アプリ app · インフラ infra · パソコン PC · スマホ smartphone · プルリク pull request'],
        ['False friends', 'クレーム complaint · フリーズ the screen hangs · スマート slim or clever'],
        ['Buttons', '保存 save · 削除 delete · 編集 edit · 検索 search · 送信 send · 更新 update · 登録 register · 取消 cancel'],
        ['Menus', '設定 settings · 一覧 list · 詳細 details · 管理 admin · 新規作成 create new · 一括 all at once'],
        ['Danger words', '本当に削除しますか？ really delete? · 元に戻せません cannot be undone']
      ]
    },
    {
      h: 'Error messages',
      rows: [
        ['Three parts', 'WHAT (noun before が / に) · WHAT HAPPENED (the ending) · WHAT TO DO (〜ください)'],
        ['Endings', '〜に失敗しました failed · 〜できません cannot · 〜が見つかりません not found · 〜が無効です invalid'],
        ['Key nouns', '接続 connection · 認証 authentication · 権限 permission · 入力 input'],
        ['Requests', 'しばらくしてから after a while · もう一度お試しください try again · 管理者にお問い合わせください contact your admin']
      ]
    },
    {
      h: 'Docs, tables and logs',
      rows: [
        ['Headings', '概要 overview · 前提条件 prerequisites · 手順 steps · 設定方法 how to configure · 注意事項 notes · 参考 see also'],
        ['Instruction strength', 'できます may · 推奨します should · してください please · する必要があります must · しないでください do not'],
        ['Table columns', '項目名 field · 型 type · 必須 required (○) · 任意 optional · 既定値 default · 説明 description'],
        ['Types', '文字列 string · 整数 integer · 数値 number · 真偽値 boolean · 配列 array · 日時 date-time'],
        ['Width', '半角 half-width (ASCII) · 全角 full-width (ＡＢＣ１２３): many APIs accept only 半角'],
        ['Status pairs', '開始 / 終了 · 成功 / 失敗 · 正常 / 異常 · 完了 / 処理中 · 有効 / 無効 · 再試行 retry · 中断 stopped']
      ]
    },
    {
      h: 'Specs, tickets and reviews',
      rows: [
        ['Spec endings', '〜すること must · 〜しないこと must not · 〜とする shall be · 〜が望ましい should'],
        ['Boundaries', '以上 ≥ and 以下 ≤ include the number · 未満 < and 超 > leave it out'],
        ['Narrowing', '〜場合 if · ただし however · 〜を除く excluding · 〜に限る only'],
        ['Ticket fields', '件名 · 再現手順 · 期待結果 · 実際の結果 · 発生環境 · 再現率 (N回中M回)'],
        ['Ticket status', '未対応 → 対応中 → 修正済み → 確認済み → 完了 · 保留 on hold · 再発 came back'],
        ['Review strength', '[必須] 修正をお願いします must · した方がよいと思います should · いかがでしょうか idea · 細かいですが nit']
      ]
    },
    {
      h: 'Real work: reports, projects, notices',
      rows: [
        ['Incident report', '発生日時 · 復旧日時 · 影響範囲 · 原因 · 暫定対応 · 恒久対策 · 再発防止策'],
        ['Phases', '要件定義 → 基本設計 → 詳細設計 → 製造 → テスト (単体 · 結合 · 総合) → 検収'],
        ['Requirements', '機能要件 functional · 非機能要件 non-functional · 稼働率 uptime · 計画停止を除く planned downtime excluded'],
        ['Uptime maths', '30 days = 43,200 min · 99% = 432 min · 99.9% = 43.2 min · 99.99% = 4.32 min'],
        ['Release labels', '新機能 · 改善 · 不具合修正 · 仕様変更 (can break you) · 非推奨 deprecated · 廃止 removed'],
        ['Time zone', 'JST = UTC+9, no daylight saving: early-morning JST is the previous day in UTC']
      ]
    }
  ],
  project: {
    title: 'Translate and triage a Japanese ops inbox',
    intro: 'You join a team that runs a service for a Japanese client. Your inbox holds five Japanese items: an error screenshot, a log excerpt, a bug ticket, a review comment and a maintenance notice. Read each one, translate it, and turn it into an English triage note with an action, using only the patterns from this track.',
    steps: [
      '<b>Collect five items.</b> Write (or find in a Japanese product you use) one of each: an error message, a 5–8 line log, a bug ticket, a review comment and a maintenance or release notice. Invent the company and the data; never use real customer data.',
      '<b>Mark the structure.</b> For each item, underline the fixed parts: the error’s noun and ending, the log levels and counts, the ticket labels, the comment’s tag and ending, the notice’s labels and time.',
      '<b>Translate.</b> Write a natural English version of each item. Keep Japanese terms you will reuse in brackets, e.g. “provisional fix (暫定対応)”.',
      '<b>Check the numbers.</b> Add up log counts, compute any duration from two times, convert every JST time to UTC, and turn any uptime % into minutes per month.',
      '<b>Triage.</b> For each item, write one line: severity (致命的 / 重大 / 軽微), action, owner and deadline.',
      '<b>Reply in Japanese.</b> Write one short Japanese reply: either a review reply (修正しました…) or a 確認事項 question to the client.'
    ],
    starter: 'A one-page triage sheet with five rows: item · Japanese original · English translation · numbers checked · action · owner and deadline, plus one Japanese reply.',
    done: [
      'Every item has a full English translation and the fixed parts are marked.',
      'Every number is checked: counts add up, durations match the times, JST is converted to UTC.',
      'Every boundary word (以上, 以下, 未満, 超) is turned into an exact test value.',
      'Each item has a severity, an action, an owner and a deadline.',
      'The Japanese reply uses the right strength and politeness for its reader.'
    ],
    stretch: [
      'Turn your triage sheet into a reusable glossary of the 40 terms you met most often.',
      'Rewrite one item as the Japanese team would want it: e.g. add 再発防止策 with owner and date to an incident report.',
      'Time yourself: triage a fresh set of five items in under 15 minutes.'
    ]
  }
};
